"use strict";

const assert=require("node:assert/strict");
const fs=require("node:fs");
const os=require("node:os");
const path=require("node:path");
const {createHash}=require("node:crypto");
const {performance}=require("node:perf_hooks");
const {spawn}=require("node:child_process");

const original={
  openSync:fs.openSync,
  closeSync:fs.closeSync,
  readFileSync:fs.readFileSync,
  readSync:fs.readSync
};
const assetFDs=new Set();
let assetRoot="";
let readMetrics={bytes:0,fullFileReads:0,rangeReads:0};
const isAssetPath=file=>typeof file==="string"&&assetRoot&&path.resolve(file).startsWith(assetRoot);

fs.openSync=function(file,...args){
  const fd=original.openSync.call(fs,file,...args);
  if(isAssetPath(file))assetFDs.add(fd);
  return fd;
};
fs.closeSync=function(fd){assetFDs.delete(fd);return original.closeSync.call(fs,fd);};
fs.readFileSync=function(file,...args){
  const value=original.readFileSync.call(fs,file,...args);
  if(isAssetPath(file)){readMetrics.bytes+=value.length;readMetrics.fullFileReads++;}
  return value;
};
fs.readSync=function(fd,...args){
  const value=original.readSync.call(fs,fd,...args);
  const bytes=typeof value==="number"?value:value.bytesRead;
  if(assetFDs.has(fd)&&bytes>0){readMetrics.bytes+=bytes;readMetrics.rangeReads++;}
  return value;
};

const {Store}=require("../prototype/bridge/store.cjs");
const M=require("../packages/canvas/model.js");
const chunkSize=24576;
const size=8*1024*1024;
const pages=Math.ceil(size/chunkSize);
const maxCachedHandles=8;
const grant={scope:"library",permission:"read",client:"asset-pages-benchmark",assets:true};
let peakRss=process.memoryUsage().rss;

function resetReadMetrics(){readMetrics={bytes:0,fullFileReads:0,rangeReads:0};}
function sampleMemory(){peakRss=Math.max(peakRss,process.memoryUsage().rss);}

function snapshotMetrics(){return {...readMetrics,peakRssBytes:peakRss};}

function runWorker(dbPath,card,expectedHash,iterations=1){
  return new Promise((resolve,reject)=>{
    const child=spawn(process.execPath,[path.join(__dirname,"asset-pages-worker.cjs"),dbPath,card.id,String(card.rev),expectedHash,String(iterations)],
      {stdio:["ignore","pipe","pipe"],windowsHide:true});
    let stdout="",stderr="";
    child.stdout.setEncoding("utf8").on("data",chunk=>stdout+=chunk);
    child.stderr.setEncoding("utf8").on("data",chunk=>stderr+=chunk);
    child.once("error",reject);
    child.once("exit",code=>{
      if(code!==0)return reject(new Error("Concurrent benchmark worker exited "+code+": "+stderr));
      try{resolve(JSON.parse(stdout));}catch(error){reject(new Error("Invalid worker report: "+error.message+" "+stderr));}
    });
  });
}

function summarize(values){
  const sorted=values.slice().sort((a,b)=>a-b);
  const at=q=>sorted[Math.max(0,Math.ceil(q*sorted.length)-1)];
  return {samples:values.length,min:Number(at(0.01).toFixed(2)),median:Number(at(0.5).toFixed(2)),
    p95:Number(at(0.95).toFixed(2)),max:Number(at(1).toFixed(2))};
}

async function main(){
  const root=process.env.SAGER_BENCH_TMP||os.tmpdir();
  fs.mkdirSync(root,{recursive:true});
  const directory=fs.mkdtempSync(path.join(root,"sagernote-asset-pages-"));
  const dbPath=path.join(directory,"bench.sqlite");
  assetRoot=path.resolve(dbPath+".assets")+path.sep;
  let store;
  try{
    const bytes=Buffer.allocUnsafe(size);
    for(let index=0;index<bytes.length;index++)bytes[index]=(index*37+11)&255;
    const expectedHash=createHash("sha256").update(bytes).digest("hex");
    store=new Store(dbPath);
    const {state,generation}=store.load();
    const card=M.append(state.boards.P,{kind:"file",title:"8 MiB paging fixture",filename:"fixture.bin",
      dataUrl:"data:application/octet-stream;base64,"+bytes.toString("base64")});
    store.replace(generation,state);
    store.close();store=null;

    resetReadMetrics();
    peakRss=process.memoryUsage().rss;
    store=new Store(dbPath);
    sampleMemory();
    const startup=snapshotMetrics();
    resetReadMetrics();
    assert.throws(()=>store.read("P",{op:"asset",ref:{id:card.id,rev:card.rev},offset:0},
      {...grant,assets:false}),/权限/);
    const unauthorizedBytes=readMetrics.bytes;
    assert.equal(unauthorizedBytes,0,"authorization must be checked before opening or reading the asset");

    resetReadMetrics();
    const cancelResponse=store.read("P",{op:"asset",ref:{id:card.id,rev:card.rev},offset:0},grant);
    assert.equal(cancelResponse.next_offset,chunkSize);
    const cancelBoundary={bytesReturnedBeforeStop:readMetrics.bytes,remainingPagesNotRequested:pages-1};
    assert.equal(cancelBoundary.bytesReturnedBeforeStop,chunkSize,"Stopping after one page must not read the following pages.");

    assert.ok(store.assetHandles.size<=maxCachedHandles,"sidecar handle cache must stay within its fixed budget");
    const retainedHandles=store.assetHandles.size;
    store.close();store=null;
    const repetitions=30,coldRuns=[],coldSamples=[],coldBytes=[],coldFirstBytes=[],coldProcessTimes=[],coldRss=[];
    for(let index=0;index<repetitions;index++){
      const worker=await runWorker(dbPath,card,expectedHash);
      const sample=worker.samples[0];
      assert.equal(sample.bytes,size);
      assert.equal(worker.startupBytes,size);
      assert.equal(worker.totalReadBytes,16*1024*1024,"A fresh process plus one complete read must stay within 16 MiB.");
      coldSamples.push(sample.elapsedMs);coldBytes.push(worker.totalReadBytes);coldFirstBytes.push(worker.processFirstByteMs);
      coldProcessTimes.push(worker.elapsedMs);coldRss.push(worker.peakRssBytes);
      coldRuns.push({bytes:worker.totalReadBytes,...sample,processElapsedMs:worker.elapsedMs,
        processFirstByteMs:worker.processFirstByteMs,peakRssBytes:worker.peakRssBytes});
    }
    const warmWorker=await runWorker(dbPath,card,expectedHash,repetitions);
    assert.equal(warmWorker.samples.length,repetitions);
    assert.ok(warmWorker.samples.every(sample=>sample.bytes===size),"Each warm pass must read one copy of the requested attachment.");
    const warmSamples=warmWorker.samples.map(sample=>sample.elapsedMs),warmFirstBytes=warmWorker.samples.map(sample=>sample.firstByteMs);
    const concurrent={};
    let interleavedWorkers=0,deniedReadBytesAcrossWorkers=0;
    for(const count of [2,8]){
      const started=performance.now();
      const results=await Promise.allSettled(Array.from({length:count},()=>runWorker(dbPath,card,expectedHash)));
      const failure=results.find(result=>result.status==="rejected");
      if(failure)throw failure.reason;
      const workers=results.map(result=>result.value);
      assert.ok(workers.every(worker=>worker.totalReadBytes===16*1024*1024),"Each concurrent process must stay within the full-read budget.");
      interleavedWorkers+=workers.length;
      deniedReadBytesAcrossWorkers+=workers.reduce((total,worker)=>total+worker.deniedBytes,0);
      concurrent[count]={workers:workers.map(worker=>({startupBytes:worker.startupBytes,pageBytes:worker.pageBytes,
        totalReadBytes:worker.totalReadBytes,rangeReads:worker.rangeReads,deniedPages:worker.deniedPages,
        deniedBytes:worker.deniedBytes,processFirstByteMs:worker.processFirstByteMs,elapsedMs:worker.elapsedMs,
        throughputMiBps:worker.throughputMiBps,peakRssBytes:worker.peakRssBytes})),wallMs:Number((performance.now()-started).toFixed(2)),
        combinedReadBytes:workers.reduce((total,worker)=>total+worker.totalReadBytes,0)};
    }
    console.log(JSON.stringify({
      runtime:process.version,
      platform:process.platform,
      fixture:{bytes:size,pages,chunkBytes:chunkSize,sha256:expectedHash},
      authorization:{initialDeniedReadBytes:unauthorizedBytes,interleavedWorkers,
        deniedReadBytesAcrossWorkers,
        rejectedPagesPerWorker:Math.floor(pages/2)},
      cancellationBoundary:cancelBoundary,
      cache:{maxHandles:maxCachedHandles,retainedHandlesBeforeClose:retainedHandles,cachedPayloadBytes:0,ttlMs:120000},
      singleProcessStartupIntegrity:{...startup,scope:"separate from requested-page bytes"},
      cold:{repetitions,bytesPerFreshProcess:coldBytes[0],limitBytes:16*1024*1024,
        totalSamplesReadBytes:coldBytes.reduce((total,value)=>total+value,0),
        elapsedMs:summarize(coldSamples),processElapsedMs:summarize(coldProcessTimes),
        processFirstByteMs:summarize(coldFirstBytes),peakRssBytes:summarize(coldRss),samples:coldRuns},
      warm:{repetitions,bytesPerPass:size,totalSamplesReadBytes:repetitions*size,
        elapsedMs:summarize(warmSamples),firstByteMs:summarize(warmFirstBytes),
        processTotalReadBytes:warmWorker.totalReadBytes,peakRssBytes:warmWorker.peakRssBytes,samples:warmWorker.samples},
      concurrent
    },null,2));
  }finally{
    if(store)store.close();
    fs.openSync=original.openSync;
    fs.closeSync=original.closeSync;
    fs.readFileSync=original.readFileSync;
    fs.readSync=original.readSync;
    fs.rmSync(directory,{recursive:true,force:true});
  }
}

main().catch(error=>{console.error(error);process.exitCode=1;});

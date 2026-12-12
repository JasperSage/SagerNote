"use strict";

const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const {createHash}=require("node:crypto");
const {performance}=require("node:perf_hooks");
const {Store}=require("../prototype/bridge/store.cjs");

const [dbPath,cardId,rawRev,expectedHash,rawIterations="1"]=process.argv.slice(2);
const card={id:cardId,rev:Number(rawRev)};
const iterations=Number(rawIterations);
const chunkSize=24576,size=8*1024*1024,pages=Math.ceil(size/chunkSize);
const assetRoot=path.resolve(dbPath+".assets")+path.sep;
const original={openSync:fs.openSync,closeSync:fs.closeSync,readFileSync:fs.readFileSync,readSync:fs.readSync};
const assetFDs=new Set();
const metrics={bytes:0,fullFileReads:0,rangeReads:0};
let peakRss=process.memoryUsage().rss;
const isAssetPath=file=>typeof file==="string"&&path.resolve(file).startsWith(assetRoot);

fs.openSync=function(file,...args){const fd=original.openSync.call(fs,file,...args);if(isAssetPath(file))assetFDs.add(fd);return fd;};
fs.closeSync=function(fd){assetFDs.delete(fd);return original.closeSync.call(fs,fd);};
fs.readFileSync=function(file,...args){const value=original.readFileSync.call(fs,file,...args);if(isAssetPath(file)){metrics.bytes+=value.length;metrics.fullFileReads++;}return value;};
fs.readSync=function(fd,...args){const value=original.readSync.call(fs,fd,...args);const count=typeof value==="number"?value:value.bytesRead;
  if(assetFDs.has(fd)&&count>0){metrics.bytes+=count;metrics.rangeReads++;}return value;};

let store;
try{
  assert.ok(Number.isSafeInteger(iterations)&&iterations>=1&&iterations<=30);
  const started=performance.now(),storeStarted=performance.now();
  store=new Store(dbPath);
  const startupMs=Number((performance.now()-storeStarted).toFixed(2)),startupBytes=metrics.bytes;
  const grant={scope:"library",permission:"read",client:"asset-pages-worker",assets:true};
  let returnedBytes=0,deniedBytes=0,deniedPages=0,processFirstByteMs=null;
  const samples=[];
  for(let iteration=0;iteration<iterations;iteration++){
    const passStarted=performance.now(),bytesBefore=metrics.bytes,digest=createHash("sha256");
    let passReturnedBytes=0,firstByteMs=null;
    for(let page=0;page<pages;page++){
      const offset=page*chunkSize;
      if(page%2===1){
        const before=metrics.bytes;
        assert.throws(()=>store.read("P",{op:"asset",ref:card,offset},{...grant,assets:false}),/原件的权限/);
        deniedBytes+=metrics.bytes-before;
        deniedPages++;
      }
      const response=store.read("P",{op:"asset",ref:card,offset},grant);
      const bytes=Buffer.from(response.data_base64,"base64");
      if(firstByteMs===null){
        firstByteMs=Number((performance.now()-passStarted).toFixed(2));
        if(processFirstByteMs===null)processFirstByteMs=Number((performance.now()-started).toFixed(2));
      }
      assert.equal(bytes.length,Math.min(chunkSize,size-offset));
      digest.update(bytes);passReturnedBytes+=bytes.length;
      peakRss=Math.max(peakRss,process.memoryUsage().rss);
    }
    assert.equal(passReturnedBytes,size);
    assert.equal(digest.digest("hex"),expectedHash);
    assert.equal(metrics.bytes-bytesBefore,size,"A complete page pass must read exactly one attachment length.");
    const elapsedMs=Number((performance.now()-passStarted).toFixed(2));
    samples.push({bytes:metrics.bytes-bytesBefore,returnedBytes:passReturnedBytes,firstByteMs,elapsedMs,
      throughputMiBps:Number((passReturnedBytes/1024/1024/(elapsedMs/1000)).toFixed(2))});
    returnedBytes+=passReturnedBytes;
  }
  assert.equal(deniedBytes,0,"Interleaved unauthorized pages must perform no attachment reads.");
  const elapsedMs=Number((performance.now()-started).toFixed(2)),pageBytes=metrics.bytes-startupBytes;
  console.log(JSON.stringify({startupBytes,pageBytes,totalReadBytes:metrics.bytes,
    fullFileReads:metrics.fullFileReads,rangeReads:metrics.rangeReads,pages,iterations,deniedBytes,deniedPages,returnedBytes,
    startupMs,processFirstByteMs,elapsedMs,throughputMiBps:Number((returnedBytes/1024/1024/(elapsedMs/1000)).toFixed(2)),
    samples,
    cacheEntries:store.assetHandles.size,cachedPayloadBytes:0,peakRssBytes:peakRss}));
}finally{
  if(store)store.close();
  fs.openSync=original.openSync;fs.closeSync=original.closeSync;fs.readFileSync=original.readFileSync;fs.readSync=original.readSync;
}

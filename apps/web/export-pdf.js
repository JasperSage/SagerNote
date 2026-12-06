"use strict";

async function buildSagerPdf(title,report,excerpt) {
  // Use installed CJK fonts for the page image and preserve the text for PDF readers.
  const canvas=document.createElement("canvas");
  canvas.width=960;canvas.height=1358;
  const g=canvas.getContext("2d"), pages=[];
  const left=74, width=812, accent="#51409C", text="#17192A", muted="#4E546C";
  const ref=item=>item.id+"@"+item.rev;
  const byRef=new Map(report.order.map(item=>[ref(item),item]));
  const cited=[...report.takeaways,...report.branches].flatMap(group=>group.sources.map(id=>byRef.get(id))).filter(Boolean);
  const sourceRows=[...new Set([...cited,...report.order])].slice(0,48);
  const number=new Map(sourceRows.map((item,i)=>[ref(item),i+1]));
  const references=ids=>ids.filter(id=>number.has(id)).map(id=>"["+number.get(id)+"]").join(" ");
  let y=0, labels=[];

  function font(size,weight=400) {
    g.font=`${weight} ${size}px "PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif`;
  }
  function lines(value,max=width) {
    const result=[];
    for(const paragraph of String(value).split(/\r?\n/u)){
      let line="";
      for(const character of paragraph){
        if(line&&g.measureText(line+character).width>max){result.push(line);line="";}
        line+=character;
      }
      result.push(line);
    }
    return result;
  }
  function label(value,x,top,size,color,weight=400) {
    font(size,weight);
    g.fillStyle=color;g.fillText(value,x,top);
    if(value)labels.push({value,x,top,size,width:g.measureText(value).width});
  }
  function startPage() {
    labels=[];
    g.fillStyle="#FFFFFF";g.fillRect(0,0,canvas.width,canvas.height);
    g.textBaseline="top";
    const gradient=g.createLinearGradient(left,0,left+200,0);
    gradient.addColorStop(0,"#634CB1");gradient.addColorStop(1,"#248095");
    g.fillStyle=gradient;g.fillRect(left,61,144,5);
    label("SagerNote  /  画板速览",left,85,23,accent,650);
    y=139;
  }
  async function finishPage() {
    g.fillStyle="#D9DCEE";g.fillRect(left,1270,width,1);
    label("SagerNote",left,1290,18,muted);
    label(String(pages.length+1),left+width-25,1290,18,muted);
    const image=await new Promise(resolve=>canvas.toBlob(resolve,"image/jpeg",.88));
    if(!image)throw new Error("PDF page rendering failed");
    pages.push({image:new Uint8Array(await image.arrayBuffer()),labels});
  }
  async function fit(height) {
    if(y+height<=1235)return false;
    await finishPage();startPage();return true;
  }
  function heightOf(value,{size=25,weight=400,gap=9,step=size+12}={}) {
    font(size,weight);
    return lines(value).length*step+gap;
  }
  async function paragraph(value,{size=25,weight=400,color=text,gap=9,step=size+12}={}) {
    font(size,weight);
    const rows=lines(value);
    await fit(rows.length*step+gap);
    for(const row of rows){label(row,left,y,size,color,weight);y+=step;}
    y+=gap;
  }
  async function section(name,reserve=65) {
    await fit(reserve+72);y+=16;
    await paragraph(name,{size:27,weight:690,color:accent,gap:17});
  }

  startPage();
  await paragraph(title,{size:49,weight:700,step:62,gap:12});
  await paragraph((report.mode==="ai"?"AI 要点":report.mode==="stale"?"旧版本 AI 要点":"本地要点")+"  ·  "+report.order.length+" 张卡片",{size:21,color:muted});
  await section("关键要点");
  if(!report.takeaways.length)await paragraph("画板里暂无卡片。",{color:muted});
  for(const item of report.takeaways){
    const heading={size:30,weight:700}, citation={size:20,color:accent,gap:16}, sources="来源 "+references(item.sources);
    await fit(heightOf(item.title,heading)+heightOf(item.text)+heightOf(sources,citation));
    await paragraph(item.title,heading);
    await paragraph(item.text,{color:text});
    await paragraph(sources,citation);
  }
  if(report.branches.length){
    await section("主题");
    for(const branch of report.branches)await paragraph(branch.title+"  "+references(branch.sources),{size:22});
  }
  if(report.flow.length){
    await section("前置与后续");
    for(const {to,from} of report.flow.slice(0,12)){
      const names=from.slice(0,4).map(item=>item.title);
      await paragraph(names.join("、")+(from.length>4?" 等":"")+"  →  "+to.title,{size:22});
    }
    if(report.flow.length>12)await paragraph("完整连线见画板流程图。",{size:20,color:muted});
  }
  if(sourceRows.length){
    const heading={size:22,weight:650,gap:1}, description={size:20,color:muted,gap:11};
    const index=sourceRows.map(item=>({label:"["+number.get(ref(item))+"] "+item.title+"  ·  "+ref(item),body:excerpt(item)}));
    const height=({label,body})=>heightOf(label,heading)+(body?heightOf(body,description):0);
    await section("来源索引",height(index[0]));
    for(const item of index){
      if(await fit(height(item)))await section("来源索引 · 续",height(item));
      await paragraph(item.label,heading);
      if(item.body)await paragraph(item.body,description);
    }
    if(report.order.length>sourceRows.length)await paragraph("另有 "+(report.order.length-sourceRows.length)+" 张卡片可在画板查看。",{size:20,color:muted});
  }
  await finishPage();
  return sagerImagePdf(pages,canvas.width,canvas.height);
}

function sagerImagePdf(pages,width,height) {
  const encoder=new TextEncoder(), parts=[], offsets=[0];
  let length=0;
  function write(value){
    const buffer=typeof value==="string"?encoder.encode(value):value;
    length+=buffer.length;parts.push(buffer);
  }
  function object(id,body,stream){
    offsets[id]=length;write(`${id} 0 obj\n${body}`);
    if(stream){write("\nstream\n");write(stream);write("\nendstream");}
    write("\nendobj\n");
  }
  write("%PDF-1.4\n");write(new Uint8Array([37,226,227,207,211,10]));
  object(1,"<< /Type /Catalog /Pages 2 0 R >>");
  object(2,`<< /Type /Pages /Count ${pages.length} /Kids [${pages.map((_,i)=>`${3+i*3} 0 R`).join(" ")}] >>`);
  const fontId=3+pages.length*3;
  const hex=value=>{
    let encoded="FEFF";
    for(let i=0;i<value.length;i++)encoded+=value.charCodeAt(i).toString(16).padStart(4,"0").toUpperCase();
    return encoded;
  };
  pages.forEach(({image,labels},i)=>{
    const id=3+i*3;
    const text=labels.map(({value,x,top,size,width:labelWidth})=>{
      const scale=595.28/width, baseline=841.89-(top+size*.83)*841.89/height;
      const fontSize=(size*scale).toFixed(2), left=(x*scale).toFixed(2);
      const placeholder="X".repeat(Math.max(1,Math.round(labelWidth/(size*.667))));
      return `BT /Text ${fontSize} Tf 3 Tr 1 0 0 1 ${left} ${baseline.toFixed(2)} Tm /Span << /ActualText <${hex(value)}> >> BDC (${placeholder}) Tj EMC ET\n`;
    }).join("");
    const content=encoder.encode("q\n595.28 0 0 841.89 0 0 cm\n/PageImage Do\nQ\n"+text);
    object(id,`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] /Resources << /XObject << /PageImage ${id+1} 0 R >> /Font << /Text ${fontId} 0 R >> >> /Contents ${id+2} 0 R >>`);
    object(id+1,`<< /Type /XObject /Subtype /Image /Width ${width} /Height ${height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${image.length} >>`,image);
    object(id+2,`<< /Length ${content.length} >>`,content);
  });
  object(fontId,"<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>");
  const start=length;
  write(`xref\n0 ${offsets.length}\n0000000000 65535 f \n`);
  for(const offset of offsets.slice(1))write(`${String(offset).padStart(10,"0")} 00000 n \n`);
  write(`trailer\n<< /Root 1 0 R /Size ${offsets.length} >>\nstartxref\n${start}\n%%EOF\n`);
  return new Blob(parts,{type:"application/pdf"});
}

"use strict";

const lineFormats={heading:"## ",list:"- ",task:"- [ ] ",quote:"> "};

function refreshNotePreview(){
  const title=$("edit-title").value.trim()||"无标题笔记", body=$("edit-body").value;
  const rendered=body.trim()?Markdown.render(body):sub("还没有正文。");
  $("live-title").textContent=title;
  $("live-body").innerHTML=rendered;
  $("draft-title").textContent=title;
  $("draft-body").innerHTML=rendered;
  $("markdown-count").textContent=body.length.toLocaleString("zh-CN")+" / 18,000";
  resizeMarkdownEditor();
}

function resizeMarkdownEditor(){
  const body=$("edit-body");
  if(!body)return;
  if(!matchMedia("(max-width:780px)").matches){body.style.removeProperty("height");return;}
  const style=getComputedStyle(body), minimum=parseFloat(style.minHeight)||300, maximum=parseFloat(style.maxHeight)||minimum;
  body.style.height="auto";
  body.style.height=Math.min(Math.max(body.scrollHeight,minimum),maximum)+"px";
}

function changeIndent(body,outdent){
  const value=body.value, start=body.selectionStart, end=body.selectionEnd;
  if(start===end){
    const lineStart=value.lastIndexOf("\n",start-1)+1;
    if(!outdent){
      if(value.length+2>body.maxLength)return;
      body.setRangeText("  ",start,end,"end");
      body.dispatchEvent(new Event("input",{bubbles:true}));
      return;
    }
    const match=/^ {1,2}/.exec(value.slice(lineStart));
    if(!match)return;
    body.setRangeText("",lineStart,lineStart+match[0].length,"end");
    body.setSelectionRange(Math.max(lineStart,start-match[0].length),Math.max(lineStart,start-match[0].length));
    body.dispatchEvent(new Event("input",{bubbles:true}));
    return;
  }
  const lineStart=value.lastIndexOf("\n",start-1)+1;
  const selectedEnd=end>lineStart&&value[end-1]==="\n"?end-1:end;
  const lineEnd=value.indexOf("\n",selectedEnd);
  const stop=lineEnd<0?value.length:lineEnd;
  const lines=value.slice(lineStart,stop).split("\n");
  const changed=lines.map(line=>{
    if(!outdent)return "  "+line;
    return line.replace(/^ {1,2}/,"");
  }).join("\n");
  if(value.length-(stop-lineStart)+changed.length>body.maxLength)return;
  body.setRangeText(changed,lineStart,stop,"end");
  body.setSelectionRange(lineStart,lineStart+changed.length);
  body.dispatchEvent(new Event("input",{bubbles:true}));
}

function continueMarkdownLine(event,body){
  if(event.isComposing||event.keyCode===229||body.selectionStart!==body.selectionEnd)return false;
  const value=body.value, caret=body.selectionStart, lineStart=value.lastIndexOf("\n",caret-1)+1;
  const lineEnd=value.indexOf("\n",caret), stop=lineEnd<0?value.length:lineEnd;
  const line=value.slice(lineStart,stop);
  const list=/^(\s*)([-+*]|\d+[.)]|>)(\s+)(\[[ xX]\]\s+)?(.*)$/.exec(line);
  const heading=/^ {0,3}#{1,6}\s+$/.test(line)&&caret>=stop;
  if(!list&&!heading)return false;
  event.preventDefault();
  if(heading||!list[5]?.trim()){
    body.setRangeText("\n",lineStart,caret,"end");
  }else{
    let marker=list[2];
    if(/^\d/.test(marker))marker=String(Number.parseInt(marker,10)+1)+marker.slice(-1);
    const next=list[1]+marker+list[3]+(list[4]?"[ ] ":"");
    if(value.length+1+next.length>body.maxLength)return true;
    body.setRangeText("\n"+next,caret,caret,"end");
  }
  body.dispatchEvent(new Event("input",{bubbles:true}));
  return true;
}

function noteMode(next,returnFocus=false){
  if(!edit||!["write","preview"].includes(next))return;
  const frame=$("editor-screen"), body=$("edit-body"), reading=next==="preview";
  if(reading){
    if(edit.mode!=="preview"){edit.sourceScroll=frame.scrollTop;edit.textScroll=body.scrollTop;}
  }
  refreshNotePreview();
  edit.mode=next;
  frame.dataset.noteMode=next;
  $("write-note").hidden=reading;
  $("preview-note").hidden=!reading;
  for(const mode of frame.querySelectorAll("[data-note-mode]")){
    mode.setAttribute("aria-pressed",String(mode.dataset.noteMode===next));
  }
  frame.scrollTop=reading?0:edit.sourceScroll||0;
  if(!reading)body.scrollTop=edit.textScroll||0;
  if(returnFocus){
    if(reading)frame.querySelector('[data-note-mode="preview"]').focus({preventScroll:true});
    else body.focus({preventScroll:true});
  }
}

function formatNote(action){
  if(!edit||edit.mode!=="write")return;
  const body=$("edit-body"), value=body.value, top=body.scrollTop;
  let start=body.selectionStart, end=body.selectionEnd;
  const selectedText=value.slice(start,end);
  let replacement, selectionStart, selectionEnd;

  if(Object.hasOwn(lineFormats,action)){
    const prefix=lineFormats[action], caret=start, range=start!==end;
    const boundary=range&&value[end-1]==="\n"?end-1:end;
    const lineEnd=value.indexOf("\n",boundary);
    start=start?value.lastIndexOf("\n",start-1)+1:0;
    end=lineEnd<0?value.length:lineEnd;
    const lines=value.slice(start,end).split("\n");
    const remove=lines.every(line=>line.startsWith(prefix));
    replacement=lines.map(line=>remove?line.slice(prefix.length):line.startsWith(prefix)?line:prefix+line).join("\n");
    selectionStart=range?start:Math.max(start,caret+(remove?-prefix.length:lines[0].startsWith(prefix)?0:prefix.length));
    selectionEnd=range?start+replacement.length:selectionStart;
  }else if(action==="link"){
    const label=(selectedText||"链接文字").replace(/[\\[\]]/g,"\\$&").replace(/\n/g," ");
    replacement="["+label+"](https://)";
    selectionStart=start+label.length+3;
    selectionEnd=selectionStart+"https://".length;
  }else if(action==="bold"||action==="italic"||action==="code"){
    let before=action==="italic"?"*":"**", after=before;
    if(action==="code"){
      const block=selectedText.includes("\n");
      const marks="`".repeat((selectedText.match(/`+/g)||[]).reduce((size,run)=>Math.max(size,run.length+1),block?3:1));
      const pad=/^`|`$/.test(selectedText)?" ":"";
      before=block?(start&&value[start-1]!=="\n"?"\n":"")+marks+"\n":marks+pad;
      after=block?"\n"+marks+(value[end]&&value[end]!=="\n"?"\n":""):pad+marks;
    }else if(selectedText&&value.slice(start-before.length,start)===before&&value.slice(end,end+after.length)===after){
      start-=before.length;end+=after.length;replacement=selectedText;
      selectionStart=start;selectionEnd=start+selectedText.length;
    }
    if(replacement===undefined){
      replacement=before+selectedText+after;
      selectionStart=start+before.length;
      selectionEnd=selectionStart+selectedText.length;
    }
  }else return;

  if(value.length-(end-start)+replacement.length>body.maxLength){
    $("editor-status").textContent="正文已达到长度上限。";
    return;
  }
  body.setRangeText(replacement,start,end,"end");
  body.dispatchEvent(new Event("input",{bubbles:true}));
  document.querySelector(".format-more")?.removeAttribute("open");
  body.focus({preventScroll:true});
  body.setSelectionRange(selectionStart,selectionEnd);
  body.scrollTop=top;
  $("editor-status").textContent="";
}

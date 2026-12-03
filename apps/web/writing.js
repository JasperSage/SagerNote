"use strict";

const lineFormats={heading:"## ",list:"- ",task:"- [ ] "};

function noteMode(next,returnFocus=false){
  if(!edit||!["write","preview"].includes(next))return;
  const frame=$("editor-screen"), body=$("edit-body"), reading=next==="preview";
  if(reading){
    if(edit.mode!=="preview")edit.sourceScroll=frame.scrollTop;
    $("draft-title").textContent=$("edit-title").value.trim()||"无标题笔记";
    $("draft-body").innerHTML=body.value.trim()?Markdown.render(body.value):sub("还没有正文。");
  }
  edit.mode=next;
  $("write-note").hidden=reading;
  $("preview-note").hidden=!reading;
  for(const mode of frame.querySelectorAll("[data-note-mode]")){
    mode.setAttribute("aria-pressed",String(mode.dataset.noteMode===next));
  }
  frame.scrollTop=reading?0:edit.sourceScroll||0;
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
  }else if(action==="bold"||action==="code"){
    let before="**", after="**";
    if(action==="code"){
      const block=selectedText.includes("\n");
      const marks="`".repeat((selectedText.match(/`+/g)||[]).reduce((size,run)=>Math.max(size,run.length+1),block?3:1));
      const pad=/^`|`$/.test(selectedText)?" ":"";
      before=block?(start&&value[start-1]!=="\n"?"\n":"")+marks+"\n":marks+pad;
      after=block?"\n"+marks+(value[end]&&value[end]!=="\n"?"\n":""):pad+marks;
    }
    replacement=before+selectedText+after;
    selectionStart=start+before.length;
    selectionEnd=selectionStart+selectedText.length;
  }else return;

  if(value.length-(end-start)+replacement.length>body.maxLength){
    $("editor-status").textContent="正文已达到长度上限。";
    return;
  }
  body.setRangeText(replacement,start,end,"end");
  body.focus({preventScroll:true});
  body.setSelectionRange(selectionStart,selectionEnd);
  body.scrollTop=top;
  $("editor-status").textContent="";
}

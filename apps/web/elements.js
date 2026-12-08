"use strict";

function typeImportView(){
  return row(btn("element-schema","下载卡片格式","plain"))+
    '<form id="type-form"><label class="field">JSON 文件<input name="manifest" type="file" accept=".json,application/json"></label>'+
    '<label class="field">或粘贴 JSON<textarea name="definition" maxlength="24000"></textarea></label>'+
    error+'<button class="primary" type="submit">导入</button></form>';
}
function elementReviewView({prepared}) {
  const {spec,title,values,prior}=prepared;
  return '<p class="subline">'+esc(spec.label)+" · 第 "+spec.version+" 版</p><h3>"+esc(title)+"</h3>"+
    customPreview({values},false,spec,false)+error+row(btn("element-adopt",prior?"更新卡片":"添加到画板","primary"));
}
function customView({key,id}){
  const item=card(id), spec=current().types[key];
  if(!spec)return sub("这个卡片类型不可用。");
  const fields=spec.fields.map(field=>{
    const name=' name="'+field.key+'"', value=item?.values?.[field.key];
    const label='<label class="field">'+esc(field.label);
    if(field.type==="flag")return '<label class="check-field"><input type="checkbox"'+name+(value?" checked":"")+">"+esc(field.label)+"</label>";
    if(field.type==="media"){
      const items=current().cards.filter(node=>C.mediaKinds.has(node.kind));
      return label+'<select'+name+'><option value="">选择附件</option>'+
        items.map(node=>'<option value="'+esc(node.id)+'"'+(value?.id===node.id?" selected":"")+">"+esc(node.title)+"</option>").join("")+"</select></label>";
    }
    if(field.type==="choice")return label+'<select'+name+'><option value="">未选择</option>'+
      field.options.map(option=>'<option value="'+esc(option)+'"'+(value===option?' selected':"")+'>'+esc(option)+'</option>').join("")+"</select></label>";
    if(field.type==="list")return label+'<textarea'+name+' maxlength="1931" placeholder="每行一项">'+esc(value?.join("\n"))+"</textarea></label>";
    const type=field.type==="number"?'type="number" step="any"':field.type==="url"?'inputmode="url" maxlength="1200"':'maxlength="1000"';
    return label+'<input '+type+name+' value="'+esc(value)+'"></label>';
  }).join("");
  return '<h3>'+esc(spec.label)+'</h3><form id="custom-form"><label class="field">标题<input name="card_title" maxlength="90" value="'+esc(item?.title)+'"></label>'+
    '<label class="field">正文（Markdown）<textarea name="card_body" maxlength="18000" placeholder="补充说明，可使用 Markdown 格式">'+esc(item?.body||"")+'</textarea></label>'+
    fields+error+'<button class="primary" type="submit">保存</button></form>';
}
function customPreview(item, compact, spec=current().types[item.type], interactive=true,scope=current(),boardId=model.current){
  if(!spec)return sub("请导入卡片类型 "+item.type);
  const fields=compact&&spec.presentation?.preview?spec.presentation.preview.map(key=>spec.fields.find(field=>field.key===key)):spec.fields;
  const lines=fields.filter(field=>field&&Object.hasOwn(item.values||{},field.key)).slice(0,compact?4:8).map(field=>{
    const value=item.values[field.key];
    let display=esc(Array.isArray(value)?value.join("、"):value);
    if(field.type==="list"&&!compact)display='<ul class="value-list">'+value.map(entry=>'<li>'+esc(entry)+'</li>').join("")+"</ul>";
    if(field.type==="flag"){
      display=compact||!interactive?(value?"已勾选":"未勾选"):btn("custom-toggle",value?"取消勾选":"勾选","secondary",idAttr(item.id)+' data-field="'+field.key+'"');
    }
    if(field.type==="url"&&!compact)display=sourceLink(value);
    if(field.type==="media"){
      const source=M.getCard(scope,value.id);
      display=source?.rev===value.rev?(compact?esc(source.title):reference(source,"preview-source",boardId)):"来源已更新";
    }
    return compact?'<span><b>'+esc(field.label)+'</b> '+display+'</span>':'<div><dt>'+esc(field.label)+'</dt><dd>'+display+'</dd></div>';
  }).join("");
  return compact?'<span class="card-fields">'+lines+'</span>':'<dl class="detail-fields">'+lines+'</dl>';
}

function toggleField(id, key) {
  const item=card(id);
  const field=current().types[item?.type]?.fields.find(field=>field.key===key);
  if(field?.type!=="flag")return;
  try{
    M.saveCustom(current(),item.type,item.title,{...item.values,[key]:!item.values[key]},item);
    save();refreshBehind();renderModal(false,true);
  }catch(error){toast(error.message);}
}

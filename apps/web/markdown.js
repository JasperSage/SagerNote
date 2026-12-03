"use strict";

const Markdown=(()=>{
  const parser=window.markdownit({html:false,breaks:true});
  parser.validateLink=url=>/^(https?:\/\/|mailto:)/i.test(url);

  parser.renderer.rules.link_open=(tokens,index,options,env,renderer)=>{
    const token=tokens[index];
    token.attrSet("target","_blank");
    token.attrSet("rel","noopener noreferrer");
    return renderer.renderToken(tokens,index,options);
  };
  parser.renderer.rules.image=(tokens,index,options,env,renderer)=>{
    const alt=renderer.renderInlineAsText(tokens[index].children,options,env);
    return '<span class="markdown-image">'+parser.utils.escapeHtml(alt?"图片 · "+alt:"图片")+"</span>";
  };

  // Checkmarks are a reading affordance. The Markdown source remains the place to change them.
  parser.core.ruler.after("inline","sager_tasks",state=>{
    for(let i=2;i<state.tokens.length;i++){
      const [item,paragraph,inline]=[state.tokens[i-2],state.tokens[i-1],state.tokens[i]];
      const first=inline.children?.[0];
      if(item.type!=="list_item_open"||paragraph.type!=="paragraph_open"||inline.type!=="inline"||first?.type!=="text")continue;
      const check=/^\[([ xX])\][ \t]+/.exec(first.content);
      if(!check||!inline.content.startsWith(check[0]))continue;
      item.attrJoin("class","markdown-task");
      first.content=first.content.slice(check[0].length);
      const mark=new state.Token("sager_checkbox","",0);
      mark.meta={checked:check[1]!==" "};
      inline.children.unshift(mark);
    }
  });
  parser.renderer.rules.sager_checkbox=(tokens,index)=>'<input type="checkbox" disabled aria-label="待办"'+
    (tokens[index].meta.checked?' checked':'')+'>';

  function plain(source,limit=280){
    const sample=source.trimStart().slice(0,limit);
    if(!/[#_*~`[>\\<&-]/.test(sample))return sample;
    return parser.parse(sample,{}).flatMap(token=>{
      if(token.type==="inline")return token.children.map(part=>{
        if(part.type==="text"||part.type==="code_inline")return part.content;
        if(part.type==="image")return part.content;
        if(part.type==="softbreak"||part.type==="hardbreak")return "\n";
        return "";
      }).join("");
      if(token.type==="fence"||token.type==="code_block")return token.content;
      return [];
    }).join("\n").trim();
  }

  const render=source=>parser.render(source||"");
  const rendered=new WeakMap();
  function cardBody(item){
    const cached=rendered.get(item);
    if(cached&&cached.body===item.body)return cached.html;
    const html=render(item.body);
    rendered.set(item,{body:item.body,html});
    return html;
  }
  return {plain,render,cardBody};
})();

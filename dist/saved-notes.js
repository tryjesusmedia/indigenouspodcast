window.lessonStore.ready.then(()=>{
(()=>{
  const $=s=>document.querySelector(s), guide=document.body.dataset.guide;
  const read=k=>{try{return lessonStore.getItem(k)}catch{return null}};
  const save=(k,v)=>{try{lessonStore.setItem(k,v);return true}catch{return false}};
  const menu=$(".mode-menu"), toggle=menu.querySelector("[role=switch]"), opener=menu.firstElementChild;
  menu.hidden=false;
  function mode(dark){
    document.documentElement.classList.toggle('night',dark);
    toggle.setAttribute('aria-checked',String(dark));
  }
  const theme='indigenous:theme';
  mode((read(theme)|| (matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'))==='dark');
  toggle.onclick=()=>{
    const dark=toggle.getAttribute('aria-checked')!=='true';
    mode(dark); save(theme,dark?'dark':'light');
  };
  function open(on){$('#modes').hidden=!on;opener.setAttribute('aria-expanded',String(on))}
  opener.onclick=()=>open($('#modes').hidden);
  document.addEventListener('click',e=>{if(!menu.contains(e.target))open(false)});
  const palette=document.createElement('div');
  palette.className='palette';palette.hidden=true;palette.role='group';
  palette.setAttribute('aria-label','Highlight selection');
  document.body.append(palette);
  const colors={Pink:'#ffb6d6',Orange:'#ffbc80',Yellow:'#ffe87e',Green:'#ade6a2',Blue:'#a9dfff'};
  const key='indigenous:highlights:v1';
  let entries=[], selection;
  function load(){
    try{entries=JSON.parse(read(key)||'[]').filter(x=>/^guide\d\d$/.test(x.guide)&&Number.isInteger(x.section)&&Object.hasOwn(colors,x.color)&&Number.isInteger(x.start)&&x.start>=0&&x.end>x.start)}
    catch{entries=[]}
  }
  const sections=[...document.querySelectorAll('.guide-section')];
  // Preserve original offsets for pre-existing highlights. Append new readings
  // in a fixed order, excluding controls and changing status messages.
  function indexText(root){
    const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
    let node,text='';
    const original=[],extra=[],spans=[];
    while(node=walker.nextNode()){
      if(node.parentElement.closest('.excerpt'))extra.push(node);
      else if(!node.parentElement.closest('.addition'))original.push(node);
    }
    for(const node of [...original,...extra]){
      const pos=text.length;
      text+=node.data;
      spans.push({node,pos,end:text.length});
    }
    return {text,spans};
  }
  function paint(section){
    const root=sections[section];
    root.querySelectorAll('mark[data-clip]').forEach(m=>m.replaceWith(...m.childNodes));
    root.normalize();
    const {spans,text}=indexText(root);
    const clips=entries.filter(x=>x.guide===guide&&x.section===section&&text.slice(x.start,x.end)===x.text);
    const parts=[];
    for(const {node,pos,end} of spans){
      for(const clip of clips){
        if(clip.start<end&&clip.end>pos&&node.data.trim())parts.push({node,clip,a:Math.max(0,clip.start-pos),b:Math.min(node.length,clip.end-pos)});
      }

    }
    for(const {node,clip,a,b} of parts.reverse()){
      const range=new Range();range.setStart(node,a);range.setEnd(node,b);
      const m=document.createElement('mark');m.dataset.clip=clip.start;m.style.background=colors[clip.color];
      range.surroundContents(m);
    }
  }
  const notes=$('#my-notes'), list=$('#clips');
  notes.hidden=false;
  $('#welcome-year').textContent=new Date().getFullYear();
  function render(){
    list.replaceChildren();
    const info=document.createElement('p');
    info.textContent=entries.length?'Highlights saved in this browser':'Select text in a guide and choose a color. Your highlights will appear here in this browser.';
    list.append(info);
    for(const x of entries){
      const a=document.createElement('a');
      a.href='/'+x.guide+'#section-'+(x.section+1);
      a.style.borderColor=colors[x.color];
      const title=document.createElement('strong');
      title.textContent='Guide '+x.guide.slice(-2)+' · '+x.title;
      a.append(title,x.text.trim());
      a.onclick=e=>{
        if(x.guide===guide&&!e.ctrlKey&&!e.metaKey){
          e.preventDefault();
          if(location.hash!==a.hash)location.hash=a.hash;
          setTimeout(()=>jump(x),100);
        }else try{sessionStorage.setItem(key,JSON.stringify(x))}catch{}
      };
      list.append(a);
    }
  }
  function jump(x){
    const root=sections[x.section];
    if(root&&!root.hidden){
      const m=[...root.querySelectorAll('mark')].find(el=>Number(el.dataset.clip)===x.start);
      if(m?.closest('details'))m.closest('details').open=true;
      (m||root).scrollIntoView({block:'center'});
    }
  }
  load();render();sections.forEach((_,i)=>paint(i));
  try{
    const x=JSON.parse(sessionStorage.getItem(key));
    if(x?.guide===guide&&guide){sessionStorage.removeItem(key);document.readyState==='complete'?setTimeout(()=>jump(x),90):window.addEventListener('load',()=>setTimeout(()=>jump(x),90))}
  }catch{}
  function refresh(){load();render();sections.forEach((_,i)=>paint(i))}
  window.addEventListener('storage',e=>{if(!e.key||e.key===lessonStore.key(key))refresh()});
  window.addEventListener('pageshow',e=>{if(e.persisted)refresh()});
  function close(){palette.hidden=true;selection=null}
  document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(!$('#modes').hidden){open(false);opener.focus()}close()}});
  if(!guide)return;
  document.addEventListener("pointerdown",e=>{if(!palette.contains(e.target)&&!e.target.closest("mark[data-clip]"))close()});
  function show(root,start,end){
    selection={section:sections.indexOf(root),start,end};
    palette.hidden=false;
  }
  document.addEventListener('selectionchange',()=>{
    const s=getSelection();
    if(!s.rangeCount||s.isCollapsed)return;
    const r=s.getRangeAt(0),root=sections.find(el=>!el.hidden&&el.contains(r.commonAncestorContainer));
    if(!root)return close();
    const {spans,text}=indexText(root);
    const selected=spans.filter(({node})=>r.intersectsNode(node));
    if(!selected.length)return close();
    const first=selected[0],last=selected.at(-1);
    const start=first.pos+(first.node===r.startContainer?r.startOffset:0);
    const end=last.node===r.endContainer?last.pos+r.endOffset:last.end;
    const t=text.slice(start,end);
    if(t.trim()&&(t.trim()===r.toString().trim()||first.node.parentElement.closest(".verse-body")&&first.node.parentElement.closest(".verse-body")===last.node.parentElement.closest(".verse-body")))show(root,start+t.length-t.trimStart().length,start+t.trimEnd().length);
    else close();
  });
  document.addEventListener('click',e=>{
    const b=e.target.closest('[data-save-line]');
    if(!b)return;
    const root=b.closest('.guide-section'),line=b.parentElement.querySelector('.excerpt');
    const span=indexText(root).spans.find(s=>line.contains(s.node));
    if(!span)return;
    const i=sections.indexOf(root);
    load();
    const exists=entries.some(x=>x.guide===guide&&x.section===i&&x.start===span.pos&&x.end===span.pos+line.textContent.length);
    if(!exists){
      selection={section:i,start:span.pos,end:span.pos+line.textContent.length};
      apply('Yellow');
    }
    if(entries.some(x=>x.guide===guide&&x.section===i&&x.start===span.pos)) {
      b.textContent='Saved in My Notes';
      setTimeout(()=>b.textContent='Save to My Notes',2400);
    }
  });
  document.addEventListener('click',e=>{
    const m=e.target.closest('mark[data-clip]');
    if(m&&getSelection().isCollapsed){
      e.preventDefault();
      const root=m.closest('.guide-section');
      const x=entries.find(x=>x.guide===guide&&x.section===sections.indexOf(root)&&x.start===Number(m.dataset.clip));
      if(x)show(root,x.start,x.end);
    }else if(!palette.contains(e.target)&&getSelection().isCollapsed)close();
  });
  function apply(color){
    if(!selection)return;
    const {section,start,end}=selection,root=sections[section],text=indexText(root).text;
    if(root.hidden)return close();
    load();
    const next=[];
    for(const x of entries){
      if(x.guide!==guide||x.section!==section||x.end<=start||x.start>=end){next.push(x);continue}
      if(x.start<start)next.push({...x,end:start,text:text.slice(x.start,start)});
      if(x.end>end)next.push({...x,start:end,text:text.slice(end,x.end)});
    }
    if(color)next.push({guide,section,start,end,color,title:root.querySelector('h2').textContent,text:text.slice(start,end)});
    next.sort((a,b)=>a.guide.localeCompare(b.guide)||a.section-b.section||a.start-b.start);
    if(!save(key,JSON.stringify(next)))return alert('Your browser could not save this highlight. Check your storage settings.');
    entries=next;close();getSelection().removeAllRanges();paint(section);render();
  }
  for(const color of [...Object.keys(colors),null]){
    const button=document.createElement('button');
    button.type='button';button.title=color||'Unhighlight';button.setAttribute('aria-label',button.title);
    button.style.setProperty('--swatch',colors[color]||'white');
    button.onmousedown=e=>e.preventDefault();
    button.onclick=()=>apply(color);
    palette.append(button);
  }
})();

});

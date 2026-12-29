window.lessonStore.ready.then(()=>{
(()=>{
'use strict';
const $=(sel,root=document)=>root.querySelector(sel), all=(sel,root=document)=>[...root.querySelectorAll(sel)];
const sections=all('.guide-section'), stops=all('.journey-stop');
if(!sections.length||sections.length!==stops.length)return;
const {number,quotes,reveals,days,quiz,verses}=lessonData;
const count=sections.length,weeklyCount=days+1;
paintLandscape($('.journey-map'),stops,lessonData);
function add(tag,cls,html=''){
  const el=document.createElement(tag);el.className='addition '+cls;el.innerHTML=html;return el;
}
const storeKey='indigenous:'+document.body.dataset.guide+':journey';
let state={};
try{state=JSON.parse(lessonStore.getItem(storeKey))||{};}catch{}
const save=()=>{try{lessonStore.setItem(storeKey,JSON.stringify(state))}catch{$('#save-status').textContent='Changes are temporary in this browser.'}};
state.done??=[];state.week??=[];state.position??={};
// Keep prior stop and weekly activity credit. Derive XP from unique tasks.
state.passages??=[];state.explored??=[];state.quiz??=[];
const rewards=[
  ['done','Stops completed',count,10],
  ['explored','Questions explored',count,5],
  ['quiz','Knowledge checks answered correctly',2,10],
  ['week','Weekly activities',weeklyCount,5]
];
function score(){
  return rewards.reduce((sum,[key,,count,points])=>sum+points*state[key].slice(0,count).filter(Boolean).length,0);
}
let maximum=rewards.reduce((sum,[,,count,points])=>sum+count*points,0);
const meter=add('details','xp-meter','<summary><strong>Lesson '+number+' XP</strong><span></span></summary><div></div>');
$('.journey-heading').after(meter);
const notice=add('div','xp-notice');notice.role='status';notice.hidden=true;document.body.append(notice);
let hideNotice;
function reward(key,index,value=true){
  if(!!state[key][index]===value)return;
  const before=score();
  state[key][index]=value;
  save();paintXP();
  window.dispatchEvent(new CustomEvent('study-reward',{detail:{key,index,value}}));
  const delta=score()-before;
  notice.textContent=(delta>0?'+':'−')+Math.abs(delta)+' XP · '+score()+' / '+maximum+' XP';
  notice.hidden=false;clearTimeout(hideNotice);
  hideNotice=setTimeout(()=>notice.hidden=true,2200);
}
function paintXP(){
  const total=score();

  $('summary span',meter).textContent=total+' / '+maximum+' XP';
  const list=$('div',meter);list.replaceChildren();
  for(const [key,label,count,points] of rewards){
    const n=state[key].slice(0,count).filter(Boolean).length;
    list.append(add('div','xp-row','<span>'+label+' · '+n+'/'+count+'</span><b>'+n*points+' / '+count*points+' XP</b>'));
  }
  list.append(add('p','xp-help','View My Journey for completion bonuses. Each activity counts once. Continue also completes the current stop. Undo a stop or uncheck an activity to remove its XP.'));
  all('.xp-total').forEach(el=>el.textContent=total+' / '+maximum+' XP');
  all('[data-reward]').forEach(el=>{
    const [key,index]=el.dataset.reward.split('-');
    const points=rewards.find(row=>row[0]===key)[3];
    const earned=!!state[key][index];
    el.textContent=(earned?'✓ ':'+')+points+' XP';
    el.classList.toggle('earned',earned);
  });
}
function badge(el,key,i){
  const tag=add('span','xp-badge');tag.dataset.reward=key+'-'+i;el.append(tag);
}
const scenes=['Sunrise over the lake','Starlight above the mountains','A new seedling','Light through the pines','A quiet lake','A trail through the woods','The evening sky','A mature tree','A new horizon'];
function scene(i,growth=9){
  const id='pan'+i+'x'+growth,night=i===1||i===6;
  const sky=night?['#13294a','#895e83','#ffb782']:i===4?['#458a99','#b6dace','#ffe4b8']:['#4596ad','#f7d795','#ffe4ad'];
  const many=(n,fn)=>Array.from({length:n},(_,k)=>fn(k)).join('');
  const pine=(x,y,s)=>'<use href="#'+id+'p" transform="translate('+x+' '+y+') scale('+s+')"/>';
  const forest=many(18,k=>pine(k*53,158+11*Math.sin(k),.32+.14*Math.cos(k*3)));
  const water='<path fill="url(#'+id+'w)" d="M0 148H900V260H0Z"/><g class="ripples" stroke="#fff9ce" opacity=".53" stroke-linecap="round">'+many(26,k=>'<path d="M'+(k*157%880)+' '+(154+k*27%81)+'h'+(14+k*19%58)+'"/>')+'</g>';
  const sun=i===4?345:i===3?275:i===8?450:610;
  return `<svg viewBox="0 0 900 250" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <defs>
  <linearGradient id="${id}s" x2="0" y2="1"><stop stop-color="${sky[0]}"/><stop offset=".65" stop-color="${sky[1]}"/><stop offset="1" stop-color="${sky[2]}"/></linearGradient>
  <linearGradient id="${id}w" x2=".2" y2="1"><stop stop-color="${night?'#947d9a':'#9bd3c6'}"/><stop offset="1" stop-color="${night?'#243e60':'#297d89'}"/></linearGradient>
  <g id="${id}p"><path d="M-3 0v-44H3V0" fill="#423c34"/><path d="M0-106l-16 40 8-3-17 33 12-4-20 30Q0-4 33-10L13-40l12 4L8-69l8 3Z" fill="#133e41"/><path d="M0-106l-16 40 8-3-17 33 12-4-20 30L1-17l-7-13 8-3-6-17 6-1-6-21 6 1Z" fill="#29605a"/></g></defs>
  <path fill="url(#${id}s)" d="M0 0H900V250H0Z"/>
  ${night?many(51,k=>'<circle class="spark" fill="#fff8cc" cx="'+(k*157%900)+'" cy="'+(k*k*21%105)+'" r="'+(k%4===0?2:1)+'"/>'):''}
  ${growth>=8||i!==9?`<circle cx="${sun}" cy="84" r="73" fill="#ffecae" opacity=".23"/><circle cx="${sun}" cy="84" r="${night?25:44}" fill="#fff2c1"/>`:''}
  <path class="clouds" fill="#fff9eb" opacity=".45" d="M99 63Q124 53 148 56Q173 26 213 52L302 63ZM675 48Q710 34 736 38Q763 15 795 39L859 48Z"/>
  <path fill="${night?'#39496a':'#658d91'}" d="M0 85L110 114 197 77 232 91 350 36 440 106 525 72 626 125 764 56 900 106V180H0Z"/>
  <path fill="#fff3cf" opacity=".83" d="M284 67L350 36 397 73 351 54 339 65 329 56ZM710 83L764 56 810 73 760 67 747 78 745 70Z"/>
  <path fill="#30595e" d="M0 89Q180 90 326 133T685 110Q772 89 900 100V179H0Z"/>
  ${growth>=6?forest:''}
  <path fill="#829a65" d="M0 146H900V250H0Z"/>
  ${i===5||i===2||i===7||i===3?'<path fill="#c5c682" d="M0 188Q240 108 505 166T920 116V250H0Z"/>':growth>=4?water:''}
  ${i===5?'<path fill="#f8dea3" d="M411 250C660 205 265 184 459 145 337 184 699 199 545 250Z"/>':''}
  <path fill="#406c53" d="M0 147Q222 154 330 236L445 250H0ZM900 144Q698 159 619 224L494 250H900Z"/>
  ${growth>=2?pine(161,198,1.39)+pine(223,204,.93)+pine(740,201,1.38)+pine(685,217,.89):''}
  ${growth>=3?pine(70,221,2.05)+pine(824,231,2.4)+pine(884,207,1.56)+pine(275,228,.64):''}
  ${i===3||i===5?many(7,k=>pine(300+k*53,160+k%3*8,1+k%3*.42)):''}
  ${i===3?'<path fill="#ffdf8d" opacity=".34" d="M295 0L550 250H477L271 0ZM360 0L696 250H550Z"/>':''}
  ${i===2?'<ellipse cx="450" cy="235" rx="148" ry="37" fill="#715238"/><g class="sway"><path d="M451 216Q475 148 429 112" fill="none" stroke="#2b6243" stroke-width="10"/><path fill="#357048" d="M449 139Q350 153 344 62Q436 67 449 139M458 164Q461 65 570 79Q552 166 458 164"/><path fill="#93b94c" d="M449 139Q350 153 344 62ZM458 164Q461 65 570 79Z"/></g>':''}
  ${i===7?'<path fill="#67412b" d="M407 237Q459 207 436 134L376 85 441 121 459 61 460 128 529 82 468 150Q450 213 504 237Z"/><g class="sway" fill="#32603c"><circle cx="381" cy="92" r="51"/><circle cx="502" cy="91" r="61"/><circle cx="441" cy="59" r="58"/><circle fill="#719243" cx="401" cy="62" r="44"/><circle fill="#85a454" cx="472" cy="50" r="41"/></g>':''}
  ${growth>=5?'<path class="flight" stroke="#183549" stroke-width="3" fill="none" d="M412 44q13-2 20 9 8-13 22-12M466 65q9-1 14 7 6-9 16-9M376 32q8 0 12 6 6-8 14-8"/>':''}
  ${growth>=1?'<g class="sway">'+many(growth>=7?54:16,k=>'<path stroke="#c6d57f" stroke-width="3" d="M'+(k%2?700+k*49%193:k*47%223)+' 250l-5 -'+(k*23%40+5)+'"/><circle fill="'+(k%3?'#ffc668':'#fff5c3')+'" cx="'+((k%2?700+k*49%193:k*47%223)-5)+'" cy="'+(245-k*23%40)+'" r="4"/>')+'</g>':''}
  ${growth===9&&i===9?'<path fill="#ffe790" opacity=".42" d="M392 152h116l68 98H295Z"/>':''}
  </svg>`;
}
function escapeText(t){
  const tmp=document.createElement('span');tmp.textContent=t;return tmp.innerHTML;
}
function verseText(ref){
  return verses[ref].map(([v,t])=>'<p><sup>'+v+'</sup> <span class="excerpt">'+escapeText(t)+' </span></p>').join('');
}
const glossary={
 'grace':'God’s undeserved kindness and favor.',
 'Sabbath':'The seventh day of the week, set apart for rest and worship.',
 'repentance':'Turning away from wrongdoing and toward God.',
 'gospel':'The good news of what Jesus has done for us.',
 'resurrection':'Being raised from death to life.',
 'judgment':'God’s work of bringing the truth to light and setting things right.',
 'salvation':'God’s gift of rescue from sin and death through Jesus.',
 'baptism':'A public expression of faith in Jesus through immersion in water.',
 'mercy':'Compassion shown to someone in need of help or forgiveness.',
 'sanctuary':'A sacred place set apart for worship.',
 'stewardship':'Caring responsibly for what God has entrusted to us.',
 'Creator':'The One who made the world and gives life to every person.',
 'forgiveness':'Letting go of a debt or wrong. Forgiveness can coexist with boundaries and accountability.',
 'holy':'Set apart for a special purpose belonging to God.',
 'sin':'Choosing a way that goes against God’s love and harms our relationship with Him or with others.',
 'the Word':'John’s name for Jesus, who shows us what God is like.',
 'faith':'Trusting God, even while you still have questions.',
 'prayer':'Speaking honestly with God and making room to listen.',
 'dignity':'The worth every person has simply because they are human.'
};
state.answers??={};
let reflectionNumber=0;
function choices(prompt,answers,correct,why,quizIndex){
  prompt=escapeText(prompt);
  const answerKey=why?'quiz'+quizIndex:'reflection'+reflectionNumber++;
  const box=add('div','choices','<span class="eyeline">'+(why?'Check your understanding':'Personal reflection')+'</span><strong>'+prompt+'</strong>');
  if(why)badge($('.eyeline',box),'quiz',quizIndex);
  const feedback=add('div','answer');feedback.role='status';
  answers.forEach((label,i)=>{
    const b=add('button','option',label);b.setAttribute('aria-pressed','false');
    function select(restore=false){
      const deselect=!why&&b.getAttribute('aria-pressed')==='true';
      all('.option',box).forEach(el=>el.setAttribute('aria-pressed','false'));
      if(!deselect)b.setAttribute('aria-pressed','true');
      if(!restore){
        state.answers[answerKey]=deselect?null:i;
        if(why&&i===correct)reward('quiz',quizIndex);
        save();
      }
      if(why)feedback.textContent=i===correct?'That’s right. See '+why+'.':'Take another look at '+why+' and try again.';
    };
    b.onclick=()=>select();
    box.append(b);
    if(state.answers[answerKey]===i)select(true);
  });
  box.append(feedback);
  if(why)passage(box,why,'https://www.biblegateway.com/passage/?search='+encodeURIComponent(why)+'&version=NKJV','check'+quizIndex);
  return box;
}
const sentenceBreaks=window.Intl?.Segmenter?new Intl.Segmenter('en',{granularity:'sentence'}):null;
function splitText(el){
  if(el.children.length)return;
  const text=el.textContent;
  const sentences=sentenceBreaks?[...sentenceBreaks.segment(text)].map(s=>s.segment):text.match(/[^.!?]+[.!?]*\s*/g)||[text];
  el.replaceChildren(...sentences.map(s=>{
    const line=document.createElement('span');line.className='spoken';line.textContent=s;return line;
  }));
}
function explain(body){
  const used=new Set();
  for(const line of all('.spoken',body)){
    const parts=line.textContent.split(/\b(Creator|forgiveness|holy|sin|the Word|faith|prayer|dignity|Sabbath|grace|gospel|repentance|resurrection|judgment|salvation|baptism|mercy|sanctuary|stewardship)\b/g);
    if(parts.length===1)continue;
    line.replaceChildren(...parts.map(word=>{
      if(!Object.hasOwn(glossary,word)||used.has(word))return word;
      used.add(word);
      const term=document.createElement('button');term.className='term';term.textContent=word;
      term.setAttribute('aria-expanded','false');
      const def=add('span','definition',glossary[word]);def.hidden=true;
      term.onclick=e=>{
        if(e.target.closest('mark')||!getSelection().isCollapsed)return;
        def.hidden=!def.hidden;term.setAttribute('aria-expanded',String(!def.hidden))
      };
      const wrap=document.createElement('span');wrap.append(term,def);return wrap;
    }));
  }
}

let active=null,token=0;
function stop(){
  token++;
  if(active){active.toggle.textContent='Resume';active.line?.classList.remove('speaking');active=null;window.speechSynthesis.cancel()}
}
function player(parent,id,label,lines){
  const bar=add('div','voice','<button type="button">Listen</button><select aria-label="Reading speed"><option value=".75">0.75×</option><option value="1">1×</option><option value="1.25">1.25×</option><option value="1.5">1.5×</option></select><button class="restart" aria-label="Restart narration">↺</button><small role="status"></small>');
  const toggle=$('button',bar),rate=$('select',bar),status=$('small',bar);
  parent.prepend(bar);
  if(!window.speechSynthesis||!window.SpeechSynthesisUtterance){bar.textContent='Read aloud is unavailable in this browser.';return}
  const p={toggle,line:null};
  rate.value=state.rate||'1';
  let pos=state.position[id]||0;
  if(pos>=lines.length)pos=0;
  if(pos)toggle.textContent='Resume';status.textContent=label+' · '+(pos+1)+' / '+lines.length;
  function run(){
    stop();active=p;const ticket=token;toggle.textContent='Pause';
    function say(){
      if(token!==ticket)return;
      p.line?.classList.remove('speaking');
      if(pos>=lines.length){active=null;state.position[id]=pos=0;save();toggle.textContent='Replay';status.textContent='Finished';return}
      p.line=lines[pos];p.line.classList.add('speaking');
      state.position[id]=pos;save();
      status.textContent=label+' · '+(pos+1)+' / '+lines.length;
      const r=p.line.getBoundingClientRect();
      if(r.top<60||r.bottom>innerHeight-70)p.line.scrollIntoView({block:'center',behavior:motion()?'smooth':'instant'});
      const copy=p.line.cloneNode(true);all('.definition',copy).forEach(el=>el.remove());
      const u=new SpeechSynthesisUtterance(copy.textContent.trim());u.lang='en-US';u.rate=Number(rate.value);
      u.onend=()=>{if(ticket===token){pos++;say()}};
      u.onerror=()=>{if(ticket===token){stop();status.textContent='No voice available. Check your device’s speech settings.'}};
      speechSynthesis.speak(u);
    }
    say();
  }
  toggle.onclick=()=>active===p?stop():run();
  $('.restart',bar).onclick=()=>{pos=0;run()};
  rate.onchange=()=>{state.rate=rate.value;save();all('.voice select').forEach(s=>s.value=state.rate);if(active===p)run()};
  if(parent.matches('details'))parent.addEventListener('toggle',()=>{if(!parent.open&&active===p)stop()});
  return bar;
}
function motion(){return !matchMedia('(prefers-reduced-motion: reduce)').matches}
window.addEventListener('pagehide',stop);
const passageRefs=[];
function passage(container,ref,href,id,question,answer){
  const card=add('details','passage'+(question?' reveal':''),'<summary>'+escapeText(question||ref)+'</summary><div class="verse-body"><span class="eyeline">'+ref+' · KJV</span>'+verseText(ref)+(answer?'<p class="excerpt insight">'+answer+'</p>':'')+'<a href="'+href.replaceAll('&','&amp;')+'" target="_blank" rel="noopener noreferrer">Read NKJV on Bible Gateway ↗</a></div>');
  container.append(card);
  if(!question){
    const index=passageRefs.indexOf(ref);
    if(index<0)passageRefs.push(ref);
    const slot=index<0?passageRefs.length-1:index;
    badge($('summary',card),'passages',slot);
    card.addEventListener('toggle',()=>{if(card.open)reward('passages',slot)});
  }
  const box=$('.verse-body',card);
  all('.excerpt',box).forEach(splitText);
  const bar=player(card,id,'Scripture',all('.spoken',box));if(bar)$('summary',card).after(bar);return card;
}
const garden=add('div','garden');garden.setAttribute('aria-live','polite');$('.journey-map').append(garden);
const milestones=['A quiet valley','First wildflowers','Young pines','A growing grove','Water in the valley','Birds in flight','A new forest','The meadow blooms','Sunrise','The valley in full light'];
function progress(){
  const n=state.done.filter(Boolean).length,stage=n===count?9:Math.ceil(n*8/count);
  garden.innerHTML=scene(9,stage)+'<div><strong>'+milestones[stage]+'</strong><span>'+n+' of '+count+' stops complete</span></div>';
  stops.forEach((b,i)=>{
    b.classList.toggle('walked',!!state.done[i]);
    $('.stop-marker span',b).textContent=state.done[i]?'✓':String(i+1).padStart(2,'0');
    const btn=$('.finish-stop',sections[i]);
    btn.setAttribute('aria-pressed',String(!!state.done[i]));
    btn.textContent=state.done[i]?'✓ Stop complete · 10 XP · Undo':'Mark stop complete · +10 XP';
    if(!b.matches('.is-current'))$('small',b).textContent=state.done[i]?'Completed':'';
  });
  const trail=$('.journey-trail')||$('.journey-route svg');
  if(trail){
    const base=$('path',trail);
    if(base){
      let walked=$('.walk',trail);
      if(!walked){
        walked=base.cloneNode();walked.setAttribute('class','walk');walked.setAttribute('stroke','#256050');walked.setAttribute('stroke-width','10');walked.setAttribute('pathLength','100');trail.insertBefore(walked,trail.lastElementChild);
      }
      let continuous=0;
      while(state.done[continuous]&&continuous<count)continuous++;
      walked.setAttribute('stroke-dasharray',(Math.min(count-1,continuous)*100/(count-1))+' 101');
    }
  }
}
function complete(i,value){
  reward('done',i,value);progress();
  if(value&&motion())garden.animate([{boxShadow:'0 0 0 0 #ffc352'},{boxShadow:'0 0 30px 6px #ffc352'},{boxShadow:'none'}],{duration:1300});
}
const current=()=>sections.findIndex(s=>!s.hidden);
const observer='IntersectionObserver' in window?new IntersectionObserver(entries=>{
  for(const e of entries)if(e.isIntersecting){e.target.classList.add('arrive');observer.unobserve(e.target)}
}):null;
sections.forEach((section,i)=>{
  const body=$('.section-content',section);
  const original=all('p,h3,li,blockquote',body);
  const view=(i+number)%9;
  const hero=add('div','vista',scene(view).replaceAll('pan'+view+'x9','pan'+view+'x9u'+i));
  hero.role='img';hero.setAttribute('aria-label',scenes[view]);
  body.prepend(hero);
  original.filter(el=>!el.querySelector('a')).forEach(splitText);
  explain(body);
  if(i===0){
    const questions=original.slice(1,6);
    questions.forEach(el=>el.classList.add('opening-question'));
  }
  const lines=all('.spoken',body);
  const title=$('h2',section).textContent.trim(),reflection=title==='Think About It',weeklySection=title.startsWith('Try This');
  if(reflection){
    const instruction=$('p',body);
    if(instruction?.textContent.trim()==='Write your answers in your own words.')instruction.hidden=true;
    const intro=add('p','invitation excerpt','These questions are optional. Your choices are saved automatically here. Choose a starting point or take time with a question below.');
    const prompts=all('ol>li',body);
    const first=prompts.shift();
    if(first){
      const box=choices(first.textContent.replaceAll(' ↗',''),lessonData.options);
      first.closest('ol').before(intro,box);
      if(!$('a',first))first.hidden=true;
      for(const [index,item] of Array.from(prompts).entries()){
        const key='prompt'+i+'-'+index;
        const row=add('div','reflection-tools');
        for(const label of ['I’ve reflected on this','Come back to this']){
          const b=add('button','',label);b.setAttribute('aria-pressed','false');
          if(state.answers[key]===label)b.setAttribute('aria-pressed','true');
          b.onclick=()=>{const active=b.getAttribute('aria-pressed')==='true';all('button',row).forEach(x=>x.setAttribute('aria-pressed','false'));if(!active)b.setAttribute('aria-pressed','true');state.answers[key]=active?null:label;save()};
          row.append(b);
        }
        item.append(row);
      }
    }
  }
  const spoken=lines.filter(line=>!line.closest('[hidden]'));
  if(reflection)spoken.unshift($('.choices strong',body));
  const playerBar=spoken.length?player(body,'s'+i,'Section',spoken):null;
  if(playerBar)hero.after(playerBar);
  let j=0;
  const originals=all('a.bible-link',body);
  const groups=new Map();
  for(const a of originals){
    const parent=a.closest('p,li,h3,blockquote')||a;
    if(!groups.has(parent)){
      const group=add('div','passages');groups.set(parent,group);
      if(parent.matches('li'))parent.append(group);
      else parent.after(group);
    }
    const group=groups.get(parent),ref=a.firstChild.textContent.trim();
    const card=passage(group,ref,a.href,'v'+i+'-'+j++);
    a.setAttribute('aria-label','Open '+ref+' in this guide');a.querySelector('.external')?.setAttribute('hidden','');
    a.onclick=e=>{if(e.ctrlKey||e.metaKey||e.target.closest('mark'))return;e.preventDefault();card.open=true;card.scrollIntoView({block:'center'});$('summary',card).focus({preventScroll:true})};
  }
  for(const [parent] of groups){
    if(parent.matches('.read-line')||parent.matches('p')){
      const copy=parent.cloneNode(true);all('a',copy).forEach(a=>a.remove());
      if(!copy.textContent.replace(/\b(Read|and|also|see|or)\b|[.,;: ]/gi,'').trim())parent.hidden=true;
    }
  }
  if(weeklySection||(reflection&&number===13)){
    function checklist(parent,k,label){
      const task=add('label','day check-day','<input type="checkbox"> '+label);
      const input=$('input',task);input.checked=!!state.week[k];
      badge(task,'week',k);input.onchange=()=>{reward('week',k,input.checked);weekly()};
      parent.append(task);
    }
    if(number===13){
      body.append(add('h3','', 'Three readings for this week'));
      ['Daniel 7:9–10','Psalm 9:7–10','1 Samuel 16:7'].forEach((ref,k)=>{
        passage(body,ref,'https://www.biblegateway.com/passage/?search='+encodeURIComponent(ref)+'&version=NKJV','week'+k);
        checklist(body,k,'Day '+(k+1)+' reading complete');
      });
    }else{
      const dayItems=original.filter(el=>/^Day [0-9]+/.test(el.textContent.trim()));
      dayItems.forEach((el,k)=>{
        const slot=add('div','checks');
        if(el.matches('li'))el.append(slot);
        else if(el.matches('h3')){
          if(dayItems[k+1])dayItems[k+1].before(slot);else body.append(slot);
        }else (groups.get(el)||el).after(slot);
        checklist(slot,k,'Day '+(k+1)+' complete');
      });
    }
    checklist(body,days,'Reflect on one thing you discovered.');
    body.append(add('div','week-count'));weekly();
  }
  const [q,ref,answer]=reveals[i];
  const reveal=add('div','wonder','<span class="eyeline">Which word is missing?</span>');
  passage(reveal,ref,'https://www.biblegateway.com/passage/?search='+encodeURIComponent(ref)+'&version=NKJV','r'+i,'“'+q+'”','Missing word · '+escapeText(answer));
  badge($('.eyeline',reveal),'explored',i);
  const questionCard=$('details',reveal);
  questionCard.addEventListener('toggle',()=>{if(questionCard.open)reward('explored',i)});
  const mid=$('h3',body);
  if(mid&&!weeklySection&&!mid.querySelector('a'))mid.before(reveal);else body.append(reveal);
  if(i===Math.floor(count/3))body.append(choices(...quiz[0]));
  if(i===count-2)body.append(choices(...quiz[1]));
  const keep=add('aside','discovery','<span class="eyeline">Something to remember</span><p class="excerpt">'+escapeText(quotes[i])+'</p><button data-save-line>Save to My Notes</button>');
  body.append(keep);
  const tools=add('div','stop-actions','<button class="finish-stop"></button><button class="see-map">View map ↑</button>');
  $('.finish-stop',tools).onclick=()=>complete(i,!state.done[i]);
  $('.see-map',tools).onclick=()=>{stops[i].focus({preventScroll:true});(i<3?$('.journey-map'):stops[i]).scrollIntoView({block:i<3?'start':'center',behavior:motion()?'smooth':'instant'})};
  tools.append(add('span','xp-total'));
  body.append(tools);
  const returnMap=add('button','map-link','↑ View map · Stop '+(i+1)+' of '+count);
  returnMap.onclick=$('.see-map',tools).onclick;
  hero.before(returnMap);
  all(':scope > p,:scope > h3,:scope > aside,:scope > .choices,:scope > .wonder',body).forEach(el=>observer?.observe(el));
});
function weekly(){$('.week-count').textContent=state.week.filter(Boolean).length+' of '+weeklyCount+' activities complete'}
const route=$('.journey-route svg');
if(route)new MutationObserver(()=>{if(!$('.walk',route))progress()}).observe(route,{childList:true});
new MutationObserver(records=>{if(records.some(r=>r.target.matches(".guide-section"))){stop();progress()}}).observe($('.reading-paper'),{attributes:true,subtree:true,attributeFilter:['hidden'],attributeOldValue:true});
$('#continue-section').addEventListener('click',()=>{
  const i=current();if(i>=0)complete(i,true);
  if(i===count-1)$('#completion').classList.add('celebrate');
},true);
rewards.push(['passages','Scripture passages opened',passageRefs.length,5]);
maximum+=passageRefs.length*5;
state.openCards??={};
all('.guide-section details').forEach((card,index)=>{
  if(Object.hasOwn(state.openCards,index))card.open=state.openCards[index];
  card.addEventListener('toggle',()=>{
    if(state.openCards[index]!==card.open){state.openCards[index]=card.open;save()}
  });
});
paintXP();progress();
})();
});

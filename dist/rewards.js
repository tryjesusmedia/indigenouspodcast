window.lessonStore.ready.then(()=>{
'use strict';
const $=s=>document.querySelector(s), root=$('#journey-content'), id='indigenous:journey';
const counts=[9,11,11,11,12,14,14,13,16,15,14,15,15,9,17,17,19,17,17,18,10,12,11,12,12,14,14,15,14,13];
const guide=i=>'guide'+String(i+1).padStart(2,'0');
const read=k=>{try{return JSON.parse(lessonStore.getItem(k))||{}}catch{return {}}};
const today=()=>{const d=new Date();return Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000};
const monday=d=>d-(d+3)%7;
const count=a=>Array.isArray(a)?a.filter(x=>x===true).length:0;
function save(data){
 try{lessonStore.setItem(id,JSON.stringify(data))}catch{
   if(!$('#save-error'))document.body.insertAdjacentHTML('afterbegin','<p role="alert" id="save-error">Unable to save. Check available browser storage.</p>');
 }
}
function stats(){
 const data=read(id),days=data.days||{},current=today();
 const s={stops:0,passages:0,finished:0,quiz:0,base:0,days,best:0,streak:0,bestDay:0,week:0,daily:0,weeks:0,checked:[],next:null};
 counts.forEach((n,i)=>{
   const v=read('indigenous:'+guide(i)+':journey'),done=count(v.done?.slice(0,n)),q=count(v.quiz),p=count(v.passages);
   s.stops+=done;s.passages+=p;s.quiz+=q;
   s.base+=10*(done+q)+5*(count(v.explored)+count(v.week)+p);
   if(done===n){s.finished++;s.checked.push(i)}
   else if(!s.next)s.next='/'+guide(i)+'#section-'+(1+Array.from({length:n},(_,k)=>k).find(k=>!v.done?.[k]));
 });
 const weeks={},dates=Object.keys(days).map(Number).sort((a,b)=>a-b);
 let run=0,gap=false,prev=-100;
 for(const d of dates){
   if(d>current)continue;
   if(d-prev===2&&!gap&&run>=3){gap=true;run++}
   else if(d-prev===1)run++;
   else{gap=false;run=1}
   prev=d;s.best=Math.max(run,s.best);s.bestDay=Math.max(s.bestDay,days[d].actions||0);
   if(days[d].quiz&&days[d].word)s.daily++;
   weeks[monday(d)]=(weeks[monday(d)]||0)+1;
 }
 s.protected=!gap&&run>=3&&current-prev<=2;
 s.streak=current-prev<=1||(current-prev===2&&s.protected)?run:0;
 s.week=weeks[monday(current)]||0;s.weeks=Object.values(weeks).filter(n=>n>=3).length;
 s.bonus=s.finished*50+Math.floor(s.finished/5)*150+(s.finished===30?1000:0);
 s.xp=s.base+s.bonus+s.daily*25+s.weeks*50;
 s.level=1+Math.floor(s.xp/250);
 return s;
}
function activity(field,answer){
 const data=read(id);data.days??={};
 const day=data.days[today()]??={};
 if(field)day[field]=answer;
 day.actions=(day.actions||0)+1;save(data);
}
const items=s=>({
 sky:[['Natural',0],['Sunrise',50],['Sunset',250],['Northern lights',1500]],
 season:[['Summer',0],['Spring',100],['Autumn',400],['Winter',800]],
 friend:[['None',0],['Rabbit',25],['Fox',300],['Deer',750]],
 backdrop:[['Parchment',0],['Forest',75],['Lake',350],['Dusk',650]]
});
function prefs(s){
 const p=read(id).prefs||{};
 for(const [k,v] of Object.entries(items(s)))if(!v.some(([name,x])=>name===p[k]&&s.xp>=x))p[k]=v[0][0];
 return p;
}
function badges(s){return [
 ['First Steps','Complete your first stop',s.stops,1,'🌱'],
 ['Growing Roots','Finish five lessons',s.finished,5,'🌲'],
 ['Steady Flame','Study on seven days in a streak',s.best,7,'🔥'],
 ['Scripture Explorer','Open 50 passages',s.passages,50,'📖'],
 ['Mountain Climber','Finish 15 lessons',s.finished,15,'🏔️'],
 ['New Horizons','Finish 25 lessons',s.finished,25,'🌄'],
 ['Journey Complete','Finish all 30 lessons',s.finished,30,'🏆']
]}
const collection=['Wildflowers','River bend','Pine grove','Twilight','Snowfall','Aurora'];
function celebrate(text){
 if(!text)return;
 $('#journey-toast')?.remove();
 const el=document.createElement('a');el.id='journey-toast';el.href='/journey';el.role='status';el.textContent='✦ '+text;
 document.body.append(el);setTimeout(()=>el.remove(),5200);
}
let prior=stats();
function update(){
 const s=stats(),p=prefs(s);
 const theme=s.finished===30&&p.sky==='Natural'?'Northern lights':p.sky;
 document.documentElement.dataset.sky=theme;
 document.documentElement.dataset.season=p.season;
 const menu=$('a.journey-link');if(menu)menu.textContent='My Journey · '+s.xp.toLocaleString()+' XP →';
 if(!root)return s;
 const d=today(),day=s.days[d]||{},q=dailyBible.quiz[d%dailyBible.quiz.length],m=dailyBible.word[d%dailyBible.word.length];
 const solved=day.quiz&&day.word;
 const week=s.week>=3;
 const band=Math.floor(s.finished/5);
 const tiles=badges(s).map(([title,desc,val,target,icon])=>`<li class="${val>=target?'earned':''}"><span aria-hidden="true">${icon}</span><strong>${title}</strong><small>${desc}</small><b>${val>=target?'Earned':val+' / '+target}</b></li>`).join('');
 const calendar=Array.from({length:28},(_,i)=>{
   const date=d-27+i,t=new Date(date*86400000),label=t.toLocaleDateString('en-US',{timeZone:'UTC',month:'short',day:'numeric',weekday:'short'});
   return `<li class="${s.days[date]?'active':''}" title="${label}" aria-label="${label} · ${s.days[date]?'studied':'no activity'}">${t.getUTCDate()}${s.days[date]?' ✓':''}</li>`;
 }).join('');
 root.innerHTML=`<section class="profile" data-bg="${p.backdrop}">
 <div class="profile-top"><div><small>LEVEL ${s.level} · ${250-s.xp%250} XP to level ${s.level+1}</small><h2>${s.xp.toLocaleString()} XP</h2></div>
 <a href="${s.next||'/welcome'}">${s.next?'Continue studying →':'Revisit the guides'}</a></div>
 <div id="your-valley">${valley(s,p)}</div>
 <div class="figures"><div><b>${s.finished} / 30</b>Lessons</div><div><b>${s.stops}</b>Stops</div><div><b>${s.passages}</b>Passages</div><div><b>${s.streak}</b>Day streak</div></div>
 </section>
 <p class="guide-note">Your valley grows as you complete stops. ${s.finished<30?'Finish all 30 lessons to light up the natural sky.':'Your valley is complete! Select Natural to see the northern lights.'} Saved in this browser.</p>
 <nav class="journey-tabs"><a href="#today">Challenges</a><a href="#design">Customize</a><a href="#awards">Awards</a><a href="#prizes">Prizes</a></nav>
 <section id="today" class="jcard"><small>DAILY CHALLENGE · ${solved?'25 XP earned':'+25 XP for both'}</small><h2>Today’s Bible challenge</h2>
 <div class="two"><div><h3>${q[0]}</h3>${q[1].map((label,i)=>`<button data-choice="${i}" ${day.quiz?'disabled':''} class="${day.quiz&&i===q[2]?'correct':''}">${label}</button>`).join('')}<p id="quiz-result" role="status">${day.quiz?'Correct! ':''}${q[3]}</p></div>
 <div><h3>Mystery Scripture</h3><p>“${m[0].replace('____',day.word?m[2]:'_____')}”</p><p>${m[1]} · KJV</p>
 ${day.word?'<b>✓ Solved</b>':'<form id="missing"><label>Missing word or phrase<input required autocomplete="off" maxlength="80"></label><button>Check answer</button></form><details><summary>Hint</summary>Starts with '+m[2][0]+', '+m[2].length+' characters.</details>'}
 <p id="word-result" role="status"></p></div></div>
 <hr><h3>Weekly challenge · ${week?'50 XP earned':'+50 XP'}</h3>
 <p>Study on three different days, Monday through Sunday. ${s.week} day${s.week===1?'':'s'} this week.</p></section>
 <section class="jcard"><h2>Study calendar</h2><p>Last 28 days · ${s.streak} day streak · Personal best ${s.best} days</p>
 <ol class="calendar">${calendar}</ol>
 <p>Complete a new study activity or solve a daily question to mark a day. A streak of three earns protection for one missed day per streak. ${s.protected?'Protection available.':''}</p>
 <p>Best day · ${s.bestDay} activities &nbsp; · &nbsp; ${s.daily} daily challenges &nbsp; · &nbsp; ${s.weeks} weekly challenges &nbsp; · &nbsp; ${s.quiz} lesson checks correct</p></section>
 <section class="jcard" id="design"><h2>Make the valley yours</h2><p>Sky and season also change your lesson maps. Choose any unlocked style.</p>
 <div class="two">${Object.entries(items(s)).map(([key,list],i)=>`<label>${['Sky','Season','Wildlife companion','Profile background'][i]}<select data-item="${key}">${list.map(([name,x])=>`<option value="${name}" ${s.xp<x?'disabled':''} ${p[key]===name?'selected':''}>${name}${s.xp<x?' · '+x+' XP':''}</option>`).join('')}</select></label>`).join('')}</div>
 <a href="#your-valley">See my valley ↑</a></section>
 <section class="jcard" id="awards"><h2>My trophy collection</h2><ul class="trophies">${tiles}</ul>
 <h3>Landscape collection · ${band} of 6</h3><div class="prints">${collection.map((name,i)=>`<div class="${band>i?'open':'locked'}"><div id="art${i}"></div><b>${name}</b><small>${band>i?'Collected':(i+1)*5+' lessons'}</small></div>`).join('')}</div></section>
 <section class="jcard" id="prizes"><h2>Milestone prizes</h2><p>${band===6?'All six milestones reached.':(band+1)*5-s.finished+' more lessons to your next prize.'}</p><div id="prize-list"></div></section>
 <details class="jcard"><summary>How I earned ${s.xp.toLocaleString()} XP</summary><p>Lesson activities · ${s.base} XP. Each stop and correct quiz earns 10 XP. Each passage, question explored and weekly exercise earns 5 XP once per lesson activity.</p><p>Lesson bonuses · ${s.bonus} XP. Earn 50 per completed lesson, 150 extra for each set of five and 1,000 extra for all 30. Undoing work adjusts your XP and unlocks.</p><p>Challenges · ${s.daily*25+s.weeks*50} XP. Earn 25 per daily pair and 50 per weekly goal.</p></details>`;
 collection.forEach((name,i)=>{
   const art=valley({finished:0,stops:[2,5,28,98,208,411][i]},{sky:['Sunrise','Natural','Natural','Sunset','Natural','Northern lights'][i],season:['Spring','Summer','Autumn','Summer','Winter','Winter'][i],friend:['None','Rabbit','Deer','Fox','Rabbit','Deer'][i]});
   $('#art'+i).innerHTML=art.replaceAll('vistaSky','vistaSky'+i).replaceAll('veil','veil'+i);
 });
 renderPrizes($('#prize-list'),s,p,read,save,id);
 root.querySelectorAll('[data-item]').forEach(el=>el.onchange=()=>{
   const data=read(id);data.prefs={...p,[el.dataset.item]:el.value};save(data);
   const name=el.dataset.item;update();$('[data-item="'+name+'"]').focus({preventScroll:true});
 });
 function draft(key,value){
   if(d!==today())return;
   const data=read(id);
   data.draft={...(data.draft?.date===d?data.draft:{}),date:d,[key]:value};
   save(data);
 }
 const draftData=read(id).draft;
 if($('#missing input')){
   if(draftData?.date===d)$('#missing input').value=draftData.word||'';
   $('#missing input').oninput=e=>draft('word',e.target.value);
 }
 if(!day.quiz&&draftData?.date===d&&Number.isInteger(draftData.choice)){
   const old=root.querySelectorAll('[data-choice]')[draftData.choice];
   if(old){old.classList.add('retry');$('#quiz-result').textContent='Try again. Read '+q[3]+'.'}
 }
 function answer(field){
   if(d!==today()){update();return}
   const before=stats();activity(field,true);const after=update();
   celebrate(after.xp>before.xp?'Challenge complete · +'+(after.xp-before.xp)+' XP':'Correct!');prior=after;
 }
 root.querySelectorAll('[data-choice]').forEach(el=>el.onclick=()=>{
   if(+el.dataset.choice===q[2])answer('quiz');
   else {
     root.querySelectorAll('[data-choice]').forEach(x=>x.classList.toggle('retry',x===el));
     draft('choice',+el.dataset.choice);
     $('#quiz-result').textContent='Try again. Read '+q[3]+'.';
   }
 });
 if($('#missing'))$('#missing').onsubmit=e=>{
   e.preventDefault();
   const clean=x=>x.toLowerCase().replace(/[^a-z0-9]/g,'');
   if(clean($('#missing input').value)===clean(m[2]))answer('word');
   else $('#word-result').textContent='Try again or open the hint.';
 };
 return s;
}
update();
window.addEventListener('study-reward',e=>{
 const {value,key,index}=e.detail;
 if(value){
   const data=read(id),tag=document.body.dataset.guide+key+index;
   data.earned??={};
   if(!data.earned[tag]){data.earned[tag]=true;save(data);activity()}
 }
 const s=update();
 const titles=badges(s).filter(([, ,v,t],i)=>v>=t&&badges(prior)[i][2]<t).map(a=>a[0]);
 if(s.finished>prior.finished)titles.push('Lesson complete · +'+(s.bonus-prior.bonus)+' XP');
 if(s.weeks>prior.weeks)titles.push('Weekly challenge · +50 XP');
 if(s.level>prior.level)titles.push('Level '+s.level);
 if(s.finished>prior.finished&&s.finished%5===0)titles.push('Prize unlocked');
 if(s.finished>prior.finished&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
   const stars=document.createElement('div');stars.className='star-shower';stars.setAttribute('aria-hidden','true');
   for(let i=0;i<32;i++){
     const star=document.createElement('i');star.textContent='✦';
     star.style.cssText='left:'+Math.random()*98+'%;animation-delay:'+Math.random()*.65+'s;font-size:'+(12+Math.random()*24)+'px';
     stars.append(star);
   }
   document.body.append(stars);setTimeout(()=>stars.remove(),3200);
 }
 if(titles.length)celebrate(titles.join(' · '));
 prior=s;
});
window.addEventListener('pageshow',e=>{if(e.persisted)prior=update()});
window.addEventListener('storage',e=>{if(!e.key||e.key.includes('indigenous:'))prior=update()});
if(root){
 let last=today();
 setInterval(()=>{if(last!==today()){last=today();prior=update()}},30000);
}
});

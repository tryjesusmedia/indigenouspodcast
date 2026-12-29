function paintLandscape(map,stops,lesson){
  const {number:n,place,kind,colors}=lesson;
  const [sky,haze,deep,land,accent]=colors.map(c=>'#'+c);
  const route=map.querySelector('.journey-route');
  map.classList.add('atlas');
  map.querySelector('.journey-landscape').style.backgroundColor=land;map.style.setProperty('--deep',deep);map.style.setProperty('--accent-map',accent);
  map.querySelector('.journey-heading h2').textContent=place;
  map.querySelector('.journey-hint').textContent='Choose a stop along the trail.';
  const rand=k=>{let a=Math.sin(371*n+137.2*k)*9999;return a-Math.floor(a)};
  const many=(count,fn)=>Array.from({length:count},(_,k)=>fn(k)).join('');
  const snow=kind==='peak',rock=kind==='mesa',sea=kind==='coast',plain=kind==='grass',night=kind==='aurora';
  const sun=240+rand(21)*415;
  const hills=(base,amp,fill,offset)=>'<path fill="'+fill+'" d="M-50 '+base+many(13,k=>' Q'+(k*80-10)+' '+(base-amp*rand(k+offset))+' '+(k*80+30)+' '+(base-amp*rand(k+71+offset)*.45))+' V290H-50Z"/>';
  const horizon=`<svg aria-hidden="true" viewBox="0 0 900 260" preserveAspectRatio="xMidYMid slice">
  <defs><linearGradient id="dawn" x2="0" y2="1"><stop stop-color="${sky}"/><stop offset=".8" stop-color="${haze}"/></linearGradient></defs>
  <rect width="900" height="260" fill="url(#dawn)"/>
  ${night?many(75,k=>`<circle fill="#fff8d4" cx="${rand(k)*900}" cy="${rand(k+70)*120}" r="${.4+rand(k)*1.5}"/>`)+`<path d="M0 110Q175 -40 418 63T900 21Q738 123 506 85T0 130" fill="${haze}" opacity=".42"/>`:''}
  <circle cx="${sun}" cy="92" r="68" fill="#fff0bf" opacity=".26"/><circle cx="${sun}" cy="92" r="${night?26:44}" fill="#fff2cb"/>
  <g class="clouds" opacity=".48" fill="#fff6df">${many(4,k=>`<path transform="translate(${rand(k+11)*820} ${25+rand(k)*65})" d="M0 10Q16 2 37 4Q69 -21 90 2L155 10Z"/>`)}</g>
  ${hills(170,97,sky,13)}
  ${rock?many(6,k=>`<path transform="translate(${k*180-80} 212) scale(1 ${.35+rand(k+3)})" fill="${deep}" d="M-45 0L-15-28 4-33 18-107 80-105 91-35 122-21 165 0Z"/><path fill="${accent}" transform="translate(${k*180-80} 212) scale(1 ${.35+rand(k+3)})" d="M18-107L52-106 46-44 -15-28 4-33Z"/>`):plain||sea?hills(186,94,deep,29):many(6,k=>`<g transform="translate(${k*185-30} 199) scale(1 ${.4+rand(k+5)*.65})"><path fill="${deep}" d="M-140 0L-46-96 0-154 45-94 156 0Z"/><path fill="${sky}" d="M0-154L45-94 156 0 32-45Z"/><path fill="#fff6df" opacity="${snow?1:.58}" d="M-46-96L0-154 45-94 6-119 0-105 -17-121Z"/></g>`)}
  ${sea||night?'<rect y="162" width="900" height="96" fill="'+sky+'"/>'+many(28,k=>`<path stroke="#fff1c4" opacity=".55" stroke-width="3" d="M${rand(k)*900} ${165+rand(k+35)*66}h${20+rand(k)*90}"/>`):''}
  <g stroke="${deep}" fill="none" stroke-width="3" transform="translate(${sun>450?310:510} 57)"><path d="M0 0q14 0 20 10Q29 -3 42-3M-34 19q10-2 16 6 4-9 15-10M48 31q9 0 15 7 6-8 14-8"/></g>
  ${hills(246,65,land,36)}</svg>`;
  const art=document.createElement('div');art.className='backcountry';art.setAttribute('aria-hidden','true');
  route.before(art);art.innerHTML=horizon;
  const rows=[];let remaining=stops.length;
  while(remaining){
    let size=remaining<=3?remaining:remaining===4?2:rand(32+rows.length)>.4?3:2;
    rows.push(size);remaining-=size;
  }
  let idx=0;
  rows.forEach((size,row)=>{
    const reverse=(n+row)%2;
    for(let j=0;j<size;j++){
      const b=stops[idx],col=reverse?size-j-1:j;
      b.style.setProperty('--row',row+1);
      b.style.setProperty('--col',1+col*6/size+' / span '+6/size);
      b.style.setProperty('--drop',Math.round(6+rand(idx+60)*32)+'px');
      b.style.setProperty('--offset',Math.round((rand(idx+20)-.5)*24)+'px');
      b.style.setProperty('--edge',Math.round(rand(idx+78)*13)+'%');
      b.style.setProperty('--space',Math.round(8+rand(idx+95)*19)+'px');
      b.classList.toggle('east',(idx+n)%2===1);idx++;
    }
  });
  const field=document.createElementNS('http://www.w3.org/2000/svg','svg');
  art.append(field);
  function draw(){
    const w=route.clientWidth,h=route.clientHeight-180;if(w<=0||h<=0)return;
    field.setAttribute('viewBox','0 0 '+w+' '+h);
    const bends=Math.ceil(h/210);
    const course='M'+Math.round(w*(.15+.7*rand(16)))+' -8'+many(bends,k=>` Q${rand(k)*w*1.8-w*.4} ${k*215+100} ${w*(.12+rand(k+6)*.76)} ${215*(k+1)}`);
    const shape=rock?'<path d="M-20 0l11-18 16-4 15 22Z"/><path fill="'+haze+'" d="M-20 0l11-18 16-4-13 18Z"/>':
      sea?'<path d="M-35 0Q-15-12 0 0T35 0" stroke="#fff7d7" stroke-width="3" fill="none"/>':
      plain?'<path stroke="'+deep+'" stroke-width="3" d="M0 0l-9-21M0 0l6-28M0 0l15-15"/><circle cx="-9" cy="-21" r="5" fill="'+haze+'"/><circle cx="6" cy="-28" r="6" fill="#ffcd64"/>':
      kind==='forest'?'<path d="M-3 0v-52h6V0"/><ellipse rx="21" ry="34" cy="-51"/><ellipse rx="12" ry="25" cx="-7" cy="-56" fill="'+haze+'" opacity=".5"/>':
      '<path d="M-3 0v-13h-22l13-21h-7l12-22h-6L0-87l13 31H7l12 22h-7l13 21H3V0Z"/><path fill="'+(snow?'white':land)+'" opacity=".55" d="M0-87l-13 31h6l-12 22h7l-13 21 25-8Z"/>';
    field.innerHTML=`<defs><g id="landmark" fill="${deep}">${shape}</g></defs>
    ${many(bends,k=>`<path d="M0 ${k*210+80}q${w*.35} ${-120*rand(k)} ${w*.6} 0T${w*1.4} ${k*210}v190Q${w/2} ${k*210+35} 0 ${k*210+230}Z" fill="${k%2?haze:deep}" opacity=".16"/>`)}
    <path d="${course}" fill="none" stroke="${sea?sky:rock?haze:'#4c9daa'}" stroke-width="${w*(sea?.56:kind==='river'?.17:.077)}" opacity=".78"/>
    <path d="${course}" fill="none" stroke="#fff4cd" stroke-width="3" stroke-dasharray="33 60" opacity=".67"/>
    ${many(Math.ceil(w*h/7900),k=>`<use href="#landmark" transform="translate(${rand(k+7)*w} ${rand(k+157)*h}) scale(${.32+.84*rand(k+300)})" opacity="${.55+rand(k+52)*.43}"/>`)}
    ${many(Math.ceil(w*h/2700),k=>`<circle cx="${rand(k+17)*w}" cy="${rand(k+317)*h}" r="${rand(k+26)*3+1}" fill="${k%3?haze:'#fff0c5'}" opacity=".63"/>`)}`;
  }
  new ResizeObserver(draw).observe(route);draw();
}

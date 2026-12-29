function valley(s,p){
  const repeat=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('');
  const night=p.sky==='Northern lights'||(s.finished===30&&p.sky==='Natural');
  const autumn=p.season==='Autumn',winter=p.season==='Winter',spring=p.season==='Spring';
  const [sky,mist,hill,land,grass]=night?['#101936','#347981','#205465','#193e4b','#103044']:
    p.sky==='Sunset'?['#684c81','#ffad73','#955565','#72404c','#382f46']:
    p.sky==='Sunrise'?['#6193b5','#ffdb8b','#70918c','#4f7766','#254c47']:
    ['#377c95','#fce8ba','#6a9896','#68916a','#305f53'];
  const rnd=i=>Math.abs(Math.sin(i*193.4));
  const trees=repeat(Math.min(60,5+Math.ceil(s.stops/6)),i=>{
    const x=i%2?rnd(i)*308:900-rnd(i)*301,y=222+rnd(i+3)*118;
    const scale=(0.23+rnd(i+8)*.6)*(.55+Math.min(1,s.stops/150));
    return `<g transform="translate(${x} ${y}) scale(${scale})"><path stroke="#523c31" stroke-width="6" d="M0 0V-72"/><path d="M0 -129L-20 -85H-12L-32 -49H-21L-41 -12H41L21 -49H32L12 -85H20Z" fill="${autumn?['#bd582c','#ce832b','#993721'][i%3]:i%3?grass:'#184849'}"/><path d="M0 -129L-20 -85H-12L-32 -49H-21L-41 -12L-4 -22Z" fill="${winter?'#efffff':'#ffeeb7'}" opacity="${winter?.86:.21}"/></g>`;
  });
  const animal=p.friend==='Rabbit'?`<g fill="#e3bb8b"><ellipse rx="22" ry="16"/><circle cx="18" cy="-18" r="13"/><ellipse cx="13" cy="-37" rx="5" ry="16"/><ellipse cx="23" cy="-37" rx="4" ry="14"/><circle cx="-21" cy="-3" r="7" fill="white"/><circle cx="22" cy="-20" r="2" fill="#162337"/></g>`:
   p.friend==='Fox'?`<path d="M0 0Q-58 10 -54 -33Q-11 -22 0 -9" fill="#d86c32"/><path d="M-54 -33L-35 -27L-46 -15Z" fill="#ffe9cf"/><path d="M-16 2L0 -39L14 2M-19 -59L1 -48L21 -59L17 -34L1 -21L-16 -34Z" fill="#eb863b"/><path fill="#fff3d1" d="M-16 -38L0 -31L18 -38L1 -20Z"/><circle cy="-25" r="3"/><circle cx="-8" cy="-40" r="2"/><circle cx="9" cy="-40" r="2"/>`:
   p.friend==='Deer'?`<g fill="#b66b3b"><ellipse cy="-30" rx="30" ry="14"/><path d="M15 -30L24 -68L34 -68L30 -25L23 3H18L17 -21H-17L-22 3H-26L-27 -35Z"/><ellipse cx="34" cy="-67" rx="14" ry="8"/><path d="M28 -67L12 -83L27 -80L33 -70L41 -84L39 -69Z"/><circle cx="37" cy="-69" r="2" fill="#102931"/></g>`:'';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 376" role="img" aria-label="Mountain valley with ${s.stops} completed stops">
  <defs><linearGradient id="vistaSky" x2="0" y2="1"><stop stop-color="${sky}"/><stop offset=".58" stop-color="${mist}"/></linearGradient><linearGradient id="veil" x2=".2" y2="1"><stop stop-color="#68ffeb" stop-opacity="0"/><stop offset=".78" stop-color="#57f6bb"/><stop offset="1" stop-color="#b99aff" stop-opacity=".1"/></linearGradient></defs>
  <rect width="900" height="376" fill="url(#vistaSky)"/>
  ${night?repeat(72,i=>`<circle cx="${rnd(i)*890}" cy="${rnd(i+44)*135}" r="1" fill="white"/>`)+ '<path class="aurora" fill="url(#veil)" d="M0 0H900V32Q758 164 558 80T0 119Z"/>':''}
  <circle cx="543" cy="103" r="75" fill="#fff5bf" opacity=".2"/><circle cx="543" cy="103" r="46" fill="#fff6ce"/>
  <path d="M0 142L92 78L154 116L260 43L367 137L422 102L527 168L684 57L744 109L808 64L900 120V282H0Z" fill="${hill}"/>
  <path d="M160 112L260 43L331 106L266 72L269 85L228 79ZM614 107L684 57L728 95L684 77L658 95L658 84Z" fill="#fef6dd" opacity=".82"/>
  <path d="M0 93Q239 130 449 208Q716 184 900 87V376H0Z" fill="${land}"/>
  <path d="M0 144Q336 260 544 218L900 147V376H0Z" fill="${winter?'#cedee2':autumn?'#cc994b':spring?'#93b76c':land}"/>
  ${s.stops>=3?'<path d="M430 200Q656 215 463 242T406 290Q623 315 504 376H230Q538 332 346 302T431 236Q619 216 430 200" fill="#78c3c6"/><path class="flow" d="M494 226L454 229M365 263H437M416 327H517M380 346H445" stroke="#e0f2d9" stroke-dasharray="18 11" stroke-width="3"/>':''}
  <path d="M0 247Q254 267 348 376H0ZM900 230Q680 254 501 376H900Z" fill="${winter?'#eef6ff':grass}"/>
  ${trees}
  ${s.stops>=1&&!winter?repeat(Math.min(145,10+s.stops),i=>`<circle cx="${i%2?rnd(i)*330:900-rnd(i)*345}" cy="${317+rnd(i+7)*57}" r="${1+rnd(i+4)*3}" fill="${['#fff8d2','#ffd547','#fc9069'][i%3]}"/>`):''}
  ${s.stops>=6?'<g class="flock" stroke="#142b3c" fill="none" stroke-width="2.8"><path d="M347 65q12 0 18 10q6 -10 18 -9M382 48q8 0 13 7q5 -8 13 -6M395 79q7 0 11 6q6 -7 12 -6"/></g>':''}
  <g transform="translate(627 340) scale(1.4)"><g class="companion">${animal}</g></g>
  ${winter?repeat(80,i=>`<circle cx="${rnd(i)*900}" cy="${rnd(i+6)*360}" r="2" fill="white"/>`):''}</svg>`;
}

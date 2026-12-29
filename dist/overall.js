window.lessonStore.ready.then(()=>{
  const stops=[9, 11, 11, 11, 12, 14, 14, 13, 16, 15, 14, 15, 15, 9, 17, 17, 19, 17, 17, 18, 10, 12, 11, 12, 12, 14, 14, 15, 14, 13];
  const total=stops.reduce((a,b)=>a+b,0);
  const section=document.querySelector('#overall');
  const bar=section.querySelector('progress');
  bar.max=total;
  function update(){
    let completed=0;
    for(const [index,count] of stops.entries()){
      const guide='guide'+String(index+1).padStart(2,'0');
      try{
        const done=JSON.parse(lessonStore.getItem('indigenous:'+guide+':journey'))?.done;
        if(Array.isArray(done))completed+=done.slice(0,count).filter(x=>x===true).length;
      }catch{}
    }
    const percent=Number((100*completed/total).toFixed(1))+'%';
    bar.value=completed;
    bar.setAttribute('aria-valuetext',percent+' complete');
    section.querySelector('#overall-percent').textContent=percent;
    section.querySelector('#overall-detail').textContent=completed+' of '+total+' stops completed across '+stops.length+' lessons';
    section.hidden=false;
  }
  update();
  window.addEventListener('pageshow',update);
  window.addEventListener('storage',update);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)update()});
});

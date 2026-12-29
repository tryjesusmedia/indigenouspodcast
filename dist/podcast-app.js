(()=>{
  'use strict';
  const root=document.documentElement;
  const display=matchMedia('(display-mode: standalone), (display-mode: minimal-ui), (display-mode: window-controls-overlay)');
  let promptEvent,button,installed=false;
  function sync(){
    if(!button)return;
    button.hidden=installed||display.matches||navigator.standalone===true;
    button.setAttribute('aria-haspopup','dialog');
  }
  window.addEventListener('beforeinstallprompt',event=>{
    event.preventDefault();promptEvent=event;sync();
  });
  window.addEventListener('appinstalled',()=>{
    installed=true;promptEvent=null;sync();document.querySelector('#ip-help[open]')?.close();
  });
  display.addEventListener?.('change',sync);
  if('serviceWorker' in navigator&&window.isSecureContext){
    navigator.serviceWorker.register('/podcast-worker.js',{scope:'/'}).catch(()=>{});
  }
  function ready(){
    button=document.getElementById('ip-install');
    sync();
    const help=document.createElement('dialog');
    help.id='ip-help';help.setAttribute('aria-labelledby','ip-title');
    const apple=/iPhone|iPad|iPod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
    const android=/Android/i.test(navigator.userAgent);
    const instructions=[
      ['iPhone or iPad','Open this page in Safari.','Tap Share. If needed, open the page menu first.','Choose Add to Home Screen. Turn on Open as Web App if shown, then tap Add.'],
      ['Android','Open this page in Chrome.','Tap the three-dot menu and choose Add to Home screen or Install app.','Choose Install if offered, then confirm. If only Create shortcut is available, use it for quick access.'],
      ['Computer','Open this page in Chrome or Edge.','Select the install icon in the address bar, or look for Install in the browser menu. Confirm the installation.','On a Mac using Safari, choose File → Add to Dock.']
    ];
    const preferred=apple?0:android?1:2;
    help.innerHTML='<div class="dialog-top"><h2 id="ip-title">Install Indigenous Podcast</h2><button autofocus type="button">Close</button></div><div class="ip-body"><p>Open your guides from the Indigenous Podcast icon.</p></div>';
    const content=help.querySelector('.ip-body');
    for(const i of [preferred,...[0,1,2].filter(n=>n!==preferred)]){
      const [name,...steps]=instructions[i];
      const panel=document.createElement('details');
      panel.open=i===preferred;
      panel.innerHTML='<summary>'+name+'</summary><ol>'+steps.map(step=>'<li>'+step+'</li>').join('')+'</ol>';
      content.append(panel);
    }
    document.body.append(help);
    help.querySelector('button').onclick=()=>help.close();
    help.addEventListener('close',()=>button.focus({preventScroll:true}));
    button.onclick=async()=>{
      if(promptEvent){
        const event=promptEvent;promptEvent=null;
        button.disabled=true;
        try{
          await event.prompt();
          const choice=await event.userChoice;
          if(choice.outcome==='accepted'){installed=true;sync()}
          return;
        }catch{}finally{button.disabled=false}
      }
      if(help.showModal){help.showModal();help.scrollTop=0}
      else window.alert(instructions[preferred].join('\n'));
    };
    const viewport=window.visualViewport;
    const modes=document.getElementById('modes');
    let frame;
    function position(){
      frame=0;
      const w=viewport?.width||innerWidth,h=viewport?.height||innerHeight;
      const x=viewport?.offsetLeft||0,y=viewport?.offsetTop||0;
      for(const [key,v] of Object.entries({w,h,x,y})){
        root.style.setProperty('--ip-'+key,v+'px');
      }
      if(!modes||modes.hidden)return;
      const anchor=modes.previousElementSibling.getBoundingClientRect();
      const below=y+h-anchor.bottom-16,above=anchor.top-y-16;
      const height=modes.scrollHeight;
      const room=below>=height?below:Math.max(above,below);
      modes.style.maxHeight=Math.max(44,Math.min(h-16,room))+'px';
      const mw=modes.offsetWidth,mh=modes.offsetHeight;
      const left=anchor.left+(anchor.width-mw)/2;
      const top=below>=height||below>=above?anchor.bottom+6:anchor.top-mh-6;
      modes.style.left=Math.max(x+8,Math.min(x+w-mw-8,left))+'px';
      modes.style.top=Math.max(y+8,Math.min(y+h-mh-8,top))+'px';
    }
    function schedule(){if(!frame)frame=requestAnimationFrame(position)}
    if(modes)new MutationObserver(position).observe(modes,{attributes:true,attributeFilter:['hidden']});
    for(const surface of [window,viewport]){
      surface?.addEventListener('resize',schedule);
      surface?.addEventListener('scroll',schedule,{passive:true});
    }
    position();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',ready);
  else ready();
})();

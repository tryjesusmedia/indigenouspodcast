function renderPrizes(root,s,p,read,save,id){
 const lessons=[
  ['A path at your feet','Psalm 119:105','Thy word is a lamp unto my feet, and a light unto my path.','A lamp shows the ground nearby. What is one step you can take today, even while bigger questions remain?'],
  ['Ask for wisdom','James 1:5','If any of you lack wisdom, let him ask of God, that giveth to all men liberally, and upbraideth not; and it shall be given him.','Name one decision you face. Ask God for wisdom. Give yourself time to listen and seek wise counsel.'],
  ['A place to rest','Matthew 11:28','Come unto me, all ye that labour and are heavy laden, and I will give you rest.','Think of a burden you carry in silence. What would it sound like to tell Jesus about it in your own words?'],
  ['Peace to carry','John 14:27','Peace I leave with you, my peace I give unto you: not as the world giveth, give I unto you. Let not your heart be troubled, neither let it be afraid.','Jesus spoke about peace as His friends faced change. Where could a moment of quiet help you today?'],
  ['A small act of love','1 John 3:18','My little children, let us not love in word, neither in tongue; but in deed and in truth.','Who could use a call, a meal or a listening ear? Choose one act of care that you can follow through on.']
 ];
 const names=['Scripture phone wallpaper','Five quiet mornings · devotional PDF','Five Scripture cards to print','Bonus audio reflection · Breakfast by the water','My digital devotional journal','Personalized completion certificate'];
 const episode='Welcome to this bonus reflection, Breakfast by the Water. If you have a Bible nearby, you can follow along in John chapter twenty-one, verses one through seventeen. Imagine the slow trip back to shore. The disciples have been fishing all night. The sky is getting light. Their net is empty. Someone on the beach calls out to ask if they have any fish. They have to say no. I wonder what it felt like to admit that, after all those hours of work. Then the stranger suggests casting the net on the other side. The net fills, and one of them recognizes Jesus. By the time the disciples come ashore, there is a fire with fish and bread. Jesus invites them to breakfast. Think about the order of that morning. Peter had denied knowing Jesus three times. There was a hard conversation ahead. Yet Jesus made room for him at the fire and offered him food. After breakfast Jesus asks Peter about his love for Him, and gives him work to do, caring for others. If you have been holding back because of a mistake, stay with that picture for a moment. What would it mean to accept the invitation to breakfast? Take a little time today to read that conversation for yourself. Then consider one person you could welcome at your table. Thank you for spending this time with Indigenous Podcast.';
 function download(blob,name){
   const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000);
 }
 function canvas(w,h){
   const c=document.createElement('canvas');c.width=w;c.height=h;
   const ctx=c.getContext('2d');ctx.fillStyle='#fbf6e9';ctx.fillRect(0,0,w,h);ctx.textAlign='center';
   return ctx;
 }
 function write(c,text,y,size,max=1010,color='#14213d',font='Georgia'){
   c.font=size+'px '+font;c.fillStyle=color;
   let line='';
   for(const word of text.split(/\s+/)){
     if(line&&c.measureText(line+' '+word).width>max){c.fillText(line,c.canvas.width/2,y,max);y+=size*1.38;line=''}
     line+=(line?' ':'')+word;
   }
   c.fillText(line,c.canvas.width/2,y,max);return y+size*1.38;
 }
 function frame(c){
   c.strokeStyle='#ad8742';c.lineWidth=4;c.strokeRect(40,40,c.canvas.width-80,c.canvas.height-80);
   c.strokeStyle='#1e554b';c.lineWidth=2;c.strokeRect(52,52,c.canvas.width-104,c.canvas.height-104);
 }
 // A PDF with embedded JPEG pages preserves the device's lettering for names.
 function pdf(pages,name){
   const encoder=new TextEncoder(),parts=[],offsets=[0];let length=0;
   function push(v){const b=typeof v==='string'?encoder.encode(v):v;parts.push(b);length+=b.length}
   function object(n,v){offsets[n]=length;push(n+' 0 obj\n'+v)}
   push('%PDF-1.4\n');
   object(1,'<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');
   object(2,'<< /Type /Pages /Count '+pages.length+' /Kids ['+pages.map((_,i)=>(3+i*3)+' 0 R').join(' ')+'] >>\nendobj\n');
   pages.forEach((c,i)=>{
     const n=3+i*3,w=c.width/2,h=c.height/2;
     const bytes=Uint8Array.from(atob(c.toDataURL('image/jpeg',.94).split(',')[1]),v=>v.charCodeAt(0));
     const draw='q '+w+' 0 0 '+h+' 0 0 cm /P Do Q\n';
     object(n,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 '+w+' '+h+'] /Resources << /XObject << /P '+(n+1)+' 0 R >> >> /Contents '+(n+2)+' 0 R >>\nendobj\n');
     object(n+1,'<< /Type /XObject /Subtype /Image /Width '+c.width+' /Height '+c.height+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+bytes.length+' >>\nstream\n');
     push(bytes);push('\nendstream\nendobj\n');
     object(n+2,'<< /Length '+draw.length+' >>\nstream\n'+draw+'endstream\nendobj\n');
   });
   const start=length;
   push('xref\n0 '+offsets.length+'\n0000000000 65535 f \n');
   offsets.slice(1).forEach(n=>push(String(n).padStart(10,'0')+' 00000 n \n'));
   push('trailer\n<< /Size '+offsets.length+' /Root 1 0 R >>\nstartxref\n'+start+'\n%%EOF');
   download(new Blob(parts,{type:'application/pdf'}),name+'.pdf');
 }
 function wallpaper(){
   const c=canvas(1080,2160),img=new Image();
   img.onload=()=>{
     c.fillStyle='#123947';c.fillRect(0,0,1080,2160);
     c.drawImage(img,-460,570,2000,836);
     write(c,lessons[0][2],1580,55,900,'#fff4d2');
     write(c,'Psalm 119:105  ·  KJV',1870,34,900,'#f1cc84','Arial');
     c.canvas.toBlob(b=>download(b,'light-on-my-path.png'));
   };
   img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(valley(s,p).replace('<svg ','<svg width="1800" height="752" '));
 }
 function resource(cards){
   const pages=[];
   if(cards){
     const c=canvas(1224,1584);
     lessons.forEach(([,ref,verse],i)=>{
       const y=i*292+62;
       c.strokeStyle='#ad8742';c.strokeRect(65,y,1094,278);
       write(c,verse,y+75,34,996);write(c,ref+' · KJV',y+231,26,960,'#296054','Arial');
     });pages.push(c.canvas);
   }else lessons.forEach(([title,ref,verse,question],i)=>{
     const c=canvas(1224,1584);frame(c);
     write(c,'FIVE QUIET MORNINGS     /     DAY '+(i+1),185,28,980,'#286354','Arial');
     write(c,title,350,68);write(c,verse,533,42,930);write(c,ref+' · KJV',810,29,900,'#286354','Arial');
     write(c,question,965,36,890);
     for(let y=1210;y<=1370;y+=80)c.fillRect(165,y,894,2);
     write(c,'INDIGENOUS PODCAST    ·    indigenouspodcast.org',1470,24,970,'#286354','Arial');
     pages.push(c.canvas);
   });
   pdf(pages,cards?'scripture-cards':'five-quiet-mornings');
 }
 function certificate(name){
   const c=canvas(1584,1224);frame(c);
   write(c,'INDIGENOUS PODCAST',205,44,1260,'#1e554b','Arial');
   write(c,'Certificate of Completion',385,88,1360);
   write(c,'Presented to',506,38);
   c.font='italic 76px Georgia';c.fillText(name,792,654,1320);
   c.fillStyle='#ad8742';c.fillRect(264,700,1056,3);
   write(c,'For completing all 30 Bible study guides',825,49,1300);
   write(c,'411 stops   ·   '+new Date().toLocaleDateString(undefined,{dateStyle:'long'}),922,36);
   write(c,'indigenouspodcast.org',1070,32,1040,'#1e554b','Arial');pdf([c.canvas],'journey-certificate');
 }
 names.forEach((name,i)=>{
   const n=5*(i+1),el=document.createElement('article');root.append(el);
   el.innerHTML='<small>'+n+' lessons · '+(s.finished>=n?'Unlocked':'Locked')+'</small>';
   if(s.finished<n){el.innerHTML+='<strong>'+name+'</strong>';return}
   const details=document.createElement('details');details.innerHTML='<summary>'+name+'</summary>';el.append(details);
   const action=(label,fn)=>{
     const b=document.createElement('button');b.textContent=label;b.onclick=fn;details.append(b);return b;
   };
   if(i===0)action('Download wallpaper',wallpaper);
   if(i===1||i===2)action('Download PDF',()=>resource(i===2));
   if(i===3){
     details.innerHTML+='<p>John 21:1–17 · Narrated by your device</p>';
     if('speechSynthesis' in window){
       action('Listen',()=>{speechSynthesis.cancel();const voice=new SpeechSynthesisUtterance(episode);voice.lang='en-US';voice.rate=.94;speechSynthesis.speak(voice)});
       action('Stop',()=>speechSynthesis.cancel());
     }
     const transcript=document.createElement('p');transcript.textContent=episode;details.append(transcript);
   }
   if(i===4){
     const entry=document.createElement('textarea');entry.placeholder='What stayed with you today?';entry.setAttribute('aria-label','Personal journal');entry.maxLength=40000;
     entry.value=read(id).journal||'';
     entry.oninput=()=>{const data=read(id);data.journal=entry.value;save(data)};
     details.innerHTML+='<p>Saved in this browser. Anyone using this browser profile can read your entries.</p>';
     details.append(entry);action('Download my journal',()=>download(new Blob([entry.value],{type:'text/plain'}),'my-journal.txt'));
   }
   if(i===5){
     details.innerHTML+='<label>Name for your certificate<input maxlength="80" autocomplete="off"></label>';
     const input=details.querySelector('input');
     action('Download certificate',()=>{if(input.value.trim())certificate(input.value.trim());else input.focus()});
     const note=document.createElement('p');note.textContent='You’ve reached the printed prize milestone. Free Bibles and workbooks are not currently available to request.';details.append(note);
   }
 });
}

// Always load the current guide. Show a retry page only when navigation fails.
self.addEventListener('fetch',event=>{
  const request=event.request;
  if(request.mode!=='navigate'||request.method!=='GET'||new URL(request.url).origin!==location.origin)return;
  event.respondWith(fetch(request).catch(()=>new Response(`<!doctype html>
<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Indigenous Podcast</title><style>body{background:#f4ede1;color:#14213d;font:1.2rem/1.5 system-ui;max-width:28rem;margin:12vh auto;padding:1rem}a{display:inline-block;padding:.7em 1em;background:#14213d;color:white;border-radius:12px}</style>
<h1>Indigenous Podcast</h1><p>Check your connection to open the guide.</p><a href="">Try again</a></html>`,{headers:{'Content-Type':'text/html; charset=utf-8'}})));
});

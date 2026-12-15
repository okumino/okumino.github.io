const core='okumino-shell-3', media='okumino-cards-1';
const files=['index.html','y-hece.html','y-cumle.html','d-hece.html','d-kelime.html','d-cumle.html','z-hece.html','z-kelime.html','z-cumle.html','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png','icon-maskable.png'];
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(core);
 await cache.addAll(files.map(name=>new Request(new URL(name,self.registration.scope),{cache:'reload'})));
 await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith('okumino-shell-')&&k!==core)await caches.delete(k);
 await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
 const req=event.request,url=new URL(req.url);
 if(req.method!=='GET'||url.origin!==location.origin)return;
 const name=url.pathname.slice(1)||'index.html';
 if(files.includes(name)){
 event.respondWith((async()=>{
  const cache=await caches.open(core);
  const old=await cache.match(name);
  if(old&&(!navigator.onLine||!name.endsWith('.html')))return old;
  try{
   const res=await fetch(req,{cache:'no-cache',signal:AbortSignal.timeout(4500)});
   if(res.ok){await cache.put(name,res.clone()).catch(()=>{});return res}
   return old||res;
  }catch(e){return old||Response.error()}
 })());
 }else if(/^(d-kelime|z-kelime|d-cumle|y-cumle|z-cumle)-[1-4]\/\d+\.(jpg|webp)$/.test(name)){
 event.respondWith((async()=> (await (await caches.open(media)).match(name))||fetch(req))());
 }
});

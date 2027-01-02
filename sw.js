// OKUMINO: keep downloaded illustrations; update only the page cache.
const core='okumino-shell-17', media='okumino-cards-1';
const files=['index.html','y-hece.html','y-cumle.html','d-hece.html','d-kelime.html','d-cumle.html','z-hece.html','z-kelime.html','z-cumle.html','c-hece.html','c-kelime.html','c-cumle.html','b-hece.html','b-kelime.html','b-cumle.html','g-hece.html','g-kelime.html','g-cumle.html','c-sesi-hece.html','c-sesi-kelime.html','c-sesi-cumle.html','sh-sesi-hece.html','sh-sesi-kelime.html','sh-sesi-cumle.html','p-sesi-hece.html','p-sesi-kelime.html','p-sesi-cumle.html','h-sesi-hece.html','h-sesi-kelime.html','h-sesi-cumle.html','v-sesi-hece.html','v-sesi-kelime.html','v-sesi-cumle.html','gh-sesi-hece.html','gh-sesi-kelime.html','gh-sesi-cumle.html','f-sesi-hece.html','f-sesi-kelime.html','f-sesi-cumle.html','j-sesi-hece.html','j-sesi-kelime.html','j-sesi-cumle.html','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png','icon-maskable.png'];
const address=name=>new URL(name,self.registration.scope).href;
async function valid(name,res){
 if(!res||!res.ok)return false;
 if(name.endsWith('.html'))return /<html(?:\s|>)/i.test((await res.clone().text()).slice(0,1200));
 if(name.endsWith('.png'))return (res.headers.get('content-type')||'').includes('image/');
 if(name.endsWith('.webmanifest')){try{return !!(await res.clone().json()).start_url}catch{return false}}
 return true;
}
async function timedFetch(url,timeout=8000){
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),timeout);
 try{return await fetch(url,{cache:'no-cache',signal:controller.signal})}finally{clearTimeout(timer)}
}
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(core);
 // Reject incomplete releases, including successful HTTP responses with empty HTML.
 await Promise.all(files.map(async name=>{
  const res=await timedFetch(address(name),(/^(?:gh|f|j)-sesi-/.test(name))?120000:30000);
  if(!await valid(name,res))throw Error('Eksik dosya: '+name);
  await cache.put(address(name),res);
 }));
 await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 await self.clients.claim();
 for(const k of await caches.keys())if(k.startsWith('okumino-shell-')&&k!==core)await caches.delete(k);
})()));
const offline=()=>new Response('<!doctype html><html lang="tr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>OKUMİNO</title><body style="font:18px system-ui;text-align:center;padding:24px;color:#403268"><h1>OKUMİNO</h1><p>Bu çalışma şu anda açılamıyor. İnternet bağlantınızı kontrol edin ve tekrar deneyin.</p><a href="index.html">Ana sayfa</a></body></html>',{status:503,headers:{'Content-Type':'text/html; charset=utf-8'}});
self.addEventListener('fetch',event=>{
 const req=event.request,url=new URL(req.url);
 if(req.method!=='GET'||url.origin!==self.location.origin)return;
 const name=url.pathname.slice(new URL(self.registration.scope).pathname.length)||'index.html';
 if(files.includes(name)){
 event.respondWith((async()=>{
  const cache=await caches.open(core),old=await cache.match(address(name));
  if(old&&!name.endsWith('.html'))return old;
  try{
   const res=await timedFetch(req);
   if(await valid(name,res)){await cache.put(address(name),res.clone()).catch(()=>{});return res}
  }catch{}
  return old||offline();
 })());
 }else if(/^(?:[bcdzyg]|c-sesi|sh-sesi|p-sesi|h-sesi|v-sesi)-(kelime|cumle)-\d+\/\d+\.(jpg|jpeg|webp|png)$/i.test(name)||/^v-sesi-(?:kelime\/\d{3}_[a-z0-9_]+\.webp|cumle\/\d{3}\.webp)$/i.test(name)){
 event.respondWith((async()=> (await (await caches.open(media)).match(address(name)))||fetch(req))());
 }
});

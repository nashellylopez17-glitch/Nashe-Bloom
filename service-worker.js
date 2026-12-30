/* Nashe Bloom: núcleo deportivo disponible sin conexión. */
const CACHE_NAME='nashe-bloom-v3-deporte-offline';
const SCOPE=new URL(self.registration.scope);
const FILES=['index.html','nashe-deporte-v7.html','manifest.webmanifest','colibri-192.png','colibri-512.png'];
const urls=FILES.map(name=>new URL(name,SCOPE).href);
function canonical(requestURL){
 const url=new URL(requestURL);
 if(url.origin!==SCOPE.origin||!url.pathname.startsWith(SCOPE.pathname))return null;
 const relative=url.pathname.slice(SCOPE.pathname.length)||'index.html';
 return FILES.includes(relative)?new URL(relative,SCOPE).href:null;
}
self.addEventListener('install',event=>{
 event.waitUntil((async()=>{
  const cache=await caches.open(CACHE_NAME);
  // All required files must be present before this worker takes control.
  await cache.addAll(urls.map(url=>new Request(url,{cache:'reload'})));
  await self.skipWaiting();
 })());
});
self.addEventListener('activate',event=>{
 event.waitUntil((async()=>{
  for(const key of await caches.keys())if(key.startsWith('nashe-bloom-')&&key!==CACHE_NAME)await caches.delete(key);
  await self.clients.claim();
 })());
});
async function preferNetwork(request,key){
 const cache=await caches.open(CACHE_NAME);
 const controller=new AbortController();
 const timer=setTimeout(()=>controller.abort(),3500);
 try{
  const response=await fetch(request,{cache:'no-cache',signal:controller.signal});
  if(response.ok){
   try{await cache.put(key,response.clone())}catch{}
   return response;
  }
  const saved=await cache.match(key);
  return saved||response;
 }catch{
  const saved=await cache.match(key);
  if(saved)return saved;
  if(request.mode==='navigate')return new Response('<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Nashe Bloom</title><body style="background:#0b1530;color:white;font:18px system-ui;padding:24px"><h1>Nashe Bloom</h1><p>Esta pantalla todavía no se ha guardado. Conéctate una vez a internet y abre Nashe Bloom para preparar el modo sin conexión.</p><p><a style="color:#8edbff" href="./">Volver al inicio</a></p></body></html>',{status:503,headers:{'Content-Type':'text/html; charset=utf-8'}});
  return Response.error();
 }finally{clearTimeout(timer)}
}
self.addEventListener('fetch',event=>{
 if(event.request.method!=='GET')return;
 const key=canonical(event.request.url);
 if(key)event.respondWith(preferNetwork(event.request,key));
});

'use strict';
const CACHE='linux-lab-ubuntu-5';
const ASSETS=['./','./404.html','./offline.html','./assets/js/connection.js?v=1','./index.html','./guia.html','./manifest.webmanifest','./assets/img/logo.svg','./assets/img/logo.svg?v=ubuntu1','./assets/css/styles.css','./assets/css/styles.css?v=6.1','./assets/css/level-cards.css','./assets/css/brand.css','./assets/css/motion.css?v=1','./assets/css/touch.css?v=2','./assets/js/missions.js','./assets/js/missions.js?v=6.1','./assets/js/app.js?v=ubuntu1','./assets/css/ubuntu.css?v=2','./assets/js/button-glow.js?v=1','./assets/js/guide.js','./assets/js/about.js?v=1','./assets/js/touch.js?v=2','./assets/css/fullscreen.css?v=2','./assets/js/fullscreen.js?v=2','./assets/js/install.js?v=1'];
const urls=new Set(ASSETS.map(path=>new URL(path,self.registration.scope).href));
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(ASSETS)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith('linux-lab-')&&key!==CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
  const request=event.request;
  if(request.method!=='GET')return;
  const url=new URL(request.url);
  const scope=new URL(self.registration.scope);
  if(url.origin!==scope.origin||!url.pathname.startsWith(scope.pathname))return;
  if(request.mode==='navigate'){
    event.respondWith((async()=>{
      const cache=await caches.open(CACHE);
      try{
        const response=await fetch(request);
        // Keep real HTTP errors distinct from connection failures.
        if(response.status===404){
          const custom=await cache.match(new URL('./404.html',scope).href);
          if(custom)return new Response(await custom.text(),{status:404,statusText:'Not Found',headers:{'Content-Type':'text/html; charset=utf-8'}});
        }
        if(response.ok&&urls.has(request.url))await cache.put(request,response.clone()).catch(()=>{});
        return response;
      }catch{
        const cached=await cache.match(request,{ignoreSearch:true});
        return cached||await cache.match(new URL('./offline.html',scope).href)||Response.error();
      }
    })());
    return;
  }
  if(!urls.has(request.url))return;
  event.respondWith((async()=>{
    const cache=await caches.open(CACHE);
    try{
      const response=await fetch(request);
      if(response.ok)await cache.put(request,response.clone()).catch(()=>{});
      return response;
    }catch{
      return await cache.match(request)||Response.error();
    }
  })());
});

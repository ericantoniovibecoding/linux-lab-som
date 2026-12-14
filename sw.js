'use strict';
const CACHE='linux-lab-ubuntu-2';
const ASSETS=['./','./index.html','./guia.html','./manifest.webmanifest','./assets/img/logo.svg','./assets/img/logo.svg?v=ubuntu1','./assets/css/styles.css','./assets/css/styles.css?v=6.1','./assets/css/level-cards.css','./assets/css/brand.css','./assets/css/motion.css?v=1','./assets/css/touch.css?v=2','./assets/js/missions.js','./assets/js/missions.js?v=6.1','./assets/js/app.js?v=ubuntu1','./assets/css/ubuntu.css?v=2','./assets/js/button-glow.js?v=1','./assets/js/guide.js','./assets/js/about.js?v=1','./assets/js/touch.js?v=2','./assets/js/install.js?v=1'];
const urls=new Set(ASSETS.map(path=>new URL(path,self.registration.scope).href));
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(ASSETS)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith('linux-lab-')&&key!==CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET'||!urls.has(event.request.url))return;
  event.respondWith(fetch(event.request).then(response=>{
    if(response.ok){const copy=response.clone();event.waitUntil(caches.open(CACHE).then(cache=>cache.put(event.request,copy)).catch(()=>{}));}
    return response;
  }).catch(()=>caches.match(event.request).then(cached=>cached||Response.error())));
});

'use strict';
const CACHE='linux-lab-retro-course-v11';
const ASSETS=[
  './', './index.html', './guia.html', './acerca.html', './404.html', './offline.html',
  './manifest.webmanifest', './assets/img/logo.svg?v=7',
  './assets/css/styles.css?v=7.1', './assets/css/level-cards.css?v=7', './assets/css/guide.css?v=9',
  './assets/css/retro-course.css?v=1', './assets/css/about.css?v=1', './assets/css/touch.css?v=7.1', './assets/css/fullscreen.css?v=7',
  './assets/js/missions.js?v=7', './assets/js/app.js?v=8',
  './assets/js/guide.js?v=9',
  './assets/js/touch.js?v=7.4', './assets/js/fullscreen.js?v=8',
  './assets/js/install.js?v=7', './assets/js/connection.js?v=7',
  './assets/img/devicon/html5.svg', './assets/img/devicon/css3.svg', './assets/img/devicon/javascript.svg', './assets/img/devicon/json.svg', './assets/img/devicon/python.svg', './assets/img/devicon/playwright.svg', './assets/img/devicon/git.svg', './assets/img/devicon/github.svg', './assets/img/devicon/githubactions.svg',
  './assets/img/devicon/LICENSE'
];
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

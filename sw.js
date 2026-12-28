"use strict";
/* сначала сеть, без сети из кэша */
const C='matstat-v11';
const FILES=['./','index.html','style.css','train.js','steps.js','report.js','memo.js','forms.js','labs.js','img/v17-hist.png','img/v17-line.png','img/v21-hist.png','img/v21-line.png','app.js','manifest.webmanifest','icons/icon-192.png','fonts/nunito-cyrillic-600-normal.woff2','fonts/nunito-cyrillic-900-normal.woff2','fonts/nunito-latin-600-normal.woff2','fonts/nunito-latin-900-normal.woff2'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)));self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!==C).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||!e.request.url.startsWith(self.registration.scope))return;
  e.respondWith(fetch(e.request,{cache:'no-cache'}).then(r=>{if(r.ok){const copy=r.clone();caches.open(C).then(c=>c.put(e.request,copy))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})));
});

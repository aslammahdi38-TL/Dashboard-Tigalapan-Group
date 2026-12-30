/* sw.js: menyimpan berkas tampilan (html modul, js, css, logo, huruf) di perangkat. Data dan alamat server tidak pernah lewat sini. */
'use strict';
const NAMA='tg-berkas-1',ASAL=self.location.origin;
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('tg-berkas-')&&x!==NAMA).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);if(e.request.method!=='GET')return;
 const huruf=/^fonts\.gstatic\.com$/.test(u.hostname),tetap=u.origin===ASAL&&(u.searchParams.has('v')||/\/assets\//.test(u.pathname));
 if(huruf||tetap)e.respondWith((async()=>{const c=await caches.open(NAMA),h=await c.match(e.request);if(h)return h;const r=await fetch(e.request);
  if(r.ok||r.type==='opaque'){await c.put(e.request,r.clone());if(tetap)for(const k of await c.keys()){const x=new URL(k.url);if(x.origin===ASAL&&x.pathname===u.pathname&&x.search!==u.search)c.delete(k)}}return r})());
});

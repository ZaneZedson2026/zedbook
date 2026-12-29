const CACHE="zedbook-v2";
self.addEventListener("install",e=>{
  e.waitUntil(caches.open(CACHE).then(c=>c.addAll(["/","/index.html","/manifest.json","/offline.html"])));
});
self.addEventListener("fetch",e=>{
  e.respondWith(
    fetch(e.request).catch(()=>caches.match(e.request).then(r=>r||caches.match("/offline.html")))
  );
});

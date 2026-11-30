/* nafes: the newest copy from the internet when it answers, the kept copy otherwise */
const CACHE="nafes-app";
const FILES=["./","manifest.json","icon-192.png","icon-512.png","icon-maskable.png","apple-touch-icon.png"];
self.addEventListener("install",e=>{
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:"reload"})))));
});
self.addEventListener("activate",e=>e.waitUntil(self.clients.claim()));
self.addEventListener("fetch",e=>{
  const url=new URL(e.request.url);
  /* the results sent to the teacher are never touched */
  if(e.request.method!=="GET"||url.origin!==location.origin||!url.href.startsWith(self.registration.scope))return;
  const asked=url.searchParams.has("u"),key=url.origin+url.pathname.replace(/index\.html$/,"");
  const fresh=fetch(url.href,{cache:"no-store"}).then(async r=>{
    if(!r.ok)throw new Error("answer");
    const c=await caches.open(CACHE);await c.put(key,r.clone());
    return r;
  });
  e.waitUntil(fresh.catch(()=>{}));
  e.respondWith((async()=>{
    const kept=await caches.match(key);
    if(!kept)return fresh.catch(()=>fetch(e.request));
    /* a weak connection does not hold the program back; an asked for update waits longer */
    const late=new Promise(done=>setTimeout(()=>done(kept),asked?30000:4000));
    return Promise.race([fresh.catch(()=>kept),late]);
  })());
});

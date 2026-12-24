const files=["photos.js","smash.html","smash.webp","stilton.html","stilton.webp","tortilla.html","tortilla.webp","pestosalmon.html","pestosalmon.webp","basilfish.html","basilfish.webp","mintlinguine.html","mintlinguine.webp","wraps.html", "courgette.html", "tuna.html", "orzo.html", "bass.html", "oregano.html", "wraps.webp", "courgette.webp", "tuna.webp", "orzo.webp", "bass.webp", "oregano.webp","all.html", "cod.html", "cod.webp", "cook.js", "dinner.html", "favourites.html", "fritters.html", "fritters.webp", "haddock.html", "haddock.webp", "icon192.png", "icon512.png", "index.html", "lunch.html", "manifest.webmanifest", "mushroom.html", "mushroom.webp", "norma.html", "norma.webp", "plaice.html", "plaice.webp", "pop.webp", "portions.js", "quesadilla.html", "quesadilla.webp", "ricotta.html", "ricotta.webp", "salad.html", "salad.webp", "salmon.html", "salmon.webp", "timer.css", "timer.js", "tray.html", "tray.webp"];
const cacheName='pops-kitchen-v5';
self.addEventListener('install',e=>e.waitUntil(caches.open(cacheName).then(c=>c.addAll(files)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);
 if(e.request.method!=='GET'||!u.href.startsWith(self.registration.scope))return;
 const key=u.pathname.endsWith('/')?'index.html':u.pathname.split('/').pop();
 if(!files.includes(key))return;
 e.respondWith((async()=>{
 const c=await caches.open(cacheName);
 try{const r=await fetch(new URL(key,self.registration.scope),{cache:'no-cache',signal:AbortSignal.timeout(4500)});
 if(r.ok){await c.put(key,r.clone());return r}
 return await c.match(key)||r;
 }catch{return await c.match(key)||Response.error()}
 })());
});

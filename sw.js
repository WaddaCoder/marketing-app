// Network first, so content updates show at once; the saved copy is used offline.
const CACHE='marketing-app-v14';
self.addEventListener('install',e=>e.waitUntil((async()=>{
  const c=await caches.open(CACHE);
  const m=await (await fetch('data/manifest.json',{cache:'no-cache'})).json();
  const books=await Promise.all(m.books.map(async p=>(await fetch(p)).json()));
  const fonts=['inter-latin','inter-latin-ext','cormorant-garamond-latin','cormorant-garamond-latin-ext'].map(f=>'fonts/'+f+'-wght-normal.woff2').concat('fonts/cormorant-garamond-latin-wght-italic.woff2');
  await c.addAll(['./','index.html','styles.css','app.js','app.webmanifest','data/manifest.json',m.concepts,m.examples,m.thinkers,m.clashes,...m.modules,...m.books,...books.map(b=>b.cover),...fonts]);
  self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  for(const k of await caches.keys()) if(k!==CACHE) await caches.delete(k);
  await clients.claim();
})()));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
  e.respondWith(fetch(e.request,{cache:'no-cache'}).then(r=>{
    if(r.ok){const copy=r.clone();caches.open(CACHE).then(c=>c.put(e.request,copy))}
    return r;
  }).catch(()=>caches.match(e.request,{ignoreSearch:true})));
});

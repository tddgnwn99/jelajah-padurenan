'use strict';
// Cache only this walkthrough and same-scope assets actually used by the player.
// Online requests always see the latest Pages response.
const root=self.registration.scope,key='jelajah-padurenan-v1091-'+root;
self.addEventListener('install',ev=>ev.waitUntil((async()=>{
 const cache=await caches.open(key),doc=await fetch(root,{cache:'reload'});
 if(!doc.ok)throw new Error('Halaman belum tersedia');
 const html=await doc.clone().text();
 const files=[...html.matchAll(/(?:src|href)="([\w.\/?=-]+)"/g)].map(m=>m[1]).filter(f=>!f.startsWith('/'));
 await cache.addAll([...new Set([...files,'icon9.svg','sky7.webp','atlas7.webp','stylo8.glb.gz?v=8','walker9.glb.gz?v=90'])]);
 await cache.put(root,doc);await self.skipWaiting()
})()));
self.addEventListener('activate',ev=>ev.waitUntil((async()=>{
 for(const k of await caches.keys())if([10,101,102,103,104,105,106,107,108,1081,1090].some(n=>k==='jelajah-padurenan-v'+n+'-'+root))await caches.delete(k);
 await self.clients.claim()
})()));
self.addEventListener('fetch',ev=>{
 const req=ev.request;
 if(req.method!=='GET'||!req.url.startsWith(root))return;
 const url=new URL(req.url);
 const page=req.mode==='navigate'&&(url.pathname===new URL(root).pathname||url.pathname===new URL('index.html',root).pathname);
 if(!page&&!/\.(?:js|css|webp|svg|webmanifest|glb\.gz|json\.gz)$/.test(url.pathname))return;
 const id=page?root:req;
 ev.respondWith((async()=>{
  const store=await caches.open(key);
  try{
   const res=await fetch(req,{cache:page||/\.(?:js|css|webmanifest)$/.test(url.pathname)?'no-cache':'default'});
   if(res.ok&&res.status===200)await store.put(id,res.clone()).catch(()=>{});
   return res
  }catch(err){
   return await store.match(id)||Response.error()
  }
 })())
});

// Diagnostic version response; never changes storage or gameplay state.
self.addEventListener('message',ev=>{if(ev.data==='PADURENAN_VERSION'&&ev.ports?.[0])ev.ports[0].postMessage({build:'v1091',key})});

'use strict';
// Cache only this walkthrough and same-scope assets actually used by the player.
// Online requests always see the latest Pages response.
const root=self.registration.scope,key='jelajah-padurenan-v1016r1-'+root;
const knownSource={
 'data108/network.json.gz':'83a01e63c5533ed2f213741f3e0abe853f161e09ee9e56ef6aa381ed6daa4ed9',
 'data108/terrain.json.gz':'de7b1010e973bd4d7e8b3d591ee726b61f8f2c40d1110c61e1f76fe620e7583a',
 'data108/environment.json.gz':'babf08c8764d7b97abd685a3f227e4ecdeaa4ffa4eb646a5a1d293d8d39974f3',
 'data108/supplement-ml.json.gz':'29edb227dd70331eba588493a0825029e6c02fccc7afe06b30f6d18f6b80ec9f',
 'data108/supplement-full1011.json.gz':'1dcd8294466d4ff284f5db9b100e0be1e95e907796f701464db0f0e7b36d9720',
 'data108/supplement-kt-guard1011.json.gz':'5e352a212ca1ef1ce0da3085ff1f96fb51626efd49c087da4d170e6d9e4d24ca'
};
const prior=k=>[10,101,102,103,104,105,106,107,108,1081,1090,1091,1092,'109r1','109r2','1010r1','1010r2','1010r3','1010r4','1010r5','1010r6','1010r7','1010r8','1011r1','1012r1','1013r1','1013r2'].some(n=>k==='jelajah-padurenan-v'+n+'-'+root);
async function retirePrior(){for(const k of await caches.keys())if(prior(k))await caches.delete(k)}
async function migrateKnownPacks(dst){
 const old=(await caches.keys()).filter(prior).reverse();
 for(const [name,hash] of Object.entries(knownSource)){
  const url=new URL(name,root).href;
  for(const k of old){
   const res=await (await caches.open(k)).match(url,{ignoreSearch:true});
   if(!res||!res.ok)continue;
   try{
    const d=await crypto.subtle.digest('SHA-256',await res.clone().arrayBuffer());
    const sum=Array.from(new Uint8Array(d),b=>b.toString(16).padStart(2,'0')).join('');
    if(sum===hash){await dst.put(url,res);break}
   }catch{}
  }
 }
}
self.addEventListener('install',ev=>ev.waitUntil((async()=>{
 const cache=await caches.open(key),doc=await fetch(root,{cache:'reload'});
 if(!doc.ok)throw new Error('Halaman belum tersedia');
 const html=await doc.clone().text();
 const files=[...html.matchAll(/(?:src|href)="([\w.\/?=-]+)"/g)].map(m=>m[1]).filter(f=>!f.startsWith('/'));
 await cache.addAll([...new Set([...files,'map-worker16.js?v=1016r1','icon9.svg','sky7.webp','atlas7.webp','stylo8.glb.gz?v=8','walker9.glb.gz?v=90'])]);
 await cache.put(root,doc);await migrateKnownPacks(cache);await self.skipWaiting()
})()));
self.addEventListener('activate',ev=>ev.waitUntil((async()=>{
 await retirePrior();
 await self.clients.claim()
})()));
self.addEventListener('fetch',ev=>{
 const req=ev.request;
 if(req.method!=='GET'||!req.url.startsWith(root))return;
 const url=new URL(req.url);
 const page=req.mode==='navigate'&&(url.pathname===new URL(root).pathname||url.pathname===new URL('index.html',root).pathname);
 if(!page&&!/\.(?:js|css|webp|svg|webmanifest|glb\.gz|json\.gz)$/.test(url.pathname))return;
 const id=page?root:req;
 if(page)ev.waitUntil(retirePrior());
 ev.respondWith((async()=>{
  const store=await caches.open(key);
  try{
   const res=await fetch(req,{cache:page||/\.(?:js|css|webmanifest)$/.test(url.pathname)||(url.pathname.endsWith('/data108/supplement-ml.json.gz')||url.pathname.endsWith('/data108/supplement-full1011.json.gz')||url.pathname.endsWith('/data108/supplement-kt-guard1011.json.gz'))?'no-cache':'default'});
   if(res.ok&&res.status===200)await store.put(id,res.clone()).catch(()=>{});
   return res
  }catch(err){
   return await store.match(id)||Response.error()
  }
 })())
});

// Diagnostic version response; never changes storage or gameplay state.
self.addEventListener('message',ev=>{if(ev.data==='PADURENAN_VERSION'&&ev.ports?.[0])ev.ports[0].postMessage({build:'v1016r1',key})});

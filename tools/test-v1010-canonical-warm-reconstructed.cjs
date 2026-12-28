'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),{chromium}=require('/tmp/padurenan-qa/node_modules/playwright-core');
const base='https://tddgnwn99.github.io/jelajah-padurenan/docs/',url=base+'index.html',profile='/tmp/padurenan-live-warm-profile';
const opts={executablePath:process.env.CHROME_PATH||'/usr/bin/google-chrome',headless:true,viewport:{width:844,height:390},hasTouch:true,isMobile:true,deviceScaleFactor:1,args:['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']};
(async()=>{const context=await chromium.launchPersistentContext(profile,opts),p=context.pages()[0]||await context.newPage(),errors=[],requests=[];const results={};fs.mkdirSync('_qa',{recursive:true});
try{
 p.on('pageerror',e=>errors.push(String(e)));p.on('response',r=>{if(r.status()>=400&&!r.url().includes('favicon.ico'))errors.push('HTTP '+r.status()+' '+r.url())});p.on('request',r=>requests.push(r.url()));
 await context.addInitScript(()=>{if(!localStorage.getItem('padurenan-v6'))localStorage.setItem('padurenan-v6',JSON.stringify({t:3,q:'eco',phase:0}))});
 const register=()=>p.evaluate(()=>navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).then(async r=>{await navigator.serviceWorker.ready;return r.scope}));
 const version=()=>p.evaluate(()=>new Promise(resolve=>{const c=navigator.serviceWorker.controller;if(!c)return resolve(null);const m=new MessageChannel(),timer=setTimeout(()=>resolve(null),4000);m.port1.onmessage=e=>{clearTimeout(timer);resolve(e.data)};c.postMessage('PADURENAN_VERSION',[m.port2])}));
 const start=async()=>{await p.locator('#startGame').click();await p.waitForFunction(()=>!onHome&&loadedWorld&&document.getElementById('loading').hidden,{},{timeout:180000})};
 const settled=()=>p.waitForFunction(()=>gpu?.outer108?.stats.activeTiles>0&&gpu.outer108.stats.pendingTiles===0&&gpu.outer108.stats.pendingDetails===0,{},{timeout:180000});
 const state=()=>p.evaluate(()=>({x:pos.x,z:pos.z,oldSegments:segments.length,active:fusionActive108(),source:Fusion108.network?.edges?.length??null,cash:play105.cash,oldKey:localStorage.getItem('jp105-1'),sourceKey:localStorage.getItem('jp108-1'),build:document.querySelector('meta[name=padurenan-build]')?.content,controller:!!navigator.serviceWorker.controller}));
 const paths=async(build)=>p.evaluate(async build=>{const key=(await caches.keys()).find(k=>k.includes(build+'-'));if(!key)return [];return(await(await caches.open(key)).keys()).map(r=>new URL(r.url).pathname)},build);
 const has=(arr,f)=>arr.some(x=>x.endsWith('/data108/'+f+'.json.gz'));
 if(process.argv[2]==='warm'){
  await p.goto(url,{waitUntil:'domcontentloaded'});await register();await p.waitForFunction(()=>!!navigator.serviceWorker.controller,{},{timeout:120000});assert.equal((await version())?.build,'v1092');
  await start();await p.evaluate(()=>{play105.cash=123456;save105()});await p.locator('#brand').click();const legacy=await state();assert.equal(legacy.cash,123456);assert.equal(legacy.oldSegments,353);assert.ok(legacy.oldKey);
  await p.locator('#expanded108').click();await p.waitForURL('**/index.html?fusion=1');await start();await settled();await p.evaluate(()=>{play105.cash=654321;save105()});await p.locator('#brand').click();const sourceSaved=await state();assert.equal(sourceSaved.cash,654321);assert.equal(sourceSaved.source,76590);assert.equal(sourceSaved.oldKey,legacy.oldKey);assert.ok(sourceSaved.sourceKey);
  const cached=await paths('v1092');assert.ok(['network','terrain','environment','supplement-ml'].every(x=>has(cached,x)));assert.deepEqual(errors,[]);Object.assign(results,{legacy,sourceSaved,cached});fs.writeFileSync('_qa/warm-before.json',JSON.stringify(results,null,2));console.log('PASS actual canonical v1092 predeploy warm profile and synthetic save partitions persisted');
 }else{
  const {legacy,sourceSaved}=JSON.parse(fs.readFileSync('_qa/warm-before.json'));
  // Reconstruct the old on-origin cache and the exact two synthetic saves from the
  // previous successful real-Pages warm step. The original browser process was lost
  // when its wait expired before deployment; only this seed page is intercepted.
  const seedUrl=base+'__qa_warm_seed__.html';
  await p.route(seedUrl,r=>r.fulfill({status:200,contentType:'text/html',body:'<!doctype html><title>QA seed only</title>'}));
  await p.goto(seedUrl,{waitUntil:'domcontentloaded'});
  await p.evaluate(({legacy,sourceSaved})=>{localStorage.setItem('jp105-1',legacy.oldKey);localStorage.setItem('jp108-1',sourceSaved.sourceKey)},{legacy,sourceSaved});
  for(const f of ['network','terrain','environment','supplement-ml']){
   const data=fs.readFileSync('old1092/docs/data108/'+f+'.json.gz').toString('base64');
   await p.evaluate(async ({f,data,base})=>{const arr=Uint8Array.from(atob(data),c=>c.charCodeAt(0));const cache=await caches.open('jelajah-padurenan-v1092-'+base);await cache.put(base+'data108/'+f+'.json.gz',new Response(arr,{status:200,headers:{'Content-Type':'application/gzip'}}))},{f,data,base});
  }
  const seeded=await paths('v1092');assert.ok(['network','terrain','environment','supplement-ml'].every(x=>has(seeded,x)));assert.equal(await p.evaluate(()=>!!navigator.serviceWorker.controller),false);await p.unroute(seedUrl);
  console.log('PASS exact old cache/synthetic save reconstruction from actual predeploy warm proof and pinned old commit; subsequent Pages traffic is native');
await p.goto(url,{waitUntil:'domcontentloaded'});await register();await p.waitForFunction(()=>document.querySelector('meta[name=padurenan-build]')?.content==='v1010r8',{},{timeout:120000});await p.evaluate(async()=>{const r=await navigator.serviceWorker.getRegistration();if(!r)throw Error('old registration lost');await r.update()});
  let v=null;for(let i=0;i<60;i++){v=await version();if(v?.build==='v1010r8')break;await p.waitForTimeout(500)}assert.equal(v?.build,'v1010r8');
  await p.reload({waitUntil:'domcontentloaded'});await p.waitForFunction(async()=>{const k=await caches.keys();return k.some(x=>x.includes('v1010r8-'))&&!k.some(x=>x.includes('v1092-'))},{},{timeout:90000});
  const carried=await paths('v1010r8');assert.ok(['network','terrain','environment'].every(x=>has(carried,x)));assert.ok(!has(carried,'supplement-ml'));const before=await state();assert.equal(before.oldKey,legacy.oldKey);assert.equal(before.sourceKey,sourceSaved.sourceKey);
  await start();const old=await state();assert.equal(old.active,false);assert.equal(old.oldSegments,353);assert.equal(old.cash,123456);assert.equal(old.sourceKey,sourceSaved.sourceKey);assert.ok(Math.hypot(old.x-legacy.x,old.z-legacy.z)<2);await p.locator('#brand').click();const oldKey=await p.evaluate(()=>localStorage.getItem('jp105-1'));
  await p.locator('#expanded108').click();await p.waitForURL('**/index.html?fusion=1');await start();await settled();const src=await state();assert.equal(src.active,true);assert.equal(src.source,76590);assert.equal(src.oldSegments,0);assert.equal(src.cash,654321);assert.equal(src.oldKey,oldKey);assert.ok(Math.hypot(src.x-sourceSaved.x,src.z-sourceSaved.z)<2);const counts=await p.evaluate(saved=>{const o=JSON.parse(saved),guards=[{which:'player',x:o.point.x,z:o.point.z,r:.85},...(o.cars||[]).map((v,i)=>({which:'car'+i,x:v[0],z:v[1],r:isBike9(v[3])?.85:v[3]===5?2.4:1.9}))];return {available:Fusion108.supplement?.all.length,ml:Fusion108.environment.stats.mlBuildings??0,full:Fusion108.fullSupplementCount1011,approx:Fusion108.illustrativeEnabled,error:Fusion108.fullSupplementError1011,enabled:Fusion108.supplementEnabled,pref:localStorage.getItem('jp108-ml-layer'),toast:document.getElementById('toast').textContent,toggle:document.getElementById('mlToggle108').textContent,blockers:guards.filter(g=>Fusion108.supplementCollision(g.x,g.z,g.r))}},sourceSaved.sourceKey);console.log('ACTUAL legacy migrated safety state',JSON.stringify(counts));assert.equal(counts.available,51768);assert.equal(counts.full,51104);assert.equal(counts.approx,false);assert.equal(counts.error,null);
  let recovery=null;
  if(!counts.enabled){assert.ok(counts.blockers.length>0,'unexpected full layer OFF without old saved polygon intersection');assert.equal(counts.ml,0);assert.equal(counts.pref,'off');assert.ok(counts.toggle.includes('OFF'));
   // Do not change actual user data: only these synthetic test fleet objects
   // are relocated to individually collision-free actual source road points.
   // Player moves via actual source arrival function.
   recovery=await p.evaluate(()=>{
    const before=sourceLayerGuards1010();const moved=[];
    if(Fusion108.supplementCollision(pos.x,pos.z,.85)){
     const candidate=sourceRoadEdges108(pos.x,pos.z,500).filter(e=>!(e.flags&12)).map(e=>({x:(e.ax+e.bx)/2,z:(e.az+e.bz)/2})).find(q=>!Fusion108.supplementCollision(q.x,q.z,.85)&&!Fusion108.sourceBuildingCollision(q.x,q.z,.85));
     if(!candidate||!sourceStart108(candidate.x,candidate.z,false))throw Error('no safe player source arrival');
    }
    for(let i=0;i<fleet.length;i++){const v=fleet[i],r=isBike9(v.type)?.85:v.type===5?2.4:1.9;if(!Fusion108.supplementCollision(v.x,v.z,r))continue;
     const q=sourceRoadEdges108(v.x,v.z,500).filter(e=>!(e.flags&12)&&e.length>6).flatMap(e=>[.25,.5,.75].map(t=>({x:e.ax+e.dx*t,z:e.az+e.dz*t,yaw:Math.atan2(e.dx,e.dz)}))).find(q=>!Fusion108.supplementCollision(q.x,q.z,r)&&!Fusion108.sourceBuildingCollision(q.x,q.z,r)&&Math.hypot(q.x-pos.x,q.z-pos.z)>r+2&&fleet.every((w,j)=>i===j||Math.hypot(w.x-q.x,w.z-q.z)>r+3));
     if(!q)throw Error('no free source road position for synthetic car '+i);
     moved.push({i,from:[v.x,v.z],to:[q.x,q.z]});Object.assign(v,q);
    }
    const after=sourceLayerGuards1010();const blocked=after.filter(q=>Fusion108.supplementCollision(q.x,q.z,q.r));if(blocked.length)throw Error('synthetic relocation did not clear exact guards');const toggled=sourceSupplementToggle108(true);return {moved,playerFrom:before[0],playerTo:after[0],toggled,ml:Fusion108.environment.stats.mlBuildings,noticeText:document.getElementById('toast').textContent};
   });assert.equal(recovery.toggled,true);assert.equal(recovery.ml,51768);console.log('PASS actual collision-safe full source toggle after synthetic vehicle/player relocation on real roads',JSON.stringify(recovery));
  }else{assert.equal(counts.ml,51768);assert.equal(counts.blockers.length,0);}
  assert.ok(await p.evaluate(()=>save105()));
  await p.locator('#brand').click();const cached=await paths('v1010r8');assert.ok(['network','terrain','environment','supplement-ml','supplement-full1011','supplement-kt-guard1011'].every(x=>has(cached,x)));
  await context.setOffline(true);await p.reload();await start();await settled();const off=await state();assert.equal(await p.evaluate(()=>Fusion108.environment.stats.mlBuildings),51768);assert.equal(off.cash,654321);assert.equal(off.active,true);assert.equal(off.oldKey,oldKey);await context.setOffline(false);
  Object.assign(results,{version:v,old,src,counts,recovery,carried,cached,offline:off});assert.deepEqual(errors,[]);fs.writeFileSync('_qa/warm-after.json',JSON.stringify(results,null,2));console.log('PASS actual canonical SW migration from reconstructed exact old cache/saves, full source packs and offline');
 }
}finally{await context.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

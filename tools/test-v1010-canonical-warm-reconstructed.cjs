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
  await p.locator('#expanded108').click();await p.waitForURL('**/index.html?fusion=1');await start();await settled();const src=await state();assert.equal(src.active,true);assert.equal(src.source,76590);assert.equal(src.oldSegments,0);assert.equal(src.cash,654321);assert.equal(src.oldKey,oldKey);assert.ok(Math.hypot(src.x-sourceSaved.x,src.z-sourceSaved.z)<2);const counts=await p.evaluate(()=>({ml:Fusion108.environment.stats.mlBuildings,full:Fusion108.fullSupplementCount1011,approx:Fusion108.illustrativeEnabled,error:Fusion108.fullSupplementError1011}));assert.deepEqual(counts,{ml:51768,full:51104,approx:false,error:null});assert.ok(await p.evaluate(()=>save105()));
  await p.locator('#brand').click();const cached=await paths('v1010r8');assert.ok(['network','terrain','environment','supplement-ml','supplement-full1011','supplement-kt-guard1011'].every(x=>has(cached,x)));
  await context.setOffline(true);await p.reload();await start();await settled();const off=await state();assert.equal(off.cash,654321);assert.equal(off.active,true);assert.equal(off.oldKey,oldKey);await context.setOffline(false);
  Object.assign(results,{version:v,old,src,counts,carried,cached,offline:off});assert.deepEqual(errors,[]);fs.writeFileSync('_qa/warm-after.json',JSON.stringify(results,null,2));console.log('PASS actual canonical SW migration from reconstructed exact old cache/saves, full source packs and offline');
 }
}finally{await context.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

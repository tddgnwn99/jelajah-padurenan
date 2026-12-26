'use strict';
const fs=require('fs'),assert=require('node:assert/strict'),{chromium}=require('/tmp/padurenan-qa/node_modules/playwright-core');
const base='http://127.0.0.1:8765/index.html';
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/usr/bin/google-chrome',headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const result=[];
 try{
  for(const [name,viewport,hasTouch] of [['desktop',{width:1280,height:800},false],['mobile',{width:844,height:390},true]]){
   const context=await browser.newContext({viewport,hasTouch,isMobile:hasTouch,deviceScaleFactor:1}),page=await context.newPage(),faults=[],requests=[];
   page.on('pageerror',e=>faults.push(String(e)));page.on('response',res=>{if(res.status()>=400&&!res.url().includes('favicon.ico'))faults.push('HTTP '+res.status()+' '+res.url())});
   page.on('console',msg=>{if(msg.type()==='error'&&!msg.location().url.includes('favicon.ico')&&!msg.text().includes('favicon.ico'))faults.push(msg.text())});
   page.on('request',r=>requests.push(r.url()));
   const start=async()=>{await page.locator('#startGame').click();await page.waitForFunction(()=>!onHome&&loadedWorld&&document.getElementById('loading').hidden,{},{timeout:150000})};
   const readyTiles=async()=>page.waitForFunction(()=>gpu?.outer108?.stats.activeTiles>0&&gpu.outer108.stats.pendingTiles===0&&gpu.outer108.stats.pendingDetails===0,{},{timeout:150000});
   const state=()=>page.evaluate(()=>({x:pos.x,z:pos.z,y:here5(),yaw:pos.yaw,speed,vehicle:vehicle?vehicle.type:null,vehicleYaw:vehicle?.yaw??null,oldSegments:segments.length,lots:lots.length,active:fusionActive108(),sourceAll:Fusion108.sourceEverywhere,sourceEdges:Fusion108.network?.edges?.length,retained:retained108,mode:quality6,pending:gpu?.outer108?.stats.pendingTiles??null,detailPending:gpu?.outer108?.stats.pendingDetails??null,activeTiles:gpu?.outer108?.stats.activeTiles??null,roadVertices:gpu?.outer108?.stats.roadVertices??null,terrainVertices:gpu?.outer108?.stats.terrainVertices??null,envVertices:gpu?.outer108?.stats.environmentVertices??null,disposed:gpu?.outer108?.stats.disposedTiles??null,engine:document.querySelector('#engine7')?.textContent,route:route105.length,legacyKey:localStorage.getItem('jp105-1'),sourceKey:localStorage.getItem('jp108-1')}));
   const progress={name,stages:[]};result.push(progress);const note=(stage,data)=>{progress.stages.push(stage);progress[stage]=data;console.log(name,stage,JSON.stringify(data&&typeof data==='object'?{x:data.x,z:data.z,vehicle:data.vehicle,active:data.active,tiles:data.activeTiles,pending:data.pending}:data))};let original=null,legacyKey=null;
   if(!hasTouch){
    await page.goto(base,{waitUntil:'domcontentloaded'});await start();original=await state();note('original',original);
    assert.equal(original.active,false);assert.equal(original.oldSegments,353);assert.ok(!requests.some(u=>/data108\/.*\.gz/.test(u)), 'Legacy loaded source packs');
    assert.equal(await page.evaluate(()=>save105()),true);legacyKey=await page.evaluate(()=>localStorage.getItem('jp105-1'));
    assert.ok(legacyKey);await page.screenshot({path:'_qa/desktop-original-v107.png'});
    await page.locator('#brand').click();await page.locator('#expanded108').waitFor({state:'visible'});legacyKey=await page.evaluate(()=>localStorage.getItem('jp105-1'));assert.ok(legacyKey);await page.locator('#expanded108').click();
   }else await page.goto(base+'?fusion=1',{waitUntil:'domcontentloaded'});
   await page.waitForURL('**/index.html?fusion=1');
   if(hasTouch)await page.evaluate(()=>{const q=document.getElementById('quality6');q.value='eco';q.dispatchEvent(new Event('change',{bubbles:true}))});
   await start();await readyTiles();let initial=await state();note('initial',initial);
   assert.equal(initial.active,true);assert.equal(initial.sourceAll,true);assert.equal(initial.sourceEdges,76590);assert.equal(initial.oldSegments,0);assert.ok(initial.retained&&initial.lots>=1&&initial.lots<15);assert.ok(initial.roadVertices>0&&initial.terrainVertices>0&&initial.activeTiles<=16);
   assert.equal(await page.evaluate(()=>Fusion108.usableRoad(pos.x,pos.z,.1)),true);
   if(!hasTouch)assert.ok(initial.legacyKey===legacyKey,'Source launch changed legacy key');
   // Face the preserved user-reviewed anchor from an actual source road, without editing the footprint.
   await page.evaluate(()=>{pos.yaw=Math.atan2(retained108.x-pos.x,pos.z-retained108.z);dirty=true});
   await page.screenshot({path:'_qa/'+name+'-fusion-kteknik.png'});
   assert.equal(await page.evaluate(()=>Boolean(spawn(0))),true);let before=await state();note('beforeDrive',before);assert.equal(before.vehicle,0);
   if(hasTouch){
    const client=await context.newCDPSession(page),gas=await page.locator('[data-pedal=gas]').boundingBox();assert.ok(gas);
    const x=Math.floor(gas.x+gas.width/2),y=Math.floor(gas.y+gas.height/2);
    await client.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y,id:0}]});
    await page.waitForFunction(()=>speed>.15,{},{timeout:25000});await page.waitForTimeout(900);const left=await page.locator('[data-pedal=left]').boundingBox();assert.ok(left);await client.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y,id:0},{x:Math.floor(left.x+left.width/2),y:Math.floor(left.y+left.height/2),id:1}]});await page.waitForTimeout(700);await client.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await client.detach();
   }else {await page.keyboard.down('w');await page.waitForFunction(()=>speed>.15,{},{timeout:25000});await page.waitForTimeout(1200);await page.keyboard.down('d');await page.waitForTimeout(500);await page.keyboard.up('d');await page.keyboard.up('w')}
   let driven=await state();note('driven',driven);assert.ok(Math.hypot(driven.x-before.x,driven.z-before.z)>.05,'Actual legacy drive did not move on source terrain');assert.equal(driven.vehicle,0);progress.yawChange=Math.atan2(Math.sin(driven.vehicleYaw-before.vehicleYaw),Math.cos(driven.vehicleYaw-before.vehicleYaw));console.log(name,'actual steering yaw delta',progress.yawChange);assert.ok(Math.abs(progress.yawChange)>.001,'Actual steering did not turn');
   const routeCheck=await page.evaluate(()=>{const a=Fusion108.laneMatch(0,0,512),v=Fusion108.laneMatch(-360,-138,512),p=Fusion108.laneMatch(3210.8,1647,512);return {vida:Fusion108.route(a.x,a.z,v.x,v.z,.35).length,pangkalan:Fusion108.route(a.x,a.z,p.x,p.z,.35).length}});note('routeCheck',routeCheck);assert.ok(routeCheck.vida>0&&routeCheck.pangkalan>0,'Directed source route missing');
   // Jump to a true outer source road via actual new UI, not the old preview.
   await page.evaluate(()=>{held={};speed=0;pilot=false});await page.locator('#spots').click();await page.locator('#fusionPoints108 button',{hasText:'Pangkalan 2'}).click();await page.waitForFunction(n=>gpu?.outer108?.stats.disposedTiles>n,driven.disposed,{timeout:150000});await readyTiles();
   let outer=await state();note('outer',outer);assert.ok(Math.hypot(outer.x,outer.z)>2500&&Math.hypot(outer.x,outer.z)<5000);assert.ok(outer.roadVertices>0&&outer.envVertices>0&&outer.disposed>0&&outer.activeTiles<=16);assert.equal(outer.pending,0);assert.equal(outer.detailPending,0);assert.equal(outer.vehicle,0);
   await page.screenshot({path:'_qa/'+name+'-fusion-pangkalan.png'});
   // Explicitly idle after actual source-mode map transition; economy mobile queue must drain unaided.
   if(hasTouch)assert.equal(outer.mode,'eco');
   assert.equal(await page.evaluate(()=>Boolean(sourceStart108(4348.6,730.85,true))),true);await page.waitForFunction(n=>gpu?.outer108?.stats.disposedTiles>n,outer.disposed,{timeout:150000});await readyTiles();let dense=await state();note('dense',dense);assert.ok(Math.hypot(dense.x,dense.z)>4000&&dense.envVertices>0&&dense.pending===0);await page.screenshot({path:'_qa/'+name+'-fusion-mirah4.png'});
   // Check source vehicle persisted outside the legacy rectangle without altering old saves.
   assert.equal(await page.evaluate(()=>save105()),true);let saved=await state();note('saved',saved);assert.ok(saved.sourceKey);if(!hasTouch)assert.ok(saved.legacyKey===legacyKey,'Source save changed legacy key');
   if(!hasTouch){await page.reload({waitUntil:'domcontentloaded'});await start();await readyTiles();let resumed=await state();note('resumed',resumed);assert.ok(Math.hypot(resumed.x-saved.x,resumed.z-saved.z)<2&&resumed.vehicle===saved.vehicle);assert.ok(resumed.legacyKey===legacyKey,'Source reload changed legacy key');await page.locator('#brand').click();await page.locator('#expanded108').click();await page.waitForURL('**/index.html');await start();let returned=await state();note('returned',returned);assert.equal(returned.active,false);assert.equal(returned.oldSegments,353);assert.equal(returned.sourceEdges,undefined);assert.ok(Math.hypot(returned.x-original.x,returned.z-original.z)<2)}
   progress.errors=faults;assert.deepEqual(faults,[]);await context.close();
  }
 }finally{fs.writeFileSync('_qa/result.json',JSON.stringify(result,null,2));await browser.close()}
 console.log('Opt-in fusion desktop/mobile viewport actual original-engine/source-data test passed; physical device performance not measured.');
})().catch(e=>{console.error(e);process.exitCode=1});

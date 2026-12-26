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
   const state=()=>page.evaluate(()=>({x:pos.x,z:pos.z,y:here5(),yaw:pos.yaw,speed,vehicle:vehicle?vehicle.type:null,vehicleYaw:vehicle?.yaw??null,oldSegments:segments.length,lots:lots.length,sourceRoadWay:fusionActive108()?Fusion108.laneMatch(pos.x,pos.z,20)?.way:null,active:fusionActive108(),sourceAll:Fusion108.sourceEverywhere,sourceEdges:Fusion108.network?.edges?.length,retained:retained108,mode:quality6,pending:gpu?.outer108?.stats.pendingTiles??null,detailPending:gpu?.outer108?.stats.pendingDetails??null,activeTiles:gpu?.outer108?.stats.activeTiles??null,roadVertices:gpu?.outer108?.stats.roadVertices??null,terrainVertices:gpu?.outer108?.stats.terrainVertices??null,envVertices:gpu?.outer108?.stats.environmentVertices??null,disposed:gpu?.outer108?.stats.disposedTiles??null,engine:document.querySelector('#engine7')?.textContent,route:route105.length,legacyKey:localStorage.getItem('jp105-1'),sourceKey:localStorage.getItem('jp108-1')}));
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
   assert.equal(await page.evaluate(()=>Fusion108.usableRoad(pos.x,pos.z,.1)),true);assert.ok(initial.sourceRoadWay,'Arrival must lie on actual source road');assert.ok(Math.abs(Math.atan2(Math.sin(Math.atan2(initial.retained.x-initial.x,initial.z-initial.retained.z)-initial.yaw),Math.cos(Math.atan2(initial.retained.x-initial.x,initial.z-initial.retained.z)-initial.yaw)))<Math.PI/3,'Arrival should face retained landmark');
   if(!hasTouch)assert.ok(initial.legacyKey===legacyKey,'Source launch changed legacy key');
   // Record actual default source arrival composition before any testing camera changes.
   await page.waitForTimeout(300);
   await page.screenshot({path:'_qa/'+name+'-fusion-kteknik.png'});
   assert.equal(await page.evaluate(()=>Boolean(spawn(0))),true);let before=await state();note('beforeDrive',before);assert.equal(before.vehicle,0);await page.screenshot({path:'_qa/'+name+'-fusion-kteknik-rider.png'});
   if(hasTouch){
    const client=await context.newCDPSession(page),gas=await page.locator('[data-pedal=gas]').boundingBox();assert.ok(gas);
    const x=Math.floor(gas.x+gas.width/2),y=Math.floor(gas.y+gas.height/2);
    await client.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y,id:0}]});
    await page.waitForFunction(()=>speed>.15,{},{timeout:25000});await page.waitForTimeout(900);const left=await page.locator('[data-pedal=left]').boundingBox();assert.ok(left);await client.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y,id:0},{x:Math.floor(left.x+left.width/2),y:Math.floor(left.y+left.height/2),id:1}]});await page.waitForTimeout(700);await client.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await client.detach();
   }else {await page.keyboard.down('w');await page.waitForFunction(()=>speed>.15,{},{timeout:25000});await page.waitForTimeout(1200);await page.keyboard.down('d');await page.waitForTimeout(500);await page.keyboard.up('d');await page.keyboard.up('w')}
   let driven=await state();note('driven',driven);assert.ok(Math.hypot(driven.x-before.x,driven.z-before.z)>.05,'Actual legacy drive did not move on source terrain');assert.equal(driven.vehicle,0);progress.yawChange=Math.atan2(Math.sin(driven.vehicleYaw-before.vehicleYaw),Math.cos(driven.vehicleYaw-before.vehicleYaw));console.log(name,'actual steering yaw delta',progress.yawChange);assert.ok(Math.abs(progress.yawChange)>.001,'Actual steering did not turn');
   // Source navigation is directed along actual OSM graph.
   const routeCheck=await page.evaluate(()=>{const a=Fusion108.laneMatch(0,0,512),v=Fusion108.laneMatch(-360,-138,512),p=Fusion108.laneMatch(3210.8,1647,512);return {vida:Fusion108.route(a.x,a.z,v.x,v.z,.35).length,pangkalan:Fusion108.route(a.x,a.z,p.x,p.z,.35).length}});note('routeCheck',routeCheck);assert.ok(routeCheck.vida>0&&routeCheck.pangkalan>0,'Directed source route missing');
   // Jump to a true outer source road via actual new UI, not the old preview.
   await page.evaluate(()=>{held={};speed=0;pilot=false});await page.locator('#spots').click();await page.locator('#fusionPoints108 button',{hasText:'Pangkalan 2'}).click();await page.waitForFunction(n=>gpu?.outer108?.stats.disposedTiles>n,driven.disposed,{timeout:150000});await readyTiles();
   let outer=await state();note('outer',outer);assert.ok(Math.hypot(outer.x,outer.z)>2500&&Math.hypot(outer.x,outer.z)<5000);assert.ok(outer.roadVertices>0&&outer.envVertices>0&&outer.disposed>0&&outer.activeTiles<=16);assert.equal(outer.pending,0);assert.equal(outer.detailPending,0);assert.equal(outer.vehicle,0);
   await page.screenshot({path:'_qa/'+name+'-fusion-pangkalan.png'});
   // Actual mobile Eco tile-border crossing with gas, then idle until queues fully settle.
   if(hasTouch){
    const border=await page.evaluate(()=>{for(const e of Fusion108.network.edges){if(e.flags&12||e.length<32||Math.hypot(e.ax,e.az)<2500||Math.hypot(e.ax,e.az)>4500)continue;const dir=e.flags&2?-1:1;for(const key of ['x','z']){const a=key==='x'?e.ax:e.az,b=key==='x'?e.bx:e.bz,d=b-a;if(Math.abs(d)<15)continue;const n=Math.floor(Math.min(a,b)/256)+1;const t=(n*256-a)/d;if(t<0||t>1)continue;const t0=t-dir*2.5/e.length,t1=t+dir*16/e.length;if(Math.min(t0,t1)<.05||Math.max(t0,t1)>.95)continue;const x=e.ax+t0*e.dx,z=e.az+t0*e.dz;if(!Fusion108.usableRoad(x,z,.7)||Fusion108.sourceBuildingCollision(e.ax+t1*e.dx,e.az+t1*e.dz,.7))continue;const m=Fusion108.laneMatch(x,z,10);if(m?.way!==e.way)continue;return {x,z,key,boundary:n*256,side:Math.sign((key==='x'?x:z)-n*256),way:e.way}}}return null});assert.ok(border,'No source tile-crossing candidate');
    assert.equal(await page.evaluate(p=>Boolean(sourceStart108(p.x,p.z,true)),border),true);await readyTiles();const startBorder=await state();assert.equal(startBorder.vehicle,0);const client=await context.newCDPSession(page),gas=await page.locator('[data-pedal=gas]').boundingBox();const x=Math.floor(gas.x+gas.width/2),y=Math.floor(gas.y+gas.height/2);await client.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y,id:0}]});
    try{await page.waitForFunction(p=>Math.sign((p.key==='x'?pos.x:pos.z)-p.boundary)!==p.side&&Math.hypot(pos.x-p.x,pos.z-p.z)>3,border,{timeout:25000});await page.waitForTimeout(1000)}finally{await client.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await client.detach()}
    await page.evaluate(()=>{speed=0;held={}});await page.waitForTimeout(600);await readyTiles();const endBorder=await state();note('crossBorder',{...endBorder,border,from:startBorder});assert.ok(Math.sign((border.key==='x'?endBorder.x:endBorder.z)-border.boundary)!==border.side);assert.equal(endBorder.pending,0);assert.equal(endBorder.detailPending,0);await page.screenshot({path:'_qa/mobile-fusion-tile-cross.png'});
   }
   // Traverse Vida source road through actual menu selection and preserve screenshot.
   await page.locator('#spots').click();await page.locator('#fusionPoints108 button',{hasText:'Vida / Tirta Utama'}).click();await page.waitForFunction(()=>Math.hypot(pos.x+360,pos.z+138)<100&&gpu?.outer108?.stats.activeTiles>0,{},{timeout:150000});await page.waitForTimeout(750);await readyTiles();let vida=await state();note('vida',vida);assert.ok(Math.hypot(vida.x+360,vida.z+138)<100&&vida.vehicle===0);await page.screenshot({path:'_qa/'+name+'-fusion-vida.png'});
   // Explicitly idle after actual source-mode map transition; economy mobile queue must drain unaided.
   if(hasTouch)assert.equal(outer.mode,'eco');
   assert.equal(await page.evaluate(()=>Boolean(sourceStart108(4348.6,730.85,true))),true);await page.waitForFunction(n=>gpu?.outer108?.stats.disposedTiles>n,vida.disposed,{timeout:150000});await readyTiles();let dense=await state();note('dense',dense);assert.ok(Math.hypot(dense.x,dense.z)>4000&&dense.envVertices>0&&dense.pending===0);await page.screenshot({path:'_qa/'+name+'-fusion-mirah4.png'});
   // Check source vehicle persisted outside the legacy rectangle without altering old saves.
   assert.equal(await page.evaluate(()=>save105()),true);let saved=await state();note('saved',saved);assert.ok(saved.sourceKey);if(!hasTouch)assert.ok(saved.legacyKey===legacyKey,'Source save changed legacy key');
   if(!hasTouch){await page.reload({waitUntil:'domcontentloaded'});await start();await readyTiles();let resumed=await state();note('resumed',resumed);assert.ok(Math.hypot(resumed.x-saved.x,resumed.z-saved.z)<2&&resumed.vehicle===saved.vehicle);assert.ok(resumed.legacyKey===legacyKey,'Source reload changed legacy key');await page.locator('#brand').click();await page.locator('#expanded108').click();await page.waitForURL('**/index.html');await start();let returned=await state();note('returned',returned);assert.equal(returned.active,false);assert.equal(returned.oldSegments,353);assert.equal(returned.sourceEdges,undefined);assert.ok(Math.hypot(returned.x-original.x,returned.z-original.z)<2)}
   progress.errors=faults;assert.deepEqual(faults,[]);await context.close();
  }
 }finally{fs.writeFileSync('_qa/result.json',JSON.stringify(result,null,2));await browser.close()}
 console.log('Opt-in fusion desktop/mobile viewport actual original-engine/source-data test passed; physical device performance not measured.');
})().catch(e=>{console.error(e);process.exitCode=1});

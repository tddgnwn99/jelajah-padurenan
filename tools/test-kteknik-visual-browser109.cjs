'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),{chromium}=require('/tmp/padurenan-qa/node_modules/playwright-core');
const baseline=process.env.BASELINE109||'http://127.0.0.1:8766/',candidate=process.env.CANDIDATE109||'http://127.0.0.1:8765/';
const results=[];
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME_PATH||'/usr/bin/google-chrome',headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 try{
  fs.mkdirSync('_qa',{recursive:true});
  for(const quality of ['eco','mid'])for(const [label,root] of [['v1091',baseline],['refined',candidate]]){
   const c=await b.newContext({viewport:{width:1280,height:800},deviceScaleFactor:1}),p=await c.newPage(),faults=[];
   p.on('pageerror',e=>faults.push(String(e)));
   await c.addInitScript(q=>{localStorage.setItem('padurenan-v6',JSON.stringify({t:3,q,phase:0}));localStorage.setItem('padurenan-mobile109','classic')},quality);
   await p.goto(new URL('index.html?fusion=1',root).href);
   await p.locator('#startGame').click();await p.waitForFunction(()=>!onHome&&loadedWorld&&Fusion108.ready,{},{timeout:150000});
   const ready=()=>p.waitForFunction(()=>gpu?.outer108?.stats.activeTiles>0&&gpu.outer108.stats.pendingTiles===0&&gpu.outer108.stats.pendingDetails===0,{},{timeout:150000});
   const snapshot=()=>p.evaluate(()=>({x:pos.x,z:pos.z,yaw:pos.yaw,pitch:pos.pitch,tps,quality:quality6,way:Fusion108.nearestRoad(pos.x,pos.z,20)?.e.way,tiles:gpu.outer108.stats.activeTiles,road:gpu.outer108.stats.roadVertices,terrain:gpu.outer108.stats.terrainVertices,env:gpu.outer108.stats.environmentVertices,near:gpu.outer108.stats.nearVertices,leaves:gpu.outer108.stats.kteknikLeaves109||0,localTrees:gpu.outer108.stats.kteknikTrees109||0}));
   await ready();await p.screenshot({path:'_qa/'+label+'-'+quality+'-arrival.png'});const arrival=await snapshot();
   const lane=await p.evaluate(()=>{const e=Fusion108.network.edges.find(e=>e.id===38572&&String(e.way)==='573343298');if(!e)return null;const X=e.ax+e.dx*.45,Z=e.az+e.dz*.45;if(!Fusion108.usableRoad(X,Z,.5)||Fusion108.sourceBuildingCollision(X,Z,.4)||!sourceStart108(X,Z,false))return null;tps=false;pos.yaw=Math.atan2(e.dx,-e.dz);pos.pitch=-.13;dirty=true;return {x:pos.x,z:pos.z,yaw:pos.yaw,pitch:pos.pitch,way:e.way}});
   assert.ok(lane,'actual safe local road view unavailable');await ready();await p.waitForTimeout(300);const laneState=await snapshot();await p.screenshot({path:'_qa/'+label+'-'+quality+'-matched-lane.png'});
   assert.equal(laneState.quality,quality);assert.equal(laneState.way,'573343298');
   if(label==='refined'){assert.ok(laneState.leaves>0,'No visible local litter batch');assert.ok(Math.max(arrival.localTrees,laneState.localTrees)>0,'No extra source-clear K Teknik trees');await p.evaluate(()=>{Fusion108.inferred=false;dirty=true});await p.waitForFunction(()=>gpu.outer108.stats.kteknikLeaves109===0&&gpu.outer108.stats.kteknikTrees109===0&&gpu.outer108.stats.pendingDetails===0,{},{timeout:30000})}
   assert.deepEqual(faults,[]);results.push({label,quality,arrival,lane:laneState});await c.close();
  }
  for(const q of ['eco','mid']){const [a,b]=results.filter(x=>x.quality===q);for(const view of ['arrival','lane'])for(const k of ['x','z','yaw','pitch'])assert.ok(Math.abs(a[view][k]-b[view][k])<.01,'Unmatched source viewpoint '+q+'/'+view+'/'+k)}
  // Separate visual authored reference only: local V10.7 shifts/positions were
  // never geographically aligned with actual source road. Do not call this a matched camera.
  const c=await b.newContext({viewport:{width:1280,height:800},deviceScaleFactor:1}),p=await c.newPage();
  await p.goto(new URL('index.html',baseline).href);await p.locator('#startGame').click();await p.waitForFunction(()=>!onHome&&loadedWorld,{},{timeout:150000});await p.screenshot({path:'_qa/authored-v107-reference-not-geospatial-match.png'});await c.close();
  console.log('PASS same-angle source K Teknik Eco/Balanced and separate authored world reference',JSON.stringify(results));
 }finally{fs.mkdirSync('_qa',{recursive:true});fs.writeFileSync('_qa/kteknik-visual109.json',JSON.stringify(results,null,2));await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
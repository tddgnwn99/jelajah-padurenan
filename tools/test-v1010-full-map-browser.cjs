'use strict';
// All confirmed dated manual street-profile rows, gameplay rendering regression.
// This does NOT compare proprietary imagery itself, prove full facade fidelity,
// or benchmark physical-device FPS. Each shard renders the actual source game.
const fs=require('node:fs'),assert=require('node:assert/strict'),{chromium}=require('/tmp/padurenan-qa/node_modules/playwright-core');
require('../docs/streetprofile109-data.js');const rows=globalThis.STREET_PROFILE109_DATA,shard=Number(process.env.SHARD||0),SHARDS=Number(process.env.SHARDS||5),selected=rows.filter((_,i)=>i%SHARDS===shard);
(async()=>{let b;const out=[],errors=[];fs.mkdirSync('_qa',{recursive:true});
try{
 b=await chromium.launch({executablePath:process.env.CHROME_PATH||'/usr/bin/google-chrome',headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const c=await b.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true,deviceScaleFactor:1}),p=await c.newPage();p.on('pageerror',e=>errors.push(String(e)));p.on('response',r=>{if(r.status()>=400&&!r.url().includes('favicon.ico'))errors.push(r.status()+' '+r.url())});
 await c.addInitScript(()=>{localStorage.setItem('padurenan-v6',JSON.stringify({t:3,q:'mid',phase:0}));localStorage.setItem('padurenan-mobile109','classic')});
 await p.goto('http://127.0.0.1:8765/index.html?fusion=1');await p.locator('#startGame').click();await p.waitForFunction(()=>!onHome&&loadedWorld&&Fusion108.ready&&gpu?.outer108?.stats.activeTiles>0,{},{timeout:180000});
 await p.evaluate(()=>{cars7=true;peopleOn=true;prefs103.traffic=1;prefs103.people=1});
 for(const r of selected){let result={cell:r.cell,way:r.way,date:r.date,confidence:r.confidence,ref:{surface:r.surface,canopy:r.canopy,facade:r.facade,offsetM:r.offsetM,wayDistanceM:r.wayDistanceM}};
 try{
 const v=await p.evaluate(r=>{const e=Fusion108.network.edges.filter(e=>String(e.way)===r.way&&!(e.flags&12)).sort((a,b)=>Math.hypot(a.ax+a.dx*.5-r.x,a.az+a.dz*.5-r.z)-Math.hypot(b.ax+b.dx*.5-r.x,b.az+b.dz*.5-r.z))[0];if(!e||!sourceStart108(r.x,r.z,false))return null;tps=false;pos.yaw=Math.atan2(e.dx,-e.dz);pos.pitch=-.13;dirty=true;return{x:pos.x,z:pos.z,yaw:pos.yaw,pitch:pos.pitch,way:String(Fusion108.nearestRoad(pos.x,pos.z,20)?.e.way)}},r);
 if(!v||v.way!==r.way){result.status='source arrival unresolved';result.arrival=v;out.push(result);continue}
 await p.evaluate(async()=>{dirty=true;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))});
 await p.waitForFunction(()=>gpu?.outer108?.stats.activeTiles>0&&gpu.outer108.stats.pendingTiles===0&&gpu.outer108.stats.pendingDetails===0&&!!gpu.scene.getObjectByName('fusion108:'+Math.floor(pos.x/256)+':'+Math.floor(pos.z/256)),{},{timeout:180000});
 const state=await p.evaluate(async()=>{const frames=[],draws=[],old=gpu.render;let last=performance.now();gpu.render=function(...a){const t=performance.now(),v=old.apply(this,a),d=gpu.renderer.info.render;draws.push([performance.now()-t,d.triangles,d.calls]);return v};try{while(frames.length<8){dirty=true;await new Promise(r=>requestAnimationFrame(ts=>{frames.push(ts-last);last=ts;r()}))}}finally{gpu.render=old} const med=a=>[...a].sort((x,y)=>x-y)[Math.floor(a.length/2)];return {x:pos.x,z:pos.z,yaw:pos.yaw,pitch:pos.pitch,blocked:Fusion108.sourceBuildingCollision(pos.x,pos.z,.4),road:Fusion108.usableRoad(pos.x,pos.z,.2),ml:Fusion108.environment.stats.mlBuildings,stats:{...gpu.outer108.stats},life:sourceLife108?{...sourceLife108.stats}:null,medianFrameGap:med(frames.slice(1)),medianDrawSubmit:med(draws.slice(1).map(a=>a[0])),medianTriangles:med(draws.map(a=>a[1])),medianCalls:med(draws.map(a=>a[2]))}});
 assert.ok(!state.blocked&&state.road);assert.equal(state.stats.pendingTiles,0);assert.equal(state.stats.pendingDetails,0);assert.ok(Math.hypot(state.x-v.x,state.z-v.z)<.1);
 const file='audit-'+r.cell.replaceAll(/[^\w-]+/g,'_')+'.jpg';await p.screenshot({path:'_qa/'+file,type:'jpeg',quality:85});result={...result,...state,status:'pass',file};
 }catch(e){result.status='fail';result.error=String(e)}out.push(result);console.log('CELL',JSON.stringify({cell:result.cell,status:result.status,error:result.error,tiles:result.stats?.activeTiles,ml:result.stats?.mlActiveBuildings,triangles:result.medianTriangles}));}
 await c.close();assert.deepEqual(errors,[]);assert.ok(!out.some(r=>r.status==='fail'),'render/collision failure');console.log('PASS confirmed-dated street profile browser shard',shard,JSON.stringify({tested:out.length,pass:out.filter(r=>r.status==='pass').length,unresolved:out.filter(r=>r.status!=='pass').map(r=>r.cell)}));
}finally{fs.writeFileSync('_qa/full-map-audit-'+shard+'.json',JSON.stringify({shard,out,errors},null,2));await b?.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
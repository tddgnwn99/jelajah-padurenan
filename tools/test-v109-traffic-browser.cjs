'use strict';
const fs=require('fs'),assert=require('node:assert/strict'),{chromium}=require('/tmp/padurenan-qa/node_modules/playwright-core');
(async()=>{
 const points=JSON.parse(fs.readFileSync('_qa/source-life.json','utf8')).actualWidePoints;
 const b=await chromium.launch({executablePath:process.env.CHROME_PATH||'/usr/bin/google-chrome',headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--enable-unsafe-swiftshader','--use-angle=swiftshader']});const out={attempts:[]};
 try{
  const c=await b.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true,deviceScaleFactor:1});await c.addInitScript(()=>{localStorage.setItem('padurenan-v6',JSON.stringify({t:3,q:'eco',phase:0}));localStorage.setItem('padurenan-mobile109','classic')});const p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(String(e)));
  await p.goto('http://127.0.0.1:8765/index.html?fusion=1');await p.locator('#startGame').click();await p.waitForFunction(()=>!onHome&&loadedWorld&&fusionActive108()&&gpu?.outer108?.stats.pendingTiles===0,{},{timeout:120000});
  await p.evaluate(()=>{window.carDraws109=0;const D=draw101,I=instantiate;draw101=function(v,...args){const q=queue8.length,n=crowd?.length||0;const r=D.call(this,v,...args);if(v?.kind==='car'&&(queue8.length>q||(crowd?.length||0)>n))window.carDraws109++;return r};instantiate=function(v,...args){const n=crowd?.length||0;const r=I.call(this,v,...args);if(v?.kind==='car'&&(crowd?.length||0)>n)window.carDraws109++;return r}});
  for(const [label,x,z] of points){
   if(!await p.evaluate(([x,z])=>Boolean(sourceStart108(x,z,false)),[x,z]))continue;
   await p.waitForFunction(()=>gpu?.outer108?.stats.activeTiles>0&&gpu.outer108.stats.pendingTiles===0&&gpu.outer108.stats.pendingDetails===0,{},{timeout:90000});
   let car=null;try{await p.waitForFunction(()=>sourceLife108?.actors.some(a=>a.kind==='car'),{},{timeout:16000});car=await p.evaluate(()=>{const a=sourceLife108.actors.find(a=>a.kind==='car');return {uid:a.uid,x:a.x,z:a.z,yaw:a.yaw,way:a.e.way,type:a.type}})}catch{}
   if(!car){out.attempts.push({label,car:false});continue}
   try{await p.waitForFunction(old=>{const a=sourceLife108.actors.find(a=>a.uid===old.uid);return a&&Math.hypot(a.x-old.x,a.z-old.z)>.35},car,{timeout:16000})}catch{out.attempts.push({label,car:true,moved:false});continue}
   const result=await p.evaluate(old=>{const a=sourceLife108.actors.find(a=>a.uid===old.uid);if(!a)return null;const valid=SourceLife108Pure.carAllowed(a.e,a.dir)&&SourceLife108Pure.vehicleDiscs(a,a.type).every(d=>Fusion108.usableRoad(d.x,d.z,d.r)&&!Fusion108.sourceBuildingCollision(d.x,d.z,d.r));pos.yaw=Math.atan2(a.x-pos.x,pos.z-a.z);dirty=true;return {uid:a.uid,way:a.e.way,type:a.type,move:Math.hypot(a.x-old.x,a.z-old.z),valid,stats:{...sourceLife108.stats}}},car);
   if(!result)continue;assert.ok(result.valid&&result.move>.35);assert.ok(result.stats.cars<=1&&result.stats.bikes+result.stats.cars<=2&&result.stats.walkers<=2);
   try{await p.waitForFunction(()=>window.carDraws109>0,{},{timeout:12000})}catch{out.attempts.push({label,car:true,moved:true,draw:false});continue}
   out.pass={label,...result,draws:await p.evaluate(()=>window.carDraws109)};fs.mkdirSync('_qa',{recursive:true});await p.screenshot({path:'_qa/v109-arterial-car.png'});break
  }
  assert.ok(out.pass,'No actual wide source road placed/rendered moving car in bounded browser test');assert.deepEqual(errors,[]);await c.close();console.log('Actual source arterial car browser QA',JSON.stringify(out))
 }finally{fs.mkdirSync('_qa',{recursive:true});fs.writeFileSync('_qa/v109-traffic-browser.json',JSON.stringify(out,null,2));await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

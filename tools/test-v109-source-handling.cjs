'use strict';
const fs=require('fs'),assert=require('node:assert/strict'),{chromium}=require('/tmp/padurenan-qa/node_modules/playwright-core');
const base='http://127.0.0.1:8765/index.html';
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/usr/bin/google-chrome',headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const out={};
 try{
  const ctx=await browser.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true,deviceScaleFactor:1}),page=await ctx.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(String(e)));page.on('response',r=>{if(r.status()>=400&&!r.url().includes('favicon.ico'))errors.push(r.status()+' '+r.url())});
  await ctx.addInitScript(()=>{localStorage.setItem('padurenan-v6',JSON.stringify({t:3,q:'eco',phase:0}));localStorage.setItem('padurenan-mobile109','classic')});
  const start=async()=>{await page.locator('#startGame').click();await page.waitForFunction(()=>!onHome&&loadedWorld&&document.getElementById('loading').hidden,{},{timeout:150000})};
  await page.goto(base,{waitUntil:'domcontentloaded'});await start();out.old=await page.evaluate(()=>({source:fusionActive108(),segments:segments.length,modern:Mobile109.active,landmark:!!document.getElementById('landmark109')}));assert.deepEqual(out.old,{source:false,segments:353,modern:false,landmark:false});await page.locator('#brand').click();await page.locator('#expanded108').click();await page.waitForURL('**/index.html?fusion=1');await start();
  await page.waitForFunction(()=>fusionActive108()&&gpu?.outer108?.stats.activeTiles>0&&gpu.outer108.stats.pendingTiles===0&&gpu.outer108.stats.pendingDetails===0,{},{timeout:150000});
  // Physics fixture on actual source road/DSM, no synthetic grade values.
  out.handling=[];
  for(const [label,x,z,way] of [['Vida',-360,-138,'573343610'],['Pangkalan 2',3210.8,1647,'264713255']]){
   const result=await page.evaluate(({label,x,z,way})=>{
    if(!sourceStart108(x,z,true)||!vehicle)return {label,spawn:false};
    const m=Fusion108.nearestRoad(x,z,8),v=vehicle,home={x:pos.x,z:pos.z},grade=Handling109.gradeAt(v,surface5);let valid=true,camera=true;
    for(let i=0;i<100;i++){drive(.016,1,0);valid&&=clearance104(v,pos.x,pos.z,v.yaw);const c=chase({...pos,y:here5()+1.716,zoom:1});camera&&=Number.isFinite(c.x+c.y+c.z+c.yaw+c.pitch)&&c.y>=level(c.z,c.x)+.30}
    const move=Math.hypot(pos.x-home.x,pos.z-home.z),fast=speed;
    for(let i=0;i<180;i++){drive(.016,-1,0);valid&&=clearance104(v,pos.x,pos.z,v.yaw)}
    const stopped=speed;drive(.016,0,0);for(let i=0;i<50;i++)drive(.016,-1,0);
    const reverse=speed;for(let i=0;i<100;i++)drive(.016,0,0);speed=0;park();
    return {label,spawn:true,way:m?.e?.way,grade,move,fast,stopped,reverse,valid,camera,parked:!vehicle,walkClear:!vehicle?free81(pos.x,pos.z,.23):null}
   },{label,x,z,way});
   assert.equal(result.spawn,true,label+' source spawn');assert.equal(String(result.way),way);assert.ok(Number.isFinite(result.grade));assert.ok(result.move>.3&&result.fast>0,label+' actual source advance');assert.ok(Math.abs(result.stopped)<.001,label+' held brake stopped');assert.ok(result.valid&&result.camera,label+' clearance/camera');if(result.parked)assert.ok(result.walkClear,label+' safe dismount');out.handling.push(result);
  }
  assert.ok(out.handling.some(x=>x.parked),'At least one safe actual dismount');
  fs.mkdirSync('_qa',{recursive:true});await page.screenshot({path:'_qa/v109-source-handling.png'});assert.deepEqual(errors,[]);await ctx.close();
  console.log('Integrated V10.9 old-default, source handling, source handling QA',JSON.stringify(out));
 }finally{fs.mkdirSync('_qa',{recursive:true});fs.writeFileSync('_qa/v109-source-interactions.json',JSON.stringify(out,null,2));await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

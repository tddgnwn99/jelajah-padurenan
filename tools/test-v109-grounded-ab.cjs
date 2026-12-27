'use strict';
// Run with two static servers: v1091 docs on port 8766 and candidate docs on
// 8765. Each isolated profile opens the actual 5km world; no mock geometry.
// This measures rendered wheel/road and contact-shadow gaps, not phone FPS.
const fs=require('node:fs'),assert=require('node:assert/strict'),{chromium}=require('/tmp/padurenan-qa/node_modules/playwright-core');
const cases=[['Vida',-360,-138,'573343610'],['Pangkalan 2',3210.8,1647,'264713255']];
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/usr/bin/google-chrome',headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const out={};
 try{
  for(const [id,url] of [['baseline',process.env.BASELINE109_URL||'http://127.0.0.1:8766/index.html'],['candidate',process.env.CANDIDATE109_URL||'http://127.0.0.1:8765/index.html']]){
   const ctx=await browser.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true,deviceScaleFactor:1}),page=await ctx.newPage(),errors=[];
   page.on('pageerror',e=>errors.push(String(e)));page.on('response',r=>{if(r.status()>=400&&!r.url().includes('favicon.ico'))errors.push(r.status()+' '+r.url())});
   await ctx.addInitScript(()=>{localStorage.setItem('padurenan-v6',JSON.stringify({t:3,q:'eco',phase:0}));localStorage.setItem('padurenan-mobile109','classic')});
   await page.goto(url+'?fusion=1',{waitUntil:'domcontentloaded'});await page.locator('#startGame').click();
   await page.waitForFunction(()=>!onHome&&loadedWorld&&fusionActive108()&&gpu?.outer108?.stats.activeTiles>0&&gpu.outer108.stats.pendingTiles===0&&gpu.outer108.stats.pendingDetails===0,{},{timeout:150000});
   out[id]=[];
   for(const [label,x,z,way] of cases){
    assert.equal(await page.evaluate(([x,z])=>sourceStart108(x,z,true),[x,z]),true);
    await page.waitForFunction(()=>vehicle&&library101[vehicle.type]?.[2]&&gpu?.outer108?.stats.activeTiles>0&&gpu.outer108.stats.pendingTiles===0&&gpu.outer108.stats.pendingDetails===0&&gpu.scene.getObjectByName('fusion108:'+Math.floor(pos.x/256)+':'+Math.floor(pos.z/256))?.children.some(n=>n.name==='fusion108-terrain'),{},{timeout:150000});
    const measured=await page.evaluate(({label,x,z,way})=>{
     const v=vehicle;speed=0;roll=lean=bump8=pitchLoad=velocity8=bank104=steerValue=lever106=0;mount8=1;armDistance=0;driverAim=0;tps=true;cam8=1;chaseYaw=v.yaw;pos.pitch=-.17;pos.yaw=v.yaw;dirty=true;
     gpu.scene.updateMatrixWorld(true);
     const meshes=[];gpu.scene.traverse(n=>{if(n.isMesh&&(n.name==='fusion108-road'||n.name==='fusion108-terrain'))meshes.push(n)});
     const ray=new THREE.Raycaster(),down=new THREE.Vector3(0,-1,0);const sides=meshes.map(m=>[m.material,m.material.side]);for(const [m] of sides)m.side=THREE.DoubleSide;
     function actual(x,z){ray.set(new THREE.Vector3(x,level(z,x)+20,z),down);const hit=ray.intersectObjects(meshes,false)[0];return hit?hit.point.y:null}
     const matrix=base101(v,true),rig=rig101(v.type,true),model=library101[v.type][2],min=new Map(),pt=new THREE.Vector3();
     if(!isBike9(v.type)){wheels104(v,rig);axle104(v,rig)}
     const world=rig.map(m=>matrix.clone().multiply(m));
     for(let i=0;i<model.xyz.length;i+=3){
      const part=model.tags[i/3*4+1];if(!(isBike9(v.type)?[2,3]:[2,3,4]).includes(part))continue;
      pt.set(model.xyz[i],model.xyz[i+1],model.xyz[i+2]).applyMatrix4(world[part]);
      const k=part===3&&spec101[v.type][4]?String(part)+(model.xyz[i]<0?'L':'R'):String(part);
      if(!min.has(k)||pt.y<min.get(k).y)min.set(k,{x:pt.x,y:pt.y,z:pt.z})
     }
     const wheels=[...min.values()].map(p=>{const y=actual(p.x,p.z);return {...p,ground:y,gap:y===null?null:p.y-y}});
     const keep=contacts101.slice();contacts101.length=0;contact101(v,4);const seen=new Set(),shadows=[];
     for(let i=0;i<contacts101.length;i+=10){const [x,y,z]=contacts101.slice(i,i+3),k=x.toFixed(3)+','+z.toFixed(3);if(seen.has(k))continue;seen.add(k);const h=actual(x,z);shadows.push({gap:h===null?null:y-h})}
     contacts101.length=0;contacts101.push(...keep);
     for(const [m,side] of sides)m.side=side;const p=Fusion108.nearestRoad(x,z,8);return {label,way:String(p?.e?.way),pose:{x:v.x,z:v.z,yaw:v.yaw,type:v.type},wheels,shadows,meshCount:meshes.length,meshNames:meshes.slice(0,4).map(n=>n.name),modelVertices:model.xyz.length/3}
    },{label,x,z,way});
    console.log('MEASURE',id,JSON.stringify(measured));out[id].push(measured);assert.equal(measured.way,way);assert.ok(measured.meshCount>0&&measured.wheels.length>=2&&measured.wheels.every(p=>Number.isFinite(p.gap))&&measured.shadows.every(p=>Number.isFinite(p.gap)));
    await page.waitForTimeout(350);fs.mkdirSync('_qa',{recursive:true});await page.screenshot({path:'_qa/v109-grounded-'+id+'-'+label.replaceAll(' ','-')+'.png'});
    const trace=await page.evaluate(()=>{
     const start={x:pos.x,z:pos.z},v=vehicle;let safe=true,camera=true,peak=0;
     const sample= phase=>({phase,speed,x:pos.x,z:pos.z,yaw:v.yaw,distance:Math.hypot(pos.x-start.x,pos.z-start.z)});
     const run=(n,f)=>{for(let i=0;i<n;i++){drive(.016,f,0);peak=Math.max(peak,speed);safe&&=clearance104(v,pos.x,pos.z,v.yaw);const c=chase({...pos,y:here5()+1.716,zoom:1});camera&&=Number.isFinite(c.x+c.y+c.z+c.yaw+c.pitch)&&c.y>=level(c.z,c.x)+.30}};
     run(100,1);const throttle=sample('throttle');run(45,0);const coast=sample('coast');run(180,-1);const brake=sample('brake');drive(.016,0,0);run(50,-1);const reverse=sample('reverse');run(110,0);speed=0;park();return {throttle,coast,brake,reverse,safe,camera,peak}
    });
    assert.ok(trace.safe&&trace.camera&&trace.peak>0&&Math.abs(trace.brake.speed)<.001);out[id][out[id].length-1]={...measured,trace};
   }
   assert.deepEqual(errors,[]);await ctx.close();
  }
  const avg=(values,f)=>values.reduce((sum,v)=>sum+f(v),0)/values.length;
  const old=out.baseline.flatMap(q=>q.wheels),fix=out.candidate.flatMap(q=>q.wheels);
  const oShadow=out.baseline.flatMap(q=>q.shadows),fShadow=out.candidate.flatMap(q=>q.shadows);
  out.summary={oldWheelAbsGap:avg(old,p=>Math.abs(p.gap)),candidateWheelAbsGap:avg(fix,p=>Math.abs(p.gap)),oldShadowAboveRoad:avg(oShadow,p=>+(p.gap>.001&&p.gap<.12)),candidateShadowAboveRoad:avg(fShadow,p=>+(p.gap>.001&&p.gap<.12))};
  assert.ok(out.summary.candidateWheelAbsGap<out.summary.oldWheelAbsGap,'actual wheel ground gap not improved');
  assert.ok(out.summary.candidateShadowAboveRoad>out.summary.oldShadowAboveRoad,'actual visible shadow clearance not improved');
  console.log('Actual source rendered ground/contact A/B PASS',JSON.stringify(out.summary));
 }finally{fs.mkdirSync('_qa',{recursive:true});fs.writeFileSync('_qa/v109-grounded-ab.json',JSON.stringify(out,null,2));await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

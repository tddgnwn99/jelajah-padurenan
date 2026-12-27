'use strict';
/* Actual engine 2-context localhost room QA, no draw stubs.
   Node test separately: node tools/test-mabar109.cjs */
const fs=require('node:fs'),assert=require('node:assert/strict');
const {chromium}=(()=>{try{return require('playwright-core')}catch{return require('/tmp/padurenan-qa/node_modules/playwright-core')}})();
const path=require('node:path'),os=require('node:os'),https=require('node:https'),net=require('node:net'),{execFileSync}=require('node:child_process');
(async()=>{
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'padurenan-cf-engine-')),key=path.join(tmp,'key.pem'),cert=path.join(tmp,'cert.pem'),pipes=new Set(),pairs=[];let proxy,browser,browserB;const faults=[],evidence={steps:[],scope:'actual source-world two-client Cloudflare local runtime with local TLS proxy; no external deployment'};
 const mark=(name,data={})=>{evidence.steps.push({name,...data});console.log('MABAR109',name,JSON.stringify(data))};
 try{
  const localPort=Number(process.env.MABAR_CF_LOCAL_PORT||8789);assert.ok(Number.isInteger(localPort)&&localPort>1024);
  execFileSync('openssl',['req','-x509','-newkey','rsa:2048','-nodes','-days','1','-subj','/CN=localhost','-addext','subjectAltName=IP:127.0.0.1,DNS:localhost','-keyout',key,'-out',cert],{stdio:'ignore'});
  proxy=https.createServer({key:fs.readFileSync(key),cert:fs.readFileSync(cert)},(_req,res)=>res.writeHead(404).end());
  proxy.on('upgrade',(req,down,head)=>{
   const up=net.createConnection({host:'127.0.0.1',port:localPort});pipes.add(up);pipes.add(down);pairs.push({up,down});
   for(const [a,b] of [[up,down],[down,up]]){a.on('error',()=>b.destroy());a.on('close',()=>{pipes.delete(a);b.destroy()})}
   up.on('connect',()=>{let h=req.method+' '+req.url+' HTTP/1.1\r\n';for(let i=0;i<req.rawHeaders.length;i+=2)h+=req.rawHeaders[i]+': '+req.rawHeaders[i+1]+'\r\n';up.write(h+'\r\n');if(head.length)up.write(head);down.pipe(up);up.pipe(down)})
  });
  await new Promise((resolve,reject)=>{proxy.once('error',reject);proxy.listen(0,'127.0.0.1',resolve)});
  const endpoint='wss://127.0.0.1:'+proxy.address().port+'/room109';
  const origin='https://tddgnwn99.github.io',basePath='/jelajah-padurenan/docs/',url=origin+basePath+'index.html?fusion=1',docs=path.resolve('docs');
  const launchOptions={executablePath:process.env.CHROME_PATH||'/usr/bin/google-chrome',headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows','--ignore-certificate-errors','--disable-features=BlockInsecurePrivateNetworkRequests,LocalNetworkAccessChecks']};
  // Two independent headless windows avoid the engine's intended visibilitychange input reset when tabs switch.
  browser=await chromium.launch(launchOptions);browserB=await chromium.launch(launchOptions);
  const ctxA=await browser.newContext({viewport:{width:720,height:405},deviceScaleFactor:1,ignoreHTTPSErrors:true,serviceWorkers:'block'});
  const ctxB=await browserB.newContext({viewport:{width:720,height:405},deviceScaleFactor:1,ignoreHTTPSErrors:true,serviceWorkers:'block'});
  const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.webp':'image/webp','.svg':'image/svg+xml','.webmanifest':'application/manifest+json','.gz':'application/octet-stream','.md':'text/plain'};
  for(const ctx of [ctxA,ctxB])await ctx.route('**/*',async route=>{
   const u=new URL(route.request().url());if(u.origin!==origin||!u.pathname.startsWith(basePath))return route.abort();
   const rel=decodeURIComponent(u.pathname.slice(basePath.length))||'index.html',file=path.resolve(docs,rel);
   if(!file.startsWith(docs+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile())return route.fulfill({status:404,body:'missing'});
   if(rel==='mabar109-host-config.js')return route.fulfill({contentType:'text/javascript',body:'window.MABAR109_WSS='+JSON.stringify(endpoint)+';'});
   return route.fulfill({contentType:mime[path.extname(file)]||'application/octet-stream',body:fs.readFileSync(file)})
  });
  const a=await ctxA.newPage(),b=await ctxB.newPage();
  for(const [name,p] of [['A',a],['B',b]]){
   p.on('pageerror',err=>faults.push(name+' pageerror: '+err.message));
   p.on('response',r=>{if(r.status()>=400&&!r.url().includes('favicon.ico'))faults.push(name+' HTTP '+r.status()+' '+r.url())});
   p.on('console',m=>{if(m.type()==='error'&&!m.location().url.includes('favicon.ico')&&!m.text().includes('favicon.ico'))faults.push(name+' console: '+m.text())});
  }
  const start=async p=>{
   await p.goto(url,{waitUntil:'domcontentloaded'});await p.bringToFront();
   const boot=await p.evaluate(()=>({body:!!document.body,protocol:!!window.PadurenanRoom109,client:!!window.mabar109Client,host:!!document.getElementById('mabar109'),visible:!document.hidden}));mark('engine boot',boot);assert.ok(boot.body&&boot.protocol&&boot.client&&boot.host&&boot.visible,'engine bootstrap incomplete');
   await p.waitForFunction(()=>typeof document.getElementById('quality6')?.onchange==='function',{},{timeout:120000});
   await p.evaluate(()=>{const q=document.getElementById('quality6');q.value='eco';q.dispatchEvent(new Event('change',{bubbles:true}))});
   await p.waitForFunction(()=>quality6==='eco',{},{timeout:120000});
   await p.locator('#startGame').click();
   await p.waitForFunction(()=>!onHome&&loadedWorld&&fusionActive108()&&document.getElementById('loading').hidden&&gpu?.outer108?.stats.activeTiles>0&&gpu.outer108.stats.pendingTiles===0&&gpu.outer108.stats.pendingDetails===0,{},{timeout:150000});
   await p.locator('#mabar109').waitFor({state:'visible',timeout:20000});
   return p.evaluate(()=>({x:pos.x,z:pos.z,mode:quality6,edges:Fusion108.network?.edges?.length,fusion:fusionActive108(),tiles:gpu.outer108.stats.activeTiles,legacy:segments.length}));
  };
  const ar=await start(a),br=await start(b);
  for(const v of [ar,br]){assert.equal(v.mode,'eco');assert.equal(v.edges,76590);assert.equal(v.fusion,true);assert.equal(v.legacy,0)}
  mark('both actual source worlds loaded',{A:ar,B:br});
  // Pick two actual source road positions on a long verified mapped segment near Vida.
  // sourceStart108 is the game's actual source arrival function, not fake coordinates.
  const points=await a.evaluate(()=>{
   const edges=sourceRoadEdges108(-360,-138,260);
   const road=edges.filter(e=>!(e.flags&12)&&e.width>=2.3&&e.length>=14&&[.22,.42,.65,.82].every(t=>{const x=e.ax+(e.bx-e.ax)*t,z=e.az+(e.bz-e.az)*t;return Fusion108.usableRoad(x,z,.75)&&!Fusion108.sourceBuildingCollision(x,z,.65)}))
     .sort((u,v)=>Math.hypot((u.ax+u.bx)/2+360,(u.az+u.bz)/2+138)-Math.hypot((v.ax+v.bx)/2+360,(v.az+v.bz)/2+138))[0];
   if(!road)return null;
   const point=t=>({x:road.ax+(road.bx-road.ax)*t,z:road.az+(road.bz-road.az)*t});
   return {way:road.way,length:road.length,A:point(.55),B:point(.24)};
  });assert.ok(points,'Actual clear source road near Vida missing');
  for(const [p,point] of [[a,points.A],[b,points.B]]){
   assert.equal(await p.evaluate(q=>sourceStart108(q.x,q.z,false),point),true);
   await p.waitForFunction(()=>gpu?.outer108?.stats.activeTiles>0&&gpu.outer108.stats.pendingTiles===0&&gpu.outer108.stats.pendingDetails===0,{},{timeout:120000});
  }
  await a.bringToFront();assert.equal(await a.evaluate(()=>Boolean(spawn(0))),true,'actual source vehicle spawn failed');
  await a.waitForFunction(()=>vehicle?.type===0&&mount8>.98,{},{timeout:30000});
  const playerState=p=>p.evaluate(()=>({x:pos.x,z:pos.z,y:here5(),yaw:vehicle?vehicle.yaw:pos.yaw,vehicle:vehicle?.type??-1,speed,active:fusionActive108(),fleet:fleet.length,mode:quality6}));
  const beforeA=await playerState(a),beforeB=await playerState(b);
  assert.ok(Math.hypot(beforeA.x-beforeB.x,beforeA.z-beforeB.z)>1.8,'Source arrivals too close for ghost');
  assert.ok(Math.hypot(beforeA.x-beforeB.x,beforeA.z-beforeB.z)<25,'Source arrivals beyond Eco draw distance');
  // Orient observer camera using actual camera yaw, no fake player motion.
  await b.evaluate(p=>{pos.yaw=Math.atan2(p.x-pos.x,pos.z-p.z);pos.pitch=0;dirty=true},beforeA);
  // Wrap, never replace, the game's actual remote ghost draw call.
  // Count real geometry appended by its own instantiate/walker calls only.
  await b.evaluate(()=>{
   const original=window.drawMabar109;
   if(typeof original!=='function')throw Error('Mabar draw hook missing');
   window.__mabarEngineProof={calls:0,bikes:0,walkers:0,geometry:0,poses:[],samples:[]};
   window.drawMabar109=function(c){
    const proof=window.__mabarEngineProof,oldInstantiate=instantiate,oldWalker=walker;
    proof.calls++;
    instantiate=function(v,...args){const before=crowd?.length||0,r=oldInstantiate.call(this,v,...args),delta=(crowd?.length||0)-before;if(v?.sample&&v?.type===0&&delta>0){proof.bikes++;proof.geometry+=delta;proof.poses.push({x:v.x,z:v.z,type:v.type,delta});if(proof.poses.length>300)proof.poses.shift()}return r};
    walker=function(...args){const before=crowd?.length||0,r=oldWalker.apply(this,args),delta=(crowd?.length||0)-before;if(delta>0){proof.walkers++;proof.geometry+=delta}return r};
    try{return original.call(this,c)}finally{instantiate=oldInstantiate;walker=oldWalker}
   };
   setInterval(()=>{const proof=window.__mabarEngineProof;for(const p of mabar109Client.sample())if(p.vehicle===0){proof.samples.push({x:p.x,z:p.z,t:Date.now()});if(proof.samples.length>600)proof.samples.shift()}},35);
  });
  for(const [p,name] of [[a,'A'],[b,'B']]){
   await p.evaluate(n=>{localStorage.setItem('jp105-1','legacy-isolation-'+n);localStorage.setItem('mabar109-test-sentinel',n);if(!save105())throw Error('save failed')},name);
  }
  const saveState=p=>p.evaluate(()=>({legacy:localStorage.getItem('jp105-1'),sentinel:localStorage.getItem('mabar109-test-sentinel'),source:JSON.parse(localStorage.getItem('jp108-1')||'null')}));
  const saveA0=await saveState(a),saveB0=await saveState(b);
  assert.equal(saveA0.source.active>=0,true);assert.equal(saveB0.source.active,-1);
  mark('verified source arrivals and own saves',{road:points.way,length:points.length,A:beforeA,B:beforeB});
  await a.bringToFront();await a.locator('#mabar109 > button').click();await a.getByRole('button',{name:'Buat ruang'}).click();await a.waitForFunction(()=>mabar109Client.phase==='joined',{},{timeout:120000});
  const room=await a.evaluate(()=>mabar109Client.code);
  await b.bringToFront();await b.locator('#mabar109 > button').click();await b.getByRole('textbox',{name:'Kode ruang mabar'}).fill(room);await b.getByRole('button',{name:'Gabung'}).click();await b.waitForFunction(()=>mabar109Client.phase==='joined',{},{timeout:120000});
  await b.waitForFunction(()=>mabar109Client.sample().some(p=>p.vehicle===0)&&window.__mabarEngineProof.bikes>0&&window.__mabarEngineProof.geometry>0,{},{timeout:40000});
  const aid=await a.evaluate(()=>mabar109Client.own),bid=await b.evaluate(()=>mabar109Client.own);assert.notEqual(aid,bid);
  await a.waitForFunction(()=>mabar109Client.count===2,{},{timeout:30000});await b.waitForFunction(()=>mabar109Client.count===2,{},{timeout:30000});
  const rendered0=await b.evaluate(()=>({proof:{calls:window.__mabarEngineProof.calls,bikes:window.__mabarEngineProof.bikes,geometry:window.__mabarEngineProof.geometry},peer:mabar109Client.sample().find(p=>p.vehicle===0)}));
  mark('actual UI created and joined; actual vehicle geometry rendered',{room,proof:rendered0.proof});
  await b.locator('#mabar109 > button').click();await a.bringToFront();await a.locator('#mabar109 > button').click();
  assert.equal(await a.evaluate(()=>document.hidden),false);assert.equal(await b.evaluate(()=>document.hidden),false);
  const sent0=await a.evaluate(()=>({x:pos.x,z:pos.z}));
  await a.keyboard.down('w');
  try{
   await a.waitForFunction(p=>Math.hypot(pos.x-p.x,pos.z-p.z)>1.1&&speed>.3,sent0,{timeout:60000});
   await b.waitForFunction(p=>mabar109Client.sample().some(v=>v.vehicle===0&&Math.hypot(v.x-p.x,v.z-p.z)>.5),sent0,{timeout:40000});
  }finally{await a.keyboard.up('w')}
  await a.keyboard.down('s');try{await a.waitForFunction(()=>Math.abs(speed)<.25,{},{timeout:30000})}finally{await a.keyboard.up('s')}
  const movedA=await playerState(a);assert.ok(Math.hypot(movedA.x-sent0.x,movedA.z-sent0.z)>1);
  // Allow the actual room snapshot to converge after real vehicle input.
  await b.bringToFront();await b.waitForFunction(p=>mabar109Client.sample().some(v=>v.vehicle===0&&Math.hypot(v.x-p.x,v.z-p.z)<.8),movedA,{timeout:30000});
  await b.waitForFunction(n=>window.__mabarEngineProof.bikes>n,rendered0.proof.bikes,{timeout:30000});
  const proof=await b.evaluate(()=>window.__mabarEngineProof);
  const distances=proof.samples.map(p=>Math.hypot(p.x-sent0.x,p.z-sent0.z));const distinct=new Set(proof.samples.map(p=>p.x.toFixed(2)+','+p.z.toFixed(2)));
  assert.ok(distinct.size>=3,'actual peer sample did not change over multiple snapshots');
  assert.ok(distances.some(d=>d>.05&&d<Math.hypot(movedA.x-sent0.x,movedA.z-sent0.z)-.03),'no intermediate changing remote position observed');
  assert.ok(proof.poses.some(p=>Math.hypot(p.x-sent0.x,p.z-sent0.z)>.4),'actual ghost draw never followed vehicle movement');
  mark('real keyboard driving propagated through remote samples and geometry',{A:movedA,distinctSamples:distinct.size,drawCalls:proof.calls,vehicleDraws:proof.bikes,geometryEntries:proof.geometry});
  // Stationary peer must remain visible after the legacy 5s stale threshold, without sending unchanged poses.
  await a.waitForFunction(()=>Math.abs(speed)<.25,{},{timeout:20000});await b.waitForTimeout(6500);
  assert.ok(await b.evaluate(()=>mabar109Client.sample().some(p=>p.vehicle===0)));
  mark('idle stationary peer remains visible past 5s');
  // A real transport interruption, not a mocked client-side status.
  assert.ok(pairs.length>=2);pairs[0].up.destroy();pairs[0].down.destroy();
  await a.waitForFunction(()=>mabar109Client.phase==='offline'&&mabar109Client.canResume,{},{timeout:20000});
  await b.waitForFunction(id=>mabar109Client.sample().every(p=>p.id!==id),aid,{timeout:20000});
  await a.bringToFront();await a.locator('#mabar109 > button').click();await a.getByRole('button',{name:'Sambung ulang'}).click();
  await a.waitForFunction(()=>mabar109Client.phase==='joined',{},{timeout:28000});assert.equal(await a.evaluate(()=>mabar109Client.own),aid);assert.equal(await a.evaluate(()=>mabar109Client.code),room);
  await b.waitForFunction(id=>mabar109Client.sample().some(p=>p.id===id&&p.vehicle===0),aid,{timeout:30000});
  await a.locator('#mabar109 > button').click();mark('actual transport reconnect keeps same player and room');
  fs.mkdirSync('_qa',{recursive:true});await b.screenshot({path:'_qa/mabar109-cloudflare-peer.png'});
  // Independent save data: observed peer never creates B vehicle or mutates B player/fleet.
  assert.equal(await a.evaluate(()=>save105()),true);assert.equal(await b.evaluate(()=>save105()),true);
  const saveA1=await saveState(a),saveB1=await saveState(b);
  assert.equal(saveA1.legacy,saveA0.legacy);assert.equal(saveB1.legacy,saveB0.legacy);
  assert.equal(saveA1.sentinel,'A');assert.equal(saveB1.sentinel,'B');
  assert.equal(saveB1.source.active,-1);assert.deepEqual(saveB1.source.cars,saveB0.source.cars);
  assert.ok(Math.hypot(saveB1.source.point.x-saveB0.source.point.x,saveB1.source.point.z-saveB0.source.point.z)<.01);
  assert.ok(Math.hypot(saveA1.source.point.x-saveA0.source.point.x,saveA1.source.point.z-saveA0.source.point.z)>.5);
  mark('save partitions preserved',{Aactive:saveA1.source.active,Bactive:saveB1.source.active,Bfleet:saveB1.source.cars.length});
  // Actual leave button, remote removal, then offline source gameplay.
  await a.bringToFront();await a.locator('#mabar109 > button').click();await a.getByRole('button',{name:'Keluar'}).click();
  await a.waitForFunction(()=>mabar109Client.phase==='offline');await b.waitForFunction(()=>mabar109Client.count===1&&mabar109Client.sample().length===0,{},{timeout:20000});
  await b.bringToFront();await b.locator('#mabar109 > button').click();await b.getByRole('button',{name:'Keluar'}).click();await b.waitForFunction(()=>mabar109Client.phase==='offline');
  await b.locator('#mabar109 > button').click();
  const beforeOffline=await playerState(b);await b.keyboard.down('w');try{await b.waitForFunction(p=>Math.hypot(pos.x-p.x,pos.z-p.z)>.3,beforeOffline,{timeout:40000})}finally{await b.keyboard.up('w')}
  const offline=await playerState(b);assert.equal(offline.active,true);assert.equal(offline.vehicle,-1);assert.equal(await b.evaluate(()=>save105()),true);
  const afterOffline=await saveState(b);assert.equal(afterOffline.legacy,'legacy-isolation-B');assert.ok(Math.hypot(offline.x-beforeOffline.x,offline.z-beforeOffline.z)>.3);
  mark('actual leave and single-player controls still work',{offline,beforeOffline});
  assert.deepEqual(faults,[]);evidence.pass=true;console.log('PASS actual Cloudflare local runtime full source-world two-client room/UI/vehicle ghost/save/leave/offline engine QA');
  await ctxA.close();await ctxB.close();
 }catch(e){evidence.failure=String(e);console.error('MABAR109 FAILURE',evidence.steps.at(-1),faults);throw e}finally{evidence.faults=faults;fs.mkdirSync('_qa',{recursive:true});fs.writeFileSync('_qa/mabar109-cloudflare-engine.json',JSON.stringify(evidence,null,2));await browserB?.close();await browser?.close();for(const socket of pipes)socket.destroy();if(proxy)await new Promise(r=>proxy.close(r));fs.rmSync(tmp,{recursive:true,force:true})}
})().catch(e=>{console.error(e);process.exitCode=1});

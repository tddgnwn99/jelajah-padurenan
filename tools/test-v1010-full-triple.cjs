'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{chromium}=require('/tmp/padurenan-qa/node_modules/playwright-core');
require('../docs/streetprofile109-data.js');const rows=globalThis.STREET_PROFILE109_DATA;
const views=[{cell:'K Teknik',way:'573343298',edge:38572},{cell:'K Teknik rumah',way:'573343298',edge:38572,lookAt:true},...['Vida','Pangkalan 2','-2,1','-4,1','0,1','2,-2'].map(id=>rows.find(r=>r.cell===id))];assert.ok(views.every(Boolean));
const ecoViews=[views[0],views[2],views[3]];
const slug=x=>x.replaceAll(/[^\w-]+/g,'_');
const endpoint=process.env.AUTHORIZED_MABAR_WSS,origin='https://tddgnwn99.github.io',basePath='/jelajah-padurenan/docs/',url=origin+basePath+'index.html?fusion=1';
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.webp':'image/webp','.svg':'image/svg+xml','.webmanifest':'application/manifest+json','.gz':'application/octet-stream','.md':'text/plain'};
(async()=>{let ba,bb;const out=[],faults=[];fs.mkdirSync('_qa',{recursive:true});
 try{
  assert.equal(new URL(endpoint).protocol,'wss:');
  const opts={executablePath:process.env.CHROME_PATH||'/usr/bin/google-chrome',headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']};ba=await chromium.launch(opts);bb=await chromium.launch(opts);
  const ca=await ba.newContext({viewport:{width:1060,height:650},deviceScaleFactor:1,serviceWorkers:'block'}),cb=await bb.newContext({viewport:{width:1060,height:650},deviceScaleFactor:1,serviceWorkers:'block'});
  for(const [ctx,root] of [[ca,path.resolve('docs')],[cb,path.resolve('live/docs')]]){
   await ctx.addInitScript(()=>{localStorage.setItem('padurenan-v6',JSON.stringify({t:3,q:'mid',phase:0}));localStorage.setItem('padurenan-mobile109','classic')});
   await ctx.route('**/*',async route=>{const u=new URL(route.request().url());if(u.origin!==origin||!u.pathname.startsWith(basePath))return route.abort();const rel=decodeURIComponent(u.pathname.slice(basePath.length))||'index.html',f=path.resolve(root,rel);if(!f.startsWith(root+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile())return route.fulfill({status:404,body:'missing'});return route.fulfill({status:200,contentType:mime[path.extname(f)]||'application/octet-stream',body:fs.readFileSync(f)})});
  }
  const a=await ca.newPage(),b=await cb.newPage();
  for(const [n,p] of [['candidate',a],['live',b]]){p.on('pageerror',e=>faults.push(n+': '+e.message));p.on('response',r=>{if(r.status()>=400&&!r.url().includes('favicon.ico'))faults.push(n+' HTTP '+r.status()+' '+r.url())});p.on('console',m=>{if(m.type()==='error'&&!m.text().startsWith('Failed to load resource:'))faults.push(n+' '+m.text())})}
  async function boot(p){await p.goto(url,{waitUntil:'domcontentloaded'});await p.locator('#startGame').click();await p.waitForFunction(()=>!onHome&&loadedWorld&&Fusion108.ready&&gpu?.outer108?.stats.activeTiles>0,{},{timeout:180000});
   await p.evaluate(()=>{cars7=true;peopleOn=true;prefs103.traffic=1;prefs103.people=1;
    const oldLife=drawSourceLife108,oldRoom=window.drawMabar109;window.__draw111={life:0,motors:0,feet:0,peers:0};
    const instrument=(fn,isPeer,c)=>{let m=0,f=0;const i0=instantiate,w0=walker,d0=draw101;instantiate=function(...a){m++;return i0.apply(this,a)};walker=function(...a){f++;return w0.apply(this,a)};draw101=function(...a){m++;return d0.apply(this,a)};try{return fn(c)}finally{instantiate=i0;walker=w0;draw101=d0;const q=window.__draw111;if(isPeer)q.peers=Math.max(q.peers,m+f);else{q.life=Math.max(q.life,m+f);q.motors=Math.max(q.motors,m);q.feet=Math.max(q.feet,f)}}};
    drawSourceLife108=function(c){return instrument(oldLife,false,c)};if(oldRoom)window.drawMabar109=function(c){return instrument(oldRoom,true,c)};
   });
  }
  await boot(a);await boot(b);
  assert.equal(await a.evaluate(()=>document.querySelector('meta[name=padurenan-build]').content),'v1010r6');assert.equal(await b.evaluate(()=>document.querySelector('meta[name=padurenan-build]').content),'v1092');
  const first=await a.evaluate(()=>({ml:Fusion108.environment.stats.mlBuildings,approx:Fusion108.illustrativeEnabled,edges:Fusion108.network.edges.length}));assert.deepEqual(first,{ml:51751,approx:false,edges:76590});
  async function quality(p,q){await p.evaluate(q=>{const e=document.getElementById('quality6');e.value=q;e.dispatchEvent(new Event('change',{bubbles:true}))},q);await p.waitForFunction(q=>quality6===q,q,{timeout:180000})}
  async function view(p,r){
   const v=await p.evaluate(r=>{const e=r.edge?Fusion108.network.edges.find(e=>e.id===r.edge&&String(e.way)===r.way):Fusion108.network.edges.filter(e=>String(e.way)===r.way&&!(e.flags&12)).sort((a,b)=>Math.hypot(a.ax+a.dx*.5-r.x,a.az+a.dz*.5-r.z)-Math.hypot(b.ax+b.dx*.5-r.x,b.az+b.dz*.5-r.z))[0];if(!e||!sourceStart108(r.edge?e.ax+e.dx*.45:r.x,r.edge?e.az+e.dz*.45:r.z,false))return null;tps=false;pos.yaw=r.lookAt?Math.atan2(5.75-pos.x,pos.z+1.2):Math.atan2(e.dx,-e.dz);pos.pitch=-.13;dirty=true;window.__draw111={life:0,motors:0,feet:0,peers:0};return{x:pos.x,z:pos.z,yaw:pos.yaw,pitch:pos.pitch,way:String(Fusion108.nearestRoad(pos.x,pos.z,20)?.e.way)}},r);assert.ok(v,'source arrival failed '+r.cell);assert.equal(v.way,r.way);
   await p.waitForFunction(()=>gpu?.outer108?.stats.activeTiles>0&&gpu.outer108.stats.pendingTiles===0&&gpu.outer108.stats.pendingDetails===0&&!!gpu.scene.getObjectByName('fusion108:'+Math.floor(pos.x/256)+':'+Math.floor(pos.z/256)),{},{timeout:180000});return v;
  }
  async function capture(p,stage,q,r,already=false){
   if(!already)await view(p,r);await p.waitForTimeout(3500);
   const state=await p.evaluate(async()=>{const samples=[],original=gpu.render;gpu.render=function(...a){const t=performance.now(),v=original.apply(this,a),d=gpu.renderer.info.render;if(samples.length<8)samples.push({ms:performance.now()-t,triangles:d.triangles,calls:d.calls});return v};const now=performance.now();try{while(samples.length<6&&performance.now()-now<9000){dirty=true;await new Promise(r=>requestAnimationFrame(r))}}finally{gpu.render=original}const med=k=>{const a=samples.slice(1).map(v=>v[k]).sort((a,b)=>a-b);return a.length?a[Math.floor(a.length/2)]:null};return{x:pos.x,z:pos.z,yaw:pos.yaw,pitch:pos.pitch,quality:quality6,edges:Fusion108.network.edges.length,sourceRoadTag:typeof sourceRoadTag1010==='function'?sourceRoadTag1010(Fusion108.nearestRoad(pos.x,pos.z,20)?.e):null,ml:Fusion108.environment.stats.mlBuildings,approx:!!Fusion108.illustrativeEnabled,compat:!!Fusion108.mabarCompatibility1010,stats:{...gpu.outer108.stats},retainedYard:typeof retainedYardStats1010!=='undefined'?{...retainedYardStats1010}:null,life:sourceLife108?{...sourceLife108.stats}:null,draw:{...window.__draw111},drawSamples:samples.length,medianSubmitMs:med('ms'),medianTriangles:med('triangles'),medianCalls:med('calls'),blocked:Fusion108.sourceBuildingCollision(pos.x,pos.z,.4)}});
   assert.equal(state.edges,76590);assert.equal(state.blocked,false);assert.equal(state.quality,q);assert.ok(state.drawSamples>=3);assert.equal(state.approx,false);
   if(stage==='live')assert.equal(state.ml,424);else if(stage==='solo'){assert.equal(state.ml,51751);assert.equal(state.compat,false)}else{assert.equal(state.ml,424);assert.equal(state.compat,true)}
   out.push({stage,q,cell:r.cell,...state});console.log('GEO_LIFE',JSON.stringify(out.at(-1)));await p.screenshot({path:'_qa/geo-'+stage+'-'+q+'-'+slug(r.cell)+'.jpg',type:'jpeg',quality:90});
  }
  // Same legal source camera in both builds before entering actual room.
  for(const q of ['mid','eco']){await quality(a,q);await quality(b,q);for(const r of q==='mid'?views:ecoViews){await capture(b,'live',q,r);await capture(a,'solo',q,r)}}
  await quality(a,'mid');await quality(b,'mid');await view(a,views[2]);await view(b,views[2]);
  await a.locator('#mabar109 > button').click();await a.getByRole('button',{name:'Buat ruang'}).click();await a.waitForFunction(()=>mabar109Client.phase==='joined',{},{timeout:120000});const room=await a.evaluate(()=>mabar109Client.code);await b.locator('#mabar109 > button').click();await b.locator('#mabar109 input').fill(room);await b.getByRole('button',{name:'Gabung'}).click();await b.waitForFunction(()=>mabar109Client.phase==='joined',{},{timeout:120000});await a.waitForFunction(()=>mabar109Client.count===2&&Fusion108.mabarCompatibility1010,{},{timeout:30000});await a.locator('#mabar109 > button').click();await b.locator('#mabar109 > button').click();
  const hash=async(p)=>p.evaluate(async()=>{const rows=[...Fusion108.environment.tiles.values()].flatMap(q=>(q.buildings||[]).filter(b=>b.flags&16||b.flags&32).map(b=>[b.id,b.flags,b.p])).sort((a,b)=>a[0]-b[0]);return [...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(rows))))].map(x=>x.toString(16).padStart(2,'0')).join('')});const [ha,hb]=await Promise.all([hash(a),hash(b)]);assert.equal(ha,hb);assert.equal(ha,'2ad6efb10afc6141993326e45e0872fb5a21c35b8996f07d8ee05091055045f1');
  let peerViews=0;
  for(const q of ['mid','eco']){await quality(a,q);await quality(b,q);for(const r of q==='mid'?views:ecoViews){
   const v=await view(a,r);
   // Place actual remote peer on a legal source road in camera direction.
   const target=await b.evaluate(v=>{for(const d of [7,9,5,12,16]){const x=v.x+Math.sin(v.yaw)*d,z=v.z-Math.cos(v.yaw)*d,q=Fusion108.nearestRoad(x,z,3);if(q&&q.d<=2.5&&!(q.e.flags&12)&&Fusion108.usableRoad(q.x,q.z,.4)&&!Fusion108.sourceBuildingCollision(q.x,q.z,.45)&&Math.hypot(q.x-v.x,q.z-v.z)>3){if(sourceStart108(q.x,q.z,false)){tps=false;dirty=true;return{x:pos.x,z:pos.z}}}}return null},v);
   if(target)await a.waitForFunction(t=>mabar109Client.sample().some(p=>Math.hypot(p.x-t.x,p.z-t.z)<2),target,{timeout:30000});
   await capture(a,'mabar',q,r,true);if(out.at(-1).draw.peers>0)peerViews++;
  }}
  assert.ok(peerViews>=2,'actual remote peer not visible in enough mixed source camera views');
  await a.locator('#mabar109 > button').click();await a.getByRole('button',{name:'Keluar'}).click();await a.waitForFunction(()=>mabar109Client.phase==='offline'&&!Fusion108.mabarCompatibility1010&&Fusion108.environment.stats.mlBuildings===51751&&!Fusion108.illustrativeEnabled,{},{timeout:60000});await b.locator('#mabar109 > button').click();await b.getByRole('button',{name:'Keluar'}).click();await b.waitForFunction(()=>mabar109Client.phase==='offline');
  for(const q of ['mid','eco'])for(const r of q==='mid'?views:ecoViews){const group=out.filter(x=>x.q===q&&x.cell===r.cell);assert.equal(group.length,3);for(const k of ['x','z','yaw','pitch'])assert.ok(group.every(x=>Math.abs(x[k]-group[0][k])<.02),'source camera mismatch '+r.cell+'/'+q+'/'+k)}
  assert.ok(out.filter(r=>r.stage==='mabar').some(r=>r.draw.life>0),'no actual local ambient actor rendered while Mabar');const old=await ca.newPage();await old.goto(origin+basePath+'index.html',{waitUntil:'domcontentloaded'});await old.locator('#startGame').click();await old.waitForFunction(()=>!onHome&&loadedWorld,{},{timeout:180000});assert.equal(await old.evaluate(()=>segments.length),353);await old.screenshot({path:'_qa/authored-v107-reference.jpg',type:'jpeg',quality:90});await old.close();assert.deepEqual(faults,[]);console.log('PASS same legal source cameras live/solo/actual joined Mabar, exact mixed collision, ambient actors and remote peer draws',JSON.stringify({views:out.length,peerViews,hash:ha}));
 }finally{fs.writeFileSync('_qa/geo-life-browser.json',JSON.stringify(out,null,2));await ba?.close();await bb?.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

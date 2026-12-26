'use strict';
const fs=require('fs'),zlib=require('zlib'),assert=require('node:assert/strict');
const {chromium}=require('/tmp/padurenan-qa/node_modules/playwright-core');
const R={xmin:-960,xmax:640,zmin:-640,zmax:760};
const clamp=(n,a,b)=>Math.max(a,Math.min(n,b));
const inside=(x,z)=>x>=R.xmin&&x<=R.xmax&&z>=R.zmin&&z<=R.zmax;
function project(x,z,a,b,c,d){const u=c-a,v=d-b,L=u*u+v*v,t=L?clamp(((x-a)*u+(z-b)*v)/L,0,1):0,X=a+t*u,Z=b+t*v;return {x:X,z:Z,d:Math.hypot(x-X,z-Z),t}}
function clip(a,b,c,d){let u=0,v=1,dx=c-a,dz=d-b;for(const [p,q] of [[-dx,a-R.xmin],[dx,R.xmax-a],[-dz,b-R.zmin],[dz,R.zmax-b]]){if(!p){if(q<0)return null}else{const t=q/p;if(p<0)u=Math.max(u,t);else v=Math.min(v,t);if(u>v)return null}}return [u,v]}
const boundary=(x,z)=>Math.min(Math.abs(x-R.xmin),Math.abs(x-R.xmax),Math.abs(z-R.zmin),Math.abs(z-R.zmax));
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/usr/bin/google-chrome',headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 try{
  const context=await browser.newContext({viewport:{width:1280,height:800},deviceScaleFactor:1}),page=await context.newPage();const errors=[];
  page.on('pageerror',e=>errors.push(String(e)));page.on('response',r=>{if(r.status()>=400&&!r.url().includes('favicon'))errors.push(r.url()+' '+r.status())});
  await page.goto('http://127.0.0.1:8765/index.html',{waitUntil:'domcontentloaded'});await page.locator('#startGame').click();await page.waitForFunction(()=>document.getElementById('home').hidden&&document.getElementById('loading').hidden,{},{timeout:150000});
  const legacy=await page.evaluate(()=>({segments:segments.map(s=>s.slice(0,6)),paths:paths.map(p=>p.map(v=>v.slice(0,2))),pos:{x:pos.x,z:pos.z},keys:Object.keys(localStorage),bounds:{west:open81(-960,0,0),east:open81(640,0,0),north:open81(0,-640,0),south:open81(0,760,0)},levels:Array.from({length:5},(_,i)=>level(0,(i-2)*200))}));
  assert.ok(legacy.segments.length>100&&legacy.pos);assert.deepEqual(errors,[]);
  await page.screenshot({path:'_audit/original-core.png'});
  const raw=JSON.parse(zlib.gunzipSync(fs.readFileSync('docs/data108/network.json.gz'))),nodes=raw.nodes.map(p=>p.map(v=>v/raw.scale));
  const roads=raw.edges.filter(e=>!(e[4]&12)).map(e=>({way:e[5],kind:raw.kinds[e[3]],flags:e[4],p:nodes[e[0]],q:nodes[e[1]]}));
  const old=legacy.segments.filter(s=>Array.isArray(s)&&s.length>=5&&s.slice(0,5).every(Number.isFinite));
  const crossings=[];
  for(const r of roads){const a=r.p[0],b=r.p[1],c=r.q[0],d=r.q[1],iv=clip(a,b,c,d);if(!iv)continue;for(const t of iv){if(t<=0||t>=1)continue;const x=a+(c-a)*t,z=b+(d-b)*t;if(boundary(x,z)>.2)continue;
   let best=null;for(let i=0;i<old.length;i++){const [u,v,w,y,h,deck]=old[i],p=project(x,z,u,v,w,y);if(!best||p.d<best.distance){const cos=Math.abs(((c-a)*(w-u)+(d-b)*(y-v))/(Math.hypot(c-a,d-b)*Math.hypot(w-u,y-v)||1));best={distance:p.d,legacySegment:i,legacyPoint:[p.x,p.z],alignment:cos,halfWidth:h,deck:!!deck}}}
   crossings.push({way:r.way,name:raw.names?.[r.way]||null,kind:r.kind,point:[x,z],...best});
  }}
  const near=crossings.filter(x=>x.distance<=12&&x.alignment>=.7&&!x.deck).sort((a,b)=>a.distance-b.distance);
  const oldEnd=[];for(let i=0;i<old.length;i++)for(const p of [old[i].slice(0,2),old[i].slice(2,4)])if(boundary(p[0],p[1])<25){let best=null;for(const r of roads){const q=project(...p,...r.p,...r.q);if(!best||q.d<best.distance)best={distance:q.d,way:r.way,name:raw.names?.[r.way]||null,point:[q.x,q.z]}};oldEnd.push({legacySegment:i,p,...best})}
  const report={legacyCount:old.length,sourceRoadEdges:roads.length,sourceBoundaryCrossings:crossings.length,nearAlignedCandidates:near.length,near,oldBoundaryEndpoints:oldEnd.sort((a,b)=>a.distance-b.distance),rawCrossings:crossings,scope:'Geometric audit only. Do not create connectors without inspecting alignment and grade; authored road paths may end well inside boundary.'};
  fs.writeFileSync('_audit/legacy-geometry.json',JSON.stringify(legacy));fs.writeFileSync('_audit/seam-audit.json',JSON.stringify(report,null,2));
  console.log('Seam audit',JSON.stringify({legacy:old.length,source:roads.length,crossings:crossings.length,candidates:near.length,nearest:near.slice(0,6),oldEndpoints:oldEnd.length}));
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

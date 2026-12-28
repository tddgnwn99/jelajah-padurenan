'use strict';
// From repository root, with playwright-core available and CHROME_PATH set.
// Optional BASE_URL points to an already published /docs/ directory.
const {chromium}=require('playwright-core');
const assert=require('node:assert/strict'),crypto=require('node:crypto');
const path=require('node:path'),fs=require('node:fs');
const base=process.env.BASE_URL||'http://127.0.0.1:8765/';
const dir=path.resolve('docs');
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.svg':'image/svg+xml','.gz':'application/octet-stream'};
const digest=s=>crypto.createHash('sha256').update(s).digest('hex');
async function main(){
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH,headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 try{
  const c=await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,serviceWorkers:'block'});
  const page=await c.newPage(),errors=[];
  page.setDefaultTimeout(90000);
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,260))});
  await c.addInitScript(()=>localStorage.setItem('padurenan-v6',JSON.stringify({t:3,q:'eco'})));
  await c.route('**/*',async route=>{
   const url=route.request().url();
   if(!url.startsWith(base))return route.abort();
   const f=path.resolve(dir,new URL(url).pathname.slice(new URL(base).pathname.length)||'index.html');
   if(!f.startsWith(dir+path.sep)||!fs.existsSync(f))return route.abort();
   const body=fs.readFileSync(f);
   if(process.env.BASE_URL){
    try{
     const response=await fetch(url),data=Buffer.from(await response.arrayBuffer());
     if(!response.ok||!body.equals(data))throw Error('Live file mismatch '+path.basename(f));
     return await route.fulfill({body:data,contentType:response.headers.get('content-type')||mime[path.extname(f)]})
    }catch(e){errors.push(e.message);console.error(e.message);return route.abort()}
   }
   return route.fulfill({body,contentType:mime[path.extname(f)]})
  });
  await page.goto(base+'?release=1015r1');
  await page.locator('#startGame').click();
  await page.waitForFunction(()=>!onHome&&loadedWorld);
  const check=await page.evaluate(()=>{
   cancelAnimationFrame(loopId);
   const result={roads:JSON.stringify(segments.slice(0,353)),lots:JSON.stringify(lots.slice(0,1515)),
    count:lots.length,edges:Fusion108.network.edges.length,source:Fusion108.fullSupplementCount1011,
    preset:quality6,renderer:!!gl,drop:level(-122,-480)-level(-122,-360),
    bounds:open81(4999,0,.25)&&!open81(5001,0,.25),save:saveKey108('jp105-1')};
   result.interiors=doors15.map(([label,X,Z,r])=>{
    for(let i=0;i<4.8;i+=.16){
     const x=X-i*Math.sin(r),z=Z-i*Math.cos(r);
     if(!Number.isFinite(x+z+floor81(x,z))||!free81(x,z,.27))throw Error('Door blocked '+label)
    }
    return label
   });
   const start={...pos};useVehicle();result.stylo=vehicle?.type;mount8=1;
   for(let i=0;i<170;i++)drive(1/60,1,0);
   result.travel=Math.hypot(pos.x-start.x,pos.z-start.z);park(false);
   result.links=links1012.map(([id,w,end])=>{
    const [x,z]=paths[id].at(-1),dx=end[0]-x,dz=end[1]-z,L=Math.hypot(dx,dz);
    const yaw=Math.atan2(dx,-dz);let clear=true,maxGrade=0;
    for(let i=0;i<L+1;i+=.5){
     const X=x+dx*i/L,Z=z+dz*i/L;
     if(!free81(X,Z,.43))clear=false;
     maxGrade=Math.max(maxGrade,Math.abs(level(Z,X)-level(Z-dz*.5/L,X-dx*.5/L))*2)
    }
    const bike=fleet[0];Object.assign(bike,{x:end[0]-dx*5/L,z:end[1]-dz*5/L,yaw});
    board(bike);mount8=1;for(let i=0;i<135;i++)drive(1/60,1,0);
    const crossed=outside1012(pos.x,pos.z);park(false);
    Object.assign(bike,{x:end[0]+dx*4/L,z:end[1]+dz*4/L,yaw:yaw+Math.PI});
    board(bike);mount8=1;for(let i=0;i<135;i++)drive(1/60,1,0);
    const back=inside1012(pos.x,pos.z);park(false);
    return {id,clear,crossed,back,maxGrade,gap:Fusion108.nearestRoad(...end,6)?.d}
   });
   result.stops=places.filter((p,i)=>{go(i);return Number.isFinite(here5())}).length;
   result.outer=[];
   result.parcels=0;
   for(const k of Object.keys(parcels1013)){
    const rows=Fusion108.parcels1013(k);result.parcels+=rows.length;
    const b=rows[0];
    if(!Fusion108.sourceBuildingCollision(b.cx,b.cz,.1)||!Number.isFinite(roofSource108(b.cx,b.cz)))throw Error('Missing collision or landing '+k)
   }
   for(const [x,z] of [[3210.8,1647],[4348.6,730.85],[-1068,1794]]){
    const arrived=sourceStart108(x,z,false);tickSourceLife108(.02);minimap();
    const bike=!!spawn(0),eye={...pos,y:here5()+1.7,zoom:1},outer=gpu.outer108;
    for(let i=0;i<48;i++){
     const stats=outer.update(eye,0,{range:50,tint:light6().rgb,fog:light6().fog,night:0,sun:0,sunDirection:solar104(),player:pos});
     if(!stats.pendingTiles&&!stats.pendingDetails)break
    }
    draw(eye,false);
    result.outer.push({arrived,bike,tiles:outer.stats.activeTiles,roads:outer.stats.roadVertices,ground:outer.stats.terrainVertices,details:outer.stats.nearBuildings,cells:outer.stats.districtCells,trees:outer.stats.trees1013,pending:outer.stats.pendingDetails,tri:gpu.renderer.info.render.triangles,calls:gpu.renderer.info.render.calls});
    park(false)
   }
   result.pinChecks=[];
   const roof=Fusion108.parcels1013('12:6')[0];
   for(const [x,z] of [[0,0],[63,0],[3211,1647],[roof.cx,roof.cz]]){
    go(0);$('#mini').click();setPin105({x,z});$('#center9').click();
    const btn=$('#teleport109');if(btn.hidden||btn.disabled)throw Error('Missing teleport');
    btn.click();
    result.pinChecks.push(pos.x===x&&pos.z===z&&here5()>=floor81(x,z)-.01&&!mark9&&$('#mapPane9').hidden)
   }
   go(0);fly();move(0,-5);tickFeet81(.03);result.flight=flying&&Number.isFinite(here5());
   go(0);draw({...pos,y:here5()+1.72,zoom:1},false);result.returned=gpu.outer108.stats.activeTiles===0;
   return result
  });
  // SHA-256 of the original V10.7 arrays from commit 7f89d7a, before appending links.
  assert.equal(digest(check.roads),'455002c1b9712cc932e1ebe4e10cc6984c766c0d73e96eaaf7104546995a3d80');
  assert.equal(digest(check.lots),'4f0d114d365c70ab03f60d46d6e808be964c73dabc2547f95d421c4ec12f639a');
  delete check.roads;delete check.lots;console.log(JSON.stringify(check));
  assert.equal(check.interiors.length,5);
  assert(check.flight&&check.returned&&check.renderer&&check.bounds&&check.stops===52);
  assert(check.save==='jp1012-1'&&check.stylo===0&&check.travel>6);
  assert(check.edges===76590&&check.source===51104&&Math.abs(check.drop-5.86)<.15);
  assert(check.links.length===10&&check.links.every(a=>a.crossed&&a.back&&a.clear&&a.maxGrade<.12&&a.gap<.01));
  assert(check.pinChecks.every(Boolean));
  assert(check.parcels===69744);
  assert(check.outer.every(a=>a.arrived&&a.bike&&a.tiles>0&&a.tiles<=9&&a.roads&&a.ground&&a.cells>0&&a.trees&&a.details&&a.pending===0));
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
}
main().then(()=>process.exit(0),e=>{console.error(e);process.exit(1)});

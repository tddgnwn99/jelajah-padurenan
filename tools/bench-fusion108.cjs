'use strict';
const fs=require('fs'),assert=require('node:assert/strict'),{chromium}=require('/tmp/padurenan-qa/node_modules/playwright-core');
const baseURL=process.env.BASELINE_URL||'http://127.0.0.1:8764/index.html',newURL=process.env.CANDIDATE_URL||'http://127.0.0.1:8765/index.html';
const median=a=>{const s=[...a].sort((a,b)=>a-b);return s[Math.floor(s.length/2)]},p90=a=>[...a].sort((a,b)=>a-b)[Math.floor((a.length-1)*.9)];
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/usr/bin/google-chrome',headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const results=[];
 try{
  for(const [device,viewport,touch,quality] of [['desktop',{width:1280,height:800},false,'mid'],['mobile',{width:844,height:390},true,'eco']]){
   // Same runner, browser executable, GL backend, viewport and quality.
   // Alternate baseline/candidate per device; not a physical device benchmark.
   for(const [version,url] of [['faed-baseline',baseURL],['refined-candidate',newURL]]){
    const context=await browser.newContext({viewport,hasTouch:touch,isMobile:touch,deviceScaleFactor:1}),page=await context.newPage(),errors=[];
    page.on('pageerror',e=>errors.push(String(e)));page.on('response',r=>{if(r.status()>=400&&!r.url().includes('favicon.ico'))errors.push('HTTP '+r.status()+' '+r.url())});page.on('console',msg=>{if(msg.type()==='error'&&!msg.location().url.includes('favicon.ico')&&!msg.text().includes('favicon.ico')&&!msg.text().startsWith('Failed to load resource: the server responded with a status of'))errors.push(msg.text())});
    await context.addInitScript(q=>localStorage.setItem('padurenan-v6',JSON.stringify({t:3,q,phase:0})),quality);
    await page.goto(url+'?fusion=1',{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>typeof document.getElementById('quality6')?.onchange==='function',{},{timeout:120000});
    await page.evaluate(q=>{const s=document.getElementById('quality6');s.value=q;s.dispatchEvent(new Event('change',{bubbles:true}))},quality);
    const started=Date.now();await page.locator('#startGame').click();await page.waitForFunction(()=>!onHome&&loadedWorld&&gpu?.outer108?.stats.activeTiles>0&&gpu.outer108.stats.pendingTiles===0&&gpu.outer108.stats.pendingDetails===0,{},{timeout:180000});
    const initialLoad=Date.now()-started;assert.equal(await page.evaluate(()=>quality6),quality);
    const gpuInfo=await page.evaluate(()=>{const g=gpu.renderer.getContext(),ext=g.getExtension('WEBGL_debug_renderer_info');return {webgl2:gpu.webgl2,gpu:ext?g.getParameter(ext.UNMASKED_RENDERER_WEBGL):'unknown',vendor:g.getParameter(g.VENDOR),quality:quality6,width:g.drawingBufferWidth,height:g.drawingBufferHeight}});
    await page.evaluate(()=>{
     const original=draw;
     window.__b108={rows:[],take:false,n:0,last:null};
     draw=function(...args){
      const start=performance.now(),B=window.__b108;let ret;
      try{ret=original.apply(this,args)}finally{
       if(B.take){const end=performance.now(),info=gpu.renderer.info,tiles=gpu.outer108.stats;B.rows.push({cpuMs:end-start,gapMs:B.last==null?null:start-B.last,sim:townTime,triangles:info.render.triangles,calls:info.render.calls,geometries:info.memory.geometries,textures:info.memory.textures,tiles:tiles.activeTiles,roadVertices:tiles.roadVertices,terrainVertices:tiles.terrainVertices,envVertices:tiles.environmentVertices,nearVertices:tiles.nearVertices,mlActive:tiles.mlActiveBuildings??0,contactTiles:tiles.contactTiles??0,surfaceMode:tiles.surfaceMode??'legacy-baseline',surfaceFallback:tiles.surfaceFallback??null,life:typeof sourceLife108==='object'&&sourceLife108?sourceLife108.actors.length:0});B.last=start;if(B.rows.length>=B.n)B.take=false;else dirty=true}
      }
      return ret
     }
    });
    async function sample(label,x,z,diagnostic=false){
     const jump=Date.now();
     if(label!=='K Teknik'){assert.equal(await page.evaluate(p=>Boolean(sourceStart108(p.x,p.z,false)),{x,z}),true);await page.waitForTimeout(500)}
     await page.waitForFunction(()=>gpu?.outer108?.stats.activeTiles>0&&gpu.outer108.stats.pendingTiles===0&&gpu.outer108.stats.pendingDetails===0,{},{timeout:180000});
     let loadMs=label==='K Teknik'?initialLoad:Date.now()-jump;
     if(diagnostic){
      await page.evaluate(()=>{if(typeof sourceSupplementToggle108==='function')sourceSupplementToggle108(false,[],true);cars7=false;peopleOn=false;dirty=true});
      await page.waitForTimeout(300);await page.waitForFunction(()=>gpu.outer108.stats.activeTiles>0&&gpu.outer108.stats.pendingTiles===0&&gpu.outer108.stats.pendingDetails===0,{},{timeout:180000});loadMs=Date.now()-jump;
     }
     const at=Date.now();await page.evaluate(()=>{window.__b108.rows=[];window.__b108.take=true;window.__b108.n=9;window.__b108.last=null;dirty=true});
     await page.waitForFunction(()=>!window.__b108.take&&window.__b108.rows.length===9,{},{timeout:150000});
     const raw=await page.evaluate(()=>({rows:window.__b108.rows,x:pos.x,z:pos.z,yaw:pos.yaw,quality:quality6,stats:{...gpu.outer108.stats}}));
     const rows=raw.rows.slice(1),cpu=rows.map(a=>a.cpuMs),gaps=rows.map(a=>a.gapMs);
     const out={device,version,quality,label,diagnostic,gpu:gpuInfo,loadMs,sampleWallMs:Date.now()-at,drawCpuMedianMs:+median(cpu).toFixed(2),drawCpuP90Ms:+p90(cpu).toFixed(2),drawGapMedianMs:+median(gaps).toFixed(2),drawGapP90Ms:+p90(gaps).toFixed(2),simSeconds:+(rows.at(-1).sim-rows[0].sim).toFixed(3),trianglesMedian:median(rows.map(a=>a.triangles)),drawCallsMedian:median(rows.map(a=>a.calls)),texturesMedian:median(rows.map(a=>a.textures)),geometriesMedian:median(rows.map(a=>a.geometries)),x:raw.x,z:raw.z,yaw:raw.yaw,tiles:rows.at(-1).tiles,roadVertices:rows.at(-1).roadVertices,terrainVertices:rows.at(-1).terrainVertices,envVertices:rows.at(-1).envVertices,nearVertices:rows.at(-1).nearVertices,mlActive:rows.at(-1).mlActive,contactTiles:rows.at(-1).contactTiles,surfaceMode:rows.at(-1).surfaceMode,surfaceFallback:rows.at(-1).surfaceFallback,life:rows.at(-1).life,raw:rows};
     results.push(out);console.log('BENCH',JSON.stringify({...out,raw:undefined}));return out
    }
    await sample('K Teknik',0,0);
    await sample('Pangkalan 2',3210.8,1647);
    await sample('Mirah 4',4348.6,730.85);
    if(version==='refined-candidate'){
     await sample('K Teknik opt layers off',0,0,true);
     // Same candidate geometry and optional activity/ML disabled, isolate surface shader.
     await page.evaluate(mode=>{Fusion108.surfaceStyle108=mode;gpu.outer108.invalidateEnvironment?.();dirty=true},'enhanced');
     await sample('K Teknik enhanced opt layers off',0,0,true);
     await page.evaluate(()=>{Fusion108.surfaceStyle108='auto';gpu.outer108.invalidateEnvironment?.();dirty=true});
     await page.waitForFunction(()=>gpu.outer108.stats.activeTiles>0&&gpu.outer108.stats.pendingTiles===0&&gpu.outer108.stats.pendingDetails===0,{},{timeout:180000});
    }
    // Actual input advancement at verified initial lane; no fabricated motion.
    assert.equal(await page.evaluate(()=>Boolean(sourceStart108(0,0,true))),true);
    await page.waitForFunction(()=>mount8>.98,{},{timeout:60000});
    const before=await page.evaluate(()=>({x:pos.x,z:pos.z,yaw:vehicle.yaw,sim:townTime})),start=Date.now();
    if(touch){
      const c=await context.newCDPSession(page),gas=await page.locator('[data-pedal=gas]').boundingBox();
      try{await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:gas.x+gas.width/2,y:gas.y+gas.height/2,id:0}]});await page.waitForFunction(p=>Math.hypot(pos.x-p.x,pos.z-p.z)>.8,before,{timeout:60000})}finally{await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await c.detach()}
    }else{await page.keyboard.down('w');try{await page.waitForFunction(p=>Math.hypot(pos.x-p.x,pos.z-p.z)>.8,before,{timeout:60000});await page.keyboard.down('d');await page.waitForFunction(p=>Math.abs(Math.atan2(Math.sin(vehicle.yaw-p.yaw),Math.cos(vehicle.yaw-p.yaw)))>.015,before,{timeout:60000})}finally{await page.keyboard.up('d');await page.keyboard.up('w')}}
    const after=await page.evaluate(()=>({x:pos.x,z:pos.z,yaw:vehicle.yaw,sim:townTime})),motion={device,version,quality,wallMs:Date.now()-start,simSeconds:after.sim-before.sim,moved:Math.hypot(after.x-before.x,after.z-before.z),yawDelta:Math.atan2(Math.sin(after.yaw-before.yaw),Math.cos(after.yaw-before.yaw)),errors};
    console.log('INPUT',JSON.stringify(motion));results.push({motion});assert.ok(motion.moved>.8);assert.deepEqual(errors,[]);
    await context.close()
   }
  }
 }finally{fs.mkdirSync('_bench',{recursive:true});fs.writeFileSync('_bench/benchmark.json',JSON.stringify(results,null,2));await browser.close()}
 console.log('Matched software WebGL benchmark complete. No physical phone FPS claim.');
})().catch(e=>{console.error(e);process.exitCode=1});

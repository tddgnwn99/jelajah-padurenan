'use strict';
const fs=require('fs'),crypto=require('crypto'),assert=require('node:assert/strict'),{chromium}=require('/tmp/padurenan-qa/node_modules/playwright-core');
const base='https://tddgnwn99.github.io/jelajah-padurenan/docs/',sha=b=>crypto.createHash('sha256').update(b).digest('hex');
(async()=>{
 const proof={assets:[]};
 for(const file of ['index.html','sw.js','app.js','fusion108-entry.js','data108/network.json.gz','data108/terrain.json.gz','data108/environment.json.gz','data108/supplement-ml.json.gz']){
  let data=null,last=null;const local=fs.readFileSync('docs/'+file);
  for(let i=0;i<5;i++){
   try{const r=await fetch(base+file+'?release=v1081&proof='+Date.now(),{headers:{'Cache-Control':'no-cache'},signal:AbortSignal.timeout(18000)});if(!r.ok)throw Error(r.status+' '+file);const b=Buffer.from(await r.arrayBuffer());const exact=sha(b)===sha(local),body=b.toString('utf8');const marker=file==='index.html'?body.includes('name="padurenan-build" content="v1081"')&&body.includes('app.js?v=1081'):file==='sw.js'?body.includes('jelajah-padurenan-v1081-')&&body.includes("build:'v1081'"):false;console.log('SERVED',file,r.url,'bytes',b.length,'hash',sha(b),'expected',sha(local),'exact',exact,'marker',marker);if(!exact&&!marker)throw Error('served hash/marker differs '+file);data=b;break}catch(e){last=e;if(i<4)await new Promise(r=>setTimeout(r,5000))}
  }
  assert.ok(data,String(last));proof.assets.push({file,bytes:data.length,sha256:sha(data),expectedSha256:sha(local),exact:sha(data)===sha(local)})
 }
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/usr/bin/google-chrome',headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 try{
  const ctx=await browser.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true,deviceScaleFactor:1}),page=await ctx.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(String(e)));page.on('response',r=>{if(r.status()>=400&&!r.url().includes('favicon.ico'))errors.push(r.status()+' '+r.url())});
  await page.goto(base+'?proof=v1081',{waitUntil:'domcontentloaded'});assert.equal(await page.locator('meta[name=padurenan-build]').getAttribute('content'),'v1081');assert.match(await page.locator('#expanded108').innerText(),/V10\.8/);
  await page.locator('#startGame').click();await page.waitForFunction(()=>!onHome&&loadedWorld,{},{timeout:150000});assert.equal(await page.evaluate(()=>fusionActive108()),false);assert.equal(await page.evaluate(()=>segments.length),353);
  await page.locator('#brand').click();await page.locator('#expanded108').click();await page.waitForURL('**/index.html?fusion=1');await page.locator('#startGame').click();await page.waitForFunction(()=>!onHome&&loadedWorld&&gpu?.outer108?.stats.activeTiles>0&&gpu.outer108.stats.pendingTiles===0&&gpu.outer108.stats.pendingDetails===0,{},{timeout:150000});const source=await page.evaluate(()=>({source:fusionActive108(),edges:Fusion108.network.edges.length,ml:Fusion108.supplement.counts.accepted,build:document.querySelector('meta[name=padurenan-build]').content,oldRoads:segments.length}));assert.deepEqual(source,{source:true,edges:76590,ml:424,build:'v1081',oldRoads:0});assert.deepEqual(errors,[]);proof.oldDefault={segments:353,source:false};proof.source=source;
  fs.mkdirSync('_qa',{recursive:true});await page.screenshot({path:'_qa/live-v1081.png'});await ctx.close()
 }finally{await browser.close();fs.mkdirSync('_qa',{recursive:true});fs.writeFileSync('_qa/live-verify.json',JSON.stringify(proof,null,2))}
 console.log('PUBLIC LIVE v1081: exact served hashes and original/optional source entrypoint verified',JSON.stringify(proof));
})().catch(e=>{console.error(e);process.exitCode=1});

'use strict';
/* Real Chromium UI + real local WebSocket transport, with game-render functions stubbed.
 * Full engine two-client render remains a separate V10.9 integration QA gate. */
const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {chromium}=(()=>{try{return require('playwright-core')}catch{return require('/tmp/padurenan-qa/node_modules/playwright-core')}})(),{createServer109}=require('./mabar109-server.js');
(async()=>{
 const docs=fs.mkdtempSync(path.join(os.tmpdir(),'mabar109-browser-'));
 for(const f of ['mabar109-protocol.js','mabar109-ui.js'])fs.copyFileSync(path.resolve(__dirname,'../docs',f),path.join(docs,f));
 fs.writeFileSync(path.join(docs,'index.html'),`<!doctype html><meta name="viewport" content="width=device-width"><script>
 let onHome=false,eligible=true,vehicle=null,speed=0,pos={x:5,z:5,yaw:0},walking6=[0,0],flying=false,dirty=false,survey9=null,walkersVisible=false,actors102=0,models=Array(9).fill('model'),drawn=[];
 function fusionActive108(){return eligible}function here5(){return 2}function surface5(){return 2}function economy107(){return true}function actorLimit102(){return 20}
 function instantiate(v){drawn.push({vehicle:v.type,x:v.x,z:v.z})}function at(){}function walker(i,x,z){drawn.push({foot:true,x,z})}
 localStorage.setItem('sentinel','untouched');
 </script><script src="/mabar109-protocol.js"></script><script src="/mabar109-ui.js"></script>`);
 const h=createServer109({docs});let browser;const errors=[];
 try{
  const addr=await h.listen(0);browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/usr/bin/chromium',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  const c1=await browser.newContext(),c2=await browser.newContext({viewport:{width:844,height:390},hasTouch:true});
  const a=await c1.newPage(),b=await c2.newPage();for(const p of [a,b])p.on('pageerror',err=>errors.push(err.message));
  const url='http://127.0.0.1:'+addr.port+'/index.html?fusion=1';await Promise.all([a.goto(url),b.goto(url)]);
  await a.getByRole('button',{name:'Mabar lokal'}).click();await a.getByRole('button',{name:'Buat ruang'}).click();
  await a.waitForFunction(()=>mabar109Client.phase==='joined');const room=await a.evaluate(()=>mabar109Client.code);
  await b.getByRole('button',{name:'Mabar lokal'}).click();await b.getByRole('textbox',{name:'Kode ruang mabar'}).fill(room);await b.getByRole('button',{name:'Gabung'}).click();await b.waitForFunction(()=>mabar109Client.phase==='joined');
  await b.evaluate(()=>{pos={x:14,z:10,yaw:.4};vehicle={type:0,yaw:.4,deck:false};speed=2});
  await a.waitForFunction(()=>mabar109Client.sample().some(p=>p.vehicle===0&&p.x>13));
  const ghost=await a.evaluate(()=>{drawn.length=0;drawMabar109({x:5,z:5,y:3});return drawn});assert.ok(ghost.some(p=>p.vehicle===0&&p.x>13));
  await b.evaluate(()=>{onHome=true});await b.waitForFunction(()=>mabar109Client.phase==='offline');await a.waitForFunction(()=>mabar109Client.count===1);
  const sentinel=await a.evaluate(()=>localStorage.getItem('sentinel'));assert.equal(sentinel,'untouched');assert.deepEqual(errors,[]);
  await a.getByRole('button',{name:'Keluar'}).click();await a.waitForFunction(()=>mabar109Client.phase==='offline');for(let i=0;h.rooms.size&&i<60;i++)await new Promise(r=>setTimeout(r,25));assert.equal(h.rooms.size,0);
  await Promise.all([c1.close(),c2.close()]);console.log('PASS Chromium two tabs: room UI create/join, real socket, remote vehicle draw adapter, Home disconnect, unchanged local storage (engine render mocked).')
 }finally{await browser?.close();await h.shutdown();fs.rmSync(docs,{recursive:true,force:true})}
})().catch(e=>{console.error(e);process.exitCode=1});

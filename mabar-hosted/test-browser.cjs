'use strict';
// Real browser WSS and TLS proxy in isolated local fixture. No request reaches GitHub Pages;
// its exact HTTPS origin is fulfilled by Playwright with a fixture containing actual UI/protocol.
// Dedicated self-signed cert and disabled PNA checks are test-only; public TLS is a separate gate.
const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),https=require('node:https'),net=require('node:net'),{execFileSync}=require('node:child_process');
const {chromium}=(()=>{try{return require('playwright-core')}catch{return require('/tmp/padurenan-qa/node_modules/playwright-core')}})();
const {createHosted109,ORIGIN}=require('./server.cjs');
(async()=>{
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'mabar109-wss-')),key=path.join(tmp,'key.pem'),cert=path.join(tmp,'cert.pem');
 const backend=createHosted109({secret:require('node:crypto').randomBytes(48).toString('base64url')});
 let proxy,browser;const pipes=new Set(),errors=[];
 try{
  execFileSync('openssl',['req','-x509','-newkey','rsa:2048','-nodes','-days','1','-subj','/CN=localhost','-addext','subjectAltName=IP:127.0.0.1,DNS:localhost','-keyout',key,'-out',cert],{stdio:'ignore'});
  const upstream=await backend.listen(0,'127.0.0.1');
  proxy=https.createServer({key:fs.readFileSync(key),cert:fs.readFileSync(cert)},(_req,res)=>res.writeHead(404).end());
  proxy.on('upgrade',(req,down,head)=>{
   const up=net.createConnection({host:'127.0.0.1',port:upstream.port});pipes.add(up);pipes.add(down);
   for(const [a,b] of [[up,down],[down,up]]){a.on('error',()=>b.destroy());a.on('close',()=>{pipes.delete(a);b.destroy()})}
   up.on('connect',()=>{let h=req.method+' '+req.url+' HTTP/1.1\r\n';for(let i=0;i<req.rawHeaders.length;i+=2)h+=req.rawHeaders[i]+': '+req.rawHeaders[i+1]+'\r\n';up.write(h+'\r\n');if(head.length)up.write(head);down.pipe(up);up.pipe(down)})
  });
  await new Promise((resolve,reject)=>{proxy.once('error',reject);proxy.listen(0,'127.0.0.1',resolve)});
  const wss='wss://127.0.0.1:'+proxy.address().port+'/room109';
  const source=fs.readFileSync(path.resolve(__dirname,'../docs/mabar109-protocol.js'),'utf8'),ui=fs.readFileSync(path.resolve(__dirname,'../docs/mabar109-ui.js'),'utf8');
  const fixture='<!doctype html><html><head><meta name="viewport" content="width=device-width"></head><body><script>'+
   'window.MABAR109_WSS='+JSON.stringify(wss)+';let onHome=false,eligible=true,vehicle=null,speed=0,pos={x:5,z:5,yaw:0},walking6=[0,0],flying=false,dirty=false,survey9=null,walkersVisible=false,actors102=0,models=Array(9).fill("model"),drawn=[];function fusionActive108(){return eligible}function here5(){return 2}function surface5(){return 2}function economy107(){return true}function actorLimit102(){return 20}function instantiate(v){drawn.push(v)}function at(){}function walker(i,x,z){drawn.push({x,z})}localStorage.setItem("fixture","unchanged");</script><script>'+source+'</script><script>'+ui+'</script></body></html>';
  browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH||'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage','--ignore-certificate-errors','--disable-features=BlockInsecurePrivateNetworkRequests,LocalNetworkAccessChecks','--disable-background-timer-throttling','--disable-renderer-backgrounding']});
  const contexts=await Promise.all([browser.newContext({ignoreHTTPSErrors:true}),browser.newContext({ignoreHTTPSErrors:true})]);
  const pages=[];
  for(const c of contexts){
   await c.route('**/*',async route=>{if(route.request().url()===ORIGIN+'/jelajah-padurenan/')return route.fulfill({contentType:'text/html',body:fixture});return route.abort()});
   const p=await c.newPage();pages.push(p);p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});await p.goto(ORIGIN+'/jelajah-padurenan/');
   assert.equal(await p.evaluate(()=>location.origin),ORIGIN);await p.getByRole('button',{name:'Mabar beta'}).waitFor({timeout:15000})
  }
  const [a,b]=pages;
  await a.bringToFront();await a.getByRole('button',{name:'Mabar beta'}).click();await a.getByRole('button',{name:'Buat ruang'}).click();await a.waitForFunction(()=>mabar109Client.phase==='joined');
  const room=await a.evaluate(()=>mabar109Client.code),id=await a.evaluate(()=>mabar109Client.own);
  await b.bringToFront();await b.getByRole('button',{name:'Mabar beta'}).click();await b.getByRole('textbox',{name:'Kode ruang mabar'}).fill(room);await b.getByRole('button',{name:'Gabung'}).click();await b.waitForFunction(()=>mabar109Client.phase==='joined');
  await b.evaluate(()=>{pos={x:15,z:5,yaw:.1};vehicle={type:0,yaw:.1,deck:false};speed=1});
  await a.waitForFunction(()=>mabar109Client.sample().some(p=>p.vehicle===0&&p.x>14));
  const s=[...backend.sockets].find(c=>c.player?.id===id);assert.ok(s);s.ws.terminate();
  await a.bringToFront();await a.getByRole('button',{name:'Sambung ulang'}).click();await a.waitForFunction(()=>mabar109Client.phase==='joined');
  assert.equal(await a.evaluate(()=>mabar109Client.own),id);assert.equal(await a.evaluate(()=>mabar109Client.code),room);
  await a.getByRole('button',{name:'Keluar'}).click();await a.waitForFunction(()=>mabar109Client.phase==='offline');
  await a.getByRole('button',{name:'Buat ruang'}).click();await a.waitForFunction(()=>mabar109Client.phase==='joined');assert.notEqual(await a.evaluate(()=>mabar109Client.code),room);
  await a.evaluate(()=>{onHome=true});await a.waitForFunction(()=>mabar109Client.phase==='offline');
  await b.bringToFront();await b.getByRole('button',{name:'Keluar'}).click();await b.waitForFunction(()=>mabar109Client.phase==='offline');
  for(const p of pages)assert.equal(await p.evaluate(()=>localStorage.getItem('fixture')),'unchanged');
  assert.deepEqual(errors,[]);console.log('PASS real browser HTTPS fixture + local WSS TLS proxy: exact origin, actual UI, create/join, vehicle pose, resume same id, new room, Home/leave, untouched storage. No public TLS/Pages or full engine hosted QA claimed.');
  for(const c of contexts)await c.close();
 }finally{await browser?.close();for(const p of pipes)p.destroy();if(proxy)await new Promise(r=>proxy.close(r));await backend.shutdown();fs.rmSync(tmp,{recursive:true,force:true})}
})().catch(e=>{console.error(e);process.exitCode=1});

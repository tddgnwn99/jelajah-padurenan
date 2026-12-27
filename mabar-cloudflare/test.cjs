'use strict';
const assert=require('node:assert/strict'),{WebSocket}=require('ws'),{spawn}=require('node:child_process'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),net=require('node:net'),crypto=require('node:crypto');
const P=require('../docs/mabar109-protocol.js'),ORIGIN='https://tddgnwn99.github.io',sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function until(fn,label,tries=300){for(let i=0;i<tries;i++){if(await fn())return;await sleep(30)}throw Error('Timeout: '+label)}
(async()=>{
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'padurenan-cf109-')),secret=crypto.randomBytes(48).toString('base64url');
 const n=net.createServer();await new Promise(r=>n.listen(0,'127.0.0.1',r));const port=n.address().port;await new Promise(r=>n.close(r));
 const cli=path.join(__dirname,'node_modules','wrangler','bin','wrangler.js'),child=spawn(process.execPath,[cli,'dev','--local','--ip','127.0.0.1','--port',String(port),'--var','MABAR109_SECRET:'+secret,'--persist-to',tmp],{cwd:__dirname,env:{...process.env,WRANGLER_SEND_METRICS:'false'},stdio:['ignore','pipe','pipe']});
 let output='',a,b,attempts=0;for(const stream of [child.stdout,child.stderr])stream.on('data',d=>{output+=d;if(output.length>20000)output=output.slice(-20000)});
 const url='ws://127.0.0.1:'+port+'/room109',hello={version:P.VERSION,map:P.MAP};
 const createTransport=u=>{attempts++;return new WebSocket(u,{origin:ORIGIN})};
 const pose=x=>({x,z:10,y:0,yaw:.1,speed:1,vehicle:0,deck:false,fly:false});
 const raw=(origin=ORIGIN)=>new Promise((resolve,reject)=>{const s=new WebSocket(url,{origin});s.once('open',()=>resolve(s));s.once('error',reject)});
 function request(s,o){return new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(Error('No reply')),3000),fn=d=>{const m=JSON.parse(d);if(m.type==='snapshot')return;clearTimeout(timer);s.off('message',fn);resolve(m)};s.on('message',fn);s.send(JSON.stringify(o))})}
 try{
  await until(async()=>{try{return (await fetch('http://127.0.0.1:'+port+'/health')).ok}catch{return false}},'local Wrangler ready',1200);
  await assert.rejects(raw('https://example.invalid'));await assert.rejects(raw(ORIGIN+'/jelajah-padurenan'));
  a=P.makeClient({hosted:true,createTransport});b=P.makeClient({hosted:true,createTransport});
  a.connect(url);await until(()=>a.phase==='joined','create');b.connect(url,a.code);await until(()=>b.phase==='joined','join');const room=a.code;
  a.update(pose(10));b.update(pose(15));await until(()=>a.sample().some(p=>p.x===15)&&b.sample().some(p=>p.x===10),'two actual moving peers');
  await sleep(120);assert.equal(a.update(pose(10)),false);assert.equal(b.update(pose(15)),false);
  const stopped={...pose(15),speed:0};assert.equal(b.update(stopped),true);await until(()=>a.sample().some(p=>p.x===15&&p.speed===0),'final stop');
  await sleep(12000);assert.ok(a.sample().some(p=>p.x===15&&p.speed===0),'idle peer persisted beyond old 5s TTL');assert.equal(b.update(stopped),false);
  const c=await raw();const welcome=await request(c,{type:'join',code:room,...hello});assert.equal(welcome.type,'welcome');c.terminate();await sleep(400);
  const bad=await raw();assert.equal((await request(bad,{type:'resume',token:welcome.token+'x',...hello})).type,'error');
  const d=await raw();const resumed=await request(d,{type:'resume',token:welcome.token,...hello});assert.equal(resumed.id,welcome.id);assert.notEqual(resumed.token,welcome.token);
  const replay=await raw();assert.equal((await request(replay,{type:'resume',token:welcome.token,...hello})).type,'error');
  d.close(1000,'leave');await sleep(250);
  a.close();await until(()=>b.sample().length===0,'explicit leave peer removed');b.close();await sleep(250);
  const e=await raw();assert.equal((await request(e,{type:'join',code:room,...hello})).type,'error');
  assert.equal(attempts,2,'unexpected keep-alive/retry');console.log('PASS real local Wrangler SQLite Hibernation WebSockets: exact Origin, create/join, actual snapshots, idle 12s, unchanged suppression, final stop, reconnect signed identity, token tamper/replay, explicit leave/cleanup. Eviction itself not forced.');
 }catch(e){console.error(output);throw e}finally{a?.close();b?.close();child.kill('SIGTERM');await Promise.race([new Promise(r=>child.once('exit',r)),sleep(3000)]);if(child.exitCode===null)child.kill('SIGKILL');fs.rmSync(tmp,{recursive:true,force:true})}
})().catch(e=>{console.error(e);process.exitCode=1});

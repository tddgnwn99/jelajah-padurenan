'use strict';
const assert=require('node:assert/strict'),{WebSocket}=require('ws'),{createHosted109,ORIGIN}=require('./server.cjs'),P=require('../docs/mabar109-protocol.js');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function wait(fn,label){for(let i=0;i<100;i++){let x=fn();if(x)return x;await sleep(50)}throw Error('Timeout '+label)}
const pose=(x=10)=>({x,z:10,y:0,yaw:.1,speed:1,vehicle:0,deck:false,fly:false});
(async()=>{
 const crypto=require('node:crypto'),secret='test-only-'+crypto.randomBytes(32).toString('hex');const h=createHosted109({secret});
 const addr=await h.listen(0,'127.0.0.1'),url='ws://127.0.0.1:'+addr.port+'/room109';
 let a,b;const raws=[];const raw=async(origin=ORIGIN)=>{const s=new WebSocket(url,{origin});raws.push(s);await new Promise((resolve,reject)=>{s.once('open',resolve);s.once('error',reject)});return s};
 function request(s,msg){return new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(Error('No reply')),2000);const fn=d=>{const m=JSON.parse(d);if(m.type==='snapshot')return;clearTimeout(timer);s.off('message',fn);resolve(m)};s.on('message',fn);s.send(JSON.stringify(msg))})}
 const hello={version:P.VERSION,map:P.MAP};
 try{
  await assert.rejects(raw(ORIGIN+'/jelajah-padurenan'));await assert.rejects(raw('https://example.invalid'));await assert.rejects(raw(''));
  const createTransport=u=>new WebSocket(u,{origin:ORIGIN});a=P.makeClient({hosted:true,createTransport});b=P.makeClient({hosted:true,createTransport});
  a.connect(url);await wait(()=>a.phase==='joined','create');b.connect(url,a.code);await wait(()=>b.phase==='joined','join');
  a.update(pose(10));b.update(pose(15));await wait(()=>a.sample().some(p=>p.x===15),'actual peer');const own=a.own,room=a.code;
  const old=[...h.sockets].find(c=>c.player?.id===own);old.ws.terminate();await wait(()=>a.canResume,'disconnect');await wait(()=>b.sample().length===0,'peer gone');
  a.retry();await wait(()=>a.phase==='joined','resume');assert.equal(a.own,own);assert.equal(a.code,room);a.update(pose(12));await wait(()=>b.sample().some(p=>p.x===12),'resumed peer');
  const c=await raw();const welcome=await request(c,{type:'join',code:room,...hello});assert.equal(welcome.type,'welcome');assert.ok(welcome.token);
  c.terminate();await wait(()=>![...h.sockets].some(s=>s.player?.id===welcome.id),'raw disconnected');
  const expiredPayload=Buffer.from(JSON.stringify({...JSON.parse(Buffer.from(welcome.token.split('.')[0],'base64url')),exp:Date.now()-1})).toString('base64url');
  const expiredToken=expiredPayload+'.'+crypto.createHmac('sha256',secret).update(expiredPayload).digest('base64url');
  const expired=await raw();assert.equal((await request(expired,{type:'resume',token:expiredToken,...hello})).type,'error');
  const bad=await raw();assert.equal((await request(bad,{type:'resume',token:welcome.token.slice(0,-1)+(welcome.token.endsWith('A')?'B':'A'),...hello})).type,'error');
  const d=await raw();const resumed=await request(d,{type:'resume',token:welcome.token,...hello});assert.equal(resumed.id,welcome.id);assert.notEqual(resumed.token,welcome.token);
  const replay=await raw();assert.equal((await request(replay,{type:'resume',token:welcome.token,...hello})).type,'error');
  const wrong=await raw();assert.equal((await request(wrong,{type:'create',version:'wrong',map:P.MAP})).type,'error');
  d.close(1000,'leave');await wait(()=>!h.rooms.get(room)?.players.has(welcome.id),'explicit leave');
  a.close();b.close();await wait(()=>!h.rooms.size,'room cleanup');console.log('PASS real local hosted-mode sockets: exact Origin, map version, create/join, poses, disconnect/reconnect same id, expired signed token/tamper/replay rejected, explicit leave, offline cleanup.');
 }finally{a?.close();b?.close();for(const s of raws){s.on('error',()=>{});if(s.readyState!==WebSocket.CLOSED)s.terminate()}await h.shutdown()}
})().catch(e=>{console.error(e);process.exitCode=1});

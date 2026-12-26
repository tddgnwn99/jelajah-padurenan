'use strict';
const assert=require('node:assert/strict'),http=require('node:http');
const {createServer109}=require('../tools/mabar109-server.js');
const protocol=require('../docs/mabar109-protocol.js');
const wait=(ms)=>new Promise(r=>setTimeout(r,ms));
async function until(pred,label,timeout=5000){const start=Date.now();while(Date.now()-start<timeout){if(pred())return true;await wait(25)}throw Error('timeout: '+label)}
function raw(url){
 const s=new WebSocket(url),messages=[];s.addEventListener('message',e=>messages.push(JSON.parse(e.data)));return {s,messages,send:o=>s.send(JSON.stringify(o))}
}
const p=(x=10,z=20,vehicle=-1)=>({x,z,y:2,yaw:.6,speed:3,vehicle,deck:false,fly:false});
(async()=>{
 const h=createServer109(),addr=await h.listen(0),url='ws://127.0.0.1:'+addr.port+'/room109';
 assert.equal(addr.address,'127.0.0.1');
 const eventsA=[],eventsB=[],opts={createTransport:u=>new WebSocket(u)},a=protocol.makeClient({...opts,onChange:e=>eventsA.push(e)}),b=protocol.makeClient({...opts,onChange:e=>eventsB.push(e)}),other=protocol.makeClient(opts);
 try{
  a.connect(url);await until(()=>a.phase==='joined','create A');
  b.connect(url,a.code);await until(()=>b.phase==='joined','join B');
  assert.equal(a.code,b.code);assert.notEqual(a.own,b.own);assert.ok(protocol.codeValid(a.code));
  assert.ok(a.update(p(10,20,-1)));assert.ok(b.update(p(30,40,0)));
  await until(()=>a.sample().some(v=>v.id===b.own&&v.vehicle===0&&v.x===30),'A sees B vehicle');
  await until(()=>b.sample().some(v=>v.id===a.own&&v.x===10),'B sees A foot');
  await wait(110);assert.ok(b.update(p(32,40,0)));
  await until(()=>a.sample().some(v=>v.id===b.own&&v.x>30&&v.x<=32),'interpolation actual socket');
  await until(()=>a.sample().some(v=>v.id===b.own&&Math.abs(v.x-32)<.01),'settled position');
  const cross=protocol.lerpPose({...p(),yaw:Math.PI-.1},{...p(),yaw:-Math.PI+.1},.5);assert.ok(Math.abs(Math.abs(cross.yaw)-Math.PI)<.01);
  assert.equal(a.update(p(Infinity,3)),false);assert.equal(a.update(p(6000,1)),false);
  // Room isolation and rejection of incompatible versions.
  other.connect(url);await until(()=>other.phase==='joined','isolated room C');assert.notEqual(other.code,a.code);assert.equal(other.update(p(15,15,2)),true);await wait(220);assert.equal(other.sample().length,0);assert.equal(a.sample().some(v=>v.id===other.own),false);
  const wrong=raw(url);await until(()=>wrong.s.readyState===1,'wrong open');wrong.send({type:'join',version:'bad',map:protocol.MAP,code:a.code});await until(()=>wrong.messages.some(m=>m.type==='error'&&/Versi/.test(m.message)),'version reject');wrong.s.close();
  const attacker=raw(url);await until(()=>attacker.s.readyState===1,'raw open');attacker.send({type:'join',version:protocol.VERSION,map:protocol.MAP,code:a.code});await until(()=>attacker.messages.some(m=>m.type==='welcome'),'raw join');
  const room=h.rooms.get(a.code),aid=attacker.messages.find(m=>m.type==='welcome').id;
  attacker.send({type:'pose',seq:1,id:a.own,pose:p(100,100)});await until(()=>attacker.messages.some(m=>m.type==='error'&&/State/.test(m.message)),'spoof rejected');assert.equal(room.clients.get(aid).pose,null);
  attacker.send({type:'pose',seq:1,pose:p(200,200,8)});await until(()=>room.clients.get(aid).pose?.x===200,'valid source own pose');
  attacker.send({type:'pose',seq:2,pose:p(4900,0)});await until(()=>attacker.messages.some(m=>m.type==='error'&&/Perpindahan/.test(m.message)),'implausible jump rejected');assert.equal(room.clients.get(aid).seq,1);
  attacker.send({type:'relocate',seq:2,pose:p(450,450,2)});await until(()=>room.clients.get(aid).pose?.x===450,'explicit relocation');
  attacker.send({type:'relocate',seq:3,pose:p(900,900,2)});await until(()=>attacker.messages.some(m=>m.type==='error'&&/Relokasi/.test(m.message)),'relocation rate limited');
  // Rate limit overload closes offending socket, not the room.
  for(let i=4;i<44;i++)attacker.send({type:'pose',seq:i,pose:p(450,450)});
  await until(()=>attacker.s.readyState===3,'spam socket close');
  assert.equal(a.phase,'joined');assert.equal(b.phase,'joined');
  // Browser-origin policy: arbitrary web sites cannot talk to this localhost.
  const status=await new Promise((resolve,reject)=>{const r=http.request({host:'127.0.0.1',port:addr.port,path:'/room109',headers:{Connection:'Upgrade',Upgrade:'websocket','Sec-WebSocket-Version':'13','Sec-WebSocket-Key':'dGhlIHNhbXBsZSBub25jZQ==',Origin:'https://example.com'}},res=>{res.resume();resolve(res.statusCode)});r.on('error',reject);r.end()});
  assert.equal(status,403);
  const bid=b.own;b.close();await until(()=>!a.sample().some(v=>v.id===bid),'disconnect cleanup');assert.equal(b.phase,'offline');
  a.close();other.close();await until(()=>h.rooms.size===0,'empty room cleanup');assert.equal(a.sample().length,0);
  console.log('PASS actual localhost WebSocket: two clients create/join, pose + vehicle, interpolation, room isolation, map/version, owner spoof rejection, bounds/jump/relocation rate, spam disconnect, foreign origin rejection, leave cleanup and offline state.');
 }finally{a.close();b.close();other.close();await h.shutdown()}
})().catch(e=>{console.error(e);process.exitCode=1});

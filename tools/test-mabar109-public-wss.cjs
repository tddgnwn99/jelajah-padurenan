'use strict';
const assert=require('node:assert/strict'),{WebSocket}=require('../mabar-cloudflare/node_modules/ws'),P=require('../docs/mabar109-protocol.js');
const origin='https://tddgnwn99.github.io',endpoint=process.env.AUTHORIZED_MABAR_WSS,u=new URL(endpoint);assert.equal(u.protocol,'wss:');assert.equal(u.pathname,'/room109');assert.ok(u.hostname.endsWith('.workers.dev')&&!u.username&&!u.password&&!u.search&&!u.hash);
const clients=[],wait=ms=>new Promise(r=>setTimeout(r,ms));
async function open(o=origin){
 const ws=new WebSocket(endpoint,{origin:o,handshakeTimeout:15000});clients.push(ws);ws.queue=[];ws.on('message',d=>{try{ws.queue.push(JSON.parse(d.toString()));if(ws.queue.length>300)ws.queue.shift()}catch{}});await new Promise((resolve,reject)=>{ws.once('open',resolve);ws.once('error',reject)});return ws
}
async function until(ws,p,timeout=12000){const end=Date.now()+timeout;while(Date.now()<end){const i=ws.queue.findIndex(p);if(i>=0)return ws.queue.splice(i,1)[0];await wait(30)}throw Error('timed out waiting for WSS event')}
const send=(ws,m)=>ws.send(JSON.stringify(m)),hello={version:P.VERSION,map:P.MAP},pose={x:10,z:20,y:0,yaw:0,speed:1,vehicle:0,deck:false,fly:false};
(async()=>{try{
 let bad=false;try{await open('https://example.invalid')}catch(e){bad=/403/.test(String(e))}assert.ok(bad,'foreign Origin not rejected');
 const a=await open();send(a,{type:'create',...hello});const A=await until(a,m=>m.type==='welcome');assert.ok(P.codeValid(A.code)&&P.idValid(A.id)&&A.token);
 const b=await open();send(b,{type:'join',code:A.code,...hello});const B=await until(b,m=>m.type==='welcome');assert.notEqual(A.id,B.id);assert.equal(A.code,B.code);
 send(a,{type:'pose',seq:1,pose});await until(b,m=>m.type==='snapshot'&&m.players?.some(p=>p.id===A.id&&p.pose?.vehicle===0&&p.pose.x===10));
 send(a,{type:'pose',seq:2,pose:{...pose,x:11,speed:0}});await until(b,m=>m.type==='snapshot'&&m.players?.some(p=>p.id===A.id&&p.pose?.x===11));
 b.queue.length=0;a.terminate();await until(b,m=>m.type==='snapshot'&&!m.players?.some(p=>p.id===A.id));
 const a2=await open();send(a2,{type:'resume',token:A.token,...hello});const A2=await until(a2,m=>m.type==='welcome');assert.equal(A2.id,A.id);assert.equal(A2.code,A.code);assert.notEqual(A2.token,A.token);
 const replay=await open();send(replay,{type:'resume',token:A.token,...hello});await until(replay,m=>m.type==='error');
 send(a2,{type:'pose',seq:1,pose:{...pose,x:12,speed:0}});await until(b,m=>m.type==='snapshot'&&m.players?.some(p=>p.id===A.id&&p.pose?.x===12));
 b.queue.length=0;send(a2,{type:'leave'});await until(b,m=>m.type==='snapshot'&&!m.players?.some(p=>p.id===A.id));send(b,{type:'leave'});await wait(300);
 console.log('PASS actual authorized public WSS: foreign Origin rejected, same map, 2 clients, pose/stop, signed rotating resume and replay reject, leave; no token logged');
}finally{for(const ws of clients)if(ws.readyState!==WebSocket.CLOSED)ws.terminate()}})().catch(e=>{console.error(String(e));process.exitCode=1});

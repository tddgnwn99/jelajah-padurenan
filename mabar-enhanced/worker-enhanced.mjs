import {DurableObject} from 'cloudflare:workers';
import protocol from './mabar109-protocol.js';
const {ENHANCED_VERSION:VERSION,MAX,pose,enhancedCodeValid:codeValid,mapTokenValid}=protocol;
const mapFrom=env=>mapTokenValid(env?.MABAR1010_MAP)?env.MABAR1010_MAP:null;
const ORIGIN='https://tddgnwn99.github.io',CAP={rooms:32,peers:8,sockets:64,grace:30000,token:600000};
const alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',enc=new TextEncoder(),dec=new TextDecoder();
const hex=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)),v=>v.toString(16).padStart(2,'0')).join('');
const b64=b=>btoa(String.fromCharCode(...b)).replaceAll('+','-').replaceAll('/','_').replaceAll('=','');
const un64=s=>Uint8Array.from(atob(s.replaceAll('-','+').replaceAll('_','/').padEnd(Math.ceil(s.length/4)*4,'=')),c=>c.charCodeAt(0));
const response=(text,status=200)=>new Response(text,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
const allowed=r=>r.method==='GET'&&new URL(r.url).pathname==='/room1010'&&!new URL(r.url).search&&r.headers.get('Origin')===ORIGIN&&r.headers.get('Upgrade')?.toLowerCase()==='websocket';
export default {fetch(request,env){
 const u=new URL(request.url);
 const map=mapFrom(env);
 if(request.method==='GET'&&u.pathname==='/health'&&!u.search)return map?response(JSON.stringify({ok:true,version:VERSION,map})):response('Map contract unavailable',503);
 if(!allowed(request))return response('Forbidden',403);
 if(!map)return response('Map contract unavailable',503);
 return env.ROOMS1010.get(env.ROOMS1010.idFromName('padurenan-enhanced-'+map)).fetch(request)
}};
export class EnhancedRoomCoordinator extends DurableObject{
 constructor(ctx,env){super(ctx,env);this.ctx=ctx;this.env=env;this.map=mapFrom(env);this.admission={credit:40,at:Date.now()};this.key=null}
 async getKey(){if(typeof this.env.MABAR1010_SECRET!=='string'||enc.encode(this.env.MABAR1010_SECRET).length<32)throw Error('Secret required');return this.key??=await crypto.subtle.importKey('raw',enc.encode(this.env.MABAR1010_SECRET),{name:'HMAC',hash:'SHA-256'},false,['sign','verify'])}
 async token(a){const raw=b64(enc.encode(JSON.stringify({room:a.room,id:a.id,jti:a.jti,version:VERSION,map:this.map,exp:Date.now()+CAP.token})));return raw+'.'+b64(new Uint8Array(await crypto.subtle.sign('HMAC',await this.getKey(),enc.encode(raw))))}
 async verify(s){if(typeof s!=='string'||s.length>512||!/^[-\w]+\.[-\w]+$/.test(s))return null;try{const [raw,sig]=s.split('.');if(!await crypto.subtle.verify('HMAC',await this.getKey(),un64(sig),enc.encode(raw)))return null;const t=JSON.parse(dec.decode(un64(raw)));return t.version===VERSION&&t.map===this.map&&codeValid(t.room)&&/^[a-f0-9]{16}$/.test(t.id)&&/^[a-f0-9]{24}$/.test(t.jti)&&Number.isSafeInteger(t.exp)&&t.exp>Date.now()&&t.exp<=Date.now()+CAP.token?t:null}catch{return null}}
 live(){return this.ctx.getWebSockets().filter(ws=>ws.readyState===1).map(ws=>({ws,a:ws.deserializeAttachment()})).filter(x=>x.a&&!x.a.closed)}
 send(ws,m){try{if(Number(ws.bufferedAmount)>65536){ws.close(1008,'slow receiver');return}ws.send(JSON.stringify(m))}catch{try{ws.close(1011,'send failed')}catch{}}}
 snapshot(room){const users=this.live().filter(x=>x.a.room===room);const players=users.filter(x=>x.a.pose).map(x=>({id:x.a.id,seq:x.a.seq,pose:x.a.pose,relocate:x.a.relocate}));for(const x of users)this.send(x.ws,{type:'snapshot',players});for(const {ws,a} of users)if(a.relocate){a.relocate=false;ws.serializeAttachment(a)}}
 reject(ws,a,message){this.send(ws,{type:'error',message});a.closed=true;ws.serializeAttachment(a);ws.close(1008,'rejected');if(a.room)this.snapshot(a.room)}
 async reservations(){const entries=await this.ctx.storage.list({prefix:'r:'});const t=Date.now(),expired=[];for(const [k,a] of entries)if(a.until<=t){entries.delete(k);expired.push(k)}if(expired.length)await this.ctx.storage.delete(expired);return entries}
 prune(){const t=Date.now();for(const {ws,a} of this.live())if(!a.id&&t-a.born>15000){a.closed=true;ws.serializeAttachment(a);ws.close(1008,'handshake timeout')}}
 async fetch(req){
  if(!allowed(req))return response('Forbidden',403);
  if(!this.map)return response('Map contract unavailable',503);
  try{await this.getKey()}catch{return response('Unavailable',503)}
  this.prune();const t=Date.now(),r=this.admission;r.credit=Math.min(40,r.credit+(t-r.at)*.005);r.at=t;
  if(this.live().length>=CAP.sockets||r.credit<1)return response('Capacity',503);
  r.credit--;const pair=new WebSocketPair(),[client,server]=Object.values(pair);
  this.ctx.acceptWebSocket(server);server.serializeAttachment({born:t,rateAt:t,credit:15,strikes:0,closed:false});
  return new Response(null,{status:101,webSocket:client})
 }
 async admit(ws,a,m){
  if(m.version!==VERSION||m.map!==this.map)return this.reject(ws,a,'Token peta berbeda. Pilih ruang legacy atau versi yang sama.');
  const keys=m.type==='resume'?['type','token','version','map']:['type','code','version','map'];
  if(Object.keys(m).some(k=>!keys.includes(k)))return this.reject(ws,a,'Handshake tidak valid');
  const reservations=await this.reservations(),live=this.live(),rooms=new Set([...live.map(x=>x.a.room),...Array.from(reservations.values(),x=>x.room)].filter(Boolean));
  let room,id;
  if(m.type==='resume'){
   const t=await this.verify(m.token),old=t&&reservations.get('r:'+t.id);
   if(!old||old.room!==t.room||old.jti!==t.jti||old.map!==this.map||old.version!==VERSION||live.some(x=>x.a.id===t.id))return this.reject(ws,a,'Sesi berakhir. Gabung atau buat ruang baru.');
   room=t.room;id=t.id;await this.ctx.storage.delete('r:'+id)
  }else if(m.type==='create'||m.type==='join'){
   if(m.type==='create'){
    if(rooms.size>=CAP.rooms)return this.reject(ws,a,'Ruang penuh');
    do{room='E-'+Array.from({length:6},()=>alphabet[crypto.getRandomValues(new Uint8Array(1))[0]%32]).join('')}while(rooms.has(room))
   }else{room=m.code;if(!codeValid(room)||!rooms.has(room))return this.reject(ws,a,'Ruang tidak ditemukan')}
   const count=live.filter(x=>x.a.room===room).length+Array.from(reservations.values()).filter(x=>x.room===room).length;
   if(count>=CAP.peers)return this.reject(ws,a,'Ruang maksimal 8 pemain');id=hex(8)
  }else return this.reject(ws,a,'Permintaan bergabung tidak valid');
  Object.assign(a,{room,id,version:VERSION,map:this.map,jti:hex(12),seq:0,pose:null,poseAt:0,relocateAt:0,tokenAt:Date.now(),lastBroadcast:0});
  const token=await this.token(a);ws.serializeAttachment(a);this.send(ws,{type:'welcome',version:VERSION,map:this.map,id,code:room,token});this.snapshot(room)
 }
 async webSocketMessage(ws,message){
  const a=ws.deserializeAttachment();if(!a||a.closed)return;
  const t=Date.now();a.credit=Math.min(15,a.credit+(t-a.rateAt)*.023);a.rateAt=t;
  if(a.credit<1){a.strikes++;ws.serializeAttachment(a);if(a.strikes>4)this.reject(ws,a,'Rate limit');return}a.credit--;
  if(typeof message!=='string'||enc.encode(message).length>MAX)return this.reject(ws,a,'Pesan tidak valid');
  let m;try{m=JSON.parse(message)}catch{return this.reject(ws,a,'JSON tidak valid')}
  if(!m||typeof m!=='object'||Array.isArray(m))return this.reject(ws,a,'Pesan tidak valid');
  ws.serializeAttachment(a);
  if(!a.id){return this.ctx.blockConcurrencyWhile(async()=>{const current=ws.deserializeAttachment();if(current&&!current.id&&!current.closed)await this.admit(ws,current,m)})}
  if(m.type==='leave'){a.closed=true;ws.serializeAttachment(a);ws.close(1000,'leave');this.snapshot(a.room);return}
  if(!['pose','relocate'].includes(m.type)||Object.keys(m).some(k=>!['type','seq','pose'].includes(k))||!Number.isSafeInteger(m.seq)||m.seq<=a.seq||m.seq>1e9)return this.reject(ws,a,'State tidak valid');
  const p=pose(m.pose);if(!p)return this.reject(ws,a,'Pose di luar batas');
  if(m.type==='relocate'&&t-a.relocateAt<2000)return this.reject(ws,a,'Relokasi terlalu cepat');
  if(a.pose&&m.type!=='relocate'&&Math.hypot(p.x-a.pose.x,p.z-a.pose.z)>12+Math.min(3,(t-a.poseAt)/1000)*60)return this.reject(ws,a,'Perpindahan tidak valid');
  Object.assign(a,{seq:m.seq,pose:p,poseAt:t,relocate:m.type==='relocate'});if(a.relocate)a.relocateAt=t;
  ws.serializeAttachment(a);
  // Client already limits sends to 10 Hz; each accepted update yields a snapshot, no timer.
  this.snapshot(a.room);
  if(t-a.tokenAt>CAP.token/2){const current=ws.deserializeAttachment();current.tokenAt=t;ws.serializeAttachment(current);this.send(ws,{type:'session',token:await this.token(current)})}
 }
 async webSocketClose(ws,code,reason){
  const a=ws.deserializeAttachment();if(!a?.id||a.closed)return;
  a.closed=true;try{ws.serializeAttachment(a)}catch{}
  if(code!==1000||reason!=='leave'){
   // Only membership changes hit SQLite; one bounded 30s reconnect reservation.
   await this.ctx.blockConcurrencyWhile(async()=>{const r=await this.reservations();if(r.size<CAP.sockets)await this.ctx.storage.put('r:'+a.id,{room:a.room,id:a.id,jti:a.jti,version:VERSION,map:this.map,until:Date.now()+CAP.grace})})
  }
  this.snapshot(a.room)
 }
 async webSocketError(ws){try{ws.close(1011,'connection error')}catch{}}
}

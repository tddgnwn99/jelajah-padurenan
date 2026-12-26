'use strict';
/* V10.9 localhost-only room prototype. No persistent state, account or identity beyond a room-scoped random id. */
(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 else root.PadurenanRoom109=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
 const VERSION='v109-room-1',MAP='padurenan-v108-geo-20261226',MAX=4096;
 const TYPES=new Set([-1,0,1,2,3,4,5,6,7,8]);
 const finite=n=>typeof n==='number'&&Number.isFinite(n);
 const normalize=a=>Math.atan2(Math.sin(a),Math.cos(a));
 const codeValid=c=>typeof c==='string'&&/^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{6}$/.test(c);
 const idValid=id=>typeof id==='string'&&/^[0-9a-f]{16}$/.test(id);
 function pose(p){
  if(!p||typeof p!=='object'||Array.isArray(p)||![p.x,p.z,p.y,p.yaw,p.speed].every(finite)||Math.hypot(p.x,p.z)>5001||p.y<-120||p.y>5000||Math.abs(p.yaw)>1e7||Math.abs(p.speed)>60||!TYPES.has(p.vehicle)||typeof p.deck!=='boolean'||typeof p.fly!=='boolean')return null;
  return {x:p.x,z:p.z,y:p.y,yaw:normalize(p.yaw),speed:p.speed,vehicle:p.vehicle,deck:p.deck,fly:p.fly};
 }
 function lerpPose(a,b,t){
  if(!a||!b||a.vehicle!==b.vehicle||a.deck!==b.deck||a.fly!==b.fly||Math.hypot(a.x-b.x,a.z-b.z)>45)return b||a;
  t=Math.max(0,Math.min(1,t));
  return {...b,x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t,y:a.y+(b.y-a.y)*t,yaw:normalize(a.yaw+normalize(b.yaw-a.yaw)*t),speed:a.speed+(b.speed-a.speed)*t};
 }
 /* Transport adapter contract: createTransport(url) returns WebSocket-compatible instance. */
 function makeClient({createTransport,now=()=>Date.now(),onChange=()=>{},delay=100}={}){
  let socket=null,own=null,code=null,phase='offline',error='',seq=0,lastSend=-Infinity,lastPose=null,generation=0;
  const peers=new Map();
  const changed=()=>onChange({phase,code,own,error,count:peers.size+(own?1:0)});
  const close=()=>{generation++;const old=socket;socket=null;try{old?.close(1000,'leave')}catch{};own=code=null;peers.clear();phase='offline';seq=0;lastSend=-Infinity;lastPose=null;changed()};
  function send(o){if(socket?.readyState!==1)return false;socket.send(JSON.stringify(o));return true}
  function connect(url,requested=null){
   if(requested!==null&&!codeValid(requested))throw Error('Kode ruang tidak valid');
   close();error='';phase='connecting';changed();
   const gen=generation;const s=socket=createTransport(url);
   s.addEventListener('open',()=>{if(gen!==generation)return;send({type:requested?'join':'create',code:requested,version:VERSION,map:MAP})});
   s.addEventListener('message',e=>{
    if(gen!==generation||typeof e.data!=='string'||e.data.length>32768)return;
    let m;try{m=JSON.parse(e.data)}catch{return}
    if(m.type==='welcome'&&codeValid(m.code)&&idValid(m.id)&&m.version===VERSION&&m.map===MAP){phase='joined';code=m.code;own=m.id;changed();return}
    if(m.type==='error'){error=String(m.message||'Sambungan ditolak').slice(0,120);changed();return}
    if(m.type==='leave'&&idValid(m.id)){peers.delete(m.id);changed();return}
    if(m.type==='snapshot'&&Array.isArray(m.players)&&m.players.length<=8&&phase==='joined'){
     const alive=new Set(),at=now();
     for(const v of m.players){if(!idValid(v.id)||v.id===own||!Number.isSafeInteger(v.seq))continue;alive.add(v.id);
      const b=pose(v.pose);if(!b)continue;
      const prev=peers.get(v.id);if(prev&&v.seq<=prev.seq){prev.tSeen=at;continue;}
      const snap=!prev||v.relocate||Math.hypot(b.x-prev.b.x,b.z-prev.b.z)>45;
      const a=snap?b:lerpPose(prev.a,prev.b,(at-prev.at)/delay);
      peers.set(v.id,{a,b,at,seq:v.seq,tSeen:at});
     }
     for(const id of peers.keys())if(!alive.has(id))peers.delete(id);
     changed();
    }
   });
   s.addEventListener('close',()=>{if(gen!==generation)return;const prev=error;close();error=prev||'Terputus. Mode tunggal tetap aktif.';changed()});
   s.addEventListener('error',()=>{if(gen!==generation)return;error='Server lokal tidak tersedia.';changed()});
  }
  function update(input){
   if(phase!=='joined')return false;
   const p=pose(input);const t=now();if(!p||t-lastSend<95)return false;
   const relocate=!!lastPose&&Math.hypot(p.x-lastPose.x,p.z-lastPose.z)>45;
   if(!send({type:relocate?'relocate':'pose',seq:++seq,pose:p}))return false;
   lastSend=t;lastPose=p;return true;
  }
  function sample(t=now()){
   const out=[];
   for(const[id,v]of peers){if(t-v.tSeen>5000)continue;out.push({id,...lerpPose(v.a,v.b,(t-v.at)/delay)})}
   return out;
  }
  return {connect,close,update,sample,get phase(){return phase},get code(){return code},get own(){return own},get count(){return peers.size+(own?1:0)}};
 }
 return {VERSION,MAP,MAX,pose,lerpPose,codeValid,idValid,makeClient};
});
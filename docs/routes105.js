'use strict';
// Split road centre lines only where they meet at grade. Keep the two bridge levels separate.
let network105, route105=[], routeAt105=-10, routeFrom105=[], voice105=false, lastCue105='', routeType105;
function roads105(){
 const lines=segments.map(([x,z,X,Z,w,deck])=>({x,z,u:X-x,v:Z-z,w,deck,t:[0,1]}));
 for(let i=0;i<lines.length;i++){
  const a=lines[i];
  for(let b of lines.slice(i+1)){
   const den=a.u*b.v-a.v*b.u;
   if(Math.abs(den)<1e-6)continue;
   const x=b.x-a.x,z=b.z-a.z,s=(x*b.v-z*b.u)/den,t=(x*a.v-z*a.u)/den;
   if(Math.min(s,t)<0||Math.max(s,t)>1)continue;
   if(!!a.deck!==!!b.deck&&deckHeight(a.z+a.v*s)>.2)continue;
   a.t.push(s);b.t.push(t)
  }
 }
 const nodes=[],keys=new Map(),edges=[];
 function id(x,z){
  const key=Math.round(x*100)+'/'+Math.round(z*100);
  if(!keys.has(key)){keys.set(key,nodes.length);nodes.push({x,z,links:[]})}
  return keys.get(key)
 }
 for(const a of lines){
  let prev;
  for(let t of a.t.sort((a,b)=>a-b)){
   const i=id(a.x+a.u*t,a.z+a.v*t);
   if(prev!==undefined&&prev!==i){
    const n=nodes[i],m=nodes[prev],d=Math.hypot(n.x-m.x,n.z-m.z);
    n.links.push([prev,d,a.w]);m.links.push([i,d,a.w]);
    edges.push({a:prev,b:i,x:m.x,z:m.z,u:n.x-m.x,v:n.z-m.z,d,w:a.w,deck:a.deck})
   }
   prev=i
  }
 }
 return {nodes,edges}
}
function routeTo105(start,dest,type){
 if(reborn1012&&inside1012(start.x,start.z)!==inside1012(dest.x,dest.z))return [];
 if(fusionActive108()||outside1012(start.x,start.z)){const r=type==null?.16:isBike9(type)?.45:type===5?1.28:1.06;return Fusion108.route(start.x,start.z,dest.x,dest.z,r)}
 if(!segments.length)return [];
 const {nodes,edges}=network105??=roads105();
 const width=type==null?.16:isBike9(type)?.45:type===5?1.28:1.06;
 function onto(p){
  let best=Infinity,ans;
  for(const e of edges){
   if(e.w<width)continue;
   const t=clamp(((p.x-e.x)*e.u+(p.z-e.z)*e.v)/(e.d*e.d),0,1),x=e.x+e.u*t,z=e.z+e.v*t;
   if(p.deck!=null&&Boolean(p.deck)!==Boolean(e.deck)&&z< -228&&z> -255&&x> -55&&x<0)continue;
   const d=Math.hypot(p.x-x,p.z-z);
   if(d<best){best=d;ans={e,t,x,z,d}}
  }
  return ans
 }
 const a=onto(start),b=onto(dest);
 if(!a||!b)return [];
 const out=[[start.x,start.z]],push=({x,z})=>{if(apart(out.at(-1),[x,z])>.06)out.push([x,z])};
 push(a);
 if(a.e!==b.e){
  const dist=new Float64Array(nodes.length).fill(Infinity),parent=new Int32Array(nodes.length).fill(-1),open=new Set();
  dist[a.e.a]=a.t*a.e.d;dist[a.e.b]=(1-a.t)*a.e.d;open.add(a.e.a);open.add(a.e.b);
  while(open.size){
   let i;for(const k of open)if(i===undefined||dist[k]<dist[i])i=k;
   open.delete(i);
   for(const [k,d,w] of nodes[i].links)if(w>=width&&dist[k]>dist[i]+d){
    parent[k]=i;dist[k]=dist[i]+d;open.add(k)
   }
  }
  let i=dist[b.e.a]+b.t*b.e.d<dist[b.e.b]+(1-b.t)*b.e.d?b.e.a:b.e.b;
  if(!isFinite(dist[i]))return [];
  const stack=[];for(;i!==-1;i=parent[i])stack.push(nodes[i]);
  stack.reverse().forEach(push)
 }
 push(b);return out
}
function setPin105(p){
 if(pilot){pilot=false;speed=0}
 mark9=p;routeAt105=-10;route105=[];navPath=[];lastCue105='';dirty=true;
 if(p)refresh105()
}
function refresh105(){
 const type=vehicle?.type,point=[pos.x,pos.z];
 if(!mark9||!fusionActive108()&&!segments.length||routeAt105>=0&&type===routeType105&&(townTime-routeAt105<(wide1012()?1.8:.6)||apart(point,routeFrom105)<(fusionActive108()?8:1.4)))return;
 routeType105=type;routeAt105=townTime;routeFrom105=point;
 route105=routeTo105(pos,mark9,type)
}
function drawGPS105(g,width){
 if(!mark9)return;
 refresh105();
 if(route105.length<2)return;
 g.save();g.lineWidth=width;g.lineJoin='round';g.strokeStyle='#146cad';g.beginPath();g.moveTo(pos.x,pos.z);
 for(let i=1;i<route105.length;i++)g.lineTo(...route105[i]);
 g.stroke();g.restore()
}
function guidance105(){
 refresh105();
 const path=route105,goal=[mark9.x,mark9.z],d=apart([pos.x,pos.z],goal);
 if(available105()&&step105()&&Math.hypot(places[step105()[0]][2]-mark9.x,places[step105()[0]][3]-mark9.z)<1)return 'Tiba di tugas';
 if(d<6)return 'Tiba di pin';
 if(!path.length)return 'Jalur terputus · '+Math.round(d)+' m lurus';
 let total=0,turn='',m=0;
 for(let i=1;i<path.length;i++){
  const a=path[i-1],b=path[i],c=path[i+1];total+=apart(a,b);
  if(!turn&&c&&total>3){
   const q=deltaAngle(Math.atan2(c[0]-b[0],b[1]-c[1])-Math.atan2(b[0]-a[0],a[1]-b[1]));
   if(abs(q)>.57){turn=q>0?'Kanan':'Kiri';m=Math.round(total)}
  }
 }
 const end=apart(path.at(-1),goal),text=total<6?'Jalan kaki':turn&&m<85?turn+' '+m+' m':'Lurus';
 const cue=turn&&m<32?turn:'';
 if(voice105&&cue&&cue!==lastCue105&&window.speechSynthesis&&!speechSynthesis.speaking){
  const msg=new SpeechSynthesisUtterance('Dalam '+m+' meter belok '+turn);msg.lang='id-ID';speechSynthesis.speak(msg)
 }
 lastCue105=cue;
 return text+' · '+Math.round(total+end)+' m · '+Math.max(1,Math.ceil((total/(vehicle?6:2.64)+end/2.64)/60))+' mnt'
}
// Reject auto-steering on untested shortcuts and where a vehicle would clip a building.
function safePilot105(path,type){
 if(path.length<2||apart(path.at(-1),[mark9.x,mark9.z])>38)return false;
 for(let i=1;i<path.length;i++){
  let a=path[i-1],b=path[i],n=Math.ceil(apart(a,b)/.6),r=Math.atan2(b[0]-a[0],a[1]-b[1]);
  for(let j=1;j<=n;j++){
   const x=mix(a[0],b[0],j/n),z=mix(a[1],b[1],j/n);
   if(!fitsVehicle9(type,x,z,r)||i===1&&!usableRoad(x,z,isBike9(type)?.38:.86))return false
  }
 }
 return true
}

'use strict';
// World state runs independently of the main and mirror cameras.
const prefs103={traffic:1,people:1,events:1,weekend:0,animals:1,engines:70};
const rain103=()=>weather9===3||weather9===4;
function tier103(){
 if(!gl)return 0;
 if(quality6==='mid'&&fusionActive108()&&adaptive1011.step>=2)return 0;
 return quality6==='auto'?(budget6<450000?0:budget6>900000?2:1):({eco:0,low:0,mid:1,high:2,ultra:3}[quality6]??1)
}
function hash103(n){let k=Math.imul(n^0x9e3779b9,0x27d4eb2d);k=Math.imul(k^(k>>>16),0x85ebca6b);return ((k^(k>>>13))>>>0)/4294967296}
const roads103=[],bySample103=new Map(),nodes103=new Map();
const local103=[],drawCars103=[],grid103=new Map(),buckets103=[];
const forward103=v=>v.dir===1?v.length-v.s:v.s;
function link103(v,r){v.road=r;v.sample=r.sample;v.length=r.len;v.width=r.w;v.points=r.points;v.lane=r.w;v.cruise=r.speed*v.factor}
for(const [uid,v] of traffic7.entries()){
 let r=bySample103.get(v.sample);
 if(!r){
  r={id:roads103.length,len:v.length,w:v.width,speed:v.cruise,points:v.points,sample:v.sample,nodes:[]};
  roads103.push(r);bySample103.set(r.sample,r);
  let s=0;
  for(const [i,a] of r.points.entries()){
   if(i)s+=apart(r.points[i-1],a);
   const key=a[0]+','+a[1];
   if(!nodes103.has(key))nodes103.set(key,[]);
   let node={r,s,arms:nodes103.get(key)};node.arms.push(node);r.nodes.push(node)
  }
 }
 const bike=isBike9(v.type),style=Math.floor(hash103(uid+11)*3);
 const job=v.type===3?'angkot':v.type===5?'cargo':bike&&uid%4===0?'courier':bike&&uid%4===1?'ojek':v.type===4&&uid%3===1?'shop':'';
 Object.assign(v,{uid,job,style,bike,half:spec101[v.type===9?1:v.type][5],factor:[.88,1.13,.76][style]+hash103(uid)*.09,
  gap:[1.3,.92,1.68][style],priority:hash103(uid+400),laneGoal:v.lane,goal:v.cruise,next:0,last:0,trip:0,
  brake:false,odometer:0,tilt:0,bank:0,handle:0,signal102:0,stop103:0,cool:9+hash103(uid+2)*30,stall:0,turnBack:0});
 link103(v,r)
}
for(const r of roads103)r.cross=r.nodes.filter(n=>n.arms.length>1);
function nextRoad103(v){
 const node=v.road.nodes[v.dir>0?v.road.nodes.length-1:0];
 const choices=[];
 for(const {r,s} of node.arms){
  if(r===v.road||!v.bike&&r.w<1.5||v.bike&&r.w>1.5&&v.width<1.5)continue;
  if(s>6)choices.push([r,s,-1]);if(s<r.len-6)choices.push([r,s,1])
 }
 if(!choices.length||v.type===3)return null;
 return choices[Math.floor(hash103(v.uid*91+v.trip)*choices.length)]
}
function arrive103(v){
 const next=nextRoad103(v);
 v.trip++;v.served=false;v.next=0;
 if(next){
  v.join={x:v.x,z:v.z,yaw:v.yaw,n:0};
  link103(v,next[0]);v.dir=next[2];v.s=next[1];v.v=Math.min(v.v,v.bike?2.35:3.7)
 }else{
  // Turn around inside the approach instead of wrapping to the other end.
  v.turnBack=v.bike?1.55:2.65;v.startTurn=v.turnBack;v.lane=v.width;v.v=0
 }
}
function put103(obj){
 const key=Math.floor(obj.x/14)*4096+Math.floor(obj.z/14);
 let list=grid103.get(key);
 if(!list){list=buckets103.pop()||[];grid103.set(key,list)}
 list.push(obj)
}
function neighbors103(v,fn){
 const i=Math.floor(v.x/14),j=Math.floor(v.z/14);
 for(let a=i-1;a<=i+1;a++)for(let b=j-1;b<=j+1;b++){
  const group=grid103.get(a*4096+b);if(group)for(const o of group)if(o!==v)fn(o)
 }
}
const player103={player:true};
const nearCar103=(v,x,z)=>Math.max(abs(v.x-x),abs(v.z-z));
function plan103(v){
 const alley=v.width<1,fx=sin(v.yaw),fz=-cos(v.yaw),end=forward103(v),horizon=clamp(3+v.v*1.2,4,13);
 let lane=v.width,wanted=v.cruise*(rain103()?weather9===4?.64:.81:1),signal=0;
 const p=v.sample(clamp(v.s+v.dir*horizon,0,v.length),-v.dir*v.width);
 const curve=deltaAngle(Math.atan2(p[0]-v.x,v.z-p[1])-v.yaw);
 if(abs(curve)>.23){signal=Math.sign(curve);wanted*=clamp(1-abs(curve)*.68,.38,.83)}
 if(end<9){wanted=Math.min(wanted,1.12+end*.51);signal=signal||1}
 if(v.join)wanted=Math.min(wanted,2.6);
 for(const {s} of v.road.cross){const gap=(s-v.s)*v.dir;if(gap>0&&gap<10)wanted=Math.min(wanted,(alley?1.53:2.64)+gap*.34)}
 for(const [x,z,w] of humps102){
  const a=x-v.x,b=z-v.z,gap=a*fx+b*fz;
  if(gap> -1.3&&gap<8&&abs(b*fx-a*fz)<w+.1)wanted=Math.min(wanted,1.36+Math.max(0,gap-1)*.41)
 }
 let wait=false,obstacle=false,pass=false,oncoming=false;
 neighbors103(v,o=>{
  const dx=o.x-v.x,dz=o.z-v.z,x=dx*fx+dz*fz,k=dz*fx-dx*fz,d=abs(k);
  if(x< -3||x>15||d>12)return;
  const width=(v.bike?.36:.93)+(o.foot?.29:o.bike?.36:1)+.18;
  if(o.park||o.player||o.foot){
   if(x< -1.8||x>11||d>width+.4)return;
   const horn=o.player&&townTime<hornUntil9;
   if(x>0&&d<width+.07){
    const room=alley?Math.max(1.22,v.width+.34):v.width+1.13;
    const aim=v.lane+(k>=0?1:-1)*(width+.15-d);
    if((o.park||o.player&&x<7||o.foot&&v.stall>.6)&&Math.abs(aim)<room+.15){
     lane=clamp(aim,-room,room);obstacle=true;wanted=Math.min(wanted,alley?1.67:3.1)
    }
    if(d<width-.045)wanted=Math.min(wanted,Math.max(0,(x-v.half-o.half-.52)*.96))
   }
   if(horn||o.player&&alley&&d<1.75){lane=Math.max(lane,alley?(k>0?1.21:.86):v.width+.63);wanted=Math.min(wanted,alley?1.74:4)}
   if(o.park&&x<=0&&d<width+.16)lane=v.lane;
   return
  }
  const heading=cos(o.yaw-v.yaw);
  if(o.turnBack&&o.road===v.road&&v.dir!==o.dir&&abs(o.s-v.s)<6){
   // Allow the vehicle that has already left the hairpin to clear it.
   if(o.turnBack===o.startTurn)return
  }
  if(heading<-.69&&x> -1.6&&x<10){
   if(d<width+.46){oncoming=true;lane=alley?Math.min(.9,v.width+.23):v.width+.41;wanted=Math.min(wanted,alley?1.9:4.85);
    if(d<width-.08&&x>0&&v.uid>o.uid)wanted=Math.min(wanted,Math.max(0,(x-v.half-o.half-.7)*.74))}
  }else if(heading>.68&&x>0&&d<width){
   const gap=x-v.half-o.half,space=.64+v.gap*v.v*.59;
   if(gap<space+4){
    if(!alley&&v.style===1&&v.bike&&o.v<v.cruise*.72&&gap>1.3&&x<9)pass=true;
    wanted=Math.min(wanted,Math.max(0,Math.min(gap*1.65,o.v+(gap-space)*.88)))
   }
  }else if(x>0&&abs(heading)<=.69){
   const sideSpeed=sin(o.yaw-v.yaw),toCross=-k/sideSpeed,at=x+toCross*heading;
   if(toCross< -o.half||at<0||at>12||toCross>12)return;
   // Priority is stable while queuing. A vehicle already across goes first.
   const committed=toCross<o.half+.42,otherWins=committed||at>v.half+.5&&(o.width>v.width+.3||abs(o.width-v.width)<.31&&o.uid<v.uid);
   if(otherWins&&toCross/Math.max(1,o.v)<at/Math.max(1,v.v)+1.75){
    wanted=Math.min(wanted,Math.max(0,(at-v.half-1.18)*.85));wait=true
   }
  }
 });
 if(pass&&!oncoming&&!wait&&!obstacle&&end>14&&abs(curve)<.15){
  const clear=v.width>1.5&&v.road.cross.every(n=>abs(n.s-v.s)>14);
  if(clear){lane=.37;signal=1}
 }
 if(v.stop103>0){wanted=0;lane=v.pull;signal=-1}
 else if(v.job&&v.job!=='angkot'&&prefs103.events&&v.cool<=0&&!wait&&!obstacle&&end>12&&v.road.cross.every(n=>abs(n.s-v.s)>10)&&abs(curve)<.13){
  const offset=v.width+(alley?.52:1.04),u=v.sample(v.s+v.dir*1.2,-v.dir*(offset+(v.bike?.81:1.22)));
  if(!occupied(u[0],u[1],.53)&&v.v>1.3){
   v.stop103=v.duration=v.job==='cargo'?11:8;v.pull=offset;v.cool=(45+v.uid%27)/prefs103.events;signal=-1
  }else v.cool=3
 }
 if(abs(lane-v.width)>.32&&abs(lane-v.lane)>.17)signal=Math.sign(v.lane-lane);
 // Do not steer through a wall to make room.
 if(lane!==v.width){
  const q=v.sample(v.s+v.dir*1.25,-v.dir*lane);
  if(occupied(q[0],q[1],v.bike?.34:.88))lane=v.width
 }
 if(alley&&v.stall>2.1&&wanted<.1&&lane===v.width&&!wait)lane=1.1;
 v.laneGoal=lane;v.goal=wanted;v.signal102=signal;
 v.stall=wanted<.2?v.stall+.1:0;
 if(v.stall>3.2&&v.stall<3.36&&townTime>nextHorn103&&v.style===1&&nearCar103(v,pos.x,pos.z)<17){
  nextHorn103=townTime+9;roadSound103(v,407,372,.24,.046)
 }
}
let nextHorn103=0;
function stepCar103(v,dt,near){
 if(v.turnBack>0){
  if(near&&v.turnBack===v.startTurn){
   let yieldNow=false;
   neighbors103(v,o=>{
    if(o.road!==v.road||o===v)return;
    if(o.dir!==v.dir&&abs(o.s-v.s)<v.half+o.half+1)yieldNow=true
   });
   if(yieldNow){v.brake=true;return}
  }
  v.turnBack=Math.max(0,v.turnBack-dt);
  const t=1-v.turnBack/v.startTurn;
  v.lane=v.width*cos(PI*t);
  const s=v.s;v.s+=v.dir*v.width*sin(PI*t);place7(v);v.s=s;v.yaw+=PI*t;
  v.signal102=1;v.odometer+=dt*v.width*PI/v.startTurn;
  if(!v.turnBack){v.dir*=-1;v.lane=v.width;v.next=0;v.laneGoal=v.width;v.goal=1}
  return
 }
 let wanted=near?v.goal:v.cruise,lane=near?v.laneGoal:v.width;
 if(v.stop103>0){wanted=0;lane=v.pull;if(v.v<.3)v.stop103=Math.max(0,v.stop103-dt)}
 if(v.type===3&&v.dir===1&&v.road.id===0){
  const gap=busStop7[1]-v.z;
  if(!v.served&&gap<17&&gap>-.95){
   lane=3.28;wanted=Math.min(wanted,Math.sqrt(3.7*Math.max(0,gap)));
   if(gap<.56){v.wait=5.5;v.served=true}
  }
  if(v.wait>0){wanted=0;lane=3.28;v.wait=Math.max(0,v.wait-dt)}
 }
 if(near){
  // Last short-range check every step, even between decisions.
  const f=sin(v.yaw),g=-cos(v.yaw);
  neighbors103(v,o=>{
   const a=o.x-v.x,b=o.z-v.z,x=a*f+b*g;
   if(x<=0||x>v.half+o.half+.55||abs(b*f-a*g)>(v.bike?.31:.82)+(o.foot?.22:o.bike?.31:.82))return;
   if(o.turnBack===o.startTurn&&o.turnBack&&o.dir!==v.dir)return;
   if(o.foot||o.player||o.park||cos(o.yaw-v.yaw)>.6||v.uid>o.uid)wanted=0
  })
 }
 const before=v.v;
 const bump=height102(v.x,v.z);
 v.bounce=mix(v.bounce||0,bump*.69,1-Math.exp(-dt*10));
 v.brake=v.v>wanted+.2||wanted<.2;
 v.lane+=clamp(lane-v.lane,-1.27*dt,1.27*dt);
 v.v+=clamp(wanted-v.v,-(wanted<.12?8:5.4)*dt,(v.bike?2.81:2.08)*dt);
 const ds=v.v*dt;v.odometer+=ds;v.s=clamp(v.s+v.dir*ds,0,v.length);
 const old=v.yaw;place7(v);
 if(v.join){
  const j=v.join,t=clamp(j.n+=ds/2.3+dt*.35,0,1);
  v.x=mix(j.x,v.x,t);v.z=mix(j.z,v.z,t);v.yaw=j.yaw+deltaAngle(v.yaw-j.yaw)*t;if(t===1)v.join=null
 }
 const turn=deltaAngle(v.yaw-old)/dt,e=1-Math.exp(-8*dt);
 v.tilt=mix(v.tilt,clamp((before-v.v)*.012/dt,-.04,.067),e);
 v.bank=mix(v.bank,clamp(turn*v.v*.079,-.29,.29),e);
 v.handle=mix(v.handle,clamp(turn*.62+v.turn*1.2,-.55,.55),e);
 if(forward103(v)<.001)arrive103(v)
}
function tickTraffic7(dt){
 trafficClock7+=dt;
 updateLife103(dt);
 if(!cars7){shopCar103.active=false;local103.length=0;return}
 for(const list of grid103.values()){list.length=0;buckets103.push(list)}
 grid103.clear();local103.length=0;
 if(!pos.deck&&here5()-level(pos.z,pos.x)<2){
  Object.assign(player103,{x:pos.x,z:pos.z,foot:!vehicle,bike:vehicle&&isBike9(vehicle.type),half:vehicle?spec101[vehicle.type][5]:.28});put103(player103)
 }
 for(const a of activeFeet103)put103(a);parking103(dt);
 for(const a of fleet)if(a!==vehicle&&!a.deck&&nearCar103(a,focus103?.eye?.x??pos.x,focus103?.eye?.z??pos.z)<96){
  const proxy=a.obstacle103??={park:true};proxy.x=a.x;proxy.z=a.z;proxy.half=spec101[a.type][5];proxy.bike=isBike9(a.type);put103(proxy)
 }
 const period=period107(),density=[.71,1.04,.87,.82,.94,1,.66,.26][period]*prefs103.traffic;
 for(const v of traffic7){
  const d=nearCar103(v,focus103?.eye?.x??pos.x,focus103?.eye?.z??pos.z);
  if(v.enabled103===undefined||d>82||v.setting103!==prefs103.traffic||v.hour103!==period||v.day103!==prefs103.weekend){
   const zone=v.road.id===1&&prefs103.weekend?1.25:v.road.id===0&&prefs103.weekend?.74:1;
   v.enabled103=v.priority<density*zone||v.type===3&&v.id===0||v.id===0&&prefs103.traffic>=1&&time6!==6;
   v.setting103=prefs103.traffic;v.hour103=period;v.day103=prefs103.weekend
  }
  v.active=v.enabled103;if(!v.active)continue;
  if(d>92){
   if(trafficClock7-v.last>=.65){stepCar103(v,Math.min(1,trafficClock7-v.last),false);v.last=trafficClock7}
  }else{v.last=trafficClock7;local103.push(v);put103(v)}
 }
 for(const v of local103)if(trafficClock7>=v.next){
  const d=nearCar103(v,focus103?.eye?.x??pos.x,focus103?.eye?.z??pos.z);
  v.next=trafficClock7+(d<22?.09:d<55?.23:.54);v.cool-=d<22?.1:.25;plan103(v)
 }
 for(const v of local103)stepCar103(v,dt,true)
}
function visibleCars103(c,far){
 drawCars103.length=0;
 for(const v of traffic7){
  if(!v.active)continue;
  const a=v.x-c.x,b=v.z-c.z,f=a*sx-b*cz;
  if(f< -5||abs(a*cz+b*sx)>Math.max(f,0)*CX/fx+c.y+4||a*a+b*b>far*far)continue;
  v.dist103=a*a+b*b;drawCars103.push(v)
 }
 if(shopCar103.active){
  const v=shopCar103,a=v.x-c.x,b=v.z-c.z;
  v.dist103=a*a+b*b;
  if(v.dist103<far*far&&a*sx-b*cz> -4)drawCars103.push(v)
 }
 drawCars103.sort((a,b)=>a.dist103-b.dist103);
 drawCars103.length=Math.min(drawCars103.length,fast105?2:saving107()?3:[5,10,16,24][tier103()]);
 for(let i=0;i<drawCars103.length;i++)drawCars103[i].slot103=i+1;
 return drawCars103
}
function mount103(v){
 if(!v.stop103||v.v>.3||v.job!=='courier')return 1;
 return clamp(1-Math.min(v.duration-v.stop103,v.stop103)*1.42,0,1)
}
function visitor103(v){
 if(v.v>.3||!v.stop103||actors102>=actorLimit102())return;
 const t=v.duration-v.stop103,edge=Math.min(t,v.stop103);
 const a=sin(v.yaw),b=cos(v.yaw),truck=v.type===5;
 if(!v.bike&&edge<2.2){
  const s=truck?1:.85,z=truck?-2.68:-1.11,angle=sin(edge*PI/2.2)*1.09;
  at(v.x-s*b-z*a,v.z-s*a+z*b,-v.yaw-angle);
  box(0,.35,.49,.061,.58,.98,models[v.type][2]);box(0,.93,.49,.054,truck?.97:.46,.98,glass);at()
 }
 if(v.job==='courier'&&edge<.71||v.job==='ojek'&&edge<.55)return;
 const along=truck?2.9:0,dist=v.bike?.59:1.21;
 const k=dist+clamp(edge-.48,0,1.92)*(truck?.39:.86);
 const x=v.x-k*b-a*along,z=v.z-k*a+b*along;
 if(!walkFree103(x,z))return;
 const actor=v.visitor??={state:citizen103(800+v.uid,x,z,0),id:800+v.uid,col:0xcf6641,role:'paket'};
 actor.px=x;actor.pz=z;actor.state.yaw=-v.yaw+(t>v.stop103?1:-1)*PI/2;
 actor.state.pace=edge<2.45?1:0;actor.state.step=edge*4;
 actor.action=v.job==='ojek'?'ponsel':t>v.stop103?'jalan':edge>2.5?'antar':'paket';
 neighbor7(actor,4);actors102++
}
// The unoccupied bay between two shopfronts in the Saraswati parking strip.
// Reuse one car. Its travel is constrained to the aisle so through traffic
// and parked player vehicles continue to use their own coordinates.
const saraBay103=survey(sara10),slot103=31+22*3.14+1.53,baseBay103=saraBay103(slot103,-10.25);
const shopCar103={type:4,uid:501,park:true,bike:false,half:1.9,odometer:0,tilt:0,handle:0,bank:0,v:0,lane:0,wait:0,signal102:0,active:false};
function parking103(dt){
 const v=shopCar103,slot=slot103,base=baseBay103;
 v.active=!!prefs103.events&&time6>0&&time6<6&&nearCar103({x:base[0],z:base[1]},focus103?.eye?.x??pos.x,focus103?.eye?.z??pos.z)<62;
 if(!v.active)return;
 const t=v.clock??0,end=20+13/prefs103.events;
 const off=easy103(clamp(Math.min((t-3)/5,(17-t)/5),0,1));
 const [x,z,r]=saraBay103(slot,-10.25+4.1*off);
 let wait=false;
 if(t>2&&t<18){
  const p=saraBay103(slot,-7.6);
  if(Math.hypot(pos.x-p[0],pos.z-p[1])<4.5||fleet.some(a=>nearCar103(a,p[0],p[1])<3.6))wait=true;
  if(!wait)for(const a of activeFeet103)if(nearCar103(a,p[0],p[1])<3.25){wait=true;break}
 }
 if(!wait)v.clock=(t+dt)%end;
 v.odometer=-4.1*off;v.x=x;v.z=z;v.yaw=r;v.brake=wait||t>=8&&t<=12;
 v.signal102=t>1&&t<8?1:t>10&&t<17?-1:0;put103(v)
}
function spray103(v,d){
 if(d>13||tier103()===0||v.v<2.9||weather9<3||rearPass101)return;
 at(v.x,v.z,-v.yaw);
 const width=v.bike?.12:.74,length=v.half*.81;
 for(let s of [-1,1])for(let i=0;i<6;i++){
  const t=(townTime*3.2+i*.1667)%1,x=s*(width+.27*t),z=length+t*.69,y=.085+t*(1-t)*.51;
  tri(P(x,y,z),P(x+.019,y+.012,z),P(x,y-.026,z+.073),0xadc2c0)
 }
 at()
}

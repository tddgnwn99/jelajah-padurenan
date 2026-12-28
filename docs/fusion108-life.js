'use strict';
/* Source-mode ambient actors. Illustrative game population, not actual traffic
 * or surveyed sidewalks. Uses only legal motor-road graph and source-clear
 * verges. Original V10.7 actors are never touched. No saved actor state. */
(function(root){
const PI=Math.PI,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),hypot=Math.hypot;
const km=new Set(['residential','living_street','unclassified','service','tertiary','tertiary_link','secondary','secondary_link','primary','primary_link','road']);
const hash=n=>{n=Math.imul((n|0)^0x73a9f1,0x27d4eb2d);n^=n>>>15;return (n>>>0)/4294967296};
// A narrow legal residential lane may support a single scooter, not a car.
// The actual source road half-width and swept actor body still gate every pose.
const motor=e=>!(e.flags&12)&&km.has(e.kind)&&e.width>=2.15&&e.length>.7;
const allowed=(e,dir)=>motor(e)&&!(e.flags&(dir===1?2:1));
// Compact real-model traffic only on wide legal OSM edges; no car traffic
// is asserted for the real location. Widths are the source import's estimates.
const carMotor=e=>motor(e)&&e.width>=6.6&&e.length>=3.2&&!['service','living_street'].includes(e.kind);
const carAllowed=(e,dir)=>carMotor(e)&&!(e.flags&(dir===1?2:1));
const isMotor=a=>a.kind==='bike'||a.kind==='car';
const carTypes=[4,3,2,8]; // existing Brio, Angkot model indices
const dims={0:[.98,.34],1:[1,.35],2:[2.097,.83],3:[1.89,.79],4:[1.905,.84],5:[3,1.01],6:[.91,.335],7:[.97,.367],8:[2.198,.865]};
// Conservative covering discs for the entire rectangular body, not just the car
// center: each strip between sample centers is covered out to the corners.
function vehicleDiscs(p,type){
 const [L,w]=dims[type]||dims[5],half=w+.07,n=Math.max(2,Math.ceil(2*L/.76)),step=2*L/n,r=hypot(half,step/2);
 const dx=Math.sin(p.yaw),dz=-Math.cos(p.yaw),discs=[];
 for(let k=0;k<=n;k++){const u=-L+k*step;discs.push({x:p.x+dx*u,z:p.z+dz*u,r})}
 return discs
}
function discsOverlap(A,B,margin=0){
 return A.some(a=>B.some(b=>hypot(a.x-b.x,a.z-b.z)<a.r+b.r+margin))
}
const actorDiscs=a=>a.kind==='car'?vehicleDiscs(a,a.type):[{x:a.x,z:a.z,r:a.kind==='bike'?.76:.27}];
function fleetDiscs(a){
 if(Number.isFinite(a.yaw)&&dims[a.type])return vehicleDiscs(a,a.type);
 const [L,w]=dims[a.type]||dims[5];return [{x:a.x,z:a.z,r:hypot(L,w)+.1}]
}
const footEligible=e=>!(e.flags&12)&&km.has(e.kind)&&e.width>=1.8&&e.length>=4.8;
const angle=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
function roadPose(e,t,dir,car=false){
 const yaw=Math.atan2(e.dx*dir,-e.dz*dir);
 // Indonesia drives left, but widths are estimated; taper offset to the
 // actual shared graph node when turning. This is visual lane placement.
 const taper=clamp(Math.min(t,1-t)*e.length/(car?3.8:2.6),0,1);
 const off=-Math.min(car?1.7:1.1,Math.max(0,e.width*.5-(car?1.28:.83)),e.width*.23)*taper;
 return {x:e.ax+e.dx*t+Math.cos(yaw)*off,z:e.az+e.dz*t+Math.sin(yaw)*off,yaw};
}
function vergePose(e,t,dir,side){
 const yaw=Math.atan2(e.dx*dir,-e.dz*dir),a=Math.atan2(e.dx,-e.dz);
 const off=(e.width*.5+.95)*side;
 return {x:e.ax+e.dx*t+Math.cos(a)*off,z:e.az+e.dz*t+Math.sin(a)*off,yaw};
}
function localEdges(net,x,z,r){
 const list=[],seen=new Set();
 for(let i=Math.floor((x-r)/256);i<=Math.floor((x+r)/256);i++)for(let j=Math.floor((z-r)/256);j<=Math.floor((z+r)/256);j++)for(const e of net.tiles.get(i+':'+j)||[]){
  if(seen.has(e.id))continue;seen.add(e.id);
  if(Math.max(e.ax,e.bx)<x-r||Math.min(e.ax,e.bx)>x+r||Math.max(e.az,e.bz)<z-r||Math.min(e.az,e.bz)>z+r)continue;
  list.push(e)
 }
 return list
}
function create(fusion,options={}){
 const actors=[],stats={bikes:0,cars:0,walkers:0,spawned:0,removed:0,transitions:0,blocked:0,updates:0,checks:0,cap:0,recycled:0,turns:0};
 let seq=0,delay=0,last={x:NaN,z:NaN},worldTick=0,revision=0;
 const retain=options.retained||(()=>false);
 const near=(a,b,r)=>hypot(a.x-b.x,a.z-b.z)<r;
 const actorRadius=a=>a.kind==='car'?3:a.kind==='bike'?.76:.27;
 const safe=(p,r,kind)=>{stats.checks++;
  if(!fusion.open(p.x,p.z,r)||retain(p.x,p.z,r))return false;
  return kind==='bike'?fusion.usableRoad(p.x,p.z,r):fusion.roadClear(p.x,p.z,r);
 };
 function occupied(p,r,ignore,ctx,buffer=0,body=null){
  const probes=body||[{x:p.x,z:p.z,r}],a=ctx.player;
  if(a&&near(p,a,r+(a.radius||.6)+3+buffer)&&discsOverlap(probes,[{x:a.x,z:a.z,r:a.radius||.6}],buffer))return true;
  if((ctx.fleet||[]).some(q=>near(p,q,r+4)&&discsOverlap(probes,fleetDiscs(q),.12)))return true;
  return actors.some(v=>v!==ignore&&near(p,v,r+actorRadius(v)+.25)&&discsOverlap(probes,actorDiscs(v),Math.min(buffer,.23)))
 }
 function safeCar(p,type,ignore,ctx,buffer=0){
  const body=vehicleDiscs(p,type);
  return body.every(q=>safe(q,q.r,'bike'))&&!occupied(p,3,ignore,ctx,buffer,body)
 }
 function sweptCar(a,p,ctx){
  const d=hypot(a.x-p.x,a.z-p.z),turn=angle(p.yaw,a.yaw);
  // Validate intermediate poses in the actual move; reject an abrupt graph
  // transition or any body sweep across a road edge, source/ML building, fleet.
  const n=Math.max(1,Math.ceil(d/.22),Math.ceil(Math.abs(turn)/.1));
  for(let i=1;i<=n;i++){const t=i/n,q={x:a.x+(p.x-a.x)*t,z:a.z+(p.z-a.z)*t,yaw:a.yaw+turn*t};if(!safeCar(q,a.type,a,ctx,.55))return false}
  return true
 }
 function narrowBusy(e,ignore){return actors.some(v=>v!==ignore&&isMotor(v)&&v.e.way===e.way&&(e.width<3.2||v.e.width<3.2))}
 function choices(a){
  const e=a.e,dir=a.dir,node=fusion.network.nodes[dir===1?e.b:e.a],yaw=roadPose(e,.5,dir).yaw;
  const car=a.kind==='car';
  const out=(node?.out||[]).filter(q=>car?carAllowed(q.e,q.dir)&&q.e!==e&&Math.abs(angle(roadPose(q.e,.5,q.dir).yaw,yaw))<=.75:allowed(q.e,q.dir)&&(q.e!==e||q.dir!==dir)&&!narrowBusy(q.e,a));
  return out.sort((u,v)=>{
   const score=q=>Math.abs(angle(roadPose(q.e,.5,q.dir).yaw,yaw))+(q.e===e?3.3:0)+(q.e.way===e.way?-.28:0)+hash(q.e.id+a.uid*71+a.trip*393)*.32;
   return score(u)-score(v)
  })
 }
 function spawnBike(edges,ctx,rng){
  for(let k=0;k<Math.min(edges.length,100);k++){
   const e=edges[(Math.floor(rng*edges.length)+k*17)%edges.length];if(!e||!motor(e)||e.length<6)continue;
   const dir=allowed(e,1)&&allowed(e,-1)?(hash(seq+e.id)>.5?1:-1):allowed(e,1)?1:-1; if(!allowed(e,dir))continue;
   const t=.22+.56*hash(e.id+seq*109),p=roadPose(e,t,dir),d=hypot(p.x-ctx.player.x,p.z-ctx.player.z);
   const min=ctx.eco?13:17,max=ctx.eco?42:64;
   if(d<min||d>max||narrowBusy(e,null)||!safe(p,.52,'bike')||occupied(p,.76,null,ctx,2.3))continue;
   const v={...p,e,dir,t,kind:'bike',uid:++seq,type:[0,1,6,7][seq%4],trip:0,deck:false,v:2.2,vel:2.2,odometer:0,tilt:0,handle:0,bank:0,signal102:0,brake:false,wait:0,stop103:0,job:'',sample:true,slot103:1,active:true};
   actors.push(v);stats.spawned++;return true
  }return false
 }
 function spawnCar(edges,ctx,rng){
  for(let k=0;k<Math.min(edges.length,90);k++){
   const e=edges[(Math.floor(rng*edges.length)+k*17)%edges.length];if(!e||!carMotor(e)||e.length<9)continue;
   const dir=carAllowed(e,1)&&carAllowed(e,-1)?(hash(seq+e.id)>.5?1:-1):carAllowed(e,1)?1:-1;if(!carAllowed(e,dir))continue;
   const type=carTypes[Math.floor(hash(e.id+seq*872+31)*carTypes.length)],t=.28+.44*hash(e.id+seq*109),p=roadPose(e,t,dir,true),d=hypot(p.x-ctx.player.x,p.z-ctx.player.z);
   if(d<(ctx.eco?23:29)||d>(ctx.eco?52:74)||!safeCar(p,type,null,ctx,2.2))continue;
   const a={...p,e,dir,t,kind:'car',uid:seq+1,type,trip:0,deck:false,v:1.3,vel:1.3,odometer:0,tilt:0,handle:0,bank:0,signal102:0,brake:false,wait:0,stop103:0,job:'',sample:true,slot103:1,active:true};
   // Don't place cars on dead-end fragments where they'd just stop on spawn.
   if(!choices(a).length)continue;
   seq=a.uid;actors.push(a);stats.spawned++;return true
  }
  return false
 }
 function spawnFoot(edges,ctx,rng){
  for(let k=0;k<Math.min(edges.length,115);k++){
   const e=edges[(Math.floor(rng*edges.length)+k*11)%edges.length];if(!e||!footEligible(e)||e.width>15)continue;
   const first=hash(seq+e.id*3)>.5?1:-1,dir=hash(seq+e.id*7)>.5?1:-1;
   // A short local, reversible pedestrian path is more realistic in dense
   // kampung streets than requiring an entire long way to have a clear verge.
   // Both sides are checked; no invented sidewalk or crossing a building.
   const t=.16+.68*hash(e.id+seq*47),a0=clamp(t-6/e.length,.08,.82),b0=clamp(t+6/e.length,.18,.92);
   if((b0-a0)*e.length<3.1)continue;
   for(const side of [first,-first]){
    const p=vergePose(e,t,dir,side),d=hypot(p.x-ctx.player.x,p.z-ctx.player.z);
    if(d<(ctx.eco?8.5:11)||d>(ctx.eco?32:48)||occupied(p,.27,null,ctx,1.25))continue;
    let ok=true,n=Math.max(4,Math.min(24,Math.ceil(e.length*(b0-a0)/.95)));
    for(let u=0;u<=n;u++)if(!safe(vergePose(e,a0+(b0-a0)*u/n,dir,side),.32,'foot')){ok=false;break}
    if(!ok)continue;
    actors.push({...p,e,dir,t,side,lo:a0,hi:b0,kind:'foot',uid:++seq,vel:.76,phase:hash(seq)*PI*2,active:true,pace:.8,wait:0});stats.spawned++;return true
   }
  }return false
 }
 function update(dt,ctx){
  if(!fusion.ready||!fusion.enabled||!ctx?.player)return stats;
  dt=clamp(dt,0,.1);worldTick+=dt;stats.updates++;
  // No actor remains across explicit teleports/large relocation; source saves
  // and actual mapped road/terrain are never changed.
  if(Number.isFinite(last.x)&&hypot(ctx.player.x-last.x,ctx.player.z-last.z)>80)reset();
  last={x:ctx.player.x,z:ctx.player.z};
  const eco=!!ctx.eco,nb=ctx.traffic?eco?3:5:0,nf=ctx.people?ctx.late?1:ctx.rain>.45?2:eco?3:5:0;stats.cap=nb+nf;
  for(let i=actors.length-1;i>=0;i--){const a=actors[i],d=hypot(a.x-last.x,a.z-last.z);
   if(!ctx.people&&a.kind==='foot'||!ctx.traffic&&isMotor(a)||d>100||a.stalled>8&&d>12&&ctx.visible&&!ctx.visible(a)||d>60&&ctx.visible&&!ctx.visible(a)){
    if(a.stalled>8||d>60)stats.recycled++;actors.splice(i,1);stats.removed++}
  }
  // Cap each actor class immediately on a quality change; keep nearest ones.
  for(const [predicate,cap] of [[isMotor,nb],[a=>a.kind==='foot',nf]]){const group=actors.filter(predicate).sort((a,b)=>hypot(a.x-last.x,a.z-last.z)-hypot(b.x-last.x,b.z-last.z));for(const a of group.slice(cap)){actors.splice(actors.indexOf(a),1);stats.removed++}}
  delay-=dt;
  if(delay<=0){delay=eco?.85:.7;const edges=localEdges(fusion.network,last.x,last.z,74);
   const count=k=>actors.filter(a=>a.kind===k).length;
   if(actors.filter(isMotor).length<nb){
    const rng=hash(++revision*119);
    // Keep at least one scooter and at most one car even on high quality.
    // If wide source geometry or clearance isn't available, use the scooter fallback.
    if(!(count('bike')>0&&!count('car')&&spawnCar(edges,ctx,rng)))spawnBike(edges,ctx,rng)
   }
   if(count('foot')<nf)spawnFoot(edges,ctx,hash(++revision*73));
  }
  for(const a of actors){
   const foot=a.kind==='foot',car=a.kind==='car',r=actorRadius(a),oldVel=a.vel;
   let wanted=foot?.72+(a.uid%5)*.13:car?3.5+(a.uid%4)*.5:2.65+(a.uid%5)*.46;
   if(!foot&&ctx.rain)wanted*=1-ctx.rain*.28;
   if(foot&&ctx.rain)wanted*=1+ctx.rain*.19;
   if(foot&&a.turn){const target=vergePose(a.e,a.t,a.turn,a.side).yaw,delta=angle(target,a.yaw);a.vel=0;a.pace=Math.max(0,(a.pace||0)-dt*4);if(a.wait>0){a.wait-=dt;continue}a.yaw+=clamp(delta,-2.9*dt,2.9*dt);if(Math.abs(delta)<=2.9*dt){a.dir=a.turn;a.turn=0;stats.turns++}continue}
   if(car)wanted=Math.min(wanted,1.0+.42*(a.dir===1?1-a.t:a.t)*a.e.length);
   // Ease off before tight curves. Steering interpolation is visual
   // only; collision and road matching keep their exact path heading.
   if(!foot&&a.e.length>1){
    const end=(a.dir===1?1-a.t:a.t)*a.e.length;
    if(end<5){const next=choices(a)[0];if(next){
     const heading=Math.atan2(next.e.dx*next.dir,-next.e.dz*next.dir);
     if(Math.abs(angle(heading,a.yaw))>.48)wanted=Math.min(wanted,1.14+.5*end)
    }}
   }
   const cruise=Math.min(wanted,a.vel+(foot?1.35:.95)*dt);
   let dir=a.dir,e=a.e,step=cruise*dt,t=a.t+dir*step/e.length,change=false;
   if(foot){if(t>a.hi||t<a.lo){a.turn=-dir;a.wait=.22+.38*hash(a.uid*131+Math.round(a.t*100));a.vel=0;continue}}
   else if(t>1||t<0){
    const next=choices(a)[0];
    if(!next){a.vel=a.v=0;a.brake=true;a.stalled=(a.stalled||0)+dt;stats.blocked++;continue}
    const residual=Math.max(0,Math.abs(t-(dir===1?1:0))*e.length);
    e=next.e;dir=next.dir;t=clamp(dir===1?residual/e.length:1-residual/e.length,0,1);change=true
   }
   const p=foot?vergePose(e,t,dir,a.side):roadPose(e,t,dir,car);
   p.yaw=a.yaw+clamp(angle(p.yaw,a.yaw),-(car?1.05:foot?3.2:3.8)*dt,(car?1.05:foot?3.2:3.8)*dt);
   // Player and parked-fleet envelopes win; actors stop before touching a
   // source building, real road edge, parked vehicle or another actor.
   const stalled=()=>{a.stalled=(a.stalled||0)+dt;};
   if(car?(hypot(p.x-a.x,p.z-a.z)>step*1.8+.03||!sweptCar(a,p,ctx)):hypot(p.x-a.x,p.z-a.z)>step*2+.035||!safe(p,foot?.32:.52,a.kind)||occupied(p,r,a,ctx,foot?.28:1.1)){
    stalled();if(foot)a.pace=Math.max(0,(a.pace||0)-dt*4);
    a.vel=0;if(!foot){a.v=0;a.brake=true}stats.blocked++;continue
   }
   const dist=hypot(p.x-a.x,p.z-a.z);
   if(!foot){const old=a.drawYaw??a.yaw;a.drawYaw=old+angle(p.yaw,old)*(1-Math.exp(-13*dt))}
   a.e=e;a.dir=dir;a.t=t;a.x=p.x;a.z=p.z;a.yaw=p.yaw;
   a.vel=cruise;a.stalled=0;
   if(foot){a.phase+=dist*6.2;a.pace=clamp(a.vel/.9,0,1.4);}
   else{a.v=a.vel;a.odometer+=dist;a.brake=a.vel<oldVel-.05}
   if(change&&!foot){a.trip++;stats.transitions++}
  }
  stats.bikes=actors.filter(a=>a.kind==='bike').length;stats.cars=actors.filter(a=>a.kind==='car').length;stats.walkers=actors.length-stats.bikes-stats.cars;
  return stats
 }
 function reset(){actors.length=0;delay=0;stats.bikes=stats.cars=stats.walkers=0}
 function hit(x,z,r=0){return actors.some(a=>near(a,{x,z},r+actorRadius(a))&&discsOverlap([{x,z,r}],actorDiscs(a)))}
 return {actors,stats,update,reset,hit}
}
root.makeSourceLife108=create;
root.SourceLife108Pure={roadPose,vergePose,motor,allowed,localEdges,carMotor,carAllowed,vehicleDiscs,actorDiscs,discsOverlap};
})(globalThis);
let sourceLife108=null,sourceLifeView1010=null;
function resetSourceLife108(){sourceLife108?.reset();sourceLifeView1010=null}
function tickSourceLife108(dt){
 if(!wide1012())return;
 if(!sourceLife108)sourceLife108=makeSourceLife108(Fusion108,{retained:(x,z,r)=>reborn1012?inside1012(x,z,-r):retainedNear108(x,z,r)||districtHit1011(x,z,r)});
 const old=sourceLife108.actors.length;
 sourceLife108.update(dt,{rain:reborn1012?rain104:0,late:reborn1012&&time6===6,player:{x:pos.x,z:pos.z,radius:vehicle?(isBike9(vehicle.type)?1.08:vehicle.type===5?3.25:2.4):.35},fleet:fleet.filter(v=>v!==vehicle),traffic:!!cars7&&prefs103.traffic>0,people:!!peopleOn&&prefs103.people>0,eco:economy107()||saving107(),visible:sourceLifeView1010});
 if(old||sourceLife108.actors.length)dirty=true;
}
function sourceLifeHit108(x,z,r){return !!sourceLife108?.hit(x,z,r)}
function drawSourceLife108(c){
 if(!sourceLife108||survey9!==null||c.y>39){sourceLifeView1010=null;return}
 const far=economy107()?46:72,view={x:c.x,z:c.z,y:c.y,sx,cz,CX,fx};
 sourceLifeView1010=p=>{const dx=p.x-view.x,dz=p.z-view.z,d=Math.hypot(dx,dz),ahead=dx*view.sx-dz*view.cz;return d<far+8&&ahead>=-9&&Math.abs(dx*view.cz+dz*view.sx)<=Math.max(ahead,0)*view.CX/view.fx+view.y+8};
 const visible=sourceLife108.actors.filter(v=>Math.hypot(v.x-c.x,v.z-c.z)<far)
 .sort((a,b)=>Math.hypot(a.x-c.x,a.z-c.z)-Math.hypot(b.x-c.x,b.z-c.z));
 let slot=1;
 for(const v of visible){
  const dx=v.x-c.x,dz=v.z-c.z,d=Math.hypot(dx,dz),ahead=dx*sx-dz*cz;
  if(ahead< -5||abs(dx*cz+dz*sx)>Math.max(ahead,0)*CX/fx+c.y+4)continue;
  if(Math.hypot(v.x-pos.x,v.z-pos.z)<(vehicle?1.5:.55))continue;
  walkersVisible=true;
  if(v.kind==='bike'||v.kind==='car'){
   at(v.x,v.z,-(v.drawYaw??v.yaw));platform=surface5(v.x,v.z,false);contact101(v,d);v.slot103=slot++;
   if(d<21)fetch101(v.type);
   if(d<25&&library101[v.type][0])draw101(v,false,d,true);
   else{instantiate(v,false,d,d>(economy107()?22:38));if(d<25)vehicleLights7(v)}
   at();
  }else if(actors102<actorLimit102()&&d<(economy107()?33:50)){
   actors102++;walker(v.uid,v.x,v.z,Math.PI-v.yaw,v.phase,[0x4c887d,0xb86f55,0xcea44d,0x597889,0x806593][v.uid%5],0x394653,v.uid%3,d>18,{pace:v.pace||0,glance:.32*sin(v.phase*.17+v.uid)*(v.turn?1:.34),task:0});at()
  }
 }
}

'use strict';
/* Source-mode ambient actors. Illustrative game population, not actual traffic
 * or surveyed sidewalks. Uses only legal motor-road graph and source-clear
 * verges. Original V10.7 actors are never touched. No saved actor state. */
(function(root){
const PI=Math.PI,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),hypot=Math.hypot;
const km=new Set(['residential','living_street','unclassified','service','tertiary','tertiary_link','secondary','secondary_link','primary','primary_link','road']);
const hash=n=>{n=Math.imul((n|0)^0x73a9f1,0x27d4eb2d);n^=n>>>15;return (n>>>0)/4294967296};
const motor=e=>!(e.flags&12)&&km.has(e.kind)&&e.width>=3.6&&e.length>.7;
const allowed=(e,dir)=>motor(e)&&!(e.flags&(dir===1?2:1));
const footEligible=e=>!(e.flags&12)&&km.has(e.kind)&&e.width>=1.8&&e.length>=8;
const angle=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
function roadPose(e,t,dir){
 const yaw=Math.atan2(e.dx*dir,-e.dz*dir);
 // Indonesia drives left, but widths are estimated; taper offset to the
 // actual shared graph node when turning. This is visual lane placement.
 const taper=clamp(Math.min(t,1-t)*e.length/2.6,0,1);
 const off=-Math.min(1.1,Math.max(0,e.width*.5-.83),e.width*.23)*taper;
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
 const actors=[],stats={bikes:0,walkers:0,spawned:0,removed:0,transitions:0,blocked:0,updates:0,checks:0,cap:0};
 let seq=0,delay=0,last={x:NaN,z:NaN},worldTick=0,revision=0;
 const retain=options.retained||(()=>false);
 const near=(a,b,r)=>hypot(a.x-b.x,a.z-b.z)<r;
 const actorRadius=a=>a.kind==='bike'?.76:.27;
 const safe=(p,r,kind)=>{stats.checks++;
  if(!fusion.open(p.x,p.z,r)||retain(p.x,p.z,r))return false;
  return kind==='bike'?fusion.usableRoad(p.x,p.z,r):fusion.roadClear(p.x,p.z,r);
 };
 function occupied(p,r,ignore,ctx,buffer=0){
  const a=ctx.player;if(a&&near(p,a,r+(a.radius||.6)+buffer))return true;
  if((ctx.fleet||[]).some(q=>near(p,q,r+(q.type===5?2.4:q.type===4||q.type===8||q.type===3?1.8:.85)+.12)))return true;
  return actors.some(v=>v!==ignore&&near(p,v,r+actorRadius(v)+Math.min(buffer,.23)))
 }
 function choices(a){
  const e=a.e,dir=a.dir,node=fusion.network.nodes[dir===1?e.b:e.a],yaw=roadPose(e,.5,dir).yaw;
  const out=(node?.out||[]).filter(q=>allowed(q.e,q.dir)&&(q.e!==e||q.dir!==dir));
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
   if(d<19||d>67||!safe(p,.52,'bike')||occupied(p,.76,null,ctx,2.3))continue;
   const v={...p,e,dir,t,kind:'bike',uid:++seq,type:[1,6,7][seq%3],trip:0,deck:false,v:2.2,vel:2.2,odometer:0,tilt:0,handle:0,bank:0,signal102:0,brake:false,wait:0,stop103:0,job:'',sample:true,slot103:1,active:true};
   actors.push(v);stats.spawned++;return true
  }return false
 }
 function spawnFoot(edges,ctx,rng){
  for(let k=0;k<Math.min(edges.length,100);k++){
   const e=edges[(Math.floor(rng*edges.length)+k*11)%edges.length];if(!e||!footEligible(e)||e.length>95||e.width>11)continue;
   const side=hash(seq+e.id*3)>.5?1:-1,dir=hash(seq+e.id*7)>.5?1:-1;
   const lo=.18,hi=.82,t=lo+(hi-lo)*hash(e.id+seq*47),p=vergePose(e,t,dir,side),d=hypot(p.x-ctx.player.x,p.z-ctx.player.z);
   if(d<13||d>54||occupied(p,.27,null,ctx,1.25))continue;
   let ok=true,n=Math.max(6,Math.min(50,Math.ceil(e.length*(hi-lo)/1.2)));for(let u=0;u<=n;u++)if(!safe(vergePose(e,lo+(hi-lo)*u/n,dir,side),.32,'foot')){ok=false;break}
   if(!ok)continue;
   actors.push({...p,e,dir,t,side,lo,hi,kind:'foot',uid:++seq,vel:.76,phase:hash(seq)*PI*2,active:true});stats.spawned++;return true
  }return false
 }
 function update(dt,ctx){
  if(!fusion.ready||!fusion.enabled||!ctx?.player)return stats;
  dt=clamp(dt,0,.1);worldTick+=dt;stats.updates++;
  // No actor remains across explicit teleports/large relocation; source saves
  // and actual mapped road/terrain are never changed.
  if(Number.isFinite(last.x)&&hypot(ctx.player.x-last.x,ctx.player.z-last.z)>80)reset();
  last={x:ctx.player.x,z:ctx.player.z};
  const eco=!!ctx.eco,nb=ctx.traffic?eco?2:4:0,nf=ctx.people?eco?2:4:0;stats.cap=nb+nf;
  for(let i=actors.length-1;i>=0;i--){const a=actors[i],d=hypot(a.x-last.x,a.z-last.z);
   if(!ctx.people&&a.kind==='foot'||!ctx.traffic&&a.kind==='bike'||d>100){actors.splice(i,1);stats.removed++}
  }
  // Cap each actor class immediately on a quality change; keep nearest ones.
  for(const [kind,cap] of [['bike',nb],['foot',nf]]){const group=actors.filter(a=>a.kind===kind).sort((a,b)=>hypot(a.x-last.x,a.z-last.z)-hypot(b.x-last.x,b.z-last.z));for(const a of group.slice(cap)){actors.splice(actors.indexOf(a),1);stats.removed++}}
  delay-=dt;
  if(delay<=0){delay=.62;const edges=localEdges(fusion.network,last.x,last.z,74);
   const count=k=>actors.filter(a=>a.kind===k).length;
   if(count('bike')<nb)spawnBike(edges,ctx,hash(++revision*119));
   if(count('foot')<nf)spawnFoot(edges,ctx,hash(++revision*73));
  }
  for(const a of actors){
   const foot=a.kind==='foot',r=actorRadius(a),wanted=foot?.8+(a.uid%4)*.09:2.5+(a.uid%5)*.42;
   let dir=a.dir,e=a.e,step=(foot?wanted:Math.min(wanted,a.vel+.8*dt))*dt,t=a.t+dir*step/e.length,change=false;
   if(foot){if(t>a.hi||t<a.lo){dir=-dir;t=clamp(t,a.lo,a.hi);change=true}}
   else if(t>1||t<0){
    const next=choices(a)[0];
    if(!next){a.vel=a.v=0;a.brake=true;stats.blocked++;continue}
    const residual=Math.max(0,Math.abs(t-(dir===1?1:0))*e.length);
    e=next.e;dir=next.dir;t=clamp(dir===1?residual/e.length:1-residual/e.length,0,1);change=true
   }
   const p=foot?vergePose(e,t,dir,a.side):roadPose(e,t,dir);
   // Player and parked-fleet envelopes win; actors stop before touching a
   // source building, real road edge, parked vehicle or another actor.
   if(!safe(p,foot?.32:.52,a.kind)||occupied(p,r,a,ctx,foot?.28:1.1)){
    a.vel=0;if(!foot){a.v=0;a.brake=true}stats.blocked++;continue
   }
   const dist=hypot(p.x-a.x,p.z-a.z);
   a.e=e;a.dir=dir;a.t=t;a.x=p.x;a.z=p.z;a.yaw=p.yaw;
   a.vel=foot?wanted:Math.min(wanted,a.vel+1.2*dt);
   if(foot)a.phase+=dist*6.2;
   else{a.v=a.vel;a.odometer+=dist;a.brake=false}
   if(change&&!foot){a.trip++;stats.transitions++}
  }
  stats.bikes=actors.filter(a=>a.kind==='bike').length;stats.walkers=actors.length-stats.bikes;
  return stats
 }
 function reset(){actors.length=0;delay=0;stats.bikes=stats.walkers=0}
 function hit(x,z,r=0){return actors.some(a=>hypot(x-a.x,z-a.z)<r+actorRadius(a))}
 return {actors,stats,update,reset,hit}
}
root.makeSourceLife108=create;
root.SourceLife108Pure={roadPose,vergePose,motor,allowed,localEdges};
})(globalThis);
let sourceLife108=null;
function resetSourceLife108(){sourceLife108?.reset()}
function tickSourceLife108(dt){
 if(!fusionActive108())return;
 if(!sourceLife108)sourceLife108=makeSourceLife108(Fusion108,{retained:retainedNear108});
 const old=sourceLife108.stats.bikes+sourceLife108.stats.walkers;
 sourceLife108.update(dt,{player:{x:pos.x,z:pos.z,radius:vehicle?(isBike9(vehicle.type)?1:1.9):.35},fleet:fleet.filter(v=>v!==vehicle),traffic:!!cars7&&prefs103.traffic>0,people:!!peopleOn&&prefs103.people>0,eco:economy107()||saving107()});
 if(old||sourceLife108.stats.bikes||sourceLife108.stats.walkers)dirty=true;
}
function sourceLifeHit108(x,z,r){return !!sourceLife108?.hit(x,z,r)}
function drawSourceLife108(c){
 if(!sourceLife108||survey9!==null||c.y>39)return;
 const far=economy107()?42:72,visible=sourceLife108.actors.filter(v=>Math.hypot(v.x-c.x,v.z-c.z)<far)
 .sort((a,b)=>Math.hypot(a.x-c.x,a.z-c.z)-Math.hypot(b.x-c.x,b.z-c.z));
 let slot=1;
 for(const v of visible){
  const dx=v.x-c.x,dz=v.z-c.z,d=Math.hypot(dx,dz),ahead=dx*sx-dz*cz;
  if(ahead< -5||abs(dx*cz+dz*sx)>Math.max(ahead,0)*CX/fx+c.y+4)continue;
  if(Math.hypot(v.x-pos.x,v.z-pos.z)<(vehicle?1.5:.55))continue;
  walkersVisible=true;
  if(v.kind==='bike'){
   at(v.x,v.z,-v.yaw);platform=surface5(v.x,v.z,false);contact101(v,d);v.slot103=slot++;
   if(d<21)fetch101(v.type);
   if(d<25&&library101[v.type][0])draw101(v,false,d,true);
   else{instantiate(v,false,d,d>(economy107()?22:38));if(d<25)vehicleLights7(v)}
   at();
  }else if(actors102<actorLimit102()&&d<(economy107()?31:48)){
   actors102++;walker(v.uid,v.x,v.z,Math.PI-v.yaw,v.phase,[0x4c887d,0xb86f55,0xcea44d,0x597889,0x806593][v.uid%5],0x394653,v.uid%3,d>18,{pace:v.vel>0?1:0,glance:0,task:0});at()
  }
 }
}

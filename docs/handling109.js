'use strict';
/* V10.9 source-world handling prototype. Pure math and callback-based collision
 * queries; no asset, save, input listener, UI or legacy mode side effects. */
(function(root){
const P=[
 // acceleration, service brake, rolling resistance, engine brake, lateral g
 [5.25,10.6,.72,.64,.46],[6.75,11.1,.68,.56,.48],[3.85,8.3,.83,.70,.35],
 [3.37,8.0,.9,.79,.32],[4.70,9.8,.72,.62,.42],[2.47,7.1,1.03,.84,.27],
 [5.92,10.3,.74,.64,.46],[5.55,10.8,.72,.62,.45],[3.96,9.2,.81,.66,.37]
];
const TURN=[1.83,1.74,1.27,1.24,1.42,1.03,2.03,1.66,1.31];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t,safe=(x,f=0)=>Number.isFinite(x)?x:f;
const profile=i=>P[Number.isInteger(i)&&i>=0&&i<P.length?i:0];
const gravity=grade=>-9.81*Math.sin(clamp(safe(grade),-.36,.36));
function gradeAt(vehicle,height,span=2.2){
 if(!vehicle||typeof height!=='function')return 0;
 const {x,z,yaw,deck}=vehicle,a=Math.max(.6,span),dx=Math.sin(yaw)*a,dz=-Math.cos(yaw)*a;
 const f=height(x+dx,z+dz,deck),b=height(x-dx,z-dz,deck);
 return Number.isFinite(f)&&Number.isFinite(b)?clamp(Math.atan2(f-b,2*a),-.36,.36):0;
}
// Brake is a physical opposing force, not a negative acceleration command.
// Hold-brake stops at zero; after release a second press can reverse. On a
// slope, gravity assists/opposes both acceleration and braking realistically.
function longitudinal(o){
 let v=safe(o.speed),f=clamp(safe(o.f),-1,1),dt=clamp(safe(o.dt),0,.1);
 if(Math.abs(f)<.09)f=0;if(o.engineOff)f=0;
 const type=o.type,top=clamp(safe(o.top,12),1,28),wet=clamp(safe(o.wet),0,1),g=gravity(o.grade);
 const [accel,brake,rolling,engine]=profile(type),ratio=Math.min(1,Math.abs(v)/top);
 const grip=1-.23*wet*(.4+.6*ratio);
 let latch=!!o.latch;if(f>=0)latch=false;else if(v>.015)latch=true;
 const opposing=f*v<-.001,stop=!!o.space||latch||opposing;
 const sign=Math.sign(v),moving=Math.abs(v)>.015;
 let target=0,appliedBrake=0,appliedThrottle=0,next=v;
 if(stop){
  // No crossing zero or drifting backward while the brake stays held.
  appliedBrake=1;const strength=(o.space?Math.max(12,brake*1.24):brake)*grip;
  const decel=Math.max(.4,strength-sign*g);
  next=sign*Math.max(0,Math.abs(v)-decel*dt);
 }else if(!f){
  // Coasting downhill can gain speed. At complete rest, parking hold avoids
  // uncommanded creeping; coast never reverses an existing moving direction.
  const drag=Math.max(rolling+engine+.037*Math.abs(v)+.0028*v*v,1.65+ratio*1.32);
  if(moving){const a=g-sign*drag;next=v+a*dt;if(next*sign<0)next=0}
  else next=0;
 }else{
  const dir=Math.sign(f),limit=dir<0?3.65:top,command=Math.pow(Math.abs(f),.82);
  target=dir*limit*command;appliedThrottle=Math.abs(f);
  const torque=(dir<0?Math.min(3.2,accel*.64):accel)*(1-.29*ratio)*command*(o.passenger?.955:1);
  const cur=dir*v,want=Math.abs(target);
  if(cur<want){
   // An insufficient pedal can stall an uphill climb, never teleport or
   // switch the signed motion into uncontrolled backwards creep.
   const dv=clamp(torque+dir*g,-3.5,accel*1.25)*dt;
   next=dir*clamp(cur+dv,0,want);
  }else{
   const decel=Math.max(.28,rolling+engine+1.9-dir*g);
   next=dir*Math.max(want,cur-decel*dt);
  }
 }
 next=clamp(next,-3.65,top);
 if(stop&&Math.abs(next)<.015)next=0;
 return {speed:next,latch,braking:appliedBrake>0,throttle:appliedThrottle,lever:appliedBrake,target,acceleration:dt?(next-v)/dt:0};
}
function steering(o){
 const dt=clamp(safe(o.dt),0,.1),v=safe(o.speed),top=Math.max(1,safe(o.top,12)),wet=clamp(safe(o.wet),0,1),ratio=Math.min(1,Math.abs(v)/top);
 let cmd=clamp(safe(o.command),-1,1);if(Math.abs(cmd)<.085)cmd=0;
 const old=clamp(safe(o.value),-1,1),reverse=old*cmd<0;
 const response=cmd?(reverse?15:(o.bike?12.6:10.9)-4.5*ratio-.7*wet):17;
 let value=mix(old,cmd,1-Math.exp(-dt*response));if(!cmd&&Math.abs(value)<.001)value=0;
 const type=Number.isInteger(o.type)&&o.type>=0&&o.type<TURN.length?o.type:0;
 const nominal=TURN[type]*clamp(safe(o.scale,1),.4,2)/(1+ratio*ratio*1.16);
 let rate=value*nominal*(1-.114*wet*ratio)*clamp(v/(o.bike?2.62:3.8),-1,1);
 // At speed, cap yaw rate by an approximate lateral grip budget; low-speed
 // maneuvering remains direct. Signed speed naturally reverses steering.
 const maxLateral=profile(type)[4]*9.81*(1-.30*wet),cap=maxLateral/Math.max(1.1,Math.abs(v));
 rate=clamp(rate,-cap,cap);
 return {value,yawDelta:rate*dt,yawRate:rate,lateral:Math.abs(v*rate),maxLateral};
}
// Fixed small integration steps make the visual spring stable through a 100ms
// frame hitch. Travel is visual only and always bounded (no physics height).
function spring(o){
 let y=safe(o.value),v=safe(o.velocity),dt=clamp(safe(o.dt),0,.1),limit=clamp(safe(o.limit,.065),.01,.12),target=clamp(safe(o.target),-limit*.8,limit*.8);
 const omega=clamp(safe(o.omega,12),5,24),damping=clamp(safe(o.damping,.92),.55,1.4),n=Math.max(1,Math.ceil(dt/.0075)),h=dt/n;
 for(let i=0;i<n;i++){
  v+=(omega*omega*(target-y)-2*damping*omega*v)*h;y+=v*h;
  if(y>limit){y=limit;v=Math.min(v,0)}else if(y< -limit){y=-limit;v=Math.max(v,0)}
 }
 if(Math.abs(y-target)<1e-5&&Math.abs(v)<1e-4){y=target;v=0}
 return {value:y,velocity:v};
}
function pitchLoad(o){
 const dt=clamp(safe(o.dt),0,.1),a=clamp(safe(o.acceleration),-15,8),target=clamp(a*(o.bike?.0054:.0031),-.065,.045);
 return mix(safe(o.value),target,1-Math.exp(-dt*7.5));
}
// Solve an actual swept camera ray from the rider/car shoulder. Ground/roof
// or obstruction callbacks determine clearance; no fake walls or teleports.
// Recover outward gently and collapse immediately; tight views try an
// elevated angle through the same clearance checks instead of clipping roofs.
function chase(o){
 const x=safe(o.x),z=safe(o.z),base=safe(o.baseY),yaw=safe(o.yaw),wanted=clamp(safe(o.pitch,-.2),-1.24,.34);
 const distance=clamp(safe(o.distance,4.3),.24,12),r=clamp(safe(o.radius,.22),.1,.4),recovery=clamp(safe(o.recovery,.25),0,1);
 const terrain=typeof o.terrain==='function'?o.terrain:()=>-Infinity,blocked=typeof o.blocked==='function'?o.blocked:()=>false;
 const point=(d,p)=>({x:x-Math.sin(yaw)*Math.cos(p)*d,z:z+Math.cos(yaw)*Math.cos(p)*d,y:base-Math.sin(p)*d});
 const clear=q=>{const h=terrain(q.x,q.z);return Number.isFinite(q.x+q.z+q.y)&&(h===-Infinity||Number.isFinite(h))&&q.y>=h+r+.10&&!blocked(q.x,q.z,q.y,r)};
 function sweep(p,max){
  if(!clear(point(0,p)))return 0;
  // Check every <=.16m; a thin wall cannot be tunneled through.
  const n=Math.max(1,Math.ceil(max/.16));
  let last=0;for(let i=1;i<=n;i++){const d=max*i/n;if(!clear(point(d,p)))break;last=d}return last;
 }
 let p=wanted,d=sweep(p,distance),tight=d<(o.car?2.7:1.25);
 if(tight){
  for(const q of [Math.min(p,-.52),Math.min(p,-.82),Math.min(p,-1.08)]){
   const s=sweep(q,distance);
   if(s>d+.25){p=q;d=s}
  }
 }
 // Add no fabricated endpoint offset. Last clear ray point is authoritative.
 const before=Number.isFinite(o.previousDistance)&&o.previousDistance>0?o.previousDistance:d;
 d=Math.min(d,before+Math.max(0,d-before)*recovery);
 const q=point(d,p);
 return {...q,yaw,pitch:p,distance:d,clear:clear(q),tight};
}

// Source terrain/road overlays are deliberately separated by the renderer:
// terrain DSM -0.035m, all mapped road patches DSM +0.13m. Match that
// visible surface, not legacy authored humps/dips and not physics height.
// Lazy 16m spatial cache avoids scanning a 256m road tile for each shadow
// vertex/wheel. Network object identity invalidates the cache on reload.
const contactCells=new WeakMap(),CELL=16,TILE=256;
function visualGround(network,x,z,height){
 const y=height(x,z);if(!Number.isFinite(y)||!network?.tiles)return y;
 let cells=contactCells.get(network);if(!cells){cells=new Map();contactCells.set(network,cells)}
 const i=Math.floor(x/CELL),j=Math.floor(z/CELL),key=i+':'+j;
 let edges=cells.get(key);
 if(!edges){
  const seen=new Set(),a=i*CELL,b=j*CELL;edges=[];
  // Graph widths are bounded to 35m in the source parser; generous margin.
  for(let u=Math.floor((a-32)/TILE);u<=Math.floor((a+CELL+32)/TILE);u++)
   for(let v=Math.floor((b-32)/TILE);v<=Math.floor((b+CELL+32)/TILE);v++)
    for(let q of network.tiles.get(u+':'+v)||[]){
     const e=typeof q==='number'?network.edges[q]:q;if(!e||seen.has(e))continue;seen.add(e);
     const r=e.width*.5,X=e.ax+e.dx,Z=e.az+e.dz;
     if(e.length>0&&Math.min(e.ax,X)-r<=a+CELL+1e-5&&Math.max(e.ax,X)+r>=a-1e-5&&Math.min(e.az,Z)-r<=b+CELL+1e-5&&Math.max(e.az,Z)+r>=b-1e-5)edges.push(e);
    }
  cells.set(key,edges);if(cells.size>512)cells.delete(cells.keys().next().value)
 }
 for(const e of edges){
  const t=clamp(((x-e.ax)*e.dx+(z-e.az)*e.dz)/(e.length*e.length),0,1);
  if((x-e.ax-e.dx*t)**2+(z-e.az-e.dz*t)**2<=(e.width*.5+1e-5)**2)return y+.13
 }
 return y-.035
}
const API={longitudinal,steering,gradeAt,spring,pitchLoad,chase,visualGround};
root.Handling109=API;if(typeof module!=='undefined'&&module.exports)module.exports=API;
})(typeof globalThis!=='undefined'?globalThis:this);

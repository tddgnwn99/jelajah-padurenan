'use strict';
// Fictional residents of the retained V10.7 landmark courtyard. These are
// game actors, not actual residents, survey or path additions. Every spawned
// position and movement is checked against current source/retained colliders.
const yardLife1012={actors:[],next:0,visible:0,spawned:0,blocked:0,steps:0};
const yardRoutes1012=[
 [[-.8,-7.5],[-.6,-5]], [[.3,8.2],[.3,12.8]],
 [[-5.8,-19.3],[-5.3,-22.8]],
 [[-2.8,-24.1],[-2.4,-29.1]],
 [[-15.5,-5.4],[-15.4,-11.2]],
 [[-7.3,26.5],[-6.3,30.2]],
 [[-10.5,38.2],[-8.5,38.2]]
];
function resetYardLife1012(){yardLife1012.actors.length=0;yardLife1012.next=0;yardLife1012.visible=0}
function yardStaticClear1012(x,z,r=.34){
 if(!Fusion108.open(x,z,r)||occupied(x,z,r)||districtHit1011(x,z,r)||hit9(x,z,r,level(z,x)))return false;
 if(Fusion108.usableRoad(x,z,r))return false; // no actor in carriageway
 return true
}
function yardEntityClear1012(x,z,r,ignore=null){
 if(Math.hypot(x-pos.x,z-pos.z)<r+(vehicle?2.4:.48)+.42)return false;
 if(fleet.some(v=>v!==vehicle&&Math.hypot(x-v.x,z-v.z)<r+(isBike9(v.type)?1.15:v.type===5?3:2.8)))return false;
 if(sourceLife108?.hit(x,z,r+.25))return false;
 return !yardLife1012.actors.some(a=>a!==ignore&&Math.hypot(x-a.x,z-a.z)<r+.5)
}
function tickYardLife1012(dt){
 const y=yardLife1012;
 if(!fusionActive108()||Fusion108.mabarCompatibility1010||!peopleOn||!prefs103.people||!retained108||survey9!==null||Math.hypot(pos.x,pos.z)>95){if(y.actors.length)resetYardLife1012();return}
 const cap=economy107()||saving107()?1:2;
 if(y.actors.length>cap)y.actors.splice(cap);
 y.next-=dt;
 if(y.next<=0&&y.actors.length<cap){
  y.next=1.2;
  for(let i=0;i<yardRoutes1012.length;i++){
   const [a,b]=yardRoutes1012[i],dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);
   if(y.actors.some(v=>v.id===i)||Math.hypot(a[0]-pos.x,a[1]-pos.z)>36)continue;
   if(Math.hypot(a[0]-pos.x,a[1]-pos.z)<3.0||!yardEntityClear1012(a[0],a[1],.35))continue;
   let safe=true;for(let t=0;t<=1;t+=1/Math.max(9,Math.ceil(len/.34)))if(!yardStaticClear1012(a[0]+t*dx,a[1]+t*dz,.38)){safe=false;break}
   if(!safe||!yardStaticClear1012(...b,.38))continue;
   const yaw=Math.atan2(dx,-dz);
   y.actors.push({id:i,x:a[0],z:a[1],a,b,dx,dz,len,t:0,dir:1,yaw,phase:0,pace:0,wait:1.4+i*.35});y.spawned++;break
  }
 }
 for(const a of y.actors){
  // Ease to/from rest and turn before reversing; yield to player/vehicle.
  if(a.wait>0){a.wait=Math.max(0,a.wait-dt);a.pace=Math.max(0,a.pace-dt*3);continue}
  const tgt=Math.atan2(a.dx*a.dir,-a.dz*a.dir),da=Math.atan2(Math.sin(tgt-a.yaw),Math.cos(tgt-a.yaw));
  if(Math.abs(da)>.045){a.yaw+=clamp(da,-2.4*dt,2.4*dt);a.pace=Math.max(0,a.pace-dt*3);continue}
  const step=dt*(.62+.08*(a.id%3)),t=clamp(a.t+a.dir*step/a.len,0,1),x=a.a[0]+a.dx*t,z=a.a[1]+a.dz*t;
  if(!yardStaticClear1012(x,z,.34)||!yardEntityClear1012(x,z,.34,a)){a.pace=Math.max(0,a.pace-dt*4);y.blocked++;continue}
  const moved=Math.hypot(x-a.x,z-a.z);a.x=x;a.z=z;a.t=t;a.phase+=moved*2*Math.PI/1.27;a.pace=Math.min(.75,a.pace+dt*3);y.steps++;
  if(t<=0||t>=1){a.dir=-a.dir;a.wait=1.3+a.id*.35}
 }
 if(y.actors.length)dirty=true;
}
function yardLifeHit1012(x,z,r){return yardLife1012.actors.some(a=>Math.hypot(x-a.x,z-a.z)<r+.29)}
function drawYardLife1012(c){
 yardLife1012.visible=0;
 if(c.y>15||rearPass101||!peopleOn)return;
 for(const a of yardLife1012.actors){const dx=a.x-c.x,dz=a.z-c.z,d=Math.hypot(dx,dz),ahead=dx*sx-dz*cz;if(d>33||ahead<-.8||Math.abs(dx*cz+dz*sx)>Math.max(ahead,0)*CX/fx+c.y+3||actors102>=actorLimit102())continue;
  if(Math.hypot(a.x-pos.x,a.z-pos.z)<.72)continue;
  seed=16403+a.id*379;actors102++;walkersVisible=true;yardLife1012.visible++;
  walker(a.id+270,a.x,a.z,Math.PI-a.yaw,a.phase,[0xc47355,0xe4a943,0x577e75,0x67768e,0xae7e59][a.id%5],0x3b4650,a.id%2,d>17,{pace:a.pace,glance:.26*sin(townTime*.8+a.id),task:a.wait>0?1:0});at()
 }
}

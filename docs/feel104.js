'use strict';
// Blend between forecast states without using fractional indices for the NPC schedule.
const forecast104=[0,1,2,3,4,3,5,0], rainRates104=[0,0,0,.23,.76,0];
let forecastAuto104=false,forecastClock104=0,cloud104=0,wet104=0,rain104=0;
let shake104=.6,bank104=0,kick104=0,speedFov104=0,shade104=1;
function chooseWeather104(n,instant=false){
 forecastAuto104=n===6;forecastClock104=0;
 if(!forecastAuto104)weather9=n;
 else if(instant)weather9=0;
 if(instant){cloud104=sky9[weather9];wet104=wet9[weather9];rain104=rainRates104[weather9]}
}
function climate104(dt){
 storm107(dt);
 if(forecastAuto104){
  forecastClock104=(forecastClock104+dt)%360;
  weather9=forecast104[Math.floor(forecastClock104/45)]
 }
 const blend=(a,b,period)=>abs(a-b)<.001?b:mix(a,b,1-Math.exp(-dt/period));
 cloud104=blend(cloud104,sky9[weather9],forecastAuto104?8:1.4);
 rain104=blend(rain104,rainRates104[weather9]*rainScale105,forecastAuto104?5:1.1);
 wet104=blend(wet104,wet9[weather9],wet104>wet9[weather9]?29:5);
}
function solar104(){
 const a=(time6+phase10)*PI/7;
 return [-cos(a)*.9, .095+.82*Math.max(0,sin(a*1.62)),.47-.17*sin(a)]
}
// Hour presets keep the seven existing resident schedule windows.
const hours104=[6,9,12,16.5,17.75,19,22,30];
function clock104(hour){
 const h=hour<6?hour+24:hour;
 time6=0;while(time6<6&&h>=hours104[time6+1])time6++;
 phase10=(h-hours104[time6])/(hours104[time6+1]-hours104[time6]);
 lightStep10=-1;blendClock104();dirty=true
}
function clockLabel104(){
 let t=Math.round(mix(hours104[time6],hours104[time6+1],phase10)*60)%1440;
 return String(Math.floor(t/60)).padStart(2,'0')+'.'+String(t%60).padStart(2,'0')
}
const scars104=[[-.66,8.7,.38,.53],[.55,31,.39,.32],[-.41,69.3,.42,.55],[1.1,92,.37,.46],[80.7,124,.48,.42],[-478,-132,.51,.42]];
function dip104(x,z){
 for(const [a,b,w,d] of scars104){
  if(abs(x-a)>w||abs(z-b)>d)continue;
  const t=((x-a)/w)**2+((z-b)/d)**2;
  if(t<1)return -.027*(1-t)**2
 }
 return 0
}
function groundType104(x,z){
 if(abs(x)<4.5&&z<39&&z> -64)return 1;
 if(!nearRoad102(x,z,.33))return inside9(x,z)?2:3;
 return abs(x)<4&&z<110||abs(x-139)<8||abs(x-83)<6?2:0
}
function contactHeight104(x,z,deck){
 if(typeof Handling109!=='undefined'&&(fusionActive108()||outside1012(x,z)))return Handling109.visualGround(Fusion108.network,x,z,(a,b)=>surface5(a,b,deck));
 return surface5(x,z,deck)+height102(x,z)+dip104(x,z)
}
// Vertical residual at each wheel relative to the rigid plane through the axles.
function wheels104(v,rig){
 const [,front,,,track]=spec101[v.type];
 if(!track)return;
 const a=sin(v.yaw),b=cos(v.yaw);
 const x=v.x-a*front,z=v.z+b*front,center=contactHeight104(x,z,v.deck);
 for(const s of [-1,1]){
  const y=contactHeight104(x+b*track*s,z+a*track*s,v.deck);
  rig[s<0?2:4].elements[13]+=clamp(y-center,-.105,.105)
 }
}
// The rear wheels share one mesh joint. Tilt it around its axle to contact both sides.
function axle104(v,rig){
 const [,,z,r,w]=spec101[v.type];if(!w)return;
 const a=sin(v.yaw),b=cos(v.yaw),h=u=>contactHeight104(v.x-a*z+b*u,v.z+b*z+a*u,v.deck);
 const l=h(-w),right=h(w),rise=clamp((l+right)/2-h(0),-.1,.1);
 rig[3].premultiply(pivot8(0,r,z,new THREE.Matrix4().makeRotationZ(clamp((right-l)/(2*w),-.12,.12))));
 rig[3].elements[13]+=rise
}
function clearance104(v,x,z,yaw){
 const [,,,,,front,rear,w]=spec101[v.type];
 const r=w*.93,dx=sin(yaw),dz=-cos(yaw);
 const clear=t=>free81(x+dx*t,z+dz*t,r)&&!parkedHit104(v,x+dx*t,z+dz*t,r);
 return clear(0)&&clear(front-r)&&clear(r-rear)&&(front<2.6||clear(-1.1)&&clear(1.1))
}
function dynamics104(dt,v,oldSpeed,turn){
 const bike=isBike9(v.type),load=clamp((speed-oldSpeed)/dt,-12,8);
 const tilt=bike?0:clamp(-turn*speed*(v.type===5?.009:.006),-.069,.069);
 bank104=mix(bank104,tilt,1-Math.exp(-dt*5.3));
 pitchLoad=typeof Handling109!=='undefined'&&fusionActive108()?Handling109.pitchLoad({value:pitchLoad,acceleration:load,bike,dt}):mix(pitchLoad,load*(bike?.0054:.0031),1-Math.exp(-dt*7.5));
 kick104=mix(kick104,clamp(velocity8,-.34,.34),1-Math.exp(-dt*14))
}
function lens104(c,dt){
 if(orbit||auto||flying||focus103||survey9!==null||photo9)return c;
 const fast=vehicle?clamp(abs(speed)/20,0,1):0;
 speedFov104=mix(speedFov104,fast,1-Math.exp(-dt*4));
 c.zoom*=1-.098*speedFov104;
 if(vehicle){
  const pulse=.0014*sin(townTime*27)*Math.max(0,1-fast*7);
  if(typeof Handling109!=='undefined'&&fusionActive108()){
   c.pitch+=shake104*((tps?.08:.24)*pitchLoad+kick104*.008+pulse*.5);
   // Third-person camera has already been swept against terrain/roof/walls;
   // do not move it again after the clearance solver. FPS follows suspension.
   if(!tps)c.y=Math.max(contactHeight104(c.x,c.z,vehicle.deck)+.35,c.y+shake104*(.18*bump8+.025*kick104+pulse*.5));
  }else{c.pitch+=shake104*((tps?.17:.39)*pitchLoad+kick104*.019+pulse);c.y+=shake104*((tps?.38:.32)*bump8+.056*kick104+pulse);}
 }else if(!tps){
  c.pitch+=shake104*(.006*gait*cos(2*bob)-impact9*.18);
  c.y+=shake104*(.024*gait*sin(bob*2)-.52*impact9)
 }
 return c
}
function acoustics104(a,b){
 const x=b.x-a.x,z=b.z-a.z;
 if(abs(x)+abs(z)>45||flying||orbit)return 1;
 const steps=Math.min(14,Math.ceil(Math.hypot(x,z)/1.45));
 for(let j=1;j<steps;j++)if(occupied(a.x+x*j/steps,a.z+z*j/steps,.06))return .27;
 return 1
}
const sources104=[[6.6,-4,0],[35.8,-25,1],[-625,318,2],[3.8,36,3],[-294,-171,4]];
function ambience104(c){
 for(const [x,z,kind] of sources104){
  const dx=x-c.x,dz=z-c.z,d=Math.hypot(dx,dz);if(d>22)continue;
  const p=(dx*cos(c.yaw)+dz*sin(c.yaw))/Math.max(d,1),g=.036*(1-d/22)**2*acoustics104(c,{x,z});
  if(kind===0&&time6<6){
   for(let i=0;i<5;i++)cue7(202+i%2*72,157,.18,g*.46,p,i*.176,'triangle');
   cue7(692,402,.98,g*.28,p,0,'noise')
  }else if(kind===1&&time6<6){
   for(let j=0;j<3;j++)cue7(1521+224*j,1344,.19,g,p,j*.138);
   cue7(1806,231,.85,g,p,.04,'noise')
  }else if(kind===2&&time6<6)cue7(913,318,1.4,g*.44,p,.2,'noise');
  else if(kind===3&&time6>4)for(let i=0;i<3;i++)cue7(1781,935,.26,g,p,i*.55);
  else if(kind===4)cue7(1041,372,1.87,g,p,0,'noise')
 }
}
function stopSound104(id){
 cue7(isBike9(id)?129:84,38,.37,.053,0,0,'triangle');
 cue7(1470,519,.095,.051,0,.34,'noise');
 if(isBike9(id))cue7(798,274,.12,.034,0,.39)
}
// AABB rejection followed by a circle against each nearby parked vehicle in local space.
function parkedHit104(v,x,z,r){
 for(const o of fleet){
  if(o===v||reborn1012&&crew15?.hideParked(o)||abs(o.x-x)>4+r||abs(o.z-z)>4+r||!!o.deck!==!!v.deck)continue;
  const [,,,,,f,b,w]=spec101[o.type],dx=x-o.x,dz=z-o.z,s=sin(o.yaw),c=cos(o.yaw);
  const lateral=Math.max(0,abs(dx*c+dz*s)-w*.92),along=dx*s-dz*c;
  if(lateral*lateral+(along-clamp(along,-b,f))**2<r*r)return true
 }
 return false
}

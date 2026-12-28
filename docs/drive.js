'use strict';
const deltaAngle=t=>Math.atan2(sin(t),cos(t));
function closestVehicle(){
 let best=null,d=4.15;
 for(let v of fleet){
 if(reborn1012&&crew15?.hideParked(v))continue;
 let dist=Math.hypot(pos.x-v.x,pos.z-v.z);
 if(dist<d&&Math.abs(here5()-surface5(v.x,v.z,v.deck))<1.85){d=dist;best=v}
 }
 return best
}
function usableRoad(x,z,w=0){
 if(fusionActive108()||outside1012(x,z))return Fusion108.usableRoad(x,z,w);
 if(z< -187&&z> -281&&x>-62&&x<1){
 if(pos.deck&&z> -277&&z< -188)return distanceTo5(atas,x,z)<2.29-w*.81;
 if(z> -247&&z< -232&&!pos.deck&&x> -30&&x< -18&&abs(z+239.35)<.48+w)return false;
 }
 if(x> -196&&x< -184&&Math.hypot(x+190,z+217)<4.7+w||x>54&&x<64&&Math.hypot(x-59,z+261)<3.32+w)return false;
 if(occupied(x,z,w))return false;
 if(inSchool(x,z)&&z>315&&z<327&&x< -587)return true;
 if(x>=-630&&x<=-620&&z>316&&z<320)return true;
 if(x> -2&&x<5&&z< -8&&z> -15.2)return true;
 if(x>-3.65&&x<2.29&&z>=13&&z<=30)return true;
 if(x>-14&&x<0&&z>35.4&&z<40.3)return true;
 return segments.some(([a,b,c,d,h,deck])=>(!deck||pos.deck||z< -253||z> -230)&&distLine(x,z,a,b,c,d)<Math.max(.78,h+(h>4?1.6:.64)-w))
}
function laneMatch(x,z){
 if(fusionActive108()||outside1012(x,z))return Fusion108.laneMatch(x,z,512);
 let best=Infinity,out;
 for(let [a,b,c,d,w,deck] of segments){
 if(z> -253&&z< -230&&x> -55&&x<0&&!!deck!==!!pos.deck)continue;
 let u=c-a,v=d-b,t=clamp(((x-a)*u+(z-b)*v)/(u*u+v*v),0,1),X=a+t*u,Z=b+t*v,dist=Math.hypot(X-x,Z-z);
 if(dist<best){best=dist;out={x:X,z:Z,yaw:Math.atan2(u,-v),a:[a,b],b:[c,d],width:w}}
 }
 return out
}
const apart=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
let returning=false;
function directions(){
 if(fusionActive108()||outside1012(pos.x,pos.z)){if(mark9){refresh105();return route105.length?route105.map(p=>p.slice()):[[pos.x,pos.z]]}return [[pos.x,pos.z]];}
 if(mark9){refresh105();return route105.length?route105.map(p=>p.slice()):[[pos.x,pos.z]]}
 if(returning&&Math.hypot(pos.x,pos.z)<2.3)return [[pos.x,pos.z]];
 if(!returning){
 if(Math.hypot(pos.x+628,pos.z-318)<2.81)return [[pos.x,pos.z]];
 if(inSchool(pos.x,pos.z)&&pos.x> -624&&pos.z>314&&pos.z<329)return [[pos.x,pos.z],[Math.min(pos.x,-620),318],[-632,318]];
 }
 const {x,z,a,b}=laneMatch(pos.x,pos.z),start=[x,z],nodes=new Map();
 function node(p){
 let k=p.join(',');
 if(!nodes.has(k))nodes.set(k,{p,edges:[],dist:Infinity});
 return nodes.get(k)
 }
 function join(p,q){let A=node(p),B=node(q);A.edges.push(B);B.edges.push(A)}
 for(let [a,b,c,d] of segments)join([a,b],[c,d]);
 join(start,a);join(start,b);
 let goal=node(returning?[0,0]:[-632,318]),source=node(start);goal.dist=0;
 let unseen=new Set(nodes.values());
 while(unseen.size){
 let n=null;for(let q of unseen)if(!n||q.dist<n.dist)n=q;
 if(n===source||!isFinite(n.dist))break;
 unseen.delete(n);
 for(let e of n.edges){
 let cost=apart(n.p,e.p);
 if(returning&&((n.p[0]===-588&&e.p[0]===-563)||(n.p[0]===-563&&e.p[0]===-588)||n.p[0]===-636&&e.p[0]===-585||n.p[0]===-585&&e.p[0]===-636))cost+=2400;
 if(n.p[0]===-185&&n.p[1]===-208||n.p[0]===47&&n.p[1]===-270)cost+=100;
 let d=n.dist+cost;
 if(d<e.dist){e.dist=d;e.next=n}
 }}
 let steps=[[pos.x,pos.z]];
 for(let n=source;n;n=n.next)if(apart(steps.at(-1),n.p)>.04)steps.push(n.p);
 return steps
}
let leavePorch8=false,steerValue=0,chaseYaw=null,armDistance=0,plan=[],lean=0;
function curvedDrive(raw){
 // Round corners inside their road widths and precompute a braking envelope.
 let v=raw.map(p=>p.slice()),out=[v[0]];
 if(v.length>2&&apart(v[0],v[1])<2.9&&apart(v[1],v[2])>6){
 let f=3.3/apart(v[1],v[2]);v[1]=v[1].map((n,j)=>mix(n,v[2][j],f))
 }
 if(v.at(-1)[0]===-632&&v.at(-1)[1]===318&&v.at(-2)[0]<-622)v.push([-628,318]);
 const add=p=>{if(apart(p,out.at(-1))>.008)out.push(p)};
 for(let i=1;i<v.length-1;i++){
 let prev=v[i-1],p=v[i],next=v[i+1],l=apart(prev,p),m=apart(p,next);
 if(l<.03||m<.03)continue;
 let theta=abs(deltaAngle(Math.atan2(p[0]-prev[0],prev[1]-p[1])-Math.atan2(next[0]-p[0],p[1]-next[1])));
 if(theta<.045){add(p);continue}
 let r=Math.min(l*.42,m*.42,theta>1.95?.65:theta>1?2.25:theta>.55?3.4:5.7);
 let a=p.map((n,j)=>mix(n,prev[j],r/l)),b=p.map((n,j)=>mix(n,next[j],r/m));
 for(let k=0;k<=10;k++){let t=k/10;add(p.map((n,j)=>(1-t)**2*a[j]+2*(1-t)*t*n+t*t*b[j]))}
 }
 add(v.at(-1));plan=out.map(()=>0);
 for(let i=out.length-2;i>=0;i--){
 let a=out[i],b=out[i+1],c=out[i+2],l=apart(a,b);
 let cap=16;
 if(c){
 let angle=abs(deltaAngle(Math.atan2(b[0]-a[0],a[1]-b[1])-Math.atan2(c[0]-b[0],b[1]-c[1])));
 let r=(l+apart(b,c))*.5/Math.max(angle,.0001);
 cap=clamp(Math.sqrt(r*4.1),2.24,16)
 }
 plan[i]=Math.min(cap,Math.sqrt(plan[i+1]**2+9*l))
 }
 return out
}
function lookDownPath(distance){
 let a=navPath[0];
 for(let b of navPath.slice(1)){let d=apart(a,b);if(d>=distance)return [mix(a[0],b[0],distance/d),mix(a[1],b[1],distance/d)];distance-=d;a=b}
 return a
}
function pilotToggle(){
 if(reborn1012&&(outside1012(pos.x,pos.z)||mark9&&outside1012(mark9.x,mark9.z))){pilot=false;notice('Jalan luar kampung · gunakan kemudi manual');return}
 if(fusionActive108()){pilot=false;notice('Mode sumber: ikuti rute peta secara manual · pilot belum divalidasi');return;}
 if(!vehicle||orbit)return;
 if(pilot){pilot=false;speed=0;notice('Kemudi manual')}
 else{
 if(startOff105)return notice('Nyalakan mesin di Ponsel › Garasi');
 routeAt105=-10;navPath=directions();if(navPath.length<=1)return;
 // Do not drive through a row of houses when joining a road from open land.
 const [origin,join]=navPath;
 const length=apart(origin,join);
 if(length>4)for(let s=.4;s<length;s+=.4){
  if(!free81(mix(origin[0],join[0],s/length),mix(origin[1],join[1],s/length),isBike9(vehicle.type)?.32:.78)){
   notice('Akses terhalang. Dekati jalan untuk kemudi otomatis.');return
  }
 }
 navPath=curvedDrive(navPath);if(navPath.length<2)return;if(mark9&&!safePilot105(navPath,vehicle.type)){navPath=directions();notice('Akses sempit atau terhalang · lanjutkan manual');return}pilot=true;speed=Math.max(speed,0);notice(mark9?'Menuju akses terdekat ke pin':returning?'K Teknik lewat Vida · Gerakkan kemudi untuk mengambil alih':'Menuju Al-Muhtadin · Gerakkan kemudi untuk mengambil alih')
 }
 dirty=true
}
function board(v){
 startOff105=!play105.free&&v.fuel105===0;
 bank104=kick104=speedFov104=0;
 leavePorch8=v===fleet[0]&&abs(v.z+13.42)<.1&&abs(v.x-1.28)<.1&&abs(v.yaw-4.63)<.02;
 mountSide8=(pos.x-v.x)*cos(v.yaw)+(pos.z-v.z)*sin(v.yaw)>0?1:-1;
 fetch101(v.type);head101=!startOff105;passenger101=riding107()&&isBike9(v.type);rearDue101=0;mount8=0;dropping8=false;cam8=0;changeSignal8(0);velocity8=bump8=0;braking=false;if(!startOff105)starter8(v.type);
 stop();land();resetFeet81();resetInput();orbit=false;throttle106=lever106=pitchLoad=0;armDistance=0;vehicle=v;chaseYaw=null;lean=steerValue=0;tps=true;speed=driverAim=roll=0;pilot=false;
 pos={x:v.x,z:v.z,yaw:v.yaw,pitch:-.21,deck:layer5(v.x,v.z,v.deck)};
 returning=v.z< -117||v.x< -480&&v.z<218||Math.hypot(v.x+632,v.z-318)<29;
 selected=-1;navPath=directions();updateUI();dirty=true
}
function inside9(x,z){
 if(mosqueSite81(x,z))return true;
 if(shops102.some(([a,b])=>(x-a)**2+(z-b)**2<16))return true;
 return x>1.84&&x<9.68&&z> -8.15&&z<5.62||x>34.31&&x<37.9&&z> -28&&z< -24.68
}
function fitsVehicle9(type,x,z,a){
 const bike=isBike9(type),span=bike?.59:type===5?2.04:1.26,r=bike?.38:type===5?1.03:.88;
 for(let end of [-span,0,span]){
  const X=x+sin(a)*end,Z=z-cos(a)*end;
  if(inside9(X,Z)||!open81(X,Z,r)||occupied(X,Z,r)||hit9(X,Z,r,surface5(X,Z,pos.deck)))return false
 }
 return true
}
function spawn(type){
 if(reborn1012&&crew15?.riding)return notice("Turun dulu");
 let m=laneMatch(pos.x,pos.z);
 if(wide1012()&&!m)m={x:pos.x+9999,z:pos.z,yaw:pos.yaw,width:0};
 const indoor=!fusionActive108()&&inside9(pos.x,pos.z);
 if(indoor&&pos.x>34.31&&pos.x<37.9&&pos.z> -28&&pos.z< -24.68){m=laneMatch(0,pos.z)}
 const offroad=!indoor&&Math.hypot(pos.x-m.x,pos.z-m.z)>m.width+1.5;
 if(offroad)m={x:pos.x,z:pos.z,yaw:pos.yaw};
 let angle=m.yaw;
 if(cos(angle-pos.yaw)<0)angle+=PI;
 let x,z;
 for(let u of [0,3,-3,5,-5,8,-8,11,-11]){
 let a=m.x+u*sin(angle),b=m.z-u*cos(angle);
 if(fitsVehicle9(type,a,b,angle)&&(offroad?free81(a,b,isBike9(type)?.43:1):usableRoad(a,b,.65))&&fleet.every(v=>v===spawned||Math.hypot(a-v.x,b-v.z)>(isBike9(v.type)&&isBike9(type)?1.13:2.91))){
  // V10.9 verifies the complete swept collision footprint at spawn too.
  // Conservative existing parked vehicle avoidance is kept.
  if(typeof Handling109!=='undefined'&&(fusionActive108()||outside1012(a,b))&&!clearance104({type,deck:layer5(a,b,pos.deck)},a,b,angle))continue;
  x=a;z=b;break
 }
 }
 if(x===undefined){notice('Cari tempat terbuka untuk memanggil kendaraan');return}
 if(spawned)fleet.splice(fleet.indexOf(spawned),1);
 spawned={x,z,type,yaw:angle,deck:layer5(x,z,pos.deck)};fleet.push(spawned);board(spawned);return true
}
function park(findSide=true){
 passenger101=false;dropping8=false;changeSignal8(0);
 if(!vehicle)return;
 const v=vehicle;
 if(findSide){

 let w=isBike9(v.type)?.89:1.43,found=false;
 for(let r of [mountSide8*PI/2,-mountSide8*PI/2,PI*.75,-PI*.75,PI,0]){
 let x=v.x+sin(v.yaw+r)*(abs(cos(r))>.5?Math.max(w*1.73,spec101[v.type][6]+.34):w),z=v.z-cos(v.yaw+r)*(abs(cos(r))>.5?Math.max(w*1.73,spec101[v.type][6]+.34):w);
 if(free81(x,z,.23)&&!parkedHit104(v,x,z,.2)&&(!v.deck||distanceTo5(atas,x,z)<2.27)&&!fleet.some(other=>other!==v&&Math.hypot(other.x-x,other.z-z)<(isBike9(other.type)?.73:1.85))){pos.x=x;pos.z=z;found=true;break}
 }
 if(!found){
  for(let r=1.9;r<=4.3&&!found;r+=.55)for(let j=0;j<12;j++){
   const x=v.x+sin(j*PI/6)*r,z=v.z+cos(j*PI/6)*r;
   if(free81(x,z,.22)&&(!v.deck||distanceTo5(atas,x,z)<2.27)&&fleet.every(a=>Math.hypot(a.x-x,a.z-z)>(isBike9(a.type)?1.15:spec101[a.type][6]+.22))){pos.x=x;pos.z=z;found=true;break}
  }
  if(!found){mount8=1;notice('Pindah ke tempat yang lebih lapang untuk turun');return}
 }
 }
 if(findSide)stopSound104(v.type);
 resetInput();resetFeet81();vehicle=null;chaseYaw=null;speed=0;lean=steerValue=0;pilot=false;driverAim=0;stride=0;pos.pitch=tps?-.17:0;dirty=true
}
function useVehicle(){
 if(reborn1012&&crew15?.riding)return crew15.leave();
 if(flying||orbit||auto||dropping8)return;
 stop();
 if(vehicle&&abs(speed)>.4){pilot=false;notice('Berhenti dulu untuk turun');return}
 if(vehicle&&tps&&!dropping8&&!pilot&&abs(speed)<.2){
  dropping8=true;dirty=true;return
 }
 if(vehicle)park();else{let v=closestVehicle();if(v)board(v);else notice('Dekati kendaraan atau pilih dari Garasi')}
 updateUI();dirty=true
}
function perspective(){
 stop();land();orbit=false;
 if(vehicle){
  cam8=(cam8+1)%4;tps=cam8!==1;armDistance=0;
  pos.pitch=[-.21,isBike9(vehicle.type)?(innerWidth>innerHeight*1.9?-.389:-.328):-.26,-.235,-.136][cam8];
  notice(['TPS jauh','Kokpit','TPS dekat','Sinematik'][cam8])
 }else{tps=!tps;pos.pitch=tps?-.18:0}
 driverAim=0;dirty=true;updateUI()
}
function drive(dt,f,s){
 if(orbit||!vehicle)return;
 const sourceHandling109=typeof Handling109!=='undefined'&&fusionActive108();
 const handbrake=held.Space||sourceHandling109&&typeof Mobile109!=='undefined'&&Mobile109.handbrake;
 if(abs(s)<(sourceHandling109?.085:.12))s=0;if(abs(f)<(sourceHandling109?.09:.12))f=0;
 if(f||s||handbrake)pilot=false;
 if(startOff105){pilot=false;f=0}
 if(dropping8){f=s=0;speed=0}
 const v=vehicle,oldSpeed=speed,lastYaw=v.yaw,two=isBike9(v.type),top=models[v.type][3];
 const handling109=!pilot&&sourceHandling109;
 const ratio=Math.min(1,abs(speed)/top);
 if(!handling109&&!pilot&&passenger101&&f>0)f*=.94;
 // A continuous press stops at zero. A second press at rest selects reverse.
 if(f>=0)brakeLatch81=false;
 else if(speed>0)brakeLatch81=true;
 const stopNow=handbrake||brakeLatch81;
 const accel=[5.25,6.75,3.85,3.37,4.7,2.47,5.92,5.55,3.96][v.type]*(1-.29*ratio);
 let slow=handbrake?15.5:brakeLatch81||f*speed<0?10.9:!f?1.65+ratio*1.32:f<0?3.6:accel;
 let target=stopNow?0:clamp(f,-1,1)*(f<0?3.65:top);
 if(pilot){
 let a=[pos.x,pos.z],q=navPath[1];
 target=Math.min(top,plan[0],Math.sqrt(plan[1]**2+9*apart(a,q)),returning&&pos.z< -115&&pos.x>-61?6.5:returning&&pos.x< -160?11:pos.x< -590?11.5:pos.x< -205?8:pos.z>86?6.4:8.6);
 slow=target<speed?7:accel
 }
 // Wet tyres take slightly longer to settle. Keep scripted route timing deterministic.
 const wet=pilot?0:wet104;
 if(stopNow||speed*target<0)slow*=1-.165*wet*ratio;
 const smooth=1-Math.exp(-dt*14);
 if(!handling109){throttle106=mix(throttle106,clamp(f,0,1),smooth);lever106=mix(lever106,stopNow||f*speed<0?1:0,smooth)}
 const response=!s?17:steerValue*s<0?15:(two?12.6:10.9)-4.5*ratio-wet*.7;
 if(!handling109){steerValue=mix(steerValue,clamp(s,-1,1),1-Math.exp(-dt*response));if(!s&&abs(steerValue)<.001)steerValue=0;}
 braking=!!stopNow||speed*target<0||pilot&&speed>target+.2;
 if(!handling109&&!pilot&&!stopNow&&speed*target>0&&abs(target-speed)>.15)
  slow=clamp(slow-Math.sign(speed)*Math.sin(gradeView81(v))*7.2,1.2,10);
 if(!handling109&&!pilot&&!f&&!stopNow&&abs(speed)>.25){
  const grade=Math.sin(gradeView81(v))*Math.sign(speed);
  slow=clamp(slow+grade*7.8,.42,6)
 }
 if(passenger101&&!pilot)slow*=.925;
 if(handling109){
  const q=Handling109.longitudinal({speed,f,dt,type:v.type,top,wet,space:handbrake,latch:brakeLatch81,grade:Handling109.gradeAt(v,surface5),passenger:passenger101,engineOff:startOff105});
  speed=q.speed;brakeLatch81=q.latch;braking=q.braking;throttle106=mix(throttle106,q.throttle,smooth);lever106=mix(lever106,q.lever,smooth);
 }else speed+=clamp(target-speed,-slow*dt,slow*dt);
 if(!drag&&cam8!==3){driverAim*=Math.exp(-dt*(abs(speed)>.5?4:0));if(abs(driverAim)<.001)driverAim=0}
 if(pilot){
 let dist=speed*dt;
 while(navPath.length>1){
 let q=navPath[1],l=apart([pos.x,pos.z],q);
 if(l<=dist+.001){pos.x=q[0];pos.z=q[1];dist-=l;navPath.shift();plan.shift();continue}
 pos.x=mix(pos.x,q[0],dist/l);pos.z=mix(pos.z,q[1],dist/l);break
 }
 navPath[0]=[pos.x,pos.z];
 if(!returning&&!drag&&Math.hypot(pos.x+628,pos.z-318)<7)pos.pitch+=(-.065-pos.pitch)*(1-Math.exp(-dt*2.1));
 if(navPath.length===1){speed=0;pilot=false;dirty=true;notice(mark9?'Tiba di akses terdekat':returning?'Tiba di K Teknik':'Tiba di gerbang Al-Muhtadin')}
 else{
 let q=lookDownPath(1.03+speed*.27),angle=Math.atan2(q[0]-pos.x,pos.z-q[1]);
 v.yaw+=clamp(deltaAngle(angle-v.yaw)*(1-Math.exp(-dt*9)),-2.09*dt,2.09*dt)
 }
 }else{
 let travel=speed*dt;
 // Feed the same light lane assist through the first curve out of the driveway.
 if(s||f<0||pilot)leavePorch8=false;
 if(leavePorch8&&travel>0){
  const angle=deltaAngle(3.09-v.yaw);
  v.yaw+=clamp(angle,-.545*travel,.545*travel);
  steerValue=Math.max(-.89,angle*1.5);
  if(abs(angle)<.02)leavePorch8=false
 }
 // The rider owns the heading off-road. Tight low-speed turns, calmer at speed.
 if(!leavePorch8){
  if(handling109){const q=Handling109.steering({value:steerValue,command:s,speed,top,wet,dt,type:v.type,bike:two,scale:steering9});steerValue=q.value;v.yaw+=q.yawDelta}
  else{const angular=steering9*[1.83,1.74,1.27,1.24,1.42,1.03,2.03,1.66,1.31][v.type]/(1+ratio*ratio*1.16);
   v.yaw+=steerValue*dt*angular*(1-.114*wet*ratio)*clamp(speed/(two?2.62:3.8),-1,1)}
 }
 let n=Math.ceil(abs(travel)/.15);
 const startClear=n&&clearance104(v,pos.x,pos.z,lastYaw);
 if((startClear||handling109&&n)&&!clearance104(v,pos.x,pos.z,v.yaw))v.yaw=lastYaw;
 // Source mode uses the full swept vehicle footprint even after an invalid
 // start. Never permit a narrow center-circle fallback through a wall.
 const ok=(x,z)=>(handling109||startClear?clearance104(v,x,z,v.yaw):free81(x,z,two?.33:.81))&&
  (!pos.deck||deckHeight(z)<.33||distanceTo5(atas,x,z)<(two?2.09:1.65));
 for(let i=0;i<n;i++){
 let u=sin(v.yaw)*travel/n,w=-cos(v.yaw)*travel/n,x=pos.x+u,z=pos.z+w;
 if(ok(x,z)){pos.x=x;pos.z=z}
 else if(abs(w)>.002&&ok(pos.x,z)){pos.z=z;speed*=.91}
 else if(abs(u)>.002&&ok(x,pos.z)){pos.x=x;speed*=.91}
 else{speed=0;break}
 }
 }
 if(abs(speed)>.01||s||abs(driverAim)>.001||pos.yaw!==v.yaw+driverAim||pos.x!==v.x||pos.z!==v.z)dirty=true;
 if(pos.x!==v.x||pos.z!==v.z)trip105(v,Math.hypot(pos.x-v.x,pos.z-v.z));
 dynamics104(dt,v,oldSpeed,deltaAngle(v.yaw-lastYaw)/dt);
 if(pilot)leavePorch8=false;
 if(pilot)steerValue=clamp(deltaAngle(v.yaw-lastYaw)/dt*.46,-1,1);
 let bank=two?clamp(deltaAngle(v.yaw-lastYaw)/dt*speed*.038,-.29,.29):0;
 lean+=(bank-lean)*(1-Math.exp(-dt*6.8));
 if(chaseYaw===null)chaseYaw=v.yaw;
 chaseYaw+=deltaAngle(v.yaw-chaseYaw)*(1-Math.exp(-dt*9));
 if(abs(deltaAngle(v.yaw-chaseYaw))<.0004)chaseYaw=v.yaw;
 if(abs(lean)>.001||chaseYaw!==v.yaw)dirty=true;
 v.x=pos.x;v.z=pos.z;v.deck=pos.deck=layer5(pos.x,pos.z,pos.deck);pos.yaw=(tps?chaseYaw:v.yaw)+driverAim+(cam8===3?.46*sin(townTime*.39):0);roll+=speed*dt/(two?(v.type===1?.305:v.type===6?.276:.256):v.type===5?.356:.297);
 stepBike8(dt,v);
}
let cameraRecovery=.32;
function gradeView81(c){
 if(!vehicle)return 0;
 const a=sin(c.yaw)*2.2,b=-cos(c.yaw)*2.2;
 return Math.atan2(surface5(pos.x+a,pos.z+b,pos.deck)-surface5(pos.x-a,pos.z-b,pos.deck),4.4)*.82
}
function chase(c){
 if(reborn1012&&crew15?.riding){const car=!isBike9(crew15.riding.last.vehicle),d=car?6.7:4.2;const a=sin(c.yaw)*cos(c.pitch),b=cos(c.yaw)*cos(c.pitch);let dist=d;
  for(let s=.65;s<=d;s+=.3){
   const x=c.x-a*s,z=c.z+b*s,y=c.y+.38-s*sin(c.pitch);
   if(!open81(x,z,.18)||hit9(x,z,.16,y)||y<level(z,x)+.3||occupied(x,z,.2)&&floor81(x,z)>y-.2){dist=Math.max(.45,s-.32);break}
  }
  armDistance=dist;c.x-=dist*a;c.z+=dist*b;c.y+=.38-dist*sin(c.pitch);return c}
 if(orbit||flying||auto)return c;
 if(!tps){
 if(vehicle){
 c.pitch+=gradeView81(c);
 const bike=isBike9(vehicle.type);
 c.y=here5()+(bike?1.55:vehicle.type===4?1.31:1.48);
 if(bike&&library101[vehicle.type][0]){c.y=here5()+1.48+bump8*.63;c.zoom=innerWidth<innerHeight?.535:innerWidth/innerHeight>1.9?.723:.78}
 if(!bike){
  c.x+=.36*cos(vehicle.yaw);c.z+=.36*sin(vehicle.yaw);
  c.y=here5()+(vehicle.type===5?1.78:vehicle.type===4?1.265:1.398)+bump8*.64;
  c.zoom=innerWidth<innerHeight?.61:.87
 }
 if(bike){c.x-=sin(vehicle.yaw)*.164;c.z+=cos(vehicle.yaw)*.164}
 if(typeof Handling109!=='undefined'&&fusionActive108())c.y+=contactHeight104(vehicle.x,vehicle.z,vehicle.deck)-surface5(vehicle.x,vehicle.z,vehicle.deck);
 }
 return c
 }
 let car=vehicle&&!isBike9(vehicle.type),d=vehicle&&cam8===2?(car?4.55:2.47):vehicle&&cam8===3?(car?7.32:5.02):car?(vehicle.type===5?8.8:6.45):vehicle?4.32:3.27;
 let pitch=clamp(pos.pitch+gradeView81(c),-1.24,vehicle?.13:.34),a=sin(pos.yaw)*cos(pitch),b=-cos(pos.yaw)*cos(pitch);
 if(vehicle&&typeof Handling109!=='undefined'&&(fusionActive108()||outside1012(pos.x,pos.z))){
  const visualOffset=contactHeight104(pos.x,pos.z,pos.deck)-surface5(pos.x,pos.z,pos.deck);
  const baseY=here5()+visualOffset+(car?1.31:1.13),blocked=(x,z,y,r)=>{
   if(!open81(x,z,r)||hit9(x,z,r,y))return true;
   if(!occupied(x,z,r))return false;
   return [[0,0],[r,0],[-r,0],[0,r],[0,-r]].some(([a,b])=>floor81(x+a,z+b)>y-r);
  };
  // Restore the V10.7 widescreen view bias before sweeping, never push the
  // camera after its collision result. Use visible ground for vertical clearance.
  const wanted=innerWidth>innerHeight*1.84&&innerHeight<550&&pitch<0?Math.max(-1.24,pitch-.079):pitch;
  const q=Handling109.chase({x:pos.x,z:pos.z,baseY,yaw:pos.yaw,pitch:wanted,distance:d,previousDistance:armDistance,recovery:cameraRecovery,car,terrain:(x,z)=>contactHeight104(x,z,false),blocked});
  armDistance=q.distance;
  if(q.clear)return {...c,x:q.x,z:q.z,y:q.y,pitch:q.pitch,zoom:innerWidth<innerHeight?.77:.94};
  // Invalid shoulder anchor: use a safe camera point above the current
  // floor rather than pushing the camera through a mapped footprint.
  return {...c,x:pos.x,z:pos.z,y:Math.max(here5()+visualOffset+1.65,floor81(pos.x,pos.z)+.35),pitch:pos.pitch,zoom:innerWidth<innerHeight?.77:.94};
 }
 for(let u=.5;u<=d;u+=.2)if(hit9(pos.x-u*a,pos.z-u*b,.22,here5()+1-u*sin(pitch))||occupied(pos.x-u*a,pos.z-u*b,.23)&&floor81(pos.x-u*a,pos.z-u*b)>here5()+.92-u*sin(pitch)){d=Math.max(.44,u-.24);break}
 // If the chase arm collapses against a wall, lift it over the roof.
 const tight=vehicle&&d<(car?3.2:1.35);
 armDistance=armDistance?Math.min(d,armDistance+Math.max(.01,d-armDistance)*cameraRecovery):d;d=armDistance;
 let y=here5()+(car?1.31:1.13)-d*sin(pitch);
 if(tight){
  y=here5()+(car?vehicle.type===5?4.75:3.74:2.45);
  pitch=-Math.atan2(y-here5()-.87,Math.max(d,.48))
 }
 if(!tight&&innerWidth>innerHeight*1.84&&innerHeight<550&&pitch<0){pitch-=.079;y+=.14}
 return {...c,x:pos.x-d*a,z:pos.z-d*b,y:Math.max(y,level(pos.z-d*b,pos.x-d*a)+.42),pitch,zoom:innerWidth<innerHeight?.77:.94}
}
function syncSpeed8(){
 const el=$('#speed'),value=(speed<0?'R ':'')+Math.round(abs(speed)*3.6);
 if(el.textContent!==value)el.textContent=value
}
function hud(){engine();
 let nearest=Infinity,name='Padurenan';
 for(let p of places){let d=Math.hypot(p[2]-pos.x,p[3]-pos.z);if(d<nearest){name=p[0];nearest=d}}
 if(nearest>35)name=location5(pos.x,pos.z)||(pos.x<-585?'Raya Narogong':pos.x<-212&&pos.z<296?'Gang kampung':pos.x<0&&pos.x>=-212&&pos.z>95&&pos.z<267?'Jalan Saba':'Padurenan');
 if(pos.z< -226&&pos.z> -255&&pos.x> -49&&pos.x<2)name=pos.deck?'Atas jembatan':'Kolong jembatan';
 if(fusionActive108()||outside1012(pos.x,pos.z))name=fusionRoadName108(pos.x,pos.z);
 if($('#placeName').textContent!==name)$('#placeName').textContent=name;
 let available=!orbit&&!flying&&!auto,near=vehicle||closestVehicle();
 $('#ride').hidden=!available||!near;
 if(typeof document.getElementById==='function'){
  if(!fusionActive108()||retainedNear108(pos.x,pos.z)){findNeighbour7();prompt104()}else{$('#greet7').hidden=true;$('#near104').hidden=true}$('#horn7').hidden=!available||!vehicle
 }
 if(near){
 const caption=vehicle?'Turun':'Naik '+(near.type===0&&near.paint8?'Stylo '+['krem','hijau','burgundi','biru','grafit'][near.paint8]:models[near.type][0]);
 if($('#rideText').textContent!==caption){
 $('#rideText').textContent=caption;
 $('#rideMark').innerHTML=icon(vehicle?'walk':isBike9(near.type)?'ride':'car');
 $('#ride').setAttribute?.('aria-label',caption)
 }
 }
 $('#dash').hidden=!available||!vehicle;
 if(vehicle&&available){
 if(!pilot){
  if(mark9){refresh105();navPath=route105}
  else if(navPath[0]?.[0]!==pos.x||navPath[0]?.[1]!==pos.z||!navPath.length)navPath=routeHUD106()
 }
 let dist=navPath.reduce((a,p,i)=>i?a+apart(p,navPath[i-1]):0,0);
 if($('#area').textContent!==name)$('#area').textContent=name;
 syncSpeed8();
 $('#assist').textContent=pilot?'Stop otomatis':dist<3?(mark9&&!route105.length?'Jalur terputus':'Sudah tiba'):mark9?'Ke pin':returning?'Ke K Teknik':'Ke Al-Muhtadin';
 $('#target5').textContent=mark9?'Lepas pin':returning?'⇄  Ke sekolah':'⇄  Ke K Teknik';
 $('#assist').disabled=dist<3&&!pilot;$('#assist').classList.toggle('active',pilot);
 $('#distance').textContent=startOff105?'Mesin mati':Math.round(dist)+' m'+(play105.free?'':' · '+Math.ceil(vehicle.fuel105??100)+'%');
 if(fusionActive108()||outside1012(pos.x,pos.z)){$('#assist').textContent='Kemudi manual';$('#assist').disabled=true;$('#target5').textContent=mark9?'Lepas pin':'Set pin di peta';$('#distance').textContent=startOff105?'Mesin mati':mark9&&route105.length>1?Math.round(dist)+' m · OSM':'Peta sumber · manual'}
 }
 $('#signals8').hidden=!vehicle||orbit||flying||auto;
 $('#beam101').setAttribute?.('aria-pressed',String(head101));
 $('#rideAlong101').hidden=!vehicle||!isBike9(vehicle.type)||!available;
 $('#rideAlong101').setAttribute?.('aria-pressed',String(passenger101));
 $('#camera').textContent=vehicle?['FPS','TPS+','Film','TPS'][cam8]:tps?'FPS':'TPS';$('#camera').title=vehicle?'Kamera berikutnya (C)':tps?'Pakai kamera orang pertama (C)':'Pakai kamera orang ketiga (C)';
 $('#camera').hidden=orbit||flying||auto;
 document.body.classList.toggle('driving',!!vehicle&&!orbit);
}
let motorAudio=null;
function engine(){
 if(!singing||!audio||onHome)return;
 if(!motorAudio){
 let osc=audio.createOscillator(),g=audio.createGain(),filter=audio.createBiquadFilter();
 osc.type='sawtooth';filter.frequency.value=245;g.gain.value=0;
 osc.connect(filter);filter.connect(g);g.connect(audio.destination);osc.start();
 const bass=audio.createOscillator(),mix=audio.createGain();
 bass.type='triangle';bass.connect(mix);mix.connect(filter);bass.start();
 motorAudio={osc,g,bass,mix,filter}
 }
 let t=audio.currentTime;
 motorAudio.g.gain.setTargetAtTime(vehicle&&!startOff105?.033*prefs103.engines/70:0,t,.05);
 let rev=vehicle?Math.min(1,abs(speed)/models[vehicle.type][3]):0;
 if(vehicle){
  const id=vehicle.type,cvt=[0,6,7].includes(id),diesel=id===5;
  const gears=[1,6,5,4,5,5,1,1,5][id],load=cvt?Math.sqrt(rev):Math.min(.999,rev)*gears%1;
  const hz=pitchHz9[id]+rev*[69,145,47,41,64,32,88,71,54][id]+load*(cvt?51:diesel?19:37);
  motorAudio.osc.type=id===1||id===6?'sawtooth':diesel?'square':'triangle';
  motorAudio.osc.frequency.setTargetAtTime(hz,t,.069);
  motorAudio.bass.frequency.setTargetAtTime(hz*(diesel?.5:id===1?2.014:.996),t,.083);
  motorAudio.mix.gain.setTargetAtTime(diesel?.69:.38,t,.085);
  motorAudio.filter.frequency.setTargetAtTime((diesel?172:id===1?429:266)+rev*284,t,.084)
 }
}
function startVida(){
 if(fusionActive108()){sourceStart108(-360,-138,true);return}
 setPin105(null);go(16);if(!spawn(0))return;returning=true;pilotToggle();updateUI()
}
function initDrive(){
 $('#return5').onclick=startVida;
 $('#target5').onclick=()=>{pilot=false;speed=0;if((fusionActive108()||outside1012(pos.x,pos.z))&&!mark9){menu('#mapPane9');$('#openMap9').click();return}if(mark9)setPin105(null);else returning=!returning;navPath=directions();dirty=true;updateUI()};
 $('#ride').onclick=useVehicle;$('#camera').onclick=perspective;$('#assist').onclick=pilotToggle;
 $('#garage').onclick=()=>menu('#garagePane');
 models.forEach(([name,kind,col,top],i)=>{
 let b=document.createElement('button');b.className='choice';
 let wheel='<g fill="#20332f"><circle cx="16" cy="31" r="7"/><circle cx="57" cy="31" r="7"/></g><g fill="#e4ede1"><circle cx="16" cy="31" r="3"/><circle cx="57" cy="31" r="3"/></g>';
 let iconID=[0,1,2,3,4,2,0,0,4][i];let shape=['M8 25Q9 17 29 18L35 27H44L48 20 44 10H52L61 22H53L48 31H30L23 24Z','M3 15L25 20 38 13 47 15 52 8 64 19 51 22 44 30 30 28Z','M3 18H38V9H56L65 18 69 21V30H3Z','M3 31V12Q3 7 10 7H54L68 19V31Z','M4 31V16L10 10H43L56 20 68 23V31Z'][iconID];
 b.innerHTML='<svg viewBox="0 0 74 42" aria-hidden="true">'+(iconID<2?wheel:'')+'<path fill="#'+col.toString(16).padStart(6,'0')+'" d="'+shape+'"/>'+(iconID>=2?'<path fill="#315567" d="'+['M41 11H55L61 18H41Z','M7 10H20V19H7ZM23 10H37V19H23ZM40 10H54L63 19H40Z','M11 12H25V20H8ZM28 12H42L52 20H28Z'][iconID-2]+'"/>'+wheel:'<path stroke="#253732" stroke-width="3" d="M10 17H28M43 9H50L57 31"/>')+'</svg><span>'+name+'<small>'+kind+' · '+Math.round(top*3.6)+' km/jam</small></span><b>Naik</b>';
 b.onclick=()=>spawn(i);$('#garagePane').append(b)
 })
}

// Independent pointer capture keeps simultaneous turning and braking reliable.
let split81=true,brakeLatch81=false;
const fingers81=new Map();
function clearPads81(){
 fingers81.clear();brakeLatch81=false;
 document.querySelectorAll('[data-pedal]').forEach(el=>el.classList.toggle('pressed',false))
}
function readPads81(){
 let gas=false,brake=false,left=false,right=false;
 for(const action of fingers81.values()){
  gas||=action==='gas';brake||=action==='brake';
  left||=action==='left';right||=action==='right'
 }
 return [brake?-1:gas?1:0,Number(right)-Number(left)]
}
function controls81(){
 const pref=$('#controls81');
 try{split81=localStorage.getItem('padurenan-controls')!=='stick'}catch{}
 pref.value=split81?'split':'stick';
 pref.onchange=()=>{
  split81=pref.value==='split';resetInput();updateUI();
  try{localStorage.setItem('padurenan-controls',pref.value)}catch{}
 };
 for(const el of document.querySelectorAll('[data-pedal]')){
  el.oncontextmenu=e=>e.preventDefault();
  el.onpointerdown=e=>{
   if(!vehicle||orbit||e.button!==0)return;
   e.preventDefault();el.setPointerCapture(e.pointerId);
   fingers81.set(e.pointerId,el.dataset.pedal);el.classList.toggle('pressed',true);
   pilot=false;dirty=true
  };
  el.onpointerup=el.onpointercancel=el.onlostpointercapture=e=>{
   if(!fingers81.delete(e.pointerId))return;
   const down=[...fingers81.values()].includes(el.dataset.pedal);
   if(el.dataset.pedal==='brake'&&!down)brakeLatch81=false;
   el.classList.toggle('pressed',down)
  }
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden){stopCall107();resetInput()}})
}

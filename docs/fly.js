'use strict';
let flying=false,alt=18,lift=0;
function nearestLane(x,z){
 let best=Infinity,point=[0,0];
 if(x>=44&&x<=82&&z>=-59&&z<=1)return [x,z];
 for(const [a,b,c,d] of segments){
 let u=c-a,v=d-b,t=clamp(((x-a)*u+(z-b)*v)/(u*u+v*v),0,1),X=a+t*u,Z=b+t*v;
 if(!valid(X,Z))continue;let dist=Math.hypot(X-x,Z-z);
 if(dist<best){point=[X,Z];best=dist}
 }
 return point
}
function land(){
 if(!flying)return;
 [pos.x,pos.z]=nearestLane(pos.x,pos.z);pos.deck=layer5(pos.x,pos.z,distanceTo5(atas,pos.x,pos.z)<1);pos.pitch=.01;flying=false;selected=-1;lift=0;dirty=true
}
function fly(){
 park(false);stop();if(flying)land();else{
 if(orbit)pos.yaw=az;
 orbit=false;flying=true;alt=18;pos.pitch=-.68;selected=-1;
 notice(innerWidth>800?'Terbang · WASD untuk bergerak, E naik dan Q turun':'Gunakan joystick dan tombol naik atau turun')
 }
 updateUI();dirty=true
}
function changeAltitude(v){alt=clamp(alt+v,13,85);dirty=true}
function attachFlight(){
 $('#fly').onclick=fly;
 for(let [el,dir] of [[$('#up'),1],[$('#down'),-1]]){
 el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);lift=dir;changeAltitude(.85*dir)};
 el.onlostpointercapture=el.onpointercancel=el.onpointerup=()=>lift=0;
 el.onclick=e=>{if(!e.detail)changeAltitude(3*dir)}
 }
 $('#crowd').onchange=e=>{peopleOn=e.target.checked;dirty=true};
 $('#sensitivity').oninput=e=>{$('#gain').textContent=e.target.value+'%'}
}

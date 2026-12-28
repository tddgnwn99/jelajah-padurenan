'use strict';
// Keep a compact subset of the static mesh before the renderer releases its CPU copy.
// Each 4 m bin references projected triangles, so roofs, crowns and overpasses
// remain separate surfaces even when they share the same XZ coordinate.
const surfaces81=new Map();
let faces81,faceCount81=0;
function indexFloors81(){
 surfaces81.clear();faceCount81=0;
 let buf=new Float32Array(16384*9);
 for(const cell of cells.values()){
  if(cell.d>1)continue;
  const a=cell.data;
  for(let i=0;i<cell.used*10;i+=10){
   const x=a[i],y=a[i+1],z=a[i+2],u=a[i+3]-x,v=a[i+5]-z,p=a[i+6]-x,q=a[i+8]-z;
   const det=u*q-v*p;
   if(abs(det)<.12)continue;
   const h=a[i+4]-y,k=a[i+7]-y;
   if(abs(h*q-v*k)+abs(u*k-h*p)>abs(det)*4)continue;
   if(y-level(z,x)<.066&&a[i+4]-level(a[i+5],a[i+3])<.066&&a[i+7]-level(a[i+8],a[i+6])<.066)continue;
   const j=faceCount81++*9;
   if(j===buf.length){let b=new Float32Array(j*2);b.set(buf);buf=b}
   buf[j]=x;buf[j+1]=y;buf[j+2]=z;
   buf[j+3]=q/det;buf[j+4]=-p/det;buf[j+5]=h;
   buf[j+6]=-v/det;buf[j+7]=u/det;buf[j+8]=k;
   const x1=Math.floor((x+Math.max(0,u,p))/4),z1=Math.floor((z+Math.max(0,v,q))/4);
   for(let m=Math.floor((x+Math.min(0,u,p))/4);m<=x1;m++)
    for(let n=Math.floor((z+Math.min(0,v,q))/4);n<=z1;n++){
     const key=m+4096*n;let bin=surfaces81.get(key);
     if(!bin)surfaces81.set(key,bin=[]);
     bin.push(j)
    }
  }
 }
 faces81=buf.slice(0,faceCount81*9);
 for(const [k,b] of surfaces81)surfaces81.set(k,new Uint32Array(b))
}
function floor81(x,z,ceiling=Infinity){
 const a=faces81,bin=surfaces81.get(Math.floor(x/4)+4096*Math.floor(z/4));
 let y=Math.max(level(z,x),wide1012()?roofSource108(x,z,ceiling):-Infinity);
 if(!bin)return y;
 for(let j of bin){
  let X=x-a[j],Z=z-a[j+2],s=X*a[j+3]+Z*a[j+4],t=X*a[j+6]+Z*a[j+7];
  if(s<-.00001||t<-.00001||s+t>1.00001)continue;
  let h=a[j+1]+s*a[j+5]+t*a[j+8];
  if(h>y&&h<=ceiling)y=h
 }
 return y
}
let flying=false,lift=0,feet81=null,fall81=0,climb81=0,lastJump81=-Infinity;
function resetFeet81(){
 feet81=null;fall81=climb81=lift=0;lastJump81=-Infinity
}
function open81(x,z,r){
 return wide1012()?Math.hypot(x,z)+Math.max(0,r)<=5000:x>=-960+r&&x<=640-r&&z>=-640+r&&z<=760-r
}
function free81(x,z,r){
 if(!open81(x,z,r)||occupied(x,z,r)||(!fusionActive108()||(retainedNear108(x,z,r)||Math.hypot(x,z)<40))&&hit9(x,z,r,vehicle?surface5(x,z,pos.deck):here5()))return false;
 if(fusionActive108()||outside1012(x,z))return !fusionLayerBlocked108(x,z,r)&&!sourceLifeHit108(x,z,r);
 if(!pos.deck&&x> -30-r&&x< -18+r&&abs(z+239.35)<.48+r)return false;
 return true
}
function valid(x,z){
 if(!open81(x,z,.19))return false;
 if(free81(x,z,.19))return true;
 // An elevated walker can cross a roof without colliding with its footprint.
 const y=here5();
 return y>level(z,x)+1.55&&floor81(x,z,y+.35)>level(z,x)+1.35
}
function tickFeet81(dt){
 if(vehicle||auto||orbit)return;
 const {x,z}=pos,old=here5();
 if(flying){
  const dir=clamp(lift+Number(!!(held.KeyE||held.Space))-Number(!!(held.KeyQ||held.ShiftLeft||held.ShiftRight)),-1,1);
  climb81=mix(climb81,dir*(held.KeyX?20:7.6),1-Math.exp(-dt*(dir?10:22)));
  if(abs(climb81)<.01)climb81=0;
  changeAltitude(climb81*dt)
 }else{
  let y=floor81(x,z,old+.34);
  if(old>y+.012||fall81<0){
   fall81=Math.min(32,fall81+dt*19);
   feet81=Math.max(y,old-fall81*dt);
   if(feet81===y)fall81=0
  }else{feet81=y;fall81=0}
  pos.deck=feet81>level(z,x)+.2&&layer5(x,z,true)&&distanceTo5(atas,x,z)<2.9
 }
 if(abs(old-here5())>.00001)dirty=true
}
function land(){
 if(!flying)return;
 flying=false;selected=-1;lift=climb81=fall81=0;armDistance=0;walking6=[0,0];endStick();
 pos.pitch=clamp(pos.pitch,-1.15,tps?.13:1.36);
 dirty=true
}
function fly(){
 if(reborn1012&&crew15?.riding)return notice("Turun dulu");
 const y=here5();
 park(false);stop();resetInput();
 if(flying)land();else{
  if(orbit)pos.yaw=az;
  orbit=false;flying=true;feet81=y+1.2;fall81=climb81=0;selected=-1;
  notice(innerWidth>930?'Spasi naik · Shift turun · X cepat · F mendarat':'Tahan + atau − untuk mengatur ketinggian')
 }
 updateUI();dirty=true
}
function changeAltitude(v){
 if(!flying)return;
 const y=here5(),ground=floor81(pos.x,pos.z,y+.18);
 feet81=Math.max(ground,y+v);
 if(feet81!==y)dirty=true
}
function jump81(now){
 if(now-lastJump81<320){fly();lastJump81=-Infinity;return}
 lastJump81=now;
 if(!flying&&!fall81)fall81=vault107()?-8.03:-4.7
}
function attachFlight(){
 $('#fly').onclick=fly;
 for(let [el,dir] of [[$('#up'),1],[$('#down'),-1]]){
  el.onpointerdown=e=>{e.preventDefault();el.setPointerCapture(e.pointerId);lift=dir;changeAltitude(.14*dir)};
  el.onlostpointercapture=el.onpointercancel=el.onpointerup=()=>{if(lift===dir)lift=0};
  el.onclick=e=>{if(!e.detail)changeAltitude(dir)}
 }
 $('#crowd').onchange=e=>{peopleOn=e.target.checked;dirty=true};
 $('#sensitivity').oninput=e=>{$('#gain').textContent=e.target.value+'%'}
}

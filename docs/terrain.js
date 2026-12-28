'use strict';
// Relative visual profile, local vertical datum. No surveyed elevations are available.
const grades=[[-660,.84],[-440,.91],[-322,.48],[-174,.25],[-155,.85],[-143,2.7],[-134,3.81],[-100,2.24],[-86,.74],[-78,.39],[-64,1.04],[-48,1.24],[-35,1.83],[-17,1.94],[6,2.03],[20,2.51],[31,2.48],[41,2.09],[56,2.02],[74,1.84],[89,1.65],[111,1.9],[145,2.32],[188,1.55],[221,1.74],[255,2.42],[290,2.21],[345,2.39],[386,2.85],[453,3.69],[800,3.69]];
// Cross slopes are approximate. Preserve flat water and flat school forecourt.
const relief=[[-1000,.68],[-597,.68],[-518,.37],[-489,.45],[-479,.45],[-431,.32],[-412,.27],[-348,0],[-221,0],[-174,.28],[-118,.44],[-65,.12],[-36,0],[15,0],[44,.39],[84,.39],[141,.18],[283,.64],[350,.45],[425,1.3],[650,1.3]];
function lateral(x){
 if(x>=-36&&x<=15)return 0;
 for(let i=1;i<relief.length;i++)if(x<=relief[i][0]){
 let [a,u]=relief[i-1],[b,v]=relief[i];return mix(u,v,clamp((x-a)/(b-a),0,1))}
 return .18
}
function level(z,x=0){return reborn1012?height1012(x,z):fusionActive108()?Fusion108.height(x,z,legacyLevel108):legacyLevel108(z,x)}
function legacyLevel108(z,x=0){
 let h=elevation(z);
 // Low banks around Tirta Utama, higher ground on the Padurenan side.
 if(x< -174&&x> -489&&z< -78&&z> -174){
 // The descent starts just beyond the Siliwangi junction.
 const ramp=x< -479?(x+489)*.005:x< -431?.05+(x+479)*.0175:.89+(x+431)*.11/19;
 const t=Math.min(1,ramp,(-174-x)/47,(-78-z)/8,(z+174)/19);
 h=mix(h,.25+Math.max(0,z+155)*.14/77,t);
 }
 return h+lateral(x)
}
function elevation(z){
 for(let i=1;i<grades.length;i++)if(z<=grades[i][0]){
 const a=grades[i-1],b=grades[i];return mix(a[1],b[1],(z-a[0])/(b[0]-a[0]))}
 return 1.9
}
let groundPass=false,platform=null;
function liftTriangle(a,b,c,color,f){
 if(reborn1012)return conform1012(a,b,c,color,f);
 let leftX=Math.min(a[0],b[0],c[0]),rightX=Math.max(a[0],b[0],c[0]);
 for(let i=1;i<relief.length-1;i++){
 let x=relief[i][0];if(x<=leftX+.00001||x>=rightX-.00001)continue;
 let A=[],B=[],v=[a,b,c];
 for(let j=0;j<3;j++){
 let p=v[j],q=v[(j+1)%3];
 if(p[0]<=x)A.push(p);if(p[0]>=x)B.push(p);
 if((p[0]-x)*(q[0]-x)<0){
 let t=(x-p[0])/(q[0]-p[0]),z=mix(p[2],q[2],t),h=[x,mix(p[1]-level(p[2],p[0]),q[1]-level(q[2],q[0]),t)+level(z,x),z];A.push(h);B.push(h)
 }}
 for(let r of [A,B])for(let j=2;j<r.length;j++)liftTriangle(r[0],r[j-1],r[j],color,f);
 return
 }
 // Cut ground, markings, shoulders and surface detail at the very same grade breaks.
 let lo=Math.min(a[2],b[2],c[2]),hi=Math.max(a[2],b[2],c[2]);
 for(let k=1;k<grades.length-1;k++){
 let z=grades[k][0];if(z<=lo+.00001||z>=hi-.00001)continue;
 let left=[],right=[],v=[a,b,c];
 for(let i=0;i<3;i++){
 let p=v[i],q=v[(i+1)%3];
 if(p[2]<=z)left.push(p);if(p[2]>=z)right.push(p);
 if((p[2]-z)*(q[2]-z)<0){
 let t=(z-p[2])/(q[2]-p[2]),h=[mix(p[0],q[0],t),mix(p[1]-level(p[2],p[0]),q[1]-level(q[2],q[0]),t)+level(z,mix(p[0],q[0],t)),z];
 left.push(h);right.push(h)
 }}
 for(let part of [left,right])for(let j=2;j<part.length;j++)liftTriangle(part[0],part[j-1],part[j],color,f);
 return
 }
 // The slope under the Vida ramp varies across the lane. Subdivide only
 // affected ground and road triangles until their heights agree within 6 mm.
 if(rightX> -489&&leftX< -174&&lo< -78&&hi> -174)return fitRamp102(a,b,c,color,f,0);
 staticTri(a,b,c,color,f)
}
function fitRamp102(a,b,c,color,f,n){
 if(n<10){
  const p=[a,b,c];
  let error=.006,edge=-1,mid;
  for(let j=0;j<3;j++){
   const u=p[j],v=p[(j+1)%3],x=(u[0]+v[0])*.5,z=(u[2]+v[2])*.5;
   const delta=level(z,x)-(level(u[2],u[0])+level(v[2],v[0]))*.5;
   if(abs(delta)>error){error=abs(delta);mid=[x,(u[1]+v[1])*.5+delta,z];edge=j}
  }
  if(edge>=0){
   const q=p[(edge+2)%3];
   fitRamp102(p[edge],mid,q,color,f,n+1);
   fitRamp102(mid,p[(edge+1)%3],q,color,f,n+1);return
  }
 }
 staticTri(a,b,c,color,f)
}
const lots=[];
function block(x,z,w,d,r){lots.push([x,z,w,d,r])}
// A 2 m margin in local space covers ordinary footsteps and vehicle queries.
let lotIndex10;
function indexLots10(){
 lotIndex10=new Map();
 for(const b of reborn1012?lots.flatMap(b=>rooms15.get(b)||[b]):lots){
  const [x,z,w,d,r]=b,u=abs(cos(r)),v=abs(sin(r));
  const a=(w/2+2)*u+(d/2+2)*v,h=(w/2+2)*v+(d/2+2)*u;
  for(let i=Math.floor((x-a)/16);i<=Math.floor((x+a)/16);i++)
   for(let j=Math.floor((z-h)/16);j<=Math.floor((z+h)/16);j++){
    const key=i*4096+j;
    if(!lotIndex10.has(key))lotIndex10.set(key,[]);
    lotIndex10.get(key).push(b)
   }
 }
}
function occupied(x,z,e=0){
 if(wide1012()&&Fusion108.occupied(x,z,e))return true;
 const list=lotIndex10&&e<=2?lotIndex10.get(Math.floor(x/16)*4096+Math.floor(z/16)):lots;
 return !!list&&list.some(([a,b,w,d,r])=>abs((x-a)*cos(r)-(z-b)*sin(r))<w/2+e&&abs((x-a)*sin(r)+(z-b)*cos(r))<d/2+e)}

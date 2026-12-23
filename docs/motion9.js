'use strict';
// The same CPU skin feeds the existing batched renderer and Canvas fallback.
// Only the player needs the full rig. Distant residents use the lighter walker.
let actor9,run9=0,air9=0,impact9=0,heading9=null,wasFalling9=0,hornUntil9=0,boost9=false;
function readActor9(data){
 const dv=new DataView(data),u=i=>dv.getUint32(i,true);
 if(u(0)!==0x46546c67||u(8)!==data.byteLength)throw Error('GLB');
 const model=JSON.parse(new TextDecoder().decode(new Uint8Array(data,20,u(12))));
 const mesh=model.meshes[0].primitives[0],a=mesh.attributes;
 function get(id,T,n){
  const acc=model.accessors[id],v=model.bufferViews[acc.bufferView];
  return new T(data,u(12)+28+v.byteOffset,acc.count*n)
 }
 const vertices=get(a.POSITION,Float32Array,3),joints=get(a.JOINTS_0,Uint8Array,4);
 const ib=get(model.skins[0].inverseBindMatrices,Float32Array,16);
 for(let i=0;i<vertices.length;i+=3){
  const b=joints[i/3*4]*16;
  for(let j=0;j<3;j++)vertices[i+j]+=ib[b+12+j]
 }
 return {vertices,joints,points:new Float32Array(vertices.length),color:get(a.COLOR_0,Uint8Array,4),indices:get(mesh.indices,Uint16Array,1),bones:model.skins[0].joints.map(()=>new THREE.Matrix4())}
}
const jackets10=[0x138473,0xbc5037,0x385b9f,0xe4a336];
let jacket10=0;
function dress10(index){
 jacket10=index;
 if(!actor9)return;
 const base=actor9.baseColor??=actor9.color.slice(),c=jackets10[index];
 actor9.color.set(base);
 if(!index)return;
 for(let i=0;i<base.length;i+=4){
  const q=base[i+1]/132;
  if(abs(base[i]-19*q)>1.2||abs(base[i+2]-115*q)>1.2||q<.3)continue;
  for(let k=0;k<3;k++)actor9.color[i+k]=Math.min(255,Math.round((c>>(16-8*k)&255)*q))
 }
}
async function loadActor9(){
 if(!globalThis.DecompressionStream||typeof THREE==='undefined')return;
 try{
  const response=await fetch('walker9.glb.gz?v=90');
  if(!response.ok)throw Error(response.status);
  let data=await response.arrayBuffer();
  if(new Uint8Array(data)[0]===31)data=await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  actor9=readActor9(data);dress10(jacket10);dirty=true
 }catch(err){console.warn('Karakter ringan aktif',err)}
}
function animate9(dt,s,f){
 const t=1-Math.exp(-12*dt);
 if(fall81===0&&wasFalling9>1)impact9=Math.min(.18,wasFalling9*.019);
 wasFalling9=fall81;impact9*=Math.exp(-dt*10);
 air9=mix(air9,!flying&&fall81?1:0,t);
 run9=mix(run9,(boost9||held.ShiftLeft)&&!flying&&gait>.2?1:0,t);
 const aim=pos.yaw+(!vehicle&&Math.hypot(s,f)>.06?Math.atan2(s,f):0);
 if(heading9===null)heading9=aim;
 heading9+=deltaAngle(aim-heading9)*t;
 if(impact9>.001||air9>.01||abs(deltaAngle(aim-heading9))>.005)dirty=true
}
let euler9;
function person9(x,z,y,r,boarding=0,sit=false){
 euler9??=new THREE.Euler();
 const {vertices:v,points:p,color,joints,indices,bones}=actor9;
 const act=sit||boarding?'':photo9?pose104:gesture104;
 const phase=stride,walk=(sit||act&&photo9)?0:gait*(1-air9),run=run9*walk;
 const idle=(1-walk)*(1-air9)*(1-boarding);
 const bob=walk*.023*cos(phase*2)+idle*(.007*sin(townTime*2.48)+.003*sin(townTime*1.15));
 const hip=(sit?.573:.91)+bob-.04*run-impact9-.06*air9-.24*boarding;
 const lean=.035+.009*idle*sin(townTime*2.48)+.154*run+.27*impact9+.19*boarding;
 const twist=.128*sin(phase)*walk;
 const sway=(sit?0:1-walk)*(1-air9)*sin(townTime*1.38)*.034;
 const bank=clamp(deltaAngle(pos.yaw-r),-.45,.45)*walk*.16;
 function pose(i,x,y,z,pitch=0,yaw=0,roll=0){
  bones[i].makeRotationFromEuler(euler9.set(pitch,yaw,roll,'YXZ')).setPosition(x,y,z)
 }
 pose(0,0,hip,0,0,-twist*.48);
 pose(1,0,hip+.07,0,lean,twist,.026*sin(phase)*walk+sway-bank);
 pose(2,0,hip+.566,.506*sin(lean),act==='phone'?.27:-.033+air9*.13+impact9*.52,sit?0:clamp(deltaAngle(pos.yaw-(heading9??pos.yaw)),-.5,.5)+.105*sin(townTime*1.37)*(1-walk));
 at(x,z,r);platform=y;
 if(!air9&&!boarding&&!sit)spot(0,0,.26,.32,0x684d37,.055,8);
 for(let [s,b] of [[-1,3],[1,9]]){
  const a=phase+(s<0?PI:0),swing=sin(a)*walk,lift=Math.max(0,cos(a))*walk;
  const kick=s===1&&act==='kick'?sin(PI*clamp((gestureUntil104-townTime)/.63,0,1)):0;
  const f=sit?.44:.44*kick+swing*(.239+.09*run)-.135*air9*s+.35*boarding;
  const foot=P(s*.105,0,f);
  const ground=air9>.1?0:clamp(floor81(foot[0],foot[2],y+.27)-y,-.17,.18);
  const ankle=.129+.19*kick+ground+lift*(.121+.163*run)+air9*(s===1?.13:.27)+.21*boarding;
  // Solve the two leg segments against the current support point.
  const dy=hip-.01-ankle,d=Math.max(.08,Math.hypot(dy,f));
  const k=Math.sqrt(Math.max(.0004,.41*.41-d*d*.25));
  const kz=f*.5+k*dy/d,ky=ankle+.5*dy+f*k/d;
  pose(b,s*.105,hip-.01,0,-Math.atan2(kz,hip-.01-ky));
  pose(b+1,s*.105,ky,kz,-Math.atan2(f-kz,ky-ankle));
  pose(b+2,s*.105,ankle,f,.34*lift+.16*air9+.135*swing*(1-lift));
  let upper=.18+s*sway+.42*impact9+swing*(.58+.3*run)-air9*.42-.8*boarding,lower=upper-.31-run*.76-.52*boarding;
  if(s===1||act==='peace'){
   if(act==='wave'||act==='peace'){upper=-1.14;lower=-2.96+.33*sin(townTime*10)}
   if(act==='phone'||act==='drink'){upper=-.82;lower=act==='phone'?-2.68:-2.91}
  }
  const ax=s*.204+.38*(bank-sway),ay=hip+.443,az=.36*sin(lean)-s*.18*twist;
  const raised=(act==='wave'&&s===1)||act==='peace';
  const spread=s*(raised?1.26:.145+air9*(abs(fall81)>5?.86:.56));
  const ex=ax+.307*sin(spread),ey=ay-.307*cos(upper)*cos(spread),ez=az-.307*sin(upper)*cos(spread);
  pose(b+3,ax,ay,az,upper,0,spread);
  if(s===1&&(act==='phone'||act==='drink')){
   const Y=ey-.27*cos(lower),Z=ez-.27*sin(lower);
   if(act==='phone'){
    box(ex,Y,Z,.095,.181,.019,0x192526);box(ex,Y,Z-.012,.081,.151,.007,0x91d2f3)
   }else{
    rod(P(ex,Y-.025,Z),P(ex,Y+.14,Z),.04,.052,0xd78237,7);rod(P(ex,Y+.14,Z),P(.08,hip+.64,.19),.008,.008,cream,4)
   }
  }
  pose(b+4,ex,ey,ez,lower);
  pose(b+5,ex,ey-.27*cos(lower),ez-.27*sin(lower),lower)
 }
 for(let i=0,j=0;i<v.length;i+=3,j+=4){
  const m=bones[joints[j]].elements,X=v[i],Y=v[i+1],Z=v[i+2];
  const u=m[0]*X+m[4]*Y+m[8]*Z+m[12],w=m[2]*X+m[6]*Y+m[10]*Z+m[14];
  p[i]=x+co*u+si*w;p[i+1]=y+m[1]*X+m[5]*Y+m[9]*Z+m[13];p[i+2]=z+co*w-si*u
 }
 for(let j=0;j<indices.length;j+=3){
  const a=indices[j]*3,b=indices[j+1]*3,c=indices[j+2]*3,k=indices[j]*4;
  crowd.push(p[a],p[a+1],p[a+2],p[b],p[b+1],p[b+2],p[c],p[c+1],p[c+2],color[k]<<16|color[k+1]<<8|color[k+2])
 }
 at()
}
function door9(v){
 const side=mountSide8,truck=v.type===5,u=mount8;
 const hinge=truck?-2.62:v.type===2?-1.88:v.type===3?-1.65:-1.09;
 const base=truck?1.02:.855,angle=sin(PI*u)*1.09;
 const cs=cos(v.yaw),sn=sin(v.yaw),X=v.x+side*base*cs-hinge*sn,Z=v.z+side*base*sn+hinge*cs;
 at(X,Z,-v.yaw+side*angle);platform=here5();
 const col=models[v.type][2],h=v.type===4?1.42:truck?2.18:1.61;
 box(0,.31,.492,.075,.591,.984,col);box(0,.901,.492,.051,h-.94,.98,0x374747);
 for(let z of [.046,.941])box(0,.89,z,.067,h-.861,.071,col);
 box(0,h,.492,.074,.049,1,col);box(.046*side,.79,.759,.031,.044,.161,chrome);
 at();
 if(actor9&&u<.81){
  const off=side*(base+.57-.72*u),l=hinge+1.37-.65*u;
  person9(v.x+off*cs-l*sn,v.z+off*sn+l*cs,here5()+.17*u,PI-v.yaw+side*(1-u)*1.3,u)
 }
}
function wildlife9(c){
 const t=townTime;
 if(time6>4||Math.hypot(c.x,c.z+17)>32)return;
 for(let j=0;j<3;j++){
  let a=t*.48+j*2,x=10.88+1.48*cos(a),z=-16+.89*sin(a);
  at(x,z,-a);const col=j===1?0xb36734:0xeee2c6;
  oval(0,.248,0,.117,.124,.18,col,6);
  let h=.346+.112*sin(a*6);oval(0,h,.178,.069,.074,.076,col,6);
  box(0,h+.057,.18,.026,.068,.071,0xb33721);
  rod(P(0,h,.21),P(0,h-.018,.319),.037,.001,0xe5a536,4);
  for(let s of [-1,1])rod(P(.041*s,.18,0),P(.047*s,.05,.078*sin(a*9)*s),.014,.014,0xc7893e,4)
 }
 at();for(let j=0;j<4;j++){
  const x=14*sin(.26*t+j*.15),z=-16+16*cos(.26*t+j*.15),h=11+j*.62;
  for(let s of [-1,1])tri(P(x,h,z-.087),P(x,h,z+.113),P(x+s*.32,h+.15*sin(9*t+j),z),0x393734)
 }
}

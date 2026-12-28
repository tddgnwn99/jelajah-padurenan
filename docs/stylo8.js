'use strict';
// Small reader for the indexed, embedded GLBs produced by tools/stylo.py.
// No external URLs, decoders, network dependencies or executable asset content.
const bikes8=[],pending8={},queue8=[],colors8=[0xf3e2c6,0x285952,0x842539,0x334462,0x39363a];
let preview8=0,lights8=false,signal8=0,cam8=0,travel8=0,bump8=0,velocity8=0,mount8=0;
function decode8(data,out=bikes8,type=0){
 const dv=new DataView(data),u=i=>dv.getUint32(i,true);
 if(u(0)!==0x46546c67||u(4)!==2||u(8)!==data.byteLength||u(16)!==0x4e4f534a)throw Error('GLB');
 const j=JSON.parse(new TextDecoder().decode(new Uint8Array(data,20,u(12))));
 const start=u(12)+28;
 function read(i,type,n){
  const a=j.accessors[i],v=j.bufferViews[a.bufferView];
  if(v.byteLength!==a.count*n*type.BYTES_PER_ELEMENT)throw Error('GLB stride');
  return new type(data,start+v.byteOffset,a.count*n)
 }
 for(const m of j.meshes){
  const p=m.primitives[0],a=p.attributes,id=m.extras.lod;
  const xyz=read(a.POSITION,Float32Array,3),normal=read(a.NORMAL,Float32Array,3),
    tags=read(a._STYLE,Uint8Array,4),index=read(p.indices,Uint16Array,1),color=read(a.COLOR_0,Uint8Array,4);
  const rgb=new Uint8Array(color.length);
  for(let i=0;i<color.length;i++)rgb[i]=Math.round(255*(color[i]/255)**(1/2.2));
  out[id]={id,type,xyz,normal,tags,index,rgb,cache:new Map()}
 }
}
function loadBike8(studio=false){
 const name=studio?'studio8':'stylo8';
 if(pending8[name])return pending8[name];
 return pending8[name]=(async()=>{
  try{
   const ctrl=new AbortController(),timeout=setTimeout(()=>ctrl.abort(),10000);
   const response=await fetch(name+'.glb.gz?v=8',{signal:ctrl.signal}).finally(()=>clearTimeout(timeout));
   if(!response.ok)throw Error(response.status);
   let data=await response.arrayBuffer();
   if(new Uint8Array(data)[0]===31){
    const stream=new Blob([data]).stream().pipeThrough(new DecompressionStream('gzip'));
    data=await new Response(stream).arrayBuffer()
   }
   decode8(data);dirty=true
  }catch(e){console.warn('Model cadangan aktif',name,e);delete pending8[name]}
 })()
}
function pivot8(x,y,z,rotation){
 return new THREE.Matrix4().makeTranslation(x,y,z).multiply(rotation).multiply(new THREE.Matrix4().makeTranslation(-x,-y,-z))
}
function rig8(active,stand=false){
 const M=THREE.Matrix4,I=new M(),turn=active?-steerValue*.445:0;
 const body=active?new M().makeTranslation(0,bump8-.012*lever106,0).multiply(new M().makeRotationX(pitchLoad)):I;
 const fork=pivot8(0,.995,-.35,new M().makeRotationAxis(new THREE.Vector3(0,.932,.362),turn));
 const spin=(z,r)=>pivot8(0,r,z,new M().makeRotationX(active?-roll*.256/r:0));
 const kick=stand?I:pivot8(-.14,.205,.104,new M().makeRotationX(-1.04*(active?clamp(mount8*2,0,1):1)));
 return [body,body.clone().multiply(fork),fork.clone().multiply(spin(-.6375,.2514)),spin(.6375,.2564),body.clone().multiply(kick)]
}
function lamps8(active,show=false){
 let flash=active&&Math.floor(townTime*2.6)%2===0;
 const signal=signal8;
 return [(active&&!startOff105&&head101)||show?1:0,active&&braking?1:0,flash&&(signal===-1||signal===2)?1:0,flash&&(signal===1||signal===2)?1:0]
}
function color8(code){return [(code>>16)/255,(code>>8&255)/255,(code&255)/255]}
// Shared indexed buffers for parked and moving scooters. Parked ones are instanced per LOD.
const bikeVS8=`
attribute vec4 shade8,style8;
uniform mat4 joint8[5];
uniform vec3 paint8;
varying vec3 n8,p8,b8,local103;
varying float finish8;
void main(){
 mat4 m=modelMatrix;
 #ifdef USE_INSTANCING
 m=m*instanceMatrix;
 #endif
 mat4 world=m*joint8[int(style8.y+.5)];
 local103=position;p8=(world*vec4(position,1.)).xyz;
 n8=mat3(world)*normal;
 finish8=style8.x;
 b8=finish8==1.?paint8*(shade8.r/.953):shade8.rgb;
 gl_Position=projectionMatrix*viewMatrix*vec4(p8,1.);
}`;
const bikeFS8=`
varying vec3 n8,p8,b8,local103;
varying float finish8;
uniform vec4 flash8,cabin103;
uniform float night,reach,clock,mud105;
${rainShader9}
uniform vec3 mist,tint;
uniform sampler2D sh;
#ifdef LIVING14
uniform sampler2D cloudArt;
#endif
void main(){
 if(depth104>.5){gl_FragColor=vec4(gl_FragCoord.w,0.,0.,1.);return;}
 #ifdef LIVING14
 if(mirrorMode<-.5&&p8.y<waterLevel+.055)discard;
 #endif
 vec3 n=normalize(n8),v=normalize(cameraPosition-p8);
 vec3 s=normalize(sun104);
 vec2 uv=(p8.xz+vec2(.53,-.32)*p8.y+vec2(67.,86.))*12./2048.;
 bool west=min(uv.x,uv.y)<.001||max(uv.x,uv.y)>.999;
 if(west)uv=(p8.xz+vec2(.53,-.32)*p8.y+vec2(748.,560.))*1.58/2048.;
 uv.y=.5*(uv.y+(west?1.:0.));
 #ifdef LIVING14
 float shadow=0.;
 if(uv.x>0.&&uv.x<1.&&uv.y>(west?.5:0.)&&uv.y<(west?1.:.5))
  shadow=step(96.+p8.y*7.5+(west?3.8:1.3),texture2D(sh,uv).r*255.);
 #else
 float shadow=step(p8.y*12.+(west?5.:2.),texture2D(sh,uv).r*255.);
 #endif
 float f=finish8;
 float grime=mud105*(1.-smoothstep(.11,.61,local103.y+.054*sin(local103.x*114.+local103.z*83.)));
 float gloss=(f>.5&&f<4.5?1.:.18)*(1.-.68*grime);
 float metal=step(1.5,f)*(1.-step(3.5,f));
 float rim=pow(1.-abs(clamp(dot(v,n),-1.,1.)),3.);
 float shine=pow(max(0.,dot(n,normalize(v+s))),32.);
 float ry=reflect(-v,n).y;
 vec3 sky=mix(vec3(.46,.34,.23),vec3(.62,.85,1.),smoothstep(-.09,.26,ry));
 #ifdef LIVING14
 if(gloss>.3&&gl_FragCoord.w>.053){
  vec3 ref=reflect(-v,n);
  vec3 env=texture2D(cloudArt,vec2(.5+.44*ref.x,clamp(.92-1.31*ref.y,.02,.98))).rgb;
  sky=mix(sky,env,(.34+.42*metal)*smoothstep(-.08,.12,ref.y)*(1.-cloud9*.69));
  sky*=1.-.38*night;
 }
 #endif
 sky+=.43*exp(-abs(ry-.26)*14.);
 vec3 c=b8*(.72+.18*n.y+.28*max(dot(n,s),0.));
 c=mix(c,sky,(.05+rim*.21+.33*metal)*gloss);
 #ifdef LIVING14
 c+=vec3(.078,.095,.11)*rim*gloss*(1.-.65*night);
 c*=1.-.15*(1.-smoothstep(.025,.23,local103.y))*(1.-max(0.,n.y));
 #endif
 c+=gloss*(shine*(.48+wetness9*.2)+rim*.09);
 if(f<3.5){
  c=mix(c,vec3(.38,.26,.17),grime*.58);
  if(1./gl_FragCoord.w<8.){
   float seam=sin(local103.z*120.+local103.x*53.);
   if(f<.5&&b8.g<.22&&local103.y<.55){
    float tread=sin(local103.z*131.+local103.y*69.+abs(local103.x)*85.);
    c*=1.-.23*smoothstep(.49,.79,tread);
   }
   if(f<.5&&b8.g<.26)c*=1.+.046*seam;
   c+=gloss*wetness9*vec3(.115)*smoothstep(.91,.99,seam)*smoothstep(.65,.97,cos(local103.y*252.));
  }
 }
 c*=tint*mix(vec3(1.05,1.,.97),vec3(.68,.78,.89),shadow);
 if(abs(f-4.)<.25)c=mix(c*.72,vec3(1.,.96,.83),flash8.x);
 if(abs(f-5.)<.25)c=mix(mix(c*.74,vec3(.77,.034,.027),flash8.x),vec3(1.,.245,.079),flash8.y);
 if(abs(f-6.)<.25)c+=vec3(.12,.16,.3)*flash8.x;
 if((abs(f-7.)<.25&&flash8.z>.5)||(abs(f-8.)<.25&&flash8.w>.5))c=vec3(1.,.52,.035);
 // Tinted glass is opaque in the low-poly GLBs. Shade occupants in local
 // windshield coordinates, with a steering-linked silhouette at the right.
 if(cabin103.x>0. && local103.z<-.38 && abs(n.y)<.95 && length(b8-vec3(.153,.239,.306))<.014){
  vec2 q=vec2(local103.x,local103.y-cabin103.x);
  float x=abs(q.x)-.36;
  if(q.x>0.||cabin103.y>.5){
   float head=length(vec2(x-cabin103.z*.075,q.y*.89));
   float torso=length(vec2(x*.8,(q.y+.315)*.73));
   if(head<.129||torso<.177)c=mix(c,head<.118&&q.y<.04?vec3(.46,.334,.288):vec3(.08,.125,.146),.61);
   if(q.x>0.&&abs(length(vec2(x,q.y+.357))-.178)<.018)c*=.49;
  }
  if(cabin103.w>0.){
   vec2 b=vec2(mod(q.x+.77,.76)-.14,q.y+.32);
   float u=cabin103.w;
   if(abs(dot(b,vec2(-sin(u),cos(u))))<.012&&dot(b,vec2(cos(u),sin(u)))>0.&&length(b)<.52)c*=.36;
  }
 }
 c*=mix(vec3(1.),vec3(.70,.77,.84),cloud9);
 gl_FragColor=vec4(weatherLight9(mix(c,mist,smoothstep(7.,reach,1./gl_FragCoord.w)),1./gl_FragCoord.w),1.);
}`;
function bikeScene8(scene,shared){
 const T=THREE,list=new Map();
 function geometry(b){
  if(!b.geometry){
   const g=b.geometry=new T.BufferGeometry();
   g.setIndex(new T.BufferAttribute(b.index,1));
   g.setAttribute('position',new T.BufferAttribute(b.xyz,3));
   g.setAttribute('normal',new T.BufferAttribute(b.normal,3));
   g.setAttribute('shade8',new T.BufferAttribute(b.rgb,4,true));
   g.setAttribute('style8',new T.BufferAttribute(b.tags,4))
  }
  return b.geometry
 }
 function add(b,active){
  geometry(b);
  const uniforms={...shared,mud105:{value:0},paint8:{value:new T.Vector3()},joint8:{value:rig8(active,!active)},flash8:{value:new T.Vector4()},cabin103:{value:new T.Vector4()}};
  const mat=new T.ShaderMaterial({uniforms,vertexShader:bikeVS8,fragmentShader:bikeFS8,side:T.DoubleSide});
  const item=active?new T.Mesh(b.geometry,mat):new T.InstancedMesh(b.geometry,mat,32);
  if(!active)item.count=0;
  item.frustumCulled=false;item.matrixAutoUpdate=false;
  item.name=spec101[b.type][0]+' '+b.id+(active?' • Player':' • Parked');
  scene.add(item);return item
 }
 return ()=>{
  for(const item of list.values()){item.visible=false;item.count=0}
  for(const {b,active,matrix,rig,lights,color,driver,slot} of queue8){
   const id=slot?'flow/'+slot:active?'player':[b.type,b.id,color,lights.join('')].join('/');
   if(!list.has(id))list.set(id,add(b,active));
   const item=list.get(id),u=item.material.uniforms;
   item.geometry=geometry(b);u.mud105.value=active?vehicle?.mud105||0:0;
   item.visible=true;u.joint8.value=rig;u.flash8.value.fromArray(lights);
   u.paint8.value.fromArray(color8(color));
   u.cabin103.value.set(driver&&!isBike9(b.type)?[0,0,1.51,1.47,1.194,1.829,0,0,1.34][b.type]:0,
    driver&&(reborn1012&&crew15?.active&&(active||driver.peer15)?crew15.passengers(driver.peer15||window.mabar109Client.own).length>0:b.type===3||driver.uid%3===0)?1:0,driver?.handle??(active?steerValue:0),rain104>.035?.87+.61*sin(townTime*5):0);
   if(active){item.matrix.copy(matrix);item.matrixWorldNeedsUpdate=true}
   else{item.setMatrixAt(item.count++,matrix);item.instanceMatrix.needsUpdate=true}
  }
 }
}
// Canvas fallback and the turntable share the exact same geometry.
function triangles8(b,rig,paint,lights,angle=0){
 const {xyz:p,normal:n,index:ix,tags,rgb:col}=b;
 const points=b.tmp||(b.tmp=new Float32Array(p.length)),colors=b.shaded||(b.shaded=new Uint32Array(p.length/3));
 const ca=cos(angle),sa=sin(angle);
 for(let i=0,k=0,j=0;i<p.length;i+=3,k+=4,j++){
  const m=rig[tags[k+1]].elements,x=p[i],y=p[i+1],z=p[i+2];
  points[i]=m[0]*x+m[4]*y+m[8]*z+m[12];
  points[i+1]=m[1]*x+m[5]*y+m[9]*z+m[13];
  points[i+2]=m[2]*x+m[6]*y+m[10]*z+m[14];
  const f=tags[k],X=n[i]*ca+n[i+2]*sa,Y=n[i+1],Z=n[i+2]*ca-n[i]*sa;
  let l=.78+.19*Y+.28*Math.max(0,-X*.53+Y*.61-Z*.55),ref=0;
  if(f>0&&f<=4){
   const metal=f===2||f===3;
   ref=(metal?78:43)*Math.pow(Math.max(0,-X*.34+Y*.53-Z*.776),16);
   const r=-2*Z*Y;
   if(metal)l+=.18*Math.tanh(6*r)+.36*Math.exp(-abs(r-.22)*9);
   if(f===1)l*=col[k]/243
  }
  let a=f===1?paint:col[k]<<16|col[k+1]<<8|col[k+2];
  if(f===4&&lights[0])a=0xfff7da,l=1.2;else if(f===4)l*=.65;
  if(f===5&&(lights[0]||lights[1]))a=lights[1]?0xff5328:0xec2733;
  if((f===7&&lights[2])||(f===8&&lights[3]))a=0xff9811,l=1.2;
  colors[j]=rgb((a>>16)*l+ref,(a>>8&255)*l+ref,(a&255)*l+ref)
 }
 const data=b.flat||(b.flat=new Float32Array(ix.length/3*10));
 for(let i=0,k=0;i<ix.length;i+=3){
  for(let j=0;j<3;j++){const a=ix[i+j]*3;data[k++]=points[a];data[k++]=points[a+1];data[k++]=points[a+2]}
  let a=colors[ix[i]],c=colors[ix[i+1]],d=colors[ix[i+2]];
  const f=tags[ix[i]*4],lit=f===4&&lights[0]||f===5&&(lights[0]||lights[1])||f===7&&lights[2]||f===8&&lights[3]||f===6&&lights[0];
  data[k++]=(lit?0x0d000000:0)|rgb(((a>>16)+(c>>16)+(d>>16))/3,((a>>8&255)+(c>>8&255)+(d>>8&255))/3,((a&255)+(c&255)+(d&255))/3)
 }
 return data
}
let dropping8=false,mountSide8=-1;
function stepBike8(dt,v){
 const before=mount8;
 if(dropping8&&(abs(speed)>.2||pilot))dropping8=false;
 mount8=clamp(mount8+(dropping8?-1:1)*dt*1.72,0,1);
 if(before!==mount8)dirty=true;
 const d=speed*dt; travel8+=d;
 // Damped fork motion, driven by a road sample at each axle.
 const span=isBike9(v.type)?.64:v.type===5?1.96:1.21,x=sin(v.yaw)*span,z=-cos(v.yaw)*span;
 const dy=surface5(v.x+x,v.z+z,v.deck)+surface5(v.x-x,v.z-z,v.deck)-2*surface5(v.x,v.z,v.deck);
 const k=[133,171,121,94,125,84,154,119,104][v.type];
 if(typeof Handling109!=='undefined'&&fusionActive108()){
  // Visual-only suspension from sampled DSM axle curvature. No original
  // local pothole placement is reused as a claimed feature in the source map.
  const target=clamp(dy*.28+Math.sin(travel8*3.35)*.0045*Math.min(1,abs(speed)*.32),-.045,.045);
  const q=Handling109.spring({value:bump8,velocity:velocity8,target,dt,omega:Math.sqrt(k),damping:.94,limit:.061});bump8=q.value;velocity8=q.velocity;
 }else{
 const dirt=abs(v.x)<5&&v.z<39&&v.z> -65;
 const axle=z=>height102(v.x-sin(v.yaw)*z,v.z+cos(v.yaw)*z)+dip104(v.x-sin(v.yaw)*z,v.z+cos(v.yaw)*z);
 const bumps=(axle(spec101[v.type][1])+axle(spec101[v.type][2]))*.5;
 const joints=abs(v.x-139)<11&&v.z>12&&v.z<125?.006*sin(v.z*2.095):0;
 const rough=abs(v.x)<2&&v.z>48&&v.z<104?.005:abs(v.z-121)<5&&v.x>0?.009:0;
 const road=joints+rough*sin(travel8*5.3)*clamp(abs(speed)*.36,0,1)+clamp(dy*.28,-.032,.032)-.45*bumps+(dirt?.014:.004)*sin(travel8*3.1)*Math.min(1,abs(speed)*.32);
  velocity8+=((road-bump8)*k-velocity8*1.47*Math.sqrt(k))*dt;bump8+=velocity8*dt;
 }
 if(dropping8&&!mount8){park();updateUI()}
}
let throttle106=0,lever106=0;
function rider8(base,rig,first,npc=null){
 // Bind hand grips to the actual steering transform, including pitch.
 const out=crowd,prev=platform;
 at();platform=0;crowd=[];
 const v=npc||vehicle,mount=npc?mount103(npc):mount8,side=npc?-1:mountSide8;
 const seat=rig[0],hand=rig[1],u=mount*mount*(3-2*mount),shift=side*(1-u)*.48;
 const coat=rain103()?0xead05b:npc?npc.shirt15??(npc.job==='ojek'?0x15805b:[0x215983,0x983c37,0x444056,0xb4724c][npc.uid%4]):reborn1012&&crew15?.active?crew15.color:jackets10[jacket10],jeans=0x273b50;
 const point=(x,y,z,j=seat)=>new THREE.Vector3(x,y,z).applyMatrix4(j).toArray();
 const sport=v.type===1;
 const hip=(sport?.882:v.type===7?.859:.842)+.094*(1-u)+.057*sin(u*PI)-.41*(npc?.bounce??bump8);
 const gaze=npc?npc.handle:steerValue*.45+clamp(driverAim,-.85,.85)*.31;
 if(!npc&&!v.type&&!first&&!fast105&&tier103()>0){
  // CVT cover and ribs follow the sprung chassis. Brake hose follows the fork.
  for(let i=0;i<5;i++){
   const h=.24+i*.017;
   rod(point(-.206,h,.33),point(-.198,h-.014,.54),.005,.004,0x77736c,4)
  }
  for(const z of [.32,.65])rod(point(-.196,.26,z),point(-.213,.26,z),.016,.015,0xc2bfb4,6);
  const hose=[[.109,.93,-.391],[.17,.71,-.509],[.129,.51,-.578],[.125,.328,-.562]];
  for(let i=1;i<hose.length;i++)rod(point(...hose[i-1],hand),point(...hose[i],hand),.007,.007,0x292624,4);
  {
   rod(point(.09,.321,-.566,hand),point(.118,.321,-.566,hand),.046,.041,0x9c7340,7);
   for(const k of [-1,1])rod(point(k*.099,.421,-.56,hand),point(k*.108,.421,-.56,hand),.024,.024,0xf18b20,7)
  }
 }
 const head=[shift+gaze*.079,hip+.755,sport?-.095:.065];
 const ball=(p,w,h,d,col,n=8)=>oval(...p,w,h,d,col,n);
 if(!first){
  const waist=point(shift,hip,.153),neck=point(shift,hip+.48,sport?-.085:.072);
  rod(waist,neck,.158,.192,coat,10);ball(neck,.206,.088,.126,coat);
  ball(point(shift,hip,.17),.163,.104,.148,jeans);
  const pack=point(shift,hip+.174,.236);
  box(...pack,.284,.311,.136,0x273951);
  box(...point(shift,hip+.19,sport?.248:.305),.224,.104,.045,0x365573);
  box(...point(shift,hip+.27,.332),.208,.014,.008,0xeeb356);
  rod(neck,point(shift,hip+.635,.068),.076,.075,0xbf764d);
  const helmet=point(...head);
  ball(helmet,.184,.194,.191,npc?[0xdcd6c4,0x278066,0x38445b,0xa74539][npc.uid%4]:[0xffb138,0xece5d1,0x416699,0xbf4235][play105.helmet],npc?7:12);
  ball(point(shift+gaze*.139,hip+.737,sport?-.163:-.003),.189,.106,.18,0x233849,12);
  ball(point(shift,hip+.679,sport?-.077:.083),.18,.035,.179,0x333136);
  ball(point(shift+gaze*.189,hip+.808,sport?-.31:-.15),.117,.013,.027,0x6c93a6)
 }
 for(let s of [-1,1]){
  const grip=point(.289*s,1.012,-.27,hand),elbow=point(.296*s+shift*.38,hip+.307+(s>0&&!npc?.024*throttle106:0),-.039);
  if(!first)rod(point(shift+.157*s,hip+.469,sport?-.076:.056),elbow,.085,.064,coat);
  rod(elbow,grip,.065,.042,coat);
  ball(grip,.054,.05,.059,0x50362f);
  if(!npc&&first){
   // Fingers follow the lever under braking, rather than turning with the torso.
   const curl=.021*lever106;
   for(let j=0;j<4;j++){
    const a=(.255+j*.017)*s;
    rod(point(a,1.04,-.278+(s>0?.015*throttle106:0),hand),point(a,1.014,-.336+curl,hand),.012,.009,0x6b493c,5);
    rod(point(a,1.014,-.336+curl,hand),point(a,.986,-.333+curl,hand),.009,.008,0x533732,5)
   }
   rod(point(s*.175,1.011,-.334,hand),point(s*.32,.993,-.34+curl,hand),.006,.006,0xe4dcc8,5)
  }
  if(!npc&&!first&&!v.type&&!fast105){
   for(let j=0;j<9;j++){
    const t=j/9;
    rod(point(s*(.206-.032*t),.764,.46+t*.204),point(s*(.204-.032*t),.764,.473+t*.204),.0026,.0026,0xd8b889,3)
   }
   for(let i=0;i<6;i++){
    const y=.308+.017*i;
    rod(point(.077*s,y,-.558-.006*i,hand),point(.077*s,y+.006,-.56-.006*i,hand),.03,.03,0x4e5052,6)
   }
   rod(point(.077*s,.295,-.553,hand),point(.077*s,.352,-.573,hand),.025,.018,0x946e47,6)
  }
  if(first)continue;
  const step=s===side?0:sin(PI*u);
  const rest=clamp(1-abs(npc?npc.v:speed)*.76,0,1);
  const down=s<0?rest*rest*(3-2*rest)*u:0;
  const ax=mix(side*.43+s*.093,(sport?.208:.153)*s,u)-down*(sport?.096:.155);
  const foot=point(ax,.073+.242*u-.24*down+.47*step,mix(.107,sport?.204:-.144,u)+(sport?-.11:.203)*down-.22*step);
  const knee=point(.186*s+shift,.59+.108*step-.114*down,mix(.003,-.228,u)-.13*step);
  rod(point(shift+.096*s,hip,.139),knee,.1,.081,jeans);
  rod(knee,foot,.076,.052,jeans);ball(knee,.081,.085,.081,jeans);
  ball(foot,.066,.056,.12,0xf7e7c8)
 }
 // Working seven-segment display on the sloping instrument panel.
 if(first){
  if(vehicle.type!==0){
   const screen=(x,y)=>point(x,1.114+y,-.239-y/.72,hand);
   quad(screen(-.102,-.049),screen(.102,-.049),screen(.102,.049),screen(-.102,.049),0x162635);
  }
  const litStart=crowd.length;
  const digit=[63,6,91,79,102,109,125,7,127,111],km=Math.min(99,Math.round(abs(speed)*3.6));
  const p=(x,y)=>point(x,1.117+y,-.235-y/.72,hand);
  const segments=[[-1,2,1,2],[1,2,1,0],[1,0,1,-2],[-1,-2,1,-2],[-1,0,-1,-2],[-1,2,-1,0],[-1,0,1,0]];
  const fuel=vehicle.fuel105??100;
  if(gl&&!startOff105){
   const meter=Math.floor((vehicle.km105||0)*10)%10000;
   for(let j=0;j<4;j++){
    const code=digit[Math.floor(meter/10**(3-j))%10];
    segments.forEach(([a,b,c,d],i)=>{
     if(code&(1<<i))rod(p((j-1.5)*.012+a*.0038,.031+b*.0031),p((j-1.5)*.012+c*.0038,.031+d*.0031),.00093,.00093,0xbcd8ee,3)
    })
   }
   rod(p(.010,.025),p(.011,.025),.001,.001,0xbcd8ee,3)
  }
  for(let i=0;i<6;i++)rod(p(-.043+i*.015,-.033),p(-.034+i*.015,-.033),.002,.002,fuel>i*100/6?(fuel<20?0xff6231:0x70e7b0):0x435861,3);
  for(let side of [-1,1])if((signal8===side||signal8===2)&&Math.floor(townTime*2.6)%2===0)tri(p(side*.067,0),p(side*.051,.008),p(side*.051,-.008),0xffb32b);
  for(let j=0;j<2;j++){
   const mask=digit[j?km%10:Math.floor(km/10)];
   segments.forEach(([a,b,c,d],i)=>{
    if(mask&(1<<i))rod(p((j-.5)*.042+a*.014,b*.01),p((j-.5)*.042+c*.014,d*.01),.0027,.0027,0xf3ffff,4)
   })
  }
  for(let i=litStart+9;i<crowd.length;i+=10)crowd[i]=0x0d000000|(crowd[i]&0xffffff);
 }
 const m=base.elements;
 for(let i=0;i<crowd.length;i+=10){
  for(let j=i;j<i+9;j+=3){
   const x=crowd[j],y=crowd[j+1],z=crowd[j+2];
   out.push(m[0]*x+m[4]*y+m[8]*z+m[12],m[1]*x+m[5]*y+m[9]*z+m[13],m[2]*x+m[6]*y+m[10]*z+m[14])
  }
  out.push(crowd[i+9])
 }
 crowd=out;at(v.x,v.z,-v.yaw);platform=prev
}
function starter8(id=0,preview=false){
 if(!singing||!mix7)return;
 const hz=pitchHz9[id];
 for(let i=0;i<3;i++)cue7(153,74,.12,.062,0,.097*i,'triangle');
 cue7(hz*1.5,hz,.67,.105,0,.29,'sawtooth');
 if(preview){
  cue7(hz,hz*3,.55,.066,0,.94,'sawtooth');
  cue7(hz*3,hz,1.03,.069,0,1.44,'sawtooth')
 }
}
function changeSignal8(s){
 signal8=signal8===s?0:s;dirty=true;
 for(const el of document.querySelectorAll('[data-blink]'))el.setAttribute('aria-pressed',+el.dataset.blink===signal8)
}
// Interpolate vertex lighting in the close-up viewer, only on user input.
function shadeStudio8(p,i,b,w,h,depth){
 const x=p[0],y=p[1],ax=p[3]-x,ay=p[4]-y,bx=p[6]-x,by=p[7]-y,det=ax*by-ay*bx;
 if(abs(det)<.0001)return;
 const c=b.shaded[b.index[i]],u=b.shaded[b.index[i+1]],v=b.shaded[b.index[i+2]];
 const r=c>>16,g=c>>8&255,l=c&255;
 const lo=Math.max(0,Math.ceil(y+Math.min(0,ay,by))),hi=Math.min(h-1,y+Math.max(0,ay,by));
 const left=Math.max(0,Math.ceil(x+Math.min(0,ax,bx))),right=Math.min(w-1,x+Math.max(0,ax,bx));
 for(let j=lo;j<=hi;j++)for(let k=left;k<=right;k++){
  const a=((k-x)*by-(j-y)*bx)/det,t=((j-y)*ax-(k-x)*ay)/det;
  if(a<0||t<0||a+t>1)continue;
  const d=p[2]*(1-a-t)+p[5]*a+p[8]*t,m=j*w+k;
  if(d<=depth[m])continue;
  depth[m]=d;
  pixels[m]=rgb(r+a*((u>>16)-r)+t*((v>>16)-r),g+a*((u>>8&255)-g)+t*((v>>8&255)-g),l+a*((u&255)-l)+t*((v&255)-l))
 }
}

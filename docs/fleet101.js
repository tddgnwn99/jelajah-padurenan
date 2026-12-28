'use strict';
// Local coordinates are in metres. Positive Z points towards the rear.
const spec101=[
 ['stylo8',-.6375,.6375,.256,0,.98,.97,.34],
 ['sport101',-.655,.655,.303,0,.96,1,.35],
 ['carry101',-1.346,.859,.291,.789,2.097,2.097,.83],
 ['angkot101',-1.16,1.10,.284,.737,1.89,1.89,.79],
 ['brio101',-1.206,1.199,.293,.792,1.905,1.905,.84],
 ['canter101',-1.91,1.45,.365,.961,3,3,1.01],
 ['beat101',-.628,.628,.263,0,.897,.91,.335],
 ['nmax101',-.67,.67,.278,0,.965,.97,.367],
 ['avanza101',-1.39,1.36,.314,.818,2.198,2.198,.865]
];
const library101=[bikes8,...Array.from({length:8},()=>[])],failed101=new Map();
let head101=true,passenger101=false,mirror101=0;
function fetch101(id){
 if(!id||library101[id][2]||typeof fetch!=='function'||typeof document.baseURI!=='string'||typeof THREE==='undefined')return;
 if(Date.now()<(failed101.get(id)||0))return;
 const name=spec101[id][0];
 if(pending8[name])return pending8[name];
 return pending8[name]=(async()=>{
  try{
   const ctrl=new AbortController(),cancel=setTimeout(()=>ctrl.abort(),12000);
   const r=await fetch(name+'.glb.gz?v=101',{signal:ctrl.signal}).finally(()=>clearTimeout(cancel));
   if(!r.ok)throw Error(r.status);
   let data=await r.arrayBuffer();
   if(new Uint8Array(data)[0]===31)data=await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
   const result=[];decode8(data,result,id);
   if(!result[0]||!result[1]||!result[2])throw Error(name);
   library101[id]=result;dirty=true
  }catch(err){
   failed101.set(id,Date.now()+30000);console.warn('Model cadangan',name,err)
  }finally{delete pending8[name]}
 })()
}
function rig101(id,active,npc=null){
 if(!id)return rig8(active,!active);
 const [,front,rear,r,track]=spec101[id],M=THREE.Matrix4;
 const spin=npc?-npc.odometer/r:active?-roll*[.256,.305,.297,.297,.297,.356,.276,.256,.297][id]/r:0;
 const turn=npc?-npc.handle:active?-steerValue*(track?.47:.445):0;
 const body=new M().makeTranslation(0,npc?.bounce|| (active?bump8:0),0).multiply(new M().makeRotationX(npc?.tilt|| (active?pitchLoad:0)));
 const fork=pivot8(0,.995,-.35,new M().makeRotationAxis(new THREE.Vector3(0,.932,.362),turn));
 const wheel=(x,z,angle)=>pivot8(x,r,z,new M().makeRotationY(angle).multiply(new M().makeRotationX(spin)));
 return [body,body.clone().multiply(fork),track?wheel(-track,front,turn):fork.clone().multiply(wheel(0,front,0)),wheel(0,rear,0),wheel(track,front,turn)]
}
function base101(v,active){
 const [,front,rear,,track]=spec101[v.type],a=sin(v.yaw),b=cos(v.yaw);
 const h=z=>contactHeight104(v.x-a*z,v.z+b*z,v.deck);
 const slope=(h(rear)-h(front))/(rear-front);
 const bank=track?(active&&v===vehicle?bank104:0):v.sample?v.bank:active?(v===vehicle?lean:0):-.068;
 return new THREE.Matrix4().makeTranslation(v.x,h(front)-front*slope+(fusionActive108()?.012:.046),v.z)
  .multiply(new THREE.Matrix4().makeRotationY(-v.yaw))
  .multiply(new THREE.Matrix4().makeRotationX(-Math.atan(slope)))
  .multiply(new THREE.Matrix4().makeRotationZ(-bank))
}
function draw101(v,active,d,traffic=false){
 const id=v.type,bike=isBike9(id),first=active&&!tps&&!orbit;
 if(first&&!bike){cockpit101(v);return}
 const low=rearPass101||economy107()||quality6==='auto'&&gl&&budget6<450000;
 const levels=library101[id],b=levels[fast105?(active||d<4?1:0):active?(!id&&gl&&!low?3:2):d<(low?5:11)?2:d<(low?17:29)?1:0];
 const matrix=base101(v,active||traffic),rig=rig101(id,active,traffic?v:null),lights=lamps8(active),color=v.tint104??(id?models[id][2]:colors8[v.paint8||0]);
 if(active&&!bike){wheels104(v,rig);axle104(v,rig);if(speed<-.04)reverse104(v)}
 if(traffic){
  const blink=Math.floor(townTime*2.6)%2===0;
  lights[0]=+(bike||time6>4||rain103());lights[1]=+!!v.brake;
  lights[2]=+(blink&&(v.wait>0||(v.signal102||v.turn)<-.06));lights[3]=+(blink&&(v.wait>0||(v.signal102||v.turn)>.06))
 }
 if(gl)queue8.push({b,active,matrix,rig,lights,color,driver:traffic?v:active?vehicle:null,slot:traffic?v.slot103:0});
 else{
  const key=color+'-'+lights.join('');
  let data=active||traffic?null:b.cache.get(key);
  if(!data){
   data=triangles8(b,rig,color,lights);
   if(!active&&!traffic){data=data.slice();if(b.cache.size>=6)b.cache.delete(b.cache.keys().next().value);b.cache.set(key,data)}
  }
  const m=matrix.elements;
  for(let i=0;i<data.length;i+=10){
   for(let j=i;j<i+9;j+=3){
    const x=data[j],y=data[j+1],z=data[j+2];
    crowd.push(m[0]*x+m[4]*y+m[8]*z+m[12],m[1]*x+m[5]*y+m[9]*z+m[13],m[2]*x+m[6]*y+m[10]*z+m[14])
   }
   crowd.push(data[i+9])
  }
 }
 if(traffic&&bike){
  if(v.job==="courier"&&mount103(v)===0)return;
  if(d<(fast105?4:low?11:19)&&!rearPass101)rider8(matrix,rig,false,v);
  else{at(v.x,v.z,-v.yaw);platform=surface5(v.x,v.z,v.deck);motorist(v.job==='ojek'?0x148356:0x344b69)}
 }else if(active&&bike){
  rider8(matrix,rig,first);
  if(passenger101&&!first&&!(reborn1012&&crew15?.passengers(window.mabar109Client?.own).length))passengerDraw101(matrix,rig[0])
 }else if(active&&mount8<1)door9(v)
 if(reborn1012&&crew15?.active&&(active||v.peer15)&&!first){
  for(const a of crew15.passengers(v.peer15||window.mabar109Client.own)){
   if(bike)passengerDraw101(matrix,rig[0],id,a.color);
   else{
    const x=a.i===3?.36:-.36,z=a.i===1?(id===5?-1.6:id===2?-.89:-.35):.51,y=id===5?1.52:id===4?1.04:1.21;
    const p=h=>new THREE.Vector3(x,h,z).applyMatrix4(matrix).toArray();
    at();platform=0;rod(p(y-.45),p(y-.1),.143,.164,a.color,6);oval(...p(y+.04),.11,.14,.117,0xb67456,6);oval(...p(y+.13),.116,.075,.12,0x372820,6);at()
   }
  }
 }
}
function passengerDraw101(matrix,body,type=vehicle.type,shirt=0xb25135){
 const old=crowd;crowd=[];at();platform=0;
 const m=matrix.clone().multiply(body),h=type===1?1.018:.92;
 const p=(x,y,z)=>new THREE.Vector3(x,h+y,z).applyMatrix4(m).toArray();
 const a=p(0,0,.543),b=p(0,.436,.475);
 rod(a,b,.157,.187,shirt,8);
 for(const k of [-1,1]){
  const knee=p(k*.21,-.241,.306),foot=p(k*.218,.397-h,.33);
  rod(p(.095*k,-.012,.53),knee,.094,.077,0x293448);
  rod(knee,foot,.074,.048,0x293448);
  rod(foot,p(k*.218,.394-h,.216),.054,.063,0xeedebf);
  const elbow=p(.24*k,.208,.393);
  rod(p(k*.144,.406,.464),elbow,.069,.06,shirt);
  rod(elbow,p(.172*k,.137,.23),.063,.051,0xb25135)
 }
 rod(b,p(0,.577,.455),.074,.067,0xaa724c);
 const head=p(0,.663,.483);
 oval(...head,.182,.195,.191,0xd4e1db,12);
 oval(...p(0,.575,.481),.176,.032,.179,0x25323b,10);
 oval(...p(0,.658,.388),.176,.106,.143,0x243748,10);
 for(let q of crowd)old.push(q);crowd=old;at()
}
function cockpit101(v){
 const id=v.type,truck=id===5,w=truck?1:.84;
 const h=truck?1.78:id===4?1.265:1.398;
 at(v.x,v.z,-v.yaw);platform=here5()+bump8*.64+(fusionActive108()||outside1012(v.x,v.z)?contactHeight104(v.x,v.z,v.deck)-surface5(v.x,v.z,v.deck):0);
 const leather=0x212a33,trim=0x899396;
 box(0,h-.524,-.949,2*w,.241,.766,leather);
 box(0,h-.451,-1.29,2*w,.131,.195,0x384149);
 for(let k of [-1,1]){
  rod(P(k*w,h-.351,-1.302),P(k*w*.92,h+.489,-.617),.049,.056,leather);
  box(k*w,h-.55,-.315,.093,.188,1.38,leather);
  box(.012+k*.105,h-.389,-.55,.169,.069,.017,0x0a1218);
  for(let j=0;j<3;j++)box(.012+k*.105,h-.384+.019*j,-.538,.142,.006,.012,trim)
 }
 box(0,h-.564,-.544,.363,.154,.037,0x142638);
 box(0,h-.551,-.521,.328,.13,.011,0x487275);
 box(.359,h-.409,-.768,.462,.254,.264,leather);
 box(.359,h-.316,-.625,.361,.151,.014,0x121c24);
 if(rain104>.035&&!startOff105){
  const swing=.94+.54*sin(townTime*(weather9===4?6.7:3.8));
  for(const x of [-.44,.28]){
   const p=n=>P(x+n*cos(swing),h-.302+n*sin(swing),-1.235+n*sin(swing)*.73);
   rod(p(0),p(.44),.012,.012,0x191d27,4);rod(p(.19),p(.58),.019,.019,0x23262a,4)
  }
 }
 const steer=steerValue*1.86;
 function wheel(a,r=.185){return P(.36+r*cos(a-steer),h-.398+r*sin(a-steer)*.95,-.399-r*sin(a-steer)*.28)}
 for(let i=0;i<20;i++)rod(wheel(i*PI/10),wheel((i+1)*PI/10),.019,.019,0x13151a,5);
 for(let a of [0,PI,PI*1.5])rod(wheel(0,0),wheel(a),.048,.024,leather);
 box(.359,h-.459,-.395,.178,.121,.074,leather);
 box(.36,h-.403,-.349,.073,.022,.007,trim);
 for(let s of [-1,1]){
  const hand=wheel(s===1?.41:PI-.41);
  rod(P(.36+s*.234,h-.53,.012),hand,.059,.041,jackets10[jacket10]);
  rod(hand,[hand[0],hand[1]+.058,hand[2]],.052,.04,0xc28563)
 }
 const litStart=crowd.length;
 const km=Math.min(99,Math.round(abs(speed)*3.6));
 for(let i=0;i<2;i++){
  const code=[63,6,91,79,102,109,125,7,127,111][i?km%10:Math.floor(km/10)];
  const seg=[[0,2],[1,1],[1,-1],[0,-2],[-1,-1],[-1,1],[0,0]];
  seg.forEach(([x,y],j)=>{if(code&(1<<j))box(.36+(i-.5)*.077+x*.024,h-.221+y*.017-(x?.015:.004),-.608,x?.008:.044,x?.030:.008,.004,0xb5fff1)})
 }
 for(let j=0;j<6;j++)box(.493,h-.294+j*.016,-.61,.015,.011,.006,(vehicle.fuel105??100)>j*100/6?0x83eba8:0x435561);
 for(let i=0;i<12;i++)box(.231+i*.021,h-.287,-.608,.015,.009,.003,i<abs(speed)*.8?0x69ecd4:0x414b58);
 for(let i=litStart+9;i<crowd.length;i+=10)crowd[i]=0x0d000000|(crowd[i]&0xffffff);
 at()
}
// Steering and free look are independent. Clip the beam on the first solid
// frontage, and bound it vertically so it cannot illuminate a second deck.
function beam101(){
 if(!vehicle||startOff105||!head101||survey9!==null||light6().night<=.01)return null;
 const v=vehicle,yaw=v.yaw+(isBike9(v.type)?steerValue*.22:0),s=sin(yaw),c=cos(yaw);
 const front=spec101[v.type][5]-.1,x=v.x+front*sin(v.yaw),z=v.z-front*cos(v.yaw);
 const y=surface5(x,z,v.deck),slope=clamp((surface5(x+s*5,z-c*5,v.deck)-y)/5,-.25,.25);
 let reach=18;
 if(!v.deck)for(let t=.42;t<18;t+=.62)if(occupied(x+s*t,z-c*t,.08)||hit9(x+s*t,z-c*t,.09,y+.4)){reach=t+.39;break}
 return {x,y,z,yaw,s,c,reach,slope}
}
function lux101(b,x,y,z){
 const u=x-b.x,w=z-b.z,t=u*b.s-w*b.c;
 if(t<0||t>b.reach)return 0;
 const d=abs(u*b.c+w*b.s),h=y-b.y-b.slope*t;
 return clamp(t*1.65,0,1)*clamp((b.reach-t)*1.42,0,1)*clamp(1-t/18,0,1)*clamp(1-d/(.95+.31*t),0,1)*clamp(1.56-abs(h-.36),0,1)
}
// Project nested contact patches onto the actual grade under each vehicle.
// This pass darkens what is already drawn and never writes depth.
const contacts101=[];
function contact101(v,d){
 if(d>42)return;
 const [,f,b,r,track,front,rear,w]=spec101[v.type===9?1:v.type];
 const s=sin(v.yaw),c=cos(v.yaw),fade=Math.min(1,(42-d)/12);
 function ellipse(X,Z,W,D,strength){
  const point=(u,k)=>{
   const x=v.x+u*c-k*s,z=v.z+u*s+k*c;
   return [x,contactHeight104(x,z,v.deck)+(fusionActive108()||outside1012(x,z)?.032:v.deck?.079:.064),z]
  };
  const center=point(X,Z),n=d>19?8:12,alpha=Math.round(strength*fade*255);
  let last=point(X+W,Z);
  for(let i=1;i<=n;i++){
   const a=i*2*PI/n,next=point(X+W*cos(a),Z+D*sin(a));
   contacts101.push(...center,...last,...next,0x0c000000|alpha);last=next
  }
 }
 const length=(front+rear)/2;
 ellipse(0,0,w*1.32,length*1.12,.13);
 ellipse(0,0,w*1.07,length*.99,.23);
 if(d<17)for(let x of track?[-track,track]:[0])for(let z of [f,b])ellipse(x,z,r*.61,r*.93,.46)
}
function contactMesh101(scene){
 const T=THREE,geo=new T.BufferGeometry();
 let a,attr;
 const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,
  vertexShader:'attribute float opacity101; varying float alpha101; void main(){alpha101=opacity101;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying float alpha101; void main(){gl_FragColor=vec4(.048,.035,.027,alpha101);}'});
 mat.forceSinglePass=true;
 const m=new T.Mesh(geo,mat);m.frustumCulled=false;scene.add(m);
 return ()=>{
  const src=contacts101,n=src.length/10*3;m.visible=!!n;if(!n)return;
  if(!a||n>attr.count){
   geo.dispose();const cap=2**Math.ceil(Math.log2(Math.max(n,2048)));
   a=new T.BufferAttribute(new Float32Array(cap*3),3).setUsage(T.DynamicDrawUsage);
   attr=new T.BufferAttribute(new Float32Array(cap),1).setUsage(T.DynamicDrawUsage);
   geo.setAttribute('position',a);geo.setAttribute('opacity101',attr)
  }
  for(let i=0,j=0,k=0;i<src.length;i+=10){
   for(let t=0;t<9;t++)a.array[j++]=src[i+t];
   const z=(src[i+9]&255)/255;
   attr.array[k++]=z*1.63;attr.array[k++]=z*.48;attr.array[k++]=z*.48
  }
  for(let q of [a,attr]){q.clearUpdateRanges();q.addUpdateRange(0,n*q.itemSize);q.needsUpdate=true}
  geo.setDrawRange(0,n)
 }
}
function toggleBeam101(){
 if(!vehicle)return;
 head101=!head101;dirty=true;
 $('#beam101').setAttribute('aria-pressed',head101);notice(head101?'Lampu menyala':'Lampu mati')
}
function togglePassenger101(){
 if(!vehicle||!isBike9(vehicle.type))return;
 if(abs(speed)>.12||pilot||dropping8)return notice('Berhenti dulu untuk naik atau turun');
 passenger101=!passenger101;dirty=true;
 $('#rideAlong101').setAttribute('aria-pressed',passenger101);
 notice(passenger101?'Penumpang ikut naik':'Penumpang turun')
}
// A small real rear camera. Reuse the world, never allocate another GL context.
let rearDue101=0,rearBuffer101,rearDepth101,rearImage101,rearPass101=false;
function mirrorPass101(){
 const target=$('#rear101');
 const visible=!bench105&&vehicle&&!economy107()&&!saving107()&&mirror101&&(mirror101===2||cam8===1)&&!orbit&&survey9===null&&!photo9;
 target.hidden=!visible;if(!visible||townTime<rearDue101)return;
 rearDue101=townTime+(!gl?.2:tier103()<2?.1:1/15);
 const v=vehicle,a=v.yaw,r=spec101[v.type][6]+.18;
 const eye={x:v.x-sin(a)*r,z:v.z+cos(a)*r,y:here5()+1.52,yaw:a+PI,pitch:-.088,zoom:1};
 const keep=[W,H,CX,CY,fx,cam,sx,cz,sp,cp,ctx,pixels,depth,buffer,movingFog];
 const w=target.width,h=target.height,g=target.getContext('2d',{alpha:false});
 if(gl&&(W<w||H<h))return;
 try{
  rearPass101=true;W=w;H=h;CX=w/2;CY=h/2;fx=w*.514;cam=eye;
  sx=sin(eye.yaw);cz=cos(eye.yaw);sp=sin(eye.pitch);cp=cos(eye.pitch);
  const actors=walkers(eye);
  if(gl){
   const renderer=gpu.renderer;
   renderer.setViewport(0,0,w,h);renderer.setScissor(0,0,w,h);renderer.setScissorTest(true);
   gpu.render(eye,actors);
   g.drawImage(view,0,view.height-h,w,h,0,0,w,h)
  }else{
   ctx=g;buffer=rearImage101??=g.createImageData(w,h);
   pixels=rearBuffer101??=new Uint32Array(w*h);depth=rearDepth101??=new Float32Array(w*h);
   depth.fill(0);movingFog=.024;
   if(!clusters)clusterCells();
   for(const bucket of clusters){
    if(Math.hypot(bucket.x-eye.x,bucket.z-eye.z)>bucket.r+40)continue;
    for(const tile of bucket.items){
     if(tile.d!==0)continue;
     const x=tile.x-eye.x,z=tile.z-eye.z;
     if(x*sx-z*cz>=-tile.r&&x*x+z*z<(tile.r+39)**2)drawCell(tile)
    }
   }
   drawCell({data:actors});finish()
  }
 }finally{
  [W,H,CX,CY,fx,cam,sx,cz,sp,cp,ctx,pixels,depth,buffer,movingFog]=keep;
  if(gl){gpu.renderer.setScissorTest(false);gpu.renderer.setViewport(0,0,W,H)}
  rearPass101=false
 }
}

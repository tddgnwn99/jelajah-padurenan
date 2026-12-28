'use strict';
// Fixed installations stay inside authored parcels. Streaming fixtures use
// the existing 24 m buckets. Never consume the original village RNG.
function neighbourhood16(){
 const teak=0x805338,rust=0xad4330,cream=0xffecc6,sea=0x255858,steel=0x445459,amber=0xe7a940;
 const local=(x,z,r,build)=>near102(x,z,()=>{at(x,z,r);build();at();surfaceKind7=0});
 const sign=(t,u,y,v,w,color,size=.054)=>{
  box(u,y-.215,v,w,.43,.06,color);panelText(t,u,y,v+.039,size,cream)
 };
 const rope=(a,b,h,z,n)=>{
  const p=i=>P(a+(b-a)*i/n,h-.28*sin(i*PI/n),z);
  for(let j=0;j<n;j++){
   const A=p(j),B=p(j+1);
   rod(A,B,.012,.012,steel,3);
   const q=[(A[0]+B[0])*.5,(A[1]+B[1])*.5-.24,(A[2]+B[2])*.5];
   surfaceKind7=14;tri(A,B,q,[rust,cream,amber,sea][j%4]);surfaceKind7=0
  }
 };
 // Court lines follow the same terrain triangles as the Gempol pitch.
 const prev=groundPass;at();groundPass=true;
 const mark=(a,b,x,z)=>{
  const L=Math.hypot(x-a,z-b),u=.063*(z-b)/L,v=-.063*(x-a)/L;
  quad(P(a-u,.055,b-v),P(x-u,.055,z-v),P(x+u,.055,z+v),P(a+u,.055,b+v),0xe9deae)
 };
 for(const s of [-1,1]){
  mark(63+s*16,-56,63+s*16,-2);
  const z=-29+s*27;mark(47,z,79,z);
  for(const i of [-1,1])mark(63+i*7,z,63+i*7,z-s*6);
  mark(56,z-s*6,70,z-s*6)
 }
 mark(47,-29,79,-29);
 for(let i=0;i<28;i++){
  const a=i*PI/14,b=a+PI/14;mark(63+4*cos(a),-29+4*sin(a),63+4*cos(b),-29+4*sin(b))
 }
 groundPass=prev;
 local(4.09,35.98,0,()=>{
  sign('POS RONDA',0,2.056,1.17,2.05,sea,.047);
  for(let i=-1;i<=1;i++)box(0,1.36+i*.119,-.93,2.78,.099,.083,teak);
  for(const x of [-1.35,1.35])box(x,.69,-.93,.085,.88,.09,teak);
  box(-1.33,1.27,1.21,.033,.335,.028,0x392d23)
 });
 local(36.1,-26.4,0,()=>{
  sign('ES TEH',-1.24,1.61,1.38,.65,sea,.025);
  for(let k=0;k<2;k++){
   const x=-1.19+k*.36;
   rod(P(x,.97,.8),P(x,1.27,.8),.096,.114,0xb27a3e,7);
   rod(P(x,1.27,.8),P(x,1.31,.8),.121,.118,cream,7);
   rod(P(x,1.31,.8),P(x+.054,1.48,.8),.014,.014,rust,4)
  }
 });
 local(-632,318,-PI/2,()=>{
  for(let k=0;k<2;k++){
   const x=-3.65-k*2.85;
   rope(x-2.84,x,1.95,-8.48,9)
  }
 });
 local(-655,316,1.32,()=>{
  for(const s of [-1,1]){
   box(s*4.95,.24,8.39,1.8,.083,.52,teak);
   for(let i=-1;i<=1;i++)box(s*4.95+i*.83,.28,8.39,.052,.64,.51,teak);
   for(let i=0;i<2;i++)box(s*4.95,.57+i*.36,8.39,1.8,.056,.52,teak);
   for(let i=-3;i<=3;i++)for(let j=0;j<2;j++){
    const x=s*4.95+i*.225;box(x,.325+j*.29,8.43,.15,.055,.27,steel);
    box(x,.38+j*.29,8.44,.154,.05,.097,i%2?teak:sea)
   }
  }
 });
 for(const [name,X,Z,r,,f] of doors15){
  if(name==='Ruang kelas')continue;
  const x=X-sin(r)*(f+1.74),z=Z-cos(r)*(f+1.74);
  local(x,z,r,()=>{
   for(const s of [-1,1]){
    box(s*1.22,2.43,f+.095,.18,.08,2.52,steel);
    surfaceKind7=5;box(s*1.22,2.395,f+.28,.112,.038,1.92,0xfff1ac);surfaceKind7=0
   }
   if(name==='KEDAI'){
    sign('PECEL LELE',-2.12,1.11,f+.17,1.81,0x8d3522,.039);
    for(let i=-6;i<=6;i++)box(i*.43,2.46,f+1.42,.42,.12,.065,i%2?amber:rust);
    box(0,1.19,-2.61,1.56,.056,.08,teak);
    for(let i=0;i<4;i++){
     const u=i*.33-.54;
     rod(P(u,.985,-2.49),P(u,1.11,-2.49),.101,.143,cream,7);
     rod(P(u,1.111,-2.49),P(u,1.16,-2.49),.136,.095,[rust,amber,sea,0x809334][i],7)
    }
   }else if(name==='GARASI'){
    for(const s of [-1,1]){
     box(s*2.4,2.75,0,.39,.11,.63,amber);
     for(let j=0;j<4;j++)box(s*2.4,.53+j*.21,.233,.26,.092,.024,amber);
     for(let j=0;j<6;j++)box(s*1.83+j*.133,1.01,-2.79,.116,.267,.177,j%2?rust:steel)
    }
    sign('GANTI OLI',2.18,1.24,f+.18,1.81,0x255765,.041)
   }else if(name==='POM MINI'){
    for(let i=-6;i<=6;i++)box(i*.42,3.12,f+1.41,.42,.073,.166,i%2?cream:rust);
    for(const s of [-1,1]){
     const x=s*1.96;
     box(x,.74,1.633,.81,.3,.055,cream);box(x,.775,1.67,.68,.227,.049,s>0?sea:rust);
     panelText(s>0?'B':'A',x,.887,1.706,.034,cream)
    }
   }else{
    for(let i=0;i<3;i++)box(0,2.45-i*.068,f+1.422,6.2,.066,.145,[0xf3bd35,rust,0x236781][i]);
    sign('BUKA',-1.53,1.73,f+.17,.69,sea,.034)
   }
  })
 }
 local(249.5,-282.2,-.51,()=>{
  sign('SAMBAL',-1.56,.43,2.351,.92,rust,.033);
  sign('AYAM',-.43,.43,2.351,.92,sea,.033)
 });
 local(-359,-150,.28,()=>{for(const s of [-1,1]){
  box(2.44*s,.3,3.1,.48,3.89,.07,sea);
  for(let j=0;j<6;j++)box(2.44*s,1+j*.47,3.146,.48,.037,.034,amber)
 }});
 // K Teknik fascia and service bay. Keep the sliding door and the Stylo clear.
 local(6.51,-8.01,PI,()=>{
  for(const s of [-1,1])rod(P(s*.86,2.74,.12),P(s*.86,3.32,-.31),.032,.032,steel,4);
 })
}

// Each frontage owns a different deterministic shopfront kit. No geometry
// extends farther than the existing overhang.
function facade16(b,w,h,d,shop,east,west,market,works,low,face,accent,home){
 const n=hash103(b.id+1107),cream=0xf0dfb6;
 if(w<3.5||h<2.43)return;
 if(shop){
  const col=market?0xb9432e:east?0x225961:west?0x807343:accent;
  const stripes=market?9:east?4:7;
  for(let j=0;j<stripes;j++){
   const a=w*((j+.5)/stripes-.5);
   face(a,h-.471,w/stripes,.127,j%2?col:cream,d+.043)
  }
  if(!low&&d>1.03){
   for(const s of [-1,1]){
    const x=(w*.5-.25)*s;
    face(x,1.18,.34,.83,cream,d-.04);
    face(x,1.24,.273,.54,col,d-.012);
    for(let j=0;j<3;j++)face(x,1.31+j*.071,.21,.021,cream,d+.003)
   }
   if(market||n>.48){
    for(let j=-3;j<=3;j++){
     const x=j*w*.095;
     face(x,1.46,.195,.344,j%2?0xc77929:0xa83828,d-.17);
     face(x,1.59,.166,.076,cream,d-.15);
     face(x,1.8,.015,h-1.85,0x705643,d-.18)
    }
   }
  }
 }else if(home&&east){
  face(0,h-.18,w,.114,0x335857,d+.022);
  for(const s of [-1,1])face(s*(w*.5-.19),.29,.127,h-.54,cream,.115)
 }else if(works){
  for(const s of [-1,1])for(let i=0;i<3;i++)face((w*.5-.2)*s,.36+i*.23,.26,.1,0xebb039,.156)
 }else if(home&&n>.59&&!low){
  const x=(w*.5-.41)*(n>.83?1:-1);
  face(x,1.38,.44,.28,0x246161,.118);
  for(const s of [-1,0,1])face(x+.091*s,1.47,.048,.105,cream,.132)
 }
}

// One nearby sound event at a time, mixed into the existing user-controlled bus.
let audioDue16=0;
function soundscape16(listener,heading,under){
 if(!singing||!mix7||orbit||flying||townTime<audioDue16)return;
 audioDue16=townTime+1.6+Math.random()*2.9;
 const night=time6===6;
 let closest=21,target;
 function check(kind,x,z){
  const dist=Math.hypot(x-listener.x,z-listener.z);
  if(dist<closest){target={kind,x,z};closest=dist}
 }
 if(!night){
  for(const [kind,x,z] of doors15)check(kind,x,z);
  for(const p of vendors1014)check('KEDAI',p.x,p.z);
  check('KEDAI',36,-26);check('KEDAI',249,-282);check('GARASI',5,-6);
  check('lapangan',63,-23);check('ayam',11,-16);check('daun',-3,-7)
 }
 if(!target)return;
 const {x,z,kind}=target;
 const pan=((x-listener.x)*cos(heading)+(z-listener.z)*sin(heading))/Math.max(1,closest);
 const volume=.047*(1-closest/21)**2*acoustics104(listener,target);
 if(volume<.001)return;
 const noise=(hz,len,gain,delay=0)=>cue7(hz,0,len,gain*volume,pan,delay,'noise');
 const chink=(hz,len,gain,delay=0)=>cue7(hz,hz*.98,len,gain*volume,pan,delay);
 if(under&&rain104>.1){
  for(let j=0;j<5;j++){const t=j*.165+Math.random()*.104;noise(2960,.068,.48,t);chink(788+Math.random()*250,.064,.19,t)}
 }else if(kind==='GARASI'&&time6<5){
  noise(940,.52,.96);
  for(let j=0;j<2;j++){noise(3950,.067,.94,.59+j*.21);chink(1850,.194,.51,.59+j*.21)}
 }else if(kind==='KEDAI'){
  noise(3160,1.35,.36);chink(1518,.185,.53,.56);chink(2490,.16,.23,.571);noise(510,1.46,.73,.7)
 }else if(kind==='MINI MART'){
  noise(412,.65,.56);noise(2930,.12,.36,.13);chink(2240,.085,.63,.3)
 }else if(kind==='POM MINI'){noise(630,1.6,.88);noise(4200,.13,.9,1.32)}
 else if(kind==='lapangan'&&!rain103()){
  for(let j=0;j<3;j++){cue7(139,64,.18,volume,pan,j*.38);noise(830,.095,.59,j*.38)}
 }else if(kind==='ayam'&&time6<3){
  for(const d of [0,.16,.54])cue7(619,379,.118,volume*.5,pan,d,'triangle')
 }else noise(544+wind105*380,1.72,.56)
}
function vergeLife16(c){
 if(!prefs103.animals||fast105||c.y>36||survey9!==null)return;
 for(const [x,z,r] of [[4.58,36.18,1.61]]){
  if(Math.hypot(x-c.x,z-c.z)>12||Math.hypot(x-pos.x,z-pos.z)<1)continue;
  cat7(x,z,r,true,0xd2b591,.71);walkersVisible=true;at()
 }
}

// Explicit tags win over decorative shop labels. Do not assign a religion
// to a building merely because its category is a place of worship.
function localUse16(b,tag,w,h,face){
 if(w<4.1)return;
 const src=sourceUse1010(b);
 if(tag==='worship'){
  const arch=src?.building==='mosque'||b.kind==='mosque'||src?.religion==='muslim';
  const col=arch?0x295e55:0x785747;
  for(const s of [-1,1]){
   const a=s*(w*.5-.32);
   face(a,.22,.29,h-.41,col,.13);
   for(let i=0;i<3;i++)face(a,.68+i*.53,.29,.052,0xeac067,.14)
  }
  if(arch&&h>2.58){
   for(let i=0;i<12;i++){
    const t=i*PI/12,r=t+PI/12;
    const q=(a,k)=>P(cos(a)*(.92+k),h-.61+sin(a)*(.43+k),.139);
    quad(q(t,0),q(t,.071),q(r,.071),q(r,0),0xd9ad57)
   }
  }
 }else if(tag==='institution'){
  for(let i=0;i<3;i++)face(0,h-.32+i*.063,w,.056,i===2?0xdf4a42:0xf0dbac,.143);
  if(src?.amenity==='school'||src?.building==='school'){
   face(0,h-.436,w*.48,.39,0x294f62,.155);panelText('SEKOLAH',0,h-.237,.167,.048,0xffeaca)
  }
 }else if(tag==='shed'&&w>5){
  for(let j=0;j<9;j++)face(0,.24+j*(h-.55)/9,w*.76,(h-.55)/9-.018,j%2?0x667475:0x6f7e80,.175)
 }
}

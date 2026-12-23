'use strict';
// Survey coordinates are local metres, east tilted 15° clockwise.
// Each additional road joins an existing vertex or a measured intermediate node.
const routes102=[
 ['Surya Kencana',3.68,[surya[0],[42,-294],[29.7,-319.5],[26,-354],[24,-408],[23.9,-450.5],[16,-504]],'avenue'],
 ['Utara Padurenan',1.48,[atas[0],[-52.3,-326.2],[-55,-350],[-115,-342],[-157,-355],[-197,-386],[-217,-431]],'lane'],
 ['Jalan sekolah',1.62,[surya[0],[96,-280],[137,-278],[185,-278],[222,-278],[242.7,-275.8],[254,-277],[267,-284],[276,-296],[320,-294],[365,-294],[417,-285]],'lane'],
 ['Jambon Margi',1.29,[[222,-278],[209,-305],[190,-322],[190,-365],[188,-413],[199,-433],[209.7,-437.1],[221,-476]],'lane'],
 ['Gang bidan',1.13,[[190,-322],[227,-322],[245.9,-319.7],[249,-367],[249,-425],[199,-433]],'lane'],
 ['Gang mebel',1.18,[[188,-413],[144,-412]],'lane'],
 ['Jalan Kecil',1.47,[[242.7,-275.8],[250,-261],[263,-217],[315,-218],[361,-207],[402,-199],[424.8,-198.3],[481,-188]],'shops'],
 ['Gang kebun',1.24,[[263,-217],[245,-215],[247,-166],[248,-147]],'garden'],
 ['Timur Gempol',1.58,[[424.8,-198.3],[423,-149],[427.1,-85.1],[422,-18],[407,84],[404.8,110.7],[402,164],[393,180],[380,210]],'garden'],
 ['Kampung timur',1.43,[east10.at(-1),[280,149],[301.6,157],[318,167],[360,167],[402,164],[460,163],[501,177]],'lane'],
 ['Akses Mas Village',1.23,[[301.6,157],[282,134],[281,106],[273,74],[263,60]],'garden'],
 ['Simpang batako',1.33,[[136.5,220.9],[162,223],[220,221],[259,218],[284,219],[308,225],[318,167]],'lane'],
 ['Gang Al-Akbar',1.29,[[308,225],[310,251],[319.2,282.2],[319.9,293],[321.6,311],[326,315],[357,311],[374,297]],'garden'],
 ['Gang Jamur',1.12,[[259,218],[263,287],[259,331],[246,382],[242,451]],'lane'],
 ['Padurenan selatan',1.56,[lane10.at(-1),[140,348],[136.9,402.6],[133,455],[136,509]],'lane'],
 ['Gang selatan',1.26,[[136.9,402.6],[79,401],[0,388],[-64,380],[-103,364],[-172,361],[-222,358],[-230,375],[-301,367]],'lane'],
 ['Gang tengah',1.15,[[136.5,220.9],[112,221],[72,222],[10,215],[2,218]],'lane'],
 ['Gang pagar',1.04,[[139,98],[179,101],[210,101],[238,107],[281,106]],'lane'],
 ['Akses parkir',2.81,[sara10[8],[137,-65],[163,-69],[187,-57],[194,-36]],'parking'],
 ['Kencana Selatan',1.05,[[190,-365],[157,-362],[126,-350]],'garden']
];
const firstNew102=paths.length;
// Keep the old seeds for the centre and the Vida return route.
function lanes102(){
 let save=seed;seed=102451;groundPass=true;
 for(const [name,w,path,kind] of routes102){
  paths.push(path);widths.push(w);
  const paved=w>=2.5,col=paved?0x757575:kind==='garden'?0xb5a695:0xc2b7a3;
  for(let i=1;i<path.length;i++){
   const a=path[i-1],b=path[i];
   segments.push([...a,...b,w,false]);
   line(a,b,w+(paved?1.16:.31),.023,0xa69171);
   line(a,b,w,.032,col);spot(...a,w,w,col,.032,12);
   const len=apart(a,b),dx=(b[0]-a[0])/len,dz=(b[1]-a[1])/len;
   const p=(s,k)=>[a[0]+s*dx-k*dz,a[1]+s*dz+k*dx];
   if(paved){
    for(let side of [-1,1])line(p(0,w*side),p(len,w*side),.13,.044,0xc6bda7)
   }else{
    detail=1;
    for(let s=2.8;s<len;s+=rn(3.1,4.8))line(p(s,-w),p(s+.06,w),.014,.035,0x817263);
    for(let side of [-1,1])line(p(0,(w+.11)*side),p(len,(w+.11)*side),.075,.034,0x675c4f);
    detail=0
   }
  }
 }
 groundPass=false;seed=save
}

// Main walls, roof silhouettes and collisions stay resident. Small fittings
// are rebuilt deterministically from their address when a street comes into view.
const blocks102=new Map(),shops102=[];
function near102(x,z,draw){
 const X=Math.floor(x/24)*24+12,Z=Math.floor(z/24)*24+12,key=X*4096+Z;
 if(!blocks102.has(key))blocks102.set(key,{x:X,z:Z,items:[],mesh:null,data:null});
 blocks102.get(key).items.push(draw)
}
function nearRoad102(x,z,r){
 for(const [a,b,c,d,w] of segments){
  const e=w+r;
  if(x<Math.min(a,c)-e||x>Math.max(a,c)+e||z<Math.min(b,d)-e||z>Math.max(b,d)+e)continue;
  if(distLine(x,z,a,b,c,d)<e)return true
 }
 return false
}
function crown102(x,z,h,i){
 at(x,z);const r=h*.34;
 rod(P(0,0,0),P(.22,h*.78,-.12),h*.031,.083,0x77563c,4);
 surfaceKind7=6;
 const col=[0x658c36,0x4d803c,0x618442,0x3e703b][i%4];
 for(let k=0;k<6;k++){
  const a=k*PI/3,b=a+PI/3,l=r*(1+.19*sin(i+k*3.75)),m=r*(1+.19*sin(i+(k+1)%6*3.75));
  const v=P(l*cos(a),h*.8,l*sin(a)),u=P(m*cos(b),h*.8,m*sin(b));
  tri(v,u,P(-.12,h*1.06,0),col,.98+cos(a)*.18);
  tri(v,u,P(.22,h*.56,-.12),col,.67)
 }
 surfaceKind7=0;
 near102(x,z,()=>{
  at(x,z);
  for(let j=0;j<5;j++){
   const a=j*2.4+i;
   rod(P(.12,h*.4,0),P(.58*r*cos(a),h*.78,.58*r*sin(a)),.087,.036,0x805835,4);
   blob(.61*r*cos(a),h*(.76+.13*sin(a)),.61*r*sin(a),r*.6,h*.157,r*.53,tone(col,rn(.83,1.18)),5)
  }
  for(let j=0;j<5;j++)rod(P(.1,.56,0),P(.76*sin(j*1.26),0,.76*cos(j*1.26)),.13,.025,0x6c523b,3)
 });at()
}
function frontage102(x,z,r,w,i,c,shop=false){
 const h=3.26+(i%4)*.099,a=w/2,d=3.45,tile=[0x804533,0xb66446,0x9f563c,0x785244,0x77756c][i%5];
 const trim=[0x854e36,0xf0ddba,0x537876,0x543935][i%4];
 at(x,z,r);
 if(!shop){
  block(x,z,w,d*2,r);
  surfaceKind7=11;box(0,-.5,0,w,h+.5,d*2,c);surfaceKind7=0;
  face10(-w*.24,.18,d+.02,1.12,2.32,timber);
  face10(w*.16,.92,d+.02,w*.34,1.47,0x354955)
 }else{
  const edge=(u,v,b,l)=>{const p=P(u,0,v);block(p[0],p[2],b,l,r);box(u,-.25,v,b,h+.25,l,c)};
  edge(0,-d,w,.16);for(const k of [-1,1])edge(k*a,0,.15,d*2);
  box(0,-.24,0,w,.38,2*d);box(0,h-.6,d,w,.6,.13,trim);
  shops102.push([x,z,r]);
  for(let s of [-1,1])box(s*(a-.48),.14,-.3,.72,2.19,5.21,0x765038);
  box(1.48,.14,2.21,2.07,.79,.79,trim);
  const p=P(1.48,0,2.21);block(p[0],p[2],2.07,.79,r)
 }
 surfaceKind7=abs(cos(r))>.7?7:10;
 for(const s of [-1,1]){
  quad(P(-a-.26,h,(d+.48)*s),P(a+.26,h,(d+.48)*s),P(a+.26,h+1.32,0),P(-a-.26,h+1.32,0),tile,s>0?1:.8);
  tri(P(a*s,h,-d),P(a*s,h,d),P(a*s,h+1.32,0),c,.82)
 }
 surfaceKind7=0;
 const end=d+1.67;
 quad(P(-a,h-.33,d),P(a,h-.33,d),P(a,h-.86,end),P(-a,h-.86,end),i%3?0x808787:0x984e3f);
 face10(0,h-.99,end,w,.15,trim);
 for(let s of [-1,1])face10(s*(a-.2),0,end-.1,.14,h-.81,trim);
 quad(P(-a,.156,d),P(a,.156,d),P(a,.156,end),P(-a,.156,end),0xbea997);
 near102(x,z,()=>{
  at(x,z,r);
  box(0,h+1.28,0,w+.65,.133,.19,tile);box(0,h-.139,d+.48,w+.58,.155,.11,0x604635);
  box(a-.12,0,d+.14,.087,h,.088,0xabc1b9);
  box(0,-.23,end,w,.389,.12,0x978879);
  for(const s of [-1,1])box(s*(a-.2),0,end-.11,.139,h-.83,.135,trim);
  for(let n=0;n<9;n++)rod(P((n-4)*w/9,h-.32,d),P((n-4)*w/9,h-.85,end),.017,.017,0xb3ada0,3);
  if(shop){
   for(let k of [-1,1])for(let j=0;j<3;j++){
    box(k*(a-.48),.55+j*.56,-.26,.85,.052,5.17,0xdeb77a);
    for(let n=0;n<10;n++)box(k*(a-.72),.61+j*.56,n*.46-2.43,.32,rn(.21,.441),.36,pick([0xf1b03b,0xb34e3c,0x367b72,0xd4ddac]))
   }
   box(1.48,.94,2.21,2.06,.62,.72,0x48696c);box(1.48,1.56,2.21,2.14,.07,.77,timber);
   box(0,2.84,0,1.37,.07,.146,0xfff1ac);
   for(let j=0;j<8;j++)box((j-3.5)*.22,2.09,3.11,.2,.56,.11,pick([0xd74930,0x7ebc64,0xf9be3e]));
   panelText('WARUNG',0,h-.32,d+.08,.082,0xffefc8)
  }else{
   face10(0,.175,d+.01,w,.42,tone(c,.7));
   for(let j=-1;j<2;j++)box(w*.16+j*w*.129,.91,d+.063,.061,1.51,.073,trim);
   for(let j=0;j<2;j++)box(w*.16,.918+j*1.39,d+.065,w*.351,.09,.074,trim);
   for(let j=0;j<6;j++)face10((j-3)*.22,2.62,d+.043,.156,.122,0x51433e);
   box(-w*.24+.36,1.13,d+.074,.065,.191,.08,0xd0b15f);
   box(-a+.26,1.37,d+.13,.24,.36,.24,0x525651);
   face10(-a+.26,1.53,d+.258,.17,.113,0xc0ccc1);
   if(i%4===0){
    box(a-.72,2.12,d+.205,.82,.52,.4,0xe7e2d5);
    rod(P(a-.65,2.38,d+.4),P(a-.65,2.38,d+.44),.205,.205,0x686f6d,9)
   }
   if(i%5===2)rod(P(a-1,h+1,.4),P(a-1,h+2.38,.4),.61,.59,0xc37b3b,9);
   for(let s of [-1,1])spot(-w*.24+.077*s,end-.36,.069,.158,0x32425b,.169,8);
   if(i%3===1){
    box(w*.15,.17,d+.86,1.35,.39,.5,timber);
    box(w*.15,.55,d+.63,1.35,.51,.073,0x674537)
   }
   rod(P(a-.59,.16,end-.45),P(a-.59,.63,end-.45),.22,.31,0xa15539,7);
   plant(a-.59,end-.45,.94);
   if(i%2)for(let n=0;n<5;n++)blob(a-.58+.23*cos(n*2),.89+.12*sin(n*2),end-.45+.21*sin(n*2),.12,.1,.12,0xdc6684,4)
  }
 });
 at()
}
function streets102(){
 const colors=[0xe6d8b9,0x91c4af,0xd6c2a3,0x95bbca,0xefbc92,0xc2c2ac,0xb0bf83,0xede2d7,0xaaa398];
 let i=0;
 for(const [name,w,path,kind] of routes102){
  const fn=survey(path),len=along10(path).at(-1);
  let last=null;
  for(let s=6;s<len;s+=24){
   const [x,z]=fn(s,w+1.07);
   if(nearRoad102(x,z,.62)||occupied(x,z,.27))continue;
   rod(P(x,0,z),P(x,6.15,z),.094,.065,0x777168,4);
   if(last&&apart(last,[x,z])<28){
    for(let h of [5.7,5.98]){
     let p=P(last[0],h,last[1]);
     for(let j=1;j<=4;j++){
      let t=j/4,q=P(mix(last[0],x,t),h-.52*sin(PI*t),mix(last[1],z,t));
      quad(p,q,[q[0],q[1]+.034,q[2]],[p[0],p[1]+.034,p[2]],0x282832);p=q
     }
    }
   }
   if(s%48===6)box(x,5.69,z,.54,.092,.27,0xffecaf);
   last=[x,z]
  }
  for(let side of [-1,1]){
   for(let s=6.5;s<len-4;s+=rn(7.35,9.7)){
    i++;
    const garden=kind==='avenue'||kind==='parking'||kind==='garden'&&side<0||name==='Gang Al-Akbar'&&s>42;
    const [x,z,r]=fn(s,side*(w+rn(5.68,6.34)));
    if(nearRoad102(x,z,4.54)||occupied(x,z,4.1)||Math.hypot(x-5.75,z+1.2)>515)continue;
    if(garden||i%6===4){
     const [X,Z]=fn(s,side*(w+1.98));
     if(!nearRoad102(X,Z,1.2)&&!occupied(X,Z,1))crown102(X,Z,rn(5.1,8.41),i);
     if(i%2&&kind!=='parking')near102(x,z,()=>{banana(x,z,4.12)});
     continue
    }
    frontage102(x,z,r,rn(5.69,7.4),i,pick(colors),kind==='shops'&&i%3===0||i%32===0)
   }
  }
 }
}
function build102(){
 const prev=seed;seed=12561;at();detail=0;
 landmarks102();streets102();oldStreets102();seed=prev;at()
}
// Stream small components with a 24 m grid. Each cell has its own seed.
// Shared material stays on the GPU, individual buffers are released on exit.
let origin102=null;
const live102=new Set(),pending102=[];
function bake102(b){
 const oldSeed=seed,shade=shadow;
 origin102=new Map();shadow=false;seed=(b.x*127+b.z*4591+4)>>>0;
 try{
  for(const draw of b.items){at();draw()}
  for(const g of origin102.values()){
   g.data=g.data.slice(0,g.used*10);g.mat=g.mat.slice(0,g.used);g.r*=1.42
  }
  return origin102
 }finally{origin102=null;at();seed=oldSeed;shadow=shade;detail=surfaceKind7=0;groundPass=false}
}
function stream102(c,scene,mat){
 if(rearPass101)return;
 const low=economy107()||quality6==='auto'&&(!scene||budget6<440000);
 const max=c.y>42?0:saving107()?23:low?34:quality6==='ultra'?58:47;
 pending102.length=0;
 for(const b of live102){
  const d=Math.hypot(c.x-b.x,c.z-b.z);
  if(!max||d>max+15){
   if(b.mesh){
    b.mesh.removeFromParent();
    for(const m of b.mesh.children)m.geometry.dispose()
   }
   live102.delete(b);b.mesh=b.data=null;bgKey=''
  }
 }
 if(!max)return;
 // Only bias prefetch. The loaded circle remains centered at the camera.
 const lead=vehicle&&!bench105&&survey9===null&&!orbit?clamp(speed*.73,-5,12):0;
 const ax=c.x+lead*sin(vehicle?.yaw||0),az=c.z-lead*cos(vehicle?.yaw||0);
 const m=Math.floor(c.x/24),n=Math.floor(c.z/24),span=Math.ceil(max/24);
 for(let i=m-span;i<=m+span;i++)for(let j=n-span;j<=n+span;j++){
  const b=blocks102.get((i*24+12)*4096+j*24+12);if(!b||live102.has(b))continue;
  b.dist=(c.x-b.x)**2+(c.z-b.z)**2;
  if(b.dist<max*max){
   b.dist=.28*b.dist+.72*((ax-b.x)**2+(az-b.z)**2);pending102.push(b)
  }
 }
 pending102.sort((a,b)=>a.dist-b.dist);
 const count=Math.min(pending102.length,low?1:2,Math.max(0,20-live102.size)),start=performance.now();
 for(let i=0;i<count;i++){
  if(i&&performance.now()-start>1.7){dirty=true;break}
  const b=pending102[i],data=bake102(b);
  if(scene){b.mesh=buildTiles7(mat,data);scene.add(b.mesh)}
  else b.data=data;
  live102.add(b);bgKey=''
 }
 if(pending102.length>count)dirty=true
}
function detailsCanvas102(c,moving){
 const range=moving||economy107()?16:31;
 for(const b of live102)if(b.data)for(const g of b.data.values()){
  const x=g.x-c.x,z=g.z-c.z;
  if(x*sx-z*cz< -g.r-3||Math.hypot(x,z)>range+g.r)continue;
  drawCell(g)
 }
}
// Architectural profiles from the road. Interiors and temporary activity are illustrative.
function landmarks102(){
 const white=0xeae5d7,iron=0x354646;
 // Workshop seen across the bridge approach: lean-to, timber truss, partly open front.
 at(-37.5,-290.1,.06);
 for(const x of [-3.6,0,3.6])box(x,-.09,1.8,.159,3.32,.159,timber);
 for(const y of [2.67,3.12])box(0,y,1.8,7.5,.134,.19,timber);
 box(1.8,0,-1,3.64,2.9,.15,0xd8d8ce);box(0,0,-3,7.2,3.21,.15,0xa59482);
 block(-37.7,-293.1,7.2,.18,.06);
 box(0,3.18,0,7.9,.13,6.55,0x777768);
 for(let i=0;i<9;i++)blob(-2.98+rn(-.42,.43),.24+.51*(i%3),rn(.8,1.94),.46,.43,.55,0xbab396,6);
 // Tile-roof kiosk, red corrugated awning and glass case.
 at(249.5,-282.2,-.51);
 box(0,-.5,-1.38,5.62,3.53,.14,0x69946d);
 roof(6.2,5.94,3.12,1.47,0x965238);
 for(let s of [-1,1])box(s*2.67,0,2.27,.14,3.09,.14,timber);
 box(-.62,0,1.93,3.31,.69,.77,0x804932);
 box(-.62,.69,1.93,3.21,1.03,.63,0x324846);
 for(let x of [-2.2,-1.14,0,.93])box(x,.65,2.28,.067,1.09,.068,timber);
 for(let i=0;i<22;i++){
  let x=-2.86+.26*i;
  quad(P(x,3,2.9),P(x+.26,3,2.9),P(x+.26,1.93,3.42),P(x,1.93,3.42),0x995f5d,i%2?.93:1.05)
 }
 box(1.86,.46,2.38,1.22,1.12,.06,0x5c3920);
 for(let i=0;i<3;i++)panelText(['NASI','UDUK','PAGI'][i],1.86,1.37-.33*i,2.43,.053,0xffcb61);
 at();for(const [x,z,r] of [[249,-283.5,-.51],[250,-280.5,-.51]])block(x,z,3,.69,r);
 near102(249.5,-282.2,()=>{
  at(249.5,-282.2,-.51);
  for(let j=0;j<2;j++){
   box(-.62,.74+j*.48,2.29,3.17,.035,.22,0xb3c4bb);
   for(let i=0;i<9;i++){
    let u=i*.34-1.98,v=.76+j*.48;
    rod(P(u,v,2.31),P(u,v+.074,2.31),.087,.131,0xddd6c7,6);
    blob(u,v+.115,2.31,.113,.055,.109,pick([0x98481e,0xe1ab48,0xc4b455,0x7b9e40]),5)
   }
  }
  for(let i=0;i<6;i++){
   const x=.83+i*.31;
   rod(P(x,2.85,2.64),P(x,1.53,2.64),.013,.013,0x67483c,3);
   for(let j=0;j<3;j++)box(x,1.42+j*.18,2.64,.149,.169,.057,[0xacab36,0xb54530,0x8ca6ab][i%3])
  }
 });
 // Jambon Margi: tiled skirt, lime render, blue cloth over the porch.
 at(206.7,-426.6,3.12);
 surfaceKind7=11;box(0,-.16,-1,7,3.44,3,0x93b738);surfaceKind7=0;block(206.7,-425.6,7,3,3.12);
 roof(7.65,5.31,3.38,1.29,0x80614e);
 for(let j=0;j<7;j++)for(let k=0;k<16;k++)face10((k-7.5)*.427,.11+j*.124,.51,.41,.114,pick([0x995937,0xdeba96,0x6b4c3f]));
 for(let x of [-2.63,1,2.77])face10(x,.99,.52,.68,1.65,0x54372e);
 face10(1.97,.084,.54,.991,2.65,timber);
 for(let x of [-3.3,.59,3.32])box(x,0,2.35,.16,3.4,.16,0xb76736);
 face10(-1.24,1.38,2.46,3.51,1.59,0x385987);panelText('SENAM',-1.24,2.54,2.49,.11,white);
 for(let i=0;i<4;i++)face10(-1.24,1.6+i*.18,2.492,2.62-i*.18,.053,0xb7c3ca);
 // A white fence with alternating arched bays alongside the banana grove.
 for(let j=0;j<13;j++){
  let x=315.7,z=270+j*3.06;
  if(nearRoad102(x,z,1.56))continue;
  at(x,z,1.57);box(0,-.22,0,3.07,1.76,.21,0xbecddc);
  box(1.5,0,0,.24,2.18,.32,white);
  for(let i=0;i<8;i++){
   let a=i*PI/8,b=a+PI/8;
   tri(P(0,1.54,.11),P(1.5*cos(a),1.54+.43*sin(a),.11),P(1.5*cos(b),1.54+.43*sin(b),.11),0xd6e0ed)
  }
  for(let n=-1;n<2;n++)face10(n*.35,.51,.12,.09,.65,0x8da6bd);
  block(x,z,3.06,.24,1.57);at()
 }
 for(let j=0;j<10;j++)banana(323.9+rn(0,2.6),277+j*3.3,rn(3.6,5.37));
 for(let j=0;j<6;j++)crown102(310+j*4.7,321+3*sin(j),6.7+sin(j*5),j);
 frontage102(319.6,322,3.08,6.9,22,0xe5d5ae);
 at();
 // White railings along the eastern and southern lanes.
 for(const [x,z,r] of [[431,-85,-1.54],[133,395,1.56],[139,227,-1.54],[19,-442,1.61]]){
  at(x,z,r);
  for(let s=-4;s<=4;s++){
   const p=P(s*2.12,0,0);
   if(nearRoad102(p[0],p[2],1.1))continue;
   box(s*2.12,-.18,0,2.13,.91,.13,0xd1d3cb);
   box(s*2.12+1,0,0,.18,1.93,.18,white);
   box(s*2.12,1.57,0,2.11,.067,.07,white);
   detail=1;
   for(let j=-4;j<5;j++)box(s*2.12+j*.211,.7,0,.051,.88,.05,z< -400?0x494739:white);
   detail=0;block(p[0],p[2],2.12,.16,r)
  }
 }
 at(19.1,-453,1.61);box(0,0,0,1.5,2.1,.33,white);face10(0,.5,.18,1,1.4,0x254982);panelText('2',0,1.25,.21,.19,white);
 at(36,-319,-1.26);box(0,.84,0,3.16,1.63,.11,0x227157);for(let x of [-1.18,1.18])box(x,0,0,.09,2.43,.11,white);
 panelText('KENCANA',0,2.08,.071,.081,white);panelText('VIDA',-.24,1.43,.071,.079,white);
 // Vida event field, two rows of temporary pointed tents, and lakeside portico.
 for(let j=0;j<8;j++){
  const x=-186-(j%4)*5.44,z=-190+Math.floor(j/4)*5.42;
  if(nearRoad102(x,z,3.7)||occupied(x,z,2.4))continue;
  at(x,z);
  for(let k=0;k<4;k++){
   const a=k*PI/2+PI/4,b=a+PI/2;
   tri(P(3.69*cos(a),2.48,3.69*sin(a)),P(3.69*cos(b),2.48,3.69*sin(b)),P(0,5.09,0),j%4===1&&k%2?0xc5624d:0xfff9ec,.84+k*.06);
   box(2.52*Math.sign(cos(a)),0,2.52*Math.sign(sin(a)),.078,2.5,.078,white)
  }
  box(0,0,-2.52,5,2.49,.04,white)
 }
 at(-359,-150,.28);
 for(let s of [-1,1])for(let k of [-1,1])box(s*2.44,-.14,k*2.73,.68,5.43,.71,white);
 box(0,4.43,0,10.5,1.23,8.8,white);
 // Open, elevated sunshade over the driveway.
 for(let k of [-1,1]){
  box(k*2.44,5.65,0,.54,1.19,.54,white);
  box(0,6.84,k*3.91,10.4,.38,.4,white)
 }
 for(let j=-2;j<=2;j++)box(2.01*j,6.82,0,.29,.32,7.77,white);
 for(let j=-4;j<5;j++)box(j*1.11,5.67,0,.23,.19,8.91,white);
 for(let s of [-1,1])box(0,5.63,s*4.31,10.5,.32,.24,white);
 at();
 // Entry island, timber guard and a shared wall of the school courtyard.
 for(let x=-476;x< -425;x+=3.2){
  const z=-112.6;
  for(let y of [.34,.67])rod(P(x,y,z),P(x+3.2,y,z),.033,.033,0x4b6537,4);
  rod(P(x,0,z),P(x,.79,z),.04,.04,iron,4);
  if(x< -457)plant(x,-111.6,.97)
 }
 for(let j=0;j<14;j++){
  const x=33-j*.86,z=-367+j*.1;
  if(!nearRoad102(x,z,1.12))plant(x,z,rn(.64,1.1))
 }
 // Blue shopfront and cream arcade on the west route.
 at(-231.6,261.2,.1);face10(0,.05,3.29,7.25,3.39,0x78bbd4);
 face10(0,3.27,3.32,7.36,.18,0x23599a);face10(-.64,.04,3.33,3.89,2.57,0x283535);face10(2.21,.95,3.33,1.16,1.39,0x32474b);
 face10(-1.38,.21,4.6,2.19,2.31,0x32795c);box(.6,.05,4.67,1.22,1.65,.08,0x2c679f);
 at(-335.2,267.9,.068);
 for(let k of [-3.7,0,3.7]){
  box(k,.06,4.62,.32,2.85,.34,0xede7c8);box(k,2.55,4.62,.53,.18,.49,0xf8efcf)
 }
 for(let k of [-1.85,1.85])for(let j=0;j<10;j++){
  const a=j*PI/10,b=a+PI/10;
  quad(P(k+1.88*cos(a),2.26+.65*sin(a),4.83),P(k+1.88*cos(b),2.26+.65*sin(b),4.83),P(k+1.88*cos(b),3.23,4.83),P(k+1.88*cos(a),3.23,4.83),0xf2ebce)
 }
 at()
}
const humps102=[[.42,55,1.12],[.36,82,1.11],[.79,99,1.12],[139.83,104,1.37],[138.1,372,1.58]];
function height102(x,z){
 for(const [u,v,w] of humps102){
  const t=abs(z-v);
  if(t<.55&&abs(x-u)<w)return .067*(1-t/.55)
 }
 return 0
}
function oldStreets102(){
 // Timber yard, variegated clay and shaded front veranda.
 near102(6,-11,()=>{
  at(7.8,-10);
  for(let j=-5;j<6;j++)box(j*.444,.28,.2,.013,.006,3.6,0xb58256);
  for(let j=-4;j<5;j++)box(0,.28,j*.43,4.95,.007,.012,0xb58256);
  for(let k of [-1,1]){
   box(1.57*k,2.81,-2.14,.025,.57,.024,0x4f412b);
   rod(P(k*1.95,.28,-1.4),P(k*1.95,.64,-1.4),.22,.175,0x345566,6)
  }

  at(10.23,-8,.44);
  for(let j=0;j<6;j++)rod(P(j*.051,.13,.09),P(j*.051-.48,1.12,.18),.043,.024,0xa88962,4);
  at();
  for(let i=0;i<120;i++){
   const x=rn(-7.1,12.34),z=rn(-24,-6);
   if(x>1.85&&z> -12.52)continue;
   tri(P(x,.056,z),P(x+.127,.055,z+.073),P(x+.12,.061,z-.04),pick([0xa88042,0xa58741,0xcaac75,0x76583a]))
  }
 });
 // Small items at the entrances and service bench.
 near102(6,-3,()=>{
  at(5.75,-1.2);
  for(const x of [-1.3,-1.04,-.78])rod(P(x,.782,-3.41),P(x,.905,-3.41),.067,.081,0x97bcc3,8);
  box(2.57,.35,-.2,.47,.52,.47,0xe3e1ce);
  rod(P(2.57,.88,-.2),P(2.57,1.33,-.2),.183,.16,0x82bdda,9);
  for(let j=0;j<9;j++)box(-2.08+j*.091,1.18,4.36,.037,.094,.21,j%2?0xc53e2d:0x254264)
 });
 for(const [x,z] of [[3.31,51],[2.91,58],[234,46],[80,122],[-47,-328]]){
  at(x,z);rod(P(0,0,0),P(.22,3.27,0),.12,.075,0x8b8649);
  for(let j=0;j<12;j++){
   const a=j*2.4,y=rn(2.4,3.83),l=rn(.91,1.48);
   rod(P(.22,3.2,0),P(l*cos(a),y,l*sin(a)),.034,.02,0x7b9f42,3);
   const p=P(l*cos(a),y,l*sin(a));
   for(let k=0;k<7;k++){
    const v=a+k*.897;
    tri(p,P(p[0]-x+.45*cos(v),y+.05,p[2]-z+.45*sin(v)),P(p[0]-x+.24*cos(v+.59),y+.09,p[2]-z+.24*sin(v+.59)),0x548138)
   }
  }
  at()
 }
 for(const [x,z,w] of humps102){
  groundPass=true;
  for(const s of [-1,1])for(let j=0;j<9;j++){
   const p=(n,t)=>P(x+w*(n/4.5-1),.038+.067*(1-t),z+s*t*.55);
   quad(p(j,0),p(j+1,0),p(j+1,1),p(j,1),j%2?0xb8ab8f:0x857c6f)
  }
  groundPass=false
 }
 for(const path of paths){
  const fn=survey(path),len=along10(path).at(-1);
  if(path===atas)continue;
  for(let s=9;s<len;s+=22){
   const [x,z]=fn(s),w=path===paths[0]?1.03:1.16;
   near102(x,z,()=>{
    at();groundPass=true;
    const side=rn(0,1)>.5?1:-1;
    const p=(t,k,h)=>{let [a,b]=fn(t,k);return P(a,h,b)};
    for(let j=0;j<10;j++){
     let t=rn(s-6,s+6),k=side*rn(.68,1.08)*w,l=rn(.038,.145);
     tri(p(t,k,.048),p(t+l,k+.017,.048),p(t+l*.78,k+.052,.047),pick([0x7c6a46,0x97846d,0xa39575]))
    }
    const [a,b]=fn(s,side*.63);
    if(s%3===0)spot(a,b,.26,.58,0x958570,.041,9);
    let k=-.69;
    for(let i=0;i<9;i++){
     let v=k+rn(-.15,.18);
     quad(p(s+.14*i,k,.044),p(s+.14*i+.011,k,.044),p(s+.14*i+.151,v,.044),p(s+.14*i+.14,v,.044),0x72695c);k=v
    }
    groundPass=false
   })
  }
 }
 // A few light background roof forms behind the narrow plots.
 for(const [name,w,path,kind] of routes102){
  if(kind!=='lane'&&kind!=='shops')continue;
  const fn=survey(path);
  for(let s=10;s<along10(path).at(-1);s+=12.8)for(let side of [-1,1]){
   const [x,z,r]=fn(s,side*17.1);
   if(nearRoad102(x,z,6.4)||occupied(x,z,5.53)||Math.hypot(x,z)>524)continue;
   if(rand()<.32){crown102(x,z,7.19,3);continue}
   block(x,z,8,8,r);at(x,z,r);box(0,-.32,0,8,3.67,8,0xd7c3a9);
   const tile=pick([0xae6344,0x914531,0x796757]);
   for(const k of [-1,1]){
    quad(P(-4.5,3.29,k*4.42),P(4.5,3.29,k*4.42),P(4.5,4.89,0),P(-4.5,4.89,0),tile,k>0?1:.74);
    tri(P(k*4,3.33,-4),P(k*4,3.33,4),P(k*4,4.87,0),0xb29576);
    face10(k*1.45,1.04,4.01,1.44,1.45,glass)
   }
   at()
  }
 }
}
// Visibility checks for distant pedestrians cost less than drawing a hidden rig.
function hidden102(c,x,z,d){
 if(d<9||c.y>level(c.z,c.x)+3.2)return false;
 for(let i=3;i<d-1.7;i+=3.4)if(occupied(mix(c.x,x,i/d),mix(c.z,z,i/d),0))return true;
 return false
}
function actorLimit102(){
 return fast105?3:saving107()?4:[6,12,20,32][tier103()]
}
let actors102=0;
function gardenLife102(c){
 if(time6>4)return;
 const t=townTime;
 for(const [x,z] of [[3.74,-9.2],[2.28,52],[-175,-209],[323,275],[89,121],[235,55],[25,-441],[249,-279],[-384,-155]]){
  if(Math.hypot(x-c.x,z-c.z)>16)continue;
  const n=actorLimit102()===6?2:5;
  for(let k=0;k<n;k++){
   at(x+1.32*sin(t+k),z+.72*cos(2*t+k),t+k);
   const h=1.38+.42*cos(2*t+k);
   for(let s of [-1,1])tri(P(0,h,-.047),P(0,h,.047),P(.077*s,h+.072*sin(22*t+k),-.033),k%2?0xffbb36:0xffece1)
  }
  walkersVisible=true;at()
 }
}

'use strict';
// Labels follow authored landmarks and named expansion stops. No invented
// boundaries in the rest of the 5 km disk.
const world15=(()=>{
 const districts=[
  ['Al-Muhtadin',-630,318,100],['Vida · Tirta Utama',-319,-154,192],['Surya Kencana',31,-329,101],
  ['Gempol',125,8,107],['Jalan Saba',65,121,90],['Padurenan Baru',-25,-221,80],
  ['K Teknik',0,0,62],['Pangkalan 2',3211,1647,580],['Pangkalan 4',-1068,1795,470],['Mirah 4',4348,731,535]
 ];
 let current='',since=0,next=0,plaque=null,timer=null,run=null,startPos=null;
 function start(label,p){
  if(!p||Math.hypot(p.x-pos.x,p.z-pos.z)<24)return notice('Pilih tujuan lebih dari 24 m');
  if(flying||crew15?.riding)return notice('Mulai di darat sebagai pengemudi atau pejalan kaki');
  const point={x:p.x,z:p.z};run={label,point,t:performance.now(),x:pos.x,z:pos.z};
  setPin105(point);hide();notice(label+' · waktu dimulai');next=0
 }
 function tick(now){
  if(now<next)return;next=now+200;
  if(!plaque){
   plaque=document.createElement('div');plaque.className='place15';plaque.hidden=true;
   timer=document.createElement('button');timer.className='trial15';timer.hidden=true;
   timer.onclick=()=>{run=null;timer.hidden=true;notice('Tantangan dibatalkan')};
   document.body.append(plaque,timer)
  }
  const region=districts.find(([,x,z,r])=>Math.hypot(pos.x-x,pos.z-z)<r);
  const name=region?.[0]||(pos.x< -487&&pos.x> -705&&Math.abs(pos.z-80)<440?'Narogong':Math.hypot(pos.x,pos.z)<210?'Padurenan':'');
  if(name!==current){
   if(current!==''||startPos)since=now;
   startPos=true;current=name;plaque.textContent=name+'  ·  '+clockLabel104()
  }
  plaque.hidden=!current||!since||now-since>2850||!!run||!$('#veil').hidden||photo9||!!crew15?.riding;
  if(!plaque.hidden)plaque.style.opacity=String(Math.min(1,(now-since)/280,(2850-now+since)/590));
  if(!run)return;
  const left=Math.hypot(pos.x-run.point.x,pos.z-run.point.z),seconds=(now-run.t)/1000;
  if(flying||auto||orbit||crew15?.riding||Math.hypot(pos.x-run.x,pos.z-run.z)>30||!mark9||Math.hypot(run.point.x-mark9.x,run.point.z-mark9.z)>1){
   run=null;notice('Tantangan berhenti · rute berubah')
  }else if(left<9){
   notice('Finis · '+seconds.toFixed(1)+' detik');run=null
  }else{
   timer.textContent=seconds.toFixed(1)+' dtk  ·  '+Math.ceil(left)+' m   ×';run.x=pos.x;run.z=pos.z
  }
  timer.hidden=!run||!$('#veil').hidden
 }
 return {tick,start,districts}
})();

// Fixtures use the same transforms as the original models. They stream
// with the existing 24 m detail batches and never add collision boxes.
function details15(){
 const brass=0xe2aa56,milk=0xffeac6,wood=0x613a2b,leaf=0x285947,red=0xb83529;
 function local([x,z,r],fn){near102(x,z,()=>{at(x,z,r);fn();surfaceKind7=0;at()})}
 function bulb(x,y,z,h){
  rod(P(x,y,z),P(x,y-h,z),.012,.012,wood,3);
  rod(P(x,y-h,z),P(x,y-h-.093,z),.042,.149,brass,6);
  surfaceKind7=5;rod(P(x,y-h-.094,z),P(x,y-h-.18,z),.069,.045,milk,5);surfaceKind7=0
 }
 function nameplate(x,y,z,w,word,color,size){
  box(x,y-.25,z,w,.5,.066,color);
  box(x,y-.25,z+.04,w,.032,.05,brass);panelText(word,x,y,z+.04,size,milk)
 }
 function crate(x,y,z,col){
  box(x,y,z,.39,.28,.32,col);
  for(const j of [-1,0,1])box(x,y+.07+j*.043,z+.166,.31,.026,.018,wood);
  for(const s of [-1,1])rod(P(x+s*.086,y+.27,z),P(x+s*.086,y+.38,z),.043,.031,0x447357,5)
 }
 local([6.51,-8.01,PI],()=>{
  for(const s of [-1,1]){
   bulb(s*.84,2.77,.17,.085);
   for(let i=0;i<3;i++)box(s*(1.06+.06*i),2.91,.268,.025,.347,.013,brass)
  }
 });
 local([-632,318,-PI/2],()=>{
  for(const s of [-1,1]){
   const a=s*3;
   for(let j=0;j<5;j++)box(a,1.32+j*.19,-8.097,.32,.058,.034,j%2?milk:brass);
   rod(P(a,5.63,-8.6),P(a,6.58,-8.6),.02,.02,wood,4);
   for(const j of [0,1])quad(P(a,6.54-j*.18,-8.6),P(a+.61,6.48-j*.18,-8.52),P(a+.61,6.3-j*.18,-8.52),P(a,6.36-j*.18,-8.6),j?milk:red)
  }
 });
 local([-655,316,1.32],()=>{
  for(let i=-6;i<=6;i++){
   const x=i*.438;
   tri(P(x-.219,5.91,13.737),P(x+.219,5.91,13.737),P(x,5.69,13.737),i%2?brass:leaf)
  }
  for(const i of [-1,1])bulb(i*2.31,5.87,13.67,.53)
 });
 local([4.09,35.98,0],()=>{
  for(let j=0;j<6;j++)box(-1.32+j*.53,2.18,1.57,.45,.089,.085,j%2?milk:red);
  bulb(0,2.47,.76,.34);crate(1.14,.704,.42,0xb75a2f);
  rod(P(-1.33,2.41,1.12),P(-1.33,1.78,1.12),.029,.029,wood,3);
  rod(P(-1.33,1.78,1.12),P(-1.33,1.22,1.12),.088,.078,brass,6)
 });
 for(const [x,z,r,w] of [[3.18,19.82,-.03,4.76],[-5.8,15.32,PI,7.2]])local([x,z,r],()=>{
  box(-.97,2.4,0,.17,.15,w,wood);
  for(const s of [-1,1]){
   bulb(-.97,2.43,s*w*.29,.21);
   for(let i=0;i<3;i++)box(-1.013,.59+i*.16,s*(w/2-.23),.043,.068,.17,i===1?red:milk)
  }
 });
 local([36.1,-26.4,0],()=>{
  bulb(-.58,2.13,1.43,.17);crate(-1,.19,1.37,0x396c74);
  for(let k=0;k<4;k++){
   const x=.74+k*.17;
   rod(P(x,2.1,1.46),P(x,1.08,1.46),.009,.009,wood,3);
   for(let j=0;j<4;j++)box(x,1.13+j*.22,1.46,.146,.19,.042,[red,brass,leaf,milk][(j+k)%4])
  }
 });
 local([-37.5,-290.1,.06],()=>{
  nameplate(-1.76,2.86,1.958,2.88,'BENGKEL',0x245062,.072);
  for(const j of [0,1,2])rod(P(.72+j*.77,2.74,1.89),P(.72+j*.77,2.12,1.89),.014,.014,wood,3);
  for(const j of [0,1,2])box(.72+j*.77,2.06,1.89,.34,.14,.047,[red,brass,leaf][j])
 });
 local([249.5,-282.2,-.51],()=>{
  for(let j=0;j<11;j++)box(-2.59+.52*j,1.84,3.427,.51,.11,.048,j%2?milk:red);
  for(const j of [-1,1])bulb(1.71*j,2.81,2.83,.37);
  crate(-1.69,.08,2.47,0xa74335)
 });
 local([206.7,-426.6,3.12],()=>{
  for(let j=0;j<6;j++)box(-2.65+j*.58,1.34,2.47,.47,.08,.06,j%2?brass:milk);
  for(const s of [-1,1])bulb(s*2.75,3.32,2.31,.37)
 });
 local([19.1,-453,1.61],()=>{
  box(0,2.1,0,1.74,.115,.48,0x213d64);
  for(let s of [-1,1])box(s*.59,.32,.18,.051,1.75,.09,brass)
 });
 local([36,-319,-1.26],()=>{
  box(1.24,1.51,.082,.068,.48,.022,milk);
  for(const s of [-1,1])rod(P(1.24,1.51,.082),P(1.24+s*.18,1.72,.082),.034,.034,milk,4)
 });
 local([-359,-150,.28],()=>{
  nameplate(0,5.07,4.45,3.34,'VIDA',leaf,.085);
  for(const s of [-1,1])for(let j=0;j<6;j++)box(s*(2.6+j*.4),4.51,4.43,.088,1.04,.15,brass)
 });
 for(const t of [195,221])local(lake5(t,25),()=>{
  for(const j of [-9,-3,3,9]){
   for(const s of [-1,1]){
    const x=j+s*.32;
    rod(P(x,1.093,10.64),P(x,1.243,10.64),.054,.067,milk,6);
    rod(P(x,1.244,10.64),P(x,1.251,10.64),.059,.059,wood,6)
   }
   if(t===195)bulb(j,3.61,11.04,.32)
  }
  if(t===221)for(let i=0;i<24;i++){
   const a=i*PI/12;
   rod(P(1.02*cos(a),5.48+1.02*sin(a),7.424),P(1.02*cos(a+PI/12),5.48+1.02*sin(a+PI/12),7.424),.026,.026,brass,3)
  }
 })
}

// Leave parcel footprints intact for planning and map display. Substitute
// walkable wall segments only when building the final collision index.
const rooms15=new Map(),doors15=[];
function roomShell15(...args){
 const previous=surfaceKind7;surfaceKind7=19;
 try{buildRoom15(...args)}finally{surfaceKind7=previous}
}
function buildRoom15(label,w,d,h,colour,centre=0){
 const lot=lots.at(-1),r=lot[4],front=d/2,part=[],side=w/2;
 rooms15.set(lot,part);
 const mark=(u,v,W,D)=>{
  const [x,,z]=P(u,0,v);part.push([x,z,W,D,r])
 };
 const solid=(u,v,W,D,H,c,y=0)=>{box(u,y,v,W,H,D,c);mark(u,v,W,D)};
 const opening=P(centre,0,front+1.74);
 doors15.push([label,opening[0],opening[2],r,centre,front]);
 if(centre!==0){
  box(4,0,0,24,h,d,colour);mark(4,0,24,d)
 }
 const ceiling=Math.min(3.22,h-.08);
 box(centre,ceiling,0,w,h-ceiling,d,colour);
 box(centre,-.22,0,w,.43,d,0xc7bca6);
 solid(centre,-front+.08,w,.16,ceiling,colour);
 for(const k of [-1,1]){
  solid(centre+k*(side-.08),0,.16,d,ceiling,colour);
  const half=(side-1.04)*.5;
  solid(centre+k*(half+1.04),front-.08,half*2,.16,ceiling,colour);
  box(centre+k*1.04,.21,front,.083,2.51,.087,0x594031);
  box(centre+k*(half+1.04),1.15,front+.024,half*1.45,1.27,.08,0x354955);
  box(centre+k*(half+1.04),1.15,front+.07,.057,1.27,.023,0xf6dcab);
  surfaceKind7=5;box(centre+k*1.4,ceiling-.075,0,.15,.061,1.49,0xffecaf);surfaceKind7=19
 }
 box(centre,2.71,front-.074,2.12,ceiling-2.71,.166,colour);
 box(centre,2.62,front+.03,2.18,.13,.1,0x594031);
 const table=(x,z,W,D)=>{
  solid(x,z,W,D,.7,0x976046,.21);box(x,.91,z,W+.06,.06,D+.04,0xe3b875)
 };
 for(let k of [-1,1]){
  box(centre+k*(side-.17),.24,0,.043,.76,d-.32,0x836c53);
  box(centre+k*(side-.17),1.01,0,.05,.05,d-.32,0xbd935e)
 }
 box(centre,.24,-front+.167,w-.3,.76,.04,0x977656);
 for(let j=-2;j<=2;j++)box(centre+j*1.3,.216,0,.014,.005,d,0x8f887b);
 for(let j=-2;j<=2;j++)box(centre,.216,j*1.17,w,.005,.013,0x8f887b);
 if(centre!==0){
  for(const k of [-1,1]){
   box(centre+k*2.95,1.79,-front+.194,.61,.92,.07,0x784526);
   box(centre+k*2.95,1.85,-front+.235,.5,.8,.019,0xe9cda2);
   for(let i=0;i<3;i++)box(centre+k*2.95,2.08+i*.13,-front+.249,.33,.05,.014,0x9c6840)
  }
  box(centre,1.089,-front+.21,4.91,.082,.16,0x714929);
  box(centre,1.16,-front+.19,4.7,1.57,.09,0x234339);
  panelText('BEKASI',centre,1.65,-front+.246,.049,0xddd7ac);
  box(centre,1.89,-front+.246,2.21,.019,.012,0xe4e4cd);
  panelText('AL MUHTADIN',centre,2.12,-front+.245,.075,0xe6e3cb);
  for(const s of [-1,1])for(let j=0;j<2;j++){
   const u=centre+1.84*s,v=-1.08+j*1.8;
   table(u,v,1.64,.54);box(u,.981,v,.45,.037,.32,0xfff7dd);
   solid(u,v+.58,1.35,.29,.47,0x925132,.21);
   box(u,.67,v+.7,1.35,.33,.071,0xb7804e)
  }
  return
 }
 const idx=['MINI MART','GARASI','KEDAI','POM MINI'].indexOf(label),accent=[0xaf392a,0x225980,0x884531,0x21735f][idx];
 box(0,2.55,front+1.43,w,.56,.14,accent);
 panelText(label,0,2.83,front+1.514,.089,0xfff1c8);
 for(const k of [-1,1])box(k*(side-.22),.18,front+1.17,.115,2.5,.13,0x443d37);
 quad(P(-side,3.04,front-.08),P(side,3.04,front-.08),P(side,2.67,front+1.53),P(-side,2.67,front+1.53),accent);
 box(0,1.84,-front+.192,w*.66,.77,.073,accent);
 panelText(label,0,2.23,-front+.242,.09,0xffefcb);
 if(idx!==1){
  box(1.07,.974,idx===2?-2.76:-2.36,.53,.075,.29,0x2c3c41);box(1.07,1.03,idx===2?-2.79:-2.39,.48,.31,.09,0x253435);
  box(1.07,1.08,idx===2?-2.734:-2.334,.4,.21,.024,0x80babb)
 }
 if(idx===0){
  for(const s of [-1,1]){
   const x=s*(side-1.01);solid(x,0,.65,4.35,1.48,0xe4dec6,.21);
   for(let j=0;j<4;j++)box(x, .44+j*.39,0,.72,.072,4.39,accent)
  }
  table(0,-2.49,3,.76);
  for(let j=0;j<3;j++)for(let k=-3;k<=3;k++)
   box(k*.31,.978+j*.156,-2.47,.28,.154,.29,[0x9e3533,0x469675,0xf2ae35,0x39718b][(j+k+3)%4])

 }else if(idx===1){
  table(0,-2.94,w-.7,.84);
  for(let k=-6;k<=6;k++){
   const x=k*.32;rod(P(x,1.22,-front+.21),P(x,1.61,-front+.21),.025,.025,0x494944,4);
   box(x,1.11,-front+.21,.09,.18,.06,k%2?0xd84c2c:0x38828a)
  }
  for(const s of [-1,1]){
   solid(s*2.4,0,.25,.43,2.75,accent);
   if(s===1)for(let i=0;i<4;i++)rod(P(2.6,.21+i*.225,2.27),P(2.6,.419+i*.225,2.27),.41,.41,0x292c2e,10)
   if(s===1)mark(2.6,2.27,.8,.8)
  }
 }else if(idx===2){
  for(const s of [-1,1])for(let j=0;j<2;j++){
   table(s*1.98,j*2.24-1.26,1.3,.72);solid(s*1.98,j*2.24-.53,1.16,.36,.46,0x355e57,.21)
  }
  table(0,-2.84,4.8,.78);
  for(let i=-5;i<3;i++){
   const x=i*.315;
   rod(P(x,.976,-2.74),P(x,1.32,-2.74),.119,.111,0xd49758,7);
   rod(P(x,1.32,-2.74),P(x,1.38,-2.74),.128,.126,i%2?0xb5462e:0x145747,7)
  }
 }else{
  for(const s of [-1,1]){
   const u=1.96*s;
   solid(u,1.3,.95,.61,1.82,accent,.21);
   box(u,1.22,1.63,.84,.66,.12,0xf5f3d9);box(u,1.47,1.71,.66,.23,.036,0x243530);
   panelText('0000',u,1.58,1.744,.03,0xa3c997);
   for(let j=0;j<10;j++){
    const point=i=>P(u+.47*s+.19*s*sin(i*PI/10),1.52-i*.105,1.45);
    rod(point(j),point(j+1),.026,.026,0x21292c,4)
   }
  }
  table(0,-2.62,3.6,.71)
 }
 near102(lot[0],lot[1],()=>{
  at(lot[0],lot[1],r);
  if(idx===0)for(const s of [-1,1])for(let i=0;i<12;i++)for(let j=0;j<3;j++){
   const x=s*(side-1.35),z=(i-5.5)*.339;
   box(x,.51+j*.39,z,.18,.28,.27,[0xe3b541,0x427f69,0xca5539,0x4570a1][(j+i)%4])
  }
  if(idx===2)for(const s of [-1,1])for(const z of [-1.26,.98])
   rod(P(s*1.98,.97,z),P(s*1.98,1.13,z),.058,.073,0xf6e7c0,6);
  if(idx===0||idx===3)for(let i=-4;i<=4;i++)box(i*.57,1.1,-front+.25,.41,.55,.055,i%2?accent:0xdbc08e)
 })
}

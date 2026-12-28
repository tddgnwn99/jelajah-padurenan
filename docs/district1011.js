'use strict';
// Survey cues in ENVIRONMENT.md and REFERENCES-1011.md. All dimensions here
// are visual estimates in metres. No mutation of the road graph, DEM or ML.
const district1011={placed:[],skipped:[],solids:[],trees:[]};
function districtHit1011(x,z,r=0){
 if(x< -690-r||x>265+r||z< -190-r||z>360+r)return false;
 return district1011.solids.some(([a,b,w,d,t])=>Math.abs(x-a)<w+d+r&&Math.abs(z-b)<w+d+r&&Math.abs((x-a)*cos(t)-(z-b)*sin(t))<w/2+r&&Math.abs((x-a)*sin(t)+(z-b)*cos(t))<d/2+r)
}
function buildDistrict1011(){
 if(!retained108)return;
 const f=Fusion108,ctx=district1011,prior=seed;
 seed=93419;
 for(const k of Object.keys(ctx))ctx[k].length=0;
 // Cover an oriented rectangle with overlapping circles. A long wall may
 // run next to a lane, but cannot obstruct it, even across tile boundaries.
 function lot(name,x,z,w,d,r,draw,solid=true){
  const m=Math.ceil(w/.55),n=Math.ceil(d/.55),rad=Math.hypot(w/m,d/n)*.5+.035;
  for(let i=0;i<m;i++)for(let j=0;j<n;j++){
   const a=((i+.5)/m-.5)*w,b=((j+.5)/n-.5)*d,X=x+a*cos(r)+b*sin(r),Z=z+b*cos(r)-a*sin(r);
   if(!f.roadClear(X,Z,rad)||f.sourceBuildingCollision(X,Z,rad)||districtHit1011(X,Z,rad)){
    ctx.skipped.push([name,X,Z,rad,f.roadClear(X,Z,rad),f.sourceBuildingCollision(X,Z,rad)]);return false
   }
  }
  if(solid){block(x,z,w,d,r);ctx.solids.push([x,z,w,d,r])}
  ctx.placed.push(name);at(x,z,r);draw();at();detail=surfaceKind7=0;return true
 }
 function green(x,z,h,r,kind='tree'){
  if(!f.roadClear(x,z,.76)||f.sourceBuildingCollision(x,z,Math.min(r,1.8))||occupied(x,z,.6)||ctx.trees.some(([a,b])=>Math.hypot(x-a,z-b)<1.6))return;
  at();if(kind==='palm')palm7(x,z,h);else if(kind==='banana')banana(x,z,h);else tree(x,z,h,r);
  at();detail=0;ctx.trees.push([x,z]);if(kind!=='banana'){block(x,z,.36,.36,0);ctx.solids.push([x,z,.36,.36,0])}
  for(let i=0;i<3;i++)if(f.roadClear(x+cos(i*2)*.73,z+sin(i*2)*.73,.45))plant(x+cos(i*2)*.73,z+sin(i*2)*.73,.46+i*.15)
 }
 function edge(a,b,w,c,y=.048){at();surfaceKind7=4;line(a,b,w,y,c);surfaceKind7=0}
 // Clay and compacted earth in the opening around the timber stock.
 // Use contiguous, terrain-following strips rather than overlapping disks.
 at();surfaceKind7=4;
 for(let j=0;j<23;j++){
  const z=-32+j*2.4;
  function row(i,k){
   const v=z+k*2.4;
   return P(-13+(26+1.76*sin(v*.27))*i/10+.74*sin(v*.31),.022,v)
  }
  for(let i=0;i<10;i++)quad(row(i,0),row(i+1,0),row(i+1,1),row(i,1),tone(0xb47952,.96+.038*sin(i+j*.74)))
 }
 surfaceKind7=0;
 // The entrance is in the north gable. Restore the actual door opening
 // and the original authored interior, never a second overlapping house.
 const old=lots.findIndex(([x,z])=>x===5.75&&z===-1.2);
 if(old>=0)lots.splice(old,1);
 for(const x of [2.05,9.45])block(x,-1.2,.17,13.4,0);
 block(5.75,5.42,7.55,.18,0);block(3.86,-7.82,3.94,.18,0);block(8.36,-7.82,2.33,.18,0);
 for(const [x,z,r] of trunks9)barrier9(x,z,1.6*r,1.6*r,4);
 for(const b of [[5.85,-11.51,.4,.4,3.2],[9.73,-11.51,.4,.4,3.2],[2,-21.6,2.34,8.6,.72],[4.1,-26,1.5,10,1.55],[-4.6,-.6,2.93,6.2,1.5,.19],[-7.54,1,2.16,4.6,1.16,.18],[-4.23,5,2.6,3.2,1.5,.7],[-4.83,-13.5,1.9,3.7,1,.16],[11.28,-35.32,7.33,.09,1]])barrier9(...b);
 room9();at();detail=0;yard9();detail=0;at();
 // Wheel-worn earth from the reviewed V10.7 alley. Visual only, no
 // routing edge. End it where it joins the source lane.
 for(let i=3;i<8;i++){
  const a=i===3?[.22,31.7]:paths[0][i],b=paths[0][i+1];
  edge(a,b,1.49,0xa66b4b,.043);
  for(const s of [-1,1])edge([a[0]+s*.57,a[1]],[b[0]+s*.57,b[1]],.27,0xca9364,.051)
 }
 // Salvaged V10.7 porch accessories. Keep the true opening and
 // both wheel paths free, including the Stylo turning circle.
 detail=1;
 for(const [x,z,h] of [[3.7,-8.65,.91],[2.85,-8.79,1.26],[4.37,-8.72,.76],[10.38,-11.38,1.22],[10.44,-10.45,.89],[1.41,-4.9,.81],[1.47,1.88,.71]])garden7(x,z,h,5);
 at();surfaceKind7=8;
 for(let j=0;j<13;j++)box(7.78,2.48+.058*j,-12.137,2.94,.042,.032,j%3?0xac8050:0xc29968);
 for(let x of [6.57,7.8,8.94])box(x,2.47,-12.163,.022,.76,.016,0x503c2c);
 surfaceKind7=0;detail=0;
 for(const [x,z] of [[7,-9.4],[9.2,-9.25]]){
  at(x,z,.1);
  box(0,.73,0,.49,.074,.44,0x947355);
  for(let s of [-1,1])for(let t of [-1,1])box(.2*s,.3,.18*t,.049,t>0?.43:.92,.05,0x6d513a);
  box(0,1.06,-.18,.51,.14,.055,0xa78056);at();barrier9(x,z,.51,.44,1.25)
 }
 // Perimeter shade and the logging yard. The lane, bamboo stack and porch stay open.
 for(const t of [[-10,-21,9,5],[-14,-11,11,6],[-13,4,10,6],[-13,18,8,4],[-9,26,9,5],[16,-23,11,6],[20,-8,10,5],[16,3,8,4],[18,14,8,5],[8,12,6,3],[-7,-31,9,5],[11,-32,8,4],[-21,33,9,5],[-14,41,7,4],[-7,50,8,4],[-6,47,4,2,'banana'],[-9,45,4,2,'banana'],[-12,43,4.6,2,'banana']])green(...t);
 function shelter(w,d,h,c){
  for(const x of [w/2-.19,.19-w/2])for(const z of [d/2-.21,.21-d/2])box(x,-.29,z,.15,h+.29,.15,0x674933);
  box(0,h-.17,0,w,.19,d,tone(c,.82));roof(w+.34,d+.36,h,.84,c,false);
  for(const s of [-1,1])box(0,h-.19,s*(d/2),w,.19,.12,timber)
 }
 lot('saung',-10.4,-5.6,4.7,4.4,.02,()=>{
  shelter(4.7,4.4,2.44,0x985732);box(0,.39,0,4,.16,3.8,timber);
  for(let i=0;i<13;i++)box(-1.8+i*.3,.55,0,.285,.04,3.7,0xb48b58);
  box(0,.6,-1.81,3.9,.68,.11,0x795239)
 });
 lot('batas halaman',-9.2,10.1,.24,18,0,()=>{
  box(0,-.22,0,.15,1.27,18,0x916e46);
  for(let i=0;i<60;i++)box(.075,0,i*.3-8.85,.1,1.22+.08*sin(i),.24,i%2?0xb99260:0xc4a376)
 });
 for(const x of [-12.1,-10.8,-9.5,-8.2,-6.9]){at();plant(x,34.8,.94)}
 // Gate aligned between the two existing service accesses on Narogong.
 // Local X runs south. The far wing sits between, never across, the roads.
 const teal=0x228caf,red=0xcd3847,iron=0x303b40,sand=0xf4dba5;
 for(const s of [-1,1])lot('pagar sekolah '+s,-624.7,325+s*4.94,3.96,.69,-PI/2,()=>{
  box(0,-.4,0,3.94,1.24,.35,red);box(-s*1.58,0,0,.77,5.19,.69,red);
  for(let i=0;i<3;i++)box(-s*1.58,3.8+i*.32,0,.83,.09,.78,cream);
  for(let i=0;i<17;i++)box(i*.22-1.76,.8,0,.05,1.41,.06,iron);
  for(const y of [.92,2.12])box(0,y,0,3.92,.08,.09,iron);
  if(s>0){box(.49,2.3,0,3.17,.94,.14,cream);panelText('SMK',.49,2.79,.09,.127,iron)}
 });
 if(ctx.placed.filter(x=>x.startsWith('pagar sekolah')).length===2){
  at(-624.7,325,-PI/2);
  for(let i=0;i<16;i++){
   const p=(j,y,z)=>P((j-8)*.48,4.12+.52*sin(j*PI/16)+y,z);
   quad(p(i,0,.4),p(i+1,0,.4),p(i+1,.76,.4),p(i,.76,.4),red);
   quad(p(i,.76,.4),p(i+1,.76,.4),p(i+1,.76,-.39),p(i,.76,-.39),cream);
   rod(p(i,.76,.4),p(i+1,.76,.4),.055,.055,cream,4)
  }
  panelText('AL-MUHTADIN',0,4.96,.43,.081,0xfff5cf);at()
 }
 function wing(w,d,floors){
  const front=d/2-1.36;
  box(0,-.63,-.68,w,3.27*floors+.63,d-1.36,sand);
  for(let i=0;i<=floors;i++){
   const y=i*3.27;
   box(0,y,0,w+.23,.32,d+.18,teal);
   if(i===floors)break;
   for(let j=0;j<w-.3;j+=3.5){
    const X=-w/2+j;
    box(X+.1,y,front+1.18,.2,3.27,.25,0x277693);
    box(X+.81,y+.28,front,.92,2.23,.09,timber);
    box(X+2.29,y+1.24,front,1.59,1.25,.13,0x365466);
    box(X+2.29,y+1.23,front+.08,.067,1.32,.06,cream)
   }
   if(i){box(0,y+1.34,front+1.2,w,.07,.1,cream);for(let j=.3;j<w;j+=.34)box(j-w/2,y+.31,front+1.2,.046,1,.05,cream)}
  }
 }
 lot('kelas timur',-588,319.3,10.5,7,-PI/2,()=>wing(10.5,7,4));
 lot('kelas utara',-606,312.1,21,4.8,-.099,()=>wing(21,4.8,3));
 lot('kelas selatan',-606,336,28,6.4,PI-.108,()=>wing(28,6.4,3));
 lot('pelataran',-607,319.6,7.2,26,-PI/2,()=>{
  at();for(let i=0;i<26;i++)edge([-620+i,319.5],[-619+i,319.5],3.6,0xc8b7a5);
  for(let s of [-1,1])edge([-622,319.5+s*2.8],[-592,319.5+s*2.8],.048,cream,.061)
 },false);
 for(const t of [[-624,311,7,4],[-619,332,9,4],[-614,320,5,2],[-638,332,8,4],[-642,314,6,3],[-643,328,8,4]])green(...t);
 // Mosque facade: cap the ML roof with an independently authored upper
 // storey. The inset podium and dome stay over the same source footprint.
 const r=1.402,ivory=0xf9ebce,gold=0xcb984c,ink=0x243539,jade=0x145c52;
 lot('serambi masjid',-645.56,320.21,12.8,4.12,r,()=>{
  box(0,-.27,0,12.8,.56,4.12,0xbfa77e);
  for(const s of [-1,1])for(const k of [1,3,5])box(s*k,.27,1.62,.33,4,.46,ivory);
  for(const y of [4,7.66]){box(0,y,0,13.05,.31,4.65,ivory);box(0,y+.31,0,13.15,.11,4.73,gold)}
  box(0,4.41,0,12.8,3.26,4.1,ivory);
  for(let i=-2;i<=2;i++){
   const x=i*2.26;
   box(x,4.86,2.06,1.42,1.39,.09,ink);
   for(let j=0;j<12;j++){
    const p=(k,w,h,y,z)=>P(x+w*cos(k*PI/12),y+h*sin(k*PI/12),z);
    tri(P(x,6.25,2.12),p(j,.71,.87,6.25,2.12),p(j+1,.71,.87,6.25,2.12),ink);
    quad(p(j,.73,.88,6.25,2.15),p(j+1,.73,.88,6.25,2.15),p(j+1,.83,1,6.25,2.15),p(j,.83,1,6.25,2.15),gold)
   }
   box(x,4.85,2.13,.061,2.21,.06,ivory)
  }
  for(let i=-2;i<=2;i++){
   const x=i*2;
   for(let j=0;j<12;j++){
    const p=(k,w,h)=>P(x+w*cos(k*PI/12),2.67+h*sin(k*PI/12),1.88);
    quad(p(j,1,1.16),p(j+1,1,1.16),p(j+1,1.16,1.34),p(j,1.16,1.34),gold)
   }
  }
  box(0,4.21,2.38,4.64,.66,.09,jade);panelText('AL-IKHLAS',0,4.54,2.44,.088,cream);
  box(0,.25,-2,12.8,3.76,.12,ivory);
  for(const x of [-4,-2,0,2,4])box(x,.25,-1.89,1.43,2.72,.12,ink)
 });
 if(ctx.placed.includes('serambi masjid')){
  // Can also stand on its own if a legacy online room hides ML objects.
  block(-655.22,318.42,12.4,15.87,r);ctx.solids.push([-655.22,318.42,12.4,15.87,r]);
  at(-655.22,318.42,r);box(0,-.38,0,12.4,8.38,15.87,ivory);
  for(const y of [7.66,8.13])box(0,y,0,13,.2,16.1,gold);
  for(let i=0;i<10;i++)rod(P(0,8.32+4*sin(i*PI/20),3),P(0,8.32+4*sin((i+1)*PI/20),3),4.35*cos(i*PI/20),4.35*cos((i+1)*PI/20),gold,20);
  rod(P(0,12.3,3),P(0,14,3),.08,.031,ink,6);oval(0,12.89,3,.18,.23,.18,gold,8);
  // V10.7 minaret motif set back on the mosque podium.
  const x=-4.42,z=5.82;
  box(x,8,z,2.31,4.29,2.31,ivory);
  for(const y of [8.4,10.83,12.22]){box(x,y,z,2.66,.22,2.66,gold);box(x,y+.22,z,2.47,.11,2.47,ivory)}
  for(let i=0;i<3;i++)box(x-.63+.63*i,9,z+1.17,.33,1.26,.09,ink);
  rod(P(x,12.54,z),P(x,13.31,z),1.32,1.03,gold,12);
  rod(P(x,13.31,z),P(x,13.94,z),1.03,.16,gold,12);
  rod(P(x,13.94,z),P(x,15.14,z),.062,.03,ink,5);
  at();
  for(let j=0;j<10;j++){
   const Z=315.1+j,X=-642.6-(Z-315)*.17;
   edge([X,Z],[X+5.3,Z],.5,0xcabd9f,.047);
   if(j%3===1)edge([X+1.18,Z],[X+4.89,Z],.051,cream,.054)
  }
  for(let j=0;j<9;j++)if(j!==4&&j!==5)garden7(-642.2-j*.17,315.6+j,.68+.17*sin(j),4);
  for(const s of [-1,1])lot('jeruji masjid',-642.22+s*.68,320.4-s*4,4.3,.24,r,()=>{
   box(0,-.28,0,4.3,.59,.24,0xb9ae90);
   for(let i=0;i<20;i++)box(-2+i*.21,.31,0,.039,.84,.054,jade);
   box(0,1.11,0,4.3,.069,.074,jade)
  });
  at()
 }
 // Historic Vida reference. Respect the original open lawn.
 for(const t of [[-349,-149,6],[-340,-151,7],[-328,-155,7],[-343,-133,6],[-318,-148,7],[-413,-141,7],[-431,-141,7],[-464,-115,7]])green(...t,2,'palm');
 for(const t of [[-337,-128,8,4],[-322,-131,9,5],[-310,-168,8,5],[-351,-166,10,5],[-451,-114,9,5],[-431,-113,10,5],[-426,-145,8,4],[-405,-145,8,5]])green(...t);
 lot('pos Vida',-453,-128.85,3.9,3.75,0,()=>{
  box(0,-.32,0,3.8,1.46,3.73,0xe1dccc);box(0,1.14,0,3.7,1.29,3.6,0x476775);
  for(const s of [-1,1])for(const u of [-1,1])box(s*1.8,.9,u*1.78,.16,1.88,.16,cream);
  box(0,2.49,0,4.7,.35,4.5,ivory);roof(4.63,4.52,2.84,1.1,0x4a555b)
 });
 lot('kanopi Vida',-340,-124,10,6,0,()=>{
  for(const x of [-4.7,0,4.7])for(const z of [-2.7,2.7])box(x,-.52,z,.25,4.11,.24,ivory);
  box(0,3.52,0,10.2,.31,6.22,ivory);roof(10.3,6.3,3.84,1.36,0xe1dfd2)
 });
 // Paired shutters observed on the bend. Keep the approach to the next
 // intersection clear and use a collision footprint for the shop itself.
 lot('kios tikungan',130.5,111.25,6.25,3.92,1.42,()=>{
  box(0,-.33,0,6.25,3.59,3.92,0xbaa686);
  for(let s of [-1,1]){
   box(s*1.4,.09,1.98,2.71,2.6,.08,s>0?0x326492:0xb6a687);
   for(let j=0;j<22;j++)box(s*1.4,.13+j*.114,2.04,2.69,.028,.03,s>0?0x214664:0x807661);
   box(s*2.93,.02,2.03,.32,3.2,.29,0x968470)
  }
  for(let j=0;j<28;j++)quad(P(-3.34+j*.24,3.35,1.73),P(-3.1+j*.24,3.35,1.73),P(-3.1+j*.24,2.85,3.39),P(-3.34+j*.24,2.85,3.39),j%2?0xbc6749:0xd2845c);
  box(0,2.75,3.38,6.78,.16,.13,0x873b27);roof(6.83,4.9,3.35,.83,0x91402d)
 });
 for(const t of [[129,117,7,4],[145,114,8,5],[139,53,6,3],[122,-17,7,4],[109,-24,6,4],[231,130,4,2,'banana'],[228,128,3.6,2,'banana'],[217,130,4.7,2,'banana'],[103,-83,9,5],[77,-98,8,4]])green(...t);
 // The shutter bend, panel wall, service drop, terrace and laundry
 // correspond to the local observations catalogued in extras9.js.
 function panels(w,c){
  box(0,-.36,0,w,1.24,.21,c);
  for(let i=0;i<w;i+=2){box(i-w/2+.13,0,0,.24,1.24,.29,cream);box(i+1-w/2,.21,.11,1.53,.47,.06,tone(c,.82))}
  box(0,.87,0,w,.13,.29,cream)
 }
 lot('pagar kuning',115.7,-17.2,10,.35,-.84,()=>panels(10,0xdfb75e));
 lot('tembok panel',82,-95,9,.35,-.96,()=>panels(9,0xc0b8a7));
 lot('teras',139.21,59,7.65,2.88,1.62,()=>{
  box(0,-.36,0,7.62,.69,2.86,0xa59d90);
  for(let i=0;i<30;i++)box(.25*i-3.63,.32,1.3,.081,1.55,.1,0x373936);
  for(let y of [.45,1.73])box(0,y,1.3,7.6,.09,.11,iron);
  for(const s of [-1,1])box(s*3.66,0,1.28,.32,2.21,.31,0x706959)
 });
 lot('jemuran',217,144.9,4.3,.4,-.1,()=>laundry9(217,144.9,-.1));
 for(const x of [222,223])lot('drum '+x,x,131.9,.72,.72,0,()=>{
  rod(P(0,0,0),P(0,1.07,0),.345,.338,0x3078a1,10);
  for(const y of [.12,.57,1.04])rod(P(0,y,0),P(0,y+.04,0),.358,.358,0x24546e,10)
 });
 // Local utility spans, tied to the road normal. Break a run whenever
 // a candidate pole fails clearance. Sample each catenary for roof conflicts.
 function utility(points){
  let prev=null;
  for(const [x,z] of points){
   const ok=lot('tiang',x,z,.36,.36,0,()=>{
    rod(P(0,-.12,0),P(0,6.76,0),.136,.081,0x838481,7);
    box(0,6.26,0,1.38,.09,.09,iron);box(0,4.52,0,.31,.49,.25,0x515254);
    for(let i=-1;i<=1;i++)box(i*.52,6.28,0,.1,.19,.1,0x2a3532)
   });
   if(!ok){prev=null;continue}
   if(prev){
    const [a,b]=prev;
    for(let j=-1;j<=1;j++){
     const span=[];
     for(let i=0;i<=10;i++){
      const t=i/10,X=mix(a,x,t)+j*.52,Z=mix(b,z,t),Y=mix(level(b,a),level(z,x),t)+6.48-(.77+.14*j)*4*t*(1-t);
      if(f.sourceBuildingCollision(X,Z,.17)||districtHit1011(X,Z,.09)&&i>0&&i<10){span.length=0;break}
      span.push([X,Y,Z])
     }
     for(let i=1;i<span.length;i++)rod(span[i-1],span[i],.022,.022,0x323536,3)
    }
   }
   prev=ok?[x,z]:null
  }
 }
 utility([[114,-22],[126,-6],[139,11],[140,30],[139,48],[139,68],[136,88],[133,101],[131,122]]);
 utility([[-624,312],[-627.3,332],[-628,345]]);
 utility([[206,131],[220,132],[233,134]]);
 // Restore the rhythm of the terraced frontage in the observation at
 // x=226. The covered washing line, not a new fabricated row of houses.
 lot('teras jemuran',212,145.3,11.1,.3,-.09,()=>{
  box(0,-.17,0,11.1,.61,.3,0xd06e39);
  for(let i=0;i<5;i++)box(-5.3+i*2.65,.41,0,.15,1.26,.19,0xf2d6a6);
  for(let i=0;i<55;i++)box(-5.4+i*.2,.43,0,.033,.88,.052,0x454643);
  box(0,1.35,0,11,.06,.06,iron)
 });
 for(const t of [[207,143,6,3],[200,132,7,4],[193,146,9,5],[-24,-16,11,6],[-15,-28,10,6],[27,-19,8,6],[24,9,11,6],[-11,12,7,4]])green(...t);
 // Canopy on the concrete lane, with open space retained toward the field.
 for(const t of [[-95,126,4,2,'banana'],[-100,125,4,2,'banana'],[-103,126,4,2,'banana'],[-85,116,9,5],[38,120,8,5],[69,115,7,4],[81,119,7,3],[95,132,7,4],[67,-94,7,4],[70,-87,7,4]])green(...t);
 for(const [x,z] of [[129,114.7],[133,115.8],[-625.4,320.3],[-623.7,321.15],[-625.5,330.24]])if(f.roadClear(x,z,.52)&&!occupied(x,z,.31))garden7(x,z,1.07,5);
 seed=prior;at();detail=surfaceKind7=0;groundPass=false
}

// An older slot can point into a newly rebuilt wall. Resolve just conflicts
// in memory, keeping altitude for free flight and roof landings.
function recoverDistrict1011(active){
 if(!retained108)return;
 let count=0;
 const near=(x,z,r)=>districtHit1011(x,z,r)||Math.hypot(x,z)<40&&hit9(x,z,r,level(z,x));
 function recover(obj,v){
  const {x,z}=obj,r=!v ? .24:isBike9(v.type)?1.05:v.type===5?3.16:2.54;
  if(!near(x,z,!v ? .22:.36))return;
  for(let ring=1;ring<=48;ring++)for(let j=0;j<24;j++){
   const u=x+.6*ring*sin(j*PI/12),w=z+.6*ring*cos(j*PI/12);
   if(near(u,w,r)||occupied(u,w,r)||fusionLayerBlocked108(u,w,r))continue;
   if(fleet.some(o=>o!==v&&Math.hypot(u-o.x,w-o.z)<r+(isBike9(o.type)?1.12:2.9)))continue;
   obj.x=u;obj.z=w;count++;return
  }
 }
 for(const v of fleet)recover(v,v);
 if(active<0&&!flying&&here5()<level(pos.z,pos.x)+1.45){
  const n=count;recover(pos,null);if(n!==count)resetFeet81()
 }
 if(count)notice('Posisi lama mengenai objek baru. Dipindahkan ke ruang terdekat.')
}

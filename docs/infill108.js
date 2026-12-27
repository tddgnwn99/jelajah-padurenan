'use strict';
/* Optional inferred decorative scenery for V10.8 Road Lab. NOT mapped building
 * footprints, landmarks, imagery or surveyed vegetation. All source OSM roads,
 * terrain and footprint records remain untouched. User can disable this layer. */
(function(root){
const SIZE=256,R=50,LIMIT=16000,PLANT_RESERVE=4200,HOUSE_VERTICES=156,HOUSE_BUDGET=4600;
// Existing mapped land-use palette (environment108.js). Excludes wetland,
// cemetery, farmland and developed classes; no invented plant species/crops.
const GREEN=new Set([0x78956d,0x8ca27b,0xa4b38a,0xb2ba91,0xa4b78d]);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const key=(x,z)=>x+':'+z;
const hash=(a,b,salt=0)=>{let h=Math.imul(a|0,73856093)^Math.imul(b|0,19349663)^Math.imul(salt|0,83492791);h=Math.imul(h^(h>>>16),0x45d9f3b);return ((h^(h>>>16))>>>0)/4294967295};
function createInfill108(T,env,height,roadClear,nearestRoad,streetProfilesEnabled=false){
 if(typeof height!=='function'||typeof roadClear!=='function'||typeof nearestRoad!=='function'||!env?.tiles||typeof env.colorAt!=='function')throw Error('Layer ilustratif membutuhkan jaringan jalan dan data OSM.');
 const mat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.95,flatShading:true});
 const C=(hex,s=1)=>new T.Color(hex).multiplyScalar(s);
 const mappedZone=(x,z)=>{const c=env.colorAt(x,z);return c===0xb8baa7||c===0xb4b0a1};
 const water=(x,z)=>env.colorAt(x,z)===0x6c9ca9;
 const getRoad=(x,z)=>{
  const p=nearestRoad(x,z),e=p?.e;
  if(!e||![p.x,p.z,e.dx,e.dz].every(Number.isFinite))return null;
  const len=Math.hypot(e.dx,e.dz);if(len<.1)return null;
  return {distance:Number.isFinite(p.d)?p.d:Math.hypot(x-p.x,z-p.z),x:p.x,z:p.z,dx:e.dx/len,dz:e.dz/len,way:String(e.way),kind:e.kind};
 };
 const profileAt=(road,X,Z,margin=0)=>streetProfilesEnabled&&road&&road.distance<=18&&typeof root.streetProfile109At==='function'?root.streetProfile109At(road,X,Z,margin):null;
 function add(group,x,z){
  const stat={houses:0,trees:0,poles:0,grassClumps:0,bushes:0,vergeClumps:0,plantVertices:0,vertices:0,rejectedRoad:0,rejectedSource:0,rejectedLanduse:0,rejectedInfill:0,roadsideStones:0,propVertices:0,kteknikTrees109:0,streetProfileTrees109:0,streetProfileVerges109:0,auditClusters110:0,auditShrubs110:0,auditLeafPatches110:0,auditLowProps110:0,auditVertices110:0};
  if(!Number.isFinite(x+z))return stat;
  const P=[],K=[],placed=[];
  const dryDisk=(X,Z,r)=>[[0,0],...Array.from({length:12},(_,i)=>[Math.cos(i*Math.PI/6)*r,Math.sin(i*Math.PI/6)*r])].every(([a,b])=>!water(X+a,Z+b));
  const enough=n=>P.length/3+n<=LIMIT;
  const tri=(a,b,c,col)=>{P.push(...a,...b,...c);for(let i=0;i<3;i++)K.push(col.r,col.g,col.b)};
  const quad=(a,b,c,d,col)=>{tri(a,b,c,col);tri(a,c,d,col)};
  const source=[],mappedTrees=[];
  for(let tx=Math.floor((x-R-16)/SIZE);tx<=Math.floor((x+R+16)/SIZE);tx++)for(let tz=Math.floor((z-R-16)/SIZE);tz<=Math.floor((z+R+16)/SIZE);tz++){
   const q=env.tiles.get(key(tx,tz));if(q){for(const b of q.buildings||[])source.push(b.b);for(const t of q.trees||[])mappedTrees.push(t)}
  }
  // Actual footprints, including road-conflict omissions, block inferred scenery.
  const clearSource=(X,Z,r)=>!source.some(b=>Math.hypot(clamp(X,b[0],b[2])-X,clamp(Z,b[1],b[3])-Z)<r)&&!mappedTrees.some(t=>Math.hypot(t.x-X,t.z-Z)<r+1);
  const clearPlaced=(X,Z,r)=>!placed.some(p=>Math.hypot(X-p.x,Z-p.z)<r+p.r);
  const inside=(X,Z)=>Math.hypot(X-x,Z-z)<=R&&Math.hypot(X,Z)<=4985;
  function grid(step,salt,cb){
   const ax=Math.floor((x-R)/step),bx=Math.floor((x+R)/step),az=Math.floor((z-R)/step),bz=Math.floor((z+R)/step);
   // Global deterministic grid means the same inferred props reappear on revisit.
   for(let i=ax;i<=bx;i++)for(let j=az;j<=bz;j++){
    const X=step*(i+.5+(hash(i,j,salt)-.5)*.5),Z=step*(j+.5+(hash(i,j,salt+1)-.5)*.5);
    if(inside(X,Z))cb(X,Z,hash(i,j,salt+2),i,j);
   }
  }
  // K Teknik's dense foliage is visible in Jan 2019 Street View and
  // confirmed by the user. Locations remain illustrative, selected only on
  // the existing mapped local approach; never place a surveyed/fake tree.
  // A six-tree cap shares the existing 16k near vertex budget. Tall crown
  // silhouettes use the existing V10.8 tree symbol with V10.7-like scale.
  grid(6.5,10901,(X,Z,seed,i,j)=>{
   if(stat.kteknikTrees109>=6||Math.hypot(X,Z)>67||water(X,Z))return;
   const road=getRoad(X,Z);
   if(!road||road.way!=='573343298'||road.kind!=='living_street'||road.distance<3.1||road.distance>9)return;
   const needed=env.treeSymbolVertices,rad=2.1+seed*.24,y=height(X,Z);
   if(!Number.isSafeInteger(needed)||!enough(needed)||P.length/3+needed>LIMIT-PLANT_RESERVE||!Number.isFinite(y)||typeof env.appendTreeSymbol!=='function')return;
   if(!roadClear(X,Z,rad+.4)){stat.rejectedRoad++;return}
   if(!clearSource(X,Z,rad+.7)||!clearPlaced(X,Z,rad+.5)){stat.rejectedSource++;return}
   const id=(Math.imul(i,73856093)^Math.imul(j,19349663)^10901)>>>0,sx=1.55+seed*.15,sy=1.62+seed*.16;
   const fit=p=>[X+(p[0]-X)*sx,y+(p[1]-y)*sy,Z+(p[2]-Z)*sx];
   env.appendTreeSymbol(X,Z,y,id,(a,b,c,col)=>tri(fit(a),fit(b),fit(c),col),(a,b,c,d,col)=>quad(fit(a),fit(b),fit(c),fit(d),col));
   placed.push({x:X,z:Z,r:rad+.3});stat.kteknikTrees109++;stat.trees++;
  });
  // Evidence-local near decor. Use distances to the actual mapped way and
  // each profile's radius, never extend a visual observation to adjacent roads.
  // Cluster trunk positions and foliage shapes are approximate, not a survey.
  // Fixed 16k overall near cap is shared by Eco and Seimbang; this pass reserves
  // 4.8k maximum for canopy and 1.4k for low cover, never increases draw calls.
  const auditStart=P.length/3,trees=[];
  const safe=(X,Z,r,padding=.3)=>{
   if(!inside(X,Z)||!dryDisk(X,Z,r+.3))return false;
   if(!roadClear(X,Z,r+padding)){stat.rejectedRoad++;return false}
   if(!clearSource(X,Z,r+.55)){stat.rejectedSource++;return false}
   if(!clearPlaced(X,Z,r+.25)){stat.rejectedInfill++;return false}
   return true;
  };
  const localAudit=(X,Z,r=0)=>{const road=getRoad(X,Z);return {road,p:profileAt(road,X,Z,r)}};
  grid(9.4,11001,(X,Z,seed,i,j)=>{
   if(Math.hypot(X,Z)<67)return;
   const {road,p}=localAudit(X,Z,4);
   if(!road||!p||road.distance<2.7||road.distance>13||p.canopy==='sparse'||!p.canopy)return;
   if(p.canopy==='moderate'&&seed<.75)return;
   trees.push({X,Z,seed,i,j,p,road});
  });
  trees.sort((a,b)=>Math.hypot(a.X-x,a.Z-z)-Math.hypot(b.X-x,b.Z-z)||a.seed-b.seed);
  const canopyV=()=>P.length/3-auditStart;
  function crown(X,Z,sx,sy,id,tint,way){
   const n=env.treeSymbolVertices,r=1.4*sx+.17,ground=height(X,Z);
   const {road,p}=localAudit(X,Z,r+.7);
   if(!p||road?.way!==way||!Number.isSafeInteger(n)||n<1||canopyV()+n>4800||
      !enough(n)||P.length/3+n>LIMIT-PLANT_RESERVE||!Number.isFinite(ground)||
      typeof env.appendTreeSymbol!=='function'||!safe(X,Z,r,.45))return false;
   const fit=p0=>[X+(p0[0]-X)*sx,ground+(p0[1]-ground)*sy,Z+(p0[2]-Z)*sx];
   const colour=c=>c.clone().multiplyScalar(tint);
   env.appendTreeSymbol(X,Z,ground,id,(a,b,c,col)=>tri(fit(a),fit(b),fit(c),colour(col)),
      (a,b,c,d,col)=>quad(fit(a),fit(b),fit(c),fit(d),colour(col)));
   placed.push({x:X,z:Z,r:r+.1});stat.streetProfileTrees109++;stat.trees++;return true;
  }
  for(const q of trees){
   if(stat.streetProfileTrees109>=7||stat.auditClusters110>=4)break;
   const {X,Z,seed,i,j,p,road}=q;
   const id=(Math.imul(i,73856093)^Math.imul(j,19349663)^11001)>>>0;
   const dense=p.canopy==='dense',sx=dense?1.35+seed*.4:1.08+seed*.22,sy=dense?1.5+seed*.55:1.25+seed*.35;
   if(!crown(X,Z,sx,sy,id,.88+seed*.16,road.way))continue;
   if(!dense)continue;
   // A smaller staggered crown alongside the road, varied in scale/height.
   // Each trunk/crown envelope must independently pass all safety filters.
   const sign=hash(i,j,11007)<.5?-1:1,d=4.6+seed*.9;
   for(const side of [sign,-sign]){
    const X2=X+road.dx*d*side,Z2=Z+road.dz*d*side;
    if(crown(X2,Z2,.89+seed*.22,.98+seed*.27,id^0x47c4,.82+seed*.21,road.way)){
     stat.auditClusters110++;break;
    }
   }
  }
  // Priority green layers: low ornamental fan plants at landscaped locations
  // (e.g. Vida), ground litter in observed dense tree pockets, and flat chips
  // on dirt lanes. No walls, fabricated drains, signs or opaque buildings.
  // Every low group is sampled against terrain, roads, water and footprints.
  const lowStart=P.length/3,low=[];
  grid(3.2,11021,(X,Z,seed,i,j)=>{
   const {road,p}=localAudit(X,Z,1.1);
   if(!p||!road||road.distance<1.5||road.distance>9.5||Math.hypot(X,Z)<67)return;
   if(p.verge==='landscape'||p.canopy==='dense'||p.surface==='dirt'||(p.verge==='soil'&&seed>.55))low.push({X,Z,seed,i,j,road,p});
  });
  low.sort((a,b)=>Math.hypot(a.X-x,a.Z-z)-Math.hypot(b.X-x,b.Z-z)||a.seed-b.seed);
  const ground=(X,Z)=>height(X,Z);
  for(const q of low){
   if(P.length/3-lowStart>=1360)break;
   const {X,Z,seed,i,j,p}=q,r=p.verge==='landscape'?.81:.42;
   const land=env.colorAt(X,Z);
   // Do not fabricate a plant on a mapped industrial/commercial surface.
   const fan=p.verge==='landscape'&&(GREEN.has(land)||land===null)&&stat.auditShrubs110<9&&seed>.25;
   const num=fan?54:18;
   if(!enough(num)||P.length/3-lowStart+num>1400||!safe(X,Z,r,.25))continue;
   const y=ground(X,Z);
   const around=[ground(X+r,Z),ground(X-r,Z),ground(X,Z+r),ground(X,Z-r)];
   if(![y,...around].every(Number.isFinite)||Math.max(...around.map(v=>Math.abs(v-y)))>.24)continue;
   if(fan){
    // Broad curved low foliage: restrained shape variations and leaf shades.
    for(let k=0;k<6;k++){
     const a=(k+hash(i,j,11030))*Math.PI/3,h=.23+hash(i,j,11040+k)*.2,d=.43+hash(i,j,11050+k)*.17;
     const dx=Math.cos(a),dz=Math.sin(a),nx=-dz,nz=dx,w=.055+seed*.035;
     const base=[X,y+.02,Z],L=[X+dx*d*.46+nx*w,y+h*.69,Z+dz*d*.46+nz*w],
       R=[X+dx*d*.46-nx*w,y+h*.69,Z+dz*d*.46-nz*w],M=[X+dx*d*.31,y+h*.3,Z+dz*d*.31],
       tip=[X+dx*d,y+h*.56,Z+dz*d];
     tri(base,L,M,C(0x668b48,.82+seed*.17));tri(base,M,R,C(0x527d3f,.94+seed*.18));tri(L,R,tip,C(0x8ca45b,.88+seed*.15));
    }
    stat.auditShrubs110++;
   } else {
    // Six small flat leaf/gravel facets, conforming to each triangle vertex;
    // avoid painted road entirely, collision-free height <=.04m.
    const chip=p.surface==='dirt'&&seed>.63;
    for(let k=0;k<6;k++){
     const a=hash(i,j,11060+k)*Math.PI*2,d=hash(i,j,11080+k)*r*.62,
       px=X+Math.cos(a)*d,pz=Z+Math.sin(a)*d,b=hash(i,j,11100+k)*Math.PI*2,w=.037+hash(i,j,11120+k)*.045;
     const points=[[px+Math.cos(b)*w,pz+Math.sin(b)*w],[px-Math.sin(b)*w*.5,pz+Math.cos(b)*w*.5],[px-Math.cos(b)*w,pz-Math.sin(b)*w]];
     const H=points.map(([a0,b0])=>ground(a0,b0));if(!H.every(Number.isFinite))continue;
     tri(...points.map(([a0,b0],n)=>[a0,H[n]+.032,b0]),C(chip?0xb5aa97:[0x917144,0x8c593a,0xb1935d,0x6c7740][k%4],.84+seed*.18));
    }
    if(chip)stat.auditLowProps110++;else stat.auditLeafPatches110++;
   }
   placed.push({x:X,z:Z,r});
  }
  stat.auditVertices110=P.length/3-auditStart;
  grid(11,2701,(X,Z,seed,i,j)=>{
   if(!enough(HOUSE_VERTICES)||(stat.houses+1)*HOUSE_VERTICES>HOUSE_BUDGET||stat.houses>=45||!mappedZone(X,Z)){stat.rejectedLanduse++;return}
   const road=getRoad(X,Z);if(!road||road.distance>24||road.distance<4)return;
   if(profileAt(road,X,Z,4))return; // do not add fake opaque houses in audited local scenes
   const w=4.2+seed*1.6,d=4.1+hash(i,j,2704)*1.8,r=Math.hypot(w,d)/2;
   if(!roadClear(X,Z,r+.7)){stat.rejectedRoad++;return}
   // Coverage gap: leave an additional buffer around every actual OSM building.
   if(!clearSource(X,Z,r+4)){stat.rejectedSource++;return}
   if(!clearPlaced(X,Z,r+1)){stat.rejectedInfill++;return}
   const ux=road.dx,uz=road.dz;let vx=-uz,vz=ux;
   if((road.x-X)*vx+(road.z-Z)*vz<0){vx=-vx;vz=-vz}
   const loc=(a,b)=>[X+ux*a+vx*b,Z+uz*a+vz*b];
   const corners=[loc(-w/2,-d/2),loc(w/2,-d/2),loc(w/2,d/2),loc(-w/2,d/2)];
   // The full stylized house must be inside a mapped residential/commercial zone.
   if(!corners.every(p=>mappedZone(...p))){stat.rejectedLanduse++;return}
   const bases=corners.map(p=>height(...p));if(!bases.every(Number.isFinite))return;
   const ground=Math.max(...bases),H=2.75+seed*.42,eave=ground+H,ridge=eave+.72+seed*.2;
   const wall=C([0xcfbd9f,0xd1cab9,0xc6b8a3,0xc0c7b5][Math.floor(seed*4)],.88+seed*.17),roof=C(seed<.52?0x946f57:0x838784),window=C(0x596d72),trim=C(0xbfb6a4),door=C(0x7d6e60);
   const pt=(a,b,y)=>{const p=loc(a,b);return [p[0],y,p[1]]};
   // Generic rectangular one-storey silhouette, clearly inferred decoration.
   for(let k=0;k<4;k++){const a=corners[k],b=corners[(k+1)%4];quad([a[0],bases[k]-.1,a[1]],[a[0],eave,a[1]],[b[0],eave,b[1]],[b[0],bases[(k+1)%4]-.1,b[1]],wall)}
   quad(pt(-w/2,-d/2,eave),pt(w/2,-d/2,eave),pt(w/2,0,ridge),pt(-w/2,0,ridge),roof);
   quad(pt(-w/2,0,ridge),pt(w/2,0,ridge),pt(w/2,d/2,eave),pt(-w/2,d/2,eave),roof);
   tri(pt(-w/2,-d/2,eave),pt(-w/2,0,ridge),pt(-w/2,d/2,eave),wall);
   tri(pt(w/2,d/2,eave),pt(w/2,0,ridge),pt(w/2,-d/2,eave),wall);
   // Road-facing doors/windows are a partition of ONE plane, not overlapping
   // flat trim and inset leaf quads. Use a larger wall offset for shallow
   // oblique camera/depth-buffer precision; every neighboring panel shares
   // boundaries only, including the center window mullion.
   const faceOff=.058;
   const panel=(a,b,y0,y1,c)=>quad(pt(a,d/2+faceOff,y0),pt(a,d/2+faceOff,y1),pt(b,d/2+faceOff,y1),pt(b,d/2+faceOff,y0),c);
   const frame=(a,b,y0,y1,border,c)=>{
    const l=a+border,r=b-border,bottom=y0+border,top=y1-border;
    // Sides occupy the full vertical span; top/bottom are between them.
    panel(a,l,y0,y1,c);panel(r,b,y0,y1,c);panel(l,r,y0,bottom,c);panel(l,r,top,y1,c);
    return {l,r,bottom,top};
   };
   const f=frame(-.49,.49,ground+.04,ground+2.13,.075,trim);
   panel(f.l,f.r,f.bottom,f.top,door);
   for(const side of [-1,1]){
    const a=side*w*.29,F=frame(a-.46,a+.46,ground+.96,ground+1.94,.072,trim);
    // Split the glazing around the mullion; no glazing hidden beneath it.
    const mid=(F.l+F.r)*.5,m=.022;
    panel(F.l,mid-m,F.bottom,F.top,window);
    panel(mid-m,mid+m,F.bottom,F.top,trim);
    panel(mid+m,F.r,F.bottom,F.top,C(0x647477,.91+seed*.15));
   }
   placed.push({x:X,z:Z,r:r+.5});stat.houses++;
  });
  // Nonbuilding scenic symbols near the actual road, including sparse mapped
  // coverage outside landuse. Still blocked by source footprints/trees/water
  // and by every road strip. All locations and dimensions illustrative.
  grid(9.5,7901,(X,Z,seed,i,j)=>{
   if(stat.trees+stat.poles>=80||water(X,Z))return;
   const road=getRoad(X,Z);if(!road||road.distance>16||road.distance<2)return;
   const p=profileAt(road,X,Z,2.5),pole=seed<.18,r=pole?.6:1.7;
   if(!pole&&p?.canopy==='sparse'&&seed>.43)return;
   // Reuse the source environment's rounded tree / detailed pole symbol when
   // available, but never bypass the existing inferred-detail vertex cap.
   const symbol=pole?env.appendPoleSymbol:env.appendTreeSymbol,declared=pole?env.poleSymbolVertices:env.treeSymbolVertices;
   const richer=typeof symbol==='function'&&Number.isSafeInteger(declared)&&declared>0;
   const needed=richer?declared:(pole?24:72);
   // Reserve a modest part of the existing cap for ground-height greenery.
   if(!enough(needed)||P.length/3+needed>LIMIT-PLANT_RESERVE)return;
   if(!roadClear(X,Z,r+.4)){stat.rejectedRoad++;return}
   if(!clearSource(X,Z,r+.5)){stat.rejectedSource++;return}
   if(!clearPlaced(X,Z,r+.5)){stat.rejectedInfill++;return}
   const y=height(X,Z);if(!Number.isFinite(y))return;
   if(richer){
    const id=(Math.imul(i,73856093)^Math.imul(j,19349663)^7901)>>>0;
    symbol.call(env,X,Z,y,id,tri,quad);
    if(pole)stat.poles++;else stat.trees++;
    placed.push({x:X,z:Z,r:r+.3});return;
   }
   const h=pole?4.3:3.6+seed*.8,w=pole?.08:.13,wood=C(pole?0x838c83:0x82745e),leaves=C(0x5e8257,.85+seed*.3);
   const pt=(a,b,c)=>[X+a,y+b,Z+c];
   for(let i=0;i<4;i++){const a=i*Math.PI*.5,b=(i+1)*Math.PI*.5,lo=pole?h:2.25;
    quad(pt(Math.cos(a)*w,0,Math.sin(a)*w),pt(Math.cos(a)*w,lo,Math.sin(a)*w),pt(Math.cos(b)*w,lo,Math.sin(b)*w),pt(Math.cos(b)*w,0,Math.sin(b)*w),wood)}
   if(pole){stat.poles++;}
   else{const radius=1.25+seed*.13;
    for(let i=0;i<8;i++){const a=i*Math.PI*.25,b=(i+1)*Math.PI*.25;
     tri(pt(Math.cos(a)*radius,2.4,Math.sin(a)*radius),pt(0,h,0),pt(Math.cos(b)*radius,2.4,Math.sin(b)*radius),leaves);
     tri(pt(Math.cos(b)*radius,2.4,Math.sin(b)*radius),pt(0,1.65,0),pt(Math.cos(a)*radius,2.4,Math.sin(a)*radius),leaves)}
    stat.trees++;
   }
   placed.push({x:X,z:Z,r:r+.3});
  });
  // A few small, generic low roadside stone groups in mapped residential /
  // commercial verge gaps. Neither a sidewalk network nor a surveyed object:
  // optional decoration only, never a source map feature or collision body.
  // Stay clear of the actual road strip and existing building/tree/prop buffers.
  const propStart=P.length/3;
  grid(6.8,16801,(X,Z,seed,i,j)=>{
   if(stat.roadsideStones>=17||P.length/3-propStart>=1020||!mappedZone(X,Z)||seed<.38||!enough(60))return;
   const road=getRoad(X,Z),r=.82;
   if(!road||road.distance<3||road.distance>9.5||water(X,Z))return;
   if(![[-r,0],[r,0],[0,-r],[0,r]].every(([a,b])=>mappedZone(X+a,Z+b)))return;
   if(!roadClear(X,Z,r+.22)){stat.rejectedRoad++;return}
   if(!clearSource(X,Z,r+.35)){stat.rejectedSource++;return}
   if(!clearPlaced(X,Z,r+.2)){stat.rejectedInfill++;return}
   const by=height(X,Z),sides=[[r,0],[-r,0],[0,r],[0,-r]].map(([a,b])=>height(X+a,Z+b));
   if(![by,...sides].every(Number.isFinite)||Math.max(...sides.map(v=>Math.abs(v-by)))>.26)return;
   const turn=Math.atan2(road.dz,road.dx),ux=Math.cos(turn),uz=Math.sin(turn);
   const stoneColor=C(seed<.55?0xa89e89:0xb7ac98,.88+seed*.15);
   for(let j0=0;j0<2;j0++){
    const shift=(j0?1:-1)*(.26+hash(i,j,16810)*.09),cx=X+ux*shift,cz=Z+uz*shift;
    const base=height(cx,cz);if(!Number.isFinite(base))continue;
    const w=.12+hash(i,j,16820+j0)*.08,H=.075+hash(i,j,16830+j0)*.065,A=[],B=[];
    const angle=turn+hash(i,j,16840+j0);
    for(let k=0;k<4;k++){const a=angle+k*Math.PI/2;
     const vx=Math.cos(a),vz=Math.sin(a);
     A.push([cx+vx*w,base+.008,cz+vz*w]);B.push([cx+vx*w*.7,base+H,cz+vz*w*.7]);
    }
    for(let k=0;k<4;k++){const l=(k+1)%4;quad(A[k],A[l],B[l],B[k],C(seed<.55?0xa89e89:0xb7ac98,.75+.08*k))}
    quad(B[0],B[1],B[2],B[3],stoneColor);
   }
   placed.push({x:X,z:Z,r});stat.roadsideStones++;
  });
  stat.propVertices=P.length/3-propStart;
  // Fine, low vegetation only. Exact plant positions, colors and species
  // remain explicitly illustrative; sourced green land-use is required for
  // bushes. Unclassified roadside verges get small sparse grass only.
  // Existing houses/trees/poles retain priority and no geometry joins collisions.
  const plantStart=P.length/3,candidates=[];
  grid(3.4,18801,(X,Z,seed,i,j)=>{
   const land=env.colorAt(X,Z);
   if(!GREEN.has(land))return;
   // Use a lighter density in woods to retain original rounded canopy/tree symbols.
   if(land===0x78956d&&seed<.38)return;
   candidates.push({X,Z,seed,i,j,land,verge:false});
  });
  grid(4.8,19601,(X,Z,seed,i,j)=>{
   if(env.colorAt(X,Z)!==null)return;
   // Unknown coverage is not evidence of greenery. Only low, sparse blades
   // beside actual road strips and never inside a mapped land-use class.
   const road=getRoad(X,Z);
   if(!road||road.distance<2.8||road.distance>8.5)return;
   const p=profileAt(road,X,Z,1);
   // Do not invent drainage shape/depth; drain and soil observations reduce
   // generic clumps, landscaped verge allows slightly richer low foliage.
   const thresh=p?.verge==='landscape'?.16:p?.verge==='soil'||p?.verge==='drain'?.75:.36;
   if(seed<thresh)return;
   candidates.push({X,Z,seed,i,j,land:null,verge:true,profileVerge:p?.verge||null});
  });
  // Nearest vegetation wins under cap. Tie-break uses world-grid seed, so
  // each selected clump is stable across revisits (no Math.random()).
  candidates.sort((a,b)=>Math.hypot(a.X-x,a.Z-z)-Math.hypot(b.X-x,b.Z-z)||a.seed-b.seed||a.X-b.X||a.Z-b.Z);
  const sameLand=(q,r)=>[[0,0],...Array.from({length:8},(_,i)=>[Math.cos(i*Math.PI/4)*r,Math.sin(i*Math.PI/4)*r])].every(([a,b])=>{
   const c=env.colorAt(q.X+a,q.Z+b);return q.verge?c===null:GREEN.has(c);
  });
  for(const q of candidates){
   const {X,Z,seed,i,j,land,verge}=q;
   // A bush is a low rounded silhouette, not a building/landmark or tree.
   const bush=!verge&&(land===0x8ca27b?seed<.38:seed<.13);
   if(bush&&stat.bushes>=38)continue;
   if(!bush&&stat.grassClumps>=280)continue;
   if(verge&&stat.vergeClumps>=55)continue;
   const radius=bush?1.05:verge?.44:.72,needed=bush?108:36;
   if(!enough(needed))continue;
   if(!sameLand(q,radius)){stat.rejectedLanduse++;continue}
   if(!roadClear(X,Z,radius+.18)){stat.rejectedRoad++;continue}
   if(!clearSource(X,Z,radius+.25)){stat.rejectedSource++;continue}
   if(!clearPlaced(X,Z,radius+.15)){stat.rejectedInfill++;continue}
   const y=height(X,Z);
   // Terrain pitch check avoids straight blades/bush ellipsoids floating off
   // the edge of a steep slope. Ground-clinging placements are approximate.
   const nearby=[[radius,0],[-radius,0],[0,radius],[0,-radius]].map(([a,b])=>height(X+a,Z+b));
   if(![y,...nearby].every(Number.isFinite)||Math.max(...nearby.map(v=>Math.abs(v-y)))>.35)continue;
   if(bush){
    const base=[0x6f9250,0x598745,0x709957,0x648b49][Math.min(3,Math.floor(seed*4))];
    for(let l=0;l<2;l++){
     const phase=hash(i,j,20801+l)*Math.PI*2,ox=(l?1:-1)*(.18+hash(i,j,20803)*.12),oz=(hash(i,j,20804+l)-.5)*.18;
     const cy=y+.28+l*.1,rad=.39+hash(i,j,20805+l)*.1,H=.28+hash(i,j,20806+l)*.17,A=[],B=[];
     // Six-sided lobes with two rings, low silhouette <=0.85m.
     for(let v=0;v<6;v++){
      const a=phase+v*Math.PI/3,w=rad*(.86+.14*hash(i,j,20820+l*7+v));
      A.push([X+ox+Math.cos(a)*w*.62,y+.025,Z+oz+Math.sin(a)*w*.62]);
      B.push([X+ox+Math.cos(a)*w*.83,cy+H*.36,Z+oz+Math.sin(a)*w*.83]);
     }
     // 54 vertices/lobe: six sides (quads) and a closed top.
     for(let v=0;v<6;v++){const w=(v+1)%6;quad(A[v],B[v],B[w],A[w],C(base,.72+hash(i,j,20850+l*7+v)*.2));tri(B[v],B[w],[X+ox,cy+H,Z+oz],C(base,.96+hash(i,j,20870+l*7+v)*.18))}
    }
    stat.bushes++;
   }else{
    const base=verge?0x7e9c57:[0x87a45b,0x698b43,0x9fa662,0x74984d][Math.min(3,Math.floor(seed*4))];
    // Four bent, tapered blades: lower quad + pointed top triangle each.
    // Stronger base/top color separation matches the source stylized foliage.
    // The 36-vertex budget buys silhouette instead of making a dense field
    // of identical upright triangles. World-grid seed retains stable shape.
    for(let v=0;v<4;v++){
     const a=hash(i,j,20900+v)*Math.PI*2,s=hash(i,j,20910+v);
     const dx=Math.cos(a),dz=Math.sin(a),nx=-dz,nz=dx;
     const cx=X+dx*radius*.38*s,cz=Z+dz*radius*.38*s;
     const by=height(cx,cz);if(!Number.isFinite(by))continue;
     const w=(verge?.045:.065)*(1+s*.6),h=(verge?.22:.36)+s*(verge?.14:.31),lean=radius*(.21+s*.14);
     const A=[cx+nx*w,by+.022,cz+nz*w],B=[cx-nx*w,by+.022,cz-nz*w];
     const L=[cx+dx*lean*.36+nx*w*.58,by+h*.51,cz+dz*lean*.36+nz*w*.58],R=[cx+dx*lean*.36-nx*w*.58,by+h*.51,cz+dz*lean*.36-nz*w*.58];
     quad(A,B,R,L,C(base,.65+s*.26));
     tri(L,R,[cx+dx*lean,by+h,cz+dz*lean],C(base,.94+s*.26));
    }
    stat.grassClumps++;if(verge){stat.vergeClumps++;if(q.profileVerge)stat.streetProfileVerges109++}
   }
   // Keep visible details from overlapping each other excessively. These are
   // visual-only and are intentionally never added to physical collision.
   placed.push({x:X,z:Z,r:radius});
  }
  stat.plantVertices=P.length/3-plantStart;
  if(P.length){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(K,3));g.computeVertexNormals();const mesh=new T.Mesh(g,mat);mesh.name='inferred-scenic-decorations';group.add(mesh)}
  stat.vertices=P.length/3;return stat;
 }
 return {add,dispose:()=>mat.dispose(),description:'Dekorasi ilustratif opsional: posisi pohon/tiang, rumput, semak dan batu verge perkiraan; vegetasi rendah mengikuti kelas lahan hijau atau verge kecil di dekat jalan OSM. Bukan bangunan, spesies atau landmark terpetakan.'};
}
if(typeof module!=='undefined'&&module.exports)module.exports={createInfill108};
root.createInfill108=createInfill108;
})(typeof globalThis!=='undefined'?globalThis:this);

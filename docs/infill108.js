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
function createInfill108(T,env,height,roadClear,nearestRoad,streetProfilesEnabled=false,network=null){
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
  const stat={houses:0,trees:0,poles:0,grassClumps:0,bushes:0,vergeClumps:0,plantVertices:0,vertices:0,rejectedRoad:0,rejectedSource:0,rejectedLanduse:0,rejectedInfill:0,roadsideStones:0,propVertices:0,kteknikTrees109:0,streetProfileTrees109:0,streetProfileVerges109:0,auditClusters110:0,auditShrubs110:0,auditLeafPatches110:0,auditLowProps110:0,auditVertices110:0,understory110:0,vergeBands110:0,utilityPairs110:0,stallAccents110:0,ambienceVertices110:0,streetGardenPockets111:0,frontageAprons111:0,streetLifeVertices111:0};
  if(!Number.isFinite(x+z))return stat;
  const P=[],K=[],placed=[];stat.shoulders1011=stat.drainage1011=0;
  const dryDisk=(X,Z,r)=>[[0,0],...Array.from({length:12},(_,i)=>[Math.cos(i*Math.PI/6)*r,Math.sin(i*Math.PI/6)*r])].every(([a,b])=>!water(X+a,Z+b));
  const enough=n=>P.length/3+n<=LIMIT;
  const tri=(a,b,c,col)=>{P.push(...a,...b,...c);for(let i=0;i<3;i++)K.push(col.r,col.g,col.b)};
  const quad=(a,b,c,d,col)=>{tri(a,b,c,col);tri(a,c,d,col)};
  // Original V10.7 plant language: two folded facets either side of a
  // central ridge, narrower base and tapered tip. No long flat triangle.
  const foldedLeaf=(A,L,M,R,T,hex,s=1)=>{tri(A,L,M,C(hex,s*.70));tri(A,M,R,C(hex,s*.88));tri(T,M,L,C(hex,s*1.10));tri(T,R,M,C(hex,s*.97))};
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
  // Dress shoulders only along actual, at-grade edges. Use source
  // land cover or nearby footprints for built context. The inset drainage
  // treatment is limited to reviewed corridors, never connected as topology.
  if(network?.tiles){
   const queue=[],seen=new Set();
   for(let i=Math.floor((x-60)/SIZE);i<=Math.floor((x+60)/SIZE);i++)
    for(let j=Math.floor((z-60)/SIZE);j<=Math.floor((z+60)/SIZE);j++)
     for(const e of network.tiles.get(key(i,j))||[]){
      if(seen.has(e.id)||e.flags&12||e.length<2||e.width<1.35)continue;
      seen.add(e.id);
      const t=clamp(((x-e.ax)*e.dx+(z-e.az)*e.dz)/(e.length*e.length),0,1);
      const d=Math.hypot(e.ax+e.dx*t-x,e.az+e.dz*t-z);
      if(d<=51)queue.push({e,d,t})
     }
   queue.sort((a,b)=>a.d-b.d||a.e.id-b.e.id);
   const start=P.length/3;
   for(const {e,t} of queue){
    const dx=e.dx/e.length,dz=e.dz/e.length,N=Math.ceil(e.length/3.3),L=e.length/N;
    for(let i=Math.max(0,Math.floor(t*N-52/L));i<Math.min(N,t*N+52/L);i++){
     if(P.length/3-start>3000)break;
     const X=e.ax+dx*(i+.5)*L,Z=e.az+dz*(i+.5)*L;
     if(!inside(X,Z))continue;
     const profile=typeof root.streetProfile109At==='function'?root.streetProfile109At(e,X,Z,2):null;
     const vida=['1387813710','573343610','573343271','573343323'].includes(e.way)&&Math.hypot(X+384,Z+136)<95;
     const channel=profile?.verge==='drain'||e.way==='573373492'&&Z>=-27&&Z<86||e.way==='1287547671'&&Math.abs(X-226)<31;
     const built=vida||channel||profile||!clearSource(X,Z,e.width/2+10);
     if(!built)continue;
     for(const s of [-1,1]){
      const a=e.width*.5,b=vida?1.49:channel?.91:.35+Math.min(.45,a*.13);
      const pt=(u,v,h)=>{const A=X+dx*u-dz*(a+v)*s,B=Z+dz*u+dx*(a+v)*s;return [A,height(A,B)+h,B]};
      const strip=(u,v,h,k,color,cut=.008)=>quad(pt(-L/2+cut,u,h),pt(L/2-cut,u,h),pt(L/2-cut,v,k),pt(-L/2+cut,v,k),color);
      let ok=true;
      for(const u of [-.49,0,.49]){
       const [A,,B]=pt(u*L,b*.5,0);
       if(water(A,B)||!clearSource(A,B,.43*b)||!roadClear(A,B,.41*b)){ok=false;break}
      }
      if(!ok||!enough(60))continue;
      const q=hash(e.id,i,s),concrete=C(0xb5ac98,.79+.24*q);
      if(channel){
       strip(0,.19,.135,.185,concrete);strip(.19,.24,.185,.071,C(0x786c58));
       strip(.24,.69,.071,.071,C(0x3a473d));strip(.69,.75,.071,.18,C(0x5b5340));strip(.75,b,.18,.15,concrete);
       if((e.id+i+(s>0?1:0))%3===1)strip(.09,b,.192,.201,C(0xc2b59e),L*.21);
       stat.drainage1011++
      }else if(vida||profile?.verge==='landscape'){
       strip(0,.05,.13,.217,C(0x817c70));strip(.05,.21,.217,.217,C(0xd5cdbb));strip(.21,b,.2,.159,concrete,.027);
       strip(b,b+.06,.159,.023,C(0x847864))
      }else{
       strip(0,b,.135,.043,C(profile?.verge==='soil'?0x997656:0xa9987b,.76+q*.25))
      }
      stat.shoulders1011++;
     }
    }
   }
  }
  const auditStart=P.length/3,trees=[];
  const safe=(X,Z,r,padding=.3)=>{
   if(!inside(X,Z)||!dryDisk(X,Z,r+.3))return false;
   if(!roadClear(X,Z,r+padding)){stat.rejectedRoad++;return false}
   if(!clearSource(X,Z,r+.55)){stat.rejectedSource++;return false}
   if(!clearPlaced(X,Z,r+.25)){stat.rejectedInfill++;return false}
   return true;
  };
  if(streetProfilesEnabled&&typeof root.vidaLandscape112==='function'){const detail=root.vidaLandscape112({x,z,height,nearestRoad,safe,placed,tri,quad,C,enough});Object.assign(stat,detail)}
  const localAudit=(X,Z,r=0)=>{const road=getRoad(X,Z);return {road,p:profileAt(road,X,Z,r)}};
  grid(network?7.4:9.4,11001,(X,Z,seed,i,j)=>{
   if(Math.hypot(X,Z)<67)return;
   const {road,p}=localAudit(X,Z,4);
   if(!road||!p||road.distance<2.7||road.distance>13||p.canopy==='sparse'||!p.canopy)return;
   if(p.canopy==='moderate'&&seed<(network ? .47 : .75))return;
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
   if(stat.streetProfileTrees109>=(network?10:7)||stat.auditClusters110>=4)break;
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
   const num=fan?48:18;
   if(!enough(num)||P.length/3-lowStart+num>1400||!safe(X,Z,r,.25))continue;
   const y=ground(X,Z);
   const around=[ground(X+r,Z),ground(X-r,Z),ground(X,Z+r),ground(X,Z-r)];
   if(![y,...around].every(Number.isFinite)||Math.max(...around.map(v=>Math.abs(v-y)))>.24)continue;
   if(fan){
    // Broad curved low foliage: restrained shape variations and leaf shades.
    for(let k=0;k<4;k++){
     const a=(k+hash(i,j,11030))*Math.PI/2,h=.23+hash(i,j,11040+k)*.2,d=.43+hash(i,j,11050+k)*.17;
     const dx=Math.cos(a),dz=Math.sin(a),nx=-dz,nz=dx,w=.055+seed*.035;
     const base=[X,y-.025,Z],L=[X+dx*d*.50+nx*w,y+h*.67,Z+dz*d*.50+nz*w],
       R=[X+dx*d*.50-nx*w,y+h*.67,Z+dz*d*.50-nz*w],M=[X+dx*d*.49,y+h*.86,Z+dz*d*.49],
       tip=[X+dx*d,y+h*.56,Z+dz*d];
     foldedLeaf(base,L,M,R,tip,[0x60823d,0x709247,0x4e743c,0x789854][k%4],.93+seed*.13);
    }
    stat.auditShrubs110++;
   } else {
    // Three small folded leaf/gravel slivers, conforming to each vertex;
    // avoid painted road entirely, collision-free height <=.04m.
    const chip=p.surface==='dirt'&&seed>.63;
    for(let k=0;k<3;k++){
     const a=hash(i,j,11060+k)*Math.PI*2,d=hash(i,j,11080+k)*r*.62,
       px=X+Math.cos(a)*d,pz=Z+Math.sin(a)*d,b=hash(i,j,11100+k)*Math.PI*2,w=.037+hash(i,j,11120+k)*.045;
     const points=[[px+Math.cos(b)*w,pz+Math.sin(b)*w],[px-Math.sin(b)*w*.34,pz+Math.cos(b)*w*.34],[px-Math.cos(b)*w,pz-Math.sin(b)*w],[px+Math.sin(b)*w*.34,pz-Math.cos(b)*w*.34]];
     const H=points.map(([a0,b0])=>ground(a0,b0));if(!H.every(Number.isFinite))continue;
     quad(...points.map(([a0,b0],n)=>[a0,H[n]+.029+(n%2)*.005,b0]),C(chip?0x9c988b:[0x796146,0x795943,0x98845f,0x66734b][k%4],.9+seed*.13));
    }
    if(chip)stat.auditLowProps110++;else stat.auditLeafPatches110++;
   }
   placed.push({x:X,z:Z,r});
  }
  stat.auditVertices110=P.length/3-auditStart;
  // Second-stage roadside ambience: locally observed style where the audited
  // OSM profile exists; generic lush verge only where it follows a mapped green
  // landuse near an existing road. No new map values, footprints or solids.
  // Reuse the same batched mesh with at most 3,000 vertices (within global 16k).
  const ambStart=P.length/3,amb=[];
  if(streetProfilesEnabled){
   grid(4.6,11091,(X,Z,seed,i,j)=>{
    const {road,p}=localAudit(X,Z,2.1);
    if(!road||road.distance<2.2||road.distance>12.5||Math.hypot(X,Z)<67)return;
    const land=env.colorAt(X,Z),green=GREEN.has(land)||land===null;
    let kind=null;
    if(green&&(p?.canopy==='dense'||p?.verge==='landscape'))kind=seed>.38?'under':'green';
    else if(GREEN.has(land)&&p?.canopy!=='sparse'&&seed>.40)kind='green';
    else if(p?.verge==='drain'&&seed>.38)kind='drain';
    else if(p?.facade==='commercial'&&mappedZone(X,Z)&&seed>.78)kind='accent';
    if(kind)amb.push({X,Z,seed,i,j,road,p,kind,land});
   });
   // Balance foreground and a midground pocket, not an entire grid of clones.
   amb.sort((a,b)=>Math.hypot(a.X-x,a.Z-z)-Math.hypot(b.X-x,b.Z-z)||a.seed-b.seed);
   for(const q of amb){
    const {X,Z,seed,i,j,road,p,kind,land}=q;
    const rad=kind==='under'?1.35:kind==='green'?.92:kind==='drain'?1.18:.70;
    const n=kind==='under'?144:kind==='green'?72:kind==='drain'?48:42;
    if(!enough(n)||P.length/3-ambStart+n>2550||P.length/3+n>LIMIT-1200||!safe(X,Z,rad,.28))continue;
    if(kind==='under'&&stat.understory110>=12||kind==='green'&&stat.understory110>=18||kind==='drain'&&stat.vergeBands110>=9||kind==='accent'&&stat.stallAccents110>=5)continue;
    const yy=ground(X,Z),cross=rad*.92,ys=[ground(X+cross,Z),ground(X-cross,Z),ground(X,Z+cross),ground(X,Z-cross)];
    if(![yy,...ys].every(Number.isFinite)||Math.max(...ys.map(v=>Math.abs(v-yy)))>.40)continue;
    // Keep plants out of incompatible mapped land-use for their whole footprint.
    if((kind==='under'||kind==='green')&&!Array.from({length:8},(_,k)=>env.colorAt(X+Math.cos(k*Math.PI/4)*rad,Z+Math.sin(k*Math.PI/4)*rad)).every(c=>GREEN.has(c)||c===null))continue;
    if(kind==='under'){
     // Small clustered banana/bamboo-like silhouette, not a claim of species.
     // Vary upright slender stems with broader arching tropical leaves.
     const bamboo=seed>.62;
     for(let k=0;k<3;k++){
      const a=hash(i,j,11150+k)*Math.PI*2,ox=Math.cos(a)*.42,oz=Math.sin(a)*.42,
       cx=X+ox,cz=Z+oz,y0=ground(cx,cz),h=(bamboo?1.28:.68)+hash(i,j,11160+k)*(bamboo?.68:.36);
      if(!Number.isFinite(y0))continue;
      const w=bamboo?.025:.045,A=[cx-w,y0+.01,cz],B=[cx+w,y0+.01,cz],U=[cx-w*.5,y0+h,cz],V=[cx+w*.5,y0+h,cz];
      quad(A,B,V,U,C(bamboo?0x8f9b5b:0x749751,.88+seed*.18));
      quad([cx,y0+.01,cz-w],[cx,y0+.01,cz+w],[cx,y0+h,cz+w*.5],[cx,y0+h,cz-w*.5],C(0x73844e,.8+seed*.15));
      for(let l=0;l<3;l++){
       const angle=a+l*Math.PI*2/3+hash(i,j,11180+l)*.4,dx=Math.cos(angle),dz=Math.sin(angle),nx=-dz,nz=dx;
       const d=bamboo?.37+.18*seed:.50+.15*seed,ww=bamboo?.044:.13,h0=y0+h*(.48+l*.14),arch=bamboo?.19:.24;
       const root0=[cx,h0,cz],mid=[cx+dx*d*.49,h0+arch,cz+dz*d*.49],tip=[cx+dx*d,h0+arch*.2,cz+dz*d];
       const L=[mid[0]+nx*ww,mid[1]-.065,mid[2]+nz*ww],R=[mid[0]-nx*ww,mid[1]-.065,mid[2]-nz*ww];
       foldedLeaf(root0,L,mid,R,tip,[0x52763e,0x698c47,0x7b9351,0x476f37][(k+l)%4],.88+seed*.16);
       // 12 vertices/leaf x 3 + 12 stem = 48 per stem; 144 per group.
      }
     }
     stat.understory110++;
    }else if(kind==='green'){
     // Staggered low grass tufts with a curved broad leaf; larger silhouette
     // than scatter dots, but no physical object or road overlap.
     for(let k=0;k<6;k++){
      const a=hash(i,j,11200+k)*Math.PI*2,d=.18+.43*hash(i,j,11220+k),dx=Math.cos(a),dz=Math.sin(a),nx=-dz,nz=dx;
      const cx=X+dx*d,cz=Z+dz*d,y0=ground(cx,cz),h=.19+.26*hash(i,j,11240+k),w=.04+.035*seed;
      if(!Number.isFinite(y0))continue;
      const A=[cx,y0-.025,cz],L=[cx+dx*.12-nx*w*.72,y0+h*.62,cz+dz*.12-nz*w*.72],Q=[cx+dx*.12+nx*w*.72,y0+h*.62,cz+dz*.12+nz*w*.72],M=[cx+dx*.12,y0+h*.75,cz+dz*.12];
      foldedLeaf(A,L,M,Q,[cx+dx*.25,y0+h,cz+dz*.25],[0x587b3d,0x6a8a44,0x7a9450][k%3],.88+seed*.15);
     }
     stat.understory110++;
    }else if(kind==='drain'){
     // Not carved drains. Thin, separated stone/verge slats adjacent to the
     // observed drainage edge: no hole, depth or invented channel direction.
     const ux=road.dx,uz=road.dz,vx=-uz,vz=ux;
     for(let k=0;k<4;k++){
      const off=(k-1.5)*.49,h=.028,pa=[[-.19,-.12],[.19,-.12],[.19,.12],[-.19,.12]].map(([a,b])=>[X+ux*(a+off)+vx*b,Z+uz*(a+off)+vz*b]);
      const heights=pa.map(([a,b])=>ground(a,b));if(!heights.every(Number.isFinite))continue;
      const pts=pa.map(([a,b],n0)=>[a,heights[n0]+h,b]);
      quad(...pts,C(k%2?0x929087:0xa8a494,.84+seed*.18));
      const A=pts[0],B=pts[1];quad([A[0],A[1]-.02,A[2]],[B[0],B[1]-.02,B[2]],B,A,C(0x706d62));
     }
     stat.vergeBands110++;
    }else{
     // Low, open handcart-like accents; no opaque roof/wall or claimed vendor.
     const ux=road.dx,uz=road.dz,vx=-uz,vz=ux,pt=(a,b,h)=>[X+ux*a+vx*b,yy+h,Z+uz*a+vz*b];
     const col=C([0x9b5e40,0x668c7e,0xaa8b47][Math.floor(seed*3)%3]);
     quad(pt(-.43,-.22,.28),pt(.43,-.22,.28),pt(.43,.22,.28),pt(-.43,.22,.28),col);
     for(const u of [-.36,.36])for(const v of [-.17,.17]){
      quad(pt(u-.025,v,.025),pt(u+.025,v,.025),pt(u+.025,v,.28),pt(u-.025,v,.28),C(0x6f6757));
     }
     for(const u of [-.35,.35]){tri(pt(u,-.26,.04),pt(u,-.26,.18),pt(u+.10,-.26,.11),C(0x5d615c));tri(pt(u,.26,.04),pt(u+.10,.26,.11),pt(u,.26,.18),C(0x5d615c));}
     stat.stallAccents110++;
    }
    placed.push({x:X,z:Z,r:rad});
   }
   // Short roadside cable pairs, never across the road. Both bases and all
   // span samples must be on the same profile and pass clearance. Terrain
   // sag/curves checked at >=5.1m, but no wires are placed above road pavement.
   grid(14,11301,(X,Z,seed,i,j)=>{
    if(stat.utilityPairs110>=2||seed<.42||!enough(96)||P.length/3-ambStart+96>3000)return;
    const {road,p}=localAudit(X,Z,1);
    if(!p||!road||road.distance<4.3||road.distance>11||!['commercial','industrial','residential'].includes(p.facade))return;
    const span=7.4+seed*1.8,XX=X+road.dx*span,ZZ=Z+road.dz*span,other=localAudit(XX,ZZ,1);
    if(!other.p||other.road?.way!==road.way||!safe(X,Z,.20,.20)||!safe(XX,ZZ,.20,.20))return;
    const g0=ground(X,Z),g1=ground(XX,ZZ);
    if(![g0,g1].every(Number.isFinite)||Math.abs(g0-g1)>1.4)return;
    const h0=g0+6.20,h1=g1+6.20,points=[];
    for(let k=0;k<=8;k++){
     const t=k/8,px=X+(XX-X)*t,pz=Z+(ZZ-Z)*t,py=h0+(h1-h0)*t-.38*Math.sin(t*Math.PI),g=ground(px,pz);
     const near=localAudit(px,pz,.25);
     if(!inside(px,pz)||!dryDisk(px,pz,.25)||!roadClear(px,pz,.34)||!clearSource(px,pz,.4)||!clearPlaced(px,pz,.12)||near.road?.way!==road.way||!near.p||!Number.isFinite(g)||py-g<5.1)return;
     points.push([px,py,pz]);
    }
    const pole=(a,b,g,h)=>{for(let k=0;k<4;k++){
     const r=k*Math.PI/2,t=(k+1)*Math.PI/2;quad([a+Math.cos(r)*.10,g,b+Math.sin(r)*.10],[a+Math.cos(t)*.10,g,b+Math.sin(t)*.10],[a+Math.cos(t)*.065,h,b+Math.sin(t)*.065],[a+Math.cos(r)*.065,h,b+Math.sin(r)*.065],C(0x858c87,.91+seed*.1));}};
    pole(X,Z,g0,h0);pole(XX,ZZ,g1,h1);
    for(let k=0;k<8;k++){const A=points[k],B=points[k+1];quad([A[0],A[1]-.018,A[2]],[B[0],B[1]-.018,B[2]],[B[0],B[1]+.018,B[2]],[A[0],A[1]+.018,A[2]],C(0x454949));}
    placed.push({x:X,z:Z,r:.28},{x:XX,z:ZZ,r:.28});stat.utilityPairs110++;
   });
  }
  stat.ambienceVertices110=P.length/3-ambStart;
  // Coherent cosmetic pockets from source landuse/actual mapped roads only.
  // This pass is available in both source solo and Mabar, does not query or
  // depend on the optional solo-only illustrative building mass. Road/water/
  // retained/source clearance still checks these props; no collision is added.
  // Unlike random isolated symbols, several scales of greenery share a small
  // planter-like patch; commercial frontage is strictly a flat visual apron.
  const lifeStart=P.length/3,life=[];
  if(streetProfilesEnabled){
   grid(6.1,11151,(X,Z,seed,i,j)=>{
    if(Math.hypot(X,Z)<67)return;
    const c=env.colorAt(X,Z),commercial=c===0xb4b0a1,residential=c===0xb8baa7,green=GREEN.has(c);
    if(!commercial&&!residential&&!green)return;
    const road=getRoad(X,Z);
    if(!road||road.distance<3.1||road.distance>12.5||/^(motorway|trunk|proposed|construction|steps|footway|cycleway|path)/.test(road.kind||''))return;
    // The near scene should not look like a regular array of identical pots.
    if(seed<(commercial?.40:residential?.50:.24))return;
    life.push({X,Z,seed,i,j,road,c,commercial,residential});
   });
   life.sort((a,b)=>Math.hypot(a.X-x,a.Z-z)-Math.hypot(b.X-x,b.Z-z)||a.seed-b.seed);
   for(const q of life){
    if(P.length/3-lifeStart>=2640)break;
    const {X,Z,seed,i,j,road,c,commercial,residential}=q;
    const radius=commercial?1.48:1.62,needed=commercial?54:132;
    if(!enough(needed)||P.length/3-lifeStart+needed>2750||P.length/3+needed>LIMIT-900||
       !safe(X,Z,radius,.30))continue;
    if(commercial?stat.frontageAprons111>=15:stat.streetGardenPockets111>=18)continue;
    // Whole envelope must remain inside the actual mapped landuse; the loose
    // foliage must not bridge an unknown area, ditch, street or water boundary.
    if(!Array.from({length:12},(_,k)=>env.colorAt(X+Math.cos(k*Math.PI/6)*radius,Z+Math.sin(k*Math.PI/6)*radius)).every(v=>commercial?v===c:(residential?v===c:GREEN.has(v))))continue;
    const y=height(X,Z),ux=road.dx,uz=road.dz,vx=-uz,vz=ux;
    const groundLocal=(a,b,h=.027)=>{
     const xx=X+ux*a+vx*b,zz=Z+uz*a+vz*b;
     return[xx,height(xx,zz)+h,zz];
    };
    const corners=[groundLocal(-1.34,-.57),groundLocal(1.34,-.57),groundLocal(1.34,.57),groundLocal(-1.34,.57)];
    if(![y,...corners.map(v=>v[1])].every(Number.isFinite)||Math.max(...corners.map(v=>Math.abs(v[1]-y)))>.28)continue;
    if(commercial){
     // Low driveway/parking edge accents. These are decorative flat paint,
     // not fabricated businesses, signs, curbs, cars or blocked parking bays.
     // Partition patch into tonal pavers without overlapped/z-fighting panels.
     for(let k=0;k<3;k++)for(let l=0;l<3;l++){
      const a=(k-1)*.83,b=(l-1)*.33,w=.40,d=.15;
      const A=groundLocal(a-w,b-d,.029),B=groundLocal(a+w,b-d,.029),C0=groundLocal(a+w,b+d,.029),D=groundLocal(a-w,b+d,.029);
      const col=[0xabaa9b,0xb8ae9a,0x888e82,0xc1b39c][Math.floor(hash(i,j,11400+k*3+l)*4)];
      if([A,B,C0,D].every(v=>Number.isFinite(v[1])))quad(A,B,C0,D,C(col,.87+seed*.16));
     }
     stat.frontageAprons111++;
    }else{
     // Six low fans as a single verge group, with dark mulch between them
     // and varying leaf width/height. All leaf extents lie in cleared disk.
     // Soft foliage only, no new rigid fence, pot, wall or opaque obstacle.
     const clr=residential?0x746e56:0x7a7954;
     for(let k=0;k<6;k++){
      const a=-.9+(k%3)*.86+(hash(i,j,11420+k)-.5)*.14,
       b=(k<3?-.28:.30)+(hash(i,j,11430+k)-.5)*.12,
       root0=groundLocal(a,b,.02),xx=root0[0],zz=root0[2],hy=root0[1];
      if(!Number.isFinite(hy))continue;
      // A low triangular leaf-litter patch, no raised geometry.
      const m=groundLocal(a-.22,b-.15,.022),n=groundLocal(a+.20,b-.15,.022),o=groundLocal(a+.02,b+.19,.022);
      if([m,n,o].every(v=>Number.isFinite(v[1])))tri(m,n,o,C(clr,.83+seed*.18));
      for(let l=0;l<2;l++){
       const theta=hash(i,j,11442+k*7+l)*Math.PI*2,
        dx=Math.cos(theta),dz=Math.sin(theta),nx=-dz,nz=dx,
        len=.26+hash(i,j,11490+k*7+l)*.12,
        H=.29+hash(i,j,11500+k*7+l)*.30,w=.09+hash(i,j,11550+k*7+l)*.045;
       const L=[xx+dx*len*.47+nx*w,hy+H*.76,zz+dz*len*.47+nz*w],
        R=[xx+dx*len*.47-nx*w,hy+H*.76,zz+dz*len*.47-nz*w],
        M=[xx+dx*len*.46,hy+H*.88,zz+dz*len*.46],
        tip=[xx+dx*len,hy+H*.36,zz+dz*len];
       const leaf=C([0x558541,0x68974d,0x829d49,0x4f7940][(k+l)%4],.86+seed*.16);
       tri(root0,L,M,leaf);tri(root0,M,R,leaf);tri(L,R,tip,C(0x8aa658,.88+seed*.17));
      }
     }
     stat.streetGardenPockets111++;
    }
    placed.push({x:X,z:Z,r:radius});
   }
  }
  stat.streetLifeVertices111=P.length/3-lifeStart;


  // Existing noncolliding opaque houses are legacy-preview decoration only.
  // Expanded source mode now receives the vetted collidable inferred mass layer.
  if(!streetProfilesEnabled)grid(11,2701,(X,Z,seed,i,j)=>{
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
    const base=verge?0x6d8a48:[0x77944e,0x60803d,0x8c9657,0x69894a][Math.min(3,Math.floor(seed*4))];
    // Three folded tapered leaves from the V10.7 plant form, each 12 vertices.
    // Stronger base/top color separation matches the source stylized foliage.
    // The 36-vertex budget buys silhouette instead of making a dense field
    // of identical upright triangles. World-grid seed retains stable shape.
    for(let v=0;v<3;v++){
     const a=hash(i,j,20900+v)*Math.PI*2,s=hash(i,j,20910+v);
     const dx=Math.cos(a),dz=Math.sin(a),nx=-dz,nz=dx;
     const cx=X+dx*radius*.38*s,cz=Z+dz*radius*.38*s;
     const by=height(cx,cz);if(!Number.isFinite(by))continue;
     const w=(verge?.045:.065)*(1+s*.6),h=(verge?.22:.36)+s*(verge?.14:.31),lean=radius*(.21+s*.14);
     const A=[cx,by-.028,cz];
     const L=[cx+dx*lean*.46+nx*w*.74,by+h*.54,cz+dz*lean*.46+nz*w*.74],R=[cx+dx*lean*.46-nx*w*.74,by+h*.54,cz+dz*lean*.46-nz*w*.74],M=[cx+dx*lean*.46,by+h*.69,cz+dz*lean*.46];
     foldedLeaf(A,L,M,R,[cx+dx*lean,by+h*.83,cz+dz*lean],base,.88+s*.15);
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

'use strict';
/* Optional inferred decorative scenery for V10.8 Road Lab. NOT mapped building
 * footprints, landmarks, imagery or surveyed vegetation. All source OSM roads,
 * terrain and footprint records remain untouched. User can disable this layer. */
(function(root){
const SIZE=256,R=50,LIMIT=16000,PLANT_RESERVE=4200;
// Existing mapped land-use palette (environment108.js). Excludes wetland,
// cemetery, farmland and developed classes; no invented plant species/crops.
const GREEN=new Set([0x78956d,0x8ca27b,0xa4b38a,0xb2ba91,0xa4b78d]);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const key=(x,z)=>x+':'+z;
const hash=(a,b,salt=0)=>{let h=Math.imul(a|0,73856093)^Math.imul(b|0,19349663)^Math.imul(salt|0,83492791);h=Math.imul(h^(h>>>16),0x45d9f3b);return ((h^(h>>>16))>>>0)/4294967295};
function createInfill108(T,env,height,roadClear,nearestRoad){
 if(typeof height!=='function'||typeof roadClear!=='function'||typeof nearestRoad!=='function'||!env?.tiles||typeof env.colorAt!=='function')throw Error('Layer ilustratif membutuhkan jaringan jalan dan data OSM.');
 const mat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.95,flatShading:true});
 const C=(hex,s=1)=>new T.Color(hex).multiplyScalar(s);
 const mappedZone=(x,z)=>{const c=env.colorAt(x,z);return c===0xb8baa7||c===0xb4b0a1};
 const water=(x,z)=>env.colorAt(x,z)===0x6c9ca9;
 const getRoad=(x,z)=>{
  const p=nearestRoad(x,z),e=p?.e;
  if(!e||![p.x,p.z,e.dx,e.dz].every(Number.isFinite))return null;
  const len=Math.hypot(e.dx,e.dz);if(len<.1)return null;
  return {distance:Number.isFinite(p.d)?p.d:Math.hypot(x-p.x,z-p.z),x:p.x,z:p.z,dx:e.dx/len,dz:e.dz/len};
 };
 function add(group,x,z){
  const stat={houses:0,trees:0,poles:0,grassClumps:0,bushes:0,vergeClumps:0,plantVertices:0,vertices:0,rejectedRoad:0,rejectedSource:0,rejectedLanduse:0,rejectedInfill:0};
  if(!Number.isFinite(x+z))return stat;
  const P=[],K=[],placed=[];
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
  grid(11,2701,(X,Z,seed,i,j)=>{
   if(!enough(96)||stat.houses>=45||!mappedZone(X,Z)){stat.rejectedLanduse++;return}
   const road=getRoad(X,Z);if(!road||road.distance>24||road.distance<4)return;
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
   // Road-facing door and windows; stylized flat trim, never modeled from photos.
   const panel=(a,b,y0,y1,off,c)=>quad(pt(a,d/2+off,y0),pt(a,d/2+off,y1),pt(b,d/2+off,y1),pt(b,d/2+off,y0),c);
   panel(-.49,.49,ground+.04,ground+2.13,.021,trim);
   panel(-.41,.41,ground+.06,ground+2.04,.025,door);
   for(const side of [-1,1]){
    const a=side*w*.29;
    panel(a-.46,a+.46,ground+.96,ground+1.94,.021,trim);
    panel(a-.39,a+.39,ground+1.04,ground+1.86,.025,window);
    panel(a-.021,a+.021,ground+1.04,ground+1.86,.028,trim);
   }
   placed.push({x:X,z:Z,r:r+.5});stat.houses++;
  });
  // Nonbuilding scenic symbols near the actual road, including sparse mapped
  // coverage outside landuse. Still blocked by source footprints/trees/water
  // and by every road strip. All locations and dimensions illustrative.
  grid(9.5,7901,(X,Z,seed,i,j)=>{
   if(stat.trees+stat.poles>=80||water(X,Z))return;
   const road=getRoad(X,Z);if(!road||road.distance>16||road.distance<2)return;
   const pole=seed<.18,r=pole?.6:1.7;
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
   if(seed<.36||env.colorAt(X,Z)!==null)return;
   // Unknown coverage is not evidence of greenery. Only low, sparse blades
   // beside actual road strips and never inside a mapped land-use class.
   const road=getRoad(X,Z);
   if(!road||road.distance<2.8||road.distance>8.5)return;
   candidates.push({X,Z,seed,i,j,land:null,verge:true});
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
   const radius=bush?1.05:verge?.44:.72,needed=bush?108:18;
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
    for(let v=0;v<6;v++){
     const a=hash(i,j,20900+v)*Math.PI*2,s=hash(i,j,20910+v);
     const cx=X+Math.cos(a)*radius*.38*s,cz=Z+Math.sin(a)*radius*.38*s;
     const by=height(cx,cz);if(!Number.isFinite(by))continue;
     const w=(verge?.045:.065)*(1+s*.6),h=(verge?.22:.36)+s*(verge?.14:.31);
     const lean=radius*(.13+s*.12),vx=-Math.sin(a)*w,vz=Math.cos(a)*w;
     tri([cx+vx,by+.022,cz+vz],[cx-vx,by+.022,cz-vz],[cx+Math.cos(a)*lean,by+h,cz+Math.sin(a)*lean],C(base,.77+s*.38));
    }
    stat.grassClumps++;if(verge)stat.vergeClumps++;
   }
   // Keep visible details from overlapping each other excessively. These are
   // visual-only and are intentionally never added to physical collision.
   placed.push({x:X,z:Z,r:radius});
  }
  stat.plantVertices=P.length/3-plantStart;
  if(P.length){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(K,3));g.computeVertexNormals();const mesh=new T.Mesh(g,mat);mesh.name='inferred-scenic-decorations';group.add(mesh)}
  stat.vertices=P.length/3;return stat;
 }
 return {add,dispose:()=>mat.dispose(),description:'Dekorasi ilustratif opsional: posisi pohon/tiang, grass dan semak perkiraan; vegetasi rendah mengikuti kelas lahan hijau atau verge kecil di dekat jalan OSM. Bukan bangunan, spesies atau landmark terpetakan.'};
}
if(typeof module!=='undefined'&&module.exports)module.exports={createInfill108};
root.createInfill108=createInfill108;
})(typeof globalThis!=='undefined'?globalThis:this);

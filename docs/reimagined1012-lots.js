'use strict';
/* V10.12 Reimagined — a bounded art-directed Solo overlay. Every new mass
 * is an artistic interpretation of a V10.7 authored ordinary lot motif,
 * never an asserted OSM feature or a reconstruction traced from imagery.
 * Roads, protected spaces, source polygons and retained landmarks win.
 * Mixed-version public rooms use the unchanged V10.11 collision contract.
 */
(function(root){
 const ID=-7999000000000000,center=[90,42],radius=245;
 // Explicit ordinary-lot motif selection from V10.7 world.js: buildings().
 // x,z,width,depth,rotation,paint. The green house/saung/gates are excluded.
 const motifs=[
 [34,0,9,12,-1.5,0xb8d6c9],[24,3,6,9,-1.63,0xe5c593],
 [7.95,-51.6,11.8,10.3,-Math.PI/2,0xbfa18c],[8.3,-72,11.8,7.6,-Math.PI/2,0xb8a17c],
 [-10.8,-65.3,10,8.5,.16,0xe1afa1],[-14.1,-35.6,11.8,8,.97,0xe4b98f],[-22.4,-39,8,8,.96,0xd5bea2],
 [-22,26,8,10,.15,0xd4b998],[-32,26,10,10,.22,0xb8d6c9],[-44,25,8,9,.16,0xe5c593],[-52,28,6,8,.11,0xb5c486],
 [-53,9,10,7,1.3,0xe9a683],[-53,-2,8,7,1.3,0xe4e1ce],[-51,-13,10,8,1.25,0x76b4bd],[-47,-26,10,9,1.32,0xd4b998],
 [25,26,8,12,-.05,0xead8b1],[35,26,9,12,-.09,0xb8d6c9],[46,27,10,12,-.12,0xe5c593],[55,28,6,9,-.09,0xb5c486],
 [25,49,8,10,3.1,0xe9a683],[36,50,10,11,3.25,0xe4e1ce],[48,50,10,11,3.22,0x76b4bd],
 [35,-87,9,8,-1.35,0xe5c593],[-12,69,9,12,1.52,0xe4e1ce],[-12,80,10,13,1.43,0xb8d6c9],[-12,91,9,12,1.55,0xead8b1],
 [10.14,71,10,11,-1.59,0xead8b1],[10,84,11,11,-1.52,0x76b4bd],[26,101,8,9,-1.6,0xe9a683],[26,73,8,9,1.6,0xb5c486],
 [26,88,11,9,1.62,0xe4e1ce],[46,78,9,9,-1.4,0xb8d6c9],[46,93,9,9,-1.47,0xe5c593],
 [11,48.8,11,9,Math.PI,0xa8cd84],
 ...Array.from({length:5},(_,i)=>[76,59+i*10,8.4,8,-Math.PI/2,[0xead8b1,0xd4b998,0xb8d6c9,0xe5c593,0xdfe1c0][i]]),
 ...Array.from({length:5},(_,i)=>[52,59+i*10,8.4,8,Math.PI/2,[0xd4b998,0xe5c593,0xe4e1ce,0xb5c486,0xe9a683][i]]),
 ...Array.from({length:8},(_,i)=>[102,-3+i*10,8,8,-Math.PI/2,[0xead8b1,0xd4b998,0xb8d6c9,0xe5c593][i%4]]),
 ...Array.from({length:8},(_,i)=>[86,-3+i*10,8,8,Math.PI/2,[0xe9a683,0xe4e1ce,0xb5c486,0x76b4bd][i%4]]),
 ...Array.from({length:8},(_,i)=>[19+i*10,124+i*2.1,8.4,9,Math.PI,[0xe9a683,0xe4e1ce,0xb5c486,0x76b4bd][i%4]]),
 ...Array.from({length:5},(_,i)=>[-32+i*10,-103,8,8,0,[0xead8b1,0xd4b998,0xb8d6c9,0xe5c593][i%4]])
 ];
 const bounds=p=>[Math.min(...p.map(q=>q[0])),Math.min(...p.map(q=>q[1])),Math.max(...p.map(q=>q[0])),Math.max(...p.map(q=>q[1]))];
 const protect=/(water|wetland|riverbank|forest|wood|grass|meadow|farmland|orchard|cemetery|recreation|park|scrub|pitch|playground|garden)/i;
 const dist=Math.hypot;
 function buildReimagined1012({net,dem,base,supplement,parseEnv,helpers,districtClear,parked=[]}){
  const {localRoads,polygonGap108,segmentGap108,contains,buildingRing108,sampleDSM,collisionIndex}=helpers;
  const geom=[],own=[],areas=[],streams=[],props=[],rows=[],meta=[],counts={requested:motifs.length,accepted:0,keptPosition:0,shifted:0,rejected:{},frontage:0,wallPanels:0,nearAuthored:0,source:'V10.7 authored ordinary-lot and perimeter motifs; source-oriented art only'};
  const near=(b,pad=0)=>b[0]<center[0]+radius+pad&&b[2]>center[0]-radius-pad&&b[1]<center[1]+radius+pad&&b[3]>center[1]-radius-pad;
  const reject=k=>{counts.rejected[k]=(counts.rejected[k]||0)+1;return false};
  const mark=(list,b)=>{if(near(b.b,20))list.push(b)};
  for(const q of base.tiles.values())for(const b of q.buildings||[])mark(geom,b);
  for(const b of supplement?.all||[])mark(geom,b);
  for(const a of base.raw.areas||[])if(protect.test(a[1])){const b=buildingRing108(a[2],base.raw.scale,a[0]);if(b)mark(areas,b)}
  for(const a of base.raw.waterways||[]){const p=[];for(let i=0;i<a[2]?.length;i+=2)p.push([a[2][i]/base.raw.scale,a[2][i+1]/base.raw.scale]);if(p.length>1&&near(bounds(p),5))streams.push(p)}
  for(const a of base.raw.trees||[])props.push([a[1]/base.raw.scale,a[2]/base.raw.scale,1.2]);
  for(const a of base.raw.pois||[])if(Number.isFinite(a[3]+a[4]))props.push([a[3]/base.raw.scale,a[4]/base.raw.scale,3.5]);
  const offsets=[[0,0],[2.5,0],[-2.5,0],[0,2.5],[0,-2.5],[3.5,3.5],[-3.5,3.5],[3.5,-3.5],[-3.5,-3.5],[6,0],[-6,0],[0,6],[0,-6]];
  function clear(b,w,d,r,x,z,nearAuthored=false){
   const ring=b.p;
   if(ring.some(q=>dist(q[0]-center[0],q[1]-center[1])>radius))return reject('slice');
   // Keep the reviewed timber/house yard and the open approach intact.
   if(!nearAuthored&&b.b[0]<22&&b.b[2]>-18&&b.b[1]<31&&b.b[3]>-36)return reject('reviewed-yard');
   // Explicit adjacent V10.7 authored ordinary lots may approach the
   // retained landmark, but never its reviewed house, timber opening,
   // parking/porch or the existing local pedestrian access.
   if(nearAuthored){
    const overlap=(x0,z0,x1,z1)=>b.b[0]<x1&&b.b[2]>x0&&b.b[1]<z1&&b.b[3]>z0;
    if(overlap(1.35,-13.2,10.55,6.25)||overlap(-13,-22,1.35,7.4)||overlap(-2.45,-33,2.45,43))return reject('retained-house-yard-passage');
   }
   if(b.b[0]<9&&b.b[2]>-12&&b.b[1]<54&&b.b[3]>31)return reject('saung-open');
   if(geom.some(a=>polygonGap108(a,b,1.1))||own.some(a=>polygonGap108(a,b,1.3)))return reject('source-or-own');
   for(const e of localRoads(net,x,z,30)){
    const a=[e.ax,e.az],c=[e.bx,e.bz];if(contains(ring,...a)||contains(ring,...c)||ring.some((q,i)=>segmentGap108(a,c,q,ring[(i+1)%4])<=e.width*.5+1.7))return reject('road');
   }
   if(areas.some(a=>polygonGap108(a,b,2))||streams.some(p=>p.slice(0,-1).some((a,i)=>contains(ring,...a)||ring.some((q,j)=>segmentGap108(a,p[i+1],q,ring[(j+1)%4])<3))))return reject('open-land-water');
   if(props.some(([X,Z,R])=>X>=b.b[0]-R&&X<=b.b[2]+R&&Z>=b.b[1]-R&&Z<=b.b[3]+R))return reject('mapped-point');
   // Test the full footprint against pre-existing authored geometry, not
   // just midpoint. No decorative house may replace a landmark/collider.
   const m=Math.ceil(w/.65),n=Math.ceil(d/.65),rad=Math.hypot(w/m,d/n)*.5+.12;
   for(let i=0;i<m;i++)for(let j=0;j<n;j++){
    const A=((i+.5)/m-.5)*w,B=((j+.5)/n-.5)*d,X=x+Math.cos(r)*A+Math.sin(r)*B,Z=z-Math.sin(r)*A+Math.cos(r)*B;
    if(!districtClear(X,Z,rad)||parked.some(p=>dist(X-p.x,Z-p.z)<rad+(p.r||3)))return reject('authored-or-parked')
   }
   const heights=[...ring,[x,z]].map(q=>sampleDSM(dem,...q));if(heights.some(v=>!Number.isFinite(v))||Math.max(...heights)-Math.min(...heights)>1.5)return reject('grade');
   return true
  }
  for(const [i,m] of motifs.entries()){
   const [x0,z0,w0,d0,r,paint]=m; let accepted=false;
   for(const shrink of [1,.83])for(const [dx,dz] of offsets){
    if(accepted)break;
    const w=w0*shrink,d=d0*shrink,x=x0+dx,z=z0+dz,ring=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[Math.round((x+Math.cos(r)*w*a*.5+Math.sin(r)*d*b*.5)*10)/10,Math.round((z-Math.sin(r)*w*a*.5+Math.cos(r)*d*b*.5)*10)/10]);
    const b={id:ID+i,p:ring,b:bounds(ring),cx:x,cz:z};
    if(!clear(b,w,d,r,x,z))continue;
    // Height is an explicit aesthetic estimate (incl. roof), based on
    // the authored single-storey palette. No precise surveyed height.
    const h=43+(i%5)*2;
    rows.push([b.id,h,33,'house',ring.flat().map(v=>Math.round(v*10))]);meta.push({id:b.id,anchor:[x0,z0],center:[x,z],rotation:r,dimensions:[w,d],paint,shift:dist(dx,dz),scale:shrink,source:'V10.7 authored artistic lot (not mapped identity)'});own.push(b);accepted=true;counts.accepted++;if(dx===0&&dz===0)counts.keptPosition++;else counts.shifted++;
   }
  }

  // Recognizable close-in neighbors explicitly present in authored V10.7
  // world.js buildings(). A reviewed house/yard no longer masks the entire
  // 18m circle for these artist lots; exact solid and protected openings
  // still win and each candidate shifts at most 4m.
  const localNeighbors=[
   [6,7.76,4.36,7.2,-Math.PI/2,0xab6341],
   [8.7,21.85,7.12,9.6,-Math.PI/2,0xd69e89],
   [8.43,30.17,9.32,9.4,-Math.PI/2,0x689d94],
   [-14,8.3,9,8,Math.PI/2,0xedb453],
   [-9.9,28,10,9.3,Math.PI/2,0xd1c2b1],
   [11,48.8,11,9,Math.PI,0xa8cd84]
  ];
  for(const [i,[x0,z0,w0,d0,r,paint]] of localNeighbors.entries()){
   let ok=false;for(const scale of [1,.82])for(const [dx,dz] of [[0,0],[0,2],[0,-2],[2,0],[-2,0],[0,4],[0,-4],[4,0],[-4,0]]){
    if(ok)break;const w=w0*scale,d=d0*scale,x=x0+dx,z=z0+dz,ring=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[Math.round((x+Math.cos(r)*w*a*.5+Math.sin(r)*d*b*.5)*10)/10,Math.round((z-Math.sin(r)*w*a*.5+Math.cos(r)*d*b*.5)*10)/10]);
    const id=ID+2000+i,b={id,p:ring,b:bounds(ring),cx:x,cz:z};
    if(!clear(b,w,d,r,x,z,true))continue;
    rows.push([id,44+i%3*3,33,'house',ring.flat().map(v=>Math.round(v*10))]);meta.push({id,anchor:[x0,z0],center:[x,z],rotation:r,dimensions:[w,d],paint,shift:dist(dx,dz),scale,nearAnchor:true,source:'explicit adjacent authored V10.7 model motif, artistic not mapped identity'});own.push(b);counts.accepted++;counts.nearAuthored++;ok=true;
   }
  }
  // Second artistic pass: face the *actual* source road, rather than
  // blindly placing the old world coordinates far behind the road camera.
  // The open Rumah Hijau yard, mapped water/land and the planned loop east
  // of the feeder remain protected by clear() and deliberate seed omission.
  const fronts=[
   ['573343298',26,23],['573343298',40,19],['573343298',54,15],['573343298',68,10],['573343298',82,5],['573343298',96,0],
   ['573343613',-19,36],['573343613',-33,36],['573343613',-47,36],['573343613',-61,35],
   ['573373492',91,-57],['573373492',79,-74],['573373492',66,-92],['573373492',54,-109],
   ['573373492',142,18],['573373492',141,43],['573373492',138,71],['573373492',135,98],
   ['1287547671',183,131],['1287547671',200,134],['1287547671',220,135],['1287547671',243,139]
  ];
  function project(p,way){
   let q=null;for(const e of localRoads(net,...p,55)){if(String(e.way)!==way||e.flags&12||e.length<1.1)continue;
    const t=Math.max(0,Math.min(1,((p[0]-e.ax)*e.dx+(p[1]-e.az)*e.dz)/(e.length*e.length))),x=e.ax+t*e.dx,z=e.az+t*e.dz,D=dist(x-p[0],z-p[1]);if(!q||D<q.D)q={e,x,z,D}}
   return q&&q.D<24?q:null
  }
  const colors=[0xe4c4a2,0x97b6a1,0xadb9b8,0xe8d9b2,0xb69079,0xd3c2b0,0xbdc991,0xc38b71];
  function rowAt(q,i,side,w,d,extra,height,kind,paint){
   const e=q.e,u=e.dx/e.length,v=e.dz/e.length,r=Math.atan2(-v,u),off=e.width*.5+2.0+d*.5+extra;
   const x=q.x-v*side*off,z=q.z+u*side*off;
   const ring=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[Math.round((x+Math.cos(r)*w*a*.5+Math.sin(r)*d*b*.5)*10)/10,Math.round((z-Math.sin(r)*w*a*.5+Math.cos(r)*d*b*.5)*10)/10]);
   const id=ID+1000+i,b={id,p:ring,b:bounds(ring),cx:x,cz:z};
   if(!clear(b,w,d,r,x,z))return false;
   rows.push([id,height,33,kind,ring.flat().map(v=>Math.round(v*10))]);meta.push({id,center:[x,z],rotation:r,dimensions:[w,d],paint,way:String(e.way),roadPoint:[q.x,q.z],roadOffset:off,source:'artistic street-front interpretation aligned to existing OSM road, not a mapped building'});
   own.push(b);counts.accepted++;if(kind==='reimagined-wall')counts.wallPanels++;else counts.frontage++;return true
  }
  for(const [i,[way,X,Z]] of fronts.entries()){
   if(counts.frontage>=18)break;
   const q=project([X,Z],way);if(!q)continue;
   // At the feeder's southern approach keep its open side; V10.7's
   // enclosure motif is on only one side, not a fictional new suburb.
   const sides=i>=10&&i<=13?[(q.e.dz>0?-1:1)]:[i%2?1:-1,i%2?-1:1];
   let ok=false;for(const side of sides)for(const [w,d,extra] of [[6.8,6.2,.6],[5.3,5.6,.6],[5.3,5.6,2.7]]){
    if(ok)break;
    ok=rowAt(q,i,side,w,d,extra,45+i%5*2,'house',colors[i%colors.length]);
   }
  }
  // The V10.7 feeder-wall motif is a designed boundary, not an observed
  // exact wall coordinate. Render/collision use the same thin polygons.
  for(const [i,[X,Z]] of [[97,-49],[90,-61],[83,-73],[76,-85],[69,-97],[62,-109]].entries()){
   const q=project([X,Z],'573373492');if(!q)continue;
   const side=q.e.dz>0?-1:1; // place on positive-X side
   rowAt(q,100+i,side,7.6,.4,.15,18,'reimagined-wall',0xc9b59b)
  }
  const raw={format:'padurenan-environment-v1',scale:10,buildings:rows,areas:[],waterways:[],trees:[],pois:[],source:{type:'artistic-v107-local-lot',radius,center},stats:{illustrative:rows.length}};
  const parsed=parseEnv(raw),all=[],byId=new Map(meta.map(m=>[m.id,m]));
  for(const tile of parsed.tiles.values())for(const b of tile.buildings){b.illustrative=true;b.reimagined1012=true;b.reimaginedPaint1012=byId.get(b.id)?.paint;b.reimaginedNear1012=byId.get(b.id)?.nearAnchor===true;all.push(b)}
  if(all.length!==rows.length)throw Error('Reimagined lot parser changed row count');
  return {all,parsed,index:collisionIndex(parsed),counts,meta};
 }
 root.buildReimagined1012=buildReimagined1012;
 if(typeof module!=='undefined'&&module.exports)module.exports={buildReimagined1012,motifs,center,radius};
})(typeof globalThis!=='undefined'?globalThis:this);

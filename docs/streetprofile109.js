'use strict';
/* Street-view audit is dated visual evidence, not a complete surface survey.
 * Static profiles must already pass exact-way, coordinate and newest-image validation.
 * Runtime still gates them by the actual OSM way and a 60 m local radius.
 * No coordinate, width, topology, slope, physics or collision is changed. */
(function(root){
const R=60,S=new Set(['asphalt','concrete','interlock','dirt']),C=new Set(['dense','moderate','sparse']),V=new Set(['drain','soil','landscape']),F=new Set(['residential','commercial','industrial','open']);
let byWay=new Map(),count=0;
const good=v=>v==='confirmed'||(typeof v==='number'&&v>=.8&&v<=1);
function setStreetProfiles109(records){
 const next=new Map();count=0;
 for(const r of Array.isArray(records)?records:[]){
  if(!r||!/^\d+$/.test(String(r.way))||!Number.isFinite(r.x)||!Number.isFinite(r.z)||Math.hypot(r.x,r.z)>5000||!/^\d{4}-(0[1-9]|1[012])$/.test(r.date||'')||!good(r.confidence))continue;
  const p=Object.freeze({way:String(r.way),x:r.x,z:r.z,date:r.date,surface:S.has(r.surface)?r.surface:null,canopy:C.has(r.canopy)?r.canopy:null,verge:V.has(r.verge)?r.verge:null,facade:F.has(r.facade)?r.facade:null,confidence:r.confidence});
  if(!p.surface&&!p.canopy&&!p.verge&&!p.facade)continue;
  if(!next.has(p.way))next.set(p.way,[]);next.get(p.way).push(p);count++;
 }
 byWay=next;return count;
}
function streetProfile109At(e,x,z,margin=0){
 const a=byWay.get(String(e?.way));if(!a||![x,z,margin].every(Number.isFinite)||margin<0||margin>R)return null;
 let found=null,best=R-margin;
 for(const p of a){const d=Math.hypot(x-p.x,z-p.z);if(d<=best&&(!found||d<best||p.date>found.date)){found=p;best=d}}
 return found;
}
function streetProfile109Polygon(e,poly){
 const a=byWay.get(String(e?.way));if(!a||!Array.isArray(poly)||poly.length<3||(e.flags&12))return null;
 let best=Infinity,found=null;
 for(const p of a){
  if(!p.surface)continue;
  let d=0;for(const v of poly){if(!v||!Number.isFinite(v[0]+v[2])){d=Infinity;break}d=Math.max(d,Math.hypot(v[0]-p.x,v[2]-p.z))}
  // Circle is convex; all points of the existing clipped polygon are within R.
  if(d<=R&&(d<best||(d===best&&p.date>found?.date))){best=d;found=p}
 }
 return found;
}
const paints={asphalt:{color:0x535c5d,kind:1,enhancedKind:18},concrete:{color:0xb5aea0,kind:1,enhancedKind:1},interlock:{color:0xa89a8a,kind:3,enhancedKind:3},dirt:{color:0x88674b,kind:0,enhancedKind:17}};
function streetProfile109Paint(p,base){
 if(!p?.surface||!paints[p.surface]||base?.localDirt)return base;
 return {...base,...paints[p.surface],streetProfile:p.surface};
}
const api={setStreetProfiles109,streetProfile109At,streetProfile109Polygon,streetProfile109Paint,streetProfileCount109:()=>count};
setStreetProfiles109(root.STREET_PROFILE109_DATA);
Object.assign(root,api);
if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof globalThis!=='undefined'?globalThis:this);

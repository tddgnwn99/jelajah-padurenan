'use strict';
/* V10.12 Reimagined neighbourhood: art-directed illustrative facade treatment
 * on the existing, geographically sourced opaque footprints. The parcel widths,
 * road topology, terrain, building caps, geometry/collision IDs, authored landmark
 * meshes and source-tagged wall paint are NOT modified.
 *
 * Architectural details are designed from the project's own V10.7 visual
 * grammar (tile plinth, shaded porch fascia, painted plaster, timber/metal
 * doors, narrow ventilation blocks, subdivided residential lots). They are
 * NOT surveyed or copied from external road imagery. Gate/awning appearances
 * are painted shallow facade panels rather than obstacles on public roads.
 */
(function(root){
 const RADIUS=245, MAX_PANEL=52;
 const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
 const hsvSeed=(id,k=0)=>{let v=Math.imul((id^Math.imul(k+1,7907))>>>0,2654435761);v^=v>>>16;return (v>>>0)/4294967295};
 const choose=(a,id,k)=>a[Math.min(a.length-1,Math.floor(hsvSeed(id,k)*a.length))];
 const kits=[
  {wall:0xaab7a3,frame:0xd6c9ab,door:0x486f58,glass:0x354c4b,metal:0x657a65,tile:0x8b7564,accent:0xf0cda7,awning:0xa2543b},
  {wall:0xcbb8a0,frame:0xe7d7ba,door:0x745842,glass:0x35494c,metal:0x7b7770,tile:0x8c7766,accent:0xabc1aa,awning:0x547364},
  {wall:0x91b8b5,frame:0xc8d5bd,door:0x4e6870,glass:0x354c57,metal:0x5f7982,tile:0x7e7e70,accent:0xe4c68c,awning:0xb18556},
  {wall:0xb6ac93,frame:0xece0c3,door:0x816b51,glass:0x3f5052,metal:0x74745c,tile:0x9b745a,accent:0xa6b4a1,awning:0x635f45},
  {wall:0xbc9c86,frame:0xe2c9ab,door:0x705349,glass:0x35464a,metal:0x657273,tile:0x8a7f73,accent:0xc4c7ad,awning:0x92604b}
 ];
 function isEligible1012(b){
  return !!b&&Number.isFinite(b.cx+b.cz)&&Math.hypot(b.cx-90,b.cz-42)<=RADIUS&&Array.isArray(b.p)&&b.p.length>=3&&!(b.flags&8)&&(!(b.flags&32)&&!b.illustrative||b.reimagined1012===true)&&b.h>=2.1&&b.h<=13;
 }
 function decorateWall(o){
  const {b,front,wallBase,top,L,panel,available,color}=o;
  if(!isEligible1012(b)||![wallBase,top,L].every(Number.isFinite)||L<2.15||top-wallBase<1.85||typeof panel!=='function'||typeof available!=='function'||typeof color!=='function')return false;
  // Existing authored landmark meshes (where identified by caller) retain
  // absolute art ownership. Other institutions/worship keep existing tagged
  // treatment and source-name signs rather than invented signage.
  const typ=o.sourceKind||'house';
  if(o.preserveAuthored||typ==='worship'||typ==='institution'||!['house','shop','shed'].includes(typ))return false;
  const eco=['eco','low','super','hemat'].includes(String(o.detailLevel||'').toLowerCase()),dist=Number(o.cameraDistance)||0;
  const high=front&&(!eco||dist<24),cap=high?MAX_PANEL:front?38:18;
  // Entire replacement is emitted transactionally after budget check. Do not
  // leave incomplete panels if a busy tile consumes the remaining budget.
  const items=[];
  const p=(l,r,lo,hi,c,shade=1)=>{
   l=clamp(l,.025,L-.025);r=clamp(r,.025,L-.025);
   lo=clamp(lo,wallBase+.015,top-.02);hi=clamp(hi,wallBase+.015,top-.02);
   if(r-l>.008&&hi-lo>.008&&items.length<cap)items.push([l,r,lo,hi,c,shade]);
  };
  const H=top-wallBase,plinthHi=wallBase+clamp(H*.12,.25,.39),facadeLo=plinthHi+.045;
  const fasciaLo=top-clamp(H*.095,.14,.32),ventHi=Math.min(fasciaLo-.055,wallBase+2.66);
  const ventLo=ventHi-clamp(H*.075,.145,.26),openingHi=Math.min(wallBase+2.14,ventLo-.12);
  const kitsel=choose(kits,b.id,0),base=o.sourceWallColor==null?kitsel.wall:o.sourceWallColor;
  const trim=kitsel.frame;
  // Continuous base tiling with alternating grout-colour sections, separated
  // spatially from the openings; facade paint remains inside original walls.
  // One small tone strip plus terminal sill translates the V10.7 material style.
  p(.025,L-.025,wallBase+.015,plinthHi-.06,kitsel.tile,.91);
  p(.025,L-.025,plinthHi-.06,plinthHi,trim,.76);
  p(.025,L-.025,fasciaLo,top-.02,kitsel.awning,.82);
  // Find a low horizontal shade fascia under the head band without planar overlap.
  if(fasciaLo-.085>ventHi)p(.025,L-.025,fasciaLo-.085,fasciaLo,kitsel.awning,.54);
  if(openingHi-facadeLo<.8||ventLo-openingHi<.06)return false;
  const makeFrame=(l,r,lo,hi,type,seed)=>{
   const W=r-l,h=hi-lo,br=clamp(W*.075,.055,.13),bt=clamp(h*.065,.05,.12);
   if(W<.35||h<.25||items.length+5>cap)return;
   const detailed=high&&items.length+13<=cap;
   // Four nonoverlapping border edges. Interior split into independent panes or
   // timber leaves with a clear reveal, not texture/mesh layering and z-fight.
   p(l,l+br,lo,hi,trim,.8);p(r-br,r,lo,hi,trim,1.05);
   p(l+br,r-br,lo,lo+bt,trim,.72);p(l+br,r-br,hi-bt,hi,trim,1.05);
   const A=l+br,B=r-br,Y=lo+bt,Z=hi-bt;
   if(type==='window'){
    const n=detailed&&W>1.25?3:items.length+3<=cap?2:1,gap=.045,ww=(B-A-gap*(n-1))/n;
    if(ww<.1){p(A,B,Y,Z,kitsel.glass);return}
    for(let k=0;k<n;k++){const a=A+k*(ww+gap),b0=a+ww;
     // Lower warm reflection/upper cool glass, separate geometry.
     const split=Y+(Z-Y)*.7;
     if(detailed){p(a,b0,Y,split,kitsel.glass,.88);p(a,b0,split,Z,kitsel.glass,1.18)}
     else p(a,b0,Y,Z,kitsel.glass,.98);
     if(k<n-1)p(b0,b0+gap,Y,Z,kitsel.metal,.95);
    }
   }else{
    const n=type==='garage'&&detailed?4:type==='double'&&items.length+5<=cap?2:1,gap=.047,w=(B-A-gap*(n-1))/n;
    if(w<.10){p(A,B,Y,Z,kitsel.door);return}
    for(let k=0;k<n;k++){
     const a=A+k*(w+gap),b0=a+w;
     const fill=type==='garage'?kitsel.metal:kitsel.door,cross=Y+(Z-Y)*(type==='garage'?.83:.65);if(items.length+(n-k)*3-1<=cap){p(a,b0,Y,cross,fill,.84+(k%2)*.08);p(a,b0,cross,Z,fill,1.03)}else p(a,b0,Y,Z,fill,.94);
     if(k<n-1)p(b0,b0+gap,Y,Z,kitsel.door,.59);
    }
   }
  };
  // Ground facade segments correspond to the real footprint width but use a
  // plausible attached-house visual rhythm only. No claim about actual lots.
  const n=front?clamp(Math.round(L/4.6),1,high?3:2):1;
  const step=L/n,openingFloor=facadeLo,accentLo=openingHi+.04;
  for(let i=0;i<n;i++){
   const a=i*step,b0=(i+1)*step,unit=step,seed=hsvSeed(b.id,17+i+(o.faceIndex||0)*7);
   if(items.length>=cap-8)break;
   const pier=clamp(unit*.09,.11,.26),left=a+pier,right=b0-pier;
   // Segment side reveals avoid complete blank warehouse-like planes.
   p(a+.03,a+pier*.65,facadeLo,ventHi,base,.94);
   p(a+pier*.65,left,facadeLo,ventHi,trim,.75);
   p(right,b0-.03,facadeLo,ventHi,base,1.04);
   const w=right-left;
   if(front){
    const shop=typ==='shop'||typ==='shed',doorW=shop?Math.min(w*.68,2.8):Math.min(w*.36,1.35),doorLeft=seed<.5?left+.04:right-doorW-.04;
    let dl=shop?left+.04:doorLeft,dr=Math.min(right-.04,dl+doorW);
    if(dr-dl>.55)makeFrame(dl,dr,openingFloor,openingHi,shop?'garage':doorW>1.03?'double':'door',seed);
    const wl=shop?dr+.12:seed<.5?dr+.12:left+.04,wr=shop?right-.045:seed<.5?right-.04:dl-.12;
    const wy=openingFloor+Math.min(.48,(openingHi-openingFloor)*.25);
    if(wr-wl>.62){makeFrame(wl,wr,wy,openingHi-.055,'window',seed);p(wl-.025,wr+.025,wy-.085,wy-.025,trim,.72)}
    // Porches: a dark shade-reveal and tile awning face, no protruding collider.
    if(ventLo-accentLo>.10){
     const AL=left,AR=right,mid=accentLo+(ventLo-accentLo)*.42;
     p(AL,AR,accentLo,mid,kitsel.awning,.57);
     p(AL,AR,mid,ventLo,kitsel.awning,1.08);
    }
   }else{
    const ww=Math.min(w*.62,1.45),cx=(left+right)*.5;
    makeFrame(cx-ww*.5,cx+ww*.5,openingFloor+.40,openingHi-.06,'window',seed);
   }
   // Perforated tropical ventilation blocks. Their black/cream rhythm reads as
   // depth, and only tagged commercial footprints get garage/shop treatment.
   if(front&&high&&ventHi-ventLo>.12&&items.length<cap-7){
    const vw=Math.min(.28,unit*.085),gap=.07,cx=(left+right)*.5,bn=3,total=vw*bn+gap*(bn-1);
    for(let k=0;k<bn;k++){const vl=cx-total*.5+k*(vw+gap);p(vl,vl+vw,ventLo+.012,ventHi-.012,kitsel.glass,.72)}
   }
  }
  const cost=items.length*6;if(items.length<8||!available(cost))return false;
  for(const [l,r,lo,hi,c,shade] of items)panel(l,r,lo,hi,color(c,shade));
  return true;
 }
 root.ReimaginedArchitecture1012=Object.freeze({radius:RADIUS,isEligible1012,decorateWall,attribution:'V10.7-inspired illustrative facade on mapped opaque footprint; est. architectural details, not observed actual building colour or lot subdivision'});
})(typeof window!=='undefined'?window:globalThis);

'use strict';
const fs=require('fs'),path=require('path'),zlib=require('zlib'),assert=require('assert/strict');
require('../docs/reimagined1012-architecture.js');
const A=global.ReimaginedArchitecture1012;
const src=path.join(__dirname,'../docs/data108');
let buildings=0,walls=0,eligible=0,vertices=0,overlaps=[],max=0,byPack={},examples={};const counted=new Set();
for(const filename of ['environment','supplement-ml','supplement-full1011','supplement-kt-guard1011']){
 const raw=JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(src,filename+'.json.gz'))));let cc=0;
 for(const [id,h,flags,kind,flat] of raw.buildings){
  const p=[];for(let i=0;i<flat.length;i+=2)p.push([flat[i]/raw.scale,flat[i+1]/raw.scale]);
  let sum=0,x=0,z=0;for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length],cross=a[0]*b[1]-a[1]*b[0];sum+=cross;x+=(a[0]+b[0])*cross;z+=(a[1]+b[1])*cross}
  if(Math.abs(sum)<1e-8)continue;
  const b={id,h:h/10,flags,kind,p,cx:x/(3*sum),cz:z/(3*sum)};
  if(!A.isEligible1012(b))continue;
  buildings++;cc++;
  for(let i=0;i<p.length;i++){
   const [a,c]=[p[i],p[(i+1)%p.length]],L=Math.hypot(c[0]-a[0],c[1]-a[1]);if(L<2.15)continue;walls++;
   for(const detailLevel of ['eco','balanced']){
    for(const front of [true,false]){
     const pp=[];const top=b.h-.55,wallBase=0;
     const yes=A.decorateWall({b,wallBase,top,L,front,detailLevel,cameraDistance:30,faceIndex:i,sourceKind:'house',color:(c,s)=>({c,s}),available:n=>n<=312,panel:(l,r,lo,hi,c)=>pp.push({l,r,lo,hi,c})});
     if(!yes){assert.equal(pp.length,0);continue}eligible++;counted.add(id);vertices+=pp.length*6;max=Math.max(pp.length*6,max);
     assert(pp.length>=8&&pp.length<=52);assert(pp.every(q=>q.l>=0&&q.r<=L&&q.lo>=wallBase&&q.hi<=top));
     for(let k=0;k<pp.length;k++)for(let j=k+1;j<pp.length;j++){const u=pp[k],v=pp[j];if(Math.min(u.r,v.r)-Math.max(u.l,v.l)>.001&&Math.min(u.hi,v.hi)-Math.max(u.lo,v.lo)>.001){overlaps.push({filename,id,i,L,front,detailLevel,k,j,u,v});}}
     if(!examples[detailLevel+'_'+front])examples[detailLevel+'_'+front]={id,L,panels:pp.length};
    }
   }
  }
 }
 byPack[filename]=cc;
}
console.log(JSON.stringify({buildings,byPack,uniqueDecorated:counted.size,walls,eligibleWallsAcrossTestMatrix:eligible,verticesAcrossTestMatrix:vertices,max,overlaps:overlaps.length,firstOverlap:overlaps[0],examples},null,2));
assert.equal(overlaps.length,0);
const b={id:2,h:3,flags:8,p:[[0,0],[2,0],[2,2],[0,2]],cx:1,cz:1};
assert.equal(A.isEligible1012(b),false);b.flags=0;
let emitted=0;assert.equal(A.decorateWall({b,L:4,wallBase:0,top:3,front:true,color:x=>x,available:()=>false,panel:()=>emitted++}),false);assert.equal(emitted,0);

'use strict';
// One ordered index buffer per tile. All three levels share vertex data.
// Keep both faces of narrow strips, posts and cables with a long edge.
function sortFaces106(p,ix,scale){
 const bin=new Uint8Array(ix.length/3),next=[0,0,0],s=scale*scale;
 for(let i=0;i<ix.length;i+=3){
  const a=ix[i]*3,b=ix[i+1]*3,c=ix[i+2]*3;
  const x=p[a]-p[b],y=p[a+1]-p[b+1],z=p[a+2]-p[b+2];
  const u=p[a]-p[c],v=p[a+1]-p[c+1],w=p[a+2]-p[c+2];
  const edge=Math.max(x*x+y*y+z*z,u*u+v*v+w*w,(x-u)**2+(y-v)**2+(z-w)**2)*s;
  const area=((x*v-y*u)**2+(y*w-z*v)**2+(z*u-x*w)**2)*s*s;
  let level=edge>2.25||area>.0144?0:edge>.24||area>.00028?1:2;
  bin[i/3]=level;next[level]+=3
 }
 const counts=[next[0],next[0]+next[1],ix.length];
 const out=new ix.constructor(ix.length);
 next[2]=counts[1];next[1]=counts[0];next[0]=0;
 for(let i=0;i<ix.length;i+=3){
  const k=bin[i/3],j=next[k];out[j]=ix[i];out[j+1]=ix[i+1];out[j+2]=ix[i+2];next[k]+=3
 }
 return {out,counts}
}
if(typeof WorkerGlobalScope!=='undefined'&&self instanceof WorkerGlobalScope){
 self.onmessage=({data})=>{
  const {out,counts}=sortFaces106(...data);
  self.postMessage({out,counts},[out.buffer])
 }
}

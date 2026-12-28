'use strict';
// Exact triangle partition only: no geometry decimation, no altered positions,
// polygons, source IDs, terrain, save data, or collision. A dense 256 m source
// mesh can be submitted wholly when a small corner is visible. Opportunistically
// split opaque batches by 128 m centroid bins for normal frustum culling.
(function(root){
 function splitSourceMesh1012(T,parent,mesh){
  const g=mesh?.geometry,p=g?.getAttribute('position');
  if(!p||g.index||p.count<9000||p.count%3||mesh.material?.transparent===true||mesh.name?.indexOf('osm-environment:')!==0)return 0;
  const attrs=Object.entries(g.attributes),bins=new Map(),SIZE=128;
  if(attrs.some(([,a])=>a.isInterleavedBufferAttribute||a.count!==p.count||typeof a.array?.constructor!=='function'))return 0;
  for(let i=0;i<p.count;i+=3){
   const x=(p.getX(i)+p.getX(i+1)+p.getX(i+2))/3,z=(p.getZ(i)+p.getZ(i+1)+p.getZ(i+2))/3,k=Math.floor(x/SIZE)+':'+Math.floor(z/SIZE);
   if(!Number.isFinite(x+z))return 0;
   if(!bins.has(k))bins.set(k,[]);bins.get(k).push(i)
  }
  if(bins.size<2||bins.size>12)return 0;
  // Do not multiply calls for trivial edge fragments. Coalesce them into
  // the nearest populated bin; exact triangle coordinates remain unchanged.
  const large=[...bins].filter(([,a])=>a.length*3>=1200);if(large.length<2)return 0;
  for(const [key,rows] of [...bins])if(rows.length*3<1200){const [x,z]=key.split(':').map(Number);const nearest=large.slice().sort((a,b)=>{const d=k=>{const [u,v]=k.split(':').map(Number);return Math.hypot(u-x,v-z)};return d(a[0])-d(b[0])})[0];nearest[1].push(...rows);bins.delete(key)}
  if(bins.size<2)return 0;
  const out=[];
  try{
   for(const [key,rows] of bins){
    const q=new T.BufferGeometry();
    for(const [name,a] of attrs){const A=a.array.constructor,d=new A(rows.length*3*a.itemSize),n=a.itemSize*3;let off=0;for(const i of rows){d.set(a.array.subarray(i*a.itemSize,i*a.itemSize+n),off);off+=n}q.setAttribute(name,new T.BufferAttribute(d,a.itemSize,a.normalized))}
    q.computeBoundingBox();q.computeBoundingSphere();const m=new T.Mesh(q,mesh.material);m.name=mesh.name+':sub:'+key;m.frustumCulled=true;m.renderOrder=mesh.renderOrder;m.userData={...mesh.userData,sourceCulling1012:true};m.castShadow=mesh.castShadow;m.receiveShadow=mesh.receiveShadow;out.push(m)
   }
   if(out.reduce((n,m)=>n+m.geometry.getAttribute('position').count,0)!==p.count)throw Error('exact triangle count mismatch');
  }catch(e){for(const m of out)m.geometry.dispose();return 0}
  parent.remove(mesh);g.dispose();for(const m of out)parent.add(m);return out.length
 }
 root.splitSourceMesh1012=splitSourceMesh1012;
 if(typeof module!=='undefined'&&module.exports)module.exports={splitSourceMesh1012};
})(typeof globalThis!=='undefined'?globalThis:this);

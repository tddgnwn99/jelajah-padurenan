'use strict';
/* V10.8 Road Lab: reuse project-owned Stylo GLB (existing V10.7 asset).
 * The original indexed mesh, normals, vertex tint and articulated joint IDs
 * remain intact. No external GLTF loader or substitute geometry. */
(function(root){
  function parseStylo108(T, data, options={}) {
    if (!(data instanceof ArrayBuffer)) throw new Error('Stylo GLB: ArrayBuffer diperlukan');
    const dv=new DataView(data), u=i=>dv.getUint32(i,true);
    if (data.byteLength<28 || u(0)!==0x46546c67 || u(4)!==2 || u(8)!==data.byteLength || u(16)!==0x4e4f534a) throw new Error('Stylo GLB: header tidak valid');
    const n=u(12), binHeader=20+n;
    if (binHeader+8>data.byteLength || u(binHeader+4)!==0x004e4942 || binHeader+8+u(binHeader)>data.byteLength) throw new Error('Stylo GLB: BIN tidak valid');
    const j=JSON.parse(new TextDecoder().decode(new Uint8Array(data,20,n))), start=binHeader+8, binSize=u(binHeader);
    const lods=j.meshes.filter(m=>Number.isInteger(m.extras?.lod)).sort((a,b)=>a.extras.lod-b.extras.lod);
    if(!lods.length) throw new Error('Stylo GLB: LOD hilang');
    const target=Number.isInteger(options.lod)?options.lod:2;
    const m=lods.reduce((a,b)=>Math.abs(b.extras.lod-target)<Math.abs(a.extras.lod-target)?b:a);
    const p=m.primitives[0], a=p.attributes;
    function read(i,Type,k,componentType) {
      const ac=j.accessors[i], bv=ac&&j.bufferViews[ac.bufferView];
      if (!ac || !bv || bv.buffer!==0 || ac.componentType!==componentType || ac.type!==(['SCALAR','VEC2','VEC3','VEC4'][k-1]) || ac.sparse || bv.byteStride && bv.byteStride!==k*Type.BYTES_PER_ELEMENT) throw new Error('Stylo GLB: accessor tidak didukung');
      const rel=(bv.byteOffset||0)+(ac.byteOffset||0), length=ac.count*k, bytes=length*Type.BYTES_PER_ELEMENT;
      if (rel<0 || rel+bytes>binSize || (ac.byteOffset||0)+bytes>bv.byteLength || (start+rel)%Type.BYTES_PER_ELEMENT) throw new Error('Stylo GLB: accessor melewati BIN');
      return new Type(data,start+rel,length);
    }
    const xyz=read(a.POSITION,Float32Array,3,5126), normals=read(a.NORMAL,Float32Array,3,5126), tint=read(a.COLOR_0,Uint8Array,4,5121), style=read(a._STYLE,Uint8Array,4,5121);
    const indices=read(p.indices,Uint16Array,1,5123), count=xyz.length/3;
    if(normals.length!==xyz.length || tint.length!==count*4 || style.length!==tint.length || indices.length%3) throw new Error('Stylo GLB: ukuran mesh tidak konsisten');
    const rgb=new Float32Array(count*3);
    // Existing bikeVS8 uses cream paint (0xf3e2c6) and shade8.r/.953.
    // THREE.MeshStandardMaterial takes linear-space vertex colors; convert
    // the original sRGB cream to linear and keep the same tint modulation.
    const cream=new T.Color(options.paint??0xf3e2c6);
    for(let i=0;i<count;i++) {
      if (style[i*4]===1) {
        const scale=(tint[i*4]/255)/Math.pow(.953,2.2);
        rgb.set([cream.r*scale,cream.g*scale,cream.b*scale], i*3);
      } else {
        rgb.set([tint[i*4]/255,tint[i*4+1]/255,tint[i*4+2]/255], i*3);
      }
    }
    const jointIndices=Array.from({length:5},()=>[]);
    for(let i=0;i<indices.length;i+=3) {
      const u=indices[i],v=indices[i+1],w=indices[i+2];
      if(u>=count||v>=count||w>=count) throw new Error('Stylo GLB: indeks di luar mesh');
      const joint=style[u*4+1];
      if(joint>4||style[v*4+1]!==joint||style[w*4+1]!==joint) throw new Error('Stylo GLB: segitiga sendi tidak didukung');
      jointIndices[joint].push(u,v,w);
    }
    const attrs={position:new T.BufferAttribute(xyz,3),normal:new T.BufferAttribute(normals,3),color:new T.BufferAttribute(rgb,3)};
    const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.58,metalness:.08});
    const bike=new T.Group(); bike.name='Stylo 160 krem (model proyek V10.7)';
    const joints=jointIndices.map((list,id)=>{
      const node=new T.Group(); node.name=['body','fork','front wheel','rear wheel','stand'][id];
      node.matrixAutoUpdate=false;
      if(list.length){
        const geo=new T.BufferGeometry();
        for(const [name,attribute] of Object.entries(attrs)) geo.setAttribute(name,attribute);
        geo.setIndex(new T.BufferAttribute(Uint16Array.from(list),1));
        geo.computeBoundingBox(); geo.computeBoundingSphere();
        const mesh=new T.Mesh(geo,material); node.add(mesh);
      }
      bike.add(node); return node;
    });
    const M=T.Matrix4;
    function pivot(x,y,z,rot){return new M().makeTranslation(x,y,z).multiply(rot).multiply(new M().makeTranslation(-x,-y,-z));}
    const forkAxis=new T.Vector3(0,.932,.362).normalize();
    // The exact pivot coordinates come from V10.7 rig8(). Positive travel
    // is metres moved forward along the model's original -Z direction.
    bike.userData.setPose=({steer=0,travel=0}={})=>{
      const fork=pivot(0,.995,-.35,new M().makeRotationAxis(forkAxis,-Math.max(-1,Math.min(1,steer))*.445));
      const spin=(z,r)=>pivot(0,r,z,new M().makeRotationX(-travel/r));
      const matrices=[new M(),fork,fork.clone().multiply(spin(-.6375,.2514)),spin(.6375,.2564),pivot(-.14,.205,.104,new M().makeRotationX(-1.04))];
      for(let i=0;i<joints.length;i++){joints[i].matrix.copy(matrices[i]);joints[i].matrixWorldNeedsUpdate=true;}
    };
    bike.userData.setPose();
    bike.userData.stylo108={source:'stylo8.glb.gz',lod:m.extras.lod,vertices:count,triangles:indices.length/3};
    return bike;
  }
  async function loadStylo108(T,options={}) {
    try {
      const response=await fetch('stylo8.glb.gz?v=8');
      if(!response.ok) throw new Error('HTTP '+response.status);
      let buffer=await response.arrayBuffer();
      if (new Uint8Array(buffer)[0]===31 && new Uint8Array(buffer)[1]===139) {
        if(typeof DecompressionStream!=='function') throw new Error('browser tidak mendukung dekompresi gzip');
        buffer=await new Response(new Blob([buffer]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
      }
      return parseStylo108(T,buffer,options);
    } catch(e) { throw new Error('Model Stylo asli tidak dapat dimuat: '+String(e?.message||e)); }
  }
  const api={loadStylo108,parseStylo108};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  root.loadStylo108=loadStylo108;
})(typeof globalThis!=='undefined'?globalThis:this);

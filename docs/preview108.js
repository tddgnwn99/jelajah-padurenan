'use strict';
/* OSM candidate data preview. Only topology + approximate widths. No terrain surveyed.
 * Movement is center-line constrained to the verifiable node graph. No crossing between
 * independent OSM layers or visually-close endpoints; flagged edges never traversable. */
(function(root){
const SIZE=256,TAU=2*Math.PI,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t;
const len=(x,z)=>Math.hypot(x,z),wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const key=(x,z)=>x+':'+z,forward=e=>(e.flags&2)===0,backward=e=>(e.flags&1)===0,usable=e=>(e.flags&12)===0;
function projectTo(e,x,z){const d=e.length;const t=clamp(((x-e.ax)*e.dx+(z-e.az)*e.dz)/(d*d),0,1); const px=e.ax+e.dx*t,pz=e.az+e.dz*t; return {e,t,x:px,z:pz,d:len(x-px,z-pz)}}
function clip(e,x0,z0,x1,z1){let a=0,b=1; for(const [p,q] of [[-e.dx,e.ax-x0],[e.dx,x1-e.ax],[-e.dz,e.az-z0],[e.dz,z1-e.az]]){if(Math.abs(p)<1e-12){if(q<0)return null;}else{const r=q/p;if(p<0)a=Math.max(a,r);else b=Math.min(b,r);if(a>=b)return null;}} return [a,b]}
function parse(raw){
 if(raw.format!=='padurenan-road-network-v1'||raw.radius!==5000||!Number.isFinite(raw.scale)||raw.scale<=0||!Array.isArray(raw.nodes)||!Array.isArray(raw.edges))throw Error('Format data jaringan tidak sesuai');
 const nodes=raw.nodes.map(p=>({x:p[0]/raw.scale,z:p[1]/raw.scale,out:[]}));
 const tiles=new Map(),edges=[];
 for(const data of raw.edges){
  const [a,b,w,kind,flags,way]=data,n=nodes[a],m=nodes[b];
  if(!n||!m||![n.x,n.z,m.x,m.z,w].every(Number.isFinite))throw Error('Segmen tidak valid');
  const dx=m.x-n.x,dz=m.z-n.z,d=len(dx,dz);
  if(d<.02)continue;
  if(len(n.x,n.z)>raw.radius+.2||len(m.x,m.z)>raw.radius+.2)throw Error('Segmen di luar batas radius');
  const e={id:edges.length,a,b,ax:n.x,az:n.z,dx,dz,length:d,width:clamp(w/10,.75,35),kind:raw.kinds[kind]||'unknown',flags:flags|0,way:String(way)};
  edges.push(e);
  if(usable(e)){if(forward(e))n.out.push({e,dir:1});if(backward(e))m.out.push({e,dir:-1});}
  // Each tile contains the actual portion intersecting its bounds, not a duplicate full edge.
  for(let tx=Math.floor(Math.min(n.x,m.x)/SIZE);tx<=Math.floor(Math.max(n.x,m.x)/SIZE);tx++)for(let tz=Math.floor(Math.min(n.z,m.z)/SIZE);tz<=Math.floor(Math.max(n.z,m.z)/SIZE);tz++){
   if(!clip(e,tx*SIZE,tz*SIZE,(tx+1)*SIZE,(tz+1)*SIZE))continue;
   const k=key(tx,tz);if(!tiles.has(k))tiles.set(k,[]);tiles.get(k).push(e);
  }
 }
 if(!edges.some(usable))throw Error('Tidak ada segmen publik yang dapat dijelajahi.');
 return {raw,nodes,tiles,edges};
}
function nearest(g,x,z,wayIds=null){
 let best=null;
 const test=e=>{if(!usable(e)||wayIds&&!wayIds.has(e.way))return;const p=projectTo(e,x,z);if(!best||p.d<best.d)best=p};
 if(wayIds){g.edges.forEach(test);return best}
 const cx=Math.floor(x/SIZE),cz=Math.floor(z/SIZE);
 for(let r=0;r<=4;r++){for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++){if(r&&Math.abs(i)!==r&&Math.abs(j)!==r)continue;(g.tiles.get(key(cx+i,cz+j))||[]).forEach(test)}if(best&&best.d<(r*SIZE))return best}
 if(!best)g.edges.forEach(test);return best;
}
function spawn(p){if(!p||!usable(p.e))return null;return {e:p.e,t:p.t,dir:forward(p.e)?1:-1,stopped:false}}
function direction(e,dir){return Math.atan2(e.dx*dir,-e.dz*dir)}
function position(s){return {x:s.e.ax+s.e.dx*s.t,z:s.e.az+s.e.dz*s.t,yaw:direction(s.e,s.dir)}}
// At a node choose legal outgoing edge; exact topology avoids jumping over crossings.
// L/R biases direction at the next junction; road dead end stops at its endpoint.
function choose(g,s,steer){
 const n=g.nodes[s.dir>0?s.e.b:s.e.a];let opts=n.out.filter(v=>v.e!==s.e);
 if(!opts.length)return null;
 const from=direction(s.e,s.dir),target=clamp(steer,-1,1)*Math.PI*.46;
 let best=null,bestScore=Infinity;
 for(const v of opts){
  const turn=wrap(direction(v.e,v.dir)-from),score=Math.abs(wrap(turn-target));
  if(score<bestScore){best=v;bestScore=score}
 }
 return best;
}
function advance(g,s,dist,steer=0){
 s.stopped=false;
 if(!(dist>0))return s;
 for(let guard=0;guard<48&&dist>1e-5;guard++){
  const remaining=(s.dir>0?1-s.t:s.t)*s.e.length;
  if(dist<remaining-1e-5){s.t=clamp(s.t+s.dir*dist/s.e.length,0,1);return s}
  dist-=Math.max(0,remaining);s.t=s.dir>0?1:0;
  const next=choose(g,s,steer);if(!next){s.stopped=true;return s}
  s.e=next.e;s.dir=next.dir;s.t=s.dir>0?0:1;
 }
 return s;
}
function flip(s){if(s.dir>0&&!backward(s.e)||s.dir<0&&!forward(s.e))return false;s.dir*=-1;s.stopped=false;return true}
// Same V10.7 approximate grade/lateral profiles, ONLY inside the already documented
// Vida / Tirta Utama patch, blended continuously into filtered Copernicus DSM.
const grades=[[-174,.25],[-155,.85],[-143,2.7],[-134,3.81],[-100,2.24],[-86,.74],[-78,.39]];
const relief=[[-489,.45],[-479,.45],[-431,.32],[-412,.27],[-348,0],[-221,0],[-174,.28]];
function piece(v,arr){for(let i=1;i<arr.length;i++){if(v<=arr[i][0])return mix(arr[i-1][1],arr[i][1],clamp((v-arr[i-1][0])/(arr[i][0]-arr[i-1][0]),0,1))}return arr[arr.length-1][1]}
let dem=null,vidaOffset=0;
function sampleDSM(x,z){
 if(!dem)return null;
 const angle=Math.PI/12,S=Math.sin(angle),C=Math.cos(angle);
 const lat=-6.3252614+(-S*x-C*z)/110580,lon=106.9882698+(C*x-S*z)/110650;
 const gx=(lon-dem.lon0)/dem.lonStep,gy=(lat-dem.lat0)/dem.latStep,i=Math.floor(gx),j=Math.floor(gy);
 if(i<0||j<0||i>=dem.width-1||j>=dem.height-1)return null;
 const w=dem.width,a=gx-i,b=gy-j,v=dem.values;
 return ((v[j*w+i]*(1-a)+v[j*w+i+1]*a)*(1-b)+(v[(j+1)*w+i]*(1-a)+v[(j+1)*w+i+1]*a)*b)/dem.scale-dem.relativeOrigin;
}
function vidaRaw(x,z){
 let h=piece(z,grades);
 const ramp=x< -479?(x+489)*.005:x< -431?.05+(x+479)*.0175:.89+(x+431)*.11/19;
 const t=Math.min(1,ramp,(-174-x)/47,(-78-z)/8,(z+174)/19);
 h=mix(h,.25+Math.max(0,z+155)*.14/77,t)+piece(x,relief);
 return h;
}
function setTerrain(raw){
 if(raw?.format!=='padurenan-coarse-dsm-v1'||raw.width<2||raw.height<2||raw.values?.length!==raw.width*raw.height||!raw.values.every(Number.isFinite)||!Number.isFinite(raw.relativeOrigin)||!raw.latStep||!raw.lonStep||!raw.scale)throw Error('Grid elevasi tidak valid');
 dem=raw;
 const diffs=[];
 for(let x=-470;x<-185;x+=20)for(let z=-158;z<-94;z+=16){const h=sampleDSM(x,z);if(h!==null)diffs.push(h-vidaRaw(x,z))}
 diffs.sort((a,b)=>a-b);vidaOffset=diffs.length?diffs[Math.floor(diffs.length/2)]:0;
}
function height(x,z){
 const base=sampleDSM(x,z)??0;
 if(x<=-489||x>=-174||z<=-174||z>=-78)return base;
 const edge=clamp(Math.min(x+489,-174-x,z+174,-78-z)/(dem?32:8),0,1);
 const w=edge*edge*(3-2*edge);
 return mix(base,vidaOffset+vidaRaw(x,z),w*(dem?.55:1));
}
const API={parse,position,nearest,spawn,choose,advance,flip,usable,clip,height,direction,wrap,setTerrain,sampleDSM};
if(typeof module!=='undefined'&&module.exports)module.exports=API;
if(typeof document==='undefined')return;
const by=id=>document.getElementById(id);
async function data(path){
 const response=await fetch(path);
 if(!response.ok)throw Error('Data belum tersedia (HTTP '+response.status+')');
 let buf=await response.arrayBuffer(),a=new Uint8Array(buf);
 if(a[0]===31&&a[1]===139){if(typeof DecompressionStream==='undefined')throw Error('Browser tidak mendukung dekompresi gzip. Gunakan Chrome terbaru.');buf=await new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()}
 return JSON.parse(new TextDecoder().decode(buf));
}
async function runtime(g,envRaw){
 const T=root.THREE;
 if(!T)throw Error('Three.js lokal tidak tersedia');
 const env=root.createEnvironment108(T,envRaw,height);
 const textureLoader=new T.TextureLoader();
 const [originalBike,skyArt,atlasArt]=await Promise.all([root.loadStylo108(T),textureLoader.loadAsync('sky7.webp'),textureLoader.loadAsync('atlas7.webp')]);
 skyArt.flipY=false;skyArt.minFilter=skyArt.magFilter=T.LinearFilter;skyArt.generateMipmaps=false;atlasArt.flipY=false;atlasArt.minFilter=atlasArt.magFilter=T.LinearFilter;atlasArt.generateMipmaps=false;
 const rider=root.createRider108(T);originalBike.add(rider);
 const renderer=new T.WebGLRenderer({canvas:by('roadView'),antialias:true,powerPreference:'low-power'});
 renderer.setClearColor(0x9bc9e5);renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;let pixelRatio=Math.min(devicePixelRatio||1,1.4);renderer.setPixelRatio(pixelRatio);
 const mobile=matchMedia('(pointer:coarse)').matches;renderer.shadowMap.enabled=!mobile;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;
 const scene=new T.Scene();scene.background=new T.Color(0x9bc9e5);scene.fog=new T.Fog(0xc2d7dc,155,285);
 const camera=new T.PerspectiveCamera(59,1,.35,580);
 // Reuse the V10.7 project sky texture and mirrored horizon projection, without the full gameplay shader globals.
 const sky=new T.Mesh(new T.BoxGeometry(100,100,100),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,depthTest:false,uniforms:{cloudArt:{value:skyArt}},vertexShader:'varying vec3 direction;void main(){direction=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 direction;uniform sampler2D cloudArt;void main(){vec3 p=normalize(direction);float u=abs(fract(atan(p.x,-p.z)/6.283185+.645)*2.-1.);vec3 c=texture2D(cloudArt,vec2(u,clamp(1.02-p.y*1.62,0.,1.))).rgb;c=mix(c,vec3(.11,.50,.77),smoothstep(.44,.635,p.y));c+=vec3(.14,.09,.04)*pow(max(0.,dot(p,normalize(vec3(-.62,.78,.34)))),16.);c=mix(vec3(.76,.84,.86),c,smoothstep(-.05,.19,p.y));gl_FragColor=vec4(c,1.);}'}));sky.renderOrder=-100;sky.frustumCulled=false;scene.add(sky);
 scene.add(new T.HemisphereLight(0xcbe9ff,0x8d9678,1.35));
 const sun=new T.DirectionalLight(0xffe5b6,2.1);sun.position.set(-80,120,25);sun.castShadow=!mobile;sun.shadow.mapSize.set(1024,1024);sun.shadow.camera.left=-55;sun.shadow.camera.right=55;sun.shadow.camera.top=55;sun.shadow.camera.bottom=-55;sun.shadow.camera.near=.5;sun.shadow.camera.far=185;sun.shadow.bias=-.00012;sun.shadow.normalBias=.04;scene.add(sun,sun.target);
 const mats={ground:new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:1,side:T.DoubleSide}),primary:new T.MeshStandardMaterial({color:0x454d50,roughness:1,side:T.DoubleSide}),road:new T.MeshStandardMaterial({color:0x6b7676,roughness:1,side:T.DoubleSide}),access:new T.MeshStandardMaterial({color:0x9c9b89,roughness:1,side:T.DoubleSide}),layer:new T.MeshStandardMaterial({color:0xa78f71,roughness:1,side:T.DoubleSide}),marking:new T.MeshStandardMaterial({color:0xf0ead9,roughness:.9,side:T.DoubleSide})};
 // Subtle texture modulation from the existing V10.7 terrain atlas; UV derived from world coordinates.
 function atlasTint(mat,tile,strength){
  mat.onBeforeCompile=shader=>{
   shader.uniforms.atlasArt108={value:atlasArt};
   shader.vertexShader='varying vec3 atlasWorld108;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\natlasWorld108=position;');
   shader.fragmentShader='uniform sampler2D atlasArt108;varying vec3 atlasWorld108;\n'+shader.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nvec3 art108=texture2D(atlasArt108,vec2('+tile[0]+','+tile[1]+')*.5+.006+.488*fract(atlasWorld108.xz*.185)).rgb;float l108=dot(art108,vec3(.2126,.7152,.0722));diffuseColor.rgb*=mix(1.,.8+.4*l108,'+strength+');');
  };
  mat.customProgramCacheKey=()=>String(tile)+':'+strength;
 }
 atlasTint(mats.ground,[0,1],.72);atlasTint(mats.road,[0,1],.42);atlasTint(mats.primary,[0,1],.35);
 const installed=new Map();let disposedTiles=0;
 function mesh(v,mat,colors=null){const geom=new T.BufferGeometry();geom.setAttribute('position',new T.Float32BufferAttribute(v,3));if(colors)geom.setAttribute('color',new T.Float32BufferAttribute(colors,3));geom.computeVertexNormals();const m=new T.Mesh(geom,mat);m.receiveShadow=true;return m}
 function quad(arr,a,b,c,d){arr.push(...a,...b,...c,...a,...c,...d)}
 function terrain(tx,tz){
  const x0=tx*SIZE,z0=tz*SIZE,x1=x0+SIZE,z1=z0+SIZE;
  const patch=x0<-174&&x1>-489&&z0<-78&&z1>-174;
  const v=[],colors=[],step=patch?4:8;
  const pt=(x,z)=>[x,height(x,z)-.03,z];
  for(let x=x0;x<x1;x+=step)for(let z=z0;z<z1;z+=step){
   const X=Math.min(x1,x+step),Z=Math.min(z1,z+step);
   if(len((x+X)*.5,(z+Z)*.5)>5000+step)continue;
   quad(v,pt(x,z),pt(x,Z),pt(X,Z),pt(X,z));
   const color=new T.Color(env.colorAt((x+X)*.5,(z+Z)*.5)??0xa4b59a);color.multiplyScalar(.975+.04*(.5+.5*Math.sin(x*12.919+z*13.231)));for(let i=0;i<6;i++)colors.push(color.r,color.g,color.b);
  }
  return mesh(v,mats.ground,colors);
 }
 function install(tx,tz){
  const k=key(tx,tz);if(installed.has(k))return;
  const minX=tx*SIZE,minZ=tz*SIZE,maxX=minX+SIZE,maxZ=minZ+SIZE;
  if(len(clamp(0,minX,maxX),clamp(0,minZ,maxZ))>5000+SIZE)return;
  const group=new T.Group();group.name='roadTile:'+k;
  group.add(terrain(tx,tz));
  const out={primary:[],road:[],access:[],layer:[],marking:[]};
  for(const e of g.tiles.get(k)||[]){
   const part=clip(e,minX,minZ,maxX,maxZ);if(!part)continue;
   const [a,b]=part,typ=e.flags&4?'layer':e.flags&8?'access':/^(primary|secondary|trunk|motorway)/.test(e.kind)?'primary':'road';
   const width=e.width*.5,nx=-e.dz/e.length*width,nz=e.dx/e.length*width;
   const inVida=minX<-174&&maxX>-489&&minZ<-78&&maxZ>-174;
   const count=Math.max(1,Math.ceil((b-a)*e.length/(inVida?2:6)));
   for(let i=0;i<count;i++){
    const t=mix(a,b,i/count),u=mix(a,b,(i+1)/count);
    const x=e.ax+e.dx*t,z=e.az+e.dz*t,X=e.ax+e.dx*u,Z=e.az+e.dz*u;
    const pt=(x,z)=>[x,height(x,z)+(inVida?.16:.14),z];
    quad(out[typ],pt(x+nx,z+nz),pt(X+nx,Z+nz),pt(X-nx,Z-nz),pt(x-nx,z-nz));
    // Illustrative road center marking (not OSM survey). Only major multi-lane-width ways.
    if(typ==='primary'&&!(e.flags&12)&&e.width>=5&&len(X-x,Z-z)>2){const d=.58,mx=-e.dz/e.length*.055,mz=e.dx/e.length*.055,ex=x+(X-x)*d,ez=z+(Z-z)*d;const mark=(a,b)=>[a,height(a,b)+(inVida?.18:.162),b];quad(out.marking,mark(x+mx,z+mz),mark(ex+mx,ez+mz),mark(ex-mx,ez-mz),mark(x-mx,z-mz));}
   }
  }
  Object.entries(out).forEach(([k,v])=>{if(v.length)group.add(mesh(v,mats[k]))});
  env.addTile(group,tx,tz);group.traverse(m=>{if(m.isMesh){m.receiveShadow=true;if(m.name.startsWith('osm-environment:'))m.castShadow=!mobile}});
  scene.add(group);installed.set(k,{group,tx,tz});
 }
 const detailGroup=new T.Group();detailGroup.name='near-source-footprint-details';scene.add(detailGroup);const infillGroup=new T.Group();infillGroup.name='inferred-visual-scenery';scene.add(infillGroup);
 const infill=root.createInfill108(T,env,height,roadClear,(x,z)=>nearest(g,x,z));let illustrative=true,infillStats=null,detailX=Infinity,detailZ=Infinity,detailRefreshes=0,detailPending=[];
 function roadClear(x,z,margin){
  const cx=Math.floor(x/SIZE),cz=Math.floor(z/SIZE),seen=new Set();
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(const edge of g.tiles.get(key(cx+i,cz+j))||[]){if(seen.has(edge.id))continue;seen.add(edge.id);if(projectTo(edge,x,z).d<edge.width*.5+margin)return false}
  return true;
 }
 function buildOneDetail(){
  if(!detailPending.length)return;
  const [tx,tz,x,z]=detailPending.shift(),before=detailGroup.children.length;
  env.addNearDetail(detailGroup,tx,tz,x,z,roadClear);
  for(const o of detailGroup.children.slice(before))if(o.isMesh){o.receiveShadow=true;o.castShadow=false}
 }
 function updateDetail(x,z,force=false){
  if(!force&&len(x-detailX,z-detailZ)<(mobile?20:12)){buildOneDetail();return;}
  detailX=x;detailZ=z;detailRefreshes++;detailGroup.traverse(o=>o.geometry?.dispose());detailGroup.clear();infillGroup.traverse(o=>o.geometry?.dispose());infillGroup.clear();detailPending=[];
  if(!illustrative){infillStats=null;return};infillStats=infill.add(infillGroup,x,z);infillGroup.traverse(o=>{if(o.isMesh){o.receiveShadow=true;o.castShadow=!mobile}});
  const cx=Math.floor(x/SIZE),cz=Math.floor(z/SIZE);
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const tx=cx+i,tz=cz+j;const X=clamp(x,tx*SIZE,(tx+1)*SIZE),Z=clamp(z,tz*SIZE,(tz+1)*SIZE);if(len(X-x,Z-z)<=50)detailPending.push([tx,tz,x,z])}
  detailPending.sort((a,b)=>len(a[0]*SIZE+SIZE/2-x,a[1]*SIZE+SIZE/2-z)-len(b[0]*SIZE+SIZE/2-x,b[1]*SIZE+SIZE/2-z));
  if(force)while(detailPending.length)buildOneDetail();else buildOneDetail();
 }
 let tileX=Infinity,tileZ=Infinity,pendingTiles=[];
 function buildOneTile(){if(pendingTiles.length){const [x,z]=pendingTiles.shift();install(x,z)}}
 function nearby(x,z,force=false){const cx=Math.floor(x/SIZE),cz=Math.floor(z/SIZE);
  if(!force&&cx===tileX&&cz===tileZ){buildOneTile();return;}tileX=cx;tileZ=cz;pendingTiles=[];
  for(const [k,o] of installed){if(Math.abs(cx-o.tx)>1||Math.abs(cz-o.tz)>1){scene.remove(o.group);o.group.traverse(v=>v.geometry?.dispose());installed.delete(k);disposedTiles++}}
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)if(!installed.has(key(cx+i,cz+j)))pendingTiles.push([cx+i,cz+j]);
  pendingTiles.sort((a,b)=>len(a[0]*SIZE+SIZE/2-x,a[1]*SIZE+SIZE/2-z)-len(b[0]*SIZE+SIZE/2-x,b[1]*SIZE+SIZE/2-z));
  if(force)while(pendingTiles.length)buildOneTile();else buildOneTile();
 }
 const player=new T.Group();player.add(originalBike);player.rotation.order='YXZ';originalBike.traverse(m=>{if(m.isMesh){m.castShadow=!mobile;m.receiveShadow=true}});scene.add(player);
 const contactCanvas=document.createElement('canvas');contactCanvas.width=contactCanvas.height=64;const cc=contactCanvas.getContext('2d'),gradient=cc.createRadialGradient(32,32,4,32,32,31);gradient.addColorStop(0,'rgba(20,28,25,.45)');gradient.addColorStop(.65,'rgba(20,28,25,.18)');gradient.addColorStop(1,'rgba(20,28,25,0)');cc.fillStyle=gradient;cc.fillRect(0,0,64,64);const contact=new T.Mesh(new T.PlaneGeometry(1.55,2.9),new T.MeshBasicMaterial({map:new T.CanvasTexture(contactCanvas),transparent:true,depthWrite:false}));contact.rotation.order='XYZ';contact.rotation.x=-Math.PI/2;scene.add(contact);
 let travel=0,prevPos=null,lastShadow=[Infinity,Infinity],lean=0;
 function resize(){const vw=innerWidth,vh=innerHeight;renderer.setSize(vw,vh,false);camera.aspect=vw/vh;camera.updateProjectionMatrix()}resize();addEventListener('resize',resize);
 const ctrl={left:false,right:false,gas:false,brake:false};
 const mapKeys={a:'left',ArrowLeft:'left',d:'right',ArrowRight:'right',w:'gas',ArrowUp:'gas',s:'brake',ArrowDown:'brake'};
 function control(k,on){ctrl[k]=on;document.querySelector('[data-control="'+k+'"]')?.classList.toggle('active',on)}
 function reset(){Object.keys(ctrl).forEach(k=>control(k,false))}
 addEventListener('keydown',e=>{const k=mapKeys[e.key];if(k){e.preventDefault();control(k,true)}});
 addEventListener('keyup',e=>{const k=mapKeys[e.key];if(k){e.preventDefault();control(k,false)}});
 addEventListener('blur',reset);document.addEventListener('visibilitychange',()=>{if(document.hidden)reset()});addEventListener('pagehide',reset);
 document.querySelectorAll('[data-control]').forEach(b=>{
  b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);control(b.dataset.control,true)});
  for(const ev of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(ev,()=>control(b.dataset.control,false));
 });
 const map=by('map'),mc=map.getContext('2d'),dim=map.width,margin=8, mapScale=(dim-margin*2)/10000;
 const mapPoint=(x,z)=>[dim/2+x*mapScale,dim/2+z*mapScale];
 const bg=document.createElement('canvas');bg.width=dim;bg.height=dim;const bc=bg.getContext('2d');
 bc.fillStyle='#e7eee5';bc.fillRect(0,0,dim,dim);bc.strokeStyle='#96ab99';bc.lineWidth=1.2;
 bc.beginPath();bc.arc(dim/2,dim/2,5000*mapScale,0,TAU);bc.stroke();
 for(const [flags,col,line] of [[12,'#939da1',.5],[0,'#53696c',.8]]){
  bc.strokeStyle=col;bc.lineWidth=line;bc.beginPath();
  for(const e of g.edges){if(Boolean(e.flags&12)!==Boolean(flags))continue;const [x,z]=mapPoint(e.ax,e.az),[X,Z]=mapPoint(e.ax+e.dx,e.az+e.dz);bc.moveTo(x,z);bc.lineTo(X,Z)}bc.stroke();
 }
 let s=spawn(nearest(g,0,0)),speed=0,last=performance.now(),camYaw=position(s).yaw,reverseLatched=false,notice='';
 function jump(p,label){if(!p){notice='Jalan target belum tersedia dalam jaringan publik';return}speed=0;prevPos=null;lean=0;s=spawn(p);camYaw=position(s).yaw;reverseLatched=false;notice=label||'Titik uji dipindah ke jalan terdekat';nearby(p.x,p.z,true);updateDetail(p.x,p.z,true);renderMap();}
 by('center').onclick=()=>jump(nearest(g,0,0),'K Teknik · akses publik terdekat');
 by('vida').onclick=()=>jump(nearest(g,-360,-126,new Set(['573343323','573343610','573343271','573343608'])),'Vida · profil ilustratif V10.7 dipadukan ke DSM');
 by('pangkalan').onclick=()=>jump(nearest(g,3210.8,1647,new Set(['568859492','264713255','568053428','1288215971','1288215972'])),'Pangkalan 2 · topografi DSM kasar, bukan survei jalan');
 by('dense').onclick=()=>jump(nearest(g,4348.6,730.85,new Set(['476405533'])),'Jalan Mirah 4 · tapak bangunan OSM terpetakan');
 by('infillToggle').onclick=()=>{illustrative=!illustrative;by('infillToggle').textContent=illustrative?'Ilustrasi ON':'OSM saja';by('infillToggle').setAttribute('aria-pressed',String(illustrative));const p=position(s);updateDetail(p.x,p.z,true);renderer.shadowMap.needsUpdate=true};
 by('hudToggle').onclick=()=>{document.body.classList.toggle('hudmin');by('hudToggle').textContent=document.body.classList.contains('hudmin')?'HUD +':'HUD −'};
 map.onclick=e=>{const rect=map.getBoundingClientRect(),x=((e.clientX-rect.left)/rect.width*dim-dim/2)/mapScale,z=((e.clientY-rect.top)/rect.height*dim-dim/2)/mapScale;if(len(x,z)>5000)return;jump(nearest(g,x,z),'Titik peta · akses publik terdekat')};
 by('mapToggle').onclick=()=>{by('mapbox').classList.toggle('expanded');by('mapToggle').textContent=by('mapbox').classList.contains('expanded')?'Peta −':'Peta +'};
 function renderMap(){const p=position(s),[x,z]=mapPoint(p.x,p.z);mc.drawImage(bg,0,0);mc.fillStyle='#0a6a48';mc.strokeStyle='#fff';mc.lineWidth=1.4;mc.beginPath();mc.arc(x,z,5.4,0,TAU);mc.fill();mc.stroke();mc.strokeStyle='#0a6a48';mc.lineWidth=2.6;mc.beginPath();mc.moveTo(x,z);mc.lineTo(x+Math.sin(p.yaw)*13,z-Math.cos(p.yaw)*13);mc.stroke()}
 nearby(position(s).x,position(s).z,true);updateDetail(position(s).x,position(s).z,true);renderMap();by('loader').hidden=true;
 root.__roadTest108=()=>({p:position(s),speed,way:s.e.way,flags:s.e.flags,installed:installed.size,disposedTiles,tiles:g.tiles.size,nodes:g.nodes.length,edges:g.edges.length,ground:height(position(s).x,position(s).z),useDSM:!!dem,sourceBuildings:env.stats.validBuildings,conflicts:env.stats.conflictingCenterline,environmentMeshes:[...installed.values()].reduce((n,v)=>n+v.group.children.filter(c=>c.name.startsWith('osm-environment:')).length,0),environmentStats:{...env.stats},detailMeshes:detailGroup.children.length,detailRefreshes,illustrative,infillStats,vehicle:originalBike.userData.stylo108,rider:true,shadowMode:!mobile,pixelRatio,pendingTiles:pendingTiles.length});
 let nextHud=0,avgFrame=.0167,lastAdapt=performance.now();
 function tick(now){
  requestAnimationFrame(tick);
  const elapsed=(now-last)/1000,dt=clamp(elapsed,0,.12);last=now;avgFrame=mix(avgFrame,Math.min(elapsed,.2),.025);
  if(mobile&&now-lastAdapt>4000&&avgFrame>.045&&pixelRatio>.9){pixelRatio=Math.max(.9,pixelRatio-.2);renderer.setPixelRatio(pixelRatio);resize();lastAdapt=now}
  const at=position(s),dy=height(at.x+Math.sin(at.yaw)*4,at.z-Math.cos(at.yaw)*4)-height(at.x-Math.sin(at.yaw)*4,at.z+Math.cos(at.yaw)*4),grade=clamp(dy/8,-.14,.14);
  if(ctrl.gas){speed=Math.min(16.7,speed+Math.max(2.5,4.3-grade*6)*dt);reverseLatched=false;notice=''}
  else if(ctrl.brake){
   speed=Math.max(0,speed-(10+grade*5)*dt);
   if(speed===0&&!reverseLatched){if(flip(s)){notice='Arah dibalik (hanya jalan dua arah)'}else notice='Arah balik tidak diizinkan pada jalan satu arah';reverseLatched=true}
  }else{speed=Math.max(0,speed-1.7*dt);reverseLatched=false}
  if(speed>0)advance(g,s,speed*dt,(ctrl.right?1:0)-(ctrl.left?1:0));if(s.stopped){speed=0;notice='Ujung jalur / akses berikutnya belum terverifikasi';}
  const p=position(s),h=height(p.x,p.z);
  nearby(p.x,p.z);updateDetail(p.x,p.z);if(prevPos){travel+=len(p.x-prevPos.x,p.z-prevPos.z);lean=mix(lean,clamp(wrap(p.yaw-prevPos.yaw)*speed*.10,-.25,.25),Math.min(1,dt*8))}else lean=0;prevPos=p;player.position.set(p.x,h,p.z);player.rotation.y=-p.yaw;player.rotation.x=-Math.atan(grade);player.rotation.z=lean;const steering=(ctrl.right?1:0)-(ctrl.left?1:0);originalBike.userData.setPose({steer:steering,travel});rider.userData.setPose({steer:steering,speed,throttle:ctrl.gas?1:0});contact.position.set(p.x,h+.175,p.z);contact.rotation.z=p.yaw;camYaw+=wrap(p.yaw-camYaw)*Math.min(1,dt*6);
  if(!mobile&&len(p.x-lastShadow[0],p.z-lastShadow[1])>1.8){sun.position.set(p.x-65,h+85,p.z+45);sun.target.position.set(p.x,h,p.z);sun.target.updateMatrixWorld();renderer.shadowMap.needsUpdate=true;lastShadow=[p.x,p.z]}
  const off=7.1,cy=h+3.2,cx=p.x-Math.sin(camYaw)*off,cz=p.z+Math.cos(camYaw)*off;
  camera.position.set(cx,Math.max(cy,height(cx,cz)+2.8),cz);camera.lookAt(p.x+Math.sin(camYaw)*5,h+1.2,p.z-Math.cos(camYaw)*5);sky.position.copy(camera.position);renderer.render(scene,camera);
  if(now>=nextHud){nextHud=now+160;by('speed').textContent=String(Math.round(speed*3.6));by('roadName').textContent=(g.raw.names?.[s.e.way]||s.e.kind)+' · '+s.e.way;by('location').textContent='x '+Math.round(p.x)+' m · z '+Math.round(p.z)+' m · lebar '+s.e.width.toFixed(1)+' m'+(s.e.flags&16?' (estimasi)':'')+' · tile '+installed.size+'/9'+' · tanjakan indikatif '+Math.round(grade*100)+'% (DSM)';by('status').textContent=notice||(p.x>-489&&p.x<-174&&p.z>-174&&p.z<-78?'Vida: profil lama + DSM kasar (ilustratif, bukan hasil survei)':'Topografi DSM kasar, bukan elevasi permukaan jalan terukur');renderMap()}
 }
 requestAnimationFrame(tick);
}
Promise.all([data('data108/network.json.gz'),data('data108/terrain.json.gz'),root.loadEnvironment108()]).then(([roads,ground,environment])=>{setTerrain(ground);return runtime(parse(roads),environment)}).catch(e=>{by('loader').textContent='Preview belum dapat dibuka: '+String(e.message||e);console.error(e)});
})(typeof globalThis!=='undefined'?globalThis:this);
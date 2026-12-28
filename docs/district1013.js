'use strict';
// Outside the authored village only. A parcel takes four bytes on disk.
// Both rendering and physics decode the same plan, even after a teleport
// before a single GPU tile has been uploaded.
function districtIndex1013(f){
 const tiles=new Map(),bins=new Map(),base=f.collisionTiles;
 function remember(cache,key,value,max){
  if(cache.size>=max)cache.delete(cache.keys().next().value);
  cache.set(key,value);return value
 }
 const empty=[];
 function decode(key){
  if(!parcels1013[key])return empty;
  if(tiles.has(key))return tiles.get(key);
  const [i,j]=key.split(':').map(Number),data=atob(parcels1013[key]),rows=[];
  for(let n=0;n<data.length;n+=4){
   const w=data.charCodeAt(n)|data.charCodeAt(n+1)<<8|data.charCodeAt(n+2)<<16|data.charCodeAt(n+3)<<24;
   const cx=i*256+(w&1023)/4,cz=j*256+((w>>>10)&1023)/4,style=w>>>28;
   const yaw=(w>>>20&255)*PI/128,u=cos(yaw),v=sin(yaw),a=style&8?3.52:3.1,d=style&8?2.82:3;
   const pt=(x,z)=>[cx+u*x+v*z,cz-v*x+u*z],p=[pt(-a,-d),pt(a,-d),pt(a,d),pt(-a,d)];
   const X=abs(u)*a+abs(v)*d,Z=abs(v)*a+abs(u)*d;
   const id=-8000000000000-((i+22)*48+j+22)*4096-n;
   rows.push({id,cx,cz,p,b:[cx-X,cz-Z,cx+X,cz+Z],flags:33,kind:'house',illustrative:true,
    district:style,h:(style&4?7.32:4.47)+hash103(id)*.75})
  }
  return remember(tiles,key,rows,48)
 }
 f.parcels1013=decode;
 // Keep the original immutable index. Only cells which touch a 256 m
 // boundary need to look up parcels belonging to neighbouring tiles.
 f.collisionTiles={
  get(key){
   if(bins.has(key))return bins.get(key);
   const [i,j]=key.split(':').map(Number),x=i*64,z=j*64,out=(base.get(key)||[]).slice();
   for(let a=Math.floor((x-5)/256);a<=Math.floor((x+69)/256);a++)
   for(let b=Math.floor((z-5)/256);b<=Math.floor((z+69)/256);b++)
    for(const row of decode(a+':'+b)){
     const r=row.b;if(r[0]<=x+64&&r[2]>=x&&r[1]<=z+64&&r[3]>=z)out.push(row)
    }
   return remember(bins,key,out,320)
  }
 };
}
function decorateTiles1013(tiles,decode){
 const cache=new Map();
 // The environment parser uses Map.get for rendering. Enumeration (counts,
 // conflict filtering) still describes the source dataset.
 const get=tiles.get.bind(tiles);
 tiles.get=k=>{
  if(cache.has(k))return cache.get(k);
  const tile=get(k),extra=decode(k);if(!extra.length)return tile;
  const row={areas:[],trees:[],pois:[],waterways:[],...tile,buildings:(tile?.buildings||[]).concat(extra)};
  if(cache.size>=40)cache.delete(cache.keys().next().value);
  cache.set(k,row);return row
 }
}
function districtWall1013(b,base){
 if(sourceMaterial1010(b)?.wallColor!=null||b.h>11||/industrial|warehouse|roof|school|mosque/.test(b.kind))return base;
 const paint=[0xf2d599,0xb7ceac,0xf1d3b0,0x93c4bd,0xe6dda8,0xd2bcab,0xdad7c5,0x95b686,0xc1cac9,0xeabd94,0xeddcc7,0x8fb3ca];
 return tone(paint[Math.floor(hash103(b.id)*paint.length)],.88)
}
function districtGround1013(col,d){
 if(col===0x6c9ca9||d>=125)return col;
 const t=d/125,f=t*t*(3-2*t);
 return rgb(mix(146,col>>16,f),mix(156,col>>8&255,f),mix(88,col&255,f))
}
function districtPaint1013(e,base){
 if(base.localDirt||base.sourceSurfaceLocked||base.streetProfile||e.flags&12)return base;
 return {...base,color:e.width>5.25?0x616368:0xb9ad99,kind:1,enhancedKind:1}
}
// Spatially bin the original large batches without creating a draw per
// mesh or per house. Reuse the index buffer when crossing a 12 m cell.
function cutBatch1013(T,mesh){
 const geo=mesh.geometry,attr=geo?.attributes.position;
 if(!attr||attr.count<900||geo.index)return null;
 const p=attr.array,n=attr.count,parts=new Map();
 for(let i=0;i<n;i+=3){
  const a=i*3,x=Math.floor(p[a]/32),z=Math.floor(p[a+2]/32),k=x*512+z;
  let g=parts.get(k);
  if(!g){g={x:x*32+16,z:z*32+16,r:23,ii:[]};parts.set(k,g)}
  for(let j=a;j<a+9;j+=3)g.r=Math.max(g.r,1.415*abs(p[j]-g.x),1.415*abs(p[j+2]-g.z));
  g.ii.push(i,i+1,i+2)
 }
 const ArrayType=n>65535?Uint32Array:Uint16Array,ids=new ArrayType(n);
 for(const g of parts.values())g.ii=new ArrayType(g.ii);
 const idx=new T.BufferAttribute(ids,1).setUsage(T.DynamicDrawUsage);geo.setIndex(idx);
 let prev='';
 return (x,z,range)=>{
  const key=Math.floor(x/12)+':'+Math.floor(z/12)+':'+Math.ceil(range/12);if(prev===key)return;prev=key;
  let size=0;
  for(const g of parts.values())if((g.x-x)**2+(g.z-z)**2<=(range+g.r+15)**2){ids.set(g.ii,size);size+=g.ii.length}
  mesh.visible=size>0;geo.setDrawRange(0,size);
  if(size){idx.clearUpdateRanges();idx.addUpdateRange(0,size);idx.needsUpdate=true}
 }
}
// Detail cells share the actual V10.7 atlas, lighting and geometry builders.
function mesh1013(T,material,x,z,draw){
 const cells=bake102({x,z,items:[draw]});
 let n=0;for(const b of cells.values())n+=b.used*3;if(!n)return null;
 const v=new Float32Array(n*3),c=new Uint8Array(n*4);let j=0,k=0;
 for(const b of cells.values())for(let i=0;i<b.used;i++){
  const col=b.data[i*10+9];
  for(let p=i*10;p<i*10+9;p+=3){
   v[j++]=b.data[p];v[j++]=b.data[p+1];v[j++]=b.data[p+2];
   c[k++]=col>>16;c[k++]=col>>8;c[k++]=col;c[k++]=b.mat[i]
  }
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(v,3));geo.setAttribute('pigment',new T.BufferAttribute(c,4,true));
 geo.computeBoundingSphere();return new T.Mesh(geo,material)
}
function frontage1013(b,low,residents){
 if(b.h<2.45||b.flags&8||/roof|garage|carport/.test(b.kind))return false;
 const f=Fusion108,p=b.p,road=f.nearestRoad(b.cx,b.cz,32);
 if(!road)return false;
 let best=null;
 for(let i=0;i<p.length;i++){
  const a=p[i],c=p[(i+1)%p.length],x=(a[0]+c[0])/2,z=(a[1]+c[1])/2,dx=c[0]-a[0],dz=c[1]-a[1],L=Math.hypot(dx,dz);
  if(L<2.42)continue;
  const s=(x-b.cx)*dz-(z-b.cz)*dx<0?-1:1,nx=dz*s/L,nz=-dx*s/L;
  const score=(road.x-x)*nx+(road.z-z)*nz+Math.min(9,L)*.22;
  if(score>.45&&(!best||score>best.score))best={x,z,nx,nz,L,score}
 }
 if(!best)return false;
 const {x,z,nx,nz,L}=best;
 seed=(b.id^3619)>>>0;
 const W=Math.min(12,L-.33),half=W*.5,style=roofStyle108(b),top=Math.max(...p.map(v=>height1012(...v)))+b.h-(style?.rise||0);
 const tag=observedBuildingClass1010(b),profile=streetProfile109At(road.e,x,z),home=tag==='house';
 const shop=tag==='shop'||(home&&(b.district!=null?(b.district&1):rand()<(profile?.facade==='commercial'?.68:road.e.width>=6?.32:.07)));
 const accent=pick([0xbb5337,0x286d6d,0xc38d35,0x4e7d9b,0xa64739,0x427b52]),wood=pick([0x765237,0x956e4c,0x534a40,0x425455]),ivory=0xf3e2bf;
 at(x,z,Math.atan2(nx,nz));
 const eave=top-platform-.06,h=Math.min(eave-.14,3.06);
 if(h<2.1){at();return false}
 const face=(a,y,w,d,col,k=.04)=>quad(P(a-w/2,y,k),P(a+w/2,y,k),P(a+w/2,y+d,k),P(a-w/2,y+d,k),col);
 const awning=(w,y,d,c)=>{
  surfaceKind7=c===0xa55c3a?(abs(co)>.7?7:10):0;
  quad(P(-w,y+.27,.01),P(w,y+.27,.01),P(w,y,d),P(-w,y,d),c);
  surfaceKind7=0;
  face(0,y-.118,w*2,.13,tone(c,.8),d+.01);
  for(const s of [-1,1])tri(P(w*s,y+.27,.01),P(w*s,y,d),P(w*s,y-.07,.01),tone(c,.61))
 };
 let depth=Math.min(shop?2.45:1.75,road.d-road.e.width/2-Math.hypot(x-b.cx,z-b.cz)-.38);
 for(;depth>.22;depth-=.4){
  const clear=[-.94,0,.94].every(k=>{
   const [a,,c]=P(k*half,0,depth);
   return f.roadClear(a,c,.25)&&!f.sourceBuildingCollision(a,c,.16)
  });
  if(clear)break
 }
 const porch=depth>.62,post=porch&&(shop||rand()<.67),floor=porch?.19:.09;
 face(0,-.04,W,.35,0x827866,.018);
 face(0,eave-.19,W,.18,wood,.035);
 const pane=(a,y,w,d)=>{
  face(a,y,w,d,ivory,.046);face(a,y+.075,w-.135,d-.16,0x293f40,.065);
  face(a,y+.095,.045,d-.19,wood,.081);face(a,y+d*.72,w-.09,.048,ivory,.085);
  if(!low)face(a,y-.055,w+.14,.066,wood,.093)
 };
 if(shop&&W>3.1){
  face(0,floor,W*.86,h-.58,0x373a35,.05);
  for(let i=0;i<5;i++)face(-.32*W+W*i*.16,floor+.05,.154*W,h-.76,0x4f5b54,.07);
  if(porch){
   box(0,.18,depth*.57,W*.63,.74,.52,0xb8884b);box(0,.87,depth*.57,W*.67,.09,.61,ivory);
   for(let i=0;i<7;i++)box((i-3)*W*.08,.97,depth*.57,W*.061,rn(.16,.45),.24,pick([0xcf5340,0x77a248,0xdca136,0xedd298]))
  }
 }else{
  const door=rand()<.5?-.195*W:.195*W,dw=Math.min(W*.36,tag==='shed'?4:1.19),dh=Math.min(2.09,h-.41);
  face(door,floor,dw+.19,dh+.13,ivory,.05);face(door,floor,dw,dh,wood,.072);
  face(door,floor+.16,dw*.72,dh*.41,tone(wood,.83),.089);face(door,floor+dh*.63,dw*.69,dh*.27,0x354955,.091);
  face(door+dw*.35,1,.046,.19,0xf2c485,.11);
  pane(-door,.86,Math.min(W*.38,2.2),Math.min(1.35,h-1.23));
  if(W>5.8)for(let k=-1;k<=1;k++)face(-door+k*.31,h-.51,.23,.12,0x51483c,.052)
 }
 for(let y=3.77;y+1.43<eave&&y<12;y+=3.15)for(const k of [-1,1])pane(W*k*.211,y,Math.min(1.86,W*.33),1.32);
 if(porch){
  box(0,-.07,depth*.47,W,.24,depth*.95,0xb1a592);
  if(post)for(const k of [-1,1])box(k*(half-.19),.14,depth-.18,.138,h-.14,.138,shop?wood:ivory);
  if(!shop&&W>4.3){
   const a=(rand()<.5?-1:1)*(half-.54);
   box(a,.17,depth*.65,.41,.36,.41,pick([0xad6546,0xeee1b9,0x557476]));
   const prev=platform;platform+=.5;plant(a,depth*.65,.81);platform=prev;
   if(rand()<.45){
    for(let i=0;i<5;i++)face((i-2)*.47,1.51+abs(i-2)*.049,.42,rn(.52,.73),pick([0xa34532,0xf1d093,0x4a6691,0xf1ebdd,0x497773]),depth-.03);
    face(0,2.16,2.69,.024,wood,depth)
   }
  }
 }
 if(!porch&&home&&!shop&&W>3.6){
  const side=hash103(b.id+2)<.5?1:-1;
  const a=side*(half-.43);
  if(hash103(b.id+17)<.34){
   for(let i=0;i<4;i++)face((i-1.5)*.47,1.66+abs(i-1.5)*.055,.42,.64,pick([0x2f7473,0xf0c584,0x9f4936,0xbabaaa,0x3b5a88]),.19);
   face(0,2.34,2.46,.026,0x41352f,.21)
  }else if(hash103(b.id+44)<.56){
   face(a,1.98,.78,.48,0xd5d2be,.172);face(a,2.04,.48,.32,0x546761,.184);
   for(let i=0;i<3;i++)face(a,2.09+i*.106,.58,.027,0xe3ddd3,.199)
  }
  if(hash103(b.id+11)<.64){
   face(a,-.03,.47,.39,0x9d5a41,.146);
   for(let i=-2;i<=2;i++){
    const k=.15*i;
    tri(P(a,.31,.16),P(a+k,.71+.16*cos(i),.19),P(a+k+.16,.59,.24),i%2?0x458443:0x7e9c36)
   }
  }
 }
 if(!low&&shop&&W>3.8&&depth>1.22){
  const a=half-.54;
  if(b.id%2===0){
   for(let i=0;i<2;i++){
    const z=depth*(.34+.27*i);
    rod(P(a,.17,z),P(a,.56,z),.146,.14,0x528a9f,6);
    rod(P(a,.56,z),P(a,.67,z),.14,.049,0x99c1bf,6);
    rod(P(a,.67,z),P(a,.72,z),.048,.044,0x34527a,5)
   }
  }else{
   for(let i=0;i<3;i++){
    box(-a,.17+i*.21,depth*.56,.34,.208,.38,0xb88a54);
    box(-a,.17+i*.21,depth*.56+.193,.058,.208,.012,0xe8c990)
   }
  }
 }
 const d=Math.max(.28,depth);
 awning(half+.08,h-.05,d,shop?accent:rand()<.74?0xa55c3a:0x748782);
 // Recesses are shaded in the same cell batch as the facade.
 face(0,floor,W,.068,0x574f44,.028);
 face(0,h-.18,W,.121,0x524439,.064);
 const east=Math.hypot(x-4348,z-731)<670,west=Math.hypot(x+1068,z-1795)<520;
 const works=/industrial|warehouse/.test(b.kind);
 const market=Math.hypot(x-3211,z-1647)<590;
 facade16(b,W,h,d,shop,east,west,market,works,low,face,accent,home);
 if(shop&&W>3.1&&depth>1.87&&h>2.55&&(!low||b.id%2===0)){
  const [X,Y,Z]=P(0,.17,.38);
  if(f.roadClear(X,Z,.36)&&!f.sourceBuildingCollision(X,Z,.29))
   residents.push({x:X,y:Y,z:Z,r:Math.atan2(nx,nz),id:Math.abs(b.id%1531),color:accent})
 }
 if(!low&&W>3.3){
  if(works){
   for(const side of [-1,1])face(side*(half-.14),.16,.2,h-.34,0x68706e,.123)
  }else if(market&&shop){
   for(let j=0;j<9;j+=2)face(W*((j+.5)/9-.5),h-.42,W/9,.1,ivory,d+.05)
  }else if(east&&home&&!shop&&post){
   for(const sign of [-1,1]){
    const A=sign*(half-.37);
    for(let j=0;j<3;j++)face(A-sign*j*.096,.21,.046,1.2,0x326960,depth-.1);
    face(A-sign*.096,1.37,.29,.064,ivory,depth-.085)
   }
  }else if(west&&home&&!shop&&post){
   for(const sign of [-1,1])for(let j=0;j<5;j++)face(sign*(half-.4),.36+j*.135,.47,.085,wood,depth-.094)
  }
 }
 if(!home&&!shop)localUse16(b,tag,W,h,face);
 const named=sourceUse1010(b)?.name?.toUpperCase().trim();
 if(shop||named&&tag!=='house'){
  face(0,h-.34,W,.46,accent,d+.035);
  const use=sourceUse1010(b),special=({fuel:'POM',marketplace:'PASAR',cafe:'KEDAI',restaurant:'RUMAH MAKAN',car_wash:'CUCI MOBIL'})[use?.amenity]||({convenience:'MINI MART',supermarket:'SWALAYAN',motorcycle_repair:'BENGKEL',laundry:'LAUNDRY',bakery:'ROTI'})[use?.shop];
  const label=named||special||(market?pick(['SOTO','WARMINDO','NASI UDUK','ES TEH','WARTEG','PECEL LELE']):east?pick(['LAUNDRY','ROTI','KEDAI']):west?pick(['BIBIT','BUAH','WARUNG']):pick(['WARUNG','KOPI','BAKSO','NASI','TOKO','SOTO']));
  if(W>3.2&&label.length<=32&&/^[A-Z0-9 .-]+$/.test(label))panelText(label,0,h-.112,d+.061,Math.min(.069,(W-.19)/(4*label.length)),ivory)
 }
 // Preserve the silhouette in oblique views and give corner lots a
 // second dressed wall. Keep side windows clear of abutting buildings.
 for(let i=0;i<p.length;i++){
  const a=p[i],q=p[(i+1)%p.length],dx=q[0]-a[0],dz=q[1]-a[1],l=Math.hypot(dx,dz);
  const X=(a[0]+q[0])/2,Z=(a[1]+q[1])/2;
  if(l<3.4||Math.hypot(x-X,z-Z)<.5)continue;
  const sign=(X-b.cx)*dz-(Z-b.cz)*dx<0?-1:1;
  if(f.sourceBuildingCollision(X+sign*dz/l*.4,Z-sign*dx/l*.4,.12))continue;
  at(X,Z,Math.atan2(sign*dz,-sign*dx));
  const y=top-platform;
  if(y<2.3)continue;
  face(0,.025,l,.32,0x786e60,.035);
  face(0,y-.17,l,.173,wood,.076);
  if(b.illustrative&&style?.variant==='gable'&&l<6.12){
   for(let j=-1;j<=1;j++)face(j*.29,y+.19,.21,.16,0x443f37,.035);
  }
  const panes=clamp(Math.floor(l/3.2),1,4);
  for(let j=0;j<panes;j++)pane(l*((j+.5)/panes-.5),1.03,1.22,1.02);
  if(y>4.8)pane(0,3.42,1.62,1.01)
 }
 at();return true
}
// Continuous road-space phase, independent of which detail cell loads first.
function roadside1013(x0,z0,low,env){
 const f=Fusion108,tx=Math.floor(x0/256),tz=Math.floor(z0/256);
 const owns=(x,z)=>x>=x0&&x<x0+32&&z>=z0&&z<z0+32&&!inside1012(x,z,-.55)&&x*x+z*z<4997**2;
 const free=(x,z,r)=>!inside1012(x,z,-r)&&f.roadClear(x,z,r)&&!f.sourceBuildingCollision(x,z,r)&&env.colorAt(x,z)!==0x6c9ca9;
 const lamps=[];let trees=0,fixtures=0;at();
 for(const e of f.network.tiles.get(tx+':'+tz)||[]){
  if(e.flags&12||e.length<1||e.width<1.45)continue;
  const u=e.dx/e.length,v=e.dz/e.length,w=e.width*.5;
  const pt=(t,k=0,h=0)=>P(e.ax+u*t-v*k,h,e.az+v*t+u*k);
  const n=Math.ceil(e.length/8);
  const lo=(x0+16-e.ax)*u+(z0+16-e.az)*v;
  if(abs((x0+16-e.ax)*v-(z0+16-e.az)*u)>24||lo< -24||lo>e.length+24)continue;
  for(let j=Math.max(0,Math.floor((lo-24)*n/e.length));j<Math.min(n,Math.ceil((lo+24)*n/e.length));j++){
   const a=e.length*j/n,b=e.length*(j+1)/n,t=(a+b)*.5,X=e.ax+u*t,Z=e.az+v*t;
   if(!owns(X,Z))continue;
   const profile=streetProfile109At(e,X,Z),rural=profile?.surface==='dirt'||e.kind==='track';
   const strip=(s,y,k,d,col)=>quad(pt(a,k*s,y),pt(b,k*s,y),pt(b,d*s,y),pt(a,d*s,y),col);
   for(const side of [-1,1]){
    const X1=X-side*v*(w+.41),Z1=Z+side*u*(w+.41);
    if(!free(X1,Z1,.13))continue;
    const drain=profile?.verge==='drain'||(!rural&&w>=1.5&&hash103(+e.way)<.65);
    surfaceKind7=4;strip(side,.036,w-.07,w+(rural?1.05:.76),0xb4936d);surfaceKind7=0;
    if(drain){
     strip(side,.065,w+.21,w+.65,0x5a574c);strip(side,.073,w+.59,w+.74,0xaca591);
     if(j%2===0)quad(pt(t-.83,side*(w+.09),.099),pt(t+.83,side*(w+.09),.099),pt(t+.83,side*(w+.78),.099),pt(t-.83,side*(w+.78),.099),0xb2ac9a)
    }
    const k=side*(w+1.02+hash103(e.id+side+j)*.68),A=X-v*k,B=Z+u*k;
    if(hash103(e.id*131+j+side*113)<(rural?.97:.53)&&free(A,B,.51)){
     seed=(e.id*127+side*4901+j*9)>>>0;plant(A,B,rn(.58,1.38));
     if(!low||rural)plant(A+.36,B+.27,.81)
    }
   }
   if(w>2.87&&b-a>3&&!rural&&(a>3||f.network.nodes[e.a].out.length<3)&&(e.length-b>3||f.network.nodes[e.b].out.length<3)){
    quad(pt(t-1.3,-.058,.153),pt(t+1.3,-.058,.153),pt(t+1.3,.058,.153),pt(t-1.3,.058,.153),0xeddab0)
   }
  }
  if(e.length<9)continue;
  const spans=Math.max(1,Math.round(e.length/24)),side=hash103(+e.way)>.5?1:-1;
  const pole=t=>{
   const k=side*(w+.95),X=e.ax+u*t-v*k,Z=e.az+v*t+u*k;
   return free(X,Z,.18)?P(X,6.08,Z):null
  };
  for(let i=0;i<spans;i++){
   const s=e.length*i/spans;
   if(!owns(e.ax+u*s,e.az+v*s))continue;
   const a=pole(s),b=pole(s+e.length/spans);
   if(!a)continue;fixtures++;
   rod(P(a[0],-.17,a[2]),a,.127,.079,0x746e65,low?4:5);
   const off=(h,d)=>[a[0]+v*d,a[1]+h,a[2]-u*d];
   rod(off(-.28,-.48),off(-.28,.48),.053,.053,0x4d4740,4);
   if(e.kind!=='track'&&(w>2.7||i%2===0)){
    const t=side*1.33;
    rod(off(-1,0),off(-.72,t),.047,.046,0x464c48,4);
    surfaceKind7=5;
    rod(off(-.74,t),off(-.74,t+side*.52),.124,.124,0xffe4ad,low?3:4);
    surfaceKind7=0;lamps.push(off(-.94,t+side*.25))
   }
   if(!b)continue;
   for(const h of [-.26,.22]){
    const wire=t=>[mix(a[0],b[0],t)+v*h,mix(a[1],b[1],t)-.21-.62*sin(t*PI)+h*.39,mix(a[2],b[2],t)-u*h];
    const steps=low?3:5;
    for(let j=0;j<steps;j++)rod(wire(j/steps),wire((j+1)/steps),.017,.017,0x3b3731,3)
   }
   if(i===spans-1)rod(P(b[0],-.1,b[2]),b,.122,.079,0x746e65,low?4:5)
  }
 }
 // Jittered 8m lattice avoids placing all trees at one end of a long road.
 for(let i=4;i<32;i+=8)for(let j=4;j<32;j+=8){
  seed=Math.imul(x0+i,73856093)^Math.imul(z0+j,19349663);
  const x=x0+i+rn(-1.8,1.8),z=z0+j+rn(-1.8,1.8);
  if(!owns(x,z)||!free(x,z,1.14))continue;
  const use=env.colorAt(x,z),q=f.nearestRoad(x,z,32),profile=q&&streetProfile109At(q.e,x,z);
  const grove=use===0x78956d||use===0x8ca27b||profile?.canopy==='dense';
  if([0xa4b78d,0xc0b690,0xb2ba91,0xa4b38a,0x9eaa91].includes(use)&&(!q||q.d>q.e.width*.5+4))continue;
  const density=grove ? .95 : q&&q.d<13 ? .81 : q ? .47 : .29;
  if(rand()>density)continue;
  const dense=grove||q&&q.d<10;
  const H=rn(4.9,9.2),r=rn(2.35,3.71);
  spot(x+.61,z-.35,r*.81,r*.65,0x777f46,.017,7);
  if(low&&!dense){
   rod(P(x,0,z),P(x,H*.77,z),.19,.083,0x73533f,4);
   blob(x,H*.8,z,r,H*.31,r,0x59853c,5)
  }else{
   const variant=hash103(Math.floor(x*139+z*47));
   if(rand()<.14&&dense)banana(x,z,3.32);
   else if(variant<.22&&dense){
    // Slender, leaning palms and paired fronds share the leaf shader.
    const X=x+variant*2.2,Z=z-.32;
    rod(P(x,-.11,z),P(X,H,Z),.154,.086,0x816248,5);
    surfaceKind7=6;
    for(let l=0;l<10;l++){
     const a=l*2.4+x,dx=sin(a),dz=cos(a),len=r*(.58+.19*(l%3)),h=H+(l%2)*.28;
     const mid=P(X+dx*len*.53,h+.41,Z+dz*len*.53);
     const A=[mid[0]+.32*dz,mid[1],mid[2]-.32*dx],B=[mid[0]-.32*dz,mid[1],mid[2]+.32*dx];
     const col=[0x547530,0x789b42,0x437630][l%3];
     tri(P(X,H-.06,Z),A,B,col);tri(A,P(X+dx*len,h-.79,Z+dz*len),B,tone(col,.87))
    }
    surfaceKind7=0
   }else tree(x,z,H,variant>.73?r*.84:r)
  }
  if(dense&&(!low||hash103(i*131+j)<.52)){plant(x+.64,z-.48,1.22);if(!low)plant(x-.57,z+.81,.96)}
  trees++
 }
 return {trees,fixtures,lamps}
}
function streetStream1013(T,parent,material,env){
 const live=new Map(),sun=districtShadow1013(material);
 let stamp='',queue=[],lastX=NaN,lastZ=NaN,bytes=0;
 const cache=new Map();
 function evict(){
  const [key,tile]=cache.entries().next().value;bytes-=tile.cost;cache.delete(key);drop(tile)
 }
 function retain(o,low){
  if(!o.mesh||o.low!==low)return drop(o);
  parent.remove(o.mesh);
  const a=o.mesh.geometry.attributes;
  o.cost=a.position.array.byteLength+a.pigment.array.byteLength;
  bytes+=o.cost;cache.set(o.k,o);
  while(cache.size>(low?8:16)||bytes>(low?1800000:4500000))evict()
 }
 const drop=o=>{if(o.mesh){parent.remove(o.mesh);o.mesh.geometry.dispose()}};
 const clear=()=>{while(cache.size)evict();sun.reset();lamps1014.length=vendors1014.length=0;for(const o of live.values())drop(o);live.clear();queue=[];stamp=''};
 function update(c,low,range,stats){
  const x=c.x,z=c.z,alt=Math.max(0,c.y-height1012(x,z));
  const R=Math.min(range,low?(range<=75?47:64):92),key=[Math.floor(x/8),Math.floor(z/8),low,R,Math.floor(alt/25)].join(':');
  if(key!==stamp){
   const step=Math.hypot(x-lastX,z-lastZ),lead=step>0&&step<28?(12+Math.min(12,Math.abs(speed)*.72))/step:0;
   const px=lead?(x-lastX)*lead:0,pz=lead?(z-lastZ)*lead:0;
   lastX=x;lastZ=z;stamp=key;queue=[];
   if(step>120||alt>160)while(cache.size)evict();
   for(const [k,o] of live){
    const d=Math.hypot(o.x-x,o.z-z);
    if(d>R+68||low!==o.low||alt>160){if(step<120&&alt<=160)retain(o,low);else drop(o);live.delete(k)}
    else if(o.mesh)o.mesh.visible=d<R+36
   }
   for(let i=Math.floor((x-R)/32)-1;i<=Math.floor((x+R)/32)+1;i++)
   for(let j=Math.floor((z-R)/32)-1;j<=Math.floor((z+R)/32)+1;j++){
    const X=i*32+16,Z=j*32+16,d=Math.hypot(X-x,Z-z),k=i+':'+j;
    if(alt>160||d>R+24||inside1012(X,Z,16)||Math.hypot(X,Z)>5023||live.has(k))continue;
    queue.push({k,x:X,z:Z,d:d<30?d:Math.max(30,Math.hypot(X-x-px,Z-z-pz)),low,homes:0,residents:[]})
   }
   queue.sort((a,b)=>a.d-b.d)
  }
  // At most one cell per frame. Nearest first even on a cold teleport.
  let fresh;
  if(queue.length){
   let o=queue.shift();const X=o.x-16,Z=o.z-16,cached=cache.get(o.k);
   if(cached){cache.delete(o.k);bytes-=cached.cost}
   if(cached&&cached.low===low){
    o=cached;o.mesh.visible=true;stats.cacheHits16=(stats.cacheHits16||0)+1
   }else{
   if(cached)drop(cached);
   o.mesh=mesh1013(T,material,X,Z,()=>{
    const rows=Fusion108.collisionTiles.get(Math.floor(X/64)+':'+Math.floor(Z/64));
    o.blocks=rows.filter(b=>b.cx>=X&&b.cx<X+32&&b.cz>=Z&&b.cz<Z+32&&!(b.flags&8));
    for(const b of o.blocks)if(frontage1013(b,low,o.residents))o.homes++;
    Object.assign(o,roadside1013(X,Z,low,env))
   });
   }
   if(o.mesh){o.mesh.name='V10.16 · '+o.k;parent.add(o.mesh)}
   live.set(o.k,o);fresh=o
  }
  lamps1014.length=vendors1014.length=0;
  for(const o of live.values())if(o.mesh?.visible){
   lamps1014.push(...o.lamps);vendors1014.push(...o.residents)
  }
  sun.update(x,z,live,fresh);
  stats.cacheBytes16=bytes;stats.pendingDetails=queue.length;stats.districtCells=live.size;
  stats.nearBuildings=stats.trees1013=stats.poles1013=stats.nearVertices=0;
  for(const o of live.values())if(o.mesh?.visible){stats.nearBuildings+=o.homes;stats.trees1013+=o.trees;stats.poles1013+=o.fixtures;stats.nearVertices+=o.mesh.geometry.attributes.position.count}
 }
 return {clear,update}
}
// Reuse the V10.7 sun projection. Only fresh geometry is stamped on
// normal frames. A moving 192 m window keeps the GPU cost at 144 KiB.
function districtShadow1013(material){
 const map=material.uniforms.blockShade.value,buf=map.image.data,origin=material.uniforms.blockOrigin.value,N=384;
 function add(o){
  const tri=(a,b,c)=>raster((a[0]+a[1]*.53-origin.x)*2,(a[2]-a[1]*.32-origin.y)*2,a[1]*4+80,
   (b[0]+b[1]*.53-origin.x)*2,(b[2]-b[1]*.32-origin.y)*2,b[1]*4+80,
   (c[0]+c[1]*.53-origin.x)*2,(c[2]-c[1]*.32-origin.y)*2,c[1]*4+80,0,N,N,buf,true,true);
  for(const b of o.blocks){
   const top=height1012(b.cx,b.cz)+b.h-.46;
   const h=b.p.map(([x,z])=>[x,top,z]);
   for(let i=0;i<h.length;i++){
    const a=h[i],d=h[(i+1)%h.length],q=[a[0],top-b.h,a[2]],r=[d[0],top-b.h,d[2]];
    tri(q,a,d);tri(q,d,r);if(i>0&&i<h.length-1)tri(h[0],a,d)
   }
  }
  const geo=o.mesh?.geometry;if(!geo)return;
  const p=geo.attributes.position.array,col=geo.attributes.pigment.array;
  const A=[0,0,0],B=[0,0,0],C=[0,0,0];
  for(let i=0,j=3;i<p.length;i+=9,j+=12){
   if(col[j]!==6&&col[j]!==7&&col[j]!==10&&col[j]!==8)continue;
   for(let k=0;k<3;k++){A[k]=p[i+k];B[k]=p[i+3+k];C[k]=p[i+6+k]}
   tri(A,B,C)
  }
 }
 return {
  reset(){origin.set(1e5,1e5)},
  update(x,z,live,fresh){
   if(abs(x-origin.x-96)>31||abs(z-origin.y-96)>31){
    origin.set(Math.round(x/32)*32-96,Math.round(z/32)*32-96);buf.fill(0);
    for(const o of live.values())add(o)
   }else if(fresh)add(fresh);else return;
   map.needsUpdate=true
  }
 }
}
// A measured lane can meet the cut between two authored streets. Give
// the pavement a rounded apron instead of a sharp, square edge. No new
// through-route or physical wall is implied by these landscaped ends.
function aprons1013(){
 const visited=new Set();
 for(let tx=-3;tx<=2;tx++)for(let tz=-3;tz<=2;tz++){
  if(tx!==-3&&tx!==2&&abs(tz)<2)continue;
  for(const e of Fusion108.network.tiles.get(tx+':'+tz)||[]){
   if(visited.has(e.id)||e.flags&4||inside1012(e.ax,e.az)===inside1012(e.bx,e.bz))continue;
   visited.add(e.id);
   const factor=inside1012(e.ax,e.az)?1:-1;
   const dx=e.dx*factor,dz=e.dz*factor,X=factor>0?e.ax:e.bx,Z=factor>0?e.az:e.bz;
   const u=dx?((dx>0?528:-672)-X)/dx:Infinity,v=dz?((dz>0?528:-528)-Z)/dz:Infinity;
   const t=Math.min(u,v),x=X+dx*t,z=Z+dz*t;
   if(links1012.some(([id,w,p])=>Math.hypot(p[0]-x,p[1]-z)<w+e.width/2+1.25))continue;
   const sx=u<v?Math.sign(dx):0,sz=u<v?0:Math.sign(dz);
   const width=Math.min(e.width*.95,e.width*.5*e.length/abs(sx*dx+sz*dz)),length=Math.min(6,width*1.55);
   if(occupied(x-sx*length*.5,z-sz*length*.5,width)||segments.some(([a,b,c,d,h])=>distLine(x,z,a,b,c,d)<width+h))continue;
   const pt=(a,h)=>P(x+sz*width*cos(a)-sx*length*sin(a),h,z-sx*width*cos(a)-sz*length*sin(a));
   const color=e.flags&8?0x94858b:e.width>5.25?0x616368:0xb9ad99;
   groundPass=true;
   for(let j=0;j<10;j++)tri(P(x,.13,z),pt(j*PI/10,.13-.093*sin(j*PI/10)),pt((j+1)*PI/10,.13-.093*sin((j+1)*PI/10)),color);
   groundPass=false;
   for(const side of [-1,1]){
    const X=x+sz*(width+1)*side-sx*length*.76,Z=z-sx*(width+1)*side-sz*length*.76;
    if(inside1012(X,Z,1)&&!occupied(X,Z,1)&&!segments.some(([a,b,c,d,h])=>distLine(X,Z,a,b,c,d)<h+1))plant(X,Z,1.33)
   }
  }
 }
}

'use strict';
let bench105=null,lost105=false,result105='',cap105=0,due105=0;
// Source-world physical-device diagnostic. Uses real gameplay main draws,
// not an automatic camera or software submit-only count. User moves manually.
let sourceBench1011=null;
function beginSourceBench1011(duration=60000){
 if(!fusionActive108()||onHome||!gpu||!gl||sourceBench1011)return false;
 hide();const target=gpu,original=target.render,begin=performance.now(),b={target,original,begin,last:0,gaps:[],calls:0,tris:0,peakTiles:0,peakQueue:0,x:pos.x,z:pos.z,travel:0,quality:quality6,timer:null};
 const wrapper=function(...args){const result=original.apply(this,args);if(sourceBench1011!==b||rearPass101||document.hidden)return result;const now=performance.now();if(b.last){const gap=now-b.last;if(gap>0&&Number.isFinite(gap)){b.gaps.push(gap);const info=this.renderer.info.render;b.calls+=info.calls;b.tris+=info.triangles;const s=this.outer108?.stats;b.peakTiles=Math.max(b.peakTiles,s?.activeTiles||0);b.peakQueue=Math.max(b.peakQueue,(s?.pendingTiles||0)+(s?.pendingDetails||0));const d=Math.hypot(pos.x-b.x,pos.z-b.z);if(d<100)b.travel+=d}}b.last=now;b.x=pos.x;b.z=pos.z;return result};
 b.wrapper=wrapper;sourceBench1011=b;target.render=wrapper;
 const indicator=$('#benchmark105');indicator.hidden=false;indicator.textContent='Hentikan uji HP · 0 / '+Math.round(duration/1000)+' dtk';indicator.onclick=()=>stopSourceBench1011(false);
 b.timer=setInterval(()=>{if(sourceBench1011!==b)return;if(document.hidden||onHome||!fusionActive108()||gpu!==target||quality6!==b.quality){stopSourceBench1011(false);return}const elapsed=performance.now()-begin;if(elapsed>=duration)stopSourceBench1011(true);else indicator.textContent='Hentikan uji HP · '+Math.floor(elapsed/1000)+' / '+Math.round(duration/1000)+' dtk'},250);
 return true
}
function stopSourceBench1011(report){
 const b=sourceBench1011;if(!b)return null;sourceBench1011=null;clearInterval(b.timer);if(b.target.render===b.wrapper)b.target.render=b.original;
 $('#benchmark105').hidden=true;dirty=true;
 if(!report||!b.gaps.length)return null;
 const n=b.gaps.length,elapsed=b.gaps.reduce((a,v)=>a+v,0),slow=Math.max(1,Math.ceil(n*.01)),sorted=[...b.gaps].sort((a,z)=>z-a),low=1000*slow/sorted.slice(0,slow).reduce((a,v)=>a+v,0),fps=n*1000/elapsed;
 const result={fps,low,elapsed,n,travel:b.travel,quality:b.quality,draws:b.calls/n,triangles:b.tris/n,peakTiles:b.peakTiles,peakQueue:b.peakQueue,width:W,height:H};window.lastSourceBench1011=result;
 result105='Peta 5 km · '+b.quality+' · '+fps.toFixed(1)+' fps · 1% low '+low.toFixed(1)+' · '+(elapsed/n).toFixed(1)+' ms · '+Math.round(b.calls/n)+' draw calls · '+Math.round(b.tris/n)+' segitiga · '+W+'×'+H+' · '+b.travel.toFixed(0)+' m bergerak';
 phone105(9);return result
}

// Fixed benchmark paths avoid changing the tested camera every run; V10.7 geometry only.
function benchmarkPoint108(path,t){
 let total=0;const lengths=[];
 for(let i=1;i<path.length;i++){const a=path[i-1],b=path[i],d=Math.hypot(b[0]-a[0],b[1]-a[1]);lengths.push(d);total+=d}
 let left=Math.max(0,Math.min(1,t))*total;
 for(let i=0;i<lengths.length;i++){const d=lengths[i];if(d>0&&(left<=d||i===lengths.length-1)){const a=path[i],b=path[i+1],u=Math.min(1,left/d);return {x:a[0]+(b[0]-a[0])*u,z:a[1]+(b[1]-a[1])*u,yaw:Math.atan2(b[0]-a[0],a[1]-b[1])}}left-=d}
 return {x:path.at(-1)[0],z:path.at(-1)[1],yaw:0};
}
function beginBench105(kind='gang'){
 if(fusionActive108()){beginSourceBench1011(60000);return}
 const route=kind==='vida'?[...sili,...tirta.slice(1)]:kind==='timur'?routes102[2][2]:null;
 hide();resetInput();speed=0;pilot=false;
 if(!gl)slowCPU105=0;
 idle106=due105=0;bench105={start:0,last:0,frames:[],calls:0,tris:0,elapsed:0,route,label:route?(kind==='vida'?'Siliwangi–Tirta Utama':'Jalan sekolah timur'):'Gang rumah hijau'};
 $('#benchmark105').textContent='Hentikan uji · 0 / 60 dtk';
 $('#benchmark105').hidden=false;$('#benchmark105').onclick=()=>stopBench105(false)
}
function stopBench105(report){
 const b=bench105;bench105=null;dirty=true;$('#benchmark105').hidden=true;
 if(!report)return;
 const frames=b.frames.sort((a,b)=>b-a),n=frames.length,slow=Math.ceil(n/100);
 if(!n)return;
 const low=1000*slow/frames.slice(0,slow).reduce((a,b)=>a+b,0);
 result105=b.label+' · '+(n*1000/b.elapsed).toFixed(1)+' fps · 1% low '+low.toFixed(1)+' · '+(b.elapsed/n).toFixed(1)+' ms per frame · '+(gl?Math.round(b.calls/n)+' draw calls · '+Math.round(b.tris/n)+' segitiga':'Canvas')+' · '+W+'×'+H;
 phone105(9)
}
function benchFrame105(now,dt){
 const b=bench105;
 if(!b.last)b.last=now;
 const d=now-b.last;b.last=now;b.elapsed+=d;dt=Math.min(.1,d*.001);
 const t=Math.min(1,b.elapsed/60000),z=-21+t*120;
 townTime+=dt;tickTraffic7(dt);
 const p=b.route?benchmarkPoint108(b.route,t):null;
 const c=p?{...p,y:level(p.z,p.x)+1.62,pitch:-.08,zoom:1}:{x:-.43+.2*sin(t*27),z,y:level(z,0)+1.62,yaw:PI-.47*cos(14*t),pitch:-.08,zoom:1};
 draw(c,true);
 if(d>0){
  b.frames.push(d);
  if(gl){const info=gpu.renderer.info.render;b.calls+=info.calls;b.tris+=info.triangles}
 }
 $('#benchmark105').textContent='Hentikan uji · '+Math.floor(t*60)+' / 60 dtk';
 if(t===1)stopBench105(true)
}
function skip105(now){
 const tier=tier103();
 // An automatic low tier must still be able to measure recovery above 30 Hz.
 const probing=(quality6==='auto'||quality6==='mid'&&fusionActive108())&&gl&&tier===0&&now%6500<580;
 const limit=economy107()?30:cap105||(probing?60:rates106[tier]);
 const fps=!bench105&&!stats9&&idle106>4?Math.min(limit,20):limit;
 if(!fps||shutter9)return false;
 const period=1000/fps;
 if(now<due105-1)return true;
 due105=(due105&&now-due105<period?due105:now)+period;return false
}
// On software rendering only, memoize a coarse mesh for the visible street.
// Keep full geometry when stopped, in photos and when a WebGL context is available.
let fast105=false,slowCPU105=0;
const lite105=new Map();
function simplify105(g,distance){
 // Two independent cache entries share the source. Limit temporary RAM by
 // both cell count and bytes, even on long drives between dense streets.
 let compact=lite105.get(g);
 const far=distance>(quality6==="eco"?10:14);
 if(!compact){compact=[];lite105.set(g,compact)}
 const slot=far?1:0;
 if(compact[slot])return compact[slot];
 const a=g.data,keep=[],limit=far?.118:.0064;
 for(let i=0;i<a.length;i+=10){
  const x=a[i+3]-a[i],y=a[i+4]-a[i+1],z=a[i+5]-a[i+2],u=a[i+6]-a[i],v=a[i+7]-a[i+1],w=a[i+8]-a[i+2];
  const area=(x*v-y*u)**2+(y*w-z*v)**2+(z*u-x*w)**2;
  if(area>limit||g.mat[i/10]===15||(!far&&area>.0007&&Math.max(x*x+y*y+z*z,u*u+v*v+w*w)>.96))keep.push(i)
 }
 const mesh={data:new Float32Array(keep.length*10),mat:new Uint8Array(keep.length)};
 for(let j=0;j<keep.length;j++){
  const i=keep[j];for(let k=0;k<10;k++)mesh.data[j*10+k]=a[i+k];
  mesh.mat[j]=g.mat[i/10]
 }
 mesh.bounds=bounds107(mesh.data);
 compact[slot]=mesh;liteBytes106+=mesh.data.byteLength+mesh.mat.byteLength+mesh.bounds.byteLength;
 while(lite105.size>224||liteBytes106>7e6&&lite105.size>1){
  const k=lite105.keys().next().value;
  for(const m of lite105.get(k))if(m)liteBytes106-=m.data.byteLength+m.mat.byteLength+m.bounds.byteLength;
  lite105.delete(k)
 }
 return mesh
}
let liteBytes106=0;
function software105(){
 const dest=new Uint32Array(buffer.data.buffer),lit=light6(),red=lit.rgb[0],green=lit.rgb[1],blue=lit.rgb[2];
 const lamp=beam101(),s=cam.x+TX,t=cam.z+TZ;
 for(let y=0;y<H;y++){
  const v=(y-CY)/fx,dy=sp-cp*v,hz=cp+sp*v;
  let dx=-CX*cz/fx+hz*sx,dz=-CX*sx/fx-hz*cz;
  for(let x=0,i=y*W;x<W;x++,i++,dx+=cz/fx,dz+=sx/fx){
   let a=pixels[i];
   if(!depth[i]){
    a=clouds7?skyPixel7(dx,dy,dz,lit):0x92c9de
   }else if((a>>>24)!==13){
    const d=1/depth[i],h=cam.y+dy*d,X=s+dx*d,Z=t+dz*d;
    const j=((X+.53*h)*K|0)+((Z-.32*h)*K|0)*S;
    const shadeHere=X>0&&X<168&&Z>0&&Z<168&&shade[j]>h*12+2.2;
    const add=(lamp&&d<27?lit.night*lux101(lamp,X-TX,h,Z-TZ):0)+(lit.night&&play105.lamp&&h<5.72&&abs(X-TX-5.75)<3.91&&abs(Z-TZ+2.5)<8.12?.38*lit.night:0);
    a=rgb((a>>16&255)*(shadeHere?.72:1.12)*red+add*159,(a>>8&255)*(shadeHere?.78:1.08)*green+add*131,(a&255)*(shadeHere?.87:1.03)*blue+add*83)
   }
   dest[i]=0xff000000|(a&255)<<16|(a&65280)|(a>>16&255)
  }
 }
 ctx.putImageData(buffer,0,0)
}
// Small nearby triangles are submitted in modelling order. Reject contiguous
// groups outside the camera pyramid before transforming individual vertices.
function bounds107(data){
 const boxes=new Float32Array(Math.ceil(data.length/160)*4);
 for(let i=0,b=0;i<data.length;i+=160,b+=4){
  let x=Infinity,y=x,z=x,X=-x,Y=-x,Z=-x;
  for(let n=i;n<Math.min(i+160,data.length);n+=10)for(let q=n;q<n+9;q+=3){
   const u=data[q],v=data[q+1],w=data[q+2];
   if(u<x)x=u;if(u>X)X=u;if(v<y)y=v;if(v>Y)Y=v;if(w<z)z=w;if(w>Z)Z=w
  }
  boxes[b]=(X+x)*.5;boxes[b+1]=(Y+y)*.5;boxes[b+2]=(Z+z)*.5;
  boxes[b+3]=.5*Math.sqrt((X-x)**2+(Y-y)**2+(Z-z)**2)+.001
 }
 return boxes
}
function outside107(b,i,x,y,z){
 const a=b[i]-x,h=b[i+1]-y,v=b[i+2]-z,r=b[i+3];
 const d=a*sx-v*cz,u=d*cp+h*sp;
 return u+r<.08||abs(a*cz+v*sx)*fx>CX*u+r*Math.sqrt(CX*CX+fx*fx)||
  abs(d*sp-h*cp)*fx>CY*u+r*Math.sqrt(CY*CY+fx*fx)
}

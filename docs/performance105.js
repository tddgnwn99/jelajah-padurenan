'use strict';
let bench105=null,lost105=false,result105='',cap105=0,due105=0;
function beginBench105(){
 hide();resetInput();speed=0;pilot=false;
 if(!gl)slowCPU105=0;
 idle106=due105=0;bench105={start:0,last:0,frames:[],calls:0,tris:0,elapsed:0};
 $('#benchmark105').textContent='Hentikan uji · 0 / 60 dtk';
 $('#benchmark105').hidden=false;$('#benchmark105').onclick=()=>stopBench105(false)
}
function stopBench105(report){
 const b=bench105;bench105=null;dirty=true;$('#benchmark105').hidden=true;
 if(!report)return;
 const frames=b.frames.sort((a,b)=>b-a),n=frames.length,slow=Math.ceil(n/100);
 if(!n)return;
 const low=1000*slow/frames.slice(0,slow).reduce((a,b)=>a+b,0);
 result105=(n*1000/b.elapsed).toFixed(1)+' fps · 1% low '+low.toFixed(1)+' · '+(b.elapsed/n).toFixed(1)+' ms per frame · '+(gl?Math.round(b.calls/n)+' draw calls · '+Math.round(b.tris/n)+' segitiga':'Canvas')+' · '+W+'×'+H;
 phone105(9)
}
function benchFrame105(now,dt){
 const b=bench105;
 if(!b.last)b.last=now;
 const d=now-b.last;b.last=now;b.elapsed+=d;dt=Math.min(.1,d*.001);
 const t=Math.min(1,b.elapsed/60000),z=-21+t*120;
 townTime+=dt;tickTraffic7(dt);
 const c={x:-.43+.2*sin(t*27),z,y:level(z,0)+1.62,yaw:PI-.47*cos(14*t),pitch:-.08,zoom:1};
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
 const probing=quality6==='auto'&&gl&&tier===0&&now%6500<580;
 const limit=quality6==='low'?30:cap105||(probing?60:rates106[tier]);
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
 const far=distance>14;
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
 compact[slot]=mesh;liteBytes106+=mesh.data.byteLength+mesh.mat.byteLength;
 while(lite105.size>224||liteBytes106>7e6&&lite105.size>1){
  const k=lite105.keys().next().value;
  for(const m of lite105.get(k))if(m)liteBytes106-=m.data.byteLength+m.mat.byteLength;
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
    const add=lamp&&d<27?lit.night*lux101(lamp,X-TX,h,Z-TZ):0;
    a=rgb((a>>16&255)*(shadeHere?.72:1.12)*red+add*159,(a>>8&255)*(shadeHere?.78:1.08)*green+add*131,(a&255)*(shadeHere?.87:1.03)*blue+add*83)
   }
   dest[i]=0xff000000|(a&255)<<16|(a&65280)|(a>>16&255)
  }
 }
 ctx.putImageData(buffer,0,0)
}

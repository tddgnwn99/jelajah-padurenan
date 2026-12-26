'use strict';
const fs=require('fs'),zlib=require('zlib'),assert=require('node:assert/strict');
function surfacePixelAudit(path){
 const b=fs.readFileSync(path);assert.equal(b.toString('hex',0,8),'89504e470d0a1a0a');
 const w=b.readUInt32BE(16),h=b.readUInt32BE(20),depth=b[24],type=b[25];assert.equal(depth,8);assert.ok(type===2||type===6);assert.equal(b[28],0);
 const channels=type===2?3:4,parts=[];for(let i=8;i+12<=b.length;){const len=b.readUInt32BE(i),tag=b.toString('ascii',i+4,i+8);if(tag==='IDAT')parts.push(b.subarray(i+8,i+8+len));i+=12+len}
 const raw=zlib.inflateSync(Buffer.concat(parts)),stride=w*channels,rows=Buffer.alloc(h*stride);assert.equal(raw.length,h*(stride+1));
 const paeth=(a,b,c)=>{const p=a+b-c,A=Math.abs(p-a),B=Math.abs(p-b),C=Math.abs(p-c);return A<=B&&A<=C?a:B<=C?b:c};
 for(let y=0;y<h;y++){const at=y*(stride+1),filter=raw[at];for(let x=0;x<stride;x++){const l=x>=channels?rows[y*stride+x-channels]:0,u=y?rows[(y-1)*stride+x]:0,ul=y&&x>=channels?rows[(y-1)*stride+x-channels]:0;let p=0;if(filter===1)p=l;else if(filter===2)p=u;else if(filter===3)p=(l+u)>>1;else if(filter===4)p=paeth(l,u,ul);else assert.equal(filter,0);rows[y*stride+x]=(raw[at+1+x]+p)&255}}
 const colors=new Set(),ys=[];for(let y=Math.floor(.72*h);y<Math.floor(.88*h);y+=Math.max(1,Math.floor(h/100)))for(let x=Math.floor(.34*w);x<Math.floor(.43*w);x+=Math.max(1,Math.floor(w/100))){
  const i=y*stride+x*channels,r=rows[i],g=rows[i+1],b=rows[i+2];colors.add(r+','+g+','+b);ys.push((r+g+b)/3)
 }
 const m=ys.reduce((a,b)=>a+b,0)/ys.length,sd=Math.sqrt(ys.reduce((a,b)=>a+(b-m)**2,0)/ys.length);
 return {file:path,unique:colors.size,sd:+sd.toFixed(2),mean:+m.toFixed(2),visible:colors.size>=12&&sd>1.2};
}
const names=['desktop-fusion-kteknik-rider.png','desktop-fusion-pangkalan.png','desktop-fusion-vida.png','desktop-fusion-mirah4.png','mobile-fusion-pangkalan.png','mobile-fusion-mirah4.png'];
const results=names.map(n=>surfacePixelAudit('_qa/'+n));console.log('Actual screenshot road-band surface visibility',JSON.stringify(results));fs.writeFileSync('_qa/surface-pixels.json',JSON.stringify(results,null,2));assert.ok(results.every(x=>x.visible),'Source terrain or road screenshot missing visible textured surface');

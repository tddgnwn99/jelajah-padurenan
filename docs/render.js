'use strict';
const view=document.querySelector('#view'),PI=Math.PI,sin=Math.sin,cos=Math.cos,abs=Math.abs,clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),mix=(a,b,t)=>a+(b-a)*t;
let seed=8342;function rand(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
const rn=(a,b)=>mix(a,b,rand()), pick=a=>a[Math.floor(rand()*a.length)], rgb=(r,g,b)=>Math.min(255,r|0)<<16|Math.min(255,g|0)<<8|Math.min(255,b|0),tone=(c,t)=>rgb((c>>16)*t,(c>>8&255)*t,(c&255)*t);
const S=2048,TX=67,TZ=86,K=12,shade=new Uint8Array(S*S*2),westShade=shade.subarray(S*S),cells=new Map(),sky=0xd4ebdd;
let detail=0,shadow=true;
let crowd=null;
function tri(a,b,c,col,light=1){
 if(crowd){crowd.push(...a,...b,...c,tone(col,light));return}
 if(groundPass){liftTriangle(a,b,c,col,light);return}
 staticTri(a,b,c,col,light)
}
function staticTri(a,b,c,col,light){
 let x=(a[0]+b[0]+c[0])/3,z=(a[2]+b[2]+c[2])/3,id=Math.floor(x/10)+1000*Math.floor(z/10)+detail*1e6;
 let batch=cells.get(id);
 if(!batch){batch={x:Math.floor(x/10)*10+5,z:Math.floor(z/10)*10+5,r:0,h:0,d:detail,data:new Float32Array(320),mat:new Uint8Array(32),used:0};cells.set(id,batch)}
 for(let q of [a,b,c]){batch.r=Math.max(batch.r,abs(q[0]-batch.x),abs(q[2]-batch.z));batch.h=Math.max(batch.h,q[1])}
 let mat=0;
 if(col===0x599894)mat=2;
 else if(col===0x978c79)mat=3;
 else if(col===0xffecaf||col===0xfff1ac)mat=5;
 else if(groundPass&&[0x84817c,0x616368,0xb9ad99,0xc1ab93,0xb5a695,0xcfb799].includes(col))mat=1;
 else if(groundPass&&[0xab7353,0xb67e57,0xb99a6d,0xa88a61,0xbca074,0xb89668,0xae845f,0xb88d69,0xb38866,0xb6936f].includes(col))mat=4;
 else if((col>>8&255)>(col>>16)*1.13&&(col>>8&255)>(col&255)*1.35&&a[1]>3)mat=6;
 let ofs=batch.used*10;
 if(ofs===batch.data.length){
 let cap=Math.ceil(batch.used*1.4),data=new Float32Array(cap*10),meta=new Uint8Array(cap);
 data.set(batch.data);meta.set(batch.mat);batch.data=data;batch.mat=meta
 }
 let g=batch.data;
 g[ofs]=a[0];g[ofs+1]=a[1];g[ofs+2]=a[2];g[ofs+3]=b[0];g[ofs+4]=b[1];g[ofs+5]=b[2];g[ofs+6]=c[0];g[ofs+7]=c[1];g[ofs+8]=c[2];
 g[ofs+9]=tone(col,light);batch.mat[batch.used++]=mat;
 if(shadow&&Math.max(a[1],b[1],c[1])>.15){
 if(x< -51||z>71||z< -67||x>83)raster((a[0]+a[1]*.53+748)*2.22,(a[2]-.32*a[1]+360)*2.22,a[1]*12,(b[0]+b[1]*.53+748)*2.22,(b[2]-.32*b[1]+360)*2.22,b[1]*12,(c[0]+c[1]*.53+748)*2.22,(c[2]-.32*c[1]+360)*2.22,c[1]*12,0,S,S,westShade,true);
 if(x> -80&&z<98)raster((a[0]+a[1]*.53+TX)*K,(a[2]-.32*a[1]+TZ)*K,a[1]*12,(b[0]+b[1]*.53+TX)*K,(b[2]-.32*b[1]+TZ)*K,b[1]*12,(c[0]+c[1]*.53+TX)*K,(c[2]-.32*c[1]+TZ)*K,c[1]*12,0,S,S,shade,true)}
}
function quad(a,b,c,d,col,l){tri(a,b,c,col,l);tri(a,c,d,col,l)}
let peopleGL;
let buffer,depth,W,H,fx,CX,CY,ctx,gl,gpu,canvas=document.createElement('canvas'),sx,cz,sp,cp,cam;
function raster(x0,y0,v0,x1,y1,v1,x2,y2,v2,col,w,h,buf,bake){
 if(y1<y0){let t=y1;y1=y0;y0=t;t=x1;x1=x0;x0=t;t=v1;v1=v0;v0=t}
 if(y2<y0){let t=y2;y2=y1;y1=y0;y0=t;t=x2;x2=x1;x1=x0;x0=t;t=v2;v2=v1;v1=v0;v0=t}
 else if(y2<y1){let t=y1;y1=y2;y2=t;t=x1;x1=x2;x2=t;t=v1;v1=v2;v2=t}
 let ys=Math.max(0,Math.ceil(y0)),ye=Math.min(h,Math.ceil(y2));if(ys>=ye)return;
 let dx=(x2-x0)/(y2-y0),dv=(v2-v0)/(y2-y0),dd=(v1-v0-(y1-y0)*dv)/(x1-x0-(y1-y0)*dx);
 if(!Number.isFinite(dd))return;
 let left=(x1-x0)/(y1-y0),right=(x2-x1)/(y2-y1);
 for(let y=ys;y<ye;y++){
 let a=x0+dx*(y-y0),b=y<y1?x0+left*(y-y0):x1+right*(y-y1);
 let start=Math.max(0,Math.ceil(Math.min(a,b))),end=Math.min(w,Math.ceil(Math.max(a,b)));
 let v=v0+dv*(y-y0)+dd*(start-a),i=y*w+start;
 if(bake){for(let x=start;x<end;x++,i++,v+=dd)if(v>buf[i])buf[i]=Math.min(255,v+.5)}
 else for(let x=start;x<end;x++,i++,v+=dd)if(v>buf[i]){buf[i]=v;pixels[i]=col}
 }
}
let pixels;
const tmp=new Float64Array(18);
function drawCell(g){
 let a=g.data,m=tmp,xx=cam.x,yy=cam.y,zz=cam.z;
 for(let i=0;i<a.length;i+=10){
 let front=0,mask=15;
 for(let j=0;j<9;j+=3){
 let x=a[i+j]-xx,y=a[i+j+1]-yy,z=a[i+j+2]-zz,u=x*cz+z*sx,d=x*sx-z*cz,v=d*sp-y*cp,w=d*cp+y*sp;
 m[j]=u;m[j+1]=v;m[j+2]=w;
 if(w>.08)front++;
 mask&=(u*fx<-CX*w?1:0)|(u*fx>CX*w?2:0)|(v*fx<-CY*w?4:0)|(v*fx>CY*w?8:0)
 }
 if(!front||mask)continue;
 if(front===3){
 let a0=1/m[2],a1=1/m[5],a2=1/m[8];
 raster(CX+m[0]*fx*a0,CY+m[1]*fx*a0,a0,CX+m[3]*fx*a1,CY+m[4]*fx*a1,a1,CX+m[6]*fx*a2,CY+m[7]*fx*a2,a2,a[i+9],W,H,depth,false)
 }else{
 let out=[];for(let j=0;j<9;j+=3){let k=(j+3)%9,u=m[j+2],v=m[k+2];if(u>=.08)out.push(CX+m[j]*fx/u,CY+m[j+1]*fx/u,1/u);if((u>=.08)!=(v>=.08)){let t=(.08-u)/(v-u);out.push(CX+mix(m[j],m[k],t)*fx/.08,CY+mix(m[j+1],m[k+1],t)*fx/.08,12.5)}}
 for(let j=6;j<out.length;j+=3)raster(out[0],out[1],out[2],out[j-3],out[j-2],out[j-1],out[j],out[j+1],out[j+2],a[i+9],W,H,depth,false)
 }
 }
}
let bgDepth,bgColor,bgKey='',lastRect=null;
function damage(data){
 if(!data.length)return null;
 let left=W,top=H,right=0,bottom=0;
 for(let i=0;i<data.length;i+=10){
 for(let j=i;j<i+9;j+=3){
 const a=data[j]-cam.x,b=data[j+1]-cam.y,c=data[j+2]-cam.z,d=a*sx-c*cz,w=d*cp+b*sp;
 if(w<.08)return [0,0,W,H];
 const x=CX+(a*cz+c*sx)*fx/w,y=CY+(d*sp-b*cp)*fx/w;
 left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y)
 }}
 return [Math.max(0,Math.floor(left)-2),Math.max(0,Math.floor(top)-2),Math.min(W,Math.ceil(right)+2),Math.min(H,Math.ceil(bottom)+2)]
}
let movingFog=.0095;
function finish(rect=[0,0,W,H]){
 let [x0,y0,x1,y1]=rect;
 if(x0>=x1||y0>=y1)return;
 const lit=light6(),cr=lit.rgb[0],cg=lit.rgb[1],cb=lit.rgb[2],fr=lit.fog[0]*255,fg=lit.fog[1]*255,fb=lit.fog[2]*255;let dest=new Uint32Array(buffer.data.buffer),ux=cam.x+TX,uz=cam.z+TZ;
 for(let y=y0;y<y1;y++){let i=y*W+x0;
 let v=(y-CY)/fx,sy=sp-cp*v,hz=cp+sp*v,skyT=clamp(sy*1.42,0,1),bg=rgb(214-111*skyT,234-49*skyT,230-3*skyT);
 let dx=(x0-CX)*cz/fx+hz*sx,dz=(x0-CX)*sx/fx-hz*cz;
 for(let x=x0;x<x1;x++,i++,dx+=cz/fx,dz+=sx/fx){
 let c=bg;
 if(depth[i]){
 let d=1/depth[i],h=cam.y+sy*d,X=ux+dx*d,Z=uz+dz*d,U=((X+.53*h)*K)|0,V=((Z-.32*h)*K)|0,j=U+V*S,th=h*12+1.95;
 if(U<2||U>=S-2||V<2||V>=S-2){
 U=((X+681+.53*h)*2.22)|0;V=((Z+274-.32*h)*2.22)|0;j=U+V*S+S*S;th+=(h>3?6:2.55)
 }
 let q=U<1||U>=S-1||V<1||V>=S-1?0:((shade[j]>th)+(shade[j+1]>th)+(shade[j+S]>th)+(shade[j+S+1]>th))*.25;
 let n=(((X*65|0)*1439^(Z*62|0)*3593^(h*97|0)*4327)&255)/255-.5;
 let l=1+n*(h<2.7?.121:.043)*clamp(1-d/39,0,1),f=clamp((d-9-cam.y*.86)*(movingFog),0,1);
 let a=pixels[i],r=(a>>16)*l*(1-.334*q),g=(a>>8&255)*l*(1-.261*q),b=(a&255)*l*(1-.186*q);
 let glow=lit.night*(Math.max(0,1-d*.116)*.47+(r>172&&g>158&&b<181?.24:0));
 c=rgb(mix(r*(cr+glow),fr,f),mix(g*(cg+glow*.8),fg,f),mix(b*(cb+glow*.5),fb,f))
 }
 if(depth[i]===0&&time6!==2)c=rgb(mix(fr,112*cr,skyT),mix(fg,185*cg,skyT),mix(fb,227*cb,skyT));dest[i]=0xff000000|(c&255)<<16|(c&65280)|(c>>16)
 }}
 ctx.putImageData(buffer,0,0,x0,y0,x1-x0,y1-y0)
}
function initGL(){
 let G=gl,p=G.createProgram();
 function shader(type,s){let a=G.createShader(type);G.shaderSource(a,s);G.compileShader(a);if(!G.getShaderParameter(a,G.COMPILE_STATUS))throw Error(G.getShaderInfoLog(a));G.attachShader(p,a)}
 shader(G.VERTEX_SHADER,`attribute vec3 pos;attribute vec4 color;uniform float clock;varying float mat;uniform vec3 eye;uniform vec4 rot;uniform vec2 scale;varying vec3 world,col;void main(){world=pos;col=color.rgb;mat=color.a*255.;if(abs(mat-6.)<.1){world.x+=.044*sin(clock*1.7+pos.z*.82+pos.x*.5);world.z+=.016*sin(clock+pos.y*1.6);}vec3 a=world-eye;float u=a.x*rot.y+a.z*rot.x,d=a.x*rot.x-a.z*rot.y,w=d*rot.w+a.y*rot.z; gl_Position=vec4(u*scale.x,(a.y*rot.w-d*rot.z)*scale.y,1.00055*w-.16,w);}`);
 shader(G.FRAGMENT_SHADER,`precision highp float;varying vec3 world,col;uniform sampler2D sh,grain;uniform vec3 eye,tint,mist;uniform float clock,night,sunset;varying float mat;
 float noise6(vec2 st){return texture2D(grain,st).r-.5;}
 void main(){vec3 paint=col;float d=1.0/gl_FragCoord.w;vec2 uv=(world.xz+vec2(.53,-.32)*world.y+vec2(67.,86.))*12./2048.;float q=0.,eps=1.95;bool west=min(uv.x,uv.y)<.001||max(uv.x,uv.y)>.999;
 if(west){uv=(world.xz+vec2(.53,-.32)*world.y+vec2(748.,360.))*2.22/2048.;eps=world.y>3.?7.95:4.5;}
 if(min(uv.x,uv.y)>0.&&max(uv.x,uv.y)<1.){
 uv.y=(uv.y+(west?1.:0.))*.5;for(int i=0;i<2;i++)for(int j=0;j<2;j++)q+=.25*step(world.y*12.+eps,texture2D(sh,uv+vec2(float(i),float(j)*.5)/2048.).r*255.);}
 vec2 p=world.xz+world.y*vec2(.714,.54);
 float nearFade=1.-smoothstep(12.,54.,d);
 float grainy=noise6(p*.227),noise=noise6(p*.015);
 float l=1.+(.092*grainy+.068*noise)*nearFade;
 if(mat>.5&&mat<4.5){
 l+=(.22*grainy+.10*noise+.075*noise6(p*.003))*nearFade;
 if(mat<1.5){
 vec2 j=world.xz+vec2(.065*noise6(world.xz*.012));
 l-=.12*nearFade*step(.993,fract(j.y/3.9))*step(.55,col.r);
 }else if(mat<2.5){
 float rip=noise6(world.xz*vec2(.015,.133)+clock*.012);
 float fres=pow(clamp(1.-abs(normalize(world-eye).y),0.,1.),3.);
 paint=mix(vec3(.104,.371,.356),mist*.89,.16+.5*fres+.34*rip+.11*noise);
 paint+=vec3(.4,.34,.24)*smoothstep(.31,.47,rip)*fres;
 }else if(mat<3.5){
 vec2 j=world.xz*mat2(.924,.383,-.383,.924)*vec2(4.8,9.6);
 j.x+=floor(j.y)*.5;
 l-=.19*nearFade*step(.932,max(fract(j.x),fract(j.y)));
 }else{l+=.15*noise6(p*.054)*nearFade;}
 }
 vec3 c=paint*l*(vec3(1.04,1.023,1.)-vec3(.387,.306,.222)*q);
 c*=tint;
 c+=sunset*vec3(.093,.038,.013)*(1.-q);
 if(night>.1){
 float lights=step(.72,col.r)*step(.63,col.g)*step(col.b,.71);
 c+=vec3(.58,.37,.135)*lights*night*.36;
 if(abs(mat-5.)<.5)c=vec3(1.,.85,.48);
 c+=vec3(.5,.32,.18)*night*max(0.,1.-d*.108);
 }
 gl_FragColor=vec4(mix(c,mist,smoothstep(8.,120.+eye.y*.66,d)),1.);}`);
 G.linkProgram(p);if(!G.getProgramParameter(p,G.LINK_STATUS))throw Error(G.getProgramInfoLog(p));G.useProgram(p);
 const capacity=[...cells.values()].reduce((n,g)=>n+g.used*12,0);
 let ar=new Float32Array(12*16384),packed=new Uint8Array(ar.buffer),cursor=0,base=0,buf=G.createBuffer();G.bindBuffer(G.ARRAY_BUFFER,buf);
 G.bufferData(G.ARRAY_BUFFER,capacity*4,G.STATIC_DRAW);
 const write=()=>{G.bufferSubData(G.ARRAY_BUFFER,base*4,ar.subarray(0,cursor));base+=cursor;cursor=0};
 for(let group of clusters)for(let g of group.items){
 let a=g.data;g.start=(base+cursor)/4;for(let i=0;i<a.length;i+=10){if(cursor===ar.length)write();let c=a[i+9];for(let j=0;j<9;j+=3){ar[cursor++]=a[i+j];ar[cursor++]=a[i+j+1];ar[cursor++]=a[i+j+2];packed[cursor*4]=c>>16;packed[cursor*4+1]=c>>8&255;packed[cursor*4+2]=c&255;packed[cursor*4+3]=g.mat[i/10];cursor++}}g.count=(base+cursor)/4-g.start}
 if(cursor)write();
 for(let [name,off] of [['pos',0],['color',12]]){let k=G.getAttribLocation(p,name);G.enableVertexAttribArray(k);G.vertexAttribPointer(k,off?4:3,off?G.UNSIGNED_BYTE:G.FLOAT,!!off,16,off)}
 G.bindTexture(G.TEXTURE_2D,G.createTexture());G.texImage2D(G.TEXTURE_2D,0,G.LUMINANCE,S,2*S,0,G.LUMINANCE,G.UNSIGNED_BYTE,shade);G.texParameteri(G.TEXTURE_2D,G.TEXTURE_MAG_FILTER,G.NEAREST);G.texParameteri(G.TEXTURE_2D,G.TEXTURE_MIN_FILTER,G.NEAREST);G.enable(G.DEPTH_TEST);G.clearColor(0,0,0,0);
 G.activeTexture(G.TEXTURE1);G.bindTexture(G.TEXTURE_2D,G.createTexture());
 let pixels6=new Uint8Array(256*256);
 for(let i=0;i<pixels6.length;i++)pixels6[i]=rand()*255;
 G.texImage2D(G.TEXTURE_2D,0,G.LUMINANCE,256,256,0,G.LUMINANCE,G.UNSIGNED_BYTE,pixels6);
 G.generateMipmap(G.TEXTURE_2D);G.texParameteri(G.TEXTURE_2D,G.TEXTURE_MIN_FILTER,G.LINEAR_MIPMAP_LINEAR);
 G.uniform1i(G.getUniformLocation(p,'grain'),1);G.activeTexture(G.TEXTURE0);
 const uniform6=Object.fromEntries(['tint','mist','clock','night','sunset','eye','rot','scale'].map(k=>[k,G.getUniformLocation(p,k)]));
 const mobileBuffer=G.createBuffer();let stream=new Float32Array(480000);
 function source(v){G.bindBuffer(G.ARRAY_BUFFER,v);for(let [name,off] of [['pos',0],['color',12]])G.vertexAttribPointer(G.getAttribLocation(p,name),off&&v===buf?4:3,off&&v===buf?G.UNSIGNED_BYTE:G.FLOAT,!!off&&v===buf,v===buf?16:24,off)}
 peopleGL=a=>{
 if(!a.length)return;
 if(a.length*1.8>stream.length)stream=new Float32Array(a.length*2);
 let n=0;
 for(let i=0;i<a.length;i+=10){
 let c=a[i+9];for(let k=i;k<i+9;k+=3){
 stream[n++]=a[k];stream[n++]=a[k+1];stream[n++]=a[k+2];stream[n++]=(c>>16)/255;stream[n++]=(c>>8&255)/255;stream[n++]=(c&255)/255
 }}
 source(mobileBuffer);G.bufferData(G.ARRAY_BUFFER,stream.subarray(0,n),G.DYNAMIC_DRAW);G.drawArrays(G.TRIANGLES,0,n/6);source(buf)
 };
 gpu=()=>{
 let m=light6();
 G.uniform3fv(uniform6.tint,m.rgb);G.uniform3fv(uniform6.mist,m.fog);
 G.uniform1f(uniform6.night,m.night);G.uniform1f(uniform6.sunset,m.sun);
 G.uniform1f(uniform6.clock,townTime%800);
 G.clear(G.COLOR_BUFFER_BIT|G.DEPTH_BUFFER_BIT);G.uniform3f(G.getUniformLocation(p,'eye'),cam.x,cam.y,cam.z);G.uniform4f(G.getUniformLocation(p,'rot'),sx,cz,sp,cp);G.uniform2f(G.getUniformLocation(p,'scale'),fx/CX,fx/CY)}
}
let clusters=null;
function clusterCells(){
 let areas=new Map();
 for(let cell of cells.values()){
 let x=Math.floor(cell.x/40)*40+20,z=Math.floor(cell.z/40)*40+20,key=x*1024+z;
 let g=areas.get(key);
 if(!g){g={x,z,r:0,items:[]};areas.set(key,g)}
 g.items.push(cell);g.r=Math.max(g.r,Math.hypot(x-cell.x,z-cell.z)+cell.r)
 }
 clusters=Array.from(areas.values());
}
function setup(){
 for(let g of cells.values()){g.data=g.data.subarray(0,g.used*10);g.mat=g.mat.subarray(0,g.used);g.r=g.r*1.42}
 clusterCells();
 try{gl=view.getContext('webgl',{antialias:true,alpha:true});if(gl){if(gl.getParameter(gl.MAX_TEXTURE_SIZE)<4096)throw Error("GPU texture limit");initGL();for(let g of cells.values()){g.data=null;g.mat=null}}}catch(err){console.warn(err);gl=null;view.replaceWith(canvas);canvas.id='view'}
 if(!gl){ctx=(canvas.id?canvas:view).getContext('2d',{alpha:false});for(let g of cells.values())g.mat=null}
}
function draw(c,moving){
 cam=c;movingFog=moving&&!gl?.013:.0095;let ratio=gl?Math.min(1.85,devicePixelRatio,Math.sqrt(pixelLimit6(moving)/(innerWidth*innerHeight))):Math.min(1.7,Math.sqrt((moving?(quality6==="low"?112000:180000):quality6==="low"?520000:quality6==="mid"?840000:1270000)/(innerWidth*innerHeight)));
 let w=Math.round(innerWidth*ratio),h=Math.round(innerHeight*ratio);
 if(W!==w||H!==h){
 W=w;H=h;CX=W/2;CY=H/2;let v=gl?view:ctx.canvas;v.width=W;v.height=H;if(gl)gl.viewport(0,0,W,H);else{buffer=ctx.createImageData(W,H);pixels=new Uint32Array(W*H);depth=new Float32Array(W*H)}}
 sx=sin(c.yaw);cz=cos(c.yaw);sp=sin(c.pitch);cp=cos(c.pitch);fx=Math.max(H*.686,W*.454)*c.zoom;
 let key=[time6,W,H,c.x,c.y,c.z,c.yaw,c.pitch,c.zoom].join('/');
 if(!gl&&!moving&&bgKey===key){
 let data=walkers(c),r=damage(data),a=lastRect;lastRect=r;
 if(a&&r)r=[Math.min(a[0],r[0]),Math.min(a[1],r[1]),Math.max(a[2],r[2]),Math.max(a[3],r[3])];else r=a||r;
 if(r&&r[2]>r[0]&&r[3]>r[1]){
 for(let y=r[1];y<r[3];y++){
 const first=y*W+r[0],end=y*W+r[2];depth.set(bgDepth.subarray(first,end),first);pixels.set(bgColor.subarray(first,end),first)
 }
 drawCell({data});finish(r)
 }
 return
 }
 bgKey='';
 if(gl){gpu();sky6()}else depth.fill(0);
 if(!clusters)clusterCells();
 let startRange=-1,endRange=-1,range=gl||!moving?118:64;
 for(let area of clusters){
 if(abs(area.x-c.x)>range+area.r+c.y||abs(area.z-c.z)>range+area.r+c.y)continue;
 for(let g of area.items){
 let x=g.x-c.x,z=g.z-c.z,dist=Math.sqrt(x*x+z*z)-g.r;
 if(dist>(g.d===2?(moving&&!gl||quality6==="low"?11:26):g.d===1?moving&&!gl||quality6==="low"?24:45:range+c.y*.6)||(g.d===2&&c.y>39))continue;
 let d=x*sx-z*cz,hh=g.h/2-c.y;
 if(d*cp+hh*sp+g.r+g.h/2<0||abs(x*cz+z*sx)>(d*cp+hh*sp)*CX/fx+g.r*1.8+g.h*.65)continue;
 if(gl){
 if(startRange<0)startRange=g.start;
 else if(g.start!==endRange){gl.drawArrays(gl.TRIANGLES,startRange,endRange-startRange);startRange=g.start}
 endRange=g.start+g.count
 }else drawCell(g)
 }}
 if(gl&&endRange>startRange)gl.drawArrays(gl.TRIANGLES,startRange,endRange-startRange);
 const data=walkers(c);
 if(!gl&&!moving){
 if(!bgDepth||bgDepth.length!==depth.length){bgDepth=new Float32Array(depth.length);bgColor=new Uint32Array(pixels.length)}
 bgDepth.set(depth);bgColor.set(pixels);lastRect=damage(data);bgKey=key
 }
 if(gl)peopleGL(data);else{drawCell({data});finish()}
}

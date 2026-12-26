'use strict';
/* V10.7 rider8 mounted player, extracted into standalone Road Lab mesh.
 * Geometry/tints from docs/stylo8.js, world.js, motors.js, motion9.js. */
(function(root){
function createRider108(T,{jacket=0x138473,helmet=0xffb138}={}){
 const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.88,flatShading:true,side:T.DoubleSide});
 const mesh=new T.Mesh(new T.BufferGeometry(),mat);mesh.name='Mounted rider · original V10.7';
 let old='';
 function setPose({steer=0,speed=3,throttle=0}={}){
  steer=Math.round(Math.max(-1,Math.min(1,steer))*16)/16;
  speed=Math.round(Math.min(2,Math.abs(speed))*4)/4;
  throttle=Math.round(Math.max(0,Math.min(1,throttle))*4)/4;
  const key=steer+':'+speed+':'+throttle;if(key===old)return;old=key;
  const pos=[],colors=[],PI=Math.PI,{sin,cos}=Math,abs=Math.abs;
  const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
  const rgb=(c,l)=>new T.Color((clamp(((c>>16)&255)*l,0,255)|0)<<16|(clamp(((c>>8)&255)*l,0,255)|0)<<8|(clamp((c&255)*l,0,255)|0));
  const tri=(a,b,c,col,l=1)=>{const v=rgb(col,l);pos.push(...a,...b,...c);for(let i=0;i<3;i++)colors.push(v.r,v.g,v.b)};
  const quad=(a,b,c,d,col,l)=>{tri(a,b,c,col,l);tri(a,c,d,col,l)};
  // world.js rod(), original crowd tessellation including caps.
  function rod(a,b,r,t,c,n=6){
   let dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],l=Math.hypot(dx,dy,dz)||1;dx/=l;dy/=l;dz/=l;
   let h=Math.hypot(dx,dz),u=h?[dz/h,0,-dx/h]:[1,0,0],v=[dy*u[2],dz*u[0]-dx*u[2],-dy*u[0]],A,B;
   for(let i=0;i<=n;i++){let angle=i*2*PI/n,cs=cos(angle),sn=sin(angle),dir=u.map((f,k)=>cs*f+sn*v[k]),D=a.map((f,k)=>f+r*dir[k]),E=b.map((f,k)=>f+t*dir[k]);
    if(i){quad(A,B,E,D,c,.83+.23*(dir[1]-.53*dir[0]+.32*dir[2]));tri(a,A,D,c,.83);tri(b,B,E,c,1.06)}A=D;B=E;
   }
  }
  // motors.js oval(), original 5 vertical bands, same vertex angles.
  function ball(p,w,h,d,col,n=8){
   const [x,y,z]=p;let prev;
   for(let k=0;k<=5;k++){let theta=PI*k/5,ring=[];
    for(let j=0;j<n;j++){let a=j*2*PI/n;ring.push([x+w*sin(theta)*cos(a),y+h*cos(theta),z+d*sin(theta)*sin(a)])}
    if(k)for(let j=0;j<n;j++){let i=(j+1)%n,f=1.14-.099*k-.112*cos((j+.5)*2*PI/n);
     if(k===1)tri(prev[j],ring[i],ring[j],col,f);else if(k===5)tri(prev[j],prev[i],ring[i],col,f);else quad(prev[j],prev[i],ring[i],ring[j],col,f)}
    prev=ring;
   }
  }
  // world.js box(), mounted rider local identity frame (y = bottom).
  function box(x,y,z,w,h,d,c){
   let a=x-w*.5,b=x+w*.5,k=z-d*.5,l=z+d*.5,u=y+h,A=[a,y,k],B=[b,y,k],C=[b,y,l],D=[a,y,l],E=[a,u,k],F=[b,u,k],G=[b,u,l],I=[a,u,l];
   quad(A,B,F,E,c,.79);quad(B,C,G,F,c,.74);quad(C,D,I,G,c,.95);quad(D,A,E,I,c,1);quad(E,F,G,I,c,1.07);if(y>.18)quad(A,B,C,D,c,.55);
  }
  const M=T.Matrix4,pivot=(x,y,z,r)=>new M().makeTranslation(x,y,z).multiply(r).multiply(new M().makeTranslation(-x,-y,-z));
  const fork=pivot(0,.995,-.35,new M().makeRotationAxis(new T.Vector3(0,.932,.362).normalize(),-steer*.445));
  const p=(x,y,z)=>[x,y,z],hand=(x,y,z)=>new T.Vector3(x,y,z).applyMatrix4(fork).toArray();
  // stylo8.js rider8(): mounted=1, side=-1, original Stylo dimensions.
  const hip=.842,gaze=steer*.45,jeans=0x273b50,waist=p(0,hip,.153),neck=p(0,hip+.48,.072);
  rod(waist,neck,.158,.192,jacket,10);ball(neck,.206,.088,.126,jacket);
  ball(p(0,hip,.17),.163,.104,.148,jeans);
  box(...p(0,hip+.174,.236),.284,.311,.136,0x273951);
  box(...p(0,hip+.19,.305),.224,.104,.045,0x365573);
  box(...p(0,hip+.27,.332),.208,.014,.008,0xeeb356);
  rod(neck,p(0,hip+.635,.068),.076,.075,0xbf764d);
  ball(p(gaze*.079,hip+.755,.065),.184,.194,.191,helmet,12);
  ball(p(gaze*.139,hip+.737,-.003),.189,.106,.18,0x233849,12);
  ball(p(0,hip+.679,.083),.18,.035,.179,0x333136);
  ball(p(gaze*.189,hip+.808,-.15),.117,.013,.027,0x6c93a6);
  for(let s of [-1,1]){
   const grip=hand(.289*s,1.012,-.27),elbow=p(.296*s,hip+.307+(s>0?.024*throttle:0),-.039);
   rod(p(.157*s,hip+.469,.056),elbow,.085,.064,jacket);
   rod(elbow,grip,.065,.042,jacket);ball(grip,.054,.05,.059,0x50362f);
   const rest=clamp(1-abs(speed)*.76,0,1),down=s<0?rest*rest*(3-2*rest):0;
   const foot=p(.153*s-down*.155,.073+.242-.24*down,-.144+.203*down),knee=p(.186*s,.59-.114*down,-.228);
   rod(p(.096*s,hip,.139),knee,.1,.081,jeans);rod(knee,foot,.076,.052,jeans);ball(knee,.081,.085,.081,jeans);ball(foot,.066,.056,.12,0xf7e7c8);
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals();g.computeBoundingSphere();
  const previous=mesh.geometry;mesh.geometry=g;previous.dispose();
 }
 mesh.userData.setPose=setPose;mesh.userData.source='V10.7 rider8 (); mounted original proportions';
 setPose();return mesh;
}
root.createRider108=createRider108;if(typeof module!=='undefined'&&module.exports)module.exports={createRider108};
})(typeof globalThis!=='undefined'?globalThis:this);

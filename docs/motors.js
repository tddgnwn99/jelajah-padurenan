'use strict';
const models=[
 ['Stylo krem','Skuter retro 160',0xffebcd,13.9],
 ['Sport merah','Motor sport',0xd83c30,18],
 ['Pikap','Bak terbuka',0x424a50,13],
 ['Angkot biru','Minibus',0x268ada,12],
 ['Hatchback','Mobil kota',0xf49933,16]
];
const fleet=[
 [0,1.28,-13.42,3.95],[1,2.04,25.8,3.68],[2,-2.45,17.3,2.92],[3,-8.5,36.82,1.48],[4,63.06,94,.1],
 [4,20,112.8,4.72],[1,-210.58,211,3.34],[3,-638.9,399.9,.01],[0,-442,282.01,4.64],
 [2,-480.6,337.5,.01],[4,-602.3,265,.45],[3,-628.7,328.4,3.25],[3,-620.6,301.4,3.55],[1,-612,326,4.64],[0,-610,326.2,4.6],[4,42,287.55,4.78],
 [1,-494.6,-104,.09],[4,-448,-131.8,1.62],[0,-320,-157,1.18],[3,-137,-225,1.31],[1,15,-242,1.4],[0,49,-279.71,-1.58],[1,11,-156,2.21]
].map(([type,x,z,yaw])=>({type,x,z,yaw}));
let vehicle=null,spawned=null,speed=0,tps=false,stride=0,driverAim=0,pilot=false,navPath=[],braking=false;
const rubber=0x252728,chrome=0xd7dbd4,seat=0x764128;
function oval(x,y,z,w,h,d,col,n=12){
 let prev;
 for(let k=0;k<=5;k++){
 let theta=PI*k/5,ring=[];
 for(let j=0;j<n;j++){
 let a=j*2*PI/n;
 ring.push(P(x+w*sin(theta)*cos(a),y+h*cos(theta),z+d*sin(theta)*sin(a)))
 }
 if(k)for(let j=0;j<n;j++){
 let i=(j+1)%n,f=1.14-.099*k-.112*cos((j+.5)*2*PI/n);
 if(k===1)tri(prev[j],ring[i],ring[j],col,f);
 else if(k===5)tri(prev[j],prev[i],ring[i],col,f);
 else quad(prev[j],prev[i],ring[i],ring[j],col,f)
 }
 prev=ring
 }
}
function tire(x,z,r,w,near){wheel6(x,z,r,w,near,false)}
let roll=0;
function motorist(){
 const coat=0x0e776a,jeans=0x24314b,skin=0xc7865b;
 rod(P(0,.85,.17),P(0,1.403,.032),.178,.218,coat,9);
 oval(0,1.418,.04,.24,.118,.17,coat);
 box(0,1.103,.24,.329,.35,.21,jeans);box(0,1.124,.346,.26,.144,.04,0x35435c);
 box(0,1.28,.352,.12,.031,.02,0xf5c160);
 oval(0,1.655,-.006,.205,.223,.212,0xffb337);
 oval(0,1.644,-.079,.214,.125,.196,0x334852);
 for(let s of [-1,1]){
 const hand=P(s*.29,1.069,-.35),elbow=P(s*.31,1.13,-.045),knee=P(.217*s,.647,-.159);
 rod(P(s*.165,1.38,.025),elbow,.092,.073,coat);
 rod(elbow,hand,.077,.053,coat);
 oval(s*.29,1.069,-.35,.062,.056,.067,skin,7);
 rod(P(.096*s,.899,.175),knee,.113,.092,jeans);
 rod(knee,P(.162*s,.422,-.048),.091,.068,jeans);
 oval(s*.16,.393,-.098,.081,.061,.142,0xfff5dc,7)
 }
}
function traffic(c){
 if(tps&&!vehicle&&!orbit&&!flying&&!auto){
 seed=401;walker(4,pos.x,pos.z,PI-pos.yaw,stride,0x0c8478,0x213650,3,false)
 }
 for(let [i,v] of fleet.entries()){
 let active=vehicle===v,dx=v.x-c.x,dz=v.z-c.z,d=Math.hypot(dx,dz),front=dx*sx-dz*cz;
 if(d>85||front< -c.y-1||abs(dx*cz+dz*sx)>Math.max(front,0)*CX/fx+c.y+4)continue;
 seed=295+i;let two=v.type<2,col=models[v.type][2];
 at(v.x,v.z,-v.yaw);
 if(active&&!tps&&!orbit){
 if(two){bike6(col,v.type===1,true,true);for(let side of [-1,1]){rod(P(.244*side,1.12,.12),P(.294*side,1.058,-.316),.075,.053,0x0e776a);oval(.294*side,1.058,-.337,.057,.048,.079,0x563f37,7)}}
 else{box(0,1.03,-1.57,1.75,.059,.64,col);box(0,1.05,-1.19,1.67,.078,.25,rubber);
 for(let k=0;k<16;k++){let a=t=>P(.27+.186*cos(t),1.104+.164*sin(t),-.75-.08*sin(t));rod(a(k*PI/8),a((k+1)*PI/8),.022,.022,rubber,5)}
 box(.27,1.048,-.766,.21,.099,.081,rubber);box(.27,1.093,-.724,.074,.024,.01,chrome)}
 at();continue
 }
 spot(0,0,two?.427:1.09,two?1.17:2.23,0x806951,.058,12);
 instantiate(v,active,d,c.y>27);
 at()
 }
 if(peopleOn)passing(c)
}
// Moving traffic on the opposite lane. Fixed local meshes avoid rebuilding
// wheel rims, windows and the articulated rider every animation frame.
const models3D=new Map();
function deliveryTruck(far){
 const cab=0xf4bd46,body=0xe6e6dd,metal=0x979b93;
 box(0,.72,.79,2.16,2.41,4.04,body);
 box(0,.38,-2.04,2.01,1.99,1.51,cab);
 box(0,1.32,-2.71,1.89,.87,.21,0x354955);
 if(far)return;
 box(0,.37,.03,1.82,.36,5.72,rubber);
 box(0,.59,-2.822,1.07,.35,.055,rubber);
 for(let s of [-1,1]){
 tire(s*.91,-2.07,.356,.138,false,0);tire(s*.91,1.85,.356,.138,false,0);
 box(s*.78,.72,-2.815,.37,.22,.066,0xfff5c1);
 box(s*1.014,1.34,-2,.055,.83,1.13,0x324959);
 box(s*1.116,1.7,-2.57,.18,.38,.104,rubber);
 box(s*1.087,1,.79,.03,.1,4.05,0xdc5f36);
 for(let z of [-1.22,2.8])box(s*1.08,.74,z,.064,2.4,.058,metal);
 for(let z=-1;z<2.72;z+=.321)box(s*1.083,1.24,z,.025,1.79,.031,0xcfcfc7);
 box(s*.414,.89,2.82,.052,2.07,.058,metal)
 }
}
function vehicleMesh(type,active,near,far){
 let key=type+'-'+ +active+'-'+ +near+'-'+ +far+'-'+ +(active&&braking);
 if(models3D.has(key))return models3D.get(key);
 let old=crowd,m=[],col=models[type]?.[2],two=type<2,spin=roll;
 roll=0;crowd=m;at(0,0,0);
 if(type===6){bike6(0xb53a33,true,near,false);motorist()}else if(type===5)deliveryTruck(far);else if(far){
 box(0,.26,0,two?.42:1.76,two?.43:.61,two?1.51:3.67,col);
 box(0,.77,type===2?-1:0,two?.33:1.56,two?.17:.71,two?1.2:type===2?1.46:2.92,glass)
 }else if(two){
 bike6(col,type===1,near,active);if(active){m.rider=m.length;motorist()}
 }else car6(col,type,near,active);
 let Y=level(0);
 for(let i=0;i<m.length;i+=10)for(let j=i;j<i+9;j+=3)m[j+1]-=Y;
 at();crowd=old;roll=spin;models3D.set(key,m);return m
}
function instantiate(v,active,d,high){
 let angle=v.yaw,cs=cos(angle),sn=sin(angle),y=surface5(v.x,v.z,v.deck),two=v.type<2;
 let t=two?(active?lean:d<13?-.083:0):0,s=sin(t),c=cos(t),c0=crowd,mesh=vehicleMesh(v.type,active,d<13,d>38||high),span=two?.632:1.19;
 const back=surface5(v.x-sn*span,v.z+cs*span,v.deck),nose=surface5(v.x+sn*span,v.z-cs*span,v.deck);
 y=(back+nose)*.5;
 const slope=(back-nose)/(span*2),rock=active?pitchLoad:0,cl=cos(roll),sl=sin(roll),turn=active?steerValue*(two?.39:.32):0;
 const st=sin(turn),ct=cos(turn),rest=active?clamp(1-abs(speed)*.58,0,1):0;
 for(let i=0;i<mesh.length;i+=10){
 for(let j=i;j<i+9;j+=3){
 let x=mesh[j],h=mesh[j+1],z=mesh[j+2];
 let center=two?.632:v.type===2?(z<0?1.335:.972):v.type===3?1.126:1.19;
 let r=two?(v.type===1?.305:.257):.297,dz=z-Math.sign(z)*center,dy=h-r-.044;
 if(active&&two&&rest>0&&i>=mesh.rider&&h<.71&&x<-.05){
 let k=rest*clamp((.68-h)/.26,0,1);x-=k*.188;h-=k*.291;z+=k*.127
 }
 const wheel=active&&dz*dz+dy*dy<r*r*1.04&&(two?abs(x)<.095:abs(x)>.872);
 if(wheel){
 if(abs(x)>(two?.066:.904)){z+=dz*(cl-1)+dy*sl;h+=dy*(cl-1)-dz*sl}
 if(z<0){let X=x-(two?0:Math.sign(x)*.789),Z=z+center;x+=X*(ct-1)-Z*st;z+=X*st+Z*(ct-1)}
 }else if(active){
 h-=z*rock*(two?.75:.46);
 if(two&&h>.97&&z<-.28){let u=x,w=z+.41;x+=u*(ct-1)-w*st;z+=u*st+w*(ct-1)}
 }
 let X=x*c+h*s;c0.push(v.x+X*cs-z*sn,y+h*c-x*s+z*slope,v.z+X*sn+z*cs)
 }
 c0.push(mesh[i+9])
 }
}
const artery5=survey([...vidaRoads[6].slice(1).reverse(),...sili.slice(1).reverse(),...raya]);
const parkway5=survey([...tirta,...sunda.slice(1)]);
function passing(c){
 if(c.y>38)return;
 for(let route of [0,1]){
 if(route===0&&c.x>-395||route===1&&c.z>-41)continue;
 const fn=route?parkway5:artery5,n=route?9:24;
 for(let i=0;i<n;i++){
 const t=(townTime*(route?6.93:8.17)+(route?51:30)*i)%(route?459:720),s=route?563-t:720-t;
 const type=route?[6,4,6,6,2][i%5]:[3,6,4,5,2,6,4][i%7];
 const k=route?s>468&&s<513?5.36:2.48:type===6?3.23:2.63;
 const [x,z]=fn(s,k),[a,b]=fn(s-3,k),d=Math.hypot(c.x-x,c.z-z);
 if(d>79||((x-c.x)*sx-(z-c.z)*cz)< -4)continue;
 if(!pos.deck&&Math.hypot(pos.x-x,pos.z-z)<(type===6?.43:.91)&&!tps)continue;
 walkersVisible=true;let yaw=Math.atan2(a-x,z-b);

 at(x,z,-yaw);
 spot(0,0,type===6?.46:1.17,type===6?1.19:type===5?3.29:2.34,0x514d49,.062,8);
 instantiate({x,z,yaw,type},false,d,false);at()
 }
 }
}

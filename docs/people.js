'use strict';
let townTime=0,peopleOn=true;
const residents=[
 [0,0,1.18,0xe19a37,0x293a53,0],[0,33,1.1,0x3e8994,0x413c50,1],
 [0,57,1.26,0xdb6750,0x455a68,2],[0,89,1.05,0xac6184,0x432e41,1],
 [0,114,1.12,0x588655,0x353c45,0],[0,150,1.24,0x4367ad,0x323441,2],
 [1,9,1.09,0xc65c3c,0x223f4c,0],[1,55,1.17,0x715291,0x243655,1],
 [2,12,1.19,0x1d827e,0x374853,2],[2,56,1.22,0xeeac4b,0x394468,0],
 [3,0,1.3,0x9c526a,0x3b3540,1],[3,33,1.1,0x4974ad,0x574937,0]
];
const walks=[paths[0].slice(1).reverse(),paths[1].slice(0,5),paths[2].slice(9,15),[[49,-42],[49,-12],[59,-6],[73,-13],[73,-43]]];
walks.push(saba,kampung,simpang,raya,selatan,timur,[[-616,320],[-586,320]]);
for(let j=4;j<walks.length;j++)for(let i=0;i<[4,5,3,6,4,6,2][j-4];i++)residents.push([j,i*51+7,1.17,[0x39977b,0xbc6356,0x3b6590,0xe9984f][i%4],0x324057,i%3]);
for(let [path,amount] of [[sili,4],[tirta,7],[sunda,5],[surya,3],[baru,2],[sara10,6],[campus10,4],[south10,3],[lane10,6],[park10,3],[east10,2]]){
 let j=walks.push(path)-1;
 for(let i=0;i<amount;i++)residents.push([j,i*44+7,1.21,[0x246e78,0xab6148,0x657990,0xb58535][i%4],0x35344a,i%3])
}

const startWalk102=walks.length;
for(const [i,[,,path]] of routes102.entries()){
 const j=walks.push(path)-1;
 for(let k=0;k<2;k++)residents.push([j,k*59+i*6,1.13,[0x478988,0xbd853e,0xb4634c][i%3],0x3a4d60,(k+i)%3])
}
const trail=walks.map(p=>{
 let len=0,m=p.slice(1).map(([x,z],i)=>{let [a,b]=p[i],d=Math.hypot(x-a,z-b),start=len;len+=d;return {a,b,dx:(x-a)/d,dz:(z-b)/d,start,end:len}});
 return {m,len}
});
function walkAt(route,t){
 const {m,len}=trail[route],s=((t%(len*2))+len*2)%(len*2),dir=s>len?-1:1,k=dir>0?s:len*2-s;
 let q=m.find(q=>q.end>=k)||m[m.length-1],u=k-q.start;
 let side=dir*(route>=startWalk102?routes102[route-startWalk102][1]*.77:route>=16?[5.33,1.28,.81,1.11,4.22,.92][route-16]:route===11?4.48:route===12?4.05:route===13?5.07:route>=14?1.38:route===7?4.28:route===4?.54:route>=4?.86:.61)*clamp(Math.min(k,len-k)/1.45,0,1);
 return [q.a+u*q.dx-side*q.dz,q.b+u*q.dz+side*q.dx]
}
function walker(i,x,z,r,phase,shirt,pants,style,far,state=null){
 at(x,z,r);if(style===3)platform=here5();else if(Number.isFinite(state?.remoteY))platform=state.remoteY;const skin=[0xb87950,0xd29569,0x9e6744,0xd19868][i%4],hair=[0x352c26,0x231f20,0x3f322e,0x251e1b][i%4],shoe=[0x492e25,0x262934,0x322d29,0x282620][i%4],h=.94+.05*(i%3);
 let weight=style===3?gait:Math.min(1,state?.pace??1),breathe=.016*cos(2*phase)*weight+.006*sin(townTime*2.6+i)*(1-weight),hip=.91+breathe,coat=style===1,steps=far?4:7;
 const limb=(a,b,u,v,col)=>rod(a,b,u*h,v*h,col,steps),pt=(x,y,z)=>P(x*h,.048+y*h,z*h);
 // Contact shadow and a soft, offset body silhouette on the sloping road.
 const stand=platform;
 if(!state?.air&&(style!==3||!fall81)){
  at();platform=stand;
  const sun=solar104(),fade=1-.43*cloud104;
  for(let j=0;j<2;j++){
   const u=x-(.23-.18*j)*sun[0],w=z-(.23-.18*j)*sun[2];
   function tip(t,k){const X=u+(.41-j*.18)*cos(t)*k,Z=w+(.31-j*.12)*sin(t)*k;return [X,stand+.067+level(Z,X)-level(z,x),Z]}
   const mid=tip(0,0);
   for(let k=0;k<8;k++)contacts101.push(...mid,...tip(k*PI/4,1),...tip((k+1)*PI/4,1),0x0c000000|Math.round((j?74:42)*fade))
  }
  at(x,z,r);platform=stand
 }
 limb(pt(0,hip-.04,0),pt(0,hip+.46,.014),.175,.211,shirt);
 limb(pt(0,hip+.46,.014),pt(0,hip+.54,.01),.211,.107,shirt);
 limb(pt(0,hip+.48,.016),pt(0,hip+.67,.02),.079,.071,skin);
 if(coat)limb(pt(0,hip+.21,.01),pt(0,hip+.65,0),.223,.133,0xf0c9a6);
 if(!far)limb(pt(0,hip+.014,0),pt(0,hip+.061,0),.185,.183,tone(shirt,.8));
 const head=hip+.705;
 const wet=state&&!state.shelter&&rain103()&&i%3!==0;
 if(state){at(x,z,r+state.glance*.72);platform=stand}
 blob(0,.048+h*head,.035,.144*h,.179*h,.149*h,skin,steps);
 blob(0,.048+h*(head+.063),-.012,.165*h,.158*h,.161*h,coat?0xf2d1ae:hair,steps);
 if(!far&&!coat&&style===0&&i%3===1)blob(0,.048+h*head,-.145,.093,.114,.118,hair,5);
 if(!far&&style!==3&&i%3===0)limb(pt(-.14,hip+.46,.132),pt(.116,hip+.07,.157),.025,.022,0x583d2b);
 if(style===2||style===3){limb(pt(0,head+.1,0),pt(0,head+.193,0),.17,.121,pants);box(0,h*(head+.15),.145,.24,.025,.162,pants)}
 if(!far){
 for(let side of [-1,1])box(side*.052*h,.048+h*(head+.016),.164*h,.021,(townTime+i*.83)%4.36<.134?.005:.024,.024,0x352a21);
 box(0,.048+h*(head-.063),h*.16,.058,.012,.016,0x844334)
 }
 if(state){at(x,z,r);platform=stand}
 if(wet&&!far)umbrella103(h*2.26,shirt);
 for(let side of [-1,1]){
 let a=phase+(side<0?PI:0),u=sin(a)*weight,v=weight*Math.max(0,cos(a)),f=u*.294,foot=.087+.138*v;
 if(state){f=.635*foot103(a,0)*weight/h;foot=.076+.149*foot103(a,1)*weight}
 const tx=x+f*h*sin(r)+side*.11*cos(r),tz=z+f*h*cos(r)-side*.11*sin(r);
 foot+=clamp(style===3&&!fall81?floor81(tx,tz,stand+.24)-stand:(level(tz,tx)+height102(tx,tz)-level(z,x))/h,-.11,.11);let L=hip-foot,D=Math.hypot(L,f),bend=Math.sqrt(Math.max(.001,.455**2-D*D*.25)),knee=pt(.107*side,(hip+foot)*.5+f*bend/D,f*.5+L*bend/D);
 let ankle=pt(side*.111,foot,f),thigh=pt(side*.107,hip,0);
 limb(thigh,knee,.106,.092,pants);limb(knee,ankle,.092,.07,pants);
 limb(pt(side*.11,foot-.025,f-.065),pt(side*.11,foot-.025,f+.137),.074,.066,shoe);
 if(!far)limb(pt(side*.11,foot-.072,f-.072),pt(side*.11,foot-.072,f+.146),.046,.047,0xcdbca3);
 let arm=pt(side*.189,hip+.427,0),elbow=pt(side*.248,hip+.16+.041*u*u,-.14*u),hand=pt(side*.229,hip-.085+.083*u*u,.045-.272*u);
 if(state&&side>0&&!far){
  const t=1-weight;
  if(wet)hand=P(.28,1.33*h,.21);
  else if(t>.07){
   const task=state.task;
   const end=task===1?pt(.148,hip+.39,.31):task===2?pt(.158,hip+.81,.01):task===3?pt(.207,hip+.17,.071):hand;
   hand=hand.map((q,j)=>mix(q,end[j],t));elbow=pt(.304,hip+.19+.15*t,.132);
   if(task===1&&t>.6)box(.148*h,h*(hip+.38),.31*h,.094,.18,.024,0x223242)
  }
 }
 limb(arm,elbow,.091,.068,shirt);limb(elbow,hand,.066,.047,coat?shirt:skin);
 if(!far)rod(hand,[hand[0],hand[1]-.07,hand[2]],.054,.041,skin,5)
 }
 at()
}
let walkersVisible=false;
const batch9=[];
function walkers(c){
 actors102=0;const data=batch9;contacts101.length=0;data.length=0;walkersVisible=false;queue8.length=0;if(c.y>57)return data;
 const prev=seed;crowd=data;traffic(c);at();seed=1247;
 if(fusionActive108()){drawSourceLife108(c);if(typeof window.drawMabar109==='function')window.drawMabar109(c);if(retainedNear108(c.x,c.z,35)){localScene104(c);flutter7();walkersVisible=true}seed=prev;crowd=null;at();return data}
 if(reborn1012&&typeof window.drawMabar109==='function')window.drawMabar109(c);
 if(reborn1012&&sourceLife108){drawSourceLife108(c);market1014(c)}
 localScene104(c);
 if(reborn1012)vergeLife16(c);
 if(Math.hypot(c.x-5,c.z+12)<38){flutter7();walkersVisible=true}
 if(peopleOn&&survey9===null)life7(c);

 if(peopleOn&&survey9===null)
 drawResidents103(c);
 if(!gl)for(const n of contacts101)data.push(n);
 seed=prev;crowd=null;at();return data
}

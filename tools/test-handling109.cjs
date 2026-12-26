'use strict';
const assert=require('node:assert/strict');
const H=require('../docs/handling109.js');
const defaults={type:0,top:13.9,wet:0,grade:0,f:0,dt:.01,latch:false};
function sim(speed,o={},seconds=2){
 let q={speed,latch:!!o.latch},distance=0,dt=o.dt||.01,n=Math.round(seconds/dt);
 for(let i=0;i<n;i++){const a=q.speed;q=H.longitudinal({...defaults,...o,speed:a,latch:q.latch,dt});distance+=(a+q.speed)*.5*dt}
 return {...q,distance};
}
const flat=sim(0,{f:1}),up=sim(0,{f:1,grade:.18}),down=sim(0,{f:1,grade:-.18});
assert(up.speed<flat.speed&&flat.speed<down.speed&&down.speed<=13.9);
assert(flat.speed>8.5);
const stopFlat=sim(12,{f:-1},3),stopDown=sim(12,{f:-1,grade:-.18},3),stopWet=sim(12,{f:-1,grade:-.18,wet:1},3);
assert.equal(stopFlat.speed,0);assert.equal(stopWet.speed,0);
assert(stopFlat.distance<stopDown.distance&&stopDown.distance<stopWet.distance);
assert.equal(sim(0,{f:-1,latch:true,grade:-.2},1).speed,0);
const release=H.longitudinal({...defaults,speed:0,f:0,latch:true});assert.equal(release.latch,false);
assert(sim(0,{f:-1,latch:release.latch},1).speed< -1);
assert.equal(sim(0,{f:0,grade:-.3},2).speed,0);
assert(sim(8,{f:0,grade:-.3},2).speed>8);
assert(sim(8,{f:0,grade:.18},2).speed<8);
assert(sim(-3,{f:1},.2).speed<=0); // brake to zero before forward drive
assert(Math.abs(sim(0,{f:1,dt:1/60},2).speed-sim(0,{f:1,dt:1/30},2).speed)<.12);
const low=H.steering({value:0,command:1,speed:3,top:13.9,wet:0,dt:.1,bike:true,type:0});
const high=H.steering({value:1,command:1,speed:13.9,top:13.9,wet:1,dt:.1,bike:true,type:0});
assert(low.yawRate>high.yawRate&&high.lateral<=high.maxLateral+1e-9);
const reverse=H.steering({value:1,command:1,speed:-2.5,top:13.9,wet:0,dt:.1,bike:true,type:0});
assert(reverse.yawDelta<0);
assert(Math.abs(H.gradeAt({x:0,z:0,yaw:0},(x,z)=>-.2*z)-Math.atan(.2))<1e-9);
let spring={value:0,velocity:0};
for(let i=0;i<180;i++){spring=H.spring({...spring,dt:i%6===0?.1:.016,target:.035,omega:14,damping:.94,limit:.061});assert(Math.abs(spring.value)<=.061&&Number.isFinite(spring.velocity))}
assert(Math.abs(spring.value-.035)<.002);
const blocked=(x,z,y,r)=>z+r>1.2&&z-r<1.4&&y-r<2.8;
const terrain=(x,z)=>Math.max(0,z*.25);
let q=H.chase({x:0,z:0,baseY:1.3,yaw:0,pitch:-.18,distance:4.3,previousDistance:4.3,recovery:.25,terrain,blocked});
assert(q.clear&&!blocked(q.x,q.z,q.y,.22));
for(let i=0;i<100;i++){const d=q.distance*i/100,x=-Math.sin(q.yaw)*Math.cos(q.pitch)*d,z=Math.cos(q.yaw)*Math.cos(q.pitch)*d,y=1.3-Math.sin(q.pitch)*d;assert(!blocked(x,z,y,.22)&&y>=terrain(x,z)+.32-1e-9)}
const recover=H.chase({x:0,z:0,baseY:1.3,yaw:0,pitch:-.18,distance:4.3,previousDistance:.5,recovery:.2,terrain:()=>0,blocked:()=>false});
assert(recover.distance>.5&&recover.distance<4.3);
assert.equal(H.chase({x:0,z:0,baseY:1.3,yaw:0,pitch:-.18,distance:4.3,terrain:()=>NaN}).clear,false);
console.log('V10.9 handling prototype: slopes, brake latch, steering grip, spring and swept camera PASS');
console.log({flatAcceleration:flat.speed,uphill:up.speed,downhill:down.speed,brakeFlat:stopFlat.distance,brakeDown:stopDown.distance,brakeWet:stopWet.distance,lateral:high.lateral,spring:spring.value,safeCamera:q.distance});

// Run the actual integrated drive() function in a compact deterministic fixture.
// Legacy trace checkpoints are from unchanged V10.8 core drive.js at base 9852e049.
const fs=require('node:fs'),path=require('node:path');
const raw=fs.readFileSync(path.join(__dirname,'../docs/drive.js'),'utf8');
const body=raw.slice(raw.indexOf('function drive(dt,f,s){'),raw.indexOf('\nlet cameraRecovery'));
assert(body.includes('function drive(dt,f,s)'));
const state="let orbit=false,vehicle={type:0,x:0,z:0,yaw:0,deck:false},startOff105=false,dropping8=false,pilot=false,passenger101=false,brakeLatch81=false,speed=0,held={},models=[[null,null,null,13.9]],wet104=.3,throttle106=0,lever106=0,steerValue=0,braking=false,drag=false,cam8=0,driverAim=0,leavePorch8=false,steering9=1,pos={x:0,z:0,yaw:0,deck:false,pitch:0},dirty=false,lean=0,chaseYaw=null,tps=true,townTime=0,roll=0,atas=[],returning=false,plan=[],navPath=[];\nconst abs=Math.abs,sin=Math.sin,cos=Math.cos,clamp=(v,a,b)=>Math.max(a,Math.min(v,b)),mix=(a,b,t)=>a+(b-a)*t,deltaAngle=a=>Math.atan2(Math.sin(a),Math.cos(a)),isBike9=()=>true,gradeView81=()=>0,surface5=()=>0,clearance104=(v,x,z)=>!WALL||z>=-2,free81=()=>true,deckHeight=()=>0,distanceTo5=()=>0,trip105=()=>{},dynamics104=()=>{},stepBike8=()=>{},layer5=()=>false,fusionActive108=()=>SOURCE;";
const schedule="const out=[];for(let i=0;i<180;i++){let f=i<80?1:i<120?-1:i<125?0:-1,s=i<40?.25:i<80?-.3:0;drive(.016,f,s);out.push([speed,vehicle.yaw,pos.x,pos.z,steerValue,throttle106,lever106,braking,brakeLatch81])}return out;";
const runner=new Function('Handling109','SOURCE','WALL',state+'\n'+body+'\n'+schedule);
const legacy=runner(H,false,false);
for(const [i,expected] of [[0,[0.084,0.00004220306608392685,5.672092079996011e-8,-0.0013439999988031017,0.044956753000540084,0.20068486563063492,0,false,false]],[39,[3.2476831665045385,0.16820775943814056,0.09472955551010726,-1.0717983159048963,0.24987459015507588,0.9998715537462656,0,false,false]],[79,[6.275311705275329,-0.0723622970165233,0.24965117056300437,-4.141472554069762,-0.2995571370056351,0.9999999835015599,0,false,false]],[119,[0,-0.09533640221158181,0.0863880526705781,-5.918434215087883,0,0.00012844625161522485,0.9998715537462656,true,true]],[124,[0,-0.09533640221158181,0.0863880526705781,-5.918434215087883,0,0.00004190941659711481,0.3262378852057508,false,false]],[179,[-3.167999999999999,-0.09533640221158181,0.22149070033317506,-4.505615197559256,0,1.8698363495774526e-10,0.0000014555474781030102,false,false]]])for(let k=0;k<expected.length;k++){
 if(typeof expected[k]==='number')assert(Math.abs(legacy[i][k]-expected[k])<1e-10,'legacy trace changed at '+i+':'+k);
 else assert.equal(legacy[i][k],expected[k]);
}
const source=runner(H,true,true);
assert(source.every(r=>r.slice(0,7).every(Number.isFinite)));
assert(Math.min(...source.map(r=>r[3]))>=-2,'full footprint crossed fixture wall');
console.log('Integrated drive: legacy trace preserved, source-mode wall guard PASS');

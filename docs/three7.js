'use strict';
// Map colours and art textures are authored in display space. ShaderMaterial
// writes display RGB directly. The camera uses YXZ with heading measured east.
const context7={antialias:true,alpha:false,stencil:false,powerPreference:'default'};
let atlas7,clouds7;
function loadArt7(){
 const images=['sky7.webp','atlas7.webp'].map(url=>{
  let img=new Image();img.src=url;
  return img.decode?img.decode().then(()=>img).catch(()=>null):new Promise(done=>{img.onload=()=>done(img);img.onerror=()=>done(null)})
 });
 return Promise.all(images)
}
let art7=[];
function initCanvas7(){
 function copy(img,w,h){
  if(!img)return;
  const el=document.createElement('canvas');el.width=w;el.height=h;
  const p=el.getContext('2d');p.drawImage(img,0,0,w,h);return p.getImageData(0,0,w,h).data
 }
 clouds7=copy(art7[0],1536,512);atlas7=copy(art7[1],1024,1024)
}
function paintCanvas7(a,m,x,y,z,d){
 let u,v,q=.65;
 if(m===6){u=x*.29+z*.17;v=y*-.32+z*.19-x*.08;q=.85}
 else if(m===7||m===10){u=(m===7?x:z)*.33;v=-y*.48}
 else if(m===4){u=x*.185;v=z*.185;q=.42}
 else if(m===8){u=(x+z)*.55;v=-y*.5;q=.52}
 else if(m===11)return tone(a&0xffffff,.97+.065*sin((x+z)*1.56+y*.24)-wet104*.096);
 else if(m===1)return tone(a&0xffffff,1+.048*cos(x*4.4+z*2.42)-wet104*(.16+.04*sin(x*.41+z)));
 else if(m===9&&time6>4)return 0xffcf86;
 else return a;
 const j=4*((m===7||m===10||m===8?512:0)+7+((u-Math.floor(u))*498|0)+1024*((m===4||m===8?512:0)+7+((v-Math.floor(v))*498|0)));
 q*=clamp((58-d)/22,0,1);
 const k=m===6?.26+(a>>8&255)*.005:m===7||m===10?.29+(a>>16&255)*.003:.92;
 return rgb(mix(a>>16&255,atlas7[j]*k,q),mix(a>>8&255,atlas7[j+1]*k,q),mix(a&255,atlas7[j+2]*k,q))
}
function skyPixel7(x,y,z,m){
 let t=Math.atan2(x,-z)/PI+1.29;
 let j=((Math.abs(t%2-1)*1535|0)+1536*(clamp(1.02-y/Math.sqrt(x*x+y*y+z*z)*1.62,0,1)*511|0))*4;
 return rgb(clouds7[j]*m.rgb[0],clouds7[j+1]*m.rgb[1],clouds7[j+2]*m.rgb[2])
}
const skyVertex7=`
varying vec3 direction;
void main(){
 direction=mat3(modelMatrix)*position;
 vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.);
 gl_Position=p.xyww;
}`;
const rainShader9=`
${reborn1012?'#define LIVING14':''}
#ifdef LIVING14
uniform float mirrorMode,waterLevel;
// Fitted ACES curve in linear light. Mix conservatively with the original
// display-referred art so the pastel village retains its palette.
vec3 film14(vec3 v){
 vec3 x=max(vec3(0.),v);x=x*x*.83;
 vec3 fit=(x*(2.51*x+.03))/(x*(2.43*x+.59)+.14);
 return mix(v,sqrt(max(vec3(0.),fit)),.32);
}
#endif
uniform float cloud9,rain9,wetness9,wind105;
uniform vec3 sun104;
uniform float depth104,flash107,house107;
vec3 weatherLight9(vec3 color,float depth){
 #ifdef LIVING14
 color=film14(color);
 #endif
 color+=flash107*vec3(.68,.79,1.)*smoothstep(.5,32.,depth);
 if(rain9<.01)return color;
 vec2 q=gl_FragCoord.xy/vec2(17.,89.);
 q+=clock*vec2(-.54*wind105,2.7);
 q.x+=q.y*.91*wind105;
 float seed=fract(dot(floor(q),vec2(.34117,.7381)));
 float streak=step(seed,mod(rain9+.001,1.1))*(1.-smoothstep(.012,.06,abs(fract(q.x)-.5)))*(1.-smoothstep(.012,.166,abs(fract(q.y)-.5)));
 return mix(color,vec3(.84,.91,1.),.35*streak*smoothstep(.4,4.,depth));
}`;
const skyFragment7=`
varying vec3 direction;
uniform sampler2D cloudArt;
uniform vec3 mist,tint;
uniform float clock,night,sunset;
${rainShader9}
void main(){
 if(depth104>.5){gl_FragColor=vec4(0.,0.,0.,1.);return;}
 vec3 p=normalize(direction);
 float h=smoothstep(-.05,.19,p.y);
 float u=abs(fract(atan(p.x,-p.z)/6.283185+.645+clock*.00013*wind105)*2.-1.);
 vec3 sky=texture2D(cloudArt,vec2(u,clamp(1.02-p.y*1.62,0.,1.))).rgb;
 sky=mix(sky,vec3(.11,.5,.77),smoothstep(.44,.635,p.y));
 float sun=max(0.,dot(p,normalize(sun104)));
 sky+=vec3(.52,.32,.14)*pow(sun,16.)*(.42+sunset);
 #ifdef LIVING14
 float duskBand=(1.-smoothstep(.01,.42,abs(p.y-.07)))*sunset*(1.-night);
 sky=mix(sky,vec3(1.,.60,.35),duskBand*(.09+.18*sun));
 // Radial slivers in the original sky image, fading at high noon.
 #ifndef RB_LIGHT
 vec2 shaft=normalize(p.xz+.00001);
 float edge16=dot(shaft,normalize(sun104.xz+.00001));
 float shafts=texture2D(cloudArt,vec2(u,.73)).r;
 sky+=vec3(.13,.095,.059)*smoothstep(.5,1.,edge16)*smoothstep(.45,.96,shafts)*duskBand*(1.-cloud9);
 #endif
 sky+=vec3(1.,.88,.59)*(1.-night)*(1.-cloud9)*.43*smoothstep(.9991,.99989,sun);
 #endif
 sky=mix(sky*tint,sky*vec3(.057,.12,.24),night);
 if(night>.1&&p.y>.04){
  vec3 luna=normalize(vec3(-.59,.45,-.63));
  float angle=length(p-luna);
  vec2 st=p.xz/(p.y+.72)*118.;
  float seed=fract(sin(dot(floor(st),vec2(22.71,43.18)))*3128.49);
  float stars=smoothstep(.976,1.,seed)*(1.-smoothstep(.025,.104,length(fract(st)-.5)));
  float moon=(1.-smoothstep(.025,.028,angle))+.16*exp(-angle*13.);
  sky+=night*vec3(.84,.901,1.)*(moon+stars*.7)*smoothstep(.04,.31,p.y);
 }
 sky=mix(sky,(vec3(.37,.45,.52)+sky*.24)*(1.-night*.86),cloud9);
 gl_FragColor=vec4(weatherLight9(mix(mist,sky,h),100.),1.);
}`;
const vertex7=`
attribute vec4 pigment;
varying vec3 world,col;
varying float kind;
uniform float clock,wind105;
void main(){
 world=(modelMatrix*vec4(position,1.)).xyz;
 col=pigment.rgb;
 kind=pigment.a*255.;
 if(abs(kind-6.)<.2){
   world.x+=wind105*.047*sin(clock*1.62+world.z*.73+world.x*.43);
   world.z+=wind105*.022*sin(clock+world.y*1.8);
 }
 if(abs(kind-14.)<.2)world.z+=wind105*.07*sin(world.x*3.+clock*2.6+world.y*5.);
 if(abs(kind-15.)<.2)world.z+=wind105*.035*sin(world.x*.42+clock*1.3);
 if(abs(kind-16.)<.2){
  vec2 gust=world.xz-cameraPosition.xz;
  world.x+=wind105*.035*sin(world.z*2.+clock*2.)+.15*(1.-smoothstep(.2,2.,length(gust)));
 }
 gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
}`;
const fragment7=`
varying vec3 world,col;
varying float kind;
uniform vec3 mist,tint;
uniform float clock,night,sunset,reach,clipLeaves9;
${rainShader9}
uniform sampler2D sh,atlas,grain,cloudArt;
#ifdef LIVING14
uniform sampler2D waterView;
uniform mat4 waterVP;
#endif
${reborn1012?'uniform sampler2D blockShade; uniform vec2 blockOrigin;':''}
uniform vec3 lamps[4];
uniform vec3 beam,beamGrade;
float rng(vec2 v){return texture2D(grain,v).r-.5;}
vec3 art(vec2 uv,vec2 tile){return texture2D(atlas,tile*.5+.006+.488*fract(uv)).rgb;}
void main(){
 if(depth104>.5){
  if(abs(kind-6.)<.2&&1./gl_FragCoord.w<clipLeaves9)discard;
  gl_FragColor=vec4(gl_FragCoord.w,0.,0.,1.);return;
 }
 #ifdef LIVING14
 if(mirrorMode<-.5&&world.y<waterLevel+.055)discard;
 #endif
 vec3 v=world-cameraPosition;
 float d=1./gl_FragCoord.w;
 vec3 ray=normalize(v);
 float detailFactor=1.-smoothstep(20.,65.,d);
 vec2 uv=(world.xz+vec2(.53,-.32)*world.y+vec2(67.,86.))*12./2048.;
 bool west=min(uv.x,uv.y)<.001||max(uv.x,uv.y)>.999;
 float eps=1.85;
 if(west){uv=(world.xz+vec2(.53,-.32)*world.y+vec2(748.,560.))*1.58/2048.;eps=world.y>3.?7.95:4.5;}
 float shade=0.;
 if(min(uv.x,uv.y)>0.&&max(uv.x,uv.y)<1.){
  uv.y=(uv.y+(west?1.:0.))*.5;
  #ifdef RB_LIGHT
  shade=step(world.y*7.5+96.+eps*.625,texture2D(sh,uv).r*255.);
  #else
  for(int i=0;i<2;i++)for(int j=0;j<2;j++){
   shade+=.25*step(${reborn1012?"world.y*7.5+96.+eps*.625":"world.y*12.+eps"},texture2D(sh,uv+vec2(float(i)-.5,(float(j)-.5)*.5)/2048.).r*255.);
  }
  #endif
 }
 ${reborn1012?`
 if(west){
  vec2 suv=(world.xz+vec2(.53,-.32)*world.y-blockOrigin)/192.;
  if(min(suv.x,suv.y)>0.&&max(suv.x,suv.y)<1.){
   float h=texture2D(blockShade,suv).r*255.;
   shade=max(shade,.92*smoothstep(2.4,5.,h-world.y*4.-80.));
  }
 }`:''}
 vec2 p=world.xz+vec2(.63,.41)*world.y;
 float grit=rng(p*.187),wash=rng(p*.009);
 // Keep the leaf shadows on the exterior floor. No extra light pass.
 float canopy=clamp(1.-abs(world.x-1.)*.092,0.,1.)*(1.-smoothstep(17.,53.,abs(world.z)));
 if(canopy>0.&&d<38.&&world.y<2.96&&(abs(kind-4.)<.2||abs(kind-1.)<.2)){
  float leafShade=rng(world.xz*.027+vec2(clock*.00038,0.));
  shade=max(shade,.67*canopy*smoothstep(-.24,.17,leafShade+grit*.26+wash*.24));
 }
 vec3 paint=col;
 float l=1.+(.073*grit+.093*wash)*detailFactor;
 #ifndef RB_LIGHT
 float passingShade=rng(world.xz*.00165+vec2(clock*.0006,clock*.00028));
 l*=1.-.17*smoothstep(.025,.39,passingShade)*(.46+cloud9)*(1.-night);
 #endif
 bool leaf=abs(kind-6.)<.2, roof=abs(kind-7.)<.2||abs(kind-10.)<.2;
 #ifdef RB_LIGHT
 if(leaf){
  if(d<clipLeaves9)discard;
  vec2 q=vec2(world.x*.29+world.z*.17,-world.y*.32+world.z*.19-world.x*.08);
  paint=mix(col,art(q,vec2(0.))*(.29+col.g*1.17),.45+.42*detailFactor);
  shade*=.65;
 }else if(roof){
  vec2 q=vec2(kind<8.?world.x:world.z,-world.y*1.5)*.33;
  paint=mix(col,art(q,vec2(1.,0.))*(.26+col.r*.82),.88*detailFactor);
  l+=detailFactor*(.11*sin(q.x*89.6)-.2*smoothstep(.78,.98,fract(q.y*10.91)));
 }else if(abs(kind-4.)<.2){
  paint=mix(col,art(world.xz*.185,vec2(0.,1.))*.91,.36*detailFactor);
  l+=detailFactor*(.13*wash-.08);
 }else if(abs(kind-1.)<.2){
  l+=detailFactor*(.27*grit+.14*wash-.14*step(.993,fract(world.z/3.9))*step(.55,col.r));
 }else if(abs(kind-8.)<.2){
  paint=mix(col,art(vec2((world.x+world.z)*.55,-world.y*.5),vec2(1.))*.87,.55*detailFactor);
 }else if(abs(kind-9.)<.2||abs(kind-2.)<.2){
  paint=mix(col,texture2D(cloudArt,vec2(.46+ray.x*.39,clamp(.85+ray.y*1.5,0.,1.))).rgb,.24);
 }
 if(wetness9>.01&&(abs(kind-1.)<.2||abs(kind-4.)<.2))paint*=1.-.19*wetness9;
 #else
 if(abs(kind-11.)<.2){
  vec2 wall=vec2(world.x+world.z,world.y);
  float patina=rng(wall*vec2(.058,.009));
  float runoff=abs(rng(wall*vec2(.16,.007))+.31);
  paint=mix(paint,paint*vec3(.62,.74,.61),.46*detailFactor*(1.-smoothstep(.01,.055,runoff)));
  float stain=smoothstep(.06,.4,patina+.31*wash);
  paint=mix(paint,paint*vec3(.51,.68,.45),stain*detailFactor*(.33+.58*wetness9));
  l+=detailFactor*(.16*patina+.08*grit-.12*smoothstep(.26,.5,patina));
 }else if(leaf){
  if(d<clipLeaves9)discard;
  vec2 q=vec2(world.x*.29+world.z*.17,-world.y*.32+world.z*.19-world.x*.08);
  vec3 leaves=art(q,vec2(0.));
  paint=mix(col,leaves*(.29+col.g*1.17),.45+.42*detailFactor);
  float backlight=pow(max(0.,dot(ray,normalize(sun104))),4.);
  paint+=vec3(.117,.103,.022)*backlight*(1.-cloud9)*(1.-night);
  shade*=.65;
  l+=.13*detailFactor*wash;
 }else if(roof){
  vec2 q=vec2(kind<8.?world.x:world.z,-world.y*1.5)*.33;
  float ridges=sin(q.x*89.6);
  float seam=smoothstep(.78,.98,fract(-world.y*5.4));
  float tile=rng(floor(q*vec2(14.26,10.8))*.017);
  float moss=smoothstep(.16,.48,wash+.39*tile);
  l+=detailFactor*(.11*ridges-.20*seam+.083*wash+.15*tile-.12*moss);
  l+=max(0.,cos(q.x*89.6)*sun104.x)*.09*wetness9*detailFactor;
  paint=mix(col,art(q,vec2(1.,0.))*(.26+col.r*.82),.88*detailFactor);
  paint=mix(paint,paint*vec3(.46,.7,.49),.59*moss*detailFactor);
 }else if(abs(kind-8.)<.2){
  l+=detailFactor*.092*sin(142.*world.y+grit*3.7+4.*wash);
  paint=mix(col,art(vec2((world.x+world.z)*.55,-world.y*.5),vec2(1.))*.87,.55*detailFactor);
 }else if(abs(kind-9.)<.2){
  vec3 reflection=texture2D(cloudArt,vec2(.46+ray.x*.39,clamp(.85+ray.y*1.5,0.,1.))).rgb;
  paint=mix(col,reflection,.17+.17*max(0.,ray.y));
  #ifdef LIVING14
  // Offset the back wall relative to the window plane at oblique angles.
  vec2 back16=fract(vec2(world.x+world.z,world.y)*vec2(.63,.79)+vec2(ray.x+ray.z,ray.y)*.37);
  float slat=smoothstep(.31,.36,abs(back16.x-.5));
  float shelf=1.-smoothstep(.01,.038,abs(back16.y-.32));
  paint=mix(paint,vec3(.47,.38,.27)*(.6+.4*slat-.35*shelf),.31*detailFactor);
  #endif
  paint+=vec3(.13,.12,.08)*detailFactor*smoothstep(.91,.995,cos((world.x+world.z+world.y*.36)*3.1));
 }else if(abs(kind-4.)<.2){
  paint=mix(col,art(world.xz*.185,vec2(0.,1.))*.91,.36*detailFactor);
  l+=detailFactor*(.17*dot(vec2(grit,wash),sun104.xz)+.13*wash-.083);
  paint*=vec3(.98,.988,1.)-.065*wetness9;
 }else if(abs(kind-1.)<.2){
  vec2 j=world.xz+.07*wash;
  vec2 bump=vec2(grit,wash)*.13;
  l+=detailFactor*(dot(bump,sun104.xz)-.14*smoothstep(.21,.34,wash+grit*.07));
  float chip=abs(rng(j*.022)+.056*grit+.04);
  float crack=(1.-smoothstep(.0015,.008,chip))*smoothstep(.02,.17,wash);
  l-=detailFactor*(.23*crack+.12*smoothstep(.20,.32,wash));
  l+=(.26*grit+.14*wash-.14*step(.993,fract(j.y/3.9))*step(.55,col.r))*detailFactor;
 }else if(abs(kind-3.)<.2){
  vec2 j=world.xz*mat2(.924,.383,-.383,.924)*vec2(4.8,9.6);
  j.x+=floor(j.y)*.5;
  l-=.19*detailFactor*step(.931,max(fract(j.x),fract(j.y)));
 }else if(abs(kind-2.)<.2){
  float rip=rng(world.xz*vec2(.012,.12)+clock*.01);
  rip+=.16*sin(22.*world.z+world.x*4.+clock*3.8)*wind105*detailFactor;
  float fres=pow(max(0.,1.-abs(ray.y)),3.);
  vec3 reflection=texture2D(cloudArt,vec2(.48+.44*ray.x+rip*.07,clamp(.9+ray.y*1.4+rip*.08,0.,1.))).rgb;
  paint=mix(vec3(.032,.342,.329),reflection,.18+fres*.61+rip*.29);
  paint+=smoothstep(.29,.46,rip)*fres*vec3(.58,.44,.19);
 }
 if(wetness9>.01&&(abs(kind-1.)<.2||abs(kind-4.)<.2||abs(kind-3.)<.2)){
  float gloss=smoothstep(-.29,.28,wash+.17*grit)*pow(1.-min(1.,abs(ray.y)),2.);
  paint=mix(paint,paint*.69+vec3(.29,.34,.38)*gloss,wetness9);
  if(d<42. && wetness9>.28){
   float pool=smoothstep(.21,.31,wash+.09*grit)*smoothstep(.28,.84,wetness9);
   vec3 water=texture2D(cloudArt,vec2(.48+ray.x*.41,clamp(.92+ray.y*1.7+.021*grit,0.,1.))).rgb;
   float drops=fract(length(fract(world.xz*2.5)-.5)*2.-clock*2.);
   water+=vec3(.19)*rain9*smoothstep(.83,.97,drops);
   paint=mix(paint,water,.59*pool*detailFactor*(1.-abs(ray.y)));
  }
 }
 #endif
 #ifdef LIVING14
 vec3 lightDir=normalize(sun104);
 float grazing=1.-min(1.,abs(ray.y));
 #ifndef RB_LIGHT
 // Hemispheric fill over the warm ground, cooler open sky.
 vec3 area16=cross(dFdx(world),dFdy(world));
 float slope16=area16.y*inversesqrt(max(.000000001,dot(area16,area16)));
 paint*=mix(vec3(1.028,.987,.946),vec3(.973,1.,1.037),.5+.5*slope16);
 #endif
 if(leaf){
  paint*=mix(vec3(.92,1.,1.04),vec3(1.05,1.015,.88),clamp(.49+wash+.09*world.y,0.,1.));
  float through=pow(max(0.,dot(ray,lightDir)),3.)*(1.-night)*(1.-cloud9);
  paint+=vec3(.16,.17,.034)*through*(1.-.52*shade);
 }
 if(abs(kind-9.)<.2){
  float rim=pow(1.-max(abs(ray.x),abs(ray.z)),2.);
  paint+=vec3(.15,.19,.24)*rim;
 }
 if(abs(kind-8.)<.2||abs(kind-11.)<.2){
  float grain14=rng(vec2((world.x+world.z)*.04,world.y*.24));
  l+=detailFactor*(.13*grain14+.055*wash);
 }
 bool paving=abs(kind-1.)<.2||abs(kind-18.)<.2||abs(kind-3.)<.2;
 if(paving&&d<40.){
  #ifdef RB_LIGHT
  float patch14=wash*.53+grit*.35;
  #else
  float patch14=rng(world.xz*.031);
  #endif
  float wet=wetness9*smoothstep(-.32,.32,wash+patch14*.34);
  float rough=clamp(.85+.16*grit-.63*wet,.18,1.);
  vec3 normal14=normalize(vec3(.09*grit,1.,.09*wash));
  #ifndef RB_LIGHT
  // World-space finite differences in the bump height, fading before aliasing.
  vec2 tex=p*.187;
  vec2 grad=vec2(rng(tex+vec2(.004,0.)),rng(tex+vec2(0.,.004)))-grit;
  normal14=normalize(normal14-vec3(grad.x,0.,grad.y)*.19*(1.-smoothstep(4.,24.,d)));
  l+=.22*dot(normal14.xz,lightDir.xz);
  #endif
  float spec=pow(max(0.,dot(normal14,normalize(lightDir-ray))),mix(62.,7.,rough));
  paint+=vec3(.41,.37,.31)*spec*(1.-rough)*(1.-shade)*(1.-night);
  #ifndef RB_LIGHT
  if(rain9>.1&&d<15.){
   vec2 cell15=world.xz*3.8;
   float age15=fract(clock*2.74+rng(floor(cell15)*.013)*17.);
   float ring15=abs(length(fract(cell15)-.5)-age15*.37);
   paint+=vec3(.16,.19,.21)*wet*rain9*(1.-age15)*(1.-smoothstep(.004,.055,ring15))*(1.-smoothstep(4.,13.,d));
  }
  #endif
  float pool14=wet*smoothstep(.06,.29,patch14+wash*.58);
  if(mirrorMode>.5&&pool14>.025&&abs(world.y-waterLevel)<.42){
   vec4 uv14=waterVP*vec4(world,1.);
   vec2 q14=uv14.xy/max(.001,uv14.w)*.5+.5+vec2(grit,wash)*.009;
   float border=min(min(q14.x,q14.y),min(1.-q14.x,1.-q14.y));
   paint=mix(paint,texture2D(waterView,q14).rgb,pool14*(.2+.58*grazing)*smoothstep(0.,.08,border)*(1.-smoothstep(8.,23.,d)));
  }
 }
 #endif
 float dazzle=max(0.,dot(ray,normalize(sun104)));
 vec3 sun=vec3(1.15,1.10,1.02)+vec3(.13,.046,-.039)*sunset;
 vec3 cool=vec3(.64,.75,.82);
 vec3 c=paint*l*mix(sun,cool,shade)*tint;
 #ifdef LIVING14
 if(abs(kind-19.)<.2){
  vec3 fluorescent=vec3(.90,.91,.84);
  c=paint*mix(vec3(1.,.94,.85),fluorescent,night)*(.89+.092*grit+.057*wash);
 }
 #endif
 if(d<19.&&abs(kind-11.)<.2&&canopy>.22){
  float base=1.-smoothstep(2.18,2.73,world.y+.13*grit+.27*wash);
  c*=mix(vec3(1.),vec3(.74,.66,.56),base*canopy);
 }
 c+=vec3(.008,.029,.055)*shade+vec3(.081,.037,.008)*(1.-shade)*sunset;
 if(night>.05){
  vec2 porch=world.xz-vec2(6.5,-8.7);
  float halo=house107*max(0.,1.-dot(porch,porch)*.062)*step(world.y,5.72);
  if(house107>.5&&world.x>1.94&&world.x<9.51&&world.z> -7.95&&world.z<5.51&&world.y<5.32)halo+=.81;
  for(int i=0;i<4;i++){
   vec3 a=world-lamps[i];halo+=max(0.,1.-dot(a,a)*.029);
  }
  vec2 rel=world.xz-beam.xy;
  float along=dot(rel,vec2(sin(beam.z),-cos(beam.z)));
  float width=abs(dot(rel,vec2(cos(beam.z),sin(beam.z))));
  float dy=world.y-beamGrade.x-beamGrade.y*along;
  float light=smoothstep(0.,.62,along)*(1.-smoothstep(beamGrade.z-.71,beamGrade.z,along));
  light*=max(0.,1.-along/18.)*clamp(1.-width/(.95+max(0.,along)*.31),0.,1.)*clamp(1.56-abs(dy-.36),0.,1.);
  c+=night*vec3(.47,.317,.126)*(halo*.61+light+.21*max(0.,1.-d*.15));
  if(abs(kind-5.)<.2)c=vec3(1.,.87,.55);
  if(abs(kind-9.)<.2)c=mix(c,vec3(1.,.64,.26),(abs(world.x-5.75)<3.99&&abs(world.z+1.2)<6.98?house107:1.)*night*(.24+wash*.16+.4*step(.48,fract(dot(floor(world.xz*.24),vec2(.658,.412))))));
 }
 if(abs(kind-13.)<.2)c=col;
 float haze=smoothstep(7.,reach+cameraPosition.y*.64,d);
 #ifdef LIVING14
 float depthHaze=smoothstep(15.,max(48.,reach),length(v.xz));
 haze+=(1.-haze)*depthHaze*(.08+.19*rain9+.08*sunset);
 #endif
 float air=.19*cloud9*smoothstep(14.,85.,d);
 c=mix(c,mist,haze+(1.-haze)*air);
 c+=vec3(.25,.142,.06)*pow(dazzle,7.)*(1.-night)*(.4+sunset)*smoothstep(1.,17.,d);
 gl_FragColor=vec4(weatherLight9(c*mix(vec3(1.),vec3(.70,.77,.84),cloud9),d),1.);
}`;
// Each tile is one frustum-culled mesh per detail tier. Quantize locally
// when all vertices fit, retaining full precision for the largest terrain faces.
// Reuse exact positions only when all four colour/material bytes match.
// The scratch table contains source offsets. A miss leaves input arrays untouched.
function index9(xyz,color,n){
 const mask=(1<<Math.ceil(Math.log2(n*1.5)))-1,table=n<65536?new Uint16Array(mask+1):new Uint32Array(mask+1);
 const indices=n<65536?new Uint16Array(n):new Uint32Array(n),ink=new Uint32Array(color.buffer);
 let count=0;
 for(let i=0;i<n;i++){
  const a=xyz[3*i],b=xyz[3*i+1],c=xyz[3*i+2],d=ink[i];
  let key=(Math.imul(a,73856093)^Math.imul(b,19349663)^Math.imul(c,83492791)^Math.imul(d,2654435761))>>>0;
  key=(key^(key>>>16))&mask;
  while(table[key]){
   const j=table[key]-1;
   if(ink[j]===d&&xyz[j*3]===a&&xyz[j*3+1]===b&&xyz[j*3+2]===c)break;
   key=(key+1)&mask
  }
  if(!table[key]){table[key]=i+1;indices[i]=count++}
  else indices[i]=indices[table[key]-1]
 }
 if(count>65535||count*10+n*2>=n*10)return null;
 const v=new Int16Array(count*3),rgba=new Uint32Array(count);
 for(let i=0;i<n;i++){
  const j=indices[i];rgba[j]=ink[i];
  v[3*j]=xyz[3*i];v[3*j+1]=xyz[3*i+1];v[3*j+2]=xyz[3*i+2]
 }
 return {xyz:v,color:new Uint8Array(rgba.buffer),indices:n<65536?indices:new Uint16Array(indices)}
}
function buildTiles7(material,source=cells){
 const group=new THREE.Group(),bins=new Map();
 group.name='Padurenan';
 for(const g of source.values()){
  // Keep dense small objects in their native 10 m cells. A 24 m
  // tile can cover several blocks of porches behind the camera.
  const step=reborn1012&&g.d>0&&Math.abs(g.x)<40&&Math.abs(g.z)<60?10:24;
  const x=Math.floor(g.x/step)*step+step/2,z=Math.floor(g.z/step)*step+step/2,id=x+z*4096+g.d*1e8;
  if(!bins.has(id))bins.set(id,{x,z,d:g.d,parts:[],count:0,r:0});
  const t=bins.get(id);t.parts.push(g);t.count+=g.used*3;t.r=Math.max(t.r,Math.hypot(x-g.x,z-g.z)+g.r)
 }
 for(const t of bins.values()){
  const compact=t.r<61,scale=compact?512:1,ys=compact?512:1;
  const xyz=compact?new Int16Array(t.count*3):new Float32Array(t.count*3);
  const color=new Uint8Array(t.count*4);let i=0,j=0;
  for(const g of t.parts){
   const a=g.data;
   for(let k=0;k<a.length;k+=10){
    const c=a[k+9],m=g.mat[k/10];
    for(let w=k;w<k+9;w+=3){
     xyz[i++]=Math.round((a[w]-t.x)*512)*scale/512;xyz[i++]=Math.round(a[w+1]*512)*ys/512;xyz[i++]=Math.round((a[w+2]-t.z)*512)*scale/512;
     color[j++]=c>>16;color[j++]=c>>8;color[j++]=c;color[j++]=m
    }
   }
  }
  const geom=new THREE.BufferGeometry();
  const pack=compact&&t.count>48?index9(xyz,color,t.count):null;
  geom.setAttribute('position',new THREE.BufferAttribute(pack?pack.xyz:xyz,3));
  geom.setAttribute('pigment',new THREE.BufferAttribute(pack?pack.color:color,4,true));
  if(pack)geom.setIndex(new THREE.BufferAttribute(pack.indices,1));
  geom.computeBoundingSphere();
  const mesh=new THREE.Mesh(geom,material);
  mesh.position.set(t.x,0,t.z);mesh.scale.set(1/scale,1/ys,1/scale);
  mesh.updateMatrix();mesh.matrixAutoUpdate=false;
  mesh.userData={r:t.r,tier:t.d};group.add(mesh)
 }
 return group
}
// Attach only nearby groups to the scene. Geometry is retained for the
// return trip. The broad pass includes each mesh's real horizontal extent.
function cluster10(tiles){
 const bins=new Map(),cache=[];
 for(const t of tiles.children.slice()){
  const x=Math.floor(t.position.x/96)*96+48,z=Math.floor(t.position.z/96)*96+48;
  const id=x+4096*z+t.userData.tier*1e8;
  if(!bins.has(id))bins.set(id,{x,z,r:0,tier:t.userData.tier,group:new THREE.Group()});
  const b=bins.get(id);
  b.r=Math.max(b.r,Math.hypot(t.position.x-x,t.position.z-z)+t.userData.r);
  b.group.add(t)
 }
 for(const b of bins.values())cache.push(b);
 return (c,low,range,tier=low?0:1)=>{
  const near=rearPass101?7:saving107()?(reborn1012?7:9):close106[tier];active106=0;
  const eyeY=reborn1012?c.y-level(c.z,c.x)+2:c.y;
  for(const b of cache){
   const reach=b.tier===2?near:b.tier===1?near*2.1:range+eyeY*.64;
   const active=(b.tier!==2||eyeY<35)&&(c.x-b.x)**2+(c.z-b.z)**2<(reach+b.r)**2;
   if(!active){if(b.group.parent)tiles.remove(b.group);continue}
   if(!b.group.parent)tiles.add(b.group);
   for(const t of b.group.children){
    const dx=c.x-t.position.x,dz=c.z-t.position.z;
    const sq=dx*dx+dz*dz;
    const r=t.userData.r;
    t.visible=sq<(reach+r)**2&&!behind107(c,t);
    if(reborn1012&&t.visible&&t.userData.tier>0&&Math.abs(c.pitch)<.48){
     // Reject only fully rearward cells, independent of screen aspect.
     if(dx*sx-dz*cz>r+6)t.visible=false
    }
    if(t.visible){
     active106++;
     const tight=reborn1012&&t.userData.tier>0&&tier===0;
     lod106(t,Math.max(0,Math.sqrt(sq)-(tight?3:8)),near)
    }
   }
  }
 }
}
function initThree7(gl){
 const T=THREE,renderer=new T.WebGLRenderer({...context7,canvas:view,context:gl});
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(60,1,.072,420);
 const webgl2=renderer.capabilities.isWebGL2;
 const mono=(data,w,h)=>{const t=new T.DataTexture(data,w,h,webgl2?T.RedFormat:T.LuminanceFormat);t.needsUpdate=true;return t};
 const noise=new Uint8Array(65536);for(let j=0;j<noise.length;j++)noise[j]=rand()*255;
 const grain=mono(noise,256,256);grain.wrapS=grain.wrapT=T.RepeatWrapping;
 grain.magFilter=T.LinearFilter;grain.minFilter=T.LinearMipmapLinearFilter;grain.generateMipmaps=true;
 function image(i){
  const f=art7[i],t=f?new T.Texture(f):new T.DataTexture(new Uint8Array([145,183,170,255]),1,1);
  t.flipY=false;t.needsUpdate=true;t.generateMipmaps=false;t.minFilter=t.magFilter=T.LinearFilter;return t
 }
 const points=Array.from({length:4},()=>new T.Vector3(0,-999,0));
 const uniforms={};
 for(const [key,value] of Object.entries({
  sh:mono(shade,S,2*S),atlas:image(1),cloudArt:image(0),grain,
  flash107:0,house107:0,wind105:1,depth104:0,sun104:new T.Vector3(),clipLeaves9:0,cloud9:0,rain9:0,wetness9:0,clock:0,sunset:0,night:0,mist:new T.Vector3(),tint:new T.Vector3(),reach:112,lamps:points,beam:new T.Vector3(),beamGrade:new T.Vector3()
 }))uniforms[key]={value};
 if(reborn1012){
  uniforms.blockShade={value:mono(new Uint8Array(384*384),384,384)};
  uniforms.blockOrigin={value:new T.Vector2(1e5,1e5)}
 }
 const material=new T.ShaderMaterial({uniforms,vertexShader:vertex7,fragmentShader:fragment7,side:T.DoubleSide,extensions:{derivatives:true}});
 const lightMode=()=>reborn1012&&(quality6==='eco'||quality6==='auto'&&matchMedia('(pointer: coarse)').matches);
 if(lightMode())material.defines.RB_LIGHT=1;
 const skybox=new T.Mesh(new T.BoxGeometry(2,2,2),new T.ShaderMaterial({
  uniforms,vertexShader:skyVertex7,fragmentShader:skyFragment7,side:T.BackSide,depthWrite:false
 }));
 skybox.frustumCulled=false;skybox.renderOrder=5;scene.add(skybox);
 const effects=reborn1012?effects1014(T,renderer,scene,camera,uniforms,skybox):null;
 let shaderError;
 renderer.debug.onShaderError=(gl,prog,v,f)=>{shaderError=new Error([gl.getShaderInfoLog(v),gl.getShaderInfoLog(f),gl.getProgramInfoLog(prog)].join(' '))};
 const trafficMesh=new T.Mesh(new T.BufferGeometry(),material);
 trafficMesh.frustumCulled=false;trafficMesh.name='Aktivitas';scene.add(trafficMesh);
 const tiles=buildTiles7(material);prep106(tiles);const select10=cluster10(tiles);scene.add(tiles);
 const outer108=wide1012()?(Fusion108.legacyMaterial=material,createFusionRenderer108(T,scene,Fusion108)):null;
 let max=0,xyz,color;
 function fill(a){
  const count=a.length/10*3;trafficMesh.visible=count>0;if(!count)return;
  if(max<count){
   max=Math.max(32768,2**Math.ceil(Math.log2(count)));
   trafficMesh.geometry.dispose();
   const g=trafficMesh.geometry=new T.BufferGeometry();
   xyz=new T.BufferAttribute(new Float32Array(max*3),3).setUsage(T.DynamicDrawUsage);
   color=new T.BufferAttribute(new Uint8Array(max*4),4,true).setUsage(T.DynamicDrawUsage);
   g.setAttribute('position',xyz);g.setAttribute('pigment',color)
  }
  let x=0,y=0;const p=xyz.array,b=color.array;
  for(let k=0;k<a.length;k+=10){
   const c=a[k+9];
   for(let i=k;i<k+9;i+=3){
    p[x++]=a[i];p[x++]=a[i+1];p[x++]=a[i+2];
    b[y++]=c>>16;b[y++]=c>>8;b[y++]=c;b[y++]=c>>>24===13?13:c===0xffecaf?5:0
   }
  }
  xyz.clearUpdateRanges();xyz.addUpdateRange(0,x);color.clearUpdateRanges();color.addUpdateRange(0,y);
  xyz.needsUpdate=color.needsUpdate=true;trafficMesh.geometry.setDrawRange(0,count)
 }
 fill([0,0,0,1,1,0,1,0,0,0x000000]);
 renderer.compile(scene,camera);
 if(shaderError)throw shaderError;
 const sync8=bikeScene8(scene,uniforms),syncContact=contactMesh101(scene);
 const nearby=[];
 return {webgl2,renderer,scene,camera,outer108,effects,resize(w,h){renderer.setSize(w,h,false)},
 focus104(){
  const w=Math.min(W,320),h=Math.round(w*H/W),buffer=new Uint8Array(w*h*4);
  const target=new T.WebGLRenderTarget(w,h),old=renderer.getRenderTarget();
  try{
   uniforms.depth104.value=1;renderer.setRenderTarget(target);renderer.render(scene,camera);
   renderer.readRenderTargetPixels(target,0,0,w,h,buffer)
  }finally{uniforms.depth104.value=0;renderer.setRenderTarget(old);target.dispose()}
  return (x,y)=>buffer[4*((h-1-Math.floor(y*h/H))*w+Math.floor(x*w/W))]/255
 },
 render(c,a){
  if(reborn1012&&!!material.defines.RB_LIGHT!==lightMode()){
   if(lightMode())material.defines.RB_LIGHT=1;else delete material.defines.RB_LIGHT;
   material.needsUpdate=true
  }
  const m=light6(),tier=rearPass101?0:tier103(),range=rearPass101?41:saving107()?50:ranges106[tier];
  camera.position.set(c.x,c.y,c.z);camera.rotation.set(c.pitch,-c.yaw,0,'YXZ');
  camera.aspect=W/H;camera.fov=Math.atan(CY/fx)*360/PI;
  camera.updateProjectionMatrix();skybox.position.copy(camera.position);
  select10(c,tier===0,range,tier);
  uniforms.clipLeaves9.value=rearPass101?.22:leafClip9();
  uniforms.sun104.value.fromArray(solar104());uniforms.cloud9.value=cloud104;uniforms.wetness9.value=wet104;
  const covered=floor81(c.x,c.z)>c.y;
  uniforms.wind105.value=wind105*(reborn1012?1.+rain104*.59:1.);uniforms.rain9.value=covered?0:rain104;
  if(!rearPass101)shade104=mix(shade104,covered?1.065:1,.12);
  uniforms.flash107.value=photo9?0:flash107;uniforms.house107.value=play105.lamp?1:0;
  uniforms.clock.value=townTime;uniforms.night.value=m.night;uniforms.sunset.value=m.sun;
  // Source world uses a gentler haze falloff over already-streamed tiles.
  // This changes only the fog uniform, not tile radius, LOD, geometry or the
  // original authored V10.7 view. Keep Super Hemat conservative.
  const sourceReach=fusionActive108()&&!rearPass101?Math.min(225,range*(saving107()?1.3:tier<=0?1.72:1.63)):range;
  uniforms.reach.value=sourceReach;if(outer108&&fusionActive108()&&!rearPass101)outer108.stats.sourceFogReach111=sourceReach;uniforms.tint.value.fromArray(m.rgb).multiplyScalar(shade104);uniforms.mist.value.fromArray(m.fog);
  if(m.night){
   nearby.length=0;
   for(const l of streetLights7){
    l.d=(c.x-l[0])**2+(c.z-l[2])**2;if(l.d<1800)nearby.push(l)
   }
   if(reborn1012)for(const l of lamps1014){l.d=(c.x-l[0])**2+(c.z-l[2])**2;if(l.d<1800)nearby.push(l)}
   nearby.sort((a,b)=>a.d-b.d);
   for(let i=0;i<4;i++)points[i].fromArray(nearby[i]||[0,-999,0]);
   const beam=beam101();
   uniforms.beam.value.set(beam?.x??0,beam?.z??0,beam?.yaw??0);
   uniforms.beamGrade.value.set(beam?.y??0,beam?.slope??0,beam?.reach??0)
  }
  if(outer108)outer108.update(c,tier,{range,fog:m.fog,night:m.night,tint:m.rgb,sun:m.sun,sunDirection:solar104(),rearPass:rearPass101,player:{x:pos.x,z:pos.z}});if(!fusionActive108())stream102(c,scene,material);sync8();syncContact();fill(a);if(effects)effects.frame(tier,m.night,wet104);else renderer.render(scene,camera)
 }}
}

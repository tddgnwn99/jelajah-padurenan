'use strict';
// Ultra: a single reflected view of the local road plane. Never sample a
// render target while writing to it. Eco & Balanced never allocate these FBOs.
function effects1014(T,renderer,scene,camera,u,sky){
 let mirror=null,last=-Infinity,bloom=null;
 const view=new T.PerspectiveCamera(),dir=new T.Vector3(),focus=new T.Vector3();
 const stats={reflections:0,bloom:0,extraCalls:0,extraTris:0};
 const rt=(w,h,depth=true)=>new T.WebGLRenderTarget(w,h,{depthBuffer:depth,stencilBuffer:false});
 Object.assign(u,{waterView:{value:null},waterVP:{value:new T.Matrix4()},waterLevel:{value:0},mirrorMode:{value:0}});
 function post(){
  const quad=(fragmentShader,uniforms)=>{
   const mat=new T.ShaderMaterial({uniforms,depthTest:false,depthWrite:false,vertexShader:
   'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader});
   const m=new T.Mesh(new T.PlaneGeometry(2,2),mat);m.frustumCulled=false;return m
  };
  const base=rt(1,1),bright=rt(1,1,false),step={value:new T.Vector2()};
  const cut=quad(`varying vec2 v; uniform sampler2D src;uniform vec2 px;
   vec3 lamp(vec2 p){vec3 c=texture2D(src,p).rgb;return c*smoothstep(.67,.95,max(max(c.r,c.g),c.b));}
   void main(){vec2 k=px*.25;gl_FragColor=vec4(.25*(lamp(v+k)+lamp(v-k)+lamp(v+vec2(k.x,-k.y))+lamp(v+vec2(-k.x,k.y))),1.);}`,
   {src:{value:base.texture},px:step});
  const mix=quad(`varying vec2 v; uniform sampler2D src,lights;uniform vec2 px;
   void main(){vec3 c=texture2D(src,v).rgb;vec3 halo=vec3(0.);
    for(int i=-2;i<=2;i++)for(int j=-2;j<=2;j++){
     vec2 o=vec2(float(i),float(j));halo+=texture2D(lights,v+o*px*1.35).rgb*exp(-.42*dot(o,o));}
    gl_FragColor=vec4(c+.062*halo*(1.-c),1.);}`,{src:{value:base.texture},lights:{value:bright.texture},px:step});
  return {base,bright,cut,mix,step,dispose(){base.dispose();bright.dispose();for(const m of [cut,mix]){m.geometry.dispose();m.material.dispose()}}}
 }
 const frame=(tier,night,wet)=>{
  if(rearPass101){const old=u.mirrorMode.value;u.mirrorMode.value=0;renderer.render(scene,camera);u.mirrorMode.value=old;return}
  const out=renderer.getRenderTarget(),info=renderer.info.render;
  stats.extraCalls=stats.extraTris=0;
  const account=()=>{stats.extraCalls+=info.calls;stats.extraTris+=info.triangles};
  const road=level(camera.position.z,camera.position.x)+.13;
  const reflect=tier===3&&wet>.28&&camera.position.y>road+.12&&camera.position.y<road+9;
  u.mirrorMode.value=0;
  if(reflect){
   if(!mirror){mirror=rt(384,216);last=-Infinity}
   const now=performance.now();
   if(now-last>=100||focus.distanceToSquared(camera.position)>9){
    last=now;focus.copy(camera.position);view.copy(camera);
    view.position.y=2*road-focus.y;
    camera.getWorldDirection(dir);dir.y*=-1;view.up.set(0,-1,0);view.lookAt(dir.add(view.position));
    view.updateMatrixWorld();u.waterVP.value.multiplyMatrices(view.projectionMatrix,view.matrixWorldInverse);
    u.waterLevel.value=road;u.waterView.value=null;u.mirrorMode.value=-1;
    sky.position.copy(view.position);
    try{renderer.setRenderTarget(mirror);renderer.render(scene,view);account();stats.reflections++}
    finally{sky.position.copy(camera.position);renderer.setRenderTarget(out);u.mirrorMode.value=0}
   }
   u.waterView.value=mirror.texture;u.mirrorMode.value=1
  }else if(mirror&&tier<3){u.waterView.value=null;mirror.dispose();mirror=null}
  if(tier<2||night<.29){
   if(bloom){bloom.dispose();bloom=null}
   renderer.render(scene,camera)
  }else{
   if(!bloom)bloom=post();
   const {base,bright,cut,mix,step}=bloom;
   base.setSize(W,H);bright.setSize(Math.ceil(W/4),Math.ceil(H/4));step.value.set(1/bright.width,1/bright.height);
   try{
    renderer.setRenderTarget(base);renderer.render(scene,camera);account();
    renderer.setRenderTarget(bright);renderer.render(cut,camera);account();
    renderer.setRenderTarget(out);renderer.render(mix,camera);stats.bloom++
   }finally{renderer.setRenderTarget(out)}
  }
  info.calls+=stats.extraCalls;info.triangles+=stats.extraTris
 };
 return {frame,stats}
}

// All reliefs use the authored building transforms. No additional blockers.
function landmarks1014(){
 const old=surfaceKind7,gold=0xe9b558,white=0xffefcd,green=0x115849;
 const line=(x,y,X,Y,z,w,color)=>rod(P(x,y,z),P(X,Y,z),w,w,color,5);
 function seal(x,y,z,r,n){
  const p=i=>P(x+r*(i%2?.68:1)*sin(PI*i/n),y+r*(i%2?.68:1)*cos(PI*i/n),z);
  for(let k=0;k<2*n;k++){
   tri(P(x,y,z),p(k),p(k+1),k%2?green:0x217563);
   rod(p(k),p(k+1),r*.064,r*.064,gold,4)
  }
 }
 at(-632,318,-PI/2);
 seal(0,5.82,-8.16,.55,5);
 for(const s of [-1,1]){
  quad(P(0,5.69,-8.12),P(s*.237,5.76,-8.12),P(s*.237,5.94,-8.12),P(0,5.87,-8.12),white);
  const a=s*3;
  box(a,5.56,-8.6,1.02,.13,1,white);
  box(a,1.05,-8.14,.37,2.57,.065,0x9c2f39);
  for(let k=0;k<3;k++)line(a-.18,2.72+k*.24,a+.18,2.9+k*.24,-8.091,.033,white)
 }
 at(-655,316,1.32);
 for(const s of [-1,1]){
  const a=s*3.64;
  box(a,1.28,13.814,.63,4.45,.048,green);
  for(let k=0;k<5;k++)seal(a,1.76+k*.87,13.85,.263,8);
  for(const i of [-1,1])box(a+i*.32,1.28,13.864,.04,4.45,.046,gold);
  rod(P(a,5.62,13.8),P(a,5.62,14.23),.04,.04,gold,5);
  line(a,5.62,a,5.31,14.23,.022,gold);
  surfaceKind7=5;rod(P(a,5.31,14.23),P(a,4.94,14.23),.17,.1,0xffd78a,6);
  surfaceKind7=0;rod(P(a,4.94,14.23),P(a,4.8,14.23),.14,.016,gold,6)
 }
 for(const t of [31,63,95]){
  at(...lake5(t,-11.5));
  box(0,4.25,1,3.82,1.08,.12,green);
  for(const y of [4.26,5.28])box(0,y,1.08,3.82,.04,.08,gold);
  panelText('VIDA',.37,4.78,1.078,.136,white);
  for(const s of [-1,1])quad(P(-1.22,4.43,1.1),P(-1.22+s*.32,4.72,1.1),P(-1.22+s*.38,5.11,1.1),P(-1.22+s*.04,4.87,1.1),s>0?0xbbd87e:0x72bb94)
 }
 at(6.51,-8.01,PI);
 for(const s of [-1,1])box(s*.86,2.66,0,.076,.76,.24,0x354345);
 box(0,2.78,.14,2.56,.64,.14,0x62402e);
 box(0,2.83,.22,2.45,.54,.034,green);
 panelText('K TEKNIK',0,3.1,.25,.068,white);
 surfaceKind7=5;box(0,2.765,.18,2.22,.034,.08,0xffdfad);
 surfaceKind7=old;at()
}

const lamps1014=[],vendors1014=[];
function market1014(c){
 if(!peopleOn||!prefs103.people||survey9!==null||time6===6)return;
 let remaining=tier103()?4:2;
 for(const a of vendors1014){
  const d=Math.hypot(a.x-c.x,a.z-c.z,c.y-a.y);
  if(d>24||d<.84||time6===0&&a.id%2)continue;
  walker(a.id,a.x,a.z,a.r,townTime,a.color,0x354451,a.id%3,d>11,
   {remoteY:a.y,pace:0,glance:.48*sin(townTime*.68+a.id),task:1+Math.floor((townTime+a.id)/6)%3,shelter:true});
  walkersVisible=true;if(!--remaining)break
 }
}

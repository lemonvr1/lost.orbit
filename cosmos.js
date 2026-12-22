// Only the two transit gates use camera-facing portals.
const clock8={value:0}
const lensShader=`
varying vec2 st;
uniform float clock8;
uniform float gate;
float hash(vec2 x){return fract(sin(dot(x,vec2(53.71,101.43)))*41223.71);}
void main(){
 vec2 p=(st-.5)*2.;
 float r=length(p);
 if(r>1.) discard;
 float a=atan(p.y,p.x);
 vec3 c=vec3(0.);
 float alpha=1.;
 if(gate>0.5){
  float z=sqrt(max(0.,1.-r*r));
  float arc=a+clock8*.14+z*2.;
  vec2 v=vec2(cos(arc),sin(arc))*(1.-z)*55.;
  float stars=step(.963,hash(floor(v)))*(1.-smoothstep(.035,.25,length(fract(v)-.5)));
  float band=.5+.5*sin(arc*3.+r*24.);
  c=mix(vec3(.04,.055,.19),vec3(.08,.49,.66),band*.5+r*.42);
  c+=vec3(.38,.24,.76)*pow(band,5.)*.45+stars;
  c+=vec3(.5,.89,1.)*(exp(-abs(r-.932)*73.)+.64*exp(-abs(r-.77)*108.));
  alpha=1.-smoothstep(.95,1.,r);
 }
 gl_FragColor=vec4(c,alpha);
}`
function lens(isGate){
 return new T.ShaderMaterial({uniforms:{clock8,gate:{value:isGate?1:0}},transparent:true,depthWrite:false,
 vertexShader:'varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:lensShader})
}
const gatewayMaterial=lens(true)
const lenses=[nearGate,farGate].map(i=>{
 const {hub,planet}=globe[i];planet.visible=false
 return mesh(hub,new T.PlaneGeometry(100,100),gatewayMaterial,0,0,0)
})
globe[abyss].planet.visible=false
const singularity=vesperModel(globe[abyss].hub)
const farStars=group(sky)
const dust=[]
for(let j=0;j<2200;j++){
 const a=j*2.3999,y=Math.sin(j*74.258)*Math.cos(j*87.66)*340
 dust.push(3000*Math.sin(a),y+640*Math.sin(a+.4),3000*Math.cos(a))
}
const cloudGeom=new T.BufferGeometry()
cloudGeom.setAttribute('position',new T.Float32BufferAttribute(dust,3))
farStars.add(new T.Points(cloudGeom,new T.PointsMaterial({color:0xbea4ff,size:1.9,sizeAttenuation:false})))
const cutscene=group(scene)
const tunnel=mesh(cutscene,new T.PlaneGeometry(14,14),gatewayMaterial,0,0,-12)
const fadeMat=new T.MeshBasicMaterial({transparent:true,depthTest:false,depthWrite:false,color:0x020615})
const veil=mesh(cutscene,new T.SphereGeometry(14,16,10),fadeMat,0,0,0)
fadeMat.side=T.BackSide;veil.renderOrder=90
const cutPanel=new T.Mesh(panel.geometry,panel.material.clone())
cutPanel.material.depthTest=false;cutPanel.material.transparent=true;cutPanel.renderOrder=91
cutPanel.position.set(0,-.43,-1.25);cutPanel.scale.setScalar(.75)
rig.add(cutPanel)
for(const k of ['quietMotion','noFlash']){
 try{$(k).checked=localStorage.getItem('lo.'+k)!=='off'}catch{}
 $(k).onchange=()=>{try{localStorage.setItem('lo.'+k,$(k).checked?'on':'off')}catch{}}
}
function routeGate(){
 const n=s.nav
 if(link||paused||!canRun()||n.sequence)return
 if(n.anchor===gateId(n)){
  startSequence(n,'cross');battle.warp=false;chart=false;save()
 }else{
  navigation('target',gateId(n));navigation('go');battle.warp=true
 }
}
$('passage').onclick=routeGate
function stepCut(dt){
 const ended=advanceSequence(s.nav,dt)
 if(!ended)return
 battle.warp=false;chart=false
 if(ended!=='cross')battle.hp=0
 lastUI=''
 signal(ended==='cross'?'PASSAGE COMPLETE':'SHIP LOST',ended==='cross'?650:120)
 save()
}
function regionHUD(line,n){
 const q=n.sequence
 if(q){
  if(q.kind==='cross'){
   line(n.far?'RETURN TO SATURN':'ENTERING THE VEIL',28,98,'#8beafc',48)
   line('Wormhole transit',28,177)
  }else{
   line('WARNING   /   TIDAL OVERLOAD',24,70,'#ff925b',41)
   line('RANGE   '+Math.round(length3(n.pos))+' km',24,150)
   line('HULL   '+Math.max(0,Math.round(100*(1-Math.pow(q.age/lossSeconds,2.2))))+'%   •   CONTROL LOST',24,225,'#ffc96c',33)
  }
 }else{
  line('VESPER   /   TIDAL WARNING',24,53,'#ff975e')
  line('CAPTURE IN '+Math.max(0,Math.ceil(length3(n.pos)-364))+' km',24,117)
  line('Turn away and thrust to escape',24,176,'#ffcf8b')
  line('Guide to a planet to retreat',24,240,'#90ede4',30)
 }
 tex.needsUpdate=true
}
let cutActive=false
function renderCosmos(time){
 const n=s.nav,q=n?.sequence
 const reduced=$('quietMotion').checked
 clock8.value=reduced?0:time*.001
 farStars.visible=!!n?.far
 beltRing.visible=!n?.far
 for(const face of lenses)face.quaternion.copy(universe.quaternion).invert()
 const active=!!q&&(!paused||!!session)
 drawCapture(n,q,active,time,reduced)
 const gate=active&&q.kind==='cross'
 cutscene.visible=gate;cutPanel.visible=!!gate
 if(cutActive!==active){lastUI='';cutActive=active}
 if(!gate)return
 scene.background.set(0x04071a)
 universe.visible=world.visible=cabin.visible=panel.visible=strip.visible=hero.visible=false
 for(const {seat} of seats)seat.visible=false
 cutscene.position.set(rig.position.x,1.6,0)
 const p=Math.min(1,q.age/3)
 tunnel.scale.setScalar(reduced?1:1+3*p*p)
 veil.material.color.set(!$('noFlash').checked?0xbcdafa:0x020516)
 veil.material.opacity=Math.sin(Math.PI*p)**6*.85
}
function cosmosUI(){
 const n=s.nav
 $('passage').hidden=!!link||!canRun()||!!n?.sequence
 if(!n)return
 $('passage').textContent=n.anchor===gateId(n)?'Enter gate':n.far?'Return gate':'Wormhole'
 if(n.far){$('board').hidden=true;$('homeward').hidden=true;$('titan').hidden=true}
 if(n.sequence){
  for(const el of $('bar').children)el.hidden=el.id!=='pause'
  $('help').textContent=n.sequence.kind==='cross'?'Transit in progress':'Emergency • Flight controls offline'
  $('touch').hidden=true
 }else if(!paused&&!session&&navigator.maxTouchPoints)$('touch').hidden=false
 if(n.far&&!n.sequence&&!n.trip&&!n.dead&&!n.belt&&!walking&&!labOpen)$('help').textContent='VESPER   ·   G Guide   ·   O Return gate   ·   L Land   ·   M Chart'
}

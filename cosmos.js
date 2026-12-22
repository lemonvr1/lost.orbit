// Stylized lenses are rendered in world space. Their planes face the ship,
// leaving independent eye poses and the headset horizon untouched.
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
 }else{
  float edge=.31;
  float ring=exp(-abs(r-edge)*85.);
  float j=sin(183.*r+sin(a*4.-clock8)*2.)*.14+.85;
  float height=p.y-p.x*.14;
  float disc=length(vec2(p.x,height*5.6));
  float broad=exp(-abs(disc-.59)*4.)*(.75+.25*sin(disc*145.-a*2.+clock8*2.));
  float arc=length(vec2(p.x,height*1.48));
  float halo=exp(-abs(arc-.55)*14.)*j;
  float amount=broad*1.5+halo+ring*1.6;
  c=vec3(1.,.39,.1)*amount+vec3(.54,.72,.56)*pow(max(0.,amount-.65),1.5);
  c+=vec3(.29,.06,.13)*exp(-abs(r-edge)*4.);
  alpha=clamp(amount*3.+.24,0.,1.)*(1.-smoothstep(.77,1.,r));
  if(r<edge){c=vec3(.003,.004,.016)+ring*vec3(.7,.43,.23);alpha=1.;}
 }
 gl_FragColor=vec4(c,alpha);
}`
function lens(isGate){
 return new T.ShaderMaterial({uniforms:{clock8,gate:{value:isGate?1:0}},transparent:true,depthWrite:false,
 vertexShader:'varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:lensShader})
}
const gatewayMaterial=lens(true),blackMaterial=lens(false)
const lenses=[nearGate,farGate,abyss].map(i=>{
 const {hub,planet}=globe[i];planet.visible=false
 const size=i===abyss?1180:100
 return mesh(hub,new T.PlaneGeometry(size,size),i===abyss?blackMaterial:gatewayMaterial,0,0,0)
})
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
const disc=mesh(cutscene,new T.PlaneGeometry(24,24),blackMaterial,0,0,-16)
const tunnel=mesh(cutscene,new T.PlaneGeometry(14,14),gatewayMaterial,0,0,-12)
const miniature=group(cutscene)
oval(miniature,0,0,0,.36,.32,.85,white)
oval(miniature,0,.18,-.23,.28,.22,.44,ink)
for(const d of [-1,1]){
 box(miniature,d*.55,0,.17,1,.09,.46,steel,true).rotation.y=-d*.42
 box(miniature,d*.3,0,.64,.2,.18,.15,cyan)
}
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
  const status=q.kind==='cross'?(n.far?'RETURN TO SATURN':'ENTERING THE VEIL'):q.kind==='stretch'?'TIDAL STRETCH':'ORBITAL SLING'
  line(status,28,98,'#8beafc',48)
  line(q.kind==='cross'?'Wormhole transit':q.kind==='stretch'?'Hull integrity lost':q.age<3.3?'Uncontrolled spiral':'Ejected into deep space',28,177)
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
 cutscene.visible=cutPanel.visible=active
 if(cutActive!==active){lastUI='';cutActive=active}
 if(!active)return
 scene.background.set(0x04071a)
 universe.visible=world.visible=cabin.visible=panel.visible=strip.visible=hero.visible=false
 for(const {seat} of seats)seat.visible=false
 cutscene.position.set(rig.position.x,1.6,0)
 const crossing=q.kind==='cross',p=Math.min(1,q.age/(crossing?3:5))
 tunnel.visible=crossing;disc.visible=!crossing;miniature.visible=!crossing
 tunnel.scale.setScalar(reduced?1:1+3*p*p)
 const ejected=q.kind==='eject'
 const angle=reduced?.3+p*.65:Math.min(p,.66)*9
 const radius=reduced?(ejected?2.5+Math.max(0,p-.55)*4:2.8-1.8*p):ejected?3.6+Math.max(0,p-.66)*24:4*(1-p)
 miniature.position.set(Math.cos(angle)*radius,Math.sin(angle)*radius*.56,-9)
 miniature.rotation.set(.2,angle,angle)
 if(!ejected){
  miniature.scale.set(Math.max(.06,1-p),Math.max(.06,1-p),1+p*p*(reduced?1:8))
 }else miniature.scale.setScalar(1)
 veil.material.color.set(!$('noFlash').checked&&crossing?0xbcdafa:0x020516)
 veil.material.opacity=crossing?Math.sin(Math.PI*p)**6*.85:Math.max(0,(p-.78)/.22)
}
function cosmosUI(){
 const n=s.nav
 $('passage').hidden=!!link||!canRun()||!!n?.sequence
 if(!n)return
 $('passage').textContent=n.anchor===gateId(n)?'Enter gate':n.far?'Return gate':'Wormhole'
 if(n.far){$('board').hidden=true;$('homeward').hidden=true;$('titan').hidden=true}
 if(n.sequence){
  for(const el of $('bar').children)el.hidden=el.id!=='pause'
  $('help').textContent='Transit in progress'
  $('touch').hidden=true
 }else if(!paused&&!session&&navigator.maxTouchPoints)$('touch').hidden=false
 if(n.far&&!n.sequence&&!n.trip&&!n.dead&&!n.belt&&!walking&&!labOpen)$('help').textContent='VESPER   ·   G Guide   ·   O Return gate   ·   L Land   ·   M Chart'
}

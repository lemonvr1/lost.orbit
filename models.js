const white=0xe3eff7,ink=0x142137,steel=0x526681
const sphere=new T.SphereGeometry(1,24,16)
function oval(p,x,y,z,w,h,d,c){
 const o=mesh(p,sphere,new T.MeshStandardMaterial({color:c,roughness:.42}),x,y,z)
 o.scale.set(w,h,d);return o
}
function suit(parent,accent,head=true){
 const a=group(parent)
 oval(a,0,1,0,.255,.35,.17,ink)
 box(a,0,1.13,-.17,.455,.51,.21,steel,true)
 oval(a,0,1.22,0,.303,.255,.2,white)
 oval(a,0,.88,0,.25,.118,.19,steel)
 box(a,0,1.15,.173,.265,.181,.064,ink,true)
 box(a,0,1.19,.21,.215,.045,.01,accent)
 for(let j=0;j<4;j++)box(a,j*.052-.078,1.122,.21,.032,.022,.01,j===3?gold:steel)
 for(const side of [-1,1]){
  const limb=group(a);limb.position.set(side*.32,1.31,0);limb.rotation.z=side*.15
  oval(limb,0,-.153,0,.108,.214,.11,ink)
  oval(limb,0,-.045,0,.134,.135,.14,accent)
  oval(limb,0,-.087,0,.137,.115,.141,white)
  oval(limb,0,-.34,.035,.104,.163,.104,white)
  oval(limb,0,-.45,.066,.101,.066,.099,accent)
  oval(limb,0,-.54,.08,.09,.119,.097,ink)
  oval(limb,-side*.078,-.53,.14,.035,.065,.036,steel)
  const x=side*.143
  oval(a,x,.6,0,.127,.286,.134,ink)
  oval(a,x,.65,.054,.116,.158,.11,white)
  oval(a,x,.42,.095,.116,.104,.095,steel)
  oval(a,x,.268,0,.128,.158,.14,white)
  oval(a,x,.177,0,.127,.06,.136,accent)
  oval(a,x,.094,.043,.134,.11,.194,ink)
  box(a,x,.043,.048,.258,.065,.333,steel,true)
  box(a,side*.206,.89,.14,.08,.132,.076,ink,true)
 }
 if(head){
  oval(a,0,1.415,0,.228,.094,.217,ink)
  oval(a,0,1.456,0,.217,.064,.213,accent)
  oval(a,0,1.665,0,.272,.263,.262,white)
  oval(a,0,1.661,.087,.27,.211,.218,ink)
  const visor=oval(a,0,1.66,.104,.257,.188,.215,ink)
  visor.material=new T.ShaderMaterial({
   vertexShader:'varying vec3 v; void main(){v=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`varying vec3 v;void main(){vec3 n=normalize(v);float h=n.y+.19*n.x+.14*n.x*n.x;
    vec3 a=mix(vec3(.025,.05,.12),vec3(.12,.36,.57),smoothstep(.05,.85,h));
    a+=vec3(.1,.7,.92)*exp(-abs(h+.14)*11.);
    a+=vec3(.78,.89,1.)*smoothstep(.67,.71,h)*(1.-smoothstep(-.45,.6,n.x));
    a+=vec3(.23,.48,.69)*pow(1.-max(n.z,0.),3.);
    gl_FragColor=vec4(a,1.);}`})
  for(const d of [-1,1]){
   oval(a,d*.264,1.65,0,.055,.128,.13,steel)
   oval(a,d*.301,1.65,0,.028,.094,.096,accent)
   box(a,d*.17,1.82,.167,.073,.028,.044,accent)
  }
 }
 return a
}
const hero=suit(scene,0xff802c)
hero.rotation.set(.04,-.52,-.06)
const body=suit(rig,cyan,false);body.position.y=-1.6;body.rotation.y=Math.PI
const seats=[0,-1.13,1.13].map((x,i)=>{
 const seat=group(scene);seat.position.set(x,0,.54)
 box(seat,0,.44,0,.54,.75,.44,steel,true)
 oval(seat,0,.82,-.15,.38,.11,.38,ink)
 box(seat,0,1.16,.12,.58,.85,.17,ink,true)
 oval(seat,0,1.58,.12,.29,.17,.11,steel)
 for(let side of [-1,1])box(seat,side*.27,1.21,.025,.036,.74,.055,[cyan,gold,0xb18bff][i])
 const mate=suit(seat,[cyan,gold,0xb18bff][i]);mate.rotation.y=Math.PI;mate.position.set(0,-.04,-.33)
 return {seat,mate}
})
const raider=group(scene)
oval(raider,0,0,0,1.55,.68,1.1,0x75399c)
oval(raider,0,.18,.55,.96,.5,.8,ink)
const eye=oval(raider,0,.18,1.21,.61,.13,.18,0xff245b)
for(const d of [-1,1]){
 const fin=mesh(raider,new T.ConeGeometry(.83,3.6,5),new T.MeshStandardMaterial({color:0xb06bea,flatShading:true}),d*1.95,0,0)
 fin.rotation.z=-d*1.93;fin.scale.z=.4
 box(raider,d*1.81,-.15,.39,1.9,.086,.1,0xff3866).rotation.z=-d*.36
}
const bolts=Array.from({length:3},()=>oval(scene,0,0,0,.33,.33,.8,0xff124c))
for(const o of bolts)o.material=material(0xff3366)
const beam=box(scene,0,0,0,.07,.07,1,cyan)
const dock=group(world);dock.position.set(0,1.6,-1450)
hoop(dock,5.5,.45,steel);hoop(dock,5.12,.093,gold)
for(let i=0;i<12;i++){
 const a=group(dock);a.rotation.z=i*Math.PI/6
 box(a,0,6,0,2.7,1.4,2.5,steel,true);box(a,0,5.75,1.27,1.78,.13,.06,cyan)
}
function showModels(t){
 const front=paused&&!session
 hero.visible=front
 cabin.visible=!front;world.visible=!front
 if(front){
  const scale=Math.min(1,cam.aspect*.67)
  hero.scale.setScalar(scale);hero.position.set(cam.aspect*.48,1.6-1.4*scale+Math.sin(t*.001)*.014,-1.46)
 }
 const i=roles.indexOf(role)
 const team=link?remoteTeam:roster()
 seats.forEach(({seat,mate},j)=>{
  seat.visible=!front&&(walking||i!==j)
  mate.visible=team.includes(roles[j])&&i!==j
 })
 if(!walking){
  rig.position.x=seats[i].seat.position.x
  panel.position.x=rig.position.x
 }
 panel.visible=!front
 const f=battle.foe
 raider.visible=!!f&&!front
 if(f){
  raider.position.set(f.x,1.6+f.y,f.z)
  raider.rotation.z=-f.x*.035
  eye.material.color.set(f.phase==='Charging'?0xffef36:0xff1255)
 }
 bolts.forEach((o,j)=>{
  const p=battle.bolts[j];o.visible=!!p&&!front
  if(p)o.position.set(p.x*(1-p.t)+p.tx-s.x,1.6+p.y*(1-p.t)+p.ty-s.y,p.z*(1-p.t))
 })
 beam.visible=!!f&&battle.beam>0&&!front
 if(beam.visible){
  const origin=new T.Vector3(-1,-.2,-2)
  beam.position.lerpVectors(origin,raider.position,.5)
  beam.scale.z=origin.distanceTo(raider.position);beam.lookAt(raider.position)
 }
 scene.background.set(battle.flash>0&&!front?0x660924:0x050b20)
}

// A physical button strip below the forward window. Touch a pad with a VR grip.
const strip=group(scene)
const pads=['BOOST','WARP','PULSE','POWER'].map((name,j)=>{
 const pad=box(strip,(j-1.5)*.148,0,0,.135,.056,.02,[cyan,white,gold,0xb18bff][j])
 const c=document.createElement('canvas');c.width=256;c.height=96
 const ctx=c.getContext('2d')
 ctx.fillStyle='#'+pad.material.color.getHexString();ctx.fillRect(0,0,256,96)
 ctx.fillStyle='#0b1730';ctx.font='bold 55px monospace';ctx.textAlign='center';ctx.fillText(name,128,68)
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;pad.material.map=map
 pad.userData.press=()=>j===0?action():operate(name.toLowerCase())
 return pad
})
const wing=group(cabin)
box(wing,2.72,.48,-3.6,2.5,.185,1.12,steel,true).rotation.y=.27
box(wing,3.84,.58,-3.91,.19,.105,.87,cyan)
function controls(){
 wing.visible=battle.wing
 strip.visible=!labOpen&&!s.nav?.trip&&!s.nav?.dead&&!walking&&!paused&&!!session
 if(!strip.visible)return
 strip.position.set(rig.position.x,1.12,-.56);strip.rotation.x=-.53
 strip.updateMatrixWorld()
 for(const pad of pads){
  const pt=pad.getWorldPosition(new T.Vector3())
  const near=hands.some(h=>h.visible&&h.getWorldPosition(new T.Vector3()).distanceTo(pt)<.071)
  if(near&&!pad.userData.down)pad.userData.press()
  pad.userData.down=near
  pad.position.z=near?-.016:0
 }
}

const stations=[[-1.83,2.6,'MINING'],[1.83,2.6,'STORAGE'],[0,4.22,'AIRLOCK']].map(([x,z,name],j)=>{
 const a=group(cabin);a.position.set(x,1.4,z);a.rotation.y=j===0?1.96:j===1?-1.96:Math.PI
 if(j!==2){
  box(a,0,-.72,0,1.15,1.34,.47,steel,true)
  for(let y=0;y<3;y++)box(a,0,-.37-y*.34,.25,.85,.25,.035,ink,true)
  box(a,0,.35,0,1.12,.56,.34,ink,true)
 }
 const c=document.createElement('canvas');c.width=512;c.height=168
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace
 mesh(a,new T.PlaneGeometry(1.02,.334),new T.MeshBasicMaterial({map}),0,j===2?.69:.36,.18)
 return {a,name,map}
})
for(let j=0;j<5;j++)box(cabin,0,.26+j*.46,4.65,1.25,.034,.02,cyan)
function service(){
 if(!walking||paused)return
 if(peer)return sendCrew('service',0,localPose())
 const leg=s.nav?s.nav.anchor:Math.min(5,Math.floor(s.distance/240))
 const answer=workStation(jobAt(localPose()),leg,battle,role)
 signal(answer?answer.toUpperCase():'UNAVAILABLE',answer?660:130)
 save()
}
function facilities(){
 lockDoor.position.x=lockSeam.position.x=battle.airlock?1.6:0
 const leg=s.nav?s.nav.anchor:Math.min(5,Math.floor(s.distance/240))
 const lines=[leg<0?'ENTER ORBIT':battle.mined.includes(leg)?'SURVEY COMPLETE':'EXTRACT 1 ORE','ORE '+battle.ore+'  /  REPAIR',battle.docked?(battle.airlock?'CLOSE':'OPEN'):'DOCK FIRST']
 stations.forEach(({a,name,map},i)=>{
  const near=walking&&a.position.distanceTo(rig.position)<1.48
  const msg=link&&i===2?'PILOT ONLY':(near?(session?'A • ':'Q / USE • '):'')+lines[i]
  if(map.label===msg)return
  map.label=msg
  const c=map.image.getContext('2d');c.fillStyle='#0a1428';c.fillRect(0,0,512,168)
  c.fillStyle='#67eeea';c.font='bold 46px monospace';c.fillText(name,16,64)
  c.fillStyle='#ffc563';c.font='bold 31px monospace';c.fillText(msg,16,127,484);map.needsUpdate=true
 })
}

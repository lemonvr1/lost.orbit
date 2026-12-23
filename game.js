'use strict'
const $=id=>document.getElementById(id), T=THREE
const scene=new T.Scene(),cam=new T.PerspectiveCamera(72,innerWidth/innerHeight,.03,50000)
const renderer=new T.WebGLRenderer({antialias:true})
renderer.xr.enabled=true
renderer.xr.setReferenceSpaceType('local')
document.body.append(renderer.domElement)
const group=(parent=scene)=>{const o=new T.Group();parent.add(o);return o}
const rig=group(),world=group(),sky=group()
rig.add(cam)
const material=color=>new T.MeshBasicMaterial({color})
function mesh(p,g,m,x,y,z){
 const o=new T.Mesh(g,m);p.add(o);o.position.set(x,y,z);return o
}
const cube=new T.BoxGeometry()
function box(p,x,y,z,w,h,l,c,lit=false){
 const o=mesh(p,cube,lit?new T.MeshStandardMaterial({color:c,flatShading:true}):material(c),x,y,z)
 o.scale.set(w,h,l);return o
}
scene.background=new T.Color(0x050b20)
scene.add(new T.HemisphereLight(0xe5f8ff,0x6f8cc4,1.7))
const sun=new T.DirectionalLight(0xffe2c3,2.3);sun.position.set(4,6,2);scene.add(sun)
let seed=51
function rand(){seed=seed*16807%2147483647;return seed/2147483647}
let stars=[]
for(let i=0;i<8000;i++)stars.push((rand()-.5)*8000,(rand()-.5)*8000,(rand()-.5)*8000)
sky.add(new T.Points(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(stars,3)),new T.PointsMaterial({size:1.7,sizeAttenuation:false,color:0xb2dfff})))
// Procedural ocean, island and cloud bands.
const earth=mesh(sky,new T.SphereGeometry(1500,96,64),new T.ShaderMaterial({
 vertexShader:'varying vec3 n;void main(){n=normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 n;
 float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.54);}
 float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
 float f(vec2 p){return noise(p)*.52+noise(2.1*p)*.26+noise(4.*p)*.14+noise(10.*p)*.08;}
 void main(){vec3 v=normalize(n);vec2 p=v.xy+v.z*vec2(.32,-.61);float t=f(p*8.);float c=f(p*vec2(14.,36.)+t*2.);
 vec3 a=mix(vec3(.04,.24,.57),vec3(.11,.65,.8),smoothstep(.43,.54,t));
 if(t>.54)a=mix(vec3(.18,.58,.46),vec3(.69,.73,.45),smoothstep(.58,.72,t));
 a=mix(a,vec3(.88,.97,1.),smoothstep(.56,.65,c));
 a*=smoothstep(-.35,.45,dot(v,normalize(vec3(.9,.48,-.16))))*.86+.14;
 float rim=1.-smoothstep(.65,.79,dot(v,normalize(vec3(-.48,.36,.81))));
 gl_FragColor=vec4(mix(a,vec3(.34,.81,1.),rim*.92),1.);}`
}),1100,-825,-1850)
mesh(sky,new T.IcosahedronGeometry(100,3),new T.MeshStandardMaterial({flatShading:true,color:0xb7bed5}),-490,280,-1100)
// One shared mesh for the background field instead of 90 draw calls.
const trainingRocks=new T.InstancedMesh(new T.DodecahedronGeometry(1),new T.MeshStandardMaterial({color:0x786f85,flatShading:true}),90)
const trainingStone=new T.Object3D()
for(let i=0;i<trainingRocks.count;i++){
 trainingStone.scale.setScalar(rand()*6+1)
 trainingStone.position.set((i%2?1:-1)*(30+rand()*120),rand()*120-60,-rand()*1700)
 trainingStone.updateMatrix();trainingRocks.setMatrixAt(i,trainingStone.matrix)
}
world.add(trainingRocks)
const cyan=0x51ffed,gold=0xffb332,dark=0x14253d
function hoop(p,r,t,color){return mesh(p,new T.TorusGeometry(r,t,6,64),material(color),0,0,0)}
const cells=[]
gates.forEach(([x,y],i)=>{
 const gate=group(world);gate.position.set(x,y,-240*(i+1))
 hoop(gate,4,.13,cyan);hoop(gate,4.32,.18,dark)
 for(let j=0;j<8;j++){const arm=group(gate);arm.rotation.z=j*Math.PI/4;box(arm,0,4.4,0,.5,.78,.64,0x426083,true);box(arm,0,4.42,.34,.23,.6,.07,cyan)}
 const [a,b,z]=cellAt(i),cell=group(world);cell.position.set(a,b,-z)
 mesh(cell,new T.OctahedronGeometry(1.25),material(gold),0,0,0)
 hoop(cell,1.65,.07,0xffe592);cells.push(cell)
})
// Cabin floor, canopy, control banks and pressure door
const cabin=group(scene)
box(cabin,0,-.09,5.5,10,.18,16,dark,true)
box(cabin,0,4.2,5.5,10,.22,16,dark,true)
for(const d of [-1,1]){
 box(cabin,d*5,2,5.5,.2,4.25,16,dark,true)
 box(cabin,d*2.5,2,-2.36,.18,4.4,.25,dark,true).rotation.z=d*.24
 box(cabin,d*1.3,.01,5.9,.045,.02,14,cyan)
 box(cabin,d*4.79,3.22,5.5,.06,.08,16,cyan)
 box(cabin,d*2.18,4.06,5.5,.18,.04,15,0xc9f9ff)
 for(let i=0;i<7;i++){
  const z=-1.7+i*2.42
  box(cabin,d*4.8,2,z,.3,4.1,.19,0x375174,true)
  box(cabin,d*4.38,3.72,z,1.38,.25,.19,0x4a6883,true).rotation.z=d*-.7
  box(cabin,d*2.65,.016,z,1.35,.016,.06,i%3?0x4b6787:gold)
 }
 box(cabin,d*1.68,.68,-1.44,1.47,.85,.8,0x2c4560,true)
 for(let j=0;j<8;j++)box(cabin,d*(1.07+.15*j),1.12,-1.3,.08,.04,.2,j%3?cyan:gold)
}
box(cabin,0,2,13.45,10,4.3,.25,dark,true)
const lockDoor=box(cabin,0,1.4,13.23,2,2.8,.2,0x38516d,true)
const lockSeam=box(cabin,0,1.4,13.1,.03,2.8,.03,gold)
box(cabin,0,.45,-1.6,5,.94,.7,dark,true)
const hands=[]
for(let i=0;i<2;i++){
 const grip=renderer.xr.getControllerGrip(i);rig.add(grip)
 box(grip,0,0,0,.105,.11,.17,0xd8e3ed,true)
 box(grip,0,0,.06,.115,.117,.03,gold)
 hands.push(grip)
}
const cv=document.createElement('canvas');cv.width=1024;cv.height=288
const ctx=cv.getContext('2d'),tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace
const panel=mesh(scene,new T.PlaneGeometry(1.48,.416),new T.MeshBasicMaterial({map:tex}),0,1.03,-1.23)
panel.rotation.x=-.32
let battle=sortie()
let key='lostOrbit.campaign.5';const keys=new Set()
let s=fresh(),paused=true,walking=false,fast=0,notice='',timer=0,audio,session=null,previous={},last=0,hudTime=0
try{
 const data=JSON.parse(localStorage.getItem(key))
 if(data){s=data.s;battle=data.battle||sortie();$('sound').checked=data.sound;$('low').checked=data.low;$('start').textContent='Resume flight →';$('reset').hidden=false}
}catch{}
function save(){
 if(peer)return
 try{localStorage.setItem(key,JSON.stringify({s,battle,low:$('low').checked,sound:$('sound').checked}))}
 catch{$('status').textContent='Storage unavailable. This run is temporary.'}
}
function resize(){
 if(session)return
 cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()
 renderer.setPixelRatio($('low').checked?.85:Math.min(1.6,devicePixelRatio))
 renderer.setSize(innerWidth,innerHeight)
}
onresize=resize;resize()
function signal(msg,hz){
 notice=msg;timer=1.3
 if(!audio||!$('sound').checked)return
 const tone=audio.createOscillator(),gain=audio.createGain()
 tone.frequency.value=hz;gain.gain.value=.055
 tone.connect(gain);gain.connect(audio.destination)
 gain.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.28);tone.start();tone.stop(audio.currentTime+.3)
}
function hud(){
 ctx.fillStyle='#091627';ctx.fillRect(0,0,1024,288)
 function line(msg,x,y,c='#eefaff',size=34){
  ctx.fillStyle=c;ctx.font='bold '+size+'px monospace';ctx.fillText(msg,x,y)
 }
 if(s.nav?.sequence||s.nav?.tidal)return regionHUD(line,s.nav)
 if(s.nav?.belt)return beltHud(line)
 if(labOpen)return labHUD(line)
 if(s.nav&&(s.nav.trip||s.nav.dead||s.nav.hot))return fieldHUD(line)
 if(s.nav)return solarHUD(line)
 const done=s.distance>=1440,i=Math.min(5,Math.floor(s.distance/240))
 const [a,b,z]=cellAt(i),[x,y]=gates[i]
 function guide(u,v,d){
  const dx=Math.round(u-s.x),dy=Math.round(v-s.y)
  return (dx?Math.abs(dx)+(dx>0?'R ':'L '):'')+(dy?Math.abs(dy)+(dy>0?'U ':'D '):'')+Math.ceil(d-s.distance)+'m'
 }
 line(role.toUpperCase()+'  '+(link?remoteTeam.length:roster().length)+'/3',25,47,'#72f4e6')
 line('GATES '+s.hits+'/6    CELLS '+s.cells,330,47)
 line((done?0:fast>0?75:speedOf(battle))+' m/s',845,47,'#72f4e6')
 line('ENERGY '+Math.floor(s.energy)+' / '+s.cap,25,103)
 ctx.fillStyle='#663940';ctx.fillRect(395,78,600,25)
 ctx.fillStyle='#30485f';ctx.fillRect(395,78,s.cap*6,25)
 ctx.fillStyle=fast>0?'#ffb332':'#72f4e6';ctx.fillRect(395,78,s.energy*6,25)
 line(!battle.hp?'SHIP DISABLED   •   BOOST TO RETRY':battle.docked?'DOCKED  /  BOOST FOR NEXT LAP':done?'ALIGN  '+guide(0,0,1440)+'   /   BOOST TO DOCK':link&&remoteHold?'PILOT ON HOLD':paused?'FLIGHT PAUSED':walking?'DECK   /   FLIGHT ON HOLD':'GATE '+(i+1)+'  '+guide(x,y,240*(i+1)),25,162,'#72f4e6')
 if(!paused&&!walking&&!done&&s.distance<z&&!s.used.includes(i))line('CELL '+guide(a,b,z),552,162,'#ffd675')
 const foe=battle.foe
 line('HULL '+Math.ceil(battle.hp)+'   SHIELD '+Math.ceil(battle.shield)+'   '+powers[battle.power].toUpperCase()+'   KOs '+battle.kills,25,215,battle.flash?'#ff455c':'#fcbb68',31)
 line(battle.bolts.length?'INCOMING   /   MOVE TO DODGE':timer>0?notice:foe?'RAIDER  '+foe.hp+'/5   '+foe.phase.toUpperCase():fast>0?'OVERDRIVE':battle.warp?'WARP ENGAGED':'EARTH ORBIT   /   SECTOR 01',25,267,battle.bolts.length?'#ff6277':'#a8c0de',30)
 tex.needsUpdate=true
}
function menu(p){
 paused=p;if(p)labOpen=false;lastUI="";keys.clear();save();uiMode()
 $('menu').hidden=!p||!!session
 $('bar').hidden=p||!!session
 const touch=navigator.maxTouchPoints>0
 $('touch').hidden=!touch||p||!!session
 $('help').hidden=touch||p||!!session
 if(!peer){$('start').textContent='Resume solo →';$('reset').hidden=false}
}
function deck(){
 if(s.nav?.sequence||s.nav?.trip||s.nav?.dead||s.nav?.belt||labOpen)return
 walking=!walking;rig.position.set(0,1.6,walking?1.6:0);if(walking&&peer)rig.position.x=seats[roles.indexOf(role)].seat.position.x;rig.rotation.y=0;cam.rotation.set(0,0,0)
 $('boost').textContent=walking?'Use':'Boost';$('deck').textContent=walking?'Seat':'Deck';menu(false)
}
rig.position.y=1.6
function action(){
 if(paused||walking||link||s.nav?.belt)return
 if(s.nav?.sequence)return
 if(s.nav?.anchor===gateId(s.nav||{})){routeGate();return}
 if(s.nav){navigation('boost');return}
 if(!battle.hp){s={...fresh(),teamOps:s.teamOps,cap:s.cap,energy:s.cap,lap:s.lap};battle=sortie();fast=timer=0;save();return}
 if(s.distance>=1440){
  if(!battle.docked){
   if(Math.hypot(s.x,s.y)<2){battle.docked=true;battle.wing=true;battle.hp=100;signal('DOCKING COMPLETE',650);save()}
   else signal('MOVE TO CENTER',170)
   return
  }
  battle=sortie()
  s={...fresh(),teamOps:s.teamOps,cap:s.cap,energy:s.energy,lap:s.lap+1};timer=fast=0;save();return
 }
 if(fast>0)return
 battle.warp=false
 if(boost(s)){fast=3;signal('OVERDRIVE  ×3',310);save()}
 else signal(s.cap<=50?'FIND AN AMBER CELL':'RECHARGING',125)
}
function begin(){
 if(!audio&&window.AudioContext)audio=new AudioContext()
 audio?.resume();resize();menu(false)
}
$('start').onclick=begin
$('pause').onclick=()=>menu(true)
$('deck').onclick=deck
$('reset').onclick=()=>{
 if(!confirm('Clear saved flight progress and restore capacity?'))return
 s=fresh();if($('mode').value==='campaign')s.nav=campaignStart();else if($('mode').value==='solar')s.nav=initNav();battle=sortie();fast=timer=0;if(walking)deck();begin()
}
$('sound').onchange=save;$('low').onchange=()=>{resize();save()}
const unavailable='VR needs a WebXR browser on HTTPS. Desktop and touch are available.'
if(navigator.xr)navigator.xr.isSessionSupported('immersive-vr').then(ok=>$('status').textContent=ok?'VR ready • A boost / B deck / X pause':unavailable).catch(()=>$('status').textContent=unavailable)
else $('status').textContent=unavailable
$('vr').onclick=async()=>{
 if(!navigator.xr){$('status').textContent=unavailable;return}
 try{
  session=await navigator.xr.requestSession('immersive-vr')
  if(walking)deck()
  session.addEventListener('end',()=>{session=null;previous={};cam.position.set(0,0,0);cam.rotation.set(0,0,0);menu(true);resize()})
  renderer.xr.setFramebufferScaleFactor($('low').checked?.72:1)
  await renderer.xr.setSession(session);begin()
 }catch(e){session?.end();session=null;menu(true);$('status').textContent='Could not enter VR. '+unavailable}
}
onkeydown=e=>{
 if(e.repeat)return
 const k=e.key.toLowerCase()
 if(paused&&e.target.tagName==='INPUT')return
 if(k==='escape'&&!$('start').disabled){menu(!paused);return}
 if(paused)return
 e.preventDefault()
 if(peer&&k==='tab'){toggleRadio();return}
 if(crewOpen){
  if(k==='a'||k==='d')cycleCall(k==='a'?-1:1)
  if(k==='enter')chooseCall(callIndex)
  return
 }
 if(peer&&/^[1-6]$/.test(k)){chooseCall(Number(k)-1);return}
 if(s.nav?.trip?.shop){
  const op={a:'backItem',d:'nextItem',enter:'deal',y:'market'}[k]
  if(op)shopControl(op)
  return
 }
 if(k==='y'){if(s.nav?.trip)shopControl('market');else openPort();return}
 if(k==='b'){board();return}
 if(k==='u'){goHome();return}
 if(s.nav?.sequence)return
 if(k==='o'){routeGate();return}
 if(k==='x'){selectHunt();return}
 if(k==='enter'&&s.nav?.belt?.hunt){acceptHunt();return}
 if(k==='k'){toggleBelt();return}
 if(k==='z'){changeStance();return}
 if(k==='i'){pinTitan();return}
 if(k==='h'){labControl('toggle');return}
 if(labOpen){
  if(k==='a'||k==='d'||k==='enter')labControl(k==='a'?'left':k==='d'?'right':'confirm')
  return
 }
 if(s.nav&&(s.nav.trip||s.nav.dead)){
  if(k==='l')excursion('return')
  if(k==='q')excursion('door')
  if(k==='f')excursion('rover')
  if(k===' ')excursion('jump')
  keys.add(k);return
 }
 if(s.nav&&!walking&&(k==='l'||k==='j'))excursion(k==='l'?'land':'eva')
 else if(s.nav&&!walking&&['g','m','n','p','t'].includes(k))navigation(({g:'go',m:'chart',n:'next',p:'prev',t:'thrust'})[k])
 else if(k==='e')deck()
 else if(k==='q')service()
 else if(k===' ')action()
 else if(k==='f')operate('pulse')
 else if(k==='c')operate('power')
 else if(k==='r')operate('warp')
 else keys.add(k)
}
onkeyup=e=>keys.delete(e.key.toLowerCase())
onblur=()=>{keys.clear();if(!peer&&!session&&!paused)menu(true)}
onpagehide=save
setInterval(()=>{if(!paused)save()},1000)
for(const b of document.querySelectorAll('[data-k]')){
 const k=b.dataset.k
 b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);if(k===' '&&!s.nav?.trip)action();else keys.add(k)}
 b.onlostpointercapture=()=>keys.delete(k)
}
let drag
renderer.domElement.onpointerdown=e=>{drag=e.clientX;renderer.domElement.setPointerCapture(e.pointerId)}
renderer.domElement.onpointermove=e=>{
 if(walking&&e.buttons&&drag!=null){rig.rotation.y-=(e.clientX-drag)*.006;drag=e.clientX}
}
renderer.domElement.onlostpointercapture=()=>drag=null
function update(time){
 const dt=Math.min(.08,(time-last)/1000)||0;last=time
 let rx=0,ry=0,selecting=false
 let dx=+keys.has('d')-keys.has('a'),dy=+keys.has('w')-keys.has('s')
 if(session){
  const now={};stickLift=0;stickRun=false
  const sticks=Array.from(session.inputSources)
  const rightPad=sticks.find(src=>src.handedness==='right')?.gamepad
  const leftPad=sticks.find(src=>src.handedness==='left')?.gamepad
  selecting=!!rightPad?.buttons[1]?.pressed
  const analog=(pad,i)=>Math.abs(pad?.axes[i])>.16?pad.axes[i]:0
  rx=analog(rightPad,2);ry=-analog(rightPad,3)
  for(const src of session.inputSources){
   const pad=src.gamepad;if(!pad)continue
   const right=src.handedness==='right'
   const axis=i=>Math.abs(pad.axes[i])>.16?pad.axes[i]:0
   if(!right){dx=axis(2);dy=-axis(3)}
   else if(walking&&!paused&&!crewOpen)rig.rotation.y-=axis(2)*dt*1.6
   function pressed(i){const id=src.handedness+i;now[id]=pad.buttons[i]?.pressed;return now[id]&&!previous[id]}
   if(peer&&!right&&pressed(4)){
    if(paused)menu(false)
    else toggleRadio()
    continue
   }
   if(peer&&crewOpen){
    if(right){if(pressed(4))chooseCall(callIndex);if(pressed(5))toggleRadio()}
    else{
     if(!callStick&&Math.abs(dx)>.65)cycleCall(dx>0?1:-1)
     callStick=Math.abs(dx)>.32
    }
    continue
   }
   if(s.nav?.sequence){if(!right&&pressed(4))menu(!paused);continue}
   if(s.nav?.trip?.shop){
    if(right){if(pressed(4))shopControl('deal');if(pressed(5))shopControl('market')}
    else{
     if(pressed(4))menu(!paused)
     if(!shopStick&&Math.abs(dx)>.65)shopControl(dx>0?'nextItem':'backItem')
     shopStick=Math.abs(dx)>.32
    }
    continue
   }
   if(right&&stanceAvailable()&&pressed(1))changeStance()
   if(s.nav?.belt){
    if(right){
     if(s.nav.belt.hunt?.mode==='select'){if(pressed(0))selectHunt();if(pressed(4))acceptHunt()}
     else if(pressed(0))operate('pulse')
     if(pressed(5))toggleBelt()
    }
    else{if(pressed(4))menu(!paused);if(pressed(5))operate('power')}
    continue
   }
   if(!right&&labAvailable()&&pressed(5)){labControl('toggle');continue}
   if(labOpen){
    if(right&&pressed(4))labControl('confirm')
    if(!right){
     if(!labStick&&Math.abs(dx)>.65)labControl(dx>0?'right':'left')
     labStick=Math.abs(dx)>.32
    }
    continue
   }
   if(s.nav&&(s.nav.trip||s.nav.dead)){
    if(right){
     stickLift=-axis(3)
     if(pressed(4))excursion(s.nav.trip?.wreck||s.nav.trip?.hatch<1?'door':'jump')
     if(pressed(0))excursion('rover')
     if(pressed(3)){if(atShop(s.nav.trip)&&!link)shopControl('market');else excursion('door')}
     if(pressed(5))excursion('return')
    }else {stickRun=!!pad.buttons[3]?.pressed;if(pressed(4))menu(!paused)}
    continue
   }
   if(right){
    if(s.nav&&!walking){
     if(pad.buttons[1]?.pressed&&exchanges[portKey(s.nav)]&&pressed(4)){openPort();continue}
     if(pad.buttons[1]?.pressed&&pressed(3)){board();continue}
     const up=selecting&&axis(3)<-.75,down=selecting&&axis(3)>.75
     if(up&&!previous.up)selectHunt()
     if(down&&!previous.down)routeGate()
     const salvage=selecting&&analog(leftPad,3)<-.75,titan=selecting&&analog(leftPad,3)>.75
     if(salvage&&!previous.salvage)startBelt()
     if(titan&&!previous.titan)pinTitan()
     Object.assign(now,{up,down,salvage,titan})
     const tilt=selecting?axis(2):0
     if(!stickHeld&&Math.abs(tilt)>.65)navigation(tilt>0?'next':'prev')
     stickHeld=Math.abs(tilt)>.35
     if(pressed(1)&&!tilt&&!up&&!down&&!salvage&&!titan)navigation('chart')
     if(up||down||salvage||titan||tilt)chart=false
     if(!pad.buttons[1]?.pressed&&pressed(3))navigation('thrust')
    }
    if(pressed(0))s.nav&&!link?navigation('go'):operate('pulse');if(pressed(4))walking?service():action();if(pressed(5)&&!paused)deck()}
   else {if(s.nav&&pressed(1))excursion('land');if(s.nav&&pressed(3))excursion('eva');if(pressed(4))menu(!paused);if(pressed(5))operate('power');if(pressed(0))operate('warp')}
  }
  previous=now
 }
 if(!paused){
  if(labOpen||crewOpen){rx=ry=dx=dy=0}
  if(s.nav?.sequence){if(!link)stepCut(dt)}
  else if(s.nav?.trip){
   if(!session&&!crewOpen&&!labOpen){
    if(s.nav.trip.phase==='descent'&&keys.has('arrowdown'))dy=-1
    if(s.nav.trip.phase==='ascent'&&keys.has('arrowup'))dy=1
   }
   updateField(dt,dx,dy,time,rx)
  }
  else if(s.nav?.dead){}
  else if(walking){
   const walkSpeed=deckLow?.9:keys.has('shift')?3.1:1.6;rig.translateX(dx*dt*walkSpeed);rig.translateZ(-dy*dt*walkSpeed)
   rig.position.x=T.MathUtils.clamp(rig.position.x,-4.4,4.4)
   rig.position.z=T.MathUtils.clamp(rig.position.z,-.28,12.4)
  }else if(!link){
   if(!session&&s.nav&&!s.nav.belt){
    const reverse=keys.has('arrowdown')&&!labOpen&&!crewOpen
    tick(dt,dx,dy,0,reverse?-1:0)
   }else if(session&&s.nav&&!s.nav.belt){
    if(selecting)rx=ry=dx=dy=0
    tick(dt,rx,ry,dx,dy)
   }else tick(dt,dx,dy)
  }
 }
 if(time>=syncTime){syncTime=time+65;updateTeam(time);sync()}
 resetCabin();showModels(time);drawSolar();drawBelt()
 controls();facilities()
 world.position.set(-s.x,-s.y,s.distance)
 cells.forEach((c,i)=>{c.visible=!s.used.includes(i);c.rotation.y=time*.0015})
 body.visible=walking
 if(!session){
  const scale=Math.min(navigator.maxTouchPoints?0.84:1,cam.aspect*.85)
  panel.scale.setScalar(scale)
  panel.position.y=navigator.maxTouchPoints?1.18:1.03
 }else panel.scale.setScalar(1)
 fieldUI();labButtons();renderSite();updateLabPanel();titanVisual();stanceUI(dt);poseCrew(dt);beltButtons();drawBoarding();boardingUI();drawWorlds();renderLift();renderCosmos(time);cosmosUI();huntButtons();drawPorts();portUI()
 if(s.nav?.hot&&!s.nav.trip){scene.background.set(s.nav.dead?0x691d14:0x491617);if(s.nav.dead)universe.visible=false}
 if(time>=hudTime){hud();hudTime=time+90}
 drawRadio(time,dt)
 renderer.render(scene,cam)
}

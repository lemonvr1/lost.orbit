// A local landing site is generated from the shared destination ID.
const outside=group(),site=group(outside),landers=group(outside)
const fieldScreen=new T.Mesh(panel.geometry,panel.material)
rig.add(fieldScreen)
fieldScreen.position.set(0,-.52,-1.24);fieldScreen.rotation.x=-.31
let cachedSite='',wasOut=false,fieldInputs={},pending={},lastSend=0,stickLift=0
const ship=group(outside)
ship.position.set(0,3.65,11.6)
const beacon=group(outside)
mesh(beacon,new T.OctahedronGeometry(.68),material(gold),0,1.14,0)
hoop(beacon,1,.048,cyan).position.y=1.14
const fieldActors=roles.map((seat,i)=>{
 const a=group(landers),mate=suit(a,[cyan,gold,0xb18bff][i])
 mate.rotation.y=Math.PI
 const rover=group(a)
 box(rover,0,.56,0,1.94,.47,2.86,steel,true)
 box(rover,0,.85,-.74,1.84,.35,1.35,white,true)
 box(rover,0,1.05,-1.25,1.4,.085,.08,cyan)
 for(const d of [-1,1]){
  box(rover,d*.85,1.28,-1.2,.11,.84,.13,steel,true).rotation.x=-.35
  box(rover,d*.85,1.66,-1.33,.16,.09,.18,gold)
  box(rover,d*.69,1.09,-1.47,.31,.12,.29,ink,true)
  box(rover,d*.69,1.16,-1.47,.18,.042,.2,cyan)
 }
 for(let k=-1;k<=1;k++)for(const d of [-1,1]){
  const wheel=mesh(rover,new T.CylinderGeometry(.42,.42,.36,12),new T.MeshStandardMaterial({color:ink}),d*1.04,.46,k*1.01)
  wheel.rotation.z=Math.PI/2
  oval(rover,d*1.24,.46,k*1.01,.035,.24,.24,gold)
 }
 return {a,mate,rover,seat}
})
const ground=new T.PlaneGeometry(220,220,104,104)
ground.rotateX(-Math.PI/2)
const terrain=mesh(site,ground,new T.MeshStandardMaterial({flatShading:true,vertexColors:true}),0,0,0)
const rockGeo=new T.DodecahedronGeometry(1)
const rocks=new T.InstancedMesh(rockGeo,new T.MeshStandardMaterial({flatShading:true}),220)
rocks.frustumCulled=false;site.add(rocks)
const platform=group(site)
mesh(platform,new T.CylinderGeometry(35,33,1,64),new T.MeshStandardMaterial({color:steel}),0,-.51,0)
for(let j=0;j<24;j++){
 const post=group(platform);post.rotation.y=j*Math.PI/12
 box(post,0,.75,-34,.16,1.5,.16,ink,true)
 box(post,0,1.41,-34,9,.08,.08,cyan)
 if(j%3===0)box(post,0,.015,-21,.15,.03,24,gold)
}
const clouds=mesh(platform,new T.PlaneGeometry(380,380),material(white),0,-9,0)
clouds.rotation.x=-Math.PI/2
const backdrop=group(site)
const parentPlanet=mesh(backdrop,new T.SphereGeometry(20,32,20),material(white),-52,48,-96)
const parentRing=mesh(backdrop,new T.RingGeometry(25,39,72),new T.MeshBasicMaterial({color:0xe5c697,side:T.DoubleSide,transparent:true,opacity:.8}),-52,48,-96)
parentRing.rotation.set(1.27,0,.4)
const airFog=new T.Fog(0x42517a,46,108)
function buildSite(t){
 cachedSite=t.name
 const b=atlas[t.id],tone=new T.Color(t.name==='Earth'?0x518f6b:b.color)
 terrain.visible=!t.station;platform.visible=t.station;rocks.visible=!t.station
 clouds.material.color.copy(tone)
 const pos=ground.attributes.position,colors=[]
 for(let k=0;k<pos.count;k++){
  const x=pos.getX(k),z=pos.getZ(k),h=heightAt(t,x,z)
  pos.setY(k,h)
  const c=tone.clone().multiplyScalar(.74+.06*Math.sin(x*.64+z)+.09*Math.cos(z*.77)+h*.032)
  colors.push(c.r,c.g,c.b)
 }
 pos.needsUpdate=true;ground.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 ground.computeVertexNormals();ground.computeBoundingSphere()
 const obj=new T.Object3D()
 for(let k=0;k<rocks.count;k++){
  const r=12+(k*41%81),a=k*2.403+t.id,x=Math.cos(a)*r,z=Math.sin(a)*r
  const size=r>62?4+k%8:.22+(k%7)*.09
  obj.position.set(x,heightAt(t,x,z),z);obj.scale.set(size,size*(.5+k%5*.16),size*.96)
  obj.rotation.set(k*.1,a,0);obj.updateMatrix();rocks.setMatrixAt(k,obj.matrix)
 }
 rocks.material.color.copy(tone).multiplyScalar(.57);rocks.instanceMatrix.needsUpdate=true
 const source=globe[b.parent].planet
 parentPlanet.geometry=source.geometry;parentPlanet.material=source.material
 parentPlanet.scale.setScalar(16/atlas[b.parent].radius)
 parentPlanet.position.y=36;parentRing.position.y=36;parentRing.scale.setScalar(.8)
 backdrop.visible=!!b.parent;parentRing.visible=b.parent===sat
}
function renderSite(){
 const t=s.nav?.trip,active=!!t&&(!paused||session)
 fieldScreen.visible=false;outside.visible=!!active;scene.fog=null;sky.visible=true
 if(!active){
  hissing=exploded=false
  if(wasOut){rig.position.set(0,1.6,0);rig.rotation.y=0;wasOut=false}
  return
 }
 wasOut=true
 drawApproach(t)
 const descent=t.phase!=='outside'
 const height=t.phase==='descent'||t.phase==='ascent'?t.alt??0:0
 if(!t.port&&!t.wreck&&!t.eva&&cachedSite!==t.name)buildSite(t)
 ship.visible=!descent;site.visible=!t.eva
 if(!t.eva){
  universe.visible=false
  const color=t.station?0x989fc1:({Earth:0x70b1ea,Venus:0xba8544,Mars:0xc27958,Titan:0xc28942})[t.name]
  if(color&&t.phase!=='crash'){sky.visible=false;scene.background.set(color);airFog.color.set(color);scene.fog=airFog}
  else sky.quaternion.identity()
 }else{
  universe.position.set(0,1.6,0)
  marker.visible=false
 }
 const me=t.people[role]
 beacon.visible=!descent&&!me.sample
 beacon.position.set(0,t.eva?2:heightAt(t,0,-17),-17);beacon.rotation.y=t.time
 const members=link?remoteTeam:roster()
 fieldActors.forEach(({a,mate,rover,seat})=>{
  const p=t.people[seat]
  a.visible=!descent&&members.includes(seat)
  mate.visible=seat!==role;rover.visible=p.ride
  mate.position.y=p.ride?.54:0
  a.position.set(p.x,p.y,p.z);a.rotation.y=p.yaw
 })
 strip.visible=false
 if(descent){
  rig.rotation.y=0
  rig.position.set(seats[roles.indexOf(role)].seat.position.x,1.6+height,0)
  cabin.position.y=height;panel.position.y+=height
  for(const {seat} of seats)seat.position.y=height
 }else{
  cabin.visible=false;panel.visible=false;fieldScreen.visible=true
  fieldScreen.scale.setScalar(session?.68:Math.min(.85,cam.aspect*.85))
  for(const {seat} of seats)seat.visible=false
  rig.position.set(me.x,me.y+(me.ride?1.87:1.6),me.z)
  rig.rotation.y=me.yaw
  body.visible=!me.ride
 }
}
function resetCabin(){
 panel.position.y=1.03
 cabin.position.y=0
 for(const {seat} of seats)seat.position.y=0
}

function startApproach(n,id,impact=0,eva=false,retro=false){
 n.anchor=n.target=id;n.drive=n.auto=false;n.boost=n.speed=0
 battle.warp=false;chart=false;fieldInputs={};pending={};sprinting=false
 const name=atlas[id].name
 if(!impact&&!canLand(n)){
  n.entryBlocked=true
  signal('NEED '+gearFor(name).toUpperCase()+' • LAB',135);save();return
 }
 delete n.entryBlocked
 const t=n.trip=expedition(id,name,eva)
 if(retro&&!impact&&!eva)Object.assign(t,{retro:true,offset:0,sink:0})
 if(impact){
  t.phase='crash';t.alt=0;t.failure='IMPACT • '+name.toUpperCase();t.impact=Math.round(impact)
  battle.hp=battle.shield=0;battle.wing=false
 }else{
  if(!n.visited.includes(id))n.visited.push(id)
  if(!eva)signal('DESCENT • '+name.toUpperCase(),395)
 }
 save()
}
function excursion(op){
 const n=s.nav
 if(!n||paused||walking||n.belt||n.sequence)return
 if(n.dead){
  if(link||op!=='return')return
  const reset=initNav()
  for(const k of ['visited','rewarded','scans','samples','research','titanCache','runs','savedPods','records','visits','passages','driftTime','trophies','wallet'])if(n[k])reset[k]=n[k]
  s.nav=reset;battle=sortie();fast=0;timer=0;chart=false;save();return
 }
 if(n.trip){
  const t=n.trip
  if(t.shop)return
  if(t.port&&op==='return'){if(!link)finishTrip();return}
  if(t.port&&op==='rover')return
  if(t.wreck&&op==='return'){leaveWreck();return}
  if(t.phase==='ascent'&&op==='return'&&!link&&t.alt===0){
   t.phase='outside';t.time=0;t.throttle=0;save();return
  }
  if(t.phase!=='outside')return
  if(t.wreck&&(op==='jump'||op==='rover'))return
  if(op==='door'&&t.hatch===1&&(t.wreck||t.id===home&&!t.eva)){pending.use=true;return}
  if(op==='door'&&t.hatch===0){pending.door=true;return}
  if(op==='sprint'){sprinting=!sprinting;return}
  if(op==='return'&&!link){
   if(t.eva)finishTrip()
   else{
    pending={};fieldInputs={};sprinting=false
    armLaunch(t);signal('IGNITION READY',250);save()
   }
  }else if(op==='jump'||op==='rover')pending[op]=true
  return
 }
 if(link||!['land','eva'].includes(op))return
 if(n.anchor<0||n.drive||n.boost>0){
  const id=localBody(n)
  if(op==='land'&&id>=0){
   if(n.speed>safeEntrySpeed||n.boost>0){signal('TOO FAST • STOP THRUST',130);return}
   startApproach(n,id);return
  }
  signal('APPROACH WITHIN 40 KM OR GUIDE',160);return
 }
 if(singular(n.anchor)){signal('NO LANDING SITE',145);return}
 if(n.anchor===0){signal('SOLAR EXCLUSION ZONE',120);return}
 startApproach(n,n.anchor,0,op==='eva')
}
function finishTrip(){
 const n=s.nav
 if(n.trip?.phase==='ascent'&&n.anchor>0){
  const center=ephemeris(n.t)[n.anchor]
  const up=norm(minus(n.pos,center))
  n.pos=plus(center,up,standOff(n.anchor))
  n.yaw=Math.atan2(-up[0],-up[2]);n.pitch=Math.asin(up[1])
  n.speed=0;n.mode='Holding';n.releaseLift=true
  signal('ORBIT  /  '+n.trip.name.toUpperCase(),740)
 }
 n.trip=null;n.drive=false;n.auto=false;pending={};fieldInputs={}
 save()
}
function receiveField(seat,cmd){
 if(!s.nav?.trip||!roles.includes(seat)||!cmd||cmd.type!=='field')return
 const old=fieldInputs[seat]||{}
 const axis=v=>Number.isFinite(v)?turn(v,1):0
 fieldInputs[seat]={time:performance.now(),turn:axis(cmd.turn),strafe:axis(cmd.strafe),forward:axis(cmd.forward),vertical:axis(cmd.vertical),
 sprint:!!cmd.sprint,use:!!(old.use||cmd.use),low:!!(old.low||cmd.low),door:!!(old.door||cmd.door),jump:!!(old.jump||cmd.jump),rover:!!(old.rover||cmd.rover)}
}
function updateField(dt,dx,dy,time,turnStick=0){
 const n=s.nav,t=n.trip
 if(t.shop)return
 if(!link&&n.far)n.driftTime=(n.driftTime||0)+dt*(t.id===ocean?12:1)
 if(t.phase!=='outside'){
  if(link)return
  t.time+=dt
  if(t.phase==='dock')dockStep(t,dt,dx)
  else if(t.phase==='descent'){
   if(t.retro)backDown(t,dt,dy)
   else landingStep(t,dt,dx,dy)
   if(t.phase==='outside'){signal('CONTACT',286);save()}
  }
  else if(t.phase==='crash'&&t.impact&&t.time>=2.6){
   n.trip=null;n.dead=true;n.loss='impact';n.impactBody=t.name;save()
  }else if(t.phase==='crash'&&!t.impact&&t.time>=2){
   n.trip=null;n.dead=true;excursion('return');signal('LANDING FAILED',155)
  }else if(t.phase==='ascent'){
   const clear=liftStep(t,dt,dy)
   // Map the powered climb into the compressed orbital chart continuously.
   const center=ephemeris(n.t)[t.id],up=norm(minus(n.pos,center))
   const groundRange=atlas[t.id].radius+6.1
   n.pos=plus(center,up,groundRange+(standOff(t.id)-groundRange)*(t.alt/clearance)**2)
   if(clear)finishTrip()
  }
  return
 }
 const cmd={type:'field',sprint:sprinting||keys.has('shift')||stickRun,turn:session?-turnStick:-dx,strafe:session?dx:0,forward:dy,vertical:stickLift+(+keys.has(' '))-(+keys.has('v')),...pending}
 if(link){
  if(time-lastSend>=55&&(link.open||link.readyState===1)){
   guestSend(cmd)
   lastSend=time;pending={}
  }
  return
 }
 t.time+=dt
 if(t.opening)t.hatch=Math.min(1,t.hatch+dt*1.12)
 receiveField(role,cmd);pending={}
 for(const seat of roster()){
  const p=t.people[seat],input=fieldInputs[seat]
  const active=input&&performance.now()-input.time<400
  if(active&&input.door)t.opening=true
  if((t.wreck||t.port)&&input){input.jump=false;input.rover=false}
  moveExplorer(t,p,dt,active?input:{})
  if(t.port){
   p.x=turn(p.x,6.5);p.z=Math.max(-18,Math.min(p.z,1.6));p.sample=false
  }
  if(t.wreck){
   updateBoarder(t,p)
   if(active&&input.use&&readTerminal(t,p))signal('LOG FOUND',635)
  }else if(t.id===home&&!t.eva&&active&&input.use){
   if(Math.hypot(p.x,p.z+24)<4){
    if(!t.greeted){n.visits=(n.visits||0)+1;t.greeted=true}
    t.welcome=t.time+6;signal('WELCOME HOME',718)
   }else t.hint=t.time+3
  }
  if(t.id===titanID&&!t.eva&&!n.titanCache&&p.low&&!p.ride&&Math.hypot(p.x,p.z+26)<2.5){
   n.titanCache=true;battle.ore+=4;s.cap=Math.min(100,s.cap+10);signal('TITAN CACHE +4',800)
  }
  if(input)input.use=input.low=input.door=input.jump=input.rover=false
  if(!t.wreck&&p.sample){
   n.samples??=[]
   const id=t.id+(t.eva?100:0)
   if(!n.samples.includes(id)){n.samples.push(id);battle.ore++;signal('CREW SAMPLE +1 ORE',690)}
  }
 }
 if(t.wreck)stalk(t,roster().map(r=>t.people[r]),dt)
}
function fieldHUD(line){
 const n=s.nav,t=n.trip
 if(n.dead){
  line(n.loss==='impact'?'IMPACT  /  '+n.impactBody.toUpperCase():n.loss==='stretch'?'TIDAL LOSS  /  VESPER':n.loss==='eject'?'EJECTED  /  SHIP LOST':n.lostInField?'FIELD   /   SHIP LOST':'SOLAR HEAT   /   SHIP LOST',35,84,'#ff765b',51)
  line(link?'Waiting for pilot':'Respawn in Earth orbit',35,160)
  line(session?'B  •  RESPAWN':'L  •  RESPAWN',35,245,'#77ece9')
 }else if(t){
  if(t.shop||t.port&&t.phase==='dock'||t.phase==='outside'&&t.hatch===1&&(t.port||atShop(t)))return portHUD(t,line)
  if(t.wreck)return boardingHud(t,line)
  if(t.phase==='ascent'||t.phase==='descent'&&t.retro)return verticalHUD(t,line)
  if(['descent','crash'].includes(t.phase))return descentHUD(t,line)
  const p=t.people[role]
  if(t.phase==='outside'&&t.hatch<1){
   line(t.name.toUpperCase()+'  /  AIRLOCK',30,76,'#72f4e6')
   line(t.opening?'OPENING…':session?'A  •  OPEN DOOR':'Q  •  OPEN DOOR',30,159,'#ffcd75',46)
   line(t.eva||link?'Walk forward when clear':session?'Walk out or press B to launch':'Walk out or press L to launch',30,234,undefined,31)
   tex.needsUpdate=true;return
  }
  line(t.name.toUpperCase()+'  /  '+(t.eva?'SPACEWALK':t.station?'CLOUD STATION':p.ride?'ROVER':p.low?'CROUCH':p.running?'SPRINT':'SURFACE'),20,48,'#72f4e6',35)
  line('GRAVITY '+t.gravity+' m/s²     ORE '+battle.ore,20,110)
  if(t.id===home&&!t.eva&&(p.sample||t.hint>t.time||t.welcome>t.time)){
   const d=Math.hypot(p.x,p.z+24)
   line(t.welcome>t.time?'Family: We missed you! Come back soon.':d<4?(session?'Right stick click to say hi':'Q   /   SAY HI TO FAMILY'):'HOME   '+Math.ceil(d)+' m  •  Past the beacon',20,165,'#ffcf84',31)
   line(n.far?'VEIL CLOCK  '+Math.floor(n.driftTime||0)+'s   '+(t.id===ocean?'×12':'×1'):n.research?(session?'Y Lab   B Launch':'H Lab   L Launch'):'Welcome to Earth',20,244)
   tex.needsUpdate=true;return
  }
  const dist=Math.hypot(p.x,p.z+17,t.eva?p.y-3:0)
  line(p.sample?(t.id===titanID&&!t.eva?(n.titanCache?'TITAN CACHE RECOVERED':'CROUCH AT CYAN CACHE  '+Math.ceil(Math.hypot(p.x,p.z+26))+' m'):'BEACON RECOVERED'):'AMBER BEACON   '+dist.toFixed(1)+' m',20,162,'#ffcb72')
  line(t.eva?(session?'Right stick  •  Rise / descend':'Space / V   •   Rise / descend'):(session?'A Jump   Grip Crouch   RT Rover':'Space Jump   Z Crouch   F Rover'),20,216,'#e5f1fc',30)
  line(n.far?'VEIL CLOCK  '+Math.floor(n.driftTime||0)+'s   '+(t.id===ocean?'×12':'×1'):n.research?(session?'Y Lab   B Launch   L click Sprint':'H Lab   L Launch   Shift Sprint'):link?'Pilot controls return':session?'B   •   Crew return':'L   •   Crew return',20,264,'#9bdceb',28)
 }else{
  line('WARNING   /   SOLAR HEAT',25,62,'#ff8566',47)
  line('LETHAL BOUNDARY   '+Math.max(0,Math.ceil(length3(n.pos)-heatDeath))+' km',25,140)
  line(session?'Right trigger to stop. Turn away.':'G to stop. Turn away from the Sun.',25,216,'#ffcb72')
 }
 tex.needsUpdate=true
}
let sprinting=false,stickRun=false
const fieldKeys=['reverse','door','sprint','land','eva','return','rover','jump','down']
for(const id of fieldKeys)if(id!=='reverse')$(id).onclick=()=>excursion(id)
let lastUI=''
function fieldUI(){
 const n=s.nav,t=n?.trip
 const id=[!!t?.shop,!!n,!!t?.wreck,!!n?.belt,t?.hatch<1,t?.retro,t?.phase,t?.phase==='ascent'&&t.alt>0,t?.eva,n?.dead,role,walking,paused,session!=null].join('/')
 if(id===lastUI)return
 lastUI=id;uiMode()
 const special=t||n?.dead
 for(const el of $('bar').children){
  if(fieldKeys.includes(el.id)||el.id==='pause')continue
  if(special)el.hidden=true
  else if(![...solarButtons,'target'].includes(el.id))el.hidden=false
 }
 for(const name of fieldKeys)$(name).hidden=true
 $('door').textContent='Open door'
 if(!special&&n&&!walking&&!link)$('land').hidden=$('eva').hidden=$('reverse').hidden=false
 $('reverse').textContent='Reverse'
 if(!special&&n)$('help').textContent='G Guide   ·   ↓ Reverse   ·   L Precision land   ·   J EVA   ·   M Chart   ·   R Warp'
 if(special){
  $('return').hidden=!!link||!!(t&&t.phase!=='outside')
  $('return').textContent=n.dead?'Respawn':t.eva?'Board':'Launch'
  if(t?.phase==='outside'){
   $('door').hidden=!(t.hatch<1)
   $('sprint').hidden=t.eva||t.hatch<1
   $('jump').hidden=t.hatch<1;$('jump').textContent=t.eva?'Rise':'Jump'
   $(t.eva?'down':'rover').hidden=t.hatch<1
  }
  $('help').textContent=n.dead?'L to respawn':'W / S Move   ·   A / D Turn   ·   L Return crew'
 }
 if(t?.phase==='descent')$('help').textContent='A / D Center the marker   ·   Hold W to brake   ·   S Faster'
 if(t?.phase==='descent'&&t.retro){
  $('reverse').hidden=!!link;$('reverse').textContent='Hold to descend'
  $('help').textContent='Hold ↓ or S to descend   ·   Release to hover'
 }
 if(t?.phase==='ascent'){
  $('return').hidden=!!link||t.alt>0;$('return').textContent='Exit on pad'
  $('help').textContent='Hold W or ▲ for thrust   ·   L to exit on the pad'
 }
 if(t?.phase==='outside'&&!t.eva)$('help').textContent='Q Door   ·   Z Crouch   ·   Shift Sprint   ·   Space Jump   ·   F Rover   ·   L Launch'
 document.querySelector('#touch [data-k=" "]').hidden=!!special
}

// Airlock vestibule at the front of the lander
const vestibule=group(outside),doors=[]
// Mark the open bay when viewed from the planet surface.
for(const side of [-1,1]){
 box(vestibule,side*2.42,1.54,-2.3,.21,3.1,.27,ink,true)
 box(vestibule,side*2.42,1.94,-2.45,.075,1.62,.035,cyan)
 box(vestibule,side*2.42,.49,-2.45,.12,.3,.035,gold)
}
box(vestibule,0,3.13,-2.26,5.17,.28,.34,ink,true)
box(vestibule,0,3.11,-2.44,2.2,.075,.03,cyan)
box(vestibule,0,3.14,.2,4.64,.24,5.1,steel,true)
box(vestibule,0,2.96,0,4.8,.15,4.5,steel,true)
box(vestibule,0,-.055,0,4.8,.11,4.5,ink,true)
box(vestibule,0,1.45,2.18,4.8,3,.16,steel,true)
for(const side of [-1,1]){
 box(vestibule,side*2.32,1.44,0,.15,3,4.5,steel,true)
 box(vestibule,side*2.21,2.38,0,.06,.055,4.2,cyan)
 const door=group(vestibule)
 for(const y of [.28,2.5]){
  box(door,0,y,-2.255,2.18,.125,.035,ink,true)
  box(door,0,y,-2.28,1.92,.055,.02,gold)
 }
 box(door,0,1.52,-2.256,1.56,.53,.035,ink,true)
 box(door,0,1.52,-2.29,1.22,.075,.03,cyan)
 doors.push({side,door})
 box(door,0,1.45,-2.15,2.36,2.96,.15,steel,true)
 box(door,0,1.54,-2.04,2.14,2.59,.09,ink,true)
 box(door,side*-.99,1.58,-1.97,.045,2.37,.05,cyan)
 for(let j=0;j<4;j++)box(door,-side*.51+j*.115,.4,-1.975,.065,.2,.04,gold).rotation.z=-.32
}
const switchPad=box(doors[1].door,-.65,1.64,-1.93,.55,.3,.09,cyan)
const touchdown=group(outside)
hoop(touchdown,3,.095,cyan).rotation.x=Math.PI/2
for(let i=0;i<2;i++)box(touchdown,(i-.5)*2,.02,0,.25,.03,3,white)
box(touchdown,0,.02,0,2,.03,.25,white)
const burst=group(outside)
for(let i=0;i<32;i++)mesh(burst,new T.IcosahedronGeometry(.32),material(i%2?gold:0xff5228),0,0,0)
let hissing=false,exploded=false
function hiss(){
 if(!audio||!$('sound').checked)return
 const b=audio.createBuffer(1,Math.floor(audio.sampleRate*.72),audio.sampleRate)
 const a=b.getChannelData(0)
 for(let i=0;i<a.length;i++)a[i]=(Math.random()-.5)*.35*(1-i/a.length)
 const src=audio.createBufferSource(),filter=audio.createBiquadFilter()
 src.buffer=b;filter.type='bandpass';filter.frequency.value=4300
 filter.frequency.exponentialRampToValueAtTime(780,audio.currentTime+.68)
 src.connect(filter);filter.connect(audio.destination);src.start()
}
function drawApproach(t){
 vestibule.visible=t.phase==='outside'
 touchdown.visible=t.phase==='descent'||t.phase==='ascent'
 touchdown.position.set(-(t.offset||0),.08,-5)
 for(const {side,door} of doors)door.position.x=side*(1.18+2.39*(t.hatch??1))
 if(t.opening&&t.hatch<1&&!hissing)hiss()
 hissing=!!t.opening
 burst.visible=t.phase==='crash'
 if(burst.visible){
  if(!exploded)signal('IMPACT',65)
  scene.background.set(!$('noFlash').checked&&t.time<.43?0xb64a18:0x210c12)
  burst.children.forEach((o,i)=>{
   const r=.15+Math.min(t.time,1.2)*8
   o.position.set(Math.cos(i*4.18)*r,1.6+Math.sin(i*4.18)*r*.64,-3-i%4)
   o.scale.setScalar(Math.max(.01,1.65-t.time))
  })
 }
 exploded=burst.visible
}
function descentHUD(t,line){
 if(t.phase==='crash'){
  line('SHIP LOST   /   '+t.failure,25,85,'#ff9066',43)
  line(t.impact?'Impact speed  '+t.impact+' km/s':'Touchdown speed  '+t.sink.toFixed(1)+' m/s',25,157)
  line(t.impact?'Hull breached • Crew lost':'Returning crew to Earth orbit',25,232,'#ffcb72')
 }else{
  const safe=Math.abs(t.offset)<=2.5&&Math.abs(t.drift)<=1.8
  line('LANDING   /   '+t.alt.toFixed(1)+' m',24,49,'#72f4e6')
  line('SINK '+t.sink.toFixed(1)+' m/s    LIMIT 2.8',24,107,t.sink<=2.8?'#72f4e6':'#ff946e')
  line((safe?'ALIGNED':t.offset>0?'STEER LEFT':'STEER RIGHT')+'   '+Math.abs(t.offset).toFixed(1)+' m   DRIFT '+Math.abs(t.drift).toFixed(1),24,162,safe?'#72f4e6':'#ffc76b')
  ctx.fillStyle='#435971';ctx.fillRect(26,185,966,12)
  ctx.fillStyle='#2ebe9f';ctx.fillRect(409,181,200,20)
  ctx.fillStyle='white';ctx.fillRect(503+40*t.offset,173,12,36)
  line(link?'Pilot landing':session?'Left stick steer • Forward to brake':'A / D steer   •   Hold W to brake',24,261,'#f6d9a4')
 }
 tex.needsUpdate=true
}

// The panel can be clicked in the scene or touched with a tracked controller.
const label=document.createElement('canvas')
label.width=384;label.height=192
const print=label.getContext('2d')
print.fillStyle='#60f8e0';print.fillRect(0,0,384,192)
print.fillStyle='#0b2036';print.fillRect(8,8,368,176)
print.fillStyle='#60f8e0';print.font='bold 62px monospace';print.textAlign='center'
print.fillText('◀ OPEN ▶',192,91);print.font='bold 28px monospace';print.fillText('AIRLOCK  /  01',192,144)
const doorTex=new T.CanvasTexture(label);doorTex.colorSpace=T.SRGBColorSpace
switchPad.material=new T.MeshBasicMaterial({map:doorTex})
const rayDoor=new T.Raycaster()
renderer.domElement.addEventListener('pointerdown',e=>{
 if(!s.nav?.trip||s.nav.trip.hatch!==0||labOpen||paused||session)return
 rayDoor.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},cam)
 if(rayDoor.intersectObject(switchPad,false).length)excursion('door')
})
const labPanel=new T.Mesh(panel.geometry,panel.material)
rig.add(labPanel)
function updateLabPanel(){
 labPanel.visible=labOpen&&!paused
 if(labPanel.visible){
  panel.visible=fieldScreen.visible=false
  labPanel.position.set(0,-.04,-1.01)
  labPanel.scale.setScalar(session?.76:Math.min(1.16,cam.aspect*.87))
 }
 if(session&&s.nav?.trip?.hatch===0&&!labOpen&&vestibule.visible){
  const pt=switchPad.getWorldPosition(new T.Vector3())
  if(hands.some(h=>h.visible&&h.getWorldPosition(new T.Vector3()).distanceTo(pt)<.25))excursion('door')
 }
}

function verticalHUD(t,line){
 const up=t.phase==='ascent',speed=up?t.climb||0:-t.sink
 const total=up?clearance:32,alt=t.alt||0,level=alt/total
 const accent=up?'#ffc76b':'#70f4df'
 line((up?'LIFTOFF':'TAIL FIRST')+'   /   '+t.name.toUpperCase(),28,48,accent,36)
 line((up?'THRUST '+Math.round(100*(t.throttle||0))+'%':'PAD LOCK'),738,48,'#cedfed',31)
 line(alt.toFixed(1)+' m',27,121,'#ffffff',53)
 line((speed>.05?'↑  ':speed<-.05?'↓  ':'')+Math.abs(speed).toFixed(1)+' m/s',392,117,'#ffffff',41)
 line(up?'EXIT  '+total+' m':'PAD  0 m',764,115,accent,30)
 ctx.fillStyle='#304862';ctx.fillRect(29,157,965,19)
 ctx.fillStyle=accent;ctx.fillRect(29,157,965*level,19)
 for(let i=1;i<16;i++){ctx.fillStyle='#091627';ctx.fillRect(29+965*i/16,157,3,19)}
 ctx.fillStyle='#ffffff';ctx.fillRect(28+965*level,151,5,31)
 const cue=up?(session?'Hold left stick forward':'Hold W or ▲')+(alt>0?' to climb':session?' to lift off  •  B Exit':' to lift off  •  L Exit'):
  (session?'Pull left stick back':'Hold ↓ or S')+' to lower  •  Release to hover'
 line(link?'Pilot at controls   /   '+t.name:cue,28,249,speed<-.2&&up?'#ff996e':'#c3e0f5',31)
 tex.needsUpdate=true
}

// Lit guide pylons provide a stationary scale through the windshield.
// All stripes share one draw call, including in stereo.
const padFrame=group(outside)
const stripes=new T.InstancedMesh(cube,material(white),120)
const markerPart=new T.Object3D()
let partCount=0
function stripe(x,y,z,w,h,d,c,angle=0){
 markerPart.position.set(x,y,z);markerPart.scale.set(w,h,d);markerPart.rotation.z=angle
 markerPart.updateMatrix();stripes.setMatrixAt(partCount,markerPart.matrix)
 stripes.setColorAt(partCount++,new T.Color(c))
}
for(const side of [-1,1]){
 const x=side*8,z=-15
 stripe(x,17,z,.83,35,.83,ink)
 stripe(x,17,z+.48,.23,35,.12,steel)
 stripe(x,35,z,1.36,.6,1.36,gold)
 stripe(x,36,z,.24,1.55,.24,white)
 for(let j=0;j<17;j++){
  stripe(x,1+j*2,z+.59,j%4?1.05:1.75,.15,.32,j%4?cyan:gold)
  stripe(x+side*.65,1.52+j*2,z,.15,2.35,.21,steel,side*(j%2?.51:-.51))
 }
 stripe(x+side*1.28,17,z,.23,35,.26,steel)
 for(let j=0;j<10;j++)stripe(side*5.6,.09,-2-j*1.35,.16,.14,.82,j%2?gold:white)
}
stripes.count=partCount;padFrame.add(stripes)
const wash=new T.InstancedMesh(rockGeo,new T.MeshBasicMaterial({color:0xcbecff,transparent:true,opacity:.45,depthWrite:false}),68)
wash.frustumCulled=false;padFrame.add(wash)
const exhaust=new T.PointLight(0x62dfff,0,17)
padFrame.add(exhaust);exhaust.position.set(0,1,-6)
let rumble
function engineSound(level){
 if(!audio||!$('sound').checked||paused||level<.01){
  if(rumble){
   rumble.gain.gain.setTargetAtTime(0,audio.currentTime,.045)
   rumble.src.stop(audio.currentTime+.23);rumble=null
  }
  return
 }
 if(!rumble){
  const src=audio.createBufferSource(),filter=audio.createBiquadFilter(),gain=audio.createGain()
  const buf=audio.createBuffer(1,audio.sampleRate,audio.sampleRate),samples=buf.getChannelData(0)
  for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
  src.buffer=buf;src.loop=true;filter.type='lowpass';gain.gain.value=0
  src.connect(filter);filter.connect(gain);gain.connect(audio.destination);src.start()
  rumble={src,filter,gain}
 }
 rumble.filter.frequency.setTargetAtTime(85+level*200,audio.currentTime,.06)
 rumble.gain.gain.setTargetAtTime(.46*level,audio.currentTime,.07)
}
const flightNight=new T.Color(0x050b20)
function renderLift(){
 const t=s.nav?.trip
 padFrame.visible=outside.visible&&!!t&&!t.port&&!t.wreck&&!t.eva&&['descent','ascent'].includes(t.phase)
 const power=padFrame.visible?(t.phase==='ascent'?t.throttle||0:.56):0
 engineSound(power)
 if(!padFrame.visible)return
 const fade=T.MathUtils.smoothstep(t.alt,24,66)
 scene.background.lerp(flightNight,fade)
 if(scene.fog)scene.fog.color.copy(scene.background)
 if(fade>.88)sky.visible=true
 const intensity=power*Math.max(0,1-t.alt/15)
 exhaust.intensity=intensity*70
 wash.visible=intensity>.02&&!$('quietMotion').checked
 if(!wash.visible)return
 wash.material.opacity=.55*intensity
 for(let j=0;j<wash.count;j++){
  const u=(j*.618+t.time*1.35)%1,a=j*2.4,r=2+u*12
  markerPart.position.set(Math.sin(a)*r,.25+Math.sin(u*Math.PI)*(1+j%6*.42),Math.cos(a)*r-4)
  markerPart.scale.setScalar(.15+.23*u);markerPart.scale.y*=.53
  markerPart.updateMatrix();wash.setMatrixAt(j,markerPart.matrix)
 }
 wash.instanceMatrix.needsUpdate=true
}

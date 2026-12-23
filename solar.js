// The player's cabin stays local. Transform the celestial scene around it.
const universe=group(scene),system=group(universe)
const trainingSky=sky.children.slice(1)
const gas=['Jupiter','Saturn','Uranus','Neptune','Venus','Titan']
const names=atlas.map((b,i)=>i).sort((a,b)=>{
 const order=i=>atlas[i].parent?atlas[i].parent+i/100:i
 return order(a)-order(b)
})
const globe=atlas.map((b,i)=>{
 const hub=group(system)
 const g=new T.SphereGeometry(b.radius,b.radius>=40?64:32,b.radius>=40?42:20)
 const v=g.attributes.normal,colors=[]
 const band=gas.includes(b.name)
 for(let k=0;k<v.count;k++){
  const x=v.getX(k),y=v.getY(k),z=v.getZ(k)
  const a=Math.sin(x*11+y*4+Math.sin(z*13))+Math.sin(z*9-x*7)+.55*Math.cos(32*y+8*z)
  const belts=Math.sin(y*44+a*.4)+.6*Math.cos(y*101+z)+.35*Math.sin(y*163)
  const c=new T.Color(b.color)
  if(i===home){
   const land=a+Math.sin(x*7-y*6)
   c.set(land>.64?0x4caa75:land>.38?0x49c7cd:0x1768c0)
   if(Math.abs(y)>.88||Math.sin(y*28+x*5)+a>2.18)c.set(0xe3f5ff)
  }else if(!i)c.set(a>1?0xffdf72:0xffb23d)
  else if(band){
   c.multiplyScalar(.87+belts*.17)
   if(i===giant&&((x-.42)**2*22+(y+.24)**2*115)<1&&z>.5)c.set(0xbf5330)
  }else c.multiplyScalar(.8+.14*a+.13*Math.sin(63*x+54*y))
  colors.push(c.r,c.g,c.b)
 }
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 const planet=mesh(hub,g,i?new T.MeshStandardMaterial({vertexColors:true,flatShading:!band&&i!==home,roughness:1}):new T.MeshBasicMaterial({vertexColors:true}),0,0,0)
 if(i===sat||i===ura){
  const rings=group(hub);rings.rotation.x=i===sat?1.16:.26;rings.rotation.y=.28
  for(const [a,bw,o] of [[1.17,.24,.35],[1.42,.19,.84],[1.66,.31,.61],[1.99,.055,.35]]){
   mesh(rings,new T.RingGeometry(a*b.radius,(a+bw)*b.radius,96),new T.MeshBasicMaterial({side:T.DoubleSide,color:b.color,transparent:true,opacity:i===sat?o:o*.4}),0,0,0)
  }
 }
 if(i===0||band||i===home){
  mesh(hub,new T.SphereGeometry(b.radius*(i?1.028:1.09),48,24),new T.MeshBasicMaterial({color:i?b.color:0xff941e,side:T.BackSide,transparent:true,opacity:i?.24:.38}),0,0,0)
 }
 return {hub,planet}
})
const marker=hoop(system,1,.038,cyan)
const solarButtons=['prev','next','go','chart','thrust']
let chart=false,stickHeld=false
const displayOrder=names.map(i=>{
 const opt=document.createElement('option');opt.textContent=(atlas[i].parent?'• ':'')+atlas[i].name
 opt.value=i;$('target').append(opt);return i
})
function initNav(){
 const n=newNav()
 const d=minus(ephemeris(0)[n.target],n.pos)
 n.yaw=Math.atan2(-d[0],-d[2]);n.pitch=Math.asin(d[1]/length3(d))
 return n
}
function setMode(solar){
 const story=solar==='campaign'
 if(peer)return
 save()
 key=story?'lostOrbit.campaign.5':'lostOrbit.'+(solar?'solar.3':'flight.1')
 let previousSave
 try{previousSave=JSON.parse(localStorage.getItem(key))}catch{}
 s=previousSave?.s||fresh();battle=previousSave?.battle||sortie()
 if(solar&&!s.nav)s.nav=story?campaignStart():initNav()
 fast=timer=0;chart=false
 if(walking)deck()
 menu(true)
}
function uiMode(){
 const solar=!!s.nav
 $('mode').value=s.nav?.research?'campaign':solar?'solar':'training';$('mode').disabled=!!peer
 $('description').textContent=s.nav?.research?'Start on Earth. Open the hatch, collect the amber beacon, then use the Lab to study the Moon and craft gear.':solar?'No kits needed. Guide to orbit and hold reverse to land. Hold forward to lift off after boarding. Warp impacts destroy the ship.':'Clear six gates, dodge raiders and dock at Station 07.'
 for(const id of [...solarButtons,'target'])$(id).hidden=!solar
 $('pulse').textContent=solar?'Scan':'Pulse'
 $('warp').textContent='Warp'
 $('help').textContent=walking?'WASD Walk  ·  Drag to look  ·  E Seat':solar?'WASD Steer  ·  N Target  ·  G Guide / Stop  ·  T Thrust  ·  R Warp  ·  M Chart':'WASD Steer  ·  Space Boost/dock  ·  F Pulse  ·  C Power  ·  R Warp  ·  E Deck'
}
function navigation(op,value){
 const n=s.nav
 if(labOpen||!n||n.sequence||n.belt||n.trip||n.dead||paused||walking)return
 if(op==='chart'){chart=(Number(chart)+1)%(2+(n.records?.length||0));return}
 if(link)return
 if(op==='prev'||op==='next'||op==='target'){
  n.crossed=false;n.offer=0
  const groupNames=names.filter(i=>inRegion(n,i))
  const to=op==='target'?Number(value):groupNames[(groupNames.indexOf(n.target)+(op==='prev'?-1:1)+groupNames.length)%groupNames.length]
  if(!groupNames.includes(to))return
  n.target=to
  n.drive=false;n.auto=false;n.boost=0
 }else if(op==='go'||op==='thrust'){
  if(n.drive||n.boost){n.drive=false;n.auto=false;n.boost=0}
  else{n.auto=op==='go';n.drive=true}
  chart=false
 }else if(op==='boost'&&n.boost<=0){
  if(boost(s))n.boost=3
  else signal('LOW ENERGY',130)
 }
}
for(const id of solarButtons)$(id).onclick=()=>navigation(id)
$('target').onchange=e=>navigation('target',e.target.value)
$('mode').onchange=e=>setMode(e.target.value==='campaign'?'campaign':e.target.value==='solar')
function flySolar(dt,dx,dy,side=0,forward=0){
 const n=s.nav
 if(dt<=0)return
 if(!n.boost)s.energy=Math.min(s.cap,s.energy+3*dt)
 if(n.entryBlocked){
  if(n.drive||n.boost||!Math.hypot(side,forward))delete n.entryBlocked
  else side=forward=0
 }
 // Pulling back from the selected orbit aligns the aft thrusters with
 // the surface. Outside orbit, normal reverse flight uses swept contact.
 if(n.releaseLift){
  if(forward>.16||keys.has('w')||keys.has('arrowup'))forward=dy=0
  else delete n.releaseLift
 }
 if(n.anchor>0&&n.anchor===n.target&&!singular(n.anchor)&&!n.drive&&!n.boost&&!battle.warp&&forward<-.45&&Math.abs(side)<.6){
  startApproach(n,n.anchor,0,false,true)
  return
 }
 const range=length3(n.pos)
 const warm=n.hot
 navTick(n,dt,dx,dy,battle.warp,battle.power,i=>{
  battle.warp=false
  if(!n.rewarded)n.rewarded=[]
  if(!n.rewarded.includes(i)){
   n.rewarded.push(i);s.cap=Math.min(100,s.cap+5);s.energy=s.cap
  }
  signal('ORBIT • '+atlas[i].name.toUpperCase(),720)
 },side,forward)
 if(n.contact){
  const hit=n.contact;delete n.contact
  startApproach(n,hit.id,hit.crash?hit.speed:0,false,hit.tailFirst)
  return
 }
 if(!n.far&&!n.crossed&&(range-2650)*(length3(n.pos)-2650)<=0){
  n.crossed=true;n.offer=6
 }
 n.offer=Math.max(0,(n.offer||0)-dt)
 if(n.sequence){battle.warp=false;chart=false;save();return}
 if(n.tidal&&!n.warned)signal('TIDAL WARNING',160)
 n.warned=n.tidal
 if(n.hot&&!warm)signal('SOLAR WARNING',165)
 if(n.dead){battle.warp=false;battle.hp=0;signal('SHIP LOST',80);save()}
 timer=Math.max(0,timer-dt)
}
function drawSolar(){
 const n=s.nav
 universe.visible=!!n
 trainingSky.forEach(o=>o.visible=!n)
 sky.rotation.set(0,0,0)
 if(!n)return
 world.visible=false
 const p=ephemeris(n.t)
 universe.quaternion.setFromEuler(new T.Euler(n.pitch,n.yaw,0,'YXZ')).invert()
 sky.quaternion.copy(universe.quaternion)
 universe.position.set(0,1.6,0)
 globe.forEach(({hub,planet},i)=>{
  hub.visible=inRegion(n,i)
  if(!hub.visible)return
  hub.position.set(...minus(p[i],n.pos));planet.rotation.y=n.t*(i===ura?.045:.024)
 })
 const destination=globe[n.target].hub.position
 marker.visible=n.anchor!==n.target&&!n.dead
 marker.position.copy(destination)
 marker.scale.setScalar(Math.max(atlas[n.target].radius*1.22,destination.length()*.032))
 marker.quaternion.copy(universe.quaternion).invert()
 if($('target').dataset.zone!==String(!!n.far)){
  $('target').dataset.zone=String(!!n.far)
  for(const opt of $('target').options)opt.hidden=opt.disabled=!inRegion(n,Number(opt.value))
 }
 $('target').value=n.target
 $('go').textContent=n.drive||n.boost?'Stop':'Guide'
 $('warp').textContent=battle.warp?'Warp ✓':'Warp'
}
function solarHUD(line){
 const n=s.nav,p=ephemeris(n.t),i=n.target,b=atlas[i],delta=minus(p[i],n.pos)
 const dist=Math.max(0,Math.round(length3(delta)-(n.target===abyss?0:b.radius)))
 const near=localBody(n,Math.max(65,n.speed*.7))
 if(!chart&&near>=0&&!n.auto&&n.anchor<0){
  const gap=Math.max(0,Math.round(length3(minus(n.pos,p[near]))-atlas[near].radius))
  const unsafe=n.speed>safeEntrySpeed
  line(atlas[near].name.toUpperCase()+'   /   APPROACH',26,55,'#73efe4',41)
  line('ALT '+gap+' km   •   SPEED '+Math.round(n.speed)+' km/s',26,115)
  line(unsafe?'IMPACT RISK   •   DISENGAGE WARP':gap<=40?'DESCENT AVAILABLE':'CRUISE TO DESCENT',26,171,unsafe?'#ff8356':'#ffcd76')
  line(unsafe?'Stop thrust • Entry limit 80 km/s':session?'Back in  •  Left grip for pad':'Hold ↓ to reverse  •  L for pad',26,242)
  tex.needsUpdate=true;return
 }
 if(chart>1&&n.records?.[chart-2]!=null)return logPage(line,n)
 if(chart){
  const parent=n.far?abyss:b.parent
  const bound=n.far?5300:parent?Math.max(...atlas.filter(q=>q.parent===parent).map(q=>q.path))*1.1:9800
  const factor=126/bound
  for(let k=0;k<atlas.length;k++){
   const q=atlas[k]
   if(!inRegion(n,k))continue
   if(k!==parent&&q.parent!==parent)continue
   const [x,,z]=minus(p[k],p[parent])
   ctx.beginPath();ctx.arc(184,144,k===parent?0:q.path*factor,0,7)
   ctx.strokeStyle='#39516a';ctx.lineWidth=1;ctx.stroke()
   ctx.beginPath();ctx.arc(184+x*factor,144+z*factor,k===i?7:4,0,7)
   ctx.fillStyle=k===i?'#69ffea':'#'+q.color.toString(16).padStart(6,'0');ctx.fill()
  }
  const [x,,z]=minus(n.pos,p[parent])
  if(Math.hypot(x,z)<=bound){ctx.fillStyle='#fff';ctx.fillRect(181+x*factor,141+z*factor,7,7)}
  line(atlas[parent].name.toUpperCase()+'  /  ORBIT CHART',373,53,'#72f4e6')
  line(b.name+'   '+dist+' km',373,108)
  line(n.visited.length+' VISITED   '+(n.scans||[]).length+' SCANNED',373,168,'#ffc573')
  line(n.records?.length?'Chart again  •  Archive':session?'Grip + R stick   •   RT Guide':'N / P Target  •  G Guide',373,236,'#c4def7',30)
 }else{
  line(b.name.toUpperCase(),26,48,'#72f4e6',b.name.length>14?30:36)
  line(dist+' km',443,48)
  line(Math.round(n.speed)+' km/s',767,48,'#ffc573',31)
  line((link&&remoteHold?'PILOT ON HOLD':paused?'PAUSED':walking?'DECK':n.mode.toUpperCase())+'   /   '+(n.auto?'GUIDED':'MANUAL')+'   /   '+(battle.warp?'WARP':'CRUISE'),26,102)
  line('ENERGY '+Math.floor(s.energy)+'/'+s.cap+'    '+powers[battle.power].toUpperCase()+'    '+role.toUpperCase(),26,154,'#bbd9ee',31)
  line(n.anchor===gateId(n)?'A / O   •   ENTER WORMHOLE':n.offer>0?(session?'BELT • R GRIP + L STICK UP':'BELT • K TO SALVAGE'):timer>0?notice:(n.anchor>=0?'ORBIT  '+atlas[n.anchor].name.toUpperCase():'DEEP SPACE')+'    •    '+n.visited.length+'/'+atlas.length+' VISITED',26,211,'#ffc573',31)
  line(n.anchor>0&&!singular(n.anchor)&&!canLand(n)?gearFor(atlas[n.anchor].name)+(session?' • Y Lab':' • H Lab'):n.anchor>0&&n.anchor===n.target&&!singular(n.anchor)&&!battle.warp?(session?'Pull left stick back to land   •   Grip for pad':'Hold ↓ to back in    •    L for precision pad'):n.anchor>0&&!singular(n.anchor)?(session?'Left grip LAND   •   R grip + stick Target':'L Land    •    J EVA    •    N / P Target'):n.far?'THE VEIL   •   Select Return Passage to exit':n.research?(session?'Y Lab   L grip Land   RT Guide':'H Lab    •    L Land    •    G Guide'):session&&role==='Gunner'?'Right trigger  •  Scan orbit':session?'RT Guide   LT Warp   L grip Land   L click EVA':'Guide / Stop    •    Steer to fly manually',26,265,'#70e2dd',28)
 }
 tex.needsUpdate=true
}

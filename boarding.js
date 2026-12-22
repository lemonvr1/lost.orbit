const wreckScene=group(outside),interior=group(wreckScene),hulk=group(wreckScene)
const arches=[],terminals=[]
const glowStrip=material(cyan)
const wallGeo=new T.BoxGeometry()
const solidSteel=new T.MeshStandardMaterial({color:0x384d65,roughness:.86})
function part(root,x,y,z,w,h,d,m=solidSteel){
 const piece=mesh(root,wallGeo,m,x,y,z);piece.scale.set(w,h,d);return piece
}
part(interior,0,-.12,-16.5,6.6,.22,29)
part(interior,0,3.59,-16.5,6.6,.22,29)
part(interior,0,1.7,-30.8,6.6,3.6,.3)
for(const side of [-1,1]){
 part(interior,side*3.14,1.7,-16.5,.23,3.6,29)
 part(interior,side*1.6,.015,-16.5,.045,.02,29,glowStrip)
 for(let j=0;j<10;j++){
  const z=-3-j*3
  box(interior,side*2.97,1.7,z,.19,3.52,.24,ink,true)
  part(interior,side*2.85,2.81,z-.72,.08,.078,1.3,glowStrip)
  if(j%3!==1)box(interior,side*2.97,1.57,z-1.42,.11,1.45,2.4,0x071022)
 }
}
function placard(root,x,y,z,width){
 const c=document.createElement('canvas');c.width=512;c.height=96
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace
 const o=mesh(root,new T.PlaneGeometry(width,width*96/512),new T.MeshBasicMaterial({map}),x,y,z)
 return msg=>{
  if(map.label===msg)return
  map.label=msg
  const g=c.getContext('2d')
  g.fillStyle='#091529';g.fillRect(0,0,512,96);g.fillStyle='#8ff9ed'
  g.font='bold 54px monospace';g.textAlign='center';g.fillText(msg,256,67,482);map.needsUpdate=true
 }
}
for(let i=0;i<3;i++){
 const z=-7-9*i,d=i===1?-1:1
 const consoleBox=group(interior);consoleBox.position.set(d*1.96,0,z-.55)
 box(consoleBox,0,.65,0,1.2,1.3,.8,ink,true)
 const screen=box(consoleBox,0,1.58,0,1.2,.62,.72,gold)
 for(let j=0;j<3;j++)box(consoleBox,0,1.44+j*.14,.38,.87,.04,.02,ink)
 const title=placard(interior,0,2.82,z-.5,3)
 terminals.push({screen,title})
 if(i!==2){
  const a=group(interior);a.position.z=z-3.85
  box(a,0,1.7,0,6,3.5,.25,ink,true)
  box(a,0,1.7,.14,.13,3.5,.02,0xff784b)
  placard(a,0,2,.18,2)('SEALED')
  arches.push(a)
 }
 for(let j=0;j<=i;j++)box(interior,-d*2.42,.42+j*.82,z-1.2,.99,.8,1.44,0x605672,true)
}
const spider=group(interior)
oval(spider,0,.91,0,.65,.62,.87,0x201b36)
oval(spider,0,1.15,.63,.47,.38,.48,0x50436e)
const legs=[]
for(const d of [-1,1]){
 for(let i=0;i<3;i++){
  const leg=group(spider);leg.position.set(d*.34,.86,i*.46-.5)
  box(leg,d*.41,.16,0,.95,.13,.15,0x765d91,true).rotation.z=d*.48
  box(leg,d*.96,-.2,0,.14,1.34,.14,0x2b173d,true).rotation.z=d*.29
  box(spider,d*(.08+.09*i),1.21-.045*i,1.097-i*.038,.071,.11,.046,0xff6363)
  legs.push(leg)
 }
}
box(hulk,0,0,0,16,8,9,steel,true)
for(const d of [-1,1]){
 box(hulk,d*11,1,0,12,3,6,ink,true).rotation.z=d*.15
 for(let j=0;j<4;j++)box(hulk,d*(4+j*3),2,3.23,.88,.34,.1,cyan)
}
hoop(hulk,3.6,.32,gold).position.z=4.8
hoop(hulk,2.4,.12,cyan).position.z=4.9
const family=group(site)
const base=heightAt({id:home,name:'Earth'},0,-26)
family.position.set(0,base,-26)
box(family,0,1.35,-2,8,3.4,3,white,true)
box(family,0,3.05,-2,8.7,.33,3.8,ink,true)
box(family,0,1,-.43,1.4,2.46,.16,steel,true)
for(const d of [-1,1]){
 box(family,d*2.36,1.6,-.43,1.98,1.25,.14,0xffce85)
 const npc=suit(family,d===1?gold:cyan)
 npc.position.set(d*1.1,heightAt({id:home,name:'Earth'},d*1.1,-24)-base,2)
 npc.scale.setScalar(d===1?.86:1)
}
placard(family,0,2.67,-.31,3.38)('WELCOME HOME')
function drawBoarding(){
 const t=s.nav?.trip,w=t?.wreck
 family.visible=!!t&&t.id===home&&!t.eva&&!w
 wreckScene.visible=!!w
 if(!w)return
 const specification=wrecks[w.number]
 hullForms.forEach((o,i)=>o.visible=i===w.number)
 const approach=t.phase==='dock'
 site.visible=beacon.visible=ship.visible=false
 universe.visible=false;sky.visible=approach;scene.fog=null
 hulk.visible=approach;interior.visible=!approach
 if(approach){
  hulk.position.set(-w.port*2,1.6,-31+Math.min(w.lock,1)*12)
  return
 }
 glowStrip.color.set(specification.tint)
 terminals.forEach(({screen,title},i)=>{
  title(specification.rooms[i].toUpperCase())
  screen.material.color.set(i<w.step?cyan:i===w.step?gold:steel)
 })
 arches.forEach((door,i)=>door.visible=w.step<=i)
 const m=w.creature
 spider.visible=w.step>0
 spider.position.set(m.x,.06*Math.sin(w.clock*6),m.z)
 spider.rotation.y=Math.sin(w.clock)*.42
 legs.forEach((leg,i)=>leg.rotation.x=.31*Math.sin(w.clock*7+i*2.5))
}

function goHome(){
 if(!canRun()||paused||link)return
 if(s.nav.far)return routeGate()
 navigation('target',home)
 if(s.nav.anchor!==home)navigation('go')
 signal('HOME   /   EARTH',725)
}
function board(){
 if(!canRun()||paused||link)return
 const n=s.nav
 if(n.far||singular(n.anchor)||n.anchor<=0||n.drive||n.boost){signal('HOLD ORBIT FIRST',160);return}
 const missing=wrecks.findIndex((_,i)=>!n.records?.includes(i))
 const index=missing<0?(n.replay||0)%3:missing
 if(missing<0)n.replay=index+1
 const t=expedition(-1,wrecks[index].name,false)
 t.wreck=mission(index);t.phase='dock';t.alt=t.offset=0
 n.trip=t;chart=false;battle.warp=false
 pending={};fieldInputs={};sprinting=false;save()
}
function leaveWreck(){
 const n=s.nav,t=n.trip
 if(link)return
 const archived=recover(n,battle,t)
 finishTrip()
 signal(archived?'ARCHIVED   +4 ORE':t.wreck.step===3?'REPLAY COMPLETE':'RETURNED TO SHIP',530)
}
function boardingHud(t,line){
 const w=t.wreck,p=t.people[role],spec=wrecks[w.number]
 line(spec.name.toUpperCase()+'   /   '+(t.phase==='dock'?'DOCKING':'LOGS  '+w.step+'/3'),25,45,'#72eee0')
 if(t.phase==='dock'){
  line(link?'Pilot aligning docking port':'Center the marker for 1 second',25,106)
  ctx.fillStyle='#3b5368';ctx.fillRect(45,147,934,12)
  ctx.fillStyle='#39b684';ctx.fillRect(453,135,118,36)
  ctx.fillStyle='#fff';ctx.fillRect(505+w.port*90,125,14,55)
  line(session?'Left stick  •  align    B leave':'A / D align    L leave',25,245,'#ffcb72')
 }else if(t.hatch<1){
  line(t.opening?'OPENING…':session?'A   OPEN HATCH':'Q   OPEN HATCH',25,130)
  line('Recover the three crew logs.',25,215,'#ffcb72')
 }else{
  const dz=p.z+7+9*w.step
  line(w.step===3?(link?'Pilot can extract':'All logs found. Extract now.'):Math.abs(dz)<2.2?'USE TERMINAL':spec.rooms[w.step].toUpperCase()+'   '+Math.ceil(Math.abs(dz))+' m '+(dz>0?'AHEAD':'BACK'),25,96,'#ffcb72')
  line(w.logTime>0?spec.logs[w.step-1]:w.step===3?'Archive the logs on your ship.':'Amber terminals unlock sealed doors.',25,150,'#ddf8ff',29)
  line(w.alert?'SUIT RECALL   /   BACK AT HATCH':p.low?'CROUCHED   /   QUIET':w.creature.chasing?'CREATURE NEAR   /   CROUCH':w.step?'MOVEMENT IN THE NEXT BAY':'EMERGENCY POWER',25,204,w.creature.chasing?'#ff876b':'#9bdcff',32)
  line(session?'A Use   Grip Crouch   B Extract':'Q Use   Z Crouch   L Extract',25,263,'#a3ece8',29)
 }
 tex.needsUpdate=true
}
function boardingUI(){
 const n=s.nav,t=n?.trip
 $('homeward').hidden=!!link||!canRun()
 $('board').hidden=!!link||!canRun()
 $('greet').hidden=!(t?.id===home&&!t.eva&&t.phase==='outside'&&t.hatch===1&&!labOpen)
 if(!t?.wreck)return
 $('return').hidden=!!link
 $('return').textContent=t.phase==='dock'?'Cancel':'Extract'
 $('jump').hidden=$('rover').hidden=$('down').hidden=true
 $('door').hidden=t.phase==='dock'
 $('door').textContent=t.hatch===1?'Use terminal':'Open door'
 $('help').textContent=t.phase==='dock'?'A / D align   ·   L cancel':'W / S walk   ·   A / D turn   ·   Q use   ·   Z crouch   ·   L extract'
}
$('homeward').onclick=goHome
$('board').onclick=board
$('greet').onclick=()=>excursion('door')

// Exterior silhouettes and details vary with the signal.
const hullForms=wrecks.map((spec,i)=>{
 const g=group(hulk)
 for(const d of [-1,1]){
  part(g,5*d,0,4.7,1,7.5,.6)
  for(let k=0;k<5;k++)box(g,d*5,2.1-k,5.04,.7,.29,.1,spec.tint)
  if(i===0){
   for(let j=0;j<3;j++)box(g,d*(8.3+j*3.1),.8,1.6,2.8,5.6,4,0x95543c,true)
  }else if(i===1){
   box(g,d*9.7,0,0,3.1,14,4,steel,true).rotation.z=-d*.26
   box(g,d*10.8,6.2,0,2.9,.27,3,spec.tint)
  }else{
   const ring=hoop(g,4,.4,spec.tint)
   ring.position.set(12*d,0,3)
  }
 }
 return g
})
for(let i=0;i<20;i++){
 const x=(i%2?1:-1)*(6+((i*17)%15)),z=-22-(i*13)%12
 const y=heightAt({name:'Earth',id:home},x,z)
 box(family,x,y-base+.91,z+26,.28,1.9,.28,0x704b33,true)
 mesh(family,new T.ConeGeometry(1.2,3.5,7),new T.MeshStandardMaterial({color:i%3?0x277452:0x285449,flatShading:true}),x,y-base+2.8,z+26)
}
function logPage(line,n){
 const record=wrecks[n.records[chart-2]]
 line('ARCHIVE  /  '+record.name.toUpperCase(),22,44,'#73efed')
 record.logs.forEach((log,i)=>line(log,22,98+i*54,'#e8f5ff',31))
 line(session?'Right grip  •  next page':'Chart / M   •   Next page',22,263,'#ffca7a',28)
 tex.needsUpdate=true
}

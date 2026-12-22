const titanID=atlas.findIndex(b=>b.name==='Titan')
const debris=group(scene)
let layout=[],objects=[],currentSeed=null
const gemColors={ore:gold,cell:cyan,rescue:0xbe93ff,patch:0x79ff86}
const debrisMesh=new T.DodecahedronGeometry(1,0)
const haloGeo=new T.TorusGeometry(1.32,.058,5,30)
const debrisMaterials={}
function stoneMaterial(c){
 if(!debrisMaterials[c])debrisMaterials[c]=new T.MeshStandardMaterial({color:c,flatShading:true})
 return debrisMaterials[c]
}
const fragments=group(debris)
for(let i=0;i<10;i++)mesh(fragments,debrisMesh,stoneMaterial(i%2?gold:0x966b52),0,0,0)
const scatter=group(debris)
for(let i=0;i<80;i++){
 const o=mesh(scatter,debrisMesh,stoneMaterial(i%3===0?0xa2816e:0x706887),Math.sign(i%2-.5)*(21+(i*39%62)),i*23%75-37,-(i*37%306))
 o.scale.setScalar(.65+(i*7%14)*.55)
}
function loadBelt(seed){
 if(currentSeed===seed)return
 currentSeed=seed
 layout=fieldLayout(seed)
 if(objects.length)return
 objects=layout.map((o,i)=>{
  const a=group(debris)
  if(o.kind==='rock'){
   const stone=mesh(a,debrisMesh,stoneMaterial(i%2?0x876e68:0x7a7389),0,0,0)
   stone.scale.set(o.radius,o.radius*.9,o.radius*.96)
   mesh(a,haloGeo,material(0xff7457),0,0,0).scale.setScalar(o.radius*.8)
  }else{
   const c=gemColors[o.kind]
   mesh(a,haloGeo,material(c),0,0,0)
   if(o.kind==='rescue'){
    oval(a,0,0,0,.68,1,.68,white);oval(a,0,.23,.35,.55,.46,.39,ink)
   }else{
    box(a,0,0,0,1.44,1.48,1.34,steel,true)
    box(a,0,0,.69,1.35,.32,.07,c)
    if(o.kind==='patch')box(a,0,0,.73,.32,1.31,.07,c)
    if(o.kind==='cell')box(a,0,.46,.7,1.35,.17,.08,c)
   }
  }
  return a
 })
}
function canRun(){
 const n=s.nav
 return n&&!n.sequence&&!n.tidal&&!n.trip&&!n.dead&&!walking&&!n.hot&&!labOpen&&!n.belt
}
function startBelt(){
 if(link||paused||!canRun())return
 const n=s.nav
 n.runCount=(n.runCount||0)+1
 n.belt=debrisRun(17*n.runCount+n.target)
 n.offer=0;n.crossed=true;chart=false
 n.drive=false;n.boost=0;n.auto=false;n.speed=0
 battle.warp=false;battle.spawn=battle.clock+5;battle.fire=0
 s.x=s.y=0;lastUI='';save()
}
function leaveBelt(lost=false){
 const n=s.nav,r=n?.belt
 if(!r)return
 if(r.hunt){if(r.hunt.mode!=='won')finishHunt('exit');return}
 const cleared=r.progress>=854
 if(cleared&&!lost){
  n.runs=(n.runs||0)+1;n.savedPods=(n.savedPods||0)+r.rescues
  if(r.loot>=3){battle.ore+=2;battle.hp=Math.min(100,battle.hp+15)}
 }
 n.belt=null;n.drive=false;n.auto=false
 battle.foe=null;battle.bolts=[];battle.beam=0;battle.flash=0;s.x=s.y=0
 if(lost){n.dead=true;n.lostInField=true;signal('SHIP LOST',90)}
 else signal((cleared?'CLEAR':'WITHDREW')+' • '+r.loot+' PICKS / '+r.rescues+' RESCUED',530)
 lastUI='';save()
}
function beltPulse(){
 const r=s.nav.belt
 if(r.hunt)return pulseHunt(r.hunt,battle)
 loadBelt(r.seed)
 if(breakRock(r,battle,s,layout,signal))return
 const before=battle.kills
 pulse(battle,signal)
 if(battle.kills>before){
  battle.ore+=2;r.cleared=true
  signal('RAIDER SALVAGE +2 ORE',830)
 }
}
function beltUpdate(dt,dx,dy){
 const r=s.nav.belt
 if(r.hunt){
  const result=stepHunt(r.hunt,battle,s,dt,dx,dy,takeHit,signal)
  timer=Math.max(0,timer-dt)
  if(result)finishHunt(result)
  return
 }
 loadBelt(r.seed)
 fieldStep(r,battle,s,layout,dt,dx,dy,signal)
 // One raider intercept per pass. Use existing arcade encounter rules.
 if(r.cleared)battle.spawn=battle.clock+60
 stepEncounter(battle,s,dt,signal)
 timer=Math.max(0,timer-dt)
 if(battle.hp<=0||r.progress>=854)leaveBelt(battle.hp<=0)
}
function drawBelt(){
 const r=s.nav?.belt
 if(s.nav)beltRing.position.set(...s.nav.pos.map(v=>-v))
 drawBeasts(r?.hunt)
 debris.visible=!!r&&!r.hunt&&(!paused||!!session)
 if(!debris.visible)return
 universe.visible=false;world.visible=false
 loadBelt(r.seed)
 debris.position.set(-s.x,1.6-s.y,r.progress)
 scatter.position.z=-r.progress
 scatter.children.forEach((rock,i)=>rock.position.z=-((i*37+1224-r.progress)%306))
 objects.forEach((a,i)=>{
  const o=layout[i]
  a.visible=!r.removed.includes(i)&&o.d>r.progress-3&&o.d<r.progress+230
  a.position.set(o.x,o.y,-o.d)
  if(o.kind==='rock')a.children[0].rotation.set(i,r.runTime*.37,i*.7)
 })
 fragments.visible=!!r.burst
 if(r.burst){
  const q=r.burst
  fragments.position.set(q.x,q.y,-q.d)
  fragments.children.forEach((o,i)=>{
   o.position.set(Math.cos(i*2.4)*q.age*9,Math.sin(i*2.4)*q.age*8,i*.3)
   o.scale.setScalar(Math.max(.01,.7-q.age))
  })
 }
}
function beltHud(line){
 const r=s.nav.belt
 if(r.hunt)return huntHud(line,r.hunt)
 loadBelt(r.seed)
 const target=layout.find((o,i)=>o.d>r.progress&&o.kind!=='rock'&&!r.removed.includes(i))
 line('DRIFT  /  '+Math.floor(r.progress/854*100)+'%   ORE '+battle.ore+'   PODS '+r.rescues,23,47,'#78efe4',33)
 line('HULL '+Math.ceil(battle.hp)+'   SHIELD '+Math.ceil(battle.shield)+'   '+powers[battle.power].toUpperCase(),23,103)
 const d=(x,a,b)=>Math.abs(x)<.5?'':Math.round(Math.abs(x))+(x>0?a:b)+' '
 line(target?target.kind.toUpperCase()+'   '+d(target.x-s.x,'R','L')+d(target.y-s.y,'U','D')+Math.ceil(target.d-r.progress)+' m':'EXIT AHEAD',23,154,'#ffcb72')
 line(battle.bolts.length?'INCOMING • MOVE':timer>0?notice:battle.foe?'RAIDER '+battle.foe.hp+'/5   '+battle.foe.phase.toUpperCase():'RED ROCKS  /  COLLECT COLORED PODS',23,208,battle.bolts.length?'#ff8266':'#a4cede',32)
 line(session?'Stick Move    RT Pulse    B Withdraw':'WASD Move    F Pulse    K Withdraw',23,264,'#72f4e6',29)
 tex.needsUpdate=true
}
function beltButtons(){
 const r=s.nav?.belt
 $('salvage').hidden=!!link||(!r&&!canRun())
 $('salvage').textContent=r?'Withdraw':'Salvage'
 $('titan').hidden=!!link||!canRun()
 if(r){
  for(const b of $('bar').children)b.hidden=!['pause','power','pulse','salvage'].includes(b.id)||(link&&b.id==='salvage')
  $('pulse').textContent='Pulse'
  $('help').textContent='Gold ore   ·   Cyan energy   ·   Purple rescue   ·   Green repair   ·   Red danger'
 }
 document.querySelector('#touch [data-k=" "]').hidden=!!(r||s.nav?.trip||s.nav?.dead)
}
function toggleBelt(){
 if(link||paused)return
 if(s.nav?.belt)leaveBelt()
 else startBelt()
}
function pinTitan(){
 if(!canRun()||link||paused)return
 if(s.nav.far)return routeGate()
 navigation('target',titanID);signal('TITAN  •  GUIDE TO FLY',580)
}
$('titan').onclick=pinTitan
$('salvage').onclick=toggleBelt

// Sparse visual belt between the orbits of Mars and Jupiter.
// Detailed collision objects are only active inside a salvage run.
const beltRing=new T.InstancedMesh(debrisMesh,stoneMaterial(0x9c8fa2),1200)
beltRing.frustumCulled=false
const ringTransform=new T.Object3D()
for(let k=0;k<beltRing.count;k++){
 const a=k*2.399963,r=2650+Math.sin(k*34.25)*165
 ringTransform.position.set(r*Math.cos(a),Math.sin(k*.78)*95,r*Math.sin(a))
 ringTransform.rotation.set(a,k*4.3,k)
 ringTransform.scale.setScalar(1.5+2*Math.abs(Math.cos(k*.746)))
 ringTransform.updateMatrix()
 beltRing.setMatrixAt(k,ringTransform.matrix)
}
system.add(beltRing)

const assert=require('node:assert/strict')
const {fresh,advance,boost}=require('./flight.js')
let s=fresh()
assert(boost(s))
assert.equal(s.cap,95)
assert.equal(s.energy,75)
for(let j=0;j<600;j++)advance(s,1/60,0,0,false,()=>{})
assert.equal(s.energy,95)
assert.equal(s.hits,1)
s=fresh()
boost(s)
s.x=5
for(let j=0;j<100;j++)advance(s,1/60,0,0,true,()=>{})
assert.equal(s.cap,100)
assert.equal(s.cells,1)
for(let j=0;j<10;j++){s.energy=s.cap;assert(boost(s))}
assert.equal(s.cap,50)
assert(!boost(s))
console.log('Flight tests passed')
const {sortie,stepEncounter,pulse}=require('./encounter.js')
const b=sortie(),pilot=fresh()
function run(n){for(let j=0;j<n;j++)stepEncounter(b,pilot,1/60,()=>{})}
run(250)
assert.equal(b.bolts.length,1)
pilot.x=7;run(90)
assert.equal(b.shield,40)
run(200)
assert(b.shield<40)
for(let n=0;n<5;n++){pulse(b,()=>{});run(41)}
assert.equal(b.kills,1)
assert.equal(b.foe,null)
run(2400)
assert.equal(b.hp,0)
assert.equal(b.wing,false)
console.log('Encounter tests passed')
const {nearGate,farGate,abyss,ocean,desert,advanceSequence,startSequence,atlas,navTick,newNav,ephemeris,length3,minus}=require('./navigation.js')
function travel(ship,i){
 ship.auto=true;ship.drive=true;ship.target=i
 for(let t=0;t<1800&&ship.drive;t++){
  navTick(ship,.05,0,0,true,0,()=>{})
  assert(ship.pos.every(Number.isFinite))
 }
 assert.equal(ship.anchor,i,'Arrival at '+atlas[i].name)
 assert(ship.visited.includes(i))
 assert(length3(minus(ship.pos,ephemeris(ship.t)[i]))>atlas[i].radius)
}
const tour=newNav()
for(let i=0;i<=nearGate;i++){
 travel(newNav(),i)
 travel(tour,i)
}
assert.equal(tour.visited.length,nearGate+1)
console.log('Round trip and individual routes passed for',nearGate+1,'destinations')
const {expedition,moveExplorer,gravityTable}=require('./expedition.js')
const hot=newNav()
Object.assign(hot,{anchor:-1,pos:[0,0,430],drive:true,boost:3})
navTick(hot,.08,0,0,true,1,()=>{})
assert(hot.hot&&!hot.dead)
for(let i=0;i<36;i++)navTick(hot,.08,0,0,true,1,()=>{})
assert(!hot.dead)
for(let i=0;i<20;i++)navTick(hot,.08,0,0,true,1,()=>{})
assert(hot.dead&&!hot.drive)
const jump={}
for(const [i,b] of atlas.entries()){
 if(!i||[nearGate,abyss,farGate].includes(i))continue
 const trip=expedition(i,b.name,false),p=trip.people.Pilot
 assert(trip.station||gravityTable[b.name]>0)
 trip.phase='outside';trip.hatch=1;p.z=-3
 for(let k=0;k<360;k++){
  moveExplorer(trip,p,1/60,{jump:k===0})
  jump[b.name]=Math.max(jump[b.name]||0,p.y)
 }
 assert.equal(p.y,0)
 moveExplorer(trip,p,1/60,{rover:true})
 assert(p.ride)
 for(let k=0;k<130;k++)moveExplorer(trip,p,1/60,{forward:1})
 assert(p.sample,b.name)
}
assert(jump.Moon>jump.Earth)
const eva=expedition(4,'Moon',true);eva.hatch=1;eva.people.Pilot.z=-3
for(let j=0;j<600;j++)moveExplorer(eva,eva.people.Pilot,.02,{vertical:1,forward:1})
assert.equal(eva.people.Pilot.y,9)
assert(Math.abs(eva.people.Pilot.z)<=28)
console.log('Heat, gravity, beacon, rover and EVA tests passed')
const {landingStep}=require('./expedition')
for(const hz of [15,30,72,90,120]){
 for(const [name,goal] of [['Moon','outside'],['Earth','crash'],['Mars','crash']]){
  const t=expedition(4,name,false)
  for(let f=0;f<hz*30&&t.phase==='descent';f++)landingStep(t,1/hz,f<hz*1.4&&name!=='Mars'?-1:0,name==='Earth'?0:1)
  assert.equal(t.phase,goal)
  if(goal==='crash')assert.equal(t.failure,name==='Earth'?'HARD IMPACT':'MISSED PAD')
 }
}
const lock=expedition(4,'Moon',false)
lock.phase='outside'
for(let f=0;f<120;f++)moveExplorer(lock,lock.people.Pilot,1/60,{forward:1})
assert(lock.people.Pilot.z>=-1.58)
lock.hatch=1
for(let f=0;f<60;f++){
 moveExplorer(lock,lock.people.Pilot,1/60,{forward:1})
 moveExplorer(lock,lock.people.Gunner,1/60,{forward:1,sprint:true})
}
assert(lock.people.Gunner.z<lock.people.Pilot.z&&lock.people.Pilot.z< -2)
console.log('Touchdown, impact, pad, airlock and sprint tests passed')
const {itinerary,startResearch,objective,labAction}=require('./campaign.js')
const items=itinerary(atlas),campaign={research:startResearch(),samples:[]},cargo={ore:0}
assert.deepEqual(items.slice(0,4).map(i=>atlas[i].name),['Moon','Venus','Mercury','Mars'])
assert.equal(new Set(items).size,30)
for(const id of items){
 const confirm=()=>labAction(campaign,cargo,items,'confirm')
 for(let k=0;k<2;k++){
  const band=objective(campaign,items).band
  while(campaign.research.dial!==band)labAction(campaign,cargo,items,'right')
  confirm()
 }
 assert.equal(confirm(),'NEED 1 ORE')
 cargo.ore++
 assert.equal(confirm(),'KIT EQUIPPED')
 assert.equal(campaign.target,id)
 assert.equal(cargo.ore,0)
 campaign.samples.push(id)
}
assert.equal(objective(campaign,items).step,'complete')
console.log('30 research and crafting stages passed')
const {fieldLayout,debrisRun,fieldStep,breakRock}=require('./salvage.js')
const map=fieldLayout(123),testRun=debrisRun(123),ship6=fresh(),bank=sortie()
assert.deepEqual(fieldLayout(testRun.seed),map)
for(let j=0;j<68;j++)fieldStep(testRun,bank,ship6,map,.05,0,0,()=>{})
assert.equal(bank.ore,2)
assert(breakRock(testRun,bank,ship6,map,()=>{}))
assert(!breakRock(testRun,bank,ship6,map,()=>{}))
assert.equal(testRun.rocks,1)
for(const kind of ['patch','ore','rescue','cell','rock']){
 const r=debrisRun(1),b=sortie(),p=fresh()
 p.cap=75;b.hp=60
 fieldStep(r,b,p,[{d:1,x:0,y:0,radius:2,kind}],.05,0,0,()=>{})
 assert.equal(r.removed.length,1)
 if(kind==='rock')assert.equal(b.shield,16)
 if(kind==='cell')assert.equal(p.cap,80)
 if(kind==='patch')assert.equal(b.hp,90)
 if(kind==='rescue')assert.equal(b.ore,3)
}
const ti=atlas.findIndex(q=>q.name==='Titan')
assert.equal(items[8],ti)
assert.equal(atlas[atlas[ti].parent].name,'Saturn')
const titan=expedition(ti,'Titan',false),person=titan.people.Pilot
assert.equal(titan.gravity,1.35)
titan.phase='outside';titan.hatch=1
moveExplorer(titan,person,.05,{low:true,sprint:true,forward:1})
assert(person.low&&!person.running)
for(let i=0;i<80;i++)moveExplorer(titan,person,.05,{forward:1})
assert(person.z< -3&&person.z> -7)
moveExplorer(titan,person,.05,{jump:true})
assert(!person.low&&person.vy>0)
console.log('Titan, stance, asteroid, collision and salvage tests passed')
const {wrecks,mission,dockStep,updateBoarder,readTerminal,stalk,recover}=require('./derelict')
const journal={},stash=sortie()
for(let i=0;i<wrecks.length;i++){
 const t=expedition(-1,wrecks[i].name,false),p=t.people.Pilot
 t.wreck=mission(i);t.phase='dock'
 for(let k=0;k<50;k++)dockStep(t,.05,k<17?-1:0)
 assert.equal(t.phase,'outside')
 assert(!recover(journal,stash,t))
 t.hatch=1
 for(let j=0;j<3;j++){
  p.z=-30;updateBoarder(t,p);assert(!readTerminal(t,p))
  p.z=-7-j*9;assert(readTerminal(t,p));assert(!readTerminal(t,p))
 }
 p.z=-26;p.low=true
 stalk(t,[p],.05);assert.equal(t.wreck.catches,0)
 p.low=false;stalk(t,[p],.05);assert.equal(t.wreck.catches,1)
 assert(recover(journal,stash,t));assert(!recover(journal,stash,t))
}
assert.deepEqual(journal.records,[0,1,2])
assert.equal(stash.ore,12)
console.log('All three derelict missions, stealth, recall and one-time rewards passed')
const through=n=>{
 startSequence(n,'cross')
 advanceSequence(n,1.5)
 assert(n.sequence)
 assert.equal(advanceSequence(n,1.5),'cross')
}
const traveler=newNav()
travel(traveler,nearGate)
through(traveler)
assert(traveler.far&&traveler.anchor===farGate)
travel(traveler,abyss)
assert(!traveler.tidal)
for(const [turn,outcome] of [[0,'stretch'],[.37,'eject']]){
 const n=JSON.parse(JSON.stringify(traveler))
 n.auto=false;n.drive=true;n.yaw+=turn
 let warning=0
 for(let k=0;k<700&&!n.sequence;k++){
  navTick(n,.02,0,0,true,1,()=>{})
  if(n.tidal)warning+=.02
 }
 assert(warning>2)
 assert.equal(n.sequence.kind,outcome)
 assert.equal(advanceSequence(n,8),outcome)
 assert(n.dead)
}
const retreat=JSON.parse(JSON.stringify(traveler))
retreat.auto=false;retreat.drive=true
while(!retreat.tidal)navTick(retreat,.04,0,0,false,0,()=>{})
retreat.yaw+=Math.PI;retreat.pitch*=-1
for(let k=0;k<60;k++)navTick(retreat,.04,0,0,false,0,()=>{})
assert(!retreat.tidal&&!retreat.dead)
const outer=Array.from({length:6},(_,i)=>ocean+i)
traveler.research=startResearch();traveler.samples=[]
for(const i of outer){
 for(let j=0;j<2;j++){
  traveler.research.dial=objective(traveler,outer).band
  labAction(traveler,stash,outer,'confirm')
 }
 assert.equal(labAction(traveler,stash,outer,'confirm'),'KIT EQUIPPED')
 travel(traveler,i)
 traveler.samples.push(i)
}
travel(traveler,farGate)
through(traveler)
assert(!traveler.far&&traveler.anchor===nearGate)
travel(traveler,3)
assert.equal(traveler.passages,2)
console.log('Both crossings, six new routes, kits, escape and two losses passed')
{
 const {hunts,newHunt,startHunt,pulseHunt,stepHunt,threat}=require('./hunts.js')
 const {takeHit}=require('./salvage.js')
 for(const [id,spec] of hunts.entries()){
  const h=newHunt(id),b=sortie(),pilot=fresh(),phases=new Set()
  pulseHunt(h,b);assert.equal(h.hp,h.max)
  startHunt(h)
  let result
  for(let i=0;i<1200&&!result;i++){
   phases.add(h.phase)
   pulseHunt(h,b)
   const hp=h.hp
   pulseHunt(h,b);assert.equal(h.hp,hp)
   result=stepHunt(h,b,pilot,.05,Math.sin(i/15),Math.cos(i/15),takeHit,()=>{})
  }
  assert.equal(result,'win',spec.name)
  assert.equal(phases.size,3)
  for(const move of spec.moves){
   const q={...newHunt(id),move,mode:'warn',left:.01}
   const center={x:0,y:0},edge={x:9,y:5}
   assert.notEqual(threat(q,center),threat(q,edge))
   const ship=threat(q,center)?center:edge
   const bank=sortie()
   stepHunt(q,bank,ship,.05,0,0,takeHit,()=>{})
   assert(bank.shield<40)
  }
  const loss=newHunt(id),ship=fresh(),damaged=sortie()
  startHunt(loss)
  for(let i=0;i<2400&&damaged.hp;i++)stepHunt(loss,damaged,ship,.05,0,0,takeHit,()=>{})
  assert.equal(damaged.hp,0)
 }
 console.log('Five boss victories, phase changes, hazard zones, cooldowns and losses passed')
}
{
 const {wallet,offers,exchanges,purchase}=require('./economy.js')
 const w=wallet(),b=sortie(),s=fresh()
 assert.equal(Object.keys(exchanges).length,7)
 for(const key of Object.keys(exchanges)){
  const stock=offers(key,w,b,s)
  assert.equal(stock.length,11)
  for(let i=0;i<8;i+=2){
   assert(stock[i].cost+stock[i+1].cost>0)
   const before=w.credits
   assert.equal(purchase(key,w,b,s,i+1),'NONE ABOARD')
   assert.equal(purchase(key,w,b,s,i),'TRADE COMPLETE')
   assert.equal(purchase(key,w,b,s,i+1),'TRADE COMPLETE')
   assert.equal(w.credits,before-2)
   w.credits=60
  }
 }
 for(let i=0;i<8;i++)purchase('Earth',w,b,s,0)
 assert.equal(purchase('Earth',w,b,s,2),'HOLD FULL')
 assert.equal(w.credits,20)
 const saved=JSON.parse(JSON.stringify(w))
 for(let i=0;i<8;i++)purchase('Saturn orbit',saved,b,s,1)
 assert.equal(saved.credits,148)
 assert.equal(saved.hold[0],0)
 b.hp=18;b.wing=false;s.cap=55;b.shield=0
 for(const i of [8,9,10])purchase('Titan',saved,b,s,i)
 assert.deepEqual([saved.credits,b.hp,b.wing,s.cap,b.shield],[106,100,true,65,40])
 assert.equal(purchase('Titan',saved,b,s,8),'HULL INTACT')
 saved.credits=0
 assert.equal(purchase('Titan',saved,b,s,2),'NEED MORE CREDITS')
 assert.equal(saved.hold[1],0)
 console.log('Seven exchanges, cargo limits, price spreads, Earth to Saturn delivery, services and insufficient funds passed')
}
{
 const {teamState,cleanPose,jobAt,workStation,deckAllowed}=require('./crew.js')
 const r=teamState(),b=sortie()
 assert.deepEqual(r.deck,{})
 assert.equal(cleanPose({x:NaN,z:1,yaw:1}),null)
 assert.deepEqual(cleanPose({x:8,z:-2,yaw:0,low:true}),{x:4.4,z:-.28,yaw:0,low:true})
 assert(!deckAllowed({trip:{}}))
 assert(!deckAllowed({sequence:{}}))
 assert(deckAllowed({anchor:3}))
 const mine=jobAt({x:-3.3,z:5}),store=jobAt({x:3.3,z:5})
 assert.equal(jobAt({x:0,z:0}),-1)
 assert(workStation(mine,3,b,'Gunner'))
 assert(!workStation(mine,3,b,'Captain'))
 assert.equal(b.ore,1)
 assert(!workStation(store,3,b,'Pilot'))
 b.hp=36;b.wing=false
 assert(workStation(store,3,b,'Captain'))
 assert.equal(b.ore,0);assert.equal(b.hp,56);assert(b.wing)
 b.docked=true
 assert(!workStation(2,3,b,'Gunner'))
 assert(workStation(2,3,b,'Pilot'))
 console.log('Shared stations, deck bounds, phase restrictions and pilot hatch passed')
}
{
 const {newMeter,acceptInput,acceptFrame,sampleState}=require('./network.js')
 const m=newMeter()
 assert(acceptInput(m,'Gunner',7))
 assert(!acceptInput(m,'Gunner',7))
 assert(!acceptInput(m,'Gunner',6))
 assert(acceptInput(m,'Captain',7))
 assert(!acceptInput(m,'Captain',Infinity))
 const from=fresh(),bank=sortie()
 from.nav={pos:[1,2,3],yaw:.2,pitch:1,anchor:3,scans:[4],wallet:{credits:70},trophies:[2],
  trip:{id:3,people:{Pilot:{x:1,z:2}},port:{lock:.2}},belt:{hunt:{id:1,hp:21,phase:2}}}
 function frame(frame){return JSON.parse(JSON.stringify({frame,s:from,battle:bank,check:sampleState(from,bank)}))}
 assert(acceptFrame(m,frame(1),10))
 assert(acceptFrame(m,frame(4),1100))
 assert.equal(m.skips,2)
 assert(!acceptFrame(m,frame(2),1220))
 assert(!acceptFrame(m,frame(4),1240))
 const bad=frame(5);bad.battle.ore++
 assert(!acceptFrame(m,bad,1280))
 assert.equal(m.bad,1)
 assert(acceptFrame(m,frame(6),1420))
 const expected=frame(7)
 for(const alter of [v=>v.s.nav.pos[0]++,v=>v.s.nav.yaw++,v=>v.s.nav.trip.people.Pilot.z++,v=>v.battle.power++,
  v=>v.battle.hp--,v=>v.s.nav.wallet.credits++,v=>v.s.nav.scans.push(3),v=>v.s.nav.trip.port.lock++,
  v=>v.s.nav.belt.hunt.phase++,v=>v.s.nav.trophies.push(1)]){
   const changed=frame(7);alter(changed);assert.notEqual(sampleState(changed.s,changed.battle),expected.check)
 }
 let accepted=0
 const slow=newMeter()
 for(let i=1;i<=100;i++){
  if(i%5===0)continue
  if(acceptFrame(slow,frame(i),i*220))accepted++
 }
 assert(acceptFrame(slow,frame(101),22220))
 assert.equal(accepted,80);assert.equal(slow.skips,20)
 console.log('Input replay, stale frames, mismatch recovery, 20% simulated loss and 220 ms pacing passed')
}

// Flight update 01. A direct approach must resolve the body actually struck.
{
 const {lossPoint,localBody,safeEntrySpeed}=require('./navigation.js')
 for(const id of [1,2]){
  for(const hz of [15,72,90]){
   for(const [warp,boost,crash] of [[false,0,false],[true,0,true],[false,3,true]]){
    const n=newNav(),center=ephemeris(0)[id]
    Object.assign(n,{pos:[center[0],center[1],center[2]+atlas[id].radius+20],anchor:-1,drive:true,boost})
    assert.equal(localBody(n),id)
    for(let i=0;i<hz&&!n.contact;i++)navTick(n,1/hz,0,0,warp,0,()=>assert.fail('Unexpected Guide arrival'))
    assert.equal(n.contact?.id,id)
    assert.equal(n.contact.crash,crash)
    assert.equal(n.contact.speed>safeEntrySpeed,crash)
    assert(!n.drive&&!n.boost)
    assert(length3(minus(n.pos,ephemeris(n.t)[id]))>=atlas[id].radius)
   }
  }
 }
 const n=newNav(),x=n.pos[0]
 navTick(n,.05,0,0,false,0,()=>{},1,0)
 assert(n.pos[0]>x+1 && n.yaw===0)
 const at=n.pos.slice()
 navTick(n,.05,1,0,false,0,()=>{})
 assert(n.yaw<0 && n.target===4)
 assert.deepEqual(at,n.pos)
 const trip=expedition(1,'Mercury',false),walker=trip.people.Pilot
 trip.phase='outside';trip.hatch=1;walker.z=-5
 moveExplorer(trip,walker,.05,{strafe:1})
 assert(walker.x>0&&walker.yaw===0)
 moveExplorer(trip,walker,.05,{turn:-1})
 assert(walker.yaw<0)
 const a=lossPoint('eject',.63999),b=lossPoint('eject',.64),c=lossPoint('eject',.64001)
 assert(Math.hypot(...lossPoint('eject',1))>3000)
 assert(Math.hypot(...lossPoint('stretch',1))<2)
 for(const i of [0,1])assert(Math.abs((b[i]-a[i])-(c[i]-b[i]))<.00001)
 console.log('Mercury and Venus cruise, warp and overdrive, split sticks and continuous Vesper release passed')
}

{
 const {armLaunch,backDown,liftStep,clearance}=require('./expedition')
 const landable=atlas.map((_,id)=>id).filter(id=>id>0&&![nearGate,farGate,abyss].includes(id))
 assert.equal(landable.length,37)
 for(const id of landable){
  const {name,radius}=atlas[id]
  for(const hz of [15,60,90,120]){
   const dt=1/hz
   for(const warp of [true,false]){
    const n=newNav(),center=ephemeris(0)[id]
    Object.assign(n,{anchor:-1,far:id>=abyss,yaw:Math.PI,pos:[center[0],center[1],center[2]+radius+20]})
    for(let k=0;k<hz&&!n.contact;k++)navTick(n,dt,0,0,warp,0,()=>{},0,-1)
    assert.equal(n.contact?.id,id,name)
    assert(n.contact.tailFirst)
    assert.equal(n.contact.crash,warp)
   }
   const t=expedition(id,name,false)
   Object.assign(t,{retro:true,offset:0,sink:0})
   for(let k=0;k<hz;k++)backDown(t,dt,-1)
   for(let k=0;k<hz*2;k++)backDown(t,dt,0)
   assert(t.alt>0&&t.alt<32&&t.sink<.01)
   for(let k=0;k<hz*10&&t.alt>0;k++)backDown(t,dt,-1)
   assert.equal(t.phase,'outside')
   t.people.Pilot.sample=true
   armLaunch(t)
   for(let k=0;k<hz*5;k++)assert(!liftStep(t,dt,0))
   assert(t.alt===0&&t.people.Pilot.sample)
   for(let k=0;k<Math.ceil(hz*.42);k++)liftStep(t,dt,1)
   assert(t.alt>0&&t.climb>0)
   for(let k=0;k<hz*20&&t.alt>0;k++)assert(!liftStep(t,dt,0))
   assert.equal(t.alt,0)
   let clear=false
   for(let k=0;k<hz*9&&!clear;k++)clear=liftStep(t,dt,1)
   assert(clear&&t.alt===clearance&&t.climb>0,name)
  }
 }
 console.log('37 sites at 15, 60, 90 and 120 Hz passed reverse entry, warp impact, hover, touchdown, cut-off, recovery and liftoff')
}

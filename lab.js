const missions=itinerary(atlas)
const outerMissions=[ocean,ice,haven,lava,forest,desert]
function program(n){return n.far?outerMissions:missions}
let labOpen=false,labMessage='',labStick=false
function campaignStart(){
 const n=initNav()
 n.research=startResearch()
 n.trip=expedition(home,'Earth',false)
 n.trip.phase='outside';n.trip.alt=0
 return n
}
function canLand(n){
 return !n.research||n.anchor===home||n.research.kits.includes(n.anchor)
}
function labAvailable(){
 const n=s.nav
 return !!n?.research&&!n.tidal&&!n.sequence&&!n.trip?.shop&&!n.trip?.port&&!n.trip?.wreck&&!n.belt&&!n.dead&&!n.hot&&!walking&&(!n.trip||n.trip.phase==='outside')&&!n.drive&&!n.boost
}
function labControl(op){
 if(paused||!labAvailable())return
 if(op==='toggle'){
  labOpen=!labOpen;labMessage='';keys.clear();lastUI=''
  return
 }
 if(!labOpen||link)return
 labMessage=labAction(s.nav,battle,program(s.nav),op)
 if(op==='confirm'){signal(labMessage,labMessage==='NEED 1 ORE'||labMessage==='ALIGN SIGNAL FIRST'?165:630);save()}
}
function labButtons(){
 if(!labAvailable()||paused)labOpen=false
 $('lab').hidden=!labAvailable()
 $('lab').textContent=labOpen?'Close lab':'Lab'
 for(const id of ['left','right','confirm'])$(id).hidden=!labOpen||!!link
 if(!labOpen)return
 for(const b of $('bar').children)if(!['left','right','confirm','lab','pause'].includes(b.id))b.hidden=true
 const goal=objective(s.nav,program(s.nav))
 $('confirm').textContent=goal.step==='study'?'Record':goal.step==='craft'?'Craft':'Set target'
 $('left').hidden=$('right').hidden=!!link||goal.step!=='study'
 $('help').textContent='A / D Tune    ·    Enter Confirm    ·    H Close lab'
}
for(const id of ['left','right','confirm','lab'])$(id).onclick=()=>labControl(id==='lab'?'toggle':id)
function labHUD(line){
 const n=s.nav,missions=program(n),r=n.research,goal=objective(n,missions),name=atlas[goal.id]?.name||'All worlds'
 const count=missions.filter(i=>n.samples?.includes(i)).length
 line('RESEARCH   '+count+'/'+missions.length+'      ORE '+battle.ore,24,41,'#7ceadd',31)
 line(name.toUpperCase()+'   /   '+(goal.step==='complete'?'COMPLETE':gearFor(name)),24,90,'#f8f8ff',31)
 if(goal.step==='study'){
  for(let k=0;k<9;k++){
   ctx.fillStyle=goal.band===k?'#ffbd52':'#304362'
   ctx.fillRect(32+k*107,116,91,34)
   if(r.dial===k){ctx.fillStyle='#68eeff';ctx.fillRect(32+k*107,154,91,12)}
  }
  line('Align cyan with amber   •   Reading '+(r.readings+1)+'/2',24,209,'#ffcc75',30)
 }else if(goal.step==='craft'){
  line('Blueprint ready   /   Cost 1 ore',24,150,'#ffcc75')
  line(battle.ore?'Craft to equip and set destination':'Collect the beacon or scan from orbit',24,207,'#b8f0f0',32)
 }else if(goal.step==='collect'){
  line('Equipped   •   Land at '+name,24,154,'#ffcc75')
  line('Reach the amber surface beacon.',24,210)
 }else line('All '+missions.length+' expeditions complete',24,173,'#ffcc75')
 line(link?'Shared research   •   Pilot operates lab':labMessage||(session?'Stick Tune   A Confirm   Y Close':'A / D Tune   Enter Confirm   H Close'),24,267,'#8ae8ee',27)
 tex.needsUpdate=true
}

// Crouch is a latch on foot. Physical headset movement remains independent.
let deckLow=false,headDrop=0
function stanceAvailable(){
 const t=s.nav?.trip
 return !paused&&!labOpen&&(walking||!!(t&&t.phase==='outside'&&!t.eva&&!t.people[role].ride))
}
function changeStance(){
 if(!stanceAvailable())return
 if(walking)deckLow=!deckLow
 else pending.low=true
}
$('stance').onclick=changeStance
function stanceUI(dt){
 const t=s.nav?.trip
 if(!walking)deckLow=false
 const allowed=stanceAvailable()
 const low=allowed&&(walking?deckLow:t.people[role].low)
 $('stance').hidden=!allowed
 $('stance').textContent=low?'Stand':'Crouch'
 if(!allowed){headDrop=0;if(walking)rig.position.y=1.6;return}
 headDrop+=((low?.47:0)-headDrop)*Math.min(1,dt*12)
 rig.position.y=walking?1.6-headDrop:rig.position.y-headDrop
}
function bendSuit(a,amount){
 const parts=a.userData.bend
 if(!parts)return
 for(const part of parts){
  const {o,y,z,kind}=part
  o.position.y=y-amount*(kind==='upper'?.47:kind==='thigh'?.29:kind==='knee'?.116:.045)
  o.position.z=z+amount*(kind==='upper'?-.12:kind==='thigh'?.054:kind==='knee'?.24:.11)
  if(kind!=='upper')o.rotation.x=amount*(kind==='thigh'?-1.22:kind==='shin'?.68:0)
 }
}
function rigSuit(a){
 a.userData.bend=a.children.filter(o=>o.position.y>.19).map(o=>{
  const {y,z}=o.position
  return {o,y,z,kind:y>.8?'upper':y>.5?'thigh':y>.35?'knee':'shin'}
 })
}
rigSuit(body)
for(const actor of fieldActors)rigSuit(actor.mate)
function poseCrew(dt){
 const people=s.nav?.trip?.people
 for(const actor of fieldActors){
  const p=people?.[actor.seat]
  const goal=p?.low&&!p.ride?1:0
  actor.bend=(actor.bend||0)+(goal-(actor.bend||0))*Math.min(1,dt*11)
  bendSuit(actor.mate,actor.bend)
 }
 // Keep the first-person suit's boots planted as the camera lowers.
 body.position.y=-1.6+headDrop
 bendSuit(body,headDrop/.47)
}

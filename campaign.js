// Campaign progress belongs to the crew's shared navigation state.
function itinerary(bodies){
 const first=['Moon','Venus','Mercury','Mars','Jupiter','Europa','Io','Saturn','Titan','Enceladus','Uranus','Neptune','Triton','Pluto']
 const rest=bodies.slice(0,32).map(b=>b.name).filter(name=>!['Earth','Sun',...first].includes(name))
 return first.concat(rest).map(name=>bodies.findIndex(b=>b.name===name))
}
function startResearch(){
 return {blueprints:[],kits:[],dial:0,readings:0}
}
function objective(n,list){
 const id=list.find(i=>!n.samples?.includes(i))
 if(id===undefined)return {step:'complete'}
 const r=n.research
 const step=r.kits.includes(id)?'collect':r.blueprints.includes(id)?'craft':'study'
 return {id,step,band:(id*3+r.readings*5+2)%9}
}
function labAction(n,cargo,list,action){
 const r=n.research,goal=objective(n,list),id=goal.id
 if(goal.step==='complete')return 'SURVEY COMPLETE'
 if(action==='left'||action==='right'){
  r.dial=(r.dial+(action==='left'?8:1))%9
  return ''
 }
 if(action!=='confirm')return ''
 if(goal.step==='study'){
  if(r.dial!==goal.band)return 'ALIGN SIGNAL FIRST'
  if(++r.readings<2)return 'SIGNAL 1 STORED'
  r.readings=0;r.blueprints.push(id)
  return 'BLUEPRINT READY'
 }
 if(goal.step==='craft'){
  if(cargo.ore<1)return 'NEED 1 ORE'
  cargo.ore--;r.kits.push(id);n.target=id
  return 'KIT EQUIPPED'
 }
 n.target=id
 return 'DESTINATION SET'
}
function gearFor(name){
 const kit={Pelagos:'Tide stabilizer',Rimefall:'Thermal boots',Hearth:'Habitat kit',Inferna:'Magma shroud',Lumora:'Glow visor',Oblivion:'Sand seals',Moon:'Lunar dust seals',Venus:'Pressure shell',Mercury:'Thermal radiator',Mars:'Dust filters',Jupiter:'Storm shield',Europa:'Ice anchors',Io:'Volcanic shell',Saturn:'Cloud stabilizer',Titan:'Insulated helmet',Enceladus:'Plume filters',Uranus:'Wind stabilizer',Neptune:'Cyclone shell',Triton:'Frost seals',Pluto:'Cryogenic liner'}
 return kit[name]||name+' terrain kit'
}
if(typeof module!=='undefined')module.exports={itinerary,startResearch,objective,labAction,gearFor}

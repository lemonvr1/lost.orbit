// Only the host writes team state. The transport supplies the authenticated seat
// within the current room, never a role selected inside a command.
const calls=['Ready','Regroup here','Need repairs','Shields please','All clear','Return to ship']
const crewColors=['#64eadc','#ffc569','#c5a4ff']
function teamState(){
 return {ready:{},deck:{},log:[],seq:0}
}
function deckAllowed(n){
 return !(n?.sequence||n?.trip||n?.dead||n?.belt)
}
function cleanPose(p){
 if(!p||![p.x,p.z,p.yaw].every(Number.isFinite))return null
 return {x:Math.max(-4.4,Math.min(4.4,p.x)),z:Math.max(-.28,Math.min(12.4,p.z)),yaw:p.yaw%(Math.PI*2),low:!!p.low}
}
function jobAt(p){
 if(!p)return -1
 return [[-4.1,5],[4.1,5],[0,12.8]].findIndex(([x,z])=>Math.hypot(p.x-x,p.z-z)<1.48)
}
function workStation(i,leg,b,seat){
 if(i===0&&leg>=0&&!b.mined.includes(leg)&&b.hp>0){
  b.mined.push(leg);b.ore++;return 'Ore stored +1'
 }
 if(i===1&&b.ore&&b.hp>0&&(b.hp<100||b.shield<40||!b.wing)){
  b.ore--;b.hp=Math.min(100,b.hp+20);b.shield=40
  if(b.hp>=50)b.wing=true
  return 'Ship repaired'
 }
 if(i===2&&seat==='Pilot'&&b.docked){
  b.airlock=!b.airlock;return b.airlock?'Hatch open':'Hatch closed'
 }
 return ''
}
if(typeof module!=='undefined')module.exports={teamState,deckAllowed,cleanPose,jobAt,workStation}

// Ordered snapshots are complete. The next valid one replaces a missing frame.
function newMeter(){
 return {out:0,input:0,last:0,seen:{},skips:0,duplicates:0,bad:0,rate:0,start:0,frames:0,peers:{},errors:[],sent:{}}
}
let meter=newMeter()
function tally(m,time){
 if(!m.start)m.start=time
 m.frames++
 if(time-m.start>=1000){m.rate=Math.round(m.frames*1000/(time-m.start));m.frames=0;m.start=time}
}
function acceptInput(m,seat,id){
 if(!Number.isSafeInteger(id)||id<=0||id<=(m.seen[seat]||0)){m.duplicates++;return false}
 m.seen[seat]=id;return true
}
function sampleState(s,b){
 const n=s.nav,t=n?.trip,h=n?.belt?.hunt
 return JSON.stringify([s.x,s.y,s.energy,s.cap,s.lap,n?.anchor,n?.target,n?.pos,n?.yaw,n?.pitch,n?.drive,n?.far,n?.dead,
  n?.sequence?.kind,t?.id,t?.phase,t?.alt,t?.climb,t?.throttle,t?.retro,t?.port?.lock,t?.wreck?.step,t?.hatch,t?.people,s.teamOps?.deck,
  b.hp,b.shield,b.wing,b.ore,b.power,b.kills,b.docked,n?.wallet,n?.scans,n?.samples,n?.trophies,h?.id,h?.phase,h?.hp])
}
function acceptFrame(m,data,time){
 if(!Number.isSafeInteger(data.frame)||data.frame<=m.last){m.duplicates++;return false}
 if(m.last)m.skips+=data.frame-m.last-1
 m.last=data.frame;tally(m,time)
 if(data.check&&sampleState(data.s,data.battle)!==data.check){
  m.bad++;m.errors.unshift(data.frame);m.errors.length=Math.min(6,m.errors.length)
  console.warn('Crew state mismatch, awaiting full refresh',data.frame)
  return false
 }
 return true
}
function guestSend(value){
 if(!link)return
 const packet={type:'input',id:++meter.input,value}
 if(link instanceof WebSocket){if(link.readyState===1)link.send(JSON.stringify(packet))}
 else if(link.open)link.send(packet)
}
function receiveInput(seat,packet){
 if(!crewRole(seat)||packet?.type!=='input'||!acceptInput(meter,seat,packet.id))return
 const cmd=packet.value
 if(cmd?.type==='ack'){
  const sent=meter.sent[cmd.frame]
  if(sent&&Number.isSafeInteger(cmd.frame)&&[cmd.rate,cmd.bad,cmd.skips].every(Number.isFinite))
   meter.peers[seat]={ms:Math.round(performance.now()-sent),rate:cmd.rate,bad:cmd.bad,skips:cmd.skips,frame:cmd.frame}
  return
 }
 if(cmd?.type==='crew')return crewCommand(seat,cmd)
 if(paused||walking||s.teamOps.deck[seat])return
 if(cmd?.type==='field')return receiveField(seat,cmd)
 if((seat==='Gunner'&&cmd==='pulse')||(seat==='Captain'&&cmd==='power'))operate(cmd,seat)
}
function crewRole(seat){return !link&&roles.slice(1).includes(seat)&&roster().includes(seat)}
function snapshot(){
 const frame=++meter.out,time=performance.now()
 tally(meter,time)
 const data={frame,s,battle,fast,notice,timer,hold:paused||walking,team:roster()}
 if(frame%15===1){
  data.check=sampleState(s,battle)
  meter.sent[frame]=time;delete meter.sent[frame-150]
 }
 return data
}
function applyFrame(data){
 const ok=acceptFrame(meter,data,performance.now())
 if(data.check)guestSend({type:'ack',frame:data.frame,rate:meter.rate,bad:meter.bad,skips:meter.skips})
 if(!ok)return false
 ;({s,battle,fast,notice,timer}=data)
 remoteTeam=data.team;remoteHold=data.hold;fieldUI()
 return true
}
if(typeof module!=='undefined')module.exports={newMeter,acceptInput,acceptFrame,sampleState}

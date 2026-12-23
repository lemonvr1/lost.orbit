// Approximate downward acceleration in game meters per second squared.
// The four artificial cloud stations use their own deck gravity.
const gravityTable={Pelagos:10.6,Rimefall:5.2,Hearth:9.3,Inferna:12,Lumora:6.4,Oblivion:4.7,Earth:9.81,Moon:1.62,Mercury:3.7,Venus:8.87,Mars:3.71,Pluto:.62,Phobos:.006,Deimos:.003,Io:1.8,Europa:1.315,Ganymede:1.43,Callisto:1.24,Mimas:.064,Enceladus:.113,Tethys:.145,Dione:.232,Rhea:.264,Titan:1.35,Iapetus:.223,Miranda:.079,Ariel:.269,Umbriel:.2,Titania:.379,Oberon:.347,Triton:.779,Proteus:.07,Charon:.288}
const onPlatform=name=>['Jupiter','Saturn','Uranus','Neptune'].includes(name)
function heightAt(trip,x,z){
 if(trip.wreck||trip.eva||trip.station)return 0
 const k=trip.id*.93
 const r=Math.hypot(x,z)
 const roll=Math.sin(x*.15+k)*Math.sin(z*.16-k)+.5*Math.cos(.23*z+.085*x+k)+.22*Math.sin(.39*x+.2*z)
 if(trip.name==='Pelagos')return 0
 if(trip.name==='Oblivion'&&r<=8)return 0
 if(trip.name==='Oblivion')return Math.max(0,Math.min(1,(r-8)/15))*(Math.sin(z*.32+Math.sin(x*.13))+.46*Math.sin(z*.47+x*.18))
 if(trip.name==='Titan'&&r>10){
  const dune=.54*Math.sin(z*.31+x*.055+Math.cos(x*.08))+.17*Math.cos(z*.61+x*.15)
  return dune*Math.min(1,(r-10)/10)+Math.max(0,r-57)*.26
 }
 return Math.max(0,Math.min(1,(r-9)/14))*roll*1.8+Math.max(0,r-62)*(.19+.11*Math.sin(x*.09+z*.16))
}
function explorer(i){
 return {x:[0,-1,1][i],y:0,z:0,yaw:0,vx:0,vy:0,vz:0,ride:false,sample:false}
}
function expedition(id,name,eva){
 return {id,name,eva,station:!eva&&onPlatform(name),gravity:eva?0:gravityTable[name]??9.81,
   hatch:0,opening:false,alt:32,sink:2,offset:5,drift:0,phase:eva?'outside':'descent',time:0,people:{Pilot:explorer(0),Gunner:explorer(1),Captain:explorer(2)}}
}
function moveExplorer(t,p,dt,cmd){
 if(t.phase!=='outside')return
 const {turn=0,forward=0,vertical=0}=cmd
 p.yaw+=turn*dt*(p.ride?1.36:1.94)
 const inside=p.z>-2&&Math.abs(p.x)<2.3
 if(cmd.low&&!p.ride&&!t.eva)p.low=!p.low
 if(cmd.jump||cmd.rover||p.ride||t.eva)p.low=false
 const speed=p.ride?10:t.eva?3:p.low?1.45:cmd.sprint?6.8:3.4
 p.running=!!(cmd.sprint&&forward&&!p.low&&!t.eva&&!p.ride)
 const strafe=cmd.strafe||0,scale=speed/Math.max(1,Math.hypot(forward,strafe))
 const desired=forward*scale,lateral=strafe*scale
 const gain=Math.min(1,dt*(t.eva?1.9:p.ride?3:14))
 p.vx+=(-Math.sin(p.yaw)*desired+Math.cos(p.yaw)*lateral-p.vx)*gain
 p.vz+=(-Math.cos(p.yaw)*desired-Math.sin(p.yaw)*lateral-p.vz)*gain
 if(t.eva){
  p.vy+=(vertical*3-p.vy)*gain
  p.y=Math.max(-7,Math.min(9,p.y+p.vy*dt))
 }else{
  const floor=heightAt(t,p.x,p.z)
  if(cmd.jump&&!inside&&!p.ride&&p.y<=floor+.002){
   // Limit hang time on the smallest moons using a suit assist.
   p.vy=Math.min(3.9,Math.max(.9,t.gravity*2.6));p.airtime=0
  }
  p.airtime=(p.airtime||0)+dt
  p.vy-=(p.airtime>4?Math.max(3,t.gravity):t.gravity)*dt
  p.y+=p.vy*dt
  if(cmd.rover&&!inside&&p.y<=floor+.02)p.ride=!p.ride
 }
 const bound=t.eva?28:t.station?33:59
 p.x+=p.vx*dt;p.z+=p.vz*dt
 const r=Math.hypot(p.x,p.z)
 if(r>bound){p.x*=bound/r;p.z*=bound/r}
 if(inside){
  p.x=Math.max(-2,Math.min(2,p.x));p.z=Math.min(1.8,p.z)
  if(t.hatch<.96&&p.z< -1.36)p.z=-1.36
  if(t.eva)p.y=Math.min(.52,Math.max(-.2,p.y))
 }else if(p.z> -2&&p.z<2.5&&Math.abs(p.x)<2.5){
  if(p.ride||p.y>.53||p.y<-.3||Math.abs(p.x)>2||t.hatch<.96)p.z=-2.01
 }else if(!t.wreck&&!t.port&&Math.abs(p.x)<4.9&&p.z>2.4&&p.z<21&&p.y<6.2&&(!t.eva||p.y>-.6)){
  const side=4.9-Math.abs(p.x),front=p.z-2.4,rear=21-p.z
  if(side<Math.min(front,rear)){p.x=Math.sign(p.x)*4.9;p.vx=0}
  else{p.z=front<rear?2.4:21;p.vz=0}
 }
 if(!t.eva){
  const floor=heightAt(t,p.x,p.z)
  if(p.ride||p.y<=floor){p.y=floor;p.vy=0}
 }
 if(Math.hypot(p.x,p.z+17,t.eva?p.y-3:0)<2.8)p.sample=true
}
if(typeof module!=='undefined')module.exports={expedition,moveExplorer,gravityTable,heightAt}

// A game descent controller. The pilot steers toward the pad and regulates sink rate.
function landingStep(t,dt,x,y){
 t.alt??=32;t.offset??=5;t.drift??=0;t.sink??=2
 t.drift+=(3.5*x-t.drift)*Math.min(1,4*dt)
 t.offset=Math.max(-12,Math.min(12,t.offset+t.drift*dt))
 const nominal=4+Math.min(2,t.gravity*.24)
 const desired=y>=0?nominal+(1.5-nominal)*y:nominal-3*y
 t.sink+=(desired-t.sink)*Math.min(1,dt*2.3)
 t.alt=Math.max(0,t.alt-dt*t.sink)
 if(t.alt>0)return
 t.time=0
 t.failure=Math.abs(t.offset)>2.5?'MISSED PAD':Math.abs(t.drift)>1.8?'SIDE DRIFT':t.sink>2.8?'HARD IMPACT':''
 t.phase=t.failure?'crash':'outside'
}
if(typeof module!=='undefined')module.exports.landingStep=landingStep

// Local flight uses game meters. A tail-first approach engages the pad's
// lateral lock. Reverse commands a sink rate, with a flare near the ground.
const clearance=72
function backDown(t,dt,input){
 const pull=Math.max(0,Math.min(1,-input))
 const limit=Math.min(7,1.65+t.alt*.46)
 t.sink+=(limit*pull-t.sink)*(1-Math.exp(-dt*(input>0?10:5)))
 t.alt=Math.max(0,t.alt-t.sink*dt)
 if(t.alt<.015&&pull>0)t.alt=0
 if(t.alt===0){
  t.phase='outside';t.time=0;t.sink=0
 }
}
function armLaunch(t){
 Object.assign(t,{phase:'ascent',time:0,alt:0,climb:0,throttle:0,offset:0,drift:0,sink:0,hatch:0,opening:false})
 for(const [i,p] of Object.values(t.people).entries()){
  Object.assign(p,explorer(i),{running:false,low:false,sample:p.sample})
 }
}
function liftStep(t,dt,input){
 // Older saves can contain a timed launch. Resume those safely on the pad.
 if(!Number.isFinite(t.climb))armLaunch(t)
 const throttle=Math.max(0,Math.min(1,input))
 const gravity=Math.max(1.4,t.gravity)
 t.throttle+=(throttle-t.throttle)*(1-Math.exp(-dt*5))
 if(t.throttle<.001)t.throttle=0
 // The pad's retrorockets arrest a falling ship before it hits the deck.
 const brake=Math.sqrt(2*7*Math.max(0,t.alt))+1.2
 t.climb=Math.max(-brake,Math.min(21,t.climb+dt*(18*t.throttle-gravity)))
 t.alt=Math.max(0,Math.min(clearance,t.alt+t.climb*dt))
 if(!t.alt)t.climb=0
 return t.alt===clearance
}
if(typeof module!=='undefined')Object.assign(module.exports,{backDown,armLaunch,liftStep,clearance})

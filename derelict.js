// Shared mission state. Only the pilot advances the clock and awards recovery.
const wrecks=[
 {name:'Wayfarer',tint:0x51f1e3,rooms:['Freight','Grow bay','Bridge'],logs:[
 'We picked up a signal inside the ice.',
 'The cargo started repeating our names.',
 'The first reply came from Titan.']},
 {name:'Blue Finch',tint:0x87b7ff,rooms:['Reactor','Infirmary','Flight deck'],logs:[
 'No one remembers launching the probe.',
 'The stowaway follows footsteps.',
 'Our missing probe is orbiting Saturn.']},
 {name:'Daybreak',tint:0xffb469,rooms:['Battery','Array','Observatory'],logs:[
 'The stars behind Saturn are bending.',
 'We heard our own ship arrive tomorrow.',
 'The signal leads through a seam in space.']}
]
function mission(number){
 return {number,step:0,port:3,lock:0,clock:0,catches:0,alert:0,logTime:0,creature:{x:0,z:-26,chasing:false}}
}
function dockStep(t,dt,dx){
 const w=t.port||t.wreck
 w.port=Math.max(-5,Math.min(5,w.port+dx*dt*3.5))
 w.lock=Math.abs(w.port)<.65?w.lock+dt:0
 if(w.lock>=1){t.phase='outside';t.time=0}
}
function updateBoarder(t,p){
 const w=t.wreck
 p.x=Math.max(-2.45,Math.min(2.45,p.x))
 p.z=Math.max(w.step===0?-10:w.step===1?-19:-30,Math.min(p.z,1.6))
 p.sample=false
 if(p.z>-2)p.x=Math.max(-2,Math.min(2,p.x))
}
function readTerminal(t,p){
 const w=t.wreck
 if(w.step>=3||t.hatch<1||Math.abs(p.z+7+9*w.step)>2.2)return false
 w.step++;w.logTime=5
 return true
}
function stalk(t,crew,dt){
 const w=t.wreck,m=w.creature
 w.logTime=Math.max(0,w.logTime-dt)
 w.alert=Math.max(0,w.alert-dt)
 if(!w.step)return
 w.clock+=dt
 let prey=null,best=9+w.number
 for(const p of crew){
  if(p.low||p.z>-5)continue
  const d=Math.hypot(p.x-m.x,p.z-m.z)
  if(d<best){prey=p;best=d}
 }
 m.chasing=!!prey
 const tx=prey?prey.x:Math.sin(w.clock*.9)*1.8
 const tz=prey?prey.z:-21+Math.cos(w.clock*.42)*6
 const speed=prey?3.7+w.number*.45:2.2
 const a=Math.min(1,speed*dt/Math.max(.01,Math.hypot(tx-m.x,tz-m.z)))
 m.x+=(tx-m.x)*a;m.z+=(tz-m.z)*a
 if(prey&&best<1.15){
  Object.assign(prey,{x:0,y:0,z:0,vx:0,vy:0,vz:0,yaw:0})
  w.alert=2.5;w.catches++;m.z=-26;m.chasing=false
 }
}
function recover(n,b,t){
 const w=t.wreck
 if(w.step<3)return false
 n.records??=[]
 if(n.records.includes(w.number))return false
 n.records.push(w.number);b.ore+=4
 return true
}
if(typeof module!=='undefined')module.exports={wrecks,mission,dockStep,updateBoarder,readTerminal,stalk,recover}

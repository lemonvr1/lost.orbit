// Only the pilot's browser advances the shared simulation.
const powers=['Balanced','Engines','Shields','Pulse']
function sortie(){
 return {clock:0,hp:100,shield:40,power:0,warp:false,fire:0,beam:0,kills:0,
  bolts:[],foe:null,spawn:2,flash:0,docked:false,wing:true,ore:0,mined:[],airlock:false}
}
function speedOf(b){return b.warp?55:b.power===1?36:b.wing?25:18}
function pulse(b,notify){
 if(!b.foe||b.fire>0||b.hp<=0)return
 b.fire=b.power===3?.35:.65
 b.beam=.18
 b.foe.hp-=1
 b.foe.dodge=-Math.sign(b.foe.x||1)
 if(b.foe.hp<=0){
  b.foe=null;b.kills++;b.spawn=b.clock+4;notify('RAIDER CLEARED',710)
 }
}
function stepEncounter(b,s,dt,notify){
 b.clock+=dt
 for(const k of ['flash','fire','beam'])b[k]=Math.max(0,b[k]-dt)
 b.shield=Math.min(40,b.shield+dt*(b.power===2?4:.75))
 if(!b.foe&&b.clock>=b.spawn&&s.distance<1250){
  b.foe={x:18,y:5,z:-54,hp:5,age:0,phase:'Approach',next:2,dodge:0}
 }
 const f=b.foe
 if(f){
  f.age+=dt
  const t=f.age,charging=t>=f.next-.95
  f.phase=t<1?'Approach':charging?'Charging':f.dodge?'Evading':'Circling'
  if(!charging){
   f.x+=(Math.sin(t*1.5)*7+f.dodge*6-f.x)*Math.min(1,dt*3)
   f.y+=(Math.cos(t*2)*3+2-f.y)*Math.min(1,dt*3)
  }
  f.z=Math.min(-19,f.z+dt*18)
  if(t>=f.next){
   b.bolts.push({x:f.x,y:f.y,z:f.z,tx:s.x,ty:s.y,t:0})
   f.next=t+Math.max(2.25,3.25-b.kills*.2);f.dodge=0
  }
 }
 for(const p of b.bolts){
  p.t+=dt*.8
  if(p.t>=1&&Math.hypot(s.x-p.tx,s.y-p.ty)<3){
   const damage=Math.max(0,19-b.shield)
   b.shield=Math.max(0,b.shield-19)
   b.hp=Math.max(0,b.hp-damage);b.flash=.55
   if(b.hp<50&&b.wing){b.wing=false;notify('WING LOST',100)}
   else notify('IMPACT',150)
  }
 }
 b.bolts=b.bolts.filter(p=>p.t<1)
}
if(typeof module!=='undefined')module.exports={sortie,stepEncounter,pulse}

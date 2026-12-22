// The pilot simulates a local flight through the debris field. Only the seed,
// progress and collected objects travel in network snapshots.
function fieldLayout(seed){
 let value=seed+11
 function random(){value=value*16807%2147483647;return value/2147483647}
 const list=[]
 for(let i=0;i<10;i++){
  const x=i===0?0:Math.round(random()*14-7),y=i===0?0:Math.round(random()*8-4)
  const d=76+i*78
  list.push({x,y,d,kind:['ore','cell','rescue','ore','patch'][i%5],radius:2.45})
  list.push({x:x>0?x-6:x+6,y:y+random()*2-1,d:d-10,kind:'rock',radius:3.5})
  list.push({x:i%2?-3:3,y:i%3-1,d:d+33,kind:'rock',radius:2.65})
 }
 return list
}
function debrisRun(seed){
 return {seed,progress:0,removed:[],loot:0,rescues:0,rocks:0,burst:null,runTime:0,cleared:false}
}
function takeHit(b,amount){
 const loss=Math.max(0,amount-b.shield)
 b.shield=Math.max(0,b.shield-amount)
 b.hp=Math.max(0,b.hp-loss);b.flash=.45
 if(b.hp<50)b.wing=false
}
function breakRock(run,b,ship,list,notify){
 const i=list.findIndex((o,k)=>o.kind==='rock'&&!run.removed.includes(k)&&o.d>=run.progress&&o.d-run.progress<=95&&Math.hypot(o.x-ship.x,o.y-ship.y)<o.radius+1)
 if(i<0||b.fire>0)return false
 run.removed.push(i);run.rocks++;b.fire=b.power===3?.35:.65
 run.burst={...list[i],age:0}
 if(run.rocks%2===0)b.ore++
 notify(run.rocks%2?'ROCK CLEARED':'MINERAL  +1 ORE',450)
 return true
}
function fieldStep(run,b,ship,list,dt,dx,dy,notify){
 const speed=b.power===1?34:25
 run.runTime+=dt
 if(run.burst&&(run.burst.age+=dt)>.65)run.burst=null
 ship.x=Math.max(-10,Math.min(10,ship.x+dx*dt*9))
 ship.y=Math.max(-6,Math.min(6,ship.y+dy*dt*8))
 const from=run.progress
 run.progress=Math.min(854,from+speed*dt)
 list.forEach((o,i)=>{
  if(run.removed.includes(i)||o.d<=from||o.d>run.progress||Math.hypot(o.x-ship.x,o.y-ship.y)>o.radius)return
  run.removed.push(i)
  if(o.kind==='rock'){takeHit(b,24);notify('ASTEROID IMPACT',110);return}
  run.loot++
  if(o.kind==='ore'){b.ore+=2;notify('SALVAGE  +2 ORE',680)}
  if(o.kind==='cell'){ship.cap=Math.min(100,ship.cap+5);ship.energy=ship.cap;notify('POWER CELL',745)}
  if(o.kind==='patch'){b.hp=Math.min(100,b.hp+30);b.shield=40;notify('REPAIR POD',570)}
  if(o.kind==='rescue'){run.rescues++;b.ore+=3;notify('POD RESCUED  +3 ORE',880)}
 })
}
if(typeof module!=='undefined')module.exports={fieldLayout,debrisRun,fieldStep,breakRock,takeHit}

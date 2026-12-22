// One leg is 240 m. Steering is lateral and vertical relative to the course.
const gates = [[0,0],[6,2],[-4,3],[-7,-2],[2,-3],[0,0]]
const fresh = () => ({x:0,y:0,distance:0,energy:100,cap:100,hits:0,cells:0,used:[],lap:1})
const cellAt = i => [gates[i][0]+(i%2? -5:5),gates[i][1],240*i+115]
function boost(s) {
  if(s.energy<25 || s.cap<=50 || s.distance>=1440) return false
  s.cap-=5
  s.energy=Math.min(s.cap,s.energy-25)
  return true
}
function advance(s,dt,dx,dy,fast,notify,speed=25){
  const clamp=(v,m)=>Math.max(-m,Math.min(m,v))
  s.x=clamp(s.x+dx*9*dt,14)
  s.y=clamp(s.y+dy*8*dt,9)
  const prev=s.distance
  s.distance=Math.min(1440,prev+dt*(fast?75:speed))
  if(!fast)s.energy=Math.min(s.cap,s.energy+dt*3)
  gates.forEach(([x,y],i)=>{
    const [a,b,z]=cellAt(i)
    if(!s.used.includes(i)&&Math.hypot(a-s.x,b-s.y,z-s.distance)<3){
      s.used.push(i)
      s.cells++
      s.cap=Math.min(100,s.cap+5)
      s.energy=Math.min(s.cap,s.energy+15)
      notify('CELL RECOVERED',800)
    }
    const line=(i+1)*240
    if(prev<line&&s.distance>=line){
      const hit=Math.hypot(x-s.x,y-s.y)<=4
      if(hit)s.hits++
      notify(hit?'GATE CLEARED':'MISSED GATE',hit?540:145)
    }
  })
}
if(typeof module!=='undefined') module.exports={fresh,advance,boost}

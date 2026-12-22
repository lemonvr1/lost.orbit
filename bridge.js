function operate(op,from='Pilot'){
 if(paused||walking||s.nav?.sequence||s.nav?.dead||s.nav?.trip)return
 if(link){
  if((link.open||link.readyState===1)&&((role==='Gunner'&&op==='pulse')||(role==='Captain'&&op==='power')))guestSend(op)
  return
 }
 if(op==='pulse'&&(from==='Gunner'||!roster().includes('Gunner' ))){
  if(s.nav?.belt)beltPulse()
  else if(!s.nav)pulse(battle,signal)
  else{
   const n=s.nav
   n.scans??=[]
   if(n.anchor<0)signal('ENTER ORBIT TO SCAN',150)
   else if(n.scans.includes(n.anchor))signal('ALREADY SURVEYED',240)
   else{n.scans.push(n.anchor);battle.ore++;signal('SURVEY COMPLETE  +1 ORE',700)}
  }
 }
 if(op==='power'&&(from==='Captain'||!roster().includes('Captain')))battle.power=(battle.power+1)%4
 if(op==='warp'&&!s.nav?.belt&&s.distance<1300)battle.warp=!battle.warp
}
function tick(dt,dx,dy,side=0,forward=0){
 if(s.nav?.sequence)return stepCut(dt)
 if(s.nav?.belt)return beltUpdate(dt,dx,dy)
 if(s.nav)return flySolar(dt,dx,dy,side,forward)
 if(battle.hp<=0||battle.docked)return
 if(s.distance<1440){
  if(s.distance>=1300)battle.warp=false
  advance(s,dt,dx,dy,fast>0,signal,speedOf(battle))
  stepEncounter(battle,s,dt,signal)
  fast=Math.max(0,fast-dt);timer=Math.max(0,timer-dt)
  if(s.distance>=1440){battle.foe=null;battle.bolts=[];fast=0;save()}
 }else{
  s.x=Math.min(14,Math.max(-14,s.x+dx*dt*5))
  s.y=Math.min(9,Math.max(-9,s.y+dy*dt*5))
 }
}
for(const op of ['pulse','power','warp'])$(op).onclick=()=>operate(op)
$('boost').onclick=()=>walking?service():action()
if(!s.nav)s.nav=campaignStart()
uiMode();hud();renderer.setAnimationLoop(update)

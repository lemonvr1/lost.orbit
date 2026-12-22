function portKey(n){
 return atlas[n.anchor]?.name+' orbit'
}
function marketKey(t){
 if(t&&!t.eva&&!t.wreck&&exchanges[t.name])return t.name
}
function atShop(t){
 const p=t?.people.Pilot
 return !!marketKey(t)&&t.phase==='outside'&&t.hatch===1&&!p.ride&&Math.hypot(p.x,p.z+10)<4.5
}
function openPort(){
 if(link||paused||!canRun())return
 const n=s.nav,key=portKey(n)
 if(!exchanges[key]||n.drive||n.boost){signal('PORTS • EARTH / SATURN / HEARTH',180);return}
 const t=expedition(-2,key,false)
 t.station=true;t.port={port:3,lock:0};t.phase='dock';t.alt=t.offset=0
 n.trip=t;chart=false;battle.warp=false;pending={};fieldInputs={};sprinting=false;save()
}
let shopStick=false
function shopControl(op){
 const n=s.nav,t=n?.trip
 if(link||paused||labOpen||!atShop(t))return
 if(op==='market'){
  t.shop=t.shop?null:{index:0,msg:''}
  n.wallet??=wallet()
  keys.clear();pending={};lastUI='';shopStick=false
 }else if(t.shop){
  const q=t.shop
  if(op==='deal'){
   q.msg=purchase(t.name,n.wallet,battle,s,q.index)
   signal(q.msg,q.msg==='TRADE COMPLETE'?640:170)
  }else{
   const size=offers(t.name,n.wallet,battle,s).length
   q.index=(q.index+(op==='backItem'?-1:1)+size)%size;q.msg=''
  }
 }
 save()
}
for(const id of ['market','backItem','nextItem','deal'])$(id).onclick=()=>shopControl(id)
$('port').onclick=openPort
function portHUD(t,line){
 const spec=exchanges[t.name],q=t.shop
 if(t.phase==='dock'){
  const w=t.port
  line(spec[0].toUpperCase()+'   /   DOCKING',24,52,'#78ffda')
  ctx.fillStyle='#32475b';ctx.fillRect(66,108,880,20)
  ctx.fillStyle='#67f8cf';ctx.fillRect(449,102,114,32)
  ctx.fillStyle='#ffb753';ctx.fillRect(500+88*w.port,84,12,68)
  line(Math.abs(w.port)<.65?'LOCKING   '+Math.floor(100*w.lock)+'%':w.port>0?'STEER LEFT':'STEER RIGHT',24,205)
  line(session?'Left stick   •   Hold center 1s   •   B Cancel':'A / D   •   Hold center 1s   •   L Cancel',24,263,'#9bcada',29)
 }else if(q){
  const w=s.nav.wallet,item=offers(t.name,w,battle,s)[q.index]
  line(spec[0].toUpperCase()+'   /   '+w.credits+' CR    CARGO '+w.hold.reduce((a,v)=>a+v,0)+'/8',24,45,'#77fbe2',33)
  line((q.index+1)+'/11   '+item.name+'   '+(item.cost>0?'-':'+')+Math.abs(item.cost)+' CR',24,103,'#ffcd83',36)
  line('PRODUCE '+w.hold[0]+'   COOLANT '+w.hold[1]+'   CIRCUITS '+w.hold[2]+'   ORE '+battle.ore,24,154,'#cfddff',28)
  line(q.msg||item.limit||('HULL '+Math.ceil(battle.hp)+'   DRIVE '+s.cap+'   SHIELD '+Math.ceil(battle.shield)),24,207)
  line(link?'Pilot controls crew purchases':session?'Stick Browse    A Confirm    B Close':'A / D Browse    Enter Confirm    Y Close',24,262,'#78ffda',29)
 }else{
  line(spec[0].toUpperCase()+'   /   EXCHANGE',24,50,'#78ffda')
  line('CREW   '+(s.nav.wallet?.credits??60)+' CR     ORE '+battle.ore,24,104)
  line(atShop(t)?link?'PILOT AT MARKET':session?'RIGHT STICK CLICK • TRADE':'Y   /   TRADE':'WALK TO MARKET  '+Math.ceil(Math.hypot(t.people[role].x,t.people[role].z+10))+' m',24,164,'#ffc16a')
  line(t.port?(session?'B Undock':'L Undock'):'Continue past market for beacon',24,240)
 }
 tex.needsUpdate=true
}
function portUI(){
 const n=s.nav,t=n?.trip,q=t?.shop
 $('port').hidden=!!link||!canRun()||!exchanges[portKey(n)]||n.drive||!!n.boost
 $('market').hidden=!!link||labOpen||!atShop(t)
 $('market').textContent=q?'Close market':'Trade'
 for(const id of ['backItem','nextItem','deal'])$(id).hidden=!!link||!q
 if(t?.port){
  $('rover').hidden=true
  $('jump').hidden=true
  $('help').textContent='Q Open hatch   ·   W Walk   ·   Y Trade   ·   L Undock'
  $('return').hidden=!!link
  $('return').textContent=t.phase==='dock'?'Cancel':'Undock'
  if(t.phase==='dock')$('help').textContent='A / D align   ·   Hold in the green band for one second'
 }
 if(q){
  for(const el of $('bar').children)if(!['market','backItem','nextItem','deal','pause'].includes(el.id))el.hidden=true
  $('help').textContent=link?'Crew exchange   ·   Pilot confirms trades':'A / D browse   ·   Enter confirm   ·   Y close'
 }
}

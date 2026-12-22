const district=group(outside),exchangeHall=group(outside),concourse=group(outside),orbital=group(outside)
const trim=material(cyan),porcelain=enamelFor(0xdce2df),charcoal=enamelFor(ink)
const townSign=placard(exchangeHall,0,3.3,0,5.6)
const buildings=[]
const portName=placard(concourse,0,4,-18.8,7)
const portPlanet=mesh(concourse,sphere,material(white),-18,14,-58)
portPlanet.scale.setScalar(17)
const merchant=suit(exchangeHall,gold)
merchant.position.set(-2.25,0,-.68)
for(const d of [-1,1]){
 part(exchangeHall,d*2.9,1.65,0,.23,3.5,.47,porcelain)
 part(exchangeHall,d*2.9,1.65,.26,.09,2.6,.05,trim)
 part(exchangeHall,d*2.2,.5,.04,1.37,1,.8,charcoal)
 part(exchangeHall,d*2.2,.94,.48,1.2,.1,.04,trim)
 for(let i=0;i<4;i++){
  const a=group(district),height=3+i%3*1.55
  buildings.push(a);a.position.set(d*(9+i%2*4),0,-8-i*9)
  part(a,0,height/2-1,0,6,height+2,6,porcelain)
  part(a,0,height,0,6.6,.5,6.6,charcoal)
  part(a,0,height-.77,0,6.12,.79,6.12,charcoal)
  for(let j=-1;j<=1;j++){
   part(a,j*1.65,height-.77,3.1,1.4,.55,.09,trim)
   part(a,-d*3.1,height-.77,j*1.65,.09,.55,1.4,trim)
  }
  if(i%2)oval(a,0,height,0,2.4,1.44,2.4,steel)
  else{
   part(a,0,height+1.7,0,.14,3.4,.14,charcoal)
   part(a,0,height+3.45,0,.23,.22,.23,trim)
  }
 }
 part(concourse,d*7,1,-8,.4,2,24,charcoal)
 part(concourse,d*7,2,-8,.46,.09,24,trim)
 part(concourse,d*1.32,.012,-6,.07,.02,11,trim)
 for(let j=0;j<5;j++){
  part(concourse,d*7,3,-j*5,.55,6,.6,porcelain)
  part(concourse,d*5.3,5.58,-j*5,4,.45,.57,charcoal).rotation.z=-d*.26
 }
 part(orbital,d*12,0,0,16,2,3,charcoal)
 for(let j=0;j<5;j++){
  part(orbital,d*(8+j*2.6),0,0,2.43,10,.75,enamelFor(0x396496))
  part(orbital,d*(8+j*2.6),0,.45,2.35,.12,.1,trim)
 }
}
part(exchangeHall,0,3.77,0,6.6,.28,2.1,charcoal)
part(exchangeHall,0,3.91,.98,6.5,.08,.1,trim)
part(concourse,0,-.22,-8,14.5,.44,24,solidSteel)
part(concourse,0,1.2,-19,14.5,2.4,.42,charcoal)
part(concourse,0,2.45,-19,14.5,.12,.44,trim)
part(orbital,0,0,0,10,10,10,solidSteel)
hoop(orbital,4,.32,gold).position.z=5.5
hoop(orbital,3,.14,cyan).position.z=5.6
const spindle=hoop(orbital,8,.38,white)
function drawPorts(){
 const t=s.nav?.trip,key=marketKey(t),port=!!t?.port
 district.visible=!!key&&!port
 exchangeHall.visible=!!key&&t.phase==='outside'
 orbital.visible=port&&t.phase==='dock'
 concourse.visible=port&&!orbital.visible
 if(!key)return
 const id=port?s.nav.anchor:t.id
 trim.color.set(id===home?cyan:id===mars?0xff905e:id===haven?0x97ff7f:gold)
 townSign(exchanges[key][0].toUpperCase()+' • MARKET')
 exchangeHall.position.set(0,heightAt(t,0,-11),-11)
 merchant.rotation.y=.38+Math.sin(t.time)*.15
 if(!port){
  for(const a of buildings)a.position.y=heightAt(t,a.position.x,a.position.z)
  return
 }
 site.visible=beacon.visible=universe.visible=false
 sky.visible=true;sky.quaternion.identity();scene.fog=null;scene.background.set(0x060e24)
 portName(exchanges[key][0].toUpperCase()+' / 01')
 portPlanet.material=globe[id].planet.material
 orbital.position.set(-2*t.port.port,1.6,-32+10*t.port.lock)
 spindle.rotation.y=.42*Math.sin(t.time)
}

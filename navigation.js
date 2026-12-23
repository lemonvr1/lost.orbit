// Distances, inclinations, sizes and periods are gameplay values.
const atlas=[]
function addBody(name,radius,path,period,phase,color,parent=0,tilt=.04){
 atlas.push({name,radius,path,period,phase,color,parent,tilt})
 return atlas.length-1
}
addBody('Sun',222,0,1,0,0xffba38)
addBody('Mercury',33,510,690,1.1,0xb9a99f)
addBody('Venus',58,895,1080,4.3,0xf0b56d)
const home=addBody('Earth',67,1410,1630,0,0x369ae4)
addBody('Moon',24,245,310,-.48,0xc3c8d2,home,.12)
const mars=addBody('Mars',48,2050,2150,2.45,0xc95637)
addBody('Phobos',9,111,160,2,0xa59385,mars)
addBody('Deimos',7,168,240,4,0xa0908b,mars)
const giant=addBody('Jupiter',156,3310,3940,5.4,0xdcaa80)
const sat=addBody('Saturn',131,4990,5250,.77,0xeaca91)
const ura=addBody('Uranus',92,6630,7450,3.85,0x7fe1de)
const nep=addBody('Neptune',89,8070,9300,2.86,0x3875ec)
const pluto=addBody('Pluto',25,9350,11200,5.63,0xd9bba4,0,.19)
function satellites(parent,rows){
 rows.forEach(([name,r,c],i)=>addBody(name,r,(parent===sat?324:atlas[parent].radius+75)+i*93,300+i*128,i*2.32+.7,c,parent,.12+i*.028))
}
satellites(giant,[['Io',22,0xffc53f],['Europa',24,0xd0e8ef],['Ganymede',36,0x9e9892],['Callisto',32,0x817167]])
satellites(sat,[['Mimas',12,0xabb2b5],['Enceladus',15,0xb7edf9],['Tethys',18,0xc4d5df],['Dione',19,0xb6b4bb],['Rhea',21,0xb5bbc3],['Titan',37,0xe69532],['Iapetus',19,0x998979]])
satellites(ura,[['Miranda',10,0x8f8887],['Ariel',15,0xc6bebe],['Umbriel',16,0x898382],['Titania',21,0xbfb3a4],['Oberon',20,0x878189]])
satellites(nep,[['Triton',27,0xb0cedb],['Proteus',11,0x7e8082]])
satellites(pluto,[['Charon',14,0xa5968c]])
// Append only. IDs 0–31 are referenced by saved expeditions.
const titanBody=atlas.findIndex(b=>b.name==='Titan')
const nearGate=addBody('Titan Passage',47,0,1,0,0x7ae8ff,titanBody)
const abyss=addBody('Vesper',230,0,1,0,0xffad58)
const ocean=addBody('Pelagos',76,930,970,.75,0x289fad,abyss)
const ice=addBody('Rimefall',62,1560,1540,3.46,0xc3e3ff,abyss)
const haven=addBody('Hearth',85,2250,2600,5.36,0x65b77b,abyss)
const lava=addBody('Inferna',57,2920,3600,2.25,0xd34b27,abyss)
const forest=addBody('Lumora',82,3630,4210,4.45,0x7453c7,abyss)
const desert=addBody('Oblivion',66,4310,5510,1.66,0xe5a768,abyss)
const farGate=addBody('Return Passage',47,4900,9700,.1,0x94beff,abyss)
function gateId(n){return n.far?farGate:nearGate}
function inRegion(n,i){return !!n.far===(i>=abyss)}
function portal(i){return i===nearGate||i===farGate}
function singular(i){return portal(i)||i===abyss}
const length3=a=>Math.hypot(...a)
const minus=(a,b)=>a.map((v,i)=>v-b[i])
const plus=(a,b,k=1)=>a.map((v,i)=>v+k*b[i])
const norm=a=>a.map(v=>v/(length3(a)||1))
const dot=(a,b)=>a.reduce((n,v,i)=>n+v*b[i],0)
function ephemeris(t){
 const positions=[]
 for(const b of atlas){
  const a=b.phase+t*Math.PI*2/b.period
  positions.push(plus(positions[b.parent]||[0,0,0],[Math.cos(a),Math.sin(a)*Math.sin(b.tilt),Math.sin(a)*Math.cos(b.tilt)],b.path))
 }
 positions[nearGate]=plus(positions[titanBody],[0,205,0])
 return positions
}
function heading(n){
 return [-Math.sin(n.yaw)*Math.cos(n.pitch),Math.sin(n.pitch),-Math.cos(n.yaw)*Math.cos(n.pitch)]
}
function newNav(){
 return {pos:[1520,26,162],t:0,yaw:0,pitch:0,target:4,auto:false,drive:false,anchor:home,speed:0,visited:[home],boost:0,mode:'Holding'}
}
function standOff(i){if(i===abyss)return 680;return atlas[i].radius*([sat,ura].includes(i)?3.05:1.96)+16}
function angle(a){return Math.atan2(Math.sin(a),Math.cos(a))}
function turn(x,max){return Math.max(-max,Math.min(max,x))}
// Heat radii are fictional game rules in scaled map units.
const heatWarning=418,heatDeath=310
const safeEntrySpeed=80
function localBody(n,margin=40){
 const points=ephemeris(n.t)
 let nearest=-1
 atlas.forEach((b,i)=>{
  if(!i||singular(i)||!inRegion(n,i))return
  const gap=length3(minus(n.pos,points[i]))-b.radius
  if(gap<=margin){nearest=i;margin=gap}
 })
 return nearest
}
function navTick(n,dt,dx,dy,warp,power,arrival,stickX=0,stickY=0){
 if(n.dead||n.trip||n.sequence)return
 const old=ephemeris(n.t)
 n.t+=dt
 const p=ephemeris(n.t),j=n.target
 if(n.anchor>=0)n.pos=plus(n.pos,minus(p[n.anchor],old[n.anchor]))
 if(Math.abs(dx)+Math.abs(dy)>.08){
  n.auto=false
  n.yaw-=dx*dt*1.28;n.pitch=turn(n.pitch+dy*dt,1.565)
 }
 let aim=minus(p[j],n.pos),gap=length3(aim)-standOff(j)
 const manual=Math.hypot(stickX,stickY)>.16
 if(manual){n.auto=false;n.drive=false}
 const moving=n.drive||n.boost>0||manual
 let divert=false
 if(n.auto){
  // Aim outside the limb of the nearest intervening body.
  const dir=norm(aim)
  let nearest=length3(aim)
  p.forEach((point,i)=>{
   if(i===j||!inRegion(n,i))return
   const to=minus(point,n.pos),along=dot(to,dir),r=i===abyss?590:i===0?heatDeath+58:atlas[i].radius+14
   if(along<=0||along>=nearest)return
   const off=plus(to,dir,-along)
   if(length3(off)>=r)return
   const side=length3(off)<.01?norm([dir[2],0,-dir[0]]):norm(off)
   aim=plus(to,side,-r*1.6);nearest=along;divert=true
  })
  const unit=norm(aim)
  n.yaw+=turn(angle(Math.atan2(-unit[0],-unit[2])-n.yaw),dt*1.45)
  n.pitch+=turn(Math.asin(unit[1])-n.pitch,dt*1.45)
 }
 n.speed=0
 n.mode=n.anchor>=0?'Holding':'Stopped'
 if(moving){
  const dir=manual?norm(plus(heading(n).map(v=>v*stickY),[Math.cos(n.yaw),0,-Math.sin(n.yaw)],stickX)):heading(n)
  const ready=!n.auto||dot(dir,norm(aim))>.988
  n.mode=ready?(divert?'Bypass':n.boost>0?'Overdrive':warp?'Warp':'Cruise'):'Aligning'
  if(n.auto&&gap<=2){
   n.anchor=j;n.drive=false;n.boost=0;n.mode='Arrived'
   if(!n.visited.includes(j))n.visited.push(j)
   arrival(j)
  }else if(ready){
   n.anchor=-1
   const requested=(n.boost>0?1350:warp?800:48)*(power===1?1.35:1)
   const rate=manual?requested*Math.min(1,Math.hypot(stickX,stickY)):n.auto?Math.min(requested,Math.max(14,gap*1.6),divert?120:Infinity):requested
   let step=dt*rate
   // Cap the closing rate inside the warning shell even at warp.
   const solarRange=length3(n.pos)
   if(dot(n.pos,dir)<0)step=Math.min(step,Math.max(solarRange-(n.far?560:heatWarning)+1,dt*(n.far?51:32)))
   // Resolve only the first intersected body, including at overdrive.
   let hit=-1
   p.forEach((point,i)=>{
    if(!inRegion(n,i))return
    const to=minus(point,n.pos),h=dot(dir,to),r=atlas[i].radius+6
    const q=r*r-dot(to,to)+h*h
    if(q>=0&&h>0&&h-Math.sqrt(q)<=step){
     step=Math.max(0,h-Math.sqrt(q)-.1)
     hit=i
    }
   })
   n.pos=plus(n.pos,dir,step);n.speed=step/dt
   if(hit>0&&!singular(hit)&&!n.auto){
    const tailFirst=stickY<-.16&&dot(heading(n),norm(minus(n.pos,p[hit])))>.25
    n.contact={id:hit,speed:rate,crash:rate>safeEntrySpeed,tailFirst}
    n.drive=false;n.boost=0;n.speed=0;n.anchor=n.target=hit
   }
  }
 }
 p.forEach((point,i)=>{
  if(!inRegion(n,i))return
  const d=minus(n.pos,point),r=atlas[i].radius+6
  if(length3(d)<r)n.pos=plus(point,norm(d),r)
 })
 n.boost=Math.max(0,n.boost-dt)
 n.hot=!n.far&&length3(n.pos)<=heatWarning
 if(n.far){
  const radius=length3(n.pos)
  n.tidal=radius<=560
  if(n.tidal){
   const inward=norm(n.pos).map(v=>-v)
   const alignment=dot(heading(n),inward)
   const pull=dt*(2+22*(560-radius)/196)
   n.pos=plus(n.pos,inward,pull)
   if(length3(n.pos)<=364)startSequence(n,alignment>.89?'stretch':'eject')
  }
 }
 if(!n.sequence&&!n.auto&&moving&&length3(minus(n.pos,p[gateId(n)]))<62)startSequence(n,'cross')
 if(n.far||n.sequence)return
 if(length3(n.pos)<=heatDeath){
  n.dead=true;n.mode='Solar loss';n.speed=0;n.boost=0;n.drive=n.auto=false;n.anchor=-1
 }
}

const lossSeconds=8
// The path and tangent at release are continuous. Keep the entire entry plane
// even when the pilot enters above the disk or from below the poles.
function lossPoint(kind,f,initial=364){
 const sling=kind==='eject',u=Math.min(1,Math.max(0,f)/(sling?.64:1))
 const a=Math.PI*2*(.44*u+.56*u*u)
 const radius=initial-(sling?81:118)*u-(sling?0:245*Math.pow(u,7))
 const release=sling?Math.max(0,(f-.64)/.64):0
 const distance=release*(1+2.25*release)
 return [radius*Math.cos(a)-81*distance,radius*Math.sin(a)+(initial-81)*Math.PI*3.12*distance]
}
function startSequence(n,kind){
 const radial=norm(n.pos),dir=heading(n)
 let tangent=plus(dir,radial,-dot(dir,radial))
 if(length3(tangent)<.001){
  const axis=Math.abs(radial[0])<.85?[1,0,0]:[0,1,0]
  tangent=plus(axis,radial,-dot(axis,radial))
 }
 n.sequence={kind,age:0,origin:n.pos.slice(),tangent:norm(tangent)}
 n.drive=false;n.anchor=-1;n.boost=0;n.auto=false;n.speed=0;n.offer=0;n.tidal=false
}
function advanceSequence(n,dt){
 const q=n.sequence
 if(!q)return
 q.age+=dt
 const f=Math.min(1,q.age/(q.kind==='cross'?3:lossSeconds))
 if(q.kind==='cross'){
  n.pos=plus(q.origin,minus(ephemeris(n.t)[gateId(n)],q.origin),f)
  if(f===1){
   n.far=!n.far
   const gate=gateId(n),p=ephemeris(n.t)
   n.anchor=gate;n.pos=plus(p[gate],[0,0,standOff(gate)])
   n.target=n.far?abyss:titanBody
   n.yaw=0;n.pitch=0;n.mode='Holding';n.sequence=null
   n.crossed=false;n.passages=(n.passages||0)+1
   if(!n.visited.includes(gate))n.visited.push(gate)
   return 'cross'
  }
 }else{
  const [x,z]=lossPoint(q.kind,f,length3(q.origin))
  const last=n.pos
  n.pos=plus(norm(q.origin).map(v=>v*x),q.tangent||[1,0,0],z)
  n.speed=length3(minus(n.pos,last))/Math.max(.0001,dt)
  if(f===1){
   n.sequence=null;n.dead=true;n.loss=q.kind;n.mode='Lost'
   return q.kind
  }
 }
}
if(typeof module!=='undefined')module.exports={lossPoint,lossSeconds,localBody,safeEntrySpeed,newNav,navTick,atlas,ephemeris,standOff,minus,length3,nearGate,farGate,abyss,ocean,desert,advanceSequence,startSequence}

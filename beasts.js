// Shared geometry, one visible creature at a time.
const contacts=group(),contactModels=[]
const beastCone=new T.ConeGeometry(1,1,7),beastGem=new T.IcosahedronGeometry(1,1)
const beastRing=new T.TorusGeometry(1,.04,6,48)
const enamel=new Map()
function enamelFor(c){
 if(!enamel.has(c))enamel.set(c,new T.MeshStandardMaterial({color:c,roughness:.44,metalness:.18,flatShading:true}))
 return enamel.get(c)
}
function spike(p,x,y,z,a,b,c,r,color){
 const v=new T.Vector3(a,b,c),o=mesh(p,beastCone,enamelFor(color),x+a/2,y+b/2,z+c/2)
 o.scale.set(r,v.length(),r*.6)
 o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize())
 return o
}
function createBeast(id){
 const body=group(contacts),c=hunts[id].color,lit=material(c),dark=0x182544,teal=0x386e86
 const motion=[]
 function stone(p,x,y,z,w,h,d,color){
  const o=mesh(p,beastGem,color===c?lit:enamelFor(color),x,y,z)
  o.scale.set(w,h,d);return o
 }
 function hoop(p,x,y,z,r){
  const o=mesh(p,beastRing,lit,x,y,z);o.scale.setScalar(r);return o
 }
 if(id===0){
  // A rolling wave passes down the spine, carrying its paired flukes.
  for(let i=1;i<=20;i++){
   const joint=group(body),r=3.85*(1-i/23)
   stone(joint,0,0,0,r*1.36,r,3.4,i%2?teal:dark)
   stone(joint,0,-r*.24,.52,r*1.39,r*.68,2.4,c)
   spike(joint,0,r*.6,0,0,r*1.05,-2,r*.4,0x92c9ce)
   if(i%4===1||i===20)for(const d of [-1,1])spike(joint,d*r*.65,0,0,d*(i===20?7:r*1.9),-r*.7,-4,Math.max(1,r*.55),teal)
   motion.push(t=>{
    const u=i*.23+t*.85
    joint.position.set(17*(Math.sin(u)-Math.sin(t*.85)*Math.exp(-i*.3)),i*.47+3*Math.sin(i*.38+t)-3*Math.sin(t),-i*2.45)
    joint.rotation.y=-Math.atan(1.52*Math.cos(u))
   })
  }
  stone(body,0,0,0,5.3,3.8,5.5,teal)
  stone(body,0,-.6,3,4.35,2.4,2.8,dark)
  stone(body,0,.65,3.4,4.7,1.75,2.85,0x4d8c9e)
  const jaw=group(body)
  stone(jaw,0,-2.45,3.2,4,1.1,3.2,0x77aaba)
  motion.push(t=>jaw.position.y=-.48-.47*Math.sin(t*2.5))
  for(const d of [-1,1]){
   spike(body,d*3,1,0,d*5,5,-5,1.28,0xc3e6da)
   spike(body,d*3,-1,0,d*8,-2,-3,1.65,teal)
   for(let k=0;k<3;k++)stone(body,d*(2.2+k*.79),1.1+k*.19,5.7-k*.72,.66-k*.1,.29,.35,c).rotation.z=d*.37
   for(let k=0;k<4;k++){
    const x=d*(.54+k*.87),z=5.7-k*.19
    spike(body,x,-.18,z,0,-(k===3?2.1:1),.2,.31,0xe2f9fa)
    spike(jaw,x,-2.1,z,0,1.08,0,.32,0xb4e0d8)
   }
  }
 }else if(id===1){
  stone(body,0,0,0,3.7,2,6,0x7354b5)
  for(const d of [-1,1]){
   const wing=group(body)
   for(let i=0;i<5;i++){
    spike(wing,d*1.3,0,i*1.55-3,d*(17-i*2),3-i*.8,-4,2.3,i%2?0x7942ad:0x435297)
    stone(wing,d*(4+i*1.9),1+i*.2,-1,.55,.36,.69,c)
   }
   motion.push(t=>wing.rotation.z=d*.34*Math.sin(t*2))
   spike(body,d*1.8,0,3,d*2,1,5,.92,0x9472e7)
   stone(body,d*1.5,.4,5,.68,.32,.4,c)
  }
 }else if(id===2){
  stone(body,0,3,0,7.7,5.4,6.5,0x4a64b9)
  for(let i=0;i<3;i++)hoop(body,0,1+i*.84,0,7.8-i*.27).rotation.x=1.46
  for(let i=0;i<11;i++){
   const root=group(body);root.position.x=i-5
   for(let k=0;k<5;k++)stone(root,Math.sin(i+k)*.5,-1-k*1.64,0,.42,1.2,.42,k===4?c:0x6557b9)
   motion.push(t=>root.rotation.z=Math.sin(t*2+i*.74)*.42)
  }
 }else if(id===3){
  stone(body,0,0,0,6.5,3.7,4,0xb44730)
  for(const d of [-1,1]){
   const arm=group(body);arm.position.x=d*4
   stone(arm,d*4,0,0,5,1.5,1.5,0x823542)
   stone(arm,d*8,1,0,3.5,4,3,0xdf6438)
   for(const j of [-1,1])spike(arm,d*8,1+j*2,1,-d*4,j*1.65,3,1.9,0xf19f64)
   motion.push(t=>arm.rotation.z=d*.47*Math.sin(t*2.4))
   for(let i=0;i<4;i++)spike(body,d*3,-1,0,d*(8-i*1.7),-4-i,-2,1,0xcf5841)
   stone(body,d*2,1,3.65,.9,.5,.56,c)
  }
 }else{
  for(let j=0;j<2;j++){
   const ring=group(body)
   hoop(ring,0,0,0,6+j*4)
   for(let i=0;i<12;i++){
    const spoke=group(ring);spoke.rotation.z=i*Math.PI/6
    box(spoke,0,6+j*4,0,2+j,3+j,3,steel,true)
    box(spoke,0,6+j*4,1.6,1.6,.36,.24,c)
    if(j&&i%3===0)spike(spoke,0,11,0,0,6,0,1.6,0x95abc7)
   }
   motion.push(t=>ring.rotation.z=t*(j?-.18:.3))
  }
  stone(body,0,0,0,5,5,5,dark)
 }
 const core=hoop(body,0,id===0?-1.35:0,6.45,id===0?.86:1.66)
 stone(core,0,0,0,.66,.66,.66,c)
 return {body,lit,motion}
}
const dangerRing=mesh(contacts,beastRing,material(0xff8552),0,0,-13)
const shot=box(contacts,0,0,0,.09,.09,1,cyan)
function drawBeasts(h){
 contacts.visible=!!h&&(!paused||!!session)
 if(!contacts.visible)return
 universe.visible=world.visible=false
 const model=contactModels[h.id]??=createBeast(h.id)
 for(const m of contactModels)if(m)m.body.visible=m===model
 const {body,lit,motion}=model,t=h.mode==='select'?performance.now()*.001:h.time
 const warn=h.mode==='warn',win=h.mode==='won'
 const surge=warn?Math.pow(1-h.left/h.duration,3):0
 body.position.set(h.x-s.x*.62,6+h.y-s.y*.6+Math.sin(t*1.35),-32+surge*12-(win?(2-h.left)*34:0))
 body.rotation.z=.09*Math.sin(t)+(win?2-h.left:0)
 lit.color.set(warn?0xff7454:hunts[h.id].color)
 for(const f of motion)f(t)
 dangerRing.visible=warn
 if(warn){
  dangerRing.material.color.set(threat(h,s)?0xff7042:0x60ffd3)
  dangerRing.position.set((h.tx-s.x)*.35,2.9+(h.ty-s.y)*.3,-13)
  dangerRing.scale.setScalar(1.05+4.3*h.left/h.duration)
 }
 shot.visible=battle.beam>0
 if(shot.visible){
  const a=new T.Vector3(-1.5,.9,-2)
  shot.position.lerpVectors(a,body.position,.5)
  shot.scale.z=a.distanceTo(body.position);shot.lookAt(body.position)
 }
}

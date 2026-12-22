const hangarJets=buildCruiser(ship)
for(const jet of hangarJets)jet.visible=false
const encounterView=group(scene),encounterCenter=group(encounterView)
const well=vesperModel(encounterCenter),doomed=group(encounterCenter)
const engineJets=buildCruiser(doomed)
const afterglow=group(encounterCenter),foil=material(0xffcb78)
for(let i=0;i<56;i++)mesh(afterglow,debrisMesh,i%3?foil:glowStrip,0,0,0)
const smoothed=x=>{const u=Math.max(0,Math.min(1,x));return u*u*(3-2*u)}
const linesGeo=new T.BufferGeometry()
const streakData=new Float32Array(6*180)
linesGeo.setAttribute('position',new T.BufferAttribute(streakData,3))
const streaks=new T.LineSegments(linesGeo,new T.LineBasicMaterial({color:0x9ed9ff,transparent:true,opacity:.65,depthWrite:false}))
streaks.frustumCulled=false;encounterView.add(streaks)
const emergency=group(cabin),alarmGlow=material(0xff522c)
for(const side of [-1,1]){
 part(emergency,side*1.6,1.17,-1.4,1.26,.06,.15,alarmGlow)
 part(emergency,side*1.76,2.36,-2,.075,.84,.09,alarmGlow).rotation.z=side*.29
}
const fadeOut=mesh(rig,new T.SphereGeometry(2,16,8),new T.MeshBasicMaterial({side:T.BackSide,color:0x02040c,transparent:true,depthTest:false,depthWrite:false}),0,0,0)
fadeOut.renderOrder=98
const alarmBus={next:0,low:false}
function alarms(on,urgent,time){
 emergency.visible=!!on
 if(!on){alarmBus.next=0;return}
 alarmGlow.color.setRGB(1,$('noFlash').checked?.094:.11+.08*Math.sin(time*.007),.019)
 if(!audio||!$('sound').checked||audio.currentTime<alarmBus.next)return
 const t=audio.currentTime
 alarmBus.next=t+(urgent?.54:.94)
 for(let j=0;j<2;j++){
  const tone=audio.createOscillator(),gain=audio.createGain()
  const start=t+j*.21,base=urgent?420:330
  tone.type='triangle'
  tone.frequency.setValueAtTime(base*(j?1.5:1),start)
  tone.frequency.exponentialRampToValueAtTime(base*(j?1.16:1.45),start+.17)
  gain.gain.setValueAtTime(0,start);gain.gain.linearRampToValueAtTime(.075,start+.025)
  gain.gain.exponentialRampToValueAtTime(.0001,start+.185)
  tone.connect(gain);gain.connect(audio.destination);tone.start(start);tone.stop(start+.19)
 }
}
function trailPoint(q,f,target){
 const [z,x]=lossPoint(q.kind,f,length3(q.origin))
 target.set(x,z*.63,z*.777)
 return target
}
const captureV=new T.Vector3()
function drawCapture(n,q,active,time,quiet){
 const loss=active&&q.kind!=='cross'
 const reduced=quiet||!!session
 const seconds=time*.001
 diskTime.value=seconds*(quiet?.44:1)
 for(const obj of [singularity,well,distantLens])obj.userData.mist.rotation.y=-diskTime.value*.45
 alarms(!paused&&(n?.tidal||loss||n?.trip?.phase==='crash'),!!loss,time)
 encounterView.visible=fadeOut.visible=false
 if(n?.dead&&n.far)universe.visible=false
 if(!loss)return
 const p=Math.min(1,q.age/lossSeconds),sling=q.kind==='eject'
 strip.visible=false;marker.visible=false
 // Begin inside the live ship. Rotate the sky, never the headset.
 const intro=smoothed(p/.25)
 if(p<.206){
  const dir=norm(n.pos)
  const yaw=Math.atan2(dir[0],dir[2]),pitch=-Math.asin(dir[1])
  const yawNow=n.yaw+angle(yaw-n.yaw)*smoothed(p/.12)
  universe.quaternion.setFromEuler(new T.Euler(n.pitch+(pitch-n.pitch)*intro,yawNow,(reduced?.23:2.15)*intro,'YXZ')).invert()
  sky.quaternion.copy(universe.quaternion)
 }else{
  cabin.visible=panel.visible=world.visible=hero.visible=universe.visible=false
  for(const {seat} of seats)seat.visible=false
  encounterView.visible=true
  encounterView.position.set(rig.position.x,1.6,0)
  const exit=sling?smoothed((p-.63)/.37):0
  const spiral=smoothed((p-.205)/.46),collapse=sling?0:smoothed((p-.55)/.41)
  const roll=reduced?0:spiral*.72+exit*.25
  sky.rotation.set(.1*spiral,(reduced?.16:1.4)*spiral+exit*.6,roll)
  encounterCenter.rotation.z=roll
  trailPoint(q,p,doomed.position)
  const tracking=smoothed((p-.55)/.23)
  // Pull out to reveal the curved path. Follow the accelerating tangent on release.
  const targetX=doomed.position.x*(.27+.73*tracking)
  encounterCenter.position.set(-targetX*Math.cos(roll),-targetX*Math.sin(roll)+70,-910+collapse*295-exit*230)
  doomed.rotation.set(.32+spiral*3.5+p*3.3,p*14+exit*4,p*16+spiral*2,'YXZ')
  const size=7.5+exit*6
  if(!sling){
   doomed.lookAt(encounterCenter.getWorldPosition(captureV))
   doomed.rotateZ(p*15)
  }
  doomed.scale.set(size*(1-.96*collapse),size*(1-.96*collapse),size*(1+collapse*3.7))
  doomed.visible=sling||p<.916
  for(const jet of engineJets)jet.scale.y=.86+.38*Math.sin(p*99)
  afterglow.children.forEach((o,i)=>{
   const f=Math.max(0,p-(i+1)*.0027)
   trailPoint(q,f,o.position)
   const dispersion=(sling?4+exit*32:3+collapse*10)*i/56
   o.position.x+=Math.cos(i*2.4)*dispersion
   o.position.y+=Math.sin(i*2.4)*dispersion
   o.scale.setScalar((1-i/60)*(sling?3+6*exit:3.5+collapse*5))
  })
  streaks.visible=exit>.002
  if(streaks.visible){
   for(let i=0;i<180;i++){
    const k=i*6,phase=(i*.618+p*2.7)%1
    streakData[k]=(phase-.5)*2300;streakData[k+1]=Math.sin(i*85)*610;streakData[k+2]=-340-(i*137%620)
    streakData[k+3]=streakData[k]-exit*(quiet?55:140)
    streakData[k+4]=streakData[k+1]+exit*13;streakData[k+5]=streakData[k+2]
   }
   linesGeo.attributes.position.needsUpdate=true
  }
 }
 const dim=Math.max(smoothed((p-.157)/.049)*(1-smoothed((p-.206)/.065)),smoothed((p-.915)/.085))
 fadeOut.visible=dim>0;fadeOut.material.opacity=dim
}

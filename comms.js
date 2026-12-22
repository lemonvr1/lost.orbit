let crewOpen=false,callIndex=0,callStick=false,lastPose='',lastCall={},localEvent=0,noticeUntil=0
function crewList(){return link?remoteTeam:roster()}
function resetRadio(){
 crewOpen=false;callIndex=0;lastPose='';lastCall={};localEvent=0;noticeUntil=0;remoteTeam=[]
}
function clearSeat(seat){
 if(s.teamOps){
  delete s.teamOps.deck[seat];delete s.teamOps.ready[seat]
  if(s.teamOps.mark?.seat===seat)delete s.teamOps.mark
 }
 delete meter.seen[seat];delete meter.peers[seat]
 delete lastCall[seat];delete fieldInputs[seat]
}
function logRadio(seat,msg){
 const r=s.teamOps
 r.log.unshift({seat,msg});r.log.length=Math.min(3,r.log.length);r.seq++
}
function localPose(){
 return walking?cleanPose({x:rig.position.x,z:rig.position.z,yaw:rig.rotation.y,low:deckLow}):null
}
function crewCommand(seat,cmd){
 const r=s.teamOps
 if(!peer||link||!r||!roster().includes(seat)||cmd?.type!=='crew')return
 const n=s.nav,t=n?.trip
 if(cmd.op==='pose'){
  const pose=cleanPose(cmd.pose)
  if(pose&&deckAllowed(n))r.deck[seat]=pose
  else delete r.deck[seat]
  return
 }
 if(cmd.op==='service'){
  if(paused||!deckAllowed(n))return
  const pose=cleanPose(cmd.pose)
  if(!pose)return
  r.deck[seat]=pose
  const answer=workStation(jobAt(pose),n?n.anchor:Math.min(5,Math.floor(s.distance/240)),battle,seat)
  if(answer){logRadio(seat,answer);signal(answer.toUpperCase(),642)}
  else if(seat===role)signal('UNAVAILABLE',135)
  return
 }
 if(cmd.op!=='call'||!Number.isInteger(cmd.index)||!calls[cmd.index])return
 const time=performance.now()
 if(time-(lastCall[seat]??-1000)<400)return
 lastCall[seat]=time
 let msg=calls[cmd.index]
 if(cmd.index===0){
  r.ready[seat]=!r.ready[seat]
  if(!r.ready[seat])msg='Stand by'
 }
 if(cmd.index===1){
  if(t?.phase==='outside'){
   const p=t.people[seat]
   r.mark={seat,x:p.x,y:p.y,z:p.z,life:25}
  }else msg='Regroup on deck'
 }
 if(cmd.index===4)delete r.mark
 logRadio(seat,msg)
}
function sendCrew(op,index,pose){
 if(!peer)return
 const cmd={type:'crew',op,index,pose}
 if(!link)return crewCommand(role,cmd)
 guestSend(cmd)
}
function updateTeam(time){
 if(!peer)return
 if(!link){
  const r=s.teamOps
  if(!deckAllowed(s.nav))r.deck={}
  if(r.mark&&(s.nav?.trip?.phase!=='outside'||(r.mark.life-=Math.min(.3,(time-(r.stamp||time))/1000))<=0))delete r.mark
  r.stamp=time
 }else if(walking&&!deckAllowed(s.nav)){
  walking=deckLow=false;rig.rotation.y=0;rig.position.set(0,1.6,0);lastUI=''
  $('boost').textContent='Boost';$('deck').textContent='Deck'
 }
 const p=localPose(),key=JSON.stringify(p)
 if(lastPose!==key){sendCrew('pose',0,p);lastPose=key}
}
function toggleRadio(){
 if(!peer||paused)return
 crewOpen=!crewOpen;callStick=false;keys.clear();lastUI=''
}
function chooseCall(i){
 if(i===calls.length){crewOpen=false;menu(true);return}
 sendCrew('call',i)
}
function cycleCall(d){callIndex=(callIndex+d+calls.length+1)%(calls.length+1)}
$('radio').onclick=toggleRadio
$('prevCall').onclick=()=>cycleCall(-1)
$('nextCall').onclick=()=>cycleCall(1)
$('sendCall').onclick=()=>chooseCall(callIndex)
$('readyCrew').onclick=()=>chooseCall(0)
const remoteSuits=roles.map((seat,i)=>{
 const avatar=suit(scene,[cyan,gold,0xb18bff][i])
 rigSuit(avatar);avatar.visible=false
 const tag=group(scene);tag.visible=false
 placard(tag,0,0,0,.96)(seat.toUpperCase())
 return {avatar,tag}
})
const rally=group(outside)
const diamond=mesh(rally,new T.OctahedronGeometry(.23),material(0xffcc54),0,0,0)
const rallyText=placard(rally,0,.48,0,1.62)
const commCanvas=document.createElement('canvas')
commCanvas.width=720;commCanvas.height=484
const commTexture=new T.CanvasTexture(commCanvas)
commTexture.colorSpace=T.SRGBColorSpace
const commBoard=mesh(rig,new T.PlaneGeometry(1,.672),new T.MeshBasicMaterial({map:commTexture,transparent:true,depthTest:false,depthWrite:false}),0,0,-1.15)
commBoard.renderOrder=88
let radioPaint=''
function paintComms(r,team,t,time){
 const brief=!crewOpen,mark=r.mark,p=t?.people[role]
 const dist=mark&&p?Math.ceil(Math.hypot(mark.x-p.x,mark.y-p.y,mark.z-p.z)):0
 const rows=roles.map(seat=>[seat,team.includes(seat)?r.ready[seat]?'READY':'WAITING':'OPEN',!team.includes(seat)?'':t?t.people[seat].ride?'ROVER':t.people[seat].low?'CROUCHED':t.phase.toUpperCase():r.deck[seat]?r.deck[seat].low?'CROUCHED':'ON DECK':'SEATED'])
 const key=JSON.stringify([brief,rows,r.seq,callIndex,dist,!!mark,!!session,role,battle.ore])
 if(key===radioPaint)return
 radioPaint=key
 const g=commCanvas.getContext('2d')
 g.clearRect(0,0,720,484)
 function label(txt,x,y,size,color='#ebf7ff'){
  g.fillStyle=color;g.font='bold '+size+'px monospace';g.fillText(txt,x,y)
 }
 const report=mark?'Rally • '+mark.seat+' • '+dist+' m':r.log[0]?r.log[0].seat+'  /  '+r.log[0].msg:'Crew channel open'
 g.fillStyle='rgba(4,18,35,.94)';g.fillRect(0,0,720,brief?64:484)
 g.fillStyle='#6cebdd';g.fillRect(0,0,6,brief?64:484)
 if(brief)label(report,24,43,31,'#ffcf79')
 else{
  label('CREW  /  '+team.length+' OF 3',28,48,32,'#80f9df')
  label('ORE  '+battle.ore,539,47,27,'#ffc56b')
  rows.forEach(([seat,status,job],i)=>{
   const y=100+i*56
   g.fillStyle=i%2?'#122d40':'#102639';g.fillRect(18,y-35,684,50)
   label(seat.toUpperCase()+(seat===role?' • YOU':''),30,y,26,crewColors[i])
   label(job,315,y,23);label(status,550,y,24,status==='READY'?'#82ffb8':'#acbfd8')
  })
  label(report,28,285,30,'#ffcf79')
  if(mark&&r.log[0])label(r.log[0].seat+' / '+r.log[0].msg,28,323,23)
  else if(r.log[1])label(r.log[1].seat+' / '+r.log[1].msg,28,323,23,'#acc2d6')
  g.fillStyle='#17485b';g.fillRect(21,345,678,66)
  const title=callIndex===0&&r.ready[role]?'Stand by':calls[callIndex]||'Pause'
  label('‹  '+title.toUpperCase()+'  ›',41,390,33,'#91fff4')
  label(session?'Stick select   A send   B close':'A / D select    Enter send    Tab close',26,458,26)
 }
 commTexture.needsUpdate=true
}
function drawRadio(time,dt){
 const r=peer&&s.teamOps,team=crewList(),t=s.nav?.trip
 if(!r||paused)crewOpen=false
 $('readyCrew').hidden=!r
 $('radio').hidden=!r
 for(const id of ['prevCall','nextCall','sendCall'])$(id).hidden=!crewOpen
 $('radio').textContent=crewOpen?'Close crew':'Crew'
 commBoard.visible=rally.visible=false
 remoteSuits.forEach(({avatar,tag},i)=>{
  const seat=roles[i],pose=r?.deck[seat],other=r&&seat!==role&&team.includes(seat)&&(!paused||session)
  const onDeck=other&&pose&&deckAllowed(s.nav)
  const field=other&&t?.phase==='outside'
  tag.visible=!!(field||onDeck)
  if(onDeck){
   seats[i].mate.visible=false
   const a=avatar.visible?Math.min(1,dt*14):1
   avatar.position.lerp(new T.Vector3(pose.x,0,pose.z),a)
   avatar.rotation.y=pose.yaw+Math.PI
   bendSuit(avatar,pose.low?1:0)
   tag.position.copy(avatar.position);tag.position.y=pose.low?1.72:2.2
  }else if(field){
   const p=t.people[seat]
   tag.position.set(p.x,p.y+(p.ride?2.74:p.low?1.8:2.24),p.z)
  }
  avatar.visible=!!onDeck
  if(tag.visible)tag.quaternion.copy(rig.quaternion)
 })
 if(!r)return
 $('readyCrew').textContent=(r.ready[role]?'Stand by':'Ready')+' • '+team.filter(k=>r.ready[k]).length+'/'+team.length
 if(r.mark&&t?.phase==='outside'){
  const m=r.mark
  rally.visible=true;rally.position.set(m.x,m.y+2.65,m.z);rally.quaternion.copy(rig.quaternion)
  diamond.rotation.y=time*.002;rallyText('REGROUP')
 }
 if(r.seq!==localEvent){localEvent=r.seq;noticeUntil=time+4200}
 if(paused||s.nav?.sequence||(!crewOpen&&!r.mark&&time>noticeUntil))return
 commBoard.visible=true
 const a=session?1:cam.aspect,k=Math.min(1,a)
 const w=(crewOpen?.79:.68)*k
 commBoard.scale.setScalar(w)
 commBoard.position.set(session||a<1.18?0:-.82*a+w*.56,crewOpen?.07:.58-.3*w,-1.15)
 paintComms(r,team,t,time)
}

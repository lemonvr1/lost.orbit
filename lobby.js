let remoteTeam=[]
// PeerJS handles signaling. Each guest has one direct channel to the pilot.
let peer=null,link=null,crew=new Map(),role='Pilot',room='',syncTime=0,remoteHold=true,solo=null
const roles=['Pilot','Gunner','Captain']
function info(t){$('info').textContent=t}
function roster(){return ['Pilot',...Array.from(crew.values())]}
function leave(msg='Solo flight ready'){
 resetRadio()
 const old=peer
 peer=null;link=null;crew.clear();room='';role='Pilot'
 old?.destroy()
 if(solo){({s,battle,fast}=solo);solo=null}
 $('lobby').hidden=false;$('leave').hidden=true;$('reset').disabled=false
 $('start').disabled=$('vr').disabled=false
 $('start').textContent='Solo flight';info(msg)
 walking=deckLow=false;rig.position.set(0,1.6,0);rig.rotation.y=0;lastUI=''
 $('boost').textContent='Boost';$('deck').textContent='Deck'
 rig.position.x=0
 menu(true)
}
function connect(host){
 const code=host?Array.from(crypto.getRandomValues(new Uint8Array(6)),n=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[n%32]).join(''):$('code').value.trim().toUpperCase()
 if(!/^[A-Z2-9]{6}$/.test(code))return info('Enter the six characters from the pilot.')
 if(peer)return
 meter=newMeter();resetRadio();walking=deckLow=false;rig.position.set(0,1.6,0);rig.rotation.y=0
 room=code;role=host?'Pilot':$('seat').value
 solo={s,battle,fast};s=fresh();s.teamOps=teamState();if($('mode').value==='campaign')s.nav=campaignStart();else if($('mode').value==='solar')s.nav=initNav();battle=sortie();fast=timer=0;uiMode()
 $('mode').disabled=true;$('lobby').hidden=true;$('leave').hidden=false;$('reset').disabled=true
 $('start').disabled=$('vr').disabled=true
 info('Connecting…')
 if($('relay').value.trim())return relayRoom(host,$('relay').value.trim())
 const id='lostorbit-flight1-'+room
 const p=peer=new Peer(host?id:undefined,{debug:0})
 const fail=msg=>{if(peer===p)leave(msg)}
 const timeout=setTimeout(()=>{if(peer===p&&$('start').disabled)fail('Connection timed out. Check the code and network.')},20000)
 function ready(){
  clearTimeout(timeout)
  $('start').disabled=$('vr').disabled=false
  $('start').textContent=host?'Launch crew':'Board ship'
  info('Room '+room+'  •  '+role+'  •  '+roster().join(' / '))
 }
 p.on('error',e=>fail('Connection failed ('+e.type+'). Try another room or network.'))
 p.on('open',()=>{
  if(p!==peer)return
  if(host)return ready()
  const c=link=p.connect(id,{reliable:true,metadata:{role}})
  c.on('data',data=>{
   if(peer!==p)return
   if(data.error)return fail(data.error)
   if(!data.battle)return
   if($('start').disabled)ready()
   if(!applyFrame(data))return
   info('Room '+room+'  •  '+role+'  •  '+data.team.join(' / '))
  })
  c.on('close',()=>fail('Pilot disconnected. Solo save restored.'))
  c.on('error',()=>fail('Lost connection to pilot.'))
 })
 p.on('connection',c=>{
  if(!host||peer!==p)return c.close()
  c.on('open',()=>{
   const seat=c.metadata?.role
   if(!roles.slice(1).includes(seat)||roster().includes(seat)){
    c.send({error:'Seat unavailable. Choose another seat.'})
    return setTimeout(()=>c.close(),600)
   }
   crew.set(c,seat);ready();sync()
   c.on('data',cmd=>{if(crew.has(c))receiveInput(seat,cmd)})
   const drop=()=>{if(peer===p&&crew.delete(c)){clearSeat(seat);ready();sync()}}
   c.on('close',drop);c.on('error',drop)
  })
 })
}
function sync(){
 if(!peer||link)return
 const data=snapshot()
 if(peer.broadcast)return peer.broadcast(data)
 for(const c of crew.keys())if(c.open&&!(c.dataChannel?.bufferedAmount>32000))c.send(data)
}
$('host').onclick=()=>connect(true)
$('join').onclick=()=>connect(false)
$('leave').onclick=()=>leave()

function relayRoom(host,base){
 let socket
 try{
  const u=new URL(base)
  if(u.protocol!=='wss:'&&!(u.protocol==='ws:'&&['127.0.0.1','localhost'].includes(u.hostname)))throw Error()
  socket=new WebSocket(base.replace(/\/$/,'')+'/'+room+'/'+role)
 }catch{return leave('Use a valid secure relay address.')}
 const p=peer={destroy:()=>socket.close()}
 if(!host)link=socket
 const timeout=setTimeout(()=>{if(peer===p&&$('start').disabled)leave('Relay timed out.')},20000)
 socket.onclose=e=>{if(peer===p)leave(e.reason||'Relay closed. Check your connection.')}
 socket.onmessage=e=>{
  if(peer!==p)return
  const data=JSON.parse(e.data)
  if(host&&data.packet)return receiveInput(data.role,data.packet)
  if(!data.battle){
   remoteTeam=data.team
   if(host){
    for(const seat of crew.values())if(!data.team.includes(seat))clearSeat(seat)
    crew.clear()
    for(const r of data.team.slice(1))crew.set(r,r)
   }
   info('Room '+room+'  •  '+role+'  •  '+data.team.join(' / '))
   if(!host)return
  }else if(!host){
   if(!applyFrame(data))return
  }
  clearTimeout(timeout)
  $('start').disabled=$('vr').disabled=false
  $('start').textContent=host?'Launch crew':'Board ship'
 }
 p.broadcast=data=>{if(socket.readyState===1&&socket.bufferedAmount<32000)socket.send(JSON.stringify(data))}
}

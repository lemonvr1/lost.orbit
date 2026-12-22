// Optional private relay. Serve behind HTTPS termination for Pages clients.
const {WebSocketServer}=require('ws')
const server=new WebSocketServer({port:Number(process.env.PORT||9122),maxPayload:32768})
const rooms=new Map()
server.on('connection',(socket,req)=>{
 const [,code,role]=req.url.split('/')
 const send=o=>socket.send(JSON.stringify(o))
 if(!/^[A-Z2-9]{6}$/.test(code)||!['Pilot','Gunner','Captain'].includes(role))return socket.close(4000,'Invalid room')
 let room=rooms.get(code)
 if(!room&&role==='Pilot'){room=new Map();rooms.set(code,room)}
 if(!room||room.has(role))return socket.close(4000,'Room unavailable or seat taken')
 room.set(role,socket)
 const roster=()=>room.forEach(c=>c.send(JSON.stringify({team:[...room.keys()]})))
 roster()
 socket.on('message',buf=>{
  if(role==='Pilot'){
   for(const [seat,client] of room)if(seat!=='Pilot'&&client.bufferedAmount<32000)client.send(buf.toString())
  }else if(buf.length<800){
   try{
    const packet=JSON.parse(buf.toString())
    if(packet.type==='input')room.get('Pilot')?.send(JSON.stringify({role,packet}))
   }catch{}
  }
 })
 socket.on('error',()=>socket.terminate())
 socket.on('close',()=>{
  room.delete(role)
  if(role==='Pilot'){
   rooms.delete(code)
   room.forEach(client=>client.close(4001,'Pilot left'))
  }else roster()
 })
})

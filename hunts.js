// Only the pilot advances the encounter. All timings are simulation seconds.
const hunts=[
 {name:'Space Leviathan',hp:48,color:0x60ffe0,moves:['Breach','Tail sweep','Vortex'],prize:12},
 {name:'Prism Manta',hp:26,color:0xf590ff,moves:['Tail sweep','Dive'],prize:5},
 {name:'Hollow Jelly',hp:32,color:0x97caff,moves:['Vortex','Bloom'],prize:6},
 {name:'Ironclaw',hp:36,color:0xffb54c,moves:['Pincer','Breach'],prize:7},
 {name:'Crown Mothership',hp:54,color:0xff685b,moves:['Grid','Dive','Bloom','Pincer'],prize:15}
]
function newHunt(id){
 const max=hunts[id].hp
 return {id,max,hp:max,phase:1,time:0,count:0,mode:'select',move:'',left:0,x:0,y:0,tx:0,ty:0}
}
function startHunt(h){
 h.mode='open';h.left=3
}
function pulseHunt(h,b){
 if(h.mode==='select'||h.mode==='won'||b.fire>0||b.hp<=0)return
 const open=h.mode==='open'
 b.fire=b.power===3?.34:.55;b.beam=.16
 h.hp=Math.max(0,h.hp-(open?2:1))
 if(!h.hp){h.mode='won';h.left=2;return}
 h.phase=h.hp>h.max*2/3?1:h.hp>h.max/3?2:3
}
function threat(h,s){
 const x=s.x-h.tx,y=s.y-h.ty
 switch(h.move){
  case 'Tail sweep':return Math.abs(y)<2.8
  case 'Dive':return Math.abs(x)<3.5
  case 'Pincer':return Math.abs(s.x)>2
  case 'Vortex':return Math.hypot(s.x,s.y)<5
  case 'Bloom':return Math.hypot(s.x,s.y)>3.4
  case 'Grid':return Math.abs(x)<3||Math.abs(y)<2
  default:return Math.hypot(x,y)<4.8
 }
}
function hintHunt(h){
 const side=h.tx>0?'LEFT':'RIGHT',up=h.ty>0?'DOWN':'UP'
 return ({'Tail sweep':up,Dive:side,Pincer:'CENTER X',Vortex:'MOVE OUT',Bloom:'CENTER',Grid:up+' + '+side})[h.move]||side
}
function stepHunt(h,b,s,dt,dx,dy,hit,notify){
 if(h.mode==='select')return
 h.time+=dt;h.left-=dt
 for(const k of ['flash','beam','fire'])b[k]=Math.max(0,b[k]-dt)
 if(h.mode==='won')return h.left<=0?'win':null
 b.shield=Math.min(40,b.shield+dt*(b.power===2?2.6:.5))
 const speed=b.power===1?13:9
 const pull=h.mode==='warn'&&h.move==='Vortex'?1-dt*.7:1
 s.x=Math.max(-10,Math.min(10,s.x*pull+dx*speed*dt))
 s.y=Math.max(-6,Math.min(6,s.y*pull+dy*speed*dt))
 const lock=h.mode==='warn'
 h.x+=((lock?h.tx:Math.sin(h.time*.88)*7)-h.x)*dt*2
 h.y+=((lock?h.ty:Math.cos(h.time*1.3)*3)-h.y)*dt*2
 if(h.left>0)return
 if(lock){
  if(threat(h,s)){
   hit(b,24+h.phase*5);notify('IMPACT',120)
   if(!b.hp)return 'loss'
  }else notify('EVADED',710)
  h.mode='open';h.left=2.65-h.phase*.42
 }else{
  const moves=hunts[h.id].moves
  h.move=moves[h.count++%moves.length]
  h.tx=s.x;h.ty=s.y;h.left=2.65-h.phase*.35;h.duration=h.left
  h.mode='warn';notify(h.move.toUpperCase(),210)
 }
}
if(typeof module!=='undefined')module.exports={hunts,newHunt,startHunt,pulseHunt,stepHunt,threat,hintHunt}

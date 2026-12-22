// Prices per unit. Each local exchange buys back at a two-credit spread.
const exchanges={
 Earth:['Port Dawn',5,14,11,8],
 Mars:['Red Mesa',14,8,6,5],
 Titan:['Amber Reach',16,5,14,7],
 Hearth:['Orchard',4,13,18,10],
 'Earth orbit':['Meridian',8,10,7,9],
 'Saturn orbit':['Halo Nine',18,8,12,12],
 'Hearth orbit':['Farpoint',9,17,10,13]
}
const goods=['Produce','Coolant','Circuits','Ore']
function wallet(){
 return {credits:60,hold:[0,0,0],trades:0}
}
function offers(location,w,b,s){
 const list=[],prices=exchanges[location]
 for(let i=0;i<4;i++){
  const count=i===3?b.ore:w.hold[i],price=prices[i+1]
  for(const buy of [true,false]){
   const cost=buy?price:2-price
   const limit=buy?i<3&&w.hold.reduce((a,v)=>a+v,0)>=8?'HOLD FULL':'':!count?'NONE ABOARD':''
   list.push({name:(buy?'Buy ':'Sell ')+goods[i],cost,limit,count,i,buy})
  }
 }
 list.push({name:'Repair hull + wing',cost:20,limit:b.hp>=100&&b.wing?'HULL INTACT':''},
 {name:'Restore drive +10',cost:14,limit:s.cap>=100?'DRIVE FULL':''},
 {name:'Recharge shields',cost:8,limit:b.shield>=40?'SHIELD FULL':''})
 return list
}
function purchase(location,w,b,s,index){
 const item=offers(location,w,b,s)[index]
 if(!item)return 'SELECT AN ITEM'
 if(item.limit)return item.limit
 if(item.cost>w.credits)return 'NEED MORE CREDITS'
 if(index<8){
  const change=item.buy?1:-1
  if(item.i===3)b.ore+=change
  else w.hold[item.i]+=change
 }else if(index===8){b.hp=100;b.wing=true}
 else if(index===9){s.cap=Math.min(100,s.cap+10);s.energy=s.cap}
 else b.shield=40
 w.credits-=item.cost;w.trades++
 return 'TRADE COMPLETE'
}
if(typeof module!=='undefined')module.exports={exchanges,wallet,offers,purchase}

function selectHunt(){
 if(link||paused)return
 const n=s.nav,r=n?.belt
 if(r?.hunt?.mode==='select'){
  r.hunt=newHunt((r.hunt.id+1)%hunts.length);save();return
 }
 if(!canRun())return
 if(n.anchor<=0||singular(n.anchor)||n.drive||n.boost){signal('HOLD PLANET ORBIT',160);return}
 n.belt={hunt:newHunt(0)};chart=false;battle.warp=false
 s.x=s.y=0;battle.fire=battle.beam=0;lastUI='';save()
}
function acceptHunt(){
 const h=s.nav?.belt?.hunt
 if(link||paused||h?.mode!=='select')return
 startHunt(h);signal('CONTACT',330);save()
}
function finishHunt(result){
 const n=s.nav,h=n.belt.hunt
 if(result==='win'){
  n.trophies??=[]
  const first=!n.trophies.includes(h.id)
  if(first)n.trophies.push(h.id)
  const reward=first?hunts[h.id].prize:2
  battle.ore+=reward;battle.kills++
  battle.hp=Math.min(100,battle.hp+25);battle.shield=40
  if(battle.hp>=50)battle.wing=true
  signal('VICTORY  +'+reward+' ORE',820)
 }else if(result==='loss'){
  n.dead=true;n.lostInField=true;signal('SHIP LOST',90)
 }else signal('BACK IN ORBIT',340)
 n.belt=null;battle.beam=battle.flash=battle.fire=0
 s.x=s.y=0;lastUI='';save()
}
function huntHud(line,h){
 const spec=hunts[h.id],select=h.mode==='select',win=h.mode==='won',warning=h.mode==='warn'
 const danger=warning&&threat(h,s),color=danger?'#ff977b':'#79ffdf'
 const book=s.nav.trophies||[]
 line(spec.name.toUpperCase(),24,48,'#92edff',39)
 if(select){
  line('CONTACT 0'+(h.id+1)+' / 05     '+(book.includes(h.id)?'CLEARED':'NEW')+'     '+book.length+' / 5 WON',24,101,'#ffcb72',32)
  line(spec.moves.join('   /   '),24,154)
  line('HULL '+Math.ceil(battle.hp)+'    REWARD +'+(book.includes(h.id)?2:spec.prize)+' ORE',24,208,'#a9cdf0',32)
  line(link?'Waiting for pilot':session?'RT Next     A Engage     B Exit':'X Next     Enter Engage     K Exit',24,266,'#74ffdf',30)
 }else{
  line(win?'CONTACT CLEARED':'PHASE '+h.phase+'    '+h.hp+' / '+h.max+'    '+(warning?'ARMORED':'EXPOSED ×2'),24,100,'#ffc576',34)
  line('HULL '+Math.ceil(battle.hp)+'    SHIELD '+Math.ceil(battle.shield)+'    '+powers[battle.power].toUpperCase(),24,153,'#daeeff',31)
  line(win?'RETURNING TO ORBIT':warning?h.move.toUpperCase()+'   '+(danger?hintHunt(h):'SAFE')+'   '+h.left.toFixed(1)+'s':'PULSE NOW    '+h.left.toFixed(1)+'s',24,207,color,35)
  line(session?'Stick Move    RT Pulse    Y Power    B Exit':'WASD Move    F Pulse    C Power    K Exit',24,264,'#8acade',28)
 }
 tex.needsUpdate=true
}
function huntButtons(){
 const h=s.nav?.belt?.hunt,select=h?.mode==='select'
 $('hunt').hidden=!!link||(!select&&!canRun())
 $('hunt').textContent=select?'Next contact':'Bosses'
 $('engage').hidden=!!link||!select
 if(!h)return
 $('salvage').hidden=!!link||h.mode==='won'
 $('salvage').textContent=select?'Exit':'Withdraw'
 $('power').hidden=select||role==='Gunner'
 $('pulse').hidden=select||role==='Captain'
 $('help').textContent=select?'Select a contact   ·   Pilot confirms the encounter':'Red marker means danger   ·   Move until it turns green   ·   Pulse when exposed'
}
$('hunt').onclick=selectHunt
$('engage').onclick=acceptHunt

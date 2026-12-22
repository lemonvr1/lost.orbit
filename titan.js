// Amber dunes and distant dark lakes frame the Titan survey site.
const titanSite=group(site)
const lakeMat=new T.MeshStandardMaterial({color:0x183449,metalness:.32,roughness:.22})
for(let j=0;j<3;j++){
 const lake=mesh(titanSite,new T.CircleGeometry(1,52),lakeMat,-24+j*20,-.36,-34-j*6)
 lake.rotation.x=-Math.PI*.5;lake.scale.set(8+j*2,4+j*1.7,1)
}
const vault=group(titanSite)
vault.position.set(0,heightAt({name:'Titan',id:titanID},0,-26),-26)
box(vault,0,.28,0,2.2,.54,1.45,ink,true)
box(vault,0,.57,0,2.32,.12,1.52,steel,true)
box(vault,0,.26,.74,1.86,.11,.035,cyan)
const shard=mesh(vault,new T.OctahedronGeometry(.43),material(cyan),0,1.13,0)
const glow=hoop(vault,.68,.04,cyan);glow.position.y=1.16
function titanVisual(){
 const t=s.nav?.trip
 titanSite.visible=t?.id===titanID&&!t.eva
 if(!titanSite.visible)return
 vault.visible=!s.nav.titanCache
 shard.rotation.y=t.time*1.7
 glow.rotation.y=Math.sin(t.time)*.6
 // Make the rings visible above the haze in this stylized version of Titan.
 parentRing.material.fog=false
 if(parentPlanet.material.fog) {
  parentPlanet.material=parentPlanet.material.clone()
  parentPlanet.material.fog=false
 }
}

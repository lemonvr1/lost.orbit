// Local scenic layers share the existing landing, rover and sample simulation.
const landscapes=Array.from({length:6},()=>group(site))
const [shoal,frost,meadow,caldera,grove,ruins]=landscapes
function batchLand(root,geometry,color,count,position,glowing=false){
 const mat=glowing?material(color):new T.MeshStandardMaterial({color,flatShading:true})
 const batch=new T.InstancedMesh(geometry,mat,count)
 const pose=new T.Object3D()
 for(let i=0;i<count;i++){
  const [x,y,z,w,h,d,a=0]=position(i)
  pose.position.set(x,y,z);pose.scale.set(w,h,d);pose.rotation.set(0,i*.51,a)
  pose.updateMatrix();batch.setMatrixAt(i,pose.matrix)
 }
 batch.frustumCulled=false;root.add(batch)
 return batch
}
function around(i,offset=0){
 const a=i*2.39996+offset,r=14+((i*43)%55)
 const x=Math.cos(a)*r
 return [Math.abs(x)<5?Math.sign(x||1)*6:x,Math.sin(a)*r]
}
const water=mesh(shoal,new T.PlaneGeometry(210,210,76,76),new T.ShaderMaterial({
 uniforms:{clock8},vertexShader:`uniform float clock8;varying float h;void main(){vec3 p=position;
 h=sin(p.x*1.87+clock8)*.3+cos(p.y*1.56-clock8)*.34+sin(p.x*.7+p.y*.85+clock8)*.36;
 p.z+=h*.09;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
 fragmentShader:`varying float h;void main(){gl_FragColor=vec4(mix(vec3(.025,.22,.34),vec3(.44,.95,.97),smoothstep(-1.,1.,h)),1.);}`
}),0,.13,0)
water.rotation.x=-Math.PI/2
const wave=group(shoal)
batchLand(wave,new T.IcosahedronGeometry(1,1),0x33879d,50,i=>[i*3-75,1,-4*Math.cos(i*.62),7,12+Math.cos(i*.52)*3,6])
batchLand(wave,new T.IcosahedronGeometry(1,0),0xe1ffff,50,i=>[i*3-75,12+Math.cos(i*.52)*3,-4*Math.cos(i*.62),5,1.6,4])
batchLand(frost,new T.ConeGeometry(1,1,5),0x9fe6ff,110,i=>{
 const [x,z]=around(i),h=2+i%12
 return [x,h*.38,z,1+i%3,h,1.9,.45*Math.sin(i)]
})
batchLand(meadow,new T.ConeGeometry(1,1,7),0x1a7560,110,i=>{
 const [x,z]=around(i),h=4+i%5
 return [x,heightAt({id:haven},x,z)+h*.41,z,1.9,h,1.9]
})
for(let j=0;j<3;j++){
 oval(meadow,19+j*9,2,-26,5,4,5,white)
 box(meadow,19+j*9,2,-21.6,5,.88,.3,0x24445a)
}
batchLand(caldera,new T.CylinderGeometry(.46,1,1,9),0x403344,22,i=>{
 const a=i*2.4;return [64*Math.cos(a),5,64*Math.sin(a),11,12+i%8,11]
})
batchLand(caldera,new T.CylinderGeometry(1,1,1,14),0xff6722,85,i=>{
 const [x,z]=around(i);return [x,heightAt({id:lava},x,z)+.09,z,2.2,.12,2]
},true)
for(const cap of [false,true])batchLand(grove,cap?new T.IcosahedronGeometry(1,1):new T.CylinderGeometry(.13,.35,1,7),cap?0x5bf7ed:0x674ab5,110,i=>{
 const [x,z]=around(i),h=3+Math.sin(i)*2,y=heightAt({id:forest},x,z)
 return cap?[x,y+h,z,1.4,.61,1.4]:[x,y+h*.5,z,1,h,1]
},cap)
for(let j=0;j<6;j++){
 const z=-12-j*9
 for(const d of [-1,1])box(ruins,d*6,3.1,z,1.7,10,1.7,0x705145,true)
 box(ruins,0,8.2,z,14,1.45,2,0x835e48,true)
 box(ruins,0,8.25,z+1.03,9,.14,.1,gold)
}
const distantLens=mesh(site,new T.PlaneGeometry(65,65),blackMaterial,34,28,-86)
distantLens.material=blackMaterial
function drawWorlds(){
 const t=s.nav?.trip
 const id=t&&!t.eva&&!t.wreck?t.id:-1
 for(let i=0;i<landscapes.length;i++)landscapes[i].visible=id===i+ocean
 distantLens.visible=id>=ocean&&id<=desert
 if(!distantLens.visible)return
 backdrop.visible=false
 rocks.visible=id===ice||id===lava||id===desert
 const color=[0x80c9dc,0xa1bbd4,0x74bce7,0xb94423,0x190f38,0xd1945e][id-ocean]
 sky.visible=id===forest
 scene.background.set(color);airFog.color.set(color)
 airFog.near=42;airFog.far=108;scene.fog=airFog
 wave.position.z=-84+14*Math.sin(clock8.value*.24)
}

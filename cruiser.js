// 24 m span. Forward is -Z. Share this hull between the landing site and flyby.
function buildCruiser(root){
 const shell=enamelFor(0xb8cbd9),trim=enamelFor(0x324968),shield=enamelFor(0x152639),amber=enamelFor(0xef942e)
 const blue=material(0x68efff),nav=material(0xff903a)
 const cub=(p,x,y,z,w,h,d,m)=>part(p,x,y,z,w,h,d,m)
 function bodySection(p,z0,z1,w,h,tail,high,mat){
  const v=[],indices=[]
  for(const [z,r,s] of [[z0,w,h],[z1,tail,high]]){
   for(const [x,y] of [[-.68,1],[.68,1],[1,.38],[1,-.57],[.7,-1],[-.7,-1],[-1,-.57],[-1,.38]])v.push(r*x,s*y,z)
  }
  for(let i=0;i<8;i++){const j=(i+1)%8;indices.push(i,i+8,j,j,i+8,j+8)}
  for(let i=1;i<7;i++)indices.push(0,i,i+1,8,i+9,i+8)
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setIndex(indices);geo.computeVertexNormals()
  return mesh(p,geo,mat,0,0,0)
 }
 bodySection(root,-9,-5,2.5,1.25,4.7,2.32,shell)
 bodySection(root,-5,6,4.72,2.32,4.9,2.32,shell)
 bodySection(root,6,9,4.91,2.33,3.6,1.72,trim)
 bodySection(root,-8.7,-4.1,2.36,.42,3.65,.91,shield).position.y=1.1
 cub(root,0,1.09,-8.76,4.4,.48,.09,blue)
 cub(root,0,-.35,-9.03,2.75,1.68,.12,trim)
 cub(root,0,.13,-9.12,2.31,.11,.03,blue)
 const engines=[]
 for(const d of [-1,1]){
  cub(root,d*3.4,0,.4,1,4.81,9,trim)
  for(let i=0;i<6;i++)cub(root,d*4.87,.62,i*1.6-4, .23,.41,.9,blue)
  const wing=group(root);wing.position.set(d*7,-.32,1.6);wing.rotation.y=-d*.34;wing.rotation.z=.11*d
  cub(wing,0,0,0,10.1,.74,5.6,trim)
  cub(wing,.3*d,.35,0,8.7,.19,4.8,shell)
  cub(wing,3.45*d,.47,0,.63,.08,4.84,amber)
  cub(wing,4.99*d,.34,.2,.24,1.48,5.95,shield)
  cub(wing,d*5.1,.91,-2.42,.18,.18,1.11,d>0?nav:blue)
  const pod=group(root);pod.position.set(d*5.63,.05,3.2)
  bodySection(pod,-5.6,4.9,.92,.95,1.63,1.76,trim)
  bodySection(pod,1.7,2.4,1.51,1.54,1.56,1.59,amber)
  cub(pod,0,2.06,2.82,.38,3.69,2.63,shell).rotation.x=.43
  const nozzle=mesh(pod,new T.CylinderGeometry(1.25,1.5,1.84,16),shield,0,0,5.37)
  nozzle.rotation.x=Math.PI/2
  const rim=hoop(pod,1.08,.117,cyan);rim.position.z=6.32
  const jet=mesh(pod,new T.ConeGeometry(.91,3.65,16),new T.MeshBasicMaterial({color:cyan,transparent:true,opacity:.53,depthWrite:false}),0,0,8.08)
  jet.rotation.x=Math.PI/2;engines.push(jet)
  for(const z of [-4.2,4.1]){
   cub(root,d*3,-2.68,z,.46,1.75,.51,trim)
   cub(root,d*3,-3.5,z,1.55,.3,1.9,shield)
  }
 }
 for(let i=0;i<5;i++)cub(root,0,2.36,1.6+i*.74,3.5,.12,.34,trim)
 cub(root,0,0,9.1,4.35,1.9,.2,shield)
 for(let i=-2;i<=2;i++)cub(root,i*.76,0,9.25,.39,1.36,.14,blue)
 return engines
}

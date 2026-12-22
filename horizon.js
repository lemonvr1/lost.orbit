// Geometry in a fixed orbital frame. The disc never billboards to a viewer.
// Thin disc and an analytic secondary image on the photon shell, per eye.
const diskTime={value:0}
function vesperModel(parent){
 const field=group(parent)
 field.rotation.set(.235,-.17,.16,'ZXY')
 const black=mesh(field,new T.SphereGeometry(164,64,36),material(0x010106),0,0,0)
 const vert=`
 varying vec3 loc; varying vec3 eye;
 void main(){
   loc=position;
   mat3 basis=mat3(modelViewMatrix);
   eye=(-modelViewMatrix[3].xyz*basis)/dot(basis[0],basis[0]);
   gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
 }`
 const gas=`
 varying vec3 loc; varying vec3 eye; uniform float t;
 float wave(float r,float a){
  float p=a-t*(.11+1.14/(r*r));
  float bend=r+.011*sin(5.*p+r*19.)+.004*sin(11.*p-r*43.);
  return .63+.13*sin(94.*bend+sin(3.*p))+.11*sin(207.*bend-2.*p)+.08*sin(373.*bend+p)+.12*cos(37.*bend-4.*p);
 }
 vec3 glow(float x){
   return vec3(1.55*x,.24*x+.46*x*x,.058*x+.32*x*x*x);
 }`
 const shell=new T.ShaderMaterial({uniforms:{t:diskTime},transparent:true,depthWrite:false,vertexShader:vert,
 fragmentShader:gas+`
 void main(){
   vec3 dir=normalize(loc-eye);
   vec3 foot=eye-dir*dot(dir,eye);
   float b=length(foot)/164.;
   if(b<.997)discard;
   float a=atan(foot.z,foot.x);
   float e=abs(normalize(eye).y);
   float h=abs(foot.y)/164.;
   float edge=exp(-abs(b-1.012)*125.);
   float bend=b-.105*h*(1.-e);
   float w=wave(bend*1.82,a+foot.y*.008);
   float flux=.66*exp(-abs(bend-1.125)*9.)*w+edge*1.36;
   flux+=exp(-abs(b-1.03)*4.8)*.29;
   vec3 light=glow(flux*1.35)+vec3(.3,.16,.08)*exp(-abs(b-1.)*8.);
   gl_FragColor=vec4(light,smoothstep(.002,.22,flux)*smoothstep(.998,1.003,b));
 }`})
 const arch=mesh(field,new T.SphereGeometry(298,72,42),shell,0,0,0)
 arch.renderOrder=2
 const gasMat=new T.ShaderMaterial({uniforms:{t:diskTime},transparent:true,depthWrite:false,side:T.DoubleSide,vertexShader:vert,
 fragmentShader:gas+`
 void main(){
   float b=length(loc.xy)/164.;
   float a=atan(loc.y,loc.x);
   float hot=wave(b,a);
   vec3 ray=normalize(eye-loc);
   float shift=dot(ray,normalize(vec3(-loc.y,loc.x,0.)));
   float rim=smoothstep(1.205,1.32,b)*(1.-smoothstep(1.55,3.19,b));
   float energy=(.54+hot*1.05)*rim*(1.+.26*shift);
   float v=energy*(.76+.32*exp(-abs(b-1.54)*6.));
   gl_FragColor=vec4(glow(v),clamp(energy*1.28,0.,.985));
 }`})
 gasMat.forceSinglePass=true
 const ring=mesh(field,new T.RingGeometry(197,524,160,3),gasMat,0,0,0)
 ring.rotation.x=-Math.PI/2;ring.renderOrder=3
 // Finite thickness lets an edge-on viewer see moving gas.
 const motes=new T.BufferGeometry(),a=[]
 for(let i=0;i<2600;i++){
  const angle=i*2.399963,r=219+((i*13.112)%281)
  a.push(r*Math.cos(angle),Math.sin(i*69.2)*5+Math.cos(i*23)*4,r*Math.sin(angle))
 }
 motes.setAttribute('position',new T.Float32BufferAttribute(a,3))
 const mist=new T.Points(motes,new T.PointsMaterial({size:2.5,color:0xffbd75,transparent:true,opacity:.42,depthWrite:false,blending:T.AdditiveBlending}))
 mist.renderOrder=4;field.add(mist)
 field.userData.mist=mist
 return field
}

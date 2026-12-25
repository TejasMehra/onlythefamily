import {software} from './software.js'
import * as T from 'three'

// World coordinates are metres. The camera stays at the threshold.
const scene=new T.Scene(), cam=new T.PerspectiveCamera(53,674/701,.035,24)
cam.position.y=1.27
let renderer,cpu=false
const V=T.Vector3, PI=Math.PI
let seed=37
const rand=()=>((seed=seed*16807%2147483647)/2147483647)
function surface(mask){
 const c=document.createElement('canvas');c.width=c.height=512
 const p=c.getContext('2d')
 p.fillStyle=mask?'#c6beb0':'#271e1c';p.fillRect(0,0,512,512)
 for(let i=0;i<32000;i++){
  p.fillStyle=rand()>.48?'#02000019':'#ffecc710'
  p.fillRect(rand()*512,rand()*512,rand()*4,rand()*6)
 }
 for(let i=0;i<(mask?98:1100);i++){
  let x=rand()*512,y=rand()*512
  p.beginPath();p.moveTo(x,y)
  for(let j=0;j<12;j++){x+=rand()*6-3;y+=rand()*6;p.lineTo(x,y)}
  p.strokeStyle=mask?'#28100948':'#81393238';p.lineWidth=rand()*1.7;p.stroke()
 }
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace
 return tex
}
function material(map,roughness,bumpScale){return new T.MeshStandardMaterial({map,roughness,bumpMap:map,bumpScale})}
const flesh=material(surface(false),.32,.012),ivory=material(surface(true),.54,.005)
const bone=new T.MeshStandardMaterial({color:0xb29c78,roughness:.46})
const black=new T.MeshStandardMaterial({color:0x040203,roughness:.55})
const gum=new T.MeshStandardMaterial({color:0x410f0c,roughness:.31})
const pupil=new T.MeshBasicMaterial({color:0xffecd6})
const sphere=new T.SphereGeometry(1,24,18),cone=new T.ConeGeometry(1,1,9)
function joint(parent,x=0,y=0,z=0){
 const o=new T.Group();parent.add(o);o.position.set(x,y,z);return o
}
function mesh(parent,geo,m,x=0,y=0,z=0){
 const o=new T.Mesh(geo,m);parent.add(o);o.position.set(x,y,z);return o
}
function shape(parent,m,x,y,z,w,h,d,geo=sphere){
 const o=mesh(parent,geo,m,x,y,z);o.scale.set(w,h,d);return o
}
function tendon(parent,points,r,m=flesh){
 return mesh(parent,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(q=>new V(...q))),14,r,6,false),m)
}
const root=joint(scene),body=joint(root),neck=joint(body,0,.055,.19),head=joint(neck,0,.075,.20)
shape(body,flesh,0,-.095,-.18,.276,.319,.61).rotation.x=-.39
shape(body,flesh,0,.021,.057,.415,.171,.20)
shape(neck,flesh,0,0,.082,.14,.19,.23)
for(let i=0;i<10;i++)shape(body,flesh,0,.18-i*.034,-i*.071,.062,.075,.067)
for(let s of [-1,1]){
 for(let i=0;i<7;i++){
 const z=.12-i*.079,y=.14-i*.026,r=.31-i*.01
 tendon(body,[[0,y,z],[s*r,y-.09,z+.015],[s*r*.79,y-.29,z+.098],[s*.05,y-.35,z+.172]],.019,flesh)
 }
 for(let i=0;i<10;i++){
  const a=.25+rand()*.35,h=.43+rand()*.46
  tendon(body,[[s*.13,.09,.02],[s*a,.14,.09],[s*(a+.05),-.13,.1],[s*a,-h,.18]],.003+rand()*.005,black)
 }
}
// Sculpt the orbital cavities, brows, nose and cheek ridges into the face.
const skull=new T.SphereGeometry(1,112,92)
const pos=skull.attributes.position
const bell=(x,y,w,h)=>Math.exp(-x*x/(w*w)-y*y/(h*h))
for(let i=0;i<pos.count;i++){
 let x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i),u=Math.abs(x)
 if(z>0){
  z+=(-.34*bell(u-.43,y-.05,.29,.21)+.13*bell(u-.39,y-.28,.32,.105)
   +.23*bell(u,y+.162,.14,.24)+.16*bell(u-.55,y+.19,.24,.14)
   -.15*bell(u-.45,y+.42,.19,.19))*z
 }
 pos.setXYZ(i,x*.189*(1-.19*Math.abs(y)+.06*Math.sin(y*8)),y*.314,z*.216)
}
skull.computeVertexNormals()
mesh(head,skull,ivory)
for(let i=0;i<66;i++){
 const sign=i%2?1:-1,x=rand()*.15,h=rand()
 tendon(head,[[0,.299,0],[sign*x,.272,.09],[sign*(x+.062),.133,.15],[sign*(.154+h*.03),-.07,.144],[sign*(.16+x*.7),-.29-h*.25,.1]],.003+rand()*.006,black)
}
for(let i=0;i<6;i++){
 const s=i%2?1:-1,y=.119+.015*i,x=.03+rand()*.041
 tendon(head,[[s*x,y+.057,.177],[s*(x-.015),y,.202],[s*(x+.012),y-.038,.21]],.002,black)
}
for(let i=0;i<44;i++){
 const side=i%2?1:-1,x=rand()*.162
 tendon(head,[[side*.03,.24,-.08],[side*x,.302-rand()*.035,.03],[side*(.075+x*.54),.187,.173],[side*(.12+x*.44),.105-rand()*.16,.19]],.004+rand()*.009,black)
}
const jaw=joint(head,0,-.115,.026)
shape(jaw,black,0,-.118,.12,.112,.158,.061)
shape(jaw,flesh,0,-.242,.125,.114,.043,.066)
for(const s of [-1,1]){
 const eye=shape(head,black,s*.079,.009,.157,.058,.038,.042)
 eye.rotation.z=-.28*s
 shape(head,pupil,s*.078,.007,.201,.004,.004,.004)
 shape(head,black,s*.012,-.074,.242,.005,.028,.009)
 tendon(jaw,[[s*.137,.006,.016],[s*.127,-.157,.067],[s*.089,-.245,.15],[0,-.254,.168]],.022,ivory)
 for(let j=0;j<4;j++){
  const x=s*(.055+.018*j)
  tendon(head,[[x,.003,.164],[x,-.034,.193],[x+s*.014,-.063,.194],[x+s*.018,-.121+rand()*.05,.182]],.002+rand()*.003,black)
 }
 for(let j=0;j<21;j++){
  let x=.167+rand()*.09,z=rand()*.22-.16
  tendon(head,[[0,.234,z/3],[s*.143,.19,z],[s*x,.04,z+.03],[s*(x+.022),-.21,z],[s*(x+.01),-.34-rand()*.35,z+.05]],.002+rand()*.005,black)
 }
}
shape(head,black,0,-.156,.16,.119,.081,.065)
for(let i=-9;i<=9;i++){
 const x=i*.012,off=Math.abs(i/9),h=.049+rand()*.068
 let a=shape(head,bone,x,-.118-h*.35-off*.026,.224-off*off*.054,.007,h,.008,cone)
 a.rotation.z=PI+x*2.6
 let b=shape(jaw,bone,x,-.206+off*.016,.192-off*off*.035,.006,.046+rand()*.05,.007,cone)
 b.rotation.z=x*2.1
}
const axis=new V(0,1,0)
function limb(parent,r1,r2){
 const g=joint(parent)
 mesh(g,new T.CylinderGeometry(r2,r1,1,14),flesh,0,.5,0)
 shape(g,flesh,0,.23,0,r1*1.21,.28,r1*1.21)
 for(let i=0;i<3;i++){
  const k=(i-1)*.45
  tendon(g,[[k*r1,0,r1*.78],[k*r1,.4,r1],[k*r2,1,r2]],.007)
 }
 return (a,b)=>{
  const dir=b.clone().sub(a)
  g.position.copy(a);g.scale.y=dir.length();g.quaternion.setFromUnitVectors(axis,dir.normalize())
 }
}
const legs=[]
for(const side of [-1,1])for(let i=0;i<3;i++){
 const a=limb(root,.083-i*.009,.049),b=limb(root,.053,.021)
 const elbow=shape(root,flesh,0,0,0,.065,.082,.063),hand=joint(root)
 shape(hand,flesh,0,0,0,.083,.047,.112)
 for(let n=-2;n<=2;n++){
  const x=n*.035
  tendon(hand,[[x,0,.03],[x*1.3,.018,.13],[x*1.68,-.021,.20-Math.abs(x)]],.014)
  shape(hand,bone,x*1.68,-.035,.225-Math.abs(x),.012,.079,.012,cone).rotation.x=2.03
 }
 legs.push((phase,sway,reach)=>{
  const angle=phase+PI*(i+(side>0?1:0)),lift=Math.max(0,Math.sin(angle))
  const origin=new V(side*(.28-.046*i),sway-.1*i,.07-.26*i)
  const claw=new V(side*(.59+.21*Math.sin(i*1.5)),.045+lift*.21,.63-.68*i+.278*Math.cos(angle))
  if(!i){claw.y+=reach*(1.04+.09*side);claw.z+=.19*reach;claw.x*=1-reach*.48}
  // Two-link IK with an outward bend pole.
  const d=claw.clone().sub(origin),len=d.length();d.normalize()
  const pole=new V(side,1.35,.06);pole.addScaledVector(d,-d.dot(pole)).normalize()
  const upper=.74,lower=.93,mid=(upper*upper-lower*lower+len*len)/(2*len)
  const jointPos=origin.clone().addScaledVector(d,mid).addScaledVector(pole,Math.sqrt(Math.max(0,upper*upper-mid*mid)))
  a(origin,jointPos);b(jointPos,claw);elbow.position.copy(jointPos);hand.position.copy(claw)
  hand.rotation.set(-.6*reach,side*.29,-side*lift*.35)
 })
}
function light(color,x,y,z,strength){
 const l=new T.DirectionalLight(color,strength);l.position.set(x,y,z);scene.add(l);return l
}
const rim=light(0xb4ddc6,1,3,-3,4.8),key=light(0xffd6a6,-2,2,3,1.13)
light(0xc93024,2,0,-1,2.6)
const ambient=new T.HemisphereLight(0xb8cbd6,0x493022,.6)
scene.add(ambient)
export function creature(g,t,look){
 if(!renderer&&!cpu){
  try{
  renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'high-performance'})
  renderer.setSize(674,701,false)
  renderer.setClearColor(0,0)
  renderer.domElement.addEventListener('webglcontextlost',()=>{cpu=true})
  }catch{cpu=true}
 }
 const atDoor=['jam','breach','title'].includes(g.phase),death=g.phase==='death'
 const distance=death?Math.max(.96,3.2-g.t*6):atDoor?1.29:g.depth
 const x=g.phase==="title"?.582:atDoor||death?.5:g.target.x
 const phase=atDoor?t*.9:(6.4-distance)*6.4
 const sway=1.09+Math.sin(phase*2)*.043+.024*Math.sin(t*3.4)
 root.position.set((x-.5)*.96*(distance-.4),0,-distance)
 root.rotation.y=(.5-x)*.52
 body.position.y=sway
 body.rotation.z=Math.sin(phase)*.135
 head.rotation.set(.02+Math.sin(t*2)*.06-g.flash*1.8,
  (.5-x)*.8+look*.13+Math.sin(t*2.3)*.112,
  .36*Math.sin(t*1.12)+.24*Math.sin(t*.51)+(g.stage===3?.28:0))
 jaw.rotation.x=-.21-.19*Math.sin(t*4)-.14*g.stage
 for(const animate of legs)animate(phase,sway,atDoor?1:Math.min(1,Math.max(0,2.1-distance)))
 rim.color.set(g.garage?0x91c7ff:0xc3dbc1)
 key.intensity=.62+g.flash*25+(death?1.55:0)+.21*Math.sin(t*15)
 if(cpu)return software(scene,cam)
 renderer.render(scene,cam)
 return renderer.domElement
}

import {crew} from './runner.js'
import {face,hide} from './cast.js'
import {software} from './software.js'
import * as T from 'three'

// World coordinates are metres. The camera stays at the threshold.
const scene=new T.Scene(), cam=new T.PerspectiveCamera(53,674/701,.035,24)
cam.position.y=1.27
let renderer,cpu=false
const V=T.Vector3, PI=Math.PI
let seed=37
const rand=()=>((seed=seed*16807%2147483647)/2147483647)
const flesh=new T.MeshStandardMaterial({map:hide,bumpMap:hide,bumpScale:.013,roughness:.43})
const runners=crew(scene)
const bone=new T.MeshStandardMaterial({color:0xb29c78,roughness:.46})
const black=new T.MeshStandardMaterial({color:0x040203,roughness:.55})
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
// Sweep an asymmetric section along the bones. The radius profile defines
// the muscle belly, narrowing tendon, and distal joint independently.
const raw=new T.MeshStandardMaterial({map:hide,color:0xda3934,roughness:.27,bumpMap:hide,bumpScale:.009})
const clot=new T.MeshStandardMaterial({color:0x410506,roughness:.29})
function tissue(parent,points,radii,material,flat=1){
 const curve=new T.CatmullRomCurve3(points.map(p=>new V(...p)))
 const n=16,k=12,geo=new T.TubeGeometry(curve,n,1,k)
 const p=geo.attributes.position
 for(let i=0;i<=n;i++){
  const u=i/n,c=curve.getPointAt(u),t=u*(radii.length-1),j=Math.min(radii.length-2,Math.floor(t))
  const r=T.MathUtils.lerp(radii[j],radii[j+1],t-j)
  for(let a=0;a<=k;a++){
   const l=i*(k+1)+a,v=new V().fromBufferAttribute(p,l).sub(c)
   v.z*=flat
   v.multiplyScalar(r*(1+.066*Math.sin(a*PI/2+u*4))).add(c)
   p.setXYZ(l,v.x,v.y,v.z)
  }
 }
 geo.computeVertexNormals()
 return mesh(parent,geo,material)
}
shape(body,raw,0,-.11,-.19,.238,.255,.49).rotation.x=-.42
shape(neck,flesh,0,0,.082,.14,.19,.23)
for(let i=0;i<10;i++)shape(body,raw,0,.18-i*.034,-i*.071,.046,.056,.067)
for(let s of [-1,1]){
 tissue(body,[[0,.13,-.28],[s*.22,.105,-.065],[s*.31,0,.07],[s*.12,-.23,.17]],[.08,.118,.133,.084,.02],flesh)
 for(let i=0;i<7;i++){
  const z=.12-i*.075,y=.14-i*.048,r=.32-i*.016
  tissue(body,[[0,y,z-.19],[s*r,y-.1,z],[s*r*.83,y-.263,.145-i*.035],[s*(.04+rand()*.08),y-.314,.221-i*.032]],[.018,.035,.04,.025,.005],i%3?raw:bone)
 }
 for(let j=0;j<9;j++){
  const x=s*(.04+rand()*.19),h=.31+rand()*.43
  tissue(body,[[x,.03,.08],[x*1.1,-.2,.19],[x*.84,-h*.8,.26],[x*.68,-h,.25]],[.016,.011,.005,.001],clot)
 }
}
const skull=face(head)
for(const side of [-1,1]){
 for(let i=0;i<19;i++){
  let d=.11+rand()*.12
  tendon(head,[[side*.071,.25,-.022],[side*d,.17,-.03],[side*(d+.045),-.02,.013],[side*(d+.056),-.29-rand()*.32,-.083]],.003+rand()*.005,black)
 }
}
const axis=new V(0,1,0)
function limb(parent,r1,r2){
 const g=joint(parent)
 tissue(g,[[0,0,0],[0,.26,.023],[r2*.46,.68,0],[0,1,0]],[r1*.78,r1*1.27,r1*1.39,r1*.98,r2*1.28,r2*.81,r2*1.19],flesh,.86)
 for(let i=0;i<3;i++){
  const k=(i-1)*.45
  tendon(g,[[k*r1,0,r1*.78],[k*r1,.4,r1],[k*r2,1,r2]],.009,i===1?clot:raw)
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
 const rear=i===2
 hand.scale.setScalar(rear?.83:1)
 tissue(hand,[[0,.12,-.067],[0,.041,0],[0,.023,.09],[0,.012,.156]],[.029,.067,.086,.064,.027],raw)
 for(let n=-2;n<=2;n++){
  const x=n*.035,end=(rear?.21:.34)-Math.abs(x)*1.34+rand()*.018
  const tip=x*(rear?1.45:2.5)
  tendon(hand,[[0,.085,-.05],[x,.081,.069],[x*1.36,.049,.148]],.006,flesh)
  tissue(hand,[[x,.023,.095],[x*1.4,.04,.146],[tip*.92,.008,end-.032],[tip,-.029,end]],[.021,.017,.022,.012,.015,.007],flesh)
  tissue(hand,[[tip*.92,.009,end-.032],[tip,-.012,end],[tip*1.07,-.044,end+.043]],[.009,.013,.008,.0006],bone)
 }
 legs.push((phase,sway,reach,clear)=>{
  const angle=phase+PI*(i+(side>0?1:0)),lift=Math.max(0,Math.sin(angle))
  const origin=new V(side*(.28-.046*i),sway-.1*i,.07-.26*i)
  const claw=new V(side*(.47+.24*Math.sin(i*1.5)),.045+lift*.21,.63-.68*i+.278*Math.cos(angle))
  if(!i){claw.y+=reach*(1.04+.09*side);claw.z+=.19*reach;claw.x*=1-reach*.48}
  const tuck=side===clear.side?clear.amount:0
  claw.x*=1-.72*tuck
  claw.z-=tuck*.31
  // Two-link IK with an outward bend pole.
  const d=claw.clone().sub(origin),len=d.length();d.normalize()
  const pole=new V(side*(1-tuck*.64),1.1-tuck*.9,-.18-tuck*.9);pole.addScaledVector(d,-d.dot(pole)).normalize()
  const upper=.65-.065*i,lower=.87-.082*i,mid=(upper*upper-lower*lower+len*len)/(2*len)
  const jointPos=origin.clone().addScaledVector(d,mid).addScaledVector(pole,Math.sqrt(Math.max(0,upper*upper-mid*mid)))
  a(origin,jointPos);b(jointPos,claw);elbow.position.copy(jointPos);hand.position.copy(claw)
  hand.rotation.set(-.95*reach-.32*lift,side*(rear?1.8:.43),-side*lift*.22)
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
  renderer.setSize(890,926,false)
  renderer.setClearColor(0,0)
  renderer.domElement.addEventListener('webglcontextlost',()=>{cpu=true})
  }catch{cpu=true}
 }
 const atDoor=['jam','breach','title'].includes(g.phase),death=g.phase==='death'
 const distance=death?Math.max(1.32,3.42-g.t*5.6):atDoor?1.27:g.depth
 root.visible=g.visible||atDoor||death
 const occupied=runners(g,t)
 if(!root.visible&&!occupied)return null
 const x=atDoor||death||!g.visible?.5:g.target.x
 const phase=atDoor?t*.9:(6.4-distance)*6.4
 const sway=1.121-.2*T.MathUtils.smoothstep(distance,2.5,5.2)+Math.sin(phase*2)*.036+.013*Math.sin(t*3.4)
 root.position.set((x-.5)*.96*(distance-.4),0,-distance)
 root.rotation.y=(.5-x)*.52
 body.position.y=sway;body.scale.y=1+.048*Math.sin(t*4)
 body.rotation.z=Math.sin(phase)*.135
 head.rotation.set(.02+Math.sin(t*2)*.06-g.flash*1.8,
  (.5-x)*.8+look*.13+Math.sin(t*2.3)*.112,
  .14*Math.sin(t*1.12)+.13*Math.sin(t*.51)+(g.stage===3?-.51:.16))
 skull.morphTargetInfluences[0]=death?1.48:.35+.19*Math.sin(t*5)+.124*g.stage
 const riderZ=occupied?(g.times[g.rescued]-g.elapsed)*2.6+.04:99
 const clear={side:(g.person+g.rescued)%2?1:-1,amount:Math.max(0,Math.min(1,2.1-Math.abs(distance-riderZ)))}
 for(const animate of legs)animate(phase,sway,atDoor?1:Math.min(1,Math.max(0,2.1-distance)),clear)
 rim.color.set(g.garage?0x91c7ff:0xc3dbc1)
 key.intensity=1.67+g.flash*24+(death?1.35:0)+.11*Math.sin(t*15)
 ambient.intensity=1.13
 rim.intensity=g.phase==='breach'?1.1:4.5
 key.color.set(g.ambush===1?0xff4b38:[3,6].includes(g.floor)?0xff7057:0xffdfc3)
 key.position.set(look*2,1.6+Math.sin(t)*.38,2.8)
 if(cpu)return software(scene,cam)
 renderer.render(scene,cam)
 return renderer.domElement
}

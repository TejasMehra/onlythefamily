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
// A single continuous surface from the pelvis up to the hunched nape.
// Each section sets height, breadth, rib depth and fore/aft offset.
const profile=[
 [-.94,.035,.04,-.36],[-.84,.31,.23,-.36],[-.69,.355,.254,-.35],
 [-.56,.287,.21,-.29],[-.43,.33,.245,-.21],[-.28,.47,.315,-.15],
 [-.09,.61,.39,-.09],[.08,.68,.402,-.075],[.22,.63,.36,-.12],
 [.37,.49,.315,-.19],[.49,.34,.246,-.24],[.57,.17,.15,-.24],[.6,.003,.003,-.24]]
const hull=new T.PlaneGeometry(1,1,80,88)
const {position:skin,uv:coords}=hull.attributes
const smooth=T.MathUtils.smoothstep
for(let i=0;i<skin.count;i++){
 const u=coords.getX(i),v=coords.getY(i),a=(u-.5)*2*PI
 const y=-.94+1.54*v
 const k=Math.max(1,profile.findIndex(r=>r[0]>=y-1e-6))
 const lo=profile[k-1],hi=profile[k],f=(y-lo[0])/(hi[0]-lo[0])
 const at=j=>T.MathUtils.lerp(lo[j],hi[j],f)
 const x=at(1)*Math.sin(a),r=Math.abs(x),front=Math.cos(a)
 const ridge=Math.sin(54*(y+.37*r+.07*x))*smooth(r,.06,.29)*(1-smooth(y,-.23,.15))
 const cleft=Math.exp(-x*x*310)
 const skinFold=.009*Math.sin(a*11+y*14)+.006*Math.cos(a*17-y*6)
 const z=at(3)+front*(at(2)+skinFold+.026*ridge-.078*cleft)
 skin.setXYZ(i,x,y+.064*x+.055*Math.sin(a*3)*smooth(y,.1,.5),z)
}
hull.computeVertexNormals()
mesh(body,hull,flesh)
shape(neck,flesh,0,.016,.042,.207,.212,.22)
for(const s of [-1,1]){
 tissue(body,[[s*.045,.39,-.25],[s*.31,.295,-.09],[s*.56,.12,.005],[s*.64,-.015,.046]],[.134,.198,.236,.19,.098],flesh)
 for(let i=0;i<6;i++){
  const y=.035-i*.093,r=.54-.033*i
  tissue(body,[[s*.09,y+.04,.18-i*.065],[s*.32,y+.055,.265-i*.072],[s*r,y+.13,.1-i*.08],[s*(r+.02),y+.17,-.17-i*.057]],[.014,.032,.038,.032,.009],i%3===1?raw:flesh)
 }
 for(let i=0;i<8;i++){
  const x=s*(.038+rand()*.12)
  tissue(body,[[x,.07,.31],[x*1.45,-.17,.22],[x*.74,-.34,.125],[x*.8,-.53-rand()*.24,-.023]],[.035,.023,.014,.003],i%2?clot:raw)
 }
}
for(let i=0;i<12;i++){
 const y=.52-i*.113
 tissue(body,[[0,y,-.32],[0,y+.036,-.51],[.024,y+.1,-.64-rand()*.09]],[.098,.068,.006],i%2?raw:bone)
}
const skull=face(head)
head.scale.set(1.01,1.11,1.09)
for(const side of [-1,1]){
 for(let i=0;i<19;i++){
  let d=.12+rand()*.068
  tendon(head,[[side*.071,.25,-.022],[side*d,.17,-.03],[side*(d+.045),-.02,.013],[side*(d+.056),-.13-rand()*.36,-.083]],.003+rand()*.005,black)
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
for(const side of [-1,1])for(const i of [0,2]){
 const a=limb(root,.145,.1),b=limb(root,.105,.059)
 const elbow=shape(root,flesh,0,0,0,.116,.126,.12),hand=joint(root)
 const rear=i===2
 hand.scale.setScalar(rear?1.13:1.45)
 tissue(hand,[[0,.12,-.067],[0,.041,0],[0,.023,.09],[0,.012,.156]],[.029,.067,.086,.064,.027],raw)
 for(let n=-2;n<=2;n++){
  const x=n*.035,end=(rear?.21:.34)-Math.abs(x)*1.34+rand()*.018
  const tip=x*(rear?1.45:2.5)
  tendon(hand,[[0,.085,-.05],[x,.081,.069],[x*1.36,.049,.148]],.006,flesh)
  tissue(hand,[[x,.023,.095],[x*1.4,.04,.146],[tip*.92,.008,end-.032],[tip,-.029,end]],[.021,.017,.022,.012,.015,.007],flesh)
  tissue(hand,[[tip*.92,.009,end-.032],[tip,-.012,end],[tip*1.07,-.044,end+.043]],[.009,.013,.008,.0006],bone)
 }
 legs.push((phase,sway,reach,clear)=>{
  const angle=phase+(side>0?PI:0),lift=Math.max(0,Math.sin(angle))
  const tuck=side===clear.side?clear.amount:0
  const origin=new V(side*(rear?.194:.552),rear?-.716:.085,rear?-.348:-.025)
  origin.applyEuler(body.rotation).add(body.position)
  // A planted foot moves backwards relative to the pelvis exactly as fast
  // as the body advances. During recovery it swings back under the knee.
  const step=((angle%(2*PI))+2*PI)%(2*PI)
  const stride=step<PI?-.435+.87*smooth(step,0,PI):.435-(step-PI)/3.61
  const claw=rear?new V(side*.248,.053+lift*.266,-.31+stride):
    new V(side*(.746-.21*tuck),.28+.22*Math.cos(angle)+.2*tuck,.27-.42*Math.sin(angle)-.28*tuck)
  if(!rear){
   claw.lerp(new V(side*.34,1.08+side*.19,.79),reach*(1-.84*tuck))
   if(clear.grip){
    // Convert projected door edge to the wrist plane, keeping fingertips
    // inside the steel lip as the motor fights back.
    const z=.51-.105*clear.kick
    claw.set(side*(.48*(1.27-z)*clear.grip+.013),1.015+side*.045,z)
   }
   if(side===clear.side&&clear.shove)claw.lerp(clear.contact,clear.shove)
  }
  const d=claw.clone().sub(origin),len=d.length();d.normalize()
  const pole=rear?new V(side*.29,.1,1):new V(side*(.62-.65*tuck),.13,-1)
  pole.addScaledVector(d,-d.dot(pole)).normalize()
  const upper=rear?.61:.82,lower=rear?.59:.86,mid=(upper*upper-lower*lower+len*len)/(2*len)
  const jointPos=origin.clone().addScaledVector(d,mid).addScaledVector(pole,Math.sqrt(Math.max(0,upper*upper-mid*mid)))
  a(origin,jointPos);b(jointPos,claw);elbow.position.copy(jointPos);hand.position.copy(claw)
  if(!rear)hand.scale.setScalar(clear.grip?1.04:1.45)
  if(clear.grip&&!rear)hand.rotation.set(-.14,-side*.13,-side*1.35)
  else hand.rotation.set(rear?.42*lift:.09+.31*(1-reach)*lift-.84*reach,side*(rear?.145:.21),rear?0:side*.21)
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
 const atDoor=['jam','breach','title'].includes(g.phase)&&!g.pending,death=g.phase==='death'
 const distance=death?1.65-.28*T.MathUtils.smoothstep(g.t,.43,.61):atDoor?1.27:g.depth
 root.visible=!g.checking&&(g.visible||atDoor||death)
 const occupied=runners(g,t)
 if(!root.visible&&!occupied)return null
 const block=occupied?g.blocking:null
 const x=atDoor||death||!g.visible?.5:g.target.x
 const turn=g.pending?T.MathUtils.smoothstep(g.retreat,.07,.46):0
 const direction=g.pending?(g.startX>0?-1:1):1
 const phase=atDoor||death?t*2:g.gait
 const crouch=T.MathUtils.smoothstep(distance,1.38,3.65)
 const sway=1.11+.595*crouch+Math.sin(phase*2)*(.025+.046*crouch)+.016*Math.sin(t*3.4)
 root.position.set((x-.5)*.96*(distance-.4),0,-distance)
 root.rotation.y=(.5-x)*.54+direction*turn*PI+Math.sin(phase)*.19*crouch
 body.position.set(.073*Math.cos(phase)*crouch,sway,0);body.scale.y=1+.048*Math.sin(t*4)
 body.rotation.set(.18*crouch-.52*g.flash,Math.cos(phase)*.19*crouch,Math.sin(phase)*.091)
 // The neck locks on, then breaks to one side before the bite.
 const bite=death?T.MathUtils.smoothstep(g.t,.43,.61):0
 const fixate=atDoor||death?1:1-T.MathUtils.smoothstep(distance,1.3,2.7)
 const recoil=g.pending?Math.sin(Math.PI*g.retreat):0
 head.rotation.set(.07-.32*crouch+Math.sin(t*2)*.06-g.flash*2,
  (.5-x)*.8+look*.13-Math.cos(phase)*.16*crouch-direction*.72*recoil,
  .14*Math.sin(t*1.12)+.13*Math.sin(t*.51)+(g.stage===3?-.41:.16)+.45*recoil)
 head.rotation.z=T.MathUtils.lerp(head.rotation.z,.06-.34*bite,fixate)
 head.rotation.y*=1-.84*fixate
 head.position.z=.20+.052*fixate+.036*bite
 skull.morphTargetInfluences[0]=death?.06+bite*1.46:.12+.11*Math.sin(t*5)+.49*fixate+.41*recoil
 const grip=g.phase==='jam'||g.phase==='breach'&&!g.pending
 const kick=g.phase==='jam'?g.kick:0
 if(grip){
  head.position.z-=kick*.125
  head.rotation.x-=kick*.26
  body.rotation.x-=kick*.15
 }
 const clear={grip:grip?g.gap:0,kick,side:block?.side||0,amount:block?.proximity||0,shove:0}
 if(block&&g.hitIndex===g.rescued&&!g.pending){
  const age=g.t-g.hitTime
  clear.shove=T.MathUtils.smoothstep(age,0,.11)*(1-T.MathUtils.smoothstep(age,.12,.32))
  clear.contact=new V(block.runnerX-root.position.x-block.side*.26,1.23-.18*block.force,block.dz-.12)
  clear.contact.applyQuaternion(root.quaternion.clone().invert())
  body.rotation.z+=block.side*.105*clear.shove
 }
 for(const animate of legs)animate(phase,sway,atDoor?1:Math.min(1,Math.max(0,2.48-distance)),clear)
 rim.color.set(g.garage?0x91c7ff:0xc3dbc1)
 key.intensity=g.checking?3.75:1.67+g.flash*24+(death?.48:0)+.11*Math.sin(t*15)
 ambient.intensity=1.13
 rim.intensity=g.phase==='breach'?1.1:4.5
 key.color.set(g.checking?0xffecdb:g.ambush===1?0xff4b38:[3,6].includes(g.floor)?0xff7057:0xffdfc3)
 key.position.set(look*2,1.6+Math.sin(t)*.38,2.8)
 if(cpu)return software(scene,cam)
 renderer.render(scene,cam)
 return renderer.domElement
}

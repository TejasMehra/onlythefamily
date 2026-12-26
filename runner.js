import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'

const loader=new T.TextureLoader()

// Keep wounds in the actors' original texture coordinates so the skinning
// carries them through a stumble. Both humans and impostors have wounds.
const possessed={value:0}
function distress(mat,head,id){
 mat.customProgramCacheKey=()=>head?'face-wound':'fabric-wound'
 mat.onBeforeCompile=s=>{
  s.uniforms.possessed=possessed
  s.uniforms.injury={value:id*.793}
  s.fragmentShader='uniform float injury,possessed;\n'+s.fragmentShader.replace('#include <map_fragment>',`
   #include <map_fragment>
   vec2 p=vec2(vMapUv.x,1.-vMapUv.y);
   vec2 cell=floor(p*181.);
   float spatter=fract(sin(dot(cell,vec2(42.3,13.7)))*14731.);
   float mottling=texture2D(map,fract(p*2.8)).g;
   float blood=0.;
   ${head?`
   p.x=mix(p.x,1.-p.x,step(.0,sin(injury)));
   float socket=length((vec2(abs(p.x-.5),p.y)-vec2(.066,.274))*vec2(.85,1.6));
   float hollow=possessed*(1.-smoothstep(.021,.057,socket));
   diffuseColor.rgb*=1.-.99*hollow;
   float slash=abs(p.x-.40+.49*(p.y-.26)+.004*sin(p.y*145.)+.007*mottling);
   float mask=smoothstep(.13,.21,p.y)*(1.-smoothstep(.34,.43,p.y));
   float cut=mask*(1.-smoothstep(.001,.009,slash));
   float trail=abs(p.x-.37-.006*sin(57.*p.y+injury));
   blood=mask*(1.-smoothstep(.004,.027,slash))*(.55+.45*mottling);
   blood+=smoothstep(.29,.33,p.y)*(1.-smoothstep(.37,.51,p.y))*(1.-smoothstep(.001,.006,trail));
   blood+=step(.93,spatter)*mask*(1.-smoothstep(.015,.094,slash));
   diffuseColor.rgb*=1.-.54*mask*(1.-smoothstep(.01,.07,slash));
   `:`
   float cut=0.;
   float area=sin(18.*p.x+injury)*cos(24.*p.y)+.4*sin(42.*p.y+16.*p.x);
   blood=smoothstep(.76,1.18,area+.25*mottling)*(.51+.35*spatter)+step(.991,spatter)*.58;
   `}
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.099,.003,.006),clamp(blood,0.,1.));
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.022,0.,.001),cut);
  `).replace('#include <roughnessmap_fragment>',`
   #include <roughnessmap_fragment>
   roughnessFactor=mix(roughnessFactor,.32,clamp(blood+cut,0.,1.));
  `)
 }
}
const cast=[5,-4,1,9,-2,3,-8,6,2,-6,7]
const q=new T.Quaternion(),turn=new T.Euler()
let bones
let loadedActors=0
export const scanReady=Promise.all(cast.map(async (number,index)=>{
 const url='./local/'+(number<0?'Female':'Male')+'_Adult_0'+Math.abs(number)
 const {scene:actor}=await new GLTFLoader().loadAsync(url+'.glb')
 const rig=new Map(),materials={}
 await Promise.all(['head','body','opacity'].map(async part=>{
  const cut=part==='opacity'
  const map=await loader.loadAsync(url+part+(cut?'.png':'.jpg'))
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  materials[part]=new T.MeshStandardMaterial({map,roughness:.75,alphaTest:cut?.39:0,side:cut?T.DoubleSide:T.FrontSide})
  if(!cut)distress(materials[part],part==='head',index)
 }))
 actor.updateMatrixWorld(true)
 actor.traverse(o=>{
  if(o.isLight)o.visible=false
  if(o.isSkinnedMesh){o.material=materials[o.material.name];o.frustumCulled=false}
  if(!o.isBone)return
  const basis=o.getWorldQuaternion(new T.Quaternion())
  rig.set(o.name.replace('Bip01_',''),{o,base:o.quaternion.clone(),basis,inverse:basis.clone().invert()})
 })
 cast[index]={actor,rig}
 const start=document.getElementById('start')
 if(start?.disabled)start.textContent='LOADING '+Math.round(100*++loadedActors/cast.length)+'%'
}))
const root=new T.Group()
// Convert rotations around bind-space anatomical axes to each joint's local basis.
function rotate(name,x,y=0,z=0){
 const b=bones.get(name)
 if(!b)return
 q.setFromEuler(turn.set(x,y,z,'YXZ'))
 b.o.quaternion.copy(b.base).multiply(b.inverse).multiply(q).multiply(b.basis)
}
export function crew(scene){
 root.visible=false;scene.add(root)
 return (g,t)=>{
  root.visible=false
  if(!['open','closing'].includes(g.phase)||g.rescued===g.total)return false
  const left=g.times[g.rescued]-g.elapsed
  if(left>4.9)return false
  const id=((g.bait?5:0)+[0,0,10,8,7,5,4,2,1,0][g.floor]+g.rescued)%11,side=(g.person+g.rescued)%2?1:-1
  possessed.value=g.bait?1:0
  const {actor,rig}=cast[id]
  bones=rig
  if(root.children[0]!==actor){root.clear();root.add(actor)}
  const {z:depth,runnerX:path,force}=g.blocking

  const phase=(6.1-depth)*3.72,drive=Math.sin(phase),run=Math.min(1,g.speed),dodge=T.MathUtils.smoothstep(1.5-depth,0,1.1)
  const scale=.0098+.00014*(id%4)
  root.visible=true
  root.scale.set(scale*(.98+.035*(id%3)),scale,scale)
  root.position.set(path+drive*.022,-.018-.21*force+Math.sin(2*phase)*.038*run,-depth)
  const brace=Math.max(0,g.slideSpeed)*.05
  root.rotation.set(.14*force,side*(.41*dodge-.08+.51*force),-side*(.29*force+.12*dodge+brace*.38))
  rotate('Pelvis',0,drive*.115*run,.038*Math.sin(phase))
  rotate('Spine1',.18+.13*run+.38*force,-drive*.26*run,.035*Math.sin(phase+.8))
  rotate('Spine2',.082,.13*Math.sin(t*3))
  rotate('Head',-.27+.06*Math.cos(2*phase),side*(.13-.67*force-.28*dodge)+.11*drive,side*(.31*force-.08-brace))
  rotate('MJaw',.21+.065*Math.sin(t*7))
  for(const s of [-1,1]){
   const prefix=s===1?'L_':'R_',a=s*drive*run
   rotate(prefix+'Thigh',-.12-.21*run-.46*force-.68*a,0,-s*.075)
   rotate(prefix+'Calf',.15+.18*run+.88*force+1.17*run*Math.max(0,s*Math.cos(phase)))
   rotate(prefix+'Foot',-.1+.23*a-.37*force)
   rotate(prefix+'UpperArm',.19+.23*run+.8*a,.18*s,-s*(.59+.055*a-1.14*force+(side===s?brace:0)))
   // Arms hang in the rotated upper-arm frame. Fold forearms toward the sternum.
   rotate(prefix+'Forearm',-.45-.65*run-.18*a,-s*.19,-s*.15)
   rotate(prefix+'Hand',0,-s*.15,-s*.125)
  }
  if(g.checking){
   root.rotation.set(0,0,0)
   root.position.set(0,0,-.82)
   rotate('Pelvis',0)
   rotate('Spine1',.07+.02*Math.sin(t*3))
   rotate('Spine2',0)
   rotate('Head',-.065,.055*Math.sin(t*2),g.bait?-.89+.035*Math.sin(17*t):.05*Math.sin(t*2))
   rotate('MJaw',g.bait?.27:.06+.065*Math.sin(t*5))
   for(const s of [-1,1])rotate((s===1?'L_':'R_')+'UpperArm',0,0,-s*.65)
   root.updateMatrixWorld(true)
   const anchor=rig.get('Head').o.getWorldPosition(new T.Vector3())
   root.position.y+=1.37-anchor.y
   root.position.z+=-.97-anchor.z
  }
  return true
 }
}

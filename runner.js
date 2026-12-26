import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'

const loader=new T.TextureLoader()

const cast=[5,-4,1,9,-2,3,-8,6,2,-6,7]
const q=new T.Quaternion(),turn=new T.Euler()
let bones
export const scanReady=Promise.all(cast.map(async (number,index)=>{
 const url='./local/'+(number<0?'Female':'Male')+'_Adult_0'+Math.abs(number)
 const {scene:actor}=await new GLTFLoader().loadAsync(url+'.glb')
 const rig=new Map(),materials={}
 await Promise.all(['head','body','opacity'].map(async part=>{
  const cut=part==='opacity'
  const map=await loader.loadAsync(url+part+(cut?'.png':'.jpg'))
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  materials[part]=new T.MeshStandardMaterial({map,roughness:.75,alphaTest:cut?.39:0,side:cut?T.DoubleSide:T.FrontSide})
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
  if(g.phase!=='open'||g.rescued===g.total)return false
  const left=g.times[g.rescued]-g.elapsed
  if(left>2.25)return false
  const id=([0,0,10,8,7,5,4,2,1,0][g.floor]+g.rescued)%11,side=(g.person+g.rescued)%2?1:-1
  const {actor,rig}=cast[id]
  bones=rig
  if(root.children[0]!==actor){root.clear();root.add(actor)}
  const depth=.06+2.6*left
  const path=side*(.44+.08*Math.sin(depth*1.4))
  const phase=(6.1-depth)*3.72,drive=Math.sin(phase),run=g.calling?1:0
  const scale=.0098+.00014*(id%4)
  root.visible=true
  root.scale.set(scale*(.98+.035*(id%3)),scale,scale)
  root.position.set(path+drive*.022,-.04+Math.sin(2*phase)*.038*run,-depth)
  root.rotation.y=-side*.104
  rotate('Pelvis',0,drive*.115,.038*Math.sin(phase))
  rotate('Spine1',.18+.13*run,-drive*.26,.035*Math.sin(phase+.8))
  rotate('Spine2',.082,.13*Math.sin(t*3))
  rotate('Head',-.27+.06*Math.cos(2*phase),-.17*side+.11*drive,-.08*side)
  rotate('MJaw',.21+.065*Math.sin(t*7))
  for(const s of [-1,1]){
   const prefix=s===1?'L_':'R_',a=s*drive*run
   rotate(prefix+'Thigh',-.33-.80*a,0,-s*.075)
   rotate(prefix+'Calf',.34+1.41*run*Math.max(0,s*Math.cos(phase)))
   rotate(prefix+'Foot',-.1+.23*a)
   rotate(prefix+'UpperArm',.46+.8*a,.18*s,-s*(.59+.055*a))
   // Arms hang in the rotated upper-arm frame. Fold forearms toward the sternum.
   rotate(prefix+'Forearm',-1.02-.18*a,-s*.19,-s*.15)
   rotate(prefix+'Hand',0,-s*.15,-s*.125)
  }
  return true
 }
}

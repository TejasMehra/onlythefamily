import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'

const loader=new T.TextureLoader()
async function texture(n){
 const map=await loader.loadAsync('./local/'+n+'.jpg')
 map.anisotropy=4
 if(n==='diffuse')map.colorSpace=T.SRGBColorSpace
 return map
}
const root=new T.Group()
const q=new T.Quaternion(),turn=new T.Euler(),bones=new Map()
const tint={value:new T.Color()},pants={value:new T.Color()},hair={value:new T.Color()}
export const scanReady=Promise.all([new GLTFLoader().loadAsync('./local/crew.glb'),...['diffuse','normal','shirt','jeans','hair'].map(texture)]).then(([asset,map,normalMap,shirt,jeans,hairMap])=>{
 const material=new T.MeshStandardMaterial({map,normalMap,normalScale:new T.Vector2(.66,-.66),roughness:.69})
 material.onBeforeCompile=s=>{
  Object.assign(s.uniforms,{shirt:{value:shirt},jeans:{value:jeans},hairMap:{value:hairMap},tint,pants,hair})
  s.fragmentShader='uniform sampler2D shirt, jeans, hairMap; uniform vec3 tint,pants,hair;\n'+s.fragmentShader.replace('#include <map_fragment>',`
   #include <map_fragment>
   float fabric=texture2D(shirt,vMapUv).r;
   float denim=texture2D(jeans,vMapUv).r;
   float strands=texture2D(hairMap,vMapUv).r;
   float fold=sin(520.*vMapUv.y+6.*sin(94.*vMapUv.x));
   diffuseColor.rgb*=mix(vec3(1.),tint*(1.+.017*fold),fabric);
   diffuseColor.rgb*=mix(vec3(1.),pants,denim);
   diffuseColor.rgb*=mix(vec3(1.),hair,strands);
  `)
 }
 root.add(asset.scene);asset.scene.updateMatrixWorld(true)
 asset.scene.traverse(o=>{
  if(o.isSkinnedMesh){o.material=material;o.frustumCulled=false}
  if(!o.isBone)return
  const basis=o.getWorldQuaternion(new T.Quaternion())
  bones.set(o.name,{o,base:o.quaternion.clone(),basis,inverse:basis.clone().invert()})
 })
})
// Convert rotations around bind-space anatomical axes to each joint's local basis.
function rotate(name,x,y=0,z=0){
 const b=bones.get(name)
 if(!b)return
 q.setFromEuler(turn.set(x,y,z,'YXZ'))
 b.o.quaternion.copy(b.base).multiply(b.inverse).multiply(q).multiply(b.basis)
}
const looks=[0x5c1921,0x33393c,0x50634e,0x867462,0x273955,0x60392b,0x222121,0x987f60,0x706056,0x534859,0x3c4b4f]
export function crew(scene){
 root.visible=false;scene.add(root)
 return (g,t)=>{
  root.visible=false
  if(g.phase!=='open'||g.rescued===g.total||!bones.size)return false
  const left=g.times[g.rescued]-g.elapsed
  if(left>2.25)return false
  const id=(g.saved+g.missed)%11,side=(g.person+g.rescued)%2?1:-1
  const depth=.06+2.6*left
  const path=side*(.44+.08*Math.sin(depth*1.4))
  const phase=(6.1-depth)*3.72,drive=Math.sin(phase),run=g.calling?1:0
  const scale=.0092+.00024*(id%4)
  root.visible=true
  root.scale.set(scale*(.98+.035*(id%3)),scale,scale)
  root.position.set(path+drive*.022,-.04+Math.sin(2*phase)*.038*run,-depth)
  root.rotation.y=-side*.104
  tint.value.setHex(looks[id])
  pants.value.setHex(id%2?0x282b31:0x3b3333)
  hair.value.setScalar([.39,1.33,.87,1.82][id%4])
  rotate('Pelvis',0,drive*.115,.038*Math.sin(phase))
  rotate('Spine1',.18+.13*run,-drive*.26,.035*Math.sin(phase+.8))
  rotate('Spine2',.082,.13*Math.sin(t*3))
  rotate('Head_1',-.27+.06*Math.cos(2*phase),-.17*side+.11*drive,-.08*side)
  rotate('Bn_Jaw_1',.21+.065*Math.sin(t*7))
  for(const s of [-1,1]){
   const prefix=s===1?'L_':'R_',a=s*drive*run
   rotate(prefix+'Thigh',-.33-.80*a,0,-s*.075)
   rotate(prefix+'Calf',.34+1.41*run*Math.max(0,s*Math.cos(phase)))
   rotate(prefix+'Foot',-.1+.23*a)
   rotate(prefix+'UpperArm',.46+.8*a,.18*s,-s*(1.33+.055*a))
   // Arms hang in the rotated upper-arm frame. Fold forearms toward the sternum.
   rotate(prefix+'Forearm',0,-s*(1.49+.15*a),-s*.21)
   rotate(prefix+'Hand',0,-s*.15,-s*.125)
   for(const finger of ['Index','Middle','Ring','Pinky'])for(let j=1;j<=3;j++)
    rotate(prefix+finger+j,0,0,-s*(j===1?.67:.93))
  }
  return true
 }
}

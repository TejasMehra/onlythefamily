// Convert Microsoft Rocketbox adult FBX exports and adjacent color maps for local play.
import * as T from 'three'
import {FBXLoader} from 'three/addons/loaders/FBXLoader.js'
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js'
import {mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js'
import fs from 'node:fs'
globalThis.FileReader=class{async readAsArrayBuffer(blob){this.result=await blob.arrayBuffer();this.onloadend()}}
T.TextureLoader.prototype.load=()=>new T.Texture()
const a=fs.readFileSync(process.argv[2])
const f=new FBXLoader().parse(a.buffer.slice(a.byteOffset,a.byteOffset+a.length),'')
import {execFileSync} from 'node:child_process'
const dir=process.argv[2].split('/').slice(0,-1).join('/')
const dest='public/local/'+dir.split('/').pop()
f.traverse(m=>{
 if(!m.isMesh)return
 m.material=m.material.map(mat=>{
  const part=mat.name.split('_').pop()
  const src=fs.readdirSync(dir).find(n=>n.endsWith('_'+part+'_color.tga'))
  execFileSync('ffmpeg',['-loglevel','error','-y','-i',dir+'/'+src,'-vf','scale=1024:1024','-q:v','2',dest+part+(part==='opacity'?'.png':'.jpg')])
  return new T.MeshStandardMaterial({name:part})
 })
 m.geometry=mergeVertices(m.geometry,1e-5)
})
fs.writeFileSync(dest+'.glb',new Uint8Array(await new GLTFExporter().parseAsync(f,{binary:true})))

// Local-only conversion of the free 3DPeople FBX. No model data is committed.
import * as T from 'three'
import {FBXLoader} from 'three/addons/loaders/FBXLoader.js'
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js'
import {mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js'
import fs from 'node:fs'
globalThis.FileReader=class{async readAsArrayBuffer(blob){this.result=await blob.arrayBuffer();this.onloadend()}}
T.TextureLoader.prototype.load=()=>new T.Texture()
const a=fs.readFileSync(process.argv[2])
const f=new FBXLoader().parse(a.buffer.slice(a.byteOffset,a.byteOffset+a.length),'')
f.traverse(m=>{
 if(!m.isMesh)return
 m.material=new T.MeshStandardMaterial()
 m.geometry=mergeVertices(m.geometry,1e-5)
})
fs.mkdirSync('public/local',{recursive:true})
fs.writeFileSync('public/local/crew.glb',new Uint8Array(await new GLTFExporter().parseAsync(f,{binary:true})))

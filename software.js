// Low-detail software projection of the same articulated mesh for WebGL-disabled browsers.
import {Matrix4,Vector3} from 'three'
const canvas=document.createElement('canvas'),c=canvas.getContext('2d')
canvas.width=420;canvas.height=438
const vp=new Matrix4(),m=new Matrix4(),a=new Vector3(),b=new Vector3(),d=new Vector3()
const samples=new WeakMap()
function albedo(tex){
 if(!samples.has(tex)){
  const node=document.createElement('canvas');node.width=node.height=512
  const ctx=node.getContext('2d')
  ctx.drawImage(tex.image,0,0,512,512)
  samples.set(tex,ctx.getImageData(0,0,512,512).data)
 }
 return samples.get(tex)
}
function project(mesh,triangles){
 const geo=mesh.geometry,idx=geo.index,position=geo.attributes.position
 if(!idx)return
 const mat=mesh.material
 m.multiplyMatrices(vp,mesh.matrixWorld)
 const verts=[],skinned=[],uv=geo.attributes.uv
 const tex=mat.map&&uv?albedo(mat.map):null
 function vertex(i){
  if(!skinned[i])skinned[i]=mesh.getVertexPosition(i,new Vector3())
  return skinned[i]
 }
 function point(i){
  if(!verts[i])verts[i]=vertex(i).clone().applyMatrix4(m)
  return verts[i]
 }
 const {widthSegments:w,heightSegments:h}=geo.parameters||{}
 function triangle(i,j,k){
  const v=point(i),u=point(j),q=point(k)
  if(v.z>1||q.z>1||u.z>1)return
  a.subVectors(u,v);b.subVectors(q,v);d.crossVectors(a,b)
  if(d.z<=0)return
  a.copy(vertex(i));b.copy(vertex(j));d.copy(vertex(k))
  b.sub(a);d.sub(a);b.cross(d).transformDirection(mesh.matrixWorld)
  const diffuse=Math.max(0,b.y*.57-b.x*.68+b.z*.35)
  const edge=Math.max(0,b.y*.56+b.x*.45-b.z*.7)
  const x=Math.min(511,Math.floor(512*(uv?.getX(i)||0)))
  const y=Math.min(511,Math.floor(512*(1-(uv?.getY(i)||0))))
  const off=4*(x+512*y)
  const channel=(k,f,r)=>Math.min(255,Math.floor((tex?.[off+"rgb".indexOf(k)]??(mat.color[k]**.5*255))*(mat.isMeshBasicMaterial?1:.19+diffuse*f+edge*r)+Math.max(0,b.x)*r*26))
  triangles.push([v.z+u.z+q.z,v,u,q,'rgb('+channel('r',.91,1.1)+','+channel('g',.77,.44)+','+channel('b',.66,.42)+')'])
 }
 if(w&&h&&geo.type==='SphereGeometry'){
  const step=w>50?3:4
  for(let y=0;y<h;y+=step)for(let x=0;x<w;x+=step){
   let l=y*(w+1)+x,r=l+Math.min(step,w-x),o=Math.min(step,h-y)*(w+1)
   triangle(r,l,r+o);triangle(l,l+o,r+o)
  }
 }else if(geo.type==='TubeGeometry'){
  const {tubularSegments:n,radialSegments:r}=geo.parameters
  for(let y=0;y<n;y+=3)for(let x=0;x<r;x+=2){
   const l=y*(r+1)+x,o=Math.min(3,n-y)*(r+1)
   triangle(l,l+o,l+2);triangle(l+o,l+o+2,l+2)
  }
 }else for(let i=0;i<idx.count;i+=3)triangle(idx.getX(i),idx.getX(i+1),idx.getX(i+2))
}
export function software(scene,camera){
 scene.updateMatrixWorld();camera.updateMatrixWorld()
 vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
 const triangles=[]
 scene.traverseVisible(o=>{if(o.isMesh)project(o,triangles)})
 c.clearRect(0,0,420,438)
 c.lineWidth=.7
 for(const [,p,q,r,color] of triangles.sort((a,b)=>b[0]-a[0])){
  c.beginPath();c.moveTo(210+210*p.x,219-219*p.y);c.lineTo(210+210*q.x,219-219*q.y)
  c.lineTo(210+210*r.x,219-219*r.y);c.closePath()
  c.fillStyle=c.strokeStyle=color;c.fill();c.stroke()
 }
 return canvas
}

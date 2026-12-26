import * as T from 'three'
const loader=new T.TextureLoader()
const textures={}
export const castReady=Promise.all(['skin','hide'].map(name=>new Promise((resolve,reject)=>{
 const tex=textures[name]=loader.load('./'+name+'.jpg',resolve,undefined,reject)
 tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
})))
export const hide=textures.hide
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x))
const gauss=(x,y,w,h)=>Math.exp(-((x/w)**2+(y/h)**2))
function add(p,geometry,material,x=0,y=0,z=0){
 const mesh=new T.Mesh(geometry,material);p.add(mesh);mesh.position.set(x,y,z);return mesh
}
// Planar facial UVs on the front hemisphere, with narrow temple seams.
export function face(parent){
 const geo=new T.SphereGeometry(1,144,112)
 const {position:pos,uv}=geo.attributes,colors=[],jaw=[]
 for(let i=0;i<pos.count;i++){
  let x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i)
  const u=Math.abs(x),front=clamp(z*2.8),v=(.5-y*.5)*1.16-.115
  const sx=x*.43
  const tx=clamp(.5+sx,.015,.985),ty=clamp(v,.009,.99)
  uv.setXY(i,tx,1-ty)
  const e=.28,n=.451
  const dx=Math.abs(sx)
  let relief=
    -.225*gauss(dx-.176,v-e,.119,.085)
    +.073*gauss(dx-.2,v-e+.11,.17,.064)
    +.14*gauss(dx,v-n+.118,.049,.176)
    +.215*gauss(dx,v-n,.066,.061)
    +.095*gauss(dx-.076,v-n,.04,.046)
    +.083*gauss(dx-.244,v-n+.026,.115,.084)
    -.098*gauss(dx-.288,v-.62,.098,.106)
    +.116*gauss(dx,v-.74,.183,.16)
    +.146*gauss(dx,v-.938,.146,.115)
  {
   relief-=.52*Math.exp(-((dx/.076)**4+((v-.764)/.133)**4))
   relief+=.09*gauss(dx-.104,v-.75,.032,.146)
  }
  const w=.21,h=.323,d=.216
  const xx=x*w*(1+Math.min(0,y)*.15),yy=y*h,zz=d*(z+front*(relief+.14*u*u))
  pos.setXYZ(i,xx,yy,zz)
  const open=clamp((v-.59)*3.6)*front*gauss(dx,v-.89,.285,.39)
  jaw.push(xx+open*.028,yy-open*h*.28,zz-open*d*.11)
  const shade=clamp(z*3,.02)*clamp((v+.19)*6,.24)
  colors.push(shade,shade,shade)
 }
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geo.morphAttributes.position=[new T.Float32BufferAttribute(jaw,3)]
 geo.computeVertexNormals()
 const map=textures.skin
 const m=new T.MeshStandardMaterial({map,vertexColors:true,bumpMap:map,bumpScale:.003,roughness:.54})
 // Add a grazing wet sheen without brightening the sockets.
 m.onBeforeCompile=s=>{
  s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`
  #include <map_fragment>
  vec2 fleshUV=vec2(vMapUv.x-.5,1.-vMapUv.y);
  float pore=texture2D(map,fract(3.7*vMapUv)).g;
  float tearX=abs(fleshUV.x+.009*sin(fleshUV.y*32.)+.017*sin(fleshUV.y*9.));
  float drip=1.-smoothstep(.004,.027+pore*.052,abs(tearX-.174));
  drip*=smoothstep(.29,.35,fleshUV.y)*(1.-smoothstep(.43,.91,fleshUV.y+fleshUV.x*.53));
  float wound=abs(length((fleshUV-vec2(.0,.79))*vec2(1.86,1.))-.184);
  float smear=(1.-smoothstep(.014,.045+pore*.23,wound))*smoothstep(.48,.67,fleshUV.y);
  float wet=clamp(max(drip,smear)*(.81+pore),0.,1.);
  float y=fleshUV.y;
  float x=fleshUV.x;
  float scar=abs(x-.258+.24*(y-.41)+.009*sin(y*57.)+.035*(pore-.15));
  float tear=(1.-smoothstep(.007,.044,scar))*smoothstep(.15,.32,y)*(1.-smoothstep(.55,.73,y));
  float run=abs(tearX-.143-.014*sin(23.*y));
  float rivulet=(1.-smoothstep(.003,.013+.027*pore,run))*smoothstep(.28,.39,y);
  float lips=1.-smoothstep(.036,.098+pore*.15,wound);
  wet=max(wet,max(tear,rivulet));
  wet=max(wet,lips*smoothstep(.49,.64,y));
  float socket=length((vec2(abs(x),y)-vec2(.176,.28))*vec2(1.,1.42));
  diffuseColor.rgb*=.055+.945*smoothstep(.05,.121,socket);
  vec3 blood=vec3(.086+.19*pore,.0018,.0034)*(.67+.7*sin(9.*x+3.*y)*sin(17.*y));
  diffuseColor.rgb=mix(diffuseColor.rgb,blood,clamp(wet*1.24,0.,1.));
  diffuseColor.rgb*=1.-.83*tear*(1.-smoothstep(.002,.01,scar));
  float pupil=length((vec2(abs(x),y)-vec2(.176,.28))*vec2(1.9,1.));
  totalEmissiveRadiance+=vec3(1.,.49,.22)*(1.-smoothstep(.004,.014,pupil));
  `).replace('#include <roughnessmap_fragment>',`
  #include <roughnessmap_fragment>
  roughnessFactor=mix(roughnessFactor,.24,wet);
  `)
  s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
  float grazing=pow(1.-max(0.,dot(normal,normalize(vViewPosition))),3.);
  outgoingLight+=grazing*diffuseColor.rgb*vec3(.13,.21,.25);
  #include <opaque_fragment>`)
 }
 return add(parent,geo,m)
}

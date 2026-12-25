import * as T from 'three'
const loader=new T.TextureLoader()
const textures={}
export const castReady=Promise.all(['skin','faces','hide'].map(name=>new Promise((resolve,reject)=>{
 const tex=textures[name]=loader.load('./'+name+'.jpg',resolve,undefined,reject)
 tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
})))
export const hide=textures.hide
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x))
const gauss=(x,y,w,h)=>Math.exp(-((x/w)**2+(y/h)**2))
const sphere=new T.SphereGeometry(1,18,14)
const mat=(color,r=.67)=>new T.MeshStandardMaterial({color,roughness:r})
function joint(p,x=0,y=0,z=0){
 const node=new T.Group();p.add(node);node.position.set(x,y,z);return node
}
function add(p,geometry,material,x=0,y=0,z=0){
 const mesh=new T.Mesh(geometry,material);p.add(mesh);mesh.position.set(x,y,z);return mesh
}
function mass(p,m,x,y,z,w,h,d){
 const o=add(p,sphere,m,x,y,z);o.scale.set(w,h,d);return o
}
const dark=mat(0x100e0e),zip=mat(0x68635b,.35)
// Planar facial UVs on the front hemisphere, with narrow temple seams.
export function face(parent,id=-1){
 const horror=id<0, geo=new T.SphereGeometry(1,horror?144:72,horror?112:64)
 const {position:pos,uv}=geo.attributes,colors=[],jaw=[]
 for(let i=0;i<pos.count;i++){
  let x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i)
  const u=Math.abs(x),front=clamp(z*2.8),v=(.5-y*.5)*(horror?1.23:1.32)-(horror?.177:.264)
  const sx=x*(horror?.43:.462)
  const tx=clamp(.5+sx,.015,.985),ty=clamp(v,.009,.99)
  uv.setXY(i,horror?tx:(id%2+tx)/2,horror?1-ty:1-(Math.floor(id/2)+ty)/2)
  const e=horror?.28:.29,n=horror?.451:.52
  const dx=Math.abs(sx)
  let relief=
    -.135*gauss(dx-(horror?.176:.22),v-e,.119,.085)
    +.073*gauss(dx-.2,v-e+.11,.17,.064)
    +.14*gauss(dx,v-n+.118,.049,.176)
    +.215*gauss(dx,v-n,.066,.061)
    +.095*gauss(dx-.076,v-n,.04,.046)
    +.083*gauss(dx-.244,v-n+.026,.115,.084)
    -.098*gauss(dx-.288,v-.62,.098,.106)
    +.116*gauss(dx,v-.74,.183,.16)
    +.146*gauss(dx,v-.938,.146,.115)
  if(horror){
   relief-=.52*Math.exp(-((dx/.076)**4+((v-.764)/.133)**4))
   relief+=.09*gauss(dx-.104,v-.75,.032,.146)
  }else relief-=.064*gauss(dx,v-.75,.154,.022)
  const w=horror?.209:.091,h=horror?.342:.127,d=horror?.216:.103
  const xx=x*w*(1+Math.min(0,y)*.15),yy=y*h,zz=d*(z+front*(relief+.14*u*u))
  pos.setXYZ(i,xx,yy,zz)
  const open=clamp((v-.59)*3.6)*front*gauss(dx,v-.89,.285,.39)
  jaw.push(xx,yy-open*h*.18,zz-open*d*.09)
  const shade=clamp(z*3,.02)*clamp((v+.19)*6,.24)
  colors.push(shade,shade,shade)
 }
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geo.morphAttributes.position=[new T.Float32BufferAttribute(jaw,3)]
 geo.computeVertexNormals()
 const map=horror?textures.skin:textures.faces
 const m=new T.MeshStandardMaterial({map,vertexColors:true,bumpMap:map,bumpScale:horror?.004:.0015,roughness:horror?.48:.58})
 // Add a grazing wet sheen without brightening the sockets.
 m.onBeforeCompile=s=>{
  s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
  float grazing=pow(1.-max(0.,dot(normal,normalize(vViewPosition))),3.);
  outgoingLight+=grazing*diffuseColor.rgb*vec3(.13,.21,.25);
  #include <opaque_fragment>`)
 }
 return add(parent,geo,m)
}
// Build clothing around elliptical cross sections with wrinkled hems.
function garment(p,m,rings,fold=.008){
 const geom=new T.BufferGeometry(),xyz=[],uv=[],ix=[],n=32
 const rows=(rings.length-1)*4
 for(let j=0;j<=rows;j++){
  const i=Math.min(rings.length-2,Math.floor(j/4)),f=j/4-i
  const [y,w,d,offset]=rings[i].map((a,k)=>a*(1-f)+rings[i+1][k]*f)
  for(let s=0;s<=n;s++){
   const a=s/n*Math.PI*2,wave=fold*(.55*Math.sin(a*9+y*19)+.38*Math.cos(a*5-y*45)+.32*Math.sin(a*2-y*76))
   xyz.push((w+wave)*Math.sin(a),y,offset+(d+wave)*Math.cos(a));uv.push(s/n,j/rows)
   const k=j*(n+1)+s
   if(s<n&&j<rows)ix.push(k,k+n+1,k+1,k+1,k+n+1,k+n+2)
  }
 }
 geom.setAttribute('position',new T.Float32BufferAttribute(xyz,3));geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geom.setIndex(ix);geom.computeVertexNormals()
 m.side=T.DoubleSide;return add(p,geom,m)
}
function tube(p,m,pts,r){
 return add(p,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(v=>new T.Vector3(...v))),18,r,7),m)
}
function buildRunner(scene,id){
 const root=joint(scene),hips=joint(root),torso=joint(hips),head=joint(torso,0,.7,.027)
 const jacket=mat([0x303942,0x661e19,0x5f5849,0x272928][id]),jeans=mat(0x171b22),skin=mat([0x563529,0x9c6249,0x4c2b20,0xb68167][id])
 const trim=mat([0xbcb9a9,0x311914,0x2b251c,0x747367][id])
 const skull=face(head,id)
 mass(head,dark,0,.068,-.028,.099,.082,.107)
 if(id===2)mass(head,dark,0,.09,-.083,.108,.109,.098)
 if(id===1)mass(head,dark,0,.01,-.087,.101,.162,.069)
 if(id===0||id===3){
  mass(head,jeans,0,.094,-.012,.102,.081,.117)
  mass(head,jeans,0,.068,.087,.102,.011,.09)
 }
 mass(torso,skin,0,.566,.01,.065,.12,.064)
 garment(torso,jacket,[[.555,.09,.08,0],[.5,.216,.119,0],[.385,.215,.148,.01],[.18,.166,.119,0],[.09,.19,.13,0],[-.035,.185,.134,0],[-.048,.146,.116,0]],.013)
 mass(torso,jacket,0,.506,-.085,.185,.108,.147)
 tube(torso,zip,[[0,.515,.108],[0,.39,.156],[.007,.22,.126],[0,0,.139]],.003)
 if(id%2===0)tube(torso,zip,[[-.075,.545,.07],[-.063,.446,.152],[0,.364,.17],[.067,.448,.148],[.075,.545,.07]],.004)
 mass(hips,jeans,0,0,0,.174,.106,.113)
 const limbs=[]
 for(const s of [-1,1]){
  mass(head,skin,s*.086,-.008,0,.015,.032,.017)
  const shoulder=joint(torso,s*.194,.457),elbow=joint(shoulder,0,-.307),hand=joint(elbow,0,-.271)
  mass(shoulder,jacket,0,0,0,.087,.084,.097)
  garment(shoulder,jacket,[[.053,.051,.058,0],[-.034,.093,.094,0],[-.205,.072,.074,0],[-.325,.074,.076,0]])
  garment(shoulder,trim,[[-.095,.093,.092,0],[-.115,.09,.091,0]],.003)
  mass(elbow,jacket,0,0,0,.074,.079,.076)
  garment(elbow,jacket,[[.015,.069,.079,0],[-.1,.071,.071,0],[-.232,.056,.06,0],[-.265,.041,.044,0]])
  mass(hand,skin,0,-.043,0,.036,.066,.043)
  for(let j=0;j<4;j++)mass(hand,skin,-s*.019,-.088,j*.017-.025,.02,.033,.011)
  mass(hand,skin,-s*.032,-.04,.025,.018,.039,.02)
  const thigh=joint(hips,s*.089,0),knee=joint(thigh,0,-.43)
  garment(thigh,jeans,[[.05,.092,.11,0],[-.147,.094,.106,0],[-.405,.065,.077,0],[-.45,.062,.073,0]])
  mass(knee,jeans,0,0,0,.068,.076,.076)
  garment(knee,jeans,[[.01,.066,.074,0],[-.16,.075,.086,-.019],[-.392,.055,.066,0]])
  mass(knee,dark,0,-.409,.048,.068,.065,.133)
  mass(knee,trim,0,-.449,.052,.07,.021,.138)
  limbs.push({s,shoulder,elbow,thigh,knee})
 }
 root.scale.setScalar([1.04,.966,.991,1.08][id]);root.visible=false
 return {root,animate(distance,t,side,run){
  const phase=(6-distance)*3.5
  root.visible=true;root.position.set(side*(.42+.15*Math.cos(distance*1.5)),0,-distance)
  root.rotation.y=-side*.1
  hips.position.y=.891+.044*Math.sin(phase*2)*run
  torso.rotation.set(.22+.072*run,.18*Math.cos(phase),.064*Math.sin(phase))
  head.rotation.set(-.24+.05*Math.cos(phase*2),-.22*Math.cos(phase)-.26*side*Math.sin(t*2),.03*Math.sin(phase))
  skull.morphTargetInfluences[0]=.3+.23*Math.cos(t*8)
  for(const {s,shoulder,elbow,thigh,knee} of limbs){
   const a=s*Math.sin(phase)*run
   shoulder.rotation.set(.55+.73*a,0,s*.216)
   elbow.rotation.x=-1.18+.25*a
   thigh.rotation.x=-.36-.77*a
   knee.rotation.x=.27+run*Math.max(0,Math.cos(phase)*s)*1.49
  }
 }}
}
export function crew(scene){
 const runners=Array.from({length:4},(_,i)=>buildRunner(scene,i))
 return (g,t)=>{
  for(let a of runners)a.root.visible=false
  if(g.phase!=='open'||g.rescued>=g.total)return false
  const p=g.times[g.rescued]-g.elapsed
  if(p>2.25)return false
  const id=(g.person+g.rescued)%4,side=id%2?1:-1
  runners[id].animate(.04+2.6*p,t,side,g.calling?1:0)
  return true
 }
}

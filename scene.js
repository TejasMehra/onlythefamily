import {scanReady} from './runner.js'
import {optics} from './optics.js'
import {castReady} from './cast.js'
import {creature} from './stalker.js'
const screen=document.querySelector('canvas'),canvas=document.createElement('canvas'),c=canvas.getContext('2d',{alpha:false})
const present=optics(screen,canvas)
const images={}
export const ready=Promise.all([castReady,scanReady,...['laundry','red','cab','door','hallway','garage'].map(n=>{
 const img=images[n]=new Image()
 img.src='./'+n+'.jpg'
 return img.decode()
})])
const grain=document.createElement('canvas');grain.width=grain.height=256
const gc=grain.getContext('2d'),pixels=gc.createImageData(256,256)
for(let i=0;i<pixels.data.length;i+=4){
 pixels.data[i]=pixels.data[i+1]=pixels.data[i+2]=Math.random()*255
 pixels.data[i+3]=7
}
gc.putImageData(pixels,0,0)
const noise=c.createPattern(grain,'repeat')
let W,H,unit,dx,dy,bx=0,by=0
function size(){
 W=innerWidth;H=innerHeight
 const ratio=Math.min(2,devicePixelRatio,1920/W,1550/H)
 screen.width=canvas.width=W*ratio;screen.height=canvas.height=H*ratio
 c.setTransform(ratio,0,0,ratio,0,0)
 unit=Math.min(H/766,Math.max(W/1612,H/903))
 if(W/H<.82)unit=W/715
}
size();addEventListener('resize',size)
export function aim(x,y){return [(x-dx)/unit/674,(y-dy)/unit/701]}
function fill(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
function glow(x,y,r,color){
 let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'transparent')
 fill(x-r,y-r,r*2,r*2,g)
}
function figure(g,t,mouse){
 const canvas3D=creature(g,t,mouse.x/W-.5)
 if(!canvas3D)return
 if(g.phase==='open'&&g.rescued<g.total){
  const {runnerX,z}=g.blocking
  if(z>2.55){
   c.save();c.translate(337+701*runnerX/z,701*(.5+1.27/z));c.scale(1,.2)
   glow(0,0,345/z,'#000000ed');c.restore()
  }
 }
 if(g.visible&&g.depth>2.6){
  c.save()
  c.translate(g.target.x*674,701*(.5+1.27/g.depth))
  c.scale(1,.22)
  glow(0,0,220,'#000000f8')
  c.restore()
 }
 // Rippling floor reflection at the projected contact plane.
 const d=g.visible?g.depth:(g.times[g.rescued]-g.elapsed)*2.6
 if(d>2.55){
  const line=701*(.5+1.27/d)
  c.save();c.translate(0,line);c.scale(1,-1);c.globalAlpha=.24
  for(let i=0;i<701-line;i+=4){
   const y=line-i-4
   c.drawImage(canvas3D,0,y*canvas3D.height/701,canvas3D.width,4.7*canvas3D.height/701,Math.sin(t*2.1+42*i)*2,-i-4,674,4.4)
  }
  c.restore()
 }
 c.drawImage(canvas3D,0,0,674,701)
}
function threshold(g,t){
 const portrait=creature(g,t,0)
 fill(0,0,674,701,'#0206068a')
 glow(337,207,300,'#91c7c340')
 const water=382
 c.save();c.beginPath();c.rect(0,0,674,water);c.clip()
 c.drawImage(portrait,0,0,674,701)
 c.restore()
 fill(0,water,674,701-water,'#071316db')
 for(let i=0;i<245;i+=3){
  const dx=(2+i*.027)*(Math.sin(t*3+i*.36)+.49*Math.sin(i*.97-t*2))
  c.globalAlpha=.26
  c.drawImage(images.hallway,0,(water-i)*images.hallway.height/701,images.hallway.width,4,dx-10,water+i,694,3.4)
  if(!g.bait){
   c.globalAlpha=.89-i/410
   c.drawImage(portrait,0,(water-i*1.47-5)*portrait.height/701,portrait.width,6,dx,water+i,674,3.5)
  }
 }
 c.globalAlpha=1
 for(let i=0;i<10;i++)fill(87+i*14,water+3*i,496-i*24,.85,'#b5f9ff36')
}
function hallway(t,g,mouse){
 const bg=[8,4].includes(g.floor)?images.laundry:[6,3].includes(g.floor)?images.red:g.garage?images.garage:images.hallway
 c.save();c.beginPath();c.rect(0,0,674,701);c.clip()
 c.drawImage(bg,-5,-3,684,707)
 // The corridor floor reflects the actual overhead lights. Advect the
 // mirrored sample along intersecting ripples from the leaking ceiling.
 c.save()
 for(let i=0;i<62;i++){
  const y=475+i*3.7,v=i/62
  const wave=Math.sin(1.66*i+t*3.6)+.58*Math.sin(3.14*i-t*5.4)
  const shift=(1+4*v)*wave+g.impact*3*Math.sin(i*3)
  c.globalAlpha=.17+v*.22+.04*wave
  c.drawImage(bg,0,Math.max(0,(350-5*i+wave*4))*bg.height/707,bg.width,6*bg.height/707,-6+shift,y,686,4.15)
 }
 c.globalAlpha=1
 c.globalCompositeOperation='screen'
 for(let i=0;i<12;i++){
  const u=(t*(.56+.043*i)+i*.739)%1,x=39+(i*145)%580,y=498+(i*83)%190
  c.globalAlpha=.36*(1-u)**2
  c.strokeStyle='#bce1ea';c.lineWidth=.85
  for(const r of [u*52,u*52-9]){
   if(r<=0)continue
   c.beginPath();c.ellipse(x,y,r,r*.17,0,0,Math.PI*2);c.stroke()
  }
 }
 c.restore()
 if(g.checking){threshold(g,t);c.restore();return}
 if(g.visible||['open','jam','closing'].includes(g.phase))figure(g,t,mouse)
 const [mx,my]=aim(mouse.x,mouse.y)
 let beam=c.createRadialGradient(mx*674,my*701,10,mx*674,my*701,340)
 beam.addColorStop(0,'#03040622');beam.addColorStop(.58,'#02040374');beam.addColorStop(1,'#020304a8')
 fill(0,0,674,701,beam)
 if(g.pulse>.09)fill(0,0,674,701,'#000e')
 if(g.flash>0){
  c.globalCompositeOperation='screen';c.globalAlpha=g.flash*2.4

  glow(mx*674,my*701,630,'#fff8ceee');c.globalAlpha=1;c.globalCompositeOperation='source-over'
 }
 const d=337*g.gap
 for(let i of [-1,1]){
  const edge=337+i*d
  c.shadowBlur=25;c.shadowColor='black'
  c.drawImage(images.door,i<0?0:images.door.width/2,0,images.door.width/2,images.door.height,edge+(i<0?-338:0),0,338,701)
  c.shadowBlur=0
  fill(edge,0,2,701,'#120f0a')
 }
 let shade=c.createLinearGradient(0,0,0,701)
 shade.addColorStop(0,'#0009');shade.addColorStop(.11,'transparent');shade.addColorStop(.8,'transparent');shade.addColorStop(1,'#0008')
 fill(0,0,674,701,shade)
 c.restore()
}
export function draw(t,game,mouse){
 if(!game)return
 const g=game
 const travel=g.phase==='travel',danger=g.phase==='jam',quake=g.checking?0:g.phase==='open'&&g.visible?.12+3*g.impact:g.phase==='sealed'&&g.rescued?12*Math.exp(-g.t*5):danger?1.2+7*g.kick:travel?1.4:.12
 bx+=((mouse.x/W-.5)*15-bx)*.045;by+=((mouse.y/H-.5)*9-by)*.045
 const x=W/2-unit*836+bx+Math.sin(t*1.24)*2+quake*Math.sin(t*55)
 const y=H/2-unit*470+by+Math.cos(t*1.85)*2+quake*Math.cos(t*63)-(W/H<.82?H*.062:0)
 dx=x+499*unit;dy=y+175*unit
 c.save();fill(0,0,W,H,'#060605')
 c.translate(x,y);c.scale(unit,unit)
 c.drawImage(images.cab,0,0,1672,941)
 // A bootleg track list pinned to the wood panel.
 c.save();c.translate(208,286);c.rotate(.18);c.transform(1,.17,0,1,0,0)
 c.textAlign='center';c.fillStyle='#160d08cb'
 c.font='27px "Pirata One"';c.fillText('Vespers',0,-15)
 c.font='bold 12px monospace';c.fillText('SIDE B',0,12);c.fillText('03 : 16',0,31);c.fillText('OTF   /   2019',0,60)
 c.restore()
 c.save();c.translate(499,175);hallway(t,g,mouse);c.restore()
 fill(758,96,157,35,'#0d0806')
 c.textAlign='center';c.font='bold 29px monospace';c.shadowColor='#ff5114';c.shadowBlur=12
 c.fillStyle='#ff9a47';c.fillText((travel?'▼ ':'')+(g.floor===1?'G':String(g.floor).padStart(2,'0')),836,123)
 c.shadowBlur=0
 if(travel)glow(1448,262+(10-g.floor)*34,48,'#ffa143bb')
 if(g.gap>0){c.globalCompositeOperation='screen';glow(833,439,500,g.garage?'#4880aa27':'#97b58122');c.globalCompositeOperation='source-over'}
 c.restore()
 const shade=c.createRadialGradient(W/2,H*.45,Math.min(W,H)*.22,W/2,H*.45,Math.max(W,H)*.64)
 shade.addColorStop(0,'#01050700');shade.addColorStop(.66,'#08060163');shade.addColorStop(1,'#020202fa')
 fill(0,0,W,H,shade)
 if(!g.checking&&g.pulse>.07||travel&&Math.sin(t*17)>.95)fill(0,0,W,H,'#07040375')
 if(g.phase==='death'){
  fill(0,0,W,H,'black')
  if(g.cause==='impostor'&&g.t<.44){
   const mask=Object.assign(Object.create(g),{phase:'open',checking:true,suspect:g.rescued,impostor:true})
   const scale=H*(1.55+g.t*5)
   c.drawImage(creature(mask,t,0),W/2-scale*.574,H*.5-scale*.34,scale,scale)
   fill(0,0,W,H,'#8b000046')
  }else if(g.t>.22&&g.t<1.36){
   let s=Math.min(Math.max(W,H),H*1.45)*(.94+Math.min(.24,(g.t-.22)*.82))
   c.drawImage(creature(g,t,0),W/2-s*.5+Math.sin(t*98)*10,H/2-s*.54+Math.sin(t*70)*10,s,s)
  }
 }
 // Persistent, seeded spray from a shoulder impact. Keep the sightline clear.
 if(g.hitIndex>=0&&g.phase==='open'&&!g.checking){
  const age=Math.max(0,g.t-g.hitTime)
  const side=(g.person+g.hitIndex)%2?1:-1
  c.save()
  for(let i=1;i<=58;i++){
   const k=(i*37%59)/59,r=(1+9*k**5)*unit
   const x=W*(.5+side*(.24+.255*Math.sin(i*17)**2))
   const y=H*(.14+.67*((i*73)%89)/89)+Math.min(78,age*14)*k*k
   c.globalAlpha=.78*Math.min(1,age*13)*Math.max(0,1-age*.11)
   c.fillStyle='#470003';c.beginPath();c.ellipse(x,y,r,r*(1+k*k*age*.36),.09,0,Math.PI*2);c.fill()
   if(r>3)fill(x-r*.6,y-r*.6,r*.43,1,'#c26056')
  }
  c.restore()
 }
 c.save();c.translate(Math.random()*-255,Math.random()*-255);fill(0,0,W+256,H+256,noise);c.restore()
 present(t,g)
}

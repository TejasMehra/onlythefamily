const canvas=document.querySelector('canvas'),c=canvas.getContext('2d',{alpha:false})
const images={}
export const ready=Promise.all(['laundry','red','cab','door','hallway','garage','visitor','inside','runners'].map(n=>{
 const img=images[n]=new Image()
 img.src='./'+n+(['visitor','runners'].includes(n)?'.png':'.jpg')
 return img.decode()
}))
const grain=document.createElement('canvas');grain.width=grain.height=256
const gc=grain.getContext('2d'),pixels=gc.createImageData(256,256)
for(let i=0;i<pixels.data.length;i+=4){
 pixels.data[i]=pixels.data[i+1]=pixels.data[i+2]=Math.random()*255
 pixels.data[i+3]=16
}
gc.putImageData(pixels,0,0)
const noise=c.createPattern(grain,'repeat')
let W,H,unit,dx,dy,bx=0,by=0
function size(){
 W=innerWidth;H=innerHeight
 const ratio=Math.min(2,devicePixelRatio,1920/W,1550/H)
 canvas.width=W*ratio;canvas.height=H*ratio
 c.setTransform(ratio,0,0,ratio,0,0)
 unit=Math.min(H/770,Math.max(W/1672,H/941))
 if(W/H<.82)unit=W/715
}
size();addEventListener('resize',size)
export function aim(x,y){return [(x-dx)/unit/674,(y-dy)/unit/701]}
function fill(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
function glow(x,y,r,color){
 let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'transparent')
 fill(x-r,y-r,r*2,r*2,g)
}
function figure(g){
 const {h,top,x}=g.target
 c.save();c.translate(x*674,350);c.scale(x>.6?-1:1,g.upside?-1:1)
 const s=h*701,y=top*701-350
 if(g.stage<2&&!g.upside){
  c.save();c.globalAlpha=.18;c.translate(0,y+s);c.scale(1,-.62)
  c.drawImage(images.visitor,-s*.5,-s,s,s);c.restore()
 }
 c.drawImage(images.visitor,-s*.5,y,s,s)
 c.restore()
}
function hallway(t,g,mouse){
 const bg=[8,4].includes(g.floor)?images.laundry:[6,3].includes(g.floor)?images.red:g.garage?images.garage:images.hallway
 c.save();c.beginPath();c.rect(0,0,674,701);c.clip()
 c.drawImage(bg,-5,-3,684,707)
 for(let i=0;i<28;i++){
  let y=496+i*7
  c.drawImage(bg,0,(y+3)*bg.height/707,bg.width,7.5*bg.height/707,-5+Math.sin(t*2+i*42)*1.7,y,684,7.5)
 }
 if(g.visible)figure(g)
 if(g.phase==='open'&&g.rescued<g.total){
  let p=g.times[g.rescued]-g.elapsed
  if(p<.89){
   let k=1-p/.89,s=240+780*k*k
   c.drawImage(images.runners,(g.person+g.rescued)%3*724,0,724,724,338-s/2+(g.person%2?-1:1)*(290-360*k),570-s*.54+Math.sin(k*17)*12,s,s)
  }
 }
 const [mx,my]=aim(mouse.x,mouse.y)
 let beam=c.createRadialGradient(mx*674,my*701,10,mx*674,my*701,340)
 beam.addColorStop(0,'#03040622');beam.addColorStop(.58,'#02040374');beam.addColorStop(1,'#020304a8')
 fill(0,0,674,701,beam)
 if(g.pulse>.05)fill(0,0,674,701,'#000e')
 if(g.flash>0){
  c.globalCompositeOperation='screen';c.globalAlpha=g.flash*2.4

  glow(mx*674,my*701,630,'#fff8ceee');c.globalAlpha=1;c.globalCompositeOperation='source-over'
 }
 if(g.phase==='jam'||g.phase==='breach'){
  c.drawImage(images.inside,-132,-10,949,872)
  fill(0,0,674,701,'#0004')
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
 const g=game||{phase:'title',floor:9,gap:.15+.014*Math.sin(t*.65),visible:true,stage:2,target:{x:.56,h:.87,top:.1}}
 const travel=g.phase==='travel',danger=g.phase==='jam',quake=danger?4:travel?1.4:.12
 bx+=((mouse.x/W-.5)*15-bx)*.045;by+=((mouse.y/H-.5)*9-by)*.045
 const x=W/2-unit*836+bx+Math.sin(t*1.24)*2+quake*Math.sin(t*55)
 const y=H/2-unit*470+by+Math.cos(t*1.85)*2+quake*Math.cos(t*63)-(W/H<.82?H*.062:0)
 dx=x+499*unit;dy=y+175*unit
 c.save();fill(0,0,W,H,'#060605')
 c.translate(x,y);c.scale(unit,unit)
 c.drawImage(images.cab,0,0,1672,941)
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
 if(g.pulse>.07||travel&&Math.sin(t*17)>.95)fill(0,0,W,H,'#07040375')
 if(g.phase==='death'){
  fill(0,0,W,H,'black')
  if(g.t>.22&&g.t<1.36){
   let s=Math.max(W,H)*(1+Math.min(.43,(g.t-.22)*2))
   c.drawImage(images.inside,W/2-s*.42+Math.sin(t*98)*10,H/2-s*.42+Math.sin(t*70)*10,s,s)
  }
 }
 c.save();c.translate(Math.random()*-255,Math.random()*-255);fill(0,0,W+256,H+256,noise);c.restore()
}

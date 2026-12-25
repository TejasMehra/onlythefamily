import * as T from 'three'
const renderer=new T.WebGLRenderer({antialias:true}),scene=new T.Scene(),cam=new T.PerspectiveCamera(54,1,.05,100)
document.querySelector('#world').append(renderer.domElement)
const target=new T.WebGLRenderTarget(1,1,{samples:2})
function resize(){
 let w=innerWidth,h=innerHeight,d=Math.min(devicePixelRatio,1.5,1800/w,1600/h)
 renderer.setPixelRatio(d);renderer.setSize(w,h);target.setSize(Math.floor(w*d),Math.floor(h*d))
 cam.aspect=w/h;cam.updateProjectionMatrix()
}
resize();addEventListener('resize',resize)
cam.position.y=1.25
const root=new T.Group(),mat=new T.MeshStandardMaterial({color:0x13191b,roughness:.74})
scene.add(root)
function joint(parent,x,y,z=0){
 let g=new T.Group();parent.add(g);g.position.set(x,y,z);return g
}
const sphere=new T.SphereGeometry(1,24,16)
function oval(p,x,y,z,a,b,c,m=mat){
 let o=new T.Mesh(sphere,m);p.add(o);o.position.set(x,y,z);o.scale.set(a,b,c);return o
}
const torso=joint(root,0,.93),head=joint(torso,0,.68)
oval(torso,0,.29,0,.226,.358,.145)
oval(torso,0,.08,0,.18,.2,.14)
oval(torso,0,.585,0,.082,.15,.082)
oval(head,0,.053,0,.117,.151,.132)
oval(head,0,0,.055,.093,.106,.092)
oval(head,0,.02,.14,.022,.034,.022)
oval(torso,0,.432,-.018,.28,.153,.15)
oval(torso,0,.532,-.065,.18,.102,.13)
oval(torso,0,.16,0,.216,.218,.15)
const hood=oval(head,0,.05,-.037,.16,.18,.155)
const hair=Array.from({length:15},(_,i)=>oval(head,.115*Math.sin(i*.419),.018,.127*Math.cos(i*.419)-.02,.024,.11+.075*Math.sin(i*3.45),.031))
for(let i=0;i<7;i++){
 const rib=oval(torso,0,.18+i*.044,.052,.215+.012*Math.sin(i*.65),.024,.131)
 rib.rotation.x=-.21
}
oval(head,0,-.038,.135,.047,.081,.009,new T.MeshBasicMaterial({color:0x000000}))
let eyes=new T.MeshBasicMaterial()
let limbs=[-1,1].map(s=>{
 oval(head,s*.046,.047,.139,.018,.012,.016,eyes)
 let arm=joint(torso,s*.19,.45),elbow=joint(arm,0,-.32),leg=joint(root,s*.1,.94),knee=joint(leg,0,-.447)
 oval(arm,0,-.116,0,.087,.226,.091);oval(elbow,0,-.119,0,.067,.192,.068)
 oval(elbow,0,-.325,0,.044,.084,.052)
 for(let i=0;i<4;i++)oval(elbow,0,-.405,.024*i-.04,.012,.057,.012)
 oval(leg,0,-.19,0,.107,.296,.12);oval(knee,0,-.18,0,.08,.266,.085);oval(knee,0,-.425,.04,.084,.062,.15)
 return {arm,elbow,leg,knee,s}
})
function light(color,x,y,z,p){
 let l=new T.DirectionalLight(color,p);l.position.set(x,y,z);scene.add(l);return l
}
light(0x78faff,-1,2,-3,6);light(0xff3524,2,1,-2,4)
let flash=light(0x928cff,0,1,3,0)
const loader=new T.TextureLoader(),pointer=new T.Vector2()
addEventListener('pointermove',e=>pointer.set(e.clientX/innerWidth-.5,.5-e.clientY/innerHeight))
let u={}
for(let [k,value] of Object.entries({rush:0,chapter:0,focus:0,feet:0,attack:0,echo:loader.load("./echo.jpg"),lift:loader.load('./lift.jpg'),hall:loader.load('./hall.jpg'),actor:target.texture,t:0,aspect:1,door:0,play:0,uvLight:0,aim:new T.Vector2(),shock:0,mirror:1}))u[k]={value}
const screen=new T.Scene(),camera=new T.Camera()
screen.add(new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:u,vertexShader:`
varying vec2 v;
void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`,fragmentShader:`
varying vec2 v;
uniform sampler2D echo,lift,hall,actor;
uniform float rush,chapter,focus,feet,attack,t,aspect,door,play,uvLight,shock,mirror;
uniform vec2 aim;
float hash(vec2 p){return fract(sin(dot(p,vec2(41.23,73.71)))*43758.54);}
void main(){
 vec2 scale=min(vec2(1.),vec2(aspect/1.7778,1.7778/aspect))*.974;
 vec2 q=v+aim*.016+vec2(sin(1.2*t),cos(1.7*t))*(.0015+shock*.017);
 q=mix(q,vec2(.5,.02)+(q-vec2(.5,0.))*.69,focus);
 vec2 p=(q-.5)*scale+.5;
 float x=abs(p.x-.5),y=p.y;
 float wet=smoothstep(.0,.25,.421-y)*(1.-smoothstep(.253,.28,x));
 vec2 flow=vec2(sin(y*342.+t*2.+sin(p.x*58.+t)),cos(y*697.-t*3.+sin(p.x*97.)));
 float ring=0.;
 for(int i=0;i<8;i++){
 float f=float(i),a=fract(t*.73+f*.371);
 vec2 c=vec2(.29+.42*hash(vec2(f,floor(t*.73+f*.371))),.1+.25*hash(vec2(f,3.)));
 vec2 r=(p-c)*vec2(1.,2.7);
 float d=length(r)-a*.064;
 float h=exp(-abs(d)*220.)*(1.-a)*sin(d*620.);
 flow+=normalize(r)*h*6.;ring+=h;
 }
 vec2 st=p+wet*flow*vec2(.003,.002);
 vec3 col=texture2D(lift,st).rgb;
 float opening=step(x,.266)*step(.084,y)*step(y,.868);
 if(play>.5 && opening>.5){
 vec2 h=(st-.5)*vec2(1.67,1.24)+.5;
 col=texture2D(hall,h).rgb;
 vec4 b=texture2D(actor,q);
 vec4 refl=texture2D(actor,vec2(q.x,2.*feet-q.y)+flow*.004);
 col=mix(col,refl.rgb,.88*refl.a*mirror*step(q.y,feet)*smoothstep(.03,.1,q.y));
 col=mix(col,b.rgb,b.a);
 col+=uvLight*vec3(.21,.018,.008)*exp(-length((p-.5)*vec2(4.,2.)));
 }
 col+=ring*wet*.65;
 if(chapter>1.5)col=mix(col,col.bgr,.58);
 else if(chapter>.5)col*=vec3(.69,.91,1.24);
 
 if(opening>.5&&x>.266*(1.-door)){
 float s=x+.266*door;
 col=vec3(.12,.136,.14)*(.53+.5*sin(23.*s)+.2*hash(vec2(floor(s*1000.),floor(y*6.))))+vec3(.54,.03,.01)*pow(y,6.);
 col*=smoothstep(.266,.27,s);
 }
 float flick=hash(vec2(floor(t*12.),4.));
 col*=.93+.055*sin(t*5.)+.055*flick-step(.957,flick)*.39;
 if(rush>0.){
 float cut=smoothstep(.69,.88,rush);
 col*=1.-.91*sin(cut*3.14159);
 col=mix(col,texture2D(echo,(p-.5)*(1.31-.52*rush)+.5).rgb,cut);
 }
 if(attack>.5 && shock>.04)col=mix(col,texture2D(echo,(p-.5)*(.74+shock*.25)+.5).rgb,smoothstep(.04,.34,shock));
 col+=shock*vec3(.42,.026,.012);
 col*=1.12-.83*dot(v-.5,v-.5);
 col+=(hash(gl_FragCoord.xy+fract(t))-.5)*.056;
 gl_FragColor=vec4(col,1.);
}`})))
export function render(t,state){
 let {play,door,progress,uv,shock,monster,missing}=state
 hood.visible=[2,4,7].includes(state.id);hair.forEach(h=>h.visible=[0,1,3,5].includes(state.id))
 let phase=progress*25, walk=Math.min(1,(1-progress)*9)
 root.position.set(.083*Math.sin(phase),.038*Math.cos(2*phase),-10+progress*8.65)
 root.rotation.y=.11*Math.sin(t*6)
 torso.rotation.x=.62+progress*.48
 head.rotation.x=-torso.rotation.x
 head.scale.set(1.17,1.36,1.24)
 torso.rotation.y=.12*Math.cos(phase)
 head.rotation.z=uv?.49+.2*Math.sin(t*14):.3*Math.sin(t*2)
 torso.scale.y=1.38
 eyes.color.set(uv?0xa02812:0x7c1208)
 flash.intensity=uv?1.25:.2
 for(let {arm,elbow,leg,knee,s} of limbs){
 let a=Math.sin(phase)*s*walk
 leg.rotation.x=a*.39-.08;knee.rotation.x=Math.max(0,s*Math.cos(phase))*.64*walk
 arm.rotation.x=-a*.38-torso.rotation.x-(uv?.99:.32);arm.rotation.z=s*(.42+.21*Math.cos(phase))
 elbow.rotation.x=uv?-.34:.45;arm.scale.y=1.61
 }
 u.focus.value+=((state.focus?1:0)-u.focus.value)*.14
 u.aim.value.lerp(pointer,.05)
 for(let [k,value] of Object.entries({rush:uv&&state.cause!=="brace"?progress:0,chapter:play?state.chapter:0,feet:.5+1.21*cam.projectionMatrix.elements[5]/(2*root.position.z),attack:+!!state.attack,t,aspect:cam.aspect,play:+play,door,uvLight:+uv,shock,mirror:missing?0:1}))u[k].value=value
 renderer.setRenderTarget(target);renderer.setClearColor(0,0);renderer.render(scene,cam)
 renderer.setRenderTarget(null);renderer.render(screen,camera)
}

import '@fontsource/anton/latin-400.css'
import '@fontsource/ibm-plex-mono/latin-400.css'
import '@fontsource/permanent-marker/latin-400.css'
import '@fontsource/barlow-condensed/latin-700.css'
import '@fontsource/barlow-condensed/latin-500.css'
import './style.css'
import {Run,tapes} from './engine.mjs'
const $=id=>document.getElementById(id)
const pat=document.createElement('canvas');pat.width=700;pat.height=600
const ink=pat.getContext('2d');ink.fillRect(0,0,700,600)
for(let i=0;i<21000;i++)ink.clearRect(Math.random()*700,Math.random()*600,Math.random()**6*5+1,Math.random()*2)
document.body.style.setProperty('--wear','url('+pat.toDataURL()+')')
let render,game,muted=false,ac,bus,turn=0
const panel=$('panel'),beat=new Audio('./dead.mp3'),bed=new Audio('./shaft.mp3')
for(let a of [beat,bed]){a.loop=true;a.preload='auto';a.volume=0}
async function load(){
 try{
  if(!window.WebGL2RenderingContext||!document.createElement('canvas').getContext('webgl2'))throw Error()
  render=(await import('./scene.js')).render
  $('world').querySelector('canvas').addEventListener('webglcontextlost',()=>{render=null;document.body.classList.add('lite')})
 }catch{document.body.classList.add('lite')}
}
load()
function unlock(){
 try{
 if(!ac){ac=new AudioContext();bus=ac.createGain();bus.gain.value=muted?0:.48;bus.connect(ac.destination)}
 ac.resume()
 }catch{}
 bed.volume=.62;bed.play().catch(()=>{})
 beat.play().then(()=>{if(!game?.rolling)beat.pause()}).catch(()=>{})
}
function tone(f,end,d,v=.3,type='sine',delay=0){
 if(!ac)return
 let o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+delay
 o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(end,t+d)
 g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(v,t+.009);g.gain.exponentialRampToValueAtTime(.001,t+d)
 o.connect(g).connect(bus);o.start(t);o.stop(t+d)
}
function fx(m){
 if(['slam','lock','quiet','jam'].includes(m)){tone(74,22,1.25,1);tone(1100,139,.44,.19,'sawtooth');tone(41,65,.72,.7)}
 if(['safe','brace','early','bang'].includes(m)){tone(130,24,.55,.94,'triangle');tone(89,28,.35,.35,'sawtooth',.05)}
 if(m==='hit'){tone(55,19,1.2,1);for(let i=0;i<7;i++)tone(117+i*98,38+i*22,.72,.099,'sawtooth',i*.021)}
 if(m==='done')tone(835,822,1.6,.45)
}
$('sound').onclick=()=>{muted=!muted;beat.muted=bed.muted=muted;if(bus)bus.gain.value=muted?0:.48;$('sound').textContent=muted?'SOUND OFF':'◖)) SOUND ON'}
function show(k,title,body,label,action){
 release();beat.pause()
 $('kicker').textContent=k;$('title').textContent=title;$('copy').innerHTML=body;$('next').textContent=label
 $('next').onclick=()=>{panel.close();action()}
 panel.showModal()
}
function home(){panel.close();game=null;$('home').hidden=false;$('game').hidden=$('pause').hidden=true;document.body.classList.remove('playing','danger','caught','shut');beat.pause();bed.pause()}
$('back').onclick=home
function start(){
 unlock();game=new Run(fx);$('home').hidden=true;$('game').hidden=$('pause').hidden=false
 document.body.classList.add('playing');setTape()
}
function setTape(){
 game.start();let i=game.floor
 $('side').textContent='ABCD'[i];$('track').textContent=tapes[i].slice(0,2).join(' • ')
 $('top').textContent='TAPE 0'+(i+1)+' / 04'
 beat.src=i?'./tape'+(i+1)+'.mp3':'./dead.mp3'
 beat.currentTime=0
 tone(435,120,.38,.3,'triangle')
}
$('start').onclick=start
const intro='<p>Hold REC to copy each tape. The beat brings it closer. When it lunges, hit SEAL. Three hits and you’re dead. A last-second seal earns 300 extra points. Three restore a life.</p><p>Watch for new commands on each floor. The tape labels reference songs. All four beats are original.</p>'
$('guide').onclick=()=>show('OTF / 01','THE RULES',intro,'PLAY TAPE',start)
function pause(){
 if(!game||panel.open)return
 if(game.mode==='brace')game.change('lock',1.4)
 show('TRANSPORT STOPPED','PAUSED',intro,'RESUME',()=>{})
}
$('pause').onclick=pause
panel.oncancel=e=>{e.preventDefault();if($('title').textContent==='PAUSED')panel.close();else home()}
function finish(){
 let g=game
 if(g.mode==='done'&&g.floor<3){
 const next=g.floor+1
 show('TAPE 0'+(next)+' SAVED  /  +500','FL. 0'+(4-next),'<p>'+tapes[next].slice(0,2).join(' — ')+'</p><p>'+['','It listens now. When you see SILENCE, let go of REC and stay quiet until the doors shut.','It can snag the tape. Tap REC four times to pull it free.','It knows how to pry the doors open. When it says HOLD SEAL, keep holding through all three knocks.'][next]+'</p>','LOAD NEXT TAPE',()=>{g.floor++;setTape()})
 }else{
 let best=g.points
 try{best=Math.max(best,Number(localStorage.otfMix)||0);localStorage.otfMix=best}catch{}
 let lost=g.mode==='dead'
 show('SCORE '+g.points+' / BEST '+best,lost?'ERASED':g.lives===3?'CLEAN CUT':'SIDE B','<p>'+(lost?'The lift opens. You hear yourself screaming on the tape.':g.lives===3?'You burn the fifth tape. The screaming stops.':'Four tapes in your bag. Five tracks on the deck. The last one has your name.')+'</p>', 'PLAY AGAIN',start)
 }
}
function input(key,on){
 if(!game||panel.open)return
 game.input(key,on)
 $(key==='rec'?'record':'slam').classList.toggle('down',on)
 if(on)tone(175,58,.09,.2,'square')
 if(game.rolling&&beat.paused)beat.play().catch(()=>{})
}
function release(){input('rec',false);input('seal',false)}
for(let [id,key] of [['record','rec'],['slam','seal']]){
 const b=$(id)
 b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);input(key,true)}
 b.onlostpointercapture=()=>input(key,false)
 b.oncontextmenu=e=>e.preventDefault()
}
function keys(e){
 if(panel.open)return
 if(e.code==='Escape')return pause()
 if(!game&&e.code==='Enter'&&document.activeElement===document.body){e.preventDefault();start();return}
 if(game&&['KeyD','Space'].includes(e.code)){e.preventDefault();if(!e.repeat)input(e.code==='KeyD'?'rec':'seal',e.type==='keydown')}
}
window.onkeydown=keys;window.onkeyup=e=>{if(e.code!=='Escape'&&e.code!=='Enter')keys(e)}
addEventListener('blur',pause)
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
const ctx=$('wave').getContext('2d')
function draw(g,dt){
 let pct=Math.min(1,g.progress/g.goal),m=g.mode
 const lines={ready:['Hold REC • Seal when it runs','Hold REC • Release on silence','Hold REC • Tap to clear jams','Hold REC • Brace for knocks'][g.floor],run:g.holding?'● Recording':'Hold REC to continue',quiet:g.age<.76?'Silence! Release REC':'Don’t move',jam:'Tape jam! Tap REC × '+g.taps,lock:'Hold SEAL now!',brace:'Keep holding SEAL',slam:'Seal now!',hit:'It got in',safe:(g.heal?'Recovered a life':g.perfect?'Last second!':'Blocked')+'  +'+g.bonus,early:'Too soon • Tape rewound',done:'Tape saved'}
 $('alert').textContent=lines[m]||'Signal lost'
 $('health').textContent='✚ '.repeat(g.lives)+'· '.repeat(3-g.lives)
 $('score').textContent=(g.combo>1?'×'+g.combo+'   ':'')+String(g.points).padStart(5,'0')
 $('pct').textContent=Math.floor(pct*100)+'%'
 document.body.style.setProperty('--rush',Math.min(1,g.distance**3))
 document.body.classList.toggle('danger',g.threat||m==='hit')
 document.body.classList.toggle('shut',g.door>.5)
 document.body.classList.toggle('caught',g.shock>.1&&g.attack)
 if(g.rolling)turn+=dt*300
 $('spools').style.setProperty('--turn',turn+'deg')
 ctx.clearRect(0,0,640,72)
 for(let i=0;i<128;i++){
 let h=6+48*Math.abs(Math.sin(i*36.52)*Math.cos(i*.18))
 ctx.fillStyle=i/128<pct?'#ff4727':'#776f60'
 ctx.fillRect(i*5,36-h/2,3,h)
 }
 if(!g.rolling)beat.pause()
 else if(beat.paused&&beat.readyState>=2)beat.play().catch(()=>{})
 if(g.threat)$('alert').style.setProperty('--left',100*g.timer/(g.timer+g.age)+'%')
 beat.volume=.85
 if(['done','dead'].includes(m))finish()
}
let last=performance.now(),t=0
function loop(now){
 requestAnimationFrame(loop)
 let dt=Math.min(.08,(now-last)/1000);last=now
 if(panel.open)return
 t+=dt
 if(game){game.tick(dt);draw(game,dt)}
 render?.(t,{play:!!game,progress:game?.distance||0,monster:true,chapter:game?.floor||0,door:game?.door||0,shock:game?.shock||0,attack:game?.attack,uv:game?.threat||false,cause:game?.mode})
}
requestAnimationFrame(loop)

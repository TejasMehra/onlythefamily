import '@fontsource/bodoni-moda/latin-400.css'
import '@fontsource/bodoni-moda/latin-400-italic.css'
import '@fontsource/ibm-plex-mono/latin-400.css'
import './style.css'
import {draw,aim,ready} from './scene.js'
import {Ride} from './engine.mjs'
const $=s=>document.getElementById(s),panel=$('modal')
let ride,daily=false,loaded=false,t=0,last=0,feedback='',until=0,ended=false
const mouse={x:innerWidth/2,y:innerHeight*.48}
let ac,bus,muted=false
const clips={}
const base=new Audio('./shaft.mp3');base.loop=true;base.volume=.42
function unlock(){
 base.play().catch(()=>{})
 if(!ac&&window.AudioContext){
  ac=new AudioContext();bus=ac.createGain();bus.gain.value=muted?0:.79;bus.connect(ac.destination)
  for(let n of ['door','knock','breath','steps','caught'])
   fetch('./'+n+'.mp3').then(r=>r.arrayBuffer()).then(b=>ac.decodeAudioData(b)).then(b=>clips[n]=b).catch(()=>{})
 }
 ac?.resume()
}
function play(n,volume=1,pan=0,speed=1){
 if(!clips[n])return
 const s=ac.createBufferSource(),g=ac.createGain(),p=ac.createStereoPanner()
 s.buffer=clips[n];s.playbackRate.value=speed;p.pan.value=pan;g.gain.value=volume
 s.connect(g).connect(p).connect(bus);s.start()
}
function tone(f,end,d,v=.25,type='sine',delay=0){
 if(!ac)return
 const o=ac.createOscillator(),g=ac.createGain(),now=ac.currentTime+delay
 o.type=type;o.frequency.setValueAtTime(f,now);o.frequency.exponentialRampToValueAtTime(end,now+d)
 g.gain.setValueAtTime(.001,now);g.gain.exponentialRampToValueAtTime(v,now+.015);g.gain.exponentialRampToValueAtTime(.001,now+d)
 o.connect(g).connect(bus);o.start(now);o.stop(now+d)
}
$('sound').onclick=()=>{muted=!muted;base.muted=muted;if(bus)bus.gain.value=muted?0:.79;$('sound').textContent=muted?'AUDIO OFF':'◖)) AUDIO ON'}
function say(s,len){feedback=s;until=t+len}
function event(m){
 const g=ride
 if(m==='travel'){tone(32,75,2.3,.32,'triangle');if(g.floor===8||g.floor===4)play('breath',.62,-.96)}
 if(m==='opening'){tone(816,807,1.8,.22);tone(1623,1600,.75,.045);play('door',.72)}
 if(m==='open'){play('steps',.76,g.person%2?.8:-.8);until=0}
 if(m==='step'){
  const pan=(g.x-.5)*2
  tone(93,22,.51,.21+g.stage*.09)
  if(g.stage===2)play('breath',.75,pan)
  if(g.stage===3)play('knock',.63,pan,1.6)
 }
 if(m==='flash'){tone(1070,42,.126,.39,'triangle');tone(2600,5400,.48,.027)}
 if(m==='repel')say(g.reward?'Close call. Flash recovered.':'She’s gone. For now.',.7)
 if(m==='miss')say('Missed.',.45)
 if(m==='board'){
  tone(310,155,.24,.18);play('breath',.5,.9)
  if(g.rescued<g.total)play('steps',.66,-.86,1.25)
 }
 if(m==='closing'){play('door',.8,0,1.8);tone(72,24,.67,.46)}
 if(m==='jam'||m==='breach')play('knock',.9)
 if(m==='bang'||m==='sealed')tone(114,21,.55,.64,'triangle')
 if(m==='death'){tone(61,20,1.9,.8);play('caught',.88)}
}
const help='Get eleven neighbors to the ground floor. Tap the woman to drive her back with a flash. Each person aboard restores one flash. Your first point-blank hit per floor is free.<br><br>Close when everyone is in, or leave early to survive. If the doors jam, hit Close three more times.'
function modal(label,title,copy,cta,action){
 $('label').textContent=label;$('heading').textContent=title;$('copy').innerHTML=copy
 $('next').textContent=cta;$('next').onclick=()=>{panel.close();action()}
 panel.showModal()
}
function title(){
 panel.close();ride=null;ended=false;base.pause();ac?.suspend()
 $('address').textContent='OTF  /  SOUTH SIDE, CHICAGO'
 $('home').hidden=$('foot').hidden=false;$('hud').hidden=$('pause').hidden=true
 document.body.className=''
}
function begin(isDaily){
 if(!loaded)return
 unlock();daily=isDaily;ended=false;until=0
 ride=new Ride(daily?Math.floor(Date.now()/86400000):Math.floor(Math.random()*4294967296),event)
 document.body.className='playing';$('home').hidden=$('foot').hidden=true;$('hud').hidden=$('pause').hidden=false
 event('travel')
}
$('help').onclick=()=>modal('ASHLAND / LIFT 02','Night service',help,'BACK',title)
$('back').onclick=title
$('start').onclick=()=>begin(false);$('daily').onclick=()=>begin(true)
function pause(){
 if(!ride||ended||panel.open)return
 base.pause();ac?.suspend()
 modal('SERVICE INTERRUPTED','Paused',help,'RESUME',()=>{unlock();last=performance.now()})
}
$('pause').onclick=pause
panel.oncancel=e=>{e.preventDefault();if(ride&&!ended)$('next').click();else title()}
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
function finish(){
 ended=true
 const g=ride,dead=g.phase==='death'
 const key='ashland'+(daily?g.seed:'best')
 let best=g.score
 try{best=Math.max(+localStorage.getItem(key)||0,best);localStorage.setItem(key,String(best))}catch{}
 $('hud').hidden=$('pause').hidden=true
 let name=dead?'She got in.':g.saved===11?'Everyone out.':g.saved?'Ground floor.':'Empty lift.'
 let story=dead?(g.ride?'She forced the doors apart. Flash her face in the gap.':g.press>0?'The doors jammed. Press Close three more times.':'She reached the threshold. Flash her before the next blackout, or close early.'):g.saved===11?'Eleven people step out. The empty lift goes back up to nine.':(11-g.saved)+' still upstairs. The call light comes back on.'
 modal((daily?'DAILY':'SHIFT')+' / '+g.score+' PTS / BEST '+best,name,story+'<br><br>'+g.saved+' of 11 aboard · '+g.perfect+' close calls',daily?'RETRY TODAY':'RIDE AGAIN',()=>begin(daily))
}
function close(){if(ride&&!panel.open&&!ended)ride.close()}
$('close').onpointerdown=e=>{e.preventDefault();close()}
$('close').onclick=e=>{if(!e.detail)close()}
document.addEventListener('keydown',e=>{
 if(panel.open||e.repeat)return
 if(e.code==='Escape')pause()
 if(ride&&e.code==='Space'){e.preventDefault();close()}
})
const surface=document.querySelector('canvas')
function move(e){mouse.x=e.clientX;mouse.y=e.clientY}
surface.onpointermove=move
surface.onpointerdown=e=>{
 move(e)
 if(ride&&!panel.open&&!ended)ride.fire(...aim(mouse.x,mouse.y))
}
surface.oncontextmenu=e=>e.preventDefault()
function caption(g){
 const missing=g.total-g.rescued
 switch(g.phase){
  case 'travel':return g.floor===10?'Get them downstairs. Don’t let her in.':g.floor===7?'The doors have started sticking.':g.floor===3?'Someone’s breathing behind me.':''
  case 'opening':return g.floor===9?'Tap her to flash. Wait for the runner.':g.total===2?'Two people calling.':'One person calling.'
  case 'open':
   if(!missing)return 'Everyone’s in. Close!'
   if(!g.film)return 'Out of flashes. Close to escape.'
   if(g.visible&&g.stage===3)return 'Flash her or close!'
   if(until>t)return feedback
   if(g.floor===9&&g.visible&&g.pulse<=.04)return 'Tap the woman to flash her.'
   if(g.rescued)return '“Wait! I’m still here!”'
   if(g.floor===9)return '“Hold the lift! Please!”'
   return ['','', '“I can see the lift!”','“We’re coming!”','“Please don’t go.”','“My mother’s with me.”','“It followed me down.”','“There’s two of us!”','“I’m just around the corner.”'][g.floor]
  case 'closing':return ''
  case 'sealed':return missing?missing+' left on floor '+g.floor+'.':g.rescued+' rescued.  '+(g.streak>1?g.streak+' perfect stops.':'')
  case 'jam':return 'Jammed! Hit Close × '+g.press
  case 'breach':return 'Flash her face!'
  default:return ''
 }
}
function hud(g){
 $('address').textContent=(daily?'DAILY  /  ':'')+(g.floor===1?'G':'F'+g.floor)+'   ·   '+g.score+' PTS'
 $('line').textContent=caption(g)
 $('count').textContent=g.saved+' / 11'
 $('cells').textContent='▮'.repeat(g.film)+'▯'.repeat(4-g.film)
 $('close').classList.toggle('lit',g.phase==='jam'||g.phase==='open'&&g.rescued===g.total)
 $('close').disabled=!['open','jam'].includes(g.phase)
 $('hud').hidden=g.phase==='death'
}
function loop(now){
 requestAnimationFrame(loop)
 const dt=Math.min(.08,(now-last)/1000);last=now
 if(panel.open||!loaded)return
 t+=dt
 if(ride){
  ride.tick(dt);hud(ride)
  if((ride.phase==='death'&&ride.t>1.55)||(ride.phase==='end'&&ride.t>1.3))finish()
 }
 draw(t,ride,mouse)
}
ready.then(()=>{loaded=true;$('start').disabled=$('daily').disabled=false;$('start').textContent='ENTER THE LIFT';requestAnimationFrame(loop)}).catch(()=>{
 $('start').textContent='RETRY LOADING';$('start').disabled=false;$('start').onclick=()=>location.reload()
})

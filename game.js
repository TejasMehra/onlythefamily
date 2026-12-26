import '@fontsource/anton/latin-400.css'
import '@fontsource/unifrakturcook/latin-700.css'
import '@fontsource/pirata-one/latin-400.css'
import '@fontsource/permanent-marker/latin-400.css'
import '@fontsource/barlow-condensed/latin-500.css'
import '@fontsource/barlow-condensed/latin-700.css'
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
const chapters=['','','King Von / The Code','King Von / War Wit Us','Lil Durk / The Voice','King Von / Twin Nem','King Von / Why He Told','King Von / Crazy Story','Lil Durk / No Auto Durk','King Von / Welcome to O’Block']
const music=new Audio('./undertow.mp3')
let personal='',preview=false
music.loop=true;music.volume=.4
function useMusic(){
 music.play().catch(()=>{})
}
$('preview').onclick=()=>{
 if(!personal&&music.src.endsWith('after.mp3'))music.src='./undertow.mp3'
 preview=!preview
 if(preview){music.volume=.55;useMusic()}else music.pause()
 $('preview').textContent=preview?'Ⅱ':'▶'
}
$('choose').onclick=()=>$('file').click()
$('file').onchange=()=>{
 const file=$('file').files[0]
 if(!file)return
 if(personal)URL.revokeObjectURL(personal)
 music.src=personal=URL.createObjectURL(file)
 $('track').textContent=file.name
 preview=false;$('preview').click()
}
music.onerror=()=>{$('track').textContent='TRACK UNAVAILABLE';preview=false;$('preview').textContent='▶'}
function unlock(){
 base.play().catch(()=>{});useMusic()
 if(!ac&&window.AudioContext){
  ac=new AudioContext();bus=ac.createGain();bus.gain.value=muted?0:.79;bus.connect(ac.destination)
  for(let n of ['door','knock','breath','steps','caught','slam','rage'])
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
$('sound').onclick=()=>{muted=!muted;music.muted=muted;base.muted=muted;if(bus)bus.gain.value=muted?0:.79;$('sound').textContent=muted?'AUDIO OFF':'◖)) AUDIO ON'}
function say(s,len){feedback=s;until=t+len}
function event(m){
 const g=ride
 if(m==='travel'){if(!personal&&g.floor===6){music.src='./after.mp3';useMusic()}tone(32,75,2.3,.32,'triangle');if(g.floor===8||g.floor===4)play('breath',.62,-.96)}
 if(m==='opening'){
  $('chapter').textContent=chapters[g.floor]
  $('chapter').hidden=false
  tone(816,807,1.8,.22);tone(1623,1600,.75,.045);play('door',.72)}
 if(m==='open'){until=0;if(g.calling)play('steps',.65)}
 if(m==='plant'){
  tone(83,26,.23,.31*g.impact,'triangle')
  play('knock',.23*g.impact,(g.target.x-.5)*1.4,.56+.08*(g.beat%2))
 }
 if(m==='step'){
  const pan=(g.target.x-.5)*2
  tone(93,22,.51,.21+g.stage*.09)
  if(g.stage===2)play('breath',.75,pan)
  if(g.stage===3)play('knock',.63,pan,1.6)
 }
 if(m==='inspect'){until=0;play('breath',.82);tone(141,38,.55,.38)}
 if(m==='banish'){play('rage',.45,0,1.37);say('Demon banished • +175 • Flash restored',1.2)}
 if(m==='trust'){tone(520,816,.24,.15);say('Human • +50 • Keep calling',.8)}
 if(m==='refused')play('knock',.61)
 if(m==='flash'){tone(1070,42,.126,.39,'triangle');tone(2600,5400,.48,.027)}
 if(m==='wall')play('knock',.38,g.blocking.side*.83,1.18)
 if(m==='shove'){say('Stumbling • Keep holding CALL',.56);play('knock',.54*g.strength,g.blocking.side*.65,.78);play('breath',.46,g.blocking.side*.65,1.25)}
 if(m==='repel')play('steps',.58,0,1.38)
 if(m==='sealed'&&g.rescued){
  play('rage',g.rescued===g.total?.85:.53,0,.84+.055*(g.floor%5))
 }
 if(m==='repel')say(g.reward?'Perfect flash +100 • charge saved':'Hit! Hold CALL to keep moving',.7)
 if(m==='miss')say('Missed.',.45)
 if(m==='board'){
  tone(310,155,.24,.18);play('breath',.5,.9)
  if(g.rescued<g.total)play('steps',.66,-.86,1.25);say('+1 aboard • flash restored',.6)
 }
 if(m==='closing'){play('door',.8,0,1.8);tone(72,24,.67,.46)}
 if(m==='jam'||m==='breach')play('slam',.77,0,m==='jam'?.78:1.19)
 if(m==='closing'&&g.banked){tone(622,622,.2,.12);tone(931,931,.26,.1,'sine',.09)}
 if(m==='bang'||m==='sealed')tone(114,21,.55,.64,'triangle')
 if(m==='death'&&g.cause==='impostor')play('slam',.65,0,1.18)
 if(m==='death'){tone(61,20,1.9,.8);play('caught',.88)}
}
const help='<strong>AT THE WATERLINE</strong> A crooked neck and no reflection mean a demon. Choose REJECT. Scars alone mean nothing. Choose LET IN for a human. Rejecting a human ends the stop.<br><br><strong>1 · HOLD CALL</strong> or W to bring your crew in. Fill the bar for each person. Calling draws the crawler closer.<br><br><strong>2 · TAP THE CRAWLER</strong> to flash it. Aim for the face. Each rescue restores a flash. The first point-blank hit per stop is free.<br><br><strong>3 · CLOSE</strong> or Space when everyone’s in. Leave early if you have to. If the doors jam, hit Close three times.'
function modal(label,title,copy,cta,action){
 $('label').textContent=label;$('heading').textContent=title;$('copy').innerHTML=copy
 $('next').textContent=cta;$('next').onclick=()=>{panel.close();action()}
 panel.showModal()
}
function title(){
 panel.close();ride=null;ended=false;preview=false;$('preview').textContent='▶';music.pause();base.pause();ac?.suspend()
 $('address').textContent='CHICAGO, IL  /  03:16 AM'
 $('chapter').hidden=true;$('home').hidden=$('foot').hidden=false;$('hud').hidden=$('pause').hidden=true
 document.body.className=''
}
function begin(isDaily){
 if(!loaded)return
 if(!personal){music.src='./undertow.mp3'};unlock();daily=isDaily;ended=false;until=0
 ride=new Ride(daily?Math.floor(Date.now()/86400000):Math.floor(Math.random()*4294967296),event)
 document.body.className='playing';$('home').hidden=$('foot').hidden=true;$('hud').hidden=$('pause').hidden=false
 event('travel')
}
$('help').onclick=()=>modal('ASHLAND / LIFT 02','Night service',help,'BACK',title)
$('back').onclick=title
$('start').onclick=()=>begin(false);$('daily').onclick=()=>begin(true)
function pause(){
 if(!ride||ended||panel.open)return
 ride.call(false);base.pause();music.pause();ac?.suspend()
 modal('SERVICE INTERRUPTED','Paused',help,'RESUME',()=>{unlock();last=performance.now()})
}
$('pause').onclick=pause
panel.oncancel=e=>{e.preventDefault();if(ride&&!ended)$('next').click();else title()}
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
function finish(){
 ended=true;$('chapter').hidden=true;music.pause()
 const g=ride,dead=g.phase==='death'
 const key='lastRide5'+(daily?g.seed:'best')
 let best=g.score
 try{best=Math.max(+localStorage.getItem(key)||0,best);localStorage.setItem(key,String(best))}catch{}
 $('hud').hidden=$('pause').hidden=true
 let name=dead?'It got in.':g.saved===11?'Everyone out.':g.saved?'Ground floor.':'Empty lift.'
 let story=dead?(g.ride?'Flash its face when it pries the doors apart.':g.press>0?'The doors jammed. Press Close three more times.':'Tap the crawler before it reaches the lift. Release CALL to slow it down.'):g.saved===11?'Eleven people step out. The empty lift goes back up to nine.':(11-g.saved)+' still upstairs. The call light comes back on.'
 if(g.cause==='impostor')story='You let a demon in. A twisted neck and no reflection give it away.'
 if(g.cause==='timeout')story='The crawler caught up. Choose LET IN for a reflection or REJECT for empty water.'
 modal((daily?'DAILY':'SHIFT')+' / '+g.score+' PTS / BEST '+best,name,story+'<br><br>'+g.saved+' of 11 aboard · '+g.perfect+' close calls · '+g.banished+' demons banished',daily?'RETRY TODAY':'RIDE AGAIN',()=>begin(daily))
}
function close(){if(ride&&!panel.open&&!ended){if(ride.checking)ride.decide(false);else ride.close()}}
$('close').onpointerdown=e=>{e.preventDefault();close()}
$('close').onclick=e=>{if(!e.detail)close()}
document.addEventListener('keydown',e=>{
 if(panel.open||e.repeat)return
 if(e.code==='Escape')pause()
 if(ride&&e.code==='Space'){e.preventDefault();close()}
})
function calling(on){
 if(!ride||panel.open||ended)return
 if(ride.checking){if(on)ride.decide(true);return}
 if(on&&!ride.calling&&ride.phase==='open'){tone(420,690,.11,.13);if(!ride.started){play('steps',.7,.72);ride.started=true}}
 ride.call(on)
}
$('call').onpointerdown=e=>{
 e.preventDefault()
 if(ride?.checking){calling(true);return}
 $('call').setPointerCapture(e.pointerId);calling(true)
}
$('call').onlostpointercapture=()=>{if(!ride?.committed)calling(false)}
$('call').oncontextmenu=e=>e.preventDefault()
addEventListener('keydown',e=>{if(!e.repeat&&e.code==='KeyW')calling(true)})
addEventListener('keyup',e=>{if(e.code==='KeyW')calling(false)})
addEventListener('blur',()=>calling(false))
const surface=document.querySelector('canvas')
function move(e){mouse.x=e.clientX;mouse.y=e.clientY}
surface.onpointermove=move
surface.onpointerdown=e=>{
 move(e)
 if(ride&&!panel.open&&!ended)ride.fire(...aim(mouse.x,mouse.y))
}
surface.oncontextmenu=e=>e.preventDefault()
function caption(g){
 if(g.checking)return g.floor===8?'Twisted neck + no reflection? Reject.':'Does their face reflect in the water?'
 const missing=g.total-g.rescued
 switch(g.phase){
  case 'travel':return g.floor===10?'Guide 11 people down. Flash the crawler.':g.floor===7?'If the doors stick, hit CLOSE ×3':g.floor===6?'Faster attacks below floor 6':'Going down'
  case 'opening':return 'HOLD CALL • '+g.total+' waiting'
  case 'open':
   if(!missing)return 'Crew inside • Press CLOSE now'
   if(g.pending)return until>t?feedback:'It’s retreating • Hold CALL'
   if(!g.film&&g.visible)return 'No flashes • CLOSE to escape'
   if(g.visible&&g.stage>=2&&!g.pending)return 'TAP ITS FACE • Flash it now!'
   if(until>t)return feedback
   if(g.speed>.55&&g.times[g.rescued]-g.elapsed<.48)return 'Coming through!'
   if(!g.calling)return 'Hold CALL to guide the runner'
   if(g.visible)return 'Tap the crawler to flash it'
   return 'Keep holding CALL'
  case 'closing':return g.banked?'Quick close ×'+g.chain+'  +'+g.chain*75:'Closing doors'
  case 'sealed':return g.banked&&g.chain%3===0?'Triple chain • Flash restored':missing?missing+' left on floor '+g.floor:g.rescued+' rescued  /  '+g.streak+' floor streak'
  case 'jam':return 'Jammed! Hit CLOSE × '+g.press
  case 'breach':return g.pending?'It’s retreating':'TAP ITS FACE • Flash it!'
  default:return ''
 }
}
function hud(g){
 const watch=!!g.checking
 document.body.classList.toggle('watch',watch)
 $('callLabel').textContent=watch?'LET IN':'HOLD TO CALL'
 $('closeLabel').textContent=watch?'REJECT':'CLOSE'
 const anger=g.phase==='sealed'&&g.rescued>0
 document.body.classList.toggle('jammed',g.phase==='jam')
 $('close').style.setProperty('--hits',((3-(g.press||3))/3*100)+'%')

 if(watch||g.phase!=='opening'&&!(g.phase==='open'&&g.t<2.25))$('chapter').hidden=true
 const open=g.phase==='open',atLift=open||g.phase==='opening'
 const danger=!watch&&!g.pending&&(g.phase==='jam'||g.phase==='breach'||open&&g.visible&&g.stage>=2)
 music.volume+=( (watch?.04:anger?.023:danger?.065:g.calling?.43:.23)-music.volume)*.11
 $('address').textContent=(daily?'DAILY  /  ':'')+(g.floor===1?'G':'F'+g.floor)+'   ·   '+g.score+' PTS'+(g.chain>1?'  ×'+g.chain:'')
 const line=caption(g)
 if($('line').textContent!==line)$('line').textContent=line
 $('count').textContent=g.saved+'/11'
 $('cells').textContent='▮'.repeat(g.film)+'▯'.repeat(4-g.film)
 $('goal').textContent=atLift?g.rescued+'/'+g.total+' THIS FLOOR':'OTF'
 $('fill').style.width=(atLift?(g.rescued===g.total?g.quick/1.15:g.progress)*100:0)+'%'
 $('call').disabled=!atLift||g.rescued===g.total
 $('call').classList.toggle('lit',g.calling)
 document.body.classList.toggle('panic',danger)
 $('close').classList.toggle('lit',g.phase==='jam'||open&&g.rescued===g.total)
 $('close').disabled=!['open','jam'].includes(g.phase)
 if(watch){
  $('goal').textContent=isFinite(g.windowSeconds)?Math.ceil(g.windowSeconds-g.watch)+' SEC':'NO TIME LIMIT'
  $('fill').style.width=100*(1-g.watch/g.windowSeconds)+'%'
 }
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
ready.then(()=>{loaded=true;$('start').disabled=$('daily').disabled=false;$('start').textContent='START DESCENT';requestAnimationFrame(loop)}).catch(()=>{
 $('start').textContent='RETRY LOADING';$('start').disabled=false;$('start').onclick=()=>location.reload()
})

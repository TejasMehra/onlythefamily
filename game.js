import '@fontsource/anton/latin-400.css'
import '@fontsource/ibm-plex-mono/latin-400.css'
import './style.css'
import {render} from './scene'
const $=s=>document.getElementById(s)
const people=['ROME','NIA','BISHOP','SKYE','CASH','DEE','JAY','MACK']
const roles=['Vocalist','Producer','Security','Engineer','Drummer','Photographer','Runner','Manager']
const quotes=['“I heard my own verse coming from an empty booth.”','“The water’s up to the soundboard. Hurry.”','“Somebody cut the stairs off at twelve.”','“I muted every channel. It’s still singing.”','“You hear that knocking? It’s keeping time.”','“Look at the water before you let me in.”','“I saw you down there. How’d you get back up?”','“Leave the masters. Just get us out.”']
const notes=['On rotation • Lil Durk / King Von','Radio request • Juice WRLD','Night drive • G Herbo / Polo G','Studio wall • 999 in silver ink','Listening room • Chief Keef / Lil Reese','Local radio • Chance the Rapper','After hours • Lil Durk / Meek Mill','Chicago tapes • King Von / Lil Durk']
const manual='<p>The pipes burst during a late session. Get the crew down from floor 16. Something in the water has learned their voices.</p><p><strong>SEAL</strong> if the pass differs from the session log, the pulse is flat, or the figure casts no reflection (use Water Cam for a closer look). Otherwise <strong>ADMIT</strong>.</p><p><strong>UV</strong> exposes a copy’s twisted neck and red eyes. Three charges per shift. Sudden scares and flickering lights. Three mistakes kill the lift. A timeout counts as a mistake.</p>'
let audio,master,muted=false
const bed=new Audio('./shaft.mp3');bed.loop=true;bed.volume=.63
function wake(){
 if(!audio){audio=new AudioContext();master=audio.createGain();master.gain.value=muted?0:.42;master.connect(audio.destination)}
 audio.resume();bed.play().catch(()=>{})
}
function tone(f,end,d,v=.25,type='sine',delay=0){
 if(!audio)return
 let osc=audio.createOscillator(),g=audio.createGain(),now=audio.currentTime+delay
 osc.type=type;osc.frequency.setValueAtTime(f,now);osc.frequency.exponentialRampToValueAtTime(end,now+d)
 g.gain.setValueAtTime(.001,now);g.gain.exponentialRampToValueAtTime(v,now+.018);g.gain.exponentialRampToValueAtTime(.001,now+d)
 osc.connect(g).connect(master);osc.start(now);osc.stop(now+d)
}
$('sound').onclick=()=>{muted=!muted;bed.muted=muted;wake();master.gain.value=muted?0:.42;$('sound').textContent=muted?'AUDIO OFF':'◖))  AUDIO ON'}
let state={play:false,door:0,progress:0,shock:0,uv:false},deck,index,lives,saved,cells,phase='menu',elapsed=0,limit,clue,visitor,pass,time=0,scanned,score,beat,streak
const dialog=$('panel')
function modal(k,title,body,label,action,quit=true){
 $('kicker').textContent=k;$('title').textContent=title;$('body').innerHTML=body;$('next').textContent=label
 $('quit').hidden=!quit
 $('next').onclick=()=>{dialog.close();action()}
 dialog.showModal()
}
dialog.oncancel=e=>{e.preventDefault();if(phase==='pause')resume();else home()}
function home(){
 dialog.close();phase='menu';focusWater(false);Object.assign(state,{play:false,uv:false,door:0,shock:0})
 $('home').hidden=false;$('pause').hidden=$('game').hidden=true;document.body.className=''
}
$('quit').onclick=home
$('guide').onclick=()=>modal('OTF / OPERATOR HANDBOOK','WHAT CAME BACK',manual,'BACK',home,false)
$('start').onclick=()=>{wake();tone(96,23,1.6);modal('LAKEFRONT STUDIOS / 03:33','THE FLOOD',manual,'START DESCENT  →',begin)}
function shuffle(a){
 for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 return a
}
function begin(){
 wake();$('home').hidden=true;$('pause').hidden=$('game').hidden=false;document.body.className='playing'
 state.play=true;state.door=1;index=saved=score=streak=0;lives=cells=3
 let ids=people.map((_,i)=>i)
 deck=shuffle([...shuffle([...ids]).map(i=>[i,0]),...shuffle([...ids]).map((i,j)=>[i,1+j%3])])
 open()
}
function focusWater(on){
 state.focus=on
 document.body.classList.toggle('focus',on)
 $('water').textContent=on?'BACK TO LIFT':'WATER CAM'
}
$('water').onclick=()=>{if(phase==='walk'){focusWater(!state.focus);tone(420,230,.14)}}
function controls(enabled){for(let id of ["allow","deny","scan"])$(id).disabled=!enabled}
function status(){
 $('status').innerHTML='F'+String(16-index).padStart(2,'0')+' &nbsp; / &nbsp; SAVED '+saved+' &nbsp; / &nbsp; <span>'+'◆'.repeat(lives)+'◇'.repeat(3-lives)+'</span>'
 $('scan').innerHTML='UV '+cells+' <kbd>S</kbd>'
 $('scan').disabled=!!scanned||!cells
}
function nextFloor(){
 if(index!==5&&index!==10)return open()
 phase='story'
 const last=index===10
 tone(142,28,2,.35,'triangle')
 modal(last?'03 / THE MASTER':'02 / THE REPLAY',last?'SIDE B':'DOUBLE TRACK',
 last?'<p>Something has patched itself into the console. A stolen pass can match the number now.</p><p><strong>Check the name too.</strong> If the camera name differs from the session log, seal the lift. All previous rules still apply.</p>':'<p>The monitor plays back your last minute in reverse. An extra heartbeat slips between yours.</p><p><strong>Watch for a double pulse.</strong> Two spikes close together mean a copy. Keep checking the pass, the reflection and flat pulses.</p>',
 'CONTINUE DESCENT',open)
}
function open(){
 focusWater(false)
 ;[visitor,clue]=deck[index]
 state.chapter=index>=10?2:index>=5?1:0
 if(clue&&index>=5&&index<10&&(!deck.slice(5,index).some(x=>x[1])||clue===2))clue=4
 if(clue&&index>=10&&(!deck.slice(10,index).some(x=>x[1])||clue===1))clue=5
 pass=100+Math.floor(Math.random()*898)
 phase='open';elapsed=0;limit=14-index*.45;beat=-1;scanned=false
 Object.assign(state,{id:visitor,attack:false,monster:!!clue,missing:clue===3,progress:0,shock:0,uv:false})
 $('face').style.backgroundPosition=(visitor%4)*100/3+'% '+(visitor>3?100:0)+'%'
 $('name').textContent=people[visitor];$('tag').textContent='PASS / '+(clue===1?pass+1:pass)
 $('log').innerHTML=people[clue===5?(visitor+3)%8:visitor]+'<br>'+roles[visitor]+'<br><strong>PASS / '+pass+'</strong>'
 $('note').textContent=notes[visitor];$('line').textContent=quotes[visitor]
 $('bar').style.width='100%';$('scan').className=''
 status();controls(false);tone(750,745,1);tone(82,43,1,.18,'triangle')
}
function inspect(){
 if(phase!=='walk'||scanned||!cells)return
 scanned=state.uv=true;cells--;status();$('scan').className='active'
 $('line').textContent=clue?'UV • Cervical distortion. Seal immediately.':'UV • Normal anatomy. Clear to admit.'
 tone(230,1440,.45,.12,'triangle')
}
function decide(admit){
 if(phase!=='walk')return
 focusWater(false);phase='close';let ok=admit===!clue
 let why=['Human verified','Counterfeit pass','No heartbeat','Missing reflection','Double pulse','Wrong name'][clue]
 if(ok){if(admit)saved++;score+=100+10*streak+Math.ceil(limit-elapsed);streak++;tone(362,365,.4)}
 else{lives--;streak=0;state.attack=!!clue||!lives;state.shock=1;tone(133,21,1.6,.55,'sawtooth');tone(44,25,2,.8)}
 $('line').textContent=(ok?'+  ':'−  ')+(admit===null?'Too late • ':'')+why+' / '+(ok?(admit?'Aboard':'Contained'):'Fuse lost')
 elapsed=0;status();controls(false);tone(80,31,.9,.45,'triangle')
}
function end(){
 phase='end'
 let ending=!lives?0:saved===8&&lives===3?2:1
 let best=Math.max(score,Number(localStorage.otfBest)||0);localStorage.otfBest=best
 modal('ENDING 0'+(ending+1)+' / 03',['DEAD AIR','ROOM TONE','ALL PRESENT'][ending],
 '<p>'+['The last fuse blows. In the dark, eight voices ask you to let them out. One of them is yours.','The doors open onto the street. Upstairs, a red recording light burns below the waterline. Someone is still in the booth.','All eight walk out into the rain. You pull the last tape from the deck and snap it. For the first time tonight, the echoes stop.'][ending]+'</p><p><strong>'+saved+'/8 saved • '+score+' pts • Best '+best+'</strong></p>','NEW SHIFT',begin)
}
let prior
function resume(){dialog.close();phase=prior}
function pause(){
 if(phase==='pause')return resume()
 if(!state.play||dialog.open)return
 prior=phase;phase='pause';modal('SHIFT SUSPENDED','PAUSED',manual+(index>=5?'<p>Seal on double pulses.</p>':'')+(index>=10?'<p>Seal on name mismatches.</p>':''),'RESUME',resume)
}
$('pause').onclick=pause
document.addEventListener('visibilitychange',()=>{if(document.hidden&&state.play&&!dialog.open)pause()})
$('scan').onclick=inspect;$('deny').onclick=()=>decide(false);$('allow').onclick=()=>decide(true)
addEventListener('keydown',e=>{
 if(e.repeat||dialog.open)return
 if(e.key==='Escape')pause()
 if(e.code==='KeyA')decide(false)
 if(e.code==='KeyD')decide(true)
 if(e.code==='KeyS')inspect()
})
const ctx=$('wave').getContext('2d')
function wave(){
 ctx.clearRect(0,0,300,150);ctx.strokeStyle='#8fffe6';ctx.lineWidth=4;ctx.beginPath()
 for(let i=0;i<300;i++){
 let p=(i+time*130)%114
 if(clue===4&&p>59)p-=43
 ctx.lineTo(i,75+3*Math.sin(i*.23)+(clue===2?0:Math.sin(p*.29)*58*Math.exp(-(((p-38)/10)**2))))
 }
 ctx.stroke()
}
let last=performance.now()
function loop(now){
 requestAnimationFrame(loop)
 let dt=Math.min(.1,(now-last)/1000);last=now
 if(phase==='pause')return
 time+=dt;elapsed+=dt
 if(phase==='open'){
 state.door=.5+.5*Math.cos(Math.PI*Math.min(1,elapsed/.94))
 if(elapsed>=.94){phase='walk';controls(true);status();elapsed=0}
 }else if(phase==='walk'){
 state.progress=Math.min(1,elapsed/limit)
 $('bar').style.width=(1-state.progress)*100+'%'
 let b=Math.floor(elapsed/.875)
 if(b!==beat){beat=b;if(clue!==2){tone(75,29,.21,.52);tone(64,29,.19,.33,'sine',.17);if(clue===4)tone(78,28,.21,.52,'sine',.34)}tone(112,40,.28,.14,'triangle',.36)}
 if(elapsed>=limit)decide(null)
 }else if(phase==='close'){
 state.shock=Math.max(0,state.shock-dt*1.6)
 state.door=.5-.5*Math.cos(Math.PI*Math.min(1,Math.max(0,elapsed-.32)/.75))
 if(elapsed>2.05){if(!lives||++index===16)end();else nextFloor()}
 }
 if(state.play)wave()
 render(time,state)
}
requestAnimationFrame(loop)

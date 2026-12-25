export const tapes=[
 ['King Von','Crazy Story','slam'],
 ['XXXTENTACION','SAD!','quiet'],
 ['Juice WRLD','Lucid Dreams','jam'],
 ['Lil Durk','The Voice','lock']
]
export class Run{
 constructor(sound=()=>{}){
  this.sound=sound
  this.lives=3;this.points=0;this.combo=0;this.perfects=0;this.floor=0;this.time=0
  this.start()
 }
 start(){
  this.progress=0;this.distance=0;this.door=0;this.shock=0;this.attack=false
  this.holding=this.sealing=false;this.count=0;this.wait=0;this.next=1.7
  this.change('ready')
 }
 change(mode,seconds=0){
  this.mode=mode;this.timer=seconds;this.age=0
  this.sound(mode)
 }
 input(key,down){
  if(key==='rec'){
   this.holding=down
   if(this.mode==='jam'&&down&&--this.taps===0)this.win()
   if(this.mode==='ready'&&down)this.change('run')
  }else{
   this.sealing=down
   if(!down)return
   if(this.mode==='slam')this.win()
   else if(this.mode==='lock')this.change('brace',1.85)
   else if(this.mode==='run'){
    this.progress=Math.max(0,this.progress-.8);this.combo=0;this.change('early',.85)
   }
  }
 }
 get threat(){return ['slam','quiet','lock','jam','brace'].includes(this.mode)}
 get rolling(){return this.mode==='run'&&this.holding}
 get goal(){return 8+this.floor*1.5}
 win(){
  this.perfect=this.mode==='slam'&&this.timer<.36
  this.heal=this.perfect&&++this.perfects%3===0&&this.lives<3
  if(this.heal)this.lives++
  this.bonus=(this.perfect?300:0)+Math.round(100+Math.max(0,this.timer)*100)+this.combo*20
  this.points+=this.bonus;this.combo++
  this.change('safe',.82)
 }
 lose(){
  this.lives--;this.combo=0;this.attack=true;this.shock=1
  this.change('hit',1.32)
 }
 tick(dt){
  this.time+=dt;this.age+=dt;this.timer-=dt
  const m=this.mode
  this.shock=Math.max(0,this.shock-dt*1.55)
  this.door=Math.max(0,Math.min(1,this.door+dt*(['safe','brace','early','done'].includes(m)?5:-3)))
  if(m==='run'){
   if(this.rolling){
    this.progress+=dt;this.wait=0
    this.distance=Math.min(.76,this.distance+dt*.265)
   }else{
    this.distance=Math.max(0,this.distance-dt*.22)
   }
   if(this.progress>=this.goal){this.points+=500;this.change('done');return}
   if(this.progress>=this.next){
    let move=tapes[this.floor][2]
    if(this.count&&this.floor)move=tapes[Math.floor(Math.random()*(this.floor+1))][2]
    this.taps=4;this.count++;this.wait=0
    this.next=this.progress+1.6+Math.random()*1.7
    this.change(move,move==='jam'?2.7:move==='quiet'?1.95:(this.count===1?1.75:1.32-this.floor*.09))
   }
  }else if(m==='quiet'){
   if(this.age>.76&&this.holding)this.lose()
   else if(this.timer<=0)this.win()
  }else if(m==='brace'){
   if(!this.sealing)this.lose()
   else if(this.timer<=0)this.win()
   else if(Math.floor(this.age*1.8)!==Math.floor((this.age-dt)*1.8)){this.shock=.33;this.sound('bang')}
  }else if(this.threat){
   this.distance+=dt*(1.05-this.distance)/Math.max(.05,this.timer+dt)
   if(this.timer<=0)this.lose()
  }else if(['safe','early','hit'].includes(m)&&this.timer<=0){
   this.attack=false;this.distance=0
   this.change(this.lives?'run':'dead')
  }
 }
}

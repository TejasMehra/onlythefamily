const clamp=x=>Math.max(0,Math.min(1,x))
const smooth=x=>clamp(x)**2*(3-2*clamp(x))
// Logic uses seconds and normalized coordinates inside the lift opening.
export function randomFrom(seed){
 let n=seed>>>0
 return ()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296}
}
export class Ride{
 constructor(seed,emit=()=>{}){
  this.banished=0;this.seed=seed;this.emit=emit;this.rand=randomFrom(seed)
  this.calling=false;this.floor=10;this.saved=0;this.film=3;this.score=0;this.missed=0
  this.chain=0;this.streak=0;this.shots=0;this.perfect=0;this.gap=0;this.cool=0
  this.phase='travel';this.t=0;this.visible=false;this.pending=0
  this.ride=false;this.stage=0;this.pulse=0;this.flash=0;this.quick=0
 }
 change(phase){this.phase=phase;this.t=0;this.emit(phase)}
 arrive(){
  this.calling=false;this.floor--;this.lastDz=null;this.slide=this.slideSpeed=this.strength=0;this.speed=0;this.impact=0;this.beat=-1;this.hitIndex=-1;this.started=false;this.banked=false;this.quick=0;this.gap=0;this.visible=false;this.pending=0;this.stage=0
  this.delay=this.floor===9?.42:.18+this.rand()*.58
  this.garage=[7,4,2].includes(this.floor)
  this.total=[7,5,3].includes(this.floor)?2:1
  this.bonusAvailable=true;this.rescued=0;this.elapsed=0;this.lastHit=-1;this.ride=false;this.jammed=false
  this.first=this.floor===9?4.6:3.6+this.rand()*1.25
  this.times=[this.first,this.first+2.35+this.rand()*.95]
  this.person=Math.floor(this.rand()*4)
  this.committed=false;this.checking=false;this.watch=0
  const roll=randomFrom((this.seed^Math.imul(this.floor,0x9e3779b1))>>>0)
  this.suspect=[8,7,5,4,3].includes(this.floor)?Math.floor(roll()*this.total):-1
  this.impostor=this.floor===8||this.floor!==7&&roll()<.55
  this.change('opening')
 }
 // Velocity is measured in fractions of the runner's normal 2.6 m/s pace.
 // Integrate the ramp and constant-speed portions separately across long frames.
 advanceRunner(dt){
  const left=this.times[this.rescued]-this.elapsed
  const sprint=left<.48&&this.speed>.55
  const stunned=this.hitIndex===this.rescued&&this.t-this.hitTime<.17+.23*this.strength
  const goal=stunned?.28*(this.calling?1:0):sprint?1.22:this.calling?1:0
  const accel=stunned?7:5
  const ramp=Math.min(dt,Math.abs(goal-this.speed)/accel)
  const next=this.speed+Math.sign(goal-this.speed)*accel*ramp
  this.elapsed+=(this.speed+next)*.5*ramp+goal*(dt-ramp)
  this.speed=next
  if(this.elapsed<this.times[this.rescued])return
  this.elapsed=this.times[this.rescued]
  this.rescued++;this.lastDz=null;this.slide=this.slideSpeed=0;this.speed=0;this.committed=false
  if(this.rescued===this.total){this.calling=false;this.quick=1.15}
  this.saved++;this.film=Math.min(4,this.film+1)
  this.score+=200+this.streak*30;this.emit('board')
 }
 // Lateral mass-spring response. Integrate in small steps so 30 and 120 Hz
 // clients get the same wall contact, rebound and recovery.
 resolvePass(dt){
  const {dz,z}=this.blocking
  if(this.visible&&!this.pending&&this.hitIndex!==this.rescued&&Math.abs(dz)<.78&&z>1.25){
   const relative=this.lastDz==null?0:(dz-this.lastDz)/dt
   const closing=Math.max(0,-Math.sign(dz)*relative)
   this.strength=.57+.43*clamp(closing/2.5)
   this.hitIndex=this.rescued;this.hitTime=this.t
   this.slideSpeed=4.9*this.strength
   this.speed*=1-.63*this.strength
   this.emit('shove')
  }
  this.lastDz=this.visible&&!this.pending?dz:null
  const steps=Math.ceil(dt*120),h=dt/steps
  for(let i=0;i<steps;i++){
   this.slideSpeed-=(39*this.slide+9*this.slideSpeed)*h
   this.slide+=h*this.slideSpeed
   if(this.slide>.31){
    this.slide=.31
    if(this.slideSpeed>.6)this.emit('wall')
    this.slideSpeed*=-.24
   }
  }
 }
 get gait(){
  return (6.4-this.depth)*3.61+(this.pending?(this.depth-this.startDepth)*7.22:0)
 }
 // The impostor borrows a different actor. Exposing it uncovers the real
 // runner behind it without subtracting a passenger from the perfect run.
 get bait(){return this.suspect===this.rescued&&this.impostor}
 get windowSeconds(){return this.floor===8?Infinity:3.4+.46*this.floor}
 decide(admit){
  if(!this.checking||this.watch<.25)return
  const fake=this.bait
  this.checking=false;this.suspect=-1
  if(admit&&fake){
   this.cause='impostor';this.change('death');return
  }
  if(!admit&&!fake){
   this.emit('refused');this.close();return
  }
  this.score+=fake?175:50
  if(fake){
   this.banished++;this.flash=.25;this.film=Math.min(4,this.film+1)
   this.emit('banish')
  }else this.emit('trust')
  this.committed=true;this.calling=true
 }
 get retreat(){
  return this.pending?1-this.pending/this.duration:0
 }
 get depth(){
  if(this.pending){
   const u=this.retreat
   return this.startDepth+(8.4-this.startDepth)*u*u*(3-2*u)
  }
  if(this.ride)return 1.15
  const d=[6.4,4.1,2.65,1.74,1.08],a=this.stage
  const u=clamp(1-this.delay/this.period)||0
  return d[a]+(d[a+1]-d[a])*(u-.065*Math.sin(u*Math.PI*2))
 }
 // Shared metre-space blocking for aiming, contacts and both skeletons.
 get blocking(){
  const side=(this.person+this.rescued)%2?1:-1
  const z=this.rescued<this.total?.06+2.6*(this.times[this.rescued]-this.elapsed):0
  const active=this.phase==='open'&&this.rescued<this.total
  const dz=this.depth-z
  const proximity=active&&this.visible?smooth((2.15-Math.abs(dz))/1.18):0
  const age=this.t-this.hitTime
  const force=active&&this.hitIndex===this.rescued?this.strength*smooth(age/.14)*smooth((.97-age)/.67):0
  const path=side*(.39+.047*Math.sin(z*1.4)+this.slide+.14*proximity+.23*smooth((1.45-z)/1.3))
  const free=Math.sin((6.4-this.depth)*1.45)*(this.lane||0)*Math.min(1,Math.max(0,this.depth-1.3))*.96*(this.depth-.4)
  const x=this.pending?this.startX*(1-this.retreat):free
  // Keep the face inside the doorway while resolving lateral overlap.
  const limit=.105*Math.max(0,this.depth-.85)+.27*smooth((this.depth-2.3)/1.2)
  const clearance=1.19*proximity
  const overlap=Math.max(0,x*side+clearance-Math.abs(path))
  const monsterX=side*Math.max(-limit,Math.min(1.22-clearance,x*side-overlap*.58-.23*this.slide))
  const runnerX=side*Math.max(Math.abs(path),side*monsterX+clearance)
  return {side,z,dz,runnerX,monsterX,force,proximity}
 }
 get target(){
  const x=this.ride?.5:.5+this.blocking.monsterX/(.96*(this.depth-.4))
  const rise=.595*smooth((this.depth-1.38)/2.27)
  return {x,y:this.ride?.51:.51-rise/(this.depth-.39),h:1.45/this.depth}
 }
 get progress(){
  if(this.rescued===this.total)return 1
  const start=this.times[this.rescued-1]||0
  return (this.elapsed-start)/(this.times[this.rescued]-start)
 }
 call(down){
  if(this.checking)return
  if(!down&&!this.committed)this.calling=false
  else if((this.phase==='open'||this.phase==='opening')&&this.rescued<this.total)this.calling=true
 }
 appear(){
  if(this.stage===0)this.lane=(this.rand()>.5?1:-1)*(this.floor===9?.092:.145+this.rand()*.062)
  this.visible=true;this.pulse=this.stage===0?.12:0
  this.period=this.delay=this.ride?2.2:[1.05,1.04,.93,.89][this.stage]+(this.floor-2)*.023+this.rand()*.16
  this.emit('step')
 }
 fire(x,y){
  if(this.checking)return false
  if(!['open','breach'].includes(this.phase)||this.pending||this.cool>0||this.film<=0)return false
  this.film--;this.cool=.48;this.shots++;this.flash=.32;this.emit('flash')
  let a=this.target
  const hit=this.visible && Math.abs(a.x-x)<.097+a.h*.18 && Math.abs(y-a.y)<.115+a.h*.47
  if(hit){
   this.startDepth=this.depth
   this.startX=this.blocking.monsterX
   this.duration=.55+(8.4-this.depth)*.074
   this.pending=this.duration;this.cool=this.duration
   if(this.ride||this.rescued<this.total&&this.elapsed>this.lastHit){this.score+=25*(this.stage+1);this.lastHit=this.elapsed}
   this.reward=this.stage===3&&this.bonusAvailable&&!this.ride&&this.rescued<this.total
   if(this.reward){this.perfect++;this.film++;this.bonusAvailable=false}
   this.emit('repel')
  }else this.emit('miss')
  return hit
 }
 close(){
  if(this.checking)return
  if(this.phase==='jam'){
   this.doorVelocity=Math.max(-1.72,this.doorVelocity-1.32)
   this.kick=1
   if(--this.press===0){this.jammed=true;this.change('closing')}
   else this.emit('bang')
   return
  }
  if(this.phase!=='open')return
  if(this.quick>0&&this.rescued===this.total){
   this.chain++;this.banked=true
   this.score+=75*this.chain
   if(this.chain%3===0)this.film=Math.min(4,this.film+1)
  }else this.chain=0
  this.calling=false
  this.change('closing')
 }
 tick(dt){
  if(this.checking){
   this.watch+=dt
   if(this.watch>this.windowSeconds){
    this.checking=false;this.cause='timeout';this.change('death')
   }
   return
  }
  this.t+=dt
  for(let k of ['cool','pulse','flash','quick'])this[k]=Math.max(0,this[k]-dt)
  switch(this.phase){
   case 'travel':
    if(this.t>1.32){
     if(this.floor===2){this.floor=1;this.change('end')}
     else this.arrive()
    }
    break
   case 'opening':
    this.gap=.5-.5*Math.cos(Math.PI*Math.min(1,this.t/1.05))
    if(this.t>=1.05)this.change('open')
    break
   case 'open':
   case 'breach':
    if(!this.ride&&this.rescued<this.total)this.advanceRunner(dt)
    if(!this.ride&&this.suspect===this.rescued&&this.times[this.rescued]-this.elapsed<=1.37){
     this.cool=Math.max(this.cool,this.pending);this.watch=0;this.checking=true;this.calling=false;this.speed=0
     this.emit('inspect');break
    }
    this.impact=Math.max(0,this.impact-dt*6)
    if(this.visible&&!this.ride){
     const beat=Math.floor(this.gait/Math.PI)
     if(beat!==this.beat){
      this.beat=beat
      this.impact=clamp(1.5-this.depth*.19)
      if(this.impact>0)this.emit('plant')
     }
    }
    if(!this.ride&&this.rescued<this.total)this.resolvePass(dt)
    if(this.pending>0){
     this.pending=Math.max(0,this.pending-dt)
     if(this.pending<=0){
      this.visible=false;this.delay=.16+this.rand()*.24;this.stage=0
      if(this.ride){this.gap=0;this.change('travel');break}
     }
    }else if((this.delay-=dt*(this.calling?1.25:1)*(this.floor<6&&this.stage===1?1.55:1))<=0){
     if(!this.visible)this.appear()
     else if(this.stage<3){this.stage++;this.appear()}
     else this.change('death')
    }
    break
   case 'closing':
    if(this.pending){
     this.pending=Math.max(0,this.pending-dt)
     if(!this.pending)this.visible=false
    }
    this.gap=Math.max(0,this.gap-dt*1.68)
    if(!this.jammed&&this.gap<.31&&this.floor!==9&&((this.visible&&!this.pending&&this.stage===3)||this.floor===6||this.floor===3)){
     this.pending=0;this.doorVelocity=.38;this.kick=0;this.press=3;this.gap=.3;this.change('jam');break
    }
    if(!this.gap){
     this.visible=false
     this.pending=0;this.missed+=this.total-this.rescued
     this.streak=this.total===this.rescued?this.streak+1:0
     this.change('sealed')
    }
    break
   case 'jam':
    // Integrate the motor and the creature's pull in small steps.
    for(let left=dt;left>0;left-=1/120){
     const h=Math.min(left,1/120)
     const opening=.32+.066*this.t+.026*Math.sin(8*this.t)-.036*(3-this.press)
     this.doorVelocity+=h*(112*(opening-this.gap)-12*this.doorVelocity)
     this.gap=Math.max(.125,this.gap+h*this.doorVelocity)
     this.kick*=Math.exp(-9*h)
    }
    if(this.t>2.6)this.change('death')
    break
   case 'sealed':
    if(this.t>1.08){
     if([5,2].includes(this.floor)&&this.film>0){
      this.ride=true;this.jammed=true;this.stage=3;this.gap=.22
      this.appear();this.change('breach')
     }else this.change('travel')
    }
    break
  }
 }
}

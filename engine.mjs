// Logic uses seconds and normalized coordinates inside the lift opening.
export function randomFrom(seed){
 let n=seed>>>0
 return ()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296}
}
export class Ride{
 constructor(seed,emit=()=>{}){
  this.seed=seed;this.emit=emit;this.rand=randomFrom(seed)
  this.floor=10;this.saved=0;this.film=3;this.score=0;this.missed=0
  this.streak=0;this.shots=0;this.perfect=0;this.gap=0;this.cool=0
  this.phase='travel';this.t=0;this.visible=false;this.pending=0
  this.ride=false;this.stage=0;this.pulse=0;this.flash=0
 }
 change(phase){this.phase=phase;this.t=0;this.emit(phase)}
 arrive(){
  this.floor--;this.gap=0;this.visible=false;this.pending=0;this.stage=0
  this.delay=this.floor===9?1.45:.6+this.rand()*1.3
  this.garage=[7,4,2].includes(this.floor)
  this.total=[7,5,3].includes(this.floor)?2:1
  this.bonusAvailable=true;this.rescued=0;this.elapsed=0;this.ride=false;this.jammed=false
  this.first=this.floor===9?5.6:4.6+this.rand()*1.9
  this.times=[this.first,this.first+3.25+this.rand()*1.5]
  this.person=Math.floor(this.rand()*3)
  this.change('opening')
 }
 get target(){
  const h=[.29,.51,.83,1.53][this.stage]
  const top=[.386,.29,.136,.016][this.stage]
  return {x:this.x,y:this.upside?1-top-h*.24:top+h*.24,h,top}
 }
 appear(){
  this.upside=this.floor<7&&this.stage<3&&this.rand()<.28
  let lane=this.rand()
  this.x=this.stage===3?.5:(lane<.34?.24:lane>.66?.76:.5)
  if(this.floor===9&&this.stage===0)this.x=.5
  this.visible=true;this.pulse=.135
  this.delay=[1.41,1.23,1.08,.94][this.stage]+(this.floor-2)*.072+this.rand()*.35
  if(this.ride)this.delay=1.9
  this.emit('step')
 }
 fire(x,y){
  if(!['open','breach'].includes(this.phase)||this.cool>0||this.film<=0)return false
  this.film--;this.cool=.48;this.shots++;this.flash=.32;this.emit('flash')
  let a=this.target
  const hit=this.visible && Math.abs(a.x-x)<.097+a.h*.18 && Math.abs(y-a.y)<.115+a.h*.47
  if(hit){
   this.pending=.21;this.delay=1
   if(this.ride||this.rescued<this.total)this.score+=25*(this.stage+1)
   this.reward=this.stage===3&&this.bonusAvailable&&!this.ride
   if(this.reward){this.perfect++;this.film++;this.bonusAvailable=false}
   this.emit('repel')
  }else this.emit('miss')
  return hit
 }
 close(){
  if(this.phase==='jam'){
   if(--this.press===0){this.jammed=true;this.change('closing')}
   else this.emit('bang')
   return
  }
  if(this.phase!=='open')return
  this.taken=this.rescued;this.pending=0
  this.change('closing')
 }
 tick(dt){
  this.t+=dt
  for(let k of ['cool','pulse','flash'])this[k]=Math.max(0,this[k]-dt)
  switch(this.phase){
   case 'travel':
    if(this.t>2.4){
     if(this.floor===2){this.floor=1;this.change('end')}
     else this.arrive()
    }
    break
   case 'opening':
    this.gap=.5-.5*Math.cos(Math.PI*Math.min(1,this.t/1.65))
    if(this.t>=1.65)this.change('open')
    break
   case 'open':
   case 'breach':
    if(!this.ride){
     this.elapsed+=dt
     if(this.rescued<this.total&&this.elapsed>=this.times[this.rescued]){
      this.rescued++;this.saved++;this.film=Math.min(4,this.film+1)
      this.score+=200+this.streak*30;this.emit('board')
     }
    }
    if(this.pending>0){
     this.pending-=dt
     if(this.pending<=0){
      this.visible=false;this.delay=1.3+this.rand()*.8;this.stage=0
      if(this.ride){this.gap=0;this.change('travel');break}
     }
    }else if((this.delay-=dt)<=0){
     if(!this.visible)this.appear()
     else if(this.stage<3){this.stage++;this.appear()}
     else this.change('death')
    }
    break
   case 'closing':
    this.gap=Math.max(0,this.gap-dt*1.68)
    if(!this.jammed&&this.gap<.31&&this.floor!==9&&((this.visible&&this.stage===3)||this.floor===6||this.floor===3)){
     this.press=3;this.gap=.3;this.change('jam');break
    }
    if(!this.gap){
     this.visible=false
     this.missed+=this.total-this.rescued
     this.streak=this.total===this.rescued?this.streak+1:0
     this.change('sealed')
    }
    break
   case 'jam':
    this.gap=.3+this.t*.07
    if(this.t>2.6)this.change('death')
    break
   case 'sealed':
    if(this.t>1.55){
     if([5,2].includes(this.floor)&&this.film>0){
      this.ride=true;this.jammed=true;this.stage=3;this.gap=.22
      this.appear();this.change('breach')
     }else this.change('travel')
    }
    break
  }
 }
}

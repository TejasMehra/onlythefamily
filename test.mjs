import assert from 'node:assert/strict'
import {Ride} from './engine.mjs'
function play(seed,skip=false){
 const g=new Ride(seed)
 for(let i=0;i<10000;i++){
  g.tick(.025)
  if(g.checking){g.decide(!g.bait);continue}
  if(!skip)g.call(true)
  if(g.phase==='open'&&(skip||g.rescued===g.total)||g.phase==='jam')g.close()
  else if((g.phase==='open'||g.phase==='breach')&&g.visible&&g.stage===3&&g.pulse===0&&!g.cool)
   assert.ok(g.fire(g.target.x,g.target.y))
  if(['death','end'].includes(g.phase))break
 }
 assert.equal(g.phase,'end')
 assert.equal(g.saved,skip?0:11);assert.equal(g.saved+g.missed,11)
 return g.score
}
for(let i=0;i<100;i++){assert.equal(play(i),play(i));play(i,true)}
const g=new Ride(1)
for(let i=0;i<800;i++)g.tick(.025)
assert.equal(g.phase,'death')
const jam=new Ride(2)
jam.floor=7;jam.arrive();jam.tick(2);jam.close();jam.tick(.5)
assert.equal(jam.phase,'jam');jam.tick(3);assert.equal(jam.phase,'death')
const farm=new Ride(2);farm.arrive();farm.tick(2)
for(let i=0;i<4000;i++){
 farm.tick(.025)
 if(farm.visible&&farm.stage===3&&farm.cool===0)farm.fire(.5,.5)
}
assert.equal(farm.phase,'death')
assert.equal(farm.perfect,1)
console.log('Full rescues, early exits, daily repeatability, door jams, deaths and resource limits passed')
const hold=new Ride(2026)
hold.arrive();hold.tick(1.1);hold.tick(.5)
assert.equal(hold.elapsed,0)
hold.call(true);hold.tick(.25);hold.call(false);hold.tick(.25)
assert.equal(hold.elapsed,.25)
hold.chain=2;hold.rescued=hold.total;hold.quick=1;hold.film=1
hold.close();assert.equal(hold.chain,3);assert.equal(hold.film,2)

const events=[]
const contact=new Ride(3,e=>events.push(e))
contact.arrive();contact.tick(1.1);contact.appear()
contact.stage=1;contact.period=contact.delay=1
contact.elapsed=contact.first-1.5
for(let i=0;i<15;i++){
 contact.tick(.02)
 const {monsterX,runnerX}=contact.blocking
 assert.ok(Math.abs(monsterX-runnerX)>=.95)
}
assert.equal(events.filter(e=>e==='shove').length,1)
assert.ok(contact.fire(contact.target.x,contact.target.y))
const film=contact.film
for(let i=0;i<30;i++){
 const z=contact.depth
 contact.tick(.02)
 assert.ok(contact.depth>z)
 assert.equal(contact.fire(.5,.5),false)
 assert.equal(contact.film,film)
}
contact.close();contact.tick(.04)
assert.ok(contact.depth>contact.startDepth)

// Speed ramps at the start and stop of a call. A committed runner clears
// the sill even if the player releases CALL to aim at the last moment.
const rush=new Ride(8)
rush.arrive();rush.tick(1.1);rush.call(true);rush.tick(.1)
assert.equal(rush.speed,.5)
assert.ok(rush.elapsed>0&&rush.elapsed<.1)
rush.tick(.1);rush.elapsed=rush.first-.38;rush.call(false)
for(let i=0;i<10;i++)rush.tick(.04)
assert.equal(rush.saved,1)
rush.total=2;rush.rescued=2;rush.appear()
assert.ok(Number.isFinite(rush.target.x)&&Number.isFinite(rush.target.y))

function visitor(floor,fake){
 const v=new Ride(72)
 v.floor=floor+1;v.arrive();v.tick(1.1)
 v.impostor=fake;v.suspect=0;v.elapsed=v.first-1.36;v.tick(.01)
 assert.ok(v.checking)
 const clock=v.t
 v.tick(.4);assert.equal(v.t,clock)
 return v
}
const trick=visitor(8,true)
trick.tick(60);assert.ok(trick.checking)
trick.decide(true);assert.equal(trick.cause,'impostor')
const denied=visitor(7,false)
denied.decide(false);assert.equal(denied.phase,'closing')
const saved=visitor(4,true)
saved.decide(false);assert.equal(saved.banished,1);assert.ok(saved.calling&&!saved.bait)
const late=visitor(3,false)
late.tick(10);assert.equal(late.cause,'timeout')

// A faster approach transfers more lateral momentum. The wall bounds
// the runner without letting the two centres cross during a close pass.
function shove(step,closing){
 const g=new Ride(4)
 g.arrive();g.tick(1.1);g.appear();g.stage=1;g.period=g.delay=1
 g.elapsed=g.first-1.38;g.lastDz=g.blocking.dz+step*closing
 for(let i=0;i<.1/step;i++){
  g.resolvePass(step)
  const {runnerX,monsterX}=g.blocking
  assert.ok(Math.abs(runnerX)<=1.221&&Math.abs(runnerX-monsterX)>=1.18)
 }
 return g.slide
}
assert.ok(shove(1/60,2.2)>shove(1/60,.2))
assert.ok(Math.abs(shove(1/30,1)-shove(1/120,1))<.002)

function struggle(rate){
 const v=new Ride(8)
 v.floor=7;v.arrive();v.tick(1.1);v.close();v.tick(.48)
 v.close()
 for(let n=0;n<rate/10;n++)v.tick(1/rate)
 const compressed=v.gap
 assert.ok(compressed<.3&&compressed>=.125)
 for(let n=0;n<rate/2;n++)v.tick(1/rate)
 assert.ok(v.gap>compressed)
 v.close();v.close();assert.equal(v.phase,'closing')
 return compressed
}
assert.ok(Math.abs(struggle(30)-struggle(120))<.002)

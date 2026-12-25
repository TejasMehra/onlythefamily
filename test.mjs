import assert from 'node:assert/strict'
import {Ride} from './engine.mjs'
function play(seed,skip=false){
 const g=new Ride(seed)
 for(let i=0;i<10000;i++){
  g.tick(.025)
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

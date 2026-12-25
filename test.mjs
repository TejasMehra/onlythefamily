import assert from 'node:assert/strict'
import {Run} from './engine.mjs'
const step=(g,n)=>{for(let i=0;i<n;i++)g.tick(.02)}
for(let trial=0;trial<60;trial++){
 const g=new Run()
 for(g.floor=0;g.floor<4;g.floor++){
  g.start()
  for(let i=0;i<2000&&g.mode!=='done';i++){
   if(g.mode==='ready'||g.mode==='run')g.input('rec',true)
   if(g.mode==='quiet')g.input('rec',false)
   if(g.mode==='jam'){g.input('rec',false);g.input('rec',true)}
   if(['lock','slam'].includes(g.mode))g.input('seal',true)
   if(g.mode==='safe')g.input('seal',false)
   g.tick(.02)
  }
  assert.equal(g.mode,'done');assert.equal(g.lives,3)
 }
}
const g=new Run();g.input('rec',true);step(g,1200);assert.equal(g.mode,'dead')
for(const floor of [1,2,3]){
 let r=new Run();r.floor=floor;r.input('rec',true);step(r,90)
 if(floor===3){r.input('seal',true);r.input('seal',false)}
 step(r,145);assert.equal(r.lives,2)
}
console.log('60 four-tape runs, missed prompts, early release and death passed')
const idle=new Run()
idle.input('rec',true);idle.input('rec',false);step(idle,500)
assert.equal(idle.points,0);assert.equal(idle.mode,'run')
idle.input('rec',true);step(idle,160);idle.input('seal',true);assert.ok(idle.perfect)

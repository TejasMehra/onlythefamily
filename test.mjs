import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {createServer} from 'vite'
const server=await createServer({server:{port:5190}})
await server.listen()
const browser=await chromium.launch({channel:'chrome'})
try{
const p=await browser.newPage()
await p.route('**/scene.js',r=>r.fulfill({contentType:'text/javascript',body:'export function render(){}'}))
await p.route('**/game.js',async r=>{
 const response=await r.fetch()
 await r.fulfill({response,body:await response.text()+'\nwindow.sim={begin,loop,decide,inspect,pause,get run(){return {clue,phase,saved,cells,last}}}'})
})
await p.addInitScript(()=>window.requestAnimationFrame=()=>0)
await p.goto(server.resolvedUrls.local[0])
for(const mistakes of [0,1,3]){
 const result=await p.evaluate(m=>{
 let s=window.sim
 let tick=n=>{for(let i=0;i<n;i++)s.loop(s.run.last+101)}
 s.begin();s.pause();tick(10);s.pause()
 for(let i=0;i<16;i++){
 if(s.run.phase==='story')document.querySelector('#next').click()
 tick(11)
 if(s.run.phase!=='walk')throw Error(s.run.phase)
 s.inspect()
 if(i===0&&m)tick(145)
 else s.decide(i<m?!!s.run.clue:!s.run.clue)
 tick(21)
 if(s.run.phase==='end')break
 }
 const title=document.querySelector('#title').textContent
 document.querySelector('dialog').close()
 return {title,...s.run}
 },mistakes)
 console.log(result.title)
 assert.equal(result.title,['ALL PRESENT','ROOM TONE',null,'DEAD AIR'][mistakes])
 assert.equal(result.cells,0)
}
}finally{await browser.close();await server.close()}

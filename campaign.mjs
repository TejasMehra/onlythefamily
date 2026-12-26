import {chromium} from 'playwright'
import {createServer} from 'vite'
import assert from 'node:assert/strict'
const server=await createServer({server:{port:5191}})
await server.listen()
const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true})
p.on('pageerror',console.error)
await p.route('**/game.js',async r=>{
 const response=await r.fetch()
 const body=(await response.text()).replace('ride.tick(dt)','for(let i=0;i<2;i++)ride.tick(.05)')
 await r.fulfill({response,body:body+'\nwindow.readRide=()=>ride;'})
})
await p.goto(server.resolvedUrls.local[0]);await p.tap('#daily')
await p.waitForFunction(()=>window.readRide()?.phase==='open')
for(let n=0;n<900;n++){
 const {phase,stage,rescued,total,pending,calling,checking,watch,bait}=await p.evaluate(()=>{const g=window.readRide();return {...g,bait:g.bait}})
 if(checking){if(watch>.3)await p.touchscreen.tap(bait?282:102,780);await p.waitForTimeout(35);continue}
 if(phase==='end')break
 if(phase==='death')throw Error(JSON.stringify(await p.evaluate(()=>window.readRide())))
 if(phase==='open'&&!calling&&rescued<total){await p.keyboard.up('w');await p.keyboard.down('w')}
 if(phase==='jam'||phase==='open'&&rescued===total)await p.touchscreen.tap(282,780)
 else if((phase==='breach'||phase==='open'&&stage===3)&&!pending)await p.touchscreen.tap(195,410)
 await p.waitForTimeout(24)
}
await p.waitForSelector('dialog[open]') 
assert.equal(await p.textContent('#heading'),'Everyone out.')
console.log('Full daily campaign via touch controls passed')
}finally{await b.close();await server.close()}

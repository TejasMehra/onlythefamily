import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
for(const [width,height] of [[1100,720],[390,844]]){
const p=await b.newPage({viewport:{width,height},hasTouch:width<500})
p.setDefaultTimeout(12000)
p.on('pageerror',console.error);p.on('console',m=>{if(m.type()==='error')console.log(m.text())})
await p.goto(process.argv[2]||'http://localhost:4173/',{waitUntil:'networkidle',timeout:60000})
const snap=n=>p.screenshot({path:'/tmp/new'+width+n+'.jpg'})
await snap('a');await p.click('#start')
let rec=await p.locator('#record').boundingBox()
await p.mouse.move(rec.x+20,rec.y+10);await p.mouse.down()
await p.waitForFunction(()=>document.querySelector('#alert').textContent==='Seal now!')
await p.mouse.up();await snap('b')
if(width<500)await p.tap('#slam');else await p.keyboard.press('Space')
console.log(await p.textContent('#alert'))
await p.waitForFunction(()=>document.querySelector('#alert').textContent.includes('Blocked'))
assert.ok(await p.locator('#world canvas').count())
await p.close()
}
}finally{await b.close()}

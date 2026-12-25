import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const b=await chromium.launch({channel:'chrome'})
try{
await Promise.all([[1120,720],[390,844]].map(async ([width,height])=>{
 let p=await b.newPage({viewport:{width,height},hasTouch:true})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
 await p.goto(process.argv[2]||'http://localhost:4173/')
 const snap=n=>p.screenshot({path:'/tmp/cab'+width+n+'.jpg'})
 await p.waitForSelector('#start:enabled')
 await snap(0);await p.tap('#start')
 const line=str=>p.waitForFunction(s=>document.querySelector('#line').textContent.includes(s),str,{timeout:20000})
 await line('Tap the woman');await snap(1)
 await p.touchscreen.tap(width/2,height*(width<500?.49:.52))
 await line('She’s gone')
 await line('Everyone');await p.tap('#close');await line('rescued')
 await p.tap('#pause');assert.equal(await p.textContent('#heading'),'Paused')
 assert.deepEqual(errors,[])
 console.log(width,'rescued, closed and paused')
}))
}finally{await b.close()}

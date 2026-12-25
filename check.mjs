import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const cpu=!!process.env.CPU
const b=await chromium.launch({channel:'chrome',args:cpu?['--disable-webgl']:['--enable-unsafe-swiftshader']})
try{
for(const [width,height] of (cpu?[[390,844]]:[[1120,720],[390,844]])){
 let p=await b.newPage({viewport:{width,height},hasTouch:true})
 let errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
 await p.goto(process.argv[2]||'http://localhost:4173/')
 const snap=n=>p.screenshot({path:'/tmp/ride'+(cpu?'cpu':'')+width+n+'.jpg'})
 await p.waitForSelector('#start:enabled')
 await p.waitForTimeout(500);await snap(0)
 await p.setInputFiles('#file','public/pressure.mp3')
 await p.waitForFunction(()=>document.querySelector('#track').textContent==='pressure.mp3')
 await p.tap('#start')
 const line=str=>p.waitForFunction(s=>document.querySelector('#line').textContent.includes(s),str,{timeout:24000})
 await line('waiting')
 const call=await p.locator('#call').boundingBox()
 const hold=async()=>{await p.mouse.move(call.x+20,call.y+15);await p.mouse.down()}
 if(width<500)await hold();else await p.keyboard.down('w')
 await line('TAP ITS FACE');await snap(1)
 if(width<500)await p.mouse.up()
 await p.touchscreen.tap(width/2,height*(width<500?.49:.55))
 await line('Hit!')
 if(width<500)await hold()
 await line('Crew inside')
 if(width<500)await p.mouse.up();else await p.keyboard.up('w')
 await p.tap('#close');await line('rescued')
 await p.tap('#pause');assert.equal(await p.textContent('#heading'),'Paused')
 assert.deepEqual(errors,[])
 console.log(width,'selected audio, called, hit, rescued, closed and paused')
 await p.close()
}
}finally{await b.close()}

import {chromium} from 'playwright'
import {createServer} from 'vite'
const server=await createServer({server:{port:5192}})
await server.listen()
const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
const p=await b.newPage({viewport:{width:1440,height:810}})
p.on('pageerror',e=>console.log(e.message))
p.on('console',e=>{if(e.type()==='error')console.log(e.text().slice(-500))})
await p.route('**/game.js',async r=>{
 const response=await r.fetch()
 const body=(await response.text()).replace('ride.tick(dt)','if(!window.freeze)ride.tick(dt)')
 await r.fulfill({response,body:body+'\nwindow.getRide=()=>ride;'})
})
await p.goto(server.resolvedUrls.local[0]);await p.waitForSelector('#start:enabled')
async function shot(n){await p.waitForTimeout(300);await p.screenshot({path:'screenshots/'+n+'.jpg',quality:89})}
await p.evaluate(()=>document.fonts.ready)
await shot('title')
await p.setViewportSize({width:390,height:844})
await shot('phone')
await p.setViewportSize({width:1440,height:810})
await p.click('#start')
await p.evaluate(()=>{window.freeze=true;let g=getRide();g.arrive();g.tick(1.2);g.appear();g.call(true);g.person=1;g.stage=1;g.delay=.78;g.period=1;g.elapsed=g.first-1.5;g.speed=1;g.pulse=0})
await shot('pursuit')
await p.evaluate(()=>{let g=getRide();g.floor=8;g.suspect=0;g.impostor=true;g.checking=true;g.watch=.5})
await shot('waterline')
await p.evaluate(()=>{let g=getRide();g.checking=false;g.floor=6;g.close();g.tick(.48);g.tick(.4)})
await shot('doors')
await p.evaluate(()=>{getRide().change('death');getRide().t=1.7;window.freeze=false})
await p.waitForSelector('dialog[open]')
await shot('retry')
await p.click('#next')
await p.waitForSelector('#hud:not([hidden])')
}finally{await b.close();await server.close()}

import {chromium} from 'playwright'
import {createServer} from 'vite'
const server=await createServer({server:{port:5192}})
await server.listen()
const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
const p=await b.newPage({viewport:{width:1080,height:660}})
p.on('pageerror',e=>console.log(e.message))
p.on('console',e=>{if(e.type()==='error')console.log(e.text().slice(-500))})
await p.route('**/game.js',async r=>{
 const response=await r.fetch()
 const body=(await response.text()).replace('ride.tick(dt)','if(!window.freeze)ride.tick(dt)')
 await r.fulfill({response,body:body+'\nwindow.getRide=()=>ride;'})
})
await p.goto(server.resolvedUrls.local[0]);await p.waitForSelector('#start:enabled')
async function shot(n){await p.waitForTimeout(300);await p.screenshot({path:'/tmp/ash'+n+'.jpg'})}
await shot(0)
await p.click('#start')
await p.evaluate(()=>{window.freeze=true;let g=window.getRide();g.arrive();g.tick(1.2);g.appear();g.call(true);g.person=0})
for(const [i,stage,progress,remaining] of [[1,2,.35,1.4],[2,3,.45,.64],[3,1,.5,.45],[4,2,.72,.87],[5,3,.99,.2]]){
 await p.evaluate(([i,stage,u,remaining])=>{const g=getRide();g.stage=stage;g.delay=1-u;g.period=1;g.pulse=0;g.person=i%4;g.elapsed=g.first-remaining},[i,stage,progress,remaining])
 await shot(i)
}
await p.evaluate(()=>{getRide().phase='death';getRide().t=.56});await shot(6)
}finally{await b.close();await server.close()}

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
for(let i=0;i<8;i++){
 await p.evaluate(i=>{
  const g=getRide()
  if(!i){g.pulse=0;g.stage=1;g.period=1;g.delay=.9;g.elapsed=g.first-1.36;g.tick(.01)}
  if(i===3)g.fire(g.target.x,g.target.y)
  g.tick([.02,.11,.12,.12,.15,.13,.18,.19][i])
 },i)
 await shot(30+i)
}
}finally{await b.close();await server.close()}

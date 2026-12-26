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
for(let i=0;i<11;i++){
 await p.evaluate(i=>{const g=getRide();g.floor=[9,8,7,7,6,5,5,4,3,3,2][i];g.total=2;g.rescued=[3,6,9].includes(i)?1:0;g.suspect=g.rescued;g.impostor=i%2===1;g.checking=true;g.watch=.5;g.pulse=0;g.elapsed=g.times[g.rescued]-1.36},i)
 await shot(40+i)
}
}finally{await b.close();await server.close()}

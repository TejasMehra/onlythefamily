import {chromium} from 'playwright'
let b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']}),p=await b.newPage({viewport:{width:1024,height:640}})
p.on('pageerror',console.error);p.on('console',m=>{if(m.type()==='error')console.log(m.text())})
await p.goto('http://localhost:4173/')
await p.waitForTimeout(1100)
async function snap(n){await p.screenshot({path:'/tmp/otf'+n+'.jpg'})}
await snap(0);await p.click('#start');await p.click('#next');await p.waitForTimeout(3600);await snap(1)
await p.setViewportSize({width:390,height:844});await p.waitForTimeout(500);await snap(2);await p.keyboard.press('s');await snap(3);await b.close()

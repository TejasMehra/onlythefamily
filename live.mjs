import {chromium} from 'playwright'
const b=await chromium.launch({channel:'chrome'})
try{
let p=await b.newPage()
p.on('response',r=>console.log(r.status(),r.url().split('/').pop()))
p.on('pageerror',console.error)
await p.goto('https://tejasmehra.github.io/onlythefamily/',{waitUntil:'domcontentloaded',timeout:60000})
await p.click('#start');await p.click('#next');await p.click('#scan');console.log(await p.textContent('#line'))
await p.click((await p.textContent('#line')).includes('Normal')?'#allow':'#deny')
console.log(await p.textContent('#line'))
await p.waitForLoadState('networkidle',{timeout:60000})
}finally{await b.close()}

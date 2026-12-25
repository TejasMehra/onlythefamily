import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const b=await chromium.launch({channel:'chrome',args:['--disable-webgl']})
try{
 const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
 await p.goto(process.argv[2]||'http://localhost:4173/')
 await p.tap('#start')
 let held=false,seal=false
 const key=async(k,on)=>{await p.keyboard[on?'down':'up'](k)}
 let end=false
 for(let i=0;i<1200;i++){
  const [m,title]=await p.evaluate(()=>[document.querySelector('#alert').textContent,document.querySelector('dialog').open?document.querySelector('#title').textContent:''])
  if(title){
   console.log(title)
   if(title==='CLEAN CUT'){end=true;break}
   assert.ok(title.startsWith('FL.'))
   await key('d',false);await key('Space',false);held=seal=false
   await p.tap('#next')
  }else if(m.startsWith('Hold REC')&&!held){held=true;await key('d',true)}
  else if(m==='Seal now!')await p.keyboard.press('Space')
  else if(m.startsWith('Silence')&&held){held=false;await key('d',false)}
  else if(m.startsWith('Tape jam')){held=false;await key('d',false);await p.keyboard.press('d')}
  else if(m.startsWith('Hold SEAL')&&!seal){seal=true;await key('Space',true)}
  else if(m.startsWith('Blocked')&&seal){seal=false;await key('Space',false)}
  await p.waitForTimeout(95)
 }
 assert.deepEqual(errors,[])
 assert.ok(end)
}finally{await b.close()}

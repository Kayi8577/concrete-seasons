// Exercise every resident's real conversation panel on a narrow touch screen.
import assert from 'node:assert/strict'
import {chromium,webkit} from 'playwright'
import {avenues} from '../src/routines.js'
const browser=await (process.argv.includes('webkit')?webkit:chromium).launch()
try{
 const page=await browser.newPage({viewport:{width:320,height:640},hasTouch:true})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 await page.goto(new URL('./output/dev.html',import.meta.url).href)
 await page.waitForFunction(()=>window.Q&&document.querySelector('#load').hidden)
 const distinct=await page.evaluate(async avenues=>{
  const portraits=new Set(),s=Q.state(),e=Q.engine
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=24
  const ctx=canvas.getContext('2d',{willReadFrequently:true})
  for(const [district,{people}] of Object.entries(avenues)){
   if(e.room)e.leave()
   s.ny.here=district
   if(!s.ny.visited.includes(district))s.ny.visited.push(district)
   e.reset()
   for(const [id,person] of Object.entries(people)){
    if(e.room)e.leave()
    s.time=630
    Q.refresh(false)
    e.enter(person.job)
    if(!e.targets.some(t=>t.id===id))throw Error('Missing at work '+id)
    for(const mood of ['hello','happy']){
     Q.interact(id)
     const card=document.querySelector('#card')
     const img=card.querySelector('header .portrait')
     if(!img||img.dataset.person!==id||img.dataset.mood!==mood)throw Error('Wrong portrait '+id+' '+mood)
     await img.decode()
     const rect=img.getBoundingClientRect()
     if(rect.width<100||card.scrollWidth>card.clientWidth+1)throw Error('Layout '+id+' '+rect.width)
     ctx.clearRect(0,0,24,24);ctx.drawImage(img,0,0,24,24)
     const data=ctx.getImageData(0,0,24,24).data
     if(data[3]!==0||data[(12*24+12)*4+3]<245)throw Error('Portrait silhouette '+id)
     portraits.add(img.src)
     if(mood==='hello')Q.command('ny:'+(Object.hasOwn(s.bonds,id)?'talk':'befriend')+':'+id)
     Q.command('close')
    }
   }
  }
  return portraits.size
 },avenues)
 assert.equal(distinct,112)
 assert.deepEqual(errors,[])
 console.log('112 unique expressions verified in dialogue for all 56 residents at 320 px')
}finally{await browser.close()}

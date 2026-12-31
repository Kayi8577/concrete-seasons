// Exercise every resident's real conversation panel on a narrow touch screen.
import assert from 'node:assert/strict'
import {chromium,webkit} from 'playwright'
import {voices} from '../src/chapters.js'
import {moods} from '../src/portraits.js'
import {avenues} from '../src/routines.js'
const browser=await (process.argv.includes('webkit')?webkit:chromium).launch()
try{
 const page=await browser.newPage({viewport:{width:320,height:640},hasTouch:true})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 await page.goto(new URL('./output/dev.html',import.meta.url).href)
 await page.waitForFunction(()=>window.Q&&document.querySelector('#load').hidden)
 const distinct=await page.evaluate(async ({avenues,voices,moods})=>{
  const portraits=new Set(),s=Q.state(),e=Q.engine
  // A profile may have clear space between a face and a raised hand.
  function silhouette(data){
   let n=0
   for(let i=3;i<data.length;i+=4)if(data[i]>235)n++
   return !data[3]&&!data[23*4+3]&&n>115&&n<510
  }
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
    for(const mood of [voices[id].work[0],voices[id].replyMood]){
     Q.interact(id)
     const card=document.querySelector('#card')
     const img=card.querySelector('header .portrait')
     if(!img||img.dataset.person!==id||img.dataset.mood!==mood)throw Error('Wrong portrait '+id+' '+mood)
     await img.decode()
     const rect=img.getBoundingClientRect()
     if(rect.width<100||card.scrollWidth>card.clientWidth+1)throw Error('Layout '+id+' '+rect.width)
     ctx.clearRect(0,0,24,24);ctx.drawImage(img,0,0,24,24)
     const data=ctx.getImageData(0,0,24,24).data
     if(!silhouette(data))throw Error('Portrait silhouette '+id)
     portraits.add(img.src)
     if(mood===voices[id].work[0])Q.command('ny:'+(Object.hasOwn(s.bonds,id)?'talk':'befriend')+':'+id)
     Q.command('close')
    }
    for(const mood of moods){
     const url=e.portrait(id,mood)
     if(url.length<3500)throw Error('Empty portrait '+id+' '+mood)
     if(!url.startsWith('data:image/webp'))throw Error('Missing C frame '+id+' '+mood)
     const asset=new Image()
     asset.src=url
     await asset.decode()
     if(asset.naturalWidth!==320||asset.naturalHeight!==320)throw Error('Size '+id+' '+mood)
     ctx.clearRect(0,0,24,24)
     ctx.drawImage(asset,0,0,24,24)
     const alpha=ctx.getImageData(0,0,24,24).data
     if(!silhouette(alpha))throw Error('Invalid mask '+id+' '+mood)
     portraits.add(url)
    }
   }
  }
  return portraits.size
 },{avenues,voices,moods})
 assert.equal(distinct,336)
 assert.deepEqual(errors,[])
 console.log('336 unique expressions and 112 work conversations for all 56 residents at 320 px')
}finally{await browser.close()}

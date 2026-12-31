// Run from nyc with node build.mjs --dev && node qa/moments.mjs.
import assert from 'node:assert/strict'
import {webkit} from 'playwright'
import {voices} from '../src/chapters.js'
import {people} from '../src/routines.js'
import {moods} from '../src/portraits.js'

const browser=await webkit.launch()
try{
 const page=await browser.newPage({hasTouch:true,viewport:{width:390,height:844}})
 const errors=[]
 page.on('pageerror',err=>errors.push(err.message))
 page.setDefaultTimeout(10000)
 await page.goto(new URL('./output/dev.html',import.meta.url).href)
 await page.waitForFunction(()=>window.Q&&document.querySelector('#load').hidden)
 const card=page.locator('#card')
 const control=op=>card.locator('[data-do="ny:'+op+'"]')
 const tap=op=>control(op).tap()
 const snapshot=()=>page.evaluate(()=>[Q.state(),localStorage.getItem('concreteSeasons.rooftopRadio.v1')])
 const images=new Map()
 let lines=0
 const samples=[
  ['mina','shy',390,844],['theo','happy',844,390],
  ['qnseller','sad',320,568],['mhkeeper','surprised',568,320]
 ]
 for(const [id,sample,width,height] of samples){
  const {district,job,name}=people[id]
  await page.setViewportSize({width,height})
  await page.evaluate(({district,job,id})=>{
   Q.command('close')
   const s=Q.state()
   s.ny.here=district
   if(!s.ny.visited.includes(district))s.ny.visited.push(district)
   s.time=630
   Q.engine.reset()
   Q.engine.enter(job)
   Q.refresh()
   Q.interact(id)
  },{district,job,id})
  const before=await snapshot(),greeting=await card.innerText()
  assert(greeting.includes('聊聊近況')&&greeting.includes('個人故事')&&greeting.includes(name[0]))
  const chat=control((district==='island'?'talk:':'befriend:')+id)
  assert(await chat.isVisible())
  if(id==='mhkeeper')assert(await control('scene:mhkeeper').isVisible())
  if(id==='mina'||id==='theo')assert(await control('quest:'+(id==='mina'?'photo':'signal')).isVisible())
  assert(await card.evaluate(el=>Array.from(el.querySelectorAll('.responses button')).every(b=>{
   const r=b.getBoundingClientRect()
   return r.top>=0&&r.bottom<=innerHeight+1&&r.left>=0&&r.right<=innerWidth+1&&document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.closest('button')===b
  })),id+' inaccessible greeting controls')
  // Opening a topic without the picker and using an invalid topic must do nothing.
  await page.evaluate(()=>Q.command('ny:freeTopic:1'))
  assert.equal(await card.innerText(),greeting)
  await tap('freeTopics')
  await page.evaluate(()=>{Q.command('ny:freeTopic:99');Q.command('ny:moment:0')})
  await tap('freeTopic:0')
  await page.evaluate(()=>Q.command('ny:moments'))
  await tap('freeTopics')
  await tap('backToTalk')
  assert.equal(await card.innerText(),greeting)
  for(const [k,topic] of voices[id].freeTopics.entries()){
   await tap('freeTopics')
   assert.equal(await control('freeTopic:'+k).innerText(),topic.title[0])
   await tap('freeTopic:'+k)
   for(const [i,[mood,text]] of topic.lines.entries()){
    if(i)await tap('nextLine')
    assert.equal(await card.locator('#heading').innerText(),name[0])
    assert.equal(await card.locator('.eyebrow').innerText(),topic.title[0])
    assert.equal(await card.locator('p').textContent(),text)
    const face=card.locator('header .portrait[data-person="'+id+'"][data-mood="'+mood+'"]')
    const image=await face.evaluate(async img=>{
     await img.decode()
     const box=img.getBoundingClientRect(),card=img.closest('#card')
     if(box.width<100||box.top<0||box.left<0||box.right>innerWidth+1||box.bottom>innerHeight+1||
        card.scrollWidth>card.clientWidth+1)throw Error('Portrait overflow '+img.dataset.person)
     // Compare pixels at dialogue scale. Two different URLs can hold identical art.
     const tile=document.createElement('canvas')
     tile.width=tile.height=48
     tile.getContext('2d').drawImage(img,0,0,48,48)
     return tile.toDataURL()
    })
    const key=id+'/'+mood
    if(images.has(key))assert.equal(image,images.get(key),key)
    else if(mood===sample)await page.screenshot({path:'qa/output/moment-'+id+'-'+mood+'.png',animations:'disabled'})
    images.set(key,image)
    lines++
   }
   await tap('endScene')
   assert.equal(await card.innerText(),greeting)
   assert.deepEqual(await snapshot(),before,id+' changed time, friendship, quest, story or save')
  }
  // An interrupted conversation cannot continue once the resident has left.
  await tap('freeTopics')
  await tap('freeTopic:0')
  await page.evaluate(()=>{Q.engine.leave();Q.command('ny:nextLine')})
  assert(await card.isHidden())
 }
 assert.equal(images.size,samples.length*moods.length)
 assert.equal(new Set(images.values()).size,images.size)
 assert.deepEqual(errors,[])
 console.log(lines+' lines, '+images.size+' distinct expressions, topic navigation and saves OK')
}finally{await browser.close()}

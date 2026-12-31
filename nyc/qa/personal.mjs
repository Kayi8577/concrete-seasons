// Run after node build.mjs --dev. Play through the stories using only
// on-screen buttons once each resident's work location is set up.
import assert from 'node:assert/strict'
import {webkit} from 'playwright'
import {voices} from '../src/chapters.js'
import {people} from '../src/routines.js'
import {valid} from '../src/story.js'

const arcs=Object.entries(voices).filter(([,voice])=>voice.arc)
const original=new Set(['mina','theo','qnseller','mhkeeper'])
assert.equal(arcs.length,56)
const browser=await webkit.launch()
try{
 const page=await browser.newPage({hasTouch:true,viewport:{width:320,height:568}})
 const errors=[]
 page.on('pageerror',err=>errors.push(err.message))
 const ready=()=>page.waitForFunction(()=>window.Q&&document.querySelector('#load').hidden)
 await page.goto(new URL('./output/dev.html',import.meta.url).href)
 await ready()
 let chapters=0,lines=0,expressions=0,topics=0,chatLines=0
 for(const [index,[id,{arc,moments,freeTopics}]] of arcs.entries()){
  const {district,job}=people[id]
  if(index===28)await page.setViewportSize({width:844,height:390})
  const result=await page.evaluate(async ({id,district,job,arc,moments,freeTopics,recommended})=>{
   const card=document.getElementById('card'),s=Q.state()
   const check=(ok,message)=>{if(!ok)throw Error(id+' '+message+' — '+card.innerText)}
   const button=action=>card.querySelector('[data-do="ny:'+action+'"]')
   function click(action){
    const el=button(action)
    check(el&&!el.disabled&&el.getBoundingClientRect().height>0,action)
    el.click()
   }
   Q.command('close')
   s.ny.here=district
   if(!s.ny.visited.includes(district))s.ny.visited.push(district)
   s.time=630
   Q.engine.reset()
   Q.engine.enter(job)
   Q.refresh()
   Q.interact(id)
   const before=JSON.parse(JSON.stringify(s))
   const saved=()=>JSON.parse(localStorage.getItem('concreteSeasons.rooftopRadio.v1'))
   const count=()=>s.ny.personal?.[id]??0
   const moods=new Set(),chatMoods=new Set()
   async function read(topic,seen){
    for(const [i,[mood,zh]] of topic.lines.entries()){
     if(i)click('nextLine')
     const face=card.querySelector('header .portrait')
     check(face.dataset.person===id&&face.dataset.mood===mood,'wrong expression')
     check(card.querySelector('p').textContent===zh,'wrong line')
     await face.decode()
     check(card.scrollWidth<=card.clientWidth+1&&face.getBoundingClientRect().width>100,'overflow')
     seen.add(mood)
    }
    return topic.lines.length
   }
   let lines=0,chatLines=0
   check(button('moments').innerText.includes('個人故事'),'missing story button')
   click('freeTopics')
   for(const [i,topic] of freeTopics.entries()){
    const option=button('freeTopic:'+i)
    check(option&&!option.disabled&&option.innerText===topic.title[0],'free topic unavailable before story')
    check(option.classList.contains('main')===(i===recommended),'wrong work recommendation')
   }
   click('freeTopic:2')
   click('freeTopics')
   click('backToTalk')
   check(!count()&&!saved().ny.personal?.[id],'interrupted chat advanced story')
   click('moments')
   check(button('moment:1').disabled&&button('moment:2').disabled,'later chapters open')
   Q.command('ny:freeTopic:0')
   Q.command('ny:moment:2')
   check(card.dataset.dialog==='talk'&&card.innerText.includes(arc[0]),'bypassed chapter order')
   click('moment:0')
   Q.command('ny:freeTopics')
   Q.command('ny:endScene')
   check(!count()&&card.dataset.dialog==='scene','skipped to end')
   click('moments')
   check(!count()&&!saved().ny.personal?.[id],'interrupted read advanced')
   for(const [k,topic] of moments.entries()){
    click('moment:'+k)
    lines+=await read(topic,moods)
    check(count()===k&&button('endScene').innerText==='完成本章','premature progress')
    click('endScene')
    check(count()===k+1&&saved().ny.personal[id]===k+1,'chapter not saved')
    check(button('moment:'+k).innerText.includes('✓'),'missing checkmark')
   }
   click('moment:0')
   for(let i=1;i<moments[0].lines.length;i++)click('nextLine')
   click('endScene')
   click('backToTalk')
   check(button('moments').innerText.includes('3/3 ✓'),'missing completion on return')
   for(const [k,topic] of freeTopics.entries()){
    click('freeTopics')
    check(button('freeTopic:'+k).innerText===topic.title[0],'free topic locked after completion')
    click('freeTopic:'+k)
    chatLines+=await read(topic,chatMoods)
    click('endScene')
    check(card.dataset.dialog==='neighbor'&&button('freeTopics'),'did not return to conversation')
    check(count()===3&&button('moments').innerText.includes('3/3 ✓'),'free topic changed completed story')
   }
   check(chatMoods.size===6,'missing free topic expressions')
   click('profile:'+id)
   check(card.innerText.includes(arc[0])&&card.innerText.includes('3/3 ✓'),'profile progress')
   click('people')
   check(button('profile:'+id).innerText.includes('3/3 ✓'),'roster progress')
   return {before,after:s,saved:saved(),lines,chatLines,moods:moods.size}
  },{id,district,job,arc,moments,freeTopics,recommended:original.has(id)?-1:1})
  const {before,after,saved}=result
  before.ny.personal??={}
  before.ny.personal[id]=3
  assert.deepEqual(after,before,id+' changed unrelated game state')
  assert.deepEqual(saved,after,id+' failed to save')
  assert(valid(saved))
  lines+=result.lines
  chatLines+=result.chatLines
  topics+=freeTopics.length
  chapters+=moments.length
  expressions+=result.moods
 }
 await page.reload()
 await ready()
 assert.deepEqual(await page.evaluate(()=>Q.state().ny.personal),Object.fromEntries(arcs.map(([id])=>[id,3])))
 assert.equal(chapters,168)
 assert.equal(topics,168)
 assert.equal(expressions,336)
 assert.deepEqual(errors,[])
 console.log(chapters+' chapters ('+lines+' lines), '+topics+' free topics ('+chatLines+' lines), '+expressions+' expressions, interruption, replay and reload OK')
}finally{await browser.close()}

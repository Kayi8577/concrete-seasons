// A player meets the issuer, accepts a favor, visits the live pair and saves.
// Build with node build.mjs --dev before running this browser walkthrough.
import assert from 'node:assert/strict'
import {webkit} from 'playwright'
import {calendar,districts,pairOf} from '../src/townlife.js'
import {newCity} from '../src/atlas.js'
import {valid} from '../src/story.js'
import {validProgress} from '../src/favorRules.js'
import {musicCue} from '../src/musicScore.js'

const solution=f=>{
 if(f.mode!=='route')return f.answer
 const queue=[[f.start]],seen=new Set([f.start])
 while(queue.length){
  const path=queue.shift(),at=path.at(-1)
  if(at===f.goal)return path.slice(1)
  for(const next of f.open)if(!seen.has(next)&&Math.abs((next/3|0)-(at/3|0))+Math.abs(next%3-at%3)===1){seen.add(next);queue.push([...path,next])}
 }
 throw Error('Unreachable touch route')
}

const browser=await webkit.launch()
try{
 for(const district of districts){
  for(const event of calendar({...newCity(),townSeed:61}).byDistrict[district].filter(e=>e.request)){
  const issuer=pairOf(event)[0]
  const narrow=district==='island'&&event.key==='ab'
  const page=await browser.newPage({viewport:{width:narrow?320:390,height:844},hasTouch:true,offline:true})
  page.setDefaultTimeout(16000)
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.goto(new URL('./output/dev.html',import.meta.url).href)
  await page.waitForFunction(()=>window.Q&&document.querySelector('#load').hidden)
  await page.evaluate(({district,date})=>{
   const s=Q.state()
   s.ny.townSeed=61;s.ny.here=district;s.ny.cityDay=date
   s.ny.visited=[...new Set(['island',district])]
   s.time=630;Q.engine.reset();Q.refresh()
  },{district,date:event.date})
  await page.evaluate(id=>Q.command('ny:find:'+id),issuer)
  await page.waitForSelector('#card[data-dialog="neighbor"]')
  const button=op=>page.locator('#card [data-do="ny:'+op+'"]')
  await button('newsRequest:'+event.token).tap()
  assert.equal(await page.locator('#card[data-dialog="townOffer"] p').first().innerText(),event.request[0])
  await button('newsAccept').tap()
  assert.equal(await page.locator('#card').getAttribute('data-dialog'),'townAccepted')
  await button('newsMeet:'+district).tap()
  const before=await page.evaluate(()=>Q.state().ny.cash)
  assert(await page.evaluate(ids=>ids.every(id=>Q.engine.targets.some(t=>t.id===id&&t.activity)),pairOf(event)))
  await page.evaluate(id=>Q.interact(id),issuer)
  await page.waitForSelector('#card[data-dialog="neighbor"]')
  await button('newsScene:'+event.token).tap()
  assert.equal(await page.evaluate(()=>Q.sound.cue),musicCue({kind:event.kind}))
  for(let i=1;i<event.lines.length;i++)await button('newsNext').tap()
  assert.equal(await page.evaluate(()=>Q.state().ny.cash),before,'dialogue alone does not pay an accepted favor')
  await button('newsFavor:'+event.token).tap()
  assert.equal(await page.locator('#card').getAttribute('data-dialog'),'townFavor')
  if(narrow)assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'favor fits a 320px phone')
  const answer=solution(event.favor)
  const wrong=event.favor.tiles.findIndex((_,i)=>!validProgress(event.favor,[i]))
  if(event.favor.mode!=='route'){
   await button('newsFavorStep:'+wrong).tap()
   assert.equal(await page.evaluate(e=>Q.state().ny.townFavorSteps?.[e],district+'/'+event.key),undefined)
  }
  await button('newsFavorStep:'+answer[0]).tap()
  assert.deepEqual(await page.evaluate(e=>Q.state().ny.townFavorSteps[e],district+'/'+event.key),[answer[0]])
  if(district==='island'&&event.key==='ab'){
   await page.reload()
   await page.waitForFunction(()=>window.Q&&document.querySelector('#load').hidden)
   await page.evaluate(id=>Q.command('ny:find:'+id),issuer)
   await page.waitForSelector('#card[data-dialog="neighbor"]')
   await button('newsScene:'+event.token).tap()
   for(let i=1;i<event.lines.length;i++)await button('newsNext').tap()
   await button('newsFavor:'+event.token).tap()
   assert.deepEqual(await page.evaluate(e=>Q.state().ny.townFavorSteps[e],district+'/'+event.key),[answer[0]])
  }
  for(const tile of answer.slice(1))await button('newsFavorStep:'+tile).tap()
  const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('concreteSeasons.rooftopRadio.v1')))
  assert(valid(saved))
  assert.equal(saved.ny.cash,before+5)
  assert(saved.ny.townPromises.includes(district+'/'+event.key))
  assert(saved.ny.townMemories.includes(district+'/'+event.key))
  await page.reload()
  await page.waitForFunction(()=>document.querySelector('#load').hidden)
  assert.equal(await page.evaluate(()=>Q.state().ny.cash),before+5)
  assert.deepEqual(errors,[])
  console.log(district+'/'+event.key+' resident favor, encounter, reward and reload OK')
  await page.close()
  }
 }
 for(const district of districts){
  const event=calendar({...newCity(),townSeed:61}).byDistrict[district].find(e=>!e.meet)
  const issuer=pairOf(event)[0]
  const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,offline:true})
  page.setDefaultTimeout(16000)
  await page.goto(new URL('./output/dev.html',import.meta.url).href)
  await page.waitForFunction(()=>window.Q&&document.querySelector('#load').hidden)
  await page.evaluate(({district,date})=>{
   const s=Q.state()
   s.ny.townSeed=61;s.ny.here=district;s.ny.cityDay=date
   s.ny.visited=[...new Set(['island',district])]
   s.time=630;Q.engine.reset();Q.refresh()
  },{district,date:event.date})
  await page.evaluate(id=>Q.command('ny:find:'+id),issuer)
  await page.waitForSelector('#card[data-dialog="neighbor"]')
  await page.locator('#card [data-do="ny:newsScene:'+event.token+'"]').tap()
  assert((await page.locator('#card').innerText()).includes('親口轉述'))
  assert.equal(await page.locator('#card p').first().innerText(),event.lines[0][2])
  await page.locator('#card [data-do="ny:newsNext"]').tap()
  assert.equal(await page.locator('#card p').first().innerText(),event.lines[1][2])
  assert.equal(await page.evaluate(()=>Q.state().ny.townMemories?.length||0),0)
  console.log(district+'/'+event.key+' in-person account, no false attendance OK')
  await page.close()
 }
}finally{await browser.close()}

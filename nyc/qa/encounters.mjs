// Run from nyc against a fresh node build.mjs --dev. Each choice gets a
// separate Playwright storage context, so both paths start with a clean save.
import assert from 'node:assert/strict'
import {chromium} from 'playwright'
import stories from '../src/encounters.json' with {type:'json'}
import {people} from '../src/routines.js'
import {valid} from '../src/story.js'

const browser=await chromium.launch({args:['--enable-unsafe-swiftshader','--use-angle=metal']})
const url=new URL('./output/dev.html',import.meta.url).href
const photosOnly=process.argv.includes('--photos')
const chapters=Object.entries(stories).filter(([d])=>!photosOnly||d==='island')
const count={lines:0,portraits:new Set(),endings:0}
const errors=[]
assert.equal(Object.keys(stories).length,8)

async function play(choice){
 const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true})
 page.setDefaultTimeout(10000)
 page.on('pageerror',e=>errors.push(e.message))
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 const ready=()=>page.waitForFunction(()=>window.Q&&document.querySelector('#load').hidden)
 const cmd=op=>page.evaluate(op=>Q.command(op),op)
 const ui=op=>page.locator('#card [data-do="ny:'+op+'"]')
 const tap=op=>ui(op).tap()
 const card=page.locator('#card')
 const time=t=>cmd('ny:time:'+t)
 const shot=async name=>{
  // Wait for any card transitions, then capture the fully drawn mobile UI.
  await card.evaluate(el=>Promise.all(document.querySelector('#layer').getAnimations({subtree:true})
   .filter(a=>a.effect.getTiming().iterations!==Infinity).map(a=>a.finished)))
  await page.screenshot({path:'qa/output/story45-'+name+'.png',animations:'disabled'})
 }
 const close=async()=>{
  if(await card.isVisible())await page.locator('#card .exit').tap()
 }
 async function chapter(district,expected){
  const [live,saved]=await page.evaluate(()=>[Q.state(),JSON.parse(localStorage.getItem('concreteSeasons.rooftopRadio.v1'))])
  assert(valid(live)&&valid(saved),district+' invalid story save')
  assert.deepEqual(live.ny.chapters?.[district],expected,district+' live')
  assert.deepEqual(saved.ny.chapters?.[district],expected,district+' saved')
 }
 async function find(id,room){
  await cmd('ny:find:'+id)
  await page.waitForFunction(()=>!Q.engine.moving&&!document.getElementById('layer').hidden)
  const {place,actors}=await page.evaluate(()=>({place:Q.engine.room,actors:Q.engine.targets.map(a=>a.id)}))
  assert.equal(place,room,id+' in wrong room')
  assert(actors.includes(id),id+' absent')
  assert((await card.innerText()).includes(people[id].name[0]),'wrong resident '+id)
 }
 async function line([who,mood,text]){
  const portrait=card.locator('.portrait[data-person="'+who+'"][data-mood="'+mood+'"]')
  await portrait.first().waitFor({state:'visible'})
  await page.waitForFunction(t=>document.querySelector('#card').innerText.includes(t),text)
  const ok=await portrait.first().evaluate(async el=>{
   if(el.tagName==='IMG'){
    await el.decode()
   // Each mood should render different artwork.
    const images=window.checkedFaces??=new Map()
    const key=el.dataset.person+'/'+el.dataset.mood
    if(images.has(el.currentSrc)&&images.get(el.currentSrc)!==key)throw Error('Shared art for '+images.get(el.currentSrc)+' and '+key)
    images.set(el.currentSrc,key)
   }
   const rect=el.getBoundingClientRect()
   return rect.width>0&&rect.height>0&&rect.left>=0&&rect.right<=innerWidth+1&&
    document.querySelector('#card').scrollWidth<=document.querySelector('#card').clientWidth+1
  })
  assert(ok,'portrait or card overflow '+who+' '+mood)
  assert.equal(await card.locator('#heading').innerText(),people[who].name[0])
  count.lines++
  count.portraits.add(who+'/'+mood)
 }
 async function read(lines,firstShot){
  for(const [i,expected] of lines.entries()){
   if(i)await tap('nextLine')
   await line(expected)
   if(i===0&&firstShot)await shot(firstShot)
  }
 }
 try{
  await page.goto(url);await ready()
  for(const [district,story] of chapters){
   const {lead,other,intro,meeting,choices}=story,{job,home}=people[lead]
   const branch=choices[choice]
   const example=district==='island',first=example&&choice===0
   const speaker=choice===0?other:lead
   await page.evaluate(d=>{
    const s=Q.state()
    Q.command('close')
    s.ny.here=d
    if(!s.ny.visited.includes(d))s.ny.visited.push(d)
    s.time=630
    Q.engine.reset();Q.refresh()
   },district)
   await chapter(district,undefined)
   await find(lead,job)
   if(first)await shot('talk')
   await tap('scene:'+lead)
   // Aborting mid-line must neither award the scene nor skip its beginning.
   if(first){
    await line(intro[0]);await tap('nextLine');await line(intro[1])
    await close()
    await chapter(district,undefined)
    await find(lead,job);await tap('scene:'+lead)
   }
   await read(intro,first&&'intro')
   await tap('endScene')
   await chapter(district,{stage:1})
   await close()

   // Both residents are also at home at 08:00. The evening event stays locked.
   if(first){
    await time(480);await find(other,home)
    assert.equal(await ui('scene:'+other).isVisible(),false)
    await chapter(district,{stage:1})
    await close()
   }
   await time(1230);await find(speaker,home)
   const both=await page.evaluate(ids=>ids.every(id=>Q.engine.byId[id]),[lead,other])
   assert(both,district+' missing roommate')
   await tap('scene:'+speaker)
   await read(meeting,first&&'meeting')
   for(const [i,c] of choices.entries())assert((await ui('answer:'+i).innerText()).includes(c.answer[0]),'answer '+i)
   if(first)await shot('choices')
   await tap('answer:'+choice)
   await read(branch.response,example&&'response'+choice)
   await tap('endScene')
   const pending={stage:2,choice,waiting:true}
   await chapter(district,pending)
   await close()
   if(example){
    await page.reload();await ready()
    await chapter(district,pending)
   }
   // Changing only the clock to morning must not open the third scene.
   await time(630);await find(lead,job)
   assert.equal(await ui('scene:'+lead).isVisible()&&await ui('scene:'+lead).isEnabled(),false)
   await chapter(district,pending)
   if(first)await shot('waiting')
   await close()
   const day=await page.evaluate(()=>Q.state().day)
   await cmd('tomorrow')
   await page.waitForFunction(previous=>Q.state().day===previous+1&&document.getElementById('curtain').hidden,day)
   await chapter(district,{stage:2,choice,waiting:false})
   await time(630)
   await find(lead,job)
   await tap('scene:'+lead)
   await read(branch.ending)
   if(example)await shot('ending'+choice)
   await tap('endScene')
   await chapter(district,{stage:3,choice})
   await close()
   await find(lead,job)
   const after=await card.innerText()
   assert(after.includes(branch.after[0]),district+' missing epilogue')
   assert(!after.includes(choices[1-choice].after[0]),district+' wrong epilogue')
   assert.equal(await ui('scene:'+lead).isVisible(),false)
   const bonds=await page.evaluate(ids=>ids.map(id=>Q.state().bonds[id]??Q.state().ny.friends[id]),[lead,other])
   assert.deepEqual(bonds,[3,1],district+' friendship rewards')
   if(example)await shot('after'+choice)
   await close()
   count.endings++
   console.log(district,'branch',choice,'OK')
  }
  await page.reload();await ready()
  for(const [district] of chapters)await chapter(district,{stage:3,choice})
 }catch(err){
  console.error(errors.slice(0,4),await page.evaluate(()=>[window.Q?.state().ny.here,window.Q?.engine.room,window.Q?.state().time,document.getElementById('card')?.innerText]).catch(()=>null))
  throw err
 }finally{await page.close()}
}
try{
 for(const choice of [0,1])await play(choice)
 assert.deepEqual(errors,[])
 assert.equal(count.endings,chapters.length*2)
 console.log(count.lines+' lines checked, '+count.portraits.size+' person/mood pairs, '+count.endings+' endings, interrupt and reload passed')
}finally{await browser.close()}

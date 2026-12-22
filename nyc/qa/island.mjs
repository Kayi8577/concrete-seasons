// Run from nyc/ with node qa/island.mjs after the production build.
// Real touch input only. Only read the primary save in this isolated WebKit context.
import assert from 'node:assert/strict'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {devices,webkit} from 'playwright'
import {errands} from '../src/errands.js'
import {valid,tick} from '../src/story.js'

const browser=await webkit.launch()
const page=await browser.newPage({...devices['iPhone 13'],deviceScaleFactor:1})
page.setDefaultTimeout(18000)
const errors=[]
page.on('pageerror',e=>errors.push(e.message))
page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
const selector=(op,root='#card')=>root+' [data-do="ny:'+op+'"]'
const tap=async css=>page.locator(css).tap()
const action=async (op,root)=>tap(selector(op,root))
const wait=async css=>page.locator(css).waitFor({state:'visible'})
const close=async ()=>tap('#card .exit')
const heading=async ()=>page.locator('#heading').innerText()
const street='#neighbors[data-do="ny:journal"]'
const save=async ()=>{
 const value=await page.evaluate(()=>JSON.parse(localStorage.getItem('concreteSeasons.rooftopRadio.v1')))
 assert(valid(value),'expected a valid production save')
 assert.equal(value.ny.here,'island')
 assert.equal(new Set(value.ny.done).size,value.ny.done.length,'duplicate stamp or receipt')
 return value
}
async function ready(){
 await page.waitForSelector('#load',{state:'hidden'})
 await wait(street)
 assert.equal(await page.evaluate(()=>typeof window.Q),'undefined','use the production build')
}
async function reload(){
 // A tab suspending between five-minute checkpoints saves the visible clock.
 if(!await page.locator('#layer').isVisible())await tap('#clock')
 const snapshot=await save()
 const [h,m]=(await page.locator('#clock strong').innerText()).split(':').map(Number)
 const elapsed=h*60+m-snapshot.time
 assert(elapsed>=0&&elapsed<5)
 tick(snapshot,elapsed)
 await page.reload()
 await ready()
 assert.deepEqual(await save(),snapshot,'reload must keep the full primary save')
}
async function checkLetter(q,step){
 await wait('#card .routeSteps')
 assert.equal(await heading(),q.name)
 const list=page.locator('#card .routeSteps li')
 assert.equal(await list.count(),4)
 assert.equal(await page.locator('#card .routeSteps li.checked').count(),step)
 assert.equal(await page.locator('#card .routeSteps .target').count(),step===4?0:1)
 if(step<4){
  assert((await list.nth(step).innerText()).includes(q.steps[step][1]))
  await wait(selector('rideQuest:'+q.id))
 }else{
  assert.equal(await page.locator(selector('rideQuest:'+q.id)).count(),0)
  assert.equal(await page.locator(selector('follow:'+q.id)).count(),0)
  const content=await page.locator('#card').innerText()
  assert(content.includes(q.end)&&content.includes('$18'),'missing reward or letter')
 }
}
async function journal(){
 await tap(street)
 for(const q of errands)await wait(selector('quest:'+q.id))
}
const receipts=[]
async function runStep(q,i){
 const [spot,act,,choices,answer,hint]=q.steps[i]
 await checkLetter(q,i)
 await action('rideQuest:'+q.id)
 await wait(selector('regular:'+spot))
 assert.equal(await heading(),act)
 const before=await save()
 assert(before.ny.done.includes('redbus'),'bus ride must be stamped')
 if(choices){
  // Wrong answers must leave the step, clock, wallet and relationship intact.
  const wrong=(answer+1)%choices.length
  await action('step:'+spot+':'+wrong)
  await wait(selector('again:'+spot))
  assert((await page.locator('#card').innerText()).includes(hint))
  assert.deepEqual(await save(),before,'wrong answer mutated the save')
  await action('again:'+spot)
  await wait(selector('regular:'+spot))
 }
 await action('step:'+spot+(choices?':'+answer:''))
 await checkLetter(q,i+1)
 const after=await save()
 receipts.push('ri_'+q.id+'_'+i)
 assert.deepEqual(after.ny.done.filter(x=>x.startsWith('ri_')),receipts,'steps must commit in order')
 assert(after.ny.done.includes(spot),'missing stamp for '+spot)
 const stamp=before.ny.done.includes(spot)?0:3
 assert.equal(after.ny.cash,before.ny.cash+stamp+(i===3?18:0),'wrong payout for '+spot)
 const bonds={...before.bonds}
 if(i===3)bonds[q.owner]++
 assert.deepEqual(after.bonds,bonds,'friendship for '+spot)
 assert.equal(after.time,spot==='lighthouse'?1140:before.time+10)
 if(spot==='cherry')assert.equal(after.ny.scenery,0)
 if(q.id==='soup'&&i===1){
  await reload()
  await journal()
  await action('quest:soup')
  await checkLetter(q,2)
 }
}
async function list(){
 await action('list','#bar')
 await wait(selector('journal'))
}
async function visitRoom(door,title,byBus){
 await list()
 if(byBus){
  await action('bus')
  await action('jump:'+door)
 }else await action('spot:'+door)
 await wait('#neighbors[data-do="ny:leave"]')
 await list()
 assert.equal(await heading(),title)
 await wait(selector('spot:exit'))
}
async function purchase(id,crop,price){
 const before=await save()
 await action('spot:'+id)
 // The walk to the counter takes real game time. Test the fee and time
 // for the transaction separately from any minutes spent walking.
 await wait(selector('local:'+id))
 const clock=await page.locator('#clock strong').innerText()
 const [hour,minute]=clock.split(':').map(Number)
 await action('local:'+id)
 await page.locator('#layer').waitFor({state:'hidden'})
 const after=await save()
 const fee=before.ny.done.includes(id)?0:3
 assert.equal(after.ny.cash,before.ny.cash-price+fee,id+' net price')
 assert.deepEqual(after.bag,{...before.bag,[crop]:before.bag[crop]+1})
 assert.deepEqual(after.bonds,{...before.bonds,theo:before.bonds.theo+(id==='booth'?1:0)})
 assert(after.ny.done.includes(id))
 assert.equal(after.time,Math.min(1260,hour*60+minute+10))
 assert.deepEqual(after.ny.done.filter(x=>x.startsWith('ri_')),receipts)
}
try{
 await page.goto(pathToFileURL(resolve('index.html')).href)
 await ready()
 assert.deepEqual(errands.map(q=>q.id),['soup','photo','signal'])
 await journal()
 for(const q of errands){
  assert.equal(q.steps.length,4)
  await action('quest:'+q.id)
  for(let i=0;i<4;i++)await runStep(q,i)
  await action('journal')
  console.log('Completed',q.id,'receipts',receipts.length)
 }
 assert.equal(receipts.length,12)
 const earned=await save()
 assert.deepEqual(earned.bonds,{mina:1,theo:1,jun:1})
 assert.equal(earned.ny.cash,36+3*(earned.ny.done.length-12)+3*18,'one payment per errand')
 await reload()
 assert.match(await page.locator(street).innerText(),/3\s*\/\s*3/)
 await journal()
 for(const q of errands){
  await action('quest:'+q.id)
  await checkLetter(q,4)
  await action('journal')
 }
 await close()
 assert.deepEqual(await save(),earned,'rereading a completed letter must not repay it')
 await visitRoom('grocer','島上鮮果店',true)
 await purchase('till','berry',4)
 await list()
 await purchase('till','berry',4)
 await list()
 await action('spot:exit')
 await wait(street)
 await visitRoom('diner','渡口小館',false)
 await purchase('booth','tomato',6)
 await tap('#neighbors[data-do="ny:leave"]')
 await wait(street)
 await reload()
 const final=await save()
 assert.equal(final.bag.berry,2)
 assert.equal(final.bag.tomato,1)
 assert.equal(final.bonds.theo,2)
 assert.deepEqual(errors,[])
 console.log('Mobile WebKit island OK',JSON.stringify({receipts:receipts.length,cash:final.ny.cash,bag:final.bag,bonds:final.bonds}))
}catch(error){
 console.error((await page.locator('body').innerText()).slice(-1100),errors)
 throw error
}finally{await browser.close()}

// Run after "node build.mjs --dev". Q is used for district setup, inspection
// and world-to-screen projection. All interactions go through the rendered UI.
import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {checkCity} from '../src/atlas.js'

const browser=await chromium.launch({args:['--enable-unsafe-swiftshader','--use-angle=metal']})
const page=await browser.newPage({viewport:{width:1140,height:730}})
page.setDefaultTimeout(16000)
const errors=[]
page.on('pageerror',e=>{errors.push(e.message);console.error('Browser error',e.message)})
const $=s=>page.locator(s)
const click=op=>$('#card [data-do="ny:'+op+'"]').click()
const shot=name=>page.screenshot({path:'qa/output/playCity-'+name+'.jpg',quality:93})
const state=()=>page.evaluate(()=>Q.state())
const idle=()=>page.waitForFunction(()=>!Q.engine.moving&&!Q.engine.locked&&!Q.town.active&&document.getElementById('layer').hidden)
const close=async()=>{await page.keyboard.press('Escape');await idle()}
async function district(id){
 await idle()
 await page.evaluate(id=>{
  const s=Q.state()
  s.ny.here=id;s.ny.scenery=null;s.time=625
  if(!s.ny.visited.includes(id))s.ny.visited.push(id)
  Q.engine.reset();Q.refresh()
 },id)
 await page.waitForFunction(id=>Q.state().ny.here===id&&Q.engine.targets.length>0,id)
 await page.waitForTimeout(250)
 console.log('District',id)
}
async function visit(id,world=false){
 await idle()
 if(world){
  const hit=await page.evaluate(id=>{
   const a=Q.engine.byId[id],p=Q.engine.center(a,a.h*.48)
   return {...p,picked:Q.engine.pick(p.x,p.y)?.id}
  },id)
  assert.equal(hit.picked,id)
  await page.mouse.click(hit.x,hit.y)
 }else{
  await $('#goal').click()
  await click('spot:'+id)
 }
 await $('#card #heading').waitFor()
}
async function win(id,prior){
 await $('#card [data-do="ny:again:'+id+'"]').waitFor()
 let score=Number((await $('#card .eyebrow').innerText()).match(/(\d+)\s*分/)[1])
 const after=await state()
 assert(score>=60&&score<=100)
 assert.equal(after.time,prior.time+20)
 assert.equal(after.ny.done.filter(x=>x===id).length,1)
 assert.equal(after.ny.cash-prior.ny.cash,5+Math.floor(score/20)+(prior.ny.done.includes(id)?0:3))
 if(id==='baseball')assert.equal(after.ny.high,Math.max(score,prior.ny.high))
 if(id==='fishing')assert.equal(after.ny.fish,prior.ny.fish+1)
 assert(checkCity(after.ny))
 console.log('Scored',id,score,'cash',after.ny.cash)
 return after
}
const hit=()=>page.keyboard.press('Enter')
async function sports(id){
 await visit(id,true)
 const prior=await state(),baseball=id==='baseball'
 const play=$('#cs-game .play')
 await play.click();await hit()
 await $('#cs-game .message.miss').waitFor()
 assert.deepEqual((await state()).ny,prior.ny)
 await hit()
 await $('#cs-game .message.good').waitFor()
 await hit()
 if(!baseball){
  await play.filter({hasText:'收線'}).waitFor()
  await shot(id)
  for(let i=0;i<3;i++)await play.click()
 }
 const earned=await win(id,prior)
 if(baseball){
  await click('again:baseball')
  await play.click()
  await $('#cs-game .message.good').waitFor()
  await hit()
  await win(id,earned)
 }
 await close()
}
async function music(id,length){
 await visit(id,true)
 const prior=await state()
 const play=$('#cs-game .play')
 // Cancel one playback and confirm the next attempt has independent controls.
 if(id==='busker'){
  await play.click()
  await $('#cs-game .filled').first().waitFor()
  await close()
  assert.deepEqual((await state()).ny,prior.ny)
  await visit(id)
 }
 await play.click()
 const notes=await page.waitForFunction(n=>{
   const numbers=[...document.querySelectorAll('#cs-game .audition .filled')].map(a=>Number(a.innerText))
   return numbers.length===n?numbers:null
 },length).then(h=>h.jsonValue())
 await $('#cs-game .key[aria-disabled=false]').first().waitFor()
 assert(notes.every(n=>n>=1&&n<=4))
 await page.keyboard.press(String(notes[0]%4+1))
 await $('#cs-game .message.miss').waitFor()
 for(let i=0;i<notes.length;i++){
  if(i%2)await page.keyboard.press(String(notes[i]))
  else await $('#cs-game .key').nth(notes[i]-1).click()
  if(id==='band'&&i===1)await shot(id)
 }
 await win(id,prior)
 await close()
}
async function buy(id,price){
 await visit(id)
 const prior=await state()
 await click('buy:'+id);await idle()
 const after=await state()
 assert.equal(after.ny.cash,prior.ny.cash-price+3)
 assert(after.ny.done.includes(id)&&after.ny.goods.includes(id))
 if(id==='market')assert.equal(after.bag.mint,prior.bag.mint+1)
 await visit(id)
 assert.equal(await $('#card [data-do="ny:buy:'+id+'"]').count(),0)
 await $('#card [data-do="ny:enjoy:'+id+'"]').waitFor()
 await close()
 console.log('Bought',id,'cash',after.ny.cash)
}
try{
 await page.goto(pathToFileURL(resolve('qa/output/dev.html')).href)
 await page.waitForFunction(()=>window.Q&&document.querySelector('#load').hidden)
 await district('bronx')
 await sports('baseball')
 await music('dj',5)
 await visit('mural')
 await click('paint:3');await idle()
 assert.equal((await state()).ny.mural,3)
 assert((await state()).ny.done.includes('mural'))
 await shot('mural')
 await district('staten')
 await sports('fishing')
 await district('manhattan')
 await music('busker',3)
 await district('brooklyn')
 await music('band',4)
 await buy('pizza',3)
 await visit('hydrant');await click('do:hydrant');await idle()
 assert.equal((await state()).ny.scenery,1)
 assert.equal(await page.evaluate(()=>Q.engine.flags.splash),true)
 await district('queens')
 await buy('market',5)
 await buy('noodles',6)
 const initial=(await state()).season
 for(let i of [1,2,3,0,'auto']){
  await $('#rest').click();await click('season:'+i);await idle()
  const s=await state()
  assert.equal(s.ny.scenery,i==='auto'?null:i)
  assert.equal(s.season,initial)
 }
 await $('#rest').click();await click('time:1180');await idle()
 assert.equal((await state()).time,1180)
 console.log('All seasonal overrides, return to auto and night mode OK')
 await district('island')
 await visit('redbus');await click('event:redbus')
 await $('#billText').filter({hasText:'纜車廣場'}).waitFor()
 await $('#billText').filter({hasText:'北端燈塔'}).waitFor()
 await $('#event [data-do="ny:skip"]').click();await idle()
 assert((await state()).ny.done.includes('redbus'))
 await district('times')
 await visit('countdown');await click('event:countdown')
 await $('#event.boom').waitFor()
 assert.equal(await $('#billText').innerText(),'HAPPY NEW YEAR')
 await shot('countdown')
 await idle()
 const s=await state()
 assert(s.ny.done.includes('countdown'))
 assert.equal(s.ny.scenery,3)
 assert.equal(s.time,1260)
 assert(checkCity(s.ny))
 assert.deepEqual(errors,[])
 console.log('Real city activity UI passed',s.ny.done)
} catch(error){
 console.error(await page.evaluate(()=>[document.body.innerText.slice(-470),window.Q?.engine.pos,window.Q?.state().ny]))
 await shot('failure')
 throw error
} finally{await browser.close()}

// Build with node build.mjs --dev. Only the clock is accelerated.
import {webkit} from 'playwright'
import assert from 'node:assert/strict'
import {events} from '../src/festivals.js'
import {lights, cue} from '../src/festivalGames.js'
import {valid} from '../src/story.js'
import {social} from '../src/festivalSocial.js'
const browser=await webkit.launch()
const errors=[]
try{
 const p=await browser.newPage({hasTouch:true,offline:true,viewport:{width:1024,height:700}})
 p.setDefaultTimeout(11000)
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack?.slice(0,350))})
 const tap=op=>p.locator('#card [data-do="ny:'+op+'"]').first().tap()
 const snap=async(name,delay=250)=>{
  await p.waitForTimeout(delay)
  await p.screenshot({path:'qa/output/Play-'+name+'.png',animations:'disabled'})
 }
 const ready=()=>p.waitForFunction(()=>window.Q&&document.querySelector('#load').hidden)
 await p.goto(new URL('./output/dev.html',import.meta.url).href)
 await ready()
 await p.locator('#people').tap()
 await tap('profile:mina');await tap('festWith:mina');await tap('festFor:drop');await tap('festAccept')
 await tap('festivals');await tap('festDetail:fourth');await tap('festPeople:fourth')
 await tap('festDistrict:island')
 await snap('guests')
 await tap('festAsk:mina');await snap('ask');await tap('festAccept')
 await p.reload();await ready()
 assert.equal(await p.evaluate(()=>Q.state().ny.festivalPlans.fourth.who),'mina')
 const button=k=>p.locator('#festivalPlay [data-key="'+k+'"]')
 for(const e of events){
  const key=e.key
  await p.evaluate(e=>{
   Q.command('close')
   const s=Q.state(),ny=s.ny
   ny.cityDay=e.day;ny.here=e.district;s.time=1150
   if(!ny.visited.includes(ny.here))ny.visited.push(ny.here)
   Q.engine.reset();Q.refresh();Q.command('ny:festivals')
  },e)
  const city=await p.evaluate(()=>Q.state().ny)
  const {pairs}=social(city,e)
  const crew=await p.evaluate(()=>Q.engine.targets.filter(t=>t.family!=null).map(t=>t.id))
  for(const id of pairs.flat())assert(crew.includes(id),key+' missing '+id)
  if(key==='run'){
   await tap('festMeet:'+pairs[0][0])
   await p.waitForSelector('#card[data-dialog="neighbor"]')
   await snap('meeting')
   await p.evaluate(()=>{Q.command('close');Q.command('ny:festivals')})
  }
  if(key==='drop'){
   await tap('festJoin')
   await p.waitForSelector('#card[data-dialog="festScene"]')
   await tap('festChoose:0')
   await p.waitForSelector('#card[data-dialog="festMemory"]')
   await p.evaluate(()=>{Q.command('close');Q.command('ny:festivals')})
  }
  await tap('festPlay:'+key)
  assert.equal(await p.evaluate(()=>Q.sound.cue),'festival/'+key,key+' has its own activity score')
  const start=()=>p.locator('#festivalPlay [data-start]').tap()
  if(key==='bikes'){
   await snap('intro')
   await start()
   await p.keyboard.down('Space')
   await p.waitForTimeout(280)
   await p.keyboard.press('ArrowLeft')
   await p.keyboard.up('Space')
   await p.keyboard.press('Escape')
   assert(await p.evaluate(()=>Q.play.s.distance>0&&Q.play.s.lane===-1&&!Q.play.held.size))
   await p.locator('#festivalPlay [data-exit]').tap()
   assert.equal(await p.evaluate(()=>Q.state().ny.festivalBest?.bikes),undefined)
   await tap('festPlay:bikes')
  }
  await start()
  if(['run','bikes'].includes(key)){
   await p.keyboard.down('Space')
   await p.evaluate(()=>{Q.play.tick(2.6);Q.play.render();Q.play.paintHUD()})
  }
  if(key==='art'){
   const box=await p.locator('#festivalPlay canvas').boundingBox()
   for(const [j,pts] of [
    [[.18,.62],[.5,.23],[.82,.62]],[[.31,.5],[.31,.72],[.69,.72],[.69,.5]],
    [[.45,.7],[.45,.55],[.55,.55],[.55,.7]]].entries()){
    await button(j).tap()
    for(const [i,[x,y]] of pts.entries()){
     await p.mouse.move(box.x+x*box.width,box.y+y*box.height,{steps:i?7:1})
     if(!i)await p.mouse.down()
    }
    await p.mouse.up()
   }
  }
  if(key==='fourth'){
   for(const k of [0,1,2,3]){await button(k).tap();await p.waitForTimeout(270)}
   assert.equal(await p.evaluate(()=>Q.play.s.hits),4)
  }
  if(key==='drop')await p.evaluate(()=>Q.play.tick(6))
  if(key==='streets')for(const k of [1,3,1,1])await button(k).tap()
  await snap(key)
  if(['fourth','art'].includes(key))await p.locator('#festivalPlay [data-finish]').tap()
  else await p.evaluate(({key,lights,cues})=>{
   const g=Q.play,s=g.s
   function hit(k){g.down(k,1);g.up(1)}
   if(['run','bikes'].includes(key))g.tick(43)
   else if(key==='drop'){g.tick(10.02-s.t);hit(0);g.tick(3.3)}
   else if(key==='streets')[2,2,3,3,1,3,1,1].forEach(hit)
   else if(key==='tree')for(const notes of lights){g.tick(5);notes.forEach(hit)}
   else if(key==='opener'){
    for(let n=0;n<9&&!s.finished;n++){
     g.tick((1.53-s.idx*.105)*.78-s.clock);hit(0)
    }
   }else if(['lunar','pride'].includes(key)){
    for(let n=0;n<18&&!s.finished;n++){
     g.tick(1.5+s.idx*(key==='pride'?.83:1.17)-s.t);hit(cues[s.idx])
    }
   }else {hit(0);g.tick(21)}
   if(!s.finished)throw Error(key+' pending '+s.t+' '+s.idx+' '+s.pos)
   g.tick(1)
  },{key,lights,cues:Array.from({length:15},(_,i)=>cue(i))})
  if(['run','bikes'].includes(key))await p.keyboard.up('Space')
  await p.waitForSelector('#card[data-dialog="festFinish"]')
  assert.equal(typeof await p.evaluate(k=>Q.state().ny.festivalBest[k],key),'number')
  if(key==='fourth'||key==='drop')await snap(key+'-reply')
  console.log(key,'passed')
 }
 const save=await p.evaluate(()=>Q.state())
 assert(valid(save))
 assert.equal(save.ny.festivalDates.length,2)
 assert.equal(Object.keys(save.ny.festivalBest).length,12)
 await p.reload();await ready()
 assert.deepEqual(await p.evaluate(()=>Q.state().ny.festivalDates),save.ny.festivalDates)
 await p.evaluate(()=>Q.command('ny:festivals'))
 await tap('festBook');await tap('festTogether:43')
 await p.waitForSelector('#card[data-dialog="festFinish"]')
 for(const [year,[width,height]] of [[320,568],[844,390]].entries()){
  await p.setViewportSize({width,height})
  for(const e of events){
   await p.evaluate(({e,year})=>{
    Q.command('close')
    Object.assign(Q.state().ny,{cityDay:e.day+120*(year+1),here:e.district})
    Q.engine.reset();Q.refresh();Q.command('ny:festivals')
    if(e.key==='drop'){
     Q.command('ny:festJoin');Q.command('ny:festChoose:0')
     Q.command('close');Q.command('ny:festivals')
    }
    Q.command('ny:festPlay:'+e.key)
   },{e,year})
   assert(await p.locator('#festivalPlay').count(),e.key+' game did not open at '+width)
   const bad=await p.evaluate(()=>{
    const ok=el=>{const r=el.getBoundingClientRect();return r.x>=-1&&r.right<=innerWidth+1&&r.y>=-1&&r.bottom<=innerHeight+1}
    return [...document.querySelectorAll('#festivalPlay button,#festivalPlay canvas')].filter(x=>!ok(x)).map(x=>[x.innerText,x.getBoundingClientRect().toJSON()])
   })
   assert.deepEqual(bad,[],e.key+' clipped at '+width+JSON.stringify(bad))
   await p.evaluate(()=>Q.play.start())
   if(['art','bikes','tree','drop'].includes(e.key))await snap(e.key+'-'+width,150)
   assert(await p.locator('.playCover').isHidden(),e.key+' spurious pause')
   await p.keyboard.press('Escape');await p.keyboard.press('Escape')
  }
 }
 assert.deepEqual(errors,[])
 console.log('12 playable activities, street pairs, replay, cancellation, saved dates, portrait and landscape OK')
}finally{await browser.close()}

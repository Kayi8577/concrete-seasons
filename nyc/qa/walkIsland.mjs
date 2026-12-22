// Use a throwaway development build to exercise every reachable destination.
import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {dispatch} from '../src/errands.js'
import {avenues,visibleAt} from '../src/routines.js'
import {doors,roomProps} from '../src/rooms.js'
const browser=await chromium.launch({args:['--enable-unsafe-swiftshader','--use-angle=metal']})
try{
 const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto(pathToFileURL(resolve('qa/output/dev.html')).href)
 await p.waitForFunction(()=>!!window.Q)
 const extra=Object.keys(avenues.island.sites).map(key=>'ri'+key)
 const rooms=[...Object.keys(doors),...extra]
 const times=[620,1230]
 const checks=await p.evaluate(({rooms,times})=>{
  const {engine:e,state,refresh}=Q
  const results=[]
  for(const season of [0,1,2,3]){
   state().ny.scenery=season
   state().time=times[0]
   refresh(false)
   const check=()=>{
    for(const time of times){
     e.reschedule(time)
     for(const a of e.targets){
      const found=e.jump(a.id)
      const d=found?Math.hypot(e.pos.x-a.x,e.pos.z-a.z):Infinity
      results.push({season,time,place:e.room||'island',id:a.id,d})
     }
    }
   }
   check()
   for(const id of rooms){
    e.enter(id);check();e.leave()
   }
  }
  e.jump('freedoms');refresh(false)
  return results
 },{rooms,times})
 for(const c of checks)assert(c.d<=2.5,JSON.stringify(c))
 for(const season of [0,1,2,3])for(const time of times){
  const now=checks.filter(c=>c.season===season&&c.time===time)
  const ids=place=>now.filter(c=>c.place===place).map(c=>c.id).sort()
  const street=['freedoms','ruins','campus','cherry','tram','ferry','islandMap','redbus',
   'gardenRI','lighthouse','cat',...rooms,...visibleAt('island','',time).map(a=>a.id)]
  assert.deepEqual(ids('island'),street.sort())
  for(const id of rooms){
   const room=doors[id]||id
   const here=visibleAt('island',room,time).map(a=>a.id)
   const props=roomProps[room]||[id+'a',id+'b']
   assert.deepEqual(ids(room),[...props,'exit',...here].sort(),room+' at '+time)
  }
  for(const id of Object.keys(avenues.island.people))assert.equal(now.filter(a=>a.id===id).length,1,id)
 }
 console.log(checks.length+' island encounters in all seasons at work and home hours')
 await p.locator('#goal').tap()
 await p.locator('#card [data-do="ny:spot:lighthouse"]').tap()
 await p.locator('#card [data-do="ny:do:lighthouse"]').waitFor({timeout:40000})
 assert(await p.evaluate(()=>Q.engine.pos.x>26))
 await p.locator('#card .exit').tap()
 console.log('South lawn to lighthouse on foot OK')
 // From the street, follow a profile into an occupied original room.
 await p.locator('#people').tap()
 await p.locator('#card [data-do="ny:profile:mina"]').tap()
 assert.equal(await p.locator('.dayPlan .now').count(),1)
 await p.locator('#card [data-do="ny:find:mina"]').tap()
 await p.locator('#card [data-do="ny:talk:mina"]').waitFor()
 assert.equal(await p.evaluate(()=>Q.engine.room),'books')
 await p.locator('#card .exit').tap()
 await p.locator('#neighbors').tap()
 assert.equal(await p.evaluate(()=>Q.engine.room),'')
 console.log('Scheduled resident found at library')
 for(const [district,[title,a,b]] of Object.entries(dispatch)){
  await p.evaluate(({district,a,b})=>{
   const c=Q.state().ny
   c.here=district
   if(!c.visited.includes(district))c.visited.push(district)
   for(const id of [a,b])if(!c.done.includes(id))c.done.push(id)
   Q.refresh()
  },{district,a,b})
  const cash=await p.evaluate(()=>Q.state().ny.cash)
  await p.locator('#neighbors').tap()
  assert.equal(await p.locator('#heading').innerText(),title)
  await p.locator('#card [data-do="ny:claim"]').tap()
  assert.equal(await p.evaluate(()=>Q.state().ny.cash),cash+10)
  assert.equal(await p.locator('#card [data-do="ny:claim"]').count(),0)
  await p.locator('#card [data-do="ny:allStories"]').tap()
  await p.locator('#card .exit').tap()
 }
 assert.deepEqual(errors,[])
 console.log('All seven neighborhood stories OK')
}finally{await browser.close()}

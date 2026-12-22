// Use a throwaway development build to exercise every reachable destination.
import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {dispatch} from '../src/errands.js'
const browser=await chromium.launch({args:['--enable-unsafe-swiftshader','--use-angle=metal']})
try{
 const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto(pathToFileURL(resolve('qa/output/dev.html')).href)
 await p.waitForFunction(()=>!!window.Q)
 const checks=await p.evaluate(()=>{
  const {engine:e,state,refresh}=Q
  const results=[]
  for(const season of [0,1,2,3]){
   state().ny.scenery=season
   refresh(false)
   const check=()=>{
    for(const a of e.targets){
     e.jump(a.id)
     const d=Math.hypot(e.pos.x-a.x,e.pos.z-a.z)
     results.push({season,place:e.room||'island',id:a.id,d})
    }
   }
   check()
   for(const id of ['apartment','grocer','diner','library']){
    e.enter(id);check();e.leave()
   }
  }
  e.jump('freedoms');refresh(false)
  return results
 })
 assert.equal(checks.length,4*(18+16))
 for(const c of checks)assert(c.d<=2.5,JSON.stringify(c))
 console.log(checks.length+' destinations reached in all seasons')
 await p.locator('#goal').tap()
 await p.locator('#card [data-do="ny:spot:lighthouse"]').tap()
 await p.locator('#card [data-do="ny:do:lighthouse"]').waitFor({timeout:40000})
 assert(await p.evaluate(()=>Q.engine.pos.x>26))
 await p.locator('#card .exit').tap()
 console.log('South lawn to lighthouse on foot OK')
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

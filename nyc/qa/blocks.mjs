// Run with a fresh development build (node build.mjs --dev).
import assert from 'node:assert/strict'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {chromium} from 'playwright'
import {blocks,roles,venues,ingredients,collections,order,completeWork} from '../src/neighborhoods.js'
import {valid} from '../src/story.js'

const browser=await chromium.launch({args:['--enable-unsafe-swiftshader','--use-angle=metal']})
const page=await browser.newPage({viewport:{width:1024,height:816},hasTouch:true})
page.setDefaultTimeout(12000)
const errors=[],routes=[]
page.on('pageerror',err=>errors.push(err.message))
const ready=()=>page.waitForFunction(()=>window.Q&&document.getElementById('load').hidden)
const state=()=>page.evaluate(()=>Q.state())
const room=id=>page.waitForFunction(id=>Q.engine.room===id&&document.getElementById('layer').hidden,id)
const item=op=>page.locator('#card [data-do="ny:'+op+'"]')
const tap=op=>item(op).tap()
const close=()=>page.locator('#card .exit').tap()
const list=async op=>{await page.locator('#goal').tap();await tap(op)}
const capture=async id=>{
 await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))))
 await page.screenshot({path:'qa/output/seven-'+id+'.jpg',quality:92})
}
async function visit(id){
 assert(await page.evaluate(id=>{
  const e=Q.engine
  if(!e.jump(id))return false
  e.go(id)
  return true
 },id),id)
 await page.waitForFunction(()=>!Q.engine.moving&&!document.getElementById('layer').hidden)
}
async function save(){
 const s=await state()
 assert(valid(s),'invalid save in '+s.ny.here)
 assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem('concreteSeasons.rooftopRadio.v1'))),s)
 return s
}

try{
 await page.goto(pathToFileURL(resolve('qa/output/dev.html')).href)
 await ready()
 // Sweep actual routes against the baked collision rectangles and local actors.
 for(const [district,b] of Object.entries(blocks)){
  const ids=[...Object.keys(roles),'view','work',...Object.values(roles)].map(k=>b.code+k)
  const result=await page.evaluate(d=>{
   const {engine:e,state,refresh}=Q,c=state().ny
   c.here=d
   if(!c.visited.includes(d))c.visited.push(d)
   const results=[]
   for(const season of [0,1,2,3]){
    c.scenery=season
    e.reset();refresh(false)
    for(const a of e.targets){
     const found=e.jump(a.id)
     results.push({district:d,id:a.id,season,dist:found?Math.hypot(e.pos.x-a.x,e.pos.z-a.z):Infinity})
    }
   }
   return results
  },district)
  for(const season of [0,1,2,3])for(const id of ids)assert(result.some(r=>r.id===id&&r.season===season),id)
  routes.push(...result)
 }
 console.log(routes.length+' outdoor encounters across all seasons')
 const misses=routes.filter(r=>r.dist>2.5)
 if(misses.length)console.error('Distant routes',misses)
 for(const [district,b] of Object.entries(blocks)){
  await page.evaluate(d=>{
   const s=Q.state();s.ny.here=d;s.ny.scenery=0;s.time=600
   Q.engine.reset();Q.refresh()
  },district)
  const work=b.code+'work',view=b.code+'view'
  const beforeView=(await state()).ny.cash
  await visit(view);assert((await state()).ny.done.includes(view));await close()
  const start=(await state()).ny.cash
  assert.equal(start,beforeView+3)
  // Retry an incorrect first step. Practice must never pay twice.
  for(const replay of [false,true]){
   if(!replay&&district==='manhattan')await list('spot:'+work)
   else await visit(work)
   const key=i=>'step:'+work+':'+i
   await tap(key((b.game.order[0]+1)%b.game.keys.length))
   assert.match(await page.locator('#card').innerText(),/順序不對/)
   assert.equal((await state()).ny.cash,start+(replay?12:0))
   for(const i of b.game.order)await tap(key(i))
   assert((await page.locator('#card').innerText()).includes(b.game.win[0]))
   const {ny}=await save()
   assert(ny.done.includes(work))
   assert.equal(ny.cash,start+12)
   assert.equal(completeWork(ny,work,b.game.order),false)
   await close()
  }
  for(const type of Object.keys(roles)){
   const id=b.code+type,{person,info}=venues[id]
   const walk=id==='mhhome'
   await list((walk?'spot:':'direct:')+id)
   if(walk)assert(await page.evaluate(()=>Q.engine.moving))
   await room(id)
   assert((await state()).ny.done.includes(id))
   await capture(id)
   const inside=await page.evaluate(()=>{
    const e=Q.engine
    return e.targets.map(a=>{
     e.jump(a.id)
     return {room:e.room,id:a.id,dist:Math.hypot(e.pos.x-a.x,e.pos.z-a.z)}
    })
   })
   routes.push(...inside)
   assert.deepEqual(inside.map(a=>a.id).sort(),[id+'a',id+'b',person,'exit'].sort())
   if(walk)await list('spot:'+person)
   else await visit(person)
   assert.equal(await page.locator('#heading').innerText(),info.person[0])
   await tap('befriend:'+person)
   assert.equal((await state()).ny.friends[person],1)
   await visit(id+'a')
   assert((await state()).ny.done.includes(id+'a'))
   assert((await page.locator('#card').innerText()).includes(info.story[0]))
   await close()
   const before=await state()
   await visit(id+'b')
   if(type==='home'){
    assert((await page.locator('#card').innerText()).includes(b.home.item[0]))
    await close()
   }else{
    const broke=structuredClone(before)
    broke.ny.cash=info.price-1
    assert.equal(order(broke,id),false)
    await tap('order:'+id)
    const after=await save()
    assert.equal(after.ny.cash,before.ny.cash-info.price)
    assert.equal(after.ny.friends[person],2)
    if(type==='food'){
     const crop=ingredients[district]
     assert.equal(after.bag[crop],before.bag[crop]+1)
    }else{
     assert.equal(order(after,id),false)
     await visit(id+'b')
     assert.equal(await item('order:'+id).count(),0)
     assert(await item('passport').isVisible())
     await close()
    }
   }
   assert((await state()).ny.done.includes(id+'b'))
   await page.locator('#neighbors').tap()
   await room('')
   assert(await page.evaluate(id=>{
    const e=Q.engine,a=e.byId[id]
    return Math.hypot(e.pos.x-a.x,e.pos.z-a.z)<=2.5
   },id))
  }
  console.log(district+' OK: view, challenge, replay, 3 interiors, 3 friends and 2 purchases')
 }
 const last=await save()
 assert.equal(collections(last.ny).length,14)
 assert.equal(Object.keys(last.ny.friends).length,21)
 await page.reload();await ready()
 assert.deepEqual(await state(),last)
 const code=blocks[last.ny.here].code
 await list('direct:'+code+'shop');await room(code+'shop')
 await visit(code+'shopb')
 assert.equal(await item('order:'+code+'shop').count(),0)
 assert(await item('passport').isVisible())
 assert.deepEqual(routes.filter(r=>r.dist>2.5),[])
 assert.deepEqual(errors,[])
 console.log(routes.length+' destinations reached, 14 collectibles and 21 friendships persisted after reload')
}catch(e){
 console.error(await page.evaluate(()=>[document.body.innerText.slice(-450),window.Q?.engine.room,window.Q?.state().ny?.here]))
 await capture('failure')
 throw e
}finally{await browser.close()}

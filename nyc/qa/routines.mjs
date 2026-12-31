import {voices} from '../src/chapters.js'
// Run from nyc after node build.mjs --dev. Only the temporary Chromium
// context's storage is touched. No screenshots or generated files required.
import assert from 'node:assert/strict'
import {chromium} from 'playwright'
import {avenues,people,statusAt,visibleAt,timeLabel} from '../src/routines.js'
import {doors} from '../src/rooms.js'
import {ingredients,purchases} from '../src/neighborhoods.js'
import {labels} from '../src/atlas.js'
import {valid} from '../src/story.js'
import {free} from '../src/path.js'

const browser=await chromium.launch({args:['--enable-unsafe-swiftshader','--use-angle=metal']})
const page=await browser.newPage({viewport:{width:1030,height:784},hasTouch:true})
page.setDefaultTimeout(12000)
const errors=[]
page.on('pageerror',e=>errors.push(e.stack||String(e)))
page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
const ready=()=>page.waitForFunction(()=>window.Q&&document.querySelector('#load').hidden)
const tap=op=>page.locator('#card [data-do="ny:'+op+'"]').tap()
const command=op=>page.evaluate(op=>Q.command(op),op)
const state=()=>page.evaluate(()=>Q.state())
const saved=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('concreteSeasons.rooftopRadio.v1')))
const inRoom=async id=>assert.equal(await page.evaluate(()=>Q.engine.room),id)
const title=()=>page.locator('#heading').innerText()
const card=()=>page.locator('#card').innerText()
const modal=()=>page.waitForFunction(()=>!Q.engine.moving&&!document.querySelector('#layer').hidden)
let checked=0,walks=0,inspections=0,bought=0

async function setDistrict(district){
 await page.evaluate(d=>{
  const s=Q.state()
  s.ny.here=d
  if(!s.ny.visited.includes(d))s.ny.visited.push(d)
  s.time=480
  Q.engine.reset()
  Q.refresh(false)
 },district)
}

async function schedules(district,{code,people:locals,sites}){
 const ids=Object.keys(locals)
 assert.equal(ids.length,7)
 assert.equal(Object.keys(sites).length,6)
 const locations=new Set(),times=new Set()
 for(let t=480;t<=1260;t+=60)times.add(t)
 for(const [id,person] of Object.entries(locals)){
  let minute=480,previous=person.home
  for(const leg of person.route){
   assert.equal(leg.start,minute,id+' gap')
   assert(leg.end>leg.start)
   assert.equal(leg.from,previous,id+' discontinuity')
   assert(labels[leg.to],id+' '+leg.to)
   const current=statusAt(id,minute)
   assert.equal(current.to,leg.to)
   if(!current.outside)locations.add(leg.to)
   times.add(minute)
   times.add(leg.end-1)
   if(leg.activity==='walk')times.add(Math.floor((leg.start+leg.end)/2))
   minute=leg.end
   previous=leg.to
  }
  assert.equal(minute,1261)
  assert.equal(previous,person.home)
 }
 const moments=[...times].sort((a,b)=>a-b)
 const entries=['',...locations]
 // Check each scene once against the entire timetable. This includes all
 // changeovers, each hour, and both endpoints and midpoints of every walk.
 const occupancy=Object.fromEntries(moments.map(t=>[t,[]]))
 const start=new Map()
 for(const entry of entries){
  const room=doors[entry]||entry
  const {samples,blocks,bounds}=await page.evaluate(({entry,moments,all})=>{
   const e=Q.engine,s=Q.state()
   if(e.room)e.leave()
   if(entry)e.enter(entry)
   const samples=moments.map(time=>{
    s.time=time
    if(time%60===0)Q.refresh(false)
    else e.reschedule(time)
    const visible=Object.keys(e.v.npcs).filter(id=>all.includes(id)&&e.v.npcs[id].root.visible)
    const actors=e.targets.filter(a=>all.includes(a.id)).map(a=>{
     const {id,start,activity,x,z}=a,model=e.v.npcs[id]
     if(e.byId[id]!==a||!model?.root.visible||!model.shade.visible||model.walking!==a.moving||
        model.root.position.x!==x||model.root.position.z!==z)throw Error(id+' stale model at '+time)
     return {id,start,activity,x,z}
    })
    return {time,actors,visible}
   })
   return {samples,blocks:e.blocks.slice(),bounds:e.blocks.bounds}
  },{entry,moments,all:Object.keys(people)})
  await inRoom(room)
  for(const {time,actors,visible} of samples){
   const expected=visibleAt(district,room,time)
   const context=district+'/'+(room||'street')+' '+timeLabel(time)
   assert.deepEqual(visible.sort(),expected.map(a=>a.id).sort(),context+' models')
   assert.deepEqual(actors.map(a=>a.id).sort(),visible,context+' targets')
   occupancy[time].push(...visible)
   for(const a of actors){
    const status=statusAt(a.id,time)
    assert.equal(a.start,status.start,context)
    assert.equal(a.activity,status.activity,context)
    assert(free(a,blocks,bounds),context+' blocked '+JSON.stringify(a))
    if(a.activity==='walk'){
     assert.equal(room,'')
     if(time===status.start)start.set(a.id,a)
     if(time===status.end-1){
      const from=start.get(a.id)
      assert(Math.hypot(a.x-from.x,a.z-from.z)>.05,context+' did not walk '+a.id)
      walks++
     }
    }
   }
   checked++
  }
 }
 for(const [time,idsHere] of Object.entries(occupancy)){
  assert.deepEqual(idsHere.sort(),ids.slice().sort(),district+' duplicate/missing resident at '+time)
 }
 await page.evaluate(()=>{
  if(Q.engine.room)Q.engine.leave()
  Q.state().time=600
  Q.refresh(false)
 })
 // All six doors must also be reachable via the actual collision geometry.
 const found=await page.evaluate(list=>{
  const e=Q.engine
  return list.map(id=>{
   const spot=e.byId[id]
   return spot&&e.jump(id)&&Math.hypot(e.pos.x-spot.x,e.pos.z-spot.z)<1.5
  })
 },Object.keys(sites).map(k=>code+k))
 assert.deepEqual(found,Array(6).fill(true))
}

async function findVendor(district,{code,people:locals}){
 const id=code+'vendor',person=locals[id]
 await page.locator('#people').tap()
 const profiles=await page.locator('#card [data-do^="ny:profile:"]').evaluateAll(els=>els.map(a=>a.dataset.do.split(':')[2]))
 assert.deepEqual(profiles.sort(),Object.keys(locals).sort())
 await tap('profile:'+id)
 assert((await title()).includes(person.name[0]))
 assert.equal(await page.locator('#card .dayPlan li').count(),person.route.length)
 const leg=statusAt(id,(await state()).time)
 assert.equal(leg.activity,'work')
 assert((await page.locator('#card .dayPlan .now').innerText()).includes(labels[leg.to]))
 await tap('find:'+id)
 await modal()
 await inRoom(person.job)
 assert.equal(await title(),person.name[0])
 assert((await card()).includes(voices[id].work[1]))
 const portrait=page.locator('#card.conversation header .portrait')
 assert.equal(await portrait.getAttribute('data-person'),id)
 assert.equal(await portrait.getAttribute('data-mood'),voices[id].work[0])
 const hello=await portrait.getAttribute('src')
 await tap('befriend:'+id)
 assert.equal((await state()).ny.friends[id],1)
 await command('ny:profile:'+id)
 assert.equal(await portrait.getAttribute('data-mood'),voices[id].replyMood)
 if(voices[id].replyMood!==voices[id].work[0])assert.notEqual(await portrait.getAttribute('src'),hello)
 await command('close')
 // Finding a commuter from indoors must also put the player outside.
 const walk=person.route.find(a=>a.activity==='walk')
 await command('ny:time:'+Math.floor((walk.start+walk.end)/2))
 await command('ny:people')
 await command('ny:profile:'+id)
 await command('ny:find:'+id)
 await modal()
 await inRoom('')
 assert.equal(await title(),person.name[0])
 assert((await card()).includes(voices[id].away[1]),district+' commute dialogue')
 await command('close')
}

async function inspect(id){
 assert(await page.evaluate(id=>{
  const e=Q.engine,a=e.byId[id]
  if(!a||!e.jump(id)||Math.hypot(a.x-e.pos.x,a.z-e.pos.z)>2.5)return false
  e.go(id)
  return true
 },id),'unreachable '+id)
 await modal()
 inspections++
}

async function roomActions(district,id,info){
 await command('ny:time:600')
 await command('ny:direct:'+id)
 await inRoom(id)
 const s=await state()
 assert(s.ny.done.includes(id),id)
 const available=await page.evaluate(()=>Q.engine.targets.filter(a=>a.type!=='npc').map(a=>a.id))
 assert.deepEqual(available.sort(),[id+'a',id+'b','exit'].sort())
 await inspect(id+'a')
 assert.equal(await title(),info.a[0])
 assert((await card()).includes(info.story[0]))
 assert((await state()).ny.done.includes(id+'a'))
 await command('close')
 await inspect(id+'b')
 if(info.type==='home'){
  assert.equal(await title(),info.b[0])
  assert((await card()).includes(info.detail[0]))
  await command('close')
 }else{
  const before=await state(),staff=info.staff
  assert.equal(await title(),info.item[0])
  assert((await card()).includes(people[staff].name[0]))
  assert.equal(await page.locator('#card [data-do="ny:order:'+id+'"]').count(),1)
  await command('ny:order:'+id)
  const after=await state()
  assert.equal(after.ny.cash,before.ny.cash-info.price)
  assert.equal(after.ny.friends[staff],(before.ny.friends[staff]||0)+1)
  const bag={...before.bag}
  if(info.type==='food')bag[ingredients[district]]++
  assert.deepEqual(after.bag,bag)
  if(info.type==='shop'){
   await command('ny:order:'+id)
   assert.deepEqual((await state()).ny,after.ny,'repeat purchase '+id)
  }
  bought++
 }
 const last=await saved()
 assert(valid(last),'save after '+id)
 assert(last.ny.done.includes(id+'b'))
 assert.deepEqual(last.ny,(await state()).ny)
 await command('ny:leave')
 await inRoom('')
}

try{
 await page.goto(new URL('./output/dev.html',import.meta.url).href)
 await ready()
 await page.evaluate(()=>{Q.state().ny.cash=500})
 for(const [district,d] of Object.entries(avenues)){
  await setDistrict(district)
  await schedules(district,d)
  await findVendor(district,d)
  for(const [key,info] of Object.entries(d.sites))await roomActions(district,d.code+key,info)
  console.log(district,'OK: 7 schedules, 6 interiors, 12 inspections, 4 purchases, indoor/outdoor lookup')
 }
 assert.equal(inspections,96)
 assert.equal(bought,32)
 const last=await saved()
 assert.equal(purchases(last.ny).length,16)
 await page.reload()
 await ready()
 const restored=await state()
 assert.deepEqual(restored.ny,last.ny)
 assert.deepEqual(restored.bag,last.bag)
 await command('ny:passport')
 await tap('purchases')
 assert.equal(await title(),'購物手帳')
 assert.equal(await page.locator('#card .contact').count(),16)
 assert.equal((await card()).match(/✓/g).length,16)
 await tap('direct:sistore')
 await inRoom('sistore')
 assert.deepEqual(errors,[])
 console.log(checked+' scene/time checks, '+walks+' walks, '+bought+' orders, reload OK')
}catch(error){
 console.error(errors.slice(0,6),await page.evaluate(()=>[Q.state().ny.here,Q.engine.room,Q.state().time,document.body.innerText.slice(-330)]).catch(()=>null))
 throw error
}finally{await browser.close()}

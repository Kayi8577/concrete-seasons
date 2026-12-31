// Against node build.mjs --dev, using an isolated browser profile.
import assert from 'node:assert/strict'
import {webkit,chromium} from 'playwright'
import {guests,visibleAt,statusAt,routeFor} from '../src/routines.js'
import {valid} from '../src/story.js'
import {doors} from '../src/rooms.js'
import {free} from '../src/path.js'
import {visits} from '../src/visits.js'

const browser=process.argv.includes('chromium')?await chromium.launch({args:['--enable-unsafe-swiftshader','--use-angle=metal']}):await webkit.launch()
let checks=0,walks=0
try{
 const page=await browser.newPage({hasTouch:true,viewport:{width:844,height:390},offline:true})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 const ready=()=>page.waitForFunction(()=>window.Q&&document.querySelector('#load').hidden)
 await page.goto(new URL('./output/dev.html',import.meta.url).href)
 await ready()
 for(const p of Object.values(guests)){
  const {district,host,id,home}=p
  const stay=visits[host].choices.findIndex(c=>c.stay)
  for(const settled of [false,true]){
   const record=settled?{nights:0,choice:stay}:{nights:0}
   const ny={here:district,visits:{[host]:record}}
   const route=routeFor(id,ny)
   const times=[...new Set(route.flatMap(r=>[r.start,Math.floor((r.start+r.end)/2),r.end-1]))].sort((a,b)=>a-b)
   const rooms=['',...new Set(route.filter(r=>!statusAt(id,r.start,ny).outside).map(r=>r.to))]
   await page.evaluate(({id,host,district,record})=>{
    Q.command('close')
    const s=Q.state()
    s.ny.here=district
    s.ny.visits??={}
    s.ny.visits[host]=record
    if(!s.ny.visited.includes(district))s.ny.visited.push(district)
    s.time=480;Q.engine.reset();Q.refresh()
   },{id,host,district,record})
   const occupancy=new Map(times.map(t=>[t,0]))
   for(const entry of rooms){
    const room=doors[entry]||entry
    const {samples,bounds,blocks}=await page.evaluate(({entry,times,id,host,room})=>{
     const e=Q.engine,s=Q.state()
     if(e.room)e.leave()
     if(entry)e.enter(entry)
     if((e.room||'')!==room)throw Error('Cannot enter '+room)
     const samples=times.map(time=>{
      s.time=time;e.reschedule(time)
      const model=e.v.npcs[id],targets=e.targets.filter(t=>t.id===id)
      const a=e.byId[id]
      if(targets.length!==Number(!!a)||!!a!==!!model?.root.visible||!!a!==!!model?.shade.visible)throw Error('stale model '+id)
      if(!a)return null
      if(a.moving!==model.walking||a.x!==model.root.position.x||a.z!==model.root.position.z)throw Error('mismatched model '+id)
      if(a.family!=null&&e.byId[host]?.family!==0)throw Error('missing relative '+id)
      const nearest=Math.min(100,...e.targets.filter(b=>b.activity&&b!==a).map(b=>Math.hypot(a.x-b.x,a.z-b.z)))
      return {x:a.x,z:a.z,moving:a.moving,activity:a.activity,family:a.family,nearest}
     })
     return {samples,blocks:e.blocks.slice(),bounds:e.blocks.bounds}
    },{entry,times,id,host,room})
    for(const [i,a] of samples.entries()){
     const time=times[i],leg=statusAt(id,time,ny),label=id+' '+entry+' '+time
     assert.equal(!!a,visibleAt(district,room,time,ny).some(w=>w.id===id),label)
     checks++
     if(!a)continue
     occupancy.set(time,occupancy.get(time)+1)
     assert.equal(a.activity,leg.activity,label)
     assert(free(a,blocks,bounds),label+' inside obstacle')
     if(room)assert(a.nearest>1.05,label+' overlapping residents '+a.nearest)
     if(leg.activity==='eat'||time===480||time===1260)assert.equal(a.family,1,label)
     if(a.moving&&leg.start===time){
      const end=samples[times.indexOf(leg.end-1)]
      assert(Math.hypot(a.x-end.x,a.z-end.z)>.2,label+' static walk')
      walks++
     }
    }
   }
   for(const [t,n] of occupancy)assert.equal(n,1,id+' at '+t)
   if(process.argv.includes('--routes'))continue
   const saved=await page.evaluate(async ({id,host,home,voice,settled,stay,route})=>{
    const e=Q.engine,s=Q.state(),card=document.getElementById('card')
    const btn=op=>card.querySelector('[data-do="ny:'+op+'"]')
    const check=(ok,msg)=>{if(!ok)throw Error(id+' '+msg+' '+card.innerText)}
    function click(op){
     const el=btn(op);check(el&&!el.disabled,op);el.click()
    }
    function enter(place,time){
     Q.command('close')
     if(e.room)e.leave()
     s.time=time;Q.refresh()
     if(place)e.enter(place)
     Q.refresh()
    }
    async function lines(expected){
     for(const [i,[speaker,mood,text]] of expected.entries()){
      if(i)click('nextLine')
      const img=card.querySelector('header .portrait')
      check(img.dataset.person===speaker&&img.dataset.mood===mood&&card.querySelector('p').textContent===text,'incorrect line')
      await img.decode()
     }
     click('endScene')
    }
    enter(home,1230)
    Q.command('ny:people');click('profile:'+id)
    for(const leg of ['walk','shop','eat'])check(!!btn('outing:'+id+':'+leg),'no shortcut')
    Q.command('close');Q.interact(id)
    check(!!btn('moments')===settled&&!!btn('befriend:'+id)===settled,'residency gate')
    click('family:'+id)
    await lines(voice.familyHome.map(([who,...rest])=>[who==='host'?host:id,...rest]))
    for(const [i,t] of voice.freeTopics.entries()){
     click('freeTopics');click('freeTopic:'+i);await lines(t.lines.map(l=>[id,...l]))
    }
    check(s.ny.personal?.[id]===undefined,'unearned progress')
    if(settled){
     click('moments')
     for(const [i,t] of voice.moments.entries()){
      click('moment:'+i);await lines(t.lines.map(l=>[id,...l]))
     }
     click('backToTalk');click('befriend:'+id)
     check(s.ny.friends[id]===1&&s.ny.personal[id]===3,'new resident progress')
    }
    const lunch=route.find(r=>r.activity==='eat')
    enter(lunch.to,lunch.start)
    Q.interact(host);click('family:'+host)
    await lines(voice.family.map(([who,...rest])=>[who==='host'?host:id,...rest]))
    Q.command('close')
    if(!settled){
     s.ny.visits[host]={choice:1-stay,nights:0}
     Q.refresh()
     check(!e.byId[id]&&!e.v.npcs[id]?.root.visible,'stale same minute')
     Q.command('ny:people')
     check(!btn('profile:'+id),'departed profile')
     Q.command('ny:find:'+id)
     check(!e.moving,'departed lookup')
    }
    return JSON.parse(localStorage.getItem('concreteSeasons.rooftopRadio.v1'))
   },{...p,settled,stay,route})
   assert(valid(saved))
  }
  console.log(id,'OK')
 }
 assert.equal(walks,96)
 if(!process.argv.includes('--routes')){
  await page.reload()
  await ready()
  const ny=await page.evaluate(()=>Q.state().ny)
  for(const id in guests){
   assert.equal(ny.friends[id],1)
   assert.equal(ny.personal[id],3)
  }
 }
 assert.deepEqual(errors,[])
 console.log(checks,'scene/time checks,',walks,'walks in 16 schedules')
}finally{await browser.close()}

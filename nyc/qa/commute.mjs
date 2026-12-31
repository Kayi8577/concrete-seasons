import assert from 'node:assert/strict'
import {webkit} from 'playwright'
import {incident,incidentDay,cards,corridor} from '../src/commute.js'
import {statusAt} from '../src/routines.js'
import {trip} from '../src/atlas.js'
import {valid} from '../src/story.js'
const errors=[],browser=await webkit.launch()
try{
 for(const width of [390,844,320]){
  const p=await browser.newPage({offline:true,hasTouch:true,viewport:{width,height:width===844?390:width===320?568:844}})
  const ready=()=>p.waitForFunction(()=>window.Q&&document.querySelector('#load').hidden)
  const shot=async name=>{
   await p.locator('#card img').evaluateAll(a=>Promise.all(a.map(i=>i.decode())))
   await p.waitForTimeout(420)
   await p.screenshot({animations:'disabled',path:'qa/output/Commute-'+name+'-'+width+'.png'})
  }
  p.on('pageerror',e=>errors.push(e.message))
  await p.goto(new URL('./output/dev.html',import.meta.url).href);await ready()
  for(let i=0;i<(width===390?cards.length:2);i++){
   const day=incidentDay(i),c=incident({cityDay:day}),target=corridor[c.district]
   const base=trip(c.district,target,c.mode),job=statusAt(c.actor,c.arrival,{cityDay:day})
   await p.evaluate(({c,target,base,job})=>{
    const {engine}=Q,s=Q.state(),ny=s.ny,card=document.querySelector('#card')
    const check=(ok,why)=>{if(!ok)throw Error(c.key+' '+why+' '+card.innerText.slice(0,100))}
    const btn=k=>card.querySelector('[data-do="ny:'+k+'"]')
    const click=k=>{
     const el=btn(k)
     check(el&&!el.disabled,k);el.click()
     check(card.scrollWidth<=card.clientWidth+1,'overflow '+k)
    }
    const init=t=>{
     Q.command('close')
     ny.here=c.district;ny.cityDay=c.day;s.time=t
     if(!ny.visited.includes(c.district))ny.visited.push(c.district)
     engine.reset();Q.refresh()
    }
    init(c.depart-1)
    Q.command('ny:people');click('commute')
    check(!card.innerText.includes(c.lines[0][2]),'early text')
    init(c.arrival-1)
    check(engine.targets.some(t=>t.id===c.actor&&t.activity==='walk'),'visible late pedestrian')
    Q.command('ny:people');click('commute')
    check(card.innerText.includes(c.lines[1][2])&&!card.innerText.includes(c.lines[2][2]),'waiting')
    click('profile:'+c.actor);check(card.innerText.includes('還在路上'),'profile')
    init(c.arrival)
    if(!job.outside)engine.enter(job.to)
    Q.refresh()
    check(engine.v.npcs[c.actor]?.root.visible,'shift appearance')
    Q.interact(c.actor)
    check(card.innerText.includes(c.lines[2][2]),'spoken follow-up')
    init(c.end-1);Q.command('ny:select:'+target)
    check(!btn('detour:'+target+':'+c.mode),'expired alternate')
    Q.command('ny:detour:'+target+':'+c.mode);check(!Q.town.active,'stale detour')
    init(c.depart);Q.command('ny:select:'+target)
    check(card.querySelectorAll('[data-do="ny:commute"]').length===1,'link count')
    check(btn('detour:'+target+':'+c.mode)?.innerText.includes(c.alt[0]),'missing alternative')
    check(btn('depart:'+target+':'+c.mode).innerText.includes((base.minutes+c.delay)+' 分'),'regular ETA')
   },{c,target,base,job})
   if(i===0)await shot('Map')
   await p.evaluate(({target,c,base})=>{
    const s=Q.state(),ny=s.ny
    const tripNow=detour=>{
     const done=ny.done.join(),start=s.time
     document.querySelector('#card [data-do="ny:'+(detour?'detour':'depart')+':'+target+':'+c.mode+'"]').click()
     if(!Q.town.active)throw Error('not travelling '+c.key)
     Q.command('ny:skip')
     if(s.time!==start+base.minutes+(detour?c.extra:c.delay)||ny.here!==target)throw Error('arrival '+c.key)
     if(detour&&ny.done.join()!==done)throw Error('wrong stamps')
    }
    tripNow(true)
    ny.here=c.district;s.time=c.depart;Q.engine.reset();Q.refresh()
    Q.command('ny:select:'+target)
    tripNow(false)
    ny.here=c.district;s.time=c.arrival-1;Q.engine.reset();Q.refresh()
    Q.command('ny:people');Q.command('ny:commute')
   },{target,c,base})
   if(i===0)await shot('Thread')
  }
  const slot='concreteSeasons.rooftopRadio.v1'
  const save=await p.evaluate(slot=>JSON.parse(localStorage.getItem(slot)),slot)
  assert(valid(save))
  await p.reload();await ready()
  assert.equal(await p.evaluate(()=>Q.state().ny.cityDay),save.ny.cityDay)
  console.log(width+'px late workers, departure and rerouting, text release, reload OK')
  await p.close()
 }
 assert.deepEqual(errors,[])
}finally{await browser.close()}

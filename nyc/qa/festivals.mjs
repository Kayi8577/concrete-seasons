// Run node build.mjs --dev first. Uses an isolated, offline WebKit profile.
import {webkit} from 'playwright'
import assert from 'node:assert/strict'
import {valid} from '../src/story.js'
import {events} from '../src/festivals.js'
import {trip} from '../src/atlas.js'
const browser=await webkit.launch()
const errors=[]
try{
 for(const width of [1024,320]){
  const p=await browser.newPage({offline:true,hasTouch:true,viewport:{width,height:width===320?568:700}})
  p.on('pageerror',e=>errors.push(e.message))
  const ready=()=>p.waitForFunction(()=>window.Q&&document.querySelector('#load').hidden)
  const shot=async name=>{
   await p.waitForTimeout(420)
   await p.screenshot({path:'qa/output/Festival-'+name+'-'+width+'.png',animations:'disabled'})
  }
  await p.goto(new URL('./output/dev.html',import.meta.url).href);await ready()
  let here='island'
  for(const [i,e] of events.entries()){
   const plan=here===e.district?null:trip(here,e.district)
   await p.evaluate(({e,plan,i})=>{
    const card=document.querySelector('#card'),s=Q.state(),ny=s.ny
    const check=(ok,msg)=>{if(!ok)throw Error(e.key+' '+msg+' '+card.innerText.slice(0,170))}
    const click=k=>{
     const b=card.querySelector('[data-do="ny:'+k+'"]')
     check(b&&!b.disabled,k);b.click()
     check(card.scrollWidth<=card.clientWidth+1,k+' overflow')
    }
    Q.command('close');Q.command('ny:people');click('festivals')
    if(i===0){
     click('festWait');click('festivals')
     check((ny.cityDay??1)===1,'cancel wait')
    }
    click('festWait');click('festConfirm')
    check(ny.cityDay===e.day&&s.day===1&&s.time===480,'clock drift')
    if(plan){
     check(!card.querySelector('[data-do="ny:festJoin"]'),'remote join')
     click('select:'+e.district);click('depart:'+e.district+':'+plan.mode);Q.command('ny:skip')
    }
    check(ny.here===e.district,'travel')
    Q.command('close')
    if(['ball','fireworks','lantern','tree','pumpkin'].includes(e.style))Q.command('ny:time:1170')
    check(!document.querySelector('#festBanner').hidden,'no banner')
    const art=Q.engine.v.scene.getObjectByName('NYCFestival')
    check(art?.userData.event===e.key,'missing '+e.style)
   },{e,plan,i})
   here=e.district
   if(width===1024||!i)await shot(e.key)
   await p.locator('#festBanner').tap()
   if(i===0)await shot('Calendar')
   const click=k=>p.locator('#card [data-do="ny:'+k+'"]').first().tap()
   await click('festJoin')
   if(i===0||i===3)await shot(e.key+'Prompt')
   const read=()=>p.locator('#card p').innerText()
   assert.equal(await read(),e.years[0].prompt[0])
   await click('festChoose:'+(i%2))
   assert.equal(await read(),e.years[0].options[i%2].outcome[0])
   await p.evaluate(()=>Q.command('ny:festChoose:0'))
   const current=await p.evaluate(()=>JSON.parse(localStorage.getItem('concreteSeasons.rooftopRadio.v1')))
   assert(valid(current),e.key)
   assert.equal(current.ny.festivalAlbum.length,i+1)
   if(i===0||i===11){
    await click('festBook');if(i===11)await shot('Album')
    await click('festItem:'+e.day)
   }
   await click('festParty')
  }
  await p.reload();await ready()
  assert.equal(await p.evaluate(()=>Q.state().ny.festivalAlbum.length),12)
  await p.evaluate(()=>{
   Q.command('ny:festivals');Q.command('ny:festWait');Q.command('ny:festConfirm')
   if(Q.engine.v.scene.getObjectByName('NYCFestival'))throw Error('left old decorations in another district')
  })
  assert.equal(await p.evaluate(()=>Q.state().ny.cityDay),124)
  console.log(width+'px all 12 dates, travel, street decorations, scenes, album, reload & next year OK')
  await p.close()
 }
 assert.deepEqual(errors,[])
}finally{await browser.close()}

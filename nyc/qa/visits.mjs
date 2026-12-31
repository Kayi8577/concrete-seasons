// Run against a fresh node build.mjs --dev. No real player save is used.
import assert from 'node:assert/strict'
import {webkit} from 'playwright'
import {lives} from '../src/lives.js'
import {visits,visitStatus} from '../src/visits.js'
import {people,statusAt} from '../src/routines.js'
import {valid} from '../src/story.js'
const browser=await webkit.launch()
try{
 const errors=[],portraits=new Set()
 for(const choice of [0,1]){
  const page=await browser.newPage({hasTouch:true,viewport:choice?{width:844,height:390}:{width:320,height:568}})
  page.on('pageerror',e=>errors.push(e.message))
  const ready=()=>page.waitForFunction(()=>window.Q&&document.querySelector('#load').hidden)
  await page.goto(new URL('./output/dev.html',import.meta.url).href)
  await ready()
  for(const [id,v] of Object.entries(visits)){
   const {job,home,district}=people[id]
   const outside=statusAt(id,630).outside
   const result=await page.evaluate(async ({id,v,life,choice,job,home,district,outside})=>{
    const photos={}
    const s=Q.state(),card=document.getElementById('card'),chip=document.getElementById('guestHere')
    const branch=v.choices[choice],advice=1-choice
    const target=1+30*(branch.stay?life.homeSeason:life.awaySeason)
    s.ny.cityDay=target+120*Math.ceil(((s.ny.cityDay||1)-target)/120)
    const saved=()=>JSON.parse(localStorage.getItem('concreteSeasons.rooftopRadio.v1'))
    function check(ok,msg){if(!ok)throw Error(id+' '+msg+' '+card.innerText)}
    function click(action){
     const b=card.querySelector('[data-do="ny:'+action+'"]')
     check(b&&!b.disabled&&b.getBoundingClientRect().height,action);b.click()
    }
    async function read(lines){
     for(const [i,[role,mood,text]] of lines.entries()){
      if(i)click('visitNext')
      const face=card.querySelector('header .portrait')
      check(face.dataset.person===(role==='host'?id:'guest-'+id),'speaker')
      check(face.dataset.mood===mood&&card.querySelector('p').textContent===text,'words')
      await face.decode()
      if(role==='guest')photos[mood]=face.src
      check(card.scrollWidth<=card.clientWidth+1,'overflow')
     }
    }
    Q.command('close')
    s.ny.here=district
    if(!s.ny.visited.includes(district))s.ny.visited.push(district)
    s.time=630;Q.engine.reset()
    if(!outside)Q.engine.enter(job)
    Q.refresh()
    Q.command('ny:people')
    click('visitGuide:'+id)
    click('visitOpen:'+id)
    Q.command('ny:visitSave')
    check(!s.ny.visits?.[id],'intro skipped')
    Q.command('close');Q.interact(id);click('visitOpen:'+id)
    await read(v.intro);click('visitSave')
    check(saved().ny.visits[id].nights===v.delay,'intro did not save')
    click('visitOpen:'+id);await read(v.waiting);click('visitGuide:'+id)
    for(let i=0;i<v.delay;i++)click('visitNight')
    click('visitEvening')
    check(!chip.hidden&&s.time===1230&&Q.engine.room===home,'guest missing from house')
    await read(v.meeting)
    click('visitAnswer:'+choice);Q.command('close')
    check(saved().ny.visits[id].choice===undefined,'interrupted reply saved')
    chip.click();await read(v.meeting)
    click('visitAnswer:'+advice)
    await read(life.replies[advice])
    click('visitSave')
    check(saved().ny.visits[id].choice===undefined&&saved().ny.lives[id].advice===advice,'response not saved')
    click('visitOpen:'+id);await read(life.during);click('visitGuide:'+id)
    for(let i=0;i<v.duration;i++)click('visitNight')
    check(s.day===1&&s.time===480,'rooftop date changed')
    if(branch.stay)click('visitEvening')
    else {Q.command('close');Q.engine.enter(home);Q.refresh();Q.interact(id);click('visitOpen:'+id)}
    check(chip.hidden===!branch.stay,'wrong guest presence')
    await read([life[branch.stay?'favored':'blocked'],...branch.after])
    check(!s.ny.personal&&!s.ny.chapters,'unrelated progress')
    return {snapshot:saved(),photos}
   },{id,v,life:lives[id],choice,job,home,district,outside})
   for(const photo of Object.values(result.photos))portraits.add(photo)
   assert(valid(result.snapshot),id)
   assert.equal(visitStatus(result.snapshot.ny,id).phase,v.choices[choice].stay?'stayed':'left')
  }
  await page.reload();await ready()
  const restored=await page.evaluate(()=>Q.state().ny)
  assert.equal(Object.keys(restored.visits).length,8)
  for(const id in visits)assert.equal(restored.visits[id].choice,choice)
  await page.close()
 }
 assert.equal(portraits.size,24)
 assert.deepEqual(errors,[])
 console.log('8 households, 24 visitor portraits, 16 branches, introductions, return, interrupted choice, guest cards, departure and reload OK')
}finally{await browser.close()}

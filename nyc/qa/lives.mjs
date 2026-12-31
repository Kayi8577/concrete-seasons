// Run node build.mjs --dev first. Uses disposable WebKit storage.
import assert from 'node:assert/strict'
import {webkit} from 'playwright'
import {people} from '../src/routines.js'
import {lives} from '../src/lives.js'
import {visits} from '../src/visits.js'
import {valid} from '../src/story.js'
const errors=[],browser=await webkit.launch()
try{
 for(const rooted of [false,true]){
  const viewport=rooted?{width:844,height:390}:{width:320,height:568}
  const p=await browser.newPage({viewport,offline:true,hasTouch:true})
  p.on('pageerror',e=>errors.push(e.message))
  await p.goto(new URL('./output/dev.html',import.meta.url).href)
  const ready=()=>p.waitForFunction(()=>window.Q&&document.querySelector('#load').hidden)
  await ready()
  for(const [id,d] of Object.entries(lives)){
   const v=visits[id],{district,home}=people[id]
   const save=await p.evaluate(async({id,d,v,home,rooted,district})=>{
    const s=Q.state(),ny=s.ny,card=document.querySelector('#card'),g='guest-'+id
    const guide='visitGuide:'+id,box='mailFrom:'+id,wait='lifeWait:'+id
    const saved=()=>JSON.parse(localStorage.getItem('concreteSeasons.rooftopRadio.v1'))
    const check=(ok,msg)=>{if(!ok)throw Error(id+' '+msg+' '+card.innerText)}
    const btn=x=>card.querySelector('[data-do="ny:'+x+'"]')
    function click(x){
     const b=btn(x)
     check(b&&!b.disabled&&b.getBoundingClientRect().height,x)
     b.click()
     check(card.scrollWidth<=card.clientWidth+1,'overflow '+x)
    }
    async function lines(x,items){
     click(x)
     for(const [k,[speaker,mood,zh]] of items.entries()){
      if(k)click('lifeNext')
      const portrait=card.querySelector('header img')
      check(portrait.dataset.person===(speaker==='guest'?g:id),'speaker')
      check(portrait.dataset.mood===mood&&card.querySelector('p').textContent===zh,'line')
      await portrait.decode()
     }
     click('lifeBack')
    }
    function jump(){
     const before=ny.cityDay
     click(wait);click('lifeBack')
     check(ny.cityDay===before,'cancel wait')
     click(wait);click('lifeConfirm')
     check(ny.cityDay>before&&saved().ny.cityDay===ny.cityDay,'save date')
    }
    function model(here){
     Q.command('close');s.time=1230
     if(Q.engine.room)Q.engine.leave()
     Q.engine.enter(home);Q.refresh()
     check(!!Q.engine.v.npcs[g]?.root.visible===here&&!!Q.engine.byId[g]===here,'model')
     Q.command('ny:people')
     check(!!btn('profile:'+g)===here,'profile')
     click('mail');click(box)
    }
    Q.command('close')
    for(const key of ['lives','visits','outreach','plans','friends','personal','correspondence'])delete ny[key]
    ny.done=ny.done.filter(x=>!x.startsWith('guest-'))
    ny.here=district
    if(!ny.visited.includes(district))ny.visited.push(district)
    ny.cityDay=d.homeSeason*30+1;ny.visits={[id]:{nights:0}}
    s.time=480;Q.engine.reset();Q.refresh()
    Q.command('ny:people');click(guide);click('visitEvening')
    while(btn('visitNext'))click('visitNext')
    const advice=v.choices.findIndex(b=>!b.stay)
    click('visitAnswer:'+advice);click('visitNext');click('visitSave')
    check(saved().ny.visits[id].choice===undefined,'verdict before sleep')
    jump()
    check(ny.visits[id].choice!==advice&&card.innerText.includes(v.choices[advice].answer[0]),'original advice')
    await lines('lifeFirst:'+id,[d.favored])
    jump();await lines('lifeScene:'+id,d.episodes[0].notice)
    click('visitEvening')
    Q.command('close');Q.interact(g)
    if(rooted){
     for(let i=0;i<d.chapters;i++){
      click('moments');click('moment:'+i)
      while(btn('nextLine'))click('nextLine')
      click('endScene');click('backToTalk')
     }
    }
    Q.command('close');Q.command('ny:people');click(guide);jump()
    check(!btn('visitEvening'),'absent household')
    model(false)
    const trip=d.episodes[0]
    await lines('lifeScene:'+id,[trip.away,...(trip.aside||[])])
    click('mailNight')
    await lines('lifeCard:'+id,[trip.postcard])
    check(saved().ny.lives[id].read===ny.cityDay,'postcard')
    check(!btn('reach:invite'),'invited during absence')
    click('reach:letter');click('reachPick:0')
    document.querySelector('#ownNote').value='<em>旅途平安</em>'
    click('reachPreview');click('reachCommit');click(box)
    check(btn('reach:letter').disabled,'double send')
    jump();model(true)
    await lines('lifeScene:'+id,trip.home)
    click('sentList');click('sentRead:trip-letter')
    check(card.querySelector('.ownNote').textContent==='<em>旅途平安</em>'&&!card.querySelector('.ownNote em'),'letter')
    click(box)
    jump()
    const second=d.episodes[1]
    await lines('lifeScene:'+id,second.notice)
    jump();model(rooted)
    await lines('lifeScene:'+id,rooted?second.stay:[second.away])
    if(rooted)check(saved().ny.personal[g]===d.chapters,'missing story progress')
    return saved()
   },{id,d,v,rooted,district,home})
   assert(valid(save),id)
  }
  await p.reload();await ready()
  const final=await p.evaluate(()=>Q.state().ny)
  assert.equal(final.lives.siseller.sent.letter.note,'<em>旅途平安</em>')
  if(rooted)assert.equal(final.personal['guest-siseller'],3)
  console.log(viewport.width,'8 households, both trips, 3D presence, optional move, postcard, correspondence and reload OK')
  await p.close()
 }
 assert.deepEqual(errors,[])
}finally{await browser.close()}

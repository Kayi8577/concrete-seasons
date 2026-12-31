// Isolated development build. Run node build.mjs --dev first.
import assert from 'node:assert/strict'
import {webkit} from 'playwright'
import {districts,calendar,townlife} from '../src/townlife.js'
import {people} from '../src/routines.js'
import {valid} from '../src/story.js'
const browser=await webkit.launch()
const errors=[]
try{
 for(const townSeed of [108,61]){
  const viewport=townSeed===108?{width:320,height:568}:{width:844,height:390}
  const p=await browser.newPage({viewport,offline:true,hasTouch:true})
  const ready=()=>p.waitForFunction(()=>window.Q&&document.querySelector('#load').hidden)
  p.on('pageerror',e=>errors.push(e.message))
  await p.goto(new URL('./output/dev.html',import.meta.url).href);await ready()
  for(const district of districts){
   const events=calendar({townSeed}).byDistrict[district],cast=townlife[district].cast
   const save=await p.evaluate(async({district,events,cast,townSeed,home})=>{
    const s=Q.state(),ny=s.ny,engine=Q.engine,card=document.querySelector('#card'),news='news:'+district
    const [a,b,c,d,e]=cast
    const check=(ok,msg)=>{if(!ok)throw Error(district+' '+msg+' '+card.innerText.slice(0,270))}
    const btn=k=>card.querySelector('[data-do="ny:'+k+'"]')
    const click=k=>{
     const b=btn(k);check(b&&!b.disabled&&b.getBoundingClientRect().height,k)
     b.click()
     check(card.scrollWidth<=card.clientWidth+1,'overflow '+k)
    }
    const saved=()=>JSON.parse(localStorage.getItem('concreteSeasons.rooftopRadio.v1'))
    function open(){
     Q.command('close');Q.command('ny:people');click(news)
    }
    function enter(room,t){
     Q.command('close');s.time=t
     if(engine.room)engine.leave()
     engine.enter(room);Q.refresh()
    }
    function model(id){
     check(engine.byId[id]&&engine.v.npcs[id]?.root.visible&&engine.targets.filter(t=>t.id===id).length===1,'model '+id)
    }
    Q.command('close')
    delete ny.townMemories;ny.townSeed=townSeed;ny.here=district;ny.cityDay=1
    if(!ny.visited.includes(district))ny.visited.push(district)
    engine.reset();Q.refresh()
    open();click('newsWait:next');click('newsBack')
    check(ny.cityDay===1,'cancel skip')
    for(const item of events){
     click('newsWait:next');click('newsConfirm')
     check(ny.cityDay===item.date&&saved().ny.cityDay===item.date,'jump '+item.key)
     check(s.day===1&&s.time===480,'street-only clock')
     click('newsScene:'+item.token)
     check(card.innerText.includes(item.meet?'這段對話要親自到場才能聽見':'當天找到當事人')&&!btn('newsNext'),'unwitnessed dialogue hidden '+item.key)
     check(!ny.townMemories?.includes(district+'/'+item.key),'replay counted as attendance')
     click('newsBack')
     if(item.meet){
      click('newsMeet:'+district)
      check(s.time===1090&&engine.room===item.meet,'meeting place')
      for(const line of item.lines)model(line[0])
      if(item.key==='ab'){
       open();click('newsScene:'+item.token)
       check(!btn('newsNext'),'archive cannot reveal live dialogue')
       check(!ny.townMemories?.length,'archive read at venue')
       Q.command('close')
      }
      Q.interact(item.lines[0][0])
      check(!!btn('newsScene:'+item.token),'missing live scene')
      click('newsScene:'+item.token)
      check(!ny.townMemories?.includes(district+'/'+item.key),'recorded before dialogue ended')
      click('newsNext')
      check(card.innerText.includes('這一天，你們在一起')&&saved().ny.townMemories.includes(district+'/'+item.key),'witness failed '+item.key)
      click('newsBack');check(card.innerText.includes('我也在場'),'missing badge')
      if(item.key==='ab')for(const [who] of item.lines){
       Q.command('ny:people');click('profile:'+who)
       check(card.innerText.includes('共同回憶'),'profile '+who)
      }
      open()
     }
     if(item.home){
      enter(item.home,1230);model(item.actor)
      for(const [id] of item.lines)model(id)
      open()
     }
     if(item.job){
      enter(item.job,630);model(item.actor);Q.interact(item.actor)
      check(card.querySelector('p').innerText===item.lines.find(l=>l[0]===item.actor)[2],'work line')
      open()
     }
     if(item.key==='keepsake'){
      enter(home,1230);model(a);model(b)
      check(engine.v.scene.getObjectByName('FamilyPhotos')?.userData.keepsake===item.item[0],'framed memory')
      Q.command('ny:people');click('profile:'+a)
      check(card.innerText.includes('已婚'),'married profile')
      click('newsPerson:'+a);check(!!btn('newsScene:'+item.token),'household archive')
      open()
     }
     if(item.kind==='sick'){
      enter(events.find(x=>x.kind==='career').job,630)
      check(!engine.byId[e],'still working')
      open()
     }
    }
    check(!btn('newsWait:next'),'unwanted repeat')
    click('newsPage:next');click('newsPage:prev')
    click('news:all');check(card.querySelectorAll('.pressRow').length===6,'citywide archive')
    click(news);click('newsWait:one');click('newsConfirm')
    return saved()
   },{townSeed,district,events,cast,home:people[cast[1]].home})
   assert(valid(save),district)
  }
  await p.reload();await ready()
  const after=await p.evaluate(()=>Q.state().ny)
  assert.equal(after.townSeed,townSeed)
  assert.equal(after.here,'staten')
  assert.equal(after.townMemories.length,calendar(after).byDistrict.staten.filter(e=>e.meet).length)
  console.log(viewport.width+'px all districts: news, voices, moves, job sites, meetings, household photos and reload OK')
  await p.close()
 }
 assert.deepEqual(errors,[])
}finally{await browser.close()}

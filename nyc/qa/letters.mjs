// Build with node build.mjs --dev first. This test uses an isolated browser.
import assert from 'node:assert/strict'
import {webkit} from 'playwright'
import {decisions} from '../src/decisions.js'
import {contacts} from '../src/outreach.js'
import {families} from '../src/letters.js'
import {visits} from '../src/visits.js'
import {people} from '../src/routines.js'
import {valid} from '../src/story.js'
const browser=await webkit.launch()
try{
 const errors=[]
 for(const viewport of [{width:320,height:568},{width:844,height:390}]){
  const page=await browser.newPage({hasTouch:true,viewport,offline:true})
  page.on('pageerror',e=>errors.push(e.message))
  await page.goto(new URL('./output/dev.html',import.meta.url).href)
  await page.waitForFunction(()=>window.Q&&document.querySelector('#load').hidden)
  for(const [id,f] of Object.entries(families)){
   const {district,home}=people[id]
   const choice=visits[id].choices.findIndex(c=>!c.stay)
   const result=await page.evaluate(async({id,f,district,home,choice,favorite,welcome,arc})=>{
    const card=document.getElementById('card'),s=Q.state(),ny=s.ny
    const saved=()=>JSON.parse(localStorage.getItem('concreteSeasons.rooftopRadio.v1'))
    const check=(ok,msg)=>{if(!ok)throw Error(id+' '+msg+' '+card.innerText)}
    function click(action){
     const b=card.querySelector('[data-do="ny:'+action+'"]')
     check(b&&!b.disabled&&b.getBoundingClientRect().height,action)
     b.click()
     check(card.scrollWidth<=card.clientWidth+1,'width after '+action)
    }
    async function line([speaker,mood,text]){
     const img=card.querySelector('header img')
     check(img.dataset.person===(speaker==='guest'?'guest-'+id:id),'portrait')
     check(img.dataset.mood===mood&&card.querySelector('p').textContent===text,'words')
     await img.decode()
    }
    async function read(lines){
     for(const [i,l] of lines.entries()){
      if(i)click('visitNext')
      await line(l)
     }
    }
    Q.command('close')
    const other=district==='island'?'park':'island'
    ny.visited=[...new Set([...ny.visited,other,district])]
    ny.here=other
    delete ny.plans;delete ny.outreach
    ny.cash=36
    delete ny.lives
    ny.cityDay=5
    ny.visits={[id]:{choice,nights:0}}
    ny.correspondence={[id]:{departed:1}}
    s.time=480
    Q.engine.reset();Q.refresh();Q.command('ny:people')
    click('mail');click('mailFrom:'+id)
    check(card.innerText.includes('未接來電'),'missing missed call')
    click('mailItem:l0')
    check(card.innerText.includes(f.letters[0].lines[0][2]),'letter')
    click('mailSave')
    click('mailItem:c0')
    Q.command('ny:mailSave')
    check(!saved().ny.correspondence[id].read.c0,'early save')
    await line(f.calls[0].lines[0])
    click('callNext');click('callAnswer:1')
    Q.command('close')
    check(!saved().ny.correspondence[id].read.c0,'interrupted call')
    Q.command('ny:mailFrom:'+id)
    click('mailItem:c0');click('callNext');click('callAnswer:0')
    await line(f.calls[0].choices[0].response[0])
    click('mailSave')
    check(saved().ny.correspondence[id].read.c0.answer===0,'phone record')
    click('mailItem:c0');click('callNext');click('callNext')
    await line(f.calls[0].choices[0].response[0])
    click('mailSave')
    Q.command('close')
    ny.here=district;Q.engine.reset();Q.refresh()
    Q.command('ny:people');click('visitGuide:'+id);click('visitWait')
    const first=ny.cityDay
    click('visitEvening')
    check(Q.engine.room===home&&!document.getElementById('guestHere').hidden,'3D return')
    await read(first===f.birthdayDay?f.birthday:f.festival)
    const path=['cpchef','bxcook','siseller'].includes(id)?1:0
    click('planStart');await read(arc.intro)
    click('planChoice:'+path);Q.command('close')
    check(!saved().ny.plans,'interrupted arrangement')
    check(!saved().ny.correspondence[id].decision,'interrupted return')
    Q.command('ny:visitOpen:'+id)
    await read(first===f.birthdayDay?f.birthday:f.festival)
    click('planStart');await read(arc.intro)
    click('planChoice:'+path);await read(arc.routes[path].reply);click('planSave')
    check(saved().ny.plans[id].choice===path,'arrangement missing')
    click('visitAnswer:1');await read(f.away)
    click('visitSave')
    check(saved().ny.correspondence[id].decision.stay===false,'away')
    click('visitOpen:'+id);await read(f.away);click('visitGuide:'+id)
    for(let i=0;i<3;i++)click('visitNight')
    check(!card.querySelector('[data-do^="ny:profile:guest-"]'),'did not leave')
    click('mailFrom:'+id)
    click('reach:letter');click('reachPick:0');click('reachPreview');click('reachCommit');click('mailFrom:'+id)
    click('reach:gift');click('reachPick:'+favorite);click('reachCommit');click('mailFrom:'+id)
    click('reach:call');click('reachPick:0');click('reachReply:1');click('reachCommit');click('mailFrom:'+id)
    click('reach:invite')
    const festival=card.querySelector('[data-do^="ny:reachPick:"]').dataset.do.slice(3)
    click(festival);click('reachCommit');click('mailFrom:'+id)
    click('visitGuide:'+id);click(card.querySelector('[data-do="ny:visitInvite"]')?'visitInvite':'visitWait');click('visitEvening')
    if(id==='bkchef'){
     Q.command('close');Q.interact('guest-'+id);click('family:guest-'+id)
     while(card.querySelector('[data-do="ny:nextLine"]'))click('nextLine')
     click('endScene');click('visitOpen:'+id)
    }
    await read([welcome,...f.festival])
    click('visitAnswer:0');await read([arc.routes[path].result,...f.stay]);click('visitSave')
    check(saved().ny.correspondence[id].decision.stay,'stay')
    click('visitOpen:'+id);await read(f.settled);click('visitGuide:'+id)
    click('profile:guest-'+id)
    check(saved().ny.visits[id].choice===choice,'first choice')
    return saved()
   },{id,f,district,home,choice,favorite:contacts[id].favorite,welcome:contacts[id].welcome,arc:decisions[id]})
   assert.ok(valid(result))
  }
  console.log('All eight families, remote mail, missed calls, retries, visits, moving home at width',viewport.width)
  await page.close()
 }
 assert.deepEqual(errors,[])
}finally{await browser.close()}

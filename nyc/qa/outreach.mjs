// Run on the dev build in a new, offline WebKit profile.
import assert from 'node:assert/strict'
import {webkit} from 'playwright'
import {visits} from '../src/visits.js'
import {valid} from '../src/story.js'
import {people} from '../src/routines.js'
import {festivals,families} from '../src/letters.js'
import {contacts} from '../src/outreach.js'

const browser=await webkit.launch()
try{
 const errors=[]
 for(const viewport of [{width:320,height:568},{width:844,height:390}]){
  const page=await browser.newPage({hasTouch:true,viewport,offline:true})
  page.on('pageerror',e=>errors.push(e.message))
  await page.goto(new URL('./output/dev.html',import.meta.url).href)
  await page.waitForFunction(()=>window.Q&&document.querySelector('#load').hidden)
  for(const [id,f] of Object.entries(contacts)){
   const event=festivals.find(e=>!families[id].festivalDays.includes(e.day)).day
   const district=people[id].district,choice=visits[id].choices.findIndex(c=>!c.stay)
   const save=await page.evaluate(async({id,f,district,choice,event,topic})=>{
    const s=Q.state(),ny=s.ny,g='guest-'+id
    const card=document.getElementById('card'),box='mailFrom:'+id
    const saved=()=>JSON.parse(localStorage.getItem('concreteSeasons.rooftopRadio.v1'))
    const record=()=>saved().ny.outreach?.[id]
    const check=(ok,msg)=>{if(!ok)throw Error(id+' '+msg+' '+card.innerText)}
    const button=op=>card.querySelector('[data-do="ny:'+op+'"]')
    function click(op){
     const b=button(op)
     check(b&&!b.disabled&&b.getBoundingClientRect().height,op)
     b.click()
     check(card.scrollWidth<=card.clientWidth+1,'overflow '+op)
    }
    function finish(){
     let count=0
     while(button('nextLine')&&count++<20)click('nextLine')
     click('endScene')
    }
    async function face(line){
     const img=card.querySelector('header img')
     check(img.dataset.person===g&&img.dataset.mood===line[1]&&card.innerText.includes(line[2]),'wrong reaction')
     await img.decode()
    }
    Q.command('close')
    delete ny.outreach;delete ny.correspondence;delete ny.friends
    ny.visited=[...new Set([...ny.visited,district,'island','park'])]
    ny.here=district==='island'?'park':'island'
    delete ny.lives
    ny.cityDay=1;ny.visits={[id]:{choice,nights:0}}
    s.time=480;ny.cash=36
    Q.engine.reset();Q.refresh();Q.command('ny:people');click('mail');click(box)
    click('reach:letter');click('reachPick:'+topic)
    const area=document.getElementById('ownNote'),start='</textarea><b id="markup">平安</b>\n'
    area.value=start+'🌸'.repeat(160)
    area.dispatchEvent(new Event('input'))
    const note=area.value
    check([...note].length===120,'Unicode limit')
    click('reachPreview');check(!document.getElementById('markup'),'text must stay plain')
    click('reachEdit');check(document.getElementById('ownNote').value===note,'editing')
    click('reachPreview');click('reachCommit')
    await face(f.letters[topic].response)
    Q.command('ny:reachCommit')
    check(record().letter.note===note&&record().points===1,'one letter')
    click(box);check(button('reach:letter').disabled,'already sent')
    click('reach:call');click('reachPick:'+topic);await face(f.calls[topic].opening)
    Q.command('ny:reachCommit')
    click('reachReply:'+topic);await face(f.calls[topic].choices[topic].response)
    Q.command('close')
    check(!record().call,'cancel call')
    Q.command('ny:'+box)
    click('reach:call');click('reachPick:'+topic);click('reachReply:'+topic);click('reachCommit')
    check(record().call.choice===topic&&record().points===2,'phone credit')
    click(box);click('reach:gift');click('reachPick:'+f.favorite)
    Q.command('close');check(!record().gift&&ny.cash===36,'cancel gift')
    Q.command('ny:'+box)
    click('reach:invite');click('reachPick:'+event);click('reachCommit')
    await face(f.invite)
    check(record().points===3,'invitation credit')
    click(box);check(button('reach:invite').disabled,'already booked')
    Q.command('close');ny.here=district;Q.engine.reset();Q.refresh()
    Q.command('ny:visitGuide:'+id)
    click(button('visitInvite')?'visitInvite':'visitWait')
    check(ny.cityDay===event,'wrong date')
    click('visitEvening');await face(f.welcome)
    for(let i=0;i<3;i++)click('visitNext')
    click('planStart')
    check(!button('visitSave'),'no early stay')
    Q.command('ny:visitSave')
    check(!saved().ny.correspondence[id].decision,'too early to stay')
    Q.command('close');Q.interact(g)
    click('freeTopics');click('freeTopic:0');finish()
    check(record().points===4,'visit chat credit')
    click('family:'+g);finish()
    check(record().points===4,'repeat chat')
    click('visitOpen:'+id)
    for(let i=0;i<3;i++)click('visitNext')
    check(button('planStart')&&!button('visitAnswer:0'),'four points do not decide the story')
    click('visitAnswer:1');click('visitNext');click('visitSave')
    check(!saved().ny.correspondence[id].decision.stay&&!saved().ny.plans?.[id],'chose goodbye without a plan')
    click(box);check(!button('reach:gift'),'still visiting')
    click('sentList');click('sentRead:letter')
    check(document.querySelector('.ownNote').textContent===note&&!document.getElementById('markup'),'plain archive')
    return saved()
   },{id,f,district,choice,event,topic:viewport.width===320?0:1})
   assert.ok(valid(save))
  }
  console.log(viewport.width,'all 8 invited festivals, 120-character notes, replies, calls, cancellation, affection and choosing to leave OK')
  await page.close()
 }
 assert.deepEqual(errors,[])
}finally{await browser.close()}

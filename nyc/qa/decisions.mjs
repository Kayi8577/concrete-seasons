// Build first with node build.mjs --dev. Isolated browser, no player storage.
import assert from 'node:assert/strict'
import {webkit} from 'playwright'
import {visits} from '../src/visits.js'
import {decisions} from '../src/decisions.js'
import {families} from '../src/letters.js'
import {people} from '../src/routines.js'
import {valid} from '../src/story.js'

const browser=await webkit.launch()
try{
 const errors=[]
 for(const choice of [0,1]){
  const viewport=choice?{width:844,height:390}:{width:320,height:568}
  const p=await browser.newPage({viewport,offline:true,hasTouch:true})
  p.on('pageerror',e=>errors.push(e.message))
  await p.goto(new URL('./output/dev.html',import.meta.url).href)
  await p.waitForFunction(()=>window.Q&&document.querySelector('#load').hidden)
  for(const [id,arc] of Object.entries(decisions)){
   const district=people[id].district,original=visits[id].choices.findIndex(c=>!c.stay)
   const save=await p.evaluate(async({id,district,choice,arc,original,family})=>{
    const s=Q.state(),ny=s.ny,card=document.getElementById('card')
    const guest='guest-'+id,guide='visitGuide:'+id,box='mailFrom:'+id,path=arc.routes[choice]
    const saved=()=>JSON.parse(localStorage.getItem('concreteSeasons.rooftopRadio.v1'))
    const check=(ok,msg)=>{if(!ok)throw Error(id+' '+msg+' '+card.innerText)}
    const btn=op=>card.querySelector('[data-do="ny:'+op+'"]')
    const click=op=>{
     const b=btn(op)
     check(b&&!b.disabled&&b.getBoundingClientRect().height,op)
     b.click()
     check(card.scrollWidth<=card.clientWidth+1,'width '+op)
    }
    async function line([role,mood,text]){
     const img=card.querySelector('header img')
     check(img.dataset.person===(role==='guest'?guest:id),'speaker')
     check(img.dataset.mood===mood&&card.querySelector('p').textContent===text,'wrong line')
     await img.decode()
    }
    async function read(lines){
     for(const [n,l] of lines.entries()){
      if(n)click('visitNext')
      await line(l)
     }
    }
    function finish(){
     for(let i=0;i<9&&btn('visitNext');i++)click('visitNext')
    }
    function replay(final){
     click('recallPlan:'+id)
     const count=arc.intro.length+path.reply.length+(final?1+family.stay.length:0)
     for(let i=1;i<count;i++)click('recallNext')
    }
    Q.command('close')
    delete ny.friends;delete ny.plans
    ny.here=district
    if(!ny.visited.includes(district))ny.visited.push(district)
    delete ny.lives
    ny.cityDay=1;s.time=480
    ny.visits={[id]:{choice:original,nights:0}}
    ny.correspondence={[id]:{departed:1}}
    // Deliberately start with maximum affection but no supporting history.
    ny.outreach={[id]:{points:10}}
    Q.engine.reset();Q.refresh()
    Q.command('ny:'+guide);click('visitWait');click('visitEvening');finish()
    check(!btn('visitAnswer:0'),'skipped the story')
    click('planStart')
    Q.command('ny:planSave')
    await read(arc.intro)
    click('planChoice:'+(1-choice));finish();click('planRethink')
    click('planChoice:'+choice)
    Q.command('ny:planSave')
    check(!saved().ny.plans,'saved before confirmation')
    await read(path.reply);click('planSave')
    await line(path.reason)
    check(!btn('visitSave')&&saved().ny.plans[id].choice===choice,'obligation ignored')
    Q.command('ny:visitSave')
    check(!saved().ny.correspondence[id].decision,'refusal saved as decision')
    click(guide);check(card.innerText.includes(path.hint[0]),'missing hint')
    replay(false);click(guide)
    const first=ny.cityDay
    if(path.need==='family'||path.need==='chat'){
     Q.command('close')
     if(path.need==='family'){
      Q.interact(id);click('befriend:'+id)
     }else{
      Q.interact(guest);click('freeTopics');click('freeTopic:0')
      while(btn('nextLine'))click('nextLine')
      click('endScene')
     }
     Q.command('close');Q.command('ny:visitOpen:'+id)
    }else{
     click('visitLeave');click(guide)
     check(ny.cityDay===first,'sendoff cancellation')
     click('visitLeave');click('visitLeaveConfirm:'+(first+3))
     check(ny.cityDay===first+3,'sendoff date')
     click(box)
     if(path.need==='letter'){
      click('reach:letter');click('reachPick:1');click('reachPreview');click('reachCommit');click(box)
     }else if(path.need==='call'){
      click('reach:call');click('reachPick:1');click('reachReply:0');click('reachCommit');click(box)
     }
     if(path.seasons.length||path.need==='invite'){
      click('reach:invite')
      const target=path.seasons.length?'reachPick:75':card.querySelector('[data-do^="ny:reachPick:"]').dataset.do.slice(3)
      click(target);click('reachCommit');click(box)
     }
     click(guide);click(btn('visitInvite')?'visitInvite':'visitWait')
     if(path.seasons.length)check(ny.cityDay===75,'season')
     click('visitEvening')
    }
    finish();click('visitAnswer:0')
    await read([path.result,...family.stay])
    check(!saved().ny.correspondence[id].decision,'move before confirming')
    click('visitSave');click(box)
    check(saved().ny.correspondence[id].decision.stay,'no stay')
    check(card.innerText.includes(path.result[2]),'missing settled story')
    const prior=JSON.stringify(saved().ny)
    replay(true);click(box)
    check(JSON.stringify(saved().ny)===prior,'memory changed progress')
    return saved()
   },{id,district,choice,arc,original,family:families[id]})
   assert.ok(valid(save),id)
  }
  console.log(viewport.width,'all eight family plans, barriers at ten hearts, follow-up, consent and memory OK')
  await p.close()
 }
 assert.deepEqual(errors,[])
}finally{await browser.close()}

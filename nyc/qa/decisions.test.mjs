import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {people,visitPhase} from '../src/routines.js'
import {newCity,checkCity} from '../src/atlas.js'
import {befriend} from '../src/neighborhoods.js'
import {decisions,progress,affection} from '../src/decisions.js'
import {cityDay,returnPlan,festivalOptions} from '../src/letters.js'
import {cityNight,recordReturn,recordPlan,visits} from '../src/visits.js'
import {send,rememberChat,contacts} from '../src/outreach.js'

const ids=Object.keys(visits)
function setup(id){
 const ny=newCity(people[id].district)
 ny.visits={[id]:{choice:visits[id].choices.findIndex(c=>!c.stay),nights:0}}
 return {ny,time:1230}
}
function valid(ny){assert.ok(checkCity(JSON.parse(JSON.stringify(ny))))}
function book(s,id,choice){
 const day=cityDay(s.ny),start=returnPlan(s.ny,id).event.start
 return recordPlan(s,id,people[id].home,start,day,choice)
}
const ask=(s,id)=>recordReturn(s,id,people[id].home,returnPlan(s.ny,id).event.start,true)
function contact(ny,id,kind){
 const day=cityDay(ny)
 const items={letter:{day,index:0,note:'記得我們的約定。'},call:{day,index:1,choice:0},
  gift:{day,index:contacts[id].favorite},invite:{day,event:festivalOptions(1,day)[0].start}}
 assert.ok(send(ny,id,kind,items[kind]),id+' '+kind)
}

test('Eight personal decisions and sixteen bilingual outcomes use the correct actors',()=>{
 assert.deepEqual(Object.keys(decisions),ids)
 const phrases=new Set()
 for(const [id,d] of Object.entries(decisions)){
  assert.ok(d.title.every(Boolean)&&d.routes.length===2)
  const lines=[...d.intro,d.trust]
  assert.equal(d.trust[0],'guest')
  for(const path of d.routes){
   assert.ok(path.hint.every(Boolean)&&path.answer.every(Boolean))
   assert.deepEqual(new Set(path.reply.map(l=>l[0])),new Set(['guest','host']))
   assert.equal(path.result[0],'guest');assert.equal(path.reason[0],'guest')
   lines.push(...path.reply,path.result,path.reason)
  }
  for(const [who,mood,zh,en] of lines){
   assert.ok(zh&&en&&!phrases.has(zh))
   phrases.add(zh)
   if(who==='guest')assert.ok(existsSync(new URL('../src/visitors/'+id+(mood==='calm'?'':'_'+mood)+'.webp',import.meta.url)))
  }
 }
 assert.equal(phrases.size,96)
})
test('10 hearts cannot bypass obligations. All 16 arrangements resolve through their own activities and survive a new year',()=>{
 for(const id of ids)for(const choice of [0,1]){
  const s=setup(id),ny=s.ny,r=decisions[id].routes[choice]
  for(let i=0;i<3;i++){
   contact(ny,id,'gift');contact(ny,id,'call');contact(ny,id,'letter')
   cityNight(ny)
  }
  assert.equal(affection(ny,id).total,10)
  const first=returnPlan(ny,id).next.start
  cityNight(ny,first-cityDay(ny))
  assert.equal(ask(s,id),false)
  assert.ok(book(s,id,choice))
  assert.equal(book(s,id,1-choice),false)
  const q=progress(ny,id,first)
  if(r.later||!q.inSeason||!q.done){
   assert.equal(ask(s,id),false,id)
   assert.equal(q.reply,r.reason)
   assert.equal(returnPlan(ny,id).decided,false)
  }
  if(r.later){
   cityNight(ny,2)
   assert.equal(ask(s,id),false,'not on day three')
   cityNight(ny)
   const next=returnPlan(ny,id).next.start
   cityNight(ny,next-cityDay(ny))
   assert.equal(ask(s,id),false,'no follow-up')
   cityNight(ny,3);contact(ny,id,r.need)
   const due=returnPlan(ny,id)
   cityNight(ny,(due.invited||due.next).start-cityDay(ny))
  }else if(r.need==='family')assert.ok(befriend(ny,id))
  else if(r.need==='chat')assert.ok(rememberChat(ny,id))
  else if(r.need==='invite'){
   cityNight(ny,3);contact(ny,id,'invite')
   cityNight(ny,returnPlan(ny,id).invited.start-cityDay(ny))
  }else if(!q.inSeason)cityNight(ny,75-cityDay(ny))
  valid(ny)
  assert.equal(progress(ny,id,cityDay(ny)).reply,r.result)
  assert.ok(ask(s,id),id+' route '+choice)
  cityNight(ny,163)
  const extended=['mhcook','tshost','qnkeeper','siseller'].includes(id)
  assert.equal(visitPhase(ny,id),extended?'travel':'stayed')
  cityNight(ny,120)
  assert.equal(visitPhase(ny,id),'stayed')
  assert.equal(progress(ny,id,cityDay(ny)).ready,true)
  valid(ny)
 }
})
test('Relationships still matter, with different needs. A family can move with a single heart at harvest.',()=>{
 const id='bxcook',s=setup(id),ny=s.ny
 cityNight(ny,74)
 assert.ok(book(s,id,0))
 assert.equal(progress(ny,id,75).reply,decisions[id].trust)
 assert.equal(ask(s,id),false)
 assert.ok(rememberChat(ny,id))
 assert.ok(ask(s,id))
 valid(ny)
 const tour=setup('tshost')
 cityNight(tour.ny,44);assert.ok(book(tour,'tshost',0))
 cityNight(tour.ny,3)
 contact(tour.ny,'tshost','call');contact(tour.ny,'tshost','gift');contact(tour.ny,'tshost','letter')
 cityNight(tour.ny,6)
 assert.equal(affection(tour.ny,'tshost').total,4)
 assert.equal(ask(tour,'tshost'),false)
 assert.ok(befriend(tour.ny,'tshost'));assert.ok(rememberChat(tour.ny,'tshost'))
 assert.ok(ask(tour,'tshost'))
 valid(tour.ny)
})
test('Pre-booked festivals count once attended. The next booking never removes that memory.',()=>{
 const s=setup('mhcook'),ny=s.ny
 assert.ok(send(ny,'mhcook','invite',{day:1,event:45}))
 cityNight(ny,14)
 assert.ok(book(s,'mhcook',1))
 assert.equal(ask(s,'mhcook'),false)
 cityNight(ny,8)
 assert.equal(ask(s,'mhcook'),false)
 cityNight(ny,25)
 assert.ok(send(ny,'mhcook','invite',{day:48,event:105}))
 cityNight(ny,27)
 assert.ok(ask(s,'mhcook'));valid(ny)
})
test('The agreement is bound to its day, household, room and first completed choice',()=>{
 const id='ricook',s=setup(id),ny=s.ny,home=people[id].home
 cityNight(ny,6)
 for(const args of [[null,7,7,1],[home,7,6,1],[home,6,7,1],[home,7,7,true]]){
  assert.equal(recordPlan(s,id,...args),false)
 }
 assert.equal(ny.plans,undefined)
 assert.equal(recordPlan({...s,time:630},id,home,7,7,0),false)
 assert.ok(book(s,id,1))
 valid(ny)
 for(const bad of [null,[],{noone:ny.plans[id]},...[{choice:3},{choice:true},{day:8},{event:6},{other:1}].map(p=>({[id]:{...ny.plans[id],...p}}))]){
  assert.equal(checkCity({...ny,plans:bad}),false)
 }
 const change=structuredClone(ny)
 change.correspondence[id].decision={event:7,day:7,stay:true}
 assert.equal(checkCity(change),false)
 assert.equal(recordReturn(s,id,home,7,false),true)
 cityNight(ny);ny.plans[id].day=8
 assert.equal(checkCity(ny),false)
 delete ny.plans
 assert.equal(book(s,id,1),false)
 valid(ny)
})

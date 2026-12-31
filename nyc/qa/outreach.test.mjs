import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {people,routeFor,visitPhase,guests} from '../src/routines.js'
import {newCity,checkCity} from '../src/atlas.js'
import {befriend} from '../src/neighborhoods.js'
import {affection,returnPlan,festivals,festivalOptions,families,fileMessage,messages,cityDay} from '../src/letters.js'
import {cityNight,recordReturn,visits} from '../src/visits.js'
import {canSend,send,gifts,media,rememberChat,sentItems,contacts} from '../src/outreach.js'

const hosts=Object.keys(visits)
const setup=(id='ricook',day=1)=>{
 const ny=newCity(people[id].district)
 if(day>1)ny.cityDay=day
 ny.visits={[id]:{choice:visits[id].choices.findIndex(c=>!c.stay),nights:0}}
 return ny
}
const extra=id=>festivals.find(f=>!families[id].festivalDays.includes(f.day)).day
const valid=ny=>assert.ok(checkCity(JSON.parse(JSON.stringify(ny))))
const ask=(ny,id)=>recordReturn({ny,time:1230},id,people[id].home,returnPlan(ny,id).event.start,true)

test('Eight voices have individual letters, phone branches, gift reactions and reunion portraits',()=>{
 assert.deepEqual(Object.keys(contacts),hosts)
 const replies=new Set()
 for(const [id,f] of Object.entries(contacts)){
  assert.equal(f.letters.length,2);assert.equal(f.calls.length,2)
  assert.equal(f.gifts.length,3);assert.ok(gifts[f.favorite])
  function check([who,mood,zh,en]){
   assert.ok(zh&&en&&!replies.has(zh))
   replies.add(zh);assert.equal(who,'guest')
   assert.ok(existsSync(new URL('../src/visitors/'+id+(mood==='calm'?'':'_'+mood)+'.webp',import.meta.url)))
  }
  for(const l of f.letters){assert.ok([...l.title,...l.text].every(Boolean));check(l.response)}
  for(const call of f.calls){
   check(call.opening)
   assert.equal(call.choices.length,2)
   for(const c of call.choices){assert.ok(c.answer.every(Boolean));check(c.response)}
  }
  for(const l of [...f.gifts,f.invite,f.welcome,f.hesitate])check(l)
 }
 assert.equal(replies.size,112)
})
test('Each optional festival adds one three-day trip, persists after reload and never repeats automatically',()=>{
 for(const id of hosts){
  const event=extra(id)
  let ny=setup(id)
  assert.ok(send(ny,id,'invite',{day:1,event}))
  assert.equal(returnPlan(ny,id).invited.start,event)
  cityNight(ny);valid(ny)
  assert.equal(canSend(ny,id,'invite'),false)
  assert.equal(send(ny,id,'invite',{day:2,event:15}),false)
  cityNight(ny,event-3)
  assert.equal(returnPlan(ny,id).next.start,event)
  ny=JSON.parse(JSON.stringify(ny))
  for(let i=0;i<3;i++){
   cityNight(ny)
   assert.equal(visitPhase(ny,id),'reunion')
   assert.ok(returnPlan(ny,id).event.invited)
   assert.deepEqual(routeFor('guest-'+id,ny),guests['guest-'+id].visitRoute)
   assert.ok(media.every(k=>!canSend(ny,id,k)))
   valid(ny)
  }
  cityNight(ny);assert.equal(visitPhase(ny,id),'left')
  assert.ok(canSend(ny,id,'invite'))
  cityNight(ny,117)
  assert.equal(visitPhase(ny,id),'left')
  assert.equal(returnPlan(ny,id).event,null)
  valid(ny)
 }
})
test('Normal and invited stays share one calendar including postponed calls, annual dates and later reservations',()=>{
 const id='ricook',ny=setup(id,12)
 assert.equal(festivalOptions(12,12).at(-1).start,135)
 assert.equal(send(ny,id,'invite',{day:12,event:15}),false)
 assert.ok(send(ny,id,'invite',{day:12,event:75}))
 cityNight(ny,63)
 assert.equal(messages(ny,id).find(m=>m.key==='c0').date,55)
 cityNight(ny,3)
 assert.ok(fileMessage(ny,id,'c0',78,0))
 assert.equal(affection(ny,id).personal,2)
 assert.equal(fileMessage(ny,id,'c0',78,1),false)
 assert.ok(send(ny,id,'invite',{day:78,event:105}))
 valid(ny)
 cityNight(ny,27)
 assert.equal(returnPlan(ny,id).event.invited,true)
 assert.deepEqual(ny.outreach[id].invites,[75,105])
 cityNight(ny,3)
 assert.equal(returnPlan(ny,id).next.start,127)
 valid(ny)
})
test('Gifts pay the exact cost once, limited by type and day. Notes use Unicode codepoints.',()=>{
 for(const id of hosts){
  const ny=setup(id),index=contacts[id].favorite,cost=gifts[index].cost
  ny.cash=cost-1
  const before=structuredClone(ny)
  assert.equal(send(ny,id,'gift',{day:1,index}),false)
  assert.deepEqual(ny,before)
  ny.cash=cost
  assert.ok(send(ny,id,'gift',{day:1,index}))
  assert.equal(ny.cash,0);assert.equal(affection(ny,id).total,2)
  ny.cash=100
  const note='🌻'.repeat(120)
  assert.equal(send(ny,id,'letter',{day:1,index:0,note:note+'x'}),false)
  assert.ok(send(ny,id,'letter',{day:1,index:0,note}))
  assert.ok(send(ny,id,'call',{day:1,index:1,choice:0}))
  assert.ok(send(ny,id,'invite',{day:1,event:extra(id)}))
  const after=structuredClone(ny)
  for(const {kind,item} of sentItems(ny,id))assert.equal(send(ny,id,kind,item),false)
  assert.deepEqual(ny,after);valid(ny)
  cityNight(ny)
  assert.equal(send(ny,id,'gift',{day:1,index}),false)
  assert.equal(send(ny,id,'call',{day:2,index:1,choice:2}),false)
  assert.ok(send(ny,id,'gift',{day:2,index:(index+1)%3}))
  assert.equal(affection(ny,id).total,6)
  assert.equal(ny.outreach[id].letter.note,note)
  valid(ny)
 }
})
test('Shared time and family bonds alone cannot force a decision. Existing moves remain permanent',()=>{
 for(const id of hosts){
  const ny=setup(id)
  assert.equal(rememberChat(ny,id),false)
  ny.visits[id].nights=1
  assert.ok(rememberChat(ny,id))
  assert.equal(rememberChat(ny,id),false)
  for(let i=0;i<5;i++)assert.ok(befriend(ny,id))
  assert.deepEqual(affection(ny,id),{family:2,personal:1,total:3})
  cityNight(ny)
  cityNight(ny,returnPlan(ny,id).next.start-cityDay(ny))
  assert.equal(ask(ny,id),false)
  assert.equal(returnPlan(ny,id).decided,false)
  assert.ok(rememberChat(ny,id))
  assert.equal(ask(ny,id),false)
  assert.equal(rememberChat(ny,id),false)
  valid(ny)
  const legacy=structuredClone(ny)
  legacy.correspondence[id].decision={day:ny.cityDay,event:ny.cityDay,stay:true}
  assert.ok(media.every(k=>!canSend(legacy,id,k)))
  valid(legacy)
  delete legacy.outreach;delete legacy.friends
  assert.equal(visitPhase(legacy,id),'stayed')
  valid(legacy)
 }
})
test('Separate households, limited history, stale and malformed records',()=>{
 const ny=setup()
 ny.visits.mhcook=setup('mhcook').visits.mhcook
 ny.visited.push(people.mhcook.district)
 assert.ok(send(ny,'mhcook','letter',{day:1,index:0,note:'平安'}))
 assert.equal(affection(ny,'ricook').total,0)
 for(let i=1;i<7;i++){
  assert.ok(send(ny,'ricook','letter',{day:i,index:i%2,note:String(i)}))
  assert.ok(send(ny,'ricook','call',{day:i,index:1,choice:1}))
  cityNight(ny)
 }
 assert.equal(affection(ny,'ricook').personal,10)
 assert.equal(sentItems(ny,'ricook').length,2)
 valid(ny)
 for(const change of [{points:0},{points:11},{points:1},{chat:{day:8}},
  {call:{day:3,index:2,choice:0}},{letter:{day:1,index:0,note:'\u0000'}},
  {gift:{day:7,index:0}},{invite:{day:3,event:45},invites:[45,45]},
  {invite:{day:4,event:76},invites:[76]},{invites:[75]},{gift:{day:1,index:-1}}]){
  const bad=structuredClone(ny)
  Object.assign(bad.outreach.ricook,change)
  assert.equal(checkCity(bad),false,JSON.stringify(change))
 }
})

import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {newCity,ensureCity,checkCity} from '../src/atlas.js'
import {people,contacts,guests,resident,routeFor,visitPhase} from '../src/routines.js'
import {visits,visitStatus,recordPlan,recordReturn,cityNight,syncFarmDay} from '../src/visits.js'
import {cityMorning} from '../src/cityClock.js'
import {families,festivals,festivalOptions,mailbox,messages,returnPlan,fileMessage,dayName} from '../src/letters.js'
import {send,rememberChat,contacts as correspondents} from '../src/outreach.js'
import {personalStatus,finishPersonal} from '../src/chapters.js'
import {yearDays,seasonDays,visitorStayDays,visitorReturnGapDays,festivalPlay} from '../src/cityCalendar.js'
import {events} from '../src/festivals.js'
const hosts=Object.keys(families)
function departure(id,day=1){
 const ny=newCity(people[id].district)
 ny.cityDay=day
 ny.visits={[id]:{nights:0,choice:visits[id].choices.findIndex(b=>!b.stay)}}
 return ny
}
test('One calendar contract keeps birthdays, reunion holidays and night activities consistent',()=>{
 assert.equal(yearDays,seasonDays*4)
 assert(visitorStayDays>0&&visitorReturnGapDays>visitorStayDays)
 const holidays=new Set(festivals.map(f=>f.day))
 for(const [id,f] of Object.entries(families)){
  const dates=[f.birthdayDay,...f.festivalDays].sort((a,b)=>a-b)
  assert.equal(new Set(dates).size,4,id)
  assert(dates.every(d=>Number.isInteger(d)&&d>0&&d<=yearDays),id)
  assert(f.festivalDays.every(d=>holidays.has(d)),id)
  for(let i=0;i<dates.length;i++)assert((dates[(i+1)%dates.length]+(i===dates.length-1?yearDays:0)-dates[i])>=visitorStayDays,id+' overlapping visits')
 }
 const keys=new Set(events.map(e=>e.key))
 assert.equal(new Set(events.map(e=>e.day)).size,events.length)
 assert(events.every(e=>e.day>0&&e.day<=yearDays))
 for(const [key,rule] of Object.entries(festivalPlay)){
  assert(keys.has(key),key)
  assert(Number.isInteger(rule.startMinute)&&rule.startMinute>=480&&rule.startMinute<=1260,key)
  if(rule.endMinute!==undefined)assert(Number.isInteger(rule.endMinute)&&rule.endMinute>=rule.startMinute&&rule.endMinute<=1260,key)
  if(rule.advanceDays!==undefined)assert(Number.isInteger(rule.advanceDays)&&rule.advanceDays>0&&rule.endMinute===undefined,key)
  if(rule.storyFirst)assert(rule.advanceDays,key)
 }
})
test('All eight households have distinct bilingual mail, voiced replies, return scenes and valid portrait moods',()=>{
 assert.deepEqual(hosts,Object.keys(visits))
 assert.equal(hosts.length,8)
 assert.deepEqual(festivals.map(f=>f.day),[15,45,75,105])
 assert.equal(new Set(hosts.map(id=>families[id].birthdayDay)).size,8)
 const words=[new Set(),new Set()]
 for(const id of hosts){
  const f=families[id]
  assert.equal(f.letters.length,3)
  assert.equal(f.calls.length,2)
  assert.equal(new Set(f.festivalDays).size,3)
  for(const d of f.festivalDays)assert.ok(festivals.some(e=>e.day===d))
  const parts=[]
  for(const m of [...f.calls,...f.letters]){
   assert.ok(m.title[0]&&m.title[1])
   assert.equal(m.lines.length,2)
   assert.ok(m.lines.every(l=>l[0]==='guest'))
   parts.push(m.lines)
  }
  for(const call of f.calls){
   assert.equal(call.choices.length,2)
   for(const c of call.choices){
    assert.ok(c.answer[0]&&c.answer[1]&&c.response.length)
    assert.ok(c.response.every(l=>l[0]==='guest'))
    parts.push(c.response)
   }
  }
  for(const lines of [f.birthday,f.festival,f.stay,f.away,f.settled]){
   assert.deepEqual(new Set(lines.map(l=>l[0])),new Set(['host','guest']))
   parts.push(lines)
  }
  for(const [person,mood,zh,en] of parts.flat()){
   if(person==='guest')assert.ok(existsSync(new URL('../src/visitors/'+id+(mood==='calm'?'':'_'+mood)+'.webp',import.meta.url)))
   for(const [i,w] of [zh,en].entries()){
    assert.ok(w&&!words[i].has(w),id+' '+w)
    words[i].add(w)
   }
  }
 }
})
test('Legacy save, farm time, interrupted phone, expired stamps, and repeated imports',()=>{
 const ny=departure('ricook')
 delete ny.cityDay
 ensureCity({ny,year:2,day:18,season:1})
 assert.equal(ny.cityDay,168)
 assert.deepEqual(mailbox(ny)[0].entries,[])
 syncFarmDay(ny,33);syncFarmDay(ny,34);syncFarmDay(ny,34)
 assert.equal(ny.cityDay,169)
 assert.equal(mailbox(ny)[0].unread,1)
 assert.equal(fileMessage(ny,'ricook','l0',169,0),false)
 assert.ok(fileMessage(ny,'ricook','l0',169))
 syncFarmDay(ny,36)
 assert.equal(fileMessage(ny,'ricook','c0',171),false)
 assert.ok(fileMessage(ny,'ricook','c0',171,1))
 assert.equal(fileMessage(ny,'ricook','c0',171,0),false)
 assert.equal(messages(ny,'ricook')[0].answer,1)
 syncFarmDay(ny,377)
 assert.equal(ny.cityDay,512)
 assert.equal(mailbox(ny)[0].unread,5)
 assert.equal(fileMessage(ny,'ricook','l0',169),false)
 assert.ok(checkCity(ny))
})
test('Each family returns for three days, once per birthday and three festivals each year',()=>{
 assert.match(dayName(121),/2 年　春 1 日/)
 for(const id of hosts){
  const ny=departure(id),g='guest-'+id
  let birthdays=0,holidays=0
  for(let day=2;day<=241;day++){
   cityNight(ny)
   const plan=returnPlan(ny,id)
   assert.ok(plan.next.start>day)
   if(plan.event){
    if(plan.event.start===day)plan.event.type==='birthday'?birthdays++:holidays++
    assert.equal(visitPhase(ny,id),'reunion')
    assert.equal(routeFor(g,ny),guests[g].visitRoute)
    assert.equal(personalStatus(ny,g),null)
    assert.ok(messages(ny,id).every(m=>m.date<plan.event.start))
   }else{
    assert.equal(visitPhase(ny,id),'left')
    assert.equal(routeFor(g,ny),null)
   }
   assert.equal(contacts(ny.here,ny).includes(g),!!plan.event)
   assert.ok(checkCity(ny))
  }
  assert.deepEqual([birthdays,holidays],[2,6])
 }
})
test('Every street wait reaches one validated morning without changing the farm date',()=>{
 const s={ny:departure('ricook'),time:1230,day:8,year:1}
 assert(cityMorning(s,3))
 assert.equal(s.ny.cityDay,4)
 assert.equal(s.time,480)
 assert.equal(s.day,8)
 const before=structuredClone(s)
 assert.equal(cityMorning(s,0),false)
 assert.equal(cityMorning(s,2147483647),false)
 assert.deepEqual(s,before)
})
test('Only an in-person reunion can lead to a new decision. A later invitation unlocks normal life and freezes the archive',()=>{
 for(const id of hosts){
  const ny=departure(id),s={ny,time:1230},home=people[id].home,g='guest-'+id
  const first=returnPlan(ny,id).next.start
  cityNight(ny,first-1)
  assert.ok(visitStatus(ny,id).here)
  assert.equal(recordReturn(s,id,null,first,true),false)
  assert.equal(recordReturn({...s,time:630},id,home,first,true),false)
  assert.equal(recordReturn(s,id,home,first-1,true),false)
  const path=['cpchef','bxcook','siseller'].includes(id)?1:0
  assert.ok(recordPlan(s,id,home,first,first,path))
  assert.ok(rememberChat(ny,id))
  assert.ok(recordReturn(s,id,home,first,false))
  assert.equal(recordReturn(s,id,home,first,true),false)
  cityNight(ny,3)
  assert.equal(visitPhase(ny,id),'left')
  const day=ny.cityDay
  assert.ok(send(ny,id,'gift',{day,index:correspondents[id].favorite}))
  assert.ok(send(ny,id,'letter',{day,index:0,note:''}))
  assert.ok(send(ny,id,'call',{day,index:1,choice:0}))
  const later=festivalOptions(returnPlan(ny,id).from,day)[0].start
  assert.ok(send(ny,id,'invite',{day,event:later}))
  cityNight(ny,later-ny.cityDay+2)
  assert.ok(recordReturn(s,id,home,later,true))
  assert.equal(resident(ny,g),true)
  assert.equal(routeFor(g,ny),guests[g].route)
  assert.ok(finishPersonal(ny,g,0))
  assert.equal(visits[id].choices[ny.visits[id].choice].stay,false)
  const history=messages(ny,id)
  cityNight(ny,240)
  assert.deepEqual(messages(ny,id),history)
  assert.equal(returnPlan(ny,id).next,null)
  assert.ok(checkCity(JSON.parse(JSON.stringify(ny))))
 }
})
test('No mail until departure, no duplicates for a resident, no fabricated dates or answers',()=>{
 const ny=departure('ricook')
 ny.visits.ricook.nights=2
 ny.visits.mhcook={choice:visits.mhcook.choices.findIndex(b=>b.stay),nights:1}
 ny.visited.push(people.mhcook.district)
 cityNight(ny,1)
 assert.deepEqual(mailbox(ny).map(r=>[r.id,r.unread,r.entries]),[['mhcook',0,[]]])
 cityNight(ny,5)
 assert.equal(mailbox(ny).length,2)
 assert.deepEqual(mailbox(ny).filter(r=>r.entries.length).map(r=>r.id),['ricook'])
 assert.ok(fileMessage(ny,'ricook','c0',6,0))
 assert.ok(checkCity(ny))
 for(const patch of [{departed:8},{read:{c0:{date:6}}},{read:{c0:{date:6,answer:-1}}},
  {read:{l0:{date:5}}},{decision:{event:7,day:8,stay:true}},{decision:{event:5,day:5,stay:true}}]){
  const bad=structuredClone(ny)
  Object.assign(bad.correspondence.ricook,patch)
  assert.equal(checkCity(bad),false)
 }
 for(const field of ['cityDay','farmDay'])for(const d of [null,'7',0,Infinity,1.1])assert.equal(checkCity({...ny,[field]:d}),false)
})

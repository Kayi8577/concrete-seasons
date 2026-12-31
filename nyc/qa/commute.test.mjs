import test from 'node:test'
import assert from 'node:assert/strict'
import {cards,chats,corridor,incidentDay,incident,activeDelay,preview,threads,visibleMessages} from '../src/commute.js'
import {moods} from '../src/portraits.js'
import {newCity,districtIds,trip,checkCity} from '../src/atlas.js'
import {people,routeFor,statusAt} from '../src/routines.js'
import {words} from '../src/chapters.js'
import {syncFarmDay,cityNight} from '../src/visits.js'
import {calendar,neighborhood} from '../src/townlife.js'

test('Rush hours and neighborhood texts have distinct local voices, timestamps and translations',()=>{
 assert.equal(cards.length,24)
 assert.equal(chats.length,24)
 const names=new Set(),days=new Set(),workers=new Set()
 for(const c of [...cards,...chats]){
  assert(!names.has(c.title[0]))
  names.add(c.title[0])
  assert.equal(c.lines.length,3)
  for(const [id,mood,zh,en] of c.lines){
   assert.equal(people[id].district,c.district)
   assert(moods.includes(mood)&&zh&&en)
  }
  assert(c.title[0]&&c.title[1])
  if(!c.mode)continue
  assert(c.alt.every(Boolean)&&c.detail.every(Boolean))
  assert.equal(c.lines[0][0],c.lines[2][0])
  assert(c.extra>0&&c.delay>c.extra&&c.end>=600)
  workers.add(c.lines[0][0])
 }
 assert.equal(workers.size,cards.length)
 for(const c of threads({cityDay:2147483647})){
  assert(!days.has(c.day),c.title[0])
  days.add(c.day)
 }
 assert.equal(days.size,names.size)
 assert.equal(incident({cityDay:1}),null)
 assert.equal(incident({cityDay:2}).actor,'qnhost')
 const current=threads({cityDay:1})[0]
 for(const [t,count] of [[480,1],[719,1],[720,2],[1079,2],[1080,3]])assert.equal(visibleMessages(current,1,t).length,count)
 assert.equal(visibleMessages(current,2,480).length,3)
 assert.equal(visibleMessages(current,0,1260).length,0)
})
test('Travel options match direction, mode and live time, cost only extra minutes and expire on recovery',()=>{
 for(const [k,c] of cards.entries()){
  const ny={...newCity(),cityDay:incidentDay(k)},now=incident(ny)
  assert.equal(now.key,c.key)
  assert.equal(activeDelay(now,479),0)
  assert.equal(activeDelay(now,c.end-1),1)
  assert.equal(activeDelay(now,c.end),0)
  const sample=trip(c.district,corridor[c.district],c.mode)
  assert.equal(sample.mode,c.mode)
  for(const from of districtIds)for(const to of districtIds){
   if(from===to)continue
   const base=trip(from,to,c.mode)
   const hit=base.mode===c.mode&&[from,to].includes(c.district)
   const normal=preview(base,ny,510),alt=preview(base,ny,510,true)
   assert.equal(normal.minutes,base.minutes+(hit?c.delay:0))
   assert.equal(normal.alternative,hit)
   if(hit){
    assert.equal(alt.minutes,base.minutes+c.extra)
    assert.equal(preview(base,ny,c.end-c.extra,true),null)
    assert.equal(preview(base,ny,c.end-1).minutes,base.minutes+1)
    assert.equal(preview(base,ny,c.end).minutes,base.minutes)
   }else assert.equal(alt,null)
   assert.equal(preview(base,ny,c.end,true),null)
  }
  assert.equal(preview(trip('queens','roof'),ny,480).delay,0)
 }
})
test('Real shifts, conversations and appearances reflect a late worker. All other stops survive unchanged.',()=>{
 for(let k=0;k<cards.length*6;k++){
  const ny={...newCity(cards[k%24].district),cityDay:incidentDay(k),townSeed:61}
  const c=incident(ny),id=c.actor
  const route=routeFor(id,ny)
  assert.equal(c.personal,k<cards.length)
  assert.equal(route[1].end,c.arrival)
  assert.equal(route[2].start,c.arrival)
  assert.equal(route[2].end,people[id].route[2].end)
  assert.equal(statusAt(id,c.arrival-1,ny).activity,'walk')
  assert.equal(statusAt(id,c.arrival,ny).activity,'work')
  assert.equal(statusAt(id,c.arrival,ny).to,people[id].job)
  assert.equal(statusAt(id,c.arrival,ny).outside,statusAt(id,630,ny).outside)
  assert.equal(visibleMessages(c,ny.cityDay,c.depart-1).length,0)
  assert.equal(visibleMessages(c,ny.cityDay,c.depart).length,c.personal?2:0)
  assert.equal(visibleMessages(c,ny.cityDay,c.arrival).length,c.personal?3:0)
  if(c.personal)assert.deepEqual(words({ny,time:c.arrival,bonds:{}},id),c.lines[2].slice(1))
  for(let j=1;j<route.length;j++){
   assert.equal(route[j].start,route[j-1].end)
   assert.equal(route[j].from,route[j-1].to)
  }
  const tomorrow={...ny,cityDay:ny.cityDay+1}
  assert.equal(routeFor(id,tomorrow)[2].start,people[id].route[2].start)
 }
})
test('No annual script replay, no save migration, one projection after sleeping or returning from a linked farm',()=>{
 const ny=newCity(),linked=newCity()
 syncFarmDay(linked,1)
 cityNight(ny,121);syncFarmDay(linked,122)
 assert(incident(ny)?.key!=='sevenStalled')
 assert.deepEqual(threads(ny),threads(linked))
 assert.deepEqual(incident(ny),incident(linked))
 const before=JSON.stringify(ny)
 for(const d of districtIds.slice(0,-1))neighborhood(ny,d)
 assert.equal(JSON.stringify(ny),before)
 assert.equal(calendar(ny).seed,61)
 assert(checkCity(ny))
 const recurring=incident({cityDay:incidentDay(24)})
 assert(!recurring.personal)
 assert.equal(visibleMessages(recurring,recurring.day,1080).length,0)
})

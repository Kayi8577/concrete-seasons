import test from 'node:test'
import assert from 'node:assert/strict'
import {events,eventOn,occasion,nextEvent,album,participate} from '../src/festivals.js'
import {newCity,arrive,checkCity,districtIds,citySeason} from '../src/atlas.js'
import {people} from '../src/routines.js'
import {moods} from '../src/portraits.js'
import {incident} from '../src/commute.js'
import {cityNight} from '../src/visits.js'
const copy=x=>JSON.parse(JSON.stringify(x))
test('Twelve annual events span the eight districts with 36 invitations and 72 different keepsakes',()=>{
 assert.equal(events.length,12)
 assert.deepEqual(new Set(events.map(e=>e.district)),new Set(districtIds.filter(id=>id!=='roof')))
 assert.equal(new Set(events.map(e=>e.key)).size,events.length)
 const prompts=new Set(),souvenirs=new Set()
 let last=0
 for(const e of events){
  assert(e.day>last&&e.day<=120)
  last=e.day
  assert.equal(people[e.host].district,e.district)
  for(const arr of [e.title,e.site,e.act])assert(arr.length===2&&arr.every(Boolean))
  assert.equal(e.years.length,3)
  for(const {mood,prompt,options} of e.years){
   assert(prompt.every(Boolean)&&moods.includes(mood))
   prompts.add(prompt[0])
   assert.equal(options.length,2)
   for(const o of options){
    assert(moods.includes(o.mood))
    for(const pair of [o.label,o.outcome,o.item])assert(pair.length===2&&pair.every(Boolean))
    souvenirs.add(o.item[0])
   }
  }
 }
 assert.equal(prompts.size,36)
 assert.equal(souvenirs.size,72)
})
test('Six years of participation fill a bounded album without replay rewards or double attendance',()=>{
 const ny=newCity()
 let overlaps=0
 for(let year=0;year<7;year++)for(const [i,e] of events.entries()){
  const n=nextEvent(ny)
  assert.equal(n.date,e.day+120*year)
  assert.equal(n.e,e)
  cityNight(ny,n.date-(ny.cityDay??1))
  if(incident(ny))overlaps++
  assert.equal(eventOn(ny.cityDay),e)
  if(ny.here!==e.district)assert(!participate(ny,n.date,0))
  arrive(ny,e.district,'walk')
  assert.equal(citySeason({ny,season:0}),Math.floor((e.day-1)/30))
  assert.equal(citySeason({ny:{...ny,scenery:2},season:0}),2)
  const current=occasion(ny)
  if(year===6){
   assert.equal(current.route,null)
   assert(!participate(ny,n.date,0))
   continue
  }
  const choice=(i+year)%2
  assert.equal(current.route.variant,year%3)
  if(year>=3)assert(!participate(ny,n.date,1-choice))
  assert(!participate(ny,n.date-1,choice))
  assert(!participate(ny,n.date,'0'))
  assert(participate(ny,n.date,choice))
  assert(!participate(ny,n.date,1-choice))
  const receipt=occasion(ny).attended
  assert.equal(receipt.prize,e.years[year%3].options[choice])
  assert(checkCity(copy(ny)))
 }
 assert(overlaps>0)
 assert.equal(ny.cash,36)
 assert.equal(new Set(album(ny).map(r=>r.prize.item[1])).size,72)
 const saved=copy(ny)
 assert.deepEqual(album(saved),album(ny))
 assert.deepEqual(ny,saved)
 const duplicate=copy(ny)
 duplicate.festivalAlbum[36].choice=duplicate.festivalAlbum[0].choice
 assert(!checkCity(duplicate))
})
test('Legacy saves, missed years, max day and tampered city souvenirs',()=>{
 const ny=newCity('bronx')
 assert(checkCity(ny))
 assert.deepEqual(album(ny),[])
 assert.equal(occasion(ny),null)
 cityNight(ny,3+120*4)
 assert.equal(occasion(ny).route.variant,0)
 assert(participate(ny,484,0))
 cityNight(ny,120*7)
 assert.equal(occasion(ny).route.variant,1)
 assert.equal(nextEvent({...ny,cityDay:2147483647}),null)
 const r=ny.festivalAlbum[0]
 for(const festivalAlbum of [null,{},[r,r],[{...r,day:9}],[{...r,day:484+120*8}],[{...r,choice:4}],[{...r,prize:'x'}],[{...r,day:21}],Array(73).fill(r)]){
  assert(!checkCity({...ny,festivalAlbum}))
 }
})

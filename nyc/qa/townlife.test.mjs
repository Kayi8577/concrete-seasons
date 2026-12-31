import {test} from 'node:test'
import assert from 'node:assert/strict'
import {calendar,districts,pairOf,residentLife,neighborhood,homeObjects,townlife,kinds,remembers,promised,requestFor,acceptRequest,favorSteps,favorReady,playFavor,resetFavor,witness} from '../src/townlife.js'
import {validProgress} from '../src/favorRules.js'
import {people,routeFor,statusAt,visibleAt,avenues} from '../src/routines.js'
import {visits,cityNight,syncFarmDay} from '../src/visits.js'
import {newCity,checkCity} from '../src/atlas.js'
import {adoptResidents,lifeStatus,lives} from '../src/lives.js'
import {words,stories} from '../src/chapters.js'
import {moods} from '../src/portraits.js'
import {doors} from '../src/rooms.js'
import {candy} from '../src/mementos.js'

const make=(townSeed=61,cityDay=1)=>({...newCity(),townSeed,cityDay})
const roundTrip=ny=>JSON.parse(JSON.stringify(ny))
const at=(ny,day)=>{ny.cityDay=day;return ny}
const solution=f=>{
 if(f.mode!=='route')return f.answer
 const queue=[[f.start]],seen=new Set([f.start])
 while(queue.length){
  const path=queue.shift(),at=path.at(-1)
  if(at===f.goal)return path.slice(1)
  for(const next of f.open)if(!seen.has(next)&&Math.abs((next/3|0)-(at/3|0))+Math.abs(next%3-at%3)===1){seen.add(next);queue.push([...path,next])}
 }
 throw Error('No route')
}
test('Three dated favors in every district require meeting their resident and attending the live pair',()=>{
 for(const district of districts){
  const requests=calendar(make(61)).byDistrict[district].filter(e=>e.request)
  assert.equal(requests.length,3,district+' favor cadence')
  for(const scheduled of requests){
  const ny=make(61)
  const event=calendar(ny).byDistrict[district].find(e=>e.key===scheduled.key)
  assert(event?.request.every(Boolean),district+' missing bilingual request')
  assert(event.favor?.prompt.every(Boolean)&&event.favor.tiles.every(tile=>tile.every(Boolean)))
  assert.equal(event.favor.mode,scheduled.key==='ab'?'search':scheduled.key==='years'?'order':'route')
  ny.here=district;ny.cityDay=event.date;ny.visited=[...new Set(['island',district])]
  const [issuer,other]=pairOf(event),token=district+'/'+event.key
  assert.equal(requestFor(ny,other,630),null)
  assert.equal(requestFor(ny,issuer,1090),null)
  assert.equal(requestFor(ny,issuer,630),event)
  assert(acceptRequest(ny,issuer,630))
  assert(!acceptRequest(ny,issuer,630))
  assert(promised(ny,event)&&checkCity(ny))
  const targets=pairOf(event).map(id=>({id,activity:'shop'}))
  assert(!witness(ny,event,1090,event.meet,targets))
  ny.done.push(event.meet)
  assert(!witness(ny,event,1090,event.meet,targets.slice(1)))
  assert(!witness(ny,event,1090,event.meet,targets),'accepted favor needs its task')
  const answer=solution(event.favor)
  const wrong=event.favor.tiles.findIndex((_,i)=>!validProgress(event.favor,[i]))
  assert(!playFavor(ny,event,1090,event.meet,targets,wrong),'wrong clue has no progress')
  assert(!playFavor(ny,event,1090,'wrong-room',targets,answer[0]),'must be at the pair')
  assert(playFavor(ny,event,1090,event.meet,targets,answer[0]))
  assert.deepEqual(favorSteps(roundTrip(ny),event),[answer[0]])
  assert(checkCity(roundTrip(ny)),'one tap survives save validation')
  assert(resetFavor(ny,event,1090,event.meet,targets))
  for(const tile of answer)assert(playFavor(ny,event,1090,event.meet,targets,tile),event.token+' tile '+tile)
  assert(favorReady(ny,event)&&checkCity(roundTrip(ny)))
  assert(witness(ny,event,1090,event.meet,targets))
  assert(!witness(ny,event,1090,event.meet,targets))
  assert(remembers(ny,event)&&checkCity(roundTrip(ny)))
  const corrupt=roundTrip(ny);corrupt.townPromises=[token,token]
  assert(!checkCity(corrupt))
  const badSteps=roundTrip(ny);badSteps.townFavorSteps[token]=[99]
  assert(!checkCity(badSteps))
  const old=roundTrip(ny);delete old.townFavorSteps
  assert(checkCity(old),'older save without task progress remains valid')
  const future=roundTrip(ny);future.cityDay--
  assert(!checkCity(future))
  const missed=make(61,event.date+1)
  missed.here=district;missed.visited=[...new Set(['island',district])]
  assert.equal(requestFor(missed,issuer,630),null)
  assert(neighborhood(missed,district).people[issuer].history.some(e=>e.key===event.key))
  }
 }
})
test('All 56 people have dated bilingual memories, consistent homes and jobs, and no romantic conflicts with established visitor partners',()=>{
 const seen=new Set(),topics=new Set()
 for(const [district,d] of Object.entries(townlife)){
  assert.deepEqual(new Set(d.cast),new Set(Object.keys(avenues[district].people)))
  const keys=new Set()
  for(const e of d.events){
   assert(e.title.every(Boolean)&&e.title.length===2&&kinds[e.kind],e.key)
   assert(!keys.has(e.key));keys.add(e.key)
   assert(e.spread>0&&e.day>=9);assert.equal(new Set(pairOf(e)).size,2)
   for(const [id,m,zh,en] of e.lines){
    assert.equal(people[id].district,district)
    assert(moods.includes(m)&&en&&zh)
    if(['marry','date','split'].includes(e.kind))assert(!visits[id])
    seen.add(id)
   }
   if(e.job)assert(e.greet?.every(Boolean)&&e.role?.every(Boolean),e.key)
   if(e.home)assert(![stories[district].lead,stories[district].other].includes(e.actor))
   topics.add(e.kind)
  }
 }
 assert.equal(seen.size,56)
 for(const kind of ['friend','date','marry','split','reconnect','move','career','open','retire','sick','memory'])assert(topics.has(kind))
})
test('Seeded branches have distinct outcomes, bond history and a continuous walkable route on every event date',()=>{
 for(const seed of [1,2,61,432896,1000000]){
  const ny=make(seed)
  for(const district of districts){
   const {cast}=townlife[district]
   ny.here=district
   const [a,b,c,d]=cast
   const all=calendar(ny).byDistrict[district],dates=new Set()
   for(const e of all){
    assert(!dates.has(e.date),district+' overlapping '+e.key);dates.add(e.date)
    const [x,y]=pairOf(e)
    at(ny,e.date-1)
    const past=residentLife(ny,x).links[y]?.kind
    if(e.kind==='date')assert(['friend','reconnect'].includes(past))
    if(['marry','split'].includes(e.kind))assert.equal(past,'date')
    if(e.kind==='reconnect')assert.equal(past,'split')
    const before=residentLife(ny,e.actor||x)
    at(ny,e.date)
    const town=neighborhood(ny,district),p=town.people[e.actor||x]
    assert.equal(town.date,e)
    if(e.home){assert.notEqual(p.home,before.home);assert.equal(p.home,e.home)}
    if(e.job){
     assert.notEqual(p.job,before.job);assert.equal(p.job,e.job)
     assert.equal(statusAt(p.id,630,ny).to,e.job)
     assert.equal(words({ny,time:630,bonds:{}},p.id)[1],e.lines.find(l=>l[0]===p.id)[2])
    }
    if(e.off)assert.equal(statusAt(p.id,630,ny).to,p.home)
    if(e.item)assert(homeObjects(ny,p.home).includes(e))
    if(e.meet)for(const id of [x,y]){
     assert.equal(statusAt(id,1090,ny).to,e.meet)
     assert(visibleAt(district,doors[e.meet]||e.meet,1119,ny).some(s=>s.id===id))
    }
    for(const id of cast){
     const route=routeFor(id,ny)
     let t=480,previous=null
     for(const r of route){
      assert(r.start===t&&r.end>t,id+' '+e.key)
      if(previous)assert.equal(r.from,previous.to)
      if(r.activity==='walk')assert.notEqual(r.from,r.to)
      previous=r;t=r.end
     }
     assert.equal(t,1261)
     if(visits[id])assert.equal(statusAt(id,1230,ny).to,people[id].home)
    }
   }
   assert.equal(residentLife(ny,a).links[b].kind,'marry')
   assert.equal(residentLife(ny,a).home,residentLife(ny,b).home)
   for(const id of cast)assert(Object.keys(residentLife(ny,id).links).length>0)
   assert.equal(all.some(e=>e.kind==='split'),all.some(e=>e.kind==='reconnect'))
   assert.equal(residentLife(ny,c).links[d],residentLife(ny,d).links[c])
  }
 }
})
test('While away, eight districts progress on the same clock. No calendar replay after long skips, daily meetings continue.',()=>{
 const fast=make(),slow=make(),linked=make()
 syncFarmDay(linked,45)
 for(let n=0;n<1250;n++)cityNight(slow)
 cityNight(fast,1250);syncFarmDay(linked,1295)
 assert.deepEqual(fast,slow)
 assert.deepEqual(fast.visited,['island'])
 for(const d of districts){
  const town=neighborhood(fast,d)
  assert.deepEqual(town,neighborhood(linked,d))
  assert.deepEqual(town,neighborhood(roundTrip(fast),d))
  assert.equal(town.next,undefined)
  assert.equal(new Set(town.history.map(e=>e.key)).size,town.history.length)
  const future=roundTrip(fast)
  cityNight(future,120*999999)
  assert.deepEqual(neighborhood(future,d).history,town.history)
  let met=false
  for(let i=0;i<7;i++){
   const m=neighborhood(future,d).meeting
   if(m){
    for(const who of m.pair)assert.equal(statusAt(who,1100,future).to,m.place)
    met=true
   }
   cityNight(future)
  }
  assert(met)
 }
 const legacy=newCity()
 assert(checkCity(legacy))
 assert.deepEqual(calendar(legacy).all,calendar(make(61)).all)
 assert.notDeepEqual(calendar(make(1)).all,calendar(make(2)).all)
 for(const bad of [0,-1,1.2,1000001,null,'10'])assert(!checkCity(make(bad)))
})
test('Three consecutive festivals in each neighborhood tell different chapters on the same holiday',()=>{
 const ny=make(83)
 for(const [i,d] of districts.entries()){
  const last=calendar(ny).byDistrict[d].filter(e=>e.key.startsWith('feast'))
  assert.deepEqual(last.map(e=>e.date),[7,8,9].map(year=>year*120+[15,45,75,105][i%4]))
  assert.equal(new Set(last.map(e=>e.title[0])).size,3)
  for(const e of last){
   assert(e.meet)
   const [a,b]=pairOf(e)
   assert.equal(residentLife(at(ny,e.date),a).links[b].kind,'marry')
  }
 }
})
test('Only a live visit with both residents can leave a shared memory. Tokens survive reload and are bound to the calendar.',()=>{
 const ny=make(108),events=calendar(ny).byDistrict.island
 const e=events.find(v=>v.meet),next=events.find(v=>v.meet&&v.date>e.date)
 const targets=pairOf(e).map(id=>({id,activity:'shop'}))
 at(ny,e.date)
 assert.equal(witness(ny,e,1090,e.meet,targets),false)
 ny.done.push(e.meet)
 for(const [t,room,locals] of [[1089,e.meet,targets],[1120,e.meet,targets],[1091,'',targets],[1119,e.meet,targets.slice(1)]]){
  assert.equal(witness(ny,e,t,room,locals),false)
 }
 assert(witness(ny,e,1119,e.meet,targets))
 assert(!witness(ny,e,1119,e.meet,targets))
 assert(remembers(roundTrip(ny),e)&&checkCity(ny))
 const key=ny.townMemories[0]
 for(const townMemories of [null,1,{},[key,key],['island/'+next.key],['fake'],['island/wedding1']]){
  assert(!checkCity({...ny,townMemories}))
 }
 assert(!checkCity({...ny,done:[]}))
 assert(!checkCity({...ny,cityDay:1}))
 cityNight(ny,10000)
 assert(checkCity(ny)&&remembers(ny,e))
 assert(!witness(ny,next,1090,next.meet,targets))
 assert(!checkCity({...ny,townMemories:['island/wedding1']}))
})
test('Interrupted old travel is honored, with no new loop. Candy turns into a lasting keepsake.',()=>{
 const ny=make(),id='ricook',g=lives[id].episodes[0]
 ny.visits={[id]:{choice:0,nights:0}}
 const stamp=1+240+g.offset
 ny.lives={[id]:{anchor:1,read:stamp+1}}
 at(ny,stamp+2)
 assert(checkCity(ny))
 adoptResidents(ny)
 assert.equal(candy(ny,'riloft'),'sweets')
 assert.equal(ny.lives[id].lastCycle,2)
 cityNight(ny,g.duration)
 assert.equal(candy(ny,'riloft'),'earrings')
 cityNight(ny,120*100)
 assert.equal(lifeStatus(ny,id).target,0)
 assert.equal(candy(ny,'riloft'),'earrings')
 assert(checkCity(ny))
})

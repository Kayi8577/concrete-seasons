import test from 'node:test'
import assert from 'node:assert/strict'
import {newCity,arrive,checkCity} from '../src/atlas.js'
import {cityNight} from '../src/visits.js'
import {people} from '../src/routines.js'
import {words} from '../src/chapters.js'
import {events} from '../src/festivals.js'
import {localRoute,neighborhood,residentLife} from '../src/townlife.js'
import {byKey,games,replies,social,invite,finishGame,validPlay,occurrence,sick,absent} from '../src/festivalSocial.js'
import {activityInfo,makeGame,step,press,fire,canFinish,finishFree,racePlace,aim,moment,cue,lights,parkGate} from '../src/festivalGames.js'

const idle=new Set(),go=new Set([1]),left=new Set([0])
function play(s,seconds,held=idle){
 for(let i=0;i<seconds*60;i++)step(s,1/60,held)
}
function complete(s,score=100){
 assert.equal(s.finished,true,s.key)
 assert.equal(s.score,score,s.key)
 const after=structuredClone(s)
 press(s,0)
 step(s,1/60,go)
 assert.deepEqual(s,after)
}

test('All twelve activities require player input and have a matching bilingual result',()=>{
 const keys=events.map(e=>e.key)
 assert.equal(keys.length,12)
 for(const list of [games,activityInfo])assert.deepEqual(new Set(Object.keys(list)),new Set(keys))
 for(const key of keys){
  const s=makeGame(key),[title,help,buttons]=activityInfo[key]
  assert(title&&help&&buttons.every(Boolean))
  assert(games[key].after.every(Boolean))
  press(s,-1)
  press(s,buttons.length)
  assert.deepEqual(s,makeGame(key))
  play(s,30)
  assert.equal(s.finished,false,key)
  assert(!finishFree(s),key)
 }
})

for(const key of ['run','bikes'])test(key+' requires forward input, changes lanes, coasts, collects bottles and slows at cones',()=>{
 const s=makeGame(key)
 press(s,2)
 press(s,2)
 assert.equal(s.lane,1)
 play(s,2,go)
 const before=s.speed,from=s.distance
 play(s,.2)
 assert(s.distance>from&&s.speed<before)
 assert.equal(s.water,0)
 for(let i=0;i<300&&!s.miss;i++)step(s,1/60,go)
 assert.equal(s.miss,1)
 assert(s.hit>0&&s.speed<before)
 assert(s.items.some(item=>item.kind==='cone'&&item.taken))
 play(s,5)
 assert.equal(s.speed,0)
 assert.equal(s.hit,0)
 const race=makeGame(key),places=new Set()
 const water=race.items.filter(item=>item.kind==='water')
 let boosted=false
 for(let i=0;i<60*50&&!race.finished;i++){
  places.add(racePlace(race))
  const next=water[race.water]
  if(next&&next.lane!==race.lane)press(race,next.lane<race.lane?0:2)
  step(race,1/60,go)
  boosted||=race.boost>0
 }
 assert.equal(places.size,6)
 assert(boosted)
 assert.equal(race.distance,key==='run'?420:500)
 assert.equal(race.water,water.length)
 assert.equal(race.miss,0)
 assert(water.every(w=>w.taken))
 complete(race)
})

test('Opening day rewards swing timing across all five pitches, including a missed swing',()=>{
 for(const miss of [false,true]){
  const s=makeGame('opener')
  if(miss){
   press(s,0)
   assert.equal(s.miss,1)
   press(s,0)
   assert.equal(s.idx,1)
  }
  for(let i=0;i<60*15&&!s.finished;i++){
   step(s,1/60,idle)
   if(aim(s)>=.78)press(s,0)
  }
  assert.equal(s.hits,miss?4:5)
  complete(s,miss?80:100)
 }
})

for(const key of ['pride','lunar'])test(key+' ignores premature taps and scores only the correct beat',()=>{
 const count=key==='pride'?15:12
 for(const miss of [false,true]){
  const s=makeGame(key)
  press(s,cue(0))
  assert.equal(s.idx,0)
  for(let i=0;i<60*20&&!s.finished;i++){
   step(s,1/60,idle)
   if(s.t>=moment(s))press(s,(cue(s.idx)+Number(miss&&s.idx===0))%3)
  }
  assert.equal(s.hits,count-Number(miss))
  complete(s,Math.round(100*s.hits/count))
 }
})

test('Summer Streets blocks fences and row wrapping, and the finish checks all three stops',()=>{
 const s=makeGame('streets')
 const move=(...keys)=>keys.forEach(k=>press(s,k))
 move(0,2)
 assert.deepEqual(s.path,[20])
 move(3,3,3)
 assert.equal(s.pos,22)
 move(1,3,3,1,1,1)
 assert.equal(s.pos,4)
 assert(!s.finished)
 assert.equal(s.found.length,0)
 const direct=makeGame('streets')
 for(const key of [1,3,1,1,2,2,3,3,1,3,1,1])press(direct,key)
 assert.deepEqual(direct.found,[15,6,13])
 assert.equal(direct.pos,4)
 complete(direct)
})

test('Roosevelt Island mural counts strokes, excludes taps and allows undo',()=>{
 const s=makeGame('art')
 for(const color of [0,1,2,3]){
  press(s,color)
  assert.equal(s.color,color)
  s.strokes.push({color:s.color,points:[[35,16],[70,90]]})
 }
 press(s,4)
 assert(canFinish(s))
 const withTap=structuredClone(s)
 withTap.strokes.push({color:3,points:[[35,16]]})
 assert(finishFree(withTap))
 complete(withTap,90)
 press(s,4)
 s.strokes.push({color:s.color,points:[[35,16]]})
 assert(!finishFree(s))
 press(s,4)
 for(const color of [2,3]){
  press(s,color)
  s.strokes.push({color:s.color,points:[[30,42],[90,66]]})
 }
 assert(finishFree(s))
 complete(s)
})

test('Holiday tree locks input during playback and demonstrates a missed sequence again',()=>{
 const s=makeGame('tree')
 press(s,lights[0][0])
 assert.equal(s.idx,0)
 play(s,3)
 press(s,lights[0][0])
 assert.equal(s.hits,1)
 press(s,(lights[0][1]+1)%4)
 assert.equal(s.miss,1)
 assert.equal(s.idx,0)
 assert.equal(s.hits,0)
 for(const [round,sequence] of lights.entries()){
  press(s,sequence[0])
  assert.equal(s.idx,0)
  assert.equal(s.round,round)
  play(s,5)
  for(const color of sequence)press(s,color)
 }
 complete(s,94)
})

for(const key of ['pumpkins','parade'])test(key+' rewards steering against wind and penalizes holding one side',()=>{
 const s=makeGame(key),wide=makeGame(key)
 play(wide,24,left)
 for(let i=0;i<60*24&&!s.finished;i++){
  const target=key==='pumpkins'?parkGate(s.idx):0
  const correction=target-s.x-.22*s.v
  step(s,1/60,Math.abs(correction)<.02?idle:correction<0?left:go)
 }
 complete(s)
 assert(wide.score<s.score)
 if(key==='pumpkins'){
  // Deliberately steer away from every gate. A restart must discard the
  // previous round's controls, even if the current then carries us through.
  const retry=makeGame(key)
  for(let i=0;i<60*22;i++){
   step(retry,1/60,parkGate(retry.idx)<0?go:left)
   if(retry.t===0||retry.finished)break
  }
  assert.equal(retry.t,0)
  play(retry,22)
  assert(!retry.finished)
 }
})

test('Fireworks allow custom positions, enforce cooldown and count only manually launched colors',()=>{
 const s=makeGame('fourth')
 play(s,30)
 assert(s.sparks.length>0&&s.sparks.length<=14)
 assert.equal(s.hits,0)
 fire(s,.38,.17,0)
 assert.deepEqual(s.sparks.at(-1),{x:.38,y:.17,color:0,at:s.t})
 press(s,2)
 assert.equal(s.hits,1)
 for(let i=1;i<=3;i++){
  assert(!finishFree(s))
  play(s,.3)
  press(s,i)
 }
 assert(canFinish(s))
 play(s,30)
 assert(finishFree(s))
 complete(s)
 const single=makeGame('fourth')
 for(let i=0;i<4;i++){
  press(single,2)
  play(single,2)
 }
 assert(finishFree(single))
 complete(single,70)
})

test('New Year waits for midnight, restarts a missed countdown and records one wish',()=>{
 const s=makeGame('drop')
 play(s,9.9)
 press(s,0)
 assert.equal(s.wish,null)
 play(s,2.3)
 assert(s.t<1&&!s.finished&&!s.sparks.length)
 for(let i=0;i<60*11&&s.t<10;i++)step(s,1/60,idle)
 press(s,0)
 const wish=s.wish
 assert(wish>=10&&wish<10.02)
 play(s,1)
 press(s,0)
 assert.equal(s.wish,wish)
 assert(s.sparks.length>0)
 play(s,3)
 complete(s,Math.round(100-33*(wish-10)))
})

test('All residents have individual invitations, firework and countdown replies in both languages',()=>{
 assert.deepEqual(new Set(Object.keys(replies)),new Set(Object.keys(people)))
 const lines=[new Set(),new Set()]
 for(const person of Object.values(replies)){
  for(const kind of ['yes','fourth','drop'])for(let lang=0;lang<2;lang++){
   const line=person[kind][lang]
   assert(line.trim()&&!lines[lang].has(line))
   lines[lang].add(line)
  }
 }
})

test('Residents arrange outings on their own, meet in person and still go home afterward',()=>{
 for(const e of events){
  const ny=newCity()
  const plan=social(ny,e)
  assert.equal(plan.who,'')
  assert.equal(plan.pairs.length,2)
  assert.equal(new Set(plan.party).size,4)
  assert.deepEqual(plan.party,plan.pairs.flat())
  cityNight(ny,plan.date-1)
  assert.deepEqual(neighborhood(ny,e.district).pairs,plan.pairs)
  for(const pair of plan.pairs)for(const id of pair){
   const other=pair.find(x=>x!==id)
   const p=residentLife(ny,id)
   assert(!p.off&&p.links[other]?.kind!=='split')
   assert.equal(p.outing.with,other)
   assert.equal(p.outing.place,residentLife(ny,other).outing.place)
   const route=localRoute(ny,id,people[id])
   const leg=route.find(r=>r.start<=1150&&r.end>1150)
   assert(leg.outing)
   assert.equal(leg.to,p.outing.place)
   const [,zh,en]=words({ny,time:1150},id)
   const [chinese,english]=people[other].name
   assert(zh.includes(chinese)&&!zh.includes(','+english))
   assert(en.includes(english)&&!en.includes(chinese+','))
   assert.equal(route.at(-1).to,p.home)
   for(let i=1;i<route.length;i++)assert.equal(route[i].start,route[i-1].end)
  }
  const who=plan.party.at(-1)
  assert(invite(ny,e,plan.date,who))
  const group=social(ny,e)
  assert.equal(group.party[0],who)
  assert.equal(group.party.length,4)
  assert.deepEqual(group.pairs,plan.pairs)
  cityNight(ny)
  assert.deepEqual(neighborhood(ny,e.district).pairs,[])
 }
})

test('Invitation changes, solo play, missed events, illness, stale callbacks and year boundaries',()=>{
 const ny=newCity(),e=byKey.fourth
 assert(validPlay(ny))
 assert(!invite(ny,e,e.day+1,'mina'))
 assert(!invite(ny,e,e.day,'unknown'))
 assert(!invite(ny,e,e.day,''))
 assert(invite(ny,e,e.day,'mina'))
 assert(invite(ny,e,e.day,'jun'))
 assert.equal(social(ny,e).who,'jun')
 assert(invite(ny,e,e.day,''))
 assert.equal(social(ny,e).who,'')
 assert(!finishGame(ny,e.day,23,''))
 cityNight(ny,e.day-1)
 assert(!finishGame(ny,e.day,23,''))
 arrive(ny,e.district,'walk')
 assert(finishGame(ny,e.day,23,''))
 assert.equal(ny.festivalDates,undefined)
 assert(invite(ny,e,e.day,'mina'))
 assert(!finishGame(ny,e.day,55,'jun'))
 cityNight(ny)
 assert(!finishGame(ny,e.day,55,'mina'))
 assert.equal(social(ny,e).who,'')
 assert.equal(occurrence(ny,e),e.day+120)
 assert(invite(ny,e,e.day+120,'jun'))
 assert(validPlay(ny))
 assert.equal(social({cityDay:2147483647},e),null)
 const later={...newCity(),townSeed:3,cityDay:121}
 assert(sick(later,'ribaker',203))
 assert(!invite(later,byKey.run,203,'ribaker'))
 assert(!validPlay({...later,festivalPlans:{run:{day:203,who:'ribaker'}}}))
 const traveler={...newCity(),townSeed:4,cityDay:581}
 assert.equal(residentLife(traveler,'tsvendor').off?.kind,'leave')
 assert(!sick(traveler,'tsvendor',581))
 assert(absent(traveler,'tsvendor',581))
 assert(!invite(traveler,byKey.drop,581,'tsvendor'))
 traveler.festivalPlans={drop:{day:581,who:'tsvendor'}}
 assert(validPlay(traveler))
 assert.equal(social(traveler,byKey.drop).who,'')
 assert(!absent(traveler,'jun',581))
 assert(invite(traveler,byKey.drop,581,'jun'))
})

test('Replays improve personal bests without duplicating memories and the latest 72 survive reload',()=>{
 const ny=newCity()
 for(let year=0;year<7;year++)for(const e of events){
  const {date,party}=social(ny,e)
  const who=party[0]
  assert(invite(ny,e,date,who))
  cityNight(ny,date-(ny.cityDay??1))
  arrive(ny,e.district,'walk')
  for(const bad of [-1,101,1.5,NaN,'10',null])assert(!finishGame(ny,date,bad,who))
  for(const points of [0,86+year,32])assert(finishGame(ny,date,points,who))
  assert.deepEqual(ny.festivalDates.at(-1),{day:date,who})
  assert(social(ny,e).together)
  assert.equal(social(ny,e).best,86+year)
  assert(!invite(ny,e,date,party[1]))
  assert(!invite(ny,e,date,''))
  assert(checkCity(JSON.parse(JSON.stringify(ny))))
 }
 assert.equal(ny.festivalDates.length,72)
 assert.equal(ny.festivalDates[0].day,events[0].day+120)
 assert.equal(ny.cash,36)
 assert.equal(ny.festivalAlbum,undefined)
})

test('Malformed plans, mismatched companions, invalid scores and duplicate or forged memories are rejected',()=>{
 const e=byKey.drop,ny=newCity(e.district),r={day:e.day,who:'mina'}
 cityNight(ny,e.day-1)
 assert(invite(ny,e,r.day,r.who))
 assert(finishGame(ny,r.day,100,r.who))
 assert(validPlay(ny))
 for(const festivalPlans of [null,[],{}, {fourth:r},{drop:{...r,day:r.day+120}},{drop:{...r,extra:1}}]){
  assert(!validPlay({...ny,festivalPlans}))
 }
 for(const festivalDates of [null,{},[r,r],[{...r,day:r.day+120}],[{...r,who:'jun'}],[{...r,who:'nobody'}],Array(73).fill(r)]){
  assert(!validPlay({...ny,festivalDates}))
 }
 for(const festivalBest of [null,[],{drop:101},{drop:1.5},{drop:'1'},{bogus:42},{drop:50,art:60}]){
  assert(!checkCity({...ny,festivalBest}))
 }
})

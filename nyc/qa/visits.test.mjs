import {lives} from '../src/lives.js'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {visits,validVisits,visitStatus,guestAtHome,recordVisit,cityNight,suggestedTopic} from '../src/visits.js'
import {people,statusAt} from '../src/routines.js'
import {fresh,rest,valid} from '../src/story.js'
import {newCity} from '../src/atlas.js'
import {moods} from '../src/portraits.js'

const start=id=>({...fresh(),ny:newCity(people[id].district),time:630})
const ids=Object.keys(visits)
test('One homecoming per district with distinct choices, follow-ups and bilingual speech',()=>{
 assert.equal(ids.length,8)
 assert.equal(new Set(ids.map(id=>people[id].district)).size,8)
 for(const v of Object.values(visits)){
  assert.deepEqual(v.choices.map(c=>c.stay).sort(),[false,true])
  for(const pair of [v.name,v.title,v.relation,...v.choices.map(c=>c.answer)])assert(pair[0]&&pair[1])
  for(const lines of [v.intro,v.waiting,v.meeting,...v.choices.flatMap(c=>[c.response,c.during,c.after])]){
   assert(lines.length)
   for(const [role,mood,zh,en] of lines){
    assert(['host','guest'].includes(role)&&moods.includes(mood)&&zh&&en)
   }
  }
  for(const c of v.choices){
   assert.equal(c.after.some(l=>l[0]==='guest'),c.stay)
   assert(c.during.some(l=>l[0]==='guest'))
  }
 }
})
test('Work, home and time out recommend a subject without changing the first four',()=>{
 const original=new Set(['mina','theo','qnseller','mhkeeper'])
 for(const [id,p] of Object.entries(people)){
  const actual=new Set(p.route.map(leg=>suggestedTopic(id,leg.activity)))
  assert.deepEqual(actual,original.has(id)?new Set([-1]):new Set([0,1,2]),id)
  if(!original.has(id))for(const [i,t] of [480,630,1050].entries()){
   assert.equal(suggestedTopic(id,statusAt(id,t).activity),i,id)
  }
 }
})
test('All 16 endings persist. Date, room and resident gates apply at commit and on return',()=>{
 for(const id of ids)for(const choice of [0,1]){
  const s=start(id),{home}=people[id],v=visits[id]
  const job=statusAt(id,s.time).outside?null:people[id].job
  const phase=()=>visitStatus(s.ny,id).phase
  const stay=v.choices[choice].stay
  s.ny.cityDay=1+30*(stay?lives[id].homeSeason:lives[id].awaySeason)
  assert(valid(s))
  assert.equal(phase(),'new')
  assert(!recordVisit(s,id,home))
  assert(recordVisit(s,id,job))
  assert(!recordVisit(s,id,job))
  assert(!recordVisit(s,id,job,choice))
  for(let i=v.delay;i;i--){
   s.time=1230
   assert.equal(phase(),'waiting')
   assert(!guestAtHome(s,id,home))
   assert(!recordVisit(s,id,home,choice))
   assert.equal(visitStatus(s.ny,id).nights,i)
   rest(s)
  }
  for(let i=0;i<10;i++)cityNight(s.ny)
  assert.equal(phase(),'meeting')
  s.time=630
  assert(!guestAtHome(s,id,home))
  assert(!recordVisit(s,id,home,choice))
  s.time=1230
  assert(guestAtHome(s,id,home))
  assert(!recordVisit(s,id,job,choice))
  assert(!recordVisit(s,id,home,2))
  assert(recordVisit(s,id,home,choice))
  assert(!recordVisit(s,id,home,1-choice))
  assert.equal(s.ny.visits[id].choice,undefined)
  assert.equal(s.ny.lives[id].advice,choice)
  for(let i=v.duration;i;i--){
   assert.equal(phase(),'during')
   assert(guestAtHome(s,id,home))
   cityNight(s.ny)
  }
  const saved=JSON.parse(JSON.stringify(s))
  assert(valid(saved))
  assert.equal(visitStatus(saved.ny,id).phase,stay?'stayed':'left')
  assert.equal(guestAtHome(saved,id,home),stay)
  assert.equal(saved.ny.personal,undefined)
  assert.equal(saved.ny.chapters,undefined)
  rest(saved)
  assert.equal(visitStatus(saved.ny,id).phase,phase())
  assert.deepEqual(saved.ny.visits[id],{choice,nights:0})
 }
})
test('Older slots remain untouched, simultaneous visits and district encounters share a night',()=>{
 const s=start('ricook'),other=start('ricook')
 s.ny.chapters={island:{stage:2,waiting:true,choice:1}}
 assert(recordVisit(s,'ricook',people.ricook.job))
 s.ny.here='manhattan';s.ny.visited.push('manhattan')
 assert(!recordVisit(s,'ricook',people.ricook.job))
 assert(recordVisit(s,'mhcook',people.mhcook.job))
 cityNight(s.ny)
 assert.equal(s.ny.chapters.island.waiting,false)
 assert.equal(visitStatus(s.ny,'ricook').phase,'meeting')
 assert.equal(visitStatus(s.ny,'mhcook').nights,2)
 assert.equal(other.ny.visits,undefined)
 assert(valid(s)&&valid(other))
})
test('Malformed entries cannot spawn guests or invalidate unrelated old saves',()=>{
 const s=start('ricook')
 for(const visits of [null,true,[],{other:{}},{mhcook:{nights:0}},{ricook:[]},{ricook:null},
  ...[{}, {nights:-1},{nights:2},{nights:.1},{nights:'1'},{nights:0,choice:2},{nights:0,choice:false},
      {nights:0,choice:1,stay:true},{nights:3,choice:0}].map(ricook=>({ricook}))]){
  assert(!validVisits({...s.ny,visits}))
  assert(!valid({...s,ny:{...s.ny,visits}}))
 }
 assert(valid(s))
})

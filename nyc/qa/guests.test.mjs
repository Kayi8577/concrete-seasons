import assert from 'node:assert/strict'
import {lives} from '../src/lives.js'
import test from 'node:test'
import {readFileSync} from 'node:fs'
import {guests,people,resident,visitPhase,routeFor,contacts,statusAt,familyAt} from '../src/routines.js'
import {valid,fresh} from '../src/story.js'
import {newCity,labels} from '../src/atlas.js'
import {personalStatus,finishPersonal,words,voices} from '../src/chapters.js'
import {befriend} from '../src/neighborhoods.js'
import {visits,cityNight,recordVisit} from '../src/visits.js'
import {makeActor} from '../src/actors.js'
import {visitorModels} from '../src/visitorModels.js'

test('Every visitor has a unique animated model and bilingual conversations with matching art',()=>{
 const used=new Set()
 assert.equal(Object.keys(guests).length,8)
 assert.deepEqual(Object.keys(guests).sort(),Object.keys(visitorModels).sort())
 for(const [id,p] of Object.entries(guests)){
  const {voice:v,host}=p
  const actor=makeActor(id)
  assert(actor.root.children.length)
  const sample=t=>{
   const angles=[]
   actor.update(t,1,'walk',t)
   actor.root.traverse(o=>angles.push(o.rotation.x,o.rotation.y,o.rotation.z))
   return angles
  }
  assert.notDeepEqual(sample(.23),sample(.72),id)
  assert(!used.has(visitorModels[id].person))
  used.add(visitorModels[id].person)
  assert.deepEqual(p.name,visits[host].name)
  assert.equal(p.home,people[host].home)
  assert.equal(p.district,people[host].district)
  assert(v.arc[0]&&v.arc[1]&&v.arc[0]!==voices[host].arc[0])
  const moods=new Set()
  const check=([mood,zh,en])=>{
   assert(mood&&zh&&en,id)
   moods.add(mood)
  }
  for(const line of [v.away,v.home,v.work,[v.replyMood,...v.reply]])check(line)
  for(const set of [v.freeTopics,v.moments]){
   assert.equal(set.length,3)
   for(const topic of set){
    assert(topic.title[0]&&topic.title[1]&&topic.lines.length>=2)
    topic.lines.forEach(check)
   }
  }
  for(const lines of [v.family,v.familyHome]){
   assert.deepEqual(new Set(lines.map(l=>l[0])),new Set(['guest','host']))
   for(const [role,...line] of lines)if(role==='guest')check(line)
  }
  assert.equal(moods.size,3)
  for(const mood of moods){
   const file=host+(mood==='calm'?'':'_'+mood)+'.webp'
   assert(readFileSync(new URL('../src/visitors/'+file,import.meta.url)).length>5000)
  }
 }
})

test('Two continuous, distinct days per visitor, with a shared lunch and evening at home',()=>{
 for(const [id,p] of Object.entries(guests)){
  const {host,district}=p
  for(const stay of [false,true]){
   const ny=newCity(district)
   ny.visits={[host]:stay?{choice:visits[host].choices.findIndex(b=>b.stay),nights:0}:{nights:0}}
   const route=routeFor(id,ny)
   assert.equal(contacts(district,ny).length,8)
   assert.equal(resident(ny,id),stay)
   assert.equal(route.some(r=>r.activity==='work'),stay)
   assert.equal(route.filter(r=>r.activity==='walk').length,6)
   assert(route.some(r=>r.activity==='shop'))
   let t=480,from=p.home
   for(const leg of route){
    assert.equal(t,leg.start,id)
    assert.equal(from,leg.from,id)
    assert(leg.end>t&&labels[leg.to],id+' '+leg.to)
    assert.equal(statusAt(id,t,ny).activity,leg.activity)
    assert.equal(statusAt(id,leg.end-1,ny).to,leg.to)
    t=leg.end;from=leg.to
   }
   assert.equal(t,1261)
   assert.equal(from,p.home)
   for(const time of [480,1230])assert.equal(familyAt(ny,id,time).group,'familyHome')
   const meal=people[host].route.find(r=>r.activity==='eat')
   for(let t=meal.start;t<meal.end;t++)assert.equal(familyAt(ny,host,t)?.group,'family')
   assert(!familyAt(ny,id,630))
  }
 }
})

test('No premature friendship, duplicate residents or stale chapters on a departure or an old slot',()=>{
 for(const [id,p] of Object.entries(guests))for(const [choice,branch] of visits[p.host].choices.entries()){
  const {host,district,home}=p
  const s={...fresh(),ny:newCity(district),time:480},ny=s.ny,original=structuredClone(s)
  function absent(){
   assert.equal(contacts(district,ny).length,7)
   assert(!statusAt(id,480,ny))
   assert(!words(s,id))
  }
  absent()
  ny.cityDay=1+30*(branch.stay?lives[host].homeSeason:lives[host].awaySeason)
  assert(recordVisit(s,host,home))
  absent()
  while(visitPhase(ny,host)==='waiting')cityNight(ny)
  assert(words(s,id))
  assert(recordVisit(s,host,home,1-choice))
  assert(!befriend(ny,id))
  assert(!finishPersonal(ny,id,0))
  assert(!valid({...s,ny:{...ny,personal:{[id]:1}}}))
  assert(!valid({...s,ny:{...ny,done:[id],friends:{[id]:1}}}))
  while(visitPhase(ny,host)==='during')cityNight(ny)
  if(branch.stay){
   assert(befriend(ny,id))
   for(let i=0;i<3;i++)assert(finishPersonal(ny,id,i))
   assert.equal(personalStatus(ny,id).read,3)
   assert.equal(ny.friends[id],1)
   assert.equal(contacts(district,ny).length,8)
   assert(!valid({...s,ny:{...ny,visits:{}}}))
  }else absent()
  const saved=JSON.parse(JSON.stringify(s))
  assert(valid(saved))
  assert.equal(resident(saved.ny,id),branch.stay)
  assert(valid(original))
  assert(!routeFor(id,original.ny))
 }
})

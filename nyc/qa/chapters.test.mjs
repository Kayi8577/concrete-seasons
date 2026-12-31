import test from 'node:test'
import assert from 'node:assert/strict'
import {advanceScene,chapterStatus,finishPersonal,personalStatus,stories,words,voices} from '../src/chapters.js'
import {moods} from '../src/portraits.js'
import {people} from '../src/routines.js'
import {fresh,rest,valid} from '../src/story.js'
import {newCity} from '../src/atlas.js'

test('All residents have personal daily lines and story scenes use their actual roommates',()=>{
 for(const kind of ['work','home','away']){
  const text=new Set()
  for(const id of Object.keys(people)){
   const [mood,zh,en]=voices[id][kind]
   assert(moods.includes(mood)&&zh&&en,id)
   text.add(zh)
  }
  assert.equal(text.size,56)
 }
 for(const [where,{lead,other,intro,meeting,choices}] of Object.entries(stories)){
  assert.equal(people[lead].home,people[other].home)
  assert.equal(people[lead].district,where)
  assert.notEqual(choices[0].after[0],choices[1].after[0])
  for(const [who,mood,zh,en] of [...intro,...meeting,...choices.flatMap(r=>[...r.response,...r.ending])]){
   assert([lead,other].includes(who)&&moods.includes(mood)&&zh&&en)
  }
 }
})
test('Eight meetings allow two replies each, wait for a real overnight, and remember the chosen branch',()=>{
 for(const [here,arc] of Object.entries(stories))for(const choice of [0,1]){
  const s={...fresh(),ny:newCity(here),time:630}
  const {lead,other}=arc,{home,job}=people[lead]
  assert(valid(s))
  assert(!advanceScene(s,other,job,0))
  assert(!advanceScene(s,lead,home,0))
  assert(advanceScene(s,lead,job,0))
  assert(!advanceScene(s,lead,job,0))
  s.time=480
  assert(!advanceScene(s,lead,home,1,choice))
  s.time=1230
  assert(!advanceScene(s,lead,home,1,2))
  assert(advanceScene(s,other,home,1,choice))
  s.time=630
  assert(!chapterStatus(s).ready)
  const saved=JSON.parse(JSON.stringify(s))
  assert(valid(saved))
  rest(saved)
  saved.time=630
  assert(advanceScene(saved,lead,job,2))
  assert.equal(words(saved,lead)[1],arc.choices[choice].after[0])
  assert(!advanceScene(saved,lead,job,2))
  assert(valid(saved))
 }
})
test('Reject incomplete, invalid and cross-district story records',()=>{
 for(const chapters of [null,[],{roof:{stage:1}},{park:{stage:1}},{island:{stage:0}},{island:{stage:2}},{island:{stage:3,choice:2}},{island:{stage:2,choice:0,waiting:1}}]){
  assert(!valid({...fresh(),ny:{...newCity(),chapters}}))
 }
})

const original=['mina','theo','qnseller','mhkeeper']
function checkTopics(id,topics){
 const used=new Set()
 assert.equal(topics.length,3,id)
 assert.equal(new Set(topics.map(t=>t.title[0])).size,topics.length,id)
 for(const {title,lines} of topics){
  assert(title[0]&&title[1]&&lines.length>1,id)
  for(const [mood,zh,en] of lines){
   assert(zh&&en,id+' '+mood)
   used.add(mood)
  }
 }
 assert.deepEqual(used,new Set(moods),id)
}
test('All 56 stories and 168 independent free topics use six moods per resident',()=>{
 const titles=new Set()
 const freeTitles=[new Set(),new Set()]
 for(const id of Object.keys(people)){
  const {arc,moments,freeTopics}=voices[id]
  assert(arc?.[0]&&arc[1],id)
  titles.add(arc[0])
  checkTopics(id,moments)
  checkTopics(id,freeTopics)
  for(const {title,lines} of freeTopics){
   for(const [i,seen] of freeTitles.entries()){
    assert(!seen.has(title[i]),id+' duplicate free topic '+title[i])
    seen.add(title[i])
   }
   for(const chapter of moments)assert.notDeepEqual(lines,chapter.lines,id)
  }
 }
 assert.equal(titles.size,56)
 for(const seen of freeTitles)assert.equal(seen.size,168)
})
test('Personal chapters migrate old saves lazily, unlock in order and save only progress',()=>{
 for(const [id,{district}] of Object.entries(people)){
  const s={...fresh(),ny:newCity(district)}
  const before=structuredClone(s)
  assert(valid(s))
  assert.equal(personalStatus(s.ny,id).read,0)
  assert(!finishPersonal(s.ny,id,1))
  assert.deepEqual(s,before)
  for(let i=0;i<3;i++){
   assert(finishPersonal(s.ny,id,i))
   assert(!finishPersonal(s.ny,id,i))
   const saved=JSON.parse(JSON.stringify(s))
   assert(valid(saved))
   assert.equal(personalStatus(saved.ny,id).read,i+1)
   assert.deepEqual(saved.ny.personal,{[id]:i+1})
  }
  assert(!finishPersonal(s.ny,id,3))
  delete s.ny.personal
  assert.deepEqual(s,before)
 }
})
test('A 52-resident save can continue each of the four new stories without erasing any prior progress',()=>{
 const ny=newCity()
 ny.visited=Object.keys(stories)
 ny.chapters={island:{stage:2,choice:0,waiting:true}}
 ny.personal=Object.fromEntries(Object.keys(people).filter(id=>!original.includes(id)).map((id,i)=>[id,1+i%3]))
 const s=JSON.parse(JSON.stringify({...fresh(),ny}))
 assert(valid(s))
 for(const id of original){
  assert.equal(personalStatus(s.ny,id).read,0)
  s.ny.here=people[id].district
  assert(finishPersonal(s.ny,id,0))
  assert(valid(s))
 }
 assert.deepEqual(s.ny.personal,{...ny.personal,mina:1,theo:1,qnseller:1,mhkeeper:1})
 assert.deepEqual(s.ny.chapters,ny.chapters)
})
test('Unknown, malformed or unvisited personal chapters cannot be loaded or completed',()=>{
 for(const personal of [[],null,false,3,{rivendor:-1},{jun:'3'},{jun:4},{jun:1.5},{mina:4},{cat:3},{mhvendor:1}]){
  assert(!valid({...fresh(),ny:{...newCity(),personal}}))
 }
 const s=newCity()
 s.visited.push('manhattan')
 assert(!finishPersonal(s,'mhvendor',0))
 assert(!finishPersonal(s,'someoneElse',0))
 assert(!s.personal)
})

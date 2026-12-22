import test from 'node:test'
import assert from 'node:assert/strict'
import {newCity,stamp,arrive,checkCity} from '../src/atlas.js'
import {errands,dispatch,advanceErrand,claim,progress,receipt} from '../src/errands.js'
import {free,route} from '../src/path.js'

test('island walks use their own bounds, without altering rooftop paths',()=>{
 const blocks=[{x:0,z:-.1,w:3,d:4}]
 blocks.bounds={X:31,Z:5.84}
 const a={x:-28.5,z:-.85},b={x:29,z:-1.3}
 const path=route(a,b,blocks)
 assert.deepEqual(path.at(-1),b)
 assert(path.length>1)
 for(const p of path)assert(free(p,blocks))
 assert(!free(b,[]))
 assert(!free({x:31.01,z:0},blocks))
 assert(!free({x:0,z:4},Object.assign([],{bounds:{X:5.6,Z:3.64}})))
})

test('ordered errands survive reload and have exactly one payout each',()=>{
 let c=newCity()
 for(let i=0;i<4;i++)for(const q of errands){
  assert.equal(progress(c,q),i)
  const [id,,,options,answer]=q.steps[i]
  if(options){
   const before=structuredClone(c)
   assert(!advanceErrand(c,id,(answer+1)%options.length))
   assert.deepEqual(c,before)
  }
  const money=c.cash
  assert(advanceErrand(c,id,answer))
  assert.equal(c.cash,money+(i===3?18:0))
  stamp(c,id)
  c=JSON.parse(JSON.stringify(c))
  assert(checkCity(c))
  assert(!advanceErrand(c,id,answer))
 }
 assert.equal(c.cash,36+54+36)
})

test('district stories use previous activity stamps, reject missing requirements and never pay twice',()=>{
 const c=newCity()
 for(const [place,[,a,b]] of Object.entries(dispatch)){
  arrive(c,place,'walk')
  stamp(c,b)
  assert.equal(claim(c),false)
  stamp(c,a)
  const old=JSON.parse(JSON.stringify(c))
  assert(checkCity(old))
  assert(claim(c))
  assert(checkCity(c))
  assert.equal(claim(c),false)
  assert.equal(c.cash,old.cash+10)
 }
})

test('save validation rejects skipped errand steps and unearned district reports',()=>{
 const c=newCity(),q=errands[0]
 assert(checkCity(c))
 assert(!checkCity({...c,done:[q.steps[1][0],receipt(q,1)]}))
 assert(!checkCity({...c,done:['story_park']}))
 arrive(c,'park','walk')
 assert(!advanceErrand(c,q.steps[0][0]))
})

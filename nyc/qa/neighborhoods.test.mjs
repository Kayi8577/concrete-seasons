import test from 'node:test'
import assert from 'node:assert/strict'
import {blocks,roles,doorIds,modelIds,catalog,collections,order,mark,befriend,completeWork,ingredients} from '../src/neighborhoods.js'
import {newCity,arrive,checkCity} from '../src/atlas.js'
import {fresh,valid} from '../src/story.js'
import {keepsake} from '../src/keepsakes.js'
import {makeActor} from '../src/actors.js'

const start=()=>({...fresh(),ny:newCity()})
test('one named local per building with a complete bilingual catalog and a working rig',()=>{
 assert.equal(Object.keys(blocks).length,7)
 assert.equal(new Set(doorIds).size,21)
 assert.equal(new Set(modelIds).size,21)
 assert.equal(new Set(catalog.map(item=>keepsake(item.id))).size,14)
 for(const item of catalog)assert.match(keepsake(item.id),/^<svg/)
 for(const b of Object.values(blocks)){
  for(const role of Object.keys(roles)){
   const site=b[role]
   for(const key of ['name','person','talk','reply','story','item','a','b']){
    assert.equal(site[key].length,2)
    assert(site[key].every(s=>s.trim().length))
   }
  }
 }
 for(const id of ['cat','player','mina','theo','jun',...modelIds]){
  const rig=makeActor(id)
  rig.update(.25,0,null,0)
  assert(rig.root.children.length)
 }
})
test('a city without expansion fields still loads, malformed friendships and orphaned purchases do not',()=>{
 const s=start(),ny=s.ny
 assert(valid(s))
 assert(!befriend(ny,'mhhost'))
 assert(!checkCity({...ny,done:['mhhome']}))
 arrive(ny,'manhattan','tram')
 assert(!checkCity({...ny,done:['mhshopb']}))
 for(const friends of [null,[],{nobody:2},{mhhost:1},{mhhost:-4}])assert(!checkCity({...ny,friends}))
 assert(befriend(ny,'mhhost'))
 assert(valid(JSON.parse(JSON.stringify(s))))
 assert(!checkCity({...ny,friends:{mhhost:1.5}}))
})
test('every district pays only once, shops sell one piece and meals can be ordered again',()=>{
 const s=start(),ny=s.ny
 let count=0
 for(const [district,b] of Object.entries(blocks)){
  const work=b.code+'work',shop=b.code+'shop',food=b.code+'food'
  assert.equal(completeWork(ny,work,b.game.order),false)
  arrive(ny,district,'metro')
  const before=ny.cash
  for(const steps of [null,[],b.game.order.slice(1),b.game.order.slice().reverse()])assert(!completeWork(ny,work,steps))
  assert.equal(ny.cash,before)
  assert(completeWork(ny,work,b.game.order))
  assert(!completeWork(ny,work,b.game.order))
  assert.equal(ny.cash,before+12)
  assert(!order(s,shop))
  mark(ny,shop)
  assert(order(s,shop))
  const snapshot=structuredClone(s)
  assert(!order(s,shop));assert.deepEqual(s,snapshot)
  assert.equal(ny.friends[b.code+'keeper'],1)
  const crop=ingredients[district],stock=s.bag[crop]
  mark(ny,food)
  assert(order(s,food));assert(order(s,food))
  assert.equal(ny.friends[b.code+'chef'],2)
  assert.equal(s.bag[crop],stock+2)
  assert.equal(ny.cash,before+12-5-12)
  assert.equal(collections(ny).length,++count*2)
  assert(valid(structuredClone(s)))
  const low=structuredClone(s)
  low.ny.cash=5
  const prior=structuredClone(low)
  assert(!order(low,food));assert.deepEqual(low,prior)
 }
})

import test from 'node:test'
import assert from 'node:assert/strict'
import {newCity,checkCity,ensureCity,stamp} from '../src/atlas.js'
import {commissions,recordFor,resolveCommissions,validCommissions,canOffer,decideCommission,advanceCommission,finishCommission,objectiveStep} from '../src/commissions.js'

function ready(entry){
 const city=newCity()
 city.cityDay=4
 city.here=entry.district
 if(entry.district!=='island')city.visited.push(entry.district)
 city.intro.done=true
 city.intro.name='Ada'
 city.intro.motive='sound'
 city.intro.met.push(entry.issuer)
 stamp(city,entry.issuer)
 city.friends={[entry.issuer]:3}
 return city
}

test('each district has a personal, contextual request with distinct errands and later speech',()=>{
 assert.equal(Object.keys(commissions).length,8)
 assert.equal(new Set(Object.values(commissions).map(e=>e.mode)).size,4)
 for(const [district,e] of Object.entries(commissions)){
  assert.equal(e.district,district)
  assert.equal(e.id,'ny.commission.'+district)
  for(const field of ['title','ask','accept','decline','miss','complete','followup','objective'])
   assert.ok(e[field].length===2&&e[field].every(Boolean),`${district}: ${field}`)
  const city=ready(e),cash=city.cash
  assert.equal(checkCity(city),true,district+' ready save')
  assert.equal(canOffer(city,e,510),true)
  assert.equal(canOffer(city,e,1140),false)
  assert.equal(decideCommission(city,e,600,'accept'),true)
  assert.equal(decideCommission(city,e,600,'accept'),false)
  assert.equal(recordFor(city,e).deadline,6)
  if(e.mode==='carry'){
   assert.equal(advanceCommission(city,e,'collect','wrong'),false)
   assert.equal(advanceCommission(city,e,'collect',e.place),true)
  }else if(e.mode==='introduce'){
   assert.equal(advanceCommission(city,e,'helper','',entryWrong(e)),false)
   assert.equal(advanceCommission(city,e,'helper','',e.helper),true)
  }else if(e.mode==='accompany'){
   assert.equal(advanceCommission(city,e,'arrival',e.place),false)
   assert.equal(advanceCommission(city,e,'helper','',e.helper),true)
   assert.equal(advanceCommission(city,e,'arrival',e.place),true)
  }else{
   for(let i=0;i<3;i++){
    assert.equal(advanceCommission(city,e,'work',e.place,'',i+1),false)
    assert.equal(advanceCommission(city,e,'work',e.place,'',i),true)
   }
  }
  assert.equal(recordFor(city,e).step,objectiveStep(e))
  assert.equal(finishCommission(city,e,'wrong'),false)
  assert.equal(finishCommission(city,e,e.issuer),true)
  assert.equal(finishCommission(city,e,e.issuer),false)
  assert.equal(city.cash,cash+e.reward)
  assert.equal(city.friends[e.issuer],5)
  assert.equal(checkCity(city),true,district+' completed save')
  const restored=structuredClone(city)
  assert.equal(checkCity(restored),true,district+' restored save')
  restored.cityDay=5
  assert.ok(e.followup[0].length>0)
  assert.equal(recordFor(restored,e).status,'done')
 }
})
const entryWrong=e=>e.issuer

test('declining, missing a deadline and old saves keep one durable outcome',()=>{
 const entry=commissions.island
 const declined=ready(entry)
 assert.equal(decideCommission(declined,entry,600,'decline'),true)
 assert.equal(declined.friends[entry.issuer],2)
 assert.equal(recordFor(declined,entry).status,'declined')
 assert.equal(canOffer(declined,entry,600),false)
 assert.equal(checkCity(declined),true)

 const missed=ready(entry)
 assert.equal(decideCommission(missed,entry,600,'accept'),true)
 missed.cityDay=7
 assert.equal(recordFor(missed,entry).status,'missed')
 resolveCommissions(missed)
 assert.equal(missed.commissions[entry.id].resolvedDay,7)
 assert.equal(missed.friends[entry.issuer],2)
 resolveCommissions(missed)
 assert.equal(missed.friends[entry.issuer],2)
 assert.equal(finishCommission(missed,entry,entry.issuer),false)
 assert.equal(checkCity(missed),true)

 const old=ready(entry)
 delete old.commissions
 assert.equal(checkCity(old),true)
 const root={year:1,season:0,day:4,ny:old}
 ensureCity(root)
 assert.deepEqual(root.ny.commissions,{})
 assert.equal(checkCity(root.ny),true)
})

test('impossible commission records never load as valid city progress',()=>{
 const entry=commissions.times
 const city=ready(entry)
 assert.equal(decideCommission(city,entry,600,'accept'),true)
 const bad=[
  c=>{c.commissions[entry.id].deadline=999},
  c=>{c.commissions[entry.id].step=4},
  c=>{c.commissions['ny.commission.fake']={...c.commissions[entry.id]}},
  c=>{c.commissions[entry.id].resolvedDay=4},
  c=>{c.intro.met=[]},
  c=>{c.visited=['island']}
 ]
 for(const spoil of bad){
  const copy=structuredClone(city)
  spoil(copy)
  assert.equal(validCommissions(copy),false)
  assert.equal(checkCity(copy),false)
 }
})

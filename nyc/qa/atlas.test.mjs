import test from 'node:test'
import assert from 'node:assert/strict'
import {
  places, labels, localNames, transitIds, districtIds, sounds, modes, role,
  newCity, checkCity, ensureCity, ensureIntro, citySeason, trip, arrive, collect, stamp, buy, fileStory
} from '../src/atlas.js'
import {fresh,valid,tick,tend,rest,deliver,broadcast,goal} from '../src/story.js'
import {visits} from '../src/visits.js'
import {routeMap} from '../src/routeMap.js'
import {birthdayDue,celebrateBirthday,careForPet,validIdentity} from '../src/identity.js'

const ids=['island','manhattan','park','times','brooklyn','queens','bronx','staten','roof']
test('empty old autosave is still a first visit; played passports keep their history',()=>{
 const untouched=newCity();delete untouched.intro
 assert.equal(ensureIntro(untouched).done,false)
 const played=newCity();delete played.intro;played.records.push('island');played.done.push('mina')
 assert.equal(ensureIntro(played).done,true)
 assert.deepEqual(played.intro.met,['mina'])
})
test('player identity migrates, birthdays celebrate once per year, and pets gain one daily bond',()=>{
 const c=newCity()
 c.intro={done:true,name:'Alex',look:2,motive:'sound',met:[]}
 ensureIntro(c)
 assert.deepEqual(c.intro.appearance,{skin:2,hair:2,coat:2})
 assert.equal(c.intro.details,false)
 c.intro.details=true;c.intro.birthday={season:1,day:7}
 c.intro.pet={kind:'dog',name:'Mochi',bond:0,lastCareDay:0}
 assert.equal(birthdayDue(c,37),true)
 assert.equal(birthdayDue(c,38),false)
 assert.equal(celebrateBirthday(c,37,'pet'),true)
 assert.equal(celebrateBirthday(c,37,'pet'),false)
 assert.equal(c.intro.pet.bond,2)
 assert.equal(careForPet(c,37),true)
 assert.equal(careForPet(c,37),false)
 assert.equal(careForPet(c,38),true)
 assert.equal(birthdayDue(c,157),true)
 assert.equal(celebrateBirthday(c,157,'neighbors'),true)
 assert.equal(c.cash,44)
 assert.equal(validIdentity(c.intro,{},{}),true)
 assert.equal(checkCity(c),true)
})
const minutes={tram:10,ferry:25,walk:15,metro:30,subway:30,orange:40,home:10}
const marks={tram:'tramRide',ferry:'ferryRide',orange:'orangeRide',subway:'sevenRide',metro:'metroRide'}
const routeTable=[
  // Columns follow ids. Each row describes a departure, including the roof shortcut.
  '- tram tram tram ferry ferry metro orange home',
  'tram - walk walk metro subway metro orange home',
  'tram walk - walk metro subway metro orange home',
  'tram walk walk - metro subway metro orange home',
  'ferry metro metro metro - metro metro orange home',
  'ferry subway subway subway metro - metro orange home',
  'metro metro metro metro metro metro - orange home',
  'orange orange orange orange orange orange orange - home',
  'tram metro metro metro metro subway metro orange -'
].map(row=>row.split(' '))

function roundTrip(s) {
  assert.equal(valid(s),true)
  const copy=JSON.parse(JSON.stringify(s))
  assert.deepEqual(copy,s)
  assert.equal(valid(copy),true)
  if (copy.ny) assert.equal(checkCity(copy.ny),true)
  return copy
}

function noChange(c,action,result=false) {
  const before=structuredClone(c)
  assert.equal(action(),result)
  assert.deepEqual(c,before)
}

function travel(s,to,via) {
  const plan=trip(s.ny.here,to,via)
  assert.ok(plan,'missing trip '+s.ny.here+' → '+to)
  arrive(s.ny,to,plan.mode)
  tick(s,plan.minutes)
  assert.equal(s.ny.here,to)
  assert.equal(valid(s),true)
  return plan
}

test('all nine districts have a title, a featured interaction, and matching illustrated map targets',()=>{
  assert.deepEqual(new Set(districtIds),new Set(ids))
  assert.deepEqual(new Set(Object.keys(sounds)),new Set(ids.slice(0,8)))
  assert.deepEqual(new Set(Object.keys(modes)),new Set(Object.keys(minutes)))
  assert.equal(new Set(transitIds).size,transitIds.length)
  for (const id of transitIds) assert.ok(labels[id])
  for (const id of ids) {
    const [name,en,desc,feature,soundName]=places[id]
    assert.ok(name && en && desc && soundName)
    if(id==='roof') assert.equal(feature,'studio')
    else {
      assert.ok(labels[feature],feature)
      assert.equal(sounds[id].length,8)
      for (const n of sounds[id]) assert.ok(Number.isInteger(n) && n>=0 && n<=5)
    }
    const c=newCity(id)
    assert.equal(c.here,id)
    assert.deepEqual(c.visited,[id])
    roundTrip({...fresh(),ny:c})
    const map=routeMap(id,id,c.visited)
    const controls=Array.from(map.matchAll(/data-do="(?:ny:)?select:([a-z]+)"/g),m=>m[1])
    assert.deepEqual(controls.sort(),[...ids].sort())
    assert.equal(map.match(/aria-pressed="true"/g)?.length,1)
  }
})

test('legacy version 1 saves can open the atlas without resetting crops, season, bonds or music',()=>{
  let s=fresh()
  delete s.ny
  tend(s,0)
  assert.ok(deliver(s))
  assert.ok(broadcast(s,[5,1,2,3,4,0,2,1],1))
  rest(s,true)
  tend(s,5)
  assert.equal(s.season,1)
  assert.equal(s.plots[5].left,60)
  s=roundTrip(s)
  assert.equal(citySeason(s),1)
  const old=structuredClone(s)
  const c=ensureCity(s)
  assert.equal(c,ensureCity(s))
  assert.equal(c.cash,36)
  const {ny,...legacy}=s
  assert.deepEqual(legacy,old)
  assert.equal(ny,c)
  assert.deepEqual(goal(s),goal(old))
  roundTrip(s)
})

test('new city instances and repeated initialization never share or discard progress',()=>{
  const a=fresh(), b=fresh()
  delete a.ny;delete b.ny
  const first=ensureCity(a),second=ensureCity(b)
  assert.notEqual(first,second)
  assert.equal(first.here,'island')
  assert.equal(first.cash,36)
  assert.equal(collect(first),true)
  stamp(first,'tram')
  travel(a,'manhattan','tram')
  buy(first,'bagel',6)
  first.mural=2;first.high=92;first.fish=4
  const loaded=roundTrip(a)
  assert.deepEqual(ensureCity(loaded),first)
  assert.deepEqual(second,newCity())
})

test('the default transport, time and arrival stamp match every ordered pair',()=>{
  let routes=0
  for (const [i,from] of ids.entries()) for (const [j,to] of ids.entries()) {
    const plan=trip(from,to)
    const expected=routeTable[i][j]
    if (expected==='-') {
      assert.equal(plan,null)
      continue
    }
    const name=from+' → '+to
    routes++
    assert.equal(plan.from,from,name)
    assert.equal(plan.to,to,name)
    assert.equal(plan.mode,expected,name)
    assert.equal(plan.minutes,minutes[expected],name)
    assert.ok(plan.note?.trim(),name)
    assert.equal(typeof plan.reverse,'boolean',name)
    if(from!=='roof' && to!=='roof') assert.notEqual(plan.reverse,trip(to,from).reverse,name)
    const c=newCity(from)
    arrive(c,to,plan.mode)
    assert.equal(c.here,to)
    assert.deepEqual(c.visited,[from,to])
    assert.deepEqual(c.done,marks[expected]?[marks[expected]]:[])
    assert.equal(c.cash,36,'arrival alone should not pay a second activity reward')
    assert.equal(checkCity(c),true)
    arrive(c,to,plan.mode)
    assert.equal(c.visited.length,2)
    assert.equal(c.done.length,marks[expected]?1:0)
  }
  assert.equal(routes,72)
})

test('explicit tram and ferry choices work in both directions and persist separate travel stamps',()=>{
  const s={...fresh(),ny:newCity('island')}
  for(const via of ['tram','ferry']){
    for(const to of ['manhattan','island']){
      const plan=travel(s,to,via)
      assert.equal(plan.mode,via)
      assert.equal(plan.reverse,to==='manhattan')
      assert.match(plan.note,via==='tram'?/60 街/:/34 街/)
    }
  }
  assert.equal(s.time,510+2*(10+25))
  assert.deepEqual(s.ny.done,['tramRide','ferryRide'])
  assert.deepEqual(s.ny.visited,['island','manhattan'])
  assert.match(trip('island','queens','ferry').note,/長島市/)
  assert.match(trip('brooklyn','island','ferry').note,/布魯克林/)
  roundTrip(s)
})

test('7 train, orange ferry and home have distinct directions and precedence',()=>{
  const s={...fresh(),ny:newCity('times')}
  for(const [to,via,back] of [
    ['queens','subway',false],['times','subway',true],
    ['staten','orange',false],['manhattan','orange',true],
    ['staten','orange',false],['roof','home',null],
    ['queens','subway',false],['bronx','metro',null]
  ]){
    const plan=travel(s,to,via)
    assert.equal(plan.mode,via)
    if (back!==null) assert.equal(plan.reverse,back)
    if (via==='orange') assert.match(plan.note,/Whitehall.*St\. George/)
    if (via==='subway') assert.match(plan.note,/7 號線/)
  }
  assert.deepEqual(s.ny.done,['sevenRide','orangeRide','metroRide'])
  assert.deepEqual(s.ny.visited,['times','queens','staten','manhattan','roof','bronx'])
  assert.equal(s.time,510+30+30+40+40+40+10+30+30)
  assert.equal(trip('staten','roof','orange').mode,'home')
  assert.equal(trip('island','staten','ferry').mode,'orange')
  assert.equal(trip('roof','island').mode,'tram')
  assert.equal(trip('roof','brooklyn').mode,'metro')
  roundTrip(s)
})

test('invalid destinations and same-place trips never create a journey or mutate the passport',()=>{
  const c=newCity()
  for(const id of [null,undefined,1,'','not-a-district','__proto__']) {
    assert.equal(trip('island',id),null)
    assert.equal(trip(id,'times','subway'),null)
    const before=structuredClone(c)
    arrive(c,id,'metro')
    assert.deepEqual(c,before)
  }
  assert.equal(trip('island','island','ferry'),null)
})

test('city scenery is independent from the rooftop season and travel grows wet crops',()=>{
  const s={...fresh(),ny:newCity('roof')}
  assert.equal(tend(s,5),'water')
  s.ny.scenery=3
  assert.equal(citySeason(s),0)
  travel(s,'staten')
  assert.equal(citySeason(s),3)
  assert.equal(s.plots[5].left,20)
  travel(s,'island')
  assert.deepEqual(s.plots[5],{crop:'tomato',stage:3})
  assert.equal(s.season,0)
  for (const scenery of [0,1,2,3,null]){
    s.ny.scenery=scenery
    assert.equal(citySeason(roundTrip(s)),scenery??s.season)
  }
  s.ny.scenery=2
  travel(s,'roof')
  assert.equal(citySeason(s),0)
  assert.equal(goal(s).target,'bed0')
  travel(s,'park')
  assert.equal(citySeason(s),2)
  s.time=1259
  travel(s,'bronx')
  assert.equal(s.time,1260)
  roundTrip(s)
})

test('each of the eight field recordings pays once and filing only pays for unpublished stories',()=>{
  let s={...fresh(),ny:newCity('roof')}
  noChange(s.ny,()=>collect(s.ny))
  noChange(s.ny,()=>fileStory(s.ny),0)
  const titles=['實習記者','實習記者','街區記者','街區記者','街區記者','專欄作家','專欄作家','專欄作家','紐約特派員']
  const order=['island','manhattan','times','park','queens','bronx','brooklyn','staten']
  assert.equal(role(0),titles[0])
  for(const [i,dest] of order.entries()){
    if(s.ny.here!==dest)travel(s,dest)
    assert.equal(collect(s.ny),true)
    assert.deepEqual(s.ny.records,order.slice(0,i+1))
    noChange(s.ny,()=>collect(s.ny))
    assert.equal(s.ny.cash,36+6*(i+1)+12*s.ny.filed.length)
    if([1,4,7].includes(i)){
      travel(s,'times')
      const count=i+1-s.ny.filed.length
      assert.equal(fileStory(s.ny),12*count)
      assert.deepEqual(s.ny.filed,s.ny.records)
      assert.equal(s.ny.cash,36+18*(i+1))
      noChange(s.ny,()=>fileStory(s.ny),0)
    }
    assert.equal(role(i+1),titles[i+1])
    assert.equal(role(s.ny.filed.length),titles[s.ny.filed.length])
    s=roundTrip(s)
  }
  assert.equal(s.ny.cash,180)
  assert.equal(s.ny.visited.length,9)
  travel(s,'roof')
  noChange(s.ny,()=>collect(s.ny))
  assert.equal(s.tracks.length,0)
})

test('activity stamps and shop purchases apply only one bonus and charge exactly the quoted price',()=>{
  const c=newCity('manhattan')
  assert.equal(buy(c,'bagel',6),true)
  assert.equal(c.cash,33)
  assert.deepEqual(c.goods,['bagel'])
  assert.deepEqual(c.done,['bagel'])
  noChange(c,()=>buy(c,'bagel',6))
  noChange(c,()=>stamp(c,'bagel'))
  assert.equal(stamp(c,'deli'),true)
  assert.equal(c.cash,36)
  assert.equal(buy(c,'deli',5),true)
  assert.equal(c.cash,31)
  for(const price of [32,100,-1,1.5,NaN,Infinity,'3',null])noChange(c,()=>buy(c,'halal',price))
  noChange(c,()=>buy(c,'not-a-shop',1))
  noChange(c,()=>stamp(c,'not-an-activity'))
  c.cash=7
  assert.equal(buy(c,'halal',7),true)
  assert.equal(c.cash,3)
  assert.deepEqual(c.goods,['bagel','deli','halal'])
  roundTrip({...fresh(),ny:c})
})

test('only the 13 souvenir counters can sell items or be listed in the saved collection',()=>{
  const shops={deli:5,bagel:6,halal:7,xmas:8,pretzel:3,theater:12,cafe:4,pizza:3,flea:7,market:5,dumplings:4,arepa:4,noodles:6}
  const c=newCity('manhattan')
  for(const id of ids) arrive(c,id,'walk')
  c.cash=100
  for(const id of Object.keys(labels)){
    if(Object.hasOwn(shops,id)) continue
    noChange(c,()=>buy(c,id,3))
    const bad={...c,goods:[id],done:[id]}
    assert.equal(checkCity(bad),false,id)
    assert.equal(valid({...fresh(),ny:bad}),false,id)
  }
  for(const [id,price] of Object.entries(shops)){
    assert.equal(buy(c,id,price),true,id)
    noChange(c,()=>buy(c,id,price))
  }
  assert.deepEqual(c.goods,Object.keys(shops))
  assert.equal(c.cash,100+13*3-Object.values(shops).reduce((a,b)=>a+b,0))
  roundTrip({...fresh(),ny:c})
})

test('the passport rejects field recordings attributed to places the player never visited',()=>{
  const c=newCity('island')
  collect(c)
  for (const id of Object.keys(sounds).filter(id=>id!=='island')) {
    const bad={...c,records:['island',id],filed:[id]}
    assert.equal(checkCity(bad),false,id)
    assert.equal(valid({...fresh(),ny:bad}),false,id)
    roundTrip({...fresh(),ny:{...bad,visited:['island',id]}})
  }
})

test('every listed place interaction and resident stamp survives serialization and rejects duplicates',()=>{
  const c=newCity()
  for(const id of ids) arrive(c,id,'walk')
  for(const id of Object.keys(visits))noChange(c,()=>stamp(c,'guest-'+id))
  c.visits=Object.fromEntries(Object.entries(visits).map(([id,v])=>[id,{nights:0,choice:v.choices.findIndex(a=>a.stay)}]))
  const known=[...Object.keys(labels),...Object.keys(localNames)]
  for(const id of known) {
    assert.equal(stamp(c,id),true,id)
    noChange(c,()=>stamp(c,id))
  }
  assert.deepEqual(c.done,known)
  assert.equal(c.cash,36+known.length*3)
  roundTrip({...fresh(),ny:c})
})

test('invalid city data cannot silently pass rooftop save validation',()=>{
  const base=newCity('island')
  collect(base)
  const invalid=[null,false,{},[],1,'island']
  for(const key of Object.keys(base)){
    if(key==='intro'||key==='commissions')continue // older saves acquire these on load
    const copy=structuredClone(base)
    delete copy[key]
    invalid.push(copy)
  }
  for(const patch of [
    {here:'airport'},{here:'roof'},{visited:[]},{visited:['island','island']},
    {visited:['island',null]},{visited:['island','other']},{visited:'island'},
    {scenery:4},{scenery:-1},{scenery:'0'},{mural:null},{mural:4},{mural:.5},
    {records:['roof']},{records:['island','island']},{records:['museum']},
    {filed:['bronx']},{filed:['island','island']},{filed:['roof']},
    {goods:['fake']},{goods:['bagel','bagel']},{done:['cat','cat']},{done:['badRide']}
  ]) invalid.push({...base,...patch})
  for(const intro of [null,{}, {...base.intro,look:9},{...base.intro,done:true},{...base.intro,met:['mina','mina']}])
    invalid.push({...base,intro})
  for(const key of ['done','goods','filed','records','visited']){
    for(const bad of [null,{},'abc',Array(1)])invalid.push({...base,[key]:bad})
  }
  for(const key of ['cash','high','fish']){
    for(const bad of [-1,1.1,NaN,Infinity,'3',Number.MAX_SAFE_INTEGER+1])invalid.push({...base,[key]:bad})
  }
  for(const ny of invalid){
    assert.equal(checkCity(ny),false,'invalid city '+JSON.stringify(ny))
    assert.equal(valid({...fresh(),ny}),false,'invalid city in a rooftop save')
  }
  assert.equal(valid({...fresh(),ny:base,time:0}),false)
})

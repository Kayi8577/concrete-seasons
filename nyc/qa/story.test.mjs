import test from 'node:test'
import assert from 'node:assert/strict'
import {
  fresh, valid, goal, episodes, crops, names, people, rewardPos, missing,
  tick, tend, rest, deliver, broadcast, complete
} from '../src/story.js'

const emptyBag = {tomato:0, mint:0, sunflower:0, berry:0}
const empty = () => ({crop:null, stage:0})
const dry = crop => ({crop, stage:1})
const watered = (crop,left=60) => ({crop, stage:2, left})
const ripe = crop => ({crop, stage:3})
const song = [0,5,1,4,2,3,0,0]
const menu = [
  ['mina', {tomato:1}],
  ['theo', {mint:1,tomato:1}],
  ['jun', {sunflower:2}],
  ['mina', {berry:2,mint:1}]
]
const total = bag => Object.values(bag).reduce((a,b)=>a+b,0)
const zeros = () => Array.from({length:6},empty)

function checkSave(s) {
  assert.equal(valid(s),true)
  const loaded=JSON.parse(JSON.stringify(s))
  assert.deepEqual(loaded,s)
  assert.equal(valid(loaded),true)
  assert.deepEqual(goal(loaded),goal(s))
  return loaded
}

function unchanged(s,call,...expected) {
  const before=structuredClone(s)
  assert.equal(call(),expected.length?expected[0]:false)
  assert.deepEqual(s,before)
}

// A player who only follows the highlighted task must be able to finish.
// The upper bound includes clearing every bed before each new planting.
function follow(s,checkEveryStep=false) {
  const [host,recipe]=menu[s.season]
  for (let steps=0;steps<36;steps++) {
    if (checkEveryStep) checkSave(s)
    const g=goal(s)
    assert.ok(g.label && g.icon)
    if (g.target==='rest') {
      assert.equal(complete(s),true)
      return
    }
    assert.equal(complete(s),false)
    if (s.delivered) {
      assert.equal(g.target,'studio')
      const ep=episodes[s.season]
      assert.equal(broadcast(s,ep.seed,s.season%2),true)
    } else if (!missing(s).length) {
      assert.equal(g.target,host)
      const old={...s.bag}
      assert.equal(deliver(s),true)
      for (const crop of names) assert.equal(s.bag[crop],old[crop]-(recipe[crop]||0))
    } else {
      assert.match(g.target,/^bed[0-5]$/)
      const index=Number(g.target.slice(3))
      const stage=s.plots[index].stage
      if (!stage) assert.ok(missing(s).includes(g.seed))
      assert.equal(tend(s,index,g.seed),['plant','water','wait','harvest'][stage])
    }
  }
  assert.fail('Following hints did not finish '+JSON.stringify(s))
}

function seasonStart(index) {
  const s=fresh()
  for(let i=0;i<index;i++) {
    follow(s)
    rest(s,true)
  }
  return s
}

test('new games own their inventory, crops, neighbors and recordings',()=>{
  const a=fresh(), b=fresh()
  assert.deepEqual(a.bag,emptyBag)
  assert.deepEqual(a.plots,[ripe('tomato'),ripe('sunflower'),ripe('mint'),ripe('berry'),empty(),dry('tomato')])
  assert.deepEqual([a.year,a.season,a.day,a.time,a.rain],[1,0,1,510,false])
  assert.equal(goal(a).target,'bed0')
  assert.deepEqual(missing(a),['tomato'])
  follow(a,true)
  assert.deepEqual(b,fresh())
  checkSave(b)
})

test('highlighted actions alone produce the complete album in one year, saving at every step',()=>{
  let s=fresh()
  assert.equal(episodes.length,4)
  assert.equal(rewardPos.length,4)
  const album=[]
  for (const [i,[host,need]] of menu.entries()) {
    assert.equal(s.season,i)
    assert.equal(s.delivered,false)
    assert.equal(complete(s),false)
    const ep=episodes[i]
    assert.equal(ep.host,host)
    assert.deepEqual(ep.need,need)
    assert.ok(people[host].name && ep.ask && ep.reply && ep.line)
    assert.equal(new Set(ep.gifts).size,2)
    assert.equal(rewardPos[i].length,2)
    assert.ok(rewardPos[i].every(Number.isFinite))
    follow(s,true)
    album.push({notes:[...ep.seed],choice:i%2})
    assert.deepEqual(s.tracks,album)
    assert.deepEqual(s.bag,emptyBag)
    assert.equal(s.harvests,[1,3,5,8][i])
    assert.equal(s.delivered,true)
    assert.equal(complete(s),true)
    assert.equal(goal(s).target,'rest')
    s=checkSave(s)
    rest(s,true)
    assert.deepEqual([s.day,s.time,s.delivered],[1,480,false])
    assert.deepEqual(s.tracks,album)
    s=checkSave(s)
  }
  assert.deepEqual([s.year,s.season,s.rain],[2,0,false])
  assert.deepEqual(s.bonds,{mina:2,theo:1,jun:1})
  assert.deepEqual(s.plots,zeros())
  assert.equal(s.tracks.length,4)
})

test('each recipe consumes exactly the required quantities and awards one bond only',()=>{
  for (const [i,[host,recipe]] of menu.entries()) {
    const s=seasonStart(i)
    const flat=Object.entries(recipe).flatMap(([crop,n])=>Array(n).fill(crop))
    assert.deepEqual(missing(s),flat)
    unchanged(s,()=>deliver(s))
    unchanged(s,()=>broadcast(s,song,1))
    for (const key of Object.keys(recipe)) {
      s.bag={...emptyBag,...recipe}
      s.bag[key]--
      assert.deepEqual(missing(s),[key])
      unchanged(s,()=>deliver(s))
    }
    s.bag={tomato:3,mint:5,sunflower:6,berry:8}
    s.harvests+=total(s.bag)
    const before=structuredClone(s)
    assert.equal(goal(s).target,host)
    assert.equal(deliver(s),true)
    for (const [crop,n] of Object.entries(recipe)) before.bag[crop]-=n
    before.bonds[host]++
    before.time+=45
    before.delivered=true
    assert.deepEqual(s,before)
    assert.equal(goal(s).target,'studio')
    unchanged(s,()=>deliver(s))
    checkSave(s)
    rest(s,true)
    assert.deepEqual([s.season,s.day,s.time,s.delivered],[i,2,480,true])
    assert.equal(goal(s).target,'studio')
    unchanged(s,()=>deliver(s))
    assert.equal(broadcast(s,song,1),true)
    unchanged(s,()=>deliver(s))
    checkSave(s)
  }
})

test('recording requires delivery, eight playable notes and a gift choice; edits replace only this track',()=>{
  const s=seasonStart(2)
  unchanged(s,()=>broadcast(s,song,0))
  s.bag.sunflower=2
  s.harvests+=2
  assert.equal(deliver(s),true)
  for (const notes of [null,{},'12345678',[],song.slice(1),[...song,2],Array(8),
    ...[-1,6,1.5,'2',NaN,Infinity,null,undefined].map(value=>song.with(3,value))]) {
    unchanged(s,()=>broadcast(s,notes,0))
  }
  for (const choice of [-1,2,'0',false,undefined,NaN]) unchanged(s,()=>broadcast(s,song,choice))
  const prior=structuredClone(s.tracks)
  const input=song.slice()
  assert.equal(broadcast(s,input,0),true)
  input.fill(5)
  assert.deepEqual(s.tracks,[...prior,{notes:song,choice:0}])
  assert.equal(s.time,1150)
  rest(s)
  assert.equal(s.season,2)
  assert.equal(complete(s),true)
  assert.equal(broadcast(s,song.toReversed(),1),true)
  assert.deepEqual(s.tracks,[...prior,{notes:song.toReversed(),choice:1}])
  checkSave(s)
})

test('every seed works in every empty slot, matures exactly once and yields a single item',()=>{
  assert.deepEqual(Object.keys(crops).sort(),Object.keys(emptyBag).sort())
  for (const seed of Object.keys(emptyBag)) for (let i=0;i<6;i++) {
    const s=fresh()
    s.plots=zeros()
    assert.equal(tend(s,i,seed),'plant')
    assert.deepEqual(s.plots[i],dry(seed))
    assert.equal(s.time,530)
    tick(s,30)
    assert.deepEqual(s.plots[i],dry(seed))
    assert.equal(tend(s,i),'water')
    assert.deepEqual(s.plots[i],watered(seed))
    assert.equal(s.time,580)
    tick(s,59)
    assert.deepEqual(s.plots[i],watered(seed,1))
    checkSave(s)
    assert.equal(tend(s,i),'wait')
    assert.deepEqual(s.plots[i],ripe(seed))
    assert.equal(s.time,640)
    assert.deepEqual(s.bag,emptyBag)
    assert.equal(tend(s,i),'harvest')
    assert.equal(s.time,670)
    assert.deepEqual(s.bag,{...emptyBag,[seed]:1})
    assert.equal(s.harvests,1)
    assert.deepEqual(s.plots,zeros())
    unchanged(s,()=>tend(s,i),undefined)
    checkSave(s)
  }
})

test('unknown seeds and missing beds do not spend time or mutate the farm',()=>{
  const s=fresh()
  for (const seed of [null,undefined,'','carrot','__proto__',1]) unchanged(s,()=>tend(s,4,seed),undefined)
  for (const i of [-1,6,1.5,NaN]) unchanged(s,()=>tend(s,i,'mint'),undefined)
})

test('all planted beds advance together, including actions taken at closing time',()=>{
  const s=fresh()
  s.plots=[watered('tomato',20),watered('berry',55),empty(),dry('mint'),ripe('tomato'),watered('mint',40)]
  s.time=1250
  assert.equal(tend(s,2,'sunflower'),'plant')
  assert.equal(s.time,1260)
  assert.deepEqual(s.plots,[ripe('tomato'),watered('berry',35),dry('sunflower'),dry('mint'),ripe('tomato'),watered('mint',20)])
  assert.equal(tend(s,3),'water')
  assert.deepEqual(s.plots[3],watered('mint',60))
  assert.equal(tend(s,1),'wait')
  assert.deepEqual(s.plots[3],watered('mint',45))
  assert.equal(tend(s,0),'harvest')
  assert.equal(s.plots[3].left,15)
  assert.equal(deliver(s),true)
  assert.deepEqual(s.plots[3],ripe('mint'))
  assert.equal(broadcast(s,song,1),true)
  assert.equal(s.time,1260)
  rest(s,true)
  assert.deepEqual([s.time,s.season,s.day],[480,1,1])
  assert.deepEqual(s.plots,[empty(),ripe('berry'),dry('sunflower'),ripe('mint'),ripe('tomato'),ripe('mint')])
  checkSave(s)
})

test('rain waters dry crops, snow leaves them dry, and a wet bed always ripens overnight',()=>{
  for (let i=0;i<4;i++) {
    const s=seasonStart(i)
    const winter=i===3
    assert.equal(s.rain,winter)
    s.plots=[dry('tomato'),watered('mint'),ripe('berry'),empty(),empty(),empty()]
    rest(s,true)
    assert.deepEqual([s.day,s.time,s.rain,s.season],[2,480,true,i])
    assert.deepEqual(s.plots,[winter?dry('tomato'):ripe('tomato'),ripe('mint'),ripe('berry'),empty(),empty(),empty()])
    assert.equal(tend(s,3,'sunflower'),'plant')
    assert.deepEqual(s.plots[3],winter?dry('sunflower'):watered('sunflower'))
    if(winter) assert.equal(tend(s,3),'water')
    rest(s)
    assert.deepEqual(s.plots[3],ripe('sunflower'))
    assert.deepEqual([s.day,s.rain,s.time],[3,winter,480])
    rest(s)
    assert.deepEqual([s.day,s.rain,s.time],[4,false,480])
    checkSave(s)
  }
})

test('goal prioritizes ripe crops, then wet crops, then dry crops before a fresh planting',()=>{
  const s=fresh()
  s.plots=[empty(),dry('tomato'),watered('tomato'),ripe('mint'),ripe('tomato'),empty()]
  assert.equal(goal(s).target,'bed4')
  s.plots[4]=empty()
  assert.equal(goal(s).target,'bed2')
  s.plots[2]=empty()
  assert.equal(goal(s).target,'bed1')
  s.plots[1]=empty()
  assert.equal(goal(s).target,'bed0')
  assert.equal(goal(s).seed,'tomato')
})

test('full beds of unwanted crops and mixed layouts never trap a quest, even at the time cap',()=>{
  for (let i=0;i<4;i++) {
    const base=seasonStart(i)
    const unwanted=names.find(crop=>!(crop in menu[i][1]))
    for (const factory of [dry,watered,ripe]) {
      const s=structuredClone(base)
      s.plots=Array.from({length:6},()=>factory(unwanted))
      s.time=1260
      checkSave(s)
      follow(s,true)
      assert.ok(s.bag[unwanted]>=1)
    }
    // Reproducible permutations include every bed stage, partial recipes,
    // empty plots in the middle, and additional resources unrelated to the goal.
    let seed=59
    const random=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/2**32*n)}
    for (let trial=0;trial<160;trial++) {
      const s=structuredClone(base)
      if(trial%2) rest(s)
      s.plots=Array.from({length:6},()=>{
        const crop=names[random(names.length)]
        return [empty(),dry(crop),watered(crop,random(60)+1),ripe(crop)][random(4)]
      })
      for (const crop of names) s.bag[crop]=random(3)
      s.harvests+=total(s.bag)
      s.time=480+random(781)
      checkSave(s)
      follow(s)
      checkSave(s)
    }
  }
})

test('year two keeps the album, allows farming and remixes, and never charges for a completed request',()=>{
  const s=seasonStart(4)
  const original=structuredClone(s.tracks)
  const bonds={...s.bonds}
  for (let i=0;i<4;i++) {
    assert.equal(complete(s),true)
    assert.equal(s.season,i)
    assert.equal(s.year,2)
    assert.equal(goal(s).target,'rest')
    assert.equal(tend(s,i,'berry'),'plant')
    assert.equal(tend(s,i),'water')
    assert.equal(tend(s,i),'wait')
    assert.equal(tend(s,i),'harvest')
    unchanged(s,()=>deliver(s))
    const remix=Array(8).fill(i)
    assert.equal(broadcast(s,remix,1-i%2),true)
    original[i]={notes:remix,choice:1-i%2}
    assert.deepEqual(s.tracks,original)
    assert.deepEqual(s.bonds,bonds)
    checkSave(s)
    rest(s,true)
    checkSave(s)
  }
  assert.deepEqual([s.year,s.season,s.day,s.bag.berry,s.harvests],[3,0,1,4,12])
})

test('invalid saves reject malformed counters, missing fields, crops, album data and impossible progress',()=>{
  for (const value of [undefined,null,false,1,'save',[],{}]) assert.equal(valid(value),false)
  const base=seasonStart(2)
  const invalid=[
    {v:0},{v:'1'},{season:-1},{season:4},{season:NaN},{season:1.5},
    {day:0},{day:-2},{year:0},{year:Number.MAX_SAFE_INTEGER+1},
    {time:479},{time:1261},{time:1300},{time:600.5},{time:'510'},
    {rain:0},{delivered:'yes'},{pet:-1},{harvests:Infinity},
    {bag:null},{bag:{}},{bag:{...emptyBag,mint:-1}},{bag:{...emptyBag,berry:.5}},
    {bonds:undefined},{bonds:{...base.bonds,mina:-1}},{bonds:{...base.bonds,jun:'2'}},
    {plots:[]},{plots:null},{plots:Array(6)},{plots:[...zeros(),empty()]},
    {tracks:[]},{tracks:null},{tracks:[...base.tracks,null]},{tracks:Array(2)},
    {tracks:[...base.tracks,base.tracks[0]]},
    {tracks:[...base.tracks,...base.tracks],delivered:true},
    {tracks:[...base.tracks,...base.tracks,...base.tracks]},
    {year:2,tracks:[],season:0},{year:2,tracks:base.tracks},
  ]
  for (const plot of [null,{},dry('apple'),dry(null),ripe(''),{crop:'mint',stage:0},
    {crop:null,stage:4},watered('mint',0),watered('mint',61),watered('mint',-1),
    watered('mint',2.5),{crop:'mint',stage:2}]) {
    invalid.push({plots:base.plots.with(2,plot)})
  }
  for (const track of [null,{},{notes:song,choice:2},{notes:song,choice:'0'},
    {notes:Array(8),choice:0},{notes:song.slice(1),choice:0},{notes:song.with(5,6),choice:1}]) {
    invalid.push({tracks:base.tracks.with(1,track)})
  }
  for(const patch of invalid) {
    assert.equal(valid({...base,...patch}),false,'accepted invalid state '+JSON.stringify(patch))
  }
  for(const key of Object.keys(base)) {
    const copy=structuredClone(base)
    delete copy[key]
    assert.equal(valid(copy),false,'missing '+key)
  }
})

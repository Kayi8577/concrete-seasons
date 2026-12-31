import {test} from 'node:test'
import assert from 'node:assert/strict'
import {fresh,valid} from '../src/story.js'
import {newCity} from '../src/atlas.js'
import {visits,recordVisit,recordPlan,recordReturn,cityNight,syncFarmDay,visitStatus} from '../src/visits.js'
import {lives,lifeStatus,readPostcard,adoptResidents,hasHome} from '../src/lives.js'
import {rememberChat,canSend,send,sentItems,contacts as correspondents,gifts} from '../src/outreach.js'
import {mailbox,returnPlan,cityDay,festivalOptions} from '../src/letters.js'
import {people,guests,contacts,routeFor,familyAt,resident} from '../src/routines.js'
import {befriend} from '../src/neighborhoods.js'
import {finishPersonal,personalStatus} from '../src/chapters.js'
import {moods} from '../src/portraits.js'

const ids=Object.keys(visits)
function ready(id,season=0,advice=0){
 const s={...fresh(),ny:newCity(people[id].district),time:1230}
 s.ny.cityDay=1+30*season
 s.ny.visits={[id]:{nights:0}}
 if(advice!==null)assert(recordVisit(s,id,people[id].home,advice))
 return s
}
const check=s=>assert(valid(JSON.parse(JSON.stringify(s))))
const skip=(ny,id)=>cityNight(ny,lifeStatus(ny,id).target-cityDay(ny))

test('The eight dilemmas and sixteen separate trips have playable, bilingual family scenes',()=>{
 assert.deepEqual(Object.keys(lives),ids)
 const titles=new Set()
 for(const id of ids){
  const d=lives[id]
  const pairs=[d.during,...d.replies]
  const lines=[d.rooted,d.favored,d.blocked,d.unready]
  assert.notEqual(d.homeSeason,d.awaySeason)
  assert(Object.values(d.hints).every(h=>h.length===2&&h.every(Boolean)))
  for(const [k,e] of d.episodes.entries()){
   titles.add(e.title[0])
   assert(e.place.every(Boolean)&&e.title.every(Boolean)&&e.offset+e.duration+3<120)
   assert(e.offset-3>(k?d.episodes[0].offset+d.episodes[0].duration+3:0))
   pairs.push(e.notice,e.home)
   if(k)pairs.push(e.stay)
   lines.push(e.postcard,e.away)
  }
  for(const p of pairs)assert.deepEqual([...new Set(p.map(l=>l[0]))].sort(),['guest','host'])
  for(const l of lines)assert.equal(l[0],'guest')
  for(const [,m,zh,en] of [...lines,...pairs.flat()])assert(moods.includes(m)&&zh&&en)
 }
 assert.equal(titles.size,16)
})
test('Advice never decides. Seasons, different days of chat and family support do, including blocked visits at full affection',()=>{
 for(const id of ids)for(const advice of [0,1])for(let season=0;season<4;season++)for(const mode of ['alone','once','family','together']){
  const d=lives[id],duration=visits[id].duration,s=ready(id,season,null),ny=s.ny
  if(mode==='together'){
   assert(rememberChat(ny,id))
   cityNight(ny)
  }
  assert(recordVisit(s,id,people[id].home,advice))
  if(mode==='family')assert(befriend(ny,id))
  if(mode!=='alone'){
   assert(rememberChat(ny,id))
   assert(!rememberChat(ny,id))
   ny.outreach[id].points=10
  }
  check(s)
  assert.equal(visitStatus(ny,id).phase,'during')
  assert.equal(ny.visits[id].choice,undefined)
  assert.equal(ny.lives[id].advice,advice)
  assert.equal(returnPlan(ny,id),null)
  const due=ny.cityDay+duration
  cityNight(ny,duration)
  const close=mode==='together'?!['mhcook','qnkeeper'].includes(id):
   mode==='family'&&!['cpchef','tshost','siseller'].includes(id)
  const reason=season===d.awaySeason?'blocked':season===d.homeSeason?'favored':close?'rooted':'unready'
  assert.equal(ny.lives[id].reason,reason)
  const stay=['rooted','favored'].includes(reason)
  assert.equal(resident(ny,'guest-'+id),stay)
  assert.equal(stay?ny.lives[id].anchor:ny.correspondence[id].departed,due)
  check(s)
 }
})
test('Farm clock jumps across a season and many years resolve on the due day, including v53 residents and pending answers',()=>{
 for(const id of ids)for(const stay of [true,false]){
  const d=lives[id],s=ready(id,stay?d.homeSeason:d.awaySeason),ny=s.ny
  const due=ny.cityDay+visits[id].duration
  ny.farmDay=5
  syncFarmDay(ny,5+120*9000+visits[id].duration+32)
  assert.equal(hasHome(ny,id),stay)
  assert.equal(stay?ny.lives[id].anchor:ny.correspondence[id].departed,due)
  check(s)
  const old=ready(id,stay?d.awaySeason:d.homeSeason,null),v=old.ny.visits[id]
  v.choice=visits[id].choices.findIndex(c=>c.stay===stay)
  v.nights=1
  check(old);cityNight(old.ny)
  assert.equal(hasHome(old.ny,id),stay)
  delete old.ny.lives
  old.ny.cityDay+=800
  check(old);adoptResidents(old.ny)
  assert.equal(!!old.ny.lives,stay)
  if(stay)assert.equal(old.ny.lives[id].anchor,old.ny.cityDay)
  check(old)
 }
})
test('Urgent trips at maximum bonds, mail, gifts, a choice to decline work, and returning to the same route',()=>{
 for(const id of ids)for(const tie of ['chapters','friends','none']){
  const d=lives[id],s=ready(id,d.homeSeason),ny=s.ny,g='guest-'+id
  cityNight(ny,visits[id].duration)
  if(tie==='chapters')for(let n=0;n<3;n++)assert(finishPersonal(ny,g,n))
  if(tie==='friends')for(let n=0;n<10;n++)assert(befriend(ny,g))
  const old=structuredClone([ny.personal,ny.friends,ny.done])
  const life=()=>lifeStatus(ny,id)
  skip(ny,id)
  assert.equal(life().phase,'notice');assert(resident(ny,g))
  assert.equal(life().target-ny.cityDay,3)
  skip(ny,id)
  assert.equal(life().phase,'travel')
  assert.equal(ny.cityDay,ny.lives[id].anchor+d.episodes[0].offset)
  assert(hasHome(ny,id)&&!resident(ny,g))
  assert(!familyAt(ny,id,1230)&&!routeFor(g,ny)&&!contacts(ny.here,ny).includes(g))
  assert(!befriend(ny,g)&&!finishPersonal(ny,g,0)&&!personalStatus(ny,g))
  assert(!canSend(ny,id,'invite'))
  assert(!life().postcard)
  cityNight(ny)
  const day=ny.cityDay
  assert.equal(mailbox(ny)[0].unread,1)
  assert(!readPostcard(ny,id,day+1));assert(readPostcard(ny,id,day));assert(!readPostcard(ny,id,day))
  const index=correspondents[id].favorite,cash=ny.cash
  for(const [kind,item] of Object.entries({letter:{day,index:0,note:'想你'},call:{day,index:0,choice:1},gift:{day,index}})){
   assert(send(ny,id,kind,item))
   assert(!send(ny,id,kind,item))
  }
  assert.equal(ny.cash,cash-gifts[index].cost);assert.equal(sentItems(ny,id).length,3)
  assert.equal(ny.lives[id].sent.points,4)
  check(s);skip(ny,id)
  assert.equal(life().phase,'home')
  assert.equal(routeFor(g,ny),guests[g].route)
  assert.deepEqual([ny.personal,ny.friends,ny.done],old)
  assert.equal(mailbox(ny)[0].unread,0)
  assert(!canSend(ny,id,'gift'))
  skip(ny,id);assert.equal(life().phase,'notice')
  skip(ny,id);assert.equal(life().phase,tie==='none'?'travel':'declined')
  if(tie==='none'){
   cityNight(ny);assert.equal(life().postcard.index,1)
   skip(ny,id)
   for(let n=0;n<d.bond;n++)assert(befriend(ny,g))
   assert.equal(life().postcard.index,1)
  }
  check(s)
  const latest=life().postcard
  assert.equal(life().target,0)
  cityNight(ny,120*25)
  assert.equal(life().phase,'local')
  assert.equal(life().target,0)
  assert.deepEqual(life().postcard,latest)
  check(s)
 }
})
test('A visitor who originally left can settle through a reunion, then go away without rewriting that decision or merging archives',()=>{
 for(const id of ids){
  const s=ready(id,lives[id].awaySeason),ny=s.ny,home=people[id].home
  cityNight(ny,visits[id].duration)
  const first=returnPlan(ny,id).next.start
  cityNight(ny,first-ny.cityDay)
  const path=['cpchef','bxcook','siseller'].includes(id)?1:0
  assert(recordPlan(s,id,home,first,first,path))
  assert(rememberChat(ny,id))
  assert(recordReturn(s,id,home,first,false))
  cityNight(ny,3)
  const day=ny.cityDay
  assert(send(ny,id,'gift',{day,index:correspondents[id].favorite}))
  assert(send(ny,id,'letter',{day,index:0,note:'下次見'}))
  assert(send(ny,id,'call',{day,index:1,choice:0}))
  const event=festivalOptions(returnPlan(ny,id).from,day)[0].start
  assert(send(ny,id,'invite',{day,event}))
  cityNight(ny,event-day+2)
  assert(recordReturn(s,id,home,event,true))
  const history=structuredClone([ny.plans,ny.correspondence,ny.outreach,ny.visits])
  assert.equal(ny.lives[id].anchor,ny.cityDay)
  skip(ny,id);skip(ny,id)
  assert.equal(visitStatus(ny,id).phase,'travel')
  assert(send(ny,id,'letter',{day:ny.cityDay,index:1,note:'好好照顧自己'}))
  check(s)
  assert.equal(sentItems(ny,id).filter(m=>m.kind==='letter').length,2)
  skip(ny,id)
  assert.equal(visitStatus(ny,id).phase,'stayed')
  assert.deepEqual([ny.plans,ny.correspondence,ny.outreach,ny.visits],history)
  assert.equal(ny.lives[id].reason,'blocked')
  check(s)
 }
})
test('Invalid calendars, invented supports, forged postcards and out-of-trip mail cannot enter the save',()=>{
 const s=ready('ricook'),ny=s.ny
 const invalid=patch=>{
  const copy=structuredClone(s)
  Object.assign(copy.ny.lives.ricook,patch)
  assert(!valid(copy),JSON.stringify(patch))
 }
 for(const patch of [{began:2},{advice:-1},{chats:[1]},{chats:[1,1]},{reason:'rooted'},{anchor:1}])invalid(patch)
 cityNight(ny,30);check(s)
 for(const patch of [{anchor:4},{advice:2},{reason:'unready'},{support:true},{rootedAt:10},{read:3},
  {sent:{points:1,letter:{day:4,index:0,note:'x'}}},{sent:{points:1,invite:{day:18,event:45}}}])invalid(patch)
})

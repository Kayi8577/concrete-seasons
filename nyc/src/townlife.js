import {eventOn} from './festivals.js'
import {incident} from './commute.js'
import townlife from './townlife.json' with {type:'json'}
import avenues from './avenues.json' with {type:'json'}
import {validProgress,favorComplete,favorStep} from './favorRules.js'
export {townlife}

export const districts=Object.keys(townlife)
const relationships={friend:'朋友',date:'交往中',marry:'已婚',split:'已分手',reconnect:'重拾友誼'}
export const kinds={...relationships,career:'轉職',move:'搬家',memory:'生活片段',visit:'探訪',sick:'養病',leave:'休假',retire:'退休',open:'創業'}
const dayOf=ny=>ny?.cityDay??1
const memoryId=e=>e.district+'/'+e.key
export function validTown(ny){
 if(!ny||typeof ny!=='object')return false
 const {townSeed:seed,townMemories:seen,townPromises:promises,townFavorSteps:steps}=ny
 if(seed!==undefined&&(!Number.isSafeInteger(seed)||seed<1||seed>1000000))return false
 if(seen===undefined&&promises===undefined&&steps===undefined)return true
 if(seen!==undefined&&!Array.isArray(seen)||!Array.isArray(ny.done))return false
 const observed=seen||[]
 const {all}=calendar(ny)
 if(observed.length>all.length||new Set(observed).size!==observed.length)return false
 const allowed=new Set(all.filter(e=>e.meet&&e.date<=dayOf(ny)&&ny.done.includes(e.meet)).map(memoryId))
 if(!observed.every(k=>allowed.has(k)))return false
 if(promises===undefined&&steps===undefined)return true
 if(promises!==undefined&&(!Array.isArray(promises)||promises.length>all.filter(e=>e.request).length||new Set(promises).size!==promises.length))return false
 const offered=new Set(all.filter(e=>e.request&&e.date<=dayOf(ny)&&ny.visited?.includes(e.district)).map(memoryId))
 if(promises!==undefined&&!promises.every(k=>offered.has(k)))return false
 if(steps===undefined)return true
 if(!steps||typeof steps!=='object'||Array.isArray(steps)||Object.keys(steps).length>all.filter(e=>e.favor).length)return false
 const byId=new Map(all.filter(e=>e.favor).map(e=>[memoryId(e),e.favor]))
 return Object.entries(steps).every(([key,value])=>promises?.includes(key)&&byId.has(key)&&validProgress(byId.get(key),value))
}
export const remembers=(ny,e)=>!!ny.townMemories?.includes(memoryId(e))
export const promised=(ny,e)=>!!ny.townPromises?.includes(memoryId(e))
export const favorSteps=(ny,e)=>ny.townFavorSteps?.[memoryId(e)]||[]
export const favorReady=(ny,e)=>!!e?.favor&&favorComplete(e.favor,favorSteps(ny,e))
function atPair(ny,e,time,room,targets){
 if(!e?.meet||room!==e.meet||ny.here!==e.district||!ny.done.includes(room)||
    !Number.isFinite(time)||time<1090||time>=1120||remembers(ny,e))return false
 const meeting=neighborhood(ny,ny.here)?.meeting
 return meeting?.event===e&&meeting.pair.every(id=>targets.some(t=>t.activity&&t.id===id))
}
export const canHelp=(ny,e,time,room,targets)=>promised(ny,e)&&!!e.favor&&atPair(ny,e,time,room,targets)
export function playFavor(ny,e,time,room,targets,n){
 if(!canHelp(ny,e,time,room,targets))return false
 const next=favorStep(e.favor,favorSteps(ny,e),n)
 if(!next)return false
 ny.townFavorSteps??={}
 ny.townFavorSteps[memoryId(e)]=next
 return true
}
export function resetFavor(ny,e,time,room,targets){
 if(!canHelp(ny,e,time,room,targets))return false
 ny.townFavorSteps??={}
 ny.townFavorSteps[memoryId(e)]=[]
 return true
}
export function requestFor(ny,id,time){
 const event=neighborhood(ny,ny?.here)?.meeting?.event
 return event?.request&&event.date===dayOf(ny)&&event.lines[0][0]===id&&time<1090&&
  !promised(ny,event)&&!remembers(ny,event)?event:null
}
export function acceptRequest(ny,id,time){
 const event=requestFor(ny,id,time)
 if(!event)return false
 ny.townPromises??=[]
 ny.townPromises.push(memoryId(event))
 return true
}
export function witness(ny,e,time,room,targets){
 if(!atPair(ny,e,time,room,targets))return false
 if(promised(ny,e)&&e.favor&&!favorReady(ny,e))return false
 ny.townMemories??=[]
 ny.townMemories.push(memoryId(e))
 return true
}
const cache=new WeakMap()
const compare=(a,b)=>a<b?-1:a>b?1:0
const sortEvents=(a,b)=>a.date-b.date||compare(a.key,b.key)||compare(a.district,b.district)
const member=Object.fromEntries(districts.flatMap(d=>townlife[d].cast.map(id=>[id,d])))
export const involved=(event,id)=>event.lines.some(line=>line[0]===id)
export const pairOf=event=>event.lines.map(line=>line[0])

// One fixed seed selects the paths and dates. No draws happen while rendering.
// Replaying this finite history after a farm skip costs no extra work per night.
export function calendar(ny){
 const seed=ny.townSeed??61
 let record=cache.get(ny)
 if(record?.seed===seed)return record
 const all=[],byDistrict={}
 for(const [i,district] of districts.entries()){
  const branch=(Math.floor(seed/2**(i%4))+Math.floor(i/4))%2
  const events=townlife[district].events.flatMap((e,index)=>{
   if(e.path!==undefined&&e.path!==branch)return []
   const date=e.day+(seed+37*i+11*index)%e.spread
   return [{...e,district,index,date,token:district+'-'+index}]
  }).sort(sortEvents)
  byDistrict[district]=events
  all.push(...events)
 }
 record={seed,all:all.sort(sortEvents),byDistrict,states:{}}
 cache.set(ny,record)
 return record
}
// These outings are a projection of the residents' own relationships.
// They happen even when the player never opens the calendar or visits.
function makePlans(people,cast,district,day,seed){
 const e=eventOn(day)
 if(e?.district!==district)return []
 const dates=[],pairs=[],offset=seed+Math.floor((day-1)/120)*11+Math.floor((day-1)/30)*3
 for(const [i,a] of cast.entries())for(let j=i+1;j<cast.length;j++){
  const b=cast[j],kind=people[a].links[b]?.kind
  if(people[a].off||people[b].off||kind==='split')continue
  const priority=['marry','date'].includes(kind)?0:kind?1:2
  dates.push({a,b,rank:priority*49+(i*7+j+offset)%49})
 }
 const place=district==='island'?'cherry':avenues[district].code+'view'
 for(const {a,b} of dates.sort((a,b)=>a.rank-b.rank)){
  if(people[a].outing||people[b].outing)continue
  people[a].outing={place,with:b}
  people[b].outing={place,with:a}
  pairs.push([a,b])
  if(pairs.length===2)break
 }
 return pairs
}
export function neighborhood(ny,district){
 const calendarData=calendar(ny),today=dayOf(ny),data=townlife[district]
 if(!data)return null
 const cached=calendarData.states[district]
 if(cached?.day===today)return cached
 const {cast}=data,people={},history=[],events=calendarData.byDistrict[district]
 for(const id of cast){
  const {home,job}=avenues[district].people[id]
  people[id]={id,home,job,links:{},history:[],items:[]}
 }
 let date=null,meeting=null
 for(const e of events){
  if(e.date>today)break
  history.push(e)
  const [a,b]=pairOf(e)
  for(const [id,other] of [[a,b],[b,a]]){
   people[id].history.push(e)
   if(relationships[e.kind])people[id].links[other]=e
  }
  const p=people[e.actor||a]
  if(e.home)p.home=e.home
  if(e.job){p.job=e.job;p.transfer=e}
  if(e.role)p.role=e.role
  if(e.item)p.items.push(e)
  if(e.date===today){
   date=e
   if(e.off)p.off=e
   if(e.meet)meeting={pair:[a,b],place:e.meet,event:e}
  }
 }
 // Ordinary outings continue after the last written chapter. Never put exes
 // on a date. They can meet as friends only after the reconciliation scene.
 if(!date&&today>=31&&(today+districts.indexOf(district))%7===0){
  const [a,b,c,d]=cast,week=Math.floor(today/7)
  const pair=week%2===0||people[c].links[d]?.kind==='split'?[a,b]:[c,d]
  meeting={pair,place:avenues[district].code+(week%3?'grill':'cafe')}
 }
 if(meeting)for(const id of meeting.pair)people[id].meeting=meeting
 const pairs=makePlans(people,cast,district,today,calendarData.seed)
 return calendarData.states[district]={day:today,district,people,history,date,meeting,pairs,next:events[history.length]}
}
export function residentLife(ny,id){
 return ny&&member[id]?neighborhood(ny,member[id]).people[id]:null
}
export function homeObjects(ny,home){
 const locals=ny&&neighborhood(ny,ny.here)?.people
 if(!locals)return []
 return Object.values(locals).filter(p=>p.home===home).flatMap(p=>p.items)
}
export const atMeeting=(ny,id,time)=>time>=1090&&time<1120?residentLife(ny,id)?.meeting:null

// Preserve the full daily clock and rebuild each walk from its actual stops.
// A job change must not rewrite an unrelated lunch at the old workplace.
export function localRoute(ny,id,base){
 if(!ny||!base)return base?.route
 const p=residentLife(ny,id)
 if(!p)return base.route
 const event=incident(ny),late=event?.actor===id
 if(!late&&!p.off&&!p.meeting&&!p.outing&&base.home===p.home&&base.job===p.job)return base.route
 if(p.route)return p.route
 if(p.off?.kind==='sick')return p.route=[{activity:'home',start:480,end:1261,from:p.home,to:p.home}]
 const legs=base.route.map(r=>{
  if(r.activity!=='home'&&r.activity!=='work')return {...r}
  const home=r.activity==='home'||p.off,to=home?p.home:p.job
  return {...r,activity:home?'home':'work',from:to,to}
 })
 if(late&&!p.off){
  legs[1].end=event.arrival
  legs[1].delay=event.delay
  legs[2].start=event.arrival
 }
 if(p.meeting){
  const last=legs.findLastIndex(r=>r.activity==='work')
  const place=p.meeting.place,end=Math.max(1140,legs.at(-1).start)
  legs.splice(last+1,legs.length,
   {start:legs[last].end,end:1090,activity:'walk'},
   {start:1090,end:1120,activity:'shop',from:place,to:place,meeting:true},
   {start:1120,end,activity:'walk'},
   {...legs.at(-1),start:end})
 }
 if(p.outing){
  const cut=legs.findIndex(r=>r.end>1120),at=legs[cut],place=p.outing.place
  const retain=at.start<1120&&at.activity!=='walk'
  const depart=at.activity==='walk'?at.start:1120
  if(retain)at.end=1120
  legs.splice(cut+Number(retain),legs.length,
   {start:depart,end:1150,activity:'walk'},
   {start:1150,end:1190,activity:'leisure',from:place,to:place,outing:true},
   {start:1190,end:1220,activity:'walk'},
   {start:1220,end:1261,activity:'home',from:p.home,to:p.home})
 }
 for(const [i,leg] of legs.entries()){
  if(leg.activity!=='walk')continue
  leg.from=legs[i-1].to
  leg.to=legs[i+1].to
  if(leg.from===leg.to)leg.activity=legs[i+1].activity
 }
 return p.route=legs
}

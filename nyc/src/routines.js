import {localRoute} from './townlife.js'
import avenues from './avenues.json' with {type:'json'}
import guests from './guests.json' with {type:'json'}
import visits from './visits.json' with {type:'json'}
import {travelling} from './lives.js'
import {awayPhase} from './letters.js'
import {doors} from './rooms.js'
export {avenues,guests}
export const people={},extraDoors={},newCast=[],homes={}
for(const [district,{code,sites,people:locals}] of Object.entries(avenues)){
 for(const [suffix,info] of Object.entries(sites))extraDoors[code+suffix]={info,type:info.type,district,id:code+suffix,person:info.staff,extra:true}
 for(const [id,data] of Object.entries(locals)){
  people[id]={...data,id,district}
  ;(homes[data.home]??=[]).push(id)
  if(extraDoors[data.job])newCast.push(id)
 }
}
// Keep the original roster immutable. A save, never a shared catalog flag,
// determines whether a visitor is in town and which route they follow.
export const cast={...people,...guests}
const localGuest=Object.fromEntries(Object.values(guests).map(p=>[p.district,p]))
export function visitPhase(ny,host){
 const entry=ny?.visits?.[host]
 if(!entry)return 'new'
 const branch=visits[host]?.choices?.[entry.choice]
 if(!branch&&ny.lives?.[host]?.began)return 'during'
 if(travelling(ny,host))return 'travel'
 if(!branch)return entry.nights?'waiting':'meeting'
 return entry.nights?'during':branch.stay?'stayed':awayPhase(ny,host)
}
export function resident(ny,id){
 return !!people[id]||!!guests[id]&&visitPhase(ny,guests[id].host)==='stayed'
}
export function routeFor(id,ny){
 const p=cast[id]
 if(!p?.host)return localRoute(ny,id,p)
 const phase=visitPhase(ny,p.host)
 return phase==='stayed'?p.route:['meeting','during','reunion'].includes(phase)?p.visitRoute:null
}
export function contacts(district,ny){
 const base=Object.keys(avenues[district]?.people||{}),p=localGuest[district]
 if(p&&routeFor(p.id,ny))base.push(p.id)
 return base
}
export function familyAt(ny,id,time){
 const p=guests[id]||guests['guest-'+id]
 if(!p||p.district!==ny.here)return null
 const member=statusAt(p.id,time,ny),host=statusAt(p.host,time,ny)
 if(!member||host?.activity!==member.activity||host.to!==member.to)return null
 const group=member.activity==='eat'?'family':member.activity==='home'?'familyHome':null
 return group?{group,guest:p.id,host:p.host,room:doors[member.to]||member.to}:null
}

export const activity={walk:'在路上',home:'在家',work:'上班',eat:'午餐',shop:'逛街',leisure:'散步'}
export const timeLabel=m=>String(Math.floor(m/60)).padStart(2,'0')+':'+String(Math.floor(m%60)).padStart(2,'0')
export function statusAt(id,time,ny){
 const leg=routeFor(id,ny)?.find(r=>r.start<=time&&time<r.end)
 if(!leg)return null
 const indoor=doors[leg.to]||extraDoors[leg.to]||/^(mh|cp|ts|bk|qn|bx|si)(home|shop|food)$/.test(leg.to)
 return {...leg,outside:leg.activity==='walk'||!indoor,location:leg.to}
}
export function visibleAt(district,room,time,ny){
 const visible=[]
 for(const id of contacts(district,ny)){
  const status=statusAt(id,time,ny)
  if(status&&(status.outside?!room:room===(doors[status.to]||status.to)))visible.push({id,...status})
 }
 return visible
}

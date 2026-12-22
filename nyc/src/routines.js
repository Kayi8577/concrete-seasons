import avenues from './avenues.json' with {type:'json'}
import {doors} from './rooms.js'
export {avenues}
export const people={},extraDoors={},newCast=[],homes={}
for(const [district,{code,sites,people:locals}] of Object.entries(avenues)){
 for(const [suffix,info] of Object.entries(sites))extraDoors[code+suffix]={info,type:info.type,district,id:code+suffix,person:info.staff,extra:true}
 for(const [id,data] of Object.entries(locals)){
  people[id]={...data,id,district}
  ;(homes[data.home]??=[]).push(id)
  if(extraDoors[data.job])newCast.push(id)
 }
}
export const activity={walk:'在路上',home:'在家',work:'上班',eat:'午餐',shop:'逛街',leisure:'散步'}
export const timeLabel=m=>String(Math.floor(m/60)).padStart(2,'0')+':'+String(Math.floor(m%60)).padStart(2,'0')
export function statusAt(id,time){
 const leg=people[id]?.route.find(r=>r.start<=time&&time<r.end)
 if(!leg)return null
 const indoor=doors[leg.to]||extraDoors[leg.to]||/^(mh|cp|ts|bk|qn|bx|si)(home|shop|food)$/.test(leg.to)
 return {...leg,outside:leg.activity==='walk'||!indoor,location:leg.to}
}
export function visibleAt(district,room,time){
 const visible=[]
 for(const id of Object.keys(avenues[district]?.people||{})){
  const status=statusAt(id,time)
  if(status&&(status.outside?!room:room===(doors[status.to]||status.to)))visible.push({id,...status})
 }
 return visible
}

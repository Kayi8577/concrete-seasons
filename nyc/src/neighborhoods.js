import {hasHome,noteTies} from './lives.js'
import {people,extraDoors,newCast,guests,resident} from './routines.js'
import blocks from './blocks.json' with {type:'json'}
export {blocks}
// All names and IDs are shared with the native build. Room IDs match their door.
export const venues={}, residents={}, streetStops={}, businesses={}, blockNames={}, districtLabels={}
export const roles={home:'host',shop:'keeper',food:'chef'}
for(const [district,block] of Object.entries(blocks)){
 const p=block.code
 for(const type of ['home','shop','food','work','view']){
  const id=p+type, info=block[type]
  districtLabels[id]=info.name[0]
  streetStops[id]={district,type,block,info,id}
  if(!roles[type])continue
  const person=p+roles[type]
  venues[id]={...streetStops[id],person}
  residents[person]=venues[id]
  blockNames[person]=info.person[0]
  for(const key of ['a','b']){
   districtLabels[id+key]=info[key][0]
   businesses[id+key]={...venues[id],key}
  }
 }
}
for(const [id,site] of Object.entries(extraDoors)){
 venues[id]=streetStops[id]=site
 districtLabels[id]=site.info.name[0]
 for(const key of ['a','b']){
  districtLabels[id+key]=site.info[key][0]
  businesses[id+key]={...site,key}
 }
}
for(const id of newCast){
 residents[id]=venues[people[id].job]
 blockNames[id]=people[id].name[0]
}
for(const p of Object.values(guests))blockNames[p.id]=p.name[0]
export const modelIds=Object.keys(residents)
export const doorIds=Object.keys(venues)

// Optional for saves written before the district expansion.
export function validLife(ny){
 if(ny.friends!==undefined){
  if(!ny.friends||typeof ny.friends!=='object'||Array.isArray(ny.friends))return false
  for(const [id,n] of Object.entries(ny.friends)){
   if(!(modelIds.includes(id)||guests[id]&&hasHome(ny,guests[id].host))||!ny.done.includes(id)||!Number.isSafeInteger(n)||n<1)return false
  }
 }
 return ny.done.every(id=>{
  if(guests[id])return hasHome(ny,guests[id].host)&&ny.visited.includes(guests[id].district)
  const prop=businesses[id],place=prop||streetStops[id]||residents[id]
  return !place||ny.visited.includes(place.district)&&(!prop||ny.done.includes(prop.id))
 })
}
export const catalog=Object.entries(blocks).flatMap(([district,b])=>[
 {district,id:b.code+'home',key:b.code+'work',name:b.home.item[0],where:b.game.name[0]},
 {district,id:b.code+'shop',key:b.code+'shopb',name:b.shop.item[0],where:b.shop.name[0]}
])
export const collections=ny=>catalog.filter(item=>ny.done.includes(item.key)).map(item=>item.name)
export const purchases=ny=>Object.values(extraDoors).filter(v=>v.type==='shop'&&ny.done.includes(v.id+'b'))
export function mark(ny,id){
 if(ny.done.includes(id))return false
 ny.done.push(id)
 return true
}
export function befriend(ny,id){
 if((residents[id]||guests[id])?.district!==ny.here||!resident(ny,id))return false
 ny.friends??={}
 mark(ny,id)
 ny.friends[id]=(ny.friends[id]||0)+1
 noteTies(ny,id)
 return true
}
export const ingredients={island:'berry',manhattan:'berry',park:'mint',times:'mint',brooklyn:'tomato',queens:'berry',bronx:'tomato',staten:'mint'}
export function order(s,id){
 const v=venues[id],ny=s.ny
 if(!v||v.district!==ny.here||v.type==='home'||!ny.done.includes(id)||ny.cash<v.info.price)return false
 if(v.type==='shop'&&ny.done.includes(id+'b'))return false
 ny.cash-=v.info.price
 mark(ny,id+'b')
 befriend(ny,v.person)
 if(v.type==='food')s.bag[ingredients[v.district]]++
 return true
}
export function completeWork(ny,id,steps){
 const job=streetStops[id]
 if(job?.type!=='work'||job.district!==ny.here||!Array.isArray(steps)||
    steps.length!==job.block.game.order.length||!job.block.game.order.every((k,i)=>steps[i]===k))return false
 if(!mark(ny,id))return false
 ny.cash+=12
 return true
}

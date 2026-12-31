import {supersede,validOffers} from './invitations.js'
import data from './play_dates.json' with {type:'json'}
import {events,eventOn} from './festivals.js'
import {townlife,residentLife,neighborhood} from './townlife.js'
import {yearDays} from './cityCalendar.js'

export const {people:replies,games}=data
export const byKey=Object.fromEntries(events.map(e=>[e.key,e]))
export const districtsByResident=Object.fromEntries(Object.entries(townlife).flatMap(([d,x])=>x.cast.map(id=>[id,d])))
const known=id=>typeof id==='string'&&Object.hasOwn(districtsByResident,id)
const day=ny=>ny.cityDay??1
const MAX=2147483647
const dict=o=>o&&typeof o==='object'&&!Array.isArray(o)
const good=n=>Number.isInteger(n)&&n>=1&&n<=MAX
const score=n=>Number.isInteger(n)&&n>=0&&n<=100
export function occurrence(ny,e){
 const today=day(ny),date=today+(e.day-1-(today-1)%yearDays+yearDays)%yearDays
 return date<=MAX?date:null
}
const projected=(ny,date)=>day(ny)===date?ny:{cityDay:date,townSeed:ny.townSeed}
export const absent=(ny,id,date)=>!!residentLife(projected(ny,date),id)?.off
export const sick=(ny,id,date)=>residentLife(projected(ny,date),id)?.off?.kind==='sick'
export function validPlay(ny){
 const plans=ny.festivalPlans===undefined?{}:ny.festivalPlans
 const best=ny.festivalBest===undefined?{}:ny.festivalBest
 const dates=ny.festivalDates===undefined?[]:ny.festivalDates
 if(!dict(plans)||!dict(best)||!Array.isArray(dates)||dates.length>72)return false
 for(const [key,n] of Object.entries(best)){
  if(!Object.hasOwn(byKey,key)||!score(n)||!ny.visited.includes(byKey[key].district))return false
 }
 const valid=r=>dict(r)&&Object.keys(r).length===2&&known(r.who)&&good(r.day)&&eventOn(r.day)&&!sick(ny,r.who,r.day)
 for(const [key,p] of Object.entries(plans)){
  if(!valid(p)||eventOn(p.day).key!==key||p.day>day(ny)+yearDays-1)return false
 }
 let prev=0
 for(const r of dates){
  if(!valid(r)||r.day<=prev||r.day>day(ny))return false
  const e=eventOn(r.day)
  if(!ny.visited.includes(e.district)||!Object.hasOwn(best,e.key))return false
  if(r.day===day(ny)&&plans[e.key]?.who!==r.who)return false
  prev=r.day
 }
 return validOffers(ny)
}
export function social(ny,e){
 const date=occurrence(ny,e)
 if(!date)return null
 const slot=projected(ny,date),plan=ny.festivalPlans?.[e.key]
 const {pairs}=neighborhood(slot,e.district)
 const history=ny.festivalDates||[],together=history.at(-1)?.day===date
 const booked=plan?.day===date?plan.who:''
 const who=booked&&(together||!absent(ny,booked,date))?booked:''
 const party=[...new Set([who,...pairs.flat()].filter(Boolean))]
 return {date,slot,pairs,party,who,together,best:ny.festivalBest?.[e.key]}
}
export function invite(ny,e,date,who){
 if(!e||!date||occurrence(ny,e)!==date||ny.festivalDates?.at(-1)?.day===date)return false
 if(who===''){
  if(ny.festivalPlans?.[e.key]?.day!==date)return false
  supersede(ny,e,date)
  delete ny.festivalPlans[e.key]
  return true
 }
 if(!known(who)||absent(ny,who,date))return false
 supersede(ny,e,date)
 ny.festivalPlans??={}
 ny.festivalPlans[e.key]={day:date,who}
 return true
}
export function finishGame(ny,date,points,who){
 const e=eventOn(date)
 if(!e||!score(points)||day(ny)!==date||ny.here!==e.district||!ny.visited.includes(ny.here))return false
 const current=social(ny,e)
 if(current.who!==who)return false
 ny.festivalBest??={}
 ny.festivalBest[e.key]=Math.max(current.best??0,points)
 if(who&&!current.together){
  ny.festivalDates??=[]
  ny.festivalDates.push({day:date,who})
  if(ny.festivalDates.length>72)ny.festivalDates.shift()
 }
 return true
}

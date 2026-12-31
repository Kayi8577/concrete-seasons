import catalog from './nyc_events.json' with {type:'json'}
import {yearDays} from './cityCalendar.js'
export const {events}=catalog
const year=yearDays,lastDay=2147483647
const dayOf=ny=>ny.cityDay??1
export const eventOn=day=>events.find(e=>e.day===(day-1)%year+1)
export function nextEvent(ny){
 const day=dayOf(ny),n=(day-1)%year+1
 const e=events.find(e=>e.day>n)||events[0]
 const date=day-n+e.day+(e.day<=n?year:0)
 return date<=lastDay?{e,date}:null
}

// Keep only the date and choice. The first three visits to each celebration
// have different prompts from the host. Later visits fill in missing keepsakes.
function options(e,previous){
 const seen=previous.filter(r=>r.e===e)
 if(seen.length<e.years.length)return {variant:seen.length,choices:[0,1]}
 for(const [variant,script] of e.years.entries()){
  const choices=script.options.map((_,i)=>i).filter(i=>!seen.some(r=>r.variant===variant&&r.choice===i))
  if(choices.length)return {variant,choices}
 }
 return null
}
export function album(ny){
 const entries=ny.festivalAlbum===undefined?[]:ny.festivalAlbum
 if(!Array.isArray(entries)||entries.length>events.length*6)return null
 const result=[]
 let last=0
 for(const r of entries){
  if(!r||typeof r!=='object'||Object.keys(r).length!==2||!Number.isSafeInteger(r.day)||
    r.day<=last||r.day>dayOf(ny)||r.day>lastDay||![0,1].includes(r.choice))return null
  const e=eventOn(r.day)
  if(!e||!ny.visited?.includes(e.district))return null
  const route=options(e,result)
  if(!route?.choices.includes(r.choice))return null
  const {variant}=route
  result.push({...r,e,variant,prize:e.years[variant].options[r.choice]})
  last=r.day
 }
 return result
}
export function occasion(ny){
 const date=dayOf(ny),e=eventOn(date)
 if(!e)return null
 const entries=album(ny)
 if(!entries)return null
 const attended=entries.find(r=>r.day===date)
 return {date,e,attended,route:attended?null:options(e,entries),local:ny.here===e.district}
}
export function participate(ny,day,choice){
 const current=occasion(ny)
 if(!current?.local||!ny.visited.includes(ny.here)||current.date!==day||!current.route?.choices.includes(choice))return false
 ny.festivalAlbum??=[]
 ny.festivalAlbum.push({day,choice})
 return true
}

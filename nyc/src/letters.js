// A household has at most five dated pieces of mail plus one return decision.
// Dates, rather than a growing event queue, keep old saves and long games cheap.
import {affection,progress,decisions} from './decisions.js'
export {affection}
import calendar from './letters.json' with {type:'json'}
import {lifeStatus} from './lives.js'
import {yearDays,seasonDays,visitorStayDays,visitorReturnGapDays} from './cityCalendar.js'
import visits from './visits.json' with {type:'json'}
export const {families,festivals}=calendar
const year=yearDays,stayLength=visitorStayDays,limit=2147483647
export const cityDay=ny=>ny?.cityDay??1
export function dayName(day){
 const d=(day-1)%year
 return '第 '+(1+Math.floor((day-1)/year))+' 年　'+'春夏秋冬'[Math.floor(d/seasonDays)]+' '+(d%seasonDays+1)+' 日'
}
export function departed(ny,host){
 const v=ny?.visits?.[host]
 return v?.nights===0&&visits[host]?.choices?.[v.choice]?.stay===false
}
const departure=(ny,id)=>ny.correspondence?.[id]?.departed??cityDay(ny)
const dates=Object.fromEntries(Object.entries(families).map(([id,p])=>[id,[
 {day:p.birthdayDay,type:'birthday'},
 ...festivals.filter(f=>p.festivalDays.includes(f.day)).map(f=>({...f,type:'festival'}))
]]))
export function earn(ny,id,n=1){
 ny.outreach??={}
 const record=ny.outreach[id]??={points:0}
 record.points=Math.min(10,record.points+n)
 return record
}
// An invitation only changes the visit and mail delivery in its own year.
export function festivalOptions(from,day){
 const first=Math.max(day+1,from+visitorReturnGapDays)
 return festivals.map(f=>{
  const start=first+(year+f.day-1-(first-1)%year)%year
  return {...f,type:'festival',start,end:start+stayLength,invited:true}
 }).filter(f=>f.start<=limit).sort((a,b)=>a.start-b.start)
}
export function festivalAt(start){
 const f=festivals.find(f=>f.day===1+(start-1)%year)
 return f?{...f,type:'festival',start,end:start+stayLength,invited:true}:null
}
function invitation(ny,id,day){
 const last=ny.outreach?.[id]?.invite?.event
 return last>day?festivalAt(last):null
}
export function occasion(ny,id,from,day){
 if(day<from+visitorReturnGapDays)return null
 const invites=ny.outreach?.[id]?.invites
 if(Array.isArray(invites)){
  for(let i=0;i<stayLength;i++)if(invites.includes(day-i))return festivalAt(day-i)
 }
 const today=1+(day-1)%year
 for(const date of dates[id]){
  const elapsed=(today-date.day+year)%year,start=day-elapsed
  if(elapsed<stayLength&&start>=from+visitorReturnGapDays)return {...date,start,end:start+stayLength}
 }
 return null
}
function upcoming(id,from,day,invited){
 const first=Math.max(day+1,from+visitorReturnGapDays)
 let next=invited
 for(const date of dates[id]){
  const start=first+(year+date.day-1-(first-1)%year)%year
  if(!next||start<next.start)next={...date,start,end:start+stayLength}
 }
 return next
}
export function awayPhase(ny,id){
 if(ny.correspondence?.[id]?.decision?.stay)return 'stayed'
 return occasion(ny,id,departure(ny,id),cityDay(ny))?'reunion':'left'
}
export function returnPlan(ny,id){
 if(!departed(ny,id))return null
 const from=departure(ny,id),day=cityDay(ny),decision=ny.correspondence?.[id]?.decision
 const settled=!!decision?.stay
 const event=settled?null:occasion(ny,id,from,day)
 const invited=settled?null:invitation(ny,id,day)
 return {day,from,settled,event,invited,decided:!!event&&event.start===decision?.event,decision,
  next:settled?null:upcoming(id,from,day,invited)}
}
export function advanceMail(ny,nights){
 const today=cityDay(ny)
 const next=Math.min(limit,today+nights)
 // v50 has the original choice and remaining nights but no departure date.
 // Its first recorded day starts the new correspondence, even on a long save.
 for(const [host,v] of Object.entries(ny.visits||{})){
  if(visits[host].choices[v.choice]?.stay!==false||today+v.nights>next)continue
  ny.correspondence??={}
  ny.correspondence[host]??={departed:today+v.nights}
 }
 ny.cityDay=next
}

function timing(id,key,from){
 const phone=key[0]==='c',slot=Number(key[1]),set=phone?families[id].calls:families[id].letters
 return {phone,item:set[slot],first:from+(phone?3:1)+10*slot,interval:10*set.length}
}
const delivery=(ny,id,from,day)=>occasion(ny,id,from,day)?.end??day
export function messages(ny,id){
 const plan=returnPlan(ny,id)
 if(!plan)return []
 const {from,day,decision,settled}=plan
 const until=settled?decision.day:day
 const slots=ny.correspondence?.[id]?.read||{}
 const entries=[]
 for(const key of ['l0','l1','l2','c0','c1']){
  const {first,interval,item,phone}=timing(id,key,from)
  if(until<first)continue
  let due=first+interval*Math.floor((until-first)/interval)
  // If the sender is here in person, keep the previous issue until they leave.
  if(delivery(ny,id,from,due)>until)due-=interval
  if(due<first)continue
  const date=delivery(ny,id,from,due),read=slots[key]?.date===date
  entries.push({id,key,item,date,phone,read,answer:read?slots[key].answer:undefined})
 }
 return entries.sort((a,b)=>b.date-a.date)
}
export function mailPlan(ny,id){
 return returnPlan(ny,id)||(lifeStatus(ny,id)?{settled:true,day:cityDay(ny),event:null,next:null}:null)
}
export function mailbox(ny){
 return Object.keys(families).filter(id=>mailPlan(ny,id)).map(id=>{
  const entries=messages(ny,id)
  const life=lifeStatus(ny,id)
  return {id,entries,life,plan:mailPlan(ny,id),unread:entries.filter(m=>!m.read).length+(life?.postcard&&!life.postcard.read?1:0)}
 })
}
export function fileMessage(ny,id,key,date,answer){
 const item=messages(ny,id).find(m=>m.key===key&&m.date===date)
 if(!item||item.read||(item.phone?![0,1].includes(answer):answer!==undefined))return false
 const entry=ny.correspondence[id]
 entry.read??={}
 entry.read[key]=item.phone?{date,answer}:{date}
 if(item.phone&&!entry.decision?.stay)earn(ny,id)
 return true
}
export function decideReturn(ny,id,event,stay){
 const plan=returnPlan(ny,id)
 if(!plan?.event||plan.decided||plan.event.start!==event||typeof stay!=='boolean')return false
 if(stay&&!progress(ny,id,plan.day).ready)return false
 ny.correspondence[id].decision={event,day:plan.day,stay}
 return true
}

const record=v=>v&&typeof v==='object'&&!Array.isArray(v)
const validDay=n=>Number.isSafeInteger(n)&&n>=1&&n<=limit
const keys=v=>Object.keys(v).sort().join()
// Before personal arrangements, moves were recorded without a plan. Never
// re-decide those moves. Check new decisions against the day of the move.
export function validPlans(ny){
 if(ny.plans===undefined)return true
 if(!record(ny.plans))return false
 for(const [id,plan] of Object.entries(ny.plans)){
  if(!Object.hasOwn(decisions,id)||!record(plan)||keys(plan)!=='choice,day,event'||
     ![0,1].includes(plan.choice)||!validDay(plan.event)||!validDay(plan.day)||plan.day>cityDay(ny))return false
  const entry=ny.correspondence?.[id]
  if(!entry||occasion(ny,id,entry.departed,plan.day)?.start!==plan.event)return false
  const decision=entry.decision
  if(decision?.event===plan.event&&decision.day<plan.day)return false
  if(decision?.stay&&!progress(ny,id,decision.day).ready)return false
 }
 return true
}
export function validLetters(ny){
 if(!validDay(cityDay(ny))||ny.cityDay===null)return false
 if(ny.correspondence===undefined)return true
 if(!record(ny.correspondence))return false
 return Object.entries(ny.correspondence).every(([id,entry])=>{
  if(!Object.hasOwn(families,id)||!departed(ny,id)||!record(entry)||
     !Object.keys(entry).every(k=>['departed','decision','read'].includes(k)))return false
  const {departed:from,decision,read}=entry
  if(!validDay(from)||from>cityDay(ny))return false
  if(decision!==undefined){
   if(!record(decision)||keys(decision)!=='day,event,stay'||typeof decision.stay!=='boolean'||
      !validDay(decision.day)||decision.day>cityDay(ny)||!validDay(decision.event)||
      occasion(ny,id,from,decision.day)?.start!==decision.event)return false
  }
  if(read===undefined)return true
  if(!record(read))return false
  const until=decision?.stay?decision.day:cityDay(ny)
  return Object.entries(read).every(([key,stamp])=>{
   if(!/^(l[012]|c[01])$/.test(key)||!record(stamp)||!validDay(stamp.date)||stamp.date>until)return false
   const {first,interval,phone}=timing(id,key,from)
   if(phone?keys(stamp)!=='answer,date'||![0,1].includes(stamp.answer):keys(stamp)!=='date')return false
   const age=stamp.date-first
   return age>=0&&delivery(ny,id,from,stamp.date-age%interval)===stamp.date
  })
 })
}

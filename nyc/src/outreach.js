import {trackChat,travelling} from './lives.js'
import content from './outreach.json' with {type:'json'}
import {cityDay,earn,occasion,returnPlan,festivalAt,festivalOptions} from './letters.js'
import {people,visitPhase} from './routines.js'
import {visitorReturnGapDays,visitorStayDays} from './cityCalendar.js'

export const {gifts,families:contacts}=content
export const media=['letter','call','gift','invite']
export const noteLimit=120
const day=n=>Number.isSafeInteger(n)&&n>=1&&n<=2147483647
const record=o=>!!o&&typeof o==='object'&&!Array.isArray(o)
const exact=(o,keys)=>record(o)&&Object.keys(o).sort().join()===keys
const index=n=>n===0||n===1
function validNote(s){
 return typeof s==='string'&&s.length<=2*noteLimit&&[...s].length<=noteLimit&&
  !/[\u0000-\u0009\u000b-\u001f\u007f\ud800-\udfff]/u.test(s)
}
function validItem(kind,item){
 if(!record(item)||!day(item.day))return false
 switch(kind){
  case 'letter':return exact(item,'day,index,note')&&index(item.index)&&validNote(item.note)
  case 'call':return exact(item,'choice,day,index')&&index(item.index)&&index(item.choice)
  case 'gift':return exact(item,'day,index')&&Number.isInteger(item.index)&&!!gifts[item.index]
  case 'invite':return exact(item,'day,event')&&day(item.event)&&item.event>item.day&&!!festivalAt(item.event)
  default:return false
 }
}

export function canSend(ny,id,kind){
 if(!Object.hasOwn(contacts,id)||!media.includes(kind))return false
 if(travelling(ny,id))return kind!=='invite'&&ny.lives[id].sent?.[kind]?.day!==cityDay(ny)
 const plan=returnPlan(ny,id)
 return !!plan&&!plan.settled&&!plan.event&&ny.outreach?.[id]?.[kind]?.day!==plan.day&&
  !(kind==='invite'&&plan.invited)
}
// All checks happen again at confirmation, before charging or awarding points.
// The same object is also used for the read-only copy in the sent folder.
export function send(ny,id,kind,item){
 if(!canSend(ny,id,kind)||!validItem(kind,item)||item.day!==cityDay(ny))return false
 const plan=returnPlan(ny,id)
 if(kind==='invite'&&!festivalOptions(plan.from,plan.day).some(f=>f.start===item.event))return false
 let points=1
 if(kind==='gift'){
  const cost=gifts[item.index].cost
  if(!Number.isSafeInteger(ny.cash)||ny.cash<cost)return false
  ny.cash-=cost
  if(contacts[id].favorite===item.index)points=2
 }
 if(travelling(ny,id)){
  const sent=ny.lives[id].sent??={points:0}
  sent.points=Math.min(10,sent.points+points)
  sent[kind]={...item}
  return true
 }
 // Saves made before the street calendar existed have no departure stamp.
 ny.correspondence??={}
 ny.correspondence[id]??={departed:plan.from}
 const history=earn(ny,id,points)
 history[kind]={...item}
 if(kind==='invite')(history.invites??=[]).push(item.event)
 return true
}

export function rememberChat(ny,id){
 if(!Object.hasOwn(contacts,id)||people[id].district!==ny.here||
    !['meeting','during','reunion'].includes(visitPhase(ny,id)))return false
 const today=cityDay(ny)
 if(ny.outreach?.[id]?.chat?.day===today)return false
 earn(ny,id).chat={day:today}
 trackChat(ny,id)
 return true
}

export function sentItems(ny,id){
 const history=ny.outreach?.[id],trip=ny.lives?.[id]?.sent
 return media.filter(kind=>history?.[kind]).map(kind=>({kind,item:history[kind]}))
  .concat(media.filter(kind=>trip?.[kind]).map(kind=>({kind,item:trip[kind],trip:true})))
  .sort((a,b)=>b.item.day-a.item.day)
}

export function validOutreach(ny){
 for(const [id,v] of Object.entries(ny.lives||{})){
  const h=v?.sent
  if(h===undefined)continue
  if(!Object.hasOwn(contacts,id)||!record(h)||!Number.isInteger(h.points)||h.points>10)return false
  let minimum=0
  for(const [kind,item] of Object.entries(h)){
   if(kind==='points')continue
   if(kind==='invite'||!validItem(kind,item)||item.day>cityDay(ny)||!travelling(ny,id,item.day))return false
   minimum+=kind==='gift'&&item.index===contacts[id].favorite?2:1
  }
  if(!minimum||h.points<minimum)return false
 }
 if(ny.outreach===undefined)return true
 if(!record(ny.outreach))return false
 for(const [id,h] of Object.entries(ny.outreach)){
  if(!Object.hasOwn(contacts,id)||!ny.visits?.[id]||!record(h)||!Number.isInteger(h.points)||
     h.points<1||h.points>10||Object.keys(h).some(k=>!['points','chat','invites',...media].includes(k)))return false
  const plan=returnPlan(ny,id)
  const until=plan?.settled?plan.decision.day:cityDay(ny)
  if(h.chat!==undefined&&(!exact(h.chat,'day')||!day(h.chat.day)||h.chat.day>until||visitPhase(ny,id)==='waiting'))return false
  if(h.invites!==undefined||h.invite!==undefined){
   if(!plan||!Array.isArray(h.invites)||!h.invites.length||!validItem('invite',h.invite)||
      h.invites.at(-1)!==h.invite.event)return false
   let earliest=plan.from+visitorReturnGapDays
   for(const start of h.invites){
    if(!day(start)||!festivalAt(start)||start<earliest)return false
    if(start!==h.invite.event&&start+visitorStayDays>h.invite.day)return false
    earliest=start+visitorReturnGapDays
   }
   if(!festivalOptions(plan.from,h.invite.day).some(f=>f.start===h.invite.event))return false
  }
  let minimum=(h.chat?1:0)+(h.invites?.length||0)
  for(const kind of media){
   const item=h[kind]
   if(item===undefined)continue
   if(kind!=='invite')minimum++
   if(kind==='gift'&&item?.index===contacts[id].favorite)minimum++
   if(!plan||!ny.correspondence?.[id]||!validItem(kind,item)||item.day>until||
      item.day<plan.from||occasion(ny,id,plan.from,item.day))return false
  }
  if(h.points<Math.min(10,minimum))return false
 }
 return true
}

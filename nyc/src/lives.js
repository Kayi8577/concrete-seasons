import visits from './visits.json' with {type:'json'}
import lives from './lives.json' with {type:'json'}
import {yearDays,seasonOf} from './cityCalendar.js'
export {lives}
const year=yearDays
const today=ny=>ny.cityDay??1
const day=n=>Number.isSafeInteger(n)&&n>0&&n<=2147483647
const dict=o=>o&&typeof o==='object'&&!Array.isArray(o)
const season=seasonOf

// The answer the player suggested and the choice made by the visitor are
// independent. Old saves with an actual choice never enter this trial.
export function beginTrial(ny,id,advice){
 const began=today(ny),prior=ny.outreach?.[id]?.chat?.day
 ny.lives??={}
 ny.lives[id]={advice,began,chats:prior?[prior]:[],reason:'',anchor:0}
 ny.visits[id]={nights:visits[id].duration}
}
export function trackChat(ny,id){
 const trial=ny.lives?.[id]
 if(trial?.began&&!trial.reason&&!trial.chats.includes(today(ny)))trial.chats.push(today(ny))
}
function verdict(id,due,chats,support){
 const data=lives[id]
 if(season(due)===data.awaySeason)return 'blocked'
 if(season(due)===data.homeSeason)return 'favored'
 const familiar=chats>=1&&support,regular=chats>=2
 const close=data.style==='time'?regular:data.style==='family'?familiar:familiar||regular
 return close?'rooted':'unready'
}
export function trialHint(ny,id){
 const d=lives[id],due=ny.lives[id].began+visits[id].duration
 return d.hints[season(due)===d.awaySeason?'away':season(due)===d.homeSeason?'here':'open']
}
const stays=reason=>reason==='favored'||reason==='rooted'
export function hasHome(ny,id){
 const v=ny?.visits?.[id]
 return v?.nights===0&&!!(visits[id]?.choices?.[v.choice]?.stay||ny.correspondence?.[id]?.decision?.stay)
}
function localTies(ny,id){
 const guest='guest-'+id
 return (ny.friends?.[guest]||0)>=lives[id].bond||(ny.personal?.[guest]||0)>=lives[id].chapters
}
// Remember when local ties first changed the answer to a job offer. A friendship
// formed after returning must not erase an earlier trip or its correspondence.
export function noteTies(ny,guest){
 if(!guest.startsWith('guest-'))return
 const id=guest.slice(6),record=ny.lives?.[id]
 if(record?.anchor&&!record.rootedAt&&localTies(ny,id))record.rootedAt=today(ny)
}
export function moveIn(ny,id,anchor=today(ny)){
 ny.lives??={}
 const record=ny.lives[id]??={}
 if(record.anchor){
  // Old saves may be partway through a later year. Finish that itinerary
  // and preserve already posted letters, but never queue another copy.
  record.lastCycle??=Math.floor((today(ny)-record.anchor)/year)
  return
 }
 record.anchor=anchor
 record.lastCycle=0
 record.extension=extended(id)
 if(localTies(ny,id))record.rootedAt=anchor
}
export function adoptResidents(ny){
 for(const id of Object.keys(ny.visits||{}))if(hasHome(ny,id))moveIn(ny,id)
}
// Called before decrementing nights. Resolve on the actual due date even if a
// farm sleep or another family's wait crosses a season (or several years).
export function advanceLives(ny,nights){
 const now=today(ny),end=Math.min(2147483647,now+nights)
 adoptResidents(ny)
 for(const [id,v] of Object.entries(ny.visits||{})){
  const due=now+v.nights
  if(!v.nights||due>end)continue
  const record=ny.lives?.[id]
  if(record?.began&&!record.reason){
   record.support=!!ny.friends?.[id]
   record.reason=verdict(id,due,record.chats.length,record.support)
   v.choice=visits[id].choices.findIndex(c=>c.stay===stays(record.reason))
  }
  if(visits[id].choices[v.choice]?.stay)moveIn(ny,id,due)
 }
}
const extended=id=>['mhcook','tshost','qnkeeper','siseller'].includes(id)?year:0
const span=(record,item,index)=>item.duration+(index===1?record.extension||0:0)
const lastCycle=(r,n)=>r.lastCycle??Math.floor((n-r.anchor)/year)
function leaves(record,index,start){
 return index===0||!record.rootedAt||record.rootedAt>start
}
function windowAt(ny,id,n){
 const record=ny.lives?.[id]
 if(!day(record?.anchor)||!lives[id]||n<record.anchor)return null
 const cycle=Math.min(lastCycle(record,n),Math.floor((n-record.anchor)/year))
 const base=record.anchor+cycle*year
 for(const [index,item] of lives[id].episodes.entries()){
  const start=base+item.offset,end=start+(leaves(record,index,start)?span(record,item,index):item.duration)
  if(n>=start-3&&n<end){
   const notice=n<start,away=!notice&&leaves(record,index,start)
   return {index,item,start,end,notice,away}
  }
 }
 return null
}
export function travelling(ny,id,n=today(ny)){return !!windowAt(ny,id,n)?.away}

// Find the most recent actual trip, even after many years without a visit.
// Preserve dates from old saves without expanding a queue for every past year.
function mostRecent(record,id,n){
 let last=null
 for(const [index,item] of lives[id].episodes.entries()){
  const first=record.anchor+item.offset
  const until=index===1&&record.rootedAt?Math.min(n,record.rootedAt-1):n
  if(until<first)continue
  const start=first+year*Math.min(lastCycle(record,n),Math.floor((until-first)/year))
  if(!last||start>last.start)last={index,item,start,end:start+span(record,item,index)}
 }
 return last
}
export function lifeStatus(ny,id){
 const record=ny.lives?.[id],n=today(ny)
 if(!record?.anchor||!hasHome(ny,id))return null
 const upcoming=windowAt(ny,id,n),last=mostRecent(record,id,n)
 const card=mostRecent(record,id,n-1)
 const postcard=card&&{...card,date:card.start+1,read:record.read===card.start+1}
 const base=record.anchor+year*lastCycle(record,n)
 const next=lives[id].episodes.find(item=>base+item.offset-3>n)
 const nextNotice=next?base+next.offset-3:0
 if(upcoming){
  const phase=upcoming.notice?'notice':upcoming.away?'travel':'declined'
  return {...upcoming,phase,postcard,day:n,target:upcoming.notice?upcoming.start:upcoming.away?upcoming.end:nextNotice}
 }
 const recent=last&&n>=last.end&&n<last.end+3
 return {phase:recent?'home':'local',item:recent?last.item:null,day:n,postcard,target:nextNotice}
}
export function readPostcard(ny,id,date){
 const card=lifeStatus(ny,id)?.postcard
 if(!card||card.read||card.date!==date)return false
 ny.lives[id].read=date
 return true
}

export function validLives(ny){
 if(ny.lives===undefined)return true
 if(!dict(ny.lives))return false
 const now=today(ny)
 for(const [id,r] of Object.entries(ny.lives)){
  const v=ny.visits?.[id]
  if(!Object.hasOwn(lives,id)||!dict(v)||!dict(r)||!Object.hasOwn(r,'anchor'))return false
  const fields=['anchor','rootedAt','read','sent']
  if(r.anchor)fields.push('lastCycle','extension')
  if(r.began!==undefined){
   fields.push('advice','began','chats','reason')
   const due=r.began+visits[id].duration
   if(!day(r.began)||r.began>now||![0,1].includes(r.advice)||!Array.isArray(r.chats)||
      r.chats.length>visits[id].duration+1||r.chats.some((d,i)=>!day(d)||d>now||d>=due||
       (i>0&&(d<=r.chats[i-1]||d<r.began))))return false
   const latest=r.chats.at(-1)??0,chat=ny.outreach?.[id]?.chat?.day??0
   if(chat<latest||(chat<due&&chat!==latest)||(r.support&&!(ny.friends?.[id]>0)))return false
   if(due>now){
    if(r.reason!==''||v.choice!==undefined||v.nights!==due-now||r.anchor!==0)return false
   }else{
    fields.push('support')
    if(typeof r.support!=='boolean'||v.nights!==0||r.reason!==verdict(id,due,r.chats.length,r.support)||
       visits[id].choices[v.choice]?.stay!==stays(r.reason))return false
    if(stays(r.reason)?r.anchor!==due:ny.correspondence?.[id]?.departed!==due)return false
   }
  }else if(!r.anchor)return false
  if(Object.keys(r).some(k=>!fields.includes(k)))return false
  if(!r.anchor){
   if(r.anchor!==0||hasHome(ny,id)||'sent'in r||'rootedAt'in r||'read'in r)return false
   continue
  }
  if(!day(r.anchor)||r.anchor>now||!hasHome(ny,id))return false
  if(r.lastCycle!==undefined&&(!Number.isSafeInteger(r.lastCycle)||r.lastCycle<0||r.lastCycle>Math.floor((now-r.anchor)/year)))return false
  if(r.extension!==undefined&&(![0,extended(id)].includes(r.extension)||r.lastCycle!==0))return false
  const move=ny.correspondence?.[id]?.decision
  if(move?.stay&&r.anchor<move.day)return false
  if((r.rootedAt!==undefined)!==localTies(ny,id))return false
  if(r.rootedAt!==undefined&&(!day(r.rootedAt)||r.rootedAt<r.anchor||r.rootedAt>now||travelling(ny,id,r.rootedAt)))return false
  if(r.read!==undefined&&(!day(r.read)||r.read>now||windowAt(ny,id,r.read)?.start!==r.read-1||!travelling(ny,id,r.read)))return false
 }
 return true
}

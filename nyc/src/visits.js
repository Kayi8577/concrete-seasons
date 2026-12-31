import {beginTrial,advanceLives,moveIn,validLives} from './lives.js'
import {validOutreach} from './outreach.js'
import visits from './visits.json' with {type:'json'}
import {people,statusAt,visitPhase,familyAt} from './routines.js'
import {advanceMail,validLetters,validPlans,returnPlan,decideReturn,cityDay} from './letters.js'
export {visits}

export function suggestedTopic(id,activity){
 if(['mina','theo','mhkeeper','qnseller'].includes(id))return -1
 return activity==='home'?0:activity==='work'?1:2
}

// Each household counts nights independently. A missed arrival waits for
// the player. Only finishing a response starts the second countdown.
export function visitStatus(ny,id){
 if(!Object.hasOwn(visits,id))return null
 const story=visits[id],entry=ny.visits?.[id]
 const nights=entry?.nights,branch=story.choices[entry?.choice]
 const phase=visitPhase(ny,id)
 const label=({new:'遠方的消息',waiting:'再過 '+nights+' 晚抵達',meeting:'已抵達',
  during:'再過 '+nights+' 晚'+(branch?'有新消息':'會告訴你決定'),travel:'暫時在外地',stayed:'留下來了',reunion:'回家探親',left:'再次啟程'})[phase]
 return {story,phase,branch,nights,label,plan:returnPlan(ny,id),here:['meeting','during','stayed','reunion'].includes(phase)}
}
export function guestAtHome(s,id,room){
 const pair=familyAt(s.ny,id,s.time)
 return pair?.group==='familyHome'&&pair.room===room
}
export function recordVisit(s,id,room,choice){
 const visit=visitStatus(s.ny,id)
 if(!visit||people[id].district!==s.ny.here)return false
 const leg=statusAt(id,s.time,s.ny)
 if(!leg||(leg.outside?!!room:leg.to!==room))return false
 if(choice===undefined){
  if(visit.phase!=='new')return false
  s.ny.visits??={}
  s.ny.visits[id]={nights:visit.story.delay}
 }else{
  if(visit.phase!=='meeting'||![0,1].includes(choice)||!guestAtHome(s,id,room))return false
  beginTrial(s.ny,id,choice)
 }
 return true
}
export function recordPlan(s,id,room,event,day,choice){
 if(!Object.hasOwn(visits,id)||s.ny.plans?.[id]||![0,1].includes(choice)||!guestAtHome(s,id,room))return false
 const visit=returnPlan(s.ny,id)
 if(!visit?.event||visit.decided||visit.event.start!==event||visit.day!==day)return false
 s.ny.plans??={}
 s.ny.plans[id]={day,event,choice}
 return true
}
export function recordReturn(s,id,room,event,stay){
 if(!Object.hasOwn(visits,id)||!guestAtHome(s,id,room))return false
 if(!decideReturn(s.ny,id,event,stay))return false
 if(stay)moveIn(s.ny,id)
 return true
}
export function cityNight(ny,nights=1){
 if(!ny||!Number.isInteger(nights)||nights<1||nights>2147483647)return
 advanceLives(ny,nights)
 advanceMail(ny,nights)
 for(const arc of Object.values(ny.chapters||{}))if(arc.stage===2)arc.waiting=false
 for(const entry of Object.values(ny.visits||{}))entry.nights=Math.max(0,entry.nights-nights)
}
// A linked farm is paused during the radio chapter. Count only nights spent
// back on the farm since the last entry, without advancing the rooftop crops.
export function syncFarmDay(ny,day){
 if(!Number.isSafeInteger(day)||day<1||day>2147483647)return
 if(ny.farmDay!==undefined&&day>ny.farmDay)cityNight(ny,day-ny.farmDay)
 if(ny.cityDay===undefined&&!ny.farmDay)ny.cityDay=day
 ny.farmDay=day
}
export function validVisits(ny){
 if(ny.farmDay!==undefined&&(!Number.isSafeInteger(ny.farmDay)||ny.farmDay<1||ny.farmDay>2147483647))return false
 if(!validLives(ny)||!validLetters(ny)||!validOutreach(ny)||!validPlans(ny))return false
 if(ny.visits===undefined)return true
 const dict=o=>o&&typeof o==='object'&&!Array.isArray(o)
 if(!dict(ny.visits))return false
 return Object.entries(ny.visits).every(([id,e])=>{
  if(!Object.hasOwn(visits,id)||!ny.visited.includes(people[id].district)||!dict(e)||!Number.isInteger(e.nights)||e.nights<0)return false
  const keys=Object.keys(e).sort().join()
  if(keys==='nights')return e.nights<=(ny.lives?.[id]?.began?visits[id].duration:visits[id].delay)
  return keys==='choice,nights'&&[0,1].includes(e.choice)&&e.nights<=visits[id].duration
 })
}

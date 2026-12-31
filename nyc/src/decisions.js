import stories from './decisions.json' with {type:'json'}
import {seasonOf} from './cityCalendar.js'
export {stories as decisions}

export function affection(ny,id){
 const personal=ny.outreach?.[id]?.points||0
 const family=Math.min(ny.friends?.[id]||0,2)
 return {personal,family,total:Math.min(10,personal+family)}
}

// An agreement can span several visits. Compare dates, not a counter of visits:
// a skipped reunion or a future booking must not undo an earlier fulfilled one.
export function progress(ny,id,day){
 const story=stories[id],plan=ny.plans?.[id],bond=affection(ny,id)
 if(!plan)return {story,bond,ready:false}
 const move=ny.correspondence?.[id]?.decision
 if(move?.stay)day=move.day
 const route=story.routes[plan.choice],history=ny.outreach?.[id]||{}
 const season=seasonOf(day)
 const inSeason=!route.seasons.length||route.seasons.includes(season)
 const later=route.later&&day<plan.event+3
 let done=false
 switch(route.need){
  case 'none':done=true;break
  case 'chat':case 'letter':case 'call':{
   const when=history[route.need]?.day
   done=when<=day&&(!route.later||when>plan.day)
   break
  }
  case 'invite':done=!!history.invites?.some(event=>event<=day&&(!route.later||event>plan.event));break
  case 'family':done=bond.family>=1;break
 }
 const obligation=later||!inSeason||!done
 const ready=plan.day<=day&&!obligation&&bond.total>=story.min
 return {story,plan,route,bond,inSeason,later,done,obligation,ready,
  reply:ready?route.result:obligation?route.reason:story.trust}
}

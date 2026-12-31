import commute from './commute.json' with {type:'json'}
import avenues from './avenues.json' with {type:'json'}
export const {cards,chats}=commute
export const chatTimes=[480,720,1080]
export const incidentDay=index=>2+Math.floor(index*23/4)

// Sparse rush hours drift relative to both city years and weekly outings.
// A service problem can recur. The same personal conversation cannot.
export function incident(ny){
 const day=ny?.cityDay??1
 if(day<2)return null
 const k=Math.floor(((day-2)*4+3)/23)
 if(incidentDay(k)!==day)return null
 const card=cards[k%cards.length],actor=card.lines[0][0]
 const route=avenues[card.district].people[actor].route
 return {...card,day,actor,personal:k<cards.length,depart:route[1].start,arrival:route[2].start+card.delay}
}
export function activeDelay(card,time){
 return card&&time>=480&&time<card.end?Math.min(card.delay,card.end-Math.floor(time)):0
}
export function preview(base,ny,time,detour=false){
 if(!base)return null
 const card=incident(ny)
 const hit=card&&base.mode===card.mode&&(base.from===card.district||base.to===card.district)
 const wait=hit?activeDelay(card,time):0
 const alternative=!!wait&&card.extra<wait
 if(detour&&!alternative)return null
 const delay=detour?card.extra:wait
 return {...base,detour,alternative,delay,minutes:base.minutes+delay,alert:wait?card:null}
}
export function commuteGreeting(ny,id,time){
 const event=incident(ny)
 if(event?.personal&&event.actor===id&&time>=event.arrival)return event.lines[2].slice(1)
 return null
}
export const corridor={queens:'times',times:'queens',island:'manhattan',staten:'manhattan',brooklyn:'manhattan',manhattan:'brooklyn',park:'bronx',bronx:'manhattan'}
export const threadTimes=c=>c.mode?[c.depart,c.depart,c.arrival]:chatTimes
export function visibleMessages(c,day,time){
 if(c.mode&&!c.personal)return []
 const times=threadTimes(c)
 return c.lines.filter((_,i)=>c.day<day||(c.day===day&&time>=times[i]))
}
export function threads(ny){
 const today=ny?.cityDay??1
 const oldTrips=cards.flatMap((_,k)=>incidentDay(k)<today?[incident({cityDay:incidentDay(k)})]:[])
 return [...oldTrips,...chats.filter(c=>c.day<=today)].sort((a,b)=>b.day-a.day)
}

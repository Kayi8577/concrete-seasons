import catalog from './invitations.json' with {type:'json'}
import {eventOn} from './festivals.js'
import {townlife,residentLife} from './townlife.js'
import {playRule,yearDays,festivalOfferWindowDays,declinedOfferPauseDays} from './cityCalendar.js'

export const invitations=catalog.people
const ids=Object.keys(invitations).sort()
const district=Object.fromEntries(Object.entries(townlife).flatMap(([d,t])=>t.cast.map(id=>[id,d])))
const MAX=2147483647
const dayOf=ny=>ny.cityDay??1
const slot=(ny,day)=>day===dayOf(ny)?ny:{cityDay:day,townSeed:ny.townSeed}
const partner=p=>Object.values(p.links).some(l=>l.kind==='marry'||l.kind==='date')
const intimate=(event,id,then,now)=>!!playRule(event.key)?.privateDate&&!catalog.partnered.includes(id)&&
 !then.outing&&!partner(then)&&!partner(now)

// One invitation can reach the player at a time. Keep predictions free of
// writes. Opening the message fixes its sender and tone even across reloads.
export function incoming(s){
 const ny=s.ny
 if(!ny)return null
 const today=dayOf(ny)
 let day=today,event
 for(;day<=Math.min(MAX,today+festivalOfferWindowDays);day++){
  event=eventOn(day)
  if(event)break
 }
 if(!event||ny.festivalPlans?.[event.key]?.day===day||ny.festivalDates?.at(-1)?.day===day)return null
 const offers=ny.festivalOffers||{},saved=offers[event.key]
 if(saved?.day===day)return saved.status==='later'?{...saved,event}:null
 const future=slot(ny,day),seed=ny.townSeed??61
 let winner=null,best=-1
 const pause=new Set(Object.values(offers).filter(o=>o.status==='no'&&o.day<day&&day-o.day<=declinedOfferPauseDays).map(o=>o.who))
 for(const [i,who] of ids.entries()){
  if(pause.has(who))continue
  const h=Math.min(12,ny.friends?.[who]||s.bonds?.[who]||0)
  const m=Math.min(3,(ny.festivalDates||[]).filter(d=>d.who===who&&d.day<day).length)
  // A newcomer first meets people in person and learns part of their story.
  // The opening day belongs to the player, not a guaranteed invitation.
  const known=ny.intro?.done&&ny.intro.met.includes(who)&&h>=3&&(ny.personal?.[who]||0)>0
  if(day<21||!known)continue
  const life=residentLife(future,who),now=residentLife(ny,who)
  if(life.off||now.off)continue
  const voice=invitations[who],fav=event.key===voice.favorite
  const r=(seed*13+day*17+(i+3)*31+i*i*7+Math.floor((day-1)/yearDays)*11)%101
  const romantic=h+m>=voice.nerve&&intimate(event,who,life,now)
  if(!romantic&&!fav&&r>=Math.min(91,22+9*h+10*m))continue
  const score=(romantic?500:0)+(known?100:0)+13*h+17*m+(fav?56:0)+(event.district===district[who]?12:0)+r
  if(score>best){
   best=score
   winner={day,who,romantic,status:'new',event}
  }
 }
 return winner
}
export function invitationMood(a){
 const v=invitations[a.who]
 if(a.status==='yes')return v.yesMood
 if(a.status==='no')return a.romantic?v.mood:v.noMood
 return a.romantic?v.dateMood:v.askMood
}
export function invitationLine(offer,lang=0){
 const {who,romantic,status,event}=offer
 const data=invitations[who]
 if(status==='no')return data[romantic?'softNo':'no'][lang]
 if(status==='yes')return data.yes[lang]
 return romantic?data[event.key][lang]:data.ask[lang].replace('%s',event.title[lang])
}
export function respond(s,expected,status){
 if(!expected||!['later','yes','no'].includes(status))return false
 const actual=incoming(s)
 if(!actual||actual.day!==expected.day||actual.who!==expected.who||actual.romantic!==expected.romantic||
   actual.event.key!==expected.event?.key)return false
 const {day,who,romantic,event}=actual,ny=s.ny
 if(status==='yes'){
  ny.festivalPlans??={}
  ny.festivalPlans[event.key]={day,who}
 }
 ny.festivalOffers??={}
 ny.festivalOffers[event.key]={day,who,romantic,status}
 return true
}
export function supersede(ny,event,day){
 const previous=ny.festivalOffers?.[event.key]
 if(previous?.day===day&&['later','yes'].includes(previous.status))previous.status='closed'
}
export function validOffers(ny){
 if(ny.festivalOffers===undefined)return true
 const entries=ny.festivalOffers,today=dayOf(ny)
 if(!entries||typeof entries!=='object'||Array.isArray(entries))return false
 for(const [key,entry] of Object.entries(entries)){
  if(!entry||typeof entry!=='object'||Array.isArray(entry)||Object.keys(entry).length!==4)return false
  const {day,who,romantic,status}=entry
  if(!Number.isInteger(day)||day<1||day>MAX||day>today+festivalOfferWindowDays||eventOn(day)?.key!==key||
    typeof who!=='string'||!Object.hasOwn(invitations,who)||typeof romantic!=='boolean'||
    !['later','yes','no','closed'].includes(status))return false
  const local=residentLife(slot(ny,day),who)
  if(local.off||romantic&&!intimate(eventOn(day),who,local,local))return false
  const plan=ny.festivalPlans?.[key]
  if(status==='yes'&&day>=today&&(plan?.day!==day||plan.who!==who))return false
  if(status==='later'&&plan?.day===day)return false
 }
 return true
}

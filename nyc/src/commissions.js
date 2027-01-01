import definitions from './commissions.json' with {type:'json'}

// Personal commissions live in the passport, not in the scene or an NPC.
// The authored definitions are shared with Godot; only compact outcomes save.
export const commissions=definitions
const byId=Object.fromEntries(Object.values(definitions).map(e=>[e.id,e]))
const maxStep=e=>e.mode==='cover'?3:e.mode==='accompany'?2:1
const dayOf=ny=>ny?.cityDay??1
const integer=(n,min,max)=>Number.isSafeInteger(n)&&n>=min&&n<=max
const bond=(ny,id,delta)=>{
 if(ny.done?.includes(id)&&integer(ny.friends?.[id],1,2147483647))
  ny.friends[id]=Math.max(1,Math.min(2147483647,ny.friends[id]+delta))
}
export const recordFor=(ny,e)=>{
 const record=ny?.commissions?.[e.id]
 if(record?.status==='accepted'&&dayOf(ny)>record.deadline)
  return {...record,status:'missed',resolvedDay:record.deadline+1}
 return record||null
}
export function resolveCommissions(ny){
 ny.commissions??={}
 for(const e of Object.values(definitions)){
  const record=ny.commissions[e.id]
  if(record?.status==='accepted'&&dayOf(ny)>record.deadline){
   record.status='missed';record.resolvedDay=record.deadline+1
   bond(ny,e.issuer,-1)
  }
 }
 return ny.commissions
}
export function validCommissions(ny){
 const records=ny?.commissions
 if(records===undefined)return true // v68 and older saves
 if(!records||typeof records!=='object'||Array.isArray(records)||Object.keys(records).length>8)return false
 return Object.entries(records).every(([id,r])=>{
  const e=byId[id]
  if(!e||!r||typeof r!=='object'||Array.isArray(r)||Object.keys(r).length!==5||
   !['accepted','declined','done','missed'].includes(r.status)||!integer(r.step,0,maxStep(e))||
   !integer(r.acceptedDay,0,2147483644)||!integer(r.deadline,0,2147483646)||
   !integer(r.resolvedDay,0,2147483647))return false
  if(!ny.visited?.includes(e.district)||!ny.done?.includes(e.issuer)||!ny.intro?.met?.includes(e.issuer)||
   r.acceptedDay>dayOf(ny)||r.resolvedDay>dayOf(ny))return false
  if(r.status==='declined')return r.step===0&&r.acceptedDay===0&&r.deadline===0&&r.resolvedDay>=e.start
  if(r.acceptedDay<e.start||r.deadline!==r.acceptedDay+2||r.resolvedDay&&r.resolvedDay<r.acceptedDay)return false
  if(r.status==='accepted')return r.resolvedDay===0&&r.step<=maxStep(e)
  if(r.status==='done')return r.step===maxStep(e)&&r.resolvedDay<=r.deadline
  return r.resolvedDay===r.deadline+1
 })
}
export function canOffer(ny,e,time){
 return ny?.here===e.district&&dayOf(ny)>=e.start&&dayOf(ny)<=2147483644&&
  Number.isFinite(time)&&time>=510&&time<1140&&!ny.commissions?.[e.id]&&
  ny.done?.includes(e.issuer)&&ny.friends?.[e.issuer]>0&&ny.intro?.met?.includes(e.issuer)
}
export function decideCommission(ny,e,time,answer){
 if(!canOffer(ny,e,time)||!['accept','decline'].includes(answer))return false
 ny.commissions??={}
 const day=dayOf(ny)
 ny.commissions[e.id]=answer==='accept'?
  {status:'accepted',step:0,acceptedDay:day,deadline:day+2,resolvedDay:0}:
  {status:'declined',step:0,acceptedDay:0,deadline:0,resolvedDay:day}
 if(answer==='decline')bond(ny,e.issuer,-1)
 return true
}
export function advanceCommission(ny,e,kind,room='',person='',part=-1){
 const record=ny?.commissions?.[e.id]
 if(!record||record.status!=='accepted'||dayOf(ny)>record.deadline||ny.here!==e.district)return false
 const step=record.step
 const valid=e.mode==='carry'?step===0&&kind==='collect'&&room===e.place:
  e.mode==='introduce'?step===0&&kind==='helper'&&person===e.helper:
  e.mode==='accompany'?step===0&&kind==='helper'&&person===e.helper||
   step===1&&kind==='arrival'&&room===e.place:
  e.mode==='cover'&&kind==='work'&&room===e.place&&part===step
 if(!valid)return false
 record.step++
 return true
}
export function finishCommission(ny,e,person){
 const record=ny?.commissions?.[e.id]
 if(person!==e.issuer||ny.here!==e.district||record?.status!=='accepted'||
  record.step!==maxStep(e)||dayOf(ny)>record.deadline)return false
 record.status='done';record.resolvedDay=dayOf(ny)
 ny.cash+=e.reward
 bond(ny,e.issuer,2)
 if(e.helper)bond(ny,e.helper,1)
 return true
}
export const objectiveStep=e=>maxStep(e)
export const commissionById=id=>byId[id]||null

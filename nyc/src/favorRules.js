// A favor is a short, untimed touch puzzle. Only valid moves are persisted;
// leaving the game or losing signal never changes the current sequence.
const index=(n,limit)=>Number.isInteger(n)&&n>=0&&n<limit
export function validProgress(favor,steps){
 if(!favor||!Array.isArray(steps)||steps.some(n=>!index(n,favor.tiles.length)))return false
 if(favor.mode==='search')return steps.length<=favor.answer.length&&new Set(steps).size===steps.length&&steps.every(n=>favor.answer.includes(n))
 if(favor.mode==='order')return steps.length<=favor.answer.length&&steps.every((n,i)=>n===favor.answer[i])
 if(favor.mode==='route'){
  if(steps.length>favor.open.length-1||new Set(steps).size!==steps.length)return false
  let current=favor.start
  for(const n of steps){
   if(n===favor.start||!favor.open.includes(n)||Math.abs(Math.floor(n/3)-Math.floor(current/3))+Math.abs(n%3-current%3)!==1||current===favor.goal)return false
   current=n
  }
  return true
 }
 return false
}
export function favorComplete(favor,steps=[]){
 if(!validProgress(favor,steps))return false
 return favor.mode==='route'?steps.at(-1)===favor.goal:steps.length===favor.answer.length
}
export function favorStep(favor,steps,n){
 if(!validProgress(favor,steps)||favorComplete(favor,steps)||!index(n,favor.tiles.length))return null
 const next=[...steps,n]
 return validProgress(favor,next)?next:null
}

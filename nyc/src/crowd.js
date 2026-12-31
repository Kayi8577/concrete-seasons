import {neighborhood} from './townlife.js'
import {visibleAt,guests,familyAt,visitPhase} from './routines.js'
import {free,route} from './path.js'

const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
function commute(a,b,blocks){
 if(!a||!b)return []
 const start=route(a,a,blocks).at(-1)||a
 const points=[start,...route(start,b,blocks)]
 let total=0
 const line=points.map((p,i)=>{
  if(i)total+=distance(points[i-1],p)
  return {x:p.x,z:p.z,total}
 })
 return line
}
function station(origin,blocks,others,index,inside,family){
 let best=Infinity,chosen=origin
 // Keep the entry clear and space faces horizontally in the cutaway view.
 const places=inside?[0,-1,1,-1.5,1.5,-2,2,-2.75,2.75,-3.5,3.5]:[0,-1.53,1.53,-3.06,3.06,-4.59,4.59]
 for(const dz of [0,1.44,2.88,-1.44,.7])for(const dx of places){
  const p={x:origin.x+dx,z:origin.z+dz}
  if(!free(p,blocks))continue
  let cost=Math.hypot(dx,dz)+Math.abs(dx-(index%3-1)*1.53)*.6
  if(inside){
   // Reserve the middle of a family room for the two speakers.
   const side=family?[-1,1,-2.7,2.7][index]:null
   cost+=Math.abs(dx-(side??[-1,1,0][index%3]))*(family?3:1.65)
   if(family&&index>1&&dz<0)cost+=7
   if(distance(p,{x:0,z:1.55})<1.27)cost+=30
   if(others.some(o=>Math.abs(p.x-o.x-.15*(p.z-o.z))<1.12))cost+=6
  }
  if(others.some(o=>distance(o,p)<1.27))cost+=30
  if(cost<best){best=cost;chosen=p}
 }
 if(best===Infinity)return route(origin,origin,blocks).at(-1)||origin
 return chosen
}
function follow(target,line,t){
 const at=t*line.at(-1).total
 let i=1
 while(i<line.length-1&&line[i].total<at)i++
 const a=line[i-1],b=line[i]||a
 const part=(at-a.total)/(b.total-a.total||1)
 target.x=a.x+(b.x-a.x)*part;target.z=a.z+(b.z-a.z)*part
 target.yaw=Math.atan2(b.x-a.x,b.z-a.z)
}

// A person exists in just one scene. Stop changes rebuild the set of pickable
// actors, while interpolation only updates their coordinates and walking poses.
export function crowd(district,room,blocks,byId,targets,view,city=()=>null){
 const entries=new Map()
 const guest=Object.values(guests).find(p=>p.district===district)
 let minute=-1,phase,stamp
 return function setClock(time){
  let change=false
  const ny=city(),now=guest?visitPhase(ny,guest.host):null
  const date=(ny?.townSeed??61)+'/'+(ny?.cityDay??1),newDay=date!==stamp
  if(minute!==Math.floor(time)||phase!==now||newDay){
   stamp=date
   const reroute=phase!==now
   phase=now;minute=Math.floor(time)
   const visible=visibleAt(district,room,time,ny)
   const outings=visible.some(leg=>leg.outing)?neighborhood(ny,district).pairs:[]
   if(outings.length){
    const order=outings.flat()
    const rank=id=>order.includes(id)?order.indexOf(id):order.length
    visible.sort((a,b)=>rank(a.id)-rank(b.id))
   }
   const meeting=ny&&room&&time>=1090&&time<1120?neighborhood(ny,district)?.meeting:null
   const pair=meeting?.place===room&&meeting?{host:meeting.pair[0],guest:meeting.pair[1],room}:
    ny&&guest&&room?familyAt(ny,guest.id,time):null
   const together=!!pair&&pair.room===room
   const regroup=together&&entries.get(pair.guest)?.family==null
   if(together){
    const rank=id=>id===pair.host?0:id===pair.guest?1:2
    visible.sort((a,b)=>rank(a.id)-rank(b.id))
   }
   for(const [id,actor] of entries){
    if(actor.family!=null)actor.yaw=actor.x<0?.38:.12
    actor.family=null
    if(!newDay&&!regroup&&!(reroute&&guests[id])&&visible.some(s=>s.id===id&&s.start===actor.start))continue
    targets.splice(targets.indexOf(actor),1);delete byId[id];entries.delete(id)
    view.hidePerson(id);change=true
   }
   for(const [i,leg] of visible.entries()){
    const {id,start,end,activity,from,to}=leg
    if(entries.has(id))continue
    const moving=activity==='walk'
    const line=moving?commute(byId[from],byId[to],blocks):null
    if(moving&&!line.length)continue
    const partner=leg.outing&&outings.find(pair=>pair[1]===id)
    const origin=partner?entries.get(partner[0]):null
    const p=moving?line[0]:station(room?{x:0,z:-.65}:origin||byId[to],blocks,[...entries.values()],origin?2:i,room,together)
    const actor={id,x:p.x,z:p.z,yaw:p.x<0?.38:.12,type:'npc',start,end,activity,moving,line}
    targets.push(actor);byId[id]=actor;entries.set(id,actor);change=true
   }
   for(const [a,b] of outings){
    const first=entries.get(a),second=entries.get(b)
    if(!first||!second)continue
    first.family=0;second.family=1
    for(const [me,other] of [[first,second],[second,first]])me.yaw=Math.atan2(other.x-me.x,other.z-me.z+.6)
   }
   // Relatives share a meal or time at home. Take turns facing and
   // greeting each other, without changing either person's walking path.
   if(together){
    const host=entries.get(pair.host),visitor=entries.get(pair.guest)
    host.family=0;visitor.family=1
    for(const [a,b] of [[host,visitor],[visitor,host]])a.yaw=Math.atan2(b.x-a.x,b.z-a.z+1.4)
   }
  }
  for(const actor of entries.values()){
   if(actor.moving)follow(actor,actor.line,(time-actor.start)/(actor.end-actor.start))
   view.placePerson(actor,district==='park'&&!room)
  }
  return change
 }
}

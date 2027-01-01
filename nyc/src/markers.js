import {venues} from './neighborhoods.js'
import {labels,localNames,transitIds,places} from './atlas.js'
import {doors} from './rooms.js'
// Keep signs above the object they select. At the edges, route signs on
// phones are allowed a left/right arrow instead of covering the whole view.
export function makeMarkers(holder,engine,icon,emblem,here){
 holder.replaceChildren()
 const shops=engine.targets.filter(a=>['shop','food'].includes(venues[a.id]?.type)&&!venues[a.id]?.extra)
 const markers=engine.targets.map(a=>{
  const id=a.id,b=document.createElement('button'),text=labels[id]||localNames[id]||id
  const transit=transitIds.includes(id),npc=!!a.type
  b.className='waypoint'+(id==='exit'?' doorArrow':'')+(transit?' routeMark':'')+(npc?' localPin':'')+((doors[id]||venues[id])?' frontDoor':'')
  b.dataset.do='ny:spot:'+id
  b.setAttribute('aria-label',text)
  b.innerHTML=(npc?'':icon(emblem(id)))+'<span>'+text+'</span>'
  b.hidden=true;holder.appendChild(b)
  return {a,b,text,transit,npc,priority:transit?3:doors[id]||venues[id]||engine.room?2:npc?0:1}
 }).sort((a,b)=>b.priority-a.priority)
 // The HUD can change rows on rotation. Measure once per layout, not on
 // every animation frame, so street labels leave its touch targets clear.
 let width,height,reserved=[]
 function clearance(x,half,minY){
  // Labels are bottom-anchored. The largest arrow is 40px plus its shadow.
  for(const r of reserved){
   if(x+half+4>r.left&&x-half-4<r.right)minY=Math.max(minY,Math.ceil(r.bottom)+45)
  }
  return minY
 }
 return function placeMarkers(hide){
  const w=innerWidth,h=innerHeight,small=w<=620
  if(!hide&&(width!==w||height!==h)){
   width=w;height=h
   reserved=['clock','people','goal','where','tr','festBanner','datePing'].map(id=>document.getElementById(id).getBoundingClientRect())
  }
  const bottom=h-(h<=530?137:small?172:w<=900?183:Math.max(208,w*.051+141))
  const sign=hide?null:engine.festivalSign?.()
  const painted=sign?[sign]:[]
  // At the arrival plaza both halves of the street can be outside the camera.
  const wings=shops.map(a=>engine.project(a.id)?.x)
  const atPlaza=h>530&&wings.some(x=>x<0)&&wings.some(x=>x>w)
  const heads=engine.targets.filter(a=>a.type==='npc').map(a=>engine.project(a.id))
  heads.push(engine.avatar())
  for(const {a,b,text,transit,npc} of markers){
   if(hide||engine.dragging){b.hidden=true;continue}
   const p=engine.project(a.id)
   if(!p){b.hidden=true;continue}
   const extent=(small?16:20)+text.length*(small?5.7:6.6)+(npc?0:9)
   const edge=p.x<0?-1:p.x>w?1:0
   const keySpot=a.id===places[here()][3]
   const direction=atPlaza&&shops.includes(a)
   const arrow=!direction&&small&&edge&&(keySpot||transit&&Math.abs(p.x-w*.5)<w*.5+110)
   const half=direction?extent+5:arrow||a.id==='exit'?24:extent
   let x=Math.round(Math.min(w-half-4,Math.max(half+4,p.x)))
   const minY=h<=530?107:small?(x<185?194:161):(x<225?241:x>w-220?199:129)
   if(!direction&&((edge&&!arrow)||p.y<-15||p.y>h-42)){b.hidden=true;continue}
   const y0=direction?bottom-6:Math.round(Math.min(bottom,Math.max(clearance(x,half,minY),p.y+(a.id==='exit'?56:-6))))
   let y=null
   for(const [shift,dy] of [[0,0],[0,-43],[0,43],[-half,-20],[half,-20],[0,-86],[0,86]]){
    const cx=x+shift
    if(cx<half||cx>w-half)continue
    if(y0+dy<clearance(cx,half,minY)||y0+dy>bottom)continue
    if(heads.some(head=>Math.abs(head.x-cx)<half+16&&head.y<y0+dy+4&&head.y+60>y0+dy-30))continue
    if(!painted.some(r=>Math.abs(r.x-cx)<half+r.half+3&&Math.abs(r.y-y0-dy)<(r.clearance||42))){x=cx;y=y0+dy;break}
   }
   b.hidden=y===null
   if(y===null)continue
   painted.push({x,y,half})
   b.classList.toggle('streetLeft',direction&&edge<0)
   b.classList.toggle('streetRight',direction&&edge>0)
   b.classList.toggle('pointLeft',!!arrow&&edge<0)
   b.classList.toggle('pointRight',!!arrow&&edge>0)
   b.style.left=x+'px';b.style.top=y+'px'
  }
 }
}

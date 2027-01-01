import {crowd} from './crowd.js'
import {blocks as areas,venues} from './neighborhoods.js'
import {doors,roomNames} from './rooms.js'
import * as T from 'three'
import {citySeason} from './atlas.js'
import {view} from './view.js'
import {route,free} from './path.js'
import {beds} from './crops.js'
import {rewardPos} from './story.js'
import {clamp,TAU,PI} from './kit.js'
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const rect=(x,z,w,d)=>({x,z,w,d})
const permanent=[
 rect(-5.6,-4,5.86,4.63),rect(-7.51,2.83,2.46,3.23),rect(-5.38,1.38,3.48,2.53),
 rect(7.17,-4.96,3.55,3.66),rect(3.23,-5.02,6.79,1.82),rect(-1.12,-5.11,2.04,1.44),
 rect(-3.07,-1.54,1.15,1.28),rect(-7.71,-.6,1.22,1.26),rect(8.49,.91,1.51,7.51),
 rect(-5.33,5.91,6.16,1.58),rect(4.38,5.91,7.36,1.58),
 ...beds.map(p=>rect(p.x,p.z,2.51,2.36))
]
export function walk(canvas,io){
 const v=view(canvas),cam=v.cam,hero=v.player.root,pos=hero.position
 const targets=beds.map(({x,z},i)=>({id:'bed'+i,x,z,type:'crop',i}))
 targets.push(...Object.entries(v.npcs).map(([id,a])=>({id,x:a.root.position.x,z:a.root.position.z,type:'npc'})),
  {id:'studio',x:-4.35,z:-1.63},{id:'rest',x:.55,z:-4.13},{id:'picnic',x:-5.38,z:1.38},{id:'barrel',x:5.16,z:-4.57})
 rewardPos.forEach(([x,z],i)=>targets.push({id:'decor'+i,x,z,type:'decor',i}))
 const byId=Object.fromEntries(targets.map(a=>[a.id,a]))
 const blocks=[...permanent,...targets.filter(o=>o.type==='npc').map(o=>rect(o.x,o.z,o.id==='cat'?1.17:1.65,o.id==='cat'?1.17:1.52))]
 const roofTargets=targets.slice(),roofBlocks=blocks.slice()
 let inside='',district='',locationKey='',spawn={x:-.88,z:.86}
 const aim=new T.Mesh(new T.RingGeometry(.319,.365,40),new T.MeshBasicMaterial({color:0xfff4ae,side:T.DoubleSide,transparent:true,opacity:.95}))
 aim.rotation.x=-PI/2;aim.visible=false;v.scene.add(aim)
 const glow=new T.Mesh(new T.TorusGeometry(.48,.024,5,42),new T.MeshBasicMaterial({color:0xffdb63}))
 glow.rotation.x=-PI/2;glow.visible=false;v.scene.add(glow)
 let path=[],task=null,act=null,last=performance.now(),elapsed=0,partyEnd=0,walking=0,pan=null,manual=false
 let setClock=null
 let focus={x:0,z:0},zoom=1,goalAngle=.279,goalPitch=.551,photo=false
 const keys=new Set()
 const center=(a,y)=>v.screen(a.x,y,a.z)
 const above=a=>a.h??(a.type==='crop'?(io.state().plots[a.i].stage===3?io.state().plots[a.i].crop==='sunflower'?2.08:1.44:.69):a.id==='cat'?1:a.id==='studio'?2.1:a.type==='npc'?2.14:a.type==='decor'?1.88:1.49)
 function sync(){
  const s=io.state()
  if(inside&&s.ny?.here!==(venues[inside]?.district||'island'))inside=''
  const next=inside||s.ny?.here||'roof',season=citySeason(s)
  const key=next+'-'+season+(next==='myhome'?'-'+s.ny.home.level+'-'+s.ny.home.items.join(',')+'-'+s.ny.home.petOut+'-'+s.ny.intro.pet.kind:'')
  if(key!==locationKey){
   const keep=next===district&&district!=='roof'&&{x:pos.x,z:pos.z}
   const area=v.locate(next,season,s.ny)
   district=next;locationKey=key
   stop();pan=null;act=null;partyEnd=0;glow.visible=false
   for(const id of Object.keys(byId))delete byId[id]
   spawn=area?.spawn||{x:-.88,z:.86}
   const locals=(area?.locals||[]).map(p=>({id:p.kind,x:p.x,z:p.z,type:'npc'}))
   targets.splice(0,targets.length,...(area?[...area.spots,...locals]:roofTargets))
   for(let a of targets)byId[a.id]=a
   blocks.splice(0,blocks.length,...(area?[...area.blocks,...locals.map(a=>rect(a.x,a.z,a.id==='cat'?1.05:1.37,a.id==='cat'?.94:1.23))]:roofBlocks))
   blocks.bounds=inside?{X:5.6,Z:3.64}:next==='island'?{X:53,Z:5.84}:areas[next]?{X:48,Z:5.84}:undefined
   setClock=next==='roof'?null:crowd(s.ny.here,inside,blocks,byId,targets,v,()=>io.state().ny)
   const at=keep||spawn
   resetCam();hero.rotation.y=.165;pos.set(at.x,next==='park'?.107:.03,at.z)
   Object.assign(cam,{x:pos.x,z:0,y:1.89,yaw:goalAngle,pitch:goalPitch,zoom})
  }
  setClock?.(s.time)
  v.syncFestival(s.ny)
  v.crops(s.plots)
  if(next==='roof')blocks.length=roofBlocks.length
  for(let i=0;next==='roof'&&i<s.tracks.length;i++){
   const [x,z]=rewardPos[i];blocks.push(rect(x,z,[4.34,3.1,3.06,4.5][i],[1,1.67,1.43,1][i]))
  }
  if(!free(pos,blocks)){let q=route(pos,pos,blocks)[0];if(q){pos.x=q.x;pos.z=q.z}}
 }
 function jump(id){
  const a=byId[id]
  if(!a)return false
  stop();resetCam()
  const last=route(pos,a,blocks).at(-1)
  if(last){pos.x=last.x;pos.z=last.z}
  hero.rotation.y=.18
  cam.x=pos.x;cam.z=0
  return true
 }
 function enter(id){
  if(district==='island'&&Object.hasOwn(doors,id)){inside=doors[id];if(id==='homeDoor')io.state().ny.home.inside=true;sync()}
  else if(venues[id]?.district===district){inside=id;sync()}
 }
 function leave(){
  if(!inside)return
  const door=venues[inside]?inside:Object.keys(doors).find(id=>doors[id]===inside)
  if(inside==='myhome')io.state().ny.home.inside=false
  inside='';sync();jump(door)
 }
 function project(id){let a=byId[id];return a?center(a,above(a)+(a.type==="crop"?.22:.09)):null}
 function pick(x,y){
  const s=io.state(),sc=v.scale
  let best=null,cost=Infinity
  for(let a of targets){
   if(a.type==='decor'&&!s.tracks[a.i])continue
   let h=above(a),w=a.w?a.w/2:.5
   if(a.type==='crop'){
    const p=s.plots[a.i]
    if(p.stage===3)h=({mint:1.08,tomato:1.42,berry:.96,sunflower:1.94})[p.crop]
    w=1.05
   }
   if(a.id==='cat')w=.46
   if(a.type==='decor')w=1.25
   if(a.id==='studio')w=.8
   if(a.id==='rest'||a.id==='picnic')w=1.26
   let {x:sx,y:sy}=center(a,h*.48),ax=Math.max(w*sc,20),ay=Math.max((h*.41+(a.type==='crop'?.36:.13))*sc,20)
   const u=(x-sx)/ax,b=(y-sy)/ay
   let c=u*u+b*b
   if(a.type==='npc')c*=.81
   if(c<1.22&&c<cost){cost=c;best=a}
  }
  if(best||district!=='roof')return best
  const hit=v.ground(x,y)
  if(hit.x>=-8.7&&hit.x<-2.81&&hit.z< -1.74&&hit.z>-6.5)return byId.studio
  const face=v.screen(-5.6,2.34,-3.74)
  if(Math.abs(x-face.x)<2.42*sc&&Math.abs(y-face.y)<1.39*sc)return byId.studio
  return null
 }
 function stop(){path=[];task=null;aim.visible=false;keys.clear()}
 function go(id,meta){
  if(act||photo)return
  const a=byId[id]
  if(!a)return
  stop();task={a,meta};manual=false
  let target=a
  if(a.type==='crop'){
   // Always work from an accessible long edge, away from neighbouring crops.
   const front={x:a.x,z:a.z+1.18},back={x:a.x,z:a.z-1.18}
   const options=[front,back].filter(p=>free(p,blocks)).map(p=>route(pos,p,blocks))
   let length=q=>q.reduce((s,p,i)=>s+dist(p,i?q[i-1]:pos),0)
   if(options.length)path=options.sort((p,q)=>length(p)-length(q))[0]
   else path=route(pos,a,blocks)
  }else if(a.activity){
   // Approach from the side, leaving the other members of a household visible.
   const others=targets.filter(t=>t!==a&&t.activity)
   const options=Array.from({length:12},(_,i)=>({x:a.x+1.45*Math.cos(i*PI/6),z:a.z+1.45*Math.sin(i*PI/6)})).filter(p=>free(p,blocks))
   const score=p=>dist(pos,p)+Math.max(0,1.05-Math.abs(p.x-a.x))*2.5+
    (others.some(t=>dist(t,p)<1.19)?9:0)
   const approach=options.sort((a,b)=>score(a)-score(b))[0]||a
   path=route(pos,approach,blocks)
  }else path=route(pos,target,blocks)
  if(path.length){const p=path.at(-1);aim.position.set(p.x,.052,p.z);aim.visible=true}
  io.hover(null)
 }
 function animate(kind,done,at){
  if(act)return
  if(at){const a=byId[at];hero.rotation.y=Math.atan2(a.x-pos.x,a.z-pos.z)}
  act={kind,done,begin:elapsed,duration:kind==='water'?1.03:kind==='dance'?1.5:.68}
 }
 function step(dt){
  if(act){
   const a=act,p=clamp((elapsed-a.begin)/a.duration)
   v.player.update(elapsed,0,a.kind,p)
   if(p>=1){act=null;a.done?.()}
   return
  }
  let speed=0,dx=0,dz=0
  if(!io.busy()){
   const has=(a,b)=>+(keys.has(a)||keys.has(b))
   const rx=has('arrowright','d')-has('arrowleft','a'),rz=has('arrowdown','s')-has('arrowup','w')
   if(rx||rz){
    const len=Math.hypot(rx,rz),u=dt*4.54/len
    dx=(rx*Math.cos(cam.yaw)+rz*Math.sin(cam.yaw))*u
    dz=(rz*Math.cos(cam.yaw)-rx*Math.sin(cam.yaw))*u
    if(free({x:pos.x+dx,z:pos.z},blocks))pos.x+=dx
    if(free({x:pos.x,z:pos.z+dz},blocks))pos.z+=dz
    speed=1
   }else if(path.length){
    let left=dt*((district==='island'||areas[district])&&path.length&&dist(pos,path.at(-1))>7?9:5.53)
    while(path.length&&left>0){
     const d=dist(pos,path[0]),m=Math.min(left,d)
     dx=path[0].x-pos.x;dz=path[0].z-pos.z
     const f=d>.00001?m/d:0
     pos.x+=dx*f;pos.z+=dz*f;left-=m
     if(d<=m)path.shift()
    }
    speed=1
   }else if(task){
    const {a,meta}=task;task=null
    hero.rotation.y=Math.atan2(a.x-pos.x,a.z-pos.z)
    io.interact(a.id,meta)
   }
  }
  if(speed){
   if(dx||dz){const turn=Math.atan2(dx,dz)-hero.rotation.y;hero.rotation.y+=Math.atan2(Math.sin(turn),Math.cos(turn))*Math.min(dt*19,1)}
   walking+=dt
   if(walking>.25){io.sfx('walk');walking=0}
  }
  if(!path.length)aim.visible=false
  if(elapsed<partyEnd&&!speed){const d=cam.yaw-hero.rotation.y;hero.rotation.y+=Math.atan2(Math.sin(d),Math.cos(d))*Math.min(dt*7,1)}
  if(!act)v.player.update(elapsed,speed,elapsed<partyEnd?'dance':null,(elapsed%1.6)/1.6)
 }
 function frame(now){
  const dt=Math.min(.075,(now-last)/1000);last=now;elapsed+=dt
  if(v.flags.festivalPlay){requestAnimationFrame(frame);return}
  step(dt)
  v.updateCompanion(elapsed,dt)
  if(!manual){
   let rangeX=inside?clamp(6.65-innerWidth/v.scale*.5,0,4.25):district==='island'?clamp(54.5-innerWidth/v.scale*.39,44,51.8):areas[district]?clamp(49.6-innerWidth/v.scale*.39,39,47.1):clamp(9.75-innerWidth/v.scale*.435,0,7.65)
   focus.x=clamp(pos.x,-rangeX,rangeX)
   focus.z=clamp((zoom-1)*pos.z*1.45,-3.6,3.6)
  }
  const f=1-Math.exp(-dt*6.4)
  cam.x+=(focus.x-cam.x)*f;cam.z+=(focus.z-cam.z)*f
  cam.zoom+=(zoom-cam.zoom)*f;cam.yaw+=(goalAngle-cam.yaw)*f;cam.pitch+=(goalPitch-cam.pitch)*f
  cam.y+=((district==='island'?1.84:district==='times'?1.78:1.89)-clamp((zoom-1)*.87,0,.85)-cam.y)*f
  aim.scale.setScalar(1+.14*Math.sin(elapsed*7))
  v.render(elapsed,io.state(),()=>io.sfx('train'),elapsed<partyEnd)
  io.marker(project(io.pin()));io.update?.(dt)
  requestAnimationFrame(frame)
 }
 function touch(e){
  if(e.button!==0||act||io.busy())return
  canvas.setPointerCapture(e.pointerId)
  pan={x:e.clientX,y:e.clientY,id:e.pointerId,x0:cam.x,z0:cam.z,drag:false}
  io.hover(null);glow.visible=false
 }
 canvas.addEventListener('pointerdown',touch)
 canvas.addEventListener('pointermove',e=>{
  if(pan){
   if(pan.id!==e.pointerId)return
   let dx=e.clientX-pan.x,dy=e.clientY-pan.y
   if(Math.hypot(dx,dy)<6&&!pan.drag)return
   pan.drag=true;manual=true
   dx/=v.scale;dy/=v.scale*Math.sin(cam.pitch)
   const limit=district==='island'?51.8:inside?4.75:areas[district]?46.9:7.2
   focus.x=clamp(pan.x0-dx*Math.cos(cam.yaw)-dy*Math.sin(cam.yaw),-limit,limit)
   focus.z=clamp(pan.z0+dx*Math.sin(cam.yaw)-dy*Math.cos(cam.yaw),-4.5,4.5)
  }else if(!photo&&!io.busy()&&e.pointerType==='mouse'){
   const target=pick(e.clientX,e.clientY)
   canvas.style.cursor=target?'pointer':'grab'
   io.hover(target?.id,e.clientX,e.clientY)
   glow.visible=!!target&&target.type==='npc'
   if(glow.visible)glow.position.set(target.x,.047,target.z)
  }
 })
 canvas.addEventListener('pointerleave',()=>{io.hover(null);glow.visible=false})
 canvas.addEventListener('pointercancel',()=>{pan=null})
 canvas.addEventListener('pointerup',e=>{
  if(!pan||pan.id!==e.pointerId)return
  let click=!pan.drag;pan=null
  if(!click||photo||io.busy()||act)return
  const a=pick(e.clientX,e.clientY)
  if(a){go(a.id);return}
  const q=v.ground(e.clientX,e.clientY)
  if(!q||Math.abs(q.x)>(district==='island'?54.4:areas[district]?49.4:9.4)||Math.abs(q.z)>6.74)return
  stop();manual=false;path=route(pos,q,blocks)
  if(path.length){let p=path.at(-1);aim.position.set(p.x,.052,p.z);aim.visible=true}
 })
 canvas.addEventListener('wheel',e=>{e.preventDefault();zoomBy(-Math.sign(e.deltaY)*.12)},{passive:false})
 function zoomBy(d){zoom=clamp(zoom+d,.85,photo?2.55:1.81)}
 function resetCam(){
  zoom=inside?1.27:district==='island'?.9:areas[district]?.91:1;manual=false
  goalAngle=inside?.12:{island:.229,manhattan:.176,times:.081,park:.25,staten:.177}[district]??.279
  goalPitch=inside?.69:district==='island'?.543:district==='times'?.566:.551
 }
 function onkey(e){
  const k=e.key.toLowerCase()
  if(e.altKey||e.ctrlKey||e.metaKey||photo||io.busy()||act)return
  if(['w','a','s','d','arrowup','arrowleft','arrowright','arrowdown'].includes(k)){
   path=[];task=null;keys.add(k);manual=false;e.preventDefault()
  }else if((k==='e'||k===' ')&&!e.repeat){
   e.preventDefault()
   const active=targets.filter(a=>a.type!=='decor'||io.state().tracks[a.i])
   const near=active.sort((a,b)=>dist(pos,a)-dist(pos,b))[0]
   if(dist(near,pos)<2.1)go(near.id)
   else io.hover('near')
  }else if(k==='0')resetCam()
 }
 addEventListener('keydown',onkey)
 addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()))
 addEventListener('blur',()=>{keys.clear();pan=null})
 sync();requestAnimationFrame(frame)
 return {festivalSign:v.festivalSign,setPlayerLook:v.setPlayerLook,setCompanion:v.setCompanion,reschedule:time=>setClock?.(time),jump,enter,leave,avatar(){return center(pos,1.47)},get room(){return inside},get dragging(){return !!pan?.drag},go,stop,sync,animate,project,zoomBy,resetCam,portrait:v.portrait,
  flags:v.flags,travel:v.travel,targets,
  lookAt(x,z,amt=1.22){manual=true;focus={x,z};zoom=amt},
  partyFor(duration){partyEnd=elapsed+duration},
  get locked(){return Boolean(act)},get tracking(){return !!task?.a.activity||photo},get moving(){return Boolean(path.length||task)},
  party(){partyEnd=elapsed+5.2},
  reset(){inside='';stop();act=null;partyEnd=0;hero.rotation.y=.15;sync();pos.set(spawn.x,district==='park'?.107:.03,spawn.z);resetCam();sync()},
  photo(active){photo=active;stop();if(active){manual=true;focus={x:cam.x,z:cam.z}}else resetCam()},
  rotate(d){goalAngle=clamp(goalAngle+d,-.49,.78)},
  capture(){v.render(elapsed,io.state(),null,elapsed<partyEnd);return canvas.toDataURL('image/png')},
  ...(__QA__?{v,pos,blocks,pick,center,byId}:{})
 }
}

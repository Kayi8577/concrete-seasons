import {eventOn} from './festivals.js'
import {decorateStreet} from './festivalArt.js'
import {shelf} from './mementos.js'
import {portraitStudio} from './portraits.js'
import {extendAvenues} from './avenueArt.js'
import {avenueRoom} from './avenueRooms.js'
import {extraDoors,people,guests} from './routines.js'
import {venues,residents} from './neighborhoods.js'
import {expandDistrict} from './districtArt.js'
import {districtRoom} from './districtRooms.js'
import {room,roomNames} from './rooms.js'
import {homeRoom} from './homeRoom.js'
import * as T from 'three'
import {makeRide} from './rides.js'
import {citySeason} from './atlas.js'
import {island,centralPark,square,manhattan} from './streets.js'
import {bronxStaten} from './bronxStaten.js'
import {brookQueens} from './brookQueens.js'
import {PI,TAU,group,blob,clamp,rand,disposeGroup} from './kit.js'
import {makeCity} from './city.js'
import {makeRoof} from './roof.js'
import {makeActor} from './actors.js'
import {appearanceIndex,validAppearance} from './identity.js'
import {makeCrops,beds} from './crops.js'
import {weather} from './weather.js'
export function view(canvas){
 const renderer=new T.WebGLRenderer({canvas,alpha:false,antialias:true,powerPreference:'high-performance'})
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-12,12,8,-8,.3,100)
 const sun=new T.DirectionalLight('#fff0c9',2.1)
 sun.position.set(-9,14,6);sun.castShadow=true
 Object.assign(sun.shadow.camera,{left:-13,right:13,top:13,bottom:-13,near:1,far:41})
 sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.025;sun.shadow.bias=-.00022
 const sky=new T.HemisphereLight('#fff9fa','#ffb1a1',1.85)
 const rim=new T.DirectionalLight('#ade3ff',.64);rim.position.set(5,4,-8)
 scene.add(sun,sun.target,sky,rim)
 scene.fog=new T.Fog('#ffe7ca',37,54)
 const upstairs=group(scene)
 const city=makeCity(upstairs),roof=makeRoof(upstairs),crops=makeCrops(upstairs),effects=weather(scene)
 scene.background=upstairs.background
 const npcs={},player=makeActor('player')
 scene.add(player.root);player.root.position.set(-.88,0,.86)
 let playerLook=0
 function setPlayerLook(appearance){
  if(typeof appearance==='number')appearance={skin:appearance,hair:appearance,coat:appearance}
  if(!validAppearance(appearance))return
  const look=appearanceIndex(appearance)
  if(look===playerLook)return
  const sample=makeActor('player'+String(look).padStart(2,'0'))
  const current=[],replacement=[]
  player.root.traverse(node=>{if(node.isMesh)current.push(node)})
  sample.root.traverse(node=>{if(node.isMesh)replacement.push(node)})
  if(current.length!==replacement.length)throw Error('Player look mesh mismatch')
  current.forEach((mesh,i)=>{
   mesh.geometry.dispose()
   mesh.material.dispose()
   mesh.geometry=replacement[i].geometry.clone()
   mesh.material=replacement[i].material.clone()
  })
  sample.root.traverse(node=>{if(node.isMesh){node.geometry.dispose();node.material.dispose()}})
  playerLook=look
 }
 let companion=null,companionKind='none'
 function setCompanion(kind){
  if(!['none','cat','dog'].includes(kind)||kind===companionKind)return
  if(companion){
   companion.root.traverse(node=>{if(node.isMesh){node.geometry.dispose();node.material.dispose()}})
   companion.root.removeFromParent();companion.shade.removeFromParent();companion.shade.material.dispose()
  }
  companionKind=kind;companion=null
  if(kind==='none')return
  companion=makeActor(kind==='cat'?'companioncat':'dog')
  companion.root.position.copy(player.root.position).add(new T.Vector3(-.6,0,-.72))
  companion.shade=blob(scene,companion.root.position.x,companion.root.position.z,1.05,.7,.38,.045)
  scene.add(companion.root)
 }
 function updateCompanion(time,dt){
  if(!companion)return
  const yaw=player.root.rotation.y,behind=new T.Vector3(-Math.sin(yaw)*.9-.43,0,-Math.cos(yaw)*.9-.28)
  const target=player.root.position.clone().add(behind)
  target.y=player.root.position.y
  const delta=target.clone().sub(companion.root.position),distance=delta.length()
  if(distance>3.2)companion.root.position.copy(target)
  else companion.root.position.addScaledVector(delta,Math.min(1,dt*3.2))
  if(distance>.06)companion.root.rotation.y=Math.atan2(delta.x,delta.z)
  companion.update(time,Math.min(1,distance*2.2))
  companion.shade.position.set(companion.root.position.x,player.root.position.y+.045,companion.root.position.z)
 }
 const shade=blob(scene,0,0,1.65,1.25,.47,.045)
 for(let [id,x,z,a,w] of [['mina',-3.27,-.11,1,1.29],['jun',-4.77,3.34,.47,1.19],['theo',-.89,-3.25,.54,1.33],['cat',-2,2.01,.69,1]]){
  const actor=npcs[id]=makeActor(id);actor.baseAngle=a;actor.root.position.set(x,.035,z);actor.root.rotation.y=a
  scene.add(actor.root);actor.shade=blob(scene,x,z,w,w*.79,.48,.045)
 }
 const home=Object.entries(npcs).map(([kind,a])=>({kind,x:a.root.position.x,z:a.root.position.z,yaw:a.baseAngle}))
 let area=null,activeKey='',ride=null,outside=null
 const flags={drop:0,splash:false,washing:false}
 function release(root){
  root.traverse(obj=>{if(obj.material?.map&&!obj.material.map.userData.keep)obj.material.map.dispose()})
  disposeGroup(root)
 }
 function locate(id,season,ny){
  const key=id+'-'+season+(id==='myhome'?'-'+ny?.home?.level+'-'+ny?.home?.items?.join(',')+'-'+ny?.home?.petOut+'-'+ny?.intro?.pet?.kind:'')
  const parent=venues[id]?.district||(roomNames[id]?'island':null)
  if(key===activeKey)return area
  if(area){
   if(parent&&activeKey===parent+'-'+season){
    outside=area
    area.root.removeFromParent()
   }else release(area.root)
  }
  if(outside && (outside.season!==season || outside.id!==(parent||id))){
   release(outside.root);outside=null
  }
  area=null;activeKey=key
  flags.splash=false;flags.washing=false;flags.drop=0
  if(id!=='roof'){
   const maker={island,park:centralPark,manhattan,times:square}[id]
   if(outside&&id===outside.id){area=outside;outside=null}
   else if(extraDoors[id])area=avenueRoom(id)
   else if(venues[id])area=districtRoom(id)
   else if(id==='myhome')area=homeRoom(ny)
   else if(roomNames[id])area=room(id)
   else{
    const base=maker?maker(season):['queens','brooklyn'].includes(id)?brookQueens(id,season):bronxStaten(id,season)
    area=extendAvenues(id,season,expandDistrict(id,season,base))
   }
   area.locals=area.locals.filter(n=>!people[n.kind])
   if(area.indoors){
    if(ny)shelf(area.root,ny,id,portrait)
    const shadow=blob(area.root,0,.4,23,16,.68,-.88)
    shadow.renderOrder=-1
   }
   area.id=id;area.season=season;scene.add(area.root)
  }
  upstairs.visible=!area
  for(const [kind,a] of Object.entries(npcs)){
   if((residents[kind]||guests[kind])&&(residents[kind]||guests[kind]).district!==(parent||id)){
    a.root.removeFromParent()
    a.root.traverse(o=>o.geometry?.dispose())
    a.shade.removeFromParent()
    a.shade.material.dispose()
    delete npcs[kind]
   }else a.root.visible=a.shade.visible=false
  }
  for(let {kind,x,z,yaw} of area?area.locals||[]:home){
   if(!npcs[kind]){
    const actor=makeActor(kind)
    actor.shade=blob(scene,x,z,1.31,1.04,.45,.045)
    npcs[kind]=actor;scene.add(actor.root)
   }
   const a=npcs[kind];a.walking=false;a.root.visible=a.shade.visible=!!area||kind==='cat'
   a.root.position.set(x,id==='park'?.115:.034,z)
   a.baseAngle=yaw??0;a.root.rotation.y=a.baseAngle;a.shade.position.set(x,id==='park'?.13:.047,z)
  }
  return area
 }
 function syncFestival(ny){
  if(!area||area.indoors)return
  const e=eventOn(ny?.cityDay??1)
  const current=e?.district===area.id?e:null
  if(area.festival?.base.userData.event===current?.key)return
  if(area.festival)release(area.festival.base)
  area.festival=current?decorateStreet(area,current):null
 }
 function festivalSign(){
  if(!area?.festival)return null
  const {x,z}=area.festival.base.position
  const center=screen(x,4.49,z+.22)
  const edge=screen(x+2.74,4.49,z+.22)
  return {x:center.x,y:center.y+18,half:Math.abs(edge.x-center.x),clearance:Math.abs(edge.y-center.y)+25+height/span*.53}
 }
 function actorFor(id){
  if(npcs[id])return npcs[id]
  const a=npcs[id]=makeActor(id)
  a.shade=blob(scene,0,0,1.31,1.04,.45,.045)
  a.root.visible=a.shade.visible=false
  scene.add(a.root)
  return a
 }
 function hidePerson(id){
  const a=npcs[id]
  if(a)a.root.visible=a.shade.visible=false
 }
 function placePerson(p,park){
  const a=actorFor(p.id)
  a.walking=p.moving;a.family=p.family
  a.root.visible=a.shade.visible=true
  a.root.position.set(p.x,park?.115:.034,p.z)
  a.shade.position.set(p.x,park?.13:.047,p.z)
  a.baseAngle=p.yaw
 }
 function travel(spec){
  if(ride){release(ride.scene);ride=null}
  if(spec)ride={...makeRide(spec.mode),spec}
 }
 const cam={pitch:.551,yaw:.279,x:0,z:0,y:1.89,zoom:1}
 let width,height,span
 function resize(){
  width=innerWidth;height=innerHeight
  renderer.setPixelRatio(Math.min(2,devicePixelRatio,Math.sqrt(3400000/(width*height))))
  renderer.setSize(width,height,false)
 }
 resize();window.addEventListener('resize',resize)
 function pose(){
  const aspect=width/height
  span=Math.max(14.2,Math.min(17.3,22.6/aspect))/cam.zoom
  if(area?.indoors)span=Math.max(11.95,13.65/aspect)*1.27/cam.zoom
  else if(area&&aspect<.78)span*=1+Math.min(.21,(.78-aspect)*.64)
  let h=span*.5,w=h*aspect
  Object.assign(camera,{left:-w,right:w,top:h,bottom:-h});camera.updateProjectionMatrix()
  const {yaw,pitch,x,y,z}=cam
  const L=32*Math.cos(pitch)
  camera.position.set(x+Math.sin(yaw)*L,y+32*Math.sin(pitch),z+Math.cos(yaw)*L)
  camera.lookAt(x,y,z);camera.updateMatrixWorld()
 }
 pose()
 function screen(x,y,z){const p=new T.Vector3(x,y,z).project(camera);return {x:(1+p.x)*width*.5,y:(1-p.y)*height*.5}}
 function ground(x,y){
  const ray=new T.Raycaster()
  ray.setFromCamera(new T.Vector2(x/width*2-1,1-y/height*2),camera)
  return ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),0),new T.Vector3())
 }
 function render(t,s,train,celebrate=false){
  pose()
  sun.position.x=cam.x-9;sun.target.position.x=cam.x
  if(ride){
   const {spec}=ride;ride.update(spec.progress,clamp((s.time-1040)/119),spec.reverse)
   renderer.render(ride.scene,ride.camera);return
  }
  const sc=citySeason(s)
  if(area&&sc!==s.season)s={...s,season:sc,rain:sc===3||s.day%3===2}
  const night=clamp((s.time-1040)/119),dusk=clamp(1-Math.abs(s.time-1050)/170),overcast=s.rain
  sky.color.set(overcast?'#d6e7ff':'#fff9fa').lerp(new T.Color('#8599f9'),night)
  sky.groundColor.set('#ffc6ba').lerp(new T.Color('#a274ae'),night)
  sky.intensity=area?.indoors?2:1.83-night*.52
  sun.color.set('#ffebbd').lerp(new T.Color('#ff9a59'),dusk).lerp(new T.Color('#849cf8'),night)
  sun.intensity=(overcast?1.3:2.2)-night*.63
  rim.intensity=.54+night*.25
  scene.fog.color.set('#f5e3d7').lerp(new T.Color('#827b9f'),night)
  player.root.visible=shade.visible=!(flags.row||flags.tour)
  shade.position.y=area?.id==='park'?.131:.046;shade.position.x=player.root.position.x;shade.position.z=player.root.position.z
  let i=0
  for(const [id,a] of Object.entries(npcs)){
   if(!a.root.visible)continue
   const offset=t+i++*.4
   const dx=player.root.position.x-a.root.position.x,dz=player.root.position.z-a.root.position.z
   const close=Math.hypot(dx,dz)<(id==='cat'?1.38:1.95)
   const face=a.walking||a.family!=null?a.baseAngle:celebrate?cam.yaw:close?Math.atan2(dx,dz):a.baseAngle+Math.sin(offset*.75)*.1
   const delta=face-a.root.rotation.y
   a.root.rotation.y+=Math.atan2(Math.sin(delta),Math.cos(delta))*.13
   const phase=a.family==null?(offset%11.5)/1.45:((t+a.family*3.9)%7.8)/1.6
   if(a.walking){a.update(offset,1,null,0);continue}
   a.update(offset,0,celebrate?'dance':close&&id==='cat'?'pet':phase<1?'wave':null,celebrate||id==='cat'?(t%1.6)/1.6:phase)
  }
  if(area){
   flags.mural=s.ny.mural
   flags.splash=flags.splash||s.ny.here==='brooklyn'&&s.season===1
   area.update(t,night,flags)
   area.festival?.update(t)
  }else roof(t,s.season,night,celebrate)
  city(t,night,dusk,s.season,s.rain,area?null:train,s.ny?.here==='island')
  effects(t,s,night,celebrate,cam.x,area?.indoors)
  renderer.render(scene,camera)
 }
 const portrait=portraitStudio(renderer)
 return {locate,syncFestival,festivalSign,placePerson,hidePerson,travel,flags,scene,camera,renderer,cam,render,portrait,player,setPlayerLook,setCompanion,updateCompanion,npcs,crops,screen,ground,get scale(){return height/span}}
}

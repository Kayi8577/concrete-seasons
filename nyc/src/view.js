import {venues,residents} from './neighborhoods.js'
import {expandDistrict} from './districtArt.js'
import {districtRoom} from './districtRooms.js'
import {room,roomNames} from './rooms.js'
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
 function locate(id,season){
  const key=id+'-'+season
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
   else area=venues[id]?districtRoom(id):roomNames[id]?room(id):expandDistrict(id,season,maker?maker(season):['queens','brooklyn'].includes(id)?brookQueens(id,season):bronxStaten(id,season))
   if(area.indoors){
    const shadow=blob(area.root,0,.4,23,16,.68,-.88)
    shadow.renderOrder=-1
   }
   area.id=id;area.season=season;scene.add(area.root)
  }
  upstairs.visible=!area
  for(const [kind,a] of Object.entries(npcs)){
   if(residents[kind]&&residents[kind].district!==(parent||id)){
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
   const a=npcs[kind];a.root.visible=a.shade.visible=true
   a.root.position.set(x,id==='park'?.115:.034,z)
   a.baseAngle=yaw??0;a.root.rotation.y=a.baseAngle;a.shade.position.set(x,id==='park'?.13:.047,z)
  }
  return area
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
   const face=celebrate?cam.yaw:close?Math.atan2(dx,dz):a.baseAngle+Math.sin(offset*.75)*.1
   const delta=face-a.root.rotation.y
   a.root.rotation.y+=Math.atan2(Math.sin(delta),Math.cos(delta))*.13
   const phase=(offset%11.5)/1.45
   a.update(offset,0,celebrate?'dance':close&&id==='cat'?'pet':phase<1?'wave':null,celebrate||id==='cat'?(t%1.6)/1.6:phase)
  }
  if(area){
   flags.mural=s.ny.mural
   flags.splash=flags.splash||s.ny.here==='brooklyn'&&s.season===1
   area.update(t,night,flags)
  }else roof(t,s.season,night,celebrate)
  city(t,night,dusk,s.season,s.rain,area?null:train,s.ny?.here==='island')
  effects(t,s,night,celebrate,cam.x,area?.indoors)
  renderer.render(scene,camera)
 }
 // Reuse each rig for a small portrait under studio lights.
 const portraits={}
 function portrait(id){
  if(portraits[id])return portraits[id]
  const studio=new T.Scene(),actor=npcs[id]
  actor.update(.31,0,null,0)
  const model=actor.root.clone()
  model.visible=true
  model.position.set(0,0,0);model.rotation.y=.21
  const c=new T.OrthographicCamera(-.68,.68,.68,-.68,.1,9)
  const h=id==='jun'?1.16:id==='theo'?1.3:1.28
  c.position.set(0,h+.45,4);c.lookAt(0,h,0)
  studio.background=new T.Color({mina:'#ffbd80',jun:'#fdc3a8',theo:'#9ddcca',home:'#f6c49b',shop:'#a3d6c4',food:'#fed182'}[residents[id]?.type||id])
  const key=new T.DirectionalLight('#fff2cd',2.1);key.position.set(-4,5,4)
  const edge=new T.DirectionalLight('#ffe9cd',2.2);edge.position.set(2,4,-4)
  studio.add(model,key,edge,new T.HemisphereLight('#ffffff','#ffdcca',1.9))
  const tile=document.createElement('canvas');tile.width=tile.height=192
  const size=Math.min(228,canvas.width,canvas.height)
  renderer.setViewport(0,0,size/renderer.getPixelRatio(),size/renderer.getPixelRatio())
  renderer.render(studio,c)
  tile.getContext('2d').drawImage(canvas,0,canvas.height-size,size,size,0,0,192,192)
  renderer.setViewport(0,0,width,height)
  portraits[id]=tile.toDataURL()
  return portraits[id]
 }
 return {locate,travel,flags,scene,camera,renderer,cam,render,portrait,player,npcs,crops,screen,ground,get scale(){return height/span}}
}

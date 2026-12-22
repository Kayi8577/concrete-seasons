import * as T from 'three'
import {makeActor} from './actors.js'

// Draw to an isolated target so a portrait never changes the pose or viewport
// of a neighbor the player is currently following. Godot uses this same studio.
export function portraitStudio(renderer,size=320){
 const cache=new Map()
 const camera=new T.OrthographicCamera(-.75,.75,.75,-.75,.1,9)
 const scene=new T.Scene()
 const key=new T.DirectionalLight('#fff1dd',2.26);key.position.set(-4,5,5)
 const edge=new T.DirectionalLight('#ffeacb',2.4);edge.position.set(3,4,-4)
 const fill=new T.DirectionalLight('#f2fbff',.72);fill.position.set(2,1,5)
 scene.add(key,edge,fill,new T.HemisphereLight('#fffbeb','#ffdfcc',1.9))
 const target=new T.WebGLRenderTarget(size,size,{samples:4,colorSpace:T.SRGBColorSpace})
 const pixels=new Uint8Array(size*size*4)
 const tile=document.createElement('canvas');tile.width=tile.height=size
 const ctx=tile.getContext('2d'),output=ctx.createImageData(size,size)
 return function portrait(id,happy=false){
  const name=id+(happy?'_happy':'')
  if(cache.has(name))return cache.get(name)
  const actor=makeActor(id,{happy,portrait:true})
  actor.poseForPortrait()
  scene.add(actor.root)
  const top=new T.Box3().setFromObject(actor.root,true).max.y
  const half=Math.max(.695,(top-.60)*.5+.044)
  camera.top=camera.right=half;camera.bottom=camera.left=-half
  const height=top-half+.053
  camera.position.set(0,height+.23,4);camera.lookAt(0,height,0)
  camera.updateProjectionMatrix()
  const previous=renderer.getRenderTarget(),clear=renderer.getClearColor(new T.Color()),alpha=renderer.getClearAlpha()
  try{
   renderer.setRenderTarget(target);renderer.setClearColor(0,0)
   renderer.render(scene,camera)
   renderer.readRenderTargetPixels(target,0,0,size,size,pixels)
  }finally{
   renderer.setRenderTarget(previous);renderer.setClearColor(clear,alpha)
   actor.root.removeFromParent()
   actor.root.traverse(o=>o.geometry?.dispose())
  }
  for(let y=0;y<size;y++)output.data.set(pixels.subarray(y*size*4,(y+1)*size*4),(size-y-1)*size*4)
  ctx.putImageData(output,0,0)
  const url=tile.toDataURL()
  cache.set(name,url)
  return url
 }
}

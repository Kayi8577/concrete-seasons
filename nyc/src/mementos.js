import * as T from 'three'
import {group,Kit,panel} from './kit.js'
import {homeObjects} from './townlife.js'
import {lifeStatus,lives} from './lives.js'

export function candy(ny,room){
 if(room!=='riloft')return ''
 const life=lifeStatus(ny,'ricook')
 if(!life)return ''
 if(life.phase==='travel'&&life.index===0)return 'sweets'
 const e=lives.ricook.episodes[0]
 return life.day>=ny.lives.ricook.anchor+e.offset+e.duration?'earrings':''
}
export function shelf(root,ny,room,portrait){
 const memories=homeObjects(ny,room),piece=candy(ny,room)
 if(!memories.length&&!piece)return
 const frame=group(root,3.73,3.2,-3.22),k=new Kit()
 frame.name='FamilyPhotos'
 k.box('#73452f',0,-.71,0,2.68,.16,.68)
 k.box('#e8b462',0,-.59,.02,2.75,.1,.71)
 if(memories.length){
  const event=memories.at(-1)
  frame.userData.keepsake=event.item[0]
  k.soft('#884426',-.26,.05,0,1.65,1.33,.20,.08)
  k.soft('#f3af40',-.26,.05,.10,1.55,1.23,.10,.04)
  k.box('#fff3db',-.26,.05,.16,1.40,1.06,.04)
  k.box('#89c7c3',-.26,.09,.19,1.31,.85,.04)
  for(const [i,[id,mood]] of event.lines.entries()){
   const tex=new T.TextureLoader().load(portrait(id,mood))
   tex.colorSpace=T.SRGBColorSpace
   const photo=panel(frame,tex,-.26+(i?1:-1)*.29,.08,.22+i*.015,.76,.76,0,0,false)
   photo.name=id
  }
  k.cyl('#cb633c',.90,-.33,.02,.24,.41,.16)
  for(let i=-1;i<=1;i++){
   k.beam('#427553',[.90,-.13,0],[.90+i*.22,.30-Math.abs(i)*.13,0],.026)
   k.ball(i?'#fff0c0':'#e87c77',.90+i*.22,.33-Math.abs(i)*.13,0,.15)
  }
 }else{
  frame.name='CandyDrawer'
  frame.userData.keepsake=piece
  k.soft('#71392c',0,-.26,.05,2.11,.52,.60,.07)
  k.box('#d78b4d',0,-.26,.36,1.94,.40,.04)
  k.ball('#ffd15d',0,-.23,.42,.09)
  for(const x of [-.4,.4]){
   if(piece==='earrings'){
    k.wire('#ffbd43',[x-.11,.71,.08],[x+.11,.71,.08],.31,.035)
    k.ball('#e85054',x,.26,.08,.19,.21,.10)
    for(const sign of [-1,1])k.box('#ffb64c',x+.19*sign,.26,.08,.25,.21,.20,0,0,.7)
   }else{
    k.ball('#e54346',x,.2,.08,.23,.19,.17)
    for(const sign of [-1,1])k.ball('#fff1ac',x+.23*sign,.2,.08,.11,.2,.12)
   }
  }
 }
 k.done(frame)
}

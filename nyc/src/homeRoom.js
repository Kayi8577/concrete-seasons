import * as T from 'three'
import {group,Kit,panel,sign} from './kit.js'

// A compact Roosevelt Island studio that gradually opens up as the player
// buys furniture and renovates. The same base mesh is baked for native play.
export function homeRoom(ny){
 const h=ny?.home||{level:0,items:[],petOut:false}
 const root=group(),k=new Kit(),lights=new Kit(),spots=[],blocks=[]
 const cream='#f7e9d2',oak='#b47751',walnut='#70504a',teal='#437c78',ink='#304954',sun='#e4ac65'
 const block=(x,z,w,d)=>blocks.push({x,z,w,d})
 const spot=(id,x,z,w=1.5)=>spots.push({id,x,z,h:1.5,w})
 k.soft('#b78967',0,-.39,0,12.6,.75,8.25,.17)
 for(let x=-5.9;x<6;x+=.68)k.box(x/.68%3<1?'#d9a779':'#c99267',x,-.014,0,.668,.055,7.85)
 k.box('#e8d7bc',0,2.35,-4.03,12.35,4.75,.21)
 for(let side of [-1,1])k.box('#ead8bd',side*6.13,2.33,0,.22,4.7,8.1)
 k.box(walnut,0,.72,-3.9,12.2,1.35,.16)
 k.box(cream,0,1.42,-3.77,12.16,.07,.13)
 for(let x of [-3.8,0,3.8]){
  k.box('#597d84',x,2.76,-3.82,2.7,2.28,.1)
  k.box('#b9d9dc',x,2.78,-3.72,2.5,2.08,.035)
  for(let j=0;j<5;j++)k.box(j%2?'#78909b':'#668389',x-1+j*.52,2.06+j%3*.16,-3.685,.48,.88+j%3*.32,.023)
  k.box(cream,x,2.76,-3.63,.075,2.2,.09)
  k.box(cream,x,3.89,-3.63,2.68,.073,.09)
 }
 k.box(walnut,0,4.72,-3.99,12.55,.24,.36)
 k.box(oak,0,.012,3.9,12.15,.1,.12)
 panel(root,sign('YOUR ISLAND HOME',teal,cream,512,90,70),0,3.95,-3.51,3.9,.68,0,0,false)
 // Starter bed, a small kitchen and moving boxes make the first day feel lived in.
 k.soft(walnut,-3.56,.35,-1.66,3.42,.65,1.92,.15)
 k.soft('#eff4ed',-3.56,.76,-1.66,3.16,.27,1.68,.19)
 k.soft('#e4a877',-4.39,.95,-2.15,1.21,.33,.64,.18)
 k.soft('#92b5b0',-3.14,.91,-1.7,1.65,.12,1.37,.13)
 block(-3.56,-1.64,3.75,2.15);spot('homeBed',-3.5,-.35,2.3)
 k.box('#527e79',3.95,.72,-2.44,3.56,1.42,1.05)
 k.soft(cream,3.95,1.48,-2.44,3.74,.18,1.18,.055)
 k.box('#a5bec2',4.13,1.59,-2.4,1.13,.07,.79)
 for(let dx of [-.34,.34])k.cyl(ink,4.13+dx,1.66,-2.4,.16,.032,.16,12)
 block(3.95,-2.4,3.94,1.57)
 k.box(oak,-1.09,.47,-2.5,1.12,.94,.89)
 k.box('#dfb584',-1.09,1,-2.5,1.16,.12,.92)
 k.box('#d4bd96',-.99,1.14,-2.45,.58,.18,.48)
 block(-1.09,-2.5,1.42,1.25)
 for(let x of [2.5,3.36]){
  k.box('#b88a60',x,.45,1.87,.75,.82,.75)
  k.box('#e5be90',x,.87,1.87,.82,.07,.82)
 }
 block(2.94,1.87,1.85,1.18)
 spot('homeWindow',0,-2.74,2.5)
 spot('homeDecor',2.2,.2,2.1)
 spot('exit',0,3.27,2.4)
 // The folding screen gives the starter studio a smaller living area.
 if(h.level===0){
  for(let z of [-1.18,-.42,.34])k.box(z===-.42?'#d9b787':'#bc8d70',1.03,1.48,z,.16,2.83,.7,0,z*.09)
  block(1.03,-.43,.25,2.47)
 }else{
  k.soft('#d4ac76',1.12,.48,-.49,1.66,.75,1.03,.11)
  k.box(teal,1.14,1.12,-.52,1.38,.085,.75)
  if(h.level===2){
   k.soft(teal,0,.46,-3.1,2.46,.75,1.05,.16)
   k.soft('#e7c394',0,.89,-3.1,2.2,.22,.81,.12)
   lights.ball('#ffdf9a',0,3.25,-3.18,.48,.12,.1)
  }
 }
 if(h.items.includes('lamp')){
  k.cyl(walnut,-5.15,1.16,-2.56,.06,2.28,.08)
  k.cyl('#d8a873',-5.15,2.41,-2.56,.46,.55,.32,14)
  lights.ball('#ffe7aa',-5.15,2.22,-2.56,.23)
 }
 if(h.items.includes('shelf')){
  k.box(walnut,5.17,1.2,.62,.96,2.4,1.63)
  for(let y of [.42,1.18,1.95]){
   k.box(oak,5.17,y,.62,1.12,.1,1.78)
   for(let i=0;i<5;i++)k.box(['#eab966','#7fabb0','#c47a68'][i%3],4.87+i*.13,y+.18,.67,.12,.29,.43)
  }
  block(5.17,.62,1.3,1.92)
 }
 if(h.items.includes('sofa')){
  k.soft(teal,-2.61,.55,2.03,2.76,.92,1.17,.16)
  k.soft('#356865',-2.61,1.12,2.51,2.83,1.0,.29,.15)
  for(let i of [-1,1])k.soft(i===1?sun:cream,-2.61+i*.78,.93,1.99,.53,.26,.52,.11)
  block(-2.61,2.08,3.22,1.55)
 }
 if(h.items.includes('petbed')){
  k.soft('#bd7e68',-4.8,.17,2.57,1.38,.26,1.03,.18)
  k.soft('#f0d5a7',-4.8,.32,2.57,1.04,.16,.73,.15)
 }
 k.done(root)
 const lamp=new T.MeshLambertMaterial({vertexColors:true,emissive:0xffcd80,emissiveIntensity:.27})
 lights.done(root,false,false,lamp)
 const pet=ny?.intro?.pet?.kind
 const locals=pet&&pet!=='none'&&!h.petOut?[{kind:pet==='cat'?'companioncat':'dog',x:-4.7,z:2.15,yaw:.42}]:[]
 return {root,indoors:true,spawn:{x:0,z:1.5},spots,blocks,locals,update(t,n){lamp.emissiveIntensity=.25+n*.5}}
}

import {Kit,blob,PI,TAU,group,rand,disposeGroup} from './kit.js'
export const beds=Array.from({length:6},(_,i)=>({x:1.45+(i%3)*2.6,z:i>2?2.05:-.65}))
function plant(k,id,x,y,z,s,seed){
 const r=rand(seed)
 function leaf(x,y,z,a,u,w,c){k.ball(c,x+Math.sin(a)*u*.54,y+u*.25,z+Math.cos(a)*u*.54,w,u*.175,u*.58,a,-.45,r(-.4,.4))}
 const greens=['#3f8845','#8abb38','#539834','#b5d948','#7daf3a','#539642']
 const h=s*({tomato:.83,mint:.54,sunflower:1.46,berry:.39,seed:.2}[id])
 k.beam('#4f8b33',[x,y,z],[x,y+h,z],s*.036,s*.025)
 for(let i=0;i<(id==='seed'?3:8);i++){
  const a=i*2.4+r(-.2,.2)
  leaf(x,y+h*(i/10),z,a,(id==='sunflower'?.36:.4)*s*r(.75,1.19),s*.133,id==='mint'?['#2a9f72','#53bd6e','#82ca56'][i%3]:greens[i%6])
 }
 if(id==='sunflower'){
  for(let i=0;i<11;i++){
   let a=i*TAU/11
   k.ball(i%2?'#ffcb16':'#ffaa08',x+Math.sin(a)*s*.215,y+h+Math.cos(a)*s*.174,z-Math.cos(a)*s*.11,.097*s,.153*s,.082*s,0,-.56,-a)
  }
  k.ball('#67361e',x,y+h,z+.045*s,s*.181,s*.185,s*.127,0,-.56)
 }else if(id==='tomato'||id==='berry'){
  for(let i=0;i<3;i++){
   const a=i*TAU/3+.3,tx=x+Math.sin(a)*s*.269,tz=z+Math.cos(a)*s*.269,ty=y+(i===0?.71:.9)*h
   let c=id==='tomato'?'#f13621':'#e32948'
   k.ball(c,tx,ty,tz,s*.159,s*.148,s*.154)
   if(id==='berry')k.cyl('#e82a3a',tx,ty-.114*s,tz,.147*s,.185*s,.032*s,9)
   for(let j=0;j<3;j++)k.ball('#45833e',tx,ty+s*.132,tz,s*.039,s*.022,s*.103,j*2.09,0,0,0)
   k.ball('#ffbaa1',tx-.066*s,ty+.077*s,tz+.114*s,.032*s)
  }
 }else if(id==='mint')for(let i=0;i<3;i++)k.ball('#c690ff',x,y+h+i*.078*s,z,s*(.09-i*.013),s*.084,s*.073)
}
export function makeCrops(scene){
 const roots=[],k=new Kit(),r=rand(969)
 for(let [i,{x,z}] of beds.entries()){
  blob(scene,x,z,3.5,2.65,.32)
  for(let sign of [-1,1]){
   for(let j=0;j<2;j++){
    k.soft(j?'#dc9657':'#b0693b',x,.102+j*.198,z+sign*.779,2,.185,.115,.028)
    k.soft(j?'#c37c42':'#a76334',x+sign*.942,.102+j*.198,z,.108,.185,1.54,.024)
   }
   for(let b of [-1,1]){
    k.soft('#865335',x+sign*.94,.231,z+b*.786,.156,.462,.154,.028)
    k.ball('#a0a496',x+sign*.94,.326,z+b*.87,.031)
   }
  }
 }
 k.done(scene)
 return plots=>{
  plots.forEach(({crop,stage},i)=>{
   const key=crop+stage
   if(roots[i]?.name===key)return
   if(roots[i])disposeGroup(roots[i])
   const {x,z}=beds[i],root=roots[i]=group(scene,x,0,z)
   root.name=key
   const q=rand(941+i),wet=stage===2
   k.soft(wet?'#5d382d':'#83503a',0,.19,0,1.83,.339,1.48)
   for(let j=0;j<2;j++){
    k.soft(wet?'#674133':'#905536',0,.35,-.318+j*.66,1.765,.103,.523,.05)
    for(let l=0;l<3;l++)if(crop)plant(k,stage===3?crop:'seed',-.584+l*.58+q(-.052,.052),.37,-.35+j*.673,stage<3?(stage===1?.56:.91):q(.82,1.168),449+i*375+l+j*9)
   }
   for(let j=0;j<24;j++)k.ball(wet?'#4b3023':j%2?'#734737':'#ad6940',q(-.8,.8),.387,q(-.609,.61),q(.04,.094),.046,.076,0,0,0,0)
   k.done(root)
  })
 }
}

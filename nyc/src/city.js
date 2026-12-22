import * as T from 'three'
import {PI,TAU,Kit,group,rand,canvas,clamp} from './kit.js'
const C=(a,b,u)=>'#'+new T.Color(a).lerp(new T.Color(b),u).getHexString()
function paintSky(ctx,w,h,night,dusk,season,cloud,eastRiver){
 const r=rand(90),mix=(a,b,c)=>C(C(a,b,dusk),c,night)
 const gradient=ctx.createLinearGradient(0,0,0,h*.32),mist=mix('#ffe4bb','#ffd78b','#8a86af')
 gradient.addColorStop(0,mix(cloud?(season===3?'#8ca8c9':'#91adba'):['#76cce7','#66bbdf','#89c6d2','#a0c0de'][season],'#ea9491','#263661'))
 gradient.addColorStop(.65,mix('#ffefca','#ffd093','#686596'))
 gradient.addColorStop(1,mist);ctx.fillStyle=gradient;ctx.fillRect(0,0,w,h)
 function box(x,y,sx,sy,color){ctx.fillStyle=color;ctx.fillRect(x,y,sx,sy)}
 function disk(x,y,a,b,color){ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y,a,b,0,0,TAU);ctx.fill()}
 if(night>.45)for(let j=0;j<120;j++)disk(r(0,w),r(0,h*.23),1.3,1.3,'#ffebc1')
 disk(w*.623,h*.079,h*.036,h*.036,mix('#fff8ce','#fff0ad','#fffae4'))
 for(let j=0;j<22;j++){
  const x=r(-100,w+100),y=r(20,h*.17),a=r(35,130)
  for(let n=0;n<6;n++){
   const f=1-Math.abs(n-2)/5
   disk(x+n*a*.32,y,a*.5,a*.3*f*r(.35,1.1),mix('#fff5dd','#ffdeaf','#575c88'))
  }
 }
 // Manhattan as paper-cut layers, with a distinctive stepped tower.
 for(let j=0;j<3;j++){
  let fill=mix(['#bdd2d6','#97bcc6','#6994aa'][j],['#e9ad92','#c38886','#9a7585'][j],['#565880','#404971','#303e64'][j])
  const base=h*(.193+.035*j)
  for(let x=-40;x<w;){
   let wide=r(17,58),top=base-r(30,142)
   if(x/w>.65&&x/w<.93)top+=66
   if(x/w>.45&&x/w<.49)top-=80
   let c=C(fill,mist,r(0,.28));box(x,top,wide,base-top,c)
   if(r()>.6)box(x+4,top-12,wide-10,13,c)
   if(r()>.84)box(x+8,top-38,2,40,c)
   box(x,top,wide*.25,base-top,C(c,'#ffdeb2',.08))
   for(let i=x+wide*.35;i<x+wide-4;i+=7)for(let k=top+6;k<base-8;k+=10)if(r()>.48)box(i,k,3,5,night>.4&&r()>.46?'#ffce85':C(c,mist,.28))
   x+=wide+r(1,6)
  }
  if(j===1){
   const x=w*.457,y=h*.047
   for(let [offset,width] of [[-32,3],[-5,9],[10,19],[24,35],[52,47],[91,59],[115,72]]){
    box(x-width/2,y+offset,width,base-y-offset,fill);box(x-width/2,y+offset,width*.33,base-y-offset,C(fill,mist,.4))
   }
   for(let i=-15;i<=18;i+=6)box(x+i,y+54,2,base-y-54,C(fill,mist,.48))
  }
 }
 const water=mix('#77becb','#eea683','#485681')
 box(0,.263*h,w,h,water)
 for(let i=0;i<400;i++)box(r(0,w),r(.263*h,.54*h),r(6,72),r(.5,3),C(water,mist,r(.1,.7)))
 const red=mix('#bd7262','#ae6157','#544061'),steel=mix('#8b6361','#884d54','#342e54')
 const road=h*.204
 if(eastRiver){
  // The cantilever trusses of the Queensboro Bridge behind the tram.
  const frame=mix('#a07462','#a06044','#484462')
  const trim=mix('#c5926f','#cc8259','#896c77')
  function beam(x1,y1,x2,y2,width,color){
   ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2)
   ctx.lineWidth=width;ctx.strokeStyle=color;ctx.stroke()
  }
  for(const base of [.19,.44,.69,.94]){
   const x=base*w,L=.25*w
   const high=t=>road-h*(.106-.084*Math.pow(4*t*(1-t),.66))
   for(let j=0;j<20;j++){
    const a=x+L*j/20,b=x+L*(j+1)/20,ya=high(j/20),yb=high((j+1)/20)
    beam(a,ya,b,yb,6,frame)
    beam(a,ya,a,road,2.7,trim)
    beam(a,j%2?ya:road,b,j%2?road:yb,3.5,frame)
   }
   for(let dx of [-12,12]){
    box(x+dx-5,road-h*.113,10,h*.172,frame)
    box(x+dx-7,road-h*.12,14,16,trim)
    box(x+dx-3,road-h*.124,6,7,frame)
   }
   box(x-23,road+12,46,77,steel);box(x-26,road+5,52,13,trim)
   box(x-14,road-h*.106,28,7,frame)
   for(let j=0;j<4;j++){
    const y=road-147+j*34
    beam(x-11,y,x+11,y+34,3,frame);beam(x+11,y,x-11,y+34,3,frame)
   }
  }
  box(w*.19,road,w*.81,10,steel);box(w*.19,road-11,w*.81,5,trim)
 }else for(let x of [w*.53,w*.78,w*1.03]){
  const a=x-w*.25
  for(let i=0;i<=56;i++){
   let t=i/56,y=road-h*(.117-.31*t*(1-t)),xx=a+t*(x-a)
   if(i%2===0)box(xx,y,1.4,road-y,red)
   disk(xx,y,5,3,red)
  }
  for(let k of [-13,13]){box(x+k-4,road-h*.127,9,h*.221,steel);box(x+k-4,road-h*.127,4,h*.221,red)}
  for(let k of [0,23,50,98,145])box(x-16,road-h*.117+k,32,7,red)
 }
 box(w*.28,road,w*.72,9,steel);box(w*.28,road,w*.72,3,red)
 for(let i=0;i<4;i++){
  const x=w*r(.08,.96),y=r(.28,.35)*h
  box(x,y,38,8,'#f9e3ba');box(x+4,y-10,22,10,'#fff7d7');box(x+21,y-14,5,5,red)
 }
}
export function makeCity(scene){
 const stage=group(scene),k=new Kit(),lit=new Kit(),r=rand(77)
 const sky=canvas(2400,1440,()=>{});sky.minFilter=T.LinearFilter;sky.generateMipmaps=false
 scene.background=sky
 // Streets running around the rooftop
 const facades=['#bf7764','#bc8e78','#a56658','#ac6860','#dcae7a','#6f9791']
 function house(x,z,w,d,y,index){
  const color=facades[index%facades.length]
  k.box(color,x,y-7,z,w,14,d).box('#706264',x,y,z,w+.34,.28,d+.33).box('#b1ada0',x,y+.17,z,w+.15,.16,d+.15)
  k.box('#7f8c8c',x,y+.27,z,w-.45,.08,d-.45)
  const side=x>0?-1:1
  for(let j=1;j<7;j++){
   let f=y-1.65-2.04*(j-1)
   for(let i=-w/2+1;i<=w/2-.65;i+=1.63){
    const a=x+i,b=z+d/2
    k.box('#6f5053',a,f,b,.97,1.53,.14)
    ;(r()<.32?lit:k).box('#385467',a,f,b+.08,.72,1.28,.08)
    k.box('#927874',a,f+.1,b+.15,.78,.08,.08).box('#eac4a2',a,f-.74,b+.1,1.05,.13,.32)
   }
   for(let i=-d/2+1;i<d/2-.43;i+=1.7){
    let a=x+side*w/2
    k.box('#704e4b',a,f,z+i,.09,1.54,.98)
    ;(r()<.28?lit:k).box('#406175',a+.07*side,f,z+i,.11,1.28,.71)
    k.box('#d7b195',a+.15*side,f-.72,z+i,.3,.13,1.02)
   }
  }
  if(index%3===0){
   let a=x,b=z+.55
   for(let i of [-.65,.65])for(let j of [-.65,.65])k.cyl('#403d4c',a+i,y+.89,b+j,.085,1.4)
   k.cyl('#9c6553',a,y+2.73,b,1.15,2.35,1.15,14)
   for(let j of [1.65,2.27,3.15,3.8])k.cyl('#534b4b',a,y+j,b,1.18,.1,1.18,14)
   k.cyl('#516270',a,y+4.28,b,.055,.88,1.42,14)
  }else{
   k.box('#acb1a7',x+.65,y+.76,z,2.1,1,1.8).box('#76858a',x+.65,y+1.28,z,2.24,.13,1.95)
   for(let i=0;i<4;i++)k.box('#3b5763',x+.66,y+.5+i*.18,z+.91,1.8,.09,.04)
   for(let i=0;i<3;i++)k.cyl('#634e4a',x-1.3-i*.5,y+.89,z-.35,.14,1.55)
  }
 }
 ;[[-14,4,6,8,-2.5],[-14,-5,7,7,-1.9],[-12,-16,5,7,-3.4],[15,4.6,7,7,-2.9],[15,-4,7,7,-1.8],[16,-16,6,7,-4.6],[-20,-2,4,8,1.6],[22,1,6,9,.2],[1,-17,6,6,-5.2],[8,-16,6,6,-4.6],[-5,-17,6,6,-4.3]].forEach((a,i)=>{if(a[1]>-12)house(...a,i)})
 for(let i=0;i<26;i++){
  let x=r(-19,19),z=r(-10,-7),y=r(-4.1,-2)
  for(let j=0;j<5;j++)k.ball(['#58916b','#75a36c','#97bd6e'][j%3],x+r(-.8,.8),y+r(-.6,.6),z+r(-.6,.6),r(.76,1.3),1.05,1.1)
 }
 // Riveted elevated railway and moving stainless steel cars
 const line=group(scene,0,-2.86,-10.8);line.rotation.y=.233;line.scale.set(.8,.77,.82)
 const rail=new Kit()
 rail.box('#364952',0,-.4,0,58,.72,2.55)
 for(let j of [-1,1]){
  for(let i of [-.78,-.04])rail.box('#798d8b',0,i,j*1.3,58,.11,.18)
  rail.box('#987969',0,.12,j*.68,58,.16,.13)
  for(let x=-28;x<29;x+=.88)rail.box('#637578',x,-.38,j*1.32,.1,.69,.12)
 }
 for(let x=-27;x<28;x+=5.3){
  rail.box('#485861',x,-5,0,.46,9,1.7)
  for(let sign of [-1,1])rail.beam('#53666b',[x,-2.35,1],[x+sign*1.7,-.68,1],.14)
 }
 rail.done(line,false,false)
 const cars=group(line),train=new Kit(),lights=new Kit()
 for(let n=0;n<5;n++){
  let x=7.4*n
  train.soft('#d7dfd7',x,1.35,0,7.21,2,2.06,.21).box('#809ca3',x,2.35,0,6.46,.13,1.65)
  train.box('#1d5263',x,1.62,1.033,7.04,.9,.05).box('#d55538',x,1.03,1.04,7.02,.2,.04)
  for(let i of [-2.11,0,2.11]){
   train.box('#95b2b5',x+i,1.33,1.074,1,1.8,.05).box('#3f6170',x+i,1.37,1.11,.04,1.73,.02)
   for(let j of [-.21,.21])lights.box('#729aa1',x+i+j,1.62,1.12,.31,.62,.03)
  }
  for(let i of [-2.96,-1.04,1.04,2.96]){
   lights.box('#82afb6',x+i,1.62,1.077,.68,.62,.04)
   train.box('#63818a',x+i,2.45,0,.68,.16,.84).cyl('#334654',x+i,.39,.58,.24,.42,.24,12,PI/2)
  }
  for(let j of [-1,1]){
   train.box('#284858',x+3.601*j,1.5,0,.06,1,1.8)
   lights.box('#ffe88c',x+3.641*j,.8,.6,.08,.26,.26)
  }
 }
 train.done(cars,false,false);k.done(stage,false,false)
 const glow=new T.MeshLambertMaterial({vertexColors:true,emissive:0xffb455})
 lit.done(stage,false,false,glow);lights.done(cars,false,false,glow)
 let old='',passed=false
 return (t,night,dusk,season,rain,onTrain,eastRiver=false)=>{
  const key=[night,dusk,season,rain,eastRiver].join()
  const visible=Math.min(1,innerWidth/innerHeight/1.60);sky.repeat.x=visible;sky.offset.x=(1-visible)*.53
  if(key!==old){paintSky(sky.image.getContext('2d'),2400,1440,night,dusk,season,rain,eastRiver);sky.needsUpdate=true;old=key;glow.emissiveIntensity=.13+night*1.2}
  cars.position.x=20-((t*3.1+18)%93)
  if(cars.position.x<10&&!passed){onTrain?.();passed=true}
  if(cars.position.x>10)passed=false
 }
}

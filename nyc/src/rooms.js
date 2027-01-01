import * as T from 'three'
import {Kit,group,panel,sign,rand,PI} from './kit.js'

// Four cutaway sets on Main Street. This geometry also feeds Godot's scene exporter.
export const doors={homeDoor:'myhome',apartment:'flat',grocer:'store',diner:'cafein',library:'books'}
export const roomNames={myhome:'你的河景小屋',flat:'河景公寓 3B',store:'島上鮮果店',cafein:'渡口小館',books:'社區圖書館'}
export const roomProps={myhome:['homeBed','homeWindow','homeDecor'],flat:['radioRI','tableRI'],store:['produce','till'],cafein:['stove','booth'],books:['archive','shelf']}
export function room(id){
 const root=group(),k=new Kit(),l=new Kit(),rng=rand(177),spots=[],blocks=[]
 const ink='#243541',dark='#5b3430',cream='#fff0d1',wood='#b36b45',gold='#edb453',mint='#8ccbb0',green='#185653',chili='#c54235'
 const [wall,edge,pattern,owner,title]={
  flat:['#ebbe83','#a25541','#b44539','mina','3B   ·   EAST RIVER'],
  store:['#a8cda2','#34594a','#366c50','jun','FRUIT   &   VEG'],
  cafein:['#ffe1aa','#95332e','#b03836','theo','PIER   DINER'],
  books:['#e2b790','#224950','#166458','mina','ISLAND   LIBRARY']
 }[id]
 const block=(x,z,w,d)=>blocks.push({x,z,w,d})
 const spot=(id,x,z,h,w)=>spots.push({id,x,z,h,w})
 function tag(txt,x,y,z,w,h,bg=edge,fg=cream){panel(root,sign(txt,bg,fg,512,Math.round(512*h/w),Math.round(330*h/w)),x,y,z,w,h,0,0,false)}
 function round(c,x,y,z,r,h,b=r){k.cyl(c,x,y,z,r,h,b,12)}
 function planter(x,z,y=0){
  round('#c3623a',x,y+.25,z,.37,.5,.27);round('#ef9761',x,y+.48,z,.4,.12)
  for(let j=0;j<9;j++){
   let a=j*2.4
   k.ball(j%2?'#317856':'#7bbf62',x+Math.cos(a)*.21,y+.82+(j%4)*.11,z+Math.sin(a)*.21,.18,.51,.13,-a,0,.63)
  }
 }
 function legs(x,z,w,d,h,c=dark){
  for(let a of [-1,1])for(let b of [-1,1])k.box(c,x+a*(w/2-.18),h*.5,z+b*(d/2-.15),.13,h,.13)
 }
 function desk(x,z,w,d,h,top){
  legs(x,z,w,d,h)
  k.soft(top,x,h,z,w,.18,d,.06)
  block(x,z,w+.74,d+.74)
 }
 function food(x,y,z,c){
  round(cream,x,y+.06,z,.4,.09,.27)
  round(c,x,y+.105,z,.325,.028)
  for(let j=-1;j<=1;j++)k.ball(j===0?'#499753':'#fff4ac',x+j*.12,y+.14,z+j*.06,.07,.04,.06)
 }
 function book(x,y,z,c,turn=0){
  k.box(c,x,y+.078,z,.72,.155,.48,turn);k.box(cream,x,y+.08,z,.725,.089,.43,turn)
 }
 // Recessed wooden stage with oak end caps and a low, open fourth wall.
 k.soft(edge,0,-.42,0,12.66,.81,8.89,.17)
 k.box(wood,0,-.14,4.39,12.38,.14,.12)
 for(let i=0;i<16;i++)for(let j=0;j<11;j++){
  const tile=id==='cafein'?(i+j)%2?'#94b7a9':'#fff2d5':['#dda370','#dea779','#edbe8c','#e7b27c'][Math.floor(rng(0,4))]
  k.box(tile,(i-7.5)*.77,-.05,(j-5)*.77,.762,.1,.762)
 }
 k.box(wall,0,2.34,-4.15,12.4,4.8,.28)
 for(let i of [-1,1]){
  k.box(edge,i*6.1,2.3,-4.02,.22,4.83,.34)
  k.box(edge,i*6.1,1.78,-2.61,.21,3.64,2.92)
  k.box(wall,i*6.1,.52,1.53,.21,1.12,5.32)
  k.box(edge,i*6.1,1.09,1.53,.26,.16,5.32)
  k.box(cream,i*6.1,3.63,-2.61,.26,.12,3.03)
  k.box(edge,i*4.14,.115,4.22,4.13,.3,.21)
 }
 k.box(edge,0,4.75,-4.15,12.63,.25,.41)
 k.box(edge,0,.62,-3.98,12,.97,.1)
 k.box(cream,0,1.16,-3.93,12,.1,.13)
 for(let i=0;i<24;i++)k.box(wood,-5.73+i*.5,.62,-3.92,.04,.96,.12)
 for(const x of [-3.86,0,3.86]){
  k.box(edge,x,2.88,-3.94,3.14,2.94,.22)
  k.box('#bce3e1',x,2.88,-3.81,2.92,2.73,.1)
  for(let i=0;i<8;i++){
   const h=rng(.49,1.64),a=x-1.23+i*.35
   k.box(i%2?'#7497ab':'#98b0b2',a,1.54+h/2,-3.74,.35,h,.05)
   for(let j=0;j<Math.floor((h-.1)/.25);j++)l.box('#ffe4a0',a,1.69+j*.245,-3.707,.135,.086,.02)
  }
  k.box(cream,x,2.88,-3.64,.093,2.75,.115)
  k.box(cream,x,3.14,-3.64,2.91,.085,.114)
  k.box(cream,x,1.46,-3.69,3.12,.12,.49)
 }
 tag(title,0,3.86,-3.52,3.14,.61)
 for(let x of [-1.92,1.92]){
  round(ink,x,4,-2.27,.027,1.68)
  round(pattern,x,3.21,-2.27,.168,.42,.47)
  round(gold,x,3,-2.27,.478,.056)
  l.ball('#ffe187',x,2.988,-2.27,.206,.159,.206)
 }
 k.box(pattern,0,.015,3.39,2.88,.034,1.22)
 tag('MAIN ST   ↗',0,.46,4.18,2.31,.5)
 spot('exit',0,3.83,.8,2.5)
 planter(-5.29,3.14);block(-5.29,3.14,1.51,1.53)
 planter(5.31,3.14);block(5.31,3.14,1.51,1.53)
 let local
 if(id==='flat'){
  k.box('#c06043',.24,.014,.43,6.3,.024,3.79)
  for(let a of [-1,1])for(let i=0;i<3;i++)k.box(i===1?mint:cream,.24,.03,.43+a*(1.55-i*.15),5.93,.02,.082)
  // Upholstered sofa and two cushions.
  k.soft(green,.28,.48,-2.36,3.41,.83,1.45,.17)
  k.soft('#38766c',.28,1.1,-2.88,3.44,1.17,.49,.19)
  for(let a of [-1,1]){
   k.soft('#438a79',.28+a*.75,.87,-2.11,1.43,.24,.94,.117)
   k.soft(a===1?gold:cream,.28+a,.0+1.27,-2.31,.68,.62,.29,.134,.17,-.25,.12)
  }
  block(.28,-2.4,4.22,2.3)
  desk(-3.87,-1.77,2.89,1.31,.88,wood)
  k.soft('#7f402a',-3.86,1.59,-1.71,1.91,1.24,.72,.2)
  k.soft('#f3bc72',-3.86,1.58,-1.338,1.65,.92,.034,.016)
  for(let j=-3;j<=3;j++)k.box(dark,-4.15,1.57+j*.097,-1.31,.84,.041,.045)
  for(let j of [-1,1])k.cyl(ink,-3.34,1.57+.21*j,-1.29,.15,.1,.15,12,PI/2)
  k.beam(ink,[-3.65,2.02,-1.84],[-2.95,2.97,-1.84],.022)
  tag('88.6',-3.84,2.37,-1.53,1.18,.34)
  spot('radioRI',-3.86,-1.29,2.62,2.55)
  desk(3.33,-.31,2.83,1.93,1,wood)
  for(let j of [-1,1])food(3.33+j*.66,1.1,-.26,'#ed5930')
  round(mint,3.31,1.35,-.79,.13,.51,.21)
  for(let i=-1;i<=1;i++)k.ball('#ffbd44',3.31+i*.16,1.74,-.79,.19)
  spot('tableRI',3.33,.04,1.78,3)
  planter(5.15,-2.57);block(5.15,-2.57,1.53,1.53)
  local=[-1.43,.08]
 }else if(id==='store'){
  for(let i=0;i<3;i++){
   let x=-4.71+i*1.32
   for(let j=0;j<3;j++){
    let z=-2.79+j*1.06,y=1.36-j*.32
    k.box(wood,x,y*.5,z,1.29,y,1.04)
    for(let a of [-1,1])k.box('#ffca87',x,y,z+a*.46,1.29,.22,.088)
    for(let m=0;m<3;m++)for(let n=0;n<2;n++){
     let fx=x+(m-1)*.36,fz=z+(n-.5)*.38
     k.ball([chili,'#84b440','#ef982c','#e5b82c','#763e6a','#438847','#fb6830','#ffcf61','#de4634'][i*3+j],fx,y+.188,fz,.207,.21,.209,0,0,0,0)
     k.box(green,fx,y+.393,fz,.133,.051,.055,.55)
    }
   }
  }
  tag('LOCAL   ·   $4',-3.4,2.35,-2.82,2.4,.51)
  block(-3.38,-1.77,4.71,4);spot('produce',-3.42,-.55,1.79,3.87)
  for(let j=0;j<3;j++){
   let y=.55+j*.83
   k.box(dark,3.42,y,-3.19,4.43,.123,.82)
   for(let a=0;a<11;a++){
    let x=1.47+a*.396
    round([green,chili,gold][(j+a)%3],x,y+.36,-3.14,.148,.57)
    round(cream,x,y+.39,-3.14,.152,.24)
    round(dark,x,y+.661,-3.14,.118,.065)
   }
  }
  block(3.42,-3.2,5.02,1.55)
  k.box(green,3.64,.61,.31,3.17,1.22,1.21)
  desk(3.64,.31,3.36,1.39,1.19,cream)
  tag('CHECK OUT',3.65,.62,.94,2.5,.49)
  k.soft(ink,3.07,1.56,.25,.92,.57,.59,.06)
  tag('$ 4.00',3.07,1.67,.561,.74,.21,green)
  for(let j of [-1,1])k.box('#b48246',4.45+.32*j,1.61,.41,.54,.66,.51)
  spot('till',3.66,.362,2.03,3.25);local=[2.04,-1.39]
 }else if(id==='cafein'){
  k.box('#375156',-3.33,.78,-2.78,4.16,1.56,1.42)
  k.box('#97a7a6',-3.33,1.61,-2.78,4.25,.16,1.54)
  k.box('#b7bec0',-3.33,3.26,-3.15,4.21,.45,1.17)
  for(let i=-1;i<=1;i++){
   let x=-3.34+i*1.26
   round(ink,x,1.71,-2.72,.51,.11)
   round(i===0?chili:mint,x,2.02,-2.72,.44,.53)
   round(gold,x,2.29,-2.72,.38,.04)
   k.box(ink,x,2.12,-2.72,1.17,.1,.14)
   k.cyl(cream,x,1.19,-2.06,.132,.117,.132,12,PI/2)
  }
  block(-3.33,-2.78,4.93,2.23);spot('stove',-3.33,-2.03,2.61,4.01)
  for(let side of [-1,1]){
   let x=3.52+side*1.48
   k.soft(chili,x,.51,-1.21,1.06,.97,2.9,.16)
   k.soft('#ac3231',x+.44*side,1.17,-1.21,.27,1.36,2.91,.126)
   k.box(cream,x+.44*side,1.58,-1.21,.281,.12,2.921)
  }
  desk(3.51,-1.23,1.87,2.57,1.13,cream)
  block(3.52,-1.15,4.93,3.87)
  for(let j of [-1,1])food(3.49,1.23,-1.22+j*.66,'#ba2e23')
  spot('booth',3.5,-.23,1.78,3.79)
  desk(-3.93,1.38,3.03,1.18,1.14,'#e1ac79')
  for(let i=-1;i<=1;i++){
   round(ink,-3.93+i,.493,2.39,.083,.944)
   round(chili,-3.93+i,.953,2.39,.39,.16)
  }
  block(-3.9,2.22,3.73,1.89)
  local=[-1.66,-.55]
 }else{
  for(let i=0;i<5;i++){
   let y=.29+i*.676
   k.box(wood,3.6,y,-2.68,4.07,.14,.82)
   for(let j=0;j<17;j++){
    const h=rng(.37,.58)
    k.box([green,chili,mint,gold,ink,'#95564a'][Math.floor(rng(0,6))],1.77+j*.229,y+.07+h/2,-2.63,.21,h,.43)
    k.box(cream,1.77+j*.229,y+.21,-2.4,.17,.044,.051)
   }
  }
  for(let i of [-1,1])k.box(dark,3.6+i*2,.0+1.91,-2.68,.144,3.66,.85)
  tag('LOCAL   HISTORY',3.6,3.79,-2.39,3.27,.465)
  block(3.6,-2.67,4.8,1.79);spot('shelf',3.61,-2.31,3.72,3.88)
  desk(-3.45,-.69,3.68,1.93,1.08,wood)
  for(let i=0;i<4;i++)book(-4.51,1.17+i*.16,-.67,[green,cream,chili,gold][i],i*.13)
  k.box(cream,-3.32,1.187,-.64,1.36,.023,1.11,.29)
  for(let i=0;i<2;i++)k.box('#364952',-3.6+.48*i,1.209,-.61,.35,.024,.62,.27)
  round(gold,-2.34,1.63,-1.11,.047,.93)
  round(green,-2.34,2,-1.11,.231,.41,.44)
  spot('archive',-3.45,-.57,1.96,3.86)
  k.box(green,2.36,.013,.54,4.4,.025,2.62)
  for(let a of [-1,1])k.soft(a===1?chili:gold,2.71+a*1.04,.237,.25,1.3,.46,1.3,.21,.35)
  block(2.71,.25,4.21,2)
  local=[-1.09,-2.05]
 }
 k.done(root)
 let lamps=new T.MeshLambertMaterial({vertexColors:true,emissive:0xffcd72,emissiveIntensity:.32})
 l.done(root,false,false,lamps)
 return {root,indoors:true,spawn:{x:0,z:1.5},spots,blocks,locals:[{kind:owner,x:local[0],z:local[1],yaw:.12}],update(t,n){lamps.emissiveIntensity=.3+n*.65}}
}

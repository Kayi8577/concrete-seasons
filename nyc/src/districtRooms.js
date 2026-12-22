import * as T from 'three'
import {Kit, group, sign, panel, rand, PI, TAU} from './kit.js'

// Cutaway miniature sets. Only the current room is built. Static details are
// batched together and each moving prop has its own transform for the baker.
const ink='#233745', coffee='#512e2a', oak='#ad6739', honey='#dd964e', sand='#f0c17d'
const ivory='#fff1cc', milk='#fff6e5', gold='#f7bc38', orange='#f57431', red='#c93932'
const rose='#ff9084', grape='#834966', jade='#20665b', mint='#69bbaa', leaf='#79a845'
const sea='#296084', sky='#89d4e6', steel='#96a8ac', violet='#73548d', corn='#ffe28b'

const districts={
 mh:['#293f53','#517d83','#ffd9aa','#be784d','#d18b59'],
 cp:['#225944','#648d59','#edd9a3','#bb8962','#d7a87b'],
 ts:['#442748','#9e2938','#f0a876','#9e5540','#b36344'],
 bk:['#283c46','#a44730','#e8b694','#ab704f','#bf8161'],
 qn:['#703528','#ae2d25','#ffda96','#bc6f3e','#c98345'],
 bx:['#313862','#348575','#eca846','#b3764c','#bd8354'],
 si:['#224766','#38859a','#fff0cd','#b38864','#d0a87f']
}
const titles={
 mhhome:'NEGATIVES    •    35 mm',mhshop:'EAST SIDE   /   FLOWERS',mhfood:'OPEN    24    HOURS',
 cphome:'FIELD NOTES',cpshop:'PARK   CYCLES',cpfood:'THE   TEA   PAVILION',
 tshome:'WARDROBE    43',tsshop:'THE   VANISHING   ACT',tsfood:'MIDNIGHT    JAZZ',
 bkhome:'LOFT    6B',bkshop:'WATER   ST.    PRINT',bkfood:'WOOD    FIRED',
 qnhome:'團 圓',qnshop:'福 光 燈 籠 舖',qnfood:'金 禾 茶 樓',
 bxhome:'SIDE    B',bxshop:'GRAND   SLAM',bxfood:'ISLAND   POT',
 sihome:'ST. GEORGE   /   1898',sishop:'BAIT   &   TACKLE',sifood:'HARBOR   CHOWDER'
}

export function districtRoom(door){
 const district=door.slice(0,2),kind=door.slice(2)
 if(!titles[door])throw new Error('Unknown interior '+door)
 const [edge,accent,wall,floor,grain]=districts[district]
 const root=group(),k=new Kit(),lit=new Kit(),moves=[],spots=[],blocks=[]
 const rng=rand(300+Object.keys(titles).indexOf(door))
 const home=kind==='home',food=kind==='food'
 const owner=district+(home?'host':food?'chef':'keeper')
 const block=(x,z,w,d)=>blocks.push({x,z,w:w+.72,d:d+.72})
 const point=(letter,x,z,h,w)=>spots.push({id:door+letter,x,z,h,w})
 const tag=(text,x,y,z,w,h,bg=edge,fg=ivory,angle=0)=>{
  const H=Math.max(64,Math.round(512*h/w))
  return panel(root,sign(text,bg,fg,512,H,Math.floor(H*.69)),x,y,z,w,h,angle,0,false)
 }
 const ball=(c,x,y,z,w,h=w,d=w,rot=0,tilt=0)=>k.ball(c,x,y,z,w,h,d,rot,0,tilt,0)
 const round=(c,x,y,z,r,h,b=r,n=16)=>k.cyl(c,x,y,z,r,h,b,n)
 const disc=(c,x,y,z,r,d=.07)=>k.cyl(c,x,y,z,r,d,r,24,PI/2)
 const strip=(a,b,c,r=.03)=>k.beam(c,a,b,r,r,7)
 function animate(x,y,z,draw,move){
  const node=group(root,x,y,z),m=new Kit()
  draw(m);m.done(node)
  moves.push(t=>move(node,t*TAU/18))
 }
 // Segmented rings are also used as bicycle rims, window arches and handles.
 function ring(c,x,y,z,rx,ry=rx,r=.04,from=0,to=TAU,n=22){
  let prev
  for(let i=0;i<=n;i++){
   const a=from+(to-from)*i/n,p=[x+rx*Math.cos(a),y+ry*Math.sin(a),z]
   if(prev)strip(prev,p,c,r)
   prev=p
  }
 }
 function legs(x,z,w,d,h,c=coffee){
  for(let a of [-1,1])for(let b of [-1,1])k.box(c,x+a*(w/2-.15),h/2,z+b*(d/2-.15),.125,h,.125)
 }
 function table(x,z,w,d,h,c=oak){
  legs(x,z,w,d,h-.12)
  k.box(coffee,x,h-.19,z,w-.21,.22,d-.2).soft(c,x,h-.067,z,w,.134,d,.046)
  block(x,z,w,d)
 }
 function stand(x,z,w,d,h,c=accent,top=ivory){
  k.box(edge,x,.12,z,w-.24,.24,d-.16)
  k.box(c,x,h/2,z,w-.1,h-.14,d-.13)
  for(let j of [-1,1])k.box(edge,x+j*(w*.5-.17),h*.5,z+d*.5-.056,.096,h-.16,.06)
  k.box(top,x,h-.075,z,w,.15,d)
  block(x,z,w,d)
 }
 function stool(x,z,c=red,h=.78,r=.46){
  round(ink,x,.073,z,r*.74,.146)
  round(steel,x,h*.5,z,.107,h-.13)
  round(ink,x,h-.16,z,r*.93,.14)
  round(c,x,h-.067,z,r,.159,r*.97)
  block(x,z,r*2,r*2)
 }
 function roundTable(x,z,r,h,c){
  round(edge,x,.15,z,r*.53,.28,r*.64)
  round(oak,x,h*.5,z,.19,h-.12,.29)
  round(edge,x,h-.18,z,r*.94,.11,r*.9,24)
  round(c,x,h-.069,z,r,.14,r,28)
  block(x,z,r*1.8,r*1.8)
 }
 function rug(x,z,w,d,c,s=ivory){
  k.box(c,x,.012,z,w,.018,d)
  for(let i of [-1,1]){
   k.box(s,x,.024,z+i*(d*.5-.2),w-.24,.01,.068)
   k.box(s,x+i*(w*.5-.16),.024,z,.056,.01,d-.4)
   for(let j=0;j<14;j++)k.box(s,x-w*.46+j*w*.071,.015,z+i*d*.5,.049,.011,.24)
  }
 }
 function flower(x,y,z,c){
  strip([x,y,z],[x+.055,y+.49,z],jade,.018)
  ball(leaf,x-.061,y+.24,z,.08,.19,.056,.3,.65)
  ball(c,x+.05,y+.52,z,.166,.149,.155)
  ball(gold,x+.069,y+.55,z+.105,.073)
 }
 function plant(x,z,y=0,scale=1,flowers=false,c='#c0623f'){
  const s=scale
  round(c,x,y+.31*s,z,.43*s,.62*s,.311*s)
  round(c,x,y+.6*s,z,.47*s,.11*s)
  round(coffee,x,y+.66*s,z,.41*s,.04)
  for(let i=0;i<9;i++){
   const a=i*2.4
   ball(i%2?jade:leaf,x+Math.cos(a)*.26*s,y+(.92+i%3*.09)*s,z+Math.sin(a)*.26*s,.135*s,.51*s,.135*s,-a,-.64)
   if(flowers&&i%2)flower(x+Math.cos(a)*.36*s,y+.93*s,z+Math.sin(a)*.36*s,[rose,gold,orange][i%3])
  }
  if(y===0)block(x,z,.92*s,.92*s)
 }
 function bottle(x,y,z,c=jade,h=.72){
  round(c,x,y+h*.35,z,.135,h*.68,.159,10)
  round(c,x,y+h*.765,z,.069,h*.16,.134,10)
  round(c,x,y+h*.91,z,.072,h*.19)
  round(gold,x,y+h*.99,z,.08,.06)
  round(ivory,x,y+h*.36,z,.153,h*.22)
 }
 function cup(x,y,z,c=ivory){
  round(c,x,y+.185,z,.208,.36,.175)
  round(coffee,x,y+.367,z,.173,.015)
  ring(c,x+.206,y+.21,z,.101,.102,.031,-1.7,1.7,8)
 }
 function plate(x,y,z,r=.48,c=ivory){
  round(c,x,y+.054,z,r,.109,r*.8,20)
  round(milk,x,y+.111,z,r*.81,.021)
 }
 function openBook(x,y,z){
  k.box(accent,x,y+.06,z,1.28,.115,.9)
  for(let j of [-1,1]){
   k.box(ivory,x+.3*j,y+.137,z,.59,.058,.8)
   for(let i=0;i<4;i++)k.box(ink,x+.3*j,y+.17,z-.24+i*.128,.38,.008,.025)
  }
 }
 function bookcase(x,w,pages=false){
  k.box(coffee,x,1.62,-3.65,w,3.24,.19)
  for(let i of [-1,1])k.box(oak,x+i*(w/2-.066),1.64,-3.28,.13,3.28,.77)
  for(let j=0;j<4;j++){
   const y=.24+j*.98
   k.box(oak,x,y,-3.22,w+.09,.129,.86)
   if(j===3)break
   if(pages)for(let i=0;i<Math.floor((w-.38)/.237);i++){
    const h=rng(.52,.88),a=x-w/2+.26+i*.237
    k.box([red,sand,jade,sky,sea,rose][(i+j*4)%6],a,y+.065+h*.5,-3.16,.202,h,.55)
    k.box(gold,a,y+.259,-2.875,.135,.043,.033)
   }else for(let i=0;i<Math.floor((w-.24)/.39);i++)bottle(x-w/2+.32+i*.39,y+.06,-3.16,[jade,sea,grape,honey][(i+j)%4])
  }
  block(x,-3.29,w,.84)
 }

 function lamp(x,z,c=accent,length=1.28){
  const y=5.06-length
  round(ink,x,5.05-length/2,z,.029,length)
  round(gold,x,y,z,.142,.23)
  round(c,x,y-.25,z,.145,.386,.483)
  round(gold,x,y-.449,z,.492,.056)
  lit.ball('#ffe39a',x,y-.48,z,.218,.167,.219)
 }
 function frame(x,y,z,w,h,c,back=ivory){
  k.box(c,x,y,z,w,h,.118)
  k.box(back,x,y,z+.067,w-.165,h-.165,.04)
 }
 function cityWindow(x,w,type='city',y=2.64,h=3.09){
  const ledge=y-h/2
  const blue=type==='night'?'#34426d':type==='dusk'?'#ec8f76':'#90cfde'
  frame(x,y,-3.915,w,h,edge,blue)
  const seaView=type==='sea'||type==='lake'
  const sun=type==='night'?ivory:corn
  disc(sun,x+w*.23,y+h*.245,-3.794,Math.min(w*.117,.39),.025)
  if(seaView){
   k.box(sea,x,y-h*.254,-3.756,w-.22,h*.405,.04)
   for(let i=0;i<13;i++)k.box(i%2?ivory:sky,x+rng(-.37,.37)*w,y-h*rng(.12,.39),-3.725,rng(.13,.51),.043,.02)
   if(type==='sea'&&x<-.5){
    const boat=x-w*.18
    k.box(red,boat,y-.31,-3.68,.98,.198,.06)
    k.box(ivory,boat,y-.143,-3.68,.75,.146,.06)
    k.box(ink,boat,y+.055,-3.68,.087,.33,.055)
   }
  }
  if(type==='lake'||type==='trees'){
   for(let i=0;i<Math.floor(w/.51);i++){
    const a=x-w*.5+.36+i*.51,b=rng(.45,1.11)
    k.cyl(i%2?'#679553':'#3f7950',a,y-.131,-3.73,.018,b,.48,6)
   }
   if(type==='trees')k.box('#7e9e55',x,y-h*.31,-3.74,w-.23,h*.296,.045)
  }else if(!seaView){
   const n=Math.floor(w/.435)
   for(let i=0;i<n;i++){
    const hh=Math.min(h*.75,rng(.69,h*.641)),a=x-w*.5+.318+i*((w-.61)/Math.max(1,n-1))
    k.box(i%2?'#647e94':'#415970',a,ledge+.107+hh/2,-3.745,.438,hh,.059)
    for(let j=0;j<Math.floor(hh/.31);j++)lit.box(corn,a,ledge+.23+j*.302,-3.707,.126,.106,.024)
   }
  }
  k.box(edge,x,ledge,-3.713,w+.21,.131,.52)
  k.box(edge,x,y+h*.19,-3.622,w,.098,.14)
  const panes=Math.max(2,Math.round(w/1.47))
  for(let i=0;i<=panes;i++)k.box(edge,x-w/2+w*i/panes,y,-3.64,.104,h+.067,.131)
 }
 function pennants(y,z,x0,x1){
  const h=i=>y-.4*Math.sin(i*PI/12)
  for(let i=0;i<12;i++){
   const a=x0+(x1-x0)*i/12,b=x0+(x1-x0)*(i+1)/12
   strip([a,h(i),z],[b,h(i+1),z],ink,.021)
   k.cyl([red,ivory,gold,sea][i%4],(a+b)/2,h(i+.5)-.256,z,.341,.506,.01,4,0,0,PI*.25)
  }
 }
 // Each facade has a different cornice, wall treatment and local view.
 k.soft(edge,0,-.426,0,12.66,.81,8.89,.164)
 k.box(gold,0,-.207,4.432,12.18,.071,.049)
 for(let side of [-1,1]){
  k.box(edge,side*6.108,.418,0,.24,.855,8.54)
  k.box(wall,side*6.108,1.83,-2.91,.236,3.71,2.33)
  k.box(accent,side*6.108,3.71,-2.91,.279,.12,2.43)
  k.box(accent,side*6.108,.878,1.19,.25,.127,6.07)
  k.box(edge,side*4.03,.12,4.24,4.43,.24,.26)
 }
 const tiled=(food&&!['si','bk'].includes(district))||door==='qnhome'||door==='mhshop'
 if(tiled){
  for(let i=0;i<16;i++)for(let j=0;j<11;j++)k.box((i+j)%2?ivory:(district==='ts'?ink:district==='qn'?sand:mint),-5.775+i*.77,-.054,-3.85+j*.77,.764,.108,.764)
 }else{
  for(let j=0;j<17;j++){
   const cut=(j%4-1.5)*1.31
   for(let s of [-1,1]){
    const w=6.148-cut*s
    k.box((j+(s===1?1:0))%3?floor:grain,cut+s*w/2,-.052,-4+j*.505,w-.017,.105,.494)
   }
  }
 }
 k.box(wall,0,2.46,-4.15,12.36,4.92,.284)
 k.box(edge,0,.553,-3.99,12.29,1.142,.19)
 k.box(sand,0,1.114,-3.902,12.22,.124,.166)
 k.box(edge,0,4.945,-4.11,12.55,.217,.421)
 if(district==='mh'){
  for(let x of [-5.78,-2.08,2.08,5.78]){
   k.box(edge,x,2.55,-3.85,.35,4.89,.245)
   k.box(gold,x,2.53,-3.692,.071,4.49,.076)
   for(let j=0;j<3;j++)k.box(j===1?gold:edge,x,4.71-j*.132,-3.73,.83-j*.17,.135,.225)
  }
  for(let x of [-3.91,3.91])cityWindow(x,2.92,food?'night':'city',2.92,3.08)
  for(let i=-2;i<=2;i++)k.box(edge,i*.58,4.76-Math.abs(i)*.105,-3.856,.562,1.004,.262)
  if(home){
   disc(edge,0,2.762,-3.763,.849)
   disc(ivory,0,2.762,-3.694,.757)
   for(let i=0;i<12;i++)disc(gold,.598*Math.sin(i*PI/6),2.762+.598*Math.cos(i*PI/6),-3.651,.063)
   strip([0,2.762,-3.598],[-.33,3.088,-3.598],ink,.041)
   strip([0,2.762,-3.598],[.537,3.001,-3.598],ink,.041)
  }else if(food){
   frame(0,2.645,-3.78,2.987,1.818,coffee,ink)
   tag('EGGS   +   TOAST',0,2.975,-3.659,2.621,.465,ink,corn)
   tag('FRESH   COFFEE',0,2.316,-3.659,2.462,.409,ink)
  }else{
   for(let i=-1;i<=1;i++){
    const y=2.361+.38*Math.abs(i),x=i*1.163
    strip([x,3.953,-3.391],[x,y,-3.391],oak,.028)
    plant(x,-3.391,y-.411,.616,true)
   }
  }
 }else if(district==='cp'){
  for(let x of [-3.93,0,3.93]){
   cityWindow(x,3.46,food?'lake':'trees',2.48,2.76)
   ring(edge,x,3.84,-3.74,1.809,1.295,.102,0,PI,14)
   for(let j=1;j<=5;j++){
    const a=j*PI/6
    strip([x,3.84,-3.75],[x+Math.cos(a)*1.79,3.85+Math.sin(a)*1.27,-3.75],edge,.044)
   }
  }
  for(let j=0;j<36;j++)ball(j%2?jade:leaf,5.82*Math.sin(j*2.42),4.98+rng(-.22,.24),-3.893,.28,.24,.18)
 }else if(district==='ts'){
  k.box(grape,0,2.68,-3.96,11.83,4.13,.16)
  for(let s of [-1,1]){
   for(let i=0;i<9;i++)k.cyl(i%2?'#aa1b37':'#881c3b',s*(5.88-i*.247),2.66,-3.68,.196,4.66,.159,10)
   for(let i=0;i<8;i++)lit.ball(corn,s*3.55,1.6+i*.415,-3.39,.103,.103,.091,0,0,0,0)
   k.box(gold,s*4.891,2.14,-3.429,2.19,.184,.089)
  }
  for(let j=0;j<15;j++)lit.ball(gold,-3.33+j*.474,4.846,-3.569,.122,.118,.087,0,0,0,0)
  cityWindow(0,6.273,'night',2.58,2.877)
 }else if(district==='bk'){
  for(let j=0;j<12;j++)for(let i=0;i<13;i++){
   let x=-5.784+i*.961+(j%2)*.437
   if(x<5.75)k.box(['#ad503a','#943f2b','#be6546'][Math.floor(rng(0,3))],x,.33+j*.391,-3.984,.92,.363,.089)
  }
  for(let x of [-5.89,5.89])k.box(ink,x,2.59,-3.84,.23,5.18,.42)
  cityWindow(home?3.25:0,home?4.51:5.21,food?'night':'dusk',2.75,3.117)
  k.cyl(steel,0,4.79,-3.49,.165,12.081,.165,12,0,PI/2)
  for(let i of [-5,-2.7,2.7,5])k.cyl(ink,i,4.79,-3.49,.199,.115,.199,12,0,PI/2)
 }else if(district==='qn'){
  for(let a of [-1,1]){
   frame(a*3.95,2.81,-3.85,3.87,3.79,edge,'#ffcc84')
   for(let i=0;i<7;i++)k.box(edge,a*3.95,1.222+i*.539,-3.721,3.76,.047,.071)
   for(let i=0;i<9;i++)k.box(edge,a*3.95-1.713+i*.431,2.83,-3.72,.05,3.467,.075)
   disc(accent,a*3.96,3.33,-3.65,.831)
   ring(gold,a*3.96,3.33,-3.58,.696,.696,.041)
   for(let i=0;i<6;i++)ball(gold,a*3.96+.297*Math.sin(i*PI/3),3.33+.297*Math.cos(i*PI/3),-3.56,.109,.232,.067,0,-i*PI/3)
  }
  for(let i=0;i<3;i++)k.box([jade,gold,edge][i],0,4.89-i*.092,-4.06,12.66-i*.28,.12,.53)
 }else if(district==='bx'){
  for(let x of [-3.96,0,3.96])cityWindow(x,3.41,home?'night':'city',2.81,3.081)
  for(let i=0;i<18;i++)k.box(i%2?edge:accent,-5.728+i*.676,4.69,-3.691,.67,.563,.48)
  pennants(5.284,-3.599,-5.91,5.91)
 }else{
  for(let i=0;i<13;i++)k.box('#b6c8bd',0,.146+i*.376,-3.992,12.398,.033,.116)
  const spaces=home?[-4.33,-1.42,1.5,4.31]:[-4.09,0,4.09]
  for(let x of spaces)cityWindow(x,home?2.486:3.22,'sea',2.74,3.168)
  for(let x of [-5.91,5.91])k.cyl(edge,x,2.46,-3.619,.166,4.937)
  for(let j=0;j<9;j++){
   let x=-5.46+j*1.365
   strip([x-.721,4.97,-3.94],[x,5.33,-3.94],edge,.079)
   strip([x,5.33,-3.94],[x+.721,4.97,-3.94],edge,.079)
  }
 }
 const titleX=door==='bkhome'?-2.74:door==='sihome'?-.614:0,titleW=district==='ts'?5.91:district==='bk'?4.35:district==='qn'||district==='mh'?3.65:3.38
 const titleY=district==='qn'?4.128:district==='ts'?4.091:district==='bx'?3.803:4.209
 frame(titleX,titleY,-3.427,titleW+.21,.905,edge,gold)
 tag(titles[door],titleX,titleY,-3.306,titleW,.696,home?edge:accent)
 for(let s of [-1,1])if(district!=='qn'&&district!=='ts'&&door!=='cpshop')lamp(s*(home?2.38:3.01),-1.99,food?red:accent,home?.96:1.16)
 k.box(accent,0,.011,3.654,2.55,.026,.938)
 tag('EXIT   ↗',0,.334,4.219,2.034,.52,edge)
 spots.push({id:'exit',x:0,z:3.805,h:.76,w:2.508})

 // Props whose construction is shared across districts.
 function till(x,y,z){
  k.soft(ink,x,y+.187,z,1.069,.373,.734,.078)
  k.box(steel,x,y+.422,z-.15,.968,.241,.371)
  k.box(ink,x,y+.66,z-.153,.813,.322,.24)
  tag('$  5.00',x,y+.663,z-.018,.712,.246,ink,mint)
  for(let i=0;i<4;i++)k.box(i===3?red:ivory,x-.344+i*.22,y+.396,z+.167,.145,.07,.186)
  k.box(gold,x,y+.179,z+.381,.387,.052,.06)
 }
 function record(x,y,z,r,c,spin=true){
  round(ink,x,y+.058,z,r,.086,r,32)
  round('#141829',x,y+.113,z,r*.81,.029,r*.81,32)
  round(c,x,y+.143,z,r*.372,.021,r*.372)
  round(ivory,x,y+.164,z,.044,.035)
  if(spin)animate(x,y+.148,z,m=>{
   for(let i=0;i<3;i++)m.box(steel,0,0,r*(.47+i*.144),r*.41,.031,.028)
   m.box(ink,.083,.017,.073,.191,.018,.05)
  },(o,a)=>o.rotation.y=a*8)
 }
 function deck(x,y,z,c){
  k.soft(ink,x,y+.137,z,2.293,.273,1.795,.074)
  k.box(steel,x,y+.279,z,2.18,.061,1.721)
  record(x-.168,y+.32,z,.743,c)
  round(ink,x+.824,y+.461,z-.486,.146,.258)
  strip([x+.82,y+.595,z-.49],[x+.724,y+.595,z+.073],ivory,.043)
  strip([x+.724,y+.595,z+.073],[x+.256,y+.528,z+.34],ivory,.044)
  k.box(red,x+.26,y+.507,z+.33,.139,.117,.15)
  for(let j=0;j<3;j++)round(j===0?red:ink,x+.61+.16*j,y+.343,z+.637,.071,.064)
 }
 function speaker(x,y,z,w=1.38){
  const h=w*1.68
  k.box(oak,x,y+h/2,z,w,h,w*.73).box(ink,x,y+h/2,z+w*.365,w*.942,h-.129,.126)
  for(const [offset,r] of [[.721,.18],[.313,.374]]){
   disc('#101620',x,y+h*offset,z+w*.365+.103,r*w)
   disc(gold,x,y+h*offset,z+w*.365+.15,r*w*.691)
   disc(ink,x,y+h*offset,z+w*.365+.184,r*w*.343)
  }
 }
 function ovenBase(x,z,w,c=steel){
  stand(x,z,w,1.849,1.21,c,ink)
  k.box(ink,x,.545,z+.892,w*.749,.628,.119)
  k.box(steel,x,.695,z+.99,w*.654,.071,.071)
  for(let i=0;i<5;i++)disc(i===0?red:ink,x+(i-2)*w*.161,1.007,z+.89,.092,.121)
 }
 function steam(x,y,z){
  for(let j of [-1,0,1])animate(x+j*.29,y,z,m=>{
   m.ball('#fff5de',0,0,0,.068,.172,.072,0,.36)
   m.ball('#fff5de',-.045,.20,0,.06,.117,.05,0,-.39)
  },(o,a)=>{
   const p=(a/TAU*9+(.5+j)*.315+1)%1
   o.position.y=y+p*.74;o.position.x=x+j*.308+Math.sin(a*5+j)*.056
   o.scale.setScalar(.13+.91*Math.sin(PI*p))
  })
 }
 function kettle(x,y,z,c){
  round(ink,x,y+.049,z,.693,.099)
  k.ball(c,x,y+.493,z,.68,.506,.674)
  round(gold,x,y+.912,z,.316,.124,.426)
  round(ink,x,y+1.034,z,.107,.161)
  ring(ink,x,y+.625,z,.59,.717,.066,.146,PI-.146,14)
  strip([x-.54,y+.413,z],[x-.936,y+.543,z],c,.135)
  strip([x-.936,y+.543,z],[x-1.17,y+.874,z],c,.116)
  steam(x-1.161,y+1.021,z)
 }
 function soupPot(x,y,z,c,broth){
  round(ink,x,y+.048,z,.814,.13)
  round(c,x,y+.568,z,.823,.932,.681)
  round(ink,x,y+1.01,z,.861,.113)
  round(broth,x,y+1.082,z,.742,.043)
  for(let i=0;i<12;i++)ball([leaf,sand,red,ivory][i%4],x+rng(-.408,.408),y+1.119,z+rng(-.435,.435),.118,.063,.127)
  for(let j of [-1,1])k.box(ink,x+j*.928,y+.814,z,.382,.124,.281)
  strip([x+.37,y+.95,z-.31],[x+.861,y+1.894,z-.39],oak,.066)
  steam(x-.157,y+1.31,z)
 }
 function tray(x,z,c=red){
  k.soft(coffee,x,.375,z,2.66,.66,1.204,.101)
  k.soft(c,x,.682,z,2.79,.234,1.314,.103)
  for(let j of [-1,1])k.soft(c,x+j*1.312,.831,z,.236,.765,1.364,.071)
  k.soft(c,x,1.221,z-.55,2.777,1.159,.311,.12)
  for(let j of [-1,1])k.soft(j>0?gold:mint,x+j*.759,1.084,z-.171,.653,.638,.232,.089,0,-.267,.13*j)
  block(x,z,2.86,1.496)
 }
 function lantern(x,y,z,c,r=.494){
  round(ink,x,(y+5.22)*.5,z,.021,5.22-y)
  k.ball(c,x,y,z,r,r*1.242,r)
  for(let i of [-1,1]){
   round(gold,x,y+i*r*.929,z,r*.681,.082)
   round(edge,x,y+i*r*1.161,z,r*.484,.135)
  }
  for(let i=-1;i<=1;i++)round(gold,x+i*.06,y-r*1.62,z,.022,.467)
 }
 function picture(x,y,z,w,h,skyline=false,paint=sea){
  frame(x,y,z,w,h,coffee,ivory)
  k.box(paint,x,y,z+.098,w*.799,h*.749,.031)
  disc(gold,x+w*.208,y+h*.151,z+.128,Math.min(w,h)*.133,.024)
  if(skyline){
   for(let i=0;i<8;i++){
    const a=x+w*(i-3.5)*.094,ht=h*(i===3?.557:rng(.199,.406))
    k.box(i%2?ink:'#49537a',a,y-h*.374+ht*.5,z+.146,w*.1,ht,.026)
    if(i===3)k.box(ink,a,y+h*.214,z+.15,.034,h*.214,.026)
    else k.box(corn,a,y-h*.299,z+.172,w*.037,.063,.021)
   }
  }else{
   disc(ink,x,y+h*.078,z+.159,.221*Math.min(w,h),.036)
   disc(sand,x,y+h*.041,z+.186,.174*Math.min(w,h),.028)
   k.box(jade,x,y-h*.239,z+.15,.492*w,.25*h,.056)
  }
 }

 // Stagger the room owner so both faces remain visible on entry.
 let local=null

 if(door==='mhhome'){
  // A red safelight, bellows camera, drying prints and an enamel developer tray.
  rug(-.2,.49,4.81,4.09,grape,gold)
  stand(-3.63,-1.31,3.94,2.09,1.03,edge,steel)
  for(let i=0;i<4;i++)k.box(ink,-4.82+i*.57,.819,-.308,.351,.063,.066)
  k.box(ink,-4.39,2.19,-1.98,.153,2.336,.193)
  k.box(steel,-4.39,3.243,-1.575,.151,.113,1.057)
  k.soft('#77343b',-4.39,2.964,-1.05,1.19,.85,.987,.116)
  k.box(steel,-4.39,2.727,-.538,1.138,.097,.027)
  disc(gold,-4.704,3.022,-.526,.127);disc(ink,-4.704,3.022,-.49,.071)
  tag('35',-4.124,3.042,-.531,.423,.257,coffee,corn)
  for(let j=0;j<4;j++)k.box(ink,-4.389,2.542-j*.101,-1.05,.84-j*.079,.069,.78-j*.062)
  round(steel,-4.389,2.121,-1.05,.266,.282)
  lit.cyl('#ffbea4',-4.389,1.943,-1.05,.238,.088)
  k.box(ivory,-4.381,1.056,-1.05,1.117,.043,.88)
  k.soft(milk,-2.748,1.159,-.957,1.248,.212,1.081,.077)
  k.box(sea,-2.751,1.269,-.944,1.12,.047,.929)
  k.box(ivory,-2.741,1.301,-.961,.778,.014,.572,.189)
  lit.ball(red,-2.33,2.282,-1.717,.245,.317,.239)
  round(ink,-2.33,1.564,-1.717,.048,1.064)
  k.wire(ink,[-5.48,4.32,-2.943],[-1.21,4.18,-2.94],.328)
  for(let i=0;i<4;i++){
   const x=-4.962+i*1.032,y=3.739-Math.sin((i+.5)*PI/4)*.309
   picture(x,y,-2.912,.813,.71,i%2===0,steel)
   k.box(oak,x,y+.384,-2.859,.093,.223,.071)
  }
  table(3.53,-1.027,4.08,1.61,.813,oak)
  picture(3.54,2.04,-1.327,3.341,2.457,true,rose)
  k.box(ink,2.53,1.041,-.441,.928,.47,.423)
  disc(steel,2.548,1.055,-.174,.227,.186);disc(ink,2.548,1.055,-.043,.162)
  for(let i=0;i<3;i++)round(i%2?gold:ink,4.23+i*.32,1.044,-.57,.129,.433)
  stool(-3.412,1.64,edge);plant(5.12,2.96,0,1.203)
  point('a',-3.91,-.994,3.322,3.57);point('b',3.536,-1.16,3.189,3.779)
 }else if(door==='mhshop'){
  // Inverted tulip buckets and a florist wrapping bench.
  k.box(oak,-3.77,.425,-2.722,4.083,.854,1.274)
  block(-3.77,-2.722,4.11,1.32)
  for(let j=0;j<3;j++)for(let i=0;i<2;i++){
   const x=-5.014+j*1.27,z=-2.731+i*1.281,y=i===0?.851:0
   round([jade,steel,sea][j],x,y+.561,z,.519,1.113,.348)
   round(gold,x,y+1.059,z,.536,.068)
   for(let t=0;t<9;t++){
    const a=t*2.4,b=t*.056
    flower(x+Math.cos(a)*b,y+.941+rng(.06,.517),z+Math.sin(a)*b,[red,rose,gold,ivory,violet,orange][i*3+j])
   }
  }
  block(-3.721,-1.459,3.907,1.156)
  table(-3.688,.938,3.768,1.391,1.048,honey)
  k.box(ivory,-3.71,1.073,.858,1.958,.048,1.085,-.13)
  for(let i=0;i<7;i++){
   strip([-3.832,1.169,.832],[-4.595,1.226,.513+i*.145],leaf,.047)
   ball(i%2?rose:red,-4.595+rng(-.256,.111),1.307,.513+i*.14,.202,.172,.198)
  }
  for(let j=0;j<3;j++)round([grape,red,jade][j],-2.752+j*.291,1.223,.941,.143,.384)
  stand(3.812,.298,3.737,1.768,1.235,jade,honey)
  till(4.179,1.235,.282);plant(2.572,.399,1.235,.643,true)
  tag('FRESH   CUT',3.806,.73,1.131,2.461,.501)
  for(let i=0;i<3;i++)plant(2.198+i*1.47,-2.62,0,1.214+i*.205,true,[red,honey,ivory][i])
  plant(5.18,3.01,0,.941,true)
  point('a',-3.709,.929,1.803,3.819);point('b',4.037,.308,2.103,3.241)
 }else if(door==='mhfood'){
  ovenBase(-3.664,-1.442,4.071)
  k.box(steel,-3.696,3.622,-2.032,3.358,.317,1.678)
  k.box(edge,-3.696,3.985,-2.035,2.383,.411,1.214)
  for(let i=0;i<8;i++)k.box(ink,-4.946+i*.347,3.619,-1.171,.228,.124,.036)
  for(let i=0;i<3;i++){
   k.ball(milk,-4.728+i*.899,1.263,-1.285,.397,.071,.411)
   k.ball(gold,-4.684+i*.899,1.341,-1.251,.212,.129,.196)
  }
  for(let i=0;i<4;i++)k.box(red,-4.681+i*.79,1.261,-1.996,.66,.066,.112,.227)
  steam(-4.371,1.72,-1.536)
  stand(3.762,-.581,4.297,1.347,1.248,red,ivory)
  for(let i=0;i<3;i++){
   stool(2.121+i*1.483,.984,red,.853,.512)
   cup(2.096+i*1.497,1.249,-.344)
  }
  bottle(5.35,1.25,-.703,red);bottle(5.01,1.25,-.716,gold)
  k.box(ink,3.789,.761,.052,4.129,.107,.039)
  bookcase(3.736,3.815)
  stool(-5.037,2.493,red);stool(-2.369,2.493,red)
  roundTable(-3.724,2.493,.739,.851,ivory);plate(-3.724,.851,2.493)
  point('a',-3.694,-1.304,1.758,4.107);point('b',3.739,.31,1.651,4.25)
 }else if(door==='cphome'){
  // Brass telescope on a tripod, celestial chart and specimen drawers.
  rug(0,.571,5.994,4.084,jade,gold)
  for(let j=0;j<3;j++)strip([-3.63,1.944,-.552],[-3.63+1.071*Math.sin(j*TAU/3),.035,-.552+1.071*Math.cos(j*TAU/3)],oak,.108)
  round(ink,-3.63,1.947,-.551,.273,.223)
  animate(-3.63,2.16,-.55,m=>{
   const pos=t=>[t,.487*t,.295*t]
   m.beam(honey,pos(-1.53),pos(1.51),.17,.365,16)
   for(const t of [-1.566,-1.119,-.321,.901,1.428])m.beam(ink,pos(t-.081),pos(t+.081),.321+t*.068,.321+t*.068,16)
   m.beam(sky,pos(1.503),pos(1.555),.344,.344,16)
  },(o,a)=>o.rotation.y=.11+.275*Math.sin(2*a))
  block(-3.656,-.52,3.022,2.229)
  disc(sea,-3.866,2.926,-3.285,1.275);ring(gold,-3.866,2.926,-3.211,1.229)
  for(let j=0;j<19;j++)ball(ivory,-3.854+Math.sin(j)*j*.058,2.924+Math.cos(j)*j*.058,-3.168,.051)
  stand(3.667,-2.738,4.031,1.771,1.065,oak,honey)
  for(let j=0;j<2;j++)for(let i=0;i<4;i++){
   k.box(sand,2.287+i*.912,.385+j*.352,-1.896,.867,.304,.084)
   k.box(ink,2.287+i*.912,.39+j*.352,-1.826,.245,.088,.059)
  }
  for(let i=0;i<3;i++){
   const x=2.454+i*1.219
   frame(x,2.063,-2.468,1.125,1.992,coffee)
   strip([x,1.388,-2.36],[x,2.631,-2.367],jade,.027)
   for(let j=0;j<6;j++)ball([leaf,orange,jade][i],x+(j%2?.148:-.148),1.582+j*.181,-2.313,.129,.241,.033,0,j%2?-.653:.653)
  }
  table(3.523,1.146,3.692,1.851,.951,oak);openBook(3.182,.951,1.212)
  plant(4.689,1.186,.951,.684,true)
  plant(-5.247,2.911,0,1.152);plant(-1.56,-2.995,0,1.34)
  point('a',-3.62,-.561,3.157,3.391);point('b',3.665,-2.227,3.128,3.873)
 }else if(door==='cpshop'){
  function bicycle(x,y,z,c,r=.723){
   for(let side of [-1,1]){
    ring(ink,x+side*r*1.549,y,z,r,r,.082)
    ring(steel,x+side*r*1.549,y,z,r*.866,r*.866,.024)
    for(let i=0;i<6;i++){
     const a=i*PI/6,u=Math.cos(a)*r*.88,v=Math.sin(a)*r*.88
     strip([x+side*r*1.549+u,y+v,z],[x+side*r*1.549-u,y-v,z],steel,.012)
    }
   }
   const frame=[[[-1.55,0],[-.41,1.206]], [[-.41,1.206],[.914,1.206]], [[.914,1.206],[0,0]],[[0,0],[-1.55,0]],[[0,0],[-.53,1.559]],[[1.55,0],[.826,1.639]]]
   for(let [a,b] of frame)strip([x+a[0]*r,y+a[1]*r,z+.056],[x+b[0]*r,y+b[1]*r,z+.056],c,.066)
   k.box(ink,x-.511*r,y+1.56*r,z,.537,.128,.269)
   k.box(ink,x+.881*r,y+1.64*r,z,.194,.119,.712)
   disc(gold,x,y,z+.163,.18)
  }
  bicycle(-3.462,2.493,-2.701,red,.836);bicycle(-3.58,.817,-.593,jade,.819)
  block(-3.541,-.593,3.883,.838);block(-3.462,-2.701,3.98,.859)
  stand(3.674,-.572,4.317,1.966,1.076,accent,oak)
  k.box(ink,3.601,2.651,-2.588,4.388,2.42,.156);block(3.601,-2.588,4.38,.198)
  for(let i=0;i<6;i++){
   const x=1.959+i*.65,h=1.17-.113*(i%3)
   strip([x,3.213,-2.431],[x,3.213-h,-2.431],steel,.063)
   ring(steel,x,3.329,-2.431,.155,.156,.056,-.31,3.436,10)
   k.box(i%2?red:gold,x,3.271-h,-2.425,.177,.385,.163)
  }
  ring(ink,3.374,1.134,-.377,.644,.71,.084)
  till(5.047,1.076,-.465)
  for(let i=0;i<3;i++){
   k.ball([red,sea,gold][i],-4.818+i*1.167,.369,2.797,.52,.393,.523)
   k.box(ink,-4.808+i*1.167,.293,3.168,.829,.165,.29)
  }
  block(-3.665,2.797,3.392,1.148)
  point('a',-3.54,-.597,2.46,3.84);point('b',3.721,-.511,2.41,4.21)
 }else if(door==='cpfood'){
  stand(-3.521,-1.171,4.159,1.916,1.027,jade,honey)
  kettle(-3.74,1.027,-1.09,rose)
  cup(-2.238,1.027,-1.214);cup(-2.287,1.027,-.692)
  for(let i=0;i<3;i++){
   const x=-4.815+i*.932
   round([jade,red,grape][i],x,1.415,-1.749,.237,.781)
   round(gold,x,1.861,-1.749,.261,.137)
  }
  roundTable(3.57,-.587,1.522,.974,ivory)
  stool(5.403,-.696,jade);stool(1.726,-.691,jade)
  for(let j of [1,-1]){plate(3.57+j*.855,.974,-.348,.35);cup(3.57+j*.855,1.095,-.348,jade)}
  for(let i=0;i<3;i++){
   const y=1.01+i*.325
   plate(3.592,y,-.877,.642-i*.126)
   for(let j=0;j<5;j++)ball(i===1?rose:honey,3.592+Math.cos(j*1.257)*(.468-i*.111),y+.215,-.877+Math.sin(j*1.257)*(.468-i*.111),.107,.078,.099)
  }
  strip([3.593,1.012,-.877],[3.593,2.068,-.877],gold,.029)
  ring(gold,3.594,2.156,-.877,.107,.107,.028)
  for(let j of [-1,1])for(let i=0;i<2;i++)plant(j*(4.916-i*1.253),2.87,0,1.146-i*.254,true,jade)
  point('a',-3.661,-1.141,2.561,3.98);point('b',3.573,-.475,2.159,3.21)
 }else if(door==='tshome'){
  // A treadle sewing machine and a full-size dress on a brass fitting form.
  rug(1.15,.571,6.648,4.919,violet,corn)
  table(-3.662,-.864,4.071,2.139,1.173,honey)
  k.box(ink,-3.731,1.311,-.687,2.412,.24,1.066)
  k.soft(ink,-2.998,1.963,-.699,.524,1.312,.572,.123)
  k.soft(ink,-3.749,2.501,-.687,2.082,.423,.526,.111)
  k.soft(ink,-4.629,2.241,-.69,.392,.83,.464,.127)
  k.box(gold,-3.637,2.514,-.41,1.292,.076,.034)
  strip([-4.622,1.813,-.646],[-4.622,1.386,-.646],steel,.026)
  ring(ink,-2.656,2.264,-.646,.475,.475,.061)
  disc(gold,-2.657,2.264,-.599,.143)
  k.box(rose,-4.567,1.485,-.377,.91,.069,1.26)
  k.box(rose,-4.567,1.034,.251,.91,.969,.041)
  for(let i=0;i<4;i++)round([red,gold,mint,violet][i],-2.519+i*.208,1.411,-1.264,.092,.474)
  stool(-3.61,1.298,red)
  for(let j=0;j<5;j++){
   let x=-5.319+j*.779
   round([red,jade,rose,corn,grape][j],x,1.273,-3.025,.338,2.476)
   round(ivory,x,2.547,-3.025,.102,.119)
  }
  block(-3.77,-3.025,3.886,.797)
  const x=3.298,z=-.909
  round(edge,x,.111,z,.841,.198)
  round(gold,x,.552,z,.097,1.022)
  round(red,x,1.349,z,.463,1.689,1.372,22)
  round(gold,x,.551,z,1.351,.113,1.413,22)
  for(let j=0;j<16;j++){
   const a=j*PI/8
   strip([x+.477*Math.cos(a),2.21,z+.477*Math.sin(a)],[x+1.359*Math.cos(a),.63,z+1.359*Math.sin(a)],rose,.037)
  }
  k.ball(red,x,2.644,z,.724,.736,.483)
  round(gold,x,2.187,z,.581,.15)
  round(sand,x,3.271,z,.227,.463)
  round(gold,x,3.596,z,.147,.219)
  for(let j of [-1,1])k.ball(rose,x+.689*j,2.911,z,.343,.332,.352)
  block(x,z,2.73,2.73)
  for(let j=0;j<3;j++)k.box([sky,gold,rose][j],4.618, .145+j*.214,2.491,1.841,.223,1.349,.14*j)
  block(4.617,2.491,2.041,1.609)
  point('a',-3.717,-.684,2.843,3.169);point('b',x,z,3.746,2.912)
 }else if(door==='tsshop'){
  // A rabbit peeks out of a stage hat. An oversize deck fans across velvet.
  roundTable(-3.44,-.787,1.502,1.154,grape)
  round(ink,-3.44,1.71,-.787,.754,1.102,.62)
  round(red,-3.44,2.021,-.787,.757,.273,.731)
  round(ink,-3.44,2.252,-.787,1.029,.145)
  animate(-3.44,2.042,-.787,m=>{
   m.ball(milk,0,.12,0,.515,.463,.428)
   for(let j of [-1,1]){
    m.ball(milk,j*.226,.741,0,.187,.54,.124,0,0,-.221*j)
    m.ball(rose,j*.231,.768,.094,.091,.381,.049,0,0,-.221*j)
    m.ball(ink,j*.2,.16,.387,.052,.079,.042)
   }
   m.ball(rose,0,.056,.436,.077,.053,.057)
  },(o,a)=>o.position.y=2.316+.593*Math.sin(a*3))
  stand(3.586,.274,4.242,1.642,1.104,edge,grape)
  for(let i=0;i<5;i++){
   const x=2.171+i*.69
   k.box(ivory,x,1.145,.398,.582,.056,.729,(i-2)*.134)
   k.box(i%2?red:ink,x,1.178,.398,.258,.02,.256,PI*.25)
  }
  for(let i of [-1,0,1]){
   const x=3.403+i*1.069,y=2.617-Math.abs(i)*.263
   frame(x,y,-2.477,1.021,1.726,edge)
   tag(['A','K','Q'][i+1],x,y+.416,-2.355,.629,.447,ivory,i===0?ink:red)
   k.box(i===0?ink:red,x,y-.228,-2.35,.419,.418,.073,0,0,PI/4)
  }
  block(3.399,-2.48,3.3,.352)
  for(let j of [-1,1]){
   k.box(accent,j*4.423,.508,2.92,1.776,1.006,1.289)
   k.box(gold,j*4.423,.747,2.92,1.844,.142,1.362)
   k.box(ink,j*4.423,1.034,2.92,.12,.074,1.304)
   block(j*4.423,2.92,1.781,1.31)
  }
  point('a',-3.44,-.787,3.446,2.929);point('b',3.56,.318,1.873,4.1)
 }else if(door==='tsfood'){
  rug(-3.35,-.538,4.828,5.282,red)
  // Grand piano, open lid, brass prop, pedal lyre and graduated ebony keys.
  for(let [x,z] of [[-5.238,.332],[-1.93,.332],[-4.326,-2.607]])round(ink,x,.567,z,.143,1.116,.081)
  k.soft(ink,-3.635,1.337,-.727,3.937,.69,2.353,.213)
  round(ink,-4.175,1.335,-1.866,1.382,.69,1.389,24)
  k.box(honey,-3.605,1.699,-.854,3.46,.072,1.848)
  for(let i=0;i<13;i++)strip([-5.13+i*.25,1.751,.021],[-4.98+i*.192,1.751,-2.49+i*.083],gold,.019)
  k.soft(ink,-3.634,2.498,-2.137,3.869,.166,2.166,.075,0,-.824)
  strip([-2.081,1.632,-.601],[-2.117,3.188,-1.433],gold,.044)
  k.box(ink,-3.564,1.073,.687,3.807,.192,.727)
  for(let i=0;i<23;i++){
   let x=-5.257+i*.1536
   k.box(ivory,x,1.214,.679,.145,.082,.581)
   if(![2,6].includes(i%7))k.box(ink,x+.081,1.299,.561,.081,.106,.317)
  }
  block(-3.619,-.986,4.033,4.119)
  k.soft(grape,-3.64,.617,1.981,2.429,.312,1.021,.123)
  legs(-3.64,1.981,2.32,.94,.503);block(-3.64,1.981,2.43,1.021)
  roundTable(3.621,-.316,1.458,1.154,ivory)
  stool(3.621,1.68,red);stool(3.621,-2.332,red)
  for(let j of [-1,1]){
   plate(3.618,1.154,-.316+j*.796,.462)
   ball(coffee,3.632,1.336,-.316+j*.796,.329,.124,.241)
   bottle(4.287,1.154,-.301+j*.51,j===1?grape:jade)
  }
  round(gold,3.755,1.664,-.352,.053,1.02)
  lit.ball(gold,3.758,2.249,-.351,.113,.217,.114)
  lamp(3.626,-.343,grape,.69)
  point('a',-3.617,.282,2.418,3.816);point('b',3.631,-.302,2.212,2.964)
 }else if(door==='bkhome'){
  rug(-.386,1.07,5.477,3.25,red,orange)
  stand(-3.606,-.707,4.457,2.083,.949,oak,coffee)
  deck(-3.721,.949,-.646,red)
  for(let i of [-1,1])speaker(-3.661+i*1.789,.949,-.936,.932)
  for(let i=0;i<3;i++){
   disc(ink,-5.18+i*1.63,2.396,-3.59,.712)
   disc([red,sky,corn][i],-5.18+i*1.63,2.396,-3.527,.293)
  }
  tray(-3.886,2.616,jade)
  table(3.411,-1.686,4.109,1.862,.893,honey)
  // Screenprinted skyline on a leaning easel, tubes of pigment, a paint cup.
  for(let j of [-1,1])strip([3.111,.911,-2.194],[3.11+j*1.368,.951,-.986],coffee,.062)
  strip([3.116,.912,-2.114],[3.116,3.214,-2.114],coffee,.068)
  picture(3.118,2.013,-1.621,2.682,2.121,true,'#fd9871')
  round(jade,5.002,1.106,-1.238,.227,.434)
  for(let i=-2;i<3;i++)strip([5.002,1.123,-1.239],[5.002+i*.156,1.905+i*.075,-1.238],i%2?red:oak,.028)
  stool(3.167,.563,honey);plant(5.256,2.87,0,1.223)
  point('a',-3.74,-.627,1.763,3.716);point('b',3.278,-1.541,3.131,3.513)
 }else if(door==='bkshop'){
  table(-3.595,-.841,4.157,2.921,1.01,honey)
  k.box(mint,-3.517,1.111,-.788,3.047,.079,2.148)
  for(let i of [-1,1]){
   k.box(ink,-3.517+i*1.603,1.163,-.795,.137,.132,2.278)
   k.box(ink,-3.517,1.163,-.795+i*1.092,3.252,.132,.126)
  }
  animate(-3.52,1.412,-.793,m=>{
   m.cyl(red,0,0,0,.274,2.38,.274,18,0,PI/2)
   m.cyl(steel,0,0,0,.075,2.781,.075,12,0,PI/2)
   for(let i of [-1,1])m.beam(ink,[1.322*i,0,0],[.801*i,.671,-.257],.074)
   m.box(oak,0,.689,-.253,1.91,.147,.155)
  },(o,a)=>o.position.z=-.827+.668*Math.sin(a*4))
  for(let i=0;i<4;i++){
   const c=[gold,red,sky,jade][i]
   round(steel,-5.053+i*.689,.39,2.266,.317,.78)
   round(c,-5.053+i*.689,.792,2.266,.322,.083)
   round(c,-5.053+i*.689,.407,2.266,.324,.381)
  }
  block(-4.029,2.266,2.814,.729)
  for(let a of [0,1]){
   const z=-2.333+1.336*a,y=2.269-.727*a
   for(let j of [-1,1])k.box(ink,3.589+j*2.021,y*.564,z,.137,y*1.128,.165)
   k.box(oak,3.591,y-.96,z,4.341,.211,.391)
   for(let i=0;i<3;i++)picture(2.247+i*1.337,y,z+.119,1.209,1.873,i!==1,[rose,jade,sky,gold,grape,red][i+a*3])
  }
  block(3.577,-1.711,4.276,1.984)
  stand(3.918,2.201,3.267,1.318,.799,edge,oak);openBook(3.259,.8,2.166)
  till(4.721,.8,2.208)
  point('a',-3.514,-.793,2.182,3.673);point('b',3.497,-1.323,3.164,4.243)
 }else if(door==='bkfood'){
  // A brick arch around a domed firebox. Lit flame shapes move independently.
  stand(-3.51,-1.943,4.329,2.998,1.108,oak,steel)
  k.ball('#ad4326',-3.51,1.212,-1.916,2.01,2.313,1.473)
  k.box(ink,-3.503,1.527,-.463,2.29,.856,.126)
  disc(ink,-3.503,1.976,-.464,1.131,.168)
  for(let i=0;i<13;i++){
   const a=i*PI/12
   k.box(i%2?orange:honey,-3.506+1.264*Math.cos(a),1.982+1.264*Math.sin(a),-.323,.302,.323,.29,0,0,a)
  }
  for(let j of [-1,1])k.box(honey,-3.506+j*1.263,1.532,-.322,.332,.824,.282)
  round(ink,-3.52,3.944,-2.143,.493,1.997,.579)
  for(let i=-3;i<=3;i++)animate(-3.51+i*.229,1.279,-.334,m=>{
   m.cyl(i%2?orange:gold,0,.412,0,.011,.831,.186,6,0,i*.106)
  },(o,a)=>o.scale.y=.77+.316*Math.sin(a*23+i))
  for(let i=0;i<6;i++)disc(coffee,-5.023+i*.604,.454,-.432,.257,.172)
  table(3.531,-.331,3.934,3.058,1.013,ivory)
  for(let i=0;i<8;i++)for(let j=0;j<6;j++)if((i+j)%2===0)k.box(red,1.829+i*.486,1.022,-1.596+j*.502,.486,.016,.502)
  plate(3.522,1.025,-.33,1.181)
  round(honey,3.522,1.22,-.33,1.079,.163)
  round(gold,3.522,1.304,-.33,.965,.027)
  for(let i=0;i<10;i++){
   const a=i*2.398,r=.211+.062*i
   round(red,3.522+Math.sin(a)*r,1.338,-.33+Math.cos(a)*r,.137,.039)
  }
  bottle(4.977,1.025,-1.347);bottle(4.583,1.025,-1.367,red)
  for(let j of [-1,1])stool(3.51+j*.962,2.044,honey)
  table(-3.696,2.323,3.298,1.176,.847,oak)
  for(let j=0;j<4;j++)k.box(ivory,-3.669,.957+j*.117,2.317,1.833,.107,1.033,j*.034)
  tag('PIZZA',-3.669,1.135,2.895,1.712,.357,red)
  point('a',-3.504,-.989,3.29,4.127);point('b',3.542,-.247,1.637,3.951)
 }else if(door==='qnhome'){
  for(let j of [-1,1])lantern(j*2.892,3.827,-2.409,red,.504)
  table(-3.327,-.47,3.344,3.172,1.154,coffee)
  k.box(jade,-3.327,1.176,-.47,3.091,.056,2.926)
  for(let i=0;i<11;i++)for(let side of [-1,1]){
   const x=-3.327+(i-5)*.213,z=-.47+(i-5)*.205
   for(let [u,v] of [[x,-.47+side*1.181],[-3.327+side*1.367,z]]){
    k.box(ivory,u,1.342,v,.192,.27,.167)
    k.box(mint,u,1.491,v,.19,.027,.166)
    k.box(i%3?red:jade,u,1.343,v+.086,.067,.124,.024)
   }
  }
  for(let j=0;j<9;j++){
   const x=-3.327+rng(-.68,.69),z=-.47+rng(-.6,.668)
   k.box(ivory,x,1.26,z,.177,.128,.227)
   round(red,x,1.331,z,.047,.021)
  }
  stool(-3.33,1.827,red);stool(-3.33,-2.871,red)
  stand(3.853,-2.596,3.934,1.697,1.225,edge,honey)
  for(let j of [-1,0,1])picture(3.837+j*1.098,1.922+(j===0?.384:0),-2.624,1.089,j===0?2.153:1.378,false,[rose,gold,sky][j+1])
  for(let x of [2.071,5.566]){
   round(sea,x,1.494,-2.585,.164,.537,.23)
   for(let i=-1;i<=1;i++)flower(x+i*.137,1.687+i*.096,-2.584,rose)
  }
  plate(3.88,1.218,-1.921,.437)
  for(let j=-1;j<=1;j++)ball(orange,3.856+j*.22,1.462,-1.91+j*.047,.164)
  tray(3.73,.98,jade);plant(5.11,3.063,0,1.219)
  point('a',-3.33,-.483,1.492,3.402);point('b',3.817,-2.411,3.246,3.995)
 }else if(door==='qnshop'){
  for(let z of [-1.494,.113])k.box(edge,3.36,5.159,z,4.102,.147,.117)
  for(let i=0;i<3;i++)for(let j=0;j<2;j++){
   const x=1.969+i*1.387,z=-1.494+j*1.607
   lantern(x,3.342-j*.963+(i===1?-.26:.19),z,[red,orange,mint,gold,red,rose][j*3+i],i===1?.67:.513)
  }
  stand(3.333,-.668,4.311,2.738,.621,edge,honey)
  tag('福   春   喜',3.321,.351,.661,2.762,.413,red,corn)
  table(-3.52,-.591,4.313,1.947,1.103,oak)
  for(let j=0;j<5;j++){
   const x=-5.013+j*.685
   round([red,gold,rose,jade,mint][j],x,1.613,-1.217,.211,.988)
   round(corn,x,2.114,-1.217,.143,.053)
  }
  k.box(red,-3.49,1.145,-.263,2.31,.065,.871)
  for(let i=0;i<13;i++)k.box(gold,-4.41+i*.15,1.18,-.263,.027,.025,.84)
  for(let j=0;j<5;j++)ring(sand,-4.935+j*.096,1.754,-.195,.489,.591,.019)
  for(let j=0;j<3;j++)lantern(-4.938+1.373*j,3.936,-2.302,j===1?gold:red,.431)
  stool(-3.722,1.349,red)
  for(let i of [-1,1])plant(i*5.061,2.968,0,.866,true,sea)
  point('a',-3.531,-.523,2.201,4.102);point('b',3.317,-.536,3.747,4.372)
 }else if(door==='qnfood'){
  for(let j of [-1,1])lantern(j*3.583,3.989,-1.263,red,.404)
  stand(-3.626,-1.174,4.073,2.347,1.122,steel,ink)
  for(let j=0;j<3;j++){
   let x=-4.92+j*1.291,h=1.123,z=j===1?-1.383:-1.028
   for(let i=0;i<j+1;i++){
    round(honey,x,h+.183,z,.607,.366)
    round(coffee,x,h+.06,z,.613,.052)
    round(sand,x,h+.347,z,.593,.045)
    h+=.373
   }
   for(let i=0;i<5;i++){
    const a=i*1.257
    k.ball([ivory,gold,milk][j],x+.324*Math.sin(a),h+.108,z+.324*Math.cos(a),.203,.145,.209)
    if(j===1)ball(orange,x+.324*Math.sin(a),h+.219,z+.324*Math.cos(a),.085)
   }
   if(j!==0)steam(x,h+.326,z)
  }
  tag('點   心',-3.613,.671,-.051,2.416,.594,red)
  roundTable(3.547,-.596,1.798,1.087,red)
  for(let i=0;i<5;i++){
   const a=i*TAU/5,x=3.547+1.416*Math.sin(a),z=-.596+1.416*Math.cos(a)
   plate(x,1.089,z,.328)
   for(let d of [-1,1])k.box(coffee,x+.376+.078*d,1.132,z,.037,.061,.581)
  }
  animate(3.547,1.206,-.596,m=>{
   m.cyl(ivory,0,0,0,1.075,.141,1.075,28)
   for(let i=0;i<4;i++){
    let x=Math.sin(i*PI/2)*.593,z=Math.cos(i*PI/2)*.593
    m.cyl(honey,x,.147,z,.388,.179,.388)
    for(let j=0;j<3;j++)m.ball([gold,leaf,ivory,rose][i],x+Math.sin(j*2.1)*.167,.289,z+Math.cos(j*2.1)*.167,.153,.143,.148)
   }
  },(o,a)=>o.rotation.y=-a)
  stool(3.54,1.772,red)
  stand(-4.058,2.072,3.033,1.438,.911,jade,sand)
  for(let j=0;j<4;j++)for(let i=0;i<4-j%2;i++)round(ivory,-5.153+j*.716,.969+.12*i,2.081,.296,.164,.208)
  point('a',-3.64,-1.137,2.569,4.07);point('b',3.53,-.587,1.687,3.661)
 }else if(door==='bxhome'){
  // Twin decks, a crossfader console, LED meters and crates of records.
  rug(-.036,.826,5.564,3.786,sea,gold)
  stand(-3.182,-.825,5.221,2.166,1.104,edge,coffee)
  for(let j of [-1,1])deck(-3.182+j*1.396,1.104,-.824,j===1?red:mint)
  k.box(ink,-3.182,1.237,-.849,.583,.287,1.697)
  for(let j=0;j<6;j++)k.box(j%3?gold:red,-3.201,1.399,-1.478+j*.241,.263,.087,.082)
  for(let j=0;j<10;j++)animate(-5.219+j*.46,.252,.214,m=>{
   m.box([mint,gold,rose][j%3],0,.287,0,.268,.574,.127)
  },(o,a)=>o.scale.y=.625+.402*Math.sin(a*12+j))
  for(let i of [-1,1]){
   speaker(-3.113+i*1.841,0,-2.98,1.323)
   speaker(-3.113+i*1.841,2.233,-2.98,1.287)
  }
  for(let i=0;i<3;i++){
   const x=1.941+i*1.472,z=-.855+Math.cos(i*PI)*.291
   stand(x,z,1.402,1.926,.776,oak,coffee)
   for(let j=0;j<8;j++)k.box([mint,gold,red,ivory,rose,leaf,sea,grape][(j+i)%8],x,1.03,z-.754+j*.189,1.242,1.056-j*.047,.105)
   disc(ink,x,1.214,z+.674,.446);disc([red,sky,gold][i],x,1.214,z+.738,.163)
  }
  for(let i=0;i<3;i++){disc(ink,1.848+i*1.471,2.855,-3.406,.639);disc([mint,gold,red][i],1.848+i*1.471,2.855,-3.35,.226)}
  tray(3.874,2.536,violet)
  point('a',-3.203,-.858,1.904,5.197);point('b',3.437,-.629,1.911,4.182)
  local=[.582,-1.743,-.1]
 }else if(door==='bxshop'){
  stand(-3.749,-1.011,3.931,1.722,.729,edge,oak)
  for(let i=0;i<7;i++){
   const x=-5.267+i*.515,z=-1.107
   k.beam([oak,sand,coffee][i%3],[x,.714,z],[x+.174,3.451,z-.262],.058,.181,11)
   round(i%2?red:ink,x+.026,1.018,z-.025,.088,.562)
   k.ball([oak,sand,coffee][i%3],x+.173,3.452,z-.262,.182,.155,.178)
  }
  k.box(edge,-3.739,1.937,-.863,3.836,.21,.169)
  tag('MAPLE   •   ASH',-3.77,.441,-.177,2.662,.409,ink)
  k.box(sea,3.647,2.122,-2.981,4.527,3.782,.233)
  for(let i=0;i<3;i++){
   const c=[ivory,gold,red][i],x=2.234+i*1.411
   k.box(c,x,2.443,-2.701,1.051,1.816,.157)
   for(let sign of [-1,1])k.box(c,x+sign*.514,3.071,-2.709,.498,.568,.198,0,0,.486*sign)
   k.box(edge,x,3.356,-2.59,.421,.17,.058)
   tag(['07','21','44'][i],x,2.466,-2.58,.88,.826,c,ink)
  }
  block(3.647,-2.831,4.537,.495)
  stand(3.637,.697,4.192,1.517,1.148,red,ivory)
  till(4.882,1.148,.758)
  for(let j=0;j<3;j++){
   let x=2.191+.779*j,c=[red,ink,jade][j]
   k.ball(c,x,1.291,.625,.344,.339,.349)
   k.ball(c,x,1.215,.977,.331,.068,.276)
   disc(ivory,x,1.382,.939,.093)
  }
  k.box(oak,-4.09,.516,2.261,3.082,.266,1.246);legs(-4.09,2.261,2.83,1.049,.509);block(-4.09,2.261,3.091,1.263)
  for(let i=0;i<4;i++){k.ball(milk,-5.136+i*.669,.886,2.207,.268);ring(red,-5.136+i*.669,.886,2.399,.158,.166,.021)}
  point('a',-3.739,-1.169,3.592,4.079);point('b',3.61,-2.513,3.483,4.271)
 }else if(door==='bxfood'){
  ovenBase(-3.751,-1.432,3.986,jade)
  soupPot(-4.521,1.211,-1.317,red,'#c46d39')
  soupPot(-2.615,1.211,-1.49,gold,'#e6ac4c')
  // Fruit garlands, bundles of peppers, takeaway rice and peas.
  for(let i=0;i<3;i++){
   const x=-5.361+i*1.337
   strip([x,4.696,-2.869],[x,3.277,-2.869],oak,.028)
   for(let j=0;j<8;j++)ball([red,gold,orange][i],x+(j%2?.133:-.133),3.236+j*.139,-2.87,.122,.226,.123,0,j%2?.53:-.53)
  }
  stand(3.473,-.515,4.114,1.851,1.231,jade,gold)
  for(let j=0;j<3;j++){
   let x=2.228+j*1.199
   plate(x,1.231,-.341,.502)
   k.ball(ivory,x+.158,1.456,-.417,.237,.188,.262)
   for(let i=0;i<4;i++)ball([honey,leaf,coffee,red][i],x-.121,1.409,-.593+i*.145,.132,.081,.124)
   stool(x,1.237,j%2?orange:gold,.79,.421)
  }
  bookcase(3.739,3.886)
  tag('RICE   &   PEAS',3.477,.649,.367,3.61,.543,edge,corn)
  plant(-4.938,2.662,0,1.223,true)
  point('a',-3.81,-1.327,2.627,3.843);point('b',3.461,-.512,1.719,4.18)
 }else if(door==='sihome'){
  rug(.104,1.036,5.653,3.258,sea)
  stand(-3.416,-.856,4.313,2.031,1.097,oak,sand)
  // Hand-built sloop with brass rigging and a pair of cloth sails.
  const x=-3.407,z=-.833
  k.soft(edge,x,1.371,z,3.339,.409,.753,.176)
  k.box(ivory,x,1.569,z,3.434,.168,.773)
  for(let i of [-1,1])strip([x+1.44*i,1.354,z],[x+1.92*i,1.732,z],edge,.17)
  round(oak,x,2.459,z,.059,2.832)
  strip([x-1.487,1.816,z],[x+1.523,1.816,z],coffee,.041)
  for(let j of [-1,1]){
   strip([x,3.824,z],[x+j*1.734,1.592,z],coffee,.024)
   for(let i=0;i<13;i++){
    const width=1.282*(1-i/13)*(j===1?.798:1)
    k.box(i===2?red:ivory,x+j*(.098+width*.5),1.914+i*(j===1?.101:.132),z+.183*Math.sin(i*.23),width,.153,.078)
   }
  }
  k.box(red,x-.21,3.781,z,.464,.229,.06)
  // Bay seat, reading lamp and a telescope facing the harbor.
  tray(3.487,-2.775,mint)
  for(let i of [-1,1]){
   k.box(sea,3.451+i*1.942,2.906,-3.265,.432,3.478,.523)
   k.box(gold,3.451+i*1.942,2.119,-3.265,.481,.177,.563)
  }
  table(3.47,-.392,3.464,1.217,.715,honey)
  openBook(3.152,.716,-.418);cup(4.498,.715,-.398)
  round(gold,1.468,1.093,-2.287,.046,2.146)
  round(edge,1.468,.1,-2.287,.291,.17)
  round(ivory,1.468,2.319,-2.287,.274,.581,.453)
  block(1.468,-2.287,.584,.621)
  plant(5.16,2.861,0,1.259)
  point('a',-3.415,-.823,3.855,4.11);point('b',3.461,-1.45,3.278,3.75)
 }else if(door==='sishop'){
  // A hand-knotted seine with cork floats on the rear wall.
  for(let i=0;i<11;i++){
   const x=-5.424+i*.357
   strip([x,3.827,-2.844],[x+.171,1.287,-2.622],coffee,.027)
   k.ball(i%2?red:ivory,x,3.82,-2.844,.13,.217,.129)
  }
  for(let i=0;i<8;i++)strip([-5.407,3.627-i*.316,-2.84+i*.027],[-1.696,3.627-i*.316,-2.84+i*.027],coffee,.028)
  for(let i=0;i<5;i++){
   const x=-5.126+i*.691,y=2.932-(i%2)*.693
   k.ball([sky,gold,orange,mint,red][i],x,y,-2.432,.273,.161,.096)
   k.cyl(gold,x-.254,y,-2.432,.192,.247,.017,4,0,PI/2)
   disc(ink,x+.161,y,-2.332,.043)
   ring(steel,x,y-.192,-2.427,.116,.153,.029,PI,TAU,10)
  }
  block(-3.617,-2.734,4.067,.46)
  stand(-3.503,-.488,4.291,1.79,.996,edge,oak)
  for(let j=0;j<5;j++)for(let i=0;i<2;i++){
   k.box(steel,-5.04+j*.742,1.039,-.867+i*.686,.685,.143,.626)
   ball([red,ivory,gold][j%3],-5.034+j*.742,1.138,-.829+i*.686,.244,.098,.119)
  }
  stand(3.706,-1.142,4.071,1.591,.744,oak,coffee)
  for(let i=0;i<6;i++){
   const x=2.087+i*.593
   k.beam(i%2?edge:coffee,[x,.716,-1.037],[x+.53,4.08,-1.496],.094,.028)
   round(sand,x+.041,1.072,-1.054,.102,.609)
   disc(steel,x+.131,1.439,-.974,.182,.171)
   strip([x+.531,4.08,-1.49],[x+.35,1.47,-1.121],steel,.012)
  }
  k.box(edge,3.706,2.213,-1.017,4.031,.129,.148)
  tag('RODS',3.704,.438,-.373,1.892,.424)
  for(let j of [-1,1]){
   round(steel,j*4.723,.481,2.78,.622,.94,.501)
   round(sea,j*4.723,.965,2.78,.563,.04)
   ring(ink,j*4.721,.904,2.781,.597,.626,.036,0,PI)
   block(j*4.723,2.78,1.29,1.27)
  }
  point('a',-3.556,-1.261,2.986,4.125);point('b',3.765,-1.162,4.064,4.091)
 }else if(door==='sifood'){
  ovenBase(-3.643,-1.569,3.962,edge)
  soupPot(-3.959,1.216,-1.339,steel,'#ffdda1')
  for(let i=0;i<4;i++)round(ivory,-2.424,1.346+.16*i,-1.347,.361,.263,.223)
  ring(red,-4.513,2.938,-3.307,.944,.944,.241)
  for(let i=0;i<4;i++){
   const a=i*PI/2
   k.box(ivory,-4.513+.947*Math.cos(a),2.938+.947*Math.sin(a),-3.302,.51,.37,.516,0,0,a)
  }
  table(3.528,-.782,4.151,1.691,1.044,honey)
  for(let i=0;i<5;i++)k.box(i%2?oak:honey,3.528,1.061,-1.437+i*.327,4.195,.043,.314)
  for(let j of [-1,1]){
   const z=-.784+j*1.43
   legs(3.53,z,3.714,.576,.571);k.box(red,3.53,.622,z,4.039,.165,.61)
   block(3.53,z,4.021,.609)
   const x=3.53+j*1.139
   round(ivory,x,1.317,-.723,.482,.464,.256)
   round('#f5d799',x,1.552,-.723,.437,.043)
   for(let i=0;i<4;i++)ball(i%2?leaf:honey,x-.254+i*.155,1.582,-.823+i*.036,.088,.044,.082)
  }
  bottle(3.551,1.075,-1.102,red);bottle(3.216,1.076,-1.134,gold)
  for(let j=0;j<3;j++){
   const x=-5.19+j*1.201
   k.box(coffee,x,.417,2.317,1.118,.791,1.354)
   for(let i=0;i<3;i++)k.box(oak,x,.18+i*.285,3.015,1.109,.195,.078)
   for(let i=0;i<3;i++)k.ball(i%2?sky:steel,x,.832,1.93+i*.351,.481,.133,.15)
  }
  block(-4.017,2.341,3.574,1.439)
  point('a',-3.647,-1.443,2.756,3.881);point('b',3.514,-.749,1.873,4.221)
 }

 if(!local){
  const options=home?[[-1.11,-1.56],[-.89,-1.032],[.987,-1.377]]:food?[[1.073,-1.348],[-1.09,-1.821],[.852,-.96]]:[[-1.041,-.562],[1.077,-.944],[-.882,-1.677]]
  const [x,z]=options.find(([x,z])=>blocks.every(b=>Math.abs(x-b.x)>b.w/2+.225||Math.abs(z-b.z)>b.d/2+.225))||[-.42,-1.461]
  local=[x,z,x>0?-.279:.371]
 }
 k.done(root)
 const lights=new T.MeshLambertMaterial({vertexColors:true,emissive:0xffca67,emissiveIntensity:.24})
 lit.done(root,false,false,lights)
 return {root,indoors:true,spawn:{x:0,z:1.49},blocks,spots,
  locals:[{kind:owner,x:local[0],z:local[1],yaw:local[2]}],
  update(t,n){lights.emissiveIntensity=.24+n*.74;for(const move of moves)move(t)}
 }
}

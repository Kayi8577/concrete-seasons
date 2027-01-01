// A continuous promenade from Southpoint Park to Lighthouse Park.
// All doors face +Z. Main Street and the Esplanade stay open end to end.
import {Kit,group,PI,TAU,canvas,panel} from './kit.js'

const navy='#253e4e',pine='#175452',iron='#345359',gold='#edb84f',red='#e33828',ivory='#fff3d7',glass='#315b72'
const foliage=[
 ['#57954b','#80b745','#aecf59','#cae579'],
 ['#34754e','#629939','#90b940','#bed560'],
 ['#bb4b35','#e87925','#f6aa30','#ffd164'],
 ['#668e88','#a3c2c5','#e0ece8','#fffaf1']
]

export function rooseveltIsland(season,{world,tag,tramStop,redCar,ferryAt,path,lights}){
 const {root:g,k,l,r,spot,block,done}=world(142)
 const snow=season===3,leaves=foliage[season],soil=snow?'#e0ede7':'#95bc5b'
 const chunk=()=>k.done(g)
 const label=(txt,x,y,z,w,h,bg=pine,fg=ivory)=>tag(g,txt,x,y,z,w,h,bg,fg)
 const stone=(x,z,w,d,c=soil)=>k.box(c,x,.012,z,w,.056,d)
 const leaf=(c,x,y,z,w,h=w,d=w,angle=0)=>k.ball(c,x,y,z,w,h,d,angle,0,0,0)
 function clump(x,z,w=1,h=.55,bloom=true){
  for(let i=0;i<6;i++){
   const a=x+(i%3-1)*w*.31,b=z+(i<3?-.13:.12)
   leaf(leaves[i%3],a,h*.52,b,w*.26,h*r(.45,.71),.32,i)
   if(bloom&&!snow)leaf(['#ffae50','#ff7880',ivory][i%3],a+.06,h*.95,b+.098,.074,.083,.083,i)
  }
 }
 function tree(x,z,s=1,cherry=false){
  const p=cherry&&season===0?['#e66f87','#ff939f','#ffbcb9','#ffded0']:leaves
  const bark=cherry?'#774039':'#805039'
  k.cyl(bark,x,.88*s,z,.12*s,1.76*s,.21*s,7)
  for(let j=0;j<6;j++){
   const a=j*PI/3,X=x+s*.72*Math.sin(a),Z=z+s*.64*Math.cos(a),Y=s*(1.99+(j%3)*.18)
   k.beam(bark,[x,s*1.09,z],[X,Y,Z],s*.114,s*.063,6)
   leaf(p[1+(j%2)],X,Y+.17*s,Z,.78*s,.69*s,.71*s,a)
   leaf(p[j%3],X,Y-.12*s,Z,.62*s,.47*s,.57*s,1+a)
   leaf(p[3],X+.12*s,Y+.57*s,Z,.44*s,.36*s,.42*s,a)
   if(cherry){
    k.beam(bark,[X,Y-.1*s,Z],[X+(X-x)*.7,Y+s*.16,Z],.076,.035,5)
    for(let i=0;i<6;i++)leaf(p[i%4],X+(X-x)*.61+r(-.25,.25),Y+s*r(-.24,.66),Z+(Z-z)*.39+r(-.28,.28),s*r(.17,.41),s*.31,s*.29,a+i)
   }
  }
  k.ball(p[2],x,2.8*s,z,s*.96,s*.74,s*.87)
  leaf(p[3],x-.21*s,3.14*s,z+.24*s,.59*s,.46*s,.62*s)
 }
 function seat(x,z){
  for(const j of [-1,1]){
   k.box(iron,x+.82*j,.49,z-.216,.074,.99,.09)
   k.box(iron,x+.82*j,.22,z+.18,.076,.44,.074)
  }
  for(let i=0;i<3;i++){
   k.box('#c47c49',x,.448,z-.158+.169*i,2.07,.086,.15)
   k.box('#de9153',x,.59+i*.159,z-.211,2.07,.138,.075)
  }
  block(x,z,2.61,1.02)
 }
 function lamp(x,z){
  lights(k,l,x,z,2.41);block(x,z,.64,.64)
 }
 function planter(x,z,w=1.5){
  k.box('#b77a50',x,.224,z,w,.445,.62).box('#edba7c',x,.39,z,w+.04,.082,.67)
  for(let i=0;i<6;i++){
   const a=x+(i-2.5)*w/6
   leaf(leaves[i%3],a,.55,z,.26,.23,.298,i)
   leaf(snow?ivory:['#ffe164','#ff7765',ivory][i%3],a,.737,z+.05,.121,.114,.138,i)
  }
  block(x,z,w+.58,1.17)
 }
 function signpost(x,z,text,w=2.25,bg=pine){
  for(const j of [-.4,.4])k.box(iron,x+w*j,.75,z,.069,1.5,.072)
  k.box(bg,x,1.26,z,w,.52,.11)
  label(text,x,1.26,z+.064,w-.05,.48,bg)
  block(x,z,w+.48,.69)
 }
 // Saltwater, sun flecks, stone revetments and an iron Esplanade railing.
 const sea=new Kit(),ripples=group(g)
 sea.box('#40acbe',0,-.805,6.4,165,.21,34.8)
 sea.box('#58bec0',0,-.696,-.3,110,.04,16.2)
 sea.done(g,false,false)
 for(let i=0;i<1360;i++){
  const x=r(-47,47),z=r(-10.8,16.8)
  if(Math.abs(x)<31.5&&Math.abs(z)<6.93)continue
  sea.box(['#91dad9','#b2ebdd','#60c7ce','#3499ae'][i%4],x,-.658,z,r(.14,1.65),.018,r(.024,.089))
 }
 sea.done(ripples,false,false)
 k.box('#89776a',0,-.466,0,64,.81,14.05)
 path(k,r,-32,32,-7,7,1.29,['#eaca9e','#efdab6','#e9d1a7','#e9cfaf'])
 for(const j of [-1,1]){
  k.box('#ffebc9',0,-.092,j*7,64,.22,.223)
  k.box('#dfceaf',54*j,-.104,0,.157,.229,14.13)
  for(let i=0;i<62;i++)k.box(['#947d6b','#ac9375','#997f6b'][i%3],-31.5+i*1.032,-.396,j*7.024,1.01,.393,.114)
  for(let i=0;i<14;i++)k.box('#9a8572',54*j,-.412,i-6.5,.122,.431,.968)
  for(let i=0;i<12;i++){
   k.cyl(iron,j*53.73,.41,i*1.19-6.55,.05,.81,.05,6)
   leaf(gold,j*53.73,.85,i*1.19-6.55,.071)
  }
  k.box(iron,j*53.73,.771,0,.059,.055,13.21)
 }
 for(const [left,right,z] of [[-31.75,1.82,6.71],[7.4,31.75,6.71],[-31.75,31.75,-6.74]]){
  const n=Math.ceil(right-left)
  for(let i=0;i<=n;i++){
   const x=left+i*(right-left)/n
   k.box(iron,x,.36,z,.061,.719,.068)
   if(i%3===0)leaf(gold,x,.775,z,.067)
  }
  for(const y of [.34,.70])k.box(iron,(left+right)*.5,y,z,right-left,.032,.042)
 }
 // A thin ochre margin and broken white line turn the road into a continuous route.
 k.box('#717b80',0,.004,2.68,60.8,.015,2.31)
 for(const z of [1.468,3.892]){
  k.box('#f3e8cf',0,.023,z,60.8,.047,.153)
  k.box('#efc067',0,.016,z+(z<2?.193:-.193),60.8,.016,.052)
 }
 const zebras=[-25,-16.6,-6.37,1.15,7.1,16.34,22.52,28.4]
 for(let i=-29;i<=29;i++)if(!zebras.some(x=>Math.abs(x-i)<1.37))k.box('#f4e9ce',i,.016,2.68,.538,.015,.061)
 for(const x of zebras){
  for(let i=0;i<7;i++)k.box(ivory,x,.017,1.79+i*.296,1.51,.014,.172)
  for(const d of [-1,1])k.box('#efe7cb',x+d*1.03,.016,2.68,.061,.013,1.86)
 }
 for(const x of [-27.65,-18.04,-6.82,11.77,19.76,28.5])seat(x,5.83)
 for(const x of [-30.7,-22.9,-14.9,-4.81,8.22,16.77,24.36,30.78])lamp(x,5.85)
 for(const x of [-25.08,-20.64,-12.6,-9.13,-2.09,.33,10.03,14.64,22.23,26.14]){
  stone(x,6.24,1.99,.7)
  clump(x,6.25,1.68,.654)
  block(x,6.26,2.39,1.17)
 }
 chunk()
 // Western tip. A double row of lindens leads to the pale granite memorial.
 stone(-27.65,-3.41,8.16,6.47)
 k.box('#e4ddc5',-28.5,.036,-.05,5.97,.035,2.02)
 for(let i=0;i<5;i++){
  k.box('#ede5d5',-28.5,.061+i*.114,-1.14-i*.217,4.44,.126,2.041)
 }
 for(let i=-3;i<=3;i++){
  k.box(i===0?'#d5ceb7':'#f2eee1',-28.5+i*.681,1.54,-2.67,.664,2.05-i*i*.045,.69)
 }
 k.box('#9d9989',-28.5,1.5,-2.3,1.22,1.95,.14)
 // A cast-bronze portrait bust on its plinth.
 k.box('#655842',-28.5,1.038,-2.06,.793,.66,.478)
 k.ball('#605640',-28.5,1.441,-2.021,.513,.21,.279)
 k.ball('#6d614b',-28.5,1.83,-2.01,.308,.417,.31)
 leaf('#665c48',-28.5,1.807,-1.723,.073,.106,.091)
 k.box('#e9e1cf',-28.5,.751,-1.492,3.64,.455,.28)
 label('FOUR FREEDOMS',-28.5,.816,-1.34,3.182,.387,'#e9e1cf','#615845')
 block(-28.48,-3.41,5.04,7.23);spot('freedoms',-28.5,-.85,2.6,4.53)
 for(const x of [-31.1,-25.82]){
  for(const z of [-5.61,-3.46,-1.16])tree(x,z,.622)
  block(x,-3.47,1.01,6.01)
 }
 for(let i=0;i<31;i++)leaf(i%2?'#bdab90':'#a69380',-53.85-r(0,.79),-.48,r(-6,6),r(.195,.56),r(.14,.37),r(.231,.591),i)
 // Southpoint's ivy-covered Gothic shell. The openings really look through to the river.
 const rock=['#a17d64','#b98d6f','#967a67','#c5a485']
 stone(-21.18,-3.78,7.57,5.86)
 function arch(x,y,z,rad){
  let prev
  for(let i=0;i<=8;i++){
   const a=i*PI/8,next=[x-rad*Math.cos(a),y+rad*Math.sin(a)*1.181,z]
   if(prev)k.beam('#dfc5a0',prev,next,.115,.113,5)
   prev=next
  }
 }
 for(let i=-3;i<=3;i++){
  const x=-21+i*1.005,h=i===0?4.48:Math.abs(i)===3?3.84:r(2.66,3.51)
  k.box(rock[(i+4)%4],x,h*.5,-2.602,.427,h,.66)
  k.box('#c2ad92',x,h+.056,-2.602,.497,.19,.738)
  for(let j=0;j<Math.floor(h/.336);j++)k.box(rock[(i+j+4)%4],x+r(-.042,.042),j*.338+.154,-2.263,.412,.293,.09)
  if(i<3){
   k.box('#b39175',x+.5,.46,-2.606,.62,.92,.49)
   arch(x+.5,1.838,-2.309,.426)
   k.box('#ac8f71',x+.5,2.54,-2.597,.68,.396,.527)
  }
  if(i%2===0)for(let j=0;j<9;j++)leaf(leaves[j%3],x+r(-.177,.185),h+.081-j*.21,-2.19,r(.125,.24),.226,.143,j)
 }
 for(let i of [-1,1]){
  const x=-21+i*2.98
  k.box('#937964',x,.93,-4.26,.41,1.92,3.1)
  for(let j=0;j<4;j++){
   const h=3.32-.414*j
   k.box(rock[j],x,h/2,-3.25-j*.746,.422,h,.427)
  }
  tree(-21+i*1.86,-5.23,.94)
  clump(-21+i*2.356,-1.83,1.55,.74)
 }
 signpost(-21,-1.814,'SMALLPOX HOSPITAL',2.747,'#635549')
 block(-21,-4.058,7.291,5.947);spot('ruins',-21,-1.74,3.68,6.67)
 // The campus has a slanting solar canopy, glazed seminar floors and terracotta fins.
 const cx=-14.5
 k.box('#356e83',cx,2.243,-4.824,5.37,4.49,4.41)
 for(let i=0;i<9;i++){
  const x=cx-2.432+i*.607
  for(let j=0;j<3;j++)k.box(['#5797aa','#82b7b7','#5392a7','#649dab'][(i+j)%4],x,.794+j*1.42,-2.602,.579,1.36,.069)
  k.box('#dcdfd0',x-.287,2.22,-2.541,.042,4.45,.096)
 }
 for(const y of [1.53,3.02,4.466])k.box(ivory,cx,y,-2.541,5.44,.068,.166)
 for(let i=0;i<8;i++)k.box(i%2?'#d26740':'#f0945d',cx+2.74,2.23,-6.8+i*.561,.297,4.48,.137)
 k.box('#dc6d38',cx,4.736,-4.338,6.01,.211,5.08,0,-.119)
 for(let i=0;i<10;i++)k.box('#395775',cx-2.638+i*.582,4.871,-4.338,.537,.076,4.898,0,-.119)
 k.box('#a73b34',cx-2.02,2.34,-2.334,.923,4.672,.238)
 label('T',cx-2.02,4.089,-2.206,.836,.821,'#a73b34')
 k.box(navy,cx,1.07,-2.395,1.38,2.146,.429)
 for(const j of [-1,1])k.box('#72adb4',cx+j*.315,1.06,-2.17,.556,1.86,.054)
 k.box('#b63c32',cx,2.27,-2.085,3.1,.461,.491)
 label('CORNELL TECH',cx,2.27,-1.831,2.99,.423,'#b63c32')
 block(cx,-4.36,5.92,5.11);spot('campus',cx,-2.21,3.36,4.58)
 planter(-12.6,-1.717,1.21)
 // Blossom Walk. The canopy itself is the destination.
 stone(-9.63,-4.51,4.14,4.61)
 for(const [x,z,s] of [[-10.83,-5.26,1.24],[-7.99,-4.89,1.1],[-10.523,-2.64,.96],[-9,.1,1.18]]){
  tree(x,z,s,true)
  k.cyl('#ab7954',x,.118,z,.871,.237,.906,13).cyl(soil,x,.241,z,.806,.031,.811,13)
  block(x,z,1.817,1.681)
 }
 seat(-8.08,-2.092)
 spot('cherry',-9,.1,4.04,3.23)
 for(let i=0;i<82;i++)leaf(season===0?'#ff91a3':leaves[3],r(-12,-6.86),.05,r(-3.464,1.38),.066,.022,.109,i)
 chunk()
 // Tramway Plaza, cable machinery and the Queensboro approach.
 const car=tramStop(g,k,l,-4.2,-4.109)
 block(-4.2,-4.767,5.998,4.615);spot('tram',-4.2,-3.12,3.921,5.32)
 for(const j of [-1,1]){
  const a=[-2.38,3.65,-4.11+j*.178],b=[5.42,5.391,-11.89+j*.178]
  k.wire('#273b47',a,b,.34,.034)
  k.wire('#273b47',b,[14.22,6.002,-21+j*.178],.32,.029)
  k.beam(iron,[5.42+j*1.06,-.76,-11.89],[5.42,5.67,-11.89],.14)
 }
 k.box(iron,5.42,5.468,-11.89,1.76,.145,.763)
 const flying=redCar(g)
 flying.scale.setScalar(.714);flying.rotation.y=.78
 // Latticework at the edge of the river connects to the painted skyline.
 const bridge=new Kit()
 for(const z of [-9.49,-10.56]){
  bridge.box('#82675c',-9.59,1.323,z,22.7,.231,.111)
  bridge.box('#b78e73',-9.59,1.71,z,22.7,.085,.085)
  for(let i=0;i<24;i++){
   const x=-20.94+i*.946
   const top=u=>3.9-1.65*Math.sin(PI*(u%12)/12)
   bridge.beam('#ab7960',[x,top(i),z],[x+.948,top(i+1),z],.083,.083,5)
   bridge.box('#b38365',x,(top(i)+1.4)*.5,z,.067,top(i)-1.4,.065)
   bridge.beam('#96715d',[x,i%2?1.4:top(i),z],[x+.946,i%2?top(i+1):1.4,z],.043,.043,5)
  }
 }
 for(const x of [-20.94,-9.59,1.76]){
  bridge.box('#897461',x,.42,-10.008,1.44,1.904,1.842)
  bridge.box('#b19b83',x,1.039,-10.008,1.694,.31,2.091)
  for(const j of [-1,1])bridge.box('#925f49',x,2.744,-10.01+j*.593,.373,3.02,.247)
  bridge.box('#b28265',x,3.949,-10.008,.602,.287,1.68)
 }
 bridge.done(g,false,false)
 stone(-.03,-5.418,2.44,2.913)
 tree(.068,-5.38,.822)
 block(-.052,-5.247,1.667,2.216)
 const X=.25,Z=-2.35
 k.box(pine,X,1.377,Z,1.903,1.419,.149)
 for(const j of [-1,1])k.box('#795137',X+j*.763,.65,Z,.101,1.32,.128)
 const chart=canvas(640,460,c=>{
  c.fillStyle=pine;c.fillRect(0,0,640,460)
  c.fillStyle=ivory;c.font='bold 47px sans-serif';c.fillText('ROOSEVELT ISLAND',64,69,518)
  c.fillStyle='#93d3dc';c.fillRect(28,98,584,334)
  c.lineWidth=117;c.lineCap='round';c.strokeStyle='#fff2ca'
  c.beginPath();c.moveTo(111,337);c.lineTo(536,174);c.stroke()
  for(const x of [124,213,307,416,524]){
   c.fillStyle=x===307?red:pine;c.beginPath();c.arc(x,337-(x-111)*.38,x===307?26:14,0,TAU);c.fill()
  }
  c.fillStyle=navy;c.font='bold 32px sans-serif';c.fillText('SOUTH',51,173);c.fillText('NORTH',462,381)
 })
 panel(g,chart,X,1.383,Z+.082,1.839,1.319,0,0,false)
 k.box(pine,X,2.128,Z,2.011,.109,.378)
 block(X,Z,2.332,.911);spot('islandMap',X,Z,2.181,2.024)
 lamp(-1.51,-1.873)
 // Ferries berth broadside at the projecting wooden landing.
 for(let i=0;i<15;i++)k.box(i%2?'#d49865':'#c68654',4.6,.023,4.185+i*.237,5.69,.069,.219)
 for(const x of [1.79,7.414]){
  for(const z of [4.278,5.73,7.357]){
   k.cyl('#76503b',x,.167,z,.116,1.136,.138,8)
   k.cyl('#f5ebcf',x,.718,z,.141,.157,.141,8)
  }
  k.box('#755441',x,.479,5.834,.101,.104,3.129)
  block(x,5.86,.633,3.795)
 }
 const boat=ferryAt(g)
 boat.position.set(4.627,-.53,8.94);boat.rotation.y=-1.403
 k.box('#18547b',4.6,1.949,5.326,2.943,.59,.124)
 k.box('#eff3e8',4.6,2.279,5.326,3.056,.112,.521)
 for(const j of [-1,1]){
  k.cyl(navy,4.6+j*1.31,.924,5.326,.049,1.842,.064,8)
  k.cyl('#fdf4e4',4.6+j*1.31,.743,5.326,.07,.127,.07,8)
 }
 label('NYC FERRY',4.6,1.954,5.401,2.831,.561,'#18547b')
 for(const x of [2.246,6.946]){
  k.cyl(navy,x,.38,6.391,.145,.641,.183,8).cyl('#fdc04e',x,.731,6.391,.19,.117,.19,8)
 }
 block(4.6,6.01,3.394,1.922);spot('ferry',4.6,5.32,2.322,3.6)
 // Red Bus. The sign and side doors remain legible on the return trip.
 const bus=group(g,-1.9,.037,2.68),b=new Kit()
 b.soft(red,0,.838,0,3.612,1.327,1.311,.137)
 b.soft('#fef2d8',0,1.51,0,3.493,.12,1.278,.048)
 b.soft('#223e49',0,1.003,0,3.631,.647,1.339,.083)
 b.box('#ded7be',-.504,1.607,0,1.03,.155,.786)
 for(let i=0;i<6;i++)b.box(iron,-.914+i*.149,1.692,0,.063,.026,.646)
 for(const j of [-1,1]){
  b.box(ivory,0,.625,j*.66,3.543,.124,.044)
  for(let i=-2;i<=2;i++){
   const x=i*.646
   b.box('#417588',x,1.035,j*.675,.563,.503,.02)
   b.box('#85b6c4',x-.138,1.085,j*.694,.046,.373,.021,0,0,-.223)
  }
  for(const i of [-1,1]){
   b.cyl('#2b3138',i*1.131,.291,j*.633,.267,.196,.267,12,PI/2)
   b.cyl('#bcc4c5',i*1.131,.291,j*.736,.137,.051,.137,12,PI/2)
   b.box(i>0?'#fff1b5':'#ee8043',i*1.802,.527,j*.424,.063,.158,.214)
   b.box('#4e7682',i*1.817,1.014,j*.29,.041,.51,.521)
  }
  b.box('#202f39',1.449,1.443,j*.722,.12,.13,.186)
 }
 b.box('#243c47',1.8,1.348,0,.054,.217,1.143)
 b.box('#c1c7bb',1.813,.308,0,.124,.139,1.289)
 b.done(bus)
 tag(bus,'RED BUS',0,.411,.677,1.279,.281,red)
 tag(bus,'RED BUS',0,.411,-.677,1.279,.281,red,ivory,PI)
 tag(bus,'MAIN ST',1.843,1.35,0,1.114,.202,'#243c47',gold,PI/2)
 block(-1.9,2.68,4.134,1.977);spot('redbus',-1.9,2.68,1.867,3.751)
 k.cyl(iron,-4.263,1.07,1.176,.057,2.14,.072,7)
 k.cyl(red,-4.263,2.086,1.176,.326,.11,.326,12,PI/2)
 label('BUS',-4.263,2.091,1.24,.509,.259,red)
 block(-4.263,1.176,.697,.701)
 chunk()
 // Main Street. Build up lintels, brick piers and varied upper-floor flats.
 function flats(x,z,w,floors,color,trim,accent){
  const top=2.872+floors*1.692,d=z+7.18,back=z-d/2
  k.box(color,x,top*.5,back,w,top,d)
  for(const j of [-1,1]){
   k.box(trim,x+j*(w/2-.14),1.398,z+.081,.263,2.81,.207)
   k.box(accent,x+j*(w/2-.11),(top+2.857)/2,z+.055,.136,top-2.921,.132)
   for(let row=0;row<floors;row++)for(let col=0;col<3;col++){
    const y=3.711+row*1.692,b=z-.866-col*1.586
    k.box('#694f47',x+j*w*.5,y,b,.112,1.178,.95)
    k.box(glass,x+j*(w*.5+.068),y,b,.055,1.005,.823)
    k.box(trim,x+j*(w*.5+.085),y-.558,b,.174,.085,1.012)
   }
  }
  const n=w>5?4:3
  for(let row=0;row<floors;row++)for(let col=0;col<n;col++){
   const y=3.711+row*1.692,X=x+(col-(n-1)/2)*(w-.38)/n
   k.box(accent,X,y,z+.018,1.012,1.328,.128)
   k.box(navy,X,y,z+.08,.876,1.189,.081)
   const lit=r()<.43
   ;(lit?l:k).box(lit?'#d0a274':'#486479',X,y,z+.139,.774,1.073,.041)
   k.box('#c1d6c4',X,y+.446,z+.17,.702,.077,.023)
   k.box(trim,X,y-.017,z+.188,.91,.063,.072)
   k.box(trim,X,y-.639,z+.139,1.066,.111,.328)
   k.box(trim,X,y+.681,z+.101,1.029,.105,.183)
   if((row+2*col)%5===0){
    k.box('#af6044',X,y-.538,z+.257,.872,.216,.317)
    for(let i=0;i<4;i++){
     leaf(leaves[i%3],X-.312+i*.205,y-.372,z+.361,.139,.129,.116,i)
     leaf(i%2?ivory:'#f47c64',X-.312+i*.205,y-.247,z+.427,.07)
    }
   }else if((row+col)%4===2){
    k.box('#c9c6b2',X,y-.433,z+.304,.769,.286,.348)
    for(let i=0;i<3;i++)k.box('#5d777b',X,y-.514+i*.077,z+.483,.606,.037,.018)
   }
  }
  for(let i=0;i<42;i++)k.box(i%3?accent:trim,x+r(-w*.46,w*.46),r(2.95,top-.096),z+.006,.299,.071,.02)
  k.box(accent,x,top-.077,back,w+.198,.241,d+.167)
  k.box(snow?ivory:trim,x,top+.117,back,w+.358,.174,d+.428)
  k.box('#7d7c71',x,top+.212,back,w-.321,.045,d-.356)
  k.box(trim,x,2.791,z+.147,w+.123,.192,.296)
  for(let i=0;i<12;i++)k.box(trim,x-w*.458+i*w/12,top-.287,z+.12,.132,.18,.172)
  k.box(accent,x+w*.277,top+.43,back-.751,.758,.811,.818)
  k.box(trim,x+w*.277,top+.877,back-.751,.889,.162,.886)
  return top
 }
 function door(id,x,z,w,paint,border=ivory){
  const front=z+.11
  k.box(border,x,1.156,z,1.613,2.31,.146)
  k.box(paint,x,1.119,front,1.414,2.233,.11)
  for(const j of [-1,1]){
   k.box(glass,x+j*.308,1.348,front+.073,.541,1.406,.054)
   k.box('#91bfc3',x+j*.308,1.803,front+.108,.488,.136,.025)
   k.box(gold,x+j*.102,.997,front+.151,.046,.292,.072)
  }
  k.box('#e8c595',x,.055,z+.293,1.777,.113,.692)
  k.box(paint,x,.12,z+.415,1.226,.019,.342)
  block(x,(z-7.44)*.5,w+.322,z+7.44+1.114)
  spot(id,x,z,3.13,w-.27)
 }
 function panes(x,z,w,trim){
  for(const j of [-1,1]){
   const X=x+j*(w/4+.351),W=w*.5-1.094
   k.box(trim,X,1.243,z+.044,W+.149,1.902,.151)
   k.box('#3c6064',X,1.261,z+.144,W,1.712,.071)
   l.box('#a59470',X,1.397,z+.192,W-.106,1.142,.036)
   k.box('#477077',X,1.5,z+.218,W-.146,.86,.03)
   k.box(trim,X,1.241,z+.258,.051,1.684,.087)
   k.box(trim,X,1.792,z+.256,W,.067,.078)
   k.box('#e8cf9d',X,.319,z+.197,W+.068,.136,.329)
  }
 }
 function awning(x,z,w,c,h=2.25){
  const n=17,step=w/n
  for(let i=0;i<n;i++){
   const X=x-w/2+(i+.5)*step,shade=i%2?ivory:c
   k.box(shade,X,h,z+.316,step+.003,.082,.95,0,.357)
   k.cyl(shade,X,h-.185,z+.741,step*.493,.085,step*.493,8,PI/2)
  }
 }
 const top=flats(4,-2.326,4.859,3,'#ba6045','#f5c99a','#894232')
 door('apartment',4,-2.1,4.859,pine)
 door('homeDoor',2.29,-2.1,1.8,'#477d78')
 label('YOUR APT',2.29,2.464,-1.59,1.7,.3,'#235852')
 panes(4,-2.326,4.859,'#6d473b')
 k.box('#15584d',4,2.344,-1.762,2.461,.152,1.117)
 k.box(pine,4,2.236,-1.196,2.52,.384,.097)
 label('405  MAIN',4,2.243,-1.142,2.347,.351)
 for(const j of [-1,1]){
  k.cyl(gold,4+j*1.093,1.08,-1.239,.036,2.162,.049,7)
  planter(4+j*1.702,-1.683,1.012)
 }
 // Riveted fire escape and rooftop cedar tank.
 for(let i=0;i<3;i++){
  const y=3.016+i*1.692
  k.box(navy,5.177,y,-1.866,2.446,.085,.733)
  for(let j=0;j<9;j++)k.box(iron,4.011+j*.288,y+.332,-1.524,.038,.646,.039)
  k.box(iron,5.177,y+.656,-1.524,2.416,.061,.046)
  if(i<2)for(let j of [0,.466])k.beam(navy,[4.223+j,y,-1.673],[5.664+j,y+1.689,-1.673],.04)
 }
 for(const j of [-1,1])for(const h of [-1,1])k.box(navy,3.177+j*.484,top+.728,-5.225+h*.485,.128,1.218,.127)
 k.cyl('#a7724c',3.177,top+1.921,-5.225,.872,1.711,.893,12)
 for(const i of [-1,0,1])k.cyl('#644441',3.177,top+1.921+i*.66,-5.225,.918,.094,.913,12)
 k.cyl('#45656c',3.177,top+3.108,-5.225,.029,.692,1.11,12)
 flats(9.3,-2.403,5.42,2,'#d79659','#ffe2ad','#a76344')
 door('grocer',9.3,-2.15,5.42,'#1b795a')
 panes(9.3,-2.403,5.42,pine)
 awning(9.3,-2.28,5.298,'#3f9a52')
 k.box('#1c6654',9.3,2.589,-2.137,5.036,.515,.157)
 label('MAIN ST MARKET',9.3,2.58,-2.046,4.886,.485,'#1c6654','#ffe29a')
 for(const j of [-1,1]){
  const x=9.3+j*1.718
  block(x,-1.52,1.92,1.428)
  for(let row=0;row<2;row++)for(let col=0;col<2;col++){
   const X=x+(col-.5)*.67,z=-1.288-row*.446,h=.471+row*.286
   k.box('#ae6c39',X,h/2,z,.641,h,.451)
   k.box('#e8a452',X,h-.102,z+.218,.633,.086,.046)
   for(let i=0;i<6;i++)leaf(['#f17a32','#dc4031','#89b64a','#f7cf3a'][col+row*2],X-.18+(i%3)*.18,h+.047,z+(i<3?-.079:.093),.128,.126,.114,i)
  }
 }
 // Stainless steel diner with bright red banquettes and a rooftop blade sign.
 const dx=14.55
 k.soft('#bdcac3',dx,1.416,-4.601,4.938,2.824,4.916,.212)
 k.box('#306067',dx,1.355,-2.137,4.866,1.734,.126)
 for(const j of [-1,1])for(let i=0;i<2;i++){
  const x=dx+j*(1.146+i*.81)
  k.box('#83b7bf',x,1.4,-2.034,.729,1.437,.063)
  k.box('#ffefad',x,1.943,-1.989,.701,.091,.03)
  k.box('#e44034',x,.791,-1.973,.676,.296,.118)
  k.box(iron,x,1.291,-1.952,.06,.43,.045)
  l.cyl('#ffecad',x,1.621,-1.918,.082,.279,.196,8)
 }
 for(let i=0;i<4;i++)k.box(i===2?'#e34839':'#edf1dd',dx,.15+i*.138,-2.097,4.968,.072,.123)
 door('diner',dx,-2.02,4.921,red,'#d7e8dc')
 k.soft('#be3932',dx,2.464,-4.427,5.164,.288,5.398,.097)
 k.box('#ffcc72',dx,2.508,-1.704,5.176,.077,.056)
 k.soft('#2c898d',dx,2.967,-2.098,4.384,.91,.204,.162)
 label('RIVER  DINER',dx,2.967,-1.982,4.198,.819,'#2c898d','#fff1c4')
 for(let i=0;i<2;i++)k.cyl('#77928f',dx+1.298,3.18+i*.264,-5.623,.376,.337,.375+i*.13,10)
 k.box('#ca453b',dx+2.187,3.887,-3.416,.861,3.318,.29)
 for(let i=0;i<5;i++)label('DINER'[i],dx+2.187,5.177-i*.641,-3.257,.688,.64,'#ca453b')
 for(let i=0;i<12;i++)l.box('#fff2ba',dx-2.341+i*.425,2.29,-1.764,.097,.083,.093)
 flats(20.4,-2.234,5.493,2,'#a66046','#edcf9e','#713e3a')
 panes(20.4,-2.234,5.493,'#305d62')
 door('library',20.4,-2,5.493,'#366472')
 for(let j of [-1,1]){
  const x=20.4+j*1.03
  k.cyl(ivory,x,1.177,-1.711,.127,2.376,.152,8)
  for(const y of [.163,2.203])k.box('#dec197',x,y,-1.711,.352,.269,.373)
  const X=20.4+j*1.884
  for(let row=0;row<3;row++){
   k.box('#c29555',X,.474+row*.376,-1.868,1.183,.069,.319)
   for(let i=0;i<9;i++)k.box(['#c5554c','#f6b344','#265e75','#94b586','#f9dd96'][(i+row)%5],X-.476+i*.117,.66+row*.376,-1.863,.098,r(.246,.343),.181)
  }
 }
 k.box('#214f59',20.4,2.47,-1.688,5.39,.477,.281)
 label('PUBLIC LIBRARY',20.4,2.47,-1.538,5.056,.448,'#214f59')
 for(const j of [-1,1])k.box('#ddbc8a',20.4+j*1.087,3.042,-1.741,2.427,.176,.301,0,0,-j*.307)
 for(const x of [6.54,17.309])lamp(x,-.841)
 chunk()
 // Community garden. Framed beds of cabbages, climbing tomatoes and sunflowers.
 stone(25.298,-3.348,4.111,6.716)
 for(let j=0;j<2;j++){
  const X=24.264+j*1.797
  for(let i=0;i<2;i++){
   const z=-2.231-i*2.245
   k.box('#ad623b',X,.191,z,1.486,.381,1.86).box('#734831',X,.391,z,1.348,.067,1.679)
   for(let n=0;n<6;n++){
    const x=X+(n%2-.5)*.591,b=z+(Math.floor(n/2)-1)*.567
    if(i===0){
     for(let a=0;a<4;a++)leaf(['#4d8738','#6fa144','#9ab844','#aace64'][a],x+.142*Math.cos(a*1.568),.569,b+.142*Math.sin(a*1.568),.181,.213,.183,a)
     leaf(j===0?'#bfdd72':'#ff9751',x,.713,b,.146)
    }else{
     const h=r(1.15,1.881)
     k.cyl('#46753a',x,(.36+h)*.5,b,.031,h-.36,.042,5)
     for(let a=0;a<4;a++)leaf('#7aab49',x+(a%2?1:-1)*.087,.603+a*.171,b,.163,.076,.113,a)
     if(j===0){
      for(let a=0;a<3;a++)leaf('#e34c2e',x+r(-.133,.134),h-a*.181,b+.132,.112)
     }else{
      for(let a=0;a<7;a++)leaf('#ffc02b',x+.134*Math.cos(a*TAU/7),h+.134*Math.sin(a*TAU/7),b,.099,.114,.076,a)
      leaf('#924528',x,h,b+.078,.117)
     }
    }
   }
  }
 }
 for(let i=0;i<16;i++){
  const x=23.24+i*.26
  if(Math.abs(x-24.8)>.571)k.box(ivory,x,.479,-.813,.179,.888,.101)
 }
 for(const j of [-1,1]){
  k.box('#a4663d',24.8+j*.783,1.195,-.827,.145,2.368,.148)
  for(let i=0;i<6;i++)leaf(leaves[i%3],24.8+j*.827,.681+i*.29,-.71,.173,.213,.176,i)
 }
 k.box(pine,24.8,2.172,-.793,2.803,.52,.291)
 label('ISLAND GARDEN',24.8,2.182,-.638,2.696,.472)
 tree(25.51,-6.151,.817)
 block(25.322,-3.645,4.145,6.633);spot('gardenRI',24.8,-.4,2.491,3.293)
 // North tip. Octagonal ashlar lighthouse topped by a brass lantern gallery.
 const lx=29,lz=-2.47
 stone(29.617,-3.591,4.496,6.632)
 tree(30.78,-5.351,.987)
 clump(30.55,-1.373,1.541,.847)
 for(let i=0;i<36;i++)leaf(i%2?'#929083':'#b2a287',lx+r(-1.427,1.476),.212,lz+r(-1.194,1.097),r(.237,.466),r(.129,.438),.362,i)
 for(let i=0;i<15;i++)k.cyl(['#baa387','#d5c4a4','#bba987'][i%3],lx,.358+i*.243,lz,1.017-.028*i,.253,1.048-.028*i,8,0,0,i*.149)
 k.cyl('#545650',lx,4.016,lz,.957,.189,.744,8).cyl(navy,lx,4.183,lz,.544,.312,.584,8)
 l.cyl('#fff193',lx,4.774,lz,.498,.847,.529,8)
 for(let j=0;j<8;j++){
  const a=j*PI/4,x=Math.cos(a),z=Math.sin(a)
  k.cyl(navy,lx+x*.538,4.738,lz+z*.538,.039,.869,.041,6)
  k.cyl(iron,lx+x*.873,4.357,lz+z*.873,.032,.531,.032,6)
  k.beam(iron,[lx+x*.873,4.62,lz+z*.873],[lx+Math.cos(a+PI/4)*.873,4.62,lz+Math.sin(a+PI/4)*.873],.036)
 }
 k.cyl('#375e5f',lx,5.471,lz,.047,.587,.811,8).cyl(navy,lx,5.926,lz,.029,.412)
 leaf(gold,lx,6.197,lz,.103)
 k.box('#743e2a',lx,1.018,lz+.974,.537,1.409,.188)
 for(let i=0;i<3;i++)k.box('#4a453d',lx,1.901+i*.676,lz+.884-i*.087,.203,.383,.154)
 for(let i=0;i<3;i++)k.box('#e0cba9',lx,.077+i*.104,lz+1.451-i*.141,1.228,.137,.477)
 block(29.328,-3.698,4.258,6.569);spot('lighthouse',29,-1.3,5.962,2.401)
 for(let i=0;i<32;i++)leaf(i%2?'#857663':'#bca58c',54.088+r(0,.768),-.438,r(-6,6),r(.245,.519),r(.176,.391),r(.288,.617),i)
 const locals=[{kind:'mina',x:-3,z:.3,yaw:.74},{kind:'theo',x:11.6,z:.35,yaw:-.496},{kind:'jun',x:24,z:1.25,yaw:-.529},{kind:'cat',x:-18,z:.25,yaw:.393}]
 return done({x:0,z:.35},locals,(t,night,flags={})=>{
  const angle=TAU*(flags.tour||0)/8.6,c=Math.cos(angle)
  bus.position.x=-1.9+27.2*Math.sin(angle)
  bus.rotation.y=Math.atan2(.978*Math.exp(-c*c*24),c*2.87)
  boat.position.y=-.536+Math.sin(t*1.37)*.056;boat.rotation.z=Math.sin(t*1.09)*.022
  ripples.position.x=Math.sin(t*.4)*.37
  const a=(Math.sin(t*.184+.68)+1)*.5
  flying.position.set(-2.38+7.8*a,2.517+1.741*a-1.36*a*(1-a),-4.11-7.78*a)
  car.position.y=1.89+.017*Math.sin(t*3)
 })
}

import * as T from 'three'
import {Kit,PI,TAU,group,panel,sign,canvas as paint,blob,rand,clamp} from './kit.js'
import {makeActor} from './actors.js'

const {cos,sin,atan2,abs}=Math
const sides=[-1,1],ink='#29304a',cream='#fff4d6',gold='#ffbb3f',red='#e74d37',jade='#18857e'
const scale=.7,lane=2.4
const center=s=>6.8*sin(s/26)-3.6*sin(s/15)
const slope=s=>6.8/26*cos(s/26)-3.6/15*cos(s/15)
const yaw=s=>-Math.atan(slope(s))
const tint=['#f24f3f','#217bc2','#f79823','#21a789']
function bicycle(root,color){
 const k=new Kit()
 const wheels=[-.68,.73].map(z=>{
  const joint=group(root,0,.409,z)
  for(let i=0;i<22;i++){
   const a=i*TAU/22,b=(i+1)*TAU/22
   for(const [r,w,c] of [[.366,.044,ink],[.316,.017,cream]]){
    k.beam(c,[0,r*cos(a),r*sin(a)],[0,r*cos(b),r*sin(b)],w)
   }
   if(!(i%2))k.beam('#8daab6',[0,0,0],[0,.32*cos(a),.32*sin(a)],.009)
   if(!(i%11))k.box(gold,0,.252*cos(a),.252*sin(a),.055,.088,.038,0,a)
  }
  k.cyl(ink,0,0,0,.065,.19,.065,10,0,PI/2)
  k.done(joint)
  return joint
 })
 // The frame, hub, pedals, saddle and handlebars are all in rider space.
 const axle=[0,.4,.081],seat=[0,.763,-.035],fork=[0,.84,.515]
 for(const side of sides){
  const rear=[side*.065,.409,-.68]
  k.beam(color,seat,rear,.031).beam(color,rear,axle,.032)
  k.beam(color,[side*.064,.409,.73],fork,.039)
  k.beam(ink,[side*.23,1.118,.43],[side*.438,1.118,.43],.034)
 }
 k.beam(color,seat,axle,.052).beam(color,axle,fork,.052).beam(color,seat,fork,.036)
 k.beam(ink,seat,[0,.839,-.042],.038).beam(ink,fork,[0,1.118,.43],.039)
 k.beam('#687986',[-.32,1.118,.43],[.32,1.118,.43],.028)
 k.ball(ink,0,.824,-.02,.2,.049,.208)
 k.cyl(ink,...axle,.116,.214,.116,14,0,PI/2)
 k.beam(ink,[.102,.47,-.68],[.102,.5,.081],.016)
 k.beam(ink,[.102,.35,-.68],[.102,.3,.081],.014)
 k.box(cream,0,.735,-.17,.124,.1,.064).box(red,0,.74,-.209,.112,.07,.021)
 k.done(root)
 return distance=>{
  for(const w of wheels)w.rotation.x=distance/.409
 }
}

// Clip only the crown on each race copy, leaving the cast member's face,
// hair below the rim and clothing intact. The regular models stay untouched.
function helmet(head,color){
 const geo=head.children.find(o=>o.isMesh).geometry,kept=[]
 const idx=geo.index.array,pos=geo.attributes.position
 for(let i=0;i<idx.length;i+=3){
  const a=idx[i],b=idx[i+1],c=idx[i+2]
  if(Math.max(pos.getY(a),pos.getY(b),pos.getY(c))<.16)kept.push(a,b,c)
 }
 geo.setIndex(kept)
 const k=new Kit()
 k.ball(ink,0,.192,-.05,.54,.24,.56,0,0,0,2)
 k.ball(color,0,.287,-.066,.557,.338,.574,0,0,0,2)
 for(let i=-2;i<=2;i++){
  const x=i*.135
  k.ball(i===0?cream:ink,x,.55-abs(x)*.26,-.099,.049,.096,.282,0,0,-x*.64,1)
 }
 k.soft(ink,0,.226,-.614,.298,.124,.063,.037)
 k.box('#ffb554',0,.233,-.657,.208,.046,.013)
 for(const side of sides){
  k.beam(ink,[side*.46,.146,-.252],[side*.416,-.192,.061],.021)
  k.beam(ink,[side*.445,.16,.33],[side*.416,-.192,.061],.021)
 }
 k.done(head)
}

function racer(scene,id,bike,index){
 const actor=makeActor(id),model=actor.root,node=group(scene)
 node.add(model)
 const shade=blob(scene,0,0,bike?1.5:1.6,bike?3.22:1.46,.55,.037)
 const hip=model.children[0],torso=hip.children[0],head=torso.children[0]
 const color=tint[index],k=new Kit()
 const spin=bike?bicycle(model,color):null
 hip.scale.setScalar(1)
 if(bike)helmet(head,index?color:'#ffa725')
 const bib=sign(index?[null,'19','40','65'][index]:'26',cream,ink,128,92,80)
 panel(torso,bib,0,.216,index?-.232:-.445,.316,.213,PI,0,false)
 const limbs=sides.map((side,i)=>{
  // Retain the resident's own sleeves. Replace the one-piece walking leg
  // with thigh, shin and shoe pivots for a bent stride or a turning crank.
  hip.children[1+i].visible=false
  const arm=torso.children[2+i],thigh=group(hip,side*.153),shin=group(thigh,0,-.3),foot=group(shin,0,-.3)
  k.ball(ink,0,-.134,0,.117,.222,.126);k.done(thigh)
  k.ball(index?ink:'#25566c',0,-.125,0,.092,.175,.106)
  k.cyl(cream,0,-.218,0,.097,.129)
  k.cyl(color,0,-.19,0,.099,.03)
  k.done(shin)
  k.ball(color,0,-.02,.04,.112,.099,.182)
  k.soft(cream,0,-.083,.044,.232,.066,.374,.03)
  k.done(foot)
  if(bike){
   const crank=group(model,side*.127,.4,.081)
   k.beam(ink,[0,0,0],[0,.15,0],.026)
   k.cyl(ink,side*.048,.15,0,.033,.15,.033,10,0,PI/2)
   k.done(crank)
   return {thigh,shin,foot,arm,crank,side}
  }
  return {thigh,shin,foot,arm,side}
 })
 function pose(t,s,offset,speed,lean,hit,finished){
  const power=clamp(speed/4)
  const phase=s/(bike?4.36:2.97)+index*.31
  const x=center(s)+offset,z=-s
  shade.position.set(x,.037,z)
  shade.rotation.y=yaw(s)
  node.position.set(x,0,z)
  node.rotation.y=PI+yaw(s)-lean*.36
  model.rotation.z=lean*.51+hit*.104*sin(t*29)
  actor.update(t)
  hip.position.y=bike?.906:.52+power*(.057-.049*cos(TAU*(phase-.1)*2))
  torso.rotation.set(bike?.304:.173*power, .077*sin(TAU*phase)*power, .037*cos(TAU*phase)*power)
  head.rotation.set(bike?-.18:-.08,.04*sin(t*1.63),.042*cos(TAU*phase))
  if(spin)spin(s)
  for(const {side,thigh,shin,foot,arm,crank} of limbs){
   const u=(phase+(side+1)/4)%1,a=u*TAU
   let y,z
   if(bike){
    crank.rotation.x=a
    y=.535+.15*cos(a);z=.038+.15*sin(a)
    arm.rotation.set(-.93,0,side*.15)
   }else{
    // Plant during the first fifth of a stride. The stance foot travels
    // backwards at road speed, then lifts behind as the other foot takes over.
    const lift=clamp((u-.2)/.8)
    y=.116+power*.289*sin(PI*lift)**2*(1.36-.93*lift)
    z=power*(u<.2?.297-u*2.97:-.297*cos(PI*lift)-.237*sin(TAU*lift))
    arm.rotation.set(power*.96*cos(a-.628)-.194,.03*side,side*.229)
   }
   if(finished&&!bike)arm.rotation.z=side*(2.43+.12*sin(t*8))
   const drop=hip.position.y-y
   const angle=atan2(z,drop),bend=Math.acos(clamp(Math.hypot(drop,z)/.6))
   thigh.rotation.x=-angle-bend
   shin.rotation.x=bend*2
   foot.rotation.x=angle-bend+(bike?.023*sin(a):power*.57*Math.max(0,-z/.414))
  }
 }
 return pose
}


// Painted distant skyline stays beyond the 3D waterfront and city blocks.
// The canvas is cropped horizontally on phones, keeping the towers upright.
function horizon(){
 const tex=paint(2400,800,(ctx,w,h)=>{
  const random=rand(1911)
  const rect=(x,y,a,b,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,a,b)}
  const sky=ctx.createLinearGradient(0,0,0,323)
  sky.addColorStop(0,'#52bbe7');sky.addColorStop(.57,'#ade4ef')
  sky.addColorStop(.86,'#ffedc6');sky.addColorStop(1,'#ffe1c6')
  rect(0,0,w,h,sky)
  function puff(x,y,r,ry,c){
   ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,y,r,ry,0,0,TAU);ctx.fill()
  }
  puff(1317,128,42,42,'#fff7c5')
  for(let i=0;i<26;i++){
   const x=random(0,w),y=random(15,174)
   for(let j=-2;j<=2;j++)puff(x+j*34,y+3*abs(j),43,random(12,26)-4*abs(j),'#fff7e5')
  }
  function wall(x,y,a,c){
   rect(x,y,a,345-y,c)
   rect(x,y,a*.29,345-y,'#fff4dc29')
   for(let j=x+3;j<x+a-1;j+=6)for(let k=y+5;k<300;k+=7)
    if(random()>.47)rect(j,k,3,4,'#fffaef4a')
  }
  for(let i=0;i<3;i++){
   const shade=['#c1ccce','#96b7c8','#789cb6'][i]
   for(let x=-15;x<w;){
    const a=random(18,56)
    const y=random(120+42*i,257+16*i)
    wall(x,y,a,shade)
    if(random()>.5)wall(x+5,y-7,a-10,shade)
    x+=a+random(-2,9)
   }
   if(i===0){
    for(const [x,y,c] of [[1031,52,'#7094b2'],[1469,79,'#648ba8']]){
     for(const [off,a] of [[-28,2],[-4,5],[10,11],[25,24],[38,38],[52,52],[117,72]]){
      wall(x-a*.5,y+off,a,c)
     }
     for(let n=-4;n<=4;n++)rect(x+n*5,y+54,2,138,'#fffcde69')
    }
   }
  }
  rect(0,292,w,h-292,'#87c7d4')
  for(let i=0;i<340;i++)rect(random(0,w),random(292,420),random(3,50),1.7,'#fff4b98a')
 })
 return tex
}

const muted='#6d7486',rust='#b04439',ocean='#659eaf',steel='#54738b'
function road(scene,bikes,end){
 const random=rand(77),k=new Kit()
 // Lay out the ribbons and railings in route coordinates. Shear their
 // vertices at each station to carry the same curves under all three lanes.
 const wallLo=(bikes?365:-28)*scale,wallHi=(bikes?459:86)*scale
 const span=wallHi-wallLo
 const blocks=new T.Group()
 scene.add(blocks)
 function curve(mesh){
  const {position:p,normal:n}=mesh.geometry.attributes
  for(let i=0;i<p.count;i++){
   const d=-p.getZ(i)
   p.setX(i,p.getX(i)+center(d))
   const a=n.getX(i),b=n.getY(i),c=n.getZ(i)+slope(d)*a
   const len=Math.hypot(a,b,c)
   n.setXYZ(i,a/len,b/len,c/len)
  }
 }
 for(let s=-16;s<=end+55;s+=2){
  k.box('#737487',0,-.159,-s,10,.31,2.002)
  for(const side of sides){
   k.box(cream,side*4.41,.001,-s,.105,.002,2.003)
   k.box('#444e65',side*4.69,.004,-s,.34,.012,2.002)
   k.box(s%4===0?'#ffeac2':red,side*4.93,0,-s,.27,.23,2.002)
   if(s%4===0)k.box('#fff0c4',side*lane/2,.006,-s,.084,.012,1.6)
  }
  for(let i=0;i<6;i++)
   k.box(i%3?'#686979':'#7d7e90',random(-4.2,4.2),.001,-s+random(-.8,.8),random(.04,.22),.007,random(.033,.084))
 }
 for(let s=4;s<end;s+=23*scale){
  for(let x of [-lane,0,lane])for(let j=0;j<2;j++)for(const side of sides){
   k.box(bikes?'#abdec7':'#e8c078',x+side*.20,.015,-s+j*.33,.493,.014,.107,-side*.54)
  }
 }
 for(const s of [0,end]){
  for(let i=-12;i<=12;i++)for(let row=0;row<3;row++)
   k.box((i+row)%2?cream:ink,i*.35,.02,-s+.35*row,.35,.016,.35)
 }
 curve(k.done(blocks,false))
 // River surface and the two banks, including the broken reflections.
 k.box(ocean,0,-3.1,-(wallHi+wallLo)*.5,274,.3,span+100)
 for(let j=0;j<290;j++){
  k.box(j%3?'#96c8d2':'#dae9cd',random(-60,60),-2.94,-wallLo-random(-33,span+25),random(.3,4),.014,.084)
 }
 k.done(blocks,false)
 // Distinctive twin steel portals with arched top chord and hanging wires.
 for(const s of [wallLo+span*.381,wallLo+span*.86]){
  const tower=group(scene,center(s),0,-s)
  tower.rotation.y=yaw(s)
  for(const side of sides){
   const x=side*5.67
   k.box(steel,x,6,0,1.15,18.6,1.48)
   k.box('#74a6b5',x,8,0,1.32,15.4,1.12)
   for(let j=-1;j<=1;j++)k.box('#a3c5c9',x+j*.41,8,.76,.124,15.5,.18)
   k.box('#447085',x,15.398,0,1.52,.617,1.69)
   k.box(cream,x,15.927,0,1.02,.465,1.36)
   k.ball(red,x,16.268,0,.144)
   for(let j=0;j<5;j++){
    const y=j*2.36
    k.box(steel,x,y,.84,1.38,.195,.049)
   }
  }
  for(const h of [11.24,14.787]){
   k.box('#6791ac',0,h,0,11.39,.65,1.21)
   k.box('#c2d0c6',0,h-.28,.648,11.39,.102,.11)
  }
  for(let i=-4;i<4;i++)k.beam(steel,[i*1.307,i%2?11.4:14.49,.406],[(i+1)*1.307,i%2?14.49:11.4,.406],.126)
  for(const side of sides)k.beam('#719bab',[5.12*side,8.8,.16],[2.98*side,11.29,.16],.33)
  k.done(tower)
 }
 for(const side of sides){
  const x=side*5.36
  for(const [u,v,sag,y,h] of [[0,.381,2,2.12,15.68],[.381,.86,10.2,15.68,15.68],[.86,1.18,1.5,15.68,2.1]]){
   const points=[]
   for(let i=0;i<=20;i++){
    const t=i/20,d=wallLo+(u+t*(v-u))*span
    const p=[x,y+t*(h-y)-sag*4*t*(1-t),-d]
    if(i%2===0)k.beam(steel,[x,1.14,-d],p,.046)
    if(i)k.beam('#567b92',points[i-1],p,.128,.128,10)
    points.push(p)
   }
  }
  for(let d=wallLo;d<wallHi;d+=2){
   k.box('#6595a9',side*5.21,.329,-d,.596,.76,2.01)
   k.box('#f9f0d9',side*5.21,.677,-d,.614,.119,2.01)
   k.box(steel,side*5.21,1.241,-d,.207,.146,2.01)
   k.box(steel,side*5.21,.965,-d,.166,.645,.143)
  }
  curve(k.done(blocks,false))
 }
 return [wallLo,wallHi]
}

function gate(scene,s,text,finish,color){
 const root=group(scene,center(s),0,-s)
 root.rotation.y=yaw(s)
 const k=new Kit()
 for(const side of sides){
  const x=side*4.79
  k.box(color,x,2.88,0,.38,5.76,.54)
  for(let i=0;i<6;i++)k.box(i%2?cream:gold,x,.36+.73*i,.29,.406,.137,.069)
  k.ball(gold,x,5.95,0,.287)
  if(finish)for(let j=0;j<7;j++){
   const u=x+cos(2.4*j)*.7,v=5.84+.44*j
   k.beam(cream,[x,4.25,.07],[u,v,0],.012)
   k.ball([red,cream,gold,jade][j%4],u,v,0,.4,.47,.39)
  }
 }
 k.box(color,0,5.02,0,9.98,1.42,.56)
 for(const side of sides){
  k.box(gold,0,5.02+side*.657,.29,9.68,.1,.065)
  for(let i=0;i<3;i++)for(let j=0;j<3;j++)k.box((i+j)%2?ink:cream,side*(3.92+i*.369),4.65+j*.369,.332,.369,.369,.044)
 }
 k.done(root)
 panel(root,sign(text,color,cream,984,174,119),0,5.02,.345,7.26,1.12,0,0,false)
 return root
}


function streets(scene,bikes,end,[wallLo,wallHi]){
 const random=rand(106),k=new Kit(),pods=[]
 const shopNames=['DELI','BOOKS','BAGELS','99¢','FLOWERS','COFFEE','PIZZA','BODEGA']
 const cafe=['#b44938','#167569','#63385f','#3269a1']
 const shops=shopNames.map((name,i)=>{
  const r=new T.Group(),h=8+(i*3%7),facade=['#ae6658','#ca8764','#d6a67d','#985751','#80a698','#ba6148','#eaab65','#814c4c'][i]
  const col=cafe[i%4]
  k.box(facade,0,h/2,-3,8.39,h,6).box('#584957',0,h,-3,8.54,.268,6.34)
  k.box('#e5b897',0,h-.255,0,8.46,.215,.54)
  for(let j=0;j<4;j++){
   const x=j*1.99-3.01
   for(let y=4.96;y<h-.94;y+=2.32){
    k.box('#74443e',x,y,0,1.295,1.85,.083)
    k.box(random()<.27?'#ffd074':'#3b5770',x,y,.063,1.043,1.56,.12)
    k.box('#f5c393',x,y-.847,.098,1.452,.18,.37)
    k.box('#c28e70',x,y+.26,.135,1.105,.104,.09)
   }
   k.box('#1e414a',x,1.418,0,1.79,2.824,.23)
   k.box('#446b78',x,1.541,.131,1.57,1.981,.062)
   k.box('#f5c382',x,1.415,.16,1.618,.11,.093)
  }
  k.box(col,0,3.392,.208,8.376,1.017,.462)
  for(let j=-9;j<=9;j++){
   const c=j%2?col:cream
   k.box(c,j*.43,2.66,.58,.43,.116,1.34,0,.33)
   k.box(c,j*.43,2.371,1.195,.43,.24,.075)
  }
  if(i%3===0){
   for(const side of sides)for(const z of [-4.5,-2.7])k.box(ink,side,h+.62,z,.123,1.42,.126)
   k.cyl('#95604a',0,h+2.52,-3.6,1.46,2.63)
   for(let j=0;j<3;j++)k.cyl(ink,0,h+1.52+j*.88,-3.6,1.483,.079)
   k.cyl('#435468',0,h+4.35,-3.6,.008,1.314,1.72,14)
  }
  if(i%2){
   for(let y=4;y<h-2;y+=2.32){
    k.box(ink,0,y,.55,4,.096,1.15)
    k.box(ink,0,y+.71,1.14,4,.07,.084)
    for(let j=-6;j<=6;j++)k.box(ink,.33*j,y+.35,1.13,.046,.749,.05)
    for(let j=0;j<10;j++)k.box(ink,1.55-j*.28,y+j*.231,.63,.35,.08,.78)
   }
  }
  k.done(r)
  panel(r,sign(name,col,cream,640,116,83),0,3.42,.478,5.2,.91,0,0,false)
  return r
 })
 const trees=[0,1,2,3].map(i=>{
  const r=new T.Group()
  const colors=bikes?['#80b545','#ff9fa4','#6dab58','#ffbab7']:['#ce4833','#eba82c','#acbf56','#e68225']
  k.cyl('#785245',0,1.17,0,.126,2.57,.223,7)
  for(let j=0;j<6;j++)k.ball(colors[i],sin(j*3)*.78,2.94+cos(j*3)*.69,cos(j*2.1)*.67,1.15,1.2,1.132,0,0,0,1)
  k.cyl('#4a8550',0,.062,0,.75,.114)
  k.done(r)
  return r
 })
 const fans=[0,1,2,3].map(i=>{
  const r=new T.Group()
  for(let j=-1;j<=1;j++){
   const x=.85*j,skin=['#f2b482','#bc6745','#ffcca0','#8f5039'][(i+j+1)%4]
   const hair=['#472839','#8b3922','#381f21','#633324'][i]
   const c=tint[(i+1+j)%4],h=.972+random(-.11,.17)
   k.ball(c,x,h-.47,0,.267,.428,.229)
   k.ball(skin,x,h,.04,.311,.289,.278)
   k.ball(hair,x,h+.155,-.02,.337,.223,.326)
   if((j+i)%2===0)k.cyl([gold,jade,cream,red][i],x,h+.283,0,.263,.154,.38,12)
   for(const side of sides){
    k.beam(ink,[x+side*.11,.116,0],[x+side*.097,h-.419,0],.092)
    k.ball(cream,x+side*.11,.09,.055,.113,.083,.184)
    k.ball(ink,x+side*.105,h+.016,.298,.034,.048,.025)
    const p=[x+side*.314,h+random(-.29,.17),.28]
    k.beam(c,[x+side*.15,h-.437,.014],p,.074)
    k.ball(skin,...p,.092)
   }
   if(j===0){
    k.beam(ink,[.236,h-.261,.24],[.37,h+.69,.34],.014)
    k.box(c,.596,h+.565,.34,.481,.284,.062)
   }
  }
  k.done(r)
  return r
 })
 for(let s=-8,i=0;s<end+48;s+=8,i++){
  if(s>wallLo-2&&s<wallHi+2)continue
  const park=bikes?s>wallHi||s>55&&s<81:s>=353*scale
  const pod=group(scene,center(s),0,-s);pod.rotation.y=yaw(s);pods.push(pod)
  for(const side of sides){
   const x=side*6.22
   k.box(park?'#8cbb5c':'#d1b29a',side*14,-.21,0,18.62,.431,9.04)
   k.box('#e1d5b8',side*6.32,.033,0,2.9,.064,8.43)
   if(!park){
    const block=shops[(i*3+(side<0?0:3))%8].clone()
    block.rotation.y=-side*PI/2
    block.position.x=side*9.08
    pod.add(block)
   }
   if(park||i%2===0){
    const tree=trees[(i+(side<0?0:1))%4].clone()
    tree.position.set(side*7.31,.043,-2.54);pod.add(tree)
    if(park){
     const second=trees[(i+(side<0?1:3))%4].clone()
     second.position.set(side*11.32,0,2.41);second.scale.setScalar(1.8);pod.add(second)
    }
   }
   const people=fans[(i+(side<0?0:1))%4].clone()
   people.position.set(x,.086,.22);people.rotation.y=-side*1.07;pod.add(people)
   k.box(cream,side*5.28,.647,0,.105,.7,7.66)
   for(let j=-3;j<=3;j++)k.box(j%2?red:jade,side*5.21,.644,j,.042,.518,.854,0,.178)
   for(const j of [-2.95,2.95])k.box(ink,side*5.25,.584,j,.122,1.113,.133)
   k.cyl('#344950',side*5.72,2.303,3,.075,4.589)
   k.cyl('#354441',side*5.72,4.637,3,.234,.27,.14)
   k.ball('#fff2bd',side*5.72,4.92,3,.286)
   k.box(i%3?jade:red,side*5.35,3.35,3,.673,1.624,.092)
   k.box(cream,side*5.35,3.98,3.05,.573,.08,.066)
  }
  k.done(pod)
 }
 return d=>{for(const pod of pods)pod.visible=-pod.position.z>d-14&&-pod.position.z<d+84}
}

function courseItems(scene){
 const cone=new T.Group(),drink=new T.Group(),k=new Kit()
 k.soft('#373748',0,.102,0,.976,.154,.963,.063)
 k.cyl('#ff6527',0,.706,0,.076,1.079,.406,14)
 for(const j of [0,1])k.cyl('#fff8df',0,.54+.346*j,0,.270-j*.105,.133,.313-j*.105,14)
 k.done(cone)
 k.ball('#176ebd',0,0,0,.475,.479,.195)
 k.cyl(cream,0,-.036,.177,.186,.426,.179,12)
 k.cyl('#5decff',0,.18,.18,.183,.122,.195)
 k.cyl(cream,0,.289,.18,.094,.108)
 k.cyl('#62ecff',0,.36,.18,.101,.072)
 k.box('#207dd5',0,-.054,.36,.218,.059,.033)
 k.box('#207dd5',0,-.054,.36,.063,.213,.033)
 k.draw(new T.TorusGeometry(.482,.042,6,24),'#71edff',0,0,0,1,1,1)
 k.done(drink)
 const cached=[]
 return (items,s,t)=>{
  for(let i=0;i<Math.max(cached.length,items.length);i++){
   const item=items[i],d=item?.d*scale
   let node=cached[i]
   if(!node&&item){
    const body=(item.kind==='water'?drink:cone).clone()
    scene.add(body)
    node=cached[i]={body,shadow:blob(scene,0,0,1.67,1.35,.475,.026)}
   }
   node.body.visible=node.shadow.visible=!!item&&!item.taken&&d>s-4&&d<s+70
   if(!node.body.visible)continue
   const x=center(d)+item.lane*lane,water=item.kind==='water'
   node.body.position.set(x,water?1.037+.116*sin(t*3.1+i):0,-d)
   node.body.rotation.y=yaw(d)+(water?.27*sin(t*2.31+i):.137)
   node.shadow.position.set(x,.026,-d)
  }
 }
}


export function festivalRace(canvas,{key,party=[]}){
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'})
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(49,1,.1,152)
 const sun=new T.DirectionalLight('#fff1d4',2.01),rim=new T.DirectionalLight('#ffdfae',1.02)
 sun.position.set(-7,14,7);rim.position.set(7,5,-10)
 scene.add(sun,rim,new T.HemisphereLight('#fff9ee','#fbc6a8',1.83))
 scene.fog=new T.Fog('#ffe6c8',9,88)
 const sky=horizon()
 scene.background=sky
 const bikes=key==='bikes',end=(bikes?500:420)*scale
 const banks=road(scene,bikes,end),reveal=streets(scene,bikes,end,banks)
 const route=bikes?[[22,'MANHATTAN'],[90,'THE BRONX'],[150,'QUEENS'],[279,'BROOKLYN'],[459,'STATEN ISLAND']]:
  [[25,'NYC • 26.2'],[86,'BROOKLYN'],[174,'QUEENS'],[222,'MANHATTAN'],[300,'THE BRONX'],[353,'CENTRAL PARK']]
 const gates=route.map(([d,title],i)=>gate(scene,d*scale,title,false,i%2?jade:'#185791'))
 gates.push(gate(scene,end,'FINISH',true,'#b5323c'))
 const actors=['player',...party.slice(0,3)].map((id,i)=>racer(scene,id,bikes,i))
 const updateItems=courseItems(scene)
 let width=0,height=0,camDist=0,camHeight=0,xLast=0,time=-1,lean=0
 function render(state){
  const {t,distance,speed,hit,finished,items,x}=state
  const s=distance*scale,w=canvas.clientWidth||innerWidth,h=canvas.clientHeight||innerHeight
  if(w!==width||h!==height){
   width=w;height=h
   renderer.setPixelRatio(Math.min(devicePixelRatio,1.7,Math.sqrt(1550000/(w*h))))
   renderer.setSize(w,h,false)
   const narrow=clamp((.98-w/h)/.59)
   camera.aspect=w/h;camera.fov=49+11*narrow
   camDist=7.04+2.016*narrow;camHeight=3.38+narrow*1.27
   for(const root of gates)root.scale.y=1+.302*narrow
   camera.updateProjectionMatrix()
   sky.repeat.x=Math.min(1,w/h/3)
  }
  const dt=time<0?0:clamp(t-time,0,.12)
  lean+=(clamp((x-xLast)*1.6/Math.max(.05,dt),-1,1)*.47-lean)*(1-Math.exp(-11*dt))
  xLast=x;time=t
  const bend=slope(s),shift=x*lane
  const sideways=clamp(camera.aspect-.45,0,1.03)
  const z=s-camDist
  const cameraX=center(s)-bend*camDist+shift*.77+(bikes?2.54:.71)*sideways+(1-sideways)*(bikes?.51:0)
  camera.position.set(cameraX,camHeight,z*-1)
  camera.lookAt(center(s+6)+shift*.244,1.204, -s-6)
  sky.offset.x=(1-sky.repeat.x)*(.5+.14*bend)
  reveal(s)
  updateItems(items,s,t)
  for(let i=0;i<actors.length;i++){
   const rel= i===0?0:[0,2.87,6.41,11.88][i]+sin(t*.47+i*3.47)*1.976
   const lead=clamp((end-s)/32)
   const d=i?s+rel*lead+(i===3?4.4*(1-lead):0):s
   const offset=i?(i%2?-1:1)*(3.68+.118*cos(t+i)):shift
   actors[i](t,d,offset,speed,i?0:lean,i?0:hit,finished)
  }
  renderer.render(scene,camera)
 }
 function dispose(){
  const textures=new Set([sky]),geometry=new Set()
  scene.traverse(o=>{
   if(o.material?.map&&!o.material.map.userData.keep)textures.add(o.material.map)
   if(o.geometry&&o.geometry.type!=='PlaneGeometry')geometry.add(o.geometry)
   if(o.isInstancedMesh)o.dispose()
  })
  textures.forEach(tex=>tex.dispose())
  geometry.forEach(g=>g.dispose())
  // A replay can bind another renderer to the same canvas. Restore the
  // context's unpack flags before Three creates its empty 3D textures.
  renderer.resetState()
  const gl=renderer.getContext()
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false)
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false)
  renderer.dispose()
 }
 return {render,dispose}
}

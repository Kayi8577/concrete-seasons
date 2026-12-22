import * as T from 'three'
import {group,Kit,blob,PI,TAU,interp,rand,panel,canvas,sign,disposeGroup} from './kit.js'
import {makeStudio} from './studio.js'
const wood='#ba7145',oak='#eab071',dark='#824a39',iron='#344e56',blue='#368780',white='#ffebbd'
const palette=['#ec6550','#ffb834','#f9e2a3','#299c90','#e56841']
function leaves(k,r,x,y,z,s,color){
 for(let i=0;i<7;i++){
  let a=TAU*i/7+r(-.25,.25)
  k.ball(color||['#507e3c','#90bb42','#51974c','#639e47'][i%4],x+Math.sin(a)*s*.48,y+s*r(.36,.67),z+Math.cos(a)*s*.48,s*.23,s*.13,s*.69,a,-r(.35,1.25),0,0)
 }
}
function daisies(k,r,x,y,z,s,flower){
 leaves(k,r,x,y,z,s*.83)
 for(let i=0;i<3;i++){
  let a=i*2.1,tx=x+Math.sin(a)*s*.43,tz=z+Math.cos(a)*s*.43,ty=y+s*r(.8,1.54)
  k.beam('#478047',[x,y,z],[tx,ty,tz],.026)
  for(let j=0;j<5;j++){
   const f=TAU*j/5
   k.ball(flower,tx+Math.sin(f)*s*.19,ty+Math.cos(f)*s*.11,tz-Math.cos(f)*s*.15,s*.158,s*.145,s*.16,0,0,0,0)
  }
  k.ball('#ffbc26',tx,ty+.035,tz+.04,.15*s)
 }
}
function pot(k,r,x,z,s,c=wood){
 k.cyl(c,x,s*.4,z,s*.54,s*.8,s*.35).cyl(c,x,s*.786,z,s*.59,s*.16).cyl('#6b4334',x,s*.87,z,s*.51,s*.03)
 daisies(k,r,x,s*.89,z,s*.62,palette[Math.floor(r(0,3))])
}
function tree(k,r,x,z,s,season){
 const col=[['#ff8b99','#ffb7ad','#ffe3cb','#fb9fa6'],['#589a47','#9acc4c','#b5d761','#79b947'],['#c54931','#fe8b26','#ffb32f','#e95322'],['#81a5b4','#dfedef','#fffff0','#afc6d1']][season]
 k.beam('#78493d',[x,0,z],[x+.15,s*1.91,z],s*.2,s*.14)
 for(let i=0;i<8;i++){
  const a=TAU*i/8,tx=x+Math.sin(a)*s*.86,tz=z+Math.cos(a)*s*.86,ty=s*r(1.81,2.53)
  k.beam('#865043',[x+.1,s*1.3,z],[tx,ty,tz],s*.113,s*.066)
  for(let n=0;n<12;n++){
   const tint=col[Math.floor(r(0,4))]
   k.ball(tint,tx+r(-.56,.56)*s,ty+r(-.31,.68)*s,tz+r(-.54,.54)*s,r(.09,.25)*s,r(.11,.24)*s,r(.11,.33)*s,r(0,6))
  }
  for(let j=0;j<5;j++){
   const h=j===4?.65:0
   k.ball(col[j===4?2:Math.floor(r(0,4))],tx+r(-.42,.42)*s-h*.7*Math.sin(a),ty+r(-.14,.42)*s+h*s,tz+r(-.41,.41)*s-h*.68*Math.cos(a),r(.42,.63)*s,r(.34,.57)*s,r(.38,.58)*s,r(0,3))
  }
 }
}
function tower(k){
 const x=7.26,z=-4.94
 for(let i of [-1,1])for(let j of [-1,1]){
  k.box(iron,x+i*.83,1,z+j*.83,.14,2,.14)
  k.beam(iron,[x+i*.83,.2,z+j*.83],[x-i*.83,1.78,z+j*.83],.05)
  k.beam(iron,[x+i*.83,.2,z+j*.83],[x+i*.83,1.78,z-j*.83],.05)
 }
 k.cyl('#694537',x,3.06,z,1.23,2.25,1.23,28)
 for(let i=0;i<28;i++){
  let a=TAU*i/28;k.box(['#b4724b','#ca8053','#b9774b','#d48952','#be7642'][i%5],x+Math.sin(a)*1.22,3.06,z+Math.cos(a)*1.22,.266,2.22,.12,a)
 }
 for(let y of [1.94,2.22,3.66,4.07])k.cyl(iron,x,y,z,1.31,.095,1.31,28)
 k.cyl('#355663',x,4.51,z,.08,.84,1.49,24)
 for(let a=0;a<TAU;a+=TAU/12)k.beam('#61848a',[x+1.47*Math.sin(a),4.105,z+1.47*Math.cos(a)],[x,4.97,z],.027)
 k.ball(iron,x,4.97,z,.135)
 for(let i of [-1,1])k.cyl(iron,x-.82+i*.18,2.09,z+1.16,.045,4.12)
 for(let i=.25;i<4.26;i+=.31)k.box(iron,x-.82,i,z+1.16,.44,.046,.065)
}
function picnic(k){
 const x=-5.38,z=1.38
 for(let j of [-1,1]){
  for(let i of [-1,1]){
   k.box(wood,x+.91*i,.43,z+.26*j,.12,.86,.13,0,j*.24)
   k.box(dark,x+.95*i,.23,z+.81*j,.14,.46,.18)
  }
  k.soft(oak,x,.49,z+.82*j,2.82,.13,.43)
 }
 for(let j=-1;j<=1;j++)k.soft(oak,x,.94,z+j*.32,2.94,.135,.305)
 for(let i=-3;i<=3;i++)k.box(i%2===0?'#ee6956':'#ffe1b1',x+i*.17,1.022,z,.17,.03,1.01)
 k.cyl('#2e9484',x-.06,1.19,z,.12,.32,.17)
 for(let i of [-1,1]){
  k.cyl(white,x+i*.83,1.126,z,.13,.21,.12)
  k.cyl('#834936',x+i*.83,1.236,z,.096,.01)
  k.ball('#fff1c8',x+i*1.05,1.12,z+.24,.16,.085,.135)
  k.cyl('#3b984d',x+i*.106,1.51,z,.017,.4,.017,6,0,-i*.51)
  k.ball('#ffc739',x+i*.206,1.7,z,.137)
 }
}
function fence(k,lights,r){
 const left=[-2.42,3.18,-5.89],right=[5.78,3.13,-5.89]
 for(let [x,y,z] of [left,right])k.cyl(iron,x,y/2,z,.067,y)
 function bunting(a,b,sag,n){
  k.wire('#4e4640',a,b,sag)
  for(let i=1;i<n;i++){
   let [x,y,z]=interp(a,b,i/n,sag)
   k.cyl(iron,x,y-.07,z,.037,.15)
   lights.ball('#fff0a0',x,y-.195,z,.08,.113,.08)
   ;[x,y,z]=interp(a,b,(i+.5)/n,sag)
   k.cyl(palette[i%5],x,y-.16,z,.185,.345,.005,3,0,0,.08)
  }
 }
 bunting(left,right,.65,12);bunting([-8.53,2.85,1.67],[-8.53,3.12,-2.4],.59,6)
 for(let i of [-1,1])k.cyl(iron,-8.53,1.53,i<0?-2.4:1.67,.049,3.06)
 for(let j=0;j<2;j++){
  let z=j?-6.39:6.39
  for(let x=-8.75;x<8.86;x+=1.75)k.box(iron,x,.68,z,.077,.96,.077)
  for(let y of [.58,1.16])k.box(iron,0,y,z,17.68,.075,.079)
  let y=j?1.14:1.1
  for(let i=0;i<9;i++){
   let x=-8.45+i*2,a=[x,y,z],b=[x+1.98,y,z]
   k.wire('#674235',a,b,.18,.012,6)
   for(let u=.1;u<.99;u+=.3){let [px,py,pz]=interp(a,b,u,.18);lights.ball('#fff1b1',px,py-.086,pz,.062,.084,.062)}
  }
 }
 for(let i of [-1,1]){
  for(let y of [.58,1.16])k.box(iron,i*8.74,y,0,.08,.08,12.8)
  for(let z=-6.4;z<=6.41;z+=1.6)k.box(iron,i*8.74,.67,z,.08,1,.08)
 }
}
function ground(g,k,r){
 k.box('#ad6051',0,-3.23,0,17.94,6.15,13.08)
 for(let [y,w,h,d,c] of [[-.74,18.16,.13,13.34,dark],[-.49,18.32,.31,13.52,'#e0a580'],[-.24,18.46,.22,13.65,'#f8c79e'],[-.129,17.8,.12,13.1,'#a08f80']])k.box(c,0,y,0,w,h,d)
 for(let x=-7.5;x<=7.5;x+=2.5){
  k.box('#543d3e',x,-2.61,6.566,1.49,2.34,.16).box('#40606a',x,-2.61,6.69,1.23,2.1,.13)
  k.box('#f5bf91',x,-1.41,6.65,1.72,.21,.35).box('#a77863',x,-2.5,6.79,1.24,.103,.07)
  k.box('#a77863',x,-2.61,6.8,.09,2.08,.07)
 }
 // Weathered concrete paving, flush cedar decking and a few fallen petals
 for(let i=-6;i<6;i++)for(let j=-5;j<5;j++){
  k.box(['#d9c3a8','#e6ceb2','#e4cbb2','#e5ccac','#d9c5b1'][Math.floor(r(0,5))],(i+.5)*1.49,-.044,(j+.5)*1.318,1.476,.085,1.304)
 }
 for(let i=0;i<21;i++){
  const x=-8.55+i*.292
  k.box(['#c78656','#ce905a','#e7ac78','#dba06e'][Math.floor(r(0,4))],x,.012,.65,.282,.025,6.62)
  for(let j=0;j<4;j++)k.box('#985e43',x,.027,j*2.12-2.53,.041,.005,.041)
 }
 for(let x of [-8.83,8.83])k.box('#fee1b5',x,.152,0,.35,.3,13.31)
 for(let z of [-6.5,6.5])k.box('#ffe1b6',0,.152,z,17.5,.3,.34)
 for(let i=0;i<185;i++){
  const x=r(-8.37,8.37),z=r(-5.91,5.9)
  k.ball(i%5===0?'#ffa8a8':i%3?'#cfb48f':'#fff0b6',x,.032,z,.033,.009,r(.036,.107),r(0,6),0,0,0)
 }
}
export function makeRoof(scene){
 const g=group(scene),r=rand(93),k=new Kit(),lights=new Kit(),studio=makeStudio()
 g.add(studio.root);studio.root.position.set(-5.6,0,-4)
 ground(g,k,r);tower(k);picnic(k);fence(k,lights,r)
 // Wooden storage bench under the lights
 for(let x of [-.57,1.78])k.box(dark,x,.28,-4.94,.15,.52,.69)
 for(let i=0;i<3;i++){
  k.soft(oak,.6,.52,-5.27+i*.28,2.97,.13,.265)
  k.soft(wood,.6,.77+i*.245,-5.41,2.97,.212,.12)
 }
 for(let x of [-.57,1.78])k.box(iron,x,.76,-5.48,.11,1.36,.11)
 for(let [x,z,s,c] of [[-1.52,-4.87,1,blue],[2.57,-5.11,.75,wood],[8.08,-2.79,.87,blue],[-7.75,-.63,.83,wood],[-3.05,-1.54,.65,blue],[7.94,4.21,.77,wood],[-6.93,4.93,.66,wood]])pot(k,r,x,z,s,c)
 // Blue rain barrel and two orchard boxes
 k.cyl('#287689',5.21,.64,-4.86,.6,1.26,.56,20)
 for(let y of [.16,1,1.28])k.cyl('#75bab2',5.21,y,-4.86,.61,.069,.61,20)
 k.cyl('#68bdd5',5.21,1.32,-4.86,.55,.02,.55,20)
 for(let i=0;i<2;i++){
  let x=3.73,z=-5.14
  for(let j of [-1,1])for(let l of [-1,1])k.box('#845331',x+.53*j,.3+i*.63,z+.36*l,.09,.6,.09)
  for(let j of [-1,1])for(let n=0;n<3;n++){
   k.box(oak,x,.1+n*.2+i*.63,z+.4*j,1.2,.163,.075)
   k.box(wood,x+.6*j,.1+n*.2+i*.63,z,.071,.16,.8)
  }
  for(let j=0;j<12;j++)k.ball(j%2?'#ee6842':'#ffac33',x+r(-.45,.45),.49+i*.63+r(0,.12),z+r(-.29,.29),.16)
 }
 // Low flower boxes on the parapet.
 for(let [x,z,w,d] of [[-7.46,2.86,1.88,2.7],[8.33,.67,.61,5.14],[-.66,-5.99,4.77,.64],[4.39,5.82,6.62,.69],[-5.3,5.82,5.5,.69]]){
  k.soft(wood,x,.269,z,w,.53,d).box('#674232',x,.54,z,w-.1,.04,d-.1)
  let n=Math.floor(Math.max(w,d)*2.6)
  for(let j=0;j<n;j++){
   let xx=x+(w>d?(j/n-.5)*w+.16:r(-.17,.17)),zz=z+(w<d?(j/n-.5)*d+.16:r(-.19,.19))
   daisies(k,r,xx,.57,zz,r(.27,.54),['#fff3ce','#f76160','#ffa51e','#f89ebe'][Math.floor(r(0,4))])
  }
 }
 // Calls reach neighbors on their own rounds, with a labeled receiver at each
 // of the old meeting points so delivery and gift controls stay in reach.
 for(const [x,z,name,color] of [[-3.27,-.11,'MINA','#b84137'],[-4.77,3.34,'JUN','#26724e'],[-.89,-3.25,'THEO','#265877']]){
  k.soft(wood,x,.455,z,.91,.89,.63,.074)
  k.soft(oak,x,.902,z,1.11,.116,.8,.046)
  k.soft(color,x,1.265,z,.982,.631,.563,.084)
  k.soft(iron,x-.171,1.258,z+.279,.488,.456,.05,.048)
  for(let i=-2;i<=2;i++)k.box(white,x-.172,1.257+i*.068,z+.31,.355,.017,.031)
  k.box('#fedd88',x+.242,1.387,z+.29,.292,.119,.021)
  for(let n of [-1,1])k.ball(white,x+.246+n*.087,1.193,z+.311,.073,.073,.069)
  k.beam(iron,[x+.289,1.536,z],[x+.534,2.118,z-.06],.022)
  k.ball('#ef6043',x+.534,2.118,z-.06,.055,.055,.055)
  panel(g,sign(name,color,white,240,94,65),x,.563,z+.325,.78,.319,0,0,false)
 }
 k.done(g)
 const bulbMat=new T.MeshLambertMaterial({vertexColors:true,emissive:0xffc35a})
 lights.done(g,false,false,bulbMat)
 for(let [x,z,w,d] of [[-5.6,-3.46,8,6],[7.26,-4.87,3.65,3.65],[-5.37,1.38,4,3.4],[-7.44,2.7,3.6,4.1],[4.29,-4.89,5,2.8],[.38,-5,4,1.9]])blob(g,x,z,w,d,.34,.038)
 const tankSign=panel(g,sign('88.6','#ffedbf','#a0422c',414,169,136),7.57,2.97,-3.64,1.51,.647,.21)
 let treeRoot,oldSeason
 function update(t,season,night,playing){
  studio.update(t,night,playing)
  bulbMat.emissiveIntensity=.56+night*1.7
  if(season!==oldSeason){
   oldSeason=season
   if(treeRoot)disposeGroup(treeRoot)
   treeRoot=group(g)
   const foliage=new Kit(),random=rand(104)
   tree(foliage,random,-7.53,3.03,1.21,season)
   if(season===3){
    const snow='#eef9ff'
    foliage.soft(snow,-5.6,3.075,-4,5.54,.153,3.7,.073,0,.081)
    for(let i=0;i<24;i++)foliage.ball(snow,-8.23+i*.226,2.94,-2.21,.208,random(.064,.14),.158)
    foliage.cyl(snow,7.26,4.55,-4.94,.08,.883,1.482,24)
    for(let j of [-1,1]){
     foliage.soft(snow,j*8.83,.34,0,.38,.13,13.33,.05)
     foliage.soft(snow,0,.34,j*6.5,17.6,.13,.35,.05)
    }
    foliage.soft(snow,.6,.618,-5.01,3,.123,.85,.059)
    for(let i=0;i<44;i++){
     let x=random(-8,8),z=random()>0.5?random(5.81,6.3):random(-6.27,-5.52)
     foliage.ball(snow,x,.07,z,random(.31,1.03),random(.09,.23),random(.19,.48))
    }
   }
   if(season===2)for(let i=0;i<87;i++){
    const x=random(-8.1,8.1),z=random(-4.9,5.24)
    foliage.ball(['#e98021','#dd4526','#ffb23b'][i%3],x,.043,z,.071,.019,.135,random(0,6),0,0,0)
   }
   foliage.done(treeRoot)
   for(let [x,z,s] of [[-10,-7,1.45],[10.51,-8.58,1.87],[10.99,6.87,1.84],[-9.38,8.02,1.58]]){
    let branch=group(treeRoot,0,-3.4,0);tree(foliage,random,x,z,s,season);foliage.done(branch)
   }
   foliage.done(treeRoot)
  }
 }
 return update
}

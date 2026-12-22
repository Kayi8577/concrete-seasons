import * as T from 'three'
import {makeActor} from './actors.js'
import {Kit,group,rand,sign,panel,canvas,PI,TAU,blob} from './kit.js'

const ink='#253d45',cream='#ffefc9',pine='#165849',brass='#e2ac50',fire='#e33828',paper='#fff7e3',blue='#277694',glass='#31596c'
const palette=[
 ['#fe8ea6','#ffb3b0','#ffcdba','#ffe4d3'],
 ['#388647','#69a547','#8cc949','#bed760'],
 ['#cc4431','#f18a27','#ffb133','#fc7142'],
 ['#7ba29e','#c3dbdf','#eff7ed','#f5fbff']
]
function parkTree(k,r,x,z,size,season){
 const y=size*1.79,p=palette[season]
 k.cyl('#684337',x,.85*size,z,.115*size,1.7*size,.21*size,8)
 for(let j=0;j<6;j++){
  const a=TAU*j/6,b=x+size*.72*Math.sin(a),c=z+size*.72*Math.cos(a),d=y+size*r(.04,.45)
  k.beam('#754736',[x,size*1.04,z],[b,d,c],size*.104,size*.055)
  for(let i=0;i<6;i++){
   const f=i===0?.67:r(.27,.51)
   k.ball(p[Math.floor(r(0,4))],b+size*r(-.31,.31),d+size*r(-.16,.43),c+size*r(-.33,.33),size*f,size*f*.8,size*f*.94,r(0,6),0,r(-.37,.37))
  }
 }
 k.ball(p[2],x,y+.68*size,z,size*.79,size*.78,size*.86)
}
function grass(k,x,z,w,d,season){
 k.soft(season===3?'#e9f5f6':'#89bb55',x,-.01,z,w,.14,d,.07)
}
function tag(g,text,x,y,z,w,h,bg=pine,fg=paper,rotation=0){
 return panel(g,sign(text,bg,fg,640,Math.max(64,Math.round(640*h/w)),Math.round(440*h/w)),x,y,z,w,h,rotation,0,false)
}
function bench(k,x,z,len=2.52){
 for(let j of [-1,1]){
  k.box(ink,x+len*.38*j,.51,z-.24,.085,1.02,.09)
  k.box(ink,x+len*.38*j,.25,z+.22,.09,.5,.09)
 }
 for(let i=0;i<3;i++){
  k.soft('#cd7841',x,.47,z-.22+.224*i,len,.094,.207,.035)
  k.soft(i===1?'#d18449':'#eaa35c',x,.63+i*.19,z-.32,len,.169,.089,.03)
 }
}
function lights(k,l,x,z,h=2.52){
 k.cyl(ink,x,.15,z,.116,.29,.178).cyl(ink,x,h/2,z,.053,h,.069)
 k.cyl(brass,x,h-.31,z,.104,.07).cyl(ink,x,h-.18,z,.189,.148,.066)
 l.ball('#fff6c0',x,h+.059,z,.235,.258,.235)
 k.cyl(ink,x,h+.296,z,.065,.117,.236).ball(brass,x,h+.42,z,.065)
}
function bush(k,r,x,z,w=1.5,d=.8,flower=true){
 for(let i=0;i<13;i++){
  const a=x+r(-.44,.44)*w,b=z+r(-.41,.41)*d
  k.ball(['#387849','#659839','#81b344','#519654'][i%4],a,.22,b,.325,r(.22,.46),.33,i)
  if(flower&&i%2)k.ball(['#fda530','#fff3d9','#ff7060'][i%3],a,.59,b,.111,.092,.124,0,0,0,0)
 }
}
function path(k,r,L,R,N,S,size=1.3,colors=['#ecd6b3','#e4c9a8','#e7d1b7','#e1c6a6']){
 for(let x=L;x<R-.001;x+=size)for(let z=N;z<S-.001;z+=size){
  const w=Math.min(size,R-x),d=Math.min(size,S-z)
  k.box(colors[Math.floor(r(0,colors.length))],x+w/2,-.066,z+d/2,w-.014,.13,d-.014)
 }
}
function world(seed){
 const root=group(),k=new Kit(),l=new Kit(),r=rand(seed),spots=[],blocks=[]
 const emit=new T.MeshLambertMaterial({vertexColors:true,emissive:0xffbf65,emissiveIntensity:.24})
 const block=(x,z,w,d)=>blocks.push({x,z,w,d})
 const spot=(id,x,z,h,w)=>spots.push({id,x,z,h,w})
 function done(spawn,locals,move){
  k.done(root);l.done(root,false,false,emit)
  return {root,spawn,spots,blocks,locals,update(t,n,flags){
   emit.emissiveIntensity=.22+1.16*n;move?.(t,n,flags)
  }}
 }
 return {root,k,l,r,block,spot,done}
}
function redCar(g){
 const tram=group(g),k=new Kit()
 k.soft(fire,0,0,0,3.12,1.75,1.67,.18)
 k.soft('#1d3945',0,.176,0,3.09,1.1,1.696,.11)
 for(const j of [-1,1]){
  for(let i=-2;i<=2;i++){
   k.soft('#376478',i*.587,.228,j*.849,.531,.837,.028,.014)
   k.box('#84aabc',i*.587,.537,j*.869,.495,.105,.018)
   k.box('#88b2bf',i*.587-.16,.312,j*.869,.058,.515,.02,.0,0,-.22)
  }
  k.box('#223f48',j*1.56,.14,0,.05,1.02,1.44)
  for(let f of [-1,1])k.box('#5592aa',j*1.595,.19,f*.33,.04,.78,.57)
  k.box(cream,0,-.36,j*.848,3.02,.071,.032)
  k.beam(ink,[j*.71,.949,0],[0,1.4,0],.056)
 }
 k.soft('#b9c3c0',0,.91,0,3.12,.115,1.7,.042).box(ink,0,1.463,0,1.3,.185,.315)
 for(let x of [-.48,-.27,.27,.48])k.cyl(ink,x,1.591,0,.093,.25,.093,10,PI/2)
 k.soft(ink,0,-.87,0,2.88,.114,1.5,.05);k.done(tram)
 tag(tram,'ROOSEVELT ISLAND',0,-.611,.852,2.66,.377,fire)
 return tram
}
function ferryAt(g){
 let boat=group(g),k=new Kit()
 k.soft('#132c4d',0,.21,0,2.38,.72,5.31,.31).soft(paper,0,.57,0,2.35,.48,5.18,.21)
 k.soft('#23a5cd',0,.7,0,2.37,.21,5.11,.098)
 k.soft('#f4f5e7',0,1,0,2.16,.69,4.44,.14)
 k.soft(glass,0,1.11,0,2.183,.428,4.461,.125)
 for(let i=0;i<8;i++)k.box(paper,0,1.105,-1.83+i*.526,2.195,.44,.055)
 k.soft(paper,0,1.425,0,2.49,.172,4.89,.086)
 k.soft(paper,0,1.77,1.07,1.81,.72,1.52,.098).soft(glass,0,1.85,1.07,1.849,.37,1.56,.106)
 k.box('#2e82a6',0,2.15,1.07,2.04,.11,1.83)
 for(let j of [-1,1])for(let i=0;i<4;i++){
  k.box('#388fba',j*.517,1.61,-1.8+i*.55,.672,.22,.368)
  k.box('#225477',j*.517,1.77,-1.96+i*.55,.672,.42,.085)
 }
 k.cyl(ink,0,2.52,1,.036,.84).box(paper,0,2.87,1,.76,.098,.117)
 k.done(boat)
 tag(boat,'NYC FERRY',0,.844,2.369,1.86,.37,'#166691')
 return boat
}
function tramStop(g,k,l,x,z){
 k.soft('#c7b09a',x,.143,z,5.3,.29,2.61,.1)
 for(let j of [-1,1]){
  for(let i of [-1,1]){
   const px=x+j*2.29,pz=z+i*1.02
   k.box('#324b52',px,1.93,pz,.183,3.69,.188)
   k.beam(ink,[px,2.86,pz],[px-j*.67,3.715,pz],.081)
   k.box(fire,px,.43,pz,.266,.84,.261)
  }
  k.box(ink,x,3.68,z+j*1.13,5.42,.182,.22)
  l.box('#fff4c1',x,3.564,z+j*.98,4.16,.06,.09)
 }
 k.box('#536970',x,3.812,z,5.54,.18,2.65)
 for(let i=0;i<=18;i++)k.box('#739096',x-2.658+i*.295,3.92,z,.073,.038,2.61)
 k.box(ink,x,3.425,z+1.314,5.38,.71,.127)
 tag(g,'TRAMWAY',x,3.433,z+1.39,4.9,.603,'#1c333c')
 const car=redCar(g);car.position.set(x,1.89,z)
 k.box('#43606a',x,3.482,z,5.5,.079,.109)
 for(let j=0;j<8;j++)k.cyl(ink,x-2.25+j*.35,.702,z+1.19,.028,.79)
 k.box('#dfc485',x-1.031,1.102,z+1.19,2.55,.057,.067)
 return car
}

export function island(season){
 const {root:g,k,l,r,spot,block,done}=world(142)
 const water=new Kit(),glint=new Kit()
 water.box('#43adc0',0,-.764,6.5,66,.16,31.5)
 for(let i=0;i<730;i++){
  let x=r(-21,21),z=r(-8.91,12)
  glint.box(['#93dbd8','#a8e6df','#60c6ce','#3297af'][i%4],x,-.675,z,r(.13,1.36),.013,r(.018,.085))
 }
 water.done(g,false,false)
 const glints=group(g);glint.done(glints,false,false)
 // Stone promenade with timber landing off the east edge
 k.box('#796557',-1.61,-.51,0,15.19,.924,13.8).box('#aaa79a',-1.61,-.165,0,15.28,.208,13.85)
 path(k,r,-9.24,5.96,-6.92,6.93,1.157)
 k.box('#f9e1be',-1.6,-.136,6.951,15.36,.234,.2)
 for(let i=-9.1;i<6;i+=.59)k.box(i%2>1?'#8b7063':'#a1836d',i,-.441,6.938,.57,.333,.108)
 for(let i=0;i<17;i++)k.box(i%2?'#c08450':'#d79660',7.03,.014,-3.97+i*.252,2.77,.115,.241)
 for(let z of [-4.15,.25])k.box(ink,7,.245,z,2.93,.46,.122)
 for(let z of [-4,-1.93,.12])k.cyl('#554a43',8.35,-.108,z,.15,1.5)
 for(let i=0;i<16;i++){
  let x=-8.97+i*.974
  k.cyl('#3a5e58',x,.394,6.72,.04,.788).ball(brass,x,.8,6.72,.063)
 }
 k.box('#426055',-1.65,.732,6.72,14.76,.046,.056)
 for(let z of [1.1,3.2,5.3,6.52])k.cyl(ink,5.72,.511,z,.077,1.021)
 k.box(ink,5.72,.919,3.74,.057,.057,5.86)
 block(7.34,3.28,3.8,6.67);block(7.36,-5.38,3.65,2.85)
 const boat=ferryAt(g);boat.position.set(9.61,-.552,-1.78);boat.rotation.y=-.066
 tag(g,'NYC FERRY',6.79,1.89,-3.98,2.18,.493,'#054673')
 k.box(ink,6.79,1.83,-4.05,2.26,.634,.096)
 k.cyl(ink,6,1,-4.023,.047,2).cyl(ink,7.55,1,-4.023,.047,2)
 spot('ferry',7.93,-2.18,2.32,4.23)
 const car=tramStop(g,k,l,-5.63,-3.99)
 block(-5.59,-4.84,5.94,5.01);spot('tram',-5.6,-3.05,3.69,5.23)
 for(let j of [-1,1]){
  const a=[-3.02,3.62,-4+j*.16],b=[9,4.34,-11+j*.16]
  k.wire('#334349',a,b,.38,.03)
  k.wire('#334349',b,[23,5.74,-22+j*.16],.36,.036)
  k.beam(ink,[9+j*1.15,-.78,-11],[9,4.55,-11],.13)
 }
 k.box(ink,9,4.48,-11,1.68,.16,.65)
 const second=redCar(g);second.scale.setScalar(.64);second.rotation.y=.53
 // A northern lighthouse and the granite steps of the south lawn, in miniature
 let lx=3.61,lz=-5.51
 grass(k,3.11,-5.46,4.78,2.66,season)
 for(let i=0;i<26;i++)k.ball(i%2?'#97978c':'#a8a19a',lx+r(-1.39,1.4),.19,lz+r(-1.09,.87),r(.26,.51),r(.18,.37),.39,i,0,0,0)
 for(let i=0;i<11;i++)k.cyl(['#b6a182','#cabc9d','#b9aa8b'][i%3],lx,.366+i*.241,lz,.828-.028*i,.247,.86-.028*i,8,0,0,i*.146)
 k.cyl('#464544',lx,3.03,lz,.829,.18,.714,8).cyl(ink,lx,3.18,lz,.474,.29,.52,8)
 l.cyl('#ffe99a',lx,3.59,lz,.443,.71,.443,8)
 for(let j=0;j<8;j++){
  let x=Math.cos(j*PI/4),z=Math.sin(j*PI/4)
  k.cyl(ink,lx+x*.46,3.61,lz+z*.46,.031,.753).cyl(ink,lx+x*.77,3.29,lz+z*.77,.024,.45)
 }
 k.cyl(ink,lx,4.157,lz,.016,.506,.67,8).cyl(ink,lx,4.501,lz,.019,.357)
 k.box('#705040',lx,.939,lz+.832,.467,1.24,.149)
 for(let j=0;j<2;j++)k.box('#443d35',lx,1.69+j*.61,lz+.682,.141,.327,.124)
 block(lx,-5.66,3.44,3.53);spot('lighthouse',lx,-4.95,4.23,1.8)
 for(let i=0;i<4;i++)k.box('#dddcca',-6.66,.07+i*.142,2.76-i*.211,3.44,.136,1.4)
 k.box('#d1cbba',-6.65,1.07,1.68,2.49,1.08,.35)
 for(let i of [-1,1])k.box('#f5eacb',-6.66+i*1.55,.95,1.68,.62,1.57,.55)
 tag(g,'FOUR FREEDOMS',-6.65,1.13,1.863,2.325,.347,'#d6cfbb','#534532')
 block(-6.63,2.19,4.16,3.13);spot('freedoms',-6.61,2.26,1.95,3.7)
 grass(k,-2.61,5.999,12.98,1.22,season)
 for(let [x,z,size] of [[-8.84,5.63,.981],[-8.45,-.27,.757],[5.041,5.453,1.05],[-1.18,-5.57,.91]]){
  parkTree(k,r,x,z,size,season);bush(k,r,x,z);block(x,z,1.88,1.39)
 }
 bench(k,3.77,1.44);block(3.77,1.44,3.11,1.23);spot('cherry',3.81,1.32,1.51,2.88)
 for(let x of [-4.62,1.51,3.34,-8.11])bush(k,r,x,6.2,1.91,.6)
 for(let x of [-3.9,2.6]){lights(k,l,x,5.24);block(x,5.24,.71,.71)}
 lights(k,l,5.46,-.14);block(5.46,-.14,.69,.67)
 // Red Bus stop, short route along Main Street
 k.box('#737d80',-1.2,.004,4.12,11.96,.015,1.74)
 for(let i=0;i<12;i++)k.box(cream,-6.914+i,.023,4.12,.45,.01,.064)
 const bus=group(g,-2.11,.023,4.27),b=new Kit()
 b.soft(fire,0,.83,0,3.39,1.29,1.31,.151).soft(cream,0,1.484,0,3.28,.104,1.21)
 b.soft(glass,0,1.039,0,3.418,.633,1.327,.086)
 for(let j of [-1,1]){
  for(let i=-2;i<=2;i++)b.box(fire,.563*i,1.047,j*.671,.073,.652,.04)
  b.box(cream,0,.624,j*.66,3.373,.131,.035)
  for(let i of [-1,1])b.cyl('#2b323b',i*1.08,.29,j*.626,.257,.19,.257,12,PI/2).cyl('#b2c5ca',i*1.08,.29,j*.727,.132,.043,.132,12,PI/2)
 }
 b.done(bus);tag(bus,'RED BUS',0,.401,.679,1.344,.312,fire)
 block(-2.11,4.45,3.96,1.969);spot('redbus',-2.11,4.45,1.82,3.4)
 const mapX=-1.6,mapZ=-2.91
 k.box(pine,mapX,1.37,mapZ,1.55,1.11,.157)
 for(let x of [-.51,.51])k.box('#855739',mapX+x,.61,mapZ,.083,1.21,.072)
 tag(g,'ROOSEVELT',mapX,1.603,mapZ+.091,1.47,.439)
 tag(g,'ISLAND',mapX,1.161,mapZ+.091,1.42,.41)
 block(mapX,mapZ,2.01,.74);spot('islandMap',mapX,mapZ,1.88,1.62)
 for(let i=0;i<109;i++)k.ball(season===2?'#ffc548':season===0?'#fe9290':'#fee8b5',r(-7,5.1),.035,r(-4,5.4),.047,.015,.097,i,0,0,0)
 return done({x:.02,z:.59},[{kind:'mina',x:-3.35,z:.136,yaw:.81},{kind:'theo',x:3.97,z:-1.776,yaw:-.55},{kind:'cat',x:1.29,z:2.15,yaw:.192}],(t,n,f)=>{
  bus.position.x=f.tour?-2.11+4.79*Math.sin(f.tour*PI/8.60):-2.11
  boat.position.y=-.57+Math.sin(t*1.37)*.052;boat.rotation.z=Math.sin(t*1.09)*.022
  glints.position.x=Math.sin(t*.4)*.37
  const a=(Math.sin(t*.184+.68)+1)*.5
  second.position.set(-3.02+12.02*a,2.61+.727*a-1.53*a*(1-a),-4-7*a)
  car.position.y=1.89+.017*Math.sin(3*t)
 })
}

function cab(g){
 const m=group(g),b=new Kit(),y='#ffb900'
 b.soft(y,0,.579,0,3.74,.724,1.58,.197).soft(y,-.17,1.01,0,2.34,.834,1.417,.254)
 b.soft('#224253',-.176,1.081,0,2.361,.547,1.46,.12)
 b.box(y,-.23,1.08,0,.104,.61,1.49)
 b.soft(cream,-.296,1.536,0,.864,.241,.344,.097)
 for(let a of [-1,1]){
  for(let j of [-1,1]){
   b.cyl('#262930',j*1.125,.353,a*.718,.351,.252,.351,16,PI/2)
   b.cyl('#a6c3c9',j*1.125,.353,a*.851,.191,.03,.191,14,PI/2)
   b.box(j===1?'#fff2b8':fire,j*1.876,.647,a*.487,.063,.21,.342)
  }
  b.cyl(ink,.19,.594,a*.802,.204,.032,.204,16,PI/2)
 }
 b.done(m);tag(m,'TAXI',-.296,1.534,.174,.75,.226,cream,ink)
 return m
}
function road(g,k,z){
 k.box('#485564',0,-.156,z,60,.27,4.63)
 for(let x=-27;x<28;x+=1.72){
  k.box('#efbf4e',x,.006,z,.98,.014,.061)
  for(let i of [-1,1])k.box(paper,x,-.009,z+2.013*i,1.725,.012,.083)
 }
 for(let x of [-7.7,6.85])for(let i=0;i<8;i++)k.box('#f2ead5',x,-.002,z-1.77+.49*i,2.63,.017,.22)
 const taxi=cab(g),other=cab(g);other.rotation.y=PI
 return t=>{taxi.position.set((t*2.46+21)%45-22,.025,z-.82);other.position.set(23-(t*3.9+2)%46,.02,z+.94)}
}
function towers(k,l,r,z){
 for(let x=-25;x<26;x+=3.25){
  let h=r(5,13),d=r(2.1,5.6)
  k.box(['#835552','#73838b','#b3836b','#627994'][Math.floor(r(0,4))],x,h/2,z,3.2,h,d)
  for(let j=0;j<4;j++)for(let i=0;i<h-.87;i+=1.3){
   ;(r()>.57?l:k).box('#425972',x-1.13+j*.75,i+.79,z+d/2,.499,.785,.081)
  }
  k.box(ink,x,h,z,3.27,.23,d+.094)
 }
}
function subway(g,k,l,x,z,txt='Subway'){
 k.box(ink,x,.068,z,3.11,.131,1.49)
 for(let i=0;i<8;i++)k.box('#343944',x-1.33+i*.38,.144,z,.308,.037,1.36)
 for(let j of [-1,1]){
  k.cyl(pine,x+j*1.528,1.079,z+.713,.062,2.159)
  l.ball('#6dda88',x+j*1.528,2.184,z+.713,.188)
  for(let i=0;i<14;i++)k.box(pine,x-1.422+i*.212,.553,z+j*.684,.044,1.086,.054)
  k.box(pine,x,1.076,z+j*.684,3.14,.077,.112)
 }
 k.box(ink,x,1.494,z+.712,3.074,.672,.145)
 tag(g,txt,x,1.501,z+.796,2.91,.629,'#151f29')
}
function vendor(g,k,l,x,z,title,c){
 k.soft('#8898a3',x,.752,z,2.352,1.143,1.452)
 k.box(c,x,.772,z+.731,2.316,.733,.056)
 for(let j of [-1,1]){
  k.cyl(ink,x+j*.817,.269,z+.633,.273,.29,.273,12,PI/2)
  k.box('#a0adb4',x+j*1.091,1.921,z-.26,.089,1.344,.093)
  for(let i=0;i<3;i++)k.cyl(i%2===0?'#f64521':'#f8c532',x+j*.84-i*.115,1.495,z+.554,.06,.29)
 }
 k.box(ink,x,2.329,z,2.49,.249,1.596)
 k.cyl(c,x,2.753,z,.144,.654,1.58,12)
 for(let i=0;i<6;i++){
  const a=i*TAU/6
  k.beam(cream,[x,3.105,z],[x+Math.sin(a)*1.57,2.44,z+Math.cos(a)*1.57],.035)
 }
 k.box('#bd793f',x,1.37,z+.254,1.87,.096,.71)
 for(let j=0;j<5;j++)k.ball('#f0ae5b',x+j*.316-.618,1.484,z+.248,.135,.13,.241)
 tag(g,title,x,.821,z+.797,2.15,.623,c)
 l.box('#ffdc8c',x,2.169,z,1.952,.071,.882)
}
export function manhattan(season){
 const {root:g,k,l,r,spot,block,done}=world(388)
 path(k,r,-20,20,-8.9,6.19,1.24,['#d9c6ab','#e2d2be','#dacbbc'])
 k.box('#c1b4a4',0,-.228,0,55,.317,16)
 const traffic=road(g,k,8.53)
 k.box('#cdb99f',0,-.152,14,68,.25,6.44)
 towers(k,l,r,-14)
 // Limestone and brick storefronts, black iron fire escapes.
 for(let [x,c,name,bg] of [[-11,'#985245','BAKERY','#994138'],[-6.47,'#ae573e','CORNER DELI',pine],[-1.94,'#d08d5f','WASH & FOLD','#257686'],[2.59,'#ad6148','EAST 60 BAGELS','#bc4024'],[7.12,'#be906e','DINER','#367b79'],[11.65,'#956452','BOOKS',ink]]){
  const z=-5.23
  k.box(c,x,4.82,z-1.97,4.512,9.64,3.884)
  for(let i=0;i<2;i++)for(let j=-1;j<=1;j++){
   const xx=x+j*1.342,h=4.809+i*2.459
   k.box('#f3ce95',xx,h,z,1.086,1.83,.153)
   ;(j===0?l:k).box('#355266',xx,h,z+.102,.911,1.62,.06)
   k.box('#84604d',xx,h,z+.171,.946,.082,.089).box(cream,xx,h-.887,z+.107,1.224,.153,.334)
  }
  if(x<0||x===7.12){
   for(let y of [3.93,6.46]){
    k.box(ink,x,y,z+.68,3.01,.109,.951)
    k.box(ink,x,y+.8,z+1.1,3.037,.066,.081)
    for(let j=0;j<18;j++)k.box(ink,x-1.489+j*.175,y+.399,z+1.1,.034,.817,.037)
    for(let j of [-1,1])k.beam(ink,[x-1.1,y,z+.52+j*.266],[x+1.087,y+2.554,z+.52+j*.266],.061)
    for(let j=0;j<11;j++)k.box(ink,x-1.067+.198*j,y+.252*j,z+.54,.209,.056,.51)
   }
  }
  k.box(bg,x,1.658,z+.083,4.44,3.31,.29)
  for(let j of [-1,0,1]){
   l.box('#6ca4a5',x+j*1.368,1.329,z+.286,1.232,1.862,.051)
   for(let i=0;i<2;i++)k.box('#fff2c4',x+j*1.368,1.064+i*.753,z+.317,1.24,.069,.081)
  }
  for(let j=0;j<14;j++)k.box(j%2?cream:bg,x-2.081+j*.321,2.611,z+.532,.321,.102,1.083,0,.396)
  tag(g,name,x,3.124,z+.306,4.33,.68,bg,paper)
 }
 block(0,-5.62,18,2.96)
 // Coin wash drums visible under the awning
 const drums=[]
 for(let j=0;j<3;j++){
  const x=-3.26+j*1.29
  k.soft('#b6c8c4',x,.83,-4.678,1.238,1.66,.617)
  k.cyl(ink,x,.808,-4.33,.504,.112,.504,18,PI/2)
  let spinner=group(g,x,.808,-4.242),d=new Kit()
  d.cyl('#8bbfcd',0,0,0,.401,.102,.401,18,PI/2)
  d.ball('#f6dbac',.138,-.085,.049,.151,.21,.049).ball('#df7166',-.105,.18,.05,.148,.082,.041)
  d.done(spinner);drums.push(spinner)
 }
 spot('laundry',-1.99,-4.24,2.66,3.95)
 for(let j=0;j<3;j++){
  const x=-7.94+j*.81;k.box('#996038',x,.42,-4.292,.762,.813,.804)
  for(let i=0;i<13;i++)k.ball(['#ff9f22','#98cc35','#f55624'][j],x+r(-.28,.28),r(.8,1.01),r(-4.61,-4.03),.132)
 }
 spot('deli',-6.47,-4.155,3.17,3.9);block(-6.99,-4.21,3.29,1.32)
 spot('bagel',2.241,-4.317,3.203,3.895)
 tramStop(g,k,l,7.188,-2.05);block(7.22,-2.315,5.92,3.842);spot('tramEast',6.88,-1.29,3.71,4.55)
 vendor(g,k,l,-5.9,.83,'HALAL','#ce3f20');block(-5.9,.83,3.07,2.209);spot('halal',-5.9,.91,3.1,2.9)
 subway(g,k,l,4.26,4.4,'Subway   N   R   W');block(4.26,4.4,3.77,2.106);spot('metroMH',4.26,4.68,2.519,3.54)
 for(let [x,z] of [[-8.63,2.03],[8.52,3.13],[-3.87,5.77]]){
  parkTree(k,r,x,z,1.07,season);bush(k,r,x,z);block(x,z,1.82,1.411)
 }
 const x=-1.67,z=2.678
 k.soft(ink,x,.46,z,1.056,.92,.691).cyl('#565553',x,.422,z+.363,.35,.041,.35,16,PI/2)
 k.cyl(ink,x+.905,.93,z,.033,1.881).cyl(ink,x+.905,.027,z,.206,.051)
 k.ball(ink,x+.897,1.862,z,.091,.107,.154)
 k.ball('#ca732f',x-.831,.672,z,.31,.423,.14).ball('#c87835',x-.753,1.022,z,.21,.247,.113)
 k.ball('#402929',x-.78,.92,z+.121,.125,.135,.013)
 k.beam('#743b23',[x-.73,1,z],[x-.507,1.996,z],.065)
 block(x,2.678,2.623,1.129);spot('busker',x,2.678,2.194,2.513)
 for(let j=0;j<4;j++){
  const u=1.064+j*.952
  for(let y of [.847,1.635]){
   k.draw(new T.TorusGeometry(.25,.106,6,16),'#fca846',u,y,-4.792,1,1,1)
   for(let a=.1;a<6;a+=.79)k.ball('#ffe7a9',u+Math.sin(a)*.257,y+Math.cos(a)*.257,-4.69,.029,.033,.018,0,0,a,0)
  }
 }
 tag(g,'OPEN',-5.134,1.701,-4.812,1.072,.527,fire,cream)
 lights(k,l,1.49,4.87);block(1.49,4.87,.69,.69)
 k.box('#246449',1.49,2.134,4.89,2.128,.43,.106)
 tag(g,'E 60 ST',1.49,2.143,4.959,2.045,.403)
 return done({x:.364,z:.66},[{kind:'cat',x:-4.19,z:-2.584,yaw:.56},{kind:'theo',x:-.771,z:2.211,yaw:0},{kind:'jun',x:2.93,z:-2.583,yaw:-.289}],(t,n,f)=>{
  traffic(t);drums.forEach((a,i)=>a.rotation.z=t*(i%2?3:-3)*(f.washing?3.4:.56))
 })
}
export function centralPark(season){
 const {root:g,k,l,r,spot,block,done}=world(281)
 k.box('#75bac4',0,-.47,-11,65,.492,14)
 grass(k,0,3.991,45,18.821,season)
 k.box('#debe90',0,.043,.312,21,.086,3.173)
 k.box('#e5ca98',.532,.049,.794,3.328,.086,12.37)
 // Short wooden landing at the water's edge.
 for(let i=0;i<7;i++)k.box(i%2?'#a5693e':'#b77b46',.48,.105,-5.32-i*.211,1.678,.109,.203)
 for(const x of [-.37,1.32])for(const z of [-5.53,-6.58])k.cyl('#704a2e',x,.023,z,.074,.71)
 const ripples=group(g),glints=new Kit(),wave=rand(403)
 for(let i=0;i<110;i++)glints.box(i%3?'#86c7cb':'#bde9e3',wave(-1,12),-.216,wave(-10.89,-5.45),wave(.11,.78),.008,.019)
 glints.done(ripples,false,false)
 k.cyl('#ead5b6',.58,.083,.221,3.368,.035,3.368,36)
 // Neoclassical museum portico
 let x=-5.326,z=-4.63
 k.box('#b89c76',x,1.809,z-1.391,6.294,3.761,3.04)
 for(let i=-2;i<=2;i++){
  k.box('#58453a',x+i*1.153,1.577,z+.219,.984,2.315,.251)
  k.cyl('#775849',x+i*1.153,2.707,z+.217,.496,.258,.496,18,PI/2)
 }
 for(let j=-3;j<=3;j++){
  k.cyl('#efd2a6',x+j*.945,1.965,z+.763,.148,2.851,.194,12)
  for(let y of [.659,3.264])k.box('#f1e0b9',x+j*.945,y,z+.763,.47,.224,.49)
 }
 for(let j=0;j<5;j++)k.box('#e7d1ae',x,.116+j*.128,z+1.576-.129*j,6.58-j*.113,.151,1.202)
 k.box('#ffe2b5',x,3.596,z+.398,6.723,.565,1.56)
 tag(g,'M U S E U M',x,3.606,z+1.194,4.6,.468,'#fce6c1','#573b2c')
 for(let j=0;j<8;j++)k.box('#ccad7c',x,3.907+j*.112,z+.219,6.777-j*.882,.124,1.7)
 block(x,z,7.203,5.142);spot('museum',x,-3.184,4.506,6.701)
 // Arched lake bridge, balusters and rowboat
 for(let x of [-1.12,9.567])k.ball('#7fa74e',x,-.236,-8.239,1.89,.611,2.292)
 for(let i=-14;i<=14;i++){
  const px=4.2+.372*i,y=.38+1.51*(1-Math.pow(i/14,2))
  k.box('#ebd7ad',px,y,-8.35,.405,.509,1.688)
  k.box(cream,px,y+.568,-7.59,.073,.74,.073).box(cream,px,y+.961,-7.58,.394,.089,.102)
 }
 const skiff=group(g,2.932,-.14,-6.54),boat=new Kit()
 boat.soft('#9a4c2e',0,.011,0,2.45,.49,1.08,.219).soft('#f1b96a',0,.243,0,2.11,.054,.86)
 const oars=[]
 for(let j of [-1,1]){
  boat.soft('#ffcb74',0,.29,j*.48,2.21,.108,.103)
  boat.soft('#c5803d',j*.67,.301,0,.17,.123,.81)
  const joint=group(skiff,.12,.524,j*.35),wood=new Kit()
  wood.beam('#6f4325',[0,.19,-.23*j],[0,-.434,j*.96],.043)
  wood.ball('#ad5b2d',0,-.408,j*.905,.109,.034,.254,j*.49,0,0)
  wood.done(joint);oars.push({joint,j})
 }
 boat.done(skiff)
 const rower=makeActor('player')
 rower.root.position.set(-.17,.21,0);rower.root.scale.setScalar(.696)
 rower.root.rotation.y=1.17;skiff.add(rower.root)
 block(0,-6.43,19,2.16)
 spot('boat',3.71,-5.84,1.56,4.05)
 for(let [x,z,s] of [[-9.129,-3.244,1.5],[-.738,-4.233,1.338],[8.93,-3.271,1.16],[8.242,2.359,1.154],[-7.95,3.82,1.44],[-5.387,5.316,1.11]]){
  parkTree(k,r,x,z,s,season===0?1:season);bush(k,r,x,z,1.863)
  block(x,z,1.702,1.156)
 }
 grass(k,0,-14.42,46,6.718,season)
 for(let i=0;i<20;i++)parkTree(k,r,-19+i*1.94,r(-13.8,-11.7),r(1.055,1.653),season)
 let fx=.593,fz=-.315
 k.cyl('#b68862',fx,.227,fz,1.622,.414,1.673,32).cyl('#5cbad4',fx,.442,fz,1.462,.048,1.462,32)
 k.cyl('#806949',fx,1.066,fz,.196,1.256,.321).cyl('#426458',fx,1.27,fz,.816,.353,.305)
 k.cyl('#68c9da',fx,1.46,fz,.709,.034)
 k.cyl('#477461',fx,1.821,fz,.126,.78,.209).ball('#508874',fx,2.386,fz,.272,.385,.221)
 for(let j of [-1,1])k.ball('#497366',fx+j*.381,2.485,fz,.171,.582,.101,0,0,-j*.654)
 let drops=group(g,fx,.097,fz),spray=new Kit()
 for(let i=0;i<12;i++){
  let a=i*PI/6,ox=Math.cos(a),oz=Math.sin(a)
  for(let j=0;j<6;j++)spray.ball('#c5f8ef',ox*(.765+j*.076),1.441-j*j*.04,oz*(.765+j*.076),.039,.082,.039,0,0,0,0)
 }
 spray.done(drops,false,false)
 block(fx,fz,3.473,3.473);spot('fountain',fx,fz,2.968,3.193)
 bench(k,-4.462,1.854);block(-4.462,1.854,3.017,1.218);spot('leaves',-4.462,1.854,1.577,2.671)
 const winter=season===3
 vendor(g,k,l,5.102,2.354,winter?'HOT COCOA':'PRETZELS',winter?fire:pine)
 block(5.102,2.354,2.97,2.217);spot('pretzel',5.102,2.354,2.918,2.543)
 for(let j of [-1,1]){lights(k,l,2.938*j,4.918);block(2.938*j,4.918,.787,.786)}
 for(let i=0;i<156;i++){
  const c=season===2?['#e45723','#fac22f','#ff841c'][i%3]:season===3?'#ffffff':'#dfec8a'
  k.ball(c,r(-9,9),.117,r(-5.9,6.739),.118,.026,.069,i,0,0,0)
 }
 return done({x:.51,z:3.083},[{kind:'jun',x:-2.811,z:.06,yaw:.29},{kind:'mina',x:4.88,z:-2.597,yaw:-.271}],(t,n,f)=>{
  drops.position.y=.054+.059*Math.sin(t*8)
  const rowing=!!f.row
  rower.root.visible=rowing
  if(rowing)rower.update(f.row,0,'row')
  skiff.position.x=3.78+(rowing?Math.sin(f.row*1.056)*1.18:Math.sin(t*.4)*.72)
  ripples.position.x=.26*Math.sin(t*.81)
  skiff.position.y=-.14+.027*Math.sin(t*2.58)
  skiff.rotation.z=.026*Math.cos(t*2.648)
  for(const {j,joint} of oars){
   joint.rotation.y=j*(rowing?.52*Math.cos(f.row*4.7):.46)
   joint.rotation.x=j*(rowing?.139*Math.sin(f.row*4.7):.07)
  }
 })
}

export function square(season){
 const {root:g,k,l,r,spot,block,done}=world(702)
 k.box('#454c63',0,-.121,0,58,.181,34)
 path(k,r,-12,12,-6.6,7.22,1.11,['#75859b','#8793a5','#818b9e'])
 const traffic=road(g,k,8.411)
 towers(k,l,r,-12.9)
 // Midtown Canyon with original backlit Broadway playbills.
 const shows=[['CITY','#1f416d','#ffc972','JAZZ'],['SUN','#ec442b','#fff28d','STAGE'],['THE','#182b45','#98f6ee','METRO'],['NYC','#601e70','#ffdc5c','B WAY'],['WE','#136759','#ffdaaa','DANCE'],['BLUE','#13588e','#c3fafa','MOON'],['LIVE','#c31358','#ffe695','FM 88.6']]
 for(let j=-3;j<=3;j++){
  const [title,bg,fg,sub]=shows[j+3],x=j*4.338,z=-6.592+Math.abs(j)*.797
  k.box('#2e3951',x,4.65,z-2,4.326,9.518,3.931)
  k.box('#18222d',x,3.981,z,4.31,7.847,.18)
  const tex=canvas(480,590,(c,w,h)=>{
   c.fillStyle=bg;c.fillRect(0,0,w,h);c.fillStyle=fg;c.textAlign='center'
   for(let i=0;i<10;i++){c.strokeStyle=fg;c.lineWidth=3;c.beginPath();c.arc(238,273,112+i*31,0,TAU);c.stroke()}
   c.fillStyle=bg;c.fillRect(0,141,w,261);c.fillStyle=fg
   c.font='900 160px Arial';c.fillText(title,240,276,457)
   c.font='900 98px Arial';c.fillText(sub,240,374,420)
   c.font='bold 29px Arial';c.fillText('★   BROADWAY   ★',240,551)
  })
  panel(g,tex,x,4.912,z+.106,4.19,5.077,0,0,false)
  for(let i=0;i<11;i++)l.ball('#ffea7c',x-1.981+i*.394,2.284,z+.167,.079)
  tag(g,j===0?'ONE TIMES SQUARE':j===-1?'NEWSROOM':j===1?'TICKETS':'42 ST',x,1.711,z+.147,4.139,.816,'#101c37','#ffddd0')
 }
 for(let i=0;i<11;i++)k.box(i%2?'#d91b36':'#f14b48',0,.121+i*.15,-2.52-i*.264,4.513,.207,.343)
 for(let j of [-1,1])k.beam('#e0d6cb',[j*2.28,.89,-2.282],[j*2.28,2.57,-5.438],.059)
 k.cyl(ink,0,3.064,-4.607,.081,6.143)
 const ball=group(g,0,5.718,-4.603),deco=new Kit()
 deco.ball('#ffcb68',0,0,0,.653,.652,.653,0,0,0,2)
 for(let i=0;i<88;i++){
  let y=1-i/44,d=Math.sqrt(1-y*y)
  deco.ball(['#ffffe7','#fd9cc7','#80fffd'][i%3],Math.cos(i*2.4)*.649*d,y*.649,Math.sin(i*2.4)*.649*d,.098,.089,.102,0,0,0,0)
 }
 deco.done(ball,false,false,new T.MeshBasicMaterial({vertexColors:true}))
 block(0,-5.351,18,1.957);block(0,-4.357,5.238,4.509);spot('countdown',0,-2.576,3.9,4.7)
 const x=-4.851,z=-2.359
 k.soft('#18636a',x,.798,z,2.863,1.567,1.338,.069)
 for(let j=0;j<6;j++){
  k.box('#ede2c9',x-1.136+j*.462,1.749,z,.349,.562,.113)
  k.box(j%2?'#d33740':'#249dac',x-1.136+j*.462,1.757,z+.064,.295,.223,.058)
 }
 k.soft('#23646a',x,2.24,z,3.021,.426,1.399)
 tag(g,'DAILY PRESS',x,2.249,z+.709,2.943,.442,'#184855',paper)
 for(let a of [-1,1])k.box(ink,x+a*1.337,1.97,z,.087,1.232,1.03)
 block(x,z,3.556,2.238);spot('press',x,z,2.574,2.866)
 vendor(g,k,l,5.048,-1.309,'HOLIDAY','#b83237')
 block(5.048,-1.309,3.095,2.142);spot('xmas',5.048,-1.309,3.02,2.866)
 for(let [tx,tz] of [[7.47,-2.997],[-7.219,1.993]]){
  k.cyl('#6f3c29',tx,.57,tz,.211,1.141)
  for(let i=0;i<4;i++){
   const rad=1.259-i*.212
   k.cyl(i%2?'#136c49':'#0c523a',tx,1.423+i*.524,tz,.033,1.496,rad)
   for(let j=0;j<15;j++){
    let a=j*TAU/15
    l.ball(j%2?'#ff4a42':'#ffe065',tx+Math.sin(a)*rad*.842,.954+i*.524,tz+Math.cos(a)*rad*.842,.091)
   }
  }
  l.ball('#fff8b6',tx,3.788,tz,.202)
  block(tx,tz,1.901,1.738)
 }
 subway(g,k,l,-4.64,4.07,'42 St   •   7');block(-4.64,4.07,3.93,2.018);spot('metroTS',-4.64,4.22,2.261,3.451)
 const tk=group(g,4.98,0,4.387),d=new Kit()
 d.soft('#bc1741',0,.832,0,2.61,1.665,1.544,.053)
 for(let i of [-1,1])d.cyl('#d2a773',i*1.201,1.987,0,.055,2.18)
 d.box('#c91c49',0,2.99,0,2.969,.391,1.656)
 for(let i=-4;i<=4;i++)d.ball('#ffd476',i*.316,2.966,.807,.049)
 for(let i=0;i<5;i++)d.box(i%2?'#ffcd6b':'#d4474a',0,.381+i*.204,.790,2.348,.055,.051)
 d.done(tk);tag(tk,'TICKETS',0,2.978,.84,2.747,.371,'#af1540',cream)
 block(4.98,4.387,3.21,2.19);spot('theater',4.98,4.387,3.111,2.78)
 for(let i=-6;i<=6;i++)k.cyl(ink,i*1.21,.37,6.339,.092,.74)
 return done({x:0,z:1.231},[{kind:'mina',x:1.798,z:.433,yaw:-.598},{kind:'theo',x:-2.76,z:-.17,yaw:.268}],(t,n,f)=>{
  traffic(t)
  ball.rotation.y=t*1.3
  ball.position.y=5.718-(f.drop||0)*3.133
 })
}

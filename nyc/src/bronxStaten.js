import * as T from 'three'
import {Kit,group,rand,canvas,sign,panel,blob,interp,PI,TAU} from './kit.js'

const {sin,cos}=Math
const navy='#233c4c',iron='#365157',cream='#ffedc8',chalk='#fff6de',red='#e94b3a',gold='#ffc242'
const leaf='#428352',pine='#196150',oak='#bd7540',tan='#f0ae64',bark='#804733'
const sides=[-1,1]
const green=['#a7ca66','#83bf65','#c1b65b','#d1e3e4']
const foliage=[
 ['#62a95a','#87be42','#c2db57','#a3c843'],
 ['#287b50','#459b50','#88c642','#61ae44'],
 ['#c44224','#ec6f1b','#ffc042','#f49923'],
 ['#648d97','#a2c1cc','#f2f9fc','#daedf3']
]
function district(season,seed) {
 const root=group(),k=new Kit(),lights=new Kit(),base=new Kit(),r=rand(seed)
 const blocks=[],spots=[],loops=[]
 const lightMat=new T.MeshLambertMaterial({vertexColors:true,emissive:0xffbf68})
 function block(x,z,w,d){blocks.push({x,z,w,d})}
 function spot(id,x,z,h,w){spots.push({id,x,z,h,w})}
 function finish(spawn,locals) {
  base.done(root,false,true);k.done(root);lights.done(root,false,true,lightMat)
  return {root,blocks,spots,spawn,locals,update(t=0,night=0,flags={}){
   lightMat.emissiveIntensity=.15+night*1.47
   for (const loop of loops) loop(t,night,flags)
  }}
 }
 function shrub(x,y,z,s,c) {
  for(let i=0;i<4;i++){
   const a=i*2.16,w=s*r(.36,.67)
   k.ball(c||foliage[season][i],x+sin(a)*s*.47,y+s*.36,z+cos(a)*s*.44,w,s*r(.42,.7),w,a,0,0,0)
  }
 }
 function tree(x,z,s=1,y=0,bloom=false) {
  const colors=bloom&&season===0?['#ed7c87','#ff9fa6','#ffe2c4','#ffbab0']:foliage[season]
  k.cyl(bark,x,y+1.1*s,z,.138*s,2.4*s,.237*s,9)
  for(let i=0;i<8;i++){
   const a=i*2.44,f=i<6?.93:.46,u=x+s*f*sin(a),v=z+s*f*cos(a)
   const h=y+s*(i<6?r(1.94,2.45):3.08)
   k.beam('#824835',[x,y+.98*s,z],[u,h,v],s*.11,s*.056)
   k.ball(colors[i<6?i%3:3],u,h,v,s*.984,s*.918,s*1.02,a)
   k.ball(colors[i<6?i%3+1:2],u-.29*s,h+s*.476,v+.07*s,s*.7,s*.71,s*.79,a)
  }
  blob(root,x,z,3.86*s,3.3*s,.25,.036+y)
 }
 function flowers(x,z,w,d,n,y=0) {
  for(let i=0;i<n;i++){
   const px=x+r(-.5,.5)*w,pz=z+r(-.5,.5)*d,h=r(.14,.45)
   k.beam(leaf,[px,y,pz],[px+.056,y+h,pz],.019)
   k.ball(leaf,px-.051,y+h*.51,pz,.058,.04,.127,1,-.53,0,0)
   k.ball([cream,red,gold,'#ff91bd'][i%4],px+.056,y+h,pz,.095,.083,.095,0,0,0,0)
   k.ball(gold,px+.056,y+h+.055,pz+.029,.048,.037,.046,0,0,0,0)
  }
 }
 function label(text,x,y,z,w,h,bg=navy,fg=cream,angle=0){
  return panel(root,sign(text,bg,fg,Math.round(w/h*128),128,91),x,y,z,w,h,angle)
 }
 function festoon(a,b,sag,n,flags=false){
  k.wire(navy,a,b,sag,.023)
  for(let i=1;i<n;i++){
   const [x,y,z]=interp(a,b,i/n,sag)
   k.cyl(navy,x,y-.052,z,.037,.104)
   lights.ball('#fff2a5',x,y-.166,z,.081,.105,.081)
   if(flags){
    const [u,h,v]=interp(a,b,(i-.5)/n,sag)
    k.cyl([red,'#138e94',cream,gold,'#e95b86'][i%5],u,h-.178,v,.191,.364,.006,3,.12*sin(i*2),.15*cos(i),.17*i)
   }
  }
 }
 return {root,k,lights,base,block,spot,loops,finish,shrub,tree,flowers,label,festoon,r,lightMat,season}
}

// South Bronx • chalk, cut grass, terracotta and a block-party sound system.
function diamondMap() {
 return canvas(1024,1024,(c,w,h)=>{
  const r=rand(131)
  c.translate(w/2,h/2)
  c.beginPath();c.arc(0,0,511,0,TAU);c.clip()
  c.fillStyle='#80b94e';c.fillRect(-512,-512,w,h)
  c.save();c.rotate(.73)
  for(let i=-8;i<9;i++){
   c.fillStyle=i%2?'#72b354':'#87bf55'
   c.fillRect(82*i,-780,83,1560)
  }
  c.restore()
  const disk=(x,y,d,col)=>{
   c.fillStyle=col;c.beginPath();c.arc(x,y,d,0,TAU);c.fill()
  }
  const path=(color,width,...pts)=>{
   c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y))
   c.strokeStyle=color;c.lineWidth=width;c.stroke()
  }
  const clay='#d89053'
  path(clay,102,[0,320],[-320,0],[0,-320],[320,0],[0,320])
  for(const [x,y] of [[0,320],[-320,0],[0,-320],[320,0],[0,0]])disk(x,y,86,clay)
  for(let i=0;i<8800;i++)disk(r(-512,512),r(-512,512),r(.63,2.6),i%2?'#562a231e':'#ffefbf35')
  path('#faf2d2',6,[-509,-189],[0,320],[509,-189])
  path('#ffffe2b8',3,[-318,0],[0,-318],[318,0])
  c.strokeStyle='#fff9e4';c.lineWidth=3
  for(const j of sides)c.strokeRect(30*j,267,34*j,85)
  c.beginPath();c.arc(0,0,63,0,TAU);c.stroke()
  c.beginPath();c.arc(0,0,493,0,TAU);c.lineWidth=10;c.strokeStyle='#ffecb9';c.stroke()
  c.fillStyle=chalk;c.fillRect(-25,-4,50,8)
 })
}
function paintedWall(mode) {
 const [bg,face,top,shadow,stroke]=[
  ['#1e596b','#ffbe32','#fff195','#db453c','#231e49'],
  ['#7a2470','#55e2d0','#ffeb85','#fc5c54','#2a2046'],
  ['#235844','#fd8ba0','#ffdb9b','#cf242c','#222141'],
  ['#163563','#bca3fc','#f5efdf','#1887b8','#221b47']
 ][mode]
 return canvas(1536,620,(c,w,h)=>{
  const r=rand(200+mode)
  c.fillStyle=bg;c.fillRect(0,0,w,h)
  const disk=(x,y,d,col)=>{c.beginPath();c.arc(x,y,d,0,TAU);c.fillStyle=col;c.fill()}
  const star=(x,y,d,col,n=4)=>{
   c.beginPath()
   for(let i=0;i<n*2;i++){
    const a=PI*i/n,m=i%2?d*.34:d
    c.lineTo(x+m*sin(a),y-m*cos(a))
   }
   c.closePath();c.fillStyle=col;c.fill()
  }
  for(let i=0;i<55;i++){
   const x=r(0,w),y=r(83,578)
   disk(x,y,r(29,89),shadow)
   disk(x-7,y-18,r(25,63),mode===1?'#ea7aae':'#48bcb6')
   for(let j=0;j<8;j++)disk(x+r(-120,121),y+r(-110,111),r(1,8),i%2?face:top)
  }
  for(let i=0;i<100;i++){
   const x=r(90,w-90),y=r(342,523),d=r(3,12)
   c.fillStyle=i%3?shadow:face;c.fillRect(x,y,d,r(24,96))
  }
  // A seven-layer outline gives each painted letter a scalloped 3D edge.
  c.lineJoin='round';c.textAlign='center';c.textBaseline='middle'
  c.font='1000 349px "Arial Black", Impact, sans-serif'
  const letters=[...'BRONX']
  const gradient=c.createLinearGradient(0,-180,0,115)
  gradient.addColorStop(0,top);gradient.addColorStop(.61,face);gradient.addColorStop(1,shadow)
  for(const [dy,line,col] of [[15,73,top],[41,69,stroke],[29,59,stroke],[25,35,shadow],[8,36,stroke],[0,18,stroke],[0,0,gradient]]){
   letters.forEach((l,i)=>{
    c.save();c.translate(273+i*243,308-20*sin(i*2.1)+dy)
    c.rotate([-.12,.04,-.11,.06,-.11][i])
    c.transform(1,0,-.1,1.19,0,0)
    if(line){c.lineWidth=line;c.strokeStyle=col;c.strokeText(l,0,0,262)}
    else {c.fillStyle=col;c.fillText(l,0,0,262)}
    c.restore()
   })
  }
  for(let i=0;i<15;i++)star(r(15,w-10),i%2?r(30,144):r(473,610),r(16,44),top,i%3?4:5)
  c.save();c.translate(253,100);c.rotate(-.15)
  c.fillStyle=face;c.beginPath();c.moveTo(-88,-53);c.lineTo(-42,-19);c.lineTo(0,-86);c.lineTo(41,-23);c.lineTo(87,-58);c.lineTo(72,16);c.lineTo(-72,16);c.closePath();c.strokeStyle=stroke;c.lineWidth=13;c.stroke();c.fill();c.restore()
  c.font='italic 900 50px "Arial Black", sans-serif';c.fillStyle=chalk
  c.fillText(['161  •  ALL CITY','MAKE SOME NOISE','GROW TOGETHER','NIGHT TRAIN'][mode],w/2,538)
  c.globalAlpha=.12;c.strokeStyle='#151832';c.lineWidth=3
  for(let j=0;j<17;j++)for(let i=-1;i<15;i++)c.strokeRect(115*i+57*(j%2),j*38,115,38)
 })
}

function bronx(season) {
 const a=district(season,815)
 const {root,k,base,lights,r,block,spot,loops,finish,tree,flowers,label,festoon}=a
 const px=-2.9,pz=.26
 base.box('#74787b',0,-.25,2,50,.36,34)
 for(let j=-6;j<=8;j++)for(let i=-13;i<=13;i++){
  const x=i*1.79,z=j*1.62
  if(z<-7.3||x<-9.1||x>9.1)continue
  base.box(['#d9bf9e','#e2c8a3','#d3b996','#dabe9a'][Math.floor(r(0,4))],x,-.065,z,1.777,.13,1.61)
 }
 for(let i of sides){
  base.box('#fff0cd',i*9.85,-.008,3,2e-1,.117,20.8)
  for(let j=-3;j<8;j++)base.box('#fad778',i*12,-.056,j*2.1,.14,.015,1.33)
 }
 for(let i=-14;i<14;i++)base.box('#fff0cd',i*.73,-.056,-8.41,.38,.018,1.96)
 const grass=panel(root,diamondMap(),px,.014,pz,10.24,10.24,0,-PI/2)
 grass.material.alphaTest=.5;grass.receiveShadow=true
 for(const [x,z] of [[-3.2,0],[0,-3.2],[3.2,0],[0,3.2]]){
  k.soft(chalk,px+x,.065,pz+z,.43,.1,.43,.039,PI/4)
 }
 // Ball, seams and maple bat on the edge of the batter's box.
 const hx=px,hz=pz+3.2
 k.cyl('#bc6931',hx-.51,.115,hz,.069,.72,.139,12,PI/2,.01,-.48)
 k.beam('#4c3844',[hx-.35,.119,hz-.306],[hx-.21,.117,hz-.595],.068,.048)
 k.ball(tan,hx-.21,.12,hz-.596,.075)
 k.ball(chalk,hx,.278,hz,.204,.204,.204,0,0,0,2)
 for(let i of sides)for(let j=0;j<8;j++){
  const a1=j*.34-1.08,a2=a1+.19
  k.beam(red,[hx+i*.082,.278+.189*sin(a1),hz+.189*cos(a1)],[hx+i*.112,.278+.176*sin(a2),hz+.176*cos(a2)],.014)
 }
 spot('baseball',hx,hz,.68,1.42)
 const fence=[[-5.6,4.07],[-4.52,5.55],[-1.31,5.55],[-.22,4.07]]
 fence.forEach(([x,z],i)=>{
  k.cyl(iron,x,.699,z,.067,1.398)
  if(!i)return
  const [x0,z0]=fence[i-1],len=Math.hypot(x-x0,z-z0)
  for(let y of [.18,1.336])k.beam(iron,[x0,y,z0],[x,y,z],.048)
  // Open chain link leaves a clear view of the plate.
  for(let j=-5;j<len/.334+5;j++)for(const d of sides){
   const start=j*.334
   const segment=y=>[x0+(x-x0)*(start+y*d)/len,.18+y,z0+(z-z0)*(start+y*d)/len]
   const low=Math.max(0,d>0?-start:start-len),high=Math.min(1.156,d>0?len-start:start)
   if(high>low)k.beam('#657b77',segment(low),segment(high),.009,.009,4)
  }
  block((x0+x)/2,(z0+z)/2,Math.abs(x-x0)+.54,Math.abs(z-z0)+.54)
 })
 k.box('#a64f3c',-4.01,1.68,-5.54,8.42,3.36,.44)
 k.box(cream,-4.01,3.37,-5.54,8.62,.16,.57)
 for(let i of [-8.14,.12])k.box('#d27b5f',i,1.67,-5.54,.34,3.43,.62)
 block(-4.01,-5.54,9.05,1.24)
 spot('mural',-4.01,-5.29,3.31,7.48)
 const artwork=panel(root,paintedWall(0),-4.01,1.68,-5.304,7.89,3.12)
 let lastWall=0
 loops.push((t,night,flags)=>{
  const mode=[1,2,3].includes(flags?.mural)?flags.mural:0
  if(mode!==lastWall){
   artwork.material.map.dispose();artwork.material.map=paintedWall(mode);lastWall=mode
  }
  artwork.material.emissiveMap=artwork.material.map
  artwork.material.emissive.set(0xffffff);artwork.material.emissiveIntensity=.055+night*.34
 })
 for(let i=0;i<6;i++){
  const x=-.33-i*.196,z=-5.08+r(-.2,.1)
  k.cyl(['#13bcb3',gold,red][i%3],x,.199,z,.087,.39)
  k.cyl(cream,x,.401,z,.063,.054)
 }
 // Hand-lettered field scoreboard.
 for(let j of [-8.13,-6.8])k.box('#30564c',j,1.37,-2.64,.136,2.74,.16)
 k.soft('#183b3e',-7.46,2.32,-2.64,2.62,1.58,.23,.082)
 label('161 ST PARK',-7.46,2.805,-2.51,2.39,.408,'#1e574c',gold)
 label('HOME   0  2  1',-7.46,2.334,-2.51,2.39,.394,'#163b3b',cream)
 label('AWAY   1  0  0',-7.46,1.916,-2.51,2.39,.394,'#163b3b',cream)
 block(-7.46,-2.64,3.13,.83)
 // Painted brick stoops and zig-zag fire escapes beyond the outfield.
 function walkup(x,z,w,height,index) {
  const brick=['#b05c43','#d77652','#91473d','#aa4c36'][index%4]
  k.box(brick,x,height/2,z-2,w,height,4)
  for(let i=0;i<92;i++)k.box(i%2?'#9f4a39':'#d47c5b',x+r(-w/2+.25,w/2-.25),r(.32,height),z+.003,.43,.136,.023)
  for(let i=0;i<3;i++)for(let y=1.16;y<height-.71;y+=2.47) {
   const xx=x+(i-1)*w*.286
   k.box('#733f39',xx,y,z+.057,1.2,1.76,.105)
   ;(r()>.48?lights:k).box('#315b67',xx,y,z+.118,.99,1.53,.027)
   k.box('#ffe0af',xx,y-.905,z+.138,1.34,.134,.34)
   k.box('#df9871',xx,y+.911,z+.138,1.32,.186,.245)
   k.box(iron,xx,y,z+.157,1.06,.059,.041).box(iron,xx,y,z+.157,.052,1.53,.041)
   if(i===1) {
    k.box(navy,xx,y-.72,z+.54,2.38,.114,.87)
    k.box(navy,xx,y+.03,z+.95,2.37,.074,.071)
    for(let q=-5;q<=5;q++)k.box(navy,xx+q*.22,y-.317,z+.95,.035,.8,.035)
    if(y>2.5)for(const zz of [.32,.74])k.beam(navy,[xx+1.13,y-.742,z+zz],[xx-1.14,y-3.22,z+zz],.052)
   }
  }
  k.box(cream,x,height,z-2,w+.23,.23,4.35)
  k.box('#70403b',x,height-.29,z+.012,w,.13,.25)
  for(let i=0;i<10;i++)k.box('#f5b388',x+(i-4.5)*w*.1,height-.465,z+.09,.166,.31,.18)
 }
 walkup(-12,-5.35,6.53,6.2,1);walkup(-6.44,-10.24,6.7,5.56,0);walkup(9.52,-9.47,6.49,6.64,2)
 walkup(15.72,-7.7,5.82,5.49,3)
 for(const [x,z,s] of [[-10.93,-1.91,1.16],[-10.2,1.67,.96],[-10.4,5.09,1.04],[-7.94,8.01,.79],
  [-3,11.77,.76],[9.81,-3.48,1.19],[11.32,.82,.93],[11.39,6.12,.84],[7.74,12.11,.8],[2.03,-7.08,1.19],[-1.32,-7.89,1.06]])tree(x,z,s,0,x>0)
 // Curbside flower beds and a yellow cab at the zebra crossing.
 const cab=group(root,4.05,0,-9.55),cabKit=new Kit()
 cabKit.soft('#f3a419',0,.482,0,3.91,.65,1.59,.22)
 cabKit.soft('#254657',0,1.017,0,2.25,.717,1.43,.217)
 cabKit.soft(gold,0,1.356,0,2.053,.153,1.4,.073)
 cabKit.box('#ed8b1b',0,1.01,.711,.102,.738,.076)
 for(const d of sides){
  cabKit.cyl(navy,1.233*d,.288,.729,.317,.173,.317,14,PI/2)
  cabKit.cyl('#dbd9cb',1.233*d,.288,.867,.136,.143,.136,12,PI/2)
  cabKit.box(cream,1.93,.581,d*.403,.083,.172,.258)
 }
 cabKit.done(cab)
 panel(cab,sign('TAXI',chalk,navy),0,1.509,.169,.745,.261)
 for(let x of [-7.5,-2.96,1.57,6.07]){
  k.soft('#c68157',x,.31,7.37,4.36,.61,1.21,.066)
  k.box('#709648',x,.62,7.37,4.08,.09,1)
  flowers(x,7.37,4.08,.86,34,.621)
 }
 // Street edge, benches, park hydrant.
 for(const z of [-.97,3.53]){
  for(let i of [-1,1])k.box(iron,-8.47,.27,z+i*.76,.49,.54,.11)
  for(let i=-1;i<=1;i++)k.box(oak,-8.49+.208*i,.57,z,.179,.1,1.98)
  for(let i=0;i<2;i++)k.box(tan,-8.77,.868+i*.22,z,.09,.185,1.98)
 }
 block(-8.47,-.97,1.16,2.528);block(-8.47,3.53,1.16,2.528)
 k.cyl(red,-7.27,.443,4.92,.192,.886,.23).ball(red,-7.27,.896,4.92,.223,.171,.223)
 k.cyl(navy,-7.27,.293,4.92,.249,.071).cyl(cream,-7.27,.617,5.12,.124,.113,.124,12,PI/2)
 block(-7.27,4.92,1.01,1.04)
 // Edible garden under a handmade trellis.
 for(let j=0;j<2;j++){
  const x=2.55+j*3.34,z=-4.3
  k.soft('#985132',x,.287,z,3.01,.57,2.04,.086)
  k.box('#724731',x,.584,z,2.69,.049,1.73)
  for(const d of sides) {
   k.box(tan,x,.596,z+d*.94,3.02,.17,.152)
   k.box(tan,x+1.45*d,.596,z,.14,.17,1.84)
  }
  for(let i=0;i<15;i++){
   const u=x+(i%5-2)*.517,v=z+(Math.floor(i/5)-1)*.54
   if(!j && i<5){
    const y=r(1.7,2.52)
    k.beam(leaf,[u,.57,v],[u,y,v],.049)
    for(let q=0;q<9;q++)k.ball(gold,u+.221*sin(q*TAU/9),y+.211*cos(q*TAU/9),v,.11,.115,.105,0,0,0,0)
    k.ball('#81462b',u,y,v+.04,.19,.182,.13)
   }else{
    for(let q=0;q<4;q++)k.ball(q%2?'#409b43':'#79bd38',u+.154*sin(q*1.56),.759,v+.17*cos(q*1.56),.109,.105,.286,1.56*q,-.49,0,0)
    k.ball(j&&i<10?'#ff9234':'#df3c2b',u,.901,v,j?.235:.161,.165,.17)
    k.cyl(pine,u,1.06,v,.039,.13)
   }
  }
  block(x,z,3.52,2.64)
 }
 label('GROW',1.644,.524,-3.153,1.059,.414,pine)
 spot('gardenBX',3.95,-4.27,1.52,6.47)
 // Two enormous moving woofers and a tape deck over a checkerboard.
 const dx=5.6,dz=-.26
 for(let i=-3;i<=3;i++)for(let j=-1;j<5;j++){
  base.box((j+i)%2===0?'#254e63':'#edbe81',dx+.8*i,.011,dz+.78*j,.796,.036,.776)
 }
 k.soft(navy,dx,1.15,dz,4.48,2.3,1.14,.167)
 k.soft('#de6948',dx,1.13,dz+.568,4.25,2.04,.137,.114)
 k.soft('#f7bd63',dx,1.13,dz+.645,4.046,1.84,.073,.091)
 k.box(navy,dx,2.97,dz,2.31,.13,.17)
 for(let d of sides){
  k.box(navy,dx+d*1.092,2.58,dz,.133,.764,.17)
  const x=dx+d*1.225
  k.cyl(navy,x,1.053,dz+.701,.733,.122,.733,30,PI/2)
  k.cyl(cream,x,1.053,dz+.776,.615,.045,.615,30,PI/2)
  k.cyl('#163447',x,1.053,dz+.823,.569,.086,.569,30,PI/2)
  const cone=group(root,x,1.053,dz+.88),m=new Kit()
  m.cyl('#424c62',0,0,0,.37,.134,.506,24,PI/2)
  m.ball('#1f2b3c',0,0,.107,.256,.256,.129)
  m.done(cone)
  loops.push(t=>cone.scale.setScalar(.93+.08*sin(t*12.52)))
  for(let j=-2;j<=2;j++)k.box(navy,x+j*.219,1.878,dz+.689,.164,.097,.071)
  k.cyl(red,x,2.34,dz,.23,.12)
 }
 k.box(iron,dx,1.354,dz+.721,.899,.77,.078)
 k.box('#89c9b5',dx,1.434,dz+.783,.784,.345,.057)
 for(let i=-1;i<=1;i+=2)k.cyl(navy,dx+i*.199,1.424,dz+.846,.094,.083,.094,12,PI/2)
 for(let i=0;i<5;i++)lights.box(i===0?red:cream,dx+(i-2)*.158,.731,dz+.753,.127,.202,.134)
 k.beam(iron,[dx+1.42,2.26,dz],[dx+2.38,3.5,dz],.028)
 label('FM 88.6',dx,1.891,dz+.723,.902,.236,navy)
 spot('dj',dx,dz,2.4,4.38);block(dx,dz,5.1,2.06)
 for(let x of [2.81,8.51]){
  k.cyl(iron,x,2.039,-1.36,.075,4.078)
  block(x,-1.36,.73,.73)
 }
 festoon([2.81,4.04,-1.36],[8.51,4.04,-1.36],.526,9,true)
 festoon([2.81,4.04,-1.36],[.08,3.4,-5.54],.46,8)
 // Recessed subway stairs and green entrance globes.
 const sx=5.91,sz=4.77
 k.box('#293948',sx,.027,sz,3.78,.095,1.68)
 for(let i=0;i<6;i++)k.box('#8e9396',sx-1.65+i*.336,.079,sz,.092,.052,1.451)
 for(let d of sides){
  k.box('#194f43',sx,.658,sz+d*.838,3.95,.982,.152)
  k.box('#448863',sx,1.191,sz+d*.838,4.03,.118,.183)
  for(let i=0;i<=8;i++)k.box('#123d3a',sx+(i-4)*.457,.635,sz+d*.942,.062,1.17,.074)
  const x=sx-1.85,z=sz+d*.839
  k.cyl('#214a3f',x,1.081,z,.093,2.162)
  lights.ball(chalk,x,2.17,z,.234)
  k.ball('#009766',x,2.27,z,.246,.169,.246)
 }
 label('161 St   •   Subway',sx,.714,sz+1.01,3.51,.673,'#182634',chalk)
 block(sx,sz,4.62,2.59);spot('metroBX',sx,sz,1.49,4.06)
 flowers(2.17,5.51,2.3,.52,19)
 return finish({x:.4,z:2.25},[{kind:'mina',x:2.45,z:2.27,yaw:-.68},{kind:'theo',x:-5.86,z:-3.88,yaw:.42}])
}

export function bronxStaten(id,season=0) {
 return id==='bronx'?bronx(season):staten(season)
}

// St. George • a double-ended ferry, the harbor and a woodland loop.
function harbor(a){
 const {root,base,k,r,loops}=a
 const water=new T.PlaneGeometry(60,31,98,54)
 water.rotateX(-PI/2)
 const p=water.attributes.position
 const color=new T.Color(),colors=[]
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),z=p.getZ(i)
  color.set('#228fa9').lerp(new T.Color('#75d4d1'),.41+.16*sin(z*2.7)+.106*cos(x*.87+z*.67)+r(-.08,.08))
  colors.push(color.r,color.g,color.b)
 }
 water.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 const surface=new T.Mesh(water,new T.MeshStandardMaterial({vertexColors:true,roughness:.51}))
 surface.rotation.y=.279;surface.position.set(0,-.745,3.98);surface.receiveShadow=true;root.add(surface)
 const waves=group(root),foam=new Kit()
 for(let i=0;i<385;i++){
  const x=r(-20,20),z=r(-10,13)-x*.286
  const size=r(.11,1.19)
  foam.box(i%3?'#9ae2df':'#d2fbec',x,-.674,z,size,.015,r(.024,.084),.279)
 }
 foam.done(waves,false,true)
 loops.push(t=>{
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),z=p.getZ(i)
   p.setY(i,.074*sin(z*4+t*2.2+x*.16)+.038*cos(z*2.57-x*2.1-t*1.2))
  }
  p.needsUpdate=true
  water.computeVertexNormals()
  waves.position.x=.21*sin(.88*t);waves.position.z=.111*cos(1.24*t)
 })
 // A pair of small sailboats out past the terminal.
 for(const [x,z,s] of [[-13.92,-7.115,1.12],[5.69,-10.69,.83],[9.04,-10.98,.64]]){
  const boat=group(root,x,-.699,z),m=new Kit()
  boat.scale.setScalar(s)
  m.soft(cream,0,.16,0,2.04,.316,.598,.127)
  m.box(navy,0,.22,.297,1.9,.078,.033)
  m.cyl(iron,0,1.43,0,.033,2.83)
  for(let j=0;j<20;j++){
   const n=1-j/20
   m.box(j<4?red:cream,.427*n+.036,.512+j*.108,0,.847*n,.111,.067)
   m.box('#ffcf64',-.343*n-.049,.531+j*.083,0,.656*n,.088,.06)
  }
  m.done(boat,false)
  loops.push(t=>{boat.rotation.z=.054*sin(x+t);boat.position.y=-.699+.047*cos(x+t*1.44)})
 }
 // A small flock banks round the outside of the pier.
 for(let j=0;j<3;j++){
  const g=group(root),body=new Kit(),wings=[]
  body.ball(chalk,0,0,0,.097,.103,.283)
  body.ball(chalk,0,.075,.19,.106)
  body.beam(gold,[0,.058,.235],[0,.064,.388],.047,.014)
  body.done(g,false)
  for(const d of sides){
   const wing=group(g,0,.015,0),m=new Kit()
   m.ball('#f7f3e7',d*.276,0,0,.316,.042,.131,-d*.135)
   m.ball(navy,d*.589,0,-.061,.211,.034,.087,d*.571)
   m.done(wing,false);wings.push(wing)
  }
  loops.push(t=>{
   const phi=t*.278+j*.526
   g.position.set(-11.521+cos(phi)*1.36+j*.517,1.84+.399*sin(phi*3.38+j),1.65+sin(phi)*6.64)
   g.rotation.y=Math.atan2(-1.36*sin(phi),6.64*cos(phi))
   g.rotation.z=.224*cos(phi+1.53)
   wings.forEach((wing,i)=>wing.rotation.z=sides[i]*(.148+.384*sin(t*4.75+j)*(.48+.45*cos(phi))))
  })
 }
 // Riprap along the shore.
 for(let i=0;i<48;i++){
  const x=r(2.15,17.4),z=r(-5.2,-4.26)
  k.ball(['#686d72','#877c75','#9d9689'][i%3],x,-.465,z,r(.35,.85),r(.39,.81),r(.33,.71),r(0,3),0,0,0)
 }
 base.box('#af986b',12.91,-.809,6.87,22.8,1.44,22.8)
 base.box(green[a.season],13.48,-.172,6.87,22.8,.334,22.66)
}

function ferry(a){
 const {root,loops,lightMat}=a
 const boat=group(root,-5.09,0,-6.84),k=new Kit(),lit=new Kit()
 const orange='#fc741d',tangerine='#ff9126',rust='#ae421c',black='#253b45',glass='#15465d'
 // A tapered hull with chamfered ends, rubber rub rails and two passenger decks.
 function hull(c,y,h,length,depth,bevel){
  const shape=new T.Shape()
  const l=length*.5,d=depth*.5,b=bevel
  shape.moveTo(-l+b,-d);shape.lineTo(l-b,-d);shape.lineTo(l,-d+b)
  shape.lineTo(l,d-b);shape.lineTo(l-b,d);shape.lineTo(-l+b,d);shape.lineTo(-l,d-b);shape.lineTo(-l,-d+b)
  shape.closePath()
  const g=new T.ExtrudeGeometry(shape,{depth:h,bevelEnabled:false})
  k.draw(g,c,0,y,0,1,1,1,-PI/2)
  g.dispose()
 }
 hull(black,-.953,.751,11.96,3.68,.56)
 hull(orange,-.411,.514,11.97,3.716,.544)
 hull(black,-.243,.179,12.01,3.83,.614)
 hull(tangerine,.072,.098,12.026,3.734,.61)
 for(let y of [.15,1.24]){
  hull(glass,y,1.04,9.23,3.22,.32)
  hull(orange,y,.34,9.34,3.28,.31)
  hull(orange,y+.881,.218,9.36,3.31,.29)
  hull(tangerine,y+1.018,.11,11.178,3.633,.508)
  for(let i=-7;i<=7;i++){
   const x=i*.596
   k.box(orange,x,y+.637,1.647,.087,.74,.079)
   if(i<7)lit.box(i%3===0?'#558594':'#357188',x+.295,y+.61,1.625,.473,.458,.041)
  }
  for(const d of sides){
   k.box(orange,d*4.825,y+.515,1.376,.121,1.08,.159)
   k.box(orange,d*5.217,y+.515,1.102,.121,1.08,.159)
   for(let j=0;j<10;j++)k.box(tangerine,d*5.49,y+.268,(j-4.5)*.244,.066,.526,.049)
   k.box(tangerine,d*5.49,y+.521,0,.106,.067,2.52)
   for(let j=0;j<4;j++)k.box(tangerine,d*4.623,y+.53,(j-1.5)*.696,.121,1.01,.12)
  }
 }
 // Raised lettering, doors, buoys, safety railings.
 k.soft(tangerine,0,1.212,1.828,8.68,.745,.142,.042)
 const identity=canvas(1520,136,c=>{
  c.font='1000 110px "Arial Black",sans-serif';c.textAlign='center';c.textBaseline='middle'
  c.fillStyle='#182e3d';c.fillText('STATEN ISLAND FERRY',760,76,1460)
 })
 panel(boat,identity,0,1.2,1.91,8.46,.741)
 for(const d of sides){
  for(const y of [.62,1.9]){
   k.box(tangerine,d*3.862,y,1.688,.563,.983,.088)
   k.box(black,d*3.862,y+.033,1.751,.316,.48,.054)
  }
  const tx=d*4.865
  const torus=new T.TorusGeometry(.277,.081,8,24)
  k.draw(torus,chalk,tx,1.227,1.801,1,1,1);torus.dispose()
  for(let i=0;i<4;i++)k.box(red,tx+.267*sin(i*PI/2),1.227+.267*cos(i*PI/2),1.801,.145,.202,.177,0,0,-i*PI/2)
 }
 for(let j=-16;j<=16;j++)k.cyl(orange,j*.304,2.687,1.743,.024,.503)
 k.box(orange,0,2.922,1.743,9.846,.063,.053)
 for(let j=-7;j<=7;j++){
  k.box(cream,j*.37,2.57,-.944,.329,.214,.61)
  k.box(cream,j*.37,2.57,.944,.329,.214,.61)
 }
 // Pilothouses, distinctive twin stacks, radar and mast.
 for(const d of sides){
  const x=d*3.96
  k.soft(orange,x,2.85,0,2.023,1.026,2.206,.122)
  k.soft(glass,x,3.289,0,2.112,.598,2.246,.094)
  for(let j=-2;j<=2;j++)k.box(tangerine,x+j*.476,3.292,1.127,.083,.632,.061)
  for(let j=-2;j<=2;j++)k.box(tangerine,x+d*1.05,3.292,j*.506,.068,.632,.075)
  k.soft(orange,x,3.603,0,2.399,.148,2.506,.075)
  k.box(tangerine,x,3.694,0,1.246,.093,1.44)
  k.beam(black,[x-d*.457,3.675,0],[x-d*.524,4.37,0],.042)
  lit.ball(d===1?'#bfffaa':'#ff695b',x+d*.769,3.741,1,.092)
  k.soft(orange,d*1.47,3.057,0,1.09,1.352,1.46,.104)
  k.soft(black,d*1.47,3.74,0,1.142,.512,1.506,.091)
  k.box(cream,d*1.47,3.438,0,1.111,.126,1.475)
  for(let j=-2;j<=2;j++)k.box(black,d*1.47,2.791+j*.083,.748,.794,.04,.018)
 }
 k.cyl(black,0,3.88,0,.042,2.904,.061)
 k.box(black,0,4.46,0,1.64,.075,.078)
 for(const d of sides)k.beam(black,[0,3.258,0],[d*.632,4.46,0],.036)
 lit.ball(cream,0,5.311,0,.09)
 const radar=group(boat,0,4.87,0),m=new Kit()
 m.box(cream,0,0,0,1.269,.112,.116);m.done(radar)
 const flag=canvas(260,146,c=>{
  c.fillStyle=cream;c.fillRect(0,0,260,146)
  for(let i=0;i<13;i+=2){c.fillStyle='#e24c3e';c.fillRect(0,i*146/13,260,146/13)}
  c.fillStyle='#295074';c.fillRect(0,0,108,79)
  c.fillStyle=chalk
  for(let i=0;i<24;i++)c.fillRect(10+i%6*16,9+Math.floor(i/6)*18,5,5)
 })
 panel(boat,flag,5.268,3.857,0,1.21,.684)
 k.cyl(navy,4.67,3.79,0,.032,1.06)
 boat.scale.y=.896
 k.done(boat);lit.done(boat,false,true,lightMat)
 loops.push(t=>{
  boat.position.y=.069*sin(t*1.49);boat.rotation.x=.012*cos(t*1.72)
  boat.rotation.z=.008*cos(t*1.37)
  radar.rotation.y=t*1.7
 })
}

function liberty(a) {
 const {root,lightMat,loops}=a
 const island=group(root,1.687,-.806,-9.68),k=new Kit(),lit=new Kit()
 island.scale.setScalar(.904)
 const sea='#47ae98',shade='#207b77',shine='#79c9ab'
 k.ball('#689262',0,.107,0,2.09,.324,1.441,0,0,0,1)
 for(let i=0;i<10;i++){
  const ang=i*TAU/10
  k.box('#b9a88a',sin(ang)*1.204,.355,cos(ang)*1.204,.886,.33,.35,ang)
 }
 for(let i=0;i<3;i++)k.box(['#87796b','#ccac87','#bbae95'][i],0,.518+i*.144,0,1.728-.16*i,.152,1.728-.16*i)
 k.cyl('#c99f7c',0,1.137,0,.788,.625,.926,4,0,0,PI/4)
 for(let i=-1;i<=1;i++)k.box('#84664f',i*.307,1.21,.62,.106,.243,.069)
 k.box('#b79978',0,1.52,0,1.46,.18,1.46)
 k.box('#f3dbac',0,1.636,0,1.591,.105,1.591)
 // Robes, wind-blown folds and a tablet held against the left arm.
 k.cyl(sea,0,2.467,0,.305,1.591,.58,14)
 k.ball(sea,0,3.047,0,.443,.528,.278)
 for(let i=0;i<15;i++){
  const angle=i*TAU/15
  k.beam(i%2?shade:shine,[.517*sin(angle),1.711,.523*cos(angle)],[.279*sin(angle+.28),3.167,.217*cos(angle+.28)],.071,.042)
 }
 for(let i=0;i<4;i++)k.beam(i%2?sea:shine,[-.332,2.465+i*.141,.234],[.286,3.014+i*.146,.208],.047,.058)
 k.beam(sea,[.319,3.236,0],[.561,2.708,.082],.186,.157)
 k.beam(shine,[.568,2.708,.091],[.581,3.143,.284],.127,.097)
 k.box(shade,.541,3.216,.222,.376,.746,.111,.089,-.19,-.326)
 k.ball(shine,.67,3.036,.277,.094,.127,.081)
 k.cyl(shade,0,3.53,0,.166,.396)
 k.ball(sea,0,3.827,-.084,.302,.405,.291)
 k.ball(shine,0,3.798,.138,.239,.298,.17)
 k.ball(sea,0,3.788,.297,.061,.1,.064)
 for(const d of sides)k.ball(shade,.096*d,3.846,.294,.036,.027,.027)
 k.cyl(shade,0,4.069,0,.344,.177,.302,16)
 k.cyl(shine,0,4.139,0,.32,.055,.34,16)
 for(let i=-3;i<=3;i++){
  const ang=i*.5
  k.beam(sea,[.239*sin(ang),4.033+.132*cos(ang),.023],[.686*sin(ang),4.058+.557*cos(ang),-.02],.078,.009)
  k.box(shade,sin(i*.39)*.33,4.093,cos(i*.39)*.33,.059,.086,.03,i*.39)
 }
 k.beam(sea,[-.31,3.276,0],[-.686,3.746,.08],.232,.153)
 k.beam(shine,[-.686,3.689,.08],[-.856,4.555,.11],.138,.09)
 k.ball(shine,-.857,4.51,.092,.123,.145,.123)
 k.cyl(shade,-.87,4.565,.12,.068,.611)
 k.cyl(sea,-.87,4.827,.12,.202,.19,.095)
 k.cyl(shade,-.87,4.94,.12,.224,.062)
 lit.ball(gold,-.87,5.099,.12,.143,.196,.131)
 lit.beam(gold,[-.886,5.113,.12],[-.76,5.392,.105],.126,.009)
 k.done(island,false);lit.done(island,false,false,lightMat)
 const sparkle=group(island,-.867,5.153,.12),f=new Kit()
 f.ball('#ffd260',0,0,0,.11,.253,.117);f.done(sparkle,false,false,lightMat)
 loops.push(t=>sparkle.scale.y=1+.22*sin(t*8))
}

function landing(a) {
 const {k,base,root,r,spot,block,label,lights,loops}=a
 const deckLeft=-8.93,deckRight=2.09
 base.box('#693b29',-3.42,-.343,1.059,11.02,.467,11.33)
 for(let i=0;i<29;i++){
  const z=-4.399+i*.382
  for(let j=0;j<3;j++){
   const x=deckLeft+(j+.5)*(deckRight-deckLeft)/3
   base.box(['#ba794c','#dea56b','#c59162','#c58255'][Math.floor(r(0,4))],x,-.076,z,3.655,.152,.361)
   for(let d of sides)base.cyl('#765146',x+d*1.698,.003,z,.036,.013,.036,7)
   for(let j=0;j<2;j++)base.box('#a66743',x+r(-1.07,1.07),.005,z+r(-.14,.14),r(.18,1.36),.007,.011)
  }
 }
 k.box('#6a412d',-3.42,-.269,6.689,11.05,.464,.181)
 function pierEdge(x,z,x2,z2,n) {
  for(let i=0;i<=n;i++){
   const u=x+(x2-x)*i/n,v=z+(z2-z)*i/n
   k.cyl('#71503d',u,-.054,v,.181,2.006,.214)
   k.cyl('#c2935e',u,.946,v,.197,.096,.197)
   k.cyl(iron,u,.778,v,.204,.116)
   for(let j=0;j<3;j++)k.cyl('#e8c589',u,.452+j*.066,v,.196,.057)
   if(i)k.wire('#dbac70',[u,.59,v],[u-(x2-x)/n,.59,v-(z2-z)/n],.204,.041)
  }
 }
 pierEdge(-8.716,-4.335,-8.716,-1.156,2)
 pierEdge(-8.716,4.881,-8.716,6.289,1)
 pierEdge(-6.62,6.321,1.76,6.321,4)
 k.wire('#ddaf73',[-8.716,.616,6.289],[-6.62,.616,6.321],.232,.052)
 pierEdge(-6.77,-4.305,-5.07,-4.305,1)
 pierEdge(-2.2,-4.305,1.386,-4.305,2)
 // The boarding ramp also marks the shoreward edge of the clickable ferry.
 for(let i=-1;i<=1;i++)k.box('#5d7681',-3.61+i*.752,.036,-4.488,.739,.136,1.22)
 for(let d of sides){
  k.cyl(gold,-3.61+d*1.148,.629,-3.972,.067,1.268)
  k.box(gold,-3.61+d*1.148,1.227,-4.48,.076,.086,1.08)
 }
 block(0,-5.354,21,2.96)
 spot('orangeBoat',-4.796,-4.941,3.522,10.74)
 // Ticket board and classic marine lantern.
 k.cyl(iron,.61,1.597,-3.26,.081,3.195)
 k.cyl(iron,.61,2.961,-3.26,.252,.209,.083)
 lights.cyl(cream,.61,3.331,-3.26,.206,.517)
 k.cyl(navy,.61,3.673,-3.26,.069,.211,.31)
 label('ST. GEORGE',.61,2.496,-3.165,2.251,.461,navy)
 label('FERRY  ←',.61,1.951,-3.165,2.013,.435,'#e95718',chalk)
 block(.61,-3.26,.881,.881)
 // Rod, line, a bobbing float, and a catch bucket.
 const x=-7.43,z=1.474
 k.soft('#168c96',x,.288,z,1.268,.572,.947,.114)
 k.soft(chalk,x,.583,z,1.336,.173,1,.081)
 k.box('#136874',x,.49,z+.531,.308,.239,.083)
 k.beam(navy,[x+.428,.145,z-.07],[x-2.63,2.93,z+.139],.049,.018)
 k.beam(oak,[x+.532,.074,z-.067],[x-.319,.873,z-.017],.079,.066)
 k.cyl(gold,x-.244,.827,z+.022,.153,.09,.153,15,PI/2)
 k.beam('#e7e9d7',[x-2.63,2.93,z+.139],[-10.679,-.596,2.575],.011)
 const float=group(root,-10.679,-.611,2.575),b=new Kit()
 b.ball(red,0,.049,0,.136,.168,.136)
 b.cyl(cream,0,0,0,.149,.064);b.done(float)
 loops.push(t=>float.position.y=-.612+.058*sin(3.3*t))
 k.cyl('#8cb8bd',x-.096,.317,z+1.037,.364,.613,.287,16)
 k.cyl(iron,x-.096,.638,z+1.037,.388,.065,.388,16)
 k.cyl('#50bad5',x-.096,.673,z+1.037,.343,.023,.343,16)
 k.ball('#e2e5cf',x-.096,.687,z+1.037,.274,.115,.115,-.61)
 block(-7.59,1.94,2.291,2.641);spot('fishing',x,1.52,1.481,2.11)
 // A ring buoy on the railing.
 const ring=new T.TorusGeometry(.468,.119,8,24)
 k.draw(ring,red,-8.523,1.04,-1.236,1,1,1,0,.58);ring.dispose()
 for(let i=0;i<4;i++)k.box(cream,-8.523+.39*sin(i*PI/2),1.04+.468*cos(i*PI/2),-1.236-.26*sin(i*PI/2),.247,.247,.251,.58)
 k.cyl(bark,-8.64,.825,-1.409,.077,1.65)
 // Coil of rope and shipping crates.
 for(let i=0;i<3;i++){
  const ring=new T.TorusGeometry(.475-i*.087,.042,6,26)
  k.draw(ring,'#ebbd78',.596,.057,5.446,1,.836,1,-PI/2);ring.dispose()
 }
 for(let j=0;j<2;j++){
  const x=-7.948+j*.932,z=5.38
  k.box(oak,x,.403,z,.89,.824,.964)
  for(let d of sides){
   k.box(tan,x,.41+d*.356,z+.494,.914,.097,.062)
   k.box('#d69549',x+.377*d,.398,z+.502,.102,.807,.056)
  }
  k.beam(tan,[x-.364,.086,z+.503],[x+.364,.747,z+.503],.056)
 }
 block(-7.55,5.38,2.572,1.565)
 // Boardwalk stencilling.
 const emblem=canvas(840,288,(c,w,h)=>{
  c.fillStyle='#fbebca';c.strokeStyle='#fbebca';c.lineWidth=9
  c.strokeRect(8,8,w-16,h-16);c.textAlign='center'
  c.font='900 144px "Arial Black",sans-serif';c.fillText('PIER  1',420,145)
  c.font='900 68px "Arial Black",sans-serif';c.fillText('S T .    G E O R G E',420,241)
 })
 const plate=panel(root,emblem,-3.78,.016,3.851,4.241,1.41,0,-PI/2)
 plate.material.opacity=.71
}

function greenbelt(a){
 const {k,base,lights,r,tree,shrub,flowers,root,loops,spot,block,label,season}=a
 // A park path curves past ferns and glacial rocks.
 for(let i=0;i<30;i++){
  const x=2.914+sin(i*.177)*.781+i*.33,z=.62+sin(i*.392)*.628-i*.108
  base.cyl('#e6b981',x,.011+i*.00025,z,1.407,.015,1.407,16)
  for(let j=0;j<6;j++){
   const px=x+r(-.89,.89),pz=z+r(-.926,.926)
   base.ball(j%2?'#f7cf8f':'#cc9f62',px,.034,pz,.119,.013,.068,r(0,PI),0,0,0)
  }
 }
 for (let [x,z,s] of [[3.873,-3.48,.79],[10.628,-3.23,1.19],[12.633,-2.64,1.38],[11.532,.936,1.08],[12.1,4.51,1.123],[12,7.71,1.177],[4.034,8.968,.701],[8.67,10.4,.96],[2.33,10.35,.846]])tree(x,z,s,0,x>8)
 block(3.873,-3.48,1.139,1.17)
 for(let i=0;i<38;i++){
  const x=r(2.5,13),z=i%2?r(5.47,8.719):r(-4.145,-2.484)
  shrub(x,0,z,r(.26,.753))
 }
 for(let [x,z] of [[4.031,2.857],[7.715,4.551],[8.125,2.518],[5.06,-2.019],[2.865,5.43]]){
  flowers(x,z,1.93,1.28,21,.032)
  for(let i=0;i<6;i++)k.ball(i%2?'#84ae42':'#34914e',x+r(-.52,.52),.19,z+r(-.55,.55),.071,.264,.084,r(0,PI),0,.5,0)
 }
 for(let i=0;i<12;i++){
  const x=2.57+r(-.289,.481),z=-2.327+i*.652
  if(z<-.67||z>1.83)k.ball('#ad9780',x,.061,z,.337,.221,.313,r(0,2),0,0,0)
 }
 for(let [x,z] of [[2.73,2.97],[3.27,3.124],[3.26,-1.214],[5.372,4.582]]){
  k.cyl(cream,x,.18,z,.071,.35,.101)
  k.ball(red,x,.359,z,.206,.169,.206)
  for(let i=0;i<4;i++)k.ball(cream,x+.141*cos(i*1.57),.463,z+.141*sin(i*1.57),.043)
 }
 // Greenbelt trailhead.
 const x=4.146,z=-.858
 for(let j of sides){
  k.box('#633b24',x+j*.691,1.091,z,.151,2.181,.169)
  k.box(bark,x,2.164,z+.214*j,2.376,.104,.58,0,j*.449)
 }
 k.box(bark,x,1.36,z,2,.998,.209)
 label('GREENBELT',x,1.599,z+.116,1.9,.405,pine,cream)
 label('TRAIL  →',x,1.125,z+.116,1.9,.396,pine,cream)
 block(x,z,2.543,1.119);spot('trail',x,z,2.431,2.11)
 // Red and white harbor beacon and lantern room.
 const lx=7.09,lz=-3.135
 for(let i=0;i<4;i++){
  k.cyl(i%2?red:chalk,lx,.511+i*1.01,lz,1.071-.118*(i+1),1.02,1.071-.118*i,16)
 }
 k.cyl(navy,lx,4.143,lz,1.009,.238,.866,16)
 k.cyl(navy,lx,4.417,lz,.506,.331,.573,12)
 lights.cyl('#fff2a8',lx,4.973,lz,.49,.867,.49,12)
 for(let i=0;i<12;i++){
  const a=TAU*i/12
  k.cyl(navy,lx+.504*sin(a),4.977,lz+.504*cos(a),.028,.911)
  k.cyl(iron,lx+.92*sin(a),4.548,lz+.92*cos(a),.029,.624)
  k.beam(iron,[lx+.92*sin(a),4.85,lz+.92*cos(a)],[lx+.92*sin(a+TAU/12),4.85,lz+.92*cos(a+TAU/12)],.04)
 }
 k.cyl(red,lx,5.709,lz,.067,.641,.809,16)
 k.cyl(iron,lx,6.115,lz,.046,.558)
 k.ball(gold,lx,6.376,lz,.109)
 k.soft(navy,lx,.686,lz+1.019,.692,1.348,.13,.052)
 k.ball(gold,lx+.184,.644,lz+1.094,.064)
 for(let i=0;i<3;i++){
  k.cyl(navy,lx,1.788+i*.849,lz+.857-i*.104,.211,.098,.211,16,PI/2)
  lights.cyl('#c1d8d2',lx,1.788+i*.849,lz+.917-i*.104,.154,.099,.154,16,PI/2)
 }
 block(lx,lz,2.731,2.867)
 // A cardinal at the seed feeder.
 const fx=6.117,fz=3.442
 k.cyl(bark,fx,1.074,fz,.091,2.15,.133)
 k.soft(oak,fx,1.678,fz,1.363,.164,.916,.052)
 k.box('#fcb75b',fx,2.114,fz-.152,.937,.804,.541)
 k.cyl('#53322a',fx,2.189,fz+.119,.171,.094,.171,16,PI/2)
 for(let d of sides)k.box('#0c685a',fx+d*.323,2.664,fz-.132,.811,.099,.942,0,0,-d*.473)
 const bird=group(root,fx+.238,1.948,fz+.35),b=new Kit()
 b.ball('#ef382a',0,0,0,.263,.219,.174)
 b.ball('#c62528',.028,.01,.091,.191,.147,.116,.01,.16,.263)
 b.beam('#bf282b',[.119,.012,0],[.541,-.148,-.103],.105,.049)
 b.ball(red,-.198,.212,0,.172,.172,.156)
 b.cyl(red,-.171,.374,0,.01,.201,.107,7,0,-.52)
 b.ball(navy,-.271,.18,.092,.092,.097,.066)
 b.ball(cream,-.276,.236,.131,.031)
 b.beam(gold,[-.307,.178,.046],[-.486,.172,.122],.081,.006)
 b.done(bird)
 loops.push(t=>{bird.position.y=1.948+.19*Math.max(0,sin(t*3.08))**12;bird.rotation.y=.21+.26*cos(t*2.03)})
 block(fx,fz,1.959,1.584);spot('bird',fx,fz,2.911,1.796)
 // A spotted fawn on the wooded edge, half-hidden by ferns.
 const deer=group(root,8.716,0,1.133),d=new Kit()
 deer.rotation.y=-.648
 d.ball('#b86b39',0,.684,0,.328,.396,.608)
 d.ball(cream,.01,.795,-.493,.085,.152,.154)
 for(let i of sides)for(let j of sides){
  d.cyl('#925129',i*.178,.317,j*.313,.079,.636,.048)
  for(let f=0;f<3;f++)d.ball(cream,i*.288,.834+f*.043,j*(.182-f*.089),.032)
 }
 d.beam(oak,[0,.792,.306],[0,1.184,.541],.197,.137)
 d.ball(oak,0,1.267,.537,.255,.254,.278)
 d.ball(cream,0,1.196,.739,.173,.119,.158)
 d.ball(navy,0,1.213,.87,.067,.046,.059)
 for(let i of sides){
  d.ball(oak,i*.221,1.53,.487,.091,.243,.104,0,0,-i*.718)
  d.ball(navy,i*.124,1.296,.755,.043,.062,.041)
 }
 d.done(deer)
 loops.push(t=>deer.rotation.y=-.649+.19*sin(t*.78))
}

function staten(season){
 const a=district(season,16)
 harbor(a);ferry(a);liberty(a);landing(a);greenbelt(a)
 return a.finish({x:-1.69,z:1.142},[{kind:'jun',x:2.71,z:1.609,yaw:-.62},{kind:'theo',x:-5.756,z:-1.946,yaw:.612}])
}

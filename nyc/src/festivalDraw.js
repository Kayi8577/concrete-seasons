import {aim,lights,cue,parkGate,blocked,stops,moment,beats} from './festivalGames.js'

const ink='#193c4a',cream='#fff4ce',gold='#ffbf3f',green='#226357',rose='#ee5951'
export const paint=['#ff7264','#ffcf5c','#3bb793','#458bcc','#7961bb']
const {sin,cos,PI}=Math
export function festivalDraw(canvas){
 canvas.width=1520;canvas.height=1000
 const c=canvas.getContext('2d')
 c.setTransform(2,0,0,2,0,0);c.lineJoin=c.lineCap='round'
 function rect(x,y,w,h,col,r=0){
  c.fillStyle=col;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()
 }
 function dot(x,y,r,col,ry=r){
  c.fillStyle=col;c.beginPath();c.ellipse(x,y,r,ry,0,0,PI*2);c.fill()
 }
 function path(col,w,points,closed=false){
  c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y))
  if(closed){c.closePath();c.fillStyle=col;c.fill()}
  else{c.strokeStyle=col;c.lineWidth=w;c.stroke()}
 }
 function label(x,y,str,size,col=cream){
  c.fillStyle=col;c.textAlign='center';c.textBaseline='middle';c.font='900 '+size+'px "Avenir Next","PingFang TC",sans-serif'
  c.fillText(str,x,y)
 }
 function sky(s,night=false){
  const a=c.createLinearGradient(0,0,0,430);a.addColorStop(0,night?'#202244':'#6bbada');a.addColorStop(1,night?'#a25779':'#fbe6be')
  rect(0,0,760,500,a)
  dot(615,85,45,'#ffdf93')
  for(let i=0;i<45;i++){
   const x=(i*149+s.t*4)%820-30,y=26+i*91%201
   if(night)dot(x,y,1.8+sin(i+s.t*2),'#fffbd7')
   else if(i%9===0){dot(x,y,58,'#fffce9ad',9);dot(x+14,y-9,33,'#fffce9ad',12)}
  }
  for(let i=0;i<24;i++){
   const x=i*34-28,y=180+(i*131%127)
   rect(x,y,35,350,i%2?'#405878':'#606783')
   if(i===6||i===18){rect(x+6,y-21,23,22,'#405878');rect(x+16,y-54,3,50,'#405878')}
   for(let j=0;j<18;j++)if((i*5+j)%4)rect(x+6+j%3*10,y+9+Math.floor(j/3)*17,5,8,night?'#ffdd8d':'#9caebb')
  }
 }
 function people(s,y){
  for(let j=0;j<32;j++){
   const x=j*25,b=y+4*sin(j*19+s.t*3)
   rect(x-11,b,22,29,paint[j%5],8);dot(x,b-9,12,['#784734','#ac6743','#f9ba83'][j%3])
   dot(x,b-16,13,ink,7)
   if(j%4===0){path(cream,3,[[x,b+6],[x-9,b-37]]);path(paint[(j+1)%5],0,[[x-9,b-37],[x+16,b-29],[x-5,b-22]],true)}
  }
 }
 function bat(s){
  sky(s);rect(0,235,760,270,'#499778')
  for(let i=-4;i<=4;i++)path('#65a56e',0,[[380+i*112,235],[437+i*112,235],[494+i*213,500],[380+i*213,500]],true)
  people(s,231);rect(0,250,760,22,ink)
  dot(372,400,261,'#d1814e',92)
  rect(256,38,248,94,ink,17);label(380,67,'THE  BRONX',22,gold)
  label(380,103,'安打  '+s.hits+'    ·    '+Math.min(s.idx+1,5)+' / 5',26)
  path(cream,0,[[448,386],[551,386],[551,423],[500,455],[448,423]],true)
  rect(420,279,163,111,'#ffcd4c80',17)
  path('#ffec9a',4,[[420,285],[420,393],[582,393],[582,285]])
  path('#fff5c2',3,[[502,279],[502,395]])
  const x=50+580*Math.max(0,aim(s))
  if(s.clock>=0){
   path('#fff6ce88',9,[[x-66,338],[x,338]])
   dot(x,338,20,ink);dot(x,338,17,'#fff8de')
   for(const a of [-1,1])path(rose,3,[[x+11*a,327],[x+6*a,338],[x+11*a,349]])
  }
  c.save();c.translate(609,426);c.rotate(s.clock<0?-.95:1.04)
  path(ink,32,[[0,0],[0,-142]]);path('#d99b55',23,[[0,0],[0,-142]]);path('#ffd580',30,[[0,-57],[0,-146]])
  c.restore()
 }
 function beat(s){
  const lion=s.key==='lunar'
  sky(s,lion);rect(0,288,760,240,lion?'#8a2a32':'#475972')
  people(s,264)
  if(lion){
   for(let i=0;i<10;i++){
    const x=36+76*i,y=28+sin(i*.55)*19
    rect(x-2,0,4,65,gold);dot(x,y+18,23,rose,28);rect(x-11,y+42,22,7,gold)
   }
   const x=380+sin(s.t*4)*14,y=157-(s.flash&&s.good?s.flash*50:0)
   for(const a of [-1,1]){
    dot(x+90*a,y-26,38,rose);dot(x+90*a,y-26,23,gold)
   }
   rect(x-97,y-70,194,139,rose,49)
   rect(x-80,y+46,160,40,cream,17);rect(x-72,y+55,144,15,ink,6)
   for(const a of [-1,1]){
    dot(x+46*a,y-16,46,gold);dot(x+46*a,y-16,39,cream);dot(x+44*a,y-14,25,ink);dot(x+37*a,y-20,9,'white')
   }
   dot(x,y+28,25,gold,16)
  }else{
   for(let j=0;j<6;j++)rect(0,33+j*17,760,18,[rose,'#ef812f',gold,'#4ba46e','#398ec8','#9758bd'][j])
   rect(232,59,296,75,'#242342',18);label(380,96,'NYC  PRIDE',40)
  }
  const px=[181,380,579],names=lion?['左','跳','右']:['左','中','右']
  for(let i=0;i<3;i++){
   rect(px[i]-57,283,114,207,'#182b4385',15)
   dot(px[i],416,46,cream);dot(px[i],416,39,ink)
   label(px[i],416,names[i],25)
  }
  for(let j=s.idx+1;j>=s.idx;j--){
   if(j>=beats(s.key))continue
   const offset=moment(s)-s.t+(j-s.idx)*(lion?1.17:.83)
   const n=cue(j),x=px[n],y=416-offset*(lion?98:136)
   if(y<180)continue
   dot(x,y,32,ink);dot(x,y,28,paint[n])
   label(x,y,names[n],24,ink)
  }
  label(691,321,s.hits+' ✓',25)
 }
 const node=i=>[167+i%5*106,51+Math.floor(i/5)*99]
 function streets(s){
  rect(0,0,760,500,'#69af96')
  for(let x=0;x<6;x++)for(let y=0;y<5;y++){
   const u=84+x*106,v=y*99
   rect(u,v-65,64,124,'#3e886c',14)
   rect(u+1,v-29,58,62,'#b5cf91',9)
   if((x+y)%2)rect(u+9,v-22,43,44,'#f2bb88',5)
   else dot(u+30,v,21,'#74ac5f')
  }
  for(let i=0;i<5;i++){
   rect(154+i*106,0,26,500,'#ffe6b8');rect(87,38+i*99,590,26,'#ffe6b8')
  }
  if(s.path.length>1)path('#217e81',13,s.path.map(node))
  for(let i=0;i<25;i++){
   const [x,y]=node(i)
   dot(x,y,15,cream)
   if(blocked.includes(i)){
    rect(x-31,y-14,62,28,'#b44b39',4)
    for(let r=-1;r<=1;r++)path('#ffd273',7,[[x+r*18-4,y+9],[x+r*18+4,y-9]])
   }
   if(stops.includes(i)){
    dot(x,y,28,s.found.includes(i)?green:gold)
    label(x,y,s.found.includes(i)?'✓':'★',30,s.found.includes(i)?cream:ink)
   }
   if(i===4){rect(x-32,y-21,64,42,ink,9);label(x,y,'終點',23)}
   if(i===s.pos){dot(x,y,24,ink);dot(x,y,18,rose);dot(x-3,y-5,7,cream)}
  }
  rect(14,20,97,53,ink,15);label(62,47,s.found.length+' / 3',25)
 }
 function art(s){
  rect(0,0,760,500,'#ffedc9')
  for(let y=0;y<10;y++)for(let x=0;x<9;x++)rect((x-.5*(y%2))*99,y*51,95,47,'#efc9a85c',5)
  for(let x=0;x<760;x+=50){
   const y=363+sin(x*.059)*66
   rect(x,y,47,500-y,'#c4cdb6')
   for(let j=0;j<4;j++)rect(x+8+j%2*20,y+10+Math.floor(j/2)*20,9,12,'#fae6be')
  }
  path('#9eacac',7,[[0,110],[760,29]])
  rect(417,70,6,38,'#9eacac')
  rect(369,106,100,68,rose,13);rect(376,114,86,34,ink,6);label(420,160,'RI',15)
  for(const {color,points} of s.strokes){
   if(points.length>1)path(paint[color],15,points)
   else if(points[0])dot(...points[0],7.5,paint[color])
  }
 }
 function pumpkin(s){
  sky(s,true)
  rect(0,120,760,380,'#164963')
  for(let i=0;i<50;i++)rect(i*131%740+sin(i+s.t)*6,120+(i*179+s.t*64)%380,37,4,i%4?'#3d6781':'#da9e76',3)
  for(const side of [-1,1])for(let j=0;j<8;j++)dot(side<0?5:755,j*74,40,j%2?'#b95034':'#dc8b34',52)
  for(let j=s.idx;j<10;j++){
   const y=378-(2.5+j*2-s.t)*121
   if(y<90)break
   const x=380+parkGate(j)*311
   path('#fadc84',4,[[x-99,y],[x+99,y]])
   for(const sign of [-1,1]){dot(x+sign*99,y,24,'#ffbe495e');dot(x+sign*99,y,14,gold);dot(x+sign*99,y,7,'white')}
  }
  const x=380+s.x*311,y=378
  dot(x,y+26,65,ink,25)
  for(const n of [-1,1,0])dot(x+n*24,y,31,n?'#ec731b':'#f18d2b',43)
  rect(x-5,y-52,12,16,green,4)
  for(const n of [-1,1])dot(x+n*20,y-6,7,ink,10)
  path(ink,6,[[x-24,y+11],[x-12,y+20],[x+12,y+20],[x+24,y+11]])
 }
 function parade(s){
  sky(s);people(s,439)
  rect(280,0,200,448,'#fef7a571')
  for(const x of [280,480])rect(x,0,4,448,gold)
  const x=380+310*s.x,y=193+sin(2*s.t)*14
  for(const a of [-1,1]){
   path(ink,4,[[x+a*58,y+42],[380+a*110,451]])
   dot(x+a*82,y-92,32,'#be6f31')
   dot(x+a*82,y-92,18,'#fbbb63')
  }
  dot(x,y+55,100,'#b25f36',94);dot(x,y,112,'#eaa04e',102)
  for(const a of [-1,1])dot(x+a*39,y-8,11,ink,14)
  dot(x,y+37,54,cream,41);dot(x,y+18,17,ink,12)
  path(ink,5,[[x-17,y+41],[x,y+52],[x+17,y+41]])
  rect(x-86,y+89,172,32,rose,13)
  rect(280,452,200,33,ink,15);label(380,469,'保持在黃線內',19)
 }
 function tree(s){
  sky(s,true);dot(380,498,555,'#f4eee0',124)
  rect(363,289,34,144,'#885039')
  for(let i=0;i<4;i++){
   const y=227-57*i,w=218-41*i
   path(i%2?'#146454':'#167961',0,[[380,y-72],[380-w,y+138],[380+w,y+138]],true)
   for(let j=0;j<7;j++)dot(380+(j-3)*w*.23,y+108-2*(j-3)**2,6,gold)
  }
  label(380,46,'★',54,gold)
  const notes=lights[s.round]
  const demo=s.show<notes.length*.82
  const active=demo?s.show>=0&&s.show%.82<.66?notes[Math.floor(s.show/.82)]:-1:notes[s.idx-1]
  for(let i=0;i<4;i++){
   const x=170+i*140
   if(i===active)dot(x,382,61,'#ffffa484')
   dot(x,382,46,i===active?'white':ink);dot(x,382,39,paint[[0,1,3,2][i]])
   label(x,382,String(i+1),38,i===active?'white':ink)
  }
  rect(249,438,262,46,ink,22)
  label(380,461,demo?'記住順序':'輪到你　'+s.idx+' / '+notes.length,24)
 }
 const artists={opener:bat,pride:beat,lunar:beat,tree,parade,streets,art,pumpkins:pumpkin}
 return {render(s){artists[s.key](s)},dispose(){}}
}

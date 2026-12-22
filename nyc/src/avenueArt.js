// The outer neighborhoods share their geometry and thresholds with the native
// exporter. There are no new residents here: existing neighbors use the sidewalk.
import * as T from 'three'
import {Kit,group,canvas,panel,sign,rand,PI,TAU} from './kit.js'
import streets from './avenues.json' with {type:'json'}

const night='#203243',iron='#445961',glass='#456e80',cream='#fff0cd',lemon='#ffd04f',scarlet='#db4235',coral='#f17861',teal='#1c6e65',jade='#56b4a0',oat='#e7bb84',yam='#ce8043',cedar='#8c4a32',earth='#643e32'
const both=[-1,1],{sin,cos}=Math
const hoop=new T.TorusGeometry(1,.097,6,19)
const greens=[
 ['#588e41','#8fbd46','#bedc67','#f9a196'],
 ['#308253','#68a13c','#a8c34d','#c2d966'],
 ['#a54731','#de7b32','#f3a134','#ffcf45'],
 ['#6c9891','#a5c2c4','#ebf3f0','#fffaf1']
]
// Order within each street is house, shop and kitchen. The two sides use
// different massing to break the skyline as the camera follows the player.
const profiles={
 ri:{wall:['#b9694d','#d7ad76','#e4bb87','#b76143','#72a999','#80aebb'],accent:['#245960','#2b7566','#af3c3a','#1d5969','#a93934','#23628a'],floors:[2,2,1,2,1,0],style:'quay'},
 mh:{wall:['#c6926b','#b96c47','#edc28b','#e3b783','#86675f','#963b3c'],accent:['#384963','#863e56','#295d54','#624658','#216158','#a63738'],floors:[3,2,1,3,2,2],style:'deco'},
 cp:{wall:['#b17356','#e8b66a','#d7966e','#ad7055','#d5b581','#b87745'],accent:['#2c6245','#337979','#bd5333','#2f7050','#426da0','#548344'],floors:[2,1,1,1,1,0],style:'cottage'},
 ts:{wall:['#793742','#74659a','#395e7a','#575070','#b74f48','#b8394b'],accent:['#7e2649','#275065','#ab473a','#302358','#784171','#a02e39'],floors:[3,2,2,3,2,1],style:'marquee'},
 bk:{wall:['#b1583f','#bd7956','#d89559','#8a4736','#b56949','#b8774f'],accent:['#1a6f67','#8d4131','#2e6866','#233f53','#30628b','#b63d34'],floors:[2,1,1,3,1,1],style:'factory'},
 qn:{wall:['#bc815b','#e6ac64','#f4c099','#c88670','#e5a96a','#c55c43'],accent:['#29675c','#b93928','#b85570','#246470','#1f6e66','#af3127'],floors:[3,1,1,2,2,1],style:'lantern'},
 bx:{wall:['#a74f39','#e69643','#b46339','#bc6c53','#954735','#d89642'],accent:['#2c536e','#165b56','#7b4635','#ac3737','#204c72','#267550'],floors:[3,2,1,2,2,1],style:'stoop'},
 si:{wall:['#619b9a','#e8b07c','#d58358','#619aaf','#89ab91','#c86442'],accent:['#245279','#295475','#9f422d','#8b493d','#30605a','#216179'],floors:[1,1,0,2,1,1],style:'harbor'}
}

export function extendAvenues(id,season,area){
 const row=streets[id]
 if(!row)return area
 const {code,sites}=row,{root,blocks,spots,update}=area
 const profile=profiles[code],base=code==='ri'?31:26
 const lampMat=new T.MeshLambertMaterial({vertexColors:true,emissive:0xffb964})
 const motion=[]
 for(const side of both){
  const k=new Kit(),l=new Kit()
  const random=rand(117*code.charCodeAt(0)+code.charCodeAt(1)*9+side*121)
  const block=(x,z,w,d)=>blocks.push({x,z,w,d})
  const dot=(c,x,y,z,w,h=w,d=w,angle=0)=>k.ball(c,x,y,z,w,h,d,angle,0,0,0)
  const bulb=(x,y,z,c=cream,s=.071)=>l.ball(c,x,y,z,s,s,s,0,0,0,0)
  const a={root,k,l,code,profile,base,side,random,motion,dot,bulb,block,leaf:greens[season],winter:season===3,season}
  sidewalk(a)
  k.done(root,false,true)
  const keys=side<0?['flat','store','cafe']:['loft','mart','grill']
  keys.forEach((key,i)=>{
   const index=i+(side>0?3:0),x=(base+5+i*7)*side
   const z=-2.66+random(-.462,.167),w=profile.style==='cottage'?6.087:profile.style==='harbor'?6.338:6.763
   const front=z+1.872,site=sites[key]
   const b={...a,x,z,w,site,i,index,key,wall:profile.wall[index],fabric:profile.accent[index],floors:profile.floors[index]}
   building(b)
   if(i===0)residence(b)
   if(i===1)trade(b)
   if(i===2)kitchen(b)
   // The portion behind a façade is inaccessible. Keep the two-meter-wide
   // esplanade in front clear for strollers, including between adjacent shops.
   block(x,(front-7.44)*.5,7.014,front+7.44)
   spots.push({id:code+key,x,z:z+.958,w:w-.183,h:3.549})
  })
  k.done(root);l.done(root,false,false,lampMat)
 }
 area.update=(t=0,n=0,f={})=>{
  update(t,n,f)
  lampMat.emissiveIntensity=.138+n*1.25
  for(const move of motion)move(t,n)
 }
 return area
}

function board(a,text,x,y,z,w,h,bg,fg=cream){
 a.k.box(bg,x,y,z,w,h,.148)
 panel(a.root,sign(text,bg,fg,616,Math.max(72,Math.round(616*h/w)),Math.round(425*h/w)),x,y,z+.081,w-.065,h-.04,0,0,false)
}
function pennants(a,x1,x2,y,z,colors){
 const n=13
 a.k.wire(iron,[x1,y,z],[x2,y,z],.601,.019,n)
 for(let i=0;i<n;i++){
  const u=(i+.5)/n
  a.k.box(colors[i%colors.length],x1+u*(x2-x1),y-.119-2.404*u*(1-u),z,.208,.231,.043,0,0,PI/4)
 }
}
function bushes(a,x,y,z,w=1.68){
 const {leaf,winter,dot}=a
 for(let i=0;i<7;i++){
  const X=x+(i%4-1.5)*w*.208,Z=z+(i<4?-.12:.134)
  dot(leaf[i%3],X,y+.213,Z,w*.227,.281,.275,i)
  if(i>2)dot(winter?cream:[lemon,coral,cream][i%3],X,y+.442,Z+.049,.097)
 }
}
function shrubPot(a,x,z,c=cedar){
 a.k.cyl(c,x,.342,z,.429,.686,.284,8)
 a.k.cyl(oat,x,.646,z,.459,.122,.459,8)
 bushes(a,x,.678,z,.941)
}
function shadeTree(a,x,z,s){
 const {k,dot,leaf}=a
 k.cyl(earth,x,.818*s,z,.107*s,1.681*s,.171*s,7)
 for(let j=0;j<5;j++){
  const X=x+.607*s*cos(j*TAU/5),Z=z+.641*s*sin(j*TAU/5),y=s*(1.806+.24*(j%2))
  k.beam(earth,[x,s*.98,z],[X,y,Z],.082,.042,6)
  dot(leaf[j%3],X,y+.085*s,Z,.717*s,.652*s,.673*s,j)
  dot(leaf[2+j%2],X,y+.441*s,Z,.573*s,.487*s,.482*s,j-.31)
 }
 k.ball(leaf[2],x,2.723*s,z,.797*s,.648*s,.749*s)
}
function lamp(a,x,z){
 const {k,bulb,block}=a
 k.cyl(iron,x,.23,z,.11,.469,.165,8).cyl(iron,x,1.239,z,.053,2.526,.079,8)
 k.cyl(lemon,x,2.263,z,.102,.087,.104,7)
 k.cyl(iron,x,2.391,z,.182,.155,.089,8)
 bulb(x,2.643,z,'#ffecaa',.223)
 k.cyl(iron,x,2.889,z,.032,.163,.237,8)
 block(x,z,.732,.713)
}
function bench(a,x,z){
 const {k,block}=a
 for(const j of both){
  k.box(iron,x+.873*j,.471,z-.234,.094,.944,.077)
  k.box(iron,x+.873*j,.243,z+.157,.08,.498,.082)
 }
 for(let i=0;i<3;i++){
  k.box(cedar,x,.481,z-.144+.173*i,2.224,.097,.158)
  k.box(yam,x,.619+i*.168,z-.218,2.224,.132,.083)
 }
 block(x,z,2.816,1.118)
}
function sidewalk(a){
 const {code,k,side:S,base,block,random:r,dot,bulb,leaf,winter}=a
 const island=code==='ri',park=code==='cp',port=code==='si'
 const end=base+23,mid=(base+12)*S
 if(island||port){
  // Saltwater and cut stone near the old landings, boardwalk along St George.
  if(port)k.box('#42adbd',S*54,-.981,2.026,56,.113,27)
  for(let i=0;i<247;i++){
   const x=(base+r(1.86,35.613))*S,z=r(-10.6,14.772)
   if(Math.abs(x)<end&&Math.abs(z)<7.26)continue
   k.box(i%3?'#93d7da':'#5bbac3',x,island?-.672:-.862,z,r(.198,1.204),.02,r(.036,.094))
  }
  k.box(port?'#76533a':'#917766',mid,-.464,0,22.08,.791,14.126)
  if(port){
   for(let i=0;i<36;i++)for(let h=0;h<5;h++){
    const x=S*(base+3.227+4.396*h)
    k.box(['#cf8c51','#d7a16c','#c48454','#e3b177'][Math.floor(r(0,4))],x,-.051,-6.83+.389*i,4.375,.113,.37)
   }
  }else{
   for(let i=0;i<17;i++)for(let j=0;j<11;j++){
    k.box(['#eed8b2','#e6c49a','#eed0a2'][Math.floor(r(0,3))],S*(base+1+(i+.5)*22/17),-.065,(j-5)*14/11,22/17-.017,.126,14/11-.017)
   }
   k.box('#ffebc9',mid,-.092,7,22,.216,.222)
   k.box('#dfc09a',mid,-.407,7.027,22,.34,.157)
  }
  for(let i=0;i<=20;i++){
   const X=S*(base+.838+i*1.096)
   k.cyl(port?cedar:iron,X,.32,6.692,port?.092:.037,.834,port?.116:.051,6)
   dot(port?oat:lemon,X,.768,6.692,port?.113:.061)
  }
  for(const y of [.348,.692])k.box(port?oat:iron,mid,y,6.694,22.16,.052,.065)
  if(port){
   k.box('#dfab70',mid,.011,1.374,22.175,.018,2.681)
   for(let i=0;i<11;i++)k.box(oat,S*end,.288,-6.679+i*1.316,.175,.701,.192)
   k.box(cedar,S*end,.663,0,.105,.095,13.767)
  }else{
   // An inset promenade line leads beyond the bus loop.
   for(const z of [1.486,3.906])k.box('#c18460',S*(base+11.265),.003,z,23.768,.028,.122)
  }
 }else if(park){
  const turf=winter?'#e5efec':'#89bb55'
  k.box(turf,S*51,-.123,4.887,33,.349,23.131)
  k.box('#77a854',S*51,-.291,-8.361,33,.574,12.625)
  k.box('#debe90',mid,.042,.312,22.632,.088,3.172)
  k.box('#ddc493',mid,.049,1.924,22.313,.083,.128)
  for(let i=0;i<9;i++)shadeTree(a,S*(45.992+i*1.724),-7.215+r(-.873,.917),r(.857,1.311))
  for(let i=0;i<9;i++)shadeTree(a,S*r(49.815,55.231),r(-3.773,8.993),r(.777,1.474))
 }else{
  const tiles=code==='ts'?['#798699','#8494aa','#7e8da6']:['#dac9b3','#e4d1ba','#d8c4ad']
  k.box('#626877',S*51,-.517,1.3,46,.409,34.5)
  for(let i=0;i<15;i++)for(let j=0;j<10;j++){
   const X=S*(base+1.775+i*1.547)
   k.box(tiles[Math.floor(r(0,3))],X,-.039,5.514-j*1.401,1.529,.093,1.383)
  }
  k.box('#eddbc4',mid,-.067,6.263,22.233,.178,.148)
  k.box('#4b5764',S*47.776,-.145,8.629,35.6,.241,4.776)
  k.box('#cab59f',S*48.61,-.163,14.413,37.21,.249,6.871)
  for(let i=0;i<19;i++)k.box('#f3bd50',S*(30.3+1.513*i),-.014,8.55,.809,.017,.069)
  for(let i=0;i<7;i++)k.box(cream,S*38.038,-.011,6.77+i*.626,2.876,.019,.326)
  for(let i=0;i<4;i++){
   const h=r(5.6,11.73),X=S*(51.533+5.216*i)
   k.box(['#a15843','#73675a','#628685','#986052'][i],X,h*.5,-6,5.128,h,6.994)
   k.box(oat,X,h,-6,5.242,.251,7.166)
   for(let y=1.07;y<h-.486;y+=1.767)for(let j=-1;j<=1;j++)k.box('#465c72',X+1.464*j,y,-2.446,.926,1.244,.173)
  }
  for(let i=0;i<6;i++)k.box('#e3c786',S*(49.396+i*2.831),-.222,1.737,2.819,.347,9.076)
 }
 const streetNames={ri:'EAST RIVER',mh:'E 59 ST',cp:'PARK WEST',ts:'BROADWAY',bk:'BERRY ST',qn:'FLUSHING',bx:'E 163 ST',si:'ST GEORGE'}
 const bladeX=(base+8.61)*S
 lamp(a,bladeX,5.523)
 board(a,streetNames[code],bladeX,2.058,5.626,2.011,.414,teal)
 bench(a,(base+12.441)*S,5.623)
 for(let i of [4.77,16.945,21.926]){
  const X=S*(base+i)
  if(i===21.926){
   shadeTree(a,X,4.936,.84)
   block(X,4.936,1.384,1.133)
  }else{
   k.box(port?iron:cedar,X,.193,5.887,2.056,.426,.683)
   bushes(a,X,.419,5.879,1.831)
   block(X,5.879,2.672,1.181)
  }
 }
 for(let i=0;i<67;i++){
  const x=S*(base+r(.253,22)),z=r(.286,5.883)
  dot(winter?cream:leaf[i%4],x,park?.117:.039,z,.048,.014,.088,i)
 }
 // The first two lamps catch the strings above the café terrace.
 if(code==='ts'||code==='qn'||code==='bk'||code==='bx'){
  const x1=S*(base+14.992),x2=S*(base+21.331)
  for(const x of [x1,x2]){
   k.cyl(iron,x,1.766,4.231,.039,3.542,.051,7)
   block(x,4.231,.609,.61)
  }
  k.wire(iron,[x1,3.517,4.241],[x2,3.517,4.241],.557,.019,12)
  for(let i=1;i<12;i++){
   const u=i/12,X=x1+u*(x2-x1),y=3.47-2.228*u*(1-u)
   bulb(X,y,4.242,[cream,lemon,coral][i%3],code==='qn'?.128:.076)
  }
 }
}

function windowBox(a,X,y,z,w=1.025){
 const {k,dot,leaf,winter}=a
 k.box(cedar,X,y,z,w,.185,.267)
 k.box(yam,X,y+.062,z+.111,w+.083,.054,.093)
 for(let i=0;i<6;i++){
  const px=X+w*(i-2.5)/6
  dot(leaf[i%3],px,y+.181,z,.162,.142,.158,i)
  dot(winter?cream:[coral,cream,lemon][i%3],px,y+.271,z+.052,.077)
 }
}

function building(a){
 const {k,l,x,z,w,i,index,code,side,floors,wall,fabric,profile,random:r,winter,bulb,site}=a
 const height=3.494+floors*(code==='mh'?2.078:1.787),d=4.381,Z=z-d*.5,style=profile.style
 const trim=code==='mh'?'#f9dea9':code==='bk'?iron:code==='qn'?'#f3c473':code==='bx'?'#eab783':cream
 const rural=code==='si'||code==='cp'
 a.height=height
 k.box(wall,x,height*.5,Z,w,height,d)
 k.box(trim,x,.218,z+.037,w+.045,.421,.203)
 k.box(fabric,x,3.071,z+.053,w+.064,.218,.175)
 // Individual brick joints, clapboard or stone bands.
 if(rural){
  for(let i=0;i<height/.217;i++)k.box('#87573e',x,i*.217,z+.021,w-.086,.023,.033)
 }else if(code==='mh'){
  for(let y=0;y<height;y+=.548)k.box('#9b7659',x,y,z+.008,w-.064,.022,.037)
 }else{
  for(let n=0;n<55;n++)k.box(n%4?cedar:oat,x+r(-w*.461,w*.461),r(.312,height-.167),z+.011,r(.15,.438),.076,.024)
 }
 for(const j of both){
  k.box(trim,x+j*(w*.5-.115),height*.5,z+.063,.196,height,.141)
  k.box(fabric,x+j*(w*.5-.196),1.517,z+.105,.262,2.935,.22)
  // Glass vitrines, painted kick panels and a transom over each display.
  const X=x+j*1.946
  k.box(fabric,X,1.377,z+.086,2.144,2.361,.202)
  k.box(night,X,1.457,z+.198,1.971,1.948,.052)
  k.box(glass,X,1.487,z+.248,1.828,1.797,.066)
  l.box('#e3b47c',X,2.203,z+.299,1.782,.218,.031)
  for(const s of both)k.box(fabric,X+s*.463,1.465,z+.319,.037,1.782,.047)
  k.box(fabric,X,2.056,z+.348,1.979,.072,.081)
  k.box(trim,X,.511,z+.222,2.157,.097,.405)
  // Windows along the outside face are visible at the block ends.
  if(index%3===2||rural)for(let b=0;b<3;b++)for(let h=0;h<=floors;h++){
   const y=h===0?1.604:4.349+(h-1)*1.786,B=z-.697-b*1.453
   k.box(fabric,x+j*w/2,y,B,.147,1.451,.932)
   k.box(glass,x+j*(w/2+.087),y,B,.091,1.271,.817)
   k.box(trim,x+j*(w/2+.083),y-.695,B,.275,.094,1.017)
  }
 }
 k.box(trim,x,1.27,z+.111,1.68,2.586,.241)
 k.box(fabric,x,1.196,z+.245,1.406,2.37,.127)
 k.box(night,x,1.459,z+.323,1.113,1.459,.062)
 for(const j of both){
  k.box('#548697',x+j*.261,1.469,z+.371,.461,1.323,.047)
  k.box('#b2d8d4',x+j*.239,1.784,z+.401,.076,.432,.015,0,0,-.306)
  k.box('#fff2c0',x+j*.092,1.163,z+.422,.049,.323,.071)
  k.box(night,x+j*.318,.446,z+.317,.499,.468,.05)
 }
 k.box(oat,x,.073,z+.681,1.879,.162,1.114)
 k.box(fabric,x,.174,z+.859,1.296,.052,.519)
 k.box(lemon,x,.202,z+.941,.709,.017,.05)
 for(const j of both){
  k.cyl(iron,x+j*.846,1.913,z+.439,.104,.49,.094,6)
  bulb(x+j*.846,1.963,z+.47,'#fff0ad',.128)
 }
 // Upper apartments: fire escapes, deep mullions, shutters and flower boxes.
 const cols=style==='factory'||rural?3:4,dy=(height-3.29)/Math.max(1,floors)
 for(let row=0;row<floors;row++){
  const y=3.246+(row+.5)*dy
  for(let n=0;n<cols;n++){
   const X=x+(n-(cols-1)*.5)*(w-.379)/cols,pw=style==='factory'?1.682:rural?.955:1.062
   const light=r()<.424
   k.box(night,X,y,z+.063,pw,1.354,.173)
   ;(light?l:k).box(light?'#bd925a':glass,X,y,z+.16,pw-.129,1.212,.068)
   k.box(trim,X,y-.695,z+.195,pw+.202,.135,.364)
   k.box(trim,X,y+.69,z+.166,pw+.203,.103,.221)
   k.box(fabric,X,y+.119,z+.22,pw,.063,.086)
   if(style==='factory'||style==='deco')for(const q of both)k.box(fabric,X+q*pw*.166,y,z+.226,.049,1.258,.102)
   if(rural)for(const q of both){
    k.box(fabric,X+q*(pw/2+.128),y,z+.14,.212,1.265,.124)
    for(let j=0;j<4;j++)k.box('#bfa870',X+q*(pw/2+.128),y-.44+j*.268,z+.211,.163,.024,.022)
   }
   if((row*3+n+index)%4===0||rural&&row===0)windowBox(a,X,y-.553,z+.348,pw)
   else if(code!=='ts'&&(index+n-row)%6===0){
    k.box('#d0caba',X,y-.442,z+.346,.724,.305,.429)
    for(let j=0;j<3;j++)k.box(iron,X,y-.547+j*.091,z+.57,.608,.037,.032)
   }
  }
 }
 if(rural&&index!==1){
  // Pitched slate roofs with gable lights and painted verge boards.
  const pitch=code==='si'?.438:.31,rise=Math.tan(pitch)*w*.5
  for(let n=0;n<15;n++)k.box(wall,x,height+n*rise/15,Z,w*(1-n/15),rise/15+.046,d)
  for(const j of both){
   const span=w*.5/cos(pitch)+.488
   k.box(fabric,x+j*w*.25,height+rise*.5,Z,span,.181,d+.786,0,0,-j*pitch)
   k.box(winter?cream:'#486565',x+j*w*.25,height+rise*.5+.112,Z,span,.112,d+.704,0,0,-j*pitch)
   k.box(trim,x+j*w*.25,height+rise*.5,z+.465,span,.176,.168,0,0,-j*pitch)
  }
  k.cyl(cream,x,height+.361,z+.152,.347,.231,.363,15,PI/2)
  k.cyl(glass,x,height+.361,z+.286,.253,.076,.258,15,PI/2)
  k.box(cream,x,height+.361,z+.337,.505,.062,.033)
 }else{
  k.box(fabric,x,height-.126,Z,w+.169,.254,d+.237)
  k.box(trim,x,height+.098,Z,w+.247,.211,d+.309)
  k.box(winter?cream:'#7e807d',x,height+.234,Z,w-.452,.078,d-.516)
  for(let j=0;j<15;j++)k.box(trim,x+((j+.5)/15-.5)*w,height-.288,z+.158,.126,.164,.195)
  if((code==='ri'||code==='bk'||code==='bx')&&index===3){
   for(const j of both)for(const q of both)k.box(iron,x+1.391+j*.511,height+.859,Z+q*.495,.114,1.154,.123)
   k.cyl('#93543c',x+1.391,height+2.086,Z,1.042,1.816,1.049,14)
   for(const h of [1.27,1.86,2.45,2.921])k.cyl(earth,x+1.391,height+h,Z,1.071,.098,1.071,14)
   k.cyl('#436374',x+1.391,height+3.382,Z,.041,.827,1.147,12)
  }else{
   k.box('#779095',x+1.475,height+.661,Z-.618,1.431,.781,1.116)
   for(let j=0;j<5;j++)k.box(iron,x+1.475,height+.414+j*.119,Z-.049,1.259,.056,.044)
  }
 }
 if(code==='mh'){
  // Stepped limestone parapets.
  for(let i=0;i<4;i++)k.box(trim,x,height+.243+i*.198,z-.303,3.815-.657*i,.213,.769)
  for(const j of both)for(let n=0;n<3;n++)k.box(fabric,x+j*(1.356+n*.086),height+.356,z+.123,.052,.753-.148*n,.061)
 }
 if(code==='qn'){
  for(let i=0;i<2;i++){
   const y=i?height+.361:3.134
   k.box(teal,x,y,z+.174,w+.181,.124,1.296,0,.284)
   for(let n=0;n<24;n++)k.box('#51866e',x+(n-11.5)*w/24,y+.089,z+.173,.072,.075,1.266,0,.284)
  }
  for(const j of both){
   const X=x+j*2.736
   l.ball('#eb3926',X,2.308,z+.899,.228,.318,.228)
   k.cyl(lemon,X,1.949,z+.899,.072,.186,.071,7)
   k.cyl(lemon,X,2.682,z+.899,.076,.231,.078,7)
  }
 }
 if((['bx','bk','ri'].includes(code)&&i===0||code==='mh'&&i===1)&&floors>1){
  const X=x+side*1.514
  for(let n=0;n<floors;n++){
   const y=3.328+n*dy
   k.box(iron,X,y,z+.535,2.794,.084,1.089)
   k.box(iron,X,y+.686,z+1.052,2.819,.067,.068)
   for(let h=0;h<10;h++)k.box(iron,X-1.317+h*.291,y+.362,z+1.046,.042,.682,.057)
   if(n<floors-1)for(const j of [.447,.872])k.beam(iron,[X-1.208,y,z+j],[X+1.185,y+dy,z+j],.056)
  }
 }
 // Projecting signs on the main lintels, never using textures for the buildings.
 const signWidth=code==='qn'?3.63:i===0?4.381:w-.151
 const face=code==='ts'?1.298:code==='qn'?1.147:i===0?.882:1.203
 if(i>0&&code!=='ts'&&code!=='qn'){
  const n=19
  for(let j=0;j<n;j++){
   const X=x+(j-9)*w/n,color=j%2?cream:fabric
   k.box(color,X,2.588,z+.71,w/n+.002,.107,1.398,0,.254)
   if(i===2)k.cyl(color,X,2.391,z+1.37,w/(2*n),.104,w/(2*n),8,PI/2)
   else k.box(color,X,2.371,z+1.361,w/n,.211,.083)
  }
 }else{
  k.box(fabric,x,2.906,z+face*.439,w+.034,.159,face*.984)
 }
 board(a,site.sign,x,2.838,z+face,signWidth,.676,fabric,code==='mh'?'#ffdf86':cream)
 if(code==='ts'){
  for(let i=0;i<23;i++)for(const j of both)bulb(x+(i-11)*w*.042,2.845+j*.38,z+face+.086,i%2?lemon:cream,.066)
  for(const j of both)for(let h=0;h<11;h++)bulb(x+j*(w/2-.138),.426+h*.205,z+.266,'#ffce6c',.059)
  billboard(a)
 }else if(code==='bx'||code==='bk')pennants(a,x-w*.494,x+w*.494,3.853,z+1.31,[fabric,lemon,coral,jade,cream])
}

function billboard(a){
 const {x,z,w,height,site,fabric,index}=a
 const design=canvas(464,378,(c,W,H)=>{
  const dye=[lemon,'#fda4c0',jade,'#70deec','#e3aaf4','#ffd795'][index]
  c.fillStyle=fabric;c.fillRect(0,0,W,H)
  c.strokeStyle=dye;c.lineWidth=5;c.strokeRect(12,12,W-24,H-24)
  c.save();c.translate(232,167)
  for(let i=0;i<25;i++){
   c.rotate(TAU/25);c.beginPath();c.moveTo(0,-101);c.lineTo(0,-135);c.stroke()
  }
  c.beginPath();c.arc(0,0,101,0,TAU);c.fillStyle=dye;c.fill()
  c.fillStyle=fabric;c.strokeStyle=fabric
  const disc=(x,y,r,color=fabric)=>{c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=color;c.fill()}
  switch(site.theme){
   case 'piano':
    c.fillRect(-67,-54,134,108)
    c.fillStyle=dye
    for(let i=0;i<6;i++)c.fillRect(-61+i*21,-46,17,92)
    c.fillStyle=fabric
    for(let i of [0,1,3,4])c.fillRect(-49+i*21,-50,12,54)
    break
   case 'dance':
    c.rotate(-.22);c.fillRect(-25,-60,83,20)
    for(const j of [-31,46]){
     c.fillRect(j,-60,12,97);disc(j-9,36,22)
    }
    break
   case 'records':
    for(let j=0;j<8;j++)disc(0,0,[82,73,69,58,54,31,26,9][j],j%2?dye:fabric)
    break
   case 'masks':
    for(const j of both){
     c.save();c.translate(41*j,-19*j);c.rotate(.35*j)
     disc(0,11,36);c.fillRect(-36,-37,72,48)
     for(const i of both)disc(16*i,-7,7,dye)
     c.strokeStyle=dye;c.beginPath();c.moveTo(-19,18);c.quadraticCurveTo(0,18-j*29,19,18);c.stroke();c.restore()
    }
    break
   case 'burger':
    c.beginPath();c.arc(0,-4,66,PI,TAU);c.fill()
    c.fillRect(-73,5,146,23);c.fillRect(-59,37,118,18)
    for(const j of both)disc(j*22,-35,6,dye)
    break
   case 'coffee':
    disc(43,10,32);disc(43,10,20,dye)
    disc(-7,6,49);c.fillRect(-56,-18,98,26);c.fillRect(-67,56,134,8)
    for(const j of [-32,-6,20]){
     c.beginPath();c.moveTo(j,-31);c.bezierCurveTo(j+15,-48,j-15,-55,j,-70);c.stroke()
    }
  }
  c.restore()
  c.textAlign='center';c.fillStyle=dye;c.font='bold 34px sans-serif'
  c.fillText('B R O A D W A Y',W*.5,H-37,W*.85)
 })
 panel(a.root,design,x,height*.5+1.589,z+.558,w-.418,height-3.412,0,0,false)
}

// Window displays are actual miniature objects, placed either side of an
// unobstructed central doormat. Each household shows what its resident makes.
function paperPrint(a,x,y,z,w,h,kind,variant=0){
 const picture=canvas(296,362,(c,W,H)=>{
  const blue='#5c99b4',sky=variant?'#fcb778':'#aad2cf'
  c.fillStyle=cream;c.fillRect(0,0,W,H)
  c.fillStyle=kind==='maps'?'#8ac1be':sky;c.fillRect(14,14,W-28,H-34)
  if(kind==='maps'){
   c.save();c.translate(148,181);c.rotate(.46)
   for(let j=-3;j<=4;j++)for(let i=-1;i<=1;i++){
    c.fillStyle=['#fff0c8','#efe0a5','#cee1a5'][(j+4+i)%3]
    c.fillRect(-25+i*54,-38+j*45,48,39)
   }
   c.fillStyle='#a2c370';c.fillRect(-15,-78,35,84)
   c.strokeStyle=scarlet;c.lineWidth=6;c.beginPath();c.moveTo(-61,133);c.lineTo(-19,100);c.lineTo(-37,-112);c.stroke()
   c.restore()
   c.fillStyle=night;c.font='bold 22px sans-serif';c.fillText('N',30,47)
   c.fillStyle=scarlet;c.beginPath();c.arc(162,173,15,0,TAU);c.fill()
  }else{
   c.fillStyle=lemon;c.beginPath();c.arc(205,89,46,0,TAU);c.fill()
   for(let i=0;i<8;i++){
    const ht=168+sin(i*1.62)*52
    c.fillStyle=[blue,'#367177','#cc785d'][i%3];c.fillRect(14+i*33,ht,33,301-ht)
    c.fillStyle=cream
    for(let j=ht+11;j<272;j+=17)c.fillRect(23+i*33,j,9,9)
   }
   c.fillStyle=variant?'#693355':'#478e96';c.fillRect(14,269,267,73)
   c.fillStyle=variant?'#fad59d':'#ffefb3'
   for(let i=0;i<9;i++)c.fillRect(29+(i*41)%198,274+i*7,47,3)
  }
 })
 a.k.box(cedar,x,y,z,w+.129,h+.129,.082)
 panel(a.root,picture,x,y,z+.051,w,h,0,0,false)
}
function stereo(a,X,Z){
 const {root,k,dot,motion}=a
 k.box(earth,X,.939,Z,1.863,1.184,.766)
 k.box('#c27d42',X,.946,Z+.36,1.748,1.035,.117)
 k.box(cream,X,1.143,Z+.442,1.559,.397,.098)
 for(let i=0;i<21;i++)k.box(iron,X-.696+i*.069,1.106,Z+.497,.014,i%4?.105:.224,.019)
 for(const j of both){
  k.cyl(night,X+j*.583,.652,Z+.471,.179,.136,.182,11,PI/2)
  k.cyl(oat,X+j*.583,.654,Z+.553,.121,.033,.122,11,PI/2)
 }
 for(let i=-3;i<=3;i++)k.box(earth,X+i*.082,.659,Z+.429,.047,.288,.021)
 k.beam(iron,[X+.312,1.499,Z],[X+.872,2.161,Z],.023)
 dot(lemon,X+.872,2.161,Z,.067)
 const needle=group(root,X,1.151,Z+.51),bar=new Kit()
 bar.box(scarlet,0,0,0,.025,.331,.019)
 bar.done(needle)
 motion.push(t=>needle.position.x=X+.584*sin(t*.921))
 for(let i=-1;i<=1;i++)k.box(cedar,X+i*.636,.228,Z,.09,.432,.112)
}
function speaker(a,x,y,z,s=1){
 const {k}=a
 k.box(night,x,y+.721*s,z,1.108*s,1.442*s,.664*s)
 for(const [h,r] of [[.469,.378],[1.132,.215]]){
  k.cyl(iron,x,y+h*s,z+.334*s,r*s,.089,r*s,14,PI/2)
  k.draw(hoop,oat,x,y+h*s,z+.394*s,r*s,r*s,.253)
  k.cyl(night,x,y+h*s,z+.414*s,r*.342*s,.119,r*.342*s,10,PI/2)
 }
}
function residence(a){
 const {x,z,k,site,fabric,side,bulb}=a
 const theme=site.theme,X=x-1.955*side,Y=x+1.955*side,Z=z+.829
 if(theme==='radio'){
  stereo(a,X,Z)
  speaker(a,Y,.049,Z)
  board(a,'ON AIR',Y,1.858,Z+.146,1.632,.432,scarlet)
  // Rooftop aerial and lightning rod.
  const m=a.height
  k.cyl(iron,x-.91,m+1.753,z-2.161,.044,3.518,.085,7)
  for(let i=0;i<3;i++)k.box(iron,x-.91,m+2.242+i*.408,z-2.161,2.03-i*.47,.048,.067)
  bulb(x-.91,m+3.58,z-2.161,scarlet,.102)
 }else if(theme==='garden'){
  for(const j of both){
   const u=x+j*1.911
   k.box('#ac7043',u,.29,Z,1.846,.562,.865)
   for(let i=0;i<6;i++)k.box(oat,u-.751+i*.3,1.237,Z-.265,.035,1.771,.044)
   for(let i=0;i<4;i++)k.box(oat,u,.735+i*.414,Z-.267,1.656,.041,.042)
   for(let i=0;i<6;i++){
    const b=u+(i-2.5)*.261,h=1.582+.284*sin(i*3.721)
    k.beam(teal,[b,.554,Z],[b+.093,h,Z],.025,.019,5)
    for(let n=0;n<4;n++)a.dot(a.leaf[n%3],b+.103*(n%2?1:-1),.71+n*.172,Z,.122,.103,.071)
    for(let n=0;n<6;n++)a.dot([cream,coral,lemon][i%3],b+.076*cos(n*PI/3),h+.082*sin(n*PI/3),Z,.068,.087,.065)
    a.dot(yam,b,h,Z+.062,.056)
   }
   bushes(a,u,.41,Z+.232,1.754)
  }
 }else if(theme==='maps'||theme==='painting'){
  for(const j of both){
   const u=x+j*1.985
   for(const h of both)k.beam(cedar,[u+h*.592,.046,Z+.088],[u+h*.1,2.29,Z-.129],.059)
   k.box(yam,u,.631,Z,1.632,.094,.371)
   paperPrint(a,u,1.396,Z+.096,1.131,1.403,theme,j>0)
  }
  if(theme==='painting'){
   k.ball('#efbb73',Y-.692,.413,Z+.328,.348,.314,.081)
   for(let i=0;i<5;i++)a.dot([scarlet,lemon,teal,glass,cream][i],Y-.699+.224*cos(i),.406+.19*sin(i),Z+.408,.073)
  }
 }else if(theme==='piano'){
  k.box(earth,X,.859,Z,1.971,1.691,.712)
  k.box('#8e5045',X,1.403,Z+.303,1.791,.434,.189)
  k.box(night,X,1.032,Z+.53,2.027,.167,.474)
  for(let i=0;i<19;i++){
   const a=X-.909+i*.101
   k.box(cream,a,1.117,Z+.641,.094,.081,.305)
   if(i%7!==2&&i%7!==6&&i<18)k.box(night,a+.05,1.167,Z+.578,.067,.083,.171)
  }
  for(let i=0;i<3;i++)k.box(lemon,X+(i-1)*.133,.099,Z+.387,.067,.066,.265)
  for(const j of both)k.box(earth,Y+j*.472,.281,Z,.114,.54,.15)
  k.soft('#993d4e',Y,.583,Z,1.346,.173,.751,.079)
  for(let i=0;i<4;i++)k.box(iron,Y-.471+i*.289,1.62,Z,.056,.51,.056)
  for(let i=0;i<4;i++)a.dot(lemon,Y-.581+i*.289,1.336,Z,.147,.116,.093)
  k.box(lemon,Y-.046,1.871,Z,.921,.126,.059)
 }else if(theme==='drums'){
  k.cyl('#c84b38',X,.711,Z,.66,.822,.657,16,PI/2)
  k.cyl(cream,X,.717,Z+.441,.631,.089,.641,16,PI/2)
  k.draw(hoop,oat,X,.711,Z+.51,.632,.641,.484)
  board(a,'NYC',X,.716,Z+.54,.808,.352,night)
  for(const j of both){
   k.cyl(scarlet,X+j*.441,1.544,Z,.333,.429,.292,11)
   k.cyl(cream,X+j*.441,1.776,Z,.336,.034,.341,11)
   const xx=Y+j*.429,h=1.652+j*.249
   k.cyl(iron,xx,h/2,Z,.039,h,.041,6)
   k.cyl('#f2b63a',xx,h,Z,.116,.191,.558,11)
  }
 }else if(theme==='dance'){
  speaker(a,X,.067,Z,1.159)
  k.box('#93b9ca',Y,1.364,Z-.332,1.862,1.66,.136)
  k.box(lemon,Y,1.144,Z+.156,1.993,.107,.109)
  for(const j of both){
   k.cyl(yam,Y+j*.729,.599,Z+.078,.043,1.149,.043,6)
   k.ball('#fda294',Y+j*.214,1.678,Z+.19,.13,.273,.148,0,0,-j*.152)
   k.beam(cream,[Y+j*.214,1.901,Z+.216],[Y,2.183,Z+.216],.026)
  }
 }else if(theme==='calligraphy'){
  for(const j of both){
   const xx=x+j*1.931
   for(let i=0;i<2;i++){
    const u=xx-.406+i*.812
    a.k.box(cream,u,1.359,Z,.731,1.497,.097)
    for(const h of both)k.cyl(yam,u,1.364+h*.752,Z,.053,.828,.053,8,0,PI/2)
    board(a,(j<0?'山水':'春秋')[i],u,1.526,Z+.089,.676,.871,cream,night)
    k.box(scarlet,u+.163,.816,Z+.163,.146,.153,.047)
   }
  }
 }
}

function pottery(a,x,y,z,clr,s=1){
 const {k}=a
 k.cyl(clr,x,y+.213*s,z,.342*s,.426*s,.212*s,10)
 k.cyl(clr,x,y+.563*s,z,.133*s,.276*s,.342*s,10)
 k.cyl(clr,x,y+.73*s,z,.142*s,.154*s,.13*s,10)
 k.cyl(cream,x,y+.424*s,z,.35*s,.074*s,.343*s,10)
 k.cyl(clr,x,y+.806*s,z,.194*s,.062*s,.197*s,10)
 k.cyl(earth,x,y+.844*s,z,.131*s,.025*s,.131*s,10)
}
function bicycle(a,x,z,c){
 const {k}=a
 for(const j of both){
  const X=x+j*.608
  k.draw(hoop,night,X,.382,z,.373,.373,.536)
  for(let i=0;i<5;i++)k.box('#a6c3c8',X,.382,z,.691,.021,.025,0,0,PI*i/5)
 }
 const pts=[[-.601,.37],[-.196,.928],[.387,.895],[-.009,.398],[-.601,.37]]
 for(let i=1;i<pts.length;i++)k.beam(c,[x+pts[i-1][0],pts[i-1][1],z],[x+pts[i][0],pts[i][1],z],.042)
 k.beam(c,[x,.396,z],[x-.261,1.109,z],.044)
 k.beam(iron,[x+.608,.381,z],[x+.312,1.231,z],.044)
 k.box(earth,x-.287,1.124,z,.353,.084,.143)
 k.box(iron,x+.308,1.226,z,.089,.07,.582)
 k.box(yam,x+.577,.932,z,.333,.278,.451)
 k.draw(hoop,iron,x,.379,z+.063,.146,.146,.284)
}
function shopShelf(a,X,Z,height=2.093){
 const {k}=a
 for(const j of both)k.box(cedar,X+j*.938,height*.5,Z,.074,height,.461)
 for(const t of [.261,.612,.979])k.box(yam,X,height*t,Z,1.921,.073,.518)
}
function trade(a){
 const {root,k,x,z,site,dot,motion,fabric}=a
 const theme=site.theme,Z=z+.931
 for(const j of both){
  const X=x+j*1.942,C=j<0?scarlet:jade
  switch(theme){
   case 'bikes':{
    bicycle(a,X,Z+.132,C)
    k.draw(hoop,night,X,1.771,Z,.422,.427,.679)
    k.draw(hoop,oat,X,1.771,Z,.311,.311,.478)
    for(let n=0;n<5;n++)k.box(iron,X,1.771,Z,.759,.029,.036,0,0,n*PI/5)
    break
   }
   case 'books':{
    shopShelf(a,X,Z)
    for(let n=0;n<2;n++){
     const y=n?1.312:.594
     for(let i=0;i<11;i++){
      const h=a.random(.361,.648),px=X-.811+i*.161
      k.box([scarlet,cream,oat,jade,lemon,glass,coral][(i+2*n)%7],px,y+h*.5,Z,.147,h,.409)
      k.box(cream,px,y+.151,Z+.214,.119,.037,.027)
     }
    }
    k.box(cedar,X,.27,Z+.184,1.764,.391,.317)
    break
   }
   case 'pottery':{
    shopShelf(a,X,Z)
    for(let i=0;i<3;i++)pottery(a,X+(i-1)*.55,.587,Z,[cream,teal,coral][i],.75)
    for(const n of both)pottery(a,X+n*.437,1.326,Z,n===j?'#5ca1a8':'#d88051',.802)
    break
   }
   case 'hats':{
    for(let i=-1;i<=1;i++){
     const px=X+i*.613,y=1.57-.411*Math.abs(i),c=[coral,oat,glass][i+1]
     k.cyl(iron,px,y*.5,Z,.034,y,.045,6)
     k.cyl(fabric,px,.109,Z,.19,.134,.229,8)
     k.ball('#d9b58a',px,y,Z,.231,.277,.239)
     if(a.code==='bx'){
      k.ball(c,px,y+.173,Z,.242,.227,.249)
      k.cyl(c,px,y+.122,Z+.17,.243,.064,.246,10)
      dot(cream,px,y+.278,Z+.217,.067)
     }else{
      k.cyl(c,px,y+.158,Z,.355,.05,.356,13)
      k.cyl(c,px,y+.274,Z,.201,.195,.272,11)
      k.cyl(earth,px,y+.21,Z,.259,.067,.271,11)
     }
    }
    break
   }
   case 'records':{
    k.box('#a86341',X,.549,Z,1.87,1.062,.69)
    for(let i=0;i<10;i++)k.box([C,teal,lemon,cream,night][i%5],X,1.158,Z-.221+i*.067,1.682,.607,.072,0,-.238)
    k.box(C,X,.649,Z+.421,1.526,1.074,.055)
    k.cyl(night,X,.663,Z+.473,.458,.076,.458,17,PI/2)
    k.cyl(cream,X,.663,Z+.537,.151,.066,.154,10,PI/2)
    for(const i of both){
     k.cyl(night,X+i*.448,1.829,Z,.384,.063,.387,14,PI/2)
     k.cyl(i>0?lemon:C,X+i*.448,1.829,Z+.061,.145,.067,.146,9,PI/2)
    }
    break
   }
   case 'masks':{
    for(let n=0;n<2;n++){
     const u=X+(n-.5)*.942,y=n===0?1.53:1.284
     k.ball(n===0?cream:lemon,u,y,Z,.454,.592,.247)
     for(const q of both){
      k.ball(night,u+q*.193,y+.102,Z+.24,.108,.044,.062,0,0,q*.258)
      k.ball(C,u+q*.243,y-.075,Z+.177,.079,.045,.071)
      k.ball(C,u+q*.226,y+.528,Z,.205,.338,.116,0,0,q*.523)
     }
     for(let i=-3;i<=3;i++)dot(night,u+i*.068,y-.238+(n?1:-1)*i*i*.008,Z+.218,.045)
    }
    break
   }
   case 'tea':{
    shopShelf(a,X,Z)
    for(let n=0;n<2;n++)for(let b=0;b<4;b++){
     const U=X+(b-1.5)*.422,Y=.827+n*.72
     k.cyl([jade,scarlet,lemon,teal][(b+n)%4],U,Y,Z,.187,.498,.187,9)
     k.cyl('#dba743',U,Y+.252,Z,.201,.089,.202,9)
     k.box(cream,U,Y,Z+.184,.128,.278,.02)
    }
    break
   }
   case 'boats':{
    k.box(cedar,X,.357,Z,1.934,.66,.797)
    for(let i=0;i<3;i++)k.box(i===1?scarlet:cream,X,.752+i*.086,Z,1.134+i*.261,.103,.596)
    k.cyl(iron,X,1.567,Z,.025,1.276,.032,7)
    for(let i=0;i<11;i++){
     const w=.716*(1-i/11)
     k.box(i<3?C:cream,X-w*.5-.033,1.028+i*.106,Z,w,.118,.067)
     k.box(lemon,X+w*.5+.036,1.028+i*.074,Z,w,.085,.064)
    }
    break
   }
   case 'kites':{
    const kite=group(root,X,1.313,Z),kiteKit=new Kit()
    kiteKit.box(C,0,0,0,1.045,1.047,.059,0,0,.785)
    kiteKit.box(cream,0,0,.048,1.499,.061,.047)
    kiteKit.box(cream,0,0,.048,.056,1.471,.047)
    for(let i=0;i<3;i++)kiteKit.box(i%2?lemon:C,0,-.794-i*.162,0,.117,.119,.063,0,0,.779)
    kiteKit.done(kite)
    motion.push(t=>kite.rotation.z=.174*sin(1.953*t+.78*j))
    break
   }
  }
 }
}

function cafeCounter(a,x,z,c){
 a.k.box(c,x,.497,z,2.088,.974,.702)
 a.k.box(oat,x,.981,z,2.201,.139,.834)
 for(let i=-4;i<=4;i++)a.k.box(yam,x+i*.221,.454,z+.353,.061,.796,.051)
}
function coffeeMug(k,x,y,z,s,c){
 k.cyl(c,x,y+.379*s,z,.437*s,.649*s,.326*s,13)
 k.cyl('#764734',x,y+.709*s,z,.384*s,.028*s,.379*s,13)
 k.cyl(cream,x,y+.061*s,z,.562*s,.091*s,.484*s,12)
 k.draw(hoop,c,x+.413*s,y+.402*s,z,.204*s,.224*s,.403*s)
}
function breadRoll(a,X,Y,Z,s){
 const {k}=a
 k.ball(yam,X,Y,Z,s*.363,s*.229,s*.249)
 for(let i=-1;i<=1;i++)k.box('#ffd194',X+.124*s*i,Y+.163*s,Z+.12*s,.043*s,.059*s,.199*s,.417,.465)
}
function kitchen(a){
 const {k,x,z,site,dot,root,motion,side,profile,bulb}=a
 const theme=site.theme,Z=z+.949
 for(let j of both){
  const X=x+j*1.911
  cafeCounter(a,X,Z,a.fabric)
  if(theme==='bakery'){
   for(let n=-1;n<2;n++){
    breadRoll(a,X+n*.628,1.197,Z+.129,.847)
    k.ball('#edb35d',X+n*.479,1.567,Z-.197,.133,.599,.154,0,0,-n*.173)
    for(let f=-1;f<2;f++)k.box(cream,X+n*(.491+f*.028),1.726+f*.113,Z-.054,.157,.043,.032,0,0,.506)
   }
   k.box(cedar,X,1.319,Z-.059,1.662,.272,.133)
  }else if(theme==='fish'){
   k.box('#a0d0d3',X,1.116,Z,1.851,.104,.748)
   for(let i=-1;i<=1;i++){
    const u=X+i*.582,c=i===1?'#ef947b':'#5387a2'
    k.ball(c,u,1.225,Z,.129,.12,.365)
    k.cyl(c,u,1.267,Z-.29,.041,.224,.156,3,PI/2)
    dot(night,u,1.328,Z+.215,.044)
   }
   k.draw(hoop,scarlet,X,1.88,Z-.297,.398,.398,.907)
   for(let i=0;i<4;i++)k.box(cream,X+.395*cos(i*PI/2),1.88+.395*sin(i*PI/2),Z-.29,.148,.153,.134)
  }else if(theme==='bubble'){
   for(let i=-1;i<=1;i++){
    const U=X+i*.55,c=['#c98c63','#c89ada','#eba3ab'][i+1]
    k.cyl(c,U,1.383,Z,.227,.658,.174,11)
    k.cyl(cream,U,1.742,Z,.242,.074,.235,11)
    k.beam(i%2?scarlet:teal,[U,1.716,Z],[U+.098,2.107,Z],.042)
    for(let m=0;m<6;m++)dot(earth,U+.131*cos(m),1.149+(m%2)*.078,Z+.163,.054)
   }
  }else if(theme==='coffee'){
   for(let i of both)coffeeMug(k,X+i*.439,1.053,Z,.82,i>0?cream:coral)
   k.cyl(iron,X,2.134,Z,.034,.652,.041,6)
   a.l.cyl('#fff4b3',X,2.008,Z,.117,.209,.265,9)
  }else if(theme==='noodles'){
   for(const i of both){
    const u=X+i*.449
    k.cyl(cream,u,1.267,Z,.391,.392,.216,12)
    k.cyl(a.fabric,u,1.39,Z,.367,.079,.325,12)
    k.cyl('#db984c',u,1.465,Z,.352,.037,.347,12)
    k.ball(cream,u-.117,1.513,Z+.157,.138,.05,.114)
    dot(lemon,u-.117,1.551,Z+.157,.077,.028,.06)
    for(let j=0;j<2;j++)k.beam(cedar,[u+.074,1.437,Z],[u+.218+j*.11,2.029,Z],.026)
    for(let j=0;j<6;j++)dot(teal,u+.19*cos(j),1.496,Z-.142,.062,.024,.046)
   }
  }else if(theme==='burger'){
   for(let n=-1;n<2;n++)burger(a,X+n*.609,1.066,Z,.417)
   k.box(cream,X,1.814,Z-.337,1.467,.411,.174)
   for(let i=-2;i<=2;i++)k.box(i%2?scarlet:lemon,X+i*.279,1.822,Z-.236,.183,.243,.023)
  }else if(theme==='picnic'){
   k.draw(hoop,cedar,X,1.617,Z,.598,.446,.674)
   k.box(yam,X,1.361,Z,1.393,.626,.683)
   for(let m=-4;m<=4;m++)k.box(oat,X+m*.143,1.365,Z+.339,.067,.633,.066)
   for(let m=-1;m<=1;m++)k.box(cedar,X,1.363+m*.174,Z+.39,1.423,.051,.051)
   breadRoll(a,X,1.748,Z,.874)
   for(let i of both)dot(i>0?scarlet:jade,X+.467*i,1.743,Z,.19)
  }else if(theme==='tacos'){
   for(let n=-1;n<=1;n++){
    const u=X+n*.616
    for(let i of both)k.cyl('#efad3d',u,1.216,Z+i*.122,.282,.059,.284,10,PI/2+i*.377)
    for(let i=0;i<7;i++)dot([scarlet,teal,cream][i%3],u-.197+i*.066,1.456,Z,.086)
    k.cyl('#f4d27d',u,1.106,Z,.299,.073,.297,11)
   }
  }
 }
 // Oversize food signs above the awnings, each seen from the sidewalk.
 const X=x+side*1.791,Y=3.337,b=z+1.113
 k.box(iron,X,3.342,z+.499,.112,.14,1.44)
 k.box(a.fabric,X,3.236,b,2.274,.185,1.029)
 if(theme==='coffee'||theme==='bubble'){
  coffeeMug(k,X,Y,b,1.381,theme==='coffee'?cream:'#dca1bb')
  if(theme==='bubble'){
   k.beam(scarlet,[X,4.241,b],[X+.206,4.876,b],.073)
   for(let n=-2;n<=2;n++)dot(earth,X+n*.152,Y+.343,b+.465,.074)
  }else{
   const steam=group(root,X,Y+1.169,b),haze=new Kit()
   for(let n=-1;n<=1;n++)haze.wire(cream,[n*.234,0,0],[n*.234+.168,.463,.03],.081,.023,6)
   haze.done(steam,false)
   motion.push(t=>{steam.scale.y=.89+.221*cos(t*2.137);steam.rotation.z=.119*sin(3.105*t)})
  }
 }else if(theme==='fish'){
  k.ball('#46b0b9',X,Y+.504,b,.791,.416,.188)
  k.cyl('#54b1b6',X-.772,Y+.491,b,.043,.593,.369,3,0,-PI/2)
  dot(cream,X+.446,Y+.582,b+.151,.129);dot(night,X+.472,Y+.606,b+.252,.061)
  for(let i=-1;i<=1;i++)k.box(cream,X+i*.169,Y+.523,b+.165,.072,.494,.048,0,0,.26)
 }else if(theme==='burger')burger(a,X,Y,b,1.112)
 else if(theme==='bakery'){
  k.draw(hoop,yam,X,Y+.661,b,.593,.593,2.877)
  k.draw(hoop,'#f49ea2',X,Y+.696,b+.076,.619,.619,2.793)
  for(let i=0;i<13;i++)dot(i%2?lemon:cream,X+.607*cos(i*TAU/13),Y+.687+.602*sin(i*TAU/13),b+.314,.053)
 }else if(theme==='noodles'){
  k.cyl(scarlet,X,Y+.312,b,.869,.622,.43,14)
  k.cyl(cream,X,Y+.618,b,.913,.118,.918,14)
  for(let n=0;n<2;n++)k.beam(cedar,[X+.08,Y+.582,b],[X+.386+n*.329,Y+1.582,b],.043)
  for(let n=-3;n<=3;n++)k.wire(lemon,[X+n*.153,Y+.712,b],[X+.134+n*.11,Y+.911,b],-.217,.037,6)
 }else{
  k.cyl(theme==='tacos'?lemon:cream,X,Y+.672,b,.703,.135,.693,18,PI/2)
  if(theme==='tacos')for(let n=0;n<10;n++)bulb(X+.85*cos(n*TAU/10),Y+.672+.85*sin(n*TAU/10),b,lemon,.085)
  else k.ball(scarlet,X,Y+.69,b+.051,.318,.322,.133)
 }
}
function burger(a,x,y,z,s){
 const {k}=a
 k.cyl('#eba54a',x,y+.121*s,z,.706*s,.191*s,.617*s,13)
 k.cyl(earth,x,y+.281*s,z,.706*s,.173*s,.709*s,13)
 k.box(lemon,x,y+.395*s,z,1.172*s,.073*s,1.157*s,.327)
 k.cyl(scarlet,x,y+.471*s,z,.713*s,.111*s,.709*s,13)
 for(let j=0;j<11;j++)a.dot('#80aa37',x+.592*s*sin(j*TAU/11),y+.572*s,z+.589*s*cos(j*TAU/11),.183*s,.081*s,.212*s,j)
 k.ball('#f3b24f',x,y+.783*s,z,.709*s,.299*s,.698*s)
 for(let j=0;j<12;j++)a.dot(cream,x+.459*s*cos(j*TAU/12),y+1.019*s,z+.428*s*sin(j*TAU/12),.048*s,.031*s,.069*s,j)
}

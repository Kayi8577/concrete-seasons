// The same street geometry, animation and interaction coordinates feed the
// standalone chapter and the offline Godot scene exporter.
import * as T from 'three'
import {Kit,group,panel,sign,canvas,rand,PI,TAU} from './kit.js'

const codes={manhattan:'mh',park:'cp',times:'ts',brooklyn:'bk',queens:'qn',bronx:'bx',staten:'si'}
const ink='#233847',iron='#355363',glass='#396579',paper='#fff2d4',gold='#ffbe44',pine='#176052',aqua='#49b7b8',tomato='#db4432',wine='#873b43',oak='#995832',honey='#de9858',brown='#683d32'
const both=[-1,1]
const palette=[
 ['#509251','#75ac43','#b7d866','#f4939d'],
 ['#357d49','#589e45','#91c342','#c0d858'],
 ['#b44831','#e87d2a','#ffa535','#ffd467'],
 ['#6c948b','#96b7bc','#e7f1ee','#fcfbf6']
]
const ring=new T.TorusGeometry(1,.097,6,20)
const {sin,cos}=Math

export function expandDistrict(id,season,area){
 const code=codes[id]
 if(!code)return area
 const d=street(area,season,code)
 terrain(d)
 ;({mh:midtown,cp:lakeside,ts:broadway,bk:williamsburg,qn:flushing,bx:concourse,si:stGeorge})[code](d)
 return d.finish()
}

function street(area,season,code){
 const {root,blocks,spots,locals,update}=area
 const k=new Kit(),l=new Kit(),r=rand(code.charCodeAt(0)*116+code.charCodeAt(1))
 const glow=new T.MeshLambertMaterial({vertexColors:true,emissive:0xffb768})
 const leaves=palette[season],snow=season===3,motion=[]
 const ball=(c,x,y,z,w,h=w,b=w,a=0)=>k.ball(c,x,y,z,w,h,b,a,0,0,0)
 const block=(x,z,w,d)=>blocks.push({x,z,w,d})
 const spot=(key,x,z,h,w)=>spots.push({id:code+key,x,z,h,w})
 const local=(key,x,z,yaw=.52)=>locals.push({kind:code+key,x,z,yaw})
 const label=(txt,x,y,z,w,h,bg=pine,fg=paper,rot=0)=>panel(root,sign(txt,bg,fg,540,Math.max(64,Math.round(540*h/w)),Math.round(374*h/w)),x,y,z,w,h,rot,0,false)
 function plaque(txt,x,y,z,w,h,bg=pine,fg=paper){
  k.box(bg,x,y,z,w,h,.144)
  label(txt,x,y,z+.081,w-.059,h-.037,bg,fg)
 }
 function bulb(x,y,z,c=paper,s=.067){l.ball(c,x,y,z,s,s,s,0,0,0,0)}
 function string(x1,x2,y,z,fall=.61,colors=[paper,gold]){
  const n=Math.ceil((x2-x1)*1.84)
  k.wire(ink,[x1,y,z],[x2,y,z],fall,.018,n)
  for(let i=0;i<n;i++){
   const a=i/n,b=y-4*fall*a*(1-a)
   bulb(x1+(x2-x1)*a,b-.066,z,colors[i%colors.length],.079)
  }
 }
 function shrub(x,z,w=1.45,y=0,h=.54,flowers=true){
  for(let i=0;i<8;i++){
   const a=x+(i%4-1.5)*w*.219,b=z+(i<4?-.147:.15)
   ball(leaves[i%3],a,y+h*.5,b,w*.199,h*r(.38,.65),.29,i)
   if(i>=4&&flowers)ball(snow?paper:[gold,'#f57171',paper][i%3],a+.025,y+h*.99,b,.094)
  }
 }
 function tree(x,z,s=1,bloom=false){
  const p=bloom&&!season?['#d47180','#f1919c','#ffb8ba','#ffddcc']:leaves
  k.cyl(brown,x,.912*s,z,.109*s,1.824*s,.189*s,7)
  for(let j=0;j<6;j++){
   const X=x+s*.702*sin(j*PI/3),Z=z+s*.601*cos(j*PI/3),Y=s*(2.037+(j%3)*.26)
   k.beam('#764531',[x,s*1.12,z],[X,Y,Z],s*.087,s*.036,6)
   ball(p[j%3],X,Y,Z,.724*s,.734*s,.699*s,j)
   ball(p[j%2+2],X-.032*s,Y+.425*s,Z,.593*s,.494*s,.568*s,j-.39)
  }
  k.ball(p[2],x,2.88*s,z,.899*s,.85*s,.92*s)
  ball(p[3],x-.166*s,3.35*s,z+.179*s,.564*s,.459*s,.52*s)
  if(Math.abs(z)<6.25&&Math.abs(x)<26.5)block(x,z,1.1*s,.947*s)
 }
 function lamp(x,z,c=iron,h=2.583){
  k.cyl(c,x,.174,z,.112,.347,.17,8).cyl(c,x,h*.5,z,.053,h,.07,8)
  k.cyl(gold,x,h-.287,z,.095,.087,.094,8).cyl(c,x,h-.16,z,.181,.104,.073,8)
  bulb(x,h+.054,z,'#ffedac',.207)
  k.cyl(c,x,h+.278,z,.078,.164,.238,8)
  if(Math.abs(z)<6.19)block(x,z,.646,.625)
 }
 function bench(x,z,c='#c9743c'){
  for(const j of both){
   k.box(ink,x+j*.811,.464,z-.201,.082,.932,.071)
   k.box(ink,x+j*.811,.274,z+.174,.081,.49,.082)
  }
  for(let i=0;i<3;i++){
   k.box(c,x,.469,z-.154+i*.163,2.091,.082,.149)
   k.box(c,x,.643+i*.162,z-.197,2.091,.128,.061)
  }
  block(x,z,2.558,.963)
 }
 function pot(x,z,c=oak,size=.54){
  k.cyl(c,x,size*.43,z,size*.515,size*.847,size*.362,9)
  k.cyl(honey,x,size*.801,z,size*.562,size*.161,size*.562,9)
  shrub(x,z,size*1.2,size*.804,size*.842)
 }
 function stripe(x,z,w,color,depth=.94,y=2.329,other=paper){
  const n=15
  for(let i=0;i<n;i++){
   const X=x+w*((i+.5)/n-.5),c=i%2?other:color
   k.box(c,X,y,z+depth*.442,w/n+.002,.087,depth,0,.361)
   k.cyl(c,X,y-depth*.202,z+depth*.907,w/(n*2),.12,w/(n*2),8,PI/2)
  }
 }
 function door(x,z,c,trim=paper,y=0){
  k.box(trim,x,y+1.113,z,1.524,2.216,.141)
  k.box(c,x,y+1.071,z+.081,1.288,2.149,.11)
  k.box(glass,x,y+1.417,z+.149,.986,1.043,.05)
  k.box('#9dcac7',x,y+1.78,z+.191,.903,.131,.036)
  k.box(trim,x,y+1.42,z+.187,.048,1.064,.071)
  for(let j of both)k.box(iron,x+j*.236,y+.473,z+.154,.408,.544,.042)
  ball(gold,x+.506,y+.949,z+.231,.074)
  k.box(trim,x,y+.043,z+.213,1.714,.111,.564)
  k.box(c,x,y+.107,z+.319,1.192,.027,.271)
 }
 function pane(x,z,w,frame,c=glass,y=1.265,h=1.708){
  k.box(frame,x,y,z,w+.123,h+.139,.143)
  k.box(c,x,y,z+.085,w,h,.085)
  k.box('#97c7c8',x,y+h*.332,z+.136,w-.11,.105,.019)
  for(let i=1;i<=Math.floor(w/1.004);i++)k.box(frame,x-w*.5+i*w/(Math.floor(w/1.004)+1),y,z+.146,.05,h,.061)
  k.box(frame,x,y-.5*h-.05,z+.081,w+.202,.119,.317)
 }
 function shell(x,z,w,h,brick,trim,floors=2,cols=4,depth=4.36){
  const Z=z-depth*.5
  k.box(brick,x,h/2,Z,w,h,depth)
  k.box(trim,x,.22,z,w,.436,.172)
  k.box(trim,x,2.937,z,w+.149,.167,.271)
  for(const j of both){
   k.box(trim,x+j*(w*.5-.132),1.51,z+.054,.261,2.931,.162)
   k.box(trim,x+j*(w*.5-.107),h*.5,z+.031,.122,h,.143)
   for(let row=0;row<floors;row++)for(let i=0;i<3;i++){
    const y=3.067+(h-3.21)*(row+.49)/floors,b=z-(i+.55)*depth/3
    k.box(ink,x+j*w*.5,y,b,.089,1.182,.797)
    k.box('#528399',x+j*(w*.5+.072),y,b,.061,1.043,.651)
    k.box(trim,x+j*(w*.5+.09),y-.61,b,.202,.081,.831)
   }
  }
  for(let row=0;row<floors;row++)for(let i=0;i<cols;i++){
   const y=3.079+(h-3.21)*(row+.49)/floors,X=x+(i-(cols-1)/2)*(w-.283)/cols
   const pw=Math.min((w-.36)/cols*.665,1.179),ph=Math.min((h-3.16)/floors*.63,1.58)
   k.box(ink,X,y,z+.054,pw,ph,.129)
   const lit=r()<.35
   ;(lit?l:k).box(lit?'#cf9862':'#446b81',X,y,z+.146,pw-.1,ph-.109,.075)
   k.box(trim,X,y-ph*.5,z+.147,pw+.178,.098,.272)
   k.box(trim,X,y+ph*.5,z+.097,pw+.131,.102,.16)
   k.box(trim,X,y+.05,z+.201,pw,.055,.053)
   if((row+3*i)%5===0){
    k.box('#b26449',X,y-ph*.5+.081,z+.252,pw-.031,.18,.239)
    for(let n=0;n<4;n++){
     ball(leaves[n%3],X+pw*(n-1.5)*.223,y-ph*.5+.229,z+.256,.151)
     ball(n%2?gold:paper,X+pw*(n-1.5)*.223,y-ph*.5+.351,z+.32,.062)
    }
   }
  }
  for(let i=0;i<62;i++)k.box(i%3?brick:trim,x+r(-w*.47,w*.47),r(.528,h-.274),z+.008,r(.144,.334),.076,.016)
  k.box(ink,x,h-.052,Z,w+.125,.21,depth+.198)
  k.box(snow?paper:trim,x,h+.117,Z,w+.256,.184,depth+.302)
  k.box('#7e847d',x,h+.232,Z,w-.378,.06,depth-.465)
  for(let i=0;i<14;i++)k.box(trim,x+((i+.5)/14-.5)*w,h-.249,z+.166,.121,.187,.167)
  k.box(brick,x+.314*w,h+.489,Z-.849,.671,.876,.762)
  k.box(trim,x+.314*w,h+.997,Z-.849,.798,.144,.894)
 }
 function tank(x,y,z){
  for(const i of both)for(const j of both)k.box(ink,x+i*.569,y+.593,z+j*.569,.101,1.178,.106)
  k.cyl('#a76b4e',x,y+1.987,z,1.021,2.037,1.021,14)
  for(const j of [1.096,1.617,2.286,2.916])k.cyl('#5d4643',x,y+j,z,1.042,.069,1.043,14)
  k.cyl(iron,x,y+3.376,z,.031,.739,1.217,14)
 }
 function escape(x,z,n){
  for(let i=0;i<n;i++){
   const y=3.192+i*1.947
   k.box(ink,x,y,z+.549,2.693,.094,.912)
   k.box(iron,x,y+.683,z+.982,2.671,.059,.071)
   for(let j=0;j<10;j++)k.box(ink,x-1.259+j*.277,y+.34,z+.984,.043,.681,.044)
   if(i<n-1)for(let j of [.273,.762])k.beam(iron,[x-1.099,y,z+j],[x+1.096,y+1.944,z+j],.062)
  }
 }
 // A blocked building extends past the back walk limit, leaving a clear
 // interaction edge in front of its doors. Residents stand beside that edge.
 function doorStop(role,x,z,w,h=3.33,margin=.683,personSide=-1){
  const front=z+margin
  block(x,(-7.13+front)/2,w+.373,7.13+front)
  spot(role,x,Math.max(z+.21,front-.99),h,w-.208)
  const who={home:'host',food:'chef',shop:'keeper'}[role]
  if(who)local(who,x+personSide*w*.31,front+1.017,-personSide*.547)
 }
 function finish(){
  k.done(root);l.done(root,false,false,glow)
  area.update=(t=0,n=0,f={})=>{
   update(t,n,f)
   glow.emissiveIntensity=.16+1.26*n
   for(const run of motion)run(t,n,f)
  }
  return area
 }
 return {root,k,l,r,code,snow,season,leaves,motion,block,spot,local,ball,label,plaque,bulb,string,tree,shrub,lamp,bench,pot,stripe,door,pane,shell,tank,escape,doorStop,finish}
}

function terrain(d){
 const {root,k,l,r,code,leaves,snow,ball,shrub,lamp,bench,block,tree}=d
 const park=code==='cp',port=code==='si',tarmac=['mh','ts','bk','qn','bx'].includes(code)
 // Match the existing inner sidewalks, lake and harbor. The Staten Island
 // pier connects to the greenbelt via its original landing.
 if(park){
  k.box('#83bec8',0,-.61,-10.595,96,.68,12.288)
  for(const j of both){
   k.box(snow?'#e7f1ee':'#89bb55',j*27.386,-.09,5.473,36.1,.293,24.051)
   k.box('#debe90',j*19.36,.047,.311,17.726,.083,3.154)
   k.box(snow?'#e4f3ef':'#71a455',j*27.376,-.196,-11.486,36.144,.432,5.642)
   for(let i=0;i<14;i++)tree(j*(11.881+i*2.206),-10.656+r(-1.22,1.13),r(.77,1.628),i%4===0)
  }
 }else if(port){
  k.box('#449eaf',0,-1.031,1.28,103,.113,26)
  k.box('#81543c',-18.634,-.357,1.026,19.527,.608,11.375)
  for(let i=0;i<30;i++)for(let j=0;j<5;j++)k.box(['#bb794e','#dca970','#be8457'][Math.floor(r(0,3))],-10.852-j*3.89,-.073,-4.467+i*.377,3.866,.146,.362)
  for(let i=0;i<12;i++){
   const x=-9.842-i*1.554
   k.cyl('#7b5035',x,-.078,6.473,.141,1.423,.167,7)
   k.cyl('#efd397',x,.567,6.473,.168,.112,.167,7)
  }
  k.box('#926343',-18.55,.452,6.458,17.361,.085,.084)
  block(-18.5,-5.118,19.846,1.864)
  block(18.54,-5.277,20.49,2.319)
  k.box(snow?'#e1e9e3':'#82b453',19.925,-.208,5.462,14.14,.401,19.49)
  k.box(snow?'#e1e9e3':'#82b453',31.12,-.391,-7.283,12.754,.787,4.786)
  k.box('#dec092',19.889,.005,.929,19.97,.032,2.676)
  for(let i=0;i<12;i++)tree(r(25.906,36.218),r(-8.664,-6.189),r(.76,1.24),i%3===0)
  for(const [x,z] of [[10.63,-3.23],[12.633,-2.64],[11.532,.936],[12.1,4.51],[8.715,1.133]])block(x,z,1.082,1.118)
 }else{
  k.box('#626877',0,-.435,1.578,98,.457,34)
  for(const j of both){
   const cutoff={mh:19.992,ts:11.987,bk:26.43,qn:26.43,bx:9.837}[code]
   const colors=code==='ts'?['#75859b','#8793a5','#818b9e']:code==='bx'?['#d9bf9e','#e2c8a3','#d3b996']:['#d9c6ab','#e2d2be','#dacbbc']
   for(let x=cutoff;x<37;x+=1.482)for(let i=0;i<10;i++)k.box(colors[Math.floor(r(0,3))],j*(x+.741),-.062,5.533-1.367*i,1.466,.121,1.353)
   k.box('#dfcdb6',j*22,-.092,6.26,23,.213,.154)
   for(let i=0;i<7;i++)k.box('#f3e7c9',j*19.02,code==='bk'||code==='qn'?-.128:.002,6.719+i*.643,2.363,.026,.275)
   for(let i=0;i<4;i++){
    const x=j*(29.291+i*4.79),h=r(6.152,12.269),z=-10.794-r(.541,2.997)
    k.box(['#b46d54','#916053','#677b83','#c09468'][i],x,h*.5,z,4.775,h,5.661)
    k.box('#786967',x,h+.122,z,4.902,.266,5.856)
    for(let m=-1;m<=1;m++)for(let y=1;y<h-.48;y+=1.53)(r()<.28?l:k).box('#3d5366',x+m*1.406,y,z+2.858,.821,1.081,.08)
   }
  }
 }
 // Foreground landmarks stay low so the front doors are always visible.
 for(const j of both){
  if(!port||j>0){
   for(let i=0;i<3;i++){
    const x=j*(10.164+5.333*i),z=5.917
    if((code==='bk'||code==='qn')&&i===0||i===0&&code==='bx')continue
    if(i===1)bench(x,z-.143,park?pine:'#cc8445')
    else{
     k.box(park?'#788d42':'#b57455',x,.149,z,2.111,.311,.696)
     shrub(x,z,1.921,.276,.513)
     block(x,z,2.712,1.208)
    }
   }
   lamp(j*18.074,5.81,park?pine:iron)
   if(!(code==='si'&&j>0))tree(j*26.713,4.961,1.037,park)
  }
  for(let i=0;i<76;i++){
   const x=r(9,26)*j,z=r(-1.91,5.81)
   ball(snow?paper:leaves[i%4],x,.055+(park?.069:0),z,.045,.014,.088,i)
  }
 }
 if(code==='bk'||code==='qn'){
  for(const [x,z] of [[-10.54,4.082],[11.08,4.91],[20.163,2.131],[-21.471,1.99],[-9.32,5.76],[9.51,5.76]])block(x,z,1.243,1.083)
  if(code==='bk')block(9.425,-.76,1.122,1.118)
  else{block(-9.688,-.993,1.061,1.051);block(10.364,1.414,1.086,1.116)}
 }
 if(code==='bx'){
  for(const [x,z] of [[-10.93,-1.91],[-10.2,1.67],[-10.4,5.09],[9.81,-3.48],[11.32,.82],[11.39,6.12]])block(x,z,1.096,1.039)
 }
 if(tarmac)for(const j of both){
  // A pair of original neighborhood name blades mark the plaza entrances.
  const x=j*13.229,z=5.953
  lamp(x,z,ink,2.514)
  d.plaque(({mh:'2 AV',ts:'W 45 ST',qn:'MAIN ST',bk:'BEDFORD AV',bx:'E 161 ST'})[code],x,2.035,z+.092,1.781,.37,pine)
 }
 k.done(root,true,true)
}

function twinPanes(d,x,z,w,frame,c=glass){
 for(const j of both)d.pane(x+j*(w*.25+.356),z,w*.5-1.323,frame,c)
}

function midtown(d){
 const {k,l,root,ball,block,shell,pane,plaque,doorStop,door,spot,tree,pot,bulb,motion}=d
 // A prewar limestone entrance, copper-green canopy and photographer's windows.
 shell(-22.918,-3.988,7.134,10.254,'#c89465','#f5ddab',3,4)
 door(-22.918,-3.916,pine)
 for(const j of both){
  const x=-22.918+j*2.181
  pane(x,-3.919,1.631,ink,'#6e584c')
  for(let i=0;i<2;i++){
   const X=x+(i-.5)*.708
   k.box(paper,X,1.268,-3.72,.604,.884,.057)
   k.box('#597688',X,1.321,-3.673,.523,.698,.022)
   for(let f=0;f<4;f++)k.box('#e9c693',X-.197+f*.122,1.153,-3.657,.098,.18+.073*(f+i)%4,.02)
  }
  k.box('#efdbb7',-22.918+j,1.269,-3.91,.303,2.483,.327)
  k.cyl(gold,-22.918+j*1.354,1.108,-2.843,.041,2.21,.057,7)
  pot(x,-3.238,pine,.642)
 }
 k.box(pine,-22.918,2.44,-3.464,2.905,.168,1.404)
 plaque('EAST  60',-22.918,2.283,-2.762,2.991,.469,pine,'#ffe492')
 d.tank(-24.34,10.34,-6.231)
 doorStop('home',-22.918,-3.802,7.082,3.328,1.042)
 // Sidewalk florist with tiered galvanized buckets and fresh bouquets.
 shell(-16.403,-4.303,5.812,7.471,'#b9664d','#eabf95',2,3)
 twinPanes(d,-16.403,-4.152,5.688,pine,'#609b8c')
 door(-16.403,-4.095,'#277567')
 d.stripe(-16.403,-4.131,5.611,'#e6919c',1.198)
 plaque('EAST SIDE FLOWERS',-16.403,2.708,-4.103,5.427,.524,pine,'#ffe3cf')
 for(const j of both)for(let n=0;n<5;n++){
  const x=-16.403+j*(1.174+(n%3)*.622),z=n<3?-3.116:-3.727
  const h=n<3?.594:.84
  k.cyl('#528783',x,h*.5,z,.265,h,.194,9)
  k.cyl('#93c1af',x,h-.044,z,.289,.083,.291,9)
  for(let m=0;m<9;m++){
   const a=m*2.399,X=x+.228*sin(a),Z=z+.218*cos(a),y=h+.289+.069*(m%4)
   k.beam(pine,[x,h-.147,z],[X,y,Z],.018,.016,4)
   ball([gold,'#ff7e87',paper,'#c696dd','#ea514b'][n],X,y,Z,.122,.146,.119,a)
  }
 }
 doorStop('shop',-16.403,-4.01,5.703,3.388,1.532,1)
 // A corner newsstand with the stacks angled toward the sidewalk.
 const nx=-12.042,nz=1.828
 k.soft('#355962',nx,1.159,nz,3.448,2.27,1.442,.093)
 k.box(ink,nx,1.224,nz+.713,3.141,1.833,.111)
 for(let row=0;row<3;row++){
  k.box('#e6af65',nx,.465+row*.55,nz+.78,3.077,.078,.223)
  for(let i=0;i<8;i++){
   const X=nx+(i-3.5)*.375,Y=.741+row*.55
   k.box([paper,gold,tomato,aqua,'#cd7b9c'][(i+row)%5],X,Y,nz+.853,.332,.443,.059,0,-.15)
   k.box(ink,X,Y+.128,nz+.886,.269,.046,.044)
   ball(paper,X,Y-.032,nz+.901,.08,.088,.019)
  }
 }
 k.box('#598785',nx,2.372,nz,3.717,.203,1.785)
 plaque('NEWS   •   DAILY',nx,2.274,nz+.902,3.597,.426,iron)
 block(nx,nz,4.004,2.266);spot('work',nx,nz+.698,2.752,3.53)
 tree(-25.483,2.063,1.088)
 // Chrome corner lunch counter. A little rotating coffee cup sits above it.
 const x=17.383
 k.soft('#a3c6c4',x,1.473,-4.792,6.41,2.929,4.593,.244)
 k.soft('#e4ebe0',x,2.629,-4.739,6.688,.419,4.908,.172)
 for(let i=0;i<6;i++)k.box(i===3?tomato:paper,x,.118+i*.091,-2.481,6.264,.042,.088)
 for(const j of both)for(let i=0;i<3;i++){
  const X=x+j*(1.187+i*.777)
  k.box(ink,X,1.526,-2.469,.74,1.683,.09)
  k.box('#6d9fbb',X,1.507,-2.402,.66,1.511,.052)
  k.box('#e05242',X,.876,-2.361,.661,.306,.053)
  k.cyl(ink,X,1.908,-2.321,.018,.861,.018,5)
  l.cyl('#ffdc87',X,1.583,-2.321,.076,.227,.21,9)
 }
 door(x,-2.349,tomato)
 plaque('MOONLIGHT  DINER',x,2.655,-2.277,6.362,.523,tomato)
 for(let i=-6;i<=6;i++)bulb(x+i*.477,2.344,-2.267,'#fff4af',.063)
 const cup=group(root,x,3.32,-3.241),c=new Kit()
 c.cyl(paper,0,.342,0,.842,1.131,.57,18)
 c.cyl('#6e3b2c',0,.918,0,.786,.024,.792,18)
 c.cyl(tomato,0,.029,0,.644,.107,.629,18)
 c.cyl('#f2d396',0,-.226,0,1.214,.123,.921,18)
 c.draw(ring,paper,.815,.412,0,.43,.438,.738)
 c.done(cup)
 motion.push(t=>cup.rotation.y=.442*sin(t*1.381))
 doorStop('food',x,-2.359,6.364,3.663,.777,1)
 // Silver fan arches and glowing triangular setbacks above the observation terrace.
 const ax=24.02
 k.box('#d9c2a7',ax,2.171,-7.819,6.662,4.31,4.715)
 for(let i=0;i<6;i++){
  const w=5.358-i*.752,y=4.561+i*.871
  k.box(i%2?'#bbc9cb':'#97b0bb',ax,y,-7.877,w,1.028,3.552)
  for(let j=-2;j<=2;j++){
   const X=ax+j*w*.179
   l.cyl('#F7d989',X,y,-6.086,.022,.634,w*.075,3,0,0,PI/2)
   k.box(iron,X,y-.269,-6.048,w*.176,.055,.044)
  }
 }
 for(let i=-5;i<=5;i++)k.box(iron,ax+i*.539,2.441,-5.408,.189,3.451,.118)
 k.cyl('#d8e3df',ax,10.511,-7.875,.029,3.79,.36,9)
 for(let i=0;i<6;i++)k.box('#d8c1a2',ax,.102+i*.101,-3.826-i*.344,5.729,.201,1.426)
 plaque('EAST RIVER   •   SKYLINE',ax,.575,-3.183,4.891,.612,ink,gold)
 for(const j of both){
  const X=ax+j*1.764
  k.cyl(iron,X,1.248,-3.716,.097,1.457,.151,10)
  k.ball('#9daeb0',X,2.061,-3.716,.413,.405,.226)
  for(const a of both)k.cyl(ink,X+.152*a,2.148,-3.498,.086,.105,.086,8,PI/2)
 }
 doorStop('view',ax,-3.31,5.99,3.621,.684)
 tree(21.156,1.844,1.053)
 d.string(14.647,19.997,3.005,-1.75,.266)
}

function lakeside(d){
 const {k,l,root,tree,r,ball,spot,block,doorStop,door,plaque,shell,motion}=d
 // An Upper West Side naturalist's brownstone and tiny outdoor fern nursery.
 const x=-23.151
 shell(x,-3.893,6.712,7.819,'#995846','#eab887',2,4)
 door(x,-3.757,pine,paper,.559)
 twinPanes(d,x,-3.771,6.619,'#e0b583')
 for(let i=0;i<4;i++)k.box('#bb8463',x,.081+i*.137,-2.652-i*.284,2.241,.16,.444)
 for(const j of both){
  for(let i=0;i<4;i++)k.cyl(iron,x+1.028*j,.528+i*.14,-2.646-i*.284,.033,.942,.033,6)
  k.beam(iron,[x+1.028*j,.978,-2.641],[x+1.028*j,1.492,-3.657],.043)
  d.pot(x+2.151*j,-3.119,oak,.996)
 }
 plaque('PARK  WEST',x,2.767,-3.512,3.402,.432,pine)
 doorStop('home',x,-3.358,6.512,3.293,1.223)
 tree(-26.072,.953,.922,true)
 // High-wheel emblem and a row of colourful hire bicycles.
 const bx=-15.728
 k.box('#e5b96e',bx,1.337,-4.939,6.711,2.691,3.706)
 door(bx,-3.044,'#296869')
 twinPanes(d,bx,-3.02,6.645,iron)
 k.box('#216153',bx,2.957,-4.09,7.033,.167,2.694,0,.314)
 k.box('#337c69',bx,2.957,-6.25,7.033,.167,2.119,0,-.314)
 plaque('PARK  CYCLES',bx,2.52,-2.868,5.779,.527,pine)
 function bicycle(x,z,c){
  for(const j of both){
   k.draw(ring,ink,x+j*.66,.526,z,.459,.459,.553)
   for(let i=0;i<5;i++)k.box('#b5bfb0',x+j*.66,.526,z,.839,.023,.024,0,0,PI*i/5)
  }
  const pts=[[-.66,.526],[-.183,1.087],[.501,1.023],[-.03,.519],[-.66,.526]]
  for(let i=1;i<pts.length;i++)k.beam(c,[x+pts[i-1][0],pts[i-1][1],z],[x+pts[i][0],pts[i][1],z],.047)
  k.beam(c,[x-.033,.517,z],[x-.204,1.223,z],.048)
  k.beam(iron,[x+.659,.527,z],[x+.458,1.284,z],.046)
  k.box(ink,x-.245,1.24,z,.398,.101,.162)
  k.box(ink,x+.451,1.293,z,.118,.071,.643)
  k.box(honey,x+.712,1.093,z,.312,.298,.431)
 }
 bicycle(-17.72,-2.098,tomato);bicycle(-13.812,-2.096,aqua)
 doorStop('shop',bx,-2.837,6.657,3.243,1.385,1)
 for(const j of both)k.draw(ring,gold,bx+2.254*j,3.129,-3.025,.399,.399,.534)
 // The Ramble bird count board with a cardinal and birdhouse.
 const wx=-12.715
 for(const j of both)k.box(oak,wx+j*1.19,1.334,3.349,.16,2.632,.168)
 plaque('THE  RAMBLE',wx,2.245,3.389,3.102,.554,pine,paper)
 k.box('#ebd298',wx,1.349,3.341,2.259,1.359,.183)
 for(let i=0;i<3;i++){
  const X=wx-.658+i*.654
  ball([tomato,aqua,gold][i],X,1.43,3.461,.245,.182,.064)
  ball(ink,X+.172,1.518,3.477,.108)
  k.box(oak,X,1.017,3.456,.481,.061,.049)
 }
 const robin=group(root,wx-.61,2.609,3.312),bird=new Kit()
 bird.ball(tomato,0,.079,0,.206,.158,.166).ball('#e95238',.164,.177,0,.136)
 bird.ball(ink,.232,.218,.086,.029).beam(gold,[.244,.152,0],[.39,.169,0],.077,.013,6)
 bird.beam(wine,[-.092,.092,0],[-.436,.036,-.063],.104,.046)
 bird.done(robin)
 motion.push(t=>{robin.position.y=2.64+Math.max(0,sin(t*3.014))**8*.174;robin.rotation.y=.456*sin(t*1.85)})
 block(wx,3.36,3.396,1.051);spot('work',wx,3.493,2.992,3.137)
 // Lakeside tea room with an open wraparound timber colonnade.
 const tx=14.476
 k.box('#c2915d',tx,.102,-4.237,6.369,.174,4.697)
 for(let i=-2;i<=2;i++){
  for(const z of [-2.203,-6.092])k.box('#fcedbb',tx+i*1.451,1.295,z,.154,2.589,.151)
  k.box('#d79951',tx+i*1.451,2.537,-4.16,.14,.172,4.93)
 }
 k.box('#f2d292',tx,1.132,-5.737,5.983,2.294,.697)
 k.box('#428278',tx,1.476,-5.333,5.531,1.359,.107)
 for(const j of both){
  k.box('#286052',tx,3.063,-4.125+j*1.391,6.883,.196,3.061,0,j*.327)
  for(let i=0;i<11;i++)k.box('#4e8c73',tx-3.224+i*.646,3.176,-4.125+j*1.391,.076,.054,3.08,0,j*.327)
  k.cyl(paper,tx+j*1.503,.872,-2.989,.789,.097,.793,17)
  k.cyl(honey,tx+j*1.503,.516,-2.989,.113,.793,.194,8)
  k.ball(paper,tx+j*1.503,1.128,-2.989,.273,.216,.227)
  k.cyl('#a6483f',tx+j*1.503,1.345,-2.989,.108,.061,.153,8)
  k.beam(paper,[tx+j*1.503+.137,1.107,-2.989],[tx+j*1.503+.455,1.315,-2.989],.098,.062)
 }
 plaque('LAKESIDE   TEA',tx,2.396,-1.217,4.381,.471,pine)
 doorStop('food',tx,-2.062,6.429,3.289,.746)
 // A second crossing on the wooded shore. Fanned stone voussoirs flank the span.
 const ax=22.54
 k.box('#5daebe',ax,.077,-3.632,7.651,.053,5.721)
 for(let i=0;i<38;i++)k.box('#a5dfd4',ax+r(-3.294,3.389),.11,r(-5.463,-.889),r(.138,.756),.016,.036)
 for(let i=-14;i<=14;i++){
  const X=ax+i*.261,h=.514+1.519*(1-(i/14)**2)
  k.box('#ccab84',X,h,-3.614,.282,.443,2.245)
  for(const j of both){
   k.box('#eace9e',X,h+.214,-3.612+j*1.116,.269,.186,.189)
   if(i%2===0)k.cyl('#eddbaf',X,h+.673,-3.612+j*1.091,.088,.794,.104,7)
   k.box(paper,X,h+1.023,-3.612+j*1.116,.289,.099,.108)
  }
 }
 for(const j of both){
  const X=ax+j*3.127
  k.box('#b49875',X,.421,-3.614,1.214,1.308,2.452)
  d.lamp(X,-2.614,pine,2.573)
  d.shrub(X,-1.514,1.389,.12,.592)
 }
 doorStop('view',ax,-1.871,7.775,3.32,1.172)
 for(const [x,z] of [[-11.113,-1.869],[-20.081,3.393],[10.709,3.158],[19.156,3.147],[24.009,4.115]])tree(x,z,.943,true)
}

// Original Broadway posters for the music, costume and magic district.
function playbill(d,x,y,z,w,h,name,tone,accent,figure){
 const bg=canvas(396,540,(c,W,H)=>{
  c.fillStyle=tone;c.fillRect(0,0,W,H)
  c.strokeStyle=accent;c.lineWidth=5;c.strokeRect(12,12,W-24,H-24)
  for(let i=0;i<22;i++){
   const a=i*TAU/22
   c.beginPath();c.moveTo(198+109*cos(a),226+109*sin(a));c.lineTo(198+168*cos(a),226+168*sin(a));c.stroke()
  }
  c.fillStyle=accent;c.beginPath();c.arc(198,226,103,0,TAU);c.fill()
  c.textAlign='center';c.fillStyle=tone;c.font='900 139px Georgia,serif';c.fillText(figure,198,269,169)
  c.fillStyle=accent;c.font='900 62px Georgia,serif';c.fillText(name,198,448,336)
  c.font='700 24px sans-serif';c.fillText('B R O A D W A Y',198,503)
 })
 panel(d.root,bg,x,y,z,w,h,0,0,false)
}
function broadway(d){
 const {k,l,root,doorStop,pane,plaque,door,shell,bulb,motion}=d
 const pink='#ed457a',purple='#633873',mint='#97faf8'
 // A costumer hangs tomorrow's dresses in the garment district.
 shell(-23.716,-3.437,5.806,9.306,'#795777','#e4b2ae',3,3)
 door(-23.716,-3.294,wine)
 twinPanes(d,-23.716,-3.3,5.852,'#f4ccb3',purple)
 for(const j of both){
  const X=-23.716+j*1.845
  k.cyl(gold,X,1.225,-3.018,.027,1.948,.036,7)
  k.ball(paper,X,1.781,-3.018,.147,.174,.147)
  k.cyl(j<0?pink:mint,X,1.43,-3.008,.238,.448,.141,9)
  k.cyl(j<0?pink:mint,X,.953,-3.008,.141,.568,.464,11)
  k.cyl(gold,X,1.211,-2.995,.166,.077,.166,9)
 }
 plaque('THE  WARDROBE',-23.716,2.657,-3.19,5.361,.547,wine,'#ffd6a0')
 d.escape(-22.563,-3.397,3)
 doorStop('home',-23.716,-3.226,5.729,3.198,.717)
 // Rabbits, cards and a very tall top hat.
 const X=-18.059
 shell(X,-3.809,5.498,7.448,'#344362','#e8c17f',1,3)
 door(X,-3.699,purple)
 twinPanes(d,X,-3.746,5.552,ink,'#402c56')
 for(const j of both){
  for(let i=0;i<3;i++){
   const x=X+1.729*j+.219*(i-1)
   k.box(paper,x,1.295,-3.488+i*.041,.578,.857,.039,0,0,-.242*(i-1))
   k.box(i%2?ink:tomato,x,1.265,-3.465+i*.041,.174,.222,.018,0,0,.785)
  }
 }
 plaque('MAGIC  &  CO.',X,2.571,-3.394,5.306,.626,purple,'#f9d887')
 playbill(d,X,5.341,-3.596,4.874,4.291,'PRESTO!',purple,'#fff3ab','A')
 const magic=group(root,X,3.691,-2.687),rabbit=new Kit()
 rabbit.ball(paper,0,.446,0,.471,.472,.406)
 for(const j of both){
  rabbit.ball(paper,j*.247,1.078,0,.152,.519,.128,0,0,-.161*j)
  rabbit.ball('#f8b5b1',j*.265,1.092,.121,.081,.406,.032,0,0,-.161*j)
  rabbit.ball(ink,j*.159,.501,.376,.052)
 }
 rabbit.ball(pink,0,.383,.394,.058)
 rabbit.done(magic)
 k.cyl(ink,X,3.314,-2.687,.598,.7,.706,14).cyl(pink,X,3.442,-2.687,.674,.131,.681)
 k.cyl(ink,X,3.729,-2.687,.941,.123,.932,17)
 motion.push(t=>{magic.scale.y=.174+.822*(.5+.5*sin(t*1.952))})
 doorStop('shop',X,-3.663,5.513,3.812,.814,1)
 // Stage door built into the original line of playbills.
 k.box('#2d263b',-12.328,1.572,-4.005,4.301,3.14,.432)
 door(-12.328,-3.742,wine,'#e5b15e')
 plaque('STAGE  DOOR',-12.328,2.725,-3.711,3.991,.639,'#402944','#fff4bc')
 for(const j of both){
  for(let i=0;i<8;i++)bulb(-12.328+j*1.91,.364+i*.347,-3.591,'#ffe89e',.074)
  playbill(d,-12.328+j*1.294,1.357,-3.722,.846,1.342,j===1?'BLUE':'SUN',j===1?'#254267':'#a33962',paper,'B')
 }
 doorStop('work',-12.328,-3.712,5.722,3.466,.559)
 // Supper club, red velvet house curtains and an oversize brass saxophone.
 const sx=18.624
 shell(sx,-3.468,6.627,9.427,'#523558','#ba725d',3,4)
 playbill(d,sx,6.185,-3.071,5.877,5.884,'BLUE HOUR','#232653',mint,'J')
 twinPanes(d,sx,-3.247,6.65,'#5c333b','#862f46')
 door(sx,-3.191,ink,'#e6b44e')
 for(const j of both)for(let i=0;i<6;i++){
  k.cyl(i%2?'#912841':'#bd344b',sx+j*2.015+(i-2.5)*.276,1.448,-2.947,.138,1.64,.114,8)
 }
 k.box('#632646',sx,2.641,-2.436,6.568,.552,1.65)
 plaque('BLUE  HOUR   •   JAZZ',sx,2.665,-1.576,6.613,.712,'#382344','#ffce65')
 for(const j of both)for(let i=0;i<24;i++)bulb(sx+(i-11.5)*.267,2.671+j*.409,-1.571,'#ffe091',.062)
 const ax=sx+2.194
 k.beam(gold,[ax,4.072,-2.33],[ax+.306,6.261,-2.33],.179,.11)
 k.draw(ring,gold,ax-.315,4.096,-2.329,.379,.469,1.997)
 k.cyl(gold,ax-.621,4.765,-2.32,.396,.911,.154,9)
 k.cyl('#a55826',ax-.621,5.228,-2.32,.287,.045,.304,9)
 doorStop('food',sx,-2.881,6.64,3.712,.798)
 // Illuminated staircase, ticket windows and a running string of lights.
 const mx=24.75
 k.box('#202a46',mx,3.98,-5.729,5.444,7.991,3.834)
 playbill(d,mx,5.057,-3.746,5.127,5.664,'TONIGHT','#a21543','#ffeaa4','T')
 for(let i=0;i<6;i++){
  k.box('#c93341',mx,.125+i*.171,-.821-i*.352,5.312,.26,.411)
  l.box('#ff6f71',mx,.212+i*.171,-.607-i*.352,5.239,.046,.076)
 }
 for(const j of both){
  pane(mx+j*1.083,-3.487,1.809,pink,glass,1.806,1.429)
  k.beam(paper,[mx+j*2.532,.976,-.743],[mx+j*2.532,1.946,-2.901],.056)
 }
 plaque('SHOW  TICKETS',mx,2.751,-2.933,5.334,.683,tomato)
 const chase=group(root,mx,3.232,-2.877),m=new Kit()
 for(let i=-5;i<=5;i++)m.ball('#fff5a9',i*.456,0,0,.098,.098,.089,0,0,0,0)
 m.done(chase,false,false,new T.MeshBasicMaterial({vertexColors:true}))
 motion.push(t=>chase.position.x=mx+.216*sin(t*6))
 doorStop('view',mx,-1.451,5.48,3.499,1.121)
 for(const j of both){
  d.string(j<0?-25:10,j<0?-10:25,3.576,3.857,.829,[pink,mint,gold,paper])
  for(const x of [10,25]){k.cyl(iron,x*j,1.854,3.857,.051,3.702,.078,7);d.block(x*j,3.857,.66,.71)}
 }
}

function williamsburg(d){
 const {k,l,root,shell,door,plaque,doorStop,block,spot,ball,motion}=d
 // Original brownstone row turns into industrial live/work lofts.
 const hx=-24.778
 shell(hx,-4.662,5.193,7.786,'#a45135','#dfac7a',2,3)
 door(hx,-4.544,'#234859')
 twinPanes(d,hx,-4.52,5.236,ink)
 d.tank(hx+.391,7.931,-6.409)
 for(let i=0;i<3;i++)k.box('#724734',hx-2.18+i*.343,7.837,-7.615,.278,2.891,.344)
 plaque('FERRY  LOFTS',hx,2.693,-4.379,4.971,.481,'#27475a')
 for(const j of both){
  k.box(oak,hx+1.747*j,.527,-3.839,.963,1.037,.819)
  k.beam('#e7b672',[hx+1.747*j-.442,.085,-3.413],[hx+1.747*j+.436,.951,-3.413],.07)
 }
 doorStop('home',hx,-4.32,5.18,3.361,1.184,1)
 // Screen printing workshop. Drying line of hand-pulled posters.
 const px=-19.266
 twinPanes(d,px,-5.209,5.923,pine)
 door(px,-5.089,tomato)
 plaque('INK  &  THREAD',px,2.818,-4.942,5.711,.561,'#19585a','#ffe9ae')
 d.stripe(px,-5.106,5.931,'#da6441',1.343)
 const line=group(root,px,1.753,-3.938),poster=new Kit()
 for(let i=0;i<6;i++){
  const x=(i<3?i-3:i-2)*.748,c=[tomato,'#2d7282','#ffb746'][i%3]
  poster.box(paper,x,-.401,0,.665,.828,.041)
  poster.cyl(c,x,-.358,.027,.243,.053,.249,9,PI/2)
  poster.box('#314659',x,-.691,.053,.492,.066,.019)
  poster.box(oak,x,.03,.032,.084,.164,.027)
 }
 poster.done(line)
 k.box(iron,px,1.796,-3.936,5.803,.044,.051)
 for(const j of both)k.box(iron,px+j*2.846,.922,-3.92,.068,1.849,.078)
 motion.push(t=>line.rotation.x=.111*sin(t*1.85))
 doorStop('shop',px,-4.933,5.886,3.401,1.49)
 // Pop-up vinyl exchange, flip bins and three illustrated LP sleeves.
 const vx=-12.363,vz=-1.533
 for(const j of both){
  k.box(pine,vx+j*1.922,1.257,vz,.087,2.526,.092)
  k.box('#ab6945',vx+j*1.065,.571,vz+.136,1.98,1.193,1.339)
  for(let i=0;i<12;i++)k.box([ink,tomato,gold,paper,pine][i%5],vx+j*1.065,1.281,vz-.301+i*.082,1.726,.558,.066,0,-.258)
 }
 for(let i=0;i<3;i++){
  const X=vx+(i-1)*1.198
  k.box([gold,aqua,'#e77464'][i],X,1.136,vz+.891,1.093,1.095,.073)
  k.cyl(ink,X,1.136,vz+.94,.45,.084,.45,16,PI/2)
  k.cyl(paper,X,1.136,vz+1.007,.12,.061,.12,10,PI/2)
 }
 plaque('VINYL  FAIR',vx,2.333,vz+.046,4.224,.507,pine)
 block(vx,vz+.224,4.993,2.649);spot('work',vx,vz+.731,2.785,4.361)
 // A tile-lined wood oven and shaded sidewalk tables.
 const fx=15.346
 door(fx,-5.171,tomato)
 twinPanes(d,fx,-5.214,5.803,ink)
 d.stripe(fx,-5.076,6.163,tomato,1.264)
 plaque('WOOD  FIRE  PIZZA',fx,2.938,-4.989,5.986,.63,wine)
 const ox=fx+1.778
 k.box('#844231',ox,.571,-3.683,2.174,1.126,1.493)
 k.ball('#cf623e',ox,1.139,-3.636,1.085,.913,.798)
 k.cyl(ink,ox,1.522,-2.934,.614,.229,.621,13,PI/2)
 for(let i=-2;i<=2;i++)l.cyl(i%2?'#ffcd58':'#ff7724',ox+i*.181,1.309,-2.78,.023,.624-.143*Math.abs(i),.144,6)
 k.box('#f7d098',ox,1.122,-2.831,2.159,.133,.683)
 k.cyl('#723e30',ox,2.014,-3.646,.169,1.117,.191,9)
 k.cyl('#ebb775',fx-1.449,.942,-3.746,.893,.131,.894,16)
 k.cyl(iron,fx-1.449,.465,-3.746,.127,.941,.162,8)
 k.cyl('#d0753d',fx-1.449,1.059,-3.746,.691,.098,.689,12)
 k.cyl('#ffdb78',fx-1.449,1.124,-3.746,.596,.058,.595,12)
 for(let i=0;i<7;i++)ball(tomato,fx-1.449+.426*sin(i*.892),1.17,-3.746+.426*cos(i*.892),.106,.027,.106)
 doorStop('food',fx,-3.106,6.031,3.395,1.021,1)
 // East River transfer gantry, with a moving trolley above the river.
 const gx=23.516
 k.box('#64b9c3',gx,.01,-9.124,7.73,.038,14.975)
 for(let i=0;i<51;i++)k.box('#aae1df',gx+d.r(-3.74,3.69),.037,d.r(-8.18,-2.04),d.r(.22,.876),.021,.057)
 for(const j of both){
  const X=gx+j*2.89
  k.box('#a4704b',X,.236,-2.604,1.074,.586,2.062)
  for(const h of both){
   k.beam(iron,[X+.35*h,.349,-2.186],[X+.16*h,4.797,-2.186],.116)
   k.beam(iron,[X,.31,-3.673],[X,4.829,-2.263],.121)
  }
 }
 for(let i=-3;i<=3;i++){
  k.beam(iron,[gx+i*.958-.48,i%2?4.127:4.913,-2.18],[gx+i*.958+.48,i%2?4.913:4.127,-2.18],.052)
 }
 for(const y of [4.147,4.937])k.box(iron,gx,y,-2.228,7.194,.158,.36)
 const trolley=group(root,gx,4.106,-2.01),lift=new Kit()
 lift.box(gold,0,0,0,.838,.51,.607).cyl(ink,0,-.803,0,.034,1.524,.037,7)
 lift.draw(ring,iron,0,-1.596,0,.17,.171,.587);lift.done(trolley)
 motion.push(t=>trolley.position.x=gx+1.822*sin(t*.524))
 plaque('EAST  RIVER',gx,4.603,-1.956,4.182,.591,iron)
 for(let i=0;i<12;i++)k.box('#936743',gx-3.579+i*.646,.497,-1.782,.103,.951,.094)
 k.box('#e0a65d',gx,.961,-1.782,7.411,.095,.122)
 doorStop('view',gx,-2.121,7.571,4.865,.758)
 d.string(12.25,19.59,4.148,-2.41,.757)
 d.tree(-23.77,2.817,1.163)
}

function flushing(d){
 const {k,l,root,doorStop,block,spot,pane,door,shell,plaque,ball,motion}=d
 const vermilion='#c42e28',jade='#196056'
 function lantern(mesh,x,y,z,s=1){
  mesh.ball('#ed432b',x,y,z,s*.248,s*.341,s*.239)
  for(let j of both)mesh.cyl(gold,x,y+j*s*.294,z,s*.139,.091*s,s*.146,9)
  mesh.cyl(vermilion,x,y-.436*s,z,.029,.254*s,.051,7)
 }
 // The family's corner building with laundry lines on enclosed balconies.
 const x=-23.832
 shell(x,-2.586,6.313,8.603,'#b57058','#f3cb99',3,4,3.11)
 twinPanes(d,x,-2.552,6.26,jade)
 door(x,-2.448,jade)
 for(let i=0;i<3;i++){
  const y=3.119+i*1.8
  k.box('#e3c096',x,y,-2.092,5.612,.118,.974)
  k.box(iron,x,y+.694,-1.651,5.698,.074,.058)
  for(let n=0;n<14;n++)k.box(iron,x-2.711+n*.419,y+.31,-1.666,.049,.652,.042)
  for(let n=0;n<3;n++){
   const X=x+1.916-i*.947-n*.746
   k.box([gold,aqua,tomato][n],X,y+.586,-1.604,.573,.543,.046)
   k.box(paper,X,y+.671,-1.56,.575,.038,.041)
  }
 }
 for(const j of both)lantern(l,x+1.107*j,2.197,-1.854,1.024)
 plaque('福   •   MAIN  ST',x,2.594,-2.187,3.628,.556,vermilion)
 doorStop('home',x,-2.37,6.368,3.366,.755,1)
 // Lantern workshop. Lanterns sway under its green glazed tiles.
 const lx=-17.724
 k.box('#eda967',lx,1.326,-4.287,5.421,2.653,3.007)
 twinPanes(d,lx,-2.724,5.431,vermilion,'#794135')
 door(lx,-2.668,vermilion)
 k.box(jade,lx,2.496,-2.403,5.628,.134,1.515,0,.351)
 for(let i=0;i<23;i++)k.box('#4b9782',lx-2.704+i*.246,2.583,-2.394,.054,.079,1.572,0,.351)
 plaque('燈籠坊   LANTERNS',lx,2.877,-2.474,5.581,.526,vermilion,'#ffdc82')
 const glow=group(root,lx,2.249,-1.697),lanterns=new Kit()
 for(let j of both)for(let n=0;n<3;n++){
  const X=j*(1.09+n*.691)
  k.box(vermilion,lx+X,.99,-2.162,.055,1.998,.062)
  lantern(lanterns,X,-.536-(n%2)*.206,0,1.184)
  lantern(lanterns,X,-1.441,0,.821)
 }
 lanterns.done(glow,false,false,new T.MeshLambertMaterial({vertexColors:true,emissive:0xff5722,emissiveIntensity:.53}))
 motion.push(t=>glow.rotation.x=.16*sin(t*1.97))
 doorStop('shop',lx,-2.383,5.431,3.421,.994,-1)
 // Calligrapher's paper scroll stall with brushes on a rack.
 const bx=-12.348
 k.box('#a46041',bx,.662,-2.831,4.041,1.315,1.438)
 k.box('#f4d098',bx,1.344,-2.808,4.231,.125,1.567)
 for(let j of both)k.box(oak,bx+1.914*j,1.461,-3.486,.097,2.913,.11)
 plaque('書 法   •   INK',bx,2.861,-3.471,4.258,.531,jade)
 for(let i=0;i<4;i++){
  const X=bx+(i-1.5)*.861
  k.box(gold,X,2.491,-3.304,.893,.065,.125)
  d.label('春福平安'[i],X,2.039,-3.388,.753,.923,paper,ink)
  k.box(tomato,X+.217,1.671,-3.379,.099,.106,.045)
 }
 for(let i=0;i<5;i++){
  k.box(paper,bx-.852,1.423+i*.054,-2.523,1.298,.046,.821)
  k.beam(oak,[bx+1,1.67,-2.582],[bx+.68+i*.161,2.178,-2.559],.033)
 }
 k.cyl('#34547a',bx+1,1.602,-2.583,.173,.404,.21,9)
 block(bx,-3.063,4.73,2.717);spot('work',bx,-2.239,3.089,4.228)
 // A dim sum counter with bamboo steamers and a round red moon sign.
 const fx=14.923
 k.box('#e7aa70',fx,1.397,-4.426,7.019,2.807,3.007)
 twinPanes(d,fx,-2.857,6.987,jade)
 door(fx,-2.784,vermilion)
 for(let j of both){
  k.box(wine,fx+j*2.156,.55,-2.198,2.412,1.085,1.154)
  for(let i=0;i<3;i++){
   const X=fx+j*(1.396+i*.777)
   for(let n=0;n<=i;n++){
    k.cyl('#d68f49',X,1.193+n*.206,-2.113,.369,.211,.379,11)
    k.cyl('#ffd88d',X,1.256+n*.206,-2.113,.384,.071,.379,11)
   }
   for(let n=0;n<3;n++)ball(paper,X+.18*cos(n*2.094),1.383+i*.206,-2.113+.161*sin(n*2.094),.152,.169,.154)
  }
  lantern(l,fx+j*2.916,2.133,-1.886)
 }
 plaque('點心樓   DIM  SUM',fx,2.786,-2.541,6.889,.744,vermilion,'#ffdd87')
 d.stripe(fx,-2.584,6.978,jade,1.063,2.332,'#41816e')
 doorStop('food',fx,-2.166,7.014,3.468,.961,1)
 // Moon gate, tiled garden wall, stepping stones and small bamboo grove.
 const gx=22.937
 for(const j of both){
  k.box('#f7eccf',gx+j*2.512,1.613,-3.831,2.278,3.241,.56)
  k.box(jade,gx+j*2.519,3.271,-3.829,2.437,.159,.943)
  for(let i=0;i<10;i++)k.cyl('#287c6f',gx+j*(1.486+i*.228),3.354,-3.842,.077,1,.082,6,PI/2)
  for(let i=0;i<8;i++){
   const X=gx+j*(1.97+i*.196),h=d.r(2.643,4.631)
   k.cyl('#648644',X,h*.5,-3.117,.053,h,.067,6)
   for(let n=0;n<5;n++)ball(n%2?'#73a84a':'#b8c75b',X+j*.139,h-n*.496,-3.103,.254,.119,.089,n*.129)
  }
 }
 k.draw(ring,'#52675b',gx,1.712,-3.612,1.693,1.693,3.448)
 k.draw(ring,'#819272',gx,1.712,-3.336,1.633,1.633,1.334)
 for(let i=0;i<4;i++)k.box('#b8b6a2',gx,.076,-3.393+i*.487,1.544,.134,.434)
 doorStop('view',gx,-2.362,7.233,3.837,.666)
 d.string(11.036,25.131,4.209,-2.223,.614,[tomato,paper,gold])
 for(const X of [11.036,25.131])k.cyl(iron,X,2.158,-2.231,.041,4.316,.064,6)
}

function concourse(d){
 const {k,l,root,doorStop,door,shell,spot,plaque,ball,block,motion}=d
 const hot='#ed5537',navy='#203f62'
 const x=-23.904
 shell(x,-3.972,6.266,8.772,'#a44b3b','#ecb883',3,4)
 d.escape(x-1.51,-3.927,3)
 door(x,-3.868,navy)
 twinPanes(d,x,-3.863,6.113,ink)
 d.tank(x+1.631,8.97,-6.263)
 plaque('BEAT  HOUSE',x,2.666,-3.759,4.821,.54,navy,gold)
 for(const j of both){
  k.cyl(ink,x+j*1.915,1.282,-3.638,.708,.06,.698,18,PI/2)
  k.draw(ring,iron,x+j*1.915,1.282,-3.562,.561,.56,.202)
  k.cyl(hot,x+j*1.915,1.282,-3.556,.169,.052,.17,9,PI/2)
 }
 doorStop('home',x,-3.837,6.226,3.344,.734,1)
 // Bat racks and the oversized baseball high above the uniform shop.
 const sx=-18.23
 shell(sx,-3.628,5.051,5.745,'#bb7750','#eef1da',1,3)
 door(sx,-3.487,navy)
 twinPanes(d,sx,-3.461,5.049,navy)
 d.stripe(sx,-3.486,5.086,navy,1.184)
 plaque('161  •  SPORT',sx,2.66,-3.348,4.991,.557,tomato)
 k.ball(paper,sx,4.321,-3.346,1.052,1.044,.807)
 for(const j of both){
  for(let i=-5;i<=5;i++)k.box(tomato,sx+j*(.401+.0166*i*i),4.343+i*.143,-2.59-.012*i*i,.14,.046,.163,0,0,.401*j)
  k.box(tomato,sx+j*1.601,.47,-2.951,1.187,.922,.731)
  for(let i=0;i<4;i++){
   const X=sx+j*1.615+(i-1.5)*.249
   k.beam(i%2?honey:paper,[X,.792,-2.898],[X+(i-1.5)*.099,1.831,-2.881],.058,.111)
  }
 }
 doorStop('shop',sx,-3.239,5.011,3.413,1.028)
 // Painted stoop under a real iron escape on the original red-brick walk-up.
 const vx=-13.213
 door(vx,-5.086,hot,paper,1.024)
 for(let i=0;i<6;i++){
  k.box([aqua,hot,gold,pine,'#ef8643',wine][i],vx,.111+.181*i,-2.681-i*.366,3.052,.214,.41)
  for(let j=-4;j<=4;j++)k.box(paper,vx+j*.322,.117+i*.181,-2.467-i*.366,.107,.091,.052,0,0,PI*.25)
 }
 for(const j of both){
  k.beam(ink,[vx+j*1.398,1.049,-2.611],[vx+j*1.398,2.163,-4.97],.055)
  for(let i=0;i<8;i++)k.box(iron,vx+j*1.392,.621+.143*i,-2.71-i*.32,.054,.974,.056)
 }
 plaque('SOUTH  BRONX',vx,3.576,-4.282,3.791,.528,pine)
 doorStop('view',vx,-3.066,4.739,3.411,1.041)
 // A Caribbean lunch counter with scalloped awning and a pineapple blade.
 const fx=15.342
 k.box('#e68846',fx,1.543,-4.436,6.343,3.096,3.704)
 k.box(pine,fx,1.315,-2.479,5.927,1.786,.285)
 k.box('#4f3837',fx,1.47,-2.322,5.637,1.305,.148)
 d.stripe(fx,-2.367,6.691,'#00956c',1.223,2.35,'#ffcf46')
 plaque('ISLAND  KITCHEN',fx,2.857,-2.416,6.188,.798,'#b53529',paper)
 k.box(honey,fx,.757,-2.136,5.657,.659,.783)
 for(let i=-3;i<=3;i++){
  const X=fx+i*.714
  k.cyl('#d2d2c1',X,1.173,-1.976,.304,.176,.258,9)
  for(let j=0;j<5;j++)ball([gold,hot,pine,honey][(i+4)%4],X+.156*cos(j*1.256),1.276,-1.976+.151*sin(j*1.256),.127)
 }
 k.ball(gold,fx,3.923,-2.483,.555,.728,.542)
 for(let j=0;j<6;j++)k.beam(pine,[fx,4.474,-2.463],[fx+.579*sin(j*1.047),5.137,-2.463+.47*cos(j*1.047)],.192,.022)
 doorStop('food',fx,-2.19,6.416,3.913,.963)
 // Moving light bars, stacked speakers and a painted dance circle.
 const wx=23.136,wz=-.317
 k.box('#80494f',wx,1.951,-4.246,7.582,3.962,.54)
 for(let i=-5;i<=5;i++){
  k.box([hot,gold,aqua,pine,wine][(i+5)%5],wx+i*.574,1.965,-3.912,.498,3.736,.045,0,0,-.268)
 }
 plaque('BRONX   BREAKS',wx,2.631,-3.784,6.618,1.013,navy,gold)
 for(let j of both){
  const X=wx+j*2.85
  k.box(ink,X,1.271,-2.726,1.221,2.542,1.484)
  for(let i=0;i<2;i++){
   k.cyl(iron,X,.704+i*1.115,-1.967,.503,.091,.498,12,PI/2)
   k.cyl(ink,X,.704+i*1.115,-1.894,.429,.084,.43,12,PI/2)
   k.cyl(gold,X,.704+i*1.115,-1.834,.188,.039,.189,10,PI/2)
  }
  block(X,-2.53,1.884,2.471)
 }
 block(wx,-4.88,7.993,2.867)
 for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)k.box((i+j)%2?navy:'#efc688',wx+i*.885,.046,wz+j*.881,.876,.053,.873)
 k.draw(ring,tomato,wx,.097,wz,1.824,1.821,.234,-PI/2)
 for(let i=0;i<8;i++){
  const bar=group(root,wx-1.935+i*.55,.173,-3.667),b=new Kit()
  b.box(i%2?gold:aqua,0,.823,0,.383,1.641,.171)
  b.done(bar,false,false,new T.MeshBasicMaterial({vertexColors:true}))
  motion.push(t=>bar.scale.y=.646+.343*sin(i*2.567+t*5.31))
 }
 spot('work',wx,wz,1.171,4.735)
 d.tree(-21.841,2.159,1.244)
 d.string(12.585,26.865,4.231,-1.609,.677,[hot,gold,aqua])
}

function stGeorge(d){
 const {k,l,root,block,spot,ball,door,plaque,doorStop,bulb,motion}=d
 // Painted clapboard, gingerbread gable and a timber boatbuilder's porch.
 const hx=22.982,hz=-2.814,plank='#41898e'
 k.box(plank,hx,2.562,-4.936,6.52,5.161,4.223)
 for(let i=0;i<24;i++)k.box('#79a99e',hx,.163+i*.216,hz,6.422,.036,.069)
 for(const j of both){
  k.box('#405865',hx+j*1.811,5.926,-4.898,4.319,.206,4.872,0,0,-j*.514)
  k.box(paper,hx+j*1.811,5.926,-2.417,4.351,.183,.214,0,0,-j*.514)
  for(let i=0;i<8;i++)k.cyl('#ffd989',hx+j*(.256+i*.425),6.599-i*.237,-2.453,.142,.123,.136,8,PI/2)
 }
 for(let i=0;i<18;i++)k.box(plank,hx,5.137+i*.101,-4.892,6.557-i*.356,.115,4.238)
 for(let i=-1;i<=1;i++)d.pane(hx+1.92*i,hz+.057,1.167,paper,glass,4.025,1.489)
 k.cyl(paper,hx,5.723,hz+.098,.429,.197,.442,12,PI/2)
 k.cyl(glass,hx,5.723,hz+.235,.312,.116,.323,12,PI/2)
 door(hx,hz+.11,wine)
 twinPanes(d,hx,hz+.094,6.126,paper)
 k.box(honey,hx,.102,-2.244,6.661,.154,1.48)
 k.box('#476774',hx,2.62,-2.144,6.897,.151,1.766,0,.321)
 for(const j of both){
  for(const b of [1.015,3.058])k.cyl(paper,hx+j*b,1.234,-1.549,.102,2.272,.139,7)
  k.box(paper,hx+j*2.049,.911,-1.531,2.036,.097,.142)
  for(let i=0;i<8;i++)k.box('#e3ecda',hx+j*(1.182+i*.245),.516,-1.538,.077,.714,.093)
 }
 plaque('ST. GEORGE',hx,2.332,-1.305,2.762,.411,pine)
 doorStop('home',hx,-2.074,6.599,3.171,1.044)
 // Saltwater tackle and buoy shop.
 const tx=16.317
 k.box('#dfbd79',tx,1.496,-4.196,5.893,3.02,3.262)
 for(let i=0;i<26;i++)k.box(honey,tx-2.777+i*.222,1.47,-2.563,.041,2.907,.081)
 k.box('#366876',tx,3.137,-4.106,6.324,.22,3.776,0,.096)
 twinPanes(d,tx,-2.442,5.891,pine)
 door(tx,-2.386,tomato)
 plaque('BAIT   &   TACKLE',tx,2.587,-2.332,5.939,.589,ink,paper)
 for(const j of both){
  const X=tx+j*1.866
  k.box('#875232',X,.413,-1.997,1.553,.793,.689)
  for(let i=-2;i<=2;i++){
   const x=X+.291*i
   k.beam(iron,[x,.682,-1.916],[x+.14*i,2.695,-1.899],.042,.017,6)
   k.ball(i%2?paper:tomato,x,1.24+i*.116,-1.836,.116,.227,.116)
   k.cyl(i%2?tomato:gold,x,1.24+i*.116,-1.836,.121,.081,.121,8)
  }
 }
 doorStop('shop',tx,-2.26,5.893,3.326,1.024,1)
 // Pier-side clam bar with wood shingles, lobster pots and ceramic soup bowls.
 const fx=-14.369
 k.box('#e0dfc7',fx,1.437,-2.846,5.969,2.861,3.479)
 for(let i=0;i<14;i++)k.box('#c5b795',fx,.112+i*.201,-1.084,5.952,.055,.053)
 k.box('#23667b',fx,1.418,-1.004,5.621,1.952,.149)
 k.box('#4b3935',fx,1.561,-.896,5.197,1.464,.131)
 k.box(honey,fx,1.068,-.689,5.724,.152,.698)
 for(const j of both)k.box('#716258',fx,3.326,-2.805+j*.943,6.451,.196,2.227,0,j*.47)
 plaque('HARBOR  CHOWDER',fx,2.556,-.668,5.896,.664,'#bb4335')
 for(let i=-2;i<=2;i++){
  const X=fx+i*.907
  k.cyl(paper,X,1.288,-.61,.313,.311,.187,12)
  k.cyl('#eac984',X,1.444,-.61,.269,.042,.267,12)
  k.box('#acb8b5',X+.135,1.557,-.642,.041,.419,.027,0,0,-.492)
  bulb(X,2.147,-.553,'#ffcb79',.119)
 }
 for(const j of both){
  const X=fx+j*2.542
  k.draw(ring,tomato,X,1.592,-.614,.482,.482,1.429)
  for(let i=0;i<4;i++)k.box(paper,X+.476*sin(i*PI/2),1.592+.476*cos(i*PI/2),-.604,.184,.196,.187)
 }
 doorStop('food',fx,-.862,6.039,3.361,.932)
 // Slings lift a half-painted wooden launch out of its cradle.
 const wx=-23.177,wz=-1.83
 for(let j of both){
  const X=wx+j*3.134
  for(let i of both)k.beam(iron,[X,.031,wz+i*1.438],[X,4.751,wz],.131)
  k.box(gold,X,.13,wz,.486,.241,3.414)
  k.box(iron,X,4.748,wz,.621,.316,.617)
 }
 k.box(gold,wx,4.796,wz,7.12,.276,.571)
 plaque('MARINE  WORKS',wx,4.719,wz+.37,4.318,.563,ink)
 const launch=group(root,wx,1.399,wz),hull=new Kit()
 for(let i=0;i<7;i++)hull.box(i===5?tomato:i<2?'#153e58':paper,0,i*.134,0,4.248+i*.251,.148,1.139+i*.18)
 hull.box('#c58d54',0,.916,0,5.276,.085,1.873)
 hull.soft('#f6e6cf',.495,1.543,0,2.289,1.264,1.729,.113)
 hull.box(glass,.495,1.641,0,2.314,.536,1.778)
 for(let i=-1;i<=1;i++)hull.box(paper,.495+i*.991,1.641,0,.083,.614,1.783)
 hull.box('#366d7a',.513,2.212,0,2.499,.122,2.075)
 for(const j of both){
  hull.box('#ed983b',j*1.948,.451,0,.19,1.145,2.276)
  for(const a of both)k.beam('#422f2a',[wx+j*1.948,1.927,wz+a*1.113],[wx+j*1.948,4.818,wz],.038)
 }
 hull.done(launch)
 motion.push(t=>launch.position.y=1.329+.106*sin(t*1.434))
 for(let i=0;i<4;i++)k.box(oak,wx,.188+i*.206,wz,4.11,.189,1.455)
 doorStop('work',wx,-1.566,7.026,4.511,1.734)
 // A small harbor lookout with a pivoting brass telescope.
 const vx=-19.271,vz=4.966
 k.cyl('#b78357',vx,.115,vz,1.503,.252,1.629,12)
 k.cyl(iron,vx,1.029,vz,.147,1.616,.226,8)
 k.cyl(gold,vx,1.816,vz,.218,.163,.216,10)
 const scope=group(root,vx,1.971,vz),eye=new Kit()
 eye.cyl(honey,0,0,0,.203,1.331,.316,12,1.76)
 eye.cyl(gold,0,-.107,.548,.243,.187,.242,12,1.76)
 eye.cyl(ink,0,-.148,.675,.163,.117,.164,11,1.76)
 eye.cyl('#bee4da',0,-.164,.747,.112,.061,.113,11,1.76)
 eye.done(scope)
 motion.push(t=>scope.rotation.y=.587*sin(t*.818))
 block(vx,vz,3.276,2.721);spot('view',vx,vz,2.476,2.837)
 for(let x of [-26,-11.696])d.lamp(x,5.499)
 d.string(-26,-11.696,2.361,5.499,.355,[paper,gold,aqua])
}

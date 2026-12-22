import * as T from 'three'
import { Kit, group, rand, blob, canvas, panel, interp, PI, TAU } from './kit.js'

const ink=0x233e43, steel=0x476266, shade=0x523b39, dark=0x292a32, blue=0x2a6882
const oak=0xd88d4d, nut=0x8f4e32, cream=0xffefc6, stone=0xecbe93, mint=0x74c3a2
const red=0xed4a35, wine=0x943329, yellow=0xffb736, teal=0x126a62, green=0x619338
const half=PI/2, sin=Math.sin,cos=Math.cos
const hex=n=>'#'+n.toString(16).padStart(6,'0')
function disk(k,c,x,y,z,r,d=.045,n=16){k.cyl(c,x,y,z,r,d,r,n,half)}
function torus(k,c,x,y,z,r,girth,rx=0,ry=0,seg=16){
 k.draw(new T.TorusGeometry(r,girth,5,seg),c,x,y,z,1,1,1,rx,ry)
}
function label(d,text,x,y,z,w,h,bg,fg=cream,opts={}){
 const size=opts.res||512,high=Math.max(64,Math.round(size*h/w))
 const map=canvas(size,high,(c,u,v)=>{
  c.fillStyle=hex(bg);c.fillRect(0,0,u,v)
  if(opts.frame){
   c.strokeStyle=hex(fg);c.lineWidth=v*.028
   c.strokeRect(v*.062,v*.062,u-.124*v,v*.876)
  }
  c.fillStyle=hex(fg);c.textAlign='center';c.textBaseline='middle'
  c.font='900 '+v*(opts.scale||.69)+'px '+(opts.family||'"Arial Rounded MT Bold", "PingFang TC", sans-serif')
  c.fillText(text,u*.5,v*.542,u*.91)
 })
 const mesh=panel(opts.parent||d.root,map,x,y,z,w,h,opts.yaw||0,opts.pitch||0)
 mesh.material.emissiveMap=map;mesh.material.emissive.set(0xffffff)
 d.signs.push(mesh.material)
 return mesh
}
function mount(d,text,x,y,z,w,h,bg,fg=cream,opts={}){
 d.k.box(shade,x,y,z,w+.085,h+.085,.128)
 d.k.box(bg,x,y,z+.053,w+.05,h+.05,.086)
 return label(d,text,x,y,z+.101,w,h,bg,fg,opts)
}
function shades(d,x,z,w,l,opacity=.44){blob(d.root,x,z,w,l,opacity,.033)}
function lanternGlow(d){
 const pools=new Kit()
 const positions=d.q
  ? [[-5.99,-2.083,3,2.32],[-5.51,3.58,3.29,2.62],[-1.1,-1.29,2.91,2.19],[3,-1.29,2.91,2.32],[7.19,3.63,2.88,2.946]]
  : [[-6.95,-3.52,3.6,2.48],[-5.619,2.966,3.68,2.23],[6.291,-3.643,3.46,2.77],[6.344,4.886,2.689,1.939]]
 // Soft light pools without per-light shader costs. The common mesh fades in at dusk.
 for(const [x,z,a,b] of positions){
  for(const scale of [.48,.743,1]){
   const first=pools.c.length
   pools.draw(new T.CircleGeometry(1,20),0xffa13f,x,.036,z,a*scale,b*scale,1,-half)
   pools.c.fill(0,first+3)
  }
 }
 const material=new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:0,
  depthWrite:false,fog:false,blending:T.AdditiveBlending})
 const mesh=pools.done(d.root,false,false,material)
 d.motion.push((t,n)=>{mesh.visible=n>.001;material.opacity=n*.115})
}
function shrubs(d,x,z,w=1.6,h=.52,depth=.64){
 const {k,r,season}=d
 k.box(nut,x,h*.5,z,w,h,depth)
 k.box(oak,x,h-.026,z,w+.044,.132,depth+.025)
 for(let i=0;i<w*5;i++){
  let a=x+r(-w*.45,w*.45),b=z+r(-depth*.34,depth*.34),s=r(.136,.258)
  k.ball(season===3?0xe4ece3:[green,0x73aa4f,0x33784d][i%3],a,h+.088,b,s,s*1.31,s,0,0,0,0)
  if(i%2)k.ball([0xf77878,cream,yellow,0xd55335][season],a,h+s+.087,b,.103,.102,.104,0,0,0,0)
 }
}
function tree(d,x,z,s=1){
 const {k,r,season}=d
 const crown=[
  [0xff9b99,0xffb2a7,0xffd4bd,0xe68586],
  [0x6ba24b,0x92ba46,0x467c45,0x58953e],
  [0xcc522c,0xe6792c,0xf9ae2c,0xea5325],
  [0xabc4c3,0xe0ede7,0xf1f4ea,0x819ca5]
 ][season]
 k.cyl(0xc29d7c,x,.081,z,1.027*s,.166,1.04*s,10)
 k.cyl(nut,x,.177,z,.89*s,.077,.89*s,10)
 k.cyl(0x754535,x,1.55*s,z,.147*s,3.1*s,.251*s,9)
 for(let i=0;i<7;i++){
  const angle=i*TAU/7
  let a=x+cos(angle)*s,b=z+sin(angle)*s,y=(3.08+r(-.23,.37))*s
  k.beam(nut,[x,s*1.63,z],[a,y,b],s*.113,s*.074)
  for(let j=0;j<3;j++){
   let f=1-j*.4
   k.ball(crown[Math.floor(r(0,4))],x+(a-x)*f+r(-.375,.375)*s,y+j*.47*s,z+(b-z)*f+r(-.31,.31)*s,s*r(.68,.939),s*r(.574,.94),s*r(.66,.958))
  }
 }
 shades(d,x,z,3.27*s,3.12*s)
 if(Math.abs(x)<9.28&&z<6.9)d.block(x,z,1.85*s,1.82*s)
}
function lamp(d,x,z){
 const {k,light}=d
 k.cyl(ink,x,.159,z,.184,.318,.243)
 k.cyl(ink,x,1.804,z,.056,3.367,.092)
 for(let y of [.37,3.397])k.cyl(yellow,x,y,z,.124,.076)
 k.cyl(ink,x,3.529,z,.189,.134,.108,8)
 light.cyl(cream,x,3.775,z,.239,.412,.169,8)
 for(let i of [-1,1])for(let j of [-1,1])k.beam(ink,[x+.117*i,3.554,z+.117*j],[x+.162*i,4,z+.162*j],.019)
 k.cyl(ink,x,4.091,z,.066,.206,.325,8)
 k.ball(ink,x,4.204,z,.079)
 if(Math.abs(x)<8.5 && z<6.2)d.block(x,z,.39,.39)
}
function garland(d,a,b,count,drop,redSilk=false){
 const {k,light,amber}=d
 k.wire(ink,a,b,drop,.021,18)
 for(let n=0;n<count;n++){
  const [x,y,z]=interp(a,b,(n+.5)/count,drop)
  k.cyl(ink,x,y-.075,z,.035,.155,.035,6)
  if(redSilk && !(n%2)){
   amber.ball(red,x,y-.314,z,.199,.225,.202)
   for(const dy of [.202,-.202])k.cyl(yellow,x,y-.314+dy,z,.108,.05)
   k.cyl(red,x,y-.633,z,.028,.177,.051,7)
  }else light.ball(0xffde74,x,y-.195,z,.088,.117,.088)
 }
}
function pedestrianSquare(d){
 const {k,r,season,q}=d
 // Apron and curb keep the active plaza distinct from the moving car lane.
 k.box(0x62636a,0,-.32,4,58,.345,49)
 k.box(0xa78d76,0,-.151,-4.69,54,.241,21.84)
 const stonework=q?[0xdbb69a,0xe3b89c,0xd6ac92,0xe2b89e]:[0xd9c5ad,0xe2cbb3,0xd5bea9,0xd6c4b1]
 for(let j=0;j<10;j++)for(let i=-16;i<=16;i++){
  k.box(stonework[Math.floor(r(0,4))],i*1.65+(j%2)*.825,-.037,5.475-j*1.462,1.63,.072,1.442)
 }
 for(let x=-23;x<=23;x+=1.81)k.box(0xe5ceb1,x,-.104,6.245,1.795,.227,.184)
 for(let x=-22;x<=22;x+=3.4){
  k.box(cream,x,-.139,10.18,1.69,.019,.091)
  k.box(yellow,x,-.139,12.873,3.403,.019,.082)
 }
 const cross=q?-4.57:3.07
 for(let z=6.78;z<=13.82;z+=.735)k.box(0xf8ebce,cross,-.14,z,2.48,.022,.396)
 for(let x of [-6.81,8.24]){
  k.box(steel,x,-.129,6.64,1.19,.029,.566)
  for(let i=-4;i<=4;i++)k.box(dark,x+i*.111,-.109,6.64,.066,.026,.448)
 }
 for(let x of [-2.05,6.18]){
  k.cyl(steel,x,.004,4.99,.471,.018,.471,20)
  torus(k,ink,x,.014,4.99,.403,.015,half)
  for(let i=-2;i<=2;i++)k.box(ink,x,.018,4.99+i*.093,.517,.01,.03)
 }
 for(let j=0;j<149;j++){
  let x=r(-10,11),z=r(-4.58,6)
  if(Math.abs(x)>5||z>4.37||r()<.13){
   k.ball([0xffa19b,0x90b441,0xe38c25,0xe8f3fc][season],x,.013,z,.048,.011,.083,r(0,6),0,0,0)
  }
 }
 // Parked bike and a tree-lined edge at the bottom of the photo view.
 const bx=q?8.75:-5.88,bz=5.99
 for(let x of [bx-.603,bx+.603]){
  torus(k,dark,x,.392,bz,.356,.038)
  torus(k,cream,x,.392,bz,.296,.018)
  for(let i=0;i<4;i++)k.box(steel,x,.392,bz,.611,.018,.017,0,0,PI*i/4)
 }
 const frame=[[bx-.603,.392,bz],[bx-.124,.389,bz],[bx+.438,.85,bz],[bx-.255,.881,bz],[bx-.603,.392,bz]]
 for(let i=1;i<frame.length;i++)k.beam(teal,frame[i-1],frame[i],.043)
 k.beam(teal,frame[1],[bx-.313,1.026,bz],.045)
 k.beam(ink,[bx+.603,.389,bz],[bx+.384,1.141,bz],.042)
 k.box(nut,bx-.297,1.015,bz,.346,.091,.152)
 k.box(ink,bx+.37,1.139,bz,.071,.066,.586)
 k.box(oak,bx+.653,.936,bz,.349,.27,.422)
 d.block(bx,bz,2,.368)
 for(let [x,z,s] of [[-10.54,4.082,.83],[11.08,4.91,.84],[-10.41,12.2,1.07],[12.4,12.39,1.19],[20.163,2.131,.73],[-21.471,1.99,.77]])tree(d,x,z,s)
 for(const x of [-9.32,9.51])lamp(d,x,5.76)
 // Animated yellow cab. The two lanes run in opposite directions.
 for(const direction of [-1,1]){
  const taxi=group(d.root,0,-.145,direction===1?11.55:8.19),body=new Kit(),lights=new Kit()
  taxi.rotation.y=direction===1?0:PI
  const paint=direction===1?0xe87b45:0xffb422
  body.soft(paint,0,.606,0,4.69,.783,1.943,.194)
  body.soft(ink,-.187,1.113,0,2.764,.955,1.782,.24)
  body.soft(paint,-.19,1.573,0,2.512,.144,1.804,.063)
  body.soft(cream,-.19,1.778,0,.883,.33,.56,.082)
  for(let s of [-1,1]){
   body.box(paint,-.21,1.19,.89*s,.117,.694,.055)
   for(let x of [-1.498,1.498]){
    disk(body,dark,x,.38,.957*s,.38,.18)
    disk(body,stone,x,.38,1.064*s,.189,.031)
   }
   lights.box(cream,2.324,.698,s*.658,.076,.201,.37)
   body.box(red,-2.313,.712,s*.681,.079,.181,.358)
  }
  body.done(taxi);lights.done(taxi,false,false,d.glow)
  d.motion.push(t=>{taxi.position.x=direction*(((t*(direction>0?3.45:3.08)+(direction>0?35:44))%74)-37)})
 }
}
function subway(d,x,z){
 const {k,light,q}=d, tint=q?0x7730a7:0x176557,depth=q?2.66:2.63
 const back=z-depth/2,entry=z+depth/2,high=2.761
 k.box(ink,x,.027,z,2.67,.081,depth)
 for(let i=0;i<7;i++){
  const u=i/6
  // Subway stairs recede into a shaded opening, elevated stairs face the train.
  const h=q?.255+i*.299:.097-u*.078
  k.box(q?0xa9ad9d:[0x888981,0x777874,0x686962,0x555751,0x42433e,0x343a37,0x1e3131][i],x,.053+h/2,entry-.205-u*2.087,2.394,h,.356)
  if(q)k.box(cream,x,h+.047,entry-.036-u*2.087,2.389,.036,.046)
 }
 for(let side of [-1,1]){
  const a=x+side*1.274
  for(let f of [back,entry]){
   const h=f===entry?high:q?3.42:1.25
   k.cyl(tint,a,h/2,f,.079,h,.115)
   k.cyl(ink,a,.196,f,.163,.388)
  }
  for(let i=0;i<=10;i++){
   const u=i/10,h=1.043+(q?u*2.19:0)
   k.box(tint,a,h/2,entry-u*depth,.065,h,.055)
  }
  for(let h of [.37,1.035])k.beam(tint,[a,h,entry],[a,h+(q?2.19:0),back],.058)
  k.cyl(ink,a,high-.095,entry,.165,.166)
  light.ball(cream,a,high+.063,entry,.221)
  k.cyl(0x169058,a,high+.199,entry,.161,.155,.231,16)
  k.ball(0x169058,a,high+.25,entry,.173,.07,.173)
 }
 k.box(ink,x,2.164,entry,2.64,.686,.153)
 k.box(cream,x,2.455,entry+.084,2.586,.03,.029)
 label(d,q?'Main St':'Bedford Av',x-.301,2.15,entry+.089,1.903,.471,ink,0xffffff)
 disk(k,q?0x8135bf:0x939a9d,x+.942,2.138,entry+.114,.269,.061)
 label(d,q?'7':'L',x+.942,2.138,entry+.15,.328,.366,q?0x8135bf:0x939a9d,0xffffff,{res:128,scale:.903})
 if(!q){
  k.box(tint,x,.99,back,2.53,.123,.109)
  for(let i=-5;i<=5;i++)k.box(tint,x+i*.219,.49,back,.055,.98,.063)
 }
 shades(d,x,z,4.39,3.85)
 d.block(x,z,2.75,depth)
 d.spot(q?'seven':'metroBK',x,z+.763,3.07,3.13)
}
function canopy(k,x,y,z,w,stripes,tint,reach=.946,startColor=cream){
 for(let i=0;i<stripes;i++){
  const width=w/stripes,a=x-w/2+(i+.5)*width,c=i%2?tint:startColor
  k.box(c,a,y+.146,z-reach*.5,width+.004,.062,Math.hypot(reach,.39),0,Math.atan(.39/reach))
  k.box(c,a,y-.097,z,width+.005,.182,.092)
  k.ball(c,a,y-.177,z,width*.505,.088,.053)
 }
}
function mug(k,x,y,z,c=cream){
 k.cyl(c,x,y+.128,z,.122,.242,.093)
 k.cyl(nut,x,y+.252,z,.098,.014)
 torus(k,c,x+.128,y+.138,z,.069,.023)
}
function chair(k,x,z,a,c){
 const dx=sin(a),dz=cos(a)
 k.cyl(c,x,.509,z,.339,.093,.339,12)
 for(let i of [-1,1]){
  k.beam(ink,[x+.216*i*dz-.22*dx,0,z-.216*i*dx-.22*dz],[x+.216*i*dz+.22*dx,.474,z-.216*i*dx+.22*dz],.033)
  k.beam(ink,[x+.216*i*dz+.22*dx,0,z-.216*i*dx+.22*dz],[x+.216*i*dz-.22*dx,.474,z-.216*i*dx-.22*dz],.033)
  k.box(ink,x+.219*i*dz+.241*dx,.789,z-.219*i*dx+.241*dz,.058,.523,.057,a)
 }
 k.box(c,x+.263*dx,1.025,z+.263*dz,.629,.194,.063,a)
}
function table(d,x,z,c=teal){
 const {k}=d
 k.cyl(ink,x,.086,z,.298,.122,.392)
 k.cyl(ink,x,.418,z,.072,.836)
 k.cyl(c,x,.823,z,.621,.117,.621,20)
 k.cyl(cream,x,.886,z,.58,.03,.58,20)
 mug(k,x-.275,.895,z+.056,red)
 mug(k,x+.28,.895,z-.138,c)
 chair(k,x-1,z+.176,-1.29,c);chair(k,x+1,z-.246,1.794,c)
 shades(d,x,z,3.458,2.112)
 d.block(x,z,2.648,1.089)
}

function windowBay(d,x,y,z,c=stone,w=1.1){
 const {k,r,glass}=d
 k.box(shade,x,y,z,w+.118,1.588,.145)
 ;(r()>.52?glass:k).box(r()>.45?0x457482:0x3e5266,x,y,z+.087,w-.083,1.394,.077)
 k.box(c,x,y+.819,z+.125,w+.314,.166,.268)
 k.box(c,x,y-.826,z+.117,w+.244,.129,.319)
 k.box(c,x,y+.079,z+.142,w,.061,.045)
 k.box(shade,x,y,z+.134,.05,1.455,.052)
 if(r()>.7){
  k.box(0xc4b5a0,x,y-.43,z+.358,.81,.38,.631)
  for(let j=0;j<3;j++)k.box(ink,x,y-.55+j*.113,z+.689,.608,.055,.024)
 }
}
function brownstone(d,x,w,z,h,c,stoop=0,escape=false){
 const {k,r,season}=d
 k.box(c,x,h/2,z-2.893,w,h,5.786)
 k.box(nut,x,.356,z,w,.652,.124)
 k.box(shade,x,h-.191,z,w+.072,.222,.393)
 k.box(0x715548,x,h,z-2.78,w+.162,.265,6.22)
 k.box(0xaa9785,x,h+.197,z-2.74,w+.236,.161,6.231)
 const trim=stoop>0?0xd99a6a:stone
 for(let i=-w/2+.129;i<w/2;i+=.394)k.box(trim,x+i,h-.356,z+.146,.143,.23,.264)
 for(let i=0;i<w*h*1.7;i++){
  const a=r(-w*.5+.2,w*.5-.2),y=.144+.184*Math.floor(r(0,h/.188-1))
  k.box(i%2?0xb05a42:0xd98759,x+a,y,z+.014,r(.253,.391),.118,.042)
 }
 const columns=Math.max(2,Math.floor(w/1.574))
 for(let i=0;i<columns;i++){
  const a=x-w/2+(i+.5)*w/columns
  windowBay(d,a,stoop?4.07:4.92,z+.05,trim)
  if(h>7.08)windowBay(d,a,stoop?6.18:6.94,z+.05,trim)
 }
 if(escape){
  const w1=w-.318
  for(const y of [3.09,5.239]){
   k.box(ink,x,y,z+.579,w1,.117,1.131)
   k.box(ink,x,y+.796,z+1.107,w1,.069,.074)
   for(let a=-w1*.5;a<=w1*.5;a+=.286)k.box(ink,x+a,y+.414,z+1.101,.041,.795,.039)
   for(let s of [-1,1]){
    k.box(ink,x+s*(w1/2),y+.796,z+.554,.061,.076,1.123)
    k.beam(ink,[x+s*w1*.402,y-.576,z+.073],[x+s*w1*.401,y-.018,z+1.01],.047)
   }
  }
  for(let s of [-1,1])k.beam(ink,[x-1.012,3.081,z+.45+s*.295],[x+1.101,5.241,z+.45+s*.295],.047)
  for(let i=0;i<10;i++)k.box(ink,x-1.01+i*.227,3.083+i*.231,z+.456,.23,.055,.605)
 }
 if(stoop){
  const dir=stoop>0?1:-1,door=x+dir*.92
  const accent=dir>0?0x0b605f:0x774037
  k.box(trim,door,1.828,z+.092,1.574,2.16,.299)
  k.box(accent,door,1.815,z+.229,1.258,2.103,.15)
  k.box(ink,door,2.19,z+.317,.985,.941,.042)
  for(let side of [-1,1]){
   k.box(brassTone,door+side*.234,2.194,z+.341,.383,.805,.025)
   k.box(shade,door+side*.247,1.26,z+.314,.394,.546,.045)
   k.box(accent,door+side*.247,1.261,z+.358,.325,.481,.032)
  }
  k.ball(yellow,door+.478,1.675,z+.369,.066)
  k.box(trim,door,2.938,z+.117,1.814,.211,.477)
  windowBay(d,x-dir*.865,1.661,z+.055,trim,1.19)
  for(let i=0;i<5;i++){
   const h=.901-i*.172
   k.box(0x8c5b48,door,h/2,z+.467+i*.35,1.733,h,.443)
   k.box(trim,door,h,z+.461+i*.35,1.8,.067,.458)
  }
  for(let s of [-1,1]){
   const a=door+s*.832
   k.beam(ink,[a,1.822,z+.253],[a,.888,z+2.061],.049)
   for(let j=0;j<6;j++)k.cyl(ink,a,1.321-j*.17,z+.321+j*.33,.043,.966)
   k.ball(ink,a,.893,z+2.012,.082)
  }
  shrubs(d,x-dir*.89,z+.561,1.41)
  d.block(door,z+1.074,1.823,2.103)
  d.block(x-dir*.885,z+.511,1.443,.756)
 }
 if(season===3)k.box(0xe8f0ea,x,h+.312,z-.361,w+.13,.109,1.15)
}
const brassTone=0xd3873a
function pizzaPie(k,x,y,z){
 k.cyl(oak,x,y,z,.421,.066,.417,22)
 k.cyl(red,x,y+.042,z,.381,.033,.381,22)
 k.cyl(0xffcb4d,x,y+.065,z,.359,.029,.359,22)
 for(let i=0;i<7;i++)k.cyl(wine,x+.248*sin(TAU*i/7),y+.087,z+.247*cos(TAU*i/7),.067,.022,.067,8)
 k.cyl(red,x,y+.092,z,.073,.034)
}
function storefront(d,x,z,isPizza){
 const {k,glass,light}=d
 const wall=isPizza?0xa73628:teal,front=isPizza?0x25543a:0x2a8a7d,accent=isPizza?red:0x3c9080
 k.box(wall,x,1.858,z+.11,4.605,3.657,.229)
 for(let side of [-1,1])k.box(front,x+side*2.26,1.831,z+.264,.219,3.664,.241)
 k.box(shade,x,1.812,z+.201,4.219,1.931,.13)
 glass.box(0xc58847,x,1.85,z+.26,4.121,1.759,.122)
 for(let i=0;i<4;i++)k.box(ink,x-2.062+i*1.379,1.809,z+.352,.049,1.892,.081)
 k.box(front,x,.504,z+.291,4.286,1.018,.308)
 for(let i=0;i<12;i++)k.box(wall,x-1.99+i*.357,.515,z+.452,.282,.818,.046)
 k.box(cream,x,1.045,z+.478,4.36,.121,.827)
 for(let i=-1;i<=1;i++){
  k.cyl(ink,x+i,2.14,z+.419,.023,.637)
  light.ball(cream,x+i,1.81,z+.411,.134)
  k.cyl(wall,x+i,1.923,z+.435,.073,.169,.228)
 }
 if(isPizza){
  pizzaPie(k,x+.549,1.14,z+.612)
  pizzaPie(k,x-.539,1.14,z+.612)
  for(let i=0;i<4;i++)k.box(i%2?cream:stone,x+1.58,1.177+i*.122,z+.553,.75,.112,.641)
  for(let i=0;i<3;i++)k.cyl(i%2?red:teal,x-1.779+i*.18,1.359,z+.64,.062,.493,.086)
  d.spot('pizza',x,z+.89,3.88,4.6)
 }else{
  k.soft(ink,x-1.236,1.389,z+.615,.962,.616,.45,.053)
  k.box(mint,x-1.236,1.574,z+.845,1.006,.235,.081)
  for(let i=-1;i<=1;i++)disk(k,honeyTone,x-1.236+i*.25,1.571,z+.901,.055)
  for(let i=0;i<3;i++)mug(k,x-.433+i*.383,1.114,z+.69,i===1?red:cream)
  for(let i=0;i<7;i++)k.ball(oak,x+.957+i%4*.281,1.204+(i>3?.157:0),z+.644,.165,.093,.117)
  d.spot('cafe',x,z+1.087,3.733,4.6)
 }
 canopy(k,x,2.624,z+1.273,4.664,13,accent,1.082)
 k.box(front,x,3.393,z+.25,4.677,.838,.323)
 mount(d,isPizza?'SLICE  •  PIZZA':'SUNDAY CAFÉ',x,3.42,z+.465,4.41,.693,wall,cream,{frame:true,scale:.739})
 d.block(x,z+.513,4.591,.97)
 shades(d,x,z+.212,5.913,2.684)
}
const honeyTone=0xf7be59
function fleaMarket(d,x,z){
 const {k}=d
 for(let s of [-1,1])for(let a of [-1,1])k.box(nut,x+1.923*s,1.24,z+.758*a,.095,2.48,.103)
 for(let s of [-1,1])canopy(k,x,2.407,z+.941*s,4.301,11,yellow,s*.96)
 k.box(0xe2a041,x,2.753,z,4.39,.136,.141)
 mount(d,'FLEA  •  VINYL',x,2.428,z+.989,2.81,.437,teal,cream)
 k.box(0xd79251,x,.471,z+.482,3.819,.947,.701)
 k.box(cream,x,.926,z+.485,4.179,.122,1.213)
 k.box(red,x-.997,.48,z+.859,1.196,.821,.081)
 for(let i=-1;i<=1;i++)k.box(cream,x-.997+i*.33,.48,z+.902,.08,.811,.015)
 // A wooden bin of LPs, vintage camera and a rack of jackets.
 k.box(oak,x+.941,1.15,z+.48,1.635,.331,.871)
 for(let i=0;i<3;i++){
  const a=x+.396+i*.558
  k.box([red,teal,0x4878a3][i],a,1.468,z+.373,.525,.563,.125)
  disk(k,dark,a,1.473,z+.483,.213)
  disk(k,[yellow,red,mint][i],a,1.473,z+.515,.071)
 }
 k.soft(ink,x-.299,1.176,z+.597,.546,.343,.302,.048)
 k.box(steel,x-.299,1.347,z+.597,.593,.092,.314)
 disk(k,cream,x-.313,1.177,z+.78,.123,.11)
 disk(k,ink,x-.313,1.177,z+.856,.097,.062)
 k.box(ink,x-.97,2.016,z-.371,1.566,.06,.055)
 for(let i=0;i<4;i++){
  let a=x-1.627+.359*i,c=[mint,red,blue,0xffcc61][i]
  k.cyl(ink,a,1.935,z-.371,.016,.167)
  k.soft(c,a,1.492,z-.364,.355,.721,.222,.065)
  k.box(c,a,1.742,z-.345,.517,.236,.189)
  k.ball(cream,a,1.848,z-.253,.069,.067,.034)
 }
 for(let j=0;j<3;j++)k.box([0x5e8269,0xe59957,0xb14836][j],x-1.428,1.065+j*.101,z+.562,.589,.097,.551,j*.12)
 k.cyl(yellow,x-.927,1.139,z+.604,.079,.324,.143)
 d.block(x,z,4.162,1.762);d.spot('flea',x,z+.53,2.937,4.4);shades(d,x,z,5.72,3.1)
}
function band(d,x,z){
 const {k}=d
 for(let i=-3;i<=3;i++)k.box(i%2?oak:0xebac69,x,.102,z+.249*i,4.197,.205,.242)
 k.box(nut,x,.144,z+.864,4.235,.188,.067)
 // Kick, tom and twin cymbals.
 disk(k,wine,x,.799,z,.594,.741,24)
 disk(k,cream,x,.795,z+.398,.552,.081,24)
 torus(k,ink,x,.795,z+.462,.56,.036)
 disk(k,ink,x,.799,z+.444,.288,.034)
 disk(k,red,x,.799,z+.476,.124,.032)
 for(let s of [-1,1]){
  const a=x+s*.628,b=x+s*.98
  k.cyl(ink,a,.724,z-.274,.033,.991)
  k.cyl(red,a,1.142,z-.274,.315,.442)
  for(let y of [.938,1.373])k.cyl(cream,a,y,z-.275,.33,.067)
  const h=s===1?1.619:1.789
  k.cyl(ink,b,h*.5,z-.42,.027,h)
  k.cyl(yellow,b,h,z-.42,.141,.113,.447,17,0,s*.134)
  k.ball(ink,b,h+.063,z-.42,.061)
 }
 k.soft(dark,x-1.598,.615,z+.128,.852,.784,.605,.061)
 k.box(steel,x-1.598,.576,z+.439,.719,.526,.041)
 for(let j=-2;j<=2;j++)disk(k,stone,x-1.593+j*.125,.929,z+.443,.032)
 // A little hollow-body guitar leaning in its stand.
 let a=x+1.374
 k.ball(0xbd532a,a,.663,z+.289,.369,.409,.175)
 k.ball(oak,a+.09,.986,z+.289,.273,.279,.15)
 k.box(nut,a+.244,1.444,z+.342,.124,1.037,.102,0,0,-.328)
 k.box(oak,a+.411,1.969,z+.352,.18,.311,.106,0,0,-.333)
 for(let i=0;i<3;i++)k.box(cream,a+.36+i*.031,1.869+i*.085,z+.355,.246,.038,.057,0,0,-.326)
 disk(k,shade,a+.039,.818,z+.456,.138)
 for(let i=-1;i<=1;i++)k.beam(cream,[a-.029+i*.026,.536,z+.487],[a+.418+i*.026,1.981,z+.421],.006)
 k.cyl(ink,x-.82,.221,z+.639,.22,.078)
 k.cyl(ink,x-.82,1.017,z+.639,.027,1.624)
 k.beam(ink,[x-.82,1.829,z+.639],[x-.51,2.106,z+.461],.026)
 k.ball(steel,x-.502,2.109,z+.447,.087,.107,.079)
 d.block(x,z,4.169,1.739);d.spot('band',x,z+.21,2.175,4.11);shades(d,x,z,5.27,2.878)
}
function hydrant(d,x,z){
 const {k}=d
 k.cyl(red,x,.463,z,.231,.905,.259)
 for(let h of [.077,.814])k.cyl(wine,x,h,z,.291,.1)
 k.ball(red,x,.907,z,.254,.146,.252)
 k.cyl(steel,x,1.067,z,.099,.106,.105,6)
 for(const sign of [-1,1])k.beam(red,[x,.546,z],[x+.382*sign,.546,z],.139,.172)
 disk(k,ink,x,.534,z+.271,.157,.192)
 disk(k,steel,x,.534,z+.387,.087,.083,6)
 d.block(x,z,.743,.662);d.spot('hydrant',x,z,1.12,1.036);shades(d,x,z,1.274,1)
 const jet=group(d.root,x-.362,.546,z),drops=[]
 const spray=new Kit()
 for(let i=0;i<17;i++){
  const u=i/17,v=(i+1)/17
  spray.beam(0x8ad6f1,[-2.457*u,u*(4.267-4.764*u),0],[-2.457*v,v*(4.267-4.764*v),0],.077-.044*u,.077-.044*v)
 }
 spray.done(jet,false)
 for(let i=0;i<18;i++){
  const g=group(jet)
  spray.ball(i%2?0x8adeff:0xe2f9fc,0,0,0,.061,.104,.061,0,0,0,0)
  spray.done(g,false);drops.push(g)
 }
 jet.visible=false
 d.motion.push((t,n,f)=>{
  jet.visible=!!f.splash
  if(jet.visible)drops.forEach((p,i)=>{
   const a=(i/18+t*1.186)%1
   p.position.set(-a*(2.32+.447*sin(i*3.33)),a*((4.379+.996*cos(i*7))*(1-a)-.482),a*.573*sin(i*5))
   p.rotation.z=2.61-a*2.031
  })
 })
}
function brooklyn(d){
 const z=-5.464
 const configs=[
  [-19.1,6.2,6.32,0xbb6246],[-13.1,5.8,7.36,0xbc734b],[-7.44,5.54,6.54,0xd47551],
  [-2.364,4.63,7.59,0xb65d41,-1,true],[1.708,3.551,7.492,0x9a4538,1],
  [5.914,4.866,6.419,0xe39555],[10.84,4.986,7.428,0xaf664d,-1,true],[16.41,6.16,6.877,0xbc6a54]
 ]
 for(const [x,w,h,c,step,escape] of configs)brownstone(d,x,w,z,h,c,step,escape)
 d.block(0,z-1.14,32,2.477)
 storefront(d,-7.189,z,false);storefront(d,5.887,z,true)
 table(d,-6.648,-2.309)
 tree(d,-9.13,-.749,.931);tree(d,9.425,-.76,.941)
 garland(d,[-8.08,3.947,-3.616],[-3.857,2.633,1.412],9,.325)
 d.k.cyl(ink,-8.08,1.992,-3.616,.037,3.947)
 fleaMarket(d,-5.67,2.216);band(d,1.25,-1.909);hydrant(d,1.48,4.78)
 subway(d,6.359,3.033)
 d.locals.push({kind:'mina',x:-3.137,z:-.719,yaw:1.14},{kind:'theo',x:4.153,z:.184,yaw:-1.426},{kind:'cat',x:-1.412,z:-3.364,yaw:.344})
 d.spawn={x:-.693,z:1.514}
}

function sevenLine(d){
 const {root,k}=d, purple=0x8134b0,railZ=-7.332
 // Spandrels, steel lattice and wood ties underneath the Flushing Line.
 k.box(ink,0,3.371,railZ,57,.546,2.886)
 for(let s of [-1,1]){
  k.box(steel,0,3.124,railZ+s*1.429,57,.122,.186)
  k.box(steel,0,3.654,railZ+s*1.425,57,.13,.18)
  k.box(0x898886,0,3.766,railZ+s*.698,57,.129,.141)
 }
 for(let i=-27;i<=27;i++){
  k.box(steel,i,3.376,railZ+1.467,.089,.472,.118)
  k.box(0x705e56,i,3.71,railZ,.186,.086,2.13)
 }
 for(let i=-4;i<=4;i++){
  const x=1.319+5.751*i
  k.box(steel,x,1.557,-6.319,.403,3.111,.715)
  k.box(ink,x,.231,-6.319,.571,.462,.973)
  for(let s of [-1,1]){
   k.beam(steel,[x,1.786,-6.137],[x+1.492*s,3.19,-6.141],.112)
   k.box(ink,x+.228*s,1.529,-6.04,.062,3.064,.104)
  }
 }
 const train=group(root,0,3.792,railZ),cars=new Kit(),windows=new Kit()
 for(let j=0;j<5;j++){
  const x=(j-2)*7.621
  cars.soft(0xd3d8cc,x,1.213,0,7.443,1.875,2.128,.181)
  cars.box(ink,x,1.344,1.067,7.183,.915,.073)
  cars.box(purple,x,.763,1.063,7.334,.224,.064)
  cars.box(steel,x,2.126,0,6.997,.164,1.774)
  for(let a of [-2.449,0,2.449]){
   cars.box(0x9baeb3,x+a,1.23,1.127,1.115,1.715,.072)
   cars.box(ink,x+a,1.198,1.184,.042,1.652,.029)
   for(let s of [-1,1])windows.box(0x478498,x+a+s*.244,1.362,1.188,.349,.698,.033)
   cars.box(0xdde2d5,x+a,2.254,.142,.946,.15,1.013)
   for(let s of [-.236,0,.236])cars.box(steel,x+a+s,2.34,.142,.127,.036,.723)
  }
  for(let a of [-3.314,-1.208,1.208,3.314]){
   windows.box(0x5d969f,x+a,1.355,1.132,Math.abs(a)>2?.404:1.03,.681,.028)
   disk(cars,ink,x+a,.301,.711,.261,.22)
  }
  disk(cars,purple,x+1.204,1.382,1.18,.326,.086,24)
  label(d,'7',x+1.204,1.372,1.229,.411,.469,purple,0xffffff,{res:128,parent:train,scale:.911})
  if(j===4){
   cars.box(ink,x+3.706,1.39,0,.075,1.184,1.984)
   for(let s of [-1,1]){
    windows.box(0x6f9aa5,x+3.765,1.369,s*.474,.061,.743,.542)
    windows.box(cream,x+3.747,.65,s*.668,.11,.217,.251)
   }
  }
 }
 cars.done(train,false,false);windows.done(train,false,false,d.windowMat)
 d.motion.push(t=>{train.position.x=(t*3.597+44)%98-49})
}
function market(d,x,z){
 const {k,r,glass}=d,w=6.252
 k.box(wine,x,2.026,z-1.036,w,4.056,2.13)
 k.box(teal,x,4.103,z-.982,w+.211,.224,2.467)
 k.box(green,x,3.94,z+.059,w+.134,.098,.33)
 glass.box(0x9da584,x,1.658,z+.079,w-.387,2.45,.101)
 for(let i=-3;i<=3;i++)k.box(ink,x+i,.5+1.11,z+.141,.066,2.495,.087)
 mount(d,'福滿街生鮮超市',x,3.65,z+.182,w-.238,.674,wine,0xffdd74,{scale:.847,res:768})
 mount(d,'LUCKY LANE   •   FRESH MARKET',x,3.059,z+.182,w-.238,.407,teal)
 canopy(k,x,2.397,z+1.31,w+.181,15,teal,1.311)
 // Lettuce, tangerines, Chinese eggplant, dragon fruit and starfruit.
 const colors=[0x649b3b,0xff9021,0x714376,0xef5270,0xd3c239]
 for(let i=0;i<5;i++){
  let a=x+(i-2)*1.11
  for(let j=0;j<2;j++){
   let y=.633+.496*j,b=z+1.597-.646*j
   k.box(oak,a,y*.5,b,1.054,y,.645)
   for(let n=0;n<3;n++)k.box(nut,a,y-.104-.211*n,b+.326,1.068,.058,.042)
   k.box(nut,a,y,b,.993,.052,.615)
   for(let l=0;l<9;l++){
    let px=a+(l%3-1)*.309,py=y+.121+Math.floor(l/6)*.146,pz=b-.157+(Math.floor(l/3)%2)*.313
    k.ball(colors[i],px,py,pz,.16,i===2?.214:.17,.138,0,r(-.3,.29),r(-.3,.3))
    k.ball(i===0?0xacc945:green,px+.026,py+.149,pz,.047,.047,.106,i,0,.051,0)
   }
  }
  k.box(cream,a,.484,z+1.951,.379,.187,.02)
  k.box(wine,a,.501,z+1.966,.243,.05,.019)
 }
 for(let s of [-1,1]){
  const a=x+s*2.878
  d.amber.ball(red,a,1.878,z+1.457,.257,.323,.249)
  for(let y of [1.567,2.186])k.cyl(yellow,a,y,z+1.457,.122,.077)
  k.cyl(red,a,1.422,z+1.457,.038,.222,.062)
 }
 d.block(x,z-.147,w,4.231)
 d.spot('market',x,z+1.537,4.165,6.097)
 shades(d,x,z+.658,8.341,4.033)
}
function foodStand(d,x,z,kind){
 const {k,light,amber}=d
 const noodle=kind==='noodles',pocket=kind==='arepa'
 const c=noodle?0x164776:pocket?0x338e89:0xbd3026
 const roof=noodle?0x2062a6:pocket?0xffbc22:0xe9392d
 const name=noodle?'手拉麵':pocket?'AREPAS':'手工水餃'
 const width=3.244
 k.box(nut,x,.451,z+.196,width-.088,.902,1.235)
 k.box(c,x,.524,z+.825,width-.107,.821,.111)
 for(let j=-6;j<7;j++)k.box(roof,x+j*.229,.522,z+.902,.051,.787,.039)
 k.soft(0xffce8d,x,.954,z+.223,width+.117,.127,1.441,.051)
 for(let i of [-1,1]){
  k.box(nut,x+i*1.454,1.429,z-.61,.107,2.86,.111)
  k.box(nut,x+i*1.454,1.29,z+.651,.083,2.537,.083)
 }
 k.box(0xb0683c,x,1.213,z-.664,3.007,.529,.13)
 k.box(shade,x,1.533,z-.62,3.034,.083,.385)
 for(let i=0;i<8;i++){
  const a=x-1.238+i*.351
  k.cyl([teal,wine,cream,ink][i%4],a,1.733,z-.604,.081,.32,.111)
  k.cyl(cream,a,1.732,z-.604,.106,.101)
  k.cyl(ink,a,1.93,z-.604,.051,.114)
 }
 if(pocket){
  canopy(k,x,2.674,z+.914,3.59,9,roof,1.794)
  k.box(teal,x,2.684,z+.916,3.576,.094,.121)
 }else{
  k.box(roof,x,2.856,z,3.512,.146,2.06,0,.113)
  for(let i=-8;i<=8;i++)k.box(c,x+.213*i,2.953,z,.073,.08,2.073,0,.113)
  for(let i=-3;i<=3;i++){
   let a=x+.472*i
   k.box(c,a,2.51,z+.971,.453,.476,.047)
   k.box(cream,a,2.334,z+1.003,.426,.032,.014)
  }
 }
 mount(d,name,x,2.765,z+1.071,2.254,.565,c,pocket?cream:0xffda71,{frame:true,scale:.743})
 // Warm bulbs, paper lanterns and a little menu panel on every counter.
 for(let s of [-1,1]){
  const a=x+s*1.412
  k.cyl(ink,a,2.313,z+1.105,.014,.424)
  if(pocket)light.ball(cream,a,2.212,z+1.105,.124,.161,.124)
  else{
   amber.ball(noodle?0xf79332:0xff4421,a,2.157,z+1.105,.167,.291,.162)
   for(let y of [1.894,2.42])k.cyl(yellow,a,y,z+1.105,.083,.068)
  }
 }
 const board=x+1.188
 k.box(nut,board,1.332,z+.54,.529,.663,.063,0,-.201)
 k.box(ink,board,1.332,z+.58,.454,.573,.042,0,-.201)
 for(let i=0;i<4;i++)k.box(i%2?yellow:cream,board,1.467-.097*i,z+.592+.021*i,i%2?.182:.354,.027,.03)
 if(noodle){
  for(let a of [-1.062,-.31,.437]){
   k.cyl(cream,x+a,1.187,z+.507,.319,.334,.167)
   k.cyl(blue,x+a,1.298,z+.507,.298,.052)
   k.cyl(0xd5772c,x+a,1.357,z+.507,.281,.024)
   for(let n=0;n<3;n++)torus(k,0xffd663,x+a+.021*n,1.374,z+.483,.193-.038*n,.028,half)
   k.ball(ivoryTone,x+a-.146,1.401,z+.53,.103,.083,.105)
   k.ball(yellow,x+a-.146,1.469,z+.53,.058)
   for(let n of [-1,1])k.beam(oak,[x+a,1.374,z+.484],[x+a+.196+n*.059,1.968,z+.326],.016)
  }
 }else if(pocket){
  k.soft(ink,x-.454,1.105,z+.251,1.968,.183,.983,.07)
  for(let i=-1;i<=1;i++)for(let j=0;j<2;j++){
   const a=x-.428+.548*i,b=z+.035+.423*j
   k.cyl(0xf5b837,a,1.269,b,.204,.118)
   k.cyl(i%2?0xf9d875:0xffba49,a,1.332,b,.199,.042)
   for(let n=-1;n<=1;n++)k.box(oak,a+.066*n,1.359,b,.014,.012,.243)
  }
  for(let j of [-1,1])k.cyl(j>0?red:yellow,x+.797,1.23,z+.112+j*.156,.061,.413,.109)
 }else{
  for(let a of [-.943,.119]){
   const layers=a<0?2:1
   for(let j=0;j<layers;j++){
    k.cyl(0xfaad58,x+a,1.193+j*.348,z+.333,.478,.342)
    k.cyl(nut,x+a,1.084+j*.348,z+.333,.487,.05)
   }
   k.cyl(oak,x+a,1.012+layers*.35,z+.333,.426,.037)
   for(let i=0;i<6;i++){
    const theta=TAU*i/6
    const b=x+a+.247*sin(theta),c=z+.333+.238*cos(theta),y=1.086+layers*.35
    k.ball(cream,b,y,c,.136,.111,.118)
    k.ball(ivoryTone,b,y+.072,c,.057,.087,.067)
   }
  }
 }
 const steam=group(d.root,x-.41,1.473,z+.321),vapor=new Kit()
 for(let i=0;i<6;i++)vapor.ball(0xfff3cb,-.45+i*.197,.123+(i%2)*.145,.051*cos(i),.076,.126,.051,0,0,i*.197,0)
 const haze=new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.41,depthWrite:false})
 vapor.done(steam,false,false,haze)
 d.motion.push(t=>{
  let u=(t*.73+x+15)%1
  steam.position.y=1.514+u*.473
  steam.position.x=x-.41+.099*sin(4*u)
  haze.opacity=.472*sin(u*PI)
 })
 d.block(x,z+.082,3.282,1.643);d.spot(kind,x,z+.469,3.066,3.53)
 shades(d,x,z,4.725,3.824)
}
const ivoryTone=0xfff7dd
function queens(d){
 const {k}=d
 for(let i=-5;i<=4;i++){
  const x=i*5.32,h=i%2?5.488:6.216,z=-10.252
  k.box([0xe5a877,0xb88968,0xd48262][(i+6)%3],x,h/2,z-2.45,5.32,h,4.9)
  k.box(0xf4cc94,x,h+.106,z-2.413,5.38,.244,5.124)
  for(let j=-1;j<=1;j++){
   windowBay(d,x+j*1.593,h-1.19,z)
   windowBay(d,x+j*1.593,h-3.497,z)
  }
 }
 sevenLine(d)
 for(let i=-6;i<=6;i++){
  const x=i*3.897
  k.box(i%2?0x637080:0x4e6b72,x,1.478,-8.548,3.889,2.962,.353)
  for(let j=0;j<10;j++)k.box(ink,x,1.214+j*.121,-8.342,3.669,.039,.051)
 }
 market(d,-6.548,-5.329)
 tree(d,-9.688,-.993,.79)
 tree(d,10.364,1.414,.823)
 foodStand(d,-5.485,2.47,'dumplings')
 foodStand(d,-.987,-2.631,'arepa')
 foodStand(d,2.954,-2.631,'noodles')
 subway(d,6.719,-3.51)
 // A landing joins the elevated stairs to the platform.
 k.box(ink,6.719,2.125,-5.479,2.502,.195,1.353)
 for(const a of [5.471,7.967]){
  k.box(0x7730a7,a,3.173,-5.449,.089,.099,1.388)
  for(let i=0;i<6;i++)k.box(0x7730a7,a,2.643,-4.871-i*.184,.047,1.015,.051)
 }
 d.block(6.719,-5.459,2.539,1.292)
 table(d,3.588,4.573,0x367b9c)
 lamp(d,7.466,4.934)
 shrubs(d,7.397,5.283,1.871);d.block(7.397,5.283,1.833,.642)
 garland(d,[-8.896,4.122,-2.451],[-3.112,3.914,-2.366],9,.491,true)
 garland(d,[-3.112,3.914,-2.366],[5.086,3.89,-2.337],15,.545,true)
 garland(d,[5.086,3.89,-2.337],[7.466,3.539,4.934],9,.278,true)
 for(let x of [-8.896,-3.112,5.086]){
  k.cyl(ink,x,1.962,-2.361,.046,3.947)
  d.block(x,-2.361,.076,.076)
 }
 d.locals.push({kind:'jun',x:-4.358,z:-2.076,yaw:1.019},{kind:'theo',x:2.814,z:.314,yaw:-.6},{kind:'mina',x:-2.645,z:2.961,yaw:-.97})
 d.spawn={x:.034,z:1.469}
}
export function brookQueens(id,season=0){
 const q=id==='queens',root=group(),k=new Kit(),light=new Kit(),amber=new Kit(),glass=new Kit()
 const glow=new T.MeshLambertMaterial({vertexColors:true,emissive:0xffbd61})
 const lanterns=new T.MeshLambertMaterial({vertexColors:true,emissive:0xff4212})
 const windowMat=new T.MeshLambertMaterial({vertexColors:true,emissive:0xffb64f})
 const spots=[],blocks=[],locals=[],motion=[],signs=[]
 const d={root,k,light,amber,glass,glow,windowMat,locals,season,q,motion,signs,r:rand(q?257:71),
  block:(x,z,w,depth)=>blocks.push({x,z,w:w+.64,d:depth+.64}),
  spot:(id,x,z,h,w)=>spots.push({id,x,z,h,w})}
 root.name=q?'Flushing • Queens':'Williamsburg • Brooklyn'
 pedestrianSquare(d)
 if(q)queens(d);else brooklyn(d)
 lanternGlow(d)
 k.done(root)
 light.done(root,false,false,glow)
 amber.done(root,false,false,lanterns)
 glass.done(root,false,false,windowMat)
 function update(t,night=0,flags={}){
  glow.emissiveIntensity=.263+night*1.629
  windowMat.emissiveIntensity=.063+night*1.208
  lanterns.emissiveIntensity=.195+night*.934
  for(let m of signs)m.emissiveIntensity=.119+night*.665
  for(let move of motion)move(t,night,flags)
 }
 update(0)
 return {root,blocks,spots,spawn:d.spawn,locals,update}
}

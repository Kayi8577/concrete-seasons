import * as T from 'three'
import {Kit, group, sign, panel, rand, PI, TAU} from './kit.js'
import avenues from './avenues.json' with {type:'json'}

// Built as cutaway model rooms with two work areas flanking an open aisle.
// The visiting cast, including their collision bounds, is supplied at runtime.
const ink='#203040',walnut='#5c3428',wood='#ad6437',honey='#df9757',sand='#f5c582'
const ivory='#fff1cd',milk='#fff8e8',peach='#ffb890',red='#ca352d',rose='#ff817e'
const sun='#ffcb49',lemon='#ffeb87',tangerine='#ed6c31',clay='#bd583c',plum='#753963'
const green='#218065',leaf='#8cb847',mint='#81cda9',sea='#2d7196',pool='#70cede'
const blue='#395583',orchid='#9160a0',aqua='#2fa6a3',steel='#98afb6',fog='#c6dde1'
const districts={
 ri:['#245762','#e0483a','#f1cb92','#6fbbaa',sea,rose,clay],
 mh:['#203747','#c8943c','#e3bba2','#619293',plum,sea,red],
 cp:['#214937','#82ac4f','#ffddaa','#5f9580',leaf,rose,honey],
 ts:['#362540','#ad2946','#db9172','#633b71',red,orchid,sea],
 bk:['#393740','#bc5b36','#be774e','#378d90',red,green,clay],
 qn:['#632e25','#c22a2d','#fbc87b','#399682',tangerine,rose,red],
 bx:['#2a3553','#d04c2e','#f9b956','#32897f',blue,leaf,plum],
 si:['#234360','#3d8598','#e3d5bd','#ca643e',aqua,sea,clay]
}
const catalog=new Map()
for(const {code,sites} of Object.values(avenues)){
 for(const [type,info] of Object.entries(sites))catalog.set(code+type,{type,code,info})
}

export function avenueRoom(door){
 if(!catalog.has(door))throw Error('Unknown room '+door)
 const {code,type,info}=catalog.get(door)
 const theme=info.theme
 const row=Object.keys(districts).indexOf(code),slot=['flat','loft','store','mart','cafe','grill'].indexOf(type)
 const [edge,accent,wall]=districts[code],tone=districts[code][2+slot%5]
 const seed=row*6+slot,rng=rand(75432+seed),home=slot<2,food=slot>=4
 const root=group(),k=new Kit(),lit=new Kit(),blocks=[],spots=[],motion=[]
 const bright=new T.MeshLambertMaterial({vertexColors:true,emissive:0xffc65e,emissiveIntensity:.26})
 const box=k.box.bind(k),beam=k.beam.bind(k),soft=k.soft.bind(k)
 const cyl=(c,x,y,z,r,h,b=r,n=14)=>k.cyl(c,x,y,z,r,h,b,n)
 const disk=(c,x,y,z,r,d=.06)=>k.cyl(c,x,y,z,r,d,r,22,PI/2)
 const ball=(c,x,y,z,w,h=w,d=w,ry=0,rz=0)=>k.ball(c,x,y,z,w,h,d,ry,0,rz,0)
 const dot=(c,x,y,z,r)=>lit.ball(c,x,y,z,r,r,r,0,0,0,0)
 const obstacle=(x,z,w,d)=>blocks.push({x,z,w:w+.72,d:d+.72})
 const tag=(str,x,y,z,w,h,bg=edge,fg=ivory)=>{
  const H=Math.max(62,Math.round(512*h/w))
  return panel(root,sign(str,bg,fg,512,H,Math.round(H*.73)),x,y,z,w,h,0,0,false)
 }
 const pair=[-1,1]
 function ring(c,x,y,z,r,h=r,d=.039,start=0,end=TAU,n=18){
  const pt=i=>[x+r*Math.cos(i),y+h*Math.sin(i),z]
  let p=pt(start)
  for(let j=1;j<=n;j++){const q=pt(start+(end-start)*j/n);beam(c,p,q,d);p=q}
 }
 function animated(x,y,z,make,move){
  const a=new Kit(),node=group(root,x,y,z)
  make(a);a.done(node)
  motion.push(t=>move(node,t*TAU/18))
 }
 function windowView(x,w){
  const dusk=slot===5||code==='ts',river=code==='ri'||code==='si'||code==='bk'
  const left=x-w/2
  box(edge,x,2.69,-3.914,w,3.14,.21)
  box(dusk?'#474575':slot===1?peach:'#9cdbe8',x,2.69,-3.79,w-.16,2.97,.06)
  disk(dusk?ivory:lemon,x+w*.23,3.62,-3.737,.296,.028)
  if(code==='cp'){
   for(let j=0;j<Math.floor(w/.57);j++){
    const a=left+.354+j*.57,b=rng(2.34,3.41)
    box(walnut,a,(b+1.2)/2,-3.665,.079,b-1.2,.052)
    ball([green,leaf,'#439e67'][j%3],a,b,-3.635,.394,.656,.089)
   }
  }else{
   const slots=Math.floor((w-.1)/.5)
   for(let j=0;j<slots;j++){
    const a=left+.091+(w-.182)*(j+.5)/slots,b=rng(2.087,3.37)
    box(j%2?'#3f5e7e':'#657f9c',a,(1.23+b)/2,-3.689,(w-.20)/slots,b-1.23,.064)
    for(let i=0;i<(b-1.56)/.338;i++)if(rng()>.27)lit.box(dusk?sun:ivory,a,1.37+i*.338,-3.645,.176,.155,.029)
   }
  }
  if(river||code==='cp'){
   box(code==='cp'?aqua:sea,x,1.56,-3.534,w-.14,.693,.037)
   for(let i=0;i<w*2;i++)box(i%2?fog:pool,x+rng(-.38,.38)*w,rng(1.29,1.79),-3.502,rng(.134,.4),.043,.023)
  }
  if(code==='ri'&&x<1){
   beam(ink,[left,3.478,-3.501],[left+w,4.013,-3.501],.028)
   box(ink,x,3.54,-3.49,.061,.421,.073)
   box(red,x,3.103,-3.436,.938,.511,.12)
   for(let i=-1;i<2;i++)box(fog,x+i*.292,3.169,-3.36,.227,.204,.033)
  }else if(code==='si'&&x>-1){
   box(tangerine,x,1.93,-3.458,1.92,.264,.11)
   box(ivory,x,2.129,-3.445,1.5,.17,.116)
   for(let j=-2;j<=2;j++)box(ink,x+.251*j,2.122,-3.376,.127,.096,.046)
   box(tangerine,x,2.317,-3.458,.62,.21,.11)
  }else if(code==='bk'){
   for(const s of pair)box(ink,x+s*w*.27,2.51,-3.453,.155,1.632,.15)
   box(edge,x,2.205,-3.422,w-.16,.123,.157)
   k.wire(ink,[x-w*.27,3.24,-3.43],[x+w*.27,3.24,-3.43],.77,.035)
  }
  for(let i=0;i<=Math.ceil(w/1.93);i++)box(edge,left+i*w/Math.ceil(w/1.93),2.683,-3.321,.086,3.164,.088)
  box(edge,x,3.896,-3.32,w,.103,.12)
  box(wood,x,1.145,-3.52,w+.11,.152,.722)
 }
 // Turned columns, transoms and lintels differ from street to street.
 soft(edge,0,-.468,0,12.623,.827,8.862,.148)
 box(sun,0,-.24,4.414,12.105,.063,.061)
 if(slot===4||slot===2||slot===5&&row%2){
  for(let i=0;i<16;i++)for(let j=0;j<11;j++){
   const c=(i+j)%2?ivory:[mint,fog,sand,'#e5a275',edge][(seed+row)%5]
   box(c,(i-7.5)*.769,-.064,(j-5)*.775,.766,.127,.772)
  }
 }else{
  const colors=[['#be8455','#dfa069'],['#ca8857','#af7045'],['#b38b71','#ca9d81']][(slot+row)%3]
  for(let i=0;i<18;i++){
   const cut=(i%5-2)*1.21
   for(let s of pair){
    const w=6.08-s*cut
    box(colors[(i+(s+1)/2)%2],cut+s*w/2,-.06,(i-8.5)*.469,w-.013,.123,.459)
   }
  }
 }
 box(wall,0,2.437,-4.153,12.38,4.874,.298)
 box(edge,0,.532,-3.951,12.308,1.065,.174)
 box(honey,0,1.048,-3.845,12.26,.12,.179)
 box(edge,0,4.871,-4.068,12.584,.213,.481)
 for(const s of pair){
  box(edge,6.105*s,.452,0,.236,.917,8.552)
  box(wall,6.105*s,1.641,-3.111,.236,3.209,2.115)
  box(accent,6.105*s,3.263,-3.128,.275,.141,2.2)
  box(accent,6.105*s,.931,1.011,.277,.114,6.472)
  box(edge,s*4.016,.109,4.216,4.527,.22,.233)
  box(edge,s*5.862,2.5,-3.769,.248,4.918,.448)
  for(const y of [1.12,4.49,4.69])box(sun,s*5.862,y,-3.761,.398,.112,.612)
 }
 if(code==='bk'||code==='bx'){
  for(let i=0;i<9;i++)for(let j=0;j<12;j++){
   const x=-5.39+j*.98+(i%2)*.432
   if(x<5.54)box([clay,'#d47851','#aa4934'][Math.floor(rng(0,3))],x,1.31+i*.391,-3.977,.94,.363,.062)
  }
 }
 const layout=(slot+row)%3
 if(layout===0)for(const x of [-3.972,0,3.972])windowView(x,3.508)
 if(layout===1)windowView(0,5.812)
 if(layout===2)for(const s of pair)windowView(s*3.781,3.632)
 const signW=Math.max(3.521,Math.min(6.093,1.735+info.sign.length*.282))
 box(sun,0,4.227,-3.142,signW+.151,.998,.22)
 tag(info.sign,0,4.227,-3.019,signW,.88,edge,ivory)
 if(code==='ts'){
  for(const s of pair)for(let i=0;i<8;i++){
   cyl(i%2?'#992140':accent,s*(5.777-i*.242),2.89,-3.047,.174,3.726,.194)
   dot(sun,s*3.884,1.457+i*.456,-2.933,.103)
  }
  for(let i=-6;i<=6;i++)dot(lemon,i*.516,4.909,-3.83,.119)
 }else if(code==='cp'||code==='si'){
  const n=code==='cp'?3:6
  for(let i=0;i<n;i++){
   const x=(i-(n-1)/2)*12/n
   ring(edge,x,4.379,-3.69,6/n,.861,.078,0,PI,14)
   for(let j=1;j<6;j++)beam(accent,[x,4.391,-3.699],[x+Math.cos(PI*j/6)*6/n,4.389+Math.sin(PI*j/6)*.836,-3.699],.031)
  }
 }else if(code==='mh'){
  for(let j=-4;j<=4;j++){
   const h=1.479-.182*Math.abs(j)
   box(edge,j*.488,4.286+h/2,-3.779,.492,h,.218)
   box(sun,j*.488,4.286+h/2,-3.624,.078,h*.876,.074)
  }
 }else if(code==='qn'){
  for(const s of pair){
   for(let i=0;i<3;i++)box(i%2?sun:edge,4.143*s,4.892+i*.157,-3.931,4.619+i*.147,.155,.527)
   for(let j=0;j<3;j++)box(edge,s*(5.58-.157*j),4.951+.126*j,-3.803,.91,.268,.497,0,0,s*.316)
  }
 }else{
  k.cyl(steel,0,4.643,-3.655,.127,11.582,.127,10,0,PI/2)
  for(let i=0;i<13;i++){
   const x=(i-6)*.911
   if(code==='bx')k.cyl([red,ivory,sun,green][i%4],x,4.406,-3.56,.48,.643,.025,4,0,0,PI/4)
   else box(edge,x,4.653,-3.654,.11,.375,.36)
  }
 }
 const lampX=layout===1?3.172:2.673
 for(const s of pair){
  const x=s*lampX,y=3.668+(slot%3)*.159,z=-2.375
  cyl(ink,x,(5.1+y)/2,z,.031,5.1-y)
  cyl(sun,x,y,z,.108,.228)
  if(code==='qn'||slot===4){
   ball(code==='qn'?red:tone,x,y-.316,z,.372,.46,.372)
   for(let j=-1;j<=1;j++)cyl(sun,x,y-.316+j*.193,z,j?.347:.38,.037)
   cyl(sun,x,y-.821,z,.088,.282)
  }else{
   cyl(accent,x,y-.314,z,.157,.467,.473)
   cyl(sun,x,y-.552,z,.488,.041)
   dot(lemon,x,y-.598,z,.202)
  }
 }

 // Shared furniture, tableware and small props. Keep the area around the
 // room's centre open, even with all three visitors present.
 const L=-3.88,R=3.88,zl=[-.511,-1.002,-.261,-1.347][seed%4],zr=[-.798,.149,-1.115,-.394][(seed+row)%4]
 const point=(key,x,z,h,w)=>spots.push({id:door+key,x,z,h,w})
 const prop=(h1,h2,w1=3.114,w2=3.11)=>{point('a',L,zl,h1,w1);point('b',R,zr,h2,w2)}
 const rug=(x,z,w,d,c)=>{
  box(c,x,.014,z,w,.021,d)
  for(const s of pair){
   box(sand,x+s*(w/2-.137),.028,z,.063,.014,d-.254)
   box(sand,x,.028,z+s*(d/2-.13),w-.201,.014,.061)
   for(let i=0;i<14;i++)box(ivory,x+(i-6.5)*w/15,.013,z+s*d/2,.041,.011,.25)
   for(let i=-3;i<=3;i++)box(sand,x+i*w/9,.027,z+s*(d/2-.325),.186,.015,.186,PI/4)
  }
 }
 function table(x,z,h=1,w=3.3,d=1.773,c=honey){
  for(let a of pair)for(let b of pair)box(edge,x+a*(w/2-.21),h/2,z+b*(d/2-.19),.143,h,.144)
  box(walnut,x,h-.163,z,w-.2,.212,d-.18)
  soft(c,x,h-.071,z,w,.142,d,.056)
  obstacle(x,z,w,d)
 }
 function counter(x,z,h=1.097,w=3.48,d=1.93,c=accent,t=ivory){
  box(edge,x,.09,z,w-.27,.18,d-.18)
  box(c,x,h/2,z,w-.148,h-.216,d-.139)
  box(t,x,h-.071,z,w,.143,d)
  for(let s of pair)box(edge,x+s*(w/2-.232),h/2,z+d/2-.065,.154,h-.132,.053)
  box(sun,x,.256,z+d/2-.051,w-.387,.042,.04)
  obstacle(x,z,w,d)
 }
 function chair(x,z,c=accent){
  cyl(edge,x,.071,z,.386,.141)
  cyl(steel,x,.372,z,.096,.647)
  cyl(edge,x,.68,z,.438,.081)
  cyl(c,x,.765,z,.455,.124)
  obstacle(x,z,.882,.882)
 }
 function leafPot(x,y,z,c=clay,s=.72,flower=false){
  cyl(c,x,y+s*.29,z,s*.427,s*.592,s*.31)
  cyl(walnut,x,y+s*.601,z,s*.399,.03)
  for(let i=0;i<7;i++){
   const a=i*2.391
   ball(i%2?green:leaf,x+s*.286*Math.cos(a),y+s*(.876+.152*(i%3)),z+s*.286*Math.sin(a),s*.156,s*.497,s*.124,-a,-.747)
   if(flower&&i%2===0){
    const u=x+s*.24*Math.cos(a),v=z+s*.25*Math.sin(a),h=y+s*(1.452+.176*(i%3))
    beam(green,[x,y+s*.62,z],[u,h,v],.026)
    ball(i%3?rose:sun,u,h,v,.179*s,.185*s,.179*s)
    ball(lemon,u,h,v+.126*s,.078*s)
   }
  }
  if(!y)obstacle(x,z,s*.839,s*.839)
 }
 function page(x,y,z,w=1.223){
  box(edge,x,y+.041,z,w,.082,w*.668)
  for(let s of pair){
   box(ivory,x+s*w*.248,y+.119,z,w*.474,.087,w*.612)
   for(let i=0;i<4;i++)box(ink,x+s*w*.25,y+.164,z+w*(i-1.5)*.113,.357*w,.008,.024)
  }
 }
 function bottle(x,y,z,c,h=.72){
  cyl(c,x,y+h*.343,z,.152,h*.686)
  cyl(c,x,y+h*.751,z,.068,h*.139,.151)
  cyl(c,x,y+h*.907,z,.068,h*.204)
  cyl(sun,x,y+h,z,.085,.058)
  cyl(milk,x,y+h*.398,z,.155,h*.219)
 }
 function mug(x,y,z,c=ivory){
  cyl(c,x,y+.159,z,.204,.318,.164)
  cyl(walnut,x,y+.319,z,.178,.016)
  ring(c,x+.196,y+.19,z,.103,.095,.024,-1.75,1.75,9)
 }
 function vinyl(x,y,z,r=.51,c=rose){
  cyl(ink,x,y+.047,z,r,.091,r,26)
  cyl(c,x,y+.103,z,r*.319,.034)
  cyl(steel,x,y+.129,z,.039,.056)
 }
 function deck(x,y,z){
  soft(ink,x,y+.136,z,2.169,.272,1.582,.046)
  box(steel,x,y+.285,z,2.012,.038,1.439)
  vinyl(x-.18,y+.295,z,.673,accent)
  cyl(ink,x+.76,y+.351,z-.412,.124,.195)
  beam(ivory,[x+.777,y+.472,z-.412],[x+.254,y+.472,z+.302],.034)
  box(ink,x+.231,y+.471,z+.303,.182,.152,.316,.681)
  for(let i=0;i<3;i++)box([red,sun,green][i],x+.751,y+.325,z-.146+i*.225,.192,.066,.12)
 }
 function speaker(x,y,z,scale=1){
  const s=scale
  box(ink,x,y+s*.864,z,1.116*s,1.728*s,.79*s)
  box(edge,x,y+s*.88,z+.391*s,.984*s,1.601*s,.062*s)
  for(const [v,r] of [[.612,.423],[1.345,.233]]){
   disk(steel,x,y+v*s,z+.45*s,r*s)
   disk(ink,x,y+v*s,z+.487*s,r*.823*s)
   disk(sun,x,y+v*s,z+.538*s,r*.356*s)
  }
 }
 function openRack(x,z,w,levels,load){
  const h=levels*.958+.28
  box(edge,x,h/2,z-.403,w,h,.156)
  for(const s of pair)box(wood,x+s*(w/2-.084),h/2,z,.168,h,.981)
  for(let j=0;j<=levels;j++){
   const y=.18+j*.958
   box(honey,x,y,z,w+.098,.132,1.1)
   if(j<levels)load(y+.066,j)
  }
  obstacle(x,z,w+.099,1.114)
 }
 const colors=[accent,sun,aqua,clay,blue,rose,orchid,leaf]
 const next=i=>colors[(i+seed)%colors.length]
 function spinner(x,y,z,r,c){
  animated(x,y,z,a=>{
   a.cyl(c,0,0,0,r,.093,r,22)
   for(let i=-1;i<=1;i++)a.box(sand,r*.56*i,.059,0,.064,.033,r*.666)
  },(o,t)=>o.rotation.y=t*3)
 }
 function art(x,y,z,w,h,c=accent){
  box(edge,x,y,z,w,h,.114)
  box(ivory,x,y,z+.069,w-.153,h-.153,.052)
  disk(sun,x+.19*w,y+.196*h,z+.12,Math.min(w,h)*.127,.039)
  box(c,x-w*.212,y-.064*h,z+.132,.25*w,h*.552,.052)
  box(blue,x+.146*w,y-.16*h,z+.14,.375*w,h*.368,.05)
  box(steel,x,y-.336*h,z+.181,.81*w,.087*h,.015)
 }
 function stringLights(){
  k.wire(ink,[-5.696,4.291,-2.918],[5.695,4.291,-2.918],.863,.019)
  for(let j=0;j<15;j++){
   let u=j/14
   dot(j%2?lemon:peach,-5.696+11.391*u,4.224-3.452*u*(1-u),-2.918,.104)
  }
 }
 if(home){
  rug((slot===0?-.25:.25),.462,4.872,4.39,[clay,sea,plum,green][(seed+row)%4])
  if(layout===2)art(0,2.297,-3.273,2.197,1.973)
  if(layout===1)for(const s of pair)art(s*4.375,2.797,-3.375,2.258,2.361,s===1?accent:sea)
 }else if(food&&slot===5||code==='bk'&&slot===2)stringLights()
 if(!home&&layout===1){
  for(const s of pair)for(let i=0;i<2;i++){
   const y=1.923+i*1.021
   box(walnut,s*4.395,y,-3.421,2.373,.127,.586)
   for(let j=-2;j<=2;j++){
    const x=s*4.395+j*.422
    if(food)bottle(x,y+.065,-3.369,next(i+j+4),.584+.087*(j%3))
    else box(next(i+j+3),x,y+.413,-3.357,.358,.667,.379)
   }
  }
 }
 if(!home&&layout===2){
  box(walnut,0,2.372,-3.679,3.051,2.083,.155)
  box(edge,0,2.372,-3.577,2.867,1.935,.102)
  for(let i=0;i<4;i++){
   const y=2.919-i*.368
   disk([sun,rose,mint,peach][i],-.999,y,-3.5,.08,.035)
   box(ivory,-.174,y,-3.501,rng(.841,1.272),.061,.035)
   box(sand,.989,y,-3.501,.372,.075,.035)
  }
 }
 if(seed%2===0)leafPot(-5.071,0,2.981,clay,.913,code==='cp'||code==='ri')
 else leafPot(5.028,0,2.991,edge,.878,true)
 box(edge,0,.018,3.531,2.676,.021,.864)
 for(let i=-1;i<=1;i++)for(let s of pair)box(sun,i*.493+s*.071,.036,3.529,.061,.017,.256,-s*.707)
 spots.push({id:'exit',x:0,z:3.482,h:.322,w:2.593})


 // Homes. The work piece, the tools, and what is being made all belong to
 // the resident's particular craft.
 if(theme==='radio'){
  const river=code==='ri',c=river?red:sea
  table(L,zl,1.041,3.518,1.943,river?honey:sand)
  soft(c,L,1.893,zl,2.836,1.712,1.125,.19)
  box(walnut,L,1.897,zl+.571,2.554,1.39,.065)
  disk(sand,L-.573,1.913,zl+.616,.59)
  for(let i=-3;i<=3;i++)box(walnut,L-.573,1.913+.143*i,zl+.663,1.074-.059*Math.abs(i),.058,.044)
  const a=L+.644
  box(ink,a,2.183,zl+.621,.981,.424,.07)
  for(let i=-4;i<=4;i++)box(sun,a+.092*i,2.246,zl+.67,.021,(i%2?.11:.194),.043)
  box(red,a+.184,2.181,zl+.715,.044,.347,.055)
  for(const s of pair){disk(steel,a+s*.24,1.56,zl+.677,.186,.149);disk(ivory,a+s*.24,1.56,zl+.772,.128)}
  beam(steel,[L-1.028,2.721,zl-.169],[L+.257,3.769,zl-.169],.034)
  ball(sun,L+.257,3.769,zl-.169,.09)
  counter(R,zr,.898,3.586,1.693,river?sea:green,wood)
  soft(ink,R,1.692,zr,2.363,1.586,.698,.078)
  box(steel,R,1.765,zr+.358,2.181,1.317,.03)
  for(let s of pair){
   let x=R+s*.539
   disk(walnut,x,1.947,zr+.399,.459)
   animated(x,1.947,zr+.443,a=>{
    a.cyl(sand,0,0,0,.411,.066,.411,24,PI/2)
    for(let j=0;j<3;j++)a.cyl(ink,Math.sin(TAU*j/3)*.256,Math.cos(TAU*j/3)*.256,.051,.116,.067,.116,13,PI/2)
    a.cyl(steel,0,0,.056,.069,.081,.069,12,PI/2)
   },(o,t)=>o.rotation.z=-t*(river?5:3))
  }
  for(let i=0;i<5;i++)box(i===4?red:ink,R+(i-2)*.312,1.291,zr+.414,.213,.128,.098)
  mug(R+1.433,.917,zr+.365,rose)
  speaker(L,-.005,-2.881,1.476);obstacle(L,-2.881,1.639,1.184)
  prop(3.066,2.503)
 }else if(theme==='garden'){
  const orchids=code==='qn',fern=code==='cp'
  table(L,zl,1.041,3.618,2.146,fern?wood:sand)
  for(const s of pair){
   box(clay,L,1.203,zl+s*.463,2.836,.324,.805)
   box(walnut,L,1.371,zl+s*.463,2.731,.052,.682)
   for(let i=-1;i<=1;i++){
    const x=L+i*.851,z=zl+s*.463,y=1.369
    leafPot(x,y,z,fern?green:orchids?ivory:accent,(s<0?.747:.471)+rng(-.056,.113),!fern)
   }
  }
  for(let i=-1;i<=1;i++){
   const x=L+i*.932
   box(honey,x,1.872,zl-.788,.06,1.091,.057)
   box(ivory,x,2.39,zl-.788,.511,.318,.097)
   disk([green,rose,sun][i+1],x,2.408,zl-.717,.101)
  }
  openRack(R,zr,3.182,3,(y,j)=>{
   for(let i=-1;i<=1;i++)leafPot(R+i*.962,y,zr,[clay,sea,ivory][j],.511,!fern)
  })
  for(let i=-1;i<=1;i++)leafPot(R+i*.894,3.131,zr,orchids?ivory:clay,i?.521:.736,true)
  leafPot(L-.908,0,-2.878,edge,1.331,orchids)
  leafPot(L+.832,0,-2.666,clay,.994,!fern)
  if(fern){
   for(let j=-2;j<=2;j++){
    const x=j*1.158,y=2.626+Math.abs(j)*.213
    beam(walnut,[x,4.494,-3.09],[x,y,-3.09],.021)
    leafPot(x,y-.33,-3.044,honey,.605)
   }
  }
  prop(2.841,3.812,3.571,3.244)
 }else if(theme==='piano'){
  const theater=code==='ts',c=theater?red:walnut
  box(c,L,1.229,zl-.289,3.562,2.457,.971)
  box(ink,L,2.481,zl-.271,3.678,.145,1.061)
  box(edge,L,1.123,zl+.481,3.629,.183,.955)
  box(ink,L,1.803,zl+.213,3.229,.982,.073)
  for(const s of pair){
   box(c,L+s*1.698,.595,zl+.599,.174,1.191,.444)
   box(sun,L+s*.164,.189,zl+.024,.109,.089,.47)
  }
  for(let i=0;i<22;i++){
   const x=L+(i-10.5)*.146
   box(ivory,x,1.244,zl+.631,.138,.093,.594)
   if(![2,6].includes(i%7)&&i<21)box(ink,x+.073,1.329,zl+.492,.084,.107,.367)
  }
  tag(theater?'BROADWAY':'SONATA',L,1.822,zl+.263,1.637,.412,ink,sun)
  table(L,zl+1.663,.787,1.93,.653,c)
  obstacle(L,zl,3.724,1.891)
  for(let s of pair)leafPot(L+1.338*s,2.553,zl-.247,ivory,.461,theater)
  cyl(edge,R,.073,zr,.643,.137)
  cyl(ink,R,.946,zr,.079,1.816)
  box(wood,R,1.974,zr,2.061,1.337,.135)
  box(walnut,R,1.313,zr+.104,2.177,.131,.39)
  for(const s of pair){
   const x=R+s*.47
   box(ivory,x,2.055,zr+.091,.911,1.253,.052)
   for(let i=0;i<2;i++){
    for(let j=0;j<5;j++)box(edge,x,1.734+i*.436+j*.061,zr+.131,.719,.011,.017)
    for(let j=-1;j<=1;j++){
     const a=x+j*.24,y=1.734+i*.436+.061*Math.floor(rng(0,4))
     disk(ink,a,y,zr+.144,.044,.023)
     box(ink,a+.043,y+.072,zr+.171,.013,.164,.019)
    }
   }
  }
  obstacle(R,zr,1.393,1.276)
  if(theater)for(let j=-1;j<=1;j++){const x=R+1.167*j;speaker(x,0,-2.72,j===0?1.361:.924);obstacle(x,-2.72,1.154,1.031)}
  else chair(R+1.041,zr+1.505,accent)
  prop(2.848,2.754,3.57,2.32)
 }else if(theme==='maps'){
  const harbor=code==='si',c=harbor?sea:aqua
  cyl(edge,L,.125,zl,1.042,.244,.987)
  cyl(wood,L,.562,zl,.201,.807,.478)
  ring(honey,L,2.228,zl,1.304,1.304,.091,0,TAU,32)
  animated(L,2.228,zl,m=>{
   m.ball(c,0,0,0,1.151,1.151,1.151,0,0,0,2)
   for(let i=0;i<6;i++){
    const lon=i*TAU/6,lat=[.542,-.326,.143,-.352,.531,-.095][i]
    for(let j=-2;j<=2;j++){
     const a=lon+j*.156,b=lat+Math.sin(i+j)*.218
     m.ball(i%2?leaf:sand,1.117*Math.sin(a)*Math.cos(b),1.117*Math.sin(b),1.117*Math.cos(a)*Math.cos(b),.259,.297,.143,a,0,0,0)
    }
   }
   m.cyl(ivory,0,0,0,1.162,.032,1.162,30)
   m.cyl(sun,0,0,0,.047,2.716)
  },(o,t)=>{o.rotation.z=-.182;o.rotation.y=t})
  obstacle(L,zl,2.589,2.392)
  table(R,zr,1.031,3.551,2.143)
  box(ivory,R,1.057,zr,2.877,.052,1.736)
  box(harbor?pool:mint,R,1.091,zr,2.641,.021,1.579)
  for(let i=0;i<11;i++)box(sand,R+rng(-1.039,1.039),1.112+i*.003,zr+rng(-.446,.446),rng(.237,.61),.033,rng(.141,.52),rng(-.5,.5))
  let p=[R-1.173,1.181,zr+.453]
  for(let j=1;j<=6;j++){
   const a=[R-1.173+j*.381,1.184,zr+Math.cos(j)*.333]
   beam(red,p,a,.026);ball(red,...a,.054);p=a
  }
  for(const s of pair)k.cyl(ivory,R+1.359*s,1.188,zr,.128,1.9,.128,16,PI/2)
  chair(R,zr+1.687,sea)
  if(harbor){ring(red,0,2.812,-2.99,.711,.711,.163);for(let i=0;i<4;i++)ring(ivory,0,2.812,-2.99,.711,.711,.167,i*PI/2-.174,i*PI/2+.174,4)}
  prop(3.683,1.632,2.854,3.505)
 }else if(theme==='painting'){
  const mural=code==='bx',city=code==='bk'
  for(const s of pair)beam(wood,[L+s*1.067,.03,zl+.189],[L+s*.353,3.528,zl-.142],.089)
  beam(wood,[L,.024,zl-.984],[L,3.261,zl-.136],.091)
  box(honey,L,1.02,zl+.108,3.012,.177,.472)
  if(city){
   box(ink,L,2.23,zl+.043,2.731,2.109,.113)
   box(peach,L,2.23,zl+.111,2.589,1.971,.051)
   disk(lemon,L+.531,2.66,zl+.181,.36)
   box(sea,L,1.536,zl+.176,2.542,.509,.048)
   for(const s of pair)box(ink,L+s*.695,2.153,zl+.233,.149,1.279,.039)
   k.wire(walnut,[L-.695,2.704,zl+.267],[L+.695,2.704,zl+.267],.557,.044)
   box(edge,L,1.982,zl+.268,2.496,.167,.047)
  }
  else{
   box(ivory,L,2.231,zl+.035,2.792,2.291,.154)
   box(mural?peach:pool,L,2.222,zl+.122,2.578,2.086,.041)
   disk(sun,L+.521,2.654,zl+.168,.389)
   if(mural){
    for(let j=-3;j<=3;j++)box(next(j+3),L+j*.313,2.136,zl+.206+j*.011,.341,1.331,.077,0,0,-.296)
    for(let j=0;j<4;j++)ring([red,sun,green,blue][j],L,1.656,zl+.318,.999-j*.177,1.066-j*.166,.096,0,PI,14)
   }else{
    box(sea,L,1.642,zl+.182,2.556,.888,.027)
    for(let j=0;j<7;j++)ball(j%2?green:leaf,L-1.005+j*.331,2.137,zl+.206,.247,rng(.19,.638),.059)
    for(let j=0;j<7;j++)box(fog,L+rng(-1,1),rng(1.363,1.912),zl+.272,.276,.031,.036)
   }
  }
  obstacle(L,zl-.234,2.734,1.349)
  table(R,zr,1.047,3.178,1.929)
  k.ball(sand,R-.313,1.146,zr,1.039,.079,.777)
  for(let i=0;i<7;i++){
   const a=i*TAU/7
   ball(next(i),R-.313+Math.cos(a)*.72,1.227,zr+Math.sin(a)*.499,.193,.067,.152)
  }
  cyl(edge,R+1.029,1.363,zr,.309,.619,.267)
  for(let j=-2;j<=2;j++){
   const x=R+1.029+j*.202
   beam(honey,[R+1.029,1.332,zr],[x,2.286,zr+j*.091],.043)
   ball(next(j+2),x,2.323,zr+j*.091,.084,.231,.069,0,-j*.166)
  }
  chair(L+.44,zl+1.627,next(2))
  prop(3.456,2.411,2.893,3.117)
 }else if(theme==='dance'){
  box(walnut,L,1.894,zl-.329,3.573,3.595,.201)
  box(fog,L,1.946,zl-.205,3.311,3.223,.072)
  for(let i=-1;i<=1;i++)box(milk,L+i*.736,1.935,zl-.169,.201,2.724,.017,0,0,-.443)
  for(const s of pair)for(let j=0;j<9;j++)dot(lemon,L+s*1.697,.447+j*.38,zl-.081,.083)
  for(const s of pair)cyl(steel,L+s*1.501,.667,zl+.476,.073,1.333)
  beam(honey,[L-1.751,1.336,zl+.48],[L+1.751,1.336,zl+.48],.094)
  obstacle(L,zl,3.535,1.207)
  counter(R,zr,.969,3.286,1.738,accent)
  deck(R,.969,zr)
  for(let s of pair){speaker(R+s*.978,0,-2.841,1.489);obstacle(R+s*.978,-2.841,1.609,1.091)}
  prop(3.68,1.621)
 }else if(theme==='drums'){
  const conga=code==='bx'
  if(conga){
   for(let i=-1;i<=1;i++){
    const x=L+i*.983,z=zl+(i?.136:-.619),h=1.898+i*.193
    for(const s of pair)beam(edge,[x+s*.439,.042,z],[x+s*.415,h*.516,z],.039)
    cyl([red,sun,aqua][i+1],x,h*.364,z,.486,h*.673,.309)
    cyl([red,sun,aqua][i+1],x,h*.823,z,.458,h*.286,.491)
    for(let j=0;j<3;j++)cyl(steel,x,h*(.687+j*.117),z,.496,.052)
    cyl(ivory,x,h,z,.482,.108)
   }
  }else{
   disk(red,L,.843,zl,.791,1.115);disk(ivory,L,.843,zl+.579,.707)
   disk(ink,L,.843,zl+.626,.261)
   for(const s of pair){
    cyl(red,L+s*.63,1.684,zl-.101,.481,.519)
    cyl(milk,L+s*.63,1.967,zl-.101,.483,.081)
    cyl(steel,L+s*1.39,1.253,zl,.044,2.503)
    cyl(sun,L+s*1.39,2.515,zl,.185,.141,.548)
   }
  }
  obstacle(L,zl,3.472,1.64)
  chair(L,zl+1.458,ink)
  box(ink,R,.989,zr,2.682,1.978,1.181)
  box(edge,R,.964,zr+.608,2.48,1.721,.082)
  for(let j=-1;j<=1;j+=2){
   disk(steel,R+j*.606,.862,zr+.681,.542)
   disk(ink,R+j*.606,.862,zr+.723,.494)
   disk(accent,R+j*.606,.862,zr+.769,.184)
  }
  for(let i=0;i<7;i++)disk(i%2?sun:ivory,R+(i-3)*.306,1.652,zr+.698,.086)
  box(honey,R,2.062,zr,1.044,.173,.226)
  obstacle(R,zr,2.692,1.341)
  prop(2.646,2.179,3.437,2.766)
 }else if(theme==='calligraphy'){
  table(L,zl,.874,3.367,1.942,wood)
  box(ivory,L-.296,.903,zl,1.741,.058,1.463)
  panel(root,sign('墨',ivory,ink,256,256,208),L-.296,.947,zl,1.274,1.263,0,-PI/2,false)
  cyl(ink,L+1.092,.942,zl+.44,.311,.122)
  cyl(edge,L+1.087,1.166,zl-.379,.259,.583)
  for(let i=-2;i<=2;i++){
   const x=L+1.087+i*.156
   beam(honey,[L+1.087,1.116,zl-.379],[x,1.993,zl-.373+i*.108],.043)
   ball(ink,x,2.116,zl-.373+i*.108,.09,.191,.062)
  }
  box(walnut,R,.093,zr,3.091,.182,1.059)
  for(let s of pair)cyl(edge,R+s*1.389,1.996,zr,.088,3.857)
  for(const y of [.524,3.791])beam(honey,[R-1.611,y,zr],[R+1.611,y,zr],.116)
  box(green,R,2.153,zr,2.161,3.229,.072)
  tag('山',R,2.826,zr+.042,1.638,1.338,ivory,ink)
  tag('水',R,1.497,zr+.044,1.638,1.338,ivory,ink)
  obstacle(R,zr,3.127,1.101);chair(L,zl+1.672,red)
  prop(2.171,3.808,3.354,3.228)
 }


 // Shop goods can also be seen in miniature on the counter.
 function pot(x,y,z,s,c){
  cyl(c,x,y+.046*s,z,.198*s,.092*s,.166*s)
  ball(c,x,y+.291*s,z,.361*s,.346*s,.361*s)
  cyl(c,x,y+.586*s,z,.157*s,.315*s,.245*s)
  cyl(c,x,y+.734*s,z,.194*s,.075*s)
  cyl(walnut,x,y+.776*s,z,.151*s,.029*s)
  cyl(ivory,x,y+.333*s,z,.355*s,.066*s)
 }
 function hat(x,y,z,s,c){
  const cap=code==='bx'
  if(cap)ball(c,x,y+.077*s,z+.42*s,.401*s,.061*s,.361*s)
  else cyl(c,x,y+.071*s,z,.644*s,.094*s)
  if(cap)ball(c,x,y+.121*s,z,.422*s,.332*s,.421*s)
  else cyl(c,x,y+.281*s,z,.344*s,.402*s,.417*s)
  if(cap){disk(milk,x,y+.197*s,z+.417*s,.093*s);ball(sun,x,y+.463*s,z,.051*s)}
  else cyl(edge,x,y+.197*s,z,.4*s,.122*s,.423*s)
 }
 function kite(x,y,z,c,s){
  box(c,x,y,z,s*1.079,s*1.079,.079,0,0,PI/4)
  box(sun,x,y,z+.051,s*1.475,.049,.036)
  box(wood,x,y,z+.051,.047,s*1.477,.033)
  for(let j=0;j<3;j++){
   const a=x+Math.sin(j)*s*.162,b=y-s*(.75+j*.221)
   beam(edge,[a,b,z],[x+Math.sin(j+1)*s*.162,b-.221*s,z],.017)
   box(j%2?rose:mint,a,b,z,.152*s,.123*s,.054,0,0,.531)
  }
 }
 function teaTin(x,y,z,c,s=1){
  cyl(c,x,y+.31*s,z,.239*s,.628*s)
  cyl(sun,x,y+.614*s,z,.26*s,.086*s)
  cyl(sun,x,y+.039*s,z,.245*s,.058*s)
  disk(ivory,x,y+.324*s,z+.219*s,.148*s)
  ball(green,x,y+.336*s,z+.252*s,.064*s,.106*s,.031*s,0,-.353)
 }
 function sailboat(x,y,z,s,c){
  box(c,x,y+s*.119,z,s*1.481,s*.223,s*.586)
  box(ivory,x,y+s*.274,z,s*1.612,s*.112,s*.632)
  cyl(walnut,x,y+s*.967,z,s*.042,s*1.326)
  for(let i=0;i<8;i++){
   const w=s*(.721-.084*i)
   box(i===2?c:ivory,x-.061*s-w/2,y+s*(.439+.146*i),z,w,.153*s,.058*s)
   if(i<6)box(i===2?ivory:accent,x+.068*s+w*.391,y+s*(.437+.129*i),z,w*.784,.134*s,.053*s)
  }
  box(red,x+s*.135,y+s*1.601,z,s*.324,s*.192,.047)
 }
 function mask(x,y,z,c,s){
  for(let d of pair){
   ball(c,x+d*.241*s,y,z,.364*s,.293*s,.084*s,0,d*.298)
   ball(edge,x+d*.246*s,y,z+.076*s,.169*s,.124*s,.041*s,0,d*.29)
   for(let j=0;j<3;j++)ball([rose,sun,mint][j],x+d*s*(.457-j*.119),y+s*(.333+j*.119),z-.033*s,.103*s,.3*s,.065*s,0,d*(-.888+j*.322))
  }
  ball(sun,x,y+.119*s,z+.054*s,.087*s)
 }
 function cover(x,y,z,c,s){
  box(c,x,y,z,s,s,.088)
  disk(ink,x,y,z+.059,s*.364,.054)
  disk(ivory,x,y,z+.101,s*.127,.039)
  box(lemon,x,y-s*.426,z+.064,s*.618,.047,.057)
 }
 if(!home&&!food){
  let propHeight=2.694
  const trim=code==='bk'?ink:code==='si'?pool:code==='ts'?plum:accent
  const counterH=1.147
  counter(R,zr,counterH,3.492,1.936,trim,slot===2?ivory:sand)
  tag(code==='qn'?'歡迎光臨':'OPEN',R,.616,zr+.906,1.933,.442,edge,lemon)
  const a=R+.767
  soft(edge,a,1.346,zr,.947,.417,.872,.054)
  box(steel,a,1.792,zr-.194,.897,.539,.324)
  tag('$ '+info.price+'.00',a,1.816,zr-.023,.759,.32,ink,mint)
  for(let j=-1;j<=1;j++)for(let i=0;i<2;i++)box(j===1?sun:ivory,a+j*.234,1.578,zr+.079+i*.193,.149,.072,.123)
  const b=R-.753
  if(theme==='books'){
   const c=code==='ri'?clay:code==='qn'?green:blue
   openRack(L,zl,3.309,4,(y,j)=>{
    for(let i=0;i<13;i++){
     const x=L+(i-6)*.222,h=rng(.511,.812)
     box(next(i+2*j),x,y+h/2,zl+.071,.209,h,.598)
     box(sun,x,y+h*.613,zl+.374,.167,.054,.026)
     box(ivory,x,y+.172,zl+.374,.112,.095,.026)
    }
   })
   page(b,counterH,zr+.224,1.347)
   for(let j=0;j<3;j++)box(j%2?ivory:c,b,counterH+.071+j*.131,zr-.519,.951,.13,.451,.059*j)
   chair(L+.563,zl+1.643,c);propHeight=4.046
   if(code==='mh'){
    cyl(ink,L-1.296,.981,zl+1.793,.054,1.922)
    cyl(edge,L-1.296,.09,zl+1.793,.351,.122)
    cyl(green,L-1.296,2.138,zl+1.793,.226,.45,.433)
    dot(lemon,L-1.296,1.906,zl+1.793,.189)
    obstacle(L-1.296,zl+1.793,.794,.794)
   }
  }else if(theme==='hats'){
   const cap=code==='bx'
   cyl(edge,L,.082,zl,.932,.164)
   cyl(wood,L,1.531,zl,.104,2.997)
   for(let i=0;i<3;i++){
    const y=.657+i*1.024
    beam(wood,[L-1.203,y,zl],[L+1.203,y,zl],.077)
    for(const s of pair){
     cyl(wood,L+s*.93,y+.127,zl,.049,.255)
     hat(L+s*.93,y+.241,zl,1.33,next(i+(s+1)*2))
    }
   }
   obstacle(L,zl,3.149,1.185)
   hat(b,1.165,zr,1.185,cap?red:plum)
   propHeight=3.52
  }else if(theme==='tea'){
   openRack(L,zl,3.446,3,(y,j)=>{
    for(let i=0;i<5;i++)teaTin(L+(i-2)*.589,y,zl+.103,[red,green,edge][(i+j)%3],1.146)
   })
   for(let i=-1;i<=1;i++)teaTin(b+i*.487,1.148,zr+i*.195,[green,red,edge][i+1],.94)
   leafPot(L-1.202,3.14,zl,ivory,.651);leafPot(L+1.179,3.14,zl,ivory,.734)
   propHeight=3.696
  }else if(theme==='pottery'){
   const c=code==='bk'?clay:code==='cp'?green:sea
   cyl(walnut,L,.087,zl,1.018,.166)
   cyl(edge,L,.442,zl,.381,.744,.699)
   spinner(L,.851,zl,1.136,honey)
   pot(L,.908,zl,2.173,c)
   obstacle(L,zl,2.329,2.329)
   for(let j=-1;j<=1;j++)pot(b+.492*j,counterH,zr+(j?.248:-.36),j?.783:1.181,j?c:aqua)
   openRack(R,-2.779,3.263,2,(y,j)=>{
    for(let i=-1;i<=1;i++)pot(R+i*.911,y,-2.661,rng(.786,1.068),[c,ivory,sea][i+1])
   })
   chair(L+.476,zl+1.937,c)
   propHeight=2.714
  }else if(theme==='bikes'){
   const river=code==='ri',c=river?red:aqua
   box(edge,L,.142,zl,3.806,.282,.891)
   for(const s of pair){
    const x=L+s*1.018
    ring(ink,x,1.043,zl,.741,.741,.087,0,TAU,25)
    ring(steel,x,1.043,zl,.656,.656,.026)
    for(let i=0;i<6;i++){
     const dx=.676*Math.cos(i*PI/6),dy=.676*Math.sin(i*PI/6)
     beam(steel,[x-dx,1.043-dy,zl],[x+dx,1.043+dy,zl],.017)
    }
    disk(edge,x,1.043,zl+.051,.094)
   }
   const pts=[[-1.018,1.043],[-.146,.982],[-.442,1.919],[.71,1.91],[1.018,1.043]]
   for(const [a,b] of [[0,1],[1,2],[2,0],[2,3],[3,4],[1,3]])beam(c,[L+pts[a][0],pts[a][1],zl+.081],[L+pts[b][0],pts[b][1],zl+.081],.065)
   box(ink,L-.473,2.022,zl+.084,.612,.162,.293)
   beam(steel,[L+.748,1.882,zl],[L+.631,2.313,zl],.052)
   box(ink,L+.642,2.351,zl,.191,.123,.751)
   if(river){box(honey,L+1.039,1.977,zl,.583,.436,.628);box(sand,L+1.039,2.157,zl,.62,.081,.666)}
   disk(steel,L-.146,.982,zl+.139,.196)
   obstacle(L,zl,3.724,1.08)
   ball(c,b,1.371,zr,.602,.43,.468)
   box(edge,b,1.266,zr+.102,1.262,.141,.896)
   for(let j=-1;j<=1;j++)box(ink,b+j*.213,1.736,zr,.071,.051,.297)
   propHeight=2.559
  }else if(theme==='kites'||theme==='masks'){
   const faces=theme==='masks'
   for(let s of pair)cyl(walnut,L+s*1.535,1.747,zl,.064,3.494)
   box(wood,L,3.496,zl,3.417,.173,.188)
   box(edge,L,.137,zl,3.588,.274,1.073)
   if(faces){
    box(plum,L,1.766,zl,3.057,3.236,.052)
    for(let i=0;i<2;i++)for(let s of pair)mask(L+.733*s,1.073+1.396*i,zl+.117,next(2+i+s),1.163)
    cyl(edge,b,1.684,zr,.036,.998)
    mask(b,1.758,zr+.037,rose,1.288)
   }else{
    for(let i=-1;i<=1;i++){
     const y=2.712-Math.abs(i)*.933
     beam(ink,[L+i,3.463,zl],[L+i,y,zl],.014)
     kite(L+i,y,zl+.129,next(i+1),.941)
    }
    cyl(edge,b,1.698,zr,.036,1.084)
    kite(b,2.007,zr+.068,red,.647)
   }
   obstacle(L,zl,3.563,1.134)
   propHeight=3.611
  }else if(theme==='records'){
   const c=code==='bx'?blue:plum
   table(L,zl,.854,3.531,1.995,c)
   for(const s of pair){
    const x=L+s*.812
    box(wood,x,1.103,zl,1.529,.59,1.691)
    for(let i=0;i<6;i++)cover(x,1.575+(5-i)*.086,zl+(i-2.5)*.255,next(i+s+1),1.248)
    box(honey,x,1.098,zl+.881,1.543,.564,.071)
    tag(s<0?'45 RPM':'33 RPM',x,1.112,zl+.931,1.223,.353,edge,ivory)
   }
   vinyl(b,1.149,zr,.635,c)
   for(const s of pair){speaker(L+s*1.013,0,-2.893,1.404);obstacle(L+s*1.013,-2.893,1.543,1.154)}
   propHeight=2.575
  }else if(theme==='boats'){
   table(L,zl,.767,3.577,1.586,ivory)
   sailboat(L,.773,zl,1.775,red)
   sailboat(b,1.15,zr,.858,sea)
   ring(sea,0,2.466,-3.189,.822,.822,.116)
   for(let i=0;i<8;i++)beam(wood,[0,2.466,-3.196],[1.142*Math.cos(i*PI/4),2.466+1.142*Math.sin(i*PI/4),-3.196],.043)
   disk(wood,0,2.466,-3.119,.226)
   propHeight=3.676
  }else throw Error('Missing shop theme '+theme)
  prop(propHeight,2.304,3.426,3.372)
 }


 // Dinner service, from the kitchen to the dining area.
 function bread(x,y,z,s,c=honey){
  ball(c,x,y+s*.149,z,.489*s,.219*s,.247*s)
  for(let j=-1;j<=1;j++)box(sand,x+j*.206*s,y+s*(j?.333:.366),z,.062*s,.038*s,.241*s,-.42)
 }
 function fish(x,y,z,s){
  ball(pool,x,y+.122*s,z,.429*s,.146*s,.207*s)
  ball(sea,x+.413*s,y+.138*s,z,.116*s,.107*s,.248*s)
  ball(ink,x-.266*s,y+.201*s,z+.093*s,.046*s)
  for(let j=-1;j<=1;j++)box(ivory,x+.043*s+j*.137*s,y+.259*s,z,.034*s,.029*s,.199*s,-.39)
 }
 function burger(x,y,z,s){
  for(let [i,c] of [honey,walnut,sun,green,red].entries())cyl(c,x,y+s*(.052+i*.081),z,s*(i===3?.407:.374),s*.101)
  ball(honey,x,y+.441*s,z,.389*s,.184*s,.387*s)
  for(let i=-1;i<=1;i++)ball(ivory,x+.134*s*i,y+.624*s,z,.043*s,.023*s,.067*s)
 }
 function boba(x,y,z,s,c){
  cyl(c,x,y+.343*s,z,.28*s,.686*s,.202*s)
  cyl(ivory,x,y+.689*s,z,.29*s,.066*s)
  cyl(red,x,y+.834*s,z,.047*s,.462*s)
  for(let i=0;i<10;i++){
   const a=TAU*i/10
   ball(ink,x+.212*s*Math.sin(a),y+.123*s,z+.212*s*Math.cos(a),.059*s)
  }
  disk(ivory,x,y+.41*s,z+.247*s,.107*s)
 }
 function taco(x,y,z,s){
  ball(sun,x,y+.182*s,z,.378*s,.277*s,.153*s)
  for(let j=-1;j<=1;j++){
   ball(j?leaf:red,x+.157*s*j,y+s*(j?.383:.464),z,.097*s)
  }
 }
 function noodles(x,y,z,s){
  cyl(code==='mh'?red:sea,x,y+.166*s,z,.474*s,.333*s,.314*s)
  cyl(ivory,x,y+.328*s,z,.486*s,.053*s)
  cyl(honey,x,y+.358*s,z,.431*s,.018*s)
  cyl(ivory,x-.173*s,y+.386*s,z+.053*s,.149*s,.052*s)
  cyl(sun,x-.173*s,y+.421*s,z+.053*s,.081*s,.037*s)
  for(let i=0;i<3;i++)ball(leaf,x+.162*s,y+.391*s,z+.111*s*(i-1),.057*s)
  for(let i=0;i<2;i++)beam(walnut,[x+.073*s,y+.419*s,z],[x+(.426+.107*i)*s,y+1.011*s,z-.276*s],.026*s)
 }
 function plate(x,y,z,s){
  cyl(ivory,x,y+.058,z,.552*s,.113,.444*s)
  cyl(milk,x,y+.117,z,.468*s,.023)
 }
 function steam(x,y,z){
  for(let j=0;j<3;j++)animated(x,y,z,a=>a.ball(milk,0,0,0,.092,.119,.087,0,0,0,0),(o,t)=>{
   const u=(j/3+t*9/TAU)%1
   o.position.set(x+Math.sin(u*4+j)*.13,y+u*.719,z)
   o.scale.setScalar(Math.max(.012,Math.sin(PI*u)*1.315))
  })
 }
 if(food){
  let aHeight=2.727
  const cafe=slot===4,check=theme==='picnic'||theme==='burger'&&code==='ts'
  const base=1.027
  if(cafe){
   cyl(edge,R,.097,zr,.671,.192,.739)
   cyl(wood,R,.548,zr,.221,.896,.253)
   cyl(edge,R,.91,zr,1.22,.146,1.204,24)
   cyl(code==='bk'?honey:ivory,R,.999,zr,1.293,.091,1.293,26)
   obstacle(R,zr,2.467,2.467)
   chair(R-1.161,zr+1.064,accent)
   chair(R+1.162,zr-1.073,tone)
  }else{
   table(R,zr,base,3.394,1.903,check?ivory:code==='qn'?walnut:sand)
   if(check)for(let i=0;i<9;i++)for(let j=0;j<5;j++){
    if((i+j)%2)box(red,R+.372*(i-4),base+.009,zr+.373*(j-2),.368,.016,.369)
   }
   if(code==='bx'||code==='si'||code==='bk'){
    table(R,zr+1.451,.674,2.979,.667,accent)
   }else{
    chair(R-.819,zr+1.537,accent)
    chair(R+.817,zr+1.537,accent)
   }
  }
  for(const s of pair){
   const x=R+s*(cafe?.554:.826),z=zr+s*(cafe?.248:.015)
   if(theme==='bubble')boba(x,1.048,z,1.297,s===1?rose:peach)
   else if(theme==='noodles')noodles(x,base,z,1.189)
   else if(theme==='coffee'){
    plate(x,1.047,z,.81);mug(x,1.173,z,s===1?accent:blue)
   }else{
    plate(x,1.056,z,cafe?.956:1.134)
    const serve={fish,bakery:bread,picnic:bread,burger,tacos:taco}[theme]
    if(theme==='tacos')for(let i=-1;i<=1;i++)serve(x,1.179,z+.277*i,.977)
    else serve(x,1.179,z,theme==='fish'?1.147:.99)
   }
  }
  if(cafe){
   if(theme==='bakery')mug(R-.128,1.057,zr-.761,sea)
   else leafPot(R+.159,1.054,zr-.803,clay,.472)
   if(theme==='coffee')bread(R,1.047,zr+.782,.812)
  }else{
   bottle(R-.209,base,zr-.58,red,.627)
   bottle(R+.199,base,zr-.573,green,.743)
  }
  if(theme==='bakery'){
   const arch=code==='bk'||code==='cp'
   const c=arch?clay:edge
   box(c,L,1.259,zl-.194,3.238,2.518,1.546)
   if(arch){
    disk(c,L,2.411,zl+.032,1.467,.964)
    for(let i=0;i<9;i++){
     const a=PI*i/8
     box(i%2?honey:clay,L+Math.cos(a)*1.331,2.358+Math.sin(a)*1.335,zl+.55,.444,.44,.178,0,0,a)
    }
    disk(edge,L,2.331,zl+.568,1.059,.151)
   }else{
    box(steel,L,2.719,zl-.171,3.274,.446,1.624)
    for(let i=-2;i<=2;i++)disk(i%2?edge:accent,L+i*.503,2.733,zl+.66,.139,.129)
   }
   box(ink,L,1.663,zl+.651,2.794,1.536,.152)
   lit.box('#fd842d',L,1.802,zl+.734,2.427,1.087,.04)
   for(let j=0;j<2;j++){
    const y=1.287+.527*j
    box(ink,L,y,zl+.763,2.537,.086,.38)
    for(let i=-1;i<=1;i++)bread(L+i*.78,y+.107,zl+.811,.763,sand)
   }
   box(wood,L,.927,zl+.971,3.46,.141,.792)
   for(let i=-1;i<=1;i++)bread(L+.947*i,1.039,zl+1.129,.903)
   obstacle(L,zl+.227,3.407,2.362)
   aHeight=arch?3.797:3.044
  }else if(theme==='coffee'){
   const c=code==='mh'?green:code==='ts'?red:blue
   counter(L,zl,1.014,3.541,1.847,c)
   soft(c,L,1.896,zl-.248,2.571,1.802,.992,.144)
   box(steel,L,1.985,zl+.198,2.282,1.261,.137)
   box(ink,L,1.712,zl+.278,2.074,.772,.074)
   box(steel,L,1.301,zl+.411,2.197,.188,.608)
   for(let i=-1;i<=1;i++){
    disk(ink,L+i*.672,2.416,zl+.307,.19)
    disk(milk,L+i*.672,2.416,zl+.354,.152)
    beam(red,[L+i*.672,2.416,zl+.398],[L+i*.672+.033*i,2.557,zl+.398],.017)
   }
   for(const s of pair){
    cyl(steel,L+s*.553,2.001,zl+.475,.198,.258)
    mug(L+s*.553,1.397,zl+.476)
    cyl(steel,L+s*.741,2.962,zl-.31,.242,.331,.174)
    cyl(ink,L+s*.741,3.152,zl-.31,.238,.069)
   }
   steam(L+.581,1.798,zl+.563)
   aHeight=3.174
  }else if(theme==='bubble'){
   counter(L,zl,1.066,3.538,1.845,rose)
   for(let i=-1;i<=1;i++){
    const x=L+i*.984
    cyl(edge,x,1.197,zl-.291,.433,.244)
    cyl([peach,mint,orchid][i+1],x,1.971,zl-.291,.396,1.29,.383)
    cyl(ivory,x,2.639,zl-.291,.437,.139)
    disk(ink,x,1.806,zl+.114,.118)
    box(steel,x,1.768,zl+.246,.113,.083,.281)
    boba(x,1.073,zl+.608,.942,i?peach:rose)
   }
   tag('珍珠鮮奶',L,.636,zl+.879,2.159,.492,edge,ivory)
  }else if(theme==='noodles'){
   counter(L,zl,.997,3.608,2.082,code==='qn'?red:edge,steel)
   cyl(ink,L,1.094,zl,.893,.197)
   cyl(steel,L,1.622,zl,.798,.941,.764)
   cyl(edge,L,2.106,zl,.866,.087)
   cyl(honey,L,2.149,zl,.761,.057)
   for(let s of pair)box(ink,L+s*.883,1.911,zl,.45,.109,.234)
   for(let j=0;j<7;j++)beam(lemon,[L+.071*j-.216,2.166,zl],[L+.071*j-.216,2.892,zl+.094],.027)
   for(let i=0;i<2;i++)beam(walnut,[L-.518,2.907,zl+.067+i*.093],[L+1.238,3.223,zl+.078+i*.093],.037)
   noodles(L-1.296,1.012,zl+.243,.881);steam(L-.539,2.16,zl-.237)
   aHeight=3.184
  }else if(theme==='picnic'){
   table(L,zl,.761,3.59,2.219,wood)
   box(honey,L,1.237,zl,2.604,.968,1.37)
   for(let i=0;i<4;i++)box(wood,L,.971+i*.196,zl,2.663,.061,1.426)
   for(let i=-4;i<=4;i++)box(sand,L+.274*i,1.246,zl+.717,.114,.886,.081)
   box(red,L,1.731,zl,2.859,.172,1.562)
   ring(wood,L,1.882,zl,.911,1.256,.093,0,PI)
   for(let i=-1;i<2;i++)bread(L+.281*i,1.874,zl+i*.353,1.171)
   bottle(L+.959,1.869,zl,green,1.037)
   for(let i=0;i<3;i++)ball(i?red:leaf,L-1.018,2.001,zl+(i-1)*.403,.217)
   aHeight=3.206
  }else if(theme==='tacos'){
   counter(L,zl,1.039,3.447,1.966,green)
   cyl(steel,L,1.211,zl,.788,.294)
   cyl(lemon,L,1.367,zl,.631,.054)
   disk(steel,L,2.238,zl-.652,.822,.139)
   disk(edge,L,2.238,zl-.558,.667)
   beam(ink,[L-.876,1.153,zl-.647],[L+.971,3.163,zl-.62],.081)
   ball(red,L+.971,3.163,zl-.62,.137)
   for(let s of pair){
    const x=L+s*1.231
    cyl(ivory,x,1.207,zl,.361,.302,.253)
    for(let i=-1;i<2;i++)ball(s>0?leaf:red,x+.179*i,1.39,zl,.129)
   }
   aHeight=3.271
  }else if(theme==='fish'||theme==='burger'){
   counter(L,zl,1.022,3.593,2.006,theme==='fish'?sea:red,steel)
   box(ink,L,1.15,zl,2.683,.255,1.667)
   lit.box(tangerine,L,1.285,zl,2.48,.036,1.39)
   for(let i=-7;i<=7;i++)box(edge,L+i*.173,1.352,zl,.091,.084,1.551)
   for(let s of pair){
    const x=L+s*.593
    if(theme==='fish'){
     for(let i=-1;i<2;i++)fish(x,1.387,zl+.511*i,.949)
    }else burger(x,1.389,zl,1.173)
    steam(x,1.765,zl-.26)
   }
   for(let j=-2;j<=2;j++)disk(j%2?sun:ink,L+j*.527,.663,zl+.979,.123,.119)
   bottle(L+1.527,1.047,zl,green)
   bottle(L-1.527,1.047,zl,red)
   aHeight=2.257
  }else throw Error('Missing food theme '+theme)
  prop(aHeight,theme==='bubble'?2.196:1.953,3.527,cafe?2.578:3.278)
 }
 // A low display opposite the planter leaves the entrance and walking lane clear.
 const fx=seed%2===0?4.296:-4.296,fz=3.186
 if(blocks.every(b=>Math.abs(fx-b.x)>b.w/2+1.13||Math.abs(fz-b.z)>b.d/2+.49)){
  if(home){
   box(edge,fx,.228,fz,2.319,.455,.851)
   soft(tone,fx,.539,fz,2.324,.261,.932,.112)
   for(const s of pair)soft(tone,fx+s*1.064,.693,fz,.246,.413,.917,.106)
   if(theme==='painting'||theme==='maps'||theme==='calligraphy')page(fx,.674,fz,.963)
   else{
    for(const s of pair)soft(s===1?rose:ivory,fx+s*.563,.818,fz,.599,.222,.648,.086,s*.3)
   }
   obstacle(fx,fz,2.362,.961)
  }else if(food){
   box(wood,fx,.31,fz,2.39,.621,1.001)
   for(let j=0;j<3;j++)box(honey,fx,.169+.19*j,fz+.505,2.41,.118,.051)
   for(let i=0;i<3;i++){
    const x=fx+(i-1)*.702
    if(theme==='bakery')bread(x,.63,fz,.724)
    else if(theme==='fish')fish(x,.658,fz,.658)
    else if(theme==='picnic'||theme==='tacos'||theme==='burger')leafPot(x,.623,fz,ivory,.464,true)
    else if(theme==='bubble')teaTin(x,.631,fz,next(i),.93)
    else bottle(x,.63,fz,next(i),.596)
   }
   obstacle(fx,fz,2.417,1.039)
  }else{
   table(fx,fz,.48,2.273,.961,wood)
   if(theme==='books')page(fx,.48,fz,1.27)
   if(theme==='pottery')for(let j=-1;j<=1;j++)pot(fx+j*.666,.479,fz,.802,next(j+1))
   if(theme==='tea')for(let j=-1;j<=1;j++)teaTin(fx+j*.638,.479,fz,next(j+1),.989)
   if(theme==='masks')for(let s of pair)mask(fx+s*.533,.697,fz,s>0?red:mint,.797)
   if(theme==='hats')for(let s of pair)hat(fx+s*.526,.485,fz,.802,s>0?blue:clay)
   if(theme==='boats')sailboat(fx,.483,fz,.627,sea)
   if(theme==='records')for(let s of pair)vinyl(fx+s*.53,.479,fz,.438,s>0?red:sun)
   if(theme==='bikes'||theme==='kites')for(let j=-1;j<=1;j++){
    const x=fx+j*.571
    cyl(next(j+1),x,.757,fz,.154,.529)
    for(let s of pair)cyl(sand,x,.745+s*.249,fz,.195,.058)
   }
  }
 }
 if(spots.length!==3)throw Error('Incomplete interior '+door)
 k.done(root)
 lit.done(root,false,false,bright)
 return {root,indoors:true,spawn:{x:0,z:1.585},blocks,spots,locals:[],
  update(t,night){bright.emissiveIntensity=.26+night*.651;for(const move of motion)move(t)}
 }
}

import * as T from 'three'
import { Kit, group, PI, TAU, interp } from './kit.js'

const ink=0x283f46, blue=0x187472, mint=0x69c8af, ivory=0xffefc3, honey=0xffba3b
const red=0xec4b34, cherry=0xa83229, oak=0xc5783b, nut=0x81442e, brass=0xd59031
const half=PI/2, sin=Math.sin, cos=Math.cos
function cutout(points,depth){
 const path=new T.Shape(points.map(([x,y])=>new T.Vector2(x,y)))
 path.closePath()
 return new T.ExtrudeGeometry(path,{depth,bevelEnabled:false,steps:1})
}
function ring(k,c,x,y,z,r,t,rx=0,ry=0,segments=20){
 k.draw(new T.TorusGeometry(r,t,5,segments),c,x,y,z,1,1,1,rx,ry)
}
function foot(k,x,height,wood){
 k.cyl(ink,x,.061,0,.165,.122,.205,8)
 k.cyl(wood,x,height/2,0,.044,height,.065,8)
 for(const y of [.173,height-.12])k.cyl(honey,x,y,0,.075,.08,.075,8)
}
function bells(root){
 const k=new Kit(), hang=[]
 for(const x of [-1.74,1.74]){
  foot(k,x,3.2,0xd09942)
  for(let j=0;j<5;j++)k.cyl(nut,x,.55*j+.56,0,.064,.025,.064,8)
  k.beam(nut,[x,2.63,0],[x*.78,3.03,0],.032)
 }
 k.beam(0xd09942,[-1.93,3.032,0],[1.93,3.032,0],.062)
 for(const x of [-1.74,1.74])k.beam(blue,[x-.081,3.032,0],[x+.081,3.032,0],.081)
 k.done(root)
 const colors=[0x27b6aa,0xff574e,0x4c94cd,0xffab31,0xee716e,0x29a39b]
 colors.forEach((c,i)=>{
  const p=group(root,(i-2.5)*.524,3.022,0), y=-(i%2?.732:.433)
  hang.push(p)
  k.cyl(ink,0,y/2,0,.012,-y,.012,5)
  k.ball(honey,0,y+.156,0,.052)
  k.ball(c,0,y,0,.195,.167,.195)
  k.cyl(c,0,y-.079,0,.187,.167,.204)
  k.cyl(ivory,0,y-.161,0,.205,.043)
  k.cyl(ink,0,y-.186,0,.171,.012)
  for(let j=0;j<7;j++){
   const a=j*TAU/7
   k.ball(ivory,.189*sin(a),y-.066,.189*cos(a),.029,.033,.029,0,0,0,0)
  }
  k.ball(0xffffff,-.067,y+.063,.139,.033,.059,.032,0,0,-.39)
  k.cyl(red,0,y-.285,0,.014,.23,.014,5)
  k.ball(honey,0,y-.229,0,.064)
  // Painted paper slips below the glass clappers.
  k.box(i%2?ivory:colors[5-i],0,y-.615,0,.157,.475,.017)
  k.box(c,0,y-.803,.013,.154,.045,.01)
  k.box(i%2?red:ivory,0,y-.529,.013,.081,.081,.015,0,0,PI/4)
  k.done(p)
 })
 return t=>hang.forEach((p,i)=>{
  p.rotation.z=.126*sin(t*2.65-i*.68)+.069*sin(1.4*t-i*.62)
  p.rotation.x=.031*cos(t*2.02+i*.8)
  p.rotation.y=.245*sin(t*1.6+i)
 })
}
function pinwheels(root){
 const k=new Kit(), blades=new Kit(), spin=[]
 const back=cutout([[0,0],[-.009,.375],[.344,.362],[.165,.063]],.025)
 const fold=cutout([[0,0],[.344,.362],[.285,.063],[.173,-.029]],.028)
 const colors=[[red,0xb72c27],[0x20b0a2,blue],[honey,0xe58522],[0xffe8aa,0xfaa766]]
 for(let i=0;i<3;i++){
  const x=(i-1)*1.243,y=[2.21,2.672,2.349][i]
  foot(k,x,y+.06,0xa66a3f)
  k.cyl(blue,x,y*.52,0,.061,.08)
  k.cyl(ink,x,y,.029,.079,.257,.079,10,half)
  k.cyl(honey,x,y,.218,.096,.064,.095,12,half)
  k.ball(red,x,y,.253,.046,.046,.021)
  const rotor=group(root,x,y,.105)
  spin.push(rotor)
  for(let j=0;j<4;j++){
   const [bright,tone]=colors[(i+j)%4],a=j*half
   blades.draw(back,tone,0,0,0,1,1,1,0,0,a)
   blades.draw(fold,bright,0,0,.027,1,1,1,0,0,a)
  }
  blades.done(rotor)
 }
 k.done(root)
 return t=>spin.forEach((p,i)=>{
  p.rotation.z=i*.87-(t*(1.73+i*.49)+.63*sin(t*1.35+i*.33))
 })
}
function pond(root){
 const k=new Kit()
 k.soft(ink,0,.135,0,2.257,.27,.954,.117)
 k.soft(blue,0,.338,0,2.448,.441,1.061,.158)
 k.soft(mint,0,.532,0,2.555,.147,1.17,.071)
 k.soft(blue,0,.598,0,2.43,.048,1.052,.023)
 k.soft(0x459fb8,0,.617,0,2.32,.033,.971,.016)
 for(let i=-4;i<=4;i++)k.box(i%2?mint:ivory,i*.223,.318,.529,.089,.089,.016,0,0,PI/4)

 // A copper spout feeding the pool.
 const sx=.931
 k.cyl(ink,sx,.72,-.148,.144,.218,.163)
 k.cyl(brass,sx,.996,-.148,.071,.457,.071)
 for(const y of [.829,1.166])k.cyl(honey,sx,y,-.148,.102,.059)
 k.beam(brass,[sx,1.161,-.148],[sx-.064,1.341,-.148],.071)
 k.beam(brass,[sx-.064,1.341,-.148],[.526,1.341,-.148],.071)
 k.beam(brass,[.539,1.337,-.148],[.501,1.23,-.148],.075,.096)
 k.cyl(honey,.497,1.236,-.148,.098,.075)
 k.cyl(0x99e2ef,.497,.932,-.148,.04,.558,.021,8)
 for(const [x,z,s] of [[-.854,-.11,.241],[-.516,-.277,.13],[-.984,.207,.113],[.92,.237,.122]]){
  const pad=new T.CylinderGeometry(s,s,.022,16,1,.21,TAU-.57)
  k.draw(pad,0x75a83b,x,.659,z,1,1,1,0,1.17+x)
 }
 for(let i=0;i<8;i++){
  const a=TAU*i/8
  k.ball(i%2?0xffded6:0xff829e,-.86+.091*sin(a),.717,-.11+.091*cos(a),.064,.049,.119,a,-.371)
 }
 k.ball(honey,-.86,.753,-.11,.066)
 k.done(root)
 const fish=group(root)
 k.ball(0xff7a1c,0,0,0,.096,.064,.217)
 k.ball(ivory,.003,.034,.024,.093,.042,.071)
 k.ball(red,-.016,.033,.131,.061,.027,.057)
 for(let s of [-1,1]){
  k.ball(ink,s*.041,.028,.17,.019)
  k.ball(0xffac40,s*.098,.01,.042,.044,.014,.094,-s*.74)
  k.ball(0xff9b24,s*.042,0,-.211,.046,.017,.109,-s*.49)
 }
 k.done(fish,false)
 const splash=group(root,.497,.649,-.148)
 ring(k,0xaff5eb,0,0,0,.18,.012,half)
 ring(k,0x86dedd,0,0,0,.117,.019,half)
 k.done(splash,false)
 const spray=group(root,.497,.66,-.148)
 for(let i=0;i<7;i++){
  const a=TAU*i/7
  k.ball(0xc0f6ec,.087*sin(a),.023+(i%3)*.031,.087*cos(a),.025,.05,.025,a,-.466)
 }
 k.done(spray,false)
 return t=>{
  const a=t*.87, v=sin(a), u=cos(a)
  fish.position.set(-.093+.566*u,.647,.118+.19*v)
  fish.rotation.y=Math.atan2(-.566*v,.19*u)+.107*sin(6*t)
  splash.scale.setScalar(.83+.217*sin(t*5))
  spray.scale.y=1+.46*cos(8*t)
  spray.rotation.y=.8*t
 }
}
function cart(root){
 const k=new Kit()
 k.soft(cherry,-.138,.644,0,1.847,.727,.935,.072)
 k.soft(red,-.138,.713,0,1.876,.673,.949,.075)
 for(let y of [.423,.97])k.box(ivory,-.135,y,0,1.901,.058,.975)
 k.soft(mint,-.138,1.07,0,1.942,.115,1.018,.053)
 for(let x of [-.579,.302]){
  k.soft(ivory,x,1.146,0,.832,.054,.826,.026)
  k.soft(blue,x,1.197,.146,.264,.067,.072,.024)
 }
 for(const s of [-1,1]){
  k.beam(ink,[.756,.933,s*.338],[1.176,1.062,s*.338],.041)
  k.box(ink,.605,.219,s*.316,.072,.405,.072)
  k.cyl(ink,.605,.05,s*.316,.08,.10)
  const z=s*.528
  ring(k,ink,-.627,.336,z,.287,.047)
  ring(k,ivory,-.627,.336,z,.237,.021)
  for(let j=0;j<6;j++){
   const a=j*PI/6
   k.box(ivory,-.627,.336,z,.477,.024,.022,0,0,a)
  }
  k.cyl(honey,-.627,.336,z,.086,.105,.086,10,half)
 }
 k.beam(nut,[1.176,1.062,-.425],[1.176,1.062,.425],.052)
 // Embossed frozen treats on a scalloped enamel plaque.
 k.ball(ivory,.167,.701,.473,.405,.238,.027)
 for(let i=-1;i<=1;i++){
  let x=.164+i*.152
  k.box(oak,x,.612,.514,.043,.126,.023)
  k.soft([red,0x21978e,honey][i+1],x,.749,.524,.125,.204,.063,.031)
  k.box(ivory,x-.018,.781,.556,.019,.079,.009)
 }
 for(let x of [-.949,-.78,-.631,-.482,-.333,.664])k.ball(0xffca60,x,.781,.477,.028)
 // A strip of striped paper cups and a brass hand bell.
 for(let i=0;i<3;i++){
  let x=-.923+i*.198
  k.cyl([blue,red,blue][i],x,1.284,-.254,.092,.229,.064)
  for(let y of [1.348,1.396])k.cyl(ivory,x,y,-.254,.098,.031)
 }
 k.cyl(nut,.576,1.234,-.232,.16,.105)
 k.cyl(honey,.576,1.352,-.232,.059,.159,.143)
 k.ball(ink,.576,1.471,-.232,.044)
 k.done(root)
}
function gramophone(root){
 const k=new Kit()
 for(const x of [-1,1])for(const z of [-.334,.334])k.box(nut,x,.135,z,.101,.27,.101)
 k.soft(nut,0,.422,0,2.314,.517,.932,.048)
 k.box(oak,0,.416,.463,2.224,.426,.038)
 k.soft(0xe69a4f,0,.695,0,2.384,.126,.982,.047)
 for(const x of [-.787,.787]){
  k.box(ink,x,.418,.492,.638,.342,.033)
  for(let i=-3;i<=3;i++)k.box(brass,x+.078*i,.418,.513,.023,.341,.032)
 }
 k.box(nut,0,.417,.487,.773,.34,.027)
 k.box(honey,0,.472,.505,.508,.099,.018)
 k.box(ink,.086,.472,.518,.022,.101,.01)
 for(const x of [-.242,0,.242])k.cyl(brass,x,.307,.518,.052,.061,.052,10,half)
 // Fluted brass bell. The turned profile returns into the throat.
 const flared=[[.056,0],[.09,.197],[.132,.341],[.242,.489],[.422,.594],
  [.412,.599],[.226,.515],[.115,.357],[.072,.208],[.04,0]]
 const bell=new T.LatheGeometry(flared.map(([r,y])=>new T.Vector2(r,y)),14)
 const mount=new T.Vector3(.553,.921,-.326)
 const axis=new T.Vector3(.294,.476,.825).normalize()
 const angle=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),axis)
 const mouth=mount.clone().addScaledVector(axis,.597)
 k.cyl(nut,mount.x,.838,mount.z,.087,.171,.111)
 k.draw(bell,0xffae29,...mount.toArray(),1,1,1,angle)
 k.draw(new T.TorusGeometry(.412,.027,5,28),honey,...mouth.toArray(),1,1,1,
  new T.Quaternion().setFromUnitVectors(new T.Vector3(0,0,1),axis))
 k.draw(new T.CylinderGeometry(.118,.12,.012,16),0x9d4623,
  ...mount.clone().addScaledVector(axis,.36).toArray(),1,1,1,angle)
 for(let i=0;i<14;i++){
  const theta=i*TAU/14
  const p=(r,y)=>new T.Vector3(r*sin(theta),y,r*cos(theta)).applyQuaternion(angle).add(mount).toArray()
  k.beam(0xffce52,p(.118,.358),p(.228,.515),.009)
  k.beam(0xffce52,p(.228,.515),p(.409,.594),.009)
 }
 k.box(0x363632,-.525,.786,0,1.08,.083,.853)
 k.cyl(brass,-.119,.877,-.281,.085,.15)
 k.beam(ivory,[-.119,.935,-.281],[-.308,.947,.134],.025)
 k.box(honey,-.331,.93,.156,.108,.055,.097,.46)
 k.done(root)
 const disk=group(root,-.602,.854,0)
 k.cyl(0x192832,0,0,0,.399,.057,.399,32)
 for(const r of [.189,.261,.328])ring(k,0x44575b,0,.029,0,r,.005,half,0,30)
 k.cyl(red,0,.031,0,.131,.012,.131,24)
 k.box(ivory,0,.041,.068,.137,.008,.041)
 k.cyl(honey,0,.06,0,.031,.072)
 k.done(disk,false)
 return t=>{disk.rotation.y=-t*3.49}
}
function piano(root){
 const k=new Kit()
 k.soft(nut,0,.745,-.21,2.26,1.475,.592,.047)
 k.box(oak,0,.428,.091,2.183,.766,.055)
 k.soft(0xda8740,0,1.25,-.015,2.308,.476,.455,.053)
 k.box(nut,0,.859,.162,2.404,.181,.715)
 for(let s of [-1,1]){
  const x=s*1.107
  k.box(oak,x,.419,.37,.122,.804,.146)
  k.box(brass,x,.072,.37,.139,.144,.164)
  k.soft(oak,x,.981,.295,.146,.19,.453,.03)
  k.box(0xdf8f48,x,.168,.035,.141,.132,.929)
  k.box(nut,x*.718,1.307,.225,.398,.204,.033)
  k.box(brass,x*.718,1.307,.254,.091,.091,.024,0,0,PI/4)
 }
 k.soft(0xebb363,0,1.488,-.122,2.406,.098,.846,.038)
 k.box(nut,0,.134,.157,.519,.169,.183)
 for(let i=-1;i<=1;i++)k.soft(honey,i*.14,.105,.271,.062,.05,.238,.023)
 for(let i=0;i<21;i++){
  const x=(i-10)*.098
  k.box(ivory,x,.984,.356,.094,.087,.342)
  if(i<20 && i%7!==2 && i%7!==6)k.box(ink,x+.049,1.055,.289,.054,.069,.18)
 }
 // A small open score with paired staves and a raised center fold.
 for(let s of [-1,1]){
  k.box(nut,s*.222,1.317,.273,.45,.481,.03,s*.087,.25)
  k.box(ivory,s*.222,1.325,.291,.427,.435,.029,s*.087,.25)
  for(const y of [1.246,1.394]){
   for(let j=-1;j<=1;j++){
    const h=y+.026*j
    k.box(nut,s*.222,h,.313+.253*(h-1.325),.359,.007,.01,s*.087,.25)
   }
   for(let i=0;i<4;i++){
    const x=-.135+.083*i,h=y+.023*sin(2*i+s+y*51)
    const z=.324+.253*(h-1.325)-.087*s*x
    k.ball(ink,s*.222+x,h,z,.022,.016,.012,0,0,0,0)
    k.box(ink,s*.222+x+.016,h+.029,z+.006,.009,.061,.012,0,.25)
   }
  }
 }
 k.box(brass,0,1.107,.296,.967,.038,.115)
 k.done(root)
}
function winter(root,lanterns){
 const k=new Kit(),g=new Kit()
 const left=[-1.77,2.811,0],right=[1.77,2.811,0]
 for(let side of [-1,1]){
  const x=1.77*side
  foot(k,x,2.865,blue)
  k.ball(honey,x,2.901,0,.092)
  k.cyl(ink,x,.339,0,.071,.44,.087,8)
 }
 k.wire(ink,left,right,.271,.021,18)
 const star=cutout(Array.from({length:10},(_,i)=>{
  const angle=i*PI/5,r=i%2?.14:.296
  return [r*sin(angle),r*cos(angle)]
 }),.053)
 for(let i=0;i<5;i++){
  const [x,y]=interp(left,right,.1+i*.2,.271)
  const size=i===2?1.075:i%2?.837:.97
  const h=y-(i%2?.437:.645)
  k.beam(honey,[x,y,0],[x,h,0],.013)
  if(lanterns){
   const c=i%2?0xff8727:0xe83c22
   g.ball(c,x,h,0,.263*size,.31*size,.227*size,0,0,0,2)
   for(let side of [-1,1]){
    k.cyl(cherry,x,h+side*.289*size,0,.137*size,.073*size,.137*size)
    k.cyl(honey,x,h+side*.324*size,0,.146*size,.024*size,.146*size)
    for(let a of [.107,.195]){
     const r=Math.sqrt(1-(a/.31)**2)*size
     const rib=new T.TorusGeometry(1,.032,4,16)
     k.draw(rib,cherry,x,h+side*a*size,0,.266*r,.232*r,.196*r,half)
    }
   }
   k.ball(honey,x,h-.377*size,0,.054*size)
   k.cyl(red,x,h-.519*size,0,.039*size,.213*size,.064*size,7)
  }else{
   k.draw(star,brass,x,h,-.05,size*1.083,size*1.083,1,0,0,i%2?-.21:.13)
   g.draw(star,0xffd751,x,h,.003,size,size,1,0,0,i%2?-.21:.13)
   g.draw(star,ivory,x,h,.059,size*.66,size*.66,.47,0,0,i%2?-.21:.13)
   k.beam(brass,[x,y-.088,0],[x,y-.211,0],.031)
  }
 }
 for(let i=1;i<=4;i++){
  const [x,y]=interp(left,right,i*.2,.271)
  k.cyl(honey,x,y-.057,0,.038,.122)
  g.ball(ivory,x,y-.165,0,.063,.088,.063)
 }
 k.done(root)
 const mat=new T.MeshLambertMaterial({vertexColors:true,emissive:lanterns?0xff4210:0xffb72c})
 g.done(root,false,false,mat)
 return (t,night)=>{mat.emissiveIntensity=.226+night*(.63+.151*sin(t*2.87))}
}
export function makeDecor(index,choice){
 const root=group()
 const build=[[bells,pinwheels],[pond,cart],[gramophone,piano],[g=>winter(g,false),g=>winter(g,true)]][index][choice]
 const update=build(root)??(()=>{})
 root.name='Garden • '+['Wind bells','Pinwheels','Koi pond','Ice cart','Gramophone','Piano','Stars','Lanterns'][index*2+choice]
 update(0,0)
 return {root,update}
}

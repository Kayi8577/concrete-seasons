import * as T from 'three'
import {Kit,PI,TAU,clamp,group,rand,canvas,panel,sign} from './kit.js'
import {makeActor} from './actors.js'

const {sin,cos,abs}=Math
const sides=[-1,1], steel='#485568', iron='#283948', white='#fff2d4', blue='#325874'
const rgb=(a,b,t)=>new T.Color(a).lerp(new T.Color(b),t)
const basic=()=>new T.MeshBasicMaterial({vertexColors:true})
const text=(g,label,bg,fg,x,y,z,w,h,angle=0,size=79)=>{
 const ratio=w/h
 return panel(g,sign(label,bg,fg,Math.round(120*ratio),120,size),x,y,z,w,h,angle,0,false)
}
const vertexShader=`
varying vec3 point;
void main(){
 vec4 p=modelMatrix*vec4(position,1.);
 point=p.xyz;
 gl_Position=projectionMatrix*viewMatrix*p;
}`
const shaderHead=`
varying vec3 point;
uniform float night,time;
uniform vec3 sun;
uniform float ferryX,boat;
float hash(vec2 p){
 vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
 q+=dot(q,q.yzx+33.33);
 return fract((q.x+q.y)*q.z);
}
void main(){
 vec3 dir=normalize(point-cameraPosition);
`
// The horizon, sun glints and waves share one travelling light direction.
function river(scene,boat){
 const uniforms={night:{value:0},time:{value:0},sun:{value:new T.Vector3()},boat:{value:boat?1:0},ferryX:{value:0}}
 function layer(geometry,source){
  const material=new T.ShaderMaterial({uniforms,vertexShader,side:T.DoubleSide,
   fragmentShader:shaderHead+source+`
   #include <colorspace_fragment>
   }`})
  const mesh=new T.Mesh(geometry,material)
  scene.add(mesh)
  return mesh
 }
 const sky=layer(new T.SphereGeometry(395,24,14),`
 float h=smoothstep(-.047,.192,dir.y);
 vec3 haze=mix(vec3(1.,.81,.57),vec3(.114,.549,.873),h);
 vec3 color=mix(haze,mix(vec3(.34,.20,.34),vec3(.021,.037,.12),h),night);
 vec2 star=dir.xy*92.;
 color+=.75*night*step(.966,hash(floor(star)))*(1.-smoothstep(.02,.14,length(fract(star)-.5)));
 float d=distance(dir,sun);
 color+=vec3(1.,.66,.24)*.48*exp(-d*10.);
 color=mix(color,vec3(1.,.93,.59),1.-smoothstep(.039,.041,d));
 gl_FragColor=vec4(color,1.);
 `)
 const water=layer(new T.PlaneGeometry(490,390),`
 float far=1.-smoothstep(.02,.53,-dir.y);
 vec2 uv=point.xz;
 vec2 p=vec2(uv.x*1.03+time*.72,uv.y*6.);
 float r=hash(floor(p));
 float tint=.56+.17*sin(uv.y*3.+time*2.)+.21*sin(uv.y*5.4+uv.x*.85-time*2.);
 float shimmer=step(.72,r)*(1.-smoothstep(.12,.46,length(fract(p)-.5)));
 float sunpath=pow(max(0.,dot(normalize(dir.xz),normalize(sun.xz))),110.);
 float strip=hash(vec2(floor((uv.x-uv.y*.25+tint*1.6)/3.2),0.));
 vec3 color=mix(mix(vec3(.055,.41,.51),vec3(.38,.70,.72),far),mix(vec3(.014,.071,.15),vec3(.112,.193,.32),far),night);
 color*=.88+.17*tint-.28*far*strip;
 color+=vec3(.75,.87,.86)*(.099*shimmer+.059*smoothstep(.82,.94,tint))*(1.-night*.7);
 color+=vec3(1.,.73,.39)*sunpath*(.19+shimmer*.57)*(.36+.64*far);
 color+=vec3(.85,.42,.12)*night*far*step(.83,strip)*tint*shimmer;
 vec2 offset=(point.xz-vec2(ferryX,0.))/vec2(8.4,3.6);
 color*=1.-boat*.52*(1.-smoothstep(.6,1.3,length(offset)+tint*.09));
 gl_FragColor=vec4(color,1.);
 `)
 water.rotation.x=-PI/2;water.position.z=-69
 const clouds=group(scene),k=new Kit(),r=rand(430),mat=basic()
 for(let i=0;i<38;i++){
  let x=r(-234,234),y=r(32,54),z=r(-157,-89),s=r(1.79,4.6)
  for(let j=-2;j<=2;j++)k.ball('#fff5de',x+j*s*1.8,y+r(-.28,.28),z,2.3*s,(1.09-.27*abs(j))*s,s)
 }
 mat.fog=false;k.done(clouds,false,false,mat)
 return (x,y,z,yaw,pitch,t,n,reverse,vehicle)=>{
  uniforms.ferryX.value=vehicle
  sky.position.set(x,y,z)
  clouds.position.x=1.6*t
  mat.color.copy(rgb('#fffbef','#7d7398',n))
  uniforms.night.value=n;uniforms.time.value=t
  const angle=-yaw+.29*reverse
  uniforms.sun.value.set(sin(angle),Math.max(.08,.227-pitch),-cos(angle)).normalize()
 }
}

function waterfront(scene,high){
 const k=new Kit(),windows=new Kit(),lit=new Kit(),mat=basic(),r=rand(138)
 const plane=new T.PlaneGeometry()
 const colors=['#869eaf','#a0adb6','#7393a7','#919ba9','#698fa4','#a9a9a2','#a5918e']
 function building(x,z,w,h,d,base,detail=0){
  const c=colors[Math.floor(r(0,colors.length))]
  k.box(c,x,base+h/2,z,w,h,d)
  if(detail)k.box('#70808f',x,base+h+.17,z,w+.13,.34,d+.07)
  if(!detail)return
  let rows=Math.min(17,Math.floor(h/1.6)),step=h/(rows+.7)
  for(let j=0;j<rows;j++){
   const sy=base+h-(j+.86)*step
   for(let i=0;i<5;i++){
    const dx=(i-2)*.182
    const bright=r()>.71
    const b=bright?lit:windows
    b.draw(plane,bright?'#ffe9a1':'#4b7389',x+dx*w,sy,z+d/2+.015,w*.106,step*.47,1)
    if(detail===2 && i<3){
     for(let side of sides)b.draw(plane,bright?'#fee099':'#45677d',x+(w/2+.01)*side,sy,z+(i-1)*d*.28,1.06,step*.43,1,0,side*PI/2)
    }
   }
  }
 }
 const extra=high ? 1:-6
 for(let layer=0;layer<3;layer++){
  const band=[-145,-113,-86][layer]
  for(let x=-233;x<226;){
   const w=r(4.4,10),d=r(5,10),h=r(8,18)+(2-layer)*6+extra*r(.5,1.2),z=band+r(-6,4)
   building(x,z,w,h,d,0,layer)
   if(r()>.25){
    const b=r(.7,5.6)
    k.box('#708897',x,h+b/2,z,w*.66,b,d*.72)
    if(r()>.65)k.cyl('#687f8b',x,h+b+1.6,z,.103,4,.103,5)
   }
   x+=w+r(.7,2.1)
  }
 }
 // A stepped Art Deco tower, a terraced silver spire and the glass harbour beacon.
 function landmark(x,z,type){
  const h=(type===1?28:34)+extra
  building(x,z,10,h,9,0,2)
  const c=type===0?'#c9b9a8':type===1?'#a4b7bd':'#779db2'
  if(type===2) {
   k.cyl(c,x,h-2,z,4,19,7,4,0,0,PI/4)
   for(let dx of sides)k.beam('#c7d1ce',[x+dx*5,h-11,z+4.95],[x-dx*2.9,h+7,z+2.9],.17)
  }else{
   for(let j=-3;j<=3;j++)k.box(c,x+j*1.34,h*.64,z+4.58,.31,h*.74,.44)
   if(!type){
    k.box(c,x,h+2,z,7.9,5,7.9).box(c,x,h+6,z,5,5.5,5)
    for(let i=-1;i<=1;i++)k.box('#78949e',x+i*1.15,h+6,z+2.51,.5,4,.05)
   }else for(let j=0;j<6;j++)k.cyl(c,x,h+j*1.55,z,4.8-j*.67,2,5.3-j*.67,8)
  }
  k.cyl('#ced1cf',x,h+9,z,.68,3,1.35,8).cyl('#657f99',x,h+13,z,.1,6,.33,7)
  lit.ball('#ff9158',x,h+16,z,.22)
 }
 landmark(-104,-97,2);landmark(-46,-95,0);landmark(8,-105,1);landmark(78,-98,0);landmark(144,-109,2)
 k.box('#8e7e74',0,.6,-87,488,1.4,32).box('#94ae76',0,1.42,-87,488,.28,32)
 for(let x=-170;x<173;x+=2.6){
  k.cyl('#73554a',x,2.3,-73,.29,2.4,.32,5)
  k.ball(r()>.48?'#81a967':'#599471',x,r(3,4.5),-73,2.4,r(1.6,2.5),1.8,0,0,0,0)
  if(r()>.92){
   k.box('#856854',x,.86,-65,4,.35,17)
   for(let z=-70;z<-56;z+=3)for(let side of sides)k.cyl('#614c43',x+1.6*side,.58,z,.21,1.9,.21,5)
  }
 }
 k.done(scene,false,false);windows.done(scene,false,false)
 lit.done(scene,false,false,mat)
 return night=>mat.color.copy(rgb('#6f9fb8','#ffedbf',night))
}

function bridge(scene,cantilever){
 const g=group(scene,0,0,cantilever?-37:-53),k=new Kit(),lights=new Kit()
 const metal=cantilever?'#986348':'#826b5e',trim=cantilever?'#bd8d62':'#ccaa86'
 const y=cantilever?8.7:5.45,top=y+(cantilever?12.2:11)
 const span=cantilever?68:81
 const xs=Array.from({length:5},(_,j)=>(j-2)*span-5)
 k.box('#705b4e',0,y,0,388,.77,4.8).box('#c09c72',0,y+.42,0,388,.27,5.1)
 for(let x=-180;x<=180;x+=4){
  k.box(metal,x,y+.89,2.3,.13,1.1,.13)
  lights.box('#fff0ae',x,y+1.53,2.3,.23,.19,.21)
 }
 k.box(metal,0,y+1.3,2.3,386,.12,.14)
 for(let x of xs){
  k.box('#978473',x,1.25,0,5.1,3,8.6).box('#ceb398',x,2.74,0,5.6,.54,8.9)
  for(let side of sides){
   const z=side*2.8
   if(cantilever){
    for(let s of sides)k.box(metal,x+s*1.65,(top+3)/2,z,.62,top-2,.67)
    for(let j=3;j<top-1;j+=2.4){
     k.box(trim,x,j,z,3.68,.18,.53)
     k.beam(metal,[x-1.6,j,z],[x+1.6,j+2.4,z],.14)
     k.beam(metal,[x+1.6,j,z],[x-1.6,j+2.4,z],.14)
    }
    k.box(metal,x,top+.6,z,4.4,.77,.86)
   }else{
    for(let s of sides){
     k.box('#b49b86',x+s*1.58,(top+3)/2,z,1.13,top-2,1.7)
     k.beam(trim,[x+s*1.6,top-3,z],[x,top-1,z],.56)
    }
    k.box(trim,x,top,z,5.2,1.6,2)
    for(let dy of [0,3,7])k.box('#a78a71',x,top-dy,z,5.36,.41,2.15)
   }
  }
  k.box(metal,x,top-.4,0,.63,.6,5.64)
 }
 for(let x of xs.slice(0,-1)){
  const points=28
  const arch=t=>y+(top-y)*(cantilever?1-.77*Math.pow(4*t*(1-t),.64):1-3.33*t*(1-t))
  for(let j=0;j<points;j++){
   const t=j/points,u=(j+1)/points,a=x+t*span,b=x+u*span
   for(let z of [-2.35,2.35]){
    k.beam(metal,[a,arch(t),z],[b,arch(u),z],cantilever?.24:.15)
    k.beam(metal,[a,arch(t),z],[a,y,z],cantilever?.12:.064)
    if(cantilever)k.beam(trim,[a,j%2?y:arch(t),z],[b,j%2?arch(u):y,z],.143)
   }
  }
 }
 k.done(g,false,false);lights.done(g,false,false,basic())
}

function passenger(parent,x,y,z,angle=0,scale=1){
 const a=makeActor('player')
 a.root.position.set(x,y,z);a.root.rotation.y=angle;a.root.scale.setScalar(scale);parent.add(a.root)
 return t=>{
  a.update(t,0,'wave',clamp((t-1.6)/2))
  a.root.rotation.y=angle+.22*sin(1.6*t)
 }
}

function tram(scene){
 const rails=new Kit(),cabin=group(scene),car=group(cabin)
 const cable=x=>23-2.2*cos(x*PI/64)
 for(let z of [0,-10.8])for(let dz of [-.72,0,.72])for(let i=-112;i<112;i+=2){
  rails.beam('#273745',[i,cable(i),z+dz],[i+2,cable(i+2),z+dz],dz===0?.046:.076)
 }
 for(let x of [-64,64]){
  const h=cable(x)+1.25
  rails.box('#948782',x,1.2,-5.4,6.9,2.6,5.6)
  for(let z of [-3.7,-7.1]){
   for(let d of sides)rails.beam(steel,[x+2.3*d,1,z],[x+1.05*d,h,z],.36,.25)
   for(let i=2;i<h-2;i+=3)for(let d of sides)rails.beam('#667989',[x+d*(2.3-i*.05),i,z],[x-d*(2.3-(i+3)*.05),i+3,z],.12)
  }
  rails.box(steel,x,h,-5.4,3.22,.71,15).box('#819398',x,h-.56,-5.4,3.68,.27,15)
  for(let z of [-10.8,0]){
   for(let d of sides)rails.beam(steel,[x,h-4,-5+d*.43],[x,h-.46,z+d*.71],.22)
   rails.box(iron,x,h-1,z,4.12,.34,2.28)
  }
 }
 rails.done(scene,false,false)
 const k=new Kit(),v=new Kit(),lit=new Kit(),red='#ed3733',dark='#202d39',off='#fff1d8'
 // Panoramic cabin. Window panes are separate from the frame so the rider
 // remains visible against the dark rear bench, even with a low-angle sun.
 k.soft(dark,0,.035,0,6.78,.36,2.97,.14)
 k.soft(red,0,.213,0,7.08,.36,3.24,.136)
 for(let s of sides){
  k.soft(red,0,.532,1.53*s,7.09,.94,.2,.078)
  k.soft(red,3.45*s,.53,0,.2,.94,3.22,.078)
  k.soft(dark,0,.949,1.547*s,7.15,.172,.22,.062)
  k.soft(dark,3.478*s,.949,0,.21,.172,3.305,.068)
  k.box(off,0,1.045,1.55*s,7.07,.068,.18)
  k.box(off,3.467*s,1.045,0,.175,.068,3.245)
 }
 k.soft(dark,0,2.767,0,7.19,.29,3.33,.097)
 k.soft(red,0,2.972,0,7.24,.317,3.4,.129)
 k.soft('#d7d5c4',0,3.156,0,6.47,.155,2.93,.056)
 k.box('#5f6b70',0,.36,0,6.77,.15,3.04)
 for(let side of sides){
  const z=side*1.579
  k.box('#a51f28',0,.133,z,6.68,.11,.076)
  for(let x of [-3.41,-2.28,-1.09,1.09,2.28,3.41]){
   k.soft(dark,x,1.86,z,.144,1.71,.156,.032)
   if(abs(x)>.9&&abs(x)<3)k.box('#bfd1c8',x,1.894,z+.048*side,.026,1.6,.07)
  }
  for(let x of [-2.28,2.28])k.box(iron,x,.56,z+.06*side,.052,.97,.055)
  for(let x of [-3.13,3.13]){
   k.box('#9c2927',x,.513,z+.038*side,.46,.31,.066)
   lit.box(off,x,.592,z+.092*side,.298,.068,.047)
  }
  for(let j=0;j<5;j++){
   const x=-2.82+j*1.41
   if(j!==2)v.box('#72c1de',x,1.859,z,1.374,1.62,.019)
   for(let d of [.15,.23,.32])k.box(steel,x,3.25,d*side+.49*side,.95,.065,.041)
  }
  const x=side*3.476
  k.box(dark,x,1.91,0,.14,1.8,.104)
  v.box('#618ca9',x,1.86,0,.025,1.64,3.064)
  for(let j of [-1,1]){
   k.soft(dark,x,.53,j*1.06,.184,.281,.69,.063)
   lit.ball('#fff29c',x+side*.097,.53,j*1.196,.047,.093,.098)
   lit.ball('#ff7754',x+side*.097,.53,j*.961,.047,.093,.098)
  }
  k.box(off,x+side*.061,.276,0,.035,.067,2.58)
  k.box(iron,2.83*side,.064,0,.37,.31,3.44)
 }
 k.box('#376176',0,.95,-1.203,5.94,.253,.50)
 k.box('#244e61',0,1.49,-1.425,5.96,.61,.17)
 for(let x of [-2.85,-1.62,1.63,2.85]){
  k.box('#b7c1ba',x,1.932,-.94,.049,1.595,.048)
  k.ball('#ffc450',x,2.282,-.939,.091,.147,.091)
 }
 k.box('#d7d1b9',0,2.47,-1.17,6.64,.071,.066)
 k.soft(steel,0,3.223,0,3.88,.24,1.35,.09)
 for(let z of [-.47,.47]){
  k.box(iron,0,4.24,z,.23,2.23,.16)
  for(let s of sides){
   k.beam('#536574',[s*1.71,3.276,z],[s*.233,5.11,z],.14,.124)
   k.beam(red,[s*1.69,3.28,z+.09],[s*.22,5.04,z+.09],.074)
  }
 }
 k.box(iron,0,5.06,0,1.13,.46,1.57)
 k.done(car)
 const glass=new T.MeshStandardMaterial({vertexColors:true,opacity:.27,transparent:true,roughness:.21,depthWrite:false})
 v.done(car,false,false,glass);lit.done(car,false,false,basic())
 const rollers=group(cabin,0,5.33,0),p=new Kit()
 for(let z of [-.72,.72]){
  p.box(steel,0,.255,z,4.72,.14,.3)
  for(let i=-2;i<=2;i++){
   p.cyl('#364854',i*.98,.18,z,.202,.27,.202,12,PI/2)
   p.cyl('#a5ac9f',i*.98,.18,z+.143,.115,.039,.115,12,PI/2)
  }
  p.box('#df9b40',0,.356,z,1.98,.127,.33)
 }
 p.done(rollers)
 text(car,'ROOSEVELT ISLAND','#dc2b29',off,0,.55,1.641,3.51,.439,0,93)
 for(let d of sides)text(car,'02','#d92c29',off,d*3.567,.591,0,.63,.39,d*PI/2,104)
 const other=cabin.clone();scene.add(other)
 const rider=passenger(car,0,.438,.925,0,1.045)
 const friend=makeActor('cat');car.add(friend.root);friend.root.position.set(-1.72,.746,1.08)
 const seat=group(car),seatKit=new Kit()
 seatKit.box(steel,-1.72,.59,1.07,.74,.33,.624)
 seatKit.done(seat)
 const person=passenger(other,0,.438,.89,.09,1.04)
 return (t,x,dir)=>{
  const y=cable(x)-5.33
  for(let a of [cabin,other]){
   const isHero=a===cabin
   a.position.set(isHero?x:-x,y,isHero?0:-10.8)
   a.children[0].rotation.z=.008*sin(2*t)*dir
   a.children[1].rotation.z=(isHero?1:-1)*Math.atan(2.2*PI/64*sin(x*PI/64))
  }
  rider(t);person(t+.89)
  car.children.find(a=>a.name==='player').rotation.y=.46*dir+.22*sin(1.6*t)
  friend.root.position.x=-1.72*dir;friend.root.rotation.y=.53*dir;seat.position.x=dir<0?3.44:0
  friend.update(t,0,'pet',.5+.5*sin(2*t))
  return y
 }
}

function liberty(scene){
 const g=group(scene,-32,0,-29),k=new Kit(),p='#5dafa0',q='#37847c',lite='#8dceaa'
 k.cyl('#a99d84',0,.43,0,7.75,1,8.3,11)
 k.cyl('#84a46a',0,1.03,0,7.39,.24,7.56,11)
 for(const [y,w,h,color] of [[1.44,7,.84,'#968170'],[2,6.32,.48,'#d1b491'],[3.3,5.12,2.58,'#bda48b'],[4.75,5.58,.41,'#e1c095'],[5.19,4.89,.54,'#bca489'],[5.58,5.41,.29,'#d8c0a4']])k.box(color,0,y,0,w,h,w)
 for(let x=-2;x<=2;x++)k.box('#71645c',x,3.41,2.578,.42,.94,.049)
 k.cyl(q,0,5.95,0,1.93,.61,2.12,10)
 k.cyl(p,0,8.32,0,1.11,4.67,1.75,11)
 for(let j=0;j<10;j++){
  const a=j*PI/5
  k.beam(j%2?q:p,[1.63*cos(a),6.06,1.61*sin(a)],[.91*cos(a+.6),10.79,1.02*sin(a+.6)],.267,.187)
 }
 k.ball(p,0,11.02,0,1.55,1.32,1.23)
 for(let j=0;j<3;j++)k.beam(j===1?q:lite,[-1.27,10.6+j*.41,.25],[.73,9.14+j*.34,1.03],.17)
 k.beam(p,[1.2,11.3,0],[1.83,9.26,.5],.47,.69)
 k.box(q,1.19,10.27,1.17,1.5,2.15,.41,-.1,-.16,-.34)
 k.beam(lite,[1.58,9.42,1.31],[1.17,10.07,1.63],.29)
 k.cyl(q,0,12.05,0,.51,1.24)
 k.ball(p,0,13.04,0,1.01,1.19,.97).ball(q,0,13.19,-.56,1.16,1.16,.87)
 k.cyl(lite,0,13.72,0,1.32,.22,1.24,14)
 k.cyl(q,0,13.98,0,1,.42,1.11,14)
 for(let j=-3;j<=3;j++){
  const a=j*.44
  k.beam(p,[sin(a)*.96,13.8+cos(a)*.33,0],[sin(a)*2.34,13.89+cos(a)*1.83,0],.265,.02)
  k.box(lite,sin(a),13.99,cos(a),.14,.42,.17)
 }
 for(let d of sides)k.ball(q,.39*d,13.08,.882,.081,.126,.078)
 k.ball(lite,0,12.94,.96,.126,.16,.164)
 k.beam(p,[-1.18,11.48,0],[-1.97,13.39,.09],.77,.44)
 k.beam(lite,[-1.97,13.26,.08],[-2.25,15.91,.29],.41,.28)
 k.ball(p,-2.25,15.98,.3,.45,.49,.45)
 k.cyl(q,-2.25,16.48,.3,.49,1.37,.27)
 k.cyl(p,-2.25,17.02,.3,.88,.63,.52,10)
 const fire=new Kit()
 fire.cyl('#ffb441',-2.25,17.9,.3,.21,1.18,.63,7)
 fire.ball('#ffe78c',-2.37,17.65,.41,.45,.56,.47)
 fire.done(g,false,false,basic())
 k.done(g,false,false)
 g.scale.setScalar(.925);g.position.z=-35
 return d=>{g.position.x=-47*d;g.rotation.y=.57*d}
}
function hull(k,c,y,h,w,d,front=.6){
 const f=new T.Shape()
 f.moveTo(-w,-d*.82)
 f.lineTo(-w+.53,-d);f.lineTo(w-1.78,-d);f.lineTo(w,-d*front)
 f.lineTo(w,d*front);f.lineTo(w-1.78,d);f.lineTo(-w+.53,d)
 f.lineTo(-w,d*.82);f.closePath()
 const geo=new T.ExtrudeGeometry(f,{depth:h,bevelEnabled:false})
 k.draw(geo,c,0,y,0,1,1,1,-PI/2)
 geo.dispose()
}
function ferry(scene,orange){
 const ship=group(scene),g=group(ship),k=new Kit(),lamps=new Kit(),wake=new Kit()
 const orangeCoat='#f47920',paint=orange?orangeCoat:'#fcf7e5',trim=orange?'#253443':'#067db1',glass='#214661'
 const statue=orange?liberty(scene):null
 const r=rand(554)
 hull(k,orange?iron:'#064774',-.5,1.12,7.26,2.21)
 hull(k,trim,.44,.42,7.35,2.32)
 hull(k,orange?orangeCoat:'#26a6c4',.828,.17,7.42,2.34)
 hull(k,paint,.988,.39,7.52,2.42)
 hull(k,trim,1.351,.123,7.6,2.46)
 const mast=(x,y)=>{
  k.cyl(white,x,y+.86,0,.043,1.85,.092)
  k.box(iron,x,y+.73,0,.198,.123,1.91)
  k.box(white,x,y+.94,.44,.224,.29,.52)
  lamps.ball('#ffde6a',x,y+1.81,0,.114)
  for(let j=0;j<7;j++)k.box(j%2?'#fff5cf':'#dc412f',x-.61,y+1.63-j*.092,0,1.17,.092,.036)
  k.box('#2f5487',x-.30,y+1.49,0,.58,.37,.05)
 }
 function cabin(x,y,half,depth,h,rows){
  k.soft(paint,x,y+h*.5,0,2*half,h,depth*2,.105)
  k.box(iron,x,y+.56*h,0,2*half+.04,.62*h,2*depth+.06)
  k.box(paint,x,y+h,0,2*half+.22,.139,2*depth+.28)
  for(let s of sides){
   const step=2*half/rows
   for(let j=0;j<rows;j++){
    const px=x-half+(j+.5)*step
    k.box(j%4===2?'#477189':glass,px,y+h*.56,s*(depth+.039),step*.9,.556*h,.035)
    k.box('#729394',px,y+h*.766,s*(depth+.061),step*.89,.132*h,.012)
    k.box(paint,px+step*.5,y+h*.56,s*(depth+.046),.078,.645*h,.052)
    k.box('#aac9c4',px-step*.22,y+h*.795,s*(depth+.061),step*.35,.039,.021)
   }
   for(let j=-1;j<=1;j++){
    k.box(blue,x+s*(half+.025),y+h*.56,j*depth*.638,.028,h*.529,depth*.567)
    k.box('#57879c',x+s*(half+.049),y+h*.722,j*depth*.638,.023,h*.159,depth*.53)
   }
  }
 }
 function rails(x0,x1,z,y,count){
  for(let j=0;j<=count;j++)k.cyl(paint,x0+(x1-x0)*j/count,y+.32,z,.033,.64,.033,6)
  for(let j of [.31,.66])k.box(j>.4?white:paint,(x0+x1)*.5,y+j,z,x1-x0,.053,.05)
 }
 function ring(x,y,z){
  const buoy=new T.TorusGeometry(.31,.094,6,16)
  k.draw(buoy,'#f96131',x,y,z,1,1,1);buoy.dispose()
  for(let side of sides){
   k.box(white,x+side*.31,y,z,.203,.1,.207)
   k.box(white,x,y+side*.31,z,.103,.199,.205)
  }
 }
 const hero=group(g)
 if(!orange){
  cabin(-.58,1.42,5.72,2.07,1.78,12)
  hull(k,trim,3.087,.21,6.42,2.38)
  hull(k,paint,3.276,.119,6.47,2.4)
  cabin(3.41,3.38,1.52,1.86,1.43,4)
  k.soft(trim,3.42,4.928,0,3.61,.196,4.08,.083)
  mast(3.59,5.05)
  for(let z of sides){
   rails(-6.19,1.95,z*2.28,3.376,9)
   rails(5.21,7.12,z*1.67,1.4,3)
   for(let x of [-5.59,-4.91,-4.23])k.cyl(white,x,3.64,z*1.15,.29,1.29,.29,9,PI/2)
   for(let x of [-3.2,-2.36,-1.52])k.box('#306186',x,3.77,z*.84,.19,.7,1.27)
   ring(-2.59,3.765,z*2.337);ring(1.35,3.765,z*2.337)
   k.box('#1095bd',-.49,1.72,z*2.09,5.27,.62,.122)
   text(g,'NYC FERRY','#107dad',white,-.49,1.72,z*2.167,4.24,.58,z===1?0:PI,96)
  }
  hero.position.set(.015,3.402,0)
 }else{
  cabin(0,1.39,6.13,1.93,1.32,13)
  k.box(orangeCoat,0,2.71,0,13.84,.151,4.82)
  cabin(-.18,2.78,5.64,1.96,1.17,13)
  k.box(orangeCoat,0,4.02,0,13.79,.25,4.75)
  for(let s of sides){
   rails(-6.48,6.48,2.36*s,1.385,14)
   rails(-6.48,6.48,2.36*s,2.757,14)
   rails(-6.36,6.36,2.25*s,4.139,14)
   for(let i=-6;i<7;i++)k.box(orangeCoat,i,2.7,2.275*s,.084,2.73,.097)
   for(let x of [-4.4,4.4])ring(x,3.19,s*2.424)
   k.box(orangeCoat,0,2.814,s*2.427,7.37,.656,.09)
   text(g,'STATEN ISLAND FERRY','#ed701d',white,0,2.81,s*2.489,7.22,.61,s===1?0:PI,95)
   cabin(4.77*s,4.14,1,1.64,1.2,3)
   k.box(iron,4.77*s,5.39,0,2.36,.169,3.72)
   k.cyl(orangeCoat,s*2,4.99,0,.539,1.74,.603,11)
   k.cyl(iron,s*2,5.852,0,.564,.61,.579)
  }
  mast(4.77,5.491)
  hero.position.set(0,4.17,0)
 }
 for(let z of sides) {
  for(let x of [-6.41,-5.83,5.65])k.cyl(iron,x,1.03,2.28*z,.132,.835,.12,8)
  for(let x=-6;x<7;x+=1.21)lamps.ball('#ffed9b',x,orange?3.91:3.16,2.4*z,.053)
 }
 const rider=passenger(hero,0,0,0,.29,.868)
 k.done(g);lamps.done(g,false,false,basic())
 for(let z of sides){
  for(let i=0;i<105;i++){
   const t=i/105,x=6.45-t*30
   const dist=2.16+t*9.7
   wake.ball(i%2?'#effdec':'#99dce1',x,.04,z*(dist+r(-.57,.57)*(t+.2)),r(.26,.73),.18*(1-t*.86),r(.09,.342),z*.29,0,0,0)
   wake.ball('#cdf4e8',-6.17-t*18,.025,z*r(0,2.58+t*2),r(.31,1.4),.10*(1-t),r(.046,.168),0,0,0,0)
  }
 }
 const foam=wake.done(ship,false,false,basic())
 const splash=[],sprayMaterial=basic()
 for(let j=0;j<26;j++){
  const a=group(ship)
  new Kit().ball('#fffaec',0,0,0,r(.05,.17),.08,.105,0,0,0,0).done(a,false,false,sprayMaterial)
  splash.push(a)
 }
 return (t,x,d)=>{
  ship.position.x=x;ship.rotation.y=d>0?0:PI
  hero.position.z=1.50*d;hero.rotation.y=d>0?0:PI-.58
  g.position.y=.054*sin(t*4);g.rotation.x=.013*sin(t*3);g.rotation.z=.008*sin(t*3.4)
  foam.position.y=-.035+.026*sin(14*t)
  splash.forEach((a,j)=>{
   let p=(t*1.68+j*.037)%1
   a.position.set(6.1-3.2*p,.081+(.38+.22*cos(j))*sin(PI*p),(j%2?1:-1)*(2.11+1.21*p))
  })
  statue?.(d);rider(t)
  return 0
 }
}

function subway(scene,metro){
 const viaduct=new Kit(),trees=new Kit(),r=rand(558)
 const beam='#455b63',trim='#739193',alum='#cacfc5',frame='#657483'
 viaduct.box(beam,0,6.48,0,168,.88,4.28).box('#647373',0,6.9,0,168,.263,4.44)
 for(let side of sides){
  const z=side*2.13
  for(let y of [5.87,6.96])viaduct.box(trim,0,y,z,168,.161,.273)
  viaduct.box(steel,0,7.169,side*.96,168,.168,.134)
  viaduct.box('#a3adb2',0,7.275,side*.96,168,.056,.16)
  for(let x=-80;x<81;x+=1.32){
   viaduct.box(trim,x,6.411,z,.125,1.12,.163)
   viaduct.beam(beam,[x,5.89,z],[x+1.3,6.9,z],.061)
  }
  for(let i=-81;i<82;i+=8.6){
   viaduct.box(beam,i,2.78,1.59*side,.519,6.13,.561)
   viaduct.box('#9d8778',i,.48,1.59*side,1.41,1.21,1.49)
   viaduct.beam(trim,[i,2.68,side*1.62],[i+3.4,6,side*2],.217)
   viaduct.beam(trim,[i,2.68,side*1.62],[i-3.4,6,side*2],.217)
  }
 }
 for(let i=-81;i<82;i+=.683)viaduct.box('#6c594f',i,7.085,0,.23,.17,3)
 viaduct.box('#84848a',0,.16,0,175,.46,31)
 for(let x=-80;x<82;x+=4.26){
  for(let s of sides)viaduct.box('#dedcb2',x,.4,s*3.68,2.02,.022,.127)
 }
 for(let s of sides){
  viaduct.box('#bfa58c',0,.444,8.57*s,174,.168,1.8)
  for(let x=-78;x<81;x+=14.1){
   const c=x%3>1?'#dc604d':'#ffa12b'
   viaduct.box(c,x,.8,6*s,3.6,.73,1.52)
   viaduct.box(iron,x-.21,1.38,6*s,1.89,.59,1.39)
   viaduct.box(c,x-.21,1.71,6*s,1.88,.12,1.39)
   for(let d of sides)viaduct.cyl(iron,x+d*1.09,.598,6*s+.751,.29,.134,.29,8,PI/2)
  }
 }
 viaduct.box('#91ac76',0,.39,-13,172,.2,8)
 for(let x=-82;x<82;x+=1.74){
  let y=r(2.15,5.35),z=r(-16,-10)
  trees.cyl('#705841',x,y/2,z,.192,y,.241,5)
  trees.ball(r()>.5?'#8bb651':'#598955',x,y,z,1.78,r(1.48,2.32),1.63)
 }
 for(let x=-85;x<83;x+=7.2){
  const z=-21,y=r(4,11)
  viaduct.box(r()>.47?'#ab6754':'#cd8d6f',x,y/2,z,6.84,y,7.8)
  viaduct.box('#80594d',x,y,z,7.02,.62,8.1)
  viaduct.box('#c5b59e',x,y+.34,z,7.14,.18,8.26)
  for(let i=-2;i<3;i++)for(let j=y-1.59;j>1;j-=2){
   viaduct.box('#425466',x+i*1.32,j,z+3.941,.72,1.18,.11)
   viaduct.box('#e0b486',x+i*1.32,j-.58,z+4.128,.92,.141,.227)
  }
  if(r()>.61){
   for(let s of sides)viaduct.box(iron,x+s*.72,y+1,z,.11,1.34,.11)
   viaduct.cyl('#995e42',x,y+2.71,z,1.28,2.38,1.28)
   viaduct.cyl(steel,x,y+4.43,z,.054,1.16,1.51)
   for(let j=0;j<3;j++)viaduct.cyl(iron,x,y+1.9+j*.82,z,1.31,.104,1.31)
  }
 }
 viaduct.done(scene,false,false);trees.done(scene,false,false)
 const train=group(scene),cab=group(train),k=new Kit(),v=new Kit()
 k.soft(alum,0,2.27,0,12.61,3.18,3.37,.24)
 k.soft('#9ba8ab',0,3.87,0,12.12,.378,3.16,.16)
 k.box(iron,0,.58,0,12.38,.39,2.9)
 for(let s of sides){
  const z=s*1.68
  k.box(steel,0,2.29,z,12.39,1.18,.064)
  for(let y of [1.03,1.19,1.35,1.51,3.39,3.56])k.box('#abbaae',0,y,z,12.29,.07,.064)
  for(let x of [-5.61,-2.38,-1.12,1.12,2.38,5.61]){
   k.soft(iron,x,2.32,z,.987,1.208,.142,.059)
   k.box('#507289',x,2.32,z+s*.076,.841,1.028,.034)
   k.box('#7399ab',x,2.681,z+s*.096,.831,.259,.012)
  }
  for(let x of [-3.94,0,3.94]){
   k.box(frame,x,2.02,z,1.916,2.65,.149)
   for(let d of sides){
    const a=x+d*.463
    k.box(alum,a,2.02,z+s*.08,.857,2.54,.078)
    k.soft(iron,a,2.372,z+s*.122,.595,1.133,.061,.028)
    k.box('#365a70',a,2.373,z+s*.158,.462,.96,.02)
   }
  }
  for(let x of [-4.82,4.82]){
   k.box(steel,x,.509,0,2.41,.421,2.85)
   for(let d of sides){
    k.cyl(iron,x+d*.719,.342,s*1.315,.349,.287,.349,12,PI/2)
    k.cyl('#69757a',x+d*.719,.342,s*1.46,.19,.078,.19,10,PI/2)
   }
  }
 }
 k.soft('#172e3c',6.257,2.44,0,.32,2.86,3.168,.148)
 k.box(alum,6.399,1.211,0,.072,.41,3.083)
 k.soft(steel,6.451,2.18,0,.101,2.8,.996,.05)
 k.box('#a9b4b5',6.509,2.189,0,.062,2.64,.86)
 k.box(iron,6.55,2.6,0,.04,1.331,.727)
 k.box('#496878',6.57,2.604,0,.048,1.139,.583)
 for(let s of sides){
  k.box('#577f98',6.427,2.617,s*.994,.044,1.149,.752)
  k.box('#92b4bf',6.448,2.931,s*.994,.017,.336,.75)
  k.beam(iron,[6.466,2.054,s*.93],[6.466,2.766,s*1.25],.036)
  for(let z of [.847,1.207]){
   k.cyl(iron,6.463,1.421,s*z,.19,.117,.19,13,0,PI/2)
   v.cyl(z<1?'#fffabe':'#fec06c',6.528,1.421,s*z,.14,.111,.14,13,0,PI/2)
  }
  k.box(iron,6.49,.936,s*1.141,.28,.45,.53)
  k.box('#bec4c3',s*3.92,4.046,0,2.58,.373,1.78)
  for(let j=0;j<8;j++)k.box(frame,s*3.92+j*.233-.79,4.242,0,.124,.05,1.5)
  text(cab,metro?'EXPRESS':'7    FLUSHING',iron,'#ffc556',2.005,3.151,s*1.73,1.93,.438,s>0?0:PI,92)
 }
 k.done(cab);v.done(cab,false,false,basic())
 if(!metro){
  const badge=canvas(192,192,c=>{
   c.beginPath();c.arc(96,96,91,0,TAU);c.fillStyle='#8c32aa';c.fill();c.strokeStyle='#e8cbef';c.lineWidth=5;c.stroke()
   c.fillStyle='#fff';c.font='bold 158px sans-serif';c.textAlign='center';c.fillText('7',96,151)
  })
  panel(cab,badge,6.604,3.272,.934,.912,.912,PI/2,0,false)
 }else text(cab,'EXPRESS',iron,'#ffd553',6.507,3.416,.973,1.08,.367,PI/2,96)
 for(let j=1;j<4;j++){const car=cab.clone();car.position.x=-13.33*j;train.add(car)}
 return (t,x,d)=>{
  train.position.set(x,7.312+.013*sin(23*t),0)
  train.rotation.y=d<0?PI:0
  return 7.312
 }
}

function gulls(scene){
 const birds=[]
 for(let j=0;j<7;j++){
  const g=group(scene),body=new Kit()
  body.ball('#fff7df',0,0,0,.46,.175,.16).ball('#fff7df',.32,.1,0,.162,.164,.155).ball('#f4af38',.52,.063,0,.139,.05,.052)
  body.ball('#1d3746',.38,.116,.142,.022)
  body.done(g,false,false)
  const wings=sides.map(side=>{
   const a=group(g),k=new Kit()
   k.ball('#f1f1e7',-.075,.13,.43*side,.215,.075,.586,0,-side*.32)
   k.ball('#4c5462',-.105,.19,1.027*side,.131,.058,.31,side*-.35,side*.39)
   k.done(a,false,false);return a
  })
  birds.push({g,wings})
 }
 return (t,x,y,d)=>birds.forEach(({g,wings},j)=>{
  g.position.set(x+d*(-35+(j%4)*8.7+t*3.4),y+6.3+1.3*sin(j*4+t*1.1)+j%2*1.76,-6-j*3.32)
  g.rotation.y=-d*.16+(d<0?PI:0)
  wings.forEach((a,i)=>a.rotation.x=(i?1:-1)*.34*sin(t*5+j))
 })
}

export function makeRide(mode){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(35,1,.09,460)
 const sky=new T.HemisphereLight('#fff9ed','#f6b8a2',1.87)
 const sun=new T.DirectionalLight('#ffedc5',2.18),rim=new T.DirectionalLight('#b3e4ff',.69)
 sun.castShadow=true
 sun.shadow.mapSize.set(1024,1024)
 Object.assign(sun.shadow.camera,{left:-11,right:11,top:11,bottom:-11,near:1,far:53})
 sun.shadow.normalBias=.017;sun.shadow.bias=-.00024
 scene.add(sky,sun,sun.target,rim,rim.target)
 scene.fog=new T.Fog('#ffe5c5',20,196)
 const cable=mode==='tram',train=mode==='metro'||mode==='subway',orange=mode==='orange'
 const horizon=river(scene,!cable&&!train),town=waterfront(scene,cable)
 if(!orange)bridge(scene,cable)
 const ride=cable?tram(scene):train?subway(scene,mode==='metro'):ferry(scene,orange)
 const birds=gulls(scene)
 const lamp=new T.PointLight('#ffcf85',0,6,1.6)
 scene.add(lamp)
 function update(progress,night=0,reverse=false){
  const p=clamp(progress),n=clamp(night),t=6*p,dir=reverse?-1:1
  const x=dir*(p-.5)*(cable?105:train?86:56)
  const y=ride(t,x,dir)
  const aspect=innerWidth/innerHeight
  const s=sin(PI*p),a=cos(PI*p)
  const yaw=dir*(cable?.53-.276*a:train?.89+.22*a:.59-.254*a)
  const pitch=cable?.113+.045*a:train?.129+.044*a:orange?.091+.021*a:.118+.034*a
  const span=(cable?17.55-3.39*s:train?23-4.4*s:orange?28.3-3.71*s:27-4.11*s)
  const height=Math.max(span*.544,span*(.70+.3*clamp((aspect-.6)/1.18))/aspect)
  const d=(cable?15:train?19:24)*(.88+.12*clamp(aspect))
  const center=y+(cable?2.43:train?2.13:orange?4.05:3.21)
  const aim=x+dir*(cable?.38:train?.96:1.03)
  camera.aspect=aspect
  camera.fov=Math.atan(height/(2*d))*360/PI
  camera.position.set(aim+sin(yaw)*cos(pitch)*d,center+sin(pitch)*d,cos(yaw)*cos(pitch)*d)
  camera.lookAt(aim,center,0);camera.updateProjectionMatrix();camera.updateMatrixWorld()
  lamp.position.set(x,y+(cable?2.31:orange?6.32:5.71),cable?2.15:3.85);lamp.intensity=n*(cable?3:train?0:5)
  sun.position.set(x+9*dir,y+12,14);sun.target.position.set(x,y+1,0)
  rim.position.set(x-8*dir,y+4,-6);rim.target.position.set(x,y+2,0)
  sun.color.copy(rgb('#ffe9bd','#9faffc',n));sun.intensity=2.32-.47*n
  sky.color.copy(rgb('#fff9f4','#869cef',n));sky.groundColor.copy(rgb('#ffc9b1','#af7db0',n))
  sky.intensity=1.88-.41*n
  scene.fog.color.copy(rgb('#ffebd4','#655d84',n))
  horizon(camera.position.x,camera.position.y,camera.position.z,yaw,pitch,t,n,dir,x)
  town(n);birds(t,x,y,dir)
 }
 return {scene,camera,update}
}

import * as T from 'three'
import {makeActor} from './actors.js'
import {Kit,group,TAU,rand,blob,sign,panel,disposeGroup} from './kit.js'

const shades=['#ff536a','#ffbf3d','#31e6a7','#68b0ff']
export function festivalShow(canvas,{key,party,who}){
 const renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'})
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-8,8,6,-6,.1,85)
 const rng=rand(105),newYear=key==='drop',cast=[]
 const root=group(scene),k=new Kit(),bulbs=new Kit()
 scene.background=new T.Color(newYear?'#231943':'#111d42')
 const moon=new T.DirectionalLight('#b6d7ff',1.3)
 moon.position.set(0,6,-3)
 const front=new T.DirectionalLight('#ffd299',1.8)
 front.position.set(-4,6,4)
 scene.add(new T.HemisphereLight('#fff1dc','#f19ea8',1.65),front,moon)
 const sparkle=new T.PointLight('#fdbba0',0,11)
 sparkle.position.set(0,3.8,2);scene.add(sparkle)
 for(let i=0;i<220;i++)bulbs.ball(i%2?'#ffdea2':'#85c5ee',rng(-23,23),rng(1,14),-24,rng(.009,.027),.016,.016)
 for(let i=-19;i<20;i++){
  const x=i*1.12,h=rng(1.7,4.3)+Number(i===-3)*1.8
  k.box(i%2?'#192340':'#282749',x,h/2-1,-15,1.1,h,.6)
  for(let j=0;j<h*4-1;j++)for(const dx of [-.36,-.12,.12,.36])if(rng()>.44)
   bulbs.box(rng()>.35?'#ffbb5e':'#89c9fc',x+dx,j*.25-.81,-14.68,.092,.1,.03)
  if(i%7===0||i===-3){
   k.box('#30416a',x,h-.8,-15,.69,.42,.4)
   bulbs.beam('#fabc7e',[x,h-.61,-15],[x,h+.18,-15],.032,.01)
  }
 }
 let orb
 if(newYear){
  const ads=['MIDNIGHT','NYC','BROADWAY','ONE','HELLO!','JAZZ']
  for(const side of [-1,1])for(let i=0;i<6;i++){
   const x=side*(2.98+2.85*i),h=5.9+rng(0,3)
   k.box('#272a43',x,h*.5-1,-6,2.8,h,1)
   for(let j=0;j<4;j++){
    const bg=['#b73869','#21638f','#8144af','#e7803c','#098678'][(i+j+(side+1))%5]
    panel(root,sign(ads[(j+i+(side+1))%6],bg,'#fff9d8',420,176,65),x,j*1.67+.4,-5.39,2.63,1.51,0,0,false)
   }
  }
  k.box('#141e32',0,.65,-5,3.15,2.82,.96)
  bulbs.cyl('#e3bb7e',0,4.36,-5,.043,5.8)
  panel(root,sign('TIMES SQUARE','#441652','#ffda6d'),0,2,-4.42,3.18,.74,0,0,false)
  orb=group(root,0,6.9,-4.65)
  const disco=new Kit()
  disco.ball('#f3bcfa',0,0,0,.56,.56,.56,0,0,0,2)
  for(let i=0;i<99;i++){
   const a=i*2.39996,y=i/49-1,r=Math.sqrt(1-y*y)
   disco.ball(['#ffec98','#78f2ff','#ff8bba','#ffffff'][i%4],.56*r*Math.sin(a),y*.56,.56*r*Math.cos(a),.077)
  }
  disco.done(orb,false,false,new T.MeshBasicMaterial({vertexColors:true}))
 }else{
  k.box('#134160',0,-.8,-8,46,.2,15)
  for(let i=0;i<540;i++){
   const x=rng(-14,14),z=rng(-13,-1.5)
   bulbs.box(['#fab557','#4a699b','#83b7c6','#476598','#315788'][i%5],x,-.69,z,rng(.06,.39),.029,.028)
  }
  for(const x of [-4.1,4.1]){
   for(let i=-1;i<=1;i++)k.box('#9c6754',x+i*.35,1.18,-8.1,.18,4,.64)
   k.box('#926354',x,3.09,-8.1,1,.49,.73)
   for(let i=-1;i<=1;i++)bulbs.ball('#ffe8a6',x+i*.35,3.4,-8.1,.061)
  }
  for(const [left,right] of [[-13,-4.1],[-4.1,4.1],[4.1,13]]){
   bulbs.wire('#faba6c',[left,3.36,-8],[right,3.36,-8],1.8,.021,35)
   for(let n=1;n<20;n++){
    const f=n/20,x=left+f*(right-left)
    k.beam('#714066',[x,1.3,-8],[x,3.36-7.2*f*(1-f),-8],.012)
   }
  }
  k.box('#46394a',0,1.2,-8,45,.21,.9)
  for(let i=-70;i<=70;i++)bulbs.ball(i%4?'#fde2a5':'#fe8662',i*.25,1.29,-7.51,.035)
 }
 k.box('#684148',0,-.28,2,44,.53,7)
 for(let i=-55;i<55;i++)k.box('#a46450',i*.52,-.007,2,.493,.03,7)
 for(let i=-14;i<=14;i++){
  k.cyl('#262643',i*1.55,.56,-.95,.06,1.08)
  bulbs.ball('#ffc468',i*1.55,1.2,-.95,.088)
 }
 for(const y of [.45,1.07])k.box('#302640',0,y,-.95,44,.09,.09)
 const actor=(id,x,z,scale,angle)=>{
  const m=makeActor(id)
  m.root.position.set(x,.03,z);m.root.scale.multiplyScalar(scale);m.root.rotation.y=angle
  root.add(m.root);blob(root,x,z,1.65*scale,1.16*scale,.54,.02)
  cast.push({m,angle})
 }
 actor('player',who?-.86:0,.61,1.13,who?.47:.05)
 if(who)actor(who,.86,.56,1.14,-.43)
 const others=party.filter(id=>id!==who)
 others.slice(0,4).forEach((id,i)=>actor(id,(i%2?1:-1)*(2.9+Math.floor(i/2)*1.58),-.08,.82,(i%2?-1:1)*1.9))
 k.done(root,false)
 bulbs.done(root,false,false,new T.MeshBasicMaterial({vertexColors:true}))
 const used=new Map()
 const glowArt=document.createElement('canvas')
 glowArt.width=glowArt.height=64
 const ctx=glowArt.getContext('2d'),light=ctx.createRadialGradient(32,32,0,32,32,32)
 for(const [p,color] of [[0,'#fff'],[.18,'#ffffffe6'],[.38,'#ffffff66'],[1,'#ffffff00']])light.addColorStop(p,color)
 ctx.fillStyle=light;ctx.fillRect(0,0,64,64)
 const halo=new T.CanvasTexture(glowArt)
 let width=0,height=0,halfW=8,halfH=5
 function resize(){
  width=canvas.clientWidth;height=canvas.clientHeight
  if(!width||!height)return
  halfH=Math.max(5.2,2.56*height/width)
  halfW=halfH*width/height
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.85))
  renderer.setSize(width,height,false)
  Object.assign(cam,{left:-halfW,right:halfW,top:halfH,bottom:-halfH})
  cam.position.set(0,5.98,21);cam.lookAt(0,3.34,0);cam.updateProjectionMatrix()
 }
 function bloom(spec){
  const g=new T.BufferGeometry(),count=112,pos=new Float32Array(count*6),stars=[]
  const color=new T.Color(shades[spec.color]),colors=[]
  for(let i=0;i<count;i++){
   const a=i*TAU*.618034,y=1-2*i/count,r=Math.sqrt(1-y*y),v=rng(1.4,2.47)
   stars.push([Math.cos(a)*r*v,y*v,Math.sin(a)*r*v])
   colors.push(color.r,color.g,color.b,color.r*.18,color.g*.18,color.b*.18)
  }
  g.setAttribute('position',new T.BufferAttribute(pos,3))
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  const streaks=new T.LineSegments(g,new T.LineBasicMaterial({vertexColors:true,transparent:true,blending:T.AdditiveBlending,depthWrite:false}))
  streaks.frustumCulled=false;streaks.position.set((spec.x*2-1)*halfW,Math.max(3.55,3.14+(.5-spec.y)*halfH*2),-1.88)
  const heads=new T.BufferGeometry()
  const centers=new Float32Array(count*3)
  heads.setAttribute('position',new T.BufferAttribute(centers,3))
  const tail=new T.Points(heads,new T.PointsMaterial({map:halo,color,size:10,sizeAttenuation:false,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
  tail.frustumCulled=false
  streaks.add(tail)
  root.add(streaks)
  return {streaks,advance(t){
   const a=1-Math.exp(-2*t),b=1-Math.exp(-2*Math.max(0,t-.135))
   for(const [i,[x,y,z]] of stars.entries()){
    pos.set([x*a,y*a-.63*t*t,z*a,x*b,y*b-.63*(t-.11)**2,z*b],6*i)
    centers.set([x*a,y*a-.63*t*t,z*a],3*i)
   }
   heads.attributes.position.needsUpdate=true
   tail.material.opacity=Math.min(.92,Math.max(0,(1.84-t)*1.2))
   tail.material.size=Math.max(4,Math.min(12,width/85))*(1+.14*Math.cos(t*18))
   g.attributes.position.needsUpdate=true
   streaks.material.opacity=Math.max(0,Math.min(1,1.94-t))
  }}
 }
 function render(s){
  if(width!==canvas.clientWidth||height!==canvas.clientHeight)resize()
  if(orb){orb.position.y=7.2-Math.min(s.t,10)*.413;orb.rotation.y=s.t}
  let glow=0
  for(const a of s.sparks){
   const t=s.t-a.at
   if(t<0||t>2)continue
   if(!used.has(a))used.set(a,bloom(a))
   used.get(a).advance(t)
   glow=Math.max(glow,Math.exp(-t*4))
  }
  for(const [spec,p] of used)if(s.t<spec.at||s.t-spec.at>2||!s.sparks.includes(spec)){disposeGroup(p.streaks);used.delete(spec)}
  sparkle.intensity=glow*26
  for(const [i,{m,angle}] of cast.entries()){
   m.root.rotation.y=angle+.14*Math.sin(s.t*1.31+i)
   m.update(s.t,0,glow>.06||s.t>=10&&newYear?'dance':'wave',s.t*.7%1)
  }
  renderer.render(scene,cam)
 }
 return {render,dispose(){
  halo.dispose()
  root.traverse(o=>{if(o.material?.map&&o.material.map!==halo&&!o.material.map.userData.keep)o.material.map.dispose()})
  disposeGroup(root);renderer.dispose();renderer.forceContextLoss()
 }}
}

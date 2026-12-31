import * as T from 'three'
import {Kit,group,panel,sign,interp,rand,PI,TAU} from './kit.js'

const theme={
 baseball:['OPENING DAY','#184d77','#ed5750'],bike:['FIVE BORO BIKE TOUR','#0b6d72','#e9bc35'],
 pride:['NYC PRIDE','#662968','#ff578a'],fireworks:['FOURTH OF JULY','#153d77','#ee4341'],
 art:['FALL FOR ARTS','#923958','#f4a427'],pumpkin:['PUMPKIN FLOTILLA','#442958','#ff8f2d'],
 run:['NYC MARATHON','#163c62','#e8861e'],parade:['THANKSGIVING','#894125','#e6a92f'],
 tree:['HOLIDAY LIGHTS','#116147','#b73944'],ball:['NEW YEAR’S EVE','#312d6a','#ea9d3d'],
 lantern:['LUNAR NEW YEAR','#ac1e20','#ffb732']
}
const rainbow=['#e63c51','#ff963b','#ffda4c','#48b879','#3b8ade','#8c4ec0']
const ivory='#fff6d9',gold='#ffbf3a'
function hoop(k,x,y,r,color){
 let p=[x+r,y,0]
 for(let i=1;i<=18;i++){
  const q=[x+r*Math.cos(i*TAU/18),y+r*Math.sin(i*TAU/18),0]
  k.beam(color,p,q,.055);p=q
 }
}
function ornament(style,host,color,other){
 const k=new Kit()
 if(style==='lantern'){
  k.ball('#da2930',0,0,0,.66,.78,.63)
  for(let i=0;i<8;i++){
   const a=i*PI/4
   k.wire(gold,[0,.72,0],[.66*Math.cos(a),0,.64*Math.sin(a)],-.13,.018)
   k.wire(gold,[0,-.72,0],[.66*Math.cos(a),0,.64*Math.sin(a)],.13,.018)
  }
  for(const y of [-.72,.72])k.cyl(gold,0,y,0,.29,.16)
  for(let i=-1;i<=1;i++)k.beam(gold,[0,-.79,0],[i*.10,-1.23,.02],.035)
  panel(host,sign('春','#b82824','#ffe48b',180,180,132),0,0,.64,.58,.58,0,0,false)
 }else if(style==='tree'){
  k.cyl('#725030',0,-.64,0,.13,.49)
  for(let i=0;i<3;i++)k.cyl(i===1?'#2a8d60':'#11634d',0,i*.39-.36,0,.035,.99,.82-i*.13,9)
  for(let i=0;i<15;i++){
   const r=.69-.024*i
   k.ball(i%3===0?ivory:i%3===1?gold:'#f93242',Math.sin(i*1.6)*r,i*.09-.68,Math.cos(i*1.6)*r,.09)
  }
  k.ball(gold,0,1,0,.2)
 }else if(style==='pumpkin'){
  for(let i=0;i<8;i++)k.ball('#fc831f',.41*Math.cos(i*PI/4),0,.40*Math.sin(i*PI/4),.39,.63,.39)
  k.beam('#476446',[0,.51,0],[.09,.86,0],.09)
  for(const sign of [-1,1])k.ball('#492941',.27*sign,.15,.74,.095,.13,.067)
  k.wire('#492941',[-.36,-.06,.72],[.36,-.06,.72],.19,.046)
 }else if(style==='bike'){
  for(const x of [-.65,.65])hoop(k,x,-.2,.42,ivory)
  const points=[[-.65,-.2,0],[-.26,.35,0],[.07,-.2,0],[-.65,-.2,0]]
  for(const [a,b] of [[0,1],[1,2],[2,3]])k.beam(other,points[a],points[b],.05)
  k.beam(other,points[1],[.45,.35,0],.05)
  k.beam(other,[.65,-.2,0],[.35,.6,0],.05)
  k.beam(other,points[2],[.45,.35,0],.05)
  k.box(color,-.26,.43,0,.4,.12,.19)
 }else if(style==='baseball'){
  k.ball(ivory,0,0,0,.77,.77,.77,0,0,0,2)
  for(const s of [-1,1])for(let i=-5;i<=5;i++){
   const y=i*.115,x=s*(.29+.52*y*y)
   k.box(other,x,y,Math.sqrt(.60-x*x-y*y),.14,.05,.045,0,0,i*.15*s)
  }
 }else if(style==='art'){
  k.ball('#f4c779',0,0,0,.96,.7,.21,0,0,.45)
  for(let i=0;i<6;i++)k.ball(rainbow[i],.58*Math.cos(i*PI/3),.4*Math.sin(i*PI/3),.18,.14,.14,.06)
  k.beam(color,[-.6,-.8,.35],[.34,.48,.35],.07,.105)
  k.beam(other,[.34,.48,.35],[.56,.81,.35],.15,.01)
 }else if(style==='run'){
  k.box(other,0,0,0,1.58,1.18,.1)
  panel(host,sign('26.2',ivory,color,384,228,116),0,0,.07,1.46,.98,0,0,false)
 }else if(style==='ball'){
  k.ball('#d6eafd',0,0,0,.79)
  for(let i=0;i<6;i++)k.beam(gold,[0,.87,0],[.65*Math.cos(i*PI/3),.38,.65*Math.sin(i*PI/3)],.026)
  for(let i=0;i<21;i++)k.ball(i%2?gold:'#5286ec',.78*Math.cos(i*2.4)*Math.sin((i+1)*PI/22),.78*Math.cos((i+1)*PI/22),.78*Math.sin(i*2.4)*Math.sin((i+1)*PI/22),.082)
 }else{
  for(let i=0;i<6;i++){
   const x=(i%3-1)*.5,y=(i<3?.45:-.12)+.2*Math.cos(x*5),z=i<3?0:.28
   k.ball(style==='pride'?rainbow[i]:[color,other,ivory][i%3],x,y,z,.36,.46,.36)
   k.beam(ivory,[x,y-.43,z],[0,-1.1,0],.014)
  }
 }
 k.done(host)
}
function fireworks(parent){
 const r=rand(62),bursts=[]
 for(const [x,z,shade] of [[-3.6,-.72,'#fb5072'],[3.9,-1.4,'#fff56d'],[.9,-2.1,'#73fff8']]){
  const g=new T.BufferGeometry(),positions=new Float32Array(72*3),v=[]
  g.setAttribute('position',new T.BufferAttribute(positions,3))
  for(let j=0;j<72;j++){
   const angle=TAU*j/72,speed=r(1.6,3.6)
   v.push([Math.cos(angle)*speed,Math.sin(angle)*speed,r(-1.2,1.2)])
  }
  const p=new T.Points(g,new T.PointsMaterial({color:shade,size:.115,transparent:true,depthWrite:false,sizeAttenuation:false}))
  p.material.size=4;p.frustumCulled=false
  p.position.set(x,5.35,z);parent.add(p)
  bursts.push(t=>{
   const a=(t+z*3+30)%2.75
   p.visible=a<1.65
   if(!p.visible)return
   const d=1.45*(1-Math.exp(-1.4*a))
   for(let j=0;j<v.length;j++){
    const [dx,dy,dz]=v[j]
    positions[3*j]=dx*d;positions[3*j+1]=dy*d-1.18*a*a;positions[3*j+2]=dz*d
   }
   p.material.opacity=Math.min(1,(1.65-a)*1.7)
   g.attributes.position.needsUpdate=true
  })
 }
 return t=>{for(const f of bursts)f(t)}
}
export function decorateStreet(area,e){
 const {x,z}=area.spawn
 const base=group(area.root,x,0,z-.65)
 base.name='NYCFestival';base.userData.event=e.key
 const [label,color,other]=theme[e.style],k=new Kit(),light=new Kit()
 const text=e.key==='streets'?'SUMMER STREETS':label
 const edge=5.65
 const a=[-edge,5.51,0],b=[edge,5.51,0],sag=.84
 k.wire('#423447',a,b,sag,.04)
 const floats=[]
 for(const side of [-1,1]){
  k.cyl(color,side*edge,2.92,0,.065,5.8)
  k.ball(gold,side*edge,5.89,0,.16)
  const ornamentRoot=group(base,side*3.69,4.48,.04)
  ornament(e.style,ornamentRoot,color,other)
  floats.push(ornamentRoot)
  k.wire('#3e3438',[side*edge,5.55,.01],[side*18,4.45,-1.3],.64,.028)
 }
 for(let i=-20;i<=20;i++){
  const t=i/40+.5
  const [u,v,w]=interp(a,b,t,sag)
  if(i%2)light.ball(i%4===1?gold:ivory,u,v-.09,w,.083)
  else k.cyl(e.style==='pride'?rainbow[(i/2+12)%6]:[color,other,ivory][(i/2+12)%3],u,v-.23,w,.25,.49,.001,4,0,0,PI/4)
 }
 k.soft(color,0,4.49,.07,5.42,1.09,.13,.12)
 k.soft('#f7c260',0,4.49,.16,5.31,.98,.085,.1)
 panel(base,sign(text,color,ivory,768,134,85),0,4.49,.217,5.17,.88,0,0,false)
 k.done(base,false);light.done(base,false,false,new T.MeshBasicMaterial({vertexColors:true}))
 const burst=['fireworks','ball'].includes(e.style)?fireworks(base):null
 return {base,update(t){
  for(let i=0;i<2;i++){
   const m=floats[i];m.position.y=4.62+.135*Math.sin(1.6*t+i*2)
   m.rotation.z=.1*Math.cos(1.28*t+i*3)
   if(e.style==='ball')m.rotation.y=t*.69
  }
  burst?.(t)
 }}
}

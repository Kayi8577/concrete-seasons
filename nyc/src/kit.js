import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
export const PI=Math.PI, TAU=PI*2,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v))
export function rand(seed=133){return (a=0,b=1)=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return a+(b-a)*seed/4294967296}}
export function group(parent,x=0,y=0,z=0){
 const g=new T.Group();g.position.set(x,y,z);if(parent)parent.add(g);return g
}
const geometries=new Map()
function cache(k,fn){
 if(!geometries.has(k))geometries.set(k,fn())
 return geometries.get(k)
}
const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.86})
const v=new T.Vector3(),norm=new T.Matrix3(),quat=new T.Quaternion(),rot=new T.Euler(),m=new T.Matrix4(),p=new T.Vector3(),s=new T.Vector3(),cc=new T.Color()
const UP=new T.Vector3(0,1,0)
export class Kit{
 constructor(){this.pos=[];this.n=[];this.c=[];this.idx=[]}
 draw(geo,color,x,y,z,w,h,d,rx=0,ry=0,rz=0){
  const start=this.pos.length/3,buf=geo.attributes
  if(rx?.isQuaternion)quat.copy(rx);else quat.setFromEuler(rot.set(rx,ry,rz,'YXZ'))
  m.compose(p.set(x,y,z),quat,s.set(w,h,d));norm.getNormalMatrix(m)
  cc.set(color)
  for(let i=0;i<buf.position.count;i++){
   v.fromBufferAttribute(buf.position,i).applyMatrix4(m)
   this.pos.push(v.x,v.y,v.z)
   v.fromBufferAttribute(buf.normal,i).applyNormalMatrix(norm)
   this.n.push(v.x,v.y,v.z)
   this.c.push(cc.r,cc.g,cc.b)
  }
  if(geo.index){for(const n of geo.index.array)this.idx.push(n+start)}
  else for(let i=start;i<this.pos.length/3;i++)this.idx.push(i)
  return this
 }
 box(c,x,y,z,w,h,d,ry=0,rx=0,rz=0){return this.draw(cache('cube',()=>new T.BoxGeometry()),c,x,y,z,w,h,d,rx,ry,rz)}
 soft(c,x,y,z,w,h,d,r=.05,ry=0,rx=0,rz=0){
  return this.draw(cache('r'+[w,h,d,r],()=>new RoundedBoxGeometry(w,h,d,1,r)),c,x,y,z,1,1,1,rx,ry,rz)
 }
 ball(c,x,y,z,w,h=w,d=w,ry=0,rx=0,rz=0,detail=1){
  return this.draw(cache('i'+detail,()=>new T.IcosahedronGeometry(1,detail)),c,x,y,z,w,h,d,rx,ry,rz)
 }
 cyl(c,x,y,z,r,h,b=r,seg=12,rx=0,rz=0,ry=0){
  return this.draw(cache('c'+[r/b,seg],()=>new T.CylinderGeometry(r/b,1,1,seg)),c,x,y,z,b,h,b,rx,ry,rz)
 }
 beam(c,a,b,r=.03,rt=r,seg=7){
  v.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]);let len=v.length()
  if(len<.00001)return this
  const angle=new T.Quaternion().setFromUnitVectors(UP,v.normalize())
  return this.draw(cache('c'+[rt/r,seg],()=>new T.CylinderGeometry(rt/r,1,1,seg)),c,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,r,len,r,angle)
 }
 wire(c,a,b,sag,r=.018,n=14){
  let last=a;for(let i=1;i<=n;i++){let u=i/n,q=interp(a,b,u,sag);this.beam(c,last,q,r,r,5);last=q}return this
 }
 done(parent,cast=true,receive=true,material=mat){
  if(!this.pos.length)return
  let g=new T.BufferGeometry()
  for(let [k,ar] of [['position',this.pos],['normal',this.n],['color',this.c]])g.setAttribute(k,new T.Float32BufferAttribute(ar,3))
  g.setIndex(this.idx)
  let mesh=new T.Mesh(g,material)
  mesh.castShadow=cast;mesh.receiveShadow=receive;parent.add(mesh)
  this.pos=[];this.idx=[];this.n=[];this.c=[]
  return mesh
 }
}
export function interp(a,b,t,sag=0){return a.map((v,i)=>v+(b[i]-v)*t-(i===1?4*sag*t*(1-t):0))}
export function canvas(w,h,draw){
 let el=document.createElement('canvas');el.width=w;el.height=h;draw(el.getContext('2d'),w,h)
 const t=new T.CanvasTexture(el);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t
}
export function panel(parent,map,x,y,z,w,h,ry=0,rx=0,lit=true){
 let mat=lit?new T.MeshStandardMaterial({map,transparent:true}):new T.MeshBasicMaterial({map,transparent:true})
 let f=new T.Mesh(cache('plane',()=>new T.PlaneGeometry()),mat)
 f.scale.set(w,h,1);f.rotation.set(rx,ry,0,'YXZ');f.position.set(x,y,z);parent.add(f);return f
}
let blobTex
export function blob(par,x,z,w,d,opacity=.35,y=.013){
 blobTex??=canvas(64,64,c=>{let g=c.createRadialGradient(32,32,1,32,32,32);g.addColorStop(0,'#372439');g.addColorStop(.58,'#40244488');g.addColorStop(1,'#40244400');c.fillStyle=g;c.fillRect(0,0,64,64)})
 blobTex.userData.keep=true
 const b=panel(par,blobTex,x,y,z,w,d,0,-PI/2,false);b.material.opacity=opacity;b.material.depthWrite=false;return b
}
export function disposeGroup(g){
 g.traverse(o=>{if(o.geometry && o.geometry!==geometries.get('plane'))o.geometry.dispose()
 if(o.material&&o.material!==mat)o.material.dispose()})
 g.removeFromParent()
}
export function sign(text,bg,fg,w=512,h=150,font=89){
 return canvas(w,h,(c)=>{c.beginPath();c.roundRect(0,0,w,h,h*.13);c.fillStyle=bg;c.fill();c.fillStyle=fg;c.font='900 '+font+'px "Arial Rounded MT Bold","PingFang TC",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(text,w/2,h*.54,w*.91)})
}

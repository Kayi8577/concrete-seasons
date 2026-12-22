import * as T from 'three'
import {group,PI,TAU,rand,clamp,disposeGroup} from './kit.js'
import {makeDecor} from './decor.js'
import {rewardPos} from './story.js'
export function weather(scene){
 const r=rand(174),parts=Array.from({length:440},()=>[r(-12,12),r(0,11),r(-9,9),r(.72,1.53),r(0,7)])
 const dummy=new T.Object3D(),petals=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshBasicMaterial(),parts.length)
 petals.frustumCulled=false;scene.add(petals)
 const colored=new T.Color()
 const lights=[[-4.86,2.96,-1.31,0xffa137],[2,2.5,-4.88,0xffbd5e],[4.77,2.64,4.76,0xffb84d],[-4.14,2.75,3.9,0xffb859]].map(([x,y,z,c])=>{
  let l=new T.PointLight(c,0,6.95,1.4);l.position.set(x,y,z);scene.add(l);return l
 })
 const decorations=[]
 let last='',start=-50
 return (time,s,night,party,x=0,indoors=false)=>{
  petals.position.x=x;petals.visible=!indoors||party
  lights.forEach((l,i)=>{l.intensity=night*(i===0?9:6)})
  const tracks=s.ny&&s.ny.here!=='roof'?[]:s.tracks
  tracks.forEach(({choice},i)=>{
   if(choice!==decorations[i]?.choice){
    if(decorations[i])disposeGroup(decorations[i].root)
    const {root,update}=makeDecor(i,choice);const [x,z]=rewardPos[i]
    root.position.set(x,i===3?.55:0,z);scene.add(root)
    decorations[i]={root,choice,update}
   }
   decorations[i].update(time,night)
  })
  while(decorations.length>tracks.length)disposeGroup(decorations.pop().root)
  const rain=s.rain&&s.season!==3,snow=s.season===3&&s.rain,firefly=s.season===1&&!rain
  const key=[s.rain,s.season,party].join()
  if(key!==last){
   last=key
   if(party)start=time
   for(let i=0;i<parts.length;i++)petals.setColorAt(i,colored.set(party?['#ffff9a','#ff7772','#ffe348','#88ffd8'][i%4]:rain?'#d8edf8':[['#ffbbcb','#fff2dc'],['#f7ff4f','#fff7ac'],['#fab02c','#e15128'],['#e7f5ff','#ffffff']][s.season][i%2]))
   petals.instanceColor.needsUpdate=true
  }
  petals.count=party?260:rain?440:snow?155:55
  for(let i=0;i<petals.count;i++){
   let [x,y,z,a,b]=parts[i],t=time*a
   const drift=Math.sin(b+t*1.2)
   let h=firefly?1+drift*.58+y*.18:11-((y+t*(rain?7:snow?.79:.56))%11)
   let size=rain?.012:snow?.044:firefly?.027*(1+.5*drift):.052
   if(party){
    const phase=(time-start+y*.08)%1.84
    h=.28+Math.sin(phase*1.71)*a*4.61
    x=(i%2?5:-5)+x/12*phase*2.52;z*=.54;size=.067
   }
   dummy.position.set(x+(rain?.11*h:drift),h,z+(rain?0:Math.sin(t+b)))
   dummy.rotation.set(rain?0:t*1.6,b,rain?-.11:b*3+t)
   dummy.scale.set(size,rain?.18:firefly?size:size*.63,rain?size:size*.58)
   dummy.updateMatrix();petals.setMatrixAt(i,dummy.matrix)
  }
  petals.instanceMatrix.needsUpdate=true
 }
}

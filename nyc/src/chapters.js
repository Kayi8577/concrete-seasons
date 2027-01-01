// Only completed scenes are saved. Leaving a conversation midway is harmless.
import {eventOn} from './festivals.js'
import {games} from './festivalSocial.js'
import {commuteGreeting} from './commute.js'
import {residentLife,neighborhood} from './townlife.js'
import stories from './encounters.json' with {type:'json'}
import voices from './voices.json' with {type:'json'}
import {cast as people,statusAt,guests,resident} from './routines.js'
import {hasHome,noteTies} from './lives.js'
import {validVisits} from './visits.js'
import {befriend} from './neighborhoods.js'
export {stories,voices}
export const allVoices={...voices,...Object.fromEntries(Object.values(guests).map(g=>[g.id,g.voice]))}
// Personal chapters and district encounters are independent. Unstarted stories
// have no save entry, including on saves made before these chapters existed.
export function personalStatus(ny,id){
 const voice=allVoices[id]
 if(!voice?.arc||!resident(ny,id))return null
 const read=ny.personal?.[id]??0,total=voice.moments.length
 return {title:voice.arc[0],read,label:read===0?'還沒聊過':read===total?'聊過這段往事 ✓':'還想聽下去'}
}
export function finishPersonal(ny,id,index){
 const status=personalStatus(ny,id)
 if(!status||people[id].district!==ny.here||index!==status.read||index>=allVoices[id].moments.length)return false
 ny.personal??={}
 ny.personal[id]=index+1
 noteTies(ny,id)
 return true
}
export function validChapters(ny){
 if(!validVisits(ny))return false
 if(ny.personal!==undefined){
  if(!ny.personal||Array.isArray(ny.personal)||typeof ny.personal!=='object')return false
  for(const [id,count] of Object.entries(ny.personal)){
   if(!(guests[id]?hasHome(ny,guests[id].host):personalStatus(ny,id))||!ny.visited.includes(people[id].district)||
      !Number.isInteger(count)||count<0||count>allVoices[id].moments.length)return false
  }
 }
 if(ny.chapters===undefined)return true
 if(!ny.chapters||Array.isArray(ny.chapters)||typeof ny.chapters!=='object')return false
 return Object.entries(ny.chapters).every(([district,progress])=>{
  if(!Object.hasOwn(stories,district)||!ny.visited.includes(district)||!progress||typeof progress!=='object'||Array.isArray(progress))return false
  const keys=Object.keys(progress).sort().join()
  if(progress.stage===1)return keys==='stage'
  if(![0,1].includes(progress.choice))return false
  return progress.stage===2?keys==='choice,stage,waiting'&&typeof progress.waiting==='boolean':progress.stage===3&&keys==='choice,stage'
 })
}
export function chapterStatus(s,district=s.ny.here){
 const story=stories[district]
 if(!story)return null
 const {lead,other}=story,{stage=0,waiting=false,choice}=s.ny.chapters?.[district]||{}
 const place=stage===1?people[lead].home:people[lead].job
 const speakers=stage===1?[lead,other]:[lead]
 const ready=district===s.ny.here&&stage<3&&!waiting&&(stage!==1||s.time>=1080)&&speakers.every(id=>{
  const leg=statusAt(id,s.time,s.ny)
  return leg?.activity===(stage===1?'home':'work')&&leg.to===place
 })
 return {district,story,lead,other,place,speakers,stage,choice,waiting,ready}
}
export function advanceScene(s,id,room,expected,choice){
 const q=chapterStatus(s)
 if(!q?.ready||q.stage!==expected||room!==q.place||!q.speakers.includes(id))return false
 if(expected===1?![0,1].includes(choice):choice!==undefined)return false
 const chapters=s.ny.chapters??={}
 chapters[q.district]=expected===0?{stage:1}:expected===1?{stage:2,choice,waiting:true}:{stage:3,choice:q.choice}
 for(const person of q.speakers){
  if(Object.hasOwn(s.bonds,person))s.bonds[person]++
  else befriend(s.ny,person)
 }
 return true
}
export function words(s,id){
 const q=chapterStatus(s),leg=statusAt(id,s.time,s.ny)
 if(!leg)return null
 const voice=allVoices[id],life=residentLife(s.ny,id)
 if(leg.outing&&life?.outing){
  const name=people[life.outing.with].name,e=eventOn(s.ny.cityDay)
  const first=neighborhood(s.ny,e.district).pairs.some(pair=>pair[0]===id)
  const line=games[e.key].meet[first?0:1]
  return ['happy',...line.map((text,i)=>text.replace('%s',name[i]))]
 }
 const work=leg.activity==='work'?life?.transfer:null
 const today=life?.off||(work?.date===s.ny.cityDay?work:null)
 if(today)return today.lines.find(l=>l[0]===id).slice(1)
 const commute=commuteGreeting(s.ny,id,s.time)
 if(commute)return commute
 if(work?.greet)return ['happy',...work.greet]
 if(q?.stage===3&&id===q.lead&&leg.activity==='work'){
  const branch=q.story.choices[q.choice]
  return [branch.ending.at(-1)[1],...branch.after]
 }
 if(leg.activity==='home')return voice.home
 if(leg.activity!=='work')return voice.away
 const bond=s.ny.friends?.[id]||s.bonds[id]||0
 if(bond)return [voice.replyMood,...(voice.reply||people[id].reply)]
 return voice.work
}

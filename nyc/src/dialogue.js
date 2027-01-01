import {incoming} from './invitations.js'
import {chapterStatus,advanceScene,personalStatus,finishPersonal,words,stories,allVoices as voices} from './chapters.js'
import {cast as people,statusAt,guests,resident,familyAt} from './routines.js'
import {residentLife,atMeeting,requestFor} from './townlife.js'
import {labels,places} from './atlas.js'
import {errands,progress} from './errands.js'

import {visits,suggestedTopic} from './visits.js'
import {cityMorning} from './cityClock.js'
import {cityDay} from './letters.js'
import {rememberChat} from './outreach.js'
import {affection} from './letters.js'
import {visitMenu} from './visitMenu.js'

export function dialogue(api,neighbors,btn,full){
 const {engine,state,modal,close,refresh,toast,sound,button}=api
 const name=id=>people[id].name[0]
 const current=()=>chapterStatus(state())
 const present=id=>engine.targets.some(t=>t.activity&&t.id===id)
 const family=visitMenu(api,neighbors,full,present,talk)
 let scene=null
 function available(q,id){
  return q?.ready&&q.speakers.includes(id)&&engine.room===q.place&&q.speakers.every(present)
 }
 function clue(q){
  if(q.stage===3)return q.story.choices[q.choice].after[0]
  if(q.waiting)return '睡一晚，明天去'+labels[q.place]+'找'+name(q.lead)+'。'
  if(q.stage===1)return '晚上，'+name(q.lead)+'和'+name(q.other)+'都在'+labels[q.place]+'。'
  return '趁'+name(q.lead)+'在'+labels[q.place]+'上班，去聊聊。'
 }
 function shelf(){
  const pages=Object.entries(stories).map(([district,story])=>{
   const step=state().ny.chapters?.[district]?.stage||0
   const where=district===state().ny.here?'chapter':'select:'+district
   return btn(where,api.icon(story.lead)+'<span>'+story.title[0]+'<small>'+places[district][0]+'　·　'+step+' / 3</small></span>'+api.icon('next'),'contact')
  })
  modal('chapters','街坊的故事','八次相遇','book','<div class="people">'+pages.join('')+'</div>'+full('passport','回到護照',''))
 }
 function replay(){
  const q=current()
  if(!q?.stage)return
  const branch=q.story.choices[q.choice]
  const lines=[...q.story.intro]
  if(q.stage>=2)lines.push(...q.story.meeting,...branch.response)
  if(q.stage===3)lines.push(...branch.ending)
  scene={...q,lines,i:0,replay:true}
  paint()
 }
 function guide(){
  const q=current()
  if(!q)return
  const {stage,lead,story,waiting,ready}=q
  const hint=stage===3?'你那天說「'+story.choices[q.choice].answer[0]+'」':name(lead)+'與'+name(q.other)
  modal('chapter',story.title[0],hint,lead,
   '<p>'+clue(q)+'</p>'+
   (stage===3?full('profile:'+lead,'看看'+name(lead)+'的近況'):
    waiting?full('cityNight','街區過一晚　·　屋頂日期不變')+button('tomorrow','睡到明天早上','full'):
    ready?full('find:'+lead,'去找'+name(lead)):
    full('meetLater',stage===1?'等到 20:30，一起回家':'約在 10:30 去找'+name(lead)))+
   (stage?full('replayStory','重溫對話',''):'')+
   full('shelf','八區的故事','')+full('people','街坊作息',''))
 }
 function talk(id){
  scene=null
  if(!present(id)){neighbors.profile(id);return}
  if(state().ny.intro?.done&&!state().ny.intro.met.includes(id)){
   const person=people[id],role=person.role?.[0]||labels[person.job]||'街坊鄰居'
   const greeting=person.talk?.[0]||'你好，我是'+name(id)+'。今天剛好在這裡碰到你。'
   const first=person.talk?.[0]?'我是'+name(id)+'。我平常在'+role+'。'+greeting:'我是'+name(id)+'，'+role+'。今天剛好在這裡碰到你。'
   const player=state().ny.intro.name.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
   modal('neighbor',name(id),'第一次見面　·　'+role,id,
    '<p>'+first+'</p><div class="responses">'+
    full('meetFirst:'+id,'我叫'+player+'，很高興認識你')+'</div>',false,'calm')
   return
  }
  const q=current(),s=state(),[mood,text]=words(s,id)
  const quest=errands.find(a=>a.owner===id),settled=resident(s.ny,id)
  const options=[]
  const offer=incoming(s)
  if(offer?.who===id)options.push(full('festRead:'+id,'聽聽邀請　·　'+offer.event.title[0],'gold'))
  const p=residentLife(s.ny,id),meeting=atMeeting(s.ny,id,s.time)
  const update=meeting?.event||p?.history.at(-1)
  if(update&&update.date===cityDay(s.ny))options.push(full('newsScene:'+update.token,(meeting?'聽聽兩人的對話':'今天的事')+'　·　'+update.title[0],'gold'))
  const request=requestFor(s.ny,id,s.time)
  if(request)options.push(full('newsRequest:'+request.token,'今天的委託　·　'+request.title[0],'gold'))
  const personalCommission=api.commissions?.buttons(id)
  if(personalCommission)options.push(personalCommission)
  if(available(q,id))options.push(full('scene:'+id,'聽下去　·　'+q.story.title[0]+'　›','main'))
  if(settled)options.push(btn((quest?'talk:':'befriend:')+id,'聊一會兒',options.length?'':'main'))
  options.push(btn('profile:'+id,'今天的行程'))
  const arc=personalStatus(s.ny,id),free=voices[id].freeTopics?.length
  if(arc)options.push(free?btn('moments','個人故事 '+arc.label,'storyChoice'):full('moments','個人故事　'+arc.label+'　›',''))
  if(free)options.push(btn('freeTopics','聊聊近況　›'))
  const pair=familyAt(s.ny,id,s.time),host=guests[id]?.host||id
  if(pair&&pair.room===engine.room&&present(pair.guest)&&present(pair.host))
   options.push(full('family:'+id,'一家人聊聊　·　'+(pair.group==='family'?'一起午餐':'在家'),'main'))
  if(visits[host])options.push(full('visitOpen:'+host,'家書與重逢　·　'+visits[host].title[0],'gold'))
  if(p?.history.length)options.push(full('newsPerson:'+id,'街坊近況　·　'+p.history.at(-1).title[0],''))
  if(quest)options.push(full('quest:'+quest.id,quest.name+'　'+progress(s.ny,quest)+'/4','gold'))
  modal('neighbor',name(id),neighbors.describe(statusAt(id,s.time,s.ny))+(settled?'　♥ '+neighbors.bond(id):'　短住 ♥ '+affection(s.ny,host).total),id,
   '<p>'+text+'</p><div class="responses">'+options.join('')+'</div>',false,mood)
 }
 // Only personal chapters have a reading order. A suggestion never locks a topic.
 function topicsFor(id,group){
  const topics=voices[id][group]
  const arc=group==='moments'?personalStatus(state().ny,id):null
  if(!topics?.length||group==='moments'&&!arc)return
  scene=null
  const hint=suggestedTopic(id,statusAt(id,state().time,state().ny).activity)
  const options=topics.map((topic,i)=>{
   if(!arc)return btn('freeTopic:'+i,topic.title[0],hint===i?'main':'')
   const action='moment:'+i
   const chapter='第 '+(i+1)+' 章　'
   if(i>arc.read)return btn(action,chapter+'未解鎖','',true)
   return btn(action,chapter+topic.title[0]+(i<arc.read?' ✓':''),i===arc.read?'main':'')
  }).join('')
  modal('talk',name(id),arc?arc.title+'　'+arc.label:hint<0?'聊聊近況':'聊聊近況　·　此刻推薦 ★',id,
   '<div class="responses topics'+(arc?' chapters':'')+'" data-group="'+group+'">'+options+btn('backToTalk','回到對話')+'</div>',false,words(state(),id)[0])
 }
 function remember(){
  const host=guests[scene.id]?.host||(scene.group==='family'?scene.id:null)
  if(host&&rememberChat(state().ny,host)){refresh();sound.play('heart')}
 }
 function momentCommand(op,a){
  const card=document.getElementById('card')
  const id=card.querySelector('header .portrait')?.dataset.person
  if(!voices[id]||!present(id)||people[id].district!==state().ny.here||document.getElementById('layer').hidden)return
  if(op==='moments'||op==='freeTopics'){
   if(card.dataset.dialog!=='neighbor'&&!(card.dataset.dialog==='scene'&&scene?.group===op&&scene.id===id))return
   if(card.dataset.dialog==='scene'&&op==='freeTopics'&&scene.i===scene.lines.length-1)remember()
   topicsFor(id,op)
   return
  }
  const group=card.querySelector('.topics')?.dataset.group
  if(card.dataset.dialog!=='talk'||!group)return
  if(op==='backToTalk'){talk(id);return}
  if(group!==(op==='moment'?'moments':'freeTopics'))return
  const topics=voices[id][group]
  const index=topics.findIndex((_,i)=>String(i)===a)
  const arc=group==='moments'?personalStatus(state().ny,id):null
  if(index<0||arc&&index>arc.read)return
  const story=topics[index]
  scene={group,id,story,index,arc,replay:!!arc&&index<arc.read,i:0,lines:story.lines.map(line=>[id,...line])}
  paint()
 }
 function start(id){
  const q=current()
  if(!available(q,id))return
  const lines=[q.story.intro,q.story.meeting,q.story.choices[q.choice]?.ending][q.stage]
  scene={...q,id,lines,i:0,answer:undefined}
  paint()
 }
 function choices(){return !scene.replay&&scene.stage===1&&scene.answer===undefined&&scene.i===scene.lines.length-1}
 function share(id){
  const card=document.getElementById('card')
  const s=state(),pair=familyAt(s.ny,id,s.time)
  if(!pair||pair.room!==engine.room||!present(pair.guest)||!present(pair.host)||
     card.dataset.dialog!=='neighbor'||document.getElementById('layer').hidden||
     card.querySelector('header .portrait')?.dataset.person!==id)return
  const lines=guests[pair.guest].voice[pair.group].map(([role,...words])=>[pair[role],...words])
  const story={title:[pair.group==='family'?'一起午餐':'一家人聊聊']}
  scene={id,group:'family',story,lines,i:0}
  paint()
 }
 function momentButtons(more){
  if(scene.group==='family')return full(more?'nextLine':'endScene',more?'繼續　▸':'回到對話')
  if(!scene.arc)return btn('freeTopics','其他話題')+btn(more?'nextLine':'endScene',more?'繼續　▸':'回到對話','main')
  if(!more)return full('endScene',scene.replay?'章節列表':'完成本章')
  return btn('moments','章節列表')+btn('nextLine','繼續　▸','main')
 }
 function paint(){
  const {story,lines,i,stage}=scene
  const [speaker,mood,text]=lines[i]
  const more=i<lines.length-1
  const buttons=scene.group?momentButtons(more):
   choices()?story.choices.map((b,k)=>full('answer:'+k,b.answer[0],k?'':'main')).join(''):
   more?full('nextLine','繼續　▸'):full('endScene',scene.replay?'回到手帳':['晚上再見','明天見','收下這段回憶'][stage])
  modal('scene',name(speaker),(scene.replay?'回憶　·　':'')+story.title[0],speaker,
    '<p aria-live="polite">'+text+'</p><div class="responses">'+buttons+'</div>',false,mood)
 }
 function command(op,a){
  if(op==='meetFirst'){
   if(present(a)&&state().ny.intro?.done&&!state().ny.intro.met.includes(a)){
    state().ny.intro.met.push(a);refresh();talk(a)
   }
   return true
  }
  if(family.command(op,a))return true
  if(op==='family'){share(a);return true}
  if(['moments','moment','freeTopics','freeTopic','backToTalk'].includes(op)){momentCommand(op,a);return true}
  if(op==='chapter'){guide();return true}
  if(op==='shelf'){shelf();return true}
  if(op==='replayStory'){replay();return true}
  if(op==='cityNight'&&current()?.waiting){
   cityMorning(state())
   close();engine.reset();refresh();guide();return true
  }
  if(op==='meetLater'){
   const q=current()
   if(q&&!q.waiting&&q.stage<3){
    close();state().time=q.stage===1?1230:630;refresh();neighbors.find(q.lead)
   }
   return true
  }
  if(op==='scene'){start(a);return true}
  if(!['nextLine','endScene','answer'].includes(op))return false
  if(!scene||document.getElementById('card').dataset.dialog!=='scene'||document.getElementById('layer').hidden)return true
  if(scene.group&&(!present(scene.id)||people[scene.id].district!==state().ny.here)){scene=null;close();return true}
  if(op==='nextLine'&&scene.i<scene.lines.length-1){scene.i++;paint()}
  if(op==='answer'&&choices()&&['0','1'].includes(a)){
   scene.answer=Number(a);scene.lines=scene.story.choices[a].response;scene.i=0;paint()
  }
  if(op==='endScene'&&!choices()&&scene.i===scene.lines.length-1){
   if(scene.group){
    if(!scene.arc){
     remember()
     talk(scene.id);return true
    }
    if(!scene.replay&&finishPersonal(state().ny,scene.id,scene.index))refresh()
    topicsFor(scene.id,scene.group)
    return true
   }
   if(scene.replay){scene=null;guide();return true}
   if(!available(current(),scene.id)||!advanceScene(state(),scene.id,engine.room,scene.stage,scene.answer))return true
   scene=null;close();refresh();sound.play('heart')
   const q=current()
   toast(q.stage===3?'手帳留下了《'+q.story.title[0]+'》':clue(q),'book',4500)
  }
  return true
 }
 return {talk,command}
}

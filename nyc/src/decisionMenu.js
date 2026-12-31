import {progress} from './decisions.js'
import {cityDay,dayName,returnPlan,families} from './letters.js'
import {people} from './routines.js'
import {visits} from './visits.js'

export function connection(ny,id){
 const q=progress(ny,id,cityDay(ny)),visit=returnPlan(ny,id)
 const status=!visit?'短住中':visit.settled?'搬回來了':visit.decided?'下次見':!q.plan?'探親時，聽聽對方的打算':
  q.later?'這趟得先回去':q.obligation?'還有事情放不下':!q.ready?'還想多相處一陣子':visit.event?'可以聊聊搬家的事':'下次見面再談談'
 return '<div class="connection"><strong>♥ '+q.bond.total+' / 10</strong><span>'+status+
  (q.bond.family?'<small>含家人的好感加成 +'+q.bond.family+'</small>':'')+'</span></div>'
}

export function arrangement(ny,id,full){
 const visit=returnPlan(ny,id)
 if(!visit)return ''
 const q=progress(ny,id,visit.day)
 if(!q.plan)return ''
 const {plan,story,route,bond}=q
 const goals=[]
 const goal=(done,text)=>goals.push('<span class="'+(done?'met':'')+'">'+(done?'✓ ':'○ ')+text+'</span>')
 if(!visit.settled){
  if(route.later)goal(!q.later,'先回去一趟')
  if(route.seasons.length)goal(q.inSeason,route.seasons.map(i=>'春夏秋冬'[i]+'季').join('或'))
  if(route.need!=='none'){
   const label={family:'和'+people[id].name[0]+'交朋友',chat:'聊近況或一起聊聊',letter:'寫信',call:'打電話',invite:'邀請回來過節並赴約'}
   goal(q.done,label[route.need])
  }
  if(story.min)goal(bond.total>=story.min,'好感 '+story.min)
 }
 const clue=visit.settled?route.result[2]:q.ready?'事情都安排好了。和兩人在家見面時，再聽聽'+visits[id].name[0]+'的打算。':route.hint[0]
 return '<aside class="arrangement"><small>'+dayName(plan.day)+'　·　那晚的約定</small>'+
  '<h3>'+story.title[0]+'</h3><p>你說「'+route.answer[0]+'」</p><p>'+clue+'</p>'+
  (goals.length?'<div>'+goals.join('')+'</div>':'')+
  full('recallPlan:'+id,'重溫那晚的對話　›','recallLink')+'</aside>'
}

// Reading this scene never submits an answer, even after moving away or home.
export function planReader(api,full,on){
 let page=null
 function show(){
  const {id,title,lines,i,from,answer,turn}=page,[who,mood,words]=lines[i]
  const host=who==='host'
  const next=i+1<lines.length?full('recallNext','繼續　▸'):full(from,'返回')
  const caption=i===turn?'<small class="recall">你說「'+answer+'」</small>':''
  api.modal('planMemory',host?people[id].name[0]:visits[id].name[0],title+'　·　回憶',host?id:'guest-'+id,
   '<p>'+words+'</p><div class="responses">'+caption+next+'</div>',false,mood)
 }
 return function(op,id){
  if(op==='recallNext'){
   if(on('planMemory')&&page&&page.i+1<page.lines.length){page.i++;show()}
   return true
  }
  if(op!=='recallPlan')return false
  const ny=api.state().ny
  if((!on('visitGuide')&&!on('mailFrom'))||!Object.hasOwn(visits,id)||!ny.plans?.[id])return true
  const {story,route}=progress(ny,id,cityDay(ny))
  const lines=[...story.intro,...route.reply]
  if(returnPlan(ny,id).settled)lines.push(route.result,...families[id].stay)
  page={id,i:0,title:story.title[0],answer:route.answer[0],turn:story.intro.length,
   lines,from:(on('mailFrom')?'mailFrom:':'visitGuide:')+id}
  show()
  return true
 }
}

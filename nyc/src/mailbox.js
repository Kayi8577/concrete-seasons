import {lifePanel,lifeBadge,whereabouts} from './lifeMenu.js'
import {cityDay,dayName,mailbox,messages,fileMessage,mailPlan} from './letters.js'
import {makeSendMenu} from './sendMenu.js'
import {sentItems} from './outreach.js'
import {visits} from './visits.js'
import {cityMorning} from './cityClock.js'
import {people} from './routines.js'
import {places} from './atlas.js'

export const occasionName=(id,event)=>event.type==='birthday'?people[id].name[0]+'的生日':event.name[0]
const visitor=id=>visits[id].name[0]
const dateLine=(ny,m)=>dayName(m.date)+(m.read?'　✓':m.phone?(m.date===cityDay(ny)?'　來電':'　未接來電'):'　未讀')
export function mailSummary(ny){
 const all=mailbox(ny)
 return {all,total:all.reduce((n,row)=>n+row.unread,0),
  news:all.map(row=>({id:row.id,badge:lifeBadge(row.life)})).find(entry=>entry.badge),
  ringing:all.find(row=>row.entries.some(m=>m.phone&&!m.read&&m.date===cityDay(ny))),
  returning:all.filter(row=>row.plan.event&&!row.plan.decided)}
}
export function mailLink(ny,full,icon){
 const {all,total,ringing,returning,news}=mailSummary(ny)
 if(!all.length)return ''
 const hint=ringing?visitor(ringing.id)+'來電':returning.length?visitor(returning[0].id)+'回家探親':
  news?visitor(news.id)+'　·　'+news.badge:total?'有 '+total+' 則未讀消息':'查看通信與探親日曆'
 return full('mail',icon('mail')+'<span>遠方來信與電話<small>'+hint+'</small></span>'+icon('next'),'storyHint postLink')
}

export function makeMailbox(api,full,on){
 const {state,modal,icon,refresh}=api
 const ny=()=>state().ny
 let sender=null,active=null
 const outgoing=makeSendMenu(api,full,on,box)
 function inbox(){
  const {all,total}=mailSummary(ny())
  if(!all.length)return
  active=null;sender=null
  const priority=row=>row.unread+(lifeBadge(row.life)?7:0)+(row.plan.event&&!row.plan.decided?10:0)+
   (row.entries.some(m=>m.phone&&!m.read&&m.date===row.plan.day)?20:0)
  all.sort((a,b)=>priority(b)-priority(a))
  const rows=all.map(({id,plan,entries,unread,life})=>{
   const incoming=entries.find(m=>m.phone&&!m.read&&m.date===cityDay(ny()))
   const status=life?whereabouts(life):plan.settled?'已定居':plan.event?'探親中　·　'+occasionName(id,plan.event):
    '下次回來　'+dayName(plan.next.start)
   const badge=unread?'<b class="storyCount">'+unread+' 則未讀</b>':''
   return full('mailFrom:'+id,icon('guest-'+id)+'<span>'+visitor(id)+badge+
    '<small>'+(incoming?'來電　·　'+incoming.item.title[0]:status)+'</small></span>'+icon('next'),'contact')
  })
  modal('mail','遠方來信與電話','街區日曆　·　'+dayName(cityDay(ny())),'mail',
   '<p class="sub">'+(total?'還有 '+total+' 則未讀消息。沒接到的電話可以回撥。':'翻翻舊信，或聽聽電話裡的小事。')+'</p>'+
   '<div class="people">'+rows.join('')+'</div>'+full('people','街坊作息',''))
 }
 function box(id){
  const plan=mailPlan(ny(),id)
  if(!plan)return
  sender=id;active=null
  const district=people[id].district
  const rows=messages(ny(),id).map(m=>{
   const verb=m.phone?(m.read?'重聽':m.date===plan.day?'接電話':'回撥'):'信件'
   return full('mailItem:'+m.key,'<span><b>'+verb+'</b>　'+m.item.title[0]+'<small>'+dateLine(ny(),m)+'</small></span>'+icon('next'),'mailRow'+(m.read?' read':''))
  })
  const event=plan.event||plan.next
  const note=event?(plan.event?'探親中　':'下次探親　')+dayName(event.start)+'　·　'+occasionName(id,event):'已回來定居'
  const when=plan.invited&&plan.invited.start!==event?.start?'<p class="sub">已約好　'+dayName(plan.invited.start)+'　·　'+occasionName(id,plan.invited)+'</p>':''
  const archive=sentItems(ny(),id).length?full('sentList','寄件紀錄與回覆',''):''
  const next=!plan.event?full('mailNight','所有街區過一晚　·　明早 08:00',''):''
  const panel=lifePanel(ny(),id,full,true)
  const action=district===ny().here?full('visitGuide:'+id,'家書與重逢　·　'+people[id].name[0]):
   full('select:'+district,'前往'+places[district][0]+'找'+people[id].name[0])
  modal('mailFrom',visitor(id),visits[id].relation[0]+'　·　'+places[district][0],'guest-'+id,
   (panel||'<p class="sub">'+note+(event?.invited?'　✓ 已約好':'')+'</p>')+when+outgoing.panel(id,plan)+action+
   (rows.join('')||(panel?'':'<p>郵差還在路上，明早再來看看吧。</p>'))+
   archive+next+full('mail','所有來信與電話',''))
 }
 function letter(){
  const {item,date,read}=active
  const text=item.lines.map(line=>'<p>'+line[2]+'</p>').join('')
  modal('letter',item.title[0],visitor(sender)+'的信　·　'+dayName(date),'guest-'+sender,
   '<article class="postcard">'+text+'<footer>'+visitor(sender)+'</footer></article>'+
   full('mailSave',read?'放回信箱':'收好這封信')+full('mailFrom:'+sender,'稍後再讀',''),false,item.lines[0][1])
 }
 function phone(){
  const {item,lines,i,answer,read}=active
  const [,mood,text]=lines[i]
  let actions
  if(i+1<lines.length)actions=full('callNext','聽下去　▸')
  else if(answer===undefined)actions=item.choices.map((c,k)=>full('callAnswer:'+k,c.answer[0],k?'':'main')).join('')
  else actions=full('mailSave',read?'回到通話紀錄':'掛電話')
  const recall=read&&i>=item.lines.length?'<small class="recall">你說過「'+item.choices[answer].answer[0]+'」</small>':''
  modal('phone',visitor(sender),(read?'通話紀錄':'通話中')+'　·　'+item.title[0],'guest-'+sender,
   '<p aria-live="polite">'+text+'</p><div class="responses">'+recall+actions+'</div>',false,mood)
 }
 function open(key){
  const m=messages(ny(),sender).find(m=>m.key===key)
  if(!m)return
  if(!m.phone){active=m;letter();return}
  const choice=m.item.choices[m.answer]
  active={...m,i:0,lines:choice?[...m.item.lines,...choice.response]:m.item.lines}
  phone()
 }
 return function command(op,a){
  if(outgoing.command(sender,op,a))return true
  if(!['mailNight','mail','mailFrom','mailItem','mailSave','callNext','callAnswer'].includes(op))return false
  if(op==='mail'){inbox();return true}
  if(op==='mailFrom'){
   if(Object.hasOwn(visits,a)&&mailPlan(ny(),a))box(a)
   return true
  }
  if(!sender||!mailPlan(ny(),sender))return true
  if(on('mailFrom')&&op==='mailNight'){
   const plan=mailPlan(ny(),sender)
   if(!plan.event){
    cityMorning(state());api.close();api.engine.reset();refresh();box(sender)
   }
   return true
  }
  if(on('mailFrom')&&op==='mailItem'){open(a);return true}
  if(!active||!on(active.phone?'phone':'letter'))return true
  if(active.phone){
   if(active.i+1<active.lines.length){
    if(op==='callNext'){active.i++;phone()}
    return true
   }
   if(active.answer===undefined){
    if(op==='callAnswer'&&['0','1'].includes(a)){
     active.answer=Number(a);active.i=0;active.lines=active.item.choices[a].response;phone()
    }
    return true
   }
  }
  if(op==='mailSave'){
   if(!active.read&&fileMessage(ny(),sender,active.key,active.date,active.answer))refresh()
   box(sender)
  }
  return true
 }
}

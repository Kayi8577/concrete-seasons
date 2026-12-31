import {lifeStatus,lives,readPostcard,trialHint} from './lives.js'
import {visits} from './visits.js'
import {cityMorning} from './cityClock.js'
import {cityDay,dayName} from './letters.js'
import {people} from './routines.js'

const label=phase=>({notice:'近況',travel:'外出',declined:'留下',home:'歸來'})[phase]
export const lifeBadge=life=>life?.postcard&&!life.postcard.read?'明信片':label(life?.phase)
export function whereabouts(life){
 if(!life)return ''
 const {phase,item,day,target}=life
 if(phase==='notice')return item.title[0]+'　·　'+(target-day)+' 晚後有消息'
 if(phase==='travel')return '在'+item.place[0]+'　·　'+dayName(target)+'返家'
 if(phase==='home')return '剛從'+item.place[0]+'回來'
 return phase==='declined'?'這次決定留下':'已定居'
}
export function lifeLines(life){
 const {phase,item}=life||{}
 if(phase==='notice')return item.notice
 if(phase==='travel')return [item.away,...(item.aside||[])]
 if(phase==='declined')return item.stay
 if(phase==='home')return item.home
}
const targetDay=(ny,id)=>lifeStatus(ny,id)?.target||
 (ny.lives[id].began&&!ny.lives[id].reason?ny.lives[id].began+visits[id].duration:0)

// Accessible through the local family or from another district's mailbox.
export function lifePanel(ny,id,full,inbox=false){
 const r=ny.lives?.[id]
 if(!r)return ''
 const life=lifeStatus(ny,id),guest=visits[id].name[0],lines=lifeLines(life)
 let body=''
 if(life){
  const {phase,item,day,postcard}=life
  let hint='從'+dayName(r.anchor)+'起住在這裡。'
  if(phase==='notice')hint=life.index?
   '這趟可能要離開 '+(item.duration+(r.extension||0))+' 晚。'+guest+'還在考慮這裡的朋友和生活，出發前可以再見面。':
   '得離開 '+item.duration+' 晚，出發前還能在附近找到'+guest+'。'
  if(phase==='travel')hint='還有 '+(life.end-day)+' 晚回來。可以寄信、打電話或送份禮物。'
  body='<strong>'+whereabouts(life)+'</strong>'+
   (lines?'<p>「'+lines[0][2]+'」</p>':'')+'<small>'+hint+'</small>'+
   (lines?full('lifeScene:'+id,(phase==='travel'?'讀旅途消息':'聽家人說')+'　·　'+item.title[0],''):'')
  if(postcard&&inbox)body+=full('lifeCard:'+id,'明信片　·　'+postcard.item.place[0]+(postcard.read?'　✓':'　未讀'),postcard.read?'':'gold')
  if(!inbox&&!ny.correspondence?.[id]?.decision)body+=full('mailFrom:'+id,postcard&&!postcard.read?'讀新明信片':'通信紀錄與近況','')
 }else if(!r.reason){
  body='<strong>'+lives[id].title[0]+'</strong><p>「'+trialHint(ny,id)[0]+'」</p>'+
   '<small>'+(r.chats.length?'已一起聊了 '+r.chats.length+' 天。':'有空去陪'+guest+'聊聊吧。')+guest+'會自己決定去留。</small>'
 }
 if(!inbox&&r.reason){
  if(cityDay(ny)===r.began+visits[id].duration)body='<p>「'+lives[id][r.reason][2]+'」</p>'+body
  body+=full('lifeFirst:'+id,'初訪那天，'+guest+'的決定','')
 }
 const date=targetDay(ny,id)
 if(date>cityDay(ny)&&date<=2147483647){
  const action=!life?'等到答覆':life.phase==='notice'?'等到有消息':life.phase==='travel'?'等到回家':'等下次家書'
  body+=full('lifeWait:'+id,action+'　·　'+dayName(date),'')
 }
 return body?'<section class="lifePanel">'+body+'</section>':''
}

export function lifeReader(api,full,on,guide,mail){
 const {state,modal,refresh,engine,close}=api
 let active
 function paint(){
  const {id,title,lines,i}=active
  const [role,mood,text]=lines[i],guest=role==='guest'
  const more=i+1<lines.length
  const next=more?full('lifeNext','繼續　▸'):full('lifeBack',active.card?'收好明信片':active.inbox?'回到信箱':'家書與重逢')
  modal('lifeScene',guest?visits[id].name[0]:people[id].name[0],title+(lines.length>1?'　·　'+(i+1)+' / '+lines.length:''),
   guest?'guest-'+id:id,'<p aria-live="polite">'+text+'</p><div class="responses">'+next+'</div>',false,mood)
 }
 return function command(op,a){
  if(!op.startsWith('life'))return false
  const ny=state().ny
  if(on('visitGuide')||on('mailFrom')){
   if(!Object.hasOwn(visits,a)||!ny.lives?.[a]||(!on('mailFrom')&&people[a].district!==ny.here))return true
   const life=lifeStatus(ny,a),r=ny.lives[a],date=targetDay(ny,a),card=life?.postcard
   active={id:a,inbox:on('mailFrom'),day:cityDay(ny),i:0}
   if(op==='lifeWait'&&date>active.day&&date<=2147483647){
    active.target=date
    modal('lifeWait',visits[a].name[0],dayName(active.day)+'　→　'+dayName(date),'guest-'+a,
     '<p>所有街區一起過 '+(date-active.day)+' 晚。家人會照自己的決定出發或回來，你可能錯過探親。屋頂日期不變。</p>'+
     full('lifeConfirm','等到'+dayName(date),'gold')+full('lifeBack','留在今天',''))
   }else if(op==='lifeFirst'&&r.reason){
    active.title=lives[a].title[0]+'　·　'+dayName(r.began+visits[a].duration)
    active.lines=[lives[a][r.reason]];paint()
   }else if(op==='lifeScene'&&lifeLines(life)){
    active.title=life.phase==='travel'?'從'+life.item.place[0]+'傳來的消息':life.item.title[0]
    active.lines=lifeLines(life);paint()
   }else if(op==='lifeCard'&&active.inbox&&card){
    active.title='明信片　·　'+card.item.place[0]+'　·　'+dayName(card.date)
    active.lines=[card.item.postcard];active.card=card.date;paint()
   }
   return true
  }
  if(!active||active.day!==cityDay(ny)||(!on('lifeScene')&&!on('lifeWait')))return true
  const {id,inbox,target,card,lines,i}=active
  if(on('lifeScene')&&op==='lifeNext'&&i+1<lines.length){active.i++;paint();return true}
  if(on('lifeWait')&&op==='lifeConfirm'&&target===targetDay(ny,id)){
   cityMorning(state(),target-active.day);close();engine.reset();refresh()
  }else if(op==='lifeBack'){
   if(card&&readPostcard(ny,id,card))refresh()
  }else return true
  active=null
  if(inbox)mail('mailFrom',id)
  else guide(id)
  return true
 }
}

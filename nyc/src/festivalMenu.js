import {incoming,invitationLine,invitationMood,respond} from './invitations.js'
import {playFestival} from './festivalPlay.js'
import {residentLife,districts,townlife} from './townlife.js'
import {games,replies,byKey,occurrence,invite,absent,social,finishGame,districtsByResident} from './festivalSocial.js'
import {events,eventOn,occasion,nextEvent,participate,album} from './festivals.js'
import {cityDay,dayName} from './letters.js'
import {cityMorning} from './cityClock.js'
import {localNames,places} from './atlas.js'
import {playRule} from './cityCalendar.js'

const area=e=>places[e.district][0]
const tag=(e,text)=>'<span class="festTag '+e.style+'">'+text+'</span>'
const date=n=>dayName(n).split('　')[1]
export function invitationLink(s,full,icon,forId='',forEvent=''){
 const a=incoming(s)
 if(!a||forId&&a.who!==forId||forEvent&&a.event.key!==forEvent)return ''
 const title=localNames[a.who]+(a.romantic?' 想單獨約你':' 邀你同行')
 const sub='手機訊息　·　'+(a.status==='later'?'待回覆　·　':'')+date(a.day)+'　'+a.event.title[0]
 return full('festRead:'+a.who,icon(a.who)+'<span>'+title+'<small>'+sub+'</small></span>'+icon('next'),
  'storyHint festOffer'+(a.romantic?' privateDate':''))
}
export function festLink(ny,full,icon){
 const current=occasion(ny),next=nextEvent(ny),e=current?.e||next?.e
 if(!e)return ''
 return full('festivals',icon('sunflower')+'<span>紐約活動日曆<small>'+(current?'今天':date(next.date))+' · '+e.title[0]+'</small></span>'+icon('next'),'storyHint festLink')
}
export function makeFestivalMenu(api,full,btn){
 const {state,modal,engine,close,refresh,icon,sound}=api
 const ny=()=>state().ny
 const day=()=>cityDay(ny())
 const on=id=>!document.getElementById('layer').hidden&&document.getElementById('card').dataset.dialog===id
 let pending=null,focus=null,preferred=null
 let opened=null
 function readOffer(who){
  const a=incoming(state())
  if(!a||a.who!==who)return list()
  if(a.status==='new'){
   if(!respond(state(),a,'later'))return list()
   refresh()
  }
  opened={city:ny(),from:day(),offer:a}
  const title='手機訊息　·　'+(a.romantic?'想和你單獨去':'街坊的邀請')+'　·　'+date(a.day)
  modal('festRead',localNames[who],title,who,
   '<p>'+invitationLine(a)+'</p><div class="responses"><small class="recall">'+a.event.title[0]+'　·　'+area(a.event)+'</small>'+
   full('festReply:yes',a.romantic?'好，我也想跟你一起去':'好啊，一起去！','gold')+
   btn('festReply:later','晚點回覆','')+btn('festReply:no','這次先不了','')+'</div>',false,invitationMood(a))
 }
 function showAnswer(e){
  const r=ny().festivalOffers?.[e.key]
  if(!r||r.day!==occurrence(ny(),e)||!['yes','no'].includes(r.status))return detail(e)
  const yes=r.status==='yes',a={...r,event:e},name=localNames[a.who]
  const title=(yes?'約好了':'已婉拒')+'　·　'+date(a.day)
  const message=e.title[0]+'　·　'+area(e)
  modal('festAnswered',name,title,a.who,
   '<p>'+invitationLine(a)+'</p><div class="responses"><small class="recall">'+message+'</small>'+
   full('festDetail:'+e.key,yes?'查看約定與路線':'查看活動',yes?'gold':'')+full('festDismiss','回到街上','main')+'</div>',
   false,invitationMood(a))
 }
 function reply(status){
  if(!opened||!on('festRead'))return
  const {city,from,offer}=opened
  opened=null
  if(ny()!==city||from!==day()||!respond(state(),offer,status))return list()
  refresh()
  if(status==='later'){
   close()
   api.toast('已保留邀請，可在活動日曆回覆。','mail')
   return
  }
  sound.play(status==='yes'?'heart':'tap')
  showAnswer(offer.event)
 }
 function answeredLink(e){
  const a=ny().festivalOffers?.[e.key]
  if(!a||a.day!==occurrence(ny(),e)||!['yes','no'].includes(a.status))return ''
  return full('festAnswered:'+e.key,(a.status==='yes'?'已接受':'已婉拒')+'　·　重看'+localNames[a.who]+'的回覆','')
 }
 function cardActions(e){
  const p=social(ny(),e)
  if(!p)return ''
  const current=p.date===day(),local=current&&ny().here===e.district
  const story=playRule(e.key)?.storyFirst&&current&&!occasion(ny()).attended
  const play=local?full(story?'festJoin':'festPlay:'+e.key,story?'先完成今晚的故事，再開始'+games[e.key].title[0]:'▶　'+games[e.key].title[0],'gold'):''
  const join=p.together?'<div class="inviteNote">✓ 和'+localNames[p.who]+'一起參加了</div>':
   full('festPeople:'+e.key,p.who?'已約 '+localNames[p.who]+'　·　查看約定':'約人同行　›','')
  const pairs=p.pairs.map(pair=>pair.map(id=>localNames[id]).join(' 和 ')).join('、')
  const people='<div class="inviteNote">'+(current?'今晚':'當天')+' 19:10　'+pairs+' 相約去逛活動。</div>'
  const meeting=local?full('festMeet:'+p.pairs[0][0],'19:10 去找他們',''):''
  return play+join+people+meeting+(p.best!=null?'<div class="inviteNote">個人最佳　'+p.best+' / 100</div>':'')
 }
 function detail(e){
  if(!e)return
  const p=social(ny(),e)
  if(!p)return list()
  focus=e
  const wait=p.date>day()?full('festUntil:'+e.key,'等到活動當天　·　過 '+(p.date-day())+' 晚','main'):''
  const travel=ny().here!==e.district?full('select:'+e.district,'查看前往'+area(e)+'的路線',p.date===day()?'main':''):''
  modal('festDetail',e.title[0],dayName(p.date)+'　·　'+area(e),'sunflower',
   invitationLink(state(),full,icon,'',e.key)+'<div class="festToday"><h3>'+games[e.key].title[0]+'</h3>'+e.site[0]+cardActions(e)+'</div>'+answeredLink(e)+wait+travel+full('festivals','活動日曆',''))
 }
 function picker(e,region){
  if(!e)return
  focus=e
  const p=social(ny(),e)
  if(!p||p.together)return detail(e)
  const areaId=townlife[region]?region:districtsByResident[p.who]||e.district
  const tabs=districts.map(d=>btn('festDistrict:'+d,places[d][0],areaId===d?'main':'')).join('')
  const row=townlife[areaId].cast.map(id=>{
   const off=absent(ny(),id,p.date)
   const text=p.who===id?'已約好':off?'當天不在城裡':'邀請'
   return btn('festAsk:'+id,icon(id)+'<span>'+localNames[id]+'<small>'+text+'</small></span>','festPerson',off||p.who===id)
  }).join('')
  const current=p.who?full('festCancel:'+e.key,'取消和'+localNames[p.who]+'的約定',''):''
  modal('festPeople','約誰一起去？',e.title[0]+'　·　'+dayName(p.date),'mail',
   '<div class="districtTabs">'+tabs+'</div><div class="festRoster">'+row+'</div>'+current+full('festDetail:'+e.key,'回到活動',''))
 }
 function ask(e,id){
  const p=e&&social(ny(),e)
  if(!p||p.together||!Object.hasOwn(replies,id)||absent(ny(),id,p.date))return
  focus=e
  pending={city:ny(),to:p.date,who:id}
  const friend=residentLife(p.slot,id)
  const partner=Object.values(friend.links).some(l=>['date','marry'].includes(l.kind))
  const group=friend.outing?'我和'+localNames[friend.outing.with]+'也約了碰面，大家一起吧。':partner?'我會跟另一半說一聲，大家一起去逛吧。':''
  const old=p.who&&p.who!==id?'這會取消和'+localNames[p.who]+'的約定。':''
  modal('festInvite',localNames[id],dayName(p.date)+'　·　'+e.title[0],id,
   '<p>'+replies[id].yes[0]+group+'</p><div class="responses"><small class="recall">'+old+'</small>'+
   full('festAccept','和'+localNames[id]+'約好','gold')+full('festPeople:'+e.key,'再想想','')+'</div>',false,group?'happy':'shy')
 }
 function result(e,id,points,when){
  const replay=points===null,speaker=id||e.host
  const text=(id&&replies[id][e.key]||games[e.key].after)[0]
  const score=replay?'同行回憶　·　'+dayName(when):'本次 '+points+' 分　·　最佳 '+ny().festivalBest[e.key]+' 分'
  modal('festFinish',localNames[speaker],e.title[0]+'　·　'+score,speaker,
   '<p>'+text+'</p><div class="responses">'+(id?'<small class="recall">✓ 共同回憶　·　'+localNames[id]+'</small>':'')+
   (!replay&&!playRule(e.key)?.advanceDays?full('festPlay:'+e.key,'再玩一次','gold'):'')+full(replay?'festBook':'festivals',replay?'節慶紀念冊':'回活動日曆','main')+'</div>',false,id&&playRule(e.key)?.privateDate?'shy':'happy')
 }
 function play(e){
  const city=ny(),p=social(city,e)
  if(!p||p.date!==day()||city.here!==e.district)return
  const rule=playRule(e.key)||{}
  if(rule.storyFirst&&!occasion(city).attended){list();return}
  pending=null
  if(rule.startMinute)state().time=Math.max(state().time,rule.startMinute)
  plaza()
  playFestival(api,{key:e.key,title:e.title[0],...p},score=>{
   if(score==null||ny()!==city||!finishGame(city,p.date,score,p.who)){list();return}
   if(rule.advanceDays){
    cityMorning(state(),rule.advanceDays)
   }else if(rule.endMinute)state().time=Math.max(state().time,rule.endMinute)
   if(rule.startMinute)engine.reset()
   refresh();sound.play('reward')
   if(!rule.advanceDays)engine.party()
   result(e,p.who,score,p.date)
  })
 }
 function chooseEvent(id){
  if(!Object.hasOwn(replies,id))return
  preferred=id
  const rows=events.map(e=>{
   const p=social(ny(),e)
   if(!p)return ''
   const busy=p.together||absent(ny(),id,p.date)
   return btn('festFor:'+e.key,e.title[0]+'　·　'+(busy?'已有安排':dayName(p.date)),'full',busy)
  })
  modal('festFor','和'+localNames[id]+'一起去','選一場想去的活動',id,rows.join('')+full('festivals','活動日曆',''))
 }
 function waitUntil(next){
  if(!next||next.date<=day())return
  pending={city:ny(),from:day(),to:next.date,key:next.e.key}
  const missed=Object.values(ny().festivalPlans||{}).filter(p=>p.day>=day()&&p.day<next.date&&!ny().festivalDates?.some(r=>r.day===p.day))
  const open=incoming(state())
  const warning=(open&&open.day<next.date?'會錯過'+localNames[open.who]+'尚未回覆的邀約。':'')+(missed.length?'會錯過和'+missed.map(p=>localNames[p.who]).join('、')+'的約定。':'')
  modal('festWait',next.e.title[0],dayName(next.date),'moon','<p>全市一起過 '+(next.date-day())+' 晚，到當天早上 08:00。農場與屋頂日期不變。期間可能錯過探親和今天的活動。'+warning+(ny().here===next.e.district?'活動就在這個街區。':'醒來後請搭車前往'+area(next.e)+'。')+'</p>'+
   full('festConfirm','等到活動當天','gold')+full('festivals','留在今天',''))
 }
 function list(){
  pending=null
  const now=occasion(ny()),next=nextEvent(ny()),items=album(ny())
  let featured=''
  if(now){
   const {e,local,attended,route}=now
   const action=attended?full('festItem:'+day(),'今天的紀念品　·　'+attended.prize.item[0],'gold'):
    !local?full('select:'+e.district,'看路線　·　前往'+area(e),'gold'):route?full('festJoin','故事　·　'+e.act[0],''):full('festParty','回街上慶祝','gold')
   featured='<div class="festToday">'+tag(e,'今天在'+area(e))+'<h3>'+e.title[0]+'</h3>'+e.site[0]+'　·　'+localNames[e.host]+cardActions(e)+action+'</div>'
  }
  const upcoming=next?full('festWait','<span>等到'+next.e.title[0]+'<small>'+dayName(next.date)+'　·　過 '+(next.date-day())+' 晚</small></span>','main journeyBtn'):''
  const rows=events.map(e=>{
   const total=items.filter(r=>r.e===e).length
   const who=localNames[social(ny(),e)?.who]||''
   return btn('festDetail:'+e.key,tag(e,date(e.day).replaceAll(' ',''))+'<span><b>'+e.title[0]+'</b><small>'+(who?'已約 '+who+'　·　':'')+area(e)+' · '+e.site[0]+'</small></span><span>'+(total?'✓ '+total:'›')+'</span>','festEntry')
  }).join('')
  modal('festivals','紐約活動日曆',dayName(day()),'sunflower',invitationLink(state(),full,icon)+featured+upcoming+
   full('festBook','節慶紀念冊　·　'+items.length+' / '+events.length*6,'')+
   '<h3>選活動　·　邀約、前往或等到當天</h3>'+rows+full('map','紐約地圖',''))
 }
 function book(){
  const items=album(ny()).reverse()
  const shared=(ny().festivalDates||[]).slice().reverse().map(r=>full('festTogether:'+r.day,icon(r.who)+'<span>和'+localNames[r.who]+'一起<small>'+dayName(r.day)+'　·　'+eventOn(r.day).title[0]+'</small></span>'+icon('next'),'festRecord')).join('')
  const body=items.map(({e,day,prize})=>full('festItem:'+day,icon(e.host)+'<span>'+prize.item[0]+'<small>'+dayName(day)+'　·　'+e.title[0]+'</small></span>'+icon('next'),'festRecord')).join('')
  modal('festBook','節慶紀念冊',items.length+' 件紀念品','book',
   full('festivals','回活動日曆','main')+shared+(body||'<p>活動當天到主辦街區，找街坊一起參加。每次帶回來的紀念品都會留在這裡。</p>'))
 }
 function memory(item){
  const {e,day:when,prize}=item
  const live=day()===when
  modal('festMemory',localNames[e.host],e.title[0]+'　·　'+dayName(when),e.host,
   '<p>'+prize.outcome[0]+'</p><div class="responses"><small class="recall">收藏　·　'+prize.item[0]+'</small>'+
   (live&&ny().here===e.district?full('festParty','一起到街上慶祝','gold'):'')+full('festBook','翻開紀念冊','')+full('festivals','活動日曆','')+'</div>',false,prize.mood)
 }
 function plaza(){
  close()
  engine.reset()
  refresh()
 }
 return function command(op,a){
  if(!op.startsWith('fest'))return false
  const now=occasion(ny())
  const e=Object.hasOwn(byKey,a)?byKey[a]:null
  if(op==='festRead')readOffer(a)
  else if(op==='festReply')reply(a)
  else if(op==='festAnswered'&&e&&on('festDetail'))showAnswer(e)
  else if(op==='festDismiss'&&on('festAnswered'))close()
  else if(op==='festivals')list()
  else if(op==='festWait'&&on('festivals'))waitUntil(nextEvent(ny()))
  else if(op==='festDetail')detail(e)
  else if(op==='festUntil'&&on('festDetail')&&focus===e&&e)waitUntil({e,date:occurrence(ny(),e)})
  else if(op==='festConfirm'&&on('festWait')&&pending?.city===ny()&&day()===pending.from&&pending.to===occurrence(ny(),byKey[pending.key])){
   cityMorning(state(),pending.to-day())
   plaza();list()
  }else if(op==='festPeople'&&e)picker(e)
  else if(op==='festDistrict'&&on('festPeople')&&districts.includes(a))picker(focus,a)
  else if(op==='festAsk'&&on('festPeople'))ask(focus,a)
  else if(op==='festAccept'&&on('festInvite')&&pending?.city===ny()&&invite(ny(),focus,pending.to,pending.who)){
   pending=null;refresh();detail(focus)
  }else if(op==='festCancel'&&e&&on('festPeople')&&e===focus&&invite(ny(),e,occurrence(ny(),e),'')){
   refresh();detail(e)
  }else if(op==='festWith')chooseEvent(a)
  else if(op==='festFor'&&on('festFor')&&e)ask(e,preferred)
  else if(op==='festPlay'&&e===now?.e&&now.local&&(on('festivals')||on('festDetail')||on('festFinish')))play(e)
  else if(op==='festTogether'){
   const r=ny().festivalDates?.find(d=>String(d.day)===a)
   if(r)result(eventOn(r.day),r.who,null,r.day)
  }else if(op==='festMeet'&&now?.local&&social(ny(),now.e).pairs.flat().includes(a)){
   close();state().time=1150;engine.reset();refresh();engine.jump(a)
   if(engine.targets.some(t=>t.id===a))engine.go(a)
  }else if(op==='festJoin'&&(on('festivals')||on('festDetail'))&&now?.local&&now.route){
   const {e,route}=now,script=e.years[route.variant]
   pending={city:ny(),from:day()}
   plaza()
   modal('festScene',localNames[e.host],e.title[0]+'　·　'+e.site[0],e.host,
    '<p>'+script.prompt[0]+'</p><div class="responses">'+route.choices.map(k=>full('festChoose:'+k,script.options[k].label[0],'gold')).join('')+
    full('festivals','先看看','')+'</div>',false,script.mood)
  }else if(op==='festChoose'&&on('festScene')&&pending?.city===ny()&&!engine.room&&['0','1'].includes(a)&&participate(ny(),pending.from,Number(a))){
   pending=null
   refresh();sound.play('reward')
   memory(occasion(ny()).attended)
  }else if(op==='festParty'&&now?.local&&(now.attended||!now.route)){
   plaza();engine.party();sound.play('heart')
  }else if(op==='festBook')book()
  else if(op==='festItem'){
   const item=album(ny()).find(r=>String(r.day)===a)
   if(item)memory(item)
  }
  return true
 }
}

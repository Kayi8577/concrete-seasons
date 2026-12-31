import {festLink,invitationLink} from './festivalMenu.js'
import {serviceLink,commuterNote} from './trafficBoard.js'
import {newsLink,relationships,roomNotes} from './cityNews.js'
import {residentLife} from './townlife.js'
import {affection} from './letters.js'
import {mailLink} from './mailbox.js'
import {visits,guestAtHome,visitStatus} from './visits.js'
import {chapterStatus,personalStatus,words} from './chapters.js'
import {cast as people,avenues,activity,statusAt,timeLabel,contacts,routeFor,resident,guests} from './routines.js'
import {localNames,labels,stamp} from './atlas.js'
import {venues} from './neighborhoods.js'

export const timeOptions=[[480,'起床'],[520,'通勤'],[550,'尖峰'],[630,'上班'],[748,'午休'],[870,'下午'],[1050,'逛街'],[1090,'赴約'],[1130,'散步'],[1230,'回家']]
export function households(api,btn,full){
 const {state,engine,modal,refresh,icon,close,toast}=api
 const city=()=>state().ny
 const status=id=>statusAt(id,state().time,city())
 const roster=()=>contacts(city().here,city())
 const note=id=>resident(city(),id)?' ♥ '+bond(id):'　短住 ♥ '+affection(city(),people[id].host).total
 const bond=id=>city().friends?.[id]||state().bonds[id]||0
 const describe=leg=>leg.outing?'節慶碰面 · '+labels[leg.to]:leg.delay?'通勤延誤 '+leg.delay+' 分 · 前往'+labels[leg.to]:leg.meeting?'赴約 · '+labels[leg.to]:leg.activity==='walk'?'前往'+labels[leg.to]:activity[leg.activity]+' · '+labels[leg.to]
 const around=()=>engine.targets.filter(a=>a.activity)
 const roomsAt=id=>roster().filter(p=>{const leg=status(p);return !leg.outside&&leg.to===id})
 function guest(){
  return around().find(p=>visits[p.id]&&guestAtHome(state(),p.id,engine.room))?.id
 }
 function homecoming(id){
  const v=visitStatus(city(),id)
  if(!v)return ''
  return full('visitGuide:'+id,icon(v.here?'guest-'+id:'mail')+'<span>家書與重逢　·　'+localNames[id]+'<small>'+v.story.title[0]+'　·　'+v.label+'</small></span>'+icon('next'),'storyHint homecoming')
 }
 function occupants(){
  return roomNotes(city(),engine.room,full)+around().map(({id})=>full('spot:'+id,icon(id)+localNames[id]+'　·　'+activity[status(id).activity]+note(id),'meetHere')).join('')
 }
 function find(id){
  if(people[id]?.district!==city().here)return
  const s=status(id)
  if(!s)return
  close()
  if(!engine.targets.some(t=>t.id===id)){
   if(engine.room)engine.leave()
   if(!s.outside){
    engine.jump(s.to)
    stamp(city(),s.to)
    engine.enter(s.to)
   }else engine.jump(id)
   refresh()
  }
  if(engine.targets.some(t=>t.id===id))engine.go(id)
  else toast('街坊已經移動，請重新查看作息。','compass')
 }
 const visitTime=leg=>leg.activity==='walk'?Math.floor((leg.start+leg.end)/2):leg.start
 function outing(id,activity){
  if(!guests[id]||people[id].district!==city().here||!['walk','shop','eat'].includes(activity))return
  const leg=routeFor(id,city())?.find(r=>r.activity===activity)
  if(!leg)return
  close()
  state().time=visitTime(leg)
  if(engine.room)engine.leave()
  refresh()
  if(activity==='walk')engine.jump(id)
  find(id)
 }
 function stops(id,route){
  const links=[['walk','早晨出門'],['eat','一起午餐'],['shop','逛街']].map(([activity,label])=>{
   const leg=route.find(r=>r.activity===activity)
   return btn('outing:'+id+':'+activity,label+'<small>'+timeLabel(visitTime(leg))+'</small>')
  }).join('')
  return '<div class="guestStops">'+links+'</div>'
 }
 function profile(id){
  const p=people[id],leg=status(id),route=routeFor(id,city())
  if(!leg||p.district!==city().here)return
  const hours=route.map(r=>'<li class="'+(leg.start===r.start?'now':'')+'"><time>'+timeLabel(r.start)+'</time><span>'+describe(r)+'</span></li>').join('')
  const name=p.name[0],arc=personalStatus(city(),id)
  const social=residentLife(city(),id)
  const address=guests[id]?(resident(city(),id)?p.role[0]+'　·　'+labels[p.job]:'短住　·　'+visits[p.host].relation[0])+'　·　'+labels[p.home]:
   '住在'+labels[social.home]+'　·　'+(social.role?.[0]||'工作')+' · '+labels[social.job]
  modal('plan',name+note(id),timeLabel(state().time)+'　·　'+describe(leg),id,
   '<div class="address">'+address+'</div>'+commuterNote(state(),id,btn)+
   (arc?'<div class="address">個人故事《'+arc.title+'》　'+arc.label+'</div>':'')+
   full('find:'+id,'去找'+name+'　›　'+labels[leg.to])+
   invitationLink(state(),full,icon,id)+(guests[id]?'':full('festWith:'+id,'約'+name+'一起參加活動','gold'))+
   (social?.outing?full('festMeet:'+id,'19:10 和'+localNames[social.outing.with]+'一起逛活動',''):'')+(guests[id]?stops(id,route):'')+homecoming(p.host||id)+relationships(city(),id,full)+'<ol class="dayPlan">'+hours+'</ol>'+
   full('people','街坊名冊',''),false,words(state(),id)[0])
 }
 function list(){
  const q=chapterStatus(state())
  const ids=roster()
  const cards=ids.map(id=>{
   const arc=personalStatus(city(),id)
   return btn('profile:'+id,icon(id)+'<span>'+localNames[id]+note(id)+
    (arc?'<b class="storyCount">故事 '+arc.label+'</b>':'')+'<small>'+describe(status(id))+'</small></span>'+icon('next'),'contact')
  }).join('')
  modal('neighbors','街坊的一天',timeLabel(state().time)+'　·　'+ids.filter(id=>resident(city(),id)).length+' 位居民'+(ids.some(id=>!resident(city(),id))?'、1 位訪客':''),'mail',
   invitationLink(state(),full,icon)+newsLink(city(),full,icon)+serviceLink(state(),btn,icon)+festLink(city(),full,icon)+roomNotes(city(),engine.room,full)+
   full('chapter',icon('book')+'<span>'+q.story.title[0]+'<small>'+localNames[q.lead]+'、'+localNames[q.other]+'　·　'+(q.stage===3?'回憶':q.waiting?'明天見':q.ready?'現在可以去聽':'找人聽故事')+'</small></span>'+icon('next'),'storyHint')+
   homecoming(ids.find(id=>visits[id]))+mailLink(city(),full,icon)+
   '<div class="people">'+cards+'</div>'+full('hours','選擇時段','gold'))
 }
 function link(id){
  const v=venues[id],here=roomsAt(id)
  const owners=roster().filter(p=>(residentLife(city(),p)||people[p])[v.type==='home'?'home':'job']===id)
  const owner=owners.find(p=>here.includes(p))||owners[0]
  const title=v.type==='home'?owners.map(p=>localNames[p]).join('、')||'待租':v.info.item[0]
  return '<div class="venue">'+btn('spot:'+id,icon(v.type==='home'?'mail':v.type==='shop'?'basket':'tomato')+
   '<span>'+labels[id]+(city().done.includes(id)?' ✓':'')+'<small>'+title+'</small></span>','walkIn')+
   (owner?btn('profile:'+owner,icon(owner)+'<span>'+localNames[owner]+'<small>'+(here.includes(owner)?'在這裡':activity[status(owner).activity])+'</small></span>','meet'):'<span class="sub">'+(v.type==='home'?'空房':'店員輪值')+'</span>')+
   btn('direct:'+id,'直達','quick')+'</div>'
 }
 function streets(bus=false){
  const code=avenues[city().here].code
  const row=(label,keys)=>'<h3>'+label+'</h3>'+keys.map(key=>bus?full('direct:'+code+key,labels[code+key],''):link(code+key)).join('')
  const wing=(one,two,three)=>city().here==='island'?[two,three]:[one,two,three]
  return '<div class="addresses">'+row('住宅',wing('home','flat','loft'))+row('商店',wing('shop','store','mart'))+row('餐廳',wing('food','cafe','grill'))+'</div>'
 }
 return {guest,outing,find,list,profile,describe,occupants,streets,roomsAt,bond}
}

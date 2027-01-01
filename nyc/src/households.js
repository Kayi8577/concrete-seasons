import {festLink,invitationLink} from './festivalMenu.js'
import {serviceLink,commuterNote} from './trafficBoard.js'
import {newsLink,relationships,roomNotes} from './cityNews.js'
import {residentLife} from './townlife.js'
import {affection} from './letters.js'
import {mailLink} from './mailbox.js'
import {visits,guestAtHome,visitStatus} from './visits.js'
import {chapterStatus,personalStatus,words} from './chapters.js'
import {cast as people,avenues,activity,statusAt,contacts,resident,guests} from './routines.js'
import {localNames,labels} from './atlas.js'
import {venues} from './neighborhoods.js'

export const timeOptions=[[480,'起床'],[520,'通勤'],[550,'尖峰'],[630,'上班'],[748,'午休'],[870,'下午'],[1050,'逛街'],[1090,'赴約'],[1130,'散步'],[1230,'回家']]
export function households(api,btn,full){
 const {state,engine,modal,icon,close,toast}=api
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
  close()
  if(engine.targets.some(t=>t.id===id))engine.go(id)
  else toast('這位街坊不在眼前。留意街區的店門、住家和日常去向。','compass')
 }
 function profile(id){
  const p=people[id],leg=status(id)
  if(!leg||p.district!==city().here)return
  const met=city().intro?.met.includes(id),nearby=engine.targets.some(t=>t.id===id&&t.activity)
  const name=p.name[0],arc=met?personalStatus(city(),id):null
  const social=residentLife(city(),id)
  const role=p.role?.[0]||social?.role?.[0]||'街坊'
  modal('plan',met?name+note(id):'還沒認識的街坊',met?'街坊手帳　·　'+role:'在附近擦肩而過',met?id:'mail',
   '<div class="address">'+(met?'你們認識了。多在街上、店裡和活動中碰面，慢慢摸清彼此的日常。':'先親自打聲招呼，才知道對方是誰。')+'</div>'+ (met?commuterNote(state(),id,btn):'')+
   (arc?'<div class="address">個人故事《'+arc.title+'》　'+arc.label+'</div>':'')+
   (nearby?full('find:'+id,'就在附近，走過去打招呼','main'):'')+
   (met?invitationLink(state(),full,icon,id)+(guests[id]?'':full('festWith:'+id,'約'+name+'一起參加活動','gold'))+
   homecoming(p.host||id)+relationships(city(),id,full):'')+
   full('people','回到街坊手帳',''),false,met?words(state(),id)[0]:'calm')
 }
 function list(){
  const q=chapterStatus(state())
  const ids=roster().filter(id=>city().intro?.met.includes(id))
  const cards=ids.map(id=>{
   const arc=personalStatus(city(),id)
   return btn('profile:'+id,icon(id)+'<span>'+localNames[id]+note(id)+
    (arc?'<b class="storyCount">'+arc.title+'　·　'+arc.label+'</b>':'')+'<small>'+(engine.targets.some(t=>t.id===id&&t.activity)?'就在附近':'留意街區裡的日常')+'</small></span>'+icon('next'),'contact')
  }).join('')
  const strangers=roster().filter(id=>!city().intro?.met.includes(id)&&engine.targets.some(t=>t.id===id&&t.activity))
  modal('neighbors','街坊手帳','在街上遇見的人','mail',
   invitationLink(state(),full,icon)+newsLink(city(),full,icon)+serviceLink(state(),btn,icon)+festLink(city(),full,icon)+roomNotes(city(),engine.room,full)+
   full('chapter',icon('book')+'<span>'+q.story.title[0]+'<small>'+localNames[q.lead]+'、'+localNames[q.other]+'　·　'+(q.stage===3?'回憶':q.waiting?'明天見':q.ready?'現在可以去聽':'找人聽故事')+'</small></span>'+icon('next'),'storyHint')+
   homecoming(ids.find(id=>visits[id]))+mailLink(city(),full,icon)+
   '<div class="people">'+cards+strangers.map(id=>btn('spot:'+id,'附近有位還沒認識的街坊　›','contact')).join('')+'</div>'+
   '<p class="sub">留意誰在什麼時候出門、開店或回家；行程要靠你自己慢慢發現。</p>')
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
 return {guest,find,list,profile,describe,occupants,streets,roomsAt,bond}
}

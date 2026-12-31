import {calendar,districts,neighborhood,residentLife,kinds,pairOf,involved,homeObjects,remembers,promised,requestFor,acceptRequest,canHelp,favorSteps,favorReady,playFavor,resetFavor,witness} from './townlife.js'
import {favorBoard} from './favorBoard.js'
import {localNames,labels,places,stamp} from './atlas.js'
import {cityDay,dayName} from './letters.js'
import {cityMorning} from './cityClock.js'
import {doors} from './rooms.js'
import {candy} from './mementos.js'
import {lives} from './lives.js'
import {musicCue} from './musicScore.js'

const name=id=>localNames[id]
const title=e=>e.role?.[0]||e.item?.[0]||e.title[0]
const pair=e=>pairOf(e).map(name).join('、')
const link=(full,e,text)=>full('newsScene:'+e.token,text,'')
export function newsLink(ny,full,icon){
 const state=neighborhood(ny,ny.here)
 if(!state)return ''
 const latest=state.history.at(-1)
 const text=state.meeting?'18:10　'+state.meeting.pair.map(name).join('、')+'在'+labels[state.meeting.place]+'碰面':
  latest?pair(latest)+'　·　'+title(latest):'今天誰在忙？看看八個街區的近況'
 return full('news:'+ny.here,icon('mail')+'<span>街坊近況<small>'+text+'</small></span>'+icon('next'),'storyHint cityNews')
}
export function relationships(ny,id,full){
 const p=residentLife(ny,id)
 if(!p)return ''
 const pairs=Object.entries(p.links).map(([other,e])=>'<span>'+name(other)+' · '+kinds[e.kind]+'</span>')
 const meeting=p.meeting,shared=p.history.findLast(e=>remembers(ny,e))
 return '<div class="bonds">'+pairs.join('')+'</div>'+
  (p.off?'<p class="sub">今天請假　·　'+title(p.off)+'</p>':'')+
  (meeting?full('newsMeet:'+ny.here,'18:10　·　和'+name(meeting.pair.find(k=>k!==id))+'碰面',''):'')+
  (shared?link(full,shared,'共同回憶　·　'+shared.title[0]):'')+
  (p.history.length?full('newsPerson:'+id,'和'+name(id)+'有關的事　›',''):'')
}
export function roomNotes(ny,home,full){
 const items=homeObjects(ny,home).map(e=>link(full,e,'家裡的紀念物　·　'+e.item[0]))
 const piece=candy(ny,home)
 if(piece)items.push(full('newsCandy',piece==='sweets'?'工具抽屜裡的糖':'抽屜裡的糖紙耳環',''))
 return items.join('')
}

export function makeNews(api,full,btn){
 const {state,modal,engine,close,refresh,icon,toast}=api
 const ny=()=>state().ny
 const day=()=>cityDay(ny())
 let scope='',person='',page=0,pending=null,scene=null,offer=null,favor=null
 const on=id=>!document.getElementById('layer').hidden&&document.getElementById('card').dataset.dialog===id
 const series=()=>scope?calendar(ny()).byDistrict[scope]:calendar(ny()).all
 const next=()=>series().find(e=>e.date>day())?.date
 function list(){
  scene=null;pending=null
  const all=series().filter(e=>e.date<=day()&&(!person||involved(e,person))).reverse()
  const local=scope&&neighborhood(ny(),scope)
  const pages=Math.max(1,Math.ceil(all.length/6))
  page=Math.min(page,pages-1)
  const filters=['',...districts].map(d=>btn('news:'+(d||'all'),d?places[d][0]:'全市',scope===d&&!person?'main':'')).join('')
  const meeting=local?.meeting
  const now=meeting&&(!person||meeting.pair.includes(person))?'<div class="diaryDate"><b>今天 18:10　'+labels[meeting.place]+'</b><br>'+
   meeting.pair.map(name).join('、')+'約好在這裡見面。'+(meeting.event&&!remembers(ny(),meeting.event)?'到場和他們聊聊，就能留下共同回憶。':'')+(scope===ny().here?full('newsMeet:'+scope,'去看看他們','main'):full('select:'+scope,'前往'+places[scope][0],''))+'</div>':''
  const rows=all.slice(page*6,page*6+6).map(e=>{
   const [a,b]=pairOf(e)
   return full('newsScene:'+e.token,'<span class="twin">'+icon(a)+icon(b)+'</span><span><small>'+
    (e.date===day()?'今天':dayName(e.date))+' · '+(scope?kinds[e.kind]:places[e.district][0])+'</small><b>'+
    title(e)+'</b><small>'+pair(e)+(scope?'':' · '+kinds[e.kind])+(remembers(ny(),e)?' · ✓ 我也在場':'')+'</small></span>'+icon('next'),'pressRow')
  }).join('')
  const turn=pages>1?'<div class="newsPages">'+btn('newsPage:prev','上頁','',page===0)+'<span>'+(page+1)+' / '+pages+'</span>'+btn('newsPage:next','下頁','',page+1===pages)+'</div>':''
  const advance=next()
  const wait=person?full('profile:'+person,'回到'+name(person)+'的行程',''):
   '<div class="newsWait">'+(advance?full('newsWait:next','<span>等'+(scope?'本區':'全市')+'下次消息<br>過 '+(advance-day())+' 晚</span>','gold'):'')+
   full('newsWait:one','<span>全市過一晚<br>明早 08:00</span>','')+'</div>'
  modal('townNews',person?name(person)+'的近況':scope?places[scope][0]+'的街坊':'紐約街坊近況',dayName(day())+'　·　'+all.length+' 段往事',person||'book',
   '<div class="districtTabs">'+filters+'</div>'+now+wait+
   (rows||'<p class="diaryEmpty">街坊正在慢慢熟悉彼此。照常生活幾天，或到別區走走，回來再聽他們聊。</p>')+
   turn+full('people','街坊作息',''))
 }
 function show(){
  const {e,i}=scene
  if(!scene.attending&&!scene.recounting&&!remembers(ny(),e)){
   const happening=e.date===day()&&e.meet&&e.district===ny().here
   const missed=e.meet?'這段對話要親自到場才能聽見。':'當天找到當事人，才能聽他親口說這段往事。'
   modal('townScene','街坊傳來的消息',e.title[0]+'　·　'+dayName(e.date),'book',
    '<p>'+pair(e)+'的近況：'+title(e)+'。</p><p class="sub">'+missed+(happening?'今晚 18:10，他們約在'+labels[e.meet]+'。':'')+'</p><div class="responses">'+
    full('newsBack','街坊近況','main')+(happening?full('newsMeet:'+e.district,'去約定地點','gold'):'')+
    (!e.meet&&e.date===day()&&e.district===ny().here?full('profile:'+e.lines[0][0],'去找'+name(e.lines[0][0]),''):'')+'</div>')
   return
  }
  const [speaker,mood,line]=e.lines[i]
  const more=i+1<e.lines.length
  if(!more&&scene.attending){
   const reward=promised(ny(),e)
   if(witness(ny(),e,state().time,engine.room,engine.targets)){
    if(reward&&Number.isSafeInteger(ny().cash+5))ny().cash+=5
    refresh()
   }
  }
  const outcome=e.home?'搬到'+labels[e.home]:e.job?e.role[0]+'　·　'+labels[e.job]:e.item?.[0]||kinds[e.kind]
  const actions=more?full('newsNext','繼續　▸'):full('newsBack','街坊近況','main')+
   (scene.attending&&promised(ny(),e)&&e.favor&&!favorReady(ny(),e)?full('newsFavor:'+e.token,'幫他們完成委託','gold'):'')+
   (e.district===ny().here?full('profile:'+speaker,'看看'+name(speaker)+'現在的生活',''):full('select:'+e.district,'前往'+places[e.district][0],''))
  modal('townScene',name(speaker),(scene.recounting?'親口轉述　·　':'')+e.title[0]+'　·　'+dayName(e.date),speaker,
   '<p aria-live="polite">'+line+'</p><div class="responses">'+(more?'':'<small class="recall">'+pair(e)+'　·　'+outcome+(remembers(ny(),e)?'<br>✓ 這一天，你們在一起。':'')+'</small>')+actions+'</div>',false,mood,musicCue({kind:e.kind}))
 }
 function showFavor(){
  const e=favor?.e
  if(!e||favor.city!==ny()||favor.day!==day()||!canHelp(ny(),e,state().time,engine.room,engine.targets)){favor=null;close();return}
  const steps=favorSteps(ny(),e),ready=favorReady(ny(),e)
  modal('townFavor',name(e.lines[0][0]),e.title[0]+'　·　'+labels[e.meet],e.lines[0][0],
   favorBoard(e,steps,btn)+(ready?'<p class="sub">✓ 已幫兩人準備好。回到對話，就能完成委託。</p>':'')+
   full('newsFavorReset','重新開始')+full('newsFavorBack','回到對話','gold'),false,null,musicCue({kind:e.kind}))
 }
 function command(op,a){
  if(op==='newsRequest'){
   const e=calendar(ny()).all.find(item=>item.token===a&&item.date===day())
   const id=e?.lines[0][0],card=document.getElementById('card')
   if(!e||!on('neighbor')||card.querySelector('header .portrait')?.dataset.person!==id||
    !engine.targets.some(t=>t.activity&&t.id===id)||requestFor(ny(),id,state().time)!==e)return true
   offer={city:ny(),date:day(),id,token:a}
   modal('townOffer',name(id),e.title[0]+'　·　今晚 18:10',id,
    '<p>'+e.request[0]+'</p><p class="sub">到'+labels[e.meet]+'，聽兩人把事情談完，並動手幫忙。完成可得 $5。你沒去，兩人也會照常見面。</p>'+
    full('newsAccept','我會去看看','gold')+full('people','今天先不答應',''))
   return true
  }
  if(op==='newsAccept'){
   const p=offer;offer=null
   if(!on('townOffer')||p?.city!==ny()||p.date!==day()||!acceptRequest(ny(),p.id,state().time))return true
   refresh()
   const e=calendar(ny()).all.find(item=>item.token===p.token)
   modal('townAccepted',name(p.id),'今晚 18:10　·　'+labels[e.meet],p.id,
    '<p>你答應去幫'+name(e.lines[0][0])+'和'+name(e.lines[1][0])+'。到場後聽他們聊，再完成現場的小任務。每一步都會存檔。</p>'+
    full('newsMeet:'+e.district,'前往約定地點','gold')+full('people','繼續逛街',''))
   return true
  }
  if(op==='newsFavor'){
   const e=calendar(ny()).all.find(item=>item.token===a&&item.date===day())
   if(!on('townScene')||scene?.e!==e||!scene.attending||!canHelp(ny(),e,state().time,engine.room,engine.targets))return true
   favor={e,city:ny(),day:day()};showFavor();return true
  }
  if(op==='newsFavorStep'){
   const e=favor?.e
   if(!on('townFavor')||!e||!Number.isInteger(+a)||!canHelp(ny(),e,state().time,engine.room,engine.targets))return true
   if(!playFavor(ny(),e,state().time,engine.room,engine.targets,+a)){toast('再看一眼線索，或點「重新開始」。','compass');return true}
   refresh()
   if(favorReady(ny(),e)&&scene?.e===e&&scene.attending){favor=null;show()}
   else showFavor()
   return true
  }
  if(op==='newsFavorReset'){
   const e=favor?.e
   if(on('townFavor')&&e&&resetFavor(ny(),e,state().time,engine.room,engine.targets)){refresh();showFavor()}
   return true
  }
  if(op==='newsFavorBack'&&on('townFavor')&&scene?.attending){favor=null;show();return true}
  if(!op.startsWith('news'))return false
  if(op==='news'&&(a==='all'||districts.includes(a))){
   scope=a==='all'?'':a;page=0;person='';list()
  }else if(op==='newsPerson'&&neighborhood(ny(),ny().here)?.people[a]){
   scope=ny().here;person=a;page=0;list()
  }else if(op==='newsCandy'&&candy(ny(),engine.room)){
   scene=null
   const after=candy(ny(),engine.room)==='earrings',trip=lives.ricook.episodes[0]
   const [role,mood,text]=after?trip.home.at(-1):trip.aside[0]
   const who=role==='guest'?'guest-ricook':'ricook'
   modal('townScene',name(who),after?'糖紙耳環':'工具抽屜裡的糖',who,'<p>'+text+'</p><div class="responses">'+full('visitGuide:ricook','家書與重逢')+'</div>',false,mood)
  }else if(op==='newsScene'){
   const e=calendar(ny()).all.find(item=>item.token===a&&item.date<=day())
   if(!e)return true
   if(!on('townNews')){scope=e.district;page=0;person=''}
   const attending=on('neighbor')&&neighborhood(ny(),ny().here)?.meeting?.event===e&&!!e.meet&&engine.room===e.meet&&state().time>=1090&&state().time<1120&&
    engine.targets.some(t=>t.activity&&t.id===e.lines[0][0])&&engine.targets.some(t=>t.activity&&t.id===e.lines[1][0])
   const resident=document.getElementById('card').querySelector('header .portrait')?.dataset.person
   const recounting=on('neighbor')&&!e.meet&&e.date===day()&&e.district===ny().here&&
    e.lines.some(line=>line[0]===resident)&&engine.targets.some(t=>t.activity&&t.id===resident)
   scene={e,i:0,attending,recounting};show()
  }else if(op==='newsNext'&&on('townScene')&&scene&&scene.i+1<scene.e.lines.length){
   scene.i++;show()
  }else if(op==='newsBack'&&(on('townScene')||on('townWait')))list()
  else if(op==='newsPage'&&on('townNews')){
   page=Math.max(0,page+(a==='next'?1:-1));list()
  }else if(op==='newsMeet'&&a===ny().here){
   const m=neighborhood(ny(),a)?.meeting
   if(!m)return true
   close()
   if(engine.room)engine.leave()
   state().time=1090
   engine.jump(m.place);engine.enter(m.place)
   if(engine.room===(doors[m.place]||m.place))stamp(ny(),m.place)
   refresh()
  }else if(op==='newsWait'&&on('townNews')&&!person){
   const to=a==='one'?day()+1:next()
   if(!to||to<=day()||to>2147483647)return true
   pending={from:day(),to,city:ny()}
   modal('townWait','等到'+dayName(to),'街區日曆　·　'+dayName(day()),'moon',
    '<p>全市一起過 '+(to-day())+' 晚，屋頂與農場日期不變。其他街區的居民也會生活、出門或搬家，期間可能錯過探親。街坊的故事會保留在近況裡。</p>'+
    full('newsConfirm','過 '+(to-day())+' 晚　·　08:00','gold')+full('newsBack','留在今天',''))
  }else if(op==='newsConfirm'&&on('townWait')&&pending?.from===day()&&pending.city===ny()){
   const n=pending.to-pending.from
   pending=null
   cityMorning(state(),n);close();engine.reset();refresh()
   page=0;list()
  }
  return true
 }
 return command
}

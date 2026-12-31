import {activeDelay,incident,visibleMessages,threads,threadTimes,corridor} from './commute.js'
import {localNames,places} from './atlas.js'
import {timeLabel} from './routines.js'
import {dayName,cityDay} from './letters.js'

const area=id=>places[id][0]
const badge=c=>'<b class="lineDisc '+c.mode+'">'+({subway:'7',metro:'M',orange:'船',ferry:'船',tram:'纜'}[c.mode])+'</b>'
export function serviceLink(s,btn,icon){
 const c=incident(s.ny),delay=activeDelay(c,s.time)
 const text=delay?c.title[0]:c?'已恢復行駛':'通勤與街坊群聊'
 return btn('commute',(c?badge(c):icon('mail'))+'<span>'+text+'</span>'+(delay?'<b>+'+delay+' 分</b>':'')+icon('next'),'serviceLink'+(delay?' slowed':''))
}
export function serviceNote(plan,btn,icon){
 const c=plan.alert
 if(!c)return ''
 return btn('commute',badge(c)+'<span>'+c.title[0]+'　+'+plan.delay+' 分鐘<small>'+c.detail[0]+'</small></span>'+icon('next'),'serviceLink slowed')
}
export function commuterNote(s,id,btn){
 const c=incident(s.ny)
 if(c?.actor!==id)return ''
 const label=s.time>=c.arrival?'已到班':s.time>=c.depart?'還在路上':'預計到班'
 return btn('commute',badge(c)+'<span>'+c.title[0]+'<small>'+timeLabel(c.arrival)+' '+label+'　·　晚 '+c.delay+' 分鐘</small></span>','serviceLink slowed')
}
export function openBoard(api,btn,full,index=0){
 const {ny,time}=api.state(),day=cityDay(ny)
 const today=incident(ny),delay=activeDelay(today,time)
 const history=threads(ny),i=Math.max(0,Math.min(Number(index)||0,history.length-1))
 const messages=c=>visibleMessages(c,day,time).map(([id,mood,zh],j)=>
  '<div class="chatMsg">'+api.face(id,mood)+'<div><div><b>'+localNames[id]+'</b> <time>'+timeLabel(threadTimes(c)[j])+'</time></div>'+zh+'</div></div>'
 ).join('')
 let service='<div class="normalLine">行車正常　·　目前沒有延誤</div>'
 if(today){
  const c=today,here=ny.here,target=here===c.district?corridor[c.district]:c.district
  const eta=timeLabel(c.arrival)
  const message=time>=c.arrival?'今天 '+eta+' 才到班':time>=c.depart?'還在路上，預計 '+eta+' 到班':'預計 '+eta+' 到班'
  const status=delay?'多等 '+delay+' 分鐘　·　預計 '+timeLabel(c.end)+' 恢復':timeLabel(c.end)+' 已恢復行駛'
  service='<section class="lineStatus'+(delay?' slowed':'')+'"><div>'+badge(c)+'<div><strong>'+c.title[0]+'</strong><small>'+status+'</small></div></div>'+
   '<p>'+c.detail[0]+'</p>'+(delay&&c.extra<delay?'<small>可改道　·　'+c.alt[0]+'　+'+c.extra+' 分</small>':'')+
   '</section><div class="crewLine">'+area(c.district)+'　·　'+localNames[c.actor]+message+'</div>'+
   (c.personal?messages(c):'')+
   '<div class="row">'+btn('select:'+target,'前往'+area(target),'main')+
    (here===c.district?btn('profile:'+c.actor,'找'+localNames[c.actor],''):btn('map','路線圖',''))+'</div>'
 }
 const c=history[i]
 let texts=''
 if(c){
  const pending=c.day===day&&threadTimes(c).find(t=>time<t)
  const date=c.day===day?'今天':dayName(c.day)
  texts='<section class="chatThread"><small>'+area(c.district)+'　·　'+date+'</small><h3>'+c.title[0]+'</h3>'+
   messages(c)+(pending?'<small>下一則訊息　'+timeLabel(pending)+'</small>':'')+
   (history.length>1?'<div class="newsPages">'+btn('commute:'+(i+1),'較早','',i+1===history.length)+
   '<span>'+(history.length-i)+' / '+history.length+'</span>'+btn('commute:'+(i-1),'較新','',!i)+'</div>':'')+'</section>'
 }
 api.modal('commute','通勤與街坊群聊',dayName(day)+'　·　'+timeLabel(time),'metro',
  service+texts+full('map','打開紐約地圖','main')+(ny.here==='roof'?'':full('people','街坊作息','')))
}

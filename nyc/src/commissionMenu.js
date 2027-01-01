import {commissions,recordFor,canOffer,decideCommission,advanceCommission,finishCommission,objectiveStep} from './commissions.js'
import {labels,localNames} from './atlas.js'
import {cityDay} from './letters.js'
import {tick} from './story.js'
import {musicCue} from './musicScore.js'

// A request can approach the player only while both characters are present.
// Its saved outcome remains entirely in the passport.
export function makeCommissionMenu(api,btn,full,neighbors){
 const {engine,state,modal,close,refresh,toast,sound}=api
 const ny=()=>state().ny
 const present=id=>engine.targets.some(t=>t.activity&&t.id===id)
 const name=id=>localNames[id]||id
 const cueFor=(e,status='accepted')=>musicCue({kind:status==='missed'?'split':status==='done'?'friend':
  e.mode==='accompany'?'date':e.mode==='carry'?'friend':'career'})
 let lastAuto=''
 const active=()=>Object.values(commissions).find(e=>e.district===ny().here&&recordFor(ny(),e)?.status==='accepted')
 const destination=(e,r)=>e.mode==='carry'&&r.step===0||e.mode==='cover'&&r.step<3||e.mode==='accompany'&&r.step===1?e.place:
  ['introduce','accompany'].includes(e.mode)&&r.step===0?e.helper:e.issuer
 function status(e=active()){
  if(!e)return
  const r=recordFor(ny(),e)
  if(!r)return offer(e)
  const label=r.status==='done'?'委託完成':r.status==='missed'?'錯過約定':r.status==='declined'?'婉拒委託':'正在幫忙'
  const text=r.status==='done'?(cityDay(ny())>r.resolvedDay?e.followup[0]:e.complete[0]):r.status==='missed'?e.miss[0]:r.status==='declined'?e.decline[0]:
   e.objective[0]+'<br><small>請在第 '+r.deadline+' 天結束前完成。'+(r.step? ' 已完成 '+r.step+' / '+objectiveStep(e)+' 步。':'')+'</small>'
  const next=r.status==='accepted'?destination(e,r):null
  modal('commission',e.title[0],name(e.issuer)+'　/　'+label,e.issuer,
   '<p>'+text+'</p>'+(next?full('commissionGo:'+e.district,'前往'+(labels[next]||name(next)),'gold'):'')+
   full('people','查看街坊行程',''),false,undefined,cueFor(e,r.status))
 }
 function offer(e){
  if(!canOffer(ny(),e,state().time)||!present(e.issuer))return
  modal('commission',e.title[0],name(e.issuer)+'　/　親自來找你',e.issuer,
   '<p>'+e.ask[0]+'</p><p class="sub">'+e.objective[0]+'　·　答應後有三個遊戲日可完成。</p>'+
   full('commissionAccept:'+e.district,'我可以幫忙','gold')+
   btn('commissionDecline:'+e.district,'今天實在走不開')+
   btn('commissionLater','讓我想一下'),false,undefined,cueFor(e))
 }
 function scene(e){
  const r=recordFor(ny(),e)
  if(r?.status!=='accepted')return
  const atPlace=engine.room===e.place
  const work=e.mode==='cover'&&r.step<3&&atPlace
  const arrival=e.mode==='accompany'&&r.step===1&&atPlace
  const collect=e.mode==='carry'&&r.step===0&&atPlace
  if(!(work||arrival||collect))return status(e)
  const intro=work?'你替'+name(e.issuer)+'顧著櫃檯。下一件事是「'+e.work[r.step][0]+'」。':
   arrival?e.arrival[0]:e.arrival[0]
  const actions=work?'<div class="grid">'+e.work.map((item,i)=>btn('commissionWork:'+e.district+':'+i,item[0],i===r.step?'gold':'')).join('')+'</div>':
   full('commissionStep:'+e.district,arrival?'陪她走到這裡，記下路線':'收好要帶回去的東西','gold')
  modal('commission',e.title[0],labels[e.place]+'　/　'+(r.step+1)+' / '+objectiveStep(e),e.issuer,
   '<p>'+intro+'</p>'+actions+btn('commissionLater','稍後再做'),false,undefined,cueFor(e))
 }
 function buttons(id){
  const e=Object.values(commissions).find(item=>item.issuer===id||item.helper===id)
  if(!e||ny().here!==e.district)return ''
  const r=recordFor(ny(),e)
  if(id===e.issuer){
   if(!r&&canOffer(ny(),e,state().time))return full('commissionOffer:'+e.district,'有什麼需要我幫忙？　·　'+e.title[0],'gold')
   if(r?.status==='accepted')return full(r.step===objectiveStep(e)?'commissionFinish:'+e.district:'commissionStatus:'+e.district,
    r.step===objectiveStep(e)?'告訴'+name(id)+'結果':'我答應的事　·　'+e.title[0],'gold')
   if(r&&cityDay(ny())>r.resolvedDay)return btn('commissionStatus:'+e.district,'再聊聊　·　'+e.title[0])
  }
  if(id===e.helper&&r?.status==='accepted'&&r.step===0&&['introduce','accompany'].includes(e.mode))
   return full('commissionHelper:'+e.district,e.mode==='introduce'?'替'+name(e.issuer)+'問問你':'一起走一段，好嗎？','gold')
  return ''
 }
 function go(e){
  const r=recordFor(ny(),e)
  if(r?.status!=='accepted')return
  const dest=destination(e,r)
  close()
  if(dest===e.issuer||dest===e.helper)neighbors.find(dest)
  else if(engine.room!==dest){if(engine.room)engine.leave();engine.go(dest)}
  else scene(e)
 }
 function command(op,district,extra){
  if(!op.startsWith('commission'))return false
  const e=commissions[district]
  if(op==='commissionLater'){close();return true}
  if(op==='commissionStatus'){status(e);return true}
  if(!e||ny().here!==district)return true
  const r=recordFor(ny(),e)
  if(op==='commissionOffer'){offer(e);return true}
  if(op==='commissionGo'||op==='commissionFind'){go(e);return true}
  if(op==='commissionAccept'||op==='commissionDecline'){
   if(!present(e.issuer)||!decideCommission(ny(),e,state().time,op==='commissionAccept'?'accept':'decline'))return true
   sound.play(op==='commissionAccept'?'heart':'tap');refresh()
   if(op==='commissionAccept'){status(e);toast(e.accept[0],'mail',4000)}
   else{status(e);toast(e.decline[0],'mail',4000)}
   return true
  }
  if(op==='commissionHelper'){
   if(!present(e.helper)||!advanceCommission(ny(),e,'helper','',e.helper))return true
   refresh();sound.play('heart')
   modal('commission',e.title[0],name(e.helper)+'　/　已答應',e.helper,
    '<p>'+name(e.helper)+'　'+(e.mode==='accompany'?'會和你一起去'+labels[e.place]+'。':'願意幫忙。把消息帶回'+name(e.issuer)+'。')+'</p>'+
    full('commissionGo:'+district,'繼續幫忙','gold'),false,undefined,cueFor(e))
   return true
  }
  if(op==='commissionStep'||op==='commissionWork'){
   const kind=e.mode==='carry'?'collect':e.mode==='accompany'?'arrival':'work'
   if(op==='commissionWork'&&Number(extra)!==r?.step){toast('先處理眼前這件事。','mail');return true}
   if(!advanceCommission(ny(),e,kind,engine.room,'',Number(extra)))return true
   if(kind==='work')tick(state(),8)
   refresh();sound.play('reward')
   if(recordFor(ny(),e).step===objectiveStep(e))status(e)
   else scene(e)
   return true
  }
  if(op==='commissionFinish'){
   if(!present(e.issuer)||!finishCommission(ny(),e,e.issuer))return true
   refresh();sound.play('reward')
   status(e);toast('委託完成　+$'+e.reward,'mail',4300)
   return true
  }
  return true
 }
 function update(){
  if(api.busy()||engine.locked||engine.moving||engine.tracking||document.hidden||ny().here==='roof')return
  const e=commissions[ny().here]
  if(!e)return
  const r=recordFor(ny(),e),day=cityDay(ny())
  const possible=!r&&canOffer(ny(),e,state().time)&&present(e.issuer)?e.issuer:
   r?.status==='accepted'&&r.step===objectiveStep(e)&&present(e.issuer)?e.issuer:
   r?.status==='accepted'&&r.step===0&&['introduce','accompany'].includes(e.mode)&&present(e.helper)?e.helper:null
  const roomTask=r?.status==='accepted'&&engine.room===e.place&&(
   e.mode==='carry'&&r.step===0||e.mode==='cover'&&r.step<3||e.mode==='accompany'&&r.step===1)
  const key=day+'/'+e.id+'/'+(r?.status||'offer')+'/'+(r?.step??0)+'/'+(roomTask?'room':possible||'')
  if(key===lastAuto)return
  if(roomTask){lastAuto=key;scene(e);return}
  if(!possible)return
  const a=engine.avatar(),b=engine.project(possible)
  if(!a||!b||Math.hypot(a.x-b.x,a.y-b.y)>92)return
  lastAuto=key
  if(!r)offer(e)
  else if(possible===e.issuer)status(e)
  else modal('commission',e.title[0],name(e.helper)+'　/　想知道你在忙什麼',e.helper,
   '<p>聽說你在幫'+name(e.issuer)+'。可以跟我說說需要什麼嗎？</p>'+full('commissionHelper:'+e.district,'說明街坊的委託','gold'),false,undefined,cueFor(e))
 }
 return {active,buttons,command,update,status}
}

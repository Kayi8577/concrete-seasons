import {travelling} from './lives.js'
import {connection,arrangement} from './decisionMenu.js'
import {families,affection,cityDay,dayName,festivalAt,festivalOptions,returnPlan} from './letters.js'
import {canSend,contacts,gifts,media,noteLimit,send,sentItems} from './outreach.js'
import {visits} from './visits.js'

const labels={letter:'寫信',call:'打電話',gift:'寄禮物',invite:'邀請過節'}
const actions={letter:'已寄信',call:'已通話',gift:'已送禮',invite:'已約好'}
const drawings={
 letter:'M3 5h18v14H3z M3 6l9 7 9-7M3 19l6-8m6 0 6 8',
 call:'M6 3l4 5-2 3q1.5 3 5 5l3-2 5 4q-1 4-5 3C9 19 5 15 3 8Q2 4 6 3zM14 3q6 1 7 7M14 7q2 .4 3 3',
 gift:'M3 9h18v4H3zM5 13v8h14v-8M12 9v12M12 9Q2 8 6 4Q10 1 12 9Q14 1 18 4Q22 8 12 9Z',
 invite:'M4 5h16v16H4z M8 3v4m8-4v4M4 10h16M9 15l2 2 4-4'
}
const emblem=kind=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" aria-hidden="true"><path d="'+drawings[kind]+'"/></svg>'
const face=id=>'guest-'+id
const name=id=>visits[id].name[0]
const title=(id,kind,item)=>{
 const f=contacts[id]
 if(kind==='invite')return festivalAt(item.event).name[0]
 if(kind==='gift')return gifts[item.index].name[0]
 return f[kind+'s'][item.index].title[0]
}
const response=(id,kind,item)=>{
 const f=contacts[id]
 if(kind==='invite')return f.invite
 if(kind==='gift')return f.gifts[item.index]
 if(kind==='letter')return f.letters[item.index].response
 return f.calls[item.index].choices[item.choice].response
}

export function makeSendMenu(api,full,on,box){
 const {button,modal,state,refresh,sound}=api
 const ny=()=>state().ny
 const back=id=>full('mailFrom:'+id,'回到信箱','')
 let draft=null
 function panel(id,plan){
  draft=null
  const reminder=arrangement(ny(),id,full)
  const trip=travelling(ny(),id)
  if(plan.settled&&!trip)return reminder
  if(plan.event)return connection(ny(),id)+reminder
  const options=media.filter(k=>!trip||k!=='invite').map(kind=>{
   const ready=canSend(ny(),id,kind)
   return button('ny:reach:'+kind,emblem(kind)+'<span>'+(ready?labels[kind]:actions[kind])+'</span>','reachBtn',!ready)
  }).join('')
  if(trip)return '<div class="outgoing travel">'+options+'</div><p class="sub">每天能寫信、打電話和寄禮物各一次。</p>'+reminder
  return connection(ny(),id)+'<div class="outgoing">'+options+'</div>'+reminder+
   '<p class="sub">每天可寫一封信、打一通電話、送一份禮物。和家人的交情也能加分，最多 2 點。</p>'
 }
 function choose(id,kind){
  const f=contacts[id],day=cityDay(ny()),plan=returnPlan(ny(),id)
  draft={id,kind,item:{day}}
  let rows,hint
  if(kind==='invite'){
   hint='想跟'+name(id)+'一起過哪個節？選好日子，就能約對方回來住三天。'
   rows=festivalOptions(plan.from,day).map(e=>full('reachPick:'+e.start,
    '<span>'+e.name[0]+'<small>'+dayName(e.start)+(families[id].festivalDays.includes(e.day)?'　原定探親':'　特別邀約')+'</small></span>','mailRow'))
  }else if(kind==='gift'){
   hint='街區錢包 $'+ny().cash+'　·　價格已含郵資'
   rows=gifts.map((g,i)=>button('ny:reachPick:'+i,'<span>'+g.name[0]+
    (i===f.favorite?'<small>♥ '+name(id)+'最喜歡</small>':'')+'</span><b>$'+g.cost+'</b>','full mailRow',ny().cash<g.cost))
  }else{
   hint=kind==='letter'?'選一個開頭，再加上自己想說的話。':'今天想聊什麼？'
   rows=f[kind+'s'].map((m,i)=>full('reachPick:'+i,m.title[0],''))
  }
  modal('reachPick',labels[kind],'給'+name(id)+'　·　'+dayName(day),face(id),
   '<p class="sub">'+hint+'</p>'+rows.join('')+back(id))
 }
 function compose(){
  const {id,item}=draft,m=contacts[id].letters[item.index]
  modal('compose',m.title[0],'寫給'+name(id),face(id),
   '<article class="postcard"><p>'+m.text[0]+'</p>'+
   '<label for="ownNote">再寫幾句 <small id="letterCount"></small></label>'+
   '<textarea id="ownNote" rows="4" placeholder="有什麼想告訴對方？（可留白）"></textarea></article>'+
   full('reachPreview','預覽信件')+back(id))
  const area=document.getElementById('ownNote')
  area.value=item.note
  function count(){
   const chars=[...area.value]
   if(chars.length>noteLimit)area.value=chars.slice(0,noteLimit).join('')
   document.getElementById('letterCount').textContent=[...area.value].length+' / '+noteLimit
  }
  area.addEventListener('input',e=>{if(!e.isComposing)count()})
  area.addEventListener('compositionend',count)
  count()
 }
 function conversation(answered){
  const {id,item}=draft,m=contacts[id].calls[item.index]
  const [,mood,line]=answered?m.choices[item.choice].response:m.opening
  const actions=answered?full('reachCommit','說再見，掛電話','gold'):
   m.choices.map((c,i)=>full('reachReply:'+i,c.answer[0],i?'':'main')).join('')
  modal('outCall',name(id),'通話中　·　'+m.title[0],face(id),
   '<p aria-live="polite">'+line+'</p><div class="responses">'+actions+'</div>',false,mood)
 }
 function letterText(id,item){
  return '<article class="postcard"><p>'+contacts[id].letters[item.index].text[0]+'</p>'+
   (item.note?'<p class="ownNote"></p>':'')+'</article>'
 }
 function setNote(item){
  const note=document.querySelector('#card .ownNote')
  if(note)note.textContent=item.note
 }
 function preview(){
  const {id,kind,item}=draft
  const caption=title(id,kind,item)
  let words,confirm,edit=full('reachAgain','重新選擇','')
  if(kind==='letter'){
   words=letterText(id,item);confirm='寄出這封信';edit=full('reachEdit','繼續編輯','')
  }else if(kind==='gift'){
   const cost=gifts[item.index].cost
   words='<p>寄一份'+caption+'給'+name(id)+'。</p><p class="sub">街區錢包　$'+ny().cash+' → $'+(ny().cash-cost)+'</p>'
   confirm='確認付款並寄出　$'+cost
  }else{
   words='<p>'+name(id)+'，'+dayName(item.event)+'是'+caption+'。回來跟我們一起過節，好嗎？</p>'+
    '<p class="sub">確認後會保留這三天的行程，赴約前只能約一次。</p>'
   confirm='寄出邀請'
  }
  modal('reachPreview',caption,'給'+name(id)+'　·　'+dayName(item.day),face(id),words+full('reachCommit',confirm,'gold')+edit+back(id))
  setNote(item)
 }
 function receipt(id,kind,item,again,trip=false){
  const [,mood,line]=response(id,kind,item)
  let copy=''
  if(kind==='letter')copy=letterText(id,item)
  if(kind==='call'){
   const call=contacts[id].calls[item.index]
   copy='<p>'+call.opening[2]+'</p><p class="sub">你說「'+call.choices[item.choice].answer[0]+'」</p>'
  }
  if(kind==='invite')copy='<p>約好了　·　'+dayName(item.event)+'</p>'
  modal('sent',name(id),actions[kind]+'　·　'+dayName(item.day),face(id),
   '<h3>'+title(id,kind,item)+'</h3>'+copy+'<blockquote class="postReply">'+line+'</blockquote>'+
   '<p class="sub">'+(trip?'旅途聯絡　♥ '+ny().lives[id].sent.points:'好感度　♥ '+affection(ny(),id).total)+' / 10</p>'+
   (again?full('sentList','寄件紀錄',''):'')+full('mailFrom:'+id,'回到信箱'),false,mood)
  setNote(item)
 }
 function archive(id){
  const entries=sentItems(ny(),id).map(({kind,item,trip})=>full('sentRead:'+(trip?'trip-':'')+kind,emblem(kind)+'<span>'+
   title(id,kind,item)+'<small>'+(trip?'旅途　·　':'')+actions[kind]+'　·　'+dayName(item.day)+'</small></span>','mailRow'))
  modal('sentList','寄件紀錄','給'+name(id),face(id),
   '<p class="sub">探親和旅途中，各保留每種聯絡方式最近一次的內容和回應。</p>'+entries.join('')+back(id))
 }
 function command(id,op,a){
  if(!id)return false
  if(op==='sentList'&&(on('mailFrom')||on('sent'))){archive(id);return true}
  if(op==='sentRead'&&on('sentList')){
   const m=sentItems(ny(),id).find(m=>(m.trip?'trip-':'')+m.kind===a)
   if(m)receipt(id,m.kind,m.item,true,m.trip)
   return true
  }
  if(op==='reach'&&on('mailFrom')){
   if(canSend(ny(),id,a))choose(id,a)
   return true
  }
  if(!draft||draft.id!==id||!op.startsWith('reach'))return false
  const {kind,item}=draft
  if(item.day!==cityDay(ny())||!canSend(ny(),id,kind)){box(id);return true}
  if(op==='reachPick'&&on('reachPick')&&/^\d+$/.test(a)){
   const value=Number(a)
   if(kind==='invite'){
    const plan=returnPlan(ny(),id)
    if(!festivalOptions(plan.from,plan.day).some(e=>e.start===value))return true
    item.event=value;preview()
   }else{
    if(kind==='gift'?(!gifts[value]||ny().cash<gifts[value].cost):value>1)return true
    item.index=value
    if(kind==='letter'){item.note='';compose()}
    else if(kind==='call'){sound.play('ring');conversation(false)}
    else preview()
   }
  }else if(op==='reachAgain'&&on('reachPreview'))choose(id,kind)
  else if(kind==='letter'&&op==='reachPreview'&&on('compose')){
   item.note=document.getElementById('ownNote').value.trim()
   preview()
  }else if(kind==='letter'&&op==='reachEdit'&&on('reachPreview'))compose()
  else if(kind==='call'&&op==='reachReply'&&on('outCall')&&item.choice===undefined&&['0','1'].includes(a)){
   item.choice=Number(a);conversation(true)
  }else if(op==='reachCommit'&&(kind==='call'?on('outCall')&&item.choice!==undefined:on('reachPreview'))){
   if(send(ny(),id,kind,item)){
    draft=null
    refresh();sound.play('heart');receipt(id,kind,item,false,travelling(ny(),id))
   }else box(id)
  }
  return true
 }
 return {panel,command}
}

import {lifePanel,lifeReader,lifeLines} from './lifeMenu.js'
import {lifeStatus,lives} from './lives.js'
import {contacts} from './outreach.js'
import {connection,arrangement,planReader} from './decisionMenu.js'
import {progress,decisions} from './decisions.js'
import {cityDay,dayName,families,messages} from './letters.js'
import {makeMailbox,occasionName} from './mailbox.js'
import {visits,visitStatus,guestAtHome,recordVisit,recordPlan,recordReturn} from './visits.js'
import {cityMorning} from './cityClock.js'
import {people} from './routines.js'
import {labels,stamp} from './atlas.js'

export function visitMenu(api,neighbors,full,present,talk){
 const {state,engine,modal,close,refresh}=api
 const status=id=>visitStatus(state().ny,id)
 const together=id=>present(id)&&present('guest-'+id)&&guestAtHome(state(),id,engine.room)
 const card=()=>document.getElementById('card')
 const on=screen=>!document.getElementById('layer').hidden&&card().dataset.dialog===screen
 const mail=makeMailbox(api,full,on),memory=planReader(api,full,on)
 const life=lifeReader(api,full,on,guide,mail)
 let host=null,scene=null
 const canWait=phase=>['waiting','during','left','reunion','stayed','travel'].includes(phase)
 function itinerary(id,plan){
  if(!plan)return ''
  const {event,next,day,settled,decided,invited}=plan
  const unread=messages(state().ny,id).filter(m=>!m.read).length
  const birthday=dayName(families[id].birthdayDay).split('　')[1]
  let note=people[id].name[0]+'的生日在'+birthday+'。'
  if(event)note=occasionName(id,event)+'　·　還會住 '+(event.end-day)+' 天。'+(decided?'這次說好了，下次再見。':'回家見面時，能再談談往後的打算。')
  if(next&&!event)note+='下次探親是'+dayName(next.start)+'，為了'+occasionName(id,next)+'回來住三天。'
  return '<p class="sub">'+(settled?'搬家前的信和通話都收在這裡。':note)+'</p>'+
   arrangement(state().ny,id,full)+
   full('mailFrom:'+id,'通信與邀約'+(unread?'　·　'+unread+' 則未讀':''),'')+
   (event&&state().ny.plans?.[id]?full('visitLeave','等到送行後　·　過 '+(event.end-day)+' 晚','')+
    '<p class="sub">會結束這次探親，所有街區一起過夜。</p>':'')+
   (event||!next?'':full('visitWait',(next.invited?'赴約　·　'+occasionName(id,next):'等到下次探親')+'　·　過 '+(next.start-day)+' 晚','gold'))+
   (!event&&invited&&invited.start!==next?.start?full('visitInvite','直接等到'+occasionName(id,invited)+'　·　過 '+(invited.start-day)+' 晚','')+
    '<p class="sub">這會略過期間的其他探親。</p>':'')
 }

 function guide(id){
  host=id;scene=null
  const {story,phase,label,branch,here,plan}=status(id)
  const advice=story.choices[state().ny.lives?.[id]?.advice]||branch
  const p=people[id],home=labels[p.home],name=p.name[0]
  const open=action=>full('visitOpen:'+id,action,'gold')
  const action=phase==='travel'?'':here?(together(id)?open('和兩人聊聊'):full('visitEvening','20:30　·　'+home,'gold')):
   present(id)?open('聽'+name+'說'):full('find:'+id,'去找'+name)
  const overnight=canWait(phase)
  modal('visitGuide',story.title[0],'家書與重逢　·　'+name,id,
   '<h3>'+story.relation[0]+'　'+story.name[0]+'</h3><p>'+label+'　·　'+dayName(cityDay(state().ny))+'</p>'+
   lifePanel(state().ny,id,full)+
   (here?'<p class="sub">在'+home+'等'+name+'回家，就能見到兩人。</p>':'')+
   (here&&phase!=='stayed'?connection(state().ny,id)+'<p class="sub">'+
    (state().ny.outreach?.[id]?.chat?.day===cityDay(state().ny)?'今天已經一起聊過了。明天再來吧。':'聊近況或一起跟家人聊天，每天能增加 1 點好感。')+'</p>':'')+
   (phase==='left'?connection(state().ny,id):'')+
   action+(here?full('profile:guest-'+id,'查看'+story.name[0]+'的行程　›',''):'')+
   itinerary(id,plan)+(overnight?full('visitNight','街區過一晚　·　明早 08:00')+'<p class="sub">等待會讓所有街區一起過夜，屋頂日期不變。調整時鐘只會改變今天的時刻。</p>':'')+
   (advice?'<p class="sub">當時你說「'+advice.answer[0]+'」</p>':'')+
   (present(id)?full('visitBack','回到對話',''):'')+full('people','街坊作息',''))
 }
 function open(id){
  host=id
  const {story,branch,phase,here,plan}=status(id)
  if(phase==='travel'||!present(id)||here&&!together(id)){guide(id);return}
  if(phase==='reunion'){
   const family=families[id],event=plan.event
   scene={phase,i:0,event:event.start,day:plan.day,title:occasionName(id,event),deciding:!plan.decided,
    lines:plan.decided?family.away:event.invited?[contacts[id].welcome,...family.festival]:family[event.type]}
   paint();return
  }
  const news=lifeStatus(state().ny,id)
  if(lifeLines(news)){
   scene={lines:lifeLines(news),phase,i:0,title:news.item.title[0]}
   paint();return
  }
  const reason=state().ny.lives?.[id]?.reason
  const lines=plan?.settled?families[id].settled:phase==='new'?story.intro:phase==='waiting'?story.waiting:phase==='meeting'?story.meeting:
   phase==='during'?(branch?.during||lives[id].during):reason?[lives[id][reason],...branch.after]:branch.after
  scene={lines,phase,i:0}
  paint()
 }
 function reunionActions(){
  const story=decisions[host]
  if(scene.step==='intro')return story.routes.map((route,i)=>full('planChoice:'+i,route.answer[0],i?'':'main')).join('')
  if(scene.step==='reply')return full('planSave','記下這個約定','gold')+full('planRethink','再想一想','')
  if(scene.step==='wait')return full('visitGuide:'+host,'看看接下來能做什麼')+full('visitAnswer:1','這次先好好道別','')
  if(scene.choice!==undefined)return full('visitSave',scene.choice===0?'確認搬回來住':'約好下次再見','gold')
  const discuss=state().ny.plans?.[host]?full('visitAnswer:0','現在想搬回來嗎？'):full('planStart','聽聽心裡話　·　'+story.title[0])
  return discuss+full('visitAnswer:1','那就約好下次再見','')
 }
 function response(id){
  const q=progress(state().ny,id,scene.day)
  if(!q.plan)return
  scene={...scene,step:q.ready?'stay':'wait',choice:q.ready?0:undefined,
   title:q.story.title[0],i:0,lines:q.ready?[q.reply,...families[id].stay]:[q.reply]}
  paint()
 }
 function reunion(id,op,a,plan){
  if(!plan?.event||plan.decided||plan.event.start!==scene.event||scene.day!==plan.day)return
  const story=decisions[id],choice=['0','1'].includes(a)?Number(a):null
  if(scene.step==='intro'){
   if(op==='planChoice'&&choice!==null){
    scene={...scene,step:'reply',route:choice,i:0,lines:story.routes[choice].reply}
    paint()
   }
   return
  }
  if(scene.step==='reply'){
   if(op==='planRethink'){
    scene={...scene,step:'intro',i:story.intro.length-1,lines:story.intro}
    paint()
   }else if(op==='planSave'&&recordPlan(state(),id,engine.room,scene.event,scene.day,scene.route)){
    refresh();response(id)
   }
   return
  }
  if(scene.choice!==undefined){
   if(op==='visitSave'&&recordReturn(state(),id,engine.room,scene.event,scene.choice===0)){
    refresh();guide(id)
   }
   return
  }
  if(op==='planStart'&&!state().ny.plans?.[id]){
   scene={...scene,step:'intro',i:0,title:story.title[0],lines:story.intro}
   paint()
  }else if(op==='visitAnswer'&&choice===0&&!scene.step)response(id)
  else if(op==='visitAnswer'&&choice===1){
   scene={...scene,step:'away',choice:1,i:0,lines:families[id].away}
   paint()
  }
 }
 function paint(){
  const {lines,i,phase,choice,deciding}=scene,story=visits[host]
  const [role,mood,text]=lines[i],guest=role==='guest'
  const actions=i+1<lines.length?full('visitNext','繼續　▸'):
   deciding?reunionActions():
   phase==='meeting'&&choice===undefined?'<small class="recall">說說你的想法，'+story.name[0]+'會住幾晚再自己決定。</small>'+story.choices.map((b,k)=>full('visitAnswer:'+k,b.answer[0],k?'':'main')).join(''):
   phase==='meeting'||phase==='new'?full('visitSave',phase==='meeting'?'把建議記下，等對方決定':'記在手帳上','gold'):full('visitGuide:'+host,'家書與重逢')
  modal('visitLine',guest?story.name[0]:people[host].name[0],(scene.title||story.title[0])+'　·　'+(i+1)+' / '+lines.length,
   guest?'guest-'+host:host,'<p aria-live="polite">'+text+'</p><div class="responses">'+actions+'</div>',false,mood)
 }
 function command(op,a){
  if(life(op,a)||memory(op,a)||mail(op,a))return true
  if(!['planStart','planRethink','planChoice','planSave','visitLeave','visitLeaveConfirm','visitInvite','visitWait','visitGuide','visitOpen','visitBack','visitEvening','visitNext','visitNight','visitAnswer','visitSave'].includes(op))return false
  const id=op==='visitGuide'||op==='visitOpen'?a:host
  if(!Object.hasOwn(visits,id)||state().ny.here!==people[id].district)return true
  if(op==='visitGuide'){guide(id);return true}
  if(op==='visitOpen'){open(id);return true}
  const {phase,here,story,plan}=status(id)
  if(on('sendOff')){
   if(op==='visitLeaveConfirm'&&phase==='reunion'&&state().ny.plans?.[id]&&String(plan.event.end)===a){
    cityMorning(state(),plan.event.end-plan.day)
    close();engine.reset();refresh();guide(id)
   }
   return true
  }
  if(on('visitGuide')){
   if(op==='visitBack')talk(id)
   const wait=phase==='left'&&(op==='visitInvite'?plan.invited:op==='visitWait'?plan.next:null)
   if(op==='visitLeave'&&phase==='reunion'&&state().ny.plans?.[id]){
    const {end}=plan.event
    modal('sendOff','送'+story.name[0]+'離開','家書與重逢　·　'+dayName(end),'guest-'+id,
     '<p>所有街區會一起過 '+(end-plan.day)+' 晚。這次探親會結束，你們的約定會留在信箱裡。</p>'+
     full('visitLeaveConfirm:'+end,'確認送行　·　08:00','gold')+full('visitGuide:'+id,'再相處一會兒',''))
   }
   if((op==='visitNight'&&canWait(phase))||wait){
    cityMorning(state(),wait?wait.start-plan.day:1)
    close();engine.reset();refresh();guide(id)
   }
   if(op==='visitEvening'&&here){
    close()
    state().time=1230
    const home=people[id].home
    if(engine.room!==home){
     if(engine.room)engine.leave()
     engine.jump(home);stamp(state().ny,home);engine.enter(home)
    }
    refresh();open(id)
   }
   return true
  }
  if(!on('visitLine')||!scene||phase!==scene.phase||!present(id)||here&&!together(id))return true
  if(scene.i<scene.lines.length-1){
   if(op==='visitNext'){scene.i++;paint()}
  }else if(scene.deciding){
   reunion(id,op,a,plan)
  }else if(phase==='meeting'&&scene.choice===undefined){
   if(op==='visitAnswer'&&['0','1'].includes(a)){
    scene={phase,choice:Number(a),i:0,lines:lives[id].replies[a],title:lives[id].title[0]}
    paint()
   }
  }else if(op==='visitSave'&&(phase==='new'||phase==='meeting')&&recordVisit(state(),id,engine.room,scene.choice)){
   refresh();guide(id)
  }
  return true
 }
 return {command}
}

import {furniture,expansion,buyHome,expandHome,petAction} from './home.js'
import {cityMorning} from './cityClock.js'
import {cityDay} from './letters.js'
import {careForPet} from './identity.js'

const escapeHtml=value=>String(value).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]))

export function makeHomeMenu(api,full,btn){
 const {engine,state,modal,refresh,close,sound,toast}=api
 const ny=()=>state().ny
 const here=()=>ny().here==='island'&&engine.room==='myhome'
 function pet(){
  const p=ny().intro.pet,h=ny().home
  if(p.kind==='none')return
  const day=cityDay(ny())
  const mood=p.kind==='cat'?['牠抬起頭，眨了眨眼。','牠在窗邊慢慢伸了個懶腰。','牠用尾巴輕輕碰你的手。']:
   ['牠聽見你的腳步，開心地看過來。','牠把最喜歡的玩具推到你腳邊。','牠坐得端端正正，等你再說一句。']
  modal('homePet',escapeHtml(p.name),'你和牠的一天','cat',
   '<p>'+mood[(day+p.bond)%mood.length]+'</p><div class="responses">'+
   btn('homePet:talk','跟牠說說話','',h.petTalkDay===day)+
   btn('homePet:pet','摸摸牠','main',h.petPetDay===day)+
   btn('homePet:play','陪牠玩一會兒','',p.lastCareDay===day)+
   btn('homePet:outside',h.petOut?'讓牠回家休息':'邀牠一起出門','')+
   (here()?full('homeOpen','回家看看',''):'')+'</div>')
 }
 function open(){
  if(!here())return
  const h=ny().home,next=expansion[h.level]
  const items=Object.entries(furniture).map(([id,item])=>
   btn('homeBuy:'+id,(h.items.includes(id)?'✓　':'')+item.name+'　'+(h.items.includes(id)?'已放在家裡':'$'+item.price)+
    '<small>'+item.description+'</small>','homeItem',h.items.includes(id)||ny().cash<item.price)).join('')
  modal('home','我的河景小屋',h.level===0?'第一間小屋':h.level===1?'多了工作角':'窗邊起居室','mail',
   '<p>這裡是你在羅斯福島的家。慢慢添家具、整理空間，出門前可以和寵物待一會兒。</p>'+
   (ny().intro.pet.kind!=='none'?full('homePet','和'+escapeHtml(ny().intro.pet.name)+'待一會兒','gold'):'')+
   '<div class="responses">'+items+'</div>'+ (next?btn('homeExpand','裝修　·　'+next.name+'　$'+next.price,'gold',ny().cash<next.price):'<p class="sub">窗邊的起居室已經整理好了。</p>')+
   full('homeSleep','在家睡到明天早晨','')+full('leave','走出家門',''))
 }
 function visit(id){
  if(!here())return false
  if(id==='homeBed'){
   modal('homeBed','床邊','你的河景小屋','moon','<p>從窗外可以看見東河的燈。明天還有很多街角可以慢慢走。</p>'+full('homeSleep','睡到明天早晨')+full('homeOpen','先不睡',''))
  }else if(id==='homeDecor'||id==='homeWindow')open()
  else if(['companioncat','dog','homePet'].includes(id)){pet()}
  else return false
  return true
 }
 function command(op,a){
  if(op==='homeOpen'){open();return true}
  if(op==='homePet'&&['talk','pet','play','outside'].includes(a)){
   const p=ny().intro.pet
   if(p.kind==='none'||!here()&&!ny().home.petOut)return true
   if(a==='play'?careForPet(ny(),cityDay(ny())):petAction(ny(),a,cityDay(ny()))){
    engine.setCompanion(ny().home.petOut?p.kind:'none')
    refresh();sound.play(a==='outside'?'open':'cat')
    if(a==='outside'){
     toast(ny().home.petOut?p.name+'跟你出門了':p.name+'回家休息了','cat')
     if(!here()&&!ny().home.petOut){close();return true}
    }
   }
   pet();return true
  }
  if(op==='homePet'){pet();return true}
  if(op==='homeBuy'&&here()){
   if(buyHome(ny(),a)){refresh();sound.play('reward');toast(furniture[a].name+'放進了家裡','gift')}
   open();return true
  }
  if(op==='homeExpand'&&here()){
   if(expandHome(ny())){refresh();sound.play('reward');toast('小屋多了一點空間','gift')}
   open();return true
  }
  if(op==='homeSleep'&&here()){
   cityMorning(state());close();refresh();sound.play('sleep');toast('早安，窗外的城市醒了','sun');return true
  }
  return false
 }
 return {visit,command,pet}
}

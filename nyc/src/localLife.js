import {households} from './households.js'
import {people,statusAt,avenues} from './routines.js'
import {keepsake} from './keepsakes.js'
import {catalog,purchases,blocks,streetStops,venues,businesses,residents,ingredients,order,mark,befriend,completeWork} from './neighborhoods.js'
import {stamp,places} from './atlas.js'
import {tick,crops} from './story.js'

const viewTime={manhattan:1170,park:510,times:1200,brooklyn:1035,queens:1140,bronx:990,staten:540}

const badges={home:'mail',shop:'basket',food:'tomato',work:'hand',view:'camera'}
export const streetIcon=id=>badges[(streetStops[id]||businesses[id])?.type]
export function localLife(api,btn,full){
 const {engine,state,icon,modal,close,refresh,sound,toast,row,button}=api
 const city=()=>state().ny
 const neighbors=households(api,btn,full)
 const {bond}=neighbors
 const checked=id=>city().done.includes(id)?' ✓':''
 let sequence=[]
 function directory(){
  const ny=city(),b=blocks[ny.here],room=venues[engine.room]
  const spot=(id,name,style='site')=>btn('spot:'+id,name+checked(id),style)
  if(room){
   const {info,id,person}=room
   modal('list',info.name[0],info.name[1]+'　/　$'+ny.cash,streetIcon(id),
    neighbors.occupants()+
    '<div class="grid">'+spot(id+'a',info.a[0])+spot(id+'b',info.b[0])+'</div>'+
    full('people','街坊的一天','')+full('leave','回到街上','gold'))
   return
  }
  return full('people',icon('mail')+' 街坊的一天　·　查看作息與位置')+
   '<p class="sub">點地名步行，點頭像找人，或選直達進屋。</p>'+neighbors.streets()+
   '<div class="grid">'+spot(b.code+'work',icon('hand')+b.game.name[0],'site gold')+
   spot(b.code+'view',icon('camera')+b.view.name[0])+'</div>'
 }
 function collection(){
  const obtained=catalog.filter(item=>checked(item.key)).length
  const cards=catalog.map(({district,id,key,name,where})=>{
   const owned=checked(key)
   return btn(district===city().here?'spot:'+(id.endsWith('shop')?id:key):'select:'+district,
    keepsake(id)+'<b>'+name+(owned?' ✓':'')+'</b><small>'+where+'</small>','souvenir'+(owned?' owned':''))
  })
  modal('keepsakes','街區收藏',obtained+' / '+catalog.length+'　·　NEW YORK','passport',
   '<p class="sub">每區各有一份街頭活動獎品和一件店內商品。點圖案前往取得地點。</p>'+
   '<div class="gallery">'+cards.join('')+btn('passport','回到護照','main')+'</div>')
 }
 function shopJournal(){
  const ny=city()
  const pages=Object.entries(avenues).map(([district,{code}])=>{
   const shops=['store','mart'].map(suffix=>{
    const id=code+suffix,{info,person}=venues[id]
    const action=district===ny.here?'direct:'+id:'select:'+district
    return btn(action,icon(person)+'<span>'+info.item[0]+checked(id+'b')+'<small>'+info.name[0]+'</small></span>'+icon('next'),'contact')
   })
   return '<h3>'+places[district][0]+'</h3><div class="people">'+shops.join('')+'</div>'
  })
  modal('purchases','購物手帳','已收集　'+purchases(ny).length+' / 16','basket',
   '<p class="sub">每區新增兩間小店。點商品前往本區店家，或查看跨區路線。</p>'+pages.join('')+full('passport','回到護照'))
 }
 function leave(){
  close();engine.leave();refresh(false)
 }
 function visit(id){
  const ny=city(),b=blocks[ny.here],v=venues[id],prop=businesses[id],resident=residents[id]
  if(!b&&!v&&!prop&&!resident&&!venues[engine.room])return false
  if(id==='exit'&&engine.room){leave();return true}
  if(v?.district===ny.here&&!engine.room){
   close();engine.enter(id)
   if(engine.room===id){
    if(stamp(ny,id))tick(state(),15)
    refresh();sound.play('open')
   }
  }else if(resident?.district===ny.here){
   const who=people[id]
   if(!engine.targets.some(t=>t.id===id)){neighbors.profile(id);return true}
   modal('neighbor',who.name[0],neighbors.describe(statusAt(id,state().time))+'　/　♥ '+bond(id),id,
    '<p>「'+(bond(id)?who.reply:who.talk)[0]+'」</p>'+full('befriend:'+id,'聊一會兒　♥ +1')+
    full('profile:'+id,'查看今天的作息',''))
  }else if(prop&&engine.room===prop.id){
   const {info,type,id:door,key,person}=prop
   if(key==='a'||type==='home'){
    if(mark(ny,id)){tick(state(),5);refresh()}
    const display=key==='b'&&!prop.extra
    const items=catalog.filter(item=>item.district===ny.here)
    const story=display?items.map(({key,id,name,where})=>'<div class="entry">'+keepsake(id)+'<div>'+name+'<small>'+(checked(key)?'已收藏':'取得地點 · '+where)+'</small></div></div>').join(''):'<p>'+(key==='b'?info.detail:info.story)[0]+'</p>'
    modal('inspect',info[key][0],info.name[0],streetIcon(id),story+neighbors.occupants()+
     (key==='a'?full('spot:'+door+'b','去'+info.b[0],''):full('keepsakes','查看全部收藏','gold')))
    if(!display)api.playSample(ny.here)
   }else{
    const owned=type==='shop'&&checked(id),can=ny.cash>=info.price
    const reward=type==='shop'?(prop.extra?'收進護照的購物紀錄':'收進護照和住家展示區'):'附贈'+crops[ingredients[ny.here]]+'一份，帶回屋頂'
    const onDuty=engine.targets.some(a=>a.id===person)
    modal('counter',info.item[0],info.name[0]+'　/　$'+ny.cash,onDuty?person:streetIcon(door),
     (type==='shop'&&!prop.extra?'<div class="shopItem">'+keepsake(door)+'</div>':'')+'<p>'+(onDuty?people[person].name[0]+'　♥ '+bond(person):'自助結帳　·　'+people[person].name[0]+'目前外出')+'</p><p class="sub">'+(owned?'已經收藏了。':reward+'　·　情誼 +1')+'</p>'+
     (owned?full(prop.extra?'purchases':'passport',prop.extra?'查看購物手帳':'查看護照'):can?full('order:'+door,(type==='shop'?'買下':'用餐')+'　$'+info.price):full('press','零錢不足，去報社值班'))+
     full('spot:'+door+'a','去看看'+info.a[0],''))
   }
  }else if(b&&id===b.code+'work'){
   sequence=[];challenge(id)
  }else if(b&&id===b.code+'view'){
   const first=stamp(ny,id)
   state().time=viewTime[ny.here];refresh()
   modal('vista',b.view.name[0],b.area[1]+(first?'　＋$3':''),'camera','<p>'+b.view.story[0]+'</p>'+row(btn('time:510','晨光'),btn('time:1035','日落','gold'),btn('time:1180','夜色')))
   api.playSample(ny.here)
  }else return false
  return true
 }
 function challenge(id,retry=false){
  const b=blocks[city().here],g=b.game
  modal('workshop',g.name[0],b.work.name[0]+'　/　'+(checked(id)?'自由練習':'完成可得 $12 和'+b.home.item[0]),'hand',
   '<p>'+b.work.story[0]+'</p><p class="sub">'+(retry?'順序不對，再試一次。':'')+g.hint[0]+'</p>'+
   '<div class="pattern">'+g.keys.map((_,i)=>'<span>'+(g.keys[sequence[i]]?.[0]||'·')+'</span>').join('')+'</div>'+
   '<div class="grid">'+g.keys.map(([name],i)=>btn('step:'+id+':'+i,name,'main')).join('')+'</div>')
 }
 function command(op,a,k){
  const s=state(),ny=s.ny,b=blocks[ny.here]
  if(op==='keepsakes'){collection();return true}
  if(op==='purchases'){shopJournal();return true}
  if(!b&&!venues[engine.room]&&!venues[a]&&!people[a]&&op!=='people')return false
  if(op==='people')neighbors.list()
  else if(op==='profile'&&people[a]?.district===ny.here)neighbors.profile(a)
  else if(op==='find'&&people[a])neighbors.find(a)
  else if(op==='list'&&venues[engine.room])directory()
  else if(op==='leave'&&engine.room)leave()
  else if(op==='spot'&&people[a]&&!engine.targets.some(t=>t.id===a))neighbors.find(a)
  else if(op==='spot'&&engine.room&&!engine.targets.some(t=>t.id===a)){
   leave();engine.go(a)
  }else if(op==='direct'&&venues[a]?.district===ny.here){
   if(engine.room)leave()
   if(engine.jump(a))visit(a)
  }else if(op==='befriend'&&residents[a]?.district===ny.here&&engine.targets.some(t=>t.id===a)){
   const first=stamp(ny,a)
   befriend(ny,a)
   tick(s,15);close();refresh();sound.play('heart')
   toast(people[a].name[0]+'　♥ +1'+(first?'　＋$3':''))
  }else if(op==='order'&&engine.room===a){
   if(!order(s,a))return true
   const {info,type}=venues[a]
   tick(s,type==='food'?20:10);close();refresh();sound.play('reward')
   toast(info.item[0]+'　·　'+(type==='food'?crops[ingredients[ny.here]]+' +1':'已收藏'),streetIcon(a))
  }else if(op==='step'&&b&&a===b.code+'work'){
   const g=b.game
   if(+k!==g.order[sequence.length]){sequence=[];challenge(a,true);return true}
   sound.note(+k);sequence.push(+k)
   if(sequence.length<g.order.length){challenge(a);return true}
   const first=completeWork(ny,a,sequence)
   sequence=[];tick(s,20);refresh();engine.partyFor(2.5);sound.play('reward')
   modal('completed',g.name[0],first?'＋$12　·　收藏 '+b.home.item[0]:'練習完成','passport',
    '<div class="shopItem">'+keepsake(b.code+'home')+'</div><p>'+g.win[0]+'</p>'+full('direct:'+b.code+'home','去'+b.home.name[0]+'看收藏')+button('close','留在這裡','full'))
  }else return false
  return true
 }
 return {visit,command,directory,neighbors}
}

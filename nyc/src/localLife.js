import {keepsake} from './keepsakes.js'
import {catalog,blocks,streetStops,venues,businesses,residents,ingredients,order,mark,befriend,completeWork} from './neighborhoods.js'
import {stamp} from './atlas.js'
import {tick,crops} from './story.js'

const viewTime={manhattan:1170,park:510,times:1200,brooklyn:1035,queens:1140,bronx:990,staten:540}
const category={home:'住家',shop:'商店',food:'餐廳'}
const badges={home:'mail',shop:'basket',food:'tomato',work:'hand',view:'camera'}
export const streetIcon=id=>badges[(streetStops[id]||businesses[id])?.type]
export function localLife(api,btn,full){
 const {engine,state,icon,modal,close,refresh,sound,toast,row,button}=api
 const city=()=>state().ny
 const bond=id=>city().friends?.[id]||0
 const checked=id=>city().done.includes(id)?' ✓':''
 let sequence=[]
 function directory(){
  const ny=city(),b=blocks[ny.here],room=venues[engine.room]
  const spot=(id,name,style='site')=>btn('spot:'+id,name+checked(id),style)
  if(room){
   const {info,id,person}=room
   modal('list',info.name[0],info.name[1]+'　/　$'+ny.cash,person,
    full('spot:'+person,'找'+info.person[0]+'聊天　♥ '+bond(person))+
    '<div class="grid">'+spot(id+'a',info.a[0])+spot(id+'b',info.b[0])+'</div>'+
    full('leave','回到街上','gold'))
   return
  }
  const entries=Object.keys(category).map(key=>{
   const id=b.code+key,{info,person}=venues[id]
   return '<div class="venue">'+btn('spot:'+id,icon(streetIcon(id))+'<span>'+info.name[0]+checked(id)+'<small>'+category[key]+' · '+info.item[0]+'</small></span>','walkIn')+
    btn('spot:'+person,icon(person)+'<span>'+info.person[0]+'<small>♥ '+bond(person)+'</small></span>','meet')+
    btn('direct:'+id,'直達','quick')+'</div>'
  }).join('')
  return '<p class="sub">點地名步行進門，點人名找街坊聊天。</p>'+entries+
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
 function leave(){
  close();engine.leave();refresh(false)
 }
 function visit(id){
  const ny=city(),b=blocks[ny.here],v=venues[id],prop=businesses[id],resident=residents[id]
  if(!b)return false
  if(id==='exit'&&engine.room){leave();return true}
  if(v?.district===ny.here&&!engine.room){
   close();engine.enter(id)
   if(engine.room===id){
    if(stamp(ny,id))tick(state(),15)
    refresh();sound.play('open')
   }
  }else if(resident?.district===ny.here){
   const {info}=resident
   modal('neighbor',info.person[0],info.name[0]+'　/　♥ '+bond(id),id,
    '<p>「'+(bond(id)?info.reply:info.talk)[0]+'」</p>'+full('befriend:'+id,'聊一會兒　♥ +1')+
    (engine.room?'':full('spot:'+resident.id,'去'+info.name[0],'')))
  }else if(prop&&engine.room===prop.id){
   const {info,type,id:door,key,person}=prop
   if(key==='a'||type==='home'){
    if(mark(ny,id)){tick(state(),5);refresh()}
    const display=key==='b'
    const items=catalog.filter(item=>item.district===ny.here)
    const story=display?items.map(({key,id,name,where})=>'<div class="entry">'+keepsake(id)+'<div>'+name+'<small>'+(checked(key)?'已收藏':'取得地點 · '+where)+'</small></div></div>').join(''):'<p>'+info.story[0]+'</p>'
    modal('inspect',info[key][0],info.name[0],streetIcon(id),story+full('spot:'+person,'找'+info.person[0]+'聊天')+
     (key==='a'?full('spot:'+door+'b','去'+info.b[0],''):full('keepsakes','查看全部收藏','gold')))
    if(!display)api.playSample(ny.here)
   }else{
    const owned=type==='shop'&&checked(id),can=ny.cash>=info.price
    const reward=type==='shop'?'收進護照和住家展示區':'附贈'+crops[ingredients[ny.here]]+'一份，帶回屋頂'
    modal('counter',info.item[0],info.name[0]+'　/　$'+ny.cash,person,
     (type==='shop'?'<div class="shopItem">'+keepsake(door)+'</div>':'')+'<p>'+info.person[0]+'　♥ '+bond(person)+'</p><p class="sub">'+(owned?'已經收藏了。':reward+'　·　情誼 +1')+'</p>'+
     (owned?full('passport','查看收藏'):can?full('order:'+door,(type==='shop'?'買下':'用餐')+'　$'+info.price):full('press','零錢不足，去報社值班'))+
     full('spot:'+door+'a','去看看'+info.a[0],''))
   }
  }else if(id===b.code+'work'){
   sequence=[];challenge(id)
  }else if(id===b.code+'view'){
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
  if(!b)return false
  if(op==='leave'&&engine.room)leave()
  else if(op==='spot'&&engine.room&&!engine.targets.some(t=>t.id===a)){
   leave();engine.go(a)
  }else if(op==='direct'&&venues[a]?.district===ny.here){
   if(engine.room)leave()
   if(engine.jump(a))visit(a)
  }else if(op==='befriend'&&residents[a]?.district===ny.here){
   const first=stamp(ny,a)
   befriend(ny,a)
   tick(s,15);close();refresh();sound.play('heart')
   toast(residents[a].info.person[0]+'　♥ +1'+(first?'　＋$3':''))
  }else if(op==='order'&&engine.room===a){
   if(!order(s,a))return true
   const {info,type}=venues[a]
   tick(s,type==='food'?20:10);close();refresh();sound.play('reward')
   toast(info.item[0]+'　·　'+(type==='food'?crops[ingredients[ny.here]]+' +1':'已收藏'),streetIcon(a))
  }else if(op==='step'&&a===b.code+'work'){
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
 return {visit,command,directory}
}

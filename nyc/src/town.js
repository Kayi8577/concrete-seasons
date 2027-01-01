import {makeFestivalMenu,festLink} from './festivalMenu.js'
import {makeHomeMenu} from './homeMenu.js'
import {incoming,invitationMood} from './invitations.js'
import {eventOn} from './festivals.js'
import {activeDelay,incident,preview} from './commute.js'
import {serviceLink,serviceNote,openBoard} from './trafficBoard.js'
import {visits} from './visits.js'
import {dialogue} from './dialogue.js'
import {makeCommissionMenu} from './commissionMenu.js'
import {makeNews} from './cityNews.js'
import {neighborhood} from './townlife.js'
import {mailSummary} from './mailbox.js'
import {dayName,cityDay} from './letters.js'
import {cast as people,timeLabel} from './routines.js'
import {timeOptions} from './households.js'
import {localLife,streetIcon} from './localLife.js'
import {blocks,venues,streetStops,collections,purchases} from './neighborhoods.js'
import {neighbors} from './neighbors.js'
import {doors,roomNames} from './rooms.js'
import {makeMarkers} from './markers.js'
import {streetSound} from './streetAudio.js'
import {citySeason,places,labels,localNames,districtIds,transitIds,modes,trip,arrive,stamp,buy,sounds,role,collect,fileStory} from './atlas.js'
import {seasons,tick} from './story.js'
import {routeMap} from './routeMap.js'
import {startGame} from './arcade.js'

const shops={
 deli:['街角特製三明治',5,'店貓睡在櫃檯收據機上。老闆只好撕了紙袋，在上面寫下你的早餐訂單。'],
 bagel:['燻鮭魚貝果',6,'剛出爐的貝果還有一點柴火香。師傅從中間一刀切開，加了厚厚的奶油乳酪。'],
 halal:['雞肉黃飯',7,'鐵板上的洋蔥吱吱作響。排在你後面的計程車司機，悄悄推薦了他最愛的白醬。'],
 xmas:['雪景玻璃球',8,'搖一搖，整個曼哈頓飄起了雪。小販說他把第七大道也放進去了。'],
 pretzel:['椒鹽扭結麵包',3,'繞湖的慢跑客停下來買了一個，你挑了撒著粗鹽的那一個。'],
 theater:['百老匯票根',12,'樂池裡最後一聲定音鼓響起，紅色大幕緩緩升起。鄰座的小女孩跟著每一句歌詞動嘴。'],
 cafe:['燕麥奶咖啡',4,'吧檯旁貼滿獨立樂團的演出單。杯套上還有人畫了對面公寓的消防梯。'],
 pizza:['紐約大切片',3,'從紙盤提起薄薄的餅皮，把它對折。起司熱得還會牽絲。'],
 flea:['二手黑膠唱片',7,'封套裡夾著一張褪色的地鐵卡。你認出了街角樂手年輕時的照片。'],
 market:['法拉盛蔬果箱',5,'老闆娘喊著「最後一箱！」又塞了一把薄荷進袋子，說可以帶回屋頂泡茶。'],
 dumplings:['韭菜煎餃',4,'阿姨把煎餃翻了過來。薄脆的冰花啪一聲裂開，隔壁攤的小朋友也探出頭來。'],
 arepa:['起司玉米餅',4,'兩面煎得焦黃的玉米餅從中間掰開，熱騰騰的起司流到紙袋上。'],
 noodles:['牛肉手拉麵',6,'師傅把麵團拉開、對摺、再拉開。高架列車經過的時候，麵正好落進鍋裡。']
}
const chats={
 island:'每天清晨去河邊坐一會兒，看第一班纜車裡的人，有時能看見他們互相讓位子。',
 manhattan:'那間雜貨店的貓每天比老闆早到。牠知道第一批烤好的貝果幾點送來。',
 park:'湖裡藏著另一座城市。等小船停下來時，你就能看到那些樓的倒影。',
 times:'街上的廣告每隔幾秒就換一張。幸好售票亭那盞燈還一直亮著。',
 brooklyn:'斜對面的紅磚樓以前是工廠。現在，二樓排練的貝斯手每週五都在這裡演出。',
 queens:'別急著吃飽。我們從街頭分一份水餃，走到街尾還能分一碗麵。',
 bronx:'那面牆去年畫的是一整座球場。多虧了社區農園，今年又多了幾朵花。',
 staten:'轉過木棧道就是林子。聽不見汽笛的時候，記得抬頭找找鳥巢。'
}
const tint={ruins:'camera',campus:'vinyl',apartment:'mail',grocer:'basket',diner:'tomato',library:'book',gardenRI:'seeds',produce:'tomato',till:'basket',stove:'tomato',booth:'basket',archive:'camera',shelf:'book',tableRI:'basket',radioRI:'radio',exit:'left',tram:'tram',tramEast:'tram',ferry:'ferry',orangeBoat:'orange',redbus:'map',lighthouse:'sun',countdown:'moon',press:'book',boat:'ferry',museum:'book',dj:'vinyl',band:'vinyl',busker:'vinyl',baseball:'hand',gardenBX:'tomato',hydrant:'can',fishing:'ferry',cherry:'sunflower',mural:'sun'}
const emblem=id=>tint[id]||streetIcon(id)||(transitIds.includes(id)?'metro':shops[id]?'basket':'compass')
const visitors=['mina','theo','jun','cat']
const playable=['baseball','fishing','busker','band','dj']
const $=id=>document.getElementById(id)
const add=(a,b)=>{if(!a.includes(b))a.push(b)}
export function makeTown(api){
 const {engine,modal,sound,button,icon,close,refresh,toast,row,art}=api
 const state=api.state,c=()=>state().ny,here=()=>c().here,away=()=>here()!=='roof'
 const place=()=>places[here()]
 const activities=()=>engine.targets.filter(a=>!a.type)
 const count=()=>activities().some(a=>!c().done.includes(a.id))?'走走看看':'再逛一會兒'
 const btn=(action,text,style='',disabled=false)=>button('ny:'+action,text,style,disabled)
 const full=(action,text,style='main')=>btn(action,text,'full '+style)
 const festivals=makeFestivalMenu(api,full,btn)
 const home=makeHomeMenu(api,full,btn)
 const news=makeNews(api,full,btn)
 const life=localLife(api,btn,full)
 const commissions=makeCommissionMenu(api,btn,full,life.neighbors)
 const scenes=dialogue({...api,commissions},life.neighbors,btn,full)
 const local=neighbors(api,btn,full,visit,map,life.neighbors)
 let remainder=0,minute=-1,lastRing=0,lastInvite=0,lastEncounter=''
 let selected='',journey=null,festival=null,markers=null
 const cTime=()=>state().time
 function showGuest(){
  const id=away()&&engine.room&&life.neighbors.guest()
  const chip=$('guestHere')
  chip.hidden=!id
  $('neighbors').classList.toggle('hasVisitor',!!id)
  if(id){
   chip.dataset.do='ny:visitOpen:'+id
   chip.innerHTML=icon('guest-'+id)+'<span>'+visits[id].name[0]+'</span>'+icon('next')
  }
 }
 function renderHUD(){
  const id=here(),room=engine.room
  $('world').setAttribute('aria-label',place()[0]+'　'+place()[1])
  $('hud').classList.toggle('away',away())
  $('where').innerHTML=icon('map')+'<span><strong>'+place()[0]+'</strong><small>'+place()[1].toUpperCase()+'</small></span>'+icon('next')
  $('where').title='紐約地圖　M'
  $('notes').innerHTML=''
  markers=null
  $('neighbors').hidden=$('people').hidden=!away()
  if(minute!==cTime()){minute=cTime();remainder=0}
  showGuest()
  const meeting=room&&neighborhood(c(),id)?.meeting
  if(meeting?.event&&cTime()>=1090&&cTime()<1120&&room===(doors[meeting.place]||meeting.place)&&
   meeting.pair.every(person=>engine.targets.some(target=>target.activity&&target.id===person))){
   const key=cityDay(c())+'/'+meeting.event.token
   if(lastEncounter!==key){
    lastEncounter=key
    toast('你撞見'+meeting.pair.map(person=>localNames[person]).join('和')+'正在聊今天的事。','mail',3600)
   }
  }
  const fest=eventOn(cityDay(c())),banner=$('festBanner')
  banner.hidden=!away()||!fest
  if(!banner.hidden)banner.innerHTML=icon('sunflower')+(fest.district===id?'今天在這裡':'今日活動')+icon('next')
  const offer=away()&&incoming(state()),ping=$('datePing')
  ping.hidden=!offer
  if(offer){
   const {who,romantic,day,status}=offer
   ping.dataset.do='ny:festRead:'+who
   ping.classList.toggle('privateDate',romantic)
   ping.classList.toggle('opened',status==='later')
   ping.innerHTML=api.face(who,invitationMood(offer))+'<span><small>手機訊息 · </small>'+localNames[who]+(status==='later'?'的邀請':romantic?'想約你':'邀你同行')+'</span>'+icon('next')
   ping.title=dayName(day)+'　·　'+offer.event.title[0]
   if(status==='new'&&lastInvite!==day){lastInvite=day;sound.play('pick')}
  }
  if(!away())return
  const {total,ringing,returning,news}=mailSummary(c())
  if(ringing&&lastRing!==cityDay(c())){
   lastRing=cityDay(c())
   sound.play('ring')
  }
  const disruption=incident(c())
  const notice=ringing?'來電':returning.length?'探親':news?.badge||total||(activeDelay(disruption,cTime())?'延誤':'')||(neighborhood(c(),id)?.date?'新事':'')
  $('people').innerHTML=icon('book')+'街坊手帳'+(notice?'<b class="postBadge">'+notice+'</b>':'')+icon('next')
  $('goal').innerHTML=icon('compass')+(blocks[id]?'住家・商店・餐廳':'探索街區　'+count())+icon('next')
  $('pin').hidden=true
  $('neighbors').dataset.do=room?'ny:leave':'ny:journal'
  $('neighbors').innerHTML=icon(room?'left':'mail')+'<span>'+(venues[room]?'回到街上':local.label())+'</span>'+icon('next')
  if(room)$('goal').innerHTML=icon('compass')+(venues[room]?.info.name[0]||roomNames[room])+icon('next')
  const errand=commissions.active()
  $('goal').dataset.do=room==='myhome'?'ny:homeOpen':errand?'ny:commissionStatus':'goal'
  if(errand)$('goal').innerHTML=icon('mail')+'答應了'+localNames[errand.issuer]+'　·　'+errand.title[0]+icon('next')
  markers=makeMarkers($('notes'),engine,icon,emblem,here)
 }
 function tools(){
  const items=[['map','map','地圖'],['list','compass','街區'],['capture','mic','採音'],['passport','passport','護照'],['home','radio','回家']]
  $('bar').innerHTML=items.map(([op,image,text],i)=>'<button class="slot streetTool" data-do="ny:'+op+'" title="'+text+' ['+(i+1)+']">'+icon(image)+'<span>'+text+'</span></button>').join('')
 }
 function update(dt){
  if(journey){
   const j=journey
   j.age+=dt;j.progress=Math.min(1,j.age/j.duration)
   $('routeFill').style.width=(100*j.progress)+'%'
   if(j.progress>=1)land()
   return
  }
  if(festival){
   const f=festival
   f.age+=dt
   if(f.type==='countdown'){
    engine.flags.drop=Math.min(1,f.age/5)
    const i=Math.max(0,5-Math.floor(f.age))
    if(i!==f.last){
     f.last=i;sound.note(5-i)
     $('billText').textContent=i?String(i):'HAPPY NEW YEAR'
     if(!i){engine.partyFor(4.8);sound.play('reward');$('event').classList.add('boom')}
    }
   }else if(f.type==='redbus'){
    engine.flags.tour=f.age
    const busX=-1.9+27.2*Math.sin(Math.PI*2*f.age/8.6)
    const title=busX>21?'北端燈塔與菜園':busX>4?'主街商店':busX<-19?'南端公園':busX<-7?'校園與櫻花步道':'纜車廣場'
    engine.lookAt(busX,1,1.06)
    if(title!==f.last){f.last=title;$('billText').textContent=title;sound.play('tune')}
   }else if(f.type==='boat'){engine.flags.row=f.age}
   if(f.age>=f.duration)stopEvent()
   return
  }
  if(!away())return
  if(!api.busy()&&!engine.locked&&!engine.tracking&&!document.hidden&&cTime()<1260){
   remainder+=dt*.5
   if(remainder>=1){
    remainder--
    tick(state(),1);minute=cTime()
    $('clock').querySelector('strong').textContent=timeLabel(minute)
    if(minute%5===0)refresh()
   }
   if(engine.reschedule(Math.min(1260,cTime()+remainder))){showGuest();markers=makeMarkers($('notes'),engine,icon,emblem,here)}
  }
  markers?.(api.busy()||engine.moving||engine.locked)
  commissions.update()
 }
 function map(dest){
  const ny=c()
  selected=dest||here()
  const place=places[selected],active=selected===here()
  let routes=active?full(away()?'list':'closeMap',away()?'探索這個街區':'留在屋頂'):routeButtons(selected)
  const mapArt=routeMap(here(),selected,ny.visited)
  const details='<div class="mapPlace"><b>'+place[0]+'</b>　'+place[1]+'<small>'+place[2]+'</small></div>'
  modal('map','紐約地圖','NYC　/　已到訪 '+ny.visited.length+' 個地點','map',
   '<div id="citymap">'+mapArt+'</div>'+details+routes+(routes.includes('ny:commute')?'':serviceLink(state(),btn,icon))+
   festLink(ny,full,icon)+'<details id="allstops"><summary>全部地點與交通</summary><div class="grid">'+districtIds.map(id=>btn('select:'+id,places[id][0],id===selected?'chosen':'')).join('')+'</div></details>',true)
  $('card').classList.add('mapPanel')
 }
 function routeButtons(dest,chosen){
  const plan=preview(trip(here(),dest,chosen),c(),cTime())
  if(!plan)return ''
  const style=m=>m==='subway'?'metro':m==='walk'?'compass':m==='home'?'radio':m
  const twin=['manhattan','island'].includes(here())&&['manhattan','island'].includes(dest)&&!chosen
  const other=twin?preview(trip(here(),dest,'ferry'),c(),cTime()):null
  const affected=plan.alert?plan:other?.alert?other:null
  const eta=p=>p.minutes+' 分　·　'+timeLabel(Math.min(1260,cTime()+p.minutes))+' 到'
  const go=p=>btn('depart:'+dest+':'+p.mode,icon(style(p.mode))+'<span>'+
   (p.mode==='home'?'返回屋頂':'搭'+(p.mode==='ferry'?' ':'')+modes[p.mode]).replace('搭步行','步行前往')+
   '<small>'+eta(p)+'</small></span>','main journeyBtn')
  let options=row(go(plan),other?go(other):'')
  if(affected){
   options=serviceNote(affected,btn,icon)+options
   if(affected.alternative){
    const alt=preview(trip(here(),dest,affected.mode),c(),cTime(),true)
    options+=full('detour:'+dest+':'+affected.mode,'<span>'+affected.alert.alt[0]+'<small>'+eta(alt)+'　·　快 '+(affected.delay-alt.delay)+' 分鐘</small></span>','gold journeyBtn')
   }
  }
  return '<div class="routeNote">'+(twin?'纜車往返東 60 街，渡輪往返東 34 街碼頭，途中停靠長島市。':plan.note)+'</div>'+options
 }
 function stations(id){
  const tram=id==='tram'||id==='tramEast',boat=id==='ferry'
  if(!tram&&!boat&&id!=='orangeBoat'&&!['seven','metroTS'].includes(id))return map()
  const to=tram?[here()==='island'?'manhattan':'island']:boat?['queens','manhattan','brooklyn']:id==='orangeBoat'?['manhattan']:id==='seven'?['times']:['queens']
  const line=tram?'ROOSEVELT ISLAND TRAM':boat?'NYC FERRY　/　ASTORIA':id==='orangeBoat'?'ST. GEORGE → WHITEHALL':'7　/　FLUSHING LOCAL'
  const action=to.map(dest=>'<h3>'+places[dest][0]+'　'+places[dest][1]+'</h3>'+routeButtons(dest,tram?'tram':boat?'ferry':null)).join('')
  modal('station',labels[id],line,emblem(id),action+(action.includes('ny:commute')?'':serviceLink(state(),btn,icon))+full('map','其他目的地',''))
 }
 function tour(id){
  if(here()==='island')return local.guide()
  if(venues[engine.room])return life.directory()
  const ny=c(),spots=activities().filter(a=>!streetStops[a.id])
  modal('list',blocks[here()].area[0],place()[1].toUpperCase()+'　·　'+count()+'　·　$'+ny.cash,'compass',
   life.directory()+full('journal',local.label(),'')+'<h3>沿街景點與交通</h3><div class="grid">'+spots.map(a=>btn('spot:'+a.id,icon(emblem(a.id))+labels[a.id]+(ny.done.includes(a.id)?' ✓':''),'site')).join('')+'</div>'+
   row(btn('capture',icon('mic')+(ny.records.includes(here())?'重聽':'採集聲音'),'main'),btn('map',icon('map')+'地圖'))+
   (here()==='manhattan'?full('select:staten','到白廳碼頭搭橘色渡輪','gold')+full('select:island','往羅斯福島 · 纜車或渡輪',''):here()==='brooklyn'||here()==='queens'?full('select:island','到碼頭搭 NYC Ferry','gold'):''))
 }
 function depart(dest,chosen,detour=false){
  const plan=preview(trip(here(),dest,chosen),c(),cTime(),detour)
  if(detour&&(!plan||plan.mode!==chosen))return
  if(!plan||journey)return
  close();engine.stop();$('hud').hidden=true;api.lock(true)
  const animated=!plan.detour&&!['walk','home'].includes(plan.mode)
  journey={...plan,age:0,progress:0,duration:animated?6:plan.detour?1.9:.76}
  $('trip').className=animated?'':'brief'
  $('trip').hidden=false
  $('ticket').innerHTML=icon(plan.detour?'map':plan.mode==='subway'?'metro':animated?plan.mode:'map')+'<span><b>'+(plan.detour?plan.alert.alt[0]:modes[plan.mode])+'　·　'+plan.minutes+' 分鐘</b>'+places[here()][0]+'　→　'+places[dest][0]+'</span>'
  $('routeFill').style.width='0%'
  if(animated){engine.travel(journey);streetSound(sound,plan.mode)}else sound.play('tap')
 }
 function land(){
  if(!journey)return
  const {to,minutes,mode,from,detour}=journey
  journey=null;engine.travel(null)
  const use={tram:from==='island'?'tram':'tramEast',ferry:'ferry',orange:'orangeBoat',subway:from==='queens'?'seven':'metroTS',metro:{manhattan:'metroMH',bronx:'metroBX',brooklyn:'metroBK',queens:'seven',times:'metroTS'}[from]}[mode]
  if(!detour&&use&&engine.targets.some(a=>a.id===use))stamp(c(),use)
  arrive(c(),to,detour?'transfer':mode);tick(state(),minutes)
  api.lock(false);$('trip').hidden=true;$('hud').hidden=false
  refresh();engine.reset();sound.play('open')
  toast(places[to][0]+'　·　'+places[to][1],to==='roof'?'radio':'',2300)
 }
 function event(type){
  close();engine.stop()
  const count=type==='countdown',bus=type==='redbus'
  if(bus&&engine.room)engine.leave()
  if(count){state().time=1260;c().scenery=3;engine.resetCam()}
  if(type==='boat')engine.lookAt(3.78,-6.29,1.86)
  stamp(c(),type);refresh()
  festival={type,age:0,duration:count?9.1:bus?8.6:5.95}
  api.lock(true);$('hud').hidden=true;$('event').hidden=false
  $('event').className=count?'countdown':'sceneTour';$('billText').textContent=count?'5':bus?'紅巴士環島':'中央公園　·　湖上小船'
  if(count)engine.lookAt(.05,-2.14,1.28)
  else sound.play(bus?'train':'water')
 }
 function stopEvent(){
  if(!festival)return
  Object.assign(engine.flags,{drop:0,tour:0,row:0})
  engine.resetCam();festival=null;api.lock(false);$('hud').hidden=false;$('event').hidden=true
 }
 function localTime(){
  modal('time','街頭時光','街區日曆　·　'+dayName(cityDay(c())),'sun','<p class="sub">街坊會照時間出門、工作和回家。散步時每兩秒過一分鐘，打開選單時暫停。切換時段不會更改日期。</p>'+
   '<div class="row">'+seasons.map((n,i)=>btn('season:'+i,n+'天',i===citySeason(state())?'chosen':'')).join('')+'</div>'+
   '<div class="grid">'+timeOptions.map(([t,n])=>btn('time:'+t,timeLabel(t)+' '+n,t===cTime()?'chosen':'')).join('')+'</div>'+
   row(btn('time:510','早晨'),btn('time:1035','夕陽'),btn('time:1180','夜景'))+full('season:auto','跟隨屋頂的季節')+button('tomorrow','睡到明天早上','full'))
 }
 function passport(){
  const ny=c(),done=ny.records
  const trans=[['tramRide','纜車'],['ferryRide','NYC Ferry'],['orangeRide','橘色渡輪'],['sevenRide','7 號線'],['metroRide','地鐵']]
  modal('passport','紐約採訪護照',role(ny.filed.length)+'　/　$'+ny.cash,'passport',
   '<p class="sub">在八個地點各錄一段城市聲音，帶去時報廣場的報社換稿費。回到屋頂可以用它們編曲。</p>'+
   '<div class="passportGrid">'+Object.keys(sounds).map(id=>btn('select:'+id,'<b>'+places[id][0]+'</b><small>'+(done.includes(id)?'已採音':ny.visited.includes(id)?'已到訪':'尚未到訪')+'</small>',done.includes(id)?'earned':'')).join('')+'</div>'+
   '<h3>交通紀念章</h3><div class="need">'+trans.map(([id,n])=>'<span class="'+(ny.done.includes(id)?'ok':'')+'">'+(ny.done.includes(id)?'✓ ':'')+n+'</span>').join('')+'</div>'+
   '<p class="sub">棒球最佳成績 '+ny.high+' 分　·　釣起 '+ny.fish+' 尾魚<br>城市收藏　'+(ny.goods.map(id=>shops[id]?.[0]).filter(Boolean).join('、')||'等你去發掘')+'</p>'+
   full('shelf','街坊的故事　·　八次相遇')+full('keepsakes','街區收藏　·　'+collections(ny).length+' / 14')+full('purchases','購物手帳　·　'+purchases(ny).length+' / 16')+full('allStories','街坊任務　·　十篇城市故事','gold')+row(btn('album','聲音 '+done.length+'/8','main'),btn('press','報社 '+ny.filed.length+'/8','gold'))+button('journal','屋頂四季手帳','full'))
 }
 function album(){
  const list=c().records
  modal('album','城市原聲帶','NEW YORK TAPES　/　'+list.length+' OF 8','mic',
   (list.length?list.map(id=>'<div class="entry">'+icon('vinyl')+'<div>'+places[id][4]+'<small>'+places[id][0]+'</small></div>'+btn('hear:'+id,'播放')+'</div>').join(''):'<p>走到戶外，點下方的麥克風，收集第一段聲音。</p>')+
   (away()?full('capture','採集這個街區的聲音'):'')+full('map','前往下一站',''))
 }
 function record(){
  const id=here()
  if(!away())return album()
  const added=collect(c())
  if(added){tick(state(),10);refresh()}
  modal('listen',place()[4],place()[1].toUpperCase()+'　/　'+c().records.length+' OF 8','mic',
   '<p>'+chats[id]+'</p><div class="entry">'+icon('vinyl')+'<div>'+(added?'新錄音　＋$6':'已收入城市原聲帶')+'<small>遊戲內合成的街景聲與八拍旋律</small></div></div>'+
   row(btn('hear:'+id,'▶　重聽'),btn('album','城市原聲帶','main'))+full('press','把錄音交給報社',''))
  api.playSample(id)
 }
 function press(){
  if(here()!=='times')return map('times')
  const ny=c(),n=ny.records.length-ny.filed.length
  modal('desk','城市報社',role(ny.filed.length)+'　/　已刊登 '+ny.filed.length+' 篇','book',
   '<p>編輯收街頭聲音專欄，每區一篇，稿費 $12。刊登 2 篇升為記者，5 篇成為專欄作家，8 篇成為紐約特派員。</p>'+
   (n?'<p class="sub">本次交稿　'+ny.records.filter(a=>!ny.filed.includes(a)).map(a=>places[a][0]).join('、')+'</p>'+full('file','刊登 '+n+' 篇　＋$'+12*n):'<p class="sub">'+(ny.filed.length===8?'八篇都登上週末特刊了。謝謝你把紐約帶進收音機。':'暫時沒有新稿，帶上麥克風走走吧。')+'</p>')+
   full('work','值班一小時　＋$10','gold'))
 }
 function task(id,text,action,op='do:'+id,artwork=emblem(id)){
  modal('task',labels[id],place()[1].toUpperCase()+'　/　$'+c().cash,artwork,'<p>'+text+'</p>'+full(op,action))
 }
 function visit(id,meta={}){
  if(people[id])return scenes.talk(id)
  if(home.visit(id))return
  if(life.visit(id)||here()==='island'&&local.visit(id,meta))return
  const ny=c(),s=state()
  if(transitIds.includes(id))return stations(id)
  if(visitors.includes(id)){
   if(id==='cat'){
    engine.animate('pet',()=>{s.pet++;stamp(ny,id);sound.play('cat');refresh();toast(here()==='manhattan'?'店貓在貝果箱旁伸了個懶腰。':'橘子用尾巴勾住你。','cat')},id);return
   }
   return modal('talk',localNames[id],place()[0]+'　/　♥ '+s.bonds[id],id,'<p>'+chats[here()]+'</p>'+full('talk:'+id,'一起散步'))
  }
  if(shops[id]){
   const [name,price,line]=shops[id],got=ny.goods.includes(id)
   return modal('shop',labels[id],'NEW YORK　/　$'+ny.cash,'basket','<p>'+line+'</p><div class="entry">'+icon(got?'passport':'basket')+'<div>'+name+'<small>'+(got?'已收進護照':'$'+price)+'</small></div></div>'+
    (got?full('enjoy:'+id,'再待一會兒'):ny.cash>=price?full('buy:'+id,'買下'+name+'　$'+price):full('press','去報社值班賺稿費')))
  }
  if(playable.includes(id))return startGame(id,{modal,button,sound,close,win(score,caption){
   const reward=5+Math.floor(score/20);stamp(ny,id)
   if(id==='baseball')ny.high=Math.max(ny.high,score)
   if(id==='fishing')ny.fish++
   ny.cash+=reward;tick(s,20);sound.play('reward');refresh();engine.partyFor(3)
   modal('won',caption,labels[id]+'　/　'+score+' 分','vinyl','<p>演出與活動獎金　＋$'+reward+'</p>'+row(btn('again:'+id,'再來一次'),button('close','回到街區','main')))
  }})
  switch(id){
   case 'press':press();break
   case 'countdown':task(id,'大螢幕亮了。站到紅色階梯前，跟著人群一起向最後五秒倒數。','前往冬夜倒數','event:countdown');break
   case 'boat':task(id,'一槳劃開小橋的倒影，回頭看，湖面又慢慢合攏。','沿湖划一圈','event:boat');break
   case 'museum':museum();break
   case 'mural':modal('paint','街坊壁畫','BRONX　/　挑選今天的顏色','seeds','<p>整條街留了一面牆給你。挑一種配色，完成今天的壁畫。</p>'+row(...['日落','薄荷','霓虹'].map((n,i)=>btn('paint:'+(i+1),n,ny.mural===i+1?'chosen':''))));break
   case 'gardenBX':modal('square','社區農園','BRONX　/　今日採收','tomato','<p>鄰居留了一籃收成，挑一樣帶回屋頂當節目食材。</p>'+row(btn('crop:tomato','番茄'),btn('crop:mint','薄荷'),btn('crop:berry','草莓')));break
   case 'bird':case 'trail':quiz(id);break
   case 'cherry':task(id,'風從河面吹上來，帶著遠處纜車的嗡鳴。把城市轉到春天，在櫻花下坐一會兒。','看春天的櫻花');break
   case 'leaves':task(id,'走到樹下，鞋底踩到葉片的聲音像一把揉皺的舊信。','沿著秋日步道散步');break
   case 'hydrant':task(id,'街坊的夏日灑水派對開始了。紅色消防栓旁，陽光從細細的水珠裡穿過。','加入夏日派對');break
   case 'laundry':task(id,'樓下洗衣房在找一位幫手。把深色衣物和床單分開，留心那隻落單的紅襪子。','幫忙洗衣　＋$8');break
   case 'lighthouse':task(id,'石塔的窗子朝著東河。等到夜色落下，便能看到對岸一格一格亮起來。','等到亮燈');break
   case 'freedoms':task(id,'走下白色石階。島的南端只剩風、水聲，和一塊能看見紐約天際線的空地。','在石階上聽風');break
   case 'fountain':task(id,'有人在噴泉旁練習今晚要唱的歌。你記住了最末兩個音。','坐下來聽一首歌');break
  }
 }
 function quiz(id){
  const forest=id==='trail'
  modal('hike',labels[id],'STATEN ISLAND　/　自然觀察','compass','<p>'+(forest?'松針落了一地，兩條小徑在這裡交會。想回到碼頭，你會朝哪個聲音走？':'樹枝上停著一隻鮮紅色的鳥，頭上有小尖冠，嘴邊有一圈黑色。你認得牠嗎？')+'</p>'+row(btn('wrong:'+id,forest?'蟬鳴':'麻雀'),btn('correct:'+id,forest?'汽笛':'北美紅雀'),btn('wrong:'+id,forest?'風聲':'鴿子')))
 }
 function museum(){
  const i=citySeason(state())
  modal('gallery','聲音博物館','FIFTH AVENUE　/　四季特展','book','<p>'+['春天的展品是一只紅色纜車吊輪。隔著玻璃，彷彿還能感覺鋼索在震動。','一張法拉盛的夜市菜單。油漬把兩種語言的字黏在一起。','公園掃地人夾在筆記本裡的楓葉，葉脈像一張地鐵圖。','十幾年前的跨年紙花，仔細看，每一張都有一個人寫的新年願望。'][i]+'</p>'+full('do:museum','聽展品的聲音')+row(...seasons.map((n,j)=>btn('exhibit:'+j,n,j===i?'chosen':''))))
 }
 function finish(id){
  const ny=c(),s=state()
  let message=labels[id]+'　·　已收進護照',act='wave',soundId='reward'
  if(id==='leaves'||id==='cherry'||id==='hydrant'){
   ny.scenery={leaves:2,cherry:0,hydrant:1}[id]
   message={leaves:'秋天的林蔭大道',cherry:'東河岸的櫻花開了',hydrant:'夏日灑水派對'}[id]
   if(id==='hydrant'){soundId='water';act='dance'}
  }
  if(id==='lighthouse'){s.time=1140;message='河對岸的燈亮了'}
  if(id==='laundry'){ny.cash+=8;message='洗衣完成　＋$8';engine.flags.washing=true;setTimeout(()=>engine.flags.washing=false,4800)}
  if(id==='mural')message='你畫的壁畫會留在街上'
  if(id==='trail'||id==='bird')message=id==='trail'?'沿著汽笛聲，你找到了回碼頭的小徑。':'是北美紅雀！牠把頭冠豎起來了。'
  const newMark=stamp(ny,id);tick(s,id==='laundry'?60:15);close();refresh()
  engine.animate(act,null,engine.targets.some(a=>a.id===id)?id:null);sound.play(soundId)
  if(['museum','freedoms','fountain'].includes(id))api.playSample(id==='museum'?['island','queens','park','times'][citySeason(s)]:here())
  toast(message,emblem(id))
 }
 function command(op,a,b){
  if(home.command(op,a)||commissions.command(op,a,b)||festivals(op,a)||news(op,a)||scenes.command(op,a)||life.command(op,a,b)||local.command(op,a,b))return
  const ny=c(),s=state()
  switch(op){
   case 'hours':localTime();break
   case 'map':map();break
   case 'select':map(a);break
   case 'closeMap':close();break
   case 'commute':openBoard(api,btn,full,a);break
   case 'detour':depart(a,b,true);break
   case 'depart':depart(a,b);break
   case 'home':if(here()==='island'){close();engine.go('homeDoor')}else depart('island');break
   case 'skip':if(journey)land();else stopEvent();break
   case 'event':event(a);break
   case 'spot':close();engine.go(a);break
   case 'list':tour();break
   case 'passport':passport();break
   case 'album':album();break
   case 'capture':record();break
   case 'hear':api.playSample(a);break
   case 'press':press();break
   case 'file':case 'work':{
    const pay=op==='file'?fileStory(ny):10
    if(op==='work')ny.cash+=pay
    stamp(ny,'press');tick(s,op==='work'?60:20);close();refresh();sound.play('reward');toast(role(ny.filed.length)+'　＋$'+pay,'book');break
   }
   case 'buy':if(buy(ny,a,shops[a][1])){
    if(a==='market')s.bag.mint++
    tick(s,10);close();refresh();sound.play('reward');toast(shops[a][0]+'已收進護照','basket');engine.animate('pick')
   }break
   case 'enjoy':case 'do':case 'correct':finish(a);break
   case 'wrong':modal('retry','再聽一次',labels[a],'compass','<p>'+(a==='trail'?'那條路通往樹林深處。試試聽船的聲音。':'注意牠鮮紅的羽毛和尖尖的頭冠。')+'</p>'+full('again:'+a,'再試試'));break
   case 'again':visit(a);break
   case 'crop':s.bag[a]++;finish('gardenBX');break
   case 'paint':ny.mural=Number(a);finish('mural');break
   case 'talk':
    if(!engine.targets.some(t=>t.id===a))break
    s.bonds[a]++;close();refresh()
    engine.animate('wave',null,engine.targets.some(t=>t.id===a)?a:null)
    sound.play('heart');toast(localNames[a]+'　♥ +1');break
   case 'time':s.time=+a;close();refresh();break
   case 'season':case 'exhibit':ny.scenery=a==='auto'?null:+a;close();refresh();if(op==='exhibit')museum();break
  }
 }
 return {command,visit,renderHUD,update,away,localTime,tools,get active(){return journey||festival}}
}

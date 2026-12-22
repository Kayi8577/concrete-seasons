import {stamp,labels,localNames,places} from './atlas.js'
import {doors,roomNames,roomProps} from './rooms.js'
import {errands,dispatch,progress,atStep,advanceErrand,claim} from './errands.js'
import {tick} from './story.js'
const entrances=Object.keys(doors)
const doorFor=spot=>entrances.find(id=>roomProps[doors[id]].includes(spot))
const stop=id=>doorFor(id)||id
const hint=id=>(doorFor(id)?labels[doorFor(id)]+' · ':'')+labels[id]
const stops=[
 ['南端',['freedoms','ruins','campus','cherry']],
 ['纜車廣場',['tram','ferry','islandMap','redbus']],
 ['主街',['apartment','grocer','diner','library']],
 ['北岸',['gardenRI','lighthouse']]
]
const columns={
 manhattan:'車門關上，樂手把最後一個長音留給沒趕上車的人。貝果店的大叔從櫃檯後走來，放下兩杯熱咖啡。',
 park:'湖上的槳聲跟展廳的滴答聲整整合了八拍。你把錄音寄給船屋，他們決定用它當打烊鈴。',
 times:'演員們還沒卸妝，已經穿著亮片外套衝下台階。午夜那一秒，台上台下的人一起喊到一。',
 brooklyn:'主唱翻過沾著番茄醬的披薩盒，把你哼的旋律記在紙板上。今晚的安可曲有了名字。',
 queens:'兩位師傅交換了晚餐。水餃攤主第一次吃到隔壁的手拉麵，說明天要替他留一盤煎餃。',
 bronx:'球落在牆前，孩子們拿著粉筆跑過來，在你選的底色上畫出一條白色的弧線。',
 staten:'釣客用鉛筆勾出紅雀的側影，旁邊添了一條魚。汽笛響起，這一頁就寫滿了。'
}
const placesRI={
 gardenRI:['北岸菜園','菜園裡有一排認養牌，每一塊都寫著鄰居的名字。旁邊留了一盆薄荷，讓路過的人摘幾片。','帶薄荷回屋頂','mint'],
 campus:['校園試音室','河邊的玻璃樓映著橋影。學生把橋上的車輪聲拆成節拍，邀你試聽。','播放校園混音','sound'],
 ruins:['石窗下的回聲','步道繞過圍欄。透過舊醫院空著的窗框，你拍下對岸高樓的輪廓。','收下窗景明信片'],
 radioRI:['窗邊的收音機','調到 FM 88.6，聽一段今天從東河捎來的聲音。','播放島上錄音','sound'],
 tableRI:['河景公寓的晚餐','米娜在桌上留了一碗熱湯。餐桌旁還能看到紅色纜車升起。','喝湯、留張字條','mina'],
 produce:['今天的蔬果','紙箱裡是剛從島上菜園採的番茄，架上還有一籃新鮮草莓。','向阿珍挑選水果','shop'],
 till:['阿珍的櫃檯','阿珍備好了今天送來的草莓。每籃 $4，可以帶回屋頂分給鄰居。','買一籃草莓　$4','shop'],
 stove:['餐廳的爐台','照著里奧的食譜把番茄熬成湯底，再撒上薄荷。','照食譜做湯','theo'],
 booth:['渡口小館菜單','坐到靠窗的紅色沙發。今日套餐有一碗濃湯和一份薄荷番茄吐司，里奧還包了一顆番茄讓你帶走。','點今日套餐　$6','meal'],
 archive:['典藏桌','從牛皮紙袋裡抽出老車票，背面有人寫下了第一趟纜車的聲音。','聽米娜讀信','sound'],
 shelf:['地方誌書架','翻開街坊相簿，第一頁是紅巴士，最後一頁留給下一位搬來的鄰居。','把名字寫在末頁','mina']
}
export function neighbors(api,btn,full,tour,tourMap,households){
 const {engine,state,refresh,close,toast,sound,modal,button,icon,row}=api
 const ny=()=>state().ny
 const name=who=>localNames[who]
 const badge=q=>icon(q.owner)+'<span><b>'+q.name+'</b><small>'+name(q.owner)+'　'+progress(ny(),q)+' / 4</small></span>'
 const next=q=>q.steps[progress(ny(),q)]?.[0]
 function label(){
  if(ny().here!=='island'){
   const d=dispatch[ny().here]
   if(!d)return ''
   const n=d.slice(1,3).filter(id=>ny().done.includes(id)).length
   return ny().done.includes('story_'+ny().here)?'街坊委託 ✓':n===2?'領取稿費 ＋$10':d[0]+'　'+n+'/2'
  }
  if(engine.room)return '回到主街'
  const count=errands.filter(q=>!next(q)).length
  return '居民委託　'+count+'/3'
 }
 function directory(){
  const c=ny(),n=errands.filter(q=>!next(q)).length
  const completed=n+Object.keys(dispatch).filter(id=>c.done.includes('story_'+id)).length
  const line=(id,text,done)=>btn(id===c.here?'journal':'whereStory:'+id,'<b>'+places[id][0]+'</b><small>'+text+(done?'　✓':'')+'</small>',done?'earned':'')
  modal('assignments','街坊任務','NEW YORK　/　'+completed+' OF 10','mail',
   '<p class="sub">回訪街坊，收集十篇故事。點地名查看委託和交通。</p><div class="passportGrid">'+
    line('island','居民委託 '+n+'/3',n===3)+Object.entries(dispatch).map(([id,row])=>line(id,row[0],c.done.includes('story_'+id))).join('')+'</div>')
 }
 function story(id){
  const [title,a,b,line]=dispatch[id],paid=ny().done.includes('story_'+id)
  modal('errands',title,places[id][0]+'　/　街坊委託','mail',
    '<p>'+(paid?columns[id]:line)+'</p>'+[a,b].map(target=>id===ny().here?full('spot:'+target,(ny().done.includes(target)?'✓　':'')+labels[target],''):'').join('')+
    (id!==ny().here?full('select:'+id,'前往'+places[id][0]):paid?'<p class="sub">已收錄這篇街坊故事，$10 稿費已入帳。</p>':[a,b].every(target=>ny().done.includes(target))?full('claim','交付故事　＋$10','gold'):'<p class="sub">完成兩項活動後可領取 $10 稿費，之前的進度也會保留。</p>')+
    full('allStories','全部街坊任務',''))
 }
 function journal(){
  const c=ny()
  if(c.here!=='island')return story(c.here)
  modal('errands','島上的鄰居','MAIN STREET　/　居民委託','mail',
    errands.map(q=>btn('quest:'+q.id,badge(q)+icon('next'),'full errandRow')).join('')+
    '<p class="sub">每段故事都有四個步驟，完成後可收到 $18 和鄰居的回信。每一步都會自動儲存。</p>'+row(btn('list','步行探索'),btn('bus','搭紅巴士','main'))+full('allStories','全部街坊任務',''))
 }
 function quest(q){
  const step=progress(ny(),q),dest=next(q)
  const list=q.steps.map(([id,act],i)=>'<li class="'+(i===step?'target':i<step?'checked':'')+'"><b>'+(i<step?'✓':i+1)+'</b><span>'+act+'<small>'+hint(id)+'</small></span></li>').join('')
  modal('letter',q.name,name(q.owner)+'　/　'+step+' OF 4',q.owner,
   '<p>'+(!dest?q.end:q.intro)+'</p><ol class="routeSteps">'+list+'</ol>'+
   (dest?row(btn('follow:'+q.id,'走過去','main'),btn('rideQuest:'+q.id,'紅巴士直達','gold')):'<p class="sub">委託完成　·　$18 已入帳</p>')+full('journal','其他委託',''))
 }
 function guide(bus=false){
  const c=ny(),iso=engine.room
  const links=ids=>'<div class="grid">'+ids.map(id=>btn((bus?'jump:':'spot:')+id,(c.done.includes(id)?'✓ ':'')+(labels[id]||localNames[id]),'site'+(errands.some(q=>stop(next(q))===id)?' taskSite':''))).join('')+'</div>'
  if(iso&&!bus&&roomProps[iso]){
   modal('room',roomNames[iso],'MAIN STREET　/　$'+c.cash,'compass',
    households.occupants()+links([...roomProps[iso],'exit'])+full('people','街坊作息','')+full('journal','居民委託','gold')+full('bus','搭紅巴士去別處',''))
   return
  }
  modal('list',bus?'環島紅巴士':'羅斯福島',bus?'RED BUS　/　免費搭乘':'ROOSEVELT ISLAND　/　$'+c.cash,bus?'map':'compass',
   (bus?'':full('people','街坊的一天　·　查看作息與位置'))+
   row(btn('journal','居民委託','main'),bus?btn('event:redbus','環島遊覽','gold'):btn('bus','搭紅巴士','gold'))+
   '<p class="sub">'+(bus?'選一站直接下車，或坐一圈看看全島。':'點地名步行前往，金色菱形標出委託的下一站。')+'</p>'+
   '<section class="riStops">'+stops.map(([title,ids])=>'<h3>'+title+'</h3>'+links(ids)).join('')+'</section>'+
   households.streets(bus)+(bus?'':row(btn('capture','採集聲音'),btn('map','紐約地圖'))),true)
 }
 function travel(id,jump=false){
  close()
  const door=doorFor(id)
  if(engine.room&&doors[door]!==engine.room&&!engine.targets.some(a=>a.id===id))engine.leave()
  if(door&&!engine.room){
   if(jump){engine.jump(door);stamp(ny(),door);engine.enter(door)}
   else{refresh(false);engine.go(door,{inside:id});return}
  }
  refresh(false)
  if(jump){
   stamp(ny(),'redbus');engine.jump(id);refresh();sound.play('train')
   if(entrances.includes(id)||door||atStep(ny(),id))visit(id)
   else toast('已抵達　·　'+labels[id],'map')
  }else engine.go(id)
 }
 function visit(id,meta){
  if(id==='exit'){close();engine.leave();refresh(false);return true}
  if(entrances.includes(id)){
   stamp(ny(),id);close();engine.enter(id);refresh();sound.play('open')
   if(meta?.inside)engine.go(meta.inside)
   else toast(roomNames[doors[id]],'compass',1450)
   return true
  }
  if(id==='islandMap'){stamp(ny(),id);refresh();guide();return true}
  if(id==='redbus'){
   modal('bus','環島紅巴士','RED BUS　/　免費搭乘','map','<p>從纜車廣場出發，經過主街和北岸燈塔，沿河岸回到南端的白色石階。</p>'+full('event:redbus','搭紅巴士遊島')+full('bus','選一站下車','gold'))
   return true
  }
  const q=atStep(ny(),id)
  if(q&&!meta?.regular){
   const i=progress(ny(),q),[,act,line,choices]=q.steps[i]
   modal('help',act,q.name+'　/　'+(i+1)+' OF 4',q.owner,'<p>'+line+'</p>'+
     (choices?choices.map((t,n)=>full('step:'+id+':'+n,t)).join(''):full('step:'+id,act))+
     full('regular:'+id,'先看看這裡',''))
   return true
  }
  if(localNames[id]&&id!=='cat'){
   const q=errands.find(q=>q.owner===id)
   modal('talk',name(id)+'　♥ '+state().bonds[id],roomNames[engine.room]||labels[engine.room]||'羅斯福島',id,'<p>'+(next(q)?q.intro:q.end)+'</p>'+full('quest:'+q.id,q.name+'　'+progress(ny(),q)+'/4','gold')+full('talk:'+id,'聊一會兒　♥ +1')+full('profile:'+id,'看看今天的作息',''))
   return true
  }
  const item=placesRI[id]
  if(!item)return false
  const [title,text,action,kind]=item
  modal('site',title,(roomNames[engine.room]||'羅斯福島')+'　/　$'+ny().cash,kind==='shop'?'basket':kind==='meal'?'tomato':kind==='sound'?'radio':'book',
   '<p>'+text+'</p>'+full('local:'+id,kind==='mint'&&ny().done.includes(id)?'替菜園澆水':action)+full('journal','居民委託',''))
  return true
 }
 function command(op,a,b){
  const c=ny(),s=state(),q=errands.find(q=>q.id===a)
  if(op==='allStories'){directory();return true}
  if(op==='whereStory'){
   if(a==='island')tourMap(a)
   else story(a)
   return true
  }
  if(op==='journal'){journal();return true}
  if(op==='claim'){
   if(claim(c)){refresh();sound.play('reward');story(c.here)}
   return true
  }
  if(c.here!=='island')return false
  switch(op){
   case 'list':guide();break
   case 'bus':guide(true);break
   case 'leave':visit('exit');break
   case 'jump':travel(a,true);break
   case 'quest':quest(q);break
   case 'follow':case 'rideQuest':if(next(q))travel(next(q),op==='rideQuest');break
   case 'regular':tour(a,{regular:true});break
   case 'step':{
    const job=atStep(c,a)
    if(!job||!engine.targets.some(v=>v.id===a))break
    const i=progress(c,job),step=job.steps[i]
    if(!advanceErrand(c,a,b===undefined?undefined:Number(b))){
     modal('retry','再試一次',job.name,job.owner,'<p>'+step[5]+'</p>'+full('again:'+a,'再試一次'));break
    }
    stamp(c,a);tick(s,10)
    if(a==='lighthouse')s.time=1140
    if(a==='cherry')c.scenery=0
    if(a==='radioRI')api.playSample('island')
    const finished=!next(job)
    if(finished)s.bonds[job.owner]++
    refresh();sound.play(finished?'reward':'heart')
    if(finished)engine.partyFor(3)
    quest(job);break
   }
   case 'local':{
    const kind=placesRI[a][3],cost=kind==='shop'?4:kind==='meal'?6:0
    if(c.cash<cost){
     modal('cost','零錢不夠','MAIN STREET　/　$'+c.cash,'basket','<p>這份需要 $'+cost+'。你可以接居民委託，或先去報社值班。</p>'+full('journal','居民委託')+full('press','前往報社','gold'))
     break
    }
    let msg=labels[a]+'　✓'
    c.cash-=cost
    if(kind==='shop'){s.bag.berry++;msg='草莓 ＋1　·　$4'}
    if(kind==='meal'){s.bag.tomato++;s.bonds.theo++;msg='番茄 ＋1　·　里奧 ♥ +1'}
    if(kind==='mint'&&!c.done.includes(a)){s.bag.mint++;msg='薄荷 ＋1'}
    if(kind==='mina'||kind==='theo'){s.bonds[kind]++;msg=name(kind)+'　♥ +1'}
    const first=stamp(c,a)
    tick(s,10);close();refresh()
    if(kind==='sound')api.playSample('island')
    else sound.play('reward')
    toast(msg+(first?'　＋$3':''),'basket');break
   }
   default:return false
  }
  return true
 }
 return {journal,guide,visit,command,label}
}

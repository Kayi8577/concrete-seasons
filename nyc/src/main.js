import {visitorArt} from './visitorArt.js'
import {residents} from './neighborhoods.js'
import {preparePortraits} from './sheets.js'
import {renderTape} from './mixtape.js'
import {art as oldArt} from './art.js'
import {nyArt} from './nyArt.js'
import {streetSound} from './streetAudio.js'
import {makeTown} from './town.js'
import {adoptResidents} from './lives.js'
import {syncFarmDay} from './visits.js'
import {storeKey,loadCity,writeCity} from './cityStorage.js'
import {dayName,cityDay} from './letters.js'
import {resolveCommissions} from './commissions.js'
import {seasons as birthdaySeasons,petKinds,defaultAppearance,birthdayDue,celebrateBirthday,careForPet} from './identity.js'
import {citySeason,ensureCity,ensureIntro,labels,sounds,places,localNames} from './atlas.js'
const art=id=>nyArt(id)||oldArt(id)
import {RadioAudio} from './audio.js'
import {musicCue} from './musicScore.js'
import {eventOn} from './festivals.js'
import {walk} from './walk.js'
import {fresh,valid,episodes,seasons,crops,people,names,goal,complete,missing,deliver,tick,tend,rest,broadcast} from './story.js'

const $=id=>document.getElementById(id)
const icons={
 next:'<path d="m9 5 7 7-7 7"/>',
 plus:'<path d="M12 4v16M4 12h16"/>',
 minus:'<path d="M4 12h16"/>',
 close:'<path d="m5 5 14 14M5 19 19 5"/>',
 sound:'<path d="M3 9h4l6-5v16l-6-5H3zM17 9q3 3 0 6M20 5q6 7 0 14"/>',
 mute:'<path d="M3 9h4l6-5v16l-6-5H3zM17 10l5 5m0-5-5 5"/>',
 menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',
 left:'<path d="M5 5v6h6M5 10a8 8 0 1 1 1 7"/>',
 right:'<path d="M19 5v6h-6M19 10a8 8 0 1 0-1 7"/>',
 play:'<path d="m7 4 12 8-12 8z" fill="currentColor"/>'
}
const guestArt=(id,mood='calm')=>id?.startsWith('guest-')&&visitorArt[id.slice(6)+(mood==='calm'?'':'_'+mood)]
const face=(id,mood='calm',size=104)=>'<img class="portrait" data-person="'+id+'" data-mood="'+mood+'" alt="" src="'+(guestArt(id,mood)||engine.portrait(id,mood,size))+'">'
const icon=id=>guestArt(id)||residents[id]||['mina','theo','jun'].includes(id)?face(id):icons[id]?'<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5" fill="none" stroke-linecap="round" stroke-linejoin="round">'+icons[id]+'</svg>':art(id)
const button=(op,text,style='',disabled=false)=>'<button class="btn '+style+'" data-do="'+op+'" '+(disabled?'disabled':'')+'>'+text+'</button>'
const row=(...items)=>'<div class="row">'+items.join('')+'</div>'
const pad=n=>String(n).padStart(2,'0')
const time=mins=>pad(Math.floor(mins/60))+':'+pad(mins%60)
const tag=(op,what,label)=>'<button aria-label="'+label+'" title="'+label+'" class="round" data-do="'+op+'">'+icon(what)+'</button>'
const waves='<span class="waves">'+[8,15,9,22,13,18,7].map((n,i)=>'<i style="--h:'+n+'px;--delay:-'+i*.23+'s"></i>').join('')+'</span>'
const prefsKey=storeKey+'.audio'
const sound=new RadioAudio()
let s=fresh(),quiet=false,storageError=false,recovered=false,wasInvalid=false
const host=window.harborLink
const exitLabel=host?.playing?'回到農場 · Harbor Point':'回到主畫面 · Main menu'
let unsaved=false
try{
 const pref=localStorage.getItem(prefsKey)
 quiet=pref===null?!!host?.quiet:pref==='off'
}catch{}
({state:s,recovered,wasInvalid,storageError}=loadCity(host,()=>localStorage,valid,s))
if(host&&wasInvalid&&!recovered)throw Error('invalid city save')
function syncCalendar(){
 const first=!s.ny
 ensureCity(s)
 if(!first)ensureIntro(s.ny)
 s.ny.townSeed??=first?1+Math.floor(Math.random()*1000000):61
 if(host?.linked)syncFarmDay(s.ny,host.farmDay)
 resolveCommissions(s.ny)
 adoptResidents(s.ny)
}
syncCalendar()
if(host?.linked&&!host.data&&!recovered){
 s.ny.scenery=host.season??null
 if(host.harvest)s.bag.tomato=1
}
let tipToken,trackTimer,wakeTimer
let photo=false,current='',modalMusic=null,seed=null,tool='hand',request=goal(s),playback=0,mix=[],choice=0,locked=false
const tools=['hand','seeds','can','basket','radio'],toolNames=['互動','種子','澆水壺','收成籃','屋頂電台']
const ep=()=>episodes[s.season]
const date=()=>s.ny.here!=='roof'&&s.ny.cityDay?dayName(cityDay(s.ny)).split('　')[1]:seasons[citySeason(s)]+'季　'+pad(s.day)+' 日'
const sfx=name=>sound.play(name)
const busy=()=>!!current||locked
const engine=walk($('world'),{
 state:()=>s,busy,interact,sfx,pin:()=>town.away()?null:request.target,update:dt=>town.update(dt),
 marker:p=>{
  const pin=$('pin')
  pin.hidden=!p||p.x<18||p.x>innerWidth-18||p.y<61||p.y>innerHeight-48||busy()||photo||engine.locked||engine.moving
  if(!pin.hidden){pin.style.left=p.x+'px';pin.style.top=p.y+'px'}
 },
 hover:(id,x,y)=>{
  const el=$('hover')
  if(!id||busy()||id==='near'){
   el.style.opacity=0
   if(id==='near')toast('走近一點，或直接點選目標')
   return
  }
  el.textContent=targetName(id)
  el.style.opacity=1
  el.style.transform='translate('+Math.max(6,Math.min(innerWidth-el.offsetWidth-8,x+12))+'px,'+Math.max(6,y-49)+'px)'
 }
})
engine.setPlayerLook(s.ny.intro.appearance)
engine.setCompanion(s.ny.home.petOut?s.ny.intro.pet.kind:'none')
const draftIntro=()=>structuredClone(s.ny.intro)
let introDraft=draftIntro(),introStep=0,introReplay=false
const escapeText=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
function opening(step=0){
 if(s.ny.intro.done&&!introReplay)return
 introStep=step
 const artKey=step===6?'mina':'tram'
 const title=['你的紐約，從這班車開始','先認識你自己','穿出自己的樣子','你的生日','帶誰一起探索？','為什麼來到這裡？','第一天，慢慢來'][step]
 const caption='CONCRETE SEASONS　/　序章 '+(step+1)+' / 7'
 let content=''
 if(step===0)content='<p>纜車離開曼哈頓，東河在腳下展開。你帶著一只行李箱，來到羅斯福島。'+(introReplay?'你的生日、外貌和旅伴都可以在這裡調整，原本的進度會保留。':'街坊還不認識你；從你自己的選擇開始。')+'</p>'+button('intro:next','抵達羅斯福島　▸','full main')+(introReplay?button('intro:cancel','返回遊戲','full'):'')
 if(step===1)content='<p>街坊要怎麼稱呼你？名字會留在這份存檔裡。</p><label class="starterLabel" for="starterName">你的名字</label><input id="starterName" class="starterName" maxlength="16" autocomplete="nickname" value="'+escapeText(introDraft.name)+'" placeholder="例如：小夏">'+row(button('intro:back','返回'),button('intro:name','下一步　▸','main'))
 if(step===2)content='<p>膚色、髮色和外套可各自選擇。角色會在街上即時換裝。</p>'+
  [['skin','膚色',['暖白','蜜糖','深棕']],['hair','髮色',['栗棕','烏黑','亞麻']],['coat','外套',['暖黃','湖藍','莓粉']]].map(([part,label,options])=>'<div class="identityGroup"><b>'+label+'</b><div class="starterLooks">'+options.map((name,i)=>button('intro:'+part+':'+i,'<i class="identitySwatch '+part+i+'"></i>'+name,introDraft.appearance[part]===i?'chosen':'' )).join('')+'</div></div>').join('')+row(button('intro:back','返回'),button('intro:next','下一步　▸','main'))
 if(step===3)content='<p>在生日那天，街坊會記得你，寵物也能陪你慶祝。</p><div class="identityGroup"><b>季節</b><div class="starterLooks">'+birthdaySeasons.map((name,i)=>button('intro:season:'+i,name,introDraft.birthday.season===i?'chosen':'' )).join('')+'</div></div><label class="starterLabel" for="birthdayDay">日期　1–30 日</label><select id="birthdayDay" class="starterName">'+Array.from({length:30},(_,i)=>'<option value="'+(i+1)+'" '+(introDraft.birthday.day===i+1?'selected':'')+'>'+(i+1)+' 日</option>').join('')+'</select>'+row(button('intro:back','返回'),button('intro:birthday','下一步　▸','main'))
 if(step===4)content='<p>貓或狗平常會待在家；想一起散步時，可以邀牠出門。之後仍能在角色設定裡更改。</p><div class="starterLooks">'+['暫時不養','貓','狗'].map((name,i)=>button('intro:pet:'+petKinds[i],name,introDraft.pet.kind===petKinds[i]?'chosen':'' )).join('')+'</div>'+(introDraft.pet.kind!=='none'?'<label class="starterLabel" for="petName">牠的名字</label><input id="petName" class="starterName" maxlength="16" value="'+escapeText(introDraft.pet.name)+'" placeholder="例如：豆豆">':'')+row(button('intro:back','返回'),button('intro:petNext','下一步　▸','main'))
 if(step===5)content='<p>每個人在這座城都有自己的理由。你想從哪個心情開始？</p><div class="responses">'+[
  ['newStart','重新開始','搬來這裡，試著在城市裡安一個家。'],
  ['sound','收集城市的聲音','沿著纜車、渡輪和地鐵，替電台找故事。'],
  ['family','靠近想念的人','想和遠方的人重新聯繫，也認識新朋友。']
 ].map(([id,label,desc])=>button('intro:motive:'+id,'<b>'+label+'</b><small>'+desc+'</small>','starterMotive '+(introDraft.motive===id?'chosen':''))).join('')+'</div>'+row(button('intro:back','返回'),button('intro:next','繼續　▸','main'))
 if(step===6)content='<p>纜車抵達後，你先走進羅斯福島上的小公寓。把行李放好、看看窗外，再決定今天要去哪裡。街坊還不認識你。</p><p class="sub">'+escapeText(introDraft.name||'旅人')+'　·　'+birthdaySeasons[introDraft.birthday.season]+introDraft.birthday.day+' 日生日　·　'+(introDraft.pet.kind==='none'?'獨自出發':escapeText(introDraft.pet.name)+'在家等你')+'</p>'+row(button('intro:back','返回'),button('intro:finish',introReplay?'儲存角色設定':'開始第一天　▸','main'))
 modal('intro',title,caption,artKey,content,true)
}
function introCommand(arg,extra){
 if(arg==='cancel'&&introReplay){introReplay=false;engine.setPlayerLook(s.ny.intro.appearance);engine.setCompanion(s.ny.home.petOut?s.ny.intro.pet.kind:'none');close();return}
 if(arg==='name'&&introStep===1){const name=$('starterName')?.value.trim().replace(/\s+/g,' ').slice(0,16);if(!name){$('starterName')?.focus();return}introDraft.name=name;opening(2);return}
 if(['skin','hair','coat'].includes(arg)&&introStep===2&&[0,1,2].includes(Number(extra))){introDraft.appearance[arg]=Number(extra);introDraft.look=introDraft.appearance.coat;engine.setPlayerLook(introDraft.appearance);opening(2);return}
 if(arg==='look'&&introStep===2&&[0,1,2].includes(Number(extra))){introDraft.look=Number(extra);introDraft.appearance=defaultAppearance(introDraft.look);engine.setPlayerLook(introDraft.appearance);opening(2);return}
 if(arg==='season'&&introStep===3&&[0,1,2,3].includes(Number(extra))){introDraft.birthday.season=Number(extra);introDraft.birthdayYears=[];opening(3);return}
 if(arg==='birthday'&&introStep===3){introDraft.birthday.day=Number($('birthdayDay')?.value);introDraft.birthdayYears=[];opening(4);return}
 if(arg==='pet'&&introStep===4&&petKinds.includes(extra)){introDraft.pet={kind:extra,name:extra==='none'?'':introDraft.pet.kind===extra?introDraft.pet.name:'',bond:introDraft.pet.kind===extra?introDraft.pet.bond:0,lastCareDay:introDraft.pet.kind===extra?introDraft.pet.lastCareDay:0};engine.setCompanion('none');opening(4);return}
 if(arg==='petNext'&&introStep===4){if(introDraft.pet.kind!=='none'){const name=$('petName')?.value.trim().replace(/\s+/g,' ').slice(0,16);if(!name){$('petName')?.focus();return}introDraft.pet.name=name}opening(5);return}
 if(arg==='motive'&&introStep===5){introDraft.motive=extra;opening(5);return}
 if(arg==='back'){opening(Math.max(0,introStep-1));return}
 if(arg==='next'&&introStep===5&&!introDraft.motive)return
 if(arg==='next'){opening(Math.min(6,introStep+1));return}
 if(arg==='finish'&&introStep===6){s.ny.intro={...introDraft,details:true,done:true,met:s.ny.intro.met};if(introDraft.pet.kind==='none')s.ny.home.petOut=false;engine.setCompanion(s.ny.home.petOut?introDraft.pet.kind:'none');if(!introReplay&&s.ny.here==='island'){s.ny.home.inside=true;engine.enter('homeDoor')}introReplay=false;close();refresh();toast('歡迎回家，'+escapeText(introDraft.name),'mail',3800)}
}
const town=makeTown({state:()=>s,engine,modal,sound,button,icon,face,close,refresh,toast,row,art,busy,lock:v=>locked=v,
 playSample:id=>{streetSound(sound,id);playMelody(sounds[id],null,citySeason(s))}})
if(__QA__)window.Q={engine,state:()=>s,goal:()=>request,command,interact,sound,town,hud,refresh}
function targetName(id){
 if(['companioncat','dog'].includes(id))return s.ny.intro.pet.name
 if(labels[id])return labels[id]
 if(town.away()&&s.ny.here==='manhattan'&&id==='cat')return '雜貨店的貓'
 if(localNames[id])return localNames[id]
 if(id.startsWith('bed')){
  const p=s.plots[+id.slice(3)]
  return p.crop?crops[p.crop]+' · '+['','需要澆水','還有 '+p.left+' 分鐘','可以採收'][p.stage]:'種植床 · 播種'
 }
 if(id.startsWith('decor')){let i=+id.slice(-1);return episodes[i].gifts[s.tracks[i].choice]}
 return people[id]?.name||({studio:'屋頂電台',rest:'休息',picnic:'野餐桌',barrel:'雨水桶'})[id]
}
function updateFrequency(){
 const playing=!quiet&&sound.enabled
 $('frequency').className=playing?'':'mute'
 $('frequency').innerHTML=icon(playing?'sound':'mute')+'<b>FM 88.6</b>'+waves
 $('frequency').setAttribute('aria-pressed',String(playing))
 $('frequency').setAttribute('aria-label',playing?'關閉音樂與音效':'開啟音樂與音效')
 $('frequency').title=playing?'關閉音樂與音效':'點一下開啟音樂與音效'
}
function hud(){
 request=goal(s)
 const season=citySeason(s),wet=season===s.season?s.rain:season===3||s.day%3===2
 const weather=wet?season===3?'snow':'rain':s.time>=1080?'moon':'sun'
 $('clock').innerHTML=art(weather)+'<div><b>'+date()+'</b><strong>'+time(s.time)+'</strong></div>'
 $('goal').innerHTML=art(request.icon)+request.label+icon('next')
 $('pin').innerHTML=art(request.icon)
 $('pin').setAttribute('aria-label',request.label)
 const back=host?'<button class="round cityBack" data-do="exitCity" aria-label="'+exitLabel+'" title="'+exitLabel+'"><svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M12 8 4 16l8 8M5 16h21M21 6h7v20h-7"/></svg><span>Back</span></button>':''
 $('tr').innerHTML=back+tag('photo','camera','拍照')+(s.ny.intro.pet.kind!=='none'?'<button class="round petButton" data-do="companion" aria-label="照顧寵物" title="照顧寵物">'+(s.ny.intro.pet.kind==='cat'?'🐈':'🐕')+'</button>':'')+(town.away()?tag('ny:passport','passport','紐約採訪護照'):tag('journal','book','四季手帳'))+tag('menu','menu','選單')
 $('rest').innerHTML=icon('moon')+(town.away()?'時光':'休息')
 updateFrequency()
 town.renderHUD()
 syncBar()
}
function syncBar(){
 if(town.away()){town.tools();return}
 const total=Object.values(s.bag).reduce((a,b)=>a+b,0)
 $('bar').innerHTML=tools.map((id,i)=>'<button class="slot '+(tool===id?'active':'')+'" data-do="tool:'+id+'" aria-label="'+toolNames[i]+'" title="'+toolNames[i]+'  ['+(i+1)+']"><span class="num">'+(i+1)+'</span>'+art(id==='seeds'&&seed?seed:id)+(id==='basket'&&total?'<b class="count">'+total+'</b>':'')+'</button>').join('')
}
function toast(msg,which='',duration=2450){
 clearTimeout(tipToken)
 $('tip').innerHTML=(which?art(which):'')+msg
 tipToken=setTimeout(()=>$('tip').replaceChildren(),duration)
}
function float(id,label,which){
 const p=engine.project(id),item=document.createElement('span')
 if(!p)return
 item.className='float';item.innerHTML=art(which)+label
 item.style.left=p.x+'px';item.style.top=p.y+'px'
 $('hud').appendChild(item);setTimeout(()=>item.remove(),1520)
}
function refresh(save=true){
 resolveCommissions(s.ny)
 engine.sync();hud()
 sound.scene({season:citySeason(s),period:s.time<720?0:s.time<1040?1:2,rain:s.rain&&s.season!==3,voices:s.tracks.length})
 sound.setCue(current?modalMusic:streetMusic())
 if(save)saveCity()
 if(!current&&birthdayDue(s.ny,cityDay(s.ny)))setTimeout(()=>{if(!current&&birthdayDue(s.ny,cityDay(s.ny)))birthdayPanel()},60)
}
function birthdayPanel(){
 const pet=s.ny.intro.pet
 modal('birthday','今天是你的生日','紐約日曆　/　'+birthdaySeasons[s.ny.intro.birthday.season]+s.ny.intro.birthday.day+' 日','gift','<p>這座城記得你的生日。街坊準備了一張卡片；'+(pet.kind==='none'?'你也可以出門走走，替自己慶祝。':escapeText(pet.name)+'在門口等你一起散步。')+'</p>'+button('birthday:neighbors','收下街坊的卡片　·　+$8','full main')+(pet.kind!=='none'?button('birthday:pet','和'+escapeText(pet.name)+'過生日　·　羈絆 +2','full'):''))
}
function companionPanel(){
 const pet=s.ny.intro.pet
 if(pet.kind==='none')return
 town.command('homePet')
}
function streetMusic(){
 if(!town.away())return null
 const festival=eventOn(cityDay(s.ny))
 return musicCue({district:s.ny.here,festival:festival?.district===s.ny.here?festival.key:null})
}
let savedAt=s.time
function saveCity(){
 if(writeCity(host,()=>localStorage,s,valid)){
  savedAt=s.time
  if(!host)storageError=false
 }else{storageError=true;toast('無法存檔，請在選單匯出進度','book',5200)}
}
// Checkpoint elapsed street time before the browser suspends this tab.
document.addEventListener('visibilitychange',()=>{
 if(document.hidden&&town.away()&&savedAt!==s.time&&!storageError&&!unsaved)saveCity()
})
function stopPlayback(){
 clearTimeout(trackTimer);playback++
 for(const el of document.querySelectorAll('.lit'))el.classList.remove('lit')
}
function close(){
 if(current==='intro'&&!s.ny.intro.done)return
 stopPlayback()
 current='';$('hud').inert=false;$('layer').hidden=true;$('card').replaceChildren()
 modalMusic=null;sound.setCue(streetMusic())
}
function modal(id,title,caption,artwork,content,wide=false,mood,cue){
 stopPlayback();engine.stop();$('hover').style.opacity=0
 current=id;$('hud').inert=true;$('layer').hidden=false
 const card=$('card');card.className=wide?'wide':''
 card.dataset.dialog=id
 const character=artwork!=='cat'&&(people[artwork]||residents[artwork]||guestArt(artwork))
 const speaking=character&&['friend','talk','neighbor','scene','reply','visitLine','phone','outCall','planMemory','lifeScene','townScene','festScene','festMemory','festInvite','festFinish','festRead','festAnswered'].includes(id)
 modalMusic=cue||((speaking&&town.away()&&!id.startsWith('fest'))?musicCue({mood:mood||'calm'}):streetMusic())
 sound.setCue(modalMusic)
 $('layer').classList.toggle('listening',!!speaking)
 if(speaking)card.classList.add('conversation','speech')
 else if(id==='plan')card.classList.add('conversation')
 const illustration=character?face(artwork,mood||(id==='reply'?'happy':'calm'),speaking||id==='plan'?320:144):artwork?icon(artwork):''
 card.innerHTML='<button class="exit" data-do="close" aria-label="關閉">'+icon('close')+'</button><header>'+illustration+'<div><div class="eyebrow">'+caption+'</div><h2 id="heading">'+title+'</h2></div></header>'+content
 card.scrollTop=0
}
function need(){
 return '<div class="need">'+Object.entries(ep().need).map(([id,n])=>'<span class="'+(s.bag[id]>=n?'ok':'')+'">'+art(id)+crops[id]+' '+s.bag[id]+' / '+n+'</span>').join('')+'</div>'
}
function showSeeds(i=-1){
 const want=missing(s)
 modal('seeds','想種什麼？','種子箱　/　四季都可種植','seeds','<div class="grid">'+names.map(id=>button('seed:'+id+':'+i,art(id)+crops[id]+(want.includes(id)&&!complete(s)&&!s.delivered?' · 委託':''),'big '+(seed===id?'chosen':''))).join('')+'</div><p class="sub">種子免費。播種後澆一次水，一小時後就能採收。下雨時會自動澆水。</p>')
}
function inventory(){
 modal('bag','收成籃','累計採收　'+s.harvests+' 份','basket','<div class="grid">'+names.map(id=>'<div class="entry">'+art(id)+'<div>'+crops[id]+' × '+s.bag[id]+'</div></div>').join('')+'</div><h3>本季節目 · '+ep().name+'</h3>'+
 (!complete(s)&&!s.delivered?need():'<p class="sub">本季的材料已經送達。</p>')+button('goal',request.label,'full main')+button('picnic','去野餐桌','full'))
}
function journal(){
 let entries=episodes.map((e,i)=>{
  const done=s.tracks[i]
  return '<div class="entry">'+art(done?'vinyl':i===s.season?'radio':'mail')+'<div>'+seasons[i]+'　'+e.name+'<small>'+(done?e.gifts[done.choice]:i===s.season?request.label:'尚未開播')+'</small></div>'+(done?button('record:'+i,'回放'):i===s.season?button(town.away()?'ny:home':'goal','前往'):'')+'</div>'
 }).join('')
 modal('journal','四季手帳','HARBOR POINT　/　第 '+s.year+' 年','book',entries+'<h3>街坊情誼</h3><div class="need">'+Object.keys(s.bonds).map(id=>'<span>'+icon(id)+people[id].name+'　♥ '+s.bonds[id]+'</span>').join('')+'</div><p class="sub">橘子讓你摸了 '+s.pet+' 次。'+(s.tracks.length?'屋頂樂團已加入 '+s.tracks.length+' 層伴奏。':'錄下第一首片頭曲，為配樂加一層伴奏。')+'</p>'+(town.away()?button('ny:home','回屋頂','full'):button('bag','查看收成籃','full'))+(s.tracks.length?button('tape:all',art('vinyl')+'下載合輯 · WAV','full main'):''))
}
function needFriend(id){
 const p=people[id],e=ep(),main=id===e.host&&!complete(s)&&!s.delivered
 const level=s.bonds[id],line=p.lines[Math.min(level,p.lines.length-1)]
 const fav=p.favorite
 modal('friend',p.name+'　♥ '+level,'屋頂通話　·　'+p.role,id,
  '<p>'+(main?e.ask:line)+'</p>'+(main?need()+button(missing(s).length?'goal':'deliver',missing(s).length?request.label:'把材料交給'+p.name,'full main'):'')+
  (!main||missing(s).length?row(button('chat:'+id,'聊一會兒'),button('gift:'+id,art(fav)+'送'+crops[fav],'',s.bag[fav]<1)):''))
}
function deliverNow(){
 if(!deliver(s))return
 refresh();sfx('heart')
 modal('reply',people[ep().host].name,ep().name,ep().host,'<p>'+ep().reply+'</p>'+button('goal','去屋頂電台','full main'))
}
function social(id,gift){
 const p=people[id],f=p.favorite
 if(gift&&s.bag[f]<1)return
 if(gift)s.bag[f]--
 s.bonds[id]+=gift?2:1;tick(s,30)
 close();refresh();sfx('heart');engine.animate('wave',null,id)
 float(id,gift?'♥ +2':'♥ +1',gift?f:'mail')
 toast(gift?p.name+'收下了'+crops[f]:p.lines[Math.min(3,s.bonds[id])],'',3900)
}
function restPanel(){
 const done=complete(s)
 modal('rest','歇一會兒',date()+'　'+time(s.time),'moon','<p class="sub">'+(done?'節目已播出。可以多留幾天，也可以帶著收成和手帳前往下一季。':'睡醒後仍是本季。屋頂上的作物都會保留，澆過水的就能收成。')+'</p><div class="list">'+
  (done?button('advance',s.season===3?'迎接新的一年':'前往'+seasons[s.season+1]+'季','main'):'')+
  button('tomorrow','睡到明天早上',done?'':'main')+
  button('hour','坐一小時','',s.time>=1260)+button('dusk','等到日落','',s.time>=1050)+'</div>')
}
function picnic(){
 const stock=names.filter(c=>s.bag[c]).length
 modal('picnic','今天的屋頂餐桌','一起吃，味道更好','basket','<p>挑兩種不同的收成各一份，請大家來吃野餐。三位鄰居都會來，還有一隻貓。</p><div class="need">'+names.map(id=>'<span>'+art(id)+s.bag[id]+'</span>').join('')+'</div>'+button('share',stock>=2?'分享'+names.filter(c=>s.bag[c]).slice(0,2).map(c=>crops[c]).join('和'):'還需要兩種收成','full main',stock<2))
}
function skip(next){
 close();locked=true;engine.stop();sfx('sleep')
 rest(s,next);refresh();engine.reset()
 $('curtain').innerHTML='<div><strong>'+seasons[s.season]+'季　'+pad(s.day)+' 日</strong><br>'+ep().name+'</div>'
 $('curtain').hidden=false
 clearTimeout(wakeTimer)
 wakeTimer=setTimeout(()=>{$('curtain').hidden=true;locked=false;toast(s.rain?(s.season===3?'下雪了，作物仍要澆水':'早晨的雨替你澆了水'):ep().name,s.rain?s.season===3?'snow':'rain':'sun')},1060)
}
function farm(i,meta={}){
 const p=s.plots[i],id='bed'+i
 if(!meta.smart&&tool==='can'&&p.stage!==1){
  toast(['先播種，再澆水','','已經澆過水了','熟了！用手就能採收'][p.stage],'can');return
 }
 if(!meta.smart&&tool==='seeds'&&p.stage!==0){toast('這裡已經種了'+crops[p.crop]+'，試試空的種植床','seeds');return}
 const chosen=meta.seed||seed
 if(p.stage===0&&!chosen){showSeeds(i);return}
 const crop=p.crop||chosen,stage=p.stage
 engine.animate(['dig','water','wave','pick'][stage],()=>{
  const key=tend(s,i,crop)
  if(!key)return
  if(key==='harvest'){float(id,'+1',crop);sfx('harvest');toast(crops[crop]+'已放進收成籃',crop)}
  if(key==='water'){toast('澆好水了。再點一次可等到成熟','can');sfx(key)}
  if(key==='plant'){toast('種下了'+crops[crop]+(s.plots[i].stage===2?'，雨水會照顧它':'，點一下幼苗澆水'),crop);sfx(key)}
  if(key==='wait'){toast(crops[crop]+'成熟了！',crop);sfx('reward')}
  seed=null;tool='hand';refresh()
 },id)
 if(stage===1)sfx('water')
}
function interact(id,meta){
 if(town.away()){sfx('open');town.visit(id,meta);return}
 if(id.startsWith('bed')){farm(+id.slice(3),meta);return}
 if(id.startsWith('decor')){record(+id.slice(-1));return}
 if(id==='cat'){
  engine.animate('pet',()=>{s.pet++;tick(s,10);refresh();sfx('cat');float('cat','♥','cat')
   toast(['橘子蹭了蹭你的鞋。','橘子的小馬達開動了。','橘子把爪子搭在你的膝蓋上。'][(s.pet-1)%3],'cat')},'cat');return
 }
 sfx('open')
 if(people[id])needFriend(id)
 if(id==='studio')radio()
 if(id==='rest')restPanel()
 if(id==='picnic')picnic()
 if(id==='barrel'){
  const n=s.plots.filter(p=>p.stage===1).length
  modal('barrel','雨水桶','社區農園','can','<p>需要澆水的種植床有 '+n+' 格。可以打開滴灌，一次澆完。</p>'+button('irrigate','打開滴灌','full main',!n))
 }
}
function score(){
 return mix.map((n,i)=>'<div class="step">'+[5,4,3,2,1,0].map(j=>'<button class="'+(n===j?'on':'')+'" aria-label="第 '+(i+1)+' 拍，第 '+(j+1)+' 音" aria-pressed="'+(n===j)+'" data-do="note:'+i+':'+j+'"></button>').join('')+'</div>').join('')
}
function options(){
 return ep().gifts.map((name,j)=>button('choose:'+j,(j===choice?'✓　':'')+name,j===choice?'chosen':'')).join('')
}
function radio(){
 const e=ep()
 if(!s.delivered&&!complete(s)){
  modal('brief',e.name,'FM 88.6　/　'+seasons[s.season]+'季徵集','radio','<p>「'+e.ask+'」</p><p class="sub">來自'+people[e.host].name+'的留言</p>'+need()+button('goal',request.label,'main full'))
  return
 }
 mix=(s.tracks[s.season]?.notes||e.seed).slice()
 choice=s.tracks[s.season]?.choice??0
 modal('mix',e.name,'FM 88.6　/　第 '+pad(s.season+1)+' 首','radio',
 '<div class="plate"><div class="subline">8 BEAT　/　片頭曲 '+waves+'</div><div id="score">'+score()+'</div>'+row(button('listen','▶　試聽','gold'),button('random','靈感'),button('original','原曲'))+'</div>'+
 (quiet?button('audio','開啟聲音','full unmute'):'')+'<p class="sub">每一欄是一拍。點選格子改音高，越上面越高。</p>'+(s.ny.records.length?'<details id="samples"><summary>取用紐約採音　'+s.ny.records.length+' 首</summary><div class="grid">'+s.ny.records.map(id=>button('sample:'+id,places[id][0])).join('')+'</div></details>':'')+'<h3>選一件聽眾回禮，留在屋頂</h3><div id="choices" class="row">'+options()+'</div>'+button('broadcast',complete(s)?'重播並更新曲目':'開播','main full'),true)
}
function playMelody(notes,then,season=s.season){
 stopPlayback()
 const index=playback
 let n=0
 function play(){
  if(index!==playback)return
  const columns=document.querySelectorAll('.step')
  for(const el of columns)el.classList.remove('lit')
  if(n===notes.length){then?.();return}
  columns[n]?.classList.add('lit')
  sound.note(notes[n],season);n++
  trackTimer=setTimeout(play,300)
 }
 play()
}
function onAir(){
 if(!broadcast(s,mix,choice))return
 close();refresh();engine.party();sfx('transmit');engine.resetCam()
 toast('正在播出　·　'+ep().name,'radio',2860)
 locked=true
 playMelody(mix,()=>{
  locked=false
  record(s.season,true)
 })
}
function record(i,just=false){
 const tr=s.tracks[i],e=episodes[i]
 if(!tr)return
 if(just)sfx('reward')
 const final=i===3&&just
 modal('record',e.name,final?'四季合輯完成　/　04 OF 04':'FM 88.6　/　'+seasons[i]+'季錄音','vinyl',
  '<p>'+e.line+'</p><div class="entry">'+art('mail')+'<div>'+e.gifts[tr.choice]+'<small>'+e.sign+'送給屋頂的禮物</small></div></div>'+
  (final?'<p class="sub">春天的第一顆番茄，換來了四段錄音。現在你可以繼續種菜、重編片頭曲，或從手帳回放這一年的故事。</p>':'')+
  row(button('replay:'+i,'▶　聽片頭曲'),button('tape:'+i,'下載單曲 · WAV'))+(quiet?button('audio','開啟聲音','full unmute'):'')+button('close',town.away()?'繼續探索':'回到屋頂','main full')+(just&&!final?button('advance','前往'+seasons[s.season+1]+'季','full gold'):''))
}
function menu(){
 const exit=host?button('exitCity',exitLabel,'main full'):''
 const help=host?.linked?'街區錄音及季度節目會存入同一份農場存檔。每個街區首次採音可得 $15，每季首次開播可得 $30。此處僅匯出紐約進度，完整存檔可在農場選單匯出。':'遊戲會自動儲存在這個瀏覽器。搬動檔案或更換裝置前，請先匯出進度。'
 modal('menu','Concrete Seasons','紐約漫遊　/　FM 88.6','radio',exit+'<div class="grid">'+
  button('ny:map','紐約地圖')+button('ny:passport','採訪護照')+button('help','玩法與操作')+button('audio',icon(!quiet&&sound.enabled?'sound':'mute')+(!quiet&&sound.enabled?'關閉音樂':'開啟音樂'))+
  button('resetCam','鏡頭復位')+button('photo','拍張照片')+button('reintro',s.ny.intro.details?'角色設定與序章':'補選生日、外貌與寵物')+button('export','匯出進度')+button('import','匯入進度')+
  '</div><p class="sub">'+(storageError?'瀏覽器未能寫入進度，請匯出存檔。':help)+'</p>'+button('reset','重新開始','full'))
}
function guidance(){
 modal('help','紐約的一天','CONCRETE SEASONS','hand','<p>點上方地名或按 M 打開地圖。點左上方「街區」選擇去處，點「街坊作息」查看每個人的行程，右下方月亮能切換季節和光線。點麥克風錄下城市的聲音，去時報廣場的報社交稿，回屋頂編曲。</p><p>在屋頂點種植床採收，空地可以播種。澆水後再點一下，就能等到作物成熟。四種作物全年可種，種子不限量。</p><p>把收成交給鄰居，再到電台編片頭曲。左上角的小任務會帶你走到目標。節目播出後，點月亮前往下一季。</p><p class="sub">點地面走路，拖曳平移鏡頭。也可用 WASD 或方向鍵移動，E 互動，數字 1–5 選工具，滑鼠滾輪縮放，0 復位，Esc 關閉。</p>'+button('close',town.away()?'繼續探索':'回到屋頂','main full'))
}
function download(url,filename){
 const a=document.createElement('a');a.href=url;a.download=filename;document.body.appendChild(a);a.click();a.remove()
}
function exportSong(which){
 const all=which==='all'
 const tracks=s.tracks.map((t,i)=>({...t,season:i})).filter(t=>all||t.season===+which)
 if(!tracks.length)return
 const url=URL.createObjectURL(renderTape(tracks))
 download(url,'Concrete-Seasons-'+(all?'Mixtape':pad(+which+1))+'-88.6.wav')
 setTimeout(()=>URL.revokeObjectURL(url),4000)
}
function exportSave(){
 const u=URL.createObjectURL(new Blob([JSON.stringify(s)],{type:'application/json'}))
 download(u,'Concrete-Seasons-'+s.year+'-'+(s.season+1)+'-'+s.day+'.json');setTimeout(()=>URL.revokeObjectURL(u),2000)
}
let incoming=null
function importSave(){
 let input=document.createElement('input');input.type='file';input.accept='.json,application/json'
 input.onchange=async()=>{
  const file=input.files[0];if(!file)return
  try{
   if(file.size>90000)throw Error()
   const data=JSON.parse(await file.text())
   if(!valid(data))throw Error()
   incoming=data
   modal('import','載入這份進度？','紐約漫遊　/　存檔','book','<p>第 '+data.year+' 年，'+seasons[data.season]+'季第 '+data.day+' 日。已有 '+data.tracks.length+' 個節目、'+(data.ny?.records.length||0)+' 段採音。載入後會取代目前的進度。</p>'+row(button('menu','取消'),button('load','確認載入','main')))
  }catch{modal('bad','無法讀取進度','紐約漫遊　/　存檔','book','<p>請選擇本遊戲匯出的 JSON 存檔。目前的進度已保留。</p>'+button('menu','回選單','full main'))}
 }
 input.click()
}
function photograph(active){
 close();engine.photo(active);photo=active
 $('hud').hidden=active;$('photobar').hidden=!active
 if(active)$('photobar').innerHTML=button('rotateL',icon('left'))+button('rotateR',icon('right'))+button('minus',icon('minus'))+button('plus',icon('plus'))+button('shutter',art('camera')+'儲存','main')+button('exitPhoto',icon('close'))
}
function chooseTool(id){
 if(id==='seeds'){showSeeds();return}
 if(id==='basket'){inventory();return}
 if(id==='radio'){engine.go('studio');return}
 seed=null;tool=id;syncBar()
 toast(id==='hand'?'點選作物或鄰居即可互動':'點選剛播種的種植床',''+id)
}
function command(op){
 if(current==='intro'&&(!s.ny.intro.done||introReplay)){
  const [key,arg,extra]=op.split(':')
  if(key==='intro')introCommand(arg,extra)
  return
 }
 if(op==='ny:skip'){town.command('skip');return}
 if(locked||engine.locked)return
 const [key,arg,extra,more]=op.split(':')
 if(key==='ny'){town.command(arg,extra,more);return}
 if(key==='select'){town.command('select',arg);return}
 if(key!=='note'&&key!=='listen'&&key!=='broadcast'&&key!=='replay')sfx(key==='close'?'close':'tap')
 switch(key){
  case 'exitCity':
   if(!host)break
   if(unsaved){
    modal('unsaved','尚未存檔','NEW YORK RADIO','book','<p>目前的進度還沒有儲存。請先匯出紐約進度，稍後可再匯入。</p>'+button('export','匯出紐約進度','main full')+row(button('retrySave','重試'),button('discardCity','不儲存，離開','red')))
   }else host.port.postMessage({type:'leave',city:s})
   break
  case 'discardCity':host?.port.postMessage({type:'discard'});break
  case 'retrySave':close();refresh();break
  case 'audio':
   if(quiet||!sound.enabled||sound.ctx?.state!=='running'){
    quiet=!sound.setEnabled(true)
    if(quiet)toast('這個瀏覽器無法啟動音樂，請用 Safari 開啟。','mute')
   }else{quiet=true;sound.setEnabled(false)}
   try{localStorage.setItem(prefsKey,quiet?'off':'on')}catch{}
   updateFrequency();if(!quiet)document.querySelector('.unmute')?.remove();if(current==='menu')menu();break
  case 'goal':{
   if(town.away()){town.command('list');return}
   close();tool='hand';seed=null;syncBar()
   if(request.target==='rest')restPanel()
   else engine.go(request.target,{smart:true,seed:request.seed})
   break
  }
  case 'tool':chooseTool(arg);break
  case 'seed':
   close();tool='seeds';seed=arg;syncBar()
   if(+extra>=0)farm(+extra,{seed:arg})
   else toast('點空的種植床，種下'+crops[arg],arg)
   break
  case 'bag':inventory();break
  case 'journal':journal();break
  case 'menu':menu();break
  case 'reintro':introReplay=true;introDraft=draftIntro();opening();break
  case 'companion':town.command('homePet');break
  case 'carePet':if(careForPet(s.ny,cityDay(s.ny))){sfx('cat');refresh();companionPanel()}break
  case 'birthday':if(celebrateBirthday(s.ny,cityDay(s.ny),arg)){close();refresh();toast('生日快樂，'+escapeText(s.ny.intro.name),'gift',3800)}break
  case 'help':guidance();break
  case 'close':close();break
  case 'rest':town.away()?town.localTime():restPanel();break
  case 'chat':social(arg,false);break
  case 'gift':social(arg,true);break
  case 'deliver':deliverNow();break
  case 'advance':skip(true);break
  case 'tomorrow':skip(false);break
  case 'hour':case 'dusk':
   tick(s,key==='hour'?60:Math.max(0,1050-s.time));close();refresh();sfx('sleep');break
  case 'irrigate':
   for(const p of s.plots)if(p.stage===1){p.stage=2;p.left=60}
   tick(s,15);close();sfx('water');refresh();toast('滴灌完成','can');break
  case 'picnic':close();engine.go('picnic');break
  case 'share':{
   const list=names.filter(c=>s.bag[c])
   if(list.length<2)break
   list.slice(0,2).forEach(c=>s.bag[c]--)
   for(let id of Object.keys(s.bonds))s.bonds[id]++
   tick(s,60);close();refresh();sfx('reward');engine.party();toast('屋頂野餐　·　全體情誼 +1','basket')
   break
  }
  case 'note':
   stopPlayback();mix[+arg]=+extra;sound.note(+extra);$('score').innerHTML=score();break
  case 'sample':mix=sounds[arg].slice();$('score').innerHTML=score();$('samples').open=false;playMelody(mix);break
  case 'listen':playMelody(mix);break
  case 'original':case 'random':
   stopPlayback();mix=key==='original'?ep().seed.slice():Array.from({length:8},()=>Math.floor(Math.random()*6))
   $('score').innerHTML=score();playMelody(mix);break
  case 'choose':choice=+arg;$('choices').innerHTML=options();break
  case 'broadcast':onAir();break
  case 'record':record(+arg);break
  case 'replay':playMelody(s.tracks[+arg].notes,null,+arg);break
  case 'tape':exportSong(arg);break
  case 'resetCam':close();engine.resetCam();break
  case 'photo':photograph(true);break
  case 'exitPhoto':photograph(false);break
  case 'rotateL':case 'rotateR':engine.rotate(key==='rotateL'?-.18:.18);break
  case 'plus':case 'minus':engine.zoomBy(key==='plus'?.24:-.24);break
  case 'shutter':sfx('photo');download(engine.capture(),'Concrete-Seasons-'+s.ny.here+'-'+s.year+'-'+(citySeason(s)+1)+'-'+s.day+'.png');break
  case 'export':exportSave();break
  case 'import':importSave();break
  case 'reset':modal('check','重新開始？','紐約漫遊　/　存檔','book','<p>這會清除本機的街區探索、護照、屋頂、收成和錄音。要保留這一年的故事，可以先匯出進度。</p>'+button('export','匯出進度','full')+row(button('menu','取消'),button('erase','重新開始','red')));break
  case 'load':case 'erase':
   if(key==='load'&&!incoming)break
   s=key==='load'?incoming:fresh();syncCalendar();incoming=null;tool='hand';seed=null;introReplay=false
   close();engine.reset();engine.setPlayerLook(s.ny.intro.appearance);engine.setCompanion(s.ny.home.petOut?s.ny.intro.pet.kind:'none');if(s.ny.home.inside&&s.ny.here==='island')engine.enter('homeDoor');refresh();if(!s.ny.intro.done){introDraft=draftIntro();opening()}else toast('歡迎來到'+places[s.ny.here][0],'radio');break
 }
}
function wake(){
 if(quiet||sound.enabled&&sound.ctx?.state==='running')return
 if(sound.setEnabled(true))updateFrequency()
}
addEventListener('pointerdown',e=>{if(!e.target.closest('[data-do=audio]'))wake()},{capture:true})
addEventListener('click',e=>{
 const hit=e.target.closest('[data-do]')
 if(hit){hit.blur();command(hit.dataset.do)}
 else if(e.target===$('layer'))command('close')
})
addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey)return
 wake()
 if(e.key==='Escape'&&town.active){town.command('skip');return}
 if(current==='intro'&&(!s.ny.intro.done||introReplay)){if(e.key==='Escape'){e.preventDefault();introCommand('cancel')}return}
 if(e.repeat||locked||engine.locked)return
 if((e.key==='Enter'||e.key===' ')&&e.target.closest('.route-stop')){e.preventDefault();command(e.target.closest('.route-stop').dataset.do);return}
 if(e.key==='Escape'){
  if(photo)photograph(false)
  else if(current)close()
  else menu()
  return
 }
 if(current==='scene'&&(e.key==='Enter'||e.key===' ')&&!e.target.closest('button')){
  e.preventDefault();$('card').querySelector('[data-do="ny:nextLine"],[data-do="ny:endScene"]')?.click();return
 }
 if(busy()||photo)return
 if(e.key.toLowerCase()==='m')town.command('map')
 if(/^[1-5]$/.test(e.key))command(town.away()?'ny:'+['map','list','capture','passport','home'][+e.key-1]:'tool:'+tools[+e.key-1])
 if(e.key.toLowerCase()==='j')command(town.away()?'ny:passport':'journal')
})
if(host){
 host.port.onmessage=({data:m})=>{
  if(m.type==='saved'){
   storageError=false;unsaved=false
   if(m.bonus)toast('FM 88.6 · 農場收入 +$'+m.bonus,'radio',3300)
  }else if(m.type==='failed'){
   storageError=true;unsaved=true
   toast(m.conflict?'另一個分頁已更新存檔。請先匯出紐約進度。':'未能儲存，請先匯出紐約進度。','book',5100)
  }else if(m.type==='exit')command('exitCity')
 }
}
preparePortraits().catch(error=>console.warn('Portrait unavailable',error)).then(()=>{
 if(s.ny.home.inside&&s.ny.here==='island')engine.enter('homeDoor')
 refresh(!!host&&recovered)
 if(!s.ny.intro.done)opening()
 else if(!s.ny.intro.details){introReplay=true;introDraft=draftIntro();opening()}
 if(host)host.port.postMessage({type:'ready',recovered})
 requestAnimationFrame(()=>$('load').hidden=true)
 if(recovered)toast('已從上一份備份恢復進度','book',4600)
 else if(wasInvalid||storageError)toast(wasInvalid?'找不到有效存檔，可在選單匯入進度':'本機存檔無法使用，請記得匯出進度','book',5200)
})

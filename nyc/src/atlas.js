import {guests,people,resident} from './routines.js'
import {newIdentity,upgradeIdentity,validIdentity,motives} from './identity.js'
import {validChapters} from './chapters.js'
import {validCommissions,resolveCommissions} from './commissions.js'
import {newHome,validHome} from './home.js'
import {blockNames,districtLabels,validLife} from './neighborhoods.js'
import {tokens,validReceipts} from './errands.js'
// These are condensed playable districts, not timetable or routing data.
export const places={
 island:['羅斯福島','Roosevelt Island','南端公園、主街店家、北岸燈塔','tram','纜索上的風'],
 manhattan:['曼哈頓東城','East Midtown','街角雜貨店、貝果與地鐵樂手','bagel','月台上的薩克斯風'],
 park:['中央公園','Central Park','湖上小船、博物館與四季林蔭道','leaves','划槳與落葉'],
 times:['時報廣場','Times Square','百老匯、報社、聖誕市集與跨年','countdown','倒數最後一秒'],
 brooklyn:['布魯克林','Williamsburg','紅磚公寓、跳蚤市場與獨立樂團','band','街角的吉他'],
 queens:['皇后區','Flushing','法拉盛超市、夜市與 7 號線','market','鐵軌下的晚餐'],
 bronx:['布朗克斯','The Bronx','棒球場、街頭壁畫和社區農園','baseball','球棒擊中球心'],
 staten:['史泰登島','Staten Island','聖喬治碼頭、釣魚和森林步道','fishing','港口的汽笛'],
 roof:['屋頂電台','Harbor Point','回家種菜、交朋友、錄製四季節目','studio','屋頂上的晚風']
}
export const districtIds=Object.keys(places)
export const labels={...districtLabels,
 ruins:'舊醫院遺址',campus:'科技校園',homeDoor:'我的家',homeBed:'床邊',homeWindow:'窗邊',homeDecor:'家具與裝修',companioncat:'你的貓',dog:'你的狗',apartment:'河景公寓',grocer:'島上鮮果店',diner:'渡口小館',library:'社區圖書館',gardenRI:'北岸菜園',
 exit:'回到主街',radioRI:'收音機',tableRI:'餐桌',produce:'蔬果架',till:'收銀台',stove:'爐台',booth:'靠窗座',archive:'典藏桌',shelf:'地方誌書架',
 tram:'空中纜車',ferry:'NYC Ferry',lighthouse:'北端燈塔',freedoms:'四大自由公園',redbus:'環島紅巴士',cherry:'河岸櫻花步道',islandMap:'島上導覽',
 deli:'街角 Bodega',laundry:'自助洗衣店',bagel:'手工貝果',tramEast:'空中纜車',halal:'清真餐車',metroMH:'地鐵站',busker:'地鐵樂手',
 museum:'博物館',boat:'湖畔划船',fountain:'噴泉廣場',leaves:'林蔭大道',pretzel:'公園餐車',
 countdown:'跨年倒數',press:'城市報社',xmas:'聖誕市集',metroTS:'地鐵 7 號線',theater:'百老匯劇院',
 cafe:'街口咖啡館',pizza:'紐約薄片披薩',band:'獨立樂團',hydrant:'夏日水花',flea:'跳蚤市場',metroBK:'地鐵站',
 market:'華人超市',dumplings:'現包水餃',arepa:'玉米餅攤',noodles:'手拉麵攤',seven:'地鐵 7 號線',
 baseball:'棒球打擊區',mural:'街坊壁畫',gardenBX:'社區農園',dj:'街頭 DJ',metroBX:'地鐵站',
 orangeBoat:'橘色渡輪',fishing:'海岸釣魚',trail:'森林步道',bird:'濱海觀鳥'
}
export const localNames={...blockNames,mina:'米娜',theo:'里奧',jun:'阿珍',cat:'橘子'}
export const transitIds=['tram','ferry','tramEast','metroMH','metroTS','metroBK','seven','metroBX','orangeBoat']
export const sounds={
 island:[2,4,5,1,2,4,3,0], manhattan:[3,2,1,0,2,3,5,4], park:[0,2,4,5,4,2,1,0], times:[5,5,4,3,2,3,4,0],
 brooklyn:[2,5,2,5,3,2,1,3], queens:[0,1,2,4,5,4,2,1], bronx:[0,2,0,4,1,2,1,5], staten:[2,1,0,0,3,2,1,0]
}
export const role=n=>n>=8?'紐約特派員':n>=5?'專欄作家':n>=2?'街區記者':'實習記者'
const entries=Object.keys(labels)
const goods=['deli','bagel','halal','xmas','pretzel','theater','cafe','pizza','flea','market','dumplings','arepa','noodles']
const known=[...tokens,...entries,...districtIds,...Object.keys(localNames),'tramRide','ferryRide','orangeRide','sevenRide','metroRide']
import {album,eventOn} from './festivals.js'
import {validPlay} from './festivalSocial.js'
import {validTown} from './townlife.js'
export function newCity(here='island'){
 return {here,visited:[here],done:[],records:[],filed:[],goods:[],cash:36,scenery:null,mural:0,high:0,fish:0,intro:newIdentity(),home:{...newHome(),inside:here==='island'},commissions:{}}
}
export const starterMotives=motives
export const validIntro=i=>validIdentity(i,people,guests)
export function ensureIntro(c){
 // Opening the old build wrote a passport before the player did anything.
 // That empty passport is still a first visit; real progress stays intact.
 if(!c.intro){
  const played=c.visited.length>1||c.done.length>0||c.records.length>0||c.filed.length>0||c.goods.length>0||
   c.cash!==36||c.mural>0||c.high>0||c.fish>0||c.cityNights>0||c.fruit>0||c.meals>0||
   c.steps?.length>0||c.stories?.length>0||c.souvenirs?.length>0||c.purchases?.length>0||c.festivalAlbum?.length>0
  c.intro={done:!!played,name:played?'旅人':'',look:0,motive:played?'newStart':'',met:c.done.filter(id=>Object.hasOwn(people,id)||Object.hasOwn(guests,id))}
 }
 return upgradeIdentity(c.intro)
}
export function checkCity(c){
 const list=(a,allowed)=>Array.isArray(a)&&new Set(a).size===a.length&&[...a].every(i=>allowed.includes(i))
 const n=i=>Number.isSafeInteger(i)&&i>=0
 return !!c&&(c.intro===undefined||validIntro(c.intro))&&(c.home===undefined||validHome(c.home))&&validCommissions(c)&&validTown(c)&&districtIds.includes(c.here)&&list(c.visited,districtIds)&&c.visited.includes(c.here)&&album(c)!==null&&validPlay(c)&&
  list(c.done,known)&&validReceipts(c)&&validLife(c)&&validChapters(c)&&list(c.records,Object.keys(sounds))&&c.records.every(id=>c.visited.includes(id))&&list(c.filed,c.records)&&list(c.goods,goods)&&
  n(c.cash)&&n(c.high)&&n(c.fish)&&[null,0,1,2,3].includes(c.scenery)&&[0,1,2,3].includes(c.mural)
}
export function ensureCity(s){
 if(!s.ny)s.ny=newCity()
 if(!s.ny.home)s.ny.home={...newHome(),inside:!s.ny.intro?.done}
 // Older rooftops had a seasonal date but no separate city calendar.
 const day=(s.year-1)*120+s.season*30+s.day
 if(s.ny.cityDay===undefined&&Number.isSafeInteger(day)&&day>1&&day<=2147483647)s.ny.cityDay=day
 resolveCommissions(s.ny)
 return s.ny
}
export function citySeason(s){
 const ny=s.ny
 if(!ny||ny.here==='roof')return s.season
 if(ny.scenery!=null)return ny.scenery
 const event=eventOn(ny.cityDay??1)
 return event?.district===ny.here?Math.floor((event.day-1)/30):s.season
}
export function stamp(c,id){
 if(guests[id]&&(!resident(c,id)||!c.visited.includes(guests[id].district)))return false
 if(!known.includes(id)||c.done.includes(id))return false
 c.done.push(id);return true
}
export function arrive(c,to,mode){
 if(!districtIds.includes(to))return
 if(c.home)c.home.inside=false
 if(!c.visited.includes(to))c.visited.push(to)
 const mark={tram:'tramRide',ferry:'ferryRide',orange:'orangeRide',subway:'sevenRide',metro:'metroRide'}[mode]
 if(mark&&!c.done.includes(mark))c.done.push(mark)
 c.here=to
}
export function collect(c){
 if(!sounds[c.here]||c.records.includes(c.here))return false
 c.records.push(c.here);c.cash+=6;return true
}
export function fileStory(c){
 const articles=c.records.filter(x=>!c.filed.includes(x))
 const amount=articles.length*12
 c.cash+=amount;c.filed.push(...articles)
 return amount
}
export function buy(c,id,price){
 if(!goods.includes(id)||!Number.isInteger(price)||price<0||c.cash<price||c.goods.includes(id))return false
 c.goods.push(id);c.cash-=price;stamp(c,id);return true
}
export const modes={tram:'紅色纜車',ferry:'NYC Ferry',orange:'史泰登島渡輪',subway:'7 號線',metro:'地鐵',walk:'步行',home:'回到屋頂'}
export function trip(a,b,chosen){
 if(!districtIds.includes(a)||!districtIds.includes(b)||a===b)return null
 const has=x=>a===x||b===x
 let mode='metro',note='搭地鐵前往目的地，途中轉乘已省略。',minutes=30
 if(b==='roof'){mode='home';note='收起麥克風，帶今天的城市聲音回家。';minutes=10}
 else if(has('staten')){
  mode='orange';minutes=40;note='曼哈頓 Whitehall ↔ 史泰登島 St. George。其他路段自動接駁。'
 }else if(has('island')&&(has('manhattan')||has('park')||has('times')||has('roof'))&&chosen!=='ferry'){
  mode='tram';minutes=10;note='羅斯福島 Tramway Plaza ↔ 曼哈頓東 60 街與第二大道。'+(!has('manhattan')?'站外步行與接駁已省略。':'')
 }else if(has('island')&&(has('brooklyn')||has('queens')||has('manhattan'))){
  mode='ferry';minutes=25
  note='Astoria 航線 · 羅斯福島 ↔ '+(has('queens')?'長島市碼頭，再轉車去法拉盛。':has('brooklyn')?'布魯克林海軍造船廠，再往威廉斯堡。':'曼哈頓東 34 街碼頭，接駁到東城。')
 }else if(has('queens')&&(has('times')||has('manhattan')||has('park')||has('roof'))){
  mode='subway';note='7 號線 · 法拉盛 Main St ↔ 曼哈頓，站外路段已省略。'
 }else if(['park','manhattan','times'].includes(a)&&['park','manhattan','times'].includes(b)){
  mode='walk';note='沿著曼哈頓的街道散步。';minutes=15
 }else if(has('roof')){note='從港灣角下樓，轉乘地鐵。'}
 return {from:a,to:b,mode,minutes,note,reverse:mode==='orange'?a==='staten':mode==='subway'?a==='queens':a==='island'||districtIds.indexOf(a)>districtIds.indexOf(b)&&!has('island')}
}

import {cityNight} from './visits.js'
import {checkCity} from './atlas.js'
export const seasons=['春','夏','秋','冬']
export const crops={tomato:'番茄',mint:'薄荷',sunflower:'向日葵',berry:'草莓'}
export const people={
 mina:{name:'米娜',role:'深夜節目主持人',favorite:'berry',lines:['以前我很怕直播時的空白。後來有個聽眾寫信說，最喜歡我停下來喝水的那幾秒。','把耳機戴反，列車就往老家的方向開了。你也試試？','我把你澆水的聲音收進片頭了。從今天起，每次開播都像剛下過雨。','樓下洗衣店的阿姨說，她的收音機只有一個頻道。其實是她把旋鈕黏住了。']},
 theo:{name:'里奧',role:'渡口小館的前鐵路技師',favorite:'mint',lines:['過橋前那聲「喀噠」，是我換的伸縮縫。一百多噸的車，居然能發出這麼小的聲音。','末班車有個乘客老是坐過站。前天才知道，他只是想多看一次河。','我小時候拿兩個紙杯和一條棉線做電話。那條線，剛好從我家拉到這裡。','聽，下一班快來了。你聽得到嗎？鐵軌總是比車先唱歌。']},
 jun:{name:'阿珍',role:'島上鮮果店的阿珍',favorite:'sunflower',lines:['別急著剪掉開過的花。留幾朵給麻雀，牠們會幫我們把春天帶去別人家。','這棟樓以前沒有電梯，我們把土一袋一袋扛上來。歇一層，認識一戶人家。','每次想起一個搬走的人，我就在紙袋裡多放一粒種子。下回見到，總有東西送。','我把店裡的鑰匙也配給你了。想躲雨就進來，熱茶在櫃檯後面。']},
 cat:{name:'橘子',role:'屋頂巡查員'}
}
export const episodes=[
 {name:'兩扇窗的晚餐',host:'mina',need:{tomato:1},seed:[0,2,4,3,2,0,1,2],
  ask:'對面那位獨居的伯伯，每晚七點會把窗推開，等著聽我念食譜。今晚想煮他教我的番茄湯，你能摘一顆給我嗎？',
  reply:'剛好熟透了！等一下我在麥克風前切開它，讓他聽聽我們種出來的春天。片頭的八拍，交給你囉。',
  line:'「鹽要最後才放！」河對岸有人推開窗，隔著兩條街大喊。米娜把麥克風轉向窗外。那一晚，十七戶人家煮了同一鍋湯。',
  gifts:['玻璃風鈴','彩色風車'],sign:'對面窗台的伯伯'},
 {name:'末班車的涼風',host:'theo',need:{mint:1,tomato:1},seed:[2,4,5,4,1,3,1,0],
  ask:'隧道裡熱得像烤箱。今晚輪我送宵夜，番茄三明治配薄荷冰茶，行嗎？我還帶來了一段軌道的錄音。',
  reply:'這袋冰茶還冒著水珠呢。要是你能替輪軸的喀噠聲配點旋律，我就把電台接上休息室的喇叭。',
  line:'歌聲從維修室一路傳到月台。末班車開走後，工人們用冰塊敲著搪瓷杯，又合奏了一遍。',
  gifts:['睡蓮魚池','冰棒小推車'],sign:'夜班維修組'},
 {name:'花店搬家那天',host:'jun',need:{sunflower:2},seed:[4,3,2,0,1,3,2,0],
  ask:'住了四十年的老街坊要搬走了。我想送他兩朵向日葵，一朵帶走，一朵留在我們常去的唱片行。',
  reply:'你看，花盤裡已經有籽了。明年換他寄照片來。今天，替我們放一首適合道別的歌吧。',
  line:'唱片行的老闆把音量轉到最大。搬家卡車過橋時，司機看見後照鏡裡那朵花，正跟著音樂一點頭、一點頭。',
  gifts:['古董留聲機','街坊鋼琴'],sign:'搬去河對岸的老朋友'},
 {name:'整條街的晚安',host:'mina',need:{berry:2,mint:1},seed:[0,0,3,4,5,3,1,0],
  ask:'下雪的時候，整條街像被按了靜音鍵。今晚想請大家上來喝草莓薄荷熱茶，一起錄一聲晚安。能帶兩份草莓和一份薄荷來嗎？',
  reply:'有些人趕不上來，我把電話也接進去了。片頭一響，屋頂和每一個家就會在同一間錄音室。',
  line:'二十三個聲音，還有一聲貓叫。電車慢慢開過亮著燈的窗戶。有人睡前轉了一下旋鈕，剛好聽見整條街跟自己說晚安。',
  gifts:['星光燈串','暖紅燈籠'],sign:'港灣角的所有聽眾'}
]
export const rewardPos=[[-.12,-5.73],[5.93,4.56],[-4.58,4.73],[1.42,5.8]]
export const names=Object.keys(crops)
export const fresh=()=>({
 v:1,season:0,year:1,day:1,time:510,rain:false,delivered:false,tracks:[],harvests:0,pet:0,
 bag:{tomato:0,mint:0,sunflower:0,berry:0},bonds:{mina:0,theo:0,jun:0},
 plots:['tomato','sunflower','mint','berry',null,'tomato'].map((crop,i)=>({crop,stage:i===4?0:i===5?1:3})),
})
export function valid(s){
 const count=x=>Number.isSafeInteger(x)&&x>=0
 const notes=x=>Array.isArray(x)&&x.length===8&&[...x].every(i=>count(i)&&i<=5)
 return s?.v===1&&(s.ny===undefined||checkCity(s.ny))&&count(s.season)&&s.season<4&&count(s.day)&&s.day>=1&&count(s.year)&&s.year>=1&&count(s.time)&&s.time>=480&&s.time<=1260&&
 [s.rain,s.delivered].every(x=>typeof x==='boolean')&&[s.harvests,s.pet,...names.map(i=>s.bag?.[i]),...['mina','theo','jun'].map(i=>s.bonds?.[i])].every(count)&&
 Array.isArray(s.plots)&&s.plots.length===6&&[...s.plots].every(p=>p&&(p.stage===0?p.crop===null:names.includes(p.crop)&&[1,2,3].includes(p.stage))&&(p.stage!==2||count(p.left)&&p.left>=1&&p.left<=60))&&
 Array.isArray(s.tracks)&&(s.year>1?s.tracks.length===4:s.tracks.length===s.season||s.tracks.length===s.season+1&&s.delivered)&&[...s.tracks].every(t=>t&&notes(t.notes)&&[0,1].includes(t.choice))
}
export const complete=s=>s.tracks.length>s.season
export function tick(s,minutes){
 s.time=Math.min(1260,s.time+minutes)
 for(let p of s.plots)if(p.stage===2){
  p.left-=minutes
  if(p.left<=0){p.stage=3;delete p.left}
 }
}
export function rest(s,next=false){
 cityNight(s.ny)
 const advance=next&&complete(s)
 if(advance){
  if(s.season===3){s.year++;s.season=0}
  else s.season++
  s.delivered=false;s.day=1
 }else s.day++
 s.rain=s.day%3===2||s.season===3&&s.day%2===1
 for(let p of s.plots)if(p.stage===1&&s.rain&&s.season!==3){p.stage=2;p.left=60}
 tick(s,540);s.time=480
}
export function tend(s,i,seed){
 const p=s.plots[i]
 if(!p)return
 if(p.stage===0){
  if(!names.includes(seed))return
  tick(s,20);p.crop=seed;p.stage=1
  if(s.rain&&s.season!==3){p.stage=2;p.left=60}
  return 'plant'
 }
 if(p.stage===1){tick(s,20);p.stage=2;p.left=60;return 'water'}
 if(p.stage===2){tick(s,p.left);return 'wait'}
 tick(s,30);s.bag[p.crop]++;s.harvests++;s.plots[i]={crop:null,stage:0};return 'harvest'
}
export function missing(s){
 return Object.entries(episodes[s.season].need).flatMap(([id,n])=>Array(Math.max(0,n-s.bag[id])).fill(id))
}
export function deliver(s){
 if(s.delivered||complete(s)||missing(s).length)return false
 const ep=episodes[s.season]
 for(let [id,n] of Object.entries(ep.need))s.bag[id]-=n
 s.delivered=true;s.bonds[ep.host]++;tick(s,45);return true
}
export function broadcast(s,notes,choice){
 if((!s.delivered&&!complete(s))||!Array.isArray(notes)||notes.length!==8||![...notes].every(i=>Number.isInteger(i)&&i>=0&&i<=5)||![0,1].includes(choice))return false
 s.tracks[s.season]={notes:notes.slice(),choice}
 tick(s,120);s.time=Math.max(s.time,1150);return true
}
export function goal(s){
 if(complete(s))return {target:'rest',label:s.season===3?'四季合輯已完成':'迎接'+seasons[s.season+1]+'天',icon:'moon'}
 if(s.delivered)return {target:'studio',label:'到電台錄片頭曲',icon:'radio'}
 const ep=episodes[s.season],want=missing(s)
 if(!want.length)return {target:ep.host,label:'把收成交給'+people[ep.host].name,icon:'basket'}
 const ids=s.plots.map((p,i)=>i).filter(i=>want.includes(s.plots[i].crop)).sort((a,b)=>s.plots[b].stage-s.plots[a].stage)
 if(ids.length){
  const i=ids[0],{crop,stage}=s.plots[i]
  return {target:'bed'+i,label:stage===1?'替'+crops[crop]+'澆水':stage===2?'等'+crops[crop]+'成熟':'採收'+crops[crop],icon:stage===1?'can':crop}
 }
 const i=s.plots.findIndex(p=>!p.stage)
 if(i!==-1)return {target:'bed'+i,label:'種下'+crops[want[0]],icon:'seeds',seed:want[0]}
 const j=s.plots.findIndex(p=>p.stage===3),b=j===-1?0:j
 return {target:'bed'+b,label:'騰出一格種植床',icon:'hand'}
}

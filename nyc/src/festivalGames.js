// Fixed-step-friendly state for all twelve activities. Input is logical,
// shared by touch, the canvas and keyboard. No city state changes mid-game.
export const activityInfo={
 opener:['揮棒擊球','球進入金色區域就揮棒。五球之內挑戰全壘打。',['揮棒']],
 bikes:['五區單車巡遊','按住踩踏加速，放開滑行。左右換道，拿水壺、閃路錐，騎過五區。',['◀','按住踩踏','▶']],
 pride:['第五大道節拍','彩帶碰到白圈時按同色按鈕。跟著遊行隊伍走完 15 拍。',['左','中','右']],
 fourth:['獨立日煙火','點夜空選位置，或用下方四種顏色放煙火。放滿四朵可繼續欣賞。',['紅','金','綠','藍']],
 streets:['無車街道尋寶','沿綠燈街口走，繞過施工圍欄。找齊三座補給站，再到右上角的終點。',['◀','▲','▼','▶']],
 art:['島上的共同壁畫','選色後在畫板上拖動畫筆。至少畫三筆，就能完成作品。',['紅','黃','綠','藍','復原']],
 pumpkins:['哈林湖領航','按住左右掌舵，讓南瓜船順著水流穿過燈門。逆著側風微調方向。',['◀ 左槳','右槳 ▶']],
 run:['五區馬拉松','按住跑步才會前進。左右換道，接水補給、避開路錐，跑進中央公園。',['◀','按住跑步','▶']],
 parade:['守住大氣球','逆著風按住左右拉繩，讓氣球留在中央金色範圍。撐過 20 秒。',['◀ 往左拉','往右拉 ▶']],
 tree:['聖誕樹點燈','看清楚亮燈順序，再照順序點燈。猜錯會示範一次，共三輪。',['紅','金','藍','綠']],
 drop:['水晶球倒數','跟著十秒倒數，在數字跳到 0 時按下祝福。一起留下新年的第一刻。',['新年快樂！']],
 lunar:['法拉盛舞獅','跟著鼓譜按左鼓、跳躍、右鼓。看獅頭揚起，完成十二個動作。',['左鼓','跳躍','右鼓']]
}
export const raceKey=k=>k==='run'||k==='bikes'
export const nightKey=k=>k==='fourth'||k==='drop'
export const ring=[0,-1,1,0,1,-1]
export const stops=[15,6,13],blocked=[2,8,10,12,23]
export const parkGate=i=>[0,-.42,.5,-.08,-.64,.28,.62,-.28,.44,0][i]
export const cue=i=>[1,0,2,1,2,0,0,2,1,2,0,1,0,2,1][i]
export const lights=[[0,2,1],[3,1,2,0],[2,3,0,1,3]]
export const beats=key=>key==='pride'?15:12
export function racePlace(s){
 const route=s.key==='run'?
  [[86,'維拉札諾大橋'],[174,'布魯克林'],[222,'皇后區'],[300,'曼哈頓'],[353,'布朗克斯'],[420,'中央公園']]:
  [[90,'曼哈頓'],[150,'布朗克斯'],[279,'皇后區'],[365,'布魯克林'],[459,'維拉札諾大橋'],[500,'史泰登島']]
 return (route.find(r=>s.distance<r[0])||route.at(-1))[1]
}
export function makeGame(key){
 const length=key==='run'?420:500,items=[]
 if(raceKey(key))for(let d=18,i=0;d<length-8;d+=23,i++){
  const lane=ring[i%ring.length]
  items.push({d,lane,kind:'water',taken:false})
  if(i)items.push({d,lane:lane===-1?1:lane-1,kind:'cone',taken:false})
 }
 return {key,t:0,x:0,lane:0,speed:0,hit:0,distance:0,length,items,water:0,boost:0,
  hits:0,miss:0,v:0,idx:0,clock:0,round:0,flash:0,message:'',score:0,finished:false,
  color:0,strokes:[],pos:20,path:[20],found:[],show:0,sparks:[],wish:null,lock:0,steered:false}
}
function feedback(s,text,ok=true){
 s.flash=.62;s.message=text;s.good=ok;s.sound=ok?'yes':'no'
}
function end(s,score){
 s.finished=true;s.score=Math.min(100,Math.max(0,Math.round(score)))
}
export const aim=s=>s.clock/(1.53-s.idx*.105)
export const moment=s=>1.5+s.idx*(s.key==='pride'?.83:1.17)
function pitch(s,swing){
 const accuracy=Math.abs(aim(s)-.78)
 if(swing&&accuracy<=.145){
  s.hits++;s.score+=accuracy<.063?20:14
  feedback(s,accuracy<.063?'全壘打！':'安打！')
 }else{feedback(s,swing&&aim(s)<.78?'太早了':'揮空',false);s.miss++}
 s.clock=-.46
 if(++s.idx===5){
  if(s.hits)end(s,s.score)
  else{s.idx=0;feedback(s,'再來五球！',false)}
 }
}
function beat(s,which){
 const window=s.key==='pride'?.27:.53
 if(s.t<moment(s)-window){if(which!==-1)feedback(s,'等下一拍',false);return}
 const ok=which===cue(s.idx)
 if(ok)s.hits++
 feedback(s,ok?(which===1&&s.key==='lunar'?'獅子跳起來了！':'正好！'):'再跟上',ok)
 if(++s.idx===beats(s.key)){
  if(s.hits)end(s,s.hits*100/s.idx)
  else{s.idx=0;s.t=0;feedback(s,'跟著下一輪試試',false)}
 }
}
export function fire(s,x,y,color){
 if(s.t<s.lock)return
 s.lock=s.t+.22
 s.sparks.push({x,y,color,at:s.t})
 if(s.sparks.length>14)s.sparks.shift()
 s.inks=(s.inks||0)|(1<<color);s.color=(color+1)%4
 s.hits++;s.sound='star'
}
export function press(s,k){
 if(s.finished||k<0||k>=activityInfo[s.key][2].length)return
 switch(s.key){
 case 'bikes':case 'run':
  if(k!==1)s.lane=Math.max(-1,Math.min(1,s.lane+k-1))
  break
 case 'opener':if(s.clock>=0)pitch(s,true);break
 case 'pride':case 'lunar':beat(s,k);break
 case 'drop':
  if(s.wish!==null)break
  if(s.t<10-1e-8){feedback(s,'再等一下，還沒到零',false);break}
  s.wish=s.t
  feedback(s,Math.abs(s.t-10)<.43?'新年快樂！':'許願成功！')
  break
 case 'fourth':
  s.color=k
  fire(s,[.19,.4,.59,.8][k],.25+.14*(s.hits%3),k)
  break
 case 'pumpkins':case 'parade':s.steered=true;break
 case 'art':
  if(k===4)s.strokes.pop()
  else s.color=k
  break
 case 'streets':{
  const to=s.pos+[-1,-5,5,1][k]
  if(to<0||to>24||Math.abs(to%5-s.pos%5)>1||blocked.includes(to)){feedback(s,'此路不通',false);break}
  s.pos=to;s.path.push(to)
  if(s.path.length>200)s.path.shift()
  s.idx++
  if(stops.includes(to)&&!s.found.includes(to)){s.found.push(to);feedback(s,'找到補給站！')}
  if(to===4){
   if(s.found.length===3)end(s,100-2*Math.max(0,s.idx-14))
   else feedback(s,'還有補給站',false)
  }
  break
 }
 case 'tree':{
  if(s.show<lights[s.round].length*.82)return
  if(k!==lights[s.round][s.idx]){
   s.miss++;s.hits-=s.idx;s.idx=0;s.show=-.55;feedback(s,'再看一次',false)
  }else{
   s.idx++;s.hits++;s.sound='yes'
   if(s.idx===lights[s.round].length){
    if(s.round===2)end(s,100-s.miss*6)
    else{s.idx=0;s.round++;s.show=-.7;feedback(s,'亮起來了！')}
   }
  }
 }
 }
}
export function canFinish(s){
 return s.key==='art'?s.strokes.filter(a=>a.points.length>1).length>=3:s.key==='fourth'?s.hits>=4:false
}
export function finishFree(s){
 if(!canFinish(s))return false
 const count=s.key==='art'?new Set(s.strokes.filter(r=>r.points.length>1).map(r=>r.color)).size:[1,2,4,8].filter(mask=>s.inks&mask).length
 end(s,s.key==='art'?60+count*10:60+count*10)
 return true
}
function race(s,dt,held){
 const bike=s.key==='bikes',max=bike?18:14
 s.x+=(s.lane-s.x)*(1-Math.exp(-dt*11))
 s.boost=Math.max(0,s.boost-dt)
 s.hit=Math.max(0,s.hit-dt)
 const cap=max*(s.hit?.38:s.boost?1.25:1)
 s.speed=held.has(1)?Math.min(cap,s.speed+dt*(bike?9:12)):Math.max(0,s.speed-dt*(bike?6:16))
 const from=s.distance
 s.distance=Math.min(s.length,from+s.speed*dt)
 for(const o of s.items){
  if(o.d<=from||o.d>s.distance||o.taken||Math.abs(o.lane-s.x)>.47)continue
  o.taken=true
  if(o.kind==='water'){
   s.water++;s.boost=1.45;feedback(s,'補水加速！')
  }else{
   s.miss++;s.speed*=.35;s.hit=.65;feedback(s,'碰到路錐',false)
  }
 }
 if(s.distance===s.length)end(s,72+2*s.water-3*s.miss-Math.max(0,s.t-42)*.6)
}
function steeringResult(s,score){
 if(s.steered&&s.hits>0)end(s,score)
 else{Object.assign(s,makeGame(s.key));feedback(s,'試試左右移動',false)}
}
export function step(s,dt,held){
 if(s.finished)return
 s.t+=dt;s.clock+=dt;s.flash=Math.max(0,s.flash-dt)
 if(raceKey(s.key))return race(s,dt,held)
 switch(s.key){
 case 'opener':if(aim(s)>=1.08)pitch(s,false);break
 case 'pride':case 'lunar':
  if(s.t>moment(s)+(s.key==='pride'?.27:.53))beat(s,-1)
  break
 case 'tree':{
  const i=Math.floor(s.show/.82);s.show+=dt
  if(i!==Math.floor(s.show/.82)&&s.show>=0&&s.show<lights[s.round].length*.82)s.sound='note'
  break
 }
 case 'fourth':
  if(Math.floor(s.t/1.8)!==Math.floor((s.t-dt)/1.8)){
   s.sparks.push({x:.5+.31*Math.sin(s.t*3.7),y:.26+.16*Math.sin(s.t*2.6),at:s.t,color:Math.floor(s.t*3)%4})
   if(s.sparks.length>14)s.sparks.shift()
  }
  break
 case 'drop':
  if(s.t>12&&s.wish===null){s.t=0;s.sparks=[];feedback(s,'再倒數一次',false);break}
  if(Math.floor(s.t)!==Math.floor(s.t-dt)&&s.t<10)s.sound='note'
  if(s.t>=10&&s.sparks.length<10&&s.t>10+s.sparks.length*.31){
   const n=s.sparks.length
   s.sparks.push({x:[.22,.73,.5,.36,.68][n%5],y:.25+n%3*.09,color:n%3,at:s.t})
   s.sound='star'
  }
  if(s.wish!==null&&s.t>=s.wish+3.1)end(s,100-33*Math.abs(s.wish-10))
  break
 case 'pumpkins':case 'parade':{
  const balloon=s.key==='parade',wind=balloon?1.86*Math.sin(s.t*1.23)+1.35*Math.cos(s.t*2.22):.73*Math.sin(s.t*1.57)
  const dir=Number(held.has(1))-Number(held.has(0))
  if(dir)s.steered=true
  s.v+=(dir*4.6+wind-s.v*(balloon?2.7:3.55))*dt
  s.x=Math.min(.94,Math.max(-.94,s.x+dt*s.v))
  if(Math.abs(s.x)===.94)s.v*=.4
  if(balloon){
   if(Math.abs(s.x)<.32)s.hits+=dt
   if(s.t>=20)steeringResult(s,5*s.hits)
  }else if(s.t>=2.5+2*s.idx){
   const good=Math.abs(s.x-parkGate(s.idx))<.32
   if(good)s.hits++
   feedback(s,good?'穿過燈門':'偏了一點',good)
   if(++s.idx===10)steeringResult(s,s.hits*10)
  }
 }
 }
}

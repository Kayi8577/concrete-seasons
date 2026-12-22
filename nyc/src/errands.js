// Keys are stable across scene changes and are stored on the same receipt as the reward.
export const errands=[
 {id:'soup',owner:'jun',name:'一鍋番茄湯',intro:'樓上那位新鄰居剛搬來，連鍋子還在紙箱裡。陪我煮鍋湯送上去好嗎？',end:'門口多了一雙新拖鞋。鄰居邀你們留下吃飯，還在湯裡撒了自家種的羅勒。',steps:[
  ['gardenRI','摘下熟番茄','阿珍在菜畦旁放了個竹籃。挑幾顆摸起來飽滿、整顆都紅透了的番茄。'],
  ['produce','把番茄分裝','阿珍把沾著泥土的番茄洗乾淨。大的切塊熬湯，小的裝進紙袋給新鄰居。'],
  ['stove','煮一鍋番茄湯','里奧借你一口厚底鍋。先做哪一步，才能讓洋蔥的甜味留在湯裡？',['先加冰塊','小火炒香洋蔥','直接關火'],1,'讓洋蔥在鍋底慢慢變透明。'],
  ['tableRI','把熱湯端上桌','米娜清出餐桌。熱湯送來的時候，窗外的纜車剛好亮起第一盞燈。']
 ]},
 {id:'photo',owner:'mina',name:'消失的底片',intro:'有人把一個舊相機包送到圖書館。裡面有張手寫的沖印單，卻沒看到底片。',end:'底片裡是多年前的同一條步道。米娜在照片背面寫下今天的日期，把它放進街坊相簿。',steps:[
  ['archive','翻看沖印單','沖印單上只有鉛筆寫的四個字「南端石窗」。米娜指指窗外，南邊有座只剩外牆的舊醫院。'],
  ['ruins','從圍欄外對照石窗','站在步道上對齊窗框，能看見一排櫻花。紙角的壓痕原來是五瓣花。'],
  ['cherry','找到防水底片盒','長椅下面有個綁著細繩的鐵盒。哪個圖案跟沖印單吻合？',['五瓣花','三角帆','七顆星'],0,'回想石窗後面那排樹。'],
  ['shelf','將照片歸回地方誌','米娜把洗好的老照片晾在窗邊。你在架上找到一本缺了兩頁的《島民相簿》。']
 ]},
 {id:'signal',owner:'theo',name:'燈塔的呼號',intro:'我在餐廳的窗邊錄到幾個奇怪的音。可不可以幫我找出聲音是從哪裡來的？',end:'雜訊消失了。原來是里奧父親多年前錄下的值班問候。這次換里奧對著收音機說「晚安」。',steps:[
  ['booth','拿起里奧的錄音帶','靠窗座上有一卷錄音帶，標籤寫著「給夜班的人」。隔壁校園的收音設備或許能把它讀出來。'],
  ['campus','分析錄音的節拍','波形一短、一短、一長。研究員指向北端，那座燈塔的光也有節奏。'],
  ['lighthouse','記下閃光順序','你坐在北岸的小徑旁，把兩短一長的節奏寫在手背上。帶回河景公寓試試吧。'],
  ['radioRI','調校收音機','米娜轉到 FM 88.6。對著錄音按下哪一組呼號？',['長短長','短長短','短短長'],2,'北岸的筆記是兩個短拍，再加一個長拍。']
 ]}
]
export const dispatch={
 manhattan:['地下早餐會','bagel','busker','帶份剛出爐的貝果，去聽地鐵樂手的新曲子。'],
 park:['湖面與畫框','boat','museum','划過湖心，再去博物館找一件聽得見水聲的展品。'],
 times:['散場之後','theater','countdown','拿到一張劇院票根，去紅色階梯陪散場的演員倒數。'],
 brooklyn:['披薩盒上的歌詞','pizza','band','試試街角的薄片披薩，再跟樂團合奏一段副歌。'],
 queens:['夜市的兩種麵糰','dumplings','noodles','嚐一份現包水餃和一碗拉麵，幫夜市攤主寫下晚餐推薦。'],
 bronx:['主場的顏色','mural','baseball','為主場畫一幅新壁畫，再到打擊區擊出一球。'],
 staten:['堤岸觀察簿','bird','fishing','先認出步道上的鳥，再到港口釣起一尾魚。']
}
export const receipt=(q,i)=>'ri_'+q.id+'_'+i
export const tokens=[...errands.flatMap(q=>q.steps.map((_,i)=>receipt(q,i))),...Object.keys(dispatch).map(k=>'story_'+k)]
export function progress(ny,q){
 const i=q.steps.findIndex((_,i)=>!ny.done.includes(receipt(q,i)))
 return i<0?q.steps.length:i
}
export function atStep(ny,spot){
 return errands.find(q=>q.steps[progress(ny,q)]?.[0]===spot)
}
export function advanceErrand(ny,spot,answer){
 const q=atStep(ny,spot)
 if(!q||ny.here!=='island')return false
 const i=progress(ny,q)
 if(q.steps[i][4]!==answer)return false
 ny.done.push(receipt(q,i))
 if(i+1===q.steps.length)ny.cash+=18
 return true
}
export function claim(ny){
 const row=dispatch[ny.here],key='story_'+ny.here
 if(!row||ny.done.includes(key)||!row.slice(1,3).every(s=>ny.done.includes(s)))return false
 ny.done.push(key);ny.cash+=10;return true
}

export function validReceipts(ny){
 for(const task of errands){
  let missing=false
  for(let i=0;i<task.steps.length;i++){
   if(!ny.done.includes(receipt(task,i)))missing=true
   else if(missing||!ny.done.includes(task.steps[i][0]))return false
  }
 }
 return Object.entries(dispatch).every(([id,row])=>!ny.done.includes('story_'+id)||
  (ny.visited.includes(id)&&row.slice(1,3).every(stop=>ny.done.includes(stop))))
}

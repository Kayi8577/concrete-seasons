// The borough challenges use one modal-local clock. Removing the modal stops
// both drawing and audio cues, including delayed notes and the victory reveal.
const PI=Math.PI,TAU=2*PI,sin=Math.sin,cos=Math.cos
const cream='#fff5cf',gold='#ffca4c',red='#f24e39',teal='#1b655d',ink='#203945'
const colors=['#ff8b68','#ffca47','#75ceb8','#9fb6ff']
const config={
 baseball:['出棒的瞬間','布朗克斯　／　棒球打擊區','hand'],
 fishing:['碼頭垂釣','史泰登島　／　聖喬治碼頭','sun'],
 busker:['月台上的回音','曼哈頓　／　地鐵樂手','vinyl',3,'METRO'],
 band:['樂團試音','布魯克林　／　獨立樂團','vinyl',4,'INDIE'],
 dj:['接住下一拍','布朗克斯　／　街頭 DJ','vinyl',5,'MIX']
}
const content=music=>`
<style>
#cs-game{display:grid;gap:12px;font-weight:700}
#cs-game canvas{width:100%;display:block;aspect-ratio:640/308;border-radius:18px;background:#2a5652;border:2px solid #563b30;touch-action:manipulation}
#cs-game.sports canvas{cursor:pointer}
#cs-game .play{font-size:18px;min-height:52px;border-radius:16px;font-weight:800}
#cs-game .message{min-height:3em;line-height:1.5;display:grid;place-items:center;text-align:center;letter-spacing:.04em}
#cs-game .message.good{color:#176044}
#cs-game .message.miss{color:#9a3929}
#cs-game .keys{display:grid;grid-template-columns:repeat(4,1fr);gap:9px}
#cs-game .key{border:2px solid #53372c;background:var(--key);min-height:61px;border-radius:16px;font-size:22px;font-weight:850;box-shadow:inset 0 -6px #3c241c26,inset 0 3px #fffded70,0 2px #754431;flex-direction:column;gap:1px;color:#332c2b;line-height:1.1}
#cs-game .key small{font-size:12px;letter-spacing:.04em;font-weight:750}
#cs-game .key[aria-disabled=true]:not(.pulse){filter:saturate(.76)}
#cs-game .key.pulse{background:#fffde2;box-shadow:inset 0 0 0 6px var(--key),0 0 12px var(--key);transform:translateY(3px)}
#cs-game .audition{display:flex;justify-content:center;align-items:center;gap:9px;min-height:30px}
#cs-game .audition span{width:29px;height:29px;border:2px solid #99734b;display:grid;place-items:center;background:#f9e6bb;border-radius:50%;font-weight:800}
#cs-game .audition .filled{border-color:#55392a}
@media(max-height:540px) and (min-width:620px){
 #card.wide:has(#cs-game){width:min(794px,98vw);padding:15px}
 #card:has(#cs-game) header{margin-bottom:8px}
 #cs-game{grid-template-columns:1.35fr 1fr;align-items:center;gap:8px 15px}
 #cs-game canvas{grid-row:1/6}
 #cs-game .message{font-size:14px}
 #cs-game .key{min-height:47px}
 #cs-game .play{min-height:46px;font-size:16px}
}
</style>
<section id="cs-game" class="${music?'music':'sports'}">
 <canvas width="1280" height="616" aria-hidden="true"></canvas>
 <div class="message" role="status" aria-live="polite"></div>
 ${music?`<div class="audition" role="status" aria-live="polite" aria-atomic="false"></div><div class="keys">${colors.map((color,i)=>`<button class="key" style="--key:${color}" type="button" aria-label="第 ${i+1} 鍵">${i+1}<small>${['Do','Re','Mi','Sol'][i]}</small></button>`).join('')}</div>`:''}
 <button type="button" class="btn play main"></button>
</section>`

// Geometry shared by the hand-drawn scoreboards, city lights and harbor.
function pen(c){
 c.setTransform(2,0,0,2,0,0)
 c.lineCap='round';c.lineJoin='round'
 function rect(x,y,w,h,color,r=0){
  c.fillStyle=color
  if(!r){c.fillRect(x,y,w,h);return}
  c.beginPath();c.roundRect(x,y,w,h,r);c.fill()
 }
 function dot(x,y,r,color,ry=r,a=0){
  c.fillStyle=color;c.beginPath();c.ellipse(x,y,r,ry,a,0,TAU);c.fill()
 }
 function line(color,w,...pts){
  c.beginPath();c.moveTo(pts[0],pts[1])
  for(let j=2;j<pts.length;j+=2)c.lineTo(pts[j],pts[j+1])
  c.strokeStyle=color;c.lineWidth=w;c.stroke()
 }
 function poly(color,...pts){
  c.beginPath();c.moveTo(pts[0],pts[1])
  for(let j=2;j<pts.length;j+=2)c.lineTo(pts[j],pts[j+1])
  c.fillStyle=color;c.closePath();c.fill()
 }
 function ring(x,y,r,color,w=4,a=0,b=TAU){
  c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.arc(x,y,r,a,b);c.stroke()
 }
 function label(text,x,y,size,color=cream){
  c.fillStyle=color;c.textAlign='center';c.textBaseline='middle'
  c.font='900 '+size+'px "Arial Rounded MT Bold","PingFang TC",sans-serif'
  c.fillText(text,x,y)
 }
 function grad(y,h,...colors){
  const gradient=c.createLinearGradient(0,y,0,y+h)
  colors.forEach((color,i)=>gradient.addColorStop(i/(colors.length-1),color))
  return gradient
 }
 function city(y,t,dusk=false){
  rect(0,0,640,y+8,dusk?grad(0,y,'#693e78','#ef8173','#ffdf90'):grad(0,y,'#58bee1','#f7f4bd'))
  dot(440,62,40,'#ffdf7f55');dot(440,62,31,'#fff0a0')
  for(let n=0;n<5;n++){
   const a=(n*171+t*5)%820-86,b=23+n%3*24
   rect(a-49,b,110,11,'#fff4d577',6)
   dot(a,b,25,'#fff4d577',11)
  }
  for(let j=0;j<2;j++){
   const fill=dusk?['#9a596d','#5e526d'][j]:['#8dc3bf','#578d98'][j]
   for(let i=0;i<23;i++){
    const x=i*33-j*8-12,h=17+Math.floor(12+13*sin(i*6.72+j)*cos(i*1.1)+24*(1-j))
    rect(x,y-h,34,h,fill)
    if(i%6===0)rect(x+5,y-h-6,19,7,fill)
    for(let n=0;n<3;n++)if(i%4!==n)rect(x+6+n*8,y-h+7,4,6,'#ffeab175')
   }
   if(!j){
    rect(163,y-93,37,93,fill);rect(170,y-104,23,17,fill);rect(176,y-111,10,11,fill)
    line(fill,3,181,y-109,181,y-125)
   }
  }
 }
 function burst(x,y,u){
  for(let i=0;i<22;i++){
   const a=TAU*i/22,r=27+u*(i%2?166:117),h=13*(1-u)
   line([cream,red,gold,'#75dfbf'][i%4],4,x+r*cos(a),y+r*sin(a),x+(r+h)*cos(a),y+(r+h)*sin(a))
  }
 }
 return {c,rect,dot,line,poly,ring,label,grad,city,burst}
}
function baseball(g){
 const {c,rect,dot,line,poly,ring,label,grad,city,burst}=g.p
 let phase='ready',elapsed=0,ballX=72,hitX=0,speed=248,attempts=0
 const center=424,reach=61
 const ballY=x=>184-32*sin((x-54)/372*PI)
 g.say('等白球飛進金色圓圈，點「揮棒」打出去。')
 g.button('準備打擊')
 function miss(message){
  phase='miss';elapsed=0
  g.sound.play('close')
  g.say(message+(speed>148?' 再試一次，球速會慢一點。':' 聽到提示音就揮棒。'),'miss')
  g.button('再來一球')
 }
 function swing(){
  if(phase==='ready'||phase==='miss'){
   phase='pitch';ballX=54;elapsed=0
   speed=Math.max(148,248-attempts*26)
   attempts++;g.button('揮棒',true)
   g.say('瞄準金色圓圈！')
   g.sound.play('tap')
   return
  }
  if(phase!=='pitch')return
  const delta=ballX-center
  if(delta<-reach)return miss('出棒太早了。')
  if(delta>reach)return miss('慢了一拍。')
  hitX=ballX;phase='hit';elapsed=0
  const score=Math.max(60,100-Math.round(Math.abs(delta)*.65))
  g.sound.play('harvest')
  g.finish(score,score>88?'全壘打！':score>73?'漂亮的二壘安打！':'穿越內野的安打！',1.05)
 }
 function draw(t,dt){
  elapsed+=dt
  if(phase==='pitch'){
   const prev=ballX
   ballX+=speed*dt
   if(prev<center-reach&&ballX>=center-reach){
    g.sound.note(3)
    g.say('現在揮棒！','good')
   }
   if(prev<=center+reach&&ballX>center+reach)g.say('球飛過去了。')
   if(ballX>592)miss('球飛過去了。')
  }
  city(106,t)
  // Stadium trusses and a packed grandstand.
  for(const x of [52,574]){
   for(let a of [-1,1])line(ink,5,x+10*a,106,x+8*a,43)
   rect(x-38,17,76,32,ink,5)
   for(let i=-2;i<=2;i++)for(let j=0;j<2;j++)dot(x+i*13,26+j*13,5.2,'#fff5bd')
  }
  rect(0,88,640,51,'#366276')
  for(let n=0;n<3;n++)for(let i=0;i<49;i++)dot(i*13+n*5,97+13*n+2*sin(i*2.1+t*2+n),5,[cream,gold,red,'#65bac7','#efad8b'][(i+2*n)%5])
  rect(216,50,208,61,'#192f3d',8)
  rect(222,56,196,49,'#24604f',5)
  label('B R O N X',320,82,26)
  for(let x of [235,405])dot(x,81,4.7,gold)
  rect(0,131,640,192,grad(130,185,'#468e54','#a7c153'))
  for(let i=-1;i<6;i++)poly('#c3df6d4d',260+24*i,131,282+24*i,131,203+172*i,308,113+172*i,308)
  rect(0,124,640,15,teal);rect(0,124,640,4,gold)
  poly('#c77540',320,157,615,308,22,308)
  poly('#eda66b',320,165,587,308,57,308)
  line(cream,4,143,174,334,287,515,175)
  poly(cream,304,265,366,265,366,280,335,294,304,280)
  // The animation clock and hit-test share the exact same ball position.
  let u=Math.min(1,elapsed/1.05)
  const hot=phase==='pitch'&&Math.abs(center-ballX)<=reach
  dot(center,184,reach,hot?'#ffe671b3':'#ffdd5848')
  ring(center,184,reach,'#743b26',11)
  ring(center,184,reach,hot?'#fffadc':gold,7)
  for(let i=0;i<4;i++){
   const a=i*PI/2+.13
   ring(center,184,73,'#fffbc2',4,a,a+.306)
  }
  const moving=phase==='hit'||phase==='miss'
  c.save();c.translate(584,274)
  c.rotate(moving?-.716-1.76*sin(PI*Math.min(1,elapsed/.465)):-.476+.024*sin(t*3))
  line('#804434',24,0,14,0,-178)
  line('#f7b969',17,0,14,0,-178)
  line('#86452a',41,0,-103,0,-209)
  line('#ffcc85',34,0,-103,0,-209)
  line('#fff2b0',5,-7,-116,-7,-199)
  line(teal,21,0,4,0,-54)
  for(let a=-47;a<=0;a+=9)line('#72ae8b',3,-8,a,8,a+6)
  line('#a35a30',12,-11,13,11,13)
  c.restore()
  const x=phase==='hit'?hitX-477*u:ballX
  const y=phase==='hit'?ballY(hitX)-529*u+431*u*u:ballY(ballX)
  const r=phase==='hit'?23*(1-u*.79):23
  if(phase==='pitch'){
   line('#fff4cb99',6,x-67,y-5,x-23,y-5)
   line('#fff4cb88',4,x-53,y+7,x-21,y+7)
  }
  c.save();c.translate(x,y);c.scale(r/23,r/23);c.rotate(.014*x+t*.73)
  dot(0,0,25,ink);dot(0,0,22.5,cream);dot(-3,-3,19,'#fffefa')
  for(let s of [-1,1]){
   c.save();c.scale(s,1)
   ring(30,0,21,red,1.8,PI-.83,PI+.83)
   for(let i=-3;i<=3;i++)line(red,1.7,27-21*cos(i*.224),-2+21*sin(i*.224),33-21*cos(i*.224),2+21*sin(i*.224))
   c.restore()
  }
  c.restore()
  if(phase==='hit')burst(hitX,ballY(hitX),u)
 }
 return {draw,action:swing}
}
function fishing(g){
 const {c,rect,dot,line,poly,ring,label,grad,city,burst}=g.p
 let phase='ready',elapsed=0,wait=0,reels=0,points=0,misses=0
 let biteTime=1.47
 g.say('拋竿後等浮標下沉，看到驚嘆號就點「提竿」。')
 g.button('拋竿')
 function miss(early){
  phase='miss';elapsed=0;misses++
  g.say(early?'魚還在試探，等驚嘆號出現再提竿。':'魚溜走了！看到驚嘆號就立刻提竿。','miss')
  g.button('再拋一次');g.sound.play('close')
 }
 function act(){
  if(phase==='ready'||phase==='miss'){
   phase='cast';elapsed=0;reels=0
   wait=1.66+1.42*Math.random()
   biteTime=1.47+Math.min(1.1,.32*misses)
   g.say('浮標還在水面，再等一會兒。')
   g.button('提竿');g.sound.play('water')
  }else if(phase==='cast')miss(true)
  else if(phase==='bite'){
   phase='reel';points=100-Math.round(40*elapsed/biteTime);elapsed=0
   g.sound.note(4)
   g.say('咬住了！點三下「收線」，把魚拉上岸。','good')
   g.button('收線　0 / 3',true)
  }else if(phase==='reel'){
   reels++;g.sound.note(4+reels)
   g.button('收線　'+reels+' / 3',true)
   if(reels===3){
    phase='caught';elapsed=0
    g.finish(points,'釣到一尾條紋鱸！',1.08)
   }
  }
 }
 function draw(t,dt){
  elapsed+=dt
  if(phase==='cast'&&elapsed>=wait){
   phase='bite';elapsed=0;g.sound.play('tune');g.button('提竿',true)
   g.say('咬鉤了！現在提竿！','good')
  }else if(phase==='bite'&&elapsed>biteTime)miss(false)
  city(124,t,true)
  for(let a=0;a<3;a++){
   let x=270+58*a,y=36+16*sin(a*4.67+t*.86)
   line(ink,3,x-10,y-3,x,y+3,x+10,y-3)
  }
  rect(0,124,640,184,grad(124,184,'#7ec4bc','#267f8d','#144962'))
  for(let i=0;i<71;i++){
   let x=(i*97+t*18)%721-55,y=129+(47*i)%178
   rect(x,y,14+(i%9)*4,3,x>376&&x<474?'#ffe29090':'#bcf2df59',1.5)
  }
  c.save();c.translate((t*16+120)%860-79,123+1.87*sin(t*2.31))
  poly('#fc7d38',-82,-9,82,-9,62,17,-70,17)
  rect(-62,-37,120,27,cream);rect(-68,-40,130,6,red)
  rect(-39,-56,68,17,cream);rect(-45,-59,80,5,red)
  rect(-66,-24,130,4,red)
  for(let i=0;i<9;i++)rect(-58+i*13,-34,8,8,ink,2)
  for(let i=0;i<5;i++)rect(-34+i*13,-52,9,8,ink,2)
  line(ink,3,-8,-59,-8,-76);poly(red,-8,-75,15,-71,-8,-65)
  line(cream,4,-101,15,74,15)
  c.restore()
  for(let x of [528,602]){
   rect(x,198,32,121,'#734540',7);rect(x,205,9,106,'#a86946',4)
   for(let i=0;i<3;i++)rect(x-4,216+i*8,40,6,'#edb272',3)
  }
  for(let i=0;i<3;i++){
   rect(481,245+i*24,172,23,'#7e4939',4)
   rect(481,245+i*24,172,17,'#ce8850',4)
   dot(502,253+i*24,2,ink)
  }
  const u=phase==='caught'?Math.min(1,elapsed/.86):0
  const bite=phase==='bite',cast=phase==='cast'?Math.min(1,elapsed/.57):1
  const x=316+130*(1-cast)+reels*31+(bite?6*sin(t*38):0)
  const y=175-97*(1-cast)+5*sin(3.8*t)+(bite?31:0)-reels*7-u*92
  const ty=38+(bite?19:0)+10*sin(t*2)
  line('#673b35',11,625,258,525,115)
  line('#eab557',6,619,249,527,114,480,ty+27,405,ty)
  line(cream,2,405,ty,x,y)
  dot(583,213,18,ink);dot(583,213,11,gold)
  for(let i=0;i<6;i++)dot(583+6*cos(i*TAU/6),213+6*sin(i*TAU/6),2,teal)
  if(!u && cast===1){
   for(let i=0;i<2;i++){
    const f=(t*1.19+i*.5)%1
    c.save();c.translate(x,y+7);c.scale(1,.28);c.globalAlpha=1-f
    ring(0,0,19+44*f,cream,5);c.restore()
   }
  }
  dot(x,y,14,ink,21);dot(x,y,12,cream,18);dot(x,y-7,12,red,11);rect(x-2,y-30,4,14,cream)
  if(bite){
   const by=y-76+6*sin(t*14)
   dot(x,by,31,'#6a2b27');dot(x,by,27,gold);label('!',x,by,38,ink)
  }
  const swim=phase==='ready'||phase==='miss'||phase==='cast'
  const fishX=swim?154+123*sin(t*.8):x-51-73*u
  const fishY=swim?245+14*sin(t*1.44):y+36+5*sin(t*8)
  c.save();c.translate(fishX,fishY)
  if(swim&&cos(t*.8)<0)c.scale(-1,1)
  c.scale(1+u*.79,1+u*.79);c.rotate(swim?.093*sin(t*5):-.333)
  poly('#ff9367',-37,1,-75,-21,-68,0,-75,22)
  poly('#f4ab68',-21,-17,-29,-36,13,-17)
  dot(0,0,54,ink,25);dot(0,0,51,'#72c8bb',22);dot(6,9,42,'#ffdfa1',13)
  for(let i=-1;i<=1;i++)line('#326b75',3,-34+6*Math.abs(i),i*6-3,14,i*6-3)
  dot(32,-4,8,cream);dot(33,-4,5,ink);dot(35,-6,1.8,cream)
  dot(23,9,6,'#ef9d78',3)
  c.restore()
  if(u)burst(fishX,fishY,u)
 }
 return {action:act,draw}
}

function melody(g){
 const {c,rect,dot,line,poly,ring,label,city,burst}=g.p
 const id=g.id,len=config[id][3],needle=config[id][4]
 const keys=[...g.root.querySelectorAll('.key')],progress=g.root.querySelector('.audition')
 const palette=id==='dj'?['#714c7d','#4c3967']:id==='band'?['#a34937','#713c32']:['#548f90','#2d5768']
 const seq=[]
 while(seq.length<len){
  const n=Math.floor(Math.random()*4)
  if(n!==seq.at(-1))seq.push(n)
 }
 progress.innerHTML='<span>·</span>'.repeat(len)
 const steps=[...progress.children]
 let phase='ready',elapsed=0,pulse=0,active=-1,heard=0,played=0,tries=0
 function light(key=-1){
  active=key;pulse=.419
  keys.forEach((k,i)=>k.classList.toggle('pulse',key===i))
  if(key>=0)g.sound.note([0,1,2,4][key])
 }
 function leds(i,n){
  const led=steps[i]
  led.textContent=n==null?'·':n+1
  led.classList.toggle('filled',n!=null)
  led.style.background=n==null?'':colors[n]
 }
 function lock(value){for(let k of keys)k.setAttribute('aria-disabled',String(value))}
 function action(){
  if(phase==='listen'||phase==='win')return
  phase='listen';elapsed=0;heard=0;played=0
  lock(true);light()
  steps.forEach((_,i)=>leds(i))
  g.say('先看亮起的數字，記住順序。')
  g.button('播放中…',false,true)
 }
 function note(n){
  if(phase!=='reply')return
  light(n)
  if(n!==seq[played]){
   tries++
   g.say('第 '+(played+1)+' 個音換成 '+(seq[played]+1)+'。再從頭接一次。','miss')
   played=0;steps.forEach((_,i)=>leds(i))
   return
  }
  leds(played,n);played++
  if(played===len){
   phase='win';elapsed=0;lock(true)
   g.finish(Math.max(60,100-tries*8),id==='dj'?'接拍成功！':id==='busker'?'月台合奏成功！':'樂團合奏成功！',.82)
  }else g.say('接得好！還有 '+(len-played)+' 個音。','good')
 }
 lock(true)
 keys.forEach((k,n)=>k.addEventListener('click',()=>note(n)))
 g.say('聽 '+len+' 個音，再按順序彈回來。靜音時看亮起的數字。')
 g.button('播放旋律')
 function draw(t,dt){
  elapsed+=dt
  if(active>=0&&(pulse-=dt)<=0)light()
  if(phase==='listen'&&elapsed>=.306+heard*.681){
   if(heard<len){
    const n=seq[heard]
    light(n);leds(heard,n);heard++
   }else{
    phase='reply';lock(false);light()
    steps.forEach((_,i)=>leds(i))
    g.say('換你了！點按色鍵，或用鍵盤 1–4。')
    g.button('再聽一次')
   }
  }
  if(id==='dj')city(151,t,true)
  else{
   rect(0,0,640,171,palette[1])
   for(let i=0;i<6;i++)for(let j=0;j<10;j++){
    const x=j*77-(i%2)*38,y=i*28
    rect(x,y,75,26,palette[0],2)
    if(id==='busker')rect(x,y,75,3,'#acd4bb98')
   }
   if(id==='busker'){
    rect(0,69,640,35,'#f9dfaa');rect(0,73,640,5,ink)
    for(let i=0;i<21;i++)poly(ink,32*i,86,32*i+11,79,32*i+22,86,32*i+11,96)
   }
  }
  rect(0,147,640,165,palette[1])
  for(let i=0;i<15;i++)line('#fff2a137',2,i*46,148,i*59-66,308)
  for(let i=0;i<=14;i++){
   let u=i/14,x=u*640,y=4+163*u*(1-u),p=Math.max(0,u-1/14)
   line(ink,3,p*640,4+163*p*(1-p),x,y)
   line(ink,4,x,y,x,y+11)
   dot(x,y+16,12,'#ffd45347');dot(x,y+16,7,i%2?cream:gold)
  }
  // A wooden stereo with twin speakers, a dancing VU meter and a spinning record.
  for(const x of [109,531]){
   rect(x-76,92,152,193,'#4d2e2d',14)
   rect(x-72,85,144,189,'#e89550',14)
   rect(x-65,93,130,173,ink,10)
   for(let j of [-1,1]){
    dot(x+j*50,106,4,'#b6beab')
    dot(x+j*50,252,4,'#b6beab')
   }
   const kick=active<0?sin(t*4)*1.3:8*pulse/.419
   dot(x,131,21,'#78958e');dot(x,131,16,'#122e3d');dot(x,131,9,gold)
   dot(x,206,47+kick,'#0f202f')
   ring(x,206,42+kick,active<0?'#749393':colors[active],4)
   dot(x,206,31+kick*.65,'#454e62');dot(x,206,18+kick*.4,active<0?red:colors[active])
   ring(x,206,9+kick*.4,cream,2)
  }
  rect(190,79,260,212,'#492e30',19);rect(190,70,260,210,teal,19)
  rect(198,78,244,193,'#eac68e',13)
  rect(210,93,220,162,ink,11)
  dot(301,174,75,'#101c29')
  for(let j=0;j<5;j++)ring(301,174,43+j*6,'#334455',1.5)
  const spin=t*2.1
  for(let j=0;j<2;j++)ring(301,174,55,'#fff3d62e',25,spin+j*PI,spin+.403+j*PI)
  dot(301,174,36,active<0?gold:colors[active])
  label(active<0?needle:String(active+1),301,176,active<0?14:38,ink)
  line('#181a24',12,395,121,391,179,351,211)
  line(cream,7,395,118,390,175,351,207)
  dot(395,118,14,gold);dot(395,118,7,ink)
  line(red,13,358,201,349,208)
  for(let i=0;i<7;i++)for(let j=0;j<4;j++){
   const lit=j<=Math.floor(1+sin(t*6+i)+pulse*(active<0?0:4))
   rect(367+i*7,237-j*6,5,4,lit?colors[3-j]:'#486566',1)
  }
  if(phase==='win')burst(301,174,Math.min(1,elapsed/.82))
 }
 return {draw,action,note}
}
export function startGame(id,api){
 const [title,eyebrow,artwork,length]=config[id]
 api.modal('arcade',title,eyebrow,artwork,content(!!length),true)
 const root=document.getElementById('cs-game')
 const canvas=root.querySelector('canvas'),play=root.querySelector('.play'),message=root.querySelector('.message')
 let result=null,last=performance.now(),t=0
 const g={id,root,p:pen(canvas.getContext('2d')),sound:api.sound,
  say(text,tone=''){message.textContent=text;message.className='message '+tone},
  button(text,accent=false,disabled=false){
   play.textContent=text
   play.className='btn play '+(accent?'gold':'main')
   play.setAttribute('aria-disabled',String(disabled))
  },
  finish(score,caption,delay){
   if(result)return
   result={score,caption,delay}
   this.say(caption,'good');this.button(score+' 分',true,true)
  }
 }
 const game=id==='baseball'?baseball(g):id==='fishing'?fishing(g):melody(g)
 const open=()=>root.isConnected&&!root.closest('[hidden]')
 function action(){
  if(open()&&!result&&play.getAttribute('aria-disabled')!=='true')game.action()
 }
 play.addEventListener('click',action)
 if(!length)canvas.addEventListener('click',action)
 root.addEventListener('keydown',e=>{
  if(e.altKey||e.metaKey||e.ctrlKey||result||!open())return
  if(game.note&&/^[1-4]$/.test(e.key)){
   e.preventDefault()
   if(!e.repeat)game.note(Number(e.key)-1)
  }else if(e.repeat&&(e.key===' '||e.key==='Enter'))e.preventDefault()
 })
 play.focus({preventScroll:true})
 function frame(now){
  if(!open())return
  const dt=document.hidden?0:Math.max(0,Math.min(.082,(now-last)/1000))
  last=now;t+=dt
  game.draw(t,dt)
  if(result&&(result.delay-=dt)<=0){
   api.win(result.score,result.caption)
   return
  }
  requestAnimationFrame(frame)
 }
 frame(last)
}

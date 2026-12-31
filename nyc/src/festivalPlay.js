import {makeGame,activityInfo,press,step,fire,finishFree,canFinish,raceKey,nightKey,racePlace,lights,beats} from './festivalGames.js'
import {festivalRace} from './festivalRace.js'
import {festivalShow} from './festivalShow.js'
import {festivalDraw,paint} from './festivalDraw.js'
import {localNames} from './atlas.js'

const progress=s=>{
 switch(s.key){
 case 'run':case 'bikes':return s.distance/s.length
 case 'drop':return s.t/10
 case 'fourth':return s.hits/4
 case 'tree':return s.hits/12
 case 'pumpkins':return s.idx/10
 case 'parade':return s.t/20
 case 'streets':return s.found.length/3
 case 'art':return s.strokes.filter(a=>a.points.length>1).length/3
 case 'opener':return s.idx/5
 default:return s.idx/beats(s.key)
 }
}
function info(s){
 switch(s.key){
 case 'run':case 'bikes':
  return racePlace(s)+'　·　'+(progress(s)*(s.key==='run'?26.2:40)).toFixed(1)+' mi　·　補水 '+s.water
 case 'art':return '色彩 '+(s.color+1)+'　·　已畫 '+s.strokes.length+' 筆'
 case 'fourth':return s.hits>=4?'可以繼續放煙火，或收下回憶':'夜空中的煙火　'+s.hits+' / 4'
 case 'drop':return s.t<10?'午夜前，許個願吧':'新年快樂！'
 case 'opener':return '第 '+Math.min(s.idx+1,5)+' 球　·　'+s.hits+' 支安打'
 case 'tree':return '第 '+(s.round+1)+' 輪　·　'+(s.show<lights[s.round].length*.82?'看亮燈順序':'點亮彩燈')
 case 'streets':return '補給站 '+s.found.length+' / 3　·　'+s.idx+' 個街口'
 case 'pumpkins':return '燈門 '+s.hits+' / 10　·　'+Math.ceil(Math.max(0,20.5-s.t))+' 秒'
 case 'parade':return '穩住 '+s.hits.toFixed(1)+' 秒　·　剩 '+Math.ceil(Math.max(0,20-s.t))+' 秒'
 default:return '踩中 '+s.hits+' 拍　·　'+s.idx+' / '+beats(s.key)
 }
}
function binding(key,code){
 if(/^Digit[1-5]$/.test(code))return Number(code.slice(5))-1
 if(key==='streets')return ['ArrowLeft','ArrowUp','ArrowDown','ArrowRight'].indexOf(code)
 if(['opener','drop'].includes(key))return code==='Space'?0:-1
 if(['parade','pumpkins'].includes(key))return ['ArrowLeft','ArrowRight'].indexOf(code)
 return code==='ArrowLeft'?0:code==='ArrowRight'?2:code==='Space'||code==='ArrowUp'?1:-1
}
export function playFestival(api,config,done){
 const {key,party,who}=config
 const [heading,help,buttons]=activityInfo[key]
 const race=raceKey(key),show=nightKey(key),art=key==='art'
 const s=makeGame(key),active=new Map(),held=new Set()
 const controller=new AbortController()
 const on=(el,name,fn)=>el.addEventListener(name,fn,{signal:controller.signal,capture:true})
 const root=document.createElement('section')
 root.id='festivalPlay'
 root.className=(race||show?'fullScene ':'boardScene ')+key
 root.setAttribute('aria-label',heading)
 const names=party.slice(0,3).map(id=>localNames[id]).join('、')
 const colors=key==='tree'?[0,1,3,2]:[0,1,2,3]
 const helpKeys=race?'← → 換道　·　空白鍵前進':key==='streets'?'方向鍵移動':art?'滑鼠或手指拖曳':buttons.length===1?'空白鍵':buttons.length===2?'← →':buttons.map((_,i)=>String(i+1)).join('　')
 root.innerHTML='<canvas aria-label="'+heading+'"></canvas>'+
  '<div class="playTop"><span class="scoreTitle">'+heading+'<small></small><span class="raceMeter"><i></i></span></span><button data-pause aria-label="暫停">Ⅱ</button></div>'+
  '<div class="playFeedback"></div>'+(key==='drop'?'<b id="secondsLeft"></b>':'')+
  '<div class="playControls">'+(who?'<span class="companion">'+api.face(who,'happy')+'和'+localNames[who]+'一起</span>':'')+
  '<div class="playPad">'+buttons.map((label,i)=>'<button data-key="'+i+'" style="--accent:'+
   (['art','fourth','tree','pride','lunar'].includes(key)&&i<4?paint[colors[i]]||'#ffe7ae':i===1||buttons.length===1?'#ffcf5c':'#fff1c5')+'">'+label+'</button>').join('')+
   (art||key==='fourth'?'<button data-finish disabled>完成</button>':'')+'</div></div>'+
  '<div class="playCover"><div><div class="atFest">'+config.title+'</div><h2>'+heading+'</h2><p>'+help+'</p><small>'+helpKeys+'</small>'+
  '<div class="withFest">'+party.slice(0,3).map(id=>api.face(id,'happy')).join('')+'<span>'+names+'<br>一起參加</span></div>'+
  '<button data-start>開始</button><button data-exit>回活動日曆</button></div></div>'
 const get=q=>root.querySelector(q),canvas=get('canvas'),cover=get('.playCover')
 const keys=[...root.querySelectorAll('[data-key]')],resume=get('[data-start]'),finish=get('[data-finish]')
 const hint=get('.playFeedback'),caption=get('.scoreTitle small'),bar=get('.raceMeter i')
 const count=get('#secondsLeft')
 let screen,paused=true,closed=false,last=0,frameId,stroke=null,remaining=.8
 api.close();api.lock(true);api.engine.stop();api.engine.flags.festivalPlay=true
 api.sound.setCue('festival/'+key)
 document.getElementById('hud').inert=true
 document.body.append(root)
 function clearHeld(){
  stroke=null;active.clear();held.clear()
  for(const b of keys)b.classList.remove('pressed')
 }
 function close(points){
  if(closed)return
  closed=true;cancelAnimationFrame(frameId);controller.abort()
  if(__QA__)delete window.Q.play
  screen?.dispose();root.remove()
  api.engine.flags.festivalPlay=false;api.lock(false)
  document.getElementById('hud').inert=false
  done(points)
 }
 function pause(){
  if(closed||paused||s.finished)return
  paused=true;clearHeld();cover.hidden=false;resume.textContent='繼續';resume.focus()
 }
 function start(){
  if(!paused||closed)return
  paused=false;cover.hidden=true;last=performance.now();api.sound.play('tap')
 }
 function paintHUD(){
  const text=info(s)
  if(caption.textContent!==text)caption.textContent=text
  bar.style.width=Math.min(100,100*progress(s))+'%'
  if(count)count.textContent=s.t>=11?'':String(Math.max(0,Math.ceil(10-s.t)))
  if(finish)finish.disabled=!canFinish(s)
  if(art)for(const [j,b] of keys.entries())b.classList.toggle('paintChoice',j===s.color)
  const flash=s.finished?(race?'抵達終點！':'完成！'):s.flash>0?s.message:''
  hint.hidden=!flash
  if(hint.textContent!==flash)hint.textContent=flash
  if(s.sound){
   if(s.sound==='note')api.sound.note((s.idx+Math.floor(s.t))%6)
   else api.sound.play(s.sound==='no'?'tap':s.sound==='star'?'heart':'pick')
   s.sound=''
  }
 }
 function tick(dt){
  if(paused||closed)return
  if(s.finished){remaining-=dt;if(remaining<=0)close(s.score);return}
  while(dt>0){
   const stepSize=Math.min(dt,1/60)
   step(s,stepSize,held);dt-=stepSize
  }
 }
 function frame(now){
  const dt=Math.min(.15,Math.max(0,(now-last)/1000));last=now
  tick(dt)
  if(closed)return
  if(!paused){screen.render(s);paintHUD()}
  frameId=requestAnimationFrame(frame)
 }
 function down(k,keyId){
  if(paused||s.finished||!keys[k]||active.has(keyId))return
  active.set(keyId,k);keys[k].classList.add('pressed');held.add(k)
  press(s,k)
 }
 function up(id){
  const k=active.get(id);active.delete(id)
  if(k!==undefined&&![...active.values()].includes(k)){keys[k].classList.remove('pressed');held.delete(k)}
 }
 function coords(ev){
  const area=canvas.getBoundingClientRect(),clamp=n=>Math.max(0,Math.min(1,n))
  return [clamp((ev.clientX-area.x)/area.width),clamp((ev.clientY-area.y)/area.height)]
 }
 function draw(ev){
  if(!stroke||ev.pointerId!==stroke.id||stroke.points.length>400)return
  const [x,y]=coords(ev)
  stroke.points.push([x*760,y*500])
 }
 on(resume,'click',start)
 on(get('[data-pause]'),'click',pause)
 on(get('[data-exit]'),'click',()=>close(null))
 if(finish)on(finish,'click',()=>{if(!paused)finishFree(s)})
 keys.forEach((b,i)=>{
  on(b,'pointerdown',ev=>{ev.preventDefault();b.setPointerCapture(ev.pointerId);down(i,ev.pointerId)})
  on(b,'lostpointercapture',ev=>up(ev.pointerId))
  on(b,'click',ev=>{if(!ev.detail){down(i,'click');up('click')}})
 })
 on(canvas,'pointerdown',ev=>{
  if(paused||s.finished)return
  const [x,y]=coords(ev)
  if(art&&!stroke&&s.strokes.length<128){
   canvas.setPointerCapture(ev.pointerId)
   stroke={color:s.color,id:ev.pointerId,points:[]}
   s.strokes.push(stroke);draw(ev)
  }else if(key==='fourth')fire(s,x,Math.min(.5,y),s.color)
  else if(key==='streets'){
   const diff=Math.round((y*500-51)/99)*5+Math.round((x*760-167)/106)-s.pos
   press(s,[-1,-5,5,1].indexOf(diff))
  }else if(key==='tree')press(s,Math.round((x*760-170)/140))
  else if(key==='lunar'||key==='pride')press(s,Math.round((x*760-181)/199))
  else if(buttons.length===1)press(s,0)
 })
 on(canvas,'pointermove',draw)
 for(const act of ['pointerup','pointercancel'])on(window,act,ev=>{up(ev.pointerId);if(stroke?.id===ev.pointerId)stroke=null})
 on(window,'keydown',ev=>{
  if(ev.altKey||ev.ctrlKey||ev.metaKey)return
  ev.stopImmediatePropagation()
  if(ev.code==='Escape'){ev.preventDefault();if(paused)close(null);else pause();return}
  if(paused){
   if(ev.code==='Space'||ev.code==='Enter'&&ev.target!==get('[data-exit]')){ev.preventDefault();if(!ev.repeat)start()}
   return
  }
  const k=binding(key,ev.code)
  if(k>=0){ev.preventDefault();if(!ev.repeat)down(k,ev.code)}
  if(ev.code==='Enter'&&finish&&!ev.repeat)finishFree(s)
 })
 on(window,'keyup',ev=>up(ev.code))
 on(window,'blur',ev=>{if(ev.target===window)pause()})
 on(document,'visibilitychange',()=>{if(document.hidden)pause()})
 on(window,'resize',()=>{if(paused)screen.render(s)})
 try{
  screen=race?festivalRace(canvas,config):show?festivalShow(canvas,config):festivalDraw(canvas)
  screen.render(s);paintHUD()
  resume.focus()
  if(__QA__)window.Q.play={s,tick,held,paintHUD,start,down,up,render:()=>screen.render(s)}
  frameId=requestAnimationFrame(frame)
 }catch(error){close(null);throw error}
}

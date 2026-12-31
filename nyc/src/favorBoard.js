export function favorBoard(event,steps,btn){
 const favor=event.favor,mode=favor.mode
 const instructions={search:'找出兩個關鍵線索；點錯可以再試。',order:'依故事順序點三張卡；不設計時。',route:'從起點出發，每次點相鄰一格，走到終點。'}
 const current=steps.at(-1)??favor.start
 const progress=mode==='route'?steps.length+' 步':steps.length+' / '+favor.answer.length
 const tiles=favor.tiles.map(([label],i)=>{
  const selected=steps.includes(i),start=mode==='route'&&i===favor.start,goal=mode==='route'&&i===favor.goal
  if(mode==='route'&&!favor.open.includes(i))return '<span class="favorBlocked" aria-label="封路">×</span>'
  const prefix=start?'起點 · ':goal?'終點 · ':''
  return btn('newsFavorStep:'+i,(selected||start?'✓　':'')+prefix+label,'favorTile'+(selected||start?' picked':'')+(goal?' goal':''),selected||start)
 }).join('')
 return '<p class="favorPrompt">'+favor.prompt[0]+'</p><p class="sub">'+instructions[mode]+'　·　'+progress+'。每一步都會自動存檔。</p><div class="favorBoard '+mode+'" aria-label="'+instructions[mode]+'">'+tiles+'</div>'+
  (mode==='route'?'<p class="sub">目前在「'+favor.tiles[current][0]+'」。</p>':'')
}

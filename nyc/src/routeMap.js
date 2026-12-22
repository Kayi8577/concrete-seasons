import {places} from './atlas.js'

// A pocket map of the playable districts. Distances are deliberately compressed
// so the islands, the tram crossing, and the harbor all fit on a phone screen.
const stops={
  park:[179,77],bronx:[346,55],times:[78,154],manhattan:[189,202],
  island:[302,142],queens:[452,148],brooklyn:[314,260],staten:[75,307],roof:[449,303]
}
const ink='#44342c',paper='#fff8de',leaf='#40845e',red='#e45031',navy='#204f59'
const times=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
const path=(d,fill='none',stroke='none',sw=1)=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`
const circle=(x,y,r,fill,stroke='none',sw=1)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`
const box=(x,y,w,h,r,fill,stroke='none',sw=1)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`
const drawing=(x,y,inside,s=1,rotate=0)=>`<g transform="translate(${x} ${y}) rotate(${rotate}) scale(${s})">${inside}</g>`
const use=(name,x,y,s=1,angle=0)=>drawing(x,y,`<use href="#cs-atlas-${name}"/>`,s,angle)
const colorIcon=(d,c)=>path(d,c,ink,1.8)
const line=(d,col=ink,w=1.7)=>path(d,'none',col,w)
const shadow=(w=25)=>`<ellipse cy="-1" rx="${w}" ry="4.3" fill="#76573b" opacity=".23"/>`
const definitions=`
<defs>
 <linearGradient id="cs-atlas-water" x2=".24" y2="1">
  <stop stop-color="#83c9d2"/><stop offset=".62" stop-color="#8cd6db"/><stop offset="1" stop-color="#64b4c6"/>
 </linearGradient>
 <pattern id="cs-atlas-streets" patternUnits="userSpaceOnUse" width="31" height="20" patternTransform="rotate(26)">
  ${path('M0 0V20 M15 0V20 M0 9H31','none','#fff5d9',2.8)}
  ${box(3,1,9,5,1.5,'#e2a876')}${box(18,12,10,6,1.5,'#e2b177')}
 </pattern>
 <g id="cs-atlas-tree">
  ${shadow(5)}${line('M0 -1v-6','#7d5737',2.3)}
  ${circle(0,-9,5.6,'#4a9260','#467d53',1.1)}${circle(-1.2,-11,4,'#9aca57')}${circle(-2,-12.6,1.7,'#cce881')}
 </g>
 <g id="cs-atlas-boat">
  ${colorIcon('M-10 -3H11L7 1H-6Z',paper)}
  ${colorIcon('M-1 -5V-21L-9 -5Z','#fffdf3')}${colorIcon('M2 -6V-17L8 -6Z',red)}
  ${line('M-12 5q5 3 10 0t10 0','#defbf6',2)}
 </g>
 <g id="cs-atlas-cloud" fill="#fffbee">
  <path d="M-20 0C-23 -6 -16 -10 -11 -8C-9 -19 8 -20 9 -9C19 -13 24 -1 18 0Z"/>
 </g>
</defs>`
const coasts=[
 ['#bfd79c','M-6 -5H134Q124 13 117 15L113 12Q98 27 102 34L80 67L70 65L58 90L45 98L37 116L29 114L18 137L7 142L13 156L-6 176Z',false],
 ['#f4d39b','M223 -6L270 -6L250 27L262 44L241 68L229 87L228 104L213 132L221 145L210 175L193 183L176 203L151 209L130 236Q112 243 111 221L115 197L111 187L127 154L131 130L159 85L180 46Z',true],
 ['#ebc38b','M290 -7H529V39L486 42L478 35L442 49L433 61L408 52L396 63L370 52L358 63L327 58L304 70L269 69L258 47L267 39L260 30Z',true],
 ['#f1cf92','M296 78L266 113L244 156L243 167L254 161L283 120L301 83Z',false],
 ['#f8d49b','M523 74V330L487 321L462 329L405 320L395 331L371 316L352 317L324 302L323 310L286 314L262 303L231 305L226 283L222 279L217 267L223 249L217 241L243 215L236 203L265 173L270 165L291 159L312 118L308 111L318 90L341 80L364 89L380 79L401 91L414 86L428 94L446 75L482 71L489 81Z',true],
 ['#acd696','M-6 288L16 278L44 249L75 235L100 252L116 281L136 295L114 318L86 334L82 349H-6Z',true]
]
function geography(){
 const land=coasts.map(([color,d,streets])=>
  path(d,color,'#70b3b6',9)+path(d,color,'#fff0c5',4)+
  (streets?`<g opacity=".68">${path(d,'url(#cs-atlas-streets)')}</g>`:'')).join('')
 const parks=[
  'M183 21L211 35L174 103L144 86Z',
  'M338 181Q341 152 379 156L393 200L364 208Z',
  'M275 280L291 280L294 299L268 297Z',
  'M423 96L460 88L480 121L448 149L408 135Z',
  'M377 12L428 -5L442 11L424 33L390 33Z',
  'M14 283L61 251L86 269L73 308L21 339L-7 336Z',
  'M449 221L476 195L520 187L527 223L508 249L462 243Z'
 ].map(d=>path(d,'#a3c86b','#d8dc8c',2.7)).join('')
 const woods=[[4,64],[26,95],[38,28],[53,36],[64,24],[67,14],[96,21],[117,5],[189,35],[214,17],[154,84],[415,18],[435,19],[395,29],[451,41],[356,185],[369,192],[449,115],[480,215],[501,210],[489,226],[278,292],[23,279],[41,270],[26,311],[356,310],[390,282],[400,291]].map(([x,y],i)=>use('tree',x,y,.79+.29*(i%3))).join('')
 const waves=[[21,197],[25,227],[79,213],[115,99],[146,320],[142,247],[197,284],[166,300],[222,318],[261,332],[373,72],[492,58],[201,112],[260,90],[292,70],[68,181],[90,59],[82,79]]
 return box(0,0,520,340,0,'url(#cs-atlas-water)')+
  waves.map(([x,y],i)=>drawing(x,y,line('M-9 0q4 3 9 0t9 0','#d7f5e8',2),.67+(i%3)*.26)).join('')+
  land+parks+woods+line('M282 170q53 14 86 42t89 24l76 26','#f8e9b9',4)+
  path('M367 242Q387 240 392 258L385 265L394 272Q378 279 368 265L363 252Z','#92c9ce')+
  use('boat',42,213,1.08,-8)+use('boat',494,66,.75,-4)+
  drawing(166,296,liberty,.89)+
  use('cloud',49,54,1.32)+use('cloud',112,27,.83)+use('cloud',467,30,1.22)+
  use('cloud',409,202,.92)+use('cloud',11,119,.77)
}
function connections(){
 const lines=[
  ['M329 30Q258 11 222 36T170 73L106 139','#366e61'],
  ['M96 154Q130 154 145 172L188 198Q232 228 284 200T400 158L453 145','#92589c'],
  ['M194 180Q233 162 264 112L287 88L308 90','#963f36'],
  ['M295 143Q248 185 261 209L314 257','#377f8b'],
  ['M160 209Q172 239 226 234L270 244L316 260','#72413a'],
  ['M127 219Q118 254 144 265T114 296','#b45c2a'],
  ['M308 150Q382 167 428 242L453 291','#397a8c']
 ]
 return lines.map(([d,c])=>line(d,'#fff7d8',4.9)+`<g stroke-dasharray="4.2 5.3">${line(d,c,2.7)}</g>`).join('')+
  drawing(226,243,
   line('M-32 0H36M-15 -21V2M13 -21V2','#995546',4.4)+
   line('M-32 -1L-15 -18Q0 0 13 -18L36 0','#764139',1.84)+
   line('M-15 -21V1M13 -21V1M-30 0H36','#ffe2ab',1.7),1,-12)
}

const liberty=`<ellipse cy="-2" rx="21" ry="5" fill="#81b875" stroke="#fff1ce" stroke-width="2"/>`+
 box(-11,-9,22,8,1,'#eeb878',ink,1.4)+box(-9,-16,18,8,1,'#d58a59',ink,1.4)+
 colorIcon('M-7 -16L-4 -33L-11 -42L-8 -45L-2 -38H3L8 -29L6 -25L8 -16Z','#359579')+
 line('M-3 -32L-4 -20M0 -31L1 -21','#85d7b7',1.7)+
 circle(0,-40,5,'#75c9a0',ink,1.45)+colorIcon('M-6 -42L-10 -48L-4 -46L-3 -51L0 -47L4 -51L4 -45L10 -47L6 -42Z','#55b197')+
 box(-15,-51,7,6,2,'#eaa444',ink,1.4)+colorIcon('M-12 -51Q-18 -55 -10 -61Q-11 -58 -9 -56T-12 -51Z','#ff9f21')

// Landmarks are miniature pieces of the playable scenes, drawn in local units
// above each label. The text, marker and illustration share a single hit target.
function pictures() {
 const tower=(x,h,w,paint,n=3)=>drawing(x,0,
  box(-w/2,-h,w,h,1.4,paint,ink,1.75)+
  times(n,i=>line('M'+(-w*.25)+' '+(-h+5+i*6)+'h'+w*.5,'#ffe3a0',2.6)))
 const buildings=shadow(34)+tower(-18,26,16,'#dd8260')+tower(20,29,15,'#69a8ac')+
  line('M0 -57v27',ink,2.4)+colorIcon('M-12 0V-27H-8V-37H-4V-45H4V-37H8V-27H12V0Z','#608aa3')+
  line('M-4 -29V-4M0 -37V-4M4 -29V-4','#f4ebc7',1.6)
 const pond=`<ellipse cy="-4" rx="32" ry="7" fill="#53b8b8" stroke="#567858" stroke-width="1.8"/>`
 const trees=pond+use('tree',-24,-6,1.28)+use('tree',-11,-8,1.85)+use('tree',15,-7,1.66)+use('tree',26,-3,1.32)+
  line('M-19 -1Q0 -23 19 -1','#704835',5)+line('M-19 -3Q0 -25 19 -3','#f48a64',3)+line('M-7 -3h11','#c0f4de')
 const bat=drawing(0,-20,colorIcon('M-30 9L23 -16Q33 -19 35 -12Q36 -6 28 -4L-27 13L-29 16L-33 9Z','#eda655'))
 const baseball=shadow(28)+bat+circle(0,-18,16,'#fffbe9',ink,1.9)+
  line('M-11 -29Q2 -18 -11 -7M11 -29Q-2 -18 11 -7',red,2)+
  times(4,i=>drawing(0,-27+i*6,line('M-10 1l4 -1M6 -1l4 1',red,1.5)))
 const broadway=shadow(29)+tower(-16,33,16,'#487582')+tower(14,39,15,'#ba5153')+
  drawing(0,-15,box(-28,-11,56,22,4,red,ink,1.8)+box(-24,-7,48,14,2,navy)+
   times(8,i=>circle(-21+6*i,-9,1.21,paper)+circle(-21+6*i,9,1.21,paper))+
   times(3,i=>drawing(-14+14*i,0,path('M0 -6L2 -2L6 -2L3 1L4 6L0 3L-4 6L-3 1L-6 -2L-2 -2Z','#ffd44d'))),1,-8)
 const tram=line('M-53 -27L26 -49',ink,2.7)+line('M-15 -36l14 14l12 -21M-1 -22V-36',ink,2.6)+
  line('M-17 -37L15 -46',ink,5)+circle(-9,-39,2.3,'#f4c188')+circle(8,-44,2.3,'#f4c188')+
  box(-26,-30,52,29,7,'#ed3c2f',ink,2.2)+
  box(-23,-26,46,13,3,'#2a5e73',ink,1.6)+line('M-9 -26v12M9 -26v12','#fff4d4',2)+
  line('M-18 -22l5 -3M-3 -21l6 -3M14 -22l4 -2','#9edaca',1.9)+line('M-21 -9h42','#fff6e4',2.5)
 const market=shadow(30)+box(-20,-25,40,23,2,'#dc9253',ink,2)+box(-15,-21,30,14,1,paper,ink,1.5)+
  colorIcon('M-28 -21L-19 -33H19L28 -21Z','#cf4634')+
  times(7,i=>box(-28+i*8,-23,8,8,3.8,i%2?paper:'#ed5142',ink,1.3))+
  times(4,i=>circle(-12+i*8,-10,3.5,i%2?'#fd9256':'#92b442',ink,1.2))+
  box(-23,-8,46,7,1.6,'#9c512f',ink,1.6)+line('M-25 -18v13M25 -18v13',ink,1.4)+
  circle(-25,-11,4,red,ink,1.3)+circle(25,-11,4,red,ink,1.3)
 const brick=shadow(32)+tower(-17,28,20,'#d15d42',3)+tower(6,36,25,'#bf6148',4)+
  line('M-29 -29h24M-8 -37h28',ink,3)+line('M-1 -31l11 8l-11 8l11 8',ink,1.8)+
  drawing(20,-14,line('M-7 13l3 -14M7 13L4 -1',ink,2.5)+box(-10,-16,20,18,2,'#b27751',ink,2)+
   colorIcon('M-14 -16L0 -24L14 -16Z',navy)+line('M-9 -10H9M-9 -5H9',ink,1.45))
 const boat=line('M-37 -1q5 4 12 0t12 0t12 0t12 0t12 0t12 0','#e5faf3',2.4)+
  colorIcon('M-34 -12H34L28 -3H-25Z',navy)+box(-26,-23,52,13,2,'#ff8b1b',ink,1.6)+
  box(-23,-31,13,8,2,'#fb9224',ink,1.7)+box(10,-31,13,8,2,'#fb9224',ink,1.7)+
  line('M-19 -27H-15M14 -27H18M-6 -14h12',navy,2.4)+line('M-31 -10H31','#ff9b19',4.1)+
  times(7,i=>box(-23+7*i,-20,4.5,4.7,.86,navy))+line('M0 -24V-40M-5 -34H5',ink,2)
 const home=shadow(36)+use('tree',-23,-3,1.69)+use('tree',23,-3,1.36)+
  box(-17,-24,34,22,1.8,'#bd593e',ink,2)+colorIcon('M-22 -22L-15 -33H15L22 -22Z','#197762')+
  box(-6,-14,12,12,1,'#ffda86',ink,1.8)+box(-13,-28,26,10,2,'#df3225',ink,1.4)+
  '<text x="0" y="-20" fill="#fff8d3" font-family="Arial" text-anchor="middle" font-size="7.4" font-weight="900">ON AIR</text>'+
  line('M12 -33V-43',ink,2)+circle(12,-43,2.8,red,ink,1.3)+
  line('M6 -47q-3 4 0 8M18 -47q3 4 0 8M2 -50q-6 7 0 14M22 -50q6 7 0 14',red,1.9)
 return {island:tram,staten:boat,brooklyn:brick,manhattan:buildings,times:broadway,queens:market,park:trees,roof:home,bronx:baseball}
}
const artwork=pictures()
function marker(id,here,selected,visited) {
 const [x,y]=stops[id],name=places[id][0],w=name.length*18+32
 const current=here===id,chosen=selected===id
 const active=current?'，目前位置':visited.has(id)?'，去過':''
 let dot=circle(0,0,5.6,'#f4dfb1','#a47d54',1.7)
 if(visited.has(id))dot=circle(0,0,7.1,'#2d8267')+line('M-3 0l2.3 2.4 4.3 -5.2',paper,1.85)
 if(current)dot=colorIcon('M0 10Q-8 2 -8 -3A8 8 0 1 1 8 -3Q8 2 0 10Z',red)+circle(0,-3,3.2,paper)
 const artY=id==='island'?-19:-16
 return `<g data-do="select:${id}" class="route-stop" role="button" tabindex="0" aria-label="${name}${active}" aria-pressed="${chosen}" transform="translate(${x} ${y})">
  ${box(-w/2,-51,w,68,13,'transparent')}
  ${drawing(0,artY,artwork[id],id==='bronx' ? .82 : 1)}
  ${box(-w/2,-13,w,32,15,'#87654b')}
  ${chosen?box(-w/2-3,-19,w+6,39,18,'#ffde66','#fff6bc',2):''}
  <rect class="route-title" x="${-w/2}" y="-16" width="${w}" height="32" rx="15" fill="${chosen?'#ffce42':current?'#235f58':paper}" stroke="${chosen?'#9c591c':ink}" stroke-width="${chosen?2.8:1.85}"/>
  ${drawing(14-w/2,0,dot)}
  <text x="9" y="6.3" font-size="17.7" font-weight="850" text-anchor="middle" fill="${current&&!chosen?paper:ink}">${name}</text>
 </g>`
}
const base=definitions+geography()+connections()
export function routeMap(here,selected,visited=[]) {
 const seen=new Set(visited)
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 520 340" width="100%" class="ny-trip-map" role="group" aria-label="紐約街區旅行圖" style="display:block;max-width:100%;height:auto;border-radius:17px;overflow:hidden;touch-action:manipulation" stroke-linejoin="round" stroke-linecap="round">
 <style>.ny-trip-map .route-stop{cursor:pointer;outline:none}.ny-trip-map .route-stop:hover .route-title,.ny-trip-map .route-stop:focus-visible .route-title{stroke:#c06123;stroke-width:3.6px}</style>
 ${base}
 ${Object.keys(stops).map(id=>marker(id,here,selected,seen)).join('')}
 ${box(1,1,518,338,17,'none','#57422e',2)}
 </svg>`
}

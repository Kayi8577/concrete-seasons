// Inventory illustrations, drawn on a 64-unit square. All paint is local to
// each shape, so several instances of the same icon can share a document.
const ink = '#52342c', ivory = '#fff3d2', light = '#fffdf2'
const cut = (color,d,weight=2.55) => `<path fill="${color}" stroke="${ink}" stroke-width="${weight}" d="${d}"/>`
const paint = (color,d) => `<path fill="${color}" d="${d}"/>`
const line = (color,w,d) => `<path fill="none" stroke="${color}" stroke-width="${w}" d="${d}"/>`
const oval = (color,x,y,rx,ry=rx,w=0) => `<ellipse fill="${color}" cx="${x}" cy="${y}" rx="${rx}" ry="${ry}"${w ? ` stroke="${ink}" stroke-width="${w}"` : ''}/>`
const move = (transform,drawing) => `<g transform="${transform}">${drawing}</g>`
const repeat = (n,f) => Array.from({length:n},(_,i)=>f(i)).join('')
const shine = (x,y,s=1) => move(`translate(${x} ${y}) scale(${s})`,
  cut('#ffdd6c','M0-8 Q1-1 7 0 Q1 1 0 8 Q-1 1-7 0 Q-1-1 0-8Z',1.8))

const glove = move('rotate(-12 32 34)',
  cut('#fff4d9','M18 49 Q9 42 9 33 V22 C9 16 16 15 17 21 V26 L17 12 C17 6 25 5 26 12 L26 22 V8 C26 1.5 35 1.5 35 9 V22 L36 12 C36 6 45 6 45 14 L44 32 L49 26 C55 19 61 26 57 32 L47 47 Q45 50 40 51 Z')+
  paint('#e6c390','M10.5 28 Q14 37 20 38 L24 39 Q21 34 23 31 Q27 40 34 40 Q44 40 51 32 L57 27 Q58 29 55 33 L46 46 Q43 50 39 50 L19 48 Q9 40 10.5 28')+
  line('#c89364',2,'M44 32 Q38 33 36 39 M23 29 Q30 27 35 31')+
  line(light,2.6,'M20.5 20 V12 M29.5 17 V8 M39.5 21 V13 M13 27 V22 M47 32 L52 27')+
  cut('#f7ae35','M17 46 Q31 48 44 46 Q47 46 47 50 V55 Q47 59 43 59 L17 59 Q13 59 13 55 V50 Q13 46 17 46Z')+
  paint('#d57a2b','M15 54 Q34 58 45 51 V56 Q45 58 39 58 H18 Q15 57 15 54')+
  line('#ffe48c',2,'M18 49.5 H31 M37 49.5 H40')+
  line('#b4632a',1.7,'M22 54 V58 M29 54 V58 M36 54 V58'))

const seeds = move('rotate(11 32 32)',
  cut('#ffeecc','M12 6 L51 6 L52 58 L12 58 Z')+
  paint('#e8bf83','M14 47 Q45 55 48 17 L50 50 L12 54Z')+
  cut('#dd6443','M12 6 H51 V15 Q31 18 12 15Z',2.2)+
  cut('#d9603a','M12 49 Q25 51 52 48 V58 H12Z',2.2)+
  line('#ffb373',2,'M16 9 H37 M41 9 H45 M16 52 L34 53')+
  line('#a14a33',1.6,'M19 12 V15 M26 12 V15 M33 12 V15 M40 12 V15 M47 12 V15')+
  oval('#ffda73',32,33,14,13)+
  line('#7a4b31',2.2,'M32 42 Q35 31 27 27')+
  cut('#8fba52','M32 34 Q19 35 19 24 Q30 23 32 34Z',2.1)+
  cut('#4c9b64','M32 35 Q32 23 45 23 Q45 34 32 35Z',2.1)+
  line('#d2ed8a',1.9,'M23 27 L26 28 M37 29 L41 26.5')+
  cut('#b97946','M23 43 C27 38 37 38 41 43 Q33 48 23 43Z',1.8))

const can =
  line(ink,8.7,'M42 31 C65 15 64 51 43 47 M22 30 C20 4 47 4 45 28')+
  line('#5eb3a7',4.1,'M42 31 C65 15 64 51 43 47 M22 30 C20 4 47 4 45 28')+
  line('#baf6db',1.7,'M24 18 Q29 8 39 13 M51 27 Q57 26 58 32')+
  cut('#65b9af','M25 37 Q17 34 11 22 L6 25 L19 50 H28Z')+
  paint('#34877f','M21 41 Q18 41 11 32 L20 49 L25 47Z')+
  line('#bef2d8',2,'M13 29 L17 34')+
  cut('#fac04e','M4 21 L12 15 Q16 14 16 19 L15 25 L9 30 L4 27 Q1 24 4 21Z')+
  line('#a85c2d',1.8,'M5 25 L14 18')+
  oval(ink,8,26,1)+oval(ink,11,23.5,1)+
  cut('#5cb7ac','M19 27 Q32 21 48 27 L49 50 C49 59 18 59 18 50Z')+
  paint('#2e8883','M42 29 L46.5 28 L47.5 50 Q43 57 24 54 Q43 52 42 29')+
  oval('#a6e4c8',33.5,27,15.3,4.6,2.4)+
  oval('#33776d',33.5,27,10.6,2)+
  line('#b8f0da',2.7,'M23 34 L22.5 43 M22.5 47 V48')+
  line('#276969',1.7,'M20 49 Q31 54 47 49')+
  repeat(5,i=>move(`rotate(${i*72} 34 41)`,oval(ivory,34,37,2.4,3.1)))+
  oval('#f6a634',34,41,2.8,2.8,1.3)

const tomato =
  cut('#f05439','M31 16 C10 9 1 29 8 44 C14 57 28 61 39 57 C56 56 65 34 55 21 Q46 11 31 16Z')+
  paint('#cf3330','M50 18 Q54 34 42 45 C31 54 14 50 8 40 Q15 60 36 56 Q53 57 57 40 Q61 28 50 18')+
  paint('#ff8151','M11 34 Q13 21 23 21 Q33 22 30 27 C26 34 23 40 17 40 Q11 41 11 34')+
  line('#ffc18a',3.7,'M14 32 Q15 27 20 25')+oval(light,23.8,24,1.4)+
  line('#ab3930',2,'M38 56 Q46 52 48 46')+
  cut('#77ae4d','M30 18 Q20 9 14 14 Q21 17 22 20 L16 23 Q27 25 31 21 Q35 27 45 28 L39 20 L49 18 Q44 13 34 16 Q34 11 39 7 L34 5 Q29 10 30 18Z',2.35)+
  line('#c4d967',1.9,'M34 10 L33 13 M22 15 L26 17 M35 19 L39 22')

const basket =
  cut('#a35d36','M7 32 Q31 23 57 32 L55 40 H8Z')+
  line(ink,8.6,'M12 34 C11 1 46 -4 51 34')+
  line('#df9948',4.1,'M12 34 C11 1 46 -4 51 34')+
  line('#ffe18e',1.8,'M14 21 Q18 10 29 9 M33 9 L37 10')+
  cut('#7ea149','M36 31 Q36 18 52 12 Q53 19 48 22 L59 19 Q59 29 47 34Z',2.2)+
  line('#c0db74',2.2,'M41 27 L48 18 M48 27 L54 24')+
  move('translate(17 12) scale(.44)',tomato)+
  move('translate(1 19) scale(.48)',tomato)+
  move('translate(26 20) scale(.54)',tomato)+
  cut('#e0a657','M8 34 L14 53 Q15 59 33 59 Q51 58 52 52 L57 34Z')+
  paint('#b76a36','M10 36 L53 36 L49 45 Q40 55 15 53 Q20 60 46 56 L51 52 L55 35Z')+
  line('#88492a',2,'M12 44 Q32 49 53 44 M14 50 Q32 55 51 50 M18 38 L22 56 M28 40 L29 57 M37 40 L36 57 M47 38 L43 56')+
  line('#ffd781',1.9,'M15 41 L17 41 M22 42 L26 42.5 M31 43 H35 M40 42.5 L44 42 M16 48 L19 48 M24 49 L27 49.5 M31 49.5 H34')+
  cut('#f8bd60','M8 31 Q29 35 55 31 C62 30 62 38 56 39 Q32 43 7 39 C2 38 2 30 8 31Z')+
  line('#ffeb9e',2,'M8 34 Q20 36 32 36 M38 36 L44 35.5')

const radio =
  line(ink,4.8,'M18 27 L48 5')+line('#ffc875',2,'M18 27 L48 5')+
  oval('#ffbe5b',49,5,3,3,2.1)+
  line(ink,7.7,'M15 27 V20 Q15 16 20 16 H44 Q49 16 49 20 V26')+
  line('#9d6144',3.2,'M15 27 V20 Q15 16 20 16 H44 Q49 16 49 20 V26')+
  cut('#df583f','M13 22 H51 Q59 22 59 30 V49 Q59 57 51 57 H13 Q5 57 5 49 V30 Q5 22 13 22Z')+
  paint('#ad3932','M55 26 Q59 27 57.6 48 Q58 56 50 55.5 H13 Q8 55 7 51 Q37 53 48 51 Q55 50 55 42Z')+
  line('#ffad74',2.3,'M9 30 Q9 25 15 25 H34 M39 25 H44')+
  oval('#fac36a',23,40,12.5,12.5,2.1)+oval('#724838',23,40,9.2)+
  line('#e3a054',1.7,'M17 35 H29 M15 38.5 H31 M15 42 H31 M18 45.5 H28')+
  cut('#fff3c7','M39 29 H53 V38 H39Z',2.1)+
  line('#a33c32',1.9,'M47 30 V36')+line(ink,1.6,'M42 34 V36 M50 34 V36')+
  oval('#fee29b',41,46,3.7,3.7,2)+oval('#ffce70',51,46,3.7,3.7,2)+
  line(light,1.8,'M40 45 L41 44 M50 45 L51 44')

const mint =
  cut('#4b9a65','M30 43 L20 42 L20 39 Q12 38 9 31 L12 30 Q6 27 5 19 L9 20 L7 12 L16 14 L16 11 L25 17 L25 14 Q33 20 33 28 L36 27 Q37 36 30 43Z')+
  paint('#8acc70','M10 15 L17 17 L18 14 L26 21 L26 18 Q36 28 30 39Z')+
  line('#c2e389',2.35,'M14 20 L29 40 M20 28 L20 22 M24 34 L18 33')+
  cut('#62b878','M31 44 Q26 36 30 29 L32 30 Q32 23 39 18 L40 21 Q45 13 51 13 L50 16 L59 11 L58 22 L60 22 Q59 30 55 32 L58 34 Q53 40 46 40 L47 43 Q38 47 31 44Z')+
  paint('#3b925e','M32 43 L56 17 Q58 26 51 33 L54 34 L42 39 L44 41 Q39 44 32 43')+
  line('#dafa97',2.6,'M32 43 L54 18 M39 35 L38 28 M46 28 V22 M40 35 L48 34 M46 28 L53 27')+
  line(ink,6.5,'M32 44 Q28 50 29 57')+
  line('#a7c75b',2.5,'M32 44 Q28 50 29 57')

const sunflower =
  line(ink,6.5,'M32 27 Q29 46 34 58')+line('#9ab851',2.6,'M32 27 Q29 46 34 58')+
  cut('#7fb04a','M32 55 Q13 59 11 43 Q26 41 32 55Z')+
  cut('#52964c','M33 56 Q39 41 54 42 Q54 56 33 56Z')+
  line('#bfdb74',2.4,'M18 47 L25 51 M41 51 L49 46')+
  repeat(12,i=>move(`rotate(${i*30} 32 25)`,
    cut(i%2 ? '#ffbf2d' : '#ffda4e','M32 19 C17 0 45 -4 34 18Z',2.15)+
    line('#fff094',1.9,'M30 7 Q29 9 30 11')))+
  oval('#a8602f',32,25,12.2,12.2,2.4)+oval('#78402b',33,25.8,8.8)+
  repeat(7,i=>move(`rotate(${i*360/7} 32 25)`,oval('#d7943e',32,18.8,1.35)))+
  oval('#eea044',30,24,1.3)+oval('#dc8a34',34,26,1.3)

const berry = move('rotate(14 32 32)',
  cut('#f34d44','M32 13 Q57 10 54 33 C52 46 40 58 33 59 C25 60 10 42 9 29 Q9 12 32 13Z')+
  paint('#ca3438','M49 19 Q58 30 44 48 Q32 65 24 51 Q48 48 49 19')+
  paint('#ff8060','M13 28 Q14 18 26 19 L18 36 Q12 35 13 28')+
  [[17,26],[26,29],[37,29],[46,25],[21,36],[31,37],[42,35],[26,44],[37,44],[32,51]].map(([x,y])=>
    oval('#bc3030',x,y,1.85,2.6)+oval('#ffe389',x-.4,y+.7,1.3,1.8)).join('')+
  line('#ffe2bf',2.8,'M15 23 L18 20')+
  cut('#7cad48','M31 12 Q23 5 15 11 L22 14 L14 20 Q24 21 28 17 L32 25 L36 17 Q42 22 51 19 L42 13 L47 10 Q39 8 35 12 L35 5 L30 5Z',2.3)+
  line('#c9df66',2,'M22 12 L27 13 M33 15 L32 19 M38 14 L43 16'))

const cloud = (main,shade) =>
  cut(main,'M15 42 C3 42 1 24 15 23 C16 10 35 4 42 19 C48 16 54 21 54 26 C64 27 62 42 52 42Z')+
  paint(shade,'M7 33 Q12 40 23 36 Q35 42 45 35 Q55 38 59 32 Q60 41 51 40.6 H15 Q9 40 7 33')+
  line(light,3.3,'M21 22 Q24 15 31 16 M11 30 Q12 28 15 27')
const sun =
  repeat(9,i=>move(`rotate(${40*i} 29 29)`,line(ink,5.7,'M29 4 V8')+line('#fbb832',2.1,'M29 4 V8')))+
  oval('#ffca36',29,29,16.5,16.5,2.6)+
  paint('#f8972e','M41 20 Q39 42 17 37 Q26 49 38 41 Q48 33 41 20')+
  line('#fff4a6',3.5,'M18 27 Q19 20 26 18')+oval(ivory,31,17.5,1.55)+
  move('translate(17 25) scale(.74)',cloud('#fff9dd','#eec796'))
const rain = cloud('#b4dce8','#839ec3')+
  repeat(3,i=>move(`translate(${18+i*15} ${i===1 ? 51 : 46})`,
    cut('#5ab7ea','M2 0 C3 3 6 8 0 10 C-6 11-6 5 2 0Z',2.2)+oval('#e4fcff',-1,6,1,1.6)))
const snow =
  [ink,'#9edbf2'].map((color,j)=>repeat(6,i=>move(`rotate(${60*i} 32 32)`,
    line(color,j ? 3.5 : 7.5,'M32 7 V32 M24 12 L32 19 L40 12')))).join('')+
  cut('#e3fbff','M32 22 L41 27 V37 L32 42 L23 37 V27Z',2.2)+
  oval('#70b6db',32,32,4)+oval(light,30,30,1.6)+
  oval('#b8ecff',10,10,2.5,2.5,1.7)+oval('#b8ecff',54,54,2.5,2.5,1.7)
const moon =
  cut('#ffdb65','M40 6 C18 14 24 48 57 40 C52 58 28 64 14 49 C-3 31 12 1 40 6Z')+
  paint('#ffae3e','M9 34 Q16 53 37 50 Q47 50 54 42 Q49 54 35 56 Q14 58 9 34')+
  line('#fff6b4',3.7,'M14 27 Q16 16 26 12')+oval(light,13.5,32,1.7)+
  shine(46,21,1.3)+shine(34,31,.63)+oval('#ffec9e',57,8,2.3,2.3,1.8)

const camera =
  cut('#e76446','M10 20 V15 Q10 12 13 12 H19 Q22 12 22 15 V20Z')+
  cut('#ffe5ad','M20 21 L26 10 Q27 8 30 8 H42 L47 21 Z')+
  cut('#f9e1b4','M10 18 H54 Q60 18 60 24 V48 Q60 54 54 54 H10 Q4 54 4 48 V24 Q4 18 10 18Z')+
  cut('#b9673f','M4 29 H60 V48 H4Z',2.1)+
  paint('#904731','M6 42 Q32 47 58 40 V47 H6Z')+
  line('#ffeaca',2,'M9 32 H14 M8 21 H18')+
  cut('#659593','M30 12 H39 V16 H30Z',1.65)+
  oval('#e55936',12,24,2.7,2.7,1.6)+
  oval('#55362f',34,36,17,17)+oval('#f6c585',34,35,15.6,15.6,2.4)+
  oval('#275968',34,35,11.3,11.3,2.5)+
  paint('#5ebbc0','M24 36 Q29 43 40 38 Q45 33 41 29 Q48 40 37 44 Q27 47 24 36')+
  oval('#253b4a',34,35,6.3)+oval('#eafff9',30.5,31,3)+oval('#def4e2',37,38,1.5)+shine(53,17,.85)

const book = move('rotate(10 32 32)',
  cut('#225f5a','M19 7 H50 Q53 7 53 11 V55 Q53 58 49 58 H18 C12 58 10 53 10 48 V18 Q10 7 19 7Z')+
  cut('#ffe4ac','M17 45 H51 V54 H18 Q9 51 17 45Z',2.1)+
  line('#c9894e',1.6,'M20 49 H50')+
  cut('#eb6848','M34 46 H43 V61 L38.5 57 L34 61Z',2)+
  cut('#3f9586','M19 6 H49 Q52 6 52 10 V44 Q52 46 49 46 H19 Q13 46 10 51 V16 Q10 6 19 6Z')+
  paint('#2a766f','M19 7 H22 V45 H18 Q13 45 11.4 47 V16 Q11 8 19 7')+
  line('#245958',1.8,'M21 7 V45')+
  line('#85ceb0',2.3,'M15 29 V16 Q15 11 18 11 M25 10 H41')+
  line('#ffd374',2.6,'M13 36 L18 35 M13 40 L18 39 M43 42 H48 V37')+
  cut('#ffdc78','M30 34 Q22 21 45 16 Q47 35 30 34Z',2.1)+
  line('#7d512d',2.1,'M27 38 L40 23 M35 28 L40 28'))

const cat =
  cut('#ee953e','M9 29 L9 11 Q9 5 15 9 L25 16 Q32 14 39 16 L50 9 Q55 5 55 12 V29 C66 47 50 57 32 57 C14 57-2 47 9 29Z')+
  paint('#f8bd69','M14 29 Q22 18 32 19 Q48 19 54 34 Q56 51 32 52 Q7 51 14 29')+
  cut('#f59689','M14 24 V14 L21 19Z M43 19 L50 14 V24Z',1.8)+
  paint('#b9592f','M21 18 L26 17 L26 25 Q24 27 21 18 M29 17 H35 Q32 36 29 17 M38 17 L43 18 Q39 30 38 17 M7 33 L15 35 L6 38Z M57 33 L49 35 L58 38Z')+
  paint('#fff0d1','M10 46 Q17 46 22 42 Q31 34 42 42 Q47 46 54 46 Q48 56 32 56 Q16 55 10 46')+
  oval(ink,21,34,3,4.4)+oval(ink,43,34,3,4.4)+oval(light,20.5,32.5,1)+oval(light,42.5,32.5,1)+
  oval('#ef8260',16,41,4,2.3)+oval('#ef8260',48,41,4,2.3)+
  line(ink,2,'M26 44 Q29 47 32 43 Q35 47 38 44 M32 43 V40 M13 42 L3 41 M14 46 L5 49 M51 42 L61 41 M50 46 L59 49')+
  cut('#bf614b','M29 39 Q32 37 35 39 L32 42Z',1.8)
const mail = move('rotate(-9 32 32)',
  cut('#ffdf9f','M11 14 H53 Q59 14 59 20 V45 Q59 51 53 51 H11 Q5 51 5 45 V20 Q5 14 11 14Z')+
  paint('#edb771','M7 21 L32 33 L57 21 V26 L33 45 L7 27Z')+
  cut('#ffedc6','M6 48 L28 30 Q32 27 36 30 L58 48 Q57 51 52 51 H12 Q8 51 6 48Z',2.15)+
  cut('#fff4d9','M6 17 Q7 14 12 14 H53 Q57 14 58 17 L36 35 Q32 38 28 35Z',2.35)+
  line(light,2.9,'M14 18 H38')+
  cut('#e85a48','M32 31 C25 23 14 34 32 45 C50 34 39 23 32 31Z',2.2)+
  line('#ffa987',2.2,'M26 34 Q26 31 29 32'))
const vinyl =
  oval('#35364b',32,32,26,26,2.7)+
  paint('#61647a','M29 30 L9 23 Q13 13 24 9Z M35 34 L56 40 Q52 51 41 54Z')+
  paint('#9091a3','M30 30 L12 19 L16 15Z M34 34 L53 45 L49 49Z')+
  line('#20243d',1.85,'M12 32 A20 20 0 0 0 31 52 M35 12 A20 20 0 0 1 52 31 M16 32 A16 16 0 0 0 31 48 M35 16 A16 16 0 0 1 48 31')+
  oval('#ee7158',32,32,10.8,10.8,2.4)+
  line('#ffbe75',2.1,'M26 29 Q29 23 36 27')+
  oval('#fff2ce',32,32,2.9,2.9,1.8)+shine(49,13,1)

const pictures = {hand:glove,seeds,can,basket,radio,tomato,mint,sunflower,berry,
  sun,rain,snow,moon,camera,book,cat,mail,vinyl}
export function art(id) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" aria-hidden="true" stroke-linejoin="round" stroke-linecap="round">${pictures[id] || ''}</svg>`
}

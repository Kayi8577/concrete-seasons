// The eight cut-paper symbols of the harbour line.
const brown='#52342c', cream='#fff3d2', glint='#fffdf1'
const cut=(c,d,w=2.55)=>`<path fill="${c}" stroke="${brown}" stroke-width="${w}" d="${d}"/>`
const fill=(c,d)=>`<path fill="${c}" d="${d}"/>`
const line=(c,w,d)=>`<path fill="none" stroke="${c}" stroke-width="${w}" d="${d}"/>`
const dot=(c,x,y,r,w=0)=>`<circle fill="${c}" cx="${x}" cy="${y}" r="${r}"${w?` stroke="${brown}" stroke-width="${w}"`:''}/>`
const tilt=(ang,body)=>`<g transform="rotate(${ang} 32 32)">${body}</g>`
const tram=
 line(brown,4,'M3 16 L61 5')+
 line('#897763',1.35,'M4 15 L60 4')+
 line(brown,6,'M19 26 L28 13 H34 L45 25')+
 line('#da553a',2.1,'M19 26 L28 13 H34 L45 25')+
 cut('#536271','M20 11 L40 7 L41 12 L21 16 Z',2.2)+
 dot('#ffcf6c',24,13,3.3,2)+dot('#ffcf6c',37,10.5,3.3,2)+
 cut('#df4338','M8 28 Q8 23 13 23 H50 Q56 23 56 29 V50 Q56 56 50 56 H14 Q8 56 8 50Z')+
 fill('#b92d30','M51 25 Q57 27 54 52 Q53 55 44 54.5 H13 Q37 53 44 44Z')+
 cut('#ff6146','M9 22 Q29 20 54 22 Q58 23 58 29 H6 Q6 23 9 22Z',2.3)+
 line('#ffb765',2.3,'M12 25 L31 24 M37 24 H42')+
 cut('#40758c','M8 29 H56 V44 H8Z',2.4)+
 fill('#75b4c0','M10 31 H21 L10 42 Z M23 32 H34 L25 42 H23Z M42 31 H53 L42 42Z')+
 line('#d6f9f3',2.05,'M13 37 L17 33 M27 37 L30 34 M45 38 L49 34')+
 line('#382e2b',3.1,'M22 30 V43 M41 30 V43')+
 line('#faf0c6',2.5,'M13 49 H18 M28 49 H35 M46 49 H51')+
 line(brown,3.7,'M15 57 H21 M43 57 H49')

const waves=
 line(brown,5.8,'M5 55 Q11 59 18 54 Q25 60 32 54 Q39 60 46 54 Q53 59 59 55')+
 line('#66c5cf',2.45,'M5 55 Q11 59 18 54 Q25 60 32 54 Q39 60 46 54 Q53 59 59 55')
const mast=line(brown,2.8,'M33 22 V5')+
 cut('#f36144','M33 6 L47 9 L33 14Z',2)
const ferry=mast+
 cut(cream,'M22 28 V18 Q22 16 25 16 H41 Q44 16 44 20 V28Z')+
 fill('#32526a','M26 19 H32 V25 H26Z M35 19 H40 V25 H35Z')+
 line(brown,5.8,'M20 16 H46')+line('#2b93b4',2.6,'M20 16 H46')+
 cut(cream,'M12 41 V30 Q12 27 16 27 H49 Q53 27 53 31 V41Z')+
 fill('#2a566c','M16 30 H23 V37 H16Z M26 30 H33 V37 H26Z M36 30 H43 V37 H36Z M46 30 H50 V37 H46Z')+
 line('#9fdae0',1.8,'M18 34 L20 32 M28 34 L30 32 M38 34 L40 32')+
 cut('#288db3','M5 40 H34 Q39 36 59 36 L53 52 Q50 56 44 56 H17 Q11 56 9 50Z')+
 fill('#225779','M9 46 Q36 52 56 40 L52 51 Q51 55 45 55 H17 Q11 54 9 46')+
 line('#a6e5db',2.7,'M12 44 H27 M45 42 L52 41')+
 dot('#ff6a39',35,43,6.3,2.1)+dot(cream,35,43,2.65,1.3)+waves

const orange=
 cut('#e56523','M22 23 V9 H29 V22 M36 23 V9 H43 V22')+
 line('#3b3842',5.8,'M24 9 H27 M38 9 H41')+
 cut('#ff982f','M10 25 V19 H21 V25 M44 25 V19 H55 V25')+
 line(brown,3.7,'M9 17 H21 M43 17 H55')+
 cut('#fa8829','M9 23 H55 V47 H9Z')+
 fill('#314b59','M11 26 H53 V32 H11Z M11 36 H53 V42 H11Z')+
 line('#fac068',2.7,'M17 26 V42 M26 26 V42 M36 26 V42 M46 26 V42')+
 line(brown,3.7,'M7 33 H57 M7 23 H57')+
 line('#ffb857',1.45,'M8 32 H56 M8 22 H56')+
 cut('#374652','M5 44 H59 L54 54 Q32 60 10 54Z')+
 line('#ff8e35',3,'M9 47 H55')+waves

const metro=
 line(brown,5.8,'M22 48 L12 60 M42 48 L52 60')+
 line('#b99a72',2.25,'M22 48 L12 60 M42 48 L52 60')+
 cut('#b4c4bf','M11 46 V18 Q11 6 22 6 H42 Q53 6 53 18 V45 Q53 51 47 51 H17 Q11 51 11 46Z')+
 fill('#f2eacf','M13 34 V18 Q13 8 23 8 H41 Q46 8 49 13 Q32 10 28 19 L20 34Z')+
 cut('#384453','M13 34 V19 Q13 13 20 13 H44 Q51 13 51 19 V34Z',2.1)+
 fill('#77aeb8','M16 19 H25 V30 H16Z M39 19 H48 V30 H39Z')+
 line('#bcf3e4',2.35,'M18 25 L22 21 M41 25 L45 21')+
 cut('#d5d9c9','M26 17 H38 V47 H26Z',2.1)+
 cut('#4c7182','M29 21 H35 V33 H29Z',1.8)+
 dot('#9965b6',32,12.5,7.5,2.15)+
 line(glint,2.4,'M29 9 H35 L31 16')+
 line('#7e8380',1.75,'M14 45 H23 M40 45 H50')+
 dot('#ffcb46',19,39.5,3.5,1.9)+dot('#ffcb46',45,39.5,3.5,1.9)+
 cut('#556171','M16 49 H48 L46 55 H18Z',2.15)+line('#aebebe',1.7,'M22 52 H41')

const map=
 cut('#ffefc6','M5 19 L22 12 L39 20 L55 12 L60 49 L43 57 L24 50 L5 57Z')+
 fill('#e0c08c','M22 14 L38 21 L42 55 L25 49Z')+
 fill('#8dbe60','M8 22 L21 16 L22 27 L14 33 L8 31Z M8 46 L16 39 L21 46 L9 52Z M26 30 L36 23 L38 35 L32 39Z M44 43 L55 36 L56 46 L45 52Z')+
 fill('#5a9b5f','M25 19 L33 22 L25 26Z M26 37 L39 45 L39 51 L26 47Z')+
 line('#57b5be',3.3,'M8 39 L17 35 L26 40 L33 38 L43 41 L55 32')+
 line('#f5d47b',1.8,'M11 30 L17 27 L22 31 L27 29')+
 line('#9f7550',1.9,'M22 14 L24 49 M39 32 L42 55')+
 cut('#ef5641','M43 37 Q31 25 31 17 A12 12 0 1 1 55 17 Q55 25 43 37Z')+
 fill('#bf3635','M52 13 Q54 22 43 34 L39 29 Q50 27 52 13')+
 dot('#fff0c1',43,17,5.1,2.15)+line('#ffac75',2.5,'M34 16 Q35 10 41 9')
const mic=tilt(18,
 cut('#354c59','M17 23 Q17 19 21 19 H43 Q47 19 47 24 V53 Q47 59 41 59 H23 Q17 59 17 53Z')+
 fill('#486a77','M19 26 Q19 22 23 22 H41 Q43 42 29 55 H23 Q19 55 19 50Z')+
 cut('#adc2bc','M21 20 V14 Q21 4 32 4 Q43 4 43 14 V20Z')+
 line('#637783',2.1,'M25 11 H39 M24 15 H40')+
 cut('#f2ba58','M19 19 H45 V24 H19Z',2.15)+
 cut('#b3d99c','M21 28 H43 V39 H21Z',1.95)+
 line('#386254',1.7,'M24 34 H27 L29 31 L32 36 L35 31 L37 34 H40')+
 dot('#ed553e',32,48,5.9,2.15)+dot('#ffa77a',30,46,1.6)+
 dot(cream,22.5,48,1.45)+dot(cream,41.5,48,1.45))
const passport=tilt(-10,
 cut('#17405a','M14 9 Q14 6 18 6 H49 Q53 6 53 10 V54 Q53 58 49 58 H18 Q11 58 11 50 V13Q11 9 14 9Z')+
 cut('#f5d598','M16 47 H51 V54 H17 Q9 53 16 47Z',1.9)+
 cut('#355578','M17 6 H48 Q52 6 52 10 V48 H18 Q13 48 11 52 V14 Q11 7 17 6Z',2.2)+
 fill('#213d5d','M18 7 H22 V47 H17 Q14 47 12 49 V15 Q12 8 18 7 M23 46 Q47 37 51 13 V47Z')+
 line('#6d97a9',2.4,'M15 17 Q15 11 18 11 M25 10 H39')+
 line('#f5c36b',2.7,'M27 40 H45 M26 16 H45')+
 fill('#ffcc61','M25 36 V27 H30 V31 H32 V23 H35 V19 H37 V23 H40 V29 H42 V26 H46 V36Z')+
 line('#ffe196',1.8,'M27 51 H48'))
const compass=
 dot('#f3b34a',32,10,7.45,2.5)+dot('#fff2c4',32,10,3.25,1.85)+
 dot('#cb7b37',32,36,24.8,2.55)+dot('#ffca5a',32,34.6,23.25,2.2)+
 line('#fff1af',2.8,'M12 31 Q14 19 28 14 M36 14 L40 15')+
 dot('#fff0ba',32,35,17.97,2.25)+
 line('#af7944',2.05,'M32 19 V22 M32 48 V51 M16 35 H19 M45 35 H48 M21 24 L23 26 M41 44 L43 46')+
 cut('#e95542','M42 22 L38 39 L26 32Z',2.1)+
 cut('#509ca8','M26 32 L38 39 L22 48Z',2.1)+
 dot('#ffc655',32,35,3.65,2.15)
const atlas={tram,ferry,orange,metro,map,mic,passport,compass}
export function nyArt(id){
 return Object.prototype.hasOwnProperty.call(atlas,id)
  ? `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" aria-hidden="true" stroke-linejoin="round" stroke-linecap="round">${atlas[id]}</svg>`
  : ''
}

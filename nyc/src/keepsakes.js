// Original keepsake illustrations shared with Godot's ny_keepsake.gd.
// Each badge uses its room ID so translations never change the artwork.
const ink='#463633', paper='#fff5d9', red='#cc503d', gold='#ffbd44'
const teal='#31877f', blue='#415a7f', sky='#96d1ce'
const shape=(color,d,w=2.5)=>`<path fill="${color}" stroke="${w?ink:'none'}" stroke-width="${w}" d="${d}Z"/>`
const line=(d,color=ink,w=2.2)=>`<path fill="none" stroke="${color}" stroke-width="${w}" d="${d}"/>`
const disk=(x,y,r,color,w=2.4)=>`<circle cx="${x}" cy="${y}" r="${r+w/2}" fill="${color}" stroke="${w?ink:'none'}" stroke-width="${w}"/>`
const sheet=color=>shape(color,'M-25 -37L27 -34 24 36 -28 33')
const repeat=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('')

function skyline(photo){
 return sheet(paper)+shape(photo?'#b0c3c3':red,'M-20 -31L22 -29 19 21 -23 19',1.5)+
  disk(10,-19,6,photo?paper:gold,0)+
  shape(photo?blue:ink,'M-22 14L-21 -2 -16 -1 -15 -11 -11 -10 -10 -19H-7V-25H-5V-18H-2V-8L5 -7V-2H13V-7H19V15',0)+
  line('M-21 10L19 12',sky,4)+line('M-17 14h6m4 0h6m4 0h6',paper,1.5)+
  (photo?'':line('M-20 0L20 -12',gold,2)+line('M4 -20V8'))+line('M-15 26L8 27')
}

const items={
 mhhome:skyline(true),
 mhshop:shape(paper,'M-21 -6L20 -4 6 35 -3 34')+shape('#deae6a','M-4 24L-21 -6 2 7 20 -4 4 27')+
  repeat(3,i=>{
   const x=(i-1)*15
   return line(`M${x} -20L0 14`,teal,4)+repeat(6,j=>
    disk(x+(j%2?-4:3),-25+j*4-(i===1?7:0),5,['#9c89b8',red,'#f3998c'][i],1.2))
  })+line('M-9 18L11 15',red,5),

 cphome:shape(teal,'M-23 20L-20 2 -4 -17 19 -31 28 -32 27 -13 21 -4 15 -1 19 1 7 12 -10 19 -18 17')+
  line('M-31 31L21 -24',ink,3)+line('M-13 12l-1 -10M-5 4l-1 -10M3 -4l-1 -10M11 -12l-1 -10',sky),
 cpshop:shape(blue,'M-11 3H10L16 27 3 34 -12 27')+
  shape(gold,'M-24 5L-22 -13 -15 -24 0 -28 15 -24 22 -13 24 6')+
  shape(red,'M-26 4H25L27 11H-27')+line('M2 17L21 25',ink,5)+disk(23,25,6,teal)+
  line('M-16 -8Q-13 -21 0 -21',paper,4)+line('M-36 -18L-30 -14M28 -18L35 -24'),

 tshome:sheet(red)+shape(gold,'M-24 -36L26 -33 25 -18 -24 -20')+line('M-18 -28L19 -26',ink,5)+
  shape(paper,'M0 -15L6 -3 20 -1 10 9 12 23 0 16 -14 22 -11 8 -20 -2 -6 -4')+line('M-18 27L14 29',gold,3),
 tsshop:shape(red,'M-34 -15L1 -32 25 15 -9 30')+shape(paper,'M-21 -33H16L21 25H-16')+
  shape(teal,'M-10 -20L29 -12 16 38 -22 30')+shape(gold,'M6 -12L9 1 21 7 9 10 3 26 -1 12 -13 7 -2 3'),

 bkhome:disk(0,0,34,blue)+repeat(4,i=>{
  const r=17+i*4
  const arc=`M0 -${r}A${r} ${r} 0 0 1 ${(.783*r).toFixed(2)} ${(-.622*r).toFixed(2)}`
  return `<g transform="rotate(-70)">${line(arc,sky,1.5)}</g><g transform="rotate(107)">${line(arc,teal,1.5)}</g>`
 })+disk(0,0,14,red)+disk(0,0,3,gold),
 bkshop:skyline(false),

 qnhome:shape(red,'M-18 -36H18V34H-18')+line('M-24 -35H24M-24 34H24',gold,5)+
  repeat(3,i=>`<g transform="translate(0 ${-18+i*19})">${line('M-10 0L10 -2M1 -7L-5 5M0 -1L8 5',gold,3)}</g>`),
 qnshop:line('M0 -35V-15')+shape(paper,'M-21 -7L-30 -28 -26 -34 -18 -33 -10 -13 4 -19 14 -34 23 -35 24 -25 17 -9')+
  disk(-2,6,25,red)+disk(-2,6,20,paper,0)+disk(-10,4,2.5,ink,0)+disk(7,4,2.5,ink,0)+
  line('M-3 9H1',red,3)+line('M-2 32V41',gold,6),

 bxhome:disk(0,0,35,gold)+disk(0,0,29,blue,2)+line('M-7 13V-12L15 -17V6',paper,4.5)+
  disk(-13,13,7,red,1.5)+disk(8,7,7,red,1.5),
 bxshop:shape(blue,'M-30 9L-28 -7 -18 -21 -2 -27 13 -25 24 -14 26 13')+
  shape(red,'M-27 10L-3 9 26 12 37 23 32 28 12 24 -18 18')+line('M-4 -26L-10 8',sky)+
  disk(-2,-27,3,gold)+line('M4 -13L16 -2M15 -13L4 -2',paper,3),

 sihome:shape(red,'M-37 11H34L21 26H-22')+line('M-1 -33V11',ink,3)+
  shape(paper,'M2 -29L27 4H2')+shape(gold,'M-6 -21L-25 3H-6')+line('M-29 32H23',teal,3),
 sishop:line('M0 -38V35',ink,5)+disk(0,-1,25,paper)+shape(red,'M-24 -6L-18 -19 -8 -25 5 -26 20 -17 25 -6')+
  line('M-23 1H23',ink,2)+line('M-12 -13L-7 -17',paper,4)+line('M-4 30H4',teal,7)
}

export function keepsake(id){
 const art=items[id]
 if(typeof art!=='string')return ''
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" aria-hidden="true" focusable="false" stroke-linecap="round" stroke-linejoin="round"><circle cx="50" cy="53" r="47" fill="#c88c56" opacity=".25"/><circle cx="50" cy="50" r="47" fill="#f7dba2"/><circle cx="50" cy="50" r="42" fill="none" stroke="${paper}" stroke-width="2.2"/><g transform="translate(50 50) rotate(-4.58)">${art}</g></svg>`
}

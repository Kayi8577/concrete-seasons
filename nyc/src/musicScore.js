import catalog from './music_cues.json' with {type:'json'}

export const musicCatalog=catalog
export const musicCues=catalog.cues
const scales={
 major:[0,2,4,5,7,9,11], minor:[0,2,3,5,7,8,10],
 dorian:[0,2,3,5,7,9,10], mixolydian:[0,2,4,5,7,9,10],
 pentatonic:[0,2,4,7,9,12,14]
}
const harmonics={
 felt:[1,.28,.09,.025], glass:[1,.09,.025,.19],
 reed:[1,.24,.19,.08], nylon:[1,.38,.15,.04], string:[1,.4,.21,.09]
}
const hz=midi=>440*2**((midi-69)/12)
const pitch=(cue,degree)=>cue.root+scales[cue.mode][((degree%7)+7)%7]+12*Math.floor(degree/7)

export function musicCue({district,kind,mood,festival}={}){
 if(festival&&musicCues['festival/'+festival])return 'festival/'+festival
 if(kind)return 'story/'+(catalog.storyKinds[kind]||'warm')
 if(mood)return 'story/'+(catalog.moods[mood]||'warm')
 return district&&musicCues['district/'+district]?'district/'+district:null
}

// One deterministic renderer feeds the Web Audio loop and Godot's baked WAVs.
// No samples, network requests, or device-specific sound libraries are used.
export function renderMusicCue(id,rate=22050){
 const cue=musicCues[id]
 if(!cue||!Number.isInteger(rate)||rate<8000||rate>48000)throw Error('Unknown music cue or rate: '+id)
 const beat=60/cue.tempo,seconds=16*beat,size=Math.round(seconds*rate),out=new Float32Array(size)
 const timbre=harmonics[cue.instrument]
 const add=(at,midi,length,volume,voice=timbre)=>{
  const start=Math.round(at*rate),count=Math.min(Math.round(length*rate),size-start)
  if(start<0||count<=0)return
  const frequency=hz(midi),attack=Math.min(.04,length*.18),release=Math.min(.32,length*.42)
  for(let i=0;i<count;i++){
   const t=i/rate,env=Math.min(1,t/attack,Math.max(0,(length-t)/release))
   let wave=0
   for(let h=0;h<voice.length;h++)wave+=voice[h]*Math.sin(2*Math.PI*frequency*(h+1)*t)
   out[start+i]+=wave*env*volume
  }
 }
 let seed=Array.from(id).reduce((n,ch)=>(Math.imul(n,31)+ch.charCodeAt(0))>>>0,271828)
 const hat=(at,volume)=>{
  const start=Math.round(at*rate),count=Math.min(Math.round(.14*rate),size-start)
  for(let i=0;i<count;i++){
   seed=(Math.imul(seed,1664525)+1013904223)>>>0
   const t=i/rate
   out[start+i]+=((seed/2147483648)-1)*Math.exp(-t*36)*volume
  }
 }
 const kick=(at,volume)=>{
  const start=Math.round(at*rate),count=Math.min(Math.round(.29*rate),size-start)
  let phase=0
  for(let i=0;i<count;i++){
   const t=i/rate
   phase+=2*Math.PI*(48+70*Math.exp(-t*24))/rate
   out[start+i]+=Math.sin(phase)*Math.exp(-t*17)*volume
  }
 }
 for(let bar=0;bar<4;bar++){
  const base=cue.chords[bar],at=bar*4*beat
  for(const [part,vol] of [[0,.032],[2,.019],[4,.015]])
   add(at,pitch(cue,base+part)+12,Math.min(2.8*beat,seconds-at-.03),vol)
  for(let hit=0;hit<4;hit+=2)add(at+hit*beat,pitch(cue,base)-12,.76*beat,.105,[1,.22,.08])
 }
 for(let step=0;step<16;step++){
  const at=step*beat,degree=cue.motif[step%8]
  if(degree>=0){
   const shift=step>=8&&(step%4===2)?1:0
   add(at+.035*beat,pitch(cue,degree+shift)+12,.79*beat,.079)
  }
  if(cue.pulse>=1&&step%4===0)kick(at,.065)
  if(cue.pulse>=2&&step%2===1)hat(at,.037)
  if(cue.pulse>=3)hat(at+.5*beat,.018)
 }
 let peak=0
 for(let i=0;i<size;i++){
  const fade=Math.min(1,i/(rate*.035),(size-i-1)/(rate*.16))
  out[i]*=Math.max(0,fade)
  peak=Math.max(peak,Math.abs(out[i]))
 }
 if(peak>.78)for(let i=0;i<size;i++)out[i]*=.78/peak
 return out
}

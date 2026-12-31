// Small transparent sprites, one per performance. Returning URLs lets the
// browser decode only the expressions being displayed, including in the roster.
export const moods=['calm','happy','worried','surprised','shy','sad']
const cast=new Map()

export function addFrames(id,images){
 for(const mood of moods){
  if(!images[mood]?.startsWith('data:image/webp'))throw Error('Missing illustration '+id+' '+mood)
 }
 cast.set(id,images)
}

export function portraitStudio(){
 return function portrait(id,mood='calm'){
  const frames=cast.get(id)
  if(!frames)throw Error('Unknown portrait '+id)
  return frames[moods.includes(mood)?mood:'calm']
 }
}

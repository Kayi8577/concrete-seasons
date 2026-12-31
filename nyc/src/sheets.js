// esbuild expands the glob to inline data URLs for offline play. Keep the
// same ID and expression keys as the native exporter and both story modes.
import voices from './voices.json' with {type:'json'}
import {addFrames,moods} from './portraits.js'

export async function preparePortraits(){
 for(const id of Object.keys(voices)){
  const images={}
  for(const mood of moods)images[mood]=require('./portraits/'+id+'/'+mood+'.webp')
  addFrames(id,images)
 }
}

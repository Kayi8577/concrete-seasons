import test from 'node:test'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {musicCatalog,musicCues,musicCue,renderMusicCue} from '../src/musicScore.js'
import {districts,kinds} from '../src/townlife.js'
import {events} from '../src/festivals.js'

test('every district, social event and playable festival selects a local score',()=>{
 assert.equal(districts.length,8)
 assert.equal(events.length,12)
 for(const district of districts)assert(musicCues[musicCue({district})],district)
 for(const kind of Object.keys(kinds))assert(musicCues[musicCue({kind})],kind)
 for(const event of events)assert(musicCues[musicCue({festival:event.key})],event.key)
 assert.equal(Object.keys(musicCatalog.storyKinds).length,Object.keys(kinds).length)
 assert.equal(musicCue({district:'island',kind:'split'}),'story/reflective')
 assert.equal(musicCue({district:'island',festival:'art'}),'festival/art')
 assert.equal(musicCue({district:'roof'}),null)
})

test('25 distinct original loops render within mobile audio limits',()=>{
 const hashes=new Set()
 for(const [id,cue] of Object.entries(musicCues)){
  assert.equal(cue.motif.length,8,id)
  assert.equal(cue.chords.length,4,id)
  const samples=renderMusicCue(id,8000)
  assert(samples.length>=8000*6&&samples.length<=8000*15,id)
  let peak=0,energy=0
  for(const sample of samples){assert(Number.isFinite(sample),id);peak=Math.max(peak,Math.abs(sample));energy+=sample*sample}
  assert(peak>.04&&peak<=.781&&energy/samples.length>.0001,id)
  hashes.add(createHash('sha256').update(Buffer.from(samples.buffer)).digest('hex'))
 }
 assert.equal(hashes.size,25,'each theme has a different rendered score')
})

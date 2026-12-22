import { test } from 'node:test'
import assert from 'node:assert/strict'
import { renderTape } from '../src/mixtape.js'
import { episodes } from '../src/story.js'

const tracks = episodes.map(({seed},i) => ({notes:seed.slice(),choice:i%2}))
const frames = 32000 * 8.4
const pcm = async songs => new DataView(await renderTape(songs).arrayBuffer())

// Measure the recorded melody itself, independently of the synthesizer.
function strongestDegree(wav,frame,season) {
  const energy = [60,62,64,65,67,69].map(midi=>{
    const f = 440 * 2**((midi+[2,0,-2,3][season]-69)/12)
    const w = 2*Math.PI*f/32000
    let real=0, imaginary=0
    for (let i=0; i<7100; i++) {
      const sample = wav.getInt16(44+(frame+i)*4,true)
      real += sample*Math.cos(i*w)
      imaginary += sample*Math.sin(i*w)
    }
    return real*real+imaginary*imaginary
  })
  return energy.indexOf(Math.max(...energy))
}

test('mixtape preserves all four melodies, stereo PCM header and safe gain', async ()=>{
  const blob = renderTape(tracks)
  assert.equal(blob.type,'audio/wav')
  const wav = new DataView(await blob.arrayBuffer())
  const tag = (p,n) => new TextDecoder().decode(new Uint8Array(wav.buffer,p,n))
  assert.equal(tag(0,4),'RIFF')
  assert.equal(tag(8,8),'WAVEfmt ')
  assert.equal(tag(36,4),'data')
  assert.equal(wav.getUint32(4,true),blob.size-8)
  assert.equal(wav.getUint32(40,true),blob.size-44)
  assert.equal(wav.getUint16(20,true),1)
  assert.equal(wav.getUint16(22,true),2)
  assert.equal(wav.getUint32(24,true),32000)
  assert.equal(wav.getUint16(34,true),16)
  assert.equal(blob.size,44+4*frames*4)
  for (let s=0; s<4; s++) {
    const start = frames*s
    let max=0
    for (let n=start*2; n<(start+frames)*2; n++) max=Math.max(max,Math.abs(wav.getInt16(44+n*2,true)))
    assert.ok(max>10000 && max<30000)
    assert.equal(wav.getInt32(44+(start+frames-1)*4,true),0)
    for (let j=0; j<24; j++) {
      assert.equal(strongestDegree(wav,start+2400+j*9600,s),tracks[s].notes[j%8])
    }
  }
})

test('a custom winter single keeps its key and the gift changes the backing', async ()=>{
  const song = {season:3,choice:0,notes:[5,4,3,5,2,1,4,0]}
  const a = await pcm([song])
  const b = await pcm([{...song,choice:1}])
  assert.notDeepEqual(new Uint8Array(a.buffer),new Uint8Array(b.buffer))
  for (const wav of [a,b]) {
    assert.equal(wav.byteLength,44+4*frames)
    song.notes.forEach((n,j)=>assert.equal(strongestDegree(wav,2400+j*9600,3),n))
  }
  assert.throws(()=>renderTape([]),RangeError)
  assert.throws(()=>renderTape([{...song,notes:[0,1]}]),RangeError)
})

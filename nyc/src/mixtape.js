// The tape runs independently of Web Audio so exporting also works on mute.
// Three passes at the sequencer's 300 ms pulse, then four beats of release.
const RATE = 32000, STEP = RATE * .3, LENGTH = 28 * STEP
const SCALE = [60,62,64,65,67,69], TRANSPOSE = [2,0,-2,3]
const chords = {
  C: [36,48,52,55], A: [33,48,52,55], F: [41,45,48,53],
  D: [38,45,48,53], G: [31,47,50,53], S: [31,48,50,55]
}
// Pick a harmony containing both melody notes (including sixths and ninths).
const fits = {C:'01245', A:'01245', F:'012345', D:'01235', G:'1345', S:'01345'}
const changes = ['CAFD','AGCF','DFAG','CSFD','FDC','DGS','GSD','CAF','ACF','FAD','GDS','CF']

// Tables hold only the instrument's body. A faster-decaying, slightly sharp
// set of upper partials gives each pluck its initial bite without a hard edge.
function table(partials) {
  const wave = new Float32Array(8192)
  for (let i=0; i<wave.length; i++) {
    const x = i*Math.PI*2/wave.length
    partials.forEach((a,j) => wave[i] += a*Math.sin(x*(j+1)))
  }
  return wave
}
const felt = table([1,.2,.08,.025]), reed = table([1,.12,.23,.02,.07])
const bass = table([1,.55,.18,.075]), guitar = table([1,.47,.2,.13,.06,.04])
const bell = table([1,.05,0,.11,.017]), edge = table([0,.25,.135,.11,.08,0,.04])

// Neighbour gifts, in story order: chimes / pinwheel, pond / ice cart,
// gramophone / piano, star lights / lanterns. Each answers the main tune.
const gifts = [
  [[bell,24,1.22],[guitar,12,.37]],
  [[felt,12,.41],[bell,24,.65]],
  [[reed,0,1.17],[felt,12,.92]],
  [[bell,24,1.5],[reed,0,1.38]]
]

function arrange(out,start,{notes,choice},season) {
  const left = new Float32Array(LENGTH), right = new Float32Array(LENGTH)
  function play(when,note,vol,seconds,wave,pan=0) {
    const inc = 8192 * 440 * 2**((note+TRANSPOSE[season]-69)/12) / RATE
    const pos = Math.round(when*STEP)
    const N = Math.min(Math.round(seconds*RATE),LENGTH-pos)
    const attack = 1 / ((wave===reed ? .055 : wave===bass ? .023 : .008)*RATE)
    const fade = Math.exp(-5/N), transient = Math.exp(-32/N)
    let envelope = vol, strike = vol, phase = 0
    for (let j=0; j<N; j++) {
      const body = wave[phase & 8191]*envelope + edge[(phase*1.002) & 8191]*strike
      const sample = body * Math.min(1,j*attack,(N-j)*.005)
      left[pos+j] += sample*(1-pan)
      right[pos+j] += sample*(1+pan)
      phase += inc
      envelope *= fade
      strike *= transient
    }
  }

  const [reply,octave,ring] = gifts[season][choice]
  const melody = notes.map(n=>SCALE[n])
  let seed = 719
  for (let i=0; i<24; i++) {
    const j = i%8, pass = i>>3, at = i+.25
    if (j%2===0) {
      const name = [...changes[i/2]].find(k => fits[k].includes(notes[j]) && fits[k].includes(notes[j+1]))
      const [root,a,b,c] = chords[name || 'F']
      play(at,root,.139,1.16,bass,-.03)
      for (const [k,n] of [a,b,c].entries()) play(at+.045*k,n,.051,.97,felt,-.29+k*.18)
      if (pass) play(at+1.38,b,.038,.45,guitar,-.45)
    }
    play(at,melody[j],j%2 ? .211 : .237,i===23 ? 1.48 : .84,pass===1 ? guitar : felt,-.06)
    if (pass===2) play(at+.02,melody[j]+12,.044,.83,bell,.23)
    if (pass===1 && j%2 || pass===2 && j%4===2) {
      play(at+.5,melody[j]+octave,.058,ring,reply,.47)
    }
    // Swishing brushes fall between keys, leaving the melody unobscured.
    if (i>=8 && i<23) {
      const p = Math.floor((at+.54)*STEP)
      let prev = 0
      for (let j=0; j<3600; j++) {
        seed = Math.imul(seed,1664525)+1013904223 | 0
        const noise = seed / 2147483648
        const v = (noise-prev*.64) * .018 * (1-j/3600)**3 * Math.min(1,j/110)
        left[p+j] += v*.81
        right[p+j] += v
        prev = noise
      }
    }
  }
  const end = notes[7]===3 ? chords.F : chords.C
  end.forEach((n,i) => play(24.1+i*.095,n,.082,1.09,felt,i*.13-.2))
  play(24.44,melody[7]+octave,.063,1,reply,.19)

  // Short stereo reflections, followed by one gain for the entire track.
  let peak = .01
  for (let i=0; i<LENGTH; i++) {
    if (i>=1423) left[i] += .14*right[i-1423]
    if (i>=2069) right[i] += .14*left[i-2069]
    if (i>=3521) left[i] += .08*left[i-3521]
    if (i>=2777) right[i] += .08*right[i-2777]
    peak = Math.max(peak,Math.abs(left[i]),Math.abs(right[i]))
  }
  const gain = Math.min(53000,28600/peak)
  for (let i=0; i<LENGTH; i++) {
    const level = gain * Math.min(1,(LENGTH-i-1)/6200)
    out.setInt16(start+i*4,Math.round(left[i]*level),true)
    out.setInt16(start+i*4+2,Math.round(right[i]*level),true)
  }
}

export function renderTape(tracks) {
  if (!Array.isArray(tracks) || !tracks.length || tracks.length>4) throw new RangeError('Expected one to four seasonal tracks')
  const bytes = LENGTH*tracks.length*4
  const wav = new DataView(new ArrayBuffer(44+bytes))
  const text = (offset,s) => [...s].forEach((c,i)=>wav.setUint8(offset+i,c.charCodeAt(0)))
  text(0,'RIFF')
  wav.setUint32(4,36+bytes,true)
  text(8,'WAVEfmt ')
  wav.setUint32(16,16,true)
  wav.setUint16(20,1,true)
  wav.setUint16(22,2,true)
  wav.setUint32(24,RATE,true)
  wav.setUint32(28,RATE*4,true)
  wav.setUint16(32,4,true)
  wav.setUint16(34,16,true)
  text(36,'data')
  wav.setUint32(40,bytes,true)
  tracks.forEach((track,i)=>{
    const season = track.season ?? i
    if (![0,1,2,3].includes(season) || ![0,1].includes(track.choice) ||
      !Array.isArray(track.notes) || track.notes.length!==8 ||
      ![...track.notes].every(n=>Number.isInteger(n) && n>=0 && n<6)) throw new RangeError('Invalid seasonal track')
    arrange(wav,44+i*LENGTH*4,track,season)
  })
  return new Blob([wav],{type:'audio/wav'})
}

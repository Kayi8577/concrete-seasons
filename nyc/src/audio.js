import {musicCues,renderMusicCue} from './musicScore.js'

// "Across the Aerials" — an original rooftop waltz in four eight-bar sections.
// Each row has an upright bass note, a left-to-right voicing and six swung eighths.
// A dash holds the preceding melody note. Spaces let the other players answer.
const BOOK = [
  [
    [[41,48,52,55,57], '5-32 5'],
    [[40,47,50,55,59], '8--- 7'],
    [[38,48,53,57,60], '6-4-32'],
    [[31,47,53,57,62], '3--  2'],
    [[36,47,50,52,55], '1- 235'],
    [[33,48,52,55,59], '7-6-- '],
    [[38,48,53,57,60], '4- 32-'],
    [[31,47,53,57,62], '5--   ']
  ],
  [
    [[36,47,50,52,55], '  32 3'],
    [[35,47,50,55,57], '5-7- 9'],
    [[33,48,52,55,59], '8-- 75'],
    [[40,47,50,55,59], '3--   '],
    [[41,48,52,55,57], '  4568'],
    [[40,47,50,55,59], '7--  5'],
    [[38,48,53,57,60], '2-4-3-'],
    [[31,47,53,57,62], '2---  ']
  ],
  [
    [[33,48,52,55,59], '3--  5'],
    [[40,47,50,55,59], '2--  3'],
    [[41,48,52,55,57], '165- 3'],
    [[40,47,50,55,60], '2--   '],
    [[38,48,53,57,60], '6--- 4'],
    [[40,47,50,56,59], '3-72--'],
    [[33,48,52,55,59], '1--  3'],
    [[31,47,53,57,62], '2---  ']
  ],
  [
    [[41,48,52,55,57], '8--   '],
    [[34,48,50,53,56], '  9-8-'],
    [[40,47,50,55,59], '7--  5'],
    [[33,48,52,55,59], '3--   '],
    [[38,48,53,57,60], '4-32--'],
    [[31,47,53,57,62], '     5'],
    [[36,47,50,52,55], '1---- '],
    [[36,45,50,52,55], '      ']
  ]
]
const SCALE = [60,62,64,65,67,69,71,72,74]
const CALL = [67,64,62,67,72]
const HARMONICS = {
  felt: [1,.26,.095,.035,.02],
  bass: [1,.52,.25,.09,.04,.015],
  nylon: [1,.41,.18,.12,.07,.03,.03,.06,.01],
  reed: [1,.09,.19,.03,.05,.02],
  string: [1,.44,.24,.1,.08,.04,.04,.025],
  glass: [1,.06,.012,.15,.04,.008,.02],
  mew: [.6,.86,1,.39,.18,.12,.04]
}
const hz = pitch => 440 * 2 ** ((pitch-69)/12)
const rand = (a,b) => a + (b-a) * Math.random()
const bounded = (x,high) => Math.max(0, Math.min(high, x|0))

export class RadioAudio {
  constructor() {
    this.enabled = false
    this.cue = null
    this.cueCache = new Map()
    this.season = this.period = this.voices = this.step = 0
    this.rain = false
    this.visibility = () => this._update()
  }

  scene({season=this.season, period=this.period, rain=this.rain, voices=this.voices} = {}) {
    this.season = bounded(season,3)
    this.period = bounded(period,2)
    this.voices = bounded(voices,4)
    this.rain = !!rain
  }

  setCue(id) {
    if (id && !musicCues[id]) return false
    if (this.cue === id) return true
    this.cue = id
    if (this.ctx) this._switchCue(id)
    return true
  }

  _switchCue(id) {
    const c=this.ctx,t=c.currentTime
    this.music.gain.cancelScheduledValues(t)
    this.music.gain.setTargetAtTime(id?.08:1,t,.26)
    if(this.cueAudio){
      const {source,gain}=this.cueAudio
      gain.gain.setTargetAtTime(0,t,.16)
      source.stop(t+1)
      this.cueAudio=null
    }
    if(!id)return
    let buffer=this.cueCache.get(id)
    if(!buffer){
      const samples=renderMusicCue(id)
      buffer=c.createBuffer(1,samples.length,22050)
      buffer.copyToChannel(samples,0)
      this.cueCache.set(id,buffer)
      if(this.cueCache.size>3)this.cueCache.delete(this.cueCache.keys().next().value)
    }
    const source=c.createBufferSource(),gain=c.createGain()
    source.buffer=buffer;source.loop=true
    gain.gain.value=0
    source.connect(gain).connect(this.cueBus)
    source.onended=()=>{source.disconnect();gain.disconnect()}
    source.start(t)
    gain.gain.setTargetAtTime(.58,t,.18)
    this.cueAudio={source,gain}
  }

  // Called from a gesture. Muting and backgrounding both put the device to sleep.
  setEnabled(on) {
    if (on && !this.ctx) {
      const Audio = globalThis.AudioContext || globalThis.webkitAudioContext
      if (!Audio) return false
      try {
        this.ctx = new Audio()
        this._setup()
        globalThis.document?.addEventListener('visibilitychange', this.visibility)
      } catch {
        this.destroy()
        return false
      }
    }
    this.enabled = !!on
    this._update()
    return this.enabled
  }

  destroy() {
    globalThis.document?.removeEventListener('visibilitychange', this.visibility)
    clearInterval(this.timer)
    clearTimeout(this.sleepTimer)
    this.ctx?.close?.().catch(() => {})
    this.ctx = null
    this.cueAudio = null
    this.cueCache.clear()
    this.active = this.enabled = false
  }

  _update() {
    const c = this.ctx
    if (!c) return
    const awake = this.enabled && !globalThis.document?.hidden
    if (awake && c.state !== 'running') c.resume().catch(() => {})
    if (awake === this.active) return
    this.active = awake
    clearInterval(this.timer)
    clearTimeout(this.sleepTimer)
    this.output.gain.setTargetAtTime(awake ? .78 : 0, c.currentTime, awake ? .023 : .008)
    if (awake) {
      this.next = c.currentTime + .04
      this._tick()
      this.timer = setInterval(() => this._tick(), 65)
    } else {
      this.sleepTimer = setTimeout(() => c.suspend().catch(() => {}), 65)
    }
  }

  _setup() {
    const c = this.ctx, rate = c.sampleRate
    this.active = false
    this.foot = this.nextBird = this.nextTrain = 0
    this.cooldown = new Map()
    this.waves = {}
    for (const [name,partials] of Object.entries(HARMONICS)) {
      this.waves[name] = c.createPeriodicWave(new Float32Array(partials.length+1), new Float32Array([0,...partials]))
    }

    this.output = c.createGain()
    this.output.gain.value = 0
    this.output.connect(c.destination)
    const limiter = c.createDynamicsCompressor()
    limiter.threshold.value = -13
    limiter.knee.value = 9
    limiter.ratio.value = 6
    limiter.attack.value = .004
    limiter.release.value = .24
    limiter.connect(this.output)
    this.music = c.createGain()
    this.cueBus = c.createGain()
    this.fx = c.createGain()
    this.music.connect(limiter)
    this.cueBus.connect(limiter)
    this.fx.connect(limiter)

    // A short stereo room with a soft top end and a little pre-delay.
    const impulse = c.createBuffer(2,Math.floor(rate*1.45),rate)
    for (let ch=0; ch<2; ch++) {
      const data = impulse.getChannelData(ch)
      let sample = 0
      for (let i=Math.floor(.024*rate); i<data.length; i++) {
        sample = .72*sample + .28*rand(-1,1)
        data[i] = sample * (1-i/data.length)**4
      }
    }
    const room = c.createConvolver(), send = c.createGain()
    room.buffer = impulse
    send.gain.value = .22
    this.music.connect(send)
    this.cueBus.connect(send)
    this.fx.connect(send)
    send.connect(room).connect(limiter)

    this.noise = c.createBuffer(1,rate*4,rate)
    const data = this.noise.getChannelData(0)
    for (let i=0; i<data.length; i++) data[i] = rand(-1,1)
    const breeze = (freq,pan,offset) => {
      const source = c.createBufferSource(), filter = c.createBiquadFilter(), volume = c.createGain()
      source.buffer = this.noise
      source.loop = true
      filter.type = 'bandpass'
      filter.frequency.value = freq
      filter.Q.value = .75
      volume.gain.value = 0
      source.connect(filter).connect(volume)
      this._pan(volume,pan,limiter)
      source.start(0,offset)
      return volume.gain
    }
    this.wind = breeze(260,-.26,0)
    this.rainfall = breeze(2600,.3,1.37)
    if(this.cue)this._switchCue(this.cue)
  }

  _pan(input, pan, bus) {
    if (!pan || !this.ctx.createStereoPanner) return input.connect(bus)
    const p = this.ctx.createStereoPanner()
    p.pan.value = pan
    input.connect(p).connect(bus)
  }

  _envelope(t,dur,vol,pan,bus,attack,hold) {
    const g = this.ctx.createGain(), a = g.gain
    const onset = Math.min(attack,dur*.38)
    a.setValueAtTime(0,t)
    a.linearRampToValueAtTime(vol,t+onset)
    a.exponentialRampToValueAtTime(vol*.66,t+onset+(dur-onset)*hold)
    a.exponentialRampToValueAtTime(.00001,t+dur)
    this._pan(g,pan,bus)
    return g
  }

  _tone(t,pitch,dur,vol,wave='felt',pan=0,bus=this.fx,attack=.009,hold=.1,bend=0) {
    const osc = this.ctx.createOscillator()
    if (this.waves[wave]) osc.setPeriodicWave(this.waves[wave])
    else osc.type = wave
    osc.frequency.setValueAtTime(hz(pitch),t)
    if (bend) osc.frequency.exponentialRampToValueAtTime(hz(pitch+bend),t+dur*.45)
    osc.connect(this._envelope(t,dur,vol,pan,bus,attack,hold))
    osc.start(t)
    osc.stop(t+dur)
    return osc
  }

  _hush(t,freq,dur,vol,pan=0,bus=this.fx,attack=.004,hold=.12) {
    const s = this.ctx.createBufferSource(), filter = this.ctx.createBiquadFilter()
    s.buffer = this.noise
    s.loop = true
    filter.type = 'bandpass'
    filter.frequency.value = freq
    filter.Q.value = .85
    s.connect(filter).connect(this._envelope(t,dur,vol,pan,bus,attack,hold))
    s.start(t,rand(0,3.99))
    s.stop(t+dur)
  }

  _tick() {
    const now = this.ctx.currentTime
    if (this.next < now) this.next = now + .015
    while (this.next < now+.21) {
      const beat = 60 / ([99,106,94,89][this.season] + [0,3,-7][this.period] - (this.rain ? 4 : 0))
      const pos = this.step % 6
      this._score(this.next,beat,this.step,pos)
      this.next += beat * (pos % 2 ? .45 : .55)
      this.step++
    }
  }

  _score(t,beat,step,pos) {
    const bar = Math.floor(step/6), section = Math.floor(bar/8)
    const part = (section+this.season)%4
    const [chord,line] = BOOK[part][bar%8]
    const shift = [2,0,-2,3][this.season]
    const night = this.period === 2
    const bus = this.music, v = this.voices, strength = night ? .82 : 1
    const note = (pitch,dur,vol,wave,pan,offset=0,attack=.009,hold=.14,bend=0) =>
      this._tone(t+offset,pitch+shift,dur*beat,vol*strength*rand(.91,1),wave,pan,bus,attack,hold,bend)

    if (pos === 0) {
      this.wind.setTargetAtTime(rand(.025,.06)*(this.rain ? 1.8 : 1),t,1.2)
      this.rainfall.setTargetAtTime(this.rain ? rand(.04,.065) : 0,t,.65)
      if (t >= this.nextBird && !night && !this.rain) {
        const p = rand(87,92), side = rand(-.85,.85)
        for (let i=0; i<3; i++) {
          this._tone(t+.21*i,p-i*1.6,.19,.013,'sine',side,bus,.027,.32,i===1 ? 5 : -4)
        }
        this.nextBird = t + rand(16,34)
      }
      if (!this.nextTrain) this.nextTrain = t + rand(30,55)
      if (t >= this.nextTrain) this.play('train')
      note(chord[0]+.14,2.75,.103,'bass',-.04,0,.025,.21,-.14)
      // A gentle roll makes an electric piano chord breathe.
      chord.slice(1).forEach((n,i) => note(n,3.72,.043,'felt',-.36+i*.19,.018*i,.017,.2))
      if (v>=3) {
        note(chord[2],3.75,.022,'string',-.5,.03,.37,.6,.09)
        note(chord[3]-.08,3.68,.019,'reed',.5,.07,.45,.58,.11)
      }
    }
    if (pos===4 && bar%4!==3) {
      note(chord[2],1.27,.03,'felt',-.24)
      note(chord[4],1.19,.023,'felt',.13,.025)
    }
    if (pos===5 && bar%4===3) note(chord[0]+12,.9,.055,'bass',.04)

    // Each neighbour adds a player. The arrangement leaves every fourth phrase
    // open for the environment, the player's tuning notes and the counter-melody.
    if (v>=1 && pos%2===0) {
      if (!pos) note(44,.39,.057,'sine',0,0,.012,.11,-15)
      this._hush(t,pos===2 ? 3500 : 5200,beat*(pos===2 ? .53 : .26),pos===2 ? .054 : .027,.24,bus,.017)
    }
    if (v>=2 && (pos===1 || pos===3 || (pos===5 && bar%2))) {
      const i = [1,2,4,3,2,1][(pos+bar)%6]
      note(chord[i]+(i<3 ? 12 : 0),1.64,.029,'nylon',.46,rand(.004,.021))
    }
    const degree = Number(line[pos])
    if (degree && section%4!==3) {
      let beats = .5
      for (let j=pos+1; line[j]==='-'; j++) beats+=.5
      const lead = night ? 'glass' : ['nylon','felt','reed','glass'][this.season]
      note(SCALE[degree-1],beats+1.1,.056,lead,-.16,.022,lead==='reed' ? .08 : .015,.5*beats/(beats+1.1))
      if (lead==='felt') note(SCALE[degree-1]+12.04,.96,.009,'glass',-.1,.026)
    }
    if (v>=4 && line[pos]===' ' && pos>=2 && bar%2===1) {
      note(chord[6-pos]+12,2.25,.023,'glass',.54,.04,.027)
    }
  }

  _duck(time,duration) {
    for(const [level,normal] of [[this.music.gain,this.cue?.08:1],[this.cueBus.gain,1]]){
      level.cancelScheduledValues(time)
      level.setTargetAtTime(normal*.32,time,.035)
      level.setTargetAtTime(normal,time+duration,.38)
    }
  }

  note(index,season=this.season) {
    if (!this.active) return
    const i = bounded(index,7), n = SCALE[i]+[2,0,-2,3][bounded(season,3)]
    const t = this.ctx.currentTime+.006
    this._duck(t,.38)
    this._tone(t,n,1.2,.15,'felt',i*.065-.23)
    this._tone(t+.006,n+12.04,.73,.039,'glass',i*.045-.15)
  }

  play(key) {
    if (!this.active) return
    const t = this.ctx.currentTime+.006
    if (t < (this.cooldown.get(key) || 0)) return
    this.cooldown.set(key,t+({walk:.16,water:.34,cat:.74,transmit:1.2,train:8,reward:1}[key] || .045))
    const shift = [2,0,-2,3][this.season]
    const pluck = (n,delay=0,vol=.09,len=.67,voice='felt',pan=0) =>
      this._tone(t+delay,n+shift,len,vol,voice,pan)
    const arp = (notes,gap,vol,len,voice='glass') => notes.forEach((n,i) =>
      pluck(n,i*gap,vol*(1-i*.07),len,voice,i*.08-.12))
    switch (key) {
      case 'ring': arp([76,81,76,81],.115,.069,.33); break
      case 'tap': pluck(72,0,.064,.13); break
      case 'open': arp([60,67],.061,.083,.4,'felt'); break
      case 'close': arp([67,60],.053,.066,.33,'felt'); break
      case 'walk': {
        const pan = (++this.foot%2 ? -.1 : .1)
        this._hush(t,rand(580,840),.147,.094,pan)
        this._tone(t,rand(45,50),.12,.04,'sine',pan,this.fx,.008,.08,-5)
        break
      }
      case 'plant':
        this._hush(t,790,.36,.21)
        this._tone(t+.043,49,.21,.127,'sine',-.1,this.fx,.006,.18,9)
        pluck(67,.146,.08,.46,'nylon')
        break
      case 'water':
        this._hush(t,3100,1,.125,.12,this.fx,.083,.45)
        this._hush(t+.04,980,.88,.115,-.1,this.fx,.078,.44)
        for (let i=0; i<9; i++) this._tone(t+.073*i,rand(65,78),.105,rand(.021,.047),'sine',rand(-.42,.42),this.fx,.006,.09,7)
        break
      case 'harvest':
        this._hush(t,2400,.14,.12)
        arp([60,64,67,74],.073,.106,.85,'nylon')
        pluck(84,.275,.048,1.03,'glass')
        break
      case 'heart': arp([64,69,72,76],.105,.091,1.16); break
      case 'cat': {
        const voice = this._tone(t,66,.78,.077,'mew',.11,this.fx,.098,.51)
        voice.frequency.exponentialRampToValueAtTime(hz(73),t+.155)
        voice.frequency.exponentialRampToValueAtTime(hz(71),t+.245)
        voice.frequency.exponentialRampToValueAtTime(hz(61),t+.56)
        break
      }
      case 'transmit':
        this._duck(t,1.72)
        this._hush(t,1840,.275,.17)
        CALL.forEach((n,i) => {
          const at = [.095,.36,.482,.66,.93][i]
          pluck(n,at,.124,i===4 ? 1.85 : .64,'felt')
          pluck(n+12,at+.012,.052,i===4 ? 1.47 : .37,'glass')
        })
        ;[48,55,64,69].forEach((n,i) => pluck(n,.93+i*.028,.057,1.8,'nylon'))
        break
      case 'reward':
        this._duck(t,1.1)
        arp([48,55,60,64,67,69,74,79],.087,.118,1.53,'nylon')
        arp([72,76,79,84],.196,.047,1.56)
        break
      case 'sleep':
        this._duck(t,1.69)
        arp([76,72,67,64,60],.207,.09,1.92)
        pluck(48,.85,.085,2.6,'felt')
        break
      case 'train':
        this.nextTrain = t + rand(48,83)
        this._hush(t,155,6.2,.19,-.39,this.fx,1.85,.37)
        this._hush(t+1,410,4.8,.087,.5,this.fx,1.78,.21)
        for (let i=0; i<8; i++) {
          const level = .057*Math.sin((i+.5)*Math.PI/8)
          this._hush(t+.46*i,670,.16,level,i*.16-.56)
          this._hush(t+.46*i+.135,550,.175,level,i*.16-.56)
        }
        for (const n of [55,62]) this._tone(t+.54,n+shift,2.28,.019,'reed',-.57,this.fx,.32,.47,-.64)
        break
      case 'tune':
        this._hush(t,2300,.225,.119)
        this._tone(t,71,.18,.046,'sine',0,this.fx,.016,.18,8)
        pluck(76,.126,.049,.29)
        break
      case 'photo':
        this._hush(t,3800,.097,.26)
        this._hush(t+.094,1250,.136,.23)
        this._tone(t+.1,56,.082,.11,'triangle',0,this.fx,.003,.18,-8)
        break
    }
  }
}

// Short location sounds. They share the radio's clock, limiter, reverb and mute
// state. Each scene is scheduled in one pass, including the passing stereo cues.
const visits = new WeakMap()
const districts = ['island','manhattan','park','times','brooklyn','queens','bronx','staten']
const rides = ['tram','ferry','orange','metro','subway']
const rand = (a,b) => a+Math.random()*(b-a)

export function streetSound(sound,id) {
  if (!sound?.active || !sound.ctx || !sound.fx || !sound._tone || !sound._hush) return
  const ride = rides.includes(id)
  if (!ride && !districts.includes(id)) return
  const t = sound.ctx.currentTime+.012, bus = sound.ctx.createGain()
  visits.get(sound)?.gain.setTargetAtTime(0,t,.014)
  visits.set(sound,bus)
  bus.gain.value = ride ? 1 : .83
  bus.connect(sound.fx)
  const key = [2,0,-2,3][sound.season] ?? 0
  const tone = (at,n,len,vol,wave,pan=0,attack=.012,hold=.18,bend=0) =>
    sound._tone(t+at,n+key,len,vol,wave,pan,bus,attack,hold,bend)
  const air = (at,hz,len,vol,pan=0,attack=.007,hold=.13) =>
    sound._hush(t+at,hz,len,vol,pan,bus,attack,hold)
  const bell = (at,n,pan) => {
    air(at,2900,.063,.064,pan)
    tone(at,n,1.22,.057,'glass',pan,.004,.13)
    tone(at,n+12.2,.66,.016,'sine',pan,.004)
    tone(at,n+19.76,.37,.011,'sine',pan,.004)
  }
  const crowd = at => {
    air(at,740,2.05,.102,-.31,.23,.36)
    air(at+.04,1380,1.75,.058,.39,.31,.28)
    for(let i=0;i<9;i++) {
      const p=rand(-.78,.78),a=at+rand(.08,.59)
      tone(a,rand(69,75),rand(.32,.87),.0055,'reed',p,.093,.39,rand(2,8))
      air(a,1700,.105,.059,p)
      air(a+.019,1140,.107,.062,p)
    }
  }
  const splash = (at,pan) => {
    air(at,460,.81,.13,pan,.071,.29)
    air(at+.072,2250,.65,.077,pan,.113,.29)
    for(let i=0;i<6;i++) tone(at+.067*i,rand(51,68),.107,.028,'sine',pan,.005,.09,rand(5,11))
  }
  const horn = (at,n,len,pan) => {
    tone(at,n,len,.069,'string',pan,.115,.59,-.32)
    tone(at+.015,n+7.06,len*.93,.047,'reed',pan,.14,.54,-.21)
    tone(at+.18,n-.22,len,.017,'reed',-pan,.16,.62,-.27)
  }
  if(id==='tram' || id==='island') {
    // Pulley wheels crossing an expansion joint under the two-tone bell.
    air(0,290,2.84,.115,-.19,.31,.47)
    tone(.016,41,2.69,.041,'reed',-.22,.39,.56,5)
    bell(.094,76,-.38)
    bell(.413,ride?79:72,-.16)
    for(let i=0;i<5;i++){
      const p=-.59+i*.29,at=.49+i*.37
      air(at,630,.17,.119,p)
      air(at+.062,1240,.129,.069,p)
      tone(at,47,.175,.037,'nylon',p,.006,.12,-3)
    }
    air(1.45,420,1.41,.112,.53,.25,.21)
  } else if(id==='manhattan') {
    // A cart's pressure valve, steel tongs and a low sax phrase.
    air(0,3100,.92,.105,-.48,.064,.51)
    air(.162,1500,1.33,.09,-.25,.136,.42)
    for(const a of [.24,.376,1.41,1.571]) {
      air(a,3910,.108,.085,-.47)
      tone(a,83,.19,.021,'glass',-.47,.003)
    }
    ;[53,52,50,48,52,53,57,55].forEach((n,i)=>{
      if(i%4!==2)tone(.023+.3*i,n,i%2?.63:.44,.037,'string',.35,.042,.43,-.16)
    })
  } else if(id==='park') {
    air(0,920,2.8,.066,-.25,.35,.49)
    for(const [at,p] of [[.08,-.47],[1.27,.49]]){
      tone(at,57,.25,.038,'nylon',p,.011,.35,-4)
      air(at+.03,670,.159,.11,p)
      splash(at+.18,p)
    }
    for(let i=0;i<3;i++)tone(.73+.112*i,86+i*1.4,.139,.015,'sine',.47,.016,.4,i===1?-6:4)
  } else if(id==='times') {
    // A passing cab. The second toot drops slightly in pitch.
    air(0,213,2.25,.161,-.35,.27,.39)
    tone(0,37,2.2,.044,'bass',-.33,.36,.46,-6)
    for(const [at,len,p] of [[.17,.205,-.47],[.45,.391,-.16]]) {
      tone(at,57,len,.058,'string',p,.012,.63,-.49)
      tone(at,60.87,len,.045,'reed',p,.017,.56,-.54)
    }
    crowd(.73)
  } else if(id==='brooklyn') {
    crowd(.35)
    ;[52,57,52,57,53,52,50,53].forEach((n,i)=>{
      const a=i*.30
      tone(a,n,.477,.051,'nylon',-.33,.004)
      tone(a+.013,n+7,.32,.023,'nylon',-.29,.004)
      if(i%2)air(a,1730,.216,.102,.35,.008,.19)
      else tone(a,45,.285,.087,'sine',.12,.006,.18,-15)
      air(a+.162,4760,.107,.041,.47)
    })
  } else if(id==='queens' || id==='metro' || id==='subway') {
    air(0,140,2.84,.21,-.32,.24,.54)
    air(.38,430,2.4,.116,.31,.44,.35)
    for(let i=0;i<6;i++){
      const a=.05+i*(id==='metro'?.39:.336),p=-.7+i*.28
      for(const off of [0,.105]){
        air(a+off,off?710:925,.164,.154,p)
        tone(a+off,off?45:50,.181,.051,'bass',p,.005,.22,-3)
      }
    }
    air(1.66,2100,1.01,.062,.42,.064,.29)
    if(ride){bell(.095,id==='metro'?79:76,-.35);bell(.48,72,-.22)}
    else tone(1.72,77,.74,.014,'sine',.57,.1,.32,-2)
  } else if(id==='bronx') {
    air(0,870,.249,.141,-.35,.078,.28)
    air(.143,2520,.129,.298,.18,.002)
    tone(.143,64,.162,.127,'nylon',.15,.002,.13,-8)
    tone(.149,39,.236,.084,'bass',.15,.003,.14,-4)
    air(.233,1450,.21,.079,.56)
    crowd(.226)
    ;[48,55,50,52,50,57].forEach((n,i)=>{
      tone(.608+i*.3,n,.39,.048,'reed',-.37,.018,.53)
      tone(.615+i*.3,n+12,.37,.017,'sine',-.37,.018,.48)
    })
  } else {
    // Harbor diesel, bow spray, gull and a long low call across the water.
    air(0,166,2.91,.16,-.3,.3,.57)
    air(.05,580,2.69,.1,.4,.16,.41)
    splash(.033,-.45)
    splash(1.53,.43)
    if(id==='ferry'){
      horn(.26,48,.79,.31)
      horn(1.05,48,.76,.19)
    } else horn(.19,id==='orange'?36:40,2.31,-.29)
    tone(1.65,81,.52,.012,'reed',.64,.064,.32,-7)
    tone(2.12,83,.384,.014,'reed',.51,.043,.33,-6)
  }
}

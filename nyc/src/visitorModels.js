// A visitor retains the same model ID if they settle in. Accessories and
// expressions share the resident rig so the same meshes also export to Godot.
const {sin,cos,PI}=Math,TAU=2*PI
const sides=[-1,1],gold=0xffc44e,ivory=0xfff4da,espresso=0x382634
export const visitorModels={
 'guest-ricook':{person:'nico',height:.96,width:.97,gait:1.04,phase:.85,
  skin:0xffb981,blush:0xf17b60,hair:0xad431c,streak:0xe97222,coat:0xffedc9,trim:0x729365,trousers:0x375a4a,shoes:0x8f4932},
 'guest-mhcook':{person:'jian',height:.97,width:1.06,gait:.83,phase:2.21,
  skin:0xefad72,blush:0xda7857,hair:0xe8dbcb,streak:0xfff1de,coat:0xda8224,trim:0x8c4523,trousers:0x563e43,shoes:0x432736,sleeve:ivory},
 'guest-cpchef':{person:'haru',height:1.02,width:.95,gait:.91,phase:1.44,
  skin:0xf9b881,blush:0xe28b67,hair:0x2a212c,streak:0x59424a,coat:0x465786,trim:0xa1b7d2,trousers:0x3e3a52,shoes:0xa05938},
 'guest-tshost':{person:'bea',height:1.01,width:1,gait:1.09,phase:1.99,
  skin:0xb15e39,blush:0x9e4337,hair:0x271c24,streak:0x53312c,coat:0xf47d23,trim:0xffbd52,trousers:0x3d3440,shoes:0x432938},
 'guest-bkchef':{person:'gino',height:.92,width:1.22,gait:.84,phase:2.53,
  skin:0xffb984,blush:0xf47d62,hair:0xdfcdc2,streak:ivory,coat:0xc54837,trim:0xffc599,trousers:0x624841,shoes:0x784131},
 'guest-qnkeeper':{person:'lan',height:.99,width:.97,gait:.745,lift:.046,phase:.3,
  skin:0xfbb889,blush:0xee8259,hair:0x493138,streak:0xa7897e,coat:0x166d6c,trim:0xffc362,trousers:0x3b3749,shoes:0x903b37},
 'guest-bxcook':{person:'luz',height:.89,width:1.09,gait:.635,lift:.046,phase:3.47,
  skin:0xc77947,blush:0xb75b47,hair:0xf0e1de,streak:0xfff8eb,coat:0x945c99,trim:0xe2b6e9,trousers:0x5f426d,shoes:0x83456b},
 'guest-siseller':{person:'iris',height:.99,width:.94,gait:.96,phase:2.43,
  skin:0xffc38c,blush:0xea7d5a,hair:0x312e51,streak:0x64567b,coat:0x3a5990,trim:0xfca928,trousers:0x2c3450,shoes:0x8b593a}
}

function loop(b,color,x,y,z,w,h,r=.013){
 b.thread(color,r,Array.from({length:20},(_,i)=>[x+w*sin(i*TAU/20),y+h*cos(i*TAU/20),z]),true,20)
}

function spectacles(b,color,h=.111,drop=0){
 b.thread(color,.014,[[-.051,.001+drop,.463],[0,.024+drop,.472],[.051,.001+drop,.463]])
 for(const s of sides){
  b.place(.174*s,drop,.443,0,.26*s)
  loop(b,color,0,0,0,.13,h,.015)
  b.place()
  b.thread(color,.012,[[.292*s,drop,.415],[.41*s,.013,.292],[.463*s,.002,.088]])
 }
}

function twist(b,c,path,r,segments,tip){
 for(let j=0;j<segments;j++){
  const u=j/(segments-1),[x,y,z]=path(u),radius=r*(1-u*.38)
  b.dot(j%2?c.hair:tip,x,y,z,radius,radius*1.09,radius,0,0,0,8)
 }
}

function curls(b,c){
 for(let j=0;j<11;j++){
  const a=j*TAU/11,r=.125+.033*cos(4*a)
  b.dot(j%3?c.hair:c.streak,.377*sin(a),.245+.077*cos(a*3),.31*cos(a)-.03,r,r*1.15,r)
 }
}

function ponytail(b,c){
 curls(b,c)
 b.dot(c.hair,-.059,.435,-.295,.35,.238,.276,0,0,0,16)
 for(let i=0;i<9;i++){
  const a=TAU*i/9
  const base=.31*sin(a)-.092
  twist(b,c,t=>[base+.06*sin(t*9+a),.47-.54*t+.12*cos(a),-.4+.16*cos(a)+.05*cos(t*9+a)],.13,7,c.streak)
 }
 b.thread(c.trim,.054,[[-.44,.01,.145],[-.45,.296,.172],[-.26,.49,.124],
  [0,.538,.116],[.285,.475,.124],[.455,.284,.115],[.446,.013,.115]],false,22,8)
 for(const s of sides){
  b.dot(c.streak,s*.192,.281,.294,.251,.147,.14,-s*.48,0,.33*s,14)
  b.thread(c.hair,.03,[[s*.254,.284,.381],[s*.379,.155,.306],[s*.412,.061,.281],[s*.357,-.066,.28],[s*.411,-.149,.262]])
  for(const [x,y,z] of [[.25,-.086,.374],[.288,-.069,.349],[.282,-.118,.355]])b.dot(0xa64520,x*s,y,z,.012)
  b.dot(gold,.473*s,-.157,.084,.026)
  for(let k=-1;k<=1;k++)b.dot(ivory,s*.474+k*.027,-.213,.092,.019,.049,.026,k*.31)
 }
}

function elder(b,c,gino){
 const {hair,streak,skin}=c
 if(gino){
  b.dot(skin,0,.17,-.04,.436,.32,.403,0,0,0,24)
  for(let i=0;i<12;i++){
   const a=PI*(.36+.28*i/11)
   for(const s of sides)b.dot(i%3?hair:streak,s*.4*sin(a),.198+.039*sin(4*i),.4*cos(a)-.065,.103,.116,.126,0,0,0,8)
  }
  b.dot(hair,0,.098,-.299,.409,.295,.201)
  b.dot(0xff936f,0,-.083,.444,.102,.079,.08)
 }else{
  b.dot(hair,0,.13,-.098,.468,.35,.401,0,0,0,20)
  for(let k=-5;k<=5;k++){
   const a=k/6
   b.dot(k%3?hair:streak,.363*a,.388-.115*a*a,.118,.074,.128,.15,.37,-.34)
  }
 }
 for(const s of sides){
  b.dot(hair,.392*s,.132,.086,.073,.152,.149)
  b.dot(hair,s*.17,.114,.369,.107,.034,.038,s*(gino?-.2:.32),0,s*.47,12)
  if(gino){
   b.dot(hair,s*.108,-.143,.428,.148,.07,.057,s*.112)
   b.thread(hair,.033,[[.118*s,-.166,.452],[.233*s,-.16,.41],[.285*s,-.112,.36],[.267*s,-.084,.349]])
  }else{
   b.dot(streak,s*.087,-.15,.425,.109,.05,.051,-s*.36)
   b.dot(hair,s*.159,-.219,.386,.038,.085,.045,s*.24)
   b.thread(0xc07c59,.009,[[s*.224,-.048,.376],[s*.263,-.041,.349],[s*.296,-.036,.329]])
  }
 }
}

function artist(b,c){
 b.dot(c.hair,-.104,.283,.263,.303,.113,.139,.44,0,-.47,16)
 b.dot(c.hair,.172,.31,.255,.234,.143,.146,-.53,0,.32,16)
 b.dot(c.streak,-.13,.331,.364,.132,.019,.021,.48)
 b.dot(c.hair,.24,.22,.292,.18,.054,.079,-.95)
 for(const s of sides){
  b.dot(c.hair,.35*s,.132,.117,.112,.196,.135,-s*.15)
  b.thread(c.streak,.009,[[s*.079,-.244,.372],[s*.103,-.223,.376]])
  for(let k=0;k<4;k++){
   b.dot(c.hair,.356*s,.339-k*.07,-.028,.155,.072,.21,-s*(.411-.31*k),-.3)
   b.dot(c.streak,s*(.125+k*.033),-.228+.012*(k%2),.361-.015*k,.009,.017,.012,-s*.45)
  }
 }
 b.thread(c.hair,.028,[[-.094,.373,.183],[-.247,.483,.15],[-.376,.484,.063],[-.418,.573,.02]])
 spectacles(b,espresso,.119)
}

function soundEngineer(b,c){
 b.dot(c.hair,0,.19,-.051,.435,.289,.404,0,0,0,18)
 b.dot(c.hair,.087,.372,-.199,.36,.193,.284)
 for(let i=0;i<8;i++){
  const a=i*TAU/8
  twist(b,c,t=>[.109+(.192+.19*t)*sin(a),.501+.182*sin(PI*t)-t*(.374+.079*cos(a)),
   -.152+cos(a)*.179-t*.306],.082,14,0x3e2626)
 }
 b.thread(espresso,.045,[[-.461,.039,.018],[-.381,.312,.212],[0,.412,.256],[.381,.312,.212],[.461,.039,.018]],false,26,8)
 for(const s of sides){
  b.dot(espresso,.472*s,-.014,.046,.102,.164,.154,0,0,0,14)
  b.dot(0x574754,.554*s,-.014,.046,.05,.135,.119)
  b.dot(gold,.586*s,-.012,.046,.025,.062,.076)
  b.dot(gold,.449*s,-.177,.116,.031,.055,.044)
 }
 b.thread(espresso,.015,[[-.55,-.056,.078],[-.51,-.16,.268],[-.375,-.209,.406],[-.167,-.188,.446]])
 b.dot(0x25202b,-.15,-.187,.451,.063,.039,.04)
}

function matriarch(b,c){
 b.dot(c.hair,-.022,.261,-.367,.288,.264,.253)
 for(const s of sides){
  b.dot(c.hair,s*.241,.237,.229,.25,.097,.115,-s*.421,0,.25*s)
  b.thread(c.streak,.026,[[0,.369,.279],[.166*s,.231,.364],[.36*s,.17,.298],[.437*s,.194,.101]])
  b.dot(gold,.463*s,-.139,.119,.024)
  b.dot(0x6db592,.463*s,-.197,.121,.048,.065,.047)
 }
 twist(b,c,t=>[.44*sin((t-.5)*PI),.008+.48*cos((t-.5)*PI),.027+.008*sin(t*36)],.081,22,0x755449)
 spectacles(b,0x9d272a,.079,-.041)
}

function granny(b,c){
 curls(b,c)
 for(const s of sides){
  b.dot(c.streak,s*.183,.252,.277,.258,.106,.119,-s*.47,0,.37*s)
  b.dot(c.hair,s*.32,-.084,-.193,.215,.241,.278)
  loop(b,gold,.466*s,-.2,.109,.071,.092,.019)
 }
 b.thread(c.trim,.057,[[-.439,.03,.149],[-.43,.305,.158],[-.24,.467,.173],
  [0,.528,.153],[.261,.462,.137],[.471,.23,.083],[.47,.018,.072]],false,26,8)
 b.dot(c.coat,.145,.522,.164,.075,.071,.071)
 b.dot(c.trim,.283,.57,.15,.135,.063,.081,.522)
 b.dot(c.trim,.307,.492,.169,.13,.063,.081,-.33)
 spectacles(b,0xebac42,.136,-.012)
}

function ceramics(b,c){
 // The bob flares behind the jaw. A star pin sits above the left temple.
 b.dot(c.hair,0,.001,-.208,.486,.379,.351,0,0,0,16)
 for(const s of sides){
  b.dot(c.hair,.418*s,.013,.009,.127,.306,.207,-.18*s,0,0,14)
  b.dot(c.streak,.445*s,-.093,.161,.044,.175,.039,-.228*s)
 }
 b.dot(c.hair,-.083,.291,.224,.318,.096,.163,.43,0,0,18)
 b.dot(c.streak,.176,.271,.312,.23,.086,.103,.28,0,.37,14)
 b.dot(c.hair,.208,.253,.319,.234,.076,.106,.359,0,.372,14)
 b.dot(c.hair,-.239,.301,.32,.198,.083,.106,-.52,.13,-.45)
 b.place(-.355,.215,.349,-.235,-.45)
 for(let k=0;k<5;k++){
  const a=k*TAU/5
  b.dot(gold,.045*sin(a),.045*cos(a),0,.025,.056,.025,-a)
 }
 b.dot(ivory,0,0,.018,.037,.037,.012)
 b.place()
}

export function visitorHead(b,c){
 if(!['gino','jian','bea'].includes(c.person)){
  b.dot(c.hair,0,.099,-.103,.485,.416,.431,0,0,0,22)
  b.dot(c.hair,0,.26,-.006,.445,.214,.382,0,0,0,18)
 }
 switch(c.person){
  case 'nico':return ponytail(b,c)
  case 'jian':return elder(b,c,false)
  case 'haru':return artist(b,c)
  case 'bea':return soundEngineer(b,c)
  case 'gino':return elder(b,c,true)
  case 'lan':return matriarch(b,c)
  case 'luz':return granny(b,c)
  case 'iris':return ceramics(b,c)
 }
}

function fastenings(b,c){
 b.ring(c.trim,.036,.151,.15,.451)
 b.thread(c.trim,.015,[[0,.466,.177],[0,.32,.207],[0,.148,.229],[0,.008,.217]])
 for(let i=0;i<3;i++){
  const y=.378-.133*i,z=.193+.026*i
  b.dot(c.trim,0,y,z,.094,.014,.022)
  b.dot(c.trim,.074,y,z,.032,.036,.025)
  b.dot(c.trim,-.074,y,z,.031,.036,.025)
  b.dot(gold,0,y,z+.017,.024)
 }
}
function strap(b,tint,s){
 const x=.17*s
 b.thread(tint,.034,[[x,.043,-.174],[x,.242,-.178],[x,.451,-.098],
  [x,.442,.122],[x*.85,.225,.175],[x,.05,.183]],false,18)
 b.dot(gold,x*.85,.294,.197,.044,.039,.018,0,0,.54*s)
 b.dot(tint,x*.85,.294,.207,.025,.014,.01,0,0,.54*s)
}

export function visitorOutfit(b,c){
 const {person,trim,coat}=c
 if(person==='nico'){
  b.form(c.trousers,[[-.08,0],[-.04,.254,.19],[.097,.28,.228],[.174,.267,.224]])
  b.dot(c.trousers,0,.229,.164,.212,.132,.06)
  b.dot(trim,0,.183,.227,.095,.073,.017)
  b.dot(gold,.046,.193,.241,.019)
  for(const s of sides)strap(b,c.trousers,s)
 }else if(person==='jian'){
  fastenings(b,c)
  for(const [y,w,d] of [[.061,.285,.213],[.2,.277,.211],[.33,.262,.191]])b.ring(0xb76a29,.009,w,d,y)
 }else if(person==='haru'){
  b.dot(ivory,0,.399,.131,.112,.107,.04)
  for(const s of sides)b.dot(coat,.103*s,.386,.152,.045,.102,.054,-s*.45)
  b.thread(0x805037,.038,[[-.172,.457,-.067],[-.19,.435,.119],[-.063,.316,.209],[.113,.182,.213],[.216,.068,.161]])
  b.thread(0x805037,.038,[[-.172,.457,-.067],[-.112,.375,-.169],[.083,.192,-.215],[.238,.061,-.083],[.216,.068,.161]])
  for(const [x,tint] of [[.085,0xfebc3f],[.146,0xf4513b]]){
   b.thread(0xf4cf89,.015,[[x*.6,.198,-.236],[x,.381,-.218]])
   b.dot(tint,x,.401,-.217,.021,.042,.023,-.25)
  }
  b.dot(0x835239,.031,.154,-.214,.114,.119,.051)
  b.dot(0x995c33,.189,.088,.154,.137,.113,.085,0,0,.49)
  b.dot(0xb77b44,.185,.12,.179,.142,.054,.071,0,0,.49)
  b.dot(gold,.212,.083,.227,.022)
  for(const [x,y,z,tint] of [[-.111,.12,.2,0xff8e34],[-.147,.18,.18,0x88c56e],[-.133,.16,.195,0xffca42]])b.dot(tint,x,y,z,.023,.036,.012,-.44)
 }else if(person==='bea'){
  b.dot(coat,0,.397,-.178,.312,.162,.145,0,0,0,14)
  b.dot(espresso,0,.278,.162,.128,.236,.068)
  for(const s of sides){
   b.thread(trim,.023,[[.17*s,.43,.094],[.105*s,.323,.193],[.084*s,.18,.215],[.076*s,.068,.212]])
   b.dot(0xdb5e22,.152*s,.131,.19,.063,.04,.036)
  }
  strap(b,espresso,-1)
  b.dot(espresso,-.147,.184,.19,.075,.101,.057)
  b.dot(0x88e8ec,-.15,.211,.247,.043,.017,.009)
 }else if(person==='gino'){
  for(const [y,w,d] of [[.08,.329,.219],[.185,.319,.215],[.29,.303,.2],[.39,.303,.177]])b.ring(trim,.011,w,d,y)
  for(const s of sides){
   for(const v of [.052,.215])b.thread(trim,.01,[[s*v,.431,.154-v*.228],[s*v,.311,.203-v*.253],[s*v,.121,.232-v*.29],[s*v,.025,.22-v*.288]])
   strap(b,ivory,s)
  }
  for(let i=0;i<3;i++)b.dot(0x7c3626,0,.342-.107*i,.198+i*.017,.022)
 }else if(person==='lan'){
  fastenings(b,c)
  b.form(coat,[[-.128,0],[-.12,.338,.302],[.125,.267,.22]])
  b.ring(trim,.013,.333,.297,-.106)
  for(const [x,y,z] of [[-.158,.284,.163],[.169,.163,.18],[-.124,-.056,.258]]){
   for(let i=0;i<5;i++)b.dot(trim,x+.035*sin(i*TAU/5),y+.035*cos(i*TAU/5),z,.021,.032,.02,-i*TAU/5)
   b.dot(ivory,x,y,z+.013,.022)
  }
 }else if(person==='luz'){
  b.form(coat,[[-.161,0],[-.153,.352,.292],[-.04,.318,.224],[.176,.281,.225]],20)
  b.ring(trim,.019,.346,.284,-.139)
  b.thread(trim,.051,[[-.167,.435,.101],[-.128,.301,.165],[0,.259,.214],[.128,.301,.165],[.167,.435,.101]])
  for(let k=-3;k<=3;k++)b.dot(ivory,.047*k,.221+.015*k*k,.223-k*k*.006,.033)
  b.dot(gold,0,.191,.237,.032,.048,.016)
 }else if(person==='iris'){
  b.ring(trim,.074,.182,.165,.431)
  b.ring(0xe3871b,.052,.206,.146,.36,0,.014,a=>.034*sin(a))
  b.thread(trim,.058,[[.134,.442,-.193],[.189,.303,-.26],[.132,.093,-.252],[.195,.012,-.274]])
  b.dot(0x243e6f,-.108,.193,.201,.079,.061,.027)
  for(let i=0;i<3;i++)b.dot(gold,.01,.254-.089*i,.222,.018)
 }
}

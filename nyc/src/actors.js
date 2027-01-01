import {modelIds} from './neighborhoods.js'
import {visitorModels,visitorHead,visitorOutfit} from './visitorModels.js'
// Each moving joint carries one baked mesh. All coordinates are in metres, facing +Z.
import * as T from 'three'

const PI = Math.PI, TAU = 2 * PI, {sin, cos} = Math
const clamp = v => Math.max(0, Math.min(1, v))
const ease = v => (v = clamp(v), v * v * (3 - 2 * v))
const envelope = p => ease(p * 4) * ease((1 - p) * 4)
const SIDES = [-1, 1]
const clay = new T.MeshStandardMaterial({vertexColors: true, roughness: .9})
const sphere = new Map()
const milk = 0xfff3d6, ink = 0x32232a, glint = 0xfffef0, brass = 0xffc44e
const ball = (n) => {
  if (!sphere.has(n)) sphere.set(n, new T.SphereGeometry(1, n, Math.max(5, n * .65 | 0)))
  return sphere.get(n)
}

function joint(parent, x=0, y=0, z=0) {
  const node = new T.Group()
  node.position.set(x,y,z)
  parent.add(node)
  return node
}

// Contours run from the base to the crown. Rows give height, two radii and
// optional centre offsets. A single seam-free surface makes soft toy silhouettes.
function lathe(rows, n, wave) {
  const points = [], indices = []
  rows.forEach(([y, rx, rz=rx, x=0, z=0], row) => {
    for (let j=0; j<n; ++j) {
      const a = TAU * j/n, i = row*n + j, next = row*n + (j+1)%n
      points.push(x+rx*sin(a), y+(wave ? wave(a,rx) : 0), z+rz*cos(a))
      if (row) indices.push(i-n,next-n,i, next-n,next,i)
    }
  })
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(points, 3))
  g.setIndex(indices)
  g.computeVertexNormals()
  return g
}

function assembly(parent) {
  const positions=[], normals=[], colors=[], indices=[]
  const vertex = new T.Vector3(), normal = new T.Vector3()
  const offset = new T.Matrix4(), matrix = new T.Matrix4(), normalMatrix = new T.Matrix3()
  const color = new T.Color(), temp = new T.Object3D()
  function add(geometry, tint, x=0,y=0,z=0, sx=1,sy=1,sz=1, ax=0,ay=0,az=0) {
    const {position:p,normal:n}=geometry.attributes, start=positions.length/3
    temp.position.set(x,y,z)
    temp.scale.set(sx,sy,sz)
    temp.rotation.set(ax,ay,az)
    temp.updateMatrix()
    matrix.multiplyMatrices(offset,temp.matrix)
    normalMatrix.getNormalMatrix(matrix)
    color.set(tint)
    for(let i=0; i<p.count; ++i) {
      vertex.fromBufferAttribute(p,i).applyMatrix4(matrix)
      normal.fromBufferAttribute(n,i).applyNormalMatrix(normalMatrix)
      // A trace of warm bounce light under the chin and folds.
      const shade = Math.min(1.03, .92 + normal.y * .18)
      positions.push(vertex.x,vertex.y,vertex.z)
      normals.push(normal.x,normal.y,normal.z)
      colors.push(color.r * (.13+.87*shade),color.g * shade,color.b * shade)
    }
    for(const i of geometry.index.array) indices.push(start+i)
  }
  function dot(tint,x,y,z,sx,sy=sx,sz=sx,az=0,ax=0,ay=0,n=10) {
    add(ball(n),tint,x,y,z,sx,sy,sz,ax,ay,az)
  }
  function thread(tint,r,points,closed=false,steps=points.length*2,sides=6) {
    const path = new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)),closed)
    add(new T.TubeGeometry(path,steps,r,sides,closed),tint)
  }
  function ring(tint,r,rx,rz,y,x=0,z=0,wave) {
    const points=Array.from({length:20},(_,i)=>{
      const a=TAU*i/20
      return [x+rx*sin(a),y+(wave?wave(a,rx):0),z+rz*cos(a)]
    })
    thread(tint,r,points,true,30,5)
  }
  function place(x=0,y=0,z=0,ax=0,ay=0,az=0) {
    offset.makeRotationFromEuler(new T.Euler(ax,ay,az))
    offset.setPosition(x,y,z)
  }
  function form(tint,rows,n=18,wave) { add(lathe(rows,n,wave),tint) }
  function finish() {
    const geometry = new T.BufferGeometry()
    geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3))
    geometry.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
    geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
    geometry.setIndex(indices)
    const mesh = new T.Mesh(geometry,clay)
    mesh.castShadow = mesh.receiveShadow = true
    parent.add(mesh)
    return mesh
  }
  return {dot,thread,ring,place,form,finish}
}

function flower(b,x,y,z,r,petal,seed,ax=0,ay=0) {
  b.place(x,y,z,ax,ay)
  for(let i=0;i<7;i++){
    const a=TAU*i/7
    b.dot(petal,r*.58*sin(a),r*.58*cos(a),0,r*.265,r*.51,r*.18,-a,0,0,8)
  }
  b.dot(seed,0,0,r*.16,r*.4,r*.4,r*.24)
  b.place()
}

const palette = {
  ...visitorModels,
  player: {skin:0xffbc88, blush:0xfa7660, hair:0x753121, streak:0xa84a24,
    coat:0xffb828, trim:0xffdf72, bib:0x167276, trousers:0x19596a, shoes:0x84412a},
  mina: {skin:0xf5a26c, blush:0xf36057, hair:0x231e3b, streak:0x3f385f,
    coat:0xffeccb, trim:0xef7c54, bib:0xb34753, trousers:0x373350, shoes:0xc64048},
  theo: {skin:0x995033, blush:0xb04c32, hair:0x2c1820, streak:0x50292a,
    coat:0x116265, trim:0x4fa09a, bib:0xffad38, trousers:0x303951, shoes:0x713923},
  jun: {skin:0xf8b582, blush:0xee795e, hair:0xb8aab7, streak:0xf7ebdf,
    coat:0x924771, trim:0xcd7690, bib:0xf7a6a3, trousers:0x53345a, shoes:0x6f3752}
}
const playerLooks=[
 palette.player,
 {...palette.player,skin:0x995c42,blush:0xbb735d,hair:0x211a29,streak:0x4b3453,coat:0x48a7a1,trim:0xa8dfce,bib:0x245476,trousers:0x393d5d,shoes:0x342537},
 {...palette.player,skin:0xf6d1ac,blush:0xe69582,hair:0x462931,streak:0x9d6268,coat:0xbd668d,trim:0xf5bfcb,bib:0x8e4364,trousers:0x4e3553,shoes:0x573a43}
]
export function playerPalette(appearance){
 const skin=playerLooks[appearance.skin],hair=playerLooks[appearance.hair],coat=playerLooks[appearance.coat]
 return {...palette.player,skin:skin.skin,blush:skin.blush,hair:hair.hair,streak:hair.streak,
  coat:coat.coat,trim:coat.trim,bib:coat.bib,trousers:coat.trousers,shoes:coat.shoes}
}

function strawHat(b) {
  const wave=(a,r)=>r*r*(.038*sin(3*a+.3) + .037*cos(2*a))
  b.place(0,.297,-.031,-.17,0,.064)
  b.form(0xffce66,[[-.042,.01],[-.034,.37,.36],[-.056,.62,.576],
    [-.045,.693,.645],[-.022,.717,.657],[.002,.702,.652],
    [.031,.595,.568],[.057,.425,.415],[.052,.01]],36,wave)
  b.form(0xf9b84d,[[.017,.484,.482],[.084,.469,.461],[.218,.383,.371],
    [.286,.331,.312],[.324,.245,.227],[.339,.15,.146],[.338,0]],28)
  b.ring(0xe79738,.011,.709,.655,-.018,0,0,wave)
  b.ring(0xffe48c,.008,.674,.619,.011,0,0,wave)
  b.ring(0xe7a448,.006,.593,.565,.031,0,0,wave)
  b.ring(0xffd46c,.008,.321,.307,.294)
  b.ring(0xffcd69,.008,.237,.225,.327)
  b.ring(0xffcc5d,.007,.146,.142,.339)
  b.form(0xdb3928,[[.03,.49,.484],[.055,.495,.483],[.133,.459,.452],[.143,.436,.429]],28)
  b.ring(0xff6540,.009,.461,.455,.127)
  b.dot(0xb9312e,.424,.11,.263,.097,.046,.053,.57,-.1,-.45)
  b.dot(0x72982c,.253,.144,.417,.055,.119,.023,.68,-.36,.75)
  b.dot(0x48782e,.416,.153,.293,.052,.109,.039,-.84,-.26,.92)
  b.place()
  flower(b,.32,.485,.348,.126,glint,0xffa51a,-.57,.713)
}

function headphones(b) {
  const red=0xef4448, dark=0x42324e
  b.thread(dark,.055,[[-.468,.031,-.026],[-.43,.282,-.04],[-.263,.447,-.052],
    [0,.512,-.064],[.263,.447,-.052],[.43,.282,-.04],[.468,.031,-.026]],false,22,8)
  b.thread(red,.034,[[-.506,.118,.003],[-.438,.36,-.033],[-.266,.486,-.045],
    [0,.552,-.052],[.266,.486,-.045],[.438,.36,-.033],[.506,.118,.003]],false,20,8)
  for(const s of SIDES){
    b.dot(0x30223c,s*.457,-.006,.009,.114,.177,.154,.13*s,0,0,16)
    b.dot(red,s*.507,.001,.01,.096,.151,.135,.13*s,0,0,16)
    b.dot(0xff9067,s*.576,.003,.011,.034,.112,.097,.13*s,0,0,14)
    b.dot(0xdb3946,s*.595,.007,.012,.022,.083,.074,.13*s)
    b.dot(milk,s*.614,.01,.01,.011,.042,.041,.13*s)
  }
}

function beanie(b) {
  b.place(0,.096,-.036,-.07,0,-.064)
  b.form(0xf89419,[[.01,.469,.436],[.151,.474,.453],[.285,.407,.393],
    [.395,.274,.262],[.431,.151,.15],[.447,0]],24)
  for(let i=0;i<16;i++){
    const a=TAU*i/16
    b.thread(0xffab25,.012,[[.476*sin(a),.137,.457*cos(a)],[.396*sin(a),.294,.385*cos(a)],
      [.276*sin(a),.392,.262*cos(a)],[.07*sin(a),.44,.07*cos(a)]])
  }
  b.form(0xffaf22,[[-.008,.438,.418],[.005,.489,.466],[.042,.504,.482],
    [.149,.494,.467],[.17,.478,.449],[.174,.452,.43]],28)
  for(let i=0;i<38;i++){
    const a=TAU*i/38
    b.dot(0xffbd37,.492*sin(a),.087,.468*cos(a),.011,.075,.014,0,0,a,8)
  }
  b.dot(0x924129,.237,.087,.415,.085,.064,.014,0,-.05,.5)
  b.dot(milk,.237,.09,.425,.055,.036,.018,0,-.05,.5)
  b.dot(0xe77817,0,.438,0,.058,.023,.054)
  b.place()
}

// Wardrobes are attached to the head or torso so every accessory moves with
// the same skeleton as the arms, face, idle breathing and walking clips.
const cast=[
 // complexion, hair, coat, trim, signature
 [0xb86c49,0x44202a,0x345279,0xffb968,'beret'],
 [0xffbc89,0xa34425,0x497b56,0xffc776,'flowers'],
 [0xc58255,0x484253,0xf6e5c4,0xb83c39,'cook'],
 [0xf5bc8e,0x633922,0x7f6e3f,0xcee0a3,'ranger'],
 [0xbc704c,0x3a2528,0xc15e38,0xffcc71,'cap'],
 [0xde9a66,0x211922,0x368681,0xffefc2,'bun'],
 [0x935238,0x2d1b21,0xaa3170,0xffb85e,'curls'],
 [0xe19c69,0x52244c,0x46284d,0xd48da8,'hat'],
 [0x804635,0x2a2027,0x242d48,0xe5a842,'bow'],
 [0xe6a97a,0x8d2635,0x514561,0xc493ee,'phones'],
 [0xd48256,0x28273e,0x2e6a89,0xee7051,'cap'],
 [0xedb082,0x49302d,0x903839,0xf4e5cb,'cook'],
 [0xf5b98b,0x272136,0xbe413b,0xffdc92,'bobs'],
 [0xc3845f,0x736064,0x2e4661,0x59a29b,'specs'],
 [0xffbd87,0x321d26,0xe79947,0x8d3930,'bun'],
 [0x79422e,0x351d36,0x2d7e88,0xff8ca9,'phones'],
 [0xa2593a,0x241925,0x273e72,0xe65344,'cap'],
 [0x80412b,0x281a23,0xe48828,0x327460,'wrap'],
 [0xc68660,0x9c9a92,0x337282,0xffc96a,'ranger'],
 [0xf5bf92,0x8a4428,0x51785d,0x9dc6bc,'sailor'],
 [0xd38e66,0x462431,0x286888,0xe44542,'flowers']
]
// Distinct street clothes and hair silhouettes for the second set of households.
const jackets=[0x487297,0xc66e2e,0xc94255,0x577e5a,0x745097,0x297c7b,0x39405d,0xad4669]
const styles=['specs','cap','flowers','cook','beret','sailor','bun','wrap','bobs','ranger','curls','phones']
for(let n=0;n<32;n++){
 const [skin,hair,,,]=cast[(n*5+4)%21]
 cast.push([skin,hair,jackets[(n*3+Math.floor(n/4))%8],n%3?0xffdfa3:0xa5ddd1,styles[(n+4*Math.floor(n/12))%styles.length]])
}
for(const [i,id] of modelIds.entries()){
 const [skin,hair,coat,trim,style]=cast[i]
 palette[id]={skin,hair,coat,trim,style,i,blush:new T.Color(skin).lerp(new T.Color(0xdd4334),.45).getHex(),
  streak:new T.Color(hair).lerp(new T.Color(trim),.16).getHex(),bib:milk,trousers:i%2?0x273956:0x4e3742,shoes:i%2?0x632e28:0x372031}
}
function headwear(b,c){
 const {style,coat,trim,hair,i}=c
 const puff=(x,y,z,r,color=hair)=>b.dot(color,x,y,z,r,r*.96,r,0,0,0,12)
 if(['curls','phones','wrap','bow'].includes(style)){
  for(let j=0;j<12;j++){
   const a=j*TAU/12
   puff(.37*sin(a),.315+.046*sin(3*a),.305*cos(a)-.025,.156+(j%2)*.045)
  }
  puff(0,.415,-.079,.24)
 }
 if(style==='flowers'||style==='bun'||style==='bobs'){
  for(const s of SIDES){
   if(style==='bobs')puff(.393*s,.322,-.205,.201)
   b.dot(hair,.365*s,-.087,-.173,.17,.3,.21,s*.29)
   puff(.456*s,-.16,.104,.037,brass)
  }
  if(style==='bun')puff(.04,.519,-.191,.224)
  if(style==='flowers')for(let j=0;j<3;j++)flower(b,-.37+.085*j,.17+j*.072,.279,.098,j===1?milk:trim,brass,.12,-.32)
 }
 if(style==='phones')headphones(b)
 if(style==='cap'||style==='ranger'||style==='sailor'){
  const top=style==='ranger'?0xb88855:style==='sailor'?milk:coat
  b.form(top,[[.18,.5,.466],[.34,.479,.461],[.48,.389,.35],[.526,.24,.211],[.53,.01]],22)
  b.ring(style==='ranger'?0x643925:trim,.038,.475,.453,.243)
  if(style==='ranger')b.dot(top,0,.17,-.01,.656,.041,.602)
  else b.dot(style==='sailor'?0x243452:coat,0,.185,.453,.42,.04,.248)
  b.dot(trim,0,.358,.44,.078,.083,.023)
 }
 if(style==='hat'){
  b.dot(coat,0,.192,0,.617,.041,.572)
  b.form(0x252237,[[.185,.441],[.563,.398],[.787,.431],[.8,.004]],18)
  b.ring(trim,.047,.43,.43,.29)
 }
 if(style==='beret'||style==='specs'||style==='wrap'){
  b.dot(style==='wrap'?trim:coat,-.041,.403,-.04,.506,.208,.465,.21)
  b.ring(trim,.037,.457,.412,.249)
  puff(-.087,.61,-.036,.04,trim)
 }
 if(style==='cook'){
  for(let j=-1;j<=1;j++)puff(.266*j,.546-Math.abs(j)*.045,-.033,.239,milk)
  b.form(milk,[[.216,.472,.437],[.456,.464,.42]],20)
  b.ring(trim,.027,.47,.442,.24)
 }
 if(['specs','ranger','beret','bow'].includes(style)){
  b.thread(ink,.017,[[-.055,0,.454],[0,.019,.461],[.055,0,.454]])
  for(const s of SIDES){
   b.place(.168*s,-.005,.433,0,.25*s)
   b.thread(ink,.014,Array.from({length:16},(_,j)=>[.119*sin(TAU*j/16),.108*cos(TAU*j/16),0]),true,16)
   b.place()
  }
 }
}

function buildHead(head,kind,mood,portrait) {
  const happy=mood==='happy', sad=mood==='sad', shy=mood==='shy', uneasy=mood==='worried', surprised=mood==='surprised'
  const c=palette[kind], player=kind==='player', mina=kind==='mina', jun=kind==='jun', theo=kind==='theo'
  const b=assembly(head)
  const eyeNode=joint(head,0,-.006,.002), eyes=assembly(eyeNode)
  // Full cheeks and a tiny chin. The upper part of the forehead sits inside the hair.
  b.form(c.skin,[[-.381,0,0,0,.026],[-.368,.153,.145,0,.035],[-.317,.277,.257,0,.045],
    [-.242,.367,.349,0,.038],[-.128,.429,.404,0,.022],[.004,.444,.422],
    [.182,.419,.39],[.319,.32,.307],[.401,.128,.156],[.416,0]],28)
  if(!c.person){
    b.dot(c.hair,0,.091,-.103,theo ? .464 :.485,theo ? .378 :.416,theo ? .392 :.431,0,0,0,24)
    b.dot(c.hair,0,.26,-.006,theo ? .38 :.445,.214,.382,0,0,0,20)
  }
  for(const s of SIDES) {
    b.dot(c.skin,.423*s,-.075,.016,.094,.111,.089)
    b.dot(c.blush,.462*s,-.075,.067,.04,.055,.036)
    b.dot(c.blush,.279*s,-.112,.329,shy?.098:.071,shy?.056:.036,.016,.015,0,.68*s)
    if(happy){
      eyes.thread(ink,.016,[[.105*s,-.012,.419],[.14*s,.019,.415],[.169*s,.026,.411],[.2*s,.018,.401],[.23*s,-.007,.383]])
    }else if(sad){
      eyes.thread(ink,.015,[[.111*s,.002,.418],[.165*s,-.025,.408],[.225*s,-.007,.386]])
    }else{
      eyes.dot(ink,.168*s,0,.389,surprised?.057:.045,surprised?.081:.068,.03,0,-.04,.399*s,14)
      eyes.dot(glint,.168*s-.007,.023,.413,.015)
    }
    const lift=surprised?.026:uneasy||sad?.017:0
    b.thread(c.hair,.014,[[.115*s,.102+lift,.389],[.173*s,.116+lift*.5,.364],[.228*s,uneasy||sad?.053:.093,.342]])
    if(!theo&&!c.person){
      b.dot(c.hair,.396*s,.113,.146,.079,.207,.122,-s*.13,-.13,0,14)
      b.dot(c.hair,.368*s,.138,.213,.084,.183,.101,s*.14,-.19,-s*.15,14)
      b.dot(c.streak,.39*s,.185,.274,.019,.087,.029,s*.21,.16,s*.51)
    }
    if(player) {
      b.dot(c.hair,.387*s,-.162,-.098,.114,.161,.172,s*.16)
      b.dot(c.hair,.341*s,-.26,-.129,.146,.136,.149,s*.37)
      b.dot(c.hair,.231*s,-.274,-.233,.151,.115,.137)
      b.dot(c.streak,.391*s,-.255,-.007,.066,.086,.043,-s*.3)
      b.dot(brass,.46*s,-.153,.073,.037)
    }
    if(mina) {
      b.dot(c.hair,.315*s,-.104,-.24,.187,.298,.212,-s*.24,-.06,0,14)
      b.dot(c.streak,.442*s,-.231,-.129,.041,.128,.078,-s*.33)
    }
    if(jun) {
      b.dot(0xd8c5c4,.296*s,.281,.145,.173,.169,.194,-s*.46)
      b.dot(milk,.459*s,-.16,.076,.041)
    }
  }
  b.dot(c.skin,0,-.083,.434,.037,.033,.039)
  if(happy){
    b.dot(0x722936,0,-.177,.404,.084,.058,.023,-.3,0,0,18)
    b.dot(0xfe8881,0,-.202,.419,.055,.022,.012,-.3,0,0,16)
  }else if(uneasy||sad){
    b.thread(0x712d2a,.013,[[-.064,-.194,.398],[-.02,-.169,.412],[.02,-.169,.412],[.064,-.194,.398]])
  }else if(surprised){
    b.dot(0x722936,0,-.178,.402,.042,.048,.024,-.3,0,0,16)
  }else b.thread(0x712d2a,.013,[[-.063,-.162,.41],[-.022,-.184,.411],[.024,-.183,.411],[.066,-.157,.41]])
  if(c.person)visitorHead(b,c)
  else if(theo) {
    for(const s of SIDES) {
      b.dot(c.hair,.396*s,-.004,.15,.058,.167,.068)
      b.thread(c.hair,.012,[[.083*s,-.254,.359],[.105*s,-.236,.367]])
      b.thread(c.hair,.012,[[.143*s,-.243,.343],[.166*s,-.214,.343]])
    }
    b.dot(c.hair,0,-.283,.343,.092,.034,.018,0,.59)
    beanie(b)
  } else {
    const hair=jun?0xdccdd1:c.hair
    // Keep the fringe tucked under hat bands at conversation distance.
    if(portrait&&['cook','specs','beret','wrap','sailor','cap','ranger','hat'].includes(c.style))b.place(0,0,-.083)
    b.dot(hair,-.173,.255,.283,.248,.136,.118,.48,.01,-.47,18)
    b.dot(hair,.241,.247,.266,.218,.135,.118,-.56,-.04,.51,18)
    b.dot(hair,.026,.284,.334,.196,.12,.103,.82,.12,.21,16)
    b.dot(c.streak,-.184,.241,.416,.076,.014,.018,.48,.15,-.31)
    b.dot(c.streak,.251,.222,.389,.068,.013,.021,-.74,-.05,.46)
    b.place()
    if (player) strawHat(b)
    if (mina) headphones(b)
    if (jun) {
      b.dot(0xf1dcce,.01,.434,-.228,.205,.155,.198,0,0,0,16)
      b.dot(c.hair,.019,.514,-.258,.229,.199,.233,0,0,0,18)
      b.dot(0xe2d3d4,.025,.568,-.243,.203,.159,.205,0,0,0,16)
      b.dot(0xe2d3d4,.171,.488,-.109,.084,.066,.087)
      b.dot(c.streak,.058,.61,-.061,.082,.027,.018,.23,-.23,.22)
      b.thread(0x6a373b,.016,[[-.051,.012,.443],[0,.022,.454],[.051,.012,.443]])
      for(const s of SIDES) {
        b.place(.171*s,-.022,.421,0,.29*s)
        b.thread(0x693339,.015,Array.from({length:16},(_,i)=>[.13*sin(TAU*i/16),.117*cos(TAU*i/16),0]),true,20)
        b.place()
        b.thread(0x693339,.012,[[.297*s,-.022,.379],[.398*s,.004,.271],[.467*s,-.011,.095]])
      }
      flower(b,.209,.513,-.046,.096,0xff819e,brass,-.45,.91)
    }
  }
  if(c.style)headwear(b,c)
  b.finish()
  eyes.finish()
  return eyeNode
}

function body(torso,kind) {
  const c=palette[kind], p=kind==='player', jun=kind==='jun', theo=kind==='theo'
  const b=assembly(torso), width=theo?1.1:c.width||1
  b.form(c.coat,[[-.033,.15,.132],[.012,.26*width,.204],[.114,.273*width,.225],
    [.313,.246*width,.197],[.438,.25*width,.165],[.485,.174,.139],[.512,.11,.092]],20)
  b.dot(c.skin,0,.514,0,.136,.124,.139)
  if(c.person)visitorOutfit(b,c)
  else if (p) {
    b.form(c.bib,[[-.082,0],[-.056,.225,.187],[.057,.282,.237],[.143,.282,.232],[.18,.262,.221]],20)
    b.dot(c.bib,0,.21,.167,.2,.15,.061)
    b.dot(c.trousers,0,.172,.227,.1,.065,.015)
    b.thread(0x33978b,.014,[[-.086,.213,.235],[0,.209,.241],[.086,.213,.235]])
    b.dot(0xffdb5b,-.035,.18,.242,.015,.019,.009)
    b.dot(0xa32c2b,0,.207,-.234,.268,.263,.158,0,0,0,16)
    b.dot(0xe94030,0,.213,-.276,.247,.222,.133,0,0,0,16)
    b.dot(0xfc6544,0,.29,-.344,.245,.135,.08)
    b.dot(brass,0,.207,-.419,.039,.042,.018)
    for(const s of SIDES) {
      b.thread(0xe7452e,.037,[[.223*s,.106,-.257],[.252*s,.397,-.126],[.208*s,.449,.066],[.207*s,.293,.156]])
      b.thread(c.bib,.042,[[.194*s,.46,-.057],[.165*s,.448,.099],[.118*s,.31,.189],[.114*s,.243,.193]])
      b.dot(brass,.113*s,.301,.222,.033,.032,.017)
    }
  } else {
    b.form(c.bib,[[.282,.08,.036,0,.159],[.404,.123,.049,0,.138],[.485,.153,.042,0,.108]])
    for(const s of SIDES) {
      b.dot(c.trim,.112*s,.394,.138,.069,.128,.049,-s*.62)
      if(theo) {
        b.dot(0x1a7b7b,.149*s,.214,.171,.09,.079,.034,0,0,.41*s)
        b.dot(c.trim,.149*s,.251,.18,.097,.033,.038,0,0,.41*s)
      }
    }
    if(jun) {
      b.form(c.trousers,[[-.218,.007],[-.206,.324,.264],[-.174,.332,.269],[.072,.256,.196]])
      b.ring(c.trim,.012,.33,.265,-.163)
      b.form(c.coat,[[-.094,.292,.248],[-.069,.311,.257],[.109,.273,.224]])
      flower(b,.172,.241,.173,.063,0xffc9ae,brass,-.2,.59)
    } else {
      b.ring(c.trim,.027,theo ? .283 :.258,.21,.03)
      if(c.style){
        if(/chef$|cook$|baker$/.test(kind)){
          b.dot(c.trim,0,.16,.2,.217,.218,.053)
          b.thread(c.trim,.025,[[-.13,.25,.226],[0,.455,.157],[.13,.25,.226]])
          b.dot(milk,.05,.11,.253,.088,.06,.015)
        }else if(/keeper$|vendor$|seller$/.test(kind)){
          b.dot(milk,.143,.27,.179,.083,.047,.018)
          b.dot(c.coat,.143,.27,.203,.06,.009,.014)
        }else if(c.style==='beret'||c.style==='ranger'){
          b.thread(ink,.019,[[-.174,.436,.114],[0,.197,.282],[.174,.436,.114]])
          b.dot(ink,0,.194,.252,.159,.101,.069)
          b.dot(0x6eb4bf,0,.195,.318,.066,.066,.023)
        }
      }else if(!theo){
        b.thread(0x543239,.02,[[-.194,.465,.08],[-.047,.311,.209],[.115,.146,.222],[.226,.054,.148]])
        b.dot(0xcc4439,.239,.058,.107,.107,.101,.126,0,0,.42)
        b.dot(0xff6446,.244,.084,.117,.116,.073,.127,0,0,.42)
        b.dot(brass,.271,.058,.229,.022)
      }
    }
    for(let i=0;i<3;i++) b.dot(jun?milk:brass,0,.262-i*.084,.207+i*.012,.019,.021,.013)
  }
  b.finish()
}

function limb(parent,kind,s,arm) {
  const c=palette[kind],theo=kind==='theo', p=kind==='player'
  const node=arm?joint(parent,(theo ? .293 :.264*(c.width||1))*s,.384,0):joint(parent,.132*s,0,0)
  const b=assembly(node)
  if (arm) {
    const len=p||theo ? .215 :.306
    b.dot(c.sleeve??c.coat,0,-len*.345,0,.112,len*.78,.116)
    b.dot(c.trim,0,-len*.79,0,.115,.063,.116)
    b.dot(c.skin,0,-.26,.014,.088,.136,.085,-.02,.1)
    b.dot(c.skin,0,-.365,.037,.098,.115,.094,0,.1)
    b.dot(c.skin,-.044*s,-.34,.101,.052,.063,.051)
    if(!p) b.ring(theo?0x412d21:c.trim,.014,.086,.085,-.302,0,.021)
  } else {
    b.dot(c.trousers,0,-.147,0,.125,.227,.136)
    b.form(c.shoes,[[-.426,.128,.149],[-.359,.134,.142],[-.274,.125,.136],[-.234,.135,.146],[-.206,.108,.123]],14)
    b.ring(p?0xb96633:c.trim,.019,.12,.131,-.248)
    b.dot(c.shoes,0,-.385,.062,.136,.115,.193,0,0,0,14)
    b.form(kind==='mina'?milk:0x40272a,[[-.498,.01],[-.496,.117,.17,0,.053],[-.473,.146,.204,0,.053],
      [-.432,.145,.2,0,.053],[-.417,.122,.166,0,.053]],16)
    for(let i=0;i<2;++i) b.dot(p?brass:milk,0,-.301-.044*i,.183+.043*i,.061,.013,.019)
  }
  b.finish()
  return node
}

// The can hangs by its handle, so it can tip while the hand stays anchored.
function tools(arm,root) {
  const can=joint(arm,0,-.37,.058), trowel=joint(arm,0,-.371,.046)
  const b=assembly(can), blue=0x1586a3, mint=0x7ee3d9
  b.form(blue,[[-.346,.114,.138,0,.029],[-.332,.163,.179,0,.029],[-.13,.159,.176,0,.029],
    [-.114,.147,.164,0,.029],[-.11,.001,.001,0,.029]])
  b.ring(mint,.014,.157,.176,-.317,0,.029)
  b.ring(mint,.012,.155,.172,-.129,0,.029)
  b.dot(0x154859,0,-.109,.029,.128,.01,.143)
  b.thread(mint,.026,[[0,-.143,-.112],[0,0,-.077],[0,.015,.018],[0,.001,.124],[0,-.146,.185]])
  b.thread(blue,.036,[[0,-.28,.148],[0,-.218,.257],[0,-.112,.381]])
  b.dot(brass,0,-.119,.383,.075,.076,.042,0,-.68)
  b.dot(milk,0,-.094,.421,.07,.062,.015,0,-.68)
  flower(b,.167,-.212,.028,.065,milk,brass,0,PI/2)
  b.finish()
  const shovel=assembly(trowel)
  shovel.dot(0xc98542,0,0,0,.036,.163,.036)
  shovel.dot(0xa3cbd1,0,-.197,0,.094,.144,.034)
  shovel.dot(milk,0,-.16,.029,.021,.107,.011)
  shovel.finish()

  const drops=joint(root)
  const droplet=new T.SphereGeometry(.023,7,5)
  const water=new T.MeshBasicMaterial({color:0x90ebff})
  const spray=new T.InstancedMesh(droplet,water,17)
  spray.frustumCulled=false
  drops.add(spray)
  const tip=new T.Vector3(), m=new T.Matrix4()
  return function(time,action,p,reach) {
    can.visible=action==='water' && reach>.02
    trowel.visible=action==='dig' && reach>.02
    trowel.rotation.x=-.49
    if(trowel.visible) trowel.scale.setScalar(ease(reach*2))
    drops.visible=can.visible && p>.16 && p<.91
    if(!can.visible) return
    can.scale.setScalar(ease(2.6*reach))
    can.rotation.x=-arm.rotation.x+reach*(1.05+.05*sin(p*31))
    if (!drops.visible) return
    // Transform the actual spout into actor coordinates without touching the
    // externally controlled root or updating the rest of the scene graph.
    tip.set(0,-.094,.43)
    for (let n=can;n!==root;n=n.parent) {
      n.updateMatrix()
      tip.applyMatrix4(n.matrix)
    }
    for(let i=0;i<spray.count;i++){
      const f=(time*2.93+i*.618)%1
      const scale=ease((p-.16)*8)*ease((.91-p)*7)
      m.makeScale(scale,1.62*scale,scale)
      m.setPosition(tip.x+f*(sin(i*2.4)*.157-.05),Math.max(.016,tip.y*(1-f*f)),
        tip.z+f*(.343+.107*cos(2.64*i)))
      spray.setMatrixAt(i,m)
    }
    spray.instanceMatrix.needsUpdate=true
  }
}

function blink(t) {
  const clock=(t%4.43+4.43)%4.43
  const distance=Math.min(Math.abs(clock-1.74),Math.abs(clock-4.1))
  return .086+.914*ease(distance*9)
}

function resident(kind,mood,portrait) {
  const root=new T.Group(), hip=joint(root,0,.5), torso=joint(hip)
  const head=joint(torso,0,.845,.018)
  body(torso,kind)
  const eyes=buildHead(head,kind,mood,portrait)
  const legs=SIDES.map(s=>limb(hip,kind,s,false))
  const arms=SIDES.map(s=>limb(torso,kind,s,true))
  const animateTool=kind==='player'?tools(arms[1],root):null
  const guest=visitorModels[kind]
  const phase=guest?.phase??{player:0,mina:.8,theo:1.73,jun:3.1}[kind]??palette[kind].i*.47
  if(guest)root.scale.setScalar(guest.height)
  if(palette[kind].style)root.scale.setScalar(.93+.033*(palette[kind].i%5))
  if(kind==='jun') hip.scale.setScalar(.94)
  if(kind==='theo') hip.scale.setScalar(1.05)
  let stride=0,last=0
  function update(time=0,speed=0,action=null,progress=0) {
    const dt=Math.max(0,Math.min(.1,time-last))
    last=time
    const walk=clamp(speed), p=clamp(progress), reach=envelope(p)
    const play=action==='dance'?reach:0
    const wave=action==='wave'?reach:0
    const water=action==='water'?reach:0
    const dig=action==='dig'?reach:0
    const pet=action==='pet'?reach:0
    const pick=action==='pick'?reach:0
    const lean=dig+pet+pick, beat=sin(TAU*p*2), sway=sin(TAU*p)
    // Native clips sample one complete walk, including the closing pose.
    // The same cadence drives live stride and counter-swing in the browser.
    const t=time+phase, idle=guest?sin(TAU*t/3):sin(2.36*t)
    if(guest)stride=action==='walk'?TAU*p:stride+dt*walk*TAU/.704
    else stride+=dt*(7+8.6*walk)
    const step=walk*sin(stride)*(guest?.gait??1)
    hip.position.y=hip.scale.y*(.5+Math.abs(step)*.058-lean*.112+(1-cos(p*TAU*3))*.05*play)
    torso.position.y=idle*.008
    torso.rotation.set(.11*walk+.63*lean+.086*water+.09*beat*dig,
      -.114*step-.19*water-.19*lean+sway*.66*play,
      -.041*step+.071*wave+.16*beat*play)
    head.rotation.set(-.197+.026*idle-.06*walk+.136*lean+.184*water+.042*beat*play,
      .139*sin(1.62*t)*cos(.9*t)*(1-walk)+.16*step+.09*wave,
      .041*sin(1.76*t)-.055*step+.099*wave+.123*beat*play)
    eyes.scale.y=blink(t)
    if(guest){
      const breathe=sin(TAU*t/3),tilt=cos(TAU*t/3)
      torso.position.y=.008*breathe*(1-walk)
      head.rotation.y=.134*breathe*(1-walk)+.16*step+.09*wave
      head.rotation.z=.041*tilt*(1-walk)-.055*step+.099*wave+.123*beat*play
      head.rotation.x-=.026*breathe*walk
      eyes.scale.y=blink((t%3)*4.43/3)*(1-walk)+walk
      hip.position.y-=.058*Math.abs(step)
    }
    if(action==='row'){
      hip.position.y=.30
      torso.rotation.x=.09+.15*sin(time*4.7)
      head.rotation.y=-.23
    }
    for(let i=0;i<2;i++) {
      const s=SIDES[i], arm=arms[i], leg=legs[i]
      const forward=s*step
      leg.rotation.set(-.645*forward-.13*lean+.19*beat*s*play,.075*s,.035*s)
      leg.position.y=.046*Math.max(0,-s*cos(stride))*walk+.119*lean+.026*Math.abs(beat)*play
      arm.rotation.set(.56*forward-.096-.033*idle,s*.065,s*(.177+.028*idle+.07*walk))
      if(guest){
        // The support foot rolls from heel to toe. Only the advancing
        // foot lifts, including the shorter steps of older visitors.
        const angle=-.58*forward, swing=sin(angle)
        const sole=.496*cos(angle)+.053*swing+.17*Math.abs(swing)
        leg.rotation.x+=.065*forward
        leg.position.y=(sole-.496)*walk+(guest.lift??.082)*Math.max(0,s*cos(stride))*walk+.119*lean+.026*Math.abs(beat)*play
        arm.rotation.x+=.033*idle*walk
        arm.rotation.z-=s*.028*idle*walk
      }
      if(s===1) {
        arm.rotation.x-=1.3*water+1.06*lean+.36*dig*beat+.16*pet*sin(p*TAU*3)+.56*wave
        arm.rotation.z+=wave*(1.72+.369*sin(6*PI*p))-.16*water-.21*lean
      } else {
        arm.rotation.x-=.39*water+.97*pick
        arm.rotation.z-=.29*lean
      }
      arm.rotation.z+=s*play*(1.3+s*beat*.72)
      if(action==='row'){
        leg.rotation.x=-1.32
        arm.rotation.set(-1.1-.39*sin(time*4.7),0,.38*s)
      }
    }
    if(animateTool) animateTool(time,action,p,reach)
  }
  update()
  function poseForPortrait(){
    const happy=mood==='happy'
    update(.22,0,happy?'wave':null,.5)
    root.scale.setScalar(1)
    hip.scale.setScalar(1);hip.position.y=.5
    eyes.scale.y=1
    torso.rotation.set(0,.08,0)
    head.rotation.set(-.075,.09,happy?-.107:.027)
    if(mood==='shy')head.rotation.set(.035,-.28,.13)
    if(mood==='sad')head.rotation.set(.09,.06,.045)
    if(mood==='worried')head.rotation.z=-.12
    if(mood==='surprised')head.rotation.x=-.15
  }
  return {root,update,poseForPortrait}
}

function tabby(companion=false) {
  const root=new T.Group(), body=joint(root,0,.328), head=joint(body,0,.207,.239)
  const ginger=companion?0x929caf:0xf88225, stripe=companion?0x56657c:0xb74313,
   peach=companion?0xdfa8aa:0xff997c, cheek=companion?0xfff2e6:0xfff1cd
  const torso=assembly(body)
  torso.dot(ginger,0,.01,-.031,.227,.214,.361,0,0,0,18)
  torso.dot(cheek,0,-.037,.132,.205,.209,.197,0,0,0,16)
  for(let i=0;i<3;i++){
    const z=-.211+.107*i
    const r=Math.sqrt(1-((z+.031)/.361)**2)
    const arch=Array.from({length:11},(_,j)=>{
      const a=(j-5)*.253
      return [.223*r*sin(a),.01+.209*r*cos(a),z]
    })
    torso.thread(stripe,.026,arch,false,15)
  }
  torso.ring(0x159897,.026,.209,.169,.071,0,.162)
  torso.dot(brass,0,.004,.34,.056)
  torso.dot(0x86532d,0,-.012,.392,.012)
  torso.finish()

  const b=assembly(head), eyeNode=joint(head,0,-.018), eyes=assembly(eyeNode)
  b.dot(ginger,0,0,0,.305,.261,.264,0,0,0,22)
  b.dot(cheek,0,-.108,.104,.269,.155,.171,0,0,0,18)
  for(const s of SIDES) {
    b.place(.18*s,.106,.004,.054,.22*s,-.32*s)
    b.form(ginger,[[.016,.114,.114],[.059,.124,.102],[.207,.053,.044],[.244,.021,.014],[.251,0]],14)
    b.form(peach,[[.035,.057,.024,0,.087],[.059,.083,.026,0,.084],[.183,.021,.014,0,.054],[.195,0,0,0,.05]],12)
    b.place()
    b.dot(stripe,.098*s,.183,.161,.031,.098,.021,.35*s,-.82,.25*s)
    b.dot(stripe,.248*s,.031,.148,.046,.022,.012,.14*s,.04,.97*s)
    b.dot(stripe,.25*s,-.015,.144,.037,.016,.012,.29*s,0,.97*s)
    b.dot(cheek,.071*s,-.104,.241,.091,.061,.046)
    b.dot(peach,.193*s,-.082,.205,.034,.021,.011,0,0,.53*s)
    eyes.dot(ink,.128*s,0,.239,.041,.055,.024,0,0,.427*s,12)
    eyes.dot(glint,.128*s-.007,.019,.259,.013)
    b.thread(0x7a3d27,.007,[[0,-.111,.287],[s*.033,-.137,.286],[s*.059,-.122,.285]])
    for(let i=0;i<2;i++){
      b.thread(0x96532c,.004,[[s*.157,-.1-i*.027,.241],[s*.236,-.097-i*.041,.247],[s*.319,-.079-i*.074,.213]])
    }
  }
  b.dot(stripe,0,.166,.195,.031,.105,.018,0,-.663)
  b.dot(cheek,0,-.054,.251,.065,.071,.023)
  b.dot(0x943a34,0,-.089,.284,.036,.023,.017)
  b.finish()
  eyes.finish()
  const legs=[],tail=[]
  for(const z of SIDES) for(const x of SIDES){
    const leg=joint(body,.126*x,-.075,.196*z-.029)
    const l=assembly(leg)
    l.dot(ginger,0,-.034,0,.079,.143,.091)
    l.dot(cheek,0,-.168,.013,.074,.088,.079)
    l.dot(cheek,0,-.205,.043,.077,.053,.094)
    l.finish()
    legs.push(leg)
  }
  for(let i=0;i<6;++i) {
    const seg=i===0?joint(body,0,.009,-.297):joint(tail[i-1],0,.102,0)
    const t=assembly(seg)
    t.dot(i===5?cheek:i%2?stripe:ginger,0,.064,0,.068,.103,.068)
    t.finish()
    tail.push(seg)
  }
  function update(time=0,speed=0,action=null,progress=0) {
    const t=time, walk=clamp(speed), p=clamp(progress)
    const rub=action==='pet'?envelope(p):0, happy=action==='dance'||action==='wave'?envelope(p):0
    const beat=sin(3*TAU*p), step=sin(15*time)*walk
    body.position.y=.328+.024*Math.abs(step)+.004*sin(t*3.2)+.115*happy*(1+beat)
    body.rotation.z=.048*step+.093*rub*beat+.19*happy*beat
    head.rotation.set(-.207+.047*cos(2.9*t)-rub*.324,-.25*sin(1.73*t)*cos(.61*t)+.24*rub*beat,
      .074*cos(2*t)+.158*rub)
    eyeNode.scale.y=blink(t+.62)*(1-.9*rub)
    legs.forEach((leg,i)=>{
      leg.rotation.x=(i===1||i===2?-1:1)*step*.73
    })
    tail.forEach((seg,i)=>{
      seg.rotation.set(i===0?-1.13:.302+.053*sin(4*t-.68*i),
        0,i===0 ? .32 *sin(3*t):.12*sin(3*t-.59*i)+.037*rub)
    })
  }
  update()
  return {root,update}
}

function dog(){
 const root=new T.Group(),body=joint(root,0,.39),head=joint(body,0,.225,.275)
 const tan=0xc9976a,cream=0xffead0,brown=0x6c4a3d,ear=0x885a49,collar=0x427f81
 const torso=assembly(body)
 torso.dot(tan,0,0,-.04,.248,.254,.405,0,0,0,18)
 torso.dot(cream,0,-.065,.217,.17,.18,.2,0,0,0,14)
 torso.ring(collar,.022,.205,.19,.11,0,.22)
 torso.dot(brass,0,-.015,.415,.048)
 torso.finish()
 const face=assembly(head),eyes=joint(head,0,.025,.022),eye=assembly(eyes)
 face.dot(tan,0,0,0,.294,.273,.285,0,0,0,18)
 face.dot(cream,0,-.117,.198,.234,.15,.19,0,0,0,16)
 face.dot(brown,0,-.081,.365,.073,.052,.056,0,0,0,12)
 face.dot(0xb16f6d,0,-.138,.391,.038,.026,.018,0,0,0,10)
 for(const side of SIDES){
  face.dot(ear,.27*side,.04,-.035,.106,.205,.102,.22*side,0,0,14)
  face.dot(cream,.115*side,-.132,.264,.074,.076,.06,0,0,0,10)
  eye.dot(ink,.123*side,.039,.255,.036,.045,.019,0,0,0,12)
  eye.dot(glint,.119*side,.053,.276,.011)
 }
 face.finish();eye.finish()
 const legs=[]
 for(const z of SIDES)for(const x of SIDES){
  const leg=joint(body,.17*x,-.105,.25*z-.06),part=assembly(leg)
  part.dot(z>0?cream:tan,0,-.112,0,.087,.188,.1,0,0,0,12)
  part.dot(cream,0,-.247,.042,.094,.065,.134,0,0,0,12)
  part.finish();legs.push(leg)
 }
 const tail=joint(body,0,.087,-.418),brush=assembly(tail)
 brush.dot(tan,0,.142,-.046,.083,.22,.095,-.24,0,0,12)
 brush.dot(cream,0,.315,-.083,.068,.078,.07,0,0,0,10)
 brush.finish()
 function update(time=0,speed=0,action=null,progress=0){
  const step=sin(14*time)*clamp(speed),joy=action==='dance'||action==='pet'?envelope(clamp(progress)):0
  body.position.y=.39+.024*Math.abs(step)+.006*sin(2.7*time)+joy*.06
  body.rotation.z=step*.035+joy*.08
  head.rotation.x=-.11+.045*cos(time*2.2)-joy*.12
  eyes.scale.y=blink(time+.4)
  legs.forEach((leg,i)=>{leg.rotation.x=(i===1||i===2?-1:1)*step*.67})
  tail.rotation.x=-.33+joy*.25
  tail.rotation.z=.24*sin(time*5)*(joy > 0 ? .7 : .25)
 }
 update()
 return {root,update}
}

export function makeActor(kind='player',{mood='calm',portrait=false}={}) {
  if(/^player\d\d$/.test(kind)&&Number(kind.slice(-2))<27){
    const previous=palette.player,index=Number(kind.slice(-2))
    palette.player=playerPalette({skin:Math.floor(index/9),hair:Math.floor(index/3)%3,coat:index%3})
    try{const actor=resident('player',mood,portrait);actor.root.name=kind;return actor}
    finally{palette.player=previous}
  }
  if(/^player[012]$/.test(kind)){
    const previous=palette.player
    palette.player=playerLooks[Number(kind.at(-1))]
    try{const actor=resident('player',mood,portrait);actor.root.name=kind;return actor}
    finally{palette.player=previous}
  }
  const actor=kind==='dog'?dog():kind==='cat'||kind==='companioncat'?tabby(kind==='companioncat'):resident(kind,mood,portrait)
  actor.root.name=kind
  return actor
}

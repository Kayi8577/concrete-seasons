import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Local +Z is the street side. Each batch is a single draw, even the brick courses.
export function makeStudio() {
  const root = new T.Group();
  root.name = 'Harbor Point · rooftop radio';
  const ink = 0x233d43, iron = 0x365359, teal = 0x127775, deep = 0x14545a;
  const ivory = 0xffefbc, honey = 0xf5ad3a, red = 0xd64936, terra = 0xb35033;
  const plum = 0x643b3b, pine = 0x2d6842;
  const makeBatch = (name, castShadow = true) => ({
    name, castShadow, pieces: [], material: new T.MeshLambertMaterial({ vertexColors: true })
  });
  const main = makeBatch('Masonry, tin roof and studio furniture');
  const glass = makeBatch('Warm windows', false);
  const letters = makeBatch('Porcelain lettering');
  const enamel = makeBatch('Vermilion enamel');
  const beacon = makeBatch('Tower beacon', false);
  const signals = [makeBatch('Wave 1', false), makeBatch('Wave 2', false), makeBatch('Wave 3', false)];
  const mixer = makeBatch('Level meters', false);
  const color = new T.Color();
  const line = new T.Vector3(), up = new T.Vector3(0, 1, 0);
  let seed = 9714;
  function rand() {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  }

  // Build in sub-assemblies so the entire marquee can lean back towards the camera.
  let frame = null;
  function put(g, c, x, y, z, batch = main, rotation) {
    if (g.index) g = g.toNonIndexed();
    g.deleteAttribute('uv');
    if (rotation) {
      if (rotation.isQuaternion) g.applyQuaternion(rotation);
      else g.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(...rotation)));
    }
    g.translate(x, y, z);
    if (frame) g.applyMatrix4(frame);
    const rgb = new Float32Array(3 * g.attributes.position.count);
    color.set(c);
    for (let i = 0; i < rgb.length; i += 3) color.toArray(rgb, i);
    g.setAttribute('color', new T.BufferAttribute(rgb, 3));
    batch.pieces.push(g);
  }
  function box(c, x, y, z, w, h, d, batch, rotation) {
    put(new T.BoxGeometry(w, h, d), c, x, y, z, batch, rotation);
  }
  function oval(c, x, y, z, rx, ry = rx, rz = rx, batch, rotation) {
    put(new T.SphereGeometry(1, 8, 5).scale(rx, ry, rz), c, x, y, z, batch, rotation);
  }
  function drum(c, x, y, z, top, base, h, batch, rotation, n = 12) {
    put(new T.CylinderGeometry(top, base, h, n), c, x, y, z, batch, rotation);
  }
  function rod(c, r, a, b, batch) {
    line.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const len = line.length();
    const q = new T.Quaternion().setFromUnitVectors(up, line.normalize());
    drum(c, (a[0]+b[0])/2, (a[1]+b[1])/2, (a[2]+b[2])/2, r, r, len, batch, q, 7);
  }
  function route(c, r, points, batch) {
    for (let i = 1; i < points.length; i++) rod(c, r, points[i-1], points[i], batch);
  }
  function extrude(shape, depth, bevel = 0) {
    return new T.ExtrudeGeometry(shape, {
      depth, steps: 1, curveSegments: 4, bevelEnabled: bevel > 0,
      bevelThickness: bevel, bevelSize: bevel, bevelSegments: 1
    });
  }
  function roundedPath(p, x, y, w, h, r) {
    return p.moveTo(x+r, y).lineTo(x+w-r, y).quadraticCurveTo(x+w, y, x+w, y+r)
      .lineTo(x+w, y+h-r).quadraticCurveTo(x+w, y+h, x+w-r, y+h)
      .lineTo(x+r, y+h).quadraticCurveTo(x, y+h, x, y+h-r)
      .lineTo(x, y+r).quadraticCurveTo(x, y, x+r, y);
  }
  function plate(c, x, y, z, w, h, d, r, batch) {
    const shape = roundedPath(new T.Shape(), -w/2, -h/2, w, h, r);
    put(extrude(shape, d, .009), c, x, y, z-d/2, batch);
  }
  const faceZ = [Math.PI/2, 0, 0];
  function disk(c, x, y, z, r, d = .025, batch) {
    drum(c, x, y, z, r, r, d, batch, faceZ, 24);
  }

  // Sandstone plinth, warm mortar and running bond. A real recess behind the glazing
  // gives the mixing desk parallax when the camera moves.
  box(plum, 0, .135, 0, 5.20, .27, 3.39);
  box(0xe4b885, 0, .24, 0, 5.23, .11, 3.42);
  box(0xc27955, 0, 1.45, -.36, 5.12, 2.35, 2.54);
  const gaps = [[-2.56, -2.21], [.03, .665], [1.835, 2.56]];
  for (const [a, b] of gaps) box(0xd5916e, (a+b)/2, 1.45, 1.26, b-a, 2.35, .74);
  box(terra, -1.09, .49, 1.26, 2.25, .43, .74);
  box(terra, 0, 2.395, 1.27, 5.12, .45, .72);
  const bricks = [0xca6041,0xd47651,0xe08559,0xd16b4d,0xc4583d,0xe38059,0xd06447];
  function course(a, b, i, side) {
    for (let x = -2.56 - (i%2)*.231; x < b; x += .465) {
      const l = Math.max(a, x), r = Math.min(b, x+.451);
      if (r-l < .04) continue;
      const c = bricks[Math.floor(rand() * bricks.length)];
      const center = (l+r)/2, y = .392+i*.205, bump = rand()*.009;
      if (side) box(c, side*(2.559+bump), y, center, .052, .19, r-l);
      else box(c, center, y, 1.635+bump, r-l, .19, .065);
    }
  }
  for (let i = 0; i < 11; i++) {
    for (const side of [-1,1]) course(-1.63, 1.63, i, side);
    if (i < 2) course(-2.56, .665, i);
    else if (i < 9) {
      course(-2.56, -2.21, i);
      course(.03, .665, i);
    } else course(-2.56, .665, i);
    course(1.835, 2.56, i);
  }
  box(0xf5c480, 0, 2.574, 0, 5.24, .101, 3.39);
  box(iron, 0, 2.669, 0, 5.146, .317, 3.25, main, [.081,0,0]);
  for (const x of [-2.52, 2.52]) {
    box(0xe88c5e, x, 1.42, 1.637, .125, 2.26, .10);
    box(0x9f422f, x, 1.42, -1.615, .125, 2.26, .10);
  }

  // Through the studio window: suspended microphone, desk, VU meters, monitor
  // speakers and an LP collection lit by a pendant.
  box(0xffac39, -1.09, 1.44, .95, 2.26, 1.47, .04, glass);
  box(0x974a33, -1.09, .899, 1.243, 2.26, .38, .58);
  box(honey, -1.09, 1.093, 1.234, 2.26, .066, .61);
  box(0xac5e36, -1.89, 1.7, 1.065, .62, .052, .20);
  for (let i = 0; i < 7; i++) {
    const h = .22 + rand()*.12;
    box([red, teal, ivory, plum][i%4], -2.14+i*.071, 1.73+h/2, 1.065, .06, h, .154);
  }
  rod(plum, .015, [-.54,2.20,1.18],[-.54,1.92,1.18]);
  oval(0xfff0ba, -.54, 1.765, 1.18, .077, .09, .077, glass);
  drum(red, -.54, 1.856, 1.18, .062, .172, .129);
  box(ink, -1.93, 1.341, 1.248, .344, .433, .32);
  disk(0xaa7450, -1.93, 1.30, 1.419, .122);
  disk(ink, -1.93, 1.30, 1.44, .081);
  disk(honey, -1.93, 1.485, 1.415, .032);
  box(ink, -.42, 1.245, 1.235, .648, .265, .316);
  for (let i = 0; i < 8; i++) {
    const h = .055 + .1*rand();
    box(i%4 === 1 ? 0xff8762 : 0xfcde73, -.66+i*.069, 1.18+h/2, 1.405, .042, h, .016, mixer);
  }
  route(ink,.025,[[-1.61,1.12,1.37],[-1.61,1.63,1.37],[-1.11,1.57,1.37],[-1.11,1.44,1.37]]);
  plate(ivory, -1.11, 1.362, 1.401, .179, .255, .096, .078);
  for (let i = 0; i < 4; i++) box(ink, -1.11, 1.296+i*.045, 1.462, .124,.021,.015);
  box(teal, -1.12, 1.14, 1.286, .46, .038, .31);
  for (const x of [-2.238,.058]) box(ivory, x, 1.438, 1.64, .11, 1.54, .19);
  for (const x of [-2.155,-1.53,-.804,-.026]) box(deep, x, 1.445, 1.57, .052, 1.435, .078);
  for (const y of [.751,1.795,2.153]) box(deep, -1.09, y, 1.57, 2.22, .058, .084);
  box(plum, -1.09, .61, 1.686, 2.40, .11, .22);
  box(ivory, -1.09, .7, 1.695, 2.51, .113, .336);

  // A striped canvas awning, with each scallop a continuation of its stripe.
  for (let i = 0; i < 9; i++) {
    const c = i % 2 ? ivory : 0xf35836, w = .293, x = -1.09 + (i-4)*w;
    box(c, x, 2.356, 1.898, w+.002, .04, .579, main, [.394,0,0]);
    const scallop = new T.Shape();
    scallop.moveTo(-w/2,0).lineTo(w/2,0).lineTo(w/2,-.064)
      .quadraticCurveTo(w*.39,-.159,0,-.159)
      .quadraticCurveTo(-w*.39,-.159,-w/2,-.064).closePath();
    put(extrude(scallop,.033), c, x, 2.262, 2.137);
  }
  for (const x of [-2.32,.14]) rod(plum,.018,[x,1.934,1.715],[x,2.214,2.12]);

  // The stoop and paneled door, centered on the interaction point.
  box(0x8c5749, 1.25, .048, 1.882, 1.62, .096, .53);
  box(0xe0ac7b, 1.25, .076, 1.90, 1.62, .084, .51);
  box(0xbe835c, 1.25, .157, 1.785, 1.43, .085, .391);
  box(ivory, 1.25, .202, 1.805, 1.47, .063, .409);
  box(ink, 1.25, 1.195, 1.531, 1.19, 1.932, .18);
  box(teal, 1.25, 1.192, 1.609, 1.024, 1.904, .10);
  for (const x of [.671,1.829]) box(ivory, x, 1.216, 1.658, .13, 1.99, .192);
  box(0xedb881, 1.25, 2.208, 1.676, 1.39, .132, .205);
  box(ivory, 1.25, 2.286, 1.705, 1.52, .093, .288);
  box(deep,1.25,1.565,1.665,.86,.946,.042);
  box(0xffbc54,1.25,1.565,1.69,.751,.826,.02,glass);
  for (const x of [1.13,1.37]) box(teal,x,1.565,1.708,.038,.846,.041);
  box(teal,1.25,1.55,1.709,.799,.042,.042);
  for (const x of [1.041,1.459]) {
    box(deep,x,.601,1.666,.368,.534,.03);
    box(0x208881,x,.589,1.686,.297,.455,.028);
  }
  plate(honey, 1.25, .977, 1.686, .413, .087, .02, .029);
  box(plum,1.25,.971,1.701,.33,.029,.018);
  oval(honey, 1.665, 1.037, 1.743, .062);
  // Hooded lamp and a letterbox on the right pier.
  rod(ink,.031,[2.18,1.99,1.662],[2.18,1.99,1.869]);
  drum(ink,2.18,1.926,1.869,.068,.186,.136);
  oval(0xffe28a,2.18,1.822,1.869,.106,.148,.106,glass);
  drum(honey,2.18,1.686,1.869,.068,.046,.066);
  plate(0xa83327, 2.195, 1.099, 1.73, .434, .38, .167, .038);
  box(0xf36846,2.195,1.27,1.794,.482,.076,.184,main,[.20,0,0]);
  box(ivory,2.195,1.073,1.824,.242,.089,.012);

  // Enamel record-store plaque and bunting on the exposed end wall.
  frame = new T.Matrix4().makeRotationY(Math.PI/2).setPosition(2.602,1.365,0);
  plate(0xffcf7b,0,0,0,1.52,1.53,.052,.086);
  plate(ivory,0,0,.046,1.403,1.413,.028,.062);
  disk(ink,0,0,.092,.59,.068);
  for (const r of [.335,.443,.525]) {
    put(new T.TorusGeometry(r, .009, 4, 28), 0x677e7b, 0,0,.129);
  }
  disk(red,0,0,.137,.247,.023);
  disk(honey,0,0,.158,.121,.020);
  disk(ink,0,0,.18,.041,.013);
  function sag(x){return .904+.125*x*x;}
  const pennantLine = [];
  for(let i=0; i<=10; i++) {
    const x = (i-5)*.28;
    pennantLine.push([x,sag(x),.16]);
    if (i === 10) continue;
    const flag = new T.Shape();
    flag.moveTo(x+.025,sag(x)).lineTo(x+.262,sag(x+.28))
      .lineTo(x+.14,sag(x+.14)-.29).closePath();
    put(extrude(flag,.021),[teal,honey,ivory,red][i%4],0,0,.16);
  }
  route(ink,.016,pennantLine);
  frame = null;
  // Rainwater pipe, brackets and drain shoe.
  route(deep, .072, [[2.655,2.67,-1.35],[2.655,.31,-1.35],[2.718,.172,-1.35]]);
  for (const y of [.56,2.28]) drum(honey,2.656,y,-1.35,.085,.085,.059);

  // Folded metal and dark drip edge.
  const pitch = .081, slope = [pitch,0,0];
  const roofAt = z => 2.90 - Math.tan(pitch)*z;
  box(ink,0,2.835,0,5.526,.173,3.681,main,slope);
  box(deep,0,2.943,0,5.52,.09,3.684,main,slope);
  for (let i=0; i<12; i++) {
    const x = (i-5.5)*.453;
    box([0x167272,0x156c6e,0x187573,0x196e6f][i%4], x, 2.986, 0, .451, .038, 3.617, main, slope);
    box(0x268682, x-.2265, 3.025, 0, .048, .077, 3.656, main, slope);
  }
  for (const side of [-1,1]) {
    box(0x17787a, side*2.733, 3.013, 0, .087, .126, 3.714, main, slope);
    box(0x237c78, 0, roofAt(side*1.831)+.061, side*1.831, 5.564, .138, .071);
  }
  rod(0x194851,.073,[-2.795,2.753,1.857],[2.795,2.753,1.857]);
  for (let i=0; i<6; i++) {
    const x = (i-2.5)*1.014;
    rod(0xd9995c,.083,[x-.03,2.753,1.857],[x+.03,2.753,1.857]);
  }
  // Mushroom vent on its flashing.
  box(iron,-2.016,3.098,-.867,.59,.081,.612,main,slope);
  drum(0x828f86,-2.016,3.327,-.867,.17,.196,.403);
  drum(ink,-2.016,3.562,-.867,.164,.164,.126);
  drum(0xb3b7a0,-2.016,3.678,-.867,.163,.29,.135);

  // Broadcast aerial and a red obstruction light.
  const ax = 1.77, az = -.684;
  box(ink,ax,3.09,az,.918,.09,.733,main,slope);
  for (const dx of [-.393,.393]) {
    rod(iron,.042,[ax+dx,3.135,az+.24],[ax,3.86,az]);
    rod(iron,.042,[ax+dx,3.153,az-.29],[ax,3.86,az]);
  }
  drum(ink,ax,4.022,az,.037,.079,1.942);
  for (let i=0; i<3; i++) {
    const span = .662-.136*i, y = 4.07+i*.339;
    rod(ink,.03,[ax-span,y,az+.23],[ax+span,y,az-.23]);
    drum(i%2 ? ivory : red,ax,y,az,.073,.073,.136);
    for(const side of [-1,1]) oval(ivory,ax+side*span,y,az-.23*side,.048);
  }
  drum(red,ax,4.969,az,.093,.07,.114);
  oval(0xff3b24,ax,5.092,az,.089,.128,.089,beacon);
  route(ink,.022,[[ax,4.07,az],[1.65,3.52,az],[1.38,3.25,-.58],[.81,3.08,-.38],[.41,3.34,.19]]);

  // The sign uses modeled glyphs, so no fonts or image downloads are needed.
  for (const x of [-1.556,.716]) {
    box(ink,x,3.238,.407,.089,.502,.091);
    rod(iron,.038,[x,3.052,-.071],[x,3.39,.33]);
  }
  frame = new T.Matrix4().makeRotationX(-.244).setPosition(-.42,3.65,.45);
  plate(0x822f25,0,0,-.011,3.44,1.068,.269,.188);
  plate(0xffbd52,0,0,.109,3.45,1.077,.068,.192);
  plate(0xf84a28,0,0,.162,3.35,.977,.069,.148,enamel);
  const glyphs = [];
  const o = roundedPath(new T.Shape(),0,0,.389,.558,.153);
  o.holes.push(roundedPath(new T.Path(),.113,.103,.163,.352,.067));
  glyphs.push([o,-1.094]);
  const n = new T.Shape();
  n.moveTo(0,0).lineTo(.105,0).lineTo(.105,.33).lineTo(.259,0)
    .lineTo(.381,0).lineTo(.381,.558).lineTo(.274,.558).lineTo(.274,.225)
    .lineTo(.121,.558).lineTo(0,.558).closePath();
  glyphs.push([n,-.634]);
  const a = new T.Shape();
  a.moveTo(0,0).lineTo(.116,0).lineTo(.147,.132).lineTo(.288,.132)
    .lineTo(.317,0).lineTo(.436,0).lineTo(.296,.558).lineTo(.14,.558).closePath();
  const counter = new T.Path();
  counter.moveTo(.16,.222).lineTo(.218,.457).lineTo(.275,.222).closePath();
  a.holes.push(counter);
  glyphs.push([a,-.033]);
  const iGlyph = new T.Shape();
  iGlyph.moveTo(0,0).lineTo(.254,0).lineTo(.254,.096).lineTo(.183,.096)
    .lineTo(.183,.462).lineTo(.254,.462).lineTo(.254,.558).lineTo(0,.558)
    .lineTo(0,.462).lineTo(.071,.462).lineTo(.071,.096).lineTo(0,.096).closePath();
  glyphs.push([iGlyph,.457]);
  const r = new T.Shape();
  r.moveTo(0,0).lineTo(.115,0).lineTo(.115,.192).lineTo(.186,.192).lineTo(.273,0)
    .lineTo(.408,0).lineTo(.296,.218).quadraticCurveTo(.383,.256,.383,.373)
    .quadraticCurveTo(.383,.558,.21,.558).lineTo(0,.558).closePath();
  r.holes.push(roundedPath(new T.Path(),.115,.292,.156,.161,.056));
  glyphs.push([r,.778]);
  for (const [shape, x] of glyphs) {
    put(extrude(shape,.038,.009), 0xab3129, x-.04,-.304,.201);
    put(extrude(shape,.063,.006), 0xfff5ce, x-.04,-.272,.242,letters);
  }
  for (let i=0; i<3; i++) {
    for (const side of [-1,1]) {
      const arc = [];
      for (let j=-3; j<=3; j++) {
        const angle = j*.247, radius = .142+i*.105;
        arc.push([side*(1.223+radius*Math.cos(angle)),radius*Math.sin(angle),.245]);
      }
      route(0xffcf4b,.026,arc,signals[i]);
    }
  }
  frame = null;

  // Flower pots and two trailing ivy sprays anchor the bright front.
  function pot(x,z,s,c,flower) {
    drum(c,x,.188*s,z,.216*s,.157*s,.375*s);
    drum(c,x,.376*s,z,.249*s,.244*s,.088*s);
    drum(0x693f31,x,.415*s,z,.215*s,.215*s,.028*s);
    for (let i=0; i<8; i++) {
      const theta = i*Math.PI/4;
      oval(i%3 ? 0x609644 : pine,x+Math.cos(theta)*s*.137,.535*s,z+Math.sin(theta)*s*.137,
        s*.084,s*.172,s*.073,main,[0,-theta,-.815,'YXZ']);
    }
    for (let i=0; i<4; i++) {
      const px = x+(i-1.5)*.112*s, py = s*(.698+rand()*.255), pz = z+Math.cos(i*2.67)*s*.091;
      rod(pine,.015*s,[x,.417*s,z],[px,py,pz]);
      for(let j=0;j<5;j++) {
        const angle = j*2*Math.PI/5;
        oval(flower,px+Math.cos(angle)*.054*s,py+Math.sin(angle)*.045*s,pz-Math.sin(angle)*.026*s,.048*s);
      }
      oval(0xffb632,px,py+.015*s,pz+.033*s,.041*s);
    }
  }
  pot(-2.308,1.936,1.017,0xc55d36,ivory);
  pot(-1.872,1.987,.686,0x389a8b,0xff8162);
  pot(.208,1.946,.941,terra,0xffb7a4);
  for (const side of [-1,1]) {
    const x = side*2.485;
    box(terra,x,2.992,1.508,.435,.239,.46);
    box(0xe98c57,x,3.107,1.508,.468,.078,.493);
    for (let i=0;i<3;i++) {
      const ix = x+(i-1)*.166;
      const iz = 1.929+.017*i;
      const pts = [[ix,3.143,1.511],[ix,3.15,1.747],[ix,3.067,1.927]];
      const count = (side === -1 ? [6,10,8] : [5,8,6])[i];
      for (let j=0; j<count; j++) {
        const yy = 2.974-j*.127;
        pts.push([ix+.049*Math.cos(1.365*j), yy, j<3?iz:iz-.085]);
      }
      route(pine,.014,pts);
      for (let j=0; j<pts.length; j++) {
        const [xx,yy,zz] = pts[j];
        const dir = j%2 ? -1 : 1;
        const size = j > pts.length-3 ? .073 : .107;
        oval([pine,0x589147,0x81a638,0x488344][Math.floor(rand()*4)],
          xx+dir*.046, yy, zz, size, size*1.27, size*.552, main, [-.567,.06,dir*.802]);
      }
    }
  }
  const batches = [main,glass,letters,enamel,beacon,...signals,mixer];
  for (const batch of batches) {
    const mesh = new T.Mesh(mergeGeometries(batch.pieces), batch.material);
    mesh.name = batch.name;
    mesh.castShadow = batch.castShadow;
    mesh.receiveShadow = batch === main;
    root.add(mesh);
    batch.pieces.length = 0;
  }
  function update(time, night, playing) {
    glass.material.emissive.setRGB(1,.395,.068).multiplyScalar(.29 + night*.795);
    letters.material.emissive.setRGB(1,.85,.55).multiplyScalar(.42 + night*.55 + (playing ? .19 : 0));
    enamel.material.emissive.setRGB(1,.053,.011).multiplyScalar(.208 + night*.425);
    beacon.material.emissive.setRGB(1,.09,.022).multiplyScalar(.12+1.4*Math.pow(Math.max(0,Math.cos(time*3.1)),6));
    mixer.material.emissive.setRGB(1,.61,.17).multiplyScalar(playing ? .58 + .42*Math.sin(time*12) : .08);
    for (let i=0; i<3; i++) {
      const amount = playing ? .56 + .52*Math.sin(time*6-i*1.48) : .13 + night*.21;
      signals[i].material.emissive.setRGB(1,.72,.22).multiplyScalar(amount);
    }
  }
  update(0,0,false);
  return {root, update};
}

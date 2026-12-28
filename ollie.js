// Ollie in 3D: his real body, his real screens, and a set of little rooms to photograph him in.
// One WebGL renderer draws every picture on the page, then copies it to that section's own canvas.
(() => {
const T = THREE, D = Math.PI / 180, phone = matchMedia('(pointer:coarse)').matches, still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, lin = c => new T.Color(c).convertSRGBToLinear();

const SKINS = {pebble: ['Pebble', '#cdcac6'], mist: ['Mist', '#9fd4d7'], lavender: ['Lavender', '#b3a5d6'], sage: ['Sage', '#a3b88f'], sand: ['Sand', '#d9c3a0'], terracotta: ['Terracotta', '#dd9a7c']};

// ---------- his face ----------
const SCREENS = ['alarm', 'calendar', 'clock', 'control', 'cook', 'far', 'guarding', 'home', 'job', 'lamp', 'list', 'music', 'pin', 'recipes', 'timer', 'weather'];
const FULL = [1, 0], MINI = [.4, -32], EYES = {control: [.66, 4], pin: [.66, -4], far: [.86, -15], guarding: FULL, home: FULL, job: [1, 3.5], blank: FULL, clock: [0, 0], ...Object.fromEntries(['calendar', 'lamp', 'list', 'music', 'recipes', 'weather'].map(k => [k, [.4, -25.5]]))};
const MOODS = {calm: {}, happy: {cheek: .36, w: 1.06}, listen: {w: 1.06, h: 1.08}, wonder: {w: .96, h: 1.14}, sleepy: {lid: .5}};
let atlas = null;
const eye = (x, cx, cy, w, h, col, m, bg) => {
  x.save(); x.translate(cx, cy); x.beginPath();
  for (let i = 0; i <= 60; i++) { const a = i / 60 * 2 * Math.PI, c = Math.cos(a), s = Math.sin(a), X = w / 2 * Math.sign(c) * Math.abs(c) ** (2 / 2.55), Y = h / 2 * Math.sign(s) * Math.abs(s) ** (2 / 2.55); i ? x.lineTo(X, Y) : x.moveTo(X, Y); }
  x.fillStyle = col; x.fill(); x.fillStyle = bg;
  if (m.cheek > .01) { const r = w * .9; x.beginPath(); x.ellipse(0, h / 2 - h * m.cheek + r * 1.05, r, r * 1.05, 0, 0, 7); x.fill(); }
  if (m.lid > .01) x.fillRect(-w, -h, w * 2, h / 2 + h * m.lid);
  x.restore(); };
class Face {
  constructor() { this.c = document.createElement('canvas'); this.c.width = this.c.height = 768; this.x = this.c.getContext('2d'); this.tex = new T.CanvasTexture(this.c); this.tex.encoding = T.sRGBEncoding; this.tex.anisotropy = 8; this.key = ''; }
  draw(s) { const x = this.x, k = 768 / 101.52, tor = s.torch;
    const key = [s.screen, s.prev, s.fade.toFixed(2), s.gx.toFixed(2), s.gy.toFixed(2), s.blink.toFixed(2), s.es.toFixed(3), s.el.toFixed(1), tor.toFixed(2), s.cheek.toFixed(2), s.lid.toFixed(2), s.ew.toFixed(2), s.eh.toFixed(2)].join(); if (key === this.key) return; this.key = key;
    const bg = `rgb(${[5, 8, 10].map((v, i) => Math.round(mix(v, [255, 241, 216][i], tor)))})`, ink = `rgb(${[232, 251, 255].map((v, i) => Math.round(mix(v, [20, 41, 42][i], tor)))})`;
    x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.fillStyle = bg; x.fillRect(0, 0, 768, 768);
    const put = (n, a) => { const i = SCREENS.indexOf(n); if (i < 0 || !atlas || a < .01) return; x.globalAlpha = a; x.drawImage(atlas, i % 4 * 640 + 2, (i >> 2) * 640 + 2, 636, 636, 0, 0, 768, 768); x.globalAlpha = 1; };
    if (s.fade < 1) put(s.prev, 1 - s.fade); put(s.screen, s.fade);
    x.setTransform(k, 0, 0, k, 384, 384);
    const es = s.es, cx = s.gx * 15 * (.45 + .55 * es), cy = s.gy * 17 * es * es;
    if (es > .02) for (const d of [-1, 1]) { const near = 1 - s.gx * d * .05; eye(x, cx + d * 16.5 * es * (1 - Math.abs(s.gx) * .06), s.el + cy, 18 * s.ew * near * es, Math.max(2.4, 25.5 * s.eh * near * s.blink) * es, ink, s, bg); }
    this.tex.needsUpdate = true; } }

// ---------- light on the table and round his base ----------
const RING = {off: 0, on: 1, turn: 2, timer: 3, breathe: 4};
const ringCode = `uniform vec3 col;uniform float mode,time,level;
float v(float a){a=fract(a/6.28318);if(mode<.5)return 0.;if(mode<1.5)return .85;if(mode<2.5){float d=fract(time*.6-a);return d<.1?.12+8.8*d:d<.55?1.-(d-.1)/.45*.88:.12;}if(mode<3.5)return mix(.07,.85,smoothstep(0.,.02,a)*(1.-smoothstep(.65,.68,a)));return .55+.3*sin(time*2.);}`;
const ringMat = () => new T.ShaderMaterial({transparent: true, depthWrite: false, uniforms: {col: {value: lin('#7fe3ff')}, mode: {value: 0}, time: {value: 0}, level: {value: 0}},
  vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `varying vec3 p;${ringCode}
void main(){float a=atan(p.x,-p.y);float h=smoothstep(0.,3.,p.z)*(1.-smoothstep(9.,19.,p.z));gl_FragColor=vec4(mix(col,vec3(1.),.25*v(a)),v(a)*h*level);
#include <encodings_fragment>
}`});
const glowMat = r => new T.ShaderMaterial({transparent: true, depthWrite: false, uniforms: r.uniforms, vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `varying vec3 p;${ringCode}
void main(){float r=length(p.xy),a=atan(p.x,-p.y);float f=exp(-max(0.,r-70.)/26.)*(1.-smoothstep(120.,170.,r));gl_FragColor=vec4(col,v(a)*f*level*.6);
#include <encodings_fragment>
}`});

// ---------- his body ----------
let META, BIN, GEO = {};
const geoOf = m => GEO[m.n] || (GEO[m.n] = (() => { const q = new Uint16Array(BIN, m.p, m.v * 3), n = new Int8Array(BIN, m.q, m.v * 3), P = new Float32Array(m.v * 3); for (let i = 0; i < P.length; i++) P[i] = m.lo[i % 3] + q[i] / 65535 * (m.hi[i % 3] - m.lo[i % 3]);
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(n, 3, true)); g.setIndex(new T.BufferAttribute(m.w === 4 ? new Uint32Array(BIN, m.i, m.t) : new Uint16Array(BIN, m.i, m.t), 1)); g.computeBoundingSphere(); return g; })());
const COL = {mesh: '#101112', board: '#2f7a54', brain: '#2f7a54', box: '#1c1c1d', bracket: '#1c1c1d', camera: '#24272b', camera_ring: '#33363b', screen: '#17191b', driver: '#3a3d42', radiator: '#3a3d42', motor: '#8d9196', duct_a: '#f3efe2', duct_b: '#f3efe2', wire_plug: '#d97757', base_cap: '#d97757', side_cap_a: '#d97757', side_cap_b: '#d97757', driver_gasket: '#3a3c40', radiator_gasket: '#3a3c40', mount_1: '#d97757', mount_2: '#d97757', mount_3: '#d97757'};
const HEAD = new Set(['stem', 'gear', 'cooling_plate', 'cable_clip', 'brain', 'head', 'screen', 'bracket', 'camera', 'camera_ring']), SKINNED = new Set(['shell', 'tray', 'head', 'stem']), OUTSIDE = new Set(['shell', 'tray', 'head', 'stem', 'mesh', 'screen', 'camera', 'camera_ring', 'bearing']);
// where each part goes when he is opened up: sideways, front to back, up (mm)
const AWAY = {head: [0, 0, 330], screen: [0, -95, 330], camera: [0, -34, 348], camera_ring: [0, -52, 351], bracket: [0, 40, 330], stem: [0, 0, 285], cooling_plate: [0, 0, 268], cable_clip: [0, 0, 226], brain: [0, 0, 236], gear: [0, 0, 218], bearing: [0, 0, 196], bearing_ring: [0, 0, 186], motor: [0, 0, 176], pinion: [0, 0, 198], mount_1: [0, 0, 186], mount_2: [0, 0, 170], mount_3: [0, 0, 170], shell: [0, 0, 112], mesh: [0, 0, 112],
  box: [0, 0, 0], driver: [0, -38, 0], driver_gasket: [0, -20, 0], radiator: [0, 38, 0], radiator_gasket: [0, 20, 0], wire_plug: [-14, 0, 0], side_washer_1: [22, 0, 0], side_washer_2: [34, 0, 0], side_cap_a: [48, 0, 0], side_washer_3: [-22, 0, 0], side_washer_4: [-34, 0, 0], side_cap_b: [-48, 0, 0], duct_a: [12, -12, -28], duct_b: [-12, -12, -28],
  board: [0, 0, -44], base_cap: [0, 0, -62], base_washer_3: [0, 0, -70], base_washer_2: [0, 0, -78], base_washer_1: [0, 0, -86], tray: [0, 0, -112]};
const FRONT = new T.Vector3(0, -Math.cos(10 * D), Math.sin(10 * D)), GLASS = new T.Vector3(0, -5.91, 233.89);
const disc = (r, off, mat) => { const m = new T.Mesh(new T.CircleGeometry(r, 96), mat), X = new T.Vector3(1, 0, 0), Y = new T.Vector3().crossVectors(FRONT, X); m.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(X, Y, FRONT)); m.home = GLASS.clone().addScaledVector(FRONT, off); m.position.copy(m.home); return m; };
class Rig {
  constructor(whole) { this.root = new T.Group(); this.root.rotation.x = -Math.PI / 2; this.root.scale.setScalar(.01); this.turn = new T.Group(); this.root.add(this.turn); this.face = new Face(); this.parts = {};
    this.skin = new T.MeshPhysicalMaterial({color: lin('#f1ede4'), roughness: .48, metalness: 0, clearcoat: .12, clearcoatRoughness: .5, envMapIntensity: .55});
    for (const m of META) { if (!whole && !OUTSIDE.has(m.n)) continue; const metal = !COL[m.n] || m.n === 'motor', mat = SKINNED.has(m.n) ? this.skin : new T.MeshStandardMaterial({color: lin(COL[m.n] || '#b4b8bc'), roughness: metal ? .34 : .6, metalness: metal ? .75 : 0, envMapIntensity: metal ? 1.1 : .6});
      const o = new T.Mesh(geoOf(m), mat); o.castShadow = o.receiveShadow = true; o.name = m.n; if (!OUTSIDE.has(m.n)) o.userData.inner = true; this.parts[m.n] = o; (HEAD.has(m.n) ? this.turn : this.root).add(o); }
    this.glass = disc(62.6, .12, new T.MeshPhysicalMaterial({color: lin('#060809'), roughness: .16, clearcoat: 1, clearcoatRoughness: .04, envMapIntensity: .55}));
    this.pic = disc(50.76, .2, new T.MeshBasicMaterial({map: this.face.tex, toneMapped: false}));
    this.shine = disc(62.6, .3, new T.MeshPhysicalMaterial({color: 0, roughness: .1, clearcoat: 1, clearcoatRoughness: .03, transparent: true, opacity: .03, depthWrite: false, envMapIntensity: 1.2}));
    this.lamp = disc(1, .05, new T.MeshBasicMaterial({color: lin('#7dffb4'), transparent: true})); this.lamp.scale.setScalar(.62); this.lamp.home.copy(new T.Vector3(0, 7.1, 306).addScaledVector(FRONT, .12)); this.lamp.position.copy(this.lamp.home);
    this.halo = disc(1, .1, new T.ShaderMaterial({transparent: true, depthWrite: false, uniforms: {a: {value: 0}}, vertexShader: 'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 u;uniform float a;void main(){float d=length(u);gl_FragColor=vec4(.35,1.,.62,a*pow(max(0.,1.-d),2.2));}'})); this.halo.scale.setScalar(4.2); this.halo.home.copy(this.lamp.home).addScaledVector(FRONT, .1); this.halo.position.copy(this.halo.home);
    this.dot = disc(4.7, 0, new T.MeshPhysicalMaterial({color: lin('#0c0d0e'), roughness: .2, clearcoat: 1, envMapIntensity: .5})); this.dot.home.set(0, 6.42, 302.16).addScaledVector(FRONT, .06); this.dot.position.copy(this.dot.home);
    this.turn.add(this.glass, this.pic, this.shine, this.dot, this.lamp, this.halo);
    const r = this.ringMat = ringMat(); this.ring = new T.Mesh(new T.CylinderGeometry(70.3, 70.3, 20, 120, 1, true), r); this.ring.geometry.rotateX(Math.PI / 2); this.ring.geometry.translate(0, 0, 10); this.glow = new T.Mesh(new T.CircleGeometry(170, 96), glowMat(r)); this.glow.position.z = .35; this.root.add(this.ring, this.glow); this.ring.renderOrder = 2; }
  set(s, time) { this.skin.color.copy(s.color); this.turn.rotation.z = s.yaw * D; this.face.draw(s); const e = s.explode;
    for (const n in this.parts) { const o = this.parts[n], a = AWAY[n] || [0, 0, 0]; o.position.set(a[0] * e, a[1] * e, a[2] * e); if (o.userData.inner) o.visible = e > .004; }
    const g = AWAY.screen; for (const o of [this.glass, this.pic, this.shine]) o.position.set(o.home.x + g[0] * e, o.home.y + g[1] * e, o.home.z + g[2] * e);
    const c = AWAY.head; for (const o of [this.dot, this.lamp, this.halo]) o.position.set(o.home.x + c[0] * e, o.home.y + c[1] * e, o.home.z + c[2] * e);
    this.pic.material.color.setRGB(1 + .12 * s.torch, 1 + .02 * s.torch, 1 - .12 * s.torch); this.lamp.material.opacity = s.cam; this.halo.material.uniforms.a.value = s.cam * .55; this.lamp.visible = this.halo.visible = s.cam > .01;
    const u = this.ringMat.uniforms; u.col.value.copy(s.ringColor); u.mode.value = RING[s.ring] || 0; u.time.value = still ? .4 : time; u.level.value = s.ringLevel * (1 - Math.min(1, e * 6)); this.ring.visible = this.glow.visible = u.level.value > .01; } }

// ---------- rooms to photograph him in ----------
const mat = (c, r = .7, o = {}) => new T.MeshStandardMaterial({color: lin(c), roughness: r, envMapIntensity: .45, ...o});
const add = (g, geo, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
const lathe = (pts, n = 72) => { const c = new T.SplineCurve(pts.map(p => new T.Vector2(...p))); return new T.LatheGeometry(c.getPoints(pts.length * 9), n); };
const turned = (pts, n = 72) => new T.LatheGeometry(pts.map(p => new T.Vector2(...p)), n);
const slab = (w, h, d, r = .04) => { const s = new T.Shape(), a = w / 2 - r, b = d / 2 - r; s.absarc(a, b, r, 0, Math.PI / 2); s.absarc(-a, b, r, Math.PI / 2, Math.PI); s.absarc(-a, -b, r, Math.PI, 1.5 * Math.PI); s.absarc(a, -b, r, 1.5 * Math.PI, 2 * Math.PI); const q = Math.min(.02, h / 4), g = new T.ExtrudeGeometry(s, {depth: h - q * 2, bevelSize: q, bevelThickness: q, bevelSegments: 4, curveSegments: 14}); g.rotateX(-Math.PI / 2); g.translate(0, q, 0); return g; };
const book = (g, x, y, z, w, h, d, c, rot = 0) => { const b = new T.Group(); add(b, slab(w, h, d, .02), mat(c)); add(b, slab(w - .04, h - .06, d - .02, .01), mat('#efe9dc'), .035, .03, 0); b.position.set(x, y, z); b.rotation.y = rot; g.add(b); };
const leaf = (g, x, y, z, len, turnY, lean, c) => { const s = new T.Shape(); s.moveTo(0, 0); s.bezierCurveTo(len * .34, len * .22, len * .3, len * .75, 0, len); s.bezierCurveTo(-len * .3, len * .75, -len * .34, len * .22, 0, 0); const ge = new T.ShapeGeometry(s, 14), p = ge.attributes.position; for (let i = 0; i < p.count; i++) { const X = p.getX(i), Y = p.getY(i); p.setZ(i, -Math.pow(Y / len, 2) * len * .34 + Math.abs(X) * .45); } ge.computeVertexNormals(); const o = add(g, ge, mat(c, .5, {side: T.DoubleSide}), x, y, z); o.rotation.order = 'YXZ'; o.rotation.set(lean, turnY, 0); };
const plant = (g, x, z, k, pot, green) => { const p = new T.Group(); add(p, turned([[0, 0], [.42, 0], [.46, .03], [.56, .78], [.6, .8], [.6, .92], [.52, .92], [.5, .82], [0, .8]]), mat(pot)); for (let i = 0; i < 17; i++) { const a = i * 2.4, r = i / 17; leaf(p, Math.sin(a) * .1, .8, Math.cos(a) * .1, 1.25 + r * .75, a, .95 - r * .72, i % 3 ? green : '#7fa56f'); } p.position.set(x, 0, z); p.scale.setScalar(k); g.add(p); };
const room = (g, table, wall, back = -3.4, edge = 1.9) => { add(g, slab(16, .34, edge - back, .03), mat(table, .55), 0, -.34, (edge + back) / 2); const w = add(g, new T.PlaneGeometry(40, 26), mat(wall, .92), 0, 3, back); w.castShadow = false; };
const flat = (t, w) => { const g = new T.Group(); room(g, t, w, -3, 7); return g; };
const SETS = {
  plain: () => new T.Group(),
  kitchen: () => { const g = new T.Group(); room(g, '#d9b991', '#8fb0a4'); add(g, slab(16, .12, 1.3, .02), mat('#c9a47a', .6), 0, 3.95, -2.8);
    const bowl = new T.Group(); add(bowl, turned([[0, .02], [.42, 0], [.44, .06], [.9, .34], [1.12, .74], [1.15, .76], [1.12, .8], [.86, .42], [.4, .14], [0, .12]]), mat('#f3efe6', .35)); [[-.42, .55, .1], [.35, .55, .3], [.05, .56, -.4], [.02, .95, .05], [.5, .72, -.25]].forEach(([x, y, z], i) => { const o = add(bowl, new T.SphereGeometry(.4, 40, 28), mat(i === 1 ? '#e8694a' : '#f0b83e', .5), x, y, z); o.scale.set(1.12, .95, .95); o.rotation.set(i, i * 2, .3 * i); }); bowl.position.set(2.75, 0, -1.2); g.add(bowl);
    const b = add(g, slab(1.7, .12, 2.6, .25), mat('#a8744a', .6), -2.75, .12, -3.02); b.rotation.x = Math.PI / 2 - .2; b.position.set(-2.9, 1.42, -2.95);
    add(g, turned([[0, 0], [.4, 0], [.42, .04], [.42, 1.3], [.34, 1.55], [.14, 1.75], [.13, 2.2], [.17, 2.22], [.17, 2.32], [0, 2.34]]), mat('#2f5d4a', .16, {envMapIntensity: 1.2}), -1.75, 0, -2.2);
    add(g, turned([[0, 0], [.5, 0], [.52, .05], [.5, .95], [.44, .95], [.42, .1], [0, .1]]), mat('#e8694a', .4), -3.45, 0, -1.15); [[-.12, .1], [.15, -.2], [.05, .22]].forEach(([a, c], i) => { const s = add(g, new T.CylinderGeometry(.045, .06, 1.9, 14), mat('#c99c6b'), -3.45 + a, 1.15, -1.15 + c); s.rotation.set(c * .7, 0, -a * 1.4); const t = add(g, new T.SphereGeometry(.16, 20, 14), mat('#c99c6b'), -3.45 + a * 2.2, 2.1, -1.15 + c * 1.9); t.scale.set(1, 1.5, .4); });
    [[-3.6, '#f3efe6', .5], [-2.4, '#e8c9a4', .42], [1.6, '#f3efe6', .5], [2.9, '#2f5d4a', .44], [4, '#f3efe6', .5]].forEach(([x, c, r]) => add(g, turned([[0, 0], [r, 0], [r + .03, .05], [r + .03, .75], [r - .05, .85], [r - .05, 1], [0, 1.02]]), mat(c, .4), x, 4.07, -2.8)); return g; },
  bedroom: () => { const g = new T.Group(); room(g, '#7d5a45', '#4a627c', -2.6, 1.8); book(g, 2.25, 0, -.7, 1.9, .3, 1.35, '#cf6a48', .12); book(g, 2.2, .3, -.72, 1.7, .24, 1.25, '#e9dfcc', -.08); book(g, 2.28, .54, -.7, 1.5, .2, 1.15, '#2f5d4a', .22);
    const l = new T.Group(); add(l, turned([[0, 0], [.55, 0], [.58, .05], [.5, .12], [.17, .22], [.15, 1.6], [0, 1.6]]), mat('#f0e6d6', .4)); const sh = add(l, turned([[1.02, 1.5], [1.05, 1.56], [.96, 1.95], [.62, 2.3], [.2, 2.44], [0, 2.46]]), new T.MeshStandardMaterial({color: lin('#ffdfae'), emissive: lin('#ffb765'), emissiveIntensity: 1.15, roughness: .6, side: T.DoubleSide})); sh.castShadow = false; l.position.set(-2.55, 0, -1.25); g.add(l); g.userData.lamp = [-2.55, 1.7, -1.25];
    return g; },
  living: () => { const g = new T.Group(); room(g, '#e6ded0', '#c9694c', -2.3, 1.7); plant(g, -2.7, -.95, 1.02, '#f0e9dc', '#4c7f57'); [['#2f5d4a', .3, 2.3], ['#e9dfcc', .24, 2.05], ['#2b3957', .34, 2.45], ['#f0c552', .22, 1.95], ['#e9dfcc', .3, 2.2], ['#6fa3c4', .26, 2.1]].reduce((x, [c, w, h]) => { const o = new T.Group(); add(o, slab(w, h, 1.4, .02), mat(c)); o.position.set(x + w / 2, 0, -1.3); g.add(o); return x + w + .015; }, 1.75); const ball = add(g, new T.SphereGeometry(.34, 48, 32), mat('#f0e9dc', .3), 1.4, .34, .5); ball.scale.y = .97; return g; },
  hall: () => { const g = new T.Group(); room(g, '#6b5747', '#5d7470', -2.5, 1.7); add(g, turned([[0, .02], [.4, 0], [.43, .05], [.8, .24], [.83, .27], [.8, .3], [.4, .12], [0, .1]]), mat('#e6ded0', .35), 2.1, 0, .25); const k = add(g, new T.TorusGeometry(.14, .025, 12, 40), mat('#c9a24a', .3, {metalness: .8}), 2.05, .22, .3); k.rotation.x = 1.3; const kk = add(g, slab(.08, .03, .5, .01), mat('#b4b8bc', .3, {metalness: .8}), 2.15, .2, .1); kk.rotation.y = .7; plant(g, -2.6, -1.1, .9, '#b9977c', '#4c7f57'); add(g, new T.TorusGeometry(1.25, .07, 18, 90), mat('#c9a47a', .5), 2.2, 3.6, -2.44); add(g, new T.CircleGeometry(1.22, 80), mat('#8ea6a4', .06, {metalness: .9, envMapIntensity: .7}), 2.2, 3.6, -2.46); return g; },
  desk: () => flat('#e9e2d4', '#e3b23f'), dusk: () => flat('#46635f', '#2f4a48'), blush: () => flat('#e9c4ae', '#e3ac92'), honey: () => flat('#f0d9a0', '#e9c56a')};

// ---------- drawing ----------
let gl = null, scene, cam, env, key, fill, hero, ground, contact, extras = [], views = new Set(), ready = false, time = 0;
const setup = () => {
  gl = new T.WebGLRenderer({antialias: true, alpha: true, preserveDrawingBuffer: false, powerPreference: 'high-performance'}); gl.outputEncoding = T.sRGBEncoding; gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFSoftShadowMap; gl.setClearColor(0, 0); gl.autoClear = false;
  scene = new T.Scene(); cam = new T.PerspectiveCamera(22, 1, .5, 80);
  // a photo studio with a big window on the left, seen only in reflections
  const st = new T.Scene(), box = (c, k, w, h, x, y, z) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({color: lin(c).multiplyScalar(k), side: T.DoubleSide})); m.position.set(x, y, z); m.lookAt(0, 0, 0); st.add(m); }; st.background = lin('#6f7678');
  box('#ffffff', 5.5, 7, 9, -9, 6, 5); box('#fff3e2', 2, 4, 9, 10, 3, 2); box('#ffffff', 2.4, 12, 6, 0, 11, -2); box('#c9d4d6', .8, 20, 20, 0, -10, 0);
  const pm = new T.PMREMGenerator(gl); env = pm.fromScene(st, .035).texture; pm.dispose(); scene.environment = env;
  key = new T.DirectionalLight(0xffffff, 1.9); key.castShadow = true; key.shadow.mapSize.setScalar(2048); Object.assign(key.shadow.camera, {left: -9, right: 9, top: 9, bottom: -7, near: 1, far: 34}); key.shadow.bias = -.0006; key.shadow.normalBias = .02; key.shadow.radius = 5; scene.add(key, key.target);
  fill = new T.HemisphereLight(0xffffff, 0xb9b2a8, .55); scene.add(fill);
  hero = new Rig(true); scene.add(hero.root);
  ground = new T.Mesh(new T.PlaneGeometry(40, 40), new T.ShadowMaterial({opacity: .17})); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'), gr = x.createRadialGradient(128, 128, 56, 128, 128, 128); gr.addColorStop(0, '#000a'); gr.addColorStop(.25, '#0006'); gr.addColorStop(.6, '#0002'); gr.addColorStop(1, '#0000'); x.fillStyle = gr; x.fillRect(0, 0, 256, 256);
  contact = new T.Mesh(new T.PlaneGeometry(2.5, 2.5), new T.MeshBasicMaterial({map: new T.CanvasTexture(c), transparent: true, depthWrite: false, opacity: .8})); contact.rotation.x = -Math.PI / 2; contact.position.y = .002; scene.add(contact); };
const base = () => ({yaw: 0, skin: 'pebble', screen: 'blank', mood: 'calm', ring: 'off', ringColor: '#7fe3ff', ringLevel: 1, torch: 0, cam: 0, explode: 0, gaze: [0, 0], az: 0, el: 6, fit: 4, wide: 2.4, ty: 1.5, tx: 0, light: 1});
let sets = {}, now = null;
const useSet = n => { if (now === n) return; if (now && sets[now]) scene.remove(sets[now]); extras.forEach(r => scene.remove(r.root)); now = n; if (n && n !== 'plain') { sets[n] = sets[n] || SETS[n](); scene.add(sets[n]); } };
class View {
  constructor(canvas, o = {}) { this.c = canvas; this.x = canvas.getContext('2d'); this.o = o; this.to = {...base(), ...o}; const t = this.to; this.s = {...t, color: lin(SKINS[t.skin][1]), ringColor: lin(t.ringColor), gx: 0, gy: 0, blink: 1, es: 1, el: 0, cheek: 0, lid: 0, ew: 1, eh: 1, prev: t.screen, fade: 1, el3: t.el}; this.blinkAt = 1.6; this.look = [0, 0]; this.lookAt = 1; this.drag = [0, 0]; this.spin = 0; this.seen = false; this.first = true;
    new IntersectionObserver(e => { this.seen = e[0].isIntersecting; wake(); }, {rootMargin: '80px'}).observe(canvas); new ResizeObserver(() => { this.dirty = true; wake(); }).observe(canvas); views.add(this);
    if (o.drag) this.hold(); }
  hold() { const c = this.c, P = new Map(); let gap = 0; c.style.touchAction = this.o.drag === 'all' ? 'none' : 'pan-y'; c.style.cursor = 'grab'; const span = () => { const v = [...P.values()]; return Math.hypot(v[0][0] - v[1][0], v[0][1] - v[1][1]); };
    c.addEventListener('pointerdown', e => { P.set(e.pointerId, [e.clientX, e.clientY]); c.setPointerCapture(e.pointerId); c.style.cursor = 'grabbing'; if (P.size === 2) gap = span(); });
    c.addEventListener('pointermove', e => { const p = P.get(e.pointerId); if (!p) return; if (P.size === 2) { P.set(e.pointerId, [e.clientX, e.clientY]); const g = span(); this.zoom(gap / g); gap = g; return; } const dx = e.clientX - p[0], dy = e.clientY - p[1]; P.set(e.pointerId, [e.clientX, e.clientY]); this.turn(-dx * .4, this.o.drag === 'all' ? dy * .25 : 0); this.spin = -dx * .4; });
    for (const n of ['pointerup', 'pointercancel']) c.addEventListener(n, e => { P.delete(e.pointerId); c.style.cursor = 'grab'; });
    if (this.o.drag === 'all') c.addEventListener('wheel', e => { e.preventDefault(); this.zoom(1 + e.deltaY * .0012); }, {passive: false}); this.P = P; }
  turn(a, b) { const lim = this.o.limit; this.drag[0] += a; if (lim) this.drag[0] = clamp(this.drag[0], -lim, lim); this.drag[1] = clamp(this.drag[1] + b, -4 - this.to.el + 2, 62 - this.to.el); wake(); }
  zoom(k) { this.zoomK = clamp((this.zoomK || 1) * k, .3, 1.7); wake(); }
  go(o) { if (o.screen && o.screen !== this.to.screen) { this.s.prev = this.s.screen; this.s.screen = o.screen; this.s.fade = still ? 1 : 0; } Object.assign(this.to, o); wake(); }
  step(dt) { const s = this.s, t = this.to, f = still || this.first ? 1 : 1 - Math.exp(-dt * 7), q = still || this.first ? 1 : 1 - Math.exp(-dt * 13), sl = still || this.first ? 1 : 1 - Math.exp(-dt * 4.2);
    s.yaw += (t.yaw - s.yaw) * sl; for (const n of ['fit', 'wide', 'ty', 'tx', 'az', 'torch', 'cam', 'explode', 'light', 'ringLevel']) s[n] += (t[n] - s[n]) * f; s.el3 += (t.el - s.el3) * f; s.fade = Math.min(1, s.fade + dt * 3.2);
    s.color.lerp(lin(SKINS[t.skin][1]), f); s.ring = t.ring; s.ringColor.lerp(lin(t.ringColor), f);
    const E = EYES[t.screen] || MINI, m = MOODS[t.mood] || {}; s.es += (E[0] - s.es) * q; s.el += (E[1] - s.el) * q; s.cheek += ((m.cheek || 0) - s.cheek) * q; s.lid += ((m.lid || 0) - s.lid) * q; s.ew += ((m.w || 1) - s.ew) * q; s.eh += ((m.h || 1) - s.eh) * q;
    if (time > this.lookAt) { this.look = Math.random() < .4 ? [0, 0] : [(Math.random() * 2 - 1) * .7, Math.random() * .7 - .4]; this.lookAt = time + 1.2 + Math.random() * 2.4; } const w = still ? t.gaze : this.pointer && time - this.pointer[2] < 2.5 ? this.pointer : t.gaze[0] || t.gaze[1] ? t.gaze : this.look; s.gx += (w[0] - s.gx) * q; s.gy += (w[1] - s.gy) * q;
    if (!still) { const b = time - this.blinkAt; if (b > 0) { if (b > .17) { this.blinkAt = time + (Math.random() < .16 ? .12 : 2.4 + Math.random() * 3.6); s.blink = 1; } else s.blink = 1 - Math.sin(b / .17 * Math.PI) * .94; } }
    if (this.P && !this.P.size && Math.abs(this.spin) > .02) { this.turn(this.spin, 0); this.spin *= Math.exp(-dt * 3.5); } this.first = false; }
  aim(w, h) { const s = this.s, H = Math.max(s.fit, s.wide / (w / h)) * (this.zoomK || 1), d = H / 2 / Math.tan(cam.fov / 2 * D), a = (s.az + this.drag[0]) * D, e = clamp(s.el3 + this.drag[1], -3, 64) * D, o = this.o.at || [0, 0, 0]; cam.aspect = w / h; cam.position.set(o[0] + Math.sin(a) * Math.cos(e) * d + s.tx * Math.cos(a), o[1] + s.ty + Math.sin(e) * d, o[2] + Math.cos(a) * Math.cos(e) * d - s.tx * Math.sin(a)); cam.lookAt(o[0] + s.tx * Math.cos(a), o[1] + s.ty, o[2] - s.tx * Math.sin(a)); cam.updateProjectionMatrix(); return d; }
  // the lights for this picture
  lit() { const s = this.s, n = this.o.set || 'plain'; useSet(n); const L = this.o.look || {}; key.position.set(...(L.key || [-5.5, 8, 7])); key.color.copy(lin(L.keyColor || '#fff6ea')); key.intensity = (L.keyPower ?? .92) * s.light; fill.intensity = (L.fill ?? .3) * (.25 + .75 * s.light); fill.color.copy(lin(L.sky || '#ffffff')); const e = L.env ?? 1; hero.skin.envMapIntensity = .42 * e * (.12 + .88 * s.light); hero.glass.material.envMapIntensity = .5 * e * (.3 + .7 * s.light); hero.shine.material.envMapIntensity = 1.1 * e * (.3 + .7 * s.light); if (sets[n]) sets[n].traverse(o => { if (o.material && o.material.envMapIntensity != null) { o.material.userData.e = o.material.userData.e ?? o.material.envMapIntensity; o.material.envMapIntensity = o.material.userData.e * e; } });
    ground.visible = false; contact.visible = n === 'plain' && s.explode < .02; ground.material.opacity = .16 * s.light; contact.material.opacity = .7 * (.4 + .6 * s.light) * (1 - s.explode * 50); hero.set(s, time);
    extras.forEach((x, i) => { if (i >= (this.o.friends || []).length) scene.remove(x.root); });
    (this.o.friends || []).forEach((f, i) => { const r = extras[i] || (extras[i] = new Rig(false)); r.set({...s, ...f, color: lin(SKINS[f.skin][1]), yaw: (f.yaw || 0), fade: 1, explode: 0, gx: f.gx || 0, gy: f.gy || 0, es: (EYES[f.screen] || MINI)[0], el: (EYES[f.screen] || MINI)[1], ring: 'off', ringLevel: 0, cam: 0, blink: this.s.blink < .5 && i === 2 ? s.blink : 1}, time); r.skin.envMapIntensity = hero.skin.envMapIntensity; r.root.position.set(f.x, 0, f.z); if (r.root.parent !== scene) scene.add(r.root); });
    this.lampLight(); }
  lampLight() { const want = this.s.torch > .02, p = this.o.look?.lamp; if (!this.spot && (want || p)) { spot = spot || (() => { const l = new T.SpotLight(0xffffff, 0, 40, 1.2, .9, 2); l.castShadow = false; scene.add(l, l.target); return l; })(); } if (!spot) return; spot.visible = want || !!p; if (want) { const v = new T.Vector3(0, 2.35, .65); v.applyAxisAngle(new T.Vector3(0, 1, 0), this.s.yaw * D); spot.position.copy(v); spot.target.position.set(Math.sin(this.s.yaw * D) * 6, 1.6, Math.cos(this.s.yaw * D) * 6); spot.angle = 1.35; spot.color.copy(lin('#ffe3b5')); spot.intensity = 16 * this.s.torch; } else if (p) { spot.position.set(p[0], p[1], p[2]); spot.target.position.set(p[0] + 1.6, 0, p[2] + 1.2); spot.angle = 1.4; spot.color.copy(lin('#ffc27a')); spot.intensity = this.o.look.lampPower || 14; } }
  draw() { const r = this.c.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, phone ? 2 : 1.75), w = Math.round(r.width * d), h = Math.round(r.height * d); if (w < 4 || h < 4) return; if (this.c.width !== w || this.c.height !== h) { this.c.width = w; this.c.height = h; } const el = gl.domElement; if (el.width < w || el.height < h) gl.setSize(Math.max(el.width, w), Math.max(el.height, h), false);
    this.lit(); this.aim(w, h); gl.setRenderTarget(null); gl.setViewport(0, 0, w, h); gl.setScissor(0, 0, w, h); gl.setScissorTest(true); gl.clear(); gl.render(scene, cam); this.x.clearRect(0, 0, w, h); this.x.drawImage(el, 0, el.height - h, w, h, 0, 0, w, h); if (!this.live) { this.live = true; this.c.classList.add('live'); } this.o.after && this.o.after(this); }
  // where a point on him lands on this canvas, from 0 to 1
  where(v) { this.aim(this.c.width, this.c.height); cam.updateMatrixWorld(); const p = v.clone().project(cam); return [(p.x + 1) / 2, (1 - p.y) / 2]; } }
let spot = null, running = false, last = 0, fresh = 0;
const wake = () => { fresh = 3; if (ready && !running) { running = true; requestAnimationFrame(loop); } };
const loop = ms => { const dt = Math.min(.05, (ms - last) / 1000 || .016); last = ms; time = ms / 1000; let any = false; for (const v of views) if (v.seen && !v.off) { any = true; v.o.each && v.o.each(v, dt); v.step(dt); v.draw(); } if (any && (!still || fresh-- > 0)) requestAnimationFrame(loop); else running = false; };
const pointer = e => { for (const v of views) { if (!v.seen) continue; const r = v.c.getBoundingClientRect(); v.pointer = [clamp((e.clientX - r.x - r.width / 2) / (innerWidth * .35), -1, 1), clamp((e.clientY - r.y - r.height * .36) / (innerHeight * .5), -1, 1), time]; } };
if (!still) addEventListener('pointermove', pointer, {passive: true});

let loading = null; const tells = [];   // one load for the whole page, however many ask
const load = (root, tell) => { if (tell) tells.push(tell); return loading ||= bring(root, p => tells.forEach(f => f(p))); };
const bring = async (root, tell) => { const pic = new Image(); pic.src = root + 'model/screens.png'; META = await (await fetch(root + 'model/ollie.json')).json(); const r = await fetch(root + 'model/ollie.bin'), all = META.reduce((m, p) => Math.max(m, p.i + p.t * p.w), 0), rd = r.body.getReader(), buf = new Uint8Array(all + 8); let n = 0; for (;;) { const {done, value} = await rd.read(); if (done) break; buf.set(value, n); n += value.length; tell && tell(Math.min(1, n / all)); } BIN = buf.buffer; if (!pic.complete) await new Promise((ok, no) => { pic.onload = ok; pic.onerror = no; }); tell && tell(1); atlas = pic; setup(); ready = true; last = performance.now(); wake(); };

// ---------- photographs: hundreds of soft lights added together, with a real lens blur ----------
const photo = async (o, W, H, N = 220) => { ready = false; const c = document.createElement('canvas'), v = new View(c, o); v.step(1); v.first = true; v.step(1); v.s.gx = v.to.gaze[0]; v.s.gy = v.to.gaze[1]; v.s.blink = 1; gl.setSize(W, H, false);
  const opt = {type: gl.extensions.has('EXT_float_blend') && !self.ollieHalf ? T.FloatType : T.HalfFloatType, minFilter: T.LinearFilter, magFilter: T.LinearFilter}, A = new T.WebGLMultisampleRenderTarget(W, H, {...opt, type: T.HalfFloatType}), B = new T.WebGLRenderTarget(W, H, {...opt, depthBuffer: false}), quad = new T.Mesh(new T.PlaneGeometry(2, 2)), qs = new T.Scene(), qc = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); qs.add(quad); A.samples = 4;
  const addM = new T.ShaderMaterial({uniforms: {t: {value: A.texture}, k: {value: 1 / N}}, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'varying vec2 u;uniform sampler2D t;uniform float k;void main(){gl_FragColor=vec4(min(texture2D(t,u).rgb,vec3(6.))*k,1.);}', blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor, depthTest: false, depthWrite: false});
  const outM = new T.ShaderMaterial({uniforms: {t: {value: B.texture}, e: {value: o.look?.exposure || .74}}, vertexShader: addM.vertexShader, fragmentShader: `varying vec2 u;uniform sampler2D t;uniform float e;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}void main(){vec3 c=texture2D(t,u).rgb*e;vec3 k=vec3(.72);c=mix(c,k+(1.-k)*(1.-exp(-(c-k)/(1.-k))),step(k,c));c=mix(c*12.92,1.055*pow(max(c,0.),vec3(1./2.4))-.055,step(.0031308,c));gl_FragColor=vec4(c+(h(u*977.)-.5)/255.,1.);}`, depthTest: false});
  Object.assign(key.shadow.camera, {left: -9, right: 9, top: 9, bottom: -7}); key.shadow.camera.updateProjectionMatrix(); const L = o.look || {}, R = Math.random, pool = L.sky2 ? lin(L.sky2) : lin('#dfe9ee'), kc = lin(L.keyColor || '#fff0dc'), kp = new T.Vector3(...(L.key || [-6, 7, 6])), sz = L.soft ?? 2.4; key.shadow.mapSize.setScalar(2048); key.shadow.map && key.shadow.map.dispose(); key.shadow.map = null; key.shadow.radius = 1.5; gl.setRenderTarget(B); gl.setClearColor(0, 0); gl.setViewport(0, 0, W, H); gl.setScissorTest(false); gl.clear(); const share = L.share ?? .5;
  for (let i = 0; i < N; i++) { v.lit(); fill.intensity = .12 * (L.fillK ?? 1); const d = v.aim(W, H), isKey = i < N * share; if (isKey) { key.position.set(kp.x + (R() - .5) * sz * 2, kp.y + (R() - .5) * sz * 2, kp.z + (R() - .5) * sz * 2); key.color.copy(kc); key.intensity = (L.power ?? 1.9) / share * .62; } else { const a = R() * 6.283, y = Math.sqrt(R()) * .97 + .03, r = Math.sqrt(1 - y * y); key.position.set(Math.cos(a) * r * 12, y * 12, Math.sin(a) * r * 12 * (Math.sin(a) < 0 ? .5 : 1) + 1); key.color.copy(pool); key.intensity = (L.dome ?? 1.25) / (1 - share) * .62; }
    if (spot && spot.visible) { spot.castShadow = true; spot.shadow.mapSize.setScalar(1024); spot.shadow.bias = -.002; spot.shadow.camera.near = .12; spot.position.x += (R() - .5) * .8; spot.position.y += (R() - .5) * .8; }
    const ap = L.lens ?? .05, fd = d * (L.focus ?? 1) - (L.near ?? .6), t0 = cam.position.clone().add(new T.Vector3(0, 0, -fd).applyQuaternion(cam.quaternion)), an = R() * 6.283, rr = Math.sqrt(R()) * ap, up = cam.up.clone(); cam.position.add(new T.Vector3(Math.cos(an) * rr, Math.sin(an) * rr, 0).applyQuaternion(cam.quaternion)); if (ap) { const q = cam.quaternion.clone(); cam.updateMatrixWorld(); const local = t0.clone().applyMatrix4(cam.matrixWorldInverse.copy(cam.matrixWorld).invert()); cam.setViewOffset(W, H, (local.x / -local.z) * (H / 2 / Math.tan(cam.fov / 2 * D)) + R() - .5, -(local.y / -local.z) * (H / 2 / Math.tan(cam.fov / 2 * D)) + R() - .5, W, H); } else cam.setViewOffset(W, H, R() - .5, R() - .5, W, H);
    gl.setRenderTarget(A); gl.setClearColor(lin(L.bg || '#000000'), 1); gl.clear(); gl.render(scene, cam); gl.setRenderTarget(B); quad.material = addM; gl.render(qs, qc); if (i % 40 === 39) await new Promise(r => setTimeout(r)); }
  cam.clearViewOffset(); gl.setRenderTarget(null); gl.setClearColor(0, 0); quad.material = outM; gl.setViewport(0, 0, W, H); gl.clear(); gl.render(qs, qc); c.width = W; c.height = H; const x = c.getContext('2d'); x.drawImage(gl.domElement, 0, 0); if (L.bloom) { const b = document.createElement('canvas'); b.width = W; b.height = H; const y = b.getContext('2d'); y.filter = `brightness(.62) contrast(3.2) blur(${W * .035}px)`; y.drawImage(c, 0, 0); x.globalCompositeOperation = 'screen'; x.globalAlpha = L.bloom; x.drawImage(b, 0, 0); } if (spot) spot.castShadow = false; views.delete(v); A.dispose(); B.dispose(); return c; };

// one flat face, for small pictures of his screens
const face = (c, screen) => { const f = new Face(), E = EYES[screen] || MINI; f.draw({screen, prev: screen, fade: 1, gx: 0, gy: 0, blink: 1, es: E[0], el: E[1], torch: 0, cheek: 0, lid: 0, ew: 1, eh: 1}); c.getContext('2d').drawImage(f.c, 0, 0, c.width, c.height); };
window.Ollie = {kit: {mat, add, lathe, turned, slab, book, leaf, plant, room, lin}, load, face, View, SKINS, SETS, photo, still, phone, get ready() { return ready; }, wake, clamp, mix};
})();

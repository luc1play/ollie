// The Spotlight demo: a drawn room, people to walk about in it, and his real following code (spotlight.js) choosing the picture.
{
const $ = s => document.querySelector(s), shot = $('#shot'), room = $('#room'), walk = $('#walk'), pal = $('#friend'), still = matchMedia('(prefers-reduced-motion:reduce)').matches, clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const LOW = -25, HIGH = 38, SIDE = 95, spot = new Spotlight();                       // the room in degrees, as seen from where he stands
const me = {x: -20, to: -20, s: 5, y: 11, step: 0, dir: 1, skin: '#a3683f', hair: '#241612', top: '#e8694a', legs: '#24405e'}, you = {x: 98, to: 98, s: 4.7, y: 10, step: 0, dir: -1, skin: '#e3b592', hair: '#7a3d1f', top: '#e3b23f', legs: '#3a5a4a', off: true};
let yaw = 0, t = 0, looked = 0, touched = false, out = null, seen = false, last = 0;

const blob = (x, pts, c) => { x.fillStyle = c; x.beginPath(); pts.forEach((p, i) => i ? x.lineTo(...p) : x.moveTo(...p)); x.closePath(); x.fill(); };
const box = (x, a, b, w, h, r, c) => { x.fillStyle = c; x.beginPath(); x.roundRect(a, b, w, h, r); x.fill(); };
const oval = (x, a, b, w, h, c) => { x.fillStyle = c; x.beginPath(); x.ellipse(a, b, w, h, 0, 0, 7); x.fill(); };
const limb = (x, pts, w, c) => { x.strokeStyle = c; x.lineWidth = w; x.lineCap = x.lineJoin = 'round'; x.beginPath(); pts.forEach((p, i) => i ? x.lineTo(...p) : x.moveTo(...p)); x.stroke(); };

// everything is drawn in degrees, up is minus, so one drawing serves both pictures
const scenery = x => {
  box(x, -SIDE - 20, -60, SIDE * 2 + 40, 74, 0, '#e9d3b4'); box(x, -SIDE - 20, 14, SIDE * 2 + 40, 40, 0, '#b98a5e'); box(x, -SIDE - 20, 12.6, SIDE * 2 + 40, 1.6, 0, '#f7ebd8');
  // window with hills
  box(x, -78, -30, 34, 29, .8, '#fff8ea'); x.save(); x.beginPath(); x.rect(-76.6, -28.6, 31.2, 26.2); x.clip(); box(x, -77, -29, 33, 27, 0, '#a9d9ea'); oval(x, -53, -22, 3, 3, '#fff3c4'); oval(x, -70, 2, 15, 13, '#7fae86'); oval(x, -50, 3, 17, 11, '#5c9673'); x.restore(); box(x, -61.6, -29, 1.2, 27, 0, '#fff8ea'); box(x, -80, -1.6, 38, 1.8, .6, '#fff8ea');
  blob(x, [[-76, 14], [-46, 14], [-34, 40], [-72, 40]], '#c99a6d');
  // sofa
  box(x, -40, 0, 40, 15, 3.4, '#2f6f73'); box(x, -36, 5, 16, 9, 2, '#3b8488'); box(x, -19.4, 5, 16, 9, 2, '#3b8488'); box(x, -43, 4, 7, 14, 3, '#28605f'); box(x, -4, 4, 7, 14, 3, '#28605f'); box(x, -41, 13, 42, 5.4, 1.4, '#28605f'); box(x, -33, 1.6, 8, 8, 1.6, '#f0c765');
  // pictures, lamp, shelf
  box(x, -31, -25, 11, 14, .4, '#fff'); box(x, -29.8, -23.8, 8.6, 11.6, .2, '#e8694a'); oval(x, -25.5, -17, 2.7, 2.7, '#f6d9b8'); box(x, -16, -22, 14, 10, .4, '#fff'); x.save(); x.beginPath(); x.rect(-14.8, -20.8, 11.6, 7.6); x.clip(); box(x, -15, -21, 12, 8, 0, '#bfe0e6'); oval(x, -11, -12, 7, 4, '#2f6f73'); x.restore();
  box(x, 11.4, -14, .9, 32, 0, '#4b3a2c'); oval(x, 11.8, 18, 4.4, 1, '#4b3a2c'); blob(x, [[8.6, -22], [15, -22], [18, -13], [5.6, -13]], '#fff1c9');
  box(x, 27, -27, 25, 45, .6, '#8f6440'); [-25.6, -14.4, -3.2, 8].forEach((y, i) => { box(x, 28.2, y, 22.6, 9.8, .2, '#6d4a2e'); let a = 29 + i % 2 * 5; ['#e8694a', '#f0c765', '#9fd4d7', '#f7ebd8', '#74bf98', '#aa8dde'].slice(0, 4 + i % 3).forEach((c, k) => { const h = 6 + (k * 7 + i * 3) % 3; box(x, a, y + 9.8 - h, 1.9, h, .2, c); a += 2.3; }); });
  // door and plant
  box(x, 64, -28, 21, 46, .4, '#f7ebd8'); box(x, 65.6, -26.4, 17.8, 44.4, .2, '#d9bb93'); oval(x, 68.4, -2, .8, .8, '#4b3a2c');
  for (const [a, b, r] of [[-1.1, 9, .5], [-.5, 13, .2], [0, 15, 0], [.5, 13, -.2], [1.1, 9, -.5]]) { x.save(); x.translate(57.6, 8); x.rotate(a * .75); oval(x, 0, -b * .62, 1.9, b * .55, b > 10 ? '#4f8f6b' : '#3d7a5a'); x.restore(); } blob(x, [[53.6, 8], [61.6, 8], [60.4, 18], [54.8, 18]], '#e8694a'); };
const person = (x, p, front) => { const u = p.s, sw = Math.sin(p.step), go = p.go || 0, lift = Math.abs(Math.cos(p.step)) * .06 * u * go; x.save(); x.translate(p.x, -p.y - lift);
  oval(x, 0, 6.35 * u + lift, 1.2 * u, .16 * u, '#0002'); const k = go * .75 * u * sw * p.dir;
  limb(x, [[-.32 * u, 3.3 * u], [-.34 * u - k * .5, 4.8 * u], [-.34 * u - k, 6.15 * u]], .5 * u, p.legs); limb(x, [[.32 * u, 3.3 * u], [.34 * u + k * .5, 4.8 * u], [.34 * u + k, 6.15 * u]], .5 * u, p.legs);
  limb(x, [[-.72 * u, 1.35 * u], [-.95 * u + k * .3, 2.4 * u], [-.8 * u + k * .8, 3.3 * u]], .36 * u, p.skin); box(x, -.16 * u, .3 * u, .32 * u, .7 * u, .1 * u, p.skin); box(x, -.86 * u, .88 * u, 1.72 * u, 2.7 * u, .5 * u, p.top); limb(x, [[-.72 * u, 1.3 * u], [-.88 * u + k * .2, 2 * u]], .42 * u, p.top); limb(x, [[.74 * u, 1.3 * u], [.95 * u - k * .3, 2.4 * u], [.82 * u - k * .8, 3.3 * u]], .36 * u, p.skin); limb(x, [[.74 * u, 1.3 * u], [.9 * u - k * .2, 2 * u]], .42 * u, p.top);
  oval(x, 0, -.08 * u, .46 * u, .55 * u, p.hair); const f = p.dir * go * .07 * u; oval(x, f, .06 * u, .37 * u, .46 * u, p.skin); for (const e of [-1, 1]) oval(x, f * 1.7 + e * .14 * u, .02 * u, .036 * u, .05 * u, '#1c1210'); x.strokeStyle = '#1c121099'; x.lineWidth = .045 * u; x.lineCap = 'round'; x.beginPath(); x.arc(f * 1.7, .16 * u, .12 * u, .35, 2.8); x.stroke(); x.restore(); };
const paint = (c, r) => { const x = c.getContext('2d'), k = c.width / r.w; x.setTransform(k, 0, 0, k, c.width / 2 - r.x * k, c.height / 2 + r.y * k); scenery(x); if (!you.off) person(x, you); person(x, me); return [x, k]; };
const draw = () => { if (!out) return; paint(shot, {x: out.room, y: out.y + 10, w: out.w}); const w = SIDE * 2, [x, k] = paint(room, {x: 0, y: (LOW + HIGH) / 2, w});
  // dim whatever his lens cannot see, then the frame on the call
  x.fillStyle = '#0f2f3099'; x.fillRect(-SIDE, -60, yaw - 51 + SIDE, 120); x.fillRect(yaw + 51, -60, SIDE * 2, 120); x.strokeStyle = '#fff'; x.lineWidth = 7 / k; x.beginPath(); x.roundRect(out.room - out.w / 2, -(out.y + 10) - out.h / 2, out.w, out.h, 1.6); x.stroke(); };
const move = (p, dt, top) => { const d = p.to - p.x, v = clamp(d * 2.4, -top, top); p.x += v * dt; const f = Math.min(1, Math.abs(v) / 8); p.go = (p.go || 0) + (f - (p.go || 0)) * Math.min(1, dt * 8); p.step += Math.abs(v) * dt * .42; if (Math.abs(v) > 1) p.dir = Math.sign(v); };
const tick = dt => { t += dt; if (!touched && !still) { me.to = Math.sin(t * .28 - .4) * 52 + Math.sin(t * .11) * 14; walk.value = Math.round(me.to); } move(me, dt, 38); move(you, dt, 34); if (you.leaving && you.x > 96) you.off = true;
  if (t - looked > .1) { looked = t; spot.see([me, you].filter(p => !p.off && Math.abs(p.x - yaw) < 50).map(p => ({x: p.x - yaw, y: p.y - 10, size: p.s, sure: .9})), spot.t); }
  out = spot.step(dt, yaw); yaw += clamp(out.head - yaw, -70 * dt, 70 * dt) * Math.min(1, dt * 60); };
const loop = now => { if (!seen) return; const dt = Math.min(.05, (now - last) / 1000 || .016); last = now; tick(dt); draw(); requestAnimationFrame(loop); };
for (let i = 0; i < 240; i++) { const w = still || touched; tick(1 / 30); if (i < 200) t = 0, looked = i % 3 ? 0 : -1; } draw();
new IntersectionObserver(e => { const on = e[e.length - 1].isIntersecting; if (on && !seen) { seen = true; last = performance.now(); requestAnimationFrame(loop); } else if (!on) seen = false; }).observe($('.call'));
const go = x => { touched = true; me.to = clamp(x, -78, 78); walk.value = Math.round(me.to); }; walk.addEventListener('input', () => go(+walk.value));
const at = e => { const r = room.getBoundingClientRect(); return ((e.clientX - r.left) / r.width - .5) * SIDE * 2; }; room.addEventListener('pointerdown', e => { room.setPointerCapture(e.pointerId); go(at(e)); }); room.addEventListener('pointermove', e => { if (e.buttons || e.pressure) go(at(e)); });
pal.onclick = () => { const on = you.off || you.leaving; you.off = false; you.leaving = !on; you.to = on ? clamp(me.to + (me.to > 40 ? -17 : 17), -78, 78) : 100; touched = true; pal.setAttribute('aria-pressed', on); pal.textContent = on ? 'Say bye to them' : 'Add a friend'; };
const pair = $('.pair'); pair.querySelector('input').addEventListener('input', e => pair.style.setProperty('--x', e.target.value + '%'));
window.SPOT = {spot, me, you, tick, draw, get out() { return out; }, get yaw() { return yaw; }};
}

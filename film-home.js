// The home page: seven scenes, one Ollie, nothing to operate.
if (!window.Film || !window.Ollie) document.documentElement.classList.remove('filming'); else {
const {part, clamp} = Film, SK = Object.entries(Ollie.SKINS), mix = (a, b, t) => a + (b - a) * t, lerp = (A, B, t) => Object.fromEntries(Object.keys(A).map(k => [k, mix(A[k], B[k], t)]));
const hex = v => '#' + v.map(n => Math.round(n).toString(16).padStart(2, '0')).join(''), un = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), tint = (c, d) => hex(un(c).map((v, i) => mix(v, d ? [15, 36, 34][i] : 255, d ? .72 : .5)));
// he wakes up when the page opens
let wake = 0; const t0 = performance.now(), beats = [[0, {mood: 'sleepy', yaw: -40, light: .6}], [900, {mood: 'wonder', yaw: -40, light: 1, ring: 'breathe'}], [1700, {yaw: 26, ring: 'breathe'}], [2900, {yaw: 0, ring: 'breathe'}], [3500, {mood: 'happy', ring: 'breathe'}], [5400, {}]];
const PLAY = {
  hello: {len: 1, bg: ['#b4c8a2', '#2a4740'], play: t => ({wide: 2.55, skin: 'pebble', ...beats[wake][1], ...lerp({fit: 3.9, ty: 1.5, az: -14, el: 7}, {fit: 3.5, ty: 1.6, az: 10, el: 20}, part(t, .1, 1))})},
  talk: {len: 2, bg: ['#f3d3c4', '#3a211a'], play: (t, tall) => { const n = part(t, .5, .72), done = t > .52; return {skin: 'pebble', mood: done ? 'calm' : 'listen', screen: done ? 'timer' : 'blank', ring: done ? 'timer' : 'breathe', ringColor: done ? '#ffb45c' : '#4cc4f5', yaw: mix(-8, 6, n), ...lerp({fit: 3.6, ty: 1.55, az: -8, el: 9}, {fit: 2.5, ty: tall ? 1.62 : 2.1, az: 10, el: 5}, n), wide: tall ? mix(2.45, 2.25, n) : mix(2.3, 1.75, n), up: .18}; }},
  two: {len: 2, bg: ['#e3b23f', '#5a4210'], play: (t, tall) => ({skin: 'pebble', side: 0, up: .02, mood: t > .56 ? 'happy' : t > .3 ? 'wonder' : 'calm', yaw: t < .2 ? 0 : t < .33 ? -30 : t < .46 ? 30 : 0, fit: tall ? 3.7 : 6.1, wide: 3.3, ty: tall ? 1.55 : 1.38, az: 0, el: 6, ring: t > .56 ? 'on' : 'off', ringColor: '#fff0c2'})},
  rooms: {len: 3.2, bg: ['#1f4a43', '#1f4a43'], play: t => ({skin: t > .5 ? 'pebble' : 'sand', side: t > .5 ? .2 : 0, up: t > .5 ? .17 : .02, fit: t > .5 ? 3.7 : mix(4.6, 3, part(t, 0, .2)), ty: 1.75, az: 0, el: 6, light: t > .5 ? .25 : 1, yaw: t > .5 ? -34 : 0})},
  guard: {len: 1.6, bg: ['#0b1a1c', '#0b1a1c'], play: t => { const n = part(t, .16, .42); return {skin: 'pebble', wide: 2.55, torch: n, cam: n, screen: n > .35 ? 'pin' : 'guarding', yaw: mix(-34, 4, n), light: mix(.25, .5, n), fit: mix(3.7, 3.4, n), ty: 1.55, az: 10, el: 6, up: .185}; }},
  colours: {len: 2.4, bg: (t, d) => { const x = clamp((t - .06) / .72) * 5, i = Math.min(4, Math.floor(x)), f = part(x - i, .3, .7), a = un(tint(SK[i][1][1], d)), b = un(tint(SK[i + 1][1][1], d)); return hex(a.map((v, n) => mix(v, b[n], f))); }, play: t => { const x = clamp((t - .06) / .72) * 5; return {skin: SK[Math.round(x)][0], az: 10 + part(t, .04, .84) * 360, el: 8, fit: 3.7, ty: 1.55, mood: 'happy', screen: 'blank', wide: 2.6, up: .19}; }},
  apart: {len: 2.2, bg: ['#1f4a43', '#143630'], play: (t, tall) => { const n = part(t, .12, .46) - part(t, .72, .94); return {skin: 'terracotta', explode: n, ...lerp({fit: 3.9, ty: 1.5, az: 382, el: 8, wide: 2.6}, {fit: 9.4, ty: 2.75, az: 420, el: 8, wide: 3}, n), up: mix(.19, .17, n)}; }}};
const pics = [...document.querySelectorAll('.room')], names = [...document.querySelectorAll('.drum b')], drum = document.querySelector('.drum');
Film.start(PLAY, {skin: 'pebble', screen: 'blank', mood: 'sleepy', yaw: -40, light: .6}, (k, t, {stage, view}) => {
  // the rooms open out of his face, one after another, then night falls
  pics.forEach((p, i) => { const u = k === 'rooms' ? part(t, i * .215, i * .215 + .15) : 0; p.style.visibility = u > .001 ? 'visible' : 'hidden'; if (u > 0) { p.style.clipPath = `circle(${(u * 145).toFixed(1)}vmax at var(--fx,50%) var(--fy,40%))`; p.firstElementChild.style.transform = `scale(${(1.25 - .25 * part(t, i * .215, i * .215 + .3)).toFixed(4)})`; } });
  stage.style.setProperty('--dusk', k === 'rooms' ? part(t, .88, .99) : 0); stage.style.setProperty('--beam', k === 'guard' ? (part(t, .16, .42) * (1 - part(t, .9, 1))).toFixed(3) : 0);
  if (view) { const off = k === 'rooms' && t > .17 && t < .86; if (view.off !== off) { view.off = off; Ollie.wake(); } }
  const x = k === 'colours' ? clamp((t - .06) / .72) * 5 : k === 'apart' ? 5 : 0; drum.style.setProperty('--x', x.toFixed(3)); names.forEach((b, i) => { const d = Math.min(1.6, Math.abs(i - x)); b.style.opacity = Math.max(0, 1 - d * .72); b.style.scale = 1 - Math.min(1, d) * .5; });
});
const beat = () => { if (wake >= beats.length - 1) return; setTimeout(() => { wake++; window.FILM?.move(); beat(); }, Math.max(0, beats[wake + 1][0] - beats[wake][0])); }; const go = setInterval(() => { if (window.FILM) { clearInterval(go); beat(); } }, 100);
}

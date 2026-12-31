// The held scenes. The stage stays still while you scroll, and your scrolling plays the film. film-home.js and engineering.js say what happens.
// Everything follows ONE playhead: it glides after the scroll, and the camera, colours and words are all worked out from it, so nothing can drift apart or jump.
// Without 3D, or when someone prefers less motion, the same words and pictures sit one under another as a plain page.
{
const root = document.documentElement, sec = document.querySelector('.film'), stage = sec.querySelector('.frame'), canvas = stage.querySelector('canvas');
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), part = (t, a, b) => { const u = clamp((t - a) / (b - a)); return u * u * (3 - 2 * u); }, soft = u => u * u * u * (u * (u * 6 - 15) + 10), mix = (a, b, u) => a + (b - a) * u, rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const night = matchMedia('(prefers-color-scheme:dark)'), plain = () => root.classList.remove('filming');
const EDGE = .3;   // screens on each side of a scene change in which the camera travels from one to the next
const REST = {ring: 'off', mood: 'calm', screen: 'blank', torch: 0, cam: 0, light: 1, yaw: 0, explode: 0, beam: 0, skin2: null, props: null, gaze: [0, 0], wide: 2.3, side: .2, up: .17}, NUM = ['tx', 'ty', 'az', 'el', 'torch', 'cam', 'light', 'explode', 'beam', 'cover'];
window.Film = {clamp, part, mix, start(PLAY, opts) {
  const tell = document.getElementById('load');
  if (!root.classList.contains('filming')) return; if (!window.THREE || !window.WebGLRenderingContext) return plain();
  let total = 0; const list = [...sec.querySelectorAll('.act')].map(el => { const a = {el, k: el.dataset.s, near: true, ...PLAY[el.dataset.s], at: total}; total += a.len; return a; });
  // every piece of text, with when it comes and goes, in screens
  list.forEach((a, j) => { const timed = [...a.el.querySelectorAll('[data-in]')], loose = [...a.el.querySelectorAll('.words>*')].filter(e => !e.closest('[data-in]')), last = j === list.length - 1, end = last ? 1e9 : a.at + a.len - .08;
    a.bits = [...loose.map((e, n) => ({e, from: j ? a.at + .1 + n * .06 : -9, to: end})), ...timed.map(e => ({e, small: e.tagName === 'SPAN', know: e.classList.contains('know2'), from: a.at + e.dataset.in * a.len, to: last && e.dataset.out > .95 ? end : Math.min(e.dataset.out ? a.at + e.dataset.out * a.len : 1e9, end)}))]; });
  sec.style.height = `calc(${total + 1} * 100lvh)`;
  let W = 1, F = 1, H = 1, top = 0, tall = false, dark = false, tops = {}, view = null, p = 0, v = 0, goal = 0, shown = null;
  const measure = () => { W = stage.clientWidth; F = stage.clientHeight; H = (sec.offsetHeight - F) / total; top = sec.getBoundingClientRect().top + scrollY; tall = W < F * .9; tops = {}; dark = root.dataset.theme ? root.dataset.theme === 'dark' : night.matches; read(); };
  const read = () => { goal = clamp((scrollY - top) / H, 0, total); };
  // where a scene's words begin, measured once for each screen size. 0 means the scene places its own words
  const wordsTop = a => tops[a.k] ??= Math.min(...[...a.el.querySelectorAll(a.k === 'two' ? '.then2' : ':scope>.words,:scope>.stop')].map(e => e.offsetTop), F) % F;
  const pose = a => { const t = clamp((p - a.at) / a.len), s = {...REST, ...a.play(t, tall)}, asp = W / F; let h = Math.max(s.fit, s.wide / asp); s.tx = tall ? 0 : -s.side * h * asp; s.cover = F + 60;
    // on a phone he gets the space above the words, never the space behind them
    if (tall) { const w = wordsTop(a), from = a.k === 'two' ? 200 : 58; if (w) { const room = Math.max(120, w - 14 - from); h = Math.max(s.fit * 1.06 * F / room, s.wide / asp); s.ty -= (.5 - (from + room / 2) / F) * h; if (a.k !== 'two') s.cover = w - 40; } else s.ty -= s.up * h; }
    if (s.spread) s.spread = [s.spread[0], rgb(s.spread[1][+dark])]; else s.spread = null; s.fit = h; s.wide = 0; s.bg = rgb(typeof a.bg === 'function' ? a.bg(t, +dark) : a.bg[+dark]); return s; };
  const words = () => { for (const a of list) { const near = p > a.at - .1 && p < a.at + a.len + .1; if (!near && !a.near) continue; a.near = near;
    for (const b of a.bits) { const i = soft(clamp((p - b.from) / (b.small ? .1 : .24))), o = soft(clamp((b.to - p) / .22)), key = i.toFixed(3) + o.toFixed(3); if (key === b.key) continue; b.key = key; const s = b.e.style;
      if (b.know) { s.setProperty('--a', i.toFixed(3)); s.setProperty('--b', (1 - o).toFixed(3)); s.opacity = (i * Math.min(1, o * 2.5)).toFixed(3); }
      else { s.opacity = (i * o).toFixed(3); if (!b.small) s.transform = i * o === 1 ? 'none' : `translate3d(0,${((1 - i) * 36 - (1 - o) * 28).toFixed(1)}px,0)`; }
      s.visibility = i * o < .002 ? 'hidden' : 'visible'; } } };
  const draw = () => { let i = list.length - 1; while (i && p < list[i].at) i--; const a = list[i], z = a.at + a.len, b = i && p < a.at + EDGE ? list[i - 1] : a, c = b === a && list[i + 1] && p > z - EDGE ? list[i + 1] : a; let s;
    if (b !== c) { const A = pose(b), B = pose(c), u = soft((p - c.at + EDGE) / (EDGE * 2)); s = {...(u < .5 ? A : B)}; for (const n of NUM) s[n] = mix(A[n], B[n], u); s.fit = A.fit * (B.fit / A.fit) ** u; s.bg = A.bg.map((x, n) => mix(x, B.bg[n], u)); } else s = pose(a);
    const m = s.bg; if (a !== shown || !view) { a.el.classList.add('on'); if (shown && shown !== a) shown.el.classList.remove('on'); shown = a; }  if (!view) stage.style.setProperty('--bg', `rgb(${m.map(Math.round)})`);
    const is = m[0] * .3 + m[1] * .59 + m[2] * .11 < 125; if (stage.isNight !== is) stage.classList.toggle('night', stage.isNight = is);
    words(); a.each && a.each(clamp((p - a.at) / a.len)); view && view.go(s); };
  // a spring with no bounce. A mouse wheel moves in big steps, so it gets a longer glide than a finger
  const glide = dt => { const T = matchMedia('(pointer:coarse)').matches ? .1 : .26, w = 2 / T, x = w * dt, e = 1 / (1 + x + .48 * x * x + .235 * x * x * x), d = p - goal, k = (v + w * d) * dt; v = (v - w * k) * e; p = goal + (d + k) * e; if (Math.abs(p - goal) < 1e-5) { p = goal; v = 0; } };
  addEventListener('scroll', () => { read(); if (!view) { p = goal; draw(); } }, {passive: true}); const again = () => { measure(); if (!view) draw(); };
  new ResizeObserver(again).observe(stage); night.addEventListener('change', again); new MutationObserver(again).observe(root, {attributes: true, attributeFilter: ['data-theme']}); document.fonts?.ready.then(again); measure(); p = goal; draw();
  Ollie.load('', n => { if (tell) tell.textContent = n < 1 ? `Bringing him to life, ${Math.round(n * 100)}%` : ''; }, canvas).then(() => { if (tell) tell.textContent = '';
    view = new Ollie.View(canvas, {...opts, film: true, each: (_, dt) => { glide(dt); draw(); }}); window.FILM = {view, get p() { return p; }}; draw(); }).catch(e => { console.warn(e); if (tell) tell.textContent = ''; plain(); });
}};
}

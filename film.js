// The held scenes. The stage stays still while you scroll, and your scrolling plays the film. film-home.js and engineering.js say what happens.
// Without 3D, or when someone prefers less motion, the same words and pictures sit one under another as a plain page.
{
const root = document.documentElement, sec = document.querySelector('.film'), stage = sec.querySelector('.frame'), acts = [...sec.querySelectorAll('.act')];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), part = (t, a, b) => { const u = clamp((t - a) / (b - a)); return u * u * (3 - 2 * u); }, rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const dark = () => root.dataset.theme ? root.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme:dark)').matches;
const plain = () => root.classList.remove('filming');
// each word of a title is its own piece, so a title can rise word by word
if (root.classList.contains('filming')) for (const h of sec.querySelectorAll('h1,h2')) { let n = 0; h.innerHTML = h.textContent.split(' ').map(w => `<span class="w"><i style="--n:${n++}">${w}</i></span>`).join(' '); }
window.Film = {clamp, part, start(PLAY, opts, each) {
  const tell = document.getElementById('load');
  if (!root.classList.contains('filming')) return; if (!window.THREE || !window.WebGLRenderingContext) return plain();
  const list = acts.map(el => ({el, ...PLAY[el.dataset.s], timed: [...el.querySelectorAll('[data-in]')].map(e => [e, +e.dataset.in, +(e.dataset.out || 9)])})), total = list.reduce((a, b) => a + b.len, 0);
  const size = () => { sec.style.height = `calc(${total + 1} * 100lvh)`; }; size();
  let view = null, now = null;
  // where a scene's words begin, measured once for each screen size. 0 means the scene places its own words
  let tops = {}; const fresh = () => { tops = {}; }; addEventListener('resize', fresh); document.fonts?.ready.then(() => { fresh(); move(); });
  const wordsTop = a => { const k = a.el.dataset.s; if (!(k in tops)) { const l = k === 'rooms' ? [] : k === 'two' ? [...a.el.querySelectorAll('.then2')] : [...a.el.querySelectorAll(':scope>.words,:scope>.stop')]; tops[k] = l.length ? Math.min(...l.map(e => e.offsetTop)) : 0; a.el.style.setProperty('--top', tops[k] + 'px'); } return tops[k]; };
  const move = () => { const top = sec.getBoundingClientRect().top, H = (sec.offsetHeight - stage.offsetHeight) / total; let y = clamp(-top / H, 0, total - .0001), i = 0; while (y >= list[i].len) y -= list[i++].len; const a = list[i], t = y / a.len, d = dark() ? 1 : 0, tall = innerWidth < innerHeight * .9;
    list.forEach((b, j) => { const on = j === i && (i === 0 || t > .05) && (t < .94 || j === list.length - 1); b.el.classList.toggle('on', on); for (const [e, from, to] of b.timed) e.classList.toggle('on', j === i && t >= from && t < to); });
    // the colour of the next scene arrives at the end of this one
    const nx = list[i + 1], k = nx ? part(t, .9, 1) : 0, A = rgb(typeof a.bg === 'function' ? a.bg(t, d) : a.bg[d]), B = nx ? rgb(typeof nx.bg === 'function' ? nx.bg(0, d) : nx.bg[d]) : A, c = A.map((v, n) => Math.round(v + (B[n] - v) * k)); stage.style.setProperty('--bg', `rgb(${c})`); const night = (c[0] * .3 + c[1] * .59 + c[2] * .11) < 125; stage.classList.toggle('night', night);
    if (view) { const s = {ring: 'off', mood: 'calm', screen: 'blank', torch: 0, cam: 0, light: 1, yaw: 0, explode: 0, gaze: [0, 0], wide: 2.3, side: .2, up: .17, ...a.play(t, tall)}, asp = innerWidth / stage.offsetHeight; let hh = Math.max(s.fit, s.wide / asp); s.tx = tall ? 0 : -s.side * hh * asp;
      // on a phone he gets the space above the words, never the space behind them
      if (tall) { const F = stage.offsetHeight, w = wordsTop(a), from = a.el.dataset.s === 'two' ? 200 : 58; if (w) { const room = Math.max(120, w - 14 - from); hh = Math.max(s.fit * 1.06 * F / room, s.wide / asp); s.fit = hh; s.ty -= (.5 - (from + room / 2) / F) * hh; } else s.ty -= s.up * hh; }
      view.go(s); }
    each && each(a.el.dataset.s, t, {stage, view, tall, list}); now = a; };
  let due = false; const ask = () => { if (!due) { due = true; requestAnimationFrame(() => { due = false; move(); }); } }; addEventListener('scroll', ask, {passive: true}); addEventListener('resize', ask); matchMedia('(prefers-color-scheme:dark)').addEventListener('change', ask); new MutationObserver(ask).observe(root, {attributes: true, attributeFilter: ['data-theme']}); move();
  Ollie.load('', p => { if (tell) tell.textContent = p < 1 ? `Bringing him to life, ${Math.round(p * 100)}%` : ''; }).then(() => { if (tell) tell.textContent = ''; const at = new THREE.Vector3(0, 2.33, .3);
    view = new Ollie.View(stage.querySelector('canvas'), {...opts, after: v => { const [x, y] = v.where(at); stage.style.setProperty('--fx', (x * 100).toFixed(2) + '%'); stage.style.setProperty('--fy', (y * 100).toFixed(2) + '%'); }}); window.FILM = {view, move}; move(); }).catch(e => { console.warn(e); if (tell) tell.textContent = ''; plain(); });
}};
}

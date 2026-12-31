// The page itself: which Ollie goes where, and what scrolling does to him.
{
const $ = s => document.querySelector(s), cv = n => $(`canvas[data-v=${n}]`), {View, SKINS, clamp, mix, still} = Ollie;

// ---- colours and gallery work before the 3D arrives ----
let picked = 'sandstone', colour = null; try { picked = localStorage.ollieColour in SKINS ? localStorage.ollieColour : picked; } catch {}
const dots = $('.dots'); dots.innerHTML = Object.entries(SKINS).map(([k, [n, c]]) => `<button type="button" role="radio" id="c-${k}" data-c="${k}" aria-label="${n}"><i style="background:${c}"></i></button>`).join('');
const pick = (k, keep) => { picked = k; for (const b of dots.children) { const on = b.dataset.c === k; b.setAttribute('aria-checked', on); b.tabIndex = on ? 0 : -1; } $('.chosen').textContent = SKINS[k][0]; $('.colours').style.setProperty('--c', SKINS[k][1]); if (colour) colour.go({skin: k}); if (keep) try { localStorage.ollieColour = k; } catch {} };
dots.addEventListener('click', e => { const b = e.target.closest('button'); if (b) pick(b.dataset.c, true); });
dots.addEventListener('keydown', e => { const d = {ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1}[e.key]; if (!d) return; e.preventDefault(); const l = [...dots.children], b = l[(l.findIndex(q => q.dataset.c === picked) + d + l.length) % l.length]; b.focus(); pick(b.dataset.c, true); });
pick(picked);

// ---- Guardian mode: which camera sees someone ----
const SEES = {door: 'The doorbell sees them first, before anyone comes in.', kitchen: 'Ollie sees them himself, says hello and asks who it is.', living: 'The living room camera has the best view, so he looks through that.', up: 'He can’t climb stairs. The camera upstairs shows him instead.'};
const spots = $('.spots'), at = k => { $('.plan').dataset.at = k; $('.sees').textContent = SEES[k]; for (const b of spots.children) { const on = b.dataset.at === k; b.setAttribute('aria-checked', on); b.tabIndex = on ? 0 : -1; } };
spots.addEventListener('click', e => { const b = e.target.closest('button'); if (b) at(b.dataset.at); });
spots.addEventListener('keydown', e => { const d = {ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1}[e.key]; if (!d) return; e.preventDefault(); const l = [...spots.children], b = l[(l.findIndex(q => q.tabIndex === 0) + d + l.length) % l.length]; b.focus(); at(b.dataset.at); });
at('door');

const reel = $('#reel'); reel.innerHTML = PHOTOS.map(p => `<button type="button" class="shot" data-p="${p.id}"><span><img src="photos/${p.id}.webp" alt="" loading="lazy" width="1600" height="1200"><em>See in 3D</em></span><b>${p.name}</b><small>${p.text}</small></button>`).join('');
const step = d => { const l = [...reel.children], w = l[1].offsetLeft - l[0].offsetLeft; reel.scrollTo({left: (Math.round(reel.scrollLeft / w) + d) * w, behavior: still ? 'auto' : 'smooth'}); };
$('#prev').onclick = () => step(-1); $('#next').onclick = () => step(1);
reel.addEventListener('keydown', e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); step(e.key === 'ArrowRight' ? 1 : -1); } });

// ---- a picture opened up in 3D ----
const box = $('#look'); let look = null;
const open = p => { if (!Ollie.ready) return; $('#lookname').textContent = p.name; $('#looktext').textContent = p.text; cv('look').setAttribute('aria-label', p.name + ', in 3D. Drag to turn, pinch or scroll to come closer.'); box.showModal(); if (look) look.off = true; look = new View(cv('look').cloneNode(), {...p, drag: 'all'}); cv('look').replaceWith(look.c); look.c.setAttribute('aria-label', p.name + ', in 3D. Drag to turn, pinch or scroll to come closer.'); };
reel.addEventListener('click', e => { const b = e.target.closest('.shot'); if (b) open(PHOTOS.find(p => p.id === b.dataset.p)); });
box.addEventListener('close', () => { if (look) look.off = true; }); $('#shut').onclick = () => box.close();
$('#left').onclick = () => look.turn(-22, 0); $('#right').onclick = () => look.turn(22, 0); $('#closer').onclick = () => look.zoom(.8); $('#further').onclick = () => look.zoom(1.25);
box.addEventListener('keydown', e => { const k = {ArrowLeft: [-8, 0], ArrowRight: [8, 0], ArrowUp: [0, 5], ArrowDown: [0, -5]}[e.key]; if (k && look) { e.preventDefault(); look.turn(...k); } });

// ---- what each part of the story does to him ----
const STORY = {
  turn: {screen: 'home', mood: 'calm', yaw: 0, az: 14, el: 6, fit: 3.7, ty: 1.55, ring: 'off'},
  talk: {screen: 'blank', mood: 'listen', yaw: 0, az: -10, el: 9, fit: 3.7, ty: 1.55, ring: 'breathe', ringColor: '#7fe3ff'},
  cook: {screen: 'cook', mood: 'calm', yaw: -10, az: -10, el: 4, fit: 1.85, ty: 2.28, ring: 'off'},
  timer: {screen: 'timer', mood: 'calm', yaw: 8, az: 12, el: 9, fit: 3.7, ty: 1.55, ring: 'timer', ringColor: '#ffb45c'},
  music: {screen: 'music', mood: 'calm', yaw: 12, az: 14, el: 4, fit: 1.85, ty: 2.28, ring: 'off'},
  job: {screen: 'job', mood: 'calm', yaw: -14, az: -8, el: 6, fit: 2.5, ty: 2.02, ring: 'turn', ringColor: '#ffb45c'},
  far: {screen: 'far', mood: 'calm', yaw: 0, az: 8, el: 5, fit: 5.6, ty: 1.6, ring: 'off'}};
const OPEN = {
  whole: {explode: 0, fit: 4, ty: 1.5, az: 24, el: 8, yaw: 0}, face: {explode: 1, fit: 3, wide: 2.7, ty: 5.62, az: 52, el: 6, yaw: 0}, brain: {explode: 1, fit: 1.25, wide: 1.45, ty: 3.52, az: 28, el: 30, yaw: 0},
  neck: {explode: 1, fit: 1.2, wide: 1.25, ty: 3.2, az: 60, el: 10, yaw: 0}, voice: {explode: 1, fit: 2, wide: 2.7, ty: .62, az: 40, el: 12, yaw: 0}, base: {explode: 1, fit: 2, wide: 2.3, ty: -.38, az: 28, el: 26, yaw: 0}};
const follow = (sec, view, map) => { const L = [...document.querySelectorAll(sec + ' article')]; let was = ''; return () => { const mid = innerHeight * (innerWidth < 761 ? .78 : .55); let b = L[0]; for (const a of L) if (a.getBoundingClientRect().top < mid) b = a; const k = b.dataset.s; if (k !== was) { was = k; view.go(map[k]); for (const a of L) a.classList.toggle('on', a === b); } if (k === 'turn') { const r = b.getBoundingClientRect(), u = clamp((innerHeight * .75 - r.top) / r.height, 0, 1); view.go({yaw: Math.sin(u * Math.PI * 1.5) * 52}); } }; };

const tell = $('#load');
try {
  if (!window.WebGLRenderingContext) throw Error('no 3D here');
  Ollie.load('', p => { tell.textContent = p < 1 ? `Bringing him to life, ${Math.round(p * 100)}%` : ''; }).then(() => { tell.textContent = '';
    const h = new View(cv('hero'), {skin: 'bone', screen: 'blank', yaw: still ? 0 : -46, mood: still ? 'calm' : 'sleepy', light: still ? 1 : .5, az: -14, el: 7, fit: 3.75, wide: 2.1, ty: 1.5});
    // he wakes up, looks round the room, finds you and is glad. Tap him and he answers
    let acts = []; const act = L => { acts.forEach(clearTimeout); acts = L.map(([t, o]) => setTimeout(() => h.go(o), t)); };
    if (!still) { act([[700, {mood: 'wonder', light: 1, ring: 'breathe', ringColor: '#7fe3ff'}], [1500, {yaw: 30, mood: 'calm'}], [2700, {yaw: 0}], [3300, {mood: 'happy'}], [5200, {mood: 'calm', ring: 'off'}]]); let way = 1; h.c.addEventListener('click', () => { way = -way; act([[0, {mood: 'happy', yaw: 16 * way, ring: 'breathe', ringColor: '#7fe3ff'}], [260, {yaw: -12 * way}], [560, {yaw: 0}], [2000, {mood: 'calm', ring: 'off'}]]); }); }
    const s = new View(cv('story'), {skin: 'bone', ...STORY.turn}), i = new View(cv('inside'), {skin: 'sandstone', screen: 'blank', ...OPEN.whole}), g = new View(cv('guard'), {skin: 'bone', screen: 'guarding', light: .3, yaw: 0, az: 10, el: 6, fit: 3.7, wide: 2, ty: 1.55, look: {keyColor: '#9fc0e6', sky: '#9fb8d8'}});
    const loud = new View(cv('sound'), {skin: 'violet', screen: 'music', yaw: 0, az: 0, el: 3, fit: 3.7, wide: 2.1, ty: 1.55, ring: 'breathe', ringColor: '#ffd9a8'});
    colour = new View(cv('colour'), {skin: picked, screen: 'home', az: -18, el: 8, fit: 3.8, wide: 2.1, ty: 1.5, drag: true});
    const moves = [follow('.story', s, STORY), follow('.inside', i, OPEN), () => { const r = $('.guard').getBoundingClientRect(), u = clamp((-r.top) / innerHeight, 0, 1), t = clamp((u - .12) / .4, 0, 1); $('.guard').style.setProperty('--t', t.toFixed(3)); g.go({torch: t, cam: t, screen: t > .35 ? 'pin' : 'guarding', yaw: mix(-34, 6, t), light: mix(.3, .5, t)}); }];
    let due = false; const move = () => { due = false; moves.forEach(f => f()); }; addEventListener('scroll', () => { if (!due) { due = true; requestAnimationFrame(move); } }, {passive: true}); addEventListener('resize', move); move();
    window.SITE = {h, s, i, g, colour, move};
  }).catch(e => { console.warn(e); tell.textContent = ''; document.body.classList.add('flat'); });
} catch (e) { console.warn(e); tell.textContent = ''; document.body.classList.add('flat'); }
}

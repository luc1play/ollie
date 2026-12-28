// Try him in any colour, room and mood. Nothing here is sent anywhere.
{
const $ = i => document.getElementById(i), {View, SKINS} = Ollie, P = id => PHOTOS.find(p => p.id === id);
const day = {key: [-6, 8, 7], power: 1.9, dome: 1.3};
const ROOMS = {studio: ['Studio', 'plain', {fit: 3.7, wide: 2.2, ty: 1.5, az: -16, el: 7}, null, 'on his own'], kitchen: ['Kitchen', 'kitchen', {fit: 4, wide: 3.5, ty: 1.6, az: 12, el: 8}, P('kitchen').look, 'in the kitchen'], bedroom: ['Bedroom', 'bedroom', {fit: 3.9, wide: 3.5, ty: 1.55, az: 8, el: 7}, P('bedroom').look, 'by the bed'], living: ['Living room', 'living', {fit: 3.9, wide: 3.5, ty: 1.56, az: -10, el: 6}, P('living').look, 'in the living room'], hall: ['Hall', 'hall', {fit: 4, wide: 3.5, ty: 1.58, az: 16, el: 8}, {...day, keyPower: .8}, 'in the hall']};
const FACES = {blank: ['Just his eyes', 'just looking about'], home: ['Home', 'showing his home screen'], clock: ['Clock', 'showing the time'], weather: ['Weather', 'showing the weather'], timer: ['Timer', 'running a timer'], music: ['Music', 'playing something'], cook: ['Recipe', 'reading a recipe'], alarm: ['Alarm', 'set to wake you'], list: ['List', 'keeping your list'], calendar: ['Calendar', 'showing your day'], lamp: ['Lamp', 'dimming a lamp'], pin: ['Guardian', 'keeping watch']};
const RINGS = {off: ['Off', {ring: 'off'}, 'His light is off, which is how it is most of the time.'], listen: ['Listening', {ring: 'breathe', ringColor: '#7fe3ff', mood: 'listen'}, 'Blue means he’s listening.'], rec: ['Recording', {ring: 'breathe', ringColor: '#5fe39a'}, 'Pulsing green means pictures or sound are being kept or sent.'], priv: ['Privacy', {ring: 'on', ringColor: '#ff4a3d'}, 'Red means privacy mode. Only his own screen can turn it off.'], warm: ['Timer', {ring: 'timer', ringColor: '#ffb45c'}, 'The light runs down with your timer.']};
let s = {skin: 'sage', room: 'kitchen', screen: 'home', ring: 'off'}, view = null;
try { const k = JSON.parse(localStorage.ollieMine || '{}'); for (const [n, m] of [['skin', SKINS], ['room', ROOMS], ['screen', FACES], ['ring', RINGS]]) if (k[n] in m) s[n] = k[n]; if (!k.skin && localStorage.ollieColour in SKINS) s.skin = localStorage.ollieColour; } catch {}
const radios = (el, m, key, html) => { el.innerHTML = Object.entries(m).map(([k, v]) => `<button type="button" role="radio" data-k="${k}" ${html ? `aria-label="${v[0]}"` : ''}>${html ? html(k, v) : v[0]}</button>`).join('');
  el.addEventListener('click', e => { const b = e.target.closest('button'); if (b) put({[key]: b.dataset.k}); });
  el.addEventListener('keydown', e => { const d = {ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1}[e.key]; if (!d) return; e.preventDefault(); const l = [...el.children], b = l[(l.findIndex(q => q.dataset.k === s[key]) + d + l.length) % l.length]; put({[key]: b.dataset.k}); b.focus(); }); };
const dots = document.querySelector('.dots');
radios(dots, SKINS, 'skin', (k, v) => `<i style="background:${v[1]}"></i>`); radios($('room'), ROOMS, 'room'); radios($('screen'), FACES, 'screen'); radios($('ring'), RINGS, 'ring');
const WALL = [['counter', 'On the counter'], ['nightstand', 'By the bed'], ['shelf', 'On the shelf'], ['hall', 'In the hall']], TO = {counter: 'kitchen', nightstand: 'bedroom', shelf: 'living', hall: 'hall'};
$('wall').innerHTML = WALL.map(([k, t]) => `<button type="button" data-r="${TO[k]}" data-w="${k}" aria-label="${t}. Try this room"><img alt="" width="960" height="640" loading="lazy"><b>${t}</b></button>`).join('');
const up = () => document.getElementById('try').scrollIntoView();
$('wall').onclick = e => { const b = e.target.closest('button'); if (b) { put({room: b.dataset.r}); up(); } };
const oval = (cx, cy) => { let d = ''; for (let i = 0; i < 48; i++) { const a = i / 24 * Math.PI, c = Math.cos(a), q = Math.sin(a), e = 2 / 2.55; d += (i ? 'L' : 'M') + (cx + 9 * Math.sign(c) * Math.abs(c) ** e).toFixed(2) + ' ' + (cy + 12.75 * Math.sign(q) * Math.abs(q) ** e).toFixed(2); } return d + 'Z'; };
$('six').innerHTML = Object.entries(SKINS).map(([k, [n, c]]) => `<button type="button" data-k="${k}" style="--s:color-mix(in srgb,${c} 60%,#fff)"><svg viewBox="0 0 130 130" aria-hidden="true"><circle cx="65" cy="65" r="64" fill="${c}"/><circle cx="65" cy="65" r="51" fill="#05080a"/><path d="${oval(48.5, 65)}${oval(81.5, 65)}" fill="#e8fbff"/></svg>${n}</button>`).join('');
$('six').onclick = e => { const b = e.target.closest('button'); if (b) { put({skin: b.dataset.k}); } };
const SHOW = ['home', 'clock', 'weather', 'timer', 'music', 'cook', 'alarm', 'list'];
$('faces').innerHTML = SHOW.map(k => `<button type="button" data-k="${k}"><canvas width="480" height="480"></canvas>${FACES[k][0]}</button>`).join('');
$('faces').onclick = e => { const b = e.target.closest('button'); if (b) { put({screen: b.dataset.k}); up(); } };
function put(o) {
  Object.assign(s, o); for (const [el, k] of [[dots, 'skin'], [$('room'), 'room'], [$('screen'), 'screen'], [$('ring'), 'ring']]) for (const b of el.children) { const on = b.dataset.k === s[k]; b.setAttribute('aria-checked', on); b.tabIndex = on ? 0 : -1; }
  document.body.style.setProperty('--c', SKINS[s.skin][1]); document.querySelector('.try').style.setProperty('--c', SKINS[s.skin][1]); $('cname').textContent = SKINS[s.skin][0];
  for (const b of $('six').children) b.setAttribute('aria-pressed', b.dataset.k === s.skin);
  $('ptitle').textContent = SKINS[s.skin][0] + ' around the house'; for (const b of $('wall').children) { const i = b.firstChild, u = `photos/home/${b.dataset.w}-${s.skin}.webp`; if (i.getAttribute('src') !== u) i.src = u; }
  $('say').textContent = `${SKINS[s.skin][0]}, ${ROOMS[s.room][4]}, ${FACES[s.screen][1]}. ${RINGS[s.ring][2]}`;
  if (view) { const r = ROOMS[s.room]; if (o.room) view.drag = [0, 0]; view.o.set = r[1]; view.o.look = r[3] || {}; view.go({skin: s.skin, screen: s.screen, mood: 'calm', ring: 'off', torch: 0, ...r[2], ...RINGS[s.ring][1]}); }
  try { localStorage.ollieMine = JSON.stringify(s); localStorage.ollieColour = s.skin; } catch {}
}
$('mix').onclick = () => { const any = (m, k) => { const l = Object.keys(m).filter(q => q !== s[k]); return l[Math.random() * l.length | 0]; }; put({skin: any(SKINS, 'skin'), room: any(ROOMS, 'room'), screen: any(FACES, 'screen')}); };
put({});
const tell = $('load');
if (window.THREE) Ollie.load('', p => { tell.textContent = p < 1 ? `Bringing him to life, ${Math.round(p * 100)}%` : ''; }).then(() => {
  tell.textContent = ''; view = new View(document.querySelector('canvas[data-v=try]'), {skin: s.skin, screen: s.screen, drag: true, limit: 60, ...ROOMS[s.room][2], set: ROOMS[s.room][1], look: ROOMS[s.room][3] || {}}); put({}); window.TRY = view;
  for (const b of $('faces').children) Ollie.face(b.firstChild, b.dataset.k);
}).catch(e => { console.warn(e); tell.textContent = 'The 3D didn’t load here, but the pictures below follow your colour.'; });
}

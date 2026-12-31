// Try him in any colour and room. Nothing here is sent anywhere.
{
const $ = i => document.getElementById(i), {View, SKINS} = Ollie, P = id => PHOTOS.find(p => p.id === id);
const day = {key: [-6, 8, 7], power: 1.9, dome: 1.3};
const ROOMS = {studio: ['Studio', 'plain', {fit: 3.7, wide: 2.2, ty: 1.5, az: -16, el: 7}, null, 'on his own'], kitchen: ['Kitchen', 'kitchen', {fit: 4, wide: 3.5, ty: 1.6, az: 12, el: 8}, P('kitchen').look, 'in the kitchen'], bedroom: ['Bedroom', 'bedroom', {fit: 3.9, wide: 3.5, ty: 1.55, az: 8, el: 7}, P('bedroom').look, 'by the bed'], living: ['Living room', 'living', {fit: 3.9, wide: 3.5, ty: 1.56, az: -10, el: 6}, P('living').look, 'in the living room'], hall: ['Hall', 'hall', {fit: 4, wide: 3.5, ty: 1.58, az: 16, el: 8}, {...day, keyPower: .8}, 'in the hall']};
let s = {skin: 'eucalyptus', room: 'kitchen', screen: 'home'}, view = null;
try { const k = JSON.parse(localStorage.ollieMine || '{}'); for (const [n, m] of [['skin', SKINS], ['room', ROOMS]]) if (k[n] in m) s[n] = k[n]; if (!k.skin && localStorage.ollieColour in SKINS) s.skin = localStorage.ollieColour; } catch {}
const radios = (el, m, key, html) => { el.innerHTML = Object.entries(m).map(([k, v]) => `<button type="button" role="radio" data-k="${k}" ${html ? `aria-label="${v[0]}"` : ''}>${html ? html(k, v) : v[0]}</button>`).join('');
  el.addEventListener('click', e => { const b = e.target.closest('button'); if (b) put({[key]: b.dataset.k}); });
  el.addEventListener('keydown', e => { const d = {ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1}[e.key]; if (!d) return; e.preventDefault(); const l = [...el.children], b = l[(l.findIndex(q => q.dataset.k === s[key]) + d + l.length) % l.length]; put({[key]: b.dataset.k}); b.focus(); }); };
const dots = document.querySelector('.dots');
radios(dots, SKINS, 'skin', (k, v) => `<i style="background:${v[1]}"></i>`); radios($('room'), ROOMS, 'room');
function put(o) {
  Object.assign(s, o); for (const [el, k] of [[dots, 'skin'], [$('room'), 'room']]) for (const b of el.children) { const on = b.dataset.k === s[k]; b.setAttribute('aria-checked', on); b.tabIndex = on ? 0 : -1; }
  document.body.style.setProperty('--c', SKINS[s.skin][1]); document.querySelector('.try').style.setProperty('--c', SKINS[s.skin][1]); $('cname').textContent = SKINS[s.skin][0];
  if (view) { const r = ROOMS[s.room]; if (o.room) view.drag = [0, 0]; view.o.set = r[1]; view.o.look = r[3] || {}; view.go({skin: s.skin, screen: s.screen, mood: 'calm', ring: 'off', torch: 0, ...r[2]}); }
  try { localStorage.ollieMine = JSON.stringify(s); localStorage.ollieColour = s.skin; } catch {}
}
put({});
const tell = $('load');
if (window.THREE) Ollie.load('', p => { tell.textContent = p < 1 ? `Bringing him to life, ${Math.round(p * 100)}%` : ''; }).then(() => {
  tell.textContent = ''; view = new View(document.querySelector('canvas[data-v=try]'), {skin: s.skin, screen: s.screen, drag: true, limit: 60, ...ROOMS[s.room][2], set: ROOMS[s.room][1], look: ROOMS[s.room][3] || {}}); put({}); window.TRY = view;
}).catch(e => { console.warn(e); tell.textContent = 'The 3D didn’t load here.'; });
}

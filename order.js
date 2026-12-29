{
const $ = i => document.getElementById(i), SKINS = {pebble: ['Pebble', '#cdcac6'], mist: ['Mist', '#9fd4d7'], lavender: ['Lavender', '#b3a5d6'], sage: ['Sage', '#a3b88f'], sand: ['Sand', '#d9c3a0'], terracotta: ['Terracotta', '#dd9a7c']}; let skin = 'pebble';
try { if (localStorage.ollieColour in SKINS) skin = localStorage.ollieColour; } catch {}
const dots = document.querySelector('.dots'); dots.innerHTML = Object.entries(SKINS).map(([k, [n, c]]) => `<button type="button" role="radio" data-k="${k}" aria-label="${n}"><i style="background:${c}"></i></button>`).join('');
const show = () => { for (const [el, v] of [[dots, skin]]) for (const b of el.children) { const on = b.dataset.k === v; b.setAttribute('aria-checked', on); b.tabIndex = on ? 0 : -1; }
  $('cname').textContent = SKINS[skin][0]; document.body.style.setProperty('--c', SKINS[skin][1]); $('flat').src = `photos/home/counter-${skin}.webp`; $('flat').alt = `Ollie in ${SKINS[skin][0]}, on a kitchen counter`; const u = SHOP.ollie(skin), a = $('pay'); $('price').textContent = SHOP.isFamily ? `CA$${SHOP.price.toLocaleString('en-CA')}, tax included` : SHOP.price ? `CA$${SHOP.price.toLocaleString('en-CA')}, before tax and delivery` : 'His price will be here before ordering opens for everyone.';
  if (u) { a.href = u; a.removeAttribute('aria-disabled'); a.textContent = `Order in ${SKINS[skin][0]}`; } else { a.removeAttribute('href'); a.setAttribute('aria-disabled', true); a.textContent = 'Open for family only'; }
  $('why').textContent = u ? `You’ll pay on Square’s page${SHOP.isFamily ? ', once' : ''}.` : 'Everyone else can order once he has passed his safety testing.'; try { localStorage.ollieColour = skin; } catch {} };
for (const [el, set] of [[dots, k => skin = k]]) { el.onclick = e => { const b = e.target.closest('button'); if (b) { set(b.dataset.k); show(); } }; el.onkeydown = e => { const d = {ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1}[e.key]; if (!d) return; e.preventDefault(); const l = [...el.children], b = l[(l.findIndex(q => q.tabIndex === 0) + d + l.length) % l.length]; set(b.dataset.k); show(); b.focus(); }; }
show(); SHOP.ready.then(ok => ok && show());
}

{
const $ = i => document.getElementById(i), SELF = ['#8fa8a1', 'He does this by himself. No plan needed.'], QUICK = ['#7fe3ff', 'OllieAI, one quick question.'], BIG = ['#f6c95f', 'OllieAI, one bigger job.'], WEB = ['#ff9477', 'OllieAI+, one bigger job in his own web browser.'];
const Q = [['Set a pasta timer', 'Eleven minutes, starting now.', SELF], ['Do I need a coat?', 'Yes. It’s 2 degrees, with snow later.', SELF], ['Can I swap butter for oil?', 'Yes. Use about three quarters as much oil as butter.', QUICK], ['What can I cook with leeks?', 'A leek and potato soup, ready in half an hour. Shall I read you the steps?', BIG], ['Find a table for four on Friday', 'I’m on it. I’ll tell you when I have some choices.', WEB]];
$('asks').innerHTML = Q.map((q, i) => `<button type="button" data-i="${i}">${q[0]}</button>`).join('');
let view = null; const pop = e => { e.classList.remove('pop'); void e.offsetWidth; e.classList.add('pop'); };
const show = i => { const [q, a, w] = Q[i]; $('q').textContent = q; $('a').textContent = a; $('who').textContent = w[1]; $('dot').style.background = w[0]; pop($('a')); for (const b of $('asks').children) b.setAttribute('aria-pressed', b.dataset.i === String(i)); };
$('asks').onclick = e => { const b = e.target.closest('button'); if (b) show(+b.dataset.i); }; show(2);
// only the digits that changed roll
const per = document.querySelector('.per'); let p = 'm'; try { p = localStorage.ollieYearly === '1' ? 'y' : 'm'; } catch {}
const price = first => { for (const b of per.children) { const on = b.dataset.p === p; b.setAttribute('aria-checked', on); b.tabIndex = on ? 0 : -1; }
  for (const b of document.querySelectorAll('.price b[data-m]')) { const t = 'CA$' + b.dataset[p], was = b.dataset.was || ''; b.setAttribute('aria-label', t); b.innerHTML = [...t].map((c, i) => `<i aria-hidden="true"${!first && was[i] !== c ? ' class="go2"' : ''}>${c}</i>`).join(''); b.dataset.was = t; b.nextElementSibling.textContent = p === 'm' ? 'a month' : 'a year'; }
  for (const a of document.querySelectorAll('[data-plan]')) { const u = SHOP.sub(a.dataset.plan, p); u ? (a.href = u, a.removeAttribute('aria-disabled'), a.textContent = 'Start with Square') : (a.removeAttribute('href'), a.setAttribute('aria-disabled', true), a.textContent = 'Not open yet'); } };
const pick = k => { p = k; price(); try { localStorage.ollieYearly = k === 'y' ? '1' : '0'; } catch {} };
per.onclick = e => { const b = e.target.closest('button'); if (b && b.dataset.p !== p) pick(b.dataset.p); };
per.onkeydown = e => { if (/^Arrow/.test(e.key)) { e.preventDefault(); pick(p === 'm' ? 'y' : 'm'); per.querySelector('[aria-checked=true]').focus(); } };
price(true); SHOP.ready.then(ok => ok && price());
let skin = 'pebble'; try { if (localStorage.ollieColour in Ollie.SKINS) skin = localStorage.ollieColour; } catch {}
if (window.THREE) Ollie.load('').then(() => { view = new Ollie.View(document.querySelector('canvas[data-v=ai]'), {skin, screen: 'blank', mood: 'listen', ring: 'breathe', ringColor: '#7fe3ff', az: -14, el: 8, fit: 3.7, wide: 2.1, ty: 1.5, drag: true}); }).catch(() => document.body.classList.add('flat')); else document.body.classList.add('flat');
}

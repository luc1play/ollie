// How the pages move. Pictures open from a circle like his face, numbers roll one digit at a time, and he shows things himself once, until you take over.
if (!matchMedia('(prefers-reduced-motion:reduce)').matches && 'IntersectionObserver' in window && Element.prototype.animate) {
const $ = s => document.querySelector(s), all = s => [...document.querySelectorAll(s)], root = document.documentElement, soft = 'cubic-bezier(.2,1,.3,1)', spring = 'cubic-bezier(.25,1.35,.4,1)', nap = ms => new Promise(r => setTimeout(r, ms));
root.classList.add('move');
const play = (el, frames, delay = 0, duration = 750, easing = soft) => el.animate(frames, {delay, duration, easing, fill: 'backwards'});

// ---- the moves ----
const up = (el, d) => play(el, [{opacity: 0, transform: 'translateY(44px)'}, {opacity: 1, transform: 'none'}], d);
const title = (el, d) => play(el, [{clipPath: 'inset(0 0 100% 0)', transform: 'translateY(70%)'}, {clipPath: 'inset(-10% -5% -25% -5%)', transform: 'none'}], d, 850);
const pop = (el, d) => play(el, [{opacity: 0, transform: 'scale(.3)'}, {opacity: 1, transform: 'none'}], d, 700, spring);
const side = (el, d) => play(el, [{opacity: 0, transform: 'translateX(160px)'}, {opacity: 1, transform: 'none'}], d, 900);
const say = (el, d) => play(el, [{opacity: 0, transform: 'scale(.82)', transformOrigin: '0 0'}, {opacity: 1, transform: 'none', transformOrigin: '0 0'}], d + 320, 600, spring);
const open = async (el, d) => { if (el.decode && !el.complete) { el.classList.add('wait'); await Promise.race([el.decode().catch(() => {}), nap(1500)]); el.classList.remove('wait'); } play(el, [{clipPath: 'circle(8% at 50% 50%)', transform: 'scale(.86)'}, {clipPath: 'circle(72% at 50% 50%)', transform: 'none'}], d, 1100, 'cubic-bezier(.3,.9,.3,1)'); };
// a number rolls into place, one digit after another, then turns back into plain text
const roll = (el, d = 0) => { if (el.children.length || !/\d/.test(el.textContent)) return; const text = el.textContent, cs = getComputedStyle(el), lh = parseFloat(cs.lineHeight) || el.offsetHeight; let n = 0, last; const keep = document.createElement('o-n'); keep.className = 'skip'; keep.textContent = text; const show = document.createElement('o-n'); show.setAttribute('aria-hidden', 'true');
  for (const c of text) { if (!/\d/.test(c)) { show.append(c); continue; } const a = document.createElement('i'), b = document.createElement('i'); a.className = 'rl'; a.style.height = lh + 'px'; b.textContent = '0\n1\n2\n3\n4\n5\n6\n7\n8\n9'; b.style.lineHeight = lh + 'px'; b.style.transform = `translateY(${-c * lh}px)`; a.append(b); show.append(a); last = play(b, [{transform: `translateY(${lh}px)`}, {transform: `translateY(${-c * lh}px)`}], d + n++ * 70, 1100); }
  el.replaceChildren(keep, show); last.finished.catch(() => {}).then(() => { el.textContent = text; }); };

// ---- when something comes into view, it moves once ----
const jobs = new Map(), io = new IntersectionObserver(es => { let n = 0; for (const e of es) { const past = e.boundingClientRect.bottom < 0; if (!e.isIntersecting && !past) continue; const j = jobs.get(e.target); io.unobserve(e.target); jobs.delete(e.target); if (!j) continue; j.hide.forEach(h => h.classList.remove('wait')); if (!past) j.go(Math.min(n++, 7) * 80); } }, {rootMargin: '0px 0px -12% 0px'});
const when = (el, go, hide = [el]) => { if (jobs.has(el)) return; hide.forEach(h => h.classList.add('wait')); jobs.set(el, {go, hide}); io.observe(el); };
const each = (sel, move) => all(sel).forEach(el => { if (!el.closest('.film,.steps,.pin,.hero,.apart,.top,.buy,.try,dialog')) when(el, d => move(el, d)); });

all('.joins li').forEach(li => { const [a, b] = li.querySelectorAll('.know span'), t = li.querySelector('.then'); when(li, d => { play(a, [{opacity: 0, transform: 'translateX(-90px)'}, {opacity: 1, transform: 'none'}], d, 700, spring); play(b, [{opacity: 0, transform: 'translateX(90px)'}, {opacity: 1, transform: 'none'}], d, 700, spring); say(t, d + 300); }, [a, b, t]); });
all('.changed li').forEach(li => when(li, d => { up(li, d); const [a, b] = li.querySelectorAll('.ba>*'); if (b) { play(a, [{opacity: 0}, {opacity: 1}], d + 200, 400); play(b, [{opacity: 0, transform: 'scale(.6)', transformOrigin: '0 100%'}, {opacity: 1, transform: 'none', transformOrigin: '0 100%'}], d + 650, 600, spring); roll(b, d + 650); } }));
all('.made dl>div,.counts dl>div').forEach(r => when(r, d => { up(r, d); const n = r.querySelector('dt'); if (n) roll(n, d); }));
each('main section h2', title);
each('.says2 dd', say);
each('.rounds img,.dots button,.faces>*,.swatches>*', pop);
each('.rooms img,.three img,.think img,.kin img,.last img,.big img,.wall img', open);
const reel = $('.reel'); if (reel) when(reel, d => [...reel.children].forEach((s, i) => i < 4 && side(s, d + i * 110)), [...reel.children]);
each('.says2 dt,.head2 p,.head p,.words>:not(h2,.dots,.stage,.skip,input),.rooms h3,.rooms p,.ways>div,.quietly>div,.helps>div,.grid>div,.facts>div,.facts2 dl>div,.parts>div,.trio>*,.two>div,.two2>div,.four>div,.three h3,.three p,.how li,.outside li,.helper li,.start li,.end>:not(h2),.next .row,.chat', up);

// ---- things that follow the scrolling ----
const phones = all('.shots img'), hero = $('.hero'); let due = false;
const move = () => { due = false; if (phones.length) { const r = phones[0].parentElement.getBoundingClientRect(), t = Math.max(0, Math.min(1.2, (r.top - innerHeight * .18) / (innerHeight * .8))); phones.forEach((p, i) => { p.style.translate = `0 ${(t * [70, 170, 280][i % 3]).toFixed(1)}px`; }); }
  const h = window.SITE?.h; if (hero && h) { const p = Math.max(0, Math.min(1, scrollY / hero.offsetHeight)); if (p < 1) h.go({el: 7 + p * 16, az: -14 + p * 30, gaze: p > .04 ? [0, Math.min(.9, p * 2)] : [0, 0]}); } };
const pair = $('.pair'); if (pair) { const wipe = () => { const r = pair.getBoundingClientRect(); pair.style.setProperty('--x', (100 - 88 * Math.max(0, Math.min(1, (innerHeight * .82 - r.top) / (innerHeight * .62)))).toFixed(1) + '%'); }; addEventListener('scroll', wipe, {passive: true}); wipe(); }
addEventListener('scroll', () => { if (!due) { due = true; requestAnimationFrame(move); } }, {passive: true}); addEventListener('resize', move); move();

// ---- he shows it himself, once, until you touch it ----
const show = (box, steps, every, first = 700) => { if (!box) return; let i = 0, timer = 0, mine = false; const live = [...box.querySelectorAll('[aria-live]')]; live.forEach(l => l.setAttribute('aria-live', 'off')); const end = () => { if (mine) return; mine = true; clearTimeout(timer); o.disconnect(); live.forEach(l => l.setAttribute('aria-live', 'polite')); };
  const next = () => { if (mine) return; if (i >= steps.length) return end(); steps[i++](); timer = setTimeout(next, every); }; for (const e of ['pointerdown', 'keydown']) box.addEventListener(e, end, {capture: true});
  const o = new IntersectionObserver(e => { clearTimeout(timer); if (e.at(-1).isIntersecting) timer = setTimeout(next, first); }, {rootMargin: '-35% 0px -35% 0px'}); o.observe(box); };
const hour = $('#hour'); if (hour) show($('#day'), [1, 2, 3, 4, 5, 6, 7, 8].map(v => () => { hour.value = v; hour.dispatchEvent(new Event('input')); for (const k of ['#when', '#line', '#whyday']) up($(k), 0); }), 2600, 1800);
const spots = $('.spots'); if (spots) show($('.house'), [...spots.children, spots.children[0]].slice(1).map(b => () => b.click()), 2200);
const asks = $('#asks'); if (asks) { const s = asks.closest('section'), w = document.createElement('div'); w.className = 'hold2'; s.before(w); w.append(s); let was = -1; const turn = () => { const r = w.getBoundingClientRect(), i = Math.max(0, Math.min(4, Math.floor(-r.top / (w.offsetHeight - innerHeight) * 5))); if (i !== was) { was = i; asks.children[i].click(); const [q, a, o] = ['#q', '#a', '.who'].map($); up(q, 0); say(a, 200); up(o, 700); } }; addEventListener('scroll', turn, {passive: true}); turn(); }
const paint = $('#colours'); if (paint) { const look = k => { window.SITE?.colour?.go({skin: k}); paint.style.setProperty('--c', Ollie.SKINS[k][1]); }; const chosen = () => paint.querySelector('[aria-checked=true]')?.dataset.c || 'mist'; const go = Object.keys(window.Ollie?.SKINS || {}); show(paint, [...go.map(k => () => look(k)), () => look(chosen())], 520, 300); }

// ---- the engineering page: he comes apart, and turns his head for you ----
show($('.turn'), [() => $('#t-old').click(), () => $('#t-new').click()], 3400);
const heat = $('.quiet svg'); if (heat) when(heat, () => { play(heat.querySelector('.fl'), [{transform: 'scaleX(0)', transformOrigin: '20px 0'}, {transform: 'none', transformOrigin: '20px 0'}], 0, 1600); [...heat.querySelectorAll('text')].forEach((t, i) => play(t, [{opacity: 0}, {opacity: 1}], 500 + i * 130, 500)); });

// ---- the order page: a new colour opens from a circle ----
const flat = $('#flat'); if (flat) flat.addEventListener('load', () => open(flat, 0));
addEventListener('load', move);
}

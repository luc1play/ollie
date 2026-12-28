// The menu, on every page. It stays at the bottom, and only the place you are at shows its name, like in the app.
{
const at = location.pathname.split('/').pop() || 'index.html', here = /explore/.test(at) ? 'explore' : /ollieai/.test(at) ? 'ai' : /engineering/.test(at) ? 'made' : /order/.test(at) ? 'order' : 'index';
const M = [['top', 'Ollie', 'index.html', '<path d="M4 11.5 12 4.500l8 7V19a1.500 1.500 0 0 1-1.500 1.500h-13A1.500 1.500 0 0 1 4 19z"/>'], ['guard', 'Guardian', 'index.html#guard', '<path d="M12 3.500 19.500 6v5.500c0 4.500-3 7.700-7.500 9-4.500-1.300-7.500-4.500-7.500-9V6z"/>'], ['made', 'Inside', 'engineering.html', '<path d="M12 3.500 19.500 7.800v8.400L12 20.500l-7.500-4.300V7.800z"/><path d="M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z"/>'], ['explore', 'Explore', 'explore.html', '<path d="M12 3.500a8.500 8.500 0 1 0 0 17c1.500 0 2-1 1.600-2.100-.5-1.500.4-2.900 2-2.900h1.900c1.800 0 3-1.300 3-3.300 0-4.800-3.800-8.700-8.500-8.700z"/><path d="M7.500 12h.01M10 8h.01M14.500 7.800h.01"/>'], ['ai', 'OllieAI', 'ollieai.html', '<path d="M12 4.500c-5 0-8.500 3-8.500 7 0 2.300 1.200 4.200 3 5.500l-.7 3.500 4-2c.7.150 1.400.2 2.200.2 5 0 8.500-3.200 8.500-7.200s-3.500-7-8.500-7z"/>'], ['order', 'Order', 'order.html', '<path d="M5 8.500h14l-1 11.500H6z"/><path d="M9 8.500V7a3 3 0 0 1 6 0v1.500"/>']];
const n = document.createElement('nav'); n.className = 'pill'; n.setAttribute('aria-label', 'Menu');
n.innerHTML = M.map(([k, t, h, d]) => `<a href="${here === 'index' && h.startsWith('index') ? '#' + k : h}" data-k="${k}" aria-label="${t}"><svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg><span><b>${t}</b></span></a>`).join('');
document.body.append(n);
let was = ''; const set = k => { if (k === was) return; was = k; for (const a of n.children) a.dataset.k === k ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); };
if (here !== 'index') set(here); else {
  const L = ['top', 'rooms', 'guard', 'colours', 'ai', 'app', 'made', 'together', 'last'].map(i => document.getElementById(i)).filter(Boolean), as = {rooms: 'top', colours: 'explore', app: 'top', together: 'top', last: 'order'};
  const see = () => { let k = 'top'; for (const s of L) if (s.id !== 'top' && s.getBoundingClientRect().top < innerHeight * .5) k = s.id; set(as[k] || k); }; addEventListener('scroll', see, {passive: true}); addEventListener('resize', see); see(); }
}

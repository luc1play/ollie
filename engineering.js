{
let skin = 'pebble'; if (window.Ollie) try { if (localStorage.ollieColour in Ollie.SKINS) skin = localStorage.ollieColour; } catch {}
// he comes apart as you scroll, then the camera visits one part at a time and waits there
const mix = (a, b, t) => a + (b - a) * t, WHOLE = {explode: 0, fit: 3.9, wide: 2.8, ty: 1.5, az: 26, el: 8, side: .2, up: .2}, OUT = {explode: 1, fit: 9.4, wide: 3, ty: 2.75, az: 40, el: 8, side: .2, up: .17};
const AT = [[.06, WHOLE], [.24, OUT], [.29, {explode: 1, fit: 3.6, wide: 2.7, ty: 5.55, az: 52, el: 6, side: .2, up: .16}], [.45, {explode: 1, fit: 2.1, wide: 2.1, ty: 3.06, az: 40, el: -14, side: .22, up: .16}], [.59, {explode: 1, fit: 2.5, wide: 2.3, ty: 3.72, az: 24, el: 14, side: .2, up: .16}], [.73, {explode: 1, fit: 2.9, wide: 2.7, ty: .62, az: 40, el: 12, side: .2, up: .16}], [.87, {explode: 1, fit: 2.4, wide: 2.3, ty: -.38, az: 28, el: 26, side: .2, up: .16}]];
const tour = t => { let i = 0; while (i < AT.length - 1 && t >= AT[i + 1][0]) i++; const [a, A] = AT[i], [b, B] = AT[i + 1] || AT[i]; if (A === B) return A; const long = i < 2 ? b - a : .045, u = Film.part(t, b - long, b); return Object.fromEntries(Object.keys(A).map(k => [k, mix(A[k], B[k], u)])); };
if (window.Film && window.Ollie) Film.start({start: {len: .9, bg: ['#1f4a43', '#143630'], play: t => ({skin, ...WHOLE, az: 26 - 20 * (1 - t)})}, tour: {len: 5.5, bg: ['#1f4a43', '#143630'], play: t => ({skin, ...tour(t)})}}, {skin, screen: 'blank', ...WHOLE}); else document.documentElement.classList.remove('filming');
}

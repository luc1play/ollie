// The menu, on every page: three words. Inside, OllieAI and Explore are reached from the pages they belong to.
{
const at = location.pathname.split('/').pop() || 'index.html', here = /details/.test(at) ? 'details' : /explore/.test(at) ? 'explore' : /ollieai/.test(at) ? 'ai' : /engineering/.test(at) ? 'made' : /order/.test(at) ? 'order' : 'index';
const M = [['index', 'Ollie', 'index.html'], ['details', 'Details', 'details.html'], ['order', 'Order', 'order.html']], under = {made: 'details', explore: 'order', ai: 'order'};
const n = document.createElement('nav'); n.className = 'pill'; n.setAttribute('aria-label', 'Menu');
n.innerHTML = M.map(([k, t, h]) => `<a href="${here === k && k === 'index' ? '#top' : h}"${here === k ? ' aria-current="page"' : under[here] === k ? ' data-near' : ''}>${t}</a>`).join('');
document.body.append(n);
}

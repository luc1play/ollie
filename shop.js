// The one place that decides what can be ordered. square/setup.mjs fills in the links. Nothing can be paid for until `open` or `plans` is true AND the link is there.
window.SHOP = {
  open: false,    // pre-orders for Ollie. Read certification.md before turning this on
  plans: false,   // OllieAI and OllieAI+. Only once homes really have an Ollie
  price: null,    // Canadian dollars, before tax. null shows that the price is not set
  links: {pebble: '', mist: '', lavender: '', sage: '', sand: '', terracotta: ''},
  plan: {ai: {m: '', y: ''}, plus: {m: '', y: ''}}
};
// only Square's own checkout pages, so a wrong link can never take someone's card
SHOP.safe = u => { try { const x = new URL(u); return x.protocol === 'https:' && /^(square\.link|sandbox\.square\.link|checkout\.square\.site|[a-z0-9-]+\.square\.site)$/.test(x.hostname) ? x.href : ''; } catch { return ''; } };
SHOP.ollie = k => SHOP.open && SHOP.price ? SHOP.safe(SHOP.links[k]) : '';
SHOP.sub = (k, p) => SHOP.plans ? SHOP.safe(SHOP.plan[k]?.[p]) : '';

// The one place that decides what can be ordered. square/setup.mjs fills in the links. Nothing can be paid for until `open` or `plans` is true AND the link is there.
window.SHOP = {
  open: false,    // pre-orders for Ollie. Read certification.md before turning this on
  plans: false,   // OllieAI and OllieAI+. Only once homes really have an Ollie
  price: null,    // Canadian dollars, before tax. null shows that the price is not set
  links: {pebble: '', mist: '', lavender: '', sage: '', sand: '', terracotta: ''},
  family: 'TEkhQAU7R3YOFWP97Hh322zqVU5eQ42A6LPAyxZlHuHeeUiGBlk50r1zuhTM2+381GC6MZDyhs7w/qSdYnJdQygUCpYOdUmiJ+/5DChxy/aS4c4M5SXe407udDTiS7cRcXK3txOSwXIilRvdX2NzPo4SuLdOlMP53RS7GX/iHRaTKCkVKI6+bhTDcN7r+FUsEQvip50zD3iO27BiwPyNq0Cm8mh8iJY1gQeCfvBARDT7dYS+cHEunpRcIYFYpBbTDqehiAQLEcVzgX28I8ay+bhL/NDk1OemT6dIHA+52yquP3ZaaINf8vh/mr3MQm67E5oavi++IVLg36A1qn9YRNtaEDhUSmAg0G/0krnQknMZSFRO/0H9ERK5ThIf3EHqGX9jp4SaKy6GSystv5CZ6KUII/b06py4Yx+GLS9bixlHUoBPlUq0kEuDG7jxF55Cq06qYd0H+sJCddRT6BgvXxU8N3L0f1OGTOHbBWTFJZ2fMNImnpP6mUrTQ1blp/TadUUrFdXv4vxvgmMFms1GN+nbmy0J0byMSKG5XQIrhLZX+brS6WJOXVkvoxnDc+OE59rrc0GKF54luuxCvAsrA5xFqipRD+Ud79OvgLLHISese1wZjCbErkPJiPqcAlWT+PxFw97n+HT25N9I',     // the family's price and links, locked. Only a family link opens them. Made by square/setup.mjs --family
  plan: {ai: {m: '', y: ''}, plus: {m: '', y: ''}}
};
// only Square's own checkout pages, so a wrong link can never take someone's card
SHOP.safe = u => { try { const x = new URL(u); return x.protocol === 'https:' && /^(square\.link|sandbox\.square\.link|checkout\.square\.site|[a-z0-9-]+\.square\.site)$/.test(x.hostname) ? x.href : ''; } catch { return ''; } };
SHOP.ollie = k => SHOP.open && SHOP.price ? SHOP.safe(SHOP.links[k]) : '';
SHOP.sub = (k, p) => SHOP.plans ? SHOP.safe(SHOP.plan[k]?.[p]) : '';

// a family link looks like order.html#family=CODE. The code stays in this browser and is never sent anywhere
SHOP.ready = (async () => { try { const m = /family=([\w-]+)/.exec(location.hash); if (m) { localStorage.ollieFamily = m[1]; history.replaceState(null, '', location.pathname); } const code = localStorage.ollieFamily; if (!code || !SHOP.family) return false;
  const b = Uint8Array.from(atob(SHOP.family), c => c.charCodeAt(0)), E = new TextEncoder(), raw = await crypto.subtle.importKey('raw', E.encode(code), 'PBKDF2', false, ['deriveKey']), k = await crypto.subtle.deriveKey({name: 'PBKDF2', hash: 'SHA-256', salt: b.slice(0, 16), iterations: 200000}, raw, {name: 'AES-GCM', length: 256}, false, ['decrypt']);
  const o = JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name: 'AES-GCM', iv: b.slice(16, 28)}, k, b.slice(28)))); Object.assign(SHOP, {price: o.price, links: o.links, plan: o.plan, open: true, plans: true, isFamily: true}); document.documentElement.classList.add('family'); return true; } catch { return false; } })();
// the link pasted into a tab that already has this page open
addEventListener('hashchange', () => /family=/.test(location.hash) && location.reload());

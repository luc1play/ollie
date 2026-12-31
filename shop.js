// The one place that decides what can be ordered. square/setup.mjs fills in the links. Nothing can be paid for until `open` or `plans` is true AND the link is there.
window.SHOP = {
  open: false,    // pre-orders for Ollie. Read certification.md before turning this on
  plans: false,   // OllieAI and OllieAI+. Only once homes really have an Ollie
  price: null,    // Canadian dollars, before tax. null shows that the price is not set
  links: {chalk: '', fog: '', rain: '', eucalyptus: '', oat: '', blush: ''},
  family: 'HPg4JiuzmRrj99MjoCmx9C072Um3XEwpG6kGk2lmUW4xWR86DmUn0PVAqWASugdPzpiQ/e7/q2Rah2avRQpAKRdIPvQkBGSOd+fOF2d9jNn0DECbXqnUILqg3ZVkANMdto7vANJ1Uy8jTb1GOly11S+wbVO5t0JZewRVK3lQXYAADvIm/xGBHGTRsnG8fBITtJhO6Ya/B/Ke1z7l2y2L7R0MDEWzyLQdy671VPjAVSDZSzHcyorwyT4j1nV72D/F+tSiV3l4meioD7UN1bplPGXaBI6W2L6KWrNaF0rzuqUOK1s2lBSWDt+Jl4EhQd5J/1EMNFu9aSYqYLs0vx52wBNIHMoEHH7zFArOb0YcV9R7RDcqXG8jxCU/opH6UkpTnt5w5XnHx2DgwO2cZTAeOtZKoultNayRNubzv/UzjU5pXvaptYuYbEKV5XVBMSlzZeXWiN/CcjRzWgPj99x6AviFbBYra7YSW7b4UQuUhqWKrtWPBVN1X0jZ/VmrSogICMIaDW+bAOmzbLbcmKrz8AM6BUisTKPBAAhh04mAXx3JjXl3jVhczcYpgRlex1vShzu/louhfNn+hma/RuGVKbXb1qtkiuKn5FXukcJP3fKrkrlKoC8rkZZ0aoYECDodTFWbrcz2',     // the family's price and links, locked. Only a family link opens them. Made by square/setup.mjs --family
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

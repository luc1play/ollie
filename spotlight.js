// Spotlight: keeps people in frame. The same file runs in the tests, on the website and, later, on Ollie.
// Angles are in degrees. Left and right are measured in the room, not in the picture, so turning his head never shifts the shot.
(function (root) {
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), D = Math.PI / 180;
  const DEFAULTS = {
    view: [102, 67], tilt: 10,          // what the lens sees, and how far his face leans back
    turn: 160, shape: 16 / 9,           // how far his head turns each way, and the shape of the picture
    minWide: 30, maxWide: 90,           // tightest and widest shots
    headShare: .2,                      // a head fills about a fifth of the picture's height
    calm: .13,                          // how far you may drift from the middle before the shot moves, as a share of the picture
    confirm: 3, forget: 2.5, wait: 2.5, // looks before he trusts a face, seconds he remembers a lost one, seconds he waits before going wide
    turnAt: 17, turnRest: 1.2,          // turn his head when the shot is this far off centre, and rest between turns
    zoomWait: 1.1
  };
  class Spotlight {
    constructor(o = {}) {
      this.o = {...DEFAULTS, ...o}; this.t = 0; this.people = []; this.id = 0; this.yaws = [];
      this.shot = {x: 0, y: this.o.tilt, w: this.o.maxWide}; this.v = {x: 0, y: 0, w: 0}; this.aim = {...this.shot};
      this.head = 0; this.moving = false; this.rest = 0; this.zoomFor = 0; this.lostAt = -1e9; this.hint = null; this.lastSeen = 0; this.look = null;
    }
    // someone spoke from here, or this is who said his name
    heard(x) { this.hint = {x, t: this.t}; }
    yawAt(t) { const q = this.yaws; if (!q.length) return 0; let i = q.length - 1; while (i > 0 && q[i][0] > t) i--; const a = q[i], b = q[i + 1]; return b && t > a[0] ? a[1] + (b[1] - a[1]) * Math.min(1, (t - a[0]) / (b[0] - a[0])) : a[1]; }
    // faces: [{x, y, size, sure}] in degrees from the middle of the lens, seen at time `when`
    see(faces, when) {
      const o = this.o, yaw = this.yawAt(when), seen = faces.filter(f => f.sure > .35).map(f => ({x: f.x + yaw, y: f.y + o.tilt, s: f.size, c: f.sure, edge: Math.abs(f.x) > o.view[0] / 2 - f.size * .55}));
      const pairs = []; for (const p of this.people) { const dt = when - p.t; for (const f of seen) {
        const px = p.x + p.vx * clamp(dt, 0, .6), py = p.y + p.vy * clamp(dt, 0, .3), reach = Math.max(4, p.s * .75) + (p.hits < o.confirm ? 40 : 75) * clamp(dt, 0, .25) + 18 * clamp(dt, 0, 1);
        const d = Math.hypot(f.x - px, (f.y - py) * 1.2), r = Math.abs(Math.log(f.s / p.s)); if (p.hits > 10 && d > Math.max(8, p.s * 2)) continue;   // too big a jump: let it prove itself as a new face first
        if (d < reach && r < .75) pairs.push([d / Math.max(4, p.s) + r * 1.5 + (p.hits < o.confirm ? .8 : 0) + (1 - f.c) * .5, p, f]); } }
      pairs.sort((a, b) => a[0] - b[0]); const usedP = new Set(), usedF = new Set();
      for (const [, p, f] of pairs) { if (usedP.has(p) || usedF.has(f)) continue; usedP.add(p); usedF.add(f);
        const dt = Math.max(.02, when - p.t), g = clamp(.3 + dt * 2.2, .3, .85), pvx = p.x + p.vx * Math.min(dt, .6), pvy = p.y + p.vy * Math.min(dt, .3), ex = f.x - pvx, ey = f.y - pvy;
        p.x = pvx + g * ex; p.y = pvy + g * ey; { const quick = clamp(Math.abs(ex) / p.s * 1.1, .12, .6); p.vx = clamp(p.vx + quick * ex / Math.max(dt, .066), -110, 110) * .98; } p.vy = clamp(p.vy + .14 * ey / Math.max(dt, .066), -40, 40) * .94; p.s += (f.s - p.s) * .12; p.t = when; p.hits++;
        // a real person always sways a little, slowly. A photo or poster only shows the face finder's own fast shake, so compare the two
        const k = Math.floor(when); if (k !== p.k) { if (p.n > 3) { p.sec.push([p.sx / p.n, p.sy / p.n, p.n]); if (p.sec.length > 40) p.sec.shift(); this.judge(p); } p.k = k; p.n = p.sx = p.sy = 0; } p.n++; p.sx += f.x; p.sy += f.y;
        if (dt < .3) { p.fast += ((f.x - p.lx) ** 2 + (f.y - p.ly) ** 2 - p.fast) * .02; } p.lx = f.x; p.ly = f.y; }
      for (const f of seen) if (!usedF.has(f) && this.last && f.c > .5 && Math.abs(Math.log(f.s / this.last.s)) < .5) this.glimpse = {x: f.x, t: when};   // one quick sight is a clue, not proof
      for (const f of seen) if (!usedF.has(f)) this.people.push({id: ++this.id, x: f.x, y: f.y, s: f.s, vx: 0, vy: 0, t: when, born: when, hits: 1, sec: [], k: Math.floor(when), n: 0, sx: 0, sy: 0, lx: f.x, ly: f.y, fast: (f.s * .05) ** 2 * 2, photo: false, main: 0});
      // the same person can jump further than expected: when a new face turns up as an old one vanishes, it is them
      for (const p of this.people) { if (when - p.t < .3) continue; const q = this.people.find(q => q !== p && q.hits >= o.confirm && q.t === when && q.born > p.t - .1 && Math.abs(Math.log(q.s / p.s)) < .6 && Math.abs(p.x - yaw) < o.view[0] / 2 + 25); if (q) { q.main = Math.max(q.main, p.main); q.asked = q.asked || p.asked; if (this.last && this.last.id === p.id) this.last.id = q.id; if (this.aim.ids) this.aim.ids = this.aim.ids.map(i => i === p.id ? q.id : i); p.t = -1e9; } }
      // forget faces that have gone, sooner if he has only glimpsed them
      this.people = this.people.filter(p => when - p.t < (p.hits < o.confirm ? .35 : o.forget));
    }
    judge(p) { const a = p.sec; if (a.length < 14) return; if (Math.sqrt(p.fast / 2) > p.s * .085) { p.photo = false; return; }   // too shaky to judge
      const m = k => a.reduce((s, q) => s + q[k], 0) / a.length, mx = m(0), my = m(1), n = m(2), slow = a.reduce((s, q) => s + (q[0] - mx) ** 2 + (q[1] - my) ** 2, 0) / (a.length - 1), ratio = slow * n / Math.max(p.fast, 1e-6); p.photo = !p.asked && ratio < (p.photo ? 2.6 : 1.7); }
    group() {
      const o = this.o; let g = this.people.filter(p => p.hits >= o.confirm); if (!g.length) return [];
      const real = g.filter(p => !p.photo); if (real.length) g = real;
      // a face that left the edge of the view is gone, not hidden: do not wait for it
      const yaw = this.yaws.length ? this.yaws[this.yaws.length - 1][1] : 0; g = g.filter(p => this.t - p.t < (Math.abs(p.x + p.vx * .25 - yaw) > o.view[0] / 2 - p.s * .4 ? .45 : this.glimpse && this.glimpse.t > p.t && this.t - this.glimpse.t < 1 && g.length === 1 && Math.abs(this.glimpse.x - p.x) > 5 ? .5 : o.forget));
      if (this.hint && this.t - this.hint.t < 6) { let best = null; for (const p of g) { const d = Math.abs(p.x - this.hint.x); if (d < 14 && (!best || d < best[0])) best = [d, p]; } if (best) { for (const p of this.people) p.main *= .3; best[1].main = 1; best[1].asked = true; best[1].photo = false; this.hint = null; } }
      // someone far behind the main people is only passing
      const big = Math.max(...g.map(p => p.s)); g = g.filter(p => p.s > big * .4 || p.main > .5);
      const wide = a => Math.max(...a.map(p => p.x + p.s)) - Math.min(...a.map(p => p.x - p.s)); const keep = p => (p.main > .5 ? 3 : 0) + p.s / big + (this.aim.ids && this.aim.ids.includes(p.id) ? .6 : 0);
      g.sort((a, b) => keep(b) - keep(a)); while (g.length > 1 && wide(g) > o.maxWide * .92) g.pop(); return g;
    }
    // call this for every picture. Gives the shot, and where his head should point
    step(dt, yaw) {
      const o = this.o, S = this.shot, V = this.v; this.t += dt; this.yaws.push([this.t, yaw]); if (this.yaws.length > 90) this.yaws.shift();
      const g = this.group(); let A = this.aim, rush = 0;
      if (g.length) {
        this.lastSeen = Math.max(...g.map(p => p.t)); const lead = p => { const a = clamp(this.t - p.t, 0, .5) + .12; return [p.x + p.vx * a, p.y + p.vy * Math.min(a, .2)]; };
        let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, big = 0; for (const p of g) { const [x, y] = lead(p); x0 = Math.min(x0, x - p.s * .5); x1 = Math.max(x1, x + p.s * .5); y0 = Math.min(y0, y - p.s * .65); y1 = Math.max(y1, y + p.s * .65); big = Math.max(big, p.s); }
        const one = g.length === 1, cx = (x0 + x1) / 2, tall = big * 1.3 / o.headShare, wantW = clamp((1 + clamp((Math.max(...g.map(p => Math.abs(p.vx))) - 15) / 40, 0, 1.2)) * Math.max(tall * o.shape, (x1 - x0) + big * (one ? 3 : 2.4), (y1 - y0 + big * 1.4) * o.shape), o.minWide, o.maxWide), h = S.w / o.shape;
        const cy = (y0 + y1) / 2 - (one ? .11 : .06) * h;   // eyes sit a little above the middle
        const ids = g.map(p => p.id).sort().join(), sig = ids !== this.sig;
        const offX = Math.abs(cx - A.x) / S.w, offY = Math.abs(cy - A.y) / h, fast = g.some(p => Math.abs(p.vx) > 6);
        if (offX > o.calm || fast || this.settle > 0 && offX > .02) { if (offX > o.calm || fast) this.settle = .9; A.x = cx; } if (offY > o.calm * .9 || this.settle > 0 && offY > .03) A.y = cy; this.settle = Math.max(0, (this.settle || 0) - dt);
        const z = Math.log(wantW / A.w); if (Math.abs(z) > .16 || sig) this.zoomFor += dt; else this.zoomFor = 0;
        const tight = wantW > A.w * 1.35 && fast || (x1 - x0) > A.w * .86 || (y1 - y0) > A.w / o.shape * .86; if (tight || this.zoomFor > (sig && wantW > A.w ? .25 : o.zoomWait)) { A.w = wantW; this.zoomFor = 0; this.sig = ids; A.ids = g.map(p => p.id); if (sig) { A.x = cx; A.y = cy; } }
        const near = Math.max(S.x - x0, x1 - S.x) / (S.w / 2), nearY = Math.max(S.y - y0, y1 - S.y) / (h / 2); rush = clamp((Math.max(near, nearY) - .68) / .3, 0, 1);
            this.gone = null; { const m = g.filter(p => p.hits > 20 && Math.abs(p.vx) < 5); if (m.length) { const c = m.reduce((s, p) => s + p.x, 0) / m.length; this.home = this.home == null ? c : this.home + (c - this.home) * Math.min(1, dt / 6); } }
        for (const p of g) if (p.hits > 7) if (!this.last || p.id === this.last.id || p.s >= this.last.s * .8 || this.t - this.last.t > 2) this.last = {id: p.id, x: p.x, vx: p.vx, s: p.s, t: p.t};
      } else {
        // nobody. If they were on the move, look where they were going, then once the other way, then settle
        const gone = this.t - this.lastSeen, L = this.last, clue = this.glimpse && L && this.glimpse.t > L.t - .05 && this.t - this.glimpse.t < 3 && Math.abs(this.glimpse.x - L.x) > 5 ? this.glimpse : null;
        if (L && !this.gone) { const e = L.x - yaw; this.gone = {side: Math.abs(e) > 32 ? Math.sign(e) : Math.abs(L.vx) > 14 ? Math.sign(L.vx) : 0, x: L.x}; }
        if (clue && this.gone && this.gone.clue !== clue.t) { this.gone = {side: Math.sign(clue.x - L.x), x: clue.x, clue: clue.t, from: this.t}; }
        const G = this.gone, h = this.hint, look = G && G.from ? this.t - G.from : gone; if (h && this.t - h.t < 4) { A.x = h.x; A.w = o.maxWide; A.y = o.tilt; }
        else if (G && G.side) { A.w = o.maxWide; A.y = o.tilt; const to = look < 3.5 ? G.x + G.side * (G.clue ? 25 : 60) : look < 8 ? G.x - G.side * 60 : this.home ?? G.x; A.x = clamp(to, -o.turn, o.turn); }
        else if (gone > o.wait) { A.w = o.maxWide; A.y = o.tilt; if (L && gone < 6) A.x = clamp(L.x + 45, -o.turn, o.turn); else if (L && gone < 10) A.x = clamp(L.x - 45, -o.turn, o.turn); else if (this.home != null) A.x = this.home; }
        if (gone > .5) { A.ids = null; this.sig = ''; } rush = G && G.side ? .5 : 0; }
      // a soft spring: gentle when you sit, quick when you are about to leave the picture
      const k = (n, to, f, top, acc) => { const a = clamp(f * f * (to - S[n]) - 2 * f * V[n], -acc, acc); V[n] = clamp(V[n] + a * dt, -top, top); S[n] += V[n] * dt; };
      const lead = g.length && g.reduce((s, p) => s + (Math.abs(p.vx) > 5 ? p.vx : 0), 0) / g.length || 0, f = 2.3 + 5.2 * rush + clamp(Math.abs(lead) / 14, 0, 2.6);
      k('x', A.x + clamp(lead * .32, -9, 9), f, 95, 90 + 320 * rush); k('y', A.y, 2.1 + 4 * rush, 60, 60 + 160 * rush); k('w', A.w, A.w > S.w ? 2.2 + 2.6 * rush : 1.35, 60, 60 + 120 * rush);
      // his head: turn seldom, and only as far as it helps
      const off = clamp(A.x, -o.turn, o.turn) - yaw, limit = Math.max(6, Math.min(o.turnAt, (o.view[0] - S.w) / 2 * .8)); this.rest -= dt;
      if (!this.moving && (Math.abs(off) > limit || Math.abs(off) > 3 && Math.abs(lead) > 8 && Math.abs(off) > limit * .6) && (this.rest <= 0 || Math.abs(off) > 24)) { this.moving = true; }
      if (this.moving) { let to = A.x + clamp(lead * .5, -14, 14);
        // never turn so far that the main person leaves his view
        if (g.length > 1) { const m = g.reduce((b, p) => (p.main * 1e4 + Math.min(p.hits, 300) * p.s) > (b.main * 1e4 + Math.min(b.hits, 300) * b.s) ? p : b), room = o.view[0] / 2 - m.s - 5; to = clamp(to, m.x - room, m.x + room); }
        this.head = clamp(to, -o.turn, o.turn); if (Math.abs(this.head - yaw) < 1.5) { this.moving = false; this.rest = o.turnRest; } }
      // the shot can only show what the lens sees
      const x = clamp(S.x - yaw, -(o.view[0] - S.w) / 2, (o.view[0] - S.w) / 2), H = S.w / o.shape, y = clamp(S.y - o.tilt, -(o.view[1] - H) / 2, (o.view[1] - H) / 2);
      return {x, y, w: S.w, h: H, room: x + yaw, head: this.head, people: g.length};
    }
  }
  Spotlight.DEFAULTS = DEFAULTS; if (typeof module !== 'undefined') module.exports = Spotlight; else root.Spotlight = Spotlight;
})(typeof window === 'undefined' ? globalThis : window);

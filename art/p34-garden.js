// Set 4 · Garden: plants that grow, turn, unroll and get pruned, cell by cell.
(function () {
  'use strict';
  const P = window.Proto, U = P.U, X = U.X, BLACK = 0xff000000, WHITE = 0xffffffff;
  const add = def => P.addPixel(Object.assign({ set: 4, fam: 'Garden' }, def));
  const { rgb, mixPk: mix, shade, put, line, rect, disc } = X;
  const TAU = Math.PI * 2, B4 = X.bayer(4);
  const dth = (x, y) => B4[(y & 3) * 4 + (x & 3)];
  const rows = (n, top, bot) => Array.from({ length: n }, (_, y) => { const v = y / (n - 1); return rgb(top[0] + (bot[0] - top[0]) * v, top[1] + (bot[1] - top[1]) * v, top[2] + (bot[2] - top[2]) * v); });
  const lerp3 = (a, b, u) => a.map((c, j) => c + (b[j] - c) * u);
  const K = U.K4, hx = K.hx;

  const ogLook = g => g.home || g.alt() < 0.5;
  // Traits: T names what a variation rolled; alt() rolls a new trait from g.alt (the opening variation keeps `home`)
  const T = (g, k, v) => (g.trait ? g.trait(k, v) : v);
  const alt = (g, home, opts) => { if (g.home) return home; let sum = 0; for (const o of opts) sum += o[1]; let r = g.alt() * sum; for (const o of opts) { r -= o[1]; if (r < 0) return o[0]; } return opts[0][0]; };
  const CAP = w => w.charAt(0).toUpperCase() + w.slice(1);

  // Fairy Ring: the original, exactly, with input hooks that never draw from R
  function fairyOG(R, U, g) {
      const { n, d } = g, s = n / 100, nz = U.noise(R), arr = new Float32Array(n * n), stripe = new Uint8Array(n * n);
      const lawn = [rgb(70, 140, 60), rgb(80, 156, 66)], lush = [rgb(30, 100, 40), rgb(40, 116, 46)], dead = [rgb(170, 150, 90), rgb(150, 130, 80)], heal = [rgb(100, 150, 70), rgb(110, 160, 76)];
      T(g, 'Look', 'Classic'); T(g, 'Grid', n);
      // new traits: how the lawn is mown, and the hour
      const mow = T(g, 'Lawn', alt(g, 'Striped', [['Striped', 3], ['Checked', 1], ['Unmown', 1]])), hour = T(g, 'Hour', alt(g, 'Day', [['Day', 3], ['Dusk', 1], ['Autumn', 1]]));
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) stripe[y * n + x] = mow === 'Checked' ? (((x / (10 * s)) | 0) + ((y / (10 * s)) | 0)) & 1 : mow === 'Unmown' ? (nz.n2(x * 0.09 / s + 40, y * 0.09 / s) > 0.15 ? 1 : 0) : (((x / (10 * s)) | 0) + (dth(x, y) < 0.1 ? 1 : 0)) & 1;
      const tint = hour === 'Dusk' ? c => mix(shade(c, 0.5), rgb(30, 30, 80), 0.25) : hour === 'Autumn' ? c => mix(c, rgb(170, 120, 50), 0.3) : null;
      if (tint) for (const A of [lawn, lush, dead, heal]) for (let k = 0; k < 2; k++) A[k] = tint(A[k]);
      let rings, shrooms, born = -99;
      const pend = [];
      function plant() {
        rings = Array.from({ length: R.int(2, 4) }, () => ({ x: R.range(0.15, 0.85) * n, y: R.range(0.15, 0.85) * n, t0: R.range(0, 6), v: R.range(2.2, 3.5) * s }));
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          let best = Infinity;
          for (const r of rings) best = Math.min(best, r.t0 + (Math.hypot(x - r.x, y - r.y) + nz.n2(x * 0.06, y * 0.06) * 5 * s) / r.v);
          arr[y * n + x] = best;
        }
        // a mushroom may only stand where its own ring is the first to arrive
        shrooms = [];
        const cap = [rgb(240, 236, 220), rgb(170, 120, 80), rgb(200, 50, 40), rgb(230, 190, 120)][R.int(0, 3)];
        for (let k = 0; k < 700 && shrooms.length < 90; k++) { const x = R.range(2, n - 3), y = R.range(2, n - 3); shrooms.push({ x, y, a: arr[(y | 0) * n + (x | 0)] + R.range(0.2, 1.2), r: R.range(1.2, 2.2) * s, c: cap }); }
        shrooms.sort((a, b) => a.y - b.y);
      }
      // a click adds a ring: the arrival times are worked out again and each mushroom keeps its own delay (no draws from R)
      function addRing(x, y, age) {
        const old = Float32Array.from(arr);
        rings.push({ x, y, t0: age, v: 3 * s });
        for (let yy = 0; yy < n; yy++) for (let xx = 0; xx < n; xx++) { const i = yy * n + xx; arr[i] = Math.min(arr[i], age + (Math.hypot(xx - x, yy - y) + nz.n2(xx * 0.06, yy * 0.06) * 5 * s) / (3 * s)); }
        for (const m of shrooms) { const i = (m.y | 0) * n + (m.x | 0); m.a = arr[i] + (m.a - old[i]); }
      }
      return (t) => {
        if (t - born > 40) { plant(); born = born < -50 ? t - 6 : t; }
        const age = t - born;
        // at most three new rings a frame (a replayed burst spreads over a few frames), and 24 visitor rings a lawn
        const tps = g.input.taps(); for (const tp of tps) pend.push(tp);
        for (let k = 0; k < 3 && pend.length; k++) { const tp = pend.shift(); if (rings.length < 28) addRing(tp.x * n, tp.y * n, age); }
        for (let i = 0; i < n * n; i++) {
          const D = age - arr[i], st = stripe[i];
          d[i] = D < 0 ? lawn[st] : D < 2 ? lush[st] : D < 4.5 ? dead[st] : D < 9 ? (B4[((i / n | 0) & 3) * 4 + (i % n & 3)] < (D - 4.5) / 4.5 ? heal[st] : dead[st]) : heal[st];
        }
        for (const m of shrooms) {
          const D = age - m.a;
          if (D < 0 || D > 4) continue;
          const r = m.r * Math.min(1, D * 2, (4 - D) * 1.2);
          if (r < 0.5) continue;
          disc(g, m.x + s * 0.6, m.y + s * 0.6, r, rgb(20, 60, 24));
          disc(g, m.x, m.y, r, m.c); put(g, m.x - r * 0.35, m.y - r * 0.35, mix(m.c, WHITE, 0.6));
          if (m.c === rgb(200, 50, 40) && r > 1.5) put(g, m.x + r * 0.3, m.y, WHITE);
        }
        if (hour === 'Dusk') for (let k = 0; k < 24; k++) { const on = Math.sin(t * 1.3 + k * 2.1) > 0.4; if (on) put(g, (K.hash(k, 1) * n + Math.sin(t * 0.3 + k) * 3 * s + n) % n, (K.hash(k, 2) * n + Math.cos(t * 0.25 + k) * 3 * s + n) % n, rgb(220, 255, 120)); }
        if (hour === 'Autumn') for (let k = 0; k < 30; k++) { const x = K.hash(k, 3) * n, y = K.hash(k, 4) * n; put(g, x, y, [rgb(200, 90, 30), rgb(230, 170, 40), rgb(160, 50, 30)][k % 3]); if (s > 1.5) put(g, x + 1, y, [rgb(200, 90, 30), rgb(230, 170, 40), rgb(160, 50, 30)][k % 3]); }
        if (age > 38.5) U.fadePx(d, (40 - age) / 1.5);
      };
  }
  // Fairy Ring: the reworked look, an extra mode
  function fairyNew(R, U, g) {
      const { n, d } = g, s = n / 50, nz = U.noise(R), arr = new Float32Array(n * n), stripe = new Uint8Array(n * n);
      const LAWNS = [[['#46903c', '#509c42'], ['#1e6428', '#28742e'], ['#aa965a', '#968250'], ['#64964a', '#6ea04c']], [['#5aa04a', '#64ac50'], ['#2a7a34', '#348a3c'], ['#b4a070', '#a08c60'], ['#78aa5a', '#82b464']], [['#3a7a5a', '#428460'], ['#1a5a3a', '#226444'], ['#9a8a6a', '#8a7a5a'], ['#5a8a6a', '#64946e']]];
      const [lawn, lush, dead, heal] = R.pick(LAWNS).map(p => p.map(hx));
      const CAPS = ['#f0ecdc', '#aa7850', '#c83228', '#e6be78', '#8a5aa0'].map(hx), cap = R.pick(CAPS), sw = R.pick([4, 5, 6]) * s, diag = R.bool(0.3);
      T(g, 'Look', 'Chunky'); T(g, 'Lawn', diag ? 'Diagonal Stripes' : 'Striped'); T(g, 'Caps', ['White', 'Brown', 'Red', 'Tan', 'Violet'][CAPS.indexOf(cap)]);
      const hourN = T(g, 'Hour', alt(g, 'Day', [['Day', 3], ['Dusk', 1], ['Autumn', 1]]));
      if (hourN !== 'Day') for (const A of [lawn, lush, dead, heal]) for (let k = 0; k < 2; k++) A[k] = hourN === 'Dusk' ? mix(shade(A[k], 0.5), rgb(30, 30, 80), 0.25) : mix(A[k], rgb(170, 120, 50), 0.3);
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) stripe[y * n + x] = (((diag ? x + y : x) / sw) | 0) & 1;
      let rings = [], shrooms = [], born = -99;
      function build() {
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          let best = Infinity;
          for (const r of rings) best = Math.min(best, r.t0 + (Math.hypot(x - r.x, y - r.y) + nz.n2(x * 0.06, y * 0.06) * 3 * s) / r.v);
          arr[y * n + x] = best;
        }
        shrooms = [];
        for (let k = 0; k < 900 && shrooms.length < 110; k++) { const x = R.range(2, n - 3), y = R.range(2, n - 3); shrooms.push({ x, y, a: arr[(y | 0) * n + (x | 0)] + R.range(0.2, 1.2), r: R.range(1, 1.8) * s }); }
        shrooms.sort((a, b) => a.y - b.y);
      }
      function plant() { rings = Array.from({ length: R.int(2, 4) }, () => ({ x: R.range(0.15, 0.85) * n, y: R.range(0.15, 0.85) * n, t0: R.range(0, 6), v: R.range(2.2, 3.5) * s })); build(); }
      return (t) => {
        if (t - born > 40) { plant(); born = born < -50 ? t - 6 : t; }
        const age = t - born;
        let grew = false;
        for (const tp of g.input.taps()) { rings.push({ x: tp.x * n, y: tp.y * n, t0: age, v: R.range(2.5, 3.5) * s }); if (rings.length > 8) rings.shift(); grew = true; }
        if (grew) build();   // once per frame however many clicks arrive
        for (let i = 0; i < n * n; i++) {
          const D = age - arr[i], st = stripe[i];
          d[i] = D < 0 ? lawn[st] : D < 2 ? lush[st] : D < 4.5 ? dead[st] : D < 9 ? (K.hash(i % n, i / n | 0, 1) < (D - 4.5) / 4.5 ? heal[st] : dead[st]) : heal[st];
        }
        for (const m of shrooms) {
          const D = age - m.a;
          if (D < 0 || D > 4) continue;
          const r = m.r * Math.min(1, D * 2, (4 - D) * 1.2);
          if (r < 0.5) continue;
          K.ell(g, m.x + 0.6, m.y + 0.6, r, r, shade(lush[0], 0.6));
          K.ell(g, m.x, m.y, r, r, (x, y, nx, ny) => nx < -0.2 && ny < -0.2 ? mix(cap, WHITE, 0.5) : cap);
          if (cap === CAPS[2] && r > 1.2) put(g, m.x + r * 0.3, m.y, WHITE);
        }
        if (hourN === 'Dusk') for (let k = 0; k < 14; k++) if (Math.sin(t * 1.3 + k * 2.1) > 0.4) put(g, (K.hash(k, 1) * n + Math.sin(t * 0.3 + k) * 2 + n) % n, (K.hash(k, 2) * n + Math.cos(t * 0.25 + k) * 2 + n) % n, rgb(220, 255, 120));
        if (age > 38.5) U.fadePx(d, (40 - age) / 1.5);
      };
  }

  add({
    name: 'Cactus Garden', seed: 3, sizes: [40, 50], fps: 12,
    interactive: 'Click a cactus to make it flower.',
    recipe: 'A desert garden under a banded sky: saguaros with ribbed arms, round barrels, organ pipes and prickly-pear paddles, each crisply outlined with white spines and the odd flower, mesas on the horizon. The sun or moon crosses as the sky changes. Click a cactus to make it flower.',
    make(R, U, g) {
      const { n, d } = g, s = n / 40, Lr = K.layer(n), ink = hx('#1a120a'), seed = R.int(1, 99);
      const SK = R.pick([['#ff9a5a', '#ffc07a', '#ffe0a0', '#7a3a3a'], ['#5aa8e8', '#8cc8f0', '#d0ecff', '#a85a3a'], ['#2a1a4a', '#5a2a6a', '#c85a7a', '#2a1a2a'], ['#0a1430', '#142050', '#24306a', '#141020']]).map(hx);
      const night = SK[0] === hx('#0a1430'), sand = K.tones(hx(R.pick(['#e0b070', '#d89a5a', '#c8a888', '#e8c890']))), horizon = Math.round(n * R.range(0.55, 0.62));
      const GREENS = [['#3a8a4a', '#5ab05a', '#24603a'], ['#5a9a3a', '#7ac04a', '#3a6a24'], ['#4a8a7a', '#6ab09a', '#2a5a4a']].map(a => a.map(hx));
      // under the night sky the sand and the cacti take the moonlight: a step darker and cooler
      if (night) { for (let i = 0; i < sand.length; i++) sand[i] = mix(shade(sand[i], 0.55), hx('#3a4a7a'), 0.25); for (const G of GREENS) for (let i = 0; i < 3; i++) G[i] = mix(shade(G[i], 0.7), hx('#2a3a6a'), 0.15); }
      const FLOW = ['#ff5a8a', '#ffd23a', '#ff3a3a', '#ffffff', '#c85aff'].map(hx);
      const stoneC = ['#5a4a3e', '#8a7866', '#b8a68e'].map(hx);
      const pm = R.int(3, 5), plants = Array.from({ length: pm }, (_, k) => ({ kind: R.pick(['saguaro', 'saguaro', 'barrel', 'pear', 'organ']), x: n * (0.12 + 0.76 * (k + R.range(0.25, 0.75)) / pm), base: horizon + R.range(0.15, 0.4) * (n - horizon), h: R.range(0.2, 0.46) * n, c: R.pick(GREENS), flower: R.bool(0.35) ? R.pick(FLOW) : 0, arms: [R.range(0.3, 0.6), R.range(0.25, 0.55)].map((v, i) => ({ v, side: i ? 1 : -1, len: R.range(0.15, 0.3) })) })).sort((a, b) => a.base - b.base);
      T(g, 'Sky', ['Sunrise', 'Day', 'Dusk', 'Night'][['#ff9a5a', '#5aa8e8', '#2a1a4a', '#0a1430'].map(hx).indexOf(SK[0])]); T(g, 'Cacti', pm); T(g, 'In Flower', plants.filter(p => p.flower).length);
      // new traits: the land behind (mesas, dunes or mountains) and where the sun or moon starts its arc
      const land = T(g, 'Horizon', alt(g, 'Mesas', [['Mesas', 3], ['Dunes', 1], ['Mountains', 1]])), arcOff = { Rising: 0, High: 0.35, Setting: 0.7 }[T(g, 'Sun', alt(g, 'Rising', [['Rising', 2], ['High', 1], ['Setting', 1]]))];
      // a ribbed vertical stem: columns alternate lit and shaded, with a dark edge and white spines
      function stem(x0, y0, w, h, c) {
        for (let y = Math.round(y0); y < y0 + h; y++) for (let x = Math.round(x0 - w); x < x0 + w; x++) {
          const u = (x - (x0 - w)) / (2 * w), rib = Math.round(u * 2 * w) % 2;
          Lr.d[y * n + x] = u < 0.2 ? c[2] : u > 0.75 ? c[2] : rib ? c[0] : c[1];
          if (K.hash(x, y, seed) < 0.05) Lr.d[y * n + x] = hx('#f2f0e0');
        }
        K.ell(Lr, x0, y0, w, w * 0.9, (x, y, nx, ny) => ny < 0 ? (nx < 0 ? c[1] : c[0]) : 0);
      }
      return (t) => {
        for (const tp of g.input.taps()) for (const p of plants) if (Math.abs(tp.x * n - p.x) < 5 * s && tp.y * n > p.base - p.h && tp.y * n < p.base) p.flower = p.flower ? 0 : R.pick(FLOW);
        K.bands(g, 0, horizon, SK.slice(0, 3));
        const a = (t * 0.02 + arcOff) % 1, bx = a * n, by = horizon * (0.8 - Math.sin(a * Math.PI) * 0.6);
        K.ell(g, bx, by, 3 * s, 3 * s, night ? hx('#f4f0d8') : hx('#fff2b0'));
        if (night) for (let k = 0; k < 30; k++) put(g, K.hash(k, 1, seed) * n, K.hash(k, 2, seed) * horizon * 0.9, WHITE);
        // mesas
        for (let x = 0; x < n; x++) {
          const h = land === 'Dunes' ? Math.round((2.5 + 2 * Math.sin(x * 0.16 + seed) + Math.sin(x * 0.37)) * s) : land === 'Mountains' ? Math.round((4 + 7 * Math.abs(((x * 0.09 + seed * 0.1) % 2) - 1) + 2 * K.hash(x >> 2, 6, seed)) * s) : Math.round((K.hash(x >> 3, 5, seed) > 0.5 ? 6 : 2) * s + Math.sin(x * 0.1) * s);
          for (let y = horizon - h; y < horizon; y++) d[y * n + x] = land === 'Dunes' ? (y === horizon - h ? mix(SK[3], sand[2], 0.55) : mix(SK[3], sand[2], 0.35)) : land === 'Mountains' && y < horizon - h + 2 * s && h > 8 * s ? mix(SK[3], WHITE, 0.45) : SK[3];
        }
        for (let y = horizon; y < n; y++) for (let x = 0; x < n; x++) d[y * n + x] = (y - horizon) % 5 === 0 && ((x + y) % 9) < 5 ? sand[1] : y < horizon + 2 ? sand[3] : sand[2];
        // stones scattered in the foreground, lit from above
        for (let k = 0; k < 3; k++) { const x = (0.12 + 0.76 * (k + K.hash(k, 11, seed)) / 3) * n, y = horizon + (0.62 + 0.3 * K.hash(k, 12, seed)) * (n - horizon), r = (1.6 + 1.2 * K.hash(k, 13, seed)) * s; K.ell(g, x + 0.8 * s, y + 0.6 * s, r * 1.1, r * 0.55, shade(sand[2], 0.7)); K.ell(Lr, x, y, r, r * 0.62, (xx, yy, nx, ny) => ny < -0.25 && nx < 0.3 ? stoneC[2] : nx > 0.35 || ny > 0.45 ? stoneC[0] : stoneC[1]); K.commit(g, Lr, ink); }
        // every cactus casts a flat shadow across the sand, away from the sun (or the moon)
        for (const p of plants) { const dir = p.x >= bx ? 1 : -1, len = Math.min(p.h * 0.6, 3 * s + p.h * 0.5 * (1 - Math.sin(a * Math.PI))), w = p.kind === 'barrel' ? p.h * 0.28 : p.kind === 'pear' ? p.h * 0.3 : 2.2 * s; K.ell(g, p.x + dir * len * 0.5, p.base + 0.3 * s, len * 0.5 + w, 1.5 * s, (xx, yy) => yy >= horizon ? shade(d[yy * n + xx], 0.72) : 0); }
        for (const p of plants) {
          const sw = Math.max(1.5, 2.2 * s), sc = p.h / n;
          if (p.kind === 'saguaro') {
            stem(p.x, p.base - p.h, sw, p.h, p.c);
            for (const ar of p.arms) { const ay = p.base - p.h * ar.v, ax = p.x + ar.side * (sw + 2.5 * s); rect(Lr, Math.min(p.x, ax), ay, Math.abs(ax - p.x), 2 * sw * 0.7, p.c[1]); stem(ax, ay - p.h * ar.len, sw * 0.8, p.h * ar.len + 1.5 * sw, p.c); }
          } else if (p.kind === 'barrel') {
            const r = p.h * 0.28; K.ell(Lr, p.x, p.base - r, r, r * 1.05, (x, y, nx, ny) => { const rib = Math.round((nx + 1) * r) % 2; return K.hash(x, y, seed) < 0.06 ? hx('#f2f0e0') : nx > 0.5 ? p.c[2] : rib ? p.c[0] : p.c[1]; });
          } else if (p.kind === 'pear') {
            const pads = [[0, -0.3, 0.22], [-0.25, -0.6, 0.17], [0.22, -0.65, 0.16], [0.02, -0.9, 0.13]];
            for (const [dx, dy, r] of pads) K.ell(Lr, p.x + dx * p.h, p.base + dy * p.h, r * p.h * 0.75, r * p.h, (x, y, nx, ny) => K.hash(x, y, seed) < 0.08 ? hx('#f2f0e0') : nx > 0.45 ? p.c[2] : ny < -0.4 ? p.c[1] : p.c[0]);
          } else for (let k = -2; k <= 2; k++) stem(p.x + k * sw * 1.6, p.base - p.h * (1 - Math.abs(k) * 0.18), sw * 0.75, p.h * (1 - Math.abs(k) * 0.18), p.c);
          K.commit(g, Lr, ink);
          if (p.flower) { const fy = p.base - p.h - (p.kind === 'barrel' ? -p.h * 0.45 : 1); for (const [dx, dy] of [[0, -1], [-1, 0], [1, 0], [0, 0]]) put(g, p.x + dx, fy + dy, dx === 0 && dy === 0 ? hx('#ffe060') : p.flower); }
        }
      };
    },
  });

  add({
    name: 'Bonsai', seed: 2, sizes: [40, 50], fps: 12,
    interactive: 'Click the foliage to prune it; it grows back.',
    recipe: 'A bonsai in a glazed pot, big in the frame: a twisting tapered trunk carrying cloud-pads of foliage in two or three flat tones, as a juniper, a pine, a red maple or a cherry in blossom, whose leaves and petals drift down. The pads slowly fill out. Click to prune them.',
    make(R, U, g) {
      const { n, d } = g, s = n / 40, Lr = K.layer(n), ink = hx('#120c08'), seed = R.int(1, 99);
      const TREE = R.pick([{ k: 'juniper', c: ['#2e6a3a', '#4a8a46', '#7ab05a'], fall: 0 }, { k: 'pine', c: ['#24503a', '#3a7048', '#5a9a5a'], fall: 0 }, { k: 'maple', c: ['#8a1e1e', '#c8382a', '#f0703a'], fall: 1 }, { k: 'cherry', c: ['#c86a8a', '#f09ab8', '#ffd0e0'], fall: 1 }]);
      const leaf = TREE.c.map(hx), bark = K.tones(hx(R.pick(['#6a4a34', '#5a4a40', '#7a5a3a']))), potC = K.tones(hx(R.pick(['#3a5a8a', '#8a3a2a', '#2a2a30', '#c8b090', '#3a7a6a'])));
      const BG = R.pick([['#e8dcc0', '#d8c8a0'], ['#20242a', '#2a3038'], ['#c8d8d0', '#b0c8bc'], ['#f2c8b0', '#e0b098']]).map(hx);
      const potY = Math.round(n * 0.76), potW = n * R.range(0.24, 0.32), cx = n / 2;
      // the trunk: a wandering, tapering path; pads hang off its turns
      const pts = [[cx + R.range(-2, 2) * s, potY]];
      for (let k = 1; k <= 6; k++) { const [px, py] = pts[k - 1]; pts.push([Math.max(4 * s, Math.min(n - 4 * s, px + R.range(-5, 5) * s)), py - R.range(3, 6) * s]); }
      const pads = [];
      for (let k = 2; k < pts.length; k++) { pads.push({ x: pts[k][0] + R.range(-6, 6) * s, y: pts[k][1] - s, rx: R.range(4, 8) * s, ry: R.range(2.2, 3.5) * s, cut: 0 }); if (R.bool(0.6)) pads.push({ x: pts[k][0] + R.sign() * R.range(6, 10) * s, y: pts[k][1] + R.range(-1, 3) * s, rx: R.range(3, 6) * s, ry: R.range(1.8, 3) * s, cut: 0 }); }
      const falling = [];
      T(g, 'Tree', CAP(TREE.k)); T(g, 'Pot', ['Blue', 'Red', 'Black', 'Stone', 'Celadon'][['#3a5a8a', '#8a3a2a', '#2a2a30', '#c8b090', '#3a7a6a'].map(hx).indexOf(potC[2])]); T(g, 'Wall', ['Parchment', 'Slate', 'Sage', 'Peach'][['#e8dcc0', '#20242a', '#c8d8d0', '#f2c8b0'].map(hx).indexOf(BG[0])]);
      // new traits: the style it is trained in, and what hangs behind it
      const style = T(g, 'Style', alt(g, 'Upright', [['Upright', 3], ['Windswept', 1], ['Literati', 1], ['Cascade', 0.8]])), back = T(g, 'Backdrop', alt(g, 'Plain', [['Plain', 3], ['Moon', 1], ['Scroll', 1], ['Screen', 0.8]]));
      const lean = pts[6][0] >= cx ? 1 : -1, near = y => pts.reduce((b, q) => Math.abs(q[1] - y) < Math.abs(b[1] - y) ? q : b, pts[0]);
      if (style === 'Windswept') { for (let k = 1; k < pts.length; k++) pts[k][0] = Math.max(4 * s, Math.min(n - 4 * s, pts[k][0] + lean * k * 2.2 * s)); for (const p of pads) { const q = near(p.y); p.x = q[0] + lean * Math.abs(p.x - q[0]) * 0.9; p.ry *= 0.8; } }
      if (style === 'Literati') { for (let k = 1; k < pts.length; k++) pts[k][1] = potY - (potY - pts[k][1]) * 1.28; pads.splice(0, pads.length, ...pads.slice(-2)); for (const p of pads) { const q = near(p.y * 1.0); p.y = potY - (potY - p.y) * 1.28; p.rx *= 0.8; } }
      if (style === 'Cascade') { for (let k = 3; k < pts.length; k++) { pts[k][0] = Math.max(3 * s, Math.min(n - 3 * s, pts[2][0] + lean * (k - 2) * 4.5 * s)); pts[k][1] = pts[2][1] + (k - 3) * 3.5 * s; } for (let k = 0; k < pads.length; k++) { const q = pts[Math.min(pts.length - 1, 2 + k)]; pads[k].x = q[0]; pads[k].y = q[1] - s; } }
      return (t) => {
        for (const tp of g.input.taps()) for (const p of pads) if (Math.hypot((tp.x * n - p.x) / p.rx, (tp.y * n - p.y) / p.ry) < 1.1) p.cut = Math.min(0.8, p.cut + 0.4);
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) d[y * n + x] = y > potY + 4 * s ? BG[1] : ((x + y * 2) % 11 === 0 ? BG[1] : BG[0]);
        if (back === 'Moon') K.ell(g, n / 2 - lean * n * 0.18, n * 0.3, n * 0.2, n * 0.2, (x, y, nx, ny) => mix(BG[0], hx('#fff4d8'), nx < -0.3 && ny < -0.2 ? 0.75 : 0.6));
        if (back === 'Scroll') { const sx = Math.round(n / 2 - lean * n * 0.28), sw = Math.round(n * 0.2); rect(g, sx - sw / 2, 2 * s, sw, potY - 4 * s, hx('#efe6cc')); rect(g, sx - sw / 2 - s, 2 * s, sw + 2 * s, s, hx('#5a3a22')); rect(g, sx - sw / 2 - s, potY - 2 * s, sw + 2 * s, s, hx('#5a3a22')); for (let k = 0; k < 5; k++) rect(g, sx - 1, 6 * s + k * 3 * s, 2, 2 * s, hx('#2a2420')); rect(g, sx + sw * 0.25, potY - 6 * s, 2 * s, 2 * s, hx('#c8281e')); }
        if (back === 'Screen') for (let y = 0; y < potY + 4 * s; y++) for (let x = 0; x < n; x++) if (x % Math.round(8 * s) === 0 || y % Math.round(8 * s) === 0) d[y * n + x] = shade(BG[1], 0.82);
        // trunk and branches, tapering toward the top
        for (let k = 0; k + 1 < pts.length; k++) { const w = Math.max(1, Math.round((1 - k / pts.length) * 3.2 * s)); K.thick(Lr, pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], w, k % 2 ? bark[2] : bark[1]); }
        for (const p of pads) line(Lr, p.x, p.y + p.ry * 0.5, pts[Math.min(pts.length - 1, Math.max(0, Math.round((potY - p.y) / (5 * s))))][0], p.y + p.ry, bark[1]);
        K.commit(g, Lr, ink);
        // foliage pads: three flat tones, lit from the upper left, bumpy edge
        for (const p of pads) {
          p.cut = Math.max(0, p.cut - 0.0008);
          const g2 = 1 - p.cut + Math.sin(t * 0.1) * 0.03;
          K.ell(Lr, p.x, p.y, p.rx * g2, p.ry * g2, (x, y, nx, ny) => {
            if (nx * nx + ny * ny > 0.75 && K.hash(x, y, seed) < 0.35) return 0;
            return ny < -0.3 && nx < 0.3 ? leaf[2] : ny > 0.35 ? leaf[0] : K.hash(x >> 1, y, seed) < 0.15 ? leaf[2] : leaf[1];
          });
          K.commit(g, Lr, ink);
          if (TREE.fall && R() < 0.01) falling.push({ x: p.x + R.range(-1, 1) * p.rx, y: p.y + p.ry, c: leaf[R.int(1, 2)] });
        }
        // the pot: rim, glazed body, feet, a little moss
        rect(Lr, cx - potW, potY - s, potW * 2, 2 * s, potC[3]); rect(Lr, cx - potW * 0.92, potY + s, potW * 1.84, 4 * s, potC[2]); rect(Lr, cx - potW * 0.92, potY + 4 * s, potW * 1.84, s, potC[1]);
        rect(Lr, cx - potW * 0.8, potY + 5 * s, 2 * s, s, potC[0]); rect(Lr, cx + potW * 0.8 - 2 * s, potY + 5 * s, 2 * s, s, potC[0]);
        K.commit(g, Lr, ink);
        for (let x = Math.round(cx - potW * 0.9); x < cx + potW * 0.9; x++) if (K.hash(x, 3, seed) < 0.5) put(g, x, potY - s - 1, hx('#5a8a3a'));
        for (let k = falling.length - 1; k >= 0; k--) { const f = falling[k]; f.y += 0.25 * s; f.x += Math.sin(t * 2 + k) * 0.3; if (f.y > potY + 6 * s) { falling.splice(k, 1); continue; } put(g, f.x, f.y, f.c); }
      };
    },
  });

  add({
    name: 'Espalier', seed: 3, sizes: [100, 200], fps: 12,
    recipe: 'A fruit tree trained flat against a brick wall in a formal pattern: tiers, a fan, a candelabra or a lattice. Its shoots grow out along the wires, blossom, swell into fruit, and the season starts over.',
    make(R, U, g) {
      const { n, d } = g, s = n / 100, bg = new Uint32Array(n * n);
      const brick = R.pick([[160, 70, 50], [180, 110, 80], [130, 120, 110], [200, 170, 130]]);
      const bw = Math.round(8 * s), bh = Math.round(4 * s);
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        const row = (y / bh) | 0, off = row % 2 ? bw >> 1 : 0, col = ((x + off) / bw) | 0, mortar = y % bh === 0 || (x + off) % bw === 0;
        const k = 0.85 + ((row * 7 + col * 13) % 5) * 0.06;
        bg[y * n + x] = mortar ? rgb(200, 190, 170) : rgb(brick[0] * k, brick[1] * k, brick[2] * k);
      }
      const ground = Math.round(90 * s);
      for (let y = ground; y < n; y++) for (let x = 0; x < n; x++) bg[y * n + x] = (x * 5 + y) % 7 === 0 ? rgb(60, 44, 30) : rgb(84, 62, 42);
      let paths, born = -99, fruitC, kind;
      function design() {
        kind = R.pick(['tiers', 'fan', 'candelabra', 'lattice']);
        fruitC = R.pick([rgb(200, 40, 40), rgb(220, 200, 60), rgb(170, 200, 60), rgb(230, 120, 40)]);
        const cx = n / 2, P2 = [];
        if (kind === 'tiers') { const k = R.int(3, 4); const trunk = [[cx, ground], [cx, ground - (k * 16 + 4) * s]]; P2.push(trunk); for (let q = 0; q < k; q++) { const y = ground - (12 + q * 16) * s; P2.push([[cx, y], [cx - 40 * s, y]]); P2.push([[cx, y], [cx + 40 * s, y]]); } }
        else if (kind === 'fan') { const k = R.int(5, 8); for (let q = 0; q < k; q++) { const a = -Math.PI / 2 + (q / (k - 1) - 0.5) * 2.4; P2.push([[cx, ground], [cx + Math.cos(a) * 70 * s, ground + Math.sin(a) * 70 * s]]); } }
        else if (kind === 'candelabra') { const k = R.pick([4, 6]), y = ground - 16 * s; P2.push([[cx, ground], [cx, y]]); for (let q = 0; q < k; q++) { const x = cx + (q - (k - 1) / 2) * (70 / k) * s; P2.push([[cx, y], [x, y], [x, 12 * s]]); } }
        else { for (let q = 0; q < 5; q++) { const x = (q + 0.5) / 5 * n; P2.push([[x, ground], [x - 40 * s, ground - 40 * s * 1.6]]); P2.push([[x, ground], [x + 40 * s, ground - 40 * s * 1.6]]); } }
        paths = P2.map(pts => { const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); return { pts, cum, total: cum[cum.length - 1], delay: R.range(0, 3) }; });
      }
      return (t) => {
        if (t - born > 44) { design(); born = born < -50 ? t - 9 : t; }
        const age = t - born;
        d.set(bg);
        for (let k = 1; k <= 5; k++) { const y = ground - k * 16 * s + 4 * s; for (let x = 4 * s; x < n - 4 * s; x++) put(g, x, y, rgb(150, 150, 150)); }
        const bark = rgb(80, 56, 36), leaf = [rgb(50, 120, 50), rgb(90, 160, 60)];
        for (const p of paths) {
          const grown = Math.min(p.total, Math.max(0, age - p.delay) * 7.5 * s);
          let walked = 0;
          for (let i = 1; i < p.pts.length; i++) {
            const [ax, ay] = p.pts[i - 1], [bx, by] = p.pts[i], L = p.cum[i] - p.cum[i - 1];
            if (walked >= grown) break;
            const f = Math.min(1, (grown - walked) / L), ex = ax + (bx - ax) * f, ey = ay + (by - ay) * f;
            line(g, ax, ay, ex, ey, (x, y, j) => {
              rect(g, x - (s > 1 ? 1 : 0), y - (s > 1 ? 1 : 0), Math.max(2, Math.round(2 * s)), Math.max(2, Math.round(2 * s)), bark);
              if (j % Math.max(2, Math.round(2.5 * s)) === 0 && j > 2) {
                const side = (j / Math.round(3 * s)) % 2 ? 1 : -1, nx = (by - ay) / L, ny = -(bx - ax) / L;
                const lk = Math.max(1, Math.round(s)); rect(g, x + nx * side * 3 * s, y + ny * side * 3 * s, lk + 1, lk, leaf[j % 2]); rect(g, x + nx * side * 2 * s, y + ny * side * 2 * s, lk, lk, leaf[1]);
                const node = (j / Math.round(3 * s)) | 0;
                if (node % 3 === 1 && age > 20 && age < 27) put(g, x - nx * side * 2 * s, y - ny * side * 2 * s, (node + j) % 2 ? rgb(250, 220, 230) : WHITE);
                if (node % 4 === 2 && age > 26) { const r = Math.min(2.4 * s, (age - 26) * 0.25 * s); if (r > 0.6) disc(g, x - nx * side * 2.5 * s, y - ny * side * 2.5 * s + r * 0.6, r, mix(rgb(120, 170, 60), fruitC, U.clamp((age - 28) / 8))); }
              }
            });
            walked += L;
          }
        }
        if (age > 42) U.fadePx(d, 44 - age);
      };
    },
  });

  add({
    name: 'Fairy Ring', seed: 2, sizes: [100, 200], fps: 12,
    interactive: 'Click the lawn to start a new ring there.',
    recipe: 'A mown lawn from above. Rings of mushrooms spread outward from hidden centres, a lush green band at their edge and dead brown grass behind; where two rings meet they stop, and the lawn slowly heals. Click to start a ring of your own; some variations are drawn in chunkier cells with other lawns and caps.',
    make(R, U, g) {
      if (ogLook(g)) return fairyOG(R, U, g);
      return K.chunky(g, 50, g2 => { g2.trait = g.trait; return fairyNew(R, U, g2); });
    },
  });

  add({
    name: 'Meadow', seed: 0, sizes: [40, 50], fps: 12,
    interactive: 'Move the pointer through the grass and it bends away from you.',
    listens: 'Your voice or music is the wind: the louder it is, the harder the grass blows.',
    recipe: 'A wildflower meadow under a big banded sky with flat pixel clouds: tall blades of grass in front, poppies, cornflowers, daisies and buttercups as crisp sprites, smaller and paler toward the hills, butterflies over it. Gusts roll through the grass, and the pointer pushes it aside.',
    make(R, U, g) {
      const { n, d } = g, s = n / 40, seed = R.int(1, 99);
      const SK = R.pick([['#4a98e0', '#7ab8ec', '#b8dcf8'], ['#ff8a5a', '#ffb07a', '#ffe0a8'], ['#7a8a9a', '#9aa8b4', '#c0c8d0'], ['#5a6ad8', '#9a8ae0', '#f0b0c8']]).map(hx);
      const GR = R.pick([['#2e7a2e', '#4a9a3a', '#7ac04a', '#1e5a24'], ['#5a8a2a', '#7aa83a', '#a8c84a', '#3a6018'], ['#3a7a5a', '#5a9a6a', '#8ac08a', '#245a3a']]).map(hx);
      const horizon = Math.round(n * R.range(0.38, 0.5));
      const FL = { poppy: ['#e8322a', '#1a1018'], corn: ['#3a6ad8', '#1a1a50'], daisy: ['#ffffff', '#f2c230'], butter: ['#f2d23a', '#c8901a'], pink: ['#f08ab8', '#c84a7a'] };
      const kinds = R.shuffle(Object.keys(FL)).slice(0, R.int(2, 4));
      const blades = Array.from({ length: n * 2 }, () => ({ x: R.range(0, n), h: R.range(0.15, 0.4) * n, c: R.int(0, 2), ph: R.range(0, TAU) }));
      const flowers = Array.from({ length: R.int(25, 50) }, () => { const y = R.range(horizon + 2, n); return { x: R.range(0, n), y, k: R.pick(kinds), big: (y - horizon) / (n - horizon) > 0.6 }; }).sort((a, b) => a.y - b.y);
      const clouds = Array.from({ length: R.int(2, 4) }, () => ({ x: R.range(0, n), y: R.range(0.05, 0.6) * horizon, w: R.range(6, 12) * s, v: R.range(0.05, 0.15) }));
      let windPh = 0, windAmp = 1;
      T(g, 'Sky', ['Blue', 'Sunset', 'Overcast', 'Lilac'][['#4a98e0', '#ff8a5a', '#7a8a9a', '#5a6ad8'].map(hx).indexOf(SK[0])]); T(g, 'Grass', ['Green', 'Hay', 'Sage'][['#2e7a2e', '#5a8a2a', '#3a7a5a'].map(hx).indexOf(GR[0])]);
      T(g, 'Flowers', kinds.map(k => ({ poppy: 'Poppies', corn: 'Cornflowers', daisy: 'Daisies', butter: 'Buttercups', pink: 'Campion' }[k])).slice(0, 2).join(' and ')); T(g, 'Clouds', clouds.length);
      // new trait: what lies beyond the field
      const far = T(g, 'Beyond', alt(g, 'Hills', [['Hills', 3], ['Mountains', 1], ['Sea', 1], ['Windmill', 0.6]])), farC = mix(SK[1], GR[3], 0.45), snowC = mix(SK[2], WHITE, 0.6);
      const flies = Array.from({ length: R.int(1, 4) }, () => ({ x: R.range(0, n), y: R.range(horizon, n * 0.8), c: hx(R.pick(['#ffffff', '#f2c230', '#5ac8ff', '#ff8a2a'])), ph: R.range(0, TAU) }));
      return (t) => {
        K.bands(g, 0, horizon, SK);
        for (const c of clouds) { const cx = ((c.x + t * c.v * s) % (n + c.w * 2)) - c.w; K.ell(g, cx, c.y, c.w, c.w * 0.35, (x, y, nx, ny) => ny > 0.2 ? mix(SK[2], WHITE, 0.4) : WHITE); K.ell(g, cx + c.w * 0.3, c.y - c.w * 0.2, c.w * 0.5, c.w * 0.3, WHITE); }
        // what lies beyond: mountains or the sea behind the far hill, or a windmill on it
        if (far === 'Mountains') for (let x = 0; x < n; x++) { const h = Math.round((5 + 6 * Math.abs(((x * 0.07 + seed * 0.13) % 2) - 1) + 1.5 * Math.sin(x * 0.31)) * s); for (let y = horizon - h; y < horizon; y++) d[y * n + x] = y < horizon - h + 1.5 * s && h > 7 * s ? snowC : farC; }
        if (far === 'Sea') for (let y = horizon - Math.round(4 * s); y < horizon; y++) for (let x = 0; x < n; x++) d[y * n + x] = ((x + y * 3 + (t * 2 | 0)) % 13 === 0) ? mix(SK[2], WHITE, 0.5) : mix(SK[0], hx('#1a4a8a'), 0.5);
        // far hill and the field
        for (let x = 0; x < n; x++) { const hy = horizon - Math.round((Math.sin(x * 0.08 + seed) * 0.5 + 0.5) * 3 * s); for (let y = hy; y < n; y++) d[y * n + x] = y < horizon + 2 ? GR[3] : (y - horizon) % 4 === 0 && ((x + y) % 7) < 3 ? GR[0] : GR[1]; }
        if (far === 'Windmill') {
          const mx = Math.round(n * 0.72), my = horizon - Math.round(3 * s), mc = shade(GR[3], 0.6);
          for (let q = 0; q < 8 * s; q++) rect(g, mx - Math.round((1.6 - q / (8 * s)) * 1.5 * s), my - q, Math.round((1.6 - q / (8 * s)) * 3 * s) + 1, 1, mc);
          const hy = my - 8 * s, a0 = t * 0.6; put(g, mx, hy, WHITE);
          for (let k = 0; k < 4; k++) { const a = a0 + k * Math.PI / 2; line(g, mx, hy, mx + Math.cos(a) * 6 * s, hy + Math.sin(a) * 6 * s, mix(mc, WHITE, 0.35)); }
        }
        // Listen: the room's loudness is the wind; it pushes the gusts along faster and bends the grass further
        const loud = g.input.listening ? g.input.level : 0;
        windPh += loud * 0.25; windAmp += ((1 + loud * 1.6) - windAmp) * 0.15;
        const gust = t * 0.8 + windPh, px = g.input.inside ? g.input.x * n : -99, py = g.input.inside ? g.input.y * n : -99;
        for (const f of flowers) {
          const lean = Math.sin(gust - f.x * 0.12) * 1.2 * windAmp + (Math.abs(f.x - px) < 6 * s && Math.abs(f.y - py) < 8 * s ? Math.sign(f.x - px) * 2 : 0), c = FL[f.k].map(hx);
          const fx = Math.round(f.x + lean), fy = Math.round(f.y - (f.big ? 4 : 2) * s);
          line(g, f.x, f.y, fx, fy, GR[0]);
          if (f.big) { put(g, fx, fy - 1, c[0]); put(g, fx - 1, fy, c[0]); put(g, fx + 1, fy, c[0]); put(g, fx, fy + 1, c[0]); put(g, fx, fy, c[1]); if (s > 1.1) { put(g, fx - 1, fy - 1, c[0]); put(g, fx + 1, fy + 1, c[0]); } }
          else put(g, fx, fy, c[0]);
        }
        // tall blades in front, bending with the gusts and away from the pointer
        for (const b of blades) {
          const push = Math.abs(b.x - px) < 7 * s && py > n - b.h - 4 * s ? Math.sign(b.x - px) * 4 * s : 0;
          const bend = Math.sin(gust - b.x * 0.12 + b.ph * 0.3) * 2.5 * s * windAmp + push;
          for (let q = 0; q < b.h; q++) { const u = q / b.h; put(g, b.x + bend * u * u, n - 1 - q, b.c === 2 ? GR[2] : u > 0.7 ? GR[2] : GR[b.c]); }
        }
        for (const f of flies) { f.x += Math.sin(t * 0.5 + f.ph) * 0.3; f.y += Math.cos(t * 0.7 + f.ph) * 0.2; f.x = (f.x + n) % n; const flap = (t * 10 + f.ph | 0) & 1; put(g, f.x, f.y, f.c); put(g, f.x + 1, f.y - flap, f.c); put(g, f.x - 1, f.y - flap, f.c); }
      };
    },
  });

  add({
    name: 'Fiddleheads', seed: 4, sizes: [100, 200], fps: 12,
    recipe: 'Fern fronds rise from a crown as tight spirals, each a coiled crozier that unrolls from the base upward, its leaflets opening as the coil passes them, until the whole fern stands open; then the next spring begins.',
    make(R, U, g) {
      const { n, d } = g, s = n / 100;
      const bg = rows(n, R.pick([[30, 50, 40], [40, 46, 36], [20, 36, 40]]), [12, 18, 14]);
      const young = rgb(170, 210, 90), old = rgb(60, 130, 50), fuzz = rgb(150, 110, 70);
      let fronds, born = -99;
      function sprout() {
        const m = R.int(5, 7);
        fronds = Array.from({ length: m }, (_, k) => ({ a: -Math.PI / 2 + (k / (m - 1) - 0.5) * 1.5 + R.range(-0.1, 0.1), N: R.int(36, 44), ds: R.range(2.1, 2.5) * s, t0: R.range(0, 10), rate: R.range(1.6, 2.4), lean: R.range(0.015, 0.03) * ((k / (m - 1) - 0.5) < 0 ? -1 : 1) }));
      }
      return (t) => {
        if (t - born > 44) { sprout(); born = t; }
        const age = t - born;
        for (let y = 0; y < n; y++) d.fill(bg[y], y * n, y * n + n);
        for (let y = Math.round(88 * s); y < n; y++) for (let x = 0; x < n; x++) d[y * n + x] = (x * 7 + y * 3) % 9 === 0 ? rgb(70, 50, 30) : rgb(46, 34, 24);
        const cx = n / 2, cy = 88 * s;
        for (const F of fronds) {
          const front = Math.max(0, (age - F.t0) * F.rate);
          let x = cx, y = cy, a = F.a;
          const pts = [];
          for (let i = 0; i < F.N; i++) {
            const open = i < front, coil = 0.55 / Math.max(0.6, (F.N - i) * 0.12) + 0.08;
            a += open ? F.lean * (1 + i * 0.03) : coil * (F.lean < 0 ? -1 : 1);
            x += Math.cos(a) * F.ds; y += Math.sin(a) * F.ds;
            pts.push([x, y, a, open, i]);
          }
          let px = cx, py = cy;
          for (const [x2, y2, a2, open, i] of pts) {
            const c = mix(young, old, U.clamp(age * 0.03 - i * 0.01));
            line(g, px, py, x2, y2, c);
            if (!open) { if (i % 2) put(g, x2 + Math.cos(a2 + 1.6) * s, y2 + Math.sin(a2 + 1.6) * s, fuzz); }
            else {
              const op = U.clamp((front - i) / 3), len = Math.sin(Math.PI * Math.min(1, (i + 2) / F.N)) * 13 * s * op;
              if (i % 2 === 0 && len > 0.8) for (const sd of [1, -1]) { const pa = a2 + sd * (1.1 - 0.4 * op), ex = x2 + Math.cos(pa) * len, ey = y2 + Math.sin(pa) * len; line(g, x2, y2, ex, ey, c); put(g, (x2 + ex) / 2 + Math.cos(pa + sd) * s, (y2 + ey) / 2 + Math.sin(pa + sd) * s, c); }
            }
            px = x2; py = y2;
          }
        }
        if (age > 42) U.fadePx(d, 44 - age);
      };
    },
  });

  add({
    name: 'Allotment', seed: 4, sizes: [100, 200], fps: 12,
    recipe: 'Vegetable beds from above: cabbages, lettuces, carrots, tomatoes and onions in rows. Each bed grows, is harvested row by row, dug over dark and sown again, while a sprinkler darkens the soil in passing.',
    make(R, U, g) {
      const { n, d } = g, s = n / 100, beds = [], B = R.int(3, 4), gap = 5 * s, bh = (n - gap * (B + 1)) / B;
      const CROPS = ['cabbage', 'lettuce', 'carrot', 'tomato', 'onion', 'red'];
      for (let k = 0; k < B; k++) beds.push({ y: gap + k * (bh + gap), crop: R.pick(CROPS), t0: R.range(-30, 0), rows: R.int(2, 3) });
      const wet = new Float32Array(n * n);
      const soil = [rgb(90, 60, 40), rgb(70, 46, 30)], path = rgb(190, 180, 160), path2 = shade(path, 0.85);
      // [dug][furrow][wetness 0..4]
      const SOIL = [0, 1].map(dug => [0, 1].map(fu => Array.from({ length: 5 }, (_, w) => shade(soil[fu], (dug ? 0.7 : 1) * (1 - w / 4 * 0.35)))));
      return (t, dt) => {
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) d[y * n + x] = (x * 3 + y * 7) % 11 === 0 ? path2 : path;
        // the sprinkler sweeps a slow arc
        const sa = Math.sin(t * 0.3) * 1.2, sx = n * 0.5, sy = n * 0.98;
        for (let r = 0; r < n * 0.9; r += 1.5) { const x = sx + Math.sin(sa) * r, y = sy - Math.cos(sa) * r; if (x >= 0 && y >= 0 && x < n && y < n) for (let q = -2; q <= 2; q++) { const xx = (x + q) | 0; if (xx >= 0 && xx < n) wet[(y | 0) * n + xx] = 1; } }
        for (const b of beds) {
          const cyc = ((t - b.t0) % 40) / 40, grow = U.clamp(cyc / 0.6), harvest = U.clamp((cyc - 0.65) / 0.15), y0 = b.y, dug = cyc > 0.8 && cyc < 0.9 ? 1 : 0, fRow = Math.max(1, Math.round(bh / b.rows / 2));
          for (let y = Math.floor(y0); y < y0 + bh; y++) for (let x = Math.floor(gap); x < n - gap; x++) {
            const i = y * n + x, furrow = ((y - y0) % fRow) === 0 ? 1 : 0, w = wet[i];
            d[i] = SOIL[dug][furrow][w > 0.05 ? Math.min(4, 1 + (w * 3.99) | 0) : 0];
          }
          const rh = bh / b.rows, sp = rh * 0.9;
          for (let r = 0; r < b.rows; r++) {
            const yy = y0 + rh * (r + 0.5);
            if (harvest > (r + 1) / b.rows - 0.001 && cyc < 0.92) continue;
            for (let x = gap + sp / 2; x < n - gap; x += sp) {
              const gr = cyc > 0.92 ? 0.08 : grow, R0 = rh * 0.42 * gr;
              if (R0 < 0.8) { put(g, x, yy, rgb(120, 180, 80)); continue; }
              if (b.crop === 'cabbage') { disc(g, x, yy, R0, rgb(70, 120, 110)); disc(g, x, yy, R0 * 0.7, rgb(110, 160, 140)); disc(g, x - R0 * 0.2, yy - R0 * 0.2, R0 * 0.35, rgb(170, 210, 180)); }
              else if (b.crop === 'lettuce' || b.crop === 'red') { const c = b.crop === 'red' ? [rgb(130, 40, 60), rgb(170, 70, 90)] : [rgb(90, 170, 60), rgb(150, 210, 90)]; for (let q = 0; q < 10; q++) { const a = q / 10 * TAU; disc(g, x + Math.cos(a) * R0 * 0.55, yy + Math.sin(a) * R0 * 0.55, R0 * 0.5, c[q % 2]); } disc(g, x, yy, R0 * 0.4, c[1]); }
              else if (b.crop === 'carrot') { for (let q = 0; q < 7; q++) { const a = q / 7 * TAU + Math.sin(t + x) * 0.1; line(g, x, yy, x + Math.cos(a) * R0, yy + Math.sin(a) * R0, q % 2 ? rgb(80, 150, 50) : rgb(110, 180, 60)); } if (gr > 0.9) put(g, x, yy, rgb(240, 130, 30)); }
              else if (b.crop === 'tomato') { disc(g, x, yy, R0, rgb(50, 110, 40)); if (gr > 0.6) for (let q = 0; q < 4; q++) put(g, x + Math.cos(q * 1.9) * R0 * 0.6, yy + Math.sin(q * 1.9) * R0 * 0.6, mix(rgb(120, 170, 60), rgb(220, 40, 30), U.clamp((gr - 0.6) * 2.5))); }
              else { for (let q = 0; q < 4; q++) put(g, x + (q - 1.5) * s * 0.8, yy - (q % 2) * s, rgb(120, 170, 90)); disc(g, x, yy, Math.max(0.8, R0 * 0.35), rgb(230, 220, 190)); }
            }
          }
        }
        for (let i = 0; i < wet.length; i++) if (wet[i] > 0) wet[i] = Math.max(0, wet[i] - dt * 0.05);
        put(g, n * 0.5, n * 0.98, rgb(200, 200, 210));
      };
    },
  });

  add({
    name: 'Raked Gravel', seed: 1, sizes: [40, 50], fps: 12,
    interactive: 'Drag across the gravel to rake your own grooves.',
    recipe: 'A dry garden from above: pale gravel raked into grooves that ring each mossy stone and run straight between them, while a rake slowly redraws a stretch at a time. Drag across it to rake your own lines; left alone, it smooths them back.',
    make(R, U, g) {
      const { n, d } = g, s = n / 40, seed = R.int(1, 99);
      const GV = R.pick([['#e8e4d8', '#c8c2b2', '#a8a292'], ['#d8dcd8', '#b0b6b2', '#8a908c'], ['#e8dcc0', '#c8b898', '#a89878'], ['#3a3a40', '#2a2a30', '#1c1c22']]).map(hx);
      const stones = Array.from({ length: R.int(2, 5) }, () => ({ x: R.range(0.15, 0.85) * n, y: R.range(0.15, 0.85) * n, r: R.range(2.5, 5.5) * s, c: K.tones(hx(R.pick(['#6a6a72', '#7a6a5a', '#4a4a50', '#8a8478']))), moss: R.bool(0.6) }));
      const straight = R.pick(['h', 'v', 'd']), gap = Math.max(2, Math.round(2 * s));
      // the groove phase of every cell: rings round the nearest stone, straight lines elsewhere
      const base = new Float32Array(n * n), user = new Float32Array(n * n).fill(-1), age = new Float32Array(n * n);
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        let best = 1e9, ph = 0;
        for (const st of stones) { const dd = Math.hypot(x + 0.5 - st.x, y + 0.5 - st.y) - st.r; if (dd < best) { best = dd; ph = dd; } }
        base[y * n + x] = best < 7 * s ? ph : straight === 'h' ? y : straight === 'v' ? x : (x + y) * 0.7;
      }
      let lx = -1, ly = -1, rk = 0;
      T(g, 'Gravel', ['White', 'Grey', 'Sand', 'Charcoal'][['#e8e4d8', '#d8dcd8', '#e8dcc0', '#3a3a40'].map(hx).indexOf(GV[0])]); T(g, 'Stones', stones.length); T(g, 'Raked', { h: 'Across', v: 'Down', d: 'Diagonal' }[straight]); T(g, 'Moss', stones.filter(st => st.moss).length ? 'Yes' : 'No');
      // new traits: what the season has dropped on the gravel, and an ornament at the edge
      const fall = T(g, 'Season', alt(g, 'Bare', [['Bare', 3], ['Maple Leaves', 1], ['Cherry Petals', 1], ['First Snow', 0.6]])), orn = T(g, 'Ornament', alt(g, 'None', [['None', 3], ['Stone Lantern', 1], ['Water Basin', 1]]));
      const ox = n * (stones[0] && stones[0].x < n / 2 ? 0.86 : 0.14), oy = n * 0.84, FALLC = { 'Maple Leaves': ['#c8321e', '#e8622a', '#a81e1e'], 'Cherry Petals': ['#f8c8d8', '#ffffff', '#f0a8c0'], 'First Snow': ['#ffffff', '#f0f4f8', '#e0e8f0'] }[fall];
      function rake(x0, y0, x1, y1) {
        const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy);
        if (len < 0.3) return;
        const ux = dx / len, uy = dy / len, w = 3.5 * s;
        for (let y = Math.max(0, Math.floor(Math.min(y0, y1) - w)); y <= Math.min(n - 1, Math.ceil(Math.max(y0, y1) + w)); y++) for (let x = Math.max(0, Math.floor(Math.min(x0, x1) - w)); x <= Math.min(n - 1, Math.ceil(Math.max(x0, x1) + w)); x++) {
          const px = x + 0.5 - x0, py = y + 0.5 - y0, along = px * ux + py * uy, across = px * uy - py * ux;
          if (along < -1 || along > len + 1 || Math.abs(across) > w) continue;
          user[y * n + x] = across + 50; age[y * n + x] = 0;
        }
      }
      return (t) => {
        // the pointer rakes while pressed; with no pointer, a slow rake wanders
        if (g.input.down) { const x = g.input.x * n, y = g.input.y * n; if (lx >= 0) rake(lx, ly, x, y); lx = x; ly = y; }
        else lx = -1;
        if (!g.input.inside) { const a = t * 0.15, x = n / 2 + Math.cos(a) * n * 0.35, y = n / 2 + Math.sin(a * 1.3) * n * 0.35; if (rk) rake(rk[0], rk[1], x, y); rk = [x, y]; }
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          const i = y * n + x;
          if (user[i] >= 0) { age[i] += 1; if (age[i] > 400 + K.hash(x, y, seed) * 200) user[i] = -1; }
          const ph = user[i] >= 0 ? user[i] : base[i], k = Math.round(ph) % gap;
          d[i] = k === 0 ? GV[2] : k === 1 && gap > 2 ? GV[0] : GV[1];
          if (K.hash(x, y, seed) < 0.04) d[i] = GV[0];
        }
        for (const st of stones) {
          K.ell(g, st.x + 0.8 * s, st.y + 0.8 * s, st.r, st.r * 0.85, shade(GV[2], 0.75));
          K.ell(g, st.x, st.y, st.r, st.r * 0.85, (x, y, nx, ny) => st.moss && ny < -0.2 && K.hash(x, y, seed) < 0.6 ? hx(K.hash(x, y, 2) < 0.5 ? '#4a7a2a' : '#6a9a3a') : K.cel(nx, ny, [-0.5, -0.6, 0.6], st.c.slice(1)));
        }
        if (FALLC) for (let k = 0; k < (fall === 'First Snow' ? 70 : 26); k++) { const x = K.hash(k, 1, seed) * n, y = K.hash(k, 2, seed) * n, c = hx(FALLC[k % 3]); put(g, x, y, c); if (fall === 'Maple Leaves' && k % 2) put(g, x + 1, y, c); }
        if (orn === 'Stone Lantern') { const c = K.tones(hx('#8a8478')); K.ell(g, ox + s, oy + 3 * s, 3 * s, 1.2 * s, shade(GV[2], 0.7)); rect(g, ox - s, oy - 2 * s, 2 * s, 5 * s, c[1]); rect(g, ox - 2 * s, oy - 4 * s, 4 * s, 2 * s, c[2]); put(g, ox, oy - 3 * s, hx('#ffd27a')); rect(g, ox - 3 * s, oy - 5 * s, 6 * s, s, c[3]); rect(g, ox - s, oy - 6 * s, 2 * s, s, c[2]); }
        if (orn === 'Water Basin') { K.ell(g, ox + s, oy + s, 3.4 * s, 2.4 * s, shade(GV[2], 0.7)); K.ell(g, ox, oy, 3.2 * s, 2.4 * s, hx('#7a7468')); K.ell(g, ox, oy, 2.2 * s, 1.5 * s, (x, y, nx, ny) => nx < -0.3 && ny < -0.2 ? hx('#8ac0d8') : hx('#2a5a7a')); line(g, ox + 2 * s, oy - 4 * s, ox + 0.5 * s, oy - s, hx('#6a8a3a')); if (((t * 2) | 0) % 3 === 0) put(g, ox + 0.5 * s, oy - 0.5 * s, WHITE); }
        if (!g.input.inside && rk) { put(g, rk[0], rk[1], hx('#8a5a2a')); put(g, rk[0] + 1, rk[1], hx('#8a5a2a')); }
      };
    },
  });

  // the lab's helpers for Sunflowers (import-daily-issue.mjs)
  function legOf(g, tag, names) {
    if (g.home) return null;
    const h = String(g.hash || '0x0').replace(/^0x/, '').padEnd(64, '0');
    let s = 0x6c656731;
    for (let i = 0; i < tag.length; i++) s = Math.imul(s ^ tag.charCodeAt(i), 0x9e3779b1) >>> 0;
    for (let i = 0; i < 64; i += 8) s = Math.imul(s ^ parseInt(h.slice(i, i + 8), 16), 0x85ebca6b) >>> 0;
    s ^= s >>> 16; s = Math.imul(s, 0x85ebca6b) >>> 0; s ^= s >>> 13; s = Math.imul(s, 0xc2b2ae35) >>> 0;
    const u = ((s ^ (s >>> 16)) >>> 0) / 4294967296;
    if (u >= 1 / 400) return null;
    const id = Math.min(2, Math.floor(u * 1200));
    let out = '0x';
    for (let j = 0; j < 8; j++) {
      s = (s + 0x9e3779b9) | 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      out += ((t ^ (t >>> 14)) >>> 0).toString(16).padStart(8, '0');
    }
    return { id, name: names[id], R: P.rngFromHash(out) };
  }
  const wpick = (R, opts) => { let s = 0; for (const o of opts) s += o[1]; let r = R() * s; for (const o of opts) { r -= o[1]; if (r < 0) return o[0]; } return opts[0][0]; };

  // Fairy Ring: the original, exactly, with input hooks that never draw from R
  // the lab's helpers for Sunflowers (import-daily-issue.mjs)
  function rareOf(g, tag, rareName, secretName) {
    if (g.home) return { tier: 0, label: 'None', R: null };
    const h = String(g.hash || '0x0').replace(/^0x/, '').padEnd(64, '0');
    let s = 0x72617231;
    for (let i = 0; i < tag.length; i++) s = Math.imul(s ^ tag.charCodeAt(i), 0x9e3779b1) >>> 0;
    for (let i = 0; i < 64; i += 8) s = Math.imul(s ^ parseInt(h.slice(i, i + 8), 16), 0x85ebca6b) >>> 0;
    s ^= s >>> 16; s = Math.imul(s, 0x85ebca6b) >>> 0; s ^= s >>> 13; s = Math.imul(s, 0xc2b2ae35) >>> 0;
    const u = ((s ^ (s >>> 16)) >>> 0) / 4294967296;
    const tier = u < 1 / 120 ? 2 : u < 5 / 120 ? 1 : 0;
    let out = '0x';
    for (let j = 0; j < 8; j++) {
      s = (s + 0x9e3779b9) | 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      out += ((t ^ (t >>> 14)) >>> 0).toString(16).padStart(8, '0');
    }
    return { tier, label: tier === 2 ? 'Secret · ' + secretName : tier === 1 ? 'Rare · ' + rareName : 'None', R: P.rngFromHash(out) };
  }
  add({
    name: 'Sunflowers', countTraits: ["Layout","Backdrop","Rare Find"], seed: 2, sizes: [40, 50], fps: 12,
    interactive: 'Drag to steer the sunbeam—every sunflower turns to follow; tap a head to shake petals & lure bees.',
    recipe: 'Heliotropic sunflowers turning across a changing day—from summer noon and golden hour to storm breaks and harvest moons—above rolling fields, barns, windmills and stone walls. Drag to steer the sunbeam; tap any bloom to shake loose petals, seeds and lure visitors.',
    make(R, U, g) {
      const { n, d } = g, s = n / 40, Lr = K.layer(n), seed = R.int(1, 999);
      const leg = legOf(g, 'Sunflowers', ['Hardlight Bloom', 'Titanium Corona', 'Nebula Solstice']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');

      // Local fast pixel & light helpers (private to Sunflowers)
      const lbuf = Lr.d;
      const pset = (buf, x, y, c) => { const ix = x | 0, iy = y | 0; if (ix >= 0 && iy >= 0 && ix < n && iy < n) buf[iy * n + ix] = c; };
      const addGlow = (pk, tr, tg, tb, a) => {
        let r = (pk & 255) + tr * a; if (r > 255) r = 255;
        let g0 = ((pk >> 8) & 255) + tg * a; if (g0 > 255) g0 = 255;
        let b = ((pk >> 16) & 255) + tb * a; if (b > 255) b = 255;
        return (0xff000000 | ((b | 0) << 16) | ((g0 | 0) << 8) | (r | 0)) >>> 0;
      };
      // Fast solid disc/ellipse directly on Lr.d (zero callback overhead)
      const ellL = (cx, cy, rx, ry, col) => {
        const x0 = Math.max(0, Math.floor(cx - rx)), x1 = Math.min(n - 1, Math.ceil(cx + rx));
        const y0 = Math.max(0, Math.floor(cy - ry)), y1 = Math.min(n - 1, Math.ceil(cy + ry));
        const irx = 1 / Math.max(0.5, rx), iry = 1 / Math.max(0.5, ry);
        for (let y = y0; y <= y1; y++) {
          const ny = (y + 0.5 - cy) * iry, ny2 = ny * ny;
          if (ny2 > 1) continue;
          const row = y * n;
          for (let x = x0; x <= x1; x++) {
            const nx = (x + 0.5 - cx) * irx;
            if (nx * nx + ny2 <= 1) lbuf[row + x] = col;
          }
        }
      };
      // Fast 1-cell outline commit from Lr.d into d, clearing Lr.d
      const commitLr = (ink) => {
        for (let y = 0; y < n; y++) {
          const row = y * n;
          for (let x = 0; x < n; x++) {
            const i = row + x, v = lbuf[i];
            if (v) { d[i] = v; continue; }
            if ((x > 0 && lbuf[i - 1]) || (x < n - 1 && lbuf[i + 1]) || (y > 0 && lbuf[i - n]) || (y < n - 1 && lbuf[i + n])) {
              d[i] = ink;
            }
          }
        }
        lbuf.fill(0);
      };
      // Fast leaf onto Lr.d (3-tone lit heart-oval)
      const drawLeaf = (cx, cy, rx, ry, cHi, cMid, cLo) => {
        const x0 = Math.max(0, Math.floor(cx - rx)), x1 = Math.min(n - 1, Math.ceil(cx + rx));
        const y0 = Math.max(0, Math.floor(cy - ry)), y1 = Math.min(n - 1, Math.ceil(cy + ry));
        const irx = 1 / Math.max(0.5, rx), iry = 1 / Math.max(0.5, ry);
        for (let y = y0; y <= y1; y++) {
          const ny = (y + 0.5 - cy) * iry, ny2 = ny * ny;
          if (ny2 > 1) continue;
          const col = ny < -0.2 ? cHi : (ny > 0.35 ? cLo : cMid), row = y * n;
          for (let x = x0; x <= x1; x++) {
            const nx = (x + 0.5 - cx) * irx;
            if (nx * nx + ny2 <= 1) lbuf[row + x] = col;
          }
        }
      };
      // Precomputed radial tables for 10, 12 and 14 petals
      const mkTrig = m => [Float32Array.from({ length: m }, (_, k) => Math.cos(k / m * TAU)), Float32Array.from({ length: m }, (_, k) => Math.sin(k / m * TAU))];
      const [C10, S10] = mkTrig(10), [C12, S12] = mkTrig(12), [C14, S14] = mkTrig(14);
      const fillSkyDither = (buf, y0, y1, ramp) => {
        const span = Math.max(1, y1 - y0), steps = ramp.length - 1;
        for (let y = y0; y < y1; y++) {
          const u = ((y - y0) / span) * steps;
          const idx = Math.min(steps - 1, u | 0), frac = u - idx;
          const c0 = ramp[idx], c1 = ramp[idx + 1];
          for (let x = 0; x < n; x++) buf[y * n + x] = dth(x, y) < frac ? c1 : c0;
        }
      };
      // Build flower arrangements given an RNG and layout name (with breathing room for sky & landmarks)
      const buildLayout = (rng, lay) => {
        const list = [];
        if (lay === 'Hero Giant') {
          const side = rng.bool(0.5) ? 1 : -1;
          const hx0 = n * (0.5 + side * rng.range(0.04, 0.10));
          list.push({ x: n * (0.5 - side * 0.34), h: rng.range(0.32, 0.40) * n, r: rng.range(3.3, 4.0) * s, ph: rng.range(0, TAU), depth: 0, shake: 0, spin: 0 });
          list.push({ x: n * (0.5 + side * 0.37), h: rng.range(0.28, 0.36) * n, r: rng.range(3.0, 3.6) * s, ph: rng.range(0, TAU), depth: 0, shake: 0, spin: 0 });
          list.push({ x: hx0, h: rng.range(0.48, 0.56) * n, r: rng.range(7.2, 8.2) * s, ph: rng.range(0, TAU), depth: 1, shake: 0, spin: 0 });
        } else if (lay === 'Dense Row') {
          for (let k = 0; k < 5; k++) {
            const backRow = k === 1 || k === 3;
            list.push({
              x: n * (0.11 + 0.78 * (k / 4)) + rng.range(-1.5, 1.5) * s,
              h: (backRow ? rng.range(0.46, 0.56) : rng.range(0.32, 0.42)) * n,
              r: (backRow ? rng.range(3.7, 4.4) : rng.range(4.1, 4.8)) * s,
              ph: rng.range(0, TAU), depth: backRow ? 0 : 1, shake: 0, spin: 0,
            });
          }
        } else if (lay === 'Twin Arch') {
          list.push({ x: n * rng.range(0.20, 0.25), h: rng.range(0.48, 0.58) * n, r: rng.range(5.4, 6.2) * s, ph: rng.range(0, TAU), depth: 1, arch: 1, shake: 0, spin: 0 });
          list.push({ x: n * rng.range(0.75, 0.80), h: rng.range(0.44, 0.54) * n, r: rng.range(5.1, 5.9) * s, ph: rng.range(0, TAU), depth: 1, arch: -1, shake: 0, spin: 0 });
          if (rng.bool(0.45)) list.push({ x: n * rng.range(0.46, 0.54), h: rng.range(0.24, 0.30) * n, r: rng.range(2.9, 3.4) * s, ph: rng.range(0, TAU), depth: 0, arch: 0, shake: 0, spin: 0 });
        } else {
          // Tall Trio (signature home composition)
          const xs = [0.21, 0.51, 0.80], hs = [0.42, 0.57, 0.38], rs = [4.5, 5.8, 4.3];
          for (let k = 0; k < 3; k++) {
            list.push({
              x: n * (xs[k] + (g.home ? 0 : rng.range(-0.04, 0.04))),
              h: n * (hs[k] + (g.home ? 0 : rng.range(-0.05, 0.05))),
              r: (rs[k] + (g.home ? 0 : rng.range(-0.35, 0.45))) * s,
              ph: rng.range(0, TAU), depth: k === 1 ? 1 : 0, shake: 0, spin: 0,
            });
          }
        }
        list.sort((a, b) => a.depth - b.depth || a.r - b.r);
        return list;
      };
      // Plump pointed radial petal onto Lr.d (clean teardrop, no spiky needle pixel)
      const drawPetal = (cx, cy, ax, ay, len, wid, col) => {
        ellL(cx + ax * len * 0.45, cy + ay * len * 0.45, wid, wid, col);
        ellL(cx + ax * len * 0.82, cy + ay * len * 0.82, Math.max(0.65, wid * 0.64), Math.max(0.65, wid * 0.64), col);
      };
      // Warm dithered sunbeam cone from (sx, sy) toward flowers
      const drawBeam = (sx, sy, targetY, rgbAdd, strength) => {
        const yMin = Math.max(0, Math.floor(sy));
        const yMax = Math.min(n - 1, Math.ceil(targetY));
        for (let y = yMin; y <= yMax; y++) {
          const v = (y - sy) / Math.max(1, targetY - sy);
          const hw = (2.5 + v * 12) * s;
          const bx = sx + (n * 0.5 - sx) * v * 0.35;
          const x0 = Math.max(0, Math.floor(bx - hw)), x1 = Math.min(n - 1, Math.ceil(bx + hw));
          const row = y * n;
          for (let x = x0; x <= x1; x++) {
            const dx = (x - bx) / hw;
            const st = (1 - dx * dx) * (1 - v * 0.42) * strength;
            if (st > 0.08 && dth(x, y) < st) d[row + x] = addGlow(d[row + x], rgbAdd[0], rgbAdd[1], rgbAdd[2], 0.5);
          }
        }
      };

      // =========================================================================
      // LEGENDARY 1: HARDLIGHT BLOOM (Tron-like Hard-Light Energy Construct)
      // =========================================================================
      if (leg && leg.id === 0) {
        const LR = leg.R;
        const spectrum = T(g, 'Spectrum', wpick(LR, [['Cyan & Magenta', 34], ['Amber & Cyan', 33], ['Ultraviolet & Ice', 33]]));
        const gridStyle = T(g, 'Grid', wpick(LR, [['Laser Horizon', 34], ['Circuit Bus', 33], ['Data Monoliths', 33]]));
        const coreStyle = T(g, 'Core', wpick(LR, [['Prism Matrix', 34], ['Pulse Ring', 33], ['Laser Lattice', 33]]));
        const lay = T(g, 'Layout', wpick(LR, [['Tall Trio', 32], ['Hero Giant', 30], ['Twin Arch', 22], ['Dense Row', 16]]));

        const PAL = {
          'Cyan & Magenta': {
            sky: ['#040614', '#070b22', '#0d1438', '#172054'].map(hx),
            floor: ['#040614', '#090e28'].map(hx),
            grid: ['#124070', '#24d8f8', '#ff3eb8'].map(hx),
            pet: ['#e4ffff', '#44f0ff', '#1696d4', '#0d3e72'].map(hx),
            edge: hx('#ff44c4'), edgeHot: hx('#ffc8f4'), voidInk: hx('#040614'),
            stem: ['#0c2c52', '#20a8e0', '#c8ffff'].map(hx),
            core: ['#06091e', '#ff38b8', '#ff9ee8', '#f0ffff'].map(hx),
            sun: ['#ffffff', '#72f6ff', '#ff44c4'].map(hx),
            beam: [42, 132, 160],
          },
          'Amber & Cyan': {
            sky: ['#060714', '#0b0e24', '#15193c', '#242352'].map(hx),
            floor: ['#050614', '#0e1026'].map(hx),
            grid: ['#144e6e', '#2ee0ff', '#ffa224'].map(hx),
            pet: ['#fff8cc', '#ffb632', '#d46418', '#5e280e'].map(hx),
            edge: hx('#34f0ff'), edgeHot: hx('#d8ffff'), voidInk: hx('#060714'),
            stem: ['#10324e', '#26a8dc', '#c8fbff'].map(hx),
            core: ['#090b1e', '#2ee8ff', '#b2fcff', '#fff8d4'].map(hx),
            sun: ['#ffffff', '#ffd45a', '#34f0ff'].map(hx),
            beam: [148, 96, 28],
          },
          'Ultraviolet & Ice': {
            sky: ['#060516', '#0d0928', '#1a1144', '#2c1a64'].map(hx),
            floor: ['#050414', '#100a2a'].map(hx),
            grid: ['#3d207e', '#b452ff', '#48f2ff'].map(hx),
            pet: ['#f6dcff', '#c260ff', '#7428d4', '#30146c'].map(hx),
            edge: hx('#4cf4ff'), edgeHot: hx('#e0ffff'), voidInk: hx('#060516'),
            stem: ['#1e104c', '#823ce0', '#4cf4ff'].map(hx),
            core: ['#09061e', '#48f0ff', '#c8fcff', '#ff94f6'].map(hx),
            sun: ['#ffffff', '#dc9eff', '#4cf4ff'].map(hx),
            beam: [108, 62, 168],
          },
        }[spectrum];

        const horizon = Math.round(n * 0.68);
        const flowers = buildLayout(LR, lay, horizon);
        for (const f of flowers) f.h *= 0.92;
        const bg = new Uint32Array(n * n);
        const sunRight = LR.bool(0.5);
        const sunHomeX = n * (sunRight ? 0.80 : 0.20), sunHomeY = n * 0.14;

        // Precompute deep obsidian sky, cyber skyline, and 3D perspective laser grid
        fillSkyDither(bg, 0, horizon, PAL.sky);
        for (let k = 0; k < 14; k++) {
          const sx0 = K.hash(k, 3, seed) * n, sy0 = K.hash(k, 4, seed) * horizon * 0.62;
          pset(bg, sx0, sy0, mix(PAL.sky[3], PAL.grid[1], 0.4));
        }
        if (gridStyle === 'Laser Horizon') {
          const cx0 = n * 0.5, cy0 = horizon;
          for (const rad of [9 * s, 15 * s, 21 * s]) {
            for (let a = Math.PI; a <= TAU; a += 0.04) {
              const x = Math.round(cx0 + Math.cos(a) * rad), y = Math.round(cy0 + Math.sin(a) * rad * 0.82);
              if (y >= 1 && y < horizon && x >= 0 && x < n) {
                bg[y * n + x] = mix(bg[y * n + x], rad > 16 * s ? PAL.grid[2] : PAL.grid[1], 0.52);
              }
            }
          }
        } else if (gridStyle === 'Circuit Bus') {
          const trC = mix(PAL.sky[3], PAL.grid[1], 0.45), trC2 = mix(PAL.sky[3], PAL.grid[2], 0.42);
          for (let k = 0; k < 7; k++) {
            const bx = Math.round(n * (0.08 + k * 0.14 + (K.hash(k, 7, seed) - 0.5) * 0.04));
            const topY = Math.round(horizon * (0.14 + K.hash(k, 8, seed) * 0.42));
            const jogY = Math.round(topY + (horizon - topY) * 0.48);
            const jogDx = (k & 1 ? 1 : -1) * Math.round(2.5 * s);
            const col = k % 3 === 0 ? trC2 : trC;
            for (let y = horizon - 1; y >= jogY; y--) pset(bg, bx, y, col);
            const xA = Math.min(bx, bx + jogDx), xB = Math.max(bx, bx + jogDx);
            for (let x = xA; x <= xB; x++) pset(bg, x, jogY, col);
            for (let y = jogY; y >= topY; y--) pset(bg, bx + jogDx, y, col);
            pset(bg, bx + jogDx, topY, k % 3 === 0 ? PAL.grid[2] : PAL.grid[1]);
          }
        } else {
          // Data Monoliths: sleek obsidian cyber spires with luminous wireframe trim
          const towers = [
            [0.04, 0.15, 0.30], [0.19, 0.28, 0.21], [0.71, 0.80, 0.23], [0.85, 0.96, 0.34],
          ];
          for (let ti = 0; ti < towers.length; ti++) {
            const [u0, u1, hu] = towers[ti];
            const x0 = Math.round(u0 * n), x1 = Math.round(u1 * n), topY = Math.round(horizon - hu * horizon);
            const rail = ti % 2 === 0 ? PAL.grid[1] : PAL.grid[2];
            for (let y = topY; y < horizon; y++) {
              for (let x = x0; x <= x1; x++) {
                const isEdge = x === x0 || x === x1 || y === topY;
                bg[y * n + x] = isEdge ? mix(PAL.sky[1], rail, 0.68) : PAL.floor[0];
              }
              if ((y - topY) % Math.max(2, Math.round(3 * s)) === 1 && y > topY + 1) {
                for (let x = x0 + 2; x <= x1 - 2; x += 2) pset(bg, x, y, mix(PAL.sky[2], rail, 0.38));
              }
            }
          }
        }

        // Floor obsidian fill + glowing perspective Tron laser grid
        for (let y = horizon; y < n; y++) {
          const row = y * n, c = (y - horizon) < 2 * s ? PAL.floor[1] : PAL.floor[0];
          for (let x = 0; x < n; x++) bg[row + x] = c;
        }
        const hLines = [];
        for (let k = 0; k <= 5; k++) {
          const gy = horizon + Math.round(Math.pow(k / 5, 1.75) * (n - 1 - horizon));
          hLines.push(gy);
          const col = k === 0 ? PAL.grid[2] : (k === 1 ? mix(PAL.grid[0], PAL.grid[1], 0.45) : PAL.grid[0]);
          for (let x = 0; x < n; x++) pset(bg, x, gy, col);
        }
        const vpX = n * 0.5, vpY = horizon - 4 * s;
        const rayCount = 9;
        const rayEnds = [];
        for (let k = 0; k < rayCount; k++) {
          const bx = -n * 0.35 + (k / (rayCount - 1)) * n * 1.7;
          rayEnds.push(bx);
          const steps = Math.max(16, Math.round(n * 0.8));
          for (let q = 0; q <= steps; q++) {
            const u = q / steps;
            const py = horizon + u * (n - 1 - horizon);
            const px = vpX + (bx - vpX) * ((py - vpY) / (n - 1 - vpY));
            if (px >= 0 && px < n) {
              const ix = px | 0, iy = py | 0;
              const isHoriz = hLines.includes(iy);
              bg[iy * n + ix] = isHoriz ? PAL.grid[1] : mix(PAL.floor[0], PAL.grid[0], 0.58 + u * 0.25);
            }
          }
        }
        for (let x = 0; x < n; x++) {
          if (horizon - 1 >= 0) bg[(horizon - 1) * n + x] = addGlow(bg[(horizon - 1) * n + x], 48, 82, 118, 0.52);
          if (horizon + 1 < n) bg[(horizon + 1) * n + x] = addGlow(bg[(horizon + 1) * n + x], 38, 66, 104, 0.42);
        }

        // Crisp geometric diamond hard-light leaf
        const drawGeoLeaf = (cx, cy, rx, ry, colHi, colMid, colLo) => {
          const x0 = Math.max(0, Math.floor(cx - rx)), x1 = Math.min(n - 1, Math.ceil(cx + rx));
          const y0 = Math.max(0, Math.floor(cy - ry)), y1 = Math.min(n - 1, Math.ceil(cy + ry));
          const irx = 1 / Math.max(0.5, rx), iry = 1 / Math.max(0.5, ry);
          for (let y = y0; y <= y1; y++) {
            const ny = (y + 0.5 - cy) * iry, any = Math.abs(ny), row = y * n;
            for (let x = x0; x <= x1; x++) {
              const nx = (x + 0.5 - cx) * irx, md = Math.abs(nx) + any;
              if (md <= 1) lbuf[row + x] = md > 0.72 ? colHi : (ny < 0 ? colMid : colLo);
            }
          }
        };

        let sx = sunHomeX, sy = sunHomeY, tapSeq = 0;
        const shards = [], shocks = [];
        return (t) => {
          const arc = (t * 0.026 + (sunRight ? 0.78 : 0.14)) % 1;
          const tx = g.input.inside ? g.input.x * n : n * (0.14 + 0.72 * (0.5 - 0.5 * Math.cos(arc * TAU)));
          const ty = g.input.inside ? g.input.y * n : n * (0.12 + 0.06 * Math.sin(arc * TAU));
          const track = g.input.down ? 0.36 : 0.15;
          sx += (tx - sx) * track; sy += (ty - sy) * track;

          for (const tp of g.input.taps()) {
            tapSeq++;
            const px = tp.x * n, py = tp.y * n;
            shocks.push({ x: px, y: py, r: 1.5 * s, life: 1 });
            let best = flowers[0], bd = 1e9;
            for (const f of flowers) {
              const dd = Math.hypot(px - f.x, py - (n - f.h));
              if (dd < bd) { bd = dd; best = f; }
              if (dd < 15 * s) { f.shake = 1; f.spin = 1; }
            }
            if (best) { best.shake = 1; best.spin = 1; }
            for (let k = 0; k < 14; k++) {
              const a = K.hash(tapSeq, k * 3, seed) * TAU, sp = (0.5 + K.hash(tapSeq, k * 3 + 1, seed) * 1.25) * s;
              shards.push({ x: px, y: py, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 0.25 * s, life: 1, c: k % 2 ? PAL.pet[0] : PAL.edge });
            }
            if (shards.length > 48) shards.splice(0, shards.length - 48);
          }

          d.set(bg);

          // Animated energy pulse packets racing forward along perspective grid rays
          for (let k = 1; k < rayCount - 1; k += 2) {
            const u = (t * 0.55 + k * 0.23) % 1;
            const py = horizon + u * u * (n - 1 - horizon);
            const px = vpX + (rayEnds[k] - vpX) * ((py - vpY) / (n - 1 - vpY));
            if (px >= 1 && px < n - 1) {
              put(g, px, py, PAL.pet[0]);
              put(g, px, py - 1, PAL.grid[1]);
            }
          }

          // Additive hard-light aura around octahedral sun node + laser beam when holding
          const auraR = (g.input.down ? 14 : 9) * s;
          const ax0 = Math.max(0, Math.floor(sx - auraR)), ax1 = Math.min(n - 1, Math.ceil(sx + auraR));
          const ay0 = Math.max(0, Math.floor(sy - auraR)), ay1 = Math.min(horizon - 1, Math.ceil(sy + auraR));
          const invA = 1 / auraR;
          for (let y = ay0; y <= ay1; y++) {
            const dy = (y - sy) * invA, row = y * n;
            for (let x = ax0; x <= ax1; x++) {
              const dx = (x - sx) * invA, d2 = dx * dx + dy * dy;
              if (d2 < 1 && dth(x, y) < (1 - d2) * (g.input.down ? 0.9 : 0.55)) {
                d[row + x] = addGlow(d[row + x], PAL.beam[0], PAL.beam[1], PAL.beam[2], 0.55);
              }
            }
          }
          if (g.input.down) drawBeam(sx, sy, n * 0.92, PAL.beam, 0.72);

          // Octahedral Hard-Light Sun Node + rotating laser wireframe ring
          const rRing = 4.6 * s * (g.input.down ? 1.15 : 1);
          for (let k = 0; k < 12; k++) {
            const a = t * 1.1 + (k / 12) * TAU;
            put(g, sx + Math.cos(a) * rRing, sy + Math.sin(a) * rRing * 0.52, k % 3 === 0 ? PAL.sun[0] : PAL.sun[2]);
          }
          const sunR = 2.9 * s;
          for (let y = Math.max(0, Math.floor(sy - sunR)); y <= Math.min(n - 1, Math.ceil(sy + sunR)); y++) {
            const ny = Math.abs((y + 0.5 - sy) / sunR);
            for (let x = Math.max(0, Math.floor(sx - sunR)); x <= Math.min(n - 1, Math.ceil(sx + sunR)); x++) {
              const md = Math.abs((x + 0.5 - sx) / sunR) + ny;
              if (md <= 1) d[y * n + x] = md < 0.45 ? PAL.sun[0] : (md < 0.78 ? PAL.sun[1] : PAL.sun[2]);
            }
          }

          // Hard-light conduit stems & geometric chevron leaves (crisp dark void outline so they pop off grid)
          const fMeta = flowers.map(f => {
            f.shake = Math.max(0, f.shake - 0.08);
            f.spin = Math.max(0, f.spin - 0.03);
            const vib = f.shake > 0 ? Math.sin(t * 38 + f.ph) * f.shake * 1.3 * s : 0;
            const turn = Math.max(-1, Math.min(1, (sx - f.x) / (n * 0.42)));
            const face = Math.cos(turn * 0.92);
            const hy = n - f.h, hx2 = f.x + turn * 2.2 * s + vib;
            K.thick(Lr, f.x, n, hx2, hy + f.r * 0.5, Math.max(1, Math.round(1.1 * s)), PAL.stem[1]);
            for (const side of [-1, 1]) {
              const ly = hy + f.h * (side < 0 ? 0.44 : 0.64);
              drawGeoLeaf(f.x + side * 3.1 * s + turn * 0.5 * s, ly, 3.3 * s, 1.55 * s, PAL.edge, PAL.stem[1], PAL.stem[0]);
            }
            return { f, hx2, hy, turn, face };
          });
          commitLr(PAL.voidInk);
          // Animated glowing energy pulses climbing up each conduit stem
          for (const m of fMeta) {
            const pU = (t * 0.9 + m.f.ph) % 1;
            const px = m.f.x + (m.hx2 - m.f.x) * pU;
            const py = n - pU * (m.f.h - m.f.r * 0.5);
            put(g, px, py, PAL.stem[2]);
            if (g.input.down) line(g, sx, sy, m.hx2, m.hy, (x, y, j) => { if ((j & 3) === 0) put(g, x, y, PAL.edgeHot); });
          }

          // Translucent hard-light geometric sunflower heads: razor-sharp dark outline, glowing petals, neon circuit ring & obsidian core
          for (let dep = 0; dep <= 1; dep++) {
            let drew = false;
            for (const m of fMeta) {
              if (m.f.depth !== dep) continue;
              drew = true;
              const { f, hx2, hy, turn, face } = m;
              const boost = 1 + f.shake * 0.1 + (g.input.down ? 0.06 : 0);
              const rx = f.r * Math.max(0.44, face) * boost, ry = f.r * boost;
              const big = f.r > 6 * s, CS = big ? C14 : C12, SN = big ? S14 : S12;
              const sunDirX = sx >= hx2 ? 1 : -1, sunDirY = (sy - hy) / n;

              // Back row: luminous secondary neon circuit edge petals (gives crisp cyan+magenta hard-light duality)
              for (let k = 0; k < CS.length; k++) {
                const k2 = (k + 1) % CS.length;
                const bca = (CS[k] + CS[k2]) * 0.52, bsa = (SN[k] + SN[k2]) * 0.52;
                const litB = bca * sunDirX * 0.6 + bsa * sunDirY > 0.15;
                drawPetal(hx2 + bca * rx * 0.54, hy + bsa * ry * 0.54, bca, bsa, f.r * 0.78 * boost, 0.95 * s, litB ? PAL.edgeHot : PAL.edge);
              }
              // Front row: translucent glowing hard-light primary blades
              for (let k = 0; k < CS.length; k++) {
                const ca = CS[k], sa = SN[k];
                const lit = ca * sunDirX * 0.65 + sa * sunDirY;
                const c = lit > 0.28 ? PAL.pet[0] : (lit > -0.15 ? PAL.pet[1] : PAL.pet[2]);
                drawPetal(hx2 + ca * rx * 0.50, hy + sa * ry * 0.50, ca, sa, f.r * 0.72 * boost, 1.15 * s, c);
              }

              // Dark obsidian-glass core disc framed by a blazing neon circuit ring
              const drx = rx * 0.76, dry = ry * 0.76, irx = 1 / Math.max(0.5, drx), iry = 1 / Math.max(0.5, dry);
              const x0 = Math.max(0, Math.floor(hx2 - drx)), x1 = Math.min(n - 1, Math.ceil(hx2 + drx));
              const y0 = Math.max(0, Math.floor(hy - dry)), y1 = Math.min(n - 1, Math.ceil(hy + dry));
              const pulse = 0.5 + 0.5 * Math.sin(t * 4.5 + f.ph + f.spin * 6);
              for (let y = y0; y <= y1; y++) {
                const ny = (y + 0.5 - hy) * iry, ny2 = ny * ny;
                if (ny2 > 1) continue;
                const row = y * n;
                for (let x = x0; x <= x1; x++) {
                  const nx = (x + 0.5 - hx2) * irx, r2 = nx * nx + ny2;
                  if (r2 > 1) continue;
                  if (r2 > 0.72) { lbuf[row + x] = (nx * sunDirX > 0.15 && ny < 0.25) ? PAL.edgeHot : PAL.edge; continue; }
                  if (r2 < 0.12) { lbuf[row + x] = PAL.core[3]; continue; }
                  if (coreStyle === 'Prism Matrix') {
                    const md = Math.abs(nx) + Math.abs(ny);
                    lbuf[row + x] = (md > 0.50 && md < 0.72) ? PAL.pet[1] : ((((x + y) & 1) === 0 && r2 < 0.42) ? PAL.core[2] : PAL.core[0]);
                  } else if (coreStyle === 'Pulse Ring') {
                    const ringR = 0.36 + pulse * 0.18;
                    lbuf[row + x] = (r2 > ringR - 0.12 && r2 < ringR + 0.12) ? PAL.pet[1] : PAL.core[0];
                  } else {
                    const ax = Math.abs(nx) < 0.16 || Math.abs(ny) < 0.16;
                    lbuf[row + x] = ax ? PAL.pet[1] : PAL.core[0];
                  }
                }
              }
            }
            if (drew) commitLr(PAL.voidInk);
          }

          // Diamond hard-light shockwaves & pixel data shards on tap
          for (let k = shocks.length - 1; k >= 0; k--) {
            const sh = shocks[k]; sh.r += 1.5 * s; sh.life -= 0.11;
            if (sh.life <= 0) { shocks.splice(k, 1); continue; }
            const rr = Math.round(sh.r);
            const c = sh.life > 0.5 ? PAL.edgeHot : PAL.pet[1];
            for (let q = -rr; q <= rr; q += Math.max(1, Math.round(s))) {
              const dy = rr - Math.abs(q);
              put(g, sh.x + q, sh.y + dy, c);
              put(g, sh.x + q, sh.y - dy, c);
            }
          }
          for (let k = shards.length - 1; k >= 0; k--) {
            const sh = shards[k]; sh.x += sh.vx; sh.y += sh.vy; sh.vy += 0.03 * s; sh.life -= 0.04;
            if (sh.life <= 0 || sh.y >= n) { shards.splice(k, 1); continue; }
            put(g, sh.x, sh.y, sh.c);
          }
        };
      }

      // =========================================================================
      // LEGENDARY 2: TITANIUM CORONA (Anodized Oil-Slick Machined Titanium)
      // =========================================================================
      if (leg && leg.id === 1) {
        const LR = leg.R;
        const thinFilmPhase = LR.range(0, 1);
        const anodize = T(g, 'Anodize', wpick(LR, [['Oil-Slick Cobalt', 36], ['Bismuth Gold', 34], ['Plasma Chrome', 30]]));
        const machining = T(g, 'Machining', wpick(LR, [['Brushed Studio', 34], ['Hex Armor', 34], ['Machined Flutes', 32]]));
        const finish = T(g, 'Finish', wpick(LR, [['Mirror Specular', 34], ['Heat-Blued', 34], ['Damascus Ripple', 32]]));
        const lay = T(g, 'Layout', wpick(LR, [['Tall Trio', 32], ['Hero Giant', 30], ['Twin Arch', 22], ['Dense Row', 16]]));

        const SPEC_DEF = {
          'Oil-Slick Cobalt': {
            stops: ['#0c1020', '#1a2c62', '#2666d8', '#7840ec', '#dc3ea8', '#f59834', '#ffea7c', '#f6fcff'],
            wall: ['#080b16', '#10162a', '#1a2442', '#28365e'].map(hx),
            deck: ['#0d1222', '#19223c', '#2e4068'].map(hx),
            stem: ['#141c34', '#3c60a4', '#a4dcff', '#f6fcff'].map(hx),
            hub: ['#0d1226', '#1e3068', '#5634a4'].map(hx),
            ink: hx('#070912'), spec: hx('#f8fcff'), accent: hx('#4ce0ff'), beam: [88, 114, 160],
          },
          'Bismuth Gold': {
            stops: ['#100d1e', '#1c4462', '#1ca09c', '#eba424', '#ffde5a', '#e84c9c', '#8c4cf0', '#fffaf0'],
            wall: ['#0e0b18', '#18132a', '#241d3e', '#362c58'].map(hx),
            deck: ['#120e20', '#201a36', '#38305c'].map(hx),
            stem: ['#1a2238', '#348290', '#f6c858', '#fff8e2'].map(hx),
            hub: ['#120e22', '#20425a', '#824c24'].map(hx),
            ink: hx('#0a0712'), spec: hx('#fffcf0'), accent: hx('#ffde5a'), beam: [152, 120, 52],
          },
          'Plasma Chrome': {
            stops: ['#0c1220', '#1e3264', '#3468d4', '#8648e8', '#3cd8ff', '#f2b844', '#e8f4ff', '#ffffff'],
            wall: ['#090e1a', '#121b30', '#1e2c48', '#304266'].map(hx),
            deck: ['#0d1424', '#1a2842', '#324870'].map(hx),
            stem: ['#182238', '#4e6ea0', '#bce0ff', '#ffffff'].map(hx),
            hub: ['#0d1426', '#243860', '#544c98'].map(hx),
            ink: hx('#070a14'), spec: hx('#ffffff'), accent: hx('#78ecff'), beam: [112, 132, 165],
          },
        }[anodize];

        // Build 32-entry iridescent thin-film anodized titanium LUT
        const stopsPk = SPEC_DEF.stops.map(hx);
        const LUT = new Uint32Array(32);
        for (let i = 0; i < 32; i++) {
          const u = (i / 31) * (stopsPk.length - 1);
          const idx = Math.min(stopsPk.length - 2, u | 0);
          LUT[i] = mix(stopsPk[idx], stopsPk[idx + 1], u - idx);
        }

        const horizon = Math.round(n * 0.70);
        const flowers = buildLayout(LR, lay, horizon);
        const bg = new Uint32Array(n * n);
        const sunSide = LR.bool(0.5) ? 0.22 : 0.78;

        // Precompute dark machined titanium studio backdrop & reflective plinth
        fillSkyDither(bg, 0, horizon, SPEC_DEF.wall);
        if (machining === 'Brushed Studio') {
          for (let y = 0; y < horizon; y++) {
            const br = K.hash(y, 13, seed);
            const row = y * n;
            for (let x = 0; x < n; x++) {
              const band = Math.abs((x * 0.8 + y * 1.1) - n * 0.78) / (n * 0.24);
              if (band < 1) {
                const li = Math.min(28, Math.max(6, Math.floor((1 - band) * 22)));
                if (dth(x, y) < (1 - band) * 0.48) bg[row + x] = mix(bg[row + x], LUT[li], 0.48);
              }
              if (br < 0.28 && ((x + y * 2) % 3 === 0)) bg[row + x] = mix(bg[row + x], SPEC_DEF.wall[3], 0.35);
            }
          }
        } else if (machining === 'Hex Armor') {
          const hw = Math.max(4, Math.round(6 * s)), hh = Math.max(3, Math.round(4.5 * s));
          for (let y = 0; y < horizon; y++) {
            const row = y * n;
            const rIdx = (y / hh) | 0, ly = (y % hh) / hh;
            const xOff = (rIdx & 1) * (hw >> 1);
            for (let x = 0; x < n; x++) {
              const cx = (x + xOff) % hw, cIdx = ((x + xOff) / hw) | 0;
              const edgeTop = y % hh === 0 || (cx === 0 && ly < 0.65);
              const edgeBot = (y % hh === hh - 1) || (cx === hw - 1);
              if (edgeTop) bg[row + x] = mix(SPEC_DEF.wall[3], LUT[8 + ((cIdx * 5 + rIdx * 3) % 18)], 0.52);
              else if (edgeBot) bg[row + x] = SPEC_DEF.ink;
              else if (K.hash(cIdx, rIdx, seed) > 0.66 && dth(x, y) < 0.36) bg[row + x] = mix(bg[row + x], LUT[10 + ((cIdx + rIdx) % 14)], 0.3);
            }
          }
        } else {
          // Machined Flutes: vertical CNC-milled metallic grooves with iridescent ridge sheen
          const step = Math.max(3, Math.round(4 * s));
          for (let y = 0; y < horizon; y++) {
            const row = y * n;
            for (let x = 0; x < n; x++) {
              const f = x % step;
              if (f === 0) bg[row + x] = SPEC_DEF.ink;
              else if (f === 1) {
                const li = Math.min(27, Math.max(6, Math.floor((x / n) * 20 + (y / horizon) * 6)));
                bg[row + x] = mix(SPEC_DEF.wall[2], LUT[li], 0.45);
              }
            }
          }
        }
        // Reflective brushed titanium plinth deck below horizon
        for (let y = horizon; y < n; y++) {
          const row = y * n;
          for (let x = 0; x < n; x++) {
            if (y === horizon) bg[row + x] = LUT[26];
            else if (y === horizon + 1) bg[row + x] = SPEC_DEF.ink;
            else {
              const grain = ((x + (y & 1) * 3) % 7 === 0);
              bg[row + x] = grain ? SPEC_DEF.deck[2] : ((y - horizon) % 3 === 0 ? SPEC_DEF.deck[0] : SPEC_DEF.deck[1]);
            }
          }
        }

        // Faceted machined alloy petal (2-facet beveled metallic blade)
        const drawMetalPetal = (cx, cy, ax, ay, len, wid, cMain, cBevel) => {
          const px = -ay * wid * 0.34, py = ax * wid * 0.34;
          ellL(cx + ax * len * 0.44 - px, cy + ay * len * 0.44 - py, wid * 0.88, wid * 0.88, cMain);
          ellL(cx + ax * len * 0.46 + px, cy + ay * len * 0.46 + py, wid * 0.74, wid * 0.74, cBevel);
          ellL(cx + ax * len * 0.82, cy + ay * len * 0.82, Math.max(0.65, wid * 0.60), Math.max(0.65, wid * 0.60), cBevel);
        };

        let sx = n * sunSide, sy = n * 0.13, tapSeq = 0;
        const sparks = [], glints = [];
        return (t) => {
          const arc = (t * 0.026 + (sunSide < 0.5 ? 0.14 : 0.76)) % 1;
          const tx = g.input.inside ? g.input.x * n : n * (0.14 + 0.72 * (0.5 - 0.5 * Math.cos(arc * TAU)));
          const ty = g.input.inside ? g.input.y * n : n * (0.11 + 0.07 * Math.sin(arc * TAU));
          const track = g.input.down ? 0.36 : 0.14;
          sx += (tx - sx) * track; sy += (ty - sy) * track;

          for (const tp of g.input.taps()) {
            tapSeq++;
            const px = tp.x * n, py = tp.y * n;
            glints.push({ x: px, y: py, r: 1.2 * s, life: 1 });
            let best = flowers[0], bd = 1e9;
            for (const f of flowers) {
              const dd = Math.hypot(px - f.x, py - (n - f.h));
              if (dd < bd) { bd = dd; best = f; }
              if (dd < 15 * s) { f.shake = 1; f.spin = 1; }
            }
            if (best) { best.shake = 1; best.spin = 1; }
            for (let k = 0; k < 14; k++) {
              const a = K.hash(tapSeq, k * 4, seed) * TAU, sp = (0.5 + K.hash(tapSeq, k * 4 + 1, seed) * 1.25) * s;
              sparks.push({ x: px, y: py, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 0.35 * s, life: 1, c: k % 3 === 0 ? SPEC_DEF.spec : LUT[16 + (k * 3) % 15] });
            }
            if (sparks.length > 48) sparks.splice(0, sparks.length - 48);
          }

          d.set(bg);

          // Live iridescent specular pool across the brushed titanium floor deck
          const reflW = (g.input.down ? 16 : 11) * s;
          for (let y = horizon + 2; y < n; y++) {
            const row = y * n, v = (y - horizon) / Math.max(1, n - horizon);
            const hw = reflW * (0.7 + v * 0.7);
            const x0 = Math.max(0, Math.floor(sx - hw)), x1 = Math.min(n - 1, Math.ceil(sx + hw));
            for (let x = x0; x <= x1; x++) {
              const u = Math.abs(x - sx) / hw;
              if (u < 1 && dth(x, y) < (1 - u) * (g.input.down ? 0.78 : 0.45)) {
                const li = Math.min(31, Math.max(8, Math.floor((1 - u) * 24 + v * 6)));
                d[row + x] = mix(d[row + x], LUT[li], 0.55);
              }
            }
          }

          // Blazing studio arc-light orb + horizontal anamorphic chrome lens flare
          if (g.input.down) drawBeam(sx, sy, n * 0.92, SPEC_DEF.beam, 0.7);
          const flareW = (g.input.down ? 11 : 7.5) * s;
          for (let dx = -Math.round(flareW); dx <= Math.round(flareW); dx++) {
            const u = 1 - Math.abs(dx) / flareW;
            if (u > 0.08) put(g, sx + dx, sy, u > 0.65 ? SPEC_DEF.spec : LUT[Math.min(31, 14 + ((u * 16) | 0))]);
          }
          K.ell(g, sx, sy, 2.7 * s, 2.7 * s, (x, y, nx, ny) => {
            const r2 = nx * nx + ny * ny;
            return r2 < 0.45 ? SPEC_DEF.spec : LUT[26];
          });

          // Machined cylindrical titanium stems & CNC-beveled fin leaves
          const fMeta = flowers.map(f => {
            f.shake = Math.max(0, f.shake - 0.08);
            f.spin = Math.max(0, f.spin - 0.03);
            const vib = f.shake > 0 ? Math.sin(t * 36 + f.ph) * f.shake * 1.2 * s : 0;
            const turn = Math.max(-1, Math.min(1, (sx - f.x) / (n * 0.44)));
            const face = Math.cos(turn * 0.95);
            const hy = n - f.h, hx2 = f.x + turn * 2.2 * s + vib;
            const sw = Math.max(1, Math.round(1.15 * s));
            K.thick(Lr, f.x, n, hx2, hy + f.r * 0.5, sw, SPEC_DEF.stem[1]);
            for (const side of [-1, 1]) {
              const ly = hy + f.h * (side < 0 ? 0.44 : 0.64);
              const lcx = f.x + side * 3.1 * s + turn * 0.5 * s;
              const lLut = side * (sx - f.x) > 0 ? LUT[25] : LUT[14];
              drawLeaf(lcx, ly, 3.2 * s, 1.45 * s, lLut, SPEC_DEF.stem[1], SPEC_DEF.stem[0]);
            }
            return { f, hx2, hy, turn, face };
          });
          commitLr(SPEC_DEF.ink);
          for (const m of fMeta) {
            const sideOff = sx >= m.f.x ? 0.55 * s : -0.55 * s;
            const steps = Math.max(6, Math.round(m.f.h * 0.6));
            for (let q = 0; q <= steps; q++) {
              const u = q / steps;
              const px = m.f.x + (m.hx2 - m.f.x) * u + sideOff;
              const py = n - u * (m.f.h - m.f.r * 0.5);
              if (q % 2 === 0) put(g, px, py, u > 0.55 ? SPEC_DEF.stem[3] : SPEC_DEF.stem[2]);
            }
          }

          // Iridescent Anodized Titanium Sunflowers: full 360° vivid sculpted metal crown + dark machined turbine hub
          for (let dep = 0; dep <= 1; dep++) {
            let drew = false;
            for (const m of fMeta) {
              if (m.f.depth !== dep) continue;
              drew = true;
              const { f, hx2, hy, turn, face } = m;
              const boost = 1 + f.shake * 0.08 + (g.input.down ? 0.05 : 0);
              const rx = f.r * Math.max(0.42, face) * boost, ry = f.r * boost;
              const big = f.r > 6 * s, CS = big ? C14 : C12, SN = big ? S14 : S12;
              const ldx = sx - hx2, ldy = sy - hy, lLen = Math.max(1, Math.hypot(ldx, ldy));
              const lx = ldx / lLen, ly = ldy / lLen;
              const shimmer = Math.sin(t * 1.4 + f.ph + thinFilmPhase * TAU) * 0.12 + f.spin * 0.35;

              // Back row: rich electric cobalt/violet anodized blades (stays vivid all around)
              for (let k = 0; k < CS.length; k++) {
                const k2 = (k + 1) % CS.length;
                const bca = (CS[k] + CS[k2]) * 0.52, bsa = (SN[k] + SN[k2]) * 0.52;
                const dot = bca * lx + bsa * ly;
                const bi = Math.max(9, Math.min(22, Math.floor((dot * 0.5 + 0.5) * 13 + 9)));
                drawMetalPetal(hx2 + bca * rx * 0.54, hy + bsa * ry * 0.54, bca, bsa, f.r * 0.77 * boost, 0.98 * s, LUT[bi - 3], LUT[bi]);
              }
              // Front row: blazing iridescent oil-slick titanium blades (LUT 11..31 so 360° silhouette pops!)
              for (let k = 0; k < CS.length; k++) {
                const ca = CS[k], sa = SN[k];
                const dot = ca * lx + sa * ly;
                let u = 0.34 + (dot * 0.5 + 0.5) * 0.62 + shimmer;
                if (finish === 'Heat-Blued') u = 0.32 + ((k / CS.length + dot * 0.32 + t * 0.05) % 0.64);
                else if (finish === 'Damascus Ripple') u = 0.42 + 0.44 * Math.sin(k * 1.7 + dot * 3.0 + t * 0.9);
                u = Math.max(0.32, Math.min(0.99, u));
                const i1 = Math.max(10, Math.min(27, Math.floor(u * 28)));
                const i2 = (finish === 'Mirror Specular' && dot > 0.48) ? 31 : Math.min(31, i1 + 4);
                drawMetalPetal(hx2 + ca * rx * 0.50, hy + sa * ry * 0.50, ca, sa, f.r * 0.73 * boost, 1.15 * s, LUT[i1], LUT[i2]);
              }

              // Precision dark-gunmetal CNC turbine hub with anodized sheen & blazing chrome center rivet
              const drx = rx * 0.74, dry = ry * 0.74, irx = 1 / Math.max(0.5, drx), iry = 1 / Math.max(0.5, dry);
              const x0 = Math.max(0, Math.floor(hx2 - drx)), x1 = Math.min(n - 1, Math.ceil(hx2 + drx));
              const y0 = Math.max(0, Math.floor(hy - dry)), y1 = Math.min(n - 1, Math.ceil(hy + dry));
              for (let y = y0; y <= y1; y++) {
                const ny = (y + 0.5 - hy) * iry, ny2 = ny * ny;
                if (ny2 > 1) continue;
                const row = y * n;
                for (let x = x0; x <= x1; x++) {
                  const nx = (x + 0.5 - hx2) * irx, r2 = nx * nx + ny2;
                  if (r2 > 1) continue;
                  const nd = nx * lx + ny * ly;
                  // Outer machined dark bezel groove with sharp chrome chamfer tick on lit side
                  if (r2 > 0.74) { lbuf[row + x] = nd > 0.48 ? LUT[29] : SPEC_DEF.ink; continue; }
                  // Blazing chrome center rivet
                  if (r2 < 0.11) { lbuf[row + x] = SPEC_DEF.spec; continue; }
                  if (r2 < 0.22) { lbuf[row + x] = SPEC_DEF.hub[0]; continue; }
                  // Deep anodized machined turbine face (distinct value step darker than petals!)
                  if (finish === 'Heat-Blued') {
                    const hi = Math.floor((r2 * 16 + nd * 5 + 5) % 18) + 4;
                    lbuf[row + x] = LUT[Math.min(24, hi)];
                  } else if (finish === 'Damascus Ripple') {
                    const rip = Math.sin((nx * 5.2 + ny * 3.6 + r2 * 4.5) + t * 0.7);
                    lbuf[row + x] = rip > 0.28 ? LUT[16 + ((nd * 5) | 0)] : SPEC_DEF.hub[1];
                  } else {
                    const fac = (((x >> 1) ^ (y >> 1)) & 1);
                    lbuf[row + x] = fac ? (nd > 0.25 ? LUT[18] : SPEC_DEF.hub[2]) : SPEC_DEF.hub[1];
                  }
                }
              }
            }
            if (drew) commitLr(SPEC_DEF.ink);
          }

          // Metallic specular glint waves & molten sparks on tap
          for (let k = glints.length - 1; k >= 0; k--) {
            const gl = glints[k]; gl.r += 1.4 * s; gl.life -= 0.12;
            if (gl.life <= 0) { glints.splice(k, 1); continue; }
            const c = gl.life > 0.55 ? SPEC_DEF.spec : SPEC_DEF.accent;
            for (let a = 0; a < TAU; a += 0.42) put(g, gl.x + Math.cos(a) * gl.r, gl.y + Math.sin(a) * gl.r, c);
          }
          for (let k = sparks.length - 1; k >= 0; k--) {
            const sp = sparks[k]; sp.x += sp.vx; sp.y += sp.vy; sp.vy += 0.06 * s; sp.life -= 0.04;
            if (sp.life <= 0 || sp.y >= n) { sparks.splice(k, 1); continue; }
            put(g, sp.x, sp.y, sp.c);
          }
        };
      }

      // =========================================================================
      // LEGENDARY 3: NEBULA SOLSTICE (Deep Nebula, Ringed Exoplanet & Starlight)
      // =========================================================================
      if (leg && leg.id === 2) {
        const LR = leg.R;
        const nebPhase = LR.range(0, TAU);
        const nebTheme = T(g, 'Nebula', wpick(LR, [['Carina Gold & Violet', 34], ['Orion Cyan & Rose', 33], ['Eclipse Crimson & Indigo', 33]]));
        const planetKind = T(g, 'Planet', wpick(LR, [['Ringed Giant', 34], ['Binary Moons', 33], ['Eclipse Corona', 33]]));
        const phenom = T(g, 'Phenomenon', wpick(LR, [['Comet Rain', 34], ['Stardust Drift', 33], ['Aurora Veil', 33]]));
        const lay = T(g, 'Layout', wpick(LR, [['Tall Trio', 32], ['Hero Giant', 30], ['Twin Arch', 22], ['Dense Row', 16]]));

        const PAL = {
          'Carina Gold & Violet': {
            neb: ['#050616', '#150d34', '#3c1860', '#8a2e86', '#de7838', '#ffe288'].map(hx),
            planet: ['#120a24', '#402266', '#84469c', '#dc9664', '#fff0b8'].map(hx),
            ring: ['#3c2458', '#8ce8ff', '#fff8d8'].map(hx),
            pet: ['#fffbe0', '#ffda62', '#e86898', '#481c74'].map(hx),
            core: ['#060414', '#9e34ac', '#ffaa48', '#fffce0'].map(hx),
            stem: ['#120c2c', '#341e64', '#a858c0', '#ffecae'].map(hx),
            ridge: ['#09071c', '#1a123a', '#4a2c70', '#ffc46c'].map(hx),
            star: ['#ffffff', '#ffea9e', '#ccaaff'].map(hx),
            aurora: [120, 68, 155], beam: [138, 96, 48],
          },
          'Orion Cyan & Rose': {
            neb: ['#040916', '#0c2042', '#184e7c', '#369cc0', '#cc4a96', '#ffa8dc'].map(hx),
            planet: ['#0a1630', '#1c4276', '#428ec4', '#98e2f8', '#f0fcff'].map(hx),
            ring: ['#224878', '#ffd878', '#f8fcff'].map(hx),
            pet: ['#f0ffff', '#64f0ff', '#e458b0', '#26185a'].map(hx),
            core: ['#050818', '#2282c8', '#ff78ce', '#f4ffff'].map(hx),
            stem: ['#0c1836', '#1e4a78', '#52cce8', '#ecffff'].map(hx),
            ridge: ['#070e22', '#122648', '#2c608e', '#7cf2ff'].map(hx),
            star: ['#ffffff', '#94f6ff', '#ffa6de'].map(hx),
            aurora: [42, 138, 165], beam: [52, 126, 158],
          },
          'Eclipse Crimson & Indigo': {
            neb: ['#070414', '#220c2e', '#58163c', '#b62a4a', '#ee7c44', '#ffe094'].map(hx),
            planet: ['#120820', '#34164c', '#742c78', '#d46674', '#ffe29c'].map(hx),
            ring: ['#361c54', '#7ce8ff', '#fff4c8'].map(hx),
            pet: ['#fff8d4', '#ffa444', '#e03668', '#2c124c'].map(hx),
            core: ['#070412', '#c8285c', '#ff9e3c', '#fffad4'].map(hx),
            stem: ['#140a28', '#341c5a', '#944286', '#ffc67c'].map(hx),
            ridge: ['#0b071c', '#1e1238', '#4a225e', '#ff9a5a'].map(hx),
            star: ['#ffffff', '#ffd888', '#b0a6ff'].map(hx),
            aurora: [152, 54, 92], beam: [152, 74, 48],
          },
        }[nebTheme];

        const horizon = Math.round(n * 0.75);
        const flowers = buildLayout(LR, lay, horizon);
        // Slightly lower blooms so the ringed exoplanet & swirling nebula frame them dramatically
        for (const f of flowers) f.h *= 0.86;
        const bg = new Uint32Array(n * n);
        const planetRight = LR.bool(0.5);
        const plX = Math.round(n * (lay === 'Twin Arch' ? 0.50 : (planetRight ? 0.74 : 0.26)));
        const plY = Math.round(n * 0.235);
        const plR = (planetKind === 'Ringed Giant' ? 5.5 : 4.8) * s;
        const tilt = planetRight ? -0.34 : 0.34, cT = Math.cos(tilt), sT = Math.sin(tilt);

        // 1. Precompute swirling cosmic nebula with a deep-space contrast pocket around the ringed planet
        for (let y = 0; y < horizon; y++) {
          const v = y / horizon, row = y * n;
          for (let x = 0; x < n; x++) {
            const u = x / n;
            const wx = u * 4.4 + Math.sin(v * 5.2 + nebPhase) * 0.75;
            const wy = v * 3.8 + Math.cos(u * 4.8 - nebPhase * 0.7) * 0.75;
            let val = 0.5 + 0.34 * Math.sin(wx * 1.4 + wy * 1.2) + 0.22 * Math.cos(wx * 2.5 - wy * 1.9 + nebPhase);
            // Sweeping luminous galactic nebula band passing diagonally across lower-mid sky
            const rib = Math.exp(-Math.pow((v - (0.58 - 0.24 * Math.sin(u * 3.0 + nebPhase))) * 3.1, 2));
            val = U.clamp(val * 0.44 + rib * 0.64 - 0.16, 0, 0.999);
            // Carve a deep cosmic space pocket around the ringed planet so its rings pop with razor contrast!
            const pd = Math.hypot(x - plX, (y - plY) * 1.35) / (plR * 2.75);
            if (pd < 1) val *= 0.18 + 0.82 * pd * pd;
            const scaled = val * (PAL.neb.length - 1);
            const idx = Math.min(PAL.neb.length - 2, scaled | 0);
            bg[row + x] = dth(x, y) < (scaled - idx) ? PAL.neb[idx + 1] : PAL.neb[idx];
          }
        }

        // 2. Deep starfield + 4-point cross-sparkle hero stars
        for (let k = 0; k < 36; k++) {
          const stx = K.hash(k, 1, seed) * n, sty = K.hash(k, 2, seed) * horizon * 0.94;
          const sc = PAL.star[k % 3];
          pset(bg, stx, sty, sc);
          if (k < 4) {
            const dim = mix(sc, PAL.neb[1], 0.52);
            pset(bg, stx - 1, sty, dim); pset(bg, stx + 1, sty, dim);
            pset(bg, stx, sty - 1, dim); pset(bg, stx, sty + 1, dim);
          }
        }

        // 3. Helper to stamp tilted planetary double rings with crisp Cassini division gap
        const stampRings = (frontHalf) => {
          const rxMax = plR * 2.45;
          const x0 = Math.max(0, Math.floor(plX - rxMax)), x1 = Math.min(n - 1, Math.ceil(plX + rxMax));
          const y0 = Math.max(0, Math.floor(plY - rxMax * 0.8)), y1 = Math.min(horizon - 1, Math.ceil(plY + rxMax * 0.8));
          for (let y = y0; y <= y1; y++) {
            const dy = y + 0.5 - plY, row = y * n;
            for (let x = x0; x <= x1; x++) {
              const dx = x + 0.5 - plX;
              const rx = dx * cT + dy * sT;
              const ry = (-dx * sT + dy * cT) * 3.0;
              if (frontHalf ? (ry < 0) : (ry >= 0)) continue;
              const rr = Math.hypot(rx, ry) / plR;
              if (rr < 1.24 || rr > 2.28) continue;
              if (rr > 1.70 && rr < 1.86) continue; // Crisp dark Cassini gap
              const inShadow = !frontHalf && (rx * (planetRight ? 1 : -1) > plR * 0.72);
              bg[row + x] = inShadow ? PAL.ring[0] : (rr > 1.86 ? PAL.ring[2] : PAL.ring[1]);
            }
          }
        };

        // 3a. Back half of planetary rings
        stampRings(false);
        // 3b. Blazing Eclipse Corona halo behind planet if Planet === 'Eclipse Corona'
        if (planetKind === 'Eclipse Corona') {
          const ecR = plR * 1.95;
          for (let y = Math.max(0, Math.floor(plY - ecR)); y <= Math.min(horizon - 1, Math.ceil(plY + ecR)); y++) {
            const row = y * n;
            for (let x = Math.max(0, Math.floor(plX - ecR)); x <= Math.min(n - 1, Math.ceil(plX + ecR)); x++) {
              const r = Math.hypot(x + 0.5 - plX, y + 0.5 - plY) / plR;
              if (r >= 0.94 && r < 1.95) {
                const st = (1.95 - r) / 1.01;
                if (dth(x, y) < st * 0.88) bg[row + x] = addGlow(bg[row + x], PAL.beam[0], PAL.beam[1], PAL.beam[2], 0.9);
              }
            }
          }
        }
        // 3c. Banded gas giant sphere with bright starlight crescent limb & deep shadow terminator
        const litSign = planetRight ? -1 : 1;
        for (let y = Math.max(0, Math.floor(plY - plR)); y <= Math.min(horizon - 1, Math.ceil(plY + plR)); y++) {
          const dy = y + 0.5 - plY, row = y * n;
          for (let x = Math.max(0, Math.floor(plX - plR)); x <= Math.min(n - 1, Math.ceil(plX + plR)); x++) {
            const dx = x + 0.5 - plX;
            const r2 = (dx * dx + dy * dy) / (plR * plR);
            if (r2 > 1) continue;
            const nx = dx / plR, ny = dy / plR;
            const lat = (-nx * sT + ny * cT);
            const band = Math.sin(lat * 9.5 + 0.6) * 0.35 + Math.cos(lat * 4.2) * 0.25;
            if (planetKind === 'Eclipse Corona') {
              bg[row + x] = r2 > 0.72 ? PAL.star[0] : (r2 > 0.56 ? PAL.planet[4] : PAL.planet[0]);
            } else {
              const lit = nx * litSign * 0.82 - ny * 0.42 + band * 0.32;
              const ci = lit > 0.54 ? 4 : (lit > 0.18 ? 3 : (lit > -0.14 ? 2 : (lit > -0.45 ? 1 : 0)));
              bg[row + x] = PAL.planet[ci];
            }
          }
        }
        // 3d. Front half of planetary rings sweeping cleanly across the front of the gas giant
        stampRings(true);
        // 3e. Binary Moons companion crescent exoplanet
        if (planetKind === 'Binary Moons') {
          const mx = plX + (planetRight ? -12.0 : 12.0) * s, my = plY + 4.0 * s, mr = 2.7 * s;
          for (let y = Math.max(0, Math.floor(my - mr)); y <= Math.min(horizon - 1, Math.ceil(my + mr)); y++) {
            const ny = (y + 0.5 - my) / mr, row = y * n;
            for (let x = Math.max(0, Math.floor(mx - mr)); x <= Math.min(n - 1, Math.ceil(mx + mr)); x++) {
              const nx = (x + 0.5 - mx) / mr;
              if (nx * nx + ny * ny <= 1) {
                bg[row + x] = (nx * litSign - ny * 0.4) > 0.08 ? PAL.planet[4] : PAL.planet[0];
              }
            }
          }
        }

        // 4. Cosmic asteroid/obsidian horizon ridge with luminous starlight rim-glow
        for (let x = 0; x < n; x++) {
          const ridgeH = Math.round((2.2 + 1.7 * Math.sin(x * 0.14 + nebPhase) + 1.0 * Math.cos(x * 0.31)) * s);
          const topY = horizon - ridgeH;
          for (let y = topY; y < n; y++) {
            if (y === topY) bg[y * n + x] = PAL.ridge[3];
            else if (y === topY + 1) bg[y * n + x] = PAL.ridge[2];
            else bg[y * n + x] = (((x * 7 + y * 13) % 29 === 0) ? PAL.ridge[2] : ((x + y * 2) % 6 === 0 ? PAL.ridge[0] : PAL.ridge[1]));
          }
        }

        const sunHomeX = n * (planetRight ? 0.18 : 0.82), sunHomeY = n * 0.14;
        let sx = sunHomeX, sy = sunHomeY, tapSeq = 0;
        const motes = [], novas = [];
        return (t) => {
          const arc = (t * 0.024 + (planetRight ? 0.12 : 0.78)) % 1;
          const tx = g.input.inside ? g.input.x * n : n * (0.14 + 0.72 * (0.5 - 0.5 * Math.cos(arc * TAU)));
          const ty = g.input.inside ? g.input.y * n : n * (0.12 + 0.06 * Math.sin(arc * TAU));
          const track = g.input.down ? 0.36 : 0.14;
          sx += (tx - sx) * track; sy += (ty - sy) * track;

          for (const tp of g.input.taps()) {
            tapSeq++;
            const px = tp.x * n, py = tp.y * n;
            novas.push({ x: px, y: py, r: 1.2 * s, life: 1 });
            let best = flowers[0], bd = 1e9;
            for (const f of flowers) {
              const dd = Math.hypot(px - f.x, py - (n - f.h));
              if (dd < bd) { bd = dd; best = f; }
              if (dd < 15 * s) { f.shake = 1; f.spin = 1; }
            }
            if (best) { best.shake = 1; best.spin = 1; }
            for (let k = 0; k < 14; k++) {
              const a = K.hash(tapSeq, k * 5, seed) * TAU, sp = (0.45 + K.hash(tapSeq, k * 5 + 1, seed) * 1.15) * s;
              motes.push({ x: px, y: py, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 0.2 * s, life: 1, c: PAL.star[k % 3] });
            }
            if (motes.length > 48) motes.splice(0, motes.length - 48);
          }

          d.set(bg);

          // Twinkling nebula stars
          for (let k = 0; k < 10; k++) {
            if (Math.sin(t * 3.2 + k * 2.3) > 0.25) {
              put(g, K.hash(k, 11, seed) * n, K.hash(k, 12, seed) * horizon * 0.85, PAL.star[k % 3]);
            }
          }

          // Animated Cosmic Phenomenon
          if (phenom === 'Aurora Veil') {
            for (let x = 0; x < n; x++) {
              const yMid = (6 + 3.2 * Math.sin(x * 0.15 + t * 0.9) + 2 * Math.cos(x * 0.08 - t * 0.6)) * s;
              const hBand = 5.2 * s;
              for (let y = Math.max(0, Math.floor(yMid - hBand)); y <= Math.min(horizon - 2, Math.ceil(yMid + hBand)); y++) {
                const st = 1 - Math.abs(y - yMid) / hBand;
                if (st > 0.1 && dth(x, y) < st * 0.55) {
                  d[y * n + x] = addGlow(d[y * n + x], PAL.aurora[0], PAL.aurora[1], PAL.aurora[2], st * 0.72);
                }
              }
            }
          } else if (phenom === 'Comet Rain') {
            for (let k = 0; k < 3; k++) {
              const ph = (t * 0.24 + k * 0.37) % 1;
              const cx = (K.hash(k, 19, seed) * 0.9 + 0.15 - ph * 0.75 + 1) % 1 * n;
              const cy = (K.hash(k, 20, seed) * 0.25 + ph * 0.55) * horizon;
              for (let q = 0; q < 7; q++) {
                const tx0 = cx + q * 0.95 * s, ty0 = cy - q * 0.55 * s;
                if (ty0 >= 0 && ty0 < horizon) put(g, tx0, ty0, q === 0 ? PAL.star[0] : (q < 3 ? PAL.star[1] : PAL.neb[4]));
              }
            }
          } else {
            for (let k = 0; k < 14; k++) {
              const mx = (K.hash(k, 21, seed) * n + Math.sin(t * 0.9 + k * 1.7) * 2.5 * s + n) % n;
              const my = (K.hash(k, 22, seed) * n - t * (1.2 + (k % 3) * 0.4) * s + n * 8) % n;
              if (Math.sin(t * 2.8 + k * 2.1) > -0.25) put(g, mx, my, PAL.star[k % 3]);
            }
          }

          // Steered blazing pulsar star + 4-point diffraction spikes + starlight beam
          const haloR = (g.input.down ? 12 : 7.2) * s;
          const hx0 = Math.max(0, Math.floor(sx - haloR)), hx1 = Math.min(n - 1, Math.ceil(sx + haloR));
          const hy0 = Math.max(0, Math.floor(sy - haloR)), hy1 = Math.min(horizon - 1, Math.ceil(sy + haloR));
          for (let y = hy0; y <= hy1; y++) {
            const row = y * n;
            for (let x = hx0; x <= hx1; x++) {
              const r = Math.hypot(x - sx, y - sy) / haloR;
              if (r < 1 && dth(x, y) < (1 - r) * (g.input.down ? 0.85 : 0.5)) {
                d[row + x] = addGlow(d[row + x], PAL.beam[0], PAL.beam[1], PAL.beam[2], 0.6);
              }
            }
          }
          if (g.input.down) drawBeam(sx, sy, n * 0.92, PAL.beam, 0.72);
          const spk = (g.input.down ? 6.5 : 4.5) * s;
          for (let q = -Math.round(spk); q <= Math.round(spk); q++) {
            const c = Math.abs(q) < 2 * s ? PAL.star[0] : PAL.star[1];
            put(g, sx + q, sy, c); put(g, sx, sy + q, c);
          }
          K.ell(g, sx, sy, 2.2 * s, 2.2 * s, (x, y, nx, ny) => nx * nx + ny * ny < 0.45 ? PAL.star[0] : PAL.star[1]);

          // Cosmic obsidian stems & starlight-rimmed leaves
          const fMeta = flowers.map(f => {
            f.shake = Math.max(0, f.shake - 0.08);
            f.spin = Math.max(0, f.spin - 0.03);
            const vib = f.shake > 0 ? Math.sin(t * 36 + f.ph) * f.shake * 1.2 * s : 0;
            const turn = Math.max(-1, Math.min(1, (sx - f.x) / (n * 0.42)));
            const face = Math.cos(turn * 0.95);
            const hy = n - f.h, hx2 = f.x + turn * 2.2 * s + vib;
            K.thick(Lr, f.x, n, hx2, hy + f.r * 0.5, Math.max(1, Math.round(1.1 * s)), PAL.stem[1]);
            for (const side of [-1, 1]) {
              const ly = hy + f.h * (side < 0 ? 0.44 : 0.64);
              drawLeaf(f.x + side * 3.1 * s + turn * 0.5 * s, ly, 3.1 * s, 1.45 * s, PAL.stem[2], PAL.stem[1], PAL.stem[0]);
            }
            return { f, hx2, hy, turn, face };
          });
          commitLr(PAL.core[0]);
          for (const m of fMeta) {
            const rimSide = sx >= m.f.x ? 0.65 * s : -0.65 * s;
            const steps = Math.max(6, Math.round(m.f.h * 0.5));
            for (let q = 0; q <= steps; q++) {
              const u = q / steps;
              if (q % 2 === 0) put(g, m.f.x + (m.hx2 - m.f.x) * u + rimSide, n - u * (m.f.h - m.f.r * 0.5), u > 0.5 ? PAL.stem[3] : PAL.stem[2]);
            }
          }

          // Astral Sunflowers: blazing starlight-rimmed petals + luminous eclipse/accretion-halo cores
          for (let dep = 0; dep <= 1; dep++) {
            let drew = false;
            for (const m of fMeta) {
              if (m.f.depth !== dep) continue;
              drew = true;
              const { f, hx2, hy, turn, face } = m;
              const boost = 1 + f.shake * 0.09 + (g.input.down ? 0.05 : 0);
              const rx = f.r * Math.max(0.42, face) * boost, ry = f.r * boost;
              const big = f.r > 6 * s, CS = big ? C14 : C12, SN = big ? S14 : S12;
              const sunDirX = sx >= hx2 ? 1 : -1, sunDirY = (sy - hy) / n;

              // Outer nebula-violet back petals
              for (let k = 0; k < CS.length; k++) {
                const k2 = (k + 1) % CS.length;
                const bca = (CS[k] + CS[k2]) * 0.52, bsa = (SN[k] + SN[k2]) * 0.52;
                drawPetal(hx2 + bca * rx * 0.54, hy + bsa * ry * 0.54, bca, bsa, f.r * 0.78 * boost, 1.0 * s, PAL.pet[3]);
              }
              // Vivid starlight-rimmed front petals
              for (let k = 0; k < CS.length; k++) {
                const ca = CS[k], sa = SN[k];
                const lit = ca * sunDirX * 0.65 + sa * sunDirY;
                const c = lit > 0.16 ? PAL.pet[0] : (lit > -0.25 ? PAL.pet[1] : PAL.pet[2]);
                drawPetal(hx2 + ca * rx * 0.50, hy + sa * ry * 0.50, ca, sa, f.r * 0.72 * boost, 1.15 * s, c);
              }

              // Blazing black-hole accretion-halo core (tight dark singularity + wide luminous swirling accretion ring!)
              const drx = rx * 0.76, dry = ry * 0.76, irx = 1 / Math.max(0.5, drx), iry = 1 / Math.max(0.5, dry);
              const x0 = Math.max(0, Math.floor(hx2 - drx)), x1 = Math.min(n - 1, Math.ceil(hx2 + drx));
              const y0 = Math.max(0, Math.floor(hy - dry)), y1 = Math.min(n - 1, Math.ceil(hy + dry));
              const rot = t * (0.9 + f.spin * 4) + f.ph;
              const cR = Math.cos(rot), sR = Math.sin(rot);
              for (let y = y0; y <= y1; y++) {
                const ny = (y + 0.5 - hy) * iry, ny2 = ny * ny;
                if (ny2 > 1) continue;
                const row = y * n;
                for (let x = x0; x <= x1; x++) {
                  const nx = (x + 0.5 - hx2) * irx, r2 = nx * nx + ny2;
                  if (r2 > 1) continue;
                  if (r2 < 0.22) { lbuf[row + x] = PAL.core[0]; continue; } // Tight dark singularity
                  if (r2 < 0.74) {
                    const rx2 = nx * cR - ny * sR;
                    lbuf[row + x] = r2 < 0.44 ? (rx2 > -0.15 ? PAL.core[3] : PAL.core[2]) : (rx2 > 0.15 ? PAL.core[2] : PAL.core[1]);
                  } else {
                    lbuf[row + x] = PAL.core[0];
                  }
                }
              }
            }
            if (drew) commitLr(PAL.core[0]);
          }
          // Crisp starlight rim sparkles at sunlit petal tips
          for (const m of fMeta) {
            const ang = Math.atan2(sy - m.hy, sx - m.hx2);
            put(g, m.hx2 + Math.cos(ang) * m.f.r * 1.05, m.hy + Math.sin(ang) * m.f.r * 1.05, PAL.star[0]);
          }

          // Supernova shockwave rings & stardust motes on tap
          for (let k = novas.length - 1; k >= 0; k--) {
            const nv = novas[k]; nv.r += 1.45 * s; nv.life -= 0.11;
            if (nv.life <= 0) { novas.splice(k, 1); continue; }
            const c = nv.life > 0.5 ? PAL.star[0] : PAL.pet[1];
            for (let a = 0; a < TAU; a += 0.42) put(g, nv.x + Math.cos(a) * nv.r, nv.y + Math.sin(a) * nv.r, c);
          }
          for (let k = motes.length - 1; k >= 0; k--) {
            const mt = motes[k]; mt.x += mt.vx; mt.y += mt.vy; mt.vy += 0.025 * s; mt.life -= 0.036;
            if (mt.life <= 0 || mt.y >= n) { motes.splice(k, 1); continue; }
            put(g, mt.x, mt.y, mt.c);
          }
        };
      }

      // =========================================================================
      // STANDARD EDITION: Rich Time, Bloom, Layout, Backdrop & Atmosphere Variety
      // =========================================================================
      const timeRaw = wpick(R, [['Summer Noon', 24], ['Golden Hour', 24], ['Dawn Mist', 20], ['Storm Break', 18], ['Harvest Moon', 14]]);
      const bloomRaw = wpick(R, [['Classic Gold', 30], ['Lemon Cream', 22], ['Autumn Russet', 22], ['Velvet Crimson', 14], ['Bicolor Ring', 12]]);
      const layoutRaw = wpick(R, [['Tall Trio', 26], ['Hero Giant', 26], ['Dense Row', 24], ['Twin Arch', 24]]);
      const backRaw = wpick(R, [['Rolling Field', 26], ['Red Barn', 22], ['Split Fence', 20], ['Windmill', 18], ['Stone Wall', 14]]);
      const atmoRaw = wpick(R, [['Honeybees', 26], ['Goldfinches', 22], ['Summer Breeze', 20], ['Sun Shower', 16], ['Monarchs', 16]]);

      const timeOfDay = T(g, 'Time', g.home ? 'Summer Noon' : timeRaw);
      const bloomKind = T(g, 'Bloom', g.home ? 'Classic Gold' : bloomRaw);
      const layoutKind = T(g, 'Layout', g.home ? 'Tall Trio' : layoutRaw);
      const backdrop = T(g, 'Backdrop', g.home ? 'Rolling Field' : backRaw);
      const atmo = T(g, 'Atmosphere', g.home ? 'Honeybees' : atmoRaw);
      const rf = rareOf(g, 'Sunflowers', 'Sundog Halo', 'Red Ladybug');
      T(g, 'Rare Find', rf.label);
      const SF_GOLD_HI = hx('#fff9d4'), SF_GOLD = hx('#ffd858'), SF_PRISM = hx('#86e0ff');
      const SF_LADY_RED = hx('#e02834'), SF_LADY_HI = hx('#ff7878'), SF_LADY_DK = hx('#1a1216');

      // Cohesive light-line palettes (no #000000, no #1afe49)
      const TIME_PAL = {
        'Summer Noon': {
          sky: ['#2e74c8', '#5298e4', '#86c2f4', '#cde8fc'].map(hx),
          hill: ['#346c36', '#4a8a3e', '#68ab46'].map(hx),
          field: ['#265c24', '#36782a', '#4c9434'].map(hx),
          leaf: ['#286424', '#408a2e', '#6cb442'].map(hx),
          ink: hx('#1a140c'), sun: [hx('#fff9d6'), hx('#ffe884')],
          beam: [96, 86, 40], cloud: [hx('#ffffff'), hx('#d8ecfc')],
          tint: null, dayOff: 0.24, moon: false,
        },
        'Golden Hour': {
          sky: ['#5c386e', '#b85458', '#eb884a', '#ffd278'].map(hx),
          hill: ['#52442c', '#745e32', '#9c7c3a'].map(hx),
          field: ['#364a22', '#4c6228', '#6e8030'].map(hx),
          leaf: ['#304c20', '#506e28', '#869a36'].map(hx),
          ink: hx('#22120e'), sun: [hx('#fff4c4'), hx('#ffb64c')],
          beam: [110, 74, 28], cloud: [hx('#ffe6b0'), hx('#d8845c')],
          tint: [hx('#ff9a42'), 0.16], dayOff: 0.74, moon: false,
        },
        'Dawn Mist': {
          sky: ['#4e5ea6', '#8488c8', '#caa2cc', '#f8d8c4'].map(hx),
          hill: ['#4a6668', '#688682', '#8ca698'].map(hx),
          field: ['#346042', '#487a4e', '#669862'].map(hx),
          leaf: ['#2e5c3e', '#487e4c', '#76a868'].map(hx),
          ink: hx('#1c1824'), sun: [hx('#fff6dc'), hx('#ffceb0')],
          beam: [90, 78, 66], cloud: [hx('#fce8e0'), hx('#c8b6d4')],
          tint: [hx('#f0c8d0'), 0.12], dayOff: 0.12, moon: false,
        },
        'Storm Break': {
          sky: ['#1c243c', '#2e3a58', '#4c5c7c', '#8894a6'].map(hx),
          hill: ['#20382e', '#2e503c', '#426c48'].map(hx),
          field: ['#1a3c22', '#26542c', '#387036'].map(hx),
          leaf: ['#1c4624', '#306a30', '#529442'].map(hx),
          ink: hx('#12141e'), sun: [hx('#fff8d4'), hx('#ffe27c')],
          beam: [108, 96, 52], cloud: [hx('#68748e'), hx('#343e58')],
          tint: null, dayOff: 0.42, moon: false,
        },
        'Harvest Moon': {
          sky: ['#0c1228', '#142044', '#223260', '#384a7a'].map(hx),
          hill: ['#14242c', '#1e363c', '#2a4a4a'].map(hx),
          field: ['#122820', '#1c3c2c', '#285238'].map(hx),
          leaf: ['#163426', '#245238', '#3e7850'].map(hx),
          ink: hx('#0b0e1c'), sun: [hx('#fff8dc'), hx('#f2d688')],
          beam: [74, 78, 92], cloud: [hx('#6e80a8'), hx('#344268')],
          tint: [hx('#384e88'), 0.22], dayOff: 0.56, moon: true,
        },
      }[timeOfDay];

      const BLOOM_PAL = {
        'Classic Gold': { pet: ['#ffe862', '#f2b824', '#c47414'].map(hx), core: ['#3a2010', '#5c3418', '#8c5a28'].map(hx), ring: 0 },
        'Lemon Cream': { pet: ['#fff8a8', '#ead458', '#ba9626'].map(hx), core: ['#302412', '#4e3c1e', '#7e6432'].map(hx), ring: 0 },
        'Autumn Russet': { pet: ['#ffa444', '#de5a22', '#942814'].map(hx), core: ['#321610', '#562418', '#8a4424'].map(hx), ring: 0 },
        'Velvet Crimson': { pet: ['#f46666', '#be2836', '#741222'].map(hx), core: ['#2c1016', '#521c24', '#e8a832'].map(hx), ring: 0 },
        'Bicolor Ring': { pet: ['#ffec68', '#f0b822', '#c43a20'].map(hx), core: ['#321810', '#582818', '#984c20'].map(hx), ring: 1 },
      }[bloomKind];

      const petC = BLOOM_PAL.pet.map(c => TIME_PAL.tint ? mix(c, TIME_PAL.tint[0], TIME_PAL.tint[1]) : c);
      const coreC = BLOOM_PAL.core.map(c => TIME_PAL.tint ? mix(c, TIME_PAL.tint[0], TIME_PAL.tint[1] * 0.7) : c);

      const horizon = Math.round(n * (layoutKind === 'Hero Giant' ? 0.71 : 0.66));
      const flowers = buildLayout(R, layoutKind);
      const clouds = Array.from({ length: timeOfDay === 'Storm Break' ? 4 : 3 }, (_, k) => ({
        x: R.range(0, n), y: R.range(0.08, 0.42) * horizon, w: R.range(5.5, 10) * s, v: R.range(0.08, 0.22),
      }));

      // Precompute static sky, hills, distant sunflower field & static backdrops into bg
      const bg = new Uint32Array(n * n);
      fillSkyDither(bg, 0, horizon, TIME_PAL.sky);
      if (TIME_PAL.moon) {
        for (let k = 0; k < 28; k++) {
          const stx = K.hash(k, 1, seed) * n, sty = K.hash(k, 2, seed) * horizon * 0.88;
          pset(bg, stx, sty, k % 4 === 0 ? TIME_PAL.sun[0] : TIME_PAL.cloud[0]);
        }
      }
      // Subtle pastel rainbow for Sun Shower
      if (atmo === 'Sun Shower') {
        const rbx = n * 0.5, rby = horizon + 4 * s, rbCols = ['#f27a68', '#f5c858', '#68c488', '#68a8e8'].map(hx);
        for (let y = 0; y < horizon; y++) for (let x = 0; x < n; x++) {
          const dist = Math.hypot(x - rbx, y - rby) / s;
          if (dist > 17 && dist < 21) {
            const ci = Math.min(3, Math.floor(dist - 17));
            if (dth(x, y) < 0.45) bg[y * n + x] = mix(bg[y * n + x], rbCols[ci], 0.55);
          }
        }
      }
      // Rolling distant hills
      const hillPhase = R.range(0, TAU);
      for (let x = 0; x < n; x++) {
        const h1 = Math.round((3.2 + 2.4 * Math.sin(x * 0.11 + hillPhase) + 1.2 * Math.cos(x * 0.23)) * s);
        const h2 = Math.round((1.5 + 1.6 * Math.sin(x * 0.17 + hillPhase + 2)) * s);
        for (let y = horizon - h1; y < horizon; y++) bg[y * n + x] = y === horizon - h1 ? TIME_PAL.hill[2] : TIME_PAL.hill[0];
        for (let y = horizon - h2; y < horizon; y++) bg[y * n + x] = TIME_PAL.hill[1];
      }
      // Foreground field of distant mini sunflowers & grass rows
      for (let y = horizon; y < n; y++) {
        const nearBand = (y - horizon) < 4 * s;
        for (let x = 0; x < n; x++) {
          if (nearBand) {
            bg[y * n + x] = ((x + (y & 1) * 2) % 4 === 0 && K.hash(x, y, seed) < 0.65) ? petC[1] : TIME_PAL.field[0];
          } else {
            bg[y * n + x] = ((x + y * 2) % 7 === 0) ? TIME_PAL.field[0] : (((x * 3 + y) % 11 === 0) ? TIME_PAL.field[2] : TIME_PAL.field[1]);
          }
        }
      }
      // Static backdrop landmarks
      const propRight = R.bool(0.5);
      const millX = Math.round(n * (propRight ? 0.76 : 0.24)), millY = horizon - Math.round(2.5 * s);
      if (backdrop === 'Red Barn') {
        const bx0 = Math.round(n * (propRight ? 0.66 : 0.10)), bw = Math.round(10 * s), bh = Math.round(6.5 * s);
        const barnWall = TIME_PAL.moon ? hx('#58222a') : hx('#b43426'), barnShade = TIME_PAL.moon ? hx('#3a1620') : hx('#7e201a');
        const roofC = TIME_PAL.moon ? hx('#262838') : hx('#4a2c20'), trimC = TIME_PAL.moon ? hx('#b8b8c8') : hx('#f4ece0');
        // Silo beside barn
        const sx0 = propRight ? bx0 + bw : bx0 - Math.round(3.5 * s), sw = Math.round(3.5 * s);
        for (let y = horizon - bh - Math.round(2 * s); y < horizon; y++) for (let x = sx0; x < sx0 + sw; x++) pset(bg, x, y, x === sx0 ? trimC : mix(trimC, roofC, 0.35));
        for (let x = sx0; x < sx0 + sw; x++) pset(bg, x, horizon - bh - Math.round(3 * s), roofC);
        // Barn body & gable roof
        for (let y = horizon - bh; y < horizon; y++) for (let x = bx0; x < bx0 + bw; x++) pset(bg, x, y, x > bx0 + bw * 0.7 ? barnShade : barnWall);
        for (let k = 0; k <= bw / 2; k++) for (let x = bx0 + k - 1; x <= bx0 + bw - k; x++) pset(bg, x, horizon - bh - Math.round(k * 0.65) - 1, roofC);
        // Crisp X-braced barn door
        const dx0 = Math.round(bx0 + bw * 0.32), dw = Math.round(3.4 * s), dh = Math.round(3.5 * s);
        for (let y = horizon - dh; y < horizon; y++) for (let x = dx0; x < dx0 + dw; x++) pset(bg, x, y, (x === dx0 || x === dx0 + dw - 1 || y === horizon - dh) ? trimC : barnShade);
      } else if (backdrop === 'Split Fence') {
        const wood1 = TIME_PAL.moon ? hx('#46424a') : hx('#9e7a52'), wood2 = TIME_PAL.moon ? hx('#2e2c36') : hx('#6e5034');
        const y1 = Math.round(horizon + 1.5 * s), y2 = Math.round(horizon + 3.8 * s);
        for (let x = 0; x < n; x++) {
          pset(bg, x, y1, wood1); pset(bg, x, y1 + 1, wood2);
          pset(bg, x, y2, wood1); pset(bg, x, y2 + 1, wood2);
          if (x % Math.round(6 * s) === 0) {
            for (let y = horizon - Math.round(s); y < horizon + Math.round(5.5 * s); y++) {
              pset(bg, x, y, wood1); pset(bg, x + 1, y, wood2);
            }
          }
        }
      } else if (backdrop === 'Stone Wall') {
        const st1 = TIME_PAL.moon ? hx('#4a5064') : hx('#b4aa98'), st2 = TIME_PAL.moon ? hx('#303648') : hx('#827868'), st3 = TIME_PAL.moon ? hx('#1e2230') : hx('#524c42');
        for (let y = Math.round(horizon - 1.5 * s); y < Math.round(horizon + 4 * s); y++) {
          for (let x = 0; x < n; x++) {
            const row = ((y - horizon + 4) / Math.max(1, Math.round(1.6 * s))) | 0;
            const col = ((x + (row & 1) * 3) / Math.max(2, Math.round(3.2 * s))) | 0;
            const edge = ((y - horizon + 4) % Math.max(1, Math.round(1.6 * s)) === 0) || ((x + (row & 1) * 3) % Math.max(2, Math.round(3.2 * s)) === 0);
            pset(bg, x, y, edge ? st3 : (K.hash(col, row, seed) > 0.45 ? st1 : st2));
          }
        }
      } else if (backdrop === 'Windmill') {
        const mc = TIME_PAL.moon ? hx('#3a4258') : hx('#6c5c4c'), ml = TIME_PAL.moon ? hx('#586480') : hx('#9a8874');
        const mh = Math.round(10 * s);
        for (let q = 0; q < mh; q++) {
          const hw = Math.max(1, Math.round((1.8 - q / mh * 1.1) * s));
          for (let x = millX - hw; x <= millX + hw; x++) pset(bg, x, millY - q, x < millX ? ml : mc);
        }
      }

      // Dynamic state (never draws from R during frame!)
      let sx = n * (0.2 + 0.6 * TIME_PAL.dayOff), sy = horizon * 0.32;
      let tapSeq = 0, lure = null;
      const particles = [], rings = [];
      const visitors = Array.from({ length: atmo === 'Goldfinches' ? Math.min(3, flowers.length) : 5 }, (_, k) => ({
        x: (K.hash(k, 21, seed) * 0.8 + 0.1) * n,
        y: (K.hash(k, 22, seed) * 0.5 + 0.2) * n,
        fi: k % flowers.length,
        ph: K.hash(k, 23, seed) * TAU,
      }));

      return (t) => {
        const day = (t * 0.025 + TIME_PAL.dayOff) % 1;
        const autoX = TIME_PAL.moon ? n * (0.22 + 0.56 * day) : day * n;
        const autoY = TIME_PAL.moon ? horizon * (0.28 + 0.08 * Math.sin(t * 0.3)) : horizon * (0.82 - Math.sin(day * Math.PI) * 0.66);
        const tx = g.input.inside ? g.input.x * n : autoX;
        const ty = g.input.inside ? g.input.y * n : autoY;
        const trackSp = g.input.down ? 0.36 : (g.input.inside ? 0.22 : 0.12);
        sx += (tx - sx) * trackSp; sy += (ty - sy) * trackSp;

        // Handle taps: shake nearest blooms, burst petals & seeds, lure bees/birds
        for (const tp of g.input.taps()) {
          tapSeq++;
          const px = tp.x * n, py = tp.y * n;
          lure = { x: px, y: py, until: t + 4.5 };
          rings.push({ x: px, y: py, r: 1, life: 1 });
          let best = flowers[0], bd = 1e9;
          for (const f of flowers) {
            const dd = Math.hypot(px - f.x, py - (n - f.h));
            if (dd < bd) { bd = dd; best = f; }
            if (dd < 14 * s) f.shake = 1;
          }
          if (best) best.shake = 1;
          for (let k = 0; k < 12; k++) {
            const a = K.hash(tapSeq, k * 3, seed) * TAU;
            const sp = (0.35 + K.hash(tapSeq, k * 3 + 1, seed) * 0.95) * s;
            const isSeed = (k % 3 === 0);
            particles.push({
              x: px, y: py, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 0.35 * s,
              life: 1, c: isSeed ? coreC[0] : petC[k & 1], seed: isSeed,
            });
          }
          if (particles.length > 44) particles.splice(0, particles.length - 44);
        }
        if (lure && t > lure.until) lure = null;

        // 1. Copy static precomputed background
        d.set(bg);

        // 2. Drifting clouds
        for (const c of clouds) {
          const cx = ((c.x + t * c.v * s) % (n + c.w * 2)) - c.w;
          K.ell(g, cx, c.y, c.w, c.w * 0.34, (x, y, nx, ny) => ny > 0.22 ? TIME_PAL.cloud[1] : TIME_PAL.cloud[0]);
          K.ell(g, cx + c.w * 0.28, c.y - c.w * 0.2, c.w * 0.48, c.w * 0.28, TIME_PAL.cloud[0]);
        }

        // 3. Sun / Harvest Moon + warm corona + steered sunbeam
        const sunR = (TIME_PAL.moon ? 4.2 : 3.2) * s * (g.input.down ? 1.18 : 1);
        const haloR = sunR * (g.input.down ? 2.8 : 2.1);
        const hx0 = Math.max(0, Math.floor(sx - haloR)), hx1 = Math.min(n - 1, Math.ceil(sx + haloR));
        const hy0 = Math.max(0, Math.floor(sy - haloR)), hy1 = Math.min(horizon - 1, Math.ceil(sy + haloR));
        for (let y = hy0; y <= hy1; y++) for (let x = hx0; x <= hx1; x++) {
          const r = Math.hypot(x - sx, y - sy) / haloR;
          if (r < 1 && dth(x, y) < (1 - r) * (g.input.down ? 0.85 : 0.5)) {
            d[y * n + x] = addGlow(d[y * n + x], TIME_PAL.beam[0], TIME_PAL.beam[1], TIME_PAL.beam[2], 0.55);
          }
        }
        K.ell(g, sx, sy, sunR, sunR, (x, y, nx, ny) => {
          if (TIME_PAL.moon && ((nx + 0.3) * (nx + 0.3) + (ny + 0.1) * (ny + 0.1) < 0.12 || (nx - 0.3) * (nx - 0.3) + (ny - 0.2) * (ny - 0.2) < 0.08)) return mix(TIME_PAL.sun[1], TIME_PAL.sky[3], 0.25);
          return nx * nx + ny * ny < 0.45 ? TIME_PAL.sun[0] : TIME_PAL.sun[1];
        });
        if (g.input.down || timeOfDay === 'Storm Break') {
          drawBeam(sx, sy, n * 0.92, TIME_PAL.beam, g.input.down ? 0.72 : 0.26);
        }

        // 4. Spinning windmill blades if backdrop is Windmill
        if (backdrop === 'Windmill') {
          const hubY = millY - Math.round(9.5 * s), a0 = t * (atmo === 'Summer Breeze' ? 1.2 : 0.65);
          const sailC = TIME_PAL.moon ? hx('#a8b4cc') : hx('#f4ece0');
          for (let k = 0; k < 4; k++) {
            const a = a0 + k * (Math.PI / 2);
            line(g, millX, hubY, millX + Math.cos(a) * 6.5 * s, hubY + Math.sin(a) * 6.5 * s, sailC);
          }
          put(g, millX, hubY, TIME_PAL.ink);
        }

        // 5. Heliotropic Sunflowers (batched commits + fast inline petal & seed-spiral rendering)
        const windAmp = (atmo === 'Summer Breeze' ? 1.5 : 0.55) * s;
        const fMeta = flowers.map(f => {
          f.shake = Math.max(0, f.shake - 0.08);
          const sway = Math.sin(t * 1.6 + f.ph) * windAmp;
          const vib = f.shake > 0 ? Math.sin(t * 36 + f.ph) * f.shake * 1.5 * s : 0;
          const turn = Math.max(-1, Math.min(1, (sx - f.x) / (n * 0.42)));
          const face = Math.cos(turn * 1.0);
          const archPush = (f.arch || 0) * 3.0 * s;
          const hy = n - f.h + Math.abs(turn) * 0.6 * s;
          const hx2 = f.x + turn * 2.4 * s + sway + vib + archPush;
          const midX = (f.x + hx2) * 0.5 + sway * 0.35 + archPush * 0.5;
          const midY = (n + hy) * 0.5;
          const sw = Math.max(1, Math.round(1.15 * s));
          K.thick(Lr, f.x, n, midX, midY, sw, TIME_PAL.leaf[1]);
          K.thick(Lr, midX, midY, hx2, hy + f.r * 0.4, sw, TIME_PAL.leaf[1]);
          for (const side of [-1, 1]) {
            const u = side < 0 ? 0.46 : 0.66;
            const lx0 = f.x + (hx2 - f.x) * (1 - u);
            const ly = hy + f.h * u;
            const lrx = (f.r > 6.5 * s ? 3.8 : 3.0) * s, lry = 1.55 * s;
            drawLeaf(lx0 + side * lrx * 0.95, ly, lrx, lry, TIME_PAL.leaf[2], TIME_PAL.leaf[1], TIME_PAL.leaf[0]);
          }
          return { f, hx2, hy, turn, face };
        });
        commitLr(TIME_PAL.ink);

        for (let dep = 0; dep <= 1; dep++) {
          let drew = false;
          for (const m of fMeta) {
            if (m.f.depth !== dep) continue;
            drew = true;
            const { f, hx2, hy, turn, face } = m;
            const bloomBoost = 1 + f.shake * 0.08 + (g.input.down ? 0.05 : 0);
            const rx = f.r * Math.max(0.38, face) * bloomBoost, ry = f.r * bloomBoost;
            const big = f.r > 6.5 * s, CS = big ? C14 : C12, SN = big ? S14 : S12;
            const sunDirX = sx >= hx2 ? 1 : -1, sunDirY = (sy - hy) / n;
            const backCol = BLOOM_PAL.ring ? petC[2] : petC[1];
            for (let k = 0; k < CS.length; k++) {
              const ca = CS[k], sa = SN[k];
              // Offset back petal using half-angle approx
              const k2 = (k + 1) % CS.length;
              const bca = (ca + CS[k2]) * 0.52, bsa = (sa + SN[k2]) * 0.52;
              drawPetal(hx2 + bca * rx * 0.54, hy + bsa * ry * 0.54, bca, bsa, f.r * 0.76 * bloomBoost, 1.0 * s, backCol);
            }
            for (let k = 0; k < CS.length; k++) {
              const ca = CS[k], sa = SN[k];
              const lit = ca * sunDirX * 0.6 + sa * sunDirY > -0.15;
              const c = lit ? petC[0] : (BLOOM_PAL.ring ? petC[1] : (k & 1 ? petC[0] : petC[1]));
              drawPetal(hx2 + ca * rx * 0.50, hy + sa * ry * 0.50, ca, sa, f.r * 0.72 * bloomBoost, 1.15 * s, c);
            }
            // Fast textured seed disc (zero trig per pixel)
            const drx = rx * 0.76, dry = ry * 0.76, irx = 1 / Math.max(0.5, drx), iry = 1 / Math.max(0.5, dry);
            const x0 = Math.max(0, Math.floor(hx2 - drx)), x1 = Math.min(n - 1, Math.ceil(hx2 + drx));
            const y0 = Math.max(0, Math.floor(hy - dry)), y1 = Math.min(n - 1, Math.ceil(hy + dry));
            for (let y = y0; y <= y1; y++) {
              const ny = (y + 0.5 - hy) * iry, ny2 = ny * ny;
              if (ny2 > 1) continue;
              const row = y * n;
              for (let x = x0; x <= x1; x++) {
                const nx = (x + 0.5 - hx2) * irx, r2 = nx * nx + ny2;
                if (r2 > 1) continue;
                if (BLOOM_PAL.ring && r2 > 0.58) { lbuf[row + x] = petC[2]; continue; }
                if (r2 > 0.58) { lbuf[row + x] = (nx * sunDirX > 0.15 && ny < 0.3) ? coreC[2] : coreC[0]; continue; }
                lbuf[row + x] = (((x * 3 + y * 5) & 3) === 0) ? coreC[0] : (r2 < 0.16 ? coreC[2] : coreC[1]);
              }
            }
          }
          if (drew) commitLr(TIME_PAL.ink);
        }

        // 6. Atmosphere & living cast (Bees, Goldfinches, Breeze pollen, Sun Shower, Monarchs + Harvest Moon Fireflies)
        if (atmo === 'Honeybees' || lure) {
          const count = lure ? 5 : 4;
          for (let k = 0; k < count; k++) {
            const v = visitors[k % visitors.length];
            const f = flowers[v.fi % flowers.length];
            const goalX = lure ? lure.x + Math.cos(t * 4.5 + k * 1.6) * 4.5 * s : f.x + Math.cos(t * 2.2 + k * 1.9) * f.r * 1.45;
            const goalY = lure ? lure.y + Math.sin(t * 5.2 + k * 1.6) * 3.5 * s : (n - f.h) + Math.sin(t * 2.8 + k * 1.9) * f.r * 1.1;
            v.x += (goalX - v.x) * 0.18; v.y += (goalY - v.y) * 0.18;
            put(g, v.x, v.y, hx('#ffd838'));
            put(g, v.x + 1, v.y, TIME_PAL.ink);
            if (((t * 18 + k) | 0) & 1) put(g, v.x, v.y - 1, hx('#f4f8ff'));
          }
        }
        if (atmo === 'Goldfinches') {
          for (let k = 0; k < Math.min(3, flowers.length); k++) {
            const f = flowers[k];
            const bx = Math.round(f.x + (k % 2 ? 1 : -1) * f.r * 0.55);
            const by = Math.round(n - f.h - f.r - 1.1 * s);
            const hop = (f.shake > 0.2 || Math.sin(t * 2.4 + k * 2.7) > 0.82) ? Math.round(1.5 * s) : 0;
            rect(g, bx - s, by - s - hop, Math.max(2, 2 * s), Math.max(1, 1.4 * s), hx('#ffe03c'));
            put(g, bx - s, by - 1.5 * s - hop, TIME_PAL.ink);
            put(g, bx + s, by - s - hop, hx('#eb8028'));
            put(g, bx - 1.4 * s, by - hop, hx('#3a3628'));
          }
        }
        if (atmo === 'Monarchs') {
          for (let k = 0; k < 3; k++) {
            const v = visitors[k];
            const goalX = lure ? lure.x + Math.cos(t * 3 + k * 2.1) * 6 * s : (K.hash(k, 31, seed) * n + t * 1.1 * s + Math.sin(t + k) * 4 * s) % n;
            const goalY = lure ? lure.y + Math.sin(t * 3.5 + k * 2.1) * 4 * s : n * (0.2 + 0.35 * K.hash(k, 32, seed)) + Math.sin(t * 2.1 + k * 2) * 3 * s;
            v.x += (goalX - v.x) * (lure ? 0.16 : 0.25); v.y += (goalY - v.y) * (lure ? 0.16 : 0.25);
            const flap = ((t * 10 + k) | 0) & 1;
            put(g, v.x, v.y, TIME_PAL.ink);
            put(g, v.x - 1, v.y - flap, hx('#ff8a24'));
            put(g, v.x + 1, v.y - flap, hx('#ff8a24'));
          }
        }
        if (atmo === 'Summer Breeze') {
          for (let k = 0; k < 12; k++) {
            const px = (K.hash(k, 41, seed) * n + t * (2.6 + (k % 3) * 0.7) * s) % n;
            const py = (K.hash(k, 42, seed) * n * 0.85 + Math.sin(t * 2 + k) * 2.2 * s + n) % n;
            put(g, px, py, k % 3 === 0 ? petC[0] : TIME_PAL.sun[0]);
          }
        }
        if (atmo === 'Sun Shower') {
          const dropC = TIME_PAL.moon ? hx('#9ab8e4') : hx('#d8f0ff');
          for (let k = 0; k < 18; k++) {
            const rx = (K.hash(k, 51, seed) * n - t * 3.2 * s + n * 4) % n;
            const ry = (K.hash(k, 52, seed) * n + t * 9.5 * s) % n;
            put(g, rx, ry, dropC); put(g, rx - 1, ry + 1, dropC);
          }
        }
        if (TIME_PAL.moon) {
          for (let k = 0; k < 10; k++) {
            if (Math.sin(t * 2.2 + k * 1.8) > 0.15) {
              const fx = (K.hash(k, 61, seed) * n + Math.sin(t * 0.7 + k) * 3 * s + n) % n;
              const fy = horizon - 2 * s + K.hash(k, 62, seed) * (n - horizon) + Math.cos(t * 0.6 + k) * 2 * s;
              put(g, fx, fy, hx('#ffe878'));
            }
          }
        }

        // 7. Interactive tap ripples & fluttering detached petals/seeds
        for (let k = rings.length - 1; k >= 0; k--) {
          const rg = rings[k]; rg.r += 1.15 * s; rg.life -= 0.14;
          if (rg.life <= 0) { rings.splice(k, 1); continue; }
          for (let a = 0; a < TAU; a += 0.5) put(g, rg.x + Math.cos(a) * rg.r, rg.y + Math.sin(a) * rg.r, TIME_PAL.sun[0]);
        }
        for (let k = particles.length - 1; k >= 0; k--) {
          const p = particles[k];
          p.x += p.vx + (p.seed ? 0 : Math.sin(t * 6 + k) * 0.25);
          p.y += p.vy; p.vy += (p.seed ? 0.08 : 0.04) * s; p.life -= 0.032;
          if (p.life <= 0 || p.y >= n) { particles.splice(k, 1); continue; }
          put(g, p.x, p.y, p.c);
          if (!p.seed) put(g, p.x + 1, p.y, petC[1]);
        }

        // 8. Rare Find Overlays (Sundog Halo / Red Ladybug)
        if (rf.tier === 1) {
          // Rare · Sundog Halo: luminous prismatic ring + twin parhelion flares flanking the sun/moon!
          const hr = sunR * 2.55;
          for (let k = 0; k < 28; k++) {
            const a = (k / 28) * TAU;
            const hx1 = sx + Math.cos(a) * hr, hy1 = sy + Math.sin(a) * hr;
            if (hy1 < horizon && ((k + ((t * 5) | 0)) & 1) === 0) {
              put(g, hx1, hy1, (k % 4 === 0) ? SF_GOLD_HI : (k % 4 === 2) ? SF_PRISM : SF_GOLD);
            }
          }
          const pulse = ((t * 4) | 0) & 1;
          for (const dir of [-1, 1]) {
            const dx = sx + dir * hr, dy = sy;
            if (dy < horizon) {
              put(g, dx, dy, SF_GOLD_HI);
              put(g, dx - 1, dy, SF_GOLD); put(g, dx + 1, dy, SF_GOLD);
              put(g, dx, dy - 1, SF_PRISM); put(g, dx, dy + 1, SF_PRISM);
              if (pulse) { put(g, dx, dy - 2, SF_GOLD_HI); put(g, dx, dy + 2, SF_GOLD_HI); }
            }
          }
          // Gentle golden pollen glints rising above blooms
          for (let k = 0; k < Math.min(3, fMeta.length); k++) {
            const m = fMeta[k];
            const gy = m.hy - m.f.r - 2 * s - ((t * 4.5 + k * 3.1) % (7 * s));
            const gx = m.hx2 + Math.sin(t * 2.4 + k * 2) * 2.2 * s;
            put(g, gx, gy, SF_GOLD_HI);
          }
        } else if (rf.tier === 2 && fMeta.length) {
          // Secret · Red Ladybug: charming spotted crimson ladybug crawling along the hero sunflower rim!
          const m = fMeta[fMeta.length - 1];
          const ang = -0.85 + Math.sin(t * 0.9) * 0.45;
          const lx = Math.round(m.hx2 + Math.cos(ang) * m.f.r * 0.95);
          const ly = Math.round(m.hy + Math.sin(ang) * m.f.r * 0.95);
          const wig = ((t * 4) | 0) & 1;
          // Tiny black outline/shadow & antennae
          for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
            if (Math.abs(dx) + Math.abs(dy) <= 3) put(g, lx + dx, ly + dy, SF_LADY_DK);
          }
          // Domed bright crimson wing-cases with gloss & spots
          for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
            put(g, lx + dx, ly + dy, (dx === -1 && dy === -1) ? SF_LADY_HI : SF_LADY_RED);
          }
          put(g, lx, ly - 1, SF_LADY_DK); // wing seam
          put(g, lx + 1, ly, SF_LADY_DK); // classic black spot
          put(g, lx - 1, ly + 1, SF_LADY_DK); // classic black spot
          // Black head & tiny wiggling antennae
          put(g, lx, ly - 2, SF_LADY_DK);
          put(g, lx - 1, ly - 3 - wig, SF_LADY_DK);
          put(g, lx + 1, ly - 3 - (1 - wig), SF_LADY_DK);
        }
      };
    },
  });

  add({
    name: 'Lily Pond', seed: 1, sizes: [40, 50], fps: 12,
    interactive: 'Click the water: ripples spread and the koi come to feed.',
    recipe: 'A pond from above: koi in orange, white and black slide under round lily pads with a notch and a few veins, pink and white flowers open on them, and the sky is reflected in the dark water. Click the water and the koi come to feed.',
    make(R, U, g) {
      const { n, d } = g, s = n / 40, Lr = K.layer(n), seed = R.int(1, 99);
      const W = R.pick([['#1a4a4a', '#245a58', '#2e6a66'], ['#14303e', '#1c4050', '#26505e'], ['#2a3a24', '#34482c', '#405834']]).map(hx);
      const PAD = R.pick([['#3a8a3a', '#5ab04a', '#24602a'], ['#5a9a3a', '#7ac04a', '#3a6a24'], ['#2e7a5a', '#4a9a6a', '#1e5a40']]).map(hx);
      const pads = [];
      for (let k = 0; k < 300 && pads.length < R.int(6, 11); k++) { const x = R.range(0.08, 0.92) * n, y = R.range(0.08, 0.92) * n, r = R.range(3.5, 6.5) * s; if (!pads.some(p => Math.hypot(p.x - x, p.y - y) < p.r + r)) pads.push({ x, y, r, a: R.range(0, TAU), flower: R.bool(0.35) ? hx(R.pick(['#f08ab8', '#ffffff', '#f8d0e0'])) : 0 }); }
      const KOI = [['#f2701a', '#ffffff'], ['#ffffff', '#e8321a'], ['#1a1a20', '#f2a01a'], ['#f2c230', '#ffffff'], ['#e8321a', '#1a1a20']].map(a => a.map(hx));
      const fish = Array.from({ length: R.int(3, 7) }, () => ({ x: R.range(0, n), y: R.range(0, n), a: R.range(0, TAU), c: R.pick(KOI), len: R.range(5, 8) * s, ph: R.range(0, TAU) }));
      const rings = [];
      let food = null;
      T(g, 'Water', ['Jade', 'Ink', 'Moss'][['#1a4a4a', '#14303e', '#2a3a24'].map(hx).indexOf(W[0])]); T(g, 'Pads', pads.length); T(g, 'Blooms', pads.filter(p => p.flower).length); T(g, 'Koi', fish.length);
      // new trait: the weather on the pond
      const wthr = T(g, 'Weather', alt(g, 'Calm', [['Calm', 3], ['Rain', 1], ['Falling Petals', 1], ['Dragonflies', 1]]));
      return (t) => {
        for (const tp of g.input.taps()) { food = { x: tp.x * n, y: tp.y * n, t }; if (rings.length < 10) rings.push({ x: food.x, y: food.y, r: 0 }); }
        if (food && t - food.t > 8) food = null;
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const v = Math.sin(x * 0.15 + y * 0.1 + t * 0.2) + Math.sin(y * 0.22 - t * 0.15); d[y * n + x] = v > 1.2 ? W[2] : v < -1.2 ? W[0] : W[1]; }
        // koi under the pads
        for (const f of fish) {
          const tx = food ? food.x : n / 2 + Math.cos(t * 0.1 + f.ph) * n * 0.4, ty = food ? food.y : n / 2 + Math.sin(t * 0.13 + f.ph * 2) * n * 0.4;
          const want = Math.atan2(ty - f.y, tx - f.x), diff = Math.atan2(Math.sin(want - f.a), Math.cos(want - f.a));
          f.a += Math.max(-0.08, Math.min(0.08, diff)) + Math.sin(t * 2 + f.ph) * 0.02;
          const sp = food && Math.hypot(tx - f.x, ty - f.y) < 3 * s ? 0.05 : 0.25 * s; f.x += Math.cos(f.a) * sp; f.y += Math.sin(f.a) * sp;
          for (let q = 0; q < f.len; q++) {
            const u = q / f.len, wig = Math.sin(t * 6 + f.ph - q * 0.6) * u * 0.8, x = f.x - Math.cos(f.a) * q - Math.sin(f.a) * wig, y = f.y - Math.sin(f.a) * q + Math.cos(f.a) * wig, w = u < 0.2 ? 1.3 : u < 0.7 ? 1.5 : 0.7;
            K.ell(g, x, y, w * s * 0.8, w * s * 0.8, K.hash(q, 1, f.ph * 9) < 0.4 ? f.c[1] : f.c[0]);
          }
        }
        // ripples
        for (let k = rings.length - 1; k >= 0; k--) { const r = rings[k]; r.r += 0.4 * s; if (r.r > 10 * s) { rings.splice(k, 1); continue; } for (let a = 0; a < TAU; a += 0.6 / Math.max(1, r.r)) put(g, r.x + Math.cos(a) * r.r, r.y + Math.sin(a) * r.r, mix(W[2], WHITE, 0.5)); }
        // pads with a notch and veins, and flowers
        for (const p of pads) {
          K.ell(Lr, p.x, p.y, p.r, p.r, (x, y, nx, ny) => {
            const a = Math.atan2(ny, nx), da = Math.atan2(Math.sin(a - p.a), Math.cos(a - p.a));
            if (Math.abs(da) < 0.28) return 0;
            const vein = Math.abs(Math.sin((a - p.a) * 3.5)) < 0.12 && nx * nx + ny * ny > 0.1;
            return vein ? PAD[2] : nx * nx + ny * ny > 0.72 ? PAD[2] : nx < -0.2 && ny < -0.2 ? PAD[1] : PAD[0];
          });
          K.commit(g, Lr, shade(W[0], 0.6));
          if (p.flower) { const cx = p.x + Math.cos(p.a + Math.PI) * p.r * 0.4, cy = p.y + Math.sin(p.a + Math.PI) * p.r * 0.4, open = 1.4 + 0.3 * Math.sin(t * 0.3 + p.a); for (let k = 0; k < 6; k++) { const a = k / 6 * TAU; K.ell(g, cx + Math.cos(a) * open * s, cy + Math.sin(a) * open * s, 0.9 * s, 0.9 * s, p.flower); } put(g, cx, cy, hx('#f2d23a')); }
        }
        if (wthr === 'Rain') for (let k = 0; k < 7; k++) { const ph = t * 0.6 + k / 7, cyc = Math.floor(ph), r = (ph - cyc) * 3.5 * s, x = K.hash(k, cyc, seed) * n, y = K.hash(k + 9, cyc, seed) * n; for (let a = 0; a < TAU; a += 0.7 / Math.max(1, r)) put(g, x + Math.cos(a) * r, y + Math.sin(a) * r, mix(W[2], WHITE, 0.45 * (1 - (ph - cyc)))); }
        if (wthr === 'Falling Petals') for (let k = 0; k < 10; k++) put(g, (K.hash(k, 1, seed) * n + t * 0.4 * s + Math.sin(t + k) * 2) % n, (K.hash(k, 2, seed) * n + t * 0.25 * s) % n, hx(k % 2 ? '#f8c8d8' : '#ffffff'));
        if (wthr === 'Dragonflies') for (let k = 0; k < 2; k++) { const x = n * 0.5 + Math.sin(t * 0.37 + k * 3) * n * 0.38, y = n * 0.5 + Math.sin(t * 0.53 + k * 5) * n * 0.36, c = hx(k ? '#3ac8e8' : '#e8322a'); rect(g, x - 1.5 * s, y, 3 * s, 1, c); put(g, x - 0.5, y - 1, mix(W[2], WHITE, 0.7)); put(g, x - 0.5, y + 1, mix(W[2], WHITE, 0.7)); }
        if (food && t - food.t < 6) for (let k = 0; k < 4; k++) put(g, food.x + K.hash(k, 1, seed) * 3 - 1.5, food.y + K.hash(k, 2, seed) * 3 - 1.5, hx('#c89a5a'));
      };
    },
  });
})();

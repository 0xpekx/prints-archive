// Daily issue: from collections-replacements/lab/public/js/p113-party.js (server/tools/import-daily-issue.mjs), its counted pieces only
// Lab family · Party: birthday parties as chunky pixel art, close up (a cake with its candles in a lit room,
// a bunch of balloons tied up outdoors). Refined with rich structural variety, tactile tap+drag interactions,
// and 3 transformative Legendary editions per piece.
(function () {
  'use strict';
  const Math = window.Math;
  const P = window.Proto, U = P.U, X = U.X, K = U.K4;
  const add = def => P.addPixel(Object.assign({ set: 4, fam: 'Party' }, def));
  const T = (g, k, v) => (g.trait ? g.trait(k, v) : v);
  const { mixPk: mix, put, rect, line, poly, rgb, shade } = X;
  const hx = K.hx, TAU = Math.PI * 2;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const pal = a => a.map(hx);
  const wrap = (v, p) => ((v % p) + p) % p;

  // Canonical 1/400 legendary roll (1/1200 each of 3 editions) on an independent hash stream.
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
  function extraOf(g, tag) {
    const h = String(g.hash || '0x0').replace(/^0x/, '').padEnd(64, '0');
    let s = 0x65787431;
    for (let i = 0; i < tag.length; i++) s = Math.imul(s ^ tag.charCodeAt(i), 0x9e3779b1) >>> 0;
    for (let i = 0; i < 64; i += 8) s = Math.imul(s ^ parseInt(h.slice(i, i + 8), 16), 0x85ebca6b) >>> 0;
    let out = '0x';
    for (let j = 0; j < 8; j++) {
      s = (s + 0x9e3779b9) | 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      out += ((t ^ (t >>> 14)) >>> 0).toString(16).padStart(8, '0');
    }
    return P.rngFromHash(out);
  }
  const wpick = (R, opts) => { let s = 0; for (const o of opts) s += o[1]; let r = R() * s; for (const o of opts) { r -= o[1]; if (r < 0) return o[0]; } return opts[0][0]; };
  const choose = (R, g, home, opts) => { const v = Array.isArray(opts[0]) ? wpick(R, opts) : R.pick(opts); return g.home ? home : v; };

  // Fast inline additive light (never mixes toward grey, never emits #000000)
  function addc(c, l, k) {
    let r = (c & 255) + ((l & 255) * k) | 0; if (r > 255) r = 255;
    let gr = ((c >> 8) & 255) + (((l >> 8) & 255) * k) | 0; if (gr > 255) gr = 255;
    let b = ((c >> 16) & 255) + (((l >> 16) & 255) * k) | 0; if (b > 255) b = 255;
    return (0xff000000 | (b << 16) | (gr << 8) | r) >>> 0;
  }
  function mixFast(a, b, t) {
    const it = 1 - t;
    const r = ((a & 255) * it + (b & 255) * t + 0.5) | 0;
    const gr = (((a >> 8) & 255) * it + ((b >> 8) & 255) * t + 0.5) | 0;
    const bl = (((a >> 16) & 255) * it + ((b >> 16) & 255) * t + 0.5) | 0;
    return (0xff000000 | (bl << 16) | (gr << 8) | r) >>> 0;
  }
  function stencil(r) {
    const o = [], w = [];
    for (let y = Math.floor(0.5 - r); y <= Math.ceil(0.5 + r); y++) {
      for (let x = Math.floor(0.5 - r); x <= Math.ceil(0.5 + r); x++) {
        const v = 1 - Math.hypot(x, y) / r;
        if (v > 0) { o.push(x, y); w.push(Math.ceil(v * 3) / 3); }
      }
    }
    return { o: Int8Array.from(o), w: Float32Array.from(w) };
  }
  function spark(g, x0, y0, S, col, a) {
    if (a <= 0.01) return;
    const { n, d } = g, { o, w } = S, len = w.length;
    const lr = col & 255, lg = (col >> 8) & 255, lb = (col >> 16) & 255;
    for (let k = 0; k < len; k++) {
      const x = x0 + o[2 * k], y = y0 + o[2 * k + 1];
      if (x >= 0 && y >= 0 && x < n && y < n) {
        const i = y * n + x, c = d[i], ka = w[k] * a;
        let r = (c & 255) + (lr * ka | 0); if (r > 255) r = 255;
        let gr = ((c >> 8) & 255) + (lg * ka | 0); if (gr > 255) gr = 255;
        let b = ((c >> 16) & 255) + (lb * ka | 0); if (b > 255) b = 255;
        d[i] = (0xff000000 | (b << 16) | (gr << 8) | r) >>> 0;
      }
    }
  }
  const SP4 = stencil(4.2), SP6 = stencil(6.2), HALO14 = stencil(14), HALO10 = stencil(10);

  // =========================================================================
  // PIECE 1 · BIRTHDAY CAKE
  // =========================================================================
  const CAKES = {
    Strawberry: { side: '#f4c8cc', top: '#ee7c9c', bead: '#fff2ec', accent: '#ff5280' },
    Chocolate: { side: '#e8cfa8', top: '#683424', bead: '#fcecd8', accent: '#c84248' },
    Lemon: { side: '#f6e4a4', top: '#f6c238', bead: '#fff8de', accent: '#ff8a34' },
    Blueberry: { side: '#ece2da', top: '#9480e8', bead: '#fff6ee', accent: '#5648a8' },
    Funfetti: { side: '#f8f0e8', top: '#fff2e8', bead: '#ff96b4', accent: '#48c8c0' },
    'Red Velvet': { side: '#a82c3e', top: '#f8ece2', bead: '#fff6ee', accent: '#d84256' },
  };
  const SETTINGS = {
    'Dining Room': { wall: '#6c3a4c', wall2: '#5a2e40', amb: '#1a0e22', cloth: 'Lace', trim: '#f2c864' },
    Parlor: { wall: '#325458', wall2: '#244046', amb: '#0d1924', cloth: 'Runner', trim: '#ffd670' },
    'Garden Dusk': { wall: '#283666', wall2: '#1c2650', amb: '#0c1026', cloth: 'Gingham', trim: '#ffaa54' },
    'Cozy Kitchen': { wall: '#704a34', wall2: '#5c3a28', amb: '#1c1014', cloth: 'Gingham', trim: '#f4d284' },
    'Starry Patio': { wall: '#202652', wall2: '#161a3e', amb: '#0a0c20', cloth: 'Wood', trim: '#ffe484' },
  };
  const SKINS = ['#dba07a', '#b67452', '#ebb894', '#8e5438', '#c88862'];
  const HAIRS = ['#3c2218', '#22161c', '#8e4c24', '#cc9c54', '#5c3424'];
  const SHIRTS = ['#346494', '#8a3c64', '#38725a', '#9a5a32', '#52448e'];
  const PARTY = pal(['#ff6296', '#38c8c4', '#ffc43c', '#9878ff', '#fff0e6']);
  const HAT_PATTERNS = ['Stripes', 'Dots', 'Zigzag'];
  const FLAME = [
    ['..a.', '.aa.', '.ba.', 'abba', 'bccb', 'bccb', '.bb.'],
    ['.a..', '.aa.', '.ab.', 'abba', 'bccb', 'bccb', '.bb.'],
    ['.aa.', '.ab.', 'abba', 'bccb', '.bb.'],
    ['.a..', '.ba.', 'abb.', '.bb.'],
    ['.aa.', '.bb.'],
  ];
  const FCOL = { a: hx('#ff8a2a'), b: hx('#ffd04e'), c: hx('#fff8e2') };

  // ---- Legendary 1: Cosmic Cake ----
  function makeCosmicCake(g, leg) {
    const { n, d } = g, LR = leg.R;
    const nebulaK = LR.pick(['Amethyst', 'Nebula Cyan', 'Solar Rose']);
    const orbitK = LR.pick(['Single Ring', 'Twin Rings', 'Asteroid Belt']);
    const formK = LR.pick(['Galaxy Round', 'Celestial 2-Tier', 'Star Pedestal']);
    T(g, 'Edition', 'Legendary · ' + leg.name);
    T(g, 'Nebula', nebulaK);
    T(g, 'Orbit', orbitK);
    T(g, 'Form', formK);
    T(g, 'Flames', 'Starfire');

    const NEB = {
      Amethyst: { bg: pal(['#08071c', '#120e34', '#221852', '#3a2274', '#583496']), glaze: pal(['#1a143e', '#2e2268', '#523ca0', '#8666d4']), star: hx('#ffe88a'), flame: [hx('#b46aff'), hx('#74d8ff'), hx('#fff8ee')], ring: pal(['#5a3c96', '#9a74dc', '#e8d4ff']), halo: hx('#a872ff') },
      'Nebula Cyan': { bg: pal(['#060d1e', '#0c1c38', '#143058', '#1e4c7c', '#2c709e']), glaze: pal(['#0e2040', '#183868', '#28649e', '#56a6d8']), star: hx('#fff2a6'), flame: [hx('#38c6ff'), hx('#8ef2ff'), hx('#ffffff')], ring: pal(['#2a628e', '#56b4dc', '#ccf6ff']), halo: hx('#48d0ff') },
      'Solar Rose': { bg: pal(['#14071a', '#280e2e', '#461844', '#6c2456', '#9a3a66']), glaze: pal(['#2c1030', '#501c48', '#862e66', '#cc5a8e']), star: hx('#ffe48e'), flame: [hx('#ff5e8e'), hx('#ffc668'), hx('#fff8ec')], ring: pal(['#863460', '#d46894', '#ffd8e4']), halo: hx('#ff7698') },
    }[nebulaK];

    const seed = LR.int(1, 999), cx = 25, ink = hx('#0c0a22');
    const N = formK === 'Celestial 2-Tier' ? 4 : LR.int(4, 6);
    const TIERS = formK === 'Celestial 2-Tier'
      ? [{ rx: 14, ry: 3.8, top: 28, bot: 34 }, { rx: 9, ry: 2.5, top: 19, bot: 27 }]
      : formK === 'Star Pedestal'
        ? [{ rx: 13, ry: 3.6, top: 22, bot: 30 }]
        : [{ rx: 14, ry: 4, top: 24, bot: 33 }];
    const TOP = TIERS[TIERS.length - 1];
    const sp = Math.min(4.8, (2 * TOP.rx - 6) / Math.max(1, N - 1));
    const candles = [];
    for (let k = 0; k < N; k++) {
      const back = (k % 2 === 0) !== (N % 2 === 0) ? 0 : 1;
      const x = Math.round(cx + (k - (N - 1) / 2) * sp - 1), u = (x + 1 - cx) / TOP.rx;
      const base = Math.round(TOP.top + (back ? -0.45 : 0.45) * TOP.ry * Math.sqrt(Math.max(0, 1 - u * u)) * 0.9);
      candles.push({ k, x, base, h: LR.int(5, 7), back, ph: LR.range(0, TAU), outAt: -99, relitAt: -99 });
    }

    // Precompute cosmic nebula background + constellation hat silhouettes
    const bg = new Uint32Array(n * n);
    const stars = [];
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        const band = Math.sin((x * 0.12 - y * 0.09) + seed) * 0.5 + Math.cos((x * 0.06 + y * 0.14) - seed * 0.7) * 0.5;
        const rad = clamp(1 - Math.hypot(x - cx, y - 24) / 34, 0, 1);
        const v = clamp((band * 0.45 + 0.5) * 0.55 + rad * 0.55, 0, 0.99) * (NEB.bg.length - 0.01);
        const b = v | 0;
        bg[y * n + x] = NEB.bg[(v - b > 0.65 && X.dith4(x, y) < (v - b - 0.65) * 3) ? Math.min(NEB.bg.length - 1, b + 1) : b];
      }
    }
    for (let k = 0; k < 38; k++) {
      stars.push({ x: LR.int(1, n - 2), y: LR.int(1, n - 2), ph: LR.range(0, TAU), big: k < 8 });
    }
    // Constellation party-hat stars flanking the cake (bright star vertices + faint dotted lines)
    const constPts = [
      [5, 16], [8, 5], [12, 16],
      [38, 16], [42, 5], [45, 16],
    ];
    const constEdges = [[0, 1], [1, 2], [0, 2], [3, 4], [4, 5], [3, 5]];
    const lineC = mixFast(NEB.bg[2], NEB.ring[1], 0.45);
    for (const [a, b] of constEdges) {
      const [x0, y0] = constPts[a], [x1, y1] = constPts[b];
      const st = Math.ceil(Math.hypot(x1 - x0, y1 - y0));
      for (let q = 1; q < st; q += 2) {
        put({ n, d: bg }, Math.round(x0 + (x1 - x0) * q / st), Math.round(y0 + (y1 - y0) * q / st), lineC);
      }
    }
    for (let i = 0; i < constPts.length; i++) {
      const [px, py] = constPts[i], apex = (i === 1 || i === 4);
      put({ n, d: bg }, px, py, hx('#fffef2'));
      if (apex) {
        put({ n, d: bg }, px - 1, py, NEB.star); put({ n, d: bg }, px + 1, py, NEB.star);
        put({ n, d: bg }, px, py - 1, NEB.star); put({ n, d: bg }, px, py + 1, NEB.star);
      }
    }

    // Precompute static cosmic cake layer (separate back ring, cake body, front ring)
    const backRing = K.layer(n), cakeL = K.layer(n), frontRing = K.layer(n);
    const ringY = formK === 'Star Pedestal' ? 35 : 35;
    const drawOrbRing = (target, front) => {
      const rings = orbitK === 'Twin Rings' ? [[21, 5.5, 0.15], [17, 4.2, -0.18]] : [[21, 5.2, 0.12]];
      for (const [rx, ry, tilt] of rings) {
        for (let a = 0; a < 120; a++) {
          const th = (a / 120) * TAU;
          const sy = Math.sin(th);
          if ((front && sy < 0) || (!front && sy >= 0)) continue;
          const px = Math.cos(th) * rx, py = sy * ry;
          const x = Math.round(cx + px), y = Math.round(ringY + py + px * tilt);
          const c = sy > 0.4 ? NEB.ring[2] : sy > -0.2 ? NEB.ring[1] : NEB.ring[0];
          put(target, x, y, c);
          if (Math.abs(sy) > 0.3) put(target, x, y + 1, NEB.ring[0]);
        }
      }
    };
    drawOrbRing(backRing, false);
    drawOrbRing(frontRing, true);

    // Optional pedestal stem
    const ly = K.layer(n);
    if (formK === 'Star Pedestal') {
      for (let y = 31; y <= 38; y++) {
        const hw = y > 36 ? 7 : y > 34 ? 4 : 2;
        for (let x = cx - hw; x <= cx + hw; x++) put(ly, x, y, x < cx ? NEB.ring[2] : NEB.ring[1]);
      }
    }
    // Mirror-glaze galaxy cake tiers
    TIERS.forEach((Tr, ti) => {
      const { rx, ry, top, bot } = Tr;
      for (let x = Math.round(cx - rx); x < Math.round(cx + rx); x++) {
        const u = (x + 0.5 - cx) / rx, e = ry * Math.sqrt(Math.max(0, 1 - u * u));
        const y0 = Math.round(top + e), y1 = Math.round(bot + e);
        const drip = 2 + Math.floor(K.hash((x + 20) >> 1, ti, seed) * 3);
        for (let y = y0; y < y1; y++) {
          const swirl = Math.sin(x * 0.45 + y * 0.35 + seed) * 0.5 + 0.5;
          let c = Math.abs(u) > 0.78 ? NEB.glaze[0] : swirl > 0.6 ? NEB.glaze[2] : NEB.glaze[1];
          if (y < y0 + drip) c = u < 0.3 ? NEB.glaze[3] : NEB.glaze[2];
          if (y === y1 - 1) c = (x & 1) ? NEB.ring[2] : NEB.ring[1];
          if (K.hash(x, y, seed + 9) < 0.08) c = NEB.star;
          put(ly, x, y, c);
        }
        put(ly, x, y0, (x & 1) ? NEB.ring[2] : NEB.glaze[3]);
      }
      K.ell(ly, cx, top, rx, ry, (x, y, nx, ny) => {
        if (K.hash(x, y, seed + 3) < 0.1) return NEB.star;
        return ny < 0 && nx < 0.2 ? NEB.glaze[3] : NEB.glaze[2];
      });
    });
    K.commit(cakeL, ly, ink);
    // Floating crystalline candles
    for (const back of [1, 0]) for (const C of candles) if (C.back === back) {
      for (let y = C.base - C.h; y < C.base; y++) {
        put(cakeL, C.x, y, NEB.ring[2]);
        put(cakeL, C.x + 1, y, NEB.ring[1]);
      }
      put(cakeL, C.x, C.base - C.h - 1, NEB.flame[0]);
    }

    const moons = [];
    const moonN = orbitK === 'Asteroid Belt' ? 9 : 3;
    for (let k = 0; k < moonN; k++) {
      moons.push({ a0: (k / moonN) * TAU, rx: 19 + (k % 3) * 2, ry: 5 + (k % 2), sp: 0.7 + (k % 3) * 0.25, sz: orbitK === 'Asteroid Belt' ? 1 : (k === 0 ? 2 : 1), c: k % 2 ? NEB.star : NEB.ring[2] });
    }
    const wishes = [];
    let wCtr = 0, lastDragX = -1, lastDragY = -1;

    return (t) => {
      // Tap launches shooting-star wish + puffs/relights nearest candle
      for (const tp of g.input.taps()) {
        const tx = tp.x * n, ty = tp.y * n;
        wCtr++;
        wishes.push({ x: tx, y: ty, vx: (K.hash(wCtr, 1, seed) - 0.5) * 18, vy: -10 - K.hash(wCtr, 2, seed) * 8, t0: t, c: NEB.star });
        let best = null, bd = 14;
        for (const C of candles) { const dd = Math.hypot(C.x - tx, C.base - C.h - ty); if (dd < bd) { bd = dd; best = C; } }
        if (best) {
          if (t - best.outAt < 4) best.outAt = -99;
          else best.outAt = t;
        } else {
          for (const C of candles) C.outAt = (t - C.outAt < 4) ? -99 : t + C.k * 0.08;
        }
      }
      const dragging = g.input.down && g.input.inside;
      const mx = g.input.x * n, my = g.input.y * n;
      if (dragging && (Math.abs(mx - lastDragX) > 0.5 || Math.abs(my - lastDragY) > 0.5)) {
        wCtr++;
        wishes.push({ x: mx, y: my, vx: (K.hash(wCtr, 3, seed) - 0.5) * 8, vy: -4 - K.hash(wCtr, 4, seed) * 5, t0: t, c: NEB.flame[1] });
        lastDragX = mx; lastDragY = my;
        for (const C of candles) if (Math.hypot(C.x - mx, C.base - C.h - 2 - my) < 6) C.outAt = t;
      }

      d.set(bg);
      // Twinkling stars
      for (const s of stars) {
        const tw = Math.sin(t * 3.2 + s.ph);
        if (tw > -0.2) {
          const c = tw > 0.65 ? hx('#fffef2') : NEB.star;
          put(g, s.x, s.y, c);
          if (s.big && tw > 0.5) {
            put(g, s.x - 1, s.y, NEB.ring[1]); put(g, s.x + 1, s.y, NEB.ring[1]);
            put(g, s.x, s.y - 1, NEB.ring[1]); put(g, s.x, s.y + 1, NEB.ring[1]);
          }
        }
      }
      // Back orbital ring & moons behind
      for (let i = 0; i < n * n; i++) if (backRing.d[i]) d[i] = backRing.d[i];
      for (const m of moons) {
        const a = m.a0 + t * m.sp;
        if (Math.sin(a) < 0) {
          const x = Math.round(cx + Math.cos(a) * m.rx), y = Math.round(ringY + Math.sin(a) * m.ry + Math.cos(a) * 2.2);
          rect(g, x, y, m.sz, m.sz, m.c);
        }
      }
      // Cake body
      for (let i = 0; i < n * n; i++) if (cakeL.d[i]) d[i] = cakeL.d[i];
      // Front orbital ring & moons in front
      for (let i = 0; i < n * n; i++) if (frontRing.d[i]) d[i] = frontRing.d[i];
      for (const m of moons) {
        const a = m.a0 + t * m.sp;
        if (Math.sin(a) >= 0) {
          const x = Math.round(cx + Math.cos(a) * m.rx), y = Math.round(ringY + Math.sin(a) * m.ry + Math.cos(a) * 2.2);
          rect(g, x, y, m.sz, m.sz, m.c);
        }
      }
      // Starfire halo & flames
      let litN = 0;
      for (const C of candles) if (!(t >= C.outAt && t < C.outAt + 4.2)) litN++;
      spark(g, cx, TOP.top - 6, HALO14, NEB.halo, 0.28 * (litN / N));
      for (const C of candles) {
        const out = t >= C.outAt && t < C.outAt + 4.2;
        const by = C.base - C.h - 1;
        if (out) {
          const a = t - C.outAt;
          for (let j = 0; j < Math.min(12, a * 9); j++) {
            put(g, Math.round(C.x + Math.sin(j * 0.5 - a * 4 + C.ph) * 2), Math.round(by - j), j % 2 ? NEB.ring[2] : NEB.ring[1]);
          }
          continue;
        }
        const lean = dragging ? clamp((C.x - mx) * 0.14, -2, 2) : Math.sin(t * 2.8 + C.ph) * 0.6;
        spark(g, C.x + 1, by - 2, SP4, NEB.flame[0], 0.4);
        const F = FLAME[Math.floor(t * 5 + C.ph * 2) & 1];
        for (let r = 0; r < F.length; r++) {
          const dx = Math.round(lean * (F.length - 1 - r) / (F.length - 1));
          for (let q = 0; q < 4; q++) {
            const ch = F[r][q];
            if (ch !== '.') put(g, C.x - 1 + q + dx, by - F.length + 1 + r, ch === 'a' ? NEB.flame[0] : ch === 'b' ? NEB.flame[1] : NEB.flame[2]);
          }
        }
      }
      // Periodic ambient shooting star + interactive wish sparks
      const stP = wrap(t * 0.45 + seed, 3.2);
      if (stP < 0.7) {
        const sx = Math.round(4 + stP * 58), sy = Math.round(4 + stP * 14);
        for (let q = 0; q < 5; q++) put(g, sx - q, sy - (q >> 1), q === 0 ? hx('#ffffff') : NEB.star);
      }
      for (let i = wishes.length - 1; i >= 0; i--) {
        const w = wishes[i], a = t - w.t0;
        if (a > 1.4 || a < 0) { wishes.splice(i, 1); continue; }
        const wx = Math.round(w.x + w.vx * a), wy = Math.round(w.y + w.vy * a + 4 * a * a);
        put(g, wx, wy, a < 0.4 ? hx('#ffffff') : w.c);
        put(g, wx - Math.sign(w.vx), wy + 1, NEB.ring[1]);
      }
      if (dragging) spark(g, Math.round(mx), Math.round(my), SP4, NEB.flame[1], 0.45);
    };
  }

  // ---- Legendary 2: Exo-Dome Cake (Futuristic · Exo-Planet Colony Dome) ----
  function makeExoDomeCake(g, leg) {
    const { n, d } = g, LR = leg.R;
    const worldK = LR.pick(['Crimson Mars', 'Amethyst Titan', 'Teal Kepler']);
    const domeK = LR.pick(['Geodesic Hex', 'Twin Ribbed', 'Orbital Pod']);
    const coreK = LR.pick(['Hydro-Frost', 'Plasma Tier', 'Cryo-Crystal']);
    T(g, 'Edition', 'Legendary · ' + leg.name);
    T(g, 'World', worldK);
    T(g, 'Dome', domeK);
    T(g, 'Core', coreK);
    T(g, 'Atmosphere', 'Pressurized');

    const WLD = {
      'Crimson Mars': {
        sky: pal(['#0c081c', '#241030', '#5c1e3e', '#b64438', '#f29448']),
        ridge: pal(['#2c1222', '#4c1e2e', '#7c3438']),
        moon1: pal(['#563244', '#b4746a', '#f8d8b4']),
        moon2: pal(['#8c6c78', '#ffecc8']),
        cond: pal(['#0c5274', '#22b8e8', '#7af4ff', '#e4ffff']),
        flame: [hx('#24b8ff'), hx('#8ef6ff'), hx('#ffffff')],
        halo: hx('#2cd6ff'),
        hull: pal(['#161e2e', '#2e3e58', '#5c7494', '#a4bcd4', '#e4f0fa']),
        cake: pal(['#26344c', '#587294', '#a8c2dc', '#e8f4fc']),
      },
      'Amethyst Titan': {
        sky: pal(['#090822', '#1d1244', '#4a2074', '#983c86', '#ee8878']),
        ridge: pal(['#1d1034', '#381e58', '#68387c']),
        moon1: pal(['#443266', '#9a7ec2', '#f4dcff']),
        moon2: pal(['#987266', '#ffe49e']),
        cond: pal(['#0e5c54', '#24d4aa', '#84ffe0', '#eafff8']),
        flame: [hx('#24e8b4'), hx('#92ffde'), hx('#ffffff')],
        halo: hx('#36f0c4'),
        hull: pal(['#16162c', '#303256', '#606694', '#a8b0d8', '#e6ecfa']),
        cake: pal(['#2a284e', '#5e6298', '#aeb6e2', '#eef2ff']),
      },
      'Teal Kepler': {
        sky: pal(['#061022', '#0e2444', '#1e4a6c', '#448686', '#f0be6a']),
        ridge: pal(['#0e2030', '#1c3c4c', '#34666e']),
        moon1: pal(['#384e62', '#82aec2', '#e4f8ff']),
        moon2: pal(['#966634', '#ffdc86']),
        cond: pal(['#7a3c0c', '#e68c22', '#ffd258', '#fff8d4']),
        flame: [hx('#ff8c24'), hx('#ffd85c'), hx('#fffce6')],
        halo: hx('#ffa832'),
        hull: pal(['#121e2c', '#283e54', '#507290', '#96b8d0', '#dff0f8']),
        cake: pal(['#1e364c', '#4a7290', '#96bed6', '#e4f6fc']),
      },
    }[worldK];

    const seed = LR.int(1, 999), cx = 25, ink = hx('#0c0e1c');
    const moonSide = LR.sign();

    // Precompute alien sunset sky, twin moons, craggy horizon, colony beacons & dome shell
    const bg = K.layer(n);
    const stars = [];
    for (let y = 0; y < 36; y++) {
      const u = clamp(y / 33, 0, 0.999) * (WLD.sky.length - 0.01);
      const b = u | 0;
      for (let x = 0; x < n; x++) {
        const c = WLD.sky[(u - b > 0.62 && X.dith4(x, y) < (u - b - 0.62) * 2.6) ? Math.min(WLD.sky.length - 1, b + 1) : b];
        bg.d[y * n + x] = c;
      }
    }
    for (let k = 0; k < 22; k++) stars.push({ x: LR.int(2, n - 3), y: LR.int(2, 18), ph: LR.range(0, TAU) });

    // Twin alien moons framed cleanly in the open upper alien sky!
    const m1x = cx + moonSide * 17, m1y = 7;
    K.ell(bg, m1x, m1y, 4.2, 4.2, (x, y, nx, ny) => {
      const l = -nx * moonSide * 0.45 + ny * 0.65;
      if (l > 0.32) return WLD.moon1[2];
      if (l > -0.18) return (K.hash(x, y, seed) < 0.25) ? WLD.moon1[0] : WLD.moon1[1];
      return WLD.moon1[0];
    });
    if (worldK === 'Amethyst Titan' || worldK === 'Crimson Mars') {
      for (let a = -6; a <= 6; a++) {
        const rx = Math.round(m1x + a), ry = Math.round(m1y + a * 0.25 + 1);
        if (Math.abs(a) > 3 || a * 0.25 + 1 > 0.5) put(bg, rx, ry, WLD.moon1[2]);
      }
    }
    const m2x = cx - moonSide * 18, m2y = 9;
    K.ell(bg, m2x, m2y, 2.3, 2.3, (x, y, nx, ny) => (nx * moonSide + ny) > -0.1 ? WLD.moon2[1] : WLD.moon2[0]);

    // Craggy exo-planet horizon & distant colony spires
    for (let x = 0; x < n; x++) {
      const h = Math.round(3 + Math.sin(x * 0.19 + seed) * 2.5 + Math.cos(x * 0.43 + seed * 2) * 1.6);
      const yTop = 34 - Math.max(1, h);
      for (let y = yTop; y < 35; y++) bg.d[y * n + x] = y === yTop ? WLD.ridge[2] : y < yTop + 2 ? WLD.ridge[1] : WLD.ridge[0];
    }
    // Tiny distant colony domes/antennas on horizon
    for (const bx of [6, 43]) {
      rect(bg, bx, 28, 1, 5, WLD.hull[2]);
      put(bg, bx, 27, WLD.cond[2]);
    }

    // Pressurized colony dome glass arc & structural struts (sleek translucent rim, never blocks twin moons!)
    for (let y = 0; y < 36; y++) for (let x = 0; x < n; x++) {
      const dx = (x - cx) / 21.8, dy = (y - 33) / 28.5;
      const r2 = dx * dx + dy * dy;
      if (domeK === 'Orbital Pod') {
        const oct = Math.max(Math.abs(x - cx), Math.abs(y - 24) * 1.05, (Math.abs(x - cx) + Math.abs(y - 24)) * 0.72);
        if (oct > 23.6) {
          bg.d[y * n + x] = ((x + y) & 3) === 0 ? WLD.hull[1] : WLD.hull[0];
        } else if (oct > 22.3) {
          bg.d[y * n + x] = y < 18 ? WLD.hull[3] : WLD.hull[2];
        } else if (oct > 21.3 && y < 33) {
          bg.d[y * n + x] = WLD.cond[1];
        }
      } else {
        if (r2 > 0.96 && r2 < 1.04) {
          bg.d[y * n + x] = y < 14 ? addc(bg.d[y * n + x], WLD.hull[4], 0.55) : WLD.hull[2];
        } else if (r2 > 0.87 && r2 <= 0.96 && x < cx - 3 && y < 17) {
          bg.d[y * n + x] = addc(bg.d[y * n + x], WLD.hull[4], 0.25); // crisp curved glass glint
        }
        if (domeK === 'Geodesic Hex' && r2 < 0.96 && r2 > 0.54) {
          const hx1 = wrap(x + (y >> 1), 8) === 0, hx2 = wrap(x - (y >> 1) + 50, 8) === 0, hy1 = wrap(y, 7) === 0;
          if ((hx1 && hy1) || (hx2 && hy1)) bg.d[y * n + x] = addc(bg.d[y * n + x], WLD.cond[2], 0.32);
          else if ((hx1 || hx2) && ((x + y) & 1)) bg.d[y * n + x] = addc(bg.d[y * n + x], WLD.hull[3], 0.14);
        }
        if (domeK === 'Twin Ribbed' && r2 < 0.97) {
          const rib = Math.abs(Math.abs(x - cx) - (12.5 + (y - 8) * 0.24));
          if (rib < 0.95) bg.d[y * n + x] = rib < 0.45 ? WLD.hull[3] : WLD.hull[1];
          if (rib < 0.5 && wrap(y, 6) === 2) bg.d[y * n + x] = WLD.cond[2];
        }
      }
    }

    // Pressurized metallic habitat deck + recessed energy conduit channels
    for (let y = 35; y < n; y++) for (let x = 0; x < n; x++) {
      let c = y === 35 ? WLD.hull[3] : y === 36 ? WLD.hull[2] : (y < 41 ? WLD.hull[1] : WLD.hull[0]);
      if (y > 37 && wrap(x - cx + 50, 8) === 0) c = WLD.hull[0];
      if (y === 41 || y === 42) {
        c = Math.abs(x - cx) > 10 ? (y === 41 ? WLD.cond[0] : WLD.cond[1]) : WLD.hull[2];
      }
      bg.d[y * n + x] = c;
    }
    // Flanking energy conduit pylons on deck edges
    const pyl = K.layer(n);
    for (const sx of [5, 44]) {
      const dir = sx < cx ? 1 : -1;
      rect(pyl, sx - 2, 27, 5, 11, WLD.hull[1]);
      rect(pyl, sx - 2 + (dir > 0 ? 3 : 0), 27, 2, 11, WLD.hull[2]);
      rect(pyl, sx - 1, 25, 3, 2, WLD.hull[3]);
      rect(pyl, sx, 29, 1, 7, WLD.cond[2]);
      put(pyl, sx, 24, WLD.cond[3]);
    }
    K.commit(bg, pyl, ink);

    // Precompute Exo-Dome futuristic cake + pedestal
    const cakeL = K.layer(n), ly = K.layer(n);
    const TIERS = coreK === 'Hydro-Frost'
      ? [{ rx: 14, ry: 3.5, top: 27, bot: 34 }, { rx: 9.2, ry: 2.4, top: 18, bot: 26 }]
      : coreK === 'Cryo-Crystal'
        ? [{ rx: 12.5, ry: 3.4, top: 21, bot: 29 }]
        : [{ rx: 14, ry: 3.8, top: 23, bot: 31 }];
    const TOP = TIERS[TIERS.length - 1];

    // Docking pad / Anti-grav thruster base
    if (coreK === 'Plasma Tier') {
      K.ell(ly, cx, 39, 13, 3.2, (x, y, nx) => nx < 0 ? WLD.hull[3] : WLD.hull[1]);
      K.ell(ly, cx, 38, 9, 2.0, WLD.cond[2]);
      K.ell(ly, cx, 38, 5, 1.1, WLD.cond[3]);
    } else if (coreK === 'Cryo-Crystal') {
      K.ell(ly, cx, 39, 10, 2.8, (x, y, nx) => nx < 0 ? WLD.hull[3] : WLD.hull[1]);
      rect(ly, cx - 3, 31, 6, 8, WLD.hull[2]);
      rect(ly, cx - 1, 31, 2, 8, WLD.cond[2]);
      K.ell(ly, cx, 31, 14.5, 3.6, (x, y, nx) => nx < 0 ? WLD.hull[4] : WLD.hull[2]);
    } else {
      K.ell(ly, cx, 36.5, 16, 4.2, (x, y, nx, ny) => ny > 0.45 ? WLD.cond[1] : nx < 0 ? WLD.hull[4] : WLD.hull[2]);
    }

    TIERS.forEach((Tr, ti) => {
      const { rx, ry, top, bot } = Tr;
      for (let x = Math.round(cx - rx); x < Math.round(cx + rx); x++) {
        const u = (x + 0.5 - cx) / rx, e = ry * Math.sqrt(Math.max(0, 1 - u * u));
        const y0 = Math.round(top + e), y1 = Math.round(bot + e);
        const ym = y1 - y0;
        for (let y = y0; y < y1; y++) {
          let c = Math.abs(u) > 0.78 ? WLD.cake[0] : u < -0.15 ? WLD.cake[3] : u < 0.4 ? WLD.cake[2] : WLD.cake[1];
          if (y === y0 + 2 && coreK !== 'Cryo-Crystal') c = WLD.cond[2];
          if (coreK === 'Cryo-Crystal' && wrap(x - cx + 50, 4) === 0 && y > y0 + 1 && y < y1 - 1) c = WLD.cond[2];
          if (y === y1 - 1) c = (x & 1) ? WLD.cond[3] : WLD.hull[2];
          if (coreK === 'Hydro-Frost' && y < y0 + 2 + ((x & 3) === 0 ? 2 : 0)) c = WLD.cake[3];
          if (ym > 5 && y === y0 + Math.floor(ym * 0.6) && Math.abs(u) < 0.65 && ((x + ti) & 3) === 0) c = WLD.cond[3];
          put(ly, x, y, c);
        }
        put(ly, x, y0, (x & 1) ? WLD.cond[3] : WLD.cake[3]);
      }
      K.ell(ly, cx, top, rx, ry, (x, y, nx, ny) => {
        if (Math.hypot(nx, ny) > 0.72 && Math.hypot(nx, ny) < 0.86) return WLD.cond[2];
        return nx < -0.15 ? WLD.cake[2] : WLD.cake[1];
      });
    });
    K.commit(cakeL, ly, ink);

    const N = coreK === 'Hydro-Frost' ? 4 : 5;
    const sp = Math.min(4.6, (2 * TOP.rx - 6) / Math.max(1, N - 1));
    const candles = [];
    for (let k = 0; k < N; k++) {
      const x = Math.round(cx + (k - (N - 1) / 2) * sp - 1);
      const base = Math.round(TOP.top + ((k & 1) ? -1 : 1));
      const h = 5 + (k % 2);
      candles.push({ k, x, base, h, ph: LR.range(0, TAU), outAt: -99 });
      for (let y = base - h; y < base; y++) {
        put(cakeL, x, y, WLD.hull[4]);
        put(cakeL, x + 1, y, y === base - h + 1 ? WLD.cond[2] : WLD.hull[2]);
      }
      put(cakeL, x, base - h - 1, WLD.cond[3]);
    }

    const sparks = [];
    let sCtr = 0, shieldT = -99, boost = 0;

    return (t) => {
      for (const tp of g.input.taps()) {
        const tx = tp.x * n, ty = tp.y * n;
        sCtr++;
        let hit = null, bd = 9;
        for (const C of candles) { const dd = Math.hypot(C.x + 1 - tx, C.base - C.h - ty); if (dd < bd) { bd = dd; hit = C; } }
        if (hit) {
          hit.outAt = (t - hit.outAt < 3.5) ? -99 : t;
          for (let k = 0; k < 7; k++) sparks.push({ x: hit.x + 1, y: hit.base - hit.h - 2, vx: (K.hash(sCtr, k, seed) - 0.5) * 16, vy: -8 - K.hash(sCtr, k + 7, seed) * 8, t0: t, c: k & 1 ? WLD.cond[3] : WLD.flame[0] });
        } else {
          shieldT = t;
          boost = 2.5;
          for (let k = 0; k < 10; k++) sparks.push({ x: tx, y: ty, vx: (K.hash(sCtr, k, seed) - 0.5) * 20, vy: -8 - K.hash(sCtr, k + 10, seed) * 10, t0: t, c: k % 3 === 0 ? WLD.cond[3] : WLD.cond[2] });
        }
      }
      const dragging = g.input.down && g.input.inside;
      const mx = g.input.x * n, my = g.input.y * n;
      if (dragging) {
        boost = Math.min(3.0, boost + 0.25);
        if ((t * 14 | 0) % 2 === 0) {
          sCtr++;
          sparks.push({ x: mx, y: my, vx: (K.hash(sCtr, 1, seed) - 0.5) * 8, vy: -5 - K.hash(sCtr, 2, seed) * 5, t0: t, c: WLD.cond[2] });
        }
      } else {
        boost = Math.max(0, boost - 0.08);
      }

      d.set(bg.d);
      // Alien twinkling stars + drifting distant shuttle light
      for (const s of stars) if (Math.sin(t * 2.8 + s.ph) > 0.15) put(g, s.x, s.y, WLD.moon2[1]);
      const shX = Math.round(wrap(t * 5.5 + seed, n + 14) - 7);
      const shY = Math.round(14 + Math.sin(t * 0.9 + seed) * 2);
      if (shX > 4 && shX < n - 4 && Math.hypot((shX - cx) / 22, (shY - 30) / 27) < 0.92) {
        put(g, shX, shY, WLD.cond[3]);
        put(g, shX - 1, shY, WLD.cond[1]);
      }

      // Animated energy conduit pulses racing into the cake pedestal!
      const spd = 1 + boost;
      for (let q = 0; q < 2; q++) {
        const px = Math.round(wrap(t * 14 * spd + q * 8, 15));
        rect(g, px, 41, 3, 2, WLD.cond[3]);
        rect(g, n - 3 - px, 41, 3, 2, WLD.cond[3]);
      }
      // Pylon status beacons
      const bOn = ((t * 3 | 0) & 1) === 0;
      if (bOn) { spark(g, 5, 24, SP4, WLD.cond[2], 0.45); spark(g, 44, 24, SP4, WLD.cond[2], 0.45); }

      // Anti-grav hover bob for Plasma Tier, grounded for others
      const bobY = coreK === 'Plasma Tier' ? Math.round(Math.sin(t * 3.0) * 1.0) : 0;
      if (coreK === 'Plasma Tier') spark(g, cx, 38, SP6, WLD.cond[1], 0.45 + Math.sin(t * 6) * 0.12);
      for (let y = 0; y < n; y++) {
        const sy = y - bobY;
        if (sy < 0 || sy >= n) continue;
        const dstR = y * n, srcR = sy * n;
        for (let x = 0; x < n; x++) {
          const px = cakeL.d[srcR + x];
          if (px) d[dstR + x] = px;
        }
      }

      // Plasma flames + additive halo
      let litN = 0;
      for (const C of candles) if (!(t >= C.outAt && t < C.outAt + 3.5)) litN++;
      spark(g, cx, TOP.top - 5 + bobY, HALO14, WLD.halo, 0.28 * (litN / N));
      for (const C of candles) {
        const by = C.base - C.h - 1 + bobY;
        if (t >= C.outAt && t < C.outAt + 3.5) {
          const a = t - C.outAt;
          for (let j = 0; j < Math.min(11, a * 9); j++) {
            put(g, Math.round(C.x + Math.sin(j * 0.5 - a * 4 + C.ph) * 1.8), Math.round(by - j), j & 1 ? WLD.cond[3] : WLD.cond[1]);
          }
          continue;
        }
        const lean = dragging ? clamp((C.x - mx) * 0.14, -2, 2) : Math.sin(t * 3.2 + C.ph) * 0.5;
        spark(g, C.x + 1, by - 2, SP4, WLD.flame[0], 0.42);
        const F = FLAME[Math.floor(t * 6 + C.ph * 2) & 1];
        for (let r = 0; r < F.length; r++) {
          const dx = Math.round(lean * (F.length - 1 - r) / (F.length - 1));
          for (let q = 0; q < 4; q++) {
            const ch = F[r][q];
            if (ch !== '.') put(g, C.x - 1 + q + dx, by - F.length + 1 + r, ch === 'a' ? WLD.flame[0] : ch === 'b' ? WLD.flame[1] : WLD.flame[2]);
          }
        }
      }

      // Tap electromagnetic dome shield ripple!
      const sa = t - shieldT;
      if (sa >= 0 && sa < 0.85) {
        const rad = 5 + sa * 28;
        for (let a = 0; a < 36; a++) {
          const th = (a / 36) * TAU;
          const rx = Math.round(cx + Math.cos(th) * rad), ry = Math.round(24 + Math.sin(th) * rad * 0.85);
          if (rx >= 1 && rx < n - 1 && ry >= 1 && ry < 36) d[ry * n + rx] = addc(d[ry * n + rx], WLD.cond[2], 0.75 * (1 - sa / 0.85));
        }
      }

      // Interactive plasma sparks
      for (let i = sparks.length - 1; i >= 0; i--) {
        const p = sparks[i], a = t - p.t0;
        if (a > 1.2 || a < 0) { sparks.splice(i, 1); continue; }
        const px = Math.round(p.x + p.vx * a), py = Math.round(p.y + p.vy * a + 5 * a * a);
        put(g, px, py, a < 0.35 ? hx('#ffffff') : p.c);
      }
      if (dragging) spark(g, Math.round(mx), Math.round(my), SP4, WLD.cond[2], 0.45);
    };
  }

  // ---- Legendary 3: Vector-Scan Cake (Tron-like · Holo-Vector HUD) ----
  function makeVectorScanCake(g, leg) {
    const { n, d } = g, LR = leg.R;
    const protoK = LR.pick(['Cobalt & Gold', 'Ion Cyan & Amber', 'Indigo & Solar']);
    const gridK = LR.pick(['Horizon Floor', 'Target Reticle', 'Circuit Bus']);
    const chasK = LR.pick(['Dual-Tier Wire', 'Holo-Prism', 'Pedestal Core']);
    T(g, 'Edition', 'Legendary · ' + leg.name);
    T(g, 'Protocol', protoK);
    T(g, 'Grid', gridK);
    T(g, 'Chassis', chasK);
    T(g, 'Telemetry', 'Locked');

    const PRO = {
      'Cobalt & Gold': {
        void0: hx('#050818'), void1: hx('#091028'), grid: hx('#102654'), gridHi: hx('#1c4688'),
        wire0: hx('#1464b8'), wire1: hx('#28c8ff'), wire2: hx('#9ef4ff'),
        gold0: hx('#9c6210'), gold1: hx('#ffb828'), gold2: hx('#fff29e'),
        glowB: hx('#24b4ff'), glowG: hx('#ffae22'),
      },
      'Ion Cyan & Amber': {
        void0: hx('#040c18'), void1: hx('#081628'), grid: hx('#0c304c'), gridHi: hx('#16587e'),
        wire0: hx('#107a9c'), wire1: hx('#1ef0ff'), wire2: hx('#c0ffff'),
        gold0: hx('#a84e10'), gold1: hx('#ff9c24'), gold2: hx('#ffea8c'),
        glowB: hx('#1ae4ff'), glowG: hx('#ff9420'),
      },
      'Indigo & Solar': {
        void0: hx('#07071c'), void1: hx('#0e0f30'), grid: hx('#1b1f5a'), gridHi: hx('#303a96'),
        wire0: hx('#2a58c8'), wire1: hx('#4caeff'), wire2: hx('#b8e6ff'),
        gold0: hx('#a87212'), gold1: hx('#ffc838'), gold2: hx('#fff8bc'),
        glowB: hx('#449cff'), glowG: hx('#ffc02c'),
      },
    }[protoK];

    const seed = LR.int(1, 999), cx = 25;

    // Precompute dark cyber void + HUD brackets + background Tron grid/reticle/circuit
    const bg = K.layer(n);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      bg.d[y * n + x] = (y & 1) ? PRO.void0 : PRO.void1;
    }

    if (gridK === 'Horizon Floor') {
      // Receding perspective Tron laser floor from y=32..49
      line(bg, 0, 32, n - 1, 32, PRO.wire0);
      for (const gy of [34, 37, 41, 46]) line(bg, 0, gy, n - 1, gy, PRO.gridHi);
      for (let k = -4; k <= 4; k++) {
        line(bg, cx + k * 4, 32, Math.round(cx + k * 14), n - 1, k === 0 ? PRO.wire0 : PRO.grid);
      }
      // Subtle upper vertical HUD grid ticks
      for (let x = 5; x < n; x += 10) for (let y = 4; y < 31; y += 6) put(bg, x, y, PRO.grid);
    } else if (gridK === 'Target Reticle') {
      // Concentric radar rings & compass ticks centered on cake
      for (const rr of [11, 18, 24]) {
        for (let a = 0; a < 96; a++) {
          const th = (a / 96) * TAU;
          if ((a & 3) === 0) continue;
          put(bg, Math.round(cx + Math.cos(th) * rr), Math.round(25 + Math.sin(th) * rr), rr === 18 ? PRO.gridHi : PRO.grid);
        }
      }
      // Diagonal lock needles
      for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
        line(bg, cx + dx * 15, 25 + dy * 15, cx + dx * 21, 25 + dy * 21, PRO.gold0);
      }
    } else { // Circuit Bus
      const traces = [
        [2, 12, 11, 12, 11, 22], [47, 12, 39, 12, 39, 22],
        [2, 38, 12, 38, 16, 34], [47, 38, 38, 38, 34, 34],
        [6, 46, 17, 46, 20, 40], [43, 46, 33, 46, 30, 40],
      ];
      for (const [x0, y0, x1, y1, x2, y2] of traces) {
        line(bg, x0, y0, x1, y1, PRO.gridHi);
        line(bg, x1, y1, x2, y2, PRO.gridHi);
        rect(bg, x0 - 1, y0 - 1, 2, 2, PRO.gold0);
      }
    }

    // Corner HUD targeting brackets & calibrated ruler ticks
    const drawCorner = (x0, y0, dx, dy) => {
      line(bg, x0, y0, x0 + dx * 5, y0, PRO.gold1);
      line(bg, x0, y0, x0, y0 + dy * 5, PRO.gold1);
      put(bg, x0, y0, PRO.gold2);
    };
    drawCorner(2, 2, 1, 1); drawCorner(n - 3, 2, -1, 1);
    drawCorner(2, n - 3, 1, -1); drawCorner(n - 3, n - 3, -1, -1);
    for (let x = 11; x <= 39; x += 4) put(bg, x, 2, x === cx ? PRO.gold2 : PRO.wire0);
    for (let y = 11; y <= 39; y += 4) { put(bg, 2, y, PRO.wire0); put(bg, n - 3, y, PRO.wire0); }

    // Precompute crisp glowing Holo-Vector Wireframe Cake mask (0=none, 1=dim back, 2=blue wire, 3=gold wire, 4=hot node)
    const wire = new Uint8Array(n * n);
    const setW = (x, y, v) => {
      x = Math.round(x); y = Math.round(y);
      if (x >= 1 && x < n - 1 && y >= 1 && y < n - 1 && v > wire[y * n + x]) wire[y * n + x] = v;
    };
    const wireEll = (ecx, ecy, rx, ry, frontV, backV) => {
      for (let a = 0; a < 96; a++) {
        const th = (a / 96) * TAU, sy = Math.sin(th);
        const px = ecx + Math.cos(th) * rx, py = ecy + sy * ry;
        if (sy < 0 && (a & 1)) continue; // dashed back-face depth line!
        setW(px, py, sy >= 0 ? frontV : backV);
      }
    };

    const TIERS = chasK === 'Dual-Tier Wire'
      ? [{ rx: 14, ry: 3.8, top: 27, bot: 35 }, { rx: 9.2, ry: 2.5, top: 18, bot: 26 }]
      : chasK === 'Pedestal Core'
        ? [{ rx: 13, ry: 3.6, top: 20, bot: 29 }]
        : [{ rx: 15, ry: 4.2, top: 23, bot: 33 }];
    const TOP = TIERS[TIERS.length - 1];

    // Holographic base ring / pedestal
    if (chasK === 'Pedestal Core') {
      wireEll(cx, 31, 15, 4.0, 2, 1);
      for (let y = 33; y <= 39; y++) { setW(cx - 3, y, 2); setW(cx + 3, y, 2); if (y & 1) setW(cx, y, 3); }
      wireEll(cx, 41, 10, 2.8, 3, 1);
      wireEll(cx, 43, 14, 3.6, 2, 1);
    } else {
      wireEll(cx, 37, 17, 4.6, 2, 1);
      wireEll(cx, 39, 12, 3.0, 3, 1);
    }

    // Wireframe cake tiers with electric blue contours + gold piping wave & rib nodes
    TIERS.forEach((Tr) => {
      const { rx, ry, top, bot } = Tr;
      wireEll(cx, top, rx, ry, 2, 1);
      wireEll(cx, bot, rx, ry, 2, 1);
      // Outer left/right edges + vertical structural wireframe ribs
      for (const u of [-1, -0.58, 0, 0.58, 1]) {
        const x = Math.round(cx + u * rx), e = ry * Math.sqrt(Math.max(0, 1 - u * u));
        const y0 = Math.round(top + e), y1 = Math.round(bot + e);
        for (let y = y0; y <= y1; y++) setW(x, y, Math.abs(u) > 0.9 ? 2 : (y & 1 ? 2 : 1));
        setW(x, y0, 4); setW(x, y1, 4);
      }
      // Gold holographic icing wave across front face!
      for (let x = Math.round(cx - rx + 1); x <= Math.round(cx + rx - 1); x++) {
        const u = (x - cx) / rx, e = ry * Math.sqrt(Math.max(0, 1 - u * u));
        const wy = top + e + 2.2 + Math.sin((x - cx) * 0.9) * 1.4;
        setW(x, wy, 3);
      }
      // Internal gold triangulation lattice for Holo-Prism
      if (chasK === 'Holo-Prism') {
        for (let k = -1; k <= 1; k++) {
          const x0 = cx + k * 7, x1 = cx + (k + 0.5) * 7;
          for (let q = 0; q <= 8; q++) {
            const f = q / 8;
            setW(x0 + (x1 - x0) * f, top + 3 + (bot - top - 3) * f, 3);
          }
        }
      }
    });

    const N = chasK === 'Dual-Tier Wire' ? 4 : 5;
    const sp = Math.min(4.6, (2 * TOP.rx - 6) / Math.max(1, N - 1));
    const candles = [];
    for (let k = 0; k < N; k++) {
      const x = Math.round(cx + (k - (N - 1) / 2) * sp - 1);
      const base = Math.round(TOP.top + ((k & 1) ? -1 : 1));
      const h = 6;
      candles.push({ k, x, base, h, ph: LR.range(0, TAU), outAt: -99 });
      for (let y = base - h; y < base; y++) {
        setW(x, y, 2); setW(x + 1, y, y === base - h ? 4 : 1);
      }
    }

    const pings = [], sparks = [];
    let pCtr = 0, scanOff = 0;

    return (t) => {
      for (const tp of g.input.taps()) {
        const tx = tp.x * n, ty = tp.y * n;
        pCtr++;
        pings.push({ x: tx, y: ty, t0: t });
        let hit = null, bd = 9;
        for (const C of candles) { const dd = Math.hypot(C.x + 1 - tx, C.base - C.h - ty); if (dd < bd) { bd = dd; hit = C; } }
        if (hit) {
          hit.outAt = (t - hit.outAt < 3.5) ? -99 : t;
        } else {
          scanOff = -t; // immediately trigger fresh scan sweep from top!
        }
        for (let k = 0; k < 8; k++) sparks.push({ x: tx, y: ty, vx: (K.hash(pCtr, k, seed) - 0.5) * 18, vy: (K.hash(pCtr, k + 8, seed) - 0.5) * 18, t0: t, c: k & 1 ? PRO.gold2 : PRO.wire2 });
      }
      const dragging = g.input.down && g.input.inside;
      const mx = g.input.x * n, my = g.input.y * n;
      if (dragging) {
        pCtr++;
        sparks.push({ x: mx, y: my, vx: (K.hash(pCtr, 1, seed) - 0.5) * 5, vy: -2 - K.hash(pCtr, 2, seed) * 3, t0: t, c: (pCtr & 1) ? PRO.gold1 : PRO.wire1 });
      }

      d.set(bg.d);
      // Animated background data packets along grid/circuits
      if (gridK === 'Horizon Floor') {
        const pz = wrap(t * 0.9, 1);
        const py = Math.round(32 + pz * pz * 17);
        for (const k of [-2, 0, 2]) {
          const px = Math.round(cx + k * (4 + pz * pz * 10));
          put(g, px, py, PRO.gold1);
        }
      } else if (gridK === 'Circuit Bus') {
        const pulse = Math.round(wrap(t * 14, 16));
        put(g, 2 + Math.min(9, pulse), 12, PRO.gold2);
        put(g, 47 - Math.min(9, pulse), 12, PRO.gold2);
        put(g, 2 + Math.min(10, pulse), 38, PRO.wire2);
        put(g, 47 - Math.min(10, pulse), 38, PRO.wire2);
      }

      // Live luminous horizontal scan sweep bar!
      const scanY = wrap((t + scanOff) * 14 + 21, n + 10) - 5;
      const syi = Math.round(scanY);
      if (syi >= 3 && syi < n - 3) {
        for (let x = 4; x < n - 4; x++) {
          const idx = syi * n + x;
          d[idx] = addc(d[idx], PRO.glowB, 0.36);
          if (syi > 3) d[(syi - 1) * n + x] = addc(d[(syi - 1) * n + x], PRO.glowB, 0.14);
        }
        // Gold scanline tracker ticks on left & right HUD margins
        put(g, 3, syi, PRO.gold2); put(g, 4, syi, PRO.gold1);
        put(g, n - 4, syi, PRO.gold2); put(g, n - 5, syi, PRO.gold1);
      }

      // Render holo-vector wireframe cake (flares bright when scan bar sweeps over it!)
      for (let y = 1; y < n - 1; y++) {
        const scanBoost = Math.max(0, 1 - Math.abs(y - scanY) / 3.8);
        const rowOff = y * n;
        for (let x = 1; x < n - 1; x++) {
          const wv = wire[rowOff + x];
          if (!wv) continue;
          let c = wv === 1 ? PRO.wire0 : wv === 2 ? PRO.wire1 : wv === 3 ? PRO.gold1 : PRO.wire2;
          if (scanBoost > 0.1) c = addc(c, wv === 3 ? PRO.gold2 : PRO.wire2, scanBoost * 0.82);
          d[rowOff + x] = c;
        }
      }

      // Crisp holographic core bloom & glowing vector flames (tight bloom so dark void stays razor-clean!)
      let litN = 0;
      for (const C of candles) if (!(t >= C.outAt && t < C.outAt + 3.5)) litN++;
      spark(g, cx, 36, HALO10, PRO.glowB, 0.22);

      for (const C of candles) {
        const by = C.base - C.h - 1;
        if (t >= C.outAt && t < C.outAt + 3.5) {
          const a = t - C.outAt;
          for (let j = 0; j < Math.min(10, a * 9); j += 2) {
            put(g, Math.round(C.x + Math.sin(j + t * 5 + C.ph)), Math.round(by - j), PRO.wire2);
          }
          continue;
        }
        const lean = dragging ? clamp((C.x - mx) * 0.14, -2, 2) : Math.sin(t * 3.5 + C.ph) * 0.4;
        const flk = ((t * 8 + C.k) | 0) & 1;
        spark(g, C.x + 1, by - 2, SP4, PRO.glowG, 0.34);
        // Crisp holographic diamond-vector flame
        const lx = Math.round(C.x + lean);
        put(g, C.x, by, PRO.gold1); put(g, C.x + 1, by, PRO.gold1);
        put(g, lx - 1, by - 2, PRO.gold1); put(g, lx + 2, by - 2, PRO.gold1);
        put(g, lx, by - 2, PRO.gold2); put(g, lx + 1, by - 2, hx('#ffffff'));
        put(g, lx, by - 1, PRO.gold2); put(g, lx + 1, by - 1, PRO.gold1);
        put(g, lx, by - 3, PRO.gold2); put(g, lx + 1, by - 3, PRO.wire2);
        put(g, lx + flk, by - 4, PRO.wire2);
      }

      // Live bottom telemetry waveform & target-lock pulse pips
      for (let k = 0; k < 5; k++) {
        const bh = 1 + Math.floor((Math.sin(t * 4.5 + k * 1.4) * 0.5 + 0.5) * 3.5);
        for (let r = 0; r < bh; r++) put(g, 5 + k * 2, n - 4 - r, k === 2 ? PRO.gold1 : PRO.wire1);
      }
      const lockOn = ((t * 4 | 0) & 1) === 0;
      rect(g, n - 9, n - 5, 2, 2, lockOn ? PRO.gold2 : PRO.gold0);
      rect(g, n - 6, n - 5, 2, 2, PRO.wire1);

      // Expanding radar lock-on ping rings from taps
      for (let i = pings.length - 1; i >= 0; i--) {
        const pg = pings[i], a = t - pg.t0;
        if (a > 0.75 || a < 0) { pings.splice(i, 1); continue; }
        const rr = 2 + a * 22;
        for (let k = 0; k < 28; k++) {
          const th = (k / 28) * TAU;
          put(g, Math.round(pg.x + Math.cos(th) * rr), Math.round(pg.y + Math.sin(th) * rr), k & 1 ? PRO.gold2 : PRO.wire2);
        }
      }
      // Interactive drag targeting crosshair HUD
      if (dragging) {
        const rx = Math.round(mx), ry = Math.round(my);
        line(g, rx - 5, ry, rx - 2, ry, PRO.gold2); line(g, rx + 2, ry, rx + 5, ry, PRO.gold2);
        line(g, rx, ry - 5, rx, ry - 2, PRO.gold2); line(g, rx, ry + 2, rx, ry + 5, PRO.gold2);
        put(g, rx, ry, PRO.wire2);
        spark(g, rx, ry, SP4, PRO.glowG, 0.3);
      }
      for (let i = sparks.length - 1; i >= 0; i--) {
        const p = sparks[i], a = t - p.t0;
        if (a > 0.9 || a < 0) { sparks.splice(i, 1); continue; }
        put(g, Math.round(p.x + p.vx * a), Math.round(p.y + p.vy * a), p.c);
      }
    };
  }

  add({
    name: 'Birthday Cake', countTraits: ["Setting","Topper","Rare Find"], seed: 0, sizes: [50], fps: 12,
    interactive: 'Tap a candle to puff or relight it, tap the cake for a confetti pop, or drag across the flames to blow a gust of breath.',
    recipe: 'A birthday cake close up on a party table in its own lit room or dusk garden: flickering candles or sparklers on piped icing, party-hatted guests leaning in, then a big breath, curling smoke and confetti. Tap individual candles to snuff or relight them, or drag across the flames to blow a gust of breath.',
    make(R, U, g) {
      const leg = legOf(g, 'Birthday Cake', ['Cosmic Cake', 'Exo-Dome Cake', 'Vector-Scan Cake']);
      if (leg) {
        if (leg.id === 0) return makeCosmicCake(g, leg);
        if (leg.id === 1) return makeExoDomeCake(g, leg);
        return makeVectorScanCake(g, leg);
      }

      const { n, d } = g;
      const seed = R.int(1, 999);
      const cakeK = choose(R, g, 'Strawberry', [['Strawberry', 22], ['Chocolate', 22], ['Lemon', 18], ['Blueberry', 16], ['Funfetti', 12], ['Red Velvet', 10]]);
      const settingK = choose(R, g, 'Dining Room', [['Dining Room', 24], ['Parlor', 22], ['Garden Dusk', 20], ['Cozy Kitchen', 20], ['Starry Patio', 14]]);
      const formK = choose(R, g, 'Single Tier', [['Single Tier', 34], ['Two-Tier', 28], ['Pedestal', 22], ['Sheet Cake', 16]]);
      const topperK = choose(R, g, 'Candles', [['Candles', 36], ['Spiral Candles', 22], ['Sparklers', 18], ['Star Candles', 16], ['Fountain', 8]]);
      const hatK = choose(R, g, 'Stripes', HAT_PATTERNS);
      let N = g.home ? 5 : R.int(3, 6);
      if (formK === 'Two-Tier') N = Math.min(N, 4);
      if (topperK === 'Fountain') N = 3;
      const nBack = g.home ? 1 : R.int(0, 2);
      const blowDir = g.home ? 1 : R.sign();
      const nGift = g.home ? 1 : R.int(0, 2);
      const off = g.home ? 0 : R.range(0, 1.8), giftY = [R.int(40, 42), R.int(40, 42)];

      const rf = rareOf(g, 'Birthday Cake', 'Golden Star Topper', 'Party Puppy');
      const E = extraOf(g, 'Birthday Cake');
      const garlandK = g.home ? 'Classic' : wpick(E, [['Classic', 24], ['Paper Lanterns', 20], ['Rainbow Bunting', 20], ['Star Streamers', 18], ['Fairy Lights', 18]]);
      const tableK = g.home ? 'Gift Boxes' : wpick(E, [['Gift Boxes', 24], ['Party Cups', 20], ['Cupcakes', 20], ['Party Horns', 18], ['Bouquet Vase', 18]]);

      T(g, 'Edition', 'Standard');
      T(g, 'Cake', cakeK);
      T(g, 'Form', formK);
      T(g, 'Setting', settingK);
      T(g, 'Topper', topperK);
      T(g, 'Garland', garlandK);
      T(g, 'Tableware', tableK);
      T(g, 'Rare Find', rf.label);

      const CK = CAKES[cakeK], ST = SETTINGS[settingK], amb = hx(ST.amb), warm = hx('#ffb45a');
      const clothK = ST.cloth;
      const lit = c => mix(c, warm, 0.1), dk = c => mix(shade(c, 0.46), amb, 0.36);
      const ink = hx('#1a0c16'), cx = 25;
      const outdoor = settingK === 'Garden Dusk' || settingK === 'Starry Patio';

      // ---- geometry by Form (plenty of headroom for two-tier flames!)
      const TIERS = formK === 'Two-Tier'
        ? [{ rx: 15, ry: 3.6, top: 29, bot: 35 }, { rx: 9.5, ry: 2.4, top: 20, bot: 28 }]
        : formK === 'Pedestal'
          ? [{ rx: 12.5, ry: 3.5, top: 21, bot: 29 }]
          : formK === 'Sheet Cake'
            ? [{ rx: 16, ry: 3.2, top: 25, bot: 33, square: true }]
            : [{ rx: 14, ry: 4.0, top: 24, bot: 33 }];
      const TOP = TIERS[TIERS.length - 1];
      const sp = Math.min(4.8, (2 * TOP.rx - 7) / Math.max(1, N - 1));
      const cols = R.shuffle(PARTY.slice(0, 4));
      const candles = [];
      for (let k = 0; k < N; k++) {
        const back = (k % 2 === 0) !== (N % 2 === 0) ? 0 : 1;
        const x = Math.round(cx + (k - (N - 1) / 2) * sp - 1), u = (x + 1 - cx) / TOP.rx;
        const base = Math.round(TOP.top + (back ? -0.45 : 0.45) * TOP.ry * Math.sqrt(Math.max(0, 1 - u * u)) * 0.9);
        const h = topperK === 'Fountain' && k === 1 ? 7 : (formK === 'Two-Tier' ? 5 : R.int(5, 7));
        candles.push({ k, x, base, h, back, col: cols[k % cols.length], ph: R.range(0, TAU), userOut: -99, userLit: -99 });
      }
      const flameY = Math.round(candles.reduce((s, c) => s + c.base - c.h, 0) / N) - 3;

      // Guests: flanking + back row
      const guests = [];
      const sideX = [R.int(5, 7), R.int(43, 45)], sideY = [R.int(13, 15), R.int(12, 15)];
      for (let s = 0; s < 2; s++) guests.push({ fx: sideX[s], fy: sideY[s] - (formK === 'Two-Tier' ? 2 : 0), rx: 5, ry: 5.5, inner: s ? -1 : 1, blower: (s === 0) === (blowDir > 0), back: false });
      const backX = nBack === 1 ? [g.home ? 32 : R.pick([18, 32])] : nBack === 2 ? [16, 34] : [];
      for (const bx of backX) guests.unshift({ fx: bx + R.int(-1, 1), fy: R.int(5, 7) - (formK === 'Two-Tier' ? 1 : 0), rx: 4, ry: 4.5, inner: bx < cx ? 1 : -1, blower: false, back: true });
      for (const G of guests) { G.skin = hx(R.pick(SKINS)); G.hair = hx(R.pick(HAIRS)); G.shirt = hx(R.pick(SHIRTS)); G.hat = R.pick([0, 1, 2, 3]); G.tilt = R.int(-1, 1) - G.inner; G.blink = R.range(0, 5); }
      const crownGuest = !g.home && R.bool(0.35);

      const bgStars = [];
      if (outdoor) for (let k = 0; k < 18; k++) bgStars.push({ x: R.int(1, n - 2), y: R.int(1, 24), ph: R.range(0, TAU) });

      function scene(f) {
        const L = { n, d: new Uint32Array(n * n) }, ly = K.layer(n);
        const wall = hx(ST.wall), wall2 = hx(ST.wall2), trim = hx(ST.trim);
        const TY0 = formK === 'Two-Tier' ? 30 : 29;
        for (let y = 0; y < TY0; y++) {
          for (let x = 0; x < n; x++) {
            let c = wall;
            if (settingK === 'Dining Room') {
              c = (wrap(x, 6) < 2) ? wall2 : wall;
              if (y < 2) c = shade(wall, 0.85);
            } else if (settingK === 'Parlor') {
              c = y > 23 ? wall2 : wall;
              if (y === 23) c = trim;
              if (y > 24 && wrap(x, 8) === 0) c = shade(wall2, 0.85);
            } else if (settingK === 'Cozy Kitchen') {
              const tile = (wrap(x, 5) === 0 || wrap(y, 5) === 0);
              c = tile ? wall2 : wall;
              if (y === 9) c = shade(wall2, 0.72); // shelf rail
            } else if (settingK === 'Garden Dusk') {
              c = y < 14 ? wall2 : wall;
              if (y > 19 + Math.round(Math.sin(x * 0.4 + seed) * 1.4)) c = hx('#223c34'); // dusk garden hedge
            } else { // Starry Patio
              c = y < 16 ? wall2 : wall;
              if (y > 22 && wrap(x, 5) < 3) c = hx('#362c44'); // patio railing
            }
            L.d[y * n + x] = f(c);
          }
        }
        // Subtle bunting/string wire across top of room for non-Dining settings
        if (settingK === 'Parlor' || outdoor) {
          for (let x = 0; x < n; x++) {
            const u = x / (n - 1), sy = Math.round(2 + Math.sin(u * Math.PI) * 3.5);
            put(L, x, sy, f(shade(wall2, 0.7)));
            if (wrap(x, 7) === 3) put(L, x, sy + 1, f(trim));
          }
        }
        // Crescent moon in Starry Patio
        if (settingK === 'Starry Patio') {
          K.ell(L, 25, 6, 3.2, 3.2, f(hx('#fff0b4')));
          K.ell(L, 26.5, 5.2, 2.8, 2.8, f(wall2));
        }
        // Extra shown-only Garland decoration across upper wall (baked into DARK & LIT scenes, zero frame cost!)
        if (garlandK === 'Paper Lanterns') {
          const lCols = [hx('#f46658'), hx('#ffd04a'), hx('#62c4e8')];
          for (let k = 0; k < 3; k++) {
            const lx = 11 + k * 14, ly = 4 + (k === 1 ? 1 : 0);
            line(L, lx, 0, lx, ly - 2, f(shade(wall2, 0.7)));
            K.ell(L, lx, ly, 2.6, 2.4, f(lCols[k]));
            put(L, lx, ly, f(hx('#fff6cc')));
          }
        } else if (garlandK === 'Rainbow Bunting') {
          for (let x = 0; x < n; x++) {
            const u = x / (n - 1), sy = Math.round(1 + Math.sin(u * Math.PI) * 3.5);
            put(L, x, sy, f(ink));
            if (wrap(x, 6) === 2) {
              const fc = PARTY[Math.floor(x / 6) % 5];
              rect(L, x, sy + 1, 3, 2, f(fc)); put(L, x + 1, sy + 3, f(fc));
            }
          }
        } else if (garlandK === 'Star Streamers') {
          for (const [sx, sy] of [[10, 4], [25, 3], [40, 4]]) {
            line(L, sx, 0, sx, sy, f(hx('#ffd44e')));
            put(L, sx, sy, f(hx('#fff4b8'))); put(L, sx - 1, sy, f(hx('#ffd44e'))); put(L, sx + 1, sy, f(hx('#ffd44e')));
            put(L, sx, sy - 1, f(hx('#ffd44e'))); put(L, sx, sy + 1, f(hx('#ffd44e')));
          }
        } else if (garlandK === 'Fairy Lights') {
          for (let x = 0; x < n; x++) {
            const u = x / (n - 1), sy = Math.round(2 + Math.sin(u * Math.PI) * 4.2);
            put(L, x, sy, f(shade(wall2, 0.75)));
            if (wrap(x, 5) === 2) { put(L, x, sy + 1, f(hx('#fff4b4'))); put(L, x + 1, sy + 1, f(hx('#ffc654'))); }
          }
        }

        // Guests: shoulders, face, hair, hat
        for (const G of guests) {
          const { fx, fy, rx, ry, inner } = G, st = K.tones(G.shirt), sk = K.tones(G.skin), hr = K.tones(G.hair);
          K.ell(ly, fx, fy + ry + 6, rx + 3, 7, (x, y, nx) => f(nx * inner > 0.15 ? st[3] : nx * inner > -0.45 ? st[2] : st[1]));
          rect(ly, fx - 2, Math.round(fy + ry - 1), 4, 3, f(sk[1]));
          K.ell(ly, fx, fy, rx, ry, (x, y, nx, ny) => {
            if (ny < -0.42 + (K.hash(x, G.fx, seed) < 0.5 ? 0.14 : 0)) return f(ny < -0.7 || nx * inner < -0.6 ? hr[1] : hr[2]);
            if (ny < -0.2 && nx * inner < -0.55) return f(hr[1]);
            const l = 0.55 * nx * inner + 0.75 * ny;
            return f(l > 0.45 ? sk[3] : l > -0.15 ? sk[2] : sk[1]);
          });
          // Party hat or golden birthday crown for the blower
          const hy0 = Math.round(fy - ry + 1.5);
          if (G.blower && crownGuest) {
            const cr = K.tones(hx('#ffc63e'));
            for (let x = fx - 4; x <= fx + 4; x++) {
              const p = Math.abs(x - fx);
              const h = (p === 0 || p === 4) ? 5 : (p === 2 ? 4 : 2);
              for (let r = 0; r < h; r++) put(ly, x, hy0 - r, f(r === h - 1 ? cr[3] : cr[2]));
            }
            put(ly, fx, hy0 - 2, f(PARTY[0]));
          } else {
            const hc = PARTY[G.hat], ht = K.tones(hc), hb = PARTY[(G.hat + 1 + G.hat % 2) % 4];
            const hh = G.back ? 7 : 9, hw = G.back ? 3 : 4, ax = fx + G.tilt * 2;
            for (let y = hy0 - hh; y <= hy0; y++) {
              const v = (y - (hy0 - hh)) / hh, mid = ax + (fx - ax) * v, half = hw * v;
              for (let x = Math.round(mid - half); x < Math.round(mid + half); x++) {
                const nx = (x + 0.5 - mid) / Math.max(0.5, half);
                let c = nx * inner > 0.1 ? ht[3] : nx * inner > -0.5 ? ht[2] : ht[1];
                if (hatK === 'Stripes' && wrap(y - hy0 + Math.round(x * 0.6), 4) < 2 && v > 0.2) c = nx * inner > -0.5 ? hb : shade(hb, 0.7);
                else if (hatK === 'Dots' && wrap(y, 3) === 1 && wrap(x + y, 3) === 0 && v > 0.25) c = PARTY[4];
                else if (hatK === 'Zigzag' && y === hy0 - Math.round(hh * 0.45) + (x & 1)) c = hb;
                put(ly, x, y, f(c));
              }
            }
            rect(ly, ax - 1, hy0 - hh - 2, 2, 2, f(PARTY[4])); put(ly, ax - 1 + (inner > 0 ? 1 : 0), hy0 - hh - 2, f(hx('#ffffff')));
          }
          K.commit(L, ly, f(ink));
        }

        // Tablecloth
        const cloth = clothK === 'Wood' ? K.tones(hx('#7c4c30')) : K.tones(hx('#e8d4bc'));
        for (let y = TY0; y < n; y++) for (let x = 0; x < n; x++) {
          let c = y === TY0 ? cloth[0] : y < TY0 + 2 ? cloth[1] : cloth[2];
          if (clothK === 'Wood' && y > TY0 + 1 && wrap(y - TY0, 6) === 0) c = cloth[1];
          if (clothK === 'Gingham' && y > TY0 + 1) {
            const a = wrap(x - cx + 2, 6) < 3, b = wrap(y - TY0, 6) < 3;
            const gCol = settingK === 'Garden Dusk' ? hx('#5886c8') : hx('#d86a7a');
            if (a && b) c = mix(cloth[2], gCol, 0.58); else if (a || b) c = mix(cloth[2], gCol, 0.28);
          }
          if (clothK === 'Runner' && y > TY0 + 1 && Math.abs(x - cx) < 12) c = Math.abs(x - cx) === 11 ? hx('#f2c864') : hx('#783a4c');
          if (clothK === 'Lace' && y === n - 3 && (x & 3) !== 3) c = cloth[3];
          if (clothK === 'Lace' && y >= n - 2) c = (x + (y & 1)) % 4 < 2 ? cloth[1] : cloth[2];
          L.d[y * n + x] = f(c);
        }

        // Plate or Pedestal stand under cake
        const BT = TIERS[0], PL = K.tones(hx('#e8e2ee'));
        if (formK === 'Pedestal') {
          K.ell(ly, cx, 39, 10, 3, (x, y, nx) => f(nx < 0 ? PL[3] : PL[1]));
          rect(ly, cx - 3, 32, 6, 7, f(PL[1])); rect(ly, cx - 2, 32, 2, 7, f(PL[3]));
          K.ell(ly, cx, BT.bot + 2, BT.rx + 4, BT.ry + 1.5, (x, y, nx, ny) => f(ny > 0.5 ? PL[1] : nx < 0 ? PL[3] : PL[2]));
        } else {
          const pr = BT.rx + 4, py = BT.bot + 1;
          K.ell(ly, cx, py, pr, BT.ry + 2, (x, y, nx, ny) => f(ny > 0.55 ? PL[1] : ny < -0.3 && nx < 0 ? PL[3] : PL[2]));
        }
        K.commit(L, ly, f(ink));

        // Cake tiers (round or rectangular Sheet Cake)
        const SD = K.tones(hx(CK.side)), TP = K.tones(hx(CK.top)), BD = hx(CK.bead), AC = hx(CK.accent);
        TIERS.forEach((Tr, ti) => {
          const { rx, ry, top, bot, square } = Tr;
          if (square) {
            const x0 = Math.round(cx - rx), x1 = Math.round(cx + rx);
            for (let y = top - 2; y < bot + 3; y++) {
              for (let x = x0; x < x1; x++) {
                const isTop = y < top + 3;
                let c = isTop ? (y < top + 1 ? TP[3] : TP[2]) : (x < x0 + 3 ? SD[3] : x > x1 - 4 ? SD[1] : SD[2]);
                if (!isTop && y < top + 5 + (wrap(x, 3) === 0 ? 1 : 0)) c = TP[2];
                if (y === top + 3 || y === bot + 2) c = (x & 1) ? BD : SD[2];
                put(ly, x, y, f(c));
              }
            }
            // Corner rosettes on sheet cake
            for (const [rx0, ry0] of [[x0 + 2, top - 1], [x1 - 3, top - 1], [x0 + 2, top + 2], [x1 - 3, top + 2]]) {
              rect(ly, rx0, ry0, 2, 2, f(BD)); put(ly, rx0, ry0, f(AC));
            }
            for (let k = 0; k < 14; k++) {
              const sx = x0 + 3 + Math.floor(K.hash(k, 31, seed) * (x1 - x0 - 6));
              const sy = top - 1 + Math.floor(K.hash(k, 32, seed) * 4);
              put(ly, sx, sy, f(PARTY[k % 5]));
            }
          } else {
            for (let x = Math.round(cx - rx); x < Math.round(cx + rx); x++) {
              const u = (x + 0.5 - cx) / rx, e = ry * Math.sqrt(Math.max(0, 1 - u * u)), y0 = Math.round(top + e), y1 = Math.round(bot + e);
              const dc = Math.floor((x - cx + 40) / 3), dh = K.hash(dc, ti, seed) < 0.35 ? 1 : 2 + Math.floor(K.hash(dc, ti + 5, seed) * (bot - top - 3) * 0.6);
              const drip = (x - cx + 40) % 3 === 2 ? Math.max(1, dh - 2) : dh;
              for (let y = y0; y < y1; y++) {
                let c = Math.abs(u) > 0.78 ? SD[1] : u < -0.25 ? SD[2] : u < 0.45 ? SD[3] : SD[2];
                if (y < y0 + 2) c = u < 0.6 ? SD[3] : SD[2];
                if (y < y0 + 1 + drip) c = u > 0.55 ? TP[1] : TP[2];
                if (y === y1 - 1) c = (x & 1) ? BD : mix(BD, SD[1], 0.45);
                put(ly, x, y, f(c));
              }
              if (y0 > 0) put(ly, x, y0, f((x & 1) ? BD : mix(BD, TP[2], 0.5)));
            }
            const spMult = cakeK === 'Funfetti' ? 1.25 : 0.6;
            for (let k = 0; k < Math.round(rx * spMult); k++) {
              const u = K.hash(k, 11 + ti, seed) * 1.6 - 0.8, x = Math.round(cx + u * rx), e = ry * Math.sqrt(1 - u * u);
              const y = Math.round(top + e + 3 + K.hash(k, 12 + ti, seed) * Math.max(1, bot - top - 5));
              const sc = ly.d[y * n + x], s2 = ly.d[(y + 1) * n + x + (k & 1 ? 1 : -1)];
              if ((sc === f(SD[2]) || sc === f(SD[3])) && (s2 === f(SD[2]) || s2 === f(SD[3]))) {
                const c = f(PARTY[k % 5]); put(ly, x, y, c); put(ly, x + (k & 1 ? 1 : -1), y + 1, c);
              }
            }
            K.ell(ly, cx, top, rx, ry, (x, y, nx, ny) => f(ny > 0.55 ? TP[2] : nx < -0.6 ? TP[2] : TP[3]));
            for (let k = 0; k < Math.round(rx * (cakeK === 'Funfetti' ? 1.0 : 0.55)); k++) {
              const a = K.hash(k, 21 + ti, seed) * TAU, rr = Math.sqrt(K.hash(k, 22 + ti, seed)) * 0.85;
              const x = Math.round(cx + Math.cos(a) * rr * rx), y = Math.round(top + Math.sin(a) * rr * ry);
              const c = f(PARTY[(k + 2) % 5]); put(ly, x, y, c); put(ly, x + 1, y, c);
            }
            // Berry / cherry pearls around rim on Chocolate & Red Velvet
            if ((cakeK === 'Chocolate' || cakeK === 'Red Velvet') && ti === 0) {
              for (let k = 0; k < 5; k++) {
                const th = 0.25 + (k / 4) * (Math.PI - 0.5);
                const bx = Math.round(cx + Math.cos(th) * (rx - 2)), by = Math.round(top + Math.sin(th) * (ry - 0.6));
                put(ly, bx, by, f(AC)); put(ly, bx + 1, by, f(AC)); put(ly, bx, by - 1, f(BD));
              }
            }
            if (ti === 0 && TIERS.length === 1 && formK !== 'Pedestal') {
              const ym = Math.round((top + bot) / 2 + ry * 0.9);
              for (let x = cx - 8; x <= cx + 7; x++) {
                const y = ym + Math.round(Math.sin((x - cx) * 0.9 + seed) * 1.2) + (x === cx - 8 ? -1 : 0);
                if (wrap(x - cx, 7) !== 6) put(ly, x, y, f(BD));
              }
            }
          }
        });
        K.commit(L, ly, f(ink));

        // Candles / Sparklers / Fountain
        for (const back of [1, 0]) for (const C of candles) if (C.back === back) {
          const ct = K.tones(C.col);
          if (topperK === 'Sparklers') {
            for (let y = C.base - C.h; y < C.base; y++) put(L, C.x + 1, y, f(y < C.base - C.h + 3 ? hx('#a8a2b2') : hx('#6c6878')));
          } else if (topperK === 'Fountain' && C.k === 1) {
            for (let y = C.base - C.h; y < C.base; y++) {
              put(L, C.x, y, f(y & 1 ? hx('#ffd24a') : hx('#f2648c')));
              put(L, C.x + 1, y, f(y & 1 ? hx('#f2648c') : hx('#fff2d4')));
              put(L, C.x + 2, y, f(hx('#c89228')));
            }
          } else {
            for (let y = C.base - C.h; y < C.base; y++) {
              for (let q = 0; q < 2; q++) {
                const stripe = topperK === 'Spiral Candles' ? wrap(y + q * 2, 2) === 0 : wrap(y + q, 3) === 0;
                put(L, C.x + q, y, f(stripe ? PARTY[4] : q ? ct[2] : ct[3]));
              }
            }
            if (topperK === 'Star Candles') {
              const sy = C.base - C.h;
              put(L, C.x - 1, sy, f(hx('#ffd44e'))); put(L, C.x + 2, sy, f(hx('#ffd44e')));
              put(L, C.x, sy - 1, f(hx('#fff2b8'))); put(L, C.x + 1, sy - 1, f(hx('#ffd44e')));
            }
            put(L, C.x - 1, C.base - 1, f(shade(TP[2], 0.8))); put(L, C.x + 2, C.base - 1, f(shade(TP[2], 0.8)));
            put(L, C.x + (C.k & 1), C.base - C.h - 1, f(hx('#2a1a14')));
          }
        }

        // Presents / Extra Tableware on the table
        const gx = nGift === 2 ? [2, 40] : nGift === 1 ? [blowDir > 0 ? 40 : 2] : [];
        if (tableK === 'Gift Boxes') {
          gx.forEach((x0, k) => {
            const w = 8, h = 7, y0 = giftY[k], bc = PARTY[(k * 2 + 1) % 4], rb = PARTY[(k * 2 + 2) % 4 === 1 ? 4 : (k * 2 + 2) % 4], bt = K.tones(bc);
            for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) put(ly, x, y, f(y < y0 + 2 ? bt[3] : x < x0 + 2 ? bt[3] : bt[2]));
            rect(ly, x0 + 3, y0, 2, h, f(rb)); rect(ly, x0, y0 + 2, w, 1, f(shade(rb, 0.8)));
            put(ly, x0 + 1, y0 - 2, f(rb)); put(ly, x0 + 2, y0 - 1, f(rb)); put(ly, x0 + 6, y0 - 2, f(rb)); put(ly, x0 + 5, y0 - 1, f(rb)); put(ly, x0 + 3, y0 - 1, f(rb)); put(ly, x0 + 4, y0 - 1, f(rb));
          });
        } else if (tableK === 'Party Cups') {
          for (const [cx0, ci] of [[3, 0], [42, 2]]) {
            const cC = K.tones(PARTY[ci]);
            rect(ly, cx0, 41, 5, 6, f(cC[2])); rect(ly, cx0, 41, 1, 6, f(cC[3])); rect(ly, cx0, 41, 5, 1, f(hx('#fff8f0')));
            put(ly, cx0 + 2, 43, f(PARTY[4])); put(ly, cx0 + 3, 45, f(PARTY[4])); // polka dots
            line(ly, cx0 + 3, 40, cx0 + 4, 37, f(PARTY[1])); put(ly, cx0 + 5, 37, f(hx('#ffffff'))); // bendy straw
          }
        } else if (tableK === 'Cupcakes') {
          for (const [cx0, ci] of [[3, 1], [41, 0]]) {
            rect(ly, cx0, 44, 6, 3, f(hx('#d89c60'))); // wrapper
            K.ell(ly, cx0 + 2.5, 43, 3.2, 2.0, f(PARTY[ci]));
            put(ly, cx0 + 2, 41, f(hx('#e83440'))); put(ly, cx0 + 3, 41, f(hx('#ff98a0'))); // cherry!
          }
        } else if (tableK === 'Party Horns') {
          for (const [hx0, dirH, ci] of [[3, 1, 2], [44, -1, 0]]) {
            for (let q = 0; q < 6; q++) {
              const xx = hx0 + dirH * q;
              put(ly, xx, 44, f((q & 1) ? PARTY[ci] : PARTY[4]));
              if (q > 2) put(ly, xx, 43, f((q & 1) ? PARTY[ci] : PARTY[4]));
            }
            put(ly, hx0 + dirH * 6, 44, f(PARTY[1])); put(ly, hx0 + dirH * 6, 42, f(PARTY[1])); // curled ribbon
          }
        } else if (tableK === 'Bouquet Vase') {
          const vx = 42, vy = 42;
          rect(ly, vx, vy, 5, 6, f(hx('#8ec4dc'))); rect(ly, vx + 1, vy, 1, 6, f(hx('#d8f2fc')));
          for (let k = 0; k < 3; k++) {
            line(ly, vx + 2, vy, vx + k * 2, vy - 4, f(hx('#3c8a42')));
            rect(ly, vx + k * 2 - 1, vy - 5, 2, 2, f(PARTY[k]));
          }
        }
        K.commit(L, ly, f(ink));
        return L.d;
      }

      const DARK = scene(dk), LIT = scene(lit);
      const W = new Float32Array(n * n), LV = [];
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) W[y * n + x] = clamp(1.4 - Math.hypot(x + 0.5 - cx, (y + 0.5 - flameY - 4) * 1.1) / 32, 0, 1);
      for (let q = 0; q <= 4; q++) {
        const arr = new Uint32Array(n * n);
        const f = q / 4;
        for (let i = 0; i < n * n; i++) arr[i] = mixFast(DARK[i], LIT[i], f);
        LV.push(arr);
      }
      const lvNow = new Uint8Array(n * n);
      const room = (i, c) => mixFast(dk(c), lit(c), lvNow[i] * 0.25);
      const hcx = cx - 1, hcy = flameY + 2;

      const PER = 13, INH = 6.1, BLOW = 6.6, CHEER = 7.4, RELIT = 11.2;
      const blower = guests.find(G => G.blower);
      const order = candles.map(C => C.x * blowDir).map((v, k) => [v, k]).sort((a, b) => a[0] - b[0]).map(a => a[1]);
      for (let q = 0; q < N; q++) candles[order[q]].out = BLOW + 0.25 + q * 0.08 * (6 / Math.max(3, N));
      candles.forEach((C, k) => { C.relit = RELIT + k * 0.2; });

      const conf = [];
      for (let k = 0; k < 30; k++) conf.push({ x0: R() * n, dl: R() * 1.3, v: R.range(11, 15), sw: R.range(1, 2.5), ph: R.range(0, TAU), c: PARTY[k % 5] });
      const smokeC = hx('#c8bcd4'), haloCol = hx('#ff9a4a'), eyeC = hx('#2a1418'), mouthC = hx('#4a1a1e');

      // Interactive bursts (never draws from R!)
      const pops = [];
      let popCtr = 0, cs = -off, lastMx = -1, gustVX = 0;

      return (t) => {
        let s = wrap(t - cs, PER);
        const dragging = g.input.down && g.input.inside;
        const mx = g.input.x * n, my = g.input.y * n;
        if (dragging) {
          if (lastMx >= 0) gustVX = clamp((mx - lastMx) * 1.2 + gustVX * 0.4, -3.5, 3.5);
          lastMx = mx;
          // Dragging over flames acts as a live gust of breath (snuffs lit flames or sparks relight)
          for (const C of candles) {
            const fy = C.base - C.h - 2;
            if (Math.hypot(C.x + 1 - mx, fy - my) < 5.5) {
              if (t - C.userOut > 2.5) {
                C.userOut = t;
                popCtr++;
                for (let k = 0; k < 3; k++) pops.push({ x: C.x + 1, y: fy, vx: gustVX * 3 + (K.hash(popCtr, k, seed) - 0.5) * 8, vy: -6 - K.hash(popCtr, k + 4, seed) * 5, t0: t, c: FCOL.b });
              }
            }
          }
          // Trail wish-sparks while dragging
          popCtr++;
          pops.push({ x: mx, y: my, vx: gustVX * 2 + (K.hash(popCtr, 1, seed) - 0.5) * 4, vy: -3 - K.hash(popCtr, 2, seed) * 4, t0: t, c: PARTY[popCtr % 5] });
        } else {
          lastMx = -1;
          gustVX *= 0.8;
        }

        for (const tp of g.input.taps()) {
          const tx = tp.x * n, ty = tp.y * n;
          popCtr++;
          // Check if tapping a specific candle
          let near = null, bd = 7.5;
          for (const C of candles) {
            const dd = Math.hypot(C.x + 1 - tx, (C.base - C.h - 1) - ty);
            if (dd < bd) { bd = dd; near = C; }
          }
          if (near) {
            const curOut = (s >= near.out && s < near.relit) || (t - near.userOut < 4.0);
            if (curOut) {
              near.userOut = -99; near.userLit = t;
              for (let k = 0; k < 6; k++) pops.push({ x: near.x + 1, y: near.base - near.h - 2, vx: (K.hash(popCtr, k, seed) - 0.5) * 14, vy: -8 - K.hash(popCtr, k + 9, seed) * 8, t0: t, c: k & 1 ? FCOL.b : FCOL.c });
            } else {
              near.userOut = t; near.userLit = -99;
              for (let k = 0; k < 6; k++) pops.push({ x: near.x + 1, y: near.base - near.h - 2, vx: (K.hash(popCtr, k, seed) - 0.5) * 14, vy: -6 - K.hash(popCtr, k + 9, seed) * 8, t0: t, c: PARTY[k % 5] });
            }
          } else if (ty > TOP.top - 1 && Math.abs(tx - cx) < TOP.rx + 4) {
            // Tap on the cake: festive confetti & sprinkle pop right at tap!
            for (let k = 0; k < 12; k++) {
              pops.push({ x: tx, y: ty, vx: (K.hash(popCtr, k, seed) - 0.5) * 22, vy: -10 - K.hash(popCtr, k + 12, seed) * 12, t0: t, c: PARTY[(popCtr + k) % 5] });
            }
          } else {
            // Tap elsewhere: trigger the big breath blow-out & cheer!
            if (s < INH - 0.3 || s > RELIT + N * 0.2 + 0.4) { cs = t - INH + 0.1; s = INH - 0.1; }
            for (let k = 0; k < 10; k++) pops.push({ x: tx, y: ty, vx: (K.hash(popCtr, k, seed) - 0.5) * 18, vy: -8 - K.hash(popCtr, k + 8, seed) * 10, t0: t, c: PARTY[(popCtr + k) % 5] });
          }
        }

        // Compute candle states
        let sum = 0;
        for (const C of candles) {
          let sz = 1, lean = 0;
          const userOut = t >= C.userOut && t < C.userOut + 4.0;
          const userLit = t >= C.userLit && t < C.userLit + 5.0;
          if (!userLit && (userOut || (s >= C.out && s < C.relit))) {
            sz = 0;
          } else if (s >= BLOW && s < C.out && !userLit) {
            const b = clamp((s - BLOW) / 0.2, 0, 1); lean = blowDir * (1 + b); sz = 1 - 0.5 * clamp((s - C.out + 0.2) / 0.2, 0, 1);
          } else if (s >= C.relit && !userLit) {
            sz = clamp((s - C.relit) / 0.3, 0.2, 1);
          }
          if (dragging && sz > 0) {
            const dist = Math.hypot(C.x + 1 - mx, C.base - C.h - 2 - my);
            if (dist < 18) lean += clamp((C.x + 1 - mx) * 0.16 + gustVX * 0.5, -2.5, 2.5);
          }
          C.sz = sz; C.lean = lean; sum += sz;
        }

        const fl = 0.93 + 0.05 * Math.sin(t * 7.3) * Math.sin(t * 2.9 + 1) + 0.03 * Math.sin(t * 13.1);
        const Lr = (sum / N) * fl;
        const Lr4 = Lr * 4;
        for (let i = 0; i < n * n; i++) {
          let q = (W[i] * Lr4 + 0.5) | 0; if (q > 4) q = 4;
          lvNow[i] = q;
          d[i] = LV[q][i];
        }
        // Outdoor twinkling stars & fireflies
        if (outdoor) {
          for (const st of bgStars) {
            if (Math.sin(t * 2.6 + st.ph) > 0.2) put(g, st.x, st.y, hx('#fff4cc'));
          }
        }
        spark(g, hcx, hcy, HALO14, haloCol, 0.22 * Lr);

        // Guests: animated expressions
        const allOut = sum === 0;
        for (const G of guests) {
          const { fx, fy, rx } = G, sh = G.back ? 0 : G.inner, small = G.back;
          const eyeY = Math.round(fy - 0.5), ex0 = fx - (small ? 2 : 3) + sh, ex1 = fx + (small ? 1 : 2) + sh, my0 = Math.round(fy + (small ? 1.5 : 2));
          const inh = G.blower && s > INH && s < BLOW + 0.9, blow = G.blower && s > BLOW && s < BLOW + 0.9;
          const cheer = allOut || (s > CHEER && s < RELIT - 0.6), blink = wrap(t + G.blink, 4.3) < 0.15;
          if (inh) {
            for (let y = fy; y <= fy + 2; y++) {
              const xl = Math.round(fx - rx) - 1, xr = Math.round(fx + rx);
              put(g, xl, y, room(y * n + xl, G.skin)); put(g, xr, y, room(y * n + xr, G.skin));
              put(g, xl - 1, y, room(y * n + xl - 1, ink)); put(g, xr + 1, y, room(y * n + xr + 1, ink));
            }
          }
          if (inh || blink) { put(g, ex0, eyeY + 1, eyeC); put(g, ex0 - 1, eyeY + 1, eyeC); put(g, ex1, eyeY + 1, eyeC); put(g, ex1 + 1, eyeY + 1, eyeC); }
          else if (cheer) { put(g, ex0 - 1, eyeY + 1, eyeC); put(g, ex0, eyeY, eyeC); put(g, ex0 + 1, eyeY + 1, eyeC); put(g, ex1 - 1, eyeY + 1, eyeC); put(g, ex1, eyeY, eyeC); put(g, ex1 + 1, eyeY + 1, eyeC); }
          else { put(g, ex0, eyeY, eyeC); put(g, ex1, eyeY, eyeC); if (!small) { put(g, ex0, eyeY + 1, eyeC); put(g, ex1, eyeY + 1, eyeC); } }
          if (!small) { const bl = PARTY[0]; put(g, ex0 - 1, my0, room(my0 * n + ex0 - 1, mixFast(G.skin, bl, 0.45))); put(g, ex1 + 1, my0, room(my0 * n + ex1 + 1, mixFast(G.skin, bl, 0.45))); }
          const mx0 = fx - 1 + sh;
          if (blow) { const ox = mx0 + G.inner * 2; rect(g, ox, my0, 2, 2, mouthC); put(g, ox + (G.inner > 0 ? 1 : 0), my0, hx('#2a0e12')); }
          else if (inh) { put(g, mx0 + G.inner, my0 + 1, mouthC); put(g, mx0 + 1 + G.inner, my0 + 1, mouthC); }
          else if (cheer) { rect(g, mx0 - 1, my0, 4, 1, mouthC); rect(g, mx0, my0 + 1, 2, 1, hx('#d8606a')); }
          else { put(g, mx0 - 1, my0, mouthC); put(g, mx0, my0 + 1, mouthC); put(g, mx0 + 1, my0 + 1, mouthC); put(g, mx0 + 2, my0, mouthC); }
        }

        // Flames / Sparklers / Fountain shower
        for (const back of [1, 0]) for (const C of candles) if (C.back === back && C.sz > 0) {
          const by = C.base - C.h - 1;
          if (topperK === 'Sparklers') {
            spark(g, C.x + 1, by, SP4, warm, 0.42 * C.sz);
            put(g, C.x + 1, by, FCOL.c);
            const ft = Math.floor(t * 14 + C.k * 7);
            for (let j = 0; j < 6; j++) {
              const ang = K.hash(ft + j, C.k, seed) * TAU, rad = 1.5 + K.hash(j, ft, seed) * 3.2;
              put(g, Math.round(C.x + 1 + Math.cos(ang) * rad + C.lean * 0.5), Math.round(by + Math.sin(ang) * rad), j & 1 ? FCOL.b : FCOL.c);
            }
          } else if (topperK === 'Fountain' && C.k === 1) {
            spark(g, C.x + 1, by - 4, SP6, warm, 0.45 * C.sz);
            for (let j = 0; j < 14; j++) {
              const u = wrap(t * 2.2 + j * 0.17 + C.ph, 1);
              const vx = (K.hash(j, Math.floor(t * 2.2 + j * 0.17), seed) - 0.5) * 11 + C.lean * 2;
              const px = Math.round(C.x + 1 + vx * u), py = Math.round(by - 12 * u + 7 * u * u);
              put(g, px, py, u < 0.35 ? FCOL.c : u < 0.7 ? FCOL.b : FCOL.a);
            }
          } else {
            const fv = Math.floor(t * 4 + C.ph * 3);
            const fi = C.sz > 0.75 ? (K.hash(fv, C.k, seed) < 0.5 ? 0 : 1) : C.sz > 0.45 ? 2 : C.sz > 0.3 ? 3 : 4;
            const F = FLAME[Math.abs(C.lean) > 0.8 ? Math.min(3, fi + 2) : fi], h = F.length;
            spark(g, C.x + 1, by - 2, SP4, warm, 0.32 * C.sz);
            for (let r = 0; r < h; r++) {
              const dx = Math.round(C.lean * (h - 1 - r) / Math.max(1, h - 1));
              for (let q = 0; q < 4; q++) { const ch = F[r][q]; if (ch !== '.') put(g, C.x - 1 + q + dx, by - h + 1 + r, FCOL[ch]); }
            }
          }
        }

        // Breath streaks
        if (blower && s > BLOW - 0.05 && s < BLOW + 0.8) {
          const b = (s - BLOW) / 0.8, ox = blower.fx + blower.inner * 3, oy = Math.round(blower.fy + 2);
          for (let j = 0; j < 3; j++) {
            const head = b * 44 - j * 5, y = oy - 3 + j * 2 + Math.round(Math.sin(head * 0.3 + j) * 0.6);
            for (let q = 0; q < 5; q++) {
              const x = Math.round(ox + blowDir * (head - q)), i = y * n + x;
              if (head - q > 0 && x >= 0 && x < n && y >= 0) d[i] = mixFast(d[i], hx('#f4f0fa'), 0.9 - q * 0.14);
            }
          }
        }

        // Smoke curls (clock blow-out OR user-puffed individual candles)
        for (const C of candles) {
          let a = -1;
          if (t >= C.userOut && t < C.userOut + 3.6) a = t - C.userOut;
          else if (s >= C.out && s < C.relit && C.sz === 0) a = s - C.out;
          if (a < 0 || a > 3.6) continue;
          const wx = C.x + 0.5, wy = C.base - C.h - 1, len = Math.min(18, a * 12), j0 = Math.max(0, (a - 1.6) * 9);
          for (let j = Math.floor(j0); j < len; j++) {
            const x = Math.round(wx + Math.sin(j * 0.42 - a * 3.2 + C.ph) * Math.min(2.6, j * 0.22) + blowDir * j * 0.12), y = Math.round(wy - j - a * 1.2);
            if (x < 0 || x >= n || y < 0 || y >= n) continue;
            const k = Math.ceil((1 - j / 20) * (1 - a / 3.6) * 3) / 3, i = y * n + x;
            d[i] = mixFast(d[i], smokeC, 0.25 + 0.5 * k);
          }
        }

        // Clock confetti
        for (const c of conf) {
          const a = s - BLOW - 0.4 - c.dl; if (a < 0) continue;
          const y = Math.round(-2 + a * c.v), x = Math.round(wrap(c.x0 + Math.sin(a * 2.4 + c.ph) * c.sw + a * 1.5 * blowDir, n));
          if (y >= n) continue;
          const fr = Math.floor(a * 7 + c.ph) % 3, col = fr === 1 ? shade(c.c, 0.75) : c.c;
          put(g, x, y, col); put(g, fr === 1 ? x : x + 1, fr === 1 ? y + 1 : y + (fr === 2 ? 1 : 0), col);
        }

        // Interactive confetti & wish-spark pops
        for (let i = pops.length - 1; i >= 0; i--) {
          const p = pops[i], a = t - p.t0;
          if (a > 1.4 || a < 0) { pops.splice(i, 1); continue; }
          const px = Math.round(p.x + p.vx * a), py = Math.round(p.y + p.vy * a + 12 * a * a);
          put(g, px, py, p.c);
          if (a < 0.7) put(g, px + 1, py, p.c);
        }
        // Rare Find bespoke additions (standard Birthday Cake only, zero allocs)
        if (rf.tier === 1) {
          // Rare · Golden Star Topper: gleaming animated golden star topper crowning the cake + twinkling 24k gold-leaf sparkles!
          const sx = cx, sy = Math.max(4, flameY - 3);
          const gl = Math.sin(t * 5.2) > 0.1;
          const gHi = gl ? hx('#ffffff') : hx('#fff4b4'), gMid = hx('#ffd244'), gLo = hx('#d49820');
          line(g, sx, sy + 2, sx, Math.min(TOP.top, sy + 6), gLo);
          rect(g, sx - 1, sy - 1, 3, 3, gMid);
          put(g, sx, sy - 2, gHi); put(g, sx, sy + 2, gMid); put(g, sx - 2, sy, gMid); put(g, sx + 2, sy, gMid);
          put(g, sx, sy, gHi);
          for (let k = 0; k < 4; k++) {
            const rx = Math.round(cx + Math.cos(t * 1.4 + k * 1.57) * (TOP.rx - 2));
            const ry = Math.round(TOP.top + 3 + (k & 1) * 3);
            if (Math.sin(t * 6 + k * 2) > 0.25) put(g, rx, ry, gHi);
          }
        } else if (rf.tier === 2) {
          // Secret · Party Puppy: adorable floppy-eared puppy in a mini party hat peeking up over the front tablecloth!
          const px = cx, py = 46;
          const pFur = hx('#d89a56'), pLight = hx('#f4d6a8'), pEar = hx('#8c562c'), hatC = hx('#42a8e0');
          // Tiny paws gripping table edge
          rect(g, px - 5, py + 1, 2, 2, pLight); rect(g, px + 4, py + 1, 2, 2, pLight);
          // Floppy ears + round puppy head
          rect(g, px - 4, py - 2, 2, 4, pEar); rect(g, px + 3, py - 2, 2, 4, pEar);
          rect(g, px - 2, py - 3, 5, 5, pFur);
          rect(g, px - 1, py, 3, 2, pLight); // muzzle
          // Blinking eyes, dark nose & happy wagging pink tongue!
          const blink = wrap(t * 0.4, 1) > 0.9;
          put(g, px - 1, py - 1, blink ? pEar : ink); put(g, px + 1, py - 1, blink ? pEar : ink);
          put(g, px, py, ink);
          if (Math.sin(t * 6) > -0.2) put(g, px, py + 1, hx('#ff7a92'));
          // Mini striped party hat on puppy's head
          rect(g, px - 1, py - 4, 3, 1, hatC); put(g, px, py - 5, hatC); put(g, px, py - 6, hx('#ffe666'));
        }
      };
    },
  });

  // =========================================================================
  // PIECE 2 · BALLOONS
  // =========================================================================
  const BSETS = {
    Party: ['#ff4450', '#ffc634', '#ff78b0', '#f4f0fa', '#ff8a3a'],
    Pastel: ['#ffa4c0', '#ffe08a', '#b8a4ff', '#9ee6d0', '#fff0f4'],
    Sunny: ['#ffcc33', '#ff8a2e', '#ff4a3c', '#fff2c8', '#ffb84a'],
    Jewel: ['#d8306a', '#7a4ae8', '#2ab8a8', '#ffc634', '#e85a3a'],
    Berry: ['#d42e52', '#ff7aa0', '#7e3894', '#fff0e8', '#f4b43e'],
    Coastal: ['#ff6a56', '#32b8c4', '#ffd062', '#3a5ea8', '#ffa88a'],
  };
  const BSKIES = {
    'Blue Sky': { sky: pal(['#3888de', '#4896e4', '#5aa6ec', '#6eb6f0', '#86c4f2', '#a0d0f2']), sun: hx('#fff6e0'), haze: hx('#a8d2f0'), grass: '#5aa046', shd: hx('#4a4ab0'), night: false },
    'Golden Hour': { sky: pal(['#4458a8', '#6868b6', '#9a76b4', '#d48a94', '#f2aa78', '#ffd08e']), sun: hx('#ffe49e'), haze: hx('#f0ba96'), grass: '#6e8c3a', shd: hx('#663464'), night: false },
    'Sunset Rose': { sky: pal(['#2c245c', '#503274', '#864284', '#c25a82', '#ea827a', '#f8b284']), sun: hx('#ffd8a2'), haze: hx('#e08a8a'), grass: '#4a623c', shd: hx('#402054'), night: false },
    'Morning Mist': { sky: pal(['#6a9ed6', '#84b2e0', '#9ec6e8', '#bad8f0', '#d4e6f4', '#e8f0f6']), sun: hx('#fffaf0'), haze: hx('#d2e2f0'), grass: '#689e64', shd: hx('#586c9e'), night: false },
    'Starlight Dusk': { sky: pal(['#0e1436', '#161e4a', '#222a60', '#323878', '#464a90', '#605ea6']), sun: hx('#ffeaa8'), haze: hx('#4c4c8a'), grass: '#284440', shd: hx('#161640'), night: true },
  };
  const BUNT = pal(['#e8504a', '#f4c040', '#4ab0d8', '#f2eee6', '#7ac060']);

  function drawBalloon(g, cx, cy, rx, ry, B, tw, sky, style, shape) {
    const { n, d } = g, L = [-0.55, -0.6, 0.58];
    const x0 = Math.max(0, Math.floor(cx - rx - 1.5)), x1 = Math.min(n - 1, Math.ceil(cx + rx + 1.5));
    const y0 = Math.max(0, Math.floor(cy - ry - 1.5)), y1 = Math.min(n - 1, Math.ceil(cy + ry + 1.5));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      let nx, ny, inside, outInside;
      if (shape === 'heart') {
        nx = (x + 0.5 - cx) / (rx * 1.15);
        ny = -(y + 0.5 - cy) / (ry * 1.05);
        const f = (u, v) => { const a = u * u + v * v - 0.65; return a * a * a - u * u * v * v * v * 1.6; };
        inside = f(nx, ny) <= 0;
        outInside = !inside && f(nx * 0.84, ny * 0.84) <= 0;
        ny = -ny;
      } else if (shape === 'star') {
        const dx = (x + 0.5 - cx) / (rx * 1.25), dy = (y + 0.5 - cy) / (ry * 1.15);
        const ang = Math.atan2(dy, dx) + Math.PI / 2;
        const rr = Math.hypot(dx, dy);
        const lim = 0.64 + 0.36 * Math.cos(ang * 5);
        inside = rr <= lim;
        outInside = !inside && rr <= lim + 0.16;
        nx = dx; ny = dy;
      } else {
        ny = (y + 0.5 - cy) / ry;
        const w = 1 - 0.22 * Math.max(0, ny);
        nx = (x + 0.5 - cx) / (rx * w);
        const r2 = nx * nx + ny * ny;
        inside = r2 <= 1;
        if (!inside) {
          const ox = (x + 0.5 - cx) / ((rx + 1) * w), oy = (y + 0.5 - cy) / (ry + 1);
          outInside = ox * ox + oy * oy <= 1;
        } else outInside = false;
      }
      if (!inside) { if (outInside) d[y * n + x] = B[0]; continue; }
      let c = K.cel(nx, ny, L, [B[1], B[2], B[3], B[3]]);
      if (style === 'Polka Dot' && shape === 'egg') {
        const px = wrap(Math.round(nx * 4 + tw * 0.8), 3), py = wrap(Math.round(ny * 4), 3);
        if (px === 1 && py === 1) c = mixFast(c, B[4], 0.72);
      } else if (style === 'Striped' && shape === 'egg') {
        if (Math.abs(ny) < 0.22 || (ny > 0.42 && ny < 0.62)) c = mixFast(c, B[4], 0.65);
      }
      if (nx * nx + ny * ny > 0.62 && nx + ny * 0.4 > 0.5) c = mixFast(B[1], sky, 0.35);
      const hxp = nx + 0.42 - tw * 0.18, hyp = ny + 0.5;
      if (hxp * hxp * 2.2 + hyp * hyp < 0.065) c = B[4];
      else if (hxp * hxp * 1.4 + hyp * hyp < 0.15) c = mixFast(B[3], B[4], 0.5);
      d[y * n + x] = c;
    }
    const ky = Math.round(cy + ry * (shape === 'star' ? 0.8 : shape === 'heart' ? 0.85 : 1)), kx = Math.round(cx - 0.5);
    put(g, kx, ky, B[1]); put(g, kx + 1, ky, B[1]);
    put(g, kx, ky + 1, B[0]); put(g, kx - 1, ky + 1, B[0]); put(g, kx + 1, ky + 1, B[0]);
    return [kx + 0.5, ky + 1.5];
  }

  function ribbon(g, x0, y0, x1, y1, bow, col) {
    const steps = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.3);
    let px = -99, py = -99;
    for (let k = 0; k <= steps; k++) {
      const u = k / steps, mx = (x0 + x1) / 2 + bow, my = (y0 + y1) / 2 + 2;
      const x = Math.round((1 - u) * (1 - u) * x0 + 2 * u * (1 - u) * mx + u * u * x1);
      const y = Math.round((1 - u) * (1 - u) * y0 + 2 * u * (1 - u) * my + u * u * y1);
      if (x !== px || y !== py) put(g, x, y, col);
      px = x; py = y;
    }
  }

  // ---- Legendary 1: Aero Platinum (Metal · Brushed Platinum & Carbon) ----
  function makeAeroPlatinumBalloons(g, leg) {
    const { n, d } = g, LR = leg.R;
    const seed = LR.int(1, 999), N = LR.int(5, 6), side = LR.sign();
    const ledK = LR.pick(['Cyber Cyan', 'Laser Crimson', 'Hyper Amber', 'Plasma Violet']);
    const weaveK = LR.pick(['Carbon Vault', 'Machined Rib', 'Vault Aperture']);
    const tethK = LR.pick(['Mag-Lock Clamp', 'Carbon Bollard', 'Hydraulic Winch']);
    T(g, 'Edition', 'Legendary · ' + leg.name);
    T(g, 'LED', ledK);
    T(g, 'Weave', weaveK);
    T(g, 'Tether', tethK);
    T(g, 'Finish', 'Brushed Alloy');

    const PAL = {
      'Cyber Cyan': {
        carb: pal(['#0b0e16', '#131824', '#1d2434', '#2a3448']),
        plat: pal(['#1a202e', '#445066', '#8696b0', '#c8d6e8', '#f4f9ff']),
        led: pal(['#0c688c', '#1ef0ff', '#d6ffff']),
        glow: hx('#1ce0ff'),
      },
      'Laser Crimson': {
        carb: pal(['#0c0d14', '#151722', '#202232', '#2e3044']),
        plat: pal(['#1c1e2a', '#484c5e', '#8c92a8', '#ced2e2', '#f6f8ff']),
        led: pal(['#8a1430', '#ff2a54', '#ffd8e0']),
        glow: hx('#ff2850'),
      },
      'Hyper Amber': {
        carb: pal(['#0e0e14', '#181922', '#242532', '#323444']),
        plat: pal(['#20212a', '#505260', '#969aa8', '#d6dae6', '#fafcff']),
        led: pal(['#98520c', '#ffaa18', '#fff0be']),
        glow: hx('#ffa418'),
      },
      'Plasma Violet': {
        carb: pal(['#0c0b18', '#151428', '#211f3a', '#302d50']),
        plat: pal(['#1c1c2e', '#484a68', '#8a90b2', '#cdd2e8', '#f6f8ff']),
        led: pal(['#5e18a8', '#b84aff', '#f0d6ff']),
        glow: hx('#a83eff'),
      },
    }[ledK];

    const ink = PAL.carb[0];

    // Precompute matte woven carbon-fiber vault backdrop + machined platinum trim
    const bg = K.layer(n);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      // 2x2 diagonal twill carbon-fiber weave with subtle overhead studio key light
      const tw = wrap(x + y, 4) < 2 ? (((x ^ y) & 1) ? 1 : 0) : (((x + y) & 1) ? 2 : 1);
      const lift = y < 22 && Math.abs(x - 25) < 18 ? 1 : 0;
      let c = PAL.carb[Math.min(3, (tw === 2 && lift) ? 2 : tw === 0 ? 0 : 1)];
      if (weaveK === 'Machined Rib') {
        if (y % 9 === 0) c = PAL.plat[1];
        else if (y % 9 === 1) c = PAL.carb[0];
        if ((x === 3 || x === n - 4) && y > 3 && y < 39) c = PAL.plat[2];
        if ((x === 4 || x === n - 5) && y > 3 && y < 39) c = PAL.plat[0];
        if (y === 39 && x > 4 && x < n - 5) c = PAL.led[1];
      } else if (weaveK === 'Vault Aperture') {
        const rr = Math.hypot(x - 25, y - 20);
        if (rr > 18.8 && rr < 21.8) c = (y < 20 && x < 26) ? PAL.plat[3] : PAL.plat[1];
        else if (Math.abs(rr - 18.4) < 0.6) c = PAL.led[1];
        else if (Math.abs(rr - 22.0) < 0.6) c = PAL.plat[0];
      } else { // Carbon Vault
        if (x === 1 || x === n - 2 || y === 1 || y === n - 2) c = PAL.plat[2];
        else if (x === 2 || x === n - 3 || y === 2) c = PAL.plat[0];
        if (y === 38) c = PAL.plat[3];
        else if (y === 39) c = PAL.led[1];
        else if (y === 40) c = PAL.plat[0];
      }
      if (y >= 41) {
        c = y === 41 ? PAL.plat[2] : (wrap(x, 6) === 0 ? PAL.carb[0] : PAL.carb[2]);
      }
      bg.d[y * n + x] = c;
    }

    // Foreground precision machined metallic tether anchor
    const fg = K.layer(n);
    const tx = side < 0 ? 12 : n - 13, ty = 37;
    if (tethK === 'Mag-Lock Clamp') {
      rect(fg, tx - 6, 38, 13, 8, PAL.plat[1]);
      rect(fg, tx - 6, 38, 13, 2, PAL.plat[3]);
      rect(fg, tx - 5, 38, 6, 1, PAL.plat[4]);
      rect(fg, tx - 4, 41, 9, 2, PAL.carb[0]);
      rect(fg, tx - 3, 41, 7, 1, PAL.led[1]);
      put(fg, tx - 5, 44, PAL.plat[3]); put(fg, tx + 5, 44, PAL.plat[3]);
      rect(fg, tx - 2, 36, 5, 2, PAL.plat[2]); put(fg, tx - 1, 36, PAL.plat[4]);
    } else if (tethK === 'Carbon Bollard') {
      rect(fg, tx - 4, 35, 9, 13, PAL.carb[1]);
      rect(fg, tx - 4, 35, 2, 13, PAL.plat[2]);
      rect(fg, tx - 5, 33, 11, 3, PAL.plat[3]);
      rect(fg, tx - 5, 33, 5, 1, PAL.plat[4]);
      rect(fg, tx - 4, 37, 9, 1, PAL.led[1]);
      rect(fg, tx - 6, 46, 13, 3, PAL.plat[2]);
    } else { // Hydraulic Winch
      rect(fg, tx - 6, 43, 13, 5, PAL.plat[1]);
      rect(fg, tx - 6, 43, 13, 1, PAL.plat[3]);
      K.ell(fg, tx, 40, 5.2, 5.2, (x, y, nx, ny) => {
        const r2 = nx * nx + ny * ny;
        if (r2 > 0.72) return nx < 0 ? PAL.plat[4] : PAL.plat[2];
        if (r2 < 0.22) return PAL.led[1];
        return (y & 1) ? PAL.plat[1] : PAL.carb[2];
      });
    }
    const fgMask = fg.d.slice();

    // 5-6 machined platinum & carbon-shell balloons
    const bcx = side < 0 ? 27 : 23;
    const B = [];
    for (let k = 0; k < N; k++) {
      const row = k < 3 ? 0 : 1, m = row ? N - 3 : 3, j = row ? k - 3 : k;
      const ax = bcx + (j - (m - 1) / 2) * (row ? 11.2 : 11.6) + LR.range(-0.6, 0.6);
      const ay = (row ? 22 : 11.5) + LR.range(-0.9, 0.9);
      const isCarb = (k % 2 === 1); // alternate mirror-platinum & carbon-LED shells!
      B.push({ k, ax, ay, rx: 4.9, ry: 5.9, row, isCarb, ph: LR.range(0, TAU), freeT: -99, flashT: -99 });
    }

    const sparks = [];
    let sCtr = 0, autoT = 0;

    function drawMetalBalloon(bx, by, rx, ry, isCarb, lightShift, flashA) {
      const x0 = Math.max(0, Math.floor(bx - rx - 1)), x1 = Math.min(n - 1, Math.ceil(bx + rx + 1));
      const y0 = Math.max(0, Math.floor(by - ry - 1)), y1 = Math.min(n - 1, Math.ceil(by + ry + 1));
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        const ny = (y + 0.5 - by) / ry, w = 1 - 0.22 * Math.max(0, ny), nx = (x + 0.5 - bx) / (rx * w);
        const r2 = nx * nx + ny * ny;
        if (r2 > 1) {
          const ox = (x + 0.5 - bx) / ((rx + 1) * w), oy = (y + 0.5 - by) / (ry + 1);
          if (ox * ox + oy * oy <= 1) d[y * n + x] = ink;
          continue;
        }
        let c;
        const spec = nx + 0.35 - lightShift * 0.45 + ny * 0.18;
        if (isCarb) {
          // Matte carbon shell with machined platinum top cap + razor-bright equatorial LED ring!
          if (Math.abs(ny - 0.06) < 0.14) {
            c = Math.abs(nx + lightShift * 0.25) < 0.45 ? PAL.led[2] : PAL.led[1];
          } else if (ny < -0.58) {
            c = spec < -0.05 ? PAL.plat[4] : spec < 0.35 ? PAL.plat[3] : PAL.plat[1];
          } else {
            const weave = ((x + y) & 1) ? 1 : 0;
            c = Math.abs(spec) < 0.22 ? PAL.carb[3] : PAL.carb[weave ? 2 : 1];
            if (r2 > 0.72 && nx > 0.3) c = PAL.plat[1]; // subtle machined rim bounce
          }
        } else {
          // Brushed mirror-platinum with razor-sharp chrome specular band & dark horizon reflection!
          const brush = ((y & 1) && Math.abs(spec) > 0.22) ? -1 : 0;
          if (Math.abs(spec) < 0.17 && ny < 0.55) c = PAL.plat[4];
          else if (Math.abs(spec) < 0.36) c = PAL.plat[3];
          else if (Math.abs(ny - 0.28) < 0.14 && spec > 0.2) c = PAL.plat[0]; // crisp dark chrome reflection band
          else if (r2 > 0.68 && nx > 0.4) c = PAL.plat[2]; // cool rim bounce
          else c = PAL.plat[clamp(1 + (spec < 0 ? 1 : 0) + brush, 0, 3)];
        }
        if (flashA > 0.02) c = addc(c, PAL.led[1], flashA);
        d[y * n + x] = c;
      }
      // Machined platinum collar knot
      const ky = Math.round(by + ry + 1), kx = Math.round(bx);
      put(g, kx, ky, PAL.plat[3]); put(g, kx + 1, ky, PAL.plat[1]);
      put(g, kx, ky + 1, PAL.plat[0]);
    }

    return (t) => {
      for (const tp of g.input.taps()) {
        const tx0 = tp.x * n, ty0 = tp.y * n;
        sCtr++;
        let hit = null, bd = 9;
        for (const b of B) if (t - b.freeT > 6.5) { const dd = Math.hypot(b.ax - tx0, b.ay - ty0); if (dd < bd) { bd = dd; hit = b; } }
        if (hit) {
          hit.flashT = t;
          hit.freeT = t;
        } else {
          for (const b of B) b.flashT = t + b.k * 0.06;
          const avail = B.find(b => t - b.freeT > 6.5);
          if (avail && Math.hypot(tx0 - tx, ty0 - ty) < 12) avail.freeT = t;
        }
        for (let k = 0; k < 10; k++) {
          const ang = (k / 10) * TAU + K.hash(sCtr, k, seed) * 0.4;
          const spd = 9 + K.hash(sCtr, k + 10, seed) * 12;
          sparks.push({ x: tx0, y: ty0, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd, t0: t, c: k % 3 === 0 ? PAL.led[2] : PAL.plat[4] });
        }
      }
      // Periodic auto-release of one balloon
      if (t - autoT > 11.5) {
        autoT = t;
        const idx = Math.floor(K.hash(Math.floor(t), 3, seed) * N);
        if (t > 2 && t - B[idx].freeT > 7) B[idx].freeT = t;
      }

      const dragging = g.input.down && g.input.inside;
      const mx = g.input.x * n, my = g.input.y * n;
      const lightShift = dragging ? clamp((mx - 25) / 22, -1, 1) : Math.sin(t * 0.9 + seed) * 0.45;
      const wind = dragging ? clamp((mx - 25) * 0.09, -2.5, 2.5) : Math.sin(t * 0.7) * 0.55;

      d.set(bg.d);
      // Subtle razor LED pulse glow on backdrop bulkhead/aperture
      const ledPulse = 0.24 + 0.1 * Math.sin(t * 3.2);
      if (weaveK === 'Carbon Vault') spark(g, 25, 39, HALO14, PAL.glow, ledPulse * 0.65);
      else if (weaveK === 'Vault Aperture') spark(g, 25, 20, HALO14, PAL.glow, ledPulse * 0.5);

      const draw = [];
      for (const b of B) {
        const a = t - b.freeT;
        let x = b.ax + Math.sin(t * 0.9 + b.ph) * 1.1 + wind * 1.2;
        let y = b.ay + Math.cos(t * 1.1 + b.ph) * 0.7, sc = 1, tied = true;
        if (a >= 0 && a < 5.0) {
          x += a * (side < 0 ? 1.4 : -1.4); y -= a * 4.8 + a * a * 0.5; sc = Math.max(0.45, 1 - a * 0.09); tied = false;
          if (y < -10) continue;
        } else if (a >= 5.0 && a < 6.5) {
          const u = (a - 5.0) / 1.5; y = n + 10 + (y - n - 10) * (1 - (1 - u) * (1 - u));
        }
        draw.push({ b, x, y, sc, tied });
      }

      // Braided metallic steel tether cables
      for (const D of draw) {
        const kx = D.x, ky = D.y + D.b.ry * D.sc + 1.5;
        if (D.tied) ribbon(g, kx, ky, tx, ty, wind * 1.1 + Math.sin(t + D.b.ph) * 0.8, PAL.plat[2]);
        else for (let j = 0; j < 7; j++) put(g, Math.round(kx + Math.sin(j * 0.7 - t * 6)), Math.round(ky + j), PAL.plat[3]);
      }
      // Balloons back to front
      for (const row of [0, 1]) for (const D of draw) if (D.b.row === row) {
        const fa = t - D.b.flashT;
        const flashA = (fa >= 0 && fa < 0.7) ? (1 - fa / 0.7) * 0.75 : 0;
        drawMetalBalloon(D.x, D.y, D.b.rx * D.sc, D.b.ry * D.sc, D.b.isCarb, lightShift, flashA);
        if (D.b.isCarb) spark(g, Math.round(D.x), Math.round(D.y + 0.4), SP4, PAL.glow, 0.25 + flashA * 0.35);
      }

      for (let i = 0; i < n * n; i++) if (fgMask[i]) d[i] = fgMask[i];
      spark(g, tx, ty + 3, SP6, PAL.glow, ledPulse);

      if (dragging) {
        spark(g, Math.round(mx), Math.round(my), SP6, PAL.plat[4], 0.32);
        put(g, Math.round(mx), Math.round(my), PAL.led[2]);
      }
      for (let i = sparks.length - 1; i >= 0; i--) {
        const p = sparks[i], a = t - p.t0;
        if (a > 0.85 || a < 0) { sparks.splice(i, 1); continue; }
        put(g, Math.round(p.x + p.vx * a), Math.round(p.y + p.vy * a), a < 0.25 ? hx('#ffffff') : p.c);
      }
    };
  }

  // ---- Legendary 2: Singularity Drift (Astral/Space · Black Hole Event Horizon) ----
  function makeSingularityDriftBalloons(g, leg) {
    const { n, d } = g, LR = leg.R;
    const horK = LR.pick(['Solar Amber', 'Quasar Gold', 'Crimson Singularity']);
    const lensK = LR.pick(['Tilted Disc', 'Einstein Ring', 'Twin Jets']);
    const anchK = LR.pick(['Orbital Beacon', 'Asteroid Mooring', 'Gravity Buoy']);
    T(g, 'Edition', 'Legendary · ' + leg.name);
    T(g, 'Horizon', horK);
    T(g, 'Lens', lensK);
    T(g, 'Anchor', anchK);
    T(g, 'Gravity', 'Relativistic');

    const HOR = {
      'Solar Amber': {
        void0: hx('#050614'), void1: hx('#0b0e26'), hole: hx('#04040e'),
        disc: pal(['#6c1814', '#b83218', '#ff7e24', '#ffd258', '#fff8dc']),
        star: hx('#a8d8ff'), glow: hx('#ff8c28'),
        bal: pal(['#0e1024', '#1d2244', '#383c6e', '#ff9e38', '#fff0b8']),
      },
      'Quasar Gold': {
        void0: hx('#080618'), void1: hx('#141030'), hole: hx('#050410'),
        disc: pal(['#5e2412', '#a24c1a', '#e89028', '#ffe47c', '#ffffff']),
        star: hx('#d8e8ff'), glow: hx('#ffaa34'),
        bal: pal(['#120e24', '#261e44', '#463872', '#ffb844', '#fff6cc']),
      },
      'Crimson Singularity': {
        void0: hx('#0c0514'), void1: hx('#1c0c24'), hole: hx('#06030c'),
        disc: pal(['#5c0e1c', '#a81c28', '#ea4c28', '#ffb038', '#fff2c4']),
        star: hx('#ffe2c4'), glow: hx('#ff6228'),
        bal: pal(['#180a1c', '#321434', '#58244e', '#ff7c32', '#ffe8a8']),
      },
    }[horK];

    const seed = LR.int(1, 999), side = LR.sign();
    // Position Black Hole prominently on the open upper-right (or upper-left) so the dark event horizon
    // sphere + warped glowing amber accretion disc read unmistakably behind the tethered balloons!
    const bhx = side < 0 ? 33 : 17, bhy = 18;
    const tilt = side < 0 ? -0.28 : 0.28;
    const ct = Math.cos(tilt), st = Math.sin(tilt);

    // Precompute deep space + warped gravitational-lensing black hole event horizon & amber accretion disc!
    const bg = K.layer(n);
    const stars = [];
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const dx = x - bhx, dy = y - bhy, rr = Math.hypot(dx, dy);
      // Deep space background with subtle warm accretion dust glow
      let c = rr < 26 ? mixFast(HOR.void0, HOR.void1, clamp(1 - rr / 26, 0, 1)) : HOR.void0;

      // Relativistic polar jets (Twin Jets)
      if (lensK === 'Twin Jets') {
        const jx = dx * ct + dy * st, jy = -dx * st + dy * ct;
        const jetW = 1.4 + Math.abs(jy) * 0.11;
        if (Math.abs(jx) < jetW && Math.abs(jy) > 7.0 && Math.abs(jy) < 25) {
          const jv = (1 - Math.abs(jx) / jetW) * (1 - (Math.abs(jy) - 7.0) / 18);
          if (jv > 0.18) c = mixFast(c, jv > 0.55 ? HOR.disc[3] : HOR.disc[1], jv * 0.72);
        }
      }

      // Warped gravitational lensing halo (far side of accretion disc bent OVER and UNDER the event horizon!)
      const lensedR = Math.hypot(dx, dy * 1.04);
      if (lensedR >= 6.4 && lensedR < 14.2) {
        const u = 1 - Math.abs(lensedR - 8.2) / 6.0;
        const arch = clamp(u, 0, 1) * (0.62 + 0.38 * Math.abs(dy / Math.max(1, lensedR)));
        if (arch > 0.16) {
          const idx = Math.min(4, Math.floor(arch * 4.5));
          c = mixFast(c, HOR.disc[idx], clamp(arch * 1.15, 0, 1));
        }
      }
      // Secondary concentric Einstein lensing ring
      if (lensK === 'Einstein Ring' && Math.abs(rr - 16.5) < 1.15) {
        c = mixFast(c, HOR.disc[2], 0.65 * (1 - Math.abs(rr - 16.5) / 1.15));
      }

      // Black hole event horizon shadow sphere (tinted obsidian, never #000000!)
      if (rr < 6.4) {
        c = HOR.hole;
      } else if (rr < 7.2) {
        // Razor-bright photon ring hugging the shadow!
        c = HOR.disc[4];
      }

      // Foreground equatorial accretion disc slashing across the front of the event horizon!
      const rx = dx * ct + dy * st, ry = -dx * st + dy * ct;
      const dr = Math.hypot(rx / 21.5, ry / 3.2);
      if (dr < 1.05 && (ry >= -0.8 || rr >= 6.4)) {
        const doppler = clamp(0.78 - rx * 0.018 * side, 0.55, 1.25);
        const band = clamp((1 - Math.abs(ry) / 3.0) * (1 - Math.max(0, Math.abs(rx) - 9) / 13) * doppler, 0, 1);
        if (band > 0.12) {
          const bi = Math.min(4, Math.floor(band * 4.8));
          c = HOR.disc[bi];
        }
      }
      bg.d[y * n + x] = c;
    }

    for (let k = 0; k < 34; k++) {
      const sx = LR.int(1, n - 2), sy = LR.int(1, n - 2);
      if (Math.hypot(sx - bhx, sy - bhy) > 12) stars.push({ x: sx, y: sy, ph: LR.range(0, TAU) });
    }

    // Orbiting incandescent plasma knots along the warped accretion disc
    const knots = [];
    for (let k = 0; k < 14; k++) knots.push({ a0: (k / 14) * TAU, r: LR.range(8.8, 19.0), sp: LR.range(1.6, 2.8), lensed: k < 5 });

    // Foreground space mooring anchor (back-lit with crisp amber rim toward the event horizon!)
    const fg = K.layer(n);
    const tx = side < 0 ? 9 : n - 10, ty = 37;
    const faceDir = tx < bhx ? 1 : -1;
    if (anchK === 'Orbital Beacon') {
      rect(fg, tx - 3, 36, 7, 14, HOR.bal[1]);
      rect(fg, tx + (faceDir > 0 ? 3 : -3), 36, 1, 14, HOR.disc[3]); // razor-crisp amber rim!
      rect(fg, tx - 4, 34, 9, 2, HOR.bal[2]);
      put(fg, tx + faceDir * 4, 34, HOR.disc[4]);
      put(fg, tx, 33, HOR.disc[3]);
    } else if (anchK === 'Asteroid Mooring') {
      K.ell(fg, tx, 44, 7.5, 6.0, (x, y, nx, ny) => {
        const jag = Math.sin(x * 1.1 + seed) * 0.15 + Math.cos(y * 1.3) * 0.1;
        if (nx * nx + ny * ny > 0.88 + jag) return 0;
        const rim = nx * faceDir - ny * 0.35;
        if (rim > 0.58) return HOR.disc[4];
        if (rim > 0.38) return HOR.disc[2];
        if (K.hash(x >> 1, y >> 1, seed) < 0.28) return HOR.bal[0];
        return HOR.bal[1];
      });
      rect(fg, tx - 1, 36, 3, 2, HOR.bal[2]); put(fg, tx + faceDir, 36, HOR.disc[4]);
    } else { // Gravity Buoy
      K.ell(fg, tx, 41, 5.2, 5.2, (x, y, nx, ny) => {
        const r2 = nx * nx + ny * ny;
        if (r2 < 0.25) return HOR.disc[4];
        if (r2 > 0.72) return nx * faceDir > 0 ? HOR.disc[3] : HOR.bal[2];
        return HOR.bal[1];
      });
      line(fg, tx - 7, 41, tx + 7, 41, HOR.disc[2]);
    }
    const fgMask = fg.d.slice();

    // 5 dark-cosmic balloons sweeping gracefully on the anchor side so the Event Horizon stays wide open!
    const N = 5;
    const B = [];
    const offsets = [
      [-1.5, 9.5, 0], [8.5, 7.5, 0], [18.5, 9.0, 0],
      [2.5, 21.5, 1], [12.5, 24.5, 1],
    ];
    for (let k = 0; k < N; k++) {
      const [ox, oy, row] = offsets[k];
      const ax = side < 0 ? (9 + ox) : (41 - ox);
      const ay = oy + LR.range(-0.8, 0.8);
      B.push({ k, ax, ay, rx: 4.2, ry: 5.0, row, ph: LR.range(0, TAU), freeT: -99 });
    }

    const sparks = [], pulses = [];
    let sCtr = 0, autoT = 0;

    return (t) => {
      for (const tp of g.input.taps()) {
        const tx0 = tp.x * n, ty0 = tp.y * n;
        sCtr++;
        let hit = null, bd = 9;
        for (const b of B) if (t - b.freeT > 6.5) { const dd = Math.hypot(b.ax - tx0, b.ay - ty0); if (dd < bd) { bd = dd; hit = b; } }
        if (hit) {
          hit.freeT = t;
          for (let k = 0; k < 10; k++) sparks.push({ x: hit.ax, y: hit.ay, vx: (K.hash(sCtr, k, seed) - 0.5) * 18, vy: (K.hash(sCtr, k + 10, seed) - 0.5) * 18, t0: t, c: k & 1 ? HOR.disc[4] : HOR.disc[2] });
        } else {
          pulses.push({ x: bhx, y: bhy, t0: t });
          for (let k = 0; k < 10; k++) sparks.push({ x: tx0, y: ty0, vx: (bhx - tx0) * 0.4 + (K.hash(sCtr, k, seed) - 0.5) * 12, vy: (bhy - ty0) * 0.4 + (K.hash(sCtr, k + 8, seed) - 0.5) * 12, t0: t, c: k & 1 ? HOR.disc[3] : HOR.star });
        }
      }
      if (t - autoT > 11.5) {
        autoT = t;
        const idx = Math.floor(K.hash(Math.floor(t), 5, seed) * N);
        if (t > 2 && t - B[idx].freeT > 7) B[idx].freeT = t;
      }

      const dragging = g.input.down && g.input.inside;
      const mx = g.input.x * n, my = g.input.y * n;
      if (dragging && ((t * 14 | 0) % 2 === 0)) {
        sCtr++;
        sparks.push({ x: mx + (K.hash(sCtr, 1, seed) - 0.5) * 6, y: my + (K.hash(sCtr, 2, seed) - 0.5) * 6, vx: (bhx - mx) * 0.35, vy: (bhy - my) * 0.35, t0: t, c: HOR.disc[3] });
      }

      d.set(bg.d);
      // Twinkling deep-space stars
      for (const s of stars) if (Math.sin(t * 2.7 + s.ph) > 0.1) put(g, s.x, s.y, s.ph > 4 ? HOR.disc[4] : HOR.star);

      // Animated superheated plasma knots orbiting the warped accretion disc!
      for (const kn of knots) {
        const a = kn.a0 + t * kn.sp;
        if (kn.lensed) {
          const px = Math.round(bhx + Math.cos(a) * 8.4), py = Math.round(bhy + Math.sin(a) * 8.4);
          put(g, px, py, HOR.disc[4]);
        } else {
          const lx = Math.cos(a) * kn.r, ly = Math.sin(a) * 2.6;
          if (ly < -0.5 && Math.hypot(lx, ly) < 7.2) continue;
          const px = Math.round(bhx + lx * ct - ly * st), py = Math.round(bhy + lx * st + ly * ct);
          put(g, px, py, Math.sin(a) > 0 ? HOR.disc[4] : HOR.disc[3]);
          put(g, px + 1, py, HOR.disc[2]);
        }
      }
      spark(g, bhx, bhy, HALO14, HOR.glow, 0.24 + Math.sin(t * 2.4) * 0.05);

      // Gravitational-lensing shockwave pulses from taps
      for (let i = pulses.length - 1; i >= 0; i--) {
        const p = pulses[i], a = t - p.t0;
        if (a > 0.9 || a < 0) { pulses.splice(i, 1); continue; }
        const rr = 7 + a * 26;
        for (let k = 0; k < 36; k++) {
          const th = (k / 36) * TAU;
          const px = Math.round(p.x + Math.cos(th) * rr), py = Math.round(p.y + Math.sin(th) * rr);
          if (px >= 0 && px < n && py >= 0 && py < n) d[py * n + px] = addc(d[py * n + px], HOR.disc[3], 0.7 * (1 - a / 0.9));
        }
      }

      // Compute balloon positions (subtle gravitational pull toward black hole or drag gravity well!)
      const draw = [];
      for (const b of B) {
        const a = t - b.freeT;
        let x = b.ax + Math.sin(t * 1.0 + b.ph) * 1.1 + (bhx - b.ax) * 0.06;
        let y = b.ay + Math.cos(t * 1.2 + b.ph) * 0.8, sc = 1, tied = true;
        if (dragging) {
          x += clamp((mx - x) * 0.16, -4, 4);
          y += clamp((my - y) * 0.12, -3, 3);
        }
        if (a >= 0 && a < 5.0) {
          // Slingshot orbital arc around the event horizon!
          const ang = a * 2.2;
          x = b.ax + Math.sin(ang) * 7 + a * (side < 0 ? 2.5 : -2.5);
          y = b.ay - a * 4.2 - a * a * 0.4;
          sc = Math.max(0.38, 1 - a * 0.11); tied = false;
          if (y < -10) continue;
        } else if (a >= 5.0 && a < 6.5) {
          const u = (a - 5.0) / 1.5; y = n + 10 + (y - n - 10) * (1 - (1 - u) * (1 - u));
        }
        draw.push({ b, x, y, sc, tied });
      }

      // Glowing relativistic energy tethers
      for (const D of draw) {
        const kx = D.x, ky = D.y + D.b.ry * D.sc + 1.2;
        const bow = (bhx - kx) * 0.12 + Math.sin(t * 1.4 + D.b.ph) * 1.2;
        if (D.tied) ribbon(g, kx, ky, tx, ty, bow, HOR.disc[2]);
        else for (let j = 0; j < 7; j++) put(g, Math.round(kx + Math.sin(j - t * 6)), Math.round(ky + j), HOR.disc[3]);
      }

      // Event-horizon back-lit cosmic balloons!
      for (const row of [0, 1]) for (const D of draw) if (D.b.row === row) {
        const { b, x: bx, y: by, sc } = D, rx = b.rx * sc, ry = b.ry * sc;
        const vx = bhx - bx, vy = bhy - by, vl = Math.max(1, Math.hypot(vx, vy));
        const ldx = vx / vl, ldy = vy / vl; // exact vector toward the blazing accretion disc!
        const x0 = Math.max(0, Math.floor(bx - rx - 1)), x1 = Math.min(n - 1, Math.ceil(bx + rx + 1));
        const y0 = Math.max(0, Math.floor(by - ry - 1)), y1 = Math.min(n - 1, Math.ceil(by + ry + 1));
        for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
          const ny = (y + 0.5 - by) / ry, w = 1 - 0.22 * Math.max(0, ny), nx = (x + 0.5 - bx) / (rx * w);
          const r2 = nx * nx + ny * ny;
          if (r2 > 1) {
            const ox = (x + 0.5 - bx) / ((rx + 1) * w), oy = (y + 0.5 - by) / (ry + 1);
            if (ox * ox + oy * oy <= 1) d[y * n + x] = HOR.hole;
            continue;
          }
          const toward = nx * ldx + ny * ldy;
          let c;
          if (r2 > 0.56 && toward > 0.48) c = HOR.bal[4]; // blazing white-gold rim facing black hole!
          else if (r2 > 0.36 && toward > 0.2) c = HOR.bal[3]; // amber accretion rim spill
          else if (toward > -0.22) c = HOR.bal[2];
          else c = HOR.bal[1];
          // Crisp single-pixel starlight specular glint on opposite dark side
          if (Math.hypot(nx + ldx * 0.42, ny + ldy * 0.42) < 0.16) c = HOR.star;
          d[y * n + x] = c;
        }
        put(g, Math.round(bx), Math.round(by + ry + 1), HOR.disc[2]);
      }

      for (let i = 0; i < n * n; i++) if (fgMask[i]) d[i] = fgMask[i];
      if (anchK === 'Orbital Beacon' && (((t * 3 | 0) & 1) === 0)) spark(g, tx, 33, SP4, HOR.glow, 0.55);

      if (dragging) spark(g, Math.round(mx), Math.round(my), SP6, HOR.glow, 0.45);
      for (let i = sparks.length - 1; i >= 0; i--) {
        const p = sparks[i], a = t - p.t0;
        if (a > 0.95 || a < 0) { sparks.splice(i, 1); continue; }
        put(g, Math.round(p.x + p.vx * a), Math.round(p.y + p.vy * a), p.c);
      }
    };
  }

  // ---- Legendary 3: Mecha Gantry (Futuristic · Mecha Hangar Gantry) ----
  function makeMechaGantryBalloons(g, leg) {
    const { n, d } = g, LR = leg.R;
    const bayK = LR.pick(['Cryo-Steel', 'Gunmetal Ops', 'Orbital Dock']);
    const gantK = LR.pick(['Overhead Crane', 'Twin Launch Arms', 'Blast Doors']);
    const payK = LR.pick(['Armored Pods', 'Plasma Cells', 'Recon Drones']);
    T(g, 'Edition', 'Legendary · ' + leg.name);
    T(g, 'Bay', bayK);
    T(g, 'Gantry', gantK);
    T(g, 'Payload', payK);
    T(g, 'Status', 'Launch Ready');

    const BAY = {
      'Cryo-Steel': {
        steel: pal(['#0b1220', '#18263a', '#304866', '#6080a2', '#a8c4e0']),
        plasma: pal(['#0c5878', '#22dcff', '#b8f8ff']),
        amber: pal(['#8a420c', '#ffaa22', '#fff09e']),
        pGlow: hx('#1ed4ff'), aGlow: hx('#ffa41c'),
      },
      'Gunmetal Ops': {
        steel: pal(['#0d0f18', '#1e2232', '#3a4258', '#6a7490', '#b0bacf']),
        plasma: pal(['#8a300e', '#ff7e22', '#ffe89c']),
        amber: pal(['#8c1c18', '#ff4a2a', '#ffd062']),
        pGlow: hx('#ff7620'), aGlow: hx('#ff5228'),
      },
      'Orbital Dock': {
        steel: pal(['#080e1c', '#14223a', '#2a4264', '#56789c', '#9ec0e0']),
        plasma: pal(['#0c6458', '#22f0cc', '#c0fff2']),
        amber: pal(['#94540e', '#ffb824', '#fff2a4']),
        pGlow: hx('#1ee8c4'), aGlow: hx('#ffb220'),
      },
    }[bayK];

    const seed = LR.int(1, 999), side = LR.sign();
    const ink = BAY.steel[0];

    // Precompute industrial sci-fi steel hangar bay, gantry trusses, hazard chevrons & plasma vents
    const bg = K.layer(n);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      let c = BAY.steel[0];
      if (gantK === 'Blast Doors') {
        const seam = Math.abs(x - 25);
        c = seam < 2 ? BAY.plasma[0] : (wrap(y, 8) === 0 ? BAY.steel[0] : BAY.steel[1]);
        if (seam === 2) c = BAY.steel[3];
        if (y === 20 || y === 21) c = ((x + y) & 3) < 2 ? BAY.amber[1] : BAY.steel[0]; // hazard stripe band
      } else {
        // Steel wall bay panels & diagonal cross-trusses
        const panel = (wrap(x, 12) === 0 || wrap(y, 12) === 0);
        c = panel ? BAY.steel[0] : BAY.steel[1];
        if (bayK === 'Orbital Dock' && y > 6 && y < 26 && x > 8 && x < n - 9) {
          c = BAY.steel[0]; // viewport into orbital space
        } else if (x < 9 || x > n - 10) {
          // Industrial diagonal gantry trusses along bay walls
          if (wrap(x + y, 7) === 0 || wrap(x - y + 50, 7) === 0) c = BAY.steel[2];
        }
      }
      bg.d[y * n + x] = c;
    }
    if (bayK === 'Orbital Dock' && gantK !== 'Blast Doors') {
      for (let k = 0; k < 18; k++) put(bg, LR.int(10, n - 11), LR.int(8, 24), BAY.steel[4]);
    }

    // Gantry top architecture
    if (gantK === 'Overhead Crane') {
      rect(bg, 0, 0, n, 6, BAY.steel[2]);
      rect(bg, 0, 5, n, 1, BAY.steel[3]);
      // Hazard chevron caution stripe on crane beam!
      for (let x = 2; x < n - 2; x++) {
        put(bg, x, 3, ((x >> 1) & 1) ? BAY.amber[1] : BAY.steel[0]);
        put(bg, x, 4, (((x + 1) >> 1) & 1) ? BAY.amber[1] : BAY.steel[0]);
      }
      rect(bg, 10, 6, 2, 4, BAY.steel[3]); rect(bg, n - 12, 6, 2, 4, BAY.steel[3]);
    } else if (gantK === 'Twin Launch Arms') {
      for (let r = 0; r < 14; r++) {
        rect(bg, 0, 10 + r, 5 + (r < 5 ? r : 4), 1, r & 1 ? BAY.steel[2] : BAY.steel[1]);
        rect(bg, n - 5 - (r < 5 ? r : 4), 10 + r, 5 + (r < 5 ? r : 4), 1, r & 1 ? BAY.steel[2] : BAY.steel[1]);
      }
      line(bg, 5, 11, 12, 16, BAY.steel[3]); line(bg, n - 6, 11, n - 13, 16, BAY.steel[3]);
      rect(bg, 1, 14, 4, 2, BAY.amber[1]); rect(bg, n - 5, 14, 4, 2, BAY.amber[1]);
    } else {
      rect(bg, 0, 0, n, 4, BAY.steel[2]);
      rect(bg, 0, 4, n, 1, BAY.steel[3]);
    }

    // Reinforced lower hangar deck + glowing plasma exhaust vents (y=41..49)
    for (let y = 40; y < n; y++) for (let x = 0; x < n; x++) {
      let c = y === 40 ? BAY.steel[3] : y === 41 ? BAY.steel[2] : BAY.steel[1];
      if (y === 41 && ((x >> 1) & 1)) c = BAY.amber[0];
      // Twin recessed glowing plasma vent grates!
      const inVent = y >= 43 && y <= 47 && ((x >= 18 && x <= 31) || (x >= 35 && x <= 44));
      if (inVent) {
        c = (wrap(x, 3) === 0) ? BAY.steel[0] : (y === 45 ? BAY.plasma[2] : BAY.plasma[1]);
      }
      bg.d[y * n + x] = c;
    }

    // Telemetry sidebar panel on right gantry column
    rect(bg, n - 7, 25, 6, 14, BAY.steel[0]);
    line(bg, n - 7, 25, n - 7, 38, BAY.steel[3]);

    // Foreground steel gantry mooring clamp on left/right deck
    const fg = K.layer(n);
    const tx = side < 0 ? 11 : 12, ty = 37;
    rect(fg, tx - 5, 38, 11, 10, BAY.steel[2]);
    rect(fg, tx - 5, 38, 11, 1, BAY.steel[4]);
    rect(fg, tx - 4, 40, 9, 2, BAY.steel[0]);
    for (let x = tx - 4; x < tx + 5; x++) put(fg, x, 43, ((x >> 1) & 1) ? BAY.amber[1] : BAY.steel[0]);
    rect(fg, tx - 2, 36, 5, 2, BAY.steel[3]);
    const fgMask = fg.d.slice();

    // Amber warning beacon coordinates mounted cleanly on outer gantry rails
    const beacons = gantK === 'Twin Launch Arms' ? [[4, 14], [n - 5, 14], [tx, 39]] : [[4, 6], [n - 5, 6], [tx, 39]];

    // 5-6 armored sci-fi aerostat balloons
    const N = LR.int(5, 6);
    const B = [];
    for (let k = 0; k < N; k++) {
      const row = k < 3 ? 0 : 1, m = row ? N - 3 : 3, j = row ? k - 3 : k;
      const ax = 24 + (j - (m - 1) / 2) * (row ? 10.6 : 10.8) + LR.range(-0.5, 0.5);
      const ay = (row ? 23.5 : 13.0) + LR.range(-0.8, 0.8);
      B.push({ k, ax, ay, rx: 4.7, ry: 5.6, row, ph: LR.range(0, TAU), launchT: -99 });
    }

    // Rising plasma exhaust mist particles from floor vents
    const mist = [];
    for (let k = 0; k < 14; k++) mist.push({ x0: k < 9 ? LR.range(19, 31) : LR.range(36, 44), y0: LR.range(0, 14), v: LR.range(6, 11), ph: LR.range(0, TAU) });
    const sparks = [];
    let sCtr = 0, alarmT = -99, autoT = 0;

    return (t) => {
      for (const tp of g.input.taps()) {
        const tx0 = tp.x * n, ty0 = tp.y * n;
        sCtr++;
        let hit = null, bd = 9;
        for (const b of B) if (t - b.launchT > 6.5) { const dd = Math.hypot(b.ax - tx0, b.ay - ty0); if (dd < bd) { bd = dd; hit = b; } }
        if (hit) {
          hit.launchT = t;
          for (let k = 0; k < 10; k++) sparks.push({ x: hit.ax, y: hit.ay + hit.ry, vx: (K.hash(sCtr, k, seed) - 0.5) * 16, vy: 5 + K.hash(sCtr, k + 10, seed) * 10, t0: t, c: k & 1 ? BAY.plasma[2] : BAY.amber[1] });
        } else {
          alarmT = t;
          for (let k = 0; k < 12; k++) sparks.push({ x: 25 + (K.hash(sCtr, k, seed) - 0.5) * 18, y: 44, vx: (K.hash(sCtr, k + 5, seed) - 0.5) * 10, vy: -14 - K.hash(sCtr, k + 12, seed) * 12, t0: t, c: k % 3 === 0 ? BAY.amber[2] : BAY.plasma[2] });
        }
      }
      if (t - autoT > 11.0) {
        autoT = t;
        const idx = Math.floor(K.hash(Math.floor(t), 9, seed) * N);
        if (t > 2 && t - B[idx].launchT > 7) B[idx].launchT = t;
      }

      const dragging = g.input.down && g.input.inside;
      const mx = g.input.x * n, my = g.input.y * n;
      const draftX = dragging ? clamp((mx - 25) * 0.12, -3, 3) : Math.sin(t * 0.8 + seed) * 0.6;
      const alarm = (t - alarmT >= 0 && t - alarmT < 2.2);

      d.set(bg.d);
      // Glowing plasma vent shimmer + upward vent bloom
      const ventPulse = (alarm ? 0.55 : 0.32) + Math.sin(t * 6.5) * 0.08;
      spark(g, 25, 45, HALO14, BAY.pGlow, ventPulse);
      spark(g, 39, 45, SP6, BAY.pGlow, ventPulse * 0.85);

      // Rising plasma vent particles
      for (const m of mist) {
        const age = wrap(t * m.v + m.y0, 15);
        const px = Math.round(m.x0 + draftX * age * 0.25 + Math.sin(t * 3 + m.ph) * 0.8);
        const py = Math.round(44 - age);
        if (py > 26 && px >= 1 && px < n - 1) put(g, px, py, age < 5 ? BAY.plasma[2] : BAY.plasma[1]);
      }

      // Live telemetry sidebar bars on right gantry pylon
      for (let r = 0; r < 5; r++) {
        const w = 1 + Math.floor((Math.sin(t * 3.8 + r * 1.3) * 0.5 + 0.5) * 3.8);
        const col = (alarm || r === 0) ? BAY.amber[1] : BAY.plasma[1];
        rect(g, n - 6, 27 + r * 2, w, 1, col);
      }

      // Compute aerostat balloon positions
      const draw = [];
      for (const b of B) {
        const a = t - b.launchT;
        let x = b.ax + Math.sin(t * 1.1 + b.ph) * 0.9 + draftX * 1.2;
        let y = b.ay + Math.cos(t * 1.5 + b.ph) * 0.7, sc = 1, tied = true, thrust = false;
        if (a >= 0 && a < 4.5) {
          y -= a * 6.5 + a * a * 1.4; sc = Math.max(0.5, 1 - a * 0.08); tied = false; thrust = true;
          if (y < -12) continue;
        } else if (a >= 4.5 && a < 6.5) {
          const u = (a - 4.5) / 2.0; y = n + 10 + (y - n - 10) * (1 - (1 - u) * (1 - u));
        }
        draw.push({ b, x, y, sc, tied, thrust });
      }

      // Heavy steel gantry cables
      for (const D of draw) {
        const kx = D.x, ky = D.y + D.b.ry * D.sc + 1.5;
        if (D.tied) ribbon(g, kx, ky, tx, ty, draftX * 0.9 + Math.sin(t + D.b.ph) * 0.7, BAY.steel[3]);
      }

      // Armored / Plasma-Cell / Recon-Drone aerostats!
      for (const row of [0, 1]) for (const D of draw) if (D.b.row === row) {
        const { b, x: bx, y: by, sc, thrust } = D, rx = b.rx * sc, ry = b.ry * sc;
        const x0 = Math.max(0, Math.floor(bx - rx - 1)), x1 = Math.min(n - 1, Math.ceil(bx + rx + 1));
        const y0 = Math.max(0, Math.floor(by - ry - 1)), y1 = Math.min(n - 1, Math.ceil(by + ry + 1));
        for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
          const ny = (y + 0.5 - by) / ry, w = 1 - 0.2 * Math.max(0, ny), nx = (x + 0.5 - bx) / (rx * w);
          const r2 = nx * nx + ny * ny;
          if (r2 > 1) {
            const ox = (x + 0.5 - bx) / ((rx + 1) * w), oy = (y + 0.5 - by) / (ry + 1);
            if (ox * ox + oy * oy <= 1) d[y * n + x] = ink;
            continue;
          }
          let c;
          if (payK === 'Plasma Cells') {
            if (Math.abs(ny) > 0.62) c = nx < 0 ? BAY.steel[3] : BAY.steel[1]; // armored end-caps
            else if (Math.abs(ny) < 0.1) c = BAY.steel[2]; // metallic containment ring
            else if (Math.abs(nx + 0.15) < 0.3 && Math.abs(ny) < 0.45) c = BAY.plasma[2]; // glowing plasma core!
            else if (Math.abs(nx) < 0.65) c = BAY.plasma[1];
            else c = BAY.plasma[0];
          } else if (payK === 'Recon Drones') {
            if (Math.hypot(nx, ny) < 0.3) c = (b.k & 1) ? BAY.amber[2] : BAY.plasma[2]; // glowing optic lens!
            else if (Math.hypot(nx, ny) < 0.46) c = BAY.steel[0];
            else if (Math.abs(ny) < 0.13) c = BAY.steel[4]; // chrome equator seam
            else c = ny > 0.6 ? BAY.plasma[1] : nx < -0.2 ? BAY.steel[4] : nx < 0.35 ? BAY.steel[3] : BAY.steel[2];
          } else { // Armored Pods
            if (Math.abs(ny - 0.32) < 0.12) c = ((x >> 1) & 1) ? BAY.amber[1] : BAY.steel[0]; // hazard caution band
            else if (Math.hypot(nx, ny + 0.12) < 0.22) c = BAY.plasma[2]; // crisp plasma pressure core
            else if (ny > 0.68) c = BAY.plasma[1]; // subtle upward plasma vent bounce light!
            else c = nx < -0.22 ? BAY.steel[4] : nx < 0.32 ? BAY.steel[3] : BAY.steel[2];
          }
          d[y * n + x] = c;
        }
        if (payK === 'Plasma Cells') spark(g, Math.round(bx), Math.round(by), SP4, BAY.pGlow, 0.2);
        if (payK === 'Recon Drones') put(g, Math.round(bx), Math.round(by - ry - 1), BAY.steel[4]); // micro antenna fin
        if (thrust) {
          // Vertical launch booster flame!
          const fy = Math.round(by + ry + 1);
          rect(g, Math.round(bx) - 1, fy, 3, 3, BAY.plasma[2]);
          rect(g, Math.round(bx), fy + 3, 1, 4, BAY.amber[1]);
          spark(g, Math.round(bx), fy + 2, SP6, BAY.aGlow, 0.55);
        } else {
          put(g, Math.round(bx), Math.round(by + ry + 1), BAY.steel[3]);
        }
      }

      for (let i = 0; i < n * n; i++) if (fgMask[i]) d[i] = fgMask[i];

      // Alternating flashing amber warning beacons (tight mechanical glow so balloons stay razor-clean!)
      beacons.forEach(([bx, by], idx) => {
        const on = alarm ? (((t * 10 | 0) & 1) === 0) : (((Math.floor(t * 2.5) + idx) % 2) === 0);
        put(g, bx, by, on ? BAY.amber[2] : BAY.amber[0]);
        if (on) spark(g, bx, by, SP4, BAY.aGlow, alarm ? 0.65 : 0.48);
      });

      if (dragging) {
        const rx = Math.round(mx), ry = Math.round(my);
        put(g, rx - 3, ry - 3, BAY.amber[2]); put(g, rx + 3, ry - 3, BAY.amber[2]);
        put(g, rx - 3, ry + 3, BAY.amber[2]); put(g, rx + 3, ry + 3, BAY.amber[2]);
        put(g, rx, ry, BAY.plasma[2]);
        spark(g, rx, ry, SP4, BAY.aGlow, 0.32);
      }
      for (let i = sparks.length - 1; i >= 0; i--) {
        const p = sparks[i], a = t - p.t0;
        if (a > 0.9 || a < 0) { sparks.splice(i, 1); continue; }
        put(g, Math.round(p.x + p.vx * a), Math.round(p.y + p.vy * a), p.c);
      }
    };
  }

  add({
    name: 'Balloons', countTraits: ["Style","Tied to","Rare Find"], seed: 0, sizes: [50], fps: 12,
    interactive: 'Tap a balloon to pop it in a confetti burst, tap the knot to release one, or drag across the sky to blow a playful gust of wind.',
    recipe: 'A bunch of glossy balloons tied to a garden chair, gate, mailbox, picnic basket or bicycle, bobbing on their ribbons under bunting across shifting skies. Tap a balloon to pop it in a burst of confetti, tap the tie to set one free, or drag across the sky to blow a playful gust of wind.',
    make(R, U, g) {
      const leg = legOf(g, 'Balloons', ['Aero Platinum', 'Singularity Drift', 'Mecha Gantry']);
      if (leg) {
        if (leg.id === 0) return makeAeroPlatinumBalloons(g, leg);
        if (leg.id === 1) return makeSingularityDriftBalloons(g, leg);
        return makeMechaGantryBalloons(g, leg);
      }

      const { n, d } = g, seed = R.int(1, 999);
      const setK = choose(R, g, 'Party', [['Party', 22], ['Pastel', 18], ['Sunny', 18], ['Jewel', 16], ['Berry', 14], ['Coastal', 12]]);
      const styleK = choose(R, g, 'Classic', [['Classic', 32], ['Polka Dot', 22], ['Striped', 18], ['Heart Foil', 16], ['Star Foil', 12]]);
      const tieK = choose(R, g, 'Garden Chair', [['Garden Chair', 24], ['White Gate', 22], ['Mailbox', 20], ['Picnic Basket', 18], ['Bicycle', 16]]);
      const skyK = choose(R, g, 'Blue Sky', [['Blue Sky', 24], ['Golden Hour', 22], ['Sunset Rose', 20], ['Morning Mist', 18], ['Starlight Dusk', 16]]);
      const N = g.home ? 6 : R.int(4, 7);
      const side = g.home ? -1 : R.sign();
      const buntK = choose(R, g, 'Flags', ['Flags', 'Pennants']);
      const off = g.home ? 0 : R.range(0, 4);

      const rf = rareOf(g, 'Balloons', 'Sunburst Foil', 'Garden Bluebird');
      const E = extraOf(g, 'Balloons');
      const horizK = g.home ? 'Garden Hedge' : wpick(E, [['Garden Hedge', 24], ['Ferris Wheel', 20], ['Cottage Roofs', 20], ['Park Gazebo', 18], ['Rolling Hills', 18]]);
      const lawnK = g.home ? 'Green Lawn' : wpick(E, [['Green Lawn', 24], ['Wild Daisies', 22], ['Gift Pile', 18], ['Pinwheels', 18], ['Picnic Quilt', 18]]);

      T(g, 'Edition', 'Standard');
      T(g, 'Balloons', setK);
      T(g, 'Style', styleK);
      T(g, 'Tied to', tieK);
      T(g, 'Sky', skyK);
      T(g, 'Horizon', horizK);
      T(g, 'Lawn', lawnK);
      T(g, 'Rare Find', rf.label);

      const SK = BSKIES[skyK], sky = SK.sky;
      const BS = R.shuffle(BSETS[setK].slice());

      // ---- Static background: sky gradient, sun/moon, far hills/trees, lawn
      const bg = K.layer(n), H = 38;
      for (let y = 0; y < H; y++) for (let x = 0; x < n; x++) {
        const v = y / H * (sky.length - 0.01), b = Math.floor(v);
        bg.d[y * n + x] = sky[(v - b > 0.75 && X.dith4(x, y) < (v - b - 0.75) * 4) ? Math.min(sky.length - 1, b + 1) : b];
      }
      // Low golden/sunset sun disc or twilight moon
      if (skyK === 'Golden Hour' || skyK === 'Sunset Rose') {
        const sx = side < 0 ? 41 : 9, sy = skyK === 'Golden Hour' ? 28 : 31;
        K.ell(bg, sx, sy, 5.5, 5.5, mixFast(SK.sun, sky[4], 0.45));
        K.ell(bg, sx, sy, 3.6, 3.6, SK.sun);
      } else if (SK.night) {
        const mx0 = side < 0 ? 41 : 9;
        K.ell(bg, mx0, 8, 3.4, 3.4, SK.sun);
        K.ell(bg, mx0 + 1.5, 7.2, 3.0, 3.0, sky[1]);
      }
      const TR = K.tones(mix(hx(SK.grass), SK.haze, 0.35)), GR = K.tones(hx(SK.grass)), ground = new Uint8Array(n * n);
      // Extra shown-only Horizon silhouette behind the garden treeline (zero frame cost!)
      const hSide = side < 0 ? 39 : 11;
      const silC = mixFast(TR[1], SK.haze, 0.45), silL = mixFast(TR[3], SK.sun, 0.25);
      if (horizK === 'Ferris Wheel') {
        const fwR = 8.5, fcy = H - 9;
        for (let k = 0; k < 24; k++) {
          const ang = (k / 24) * TAU;
          put(bg, Math.round(hSide + Math.cos(ang) * fwR), Math.round(fcy + Math.sin(ang) * fwR), silC);
          if (k % 3 === 0) line(bg, hSide, fcy, Math.round(hSide + Math.cos(ang) * fwR), Math.round(fcy + Math.sin(ang) * fwR), silC);
          if (k % 4 === 0) put(bg, Math.round(hSide + Math.cos(ang) * (fwR + 1)), Math.round(fcy + Math.sin(ang) * (fwR + 1)), BUNT[k % 5]);
        }
        line(bg, hSide, fcy, hSide - 4, H, silC); line(bg, hSide, fcy, hSide + 4, H, silC);
      } else if (horizK === 'Cottage Roofs') {
        for (const [rx0, rw, rh] of [[hSide - 6, 8, 6], [hSide + 2, 7, 5]]) {
          rect(bg, rx0, H - rh, rw, rh, silL);
          poly(bg, [rx0 - 1, H - rh, rx0 + (rw >> 1), H - rh - 4, rx0 + rw, H - rh], mixFast(hx('#b84c3c'), SK.haze, 0.35));
          put(bg, rx0 + (rw >> 1), H - rh + 2, SK.night ? hx('#ffe688') : silC);
        }
      } else if (horizK === 'Park Gazebo') {
        rect(bg, hSide - 5, H - 7, 1, 7, silL); rect(bg, hSide + 4, H - 7, 1, 7, silL);
        rect(bg, hSide - 1, H - 7, 2, 7, silC);
        poly(bg, [hSide - 6, H - 7, hSide, H - 12, hSide + 6, H - 7], silL);
        put(bg, hSide, H - 13, SK.sun);
      } else if (horizK === 'Rolling Hills') {
        for (let x = 0; x < n; x++) {
          const hy = Math.round(H - 6 - Math.sin(x * 0.11 + seed) * 3.5);
          for (let y = hy; y < H; y++) bg.d[y * n + x] = y === hy ? silL : silC;
        }
      }
      for (let x = 0; x < n; x++) {
        const h = Math.max(1, 3 + Math.round(2.2 * Math.sin(x * 0.33 + seed) + 1.4 * Math.sin(x * 0.71 + seed * 2)));
        for (let y = H - h; y < H + 2; y++) { bg.d[y * n + x] = y === H - h ? TR[3] : y < H - h + 2 ? TR[2] : TR[1]; ground[y * n + x] = 1; }
      }
      for (let y = H + 2; y < n; y++) for (let x = 0; x < n; x++) {
        ground[y * n + x] = 1;
        bg.d[y * n + x] = y === H + 2 ? GR[1] : (y < H + 5 ? GR[2] : (K.hash(x >> 1, y, seed) < 0.12 ? GR[3] : GR[2]));
      }
      // Extra shown-only Lawn diversity prop opposite the tie anchor (baked into bg, zero frame cost!)
      const lSide = side < 0 ? 33 : 5;
      if (lawnK === 'Wild Daisies') {
        for (let k = 0; k < 12; k++) {
          const dx = 3 + ((k * 13 + seed) % (n - 6)), dy = H + 3 + ((k * 5 + seed) % (n - H - 4));
          put(bg, dx, dy, hx('#ffe248'));
          put(bg, dx - 1, dy, hx('#ffffff')); put(bg, dx + 1, dy, hx('#ffffff')); put(bg, dx, dy - 1, hx('#ffffff'));
        }
      } else if (lawnK === 'Gift Pile') {
        for (const [gx0, gy0, gw, gh, ci] of [[lSide, 42, 7, 6, 0], [lSide + 6, 44, 6, 4, 2]]) {
          rect(bg, gx0, gy0, gw, gh, BUNT[ci]);
          rect(bg, gx0 + (gw >> 1), gy0, 1, gh, BUNT[1]);
          rect(bg, gx0, gy0 + 2, gw, 1, BUNT[1]);
          put(bg, gx0 + (gw >> 1), gy0 - 1, BUNT[1]);
        }
      } else if (lawnK === 'Pinwheels') {
        for (const [px0, py0, ci] of [[lSide + 2, 42, 0], [lSide + 9, 43, 2]]) {
          line(bg, px0, py0, px0, n - 1, hx('#c8b090'));
          put(bg, px0, py0, hx('#ffffff'));
          put(bg, px0 - 1, py0 - 1, BUNT[ci]); put(bg, px0 + 1, py0 - 1, BUNT[(ci + 1) % 5]);
          put(bg, px0 - 1, py0 + 1, BUNT[(ci + 2) % 5]); put(bg, px0 + 1, py0 + 1, BUNT[(ci + 3) % 5]);
        }
      } else if (lawnK === 'Picnic Quilt') {
        for (let y = 43; y < n; y++) for (let x = lSide - 2; x < lSide + 14; x++) {
          if (x >= 0 && x < n) bg.d[y * n + x] = (((x >> 1) + (y >> 1)) & 1) ? hx('#e65864') : hx('#faf0e4');
        }
      }

      // ---- 5 distinct foreground anchors
      const fg = K.layer(n), WD = K.tones(mix(hx('#a8743e'), SK.haze, SK.night ? 0.35 : 0.08));
      const WP = pal(['#667688', '#96a6b4', '#bcc8d2', '#d4dce2']).map(c => SK.night ? mixFast(c, SK.haze, 0.4) : c);
      let tx, ty;
      if (tieK === 'Garden Chair') {
        const x0 = side < 0 ? 2 : n - 19;
        rect(fg, x0, 33, 17, 3, WD[2]); rect(fg, x0, 33, 17, 1, WD[3]);
        rect(fg, x0, 43, 17, 2, WD[2]); rect(fg, x0, 44, 17, 1, WD[1]);
        for (const px of [x0, x0 + 15]) { rect(fg, px, 31, 2, n - 31, WD[2]); rect(fg, px, 31, 1, n - 31, WD[3]); }
        for (let k = 1; k <= 3; k++) { const sx = x0 + k * 4 - 1; rect(fg, sx, 36, 2, 7, WD[2]); for (let y = 36; y < 43; y++) put(fg, sx + 1, y, WD[1]); }
        rect(fg, x0 - 2, 46, 21, 2, WD[2]); rect(fg, x0 - 2, 47, 21, 1, WD[1]);
        tx = side < 0 ? x0 + 14 : x0 + 2; ty = 34;
      } else if (tieK === 'White Gate') {
        const px = side < 0 ? 6 : n - 9;
        for (let k = -4; k <= 4; k++) {
          if (k === 0) continue;
          const xx = side < 0 ? px + 4 + (k + 4) * 4 : px - 4 - (k + 4) * 4;
          if (xx < -2 || xx > n) continue;
          rect(fg, xx, 37, 3, n - 37, WP[2]); rect(fg, xx, 37, 1, n - 37, WP[3]); put(fg, xx + 1, 36, WP[2]);
        }
        rect(fg, side < 0 ? px + 3 : 0, 40, side < 0 ? n : px, 2, WP[1]);
        rect(fg, px, 29, 4, n - 29, WD[2]); rect(fg, px, 29, 1, n - 29, WD[3]); rect(fg, px + 3, 29, 1, n - 29, WD[1]);
        rect(fg, px - 1, 27, 6, 2, WD[3]); rect(fg, px, 26, 4, 1, WD[3]);
        tx = px + 2; ty = 30;
      } else if (tieK === 'Mailbox') {
        const px = side < 0 ? 9 : n - 13;
        rect(fg, px, 36, 4, n - 36, WD[2]); rect(fg, px, 36, 1, n - 36, WD[3]); rect(fg, px + 3, 36, 1, n - 36, WD[1]);
        const MB = K.tones(hx('#4876a8'));
        rect(fg, px - 4, 29, 12, 7, MB[2]); rect(fg, px - 3, 28, 10, 1, MB[3]);
        rect(fg, px - 4, 29, 4, 7, MB[1]); // front door
        rect(fg, px + 4, 30, 1, 4, hx('#e64642')); put(fg, px + 5, 30, hx('#ff7a70')); // red flag
        tx = px + 2; ty = 37;
      } else if (tieK === 'Picnic Basket') {
        const x0 = side < 0 ? 4 : n - 22;
        const WK = K.tones(hx('#c68a46'));
        rect(fg, x0, 38, 18, 10, WK[2]);
        for (let y = 39; y < 48; y++) for (let x = x0; x < x0 + 18; x++) if ((x + y) & 1) put(fg, x, y, WK[1]);
        rect(fg, x0 - 1, 36, 20, 3, WK[3]); rect(fg, x0 - 1, 38, 20, 1, WK[0]);
        // Checkered cloth corner peeking out
        for (let y = 37; y < 42; y++) for (let x = x0 + 2; x < x0 + 7; x++) put(fg, x, y, ((x + y) & 1) ? hx('#e65862') : hx('#faf0ea'));
        // Basket handle arch
        for (let x = x0 + 4; x <= x0 + 13; x++) {
          const hy = Math.round(36 - Math.sin(((x - (x0 + 4)) / 9) * Math.PI) * 5);
          put(fg, x, hy, WK[0]); put(fg, x, hy + 1, WK[3]);
        }
        tx = x0 + 9; ty = 32;
      } else { // Bicycle handlebars & wicker basket
        const x0 = side < 0 ? 8 : n - 12;
        const BK = K.tones(hx('#468c8e')), WK = K.tones(hx('#c48844'));
        rect(fg, x0, 34, 2, n - 34, BK[2]); put(fg, x0, 34, BK[3]); // stem
        line(fg, x0 - 6, 33, x0 + 7, 33, BK[3]); // handlebar
        rect(fg, x0 - 8, 32, 3, 2, hx('#3a2c38')); rect(fg, x0 + 6, 32, 3, 2, hx('#3a2c38')); // grips
        rect(fg, x0 - 4, 35, 10, 7, WK[2]);
        for (let y = 36; y < 42; y++) for (let x = x0 - 3; x < x0 + 5; x++) if ((x + y) & 1) put(fg, x, y, WK[1]);
        K.ell(fg, x0 + 1, 48, 6, 6, (x, y, nx, ny) => (nx * nx + ny * ny > 0.65 ? hx('#2c2e3c') : BK[1]));
        tx = x0 + 1; ty = 33;
      }
      const fgMask = fg.d.slice();

      // ---- Balloon bunch
      const top = Math.ceil(N / 2), bcx = clamp(tx - side * 9, 17, 33);
      const B = [];
      for (let k = 0; k < N; k++) {
        const row = k < top ? 0 : 1, m = row ? N - top : top, j = row ? k - top : k;
        const ax = bcx + (j - (m - 1) / 2) * (row ? 9.8 : 10.4) + R.range(-0.9, 0.9);
        const ay = (row ? 21.5 : 12.2) + R.range(-1.2, 1.2);
        const col = hx(BS[k % BS.length]), tn = K.tones(col);
        const shape = (styleK === 'Heart Foil' && k < 2) ? 'heart' : (styleK === 'Star Foil' && k < 2) ? 'star' : 'egg';
        B.push({
          k, ax, ay, rx: R.range(4.4, 5.2), ry: 0, row, shape, ph: R.range(0, TAU), w: R.range(0.7, 1.1),
          B: [mix(tn[0], hx('#1c1c48'), 0.4), mix(tn[1], SK.shd, 0.28), col, mix(tn[3], SK.sun, 0.25), mix(col, SK.sun, 0.88)],
          rib: mix(col, hx('#ffffff'), 0.4), freeT: -1e9, popT: -1e9,
        });
        B[k].ry = B[k].rx * 1.18;
      }
      const clouds = [];
      for (let k = 0; k < (g.home ? 2 : R.int(1, 3)); k++) clouds.push({ x0: R.range(0, n + 20), y: R.int(4, 22), s: R.range(0.8, 1.2), v: R.range(0.5, 0.9) });
      const CL = [SK.haze, mix(SK.haze, SK.sun, 0.52), mix(hx('#fbfbff'), SK.sun, 0.35)];
      const stars = [];
      if (SK.night) for (let k = 0; k < 22; k++) stars.push({ x: R.int(1, n - 2), y: R.int(1, 30), ph: R.range(0, TAU) });

      // Put bunting higher so it peeks gracefully above/around the bunch!
      const by0 = R.int(2, 6), by1 = by0 + R.int(-2, 3), sag = R.range(3, 5.5);
      const PER = 15, FREE = 6, GONE = 13;
      let lastT = 0, lastMx = -1, dragWind = 0, burstCtr = 0;
      const bursts = [], bonus = [];
      const free = (b, at) => { b.freeT = at; };

      return (t) => {
        const dragging = g.input.down && g.input.inside;
        const mx = g.input.x * n, my = g.input.y * n;
        if (dragging) {
          if (lastMx >= 0) dragWind = clamp(dragWind * 0.55 + (mx - lastMx) * 0.9, -4.5, 4.5);
          else dragWind = (mx - 25) * 0.08;
          lastMx = mx;
        } else {
          lastMx = -1;
          dragWind *= 0.86;
        }

        // Tactile tap: pop balloon directly, untie near knot, or launch bonus wild balloon in open sky
        for (const tp of g.input.taps()) {
          const tx0 = tp.x * n, ty0 = tp.y * n;
          burstCtr++;
          let hit = null, bd = 7.5;
          for (const b of B) {
            if (t - b.freeT < GONE - FREE + 2 || t - b.popT < 4.5) continue;
            const dd = Math.hypot(b.ax - tx0, b.ay - ty0);
            if (dd < bd) { bd = dd; hit = b; }
          }
          if (hit) {
            // POP! Burst of confetti & latex shreds right at the balloon
            hit.popT = t;
            for (let k = 0; k < 12; k++) {
              const ang = (k / 12) * TAU + K.hash(burstCtr, k, seed) * 0.4;
              const spd = 8 + K.hash(burstCtr, k + 12, seed) * 14;
              bursts.push({ x: hit.ax, y: hit.ay, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 3, t0: t, c: k % 3 === 0 ? hit.B[4] : hit.B[2] });
            }
          } else if (Math.hypot(tx0 - tx, ty0 - ty) < 10) {
            // Tap knot/anchor: release a tied balloon!
            const avail = B.find(b => t - b.freeT > GONE - FREE + 2 && t - b.popT > 4.5);
            if (avail) free(avail, t);
          } else {
            // Tap open sky: spawn a cheerful stray balloon rising from tap!
            const col = hx(BS[burstCtr % BS.length]), tn = K.tones(col);
            bonus.push({
              x0: tx0, y0: ty0, t0: t, ph: K.hash(burstCtr, 1, seed) * TAU,
              B: [mix(tn[0], hx('#1c1c48'), 0.4), mix(tn[1], SK.shd, 0.28), col, mix(tn[3], SK.sun, 0.25), mix(col, SK.sun, 0.88)],
              rib: mix(col, hx('#ffffff'), 0.4),
            });
          }
        }

        // Auto-release clock
        const c0 = Math.floor((lastT + off - FREE) / PER), c1 = Math.floor((t + off - FREE) / PER);
        for (let c = Math.max(c0 + 1, c1 - 1); c <= c1; c++) {
          if (t < 0.01 && c < 0) continue;
          const at = c * PER + FREE - off, b = B[Math.floor(K.hash(c, 7, seed) * N)];
          if (at <= t && at > b.freeT + GONE - FREE + 2 && at > b.popT + 4.5) free(b, at);
        }
        lastT = t;
        d.set(bg.d);

        // Twilight stars
        if (SK.night) {
          for (const st of stars) if (Math.sin(t * 2.8 + st.ph) > 0.1) put(g, st.x, st.y, SK.sun);
        }
        // Clouds
        if (!SK.night) {
          for (const c of clouds) {
            const x = wrap(c.x0 + (c.v + dragWind * 0.2) * t, n + 30) - 15, y = c.y, s = c.s;
            K.ell(g, x, y + 1, 7 * s, 2.6 * s, CL[0]); K.ell(g, x - 3 * s, y, 3.6 * s, 2.6 * s, CL[1]); K.ell(g, x + 2 * s, y - 1, 4.4 * s, 3.2 * s, CL[1]);
            K.ell(g, x + 1 * s, y - 1.6, 3 * s, 2.2 * s, CL[2]); K.ell(g, x - 3.6 * s, y - 0.6, 2 * s, 1.6 * s, CL[2]);
          }
        }
        for (let i = (H - 6) * n; i < n * n; i++) if (ground[i]) d[i] = bg.d[i];

        // Bunting flags (or warm fairy lights at Starlight Dusk!)
        const wind = 0.6 + 0.4 * Math.sin(t * 0.37 + seed) + 0.25 * Math.sin(t * 1.3) + dragWind * 0.85;
        for (let x = -1; x <= n; x++) {
          const u = (x + 1) / (n + 1), y = Math.round(by0 + (by1 - by0) * u + sag * 4 * u * (1 - u));
          put(g, x, y, SK.night ? hx('#3a3c5c') : hx('#5a6070'));
          if (wrap(x, 6) === 1) {
            if (SK.night) {
              const bulb = BUNT[Math.floor((x + 6) / 6) % BUNT.length];
              put(g, x + 1, y + 1, mixFast(bulb, SK.sun, 0.5));
              put(g, x + 1, y + 2, SK.sun);
            } else {
              const c = BUNT[Math.floor((x + 6) / 6) % BUNT.length], cs = mixFast(shade(c, 0.8), SK.haze, 0.22), cl = mixFast(c, SK.haze, 0.18);
              const lift = Math.round(Math.sin(t * 2.2 + x * 0.5) * wind * 0.65 + wind * 0.6);
              if (buntK === 'Flags') for (let r = 1; r <= 5; r++) { const hw = Math.round(2.5 * (1 - (r - 1) / 5)); for (let q = -hw; q < hw; q++) put(g, x + 2 + q + (r > 3 ? lift : 0), y + r, q < 0 ? cl : cs); }
              else for (let r = 1; r <= 4; r++) { for (let q = 0; q < 4; q++) if (!(r === 4 && (q === 0 || q === 3))) put(g, x + q + (r > 2 ? lift : 0), y + r, q < 2 ? cl : cs); }
            }
          }
        }

        // Tactile drag wind-streak arcs
        if (dragging || Math.abs(dragWind) > 0.6) {
          for (let j = 0; j < 3; j++) {
            const wy = Math.round(clamp(my - 6 + j * 6, 3, H - 3));
            const wx0 = Math.round(mx - 4 + ((t * 14 + j * 4) % 9) * (dragWind >= 0 ? 1 : -1));
            for (let q = 0; q < 6; q++) {
              const px = wx0 + q;
              if (px >= 0 && px < n) d[wy * n + px] = mixFast(d[wy * n + px], hx('#ffffff'), 0.55 - q * 0.07);
            }
          }
        }

        // Bonus wild balloons spawned by sky taps
        for (let i = bonus.length - 1; i >= 0; i--) {
          const bn = bonus[i], a = t - bn.t0;
          const bx = bn.x0 + Math.sin(a * 2.2 + bn.ph) * 2.5 + wind * a * 1.4, by = bn.y0 - a * 8.5;
          if (by < -10 || a < 0) { bonus.splice(i, 1); continue; }
          for (let j = 0; j < 7; j++) put(g, Math.round(bx + Math.sin(j * 0.7 - t * 5)), Math.round(by + 4.5 + j), bn.rib);
          drawBalloon(g, bx, by, 3.6, 4.2, bn.B, Math.sin(t * 2 + bn.ph), sky[3], 'Classic', 'egg');
        }

        // Main bunch positions
        const draw = [];
        for (const b of B) {
          const ap = t - b.popT;
          if (ap >= 0 && ap < 2.2) continue; // popped, waiting for replacement!
          const a = t - b.freeT, sw = Math.sin(t * b.w + b.ph), tw = Math.sin(t * 0.6 * b.w + b.ph * 2);
          let x = b.ax + sw * 1.4 + wind * 1.3 * (side < 0 ? 1 : -0.45);
          let y = b.ay + Math.sin(t * 1.1 * b.w + b.ph + 1) * 0.9, sc = 1, tied = true;
          if (dragging) {
            const dx = x - mx, dy = y - my, dist = Math.hypot(dx, dy);
            if (dist < 18 && dist > 0.1) { const push = (1 - dist / 18) * 3.8; x += (dx / dist) * push; y += (dy / dist) * push * 0.5; }
          }
          if (ap >= 2.2 && ap < 4.2) {
            const u = (ap - 2.2) / 2, e = 1 - Math.pow(1 - u, 3);
            y = n + 12 + (y - n - 12) * e;
          } else if (a >= 0 && a < GONE - FREE) {
            const up = a * 3.6 + a * a * 0.8;
            x = b.ax + wind * 1.2 + a * (b.ax < n / 2 ? -1.6 : 1.6) * (1 + Math.abs(wind) * 0.3) + Math.sin(a * 1.7 + b.ph) * 1.5;
            y = b.ay - up; sc = Math.max(0.35, 1 - a * 0.1); tied = false;
            if (y < -14) continue;
          } else if (a >= GONE - FREE && a < GONE - FREE + 2) {
            const u = (a - (GONE - FREE)) / 2, e = 1 - Math.pow(1 - u, 3) + Math.sin(u * Math.PI) * 0.08;
            y = n + 14 + (y - n - 14) * e;
          }
          draw.push({ b, x, y, sc, tied, tw });
        }

        // Ribbons first (clean fan bow toward tie), then balloons back to front
        for (const D of draw) {
          const { b, x, y, sc } = D, kx = x - 0.5, ky = y + b.ry * sc + 1.2;
          if (D.tied) ribbon(g, kx, ky, tx, ty, Math.sin(t * 0.9 + b.ph) * 1.6 + wind * 0.8 + (tx - kx) * -0.1, b.rib);
          else { const L = 10 * sc; for (let j = 0; j < L; j++) put(g, kx + Math.sin(j * 0.6 - t * 5 + b.ph) * 1.1 * sc - j * 0.15, ky + j, b.rib); }
        }
        for (const row of [0, 1]) for (const D of draw) if (D.b.row === row) {
          drawBalloon(g, D.x, D.y, D.b.rx * D.sc, D.b.ry * D.sc, D.b.B, D.tw, sky[3], styleK, D.b.shape);
        }
        for (let i = 0; i < n * n; i++) if (fgMask[i]) d[i] = fgMask[i];

        // Hanging ribbon curls & knot bow at anchor
        for (let j = 0; j < 6; j++) put(g, tx + Math.round(Math.sin(j * 1.2 + t * 1.3 + wind * 0.5) * 1.2), ty + 1 + j, B[j % N].rib);
        const kc = B[0].B[1];
        put(g, tx - 1, ty - 1, kc); put(g, tx - 2, ty - 2, kc); put(g, tx + 1, ty - 1, kc); put(g, tx + 2, ty - 2, kc); put(g, tx, ty, B[0].B[0]);

        // Pop starburst confetti shreds
        for (let i = bursts.length - 1; i >= 0; i--) {
          const p = bursts[i], a = t - p.t0;
          if (a > 0.9 || a < 0) { bursts.splice(i, 1); continue; }
          const px = Math.round(p.x + p.vx * a), py = Math.round(p.y + p.vy * a + 10 * a * a);
          put(g, px, py, a < 0.2 ? hx('#ffffff') : p.c);
          if (a < 0.35) put(g, px + 1, py, p.c);
        }
        // Rare Find bespoke additions (standard Balloons only, zero allocs)
        if (rf.tier === 1) {
          // Rare · Sunburst Foil: gleaming metallic gold foil star-balloon bobbing beside the bunch with twinkling glints!
          const gx = clamp(tx - side * 19, 8, n - 9) + Math.sin(t * 1.1) * 1.4;
          const gy = 16 + Math.cos(t * 1.4) * 1.2;
          const gB = [hx('#8a5a10'), hx('#c88e1c'), hx('#f4c434'), hx('#ffe878'), hx('#ffffff')];
          ribbon(g, gx, gy + 5.2, tx, ty, Math.sin(t * 1.1) * 1.5, hx('#ffe688'));
          drawBalloon(g, gx, gy, 4.4, 5.0, gB, Math.sin(t * 1.8), sky[3], 'Classic', 'star');
          if (Math.sin(t * 5.2) > 0.15) {
            const sx = Math.round(gx - 2), sy = Math.round(gy - 2);
            put(g, sx, sy, hx('#ffffff')); put(g, sx - 1, sy, gB[3]); put(g, sx + 1, sy, gB[3]); put(g, sx, sy - 1, gB[3]);
          }
        } else if (rf.tier === 2) {
          // Secret · Garden Bluebird: cheerful sky-blue bird fluttering beside the balloon ribbons with tiny floating notes!
          const bx = Math.round((side < 0 ? 40 : 10) + Math.sin(t * 1.6) * 3.5);
          const by = Math.round(25 + Math.cos(t * 2.4) * 2.2);
          const flap = Math.sin(t * 10) > 0 ? -1 : 1;
          const bDir = side < 0 ? -1 : 1;
          const bBlue = hx('#388ce0'), bHi = hx('#86ccf8'), bChest = hx('#f2924c');
          rect(g, bx - 1, by, 3, 2, bBlue);
          put(g, bx + bDir, by + 1, bChest); // robin-orange breast
          put(g, bx + bDir, by - 1, bHi); // head
          put(g, bx + bDir * 2, by - 1, hx('#ffd244')); // yellow beak
          put(g, bx - bDir * 2, by, bBlue); // tail
          put(g, bx, by + flap, bHi); put(g, bx - bDir, by + flap * 2, bBlue); // flapping wing
          // Tiny floating chirp note
          const np = wrap(t * 0.65, 1);
          if (np < 0.7) put(g, bx + bDir * 3, Math.round(by - 2 - np * 6), hx('#fff4b4'));
        }
      };
    },
  });
})();

// Daily issue: from collections-replacements/lab/public/js/p70-shore.js (server/tools/import-daily-issue.mjs), its counted pieces only
// Lab family · Shore: life at the water's edge, close up, as chunky pixel art: gulls squabbling over chips on the
// prom railing, a little car ferry crossing the sound, someone fishing off the end of the pier. Each is lit by one
// light and keeps moving: wings, wakes, waves, floats, weather, and tactile touch interactions.
(function () {
  'use strict';
  const Math = window.Math;
  const P = window.Proto, U = P.U, X = U.X, K = U.K4;
  const add = def => P.addPixel(Object.assign({ set: 4, fam: 'Harbour Wall' }, def));
  const T = (g, k, v) => (g.trait ? g.trait(k, v) : v);
  const { mixPk: mix, put, rect, line } = X, hx = K.hx, TAU = Math.PI * 2;
  const cl = (v, a, b) => (v < a ? a : v > b ? b : v);
  const frac = v => v - Math.floor(v);
  const sm = v => { v = cl(v, 0, 1); return v * v * (3 - 2 * v); };
  const ramp = a => a.map(hx);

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

  // a paint under the scene's light: [deep, shade, base, lit, bright], shadows toward ambient, lights toward key
  const lit5 = (c, key, amb) => [mix(c, amb, 0.62), mix(c, amb, 0.34), c, mix(c, key, 0.32), mix(c, key, 0.62)];

  // compact sparse pixel list for fast static layer blitting (zero full-frame scans!)
  const toSparse = buf => {
    let cnt = 0;
    for (let i = 0; i < buf.length; i++) if (buf[i]) cnt++;
    const idx = new Int32Array(cnt), col = new Uint32Array(cnt);
    let k = 0;
    for (let i = 0; i < buf.length; i++) if (buf[i]) { idx[k] = i; col[k] = buf[i]; k++; }
    return { idx, col, len: cnt };
  };
  const drawSparse = (d, sp) => { const { idx, col, len } = sp; for (let k = 0; k < len; k++) d[idx[k]] = col[k]; };

  // commit a scratch layer within a box onto the picture, with a 1-cell ink outline, then clear scratch
  const commitBox = (gg, L, ik, x0, y0, x1, y1) => {
    const n = gg.n, sd = L.d;
    x0 = Math.max(0, x0 | 0); y0 = Math.max(0, y0 | 0); x1 = Math.min(n - 1, x1 | 0); y1 = Math.min(n - 1, y1 | 0);
    if (ik) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * n + x; if (sd[i]) continue;
      if ((x > 0 && sd[i - 1]) || (x < n - 1 && sd[i + 1]) || (y > 0 && sd[i - n]) || (y < n - 1 && sd[i + n])) gg.d[i] = ik;
    }
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * n + x; if (sd[i]) { gg.d[i] = sd[i]; sd[i] = 0; }
    }
  };

  // pre-baked cloud stamp for fast per-frame blitting
  const makeCloud = (w, C3) => {
    const cw = Math.ceil(w * 1.9) + 2, ch = Math.ceil(w * 0.72) + 2;
    const cx = cw >> 1, cy = Math.ceil(w * 0.36) + 1;
    const buf = new Uint32Array(cw * ch);
    const ell = (ox, oy, rx, ry) => {
      const x0 = Math.max(0, Math.floor(cx + ox - rx)), x1 = Math.min(cw - 1, Math.ceil(cx + ox + rx));
      const y0 = Math.max(0, Math.floor(cy + oy - ry)), y1 = Math.min(ch - 1, Math.ceil(cy + oy + ry));
      for (let y = y0; y <= y1; y++) {
        if (y > cy + w * 0.2) continue;
        const ny = (y - (cy + oy)) / ry;
        for (let x = x0; x <= x1; x++) {
          const nx = (x - (cx + ox)) / rx;
          if (nx * nx + ny * ny <= 1) buf[y * cw + x] = ny > 0.35 ? C3[0] : ny > -0.3 ? C3[1] : C3[2];
        }
      }
    };
    ell(0, 0, w * 0.5, w * 0.3); ell(-w * 0.45, w * 0.1, w * 0.36, w * 0.2); ell(w * 0.45, w * 0.1, w * 0.32, w * 0.2);
    const pts = [];
    for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) { const c = buf[y * cw + x]; if (c) pts.push(x - cx, y - cy, c); }
    return pts;
  };
  const blitCloud = (d, n, pts, cx, cy, maxY) => {
    cx = cx | 0; cy = cy | 0;
    for (let i = 0; i < pts.length; i += 3) {
      const x = cx + pts[i], y = cy + pts[i + 1];
      if (x >= 0 && x < n && y >= 0 && y < maxY) d[y * n + x] = pts[i + 2];
    }
  };

  // fast sun/moon path on water: clean horizontal shimmer dashes
  const sunPath = (g, sx, hor, col, t, wide, a0) => {
    const { n, d } = g, k = (t * 2.5) | 0;
    for (let y = hor + 1; y < n; y++) {
      const v = (y - hor) / (n - hor), h = K.hash(y, k, 7); if (h < 0.22) continue;
      const hw = ((0.6 + v * 5) * (0.45 + 0.55 * K.hash(y, k, 11)) + 0.5) * wide;
      const cx = sx + (K.hash(y, k, 13) - 0.5) * hw * 0.6, a = a0 - v * 0.38;
      const xa = Math.max(0, Math.ceil(cx - hw)), xb = Math.min(n - 1, Math.floor(cx + hw));
      const row = y * n;
      for (let x = xa; x <= xb; x++) d[row + x] = mix(d[row + x], col, a);
    }
  };

  // fast sea shimmer: 3-5 dashes per active row instead of full-grid hashing
  const seaGlints = (d, n, hor, maxY, col, t, seed, rate, dir) => {
    const tk = (t * 1.6) | 0;
    for (let y = hor + 1; y < maxY; y += 2) {
      const v = (y - hor) / (n - hor), cnt = 2 + ((v * 3) | 0), row = y * n;
      const len = 1 + ((v * 3.5) | 0);
      for (let m = 0; m < cnt; m++) {
        const h = K.hash(m, y, seed + tk);
        if (h > rate + v * 0.22) continue;
        const x0 = (((K.hash(m, y + 71, seed) * n + t * dir * (0.8 + v * 2.5)) % n) + n) % n | 0;
        const xb = Math.min(n, x0 + len);
        for (let x = x0; x < xb; x++) d[row + x] = mix(d[row + x], col, 0.38);
      }
    }
  };

  // fast slanting rain streaks
  const drawRain = (d, n, col, t, seed, count, maxY) => {
    for (let i = 0; i < count; i++) {
      const rx = ((K.hash(i, 3, seed) * n + t * -5.5) % n + n) % n | 0;
      const ry = ((K.hash(i, 9, seed) * maxY + t * 24) % maxY + maxY) % maxY | 0;
      if (ry >= 0 && ry < maxY) d[ry * n + rx] = mix(d[ry * n + rx], col, 0.6);
      if (ry + 1 < maxY && rx - 1 >= 0) d[(ry + 1) * n + rx - 1] = mix(d[(ry + 1) * n + rx - 1], col, 0.45);
    }
  };

  // ---------------------------------------------------------------- gulls & shore critters, shared
  const GULL = {
    sit: K.spr([
      '.............wwww....',
      '............wwwwww...',
      '............wwwewwyy.',
      '............wwwwwyyyy',
      '............wwwwwyyr.',
      '............wwwwww...',
      '............wwwwww...',
      '......hhhhhhwwwwww...',
      '....hhhgggggggwwwww..',
      '...hgggggggggggwwwww.',
      '..kdgggggggggggwwwww.',
      '.kkkddgggggggggvwwww.',
      'kskkkddggggggvvvwww..',
      'kkk.kkvvvvvvvvvvvv...',
      '.k.......vvvvvv......',
      '...........o...o.....',
      '..........oo..oo.....',
    ]),
    squawk: K.spr([
      '.............wwww..yy',
      '............wwwwwyy..',
      '............wwwewmm..',
      '............wwwwwmmyy',
      '............wwwwwyy.r',
      '............wwwwww...',
      '............wwwwww...',
      '......hhhhhhwwwwww...',
      '....hhhgggggggwwwww..',
      '...hgggggggggggwwwww.',
      '..kdgggggggggggwwwww.',
      '.kkkddgggggggggvwwww.',
      'kskkkddggggggvvvwww..',
      'kkk.kkvvvvvvvvvvvv...',
      '.k.......vvvvvv......',
      '...........o...o.....',
      '..........oo..oo.....',
    ]),
    peck: K.spr([
      '.......................',
      '.......................',
      '.......................',
      '.......................',
      '.......................',
      '.......................',
      '.......................',
      '......hhhhhh...........',
      '....hhhgggggggwwww.....',
      '...hgggggggggwwwwww....',
      '..kdgggggggggwwwwewwy..',
      '.kkkddggggggvwwwwwwyyyy',
      'kskkkddggggggvvvw...yyr',
      'kkk.kkvvvvvvvvvvvv.....',
      '.k.......vvvvvv........',
      '...........o...o.......',
      '..........oo..oo.......',
    ]),
    wings: K.spr([
      'k............wwww....',
      'kk..........wwwwww...',
      '.kh.........wwwewwyy.',
      '.kgh........wwwwwyyyy',
      '.skgh.......wwwwwyyr.',
      '..kggh......wwwwww...',
      '..kgggh......wwwww...',
      '...kgggh....wwwwww...',
      '....dgggghhwwwwwww...',
      '.....ddggggwwwwwwww..',
      '......wwwwwwwwwwwww..',
      '.....wwwwwwwwwwwwww..',
      '....vwwwwwwwwwwwvww..',
      '...kvvvvvvvvvvvvvv...',
      '.........vvvvvv......',
      '...........o...o.....',
      '..........oo..oo.....',
    ]),
  };
  for (const k in GULL) {
    const sp = GULL[k], r = sp.h - 1; let a = 0, m = 0;
    for (let q = 0; q < sp.w; q++) if (sp.c[r * sp.w + q] === 111) { a += q; m++; }
    sp.feet = Math.round(a / Math.max(1, m));
  }
  // chunky perched pelican facing right (for rare Flock cast)
  const PELICAN = {
    sit: K.spr([
      '........www.........',
      '.......wwwww........',
      '.......wwewwyyyyyy..',
      '.......wwwwyyyyyyyy.',
      '.......wwwwryyyyyy..',
      '.......wwwwrryyyy...',
      '......wwwwwwrrr.....',
      '...hhhhhwwwwww......',
      '..hhgggggwwwww......',
      '.hggggggggwwww......',
      '.kdgggggggwwww......',
      'kkddggggggvwww......',
      'kkkddggggvvww.......',
      '.kkvvvvvvvvv........',
      '.....vvvvv..........',
      '......o..o..........',
      '.....oo.oo..........',
    ]),
    squawk: K.spr([
      '........www....yyyy.',
      '.......wwwwwyyyy....',
      '.......wwewwmm......',
      '.......wwwwmmmyyyyy.',
      '.......wwwwrryyyyy..',
      '.......wwwwrrryy....',
      '......wwwwwwrrr.....',
      '...hhhhhwwwwww......',
      '..hhgggggwwwww......',
      '.hggggggggwwww......',
      '.kdgggggggwwww......',
      'kkddggggggvwww......',
      'kkkddggggvvww.......',
      '.kkvvvvvvvvv........',
      '.....vvvvv..........',
      '......o..o..........',
      '.....oo.oo..........',
    ]),
  };
  PELICAN.sit.feet = 7; PELICAN.squawk.feet = 7;

  const gullCols = (key, amb, darkMantle) => ({
    w: mix(hx('#fbf8f0'), key, 0.2), v: mix(hx('#c4cad8'), amb, 0.2),
    h: mix(hx(darkMantle ? '#646e84' : '#bcc4d2'), key, 0.15),
    g: mix(hx(darkMantle ? '#424a62' : '#97a2b6'), amb, 0.12),
    d: mix(hx(darkMantle ? '#2c3246' : '#6c7892'), amb, 0.22),
    k: mix(hx('#262838'), amb, 0.25), s: mix(hx('#e8eaee'), amb, 0.1),
    y: mix(hx('#f4c230'), key, 0.1), r: hx('#e2462e'), e: hx('#1c1e2c'),
    o: mix(hx('#e8a08c'), amb, 0.1), m: hx('#a02c3a'),
  });

  const flyGull = (gg, x, y, W, a, dir, C, chip) => {
    x = Math.round(x); y = Math.round(y);
    const up = Math.round(a * W * 0.55), wrist = Math.round(W * 0.45);
    for (const sd of [-1, 1]) {
      const wx = x + sd * wrist, wy = y - Math.round(up * 0.55) - (W > 5 ? 1 : 0);
      const tx = x + sd * W, ty = y - up + (a < -0.3 ? 1 : 0);
      line(gg, x, y, wx, wy, (px, py) => { put(gg, px, py, C.g); if (W > 5) put(gg, px, py + 1, C.d); });
      line(gg, wx, wy, tx, ty, (px, py) => { const far = Math.abs(px - x) > W * 0.72; put(gg, px, py, far ? C.k : C.h); if (W > 5 && !far) put(gg, px, py + 1, C.g); });
    }
    if (W > 5) { rect(gg, x - 1, y - 1, 3, 2, C.w); put(gg, x - 1, y + 1, C.v); put(gg, x, y + 1, C.v); put(gg, x + dir * 2, y - 1, C.w); put(gg, x + dir * 3, y - 1, C.y); }
    else { put(gg, x, y, C.w); put(gg, x + dir, y, C.w); }
    if (chip) { put(gg, x + dir * 3, y, chip[2]); put(gg, x + dir * 4, y, chip[3]); put(gg, x + dir * 4, y + 1, chip[2]); }
  };

  // ================================================================ 1. SEAGULLS
  const GL_SKY = {
    Summer: { sky: ramp(['#3c7fd0', '#4f92da', '#68a8e4', '#88bfec', '#a8d2f2']), sea: ramp(['#9cc8e4', '#2e6eaa', '#2a63a0', '#2f72ac']), cloud: ramp(['#a6c0e0', '#dde9f6', '#ffffff']), key: hx('#fff2cc'), amb: hx('#2a3a6e'), clouds: 2 },
    Golden: { sky: ramp(['#4c5aa0', '#6e6aac', '#9a7cae', '#d098a4', '#f4b894']), sea: ramp(['#f4c496', '#5c5a98', '#545290', '#62609a']), cloud: ramp(['#8a74a4', '#e0a0a8', '#ffd2a8']), key: hx('#ffc890'), amb: hx('#33305e'), clouds: 2, sun: ramp(['#ffb870', '#ffe0a0', '#fff6dc']) },
    Squall: { sky: ramp(['#2e3c58', '#3c4c6a', '#526480', '#6a7c96', '#889ab0']), sea: ramp(['#9cb0c4', '#2c4864', '#243c56', '#2a4662']), cloud: ramp(['#384660', '#586882', '#8292aa']), key: hx('#d8e4f0'), amb: hx('#1e2840'), clouds: 4, rain: true },
    Dawn: { sky: ramp(['#5a66a6', '#7e78b2', '#ac8eb8', '#daa6b4', '#f6c8a8']), sea: ramp(['#f6d4b8', '#686e9e', '#586090', '#4e5686']), cloud: ramp(['#9684b0', '#e6b8c0', '#ffe4cc']), key: hx('#ffdcb0'), amb: hx('#343262'), clouds: 3, sun: ramp(['#ffbe86', '#ffe4b4', '#fff6e4']) },
    Moonlit: { sky: ramp(['#0c122e', '#141c42', '#1e2856', '#2a3668', '#38467a']), sea: ramp(['#526494', '#162044', '#121a3a', '#18244a']), cloud: ramp(['#202a52', '#344270', '#586a98']), key: hx('#d8e6ff'), amb: hx('#0e1430'), clouds: 2, moon: true },
  };
  const RAIL_PAINT = { Mint: '#7cc6b0', Cream: '#e8dcc0', Blue: '#5c9ad0', Crimson: '#c84a42' };
  const SNACK_PAPER = { 'Striped Chips': ['#f2ece0', '#d84a3e'], 'News Chips': ['#e6e2d6', '#9aa0aa'], 'Ice Cream': ['#d89c54', '#f29ab0'], 'Red Basket': ['#d84238', '#f6f0e4'] };

  add({
    name: 'Seagulls', countTraits: ["Horizon","Rail Detail","Rare Find"], seed: 1, sizes: [40, 50], fps: 12,
    interactive: 'Tap anywhere to toss a chip (gulls swoop & squabble!); hold and drag to lead the flock.',
    recipe: 'Herring gulls close up at the water’s edge, squabbling over a paper cone of chips, ice cream, or seaside tray—across sunlit promenades, timber jetties, stone seawalls, and breezy boardwalks. Tap anywhere to toss a chip for the flock; hold and drag to lure the gulls. In homage to the Gull Escort collection from Drop 03.',
    make(R, U, g) {
      const { n, d } = g, s = n / 40, seed = R.int(1, 999);
      const leg = legOf(g, 'Seagulls', ['Skydeck Scavengers', 'Midnight Lantern', 'Vector Flock']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');

      // Always roll standard params from R without shifting R between standard & legendary
      const skyK = g.home ? 'Summer' : wpick(R, [['Summer', 30], ['Golden', 22], ['Squall', 18], ['Dawn', 18], ['Moonlit', 12]]);
      const setK = g.home ? 'Prom Rail' : wpick(R, [['Prom Rail', 35], ['Timber Jetty', 25], ['Stone Wall', 22], ['Boardwalk', 18]]);
      const paintK = g.home ? 'Mint' : R.pick(Object.keys(RAIL_PAINT));
      const snackK = g.home ? 'Striped Chips' : wpick(R, [['Striped Chips', 35], ['News Chips', 25], ['Ice Cream', 22], ['Red Basket', 18]]);
      const flockK = g.home ? 'Rivals' : wpick(R, [['Rivals', 42], ['Three Gulls', 28], ['Boss Gull', 18], ['Pelican', 12]]);
      const farSide = g.home ? 1 : R.sign();
      const mStd = g.home ? 1 : R.sign();
      const horStd = Math.round(n * (g.home ? 0.5 : R.range(0.42, 0.53)));
      const railYStd = Math.round(n * (g.home ? 0.74 : R.range(0.7, 0.76)));

      // Reusable single scratch layer for crisp 1-cell outlines
      const BL = K.layer(n);

      // ------------------------------------------------ LEGENDARY EDITIONS (Seagulls)
      if (leg) {
        const LR = leg.R;
        const m = LR.sign();
        const railY = Math.round(n * LR.range(0.71, 0.76));
        const hor = Math.round(n * LR.range(0.44, 0.52));
        const top = railY, feet = top - 1;
        const coneLen = Math.round(11 + (s - 1) * 4), coneH = 7;
        const mid = Math.round(n / 2 + LR.range(-2, 2) * s);
        const tipX = Math.round(mid - m * ((3 + coneLen + 13) / 2 - 3)), mouthX = tipX + m * (coneLen - 1);
        const rival = { x: tipX - 3 * m, face: m, ph: LR.range(0, 9) };
        const thief = { x: mouthX + 13 * m, face: -m, ph: LR.range(0, 9) };
        const per = LR.range(10.5, 13.5), off = LR.range(0, per);
        const tossed = []; // deterministic interactive chips/sparks/cogs
        let tapSeq = 0, stormT = -99;
        const gliders = Array.from({ length: 3 }, (_, i) => ({
          x: LR.range(0, n), y: LR.range(0.08, 0.28) * n,
          vx: LR.range(1.6, 2.8) * s * (i % 2 ? 1 : -1), ph: LR.range(0, 1), W: i === 0 ? 6 : 4,
          tx: -99, ty: -99, swoop: 0,
        }));

        // ---- LEG 0: Skydeck Scavengers (Cyber-metropolis rooftop under neon megastructures & hover-traffic)
        if (leg.id === 0) {
          const sectorK = wpick(LR, [['Cyan Sector', 4], ['Magenta Core', 3], ['Amber Spires', 3]]);
          const skylineK = wpick(LR, [['Twin Megatowers', 4], ['Orbital Spire', 3], ['Holo-Billboard', 3]]);
          const weatherK = wpick(LR, [['Neon Drizzle', 4], ['Storm Flash', 3], ['Holo-Mist', 3]]);
          T(g, 'Sector', sectorK); T(g, 'Skyline', skylineK); T(g, 'Atmosphere', weatherK);

          const SP = {
            'Cyan Sector': {
              sky: ramp(['#06091a', '#0c122c', '#141e42', '#1e2c58']),
              neon: ramp(['#146888', '#24b8d8', '#68f2ff', '#d8feff']),
              sec: hx('#ff4c94'),
              alloy: ramp(['#141928', '#242d42', '#3c4966', '#66789c', '#b4cce6']),
              ink: hx('#060916'),
            },
            'Magenta Core': {
              sky: ramp(['#0a061c', '#160e32', '#26184c', '#382266']),
              neon: ramp(['#7a1858', '#d43490', '#ff6ec4', '#ffd8f2']),
              sec: hx('#4ce8ff'),
              alloy: ramp(['#181528', '#2a2442', '#443a62', '#706092', '#c8b8e4']),
              ink: hx('#090616'),
            },
            'Amber Spires': {
              sky: ramp(['#080918', '#12142a', '#1e203e', '#2e2c52']),
              neon: ramp(['#864212', '#e07c24', '#ffc04c', '#fff0b4']),
              sec: hx('#42dcff'),
              alloy: ramp(['#181824', '#2a2c3c', '#44485e', '#727690', '#c4c8da']),
              ink: hx('#070814'),
            },
          }[sectorK];
          const amb = SP.sky[1], key = SP.neon[2];
          const GC = {
            w: mix(hx('#eef6ff'), SP.neon[2], 0.24), v: SP.alloy[3],
            h: SP.alloy[4], g: SP.alloy[2], d: SP.alloy[1],
            k: SP.alloy[0], s: SP.neon[3], y: SP.neon[2], r: SP.sec, e: SP.ink, o: SP.alloy[3], m: SP.sec,
          };
          const chipC = [SP.neon[0], SP.neon[1], SP.neon[2], SP.neon[3], hx('#fff8dc')];
          const bg = new Uint32Array(n * n), g0 = { n, d: bg };
          K.bands(g0, 0, hor + 1, SP.sky);

          // Distant cyber-megastructure silhouettes & lit micro-window clusters
          const farSil = mix(SP.sky[2], SP.alloy[0], 0.62);
          const nearSil = SP.alloy[0];
          const neonCols = [];
          const bldSeed = LR.int(1, 999);
          for (let bx = 0; bx < n; ) {
            const bw = Math.round(LR.range(4, 7) * s);
            const bh = Math.round(LR.range(7, 15) * s);
            const topY = Math.max(2, hor - bh);
            rect(g0, bx, topY, bw, hor - topY, farSil);
            for (let wy = topY + 2; wy < hor - 1; wy += 2) {
              for (let wx = bx + 1; wx < bx + bw - 1; wx += 2) {
                const h = K.hash(wx, wy, bldSeed);
                if (h < 0.22) put(g0, wx, wy, h < 0.08 ? SP.sec : SP.neon[2]);
              }
            }
            bx += bw + Math.max(1, Math.round(LR.range(0, 2) * s));
          }

          // Iconic focal megastructure based on Skyline sub-trait
          let spireX = Math.round(n * 0.5), billX = 0, billY = 0, billW = 0, billH = 0;
          if (skylineK === 'Twin Megatowers') {
            const t1 = Math.round(n * 0.14), t2 = Math.round(n * 0.72), tw = Math.round(7 * s);
            for (const tx of [t1, t2]) {
              const ty = Math.round(2 * s);
              rect(g0, tx, ty, tw, hor - ty, nearSil);
              rect(g0, tx + 1, ty - 2, tw - 2, 2, nearSil);
              // razor neon vertical spire rib
              for (let y = ty + 1; y < hor; y++) put(g0, tx + (tx === t1 ? tw - 1 : 0), y, y % 3 === 0 ? SP.neon[3] : SP.neon[2]);
              // lit micro-windows
              for (let y = ty + 2; y < hor - 1; y += 2) for (let x = tx + 1; x < tx + tw - 1; x += 2) {
                if (K.hash(x, y, bldSeed + 9) < 0.45) put(g0, x, y, (y & 2) ? SP.neon[1] : SP.alloy[4]);
              }
              // aircraft warning spire
              put(g0, tx + (tw >> 1), Math.max(0, ty - 3), SP.sec);
              neonCols.push([tx + (tx === t1 ? tw - 1 : 0), SP.neon[2]]);
            }
            // glowing skybridge connecting twin towers
            const sbY = Math.round(hor * 0.48);
            for (let x = t1 + tw; x < t2; x++) {
              put(g0, x, sbY, nearSil); put(g0, x, sbY + 1, SP.alloy[1]);
              if ((x & 1) === 0) put(g0, x, sbY, SP.neon[2]);
            }
          } else if (skylineK === 'Orbital Spire') {
            spireX = Math.round(n * LR.range(0.38, 0.62));
            for (let y = 0; y < hor; y++) {
              const v = y / Math.max(1, hor);
              const hw = Math.max(1, Math.round((1 + v * 3.2) * s));
              rect(g0, spireX - hw, y, hw * 2 + 1, 1, nearSil);
              put(g0, spireX - hw, y, SP.alloy[2]);
              put(g0, spireX + hw, y, SP.alloy[1]);
              put(g0, spireX, y, y % 2 === 0 ? SP.neon[2] : SP.neon[1]);
            }
            K.glow(g0, spireX, Math.round(hor * 0.35), 9 * s, SP.neon[1], 3, 0.25);
            neonCols.push([spireX, SP.neon[3]], [spireX - 2, SP.sec], [spireX + 2, SP.neon[2]]);
          } else {
            // Holo-Billboard megatower
            const sideB = LR.bool() ? 1 : -1;
            billW = Math.round(10 * s); billH = Math.round(6 * s);
            billX = sideB > 0 ? Math.round(n * 0.56) : Math.round(n * 0.14);
            billY = Math.round(hor * 0.18);
            rect(g0, billX - 1, billY - 1, billW + 2, hor - billY + 1, nearSil);
            K.glow(g0, billX + (billW >> 1), billY + (billH >> 1), 9 * s, SP.neon[1], 3, 0.34);
            rect(g0, billX, billY, billW, billH, SP.neon[0]);
            for (let x = billX; x < billX + billW; x++) { put(g0, x, billY, SP.neon[3]); put(g0, x, billY + billH - 1, SP.neon[2]); }
            for (let y = billY; y < billY + billH; y++) { put(g0, billX, y, SP.neon[2]); put(g0, billX + billW - 1, y, SP.neon[2]); }
            neonCols.push([billX + 2, SP.neon[2]], [billX + billW - 3, SP.sec]);
          }

          // Rain-slicked neon canyon & wet rooftop reflection pool below horizon
          for (let y = hor; y < n; y++) {
            const v = (y - hor) / Math.max(1, n - hor);
            const baseC = y === hor ? mix(SP.neon[1], SP.sky[3], 0.45) : mix(SP.sky[1], SP.ink, v * 0.65);
            bg.fill(baseC, y * n, (y + 1) * n);
          }
          for (const [nx, nc] of neonCols) {
            for (let y = hor + 1; y < railY; y++) {
              const v = (y - hor) / Math.max(1, railY - hor);
              if (K.hash(nx, y, bldSeed + 3) < 0.72) {
                bg[y * n + cl(nx, 0, n - 1)] = mix(bg[y * n + cl(nx, 0, n - 1)], nc, 0.65 - v * 0.3);
                if (nx + 1 < n) bg[y * n + nx + 1] = mix(bg[y * n + nx + 1], nc, 0.32 - v * 0.15);
              }
            }
          }

          // Sleek rain-slicked alloy skydeck parapet with inlaid neon strip
          const front = new Uint32Array(n * n), FL = K.layer(n);
          const bh = Math.round(3 * s) + 1;
          for (let x = 0; x < n; x++) {
            put(FL, x, railY, (x % 5 === 0) ? SP.neon[3] : SP.alloy[4]);
            put(FL, x, railY + 1, SP.alloy[2]);
            put(FL, x, railY + 2, (x % 7 === 0) ? SP.neon[3] : SP.neon[2]);
            for (let r = 3; r < bh; r++) put(FL, x, railY + r, SP.alloy[0]);
          }
          const postSp = Math.round(11 * s);
          for (let x = 4; x < n; x += postSp) {
            rect(FL, x, railY + bh, 3, n - railY - bh, SP.alloy[1]);
            put(FL, x, railY + bh, SP.alloy[3]);
            put(FL, x + 1, railY + bh + 2, SP.sec);
          }
          K.commit({ n, d: front }, FL, SP.ink);
          const frontSp = toSparse(front);

          // Glowing cyber takeout synth-cone with plasma-gold chips
          const CL = K.layer(n);
          for (let q = 0; q < coneLen; q++) {
            const hh = Math.max(1, Math.round(1 + (coneH - 1) * q / (coneLen - 1))), xx = tipX + m * q;
            for (let r = 0; r < hh; r++) put(CL, xx, feet - r, r === hh - 1 ? SP.alloy[4] : q % 3 === 1 ? SP.neon[2] : SP.alloy[1]);
          }
          for (let j = 0; j < 4; j++) put(CL, mouthX + m * (1 + j), feet - 2, j === 3 ? chipC[4] : chipC[2]);
          for (let j = 0; j < 3; j++) put(CL, mouthX + m * (1 + j), feet - 3, j === 2 ? SP.sec : chipC[3]);
          const coneBuf = new Uint32Array(n * n);
          K.commit({ n, d: coneBuf }, CL, SP.ink);
          const coneSp = toSparse(coneBuf);

          // Hover-traffic lanes zipping between megastructures
          const traffic = Array.from({ length: 6 }, (_, i) => ({
            x: LR.range(0, n),
            y: Math.round(hor * (0.34 + (i % 3) * 0.22)) + (i > 2 ? 1 : 0),
            vx: LR.range(11, 22) * s * (i & 1 ? 1 : -1),
            len: Math.round((3 + (i % 2) * 2) * s),
            col: i & 1 ? SP.sec : SP.neon[3],
          }));

          const sitG = (b, pose, face, dy, chip) => {
            const spG = GULL[pose], flip = face < 0, x0 = Math.round(b.x) - (flip ? spG.w - 1 - spG.feet : spG.feet), y0 = feet - spG.h + 1 + dy;
            K.blit(BL, spG, x0, y0, ch => GC[String.fromCharCode(ch)], flip);
            if (chip) { const bx = Math.round(b.x) + face * 6, by = y0 + 5; put(BL, bx, by, chipC[3]); put(BL, bx + face, by, chipC[4]); }
            commitBox(g, BL, SP.ink, x0 - 2, y0 - 2, x0 + spG.w + 2, y0 + spG.h + 2);
          };

          return (t, dt) => {
            const taps = g.input.taps();
            for (const tp of taps) {
              stormT = t; tapSeq++;
              tossed.push({ x: tp.x * n, y: tp.y * n, vx: (K.hash(tapSeq, 1, seed) - 0.5) * 8, vy: -8 * s, born: t });
              if (tossed.length > 6) tossed.shift();
              gliders[tapSeq % gliders.length].tx = tp.x * n; gliders[tapSeq % gliders.length].ty = tp.y * n; gliders[tapSeq % gliders.length].swoop = t + 2.2;
            }
            const drag = g.input.down && g.input.inside, ix = g.input.x * n, iy = g.input.y * n;
            d.set(bg);

            // Storm Flash lightning pulse or Holo-Mist drifting haze
            if (weatherK === 'Storm Flash' && frac(t * 0.23) < 0.08) {
              for (let y = 0; y < Math.round(hor * 0.5); y++) {
                const row = y * n;
                for (let x = 0; x < n; x++) if (d[row + x] === SP.sky[0] || d[row + x] === SP.sky[1]) d[row + x] = mix(d[row + x], SP.neon[2], 0.4);
              }
            } else if (weatherK === 'Holo-Mist') {
              const my = hor - Math.round(2 * s);
              for (let x = 0; x < n; x++) {
                const mA = 0.25 + 0.18 * Math.sin(x * 0.22 + t * 1.1);
                d[my * n + x] = mix(d[my * n + x], SP.neon[1], mA);
                if (my - 1 >= 0) d[(my - 1) * n + x] = mix(d[(my - 1) * n + x], SP.neon[0], mA * 0.6);
              }
            }

            // Skyline dynamic feature (Orbital climbing pod / Holo-Billboard scanlines)
            if (skylineK === 'Orbital Spire') {
              const py = Math.round(hor - 1 - frac(t * 0.24) * (hor - 2));
              put(g, spireX, py, SP.neon[3]); put(g, spireX - 1, py, SP.sec); put(g, spireX + 1, py, SP.sec);
            } else if (skylineK === 'Holo-Billboard') {
              const scan = ((t * 6) | 0) % Math.max(2, billH - 2);
              for (let x = billX + 1; x < billX + billW - 1; x++) {
                const sy = billY + 1 + scan;
                put(g, x, sy, SP.neon[3]);
                if (((x + ((t * 4) | 0)) % 3) === 0 && billY + 2 < billY + billH - 1) put(g, x, billY + 2, SP.sec);
              }
            }

            // Zipping tiny hover-traffic light trails across the megacity lanes!
            const surge = (t - stormT < 2.0 ? 1.8 : 1.0) * (drag ? 1.4 : 1.0);
            for (const tr of traffic) {
              const span = n + 14;
              const hx2 = (((tr.x + t * tr.vx * surge) % span) + span) % span - 7;
              const dirT = tr.vx > 0 ? 1 : -1;
              const headX = Math.round(hx2);
              put(g, headX, tr.y, hx('#ffffff'));
              for (let k = 1; k <= tr.len; k++) {
                const tx = headX - dirT * k;
                if (tx >= 0 && tx < n) d[tr.y * n + tx] = mix(d[tr.y * n + tx], tr.col, 1 - k / (tr.len + 1));
              }
            }

            // Wet neon canyon reflection shimmer below horizon
            seaGlints(d, n, hor + 1, railY, SP.neon[2], t, seed, 0.24, 1);

            // Cyber gliding gulls with glowing neon wingtip trails
            for (const gl of gliders) {
              let gx = ((gl.x + t * gl.vx) % (n + 14) + (n + 14)) % (n + 14) - 7;
              let gy = gl.y + Math.sin(t * 0.9 + gl.ph * 6) * 1.5 * s;
              if (drag) { gx += (ix - gx) * 0.38; gy += (iy - gy) * 0.38; }
              else if (gl.swoop > t) { const k = sm(1 - (gl.swoop - t) / 2.2); gx += (gl.tx - gx) * Math.sin(k * Math.PI) * 0.7; gy += (gl.ty - gy) * Math.sin(k * Math.PI) * 0.7; }
              flyGull(g, gx, gy, gl.W, Math.sin(t * 8 + gl.ph * 10) * 0.65, gl.vx > 0 ? 1 : -1, GC);
            }

            // Neon rain sheen streaks across the skyline
            if (weatherK !== 'Holo-Mist') {
              drawRain(d, n, mix(SP.neon[3], hx('#ffffff'), 0.35), t, seed, Math.round((weatherK === 'Neon Drizzle' ? 28 : 18) * s), railY);
            }

            drawSparse(d, frontSp);
            // Animated rain sheen glints sliding along wet skydeck rail top
            const sheenX = ((t * 14) | 0) % n;
            put(g, sheenX, railY, hx('#ffffff'));
            put(g, (sheenX + 1) % n, railY, SP.neon[3]);
            K.glow(g, mouthX, feet - 3, 5 * s, SP.neon[1], 2, 0.25);

            const u = frac((t + off) / per) * per, storm = t - stormT < 2.0;
            const st = u > 3.6 && u < 4.8 ? 'peck' : u >= 4.8 && u < 5.6 ? 'grab' : u >= 5.6 && u < 7.2 ? 'away' : u >= 7.2 && u < 8.4 ? 'land' : 'sit';
            const rFace = drag ? (ix < rival.x ? -1 : 1) : rival.face;
            const rPose = (u > 4 && u < 6.8) || storm || drag ? (((t * 4) | 0) & 1 ? 'wings' : 'squawk') : 'sit';
            sitG(rival, rPose, rFace, storm && ((t * 6) | 0) & 1 ? -1 : 0, false);
            drawSparse(d, coneSp);
            if (st === 'sit' || st === 'peck' || st === 'grab') {
              const tFace = drag ? (ix < thief.x ? -1 : 1) : thief.face;
              sitG(thief, st === 'peck' ? 'peck' : storm ? 'squawk' : 'sit', tFace, st === 'grab' ? -1 : 0, st === 'grab');
            } else {
              const a = st === 'away' ? (u - 5.6) / 1.6 : sm((u - 7.2) / 1.2);
              const fx = st === 'away' ? thief.x - thief.face * a * n * 0.7 : thief.x - thief.face * (1 - a) * n * 0.65;
              const fy = st === 'away' ? feet - 9 - a * n * 0.5 : -5 + (feet - 4) * a;
              flyGull(g, fx, fy, Math.round(8 * s), Math.sin(t * 12), st === 'away' ? -thief.face : thief.face, GC, st === 'away' ? chipC : null);
            }

            // Tossed glowing plasma chips & neon rain splashes + drone-lure cursor
            for (const c of tossed) {
              const age = t - c.born; if (age > 2.4) continue;
              const cx = Math.round(c.x + c.vx * age), cy = Math.round(c.y + c.vy * age + 14 * s * age * age);
              if (cy < railY) { put(g, cx, cy, SP.sec); put(g, cx + 1, cy, chipC[4]); }
              else { const r = Math.round((age - 0.4) * 5); put(g, cx - r, railY - 1, SP.neon[3]); put(g, cx + r, railY - 1, SP.sec); }
            }
            if (drag) {
              const cx = ix | 0, cy = iy | 0;
              K.glow(g, cx, cy, 4 * s, SP.neon[2], 2, 0.42);
              put(g, cx, cy, hx('#ffffff')); put(g, cx - 1, cy, SP.sec); put(g, cx + 1, cy, SP.sec);
            }
          };
        }

        // ---- LEG 1: Midnight Lantern (Bioluminescent harbour under swaying paper lanterns)
        if (leg.id === 1) {
          const bloomK = wpick(LR, [['Cyan Tide', 4], ['Violet Tide', 3], ['Gold Tide', 3]]);
          const lantK = wpick(LR, [['Garland', 4], ['Beacon', 3], ['Floating', 3]]);
          const moonK = wpick(LR, [['Crescent', 4], ['Full Halo', 3], ['Starfall', 3]]);
          T(g, 'Bloom', bloomK); T(g, 'Lanterns', lantK); T(g, 'Night', moonK);

          const BLP = {
            'Cyan Tide': { bio: ramp(['#164468', '#22829e', '#46d0dc', '#c0f6ff']), sky: ramp(['#070c22', '#0d1536', '#16224e', '#203064']), sea: ramp(['#2c7894', '#0e1b3c', '#0b1532', '#102248']), lan: ramp(['#e26832', '#ffaa44', '#ffe288', '#fff8d4']) },
            'Violet Tide': { bio: ramp(['#3a1e64', '#7640b4', '#c070f0', '#f4d4ff']), sky: ramp(['#0a0820', '#161238', '#241e52', '#342c6c']), sea: ramp(['#6e4898', '#141236', '#100e2c', '#181642']), lan: ramp(['#e05848', '#ff9860', '#ffd498', '#fff4dc']) },
            'Gold Tide': { bio: ramp(['#4c3818', '#986c22', '#e8b642', '#fff0a4']), sky: ramp(['#090e24', '#121a3a', '#1c2650', '#283464']), sea: ramp(['#886c36', '#101836', '#0c122c', '#141e40']), lan: ramp(['#d84438', '#ff8248', '#ffc670', '#fff0c4']) },
          }[bloomK];
          const amb = hx('#0c122c'), key = BLP.lan[2], ink = hx('#070a1c');
          const GC = {
            w: mix(hx('#d8e2f8'), BLP.lan[2], 0.35), v: mix(hx('#485680'), amb, 0.3),
            h: mix(hx('#6a7ca8'), BLP.bio[2], 0.28), g: mix(hx('#384672'), amb, 0.25), d: mix(hx('#242e52'), amb, 0.3),
            k: hx('#141a34'), s: BLP.bio[3], y: BLP.lan[2], r: BLP.lan[0], e: BLP.bio[3], o: BLP.lan[1], m: BLP.lan[0],
          };
          const chipC = BLP.lan;
          const bg = new Uint32Array(n * n), g0 = { n, d: bg };
          K.bands(g0, 0, hor, BLP.sky);
          // stars
          for (let k = 0; k < Math.round(18 * s); k++) {
            const sx = LR.int(1, n - 2), sy = LR.int(1, hor - 2);
            bg[sy * n + sx] = mix(hx('#eef4ff'), BLP.bio[2], LR.range(0.1, 0.5));
          }
          const mx = Math.round(n * LR.range(0.22, 0.78)), my = Math.round(n * LR.range(0.14, 0.24));
          if (moonK === 'Crescent') {
            K.glow(g0, mx, my, 8 * s, BLP.bio[1], 3, 0.3);
            K.ell(g0, mx, my, 3 * s, 3 * s, () => hx('#eef4ff'));
            K.ell(g0, mx + 1.4 * s, my - 0.6 * s, 2.5 * s, 2.5 * s, () => BLP.sky[1]);
          } else if (moonK === 'Full Halo') {
            K.glow(g0, mx, my, 12 * s, BLP.bio[2], 4, 0.35);
            K.ell(g0, mx, my, 3.3 * s, 3.3 * s, () => hx('#f6f8ff'));
          }
          for (let y = hor; y < n; y++) {
            const v = (y - hor) / (n - hor);
            const c = y === hor ? BLP.sea[0] : v < 0.25 ? BLP.sea[1] : v < 0.6 ? BLP.sea[2] : BLP.sea[3];
            bg.fill(c, y * n, (y + 1) * n);
          }
          // dark timber pier rail with warm lantern top-rim
          const front = new Uint32Array(n * n), FL = K.layer(n);
          const R5 = lit5(hx('#2a2844'), BLP.lan[2], amb);
          for (let x = 0; x < n; x++) { put(FL, x, railY, R5[4]); put(FL, x, railY + 1, R5[2]); put(FL, x, railY + 2, R5[1]); put(FL, x, railY + 3, R5[0]); }
          for (let x = 4; x < n; x += Math.round(10 * s)) rect(FL, x, railY + 4, 2, n - railY - 4, R5[1]);
          K.commit({ n, d: front }, FL, ink);
          const frontSp = toSparse(front);
          // glowing lantern basket of chips
          const CL = K.layer(n);
          for (let q = 0; q < coneLen; q++) {
            const hh = Math.max(1, Math.round(1 + (coneH - 1) * q / (coneLen - 1))), xx = tipX + m * q;
            for (let r = 0; r < hh; r++) put(CL, xx, feet - r, r === hh - 1 ? BLP.lan[2] : q % 2 ? BLP.lan[1] : BLP.lan[0]);
          }
          for (let j = 0; j < 4; j++) put(CL, mouthX + m * (1 + j), feet - 2, BLP.lan[3]);
          const coneBuf = new Uint32Array(n * n);
          K.commit({ n, d: coneBuf }, CL, ink);
          const coneSp = toSparse(coneBuf);
          const beaconSide = LR.sign();
          const floaters = Array.from({ length: 4 }, (_, i) => ({ x: LR.range(4, n - 4), y: LR.range(4, hor - 2), sp: LR.range(0.6, 1.3), ph: i * 1.7 }));

          const sitG = (b, pose, face, dy, chip) => {
            const spG = GULL[pose], flip = face < 0, x0 = Math.round(b.x) - (flip ? spG.w - 1 - spG.feet : spG.feet), y0 = feet - spG.h + 1 + dy;
            K.blit(BL, spG, x0, y0, ch => GC[String.fromCharCode(ch)], flip);
            if (chip) { const bx = Math.round(b.x) + face * 6, by = y0 + 5; put(BL, bx, by, BLP.lan[3]); put(BL, bx + face, by, BLP.lan[2]); }
            commitBox(g, BL, ink, x0 - 2, y0 - 2, x0 + spG.w + 2, y0 + spG.h + 2);
          };
          return (t, dt) => {
            const taps = g.input.taps();
            for (const tp of taps) {
              stormT = t; tapSeq++;
              tossed.push({ x: tp.x * n, y: tp.y * n, born: t });
              if (tossed.length > 6) tossed.shift();
              gliders[tapSeq % gliders.length].tx = tp.x * n; gliders[tapSeq % gliders.length].ty = tp.y * n; gliders[tapSeq % gliders.length].swoop = t + 2.2;
            }
            const drag = g.input.down && g.input.inside, ix = g.input.x * n, iy = g.input.y * n;
            d.set(bg);
            // starfall shooting star
            if (moonK === 'Starfall') {
              const sf = frac(t * 0.28);
              if (sf < 0.35) {
                const a = sf / 0.35, x1 = Math.round(n * 0.15 + a * n * 0.6), y1 = Math.round(2 + a * hor * 0.5);
                for (let k = 0; k < 5; k++) put(g, x1 - k, y1 - (k >> 1), mix(BLP.bio[3], BLP.sky[1], k / 5));
              }
            }
            // bioluminescent wave crests in the dark sea
            for (let y = hor + 1; y < railY; y += 2) {
              const v = (y - hor) / (railY - hor), row = y * n;
              for (let x = 0; x < n; x++) {
                const wv = Math.sin(x * 0.25 + t * (1.2 + v * 1.4) + y * 0.6);
                if (wv > 0.72) d[row + x] = mix(d[row + x], wv > 0.9 ? BLP.bio[3] : BLP.bio[2], 0.75);
              }
            }
            // lanterns: Garland, Beacon, or Floating
            const swing = Math.sin(t * 2.2 + (t - stormT < 2 ? Math.sin(t * 14) * 0.6 : 0));
            if (lantK === 'Garland') {
              for (let x = 0; x < n; x++) {
                const sag = Math.round(3 + Math.sin(x / n * Math.PI) * 4 * s);
                put(g, x, sag, mix(BLP.sky[3], ink, 0.5));
              }
              for (let k = 1; k <= 3; k++) {
                const lx = Math.round(n * k / 4 + swing * 0.7), ly = Math.round(5 + Math.sin(k / 4 * Math.PI) * 4 * s);
                K.glow(g, lx, ly + 1, 5.5 * s, BLP.lan[1], 3, 0.35);
                rect(g, lx - 1, ly, 3, 3, BLP.lan[1]); put(g, lx, ly + 1, BLP.lan[3]); put(g, lx, ly - 1, ink);
              }
            } else if (lantK === 'Beacon') {
              const bx = beaconSide > 0 ? n - Math.round(5 * s) : Math.round(4 * s), by = Math.round(hor * 0.48);
              rect(g, bx, by, 2, railY - by, ink);
              K.glow(g, bx + 1, by, 9 * s, BLP.lan[2], 4, 0.45);
              rect(g, bx - 1, by - 2, 4, 4, BLP.lan[2]); put(g, bx, by - 1, BLP.lan[3]); put(g, bx + 1, by - 1, BLP.lan[3]);
            } else {
              for (const fl of floaters) {
                const ly = ((fl.y - t * fl.sp) % (hor - 3) + (hor - 3)) % (hor - 3) + 1;
                const lx = fl.x + Math.sin(t * 1.1 + fl.ph) * 2;
                const bx = lx | 0, by = ly | 0;
                for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
                  const d2 = dx * dx + dy * dy; if (d2 > 5) continue;
                  const px = bx + dx, py = by + dy;
                  if (px >= 0 && px < n && py >= 0 && py < hor) d[py * n + px] = mix(d[py * n + px], BLP.lan[1], d2 <= 1 ? 0.55 : 0.25);
                }
                rect(g, bx - 1, by - 1, 2, 3, BLP.lan[2]); put(g, bx, by, BLP.lan[3]); put(g, bx, by - 2, ink);
              }
            }
            // gliding nocturnal gulls
            for (const gl of gliders) {
              let gx = ((gl.x + t * gl.vx) % (n + 14) + (n + 14)) % (n + 14) - 7;
              let gy = gl.y + Math.sin(t * 0.8 + gl.ph * 6) * 1.5 * s;
              if (drag) { gx += (ix - gx) * 0.4; gy += (iy - gy) * 0.4; }
              else if (gl.swoop > t) { const k = sm(1 - (gl.swoop - t) / 2.2); gx += (gl.tx - gx) * Math.sin(k * Math.PI) * 0.7; gy += (gl.ty - gy) * Math.sin(k * Math.PI) * 0.7; }
              flyGull(g, gx, gy, gl.W, Math.sin(t * 9 + gl.ph * 10) * 0.6, gl.vx > 0 ? 1 : -1, GC);
            }
            drawSparse(d, frontSp);
            K.glow(g, mouthX, feet - 3, 6 * s, BLP.lan[1], 3, 0.25);
            const u = frac((t + off) / per) * per, storm = t - stormT < 2.0;
            const st = u > 3.6 && u < 4.8 ? 'peck' : u >= 4.8 && u < 5.6 ? 'grab' : u >= 5.6 && u < 7.1 ? 'away' : u >= 7.1 && u < 8.2 ? 'land' : 'sit';
            sitG(rival, (u > 4 && u < 6.6) || storm || drag ? (((t * 4) | 0) & 1 ? 'wings' : 'squawk') : 'sit', drag ? (ix < rival.x ? -1 : 1) : rival.face, storm && ((t * 6) | 0) & 1 ? -1 : 0, false);
            drawSparse(d, coneSp);
            if (st === 'sit' || st === 'peck' || st === 'grab') sitG(thief, st === 'peck' ? 'peck' : storm ? 'squawk' : 'sit', drag ? (ix < thief.x ? -1 : 1) : thief.face, st === 'grab' ? -1 : 0, st === 'grab');
            else {
              const a = st === 'away' ? (u - 5.6) / 1.5 : sm((u - 7.1) / 1.1);
              const fx = st === 'away' ? thief.x - thief.face * a * n * 0.7 : thief.x - thief.face * (1 - a) * n * 0.65;
              const fy = st === 'away' ? feet - 9 - a * n * 0.5 : -5 + (feet - 4) * a;
              flyGull(g, fx, fy, Math.round(8 * s), Math.sin(t * 12), st === 'away' ? -thief.face : thief.face, GC, st === 'away' ? chipC : null);
            }
            // bioluminescent tap bursts & drag firefly trail
            for (const c of tossed) {
              const age = t - c.born; if (age > 2.2) continue;
              const r = age * 7 * s;
              for (let k = 0; k < 6; k++) {
                const ang = k * TAU / 6 + age * 2, px = Math.round(c.x + Math.cos(ang) * r), py = Math.round(c.y + Math.sin(ang) * r * 0.7);
                put(g, px, py, k & 1 ? BLP.bio[3] : BLP.lan[3]);
              }
            }
            if (drag) { K.glow(g, ix, iy, 5 * s, BLP.bio[2], 2, 0.45); put(g, ix | 0, iy | 0, BLP.bio[3]); }
          };
        }

        // ---- LEG 2: Vector Flock (Tron-like glowing perspective wireframe grid & razor-lit neon silhouettes)
        {
          const gridK = wpick(LR, [['Electric Cyan', 4], ['Solar Amber', 3], ['Laser Magenta', 3]]);
          const horK = wpick(LR, [['Synth Sun', 4], ['Data Monoliths', 3], ['Laser Arch', 3]]);
          const pulseK = wpick(LR, [['Grid Wave', 4], ['Scan Sweep', 3], ['Data Rain', 3]]);
          T(g, 'Grid', gridK); T(g, 'Horizon', horK); T(g, 'Pulse', pulseK);

          const TP = {
            'Electric Cyan': {
              void: ramp(['#040614', '#070b22', '#0c1334', '#121d48']),
              pri: ramp(['#0c4868', '#1698c4', '#3ce8ff', '#d4fbff']),
              sec: ramp(['#8a2818', '#ff6c2c', '#ffc858']),
            },
            'Solar Amber': {
              void: ramp(['#0a0612', '#140c1e', '#20142e', '#2e1d3e']),
              pri: ramp(['#7a3610', '#d87218', '#ffba38', '#fff4b8']),
              sec: ramp(['#146c88', '#38d8ff', '#c8f8ff']),
            },
            'Laser Magenta': {
              void: ramp(['#080516', '#120a28', '#1e123e', '#2e1a58']),
              pri: ramp(['#681450', '#c8288a', '#ff5cc4', '#ffd8f4']),
              sec: ramp(['#1682a4', '#4cf0ff', '#d4feff']),
            },
          }[gridK];

          // Dark obsidian-void silhouettes with razor-bright neon contour rims & blazing white optic eyes
          const GC = {
            w: TP.void[2], v: TP.void[1], h: TP.pri[2], g: TP.void[1], d: TP.void[0],
            k: TP.pri[1], s: TP.pri[3], y: TP.sec[1], r: TP.sec[2], e: hx('#ffffff'), o: TP.pri[2], m: TP.sec[2],
          };
          const chipC = [TP.sec[0], TP.sec[1], TP.sec[2], TP.pri[3], hx('#ffffff')];

          const bg = new Uint32Array(n * n), g0 = { n, d: bg };
          K.bands(g0, 0, hor, TP.void);
          // crisp star-grid nodes in the obsidian sky
          for (let k = 0; k < Math.round(14 * s); k++) {
            const sx = LR.int(1, n - 2), sy = LR.int(1, Math.max(2, hor - 4));
            bg[sy * n + sx] = mix(TP.pri[3], TP.void[1], LR.range(0.15, 0.55));
          }

          // Focal horizon monument
          const vpx = n >> 1;
          if (horK === 'Synth Sun') {
            const sr = 7.2 * s, sy = hor - Math.round(2 * s);
            K.glow(g0, vpx, sy, 13 * s, TP.sec[1], 4, 0.34);
            K.ell(g0, vpx, sy, sr, sr, (x, y, nx, ny) => {
              if (y >= hor) return 0;
              // iconic dark horizontal retro-synth slices toward horizon
              const rel = (y - (sy - sr)) / (sr * 2);
              if (rel > 0.45 && ((y & 1) === 0)) return 0;
              return rel < 0.35 ? TP.sec[2] : rel < 0.68 ? TP.sec[1] : TP.pri[2];
            });
          } else if (horK === 'Data Monoliths') {
            const ms = [
              [Math.round(n * 0.22), Math.round(6 * s), Math.round(10 * s)],
              [Math.round(n * 0.5), Math.round(8 * s), Math.round(13 * s)],
              [Math.round(n * 0.78), Math.round(5.5 * s), Math.round(9 * s)],
            ];
            for (const [mx, mw, mh] of ms) {
              const topY = Math.max(1, hor - mh);
              for (let y = topY; y < hor; y++) {
                const u = (y - topY) / Math.max(1, mh);
                const hw = Math.max(0, Math.round(u * mw));
                for (let x = mx - hw; x <= mx + hw; x++) {
                  if (x < 0 || x >= n) continue;
                  const edge = x === mx - hw || x === mx + hw || y === topY;
                  bg[y * n + x] = edge ? TP.pri[3] : (x === mx ? TP.pri[1] : TP.void[0]);
                }
              }
            }
          } else {
            // Twin concentric hard-light Laser Arches framing the vanishing point
            K.glow(g0, vpx, hor - 2, 12 * s, TP.pri[1], 3, 0.28);
            for (const [ar, col] of [[11.5 * s, TP.pri[2]], [7.5 * s, TP.sec[2]]]) {
              for (let a = 0; a <= 48; a++) {
                const ang = Math.PI + (a / 48) * Math.PI;
                const px = Math.round(vpx + Math.cos(ang) * ar * 1.15);
                const py = Math.round(hor + Math.sin(ang) * ar * 0.85);
                if (px >= 0 && px < n && py >= 0 && py < hor) bg[py * n + px] = col;
              }
            }
          }

          // Electric glowing horizon seam
          for (let x = 0; x < n; x++) {
            if (hor - 1 >= 0) bg[(hor - 1) * n + x] = mix(bg[(hor - 1) * n + x], TP.pri[2], 0.45);
            bg[hor * n + x] = TP.pri[3];
            if (hor + 1 < n) bg[(hor + 1) * n + x] = TP.pri[1];
          }

          // Pre-baked deep void floor + converging radial perspective wireframe lines
          for (let y = hor + 1; y < n; y++) {
            const v = (y - hor) / Math.max(1, n - hor);
            bg.fill(v < 0.35 ? TP.void[1] : TP.void[0], y * n, (y + 1) * n);
          }
          const raySlopes = [-2.6, -1.75, -1.15, -0.65, -0.25, 0.25, 0.65, 1.15, 1.75, 2.6];
          for (const sl of raySlopes) {
            for (let y = hor + 1; y < n; y++) {
              const dy = y - hor;
              const rx = Math.round(vpx + dy * sl);
              if (rx >= 0 && rx < n) {
                const v = dy / Math.max(1, n - hor);
                bg[y * n + rx] = mix(TP.pri[0], TP.pri[2], 0.25 + v * 0.72);
              }
            }
          }

          // Hard-light wireframe rail
          const front = new Uint32Array(n * n), FL = K.layer(n);
          const bh = Math.round(3 * s) + 1;
          for (let x = 0; x < n; x++) {
            put(FL, x, railY, TP.pri[3]);
            for (let r = 1; r < bh - 1; r++) put(FL, x, railY + r, (x % 6 === 0) ? TP.pri[1] : TP.void[0]);
            put(FL, x, railY + bh - 1, TP.pri[2]);
          }
          for (let x = 4; x < n; x += Math.round(10 * s)) {
            for (let y = railY + bh; y < n; y++) {
              put(FL, x, y, TP.pri[2]);
              put(FL, x + 1, y, TP.void[0]);
              put(FL, x + 2, y, TP.pri[1]);
            }
            put(FL, x + 1, railY + 1, TP.sec[2]);
          }
          K.commit({ n, d: front }, FL, TP.void[0]);
          const frontSp = toSparse(front);

          // Hard-light faceted energy-prism cone overflowing with glowing data shards
          const CL = K.layer(n);
          for (let q = 0; q < coneLen; q++) {
            const hh = Math.max(1, Math.round(1 + (coneH - 1) * q / (coneLen - 1))), xx = tipX + m * q;
            for (let r = 0; r < hh; r++) {
              const edge = r === hh - 1 || r === 0 || q === coneLen - 1;
              put(CL, xx, feet - r, edge ? TP.pri[3] : (q % 2 === 0 ? TP.pri[0] : TP.void[1]));
            }
          }
          for (let j = 0; j < 4; j++) put(CL, mouthX + m * (1 + j), feet - 2, j & 1 ? TP.sec[2] : TP.sec[1]);
          for (let j = 0; j < 3; j++) put(CL, mouthX + m * (1 + j), feet - 3, TP.pri[3]);
          const coneBuf = new Uint32Array(n * n);
          K.commit({ n, d: coneBuf }, CL, TP.pri[2]);
          const coneSp = toSparse(coneBuf);

          const sitG = (b, pose, face, dy, chip) => {
            const spG = GULL[pose], flip = face < 0, x0 = Math.round(b.x) - (flip ? spG.w - 1 - spG.feet : spG.feet), y0 = feet - spG.h + 1 + dy;
            K.blit(BL, spG, x0, y0, ch => GC[String.fromCharCode(ch)], flip);
            if (chip) { const bx = Math.round(b.x) + face * 6, by = y0 + 5; put(BL, bx, by, TP.sec[2]); put(BL, bx + face, by, hx('#ffffff')); }
            // Razor-lit glowing neon contour outline!
            commitBox(g, BL, TP.pri[2], x0 - 2, y0 - 2, x0 + spG.w + 2, y0 + spG.h + 2);
          };

          return (t, dt) => {
            const taps = g.input.taps();
            for (const tp of taps) {
              stormT = t; tapSeq++;
              tossed.push({ x: tp.x * n, y: tp.y * n, born: t });
              if (tossed.length > 6) tossed.shift();
              gliders[tapSeq % gliders.length].tx = tp.x * n; gliders[tapSeq % gliders.length].ty = tp.y * n; gliders[tapSeq % gliders.length].swoop = t + 2.2;
            }
            const drag = g.input.down && g.input.inside, ix = g.input.x * n, iy = g.input.y * n;
            const boost = (t - stormT < 2.0 ? 2.2 : 1) * (drag ? 1.5 : 1);
            d.set(bg);

            // Scrolling perspective horizontal wireframe floor lines (exact quadratic z-depth acceleration)
            const nBars = 6;
            for (let k = 0; k < nBars; k++) {
              const z = frac(k / nBars + t * 0.34 * boost);
              const y = hor + 1 + Math.round(z * z * (n - hor - 2));
              if (y >= railY || y >= n) continue;
              const col = z > 0.72 ? TP.pri[3] : z > 0.38 ? TP.pri[2] : TP.pri[1];
              const row = y * n;
              for (let x = 0; x < n; x++) d[row + x] = mix(d[row + x], col, 0.55 + z * 0.42);
            }

            // Pulse sub-trait dynamic energy effect
            if (pulseK === 'Grid Wave') {
              const pz = frac(t * 0.55 * boost);
              const py = hor + 1 + Math.round(pz * pz * (railY - hor - 2));
              if (py < railY) {
                const row = py * n;
                for (let x = 0; x < n; x++) d[row + x] = mix(d[row + x], TP.sec[2], 0.85);
              }
            } else if (pulseK === 'Scan Sweep') {
              const sx = Math.round(frac(t * 0.32 * boost) * (n - 1));
              for (let y = 1; y < railY; y++) d[y * n + sx] = mix(d[y * n + sx], TP.sec[2], y === hor ? 0.95 : 0.42);
            } else {
              // Data Rain: luminous packets rising cleanly from the electric horizon
              for (let k = 0; k < 8; k++) {
                const px = Math.round((k + 0.5) * n / 8);
                const py = hor - 1 - Math.round(frac(t * 0.45 + k * 0.37) * (hor - 2));
                if (py >= 1) { put(g, px, py, TP.pri[3]); if (py + 1 < hor) put(g, px, py + 1, TP.sec[1]); }
              }
            }

            // Wireframe gliders with glowing hard-light wingtip trails
            for (const gl of gliders) {
              let gx = ((gl.x + t * gl.vx * (drag ? 1.35 : 1)) % (n + 14) + (n + 14)) % (n + 14) - 7;
              let gy = gl.y + Math.sin(t * 1.1 + gl.ph * 6) * 1.2 * s;
              if (drag) { gx += (ix - gx) * 0.4; gy += (iy - gy) * 0.4; }
              else if (gl.swoop > t) { const k = sm(1 - (gl.swoop - t) / 2.2); gx += (gl.tx - gx) * Math.sin(k * Math.PI) * 0.72; gy += (gl.ty - gy) * Math.sin(k * Math.PI) * 0.72; }
              const gdir = gl.vx > 0 ? 1 : -1;
              for (let tr = 1; tr <= 4; tr++) {
                const tx = Math.round(gx - gdir * (gl.W * 0.6 + tr * 1.6)), ty = Math.round(gy);
                if (tx >= 0 && tx < n && ty >= 0 && ty < hor) d[ty * n + tx] = mix(d[ty * n + tx], TP.pri[2], 0.75 - tr * 0.16);
              }
              flyGull(g, gx, gy, gl.W, Math.sin(t * 10 + gl.ph * 10) * 0.6, gdir, GC);
            }

            drawSparse(d, frontSp);
            // Travelling pulse node along hard-light rail top
            const rpx = ((t * 18 * boost) | 0) % n;
            put(g, rpx, railY, TP.sec[2]); put(g, (rpx + 1) % n, railY, hx('#ffffff'));

            const u = frac((t + off) / per) * per, storm = t - stormT < 2.0;
            const st = u > 3.6 && u < 4.8 ? 'peck' : u >= 4.8 && u < 5.6 ? 'grab' : u >= 5.6 && u < 6.7 ? 'away' : u >= 6.7 && u < 7.6 ? 'land' : 'sit';
            sitG(rival, (u > 4 && u < 6.6) || storm || drag ? (((t * 5) | 0) & 1 ? 'wings' : 'squawk') : 'sit', drag ? (ix < rival.x ? -1 : 1) : rival.face, storm && ((t * 7) | 0) & 1 ? -1 : 0, false);
            drawSparse(d, coneSp);
            if (st === 'sit' || st === 'peck' || st === 'grab') sitG(thief, st === 'peck' ? 'peck' : storm ? 'squawk' : 'sit', drag ? (ix < thief.x ? -1 : 1) : thief.face, st === 'grab' ? -1 : 0, st === 'grab');
            else {
              const a = st === 'away' ? (u - 5.6) / 1.1 : sm((u - 6.7) / 0.9);
              const fx = st === 'away' ? thief.x - thief.face * a * n * 0.7 : thief.x - thief.face * (1 - a) * n * 0.65;
              const fy = st === 'away' ? feet - 9 - a * n * 0.5 : -5 + (feet - 4) * a;
              flyGull(g, fx, fy, Math.round(8 * s), Math.sin(t * 13), st === 'away' ? -thief.face : thief.face, GC, st === 'away' ? chipC : null);
            }

            // Expanding circular hard-light shockwave rings on tap + drag vector reticle
            for (const c of tossed) {
              const age = t - c.born; if (age > 2.0) continue;
              const r = 1 + age * 8 * s;
              for (let k = 0; k < 12; k++) {
                const ang = k * TAU / 12 + age * 1.5;
                put(g, Math.round(c.x + Math.cos(ang) * r), Math.round(c.y + Math.sin(ang) * r * 0.75), k & 1 ? TP.sec[2] : TP.pri[3]);
              }
            }
            if (drag) {
              const cx = ix | 0, cy = iy | 0;
              line(g, cx, cy, mouthX, feet - 2, (px, py, idx) => { if ((idx & 1) === 0) put(g, px, py, TP.sec[1]); });
              put(g, cx - 2, cy, TP.pri[3]); put(g, cx + 2, cy, TP.pri[3]); put(g, cx, cy - 2, TP.pri[3]); put(g, cx, cy + 2, TP.pri[3]);
              put(g, cx, cy, TP.sec[2]);
            }
          };
        }
      }

      // ------------------------------------------------ STANDARD EDITION (Seagulls)
      const rf = rareOf(g, 'Seagulls', 'Golden Chip', 'Puffin Visitor');
      T(g, 'Rare Find', rf.label);
      const E = extraOf(g, 'Seagulls');
      const horAccK = g.home ? 'Open Sea' : wpick(E, [['Open Sea', 24], ['Channel Buoy', 20], ['Cargo Ship', 20], ['Sailing Fleet', 18], ['Sea Rainbow', 18]]);
      const railAccK = g.home ? 'Plain' : wpick(E, [['Plain', 24], ['Life Ring', 22], ['Rope Coil', 20], ['Pennant Line', 18], ['Brass Studs', 16]]);
      T(g, 'Sky', skyK); T(g, 'Setting', setK); T(g, 'Snack', snackK); T(g, 'Flock', flockK);
      T(g, 'Horizon', horAccK); T(g, 'Rail Detail', railAccK);
      const C = GL_SKY[skyK], key = C.key, amb = C.amb, ink = mix(hx('#14182e'), amb, 0.35);
      const GC = gullCols(key, amb, false);
      const GC2 = flockK === 'Boss Gull' ? gullCols(key, amb, true) : GC;
      const hor = horStd, railY = railYStd;
      const bg = new Uint32Array(n * n), g0 = { n, d: bg };
      K.bands(g0, 0, hor, C.sky);
      let sunX = -99, moonX = -99;
      if (C.sun) {
        sunX = Math.round(n * R.range(0.18, 0.82));
        K.glow(g0, sunX, hor - 4 * s, 12 * s, C.sun[0], 4, 0.5);
        K.ell(g0, sunX, hor - 4 * s, 3 * s, 3 * s, (x, y, nx, ny) => (y >= hor ? 0 : ny < -0.2 && nx < 0.2 ? C.sun[2] : C.sun[1]));
      }
      if (C.moon) {
        for (let k = 0; k < Math.round(12 * s); k++) put(g0, R.int(1, n - 2), R.int(1, Math.round(hor * 0.7)), mix(hx('#e8f0ff'), C.sky[0], R.range(0.15, 0.55)));
        moonX = Math.round(n * R.range(0.2, 0.8));
        const my = Math.round(hor * 0.32);
        K.glow(g0, moonX, my, 8 * s, hx('#5874b4'), 3, 0.35);
        K.ell(g0, moonX, my, 2.8 * s, 2.8 * s, () => hx('#eef4ff'));
        K.ell(g0, moonX + 1.2 * s, my - 0.5 * s, 2.3 * s, 2.3 * s, () => C.sky[1]);
      }
      // distant landmark matched to Setting for real compositional variety!
      const far = mix(C.sky[3], amb, 0.32), farLit = mix(C.sky[3], amb, 0.16);
      let lhX = -99, lhY = -99;
      if (setK === 'Prom Rail') {
        const headW = (g.home ? 0.42 : R.range(0.32, 0.5)) * n, headH = R.range(2.8, 4.2) * s;
        for (let x = 0; x < n; x++) {
          const u = farSide > 0 ? (n - x) / headW : (x + 1) / headW; if (u > 1) continue;
          const hh = Math.round(headH * Math.sqrt(1 - u * u) + (1 - u) * 1.5 * s);
          for (let y = hor - hh; y < hor; y++) bg[y * n + x] = y === hor - hh ? farLit : far;
        }
      } else if (setK === 'Timber Jetty') {
        const x0 = farSide > 0 ? Math.round(n * 0.46) : 0, x1 = farSide > 0 ? n : Math.round(n * 0.54), py = hor - Math.round(2 * s);
        for (let x = x0; x < x1; x++) { bg[py * n + x] = far; if (x % 3 === 0) for (let y = py + 1; y < hor; y++) bg[y * n + x] = far; }
        const hxp = farSide > 0 ? Math.round(n * 0.64) : Math.round(n * 0.28), hw = Math.round(5 * s);
        rect(g0, hxp, py - Math.round(2 * s), hw, Math.round(2 * s), far);
        rect(g0, hxp + 1, py - Math.round(3 * s), Math.max(1, hw - 2), 1, farLit);
      } else if (setK === 'Stone Wall') {
        // rocky cape + striped distant lighthouse
        const cx = farSide > 0 ? Math.round(n * 0.78) : Math.round(n * 0.22);
        for (let x = cx - Math.round(6 * s); x <= cx + Math.round(6 * s); x++) {
          if (x < 0 || x >= n) continue;
          const hh = Math.max(1, Math.round(2.5 * s * (1 - Math.abs(x - cx) / (7 * s))));
          for (let y = hor - hh; y < hor; y++) bg[y * n + x] = far;
        }
        const lw = Math.max(2, Math.round(2 * s)), lh = Math.round(7 * s);
        lhX = cx; lhY = hor - Math.round(2 * s) - lh;
        const lhW = mix(hx('#f4eee4'), C.sky[3], 0.25), lhR = mix(hx('#cc443a'), C.sky[3], 0.25);
        for (let r = 0; r < lh; r++) for (let q = 0; q < lw; q++) put(g0, cx + q - (lw >> 1), hor - Math.round(2 * s) - r, (r >> 1) & 1 ? lhR : lhW);
        put(g0, cx, lhY, hx('#ffe688'));
      } else {
        // Boardwalk: crisp distant sailboats clear of the perched gulls
        const sailC = mix(hx('#f6f2e8'), C.sky[3], 0.18), hullC = mix(hx('#a8463e'), amb, 0.25);
        for (let k = 0; k < 2; k++) {
          const sx = Math.round(n * (k === 0 ? 0.11 : 0.87));
          for (let r = 0; r < Math.round(3.2 * s); r++) for (let q = 0; q <= r >> 1; q++) put(g0, sx + q, hor - 2 - r, sailC);
          rect(g0, sx - 1, hor - 1, 4, 1, hullC);
        }
      }
      const sea = C.sea;
      for (let y = hor; y < n; y++) {
        const v = (y - hor) / (n - hor);
        bg.fill(y === hor ? sea[0] : v < 0.2 ? sea[1] : v < 0.55 ? sea[2] : sea[3], y * n, (y + 1) * n);
      }
      const clouds = Array.from({ length: C.clouds }, () => {
        const w = R.range(6, 10) * s;
        return { x: R.range(0, n * 1.5), y: R.range(0.08, 0.25) * n, w, sp: R.range(0.25, 0.65) * (skyK === 'Squall' ? 2.4 : 1), pts: makeCloud(w, C.cloud) };
      });

      // foreground perch structure
      const front = new Uint32Array(n * n), FL = K.layer(n);
      if (setK === 'Prom Rail') {
        const RP = lit5(hx(RAIL_PAINT[paintK]), key, amb), rh = Math.round(2 * s) + 1;
        for (let x = 0; x < n; x++) { put(FL, x, railY, RP[4]); for (let r = 1; r < rh; r++) put(FL, x, railY + r, r === rh - 1 ? RP[1] : RP[3]); }
        const sp = Math.round(7 * s);
        for (let x = R.int(0, sp - 1); x < n; x += sp) { rect(FL, x, railY + rh, 1, n - railY - rh, RP[3]); rect(FL, x + 1, railY + rh, 1, n - railY - rh, RP[1]); put(FL, x, railY + rh, RP[2]); }
      } else if (setK === 'Timber Jetty') {
        const W5 = lit5(hx('#9a7a56'), key, amb), bh = Math.round(3 * s) + 1;
        for (let x = 0; x < n; x++) for (let r = 0; r < bh; r++) { let c = r === 0 ? W5[4] : r === bh - 1 ? W5[1] : W5[3]; if (r > 0 && r < bh - 1 && K.hash(x >> 2, r, seed) < 0.25) c = W5[2]; put(FL, x, railY + r, c); }
        const sp = Math.round(13 * s), pw = Math.round(3 * s), posts = [];
        for (let x = R.int(0, sp - 1) - sp; x < n + sp; x += sp) { posts.push(x); for (let y = railY + bh; y < n; y++) for (let q = 0; q < pw; q++) put(FL, x + q, y, q === 0 ? W5[3] : q === pw - 1 ? W5[1] : W5[2]); }
        const rope = mix(hx('#dccaa0'), amb, 0.2), ry = railY + bh + Math.round(2 * s);
        for (let k = 0; k + 1 < posts.length; k++) { const a = posts[k] + pw, b = posts[k + 1]; for (let x = a; x < b; x++) { const u = (x - a + 0.5) / (b - a); put(FL, x, ry + Math.round(4 * s * u * (1 - u) * 1.6), rope); } }
      } else if (setK === 'Stone Wall') {
        const S5 = lit5(hx('#8e929c'), key, amb);
        for (let y = railY; y < n; y++) for (let x = 0; x < n; x++) {
          const row = ((y - railY) / Math.round(3 * s)) | 0, offB = (row & 1) * 4;
          let c = y === railY ? S5[4] : y === railY + 1 ? S5[3] : ((y - railY) % Math.round(3 * s) === 0 || (x + offB) % Math.round(8 * s) === 0) ? S5[1] : S5[2];
          put(FL, x, y, c);
        }
      } else {
        // Boardwalk warm cedar rail
        const C5 = lit5(hx('#b87446'), key, amb), bh = Math.round(2.5 * s) + 1;
        for (let x = 0; x < n; x++) for (let r = 0; r < bh; r++) put(FL, x, railY + r, r === 0 ? C5[4] : r === bh - 1 ? C5[1] : C5[3]);
        for (let x = 5; x < n; x += Math.round(11 * s)) { rect(FL, x, railY + bh, 2, n - railY - bh, C5[2]); put(FL, x, railY + bh, C5[3]); }
      }
      K.commit({ n, d: front }, FL, ink);
      // Extra shown-only Horizon & Rail Detail baked into bg / front
      if (horAccK === 'Sea Rainbow') {
        const rb = [hx('#f05a68'), hx('#f6b042'), hx('#68c484'), hx('#5ca8f0')];
        const rcx = Math.round(n * 0.5), rcy = hor + 4;
        for (let y = 1; y < hor; y++) for (let x = 0; x < n; x++) {
          const bi = Math.floor(Math.hypot(x - rcx, y - rcy) - Math.round(13 * s));
          if (bi >= 0 && bi < rb.length) bg[y * n + x] = mix(bg[y * n + x], rb[bi], 0.36);
        }
      } else if (horAccK === 'Cargo Ship') {
        const sx0 = farSide > 0 ? Math.round(n * 0.14) : Math.round(n * 0.72);
        rect(g0, sx0, hor - 2, 8, 2, mix(hx('#485468'), amb, 0.3));
        rect(g0, sx0 + 1, hor - 3, 2, 1, hx('#c84438')); rect(g0, sx0 + 4, hor - 3, 2, 1, hx('#e6b43c'));
        rect(g0, sx0 + 6, hor - 4, 2, 2, hx('#eef2f6'));
      } else if (horAccK === 'Channel Buoy') {
        const bx0 = farSide > 0 ? Math.round(n * 0.22) : Math.round(n * 0.78), by0 = hor + Math.round(3 * s);
        put(g0, bx0, by0 - 2, hx('#ffe672')); put(g0, bx0, by0 - 1, hx('#e03e32')); put(g0, bx0 - 1, by0, hx('#e03e32')); put(g0, bx0, by0, hx('#e03e32')); put(g0, bx0 + 1, by0, hx('#a82820'));
      } else if (horAccK === 'Sailing Fleet') {
        for (const fx0 of [0.16, 0.32, 0.78]) {
          const sx0 = Math.round(n * fx0);
          put(g0, sx0, hor - 3, hx('#fff8ec')); put(g0, sx0, hor - 2, hx('#fff8ec')); put(g0, sx0 + 1, hor - 2, hx('#dce6f2'));
          put(g0, sx0 - 1, hor - 1, hx('#56667a')); put(g0, sx0, hor - 1, hx('#56667a')); put(g0, sx0 + 1, hor - 1, hx('#56667a'));
        }
      }
      if (railAccK === 'Life Ring') {
        const rx0 = mStd > 0 ? Math.round(n * 0.16) : Math.round(n * 0.84), ry0 = Math.min(n - 4, railY + 5);
        for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
          const dd = Math.hypot(dx, dy);
          if (dd >= 1.1 && dd <= 2.3) {
            const x = rx0 + dx, y = ry0 + dy;
            if (x >= 0 && x < n && y >= 0 && y < n) front[y * n + x] = (Math.abs(dx) === 2 || Math.abs(dy) === 2) ? hx('#e84234') : hx('#f8f4ec');
          }
        }
      } else if (railAccK === 'Rope Coil') {
        const rx0 = mStd > 0 ? Math.round(n * 0.84) : Math.round(n * 0.16), ry0 = Math.min(n - 3, railY + 4);
        for (let dx = -2; dx <= 2; dx++) for (let dy = -1; dy <= 1; dy++) {
          const x = rx0 + dx, y = ry0 + dy;
          if (x >= 0 && x < n && y >= 0 && y < n) front[y * n + x] = ((dx + dy) & 1) ? hx('#d8be8a') : hx('#a68856');
        }
      } else if (railAccK === 'Brass Studs') {
        for (let x = 2; x < n - 2; x += 5) if (railY + 1 < n) front[(railY + 1) * n + x] = hx('#f4cc52');
      } else if (railAccK === 'Pennant Line') {
        const pc = [hx('#e84a3c'), hx('#f4c83a'), hx('#3e8ed6')];
        for (let x = 3; x < n - 3; x += 6) {
          const c = pc[(x / 6 | 0) % 3];
          if (railY + 4 < n) { front[(railY + 3) * n + x] = c; front[(railY + 3) * n + x + 1] = c; front[(railY + 4) * n + x] = c; }
        }
      }
      const frontSp = toSparse(front);

      const m = mStd, coneLen = Math.round(11 + (s - 1) * 4), coneH = 7;
      const spanL = 3 + coneLen + 13, mid = Math.round(n / 2 + (g.home ? 0 : R.range(-2, 2) * s));
      const tipX = Math.round(mid - m * (spanL / 2 - 3)), mouthX = tipX + m * (coneLen - 1);
      const feet = railY - 1;
      const rival = { x: tipX - 3 * m, face: m, ph: R.range(0, 9) };
      const thief = { x: mouthX + 13 * m, face: -m, ph: R.range(0, 9) };

      // snack sprite (pre-baked into sparse list)
      const PP = SNACK_PAPER[snackK].map(c => lit5(hx(c), key, amb));
      const chipC = lit5(hx(snackK === 'Ice Cream' ? '#f6a0b4' : '#eab24a'), key, amb);
      const CL = K.layer(n);
      if (snackK === 'Ice Cream') {
        for (let q = 0; q < coneLen - 1; q++) {
          const hh = Math.max(1, Math.round(1 + (coneH - 2) * q / (coneLen - 2))), xx = tipX + m * q;
          for (let r = 0; r < hh; r++) put(CL, xx, feet - r, (q + r) & 1 ? PP[0][2] : PP[0][3]);
        }
        // scoop + red cherry
        const sx0 = mouthX + m * 1, sy0 = feet - 3;
        for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) if (dx * dx + dy * dy <= 9 && sy0 + dy <= feet) put(CL, sx0 + dx, sy0 + dy, dy < 0 ? PP[1][4] : PP[1][2]);
        put(CL, sx0 + m, sy0 - 3, hx('#d83230')); put(CL, sx0 + m * 2, sy0 - 2, hx('#f4524c'));
      } else if (snackK === 'Red Basket') {
        const bx0 = Math.min(tipX, mouthX), bw = coneLen;
        for (let q = 0; q < bw; q++) for (let r = 0; r < 5; r++) put(CL, bx0 + q, feet - r, ((q + r) & 1) ? PP[0][2] : PP[1][3]);
        for (let q = 1; q < bw - 1; q++) for (let r = 5; r < 7; r++) put(CL, bx0 + q, feet - r, (q & 1) ? chipC[3] : chipC[4]);
        put(CL, mouthX + m * 2, feet - 6, chipC[4]);
      } else {
        for (let q = 0; q < coneLen; q++) {
          const hh = Math.max(1, Math.round(1 + (coneH - 1) * q / (coneLen - 1))), xx = tipX + m * q;
          for (let r = 0; r < hh; r++) {
            const yy = feet - r, rim = q >= coneLen - 2;
            let c = r === hh - 1 ? PP[0][4] : r === 0 ? PP[0][1] : PP[0][3];
            if (snackK === 'Striped Chips' && !rim && (q % 3 === 1)) c = PP[1][r === hh - 1 ? 3 : r === 0 ? 1 : 2];
            if (snackK === 'News Chips' && !rim && r > 0 && r < hh - 1 && (r & 1) && (q % 4 !== 0)) c = PP[1][2];
            if (rim) c = q === coneLen - 1 ? PP[0][2] : PP[0][4];
            put(CL, xx, yy, c);
          }
        }
        const CHIPS = [[1, 3], [2, 5], [3, 4], [4, 2]];
        for (const [r, len] of CHIPS) for (let j = 0; j < len; j++) put(CL, mouthX + m * (1 + j), feet - r, j === len - 1 ? chipC[4] : r & 1 ? chipC[2] : chipC[3]);
        for (let j = 0; j < 3; j++) { put(CL, mouthX + m * (j - 1), feet - coneH - j, j === 2 ? chipC[4] : chipC[3]); put(CL, mouthX + m * j, feet - coneH - j, chipC[2]); }
        for (let j = 0; j < 3; j++) put(CL, mouthX + m * (7 + j), feet, j === 2 ? chipC[4] : chipC[3]);
      }
      const coneBuf = new Uint32Array(n * n);
      K.commit({ n, d: coneBuf }, CL, ink);
      const coneSp = toSparse(coneBuf);

      const gliders = Array.from({ length: R.int(2, 3) }, (_, i) => ({
        x: R.range(0, n), y: R.range(0.06, 0.24) * n, sp: R.range(1.3, 2.5) * s * R.sign(),
        ph: R.range(0, 1), W: i === 0 ? 5 : R.int(3, 4), tx: 0, ty: 0, swoop: -99,
      }));
      const per = g.home ? 13 : R.range(11.5, 14.5), off = g.home ? 0 : R.range(0, per);
      const buntingCols = [hx('#e04a3e'), hx('#f4c438'), hx('#4698d4'), hx('#f2ece0')];
      const tossed = [];
      let tapT = -99, tapSeq = 0;

      const sitGull = (b, pose, face, dy, blink, chip, cols, isPelican) => {
        const spG = isPelican ? (pose === 'squawk' || pose === 'wings' ? PELICAN.squawk : PELICAN.sit) : GULL[pose];
        const flip = face < 0, x0 = Math.round(b.x) - (flip ? spG.w - 1 - spG.feet : spG.feet), y0 = feet - spG.h + 1 + dy;
        K.blit(BL, spG, x0, y0, ch => (ch === 101 && blink ? cols.w : cols[String.fromCharCode(ch)]), flip);
        if (chip) { const bx = Math.round(b.x) + face * 6, by = y0 + 5; put(BL, bx, by, chipC[3]); put(BL, bx + face, by, chipC[3]); put(BL, bx + 2 * face, by + 1, chipC[4]); }
        commitBox(g, BL, ink, x0 - 2, y0 - 2, x0 + spG.w + 2, y0 + spG.h + 2);
      };

      return (t, dt) => {
        const taps = g.input.taps();
        for (const tp of taps) {
          tapT = t; tapSeq++;
          const tx = tp.x * n, ty = tp.y * n;
          tossed.push({ x: tx, y: ty, vx: (K.hash(tapSeq, 3, seed) - 0.5) * 7, vy: -7 * s, born: t });
          if (tossed.length > 6) tossed.shift();
          const gl = gliders[tapSeq % gliders.length];
          gl.tx = tx; gl.ty = ty; gl.swoop = t + 2.2;
        }
        const drag = g.input.down && g.input.inside, ix = g.input.x * n, iy = g.input.y * n;
        const storm = t - tapT < 2.0;

        d.set(bg);
        for (const c of clouds) {
          const span = n + 3 * c.w, cx = ((c.x + t * c.sp) % span + span) % span - 1.5 * c.w;
          blitCloud(d, n, c.pts, cx, c.y, hor);
        }
        // lighthouse sweep beam on Stone Wall
        if (lhX > -9 && Math.sin(t * 2.2) > -0.2) {
          const dirB = Math.sin(t * 2.2) > 0.35 ? 1 : -1;
          for (let k = 1; k < Math.round(10 * s); k++) {
            const bx = lhX + dirB * k, by = lhY - (k >> 2);
            if (bx >= 0 && bx < n && by >= 0 && by < hor) d[by * n + bx] = mix(d[by * n + bx], hx('#ffe898'), 0.45 * (1 - k / (10 * s)));
          }
        }
        // boardwalk festive bunting flags at top edge
        if (setK === 'Boardwalk') {
          for (let x = 0; x < n; x++) {
            const sy = Math.round(2 + Math.sin(x / n * Math.PI) * 3.5 * s + Math.sin(t * 3 + x * 0.25) * 0.4);
            put(g, x, sy, ink);
            if (x % 5 === 2) {
              const fc = buntingCols[((x / 5) | 0) % buntingCols.length];
              put(g, x - 1, sy + 1, fc); put(g, x, sy + 1, fc); put(g, x + 1, sy + 1, fc); put(g, x, sy + 2, fc);
            }
          }
        }
        seaGlints(d, n, hor, railY, key, t, seed, skyK === 'Squall' ? 0.26 : 0.18, 1);
        if (sunX > -9) sunPath(g, sunX, hor, C.sun[1], t, 1, 0.72);
        if (moonX > -9) sunPath(g, moonX, hor, hx('#c8d8ff'), t, 0.7, 0.55);
        if (C.rain) drawRain(d, n, hx('#c8d8ea'), t, seed, Math.round(26 * s), railY);

        for (const gl of gliders) {
          const span = n + 16;
          let xx = ((gl.x + t * gl.sp) % span + span) % span - 8;
          let yy = gl.y + Math.sin(t * 0.7 + gl.ph * 6) * 1.5 * s;
          if (drag) { xx += (ix - xx) * 0.35; yy += (iy - yy) * 0.35; }
          else if (gl.swoop > t) { const a = sm(1 - (gl.swoop - t) / 2.2), k = Math.sin(a * Math.PI); xx += (gl.tx - xx) * k * 0.75; yy += (gl.ty - yy) * k * 0.75; }
          const c = frac(t * 0.3 + gl.ph);
          const fl = (drag || gl.swoop > t || c < 0.4) ? Math.sin(t * 10 + gl.ph * 10) : 0.3;
          flyGull(g, xx, yy, gl.W, fl, drag ? (ix >= xx ? 1 : -1) : (gl.sp > 0 ? 1 : -1), GC);
        }
        drawSparse(d, frontSp);

        // extra third gull perched cleanly on the far edge of the rail for 'Three Gulls'
        if (flockK === 'Three Gulls') {
          const x3 = m > 0 ? Math.min(n - 4, Math.round(n * 0.93)) : Math.max(3, Math.round(n * 0.07));
          const dy3 = (storm || drag) && ((t * 5) | 0) & 1 ? -1 : 0;
          sitGull({ x: x3 }, storm ? 'squawk' : 'sit', -m, dy3, false, false, GC, false);
        }

        // squabble cycle (thief spends less time off-screen so thumbnails almost always show both!)
        const cyc = (t + off) / per, ci = Math.floor(cyc), u = frac(cyc) * per;
        let st = 'sit', fly = null;
        if (u > 3.6 && u < 4.7) st = 'peck';
        else if (u >= 4.7 && u < 5.5) st = 'grab';
        else if (u >= 5.5 && u < 6.9) { st = 'away'; const a = (u - 5.5) / 1.4; fly = [thief.x - thief.face * a * a * n * 0.75, feet - 9 - a * n * 0.55 + (1 - a) * 2, 1]; }
        else if (u >= 6.9 && u < 7.3) st = 'gone';
        else if (u >= 7.3 && u < 8.6) { st = 'land'; const a = sm((u - 7.3) / 1.3), fx = thief.x - thief.face * n * 0.65; fly = [fx + (thief.x - fx) * a, -5 + (feet - 9 + 5) * a, 0]; }
        else if (u >= 8.6 && u < 9.1) st = 'touch';

        const blinkOf = b => frac(t * 0.31 + b.ph) < 0.03;
        {
          const b = rival, my = K.hash(1, ci * 31 + ((u * 1.4) | 0), seed);
          let pose = 'sit', face = drag ? (ix < b.x ? -1 : 1) : b.face, dy = 0;
          if ((u > 3.9 && u < 6.6) || storm || drag) pose = ((t + b.ph) * 3.5 | 0) % 3 === 0 ? 'wings' : 'squawk';
          else if (my < 0.16) pose = 'squawk';
          else if (my > 0.86) face = -face;
          if ((u > 4.7 && u < 5.9 || storm) && ((t * 6) | 0) & 1) dy = -1;
          sitGull(b, pose, face, dy, blinkOf(b), false, GC2, flockK === 'Pelican');
        }
        drawSparse(d, coneSp);
        {
          const b = thief, my = K.hash(0, ci * 31 + ((u * 1.4) | 0), seed);
          let pose = 'sit', dy = 0, chip = false, show = true, face = drag ? (ix < b.x ? -1 : 1) : b.face;
          if (st === 'peck') pose = 'peck';
          else if (st === 'grab') { chip = true; dy = u < 5.0 ? 0 : -1; }
          else if (st === 'touch') pose = 'wings';
          else if (st !== 'sit') show = false;
          else if (storm || drag) { pose = ((t * 4.5) | 0) & 1 ? 'squawk' : 'wings'; if (storm && ((t * 6) | 0) & 1) dy = -1; }
          else if (my < 0.12) pose = 'squawk';
          if (show) sitGull(b, pose, face, dy, blinkOf(b), chip, GC, false);
        }
        if (fly) {
          const flap = fly[2] ? Math.sin(t * 13) : u > 8.3 ? 1 : Math.sin(t * 8) * 0.6 + 0.2;
          flyGull(g, fly[0], fly[1], Math.round(9 * s), flap, fly[2] ? -thief.face : thief.face, GC, fly[2] ? chipC : null);
        }
        // tossed interactive chips & splash/crumbs
        for (const c of tossed) {
          const age = t - c.born; if (age > 2.4) continue;
          const cx = Math.round(c.x + c.vx * age), cy = Math.round(c.y + c.vy * age + 13 * s * age * age);
          if (cy < railY) {
            put(g, cx, cy, chipC[4]); put(g, cx + 1, cy, chipC[3]); put(g, cx, cy + 1, chipC[2]);
          } else {
            const spr = Math.round((age - 0.3) * 5);
            put(g, cx - spr, railY - 1, chipC[4]); put(g, cx + spr, railY - 1, chipC[3]);
          }
        }
        if (drag) {
          const cx = ix | 0, cy = iy | 0;
          put(g, cx, cy, chipC[4]); put(g, cx + 1, cy, chipC[3]); put(g, cx - 1, cy, chipC[2]); put(g, cx, cy - 1, hx('#fff8dc'));
        }
        // Sub-legendary Rare Find overlays for Seagulls
        if (rf.tier === 1) {
          // Rare · Golden Chip gleaming atop the snack cone with animated sparkles!
          const gx = cl(mouthX + m * 2, 3, n - 4), gy = cl(feet - 6, 3, n - 4);
          const g1 = hx('#f4c430'), g2 = hx('#fff498'), wh = hx('#ffffff');
          put(g, gx, gy, g1); put(g, gx + m, gy - 1, g2); put(g, gx + m * 2, gy - 2, wh);
          put(g, gx + m, gy, g1); put(g, gx, gy - 1, hx('#c88616'));
          const sp = Math.floor(t * 7) % 3;
          const sx0 = gx + (sp === 0 ? -2 : sp === 1 ? 3 : 1), sy0 = gy - (sp === 2 ? 4 : 3);
          put(g, sx0, sy0, wh); put(g, sx0, sy0 - 1, g2);
        } else if (rf.tier === 2) {
          // Secret · Puffin Visitor perched cheerfully on the opposite corner of the rail!
          const px0 = m > 0 ? Math.max(4, Math.round(n * 0.08)) : Math.min(n - 5, Math.round(n * 0.92));
          const bob = Math.sin(t * 3.8) > 0.55 ? -1 : 0, py0 = feet + bob;
          const dirP = px0 < n * 0.5 ? 1 : -1;
          const blk = hx('#181a26'), wh = hx('#f8f6f2'), org = hx('#f26a22'), yel = hx('#f8cc36');
          // Feet, plump white belly, glossy black back & wing
          put(g, px0, feet, org); put(g, px0 + dirP, feet, org);
          rect(g, px0 - 1, py0 - 3, 3, 3, blk); put(g, px0 + dirP, py0 - 2, wh); put(g, px0 + dirP, py0 - 1, wh);
          // Puffin white cheek, black cap & iconic bright orange/yellow striped beak!
          put(g, px0, py0 - 5, blk); put(g, px0 + dirP, py0 - 5, blk);
          put(g, px0, py0 - 4, blk); put(g, px0 + dirP, py0 - 4, wh);
          put(g, px0 + dirP * 2, py0 - 4, org); put(g, px0 + dirP * 3, py0 - 4, yel); put(g, px0 + dirP * 2, py0 - 3, org);
        }
      };
    },
  });

  // ================================================================ 2. FERRY CROSSING
  const FR_TIME = {
    Day: {
      sky: ramp(['#3a7ccc', '#4c8ed6', '#64a2e0', '#80b6e8', '#a2caee']), cloud: ramp(['#a8c0de', '#dfeaf6', '#ffffff']),
      water: ramp(['#a4cce6', '#5a96c8', '#3c7cb8', '#2f6aa8', '#285c98', '#22508a']), key: hx('#fff2d0'), amb: hx('#28386c'), haze: hx('#9cbede'),
      land: ramp(['#5a8a8c', '#6e9c94', '#86ae9c']), foam: hx('#f4fafc'),
    },
    Dawn: {
      sky: ramp(['#4a5c9e', '#6c6aa8', '#9a7cae', '#cc90a6', '#f0ac98', '#fcd0a4']), cloud: ramp(['#8a6c9e', '#e09ca8', '#ffd8b4']),
      water: ramp(['#f6c8a8', '#b88aa8', '#8a76a6', '#6c66a0', '#5a5894', '#4c4c86']), key: hx('#ffc89a'), amb: hx('#3a3a72'), haze: hx('#c49cb0'),
      land: ramp(['#5c5684', '#6e6490', '#86749a']), foam: hx('#ffe6dc'), sun: ramp(['#ffb478', '#ffe2b0', '#fff8e8']),
    },
    Evening: {
      sky: ramp(['#18204c', '#212a5a', '#2e386a', '#464678', '#74568a', '#b4708a', '#e0937e']), cloud: ramp(['#2c2e5c', '#5a4a7c', '#a86a86']),
      water: ramp(['#c88a88', '#5a4a78', '#3a3a68', '#2c305c', '#242a52', '#1e2448']), key: hx('#ffc070'), amb: hx('#1a1f44'), haze: hx('#5a4a7a'),
      land: ramp(['#1c2046', '#242a52', '#2e335c']), foam: hx('#b8b8dc'), lamp: ramp(['#e88a40', '#ffc266', '#ffe6a8', '#fff8e4']),
    },
    Fog: {
      sky: ramp(['#748a9c', '#889cac', '#9eaeb9', '#b4c0c6', '#ccd4d4']), cloud: ramp(['#889aa8', '#aec0ca', '#d6e0e2']),
      water: ramp(['#c4d0d2', '#7c96a4', '#668292', '#567282', '#486474', '#3c5666']), key: hx('#f4eedc'), amb: hx('#3a4c5c'), haze: hx('#bcc8cc'),
      land: ramp(['#6e828e', '#82949e', '#98a8b0']), foam: hx('#eef4f4'), lamp: ramp(['#e09438', '#ffca64', '#ffe8a4', '#fff8dc']), fog: true,
    },
    Squall: {
      sky: ramp(['#243248', '#30425a', '#425670', '#5a6e86', '#788ca0']), cloud: ramp(['#2c3a50', '#485a72', '#6e8096']),
      water: ramp(['#8ca0b2', '#2c4c68', '#24405c', '#1e3650', '#182e46', '#14263c']), key: hx('#dbe8f4'), amb: hx('#1c263c'), haze: hx('#667a8e'),
      land: ramp(['#28384c', '#34465c', '#44586e']), foam: hx('#e2eef6'), rain: true,
    },
  };
  const LIVERY = { Red: ['#c83c32', '#f2eee4'], Navy: ['#264684', '#f2eee4'], Green: ['#2e7c5a', '#f2eee4'], Ochre: ['#d0882e', '#f4eee0'] };
  const CARS = ['#d8483a', '#3a78d0', '#f2c030', '#e8e8ec', '#3a9a6a', '#ee7a3a'];

  add({
    name: 'Ferry Crossing', countTraits: ["Time","Sky Detail","Rare Find"], seed: 1, sizes: [40, 50], fps: 12,
    interactive: 'Tap to blast the horn & make splashes; hold and drag to shine a beam & steer speed.',
    recipe: 'A car ferry, double-ender, paddle steamer, or island mail ship crossing the sound—wake arms fanning out behind while gulls, buoys, yachts, or leaping dolphins share the crossing against sliding villages, fjords, lighthouses, and suspension bridges. Tap to blast the horn or splash the water; hold and drag to aim a beam and rev the engines. In homage to the Gull Escort collection from Drop 03.',
    make(R, U, g) {
      const { n, d } = g, s = n / 40, seed = R.int(1, 999);
      const leg = legOf(g, 'Ferry Crossing', ['Platinum Hull', 'Aurora Icebreaker', 'Starlight Ferry']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');

      // Roll standard parameters from R first (never shifted!)
      const timeK = g.home ? 'Day' : wpick(R, [['Day', 30], ['Dawn', 20], ['Evening', 22], ['Fog', 15], ['Squall', 13]]);
      const vesK = g.home ? 'Car Ferry' : wpick(R, [['Car Ferry', 38], ['Double-Ender', 24], ['Paddle Steamer', 20], ['Night Mail', 18]]);
      const livK = g.home ? 'Red' : wpick(R, [['Red', 3], ['Navy', 2], ['Green', 2], ['Ochre', 1.5]]);
      const shoreK = g.home ? 'Village' : wpick(R, [['Village', 32], ['Fjord', 26], ['Lighthouse', 22], ['Bridge', 20]]);
      const seaK = g.home ? 'Gulls' : wpick(R, [['Gulls', 40], ['Buoys', 25], ['Sailboats', 20], ['Dolphins', 15]]);
      const nCars = g.home ? 3 : R.int(2, 4);
      const dirStd = g.home ? 1 : R.sign();
      const horStd = Math.round(n * (g.home ? 0.42 : R.range(0.38, 0.45)));

      // Helper to build a ferry sprite into sparse pixels (used by standard & legendaries!)
      const buildFerry = (Lh, ves, hullC, supC, bootC, grC, inkC, lampC, keyC, ambC, eveMode, Rsrc, monoCars) => {
        const FS = Lh + 10, Fb = { n: FS, d: new Uint32Array(FS * FS) }, FL = K.layer(FS);
        const hr0 = FS - 6, wlR = FS - 1, x0 = 3, bowX = x0 + Lh - 1;
        const ev = c => (eveMode ? mix(c, hx('#3a3e6c'), 0.24) : c);
        const supEnd = x0 + Math.round(Lh * (ves === 'Double-Ender' ? 0.68 : ves === 'Paddle Steamer' ? 0.66 : 0.42));
        // hull
        for (let r = 0; r < 5; r++) {
          const y = hr0 + r, xe = bowX - Math.round(r * 0.9), xs = ves === 'Double-Ender' ? x0 + Math.round(r * 0.8) : x0;
          for (let x = xs; x <= xe; x++) put(FL, x, y, ev(r === 4 ? bootC[2] : r === 0 ? hullC[3] : x === xe ? hullC[1] : hullC[2]));
        }
        // white bulwark
        for (let x = x0; x <= bowX; x++) { put(FL, x, hr0 - 1, ev(supC[3])); put(FL, x, hr0 - 2, ev(supC[4])); }

        const glass = eveMode ? 0 : mix(hx('#9ac4e2'), keyC, 0.25);
        const wins = [];
        let funX = x0, mastX = supEnd - 2, whX = supEnd - 2, whY = hr0 - 7, padX = -1;

        if (ves === 'Double-Ender') {
          // ramps both ends + central elevated bridge over car deck
          for (let k = 0; k < Math.round(4 * s); k++) {
            put(FL, bowX - 1, hr0 - 2 - k, ev(grC[3])); put(FL, x0 + 1, hr0 - 2 - k, ev(grC[3]));
          }
          const bA = x0 + Math.round(Lh * 0.24), bB = x0 + Math.round(Lh * 0.76);
          for (let x = bA; x <= bB; x++) for (let y = hr0 - 6; y < hr0 - 2; y++) put(FL, x, y, ev(y === hr0 - 6 ? supC[4] : supC[3]));
          for (let x = bA + 1; x + 1 < bB; x += 3) { wins.push([x, hr0 - 4]); put(FL, x, hr0 - 4, glass); put(FL, x + 1, hr0 - 4, glass); }
          const wA = bA + 2, wB = bB - 2;
          for (let x = wA; x <= wB; x++) for (let y = hr0 - 9; y < hr0 - 6; y++) put(FL, x, y, ev(y === hr0 - 9 ? hullC[2] : supC[4]));
          for (let x = wA + 1; x < wB; x++) { wins.push([x, hr0 - 8]); put(FL, x, hr0 - 8, glass); }
          funX = (wA + wB) >> 1; mastX = funX + 2; whX = wB; whY = hr0 - 8;
          for (let y = hr0 - 11; y < hr0 - 9; y++) { put(FL, funX - 1, y, ev(hullC[3])); put(FL, funX, y, ev(hullC[2])); }
          for (let y = hr0 - 12; y < hr0 - 9; y++) put(FL, mastX, y, ev(grC[3]));
        } else if (ves === 'Paddle Steamer') {
          // saloon + tall twin striped funnels + midships paddle box!
          const sA = x0 + 2, sB = bowX - Math.round(Lh * 0.22);
          for (let x = sA; x <= sB; x++) for (let y = hr0 - 5; y < hr0 - 2; y++) put(FL, x, y, ev(y === hr0 - 5 ? supC[4] : supC[3]));
          for (let x = sA + 1; x < sB - 1; x += 3) { wins.push([x, hr0 - 4]); put(FL, x, hr0 - 4, glass); }
          // twin tall funnels
          const f1 = sA + Math.round((sB - sA) * 0.28), f2 = sA + Math.round((sB - sA) * 0.65);
          funX = f1; mastX = bowX - 3; whX = sB - 1; whY = hr0 - 6;
          for (const fx of [f1, f2]) for (let y = hr0 - 12; y < hr0 - 5; y++) {
            put(FL, fx, y, ev(y === hr0 - 12 ? grC[0] : y === hr0 - 10 ? supC[4] : hullC[3]));
            put(FL, fx + 1, y, ev(y === hr0 - 12 ? grC[0] : y === hr0 - 10 ? supC[4] : hullC[2]));
          }
          // round paddlewheel housing midships with dark wheel recess
          padX = (x0 + bowX) >> 1;
          for (let dy = -3; dy <= 1; dy++) for (let dx = -3; dx <= 3; dx++) if (dx * dx + dy * dy <= 10) put(FL, padX + dx, hr0 + dy, ev(dy < -1 ? hullC[3] : dy === -1 ? supC[4] : grC[0]));
          for (let y = hr0 - 11; y < hr0 - 2; y++) put(FL, mastX, y, ev(grC[3]));
        } else {
          // Car Ferry or Night Mail
          if (ves === 'Car Ferry') {
            for (let k = 0; k < Math.round(5 * s); k++) { const xx = bowX - 1 + (k >> 1); put(FL, xx, hr0 - 2 - k, ev(grC[3])); put(FL, xx - 1, hr0 - 2 - k, ev(grC[2])); }
            let cx = supEnd + 2;
            for (let k = 0; k < nCars && cx < bowX - 4; k++) {
              const col = monoCars ? hullC : lit5(hx(g.home ? ['#3a78d0', '#f2c030', '#d8483a'][k % 3] : Rsrc.pick(CARS)), keyC, ambC);
              const winC = monoCars ? supC[4] : ev(mix(hx('#a8cce4'), keyC, 0.25));
              for (let q = 0; q < 5; q++) put(FL, cx + q, hr0 - 3, monoCars ? hullC[3] : ev(col[2]));
              for (let q = 0; q < 5; q++) put(FL, cx + q, hr0 - 4, q === 0 || q === 4 ? (monoCars ? hullC[3] : ev(col[2])) : winC);
              for (let q = 1; q < 4; q++) put(FL, cx + q, hr0 - 5, monoCars ? supC[4] : ev(col[3]));
              cx += 6;
            }
          } else {
            // Night Mail: stacked containers + forward cargo crane (monochrome alloy modules when monoCars is set)
            const c1 = monoCars ? hullC : lit5(hx('#d85838'), keyC, ambC);
            const c2 = monoCars ? grC : lit5(hx('#3878b8'), keyC, ambC);
            const c3 = monoCars ? supC : lit5(hx('#e8b238'), keyC, ambC);
            rect(FL, supEnd + 2, hr0 - 5, 5, 3, monoCars ? hullC[3] : ev(c1[2]));
            rect(FL, supEnd + 8, hr0 - 5, 5, 3, monoCars ? grC[2] : ev(c2[2]));
            rect(FL, supEnd + 4, hr0 - 8, 5, 3, monoCars ? supC[3] : ev(c3[3]));
            // crane derrick at bow
            line(FL, bowX - 2, hr0 - 2, bowX - 2, hr0 - 9, (x, y) => put(FL, x, y, ev(grC[3])));
            line(FL, bowX - 2, hr0 - 9, bowX - 6, hr0 - 6, (x, y) => put(FL, x, y, ev(grC[2])));
          }
          // aft lounge + wheelhouse + funnel + mast
          for (let x = x0; x <= supEnd; x++) for (let y = hr0 - 5; y < hr0 - 2; y++) put(FL, x, y, ev(y === hr0 - 5 ? supC[4] : x === supEnd ? supC[1] : supC[3]));
          for (let x = x0 + 1; x + 1 < supEnd; x += 3) { wins.push([x, hr0 - 4]); wins.push([x + 1, hr0 - 4]); put(FL, x, hr0 - 4, glass); put(FL, x + 1, hr0 - 4, glass); }
          const whA = x0 + 3, whB = supEnd - 1;
          for (let x = whA; x <= whB; x++) for (let y = hr0 - 8; y < hr0 - 5; y++) {
            if (x === whB && y === hr0 - 8) continue;
            put(FL, x, y, ev(y === hr0 - 8 ? hullC[2] : x >= whB - 1 ? supC[2] : supC[4]));
          }
          for (let x = whA + 1; x < whB; x++) { wins.push([x, hr0 - 7]); put(FL, x, hr0 - 7, glass || mix(hx('#24324e'), ambC, 0.2)); }
          funX = x0; mastX = whB - 2; whX = whB; whY = hr0 - 7;
          for (let y = hr0 - 11; y < hr0 - 5; y++) for (let q = 0; q < 3; q++) put(FL, funX + q, y, ev(y === hr0 - 11 ? mix(grC[0], inkC, 0.5) : y === hr0 - 9 ? supC[4] : q === 0 ? hullC[3] : hullC[2]));
          for (let y = hr0 - 12; y < hr0 - 8; y++) put(FL, mastX, y, ev(grC[3]));
          put(FL, mastX - 1, hr0 - 11, ev(grC[2])); put(FL, mastX + 1, hr0 - 11, ev(grC[2]));
        }
        K.commit(Fb, FL, inkC);
        if (eveMode && lampC) {
          for (const [wx, wy] of wins) put(Fb, wx, wy, (wx & 1) ? lampC[1] : lampC[2]);
          put(Fb, mastX, hr0 - 13, lampC[3]);
        }
        return { FS, Fb, hr0, wlR, x0, bowX, funX, mastX, whX, whY, padX };
      };

      // ------------------------------------------------ LEGENDARY EDITIONS (Ferry Crossing)
      if (leg) {
        const LR = leg.R;
        const dir = LR.sign(), back = -dir;
        const hor = Math.round(n * LR.range(0.39, 0.45));
        const Lh = Math.round(23 * s);
        const wl = Math.round(n * LR.range(0.64, 0.69));
        let hornT = -99, tapSeq = 0;
        const splashes = [];

        // ---- LEG 0: Platinum Hull (Brushed platinum & matte carbon stealth vessel with razor LED accent)
        if (leg.id === 0) {
          const ledK = wpick(LR, [['Ice Cyan', 4], ['Laser Crimson', 3], ['Amber Pulse', 3]]);
          const finishK = wpick(LR, [['Brushed Platinum', 4], ['Liquid Chrome', 3], ['Dark Titanium', 3]]);
          const craftK = wpick(LR, [['Stealth Ferry', 4], ['Twin-Hull Cat', 3], ['Armored Cruiser', 3]]);
          T(g, 'LED', ledK); T(g, 'Finish', finishK); T(g, 'Craft', craftK);

          const LED = {
            'Ice Cyan': ramp(['#0c5878', '#1ec8f0', '#7cf4ff', '#e4feff']),
            'Laser Crimson': ramp(['#781024', '#e82442', '#ff647c', '#ffdce2']),
            'Amber Pulse': ramp(['#7c420c', '#ee8818', '#ffcc48', '#fff4c4']),
          }[ledK];
          const MP = {
            'Brushed Platinum': {
              sky: ramp(['#161c2a', '#242e42', '#3a4862', '#5c6e8a', '#92a4c0']),
              sea: ramp(['#c2d4e8', '#141a28', '#101622', '#0d121d', '#0a0e18']),
              plat: ramp(['#344056', '#647692', '#a8b8d0', '#e0eaf6', '#f8fbff']),
              carb: ramp(['#0c1018', '#141a26', '#1e2636', '#2e3850', '#485674']),
              ink: hx('#080b14'),
            },
            'Liquid Chrome': {
              sky: ramp(['#0e1322', '#1e2a44', '#506486', '#9eb4ce', '#e2ecf8']),
              sea: ramp(['#eef5fe', '#121826', '#0e1422', '#0a101c', '#080c16']),
              plat: ramp(['#2a344c', '#5e7090', '#acc0da', '#e8f1fc', '#ffffff']),
              carb: ramp(['#0a0e18', '#121828', '#1c2438', '#2a3650', '#465676']),
              ink: hx('#070a14'),
            },
            'Dark Titanium': {
              sky: ramp(['#0c101b', '#141a2a', '#1f273c', '#2e3852', '#465472']),
              sea: ramp(['#96aac6', '#101420', '#0c101a', '#090c15', '#070a12']),
              plat: ramp(['#262e42', '#4c5a76', '#8a9ab6', '#ccd8ec', '#f4f8ff']),
              carb: ramp(['#090c14', '#111522', '#1a2030', '#262e44', '#3e4a66']),
              ink: hx('#060812'),
            },
          }[finishK];

          const bg = new Uint32Array(n * n), g0 = { n, d: bg };
          K.bands(g0, 0, hor, MP.sky);
          // Machined horizontal brushed-metal micro-grain & crisp diagonal specular light sheen
          for (let y = 0; y < hor; y++) {
            const row = y * n;
            const gA = K.hash(y, 5, seed) < 0.45 ? 0.09 : 0.0;
            for (let x = 0; x < n; x++) {
              const diag = Math.abs((x * 0.65 + y * 1.1) - n * 0.52);
              if (diag < 2.2 * s) bg[row + x] = mix(bg[row + x], MP.plat[4], (1 - diag / (2.2 * s)) * 0.36);
              else if (gA > 0 && K.hash(x >> 2, y, seed) < 0.55) bg[row + x] = mix(bg[row + x], MP.plat[3], gA);
            }
          }
          // Anodized liquid-carbon sea below horizon with crisp platinum horizon gleam
          for (let y = hor; y < n; y++) {
            const v = (y - hor) / Math.max(1, n - hor);
            const c = y === hor ? MP.sea[0] : v < 0.22 ? MP.sea[1] : v < 0.5 ? MP.sea[2] : v < 0.78 ? MP.sea[3] : MP.sea[4];
            bg.fill(c, y * n, (y + 1) * n);
          }

          // Scrolling machined carbon & brushed-platinum harbor monoliths with single LED summit beacons
          const SW = n * 2, SH = Math.round(12 * s), strip = new Uint32Array(SW * SH), sy0 = hor - SH;
          const sBeacons = [];
          const nMono = craftK === 'Armored Cruiser' ? 6 : 5;
          for (let k = 0; k < nMono; k++) {
            const mx = Math.round((k + 0.18 + LR.range(0, 0.35)) * SW / nMono);
            const mw = Math.round(LR.range(5, 10) * s), mh = Math.round(LR.range(4, 10) * s);
            const slope = LR.bool() ? 1 : -1;
            for (let r = 0; r < mh; r++) {
              const row = SH - 1 - r; if (row < 0) continue;
              const cut = Math.round(r * 0.32);
              const xA = mx + (slope > 0 ? cut : 0), xB = mx + mw - (slope < 0 ? cut : 0);
              for (let x = xA; x <= xB; x++) {
                const xx = ((x % SW) + SW) % SW;
                strip[row * SW + xx] = x === xA ? MP.plat[3] : r === mh - 1 ? MP.plat[2] : x === xB ? MP.carb[0] : MP.carb[2];
              }
            }
            const bx = ((mx + (slope > 0 ? Math.round(mh * 0.32) : 1)) % SW + SW) % SW;
            sBeacons.push([bx, hor - mh]);
          }

          // Machined Platinum & Matte Carbon Vessel (high-contrast bevels + razor-bright LED strips)
          const ves = craftK === 'Twin-Hull Cat' ? 'Double-Ender' : craftK === 'Armored Cruiser' ? 'Night Mail' : 'Car Ferry';
          const F = buildFerry(Lh, ves, MP.carb, MP.plat, MP.carb, MP.plat, MP.ink, LED, MP.plat[4], MP.carb[0], true, LR, true);
          // Add continuous razor-bright LED waterline accent & platinum bridge highlight onto the vessel sprite
          for (let q = F.x0 + 1; q <= F.bowX - 1; q++) {
            put(F.Fb, q, F.hr0 - 1, q === F.bowX - 1 ? LED[3] : LED[2]);
            if (q % 2 === 0) put(F.Fb, q, F.hr0 - 2, MP.plat[4]);
          }
          put(F.Fb, F.bowX, F.hr0, LED[3]);
          put(F.Fb, F.whX, F.whY, LED[3]);

          const fPts = [], platPts = [];
          for (let r = 0; r < F.FS; r++) for (let q = 0; q < F.FS; q++) {
            const c = F.Fb.d[r * F.FS + (dir > 0 ? q : F.FS - 1 - q)];
            if (c) {
              fPts.push(q, r, c);
              if (c === MP.plat[3] || c === MP.plat[4]) platPts.push(q, r);
            }
          }
          const st0 = Math.round(n * 0.52 - Lh / 2), ox = dir > 0 ? st0 - F.x0 : n - 1 - st0 - (F.FS - 1 - F.x0);
          const sternX = dir > 0 ? ox + F.x0 : ox + F.FS - 1 - F.x0, bowPX = dir > 0 ? ox + F.bowX : ox + F.FS - 1 - F.bowX;
          const fnx = dir > 0 ? ox + F.funX + 1 : ox + F.FS - 2 - F.funX;

          return (t, dt) => {
            const taps = g.input.taps();
            for (const tp of taps) { hornT = t; tapSeq++; splashes.push({ x: tp.x * n, y: Math.max(hor + 2, tp.y * n), born: t }); if (splashes.length > 5) splashes.shift(); }
            const drag = g.input.down && g.input.inside, ix = g.input.x * n, iy = g.input.y * n;
            const rev = drag ? ((ix - (n >> 1)) * dir > 0 ? 1.9 : 0.6) : 1.0;

            d.set(bg);
            // Scrolling machined harbor monoliths + LED beacons reflected in carbon water
            const sOff = Math.floor(t * 0.65 * s * rev) * dir;
            for (let r = 0; r < SH; r++) {
              const y = sy0 + r; if (y < 0) continue;
              const row = y * n, srow = r * SW;
              for (let x = 0; x < n; x++) { const c = strip[srow + (((x + sOff) % SW) + SW) % SW]; if (c) d[row + x] = c; }
            }
            for (const [bx, by] of sBeacons) {
              const sx = ((bx - sOff) % SW + SW) % SW;
              if (sx < n) {
                put(g, sx, by, LED[2]);
                if (by - 1 >= 0) put(g, sx, by - 1, LED[3]);
                for (let k = 1; k < Math.round(4 * s); k++) {
                  if (hor + k < n && ((k + ((t * 3) | 0)) & 1) === 0) d[(hor + k) * n + sx] = mix(d[(hor + k) * n + sx], LED[2], 0.55 - k * 0.1);
                }
              }
            }

            // Liquid-metal platinum glints on anodized carbon sea
            seaGlints(d, n, hor + 1, n, MP.plat[3], t * rev, seed, 0.2, -dir);

            const bob = Math.sin(t * 1.5 * rev) > 0.65 ? -1 : 0, oy = wl - F.wlR + bob;
            // Crisp liquid-metal reflection of hull & razor LED waterline glow underneath
            for (let i = 0; i < fPts.length; i += 3) {
              const r = fPts[i + 1], yy = wl + 1 + (F.wlR - r);
              if (yy >= n || F.wlR - r > 10) continue;
              const sh = ((yy * 3 + ((t * 6) | 0)) % 4 === 0) ? 1 : 0;
              const xx = ox + fPts[i] + sh;
              if (xx < 0 || xx >= n) continue;
              const c = fPts[i + 2], isLed = c === LED[1] || c === LED[2] || c === LED[3];
              d[yy * n + xx] = mix(d[yy * n + xx], isLed ? LED[2] : c, (isLed ? 0.62 : 0.36) - (F.wlR - r) * 0.03);
            }

            // Razor-sharp silver-platinum wake arms & pulsing LED hydro-sparks
            for (const [slope, a0, th, from] of [[0.29, 0.88, 2, bowPX], [-0.14, 0.72, 1, bowPX], [0.16, 0.56, 1, sternX]]) {
              for (let k = 1; k < n * 1.3; k++) {
                const x = from + back * k, y = Math.round(wl + 1 + k * slope);
                if (x < 0 || x >= n || y <= hor + 1 || y >= n) break;
                if (slope < 0 && from === bowPX && (x - sternX) * dir > -1) continue;
                const fade = (1 - k / (n * 1.3)) * (0.8 + 0.2 * Math.sin(k * 0.45 + t * 4 * rev));
                const spark = ((k + ((t * 7 * rev) | 0)) % 9) === 0;
                const wCol = spark ? LED[2] : MP.plat[4];
                for (let q = 0; q < th; q++) { const yy = y + q; if (yy < n) d[yy * n + x] = mix(d[yy * n + x], wCol, (q ? 0.42 : a0) * fade); }
              }
            }
            // Bow platinum spray & LED underglow
            for (let q = -1; q < 4; q++) {
              const x = bowPX - dir * q;
              if (x >= 0 && x < n) d[wl * n + x] = mix(d[wl * n + x], q === 0 ? LED[3] : MP.plat[4], 0.9);
            }

            // Blit machined platinum & carbon ferry
            for (let i = 0; i < fPts.length; i += 3) {
              const xx = ox + fPts[i], yy = oy + fPts[i + 1];
              if (xx >= 0 && xx < n && yy >= 0 && yy < n) d[yy * n + xx] = fPts[i + 2];
            }
            // Sweeping razor-crisp specular light glint gliding across the brushed platinum superstructure!
            const gleam = frac(t * 0.42 * rev) * (F.FS * 1.8) - F.FS * 0.3;
            for (let i = 0; i < platPts.length; i += 2) {
              const pq = platPts[i], pr = platPts[i + 1];
              if (Math.abs((pq + pr * 0.7) - gleam) < 1.2) {
                const xx = ox + pq, yy = oy + pr;
                if (xx >= 0 && xx < n && yy >= 0 && yy < n) d[yy * n + xx] = hx('#ffffff');
              }
            }

            // Electromagnetic horn pulse rings from funnel on tap
            if (t - hornT < 2.2) {
              const a = (t - hornT) / 2.2;
              for (let k = 0; k < 2; k++) {
                const rad = (2 + a * 9 + k * 3) * s;
                const cx = Math.round(fnx + back * a * 4 * s), cy = Math.round(oy + F.hr0 - 11 - a * 3 * s);
                for (let j = 0; j < 12; j++) {
                  const ang = j * TAU / 12;
                  put(g, Math.round(cx + Math.cos(ang) * rad), Math.round(cy + Math.sin(ang) * rad * 0.65), j & 1 ? LED[3] : MP.plat[4]);
                }
              }
            }

            // Tap metallic sonar ripple rings
            for (const sp of splashes) {
              const age = t - sp.born; if (age > 2.0) continue;
              const r = 1 + age * 6.5 * s;
              for (let k = 0; k < 12; k++) {
                const ang = k * TAU / 12;
                put(g, Math.round(sp.x + Math.cos(ang) * r), Math.round(sp.y + Math.sin(ang) * r * 0.45), k & 1 ? LED[3] : MP.plat[4]);
              }
            }

            // Hold & drag razor LED targeting floodbeam from bridge
            if (drag) {
              const wx = dir > 0 ? ox + F.whX : ox + F.FS - 1 - F.whX, wy = oy + F.whY;
              const stepsB = Math.round(16 * s);
              for (let k = 1; k <= stepsB; k++) {
                const a = k / stepsB, bx = Math.round(wx + (ix - wx) * a), by = Math.round(wy + (iy - wy) * a);
                const hw = Math.round(a * 2.5 * s);
                for (let q = -hw; q <= hw; q++) if (bx >= 0 && bx < n && by + q >= 0 && by + q < n) d[(by + q) * n + bx] = mix(d[(by + q) * n + bx], LED[2], (1 - a * 0.65) * 0.48);
              }
              put(g, ix | 0, iy | 0, LED[3]);
            }
          };
        }

        // ---- LEG 1: Aurora Icebreaker (Arctic aurora & cracking ice floes)
        if (leg.id === 1) {
          const aurK = wpick(LR, [['Emerald-Teal', 4], ['Rose-Gold', 3], ['Solar Violet', 3]]);
          const iceK = wpick(LR, [['Pack Ice', 4], ['Cathedral Bergs', 3], ['Blizzard', 3]]);
          const hullK = wpick(LR, [['Polar Orange', 4], ['Arctic Red', 3], ['Glacier Gold', 3]]);
          T(g, 'Aurora', aurK); T(g, 'Ice', iceK); T(g, 'Hull', hullK);

          const AUR = {
            'Emerald-Teal': ramp(['#1a6478', '#2ea8a8', '#52d4c4', '#94ecdc']),
            'Rose-Gold': ramp(['#7c3664', '#c85880', '#f08ea0', '#ffd0a4']),
            'Solar Violet': ramp(['#3a3888', '#6a58c8', '#a870e8', '#e4b0ff']),
          }[aurK];
          const HHEX = { 'Polar Orange': '#e86828', 'Arctic Red': '#cc3838', 'Glacier Gold': '#e2a634' }[hullK];
          const sky = ramp(['#080d22', '#0e1634', '#16224a', '#1e305e']);
          const water = ramp(['#3e5c7c', '#142442', '#101d38', '#0c162e', '#0a1226']);
          const iceC = ramp(['#6c8cae', '#a6c6e0', '#dceef8', '#f4fafe']);
          const lamp = ramp(['#e88a38', '#ffc458', '#ffe89c', '#fff8dc']);
          const key = lamp[2], amb = hx('#101a38'), ink = hx('#0a1024');
          const bg = new Uint32Array(n * n), g0 = { n, d: bg };
          K.bands(g0, 0, hor, sky);
          for (let k = 0; k < Math.round(14 * s); k++) put(g0, LR.int(1, n - 2), LR.int(1, hor - 3), mix(hx('#eef6ff'), sky[0], LR.range(0.1, 0.5)));
          for (let y = hor; y < n; y++) {
            const v = (y - hor) / (n - hor);
            bg.fill(y === hor ? water[0] : v < 0.25 ? water[1] : v < 0.55 ? water[2] : v < 0.8 ? water[3] : water[4], y * n, (y + 1) * n);
          }
          // scrolling faceted iceberg horizon strip
          const SW = n * 2, SH = Math.round(13 * s), strip = new Uint32Array(SW * SH), sy0 = hor - SH;
          const nBergs = iceK === 'Cathedral Bergs' ? 7 : 5;
          for (let b = 0; b < nBergs; b++) {
            const bx = Math.round((b + LR.range(0.1, 0.7)) * SW / nBergs);
            const bw = Math.round(LR.range(7, 13) * s), bh = Math.round((iceK === 'Cathedral Bergs' ? LR.range(7, 11) : LR.range(3.5, 6.5)) * s);
            for (let dx = -bw; dx <= bw; dx++) {
              const hh = Math.round(bh * (1 - Math.abs(dx) / (bw + 1)));
              const xx = ((bx + dx) % SW + SW) % SW;
              for (let r = 0; r < hh; r++) {
                const row = SH - 1 - r;
                if (row >= 0) strip[row * SW + xx] = dx < 0 ? (r > hh - 2 ? iceC[3] : iceC[2]) : (r > hh - 2 ? iceC[1] : iceC[0]);
              }
            }
          }
          const F = buildFerry(Lh, 'Night Mail', lit5(hx(HHEX), key, amb), lit5(hx('#e8eef4'), key, amb), lit5(hx('#262e42'), key, amb), lit5(hx('#7c8ca4'), key, amb), ink, lamp, key, amb, true, LR);
          const fPts = [];
          for (let r = 0; r < F.FS; r++) for (let q = 0; q < F.FS; q++) {
            const c = F.Fb.d[r * F.FS + (dir > 0 ? q : F.FS - 1 - q)];
            if (c) fPts.push(q, r, c);
          }
          const st0 = Math.round(n * 0.52 - Lh / 2), ox = dir > 0 ? st0 - F.x0 : n - 1 - st0 - (F.FS - 1 - F.x0);
          const sternX = dir > 0 ? ox + F.x0 : ox + F.FS - 1 - F.x0, bowPX = dir > 0 ? ox + F.bowX : ox + F.FS - 1 - F.bowX;
          const fnx = dir > 0 ? ox + F.funX + 1 : ox + F.FS - 2 - F.funX;
          const floes = Array.from({ length: iceK === 'Pack Ice' ? 12 : 7 }, () => ({ x: LR.range(0, n), y: LR.range(hor + 3, n - 2), w: LR.int(3, 6), sp: LR.range(0.8, 1.8) }));

          return (t, dt) => {
            const taps = g.input.taps();
            for (const tp of taps) { hornT = t; tapSeq++; splashes.push({ x: tp.x * n, y: tp.y * n, born: t }); if (splashes.length > 5) splashes.shift(); }
            const drag = g.input.down && g.input.inside, ix = g.input.x * n, iy = g.input.y * n;
            const spd = drag ? 1.8 : 1;
            d.set(bg);
            // shimmering multi-ribbon aurora borealis curtains
            for (let x = 0; x < n; x++) {
              const wave = Math.sin(x * 0.16 + t * 1.1 + (drag ? ix * 0.08 : 0)) * 3 * s + Math.cos(x * 0.09 - t * 0.7) * 2 * s;
              const ay = Math.round(hor * 0.56 + wave);
              const hCur = Math.round((7 + Math.sin(x * 0.24 + t * 1.6) * 3) * s);
              for (let r = 0; r < hCur; r++) {
                const py = ay - r; if (py < 0 || py >= hor) continue;
                const a = (1 - r / hCur) * 0.78;
                const ac = r < 2 ? AUR[3] : r < hCur * 0.5 ? AUR[2] : AUR[1];
                d[py * n + x] = mix(d[py * n + x], ac, a);
              }
            }
            // icebergs scrolling
            const sOff = Math.floor(t * 0.6 * s * spd) * dir;
            for (let r = 0; r < SH; r++) {
              const y = sy0 + r; if (y < 0) continue;
              const row = y * n, srow = r * SW;
              for (let x = 0; x < n; x++) { const c = strip[srow + (((x + sOff) % SW) + SW) % SW]; if (c) d[row + x] = c; }
            }
            // aurora shimmer in dark sea + drifting sea-ice floes
            seaGlints(d, n, hor, n, AUR[2], t * spd, seed, 0.24, -dir);
            for (const fl of floes) {
              const fx = (((fl.x - dir * t * fl.sp * s * spd) % (n + 8)) + (n + 8)) % (n + 8) - 4 | 0;
              const fy = fl.y | 0;
              for (let q = 0; q < fl.w; q++) { put(g, fx + q, fy, q === 0 ? iceC[3] : iceC[2]); put(g, fx + q, fy + 1, iceC[0]); }
            }
            // ice-channel dark wake with crisp white/ice edges
            for (let k = 1; k < n; k++) {
              const x = bowPX + back * k; if (x < 0 || x >= n) break;
              const y1 = Math.round(wl + 1 + k * 0.25), y2 = Math.round(wl - k * 0.08);
              if (y1 < n) put(g, x, y1, iceC[3]);
              if (y2 > hor && (x - sternX) * dir <= 0) put(g, x, y2, iceC[2]);
            }
            const bob = Math.sin(t * 1.5) > 0.65 ? -1 : 0, oy = wl - F.wlR + bob;
            for (let i = 0; i < fPts.length; i += 3) {
              const xx = ox + fPts[i], yy = oy + fPts[i + 1];
              if (xx >= 0 && xx < n && yy >= 0 && yy < n) d[yy * n + xx] = fPts[i + 2];
            }
            // searchlight floodlight cone when dragging (or sweeping softly)
            const lx0 = dir > 0 ? ox + F.whX : ox + F.FS - 1 - F.whX, ly0 = oy + F.whY;
            const tx = drag ? ix : bowPX + dir * 10 * s, ty = drag ? iy : wl + 2;
            const stepsB = Math.round(14 * s);
            for (let k = 1; k <= stepsB; k++) {
              const a = k / stepsB, bx = Math.round(lx0 + (tx - lx0) * a), by = Math.round(ly0 + (ty - ly0) * a);
              const hw = Math.round(a * (drag ? 3.5 : 2) * s);
              for (let q = -hw; q <= hw; q++) if (bx >= 0 && bx < n && by + q >= 0 && by + q < n) d[(by + q) * n + bx] = mix(d[(by + q) * n + bx], lamp[2], (1 - a * 0.7) * (drag ? 0.45 : 0.22));
            }
            if (iceK === 'Blizzard') drawRain(d, n, iceC[3], t, seed, Math.round(28 * s), n);
            if (t - hornT < 2.2) {
              const a = (t - hornT) / 2.2;
              K.glow(g, fnx + back * a * 6 * s, oy + F.hr0 - 12 - a * 5 * s, 3.5 * s, lamp[2], 2, 0.6 * (1 - a));
            }
            for (const sp of splashes) {
              const age = t - sp.born; if (age > 2.0) continue;
              for (let k = 0; k < 5; k++) {
                const ang = -Math.PI * (0.1 + 0.8 * k / 4), r = age * 7 * s;
                put(g, Math.round(sp.x + Math.cos(ang) * r), Math.round(sp.y + Math.sin(ang) * r), k & 1 ? iceC[3] : AUR[3]);
              }
            }
          };
        }

        // ---- LEG 2: Starlight Ferry (Celestial sky-ship sailing across a sea of clouds & stars)
        {
          const cosK = wpick(LR, [['Nebula Dusk', 4], ['Astral Azure', 3], ['Solar Eclipse', 3]]);
          const celK = wpick(LR, [['Ringed Planet', 4], ['Giant Crescent', 3], ['Twin Moons', 3]]);
          const wakeK = wpick(LR, [['Gold Comet', 4], ['Prism Dust', 3], ['Lantern Motes', 3]]);
          T(g, 'Cosmos', cosK); T(g, 'Sky Body', celK); T(g, 'Wake', wakeK);

          const CSP = {
            'Nebula Dusk': { sky: ramp(['#100a28', '#221444', '#3e2064', '#6c3478', '#a85684']), sea: ramp(['#d4869e', '#5a326e', '#3a2054', '#261442', '#1a0e32']), gold: ramp(['#d88c32', '#f6c252', '#ffe694', '#fff8dc']), ink: hx('#100824') },
            'Astral Azure': { sky: ramp(['#080e28', '#101d48', '#1c326c', '#2e4e8e', '#4c76b2']), sea: ramp(['#88b4e2', '#26447a', '#182e5c', '#102046', '#0a1634']), gold: ramp(['#6ec8e8', '#a8e4ff', '#e4f6ff', '#ffffff']), ink: hx('#080d22') },
            'Solar Eclipse': { sky: ramp(['#0c081c', '#18102e', '#281a44', '#442654', '#723a5a']), sea: ramp(['#d89254', '#382246', '#241634', '#180e28', '#100a1e']), gold: ramp(['#e27828', '#ffba44', '#ffe888', '#fffce0']), ink: hx('#0c0818') },
          }[cosK];
          const bg = new Uint32Array(n * n), g0 = { n, d: bg };
          K.bands(g0, 0, hor, CSP.sky);
          // constellation lines & stars
          const stars = Array.from({ length: Math.round(16 * s) }, () => [LR.int(2, n - 3), LR.int(2, hor - 3)]);
          for (let k = 0; k + 1 < Math.min(6, stars.length); k++) line(g0, stars[k][0], stars[k][1], stars[k + 1][0], stars[k + 1][1], (px, py) => { bg[py * n + px] = mix(bg[py * n + px], CSP.gold[1], 0.25); });
          for (const [sx, sy] of stars) bg[sy * n + sx] = CSP.gold[3];
          const px0 = Math.round(n * (dir > 0 ? 0.78 : 0.22)), py0 = Math.round(hor * 0.4);
          if (cosK === 'Solar Eclipse') {
            // Blazing solar eclipse cleanly positioned in upper open sky away from funnels!
            K.glow(g0, px0, py0, 12 * s, CSP.gold[1], 4, 0.58);
            K.ell(g0, px0, py0, 4.2 * s, 4.2 * s, () => CSP.gold[3]);
            K.ell(g0, px0, py0, 3.3 * s, 3.3 * s, () => CSP.ink);
          } else if (celK === 'Ringed Planet') {
            K.glow(g0, px0, py0, 10 * s, CSP.gold[0], 3, 0.35);
            K.ell(g0, px0, py0, 4 * s, 4 * s, (x, y, nx, ny) => (ny < -0.1 ? CSP.gold[2] : CSP.gold[0]));
            for (let k = -7; k <= 7; k++) put(g0, px0 + k, py0 + Math.round(k * 0.32), CSP.gold[3]);
          } else if (celK === 'Giant Crescent') {
            const cutY0 = Math.max(0, Math.floor(py0 - 6 * s)), cutY1 = Math.min(hor - 1, Math.ceil(py0 + 6 * s));
            const snap = bg.slice(cutY0 * n, (cutY1 + 1) * n);
            K.glow(g0, px0, py0, 10 * s, CSP.gold[1], 3, 0.36);
            K.ell(g0, px0, py0, 4.8 * s, 4.8 * s, () => CSP.gold[3]);
            K.ell(g0, px0 + 2 * s, py0 - s, 4.0 * s, 4.0 * s, (x, y) => (y >= cutY0 && y <= cutY1 ? snap[(y - cutY0) * n + x] : CSP.sky[0]));
          } else {
            K.ell(g0, px0, py0, 3.2 * s, 3.2 * s, () => CSP.gold[3]);
            K.ell(g0, px0 - 6 * s * dir, py0 + 2 * s, 1.8 * s, 1.8 * s, () => CSP.sea[0]);
          }
          for (let y = hor; y < n; y++) {
            const v = (y - hor) / (n - hor);
            bg.fill(y === hor ? CSP.sea[0] : v < 0.25 ? CSP.sea[1] : v < 0.55 ? CSP.sea[2] : v < 0.8 ? CSP.sea[3] : CSP.sea[4], y * n, (y + 1) * n);
          }
          const F = buildFerry(Lh, 'Paddle Steamer', lit5(CSP.gold[0], CSP.gold[3], CSP.ink), lit5(hx('#f4eee4'), CSP.gold[3], CSP.ink), lit5(CSP.sky[2], CSP.gold[2], CSP.ink), lit5(CSP.gold[1], CSP.gold[3], CSP.ink), CSP.ink, CSP.gold, CSP.gold[3], CSP.ink, true, LR);
          const fPts = [];
          for (let r = 0; r < F.FS; r++) for (let q = 0; q < F.FS; q++) {
            const c = F.Fb.d[r * F.FS + (dir > 0 ? q : F.FS - 1 - q)];
            if (c) fPts.push(q, r, c);
          }
          const st0 = Math.round(n * 0.52 - Lh / 2), ox = dir > 0 ? st0 - F.x0 : n - 1 - st0 - (F.FS - 1 - F.x0);
          const sternX = dir > 0 ? ox + F.x0 : ox + F.FS - 1 - F.x0, bowPX = dir > 0 ? ox + F.bowX : ox + F.FS - 1 - F.bowX;
          const fnx = dir > 0 ? ox + F.funX + 1 : ox + F.FS - 2 - F.funX;
          const prism = [hx('#ff98b4'), hx('#ffd874'), hx('#74e0f4'), hx('#c898ff')];
          const spiritGC = { w: CSP.gold[3], v: CSP.gold[2], h: CSP.gold[3], g: CSP.gold[2], d: CSP.gold[1], k: CSP.gold[2], s: CSP.gold[3], y: CSP.gold[3], r: CSP.gold[2], e: CSP.ink, o: CSP.gold[2], m: CSP.gold[1] };

          return (t, dt) => {
            const taps = g.input.taps();
            for (const tp of taps) { hornT = t; tapSeq++; splashes.push({ x: tp.x * n, y: tp.y * n, born: t }); if (splashes.length > 6) splashes.shift(); }
            const drag = g.input.down && g.input.inside, ix = g.input.x * n, iy = g.input.y * n;
            d.set(bg);
            // billowing luminous cloud-waves across the star sea
            for (let row = 0; row < 4; row++) {
              const cy = hor + Math.round((row + 0.5) * (n - hor) / 4);
              const c = row === 0 ? CSP.sea[0] : row === 1 ? CSP.sea[1] : CSP.sea[2];
              for (let x = 0; x < n; x++) {
                const hump = Math.round(Math.abs(Math.sin(x * 0.22 + dir * t * (0.8 + row * 0.4) + row * 1.9)) * 2.2 * s);
                for (let q = 0; q <= hump; q++) if (cy - q >= hor && cy - q < n) d[(cy - q) * n + x] = q === hump ? mix(c, CSP.gold[2], 0.35) : c;
              }
            }
            // glittering comet-tail wake
            for (let k = 1; k < n; k++) {
              const x = bowPX + back * k; if (x < 0 || x >= n) break;
              const fade = 1 - k / n;
              const wc = wakeK === 'Prism Dust' ? prism[(k + ((t * 6) | 0)) & 3] : CSP.gold[k & 1 ? 3 : 2];
              const y1 = Math.round(wl + 1 + k * 0.24), y2 = Math.round(wl - k * 0.09);
              if (y1 < n) d[y1 * n + x] = mix(d[y1 * n + x], wc, 0.85 * fade);
              if (y2 > hor && (x - sternX) * dir <= 0) d[y2 * n + x] = mix(d[y2 * n + x], wc, 0.7 * fade);
              if (K.hash(k, (t * 4) | 0, seed) < 0.35 * fade) {
                const sy = cl(wl + Math.round((K.hash(k, 7, seed) - 0.3) * 6), hor + 1, n - 1);
                put(g, x, sy, wc);
              }
            }
            const bob = Math.round(Math.sin(t * 1.5) * 1.2), oy = wl - F.wlR + bob;
            for (let i = 0; i < fPts.length; i += 3) {
              const xx = ox + fPts[i], yy = oy + fPts[i + 1];
              if (xx >= 0 && xx < n && yy >= 0 && yy < n) d[yy * n + xx] = fPts[i + 2];
            }
            // spirit-gulls trailing in starlight
            for (let k = 0; k < 2; k++) {
              let gx = sternX + back * (6 + k * 7) * s + Math.sin(t * 1.1 + k * 2) * 2;
              let gy = oy + F.hr0 - 8 - k * 4 + Math.cos(t * 1.4 + k) * 1.5;
              if (drag) { gx += (ix - gx) * 0.4; gy += (iy - gy) * 0.4; }
              flyGull(g, gx, gy, 5, Math.sin(t * 9 + k * 3) * 0.6, dir, spiritGC);
            }
            // starlight chime bursts on tap & drag stardust
            if (t - hornT < 2.2) {
              const a = (t - hornT) / 2.2;
              for (let k = 0; k < 5; k++) put(g, Math.round(fnx + back * (a * 10 + k * 2) * s), Math.round(oy + F.hr0 - 12 - a * 6 * s + Math.sin(k + t * 5)), CSP.gold[3]);
            }
            for (const sp of splashes) {
              const age = t - sp.born; if (age > 2.0) continue;
              const r = age * 7 * s;
              for (let k = 0; k < 6; k++) {
                const ang = k * TAU / 6 + age * 2;
                put(g, Math.round(sp.x + Math.cos(ang) * r), Math.round(sp.y + Math.sin(ang) * r), wakeK === 'Prism Dust' ? prism[k & 3] : CSP.gold[3]);
              }
            }
            if (drag) { K.glow(g, ix, iy, 5 * s, CSP.gold[2], 2, 0.5); put(g, ix | 0, iy | 0, CSP.gold[3]); }
          };
        }
      }

      // ------------------------------------------------ STANDARD EDITION (Ferry Crossing)
      const rf = rareOf(g, 'Ferry Crossing', 'Golden Pennant', 'Whale Fluke');
      T(g, 'Rare Find', rf.label);
      const E = extraOf(g, 'Ferry Crossing');
      const skyAccK = g.home ? 'Open Sky' : wpick(E, [['Open Sky', 24], ['Seaplane', 20], ['Rainbow Arc', 20], ['Distant Flock', 18], ['Starlight', 18]]);
      const deckAccK = g.home ? 'Classic' : wpick(E, [['Classic', 24], ['Deck Bunting', 22], ['Spinning Radar', 20], ['Life Rings', 18], ['Deck Lanterns', 16]]);
      T(g, 'Time', timeK); T(g, 'Vessel', vesK); T(g, 'Shore', shoreK); T(g, 'Sea', seaK);
      T(g, 'Sky Detail', skyAccK); T(g, 'Deck Extra', deckAccK);
      const C = FR_TIME[timeK], key = C.key, amb = C.amb, eve = timeK === 'Evening', ink = mix(hx('#121630'), amb, 0.35);
      const dir = dirStd, back = -dir, hor = horStd;
      const bg = new Uint32Array(n * n), g0 = { n, d: bg };
      K.bands(g0, 0, hor, C.sky);
      let sunX = -99;
      if (C.sun) {
        sunX = Math.round(n * (dir > 0 ? R.range(0.62, 0.84) : R.range(0.16, 0.38)));
        K.glow(g0, sunX, hor - 5 * s, 14 * s, C.sun[0], 4, 0.5);
        K.ell(g0, sunX, hor - 5 * s, 3.2 * s, 3.2 * s, (x, y, nx, ny) => (ny < -0.2 && nx < 0.2 ? C.sun[2] : C.sun[1]));
      }
      if (eve) for (let k = 0; k < Math.round(9 * s); k++) put(g0, R.int(0, n - 1), R.int(0, Math.round(hor * 0.55)), mix(hx('#e8e8f4'), C.sky[0], R.range(0.2, 0.6)));
      const clouds = Array.from({ length: eve ? 2 : R.int(2, 3) }, () => {
        const w = R.range(6, 11) * s;
        return { x: R.range(0, n * 1.5), y: R.range(0.06, 0.23) * n, w, pts: makeCloud(w, C.cloud) };
      });

      // scrolling far shore strip (Village, Fjord, Lighthouse, Bridge)
      const SW = n * 3, SH = Math.round(14 * s), strip = new Uint32Array(SW * SH), sy0 = hor - SH;
      const sput = (x, y, c) => { x = ((x % SW) + SW) % SW; const r = y - sy0; if (r >= 0 && r < SH) strip[r * SW + x] = c; };
      const backC = mix(C.haze, C.sky[C.sky.length - 1], 0.35), L3 = C.land;
      const lights = [];
      let lhStripeX = -1, lhTopY = -1;
      const hillH = shoreK === 'Fjord' ? 11 : shoreK === 'Village' ? 6 : 3.5;
      const k1 = TAU * R.int(2, 3) / SW, k2 = TAU * R.int(5, 7) / SW, p1 = R.range(0, TAU), p2 = R.range(0, TAU);
      for (let x = 0; x < SW; x++) {
        const fh = Math.round((hillH * 0.9 + 1) * s * (0.55 + 0.45 * Math.sin(x * k1 + p1)) + s * Math.sin(x * k2 + p2));
        for (let y = hor - Math.max(1, fh) - Math.round(s); y < hor; y++) sput(x, y, backC);
        const nh = Math.round((hillH * 0.48 + 1.5) * s * (0.6 + 0.4 * Math.sin(x * k2 * 0.7 + p1 * 2)));
        for (let y = hor - Math.max(1, nh); y < hor; y++) sput(x, y, y === hor - nh ? L3[2] : L3[1]);
        if (shoreK === 'Fjord' && fh > 8 * s) {
          // snow caps on tall fjord peaks
          const snowC = mix(hx('#f4f6fa'), C.haze, eve ? 0.55 : 0.2);
          for (let y = hor - fh - Math.round(s); y < hor - fh + Math.round(1.5 * s); y++) sput(x, y, snowC);
        }
        sput(x, hor - 1, mix(L3[0], amb, 0.2));
      }
      if (shoreK === 'Village') {
        for (let v = 0; v < 2; v++) {
          let x = Math.round((v + R.range(0.12, 0.38)) * SW / 2), houses = R.int(5, 7), church = R.int(1, houses - 2);
          for (let h = 0; h < houses; h++) {
            const w = R.int(3, 4), hh = R.int(2, 3), base = hor - 2;
            const wall = mix(hx(R.pick(['#f2eee4', '#ecd8c0', '#d8e4ec', '#f2e0a8', '#e8c4b8'])), C.haze, 0.32);
            const roof = mix(hx(R.pick(['#5a5a6a', '#8a4a3e', '#4a5464'])), C.haze, 0.28);
            const wallC = eve ? mix(wall, amb, 0.55) : wall, roofC = eve ? mix(roof, amb, 0.55) : roof;
            for (let y = base - hh; y <= base; y++) for (let q = 0; q < w; q++) sput(x + q, y, wallC);
            for (let q = -1; q <= w; q++) sput(x + q, base - hh - 1, roofC);
            if (eve && R.bool(0.65)) lights.push([x + R.int(0, w - 1), base - R.int(0, hh - 1)]);
            if (h === church) { const cx = x + w + 1; for (let y = base - 6; y <= base; y++) { sput(cx, y, wallC); sput(cx + 1, y, wallC); } sput(cx, base - 7, roofC); sput(cx, base - 8, roofC); x += 3; }
            x += w + 1;
          }
        }
      } else if (shoreK === 'Lighthouse') {
        lhStripeX = Math.round(SW * 0.28);
        const lhH = Math.round(9 * s), base = hor - 2;
        lhTopY = base - lhH;
        const wC = eve ? mix(hx('#f4eee4'), amb, 0.45) : hx('#f4eee4'), rC = eve ? mix(hx('#c83e36'), amb, 0.4) : hx('#cc4238');
        for (let r = 0; r < lhH; r++) for (let q = 0; q < 3; q++) sput(lhStripeX + q, base - r, (r >> 1) & 1 ? rC : wC);
        lights.push([lhStripeX + 1, lhTopY]);
      } else if (shoreK === 'Bridge') {
        // dramatic suspension bridge towers + parabolic cables spanning the sound!
        const bC = mix(hx('#78889e'), C.haze, eve ? 0.45 : 0.2), deckB = hor - Math.round(3.5 * s);
        const t1 = Math.round(SW * 0.18), t2 = Math.round(SW * 0.52), twH = Math.round(11 * s);
        for (let x = t1 - Math.round(12 * s); x <= t2 + Math.round(12 * s); x++) sput(x, deckB, bC);
        for (const tx of [t1, t2]) {
          for (let y = hor - twH; y < hor; y++) { sput(tx, y, bC); sput(tx + 1, y, bC); }
          if (eve) lights.push([tx, hor - twH]);
        }
        for (let x = t1; x <= t2; x++) {
          const u = (x - t1) / (t2 - t1), sag = Math.round(4 * u * (1 - u) * (twH - 4 * s));
          sput(x, hor - twH + 1 + sag, bC);
          if (x % 4 === 0) for (let y = hor - twH + 2 + sag; y < deckB; y++) sput(x, y, mix(bC, C.sky[3], 0.45));
        }
      }

      const Lh = Math.round(23 * s);
      const [hullHex, supHex] = LIVERY[livK];
      const F = buildFerry(Lh, vesK, lit5(hx(hullHex), key, amb), lit5(hx(supHex), key, amb), lit5(hx('#8a2a32'), key, amb), lit5(hx('#7a8494'), key, amb), ink, C.lamp || null, key, amb, eve, R);
      const fPts = [];
      for (let r = 0; r < F.FS; r++) for (let q = 0; q < F.FS; q++) {
        const c = F.Fb.d[r * F.FS + (dir > 0 ? q : F.FS - 1 - q)];
        if (c) fPts.push(q, r, c);
      }

      const wl = Math.round(n * (g.home ? 0.67 : R.range(0.63, 0.7)));
      const st0 = Math.round(n * (g.home ? 0.53 : R.range(0.49, 0.57)) - Lh / 2);
      const ox = dir > 0 ? st0 - F.x0 : n - 1 - st0 - (F.FS - 1 - F.x0);
      const sternX = dir > 0 ? ox + F.x0 : ox + F.FS - 1 - F.x0, bowPX = dir > 0 ? ox + F.bowX : ox + F.FS - 1 - F.bowX;
      const gc = gullCols(key, amb, false);
      const gulls = Array.from({ length: seaK === 'Gulls' ? 3 : 1 }, (_, i) => ({
        dx: -dir * (i * 7 + R.range(0, 3)) * s, dy: (i === 1 ? 6 : 1) * s + R.range(0, 3) * s,
        ph: R.range(0, TAU), fp: R.range(0, 1), W: i === 0 ? 6 : 5,
      }));
      const flagC = [lit5(hx(R.pick(['#e0483a', '#3a78d0', '#f4c430'])), key, amb)[3], mix(hx('#f2eee4'), amb, 0.15)];
      const W6 = C.water, wbg = new Uint32Array(n * n);
      const waterAt = y => { const v = (y - hor) / (n - hor); return y === hor ? W6[0] : v < 0.1 ? W6[1] : v < 0.25 ? W6[2] : v < 0.5 ? W6[3] : v < 0.75 ? W6[4] : W6[5]; };
      for (let y = hor; y < n; y++) {
        const c = y === hor ? mix(waterAt(y), C.sky[C.sky.length - 1], 0.5) : waterAt(y);
        wbg.fill(c, y * n, (y + 1) * n);
      }
      const buoys = Array.from({ length: 3 }, (_, i) => ({ x: i * Math.round(n * 0.42) + 4, y: Math.round(wl + (i === 1 ? 6 : 3) * s), col: i & 1 ? hx('#38a868') : hx('#e04638') }));
      const yachts = Array.from({ length: 2 }, (_, i) => ({ x: R.range(0, n), y: hor + Math.round((2 + i * 2) * s), sp: R.range(0.6, 1.1) * (i ? 1 : -1) }));
      const splashes = [];
      let hornT = -99, tapSeq = 0;

      return (t, dt) => {
        const taps = g.input.taps();
        for (const tp of taps) {
          hornT = t; tapSeq++;
          splashes.push({ x: tp.x * n, y: Math.max(hor + 2, tp.y * n), born: t });
          if (splashes.length > 5) splashes.shift();
        }
        const drag = g.input.down && g.input.inside, ix = g.input.x * n, iy = g.input.y * n;
        const rev = drag ? ((ix - (n >> 1)) * dir > 0 ? 1.8 : 0.55) : 1.0;

        d.set(bg);
        for (const c of clouds) {
          const span = n + 3 * c.w, cx2 = ((c.x - dir * t * 0.18 * rev) % span + span) % span - 1.5 * c.w;
          blitCloud(d, n, c.pts, cx2, c.y, hor);
        }
        const sOff = Math.floor(t * 0.5 * s * rev) * dir;
        for (let r = 0; r < SH; r++) {
          const y = sy0 + r; if (y < 0) continue;
          const row = y * n, srow = r * SW;
          for (let x = 0; x < n; x++) { const c = strip[srow + (((x + sOff) % SW) + SW) % SW]; if (c) d[row + x] = c; }
        }
        d.set(wbg.subarray(hor * n), hor * n);
        if (eve || shoreK === 'Lighthouse') {
          const lc = C.lamp ? C.lamp[1] : hx('#ffe898');
          for (const [lx, ly] of lights) {
            const x = ((lx - sOff) % SW + SW) % SW;
            if (x < n) {
              put(g, x, ly, lc);
              for (let k = 1; k < Math.round(4 * s); k++) if (K.hash(x, k, ((t * 2) | 0) + seed) < 0.6) put(g, x, hor + k, mix(waterAt(hor + k), lc, 0.55 - k * 0.1));
            }
          }
        }
        // subtle shore reflection + fast water glints
        for (let y = hor + 1; y < hor + Math.round(2 * s); y++) {
          const row = y * n, src = (2 * hor - y - 1) * n;
          for (let x = 0; x < n; x++) d[row + x] = mix(d[row + x], d[src + x], 0.3);
        }
        seaGlints(d, n, hor + 1, n, key, t * rev, seed, eve ? 0.14 : 0.22, -dir);
        if (sunX > -9) sunPath(g, sunX, hor, C.sun[1], t, 1, 0.78);

        // distant sailboats for 'Sailboats' sea trait
        if (seaK === 'Sailboats') {
          const sC = eve ? mix(hx('#d8dce8'), amb, 0.4) : hx('#f6f4ee');
          for (const yc of yachts) {
            const yx = (((yc.x + t * yc.sp * s) % (n + 8)) + (n + 8)) % (n + 8) - 4 | 0;
            for (let r = 0; r < Math.round(4 * s); r++) for (let q = 0; q <= r >> 1; q++) put(g, yx + q, yc.y - 1 - r, sC);
            rect(g, yx - 1, yc.y, 4, 1, ink);
          }
        }

        const bob = Math.sin(t * 1.4 * rev) > 0.6 ? -1 : 0, oy = wl - F.wlR + bob;
        // crisp broken ferry reflection
        const reflC = W6[3], lamp1 = C.lamp ? C.lamp[1] : 0, lamp2 = C.lamp ? C.lamp[2] : 0;
        for (let i = 0; i < fPts.length; i += 3) {
          const r = fPts[i + 1], yy = wl + 1 + (F.wlR - r);
          if (yy >= n || F.wlR - r > 12) continue;
          const sh = ((yy * 3 + ((t * 5) | 0)) % 5 === 0) ? 1 : 0;
          const xx = ox + fPts[i] + sh;
          if (xx < 0 || xx >= n) continue;
          const c = fPts[i + 2], a = 0.42 - (F.wlR - r) * 0.032;
          d[yy * n + xx] = mix(d[yy * n + xx], eve && (c === lamp1 || c === lamp2) ? lamp1 : mix(c, reflC, 0.35), a);
        }

        // wake foam & diagonal wake arms
        const foam = C.foam;
        for (let k = 0; k < n; k++) {
          const x = sternX + back * k; if (x < 0 || x >= n) break;
          const w = 1 + Math.min(2, (k / (6 * s)) | 0);
          for (let q = 0; q < w; q++) {
            const y = wl + q; if (y >= n) continue;
            if (K.hash(x + ((t * 6 * rev) | 0) * back, q, seed) < 0.72 - k / (n * 1.2)) d[y * n + x] = mix(d[y * n + x], foam, 0.82 - k / (n * 1.5));
          }
        }
        for (const [slope, a0, th, from] of [[0.3, 0.85, 2, bowPX], [-0.13, 0.7, 1, bowPX], [0.17, 0.5, 1, sternX]]) {
          for (let k = 1; k < n * 1.3; k++) {
            const x = from + back * k, y = Math.round(wl + 1 + k * slope);
            if (x < 0 || x >= n || y <= hor + 1 || y >= n) break;
            if (slope < 0 && from === bowPX && (x - sternX) * dir > -1) continue;
            const fade = (1 - k / (n * 1.3)) * (0.78 + 0.22 * Math.sin(k * 0.45 + t * 3.4 * rev));
            for (let q = 0; q < th; q++) { const yy = y + q; if (yy < n) d[yy * n + x] = mix(d[yy * n + x], foam, (q ? 0.4 : a0) * fade); }
          }
        }
        for (let q = -1; q < 3; q++) { const x = bowPX - dir * q; if (x >= 0 && x < n) d[wl * n + x] = mix(d[wl * n + x], foam, 0.9); }

        // ferry sprite
        for (let i = 0; i < fPts.length; i += 3) {
          const xx = ox + fPts[i], yy = oy + fPts[i + 1];
          if (xx >= 0 && xx < n && yy >= 0 && yy < n) d[yy * n + xx] = fPts[i + 2];
        }
        // spinning paddlewheel spokes + waterline churn for Paddle Steamer
        if (F.padX > 0) {
          const px = dir > 0 ? ox + F.padX : ox + F.FS - 1 - F.padX, py = oy + F.hr0;
          const ph = ((t * 8 * rev) | 0) & 1;
          put(g, px + (ph ? -1 : 1), py, mix(key, foam, 0.5)); put(g, px, py + 1, mix(key, foam, 0.4));
          put(g, px - 1, wl, foam); put(g, px + ph, wl, foam); put(g, px + 1, wl + 1, foam);
        }
        // flapping ensign at stern
        {
          const fxp = dir > 0 ? ox + F.x0 - 1 : ox + F.FS - F.x0, topF = oy + F.hr0 - 6;
          for (let y = topF; y < oy + F.hr0 - 2; y++) put(g, fxp, y, ink);
          for (let q = 1; q <= 3; q++) for (let r = 0; r < 2; r++) put(g, fxp - dir * q, topF + r + (Math.sin(t * 6 * rev - q) > 0.3 && q > 1 ? 1 : 0), r ? flagC[1] : flagC[0]);
        }

        // dolphins leaping in the bow wave
        if (seaK === 'Dolphins') {
          for (let k = 0; k < 2; k++) {
            const ph = frac(t * 0.42 + k * 0.48);
            if (ph < 0.55) {
              const a = ph / 0.55, dx = Math.round(bowPX + dir * (2 + a * 8 + k * 3) * s);
              const dy = Math.round(wl + 2 - Math.sin(a * Math.PI) * 5 * s);
              const dc = mix(hx('#5c728a'), amb, 0.2);
              put(g, dx, dy, dc); put(g, dx - dir, dy + (a < 0.5 ? 1 : -1), dc); put(g, dx + dir, dy + (a < 0.5 ? 0 : 1), mix(dc, key, 0.35));
              if (a < 0.18 || a > 0.82) { put(g, dx - 1, wl + 1, foam); put(g, dx + 1, wl + 1, foam); }
            }
          }
        }
        // foreground bobbing channel buoys
        if (seaK === 'Buoys') {
          for (const b of buoys) {
            const bx = (((b.x - dir * t * 1.4 * s * rev) % (n + 6)) + (n + 6)) % (n + 6) - 3 | 0;
            const by = b.y + (Math.sin(t * 3 + b.x) > 0.3 ? -1 : 0);
            if (by < n - 1) { put(g, bx, by - 1, b.col); put(g, bx, by, b.col); put(g, bx + 1, by, mix(b.col, ink, 0.3)); put(g, bx, by - 2, eve ? hx('#ffe688') : foam); }
          }
        }

        // fog headlamp or interactive searchlight beam when dragging
        const lx0 = dir > 0 ? ox + F.whX : ox + F.FS - 1 - F.whX, ly0 = oy + F.whY;
        if (drag || C.fog) {
          const tx = drag ? ix : bowPX + dir * 12 * s, ty = drag ? iy : wl;
          const bCol = C.lamp ? C.lamp[2] : hx('#fff4c4');
          const stepsB = Math.round(14 * s);
          for (let k = 1; k <= stepsB; k++) {
            const a = k / stepsB, bx = Math.round(lx0 + (tx - lx0) * a), by = Math.round(ly0 + (ty - ly0) * a);
            const hw = Math.round(a * (drag ? 3.2 : 2.2) * s);
            for (let q = -hw; q <= hw; q++) if (bx >= 0 && bx < n && by + q >= 0 && by + q < n) d[(by + q) * n + bx] = mix(d[(by + q) * n + bx], bCol, (1 - a * 0.72) * (drag ? 0.42 : 0.25));
          }
        }

        // funnel steam + horn blast puffs & acoustic arc!
        const fnx = dir > 0 ? ox + F.funX + 1 : ox + F.FS - 2 - F.funX, fny = oy + F.hr0 - 12;
        const horn = t - hornT < 2.2;
        if (horn || vesK === 'Paddle Steamer' || drag) {
          const cnt = horn ? 3 : 2;
          for (let k = 0; k < cnt; k++) {
            const a = horn ? cl((t - hornT) * 0.45 + k * 0.16, 0, 1) : frac(t * 0.55 * rev + k / 2);
            const px = fnx + back * a * 9 * s, py = fny - a * 5 * s - k;
            const r = Math.max(1, Math.round((horn ? 1.6 + a * 1.4 : 0.9 + a * 0.9) * s));
            const sc = mix(hx('#ffffff'), key, 0.2);
            for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) if (dx * dx + dy * dy <= r * r) {
              const xx = (px + dx) | 0, yy = (py + dy) | 0;
              if (xx >= 0 && xx < n && yy >= 0 && yy < n) d[yy * n + xx] = mix(d[yy * n + xx], sc, (horn ? 0.85 : 0.5) * (1 - a * 0.65));
            }
          }
        }
        if (eve) put(g, dir > 0 ? ox + F.bowX - 1 : ox + F.FS - F.bowX, oy + F.hr0 - 3, hx(dir > 0 ? '#4ae070' : '#ff4a3a'));
        if (C.rain) drawRain(d, n, hx('#c8d8ea'), t, seed, Math.round(26 * s), n);

        // tap water splashes
        for (const sp of splashes) {
          const age = t - sp.born; if (age > 2.0) continue;
          const r = age * 5 * s;
          for (let k = 0; k < 5; k++) {
            const ang = -Math.PI * (0.15 + 0.7 * k / 4);
            put(g, Math.round(sp.x + Math.cos(ang) * r), Math.round(sp.y + Math.sin(ang) * r + age * age * 4 * s), foam);
          }
          put(g, Math.round(sp.x - r), Math.round(sp.y + 1), foam); put(g, Math.round(sp.x + r), Math.round(sp.y + 1), foam);
        }

        // gulls over the stern
        for (const gl of gulls) {
          const lift = horn ? (t - hornT) * 3.2 * s : 0;
          const gx = sternX + gl.dx + Math.sin(t * 0.6 + gl.ph) * 2 * s;
          const gy = oy + F.hr0 - 9 - gl.dy + Math.sin(t * 1.1 + gl.ph) * 1.5 - lift;
          const fl = horn || frac(t * 0.25 + gl.fp) < 0.35 ? Math.sin(t * 10 + gl.ph) : 0.2 + Math.sin(t * 2 + gl.ph) * 0.15;
          flyGull(g, gx, gy, gl.W, fl, dir, gc);
        }
        // Extra shown-only Sky Detail & Deck Extra
        if (skyAccK === 'Rainbow Arc') {
          const rb = [hx('#f05a68'), hx('#f6b042'), hx('#68c484'), hx('#5ca8f0')];
          const rcx = Math.round(n * 0.5), rcy = hor + 2;
          for (let y = 1; y < hor; y++) for (let x = 0; x < n; x++) {
            const bi = Math.floor(Math.hypot(x - rcx, y - rcy) - Math.round(11 * s));
            if (bi >= 0 && bi < rb.length) d[y * n + x] = mix(d[y * n + x], rb[bi], 0.34);
          }
        } else if (skyAccK === 'Seaplane') {
          const px0 = (((t * 3.2 * -dir + n * 0.3) % (n + 10)) + (n + 10)) % (n + 10) - 5;
          const py0 = Math.round(Math.max(3, hor * 0.35) + Math.sin(t * 1.6));
          const fd = -dir;
          put(g, px0 - fd * 2, py0 - 1, hx('#e64a3c')); put(g, px0 - fd, py0, hx('#f4f2ea')); put(g, px0, py0, hx('#f4f2ea')); put(g, px0 + fd, py0, hx('#e64a3c'));
          put(g, px0, py0 - 1, hx('#dce4ee')); put(g, px0, py0 + 1, hx('#708094'));
        } else if (skyAccK === 'Distant Flock') {
          for (let k = 0; k < 4; k++) {
            const bx0 = (((k * 6 + t * 2.6 * dir + 8) % (n + 8)) + (n + 8)) % (n + 8) - 4;
            const by0 = Math.round(Math.max(2, hor * 0.28) + (k & 1) * 2 + Math.sin(t * 2 + k));
            const fl = Math.sin(t * 6 + k) > 0 ? -1 : 1;
            put(g, bx0, by0, ink); put(g, bx0 - 1, by0 + fl, ink); put(g, bx0 + 1, by0 + fl, ink);
          }
        } else if (skyAccK === 'Starlight') {
          for (let k = 0; k < 6; k++) {
            const sx0 = 4 + ((k * 9 + seed) % (n - 8)), sy0 = 2 + ((k * 4 + seed) % Math.max(3, hor - 6));
            if (Math.sin(t * 3.5 + k * 1.4) > 0.15) put(g, sx0, sy0, hx('#ffffff'));
          }
        }
        if (deckAccK === 'Deck Bunting') {
          const midX = Math.round((sternX + bowPX) * 0.5), by0 = oy + F.hr0 - 8;
          const bc = [hx('#f04e42'), hx('#f8cc38'), hx('#46a0e8')];
          for (let q = -4; q <= 4; q += 2) { put(g, midX + q, by0, bc[(q + 4) % 3]); put(g, midX + q, by0 + 1, bc[(q + 5) % 3]); }
        } else if (deckAccK === 'Spinning Radar') {
          const rx0 = dir > 0 ? ox + F.whX : ox + F.FS - 1 - F.whX, ry0 = oy + F.whY - 3;
          const span = ((t * 6) | 0) & 1 ? 2 : 1;
          put(g, rx0, ry0 + 1, ink);
          for (let dx = -span; dx <= span; dx++) put(g, rx0 + dx, ry0, hx('#f4f4f8'));
        } else if (deckAccK === 'Life Rings') {
          const midX = Math.round((sternX + bowPX) * 0.5), ry0 = oy + F.hr0 - 2;
          for (const dx of [-3, 3]) { put(g, midX + dx, ry0, hx('#ff5638')); put(g, midX + dx + 1, ry0, hx('#fff8ec')); }
        } else if (deckAccK === 'Deck Lanterns') {
          const midX = Math.round((sternX + bowPX) * 0.5), ry0 = oy + F.hr0 - 5;
          for (let dx = -5; dx <= 5; dx += 3) put(g, midX + dx, ry0, Math.sin(t * 4 + dx) > -0.3 ? hx('#ffe884') : hx('#e89e3c'));
        }
        // Sub-legendary Rare Find overlays for Ferry Crossing
        if (rf.tier === 1) {
          // Rare · Golden Pennant & shimmering gilded prow glints on the ferry!
          const fxp = dir > 0 ? ox + F.x0 - 1 : ox + F.FS - F.x0, topF = oy + F.hr0 - 7;
          const g1 = hx('#f4c430'), g2 = hx('#fff498'), wh = hx('#ffffff');
          for (let q = 1; q <= 4; q++) {
            const wy = topF + (Math.sin(t * 7 - q) > 0.2 ? 1 : 0);
            put(g, fxp - dir * q, wy, q === 1 ? wh : q < 4 ? g2 : g1);
            if (q < 3) put(g, fxp - dir * q, wy + 1, g1);
          }
          put(g, bowPX, oy + F.hr0 - 2, g2);
          if (Math.sin(t * 6.5) > 0.2) { put(g, bowPX + dir, oy + F.hr0 - 3, wh); put(g, fxp - dir * 2, topF - 2, wh); }
        } else if (rf.tier === 2) {
          // Secret · Whale Fluke rising & diving gracefully in the foreground sound with misty spout!
          const cyc = frac(t * 0.26);
          const wx0 = dir > 0 ? Math.round(n * 0.22) : Math.round(n * 0.78);
          const wy0 = Math.min(n - 3, Math.round(wl + 6 * s));
          const lift = Math.round(Math.sin(cyc * Math.PI) * 4.5);
          const w0 = hx('#1a2a48'), w1 = hx('#324c72'), w2 = hx('#6888ae');
          if (lift > 0) {
            // Tail stalk + sweeping crescent fluke tips
            for (let q = 0; q < lift; q++) { put(g, wx0, wy0 - q, w0); put(g, wx0 + 1, wy0 - q, w1); }
            const fy = wy0 - lift;
            put(g, wx0 - 3, fy - 1, w2); put(g, wx0 - 2, fy, w1); put(g, wx0 - 1, fy, w0);
            put(g, wx0, fy, w0); put(g, wx0 + 1, fy, w1); put(g, wx0 + 2, fy, w1); put(g, wx0 + 3, fy - 1, w2);
            put(g, wx0 - 2, wy0, foam); put(g, wx0 + 2, wy0, foam);
          }
          // Gentle sparkling water spout mist nearby
          if (cyc > 0.55 && cyc < 0.9) {
            const sp = (cyc - 0.55) / 0.35;
            const sy = Math.round(wy0 - 2 - sp * 5);
            put(g, wx0 - 1, sy, foam); put(g, wx0 + 1, sy, foam); put(g, wx0, sy + 1, hx('#ffffff'));
          }
        }
      };
    },
  });

  // ================================================================ 3. PIER FISHING
  const PF_TIME = {
    Golden: {
      sky: ramp(['#4c7cc4', '#6490cc', '#86a6cc', '#b2bcc4', '#e0c8a8', '#f6d8a4']), cloud: ramp(['#9aa6c4', '#f0d2b4', '#fff2dc']),
      sea: ramp(['#d8c8a8', '#5a8cb0', '#4a7ca4', '#3e6c98', '#345e8c']), key: hx('#ffd890'), amb: hx('#34406e'), sun: ramp(['#ffc070', '#ffe4a8', '#fffae8']), sunY: 0.2, lit: 0.14,
    },
    Sunset: {
      sky: ramp(['#3a3a7c', '#563e86', '#7c4a8a', '#ac5a86', '#d8707a', '#f2946a', '#fcbc74']), cloud: ramp(['#6a3a74', '#c8607a', '#ffb07a']),
      sea: ramp(['#f8b07a', '#7a4e86', '#5c427c', '#4a3a72', '#3c3268']), key: hx('#ffa860'), amb: hx('#2a2052'), sun: ramp(['#ff9c58', '#ffd27a', '#fff2c8']), sunY: 0, lit: 0.42,
    },
    Grey: {
      sky: ramp(['#768aa8', '#8898ae', '#9eaab6', '#b6bcc0', '#d0cec6']), cloud: ramp(['#8a96a8', '#b2bac4', '#d6dade']),
      sea: ramp(['#c4c8cc', '#7a8c96', '#6a7e8a', '#5c707e', '#506474']), key: hx('#f4f0e6'), amb: hx('#404a5e'), sun: null, sunY: 0, lit: 0.05, mist: hx('#d8dcdc'),
    },
    Night: {
      sky: ramp(['#0b1028', '#121a3e', '#1c2654', '#283668', '#36467a']), cloud: ramp(['#1c2448', '#2c3862', '#445482']),
      sea: ramp(['#4c5e8a', '#141e40', '#101836', '#0c122c', '#090e24']), key: hx('#ffca66'), amb: hx('#0e1430'), sun: null, sunY: 0, lit: 0.35, night: true,
    },
    Rain: {
      sky: ramp(['#34445c', '#465872', '#5c708a', '#7488a0', '#92a4b6']), cloud: ramp(['#3c4c64', '#586a82', '#7c8ea4']),
      sea: ramp(['#96a8b8', '#3c5870', '#304a62', '#263e54', '#1e3448']), key: hx('#e4eef6'), amb: hx('#243044'), sun: null, sunY: 0, lit: 0.08, rain: true,
    },
  };
  const COATS = { Yellow: '#f2c23a', Red: '#d8483a', Green: '#3e8a5a', Navy: '#34508a', Orange: '#ee7a32' };
  const HATS = {
    Bobble: ['....HH......', '...hhhh.....', '..hhhhhh....', '..HHHHHH....'],
    Cap: ['............', '...hhhh.....', '..hhhhhh....', '..hhhhhhHH..'],
    Sou: ['............', '...hhhh.....', '..hhhhhh....', '.HHHHHHHHH..'],
    Kasa: ['....hhhh....', '..hhhhhhhh..', '.HHHHHHHHHH.', '............'],
  };
  const FISHER_BODY = [
    '..ksssss....',
    '..kssess....',
    '...ssss.....',
    '..ccccccc...',
    '.cccccccc...',
    '.Ccccccc....',
    '.Cccccc.....',
    '.Cpppppppp..',
    '.tttt...pp..',
    '.t..t...pp..',
    't....t.bbbb.',
  ];
  const FISH = K.spr(['.s.', 'bss', 'bes', 'Bbs', 'bss', 'Bbs', 'bss', '.b.', 't.t']);
  const OCTO = K.spr(['..bbb..', '.bbbbb.', '.bebeb.', '..bbb..', '.b.b.b.', 'b..b..b', 'b.b.b.b']);
  const BOOT = K.spr(['.bb.', '.bb.', '.bb.', '.bbbb', 'ssss.']);
  const DOG = K.spr(['....b.b..', '....bbbb.', '....bebbn', '....wbb..', '..bbbww..', '.bbbbww..', '.bbbbbw..', '..bw.bw..']);
  const CAT = K.spr(['...b.b.', '...bbb.', '...beb.', '..bbbb.', '..bbbw.', '.bbbbw.', '..b..b.']);

  add({
    name: 'Pier Fishing', countTraits: ["Horizon","Pier Gear","Rare Find"], seed: 1, sizes: [40], fps: 12,
    interactive: 'Tap water to cast & hook a bite right there; hold and drag to steer the float & reel!',
    recipe: 'Someone on a stool at the end of a coastal pier—timber, lantern-lit, bait-hut, or granite jetty—rod out over the swell with a terrier, collie, pier cat, or waiting gull beside the bucket. Tap to cast and trigger an instant bite at that spot; hold and drag to jiggle the float and reel in.',
    make(R, U, g) {
      const { n, d } = g, s = n / 40, seed = R.int(1, 999);
      const leg = legOf(g, 'Pier Fishing', ['Deep Biolume', 'Singularity Cast', 'Helios Pier']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');

      // Always roll standard params from R first (no R shift!)
      const timeK = g.home ? 'Golden' : wpick(R, [['Golden', 30], ['Sunset', 22], ['Grey', 16], ['Night', 18], ['Rain', 14]]);
      const pierK = g.home ? 'Timber' : wpick(R, [['Timber', 35], ['Lantern Post', 25], ['Pier Hut', 22], ['Stone Jetty', 18]]);
      const coatK = g.home ? 'Yellow' : R.pick(Object.keys(COATS));
      const hatK = g.home ? 'Bobble' : coatK === 'Yellow' && R.bool(0.5) ? 'Sou' : R.pick(['Bobble', 'Cap', 'Sou']);
      const catchK = g.home ? 'Mackerel' : wpick(R, [['Mackerel', 35], ['Bass', 25], ['Red Snapper', 20], ['Octopus', 12], ['Treasure', 8]]);
      const compK = g.home ? 'None' : wpick(R, [['None', 30], ['Terrier', 24], ['Collie', 20], ['Pier Cat', 16], ['Gull Pal', 10]]);
      const sideStd = g.home ? 1 : R.sign();

      // Single reusable scratch layer
      const SCR = K.layer(n);
      const rodLen = 21 * s;
      const rodPts = (bx, by, a0, b) => {
        const pts = []; let x = bx, y = by;
        for (let k = 0; k <= 40; k++) { const u = k / 40, a = a0 + b * u * u * 1.7; pts.push([x, y]); x += Math.cos(a) * (rodLen / 40); y += Math.sin(a) * (rodLen / 40); }
        return pts;
      };

      // ------------------------------------------------ LEGENDARY EDITIONS (Pier Fishing)
      if (leg) {
        const LR = leg.R;
        const side = LR.sign();
        const hor = Math.round(n * LR.range(0.45, 0.51)), deckY = Math.round(n * 0.62), pierEnd = Math.round(n * 0.48);
        const Pper = LR.range(12, 15);
        let off = LR.range(0, Pper), castX = Math.round(n * 0.78), floatY = deckY + 4;
        const splashes = [];
        const flipIfSide = () => {
          if (side < 0) for (let y = 0; y < n; y++) { const r = y * n; for (let x = 0; x < n >> 1; x++) { const a = d[r + x]; d[r + x] = d[r + n - 1 - x]; d[r + n - 1 - x] = a; } }
        };

        // ---- LEG 0: Deep Biolume (Translucent glowing abyssal sea beneath midnight pier)
        if (leg.id === 0) {
          const glowK = wpick(LR, [['Abyssal Cyan', 4], ['Coral Plasma', 3], ['Amber Biolume', 3]]);
          const depthK = wpick(LR, [['Jelly Swarm', 4], ['Lantern Shoal', 3], ['Leviathan Eye', 3]]);
          const lightK = wpick(LR, [['Hanging Lamp', 4], ['Starry Mist', 3], ['Aurora Arch', 3]]);
          T(g, 'Glow', glowK); T(g, 'Depth', depthK); T(g, 'Sky', lightK);

          const GP = {
            'Abyssal Cyan': { bio: ramp(['#104c68', '#1e96b4', '#4ee4f0', '#cefaff']), acc: hx('#ffaa50') },
            'Coral Plasma': { bio: ramp(['#601c48', '#b83878', '#ff70a8', '#ffd4ea']), acc: hx('#66e4f0') },
            'Amber Biolume': { bio: ramp(['#5c3610', '#b46e1c', '#f6ba42', '#fff4b8']), acc: hx('#60c8f4') },
          }[glowK];
          const sky = ramp(['#060a1e', '#0c1230', '#141e46', '#1c2a5a']);
          const water = ramp(['#122446', '#0c1834', '#081228', '#060c1e']);
          const ink = hx('#050818'), key = GP.bio[2], amb = hx('#0a1028');
          const bg = new Uint32Array(n * n), g0 = { n, d: bg };
          K.bands(g0, 0, hor, sky);
          for (let k = 0; k < 14; k++) put(g0, LR.int(1, n - 2), LR.int(1, hor - 2), mix(hx('#eef4ff'), GP.bio[2], 0.3));
          // translucent cross-section abyssal water below hor
          for (let y = hor; y < n; y++) {
            const v = (y - hor) / (n - hor);
            bg.fill(y === hor ? GP.bio[1] : v < 0.28 ? water[0] : v < 0.58 ? water[1] : v < 0.85 ? water[2] : water[3], y * n, (y + 1) * n);
          }
          // dark silhouette pier with glowing barnacle / seaweed line
          const pierBuf = new Uint32Array(n * n), PL = K.layer(n);
          for (let x = pierEnd - 2; x > -2; x -= 8) for (let y = deckY + 2; y < n; y++) {
            put(PL, x, y, y > hor + 2 ? mix(hx('#16203a'), GP.bio[0], 0.35) : hx('#1a1e38'));
            put(PL, x + 1, y, hx('#101428'));
          }
          for (let x = 0; x <= pierEnd; x++) { put(PL, x, deckY, mix(hx('#2e3858'), GP.bio[2], 0.3)); put(PL, x, deckY + 1, hx('#181e36')); put(PL, x, deckY + 2, hx('#101428')); }
          if (lightK === 'Hanging Lamp') {
            for (let y = deckY - 12; y < deckY; y++) put(PL, pierEnd - 2, y, hx('#1a2038'));
            for (let x = pierEnd - 2; x <= pierEnd + 2; x++) put(PL, x, deckY - 12, hx('#1a2038'));
          }
          K.commit({ n, d: pierBuf }, PL, ink);
          const pierSp = toSparse(pierBuf);
          const FSPR = K.spr(HATS.Bobble.concat(FISHER_BODY));
          const fx = pierEnd - 14, fy = deckY - FSPR.h;
          const FCOL = { h: GP.bio[1], H: GP.bio[2], k: hx('#161a30'), s: hx('#58607e'), e: GP.bio[3], c: hx('#1e2848'), C: hx('#121830'), p: hx('#161c34'), t: hx('#242c48'), b: hx('#101428') };
          const jellies = Array.from({ length: 4 }, (_, i) => ({ x: LR.range(pierEnd + 4, n - 4), y: LR.range(hor + 5, n - 4), ph: i * 1.6 }));

          return (t, dt) => {
            const taps = g.input.taps();
            let u = frac((t + off) / Pper) * Pper;
            for (const tp of taps) {
              const cx = (side < 0 ? 1 - tp.x : tp.x) * n;
              castX = cl(Math.round(cx), pierEnd + 4, n - 4);
              if (u < 6) { off += 6 - u; u = 6; }
              splashes.push({ x: castX, y: Math.max(hor + 2, tp.y * n), born: t });
              if (splashes.length > 5) splashes.shift();
            }
            const drag = g.input.down && g.input.inside, ix = (side < 0 ? 1 - g.input.x : g.input.x) * n, iy = g.input.y * n;
            if (drag) castX = cl(Math.round(ix), pierEnd + 4, n - 4);

            d.set(bg);
            if (lightK === 'Aurora Arch') {
              for (let x = 0; x < n; x++) {
                const ay = Math.round(hor * 0.45 + Math.sin(x * 0.16 + t) * 2.5);
                for (let r = 0; r < 4; r++) if (ay - r >= 0 && ay - r < hor) d[(ay - r) * n + x] = mix(d[(ay - r) * n + x], GP.bio[2 - (r >> 1)], 0.55 - r * 0.12);
              }
            }
            // underwater bioluminescent flora & creatures!
            for (let x = pierEnd + 2; x < n; x += 5) {
              const sh = 3 + ((x * 7) % 4);
              for (let r = 0; r < sh; r++) {
                const wx = x + Math.round(Math.sin(t * 2 + r * 0.6 + x) * 0.7);
                put(g, wx, n - 1 - r, r === sh - 1 ? GP.bio[3] : GP.bio[1]);
              }
            }
            if (depthK === 'Jelly Swarm') {
              for (const jl of jellies) {
                let jx = jl.x + Math.sin(t * 0.8 + jl.ph) * 2.5, jy = jl.y + Math.sin(t * 1.8 + jl.ph) * 2;
                if (drag) { jx += (ix - jx) * 0.3; jy += (Math.max(hor + 3, iy) - jy) * 0.3; }
                const bx = jx | 0, by = jy | 0;
                K.glow(g, bx, by, 4, GP.bio[1], 2, 0.4);
                put(g, bx - 1, by, GP.bio[2]); put(g, bx, by, GP.bio[3]); put(g, bx + 1, by, GP.bio[2]);
                put(g, bx - 1, by + 1 + (((t * 4) | 0) & 1), GP.bio[1]); put(g, bx + 1, by + 1, GP.bio[1]);
              }
            } else if (depthK === 'Lantern Shoal') {
              for (let k = 0; k < 6; k++) {
                const fx2 = pierEnd + 3 + (((k * 5 + t * (2 + (k & 1))) % (n - pierEnd - 4)) | 0);
                const fy2 = hor + 4 + ((k * 3) % (n - hor - 6)) + Math.round(Math.sin(t * 3 + k));
                put(g, fx2, fy2, GP.bio[3]); put(g, fx2 - 1, fy2, GP.bio[1]);
              }
            } else {
              // Giant calm glowing Leviathan eye in the abyss below
              const ex = Math.round(n * 0.76), ey = n - 6, blink = frac(t * 0.22) < 0.08;
              K.glow(g, ex, ey, 6, GP.bio[1], 3, 0.45);
              if (!blink) {
                for (let dx = -2; dx <= 2; dx++) put(g, ex + dx, ey, GP.bio[3]);
                put(g, ex - 1, ey - 1, GP.bio[2]); put(g, ex, ey - 1, GP.bio[2]); put(g, ex + 1, ey - 1, GP.bio[2]);
                put(g, ex, ey, ink);
              }
            }
            drawSparse(d, pierSp);
            if (lightK === 'Hanging Lamp') {
              K.glow(g, pierEnd + 2, deckY - 10, 8, GP.acc, 3, 0.48);
              put(g, pierEnd + 2, deckY - 11, GP.acc); put(g, pierEnd + 2, deckY - 10, hx('#fff8dc'));
            }
            // fisher + glowing catch cycle
            const bite = u >= 6 && u < 8.6, lift = u >= 8.6 && u < 11.2;
            const bend = bite ? 0.55 + Math.sin(t * 9) * 0.1 : lift ? 0.35 : 0.1;
            const a0 = bite ? -0.52 : lift ? -0.65 - sm((u - 8.6) / 2.6) * 0.45 : -0.62;
            const lean = bite || lift ? 1 : 0;
            K.blit(SCR, FSPR, fx - lean, fy, ch => FCOL[String.fromCharCode(ch)]);
            commitBox(g, SCR, ink, fx - 3, fy - 2, fx + 13, deckY + 1);
            const pts = rodPts(fx + 10 - lean, fy + 9 - lean, a0, bend), tip = pts[pts.length - 1];
            for (const [rx, ry] of pts) put(g, Math.round(rx), Math.round(ry), GP.bio[2]);
            const lx = lift ? castX + (tip[0] - castX) * sm((u - 8.6) / 2.6) * 0.65 : castX;
            const ly = lift ? (hor + 5) + (tip[1] + 5 - (hor + 5)) * sm((u - 8.6) / 2.6) : drag ? cl(iy, hor + 2, n - 4) : hor + 5 + Math.sin(t * 2) * 1.5;
            line(g, Math.round(tip[0]), Math.round(tip[1]), Math.round(lx), Math.round(ly), (px, py) => { if (px >= 0 && px < n && py >= 0 && py < n) d[py * n + px] = mix(d[py * n + px], GP.bio[3], 0.7); });
            K.glow(g, lx, ly, 4, GP.bio[2], 2, 0.55);
            put(g, Math.round(lx), Math.round(ly), GP.bio[3]);
            if (lift) {
              const cx = Math.round(lx), cy = Math.round(ly);
              put(g, cx, cy, GP.acc); put(g, cx - 1, cy + 1, GP.bio[3]); put(g, cx + 1, cy + 1, GP.bio[3]); put(g, cx, cy + 2, GP.bio[2]);
            }
            for (const sp of splashes) {
              const age = t - sp.born; if (age > 2.0) continue;
              const r = age * 6;
              for (let k = 0; k < 8; k++) put(g, Math.round(sp.x + Math.cos(k * TAU / 8) * r), Math.round(sp.y + Math.sin(k * TAU / 8) * r * 0.45), GP.bio[3]);
            }
            flipIfSide();
          };
        }

        // ---- LEG 1: Singularity Cast (Black Hole Event Horizon bending glowing amber accretion disc behind pier)
        if (leg.id === 1) {
          const discK = wpick(LR, [['Solar Amber', 4], ['Quasar Crimson', 3], ['Blue Giant', 3]]);
          const lensK = wpick(LR, [['Tilted Ring', 4], ['Polar Jet', 3], ['Twin Halo', 3]]);
          const catchK2 = wpick(LR, [['Starlight Ray', 4], ['Comet Koi', 3], ['Void Eel', 3]]);
          T(g, 'Accretion', discK); T(g, 'Lens', lensK); T(g, 'Catch', catchK2);

          const BH = {
            'Solar Amber': {
              sky: ramp(['#050612', '#080a1c', '#0e112a', '#181838']),
              disc: ramp(['#822c0c', '#da6418', '#ffad38', '#ffe488', '#fff9e0']),
              sea: ramp(['#462a34', '#0e0e24', '#090a1c', '#060714']),
              acc: hx('#62c4ff'),
              voidC: hx('#04040e'),
            },
            'Quasar Crimson': {
              sky: ramp(['#070512', '#10091e', '#1c102e', '#2a163c']),
              disc: ramp(['#781224', '#d42c38', '#ff6e42', '#ffc66e', '#fff4d4']),
              sea: ramp(['#4a2034', '#120b24', '#0b081a', '#070512']),
              acc: hx('#ffd464'),
              voidC: hx('#05040d'),
            },
            'Blue Giant': {
              sky: ramp(['#040714', '#080e24', '#0f1838', '#18244e']),
              disc: ramp(['#184a8a', '#3692e0', '#80d8ff', '#ffe298', '#fffaf0']),
              sea: ramp(['#2c4468', '#0c122a', '#080c1e', '#050814']),
              acc: hx('#ffb048'),
              voidC: hx('#040510'),
            },
          }[discK];

          const bg = new Uint32Array(n * n), g0 = { n, d: bg };
          K.bands(g0, 0, hor, BH.sky);

          // Black hole singularity prominently dominating the open cosmic sky
          const bhX = Math.round(n * 0.68), bhY = Math.round(hor * 0.48);
          // Starfield with subtle tangential gravitational-lensing arcs around the singularity
          for (let k = 0; k < 22; k++) {
            const sx = LR.int(1, n - 2), sy = LR.int(1, hor - 2);
            const dx = sx - bhX, dy = sy - bhY, dist = Math.hypot(dx, dy);
            if (dist < 7.2) continue;
            const sc = mix(hx('#eef4ff'), BH.disc[3], LR.range(0.1, 0.55));
            put(g0, sx, sy, sc);
            if (dist < 13.5) {
              // gravitational lensing warp streak tangent to singularity
              const tx = Math.round(-dy / dist), ty = Math.round(dx / dist);
              if (sy + ty >= 0 && sy + ty < hor) put(g0, sx + tx, sy + ty, mix(sc, BH.sky[1], 0.45));
            }
          }

          // Outer warm relativistic accretion halo glow
          K.glow(g0, bhX, bhY, 13.5, BH.disc[1], 4, 0.42);
          if (lensK === 'Twin Halo') {
            for (let a = 0; a < 48; a++) {
              const ang = a * TAU / 48;
              const px = Math.round(bhX + Math.cos(ang) * 9.0), py = Math.round(bhY + Math.sin(ang) * 7.6);
              if (px >= 0 && px < n && py >= 0 && py < hor) bg[py * n + px] = mix(bg[py * n + px], BH.disc[2], 0.6);
            }
          }
          // Relativistic Polar Jet piercing vertically from the singularity
          if (lensK === 'Polar Jet') {
            for (let y = 0; y < hor; y++) {
              const dy = Math.abs(y - bhY);
              if (dy < 5) continue;
              const a = Math.max(0.25, 1 - dy / (hor * 0.9));
              bg[y * n + bhX] = mix(bg[y * n + bhX], BH.disc[4], a * 0.9);
              if (bhX - 1 >= 0) bg[y * n + bhX - 1] = mix(bg[y * n + bhX - 1], BH.disc[2], a * 0.55);
              if (bhX + 1 < n) bg[y * n + bhX + 1] = mix(bg[y * n + bhX + 1], BH.disc[2], a * 0.55);
            }
          }

          // Warped gravitationally-lensed upper & lower Einstein photon arches bending around the event horizon!
          for (let y = 0; y < hor; y++) for (let x = 0; x < n; x++) {
            const dx = (x - bhX) / 6.8, dy = (y - bhY) / 6.0;
            const r = Math.hypot(dx, dy);
            if (r >= 0.78 && r <= 1.12) {
              const vert = Math.abs(dy) / Math.max(0.01, r);
              const col = r < 0.9 ? BH.disc[4] : vert > 0.62 ? BH.disc[3] : BH.disc[2];
              bg[y * n + x] = mix(bg[y * n + x], col, 0.88);
            }
          }
          // Pitch-dark cosmic event horizon shadow sphere (deep tinted indigo-void, never #000000)
          K.ell(g0, bhX, bhY, 4.6, 4.6, () => BH.voidC);
          // Razor-bright inner photon ring around shadow edge
          for (let a = 0; a < 40; a++) {
            const ang = a * TAU / 40;
            const px = Math.round(bhX + Math.cos(ang) * 4.8), py = Math.round(bhY + Math.sin(ang) * 4.8);
            if (px >= 0 && px < n && py >= 0 && py < hor) bg[py * n + px] = a % 3 === 0 ? BH.disc[4] : BH.disc[3];
          }
          // Sweeping razor-crisp tilted front relativistic equatorial accretion disc cutting across the dark shadow!
          const tilt = -0.2, cosT = Math.cos(tilt), sinT = Math.sin(tilt);
          for (let dy = -3; dy <= 3; dy++) for (let dx = -12; dx <= 12; dx++) {
            const rx = dx * cosT - dy * sinT, ry = dx * sinT + dy * cosT;
            const d2 = (rx / 12.2) * (rx / 12.2) + (ry / 1.25) * (ry / 1.25);
            if (d2 <= 1) {
              const px = bhX + dx, py = bhY + dy;
              if (px < 0 || px >= n || py < 0 || py >= hor) continue;
              const dop = dx < 0 ? 1 : 0;
              const c = d2 < 0.3 ? BH.disc[4] : d2 < 0.68 ? (dop ? BH.disc[4] : BH.disc[3]) : (dop ? BH.disc[2] : BH.disc[1]);
              bg[py * n + px] = c;
            }
          }

          // Dark cosmic mirror-horizon sea below hor
          for (let y = hor; y < n; y++) {
            const v = (y - hor) / Math.max(1, n - hor);
            bg.fill(y === hor ? BH.sea[0] : v < 0.28 ? BH.sea[1] : v < 0.62 ? BH.sea[2] : BH.sea[3], y * n, (y + 1) * n);
          }

          // Rim-lit silhouette obsidian pier facing the blazing singularity
          const pierBuf = new Uint32Array(n * n), PL = K.layer(n);
          for (let x = pierEnd - 2; x > -2; x -= 8) {
            for (let y = deckY + 2; y < n; y++) {
              put(PL, x, y, hx('#0b0d1e'));
              put(PL, x + 1, y, x >= pierEnd - 3 ? BH.disc[1] : hx('#161a32'));
            }
          }
          for (let x = 0; x <= pierEnd; x++) {
            const rim = x > pierEnd - 5 ? BH.disc[3] : x > pierEnd - 11 ? BH.disc[2] : BH.disc[1];
            put(PL, x, deckY, rim);
            put(PL, x, deckY + 1, hx('#14182e'));
            put(PL, x, deckY + 2, hx('#0a0c1c'));
          }
          put(PL, pierEnd, deckY, BH.disc[4]);
          K.commit({ n, d: pierBuf }, PL, BH.voidC);
          const pierSp = toSparse(pierBuf);

          // Silhouette angler with blazing accretion rim-light on cap visor & eye
          const FSPR = K.spr(HATS.Cap.concat(FISHER_BODY));
          const fx = pierEnd - 13, fy = deckY - FSPR.h;
          const FCOL = { h: hx('#161a34'), H: BH.disc[3], k: BH.voidC, s: hx('#242848'), e: BH.disc[4], c: hx('#141830'), C: hx('#0b0e1e'), p: hx('#0e1226'), t: hx('#181d38'), b: BH.voidC };
          const knots = Array.from({ length: 6 }, (_, i) => ({ ph: i * TAU / 6, spd: 1.5 + (i % 2) * 0.6, rad: 6.5 + (i % 3) * 2.2 }));

          return (t, dt) => {
            const taps = g.input.taps();
            let u = frac((t + off) / Pper) * Pper;
            for (const tp of taps) {
              const cx = (side < 0 ? 1 - tp.x : tp.x) * n;
              castX = cl(Math.round(cx), pierEnd + 4, n - 4);
              if (u < 6) { off += 6 - u; u = 6; }
              splashes.push({ x: castX, y: Math.max(hor + 2, tp.y * n), born: t });
              if (splashes.length > 5) splashes.shift();
            }
            const drag = g.input.down && g.input.inside, ix = (side < 0 ? 1 - g.input.x : g.input.x) * n, iy = g.input.y * n;
            if (drag) castX = cl(Math.round(ix), pierEnd + 4, n - 4);

            d.set(bg);
            // Animated relativistic plasma knots orbiting the equatorial accretion disc!
            for (const kn of knots) {
              const ang = t * kn.spd + kn.ph;
              const rx = Math.cos(ang) * kn.rad, ry = Math.sin(ang) * 1.4;
              const dx = rx * cosT + ry * sinT, dy = -rx * sinT + ry * cosT;
              const px = Math.round(bhX + dx), py = Math.round(bhY + dy);
              // only draw front half or outside shadow sphere
              if (Math.sin(ang) > -0.25 || Math.hypot(dx, dy) > 4.4) {
                if (px >= 0 && px < n && py >= 0 && py < hor) put(g, px, py, dx < 0 ? BH.disc[4] : BH.disc[3]);
              }
            }
            // Polar jet plasma pulse climbing upward
            if (lensK === 'Polar Jet') {
              const jy = bhY - 5 - Math.round(frac(t * 0.9) * Math.max(2, bhY - 5));
              if (jy >= 0) put(g, bhX, jy, hx('#ffffff'));
            }
            // Blazing reflected accretion disc shimmer on dark cosmic horizon water
            sunPath(g, bhX, hor, BH.disc[2], t, 1.1, 0.68);
            seaGlints(d, n, hor + 1, n, BH.disc[3], t, seed, 0.14, -1);

            drawSparse(d, pierSp);
            const bite = u >= 6 && u < 8.6, lift = u >= 8.6 && u < 11.4;
            const bend = bite ? 0.56 + Math.sin(t * 9) * 0.1 : lift ? 0.36 : 0.12;
            const a0 = bite ? -0.52 : lift ? -0.65 - sm((u - 8.6) / 2.8) * 0.45 : -0.6;
            const lean = bite || lift ? 1 : 0;
            K.blit(SCR, FSPR, fx - lean, fy, ch => FCOL[String.fromCharCode(ch)]);
            commitBox(g, SCR, BH.voidC, fx - 2, fy - 2, fx + 13, deckY + 1);
            // Glowing photon rod & gravity tether line
            const pts = rodPts(fx + 10 - lean, fy + 9 - lean, a0, bend), tip = pts[pts.length - 1];
            for (const [rx, ry] of pts) put(g, Math.round(rx), Math.round(ry), BH.disc[3]);
            const lx = lift ? castX + (tip[0] - castX) * sm((u - 8.6) / 2.8) * 0.65 : castX;
            const ly = lift ? (hor + 5) + (tip[1] + 5 - (hor + 5)) * sm((u - 8.6) / 2.8) : drag ? cl(iy, hor + 2, n - 4) : hor + 5 + Math.sin(t * 1.9) * 1.2;
            line(g, Math.round(tip[0]), Math.round(tip[1]), Math.round(lx), Math.round(ly), (px, py) => {
              if (px >= 0 && px < n && py >= 0 && py < n) d[py * n + px] = mix(d[py * n + px], BH.disc[4], 0.78);
            });
            // Orbiting gravitational lensing ring around the float
            const ripR = 2.2 + frac(t * 0.85) * 4.5;
            for (let k = 0; k < 10; k++) {
              const ang = k * TAU / 10 + t;
              const rx = Math.round(castX + Math.cos(ang) * ripR), ry = Math.round(hor + 6 + Math.sin(ang) * ripR * 0.32);
              if (ry > hor && ry < n) put(g, rx, ry, k & 1 ? BH.disc[3] : BH.disc[2]);
            }
            // Luminous cosmic catch
            const cx = Math.round(lx), cy = Math.round(ly);
            if (lift) {
              K.glow(g, cx, cy + 1, 5, BH.disc[2], 2, 0.45);
              if (catchK2 === 'Starlight Ray') {
                put(g, cx, cy, BH.disc[4]); put(g, cx - 2, cy + 1, BH.acc); put(g, cx - 1, cy + 1, BH.disc[4]); put(g, cx, cy + 1, hx('#ffffff')); put(g, cx + 1, cy + 1, BH.disc[4]); put(g, cx + 2, cy + 1, BH.acc);
                put(g, cx, cy + 2, BH.disc[3]); put(g, cx, cy + 3, BH.disc[2]);
              } else if (catchK2 === 'Void Eel') {
                for (let k = 0; k < 5; k++) put(g, cx + Math.round(Math.sin(t * 10 + k * 1.1)), cy + k, k === 0 ? hx('#ffffff') : k & 1 ? BH.acc : BH.disc[3]);
              } else {
                put(g, cx, cy, hx('#ffffff')); put(g, cx - 1, cy + 1, BH.disc[4]); put(g, cx, cy + 1, BH.disc[3]); put(g, cx + 1, cy + 1, BH.disc[4]);
                put(g, cx, cy + 2, BH.disc[2]); put(g, cx - 1, cy + 3, BH.acc); put(g, cx + 1, cy + 3, BH.acc);
              }
            } else {
              K.glow(g, cx, cy, 3.5, BH.disc[2], 2, 0.5);
              put(g, cx, cy - 1, BH.disc[4]); put(g, cx, cy, BH.acc);
            }
            // Gravitational lensing tap shockwaves & drag stardust vortex
            for (const sp of splashes) {
              const age = t - sp.born; if (age > 2.0) continue;
              const r = 1.2 + age * 6.2;
              for (let k = 0; k < 12; k++) {
                const ang = k * TAU / 12 + age * 1.4;
                put(g, Math.round(sp.x + Math.cos(ang) * r), Math.round(sp.y + Math.sin(ang) * r * 0.42), k & 1 ? BH.disc[4] : BH.acc);
              }
            }
            if (drag) {
              for (let k = 0; k < 4; k++) {
                const ang = t * 5 + k * TAU / 4;
                put(g, Math.round(castX + Math.cos(ang) * 3), Math.round(ly + Math.sin(ang) * 2), BH.disc[4]);
              }
            }
            flipIfSide();
          };
        }

        // ---- LEG 2: Helios Pier (Solarpunk Sky-Spire: white ceramic-alloy curves, teal energy glass & floating solar sails)
        {
          const skyK2 = wpick(LR, [['Zenith Azure', 4], ['Golden Sol', 3], ['Prism Dawn', 3]]);
          const sailK = wpick(LR, [['Solar Kites', 4], ['Ring Turbines', 3], ['Aero-Wings', 3]]);
          const glassK = wpick(LR, [['Teal Energy', 4], ['Emerald Glass', 3], ['Aqua Plasma', 3]]);
          T(g, 'Sky', skyK2); T(g, 'Sails', sailK); T(g, 'Energy', glassK);

          const HS = {
            'Zenith Azure': { sky: ramp(['#2066bc', '#3c90d8', '#6cbce8', '#a8def2', '#dcf4f8']), sea: ramp(['#ccf2f6', '#247cb6', '#1c649e', '#144c84']), sun: hx('#fff4ba') },
            'Golden Sol': { sky: ramp(['#346cb2', '#6494c4', '#a4bacd', '#e4d8b6', '#fce8b6']), sea: ramp(['#faecc6', '#287aa4', '#1e628c', '#164a72']), sun: hx('#ffe894') },
            'Prism Dawn': { sky: ramp(['#3a489a', '#6864b6', '#a286c8', '#dcacb8', '#fad2b2']), sea: ramp(['#f6dac8', '#385a96', '#28467e', '#1c3266']), sun: hx('#ffe0a8') },
          }[skyK2];
          const EG = {
            'Teal Energy': ramp(['#106c76', '#1eb8ba', '#5cf0e4', '#d8fff8']),
            'Emerald Glass': ramp(['#126c52', '#22b882', '#64f0ae', '#dcffec']),
            'Aqua Plasma': ramp(['#14588c', '#2aa4e4', '#72e4ff', '#e0faff']),
          }[glassK];
          const cer = ramp(['#748ba2', '#acc0d2', '#d8e6ee', '#f2f8fa', '#ffffff']);
          const ink = hx('#142840'), gold = hx('#f4c23e'), leaf = hx('#28a664');

          const bg = new Uint32Array(n * n), g0 = { n, d: bg };
          K.bands(g0, 0, hor, HS.sky);
          // Radiant high sun glow cleanly positioned in open upper sky
          const sx0 = Math.round(n * 0.14), sy0 = Math.round(hor * 0.22);
          K.glow(g0, sx0, sy0, 8, HS.sun, 3, 0.34);
          K.ell(g0, sx0, sy0, 1.9, 1.9, () => HS.sun);
          put(g0, sx0, sy0, hx('#ffffff'));

          // Gleaming White Ceramic-Alloy Solarpunk Sky-Spire on the horizon!
          const spX = Math.round(n * 0.78);
          // Sweeping graceful tapered white ceramic arch tower
          for (let y = 2; y < hor; y++) {
            const v = (y - 2) / Math.max(1, hor - 2);
            const hw = Math.max(1, Math.round(1 + v * v * 5.2));
            for (let dx = -hw; dx <= hw; dx++) {
              const px = spX + dx; if (px < 0 || px >= n) continue;
              let c = dx === -hw ? cer[4] : dx < 0 ? cer[3] : dx === hw ? cer[0] : cer[1];
              // glowing teal energy-glass vertical core & curved deck bands
              if (Math.abs(dx) <= Math.max(0, (hw >> 1) - 1) && y > 4) c = (y % 3 === 0) ? EG[3] : EG[2];
              if (y === Math.round(hor * 0.62) || y === Math.round(hor * 0.82)) c = dx < 0 ? cer[4] : leaf;
              bg[y * n + px] = c;
            }
          }
          // Golden solar crown antenna
          put(g0, spX, 1, gold); put(g0, spX, 2, hx('#ffffff'));
          // Secondary sleek curved satellite spire beside it
          const sp2 = Math.round(n * 0.56);
          for (let y = Math.round(hor * 0.42); y < hor; y++) {
            const v = (y - hor * 0.42) / Math.max(1, hor * 0.58);
            const hw = Math.max(1, Math.round(0.8 + v * 2.4));
            for (let dx = -hw; dx <= hw; dx++) bg[y * n + sp2 + dx] = dx === -hw ? cer[4] : dx === 0 ? EG[2] : cer[1];
          }
          // Sunlit azure-teal energy basin below horizon
          for (let y = hor; y < n; y++) {
            const v = (y - hor) / Math.max(1, n - hor);
            bg.fill(y === hor ? HS.sea[0] : v < 0.25 ? HS.sea[1] : v < 0.6 ? HS.sea[2] : HS.sea[3], y * n, (y + 1) * n);
          }

          // Cantilevered white ceramic-alloy sky-pier with parabolic support arch & glowing teal energy-glass conduit!
          const pierBuf = new Uint32Array(n * n), PL = K.layer(n);
          // Sweeping white ceramic parabolic arch under deck
          for (let x = 0; x <= pierEnd - 2; x++) {
            const u = x / Math.max(1, pierEnd - 2);
            const ay = Math.round(deckY + 3 + (1 - u * u) * (n - deckY - 5));
            for (let y = deckY + 2; y <= Math.min(n - 1, ay + 1); y++) {
              if (y >= ay - 1) put(PL, x, y, y === ay - 1 ? cer[3] : cer[1]);
            }
          }
          // Sleek aerodynamic white ceramic deck with inlaid glowing energy glass strip
          for (let x = 0; x <= pierEnd; x++) {
            put(PL, x, deckY, cer[4]);
            put(PL, x, deckY + 1, x < pierEnd - 1 ? EG[2] : EG[3]);
            put(PL, x, deckY + 2, cer[1]);
          }
          // Curved ceramic-and-gold beacon fin at pier tip
          put(PL, pierEnd + 1, deckY, cer[4]); put(PL, pierEnd + 1, deckY + 1, EG[3]);
          put(PL, pierEnd - 1, deckY - 1, cer[3]); put(PL, pierEnd - 1, deckY - 2, gold);
          K.commit({ n, d: pierBuf }, PL, ink);
          const pierSp = toSparse(pierBuf);

          // Solarpunk aero-visor angler
          const FSPR = K.spr(HATS.Cap.concat(FISHER_BODY));
          const fx = pierEnd - 13, fy = deckY - FSPR.h;
          const FCOL = { h: EG[1], H: EG[3], k: ink, s: hx('#f0d4bc'), e: ink, c: cer[4], C: cer[2], p: hx('#1e3a58'), t: cer[2], b: EG[1] };
          const sails = Array.from({ length: 3 }, (_, i) => ({
            x: LR.range(6, n - 5), y: Math.round(hor * (0.22 + i * 0.2)),
            sp: LR.range(1.2, 2.2) * (i & 1 ? -1 : 1), ph: i * 2.1,
          }));

          return (t, dt) => {
            const taps = g.input.taps();
            let u = frac((t + off) / Pper) * Pper;
            for (const tp of taps) {
              const cx = (side < 0 ? 1 - tp.x : tp.x) * n;
              castX = cl(Math.round(cx), pierEnd + 4, n - 4);
              if (u < 6) { off += 6 - u; u = 6; }
              splashes.push({ x: castX, y: Math.max(hor + 2, tp.y * n), born: t });
              if (splashes.length > 5) splashes.shift();
            }
            const drag = g.input.down && g.input.inside, ix = (side < 0 ? 1 - g.input.x : g.input.x) * n, iy = g.input.y * n;
            if (drag) castX = cl(Math.round(ix), pierEnd + 4, n - 4);

            d.set(bg);

            // Animated Floating Solar Sails / Ring Turbines / Aero-Wings!
            if (sailK === 'Solar Kites') {
              for (const sl of sails) {
                const kx = Math.round(((sl.x + t * sl.sp) % (n + 6) + (n + 6)) % (n + 6) - 3);
                const ky = Math.round(sl.y + Math.sin(t * 1.8 + sl.ph) * 1.5);
                if (kx < 1 || kx >= n - 1 || ky < 2 || ky >= hor - 2) continue;
                const glint = Math.sin(t * 3 + sl.ph) > 0.65;
                put(g, kx, ky - 2, cer[4]);
                put(g, kx - 1, ky - 1, cer[4]); put(g, kx, ky - 1, glint ? hx('#ffffff') : gold); put(g, kx + 1, ky - 1, cer[2]);
                put(g, kx - 1, ky, EG[2]); put(g, kx, ky, EG[3]); put(g, kx + 1, ky, cer[1]);
                put(g, kx, ky + 1, gold);
              }
            } else if (sailK === 'Ring Turbines') {
              for (let k = 0; k < 2; k++) {
                const tx = k === 0 ? Math.round(n * 0.44) : Math.round(n * 0.88);
                const ty = Math.round(hor * (k === 0 ? 0.34 : 0.28) + Math.sin(t * 1.6 + k * 2) * 1.2);
                const rad = k === 0 ? 3.2 : 2.3;
                for (let j = 0; j < 10; j++) {
                  const ang = j * TAU / 10 + t * (k ? -2.2 : 1.8);
                  put(g, Math.round(tx + Math.cos(ang) * rad), Math.round(ty + Math.sin(ang) * rad), j % 2 === 0 ? cer[4] : EG[3]);
                }
                put(g, tx, ty, gold);
              }
            } else {
              // Aero-Wings: sleek curved white-ceramic solar gliders with teal ion trails
              for (const sl of sails) {
                const gx = Math.round(((sl.x + t * sl.sp * 1.6) % (n + 8) + (n + 8)) % (n + 8) - 4);
                const gy = Math.round(sl.y + Math.sin(t * 1.4 + sl.ph) * 1.2);
                const gdir = sl.sp > 0 ? 1 : -1;
                if (gx >= 2 && gx < n - 2 && gy >= 1 && gy < hor - 1) {
                  put(g, gx, gy, cer[4]); put(g, gx - gdir, gy - 1, cer[4]); put(g, gx - gdir, gy + 1, cer[2]);
                  put(g, gx + gdir, gy, gold); put(g, gx - gdir * 2, gy, EG[3]);
                }
              }
            }

            // Sunlit energy-basin shimmer & spire teal reflection
            seaGlints(d, n, hor + 1, n, HS.sun, t, seed, 0.22, 1);
            sunPath(g, spX, hor, EG[2], t, 0.75, 0.52);

            drawSparse(d, pierSp);
            // Animated energy pulse gliding along the pier's embedded teal glass conduit!
            const pulseX = ((t * (drag ? 26 : 14)) | 0) % Math.max(2, pierEnd);
            put(g, pulseX, deckY + 1, hx('#ffffff'));
            if (pulseX > 0) put(g, pulseX - 1, deckY + 1, EG[3]);

            const bite = u >= 6 && u < 8.6, lift = u >= 8.6 && u < 11.4;
            const bend = bite ? 0.55 + Math.sin(t * 9) * 0.1 : lift ? 0.35 : 0.12;
            const a0 = bite ? -0.52 : lift ? -0.65 - sm((u - 8.6) / 2.8) * 0.45 : -0.62;
            const lean = bite || lift ? 1 : 0;
            K.blit(SCR, FSPR, fx - lean, fy, ch => FCOL[String.fromCharCode(ch)]);
            commitBox(g, SCR, ink, fx - 2, fy - 2, fx + 13, deckY + 1);

            // Gleaming alloy-and-energy fishing rod + luminous teal line
            const pts = rodPts(fx + 10 - lean, fy + 9 - lean, a0, bend), tip = pts[pts.length - 1];
            for (const [rx, ry] of pts) put(g, Math.round(rx), Math.round(ry), cer[4]);
            const lx = lift ? castX + (tip[0] - castX) * sm((u - 8.6) / 2.8) * 0.6 : castX;
            const ly = lift ? (hor + 5) + (tip[1] + 5 - (hor + 5)) * sm((u - 8.6) / 2.8) : drag ? cl(iy, hor + 2, n - 4) : hor + 5 + Math.sin(t * 1.8) * 1.1;
            line(g, Math.round(tip[0]), Math.round(tip[1]), Math.round(lx), Math.round(ly), (px, py) => put(g, px, py, EG[3]));

            // Concentric harmonic teal-and-gold surface ripples
            const ripR = 2 + frac(t * 0.9) * 4.5;
            for (let dx = -Math.ceil(ripR); dx <= Math.ceil(ripR); dx++) {
              const k = dx / ripR; if (Math.abs(k) > 1) continue;
              const ry = Math.round(hor + 6 + Math.sqrt(1 - k * k) * ripR * 0.26);
              if (Math.abs(k) > 0.48 && ry < n) put(g, Math.round(castX + dx), ry, EG[3]);
            }

            // Gleaming holographic crystal-gold & teal cyber-fish catch
            const cx = Math.round(lx), cy = Math.round(ly);
            if (lift) {
              const flick = ((t * 8) | 0) & 1;
              const holoMap = { b: EG[2], B: EG[1], s: gold, e: hx('#ffffff'), t: EG[3] };
              K.blit(SCR, FISH, cx - 1, cy, ch => holoMap[String.fromCharCode(ch)] || 0, flick === 1);
              commitBox(g, SCR, ink, cx - 3, cy - 2, cx + 5, cy + 11);
            } else {
              put(g, cx, cy - 1, gold); put(g, cx, cy, EG[3]);
            }

            // Harmonic energy splash rings on tap + solar-glint cursor on drag
            for (const sp of splashes) {
              const age = t - sp.born; if (age > 2.0) continue;
              const r = 1 + age * 6;
              for (let k = 0; k < 10; k++) put(g, Math.round(sp.x + Math.cos(k * TAU / 10) * r), Math.round(sp.y + Math.sin(k * TAU / 10) * r * 0.38), k & 1 ? gold : EG[3]);
            }
            if (drag) { put(g, castX, Math.round(ly), hx('#ffffff')); put(g, castX - 1, Math.round(ly) + 1, EG[3]); put(g, castX + 1, Math.round(ly) + 1, gold); }
            flipIfSide();
          };
        }
      }

      // ------------------------------------------------ STANDARD EDITION (Pier Fishing)
      const rf = rareOf(g, 'Pier Fishing', 'Golden Bobber', 'Harbour Seal');
      T(g, 'Rare Find', rf.label);
      const E = extraOf(g, 'Pier Fishing');
      const gearK = g.home ? 'Classic' : wpick(E, [['Classic', 24], ['Tackle Box', 20], ['Life Buoy', 20], ['Thermos', 18], ['Rope Coil', 18]]);
      const farHorK = g.home ? 'Open Sea' : wpick(E, [['Open Sea', 24], ['Lighthouse', 20], ['Passing Sloop', 20], ['Sea Buoy', 18], ['Far Island', 18]]);
      T(g, 'Time', timeK); T(g, 'Pier', pierK); T(g, 'Companion', compK); T(g, 'Catch', catchK);
      T(g, 'Pier Gear', gearK); T(g, 'Horizon', farHorK);
      const C = PF_TIME[timeK], key = C.key, amb = C.amb, sunset = timeK === 'Sunset', night = !!C.night;
      const ink = mix(hx('#140f24'), amb, 0.35), side = sideStd;
      const hor = Math.round(n * (g.home ? 0.5 : R.range(0.46, 0.53))), deckY = Math.round(n * 0.66), waterY = Math.round(n * 0.9);
      const pierEnd = Math.round(n * (g.home ? 0.5 : R.range(0.47, 0.53)));

      const bg = new Uint32Array(n * n), g0 = { n, d: bg };
      K.bands(g0, 0, hor, C.sky);
      const sunX = Math.round(n * (g.home ? 0.74 : R.range(0.66, 0.84))), sunY = C.sunY ? Math.round(n * C.sunY) : hor - 2;
      if (C.sun) {
        K.glow(g0, sunX, sunY, sunset ? 16 : 12, C.sun[0], 4, 0.55);
        K.ell(g0, sunX, sunY, 3.3, 3.3, (x, y, nx, ny) => (y >= hor ? 0 : ny < -0.2 && nx < 0.2 ? C.sun[2] : C.sun[1]));
      } else if (night) {
        for (let k = 0; k < 12; k++) put(g0, R.int(1, n - 2), R.int(1, hor - 2), mix(hx('#eef4ff'), C.sky[0], R.range(0.15, 0.5)));
        K.glow(g0, sunX, Math.round(n * 0.18), 7, hx('#5068a4'), 3, 0.35);
        K.ell(g0, sunX, Math.round(n * 0.18), 2.8, 2.8, () => hx('#eef4ff'));
        K.ell(g0, sunX + 1.2, Math.round(n * 0.18) - 0.5, 2.3, 2.3, () => C.sky[1]);
      } else {
        K.glow(g0, sunX, Math.round(n * 0.2), 10, mix(C.sky[4], hx('#ffffff'), 0.35), 3, 0.38);
      }
      const clouds = Array.from({ length: timeK === 'Grey' || timeK === 'Rain' ? 4 : R.int(1, 3) }, () => {
        const w = R.range(7, 11);
        return { x: R.range(0, n * 1.5), y: R.range(0.06, 0.28) * n, w, sp: R.range(0.2, 0.5), pts: makeCloud(w, C.cloud) };
      });
      for (let y = hor; y < n; y++) {
        const v = (y - hor) / (n - hor);
        bg.fill(y === hor ? C.sea[0] : v < 0.15 ? C.sea[1] : v < 0.4 ? C.sea[2] : v < 0.7 ? C.sea[3] : C.sea[4], y * n, (y + 1) * n);
      }
      // Extra shown-only Horizon landmark baked into bg
      if (farHorK === 'Lighthouse') {
        const lx0 = Math.round(n * 0.86);
        for (let r = 0; r < 6; r++) { put(g0, lx0, hor - 1 - r, (r & 1) ? hx('#d44238') : hx('#f6f2e8')); put(g0, lx0 + 1, hor - 1 - r, (r & 1) ? hx('#a8322a') : hx('#dce2ea')); }
        put(g0, lx0, hor - 7, hx('#ffe884')); put(g0, lx0 + 1, hor - 7, hx('#fff8d4'));
      } else if (farHorK === 'Passing Sloop') {
        const sx0 = Math.round(n * 0.76);
        for (let r = 0; r < 4; r++) for (let q = 0; q <= (r >> 1); q++) put(g0, sx0 + q, hor - 2 - r, hx('#f6f4ec'));
        rect(g0, sx0 - 1, hor - 1, 4, 1, mix(hx('#7c3a32'), amb, 0.3));
      } else if (farHorK === 'Sea Buoy') {
        const bx0 = Math.round(n * 0.84), by0 = hor + 3;
        put(g0, bx0, by0 - 2, hx('#ffe672')); put(g0, bx0, by0 - 1, hx('#e04234')); put(g0, bx0 - 1, by0, hx('#e04234')); put(g0, bx0, by0, hx('#b02820'));
      } else if (farHorK === 'Far Island') {
        const ic = mix(C.sky[3], amb, 0.35), ix0 = Math.round(n * 0.78);
        for (let dx = -6; dx <= 6; dx++) {
          const hh = Math.max(1, Math.round(3 * (1 - Math.abs(dx) / 6.5)));
          for (let q = 0; q < hh; q++) put(g0, ix0 + dx, hor - 1 - q, ic);
        }
      }

      // Pier structure (Timber, Lantern Post, Pier Hut, Stone Jetty) — cleaner, crisp thumbnail silhouette!
      const P5 = lit5(mix(hx(pierK === 'Stone Jetty' ? '#8c909c' : '#9a7450'), amb, 0.1), key, amb).map(c => (sunset || night ? mix(c, amb, 0.28) : c));
      const pierBuf = new Uint32Array(n * n), PL = K.layer(n);
      const piles = [];
      if (pierK === 'Stone Jetty') {
        for (let y = deckY; y < n; y++) for (let x = 0; x <= pierEnd; x++) {
          const bRow = ((y - deckY) / 3) | 0, bOff = (bRow & 1) * 4;
          let c = y === deckY ? P5[4] : y >= waterY ? mix(P5[1], C.sea[4], 0.45) : ((y - deckY) % 3 === 0 || (x + bOff) % 6 === 0) ? P5[1] : P5[2];
          put(PL, x, y, c);
        }
        // iron mooring bollard
        rect(PL, 2, deckY - 3, 3, 3, mix(hx('#384050'), amb, 0.2));
      } else {
        for (let x = pierEnd - 2; x > -4; x -= 8) piles.push(x);
        for (const px of piles) for (let y = deckY + 3; y < n; y++) for (let q = 0; q < 2; q++) {
          let c = q ? P5[1] : P5[2];
          if (y >= waterY) c = mix(c, C.sea[4], 0.45); else if (y >= waterY - 2) c = mix(hx('#3e5a3a'), amb, 0.3);
          put(PL, px + q, y, c);
        }
        // clean single horizontal cross-beam (less noisy than dense diagonal X braces!)
        for (let x = 0; x < pierEnd - 1; x++) put(PL, x, deckY + 6, P5[1]);
        for (let x = -1; x <= pierEnd; x++) { put(PL, x, deckY, P5[4]); put(PL, x, deckY + 1, x % 4 === 0 ? P5[1] : P5[3]); put(PL, x, deckY + 2, P5[1]); }
      }
      // Pier Hut shelter framing the left back edge
      if (pierK === 'Pier Hut') {
        const H5 = lit5(hx('#587898'), key, amb).map(c => (sunset || night ? mix(c, amb, 0.35) : c));
        const R5 = lit5(hx('#b84a3c'), key, amb).map(c => (sunset || night ? mix(c, amb, 0.35) : c));
        rect(PL, 0, deckY - 14, 6, 14, H5[2]);
        for (let y = deckY - 14; y < deckY; y += 2) rect(PL, 0, y, 6, 1, H5[1]);
        rect(PL, 0, deckY - 16, 8, 2, R5[2]); rect(PL, 0, deckY - 17, 6, 1, R5[3]);
        rect(PL, 2, deckY - 11, 2, 3, night ? hx('#ffd470') : mix(hx('#a8c8dc'), key, 0.25));
      }
      K.commit({ n, d: pierBuf }, PL, ink);
      const pierSp = toSparse(pierBuf);

      // Rail or Lantern Post behind fisher
      const railBuf = new Uint32Array(n * n), RL = K.layer(n), railTop = deckY - 8;
      if (pierK !== 'Stone Jetty') {
        for (let x = pierEnd - 1; x > -4; x -= 7) for (let y = railTop; y < deckY; y++) put(RL, x, y, P5[2]);
        for (let x = -1; x < pierEnd; x++) { put(RL, x, railTop, P5[4]); put(RL, x, railTop + 4, P5[3]); }
      }
      const hasLamp = pierK === 'Lantern Post' || night;
      const lampX = pierEnd, lampY = deckY - 17;
      if (hasLamp) {
        const I5 = lit5(hx('#384054'), key, amb);
        for (let y = lampY; y < deckY; y++) put(RL, lampX - 1, y, I5[2]);
        for (let x = lampX - 1; x <= lampX + 2; x++) put(RL, x, lampY, I5[3]);
        put(RL, lampX + 2, lampY + 1, I5[2]);
      }
      K.commit({ n, d: railBuf }, RL, ink);
      const railSp = toSparse(railBuf);

      // Fisher + Bucket + Companion sprites
      const coat = lit5(hx(COATS[coatK]), key, amb), skin = lit5(hx('#e8b08c'), key, amb), trou = lit5(hx('#4a4e62'), key, amb), bootC = lit5(hx('#2c3a2e'), key, amb);
      const hatC = lit5(hx(hatK === 'Sou' ? '#f2c23a' : R.pick(['#d8483a', '#3a78d0', '#2e8a5e', '#e8e2d2'])), key, amb);
      const hatB = lit5(hx(hatK === 'Bobble' ? '#f2eee4' : hatK === 'Sou' ? '#e0aa2a' : '#2a2e3e'), key, amb);
      const dark = c => (sunset ? mix(c, amb, 0.36) : night ? mix(c, amb, 0.25) : c);
      const FCOL = { h: dark(hatC[2]), H: dark(hatB[3]), k: dark(mix(hx('#5a3a2a'), amb, 0.2)), s: dark(skin[2]), e: hx('#2a1e24'), c: dark(coat[2]), C: dark(coat[1]), p: dark(trou[2]), t: dark(P5[3]), b: dark(bootC[2]) };
      const FSPR = K.spr(HATS[hatK].concat(FISHER_BODY));
      const fx = pierEnd - 14, fy = deckY - FSPR.h;
      const compX = fx - 7, bucketX = Math.max(1, fx - (compK === 'None' ? 6 : 13));
      const bk = lit5(hx(R.pick(['#3a78d0', '#d8483a', '#e8e2d2'])), key, amb).map(dark);
      const FISHC = {
        Mackerel: { b: '#2e7a7a', B: '#1c3a4a', s: '#d8e2ea' },
        Bass: { b: '#6a7a8a', B: '#4a5868', s: '#e6eaee' },
        'Red Snapper': { b: '#d84e3e', B: '#942c24', s: '#f6d8cc' },
        Octopus: { b: '#a85296', B: '#6c2c66', s: '#e4a4d4' },
        Treasure: { b: '#d89c32', B: '#8c5a1a', s: '#ffe888' },
      }[catchK];
      const fishMap = { b: hx(FISHC.b), B: hx(FISHC.B), s: hx(FISHC.s), e: hx('#14161e'), t: hx(FISHC.b) };
      const bootMap = { b: hx('#5a3e2a'), s: hx('#2a2018') };
      const Pper = g.home ? 16 : R.range(13.5, 17);
      let off = g.home ? 4 : R.range(0, Pper);
      let castX = Math.round(n * (g.home ? 0.8 : R.range(0.74, 0.86)));
      const floatY = deckY + R.int(2, 4);
      const fc = lit5(hx('#e8402e'), key, amb), fw = mix(hx('#f6f2e8'), key, 0.2);
      const lineC = sunset || night ? mix(hx('#ffe8c8'), key, 0.3) : timeK === 'Grey' ? hx('#f4f4f2') : mix(hx('#ffffff'), key, 0.3);
      const rodC = mix(hx('#2a2a38'), amb, 0.2), cork = dark(lit5(hx('#c89a5a'), key, amb)[3]);
      const splashC = mix(hx('#ffffff'), key, 0.2);
      const dmapDog = compK === 'Terrier' || compK === 'Collie' ? { b: dark(lit5(hx(compK === 'Terrier' ? '#c89a62' : '#3a3036'), key, amb)[2]), w: dark(lit5(hx('#f2eee4'), key, amb)[3]), e: hx('#14121a'), n: hx('#14121a') } : null;
      const dmapCat = compK === 'Pier Cat' ? { b: dark(lit5(hx('#de7e38'), key, amb)[2]), w: dark(lit5(hx('#f4eadc'), key, amb)[3]), e: hx('#14121a') } : null;
      const gullC = compK === 'Gull Pal' ? gullCols(key, amb, false) : null;
      const tapsfx = [];

      // Pre-bake static bucket sprite!
      const bktBuf = new Uint32Array(n * n), BKL = K.layer(n);
      const by = deckY - 5;
      for (let r = 0; r < 5; r++) for (let q = 0; q < 5; q++) put(BKL, bucketX + q + (r > 3 && q === 0 ? 1 : 0), by + r, r === 0 ? bk[4] : q === 0 ? bk[3] : q === 4 ? bk[1] : bk[2]);
      put(BKL, bucketX + 1, by - 1, mix(hx(FISHC.b), amb, 0.2)); put(BKL, bucketX + 2, by - 2, mix(hx(FISHC.b), amb, 0.2)); put(BKL, bucketX + 3, by - 1, mix(hx(FISHC.b), amb, 0.2));
      K.commit({ n, d: bktBuf }, BKL, ink);
      // Extra shown-only Pier Gear added to pier buffer
      if (gearK === 'Tackle Box') {
        const gx0 = Math.max(1, pierEnd - 4), gy0 = deckY - 3;
        rect(BKL, gx0, gy0, 4, 3, hx('#c83834')); rect(BKL, gx0, gy0, 4, 1, hx('#f06858')); put(BKL, gx0 + 1, gy0 - 1, hx('#d8d4cc')); put(BKL, gx0 + 2, gy0 - 1, hx('#d8d4cc'));
        K.commit({ n, d: bktBuf }, BKL, ink);
      } else if (gearK === 'Life Buoy') {
        const gx0 = Math.max(3, pierEnd - 3), gy0 = deckY - 4;
        for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
          const dd = Math.hypot(dx, dy);
          if (dd >= 1.1 && dd <= 2.2) put(BKL, gx0 + dx, gy0 + dy, (Math.abs(dx) === 2 || Math.abs(dy) === 2) ? hx('#e84234') : hx('#f8f4ec'));
        }
        K.commit({ n, d: bktBuf }, BKL, ink);
      } else if (gearK === 'Thermos') {
        const gx0 = Math.max(2, pierEnd - 3), gy0 = deckY - 4;
        rect(BKL, gx0, gy0, 2, 4, hx('#2c8c78')); put(BKL, gx0, gy0 - 1, hx('#dce4ec')); put(BKL, gx0 + 1, gy0 - 1, hx('#a8b4c4'));
        K.commit({ n, d: bktBuf }, BKL, ink);
      } else if (gearK === 'Rope Coil') {
        const gx0 = Math.max(2, pierEnd - 4), gy0 = deckY - 2;
        for (let dx = 0; dx < 4; dx++) { put(BKL, gx0 + dx, gy0, (dx & 1) ? hx('#dec48c') : hx('#ae8c56')); put(BKL, gx0 + dx, gy0 + 1, (dx & 1) ? hx('#ae8c56') : hx('#dec48c')); }
        K.commit({ n, d: bktBuf }, BKL, ink);
      }
      const bktSp = toSparse(bktBuf);

      return (t, dt) => {
        let u = frac((t + off) / Pper) * Pper;
        const taps = g.input.taps();
        for (const tp of taps) {
          const cx = (side < 0 ? 1 - tp.x : tp.x) * n;
          castX = cl(Math.round(cx), pierEnd + 4, n - 4);
          if (u < 7) { off += 7 - u; u = 7; }
          tapsfx.push({ x: castX, y: floatY + 1, born: t });
          if (tapsfx.length > 5) tapsfx.shift();
        }
        const drag = g.input.down && g.input.inside, ix = (side < 0 ? 1 - g.input.x : g.input.x) * n;
        if (drag) castX = cl(Math.round(ix), pierEnd + 4, n - 4);

        const ci = Math.floor((t + off) / Pper), isBoot = K.hash(ci, 3, seed) < 0.14 && !g.home;
        d.set(bg);
        for (const c of clouds) {
          const span = n + 3 * c.w, cx = ((c.x + t * c.sp) % span + span) % span - 1.5 * c.w;
          blitCloud(d, n, c.pts, cx, c.y, hor);
        }
        seaGlints(d, n, hor, n, key, t, seed, 0.22, 1);
        if (C.sun) sunPath(g, sunX, hor, C.sun[1], t, 1.1, 0.78);
        if (night) sunPath(g, sunX, hor, hx('#c4d4ff'), t, 0.7, 0.45);
        if (C.mist) for (let y = hor; y < hor + 3; y++) for (let x = 0; x < n; x++) if (K.hash((x + ((t * 1.2) | 0)) >> 2, y, seed) < 0.55 - (y - hor) * 0.14) d[y * n + x] = mix(d[y * n + x], C.mist, 0.35);

        // catch cycle
        let floatOn = true, fDy = Math.round(Math.sin(t * 1.6) * 0.6), bend = 0.08 + Math.sin(t * 1.1) * 0.03 + (drag ? 0.16 : 0);
        let a0 = -0.62, lean = 0, caught = null, taut = drag, ripple = drag ? frac(t * 1.8) : -1;
        if ((u > 5 && u < 5.3) || (u > 6.1 && u < 6.35)) { fDy = 1; ripple = 0.3; bend = 0.16; }
        else if (u >= 7 && u < 9.6) { floatOn = false; taut = true; bend = 0.55 + Math.sin(t * 9) * 0.1; lean = 1; a0 = -0.5; ripple = frac(t * 1.3); }
        else if (u >= 9.6 && u < 12) { const a = sm((u - 9.6) / 2.4); taut = true; lean = 1; bend = 0.4 - a * 0.25; a0 = -0.6 - a * 0.45; caught = a; }
        else if (u >= 12 && u < 13.2) { caught = 2 + (u - 12) / 1.2; a0 = -1.05 + (u - 12) * 0.2; lean = 0; bend = 0.15; }
        else if (u >= 13.2 && u < 14.2) { floatOn = false; a0 = -1.1 + (u - 13.2) * 0.5; bend = 0.1; }
        const hx0 = fx + 10 - lean, hy0 = fy + 9 - lean;
        const pts = rodPts(hx0, hy0, a0, bend), tip = pts[pts.length - 1];
        let endX = castX, endY = floatY + fDy, flying = false;
        if (u >= 13.2 && u < 14.2) { const a = (u - 13.2); endX = tip[0] + (castX - tip[0]) * a; endY = tip[1] + (floatY - tip[1]) * a - Math.sin(a * Math.PI) * 6; flying = true; floatOn = true; }

        const rings = (cx, cy, a) => {
          const rx = 1 + a * 5, ry = Math.max(1, rx * 0.25);
          const ci0 = cl(Math.round(cy), 0, n - 1) * n + cl(Math.round(cx), 0, n - 1);
          const c = mix(d[ci0], lineC, 0.65 - a * 0.5);
          for (let q = -Math.ceil(rx); q <= Math.ceil(rx); q++) {
            const k = q / rx; if (Math.abs(k) > 1) continue;
            const yy = Math.round(cy + 1 + Math.sqrt(1 - k * k) * ry * 0.6);
            if (Math.abs(k) > 0.45) put(g, Math.round(cx + q), yy, c);
          }
        };
        if (ripple >= 0) rings(castX, floatY + 1, ripple);
        if (u >= 14.2 && u < 15.4) rings(castX, floatY + 1, (u - 14.2) / 1.2);
        for (const sf of tapsfx) { const age = t - sf.born; if (age < 1.8) rings(sf.x, sf.y, age / 1.8); }

        drawSparse(d, pierSp);
        drawSparse(d, railSp);
        if (hasLamp) {
          K.glow(g, lampX + 2, lampY + 2, night ? 10 : 6, hx('#ffbe58'), 3, night ? 0.55 : 0.3);
          put(g, lampX + 2, lampY + 2, hx('#fff4c4'));
        }
        // pile water foam
        for (const px of piles) {
          const yy = waterY + (Math.sin(t * 1.5 + px) > 0 ? 0 : 1);
          if (px - 1 >= 0 && yy < n) d[yy * n + px - 1] = mix(d[yy * n + px - 1], splashC, 0.65);
          if (px + 2 < n && yy < n) d[yy * n + px + 2] = mix(d[yy * n + px + 2], splashC, 0.65);
        }
        drawSparse(d, bktSp);

        // companion (Terrier, Collie, Pier Cat, or Gull Pal)
        if (dmapDog) {
          const dy = deckY - DOG.h, wag = caught !== null ? ((t * 10) | 0) & 1 : ((t * 2.5) | 0) & 1;
          K.blit(SCR, DOG, compX, dy - (caught !== null && caught < 1 && ((t * 6) | 0) & 1 ? 1 : 0), dmapDog);
          put(SCR, compX, dy + 4 - wag, dmapDog.b); put(SCR, compX - 1, dy + 3 - wag * 2, dmapDog.b);
          commitBox(g, SCR, ink, compX - 3, dy - 3, compX + DOG.w + 1, deckY);
        } else if (dmapCat) {
          const dy = deckY - CAT.h, flick = ((t * 3) | 0) & 1;
          K.blit(SCR, CAT, compX + 1, dy, dmapCat);
          put(SCR, compX, dy + 5 - flick, dmapCat.b); put(SCR, compX - 1, dy + 4 - flick, dmapCat.b);
          commitBox(g, SCR, ink, compX - 2, dy - 2, compX + CAT.w + 2, deckY);
        } else if (gullC) {
          const gx = Math.max(3, pierEnd - 15), gy = railTop - 5;
          rect(SCR, gx, gy + 1, 4, 3, gullC.w); put(SCR, gx + 1, gy, gullC.w); put(SCR, gx + 2, gy + 1, gullC.e);
          put(SCR, gx + 4, gy + 1, gullC.y); put(SCR, gx - 1, gy + 2, gullC.g); put(SCR, gx - 2, gy + 3, gullC.k);
          put(SCR, gx + 1, gy + 4, gullC.o); put(SCR, gx + 2, gy + 4, gullC.o);
          commitBox(g, SCR, ink, gx - 4, gy - 2, gx + 6, railTop + 1);
        }

        // fisher (reusing SCR layer!)
        {
          const x0 = fx - lean;
          K.blit(SCR, FSPR, x0, fy, ch => (ch === 116 || ch === 98 || ch === 112 ? null : FCOL[String.fromCharCode(ch)]));
          K.blit(SCR, FSPR, fx, fy, ch => (ch === 116 || ch === 98 || ch === 112 ? FCOL[String.fromCharCode(ch)] : null));
          line(SCR, x0 + 6, fy + 8, hx0, hy0, (x, y) => { put(SCR, x, y, FCOL.c); put(SCR, x, y + 1, FCOL.C); });
          put(SCR, hx0, hy0, FCOL.s); put(SCR, hx0 + 1, hy0, FCOL.s);
          commitBox(g, SCR, ink, fx - 3, fy - 2, fx + 14, deckY + 1);
          if (C.lit > 0.1) for (let y = fy; y < deckY; y++) for (let x = fx + 12; x >= fx - 2; x--) {
            const i = y * n + x; if (x >= 0 && x + 1 < n && d[i] !== ink && d[i + 1] === ink) { d[i] = mix(d[i], key, C.lit); break; }
          }
        }
        // rod & line
        for (let k = 0; k < pts.length; k++) {
          const xx = Math.round(pts[k][0]), yy = Math.round(pts[k][1]);
          put(g, xx, yy, k < 6 ? cork : k > pts.length - 3 ? fc[2] : rodC);
        }
        const tx = Math.round(tip[0]), ty = Math.round(tip[1]);
        let lx = endX, ly = endY;
        if (u >= 7 && u < 9.6) { lx = castX + Math.sin(t * 3) * 2; ly = waterY + 1; }
        let fishX = 0, fishY = 0;
        if (caught !== null) {
          if (caught <= 1) { fishX = castX + (tx - castX) * caught * 0.6; fishY = (waterY - 2) + (ty + 8 - (waterY - 2)) * caught; }
          else { const a = caught - 2; fishX = tx + ((bucketX + 2) - tx) * a; fishY = ty + 8 + ((deckY - 8) - (ty + 8)) * a - Math.sin(a * Math.PI) * 4; }
          lx = fishX + 1; ly = fishY;
        }
        const D = Math.hypot(lx - tx, ly - ty), sag = taut || flying ? 0 : Math.min(3, D * 0.08), mL = Math.max(2, Math.ceil(D));
        for (let k = 1; k < mL; k++) {
          const a = k / mL, x = Math.round(tx + (lx - tx) * a), y = Math.round(ty + (ly - ty) * a + sag * 4 * a * (1 - a));
          if (y > ly && !caught) continue;
          if (x >= 0 && x < n && y >= 0 && y < n) d[y * n + x] = mix(d[y * n + x], lineC, 0.6);
        }
        if (floatOn && !(u >= 7 && u < 12)) {
          const ex = Math.round(endX), ey = Math.round(endY);
          put(g, ex, ey - 2, fc[3]); put(g, ex, ey - 1, fc[2]); put(g, ex + 1, ey - 1, fc[1]);
          put(g, ex, ey, fw); if (!flying) put(g, ex + 1, ey, mix(fw, amb, 0.3));
        }
        if (caught !== null) {
          const flick = (t * 8 | 0) & 1;
          const SPc = isBoot ? BOOT : catchK === 'Octopus' ? OCTO : FISH;
          const map = isBoot ? bootMap : fishMap;
          K.blit(SCR, SPc, Math.round(fishX), Math.round(fishY), ch => { const c = String.fromCharCode(ch); return map[c] ? (sunset ? mix(map[c], amb, 0.22) : map[c]) : 0; }, !isBoot && flick === 1);
          commitBox(g, SCR, ink, Math.round(fishX) - 2, Math.round(fishY) - 2, Math.round(fishX) + 8, Math.round(fishY) + 11);
          if (!isBoot && caught < 1) for (let k = 0; k < 2; k++) put(g, Math.round(fishX) + (flick ? -1 - k : 3 + k), Math.round(fishY) + 9 + k, splashC);
        }
        if (u >= 9.4 && u < 10.6) {
          const a = (u - 9.4) / 1.2, cx = castX - 1, cy = waterY - 2;
          for (let k = 0; k < 6; k++) {
            const ang = -Math.PI * (0.15 + 0.7 * k / 5), sp = 3 + K.hash(k, ci, seed) * 3;
            const x = cx + Math.cos(ang) * sp * a * 1.4, y = cy + Math.sin(ang) * sp * a * 2.2 + a * a * 8;
            if (y < cy + 2) { put(g, Math.round(x), Math.round(y), splashC); put(g, Math.round(x), Math.round(y) + 1, mix(splashC, C.sea[2], 0.4)); }
          }
          rings(cx + 1, cy - 1, a);
        }
        if (C.rain) drawRain(d, n, hx('#c8d8ea'), t, seed, 24, n);
        // Sub-legendary Rare Find overlays for Pier Fishing
        if (rf.tier === 1) {
          // Rare · Golden Bobber shining brightly on the water with golden ripple sparkles!
          const bx0 = Math.round(endX), by0 = Math.round(endY);
          const g1 = hx('#f4c430'), g2 = hx('#fff498'), wh = hx('#ffffff');
          if (floatOn && !(u >= 7 && u < 12)) {
            put(g, bx0, by0 - 2, wh); put(g, bx0, by0 - 1, g2); put(g, bx0 + 1, by0 - 1, g1);
            put(g, bx0, by0, g1); put(g, bx0 - 1, by0 - 1, g1);
            const sp = Math.floor(t * 7) % 2;
            put(g, bx0 + (sp ? -2 : 2), by0 - 3, wh); put(g, bx0 + (sp ? -3 : 3), by0 + 1, g2);
          } else {
            // Golden glint on the caught fish / rod tip while reeling
            put(g, tx, ty - 1, wh); put(g, tx + 1, ty, g2); put(g, tx - 1, ty, g1);
          }
        } else if (rf.tier === 2) {
          // Secret · Harbour Seal popping up curiously near the pier pilings & blinking!
          const sx0 = cl(pierEnd + 5, 6, n - 6), bob = Math.sin(t * 2.4) > 0.25 ? -1 : 0, sy0 = waterY - 1 + bob;
          const blink = Math.sin(t * 2.1) > 0.9;
          const s0 = hx('#424a5a'), s1 = hx('#768294'), s2 = hx('#b6c0ce');
          // Rounded silver-grey seal head, flippers & ripples
          rect(g, sx0 - 2, sy0 - 2, 5, 3, s1); put(g, sx0 - 1, sy0 - 3, s2); put(g, sx0, sy0 - 3, s2); put(g, sx0 + 1, sy0 - 3, s1);
          put(g, sx0 - 1, sy0 - 2, blink ? s0 : hx('#12141e')); put(g, sx0 + 1, sy0 - 2, blink ? s0 : hx('#12141e'));
          put(g, sx0, sy0 - 1, hx('#161822')); // nose
          put(g, sx0 - 3, sy0 - 1, s2); put(g, sx0 + 3, sy0 - 1, s2); // whiskers
          put(g, sx0 - 3, waterY, splashC); put(g, sx0 + 3, waterY, splashC); // water ring
        }
        if (side < 0) for (let y = 0; y < n; y++) { const r = y * n; for (let x = 0; x < n >> 1; x++) { const a = d[r + x]; d[r + x] = d[r + n - 1 - x]; d[r + n - 1 - x] = a; } }
      };
    },
  });
})();

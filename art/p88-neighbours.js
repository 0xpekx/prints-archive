// Daily issue: from collections-replacements/lab/public/js/p88-neighbours.js (server/tools/import-daily-issue.mjs), its counted pieces only
// Lab family · Neighbours: the little everyday places of a made-up city street, seen close as chunky pixel art
// (Daily issue lab). Someone sitting out on a fire escape on a hot evening, a barber at work behind his window, the
// corner shop still lit at night. Each scene has one warm light in it, and everything round it is lit by that.
(function () {
  'use strict';
  const Math = window.Math;
  const P = window.Proto, U = P.U, X = U.X, K = U.K4;
  const add = def => P.addPixel(Object.assign({ set: 4, fam: 'Neighbours' }, def));
  const T = (g, k, v) => (g.trait ? g.trait(k, v) : v);
  const { mixPk: mix, put, rect, line } = X, hx = K.hx, TAU = Math.PI * 2;
  const cl = (v, a, b) => (v < a ? a : v > b ? b : v), hyp = (a, b) => Math.sqrt(a * a + b * b);
  const ramp = a => a.map(hx);
  // a seeded choice; the opening variation keeps its home look (R is drawn either way, so later draws line up)
  const choose = (R, g, home, opts) => { const v = R.pick(opts); return g.home ? home : v; };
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
  const blend = (g, x, y, c, a) => { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < g.n && y < g.n) { const i = y * g.n + x; g.d[i] = mix(g.d[i], c, a); } };
  const addPx = (g, x, y, c, a) => { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < g.n && y < g.n) { const i = y * g.n + x; g.d[i] = addL(g.d[i], c, a); } };
  // a paint under the scene's light: [deep, shade, base, lit, bright], shadows toward the ambient, lights toward the key
  const lit5 = (c, key, amb) => [mix(c, amb, 0.62), mix(c, amb, 0.34), c, mix(c, key, 0.32), mix(c, key, 0.62)];
  // light adds: brighten a colour by a share of the light's colour
  const addL = (c, l, a) => X.rgb(Math.min(255, (c & 255) + (l & 255) * a), Math.min(255, (c >> 8 & 255) + (l >> 8 & 255) * a), Math.min(255, (c >> 16 & 255) + (l >> 16 & 255) * a));
  // a stepped halo baked once (cells and weights), laid on at any strength; sy squashes it
  function halo(n, cx, cy, r, steps = 3, sy = 1) {
    const idx = [], w = [];
    for (let y = Math.max(0, Math.floor(cy - r * sy)); y <= Math.min(n - 1, Math.ceil(cy + r * sy)); y++) for (let x = Math.max(0, Math.floor(cx - r)); x <= Math.min(n - 1, Math.ceil(cx + r)); x++) {
      const v = 1 - hyp(x + 0.5 - cx, (y + 0.5 - cy) / sy) / r;
      if (v > 0) { idx.push(y * n + x); w.push(Math.ceil(v * steps) / steps); }
    }
    return { idx: Int32Array.from(idx), w: Float32Array.from(w) };
  }
  const shineAdd = (d, H, col, a) => { const { idx, w } = H; for (let k = 0; k < idx.length; k++) d[idx[k]] = addL(d[idx[k]], col, w[k] * a); };
  // mirror a finished frame left to right (layouts are planned one way, then flipped on some prints)
  function mirror(g) { const { n, d } = g; for (let y = 0; y < n; y++) { const o = y * n; for (let x = 0; x < n >> 1; x++) { const a = d[o + x]; d[o + x] = d[o + n - 1 - x]; d[o + n - 1 - x] = a; } } }
  // a 3x5 font for signs (made-up words only)
  const F3 = { A: [2, 5, 7, 5, 5], B: [6, 5, 6, 5, 6], C: [3, 4, 4, 4, 3], D: [6, 5, 5, 5, 6], E: [7, 4, 6, 4, 7], F: [7, 4, 6, 4, 4], G: [3, 4, 5, 5, 3], H: [5, 5, 7, 5, 5], I: [7, 2, 2, 2, 7], J: [1, 1, 1, 5, 2], K: [5, 5, 6, 5, 5], L: [4, 4, 4, 4, 7], M: [5, 7, 7, 5, 5], N: [6, 5, 5, 5, 5], O: [2, 5, 5, 5, 2], P: [6, 5, 6, 4, 4], Q: [2, 5, 5, 6, 3], R: [6, 5, 6, 5, 5], S: [3, 4, 2, 1, 6], T: [7, 2, 2, 2, 2], U: [5, 5, 5, 5, 7], V: [5, 5, 5, 5, 2], W: [5, 5, 7, 7, 5], X: [5, 5, 2, 5, 5], Y: [5, 5, 2, 2, 2], Z: [7, 1, 2, 4, 7], '&': [2, 5, 2, 5, 3], "'": [2, 2, 0, 0, 0], '2': [6, 1, 2, 4, 7], '4': [5, 5, 7, 1, 1] };
  function text3(fn, str, x, y) { for (const ch of str) { const r = F3[ch]; if (r) for (let j = 0; j < 5; j++) for (let b = 0; b < 3; b++) if (r[j] >> (2 - b) & 1) fn(x + b, y + j); x += ch === "'" || ch === ' ' ? 2 : 4; } return x; }
  const tw3 = s => { let w = 0; for (const ch of s) w += ch === "'" || ch === ' ' ? 2 : 4; return w - 1; };
  // brick courses: 2-row bricks, 4 wide, a darker mortar row and joints; 0 brick, 1 mortar
  const brickAt = (x, y) => ((y & 1) === 1 ? 1 : ((x + ((y >> 1) & 1) * 2) & 3) === 0 ? 1 : 0);

  // ------------------------------------------------------------------ Fire Escape
  const ESC_SKY = {
    Dusk: { sky: ramp(['#2a2c62', '#3a3670', '#56407e', '#7a4a84', '#a85a80', '#d87474', '#f49a72']), key: hx('#ffc070'), amb: hx('#2c2852'), stars: 0 },
    Sunset: { sky: ramp(['#4a4c8a', '#6a5690', '#965e8a', '#c86a7a', '#ea8466', '#f8a85a', '#ffcc78']), key: hx('#ffc878'), amb: hx('#3a3262'), stars: 0, sun: true },
    Night: { sky: ramp(['#0a0c26', '#0e1230', '#13173a', '#191c44', '#20224c', '#282852', '#322e5a']), key: hx('#ffc266'), amb: hx('#171a3c'), stars: 7 },
  };
  const SHIRTS = { Teal: '#2e9a92', Yellow: '#e8b83a', Blue: '#3a6ac0', Coral: '#e86a5a', White: '#d8d4cc' };
  const HAIR = ['#2a1a1c', '#4a2a1c', '#6a3a22', '#1c1820'];
  const SKINS = [['#8a5440', '#b8785a', '#d89a74'], ['#6a3e30', '#9a5e44', '#c0805e'], ['#9a6448', '#c8906a', '#e8b48c']];
  const DRINKS = { Lemonade: ['#c8b040', '#f0e080', '#fff6c0'], 'Iced tea': ['#8a4a1c', '#c07a34', '#f0b870'], 'Melon soda': ['#3a8a4a', '#6ac06a', '#b0f0a0'] };
  const RADIOS = { Cream: '#d8c8a0', Teal: '#4a9a94', Red: '#c04a3a' };
  const LAUND = [['#e8e4d8', '#6a9ad8', '#f0c860'], ['#f0d8d0', '#e8e4d8', '#8ac0a8'], ['#d8a0c0', '#e8e4d8', '#a0b8e8'], ['#e8e4d8', '#e8a060', '#d8d0f0']];
  // clothes on the line (s shirt, t towel, p pair of socks, d dress); c cloth, l lit, k peg
  const CLOTH = {
    s: K.spr(['.k...k.', 'ccccccc', 'lcccccc', '.lcccc.', '.lcccc.', '.lcccc.', '.lcccc.']),
    t: K.spr(['k...k', 'ccccc', 'lcccc', 'lcccc', 'lmmmc', 'lcccc', 'lcccc', 'lcccc']),
    p: K.spr(['k..k.', 'c..c.', 'c..c.', 'l..l.', 'lc.lc']),
    d: K.spr(['.k.k.', '.ccc.', '.lcc.', 'lcccc', 'lcccc', 'lcccc', 'ccccc']),
  };
  const NOTE = K.spr(['..##', '..#.', '..#.', '###.', '##..']);
  // ------------------------------------------------------------------ Barber Shop
  const wchoose = (R, g, home, opts) => { const v = wpick(R, opts); return g.home ? home : v; };
  const B_FRONTS = { Emerald: '#1e4e3c', Navy: '#1e2c56', Burgundy: '#521e34', Charcoal: '#262434', Cream: '#b8a888' };
  const B_POLES = {
    'Red & Blue': ['#d8303a', '#f4f0e8', '#2e4aa8', '#f4f0e8'],
    Crimson: ['#d42e38', '#f6f0e4', '#8e1c28', '#f6f0e4'],
    'Brass & Fern': ['#c89030', '#f4ecd4', '#2c6e54', '#f4ecd4'],
    'Hot Towel': ['#d8303a', '#f4f0e8', '#2e4aa8', '#f4f0e8'],
  };
  const B_CAPES = ['#e8e4dc', '#5878bc', '#9498aa', '#d8a868', '#689a8c'];
  const B_NAMES = ['BARBER', 'CUTS', 'TRIMS', 'CLIPS', 'SHAVE', 'RAZOR'];
  const B_SKINS = [['#8a5440', '#b8785a', '#d89a74'], ['#6a3e30', '#9a5e44', '#c0805e'], ['#9a6448', '#c8906a', '#e8b48c']];
  const POLE_ANG = [0.10, 0.34, 0.66, 0.90];

  function drawBarberHair(g, hx0, hy, style, hairC, hiC, view, INK) {
    if (view === 2) {
      rect(g, hx0, hy, 6, 5, hairC); rect(g, hx0 + 1, hy, 4, 1, hiC);
      if (style === 1) rect(g, hx0 + 1, hy - 1, 4, 1, hairC);
      else if (style === 2) { put(g, hx0, hy - 1, hairC); put(g, hx0 + 2, hy - 2, hairC); put(g, hx0 + 4, hy - 1, hairC); }
      else if (style === 3) { rect(g, hx0 - 1, hy - 1, 8, 4, hairC); rect(g, hx0, hy - 2, 6, 1, hiC); }
      return;
    }
    if (view === 0) {
      if (style === 0) { rect(g, hx0, hy, 6, 2, hairC); put(g, hx0, hy + 2, hairC); put(g, hx0 + 5, hy + 2, hairC); put(g, hx0 + 1, hy, hiC); }
      else if (style === 1) { rect(g, hx0, hy - 1, 6, 3, hairC); rect(g, hx0 + 1, hy - 2, 4, 1, hiC); put(g, hx0, hy + 2, hairC); put(g, hx0 + 5, hy + 2, hairC); }
      else if (style === 2) { rect(g, hx0, hy, 6, 2, hairC); put(g, hx0, hy - 1, hairC); put(g, hx0 + 2, hy - 2, hiC); put(g, hx0 + 3, hy - 1, hairC); put(g, hx0 + 5, hy - 1, hairC); }
      else if (style === 3) { rect(g, hx0 - 1, hy - 1, 8, 3, hairC); rect(g, hx0, hy - 2, 6, 1, hiC); put(g, hx0 - 1, hy + 2, hairC); put(g, hx0 + 6, hy + 2, hairC); }
      else { rect(g, hx0, hy, 6, 2, hairC); rect(g, hx0, hy - 1, 4, 1, hiC); put(g, hx0, hy + 2, hairC); put(g, hx0 + 5, hy + 2, hairC); }
      put(g, hx0 + 1, hy + 3, INK); put(g, hx0 + 4, hy + 3, INK);
    } else {
      const L = view === 3;
      rect(g, hx0 + (L ? 2 : 0), hy, 4, 3, hairC); rect(g, hx0 + (L ? 3 : 0), hy + 3, 3, 2, hairC);
      if (style === 1) rect(g, hx0 + (L ? 0 : 1), hy - 2, 5, 2, hiC);
      else if (style === 2) { put(g, hx0 + 1, hy - 1, hairC); put(g, hx0 + 3, hy - 2, hiC); put(g, hx0 + 4, hy - 1, hairC); }
      else if (style === 3) rect(g, hx0 + (L ? 0 : -1), hy - 2, 7, 4, hairC);
      put(g, hx0 + (L ? 1 : 4), hy + 3, INK);
    }
  }

  // ---- Barber Shop Legendary 0: Titanium Fade (Anodized Oil-Slick Titanium)
  function makeBarberTitanium(LR, U, g) {
    const { n, d } = g, seed = LR.int(1, 9999);
    const anoK = T(g, 'Anodize', wpick(LR, [['Cobalt Oil-Slick', 40], ['Prism Violet', 35], ['Burnished Petrol', 25]]));
    const millK = T(g, 'Machining', wpick(LR, [['Hex Facets', 40], ['Chevron Mill', 35], ['Damascus Wave', 25]]));
    const accK = T(g, 'Accent', wpick(LR, [['Liquid Gold', 40], ['Plasma Cyan', 35], ['Molten Rose', 25]]));
    const flip = LR() < 0.5;
    // Oil-slick iridescent titanium LUTs (deep indigo/obsidian shadow -> cobalt -> violet -> gold/teal -> mirror white)
    const SLICK = {
      'Cobalt Oil-Slick': ramp(['#0b0e1e', '#162044', '#2448a8', '#5c34c4', '#b848a8', '#e8a842', '#e4f0ff']),
      'Prism Violet': ramp(['#100a20', '#241448', '#5e24b8', '#b8329e', '#3896d4', '#4ee4d8', '#f6f0ff']),
      'Burnished Petrol': ramp(['#0a121c', '#142a3c', '#1c6c84', '#4c46b8', '#b85c68', '#eb9e3e', '#fff4dc']),
    }[anoK];
    const ACC = {
      'Liquid Gold': ramp(['#4c2c0e', '#a86c1c', '#f2be44', '#fff0a4', '#fffcf0']),
      'Plasma Cyan': ramp(['#0e304c', '#1c78b8', '#44d4ff', '#b4f4ff', '#f2fcff']),
      'Molten Rose': ramp(['#48102c', '#a82864', '#ff5898', '#ffb8d8', '#fff0f8']),
    }[accK];
    const CHROME = ramp(['#121626', '#283048', '#526082', '#94a4c4', '#dce6f6', '#ffffff']);
    const INK = SLICK[0], FL = 35, WT = 9, WB = 42, W0 = 13, PX0 = 8, CX = 27;
    const slickAt = v => SLICK[cl(Math.floor(((v % 1) + 1) % 1 * (SLICK.length - 1)), 0, SLICK.length - 1)];
    const skin = LR.pick(B_SKINS).map(hx), hairC = hx(LR.pick(['#1a1e38', '#3c2464', '#223854', '#4e263c']));
    const bg = new Uint32Array(n * n), B = { n, d: bg };
    // Precompute anodized machined titanium shopfront & beveled fascia
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const u = (x * 0.022 + y * 0.018 + (seed % 7) * 0.13);
      let c;
      if (y < 8) {
        // Dark obsidian-titanium nameplate recess so fascia lettering pops cleanly
        const edge = x < 4 || x >= n - 4;
        c = y === 0 ? CHROME[3] : y === 7 ? INK : edge ? mix(CHROME[1], slickAt(u), 0.55) : mix(INK, SLICK[1], 0.45);
        if ((y === 2 || y === 5) && (x === 2 || x === n - 3)) c = CHROME[5];
      } else if (y === 8) {
        c = mix(CHROME[4], ACC[3], 0.35);
      } else if (y >= 45) {
        // Polished dark titanium street slabs reflecting oil-slick shop sheen
        const slab = (x + (y & 1) * 4) % 8 === 0;
        c = y === 45 ? CHROME[3] : slab ? INK : mix(CHROME[0], slickAt(x * 0.04 + 0.25), y === 46 ? 0.45 : 0.24);
      } else {
        // Chamfered exterior titanium plating with bolted seams
        const seam = x === 0 || x === 12 || x === n - 1 || y % 8 === 0;
        const bev = x === 1 || x === 11 || y % 8 === 1;
        c = seam ? INK : bev ? mix(CHROME[3], slickAt(u + 0.15), 0.55) : mix(CHROME[1], slickAt(u), 0.42);
      }
      bg[y * n + x] = c;
    }
    // Left machined titanium door with iridescent glass slit & security handle
    for (let y = WT + 1; y < 45; y++) for (let x = 1; x <= 6; x++) {
      const glass = x >= 2 && x <= 5 && y >= 13 && y <= 27;
      if (glass) {
        const gU = (y - 13) * 0.065 + (x - 2) * 0.09;
        bg[y * n + x] = x === 2 ? mix(slickAt(gU), CHROME[5], 0.35) : slickAt(gU);
      } else {
        bg[y * n + x] = (x === 1 || y === 12 || y === 29) ? CHROME[3] : x === 6 ? INK : CHROME[1];
      }
    }
    rect(B, 5, 31, 1, 4, ACC[3]);
    // Interior machined back wall (controlled dark-mid values so chrome barber & chair pop!)
    for (let y = WT + 1; y < WB; y++) for (let x = W0 + 1; x < n - 1; x++) {
      if (y < FL) {
        let c;
        if (millK === 'Hex Facets') {
          const gx = x % 6, gy = (y + ((x / 6 | 0) & 1) * 3) % 6;
          const edge = gx === 0 || gy === 0;
          const hi = gx === 1 || gy === 1;
          const u = ((x / 6 | 0) * 0.18 + (y / 6 | 0) * 0.22);
          c = edge ? INK : hi ? mix(CHROME[1], slickAt(u + 0.25), 0.48) : mix(INK, slickAt(u), 0.36);
        } else if (millK === 'Chevron Mill') {
          const ch = Math.abs(((x - 31) % 8 + 8) % 8 - 4);
          const band = (y + ch) % 5;
          const u = (x * 0.03 + y * 0.04);
          c = band === 0 ? INK : band === 1 ? mix(CHROME[1], slickAt(u + 0.18), 0.50) : mix(INK, slickAt(u), 0.32);
        } else {
          // Damascus Wave: forged iridescent ripples
          const wv = Math.sin(x * 0.28 + Math.sin(y * 0.25) * 2.2) * 0.5 + 0.5;
          c = wv > 0.80 ? mix(CHROME[2], slickAt(x * 0.03 + y * 0.02), 0.55) : wv < 0.20 ? INK : mix(INK, slickAt(wv * 0.8 + x * 0.02), 0.42);
        }
        bg[y * n + x] = y === WT + 1 ? INK : c;
      } else {
        // Brushed titanium diamond-chevron floor catching overhead bar reflection
        const f = ((x + y) & 3) === 0;
        const u = (x - W0) / (n - W0) * 0.7;
        bg[y * n + x] = y === FL ? CHROME[3] : f ? mix(CHROME[2], slickAt(u), 0.48) : mix(CHROME[0], slickAt(u), 0.30);
      }
    }
    // Sculpted billet mirror frame & chrome specular mirror glass
    const drawBilletMirror = (mx0, mx1, my0, my1) => {
      for (let y = my0; y <= my1; y++) for (let x = mx0; x <= mx1; x++) {
        const corner = (x === mx0 || x === mx1) && (y === my0 || y === my1);
        if (corner) continue;
        const fr = x === mx0 || x === mx1 || y === my0 || y === my1;
        if (fr) bg[y * n + x] = (y === my0 || x === mx0) ? CHROME[5] : ACC[2];
        else {
          const sl = ((x - mx0) + (my1 - y) * 0.7);
          bg[y * n + x] = (sl > 4 && sl < 6.4) ? CHROME[5] : (sl > 11 && sl < 13) ? CHROME[4] : mix(CHROME[1], slickAt((x + y) * 0.03), 0.45);
        }
      }
    };
    drawBilletMirror(18, 44, 13, 24);
    // Anodized tonic vials on billet shelf
    rect(B, 17, 25, 29, 1, CHROME[4]); rect(B, 17, 26, 29, 1, INK);
    for (let k = 0; k < 5; k++) {
      const vx = 19 + k * 5;
      rect(B, vx, 22, 2, 3, slickAt(k * 0.22 + 0.15)); put(B, vx, 22, CHROME[5]); put(B, vx, 21, ACC[3]);
    }
    // Chamfered heavy titanium window frame + bright top light-bar
    for (let x = W0; x < n; x++) { bg[WT * n + x] = CHROME[4]; bg[WB * n + x] = CHROME[3]; }
    for (let y = WT; y <= WB; y++) { bg[y * n + W0] = CHROME[4]; bg[y * n + n - 1] = CHROME[2]; }
    // Corner chamfer gussets
    for (let q = 0; q < 3; q++) {
      rect(B, W0 + 1, WT + 1, 3 - q, 1 + q, CHROME[2]); put(B, W0 + 3 - q, WT + 1 + q, ACC[3]);
      rect(B, n - 4 + q, WT + 1, 3 - q, 1 + q, CHROME[2]); put(B, n - 4 + q, WT + 1 + q, ACC[3]);
    }
    // Overhead linear studio chrome light-bar
    rect(B, 18, 10, 26, 2, CHROME[2]); rect(B, 19, 11, 24, 1, ACC[4]);
    shineAdd(bg, halo(n, 31, 14, 15, 4, 0.7), ACC[2], 0.30);
    shineAdd(bg, halo(n, 31, 46, 20, 4, 0.28), slickAt(0.55), 0.35);
    // Machined pole mounts
    const PT = 13, PB = 36;
    rect(B, PX0 - 1, PT - 2, 6, 2, CHROME[3]); rect(B, PX0, PT - 4, 4, 2, CHROME[4]); put(B, PX0 + 1, PT - 5, CHROME[5]);
    rect(B, PX0 - 1, PB, 6, 2, CHROME[2]); rect(B, PX0 - 1, PB, 6, 1, CHROME[4]);
    // Fascia sign
    const signStr = LR.pick(['TITANIUM', 'ALLOY CUTS', 'APEX BLADE']);
    const tx = Math.round((n - tw3(signStr)) / 2), signCells = [];
    text3((x, y) => signCells.push(x, y), signStr, tx, 1);

    const glintPts = [[14, 10], [45, 10], [20, 14], [43, 24], [8, 12], [28, 36], [42, 42]];
    const parts = Array.from({ length: 30 }, () => ({ on: 0, x: 0, y: 0, vx: 0, vy: 0, l: 0, m: 1, c: 0 }));
    let pIdx = 0, evCnt = 0, spin0 = -99, style = 0, boost = 0, waveT = -99;
    const spawn = (x, y, vx, vy, m, c) => { const p = parts[pIdx++ % parts.length]; p.on = 1; p.x = x; p.y = y; p.vx = vx; p.vy = vy; p.l = m; p.m = m; p.c = c; };
    const glint4 = (x, y, r, c0, c1) => {
      put(g, x, y, c0);
      for (let q = 1; q <= r; q++) { put(g, x - q, y, c1); put(g, x + q, y, c1); put(g, x, y - q, c1); put(g, x, y + q, c1); }
    };
    return (t, dt) => {
      const mapX = x => (flip ? n - 1 - x : x);
      for (const tp of g.input.taps()) {
        evCnt++; const mx = mapX(tp.x * n), my = tp.y * n;
        spin0 = t; waveT = t; style = (style + 1) % 5; boost = 2.2;
        for (let k = 0; k < 12; k++) {
          const a = K.hash(evCnt, k, seed) * TAU, sp = 6 + K.hash(evCnt, k + 20, seed) * 16;
          spawn(mx, my, Math.cos(a) * sp, Math.sin(a) * sp - 3, 0.75, k % 3 === 0 ? CHROME[5] : k % 3 === 1 ? ACC[3] : slickAt(k * 0.17));
        }
      }
      const dragOn = g.input.down && g.input.inside;
      const dmx = dragOn ? mapX(g.input.x * n) : -99, dmy = dragOn ? g.input.y * n : -99;
      if (dragOn) {
        evCnt++; boost = Math.max(boost, 1.1);
        spawn(dmx, dmy, (K.hash(evCnt, 1, seed) - 0.5) * 14, -4 - K.hash(evCnt, 2, seed) * 8, 0.55, CHROME[5]);
        spawn(dmx, dmy, (K.hash(evCnt, 3, seed) - 0.5) * 10, 2, 0.5, ACC[3]);
      }
      boost = Math.max(0, boost - dt * 1.4);
      d.set(bg);

      // Animated oil-slick specular sheen sweep across fascia & window bevels
      const sweepPos = ((t * 14) % (n + 24)) - 12;
      const tapWave = t - waveT < 1.2 ? ((t - waveT) / 1.2) * (n + 16) - 8 : -99;
      for (let y = 1; y < 8; y++) {
        const sx = Math.round(sweepPos - y * 0.6);
        if (sx >= 1 && sx < n - 1) d[y * n + sx] = addL(d[y * n + sx], CHROME[4], 0.42);
        if (sx + 1 >= 1 && sx + 1 < n - 1) d[y * n + sx + 1] = addL(d[y * n + sx + 1], ACC[3], 0.25);
        if (tapWave > -20) {
          const wx = Math.round(tapWave);
          if (wx >= 1 && wx < n - 1) d[y * n + wx] = CHROME[5];
        }
      }
      // Anodized oil-slick titanium barber pole with smooth helical ribbons & sharp specular bar
      for (let y = PT; y < PB; y++) for (let q = 0; q < 4; q++) {
        const s = ((y * 0.32 + POLE_ANG[q] * 3.2 + t * (2.2 + boost * 5)) % 4 + 4) % 4;
        const base = s < 1.1 ? SLICK[2] : s < 2.1 ? SLICK[4] : s < 3.0 ? ACC[2] : INK;
        d[y * n + PX0 + q] = q === 1 ? mix(base, CHROME[5], 0.52) : q === 0 ? mix(base, INK, 0.35) : q === 3 ? mix(base, INK, 0.52) : base;
      }
      // Billet titanium hydraulic chair (lifts + spins on tap!)
      const spin = cl((t - spin0) / 1.5, 0, 1), turning = spin > 0 && spin < 1;
      const lift = turning ? Math.round(Math.sin(spin * Math.PI) * 3) : 0;
      const ang = spin < 1 ? (1 - Math.cos(spin * Math.PI)) / 2 : 0, view = Math.round(ang * 4) % 4;
      rect(g, CX - 5, FL + 4, 11, 1, CHROME[1]); rect(g, CX - 4, FL + 3, 9, 1, CHROME[4]); put(g, CX - 3, FL + 3, CHROME[5]);
      rect(g, CX - 1, FL - 2 - lift, 2, 5 + lift, CHROME[4]); put(g, CX, FL - 1 - lift, ACC[3]);
      const cw = view === 0 || view === 2 ? 6 : 4;
      const drawChairBack = () => {
        rect(g, CX - cw - 1, 15 - lift, cw * 2 + 2, 17, INK);
        for (let y = 16 - lift; y < 31 - lift; y++) for (let x = CX - cw; x < CX + cw; x++) {
          const edge = x === CX - cw || x === CX + cw - 1 || y === 16 - lift;
          const u = (x - (CX - cw)) / (cw * 2) * 0.6 + (y - 16) * 0.04;
          put(g, x, y, y === 16 - lift ? CHROME[5] : x === CX - cw ? ACC[3] : x === CX + cw - 1 ? INK : edge ? CHROME[3] : slickAt(u + 0.15));
        }
      };
      if (view !== 2) drawChairBack();
      // Seated client with iridescent oil-slick liquid-metal cape
      rect(g, CX - 5, FL + 1 - lift, 10, 1, CHROME[4]);
      for (let y = 23 - lift; y < FL - lift; y++) {
        const u = (y - (23 - lift)) / (FL - 23), hw = Math.round((4 + u * 3) * (view % 2 ? 0.85 : 1));
        for (let x = CX - hw; x < CX + hw; x++) {
          const fold = ((x - CX + (y >> 1)) * 0.11) + t * 0.08;
          const col = y === 23 - lift ? CHROME[5] : x === CX - hw ? CHROME[4] : x === CX + hw - 1 ? INK : mix(CHROME[1], slickAt(fold), 0.72);
          put(g, x, y, col);
        }
      }
      const hx0 = CX - 3, hy = 17 - lift;
      rect(g, hx0 - 1, hy - 1, 8, 8, INK);
      rect(g, hx0, hy, 6, 6, skin[1]); rect(g, hx0, hy, 1, 6, skin[2]);
      drawBarberHair(g, hx0, hy, style, hairC, ACC[3], view, INK);
      if (view === 2) drawChairBack();
      // Mecha-billet anodized titanium barber (crisp dark silhouette outline)
      const bx0 = CX + 8 + (turning ? 2 : 0), snip = !turning && ((t * 7) | 0) % 2 === 0;
      rect(g, bx0, 30, 7, FL + 5 - 30, INK);
      rect(g, bx0 + 1, 30, 2, FL + 5 - 30, CHROME[2]); rect(g, bx0 + 4, 30, 2, FL + 5 - 30, CHROME[1]);
      put(g, bx0 + 1, 30, CHROME[4]); put(g, bx0 + 4, 30, CHROME[3]);
      // Sculpted oil-slick armored torso + shoulder pauldrons
      rect(g, bx0 - 1, 19, 9, 13, INK);
      for (let y = 20; y < 31; y++) for (let x = bx0; x < bx0 + 7; x++) {
        const col = x === bx0 ? CHROME[5] : x === bx0 + 6 ? CHROME[1] : y === 20 ? CHROME[4] : mix(CHROME[2], slickAt((y - 20) * 0.09 + 0.3), 0.62);
        put(g, x, y, col);
      }
      rect(g, bx0 + 2, 23, 3, 2, INK); put(g, bx0 + 3, 23, ACC[4]); // anodized core bar
      // Faceted titanium helmet + glowing razor optic visor
      rect(g, bx0, 12, 7, 8, INK);
      rect(g, bx0 + 1, 13, 5, 6, CHROME[3]); rect(g, bx0 + 2, 12, 3, 1, CHROME[5]); rect(g, bx0 + 5, 13, 1, 6, CHROME[1]);
      rect(g, bx0 + 1, 15, 3, 2, ACC[3]); put(g, bx0 + 1, 15, CHROME[5]);
      // Chrome laser-honed shears
      const ax = turning ? bx0 - 1 : CX + 3, ay = turning ? 26 : 19 + (((t * 1.6) | 0) % 3);
      line(g, bx0, 22, ax + 1, ay + 1, CHROME[4]);
      if (!turning) {
        if (snip) {
          put(g, ax, ay - 1, CHROME[5]); put(g, ax - 1, ay - 2, ACC[3]);
          put(g, ax, ay + 2, CHROME[5]); put(g, ax - 1, ay + 3, ACC[3]);
        } else {
          put(g, ax, ay, CHROME[5]); put(g, ax - 1, ay, CHROME[5]); put(g, ax - 2, ay + 1, ACC[3]);
          if (((t * 7) | 0) % 4 === 1) glint4(ax - 1, ay, 1, CHROME[5], ACC[3]);
        }
      }
      // Interactive drag specular polishing beam
      if (dragOn) {
        for (let dy = -6; dy <= 6; dy++) for (let dx = -6; dx <= 6; dx++) {
          const d2 = dx * dx + dy * dy; if (d2 > 36) continue;
          const x = (dmx + dx) | 0, y = (dmy + dy) | 0;
          if (x >= 0 && y >= 0 && x < n && y < n) d[y * n + x] = addL(d[y * n + x], slickAt((dx + dy) * 0.08 + t * 0.5), (1 - d2 / 38) * 0.45);
        }
        glint4(dmx | 0, dmy | 0, 2, CHROME[5], ACC[3]);
      }
      // Razor-sharp 4-point specular glints twinkling on machined chamfers
      for (let k = 0; k < glintPts.length; k++) {
        const ph = (t * 2.2 + k * 1.7) % 3.6;
        if (ph < 0.45) glint4(glintPts[k][0], glintPts[k][1], ph > 0.14 && ph < 0.3 ? 2 : 1, CHROME[5], ACC[3]);
      }
      for (const p of parts) if (p.on) {
        p.l -= dt; if (p.l <= 0) { p.on = 0; continue; }
        p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 9 * dt;
        blend(g, p.x, p.y, p.c, cl(p.l / p.m, 0, 1));
      }
      if (flip) mirror(g);
      for (let k = 0; k < signCells.length; k += 2) { const x = signCells[k], y = signCells[k + 1]; put(g, x + 1, y + 1, INK); put(g, x, y, y < 3 ? CHROME[5] : ACC[3]); }
    };
  }

  // ---- Barber Shop Legendary 1: Subzero Cuts (Cryo-Stasis Chamber)
  function makeBarberCryo(LR, U, g) {
    const { n, d } = g, seed = LR.int(1, 9999);
    const coolK = T(g, 'Coolant', wpick(LR, [['Glacier Cyan', 40], ['Aurora Mint', 35], ['Cobalt Frost', 25]]));
    const chmK = T(g, 'Chamber', wpick(LR, [['Cylindrical Pod', 40], ['Hex Cryo-Bay', 35], ['Twin Tanks', 25]]));
    const hudK = T(g, 'HUD', wpick(LR, [['Thermal Grid', 40], ['Pulse Scopes', 35], ['Lock-On Ring', 25]]));
    const flip = LR() < 0.5;
    const COOL = {
      'Glacier Cyan': { deep: hx('#061220'), bay: ramp(['#081a2c', '#0e2d48', '#17486c', '#266c96']), glow: ramp(['#125878', '#22b8e4', '#7cecff', '#e6fcff']), warn: hx('#ff9e3c') },
      'Aurora Mint': { deep: hx('#06161c'), bay: ramp(['#082026', '#0e363c', '#185458', '#287e7e']), glow: ramp(['#106458', '#24dca4', '#8cffda', '#eafff8']), warn: hx('#58b8ff') },
      'Cobalt Frost': { deep: hx('#080e24'), bay: ramp(['#0c1638', '#14265a', '#224088', '#3862b8']), glow: ramp(['#1c4498', '#4c94ff', '#a8d2ff', '#eef6ff']), warn: hx('#ff6494') },
    }[coolK];
    const TI = ramp(['#0e1624', '#1e2e42', '#3a526c', '#7494b2', '#bcd4e6', '#edf6fc']);
    const INK = COOL.deep, FL = 36, WT = 9, WB = 43, W0 = 13, PX0 = 8, CX = 28;
    const skin = LR.pick(B_SKINS).map(hx), hairC = hx(LR.pick(['#1a2844', '#384c70', '#58789c', '#2a2248']));
    const bg = new Uint32Array(n * n), B = { n, d: bg };
    // Frosted brushed-titanium bulkhead housing
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const grain = K.hash(x >> 2, y, seed) < 0.28 ? 1 : 0;
      if (y < 8) {
        bg[y * n + x] = y === 0 || y === 7 ? INK : y === 1 ? TI[4] : (x < 4 || x >= n - 4) ? TI[2] : COOL.bay[0];
      } else if (y === 8) {
        bg[y * n + x] = TI[4];
      } else if (y >= 45) {
        // Frosted cryo-deck plating outside chamber
        bg[y * n + x] = y === 45 ? TI[4] : (x % 7 === 0) ? INK : grain ? TI[2] : TI[1];
      } else {
        bg[y * n + x] = (x === 0 || x === 12 || x === n - 1) ? INK : (x === 1 || x === 11) ? TI[3] : grain ? TI[2] : TI[1];
      }
    }
    // Left pressurized airlock panel + HUD status console
    rect(B, 1, 10, 5, 34, TI[2]); rect(B, 2, 11, 3, 12, COOL.bay[0]);
    rect(B, 2, 25, 3, 17, TI[1]); rect(B, 2, 25, 3, 1, TI[4]);
    // Cryo-chamber recessed interior backdrop (varies per Chamber sub-trait!)
    for (let y = WT + 1; y < WB; y++) for (let x = W0 + 1; x < n - 1; x++) {
      if (y < FL) {
        const dy = (y - WT) / (FL - WT);
        let c = COOL.bay[cl(Math.floor(dy * 2.8), 0, 2)];
        if (chmK === 'Cylindrical Pod') {
          const inPod = x >= 19 && x <= 37;
          if (x === 18 || x === 38) c = TI[4];
          else if (x === 19 || x === 37) c = COOL.glow[1];
          else if (inPod) c = (y % 6 === 0) ? mix(COOL.bay[2], COOL.glow[1], 0.35) : COOL.bay[dy > 0.6 ? 2 : 1];
          else if (y % 5 === 0) c = COOL.bay[0];
        } else if (chmK === 'Hex Cryo-Bay') {
          const hx2 = (x + ((y / 6 | 0) & 1) * 4) % 8 === 0 || y % 6 === 0;
          c = hx2 ? mix(COOL.bay[2], COOL.glow[1], 0.42) : COOL.bay[dy > 0.55 ? 2 : 1];
        } else {
          // Twin pressurized liquid-coolant tanks flanking the chair
          const inL = x >= 15 && x <= 19 && y >= 13 && y <= 34;
          const inR = x >= 42 && x <= 46 && y >= 13 && y <= 34;
          if (inL || inR) {
            const edge = x === 15 || x === 19 || x === 42 || x === 46 || y === 13 || y === 34;
            c = edge ? TI[4] : y > 18 ? COOL.glow[1] : COOL.bay[1];
          } else if (y === 12) c = TI[3];
        }
        bg[y * n + x] = c;
      } else {
        // Cryo-grate vent floor with luminous subzero emitter slits
        const slit = (y === FL + 1 || y === FL + 3) && (x % 3 !== 0);
        bg[y * n + x] = y === FL ? TI[4] : slit ? COOL.glow[2] : TI[1];
      }
    }
    // Frost crystal rime clinging to viewport corners
    for (let q = 0; q < 4; q++) {
      rect(B, W0 + 1, WT + 1, 4 - q, 1, q < 2 ? TI[5] : COOL.glow[2]);
      rect(B, n - 5 + q, WT + 1, 4 - q, 1, q < 2 ? TI[5] : COOL.glow[2]);
      put(B, W0 + 1 + q, WB - 1 - q, COOL.glow[2]);
      put(B, n - 2 - q, WB - 1 - q, COOL.glow[2]);
    }
    // Thick brushed-titanium viewport frame + cryo-clamps
    for (let x = W0; x < n; x++) { bg[WT * n + x] = TI[4]; bg[WB * n + x] = TI[3]; }
    for (let y = WT; y <= WB; y++) { bg[y * n + W0] = TI[4]; bg[y * n + n - 1] = TI[2]; }
    for (const cx of [18, 31, 44]) { rect(B, cx, WT - 1, 3, 2, TI[5]); rect(B, cx, WB, 3, 2, TI[3]); }
    // Pressurized cryo-tube barber pole collars
    const PT = 13, PB = 36;
    rect(B, PX0 - 1, PT - 2, 6, 2, TI[4]); rect(B, PX0, PT - 4, 4, 2, TI[3]); put(B, PX0 + 1, PT - 5, COOL.glow[3]);
    rect(B, PX0 - 1, PB, 6, 2, TI[3]); rect(B, PX0 - 1, PB, 6, 1, TI[5]);
    // Upward cryo-stasis glow baked gently into chamber & outside deck
    shineAdd(bg, halo(n, CX, FL, 16, 4, 0.7), COOL.glow[1], 0.34);
    shineAdd(bg, halo(n, 31, 46, 20, 4, 0.28), COOL.glow[1], 0.34);
    // Fascia HUD sign
    const signStr = LR.pick(['SUBZERO', 'CRYO CUTS', 'ZERO K']);
    const tx = Math.round((n - tw3(signStr)) / 2), signCells = [];
    text3((x, y) => signCells.push(x, y), signStr, tx, 1);

    const crystals = Array.from({ length: 14 }, () => ({ x: LR.range(15, 47), y: LR.range(11, 37), sp: LR.range(2.2, 5.2), ph: LR.range(0, TAU) }));
    const parts = Array.from({ length: 30 }, () => ({ on: 0, x: 0, y: 0, vx: 0, vy: 0, l: 0, m: 1, c: 0 }));
    let pIdx = 0, evCnt = 0, spin0 = -99, style = 0, surge = 0;
    const spawn = (x, y, vx, vy, m, c) => { const p = parts[pIdx++ % parts.length]; p.on = 1; p.x = x; p.y = y; p.vx = vx; p.vy = vy; p.l = m; p.m = m; p.c = c; };
    return (t, dt) => {
      const mapX = x => (flip ? n - 1 - x : x);
      for (const tp of g.input.taps()) {
        evCnt++; const mx = mapX(tp.x * n), my = tp.y * n;
        spin0 = t; style = (style + 1) % 5; surge = 2.0;
        for (let k = 0; k < 12; k++) {
          const a = K.hash(evCnt, k, seed) * TAU, sp = 5 + K.hash(evCnt, k + 18, seed) * 14;
          spawn(mx, my, Math.cos(a) * sp, Math.sin(a) * sp - 2, 0.85, k % 3 === 0 ? COOL.glow[3] : k % 3 === 1 ? COOL.glow[2] : TI[5]);
        }
        // Floor cryo-vent surge blast
        for (let k = 0; k < 6; k++) spawn(CX - 6 + k * 2.5, FL, (K.hash(evCnt, k + 40, seed) - 0.5) * 12, -10 - K.hash(evCnt, k + 50, seed) * 8, 0.8, COOL.glow[2]);
      }
      const dragOn = g.input.down && g.input.inside;
      const dmx = dragOn ? mapX(g.input.x * n) : -99, dmy = dragOn ? g.input.y * n : -99;
      if (dragOn) {
        evCnt++; surge = Math.max(surge, 1.0);
        spawn(dmx, dmy, (K.hash(evCnt, 1, seed) - 0.5) * 10, -5 - K.hash(evCnt, 2, seed) * 7, 0.6, COOL.glow[3]);
        spawn(dmx, dmy, (K.hash(evCnt, 3, seed) - 0.5) * 8, 2, 0.5, COOL.glow[2]);
      }
      surge = Math.max(0, surge - dt * 1.3);
      d.set(bg);

      // Animated left airlock HUD telemetry bars + corner status LEDs
      const lvl = 3 + Math.round((Math.sin(t * 2.4) * 0.5 + 0.5 + surge * 0.5) * 5);
      for (let r = 0; r < 9; r++) {
        const y = 21 - r;
        const on = r < lvl;
        rect(g, 2, y, 3, 1, on ? (r > 6 ? COOL.warn : COOL.glow[2]) : COOL.bay[0]);
      }
      put(g, 2, 2, ((t * 3) | 0) & 1 ? COOL.glow[3] : COOL.glow[1]);
      put(g, n - 3, 2, surge > 0.2 || (((t * 2) | 0) % 3 === 0) ? COOL.warn : COOL.glow[2]);

      // Pressurized cryo-coolant barber pole with rising cryo-bubbles
      for (let y = PT; y < PB; y++) for (let q = 0; q < 4; q++) {
        const s = ((y * 0.5 + POLE_ANG[q] * 4 + t * (2.0 + surge * 4.5)) % 4 + 4) % 4;
        const c = s < 1.1 ? COOL.glow[3] : s < 2.2 ? COOL.glow[1] : s < 3.0 ? COOL.bay[0] : TI[5];
        d[y * n + PX0 + q] = q === 0 || q === 3 ? mix(c, INK, 0.35) : c;
      }
      const bubY = PB - 1 - ((Math.floor(t * 9)) % (PB - PT));
      put(g, PX0 + 1, bubY, COOL.glow[3]);

      // Chamber interior dynamic accents (Twin Tanks bubbles / Pod scan pulse)
      if (chmK === 'Twin Tanks') {
        for (const tx2 of [17, 44]) for (let k = 0; k < 3; k++) {
          const by = 33 - ((Math.floor(t * 6 + k * 5 + tx2)) % 15);
          put(g, tx2 + (k & 1), by, COOL.glow[3]);
        }
      } else if (chmK === 'Cylindrical Pod') {
        const ry = 12 + ((Math.floor(t * 8)) % 23);
        for (let x = 20; x <= 36; x += 2) addPx(g, x, ry, COOL.glow[2], 0.38);
      }

      // Hovering cryo-stasis barber chair + customer
      const spin = cl((t - spin0) / 1.5, 0, 1), turning = spin > 0 && spin < 1;
      const hover = Math.round(Math.sin(t * 2.2) * 0.8) + (turning ? Math.round(Math.sin(spin * Math.PI) * 3) : 0);
      const ang = spin < 1 ? (1 - Math.cos(spin * Math.PI)) / 2 : 0, view = Math.round(ang * 4) % 4;
      // Glowing stasis emitter ring on grate
      rect(g, CX - 5, FL, 10, 1, COOL.glow[2]); rect(g, CX - 3, FL, 6, 1, COOL.glow[3]);
      rect(g, CX - 1, FL - 3 - hover, 2, 3 + hover, COOL.glow[2]);
      const cw = view === 0 || view === 2 ? 6 : 4;
      const drawPodSeat = () => {
        rect(g, CX - cw, 16 - hover, cw * 2, 15, TI[2]);
        rect(g, CX - cw, 16 - hover, cw * 2, 1, TI[5]);
        rect(g, CX - cw, 16 - hover, 1, 15, COOL.glow[2]);
        rect(g, CX + cw - 1, 16 - hover, 1, 15, TI[0]);
      };
      if (view !== 2) drawPodSeat();
      // Frosted thermal cape & stasis client
      rect(g, CX - 5, FL - 1 - hover, 10, 1, TI[4]);
      for (let y = 23 - hover; y < FL - 1 - hover; y++) {
        const u = (y - (23 - hover)) / Math.max(1, FL - 24), hw = Math.round((4 + u * 3) * (view % 2 ? 0.85 : 1));
        for (let x = CX - hw; x < CX + hw; x++) put(g, x, y, y === 23 - hover ? COOL.glow[3] : x === CX - hw ? TI[5] : x === CX + hw - 1 ? TI[1] : TI[4]);
      }
      const hx0 = CX - 3, hy = 17 - hover;
      rect(g, hx0 - 1, hy - 1, 8, 8, INK);
      rect(g, hx0, hy, 6, 6, skin[1]); rect(g, hx0, hy, 1, 6, skin[2]);
      drawBarberHair(g, hx0, hy, style, hairC, COOL.glow[2], view, INK);
      if (view === 2) drawPodSeat();

      // Cryo-suit armored barber with crisp silhouette outline, glowing visor & laser-frost shears
      const bx0 = CX + 8 + (turning ? 2 : 0), snip = !turning && ((t * 7) | 0) % 2 === 0;
      rect(g, bx0, 30, 7, FL + 4 - 30, INK);
      rect(g, bx0 + 1, 30, 2, FL + 4 - 30, TI[2]); rect(g, bx0 + 4, 30, 2, FL + 4 - 30, TI[1]);
      rect(g, bx0 - 1, 19, 9, 13, INK);
      rect(g, bx0, 20, 7, 11, TI[4]); rect(g, bx0, 20, 1, 11, TI[5]); rect(g, bx0 + 6, 20, 1, 11, TI[2]);
      rect(g, bx0 + 2, 23, 3, 2, COOL.bay[0]); put(g, bx0 + 3, 23, COOL.glow[3]);
      rect(g, bx0, 12, 7, 8, INK);
      rect(g, bx0 + 1, 13, 5, 6, TI[4]); rect(g, bx0 + 2, 12, 3, 1, TI[5]);
      rect(g, bx0 + 1, 15, 3, 2, COOL.glow[2]); put(g, bx0 + 1, 15, COOL.glow[3]); // ice visor
      const ax = turning ? bx0 - 1 : CX + 3, ay = turning ? 26 : 19 - hover + (((t * 1.5) | 0) % 2);
      line(g, bx0, 22, ax + 1, ay + 1, TI[5]);
      if (!turning) {
        if (snip) {
          put(g, ax, ay - 1, COOL.glow[3]); put(g, ax - 1, ay - 2, COOL.glow[2]);
          put(g, ax, ay + 2, COOL.glow[3]); put(g, ax - 1, ay + 3, COOL.glow[2]);
        } else {
          put(g, ax, ay, COOL.glow[3]); put(g, ax - 1, ay, COOL.glow[2]); put(g, ax - 2, ay + 1, COOL.glow[1]);
        }
      }

      // Luminous rolling cryo-stasis mist billowing across chamber floor
      for (let x = W0 + 2; x < n - 2; x++) {
        const w1 = Math.sin(x * 0.25 + t * 2.2) * 1.5 + Math.cos(x * 0.14 - t * 1.5);
        const mh = Math.max(1, Math.round(2.4 + w1 * 0.7 + surge * 1.6));
        for (let r = 0; r < mh; r++) {
          const y = FL - r;
          if (y > WT + 2 && y < WB) blend(g, x, y, r === mh - 1 ? COOL.glow[2] : COOL.glow[3], (1 - r / (mh + 0.5)) * (0.42 + surge * 0.14));
        }
      }

      // Glowing Holographic HUD Overlay (varies per HUD sub-trait!)
      if (hudK === 'Thermal Grid') {
        // Inset HUD reticle brackets (clear of frost rime corners) + live right-edge thermal scanner dot
        for (const [bx, by, dx, dy] of [[17, 12, 1, 1], [44, 12, -1, 1], [17, 39, 1, -1], [44, 39, -1, -1]]) {
          put(g, bx, by, COOL.glow[3]); put(g, bx + dx, by, COOL.glow[2]); put(g, bx + dx * 2, by, COOL.glow[2]);
          put(g, bx, by + dy, COOL.glow[2]); put(g, bx, by + dy * 2, COOL.glow[2]);
        }
        const scanY = 14 + ((Math.floor(t * 7)) % 21);
        put(g, 45, scanY, COOL.warn); put(g, 44, scanY, COOL.glow[3]);
      } else if (hudK === 'Pulse Scopes') {
        // Live cryo-vitals waveform top-right inside viewport
        rect(g, 37, 11, 10, 5, COOL.bay[0]);
        for (let q = 0; q < 8; q++) {
          const wy = 13 + Math.round(Math.sin(t * 6 + q * 0.9) * 1.3);
          put(g, 38 + q, wy, q === 7 ? COOL.glow[3] : COOL.glow[2]);
        }
        put(g, 15, 12, COOL.warn); rect(g, 17, 12, 5, 1, COOL.glow[2]);
      } else {
        // Lock-On Ring: targeting brackets around client haircut zone!
        const rx = CX, ry = 19 - hover, sp = 5 + (((t * 3) | 0) & 1);
        for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
          put(g, rx + sx * sp, ry + sy * 4, COOL.glow[3]);
          put(g, rx + sx * (sp - 1), ry + sy * 4, COOL.glow[2]);
          put(g, rx + sx * sp, ry + sy * 3, COOL.glow[2]);
        }
        put(g, rx, 12, COOL.warn);
      }

      // Floating cryo-frost crystals (attracted gently toward drag cryo-beam!)
      for (const c of crystals) {
        let fx = c.x + Math.sin(t * 1.6 + c.ph) * 1.6, fy = 36 - ((c.y + t * c.sp) % 24);
        if (dragOn) { fx += (dmx - fx) * 0.25; fy += (dmy - fy) * 0.25; }
        put(g, fx, fy, Math.sin(t * 4 + c.ph) > 0.3 ? COOL.glow[3] : COOL.glow[2]);
      }
      if (dragOn) {
        for (const [dx, dy] of [[0, 0], [-1, 0], [1, 0], [0, -1], [0, 1]]) addPx(g, dmx + dx, dmy + dy, COOL.glow[3], dx === 0 && dy === 0 ? 0.9 : 0.45);
      }
      for (const p of parts) if (p.on) {
        p.l -= dt; if (p.l <= 0) { p.on = 0; continue; }
        p.x += p.vx * dt; p.y += p.vy * dt; p.vy -= 2 * dt;
        blend(g, p.x, p.y, p.c, cl(p.l / p.m, 0, 1));
      }
      if (flip) mirror(g);
      for (let k = 0; k < signCells.length; k += 2) { const x = signCells[k], y = signCells[k + 1]; put(g, x + 1, y + 1, INK); put(g, x, y, COOL.glow[3]); }
    };
  }

  // ---- Barber Shop Legendary 2: Cosmic Salon
  function makeBarberCosmic(LR, U, g) {
    const { n, d } = g, seed = LR.int(1, 9999);
    const nebK = T(g, 'Nebula', wpick(LR, [['Violet Aurora', 40], ['Solar Gold', 35], ['Teal Lagoon', 25]]));
    const celK = T(g, 'Celestial', wpick(LR, [['Ringed Giant', 40], ['Twin Moons', 35], ['Comet Tail', 25]]));
    const hullK = T(g, 'Hull', wpick(LR, [['Chrome Retro', 40], ['Obsidian Gold', 35], ['Pearl White', 25]]));
    const flip = LR() < 0.5;
    const NEB = {
      'Violet Aurora': ramp(['#08081e', '#161038', '#341c64', '#6c3496', '#b862c8', '#f2b8f0']),
      'Solar Gold': ramp(['#100a1c', '#26142e', '#582438', '#a64a38', '#e68c44', '#ffe298']),
      'Teal Lagoon': ramp(['#06101e', '#0c2238', '#164662', '#267e96', '#56c2c8', '#c6f6f2']),
    }[nebK];
    const HULL = {
      'Chrome Retro': ramp(['#161a2e', '#323a58', '#606c8e', '#9ca8c6', '#dce4f4']),
      'Obsidian Gold': ramp(['#12101e', '#242034', '#403854', '#c89638', '#fae088']),
      'Pearl White': ramp(['#22243a', '#4a4e68', '#8a8ea6', '#c6cad8', '#f2f0ec']),
    }[hullK];
    const GLOW = nebK === 'Solar Gold' ? hx('#ffbe58') : nebK === 'Teal Lagoon' ? hx('#6ef0e8') : hx('#86c8ff');
    const GLOW2 = nebK === 'Violet Aurora' ? hx('#ff78c8') : hx('#ffd878');
    const INK = NEB[0], FL = 37, CX = 28, PX0 = 7;
    const skin = LR.pick(B_SKINS).map(hx), hairC = hx(LR.pick(['#2a1a16', '#f0c868', '#6840a8', '#e06078']));
    const bg = new Uint32Array(n * n), B = { n, d: bg };
    // deep cosmic nebula backdrop
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const wv = Math.sin(x * 0.14 + y * 0.08 + seed) * 0.5 + Math.cos(x * 0.07 - y * 0.12) * 0.5;
      const idx = cl(Math.floor((wv * 0.5 + 0.5) * 3.2 + (1 - y / n) * 1.4), 0, 4);
      bg[y * n + x] = NEB[idx];
    }
    // celestial landmark outside dome
    if (celK === 'Ringed Giant') {
      K.ell(B, 39, 13, 5.2, 5.2, (x, y, nx, ny) => (nx + ny < -0.2 ? NEB[5] : nx + ny > 0.4 ? NEB[2] : NEB[4]));
      for (let q = -9; q <= 9; q++) { const rx = 39 + q, ry = 13 + Math.round(q * 0.25); if (Math.abs(q) > 4 || q * 0.25 > 0) put(B, rx, ry, GLOW2); }
    } else if (celK === 'Twin Moons') {
      K.ell(B, 38, 12, 3.6, 3.6, (x, y, nx, ny) => (nx < 0 ? NEB[5] : NEB[3]));
      K.ell(B, 45, 16, 2.2, 2.2, (x, y, nx, ny) => (nx < 0 ? GLOW2 : NEB[2]));
    } else {
      for (let q = 0; q < 14; q++) blend(B, 46 - q, 8 + Math.round(q * 0.45), GLOW, (1 - q / 14) * 0.8);
      K.ell(B, 33, 14, 1.8, 1.8, () => hx('#ffffff'));
    }
    // curved space-station dome hull & deck
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const dx = (x - 28) / 22, dy = (y - 25) / 21, r = dx * dx + dy * dy;
      if (y < 7) bg[y * n + x] = y === 6 ? HULL[4] : y === 0 ? HULL[0] : HULL[1];
      else if (y >= FL + 4) bg[y * n + x] = y === FL + 4 ? HULL[4] : y === FL + 5 ? GLOW : (x % 6 === 0 ? HULL[0] : HULL[1]);
      else if (r > 1.05 && x > 12) bg[y * n + x] = r < 1.18 ? HULL[3] : HULL[1];
      else if (x < 13 && y >= 7 && y < FL + 4) {
        if (x < 5) bg[y * n + x] = x === 4 ? HULL[3] : y % 8 === 0 ? HULL[2] : HULL[1];
      }
    }
    // deck pad & anti-grav emitter under chair
    rect(B, 14, FL + 1, 34, 3, HULL[2]); rect(B, 14, FL + 1, 34, 1, HULL[3]);
    rect(B, CX - 5, FL + 2, 10, 2, GLOW); rect(B, CX - 3, FL + 2, 6, 1, hx('#ffffff'));
    // crescent holo-mirror
    for (let y = 14; y <= 24; y++) { put(B, 18, y, GLOW); put(B, 34, y, GLOW); }
    for (let x = 18; x <= 34; x++) { put(B, x, 14, GLOW); put(B, x, 24, GLOW); }
    shineAdd(bg, halo(n, CX, FL + 1, 12, 4, 0.4), GLOW, 0.35);
    const stars = Array.from({ length: 22 }, () => [LR.int(13, n - 2), LR.int(7, 30), LR.range(0, TAU)]);
    const floatHair = Array.from({ length: 8 }, () => ({ x: LR.range(16, 42), y: LR.range(10, 32), sp: LR.range(2, 5), ph: LR.range(0, TAU) }));
    const signStr = LR.pick(['ASTRO CUTS', 'STAR SALON', 'ORBIT CUTS']);
    const tx = Math.round((n - tw3(signStr)) / 2), signCells = [];
    text3((x, y) => signCells.push(x, y), signStr, tx, 1);
    const parts = Array.from({ length: 28 }, () => ({ on: 0, x: 0, y: 0, vx: 0, vy: 0, l: 0, m: 1, c: 0 }));
    let pIdx = 0, evCnt = 0, spin0 = -99, style = 0;
    const spawn = (x, y, vx, vy, m, c) => { const p = parts[pIdx++ % parts.length]; p.on = 1; p.x = x; p.y = y; p.vx = vx; p.vy = vy; p.l = m; p.m = m; p.c = c; };
    return (t, dt) => {
      const mapX = x => (flip ? n - 1 - x : x);
      for (const tp of g.input.taps()) {
        evCnt++; const mx = mapX(tp.x * n), my = tp.y * n;
        spin0 = t; style = (style + 1) % 5;
        for (let k = 0; k < 12; k++) {
          const a = K.hash(evCnt, k, seed) * TAU, sp = 5 + K.hash(evCnt, k + 15, seed) * 14;
          spawn(mx, my, Math.cos(a) * sp, Math.sin(a) * sp, 0.9, k & 1 ? GLOW : GLOW2);
        }
      }
      const dragOn = g.input.down && g.input.inside;
      const dmx = dragOn ? mapX(g.input.x * n) : -99, dmy = dragOn ? g.input.y * n : -99;
      if (dragOn) {
        evCnt++;
        const a = t * 6;
        spawn(dmx + Math.cos(a) * 3, dmy + Math.sin(a) * 3, -Math.sin(a) * 8, Math.cos(a) * 8, 0.65, GLOW2);
      }
      d.set(bg);
      // twinkling stars inside viewport
      for (const [sx, sy, ph] of stars) if (Math.sin(t * 2.5 + ph) > -0.3) put(g, sx, sy, Math.sin(t * 2.5 + ph) > 0.6 ? hx('#ffffff') : GLOW);
      // floating zero-G bottles & bobbing holographic barber pole
      for (let k = 0; k < 3; k++) {
        const bx = 20 + k * 6, by = 22 + Math.round(Math.sin(t * 1.8 + k * 2) * 1.4);
        rect(g, bx, by, 2, 3, k === 1 ? GLOW2 : GLOW); put(g, bx, by - 1, HULL[4]);
      }
      const pBob = Math.round(Math.sin(t * 2) * 1.3);
      rect(g, PX0, 12 + pBob, 4, 1, GLOW); rect(g, PX0, 34 + pBob, 4, 1, GLOW);
      for (let y = 13 + pBob; y < 34 + pBob; y++) for (let q = 0; q < 4; q++) {
        const s = ((y * 0.55 + POLE_ANG[q] * 4 + t * 2.4) % 4 + 4) % 4;
        if (s < 1.2) put(g, PX0 + q, y, GLOW2); else if (s < 2.1) put(g, PX0 + q, y, hx('#ffffff')); else if (s < 3.1) put(g, PX0 + q, y, GLOW);
      }
      // anti-grav hovering chair + thruster rings
      const spin = cl((t - spin0) / 1.5, 0, 1), turning = spin > 0 && spin < 1;
      const hover = Math.round(Math.sin(t * 2.4) * 1.2) + (turning ? Math.round(Math.sin(spin * Math.PI) * 4) : 0);
      const ang = spin < 1 ? (1 - Math.cos(spin * Math.PI)) / 2 : 0, view = Math.round(ang * 4) % 4;
      for (let r = 0; r < 2; r++) {
        const ry = FL - 1 - ((Math.floor(t * 5 + r * 3)) % 5);
        rect(g, CX - 4 + r, ry, 8 - r * 2, 1, r ? GLOW2 : GLOW);
      }
      const cy = 34 - hover;
      rect(g, CX - 5, cy, 10, 2, HULL[3]); rect(g, CX - 4, cy + 2, 8, 1, GLOW);
      if (view !== 2) { rect(g, CX - 6, 16 - hover, 12, 16, HULL[2]); rect(g, CX - 5, 16 - hover, 10, 1, GLOW); }
      for (let y = 23 - hover; y < cy; y++) {
        const hw = 4 + Math.round(((y - (23 - hover)) / Math.max(1, cy - 23 + hover)) * 3);
        rect(g, CX - hw, y, hw * 2, 1, y === 23 - hover ? GLOW : HULL[4]);
      }
      const hx0 = CX - 3, hy = 17 - hover;
      rect(g, hx0 - 1, hy - 1, 8, 8, INK);
      rect(g, hx0, hy, 6, 6, skin[1]); rect(g, hx0, hy, 1, 6, skin[2]);
      drawBarberHair(g, hx0, hy, style, hairC, GLOW2, view, INK);
      if (view === 2) { rect(g, CX - 6, 16 - hover, 12, 16, HULL[2]); rect(g, CX - 5, 16 - hover, 10, 1, GLOW); }
      // retro-visor astro barber
      const bx0 = CX + 8 + (turning ? 2 : 0), open = !turning && ((t * 7) | 0) % 2 === 0;
      rect(g, bx0 + 1, 31, 2, 9, HULL[2]); rect(g, bx0 + 4, 31, 2, 9, HULL[1]);
      rect(g, bx0 - 1, 20, 9, 12, INK);
      rect(g, bx0, 21, 7, 10, HULL[4]); rect(g, bx0 + 1, 23, 5, 2, GLOW);
      rect(g, bx0 - 1, 13, 9, 8, INK);
      rect(g, bx0, 14, 7, 6, HULL[4]); rect(g, bx0, 15, 4, 3, GLOW); put(g, bx0 + 1, 15, hx('#ffffff')); // visor
      if (!turning) {
        const ax = CX + 3, ay = 19 - hover;
        line(g, bx0, 23, ax + 1, ay + 1, HULL[3]);
        if (open) { put(g, ax, ay - 1, GLOW2); put(g, ax - 1, ay - 2, GLOW); put(g, ax, ay + 2, GLOW2); put(g, ax - 1, ay + 3, GLOW); }
        else { put(g, ax, ay, GLOW2); put(g, ax - 1, ay, hx('#ffffff')); }
      }
      // zero-gravity hair locks & stardust floating UPWARD (pulled toward drag cursor!)
      for (const fh of floatHair) {
        let fx = fh.x + Math.sin(t * 1.4 + fh.ph) * 2, fy = 34 - ((fh.y + t * fh.sp) % 24);
        if (dragOn) { fx += (dmx - fx) * 0.35; fy += (dmy - fy) * 0.35; }
        put(g, fx, fy, hairC); put(g, fx + 1, fy - 1, GLOW2);
      }
      for (const p of parts) if (p.on) {
        p.l -= dt; if (p.l <= 0) { p.on = 0; continue; }
        if (dragOn) { p.vx += (dmx - p.x) * 2.5 * dt; p.vy += (dmy - p.y) * 2.5 * dt; }
        p.x += p.vx * dt; p.y += p.vy * dt;
        blend(g, p.x, p.y, p.c, cl(p.l / p.m, 0, 1));
      }
      if (flip) mirror(g);
      for (let k = 0; k < signCells.length; k += 2) { const x = signCells[k], y = signCells[k + 1]; put(g, x + 1, y + 1, INK); put(g, x, y, GLOW); }
    };
  }

  add({
    name: 'Barber Shop', countTraits: ["Layout","Guest","Pole","Rare Find"], seed: 2, sizes: [50], fps: 12,
    interactive: 'Tap to spin the chair, restyle the haircut, puff talcum powder & turbo-spin the pole; hold and drag to blow a warm styling breeze across the shop.',
    recipe: 'Looking into a neighbourhood barber shop across changing skies, weather, and architectural layouts: warm globe lamps over the leather chair, snipping scissors, spinning striped pole, and waiting guests. Tap to spin the chair and cycle haircuts; drag to sweep a warm hairdryer breeze.',
    make(R, U, g) {
      const { n, d } = g;
      const leg = legOf(g, 'Barber Shop', ['Titanium Fade', 'Subzero Cuts', 'Cosmic Salon']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');
      if (leg) return [makeBarberTitanium, makeBarberCryo, makeBarberCosmic][leg.id](leg.R, U, g);

      const seed = R.int(1, 9999);
      const atmK = T(g, 'Atmosphere', wchoose(R, g, 'Evening', [['Evening', 30], ['Rainy Night', 26], ['Golden Sun', 22], ['Snowy Dusk', 16], ['Neon Midnight', 6]]));
      const layK = T(g, 'Layout', wchoose(R, g, 'Classic Window', [['Classic Window', 34], ['Twin Chairs', 26], ['Arched Parlour', 22], ['Corner Entry', 18]]));
      const frontK = T(g, 'Shopfront', wchoose(R, g, 'Emerald', [['Emerald', 28], ['Navy', 24], ['Burgundy', 22], ['Charcoal', 14], ['Cream', 12]]));
      const guestK = T(g, 'Guest', wchoose(R, g, 'Newspaper', [['Newspaper', 32], ['Shop Dog', 22], ['Coffee', 20], ['Quiet Bench', 14], ['Shop Cat', 12]]));
      const poleK = T(g, 'Pole', wchoose(R, g, 'Red & Blue', [['Red & Blue', 42], ['Crimson', 28], ['Brass & Fern', 18], ['Hot Towel', 12]]));
      const rf = rareOf(g, 'Barber Shop', 'Brass Scissors Sign', 'Window Pigeon');
      T(g, 'Rare Find', rf.label);

      const name = g.home ? (R(), 'BARBER') : R.pick(B_NAMES);
      const flip = g.home ? (R(), false) : R() < 0.5;
      const capeHex = g.home ? (R(), B_CAPES[0]) : R.pick(B_CAPES);
      const wallHex = g.home ? (R(), '#628a78') : R.pick(['#628a78', '#a68c72', '#6e869c', '#987c82']);
      const skins = B_SKINS.map(a => a.map(hx));
      const skC = g.home ? (R(), skins[0]) : R.pick(skins), skB = g.home ? (R(), skins[1]) : R.pick(skins), skW = R.pick(skins);
      const hairC = hx(g.home ? (R(), '#2a1a16') : R.pick(['#2a1a16', '#5a3a22', '#1c1824', '#8a6a4a']));
      const hairB = hx(g.home ? (R(), '#3a2a22') : R.pick(['#8a8a98', '#3a2a22', '#1c1824']));
      const cornerProp = poleK === 'Brass & Fern' ? 'Fern' : g.home ? (R(), 'Coat stand') : R.pick(['Coat stand', 'Fern', 'Radio']);

      const sun = atmK === 'Golden Sun', rain = atmK === 'Rainy Night', snow = atmK === 'Snowy Dusk', neon = atmK === 'Neon Midnight';
      // Light line: warm globe lamps inside are the focal brightness; exterior shifts cleanly per atmosphere
      const amb = hx(sun ? '#6e84a4' : rain ? '#121632' : snow ? '#1e304c' : neon ? '#101028' : '#222850');
      const key = hx(sun ? '#ffde9c' : '#ffcf88');
      const IN = ramp(['#563626', '#8a5838', '#c08854', '#e8b674', '#ffdaa0', '#fff4d8']);
      const wall = lit5(hx(wallHex), key, hx('#382e38'));
      const wains = lit5(hx('#644430'), key, hx('#302226'));
      const tileA = lit5(hx('#b8a890'), key, hx('#423438')), tileB = lit5(hx('#745e54'), key, hx('#32262c'));
      const front = lit5(mix(hx(B_FRONTS[frontK]), amb, sun ? 0.06 : 0.2), sun ? hx('#fff2d4') : key, amb);
      const gold = ramp(['#6a4a1a', '#b8862e', '#e8c060', '#fff0b0']);
      const chrome = ramp(['#3a3a4c', '#7a7a8c', '#b8b8c8', '#f0f0f6']);
      const leather = lit5(hx(frontK === 'Burgundy' ? '#2c5a52' : '#8a2a2a'), key, hx('#2a1822'));
      const capeC = lit5(mix(hx(capeHex), hx('#646484'), 0.14), key, hx('#423654'));
      const coat = lit5(hx('#eae6de'), key, hx('#625668'));
      const trous = lit5(hx('#2e3044'), key, hx('#1a1a2c')), trous2 = lit5(hx(g.home ? '#5a4a3a' : R.pick(['#5a4a3a', '#3a4a6a', '#4a5a3a'])), key, hx('#28202a'));
      const pole = B_POLES[poleK].map(hx), INK = hx('#141020');
      const street = lit5(mix(hx(sun ? '#baa894' : snow ? '#6c7c94' : '#363858'), amb, sun ? 0.12 : 0.35), key, amb);
      const neonC = hx('#ff5888'), neonL = hx('#ffc0d4'), snowC = hx('#e8eff8'), snowS = hx('#9eb2cc');

      // Structural geometry per Layout
      const twin = layK === 'Twin Chairs', arch = layK === 'Arched Parlour', corner = layK === 'Corner Entry';
      const DX1 = twin ? 4 : 6, PX0 = twin ? 5 : 8, W0 = twin ? 10 : arch ? 13 : corner ? 12 : 13;
      const W1 = arch ? 47 : corner ? 42 : 49, WT = 9, WB = 41, FL = 34;
      const CX = twin ? 20 : corner ? 24 : 27;
      const CX2 = 41;
      const BX = CX + 14;
      const bg = new Uint32Array(n * n), B = { n, d: bg };

      // Shopfront fascia & woodwork
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) bg[y * n + x] = y < 8 ? (y === 0 ? front[1] : y === 7 ? front[0] : y === 1 ? front[3] : front[2]) : y === 8 ? front[4] : front[1];

      // Corner Entry: sliver of street sky & brick alley wall on far right (x=43..49)
      if (corner) {
        const skyR = sun ? ramp(['#5c86b8', '#8ab0d4', '#d8cfa8', '#f6d89c']) : snow ? ramp(['#1a2a46', '#283e60', '#3c587a', '#5a7898']) : ramp(['#121632', '#1c2248', '#2a3060', '#3e4276']);
        for (let y = 0; y < 45; y++) for (let x = W1 + 1; x < n; x++) {
          if (y < 22) bg[y * n + x] = skyR[cl(Math.floor(y / 6), 0, 3)];
          else bg[y * n + x] = brickAt(x, y) ? front[0] : mix(front[1], amb, 0.35);
        }
        // hanging vintage street lantern on bracket
        rect(B, W1 + 1, 10, 4, 1, INK); put(B, W1 + 4, 11, INK);
        rect(B, W1 + 3, 12, 3, 3, IN[5]); rect(B, W1 + 3, 11, 3, 1, INK); rect(B, W1 + 3, 15, 3, 1, INK);
        shineAdd(bg, halo(n, W1 + 4, 13, 7, 3), IN[3], sun ? 0.15 : 0.45);
      }

      // Interior wall, wainscot, floor tiles
      for (let y = WT + 1; y < WB; y++) for (let x = W0 + 1; x <= W1; x++) {
        let c;
        if (y < 26) c = y === WT + 1 ? wall[0] : wall[1];
        else if (y < FL) c = y === 26 ? wains[4] : y === 27 ? wains[3] : (x % 6 === 0 ? wains[1] : wains[2]);
        else {
          const checker = twin ? (((x + y) >> 1) & 1) : (((x >> 1) + ((y - FL) >> 1)) & 1);
          c = (checker ? tileA : tileB)[(y - FL) < 2 ? 1 : 2];
        }
        bg[y * n + x] = c;
      }

      // Mirrors & shelves (tailored per Layout!)
      const mirL = hx('#86989c'), mirD = hx('#6a7c82'), mirHi = hx('#d8e4e0');
      const drawMirror = (x0, x1, y0, y1, oval) => {
        for (let y = y0 - 1; y <= y1 + 1; y++) for (let x = x0 - 1; x <= x1 + 1; x++) {
          if (oval) {
            const dx = (x - (x0 + x1) / 2) / ((x1 - x0) / 2 + 1), dy = (y - (y0 + y1) / 2) / ((y1 - y0) / 2 + 1), r = dx * dx + dy * dy;
            if (r > 1.05) continue;
            bg[y * n + x] = r > 0.78 ? (dy < 0 ? gold[3] : gold[1]) : y < y0 + 3 ? mirL : mirD;
          } else {
            const fr = y === y0 - 1 || y === y1 + 1 || x === x0 - 1 || x === x1 + 1;
            bg[y * n + x] = fr ? (y === y0 - 1 ? gold[2] : gold[1]) : y < y0 + 3 ? mirL : mirD;
          }
        }
        for (let y = y0; y <= y1; y++) { const x = x0 + 4 + (y1 - y); if (x <= x1 && bg[y * n + x] !== wall[1]) bg[y * n + x] = mirHi; }
      };
      if (twin) {
        drawMirror(14, 26, 14, 23, false);
        drawMirror(34, 46, 14, 23, false);
      } else if (arch) {
        drawMirror(21, 35, 13, 24, true);
        // brass wall sconces flanking oval mirror
        for (const sx of [17, 39]) { rect(B, sx, 18, 1, 3, gold[2]); rect(B, sx - 1, 16, 3, 2, IN[5]); shineAdd(bg, halo(n, sx, 17, 7, 3), IN[3], 0.35); }
      } else if (corner) {
        drawMirror(21, 38, 13, 23, false);
        // round ticking clock face on left wall (clear of barber!)
        K.ell(B, 16.5, 16.5, 3.2, 3.2, (x, y, nx, ny) => (nx * nx + ny * ny > 0.65 ? wains[4] : hx('#f4ecd8')));
      } else {
        drawMirror(17, 46, 13, 24, false);
      }

      // Shelf & tonic bottles
      const sh0 = twin ? 13 : arch ? 18 : 16, sh1 = twin ? 46 : corner ? 32 : 45;
      rect(B, sh0, 25, sh1 - sh0 + 1, 1, wains[4]);
      const bottleCols = ['#3a8a5a', '#c8783a', '#8a3a5a', '#e8d8a0', '#3a6ac0'].map(hx);
      for (let bx = sh0 + 1; bx < sh1 - 1;) {
        const k = (K.hash(bx, 3, seed) * 5) | 0, h = 2 + ((K.hash(bx, 4, seed) * 2) | 0);
        if (K.hash(bx, 5, seed) < 0.7) { rect(B, bx, 25 - h, 2, h, bottleCols[k]); put(B, bx, 25 - h, mix(bottleCols[k], IN[5], 0.5)); put(B, bx, 24 - h, INK); }
        bx += 3 + ((K.hash(bx, 6, seed) * 2) | 0);
      }

      // Door panel
      for (let y = WT; y < 45; y++) for (let x = 0; x <= DX1; x++) {
        const glass = x >= 1 && x <= DX1 - 1 && y >= WT + 2 && y < 30;
        bg[y * n + x] = glass ? (y < WT + 4 ? IN[2] : IN[3]) : x === DX1 ? front[0] : y === 30 || y === WT + 1 ? front[3] : front[2];
      }
      if (DX1 >= 5) { rect(B, 1, 16, 4, 4, hx('#f0e8d8')); rect(B, 2, 17, 2, 1, hx('#b83a3a')); put(B, 2, 15, INK); }
      put(B, DX1 - 1, 33, gold[2]); put(B, DX1 - 1, 34, gold[1]);

      // Arched Parlour: curved arch spandrels + warm stained transom fanlight
      if (arch) {
        for (let y = WT + 1; y <= WT + 4; y++) for (let x = W0 + 1; x <= W1; x++) {
          const edge = Math.min(x - W0, W1 - x + 1);
          if (edge + (y - WT) <= 5) bg[y * n + x] = front[2];
          else if (y <= WT + 3) bg[y * n + x] = (x % 5 === 0) ? front[3] : (x % 10 < 5 ? IN[3] : mix(IN[4], gold[2], 0.4));
        }
        rect(B, W0 + 1, WT + 4, W1 - W0, 1, front[3]);
      }

      // Window frame, stall riser, pavement
      for (let x = W0; x <= W1; x++) { bg[WT * n + x] = front[3]; bg[WB * n + x] = front[4]; }
      for (let y = WT; y <= WB; y++) { bg[y * n + W0] = front[3]; if (W1 < n - 1) bg[y * n + W1] = front[3]; }
      for (let y = WB + 1; y < 45; y++) for (let x = W0; x <= W1; x++) bg[y * n + x] = y === WB + 1 ? front[1] : (x + (y & 1)) % 5 === 0 ? front[0] : front[2];
      for (let y = 45; y < n; y++) for (let x = 0; x < n; x++) bg[y * n + x] = y === 45 ? street[4] : (x + (y - 45) * 3) % 9 === 0 ? street[0] : y < 47 ? street[2] : street[1];
      shineAdd(bg, halo(n, (W0 + W1) / 2, 46, 22, 4, 0.25), IN[2], sun ? 0.14 : rain ? 0.44 : 0.36);
      if (neon) shineAdd(bg, halo(n, W1 - 5, 19, 10, 4), neonC, 0.28);

      // Golden Sun diagonal sunbeam baked softly onto interior
      if (sun) {
        for (let y = WT + 1; y < WB; y++) for (let x = W0 + 1; x <= W1; x++) {
          const band = x - (y - WT) * 0.65;
          if (band > W0 + 3 && band < W0 + 16) bg[y * n + x] = addL(bg[y * n + x], hx('#ffd88a'), 0.22);
        }
      }
      // Snow ledges for Snowy Dusk
      if (snow) {
        for (let x = 0; x < n; x++) {
          bg[x] = snowC; if ((x + seed) % 3 !== 0) bg[n + x] = snowS;
          if (x >= W0 && x <= W1) bg[(WB - 1) * n + x] = (x & 1) ? snowC : snowS;
          if (x % 4 !== 0) bg[45 * n + x] = snowC;
        }
      }

      // Pole brackets & caps
      const PT = 12, PB = 36, pw = twin ? 3 : 4;
      rect(B, PX0 - 1, PT - 2, pw + 2, 2, chrome[2]); rect(B, PX0, PT - 4, pw, 2, chrome[2]); rect(B, PX0 + 1, PT - 5, Math.max(1, pw - 2), 1, snow ? snowC : chrome[3]);
      rect(B, PX0 - 1, PB, pw + 2, 2, chrome[1]); rect(B, PX0 - 1, PB, pw + 2, 1, chrome[2]);

      // Globe lamps glow
      const lamps = twin ? [20, 41] : arch ? [28] : corner ? [24] : [CX - 3, CX + 13];
      for (const lx of lamps) shineAdd(bg, halo(n, lx, 12, 11, 4), IN[3], 0.30);

      // Gilt fascia sign (centered cleanly on shopfront width even in Corner Entry)
      const fSpan = corner ? W1 : n;
      const tx = (flip ? n - fSpan : 0) + Math.round((fSpan - tw3(name)) / 2), signCells = [];
      text3((x, y) => signCells.push(x, y), name, tx, 1);

      const pile = Array.from({ length: 7 }, (_, k) => [CX - 5 + ((K.hash(k, 1, seed) * 14) | 0), FL + 3 + ((K.hash(k, 2, seed) * 4) | 0)]);
      const drops = Array.from({ length: rain ? 28 : snow ? 24 : sun ? 10 : 0 }, () => ({ x: R(), y: R(), sp: R.range(0.75, 1.25), ph: R.range(0, TAU) }));
      const parts = Array.from({ length: 34 }, () => ({ on: 0, x: 0, y: 0, vx: 0, vy: 0, l: 0, m: 1, c: 0, k: 0 }));
      let pIdx = 0, evCnt = 0, spin0 = -99, hairStyle = 0, poleBoost = 0, bellT = -99, alertT = -99, breeze = 0;
      const spawn = (x, y, vx, vy, m, c, k = 0) => { const p = parts[pIdx++ % parts.length]; p.on = 1; p.x = x; p.y = y; p.vx = vx; p.vy = vy; p.l = m; p.m = m; p.c = c; p.k = k; };

      return (t, dt) => {
        const mapX = x => (flip ? n - 1 - x : x);
        for (const tp of g.input.taps()) {
          evCnt++;
          const mx = mapX(tp.x * n), my = tp.y * n;
          spin0 = t; alertT = t; bellT = t; poleBoost = 2.4;
          hairStyle = (hairStyle + 1) % 5;
          // talcum powder cloud + hair snips around chair + bright sparkles at tap point
          for (let k = 0; k < 10; k++) {
            const a = K.hash(evCnt, k, seed) * TAU, sp = 6 + K.hash(evCnt, k + 16, seed) * 14;
            spawn(CX + (K.hash(evCnt, k + 32, seed) - 0.5) * 6, 19, Math.cos(a) * sp, Math.sin(a) * sp - 5, 0.85, k % 3 === 0 ? hairC : hx('#f6f2ea'), k % 3 === 0 ? 1 : 0);
          }
          for (let k = 0; k < 6; k++) {
            const a = K.hash(evCnt, k + 50, seed) * TAU, sp = 5 + K.hash(evCnt, k + 60, seed) * 10;
            spawn(mx, my, Math.cos(a) * sp, Math.sin(a) * sp - 3, 0.65, k & 1 ? IN[5] : gold[3], 2);
          }
        }
        const dragOn = g.input.down && g.input.inside;
        if (dragOn) {
          evCnt++;
          const mx = mapX(g.input.x * n), my = g.input.y * n;
          breeze = cl(breeze + dt * 5, 0, 1); poleBoost = Math.max(poleBoost, 1.2);
          spawn(mx, my, 12 + K.hash(evCnt, 1, seed) * 8, (K.hash(evCnt, 2, seed) - 0.5) * 8, 0.55, IN[5], 0);
          spawn(mx, my, 8, -3 + (K.hash(evCnt, 3, seed) - 0.5) * 6, 0.5, hx('#dceeff'), 2);
        } else breeze = Math.max(0, breeze - dt * 3);
        poleBoost = Math.max(0, poleBoost - dt * 1.5);

        d.set(bg);
        // spinning barber pole (+ turbo shimmer)
        for (let y = PT; y < PB; y++) for (let q = 0; q < pw; q++) {
          const s = ((y * 0.5 + POLE_ANG[q] * 4 + t * (1.7 + poleBoost * 4.5)) % 4 + 4) % 4, c = pole[s | 0];
          let col = q === 0 ? mix(c, front[0], 0.35) : q === pw - 1 ? mix(c, front[0], 0.45) : q === 1 ? mix(c, IN[5], 0.16) : c;
          if (poleBoost > 0.4 && ((y + ((t * 24) | 0)) % 7 === 0)) col = mix(col, IN[5], 0.55);
          d[y * n + PX0 + q] = col;
        }
        // door bell sparkle ring when tapped
        if (t - bellT < 0.7 && DX1 >= 4) {
          const p = (t - bellT) / 0.7;
          put(g, DX1 - 2, WT + 2, gold[3]);
          blend(g, DX1 - 3 - p * 2, WT + 2, IN[5], 1 - p);
          blend(g, DX1 - 1 + p * 2, WT + 2, IN[5], 1 - p);
        }
        // neon midnight OPEN sign humming in window corner
        if (neon) {
          const flick = K.hash(4, (t * 8) | 0, seed) > 0.08;
          const nx0 = W1 - 8, ny0 = 14;
          rect(g, nx0 - 1, ny0 - 1, 8, 5, INK);
          if (flick) {
            rect(g, nx0, ny0, 6, 1, neonC); rect(g, nx0, ny0 + 2, 6, 1, neonC);
            put(g, nx0 + 1, ny0 + 1, neonL); put(g, nx0 + 3, ny0 + 1, neonL); put(g, nx0 + 5, ny0 + 1, neonL);
          }
        }
        // corner entry ticking clock hands
        if (corner) {
          const a1 = t * 0.6, a2 = t * 0.08;
          put(g, 16, 16, INK);
          put(g, Math.round(16.5 + Math.cos(a1) * 2), Math.round(16.5 + Math.sin(a1) * 2), INK);
          put(g, Math.round(16.5 + Math.cos(a2) * 1.4), Math.round(16.5 + Math.sin(a2) * 1.4), hx('#b83228'));
        }
        // hanging globe lamps (sway slightly with drag breeze)
        const lSway = Math.round(Math.sin(t * 7) * breeze * 1.4);
        for (const lx of lamps) {
          const yTop = arch ? WT + 5 : WT + 1, yBulb = arch ? 15 : 12;
          for (let y = yTop; y < yBulb; y++) put(g, lx + (y > yBulb - 2 ? lSway : 0), y, wains[0]);
          rect(g, lx - 1 + lSway, yBulb, 3, 2, IN[5]); put(g, lx - 1 + lSway, yBulb + 1, IN[4]); put(g, lx + 1 + lSway, yBulb + 1, IN[3]);
        }

        // Main barber chair + customer
        const spin = cl((t - spin0) / 1.5, 0, 1), turning = spin > 0 && spin < 1;
        const ang = spin < 1 ? (1 - Math.cos(spin * Math.PI)) / 2 : 0, view = Math.round(ang * 4) % 4;
        const fw = view === 0 || view === 2 ? 1 : 0.7;
        rect(g, CX - 4, FL + 4, 9, 1, chrome[1]); rect(g, CX - 3, FL + 3, 7, 1, chrome[2]); rect(g, CX - 1, FL - 1, 2, 4, chrome[2]); put(g, CX - 1, FL - 1, chrome[3]);
        const drawBack = (front0) => {
          const w = Math.round(6 * fw);
          for (let y = 15; y < 30; y++) for (let x = CX - w; x < CX + w; x++) put(g, x, y, y === 15 ? leather[3] : x === CX - w ? leather[3] : x === CX + w - 1 ? leather[0] : (x + y) % 4 === 0 && y > 16 ? leather[1] : leather[2]);
          if (!front0) rect(g, CX - w + 1, 16, w * 2 - 2, 1, leather[4]);
        };
        if (view !== 2) drawBack(true);
        rect(g, CX - 3, FL - 1, 2, 3, trous2[2]); rect(g, CX + 1, FL - 1, 2, 3, trous2[1]); rect(g, CX - 3, FL + 2, 2, 1, INK); rect(g, CX + 1, FL + 2, 2, 1, INK);
        rect(g, CX - 5, FL + 1, 10, 1, chrome[2]);
        for (let y = 22; y < FL; y++) {
          const u = (y - 22) / (FL - 22), hw = Math.round((4 + u * 3) * (view % 2 ? 0.85 : 1));
          for (let x = CX - hw; x < CX + hw; x++) {
            const e = x - (CX - hw);
            put(g, x, y, y === 22 ? capeC[4] : y === FL - 1 ? capeC[1] : e === 0 ? capeC[3] : x === CX + hw - 1 ? capeC[1] : (e === 3 || x === CX + 2) && y > 25 ? capeC[1] : capeC[2]);
          }
        }
        {
          const hx0 = CX - 3, hy = 16, sk = skC;
          rect(g, hx0, hy, 6, 6, sk[1]); rect(g, hx0, hy, 1, 6, sk[2]);
          put(g, CX - 1, 22, sk[0]); put(g, CX, 22, sk[0]);
          drawBarberHair(g, hx0, hy, hairStyle, hairC, mix(hairC, IN[4], 0.32), view, INK);
          if (view === 0) { put(g, hx0 + 2, hy + 5, sk[0]); put(g, hx0 + 3, hy + 5, sk[0]); }
        }
        if (view === 2) drawBack(false);

        // Barber snipping
        {
          const x0 = CX + 7 + (turning ? 2 : 0), snipping = !turning && K.hash(7, (t / 1.5) | 0, seed) > 0.22, open = snipping && ((t * 8) | 0) % 2 === 0;
          const sk = skB, lean = turning ? 0 : 1;
          rect(g, x0 + 2, 30, 2, FL + 5 - 30, trous[2]); rect(g, x0 + 4, 30, 2, FL + 5 - 30, trous[1]); rect(g, x0 + 1, FL + 5, 3, 1, INK); rect(g, x0 + 4, FL + 5, 3, 1, INK);
          for (let y = 19; y < 31; y++) for (let x = x0 + 1; x < x0 + 7; x++) put(g, x - (y < 23 ? lean : 0), y, x === x0 + 1 ? coat[4] : x === x0 + 6 ? coat[1] : x === x0 + 4 && y > 21 ? coat[2] : coat[3]);
          put(g, x0 + 2 - lean, 23, chrome[1]); put(g, x0 + 2, 26, chrome[1]);
          const hy = 13, hx0 = x0 + 1 - lean;
          rect(g, hx0, hy, 5, 6, sk[1]); rect(g, hx0, hy + 1, 1, 4, sk[2]);
          rect(g, hx0 + 1, hy, 4, 2, hairB); rect(g, hx0 + 3, hy + 2, 2, 3, hairB);
          put(g, hx0 + 1, hy + 2, INK); put(g, hx0 - 1, hy + 3, sk[1]); rect(g, hx0, hy + 4, 2, 1, hairB);
          if (turning) { rect(g, x0 + 1, 21, 1, 7, coat[2]); put(g, x0 + 1, 28, sk[1]); }
          else {
            const ax = CX + 3, ay = 18 + ((K.hash(8, (t / 1.5) | 0, seed) * 3) | 0);
            line(g, x0 + 1, 21, ax + 2, ay + 1, coat[2]); line(g, x0 + 1, 22, ax + 2, ay + 2, coat[3]);
            rect(g, ax + 1, ay, 2, 2, sk[1]);
            if (open) { put(g, ax, ay - 1, chrome[3]); put(g, ax - 1, ay - 2, chrome[3]); put(g, ax, ay + 2, chrome[2]); put(g, ax - 1, ay + 3, chrome[2]); }
            else { put(g, ax, ay, chrome[3]); put(g, ax - 1, ay, chrome[3]); put(g, ax - 2, ay + 1, chrome[2]); }
          }
          if (!turning) for (let k = 0; k < 3; k++) {
            const per = 1.5, p = ((t + k * per / 3) % per) / per, born = Math.floor((t + k * per / 3) / per);
            if (K.hash(9, born * 3 + k, seed) < 0.35) continue;
            const x = CX + 3 + Math.round(Math.sin(p * 6 + k) + breeze * p * 5), y = 21 + Math.round(p * (FL + 3 - 21));
            rect(g, x, y, 2, 1, hairC); put(g, x + 1, y + 1, hairC);
          }
        }
        for (const [x, y] of pile) { put(g, x, y, hairC); put(g, x + 1, y, mix(hairC, tileA[2], 0.4)); }

        // Twin Chairs: second reclined chair with warm hot-towel steam shave!
        if (twin) {
          rect(g, CX2 - 3, FL + 3, 7, 1, chrome[2]); rect(g, CX2 - 1, FL - 1, 2, 4, chrome[2]);
          rect(g, CX2 - 5, 19, 10, 12, leather[2]); rect(g, CX2 - 5, 19, 10, 1, leather[3]);
          rect(g, CX2 - 4, 24, 8, 9, coat[3]); rect(g, CX2 - 4, 24, 8, 1, coat[4]);
          // towel-wrapped face + rising steam wisps
          rect(g, CX2 - 2, 18, 5, 5, hx('#f4efe6')); rect(g, CX2 - 2, 20, 5, 1, hx('#d8d0c4'));
          for (let k = 0; k < 3; k++) {
            const p = ((t * 0.7 + k / 3) % 1);
            blend(g, CX2 - 1 + k + Math.round(Math.sin(p * 5 + k) * 0.8), 17 - Math.round(p * 5), IN[5], (1 - p) * 0.55);
          }
        } else {
          // Corner prop (coat stand, fern, radio, or hot-towel cabinet)
          const x0 = W0 + 2;
          if (poleK === 'Hot Towel') {
            rect(g, x0, 22, 5, 7, chrome[2]); rect(g, x0 + 1, 23, 3, 5, IN[3]); rect(g, x0 + 1, 24, 3, 1, hx('#f4efe6')); rect(g, x0 + 1, 26, 3, 1, hx('#f4efe6'));
            const sp = (t * 0.9) % 1; blend(g, x0 + 2, 21 - Math.round(sp * 4), IN[5], (1 - sp) * 0.5);
          } else if (cornerProp === 'Coat stand') {
            rect(g, x0 + 2, 14, 1, FL + 3 - 14, wains[1]); rect(g, x0, FL + 3, 5, 1, wains[0]); rect(g, x0, 14, 5, 1, wains[2]);
            rect(g, x0 - 1, 15, 4, 9, trous2[1]); rect(g, x0 - 1, 15, 1, 9, trous2[3]);
            rect(g, x0 + 1, 12, 4, 2, hx('#3a3044')); rect(g, x0, 13, 6, 1, hx('#2a2034'));
          } else if (cornerProp === 'Fern') {
            rect(g, x0, 29, 5, 1, wains[3]); rect(g, x0 + 1, 30, 1, FL + 3 - 30, wains[0]); rect(g, x0 + 3, 30, 1, FL + 3 - 30, wains[0]);
            rect(g, x0, 25, 5, 4, hx('#b8603c')); rect(g, x0, 25, 5, 1, hx('#e08858'));
            for (let k = 0; k < 6; k++) { const a = -2.6 + k * 0.9 + Math.sin(t * 0.9 + k + breeze * 3) * (0.09 + breeze * 0.18); line(g, x0 + 2, 24, x0 + 2 + Math.cos(a) * 3.5, 24 + Math.sin(a) * 6, k & 1 ? hx('#3e7e3c') : hx('#5e9c4e')); }
          } else {
            rect(g, x0 - 1, 22, 6, 1, wains[4]); rect(g, x0, 18, 5, 4, hx('#c8b080')); rect(g, x0 + 1, 19, 2, 2, hx('#8a7050')); put(g, x0 + 4, 19, IN[5]); line(g, x0 + 4, 17, x0 + 6, 13, INK);
          }
          // Waiting bench & guest (if space inside window!)
          if (!corner) {
            const bW = arch ? 6 : 8, bx2 = arch ? 40 : BX;
            rect(g, bx2, 29, bW, 2, wains[3]); rect(g, bx2, 29, bW, 1, wains[4]); rect(g, bx2 + 1, 31, 1, FL + 3 - 31, wains[0]); rect(g, bx2 + bW - 2, 31, 1, FL + 3 - 31, wains[0]);
            const alert = t - alertT < 1.5;
            if (guestK === 'Newspaper') {
              const sk = skW, gx = bx2 + 1, look = alert || K.hash(10, (t / 3) | 0, seed) > 0.72;
              rect(g, gx, 19, 4, 5, sk[1]); rect(g, gx, 19, 4, 2, hairB === hairC ? hx('#4a3a2a') : hairC);
              put(g, gx + 1, 21, INK); // eyes clearly visible above paper!
              rect(g, gx, 24, 5, 5, trous2[2]); rect(g, gx + 1, 29, 4, 1, trous[2]); rect(g, gx + 3, 30, 2, FL + 2 - 30, trous[2]);
              const py = look ? 25 : 22;
              rect(g, gx + 2, py, 5, 5, hx('#ece4d0')); rect(g, gx + 3, py + 1, 3, 1, hx('#a89a88')); rect(g, gx + 3, py + 3, 3, 1, hx('#a89a88'));
            } else if (guestK === 'Coffee') {
              const sk = skW, gx = bx2 + 1;
              rect(g, gx, 19, 4, 5, sk[1]); rect(g, gx, 19, 4, 2, hairC); put(g, gx + 1, 21, INK);
              rect(g, gx, 24, 5, 5, hx('#8a4648')); rect(g, gx + 3, 30, 2, FL + 2 - 30, trous[2]);
              rect(g, gx + 4, alert ? 23 : 25, 2, 2, hx('#f4efe4'));
              const sp = (t * 0.9) % 1; blend(g, gx + 4, (alert ? 22 : 24) - Math.round(sp * 3), IN[5], 0.55 * (1 - sp));
            } else if (guestK === 'Shop Dog') {
              const gx = bx2 + 1, wag = ((t * (alert ? 10 : 4)) | 0) & 1, hop = alert && ((t * 8) | 0) & 1 ? -1 : 0;
              rect(g, gx + 1, 33 + hop, 4, 4, hx('#b87a44')); rect(g, gx, 30 + hop, 3, 3, hx('#c88a50'));
              put(g, gx + 2, 31 + hop, hx('#6a4022')); put(g, gx + 1, 31 + hop, INK); // floppy ear & eye
              put(g, gx + 5, 33 + hop - wag, hx('#b87a44'));
            } else if (guestK === 'Shop Cat') {
              const gx = bx2 + 1, str = alert ? -1 : 0;
              rect(g, gx + 1, 26 + str, 4, 3, hx('#d47a38')); rect(g, gx, 25 + str, 3, 2, hx('#e8944c'));
              put(g, gx, 24 + str, hx('#e8944c')); put(g, gx + 2, 24 + str, hx('#e8944c')); put(g, gx + 1, 26 + str, INK);
              put(g, gx + 5, 26 + str - (((t * 2) | 0) & 1), hx('#d47a38'));
            } else {
              rect(g, bx2 + 1, 27, 4, 2, hx('#c8bca4')); rect(g, bx2 + 1, 27, 4, 1, hx('#e8e0cc'));
            }
          }
        }

        // Glass glints
        for (let y = WT + 1; y < WB; y++) for (let x = W0 + 1; x <= W1; x++) {
          const sl = (x + (WB - y) * 0.8) % 40;
          if (sl > 4 && sl < 6.0) d[y * n + x] = mix(d[y * n + x], IN[5], sun ? 0.28 : 0.16);
        }

        // Atmosphere weather & wet pavement reflections
        if (rain) {
          for (let y = 46; y < n; y++) for (let x = W0 + 1; x < W1; x += 2) {
            const wob = Math.round(Math.sin(y * 1.6 + t * 2) * 0.5);
            if ((x + wob) % 3 !== 0) d[y * n + x] = mix(d[y * n + x], neon && x > W1 - 10 ? neonC : IN[3], 0.25);
          }
          for (const r of drops) {
            const y = ((r.y * n + t * 18 * r.sp) % n), x = Math.round(((r.x * n + y * 0.22 + breeze * 3) % n + n) % n);
            blend(g, x, y, hx('#9ab4dc'), 0.45); blend(g, x, y + 1, hx('#b8ccf0'), 0.35);
          }
        } else if (snow) {
          for (const r of drops) {
            const y = ((r.y * n + t * 6.5 * r.sp) % n), x = Math.round(((r.x * n + Math.sin(t * 1.5 + r.ph) * 2.2 + breeze * 4) % n + n) % n);
            put(g, x, y, snowC);
          }
        } else if (sun) {
          for (const r of drops) {
            const x = W0 + 2 + ((r.x * 26 + t * 2.2 * r.sp + breeze * 5) % 26), y = WT + 3 + ((r.y * 24 + Math.sin(t * 1.8 + r.ph) * 2) % 24);
            blend(g, x, y, IN[5], 0.55);
          }
        }

        // Interactive particles (talcum puffs, hair snips, sparkles, breeze bubbles)
        for (const p of parts) if (p.on) {
          p.l -= dt; if (p.l <= 0) { p.on = 0; continue; }
          if (dragOn) { p.vx += 8 * dt; p.vy -= 4 * dt; }
          p.x += p.vx * dt; p.y += p.vy * dt; p.vy += (p.k === 1 ? 18 : 6) * dt;
          const a = cl(p.l / p.m, 0, 1);
          blend(g, p.x, p.y, p.c, a);
          if (p.k === 0 && a > 0.45) blend(g, p.x + 1, p.y, p.c, a * 0.6);
        }

        // Rare Find overlays
        if (rf.tier === 1) {
          // Rare · Brass Scissors Sign: gleaming gilded hanging barber's brass scissors emblem swaying gently outside the window!
          const sx1 = cl(W0 + 6, 14, W1 - 6), sy1 = WT + 3;
          const sw = Math.sin(t * 2.2) > 0.4 ? 1 : Math.sin(t * 2.2) < -0.4 ? -1 : 0;
          // brass chain & sign bracket
          put(g, sx1, WT + 1, gold[2]); put(g, sx1, WT + 2, gold[1]);
          // gilded hanging scissors rings + crossed blades
          put(g, sx1 - 2 + sw, sy1, gold[3]); put(g, sx1 - 3 + sw, sy1 + 1, gold[2]); put(g, sx1 - 2 + sw, sy1 + 2, gold[1]);
          put(g, sx1 + 2 + sw, sy1, gold[3]); put(g, sx1 + 3 + sw, sy1 + 1, gold[2]); put(g, sx1 + 2 + sw, sy1 + 2, gold[1]);
          put(g, sx1 - 1 + sw, sy1 + 2, gold[2]); put(g, sx1 + 1 + sw, sy1 + 2, gold[2]);
          put(g, sx1 + sw, sy1 + 3, 0xffffffff); // pivot glint!
          put(g, sx1 - 1 + sw, sy1 + 4, gold[3]); put(g, sx1 - 2 + sw, sy1 + 5, gold[2]);
          put(g, sx1 + 1 + sw, sy1 + 4, gold[3]); put(g, sx1 + 2 + sw, sy1 + 5, gold[2]);
          if ((Math.floor(t * 4) % 3) === 0) put(g, sx1 + 2 + sw, sy1 + 5, 0xffffffff);
        } else if (rf.tier === 2) {
          // Secret · Window Pigeon: plump curious city pigeon perched right on the exterior windowsill peering into the shop!
          const px1 = cl(W0 + 7, 15, W1 - 8), py1 = WB;
          const bob = (Math.floor(t * 3.5) % 4 === 0) ? 1 : 0;
          const pB = hx('#7a8498'), pL = hx('#bcc6d6'), pD = hx('#3c4252'), pN = hx('#4ea89e');
          // perched orange toes on sill
          put(g, px1, py1, hx('#e87842')); put(g, px1 + 2, py1, hx('#e87842'));
          // plump rounded body & barred wing
          rect(g, px1 - 1, py1 - 3, 5, 3, pB);
          rect(g, px1, py1 - 2, 3, 1, pL);
          put(g, px1 - 2, py1 - 2, pD); put(g, px1 - 3, py1 - 1, pD);
          // iridescent teal neck + bobbing head peering in + beak
          rect(g, px1 + 2, py1 - 5 + bob, 2, 2, pN);
          rect(g, px1 + 2, py1 - 6 + bob, 3, 2, pL);
          put(g, px1 + 3, py1 - 6 + bob, INK);
          put(g, px1 + 5, py1 - 5 + bob, hx('#f0b070'));
        }

        if (flip) mirror(g);
        for (let k = 0; k < signCells.length; k += 2) { const x = signCells[k], y = signCells[k + 1]; put(g, x + 1, y + 1, front[0]); }
        for (let k = 0; k < signCells.length; k += 2) { const x = signCells[k], y = signCells[k + 1]; put(g, x, y, y < 3 ? gold[3] : gold[2]); }
      };
    },
  });
  // ------------------------------------------------------------------ Corner Shop
  const C_AWNINGS = {
    Emerald: ['#1c563a', '#2c8452', '#ece2ca'],
    Crimson: ['#761e24', '#be3630', '#f0e4cc'],
    Cobalt: ['#1c386a', '#2e5aa0', '#eae4d4'],
    Mustard: ['#6e4c14', '#c89226', '#f2e8cc'],
    'Coral Mint': ['#9a3c3c', '#e06e5c', '#bfe4d0'],
  };
  const C_FRUIT = {
    Oranges: ['#843410', '#d8641a', '#f89628', '#ffca78'],
    Apples: ['#681420', '#b82a2a', '#e04a3a', '#ff8c6c'],
    Lemons: ['#886810', '#d0a820', '#f4d84a', '#fff4a0'],
    Limes: ['#26561c', '#46842c', '#76b43e', '#b8dc74'],
    Berries: ['#48163a', '#8e2858', '#d24c7a', '#ff9ab8'],
    Melons: ['#1c4c2a', '#2e7840', '#58a65a', '#e85a5a'],
    Squash: ['#6c2e12', '#b8541c', '#e87e28', '#ffc268'],
  };
  const C_CATS = {
    'Ginger Cat': ['#6a3414', '#c46a2a', '#f2a452'],
    'Tuxedo Cat': ['#141224', '#262234', '#ece8de'],
    'Black Cat': ['#121020', '#221e30', '#48405a'],
    'Tabby Cat': ['#3a343c', '#6e6672', '#a8a0a8'],
  };
  const C_NAMES = ['CORNER SHOP', 'GROCER', 'FRUIT & VEG', 'LATE SHOP', 'STORES', '24H MART'];
  const ORANGE = K.spr(['.o.', 'ooo', '.o.']);
  const fruitAt = (dst, x, y, Fr, lit) => K.blit(dst, ORANGE, x, y, (ch, q, r) => (r === 0 && q === 1 ? Fr[3] : r === 2 && q === 1 ? Fr[0] : q === 0 ? Fr[1] : lit && q === 1 && r === 1 ? Fr[3] : Fr[2]));

  // ---- Corner Shop Legendary 0: Vector Bodega (Laser Wireframe Matrix)
  function makeCornerVector(LR, U, g) {
    const { n, d } = g, seed = LR.int(1, 9999);
    const vecK = T(g, 'Vector', wpick(LR, [['Cyan & Amber', 40], ['Magenta & Ice', 35], ['Solar Gold & Blue', 25]]));
    const matK = T(g, 'Matrix', wpick(LR, [['Horizon Grid', 40], ['Circuit Bus', 35], ['Data Rain', 25]]));
    const scnK = T(g, 'Scanner', wpick(LR, [['Vertical Laser', 40], ['Diagonal Sweep', 35], ['Radar Pulse', 25]]));
    const flip = LR() < 0.5;
    const VP = {
      'Cyan & Amber': { v0: hx('#040716'), v1: hx('#08102a'), pDim: hx('#104468'), p: hx('#24e4ff'), pHot: hx('#dcfaff'), sDim: hx('#663410'), s: hx('#ff9c2a'), sHot: hx('#ffeca8') },
      'Magenta & Ice': { v0: hx('#09051a'), v1: hx('#140b30'), pDim: hx('#62144c'), p: hx('#ff3ea8'), pHot: hx('#ffd8f0'), sDim: hx('#124a64'), s: hx('#36ecff'), sHot: hx('#dcfeff') },
      'Solar Gold & Blue': { v0: hx('#05091c'), v1: hx('#0b1432'), pDim: hx('#684a10'), p: hx('#ffd036'), pHot: hx('#fff8cc'), sDim: hx('#143a74'), s: hx('#40a2ff'), sHot: hx('#d8f0ff') },
    }[vecK];
    const PV = 42, W0 = 3, W1 = 31, D0 = 33, D1 = 41, AW0 = 15, AW1 = 20, SC = 44;
    const bg = new Uint32Array(n * n), B = { n, d: bg };
    const edgeMask = new Uint8Array(n * n);
    const ePut = (x, y, c) => { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < n && y < n) { bg[y * n + x] = c; edgeMask[y * n + x] = 1; } };
    const eRect = (x, y, w, h, c) => {
      for (let q = 0; q < w; q++) { ePut(x + q, y, c); ePut(x + q, y + h - 1, c); }
      for (let r = 0; r < h; r++) { ePut(x, y + r, c); ePut(x + w - 1, y + r, c); }
    };
    // Deep indigo-obsidian void backdrop
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      bg[y * n + x] = y > PV - 2 ? mix(VP.v0, VP.v1, cl((y - PV + 2) / 10, 0, 1)) : y < 9 ? VP.v0 : mix(VP.v0, VP.v1, 0.35);
    }
    // Background Matrix architecture (varies cleanly per Matrix sub-trait!)
    if (matK === 'Horizon Grid') {
      // Distant synth-grid lines in upper sky + wireframe diamond emblem
      for (let y = 1; y < 8; y += 2) for (let x = 0; x < n; x++) bg[y * n + x] = mix(VP.v0, VP.pDim, 0.45);
      for (let x = 4; x < n; x += 8) for (let y = 0; y < 8; y++) bg[y * n + x] = mix(VP.v0, VP.pDim, 0.55);
      for (let q = -3; q <= 3; q++) { ePut(46 + q, 4 - (3 - Math.abs(q)), VP.s); ePut(46 + q, 4 + (3 - Math.abs(q)), VP.s); }
    } else if (matK === 'Circuit Bus') {
      // Crisp 90° PCB circuit traces + node pads on upper building & side wall
      for (const y of [2, 5]) for (let x = 2; x < SC - 2; x++) bg[y * n + x] = VP.pDim;
      for (const x of [7, 17, 27, 37]) { ePut(x, 2, VP.s); ePut(x, 5, VP.p); line(B, x, 5, x, 8, VP.pDim); }
      for (let y = 10; y < PV; y += 5) { ePut(SC + 2, y, VP.s); line(B, SC + 2, y, n - 1, y, VP.pDim); }
    } else {
      // Data Rain subtle vertical matrix rails
      for (let x = 2; x < n; x += 5) for (let y = 0; y < 8; y++) bg[y * n + x] = mix(VP.v0, VP.pDim, 0.4);
    }
    // Luminous perspective Tron floor grid (y=PV..49)
    for (const gy of [PV, PV + 2, PV + 5, n - 1]) for (let x = 0; x < n; x++) ePut(x, gy, gy === PV ? VP.p : VP.pDim);
    for (let k = -5; k <= 5; k++) {
      const xTop = 25 + k * 5, xBot = 25 + k * 10;
      for (let y = PV; y < n; y++) {
        const u = (y - PV) / (n - 1 - PV);
        const x = Math.round(xTop + (xBot - xTop) * u);
        if (x >= 0 && x < n) ePut(x, y, y === PV ? VP.pHot : VP.p);
      }
    }
    // Crisp glowing wireframe building shell, fascia box, upstairs windows & side turn
    eRect(1, 0, SC - 1, PV + 1, VP.pDim);
    eRect(1, 8, SC - 1, 7, VP.p);
    for (let x = 2; x < SC - 1; x++) bg[14 * n + x] = VP.pDim;
    eRect(SC - 1, 8, n - SC, PV - 7, VP.pDim);
    // Upstairs vector windows
    for (const ux of [7, 29]) { eRect(ux, 1, 8, 6, VP.p); line(B, ux, 4, ux + 7, 4, VP.pDim); }
    // Wireframe shop window & interior shelf grid
    eRect(W0, AW0, W1 - W0 + 1, 21, VP.p);
    for (let x = W0 + 1; x < W1; x++) { bg[27 * n + x] = VP.pDim; bg[33 * n + x] = VP.pDim; }
    // Vector wireframe sweet jars
    for (let k = 0; k < 4; k++) {
      const jx = W0 + 2 + k * 7;
      eRect(jx, 22, 5, 5, k & 1 ? VP.s : VP.p);
      put(B, jx + 2, 24, k & 1 ? VP.sHot : VP.pHot);
    }
    // Wireframe door & hanging OPEN box
    eRect(D0, AW0, D1 - D0 + 1, PV - AW0, VP.p);
    for (let x = D0 + 1; x < D1; x++) ePut(x, 30, VP.p);
    eRect(D0 + 2, 21, 5, 3, VP.s);
    // Wireframe scalloped awning ribs
    for (let x = W0 - 1; x <= W1 + 1; x++) {
      ePut(x, AW0, VP.pHot);
      if ((x - W0 + 1) % 3 === 0) for (let y = AW0; y <= AW1; y++) ePut(x, y, ((x - W0 + 1) / 3 | 0) & 1 ? VP.s : VP.p);
      if ((x - W0 + 1) % 3 !== 2) ePut(x, AW1, VP.s);
    }
    // Wireframe produce crates
    for (let k = 0; k < 3; k++) {
      const cx0 = 4 + k * 9;
      eRect(cx0, 35, 8, 6, VP.p);
      line(B, cx0 + 1, 38, cx0 + 6, 38, VP.pDim);
    }
    // Wireframe static produce in crates 1 & 2
    for (let q = 0; q < 2; q++) {
      eRect(5 + q * 3, 32, 3, 3, VP.s); put(B, 6 + q * 3, 33, VP.sHot);
      eRect(14 + q * 3, 32, 3, 3, VP.p); put(B, 15 + q * 3, 33, VP.pHot);
    }
    shineAdd(bg, halo(n, 24, 34, 18, 3, 0.5), VP.pDim, 0.45);
    const signStr = LR.pick(['VECTOR 24H', 'GRID MART', 'CYBER VEG']);
    const tx = (flip ? n - SC : 1) + Math.max(1, Math.round((SC - 2 - tw3(signStr)) / 2)), signCells = [];
    text3((x, y) => signCells.push(x, y), signStr, tx, 9);

    const pyr = [[23, 33], [26, 33], [29, 33], [24, 31], [28, 31], [26, 29]];
    const radDist = scnK === 'Radar Pulse' ? Float32Array.from({ length: n * n }, (_, i) => hyp((i % n) - 26, ((i / n) | 0) - 30)) : null;
    const rainCols = Array.from({ length: matK === 'Data Rain' ? 14 : 6 }, () => ({ x: LR.int(2, n - 3), y: LR.range(0, n), sp: LR.range(8, 18) }));
    const rolls = Array.from({ length: 5 }, () => ({ on: 0, x: 0, y: 0, vx: 0, vy: 0, ox: 0, oy: 0 }));
    const parts = Array.from({ length: 28 }, () => ({ on: 0, x: 0, y: 0, vx: 0, vy: 0, l: 0, m: 1, c: 0 }));
    let rIdx = 0, pIdx = 0, evCnt = 0, scanBurst = -99, upLit = true, petX = D0 + 1;
    const spawnP = (x, y, vx, vy, m, c) => { const p = parts[pIdx++ % parts.length]; p.on = 1; p.x = x; p.y = y; p.vx = vx; p.vy = vy; p.l = m; p.m = m; p.c = c; };
    const vecOrb = (cx, cy, cEdge, cCore) => {
      put(g, cx, cy - 1, cEdge); put(g, cx - 1, cy, cEdge); put(g, cx + 1, cy, cEdge); put(g, cx, cy + 1, cEdge); put(g, cx, cy, cCore);
    };
    return (t, dt) => {
      const mapX = x => (flip ? n - 1 - x : x);
      for (const tp of g.input.taps()) {
        evCnt++; const mx = mapX(tp.x * n), my = tp.y * n;
        scanBurst = t;
        if (my < 14) upLit = !upLit;
        const r = rolls[rIdx++ % rolls.length];
        r.on = 1; r.x = 26; r.y = 29; r.ox = 26; r.oy = 29; r.vx = 11 + (evCnt % 3) * 3; r.vy = -9;
        for (let k = 0; k < 12; k++) {
          const a = K.hash(evCnt, k, seed) * TAU, sp = 8 + K.hash(evCnt, k + 14, seed) * 16;
          spawnP(mx, my, Math.cos(a) * sp, Math.sin(a) * sp, 0.7, k & 1 ? VP.pHot : VP.sHot);
        }
      }
      const dragOn = g.input.down && g.input.inside;
      const dmx = dragOn ? mapX(g.input.x * n) : -99, dmy = dragOn ? g.input.y * n : -99;
      if (dragOn) {
        evCnt++;
        spawnP(dmx, dmy, (K.hash(evCnt, 1, seed) - 0.5) * 10, (K.hash(evCnt, 2, seed) - 0.5) * 10, 0.45, VP.sHot);
      }
      d.set(bg);

      // Matrix animated data pulses / falling telemetry streaks
      if (matK === 'Data Rain') {
        for (const rc of rainCols) {
          const ry = ((rc.y + t * rc.sp) % PV) | 0;
          put(g, rc.x, ry, VP.pHot);
          blend(g, rc.x, ry - 1, VP.p, 0.7);
          blend(g, rc.x, ry - 2, VP.pDim, 0.5);
        }
      } else if (matK === 'Circuit Bus') {
        const px = 2 + ((Math.floor(t * 20)) % (SC - 5));
        put(g, px, 2, VP.sHot); put(g, SC - 2 - (px % (SC - 5)), 5, VP.pHot);
      }
      // Upstairs vector window toggle
      if (upLit) { rect(g, 8, 2, 6, 4, VP.sDim); put(g, 9, 3, VP.s); put(g, 12, 3, VP.s); }
      // Pulsing vector OPEN bar in door
      if (((t * 3) | 0) % 4 !== 0) rect(g, D0 + 3, 22, 3, 1, VP.sHot);

      // Hard-light wireframe shopkeeper (dark void occlusion keeps silhouette razor-sharp!)
      const SX = 18, bob = ((t * 1.6) | 0) & 1;
      rect(g, SX - 2, 21, 5, 14, VP.v0);
      for (let x = SX - 2; x <= SX + 2; x++) { put(g, x, 21, VP.p); put(g, x, 26, VP.p); put(g, x, 34, VP.p); }
      for (let y = 21; y <= 34; y++) { put(g, SX - 2, y, VP.p); put(g, SX + 2, y, VP.p); }
      rect(g, SX - 1, 23, 3, 1, VP.pHot); // bright visor slit
      line(g, SX + 2, 28, SX + 6, 28 + bob, VP.s); put(g, SX + 6, 28 + bob, VP.sHot);

      // Glowing neon-vector orange pyramid
      let activeRolls = 0, targetX = -99;
      for (const r of rolls) if (r.on) { activeRolls++; if (targetX < 0) targetX = r.x; }
      const showN = Math.max(3, pyr.length - activeRolls);
      for (let k = 0; k < showN; k++) { const [ox, oy] = pyr[k]; vecOrb(ox + 1, oy, VP.s, VP.sHot); }

      // Cyber-vector cat on step tracking cursor / energy orbs
      const goalX = dragOn ? cl(dmx - 3, D0 - 5, D1 + 2) : D0 + 1;
      petX += (goalX - petX) * Math.min(1, dt * 6);
      const cx0 = Math.round(petX), cy0 = 35, hop = (dragOn || activeRolls > 0) && (((t * 7) | 0) & 1) ? -1 : 0;
      const tail = ((t * 4) | 0) & 1;
      // Crisp glowing wireframe cat contour with void occlusion
      rect(g, cx0, cy0 + hop, 5, 7, VP.v0);
      for (let x = cx0; x <= cx0 + 4; x++) { put(g, x, cy0 + hop, VP.p); put(g, x, cy0 + 6 + hop, VP.p); }
      for (let y = cy0; y <= cy0 + 6; y++) { put(g, cx0, y + hop, VP.p); put(g, cx0 + 4, y + hop, VP.p); }
      put(g, cx0, cy0 - 1 + hop, VP.pHot); put(g, cx0 + 4, cy0 - 1 + hop, VP.pHot); // ears
      put(g, cx0 + 1, cy0 + 2 + hop, VP.sHot); put(g, cx0 + 3, cy0 + 2 + hop, VP.sHot); // glowing eyes
      put(g, cx0 + 5, cy0 + 5 + hop, VP.p); put(g, cx0 + 6, cy0 + 4 - tail + hop, VP.pHot); // vector tail

      // Bouncing hard-light energy oranges with neon light-trails
      for (const r of rolls) if (r.on) {
        r.ox = r.x; r.oy = r.y;
        r.vy += 46 * dt; r.x += r.vx * dt; r.y += r.vy * dt;
        if (r.y > PV + 2) { r.y = PV + 2; r.vy = -Math.abs(r.vy) * 0.5; spawnP(r.x, PV + 2, -6, -8, 0.35, VP.pHot); }
        if (r.x > n + 3) { r.on = 0; continue; }
        line(g, r.ox, r.oy, r.x, r.y, VP.s);
        vecOrb(Math.round(r.x), Math.round(r.y), VP.s, VP.sHot);
      }

      // Signature sweeping laser scan-beam (ignites every wireframe pixel it crosses!)
      if (scnK === 'Vertical Laser') {
        const sy = Math.floor((t * 16) % (n + 10)) - 5;
        for (let dy = -1; dy <= 1; dy++) {
          const y = sy + dy; if (y < 0 || y >= n) continue;
          for (let x = 0; x < n; x++) {
            const i = y * n + x;
            d[i] = edgeMask[i] ? VP.pHot : addL(d[i], VP.p, dy === 0 ? 0.34 : 0.14);
          }
        }
      } else if (scnK === 'Diagonal Sweep') {
        const sc = ((t * 22) % (n * 2 + 16)) - 8;
        for (let y = 0; y < n; y++) {
          const bx = Math.round(sc - y * 0.7);
          for (let q = 0; q < 3; q++) {
            const x = bx + q; if (x < 0 || x >= n) continue;
            const i = y * n + x;
            d[i] = edgeMask[i] ? VP.sHot : addL(d[i], q === 1 ? VP.p : VP.s, q === 1 ? 0.30 : 0.16);
          }
        }
      } else {
        // Expanding circular hard-light radar pulse (uses precomputed distance LUT!)
        const rad = (t * 18) % 36;
        for (let i = 0; i < n * n; i++) {
          const dist = Math.abs(radDist[i] - rad);
          if (dist < 1.1) d[i] = edgeMask[i] ? VP.pHot : addL(d[i], VP.p, 0.28 * (1 - dist));
        }
      }
      // Tap shockwave laser ring
      if (t - scanBurst < 0.7) {
        const p = (t - scanBurst) / 0.7, ry = Math.round(p * n);
        if (ry >= 0 && ry < n) for (let x = 0; x < n; x++) d[ry * n + x] = addL(d[ry * n + x], VP.sHot, 0.45 * (1 - p));
      }
      // Interactive drag laser crosshair + local wireframe ignition
      if (dragOn) {
        const cx = dmx | 0, cy = dmy | 0;
        for (let q = -6; q <= 6; q++) {
          addPx(g, cx + q, cy, VP.s, 0.45);
          addPx(g, cx, cy + q, VP.s, 0.45);
        }
        put(g, cx, cy, VP.pHot);
      }
      for (const p of parts) if (p.on) {
        p.l -= dt; if (p.l <= 0) { p.on = 0; continue; }
        p.x += p.vx * dt; p.y += p.vy * dt;
        blend(g, p.x, p.y, p.c, cl(p.l / p.m, 0, 1));
      }
      if (flip) mirror(g);
      for (let k = 0; k < signCells.length; k += 2) put(g, signCells[k], signCells[k + 1], VP.sHot);
    };
  }

  // ---- Corner Shop Legendary 1: 24K Grocer (Solid 24k Gold Bullion)
  function makeCornerBullion(LR, U, g) {
    const { n, d } = g, seed = LR.int(1, 9999);
    const bulK = T(g, 'Bullion', wpick(LR, [['24K Mirror Gold', 40], ['Rose Bullion', 35], ['Obsidian & Gold', 25]]));
    const hmkK = T(g, 'Hallmark', wpick(LR, [['Crown Crest', 40], ['Vault Arch', 35], ['Ingot Stack', 25]]));
    const gltK = T(g, 'Glint', wpick(LR, [['Diamond Stars', 40], ['Sunbeam Sweep', 35], ['Gilded Dust', 25]]));
    const flip = LR() < 0.5;
    // Mirror-polished 24k gold bullion ramps: deep espresso-bronze shadow -> rich bullion -> champagne specular -> white star
    const GOLD = ramp(['#1b0f06', '#4a290b', '#8e5814', '#d8961e', '#f8cb42', '#fff2a6', '#fffef4']);
    const PAL = {
      '24K Mirror Gold': { body: GOLD, trim: GOLD, sky: ramp(['#140c06', '#26160a', '#3c240e', '#583614']), dark: hx('#180d05') },
      'Rose Bullion': { body: ramp(['#200d10', '#542026', '#9a4442', '#d67460', '#f6ac8a', '#ffe4d0', '#fff8f2']), trim: GOLD, sky: ramp(['#180a0e', '#2c1218', '#441e26', '#602c34']), dark: hx('#1c0a0e') },
      'Obsidian & Gold': { body: ramp(['#0c0b16', '#181628', '#2c2842', '#4a4264', '#7a7096', '#b8b0cc', '#f4f0ff']), trim: GOLD, sky: ramp(['#080814', '#101022', '#1a1832', '#282448']), dark: hx('#090812') },
    }[bulK];
    const G = PAL.body, T24 = PAL.trim, INK = PAL.dark;
    const PV = 43, W0 = 3, W1 = 31, D0 = 33, D1 = 41, AW0 = 15, AW1 = 20, SC = 44;
    const bg = new Uint32Array(n * n), B = { n, d: bg };
    // Deep studio bronze/obsidian gallery backdrop at top & side turn
    K.bands(B, 0, PV, PAL.sky);
    // Cast solid-bullion ingot masonry facade (each brick is a beveled 6x3 ingot!)
    for (let y = 7; y < PV; y++) for (let x = 0; x < SC; x++) {
      const row = (y - 7) % 3, off = (((y - 7) / 3 | 0) & 1) * 3, col = (x + off) % 6;
      const c = (row === 2 || col === 5) ? G[0] : (row === 0 && col < 5) ? G[4] : col === 0 ? G[3] : (row === 1 && col === 2) ? G[5] : G[2];
      bg[y * n + x] = c;
    }
    // Side corner turn in deep shadowed bullion
    for (let y = 8; y < PV; y++) for (let x = SC; x < n; x++) {
      bg[y * n + x] = x === SC ? G[0] : (y % 3 === 0) ? G[0] : G[1];
    }
    // Architectural Hallmark Crown / Roofline (varies dramatically per Hallmark sub-trait!)
    if (hmkK === 'Crown Crest') {
      // Sculpted solid-gold sovereign crown & cornice finials
      rect(B, 0, 6, SC, 2, T24[3]); rect(B, 0, 6, SC, 1, T24[5]);
      for (const cx of [7, 22, 37]) {
        rect(B, cx - 3, 2, 7, 4, T24[3]); rect(B, cx - 3, 2, 7, 1, T24[5]);
        put(B, cx - 3, 1, T24[6]); put(B, cx, 0, T24[6]); put(B, cx + 3, 1, T24[6]);
        put(B, cx, 3, T24[1]); put(B, cx - 2, 4, T24[1]); put(B, cx + 2, 4, T24[1]);
      }
    } else if (hmkK === 'Vault Arch') {
      // Monumental radial-ribbed gold vault arch crest above fascia
      for (let y = 0; y < 8; y++) for (let x = 6; x < 38; x++) {
        const dx = (x - 22) / 15, dy = (y - 8) / 8, r = dx * dx + dy * dy;
        if (r > 1.0) continue;
        if (r > 0.78) bg[y * n + x] = dy < -0.5 ? T24[5] : T24[3];
        else bg[y * n + x] = ((x + y) & 1) ? T24[2] : T24[4];
      }
      put(B, 22, 2, T24[6]); put(B, 14, 4, T24[5]); put(B, 30, 4, T24[5]);
    } else {
      // Ingot Stack: gleaming trapezoidal 24k bullion bars stacked on roofline!
      for (const [ix, iy, iw] of [[5, 3, 9], [17, 3, 10], [30, 3, 9], [11, 0, 9], [23, 0, 9]]) {
        for (let r = 0; r < 3; r++) {
          const pad = r === 0 ? 1 : 0;
          rect(B, ix + pad, iy + r, iw - pad * 2, 1, r === 0 ? T24[5] : r === 1 ? T24[3] : T24[1]);
          put(B, ix + pad, iy + r, T24[6]);
        }
      }
    }
    // Recessed bullion fascia nameplate (1px dark cushion around sign text!)
    rect(B, 1, 7, SC - 2, 8, T24[0]); rect(B, 1, 7, SC - 2, 1, T24[5]); rect(B, 1, 14, SC - 2, 1, T24[3]);
    // Deep burnished-bronze recessed jewelry showcase window so gleaming 24k jars, shopkeeper & gold pyramid BLAZE!
    for (let y = AW1 + 1; y < 35; y++) for (let x = W0; x <= W1; x++) {
      const fr = x === W0 || x === W1;
      const sl = (x - W0) + (35 - y) * 0.7;
      bg[y * n + x] = fr ? T24[4] : (sl > 6 && sl < 8.0) ? T24[3] : (sl > 16 && sl < 17.5) ? T24[2] : y < 27 ? T24[0] : T24[1];
    }
    // Gleaming bullion display jars on gold shelf
    rect(B, W0 + 1, 27, W1 - W0 - 1, 1, T24[4]);
    for (let k = 0; k < 4; k++) {
      const jx = W0 + 2 + k * 7;
      rect(B, jx, 22, 4, 5, T24[3]); rect(B, jx, 22, 1, 5, T24[5]); rect(B, jx + 3, 22, 1, 5, T24[1]);
      put(B, jx + 1, 21, T24[5]); put(B, jx + 2, 21, T24[3]); put(B, jx + 1, 23, T24[6]);
    }
    // Heavy cast-gold vault door
    for (let y = AW0; y < 41; y++) for (let x = D0; x <= D1; x++) {
      const fr = x === D0 || x === D1 || y === AW0 || y === 30;
      bg[y * n + x] = fr ? T24[4] : y < 30 ? (x < D0 + 4 ? T24[1] : T24[0]) : (x === D0 + 2 ? T24[4] : T24[2]);
    }
    rect(B, D0 + 1, 31, 2, 2, T24[6]); // door handle
    // Cast gold bullion crates
    for (let k = 0; k < 3; k++) {
      const cx0 = 4 + k * 9;
      rect(B, cx0, 35, 8, 6, G[2]); rect(B, cx0, 35, 8, 1, T24[5]); rect(B, cx0, 40, 8, 1, G[0]);
      rect(B, cx0 + 1, 37, 6, 2, T24[1]); rect(B, cx0 + 2, 37, 4, 1, T24[4]); // stamped hallmark plaque
    }
    // Static gold ingots / spheres in crates 1 & 2 (crisp dark espresso rim makes every 24k orb pop!)
    const goldSphere = (dst, cx, cy, bright) => {
      put(dst, cx - 1, cy + 1, INK); put(dst, cx + 1, cy + 1, INK);
      put(dst, cx, cy - 1, T24[5]); put(dst, cx - 1, cy, T24[4]); put(dst, cx + 1, cy, T24[2]);
      put(dst, cx, cy + 1, T24[1]); put(dst, cx, cy, bright ? T24[6] : T24[4]);
    };
    for (let q = 0; q < 2; q++) {
      goldSphere(B, 6 + q * 3, 33, q === 0);
      goldSphere(B, 15 + q * 3, 33, q === 1);
    }
    goldSphere(B, 7, 31, true); goldSphere(B, 16, 31, true);
    // Polished gold step & mirror pavement slabs
    rect(B, D0 - 1, 41, D1 - D0 + 3, 2, T24[3]); rect(B, D0 - 1, 41, D1 - D0 + 3, 1, T24[5]);
    for (let y = PV; y < n; y++) for (let x = 0; x < n; x++) {
      const seam = (x + (y - PV) * 3) % 9 === 0;
      bg[y * n + x] = y === PV ? T24[5] : y === n - 1 ? INK : seam ? G[0] : (x > W0 && x < D1 && y < PV + 3) ? G[3] : G[1];
    }
    shineAdd(bg, halo(n, 22, 34, 18, 4, 0.55), T24[3], 0.20);
    const signStr = LR.pick(['24K MART', 'BULLION', 'GOLD SHOP']);
    const tx = (flip ? n - SC : 1) + Math.max(1, Math.round((SC - 2 - tw3(signStr)) / 2)), signCells = [];
    text3((x, y) => signCells.push(x, y), signStr, tx, 9);

    const pyr = [[23, 33], [26, 33], [29, 33], [24, 31], [28, 31], [26, 29]];
    const stars = [[6, 15], [17, 15], [29, 15], [26, 29], [37, 36], [4, 7], [40, 7], [22, 1]];
    const dust = Array.from({ length: gltK === 'Gilded Dust' ? 16 : 0 }, () => ({ x: LR.range(4, 45), y: LR.range(8, 44), sp: LR.range(2, 5), ph: LR.range(0, TAU) }));
    const rolls = Array.from({ length: 5 }, () => ({ on: 0, x: 0, y: 0, vx: 0, vy: 0 }));
    const parts = Array.from({ length: 28 }, () => ({ on: 0, x: 0, y: 0, vx: 0, vy: 0, l: 0, m: 1, c: 0 }));
    let rIdx = 0, pIdx = 0, evCnt = 0, flashT = -99, awnShake = 0, petX = D0 + 2;
    const spawnP = (x, y, vx, vy, m, c) => { const p = parts[pIdx++ % parts.length]; p.on = 1; p.x = x; p.y = y; p.vx = vx; p.vy = vy; p.l = m; p.m = m; p.c = c; };
    const glint4 = (x, y, r) => {
      put(g, x, y, T24[6]);
      for (let q = 1; q <= r; q++) {
        const col = q === 1 ? T24[5] : T24[4];
        put(g, x - q, y, col); put(g, x + q, y, col); put(g, x, y - q, col); put(g, x, y + q, col);
      }
    };
    return (t, dt) => {
      const mapX = x => (flip ? n - 1 - x : x);
      for (const tp of g.input.taps()) {
        evCnt++; const mx = mapX(tp.x * n), my = tp.y * n;
        flashT = t; awnShake = 1.6;
        const r = rolls[rIdx++ % rolls.length];
        r.on = 1; r.x = 26; r.y = 29; r.vx = 10 + (evCnt % 3) * 3; r.vy = -9;
        for (let k = 0; k < 12; k++) {
          const a = K.hash(evCnt, k, seed) * TAU, sp = 7 + K.hash(evCnt, k + 14, seed) * 14;
          spawnP(mx, my, Math.cos(a) * sp, Math.sin(a) * sp - 4, 0.75, k & 1 ? T24[6] : T24[4]);
        }
      }
      const dragOn = g.input.down && g.input.inside;
      const dmx = dragOn ? mapX(g.input.x * n) : -99, dmy = dragOn ? g.input.y * n : -99;
      if (dragOn) {
        evCnt++;
        spawnP(dmx, dmy, (K.hash(evCnt, 1, seed) - 0.5) * 10, -4 - K.hash(evCnt, 2, seed) * 6, 0.55, T24[6]);
      }
      awnShake = Math.max(0, awnShake - dt * 1.6);
      d.set(bg);

      // Fluted solid-24k bullion awning with alternating mirror-bright & satin-bronze ribs
      for (let y = AW0; y <= AW1; y++) for (let x = W0 - 1; x <= W1 + 1; x++) {
        const st = ((x - W0 + 1) >> 1) & 1, r = y - AW0;
        const sh = y === AW1 && awnShake > 0.1 ? Math.round(Math.sin(t * 14 + x * 0.7) * awnShake * 0.6) : 0;
        if (y === AW1 && (x - W0 + 1) % 4 === 3) continue;
        const col = st ? (r === 0 ? T24[6] : r < 3 ? T24[4] : T24[5]) : (r === 0 ? G[3] : r < 3 ? G[1] : G[2]);
        put(g, x, y + sh, col);
      }

      // Sculpted solid-gold shopkeeper behind counter
      const SX = 18, bob = ((t * 1.4) | 0) & 1;
      rect(g, SX - 3, 21, 7, 14, INK);
      rect(g, SX - 2, 22, 5, 4, T24[4]); put(g, SX - 2, 22, T24[6]); put(g, SX - 1, 24, INK); put(g, SX + 1, 24, INK);
      rect(g, SX - 2, 27, 5, 7, T24[3]); rect(g, SX - 2, 27, 1, 7, T24[5]); rect(g, SX + 2, 27, 1, 7, T24[1]);
      rect(g, SX + 3, 28 + bob, 4, 2, T24[4]); put(g, SX + 4, 28 + bob, T24[6]);

      // Solid 24k golden orb pyramid
      let activeRolls = 0; for (const r of rolls) if (r.on) activeRolls++;
      const showN = Math.max(3, pyr.length - activeRolls);
      for (let k = 0; k < showN; k++) { const [ox, oy] = pyr[k]; goldSphere(g, ox + 1, oy, k === showN - 1 || (k & 1) === 0); }

      // Solid 24k Sovereign Lucky Cat on step (tracks drag spotlight!)
      const goalX = dragOn ? cl(dmx - 3, D0 - 4, D1 + 2) : D0 + 2;
      petX += (goalX - petX) * Math.min(1, dt * 6);
      const cx0 = Math.round(petX), cy0 = 35, hop = (dragOn || activeRolls > 0) && (((t * 7) | 0) & 1) ? -1 : 0;
      const paw = ((t * 2.5) | 0) & 1;
      rect(g, cx0 - 1, cy0 + hop, 7, 7, INK);
      rect(g, cx0, cy0 + 1 + hop, 5, 5, T24[3]); rect(g, cx0, cy0 + 1 + hop, 1, 5, T24[5]);
      put(g, cx0, cy0 + hop, T24[5]); put(g, cx0 + 4, cy0 + hop, T24[4]); // ears
      put(g, cx0 + 1, cy0 + 2 + hop, INK); put(g, cx0 + 3, cy0 + 2 + hop, INK); // eyes
      put(g, cx0 + 2, cy0 + 4 + hop, T24[6]); // gold bell collar
      put(g, cx0 - 1, cy0 + 3 - paw + hop, T24[5]); // beckoning gold paw!

      // Bouncing solid-gold spheres throwing star sparks on impact
      for (const r of rolls) if (r.on) {
        r.vy += 46 * dt; r.x += r.vx * dt; r.y += r.vy * dt;
        if (r.y > PV + 2) {
          r.y = PV + 2;
          if (Math.abs(r.vy) > 6) { spawnP(r.x, PV + 2, -5, -7, 0.35, T24[6]); spawnP(r.x + 2, PV + 2, 5, -7, 0.35, T24[5]); }
          r.vy = -Math.abs(r.vy) * 0.46;
        }
        if (r.x > n + 3) { r.on = 0; continue; }
        goldSphere(g, Math.round(r.x), Math.round(r.y), true);
      }

      // Sweeping mirror-polished specular sunbeam (always on tap flash, continuous in Sunbeam Sweep!)
      const sweepOn = gltK === 'Sunbeam Sweep' || t - flashT < 0.9;
      if (sweepOn) {
        const sx0 = t - flashT < 0.9 ? ((t - flashT) / 0.9) * (n + 20) - 10 : ((t * 16) % (n + 26)) - 13;
        for (let y = 0; y < n; y++) {
          const bx = Math.round(sx0 + y * 0.45);
          for (let q = 0; q < 4; q++) {
            const x = bx + q;
            if (x >= 0 && x < n && d[y * n + x] !== INK) d[y * n + x] = addL(d[y * n + x], q === 1 ? T24[6] : T24[4], q === 1 ? 0.36 : 0.18);
          }
        }
      }
      // Gilded floating gold-leaf dust
      for (const ds of dust) {
        const x = ds.x + Math.sin(t * 1.5 + ds.ph) * 2, y = 44 - ((ds.y + t * ds.sp) % 36);
        put(g, x, y, Math.sin(t * 5 + ds.ph) > 0.2 ? T24[6] : T24[4]);
      }
      // Razor-sharp 4-point specular star glints
      const starCount = gltK === 'Diamond Stars' ? stars.length : 5;
      for (let k = 0; k < starCount; k++) {
        const ph = (t * 2.1 + k * 1.35) % 3.2;
        if (ph < 0.55) glint4(stars[k][0], stars[k][1], ph > 0.14 && ph < 0.38 ? 2 : 1);
      }
      // Interactive drag studio spotlight
      if (dragOn) {
        for (let dy = -6; dy <= 6; dy++) for (let dx = -6; dx <= 6; dx++) {
          const d2 = dx * dx + dy * dy; if (d2 > 36) continue;
          const x = (dmx + dx) | 0, y = (dmy + dy) | 0;
          if (x >= 0 && y >= 0 && x < n && y < n && d[y * n + x] !== INK) d[y * n + x] = addL(d[y * n + x], T24[5], (1 - d2 / 38) * 0.48);
        }
        glint4(dmx | 0, dmy | 0, 2);
      }
      for (const p of parts) if (p.on) {
        p.l -= dt; if (p.l <= 0) { p.on = 0; continue; }
        p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 12 * dt;
        blend(g, p.x, p.y, p.c, cl(p.l / p.m, 0, 1));
      }
      if (flip) mirror(g);
      for (let k = 0; k < signCells.length; k += 2) { const x = signCells[k], y = signCells[k + 1]; put(g, x, y, y < 11 ? T24[6] : T24[4]); }
    };
  }

  // ---- Corner Shop Legendary 2: Sunken Reef
  function makeCornerReef(LR, U, g) {
    const { n, d } = g, seed = LR.int(1, 9999);
    const reefK = T(g, 'Reef', wpick(LR, [['Bioluminescent', 40], ['Sunlit Lagoon', 35], ['Abyssal Gold', 25]]));
    const keepK = T(g, 'Keeper', wpick(LR, [['Brass Diver', 40], ['Bubble Cat', 35], ['Coral Merchant', 25]]));
    const marK = T(g, 'Marine', wpick(LR, [['School of Fish', 40], ['Moon Jellies', 35], ['Swaying Kelp', 25]]));
    const flip = LR() < 0.5;
    const RP = {
      Bioluminescent: { water: ramp(['#061428', '#0c2444', '#123a60', '#1c567e']), stone: ramp(['#102436', '#1c3c52', '#2c5a70', '#488296']), glow: hx('#5eead4'), glow2: hx('#ff9868'), win: ramp(['#426468', '#78b8a8', '#b8f0d8', '#ecfff6']), sand: ramp(['#102634', '#1e404e', '#32606e']) },
      'Sunlit Lagoon': { water: ramp(['#0c3658', '#165884', '#2482ad', '#48b2d4']), stone: ramp(['#1e4650', '#326c72', '#529894', '#86c4b6']), glow: hx('#ffe282'), glow2: hx('#ff7664'), win: ramp(['#8e5428', '#d48c44', '#ffd078', '#fff4cc']), sand: ramp(['#365656', '#608c7e', '#9ec2a4']) },
      'Abyssal Gold': { water: ramp(['#0a0a22', '#141438', '#222056', '#342e74']), stone: ramp(['#181832', '#2a284c', '#443e6c', '#6a5e92']), glow: hx('#ffca58'), glow2: hx('#e06498'), win: ramp(['#7c4418', '#c87e28', '#ffbe4e', '#fff2b2']), sand: ramp(['#1c1830', '#342c4c', '#584a70']) },
    }[reefK];
    const INK = RP.water[0], PV = 43, W0 = 4, W1 = 31, D0 = 33, D1 = 41;
    const bg = new Uint32Array(n * n), B = { n, d: bg };
    // Deep ocean water gradient + mossy stone shopfront
    K.bands(B, 0, PV, RP.water);
    for (let y = 9; y < PV; y++) for (let x = 2; x < 44; x++) {
      bg[y * n + x] = brickAt(x, y) ? RP.stone[0] : K.hash(x >> 2, y >> 1, seed) < 0.25 ? RP.stone[2] : RP.stone[1];
    }
    // Branching coral roof crown above fascia
    for (let k = 0; k < 7; k++) {
      const cx = 6 + k * 6, ch = 3 + (k % 3);
      line(B, cx, 9, cx - 1, 9 - ch, RP.glow2); line(B, cx, 9, cx + 2, 10 - ch, RP.glow2);
    }
    // Dark sea-slate signboard strip behind glowing sign text
    rect(B, 2, 9, 42, 7, RP.water[0]); rect(B, 2, 9, 42, 1, RP.stone[2]);
    // Luminous underwater shop window + potion/pearl jars
    for (let y = 20; y < 36; y++) for (let x = W0; x <= W1; x++) bg[y * n + x] = x === W0 || x === W1 ? RP.stone[3] : y < 26 ? RP.win[1] : y < 30 ? RP.win[2] : RP.win[1];
    for (let k = 0; k < 4; k++) {
      const jx = W0 + 2 + k * 7;
      rect(B, jx, 22, 4, 4, k & 1 ? RP.glow : RP.glow2); put(B, jx + 1, 23, hx('#ffffff'));
    }
    // Door arch + seabed sand
    for (let y = 17; y < 41; y++) for (let x = D0; x <= D1; x++) bg[y * n + x] = (x === D0 || x === D1) ? RP.stone[3] : y < 30 ? RP.win[1] : RP.stone[2];
    for (let y = PV; y < n; y++) for (let x = 0; x < n; x++) bg[y * n + x] = RP.sand[cl(Math.floor((y - PV) / 2), 0, 2)];
    // Coral stone crates
    for (let k = 0; k < 3; k++) {
      const cx0 = 5 + k * 9;
      rect(B, cx0, 35, 8, 6, RP.stone[2]); rect(B, cx0, 35, 8, 1, RP.stone[3]);
      if (k < 2) for (let q = 0; q < 2; q++) { K.ell(B, cx0 + 2 + q * 3.5, 33.5, 1.5, 1.5, () => (k ? RP.glow2 : RP.glow)); }
    }
    shineAdd(bg, halo(n, 20, 36, 18, 4, 0.5), RP.glow, 0.26);
    const signStr = LR.pick(['REEF MART', 'PEARL SHOP', 'CORAL VEG']);
    const tx = (flip ? n - 44 : 2) + Math.round((42 - tw3(signStr)) / 2), signCells = [];
    text3((x, y) => signCells.push(x, y), signStr, tx, 10);

    const pyr = [[24, 33], [27, 33], [30, 33], [25, 31], [29, 31], [27, 29]];
    const bubbles = Array.from({ length: 16 }, () => ({ x: LR.range(3, 47), y: LR.range(4, 46), sp: LR.range(4, 9), ph: LR.range(0, TAU) }));
    const swimmers = Array.from({ length: 5 }, () => ({ x: LR.range(2, 48), y: LR.range(2, 12), sp: LR.range(4, 9), ph: LR.range(0, TAU) }));
    const pearls = Array.from({ length: 5 }, () => ({ on: 0, x: 0, y: 0, vx: 0, vy: 0 }));
    let peIdx = 0, evCnt = 0;
    return (t, dt) => {
      const mapX = x => (flip ? n - 1 - x : x);
      for (const tp of g.input.taps()) {
        evCnt++; const mx = mapX(tp.x * n), my = tp.y * n;
        // launch a buoyant pearl orb upward + sideways!
        const p = pearls[peIdx++ % pearls.length];
        p.on = 1; p.x = 27; p.y = 29; p.vx = (K.hash(evCnt, 1, seed) - 0.3) * 10; p.vy = -10 - K.hash(evCnt, 2, seed) * 6;
        const p2 = pearls[peIdx++ % pearls.length];
        p2.on = 1; p2.x = mx; p2.y = my; p2.vx = (K.hash(evCnt, 3, seed) - 0.5) * 8; p2.vy = -8;
      }
      const dragOn = g.input.down && g.input.inside;
      const dmx = dragOn ? mapX(g.input.x * n) : -99, dmy = dragOn ? g.input.y * n : -99;
      d.set(bg);
      // Swaying kelp stalks on far right corner (x=45..48)
      for (const kx of [45, 48]) for (let y = 14; y < PV; y++) {
        const sw = Math.round(Math.sin(t * 2 + y * 0.25 + kx) * 1.2 + (dragOn ? (dmx - kx) * 0.05 : 0));
        put(g, kx + sw, y, (y & 1) ? RP.glow : RP.stone[3]);
      }
      // Rippling sea-kelp awning
      for (let y = 16; y <= 20; y++) for (let x = W0 - 1; x <= W1 + 1; x++) {
        const wav = Math.round(Math.sin(t * 2.5 + x * 0.4) * 0.6);
        const st = ((x - W0 + 1) >> 1) & 1;
        if (y === 20 && (x - W0 + 1) % 4 === 3) continue;
        put(g, x, y + (y === 20 ? wav : 0), st ? RP.glow2 : RP.stone[3]);
      }
      // Underwater shopkeeper
      const SX = 18;
      if (keepK === 'Brass Diver') {
        rect(g, SX - 3, 21, 6, 6, hx('#c88e34')); rect(g, SX - 2, 22, 4, 4, RP.glow); put(g, SX - 1, 22, hx('#ffffff'));
        rect(g, SX - 3, 27, 6, 8, hx('#586a78')); rect(g, SX - 2, 28, 4, 6, hx('#a67834'));
      } else if (keepK === 'Bubble Cat') {
        K.ell(g, SX, 24, 3.5, 3.5, (x, y, nx, ny) => (nx * nx + ny * ny > 0.65 ? hx('#d8f4ff') : RP.win[2]));
        rect(g, SX - 2, 23, 4, 3, hx('#e8924c')); put(g, SX - 2, 22, hx('#e8924c')); put(g, SX + 1, 22, hx('#e8924c'));
        put(g, SX - 1, 24, INK); put(g, SX + 1, 24, INK);
        rect(g, SX - 3, 28, 6, 7, RP.glow2);
      } else {
        rect(g, SX - 2, 21, 5, 5, RP.glow2); put(g, SX - 1, 23, INK); put(g, SX + 1, 23, INK);
        put(g, SX - 2, 20, RP.glow); put(g, SX + 2, 20, RP.glow);
        rect(g, SX - 3, 26, 6, 9, RP.stone[3]); rect(g, SX - 2, 27, 4, 7, RP.glow);
      }
      // Glowing pearl pyramid (with crisp dark teal under-rim so pearls pop in sunlit water too!)
      let activePe = 0; for (const p of pearls) if (p.on) activePe++;
      for (let k = 0; k < Math.max(3, pyr.length - activePe); k++) {
        const [ox, oy] = pyr[k];
        K.ell(g, ox + 1, oy + 1, 1.9, 1.9, (x, y, nx, ny) => (nx * nx + ny * ny > 0.62 ? RP.stone[0] : nx + ny < -0.2 ? hx('#ffffff') : RP.glow));
      }
      // Cute bioluminescent octopus on step waving tentacles!
      const ox0 = D0 + 2, oy0 = 36 + Math.round(Math.sin(t * 2.2) * 0.6);
      rect(g, ox0, oy0, 5, 4, RP.glow2); rect(g, ox0 + 1, oy0 - 1, 3, 1, RP.glow2);
      put(g, ox0 + 1, oy0 + 1, RP.win[3]); put(g, ox0 + 3, oy0 + 1, RP.win[3]);
      for (let k = 0; k < 4; k++) {
        const tw = Math.round(Math.sin(t * 4 + k * 1.3) * 0.9);
        put(g, ox0 + k * 1.4 + tw, oy0 + 4, RP.glow2); put(g, ox0 + k * 1.4 - tw, oy0 + 5, RP.glow);
      }
      // Floating buoyant pearls
      for (const p of pearls) if (p.on) {
        if (dragOn) { p.vx += (dmx - p.x) * 2 * dt; p.vy += (dmy - p.y) * 2 * dt; }
        p.x += (p.vx + Math.sin(t * 4 + p.y) * 4) * dt; p.y += p.vy * dt;
        if (p.y < -2 || p.x < -2 || p.x > n + 2) { p.on = 0; continue; }
        K.ell(g, p.x, p.y, 1.5, 1.5, () => RP.glow); put(g, p.x, p.y, hx('#ffffff'));
      }
      // Marine wildlife overhead
      for (const sw of swimmers) {
        let sx = ((sw.x + t * sw.sp) % (n + 6)) - 3, sy = sw.y + Math.sin(t * 2 + sw.ph) * 1.5;
        if (dragOn && hyp(sx - dmx, sy - dmy) < 12) sy += (sy < dmy ? -3 : 3);
        if (marK === 'Moon Jellies') {
          const jy = ((n - 10 - (sw.y * 2 + t * sw.sp * 0.7)) % 14 + 14) % 14;
          rect(g, sx, jy, 3, 2, RP.glow); put(g, sx + 1, jy, hx('#ffffff'));
          put(g, sx, jy + 2 + (((t * 4) | 0) & 1), RP.glow2); put(g, sx + 2, jy + 2, RP.glow2);
        } else {
          rect(g, sx, sy, 3, 2, RP.glow); put(g, sx - 1, sy, RP.glow2); put(g, sx + 2, sy, INK);
        }
      }
      // Dancing water caustics on seabed & rising bubbles
      for (let x = 0; x < n; x++) {
        const cy = PV + 1 + Math.round(Math.sin(x * 0.35 + t * 2.5) * 1.2 + Math.cos(x * 0.2 - t * 1.8));
        if (cy >= PV && cy < n) d[cy * n + x] = addL(d[cy * n + x], RP.glow, 0.35);
      }
      for (const b of bubbles) {
        const by = ((n - ((b.y + t * b.sp) % n)) + n) % n, bx = b.x + Math.sin(t * 3 + b.ph) * 1.2;
        blend(g, bx, by, hx('#e8ffff'), 0.65);
      }
      if (dragOn) {
        for (let k = 0; k < 5; k++) blend(g, dmx + Math.cos(t * 6 + k) * 3, dmy + Math.sin(t * 6 + k) * 2.5, RP.glow, 0.7);
      }
      if (flip) mirror(g);
      for (let k = 0; k < signCells.length; k += 2) put(g, signCells[k], signCells[k + 1], RP.glow);
    };
  }

  add({
    name: 'Corner Shop', countTraits: ["Storefront","Awning","Produce","Rare Find"], seed: 3, sizes: [50], fps: 12,
    interactive: 'Tap to knock oranges off the pyramid, shake the awning & toggle the upstairs light; hold and drag a warm firefly lure that the shop companion chases.',
    recipe: 'The neighbourhood corner shop glowing on the street across changing weather, times of day, and storefronts: crisp sweet jars, a pyramid of oranges and fresh produce under a striped awning, the shopkeeper restacking, and a companion watching from the step. Tap to send fruit bouncing down the street; drag a warm lure for the companion to chase.',
    make(R, U, g) {
      const { n, d } = g;
      const leg = legOf(g, 'Corner Shop', ['Vector Bodega', '24K Grocer', 'Sunken Reef']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');
      if (leg) return [makeCornerVector, makeCornerBullion, makeCornerReef][leg.id](leg.R, U, g);

      const seed = R.int(1, 9999);
      const atmK = T(g, 'Atmosphere', wchoose(R, g, 'Rainy Night', [['Rainy Night', 30], ['Golden Dusk', 24], ['Snowy Eve', 20], ['Morning Sun', 18], ['Lantern Fest', 8]]));
      const strK = T(g, 'Storefront', wchoose(R, g, 'Corner Brick', [['Corner Brick', 34], ['Timber Tuckshop', 24], ['Tile Bodega', 22], ['Arched Market', 20]]));
      const awnK = T(g, 'Awning', wchoose(R, g, 'Emerald', [['Emerald', 28], ['Crimson', 24], ['Cobalt', 22], ['Mustard', 14], ['Coral Mint', 12]]));
      const compK = T(g, 'Companion', wchoose(R, g, 'Ginger Cat', [['Ginger Cat', 26], ['Tuxedo Cat', 20], ['Black Cat', 18], ['Tabby Cat', 14], ['Street Dog', 14], ['Two Kittens', 8]]));
      const prodK = T(g, 'Produce', wchoose(R, g, 'Oranges & Apples', [['Oranges & Apples', 32], ['Citrus & Melons', 24], ['Berries & Flowers', 24], ['Autumn Squash', 20]]));
      const rf = rareOf(g, 'Corner Shop', 'Fairy String Lights', 'Delivery Bike');
      T(g, 'Rare Find', rf.label);

      const name = g.home ? (R(), 'CORNER SHOP') : R.pick(C_NAMES);
      const flip = g.home ? (R(), false) : R() < 0.5;
      let upLit = g.home ? (R(), true) : R() < 0.6;
      const skin = (g.home ? (R(), B_SKINS[1]) : R.pick(B_SKINS)).map(hx);
      const shirtHex = g.home ? (R(), '#3a5a9a') : R.pick(['#3a5a9a', '#8a3a4a', '#4a6a4a', '#7c563a']);
      const hairC = hx(g.home ? (R(), '#1c141c') : R.pick(['#1c141c', '#8a8a98', '#4a2a1c']));

      const rain = atmK === 'Rainy Night', dusk = atmK === 'Golden Dusk', snow = atmK === 'Snowy Eve', morn = atmK === 'Morning Sun', fest = atmK === 'Lantern Fest';
      const timber = strK === 'Timber Tuckshop', bodega = strK === 'Tile Bodega', arched = strK === 'Arched Market';

      // Light line: warm shop window & awning glow against atmosphere-matched ambient street & sky
      const amb = hx(morn ? '#6a86a8' : dusk ? '#3c2a4c' : snow ? '#1e304c' : fest ? '#16122c' : '#181c3e');
      const key = hx(morn ? '#ffde98' : '#ffc878');
      const IN = ramp(['#5a2e22', '#9a5a32', '#d89048', '#f4bc64', '#ffdc96', '#fff4d4']);
      const skyC = morn ? ramp(['#6c98c8', '#8eb6dc', '#bed4e6', '#f2e0ba']) : dusk ? ramp(['#2c2454', '#5c3468', '#a85468', '#eb8e66']) : snow ? ramp(['#12203a', '#1c3252', '#2a466c', '#3c5e88']) : ramp(['#0e1026', '#151734', '#1d2044', '#2a2a56']);
      const brickBase = timber ? '#6c442c' : bodega ? '#325a64' : arched ? '#7c4034' : '#5e3242';
      const brickC = lit5(mix(hx(brickBase), amb, morn ? 0.1 : 0.35), key, amb);
      const pave = lit5(mix(hx(morn ? '#a8a096' : dusk ? '#544658' : snow ? '#5c6e88' : '#1c203c'), amb, morn ? 0.1 : 0.35), key, amb);
      const A = C_AWNINGS[awnK].map(hx), fasc = lit5(mix(A[0], amb, morn ? 0.08 : 0.22), key, amb);
      const wood = lit5(mix(hx('#8c5a32'), amb, morn ? 0.12 : 0.32), key, amb);
      const OR = ramp(C_FRUIT.Oranges);
      const F1 = ramp(C_FRUIT[prodK === 'Citrus & Melons' ? 'Lemons' : prodK === 'Berries & Flowers' ? 'Berries' : prodK === 'Autumn Squash' ? 'Squash' : 'Apples']);
      const F2 = ramp(C_FRUIT[prodK === 'Citrus & Melons' ? 'Melons' : prodK === 'Berries & Flowers' ? 'Limes' : prodK === 'Autumn Squash' ? 'Apples' : 'Limes']);
      const INK = hx('#100e1c'), snowC = hx('#e8eff8'), snowS = hx('#9eb2cc');
      const shirt = lit5(hx(shirtHex), key, amb), apron = lit5(hx('#e0d4ba'), key, amb);

      // Layout geometry
      const W0 = 3, W1 = 31, WT = 15, D0 = 33, D1 = 41, STEP = 41, PV = 43, AW0 = 15, AW1 = 20, SC = 44;
      const C = [[4, 11, F1], [12, 19, F2], [20, 31, OR]];
      const SX = 17;
      const bg = new Uint32Array(n * n), B = { n, d: bg };

      // Upper building & sky
      for (let y = 0; y < PV; y++) for (let x = 0; x < SC; x++) {
        if (timber) bg[y * n + x] = y < 8 ? (y % 2 === 0 ? brickC[2] : brickC[1]) : (y % 3 === 0 ? brickC[0] : brickC[2]);
        else if (bodega) bg[y * n + x] = (((x >> 1) + (y >> 1)) & 1) ? brickC[2] : brickC[1];
        else bg[y * n + x] = brickAt(x, y) ? brickC[0] : K.hash(x >> 2, y >> 1, seed) < 0.22 ? brickC[2] : brickC[1];
      }
      // Timber Tuckshop pitched roof eaves across top
      if (timber) {
        for (let y = 0; y < 8; y++) for (let x = 0; x < SC; x++) {
          const roof = x >= 6 - y && x < SC - (6 - y);
          bg[y * n + x] = roof ? (y === 0 ? brickC[0] : (x + y) % 3 === 0 ? fasc[2] : fasc[1]) : skyC[cl(y >> 1, 0, 3)];
        }
      }
      // Arched Market decorative terracotta cornice
      if (arched) {
        for (let x = 0; x < SC; x++) { bg[6 * n + x] = brickC[4]; bg[7 * n + x] = (x & 1) ? brickC[3] : brickC[0]; }
      }
      // Fascia board
      for (let y = 8; y < 15; y++) for (let x = 0; x < SC; x++) bg[y * n + x] = y === 8 ? fasc[3] : y === 14 ? fasc[0] : fasc[1];
      // Side street / corner turn (x=SC..49)
      for (let y = 0; y < PV; y++) for (let x = SC; x < n; x++) {
        if (y < (bodega ? 26 : 9)) bg[y * n + x] = skyC[cl(Math.floor(y / 6), 0, 3)];
        else if (bodega) bg[y * n + x] = brickC[0];
        else if (y < 15) bg[y * n + x] = y === 9 ? fasc[2] : fasc[0];
        else if (y <= AW1 - 1) bg[y * n + x] = (x & 1) ? mix(A[1], amb, 0.5) : mix(A[2], amb, 0.5);
        else if (y < 37) bg[y * n + x] = x === n - 1 ? wood[0] : y < 22 ? mix(IN[1], amb, 0.25) : IN[1];
        else bg[y * n + x] = brickAt(x, y) ? brickC[0] : brickC[1];
      }
      // Bodega glowing streetlamp in side alley
      if (bodega) {
        rect(B, SC + 3, 12, 1, PV - 12, INK); rect(B, SC + 2, 10, 3, 2, IN[5]); rect(B, SC + 2, 9, 3, 1, INK);
        shineAdd(bg, halo(n, SC + 3, 11, 8, 3), IN[3], morn ? 0.12 : 0.45);
      } else {
        // Drainpipe at corner
        for (let y = 0; y < STEP; y++) bg[y * n + SC - 1] = brickC[0];
      }

      // Glowing shop window with cleaner sweet jars & interior pendant bulb
      for (let y = WT; y < 38; y++) for (let x = W0; x <= W1; x++) bg[y * n + x] = x === W0 || x === W1 ? wood[1] : y < 22 ? IN[2] : y < 30 ? IN[3] : IN[4];
      if (arched) {
        for (let q = 0; q < 3; q++) { rect(B, W0 + 1, WT + 5, 3 - q, 1 + q, brickC[2]); rect(B, W1 - 3 + q, WT + 5, 3 - q, 1 + q, brickC[2]); }
      }
      const jarLids = ['#c0362e', '#d8b040', '#3a7ac0', '#2e8a52'].map(hx);
      const sweets = [['#ff7aa0', '#ffd0dc'], ['#ffb040', '#ffe8a0'], ['#8ad06a', '#d8f8b0'], ['#b08ae0', '#e8d8ff']].map(a => a.map(hx));
      for (const sy of [27, 33]) {
        rect(B, W0 + 1, sy, W1 - W0 - 1, 1, IN[1]);
        for (let k = 0; k < 4; k++) {
          const jx = W0 + 2 + k * 7, sw = sweets[(k + (sy & 1) + seed) % sweets.length], lid = jarLids[(k + seed) % jarLids.length];
          rect(B, jx + 1, sy - 5, 3, 1, lid);
          for (let y = sy - 4; y < sy; y++) for (let x = jx; x < jx + 5; x++) {
            const edge = x === jx || x === jx + 4;
            bg[y * n + x] = edge ? IN[5] : ((x + y) % 3 === 0 ? sw[1] : sw[0]);
          }
          put(B, jx + 1, sy - 3, IN[5]);
        }
      }
      // Door & hanging OPEN card
      for (let y = WT; y < STEP; y++) for (let x = D0; x <= D1; x++) bg[y * n + x] = x === D0 || x === D1 ? wood[1] : y < 30 ? (y < 18 ? IN[2] : IN[3]) : y === 30 ? wood[3] : wood[2];
      put(B, D0 + 1, 31, IN[4]); put(B, D0 + 1, 32, IN[2]);

      // Step & pavement
      for (let y = STEP; y < PV; y++) for (let x = D0 - 2; x <= D1 + 2; x++) bg[y * n + x] = y === STEP ? mix(pave[4], IN[3], 0.3) : pave[2];
      for (let y = PV; y < n; y++) for (let x = 0; x < n; x++) bg[y * n + x] = y === PV ? pave[3] : y === n - 2 ? pave[4] : y === n - 1 ? pave[0] : pave[y < PV + 3 ? 2 : 1];
      for (let x = 0; x < n; x++) if (!(x >= D0 - 2 && x <= D1 + 2)) { bg[STEP * n + x] = pave[0]; bg[(STEP + 1) * n + x] = pave[1]; }
      // Morning Sun crisp awning shadow on pavement
      if (morn) for (let y = PV; y < PV + 3; y++) for (let x = W0; x <= W1; x++) bg[y * n + x] = mix(bg[y * n + x], amb, 0.25);

      // Warm spill light under awning & onto pavement
      shineAdd(bg, halo(n, 18, 44, 21, 4, 0.3), IN[2], morn ? 0.12 : 0.36);
      shineAdd(bg, halo(n, 37, 42, 7, 3, 0.4), IN[2], morn ? 0.1 : 0.32);

      // Crates & special produce props
      for (const [x0, x1] of C) {
        for (let y = 35; y < 40; y++) for (let x = x0; x <= x1; x++) put(B, x, y, y === 35 ? wood[4] : x === x0 || x === x1 ? wood[1] : (y - 35) % 2 === 0 ? wood[1] : wood[2]);
        rect(B, x0 + 2, 37, 3, 2, hx('#f0e8d8')); put(B, x0 + 3, 37, INK);
      }
      rect(B, 3, 40, 29, 1, wood[0]); rect(B, 5, 41, 1, 2, wood[0]); rect(B, 29, 41, 1, 2, wood[0]);
      // Timber Tuckshop chalkboard A-frame menu sign on pavement!
      if (timber) {
        rect(B, 0, 35, 4, 7, wood[2]); rect(B, 1, 36, 2, 4, hx('#222a32')); put(B, 1, 37, hx('#f0e8d4')); put(B, 2, 39, hx('#f0e8d4'));
      }
      // Arched Market milk crate & tin flower bucket by doorway
      if (arched) {
        rect(B, SC - 2, 36, 4, 5, hx('#5a7a9a')); rect(B, SC - 1, 37, 2, 2, hx('#e8e4dc'));
      }
      // Snow ledges for Snowy Eve
      if (snow) {
        for (let x = 1; x < SC; x++) { bg[7 * n + x] = snowC; if (x % 3 !== 0) bg[8 * n + x] = snowS; }
        for (let x = 0; x < n; x++) if (x % 3 !== 0) bg[(n - 2) * n + x] = snowC;
      }

      // Sign cells (centered cleanly on fascia width, accounting for flip)
      const tx = (flip ? n - SC : 0) + Math.max(1, Math.round((SC - tw3(name)) / 2)), signCells = [];
      text3((x, y) => signCells.push(x, y), name, tx, 9);
      const signC = mix(hx('#faf0d0'), key, 0.2);

      // Static produce in first two crates (distinct shapes per Produce trait!)
      const staticDraw = (gg) => {
        if (prodK === 'Berries & Flowers') {
          for (let x = 5; x <= 9; x += 2) { rect(gg, x, 33, 2, 2, F1[2]); put(gg, x, 33, F1[3]); }
          // Blooming flowers sticking up from tin bucket in crate 2
          rect(gg, 14, 32, 4, 3, hx('#7c8ca0'));
          for (const [fx, fy, fc] of [[14, 29, hx('#f4d048')], [16, 28, hx('#ee6a7a')], [18, 29, hx('#f4a448')]]) {
            line(gg, 16, 32, fx, fy + 1, hx('#3e7e3c')); rect(gg, fx - 1, fy, 2, 2, fc); put(gg, fx, fy, IN[5]);
          }
        } else if (prodK === 'Citrus & Melons') {
          for (let q = 0; q < 2; q++) fruitAt(gg, 5 + q * 3, 33, F1, q === 0);
          fruitAt(gg, 6, 31, F1, true);
          // Big striped watermelons in crate 2!
          for (const mx of [13, 17]) { rect(gg, mx, 31, 3, 4, F2[1]); rect(gg, mx + 1, 31, 1, 4, F2[2]); put(gg, mx + 1, 32, F2[3]); }
        } else if (prodK === 'Autumn Squash') {
          // Ribbed pumpkins!
          for (const px of [5, 8]) { rect(gg, px, 32, 3, 3, F1[2]); put(gg, px + 1, 32, F1[3]); put(gg, px + 1, 31, hx('#3a6a30')); }
          for (const px of [13, 16]) { fruitAt(gg, px, 33, F2, px === 13); }
          fruitAt(gg, 14, 31, F2, true);
        } else {
          for (let q = 0; q < 2; q++) fruitAt(gg, 5 + q * 3, 33, F1, q === 0);
          fruitAt(gg, 6, 31, F1, true);
          for (let q = 0; q < 2; q++) fruitAt(gg, 13 + q * 3, 33, F2, q === 1);
          fruitAt(gg, 14, 31, F2, true);
        }
      };

      // Crisp 6-orange visible pyramid on top of a 3-orange base (unmistakable triangle!)
      const pyrBase = [[21, 34], [24, 34], [27, 34]];
      const pyrSlots = [[22, 32], [25, 32], [28, 32], [23, 30], [27, 30], [25, 28]];
      const drops = Array.from({ length: rain ? 26 : snow ? 24 : dusk || morn ? 8 : 0 }, () => ({ x: R(), y: R(), sp: R.range(0.75, 1.25), ph: R.range(0, TAU) }));
      const ripples = Array.from({ length: rain ? 4 : 0 }, () => ({ x: R.int(3, n - 7), y: R.int(PV + 1, n - 3), ph: R.range(0, 3) }));
      const srcCol = new Uint32Array(n);
      for (let x = 0; x < n; x++) srcCol[x] = (x > W0 && x < W1) || (x > D0 && x < D1) ? IN[3] : x > SC && x < n - 1 ? IN[1] : 0;

      // Interactive state pools
      const rolls = Array.from({ length: 5 }, () => ({ on: 0, x: 0, y: 0, vx: 0, vy: 0, age: 0 }));
      const parts = Array.from({ length: 30 }, () => ({ on: 0, x: 0, y: 0, vx: 0, vy: 0, l: 0, m: 1, c: 0 }));
      let rIdx = 0, pIdx = 0, evCnt = 0, awnShake = 0, cardSwing = 0, lureX = -99, lureY = -99, petX = D0 + 2;
      const spawnP = (x, y, vx, vy, m, c) => { const p = parts[pIdx++ % parts.length]; p.on = 1; p.x = x; p.y = y; p.vx = vx; p.vy = vy; p.l = m; p.m = m; p.c = c; };

      return (t, dt) => {
        const mapX = x => (flip ? n - 1 - x : x);
        for (const tp of g.input.taps()) {
          evCnt++;
          const mx = mapX(tp.x * n), my = tp.y * n;
          if (my < 14) upLit = !upLit;
          awnShake = 1.6; cardSwing = 1.8;
          // Knock an orange off the pyramid!
          const r = rolls[rIdx++ % rolls.length];
          r.on = 1; r.x = 25; r.y = 28; r.vx = 9 + (evCnt % 4) * 2.5; r.vy = -8 - (evCnt % 3) * 2; r.age = 0;
          // Immediate tap burst (sparkles / splash / snow puff)
          for (let k = 0; k < 8; k++) {
            const a = K.hash(evCnt, k, seed) * TAU, sp = 6 + K.hash(evCnt, k + 10, seed) * 12;
            spawnP(mx, my, Math.cos(a) * sp, Math.sin(a) * sp - 4, 0.7, k & 1 ? IN[5] : OR[3]);
          }
          // Awning shake drops
          for (let k = 0; k < 4; k++) spawnP(W0 + 3 + k * 7, AW1 + 1, (K.hash(evCnt, k + 30, seed) - 0.5) * 4, 6, 0.65, snow ? snowC : IN[4]);
        }
        const dragOn = g.input.down && g.input.inside;
        if (dragOn) {
          evCnt++;
          lureX = mapX(g.input.x * n); lureY = g.input.y * n;
          awnShake = Math.max(awnShake, 0.7);
          spawnP(lureX, lureY, (K.hash(evCnt, 1, seed) - 0.5) * 8, -4 - K.hash(evCnt, 2, seed) * 5, 0.5, IN[5]);
        } else { lureX = -99; lureY = -99; }
        awnShake = Math.max(0, awnShake - dt * 1.8);
        cardSwing = Math.max(0, cardSwing - dt * 1.6);

        d.set(bg);
        // Upstairs apartment windows (toggles on tap!)
        if (!timber) {
          for (const [ux, uy, k] of [[8, 1, 0], [30, 1, 1]]) {
            rect(g, ux - 1, uy - 1, 9, 8, brickC[3]); rect(g, ux, uy, 7, 6, skyC[0]);
            if ((k === 0 && upLit) || (k === 1 && !upLit && fest)) {
              rect(g, ux, uy, 7, 6, IN[2]); rect(g, ux, uy, 2, 6, IN[3]); rect(g, ux + 5, uy, 2, 6, IN[3]); rect(g, ux + 2, uy, 3, 1, IN[4]);
            }
            rect(g, ux, uy + 2, 7, 1, brickC[3]); rect(g, ux - 1, uy + 6, 9, 1, snow ? snowC : brickC[4]);
          }
        }
        // Swinging OPEN card in door
        const cOff = Math.round(Math.sin(t * 9) * cardSwing);
        rect(g, D0 + 2 + cOff, 21, 5, 3, hx('#f4ecd8')); rect(g, D0 + 3 + cOff, 22, 3, 1, hx('#c0362e')); put(g, D0 + 4, 20, INK);

        // Striped scalloped awning (ripples when shaken/dragged!)
        for (let y = AW0; y <= AW1; y++) for (let x = W0 - 1; x <= W1 + 1; x++) {
          const st = ((x - W0 + 1) >> 1) & 1, r = y - AW0;
          const sh = y === AW1 && awnShake > 0.1 ? Math.round(Math.sin(t * 14 + x * 0.7) * awnShake * 0.6) : 0;
          if (y === AW1 && (x - W0 + 1) % 4 === 3) continue;
          const c = st ? A[1] : A[2];
          const col = snow && r === 0 ? snowC : r === 0 ? mix(c, amb, 0.5) : r < 3 ? mix(c, amb, 0.25) : y === AW1 ? mix(c, key, 0.22) : mix(c, amb, 0.12);
          put(g, x, y + sh, col);
        }

        // Lantern Fest chase: glowing swaying string lanterns across fascia & corner!
        if (fest) {
          for (let k = 0; k < 5; k++) {
            const lx = 5 + k * 9, ly = 15 + (k === 2 ? 1 : 0), sw = Math.round(Math.sin(t * 2.2 + k) * 0.6);
            rect(g, lx + sw - 1, ly, 3, 3, hx('#e0342c')); put(g, lx + sw, ly + 1, IN[5]); put(g, lx + sw, ly - 1, hx('#e8b838'));
            addPx(g, lx + sw - 2, ly + 1, hx('#ff7a48'), 0.35); addPx(g, lx + sw + 2, ly + 1, hx('#ff7a48'), 0.35);
          }
        }

        // Shopkeeper stacking oranges
        const cyc = t % 18, placeAt = [2, 5, 8], takeAt = [12, 14, 16];
        let filled = 0; for (const p of placeAt) if (cyc >= p) filled++; for (const p of takeAt) if (cyc >= p) filled--;
        let hand = null, carry = false;
        for (let k = 0; k < 3; k++) {
          const p = placeAt[k], q = takeAt[2 - k];
          if (cyc > p - 1.4 && cyc < p + 0.3) { const u = cl((cyc - (p - 1.4)) / 1.4, 0, 1), s = pyrSlots[3 + k]; hand = u < 0.35 ? [14, 32, u / 0.35 > 0.5] : [14 + (s[0] - 14) * ((u - 0.35) / 0.65), 32 + (s[1] - 32) * ((u - 0.35) / 0.65), cyc < p]; carry = hand[2]; }
          if (cyc > q - 0.2 && cyc < q + 1.3) { const u = cl((cyc - (q - 0.2)) / 1.5, 0, 1), s = pyrSlots[5 - k]; hand = [s[0] + (14 - s[0]) * u, s[1] + (32 - s[1]) * u, cyc > q]; carry = hand[2]; }
        }
        {
          let anyRoll = false; for (const r of rolls) if (r.on) anyRoll = true;
          const hy = 21;
          rect(g, SX - 3, hy - 1, 7, 7, INK); rect(g, SX - 4, hy + 5, 9, 10, INK);
          rect(g, SX - 2, hy, 5, 5, skin[1]); rect(g, SX - 2, hy, 1, 5, skin[2]);
          rect(g, SX - 2, hy, 5, 2, hairC); put(g, SX - 2, hy + 2, hairC); put(g, SX + 2, hy + 2, hairC);
          const lookR = anyRoll || lureX > SX;
          put(g, SX - 1 + (lookR ? 1 : 0), hy + 3, INK); put(g, SX + 1 + (lookR ? 1 : 0), hy + 3, INK);
          for (let y = hy + 5; y < 35; y++) for (let x = SX - 3; x <= SX + 3; x++) put(g, x, y, x === SX - 3 ? shirt[3] : x === SX + 3 ? shirt[1] : shirt[2]);
          for (let y = hy + 7; y < 35; y++) for (let x = SX - 2; x <= SX + 2; x++) put(g, x, y, x === SX - 2 ? apron[3] : y === hy + 7 ? apron[4] : apron[2]);
          const [hxp, hyp2] = hand ? [Math.round(hand[0]), Math.round(hand[1])] : [SX + 4, 32];
          line(g, hxp < SX ? SX - 3 : SX + 3, hy + 6, hxp, hyp2, shirt[2]);
          rect(g, hxp, hyp2, 2, 2, skin[1]);
          if (carry) fruitAt(g, hxp - 1, hyp2 - 2, OR, true);
        }

        // Produce & crisp orange pyramid
        staticDraw(g);
        let activeRolls = 0, targetX = -99;
        for (const r of rolls) if (r.on) { activeRolls++; if (targetX < 0) targetX = r.x; }
        for (const [ox, oy] of pyrBase) fruitAt(g, ox, oy, OR, false);
        const vis = Math.max(2, Math.min(pyrSlots.length, 3 + filled - activeRolls));
        for (let k = 0; k < vis; k++) { const [ox, oy] = pyrSlots[k]; fruitAt(g, ox, oy, OR, k === vis - 1 || (k & 1) === 0); }
        for (const [x0, x1] of C) for (let x = x0; x <= x1; x++) put(g, x, 35, wood[4]);

        // Companion on step (tracks lure or rolling orange, hops excitedly!)
        const trackX = lureX > -50 ? lureX : targetX;
        const goalX = lureX > -50 ? cl(lureX - 3, D0 - 6, D1 + 2) : D0 + 2;
        petX += (goalX - petX) * Math.min(1, dt * 6);
        const cx0 = Math.round(petX), cy0 = STEP - 7, watch = trackX > -50;
        const faceL = !watch || trackX < cx0 + 2;
        const hop = (watch && ((t * 7) | 0) % 2 === 0 && (lureX > -50 || activeRolls > 0)) ? -1 : 0;
        const drawCat = (x, y, pal, tuxedo, black) => {
          const tail = Math.sin(t * (watch ? 5 : 1.5)) > 0.2 ? 1 : 0, blink = K.hash(12, (t * 2) | 0, seed) > 0.93;
          rect(g, x + 1, y + 3, 5, 4, pal[1]); rect(g, x + 3, y + 2, 3, 5, pal[1]); rect(g, x + 1, y + 3, 1, 4, pal[2]);
          if (tuxedo) rect(g, x + 1, y + 4, 2, 3, pal[2]);
          rect(g, x + 1, y + 6, 2, 1, tuxedo ? pal[2] : pal[0]);
          const hx2 = faceL ? x : x + 2;
          rect(g, hx2, y, 4, 3, pal[1]); put(g, hx2, y - 1, pal[1]); put(g, hx2 + 3, y - 1, pal[1]); put(g, hx2, y, pal[2]);
          if (!blink) put(g, faceL ? hx2 + 1 : hx2 + 2, y + 1, black ? hx('#e6cc48') : INK);
          put(g, x + 6, y + 6, pal[1]); put(g, x + 7, y + 5, pal[1]); put(g, x + 7 + tail, y + 4, pal[1]); put(g, x + 7 + tail, y + 3, pal[2]);
          put(g, x + 5, y + 2, mix(pal[2], IN[4], 0.45));
        };
        if (compK === 'Street Dog') {
          const dC = [hx('#6e4224'), hx('#b87842'), hx('#e4ac74')], wag = ((t * (watch ? 10 : 4)) | 0) & 1;
          rect(g, cx0 + 1, cy0 + 2 + hop, 6, 5, dC[1]); rect(g, cx0 + 1, cy0 + 2 + hop, 1, 5, dC[2]);
          const hx2 = faceL ? cx0 - 1 : cx0 + 3;
          rect(g, hx2, cy0 - 1 + hop, 4, 3, dC[1]); put(g, hx2 + (faceL ? 3 : 0), cy0 + hop, dC[0]); // floppy ear
          put(g, hx2 + (faceL ? 1 : 2), cy0 + hop, INK);
          put(g, cx0 + 7, cy0 + 3 + hop - wag, dC[1]); put(g, cx0 + 8, cy0 + 2 + hop - wag, dC[2]);
        } else if (compK === 'Two Kittens') {
          const k1 = C_CATS['Ginger Cat'].map(hx), k2 = C_CATS['Tuxedo Cat'].map(hx);
          drawCat(cx0 - 2, cy0 + 1 + hop, k1, false, false);
          drawCat(cx0 + 4, cy0 + 1 - hop, k2, true, false);
        } else {
          drawCat(cx0, cy0 + hop, C_CATS[compK].map(hx), compK === 'Tuxedo Cat', compK === 'Black Cat');
        }

        // Bouncing rolling oranges
        for (const r of rolls) if (r.on) {
          r.age += dt; r.vy += 48 * dt; r.x += r.vx * dt; r.y += r.vy * dt;
          if (r.y > PV + 1) {
            r.y = PV + 1;
            if (Math.abs(r.vy) > 6) {
              spawnP(r.x, PV + 2, -4, -6, 0.35, snow ? snowC : IN[4]);
              spawnP(r.x + 2, PV + 2, 4, -6, 0.35, snow ? snowC : IN[4]);
            }
            r.vy = -Math.abs(r.vy) * 0.42;
          }
          if (r.x > n + 3 || r.age > 6) { r.on = 0; continue; }
          fruitAt(g, Math.round(r.x), Math.round(r.y), OR, ((t * 7) | 0) % 2 === 0);
        }

        // Wet pavement reflections (Rainy Night & Lantern Fest)
        if (rain || fest) {
          for (let y = PV + 1; y < n - 2; y++) {
            const fall = 1 - (y - PV - 1) / (n - PV - 2), wob = Math.round(Math.sin(y * 1.7 + t * 1.4) * 0.45), lv = Math.ceil(fall * 3) / 3;
            for (let x = 0; x < n; x++) {
              const src = srcCol[cl(x + wob, 0, n - 1)]; if (!src || (x + 1) % 3 === 0) continue;
              d[y * n + x] = mix(d[y * n + x], src, (rain ? 0.42 : 0.28) * lv + 0.05);
            }
          }
          for (const rp of ripples) {
            const p = ((t / 1.6 + rp.ph) % 1), cyc2 = ((t / 1.6 + rp.ph) | 0), x = (rp.x + ((K.hash(cyc2, 1, seed) * 26) | 0)) % (n - 6), y = rp.y;
            const rad = 1 + p * 3, a = 0.5 * (1 - p);
            for (let q = -Math.round(rad); q <= Math.round(rad); q++) blend(g, x + q, Math.abs(q) > rad - 1 ? y : y - 1, IN[3], a);
          }
        }
        // Atmosphere weather particles
        if (rain) {
          for (const r of drops) {
            const y = ((r.y * (n + 6) + t * 15 * r.sp) % (n + 6)) - 3, x = Math.round(((r.x * n + y * 0.25) % n + n) % n);
            for (let q = 0; q < 2; q++) { const yy = Math.round(y + q); if (yy < 0 || yy >= PV) continue; const i = yy * n + x; d[i] = mix(d[i], X.lum(d[i]) > 0.45 ? IN[5] : hx('#5e6496'), q ? 0.5 : 0.3); }
          }
        } else if (snow) {
          for (const r of drops) {
            const y = ((r.y * n + t * 6.5 * r.sp) % n), x = Math.round(((r.x * n + Math.sin(t * 1.4 + r.ph) * 2) % n + n) % n);
            put(g, x, y, snowC);
          }
        } else if (dusk || morn) {
          for (const r of drops) {
            const x = 6 + ((r.x * 36 + Math.sin(t * 2 + r.ph) * 3) % 36), y = 16 + ((r.y * 22 + Math.cos(t * 2.4 + r.ph) * 2) % 22);
            blend(g, x, y, IN[5], 0.55);
          }
        }

        // Firefly drag lure & tap particles
        if (dragOn) {
          addPx(g, lureX, lureY, IN[5], 0.9);
          for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) addPx(g, lureX + dx, lureY + dy, OR[3], 0.5);
        }
        for (const p of parts) if (p.on) {
          p.l -= dt; if (p.l <= 0) { p.on = 0; continue; }
          p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 12 * dt;
          blend(g, p.x, p.y, p.c, cl(p.l / p.m, 0, 1));
        }

        // Rare Find overlays
        if (rf.tier === 1) {
          // Rare · Fairy String Lights: festive warm-gold & pastel fairy bulbs strung gracefully under the scalloped awning!
          const fCols = [hx('#ffe884'), hx('#ff94a8'), hx('#98e8f4'), hx('#ffd068')];
          for (let x = W0; x <= W1; x++) {
            const u = (x - W0) / Math.max(1, W1 - W0);
            const ly1 = AW1 + 1 + Math.round(Math.sin(u * Math.PI) * 1.6);
            put(g, x, ly1, INK);
            if ((x - W0) % 3 === 1) {
              const k = ((x - W0) / 3) | 0;
              const tw = 0.55 + 0.45 * Math.sin(t * 3.2 + k * 1.7);
              const fc = fCols[k & 3];
              put(g, x, ly1 + 1, tw > 0.78 ? 0xffffffff : fc);
              addPx(g, x, ly1 + 1, fc, 0.35 * tw);
              addPx(g, x, ly1 + 2, fc, 0.2 * tw);
            }
          }
        } else if (rf.tier === 2) {
          // Secret · Delivery Bike: vintage mint-green grocer's delivery bicycle with wicker basket of oranges on the corner!
          const bx1 = 42, by1 = PV + 1;
          const mFr = hx('#42a88e'), mHi = hx('#86e0c2'), tir = hx('#20222e'), spk = hx('#b8c4d0'), wkr = hx('#c88e4c');
          // twin wheels with glinting spokes
          for (const wx1 of [bx1 - 4, bx1 + 4]) {
            for (const [dx1, dy1] of [[-1, -2], [0, -2], [1, -2], [-2, -1], [2, -1], [-2, 0], [2, 0], [-1, 1], [0, 1], [1, 1]]) put(g, wx1 + dx1, by1 + dy1, tir);
            put(g, wx1, by1 - 1, spk); put(g, wx1, by1, spk); put(g, wx1 - 1, by1 - 1, spk); put(g, wx1 + 1, by1 - 1, spk);
          }
          // mint-green diamond frame, saddle & handlebars
          line(g, bx1 - 4, by1 - 1, bx1 - 1, by1 - 5, mFr);
          line(g, bx1 - 1, by1 - 5, bx1 + 3, by1 - 5, mHi);
          line(g, bx1 + 3, by1 - 7, bx1 + 4, by1 - 1, mFr);
          line(g, bx1 - 4, by1 - 1, bx1, by1 - 1, mFr);
          rect(g, bx1 - 2, by1 - 6, 3, 1, hx('#4a2c1c')); // leather saddle
          put(g, bx1 + 2, by1 - 7, spk); put(g, bx1 + 3, by1 - 7, spk); // handlebars
          // wicker front basket brimming with bright oranges + glinting brass bell!
          rect(g, bx1 + 3, by1 - 6, 4, 3, wkr);
          put(g, bx1 + 4, by1 - 7, OR[2]); put(g, bx1 + 5, by1 - 7, OR[3]); put(g, bx1 + 6, by1 - 6, OR[2]);
          if ((Math.floor(t * 4) % 3) === 0) put(g, bx1 + 2, by1 - 8, 0xffffffff);
        }

        if (flip) mirror(g);
        for (let k = 0; k < signCells.length; k += 2) { const x = signCells[k], y = signCells[k + 1]; put(g, x + 1, y + 1, fasc[0]); }
        for (let k = 0; k < signCells.length; k += 2) put(g, signCells[k], signCells[k + 1], signC);
      };
    },
  });
})();

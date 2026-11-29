// Daily issue: from collections-replacements/lab/public/js/p96-tropical.js (server/tools/import-daily-issue.mjs), its counted pieces only
// Set 4 · Tropical: rainforest animals close up in the wet green, drawn big in chunky cells: a sloth hanging from its
// branch, a tree frog on a leaf at night, parrots on a bough. Each answers tap and drag, with 3 transformative
// Legendary editions per piece (1/400 total = 1/1200 each). Uses the U.K4 kit from p31-cartography.
(function () {
  'use strict';
  const Math = window.Math;
  const P = window.Proto, U = P.U, X = U.X, K = U.K4;
  const add = def => P.addPixel(Object.assign({ set: 4, fam: 'Tropical' }, def));
  const T = (g, k, v) => (g.trait ? g.trait(k, v) : v);
  const { mixPk: mix, put, rect } = X;
  const hx = K.hx, TAU = Math.PI * 2;
  const cl = (v, a, b) => (v < a ? a : v > b ? b : v);
  const ramp = s => s.trim().split(/\s+/).map(hx);
  const ease = u => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));
  const fr = v => v - Math.floor(v);
  const blend = (g, x, y, c, a) => { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < g.n && y < g.n) { const i = y * g.n + x; g.d[i] = mix(g.d[i], c, a); } };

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
  const hpick = (R, g, home, opts) => { const v = wpick(R, opts); return g.home ? home : v; };

  // Broad rainforest leaf folded along its midrib, lit on the side facing (lx, ly). T = [deep, shade, base, lit, rim].
  function leaf(G, x0, y0, a, len, wid, bend, T5, lx, ly) {
    const m = Math.max(8, Math.round(len * 1.5)), sx = [], sy = [], dx = [], dy = [];
    let x = x0, y = y0;
    for (let i = 0; i <= m; i++) {
      const an = a + bend * i / m;
      sx.push(x); sy.push(y); dx.push(Math.cos(an)); dy.push(Math.sin(an));
      x += Math.cos(an) * len / m; y += Math.sin(an) * len / m;
    }
    let bx0 = 1e9, by0 = 1e9, bx1 = -1e9, by1 = -1e9;
    for (let i = 0; i <= m; i++) { bx0 = Math.min(bx0, sx[i]); bx1 = Math.max(bx1, sx[i]); by0 = Math.min(by0, sy[i]); by1 = Math.max(by1, sy[i]); }
    const n = G.n;
    for (let cy = Math.max(0, Math.floor(by0 - wid - 1)); cy <= Math.min(n - 1, Math.ceil(by1 + wid + 1)); cy++) {
      for (let cx = Math.max(0, Math.floor(bx0 - wid - 1)); cx <= Math.min(n - 1, Math.ceil(bx1 + wid + 1)); cx++) {
        const px = cx + 0.5, py = cy + 0.5;
        let bi = 0, bd = 1e9;
        for (let i = 0; i <= m; i++) { const e = (px - sx[i]) ** 2 + (py - sy[i]) ** 2; if (e < bd) { bd = e; bi = i; } }
        const ox = px - sx[bi], oy = py - sy[bi], along = ox * dx[bi] + oy * dy[bi], s = -ox * dy[bi] + oy * dx[bi];
        if ((bi === 0 && along < -0.3) || (bi === m && along > 0.3)) continue;
        const u = bi / m, w = wid * Math.pow(Math.sin(Math.PI * Math.pow(u, 0.62)), 0.75);
        const as = Math.abs(s);
        if (as > w) continue;
        const face = (s > 0 ? 1 : -1) * (-dy[bi] * lx + dx[bi] * ly);
        let c;
        if (as < 0.6 && u < 0.93) c = face > 0 ? T5[4] : T5[3];
        else if (as > w - 1) c = face > 0.15 ? T5[4] : T5[1];
        else {
          const vein = fr(u * len / 3.6 - as / Math.max(1, w) * 0.9) < 0.17;
          c = face > 0 ? (vein ? T5[2] : T5[3]) : (vein ? T5[1] : as < 1.8 ? T5[1] : T5[2]);
        }
        G.d[cy * n + cx] = c;
      }
    }
    return { x: sx[m], y: sy[m] };
  }

  // Falling rain streaks keyed to deterministic clocks
  function rain(g, t, seed, count, col, a, slant) {
    const n = g.n;
    for (let k = 0; k < count; k++) {
      const x0 = K.hash(k, 1, seed) * (n + 10) - 5, sp = 22 + 10 * K.hash(k, 3, seed);
      const y = ((t * sp + K.hash(k, 2, seed) * (n + 8)) % (n + 8)) - 4;
      for (let q = 0; q < 3; q++) blend(g, x0 + slant * (y + q), y + q, col, a * (0.5 + q * 0.25));
    }
  }

  // Water bead swelling and falling from a leaf tip or branch underside
  function drip(g, x, y, t, per, ph, cols, fall) {
    const q = fr(t / per + ph);
    x = Math.round(x); y = Math.round(y);
    if (q < 0.78) {
      if (q > 0.25) put(g, x, y + 1, cols[0]);
      put(g, x, y, q > 0.55 ? cols[1] : cols[0]);
      if (q > 0.55) put(g, x, y + 2, cols[0]);
    } else {
      const fy = y + 2 + Math.pow((q - 0.78) / 0.22, 2) * fall;
      blend(g, x, fy, cols[0], 0.7); blend(g, x, fy + 1, cols[1], 0.9);
    }
  }

  // Soft round far-canopy crowns
  function crowns(G, seed, R, y0, y1, T3, lx, count) {
    for (let k = 0; k < count; k++) {
      const cx = R.range(-4, G.n + 4), cy = R.range(y0, y1), r = R.range(4, 8);
      K.ell(G, cx, cy, r, r * 0.8, (x, y, nx, ny) => {
        const l = nx * lx * 0.7 - ny * 0.7 + (K.hash(x >> 1, y >> 1, seed + k) - 0.5) * 0.5;
        return l > 0.35 ? T3[2] : l > -0.25 ? T3[1] : T3[0];
      });
    }
  }

  // Tiny hibiscus blossom icon (used for Sloth & Parrot taps/props)
  function hibiscus(g, cx, cy, cols, spin) {
    const x = Math.round(cx), y = Math.round(cy);
    const pts = spin ? [[-2, 0], [2, 0], [0, -2], [0, 2], [-1, -1], [1, 1], [-1, 1], [1, -1]] : [[-2, -1], [2, -1], [-1, 2], [1, 2], [0, -2], [-1, 0], [1, 0], [0, 1]];
    for (let i = 0; i < pts.length; i++) put(g, x + pts[i][0], y + pts[i][1], i < 4 ? cols[0] : cols[1]);
    put(g, x, y, cols[2]);
  }

  // Tiny sparkle cross
  function spark(g, cx, cy, c0, c1, big) {
    const x = Math.round(cx), y = Math.round(cy);
    put(g, x, y, c0);
    if (big) { put(g, x - 1, y, c1); put(g, x + 1, y, c1); put(g, x, y - 1, c1); put(g, x, y + 1, c1); }
  }

  // ================================================================ SLOTH
  const SLOTHS = {
    Brown:  { fur: ramp('#2a1c16 #4e3828 #76583e #9c7e5c #c4a882'), face: ramp('#c4b494 #eee2c6'), mask: hx('#3a2418'), nose: hx('#1e120e'), blush: hx('#d87870') },
    Tawny:  { fur: ramp('#2e2618 #58492e #84714a #aa986a #d2c296'), face: ramp('#cabca0 #f2e8cc'), mask: hx('#40301c'), nose: hx('#20160e'), blush: hx('#e08474') },
    Mossy:  { fur: ramp('#22241a #45462e #6a6a46 #908e64 #b8b48c'), face: ramp('#c2baa0 #eae6cc'), mask: hx('#342a1a'), nose: hx('#1a140e'), blush: hx('#cf7c74') },
    Albino: { fur: ramp('#7a6a5e #a89684 #d0c0aa #e8dcc8 #faf2e2'), face: ramp('#e8d4c8 #fff4ec'), mask: hx('#b8988a'), nose: hx('#c86e74'), blush: hx('#f49898') },
  };
  const SL_LIGHT = {
    Overcast: {
      sky: ramp('#4e6e60 #6a8a78 #8eaa94 #b4c8b0'), far: ramp('#3e5e50 #557564 #6e8e78'),
      leaf: ramp('#0e2418 #1a4428 #2a6634 #4e9044 #9cc674'), bark: ramp('#22160e #3c2a1c #5a422e #7c6448'),
      moss: ramp('#3a5422 #64843a'), rim: hx('#e4eed4'), rain: hx('#dceee2'), ink: hx('#0e140c'), tint: [hx('#2a3a30'), 0], lx: -0.5,
    },
    'Morning Mist': {
      sky: ramp('#7a8a72 #98a88a #bcc4a2 #dcdcb8'), far: ramp('#6e8070 #849684 #a0ae94'),
      leaf: ramp('#122416 #234a26 #366a2e #6a9a40 #d4dc8c'), bark: ramp('#2a1c12 #46321e #66482e #8c6c46'),
      moss: ramp('#4a6226 #7c9a3c'), rim: hx('#f6eebc'), rain: hx('#f4f2dc'), ink: hx('#121810'), tint: [hx('#a0a888'), 0.08], lx: -1,
    },
    Sunbeam: {
      sky: ramp('#2a5038 #487648 #88a454 #f2d47c'), far: ramp('#1e4230 #325e3c #588248'),
      leaf: ramp('#0c2014 #1a3e22 #2e642c #669a38 #f0d86c'), bark: ramp('#20120a #3e2414 #683e22 #9c6838'),
      moss: ramp('#3c5e1c #88a836'), rim: hx('#ffe48a'), rain: hx('#fff0bc'), ink: hx('#10120a'), tint: [hx('#e8a040'), 0.08], lx: 1,
    },
    Twilight: {
      sky: ramp('#161630 #26244a #483868 #9a6080'), far: ramp('#141c2c #202c42 #344460'),
      leaf: ramp('#08101a #102430 #1c3c44 #346060 #98aec0'), bark: ramp('#120c16 #241828 #3c2a3a #5e4456'),
      moss: ramp('#1c3634 #386252'), rim: hx('#f4b4a8'), rain: hx('#c8d0ec'), ink: hx('#080812'), tint: [hx('#3a3460'), 0.22], lx: 1,
    },
  };

  add({
    name: 'Sloth', countTraits: ["Light","Company","Rare Find"], seed: 0, sizes: [50], fps: 12,
    interactive: 'Tap anywhere to toss a hibiscus blossom the sloth reaches for and nibbles with a blush; hold and drag to sway the branch and lure its gaze with a glowing forest mote.',
    recipe: 'A chunky rainforest sloth hanging upside down from a mossy canopy bough, sagging liana, or forked branch by a misty waterfall, sometimes cradling a tiny baby or sharing the limb with a heliconia, orchid, blue morpho, or toucan chick. Tap to toss a hibiscus treat it reaches for and nibbles; drag to sway the branch and guide its sleepy eyes.',
    make(R, U, g) {
      const { n, d } = g, seed = R.int(1, 9999);
      const leg = legOf(g, 'Sloth', ['Orbital Tether', 'Neon Skyrail', 'Cloud Kingdom']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');

      // Standard rolls drawn unconditionally so R never shifts
      const coatK = hpick(R, g, 'Brown', [['Brown', 40], ['Tawny', 26], ['Mossy', 22], ['Albino', 12]]);
      const lightK = hpick(R, g, 'Overcast', [['Overcast', 34], ['Morning Mist', 24], ['Sunbeam', 22], ['Twilight', 20]]);
      const sceneK = hpick(R, g, 'Canopy Branch', [['Canopy Branch', 38], ['Vine Hammock', 26], ['Forked Bough', 22], ['Waterfall Mist', 14]]);
      const compK = hpick(R, g, 'Heliconia', [['Heliconia', 30], ['Orchid', 24], ['Blue Morpho', 24], ['Baby Sloth', 14], ['Toucan Chick', 8]]);
      const rainK = hpick(R, g, 'Drizzle', [['Drizzle', 38], ['Drips', 30], ['Shower', 20], ['Sunbeams', 12]]);
      const sideStd = g.home ? 1 : R.sign();
      const yb0Std = g.home ? 14 : R.int(11, 17);
      const slopeStd = g.home ? -0.08 : R.range(-0.18, 0.18);

      const bg = new Uint32Array(n * n), G = { n, d: bg }, Lr = K.layer(n);

      // Shared sloth renderer parameterized by palettes/style so both Standard and all 3 Legendaries draw an unmistakable sloth
      let FU, FA, MASK, NOSE, BLUSH, INK, RIM, lx = -0.5;
      let side = sideStd, yb0 = yb0Std, slope = slopeStd, BT = 6, vineSag = 0;
      let hasBaby = false, hasMorpho = false, hasToucan = false, toucanX = 0;
      let drips = [], fireflies = [], petals = [], bubbles = [], stars = [], dust = [];
      let rainCount = 0, rainCol = hx('#dceee2'), rainSlant = 0.15, showBeams = false;
      let legStyle = null;

      let rf = { tier: 0, label: 'None', R: null };
      if (!leg) {
        rf = rareOf(g, 'Sloth', 'Golden Hibiscus', 'Pygmy Marmoset');
        T(g, 'Rare Find', rf.label);
        T(g, 'Coat', coatK); T(g, 'Light', lightK); T(g, 'Scene', sceneK); T(g, 'Company', compK); T(g, 'Weather', rainK);
        const C = SL_LIGHT[lightK], tint = c => mix(c, C.tint[0], C.tint[1]), S = SLOTHS[coatK];
        FU = S.fur.map(tint); FA = S.face.map(tint); MASK = tint(S.mask); NOSE = S.nose; BLUSH = tint(S.blush);
        FU[4] = mix(FU[4], C.rim, 0.25); INK = mix(C.ink, FU[0], coatK === 'Albino' ? 0.14 : 0.4); RIM = C.rim; lx = C.lx;
        if (sceneK === 'Vine Hammock') { vineSag = 5.5; BT = 4; yb0 = Math.min(yb0, 12); slope *= 0.4; }
        else if (sceneK === 'Forked Bough') { slope = side * -0.18; yb0 = 15; }
        else if (sceneK === 'Waterfall Mist') { yb0 = 13; }
        const yb = x => Math.round(yb0 + (x - n / 2) * slope + vineSag * (1 - Math.pow((x - n / 2) / (n * 0.55), 2)));

        // Sky / backdrop
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          const v = y / n + (X.dith4(x, y) - 0.5) * 0.12;
          bg[y * n + x] = v < 0.15 ? C.sky[3] : v < 0.28 ? C.sky[2] : v < 0.55 ? C.sky[1] : C.sky[0];
        }
        // Twilight crescent moon & stars
        if (lightK === 'Twilight') {
          const mx = side > 0 ? 10 : n - 11, my = 7;
          K.ell(G, mx, my, 3.6, 3.6, hx('#f4e2b8'));
          K.ell(G, mx + 1.6, my - 0.8, 3.1, 3.1, C.sky[3]);
          for (let k = 0; k < 12; k++) put(G, R.int(2, n - 3), R.int(1, 14), mix(C.sky[3], hx('#fff0d8'), 0.55));
        }
        // Waterfall strip in background
        if (sceneK === 'Waterfall Mist') {
          const wx = Math.round(n * (side > 0 ? 0.24 : 0.76));
          for (let y = 8; y < n; y++) {
            const w = 3 + ((y - 8) / 14);
            for (let dx = -Math.ceil(w); dx <= Math.ceil(w); dx++) {
              const ad = Math.abs(dx) / w;
              const wc = ad < 0.45 ? mix(C.sky[3], hx('#e8f8f4'), 0.45) : ad < 0.8 ? C.sky[2] : C.far[2];
              if (K.hash(wx + dx, y >> 1, seed + 19) > 0.15) put(G, wx + dx, y, wc);
            }
          }
          // Misty pool plume at base
          K.ell(G, wx, n - 2, 11, 5, (x, y, nx, ny) => mix(C.sky[2], hx('#e6f4f0'), (1 - ny) * 0.35));
        }
        crowns(G, seed, R, 10, 26, C.far, lx, g.home ? 9 : R.int(7, 11));
        for (let k = 0; k < 6; k++) crowns(G, seed + 50, R, 30, 44, [mix(C.far[0], C.leaf[1], 0.5), C.far[0], C.far[1]], lx, 1);

        // Hanging far vines
        for (let k = 0, m = sceneK === 'Vine Hammock' ? 6 : R.int(2, 4); k < m; k++) {
          const vx = R.range(3, n - 3), len = R.range(14, 34), ph = R.range(0, TAU);
          for (let y = 0; y < len; y++) put(G, vx + Math.round(Math.sin(y * 0.2 + ph) * 1.2), yb(vx) + y, mix(C.far[0], C.bark[1], 0.5));
        }
        // Back haze leaves
        const L = K.layer(n), tips = [];
        const backLeaf = [mix(C.far[0], C.leaf[0], 0.4), mix(C.far[0], C.leaf[1], 0.5), C.far[0], C.far[1], C.far[2]];
        for (let k = 0, m = R.int(3, 5); k < m; k++) {
          const x0 = R.range(0, n), up = R.bool(0.5);
          leaf(G, x0, up ? R.range(n * 0.55, n * 0.8) : R.range(n * 0.3, n * 0.5), up ? -Math.PI / 2 + R.range(-0.9, 0.9) : Math.PI / 2 + R.range(-0.7, 0.7), R.range(10, 15), R.range(3, 4.5), R.range(-0.5, 0.5), backLeaf, lx, -1);
        }
        // Foreground leaves
        const lcount = g.home ? 4 : R.int(3, 5), flipL = g.home ? false : R.bool(0.5);
        for (let k = 0; k < lcount; k++) {
          const left = (k % 2 === 0) !== flipL, bottom = k !== 3;
          const x0 = k === 2 ? R.range(n * 0.3, n * 0.7) : left ? R.range(-5, 3) : R.range(n - 3, n + 5);
          const y0 = bottom ? R.range(n + 1, n + 5) : R.range(-3, 3);
          const a = k === 2 ? -Math.PI / 2 + R.range(-0.5, 0.5) : bottom ? (left ? R.range(-1.0, -0.45) : Math.PI + R.range(0.45, 1.0)) : (left ? R.range(0.15, 0.6) : Math.PI - R.range(0.15, 0.6));
          const len = k === 2 ? R.range(12, 16) : R.range(20, 26);
          tips.push(leaf(L, x0, y0, a, len, R.range(5.5, 7.5), (Math.cos(a) > 0 ? 1 : -1) * R.range(0.4, 0.9) * (bottom ? 1 : -1), C.leaf, lx, -1));
        }
        // Forked upper sub-branch if Forked Bough
        if (sceneK === 'Forked Bough') {
          const fx0 = side > 0 ? 14 : n - 15, fy0 = yb(fx0) + 1;
          K.thick(L, fx0, fy0, fx0 - side * 14, fy0 - 11, 4, C.bark[1]);
          X.line(L, fx0, fy0 - 1, fx0 - side * 14, fy0 - 12, C.bark[3]);
          leaf(L, fx0 - side * 8, fy0 - 7, side > 0 ? -2.4 : -0.7, 11, 3.8, side * 0.4, C.leaf, lx, -1);
        }
        // Main branch or woven liana vine
        for (let x = 0; x < n; x++) {
          const y0 = yb(x);
          for (let q = 0; q < BT; q++) {
            let c = q === 0 ? C.bark[3] : q < 2 ? C.bark[2] : q < BT - 1 ? (K.hash(x >> 1, q, seed) < 0.3 ? C.bark[2] : C.bark[1]) : C.bark[0];
            if (sceneK === 'Vine Hammock') {
              const twist = ((x + q * 2) % 6) < 2;
              c = q === 0 ? C.moss[1] : twist ? C.bark[2] : C.bark[1];
            } else if (q < 2 && K.hash(x >> 2, 0, seed + 3) < 0.45) c = q === 0 ? C.moss[1] : C.moss[0];
            if (q === 0 && K.hash(x, 1, seed) < 0.3) c = mix(c, C.rim, 0.35);
            if (y0 + q >= 0 && y0 + q < n) L.d[(y0 + q) * n + x] = c;
          }
          if (sceneK !== 'Vine Hammock' && K.hash(x >> 2, 9, seed) < 0.3 && K.hash(x, 8, seed) < 0.6) put(L, x, yb(x) - 1, C.moss[1]);
        }
        // Static visitors (Heliconia / Orchid)
        const fx = Math.round(n / 2 - side * (g.home ? 17 : R.range(14, 19)));
        const VIS = { red: ramp('#5a1018 #a8241c #dc4a26 #ff8a4a'), gold: ramp('#c08a10 #f6cc3a'), pink: ramp('#5e2452 #a04680 #dc7cb0 #ffd0e6'), stem: C.leaf[2] };
        if (compK === 'Heliconia') {
          const top = n - (g.home ? 22 : R.int(19, 24));
          for (let y = top; y < n; y++) { put(L, fx, y, C.leaf[2]); put(L, fx + 1, y, C.leaf[1]); }
          for (let k = 0; k < 5; k++) {
            const s = k % 2 ? 1 : -1, by = n - 4 - k * 3.6, bl = 6 - k * 0.7;
            if (by < top) break;
            for (let q = 0; q < bl; q++) {
              const xx = fx + (s > 0 ? 2 : -1) + s * q, yy = Math.round(by - q * 0.8), tip = q > bl - 2;
              put(L, xx, yy, tip ? VIS.gold[1] : VIS.red[q < 1 ? 1 : 2]); put(L, xx, yy + 1, tip ? VIS.gold[0] : VIS.red[1]);
              if (!tip) put(L, xx, yy - 1, VIS.red[3]);
            }
          }
          put(L, fx, top - 1, VIS.red[2]); put(L, fx + 1, top - 1, VIS.gold[1]);
        } else if (compK === 'Orchid') {
          const y0 = yb(fx), s = -side;
          for (let q = 0; q < 7; q++) { put(L, fx + q, y0 - 1 - (q > 4 ? 1 : 0), C.leaf[3]); put(L, fx - q, y0 - 1 - (q > 4 ? 1 : 0), C.leaf[2]); }
          const st = [];
          for (let q = 0; q < 14; q++) { const u = q / 13, xx = fx + s * Math.round(u * 9), yy = y0 - 2 - Math.round(Math.sin(u * 2.6) * 7); put(L, xx, yy, VIS.stem); st.push([xx, yy]); }
          for (const k of [5, 8, 11, 13]) { const [xx, yy] = st[k]; for (const [ddx, ddy, c] of [[0, -1, 2], [-1, 0, 2], [1, 0, 2], [0, 0, 3], [-1, -1, 3], [1, -1, 2], [0, 1, 1], [-1, 1, 2], [1, 1, 2], [0, 2, 0]]) put(L, xx + ddx, yy + 2 + ddy, VIS.pink[c]); }
        }
        K.commit(G, L, C.ink);

        // Precompute sunbeam shafts into bg for Sunbeam light / Sunbeams weather
        showBeams = lightK === 'Sunbeam' || rainK === 'Sunbeams';
        if (showBeams) {
          for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
            const band = Math.sin((x * 0.24 - y * 0.14) + seed * 0.1);
            if (band > 0.72) bg[y * n + x] = mix(bg[y * n + x], hx('#ffe898'), (band - 0.72) * 0.45);
          }
          for (let k = 0; k < 10; k++) dust.push([R.range(2, n - 2), R.range(4, n - 4), R.range(0, TAU), R.range(0.4, 0.9)]);
        }
        if (lightK === 'Twilight') for (let k = 0; k < 7; k++) fireflies.push([R.range(3, n - 3), R.range(8, n - 6), R.range(0, TAU), R.range(0.5, 1.1)]);

        for (const tp of tips) if (tp.x > 1 && tp.x < n - 2 && tp.y > 0 && tp.y < n - 4) drips.push([tp.x, tp.y + 1, R.range(3, 6), R.range(0, 1), n - tp.y]);
        for (let k = 0, m = rainK === 'Shower' ? 5 : 3; k < m; k++) { const x = R.range(3, n - 3); drips.push([x, yb(x) + BT, R.range(3.5, 7), R.range(0, 1), n]); }
        rainCount = rainK === 'Shower' ? 24 : rainK === 'Drizzle' ? 12 : 0;
        rainCol = C.rain;
        hasBaby = compK === 'Baby Sloth';
        hasMorpho = compK === 'Blue Morpho';
        hasToucan = compK === 'Toucan Chick';
        toucanX = side > 0 ? 7 : n - 8;
      } else {
        // ============================================================ SLOTH LEGENDARIES
        const LR = leg.R;
        side = LR.sign();
        yb0 = LR.int(12, 16);
        slope = LR.range(-0.14, 0.14);

        if (leg.id === 0) {
          // 1. ORBITAL TETHER: Zero-G orbital horizon above a glowing curved exoplanet
          const planetK = wpick(LR, [['Azure Limb', 36], ['Solar Ring', 34], ['Nebula Exo', 30]]);
          const tetherK = wpick(LR, [['Solar Truss', 36], ['Plasma Rail', 34], ['Station Boom', 30]]);
          const gearK = wpick(LR, [['EVA Visor', 36], ['Starlight Fur', 34], ['Meteor Drift', 30]]);
          T(g, 'Planet', planetK); T(g, 'Tether', tetherK); T(g, 'Orbit', gearK);
          const PL = {
            'Azure Limb': { space: ramp('#040718 #080d28 #101940'), atmo: ramp('#144888 #2298d8 #68ecff #e8ffff'), surf: ramp('#07142a #0c264a #184878 #3c86b8 #96d8f0'), city: hx('#ffd878'), rim: hx('#78f4ff'), acc: hx('#ffd458') },
            'Solar Ring': { space: ramp('#060718 #0d0f2a #181a42'), atmo: ramp('#7a3210 #d86e1c #ffc248 #fff8cc'), surf: ramp('#1e0e0c #421e14 #783a1c #b86c2c #ecc068'), city: hx('#88f4ff'), rim: hx('#ffd868'), acc: hx('#58e8ff') },
            'Nebula Exo': { space: ramp('#08051a #130b2e #22144a'), atmo: ramp('#6a1868 #c83298 #ff78cc #ffe8f8'), surf: ramp('#160a24 #321646 #5c2870 #9e4ca4 #e498dc'), city: hx('#78f8ff'), rim: hx('#ff94dc'), acc: hx('#58f0ff') },
          }[planetK];
          FU = ramp('#222c46 #3c4e74 #6c84ae #a8c2e4 #eef6ff');
          FU[4] = mix(FU[4], PL.rim, 0.35);
          FA = [mix(hx('#9ab0cc'), PL.rim, 0.2), hx('#eef8ff')];
          MASK = hx('#18223a'); NOSE = hx('#0c1224'); BLUSH = PL.acc; INK = hx('#070b1c'); RIM = PL.atmo[3]; lx = -0.5;
          BT = 5;
          const yb = x => Math.round(yb0 + (x - n / 2) * slope);

          // Deep starlit space + curved glowing planet horizon below
          const px0 = n * LR.range(0.36, 0.64), py0 = n + LR.range(24, 30), pr = LR.range(38, 42);
          for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
            const dx = x - px0, dy = y - py0, dist = Math.hypot(dx, dy) - pr;
            if (dist < 0) {
              // Planet body with atmospheric limb brightening + swirled cloud bands + dark-side city lights
              const edge = cl(1 + dist / 10, 0, 1);
              const swirl = Math.sin(x * 0.22 + Math.sin(y * 0.18 + seed) * 1.8) * 0.5 + 0.5;
              const term = cl(edge * 0.85 + (dx / pr) * 0.35 * side + swirl * 0.35 + (X.dith4(x, y) - 0.5) * 0.14, 0, 1);
              let c = PL.surf[cl(Math.floor(term * 4.8), 0, 4)];
              if (dist > -1.8) c = PL.atmo[2];
              else if (dist > -3.2 && X.dith4(x, y) > 0.4) c = mix(c, PL.atmo[1], 0.65);
              else if (term < 0.35 && K.hash(x, y, seed + 77) < 0.045) c = PL.city;
              bg[y * n + x] = c;
            } else if (dist < 7.5) {
              // Crisp incandescent atmospheric limb halo fading into deep space
              const g1 = dist < 1.2 ? PL.atmo[3] : dist < 2.6 ? PL.atmo[2] : dist < 4.5 ? PL.atmo[1] : dist < 6.2 ? PL.atmo[0] : mix(PL.space[2], PL.atmo[0], 0.45);
              bg[y * n + x] = (dist > 2.2 && X.dith4(x, y) > 0.72) ? PL.space[1] : g1;
            } else {
              const neb = Math.sin(x * 0.12 - y * 0.16 + seed) * 0.5 + 0.5;
              const v = cl((1 - y / n) * 0.6 + neb * 0.45 + (X.dith4(x, y) - 0.5) * 0.12, 0, 1);
              bg[y * n + x] = PL.space[cl(Math.floor(v * 2.6), 0, 2)];
            }
          }
          // Planetary ring slicing through upper space for Solar Ring, or distant crescent moon for other planets
          if (planetK === 'Solar Ring') {
            for (let x = 0; x < n; x++) {
              const ry = 26 + (x - n / 2) * (-0.36 * side) - Math.sin((x / n) * Math.PI) * 5;
              if (ry < 38) {
                blend(G, x, ry - 1, PL.atmo[1], 0.55);
                put(G, x, Math.round(ry), PL.atmo[2]);
                put(G, x, Math.round(ry) + 1, PL.atmo[3]);
                blend(G, x, ry + 2, PL.atmo[0], 0.5);
              }
            }
          } else {
            const mx = side > 0 ? 9 : n - 10, my = 7;
            K.ell(G, mx, my, 3.6, 3.6, PL.atmo[3]);
            K.ell(G, mx + side * 1.5, my - 0.9, 3.1, 3.1, PL.space[0]);
          }
          // Crisp deep-space static starfield above horizon
          for (let k = 0; k < 28; k++) {
            const sx = LR.int(1, n - 2), sy = LR.int(1, 34);
            if (Math.hypot(sx - px0, sy - py0) > pr + 5) put(G, sx, sy, k % 5 === 0 ? PL.atmo[3] : k % 3 === 0 ? PL.rim : hx('#8aa4d4'));
          }
          // High-tech Orbital Tether / Solar Truss / Plasma Rail perch
          const L = K.layer(n);
          const MET = ramp('#162034 #2e3e5a #5e7496 #a8c0dc #eef6ff');
          const SOL = ramp('#0c2858 #1a54a8 #3898e8 #88dcff');
          const beacons = [];
          for (let x = 0; x < n; x++) {
            const y0 = yb(x);
            for (let q = 0; q < BT; q++) {
              let c;
              if (tetherK === 'Plasma Rail') {
                const node = (x % 9) === 0;
                c = q === 0 ? MET[3] : q === BT - 1 ? PL.rim : q === 2 ? (node ? hx('#ffffff') : PL.atmo[3]) : PL.atmo[1];
              } else if (tetherK === 'Solar Truss') {
                const cell = (x % 8) < 5;
                c = q === 0 ? MET[4] : q === BT - 1 ? mix(MET[1], PL.rim, 0.45) : cell ? (q === 2 ? SOL[2] : SOL[1]) : MET[2];
              } else {
                const stripe = ((x + q) % 10) < 2;
                c = q === 0 ? MET[4] : q === BT - 1 ? mix(MET[0], PL.rim, 0.5) : stripe ? PL.acc : q < 3 ? MET[2] : MET[1];
              }
              put(L, x, y0 + q, c);
            }
            if (x % 14 === 5) beacons.push([x, y0 - 1]);
            if (tetherK === 'Solar Truss' && (x % 14 === 3 || x % 14 === 4)) {
              put(L, x, y0 - 1, SOL[3]); put(L, x, y0 - 2, SOL[2]);
            }
          }
          K.commit(G, L, INK);
          for (let k = 0; k < 14; k++) stars.push([LR.range(2, n - 2), LR.range(2, 34), LR.range(0, TAU), LR.range(1.6, 3.6)]);
          for (let k = 0; k < 14; k++) bubbles.push([LR.range(2, n - 2), LR.range(4, n - 4), LR.range(0.5, 1.5), LR.range(0, TAU), k % 3 === 0 ? PL.atmo[3] : PL.rim, PL.acc]);
          legStyle = { id: 0, planetK, tetherK, gearK, PL, beacons, px0, py0, pr };
        } else if (leg.id === 1) {
          // 2. NEON SKYRAIL: Cyber-metropolis rooftop megastructures, zipping hover-traffic trails & neon rain sheen
          const distK = wpick(LR, [['Holo-Cyan', 36], ['Crimson Sector', 34], ['Volt Spire', 30]]);
          const skyK = wpick(LR, [['Twin Arcologies', 36], ['Holo-Spire', 34], ['Skybridge Deck', 30]]);
          const railK = wpick(LR, [['Maglev Conduit', 36], ['Holo-Beam', 34], ['Chrome Gantry', 30]]);
          T(g, 'District', distK); T(g, 'Skyline', skyK); T(g, 'Rail', railK);
          const CY = {
            'Holo-Cyan':      { sky: ramp('#060818 #0c102c #181a44 #2c245c'), bld: ramp('#090d1e #121a34 #1e2a4e #32446e'), n1: hx('#34f0ff'), n2: hx('#ff3ea8'), n3: hx('#ffe060'), fur: ramp('#182238 #2c3e5e #4a668e #82a4cc #d8f0ff'), ink: hx('#050814') },
            'Crimson Sector': { sky: ramp('#0e0614 #1e0c24 #381434 #5e203e'), bld: ramp('#120816 #221024 #361a34 #542c46'), n1: hx('#ff5244'), n2: hx('#ffbe38'), n3: hx('#48ecff'), fur: ramp('#241422 #442438 #723e54 #b46e7c #ffd8c4'), ink: hx('#0b0410') },
            'Volt Spire':     { sky: ramp('#061018 #0c202c #143646 #205262'), bld: ramp('#08141c #102430 #1c3a48 #2e5666'), n1: hx('#54f0b8'), n2: hx('#b458ff'), n3: hx('#ffe858'), fur: ramp('#14242c #24404c #406874 #78a8b0 #d4f8ec'), ink: hx('#050c12') },
          }[distK];
          FU = CY.fur; FA = [mix(CY.fur[3], hx('#e8f4ff'), 0.35), hx('#f4fcff')];
          MASK = CY.bld[1]; NOSE = CY.ink; BLUSH = CY.n2; INK = CY.ink; RIM = CY.n1; lx = -0.6;
          BT = 5;
          const yb = x => Math.round(yb0 + (x - n / 2) * slope);

          // Rain-night megacity sky gradient with atmospheric neon glow rising from the abyss
          for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
            const v = Math.pow(y / n, 0.85) + (X.dith4(x, y) - 0.5) * 0.1;
            bg[y * n + x] = CY.sky[cl(Math.floor(v * 3.9), 0, 3)];
          }
          // Bold architectural silhouetted megatowers rising cleanly against the glowing night mist
          const bCount = 7;
          const spireTips = [];
          for (let k = 0; k < bCount; k++) {
            const bx = Math.round(k * (n / bCount)), bw = LR.int(6, 9), bh = LR.int(22, 42);
            const by = n - bh;
            rect(G, bx, by, bw, bh, CY.bld[0]);
            // Crisp vertical edge rim light facing city glow
            for (let y = by; y < n - 5; y++) put(G, bx, y, CY.bld[2]);
            // Clean architectural horizontal window bands
            for (let y = by + 3; y < n - 6; y += 3) {
              if (K.hash(k, y, seed + 17) < 0.55) {
                const wcol = K.hash(k, y, seed + 29) < 0.35 ? CY.n1 : CY.n3;
                rect(G, bx + 2, y, Math.max(2, bw - 3), 1, mix(CY.bld[1], wcol, 0.72));
              }
            }
            if (bh > 34) {
              const sx = bx + (bw >> 1);
              X.line(G, sx, Math.max(1, by - 6), sx, by, CY.bld[3]);
              spireTips.push([sx, Math.max(1, by - 6)]);
            }
          }
          // Hero futuristic megastructures by Skyline trait
          if (skyK === 'Twin Arcologies') {
            for (const s of [-1, 1]) {
              const xEdge = s < 0 ? 0 : n - 13;
              rect(G, xEdge, 14, 13, n - 14, CY.bld[0]);
              rect(G, s < 0 ? 0 : n - 9, 6, 9, 9, CY.bld[0]);
              const trimX = s < 0 ? 12 : n - 13;
              for (let y = 14; y < n - 5; y++) put(G, trimX, y, y % 5 === 0 ? hx('#ffffff') : CY.n1);
              rect(G, s < 0 ? 3 : n - 9, 20, 5, 11, CY.bld[1]);
              rect(G, s < 0 ? 4 : n - 8, 21, 3, 9, s < 0 ? CY.n2 : CY.n1);
              for (let y = 22; y < 29; y += 2) rect(G, s < 0 ? 4 : n - 8, y, 3, 1, hx('#ffffff'));
              X.line(G, s < 0 ? 4 : n - 5, 2, s < 0 ? 4 : n - 5, 6, CY.bld[3]);
              spireTips.push([s < 0 ? 4 : n - 5, 2]);
            }
          } else if (skyK === 'Holo-Spire') {
            const sx = side > 0 ? 10 : n - 11;
            rect(G, sx - 5, 16, 11, n - 16, CY.bld[0]);
            rect(G, sx - 3, 8, 7, 9, CY.bld[0]);
            X.line(G, sx, 2, sx, 8, CY.n1);
            spireTips.push([sx, 2]);
            for (let y = 16; y < n - 5; y++) { put(G, sx - 5, y, CY.n1); put(G, sx + 5, y, CY.bld[2]); }
            // Glowing floating holographic ring encircling the spire
            for (let dx = -8; dx <= 8; dx++) {
              const ry = Math.round(12 + Math.cos((dx / 8) * Math.PI * 0.5) * 2.2);
              put(G, sx + dx, ry, Math.abs(dx) < 3 ? hx('#ffffff') : CY.n2);
            }
            for (let y = 19; y < n - 6; y += 3) rect(G, sx - 3, y, 7, 1, y % 6 === 0 ? CY.n1 : CY.n3);
          } else {
            // Skybridge Deck: towering flanking pillars + tiered illuminated transit bridges
            for (const px of [3, n - 8]) {
              rect(G, px, 6, 5, n - 6, CY.bld[0]);
              X.line(G, px + 2, 2, px + 2, 6, CY.bld[3]);
              spireTips.push([px + 2, 2]);
            }
            for (const dy of [27, 38]) {
              rect(G, 0, dy, n, 3, CY.bld[0]);
              for (let x = 0; x < n; x++) put(G, x, dy, x % 6 === 0 ? hx('#ffffff') : CY.n1);
              for (let x = 6; x < n - 6; x += 12) { rect(G, x, dy + 3, 3, 6, CY.bld[0]); put(G, x + 1, dy + 4, CY.n2); }
            }
          }
          // Wet neon-reflective rooftop deck sheen at bottom
          for (let y = n - 5; y < n; y++) for (let x = 0; x < n; x++) {
            const ref = bg[(n - 6 - (y - (n - 5)) * 2) * n + x];
            const sheen = (x + y * 2) % 9 === 0 ? CY.n1 : (x * 2 + y) % 13 === 0 ? CY.n2 : CY.bld[0];
            bg[y * n + x] = mix(CY.bld[0], mix(ref, sheen, 0.35), 0.52);
          }
          // Foreground futuristic Skyrail Conduit perch
          const L = K.layer(n);
          for (let x = 0; x < n; x++) {
            const y0 = yb(x);
            for (let q = 0; q < BT; q++) {
              let c;
              if (railK === 'Holo-Beam') {
                c = q === 0 ? hx('#ffffff') : q === 1 || q === BT - 1 ? CY.n1 : (x % 6 === 0 ? CY.n2 : CY.bld[2]);
              } else if (railK === 'Chrome Gantry') {
                c = q === 0 ? hx('#eef8ff') : q === 1 ? CY.fur[3] : q === 3 ? (x % 7 < 3 ? CY.n2 : CY.bld[1]) : CY.bld[0];
              } else {
                const node = (x % 8) === 0;
                c = q === 0 ? CY.fur[4] : q === 1 ? CY.bld[2] : q === 2 ? (node ? hx('#ffffff') : CY.n1) : CY.bld[0];
              }
              put(L, x, y0 + q, c);
            }
          }
          K.commit(G, L, INK);
          // Hover-traffic lanes (fast zipping light trails)
          const hovers = [];
          for (let k = 0; k < 7; k++) {
            hovers.push([LR.range(0, n), LR.int(24, 43), (k & 1 ? 1 : -1) * LR.range(14, 28), LR.int(4, 7), k % 3 === 0 ? CY.n1 : k % 3 === 1 ? CY.n2 : CY.n3]);
          }
          rainCount = 16; rainCol = mix(CY.n1, hx('#e8f8ff'), 0.45); rainSlant = 0.18;
          for (let k = 0; k < 4; k++) { const x = LR.range(5, n - 5); drips.push([x, yb(x) + BT, LR.range(2.8, 5.5), LR.range(0, 1), n]); }
          legStyle = { id: 1, distK, skyK, railK, CY, hovers, spireTips };
        } else {
          // 3. CLOUD KINGDOM: Celestial sky-sloth hanging from a rainbow/starlight arc above sunlit cumulus clouds
          const skyK = wpick(LR, [['Daybreak Rose', 38], ['Starlit Azure', 34], ['Aurora Violet', 28]]);
          const perchK = wpick(LR, [['Rainbow Arc', 40], ['Crescent Vine', 35], ['Starlight Bridge', 25]]);
          const charmK = wpick(LR, [['Paper Lanterns', 38], ['Shooting Stars', 34], ['Mini Moon', 28]]);
          T(g, 'Sky', skyK); T(g, 'Perch', perchK); T(g, 'Charm', charmK);
          legStyle = { id: 2, skyK, perchK, charmK };
          const CK = {
            'Daybreak Rose': { sky: ramp('#4a4a8a #7864a8 #ba7cb4 #f0a8b0 #ffe0c4'), cld: ramp('#b68aa8 #e0b8c8 #fff0ec'), fur: ramp('#5e5484 #887ca8 #b6acd0 #ded8ec #faf8ff'), face: ramp('#f0d8e0 #fff8fa'), mask: hx('#544878'), ink: hx('#241c3c') },
            'Starlit Azure': { sky: ramp('#0c183c #162e66 #264e94 #447ac0 #82b4e8'), cld: ramp('#42689c #7ea8d4 #dceeff'), fur: ramp('#364c78 #5a76a4 #8ca8d0 #c2d6ec #f2f8ff'), face: ramp('#cce0f4 #f6fbff'), mask: hx('#283c66'), ink: hx('#101c38') },
            'Aurora Violet': { sky: ramp('#141030 #241e58 #3c3480 #4876a0 #8cd6c4'), cld: ramp('#444078 #7874a8 #d4d8f4'), fur: ramp('#383260 #5e568c #9088bc #c4c0e4 #f0f0ff'), face: ramp('#d8d6f0 #f8f8ff'), mask: hx('#2a244c'), ink: hx('#120e28') },
          }[skyK];
          FU = CK.fur; FA = CK.face; MASK = CK.mask; NOSE = CK.ink; BLUSH = hx('#ff94b4'); INK = CK.ink; RIM = hx('#fff8e0'); lx = -0.5;
          vineSag = perchK === 'Rainbow Arc' ? -5.5 : 4.5;
          yb0 = perchK === 'Rainbow Arc' ? 16 : 12;
          slope = 0; BT = 5;
          const yb = x => Math.round(yb0 + vineSag * (1 - Math.pow((x - n / 2) / (n * 0.55), 2)));
          // Sky gradient
          for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
            const v = y / n + (X.dith4(x, y) - 0.5) * 0.1;
            bg[y * n + x] = CK.sky[cl(Math.floor(v * 4.6), 0, 4)];
          }
          // Aurora ribbon if Aurora Violet
          if (skyK === 'Aurora Violet') {
            for (let x = 0; x < n; x++) {
              const ay = Math.round(9 + Math.sin(x * 0.18 + seed) * 3);
              for (let q = -2; q <= 2; q++) blend(G, x, ay + q, q === 0 ? hx('#8cf0d8') : hx('#c078e8'), 0.45 - Math.abs(q) * 0.12);
            }
          }
          // Sculpted sunlit cumulus clouds across the bottom
          for (let k = 0; k < 7; k++) {
            const cx = k * 9 - 2, cy = n - 2 - (k & 1) * 4, r = 7 + (k % 3) * 2;
            K.ell(G, cx, cy, r, r * 0.72, (x, y, nx, ny) => ny < -0.25 ? CK.cld[2] : ny < 0.35 ? CK.cld[1] : CK.cld[0]);
          }
          // Mini moon charm in sky
          if (charmK === 'Mini Moon') {
            const mx = side > 0 ? 9 : n - 10, my = 8;
            K.ell(G, mx, my, 4.2, 4.2, hx('#fff0b0'));
            K.ell(G, mx + 1.8, my - 1, 3.4, 3.4, CK.sky[0]);
          }
          // Celestial perch: Rainbow Arc, Crescent Vine, or Starlight Bridge
          const L = K.layer(n);
          const RB = ramp('#ff6a78 #ffae52 #ffe468 #68d8c0 #78a8ff');
          for (let x = 0; x < n; x++) {
            const y0 = yb(x);
            for (let q = 0; q < BT; q++) {
              let c;
              if (perchK === 'Rainbow Arc') c = RB[q];
              else if (perchK === 'Starlight Bridge') c = q === 0 || q === BT - 1 ? hx('#fff4b8') : (x + q) % 3 === 0 ? hx('#ffe078') : hx('#88b8f8');
              else c = q === 0 ? hx('#fff4cc') : q < 3 ? hx('#f2c864') : hx('#b88438');
              put(L, x, y0 + q, c);
            }
          }
          K.commit(G, L, CK.ink);
          for (let k = 0; k < 16; k++) stars.push([LR.range(2, n - 2), LR.range(2, n - 12), LR.range(0, TAU), LR.range(1.5, 3.5)]);
        }
      }

      const yb = (x, swayY = 0) => Math.round(yb0 + (x - n / 2) * slope + vineSag * (1 - Math.pow((x - n / 2) / (n * 0.55), 2)) + swayY * Math.sin(Math.PI * cl(x / n, 0, 1)));
      const bx0 = n / 2 - side * (g.home ? 3 : R.range(0, 4));
      const A = g.home ? 4.5 : R.range(3.2, 5.2), per = g.home ? 44 : R.range(36, 54), ph0 = R.range(0, TAU);
      const S5 = 5, offs = [0, 0.5, 0.25, 0.75];
      const blinkT = [];
      for (let k = 0, tt = R.range(1, 3); k < 60; k++, tt += R.range(4, 8)) blinkT.push(tt);
      const turnHome = side * 0.6;
      const mph = R.range(0, TAU);
      const furAt = (x, y, nx, ny, rx) => {
        const l = nx * lx * 0.45 - ny * 0.75 + (K.hash((x - rx) >> 0, y >> 1, seed + 7) - 0.5) * 0.35;
        return l > 0.62 ? FU[4] : l > 0.2 ? FU[3] : l > -0.35 ? FU[2] : FU[1];
      };

      // Interactive state (never touches R!)
      const treats = []; // { t0, x0, y0, id }
      let tapSeq = 0, branchSway = 0, lastDragX = 0.5;
      const HIB_COLS = leg && leg.id === 0 ? [legStyle.PL.atmo[2], legStyle.PL.acc, hx('#ffffff')]
        : leg && leg.id === 1 ? [legStyle.CY.n2, legStyle.CY.n1, hx('#ffffff')]
        : leg && leg.id === 2 ? [hx('#ff88c0'), hx('#ffe478'), hx('#ffffff')]
        : [hx('#e83858'), hx('#ff8498'), hx('#ffe258')];

      return (t, dt) => {
        for (const tp of g.input.taps()) {
          tapSeq++;
          treats.push({ t0: t, x0: tp.x * n, y0: tp.y * n, id: tapSeq });
          if (treats.length > 6) treats.shift();
          branchSway = cl(branchSway + ((tp.x < 0.5 ? -1 : 1) * 1.4), -2.5, 2.5);
        }
        const holding = g.input.down && g.input.inside;
        const mx = g.input.x * n, my = g.input.y * n;
        if (holding) {
          branchSway += ((g.input.x - lastDragX) * 6 - branchSway * 0.15);
          branchSway = cl(branchSway, -2.5, 2.5);
          lastDragX = g.input.x;
        } else {
          branchSway *= Math.pow(0.25, dt);
        }

        d.set(bg);

        // Animated background elements for legendaries & twilight
        if (leg && leg.id === 0) {
          // Orbital Tether: twinkling stars, floating zero-G starlit particles, nav beacons & streaking meteor
          for (const [sx, sy, sph, ssp] of stars) {
            const tw = 0.5 + 0.5 * Math.sin(t * ssp + sph);
            if (tw > 0.45 && Math.hypot(sx - legStyle.px0, sy - legStyle.py0) > legStyle.pr + 4) {
              spark(g, sx, sy, hx('#ffffff'), legStyle.PL.rim, tw > 0.86);
            }
          }
          for (const [bx, by0, bsp, bph, bc0, bc1] of bubbles) {
            const bxw = ((bx + t * bsp * (holding ? 1.8 : 0.7) + Math.sin(t * 0.9 + bph) * 2) % n + n) % n;
            const byw = ((by0 - t * bsp * 1.1) % n + n) % n;
            const tw = 0.5 + 0.5 * Math.sin(t * 3 + bph);
            put(g, bxw, byw, tw > 0.65 ? bc0 : bc1);
            if (tw > 0.85) blend(g, bxw + 1, byw, bc0, 0.45);
          }
          for (let k = 0; k < legStyle.beacons.length; k++) {
            const [bx, by] = legStyle.beacons[k];
            if (Math.sin(t * 4 + k * 2.1) > 0.3) {
              K.glow(g, bx, by, 2.5, legStyle.PL.acc, 2, 0.45);
              put(g, bx, by, hx('#ffffff'));
            }
          }
          if (legStyle.gearK === 'Meteor Drift') {
            const mq = fr(t / 3.4);
            if (mq < 0.32) {
              const mx0 = (side > 0 ? 4 : n - 5) + side * mq * 125, my0 = 3 + mq * 42;
              for (let q = 0; q < 6; q++) blend(g, mx0 - side * q * 1.5, my0 - q * 0.5, q === 0 ? hx('#ffffff') : legStyle.PL.rim, 0.9 - q * 0.14);
            }
          }
        } else if (leg && leg.id === 1) {
          // Neon Skyrail: zipping hover-traffic light trails & pulsing skyscraper beacons
          for (const [hx0, hy, hsp, hlen, hcol] of legStyle.hovers) {
            const dir = hsp > 0 ? 1 : -1;
            const cx = ((hx0 + t * hsp * (holding ? 1.5 : 1)) % (n + 14) + (n + 14)) % (n + 14) - 7;
            put(g, cx, hy, hx('#ffffff'));
            for (let q = 1; q <= hlen; q++) blend(g, cx - dir * q, hy, hcol, (1 - q / (hlen + 1)) * 0.85);
          }
          for (let k = 0; k < legStyle.spireTips.length; k++) {
            const [sx, sy] = legStyle.spireTips[k];
            if (Math.sin(t * 4.5 + k * 1.9) > 0.1) {
              K.glow(g, sx, sy, 3.2, legStyle.CY.n2, 2, 0.55);
              put(g, sx, sy, hx('#ffffff'));
            }
          }
        } else if (leg && leg.id === 2) {
          // Cloud Kingdom: twinkling stars, shooting stars, or floating paper lanterns
          for (const [sx, sy, sph, ssp] of stars) {
            const tw = 0.5 + 0.5 * Math.sin(t * ssp + sph);
            if (tw > 0.45) spark(g, sx, sy, hx('#fff8d4'), hx('#c8d8ff'), tw > 0.86);
          }
          if (legStyle.charmK === 'Paper Lanterns') {
            for (let k = 0; k < 3; k++) {
              const lx0 = ((k * 17 + 8 + t * 1.4) % (n + 6)) - 3;
              const ly0 = 33 + Math.sin(t * 1.2 + k * 2) * 3;
              K.glow(g, lx0, ly0, 3.2, hx('#ffb858'), 2, 0.35);
              rect(g, Math.round(lx0) - 1, Math.round(ly0) - 1, 2, 3, hx('#ffd878'));
              put(g, Math.round(lx0), Math.round(ly0), hx('#fff4cc'));
            }
          } else if (legStyle.charmK === 'Shooting Stars') {
            const sq = fr(t / 4.2);
            if (sq < 0.3) {
              const sx0 = 6 + sq * 120, sy0 = 4 + sq * 36;
              for (let q = 0; q < 5; q++) blend(g, sx0 - q * 1.5, sy0 - q * 0.5, hx('#fff4c4'), 0.85 - q * 0.15);
            }
          }
        }
        // Standard sunbeam motes & fireflies
        for (const [dx0, dy0, dph, dsp] of dust) {
          const x = dx0 + Math.sin(t * dsp + dph) * 2.5, y = (dy0 + t * 1.2) % n;
          blend(g, x, y, hx('#fff4b8'), 0.45 + 0.3 * Math.sin(t * 2 + dph));
        }
        for (const [fx0, fy0, fph, fsp] of fireflies) {
          const x = fx0 + Math.sin(t * fsp + fph) * 4, y = fy0 + Math.sin(t * fsp * 1.4 + fph) * 2.5;
          const on = 0.5 + 0.5 * Math.sin(t * 2.6 + fph * 2);
          if (on > 0.3) { K.glow(g, x, y, 3, hx('#e8e468'), 2, 0.35 * on); put(g, x, y, hx('#fff8b0')); }
        }

        // Toucan chick perched on the branch end
        if (hasToucan) {
          const ty = yb(toucanX, branchSway * 0.3) - 1, tf = side;
          const tbob = Math.sin(t * 2.6) > 0.7 ? -1 : 0;
          K.ell(Lr, toucanX, ty - 4 + tbob, 3.2, 4.2, hx('#1c1e28'));
          K.ell(Lr, toucanX + tf * 1.2, ty - 5 + tbob, 2.2, 2.2, hx('#f8d840'));
          put(Lr, toucanX + tf * 1.5, ty - 6 + tbob, hx('#182438'));
          // Bright curved toucan beak
          rect(Lr, Math.round(toucanX + tf * 2.5), Math.round(ty - 6 + tbob), 4 * tf > 0 ? 4 : -4, 2, hx('#ff8c28'));
          put(Lr, Math.round(toucanX + tf * 5.5), Math.round(ty - 6 + tbob), hx('#e03428'));
          K.commit(g, Lr, INK);
        }

        // Sloth kinematics
        const bxT = bx0 + A * Math.sin(TAU * t / per + ph0) + branchSway * 1.1;
        const gp = (bxT - bx0) * side / S5;
        const rx = Math.round(bxT);
        const byc = yb(bxT, branchSway * 0.35) + 11.5;
        const limb = (k, base) => {
          const q = fr(gp + offs[k]);
          if (q < 0.75) return [base + 0.375 * S5 - q * S5, 0];
          const u = (q - 0.75) / 0.25;
          return [base - 0.375 * S5 + 0.75 * S5 * ease(u), Math.sin(Math.PI * u) * 3];
        };
        const lim = [limb(0, 9), limb(1, 9), limb(2, -9), limb(3, -9)];
        const lift = Math.max(...lim.map(l => l[1]));
        const by = byc + lift * 0.25;
        const shoulder = [bxT + side * 7, by - 2], hip = [bxT - side * 7, by - 2];
        const hcx = bxT + side * 11.5, hcy = by + 3;

        // Active treat / blush / reach state
        let activeTreat = null, blushing = 0, reachPt = null;
        for (const tr of treats) {
          const u = t - tr.t0;
          if (u >= 0 && u < 5.2) activeTreat = { ...tr, u };
        }
        if (activeTreat) {
          const u = activeTreat.u;
          const tx = activeTreat.x0 + (hcx + side * 4 - activeTreat.x0) * ease(cl(u / 1.4, 0, 1));
          const ty = activeTreat.y0 + (hcy + 3 - activeTreat.y0) * ease(cl(u / 1.4, 0, 1)) - Math.sin(Math.PI * cl(u / 1.4, 0, 1)) * 4;
          if (u < 2.2) reachPt = [tx, ty];
          if (u > 1.2 && u < 4.5) blushing = Math.sin(Math.PI * cl((u - 1.2) / 3.3, 0, 1));
        } else if (holding) {
          reachPt = [cl(mx, hcx - 10, hcx + 10), cl(my, hcy - 8, hcy + 10)];
          blushing = 0.6;
        }

        const arm = (k, near) => {
          let [rel, up] = lim[k], hx0 = bxT + side * rel, hy = yb(hx0, branchSway * 0.35) + 2 - up;
          const from = k < 2 ? shoulder : hip;
          // Near front arm playfully reaches toward the blossom or held pointer!
          let reaching = false;
          if (k === 0 && reachPt) {
            const blendR = activeTreat ? ease(cl(activeTreat.u / 0.5, 0, 1)) * (1 - ease(cl((activeTreat.u - 1.6) / 0.6, 0, 1))) : 0.7;
            if (blendR > 0.05) {
              hx0 = hx0 + (reachPt[0] - hx0) * blendR * 0.72;
              hy = hy + (reachPt[1] - hy) * blendR * 0.72;
              reaching = blendR > 0.3;
            }
          }
          const c0 = near ? FU[2] : FU[1], c1 = near ? FU[3] : FU[2];
          K.thick(Lr, from[0], from[1], hx0, hy, near ? 4 : 3, c0);
          X.line(Lr, from[0], from[1] - 1, hx0 - lx, hy - 1, c1);
          const cx = Math.round(hx0), cy = Math.round(hy);
          const CL = mix(FA[0], FU[1], 0.3);
          if (!reaching && up < 0.5) {
            const ty = yb(cx, branchSway * 0.35) - 1;
            for (let q = -1; q <= 1; q++) { put(Lr, cx + q, ty, CL); put(Lr, cx + q, ty + 1, FU[1]); }
          } else {
            for (let q = -1; q <= 1; q++) put(Lr, cx + q, cy - (reaching ? 0 : 2), CL);
          }
        };

        arm(1, false); arm(3, false);
        K.commit(g, Lr, INK);

        // Sloth shaggy body
        K.ell(Lr, bxT, by, 13, 6.6, (x, y, nx, ny) => furAt(x, y, nx, ny, rx));
        for (let x = Math.round(bxT - 11); x <= Math.round(bxT + 11); x++) {
          const u = (x + 0.5 - bxT) / 13, yb2 = Math.round(by + 6.6 * Math.sqrt(Math.max(0, 1 - u * u)));
          const h = K.hash(x - rx, 4, seed);
          if (h < 0.55) { put(Lr, x, yb2, FU[1]); if (h < 0.22) put(Lr, x, yb2 + 1, FU[1]); }
        }
        for (let k = 0; k < 5; k++) { const x = Math.round(bxT + (k - 2) * 5 + 1), y = Math.round(by - 1 + (k & 1) * 2); put(Lr, x, y, FU[1]); put(Lr, x + 1, y + 1, FU[1]); }

        // Baby sloth clinging happily to the parent's belly!
        if (hasBaby) {
          const bbx = bxT - side * 1, bby = by - 5.2 + (blushing > 0.3 ? -1 : 0);
          K.ell(Lr, bbx, bby + 2, 5.2, 3.2, (x, y, nx, ny) => ny < 0 ? FU[3] : FU[2]);
          K.ell(Lr, bbx + side * 3.4, bby + 0.5, 3.4, 3.0, (x, y, nx, ny) => ny < 0 ? FU[3] : FU[2]);
          K.ell(Lr, bbx + side * 3.8, bby + 0.8, 2.3, 1.9, FA[1]);
          put(Lr, Math.round(bbx + side * 2.8), Math.round(bby + 0.3), MASK);
          put(Lr, Math.round(bbx + side * 4.8), Math.round(bby + 0.3), MASK);
          put(Lr, Math.round(bbx + side * 3.8), Math.round(bby + 1.2), NOSE);
        }

        arm(0, true); arm(2, true);

        // Head turn toward tap / held pointer
        let turn = turnHome, lookY = 0;
        if (holding) {
          turn = cl((mx - hcx) / 4, -2.6, 2.6);
          lookY = cl((my - hcy) / 8, -1.2, 1.2);
        } else if (activeTreat) {
          const u = activeTreat.u;
          const want = cl((activeTreat.x0 - hcx) / 4, -2.6, 2.6);
          const k = u < 0.8 ? ease(u / 0.8) : u < 3.6 ? 1 : 1 - ease((u - 3.6) / 1.6);
          turn = turnHome + (want - turnHome) * k;
        }
        const sway = Math.sin(t * 0.5) * 0.3;
        K.ell(Lr, hcx, hcy, 7.4, 6.6, (x, y, nx, ny) => (ny < -0.45 ? FU[1] : furAt(x, y, nx, ny, rx)));
        const fcx = hcx + turn + sway, fcy = hcy + 1 + lookY * 0.5;
        K.ell(Lr, fcx, fcy, 5.6, 4.6, (x, y, nx, ny) => (ny > 0.6 || nx * lx < -0.7 ? FA[0] : FA[1]));

        let open = 1;
        for (const b of blinkT) { const u = t - b; if (u >= 0 && u < 1.6) open = u < 0.5 ? 1 - u / 0.5 : u < 1 ? 0 : (u - 1) / 0.6; }
        if (blushing > 0.5 && activeTreat && activeTreat.u > 1.4 && activeTreat.u < 2.8) open = 0.2; // happy closed-eye nibble smile!
        for (const s of [-1, 1]) {
          const ex = Math.round(fcx - 0.5 + s * 2.4), ey = Math.round(fcy - 1.2);
          for (const [ddx, ddy] of [[-1, 0], [0, 0], [1, 0], [-1, -1], [0, -1], [1, -1], [2 * s, 0], [2 * s, 1], [3 * s, 1], [3 * s, 2]]) put(Lr, ex + ddx, ey + ddy, MASK);
          if (open > 0.4) { put(Lr, ex, ey, NOSE); put(Lr, ex - s, ey, NOSE); put(Lr, ex - s, ey - 1, open > 0.8 ? FA[1] : NOSE); }
          else { put(Lr, ex, ey + 1, MASK); put(Lr, ex - s, ey + 1, MASK); }
        }
        const nx0 = Math.round(fcx - 1), ny0 = Math.round(fcy + 0.6);
        rect(Lr, nx0, ny0, 2, 1, NOSE); rect(Lr, nx0, ny0 - 1, 2, 1, mix(NOSE, FA[0], 0.35));
        // Rosy blush cheeks when eating / lured
        if (blushing > 0.25) {
          put(Lr, nx0 - 3, ny0 + 1, BLUSH); put(Lr, nx0 + 4, ny0 + 1, BLUSH);
        }
        // Happy smile (opens into little nibble when eating)
        const nibble = activeTreat && activeTreat.u > 1.3 && activeTreat.u < 2.6 && (Math.floor(t * 7) & 1);
        for (const [ddx, ddy] of [[-3, 1], [-2, 2], [-1, 2], [0, 2], [1, 2], [2, 2], [3, 2], [4, 1]]) put(Lr, nx0 + ddx, ny0 + ddy, MASK);
        if (nibble) rect(Lr, nx0, ny0 + 2, 2, 1, BLUSH);
        // Bespoke legendary accents on sloth silhouette
        if (leg && leg.id === 0) {
          if (legStyle.gearK === 'EVA Visor') {
            // Sleek reflective EVA helmet specular highlight arc & chest telemetry badge
            for (let q = -2; q <= 2; q++) put(Lr, Math.round(hcx - side * 2 + q), Math.round(hcy - 5 + Math.abs(q) * 0.4), q === 0 ? hx('#ffffff') : legStyle.PL.atmo[2]);
            put(Lr, Math.round(hcx - side * 6), Math.round(hcy), legStyle.PL.acc);
            put(Lr, Math.round(bxT + side * 4), Math.round(by + 1), legStyle.PL.rim);
            put(Lr, Math.round(bxT + side * 5), Math.round(by + 1), legStyle.PL.acc);
          } else if (legStyle.gearK === 'Starlight Fur') {
            for (let k = 0; k < 5; k++) {
              if (Math.sin(t * 3.5 + k * 1.7) > 0.1) put(Lr, Math.round(bxT + (k - 2) * 4.2), Math.round(by + Math.sin(k * 2.3) * 2.5), legStyle.PL.atmo[3]);
            }
          }
        } else if (leg && leg.id === 1) {
          // Cyber-sloth neon rim glint & glowing temple comms pip
          put(Lr, Math.round(fcx - side * 4.5), Math.round(fcy - 1.5), legStyle.CY.n1);
          put(Lr, Math.round(bxT + side * 3), Math.round(by + 4), legStyle.CY.n2);
        }
        K.commit(g, Lr, INK);

        // Blue Morpho butterfly visitor (large & unmistakable)
        if (hasMorpho) {
          const cyc = fr(t / 14 + mph / TAU), rest = cyc > 0.55 && cyc < 0.88;
          let mx0, my0;
          if (holding) { mx0 = mx + Math.sin(t * 5) * 2; my0 = my - 2 + Math.cos(t * 4) * 1.5; }
          else if (rest) { mx0 = bxT - side * 3; my0 = by - 6; }
          else { const w = t * 1.1 + mph; mx0 = bxT - side * 4 + Math.sin(w) * 14 + Math.sin(w * 2.3) * 3; my0 = by + 5 + Math.sin(w * 1.7) * 7; }
          const flap = rest ? 1 : (Math.floor(t * 9) & 1);
          const x0 = Math.round(mx0), y0 = Math.round(my0);
          const MB = ramp('#122450 #1e54c0 #48a4f4 #b4e8ff');
          if (flap) {
            rect(g, x0 - 4, y0 - 1, 4, 3, MB[1]); rect(g, x0 + 1, y0 - 1, 4, 3, MB[1]);
            rect(g, x0 - 3, y0 - 1, 2, 2, MB[2]); rect(g, x0 + 2, y0 - 1, 2, 2, MB[2]);
            put(g, x0 - 3, y0 - 1, MB[3]); put(g, x0 + 3, y0 - 1, MB[3]);
            put(g, x0 - 4, y0 + 2, MB[0]); put(g, x0 + 4, y0 + 2, MB[0]);
          } else {
            rect(g, x0 - 1, y0 - 3, 1, 3, MB[2]); rect(g, x0 + 1, y0 - 3, 1, 3, MB[2]);
            put(g, x0 - 1, y0 - 3, MB[3]); put(g, x0 + 1, y0 - 3, MB[3]);
          }
          rect(g, x0, y0 - 1, 1, 4, MB[0]);
        }

        // Render tossed hibiscus blossom treats + splash particles
        for (const tr of treats) {
          const u = t - tr.t0;
          if (u < 0 || u > 3.2) continue;
          if (u < 1.55) {
            const p = ease(cl(u / 1.4, 0, 1));
            const tx = tr.x0 + (hcx + side * 3 - tr.x0) * p;
            const ty = tr.y0 + (hcy + 2 - tr.y0) * p - Math.sin(Math.PI * p) * 4;
            hibiscus(g, tx, ty, HIB_COLS, (Math.floor(u * 8) & 1));
          } else {
            // Happy petal burst right around the sloth's smile!
            const pu = (u - 1.55) / 1.65;
            for (let k = 0; k < 6; k++) {
              const a = (k / 6) * TAU + K.hash(tr.id, k, 91) * 0.6;
              const rad = 2 + pu * 9;
              const px = hcx + side * 2 + Math.cos(a) * rad, py = hcy + 1 + Math.sin(a) * rad - pu * 3;
              put(g, px, py, k & 1 ? HIB_COLS[1] : HIB_COLS[2]);
            }
          }
          // Immediate tap splash ring right at tap point (x0, y0)
          if (u < 0.7) {
            const rr = 1.5 + u * 9;
            for (let k = 0; k < 8; k++) {
              const a = k * TAU / 8 + u * 2;
              blend(g, tr.x0 + Math.cos(a) * rr, tr.y0 + Math.sin(a) * rr, HIB_COLS[2], 0.9 - u);
            }
          }
        }

        // Held pointer glowing forest mote lure
        if (holding) {
          K.glow(g, mx, my, 4.5, HIB_COLS[2], 3, 0.55);
          spark(g, mx, my, hx('#fffce0'), HIB_COLS[1], true);
          for (let k = 0; k < 3; k++) {
            const a = t * 4 + k * TAU / 3;
            put(g, mx + Math.cos(a) * 3, my + Math.sin(a) * 3, HIB_COLS[2]);
          }
        }

        // Drifting petals for Moonlit Ink
        for (const [px0, py0, sp, ph, pc] of petals) {
          const x = (px0 + t * sp * 3 + Math.sin(t * 2 + ph) * 3) % n;
          const y = (py0 + t * sp * 5) % n;
          put(g, x, y, pc); put(g, x + 1, y, pc);
        }

        // Drips and rain
        for (const [x, y, p, q, f] of drips) drip(g, x, y, t, p, q, [rainCol, mix(rainCol, hx('#f8fcf8'), 0.5)], f);
        if (rainCount > 0) rain(g, t, seed, rainCount, rainCol, 0.4, rainSlant);
        // Rare Find overlays on standard Sloth
        if (!leg && rf.tier === 1) {
          // Rare · Golden Hibiscus tucked behind the sloth's ear with drifting gold pollen sparks
          const fx = Math.round(hcx - side * 3), fy = Math.round(hcy - 4);
          put(g, fx - 1, fy - 1, hx('#ffd648')); put(g, fx + 1, fy - 1, hx('#ffd648'));
          put(g, fx - 1, fy + 1, hx('#e8a424')); put(g, fx + 1, fy + 1, hx('#e8a424'));
          put(g, fx, fy - 2, hx('#fff4b4')); put(g, fx, fy + 2, hx('#e8a424'));
          put(g, fx, fy, hx('#e83848'));
          const pa = fr(t * 0.55);
          put(g, Math.round(fx + Math.sin(t * 3) * 2), Math.round(fy - 3 - pa * 8), hx('#fff4b4'));
          if ((Math.floor(t * 5) % 4) === 0) put(g, fx + 2, fy - 2, hx('#ffffff'));
        } else if (!leg && rf.tier === 2) {
          // Secret · Pygmy Marmoset perched inquisitively on the bough end, tilting head & tail
          const mx0 = side > 0 ? 7 : n - 8, my0 = Math.round(yb0 + (mx0 - n / 2) * slope) - 2;
          const bobM = Math.sin(t * 3.1) > 0.6 ? -1 : 0;
          rect(g, mx0 - 2, my0 - 3 + bobM, 5, 5, INK);
          rect(g, mx0 - 1, my0 - 2 + bobM, 3, 3, hx('#9c6838'));
          put(g, mx0 - 2, my0 - 3 + bobM, hx('#f4ead8')); put(g, mx0 + 2, my0 - 3 + bobM, hx('#f4ead8')); // white ear tufts!
          put(g, mx0 - 1, my0 - 2 + bobM, hx('#e8b882')); put(g, mx0 + 1, my0 - 2 + bobM, hx('#e8b882'));
          put(g, mx0 - 1, my0 - 2 + bobM, INK); put(g, mx0 + 1, my0 - 2 + bobM, INK); // big bright eyes
          const tw = Math.round(Math.sin(t * 4.5));
          for (let r = 0; r < 5; r++) put(g, mx0 + (side > 0 ? -2 : 2) + (r > 2 ? tw : 0), my0 + 2 + r, (r & 1) ? hx('#d49a56') : hx('#52321c')); // ringed tail
        }
      };
    },
  });

  // ================================================================ TREE FROG
  const FROGS = {
    'Red-eyed':    { skin: ramp('#123c14 #23681a #45a020 #86d034 #d8f47a'), belly: ramp('#c8c890 #f0ecb8'), eye: ramp('#8a0e14 #e0281c'), pad: ramp('#c85a10 #ff9a2a'), flank: [hx('#2a44a8'), hx('#e8d040')] },
    Jade:          { skin: ramp('#0e3a26 #17643a #28945a #5cc47e #c4f0b8'), belly: ramp('#c4ccb0 #eef2dc'), eye: ramp('#8a5a08 #f0b828'), pad: ramp('#a89a60 #f0e4a0'), flank: [hx('#e6ecd4'), 0] },
    Turquoise:     { skin: ramp('#0c3646 #11606a #1a9488 #4cc6aa #b4f2dc'), belly: ramp('#c8c4a8 #f2ecd0'), eye: ramp('#8a2a08 #f06a1c'), pad: ramp('#b04a20 #ff8a50'), flank: [hx('#1a3a7a'), hx('#7ad0e0')] },
    'Poison Dart': { skin: ramp('#10164a #1c2c8c #2e54d4 #5c8cf4 #b4d4ff'), belly: ramp('#141c44 #2a3e80'), eye: ramp('#944e0a #ffd038'), pad: ramp('#243878 #6494f0'), flank: [hx('#ffd438'), hx('#12183a')] },
    'Glass Frog':  { skin: ramp('#18482c #2e7844 #5ab262 #9ce088 #e4fcc4'), belly: ramp('#d8e8a8 #f8fce0'), eye: ramp('#786018 #f8e478'), pad: ramp('#88b860 #d8f4a4'), flank: [hx('#eef8c4'), 0] },
  };
  const TF_LIGHT = {
    Moonlit: {
      sky: ramp('#06121a #0a1e26 #10303a #1c4652 #2e5e68'), far: ramp('#061418 #0c242a #1e4a50'),
      leaf: ramp('#061420 #0a2c28 #124a30 #226a40 #6aa890'), wet: hx('#cfeee8'), rain: hx('#a8d4d8'), ink: hx('#030a08'), lx: -0.5, glow: [0.3, 0.05],
    },
    Fireflies: {
      sky: ramp('#080e14 #0e1a1e #16282a #22383a #324a44'), far: ramp('#060c0e #0e1c1c #24402e'),
      leaf: ramp('#05120c #0c2a18 #164422 #2a6430 #a0b870'), wet: hx('#f0f0c8'), rain: hx('#b8c8b0'), ink: hx('#040806'), lx: 0.4, glow: [0.6, 0.25],
    },
    Storm: {
      sky: ramp('#0a0c1c #12162c #1c2240 #2a3254 #3e4868'), far: ramp('#080a18 #10142a #283456'),
      leaf: ramp('#05100f #0b281e #14422c #22603a #7898b4'), wet: hx('#dce4ff'), rain: hx('#b0bce0'), ink: hx('#04050c'), lx: -0.3, glow: [0.5, 0.1],
    },
    'Blood Moon': {
      sky: ramp('#140814 #240e1e #40182a #6e2834 #a8423c'), far: ramp('#120812 #20101c #48222a'),
      leaf: ramp('#0e0a14 #1c1e22 #26382c #3c5a3a #b87868'), wet: hx('#f8c4b0'), rain: hx('#d89894'), ink: hx('#0a0408'), lx: 0.5, glow: [0.65, 0.14],
    },
  };

  add({
    name: 'Tree Frog', countTraits: ["Frog","Night","Rain","Rare Find"], seed: 0, sizes: [50], fps: 12,
    interactive: 'Tap in the air to flick out the frog’s sticky pink tongue and zap a glowing bug, or tap another leaf to make it leap there with a splash; hold and drag a glowing firefly to guide its huge eyes and croaks.',
    recipe: 'A bright little tree frog on a glossy wet rainforest leaf, lily pad pond, bromeliad cup, or mossy twig at night, with huge wide eyes and pulsing vocal sac while rain rolls down the leaves and moths or dragonflies visit. Tap the air to zap bugs with its tongue, tap another leaf to leap, or drag a firefly lure.',
    make(R, U, g) {
      const { n, d } = g, seed = R.int(1, 9999);
      const leg = legOf(g, 'Tree Frog', ['Bioluminescent', 'Vector Hopper', 'Damascus Quench']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');

      // Standard rolls drawn unconditionally so R never shifts
      const frogK = hpick(R, g, 'Red-eyed', [['Red-eyed', 36], ['Jade', 22], ['Turquoise', 20], ['Poison Dart', 14], ['Glass Frog', 8]]);
      const lightK = hpick(R, g, 'Moonlit', [['Moonlit', 34], ['Fireflies', 26], ['Storm', 22], ['Blood Moon', 18]]);
      const perchK = hpick(R, g, 'Rainforest Leaf', [['Rainforest Leaf', 36], ['Lily Pad Pond', 26], ['Bromeliad Cup', 22], ['Mossy Twig', 16]]);
      const visK = hpick(R, g, 'Rose Moth', [['Rose Moth', 28], ['Luna Moth', 24], ['Tiger Moth', 22], ['Dragonfly', 16], ['Baby Froglet', 10]]);
      const rainK = hpick(R, g, 'Light Rain', [['Light Rain', 40], ['Downpour', 28], ['Misty Still', 20], ['Firefly Drift', 12]]);
      const flipStd = g.home ? false : R.bool(0.5);

      const bg = new Uint32Array(n * n), G = { n, d: bg }, L = K.layer(n);
      let C = TF_LIGHT[lightK], F = FROGS[frogK], lx = C.lx;
      let SK = F.skin, ink = mix(C.ink, SK[0], 0.3), tongueCol = hx('#ff7a9c'), bugCol = hx('#fff088');
      let spots = [], cols = [], drips = [], drops = [], flies = [], flashT = [], spores = [];
      let rainCount = 0, pondY = -1, babySpot = null, legStyle = null;
      let flip = flipStd;

      let rf = { tier: 0, label: 'None', R: null };
      if (!leg) {
        rf = rareOf(g, 'Tree Frog', 'Golden Scarab', 'Day Gecko');
        T(g, 'Rare Find', rf.label);
        T(g, 'Frog', frogK); T(g, 'Night', lightK); T(g, 'Perch', perchK); T(g, 'Visitor', visK); T(g, 'Rain', rainK);
        const fx = x => (flip ? n - 1 - x : x), fa = a => (flip ? Math.PI - a : a);
        const gx = n * (g.home ? 0.35 : R.range(0.2, 0.8)), gy = n * C.glow[1];
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          const v = 1 - Math.hypot((x - gx) * 0.8, y - gy) / (n * 0.95) + (X.dith4(x, y) - 0.5) * 0.16;
          bg[y * n + x] = C.sky[cl(Math.floor(v * 5 * C.glow[0] + v * 2), 0, 4)];
        }
        if (lightK === 'Blood Moon') {
          K.ell(G, gx, gy + 5, 6.2, 6.2, (x, y, nx, ny) => mix(hx('#d84a3c'), hx('#ffae78'), (1 - ny) * 0.45));
        }
        // Far silhouettes
        const farT = [C.far[0], C.far[0], C.far[1], C.far[1], C.far[2]];
        for (let k = 0, m = g.home ? 7 : R.int(5, 8); k < m; k++) {
          const top = R.bool(0.5), x0 = R.range(-4, n + 4);
          leaf(G, x0, top ? R.range(-4, 6) : R.range(n * 0.4, n * 0.7), top ? Math.PI / 2 + R.range(-0.9, 0.9) : -Math.PI / 2 + R.range(-1.1, 1.1), R.range(10, 18), R.range(3, 5), R.range(-0.6, 0.6), farT, lx, -1);
        }
        for (let k = 0, m = R.int(2, 4); k < m; k++) { const vx = R.int(2, n - 3), len = R.int(10, 28); for (let y = 0; y < len; y++) put(G, vx + (y > len / 2 ? 1 : 0), y, C.far[1]); }

        const Ls = [K.layer(n), K.layer(n), K.layer(n)], tips = [];
        if (perchK === 'Lily Pad Pond') {
          pondY = 33;
          // Dark reflective pond below
          for (let y = pondY; y < n; y++) for (let x = 0; x < n; x++) {
            const rip = Math.sin(y * 1.4 + x * 0.25) > 0.6;
            bg[y * n + x] = rip ? C.sky[2] : (y > 41 ? C.sky[0] : C.sky[1]);
          }
          // Main lily pad + lotus blossom neatly behind the frog + 2 side leaves
          const px0 = fx(24), py0 = 40;
          K.ell(Ls[0], px0, py0, 16, 7.5, (x, y, nx, ny) => {
            if (nx * (flip ? -1 : 1) > 0.55 && Math.abs(ny) < 0.22) return 0; // lily pad notch!
            return ny < -0.35 ? C.leaf[4] : ny < 0.2 ? C.leaf[3] : C.leaf[2];
          });
          spots.push([px0 + (flip ? -2 : 2), py0 - 1]);
          // Night lotus blossom tucked neatly on the far edge of the pond away from the frog's face
          const lx0 = fx(8), ly0 = 38;
          const pcols = ramp('#6e2c48 #b8587a #e89ab4 #ffdeea');
          for (const [dx, dy, c] of [[-4, 1, 1], [4, 1, 1], [-3, -1, 2], [3, -1, 2], [-1, -2, 3], [1, -2, 3], [0, -3, 3], [0, 0, 2]]) {
            K.ell(Ls[1], lx0 + dx, ly0 + dy, 2.0, 2.2, pcols[c]);
          }
          spots.push([fx(37), 20]);
          spots.push([fx(11), 16]);
          tips.push(leaf(Ls[1], fx(n + 3), 18, fa(Math.PI + 0.1), 22, 5.5, (flip ? 1 : -1) * 0.4, [C.leaf[0], C.leaf[1], C.leaf[1], C.leaf[2], C.leaf[3]], lx, -1));
          tips.push(leaf(Ls[2], fx(-3), 12, fa(0.2), 18, 5, (flip ? -1 : 1) * 0.35, [C.leaf[0], C.leaf[1], C.leaf[1], C.leaf[2], C.leaf[3]], lx, -1));
        } else if (perchK === 'Bromeliad Cup') {
          const BR = ramp('#240a16 #5c1628 #a42838 #dc5844 #f8a474');
          const cx0 = fx(24), cy0 = 46;
          // Starburst bromeliad rosette leaves with red tips
          for (let k = -2; k <= 2; k++) {
            const a = -Math.PI / 2 + k * 0.48;
            const t5 = Math.abs(k) <= 1 ? [C.leaf[0], C.leaf[1], C.leaf[2], BR[3], BR[4]] : C.leaf;
            tips.push(leaf(Ls[0], cx0, cy0, a, 24 - Math.abs(k) * 2, 5.5, k * 0.25, t5, lx, -1));
          }
          // Rainwater cup glow in center
          K.ell(Ls[0], cx0, 39, 7, 3.2, C.sky[4]);
          spots.push([cx0, 36]);
          spots.push([fx(38), 18]);
          spots.push([fx(11), 16]);
          tips.push(leaf(Ls[1], fx(n + 3), 15, fa(Math.PI + 0.15), 22, 5.5, (flip ? 1 : -1) * 0.45, [C.leaf[0], C.leaf[1], C.leaf[1], C.leaf[2], C.leaf[3]], lx, -1));
          tips.push(leaf(Ls[2], fx(-3), 12, fa(0.25), 18, 5, (flip ? -1 : 1) * 0.35, [C.leaf[0], C.leaf[1], C.leaf[1], C.leaf[2], C.leaf[3]], lx, -1));
        } else if (perchK === 'Mossy Twig') {
          const BK = ramp('#120c0c #281c18 #443026 #664c38');
          const yL = 38, yR = 26;
          K.thick(Ls[0], fx(-2), yL, fx(n + 2), yR, 6, BK[1]);
          X.line(Ls[0], fx(-2), yL - 2, fx(n + 2), yR - 2, C.leaf[4]);
          X.line(Ls[0], fx(-2), yL - 1, fx(n + 2), yR - 1, C.leaf[3]);
          spots.push([fx(22), 32]);
          spots.push([fx(38), 27]);
          spots.push([fx(10), 14]);
          tips.push(leaf(Ls[1], fx(n + 2), 16, fa(Math.PI + 0.1), 20, 5, (flip ? 1 : -1) * 0.35, C.leaf, lx, -1));
          tips.push(leaf(Ls[2], fx(-3), 10, fa(0.25), 19, 5, (flip ? -1 : 1) * 0.4, C.leaf, lx, -1));
        } else {
          // Classic Rainforest Leaf (signature home look)
          const specs = [
            [fx(g.home ? -3 : R.range(-4, 4)), g.home ? 46 : R.range(38, 49), fa(g.home ? -0.42 : R.range(-0.68, -0.18)), g.home ? 46 : R.range(40, 48), g.home ? 11 : R.range(9.5, 12), (flip ? -1 : 1) * (g.home ? 0.55 : R.range(0.35, 0.7))],
            [fx(n + 3), g.home ? 15 : R.range(11, 20), fa(Math.PI + R.range(-0.15, 0.2)), R.range(22, 28), R.range(5.5, 7), (flip ? 1 : -1) * R.range(0.3, 0.6)],
            [fx(-3), g.home ? 9 : R.range(6, 14), fa(R.range(0.1, 0.35)), R.range(16, 22), R.range(4.5, 6), (flip ? -1 : 1) * R.range(0.2, 0.5)],
          ];
          specs.forEach(([x0, y0, a, len, wid, bend], k) => {
            const T5 = k === 0 ? C.leaf : [C.leaf[0], C.leaf[1], C.leaf[1], C.leaf[2], C.leaf[3]];
            tips.push(leaf(Ls[k], x0, y0, a, len, wid, bend, T5, lx, -1));
            const u = k === 0 ? (g.home ? 0.5 : R.range(0.42, 0.58)) : 0.72;
            let x = x0, y = y0; const m = 40;
            for (let i = 0; i < m * u; i++) { const an = a + bend * i / m; x += Math.cos(an) * len / m; y += Math.sin(an) * len / m; }
            spots.push([x, y + 1]);
          });
        }

        for (let x = 0; x < n; x++) {
          let t0 = -1, t1 = -1;
          for (let y = 0; y < n; y++) if (Ls[0].d[y * n + x]) { if (t0 < 0) t0 = y; t1 = y; }
          if (t1 - t0 >= 5) cols.push([x, t0, t1]);
        }
        for (let k = 2; k >= 0; k--) {
          const Lk = Ls[k];
          for (let i = 0; i < n * n; i++) if (Lk.d[i] && K.hash(i % n, (i / n | 0) >> 1, seed + k) < 0.035) Lk.d[i] = mix(Lk.d[i], C.wet, 0.45);
          K.commit(G, Lk, C.ink);
        }
        drips = tips.filter(tp => tp.x > 1 && tp.x < n - 2 && tp.y > 0 && tp.y < n - 3).map(tp => [tp.x, tp.y + 1, R.range(3, 5), R.range(0, 1), n - tp.y]);
        for (let k = 0, m = g.home ? 4 : R.int(3, 5); k < m; k++) drops.push([R.range(4, 7), R.range(0, 1), k]);
        if (lightK === 'Fireflies' || rainK === 'Firefly Drift') for (let k = 0; k < 6; k++) flies.push([R.range(2, n - 2), R.range(4, n * 0.65), R.range(0, TAU), R.range(0.35, 0.7)]);
        if (lightK === 'Storm') for (let k = 0, tt = R.range(3, 6); k < 30; k++, tt += R.range(9, 16)) flashT.push(tt);
        rainCount = rainK === 'Downpour' ? 28 : rainK === 'Light Rain' ? 14 : 0;
        if (visK === 'Baby Froglet') babySpot = [spots[1][0], spots[1][1]];
      } else {
        // ============================================================ TREE FROG LEGENDARIES
        const LR = leg.R;
        flip = LR.bool(0.5);
        const fx = x => (flip ? n - 1 - x : x), fa = a => (flip ? Math.PI - a : a);

        if (leg.id === 0) {
          // 1. BIOLUMINESCENT: Deep glowing jungle nocturne with luminous mushrooms & glowing frog
          const glowK = wpick(LR, [['Abyssal Cyan', 38], ['Ultraviolet', 34], ['Coral Biolume', 28]]);
          const floraK = wpick(LR, [['Glow Mushrooms', 40], ['Crystal Ferns', 35], ['Jelly Spores', 25]]);
          const patK = wpick(LR, [['Starry Spots', 40], ['Circuit Veins', 35], ['Aurora Stripes', 25]]);
          T(g, 'Glow', glowK); T(g, 'Flora', floraK); T(g, 'Pattern', patK);
          legStyle = { id: 0, glowK, floraK, patK };
          const BL = {
            'Abyssal Cyan':  { sky: ramp('#040716 #070e26 #0a183a #102a56 #1a4678'), leaf: ramp('#060c22 #0c1c42 #143668 #226ea0 #5cf0e8'), skin: ramp('#08203c #104672 #1c88b8 #46d8f0 #c8ffff'), belly: ramp('#88e8f4 #e4ffff'), eye: ramp('#b01868 #ff58c0'), pad: ramp('#d84898 #ff9ce0'), accent: hx('#ff68c8'), glow: hx('#48f4e8') },
            'Ultraviolet':   { sky: ramp('#080418 #120a2e #20124c #341e72 #5230a0'), leaf: ramp('#0c0824 #1a1246 #302074 #583cb4 #c488ff'), skin: ramp('#1a1044 #382480 #6e48c8 #b47cff #f4dcff'), belly: ramp('#c0a8ff #f4ecff'), eye: ramp('#c87410 #ffe048'), pad: ramp('#e08818 #ffe878'), accent: hx('#ffe258'), glow: hx('#b874ff') },
            'Coral Biolume': { sky: ramp('#0e0618 #1c0c2a #30143e #4c1e52 #722c66'), leaf: ramp('#140a20 #28143c #4c2258 #8e3874 #ff88b8'), skin: ramp('#2c0c28 #681c48 #b83464 #f86888 #ffd0d8'), belly: ramp('#ffb4c4 #fff0f4'), eye: ramp('#107a84 #48f4ec'), pad: ramp('#1cb8c4 #98fff8'), accent: hx('#58f4ea'), glow: hx('#ff78a8') },
          }[glowK];
          C = { sky: BL.sky, leaf: BL.leaf, wet: BL.glow, rain: BL.glow, ink: hx('#060412'), lx: -0.4 };
          F = { skin: BL.skin, belly: BL.belly, eye: BL.eye, pad: BL.pad, flank: [BL.accent, BL.glow] };
          SK = F.skin; ink = hx('#060412'); lx = -0.4; tongueCol = BL.accent; bugCol = BL.glow;

          // Deep abyss gradient
          for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
            const v = 1 - Math.hypot((x - n * 0.5) * 0.85, y - n * 0.2) / (n * 0.92) + (X.dith4(x, y) - 0.5) * 0.14;
            bg[y * n + x] = BL.sky[cl(Math.floor(v * 4.5), 0, 4)];
          }
          // Glowing mushrooms or crystal ferns in background
          if (floraK === 'Glow Mushrooms') {
            for (const [mx, my, mr] of [[fx(10), 18, 5.5], [fx(39), 14, 6.5], [fx(42), 26, 4]]) {
              X.line(G, mx, my + 2, mx, my + 12, BL.leaf[3]);
              K.glow(G, mx, my, mr * 1.8, BL.glow, 3, 0.32);
              K.ell(G, mx, my, mr, mr * 0.55, (x, y, nx, ny) => ny < -0.1 ? BL.leaf[4] : BL.leaf[3]);
              put(G, mx - 2, my - 1, BL.accent); put(G, mx + 2, my - 1, BL.accent);
            }
          } else if (floraK === 'Crystal Ferns') {
            for (let k = 0; k < 4; k++) {
              const x0 = fx(6 + k * 12), a0 = -Math.PI / 2 + (k - 1.5) * 0.25;
              leaf(G, x0, n, a0, 26, 3.8, (k - 1.5) * 0.2, [BL.sky[1], BL.leaf[1], BL.leaf[2], BL.leaf[3], BL.leaf[4]], lx, -1);
            }
          }
          // Luminous near leaves
          const Ls = [K.layer(n), K.layer(n), K.layer(n)];
          const specs = [
            [fx(-3), 45, fa(-0.4), 46, 11, (flip ? -1 : 1) * 0.55],
            [fx(n + 3), 15, fa(Math.PI + 0.12), 24, 6, (flip ? 1 : -1) * 0.4],
            [fx(-3), 10, fa(0.22), 19, 5, (flip ? -1 : 1) * 0.3],
          ];
          specs.forEach(([x0, y0, a, len, wid, bend], k) => {
            leaf(Ls[k], x0, y0, a, len, wid, bend, BL.leaf, lx, -1);
            let x = x0, y = y0; const u = k === 0 ? 0.5 : 0.72, m = 40;
            for (let i = 0; i < m * u; i++) { const an = a + bend * i / m; x += Math.cos(an) * len / m; y += Math.sin(an) * len / m; }
            spots.push([x, y + 1]);
          });
          for (let k = 2; k >= 0; k--) K.commit(G, Ls[k], ink);
          const spCnt = floraK === 'Jelly Spores' ? 16 : 9;
          for (let k = 0; k < spCnt; k++) spores.push([LR.range(3, n - 3), LR.range(3, n - 4), LR.range(0, TAU), LR.range(0.4, 1.1), k & 1 ? BL.glow : BL.accent]);
        } else if (leg.id === 1) {
          // 2. VECTOR HOPPER (Tron-like): Crisp glowing laser wireframe matrix & sweeping scan-beam on indigo-black
          const gridK = wpick(LR, [['Cyan Core', 36], ['Solar Amber', 34], ['Hyper Magenta', 30]]);
          const matK = wpick(LR, [['Horizon Grid', 36], ['Data Tunnel', 34], ['Circuit Bus', 30]]);
          const scanK = wpick(LR, [['Laser Sweep', 36], ['Radar Pulse', 34], ['Target Lock', 30]]);
          T(g, 'Grid', gridK); T(g, 'Matrix', matK); T(g, 'Scan', scanK);
          const TR = {
            'Cyan Core':     { bg: ramp('#040614 #070b22 #0b1234'), edge: hx('#34f4ff'), hi: hx('#e8ffff'), dim: hx('#104868'), fill: ramp('#060c24 #0c1b3e #163868 #26a8d8 #c8ffff'), acc: hx('#ff3ea8'), eye: ramp('#a81064 #ff44b8'), pad: ramp('#1888b8 #68f8ff') },
            'Solar Amber':   { bg: ramp('#060616 #0b0c24 #141436'), edge: hx('#ff9e24'), hi: hx('#fff2c4'), dim: hx('#583010'), fill: ramp('#120c1e #281822 #522e1c #c86e1c #ffe888'), acc: hx('#34f0ff'), eye: ramp('#107898 #44f4ff'), pad: ramp('#b85810 #ffd058') },
            'Hyper Magenta': { bg: ramp('#080416 #100828 #1a0e3e'), edge: hx('#ff44d4'), hi: hx('#ffe8fc'), dim: hx('#561458'), fill: ramp('#120826 #261048 #4c1c74 #b838a8 #ffc4f4'), acc: hx('#3cf4ff'), eye: ramp('#128898 #48f8ff'), pad: ramp('#a82488 #ff88e4') },
          }[gridK];
          C = { sky: TR.bg, leaf: TR.fill, wet: TR.hi, rain: TR.edge, ink: TR.edge, lx: -0.5 };
          F = { skin: TR.fill, belly: [TR.fill[1], TR.edge], eye: TR.eye, pad: TR.pad, flank: [TR.acc, TR.hi] };
          SK = F.skin; ink = TR.edge; lx = -0.5; tongueCol = TR.acc; bugCol = TR.hi;

          // Pitch-dark indigo-obsidian void with subtle scanline texture
          for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
            const v = y / n;
            let c = TR.bg[v < 0.35 ? 0 : v < 0.7 ? 1 : 2];
            if ((y & 1) === 1) c = mix(c, hx('#030510'), 0.25);
            bg[y * n + x] = c;
          }
          // Glowing Tron vector backdrop by Matrix trait
          const packets = [];
          const vpX = fx(LR.int(20, 30)), vpY = LR.int(16, 22);
          if (matK === 'Horizon Grid') {
            // Luminous perspective grid floor + vector wireframe mountain peaks on horizon
            for (let x = 0; x < n; x++) {
              const peak = Math.round(vpY - Math.max(0, 7 - Math.abs((x % 18) - 9)) * 0.85);
              put(G, x, peak, TR.edge);
              if (peak < vpY) put(G, x, vpY, TR.dim);
            }
            for (let y = vpY; y < n; y += Math.max(2, Math.floor((y - vpY + 4) / 3.2))) {
              for (let x = 0; x < n; x++) put(G, x, y, y === vpY ? TR.edge : TR.dim);
            }
            for (let k = -5; k <= 5; k++) X.line(G, vpX + k * 3, vpY, vpX + k * 14, n - 1, TR.dim);
            for (let k = 0; k < 6; k++) packets.push([LR.range(0, n), vpY + 2 + k * 4, (k & 1 ? 1 : -1) * LR.range(10, 20), 0]);
          } else if (matK === 'Data Tunnel') {
            // Concentric receding vector squares & diagonal tunnel rails (receded value so frog pops!)
            for (const r of [6, 12, 18, 24]) {
              const x0 = Math.round(vpX - r), x1 = Math.round(vpX + r), y0 = Math.round(vpY - r * 0.85), y1 = Math.round(vpY + r * 0.85);
              const col = r === 18 ? mix(TR.dim, TR.edge, 0.55) : TR.dim;
              X.line(G, x0, y0, x1, y0, col); X.line(G, x0, y1, x1, y1, col);
              X.line(G, x0, y0, x0, y1, col); X.line(G, x1, y0, x1, y1, col);
              put(G, x0, y0, TR.edge); put(G, x1, y0, TR.edge); put(G, x0, y1, TR.edge); put(G, x1, y1, TR.edge);
            }
            X.line(G, 0, 0, vpX - 5, vpY - 4, TR.dim); X.line(G, n - 1, 0, vpX + 5, vpY - 4, TR.dim);
            X.line(G, 0, n - 1, vpX - 5, vpY + 4, TR.dim); X.line(G, n - 1, n - 1, vpX + 5, vpY + 4, TR.dim);
            for (let k = 0; k < 6; k++) packets.push([LR.range(0, 1), k, LR.range(0.35, 0.7), 1]);
          } else {
            // Circuit Bus: orthogonal & 45-degree glowing laser PCB traces + microchip pads
            for (let k = 0; k < 7; k++) {
              const cy = 4 + k * 7, bend = LR.int(10, n - 12);
              X.line(G, 0, cy, bend, cy, TR.dim);
              X.line(G, bend, cy, bend + 6, cy + (k & 1 ? 4 : -4), TR.edge);
              X.line(G, bend + 6, cy + (k & 1 ? 4 : -4), n - 1, cy + (k & 1 ? 4 : -4), TR.dim);
              rect(G, bend - 1, cy - 1, 2, 2, TR.hi);
              packets.push([LR.range(0, n), cy, (k & 1 ? 1 : -1) * LR.range(12, 22), 0]);
            }
          }

          // Wireframe vector holographic leaves (dark glass core + internal laser lattice + glowing laser contour)
          const Ls = [K.layer(n), K.layer(n), K.layer(n)];
          const specs = [
            [fx(LR.range(-3, 2)), LR.range(43, 47), fa(LR.range(-0.48, -0.34)), LR.range(43, 47), 10.5, (flip ? -1 : 1) * 0.52],
            [fx(n + 2), LR.range(13, 18), fa(Math.PI + 0.14), 23, 5.5, (flip ? 1 : -1) * 0.4],
            [fx(-2), LR.range(9, 14), fa(0.22), 18, 4.8, (flip ? -1 : 1) * 0.3],
          ];
          specs.forEach(([x0, y0, a, len, wid, bend], k) => {
            leaf(Ls[k], x0, y0, a, len, wid, bend, [TR.fill[0], TR.fill[0], TR.fill[1], TR.fill[2], TR.edge], lx, -1);
            // Overlay crisp glowing laser vector lattice across each holographic leaf
            for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
              const i = y * n + x;
              if (!Ls[k].d[i]) continue;
              const isMid = Ls[k].d[i] === TR.edge;
              if (isMid) Ls[k].d[i] = TR.hi;
              else if (((x + y) % 6 === 0) || ((x - y + n) % 8 === 0)) Ls[k].d[i] = TR.dim;
              else Ls[k].d[i] = TR.fill[0];
            }
            let x = x0, y = y0; const u = k === 0 ? 0.5 : 0.72, m = 40;
            for (let i = 0; i < m * u; i++) { const an = a + bend * i / m; x += Math.cos(an) * len / m; y += Math.sin(an) * len / m; }
            spots.push([x, y + 1]);
          });
          for (let k = 2; k >= 0; k--) K.commit(G, Ls[k], TR.edge);
          // Crisp corner HUD reticle brackets
          for (const [cx, cy, sx, sy] of [[2, 2, 1, 1], [n - 3, 2, -1, 1], [2, n - 3, 1, -1], [n - 3, n - 3, -1, -1]]) {
            for (let q = 0; q < 4; q++) { put(G, cx + sx * q, cy, TR.acc); put(G, cx, cy + sy * q, TR.acc); }
          }
          legStyle = { id: 1, gridK, matK, scanK, TR, packets, vpX, vpY };
        } else {
          // 3. DAMASCUS QUENCH (Metal): Forged layered Damascus steel ripples, razor cold-silver edges, dark slate
          const alloyK = wpick(LR, [['Cold Damascus', 36], ['Blued Steel', 34], ['Molten Crucible', 30]]);
          const foldK = wpick(LR, [['Ladder Wave', 36], ['Raindrop Etch', 34], ['Feather Twist', 30]]);
          const forgeK = wpick(LR, [['Razor Sheen', 36], ['Ember Sparks', 34], ['Quench Mist', 30]]);
          T(g, 'Alloy', alloyK); T(g, 'Fold', foldK); T(g, 'Forge', forgeK);
          const DM = {
            'Cold Damascus':   { plate: ramp('#080c14 #0e1520 #172233 #24344c #384e6d #5a7496'), leaf: ramp('#0c131e #1e2d40 #3d5570 #8aa6c4 #f2f8ff'), skin: ramp('#101926 #26384e #506c8a #9ebad4 #f6fbff'), belly: [hx('#94aec8'), hx('#f2f8ff')], eye: ramp('#a8140e #ff4420'), pad: ramp('#966418 #f6c858'), acc: hx('#ff7834'), seam: 0, ink: hx('#060910') },
            'Blued Steel':     { plate: ramp('#070b18 #0c1730 #14284e #204074 #325f9e #5488c4'), leaf: ramp('#0a1326 #1a325c #345c96 #84b4e8 #f2faff'), skin: ramp('#0e1a34 #224074 #4678b8 #96c8f4 #f4fcff'), belly: [hx('#8ebae4'), hx('#f2faff')], eye: ramp('#b8600c #ffd43c'), pad: ramp('#5e7ea4 #dceeff'), acc: hx('#ffd858'), seam: 0, ink: hx('#050914') },
            'Molten Crucible': { plate: ramp('#090a10 #13151e #1f2230 #323748 #4c5266 #6e768c'), leaf: ramp('#0e1018 #242838 #484f64 #929cb2 #f2f6fc'), skin: ramp('#141620 #2e3244 #5a647c #a6b0c6 #f6f9ff'), belly: [hx('#98a2b8'), hx('#f2f6fc')], eye: ramp('#c02808 #ff9824'), pad: ramp('#b83810 #ff9434'), acc: hx('#ff6c1c'), seam: hx('#ff681c'), ink: hx('#07080d') },
          }[alloyK];
          C = { sky: DM.plate, leaf: DM.leaf, wet: hx('#f4f9ff'), rain: hx('#b8cee4'), ink: DM.ink, lx: -0.6 };
          F = { skin: DM.skin, belly: DM.belly, eye: DM.eye, pad: DM.pad, flank: [DM.acc, hx('#eef6ff')] };
          SK = F.skin; ink = DM.ink; lx = -0.6; tongueCol = DM.acc; bugCol = hx('#fff4cc');

          // Precompute moody dark-slate etched Damascus steel topography so razor-silver frog & blades pop!
          const ph1 = LR.range(0, TAU), ph2 = LR.range(0, TAU);
          const rx0 = n * LR.range(0.28, 0.72), ry0 = n * LR.range(0.22, 0.58);
          for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
            let w;
            if (foldK === 'Raindrop Etch') {
              const d1 = Math.hypot(x - rx0, y - ry0);
              const d2 = Math.hypot(x - (n - rx0), y - (n - ry0));
              w = Math.sin(d1 * 0.52 + Math.sin(d2 * 0.32) * 1.2 + ph1);
            } else if (foldK === 'Feather Twist') {
              const chev = Math.abs(x - n / 2) * 0.42 + y * 0.32;
              w = Math.sin(chev + Math.sin((x - n / 2) * 0.2 + ph1) * 1.9);
            } else {
              // Ladder Wave: organic rippling topographic Damascus bands
              w = Math.sin(x * 0.26 + Math.sin(y * 0.2 + ph1) * 2.2 + Math.cos(x * 0.12 + y * 0.15 + ph2) * 1.0);
            }
            const spot = 1 - Math.hypot((x - n * 0.48) / (n * 0.78), (y - n * 0.36) / (n * 0.78)) * 0.58;
            const band = Math.pow(0.5 + 0.5 * w, 1.35);
            const idx = cl(Math.floor((band * 0.62 + spot * 0.48) * 4.8), 0, 5);
            let c = DM.plate[idx];
            if (DM.seam && Math.abs(w) < 0.08 && Math.sin(x * 0.16 + y * 0.14 + ph2) > 0.35) c = Math.abs(w) < 0.035 ? hx('#ffe068') : DM.seam;
            bg[y * n + x] = c;
          }
          // Forged Damascus blade-leaves with etched ripple bands & razor cold-silver bevels
          const Ls = [K.layer(n), K.layer(n), K.layer(n)];
          const specs = [
            [fx(LR.range(-4, 2)), LR.range(43, 47), fa(LR.range(-0.5, -0.34)), LR.range(43, 47), 10.5, (flip ? -1 : 1) * 0.54],
            [fx(n + 3), LR.range(13, 18), fa(Math.PI + 0.14), 23, 5.5, (flip ? 1 : -1) * 0.4],
            [fx(-3), LR.range(8, 14), fa(0.22), 18, 5, (flip ? -1 : 1) * 0.3],
          ];
          specs.forEach(([x0, y0, a, len, wid, bend], k) => {
            leaf(Ls[k], x0, y0, a, len, wid, bend, DM.leaf, lx, -1);
            // Etch Damascus fold grain onto the forged steel leaves while keeping razor-silver rim intact!
            for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
              const i = y * n + x, cur = Ls[k].d[i];
              if (!cur || cur === DM.leaf[4]) continue;
              const rip = Math.sin(x * 0.58 + Math.sin(y * 0.44 + ph1) * 1.9);
              if (rip > 0.65) Ls[k].d[i] = mix(cur, DM.leaf[4], 0.55);
              else if (rip < -0.55) Ls[k].d[i] = DM.leaf[0];
            }
            let x = x0, y = y0; const u = k === 0 ? 0.5 : 0.72, m = 40;
            for (let i = 0; i < m * u; i++) { const an = a + bend * i / m; x += Math.cos(an) * len / m; y += Math.sin(an) * len / m; }
            spots.push([x, y + 1]);
          });
          for (let x = 0; x < n; x++) {
            let t0 = -1, t1 = -1;
            for (let y = 0; y < n; y++) if (Ls[0].d[y * n + x]) { if (t0 < 0) t0 = y; t1 = y; }
            if (t1 - t0 >= 5) cols.push([x, t0, t1]);
          }
          for (let k = 2; k >= 0; k--) K.commit(G, Ls[k], DM.ink);
          if (forgeK === 'Quench Mist') {
            for (let k = 0; k < 4; k++) drops.push([LR.range(3.5, 6), LR.range(0, 1), k]);
          }
          const embers = [];
          if (forgeK === 'Ember Sparks' || alloyK === 'Molten Crucible') {
            for (let k = 0; k < 12; k++) embers.push([LR.range(3, n - 3), LR.range(4, n - 2), LR.range(0, TAU), LR.range(2.2, 4.8)]);
          }
          legStyle = { id: 2, alloyK, foldK, forgeK, DM, embers, ph1 };
        }
      }

      // Moth / Dragonfly setup
      const MOTHS = {
        'Rose Moth': ramp('#4a2a3a #8a5068 #c88aa0 #f0c0c8'),
        'Luna Moth': ramp('#2a4a3a #4a8a6a #8ccab0 #d8f4e4'),
        'Tiger Moth': ramp('#3a2414 #7a4a20 #c08a3a #f0d088'),
        Dragonfly:   ramp('#142a48 #2460a0 #48b8e0 #c8f4ff'),
        'Baby Froglet': ramp('#4a2a3a #8a5068 #c88aa0 #f0c0c8'),
      };
      const MO = leg && leg.id === 1 ? [legStyle.TR.fill[0], legStyle.TR.dim, legStyle.TR.acc, legStyle.TR.hi]
        : leg && leg.id === 2 ? [legStyle.DM.ink, legStyle.DM.leaf[2], legStyle.DM.leaf[3], legStyle.DM.leaf[4]]
        : (MOTHS[visK] || MOTHS['Rose Moth']);
      const mph = R.range(0, 1), mper = g.home ? 18 : R.range(16, 24);
      const blinkT = [];
      for (let k = 0, tt = R.range(2, 4); k < 50; k++, tt += R.range(5, 9)) blinkT.push(tt);

      const fsh = (nx, ny) => {
        const l = nx * lx * 0.5 - ny * 0.85;
        return l > 0.7 ? SK[4] : l > 0.25 ? SK[3] : l > -0.3 ? SK[2] : SK[1];
      };

      function frog(x, y, f, pose, shut, throat, lookDx = 0, lookDy = 0, scale = 1.3) {
        const S = scale, p = (dx, dy) => [x + f * dx * S, y + dy * S];
        const pad = (px, py, far) => {
          const c = far ? F.pad[0] : F.pad[1];
          rect(L, Math.round(px), Math.round(py), 2, 2, c);
          put(L, Math.round(px) + (f > 0 ? 1 : 0), Math.round(py), far ? F.pad[1] : mix(F.pad[1], hx('#fffef8'), 0.4));
        };
        const limb = (a, b, w, c) => K.thick(L, a[0], a[1], b[0], b[1], w, c);
        if (pose === 'leap') {
          limb(p(-4, -4), p(-13, -1), 2, SK[1]); pad(...p(-15, -2), true); pad(...p(-14, 0), false);
          K.ell(L, ...p(0, -4), 8 * S, 3.6 * S, (xx, yy, nx, ny) => (ny > 0.5 ? F.belly[0] : fsh(nx, ny)));
          K.ell(L, ...p(5.5, -5), 3.8 * S, 3 * S, (xx, yy, nx, ny) => (ny > 0.5 ? F.belly[1] : fsh(nx, ny)));
          limb(p(4, -2), p(9, 1), 2, SK[2]); pad(...p(9.5, 0.5), false);
          const e = p(4.5, -7.6);
          K.ell(L, e[0], e[1], 2.7 * S, 2.7 * S, (xx, yy, nx, ny) => Math.abs(nx) < 0.25 && Math.abs(ny) < 0.6 ? hx('#12080a') : F.eye[1]);
          put(L, Math.round(e[0] - 1), Math.round(e[1] - 1), hx('#f0f6ff'));
          return p(9, -5.5);
        }
        const lo = pose === 'crouch' ? 1 : 0;
        pad(...p(-9, -1), true); pad(...p(10, -1), true);
        // Body
        K.ell(L, ...p(-3, -4.2 + lo), 6.8 * S, 4.6 * S, (xx, yy, nx, ny) => {
          if (ny > 0.62) return F.belly[0];
          if (leg && leg.id === 0) {
            if (legStyle.patK === 'Starry Spots' && K.hash(xx >> 1, yy >> 1, seed) < 0.16) return F.flank[0];
            if (legStyle.patK === 'Aurora Stripes' && ((Math.round(xx + yy) % 4) === 0)) return F.flank[1];
            if (legStyle.patK === 'Circuit Veins' && ((Math.round(xx) % 5 === 0) || (Math.round(yy) % 4 === 0 && Math.abs(ny) < 0.35))) return F.flank[1];
          }
          if (leg && leg.id === 1) {
            // Vector Hopper: dark obsidian-indigo core with crisp glowing wireframe vector mesh ribs!
            if ((Math.round(xx) % 4 === 0) || (Math.round(yy) % 4 === 0)) return ny < -0.25 ? legStyle.TR.hi : legStyle.TR.edge;
            return SK[0];
          }
          if (leg && leg.id === 2) {
            // Damascus Quench: rippled layered forged-steel bands & razor cold-silver crest!
            const rip = Math.sin(xx * 0.85 + Math.sin(yy * 0.65 + legStyle.ph1) * 1.9);
            if (ny < -0.58) return SK[4];
            if (legStyle.DM.seam && Math.abs(rip) < 0.11) return legStyle.DM.seam;
            return rip > 0.52 ? SK[4] : rip > 0.05 ? SK[3] : rip > -0.45 ? SK[2] : SK[1];
          }
          return fsh(nx, ny);
        });
        K.ell(L, ...p(3, -6 + lo), 5.2 * S, 4.6 * S, (xx, yy, nx, ny) => (ny > 0.6 ? F.belly[0] : fsh(nx, ny)));
        K.ell(L, ...p(6, -7.6 + lo), 4.6 * S, 3.4 * S, (xx, yy, nx, ny) => (ny > 0.55 ? F.belly[1] : fsh(nx, ny)));
        // Flank stripe/bars or Poison Dart spots
        if (frogK === 'Poison Dart' && !leg) {
          for (const [sx, sy] of [[-5, -6], [-1, -7], [2, -8], [-4, -3], [1, -4]]) {
            const [cx, cy] = p(sx, sy + lo);
            put(L, cx, cy, F.flank[0]); put(L, cx + 1, cy, F.flank[0]);
          }
        } else if (F.flank[1]) {
          for (let q = -8; q <= 1; q += 0.75) {
            const [cx, cy] = p(q, -3.5 + lo);
            const bar = (Math.round((q + 8) / 0.75) % 4) === 0;
            put(L, cx, cy, bar ? F.flank[1] : F.flank[0]);
            put(L, cx, cy + 1, bar ? F.flank[1] : mix(F.flank[0], C.ink, 0.3));
          }
        } else {
          for (let q = -8; q <= 4; q += 0.75) { const [cx, cy] = p(q, -3 + lo - (q > 0 ? 1 : 0)); put(L, cx, cy, F.flank[0]); }
        }
        // Pulsing vocal sac
        if (throat > 0.05) {
          K.ell(L, ...p(6.5, -3.6 + lo + throat * 0.6), (2.6 + throat * 0.6) * S, (0.9 + throat * 1.3) * S, (xx, yy, nx, ny) => (ny < -0.3 && nx * f < 0.3 ? F.belly[0] : F.belly[1]));
        }
        // Mouth smile
        X.line(L, ...p(10, -6.6 + lo), ...p(5, -5.6 + lo), mix(SK[0], C.ink, 0.3));
        put(L, ...p(4, -6.4 + lo), mix(SK[0], C.ink, 0.3));
        // Folded legs + sticky pads
        K.ell(L, ...p(-3.5, -2.4 + lo), 4.2 * S, 2.2 * S, (xx, yy, nx, ny) => (ny < -0.3 ? SK[3] : SK[2]));
        limb(p(0, -1 + lo), p(-6, 0), 2, SK[2]);
        pad(...p(-10, -1), false); pad(...p(-8, 0), false); put(L, ...p(-7, 0), SK[2]); put(L, ...p(-8, -1), SK[2]);
        limb(p(4, -3 + lo), p(7, -0.5), 2, SK[2]);
        pad(...p(6, 0), false); pad(...p(8.5, -0.5), false);
        // Huge expressive eye tracking lookDx/lookDy
        const [ex, ey] = p(4.5, -10.6 + lo), ER = 3.1 * S;
        const pOffX = cl(lookDx * 0.25, -0.32, 0.32), pOffY = cl(lookDy * 0.2, -0.25, 0.25);
        K.ell(L, ex, ey, ER, ER, (xx, yy, nx, ny) => {
          if (ny < -1 + shut * 2.1) return ny < -0.75 ? SK[3] : SK[2];
          if (nx * nx + ny * ny > 0.62) return ny < 0 ? SK[3] : F.eye[0];
          return Math.abs(nx - pOffX) < 0.24 && Math.abs(ny - pOffY) < 0.62 ? hx('#12080a') : F.eye[1];
        });
        if (shut < 0.3) {
          put(L, Math.round(ex - 1.6), Math.round(ey - 1.4), hx('#eef6ff'));
          put(L, Math.round(ex - 0.6), Math.round(ey - 1.4), hx('#eef6ff'));
        } else if (shut > 0.8) {
          X.line(L, ex - 3, Math.round(ey + 0.5), ex + 3, Math.round(ey + 0.5), SK[1]);
        }
        return p(9.5, -6.2 + lo);
      }

      // Interaction state (deterministic, never draws from R!)
      const hops = [];    // [tapTime, fromSpot, toSpot]
      const zaps = [];    // { t0, tx, ty, id }
      let tapId = 0;

      return (t, dt) => {
        let curSpot = 0;
        for (const h of hops) if (t - h[0] >= 1.35) curSpot = h[2];

        for (const tp of g.input.taps()) {
          tapId++;
          const tx = tp.x * n, ty = tp.y * n;
          // Check if user tapped near one of the other perch leaves -> leap there!
          let targetSpot = -1, bestD = 12;
          for (let i = 0; i < spots.length; i++) {
            if (i === curSpot) continue;
            const dist = Math.hypot(tx - spots[i][0], ty - spots[i][1]);
            if (dist < bestD) { bestD = dist; targetSpot = i; }
          }
          const lastH = hops[hops.length - 1];
          if (targetSpot >= 0 && (!lastH || t - lastH[0] > 1.4)) {
            hops.push([t, curSpot, targetSpot]);
          } else {
            // Immediate tongue zap toward tapped point!
            zaps.push({ t0: t, tx, ty, id: tapId });
            if (zaps.length > 5) zaps.shift();
          }
        }

        const holding = g.input.down && g.input.inside;
        const mx = g.input.x * n, my = g.input.y * n;
        d.set(bg);

        // Storm lightning flash
        if (flashT.length) for (const ft of flashT) {
          const u = t - ft;
          if (u >= 0 && u < 0.5) {
            const a = (u < 0.1 || (u > 0.22 && u < 0.3)) ? 0.38 : 0.14;
            for (let i = 0; i < n * n; i++) d[i] = mix(d[i], hx('#e8e4ff'), a);
          }
        }
        // Vector Hopper (Tron-like): sweeping laser scan-beam + travelling data packets
        if (leg && leg.id === 1) {
          const TR = legStyle.TR;
          // Data packets zipping along grid / tunnel / circuit bus
          for (const [p0, p1, psp, mode] of legStyle.packets) {
            if (mode === 0) {
              const px = ((p0 + t * psp) % n + n) % n;
              put(g, px, p1, TR.hi); blend(g, px - Math.sign(psp), p1, TR.edge, 0.7);
            } else {
              const u = fr(p0 + t * psp);
              const ang = (p1 / 6) * TAU + 0.4;
              const px = legStyle.vpX + Math.cos(ang) * u * 28, py = legStyle.vpY + Math.sin(ang) * u * 24;
              put(g, px, py, TR.hi);
            }
          }
          // Sweeping laser scan-beam (tracks drag live when holding!)
          if (legStyle.scanK === 'Laser Sweep') {
            const sy = holding ? my : ((fr(t * 0.22) * (n + 10)) - 5);
            const rsy = Math.round(sy);
            for (let x = 0; x < n; x++) {
              blend(g, x, rsy - 2, TR.acc, 0.2); blend(g, x, rsy - 1, TR.acc, 0.45);
              blend(g, x, rsy, TR.hi, 0.8); blend(g, x, rsy + 1, TR.acc, 0.4);
            }
          } else if (legStyle.scanK === 'Radar Pulse') {
            const rq = fr(t * 0.35), rad = 3 + rq * 34;
            const cx = holding ? mx : spots[0][0], cy = holding ? my : spots[0][1] - 6;
            for (let k = 0; k < 28; k++) {
              const a = k * TAU / 28;
              blend(g, cx + Math.cos(a) * rad, cy + Math.sin(a) * rad, k & 1 ? TR.hi : TR.acc, (1 - rq) * 0.75);
            }
          } else {
            const tx = holding ? mx : (n * 0.5 + Math.sin(t * 0.9) * 16);
            const ty = holding ? my : (n * 0.48 + Math.cos(t * 1.1) * 14);
            for (let i = 0; i < n; i++) {
              if ((i & 1) === 0) { blend(g, tx, i, TR.acc, 0.38); blend(g, i, ty, TR.acc, 0.38); }
            }
            spark(g, tx, ty, TR.hi, TR.acc, true);
          }
        }
        // Damascus Quench (Metal): sweeping razor mirror-steel sheen + rising forge sparks
        if (leg && leg.id === 2) {
          const shift = holding ? mx : (fr(t * 0.14) * (n + 26) - 18);
          for (let y = 0; y < n; y++) {
            const bx = Math.round(shift + y * 0.48);
            for (let q = -2; q <= 2; q++) {
              const xx = bx + q;
              if (xx >= 0 && xx < n && d[y * n + xx] !== ink) {
                blend(g, xx, y, hx('#f4faff'), (0.28 - Math.abs(q) * 0.07));
              }
            }
          }
          for (const [ex0, ey0, eph, esp] of legStyle.embers) {
            const ex = ex0 + Math.sin(t * 1.8 + eph) * 2.5, ey = ((ey0 - t * esp) % n + n) % n;
            const hot = Math.sin(t * 6 + eph) > 0;
            put(g, ex, ey, hot ? hx('#fff2a8') : legStyle.DM.acc);
          }
        }
        // Bioluminescent drifting glowing spores
        for (const [sx0, sy0, sph, ssp, scol] of spores) {
          const sx = sx0 + Math.sin(t * ssp + sph) * 3.5, sy = ((sy0 - t * 2.2) % n + n) % n;
          const pulse = 0.5 + 0.5 * Math.sin(t * 3 + sph);
          K.glow(g, sx, sy, 2.8, scol, 2, 0.4 * pulse);
          put(g, sx, sy, hx('#ffffff'));
        }
        // Fireflies
        for (const [x0, y0, ph, sp] of flies) {
          const x = x0 + Math.sin(t * sp + ph) * 5, y = y0 + Math.sin(t * sp * 1.3 + ph * 2) * 3, on = 0.5 + 0.5 * Math.sin(t * 2 + ph * 3);
          if (on > 0.3) { K.glow(g, x, y, 3.5, hx('#d8e860'), 3, 0.35 * on); put(g, x, y, hx('#f0f8a0')); put(g, x + 1, y, hx('#c8e050')); }
        }
        // Pond ripple rings
        if (pondY > 0) {
          const rq = fr(t / 3.4);
          const rx = spots[0][0] + (flip ? -6 : 6), ry = pondY + 10;
          const rad = 2 + rq * 8;
          for (let k = 0; k < 12; k++) {
            const a = k * TAU / 12;
            blend(g, rx + Math.cos(a) * rad, ry + Math.sin(a) * rad * 0.4, C.wet, (1 - rq) * 0.5);
          }
        }
        // Rolling rain drops on main leaf
        for (const [per, ph, k] of drops) {
          const c = Math.floor(t / per + ph), q = fr(t / per + ph);
          if (!cols.length) break;
          const [x, t0, t1] = cols[Math.floor(K.hash(c, k, seed) * cols.length)];
          if (q < 0.8) {
            const y = Math.round(t0 + 1 + (t1 - t0 - 2) * Math.pow(q / 0.8, 1.7));
            for (let s = 1; s <= 4; s++) if (y - s > t0) blend(g, x, y - s, C.wet, 0.25 - s * 0.04);
            put(g, x, y, mix(C.wet, hx('#ffffff'), 0.4)); put(g, x + 1, y, C.wet);
            put(g, x, y + 1, mix(C.wet, C.leaf[2], 0.5)); put(g, x + 1, y + 1, mix(C.wet, C.leaf[2], 0.6));
          } else {
            const fy = t1 + 1 + Math.pow((q - 0.8) / 0.2, 2) * (n - t1);
            blend(g, x, fy, C.rain, 0.8); blend(g, x, fy + 1, C.wet, 0.9);
          }
        }
        for (const [x, y, p, q, f] of drips) drip(g, x, y, t, p, q, [C.rain, C.wet], f);

        // Baby froglet visitor perched on upper leaf
        if (babySpot) {
          const bth = fr(t / 2.2) < 0.4 ? Math.sin(fr(t / 2.2) * Math.PI * 5) * 0.5 : 0;
          frog(babySpot[0], babySpot[1], babySpot[0] < n / 2 ? 1 : -1, 'sit', 0, bth, 0, 0, 0.62);
          K.commit(g, L, ink);
        }

        // Frog position, leap arc, and active tongue zap
        let spot = curSpot, pose = 'sit', shut = 0, fxp, fyp, face;
        const last = hops.length ? hops[hops.length - 1] : null;
        [fxp, fyp] = spots[spot];
        face = fxp < n / 2 ? 1 : -1;
        let splashPt = null, splashU = 0;
        if (last && t - last[0] < 1.35) {
          const u = t - last[0], [ax, ay] = spots[last[1]], [bx, by] = spots[last[2]];
          face = ax < n / 2 ? 1 : -1;
          if (u < 0.22) { shut = Math.sin(Math.PI * u / 0.22); [fxp, fyp] = [ax, ay]; }
          else if (u < 0.48) { pose = 'crouch'; [fxp, fyp] = [ax, ay]; face = bx > ax ? 1 : -1; }
          else {
            const v = (u - 0.48) / 0.87;
            pose = 'leap'; face = bx > ax ? 1 : -1;
            fxp = ax + (bx - ax) * v;
            fyp = ay + (by - ay) * v - Math.sin(Math.PI * v) * 11;
            if (v < 0.35) { splashPt = [ax, ay]; splashU = v / 0.35; }
            else if (v > 0.78) { splashPt = [bx, by]; splashU = (v - 0.78) / 0.22; }
          }
        }

        // Active zap overrides facing toward tapped bug
        let activeZap = null;
        for (const z of zaps) if (t >= z.t0 && t - z.t0 < 1.1) activeZap = { ...z, u: t - z.t0 };
        let lookDx = 0, lookDy = 0;
        if (activeZap && pose === 'sit') {
          face = activeZap.tx >= fxp ? 1 : -1;
          lookDx = (activeZap.tx - fxp) / 14; lookDy = (activeZap.ty - (fyp - 10)) / 14;
        } else if (holding && pose === 'sit') {
          face = mx >= fxp ? 1 : -1;
          lookDx = (mx - fxp) / 12; lookDy = (my - (fyp - 10)) / 12;
        }

        for (const b of blinkT) { const u = t - b; if (u >= 0 && u < 0.5) shut = Math.max(shut, Math.sin(Math.PI * u / 0.5)); }
        if (activeZap && activeZap.u > 0.5 && activeZap.u < 0.85) shut = 1; // happy swallow blink!

        const cyc = fr(t / 3.2);
        let throat = pose === 'sit' && cyc < 0.6 ? Math.max(0, Math.sin(cyc / 0.6 * Math.PI * 3)) : 0;
        if (holding && pose === 'sit') throat = Math.max(throat, 0.5 + 0.5 * Math.sin(t * 7));
        if (activeZap && activeZap.u < 0.5) throat = 0.8;

        const mouth = frog(fxp, fyp, face, pose, shut > 0.5 ? 1 : shut * 1.6, throat, lookDx, lookDy, 1.3);
        K.commit(g, L, ink);

        // Bioluminescent frog aura
        if (leg && leg.id === 0) K.glow(g, fxp, fyp - 7, 11, C.wet, 2, 0.16);

        // Draw stretchy pink sticky tongue zap + bug burst + croak ripple!
        if (activeZap) {
          const u = activeZap.u;
          const reach = u < 0.18 ? ease(u / 0.18) : u < 0.42 ? 1 - ease((u - 0.18) / 0.24) : 0;
          if (reach > 0.02) {
            const tx = mouth[0] + (activeZap.tx - mouth[0]) * reach;
            const ty = mouth[1] + (activeZap.ty - mouth[1]) * reach;
            X.line(g, mouth[0], mouth[1], tx, ty, tongueCol);
            X.line(g, mouth[0], mouth[1] + 1, tx, ty + 1, mix(tongueCol, hx('#ffffff'), 0.35));
            K.ell(g, tx, ty, 1.8, 1.8, tongueCol);
          }
          if (u < 0.22) {
            K.glow(g, activeZap.tx, activeZap.ty, 3.5, bugCol, 2, 0.6);
            spark(g, activeZap.tx, activeZap.ty, hx('#ffffff'), bugCol, true);
          } else if (u < 0.75) {
            const bu = (u - 0.22) / 0.53;
            for (let k = 0; k < 6; k++) {
              const a = k * TAU / 6 + K.hash(activeZap.id, k, 17);
              put(g, activeZap.tx + Math.cos(a) * (1.5 + bu * 7), activeZap.ty + Math.sin(a) * (1.5 + bu * 7), k & 1 ? bugCol : tongueCol);
            }
          }
          // Expanding sound croak ring from throat
          if (u < 0.65) {
            const cr = 3 + u * 16;
            for (let k = 0; k < 10; k++) {
              const a = -0.7 + k * 0.16;
              blend(g, mouth[0] + face * Math.cos(a) * cr, mouth[1] + Math.sin(a) * cr, C.wet, 0.65 - u);
            }
          }
        }

        // Splash droplets on leap takeoff/landing
        if (splashPt) {
          for (let k = 0; k < 7; k++) {
            const a = -Math.PI + (k + 0.5) * Math.PI / 7;
            const dist = 2 + splashU * 8;
            put(g, splashPt[0] + Math.cos(a) * dist, splashPt[1] + Math.sin(a) * dist + splashU * 3, C.wet);
          }
        }

        // Held pointer glowing firefly lure + croak ripples
        if (holding) {
          K.glow(g, mx, my, 5, bugCol, 3, 0.6);
          spark(g, mx, my, hx('#ffffff'), bugCol, true);
          const rq = fr(t * 1.4);
          for (let k = 0; k < 8; k++) {
            const a = -0.6 + k * 0.17;
            blend(g, mouth[0] + face * Math.cos(a) * (3 + rq * 9), mouth[1] + Math.sin(a) * (3 + rq * 9), C.wet, (1 - rq) * 0.6);
          }
        }

        // Moth or Dragonfly visitor
        if (visK !== 'Baby Froglet') {
          const mq = fr(t / mper + mph), mc = Math.floor(t / mper + mph);
          if (mq < 0.9) {
            const [sx0, sy0] = spots[(spot + 1 + (mc & 1)) % spots.length];
            const ax = cl(sx0 + (K.hash(mc, 1, seed) - 0.5) * 9, 5, n - 6), ay = sy0 - 2;
            const fromX = K.hash(mc, 2, seed) < 0.5 ? -6 : n + 6;
            let mx0 = ax, my0 = ay, spread = true;
            if (mq < 0.25) { const v = mq / 0.25; mx0 = fromX + (ax - fromX) * ease(v); my0 = ay - Math.sin(Math.PI * v) * 10 - (1 - v) * 6 + Math.sin(t * 9) * 0.8; spread = (Math.floor(t * 10) & 1) === 0; }
            else if (mq > 0.7) { const v = (mq - 0.7) / 0.2; mx0 = ax + (n - fromX - ax) * ease(v); my0 = ay - v * 18 + Math.sin(t * 9) * 0.8; spread = (Math.floor(t * 10) & 1) === 0; }
            const x0 = Math.round(mx0), y0 = Math.round(my0);
            if (visK === 'Dragonfly') {
              X.line(g, x0 - 4, y0, x0 + 3, y0, MO[1]); put(g, x0 + 3, y0, MO[3]);
              const wy = (Math.floor(t * 14) & 1) ? -2 : -1;
              X.line(g, x0 - 2, y0 + wy, x0 + 1, y0 - 1, MO[3]); X.line(g, x0 - 1, y0 - wy, x0 + 1, y0 + 1, MO[2]);
            } else {
              if (spread) {
                for (const s of [-1, 1]) {
                  for (let q = 1; q <= 4; q++) { put(g, x0 + s * q, y0 - 1, q === 4 ? MO[2] : MO[3]); put(g, x0 + s * q, y0, q === 3 ? MO[0] : MO[2]); }
                  for (let q = 1; q <= 3; q++) put(g, x0 + s * q, y0 + 1, q === 3 ? MO[1] : MO[2]);
                  put(g, x0 + s, y0 + 2, MO[1]); put(g, x0 + s * 2, y0 + 2, MO[1]);
                  if (visK === 'Luna Moth') { put(g, x0 + s * 2, y0 + 3, MO[2]); put(g, x0 + s * 2, y0 + 4, MO[3]); }
                }
              } else for (const s of [-1, 1]) { rect(g, x0 + s, y0 - 3, 1, 3, MO[2]); rect(g, x0 + s * 2, y0 - 3, 1, 2, MO[2]); put(g, x0 + s, y0 - 3, MO[3]); }
              rect(g, x0, y0 - 1, 1, 4, MO[0]); put(g, x0 - 1, y0 - 2, MO[0]); put(g, x0 + 1, y0 - 2, MO[0]);
            }
          }
        }
        if (rainCount > 0) rain(g, t, seed, rainCount, C.rain, 0.35, 0.12);
        // Rare Find overlays on standard Tree Frog
        if (!leg && rf.tier === 1) {
          // Rare · Golden Scarab jewel beetle perched on a glossy leaf corner with waving antennae
          const bx0 = flip ? 9 : n - 10, by0 = 38;
          K.ell(g, bx0, by0, 3.4, 2.5, ink);
          K.ell(g, bx0, by0, 2.5, 1.8, (x, y, nx, ny) => ny < -0.25 ? hx('#fff4b4') : ((x + y) & 1) ? hx('#ffd244') : hx('#c88a1c'));
          const aw = Math.floor(t * 6) & 1;
          put(g, bx0 + (flip ? 3 : -3), by0 - 1 - aw, hx('#ffd244')); put(g, bx0 + (flip ? 3 : -3), by0 + 1, hx('#ffd244'));
          if ((Math.floor(t * 5) % 4) === 0) { put(g, bx0, by0 - 2, hx('#ffffff')); put(g, bx0 + 1, by0 - 1, hx('#fff4b4')); }
        } else if (!leg && rf.tier === 2) {
          // Secret · Day Gecko (bright turquoise & orange spotted gecko creeping along upper corner)
          const gx0 = Math.round((flip ? 38 : 11) + Math.sin(t * 0.9) * 3), gy0 = 9;
          const dirG = Math.cos(t * 0.9) >= 0 ? 1 : -1;
          rect(g, gx0 - 3, gy0 - 1, 7, 3, ink);
          rect(g, gx0 - 2, gy0, 5, 2, hx('#28c4a4'));
          put(g, gx0 - 1, gy0, hx('#f47c34')); put(g, gx0 + 1, gy0, hx('#ffd048')); // vivid orange-gold spots
          rect(g, gx0 + dirG * 3, gy0 - 1, 2, 2, hx('#4ce0bc')); put(g, gx0 + dirG * 4, gy0 - 1, hx('#ff4c44')); // head & red eye
          const tw = Math.sin(t * 5) > 0 ? 1 : 0;
          put(g, gx0 - dirG * 3, gy0 + tw, hx('#209e86')); put(g, gx0 - dirG * 4, gy0 + 1 + tw, hx('#4ce0bc')); // curled tail
        }
      };
    },
  });

  // ================================================================ PARROTS
  const PARROTS = {
    Scarlet:    { back: ramp('#4a0c16 #8a1a1c #cc2e1e #f05c36 #ffa070'), front: null, w: [hx('#f4c430'), hx('#3aa84a'), hx('#2a5ab4')], tail: ramp('#5a0e16 #b0241e #3a6ad0'), cap: null, face: ramp('#d8d0c8 #f6f2ea'), beak: [hx('#ece0c4'), hx('#2a2220')] },
    'Blue-gold':{ back: ramp('#0e1e4a #1a3c8c #2866c4 #5294e4 #a4ccf4'), front: ramp('#8a5c0a #d0921a #f4c030 #ffe07a #fff4c0'), w: [hx('#3a7ad8'), hx('#2a5ab4'), hx('#1a3c8c')], tail: ramp('#10204a #2a5ab4 #4a8ad8'), cap: hx('#3a9a5a'), face: ramp('#d8d4cc #f6f4ee'), beak: [hx('#2a2626'), hx('#141212')] },
    Green:      { back: ramp('#0c361a #166424 #2a9a34 #64cc48 #b8f08a'), front: null, w: [hx('#64cc48'), hx('#d0302a'), hx('#2a5ab4')], tail: ramp('#0c361a #2a9a34 #e0c030'), cap: hx('#f0c828'), face: ramp('#a8d048 #d8f07a'), beak: [hx('#e8d8b8'), hx('#3a302a')] },
    Cockatoo:   { back: ramp('#8a8c98 #b6b8c4 #d8dce6 #eef0f6 #ffffff'), front: null, w: [hx('#f8e478'), hx('#dce0ec'), hx('#b0b4c2')], tail: ramp('#8a8c98 #d8dce6 #fce268'), cap: hx('#ffe248'), face: ramp('#f0c4c8 #fff4f6'), beak: [hx('#3a3842'), hx('#1e1c24')], crest: hx('#ffe248') },
    Hyacinth:   { back: ramp('#0a103a #14226e #223cb0 #4266e8 #8eb0ff'), front: null, w: [hx('#4a72f0'), hx('#2444b8'), hx('#122068')], tail: ramp('#0a103a #1c3498 #4a72f0'), cap: hx('#3a60e0'), face: ramp('#e0a810 #ffe040'), beak: [hx('#262834'), hx('#12141c')] },
  };
  const PA_LIGHT = {
    Sunny: {
      sky: ramp('#2c5a40 #42744a #5e9054 #86ac68'), far: ramp('#234e34 #33693e #50904a'),
      leaf: ramp('#0c2614 #184422 #28682a #4e9632 #c4dc6a'), bark: ramp('#22140c #42281a #684428 #946a3e'),
      moss: ramp('#3a5a1c #6a8a2c'), rim: hx('#fff0b0'), ink: hx('#0a120a'), lx: -0.7, sun: [0.15, 0.1],
    },
    'Late Sun': {
      sky: ramp('#4a3a24 #7a5a30 #b07e3c #e8b05a'), far: ramp('#3a3420 #54482a #7a6434'),
      leaf: ramp('#121a0a #263414 #40501c #7a7a28 #f0c058'), bark: ramp('#1e0e08 #3c2010 #66381a #9a5a28'),
      moss: ramp('#4a4a1a #7e7a28'), rim: hx('#ffc870'), ink: hx('#100a06'), lx: 0.8, sun: [0.85, 0.2],
    },
    Misty: {
      sky: ramp('#4a6a62 #62847a #82a296 #a8c0b2'), far: ramp('#42625a #55766a #6e8e80'),
      leaf: ramp('#0e2420 #1a4034 #2a6044 #4a8858 #a8cca0'), bark: ramp('#201a16 #3a2e26 #5a4838 #7e6a52'),
      moss: ramp('#3a5432 #5e7a48'), rim: hx('#e8f2e0'), ink: hx('#0a100e'), lx: -0.3, sun: [0.5, 0.05],
    },
    'Tropical Dawn': {
      sky: ramp('#3a325c #6c4c78 #b46c86 #f2a88c'), far: ramp('#2c2e4a #443e62 #6c5a78'),
      leaf: ramp('#121c22 #1e3836 #2c5a46 #50865c #e8c094'), bark: ramp('#1e1218 #3a2428 #603c3c #8c5c52'),
      moss: ramp('#365238 #688856'), rim: hx('#ffd8b4'), ink: hx('#100c14'), lx: -0.6, sun: [0.22, 0.16],
    },
    'Canopy Dusk': {
      sky: ramp('#181634 #2e2454 #603468 #b8566c'), far: ramp('#141c2c #222e42 #3a465c'),
      leaf: ramp('#081018 #10242c #1c4040 #326458 #9ec0b4'), bark: ramp('#120c14 #261822 #402a34 #62424c'),
      moss: ramp('#1c3c32 #3a6450'), rim: hx('#f4a898'), ink: hx('#080810'), lx: 0.7, sun: [0.8, 0.25],
    },
  };

  add({
    name: 'Parrots', countTraits: ["Flock","Light","Count","Rare Find"], seed: 0, sizes: [50], fps: 12,
    interactive: 'Tap a parrot or the air to toss a juicy fruit treat — the flock squawks with musical notes, flaps, and sheds fluttering colourful feathers; hold and drag a bright lure to make every parrot turn, bob, and dance in rhythm!',
    recipe: 'Bright macaws, cockatoos, and hyacinth parrots on a canopy bough, V-branch, liana loop, or cliff overlook — preening, cracking jungle fruit, and swinging upside down. Tap to toss treats and burst colourful feathers and squawk notes; hold and drag to swing a lure the whole flock follows and dances to. In homage to the Page Parrots collection from Drop 02.',
    make(R, U, g) {
      const { n, d } = g, seed = R.int(1, 9999);
      const leg = legOf(g, 'Parrots', ['Comet Plume', 'Helio-Spire', 'Neon Arcade']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');

      // Standard rolls drawn unconditionally so R never shifts
      const kinds = ['Scarlet', 'Blue-gold', 'Green', 'Cockatoo', 'Hyacinth'];
      const flockK = hpick(R, g, 'Mixed', [['Mixed', 36], ['Scarlet', 16], ['Blue-gold', 16], ['Green', 14], ['Cockatoo', 10], ['Hyacinth', 8]]);
      const lightK = hpick(R, g, 'Sunny', [['Sunny', 34], ['Late Sun', 24], ['Misty', 20], ['Tropical Dawn', 14], ['Canopy Dusk', 8]]);
      const perchK = hpick(R, g, 'Canopy Bough', [['Canopy Bough', 38], ['V-Branch', 24], ['Hanging Vine', 22], ['Cliff Overlook', 16]]);
      const count = Number(hpick(R, g, '3', [['3', 58], ['2', 32], ['4', 10]]));
      const treatK = hpick(R, g, 'Jungle Nut', [['Jungle Nut', 34], ['Mango Slice', 26], ['Papaya', 22], ['Hibiscus', 18]]);

      const bg = new Uint32Array(n * n), G = { n, d: bg }, L = K.layer(n), L2 = K.layer(n);
      let lx = -0.7, ink = hx('#0e0a0c'), noteCol = hx('#fff4e0');
      let yb, BT = 6, birds = [], legStyle = null, petals = [], duskFlies = [];

      const TREAT_PAL = {
        'Jungle Nut':  ramp('#4a2a14 #8a5a2a #c08a4a'),
        'Mango Slice': ramp('#b84410 #f48c1c #ffe258'),
        Papaya:        ramp('#9c2818 #e85828 #ffb048'),
        Hibiscus:      ramp('#a01c44 #e84874 #ff98b4'),
      }[treatK];

      let rf = { tier: 0, label: 'None', R: null };
      if (!leg) {
        rf = rareOf(g, 'Parrots', 'Golden Mango', 'Toucan Visitor');
        T(g, 'Rare Find', rf.label);
        T(g, 'Flock', flockK); T(g, 'Light', lightK); T(g, 'Perch', perchK); T(g, 'Count', String(count)); T(g, 'Treat', treatK);
        const C = PA_LIGHT[lightK]; lx = C.lx; ink = mix(C.ink, hx('#200a10'), 0.3);
        const sunX = n * C.sun[0], sunY = n * C.sun[1];
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          const v = 1 - Math.hypot(x - sunX, y - sunY) / (n * 1.1) + (X.dith4(x, y) - 0.5) * 0.18;
          bg[y * n + x] = C.sky[cl(Math.floor(v * 4.4), 0, 3)];
        }
        if (perchK === 'Cliff Overlook') {
          // Distant sunlit mountain ridge + open sky vista
          for (let x = 0; x < n; x++) {
            const mh = Math.round(35 + Math.sin(x * 0.13 + seed) * 4 + Math.cos(x * 0.27) * 2);
            for (let y = mh; y < n; y++) bg[y * n + x] = y < mh + 3 ? C.far[2] : C.far[1];
          }
          // Palm frond silhouettes in corners
          leaf(G, -3, n + 2, -0.8, 22, 4.5, 0.5, [C.far[0], C.far[0], C.far[1], C.far[1], C.far[2]], lx, -1);
          leaf(G, n + 3, n + 2, Math.PI + 0.8, 22, 4.5, -0.5, [C.far[0], C.far[0], C.far[1], C.far[1], C.far[2]], lx, -1);
        } else {
          crowns(G, seed, R, 30, 50, [C.far[0], C.far[0], C.far[1]], lx, 7);
          crowns(G, seed + 20, R, -4, 10, C.far, lx, g.home ? 5 : R.int(3, 5));
          for (let k = 0, m = R.int(2, 4); k < m; k++) { const vx = R.int(2, n - 3), len = R.int(12, 34), ph = R.range(0, TAU); for (let y = 0; y < len; y++) put(G, vx + Math.round(Math.sin(y * 0.25 + ph)), y, C.far[0]); }
        }
        // Perch geometry
        const yb0 = g.home ? 26 : R.int(23, 29), slope = g.home ? 0.06 : R.sign() * R.range(0.04, 0.22);
        if (perchK === 'V-Branch') {
          yb = x => Math.round(29 - Math.abs(x - n / 2) * 0.34);
          BT = 5;
        } else if (perchK === 'Hanging Vine') {
          yb = x => Math.round(22 + 8 * (1 - Math.pow((x - n / 2) / (n * 0.55), 2)));
          BT = 4;
        } else {
          yb = x => Math.round(yb0 + (x - n / 2) * slope);
        }
        // Framing leaves
        for (let k = 0, m = g.home ? 4 : R.int(3, 5); k < m; k++) {
          const left = (k & 1) === 0, top = k >= 2;
          const x0 = left ? R.range(-5, 2) : R.range(n - 2, n + 5), y0 = top ? R.range(-4, 6) : R.range(n - 2, n + 5);
          const a = top ? (left ? R.range(0.2, 0.7) : Math.PI - R.range(0.2, 0.7)) : (left ? -R.range(0.4, 0.9) : Math.PI + R.range(0.4, 0.9));
          leaf(L, x0, y0, a, R.range(16, 22), R.range(5, 6.5), (left ? 1 : -1) * (top ? -1 : 1) * R.range(0.3, 0.7), C.leaf, lx, -1);
        }
        // Branch or braided vine
        for (let x = 0; x < n; x++) {
          const y0 = yb(x);
          for (let q = 0; q < BT; q++) {
            let c = q === 0 ? C.bark[3] : q < 2 ? C.bark[2] : q < BT - 1 ? (K.hash(x >> 1, q, seed) < 0.3 ? C.bark[2] : C.bark[1]) : C.bark[0];
            if (perchK === 'Hanging Vine') c = q === 0 ? C.moss[1] : ((x + q * 2) % 5 < 2 ? C.bark[2] : C.bark[1]);
            else if (q < 2 && K.hash(x >> 2, 0, seed + 3) < 0.35) c = q === 0 ? C.moss[1] : C.moss[0];
            if (q === 0 && K.hash(x, 1, seed) < 0.3) c = mix(c, C.rim, 0.35);
            put(L, x, y0 + q, c);
          }
        }
        // Extra hanging hibiscus blossom on branch when Treat === Hibiscus
        if (treatK === 'Hibiscus') hibiscus(L, n * 0.5, yb(n * 0.5) + BT + 2, [hx('#e03058'), hx('#ff84a4'), hx('#ffe258')], 0);
        K.commit(G, L, C.ink);

        if (lightK === 'Canopy Dusk') for (let k = 0; k < 6; k++) duskFlies.push([R.range(3, n - 3), R.range(6, n - 8), R.range(0, TAU), R.range(0.5, 1.0)]);

        const roles = count === 4 ? R.shuffle(['nut', 'hang', 'preen', 'bob'])
          : count === 3 ? (g.home ? ['nut', 'hang', 'preen'] : R.shuffle(['preen', 'nut', 'hang']))
          : R.shuffle([R.bool() ? 'preen' : 'bob', R.bool() ? 'nut' : 'hang']);
        birds = roles.map((role, k) => {
          const x = Math.round((k + 0.5) * n / count + (g.home ? 0 : R.range(-2, 2) * Math.max(1, 4 - count)));
          const kind = flockK === 'Mixed' ? (g.home ? ['Green', 'Blue-gold', 'Scarlet'][k] : R.pick(kinds)) : flockK;
          return { role, x, kind, f: x < n / 2 ? 1 : x > n / 2 + 3 ? -1 : R.sign(), ph: R.range(0, 20), P: PARROTS[kind] };
        });
      } else {
        // ============================================================ PARROTS LEGENDARIES
        const LR = leg.R;
        const lCount = LR.bool(0.7) ? 3 : 2;
        const slopeL = LR.sign() * LR.range(0.05, 0.18);
        const yb0L = LR.int(24, 28);
        yb = x => Math.round(yb0L + (x - n / 2) * slopeL);
        BT = 5;

        if (leg.id === 0) {
          // 1. COMET PLUME (Astral/Space): Incandescent cyan/gold comet arc streaking across deep cosmic starfield
          const comK = wpick(LR, [['Cyan-Gold Arc', 36], ['Solar Flare', 34], ['Ion Nova', 30]]);
          const cosK = wpick(LR, [['Starfield Rift', 36], ['Eclipse Halo', 34], ['Ringed Exoplanet', 30]]);
          const perK = wpick(LR, [['Asteroid Ridge', 36], ['Starlight Arc', 34], ['Crystal Shard', 30]]);
          T(g, 'Comet', comK); T(g, 'Cosmos', cosK); T(g, 'Perch', perK);
          const CM = {
            'Cyan-Gold Arc': { space: ramp('#040718 #080e28 #101a42 #1a2a5e'), ion: ramp('#145898 #24b8ec #7cf6ff #e8ffff'), dust: ramp('#7a3e10 #d8841c #ffd854 #fff8cc'), acc: hx('#ffd858'), ink: hx('#06091a') },
            'Solar Flare':   { space: ramp('#090518 #140a2a #241242 #3a1c5c'), ion: ramp('#841c48 #e03c6c #ff8498 #ffeef2'), dust: ramp('#88320c #e46c18 #ffc444 #fff8c8'), acc: hx('#58f0ff'), ink: hx('#0b0618') },
            'Ion Nova':      { space: ramp('#05061a #0b0e30 #16184c #26246c'), ion: ramp('#2444a8 #48a4ff #8ef0ff #f0ffff'), dust: ramp('#5e1c8e #b444e4 #f08cff #ffe8ff'), acc: hx('#ffe468'), ink: hx('#07071c') },
          }[comK];
          ink = CM.ink; lx = -0.6; noteCol = CM.dust[3];

          // Deep cosmic space gradient
          for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
            const v = (1 - y / n) * 0.65 + (X.dith4(x, y) - 0.5) * 0.12;
            bg[y * n + x] = CM.space[cl(Math.floor(v * 3.6), 0, 3)];
          }
          // Cosmic backdrop centerpiece placed cleanly opposite the comet head
          const cDir = LR.sign();
          if (cosK === 'Starfield Rift') {
            for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
              const band = Math.abs((y - 26) + (x - 25) * 0.42 * cDir + Math.sin(x * 0.16 + seed) * 2.5);
              if (band < 9 && X.dith4(x, y) > band / 10) bg[y * n + x] = mix(bg[y * n + x], CM.ion[1], (1 - band / 9) * 0.42);
            }
          } else if (cosK === 'Eclipse Halo') {
            const ex = cDir > 0 ? 10 : n - 11, ey = 38;
            K.glow(G, ex, ey, 8.5, CM.dust[2], 3, 0.55);
            K.ell(G, ex, ey, 5.0, 5.0, CM.dust[3]);
            K.ell(G, ex, ey, 4.0, 4.0, CM.space[0]);
            spark(G, ex + cDir * 4.2, ey - 2, hx('#ffffff'), CM.dust[3], true);
          } else {
            const px = cDir > 0 ? 11 : n - 12, py = 38;
            K.ell(G, px, py, 4.8, 4.8, (x, y, nx, ny) => ny < -0.2 ? CM.ion[2] : ny < 0.3 ? CM.ion[1] : CM.space[2]);
            for (let dx = -8; dx <= 8; dx++) {
              const rx = px + dx, ry = py + Math.round(dx * 0.3 * cDir);
              if (Math.abs(dx) > 4 || dx * cDir > 0) put(G, rx, ry, CM.dust[2]);
            }
          }
          // Rich multi-tier static starfield
          for (let k = 0; k < 34; k++) {
            put(G, LR.int(1, n - 2), LR.int(1, n - 2), k % 6 === 0 ? hx('#ffffff') : k % 3 === 0 ? CM.ion[2] : hx('#7894c8'));
          }
          // Sweeping incandescent twin-tail comet arc slicing cleanly across the open upper sky!
          const hxC = cDir > 0 ? LR.range(38, 43) : LR.range(7, 12), hyC = LR.range(5, 8);
          for (let q = 0; q < 48; q++) {
            const u = q / 47;
            const tx = hxC - cDir * q * 1.05;
            const tyIon = hyC + q * 0.14;
            const tyDust = hyC + q * 0.22 + u * u * 5.5;
            const wi = Math.max(1, Math.round(1.2 + u * 2.4));
            const wd = Math.max(1, Math.round(1.4 + u * 3.6));
            // Crisp electric cyan/rose ion tail
            for (let dy = -wi; dy <= wi; dy++) {
              const a = (1 - Math.abs(dy) / (wi + 0.6)) * (1 - u * 0.62);
              if (a > 0.18) blend(G, tx, tyIon + dy, a > 0.62 ? CM.ion[3] : a > 0.38 ? CM.ion[2] : CM.ion[1], cl(a * 0.92, 0, 0.96));
            }
            // Sweeping incandescent gold/magenta dust tail
            for (let dy = -wd; dy <= wd; dy++) {
              const a = (1 - Math.abs(dy) / (wd + 0.6)) * (1 - u * 0.68);
              if (a > 0.18) blend(G, tx, tyDust + dy, a > 0.6 ? CM.dust[3] : a > 0.35 ? CM.dust[2] : CM.dust[1], cl(a * 0.84, 0, 0.9));
            }
          }
          // Incandescent comet coma & crisp 4-point diffraction spikes
          K.glow(G, hxC, hyC, 7.5, CM.ion[2], 3, 0.68);
          K.ell(G, hxC, hyC, 2.7, 2.7, CM.ion[3]);
          K.ell(G, hxC, hyC, 1.5, 1.5, hx('#ffffff'));
          for (let q = -5; q <= 5; q++) { blend(G, hxC + q, hyC, hx('#ffffff'), 1 - Math.abs(q) / 6); blend(G, hxC, hyC + q, CM.dust[3], 1 - Math.abs(q) / 6); }

          // Cosmic perch (Asteroid Ridge / Starlight Arc / Crystal Shard)
          if (perK === 'Starlight Arc') yb = x => Math.round(25 - Math.sin((x / n) * Math.PI) * 3.5);
          for (let x = 0; x < n; x++) {
            const y0 = yb(x);
            for (let q = 0; q < BT; q++) {
              let c;
              if (perK === 'Starlight Arc') {
                c = q === 0 || q === BT - 1 ? CM.ion[2] : q === 2 ? hx('#ffffff') : CM.dust[2];
              } else if (perK === 'Crystal Shard') {
                const fac = ((x + q * 3) % 9) < 3;
                c = q === 0 ? hx('#ffffff') : q === 1 ? CM.ion[3] : fac ? CM.ion[2] : q < 4 ? CM.ion[1] : CM.space[2];
              } else {
                const vein = ((x + q * 2) % 9) === 0;
                c = q === 0 ? CM.ion[3] : q === 1 ? CM.ion[1] : vein ? CM.dust[2] : q < 4 ? hx('#283454') : hx('#12182c');
              }
              put(L, x, y0 + q, c);
            }
          }
          K.commit(G, L, CM.ink);

          // Celestial astral-comet parrot palettes (luminous cyan, blazing solar gold, cosmic magenta)
          const CP = [
            { back: ramp('#102658 #1a549c #2898d8 #74e8ff #eeffff'), front: ramp('#6a340c #b86818 #f6b438 #ffe278 #fff8cc'), w: [CM.dust[2], CM.ion[2], hx('#1a3878')], tail: ramp('#122860 #28a4e4 #ffd854'), cap: CM.ion[3], face: [CM.ion[2], hx('#f4fcff')], beak: [CM.dust[3], hx('#121830')] },
            { back: ramp('#4a1438 #942264 #e04894 #ff8cc4 #ffe8f6'), front: null, w: [CM.ion[2], CM.dust[2], hx('#3e1658')], tail: ramp('#4a1438 #e04894 #74f0ff'), cap: CM.dust[3], face: [hx('#e8c8f4'), hx('#ffffff')], beak: [CM.ion[3], hx('#141028')] },
            { back: ramp('#58280c #a85414 #f09424 #ffd458 #fff8cc'), front: null, w: [CM.ion[3], CM.ion[1], hx('#3c1a48')], tail: ramp('#58280c #f09424 #68eeff'), cap: hx('#fff4b0'), face: [hx('#ffe8b8'), hx('#ffffff')], beak: [hx('#f4f8ff'), hx('#181424')] },
          ];
          const roles = lCount === 3 ? LR.shuffle(['nut', 'hang', 'preen']) : LR.shuffle(['preen', 'hang']);
          const pOff = LR.int(0, 2);
          birds = roles.map((role, k) => ({ role, x: Math.round((k + 0.5) * n / lCount), kind: 'Comet', f: k === 0 ? 1 : -1, ph: LR.range(0, 20), P: CP[(k + pOff) % CP.length] }));
          const sparks = [];
          for (let k = 0; k < 16; k++) sparks.push([LR.range(0, 1), LR.range(-3, 3), LR.range(0.2, 0.55), k & 1 ? CM.dust[3] : CM.ion[3]]);
          legStyle = { id: 0, comK, cosK, perK, CM, hxC, hyC, cDir, sparks };
        } else if (leg.id === 1) {
          // 2. HELIO-SPIRE (Futuristic / Solarpunk): Gleaming white ceramic-alloy curves, glowing teal energy glass & floating solar sails
          const skyK = wpick(LR, [['Cerulean Noon', 36], ['Golden Zenith', 34], ['Stratosphere Dusk', 30]]);
          const spiK = wpick(LR, [['Twin Helix', 36], ['Halo Collector', 34], ['Terrace Arch', 30]]);
          const saiK = wpick(LR, [['Gold Sails', 36], ['Prism Kites', 34], ['Aero Turbines', 30]]);
          T(g, 'Sky', skyK); T(g, 'Spire', spiK); T(g, 'Sails', saiK);
          const SP = {
            'Cerulean Noon':     { sky: ramp('#185e94 #2c8cc0 #5ec4e4 #a8eaf8 #eafcff'), cer: ramp('#6284a8 #9cb8d4 #d4e6f4 #f2f9ff #ffffff'), glass: ramp('#084c5c #10949c #28e8d4 #b8fff4'), gold: ramp('#946414 #dca024 #ffd854 #fff6b8'), ink: hx('#0d2238') },
            'Golden Zenith':     { sky: ramp('#245a7c #488ca8 #86c0bc #d8e4be #fff4cc'), cer: ramp('#7a8494 #b2bcc8 #e2e8ee #f6f8fa #ffffff'), glass: ramp('#085852 #14a48e #34eebc #c4ffec'), gold: ramp('#9e5214 #e48c28 #ffc848 #fff4b0'), ink: hx('#142434') },
            'Stratosphere Dusk': { sky: ramp('#101e4a #1c3c7a #326ca8 #64a8d4 #b8e4f6'), cer: ramp('#4a6088 #7e98be #bcd0e8 #e4f0fc #ffffff'), glass: ramp('#084862 #129cb4 #36f8e8 #ccfffc'), gold: ramp('#9e5818 #e89828 #ffd44c #fff4b4'), ink: hx('#0a1630') },
          }[skyK];
          ink = SP.ink; lx = -0.6; noteCol = SP.glass[3];

          // Radiant high-altitude sky gradient + luminous low cloud deck
          for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
            const v = y / n + (X.dith4(x, y) - 0.5) * 0.1;
            bg[y * n + x] = SP.sky[cl(Math.floor(v * 4.6), 0, 4)];
          }
          for (let k = 0; k < 6; k++) {
            const cx = k * 10, cy = n - 2 - (k & 1) * 3, r = 7 + (k % 2) * 2;
            K.ell(G, cx, cy, r, r * 0.6, (x, y, nx, ny) => ny < -0.15 ? SP.cer[3] : SP.cer[1]);
          }

          // Gleaming white ceramic-alloy sky-spires + glowing teal energy glass
          if (spiK === 'Twin Helix') {
            for (const s of [-1, 1]) {
              const xBase = s < 0 ? 5 : n - 6;
              for (let y = 4; y < n; y++) {
                const curve = Math.sin((y / n) * Math.PI) * 3.5 * -s;
                const w = Math.max(2, Math.round(1.5 + (y / n) * 5));
                const cx = Math.round(xBase + curve);
                for (let dx = -w; dx <= w; dx++) {
                  const nx = dx / Math.max(1, w);
                  const c = Math.abs(nx) < 0.25 && (y % 4 !== 0) ? SP.glass[2] : nx * s > 0.35 ? SP.cer[4] : nx * s > -0.2 ? SP.cer[2] : SP.cer[0];
                  put(G, cx + dx, y, c);
                }
                if (y % 9 === 0) rect(G, cx - w, y, w * 2 + 1, 1, SP.gold[2]);
              }
              put(G, Math.round(xBase), 2, SP.glass[3]); put(G, Math.round(xBase), 3, SP.cer[4]);
            }
          } else if (spiK === 'Halo Collector') {
            const cx = n / 2, cy = 22, rOut = 18.5, rIn = 14;
            for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
              const r = Math.hypot(x - cx, y - cy);
              if (r >= rIn && r <= rOut) {
                const tR = (r - rIn) / (rOut - rIn);
                const c = Math.abs(tR - 0.5) < 0.16 ? SP.glass[2] : (y < cy ? SP.cer[4] : tR > 0.7 ? SP.cer[0] : SP.cer[2]);
                bg[y * n + x] = c;
              }
            }
            for (let a = 0; a < 8; a++) {
              const ang = a * TAU / 8;
              put(G, cx + Math.cos(ang) * 16.2, cy + Math.sin(ang) * 16.2, SP.gold[2]);
            }
          } else {
            // Terrace Arch: sweeping gleaming white ceramic sky-bridge arches + emerald sky-gardens
            for (const ay of [16, 36]) {
              for (let x = 0; x < n; x++) {
                const archY = Math.round(ay - Math.sin((x / n) * Math.PI) * 5);
                put(G, x, archY, SP.cer[4]); put(G, x, archY + 1, SP.cer[3]);
                put(G, x, archY + 2, (x % 5 === 0) ? SP.glass[3] : SP.glass[2]);
                put(G, x, archY + 3, SP.cer[0]);
                if (ay === 36 && (x % 4 === 0)) {
                  const vlen = 2 + (x % 3);
                  for (let q = 1; q <= vlen; q++) put(G, x, archY + 3 + q, q === 1 ? hx('#34cc78') : hx('#1a8858'));
                }
              }
            }
          }

          // Sleek solarpunk cantilevered ceramic-alloy & glowing teal energy-glass perch
          yb = x => Math.round(yb0L + (x - n / 2) * slopeL * 0.65 - Math.sin((x / n) * Math.PI) * 2.5);
          for (let x = 0; x < n; x++) {
            const y0 = yb(x);
            for (let q = 0; q < BT; q++) {
              const node = (x % 10) === 0;
              const c = q === 0 ? SP.cer[4] : q === 1 ? SP.cer[3] : q === 2 ? (node ? SP.gold[2] : SP.glass[2]) : q === 3 ? SP.cer[1] : SP.cer[0];
              put(L, x, y0 + q, c);
            }
          }
          // Subtle sleek biophilic emerald-and-glass framing fronds in lower corners
          leaf(L, -4, n + 2, -0.75, 16, 4.2, 0.35, [SP.glass[0], SP.glass[1], hx('#1a9c74'), SP.glass[2], SP.glass[3]], lx, -1);
          leaf(L, n + 4, n + 2, Math.PI + 0.75, 16, 4.2, -0.35, [SP.glass[0], SP.glass[1], hx('#1a9c74'), SP.glass[2], SP.glass[3]], lx, -1);
          K.commit(G, L, SP.ink);

          // Sleek Ceramic-Alloy & Luminous Energy-Glass Solarpunk Parrots
          const SPA = [
            { back: SP.cer, front: null, w: [SP.glass[2], SP.gold[2], SP.glass[1]], tail: [SP.cer[0], SP.glass[2], SP.gold[2]], cap: SP.glass[2], face: [SP.cer[2], hx('#ffffff')], beak: [SP.gold[2], SP.ink], crest: SP.gold[3] },
            { back: [SP.gold[0], SP.gold[1], SP.gold[2], SP.gold[3], hx('#ffffff')], front: null, w: [SP.glass[3], SP.glass[2], SP.cer[0]], tail: [SP.gold[0], SP.gold[2], SP.glass[2]], cap: SP.cer[4], face: [SP.cer[3], hx('#ffffff')], beak: [SP.cer[1], SP.ink] },
            { back: ramp('#14365c #205c8c #328cc0 #74c4e8 #d8f4ff'), front: SP.cer, w: [SP.gold[2], SP.glass[2], SP.glass[0]], tail: [SP.ink, SP.glass[2], SP.gold[3]], cap: SP.gold[2], face: [SP.cer[2], hx('#ffffff')], beak: [SP.gold[3], SP.ink] },
          ];
          const roles = lCount === 3 ? LR.shuffle(['nut', 'hang', 'preen']) : LR.shuffle(['nut', 'hang']);
          const pOff = LR.int(0, 2);
          birds = roles.map((role, k) => ({ role, x: Math.round((k + 0.5) * n / lCount), kind: 'Solarpunk', f: k === 0 ? 1 : -1, ph: LR.range(0, 20), P: SPA[(k + pOff) % SPA.length] }));
          const sails = [];
          for (let k = 0; k < 4; k++) sails.push([LR.range(4, n - 4), LR.range(4, 18), LR.range(2.2, 4.5) * (k & 1 ? 1 : -1), LR.range(0, TAU)]);
          legStyle = { id: 1, skyK, spiK, saiK, SP, sails };
        } else {
          // 3. NEON ARCADE: Retro 80s tropical synthwave neon sign
          const signK = wpick(LR, [['Miami Sunset', 40], ['Cyber Cyan', 34], ['Laser Gold', 26]]);
          const backK = wpick(LR, [['Retro Sun', 42], ['Grid Horizon', 34], ['Palm Neon', 24]]);
          const pulK = wpick(LR, [['Equalizer Bars', 40], ['Star Grid', 32], ['Lightning Arcs', 28]]);
          T(g, 'Sign', signK); T(g, 'Backdrop', backK); T(g, 'Pulse', pulK);
          legStyle = { id: 2, signK, backK, pulK };
          const NA = {
            'Miami Sunset': { sky: ramp('#0c0620 #1c0c3c #38145c #6c1e74'), sun: ramp('#ff3488 #ff7850 #ffd848'), tube: hx('#48f4ff'), p1: hx('#ff44b8'), p2: hx('#48f4ff'), p3: hx('#ffe248') },
            'Cyber Cyan':   { sky: ramp('#060c20 #0c1a3c #142c5c #1c447c'), sun: ramp('#5854ff #34b8ff #94fff4'), tube: hx('#ff48c8'), p1: hx('#48f4ff'), p2: hx('#b868ff'), p3: hx('#ff58a8') },
            'Laser Gold':   { sky: ramp('#140818 #2a0e2c #4a183c #742848'), sun: ramp('#ff5428 #ffa428 #fff278'), tube: hx('#ffe448'), p1: hx('#ffe448'), p2: hx('#ff5888'), p3: hx('#58e8ff') },
          }[signK];
          ink = hx('#0c061c'); lx = 0; noteCol = NA.p3;
          // Synthwave gradient + subtle CRT scanlines
          for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
            const v = y / n + (X.dith4(x, y) - 0.5) * 0.08;
            let c = NA.sky[cl(Math.floor(v * 3.6), 0, 3)];
            if ((y & 1) === 1) c = mix(c, hx('#080414'), 0.25);
            bg[y * n + x] = c;
          }
          // Striped Retro Sun or Perspective Grid or Neon Palms
          if (backK === 'Retro Sun') {
            K.ell(G, n / 2, 22, 16, 16, (x, y, nx, ny) => {
              if (ny > 0.1 && (y % 3) === 0) return NA.sky[0];
              return ny < -0.3 ? NA.sun[2] : ny < 0.25 ? NA.sun[1] : NA.sun[0];
            });
          } else if (backK === 'Grid Horizon') {
            for (let y = 30; y < n; y += Math.max(2, Math.floor((y - 26) / 3))) for (let x = 0; x < n; x++) put(G, x, y, mix(NA.tube, NA.sky[0], 0.4));
            for (let k = -4; k <= 4; k++) X.line(G, n / 2 + k * 4, 30, n / 2 + k * 14, n - 1, mix(NA.p1, NA.sky[0], 0.35));
          } else {
            for (const sideP of [-1, 1]) {
              const px0 = sideP < 0 ? 5 : n - 6;
              X.line(G, px0, n - 1, px0 + sideP * 4, 14, NA.p1);
              for (const a of [-0.6, 0, 0.5, 1.1]) X.line(G, px0 + sideP * 4, 14, px0 + sideP * 4 + Math.cos(a) * 10 * sideP, 14 + Math.sin(a) * 8, NA.tube);
            }
          }
          // Glowing neon-tube branch!
          yb = x => Math.round(26 + (x - n / 2) * slopeL * 0.5);
          BT = 3;
          for (let x = 0; x < n; x++) {
            const y0 = yb(x);
            blend(G, x, y0 - 2, NA.tube, 0.3); blend(G, x, y0 - 1, NA.tube, 0.6);
            put(G, x, y0, NA.tube); put(G, x, y0 + 1, hx('#ffffff')); put(G, x, y0 + 2, NA.tube);
            blend(G, x, y0 + 3, NA.tube, 0.5);
          }
          const mkNeon = (cMain, cWing, cCap) => ({
            back: [hx('#120a2c'), mix(hx('#120a2c'), cMain, 0.35), mix(hx('#120a2c'), cMain, 0.7), cMain, hx('#ffffff')],
            front: null, w: [cWing, cMain, hx('#1c1044')], tail: [hx('#180c38'), cMain, cWing],
            cap: cCap, face: [cMain, hx('#ffffff')], beak: [NA.p3, hx('#180c34')], neon: cMain,
          });
          const NP = [mkNeon(NA.p1, NA.p2, NA.p3), mkNeon(NA.p2, NA.p3, NA.p1), mkNeon(NA.p3, NA.p1, NA.p2)];
          const roles = lCount === 3 ? LR.shuffle(['nut', 'hang', 'preen']) : LR.shuffle(['nut', 'hang']);
          birds = roles.map((role, k) => ({ role, x: Math.round((k + 0.5) * n / lCount), kind: 'Neon', f: k === 0 ? 1 : -1, ph: LR.range(0, 20), P: NP[k % NP.length] }));
        }
      }

      const GREY = ramp('#3a3a40 #6a6a70');
      const S = 1.18;

      function parrot(Lr, x, y, f, Pp, st, flipY = 1) {
        const BK = Pp.back, FR = Pp.front || Pp.back;
        const tone = (TT, nx, ny) => {
          const l = nx * lx * 0.55 - ny * 0.7 * flipY;
          return l > 0.65 ? TT[4] : l > 0.2 ? TT[3] : l > -0.35 ? TT[2] : TT[1];
        };
        const px = v => x + f * v * S, py = v => y + v * S;
        // Long tapering tail
        for (let q = 0; q < 15; q++) {
          const w = q < 5 ? 3 : q < 10 ? 2 : 1, cy = y + q;
          for (let k = 0; k < w; k++) put(Lr, Math.round(x - f * (1.8 + q * 0.24)) - f * (k - (w >> 1)), cy, q > 11 ? Pp.tail[2] : k === 0 ? Pp.tail[1] : Pp.tail[0]);
        }
        // Body
        K.ell(Lr, px(-0.5), py(-6), 4.2 * S, 6.2 * S, (xx, yy, nx, ny) => (nx * f > 0.1 ? tone(FR, nx, ny) : tone(BK, nx, ny)));
        // Wing folded or raised in flap
        if (st.flap === 0) {
          K.ell(Lr, px(-1.6), py(-5.2), 3.1 * S, 5.2 * S, (xx, yy, nx, ny) => (ny < -0.4 ? Pp.w[0] : ny < 0.25 ? Pp.w[1] : Pp.w[2]));
          K.thick(Lr, px(-2.5), py(-1), px(-3.6), py(3.2), 2, Pp.w[2]);
          X.line(Lr, px(-0.4), py(-9), px(-0.4), py(-2), mix(Pp.w[0], hx('#ffffff'), 0.15));
        } else {
          const up = st.flap === 1;
          const pts = (up ? [-0.5, -9, -2, -19, -8, -17, -4, -6] : [-0.5, -9, -11, -10, -9, -5, -3, -4]).map((v, i) => (i & 1 ? py(v) : px(v)));
          X.poly(Lr, pts, (xx, yy) => { const dd = Math.hypot(xx - px(-0.5), yy - py(-9)) / S; return dd < 3.5 ? Pp.w[0] : dd < 6.5 ? Pp.w[1] : Pp.w[2]; });
        }
        // Head
        const hf = st.preen ? -f : f;
        const hxc = px(st.preen ? -1.4 : 0.8) + st.hdx * f, hyc = py(st.preen ? -8.6 : -12.2) + st.hdy;
        // Cockatoo crest plumes!
        if (Pp.crest) {
          for (let q = 0; q < 4; q++) put(Lr, Math.round(hxc - hf * (1 + q)), Math.round(hyc - 4 - (q < 2 ? 1 : 0) - (st.flap ? 1 : 0)), Pp.crest);
        }
        K.ell(Lr, hxc, hyc, 3.6 * S, 3.5 * S, (xx, yy, nx, ny) => (Pp.cap && ny < -0.45 && nx * hf > -0.5 ? Pp.cap : tone(BK, nx, ny)));
        const ex = Math.round(hxc + hf * 1.5), ey = Math.round(hyc - 0.6);
        K.ell(Lr, hxc + hf * 1.7, hyc + 0.2, 2.2, 2, (xx, yy, nx, ny) => (ny > 0.3 ? Pp.face[0] : Pp.face[1]));
        put(Lr, ex, ey, hx('#141014')); put(Lr, ex, ey - 1, Pp.face[1]);
        // Hooked beak
        const bxc = Math.round(hxc + hf * 3.4), byc = Math.round(hyc - 1);
        for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1], [2, 1], [2, 2], [0, -1]]) put(Lr, bxc + hf * dx, byc + dy, Pp.beak[0]);
        put(Lr, bxc + hf, byc, mix(Pp.beak[0], hx('#ffffff'), 0.35));
        const lo = st.open ? 1 : 0;
        put(Lr, bxc, byc + 2 + lo, Pp.beak[1]); put(Lr, bxc + hf, byc + 2 + lo, Pp.beak[1]);
        if (lo) put(Lr, bxc, byc + 2, hx('#84202a'));
        // Feet & held treat
        put(Lr, x, y, GREY[1]); put(Lr, x + f, y, GREY[0]); put(Lr, x - f, y, GREY[1]);
        if (st.nut) {
          const nx0 = Math.round(px(3.2)), ny0 = Math.round(py(-7.5) + st.nut);
          put(Lr, nx0, ny0 + 3, GREY[1]); put(Lr, nx0 - f, ny0 + 4, GREY[1]);
          K.ell(Lr, nx0 + 0.5, ny0 + 1.5, 2.0, 2.0, (xx, yy, nx, ny) => (nx < 0 && ny < 0 ? TREAT_PAL[2] : ny > 0.2 ? TREAT_PAL[0] : TREAT_PAL[1]));
        }
        return [bxc + hf * 3, byc + 1, hf];
      }

      // Squawk marks & floating musical eighth-note
      const marks = (bx, by, hf, sy, u) => {
        for (const a of [-0.75, 0, 0.75]) {
          const ca = Math.cos(a) * hf, sa = Math.sin(a) * sy;
          for (let q = 1; q < 4; q++) put(g, Math.round(bx + ca * (1 + q)), Math.round(by + sa * (1 + q) * 1.2 - sy), noteCol);
        }
        // Little rising music note
        const nx0 = Math.round(bx + hf * (4 + u * 4)), ny0 = Math.round(by - sy * (3 + u * 5));
        put(g, nx0, ny0, noteCol); put(g, nx0 + 1, ny0, noteCol);
        put(g, nx0 + 1, ny0 - 1, noteCol); put(g, nx0 + 1, ny0 - 2, noteCol); put(g, nx0 + 2, ny0 - 2, noteCol);
      };

      // Interactive state (deterministic, never touches R!)
      const taps = []; // { t0, x0, y0, id, nearIdx }
      let tapId = 0;

      return (t, dt) => {
        for (const tp of g.input.taps()) {
          tapId++;
          const tx = tp.x * n, ty = tp.y * n;
          let nearIdx = 0, bestD = 1e9;
          for (let i = 0; i < birds.length; i++) {
            const dist = Math.abs(tx - birds[i].x);
            if (dist < bestD) { bestD = dist; nearIdx = i; }
          }
          taps.push({ t0: t, x0: tx, y0: ty, id: tapId, nearIdx });
          if (taps.length > 5) taps.shift();
        }
        const holding = g.input.down && g.input.inside;
        const mx = g.input.x * n, my = g.input.y * n;

        d.set(bg);

        // Comet Plume animated comet-tail stardust stream & twinkling coma
        if (leg && leg.id === 0) {
          const { CM, hxC, hyC, cDir, sparks } = legStyle;
          const pulse = 0.5 + 0.5 * Math.sin(t * 5);
          if (pulse > 0.45) spark(g, hxC, hyC, hx('#ffffff'), CM.ion[3], true);
          for (const [u0, oy, sp, col] of sparks) {
            const u = fr(u0 + t * sp * (holding ? 1.8 : 1));
            const sx = hxC - cDir * u * 44;
            const sy = hyC + u * 16 + u * u * 6 + oy * (0.4 + u * 1.4);
            put(g, sx, sy, col);
            if (u < 0.35) blend(g, sx + cDir, sy, hx('#ffffff'), 0.5);
          }
        }
        // Helio-Spire animated floating solar sails / prism kites / turbines + teal energy rail pulse
        if (leg && leg.id === 1) {
          const { SP, sails, saiK } = legStyle;
          for (let k = 0; k < sails.length; k++) {
            const [sx0, sy0, ssp, sph] = sails[k];
            const sx = ((sx0 + t * ssp * (holding ? 1.7 : 1)) % (n + 10) + (n + 10)) % (n + 10) - 5;
            const sy = sy0 + Math.sin(t * 1.6 + sph) * 1.6;
            const rx = Math.round(sx), ry = Math.round(sy);
            if (saiK === 'Gold Sails') {
              // Sweeping golden solar-sail wing craft
              put(g, rx, ry - 2, SP.gold[3]); rect(g, rx - 1, ry - 1, 3, 1, SP.gold[2]);
              rect(g, rx - 3, ry, 7, 1, SP.gold[2]); put(g, rx, ry, hx('#ffffff'));
              put(g, rx - 2, ry + 1, SP.gold[1]); put(g, rx, ry + 1, SP.glass[2]); put(g, rx + 2, ry + 1, SP.gold[1]);
            } else if (saiK === 'Prism Kites') {
              // Sleek floating white-alloy & glowing teal solar sail kite
              put(g, rx, ry - 2, SP.cer[4]);
              put(g, rx - 2, ry - 1, SP.cer[3]); put(g, rx - 1, ry - 1, SP.glass[3]); put(g, rx, ry - 1, hx('#ffffff')); put(g, rx + 1, ry - 1, SP.glass[3]); put(g, rx + 2, ry - 1, SP.cer[3]);
              put(g, rx - 1, ry, SP.glass[2]); put(g, rx, ry, SP.gold[2]); put(g, rx + 1, ry, SP.glass[2]);
              put(g, rx, ry + 1, SP.glass[1]);
              blend(g, rx - Math.sign(ssp) * 3, ry, SP.glass[3], 0.55);
            } else {
              // Spinning aerial micro-turbine
              const a = t * 6 + sph;
              put(g, rx, ry, SP.glass[3]);
              for (let b = 0; b < 3; b++) {
                const ba = a + b * TAU / 3;
                put(g, rx + Math.round(Math.cos(ba) * 2), ry + Math.round(Math.sin(ba) * 2), SP.cer[4]);
              }
            }
          }
          // Glowing teal energy pulse travelling smoothly along the solarpunk perch rail
          const px = Math.round(fr(t * 0.42) * n), py = yb(px) + 2;
          put(g, px, py, hx('#ffffff')); blend(g, px - 1, py, SP.glass[3], 0.75); blend(g, px + 1, py, SP.glass[3], 0.75);
        }
        // Neon Arcade animated effects (equalizer bars / star grid / lightning)
        if (leg && leg.id === 2) {
          if (legStyle.pulK === 'Equalizer Bars') {
            for (let k = 0; k < 10; k++) {
              const h = 2 + Math.round((0.5 + 0.5 * Math.sin(t * 7 + k * 1.1)) * (holding ? 8 : 5));
              for (let q = 0; q < h; q++) rect(g, 2 + k * 5, n - 1 - q, 3, 1, q > 4 ? hx('#ffe448') : q > 2 ? hx('#ff48b8') : hx('#48f4ff'));
            }
          } else if (legStyle.pulK === 'Star Grid') {
            for (let k = 0; k < 12; k++) {
              const sx = K.hash(k, 1, seed) * n, sy = K.hash(k, 2, seed) * 20;
              if (Math.sin(t * 4 + k) > 0.3) put(g, sx, sy, hx('#ffffff'));
            }
          } else if (legStyle.pulK === 'Lightning Arcs' && fr(t / 2.4) < 0.25) {
            const lx0 = 8 + (Math.floor(t) % 3) * 16;
            X.line(g, lx0, 0, lx0 + 4, 8, hx('#b8f4ff')); X.line(g, lx0 + 4, 8, lx0 - 2, 16, hx('#ffffff'));
          }
        }
        // Dusk fireflies / Lacquer gold dust glints
        for (const [fx0, fy0, fph, fsp] of duskFlies) {
          const x = fx0 + Math.sin(t * fsp + fph) * 3, y = fy0 + Math.sin(t * fsp * 1.3 + fph) * 2;
          const on = 0.5 + 0.5 * Math.sin(t * 2.5 + fph);
          if (on > 0.4) put(g, x, y, leg ? hx('#fff4b4') : hx('#f4f088'));
        }

        const latestTap = taps.length ? taps[taps.length - 1] : null;
        for (let bi = 0; bi < birds.length; bi++) {
          const b = birds[bi];
          const y = yb(b.x), u = t + b.ph;
          const st = { hdx: 0, hdy: 0, preen: false, nut: 0, flap: 0, open: false };
          const burst = fr(u / 7);
          if (burst > 0.7) st.hdy = Math.round(Math.sin(u * 7) * 1.2);
          if (b.role === 'preen') { st.preen = fr(u / 9) < 0.6; if (st.preen) { st.hdy += Math.round(Math.sin(u * 5)); st.hdx = Math.round(Math.sin(u * 3.1)) * 0.6; } }
          if (b.role === 'nut') { const q = fr(u / 1.6); st.nut = q < 0.3 ? 1 : 0; st.hdy = q < 0.3 ? 2 : 1; st.hdx = q < 0.3 ? 0.5 : 0; st.open = q > 0.15 && q < 0.3; }

          // Face pointer & dance bob when holding/dragging!
          let bf = b.f;
          if (holding) {
            st.preen = false;
            bf = mx >= b.x ? 1 : -1;
            st.hdy = Math.round(Math.sin(t * 10 + bi * 0.9) * 1.6 + (my - y) * 0.08);
            st.flap = (Math.floor(t * 8 + bi) & 3) === 0 ? 1 : 0;
            st.open = (Math.floor(t * 6 + bi) & 3) === 0;
          }

          // Tap squawk ripple: tapped bird reacts immediately, neighbors join 0.12s later!
          let flapF = 0, tapU = -1;
          if (latestTap) {
            const delay = Math.abs(bi - latestTap.nearIdx) * 0.12;
            const tu = t - latestTap.t0 - delay;
            if (tu >= 0 && tu < 1.8) {
              tapU = tu;
              st.preen = false;
              bf = latestTap.x0 >= b.x ? 1 : -1;
              st.flap = (Math.floor(tu * 8) & 1) ? 1 : 2;
              st.open = tu < 1.2 && (Math.floor(tu * 6) & 1) === 0;
              st.hdy = -1;
              flapF = 1;
            }
          }

          const birdInk = b.P.neon ? b.P.neon : ink;
          if (b.role === 'hang') {
            const sway = Math.sin(t * (holding ? 3.8 : 1.4) + b.ph) * (holding ? 3.5 : 1.6) + (holding ? (g.input.x - 0.5) * 4 : 0);
            const A = 2 * y + BT - 1;
            const bk = parrot(L2, b.x, y, bf, b.P, st, -1); // flipY=-1 fixes upside-down lighting!
            for (let yy = 0; yy < n; yy++) for (let xx = 0; xx < n; xx++) {
              const i = yy * n + xx, c = L2.d[i]; if (!c) continue; L2.d[i] = 0;
              const y2 = A - yy, x2 = xx + Math.round(sway * (y2 - A) / 14);
              if (y2 >= 0 && y2 < n && x2 >= 0 && x2 < n) L.d[y2 * n + x2] = c;
            }
            K.commit(g, L, birdInk);
            if (flapF && tapU < 1.3) marks(bk[0], A - bk[1], bk[2], -1, tapU);
          } else {
            const bk = parrot(L, b.x, y, bf, b.P, st, 1);
            K.commit(g, L, birdInk);
            if (flapF && tapU < 1.3) marks(bk[0], bk[1], bk[2], 1, tapU);
          }
          // Falling nut/fruit crumbs
          if (b.role === 'nut') for (let k = 0; k < 2; k++) {
            const q = fr((u + k * 1.3) / 2.6);
            if (q < 0.5) { const sx = Math.round(b.x + 3 * bf + k), sy = Math.round(y - 4 + q * 2 * (n - y + 4)); put(g, sx, sy, TREAT_PAL[2]); put(g, sx + 1, sy, TREAT_PAL[1]); }
          }
        }

        // Tossed fruit treat & fluttering colourful feathers on tap!
        for (const tp of taps) {
          const u = t - tp.t0;
          if (u < 0 || u > 2.4) continue;
          const nb = birds[tp.nearIdx] || birds[0];
          const ny = yb(nb.x);
          // Bouncing fruit treat at tap point
          if (u < 0.9) {
            const p = ease(u / 0.9);
            const fx = tp.x0 + (nb.x - tp.x0) * p * 0.5, fy = tp.y0 - Math.sin(Math.PI * p) * 6 + p * 8;
            K.ell(g, fx, fy, 1.8, 1.8, TREAT_PAL[2]);
            put(g, Math.round(fx), Math.round(fy) - 1, TREAT_PAL[1]);
          }
          // Fluttering feathers matching tapped parrot's plumage!
          const fcols = [nb.P.back[3], nb.P.w[0], nb.P.w[1], nb.P.tail[2]];
          for (let k = 0; k < 6; k++) {
            const h1 = K.hash(tp.id, k * 3, 55), h2 = K.hash(tp.id, k * 3 + 1, 55);
            const fx = nb.x + (h1 - 0.5) * 14 + Math.sin(u * 5 + k) * 3;
            const fy = ny - 8 + (h2 - 0.5) * 8 + u * 10 - Math.sin(Math.min(1, u * 2) * Math.PI) * 5;
            const fc = fcols[k % fcols.length];
            put(g, fx, fy, fc); put(g, fx + (Math.sin(u * 8 + k) > 0 ? 1 : -1), fy + 1, fc);
          }
        }

        // Held drag bright lure toy (bespoke per legendary!)
        if (holding) {
          const swing = Math.sin(t * 9) * 2;
          if (leg && leg.id === 0) {
            K.glow(g, mx, my, 4.5, legStyle.CM.ion[2], 3, 0.55);
            spark(g, mx, my, hx('#ffffff'), legStyle.CM.dust[3], true);
            for (let q = 1; q <= 4; q++) blend(g, mx - swing * q * 0.5, my + q * 1.2, legStyle.CM.dust[2], 0.75 - q * 0.15);
          } else if (leg && leg.id === 1) {
            K.glow(g, mx, my, 4, legStyle.SP.glass[2], 2, 0.45);
            put(g, mx, my - 1, legStyle.SP.gold[3]); put(g, mx - 1, my, legStyle.SP.cer[4]); put(g, mx, my, hx('#ffffff')); put(g, mx + 1, my, legStyle.SP.cer[4]); put(g, mx, my + 1, legStyle.SP.glass[2]);
          } else {
            X.line(g, mx, my, mx + swing, my + 4, hx('#fff4d0'));
            hibiscus(g, mx + swing, my + 4, [hx('#ff4878'), hx('#ffd848'), hx('#ffffff')], (Math.floor(t * 10) & 1));
          }
        }

        // Woodblock drifting blossom petals
        for (const [px0, py0, sp, ph, pc] of petals) {
          const x = (px0 + t * sp * 3 + Math.sin(t * 2 + ph) * 3) % n;
          const y = (py0 + t * sp * 5) % n;
          put(g, x, y, pc); put(g, x + 1, y, pc);
        }
        // Rare Find overlays on standard Parrots
        if (!leg && rf.tier === 1) {
          // Rare · Golden Mango dangling from the canopy bough with sparkling sun glint
          const mx0 = 7, my0 = yb(mx0) + BT + 3;
          X.line(g, mx0, yb(mx0) + BT - 1, mx0, my0 - 2, hx('#4a7c32'));
          put(g, mx0 + 1, my0 - 3, hx('#5ca842')); put(g, mx0 + 2, my0 - 3, hx('#3a7428'));
          K.ell(g, mx0, my0, 3.0, 3.6, ink);
          K.ell(g, mx0, my0, 2.2, 2.8, (x, y, nx, ny) => ny < -0.25 ? hx('#fff4a8') : nx > 0.25 ? hx('#e86c28') : hx('#ffd038'));
          if ((Math.floor(t * 5) % 4) === 0) { put(g, mx0 - 1, my0 - 2, hx('#ffffff')); put(g, mx0 + 2, my0, hx('#fff4b4')); }
        } else if (!leg && rf.tier === 2) {
          // Secret · Toucan Visitor perched on the far edge of the bough with iconic giant rainbow beak
          const tx0 = n - 7, ty0 = yb(tx0) - 2, bobT = Math.sin(t * 3.4) > 0.65 ? -1 : 0;
          rect(g, tx0 - 3, ty0 - 6 + bobT, 6, 7, ink);
          rect(g, tx0 - 2, ty0 - 5 + bobT, 4, 5, hx('#1c1e28')); // sleek black body
          rect(g, tx0 - 2, ty0 - 5 + bobT, 2, 3, hx('#ffe244')); // bright yellow bib
          put(g, tx0 - 2, ty0 - 5 + bobT, hx('#3498e8')); // blue eye ring
          put(g, tx0 - 2, ty0 - 5 + bobT, ink);
          // Giant colorful keel-billed beak sticking left toward the flock
          rect(g, tx0 - 7, ty0 - 6 + bobT, 5, 2, hx('#f8b628'));
          put(g, tx0 - 7, ty0 - 6 + bobT, hx('#e63834')); put(g, tx0 - 5, ty0 - 5 + bobT, hx('#44b85c'));
          rect(g, tx0 - 6, ty0 - 4 + bobT, 4, 1, hx('#e87824'));
          // Tail hanging down
          rect(g, tx0 + 1, ty0 + 1, 2, 4, hx('#1c1e28')); put(g, tx0 + 1, ty0 + 1, hx('#e83838'));
        }
      };
    },
  });
})();

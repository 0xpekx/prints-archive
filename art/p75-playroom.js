// Daily issue: from collections-replacements/lab/public/js/p75-playroom.js (server/tools/import-daily-issue.mjs), its counted pieces only
// Lab · Playroom: old-fashioned toys drawn close and big in chunky cells: a toy train going round its track on the
// rug, a dolls' house with its front open and its little rooms lit, a rocking horse in a sunny nursery. Each is always
// gently moving and answers both taps and drags. Uses the U.K4 kit from p31-cartography.
(function () {
  'use strict';
  const Math = window.Math;
  const P = window.Proto, U = P.U, X = U.X, K = U.K4;
  const add = def => P.addPixel(Object.assign({ set: 4, fam: 'Playroom' }, def));
  const T = (g, k, v) => (g.trait ? g.trait(k, v) : v);
  const { mixPk: mix, put, rect } = X;
  const TAU = Math.PI * 2, hx = K.hx, pal = K.pal;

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

  // Seeded choices; g.home keeps signature look while still consuming R cleanly.
  const choose = (g, R, home, opts) => { const v = wpick(R, opts); return g.home ? home : v; };
  const mixU = (seed, k) => { let h = Math.imul(seed ^ Math.imul(k, 0x9e3779b1), 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); h ^= h >>> 16; h = Math.imul(h ^ k, 0x27d4eb2f); h ^= h >>> 15; return (h >>> 0) / 4294967296; };
  const chooseU = (g, u, home, opts) => { if (g.home) return home; let sum = 0; for (const o of opts) sum += o[1]; let r = u * sum; for (const o of opts) { r -= o[1]; if (r < 0) return o[0]; } return opts[0][0]; };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const frac = v => v - Math.floor(v);
  const DARK_TINT = hx('#0c0a16');

  // K.commit limited to a box (x0..x1, y0..y1 inclusive), for small things drawn every frame
  function commitBox(g, L, ink, x0, y0, x1, y1) {
    const { n, d } = g, s = L.d;
    x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0)); x1 = Math.min(n - 1, Math.ceil(x1)); y1 = Math.min(n - 1, Math.ceil(y1));
    if (ink) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * n + x;
      if (s[i]) continue;
      if ((x > 0 && s[i - 1]) || (x < n - 1 && s[i + 1]) || (y > 0 && s[i - n]) || (y < n - 1 && s[i + n])) d[i] = ink;
    }
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const i = y * n + x; if (s[i]) { d[i] = s[i]; s[i] = 0; } }
  }
  // Additive light glow helper (clamped RGB, fast squared-distance reject)
  function addGlow(d, n, cx, cy, r, col, str) {
    const r0 = Math.max(0, Math.floor(cx - r)), r1 = Math.min(n - 1, Math.ceil(cx + r));
    const c0 = Math.max(0, Math.floor(cy - r)), c1 = Math.min(n - 1, Math.ceil(cy + r));
    const r2 = r * r, invR = 1 / r;
    const cr = (col & 255) * str, cg = ((col >> 8) & 255) * str, cb = ((col >> 16) & 255) * str;
    for (let y = c0; y <= c1; y++) {
      const dy = y + 0.5 - cy, dy2 = dy * dy, row = y * n;
      for (let x = r0; x <= r1; x++) {
        const dx = x + 0.5 - cx, d2 = dx * dx + dy2;
        if (d2 >= r2) continue;
        const a = 1 - Math.sqrt(d2) * invR;
        const i = row + x, p = d[i];
        const nr = Math.min(255, (p & 255) + cr * a) | 0;
        const ng = Math.min(255, ((p >> 8) & 255) + cg * a) | 0;
        const nb = Math.min(255, ((p >> 16) & 255) + cb * a) | 0;
        d[i] = (0xff000000 | (nb << 16) | (ng << 8) | nr) >>> 0;
      }
    }
  }
  function putSpark(g, x, y, c1, c2, big) {
    const ix = Math.round(x), iy = Math.round(y);
    put(g, ix, iy, c1);
    if (big) { put(g, ix - 1, iy, c2); put(g, ix + 1, iy, c2); put(g, ix, iy - 1, c2); put(g, ix, iy + 1, c2); }
  }

  // =================================================================================================
  // 1. TOY TRAIN
  // =================================================================================================
  const TT_PAINT = {
    Red: pal('#3a0c16 #7a1424 #b8352d #d9744f #f2b48c'),
    Green: pal('#0c2a1e #12523a #2a8048 #74aa66 #b8d69e'),
    Blue: pal('#16203f #244084 #3569b0 #6499cc #a4cbe6'),
    Yellow: pal('#4a2a08 #8a560a #cf961c #eec45a #fae3a0'),
    Plum: pal('#2a1030 #55204e #86386f #b06a8c #d8a6b8'),
    Teal: pal('#0c2a2c #145250 #23807a #61aaa0 #a6d2c6'),
  };
  const TT_WHEEL = pal('#3a0a12 #8a1620 #d0302a #f0644a #ffb48a');
  const TT_BEECH = pal('#4a3a26 #85694a #b8966a #dcbf94 #f6e2c0');
  const TT_DARKWOOD = pal('#1c0e0c #3a1c16 #5c2e22 #84503a #a87a5a');
  const TT_TIN = pal('#14161e #262a36 #3c4252 #6a7282 #a8b0bc');
  const TT_BLACK = pal('#121018 #1e1c26 #302e3a #4c4a58 #74727e');
  const TT_SMOKE = pal('#8a8c9a #a8acba #c8ccd8 #e4e6ee #f8f6f0');
  const TT_FLOOR = pal('#3a1c0e #623414 #8c5422 #ae7a40 #cca068');
  const TT_RUG = {
    Blue: [pal('#141a30 #22355e #335888 #5a80a8 #8eaac4'), pal('#30252e #4e3a48 #6e5462 #907680 #b49ea4'), pal('#38131e #6e232e #9c433f #b87362 #cfa38f')],
    Red: [pal('#30101a #5c1e28 #88363a #a86058 #c89484'), pal('#3a2a06 #6a4e10 #9a742a #b89458 #d4b88c'), pal('#1c2236 #2e3c5c #4a5a7a #70809a #9eaabc')],
    Green: [pal('#0a2420 #143e32 #265e46 #4e8064 #84a890'), pal('#3a2a06 #6a4e10 #9a742a #b89458 #d4b88c'), pal('#38131e #6e232e #9c433f #b87362 #cfa38f')],
    Ochre: [pal('#3a2a06 #6a4e10 #9a742a #b89458 #d4b88c'), pal('#2c1a14 #54302a #7c4a3c #a07060 #c4a090'), pal('#1b2037 #2c3f6b #3f6595 #648caf #93b3c7')],
  };
  const TT_BOOK = {
    Green: pal('#0c2a1e #164a30 #2a6a40 #5a9060 #9cc090'),
    Red: pal('#300c12 #5e1a20 #8e2c2c #b85a48 #dc9a80'),
    Blue: pal('#121c38 #1e3466 #2e5294 #5a80b8 #98b4d8'),
    Mustard: pal('#3a2808 #6a4a10 #a07a1c #c8a248 #e6cc88'),
  };
  const TT_LIGHT = {
    Morning: { key: hx('#fff0cc'), amb: hx('#2a2440'), sink: 0.06, pool: 0.32 },
    'Golden Hour': { key: hx('#ffbe66'), amb: hx('#3a2038'), sink: 0.14, pool: 0.38 },
    Lamplight: { key: hx('#ffc070'), amb: hx('#181832'), sink: 0.34, pool: 0.34, lamp: true },
    'Snowy Day': { key: hx('#dcecff'), amb: hx('#24324c'), sink: 0.18, pool: 0.18, snow: true },
  };

  add({
    name: 'Toy Train', countTraits: ["Engine","Light","Make","Rare Find"], seed: 0, sizes: [50], fps: 12,
    interactive: 'Tap for a brass whistle, steam rings & signal flash; hold or drag to run the throttle and steer sparks.',
    recipe: 'A chunky toy steam train rolls round its oval track on the playroom floor, puffing cotton-wool smoke past a wooden station, toy trees and a picture-book tunnel, block bridge or circus tent. Standard prints vary the engine, layout, consist, light and make; rare editions turn the railway into a Starlight Express, a futuristic Starport Maglev or an electric Arc-Grid Runner. Tap to blow the whistle or drag to drive the throttle.',
    make(R, U, g) {
      const leg = legOf(g, 'Toy Train', ['Starlight Express', 'Starport Maglev', 'Arc-Grid Runner']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');

      const { n, d } = g, seed = R.int(1, 99999);
      const engK = chooseU(g, mixU(seed, 11), 'Red', [['Red', 30], ['Green', 25], ['Blue', 20], ['Yellow', 12], ['Plum', 8], ['Teal', 5]]);
      const lightK = chooseU(g, mixU(seed, 21), 'Morning', [['Morning', 35], ['Golden Hour', 28], ['Lamplight', 22], ['Snowy Day', 15]]);
      const rugK = chooseU(g, mixU(seed, 31), 'Blue', [['Blue', 32], ['Red', 28], ['Green', 22], ['Ochre', 18]]);
      const layoutK = chooseU(g, mixU(seed, 41), 'Book Tunnel', [['Book Tunnel', 45], ['Block Bridge', 27], ['Pine Village', 18], ['Circus Tent', 10]]);
      const loadK = choose(g, R, 'Mixed', [['Mixed', 40], ['Express', 25], ['Freight', 25], ['Timber', 10]]);
      const makeK = choose(g, R, 'Wooden', [['Wooden', 55], ['Tinplate', 30], ['Clockwork', 15]]);
      const bookChoices = Object.keys(TT_BOOK).filter(bk => bk !== rugK);
      const bookK = g.home ? 'Green' : bookChoices[R.int(0, bookChoices.length - 1)];

      const Rr = g.home ? 12 : R.int(11, 13);
      const Ls = g.home ? 8 : R.int(6, 20 - Rr);
      const flip = g.home ? 1 : R.sign();
      const cx = 25 + flip * (g.home ? 1 : R.int(0, 1)), cy = g.home ? 31 : R.int(30, 32);
      const rugShape = g.home ? 'oval' : wpick(R, [['oval', 55], ['round', 25], ['bare', 20]]);
      const stX = g.home ? -Ls - 1 : R.range(-Ls - 2, -Ls + 3), stZ = -Rr - 7.5;
      const paints = Object.keys(TT_PAINT).filter(q => q !== engK);
      const roofK = paints[R.int(0, paints.length - 1)];
      const bord = g.home ? 1 : R.int(1, 2);
      const poolX0 = g.home ? -14 : R.range(-18, -6), poolW = g.home ? 26 : R.range(20, 30);
      const nCar = g.home ? 2 : R.int(2, 3);
      const cpal = R.shuffle(paints.slice());
      const stdKinds = [], stdCargos = [], stdCubes = [];
      for (let i = 0; i < nCar; i++) {
        stdKinds.push(loadK === 'Express' ? 'coach' : loadK === 'Freight' ? (R.bool(0.5) ? 'wagon' : 'tank') : loadK === 'Timber' ? 'timber' : (g.home ? ['coach', 'wagon'][i] : R.pick(['coach', 'wagon', 'tank'])));
        stdCargos.push([R.pick(paints), R.pick(paints), R.pick(paints)]);
        stdCubes.push(R.int(2, 3));
      }
      const s0Shift = g.home ? 0 : R.range(0, 9);

      // Legendary sub-traits (rolled exclusively from leg.R)
      let legMode = -1, lA = '', lB = '', lC = '', lSeed = 0;
      if (leg) {
        legMode = leg.id;
        lSeed = leg.R.int(1, 99999);
        if (legMode === 0) {
          lA = wpick(leg.R, [['Aurora', 40], ['Rose Gold', 35], ['Cobalt', 25]]);
          lB = wpick(leg.R, [['Crescent Moon', 40], ['Ringed Planet', 35], ['Twin Moons', 25]]);
          lC = wpick(leg.R, [['Comet Dust', 40], ['Starlight', 35], ['Solar Flare', 25]]);
          T(g, 'Nebula', lA); T(g, 'Sky', lB); T(g, 'Trail', lC); T(g, 'Train', loadK);
        } else if (legMode === 1) {
          lA = wpick(leg.R, [['Terra Blue', 38], ['Amber Saturn', 34], ['Crimson Mars', 28]]);
          lB = wpick(leg.R, [['Titanium White', 38], ['Stealth Carbon', 34], ['Chrome Alloy', 28]]);
          lC = wpick(leg.R, [['Cyan Plasma', 38], ['Solar Amber', 34], ['Ion Violet', 28]]);
          T(g, 'Planet', lA); T(g, 'Hull', lB); T(g, 'Maglev', lC); T(g, 'Train', loadK);
        } else {
          lA = wpick(leg.R, [['Cyan Violet', 38], ['Magenta Surge', 34], ['Amber Overclock', 28]]);
          lB = wpick(leg.R, [['Horizon Grid', 38], ['Circuit Matrix', 34], ['Hex Conduit', 28]]);
          lC = wpick(leg.R, [['Twin Coils', 38], ['Core Singularity', 34], ['Arc Storm', 28]]);
          T(g, 'Grid', lA); T(g, 'Topology', lB); T(g, 'Discharge', lC); T(g, 'Train', loadK);
        }
      }
      const rf = leg ? { tier: 0, label: 'None', R: null } : rareOf(g, 'Toy Train', 'Brass Bell', 'Tin Duck');
      if (!leg) {
        T(g, 'Engine', engK); T(g, 'Layout', layoutK); T(g, 'Train', loadK); T(g, 'Light', lightK); T(g, 'Make', makeK);
        T(g, 'Rare Find', rf.label);
      }

      const Lt = TT_LIGHT[lightK], tin = makeK === 'Tinplate', clockwork = makeK === 'Clockwork';
      const sink = c => mix(mix(c, Lt.key, 0.06), Lt.amb, Lt.sink), sinkR = r => r.map(sink);
      const sinkE = r => r.map(c => mix(mix(c, Lt.key, 0.08), Lt.amb, Lt.sink * 0.3));

      // Palette overrides per legendary mode (zero #000000, zero #1afe49)
      let ink, shc, ENG, BLK, RW, BR, CH, SM, win, cpl, inner, RTOP, SLP, WALL, ROOF, BEECH, BK, PAGE;
      const NEB_PAL = {
        Aurora: { bg0: hx('#06091a'), bg1: hx('#10183a'), neb0: hx('#1a3b58'), neb1: hx('#367c8a'), eng: pal('#142a48 #265488 #4488cc #7cc4f0 #d4f4ff'), star: hx('#b8f4ff'), rail: hx('#78e0f8'), acc: hx('#ffd87a') },
        'Rose Gold': { bg0: hx('#0c0718'), bg1: hx('#1c102e'), neb0: hx('#461a3c'), neb1: hx('#9a4262'), eng: pal('#3c1428 #7a2644 #bc4868 #ea8696 #ffd6cc'), star: hx('#ffe2b8'), rail: hx('#f4b488'), acc: hx('#ffe48a') },
        Cobalt: { bg0: hx('#05081c'), bg1: hx('#0d1640'), neb0: hx('#1e2e6e'), neb1: hx('#4a6cc4'), eng: pal('#182452 #2e489a #4c78d8 #88b4f4 #dceeff'), star: hx('#d6eeff'), rail: hx('#a4d0ff'), acc: hx('#ffd478') },
      };
      const SM_PLANET = {
        'Terra Blue': { p0: hx('#0e2d62'), p1: hx('#1e64b4'), p2: hx('#5cb0e8'), cloud: hx('#e2f4ff'), rim: hx('#76e8ff'), tint: hx('#1a3858') },
        'Amber Saturn': { p0: hx('#583014'), p1: hx('#a46628'), p2: hx('#dfb05e'), cloud: hx('#f6e0aa'), rim: hx('#ffe498'), tint: hx('#3e2c18'), ring: hx('#f4e2b8') },
        'Crimson Mars': { p0: hx('#481414'), p1: hx('#983224'), p2: hx('#d86644'), cloud: hx('#f2a67a'), rim: hx('#ff9a6c'), tint: hx('#3a1c1e'), moons: true },
      };
      const SM_HULL = {
        'Titanium White': pal('#343e52 #66748c #a6b6cc #dce6f4 #f8fbff'),
        'Stealth Carbon': pal('#141826 #242d42 #3e4c68 #6a80a4 #b4c8e2'),
        'Chrome Alloy': pal('#202838 #485872 #849ab8 #c6d8ee #f6fbff'),
      };
      const SM_MAG = {
        'Cyan Plasma': { main: hx('#30e4ff'), hi: hx('#d6fcff'), mid: hx('#1488b8'), dim: hx('#0e324c'), ramp: pal('#0e324c #1488b8 #30e4ff #98f4ff #e6feff') },
        'Solar Amber': { main: hx('#ffa42c'), hi: hx('#fff0b2'), mid: hx('#c45e14'), dim: hx('#4c200c'), ramp: pal('#4c200c #c45e14 #ffa42c #ffd478 #fff6d0') },
        'Ion Violet': { main: hx('#be62ff'), hi: hx('#f0d4ff'), mid: hx('#7a28c8'), dim: hx('#2e1050'), ramp: pal('#2e1050 #7a28c8 #be62ff #dea8ff #f8e8ff') },
      };
      const AG_PAL = {
        'Cyan Violet': { bg0: hx('#050716'), bg1: hx('#0e0c2a'), grid: hx('#163864'), grid2: hx('#2a1858'), neon: hx('#36ecff'), hi: hx('#dcfeff'), mid: hx('#1484b4'), arc: hx('#c85cff'), arcHi: hx('#f4d2ff'), ramp: pal('#0e2844 #166e9e #36ecff #9af8ff #e8ffff'), accRamp: pal('#281048 #6c24a8 #c85cff #e8a8ff #faf0ff') },
        'Magenta Surge': { bg0: hx('#0a0516'), bg1: hx('#1c0c2c'), grid: hx('#46144c'), grid2: hx('#123656'), neon: hx('#ff3eb8'), hi: hx('#ffd8f2'), mid: hx('#a81e78'), arc: hx('#38f0ff'), arcHi: hx('#dcfeff'), ramp: pal('#3c0c32 #9c1e72 #ff3eb8 #ff98dc #ffe8f6'), accRamp: pal('#0c2c46 #167a9e #38f0ff #9ef8ff #e8ffff') },
        'Amber Overclock': { bg0: hx('#0c0712'), bg1: hx('#1c1022'), grid: hx('#442212'), grid2: hx('#123654'), neon: hx('#ffa226'), hi: hx('#fff0b6'), mid: hx('#b85c10'), arc: hx('#44ecff'), arcHi: hx('#e0feff'), ramp: pal('#3e1c0a #a45210 #ffa226 #ffd67c #fff8d6'), accRamp: pal('#0c2a44 #16769c #44ecff #a4f6ff #ecffff') },
      };

      if (legMode === 0) {
        const NP = NEB_PAL[lA];
        ink = hx('#070918'); shc = hx('#070918');
        ENG = NP.eng; BLK = pal('#10162c #1e2a4e #364a7c #6482b8 #a8c6ec');
        RW = pal('#3a2408 #7a4e10 #c48824 #f2c45a #fff0a8'); BR = RW;
        CH = BLK; SM = pal('#3a5488 #6488c4 #94bcf0 #c8e4ff #f6fbff');
        win = hx('#ffe89a'); cpl = NP.acc; inner = pal('#060816 #0e142c #182246 #28386a #425a94');
        RTOP = NP.rail; SLP = mix(NP.rail, NP.bg1, 0.55);
        WALL = BLK; ROOF = ENG; BEECH = BLK; BK = ENG; PAGE = SM;
      } else if (legMode === 1) {
        const MH = SM_HULL[lB], MM = SM_MAG[lC];
        ink = hx('#070c18'); shc = hx('#0a1020');
        ENG = MH; BLK = pal('#141a28 #242e44 #3c4a66 #687c9e #a8bed8');
        RW = MM.ramp; BR = MM.ramp; CH = BLK;
        SM = MM.ramp; win = MM.hi; cpl = MM.main;
        inner = pal('#060916 #0e1528 #1a2440 #2a3a5c #465c84');
        RTOP = MM.hi; SLP = pal('#1c2436 #323e56 #526482 #8296b4 #c2d4ea')[2];
        WALL = MH; ROOF = BLK; BEECH = BLK; BK = MH; PAGE = MM.ramp;
      } else if (legMode === 2) {
        const AG = AG_PAL[lA];
        ink = mix(AG.neon, AG.mid, 0.25); shc = AG.bg0;
        ENG = pal('#0b0e22 #161c3c #263060 #445896 #7ca0dc');
        BLK = pal('#080a18 #121630 #1e264c #324074 #546ca8');
        RW = AG.ramp; BR = AG.accRamp; CH = BLK; SM = AG.ramp;
        win = AG.hi; cpl = AG.arc; inner = pal('#050614 #0b0d24 #14183a #222a5a #384682');
        RTOP = AG.hi; SLP = mix(AG.mid, AG.bg0, 0.5);
        WALL = BLK; ROOF = AG.accRamp; BEECH = BLK; BK = BLK; PAGE = AG.ramp;
      } else {
        ink = mix(Lt.amb, DARK_TINT, 0.55); shc = mix(Lt.amb, DARK_TINT, 0.35);
        ENG = sinkE(TT_PAINT[engK]); BLK = sinkR(TT_BLACK); RW = sinkE(TT_WHEEL); BR = sinkE(TT_PAINT.Yellow);
        CH = tin ? sinkR(TT_TIN) : sinkR(TT_BEECH);
        SM = sinkR(TT_SMOKE).map(c => mix(c, Lt.key, 0.1));
        win = lightK === 'Lamplight' ? hx('#ffd67a') : mix(Lt.amb, hx('#5a6a8a'), 0.5);
        cpl = tin || clockwork ? BR[3] : BLK[4];
        inner = sinkR(pal('#140c10 #24161a #3a2620 #5a3e30 #7a5a44'));
        RTOP = sinkR(TT_TIN)[4]; SLP = tin ? sinkR(TT_TIN)[2] : sinkR(TT_DARKWOOD)[4];
        WALL = sinkR(pal('#5a4a3a #8a765a #c8b490 #e8dcc0 #fbf2dc'));
        ROOF = sinkR(TT_PAINT[roofK]); BEECH = sinkR(TT_BEECH);
        BK = sinkR(TT_BOOK[bookK]); PAGE = sinkR(pal('#7a7468 #a8a090 #d0c8b4 #ece4d0 #fff8ea'));
      }

      const k = 0.72, S = 1, ts = 0.9;
      const Ltot = 4 * Ls + TAU * Rr;
      function track(s) {
        s = ((s % Ltot) + Ltot) % Ltot;
        if (s < 2 * Ls) return [-Ls + s, Rr, 1, 0];
        s -= 2 * Ls;
        if (s < Math.PI * Rr) { const a = s / Rr; return [Ls + Rr * Math.sin(a), Rr * Math.cos(a), Math.cos(a), -Math.sin(a)]; }
        s -= Math.PI * Rr;
        if (s < 2 * Ls) return [Ls - s, -Rr, -1, 0];
        s -= 2 * Ls;
        const a = Math.PI + s / Rr; return [-Ls + Rr * Math.sin(a), Rr * Math.cos(a), Math.cos(a), -Math.sin(a)];
      }
      const fx = X => flip > 0 ? X : -X;
      const prj = (X, Y, Z) => [cx + S * fx(X), cy + S * (Z * k - Y)];
      const Ld = [-0.55 * flip, 0.75, 0.4];
      const bX = Ls + Rr, bW = 5.5, bH = 9.5, bZ = 4.5;

      // ---- Static background precomputation ----
      const bg = new Uint32Array(n * n), B = { n, d: bg };
      const X_line = (tgt, a, b, c) => X.line(tgt, Math.floor(a[0]), Math.floor(a[1]), Math.floor(b[0]), Math.floor(b[1]), c);

      // Stars list for Starlight Express (animated twinkle in frame loop)
      const legStars = [];
      if (legMode === 0) {
        const NP = NEB_PAL[lA];
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          const tgrad = y / n;
          let c = mix(NP.bg0, NP.bg1, tgrad);
          // Diagonal sweeping nebula band
          const u = (x * 0.75 + y * 0.66) / n, v = (y * 0.75 - x * 0.66) / n + Math.sin(u * 4.5 + lSeed) * 0.14;
          const nb = Math.max(0, 1 - Math.abs(v - 0.05) * 3.4);
          if (nb > 0.18) c = mix(c, nb > 0.55 ? NP.neb1 : NP.neb0, nb * 0.65);
          bg[y * n + x] = c;
        }
        // Celestial body in upper corner opposite tunnel
        const mx = flip > 0 ? 11 : n - 12, my = 9;
        if (lB === 'Crescent Moon') {
          for (let y = 0; y < 20; y++) for (let x = 0; x < n; x++) {
            const d1 = Math.hypot(x - mx, y - my), d2 = Math.hypot(x - (mx + 2.4 * flip), y - (my - 1.2));
            if (d1 < 4.5 && d2 > 3.6) bg[y * n + x] = d1 < 3.6 ? hx('#fff4cc') : hx('#e8c878');
          }
        } else if (lB === 'Ringed Planet') {
          X.disc(B, mx, my, 4.2, (x, y) => Math.hypot(x - mx + 1, y - my + 1) < 2.6 ? NP.eng[4] : NP.eng[2]);
          for (let a = -7; a <= 7; a += 0.5) {
            const rx = Math.round(mx + a), ry = Math.round(my + a * 0.32 + 0.5);
            if (Math.abs(a) > 3.2 || a > -1) put(B, rx, ry, NP.acc);
          }
        } else {
          X.disc(B, mx - 2, my + 1, 3.2, () => hx('#ffe8a8'));
          X.disc(B, mx + 4, my - 2, 1.9, () => NP.star);
        }
        for (let i = 0; i < 34; i++) {
          const sx = Math.floor(K.hash(i, 1, lSeed) * n), sy = Math.floor(K.hash(i, 2, lSeed) * n);
          const bright = K.hash(i, 3, lSeed) > 0.65;
          legStars.push([sx, sy, K.hash(i, 4, lSeed) * TAU, bright ? NP.star : mix(NP.star, NP.bg1, 0.45)]);
          bg[sy * n + sx] = mix(NP.star, NP.bg1, 0.35);
        }
      } else if (legMode === 1) {
        // Starport Maglev: Orbital Space Station Bay with panoramic curved planet viewport + titanium deck
        const PL = SM_PLANET[lA], MH = SM_HULL[lB], MM = SM_MAG[lC];
        const deck = pal('#141926 #1e2638 #2e3a52 #4a5a78 #7e92b2');
        const plX = flip > 0 ? 31 : 18, plY = 30, plR = 25;
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          if (y < 16) {
            // Deep space through orbital viewport glass
            let c = mix(hx('#050816'), hx('#0c1430'), y / 16);
            const dist = Math.hypot(x - plX, y - plY);
            if (dist < plR + 2.6 && dist >= plR) {
              c = mix(c, PL.rim, clamp(1 - (dist - plR) / 2.6, 0, 1) * 0.72);
            } else if (dist < plR) {
              const band = Math.sin((y - plY) * 0.45 + Math.sin(x * 0.16 + lSeed) * 1.4);
              const litP = clamp((plR - dist) * 0.14 + (y < 10 ? 0.35 : 0.1), 0, 1);
              c = dist > plR - 1.5 ? PL.rim : band > 0.55 ? PL.cloud : (litP > 0.55 ? PL.p2 : litP > 0.25 ? PL.p1 : PL.p0);
            }
            // Tilted planetary ring for Amber Saturn
            if (PL.ring) {
              const rx = (x - plX) * 0.96 + (y - 9) * 0.28, ry = -(x - plX) * 0.28 + (y - 9) * 0.96;
              if (Math.abs(ry) < 1.1 && Math.abs(rx) > 6 && Math.abs(rx) < 23 && (dist > plR || ry > -0.2)) {
                c = Math.abs(ry) < 0.5 ? PL.ring : mix(c, PL.ring, 0.55);
              }
            }
            // Angled titanium viewport structural ribs & top bulkhead frame
            if (y <= 1) c = y === 0 ? deck[1] : deck[3];
            const rib1 = Math.abs((x - 14) - y * 0.22) < 0.85, rib2 = Math.abs((x - 35) + y * 0.22) < 0.85;
            if (x <= 1 || x >= n - 2 || rib1 || rib2) c = (x === 1 || x === n - 2 || rib1 || rib2) ? deck[2] : deck[1];
            if ((rib1 || rib2) && ((y & 3) === 0)) c = deck[4];
            bg[y * n + x] = c;
          } else if (y <= 18) {
            // Pressurized viewport sill bulkhead with glowing strip
            bg[y * n + x] = y === 16 ? deck[4] : y === 17 ? (x % 6 < 4 ? mix(deck[2], MM.main, 0.35) : deck[1]) : deck[0];
          } else {
            // Brushed titanium hangar deck with planetary albedo sheen & panel seams
            const px = (x + 2) % 8 === 0, py = (y - 19) % 7 === 0;
            const bounce = clamp(1 - (y - 19) / 20, 0, 1);
            let c = px || py ? deck[0] : (((x >> 3) + ((y - 19) / 7 | 0)) & 1) ? deck[2] : deck[1];
            c = mix(c, PL.tint, bounce * 0.32);
            if (!px && !py && ((x + y) & 3) === 0) c = mix(c, deck[3], 0.16);
            // Illuminated docking bay center telemetry pad inside oval
            const Xs = (x + 0.5 - cx) / S, Xw = flip > 0 ? Xs : -Xs, Zw = (y + 0.5 - cy) / k / S;
            const rOv = Math.hypot(Xw / (Ls + Rr - 4.2), Zw / (Rr - 3.6));
            if (rOv < 1) {
              c = rOv > 0.86 ? mix(deck[2], MM.main, 0.45) : mix(deck[0], MM.dim, 0.45);
              if (Math.abs(Xw) < 1.2 || Math.abs(Zw) < 1.0) c = mix(c, MM.main, 0.28);
            }
            // Corner docking bay hazard accents
            if ((x < 5 || x >= n - 5) && y >= n - 4) c = ((x + y) & 1) ? MM.main : deck[0];
            bg[y * n + x] = c;
          }
        }
        // Twin tiny moons for Crimson Mars + twinkling viewport stars
        if (PL.moons) {
          const mx1 = flip > 0 ? 7 : n - 8, my1 = 6;
          X.disc(B, mx1, my1, 1.8, () => hx('#e4eef8'));
          put(B, mx1 + flip * 5, my1 + 3, hx('#ffe2b8'));
        }
        for (let i = 0; i < 24; i++) {
          const sx = 2 + Math.floor(K.hash(i, 1, lSeed) * (n - 4)), sy = 2 + Math.floor(K.hash(i, 2, lSeed) * 13);
          if (Math.hypot(sx - plX, sy - plY) > plR + 1.5 && bg[sy * n + sx] === mix(hx('#050816'), hx('#0c1430'), sy / 16)) {
            legStars.push([sx, sy, K.hash(i, 3, lSeed) * TAU, hx('#dceeff')]);
            bg[sy * n + sx] = hx('#8cb4dc');
          }
        }
      } else if (legMode === 2) {
        // Arc-Grid Runner: Deep obsidian cyber-void + Tron perspective grid / circuit matrix / hex conduit
        const AG = AG_PAL[lA];
        const horY = 14;
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          if (y < horY) {
            let c = mix(AG.bg0, AG.bg1, y / horY);
            // Distant cyber monolith skyline along horizon
            const col = Math.floor(x / 5), hgt = 2 + Math.floor(K.hash(col, 3, lSeed) * 6);
            if (y >= horY - hgt && (x % 5) < 4) {
              const edge = y === horY - hgt || (x % 5) === 0 || (x % 5) === 3;
              c = edge ? mix(AG.bg1, AG.arc, 0.55) : AG.bg0;
            }
            bg[y * n + x] = c;
          } else if (y === horY) {
            bg[y * n + x] = mix(AG.neon, AG.arc, 0.5);
          } else {
            let c = mix(AG.bg1, AG.bg0, clamp((y - horY) / (n - horY), 0, 1));
            if (lB === 'Horizon Grid') {
              const dy = y - horY;
              const hLine = dy === 2 || dy === 5 || dy === 9 || dy === 14 || dy === 20 || dy === 27 || dy === 34;
              const step = (dy + 6) / 14;
              const pxL = (x - 0.5 - 25) / step, pxR = (x + 0.5 - 25) / step;
              const vLine = Math.floor(pxL) !== Math.floor(pxR);
              if (hLine || vLine) c = mix(c, (hLine && vLine) ? AG.neon : AG.grid, (hLine && vLine) ? 0.65 : 0.82);
            } else if (lB === 'Circuit Matrix') {
              const bus = (x % 7 === 0 && (y % 14) < 9) || (y % 7 === 0 && (x % 14) < 9);
              const node = (x % 7 === 0 && y % 7 === 0);
              if (bus) c = mix(c, AG.grid, 0.9);
              if (node) c = mix(AG.neon, AG.arc, ((x + y) & 1) ? 0.7 : 0.2);
            } else {
              // Hex Conduit lattice
              const gx = (x + ((y >> 2) & 1) * 4) % 8, gy = y % 6;
              if (gx === 0 || gy === 0 || (gx === 4 && gy === 3)) c = mix(c, AG.grid2, 0.92);
              if ((gx === 0 && gy === 0) || (gx === 4 && gy === 3)) c = mix(c, AG.neon, 0.42);
            }
            // Subtle cyber perimeter frame
            if (x === 0 || x === n - 1 || y === n - 1) c = mix(AG.bg0, AG.neon, 0.45);
            bg[y * n + x] = c;
          }
        }
        // Subtle glow under horizon
        for (let x = 0; x < n; x++) {
          bg[(horY + 1) * n + x] = mix(bg[(horY + 1) * n + x], AG.arc, 0.25);
        }
      } else {
        // Standard playroom floor + rug + sunlight pool
        const FL = sinkR(TT_FLOOR), RUG = TT_RUG[rugK].map(r => r.map(c => mix(sink(c), Lt.amb, 0.12)));
        const rugRx = rugShape === 'round' ? Rr + 11 : Ls + Rr + 9, rugRz = Rr + 12;
        const lit = (X, Z) => {
          if (!Lt.pool) return 0;
          if (Lt.lamp) { const q = Math.hypot((X - Ls * 0.5) / 30, (Z + 4) / 22); return q < 0.55 ? 1 : q < 0.85 ? 0.5 : 0; }
          const u = X + (Z + 30) * 0.55, v = Z;
          const a = (u - poolX0) / poolW, b = (v + 26) / 30;
          if (a < 0 || a > 1 || b < 0 || b > 1) return 0;
          if (Math.abs(a - 0.5) < 0.05 || Math.abs(b - 0.5) < 0.07) return 0;
          return 1;
        };
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          const i = y * n + x, Xs = (x + 0.5 - cx) / S, Xw = flip > 0 ? Xs : -Xs, Zw = (y + 0.5 - cy) / k / S;
          const r = rugShape === 'bare' ? 9 : Math.hypot(Xw / rugRx, Zw / rugRz);
          const braid = ((x + y * 2) >> 1) & 1;
          let c;
          if (r < 1) {
            const F0 = RUG[0], Bd = RUG[bord];
            if (r < 0.78) c = braid ? F0[1] : mix(F0[1], F0[2], 0.18);
            else if (r < 0.87) c = braid ? Bd[2] : mix(Bd[2], Bd[1], 0.3);
            else if (r < 0.94) c = F0[1];
            else c = braid ? Bd[1] : mix(Bd[1], Bd[0], 0.3);
          } else {
            const board = Math.floor((x - cx + 100) / 6), seam = (x - cx + 100) % 6 === 0, joint = Math.floor((y + K.hash(board, 7) * 40) / 22);
            c = seam ? mix(FL[1], FL[0], 0.6) : FL[(board + joint) % 3 === 0 ? 2 : 1];
          }
          const lv = lit(Xw, Zw);
          if (lv) c = mix(c, Lt.key, Lt.pool * lv);
          bg[i] = c;
        }
      }

      // Track sleepers & rails
      const gauge = 2.4, half = 3.6;
      for (let s = 0; s < Ltot - 1; s += 3) for (const ds of (legMode >= 1 ? [0] : [0, 0.5, 1])) {
        const [X, Z, tx, tz] = track(s + ds), nx = -tz, nz = tx;
        const a = prj(X + nx * half, 0, Z + nz * half), b = prj(X - nx * half, 0, Z - nz * half);
        X_line(B, a, b, SLP);
      }
      const rm = new Uint8Array(n * n);
      for (let s = 0; s < Ltot; s += 0.2) {
        const [X, Z, tx, tz] = track(s), nx = -tz, nz = tx;
        for (const o of [-gauge, gauge]) {
          const p = prj(X + nx * o, 0, Z + nz * o), xx = Math.floor(p[0]), yy = Math.floor(p[1]);
          if (xx >= 0 && xx < n && yy >= 0 && yy < n) rm[yy * n + xx] = 1;
        }
      }
      for (let i = 0; i < n * n; i++) if (rm[i]) {
        bg[i] = RTOP;
        if (legMode === 1) {
          const mc = SM_MAG[lC].main;
          if (i + n < n * n && !rm[i + n]) bg[i + n] = mix(bg[i + n], mc, 0.55);
          if (i - n >= 0 && !rm[i - n]) bg[i - n] = mix(bg[i - n], mc, 0.3);
        } else if (legMode === 2) {
          const nc = AG_PAL[lA].neon;
          if (i + n < n * n && !rm[i + n]) bg[i + n] = mix(bg[i + n], nc, 0.65);
          if (i - n >= 0 && !rm[i - n]) bg[i - n] = mix(bg[i - n], nc, 0.4);
        } else {
          if (i + n < n * n && !rm[i + n]) bg[i + n] = mix(bg[i + n], ink, 0.55);
        }
      }

      // Station / Observatory / Orbital Command Deck / Cyber Relay Spire behind the back straight
      let sigPos = [0, 0];
      {
        const Lst = K.layer(n), x0 = stX - 4, x1 = stX + 4, zf = stZ + 1.5, zb = stZ - 1.5, pb = 1.2, h = 5.5, ridge = 8.5, zp = -Rr - 4, mid = (zf + zb) / 2;
        const quad = (pts, c) => X.poly(Lst, pts.flatMap(p => prj(p[0], p[1], p[2])), c);
        if (legMode === 0) {
          // Starlight Observatory Dome
          quad([[x0 - 2, pb, zp], [x1 + 2, pb, zp], [x1 + 2, 0, zp], [x0 - 2, 0, zp]], BLK[1]);
          quad([[x0, pb, zf], [x1, pb, zf], [x1, h, zf], [x0, h, zf]], BLK[2]);
          const dc = prj(stX, h + 1.5, mid);
          X.disc(Lst, dc[0], dc[1], 4.2, (x, y) => y < dc[1] ? (x < dc[0] ? ENG[4] : ENG[3]) : BLK[3]);
          put(Lst, Math.round(dc[0] + flip * 2), Math.round(dc[1] - 3), BR[4]);
          put(Lst, Math.round(dc[0] + flip * 3), Math.round(dc[1] - 4), BR[4]);
          quad([[stX - 1.5, 2.2, zf], [stX + 1.5, 2.2, zf], [stX + 1.5, 4.4, zf], [stX - 1.5, 4.4, zf]], win);
        } else if (legMode === 1) {
          // Orbital Space Station Airlock Command Deck
          const MM = SM_MAG[lC];
          quad([[x0 - 2.5, pb, zp], [x1 + 2.5, pb, zp], [x1 + 2.5, 0, zp], [x0 - 2.5, 0, zp]], BLK[1]);
          quad([[x0 - 2.5, pb, zb], [x1 + 2.5, pb, zb], [x1 + 2.5, pb, zp], [x0 - 2.5, pb, zp]], BLK[3]);
          quad([[x0, pb, zf], [x1, pb, zf], [x1 - 0.8, h + 1.2, zf], [x0 + 0.8, h + 1.2, zf]], ENG[3]);
          quad([[x0 + 0.8, h + 1.2, zf], [x1 - 0.8, h + 1.2, zf], [x1 - 1.4, h + 2.6, mid], [x0 + 1.4, h + 2.6, mid]], ENG[4]);
          // Panoramic illuminated command visor strip
          quad([[stX - 2.8, 3.0, zf], [stX + 2.8, 3.0, zf], [stX + 2.5, 5.0, zf], [stX - 2.5, 5.0, zf]], MM.main);
          quad([[stX - 2.2, 3.6, zf], [stX + 2.2, 3.6, zf], [stX + 2.0, 4.4, zf], [stX - 2.0, 4.4, zf]], MM.hi);
          // Comms antenna spire on top
          const ant = prj(stX, h + 2.6, mid);
          rect(Lst, Math.round(ant[0]), Math.round(ant[1]) - 4, 1, 4, ENG[4]);
          put(Lst, Math.round(ant[0]), Math.round(ant[1]) - 5, MM.hi);
        } else if (legMode === 2) {
          // Cyber Relay Monolith Spire
          const AG = AG_PAL[lA];
          quad([[x0 - 2, pb, zp], [x1 + 2, pb, zp], [x1 + 2, 0, zp], [x0 - 2, 0, zp]], BLK[1]);
          quad([[stX - 3.2, pb, zf], [stX + 3.2, pb, zf], [stX + 2.2, h + 3.2, zf], [stX - 2.2, h + 3.2, zf]], BLK[2]);
          quad([[stX - 1.2, pb + 0.8, zf], [stX + 1.2, pb + 0.8, zf], [stX + 0.8, h + 2.2, zf], [stX - 0.8, h + 2.2, zf]], AG.arc);
          const sp0 = prj(stX - 1.5, h + 3.4, zf), sp1 = prj(stX + 1.5, h + 3.4, zf);
          rect(Lst, Math.round(sp0[0]), Math.round(sp0[1]) - 3, 1, 3, AG.neon);
          rect(Lst, Math.round(sp1[0]), Math.round(sp1[1]) - 3, 1, 3, AG.neon);
          put(Lst, Math.round(sp0[0]), Math.round(sp0[1]) - 4, AG.hi);
          put(Lst, Math.round(sp1[0]), Math.round(sp1[1]) - 4, AG.hi);
        } else if (layoutK === 'Circus Tent' && legMode < 0) {
          // Striped Circus Big-Top Tent
          const T1 = sinkE(TT_PAINT.Red), T2 = sinkR(pal('#7a7064 #a89c8c #d8ccb8 #f2e8d6 #fffaf0'));
          quad([[x0 - 3, pb, zp], [x1 + 3, pb, zp], [x1 + 3, 0, zp], [x0 - 3, 0, zp]], BEECH[1]);
          for (let q = 0; q < 4; q++) {
            const xa = x0 - 1 + q * 2.5, xb = xa + 2.5, tp = (q & 1) ? T2 : T1;
            quad([[xa, pb, zf], [xb, pb, zf], [xb, h, zf], [xa, h, zf]], tp[3]);
            quad([[xa, h, zf + 0.6], [xb, h, zf + 0.6], [stX, ridge + 2.8, mid]], tp[q < 2 ? 3 : 2]);
          }
          const topP = prj(stX, ridge + 4.2, mid);
          rect(Lst, Math.round(topP[0]), Math.round(topP[1]), 1, 3, BR[4]);
          rect(Lst, Math.round(topP[0] + 1), Math.round(topP[1]), 3, 1, BR[3]);
        } else {
          // Classic wooden station (snow-dusted on Snowy Day)
          const rCol = (lightK === 'Snowy Day' && legMode < 0) ? pal('#7a8ca4 #a4b8d0 #cce0f0 #e8f4fc #fafdff') : ROOF;
          quad([[x0 - 3, pb, zp], [x1 + 3, pb, zp], [x1 + 3, 0, zp], [x0 - 3, 0, zp]], BEECH[1]);
          quad([[x0 - 3, pb, zb], [x1 + 3, pb, zb], [x1 + 3, pb, zp], [x0 - 3, pb, zp]], BEECH[3]);
          quad([[x0, pb, zf], [x1, pb, zf], [x1, h, zf], [x0, h, zf]], WALL[3]);
          const sideX = flip > 0 ? x1 : x0;
          quad([[sideX, pb, zf], [sideX, pb, zb], [sideX, h, zb], [sideX, h, zf]], WALL[1]);
          const dx = flip > 0 ? 1.4 : -3;
          quad([[stX + dx, pb, zf], [stX + dx + 1.6, pb, zf], [stX + dx + 1.6, 4.6, zf], [stX + dx, 4.6, zf]], ROOF[0]);
          const wx0 = flip > 0 ? stX - 3 : stX - 0.4, wc = (lightK === 'Lamplight' || lightK === 'Snowy Day') && legMode < 0 ? hx('#ffd27a') : win;
          quad([[wx0, 2.6, zf], [wx0 + 3.4, 2.6, zf], [wx0 + 3.4, 4.4, zf], [wx0, 4.4, zf]], wc);
          quad([[x0 - 1.2, h, zf + 1.4], [x1 + 1.2, h, zf + 1.4], [x1 + 1.2, ridge, mid], [x0 - 1.2, ridge, mid]], rCol[3]);
          quad([[x0 - 1.2, h - 0.8, zf + 1.4], [x1 + 1.2, h - 0.8, zf + 1.4], [x1 + 1.2, h, zf + 1.4], [x0 - 1.2, h, zf + 1.4]], rCol[1]);
          quad([[sideX, h, zf], [sideX, ridge - 0.6, mid], [sideX, h, zb]], WALL[2]);
        }
        // Extra playroom scenery props inside/outside oval (standard only)
        if (legMode < 0) {
          const PINE = sinkR(TT_PAINT.Green), TRK = sinkR(TT_DARKWOOD);
          const drawPine = (tx, tz, sc) => {
            const p0 = prj(tx, 0, tz), px = Math.round(p0[0]), py = Math.round(p0[1]);
            rect(Lst, px, py - 2, 1, 2, TRK[2]);
            for (let row = 0; row < sc; row++) {
              const hw = Math.floor((sc - row) * 0.55);
              rect(Lst, px - hw, py - 2 - row, hw * 2 + 1, 1, (lightK === 'Snowy Day' && row > sc - 3) ? hx('#e8f4fc') : PINE[row > sc / 2 ? 3 : 2]);
            }
          };
          if (layoutK === 'Pine Village') {
            drawPine(-Ls + 2, -2, 6); drawPine(-2, 1, 5); drawPine(Ls - 3, -3, 5); drawPine(stX - flip * 8, stZ + 2, 6);
          } else if (layoutK === 'Block Bridge') {
            // Toy wooden blocks stacked inside the oval
            const B1 = sinkR(TT_PAINT[paints[0]]), B2 = sinkR(TT_PAINT[paints[1 % paints.length]]);
            const bp = prj(-2, 0, -1), bx = Math.round(bp[0]), by = Math.round(bp[1]);
            rect(Lst, bx - 3, by - 3, 4, 3, B1[2]); rect(Lst, bx - 3, by - 3, 4, 1, B1[3]);
            rect(Lst, bx + 2, by - 3, 4, 3, B2[2]); rect(Lst, bx + 2, by - 3, 4, 1, B2[3]);
            rect(Lst, bx - 1, by - 6, 4, 3, BR[2]); rect(Lst, bx - 1, by - 6, 4, 1, BR[3]);
          } else if (layoutK === 'Book Tunnel') {
            drawPine(-Ls + 4, -2, 5);
          }
        }
        K.commit(B, Lst, ink);
        // Platform signal / lamp post
        const lx = flip > 0 ? x1 + 2 : x0 - 2, lp = prj(lx, pb, zp - 0.8), lt = prj(lx, 8.2, zp - 0.8), px = Math.round(lp[0]), py = Math.round(lt[1]);
        sigPos = [px, py - 1];
        X.line(B, px, Math.round(lp[1]), px, py, BLK[2]);
        rect(B, px - 1, py - 2, 3, 2, ink);
        put(B, px, py - 2, (lightK === 'Lamplight' || legMode === 0) ? hx('#ffd27a') : BR[3]);
        put(B, px, py - 1, (lightK === 'Lamplight' || legMode === 0) ? hx('#ffe6a8') : BR[4]);
      }

      // Pre-bake tunnel/arch foreground pixels & outline once in make() for blazing speed
      const bookPts = (z, inset) => { const w = bW - inset * 1.3, hh = bH - inset * 1.9; return [prj(bX - w, 0, z), prj(bX, hh, z), prj(bX + w, 0, z)]; };
      X.poly(B, bookPts(bZ, 1.3).flat(), inner[0]);
      const archIdx = [], archCol = [], archInk = [];
      {
        const Lb = K.layer(n), ms = new Uint8Array(n * n), Lm = { n, d: ms };
        const sl = sg => [prj(bX, bH, -bZ), prj(bX, bH, bZ), prj(bX + sg * bW, 0, bZ), prj(bX + sg * bW, 0, -bZ)].flat();
        const litSide = Ld[0] * flip < 0 ? -1 : 1;
        const o = bookPts(bZ, 0), pg = bookPts(bZ, 0.6), mo = bookPts(bZ, 1.3);
        if (legMode === 0) {
          // Astral Celestial Portal Arch
          X.poly(Lb, sl(-litSide), BLK[2]); X.poly(Lb, sl(litSide), ENG[3]);
          X.poly(Lb, o.flat(), ENG[4]); X.poly(Lb, pg.flat(), BR[4]); X.poly(Lb, mo.flat(), 0);
        } else if (legMode === 1) {
          // Pressurized Titanium Airlock Gantry with glowing Plasma Portal Rim & panel seams
          const MM = SM_MAG[lC];
          const topL = prj(bX - bW, bH * 0.85, bZ), topR = prj(bX + bW, bH * 0.85, bZ);
          const topLB = prj(bX - bW, bH * 0.85, -bZ), topRB = prj(bX + bW, bH * 0.85, -bZ);
          const botL = prj(bX - bW, 0, bZ), botR = prj(bX + bW, 0, bZ), botLB = prj(bX - bW, 0, -bZ), botRB = prj(bX + bW, 0, -bZ);
          X.poly(Lb, [...topLB, ...topRB, ...topR, ...topL], ENG[3]);
          X.poly(Lb, [...botL, ...botR, ...topR, ...topL], ENG[1]);
          X.poly(Lb, [...(litSide > 0 ? botR : botL), ...(litSide > 0 ? botRB : botLB), ...(litSide > 0 ? topRB : topLB), ...(litSide > 0 ? topR : topL)], ENG[2]);
          const ribL = prj(bX - bW + 1, bH * 0.85, 0), ribR = prj(bX + bW - 1, bH * 0.85, 0);
          X.line(Lb, Math.round(ribL[0]), Math.round(ribL[1]), Math.round(ribR[0]), Math.round(ribR[1]), BLK[2]);
          X.poly(Lb, pg.flat(), MM.main);
          X.poly(Lb, mo.flat(), 0);
          const midL = prj(bX - bW, bH * 0.72, bZ), midR = prj(bX + bW, bH * 0.72, bZ);
          X.line(Lb, Math.round(midL[0]), Math.round(midL[1]), Math.round(midR[0]), Math.round(midR[1]), MM.hi);
        } else if (legMode === 2) {
          // Hard-Light Cyber Firewall Gate
          const AG = AG_PAL[lA];
          X.poly(Lb, sl(-litSide), BLK[1]); X.poly(Lb, sl(litSide), BLK[2]);
          X.poly(Lb, o.flat(), AG.arc); X.poly(Lb, pg.flat(), AG.neon); X.poly(Lb, mo.flat(), 0);
        } else if (layoutK === 'Block Bridge') {
          // Block Bridge Archway
          const A1 = sinkR(TT_PAINT[paints[0]]), A2 = BR;
          const topL = prj(bX - bW, bH * 0.85, bZ), topR = prj(bX + bW, bH * 0.85, bZ);
          const topLB = prj(bX - bW, bH * 0.85, -bZ), topRB = prj(bX + bW, bH * 0.85, -bZ);
          const botL = prj(bX - bW, 0, bZ), botR = prj(bX + bW, 0, bZ), botLB = prj(bX - bW, 0, -bZ), botRB = prj(bX + bW, 0, -bZ);
          X.poly(Lb, [...topLB, ...topRB, ...topR, ...topL], A2[3]);
          X.poly(Lb, [...botL, ...botR, ...topR, ...topL], A1[2]);
          X.poly(Lb, [...(litSide > 0 ? botR : botL), ...(litSide > 0 ? botRB : botLB), ...(litSide > 0 ? topRB : topLB), ...(litSide > 0 ? topR : topL)], A1[3]);
          // Horizontal lintel & block seam lines so it reads as stacked toy blocks
          const midL = prj(bX - bW, bH * 0.56, bZ), midR = prj(bX + bW, bH * 0.56, bZ);
          X.line(Lb, Math.round(midL[0]), Math.round(midL[1]), Math.round(midR[0]), Math.round(midR[1]), A1[0]);
          const topMid = prj(bX, bH * 0.85, bZ), midMid = prj(bX, bH * 0.56, bZ);
          X.line(Lb, Math.round(topMid[0]), Math.round(topMid[1]), Math.round(midMid[0]), Math.round(midMid[1]), A1[0]);
          X.poly(Lb, mo.flat(), 0);
        } else {
          // Picture Book Tent Tunnel
          X.poly(Lb, sl(-litSide), BK[1]); X.poly(Lb, sl(litSide), BK[3]);
          X.poly(Lb, [prj(bX + litSide * bW * 0.25, bH * 0.75, -bZ + 1.5), prj(bX + litSide * bW * 0.25, bH * 0.75, bZ - 1.5), prj(bX + litSide * bW * 0.45, bH * 0.55, bZ - 1.5), prj(bX + litSide * bW * 0.45, bH * 0.55, -bZ + 1.5)].flat(), BK[4]);
          for (let z = -bZ; z <= bZ; z += 0.5) { const p = prj(bX, bH, z); rect(Lb, Math.floor(p[0]) - 1, Math.floor(p[1]), 2, 1, BK[0]); }
          X.poly(Lb, o.flat(), BK[2]); X.poly(Lb, pg.flat(), PAGE[3]); X.poly(Lb, mo.flat(), 0);
        }
        X.poly(Lm, mo.flat(), 1);
        const s = Lb.d;
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          const i = y * n + x;
          if (s[i] && !ms[i]) { archIdx.push(i); archCol.push(s[i]); }
          else if (!s[i] && !ms[i] && ((x > 0 && s[i - 1]) || (x < n - 1 && s[i + 1]) || (y > 0 && s[i - n]) || (y < n - 1 && s[i + n]))) archInk.push(i);
        }
      }
      const aIdx = Int32Array.from(archIdx), aCol = Uint32Array.from(archCol), aInk = Int32Array.from(archInk);

      // Arc-Grid Runner Tesla pylons / reactor node coordinates (for Legendary 2)
      const pylons = [];
      if (legMode === 2) {
        const gc = prj(0, 0, 0);
        if (lC === 'Twin Coils') {
          pylons.push([gc[0] - 6, gc[1] + 0.5], [gc[0] + 6, gc[1] - 0.5]);
        } else if (lC === 'Core Singularity') {
          pylons.push([gc[0], gc[1]]);
        } else {
          pylons.push([gc[0] - 8, gc[1] - 1], [gc[0] + 8, gc[1] + 1], [gc[0], gc[1] - 2]);
        }
      }

      // ---- Train cars ----
      const cars = [{ kind: 'engine', len: 13, P: ENG }];
      for (let i = 0; i < nCar; i++) {
        const pk = cpal[i % cpal.length];
        const carPal = legMode === 0 ? [ENG, BLK, RW][i % 3]
          : legMode === 1 ? (i % 2 ? BLK : ENG)
          : legMode === 2 ? (i % 2 ? ENG : BLK)
          : TT_PAINT[pk].map(c => mix(sink(c), Lt.amb, 0.14));
        const cargoPals = stdCargos[i].map(c => legMode >= 0 ? [ENG, RW, BR][i % 3] : sinkR(TT_PAINT[c]));
        cars.push({ kind: stdKinds[i], len: stdKinds[i] === 'tank' ? 9 : 10, P: carPal, cargo: cargoPals, cubes: stdCubes[i] });
      }
      const GAP = 3.4;
      let off = 0;
      for (const c of cars) { c.off = (off + c.len / 2) * ts; off += c.len + GAP; }
      const baseV = 4.4, s0 = 2 * Ls + 1 - s0Shift - baseV * 3;
      const L = K.layer(n);
      const tone = (nX, nZ, Pp) => { const l = fx(nX) * Ld[0] + nZ * Ld[2]; return l > 0.3 ? Pp[3] : l > -0.15 ? Pp[2] : Pp[1]; };

      function frame(sc, len) {
        const a = track(sc + len * ts * 0.32), b = track(sc - len * ts * 0.32);
        const Xw = (a[0] + b[0]) / 2, Zw = (a[1] + b[1]) / 2, tx = a[0] - b[0], tz = a[1] - b[1], m = Math.hypot(tx, tz) || 1;
        return { X: Xw, Z: Zw, tx: tx / m, tz: tz / m };
      }
      const at = (F, u, w, y) => prj(F.X + (F.tx * u - F.tz * w) * ts, y * ts, F.Z + (F.tz * u + F.tx * w) * ts);
      function box(F, u0, u1, w, y0, y1, Pp, top = 3) {
        for (const [u, sg] of [[u1, 1], [u0, -1]]) {
          const nX = F.tx * sg, nZ = F.tz * sg;
          if (nZ <= 0.02) continue;
          X.poly(L, [...at(F, u, -w, y0), ...at(F, u, w, y0), ...at(F, u, w, y1), ...at(F, u, -w, y1)], tone(nX, nZ, Pp));
        }
        for (const sg of [1, -1]) {
          const nX = -F.tz * sg, nZ = F.tx * sg;
          if (nZ <= 0.02) continue;
          X.poly(L, [...at(F, u0, w * sg, y0), ...at(F, u1, w * sg, y0), ...at(F, u1, w * sg, y1), ...at(F, u0, w * sg, y1)], tone(nX, nZ, Pp));
        }
        X.poly(L, [...at(F, u0, -w, y1), ...at(F, u1, -w, y1), ...at(F, u1, w, y1), ...at(F, u0, w, y1)], Pp[top]);
      }
      function sidePatch(F, w, u0, u1, y0, y1, c) {
        const sg = F.tx >= 0 ? 1 : -1;
        X.poly(L, [...at(F, u0, w * sg, y0), ...at(F, u1, w * sg, y0), ...at(F, u1, w * sg, y1), ...at(F, u0, w * sg, y1)], c);
      }
      function cyl(F, u0, u1, yc, r, Pp, cap) {
        const ax = fx(F.tx), ay = F.tz * k, am = Math.hypot(ax, ay) || 1, rr = r * S * ts;
        let px = -ay / am, py = ax / am; if (py > 0) { px = -px; py = -py; }
        const up = F.tz >= 0, st = 0.85;
        for (let q = 0; q <= (u1 - u0) / st; q++) {
          const u = up ? u0 + q * st : u1 - q * st, c = at(F, u, 0, yc);
          X.disc(L, c[0], c[1], rr, (x, y) => {
            const s = ((x + 0.5 - c[0]) * px + (y + 0.5 - c[1]) * py) / rr;
            return s > 0.62 ? Pp[4] : s > 0.2 ? Pp[3] : s > -0.4 ? Pp[2] : Pp[1];
          });
        }
        if (cap && F.tz > 0.3) { const c = at(F, u1, 0, yc); K.ell(L, c[0], c[1], Math.max(1, rr * F.tz), rr - 0.3, cap); }
      }
      function wheels(F, w, us, r) {
        const sg = F.tx >= 0 ? 1 : -1, rx = Math.max(0.8, r * S * ts * Math.abs(F.tx)), ry = r * S * ts;
        for (const u of us) {
          const c = at(F, u, (w + 0.3) * sg, r);
          K.ell(L, c[0], c[1], rx, ry, RW[1]);
          if (rx > 1.3) K.ell(L, c[0] - 0.2, c[1] - 0.3, rx - 0.8, ry - 0.8, RW[3]);
          if (rx > 1.1) put(L, Math.floor(c[0]), Math.floor(c[1]), BR[4]);
        }
      }
      function bandBoiler(F, u) {
        const c0 = at(F, u, 0, 5.8), r = 2.5 * ts;
        if (Math.abs(F.tx) < 0.35) return;
        for (let q = -r + 0.5; q <= r - 0.2; q += 0.5) put(L, Math.floor(c0[0] + 0.5), Math.floor(c0[1] + q), BR[3]);
      }
      function drawCar(c, F, t) {
        const a = c.len / 2, w = 2.3;
        if (c.kind === 'engine') {
          box(F, -a, a - 0.4, w * 0.85, 1, 3.4, BLK);
          const parts = [
            { z: F.Z + F.tz * -4 * ts, f: () => { box(F, -a, -2.6, w, 3.4, 10, c.P); sidePatch(F, w, -a + 1.1, -3.6, 6.4, 8.8, win); box(F, -a - 0.6, -2, w + 0.3, 10, 10.9, BLK, 3); } },
            { z: F.Z + F.tz * 1.5 * ts, f: () => { cyl(F, -2.6, a - 2.6, 5.8, 2.4, c.P); bandBoiler(F, 0.2); cyl(F, a - 2.6, a - 0.4, 5.8, 2.5, BLK, BLK[2]); } },
            { z: F.Z + F.tz * 3.5 * ts + 0.01, f: () => {
              const ch = at(F, a - 1.5, 0, 8.2), dm = at(F, 0.8, 0, 8.4);
              K.ell(L, dm[0], dm[1] - 0.3, 1.4, 1.2, BR[3]); put(L, Math.floor(dm[0] - 0.5), Math.floor(dm[1] - 1), BR[4]);
              const cx0 = Math.round(ch[0] - 1), cy0 = Math.round(ch[1] - 3);
              rect(L, cx0, cy0, 1, 4, BLK[3]); rect(L, cx0 + 1, cy0, 1, 4, BLK[1]);
              rect(L, cx0 - 1, cy0 - 1, 4, 1, BLK[2]); rect(L, cx0 - 1, cy0 - 2, 4, 1, BLK[4]);
              // Turning brass wind-up key for Standard Clockwork make
              if (clockwork && legMode < 0) {
                const kw = at(F, -a + 2.2, (F.tx >= 0 ? 1 : -1) * (w + 1.2), 6.2);
                const spin = Math.abs(Math.cos(t * 4.5));
                const kx = Math.round(kw[0]), ky = Math.round(kw[1]);
                put(L, kx, ky, BR[4]);
                if (spin > 0.35) { put(L, kx, ky - 1, BR[3]); put(L, kx, ky + 1, BR[3]); }
              }
              // Glowing energy stripes for Starport Maglev & Arc-Grid Runner
              if (legMode === 1 || legMode === 2) {
                sidePatch(F, w + 0.05, -2.2, a - 2.6, 5.2, 6.2, legMode === 1 ? SM_MAG[lC].main : AG_PAL[lA].arc);
              }
            } },
            { z: F.Z + F.tz * (a + 0.8) * ts, f: () => {
              const ws = (F.tx >= 0 ? 1 : -1) * w * 0.85;
              X.poly(L, [...at(F, a - 0.4, -w * 0.85, 3), ...at(F, a - 0.4, w * 0.85, 3), ...at(F, a + 1.8, w * 0.85, 0.3), ...at(F, a + 1.8, -w * 0.85, 0.3)], RW[3]);
              X.poly(L, [...at(F, a - 0.4, ws, 3), ...at(F, a - 0.4, ws, 0.3), ...at(F, a + 1.8, ws, 0.3)], RW[1]);
            } },
          ].sort((p, q) => p.z - q.z);
          for (const p of parts) p.f();
          wheels(F, w * 0.85, [-a + 2.6, -0.6], 2.5);
          wheels(F, w * 0.85, [a - 2], 1.6);
        } else {
          box(F, -a, a, w * 0.85, 1.2, 2.8, CH);
          if (c.kind === 'coach') {
            box(F, -a + 0.3, a - 0.3, w, 2.8, 6.8, c.P);
            for (const u of [-a + 1.2, -1, 1.8]) sidePatch(F, w, u, u + 1.8, 4.2, 5.8, win);
            if ((tin || clockwork) && legMode < 0) sidePatch(F, w, -a + 0.4, a - 0.4, 3.3, 3.8, BR[3]);
            if (legMode === 1 || legMode === 2) sidePatch(F, w + 0.05, -a + 0.5, a - 0.5, 3.1, 3.7, legMode === 1 ? SM_MAG[lC].main : AG_PAL[lA].neon);
            box(F, -a - 0.2, a + 0.2, w + 0.3, 6.8, 7.5, c.P.map(q => mix(q, ink, 0.35)), 3);
          } else if (c.kind === 'timber') {
            // Flatcar carrying stacked wooden logs
            const LOG = legMode >= 0 ? c.P : sinkR(TT_DARKWOOD);
            cyl(F, -a + 1, a - 1, 3.9, 1.2, LOG, BEECH[3]);
            cyl(F, -a + 1.2, a - 1.2, 5.7, 1.1, LOG, BEECH[4]);
          } else if (c.kind === 'wagon') {
            box(F, -a + 0.3, a - 0.3, w, 2.8, 5.2, c.P);
            X.poly(L, [...at(F, -a + 1, -w + 0.8, 5.2), ...at(F, a - 1, -w + 0.8, 5.2), ...at(F, a - 1, w - 0.8, 5.2), ...at(F, -a + 1, w - 0.8, 5.2)], c.P[0]);
            const us = c.cubes === 3 ? [-2.7, 0, 2.7] : [-1.7, 1.7], parts = us.map((u, i) => ({ u, i, z: F.Z + F.tz * u })).sort((p, q) => p.z - q.z);
            for (const p of parts) box(F, p.u - 1.1, p.u + 1.1, 1, 4, 6.6 + (p.i % 2) * 0.8, c.cargo[p.i], 4);
          } else {
            box(F, -a + 0.4, a - 0.4, w * 0.7, 2.8, 3.6, CH);
            cyl(F, -a + 0.6, a - 0.6, 5.2, 2.3, c.P, c.P[2]);
            const dm = at(F, 0, 0, 7.6); rect(L, Math.round(dm[0] - 1), Math.round(dm[1]), 2, 1, c.P[3]);
          }
          wheels(F, w * 0.85, [-a + 2.3, a - 2.3], 1.8);
        }
      }

      const gap = 0.55, life = 3;
      const inTunnel = (X, Z) => Math.abs(X - bX) < bW - 0.5 && Math.abs(Z) < bZ + 0.5;
      const shadowM = new Uint8Array(n * n), SG = { n, d: shadowM };

      // Interactive state (deterministic, zero R() draws)
      let whistle = -9, extraDist = 0, velBoost = 0, tapId = 0;
      const bursts = []; // { x, y, t0, id }

      return (t, dt) => {
        const ddt = Math.min(0.1, dt || 1 / 12);
        for (const tp of g.input.taps()) {
          whistle = t;
          velBoost = Math.min(7.5, velBoost + 3.8);
          bursts.push({ x: tp.x * n, y: tp.y * n, t0: t, id: ++tapId });
          if (bursts.length > 5) bursts.shift();
        }
        const dragging = g.input.down && g.input.inside;
        const mx = g.input.x * n, my = g.input.y * n;
        if (dragging) {
          // Throttle control: drag right/up speeds train smoothly, left/down gently brakes with sparks
          const targetBoost = (g.input.x - 0.35) * 9.0;
          velBoost += (targetBoost - velBoost) * Math.min(1, ddt * 6);
        } else {
          velBoost *= Math.exp(-ddt * 1.4);
        }
        extraDist += velBoost * ddt;

        d.set(bg);

        // Animated background layer for Legendaries & Snowy Day
        const drawArc = (ax, ay, bx, by, col1, col2, kSeed) => {
          const mx1 = (ax + bx) * 0.5 + (K.hash(kSeed, 1, lSeed) - 0.5) * 4.5;
          const my1 = (ay + by) * 0.5 + (K.hash(kSeed, 2, lSeed) - 0.5) * 4.5;
          X.line(g, Math.round(ax), Math.round(ay), Math.round(mx1), Math.round(my1), col1);
          X.line(g, Math.round(mx1), Math.round(my1), Math.round(bx), Math.round(by), col2);
          put(g, Math.round(mx1), Math.round(my1), col2);
        };
        if (legMode === 0) {
          for (let i = 0; i < legStars.length; i++) {
            const st = legStars[i], tw = Math.sin(t * 3.1 + st[2]);
            if (tw > 0.35) put(g, st[0], st[1], tw > 0.82 ? hx('#fff8dc') : st[3]);
          }
        } else if (legMode === 1) {
          // Twinkling orbital viewport stars + pulsing docking bay pad glow
          const MM = SM_MAG[lC];
          for (let i = 0; i < legStars.length; i++) {
            const st = legStars[i], tw = Math.sin(t * 2.8 + st[2]);
            if (tw > 0.3) put(g, st[0], st[1], tw > 0.8 ? hx('#ffffff') : st[3]);
          }
          const pulse = 0.5 + 0.5 * Math.sin(t * 3.5);
          addGlow(d, n, sigPos[0], sigPos[1] - 2, 3.2, MM.main, 0.25 + 0.22 * pulse);
          // Maglev track energy wave gliding ahead of train
          const wp = track(s0 + baseV * t + extraDist + 10);
          const wsc = prj(wp[0], 0, wp[1]);
          addGlow(d, n, wsc[0], wsc[1], 4.2, MM.main, 0.28);
        } else if (legMode === 2) {
          // Arc-Grid Runner: crackling Tesla pylons / Core Singularity / Arc Storm!
          const AG = AG_PAL[lA], tick = Math.floor(t * 8);
          for (let q = 0; q < pylons.length; q++) {
            const [px, py] = pylons[q];
            if (lC === 'Core Singularity') {
              const r = 4.2 + Math.sin(t * 4) * 0.5;
              addGlow(d, n, px, py, 7.2, AG.arc, 0.34);
              for (let a = 0; a < TAU; a += 0.35) {
                put(g, Math.round(px + Math.cos(a + t * 2) * r), Math.round(py + Math.sin(a + t * 2) * r * 0.72), a % 0.7 < 0.35 ? AG.neon : AG.arcHi);
              }
              putSpark(g, px, py, AG.hi, AG.arc, true);
            } else {
              rect(g, Math.round(px) - 1, Math.round(py) - 3, 2, 4, BLK[2]);
              put(g, Math.round(px), Math.round(py) - 4, AG.hi);
              addGlow(d, n, px, py - 3, 4.2, AG.arc, 0.32);
            }
          }
          // Crackling electric plasma arcs between pylons or sky & rails
          if (lC === 'Twin Coils' && pylons.length >= 2) {
            drawArc(pylons[0][0], pylons[0][1] - 3, pylons[1][0], pylons[1][1] - 3, AG.arc, AG.arcHi, tick * 3 + 1);
          } else if (lC === 'Arc Storm') {
            const sx = 6 + (K.hash(tick, 5, lSeed) * (n - 12));
            drawArc(sx, 1, sx + (K.hash(tick, 6, lSeed) - 0.5) * 10, 14, AG.arc, AG.arcHi, tick * 5 + 2);
          }
          // Periodic lightning arc from center node to track perimeter
          const trP = track((tick * 7.3) % Ltot), tp2 = prj(trP[0], 0, trP[1]);
          const src = pylons[tick % pylons.length];
          if ((tick & 1) === 0) {
            drawArc(src[0], src[1] - 2, tp2[0], tp2[1], AG.neon, AG.hi, tick * 7 + 3);
            addGlow(d, n, tp2[0], tp2[1], 3.5, AG.neon, 0.35);
          }
        }

        const head = s0 + baseV * t + extraDist;
        const list = cars.map(c => { const F = frame(head - c.off, c.len); return { c, F, z: F.Z }; });

        // Headlight / scanner beam for Lamplight & all three Legendaries
        if (lightK === 'Lamplight' || legMode >= 0) {
          const F0 = list[0].F, ea = cars[0].len / 2;
          if (!inTunnel(F0.X, F0.Z)) {
            const p1 = at(F0, ea + 2.5, 0, 3.2), p2 = at(F0, ea + 7.5, 0, 1.5);
            const gcol = legMode === 0 ? NEB_PAL[lA].star : legMode === 1 ? SM_MAG[lC].main : legMode === 2 ? AG_PAL[lA].neon : hx('#ffd684');
            addGlow(d, n, p1[0], p1[1], 5.5, gcol, 0.38);
            addGlow(d, n, p2[0], p2[1], 7.0, gcol, 0.22);
          }
        }

        // Soft shadows under cars (skipped on Starlight & Arc-Grid Runner)
        if (legMode !== 0 && legMode !== 2) {
          shadowM.fill(0);
          for (const it of list) {
            const F = it.F, a = it.c.len / 2 + 0.3, w = 2.5, sx = 1.2 * -Math.sign(Ld[0]), sy = 1;
            X.poly(SG, [at(F, -a, -w, 0), at(F, a, -w, 0), at(F, a, w, 0), at(F, -a, w, 0)].flatMap(p => [p[0] + sx, p[1] + sy]), 1);
          }
          for (let i = 0; i < n * n; i++) if (shadowM[i]) d[i] = mix(d[i], shc, legMode === 1 ? 0.35 : 0.42);
        }

        // Couplings
        for (let i = 1; i < list.length; i++) {
          const A = list[i - 1], Bq = list[i], p = at(A.F, -A.c.len / 2, 0, 2), q = at(Bq.F, Bq.c.len / 2, 0, 2);
          X.line(g, Math.round(p[0]), Math.round(p[1]), Math.round(q[0]), Math.round(q[1]), cpl);
        }

        // Depth-sorted cars + prebaked tunnel/bridge arch
        list.push({ book: true, z: bZ + 0.8 });
        list.sort((p, q) => p.z - q.z);
        for (const it of list) {
          if (it.book) {
            for (let i = 0; i < aInk.length; i++) d[aInk[i]] = ink;
            for (let i = 0; i < aIdx.length; i++) d[aIdx[i]] = aCol[i];
            continue;
          }
          drawCar(it.c, it.F, t);
          const pc = prj(it.F.X, 4, it.F.Z);
          const bx0 = Math.max(0, Math.floor(pc[0] - 13)), bx1 = Math.min(n - 1, Math.ceil(pc[0] + 13));
          const by0 = Math.max(0, Math.floor(pc[1] - 13)), by1 = Math.min(n - 1, Math.ceil(pc[1] + 10));
          const dark = inTunnel(it.F.X, it.F.Z) ? clamp((bZ + 1.5 - Math.abs(it.F.Z)) / 3, 0, 1) * 0.7 : 0;
          if (dark) for (let y = by0; y <= by1; y++) { const row = y * n; for (let x = bx0; x <= bx1; x++) if (L.d[row + x]) L.d[row + x] = mix(L.d[row + x], inner[0], dark); }
          commitBox(g, L, ink, bx0, by0, bx1, by1);
        }

        // Smoke / Stardust / Schematic rings
        const last = Math.floor(t / gap), wh = t - whistle < 1.5, ea = cars[0].len / 2;
        const puffs = [];
        for (let e = last; e > last - life / gap - 1; e--) {
          const te = e * gap, age = t - te;
          if (age < 0 || age > life) continue;
          const F = frame(s0 + baseV * te + extraDist * (1 - age / (life + 1)) - cars[0].off, cars[0].len);
          if (inTunnel(F.X + F.tx * (ea - 1.5) * ts, F.Z + F.tz * (ea - 1.5) * ts)) continue;
          const c = at(F, ea - 1.5, 0, 12), h = K.hash(e, 5, seed);
          const r = Math.min(1.2 + age * 1.3, 2.7) * (age > life - 0.8 ? (life - age) / 0.8 : 1) * (0.85 + h * 0.3);
          puffs.push({ x: c[0] + (h - 0.5) * 2.5 + Math.sin(age * 1.7 + h * 6) * 0.8 - flip * age * 0.5, y: c[1] - age * 3 - 1, r, age });
        }
        if (wh) for (let q = 0; q < 7; q++) {
          const age = t - whistle - q * 0.1; if (age < 0) continue;
          const F = frame(head - cars[0].off, cars[0].len), c = at(F, -2, 0, 11.5);
          puffs.push({ x: c[0] + Math.sin(q * 2.1) * 1.4, y: c[1] - age * 9.5 - 1, r: Math.min(1.1 + age * 3.1, 2.6) * (age > 1.05 ? Math.max(0, 1.5 - age) / 0.45 : 1), age });
        }
        if (legMode === 0) {
          // Starlight comet sparks & stardust cloud
          const NP = NEB_PAL[lA], trCol = lC === 'Solar Flare' ? hx('#ffd26a') : NP.star;
          for (const p of puffs) if (p.r > 0.5) {
            addGlow(d, n, p.x, p.y, p.r + 1.5, trCol, 0.32);
            putSpark(g, p.x, p.y, hx('#fff8e6'), trCol, p.r > 1.7);
          }
        } else if (legMode === 1) {
          // Starport Maglev: glowing cryo-plasma thruster rings rising from reactor exhaust
          const MM = SM_MAG[lC];
          for (const p of puffs) if (p.r > 0.6) {
            addGlow(d, n, p.x, p.y, p.r + 1.6, MM.main, 0.28);
            for (let a = 0; a < TAU; a += 0.72) put(g, Math.round(p.x + Math.cos(a) * p.r), Math.round(p.y + Math.sin(a) * p.r * 0.6), p.age < 0.8 ? MM.hi : MM.main);
          }
        } else if (legMode === 2) {
          // Arc-Grid Runner: crackling hard-light plasma trail & electric sparks
          const AG = AG_PAL[lA];
          for (const p of puffs) if (p.r > 0.5) {
            addGlow(d, n, p.x, p.y, p.r + 1.5, AG.arc, 0.32);
            putSpark(g, p.x, p.y, AG.hi, p.age < 1.0 ? AG.neon : AG.arc, p.r > 1.5);
          }
        } else {
          for (const p of puffs) if (p.r > 0.6) X.disc(g, p.x, p.y, p.r + 0.6, (x, y) => mix(d[y * n + x], SM[0], 0.45));
          for (const p of puffs) if (p.r > 0.6) X.disc(g, p.x, p.y, p.r, (x, y) => K.cel((x + 0.5 - p.x) / p.r, (y + 0.5 - p.y) / p.r, [-0.5 * flip, -0.65, 0.6], [SM[0], SM[1], SM[2], SM[3]]));
        }

        // Whistle toot arcs + flashing signal lamp
        if (wh) {
          const F = frame(head - cars[0].off, cars[0].len), c = at(F, ea - 1.5, 0, 12), a = t - whistle, dir = Math.sign(fx(F.tx)) || 1;
          if (a < 1.3) for (let q = 0; q < 3; q++) {
            const x = Math.round(c[0] + dir * (3 + q * 2.2 + a * 3.2)), h = 1 + q;
            for (let y = -h; y <= h; y++) put(g, x - (Math.abs(y) === h ? dir : 0), Math.round(c[1] - 2 + y), BR[4]);
          }
          addGlow(d, n, sigPos[0], sigPos[1], 4.5, legMode === 1 ? SM_MAG[lC].main : legMode === 2 ? AG_PAL[lA].neon : hx('#ffe27a'), 0.48 * (1 - a / 1.5));
        }

        // Tap bursts right at (tp.x, tp.y)
        for (const b of bursts) {
          const age = t - b.t0;
          if (age < 0 || age > 1.1) continue;
          const r = 1.5 + age * 6.5, fade = 1 - age / 1.1;
          const bc = legMode === 1 ? SM_MAG[lC].main : legMode === 2 ? AG_PAL[lA].arc : BR[4];
          addGlow(d, n, b.x, b.y, r + 1.5, bc, 0.3 * fade);
          for (let q = 0; q < 6; q++) {
            const ang = (q / 6) * TAU + b.id * 0.7 + age * 1.4;
            putSpark(g, b.x + Math.cos(ang) * r, b.y + Math.sin(ang) * r * 0.75, BR[4], bc, fade > 0.55);
          }
        }

        // Hold / drag interactive conductor's wand, plasma tether & wheel sparks
        if (dragging) {
          const gc = legMode === 0 ? NEB_PAL[lA].star : legMode === 1 ? SM_MAG[lC].main : legMode === 2 ? AG_PAL[lA].neon : hx('#ffd678');
          addGlow(d, n, mx, my, 5.5, gc, 0.38);
          putSpark(g, mx, my, hx('#fff8e6'), gc, true);
          if (legMode === 2) {
            const F0 = frame(head - cars[0].off, cars[0].len), ep = at(F0, 0, 0, 7);
            drawArc(mx, my, ep[0], ep[1], AG_PAL[lA].arc, AG_PAL[lA].hi, Math.floor(t * 16) + 9);
          }
          // Wheel sparks when throttle boost is strong
          if (Math.abs(velBoost) > 1.2) {
            const F0 = frame(head - cars[0].off, cars[0].len), wp = at(F0, -2, (F0.tx >= 0 ? 1 : -1) * 2.4, 1);
            for (let q = 0; q < 4; q++) {
              const ph = frac(t * 6 + q * 0.25), h = K.hash(q, Math.floor(t * 12), seed);
              put(g, Math.round(wp[0] - fx(F0.tx) * ph * 5), Math.round(wp[1] - Math.sin(ph * Math.PI) * 3 + (h - 0.5) * 2), ph < 0.5 ? hx('#fff2b2') : gc);
            }
          }
        }

        // Gentle snowfall on Snowy Day standard prints
        if (lightK === 'Snowy Day' && legMode < 0) {
          const sc = hx('#e8f4ff');
          for (let q = 0; q < 14; q++) {
            const sx = Math.floor(frac(K.hash(q, 1, seed) + Math.sin(t * 0.8 + q) * 0.03) * n);
            const sy = Math.floor(frac(K.hash(q, 2, seed) + t * (0.1 + K.hash(q, 3, seed) * 0.08)) * n);
            put(g, sx, sy, sc);
          }
        }

        // Rare Find (Standard prints only): Tier 1 Brass Bell / Tier 2 Tin Duck
        if (legMode < 0 && rf.tier === 1) {
          // Gleaming wooden crossing-post & swinging brass station bell beside the track!
          const bx = clamp(flip > 0 ? 6 : n - 7, 5, n - 6), by = 43;
          const sw = Math.sin(t * 5.2) > 0.35 ? 1 : (Math.sin(t * 5.2) < -0.35 ? -1 : 0);
          rect(g, bx, by - 7, 2, 8, hx('#5c361e'));
          rect(g, bx - 1, by - 7, 5, 1, hx('#8c5832'));
          // Hanging brass bell
          const blx = bx + 2 + sw, bly = by - 5;
          put(g, blx, bly - 1, hx('#a87a24'));
          put(g, blx - 1, bly, hx('#d8a834')); put(g, blx, bly, hx('#ffe67a')); put(g, blx + 1, bly, hx('#a87a24'));
          rect(g, blx - 1, bly + 1, 3, 1, hx('#f4cc56'));
          put(g, blx, bly + 2, hx('#fff6c0')); // clapper glint
          if (sw !== 0) put(g, blx + sw * 2, bly, hx('#fff4b8'));
        } else if (legMode < 0 && rf.tier === 2) {
          // Painted wind-up Tin Duck waddling across the foreground floor with a turning brass key!
          const dx = clamp(Math.round(n * 0.5 + Math.sin(t * 0.7) * 16), 6, n - 7);
          const dir = Math.cos(t * 0.7) >= 0 ? 1 : -1;
          const wob = (Math.floor(t * 6) & 1);
          const dy = 46 - wob;
          const y1 = hx('#c88814'), y2 = hx('#f4c830'), y3 = hx('#fff08c'), bk = hx('#e44a2a');
          // Wind-up key on back
          put(g, dx - dir * 2, dy - 2, hx('#d8b048')); put(g, dx - dir * 2 + (wob ? 0 : -dir), dy - 3, hx('#fff0a0'));
          // Plump tin body & red wheel/feet
          rect(g, dx - 2, dy - 1, 5, 2, y2);
          put(g, dx - dir, dy - 1, y3); put(g, dx - dir * 2, dy - 1, y1);
          // Head, eye & orange bill
          put(g, dx + dir, dy - 2, y3); put(g, dx + dir * 2, dy - 2, y2);
          put(g, dx + dir * 2, dy - 2, ink); put(g, dx + dir * 3, dy - 2, bk);
          put(g, dx - 1 + wob, dy + 1, bk); put(g, dx + 1 - wob, dy + 1, bk);
        }
      };
    },
  });

  // =================================================================================================
  // 2. DOLLS' HOUSE
  // =================================================================================================
  const DH_PAINT = {
    Cream: pal('#3a3028 #6a5a48 #a8927a #d4c0a0 #eee2c8'), Rose: pal('#3a2028 #6a3a44 #a06470 #c8909a #e6bcc0'),
    Sage: pal('#1e2a24 #3a4e40 #5e7a62 #8aa48a #b8ccb0'), Blue: pal('#1c2234 #34425e #566a8c #8098b8 #b0c4dc'),
    Ochre: pal('#3e2a10 #6e4c1c #a67a32 #cfa658 #ebd08c'), White: pal('#2e3034 #5a5e66 #9298a2 #c4c8ce #eceef0'),
  };
  const DH_ROOF = {
    Red: pal('#2a0e10 #5a1a1a #8a2c24 #b04a34 #d07a58'), Slate: pal('#14161e #262a38 #3a4052 #56607a #7a86a0'),
    Green: pal('#0e2018 #1a3a2a #2a5a3e #4a7c56 #7aa47c'), Brown: pal('#24140c #46261a #6a3e26 #8e5a3a #b07e56'),
  };
  const DH_PAPER = [
    pal('#4a2a30 #7a4a50 #b07c7c #d0a4a0 #ecccc4'), pal('#2a4038 #4a6a5c #7aa08c #a4c4b0 #cce2d2'),
    pal('#4a3a1c #7a6430 #b09a58 #d4c084 #eee0b0'), pal('#2a3448 #4a5a78 #7a90b0 #a4b8d0 #cad8e8'),
    pal('#3a2c48 #5e4a74 #8a76a4 #b0a0c8 #d4c8e2'), pal('#4a2618 #7a4428 #b0704a #d09a74 #ecc4a4'),
  ];
  const DH_MAT = [
    pal('#2c160c #4e2c16 #744420 #9a6434 #c08c58'), pal('#4a3a26 #85694a #b8966a #dcbf94 #f6e2c0'),
    pal('#121218 #22222c #363642 #52525e #74747e'), pal('#2a1210 #4e2018 #763428 #9a5038 #b87458'),
    pal('#4a4c58 #7a7e8a #b0b4bc #d8dade #f4f4f2'), pal('#5a400c #9a7418 #d0a832 #ecd070 #fcf0b8'),
    pal('#3a0c16 #7a1424 #b8352d #d9744f #f0b08a'), pal('#16203f #244084 #3569b0 #6499cc #a4cbe6'),
    pal('#0c2a1e #11503a #2a7f48 #74a865 #b6d39c'), pal('#4a2a08 #8a560a #cf961c #eec45a #fae3a0'),
    pal('#2a1030 #55204e #86386f #b06a8c #d8a6b8'),
  ];
  const [M_WOOD, M_PALE, M_IRON, M_BRICK, M_ENAM, M_GOLD, M_RED, M_BLUE, M_GREEN, M_MUST, M_PLUM] = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  const M_PAPER = 11;
  const DH_SKIN = [pal('#5a3428 #8a5640 #b87e5e #d6a682 #ecceb0'), pal('#3a2018 #64382a #8e5a40 #b07a58 #cea07e'), pal('#24140e #42261a #66402c #865a40 #a87a5a')];
  const DH_HAIR = [pal('#1e100a #3a2014 #5a3420 #7a4c30 #98684a'), pal('#0e0c12 #1a1820 #2a2832 #3e3c48 #56545e'), pal('#4a1e0c #8a3e18 #c8682a #e8985a #f4b888'), pal('#5a4418 #9a7a30 #d0aa58 #ecd08a #f8e6b8'), pal('#3a3a42 #5e5e68 #8a8a94 #b4b4bc #d4d4da')];
  const DH_TIME = {
    Evening: { amb: hx('#221c38'), wall: pal('#100e20 #19162e #231e3c #2e274a #3b3258'), sky: pal('#2c2a5a #4a3c6e #7a4c74 #c07468 #eaa870'), floor: pal('#140c10 #22141a #321e22 #46302e #5c4238') },
    Rainy: { amb: hx('#1e2432'), wall: pal('#0e1219 #161c26 #1f2733 #2a3442 #364252'), sky: pal('#2a3444 #36445a #46566e #5a6c84 #7486a0'), floor: pal('#120e10 #1e181a #2a2224 #3a302e #4c403a'), rain: 1 },
    'Starry Night': { amb: hx('#121630'), wall: pal('#080a18 #0e1224 #151a32 #1e2440 #283050'), sky: pal('#060a24 #0a1030 #10183e #18224c #22305c'), floor: pal('#0a080e #141018 #1e1822 #2a222c #383038'), moon: 1 },
    Snowfall: { amb: hx('#1a243c'), wall: pal('#0e1424 #182034 #222e46 #30405c #425676'), sky: pal('#1a2a48 #283e66 #3e5884 #607ea8 #8ea8cc'), floor: pal('#141016 #221a20 #34282e #483a3e #605054'), snow: 1 },
  };
  const DH_KEY = hx('#ffc878'), DH_SALT = 13;

  add({
    name: "Dolls' House", countTraits: ["Style","Time","Wallpaper","Rare Find"], seed: 0, sizes: [50], fps: 12,
    interactive: 'Tap a room to switch its lamp with a sparkle (tap the roof for chimney puffs), or drag to sweep a lantern beam across the rooms.',
    recipe: "A wooden dolls' house with its front swung open on a quiet evening in the playroom, every little room lit by its own tiny lamp while peg dolls potter between floors and a house cat naps by the hearth. Standard prints vary the architecture, paint, time of day, wallpapers and cast; rare editions transform it into a Haunted Manor, a laser-wireframe Neon Gridhouse or a zero-G Orbital Penthouse. Tap a room to switch its lamp or drag to sweep a lantern beam.",
    make(R, U, g) {
      const leg = legOf(g, "Dolls' House", ['Haunted Manor', 'Neon Gridhouse', 'Orbital Penthouse']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');

      const { n, d } = g, seed = R.int(1, 99999) ^ DH_SALT;
      const paintK = chooseU(g, mixU(seed, 11), 'Cream', [['Cream', 26], ['Rose', 18], ['Sage', 18], ['Blue', 16], ['Ochre', 12], ['White', 10]]);
      const roofK = chooseU(g, mixU(seed, 21), 'Red', [['Red', 32], ['Slate', 26], ['Green', 22], ['Brown', 20]]);
      const styleK = chooseU(g, mixU(seed, 27), 'Georgian', [['Georgian', 38], ['Mansard', 26], ['Cottage', 24], ['Victorian', 12]]);
      const timeK = chooseU(g, mixU(seed, 31), 'Evening', [['Evening', 36], ['Rainy', 24], ['Starry Night', 24], ['Snowfall', 16]]);
      const paperK = chooseU(g, mixU(seed, 41), 'Patchwork', [['Patchwork', 36], ['Stripes', 22], ['Sprigs', 20], ['Checks', 12], ['Dots', 10]]);
      const F = g.home ? 3 : (mixU(seed, 51) < 0.62 ? 3 : 2);
      const nDolls = g.home ? 3 : R.int(2, 5);
      const hasCat = g.home ? false : R.bool(0.32);
      const hs = g.home ? 1 : R.sign();
      const hallPos = g.home ? 1 : R.pick([0, 1, 1, 2]);
      const dir = g.home ? 1 : R.sign();
      const types = [];
      types[0] = g.home ? ['Kitchen', 'Sitting'] : R.shuffle(['Kitchen', 'Sitting']);
      const pool = g.home ? ['Bath', 'Nursery', 'Study'] : R.shuffle(['Bath', 'Nursery', 'Study']);
      const bedF = g.home ? 1 : R.int(1, F - 1);
      for (let f = 1; f < F; f++) types[f] = f === bedF ? ['Bedroom', pool.shift()] : [pool.shift(), pool.shift()];
      for (let f = 1; f < F; f++) if (!g.home && R() < 0.5) types[f].reverse();
      const paperOrder = g.home ? [0, 2, 3, 1, 5, 4] : R.shuffle([0, 1, 2, 3, 4, 5]);
      const cs = g.home ? 1 : R.sign();
      const curtMat = g.home ? M_RED : R.pick([M_RED, M_GREEN, M_MUST, M_PLUM]);
      const clothes = g.home ? [M_RED, M_BLUE, M_GREEN, M_MUST, M_PLUM] : R.shuffle([M_RED, M_BLUE, M_GREEN, M_MUST, M_PLUM]);

      // Legendary sub-traits (strictly from leg.R)
      let legMode = -1, lA = '', lB = '', lC = '', lSeed = 0;
      if (leg) {
        legMode = leg.id;
        leg.R(); leg.R();
        lSeed = leg.R.int(1, 99999);
        if (legMode === 0) {
          lA = wpick(leg.R, [['Harvest Gold', 34], ['Pale Silver', 33], ['Crimson Eclipse', 33]]);
          lB = wpick(leg.R, [['Ectoplasm', 34], ['Candlelight', 33], ['Violet Mist', 33]]);
          lC = wpick(leg.R, [['2 Spirits', 34], ['3 Spirits', 33], ['4 Spirits', 33]]);
          T(g, 'Moon', lA); T(g, 'Haunt', lB); T(g, 'Spirits', lC); T(g, 'Storeys', F + '-Floor');
        } else if (legMode === 1) {
          lA = wpick(leg.R, [['Cyan Magenta', 38], ['Amber Cyan', 34], ['Violet Laser', 28]]);
          lB = wpick(leg.R, [['Perspective Deck', 38], ['Circuit Spire', 34], ['Data Rain', 28]]);
          lC = wpick(leg.R, [['Holo-Sprites', 38], ['Cyber-Droids', 34], ['Hard-Light', 28]]);
          T(g, 'Matrix', lA); T(g, 'Grid', lB); T(g, 'Avatar', lC); T(g, 'Storeys', F + '-Floor');
        } else {
          lA = wpick(leg.R, [['Saturn Gold', 38], ['Neptune Azure', 34], ['Amethyst Exo', 28]]);
          lB = wpick(leg.R, [['Titanium White', 38], ['Obsidian Alloy', 34], ['Solarpunk Bio', 28]]);
          lC = wpick(leg.R, [['Warm Luxury', 38], ['Cryo Cyan', 34], ['Sunset Albedo', 28]]);
          T(g, 'Planet', lA); T(g, 'Module', lB); T(g, 'Atmosphere', lC); T(g, 'Storeys', F + '-Floor');
        }
      }
      const rf = leg ? { tier: 0, label: 'None', R: null } : rareOf(g, "Dolls' House", 'Weathercock', 'Attic Owl');
      if (!leg) {
        T(g, 'Style', styleK); T(g, 'House', paintK); T(g, 'Time', timeK); T(g, 'Wallpaper', paperK);
        T(g, 'Cast', nDolls + (hasCat ? ' Dolls · Cat' : ' Dolls'));
        T(g, 'Rare Find', rf.label);
      }

      const Tm = DH_TIME[timeK];
      let amb = Tm.amb, keyCol = DH_KEY, WL = Tm.wall, FLR = Tm.floor, SK = Tm.sky;
      let PT = DH_PAINT[paintK].map(c => mix(c, amb, 0.4));
      let TL = DH_ROOF[roofK].map(c => mix(c, amb, 0.3));
      let RAMPS = DH_MAT.concat(DH_PAPER);

      // Legendary theme overrides
      const HAUNT_GLOW = { Ectoplasm: hx('#4ee2e8'), Candlelight: hx('#ffaa44'), 'Violet Mist': hx('#c67ef8') };
      const HAUNT_MOON = { 'Harvest Gold': hx('#f2c868'), 'Pale Silver': hx('#dce8f4'), 'Crimson Eclipse': hx('#d64848') };
      const NG_PAL = {
        'Cyan Magenta': { bg0: hx('#050716'), bg1: hx('#0d0b28'), frame: hx('#36ecff'), frameHi: hx('#dcfeff'), frameDim: hx('#103c5c'), acc: hx('#ff40c2'), accHi: hx('#ffd4f4'), roomBg: hx('#080d22'), grid: hx('#142a52'), rampA: pal('#0e2a48 #1672a4 #36ecff #9af8ff #e8ffff'), rampB: pal('#3a0c32 #961e70 #ff40c2 #ff9ae0 #ffe8f8') },
        'Amber Cyan': { bg0: hx('#090614'), bg1: hx('#160e26'), frame: hx('#ffaa28'), frameHi: hx('#fff2b8'), frameDim: hx('#542c0c'), acc: hx('#38ecff'), accHi: hx('#dcfeff'), roomBg: hx('#100c20'), grid: hx('#2e2046'), rampA: pal('#3e1c0a #a45410 #ffaa28 #ffd87a #fff8d6'), rampB: pal('#0e2a48 #1672a4 #38ecff #9cf8ff #e8ffff') },
        'Violet Laser': { bg0: hx('#060516'), bg1: hx('#130c2c'), frame: hx('#be60ff'), frameHi: hx('#f0d6ff'), frameDim: hx('#3c1866'), acc: hx('#3ceeff'), accHi: hx('#e0feff'), roomBg: hx('#0b0922'), grid: hx('#22184e'), rampA: pal('#2c104c #7428b4 #be60ff #e2a8ff #f8eaff'), rampB: pal('#0c2c46 #1678a0 #3ceeff #a0f8ff #ecffff') },
      };
      const OP_PLANET = {
        'Saturn Gold': { p0: hx('#583416'), p1: hx('#9c682a'), p2: hx('#d8a454'), p3: hx('#f4d28a'), rim: hx('#ffe8a6'), ring: hx('#f6e8c6') },
        'Neptune Azure': { p0: hx('#0e2658'), p1: hx('#1e529e'), p2: hx('#4488dc'), p3: hx('#8ecaff'), rim: hx('#a4ecff'), ring: hx('#ccf4ff') },
        'Amethyst Exo': { p0: hx('#34124a'), p1: hx('#642882'), p2: hx('#a64ebc'), p3: hx('#e094e8'), rim: hx('#f4bcf8'), ring: hx('#f8d6fc') },
      };
      const OP_MOD = {
        'Titanium White': { hull: pal('#364256 #6a7a92 #a8b8ce #dce8f6 #f8fcff'), wall: pal('#141c2c #223048 #384c6c #5a749a #96b0d0'), trim: hx('#36e4ff') },
        'Obsidian Alloy': { hull: pal('#141824 #283044 #46526e #7a8aa6 #c0d0e4'), wall: pal('#101420 #1c2234 #2e3852 #4a5878 #7c8eaa'), trim: hx('#f0b848') },
        'Solarpunk Bio': { hull: pal('#2c4246 #507076 #86a8aa #c2dada #eef8f6'), wall: pal('#122424 #1e3c3a #305a54 #4e8074 #86b4a4'), trim: hx('#4ae498'), bio: true },
      };
      const OP_ATMO = {
        'Warm Luxury': { key: hx('#ffd07a'), strip: hx('#fff2c8'), amb: hx('#141830') },
        'Cryo Cyan': { key: hx('#66e4ff'), strip: hx('#dcfaff'), amb: hx('#0c182c') },
        'Sunset Albedo': { key: hx('#ff9e66'), strip: hx('#ffe2c4'), amb: hx('#1c142c') },
      };

      if (legMode === 0) {
        // Haunted Manor
        amb = hx('#120c22'); keyCol = HAUNT_GLOW[lB];
        WL = pal('#0a0818 #140e28 #1e163a #2c2250 #3e3268');
        FLR = pal('#0a0812 #14101e #1e182c #2c243e #3e3454');
        SK = pal('#0a081c #161032 #26184c #3c266a #583a88');
        PT = pal('#161426 #26223c #3c3658 #585078 #7a729a');
        TL = pal('#0c0a18 #1a162c #2c2644 #443c60 #645c84');
        RAMPS = RAMPS.map(r => r.map(c => mix(c, amb, 0.35)));
      } else if (legMode === 1) {
        // Neon Gridhouse: Tron-like laser wireframe cutaway on deep indigo void
        const NG = NG_PAL[lA];
        amb = NG.bg0; keyCol = NG.frame;
        WL = [NG.bg0, NG.bg1, NG.grid, NG.frameDim, NG.frame];
        FLR = WL; SK = WL;
        PT = NG.rampA; TL = NG.rampB;
        RAMPS = RAMPS.map((r, idx) => idx >= M_PAPER ? [NG.bg0, NG.roomBg, NG.grid, NG.frameDim, NG.frame] : (idx % 2 === 0 ? NG.rampA : NG.rampB));
      } else if (legMode === 2) {
        // Orbital Penthouse: Sleek zero-G space station pod overlooking ringed planet
        const OM = OP_MOD[lB], OA = OP_ATMO[lC];
        amb = OA.amb; keyCol = OA.key;
        WL = pal('#050818 #080e24 #0d1636 #14224c #1e3268');
        FLR = pal('#101624 #1c263a #2e3c56 #4c5e7c #8296b4');
        SK = WL;
        PT = OM.hull; TL = OM.hull;
        const bioRamp = pal('#0e3226 #1c6244 #34a068 #6cd28c #b8f6c4');
        RAMPS = RAMPS.map((r, idx) => {
          if (idx >= M_PAPER) return OM.wall;
          if (OM.bio && (idx === M_GREEN || idx === M_PLUM)) return bioRamp;
          if (idx === M_GOLD || idx === M_MUST) return pal('#5a3e0e #9c6e1c #dca838 #f8d87a #fff6cc');
          if (idx === M_BLUE || idx === M_ENAM) return pal('#143452 #246894 #44a8d8 #8ee0ff #e2faff');
          if (idx === M_RED || idx === M_BRICK) return OM.bio ? bioRamp : pal('#381a30 #6e3050 #b05674 #e08ca0 #fad0d8');
          return OM.hull;
        });
      }
      const ink = mix(amb, DARK_TINT, 0.6);

      // ---- Geometry: F floors ----
      const ih = F === 3 ? 9 : 13, yTop = 45 - F * (ih + 2);
      const fsY = f => 44 - f * (ih + 2), ceilY = f => fsY(f) - ih + 1;
      const hx0 = hs > 0 ? 3 : 5, hx1 = hx0 + 41, ix0 = hx0 + 2;
      const cx = (hx0 + hx1) / 2;
      const RW = F === 3 ? 12 : 11;
      const HW = (hx1 - hx0 - 3) - 2 * RW - 4;
      const slots = hallPos === 0 ? ['H', 'A', 'B'] : hallPos === 1 ? ['A', 'H', 'B'] : ['A', 'B', 'H'];
      const spans = []; { let x = ix0; for (const s of slots) { const w = s === 'H' ? HW : RW; spans.push([s, x, x + w - 1]); x += w + 2; } }
      const hall = spans.find(s => s[0] === 'H'), run = HW - 1, rise = ih + 2;
      const xFoot = dir > 0 ? hall[1] : hall[2], xTopL = xFoot + dir * run;
      const stepY = (f, c) => fsY(f) - Math.round((c + 1) * rise / run);
      const stairY = (f, x) => { const c = (x - xFoot) * dir; return c < 0 ? fsY(f) : c >= run - 1 ? fsY(f + 1) : stepY(f, c); };

      // ---- Room material maps ----
      const mat = new Int16Array(n * n).fill(-1), emL = new Uint32Array(n * n), emD = new Uint32Array(n * n), roomMap = new Int16Array(n * n).fill(-1);
      const rooms = [];
      const PATS = ['Stripes', 'Sprigs', 'Checks', 'Dots'];
      let cur = null, rflip = false;
      const X_ = u => (rflip ? cur.x1 - u : cur.x0 + u);
      const inR = (x, y) => x >= cur.x0 && x <= cur.x1 && y >= cur.y0 && y <= cur.y1;
      const mp = (u, y, m, s) => { const x = X_(u); if (!inR(x, y)) return; const i = y * n + x; mat[i] = m * 8 + s; emL[i] = 0; };
      const mr = (u, y, w, h, m, s) => { for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) mp(u + k, y + j, m, s); };
      const me = (u, y, cl, cd) => { const x = X_(u); if (!inR(x, y)) return; const i = y * n + x; emL[i] = cl; emD[i] = cd; };
      const SHADE = legMode === 0 ? keyCol : legMode === 1 ? NG_PAL[lA].acc : legMode === 2 ? OP_ATMO[lC].key : hx('#f0b058');
      const BULB = legMode === 0 ? hx('#e8fcff') : legMode === 1 ? NG_PAL[lA].frameHi : legMode === 2 ? OP_ATMO[lC].strip : hx('#fff2cc');
      const SHADE_D = mix(hx('#6a4a30'), amb, 0.5), BULB_D = mix(hx('#7a7e8a'), amb, 0.55);

      function pendant(u) { const y0 = cur.y0; mp(u, y0, M_IRON, 1); me(u - 1, y0 + 1, SHADE, SHADE_D); me(u, y0 + 1, SHADE, SHADE_D); me(u + 1, y0 + 1, SHADE, SHADE_D); me(u, y0 + 2, BULB, BULB_D); cur.lamp = [X_(u), y0 + 2]; }

      let ri = 0;
      for (let f = 0; f < F; f++) for (const [s, x0, x1] of spans) {
        const y0 = ceilY(f), y1 = fsY(f), type = s === 'H' ? (f < F - 1 ? 'Hall' : 'Landing') : types[f][s === 'A' ? 0 : 1];
        const room = { type, f, x0, x1, y0, y1, lamp: [x0 + 3, y0 + 2], fire: null, spots: {}, tog: 0, flash: -9, id: rooms.length };
        rooms.push(room); cur = room; rflip = false;
        const W = x1 - x0 + 1, pk = s === 'H' ? 0 : ri++;
        const pm = M_PAPER + paperOrder[(f * 2 + pk + (s === 'H' ? 3 : 0)) % 6];
        const pat = paperK === 'Patchwork' ? PATS[(Math.floor(K.hash(f, x0, seed) * 4) + (g.home ? f * 3 + pk : 0)) % 4] : paperK;
        const tiled = type === 'Kitchen' || type === 'Bath';
        for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
          const u = x - x0, v = y - y0, i = y * n + x;
          roomMap[i] = room.id;
          let m = pm, st = 2;
          if (legMode === 1) {
            // Neon Gridhouse: cyber-indigo room interior with crisp laser micro-grid
            st = (u % 3 === 0 || v % 3 === 0) ? 2 : 1;
            if (y === y1) st = 3;
          } else if (legMode === 2) {
            // Orbital Penthouse: sleek space-station interior with panoramic rear viewport window strip
            if (v === 0) st = 4;
            else if (v >= 1 && v <= 3 && u >= 1 && u <= W - 2) st = 0; // dark space viewport strip
            else if (y === y1) st = (x % 3 === 0) ? 1 : 2;
            else st = 2;
          } else if (y === y1) {
            if (tiled) { m = type === 'Kitchen' ? M_IRON : M_ENAM; st = (x + y) % 2 ? (type === 'Kitchen' ? 1 : 2) : 4; }
            else { m = M_WOOD; st = (x + f * 3) % 6 === 0 ? 1 : 2; }
          } else if (y === y1 - 1) { m = M_WOOD; st = 1; }
          else if (v === 0) st = 1;
          else if (pat === 'Stripes') st = (u >> 1) & 1 ? 1 : 2;
          else if (pat === 'Checks') st = ((u >> 1) + (v >> 1)) & 1 ? 1 : 2;
          else if (pat === 'Dots') st = ((u + (((v / 3) | 0) & 1) * 2) % 4 === 1 && v % 3 === 2) ? 3 : 2;
          else if (pat === 'Sprigs') { const a = (u + (((v / 4) | 0) & 1) * 2) % 4, b = v % 4; if (a === 1 && b === 2) { m = M_RED; st = 2; } else if (a === 1 && b === 3) { m = M_GREEN; st = 2; } }
          mat[i] = m * 8 + st;
        }
        rflip = !g.home && K.hash(f, x0, seed + 7) < 0.5;
        const fy = y1, y0r = y0;
        if (type === 'Kitchen') {
          mr(0, fy - 5, 6, 1, M_IRON, 3); mr(1, fy - 4, 5, 4, M_IRON, 1); mr(2, fy - 3, 3, 2, M_IRON, 2);
          mp(1, fy, M_IRON, 0); mp(5, fy, M_IRON, 0);
          me(2, fy - 2, hx('#ff8a30'), hx('#c05020')); me(3, fy - 2, hx('#ffa040'), hx('#c05020')); me(4, fy - 2, hx('#ff8a30'), hx('#c05020'));
          for (let y = y0r; y < fy - 5; y++) mp(4, y, M_IRON, 1);
          mr(1, fy - 7, 3, 2, M_RED, 2); mr(1, fy - 7, 3, 1, M_RED, 3); mp(0, fy - 6, M_RED, 1);
          room.pot = [X_(2), fy - 8];
          mr(W - 5, fy - 3, 5, 1, M_PALE, 3); mr(W - 5, fy - 2, 5, 1, M_PALE, 1); mp(W - 5, fy - 1, M_PALE, 1); mp(W - 1, fy - 1, M_PALE, 1);
          mr(W - 4, fy - 5, 2, 2, M_BLUE, 2); mp(W - 4, fy - 5, M_BLUE, 3); mp(W - 2, fy - 4, M_ENAM, 3);
          mr(7, y0r + 2, 2, 2, M_RED, 3); mp(7, y0r + 1, M_IRON, 2);
          pendant(W - 3);
          room.spots.stove = X_(7); room.spots.table = X_(W - 3);
        } else if (type === 'Sitting') {
          mr(0, fy - 4, 5, 4, M_BRICK, 2); mr(1, fy - 3, 3, 3, M_BRICK, 0); mr(0, fy - 5, 5, 1, M_WOOD, 3);
          mp(0, fy - 4, M_BRICK, 1); mp(4, fy - 4, M_BRICK, 3);
          mp(1, fy - 6, M_GOLD, 3); mp(3, fy - 6, M_ENAM, 3); mp(4, fy - 6, M_GOLD, 2);
          room.fire = [X_(2), fy - 2]; room.fireU = rflip ? -1 : 1;
          const ch = [M_RED, M_GREEN, M_BLUE, M_MUST, M_PLUM][g.home ? 0 : Math.floor(K.hash(f, 3, seed) * 5)];
          mr(W - 5, fy - 5, 5, 3, ch, 2); mr(W - 5, fy - 5, 5, 1, ch, 3); mr(W - 5, fy - 3, 1, 2, ch, 3); mr(W - 1, fy - 3, 1, 2, ch, 1); mr(W - 4, fy - 2, 3, 1, ch, 3);
          mp(W - 5, fy - 1, M_WOOD, 1); mp(W - 1, fy - 1, M_WOOD, 1);
          for (let u = 0; u < W - 5; u++) mp(u, fy, ch === M_RED ? M_MUST : M_RED, u % 2 ? 1 : 2);
          pendant(W - 3);
          room.spots.chair = X_(W - 3);
          room.catSpot = [X_(5), fy];
        } else if (type === 'Bedroom') {
          const q = g.home ? M_BLUE : [M_BLUE, M_RED, M_GREEN, M_PLUM][Math.floor(K.hash(f, 5, seed) * 4)];
          mr(1, fy - 5, 1, 5, M_WOOD, 2); mp(1, fy - 6, M_WOOD, 3); mr(8, fy - 3, 1, 3, M_WOOD, 2);
          mr(2, fy - 3, 2, 1, M_ENAM, 3);
          for (let u = 2; u < 8; u++) { mp(u, fy - 2, q, (u % 2) ? 3 : 2); mp(u, fy - 1, q, 1); }
          mr(W - 2, fy - 2, 2, 1, M_WOOD, 3); mr(W - 2, fy - 1, 2, 1, M_WOOD, 1);
          mp(W - 2, fy - 3, M_GOLD, 2);
          me(W - 2, fy - 4, SHADE, SHADE_D); me(W - 1, fy - 4, SHADE, SHADE_D); me(W - 2, fy - 5, SHADE, SHADE_D); me(W - 1, fy - 5, SHADE, SHADE_D);
          cur.lamp = [X_(W - 1.5), fy - 4];
          mr(3, y0r + 1, 4, 3, M_GOLD, 2); mr(4, y0r + 2, 2, 1, M_GREEN, 3);
          room.spots.bed = X_(5); room.pillow = [X_(2), X_(3), fy - 3]; room.quilt = q; room.bedU = [X_(4), X_(7)];
        } else if (type === 'Bath') {
          mr(1, fy - 3, 7, 1, M_ENAM, 4); mr(1, fy - 2, 7, 1, M_ENAM, 3); mr(2, fy - 1, 5, 1, M_ENAM, 2);
          mp(2, fy, M_GOLD, 2); mp(6, fy, M_GOLD, 2); mp(7, fy - 4, M_GOLD, 3); mp(7, fy - 5, M_GOLD, 2);
          mr(W - 3, y0r + 2, 3, 3, M_GOLD, 2); mr(W - 2, y0r + 3, 1, 1, M_BLUE, 4);
          pendant(4);
          room.spots.mirror = X_(W - 2);
        } else if (type === 'Study') {
          mr(0, y0r + 1, 5, fy - y0r - 1, M_WOOD, 1);
          const BK = [M_RED, M_BLUE, M_GREEN, M_MUST, M_PLUM];
          for (let sh = y0r + 3; sh < fy; sh += 3) { mr(0, sh, 5, 1, M_WOOD, 3); for (let u = 1; u < 4; u++) { const hgt = K.hash(u, sh, seed) < 0.6 ? 2 : 1; mr(u, sh - hgt, 1, hgt, BK[Math.floor(K.hash(sh, u, seed + 3) * 5)], 2); } }
          mr(W - 5, fy - 3, 5, 1, M_WOOD, 3); mr(W - 5, fy - 2, 1, 2, M_WOOD, 1); mr(W - 1, fy - 2, 1, 2, M_WOOD, 1);
          mp(W - 2, fy - 4, M_GOLD, 2); me(W - 3, fy - 5, SHADE, SHADE_D); me(W - 2, fy - 5, SHADE, SHADE_D);
          cur.lamp = [X_(W - 2.5), fy - 4];
          room.spots.desk = X_(W - 4); room.spots.books = X_(6);
        } else if (type === 'Nursery') {
          mr(1, fy - 4, 6, 1, M_PALE, 3); mr(1, fy - 4, 1, 4, M_PALE, 2); mr(6, fy - 4, 1, 4, M_PALE, 2);
          for (let u = 2; u < 6; u++) mp(u, fy - 3, M_PALE, u % 2 ? 1 : 3);
          mr(2, fy - 2, 4, 1, M_ENAM, 3); mr(2, fy - 1, 4, 1, M_PALE, 1);
          mr(W - 4, fy - 2, 3, 2, M_RED, 2); mr(W - 4, fy - 2, 3, 1, M_RED, 3); mr(W - 3, fy - 4, 2, 2, M_BLUE, 3); mp(W - 3, fy - 4, M_ENAM, 4);
          pendant(4);
          room.spots.cot = X_(8);
        } else if (type === 'Landing') {
          mr(1, y0r + 1, 3, fy - y0r - 1, M_WOOD, 2); mr(1, y0r + 1, 3, 1, M_WOOD, 3); mp(2, y0r + 2, M_ENAM, 4);
          mr(2, y0r + 4, 1, fy - y0r - 6, M_WOOD, 0);
          room.clock = [X_(2), y0r + 4, fy - 3];
          mr(W - 3, fy - 2, 2, 2, M_BRICK, 3); mr(W - 4, fy - 4, 4, 2, M_GREEN, 2); mp(W - 3, fy - 5, M_GREEN, 3);
          pendant(Math.floor(W / 2) + 1);
        } else {
          rflip = false; pendant(dir > 0 ? 1 : W - 2);
        }
      }

      // Stairs
      const hallRooms = rooms.filter(r => r.type === 'Hall');
      for (const hr of hallRooms) {
        const f = hr.f;
        for (let c = 0; c < run; c++) {
          const x = xFoot + dir * c, ty = stepY(f, c);
          for (let y = ty; y < Math.min(fsY(f), ty + 3); y++) { const i = y * n + x; mat[i] = (y === ty ? M_WOOD * 8 + 3 : y === ty + 1 ? M_WOOD * 8 + 2 : M_WOOD * 8 + 1); emL[i] = 0; roomMap[i] = hr.id; }
          if (c === 0) for (let y = ty - 3; y < ty; y++) { const i = y * n + x; mat[i] = M_WOOD * 8 + (y === ty - 3 ? 4 : 2); emL[i] = 0; }
          { const y = ty - 3, i = y * n + x; if (y > ceilY(f) && !emL[i]) mat[i] = M_WOOD * 8 + 3; }
          for (let y = fsY(f + 1) + 1; y < ty; y++) { const i = y * n + x; mat[i] = M_WOOD * 8 + 0; emL[i] = 0; roomMap[i] = hr.id; }
        }
      }

      // Prebake lit/dark room cell arrays
      const ramp = (m, s) => RAMPS[m][clamp(s, 0, 4)];
      for (const r of rooms) {
        const cells = [];
        for (let i = 0; i < n * n; i++) if (roomMap[i] === r.id) cells.push(i);
        r.cells = Int32Array.from(cells); r.lit = new Uint32Array(cells.length); r.dark = new Uint32Array(cells.length);
        const [lx, ly] = r.lamp;
        cells.forEach((i, k) => {
          const x = i % n, y = (i / n) | 0;
          if (emL[i]) { r.lit[k] = emL[i]; r.dark[k] = emD[i]; return; }
          const m = mat[i] >> 3, s = mat[i] & 7;
          const rl = Math.hypot(x - lx, (y - ly) * 1.25);
          let b = rl < 2.4 ? 2 : rl < 5.5 ? 1 : rl < 9.5 ? 0 : -1, fb = null;
          if (r.fire) { const rf = Math.hypot(x - r.fire[0], (y - r.fire[1]) * 1.2); fb = rf < 2.6 ? 1 : rf < 5.5 ? 0 : null; }
          if (fb !== null && fb > b) b = fb;
          if (legMode === 1) {
            // Neon Gridhouse: glowing laser-wireframe furniture on deep cyber-indigo grid
            const NG = NG_PAL[lA], isBg = m >= M_PAPER;
            if (isBg) {
              const isGrid = s === 2, isFloor = s === 3;
              r.lit[k] = isFloor ? mix(NG.frameDim, NG.frame, 0.38) : isGrid ? mix(NG.roomBg, NG.grid, 0.72) : NG.roomBg;
              r.dark[k] = isGrid ? mix(NG.bg0, NG.grid, 0.3) : NG.bg0;
            } else {
              const wireEdge = s >= 3 || (x === r.x0 || y === r.y1);
              r.lit[k] = wireEdge ? RAMPS[m][clamp(s, 2, 4)] : mix(RAMPS[m][1], NG.roomBg, 0.45);
              r.dark[k] = mix(RAMPS[m][1], NG.bg0, 0.68);
            }
          } else if (legMode === 2) {
            // Orbital Penthouse: panoramic space-viewport back wall + crisp smart-LED illuminated titanium rooms
            const OM = OP_MOD[lB], OA = OP_ATMO[lC], isBg = m >= M_PAPER;
            if (isBg && s === 0) {
              // Panoramic space window inside room (tiny star glints!)
              const stStar = K.hash(x, y, lSeed + 17) > 0.92;
              r.lit[k] = stStar ? hx('#d8f0ff') : hx('#070d22');
              r.dark[k] = stStar ? hx('#7a9ec8') : hx('#050818');
            } else if (isBg && s === 4) {
              // Sleek overhead smart-LED ceiling light strip
              r.lit[k] = OA.strip;
              r.dark[k] = mix(OM.wall[1], amb, 0.5);
            } else {
              r.lit[k] = b >= 0 ? mix(ramp(m, s + b), OA.key, 0.08 + 0.06 * b) : mix(ramp(m, s), amb, 0.16);
              r.dark[k] = mix(ramp(m, s - 1), amb, 0.55);
            }
          } else if (legMode === 0) {
            r.lit[k] = b >= 0 ? mix(ramp(m, s + b - 1), keyCol, 0.16 + 0.08 * b) : mix(ramp(m, s - 1), amb, 0.35);
            r.dark[k] = mix(ramp(m, s - 1), amb, 0.65);
          } else {
            r.lit[k] = b >= 0 ? mix(ramp(m, s + b), keyCol, 0.05 + 0.05 * b) : mix(ramp(m, s - 1), amb, 0.2);
            r.dark[k] = fb !== null ? mix(ramp(m, s + fb - 1), keyCol, 0.08) : mix(ramp(m, s - 1), amb, 0.5);
          }
        });
      }

      // ---- Static playroom / exterior background + house shell ----
      const bg = new Uint32Array(n * n), B = { n, d: bg };
      const opStars = [];
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        let c;
        if (legMode === 0) {
          c = y >= 46 ? FLR[1] : SK[clamp(Math.floor(y / 10), 0, 4)];
        } else if (legMode === 1) {
          // Neon Gridhouse: deep indigo cyber-void + receding Tron perspective deck / circuit spire
          const NG = NG_PAL[lA];
          if (y >= 45) {
            const dy = y - 44;
            const px = (x - 25) / (dy + 3) * 7;
            const vLine = Math.abs(px - Math.round(px)) < 0.16;
            const hLine = y === 45 || y === 47 || y === 49;
            c = (vLine || hLine) ? mix(NG.bg1, NG.frame, hLine && vLine ? 0.85 : 0.52) : NG.bg0;
          } else {
            c = mix(NG.bg0, NG.bg1, y / 45);
            if (lB === 'Circuit Spire' && (x === 1 || x === n - 2 || y === 1) && ((x + y) & 1) === 0) c = mix(c, NG.acc, 0.45);
            if (lB === 'Perspective Deck' && (x % 8 === 0 || y % 8 === 0)) c = mix(c, NG.grid, 0.5);
          }
        } else if (legMode === 2) {
          // Orbital Penthouse: deep space void + massive curved ringed planet + lower orbital truss
          const OP = OP_PLANET[lA];
          if (y >= 46) {
            const tr = ((x + y) % 4 === 0) || y === 46;
            c = y === 46 ? PT[3] : tr ? FLR[2] : FLR[0];
          } else {
            c = mix(hx('#050818'), hx('#0d1636'), y / 46);
            const plX = cs > 0 ? 22 : 28, plY = 17, plR = 14.5;
            const dist = Math.hypot(x - plX, y - plY);
            if (dist < plR + 2.4 && dist >= plR) {
              c = mix(c, OP.rim, clamp(1 - (dist - plR) / 2.4, 0, 1) * 0.78);
            } else if (dist < plR) {
              const band = Math.sin((y - plY) * 0.55 + Math.sin(x * 0.2 + lSeed) * 1.1);
              const litP = clamp((plR - dist) * 0.14 + (y < plY - 2 ? 0.35 : 0.08), 0, 1);
              c = dist > plR - 1.3 ? OP.rim : band > 0.52 ? OP.p3 : (litP > 0.55 ? OP.p2 : litP > 0.25 ? OP.p1 : OP.p0);
            }
            // Sweeping tilted planetary ring curving right through the panoramic glass dome & flanks!
            const rx = (x - plX) * 0.94 + (y - 9) * 0.34, ry = -(x - plX) * 0.34 + (y - 9) * 0.94;
            if (Math.abs(ry) < 1.25 && Math.abs(rx) > 8 && Math.abs(rx) < 28 && (dist > plR || ry > -0.2)) {
              c = Math.abs(ry) < 0.55 ? OP.ring : mix(c, OP.ring, 0.58);
            }
          }
        } else {
          if (y >= 47) { const row = y - 47; c = FLR[row === 0 ? 1 : (x + row * 7) % 11 === 0 ? 1 : 2]; }
          else if (y >= 43) c = y === 43 ? WL[3] : FLR[1];
          else c = WL[(x >> 2) & 1 ? 1 : 2];
        }
        bg[y * n + x] = c;
      }

      // Playroom window (standard) OR Haunted Moon / Circuit Spires / Orbital Stars
      const wx0 = cs > 0 ? 0 : n - 13, wy1 = 11;
      if (legMode < 0) {
        for (let y = 0; y <= wy1; y++) for (let x = wx0; x < wx0 + 13; x++) {
          const lx = x - wx0, fr = lx === 0 || lx === 12 || lx === 6 || y === wy1 || y === 5;
          let c = fr ? WL[4] : SK[clamp(Math.floor(y / 2.4), 0, 4)];
          if (Tm.moon && !fr && Math.hypot(lx - 3.5, y - 2.5) < 1.6) c = hx('#e4e8d4');
          if (Tm.moon && !fr && ((lx === 9 && y === 2) || (lx === 10 && y === 8) || (lx === 2 && y === 8))) c = hx('#98a2c8');
          bg[y * n + x] = c;
        }
        const CU = DH_MAT[curtMat].map(c => mix(c, amb, 0.45));
        for (let y = 0; y <= wy1 + 1; y++) for (const cxw of [wx0 - 1, wx0 + 13]) for (let k = 0; k < 2; k++) {
          const x = cxw + (cxw < wx0 ? -k : k); if (x < 0 || x >= n) continue;
          bg[y * n + x] = CU[(k + (y >> 1)) % 2 ? 1 : 2];
        }
      } else if (legMode === 0) {
        // Huge glowing haunted moon behind the roof
        const moonX = cs > 0 ? 9 : n - 10, moonY = 8, mCol = HAUNT_MOON[lA];
        X.disc(B, moonX, moonY, 6.2, (x, y) => {
          const dist = Math.hypot(x - moonX, y - moonY);
          if (lA === 'Crimson Eclipse' && Math.hypot(x - moonX + 1.2, y - moonY + 0.5) < 4.5) return hx('#48101c');
          return dist < 4.5 ? mCol : mix(mCol, SK[2], 0.35);
        });
        // Dead gnarled tree branches on side opposite moon
        const tx = cs > 0 ? n - 3 : 2;
        X.line(B, tx, 46, tx, 14, ink); X.line(B, tx, 24, tx - cs * 5, 18, ink); X.line(B, tx, 18, tx - cs * 4, 12, ink);
      } else if (legMode === 1) {
        // Neon Gridhouse: Circuit Spire twin cyber towers or glowing matrix corner stars
        const NG = NG_PAL[lA];
        if (lB === 'Circuit Spire') {
          for (const tx of [1, n - 2]) {
            X.line(B, tx, 45, tx, 6, NG.frameDim);
            put(B, tx, 5, NG.accHi); put(B, tx, 10, NG.frame);
          }
        }
      } else if (legMode === 2) {
        // Orbital Penthouse: crisp space stars around the ringed planet
        const plX = cs > 0 ? 22 : 28, plY = 17, plR = 14.5;
        for (let i = 0; i < 28; i++) {
          const sx = Math.floor(K.hash(i, 1, lSeed) * n), sy = Math.floor(K.hash(i, 2, lSeed) * 44);
          if (Math.hypot(sx - plX, sy - plY) > plR + 1.8) {
            opStars.push([sx, sy, K.hash(i, 3, lSeed) * TAU, hx('#dceeff')]);
            bg[sy * n + sx] = hx('#8ab4de');
          }
        }
      }

      // Roof, Chimney / Cyber Antenna / Orbital Observation Dome, and Architecture
      const ryTop = F === 3 ? 3 : 4, eaveY = yTop - 1, hwE = (hx1 - hx0) / 2 + 2.5;
      const chx = Math.round(cx + cs * 11) - 2;
      const effStyle = legMode === 0 ? 'Victorian' : styleK;
      const attic = legMode === 0 ? keyCol : legMode === 1 ? NG_PAL[lA].acc : legMode === 2 ? OP_ATMO[lC].key : hx('#e8a858');
      const atticHi = legMode === 0 ? hx('#ffffff') : legMode === 1 ? NG_PAL[lA].frameHi : legMode === 2 ? OP_ATMO[lC].strip : hx('#ffd890');
      const atticCells = [];

      if (legMode === 1) {
        // Neon Gridhouse: Razor-sharp laser-wireframe pitched roof truss + digital antenna beacon!
        const NG = NG_PAL[lA];
        // Digital relay spire (where chimney sits)
        for (let y = Math.max(0, ryTop - 3); y < eaveY; y++) {
          if (chx + 1 >= 0 && chx + 1 < n) bg[y * n + chx + 1] = (y === Math.max(0, ryTop - 3)) ? NG.accHi : NG.acc;
        }
        for (let y = ryTop; y <= eaveY; y++) {
          const k = eaveY - y, hw = hwE - k * 1.18;
          for (let x = 0; x < n; x++) {
            const dx = Math.abs(x + 0.5 - cx - 0.5);
            if (dx > hw) continue;
            const onEdge = k === 0 || y === ryTop || dx > hw - 1.1;
            const truss = (Math.abs(x - Math.round(cx)) % 6 === 0) || (k % 3 === 0);
            bg[y * n + x] = onEdge ? NG.frame : truss ? NG.frameDim : NG.roomBg;
          }
        }
        // Central glowing holographic attic diamond node
        const wy = eaveY - 4;
        for (let y = wy - 2; y <= wy + 2; y++) for (let x = Math.floor(cx) - 2; x <= Math.ceil(cx) + 2; x++) {
          const md = Math.abs(x - Math.round(cx)) + Math.abs(y - wy);
          if (md <= 2) {
            bg[y * n + x] = md === 2 ? NG.frameHi : md === 1 ? NG.acc : NG.accHi;
            if (md < 2) atticCells.push(y * n + x);
          }
        }
      } else if (legMode === 2) {
        // Orbital Penthouse: Sleek panoramic glass & titanium Observation Dome Cupola + comms spire!
        const OM = OP_MOD[lB], OA = OP_ATMO[lC];
        const domeW = (hx1 - hx0) / 2 - 1, domeH = eaveY - ryTop + 2;
        for (let y = ryTop - 1; y <= eaveY; y++) {
          if (y < 0) continue;
          const v = clamp((eaveY - y) / domeH, 0, 1);
          const hw = Math.sqrt(Math.max(0, 1 - v * v)) * domeW;
          for (let x = 0; x < n; x++) {
            const dx = Math.abs(x + 0.5 - cx - 0.5);
            if (dx > hw + 1.2) continue;
            let c;
            if (y === eaveY) c = PT[4]; // pressurized titanium rim flange
            else if (dx > hw - 0.5 || v > 0.88) c = x < cx ? PT[4] : PT[2]; // titanium cupola frame
            else if (Math.abs(dx - hw * 0.45) < 0.65) c = PT[3]; // curved structural rib
            else {
              // Transparent panoramic glass cupola showing the curved ringed planet & stars behind it + crisp specular arc!
              const spec = x < cx - 1 && Math.abs(dx - hw * 0.72) < 1.0 && y > ryTop;
              c = spec ? mix(bg[y * n + x], hx('#e4f8ff'), 0.72) : mix(bg[y * n + x], OA.key, (1 - v) * 0.16);
              atticCells.push(y * n + x);
            }
            bg[y * n + x] = c;
          }
        }
        // Orbital docking/comms beacon spire at apex
        const apx = Math.round(cx);
        for (let y = Math.max(0, ryTop - 3); y < ryTop; y++) bg[y * n + apx] = y === Math.max(0, ryTop - 3) ? OM.trim : PT[4];
      } else {
        for (let y = Math.max(0, ryTop - 3); y < eaveY; y++) for (let x = chx; x < chx + 4; x++) {
          if (x < 0 || x >= n) continue;
          bg[y * n + x] = ((x - chx + (y >> 1) * 2) % 4 === 0 || y % 2 === 0 ? mix(DH_MAT[M_BRICK][1], amb, 0.35) : mix(DH_MAT[M_BRICK][2], amb, 0.35));
        }
        if (ryTop - 3 >= 0) for (let x = chx - 1; x < chx + 5; x++) if (x >= 0 && x < n) bg[(ryTop - 3) * n + x] = PT[2];

        const hwAt = y => {
          const k = eaveY - y;
          if (effStyle === 'Mansard') return k <= eaveY - ryTop - 2 ? hwE - k * 0.45 : hwE - (eaveY - ryTop - 2) * 0.45 - (k - (eaveY - ryTop - 2)) * 3;
          return hwE - k * (effStyle === 'Cottage' ? 1.25 : 1.15);
        };
        const snowCol = hx('#e4f0fc');
        for (let y = ryTop; y <= eaveY; y++) {
          const hw = hwAt(y), k = eaveY - y;
          for (let x = 0; x < n; x++) {
            const dx = Math.abs(x + 0.5 - cx - 0.5);
            if (dx > hw) continue;
            let c;
            if (k === 0) c = Tm.snow && legMode < 0 ? snowCol : PT[3];
            else if (y === ryTop) c = Tm.snow && legMode < 0 ? snowCol : TL[3];
            else if (dx > hw - 1) c = x < cx ? TL[3] : TL[1];
            else c = k % 2 === 0 ? ((x + (k >> 1) * 2) % 4 === 0 ? TL[0] : TL[1]) : TL[2];
            bg[y * n + x] = c;
          }
        }

        if (effStyle === 'Georgian') {
          const apex = Math.max(1, ryTop - 2), gh = eaveY - apex, gw = 10;
          for (let y = apex; y < eaveY; y++) {
            const hw = (y - apex) / gh * gw + 0.5;
            for (let x = Math.floor(cx - hw - 2); x <= Math.ceil(cx + hw + 2); x++) {
              const dx = Math.abs(x + 0.5 - cx - 0.5); if (x < 0 || x >= n) continue;
              if (dx <= hw - 1) bg[y * n + x] = PT[2];
              else if (dx <= hw + 0.6) bg[y * n + x] = PT[4];
              else if (dx <= hw + 2) bg[y * n + x] = TL[x < cx ? 3 : 1];
            }
          }
          const wy = eaveY - 4;
          for (let y = wy - 2; y <= wy + 2; y++) for (let x = Math.floor(cx) - 2; x <= Math.ceil(cx) + 2; x++) {
            const r = Math.hypot(x + 0.5 - cx - 0.5, y - wy);
            if (r < 2.3) {
              const isBar = (x === Math.round(cx) || y === wy);
              bg[y * n + x] = isBar ? PT[4] : (r < 1.2 ? atticHi : attic);
              if (!isBar) atticCells.push(y * n + x);
            } else if (r < 3) bg[y * n + x] = PT[3];
          }
        } else if (effStyle === 'Cottage') {
          // Cozy hipped cottage roof with a small arched central dormer & flowerbox
          const dx0 = Math.round(cx) - 3, dy = eaveY - 5;
          for (let y = dy - 1; y < eaveY; y++) for (let x = dx0; x <= dx0 + 6; x++) {
            const lx = x - dx0, ly = y - dy;
            if (ly < 0) { if (lx >= 1 && lx <= 5) bg[y * n + x] = TL[3]; continue; }
            const isWin = lx >= 2 && lx <= 4 && ly >= 1 && ly <= 3 && !(lx === 3 && ly === 2);
            bg[y * n + x] = (lx === 0 || lx === 6 || ly === 0) ? PT[4] : ly === 4 ? DH_MAT[M_GREEN][3] : (lx === 3 && ly === 2) ? PT[4] : attic;
            if (ly === 4 && (lx === 2 || lx === 4)) bg[y * n + x] = DH_MAT[M_RED][3];
            if (isWin) atticCells.push(y * n + x);
          }
        } else if (effStyle === 'Mansard') {
          for (const s of [-1, 1]) {
            const dx0 = Math.round(cx + s * 9) - 2, dy = eaveY - 6;
            for (let y = dy - 2; y < eaveY; y++) for (let x = dx0 - 1; x <= dx0 + 5; x++) {
              const lx = x - dx0, ly = y - dy;
              if (ly < 0) { if (Math.abs(lx - 2) <= ly + 3) bg[y * n + x] = TL[ly === -2 ? 3 : 2]; continue; }
              if (lx < 0 || lx > 4) continue;
              const isWin = !(lx === 0 || lx === 4 || ly === 0 || ly >= 4 || lx === 2 || ly === 2);
              bg[y * n + x] = (lx === 0 || lx === 4 || ly === 0 || ly >= 4) ? PT[3] : (lx === 2 || ly === 2) ? PT[4] : attic;
              if (isWin) atticCells.push(y * n + x);
            }
          }
        } else if (effStyle === 'Victorian') {
          // Tall pointed Gothic turret spire on the chimney-opposite side + peaked centre gable
          const tx = Math.round(cx - cs * 12);
          for (let y = 0; y < eaveY; y++) {
            const hw = Math.min(4.2, y * 0.45);
            for (let x = Math.floor(tx - hw); x <= Math.ceil(tx + hw); x++) if (x >= 0 && x < n) bg[y * n + x] = y < 2 ? PT[4] : TL[x < tx ? 3 : 1];
          }
          // Central peaked Gothic attic with glowing eyes / arched window
          const wy = eaveY - 4;
          for (let y = wy - 2; y <= wy + 2; y++) for (let x = Math.floor(cx) - 2; x <= Math.ceil(cx) + 2; x++) {
            if (Math.abs(x - cx) <= 2 - Math.max(0, wy - y) * 0.6) {
              bg[y * n + x] = (y === wy && Math.abs(x - cx) === 1) ? atticHi : (legMode === 0 ? ink : attic);
              atticCells.push(y * n + x);
            }
          }
        }
      }

      // House outer body: corner quoins / laser frame / titanium hull, slabs, partitions
      for (let y = yTop; y <= 46; y++) for (const [xa, side] of [[hx0, -1], [hx1 - 1, 1]]) for (let k = 0; k < 2; k++) {
        const x = xa + k, outer = side < 0 ? k === 0 : k === 1, blk = ((y - yTop) >> 1) % 2;
        if (legMode === 1) {
          const NG = NG_PAL[lA];
          bg[y * n + x] = outer ? NG.frame : ((y % 6 === 0) ? NG.acc : NG.roomBg);
        } else if (legMode === 2) {
          const OM = OP_MOD[lB];
          bg[y * n + x] = outer ? PT[4] : (y % 5 === 0 ? OM.trim : PT[2]);
        } else {
          bg[y * n + x] = blk === 0 ? PT[3] : outer ? PT[2] : PT[1];
        }
      }
      for (let f = 0; f <= F; f++) {
        const sy = f === F ? yTop : fsY(f) + 1;
        for (let x = hx0 + 2; x <= hx1 - 2; x++) {
          if (legMode === 1) {
            const NG = NG_PAL[lA];
            bg[sy * n + x] = NG.frame;
            bg[(sy + 1) * n + x] = (x % 4 === 0) ? NG.acc : NG.roomBg;
          } else if (legMode === 2) {
            bg[sy * n + x] = PT[4];
            bg[(sy + 1) * n + x] = PT[1];
          } else {
            bg[sy * n + x] = f === 0 ? PT[2] : PT[3];
            bg[(sy + 1) * n + x] = f === 0 ? mix(DH_MAT[M_WOOD][1], amb, 0.4) : PT[1];
          }
        }
      }
      for (let f = 0; f < F; f++) for (let k = 1; k < spans.length; k++) {
        const xp = spans[k][1] - 2;
        for (let y = ceilY(f); y <= fsY(f); y++) {
          if (legMode === 1) {
            const NG = NG_PAL[lA];
            bg[y * n + xp] = NG.frame; bg[y * n + xp + 1] = NG.roomBg;
          } else if (legMode === 2) {
            bg[y * n + xp] = PT[3]; bg[y * n + xp + 1] = PT[1];
          } else {
            bg[y * n + xp] = PT[3]; bg[y * n + xp + 1] = PT[1];
          }
        }
      }

      // Opened front shutter / holo-wireframe projection wing / docked orbital solar array
      {
        const pc0 = hs > 0 ? hx1 + 1 : hx0 - 4;
        for (let y = yTop - 1; y <= 46; y++) for (let k = 0; k < 4; k++) {
          const x = pc0 + k, hinge = hs > 0 ? k === 0 : k === 3; if (x < 0 || x >= n) continue;
          let c;
          if (legMode === 1) {
            const NG = NG_PAL[lA];
            const border = hinge || k === (hs > 0 ? 3 : 0) || y === yTop - 1 || y === 46;
            c = border ? NG.frame : ((y % 4 === 0) ? NG.acc : NG.roomBg);
          } else if (legMode === 2) {
            // Sleek solar-wing / docked shuttle pod bay
            const OM = OP_MOD[lB];
            const panel = y >= yTop + 3 && y <= 42;
            if (!panel) continue;
            c = hinge ? PT[4] : ((y % 4 === 0) ? OM.trim : hx('#122854'));
          } else {
            c = hinge ? mix(PT[3], keyCol, 0.12) : PT[(k + (hs > 0 ? 0 : 1)) % 2 ? 1 : 2];
            for (let f = 0; f < F; f++) { const wy = fsY(f) - ih + 3; if (!hinge && y >= wy && y < wy + 4 && k === (hs > 0 ? 2 : 1)) c = WL[0]; }
          }
          bg[y * n + x] = c;
        }
        // Ivy climbing side on Cottage style
        if (effStyle === 'Cottage' && legMode < 0) {
          const ivX = hs > 0 ? hx0 : hx1 - 1;
          for (let y = yTop + 2; y < 44; y += 2) {
            put(B, ivX, y, DH_MAT[M_GREEN][2]);
            if (y % 4 === 0) put(B, ivX + (hs > 0 ? -1 : 1), y + 1, DH_MAT[M_GREEN][3]);
          }
        }
      }

      // Ground-floor light spill onto playroom floor
      const spill = rooms.filter(r => r.f === 0).map(r => {
        const cells = [], cols = [];
        for (let y = 47; y < n; y++) for (let x = Math.max(0, r.x0 - 1); x <= Math.min(n - 1, r.x1 + 1); x++) {
          const i = y * n + x;
          cells.push(i);
          cols.push(mix(bg[i], keyCol, [0.32, 0.22, 0.12][y - 47] * (x < r.x0 || x > r.x1 ? 0.5 : 1)));
        }
        return { r, cells, cols };
      });

      // ---- Dolls / Ghosts / Gingerbread people ----
      const spotsOf = k => { for (const r of rooms) if (r.spots[k] != null) return { f: r.f, x: r.spots[k], room: r }; return null; };
      const allStand = [];
      for (const r of rooms) for (const k in r.spots) if (k !== 'bed' && k !== 'chair') allStand.push({ f: r.f, x: r.spots[k] });
      const vW = 1.8, vC = 1.4;
      function plan(list) {
        const segs = []; let t = 0, f = list[0].f, x = list[0].x;
        const walk = x2 => { if (Math.abs(x2 - x) > 0.01) { const dt = Math.abs(x2 - x) / vW; segs.push({ t0: t, t1: t + dt, k: 'walk', f, xa: x, xb: x2 }); t += dt; x = x2; } };
        for (let q = 0; q < list.length; q++) {
          const s = list[q];
          segs.push({ t0: t, t1: t + s.dw, k: 'dwell', f, xa: x, xb: x, pose: s.pose || 'stand' }); t += s.dw;
          const nx = list[(q + 1) % list.length];
          while (f < nx.f) { walk(xFoot); const dt = run / vC; segs.push({ t0: t, t1: t + dt, k: 'up', f, xa: xFoot, xb: xTopL }); t += dt; f++; x = xTopL; }
          while (f > nx.f) { walk(xTopL); const dt = run / vC; segs.push({ t0: t, t1: t + dt, k: 'down', f: f - 1, xa: xTopL, xb: xFoot }); t += dt; f--; x = xFoot; }
          walk(nx.x);
        }
        return { segs, P: t };
      }

      const dolls = [];
      const kit = spotsOf('stove'), tab = spotsOf('table'), bed = spotsOf('bed'), chair = spotsOf('chair');
      const upper = allStand.filter(s => s.f > 0), any = q => allStand[Math.floor(K.hash(q, 9, seed) * allStand.length)];
      const effDolls = legMode === 0 ? parseInt(lC, 10) : nDolls;
      for (let q = 0; q < effDolls; q++) {
        let list;
        if (q === 0) list = [{ f: 0, x: xFoot, dw: 1.5 }, { ...bed, dw: 22, pose: 'sleep' }, { ...(upper[0] || tab), dw: 5 }, { ...tab, dw: 4 }];
        else if (q === 1) list = [{ ...chair, dw: 26, pose: 'sit' }, { ...tab, dw: 5 }];
        else if (q === 2) list = [{ ...kit, dw: 7 }, { ...tab, dw: 4 }, { ...(upper[upper.length - 1] || any(q)), dw: 7 }];
        else list = [any(q * 3), any(q * 3 + 1), any(q * 3 + 2)].map((s, k) => ({ ...s, dw: 4 + K.hash(q, k, seed) * 6 }));
        const pl = plan(list);
        const ngCloth = legMode === 1 ? (lC === 'Cyber-Droids' ? pal('#0c1024 #182040 #2a3868 #4e6ca8 #92c2f0') : (q % 2 ? NG_PAL[lA].rampB : NG_PAL[lA].rampA)) : null;
        const opSuit = legMode === 2 ? (q % 2 ? pal('#283448 #4e6280 #869eb8 #c4d8ec #f4faff') : pal('#3a2418 #784c28 #c0863c #ecc06c #fff0b4')) : null;
        dolls.push({
          ...pl, off: q < 3 ? 0 : K.hash(q, 1, seed) * pl.P, h: q === 2 || (q > 2 && K.hash(q, 2, seed) < 0.4) ? 6 : 7,
          cloth: legMode === 1 ? ngCloth : legMode === 2 ? opSuit : RAMPS[clothes[q % 5]],
          skin: legMode === 1 ? (lC === 'Hard-Light' ? NG_PAL[lA].rampA : NG_PAL[lA].rampB) : legMode === 2 ? pal('#143452 #246894 #44a8d8 #8ee0ff #e2faff') : DH_SKIN[g.home ? [0, 1, 0][q] : Math.floor(K.hash(q, 3, seed) * 3)],
          hair: legMode === 1 ? NG_PAL[lA].rampA : legMode === 2 ? OP_MOD[lB].hull : DH_HAIR[g.home ? [0, 4, 2][q] : Math.floor(K.hash(q, 4, seed) * 5)],
          style: ['cap', 'long', 'bun'][g.home ? [1, 2, 0][q] : Math.floor(K.hash(q, 5, seed) * 3)],
        });
      }
      function where(D, t) {
        const tt = ((t + D.off) % D.P + D.P) % D.P;
        let s = D.segs[D.segs.length - 1];
        for (const sg of D.segs) if (tt < sg.t1) { s = sg; break; }
        const p = s.t1 > s.t0 ? clamp((tt - s.t0) / (s.t1 - s.t0), 0, 1) : 0, x = s.xa + (s.xb - s.xa) * p, xr = Math.round(x);
        const face = s.k === 'dwell' ? 0 : Math.sign(s.xb - s.xa);
        let y = s.k === 'walk' || s.k === 'dwell' ? fsY(s.f) : stairY(s.f, xr);
        if (s.k !== 'dwell' && frac(tt * 2.6) < 0.35) y -= 1;
        return { x: xr, y, face, pose: s.k === 'dwell' ? s.pose : 'walk', since: tt - s.t0, left: s.t1 - tt };
      }

      const L = K.layer(n);
      const bedroom = rooms.find(r => r.type === 'Bedroom'), sitting = rooms.find(r => r.type === 'Sitting'), kitchen = rooms.find(r => r.type === 'Kitchen'), landing = rooms.find(r => r.type === 'Landing');
      const roomOn = new Array(rooms.length).fill(true);
      const dropsN = (Tm.rain && legMode < 0) ? 7 : 0;

      // Interactive state (deterministic)
      let atticTog = 0, roofTapT = -9, stokeT = -9;
      const tapSparks = [];

      return (t) => {
        for (const tp of g.input.taps()) {
          const x = clamp(Math.floor(tp.x * n), 0, n - 1), y = clamp(Math.floor(tp.y * n), 0, n - 1);
          let id = roomMap[y * n + x];
          if (id < 0 && y < yTop) {
            // Tapped roof/attic: toggle attic glow + send chimney smoke puffs!
            atticTog ^= 1; roofTapT = t;
            tapSparks.push({ x, y, t0: t });
          } else {
            if (id < 0) for (const [ax, ay] of [[0, 1], [0, -1], [1, 0], [-1, 0], [0, 2], [0, -2]]) {
              const xx = x + ax, yy = y + ay;
              if (xx >= 0 && yy >= 0 && xx < n && yy < n && roomMap[yy * n + xx] >= 0) { id = roomMap[yy * n + xx]; break; }
            }
            if (id >= 0) {
              rooms[id].tog ^= 1;
              rooms[id].flash = t;
              if (rooms[id] === sitting) stokeT = t;
              tapSparks.push({ x: rooms[id].lamp[0], y: rooms[id].lamp[1], t0: t });
            } else {
              tapSparks.push({ x, y, t0: t });
            }
          }
          if (tapSparks.length > 6) tapSparks.shift();
        }
        const dragging = g.input.down && g.input.inside;
        const mx = g.input.x * n, my = g.input.y * n;

        const pos = dolls.map(D => where(D, t));
        const asleep = legMode !== 0 && pos.length && pos[0].pose === 'sleep' && pos[0].since > 1.5 && pos[0].left > 2;
        for (const r of rooms) roomOn[r.id] = (r === bedroom && asleep ? false : true) !== !!r.tog;

        d.set(bg);
        if (atticTog) for (let i = 0; i < atticCells.length; i++) d[atticCells[i]] = mix(d[atticCells[i]], amb, 0.65);

        for (const r of rooms) { const src = roomOn[r.id] ? r.lit : r.dark, cl = r.cells; for (let k = 0; k < cl.length; k++) d[cl[k]] = src[k]; }
        for (const s of spill) if (roomOn[s.r.id]) for (let k = 0; k < s.cells.length; k++) d[s.cells[k]] = s.cols[k];

        // Chimney smoke wisps (standard/Haunted) OR Cyber antenna pulse (Neon Gridhouse) OR Orbital beacon (Orbital Penthouse)
        if (legMode === 1) {
          const NG = NG_PAL[lA], pulse = 0.5 + 0.5 * Math.sin(t * 5);
          const ay = Math.max(0, ryTop - 3);
          addGlow(d, n, chx + 1, ay, t - roofTapT < 2.2 ? 6.0 : 3.5, NG.acc, 0.35 + 0.25 * pulse);
          put(g, chx + 1, ay, pulse > 0.5 ? NG.accHi : NG.frameHi);
        } else if (legMode === 2) {
          const OM = OP_MOD[lB], pulse = 0.5 + 0.5 * Math.sin(t * 4);
          const apx = Math.round(cx), apy = Math.max(0, ryTop - 3);
          addGlow(d, n, apx, apy, t - roofTapT < 2.2 ? 6.5 : 3.5, OM.trim, 0.36 + 0.24 * pulse);
          put(g, apx, apy, hx('#ffffff'));
          for (let i = 0; i < opStars.length; i++) {
            const st = opStars[i], tw = Math.sin(t * 2.8 + st[2]);
            if (tw > 0.35) put(g, st[0], st[1], tw > 0.8 ? hx('#ffffff') : st[3]);
          }
          // Pulsing orbital truss docking guide LEDs along bottom
          for (let q = 0; q < 4; q++) {
            const lx = hx0 + 5 + q * 10, on = ((Math.floor(t * 3) + q) % 4) === 0;
            put(g, lx, 48, on ? OM.trim : FLR[3]);
            if (on) addGlow(d, n, lx, 48, 2.5, OM.trim, 0.32);
          }
        } else {
          const smN = (t - roofTapT < 2.2) ? 6 : 3;
          for (let q = 0; q < smN; q++) {
            const ph = frac(t * 0.32 + q / smN);
            const sx = Math.round(chx + 1 + Math.sin(ph * 5 + q) * 1.4 - cs * ph * 2);
            const sy = Math.round(ryTop - 4 - ph * 5.5);
            if (sy >= 0 && sx >= 0 && sx < n) put(g, sx, sy, mix(bg[sy * n + sx], legMode === 0 ? keyCol : hx('#e8e4dc'), (1 - ph) * 0.65));
          }
        }

        // Sitting room fireplace / cyber holo-hearth / orbital plasma fireplace
        if (sitting) {
          const [fx, fyy] = sitting.fire, stoked = t - stokeT < 2.2 ? 1 : 0;
          const f0 = legMode === 0 ? keyCol : legMode === 1 ? NG_PAL[lA].acc : legMode === 2 ? OP_ATMO[lC].key : hx('#ff9a38');
          const f1 = legMode === 0 ? hx('#e8ffff') : legMode === 1 ? NG_PAL[lA].frame : legMode === 2 ? OP_ATMO[lC].strip : hx('#ffc850');
          const f2 = hx('#fff4c0');
          for (let k = -1; k <= 1; k++) {
            const hgt = 1 + stoked + Math.round(1.2 + 1.2 * Math.sin(t * 6.3 + k * 2.1 + seed) * Math.sin(t * 2.7 + k));
            put(g, fx + k, fyy + 1, legMode >= 0 ? mix(f0, amb, 0.3) : hx('#c8481c'));
            for (let j = 0; j < hgt; j++) put(g, fx + k, fyy - j, j === 0 ? f0 : j === hgt - 1 ? f2 : f1);
          }
          // Sleeping/twitching house cat by the fire (standard chase trait)
          if (hasCat && legMode < 0 && sitting.catSpot) {
            const [cx2, cy2] = sitting.catSpot, catC = DH_HAIR[2];
            put(g, cx2, cy2 - 1, catC[3]); put(g, cx2 + 1, cy2 - 1, catC[2]); put(g, cx2 + 2, cy2 - 1, catC[2]);
            put(g, cx2, cy2 - 2, catC[4]); // little ear/head
            const tw = Math.sin(t * 3.5) > 0.3 ? 1 : 0;
            put(g, cx2 + 3, cy2 - 1 - tw, catC[3]); // twitching tail
          }
        }

        // Kitchen pot steam
        if (kitchen) {
          const ph = frac(t / 3.4);
          if (ph < 0.6) { const [px, py] = kitchen.pot, up = Math.floor(ph * 5), c = mix(roomOn[kitchen.id] ? kitchen.lit[0] : kitchen.dark[0], legMode === 1 ? NG_PAL[lA].frameHi : hx('#f4f0ea'), 0.55); put(g, px + (up % 2), py - up, c); put(g, px + (up % 2), py - up - 1, c); }
        }
        // Landing clock pendulum
        if (landing) { const [kx, ky0] = landing.clock, sw = Math.round(Math.sin(t * Math.PI)); put(g, kx + sw, ky0 + 3, roomOn[landing.id] ? (legMode === 1 ? NG_PAL[lA].accHi : hx('#ecd070')) : mix(hx('#9a7418'), amb, 0.4)); }

        // Weather: raindrops (Rainy), snow (Snowfall), Data Rain (Neon Gridhouse), bats (Haunted Manor)
        for (let q = 0; q < dropsN; q++) {
          const lx = [2, 4, 8, 10, 3, 9, 11][q], sp = 1.2 + K.hash(q, 1, seed) * 1.6, y = Math.floor(frac(t * sp / 12 + K.hash(q, 2, seed)) * 13);
          if (y < 11 && y !== 5) { put(g, wx0 + lx, y, Tm.sky[4]); if (y > 0 && y - 1 !== 5) put(g, wx0 + lx, y - 1, Tm.sky[3]); }
        }
        if (Tm.snow && legMode < 0) {
          for (let q = 0; q < 12; q++) {
            const sx = Math.floor(frac(K.hash(q, 1, seed) + Math.sin(t * 0.9 + q) * 0.03) * n);
            const sy = Math.floor(frac(K.hash(q, 2, seed) + t * (0.09 + K.hash(q, 3, seed) * 0.06)) * n);
            if (sx >= wx0 + 1 && sx < wx0 + 12 && sy < wy1 && sx !== wx0 + 6 && sy !== 5) put(g, sx, sy, hx('#f4f8ff'));
          }
        }
        if (legMode === 1 && lB === 'Data Rain') {
          const NG = NG_PAL[lA];
          for (let q = 0; q < 14; q++) {
            const sx = Math.floor(K.hash(q, 1, lSeed) * n);
            const sy = Math.floor(frac(K.hash(q, 2, lSeed) + t * (0.28 + K.hash(q, 3, lSeed) * 0.22)) * 45);
            if (roomMap[sy * n + sx] < 0) {
              put(g, sx, sy, NG.frameHi);
              if (sy > 0 && roomMap[(sy - 1) * n + sx] < 0) put(g, sx, sy - 1, NG.acc);
            }
          }
        }
        if (legMode === 0) {
          // Fluttering bats across top sky
          for (let q = 0; q < 3; q++) {
            const bx = Math.round(frac(t * (0.14 + q * 0.04) + K.hash(q, 1, lSeed)) * n);
            const by = Math.round(3 + q * 3 + Math.sin(t * 4 + q * 2) * 1.5);
            const fl = Math.sin(t * 14 + q * 3) > 0 ? -1 : 1;
            put(g, bx, by, ink); put(g, bx - 1, by + fl, ink); put(g, bx + 1, by + fl, ink);
          }
        }

        // Dolls / Ghosts / Cyber Avatars / Zero-G Orbital Residents
        let bx0 = n, by0 = n, bx1 = 0, by1 = 0;
        const P_ = (x, y, c) => { if (x < 0 || y < 0 || x >= n || y >= n) return; L.d[y * n + x] = c; if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y; };
        dolls.forEach((D, q) => {
          if (legMode === 0) {
            // Haunted Manor: floating luminous sheet-ghosts drifting across rooms!
            const gx = Math.round(hx0 + 5 + (hx1 - hx0 - 10) * (0.5 + 0.45 * Math.sin(t * (0.45 + q * 0.13) + q * 2.1 + lSeed)));
            const gy = Math.round(yTop + 6 + (40 - yTop - 8) * (0.5 + 0.42 * Math.cos(t * (0.35 + q * 0.11) + q * 1.7)));
            const gc = mix(keyCol, hx('#ffffff'), 0.45), gc2 = mix(keyCol, amb, 0.15);
            addGlow(d, n, gx, gy - 2, 4.5, keyCol, 0.34);
            for (let r = 0; r < 5; r++) for (let k = -1; k <= 1; k++) {
              if (r === 4 && ((k + Math.floor(t * 4 + q)) & 1) === 0) continue;
              const isEye = r === 1 && (k === -1 || k === 1);
              P_(gx + k, gy - 4 + r, isEye ? ink : (r < 2 ? gc : gc2));
            }
            return;
          }
          const p = pos[q];
          let rid = roomMap[(p.y - 2) * n + p.x]; if (rid < 0) rid = roomMap[p.y * n + p.x];
          const on = rid < 0 ? true : roomOn[rid], lamp = rid >= 0 ? rooms[rid].lamp : [cx, 0];
          const tone = (rr, s) => (on ? mix(rr[clamp(s, 0, 4)], keyCol, 0.08) : mix(rr[clamp(s - 1, 0, 4)], amb, 0.3));
          if (p.pose === 'sleep') {
            const [a, b2, py] = bedroom.pillow;
            P_(a, py, tone(D.hair, 2)); P_(b2, py, tone(D.skin, 2));
            for (let x = Math.min(bedroom.bedU[0], bedroom.bedU[1]); x <= Math.max(bedroom.bedU[0], bedroom.bedU[1]); x++) P_(x, py, tone(RAMPS[bedroom.quilt], 3));
            return;
          }
          // Excite hop when cursor lantern is nearby + subtle zero-G levitation on Orbital Penthouse!
          const hop = dragging && Math.hypot(p.x - mx, p.y - my) < 9 ? (Math.sin(t * 16 + q) > 0 ? 1 : 0) : 0;
          const zeroG = legMode === 2 ? (Math.sin(t * 2.6 + q * 1.9) > 0.25 ? 1 : 0) : 0;
          const sit = p.pose === 'sit', hgt = D.h - (sit ? 1 : 0), yb = (sit ? p.y - 2 : p.y) - hop - zeroG, top = yb - hgt + 1, side = lamp[0] < p.x ? -1 : 1;
          if (D.style === 'bun' && legMode < 0) P_(p.x, top - 1, tone(D.hair, 1));
          if (legMode === 1 && on) addGlow(d, n, p.x, top + 2, 3.2, lC === 'Hard-Light' ? NG_PAL[lA].frame : NG_PAL[lA].acc, 0.28);
          for (let r = 0; r < hgt; r++) for (let k = -1; k <= 1; k++) {
            const x = p.x + k, y = top + r, hl = k === side;
            let c;
            if (r === 0) c = tone(D.hair, hl ? 3 : 2);
            else if (r === 1) c = legMode === 2 ? (k === 0 ? hx('#a4f4ff') : tone(D.hair, 3)) : ((p.face && k === -p.face) || (D.style === 'long' && !p.face && k !== 0) ? tone(D.hair, 2) : tone(D.skin, hl ? 4 : 3));
            else if (r === 2) { if (k) continue; c = tone(D.skin, 2); }
            else if (r === hgt - 1 && !sit) c = tone(D.cloth, 1);
            else c = (legMode === 1 && k === 0 && r === 3) ? NG_PAL[lA].frameHi : tone(D.cloth, hl ? 4 : 3);
            P_(x, y, c);
          }
        });
        if (bx1 >= bx0) commitBox(g, L, ink, bx0 - 1, by0 - 1, bx1 + 1, by1 + 1);

        // Lamp toggle sparkle flashes
        for (const sp of tapSparks) {
          const age = t - sp.t0;
          if (age < 0 || age > 0.9) continue;
          const f = 1 - age / 0.9;
          addGlow(d, n, sp.x, sp.y, 4.5 + age * 4, keyCol, 0.5 * f);
          for (let k = 0; k < 4; k++) {
            const ang = k * Math.PI * 0.5 + age * 3;
            put(g, Math.round(sp.x + Math.cos(ang) * (1.2 + age * 4)), Math.round(sp.y + Math.sin(ang) * (1.2 + age * 4)), hx('#fff8dc'));
          }
        }

        // Hold / drag handheld fairy lantern sweeping across rooms
        if (dragging) {
          addGlow(d, n, mx, my, 8.5, keyCol, 0.42);
          putSpark(g, mx, my, hx('#fffbe8'), keyCol, true);
        }

        // Rare Find (Standard prints only): Tier 1 Weathercock / Tier 2 Attic Owl
        if (legMode < 0 && rf.tier === 1) {
          // Gilded brass rooster Weathercock gleaming atop the dolls' house roof peak!
          const vx = clamp(Math.round(n * 0.5), 8, n - 9), vy = 4;
          const dir = Math.sin(t * 0.8) >= 0 ? 1 : -1;
          const g1 = hx('#9a6c1a'), g2 = hx('#e4b840'), g3 = hx('#fff2a0');
          put(g, vx, vy + 2, g1); put(g, vx, vy + 1, g2); put(g, vx, vy, g3);
          for (let q = -2; q <= 2; q++) put(g, vx + q, vy + 1, Math.abs(q) === 2 ? g3 : g2);
          put(g, vx - dir, vy - 1, g2); put(g, vx, vy - 1, g3); put(g, vx + dir, vy - 1, g3);
          put(g, vx + dir, vy - 2, hx('#e04238')); // red comb
          put(g, vx - dir * 2, vy - 2, g2); // tail plume
          if (Math.sin(t * 3.8) > 0.35) putSpark(g, vx + dir, vy - 2, hx('#fffce6'), g3, false);
        } else if (legMode < 0 && rf.tier === 2) {
          // Cozy little Attic Owl perched on the right roof eave, blinking golden eyes & ruffling feathers!
          const ox0 = clamp(cs > 0 ? 7 : n - 8, 5, n - 6), oy0 = 8;
          const blink = Math.sin(t * 1.9) > -0.82;
          const bob = Math.sin(t * 2.5) > 0.7 ? -1 : 0;
          const b1 = hx('#4e3422'), b2 = hx('#8c6240'), b3 = hx('#e4d2b4');
          rect(g, ox0 - 2, oy0 - 1 + bob, 5, 4, b2);
          rect(g, ox0 - 1, oy0 + 1 + bob, 3, 2, b3);
          put(g, ox0 - 2, oy0 - 2 + bob, b1); put(g, ox0 + 2, oy0 - 2 + bob, b1); // ear tufts
          put(g, ox0 - 1, oy0 + bob, blink ? hx('#ffe058') : b1);
          put(g, ox0 + 1, oy0 + bob, blink ? hx('#ffe058') : b1);
          put(g, ox0, oy0 + 1 + bob, hx('#e89c32')); // beak
          put(g, ox0 - 1, oy0 + 3, hx('#d89c3a')); put(g, ox0 + 1, oy0 + 3, hx('#d89c3a'));
        }
      };
    },
  });

  // =================================================================================================
  // 3. ROCKING HORSE
  // =================================================================================================
  const RH_COAT = {
    Dapple: { c: pal('#3a3e4a #6a707e #a4aab4 #d4d8dc #f4f4f0'), spot: 1, mane: 'Grey' },
    Chestnut: { c: pal('#3a1a10 #6e3418 #a45828 #cc8448 #e8b47e'), mane: 'Cream' },
    Palomino: { c: pal('#4a3414 #84622a #c09a4a #e0c47a #f6e4b0'), mane: 'Cream' },
    Bay: { c: pal('#24120e #4a261a #74402a #9a6040 #c08a64'), mane: 'Black' },
    Painted: { c: pal('#5a5248 #948a7a #d0c8b4 #ece6d4 #fcf8ec'), flowers: 1, mane: 'Ginger' },
    Pinto: { c: pal('#4a443c #847c70 #c4bcb0 #e4ded4 #faf6ee'), pinto: 1, mane: 'Black' },
  };
  const RH_WOOL = { Cream: pal('#6a5a44 #a89270 #d8c4a0 #f0e2c4'), Black: pal('#141018 #262230 #3e3a48 #5a5664'), Ginger: pal('#4a1e0c #8a3e18 #c8682a #e8985a'), Grey: pal('#26262e #3e404c #5e606e #888a98') };
  const RH_TACK = {
    Red: pal('#3a0c16 #7a1424 #b8352d #d9744f #f0b08a'), Blue: pal('#16203f #244084 #3569b0 #6499cc #a4cbe6'),
    Green: pal('#0c2a1e #11503a #2a7f48 #74a865 #b6d39c'), Gold: pal('#4a3008 #8a5c12 #c89424 #ecc258 #fce49e'),
    Plum: pal('#2a1030 #55204e #86386f #b06a8c #d8a6b8'),
  };
  const RH_WALL = {
    Cream: pal('#5a4a3a #8a7660 #c0ac8c #dccaa8 #eee2c6'), Mint: pal('#2a4038 #4a6a5c #7aa08c #a4c4b0 #cce2d2'),
    Rose: pal('#4a2a30 #7a4a50 #b07c7c #d0a4a0 #e8cac4'), Sky: pal('#2a3448 #4a5a78 #7a90b0 #a4b8d0 #cad8e8'),
  };
  const RH_LIGHT = {
    Morning: { key: hx('#fff0cc'), amb: hx('#2a2a44'), sink: 0.06, pool: 0.42, rise: 1.3 },
    'Golden Hour': { key: hx('#ffb860'), amb: hx('#3a2038'), sink: 0.16, pool: 0.46, rise: 2.0 },
    Moonlit: { key: hx('#ffd88a'), amb: hx('#141a38'), sink: 0.36, pool: 0.28, rise: 1.4, night: true },
    Snowy: { key: hx('#e4f0ff'), amb: hx('#26324c'), sink: 0.14, pool: 0.25, rise: 1.0, snow: true },
  };

  add({
    name: 'Rocking Horse', countTraits: ["Saddle","Light","Rare Find"], seed: 0, sizes: [50], fps: 12,
    interactive: 'Tap to push the horse into a lively rock with golden motes, or drag left and right to rock it directly by hand.',
    recipe: 'A carved wooden rocking horse with a painted saddle and a swinging wool mane in a bright nursery. Standard prints vary the coat, build (bow rocker, swing stand, carousel pole or rare unicorn), saddle, nursery decor and light; rare editions reimagine it as a midnight Carousel Night steed, a molten Magma Ironhorse or a glowing Constellation star-chart horse. Tap to give it a push or drag left and right to rock it by hand.',
    make(R, U, g) {
      const leg = legOf(g, 'Rocking Horse', ['Carousel Night', 'Magma Ironhorse', 'Constellation']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');

      const { n, d } = g, seed = R.int(1, 99999);
      const coatK = chooseU(g, mixU(seed, 11), 'Dapple', [['Dapple', 28], ['Chestnut', 20], ['Palomino', 16], ['Bay', 14], ['Painted', 12], ['Pinto', 10]]);
      const tackK = chooseU(g, mixU(seed, 21), 'Red', [['Red', 28], ['Blue', 24], ['Green', 20], ['Gold', 16], ['Plum', 12]]);
      const wallK = chooseU(g, mixU(seed, 31), 'Cream', [['Cream', 32], ['Mint', 24], ['Rose', 22], ['Sky', 22]]);
      const lightK = choose(g, R, 'Morning', [['Morning', 36], ['Golden Hour', 26], ['Moonlit', 22], ['Snowy', 16]]);
      const paperK = choose(g, R, 'Stripes', [['Stripes', 35], ['Stars', 25], ['Sprigs', 25], ['Plain', 15]]);
      const buildK = choose(g, R, 'Bow Rocker', [['Bow Rocker', 52], ['Swing Stand', 25], ['Carousel', 15], ['Unicorn', 8]]);
      const coat = RH_COAT[coatK];
      const maneK = g.home ? coat.mane : R.pick([coat.mane, coat.mane, 'Cream', 'Black', 'Ginger', 'Grey']);
      const rockPick = g.home ? 0 : R.int(0, 3);
      const face = g.home ? 1 : R.sign();
      const ls = g.home ? 1 : R.sign();
      const floorY = g.home ? 29 : R.int(27, 31), footY = g.home ? 42 : R.int(41, 43), x0 = (g.home ? 26 : R.int(23, 28)) - face * 1;
      const wxOff = g.home ? 2 : R.int(0, 4), wy1 = g.home ? 18 : R.int(15, 20), stripeW = g.home ? 4 : R.int(3, 5);
      const decorK = choose(g, R, 'Picture', [['Picture', 38], ['Toy Shelf', 28], ['Bunting', 20], ['Clock', 14]]);
      const hasRug = g.home ? false : R.bool(0.4);
      const pw = g.home ? 10 : R.int(8, 11), pxxOff = g.home ? 5 : R.int(2, 6), pyy = g.home ? 4 : R.int(3, 6);
      const shelfColorK = R.pick(['Blue', 'Green', 'Red']);
      const A0 = g.home ? 0.11 : R.range(0.08, 0.13), om = TAU / (g.home ? 2.0 : R.range(1.8, 2.3));
      const spotData = [];
      for (let q = 0; q < 26; q++) spotData.push([R.range(-10, 11), R.range(12, 30), R.range(0.8, 1.5)]);
      const flowerData = [];
      for (let q = 0; q < 5; q++) flowerData.push([R.range(-8, 7), R.range(14, 20), 1.7]);

      // Legendary sub-traits (exclusively from leg.R)
      let legMode = -1, lA = '', lB = '', lC = '', lSeed = 0, effFace = face;
      if (leg) {
        legMode = leg.id;
        leg.R(); leg.R();
        lSeed = leg.R.int(1, 99999);
        effFace = leg.R.sign();
        if (legMode === 0) {
          lA = wpick(leg.R, [['Crimson Cream', 34], ['Sapphire Gold', 33], ['Emerald Pearl', 33]]);
          lB = wpick(leg.R, [['Ivory Gold', 34], ['Midnight Ruby', 33], ['Rose Brass', 33]]);
          lC = wpick(leg.R, [['Warm Bulbs', 34], ['Amber Cyan', 33], ['Festival', 33]]);
          T(g, 'Canopy', lA); T(g, 'Steed', lB); T(g, 'Lights', lC); T(g, 'Pose', effFace > 0 ? 'Right' : 'Left');
        } else if (legMode === 1) {
          lA = wpick(leg.R, [['Solar Forge', 46], ['Hellfire Crimson', 28], ['Cobalt Plasma', 26]]);
          lB = wpick(leg.R, [['Brushed Gunmetal', 38], ['Damascus Steel', 34], ['Obsidian Titanium', 28]]);
          lC = wpick(leg.R, [['Smelter Vat', 38], ['Blast Furnace', 34], ['Anvil Forge', 28]]);
          T(g, 'Magma', lA); T(g, 'Armor', lB); T(g, 'Foundry', lC); T(g, 'Pose', effFace > 0 ? 'Right' : 'Left');
        } else {
          lA = wpick(leg.R, [['Indigo Gold', 34], ['Nebula Rose', 33], ['Aurora Ice', 33]]);
          lB = wpick(leg.R, [['Crescent Moon', 34], ['Armillary Ring', 33], ['Solar Arc', 33]]);
          lC = wpick(leg.R, [['Astrolabe', 34], ['Star Grid', 33], ['Meteor Shower', 33]]);
          T(g, 'Cosmos', lA); T(g, 'Arc', lB); T(g, 'Chart', lC); T(g, 'Pose', effFace > 0 ? 'Right' : 'Left');
        }
      }
      const rf = leg ? { tier: 0, label: 'None', R: null } : rareOf(g, 'Rocking Horse', 'Toy Drum', 'Teddy Bear');
      if (!leg) {
        T(g, 'Coat', coatK); T(g, 'Build', buildK); T(g, 'Saddle', tackK); T(g, 'Nursery', decorK); T(g, 'Light', lightK);
        T(g, 'Rare Find', rf.label);
      }

      const Lt = RH_LIGHT[lightK], sink = c => mix(mix(c, Lt.key, 0.05), Lt.amb, Lt.sink), sinkR = r => r.map(sink);
      let ink = mix(Lt.amb, DARK_TINT, 0.55), shc = mix(Lt.amb, DARK_TINT, 0.3);
      let C = sinkR(coat.c), W = sinkR(RH_WOOL[maneK]), TK = sinkR(RH_TACK[tackK]), WL = sinkR(RH_WALL[wallK]);
      const rockOpts = [RH_TACK.Red, RH_TACK.Green, RH_TACK.Blue, pal('#3a2010 #6a3e1e #95602e #b88446 #d4a868')];
      let ROCK = sinkR(rockOpts[rockPick]);
      let GOLD = sinkR(pal('#5a400c #9a7418 #d0a832 #ecd070 #fcf0b8'));
      const FL = sinkR(pal('#2c160c #4e2c16 #744420 #9a6434 #c08c58'));

      // Legendary palettes
      const CAR_CAN = {
        'Crimson Cream': [pal('#4a0e18 #8e1c28 #c83834 #e6745a #f8b896'), pal('#786a56 #b4a288 #e0d2b8 #f4ead6 #fffcf4')],
        'Sapphire Gold': [pal('#101c48 #1e3682 #345cb8 #648ee0 #a4c8f6'), pal('#5a400c #9a7418 #d0a832 #ecd070 #fcf0b8')],
        'Emerald Pearl': [pal('#0c2820 #16523e #288060 #58b08a #9ce0be'), pal('#6c6862 #a4a098 #d8d4cc #eeeae4 #fcfaf6')],
      };
      const CAR_STEED = {
        'Ivory Gold': { c: pal('#5a5044 #968a78 #d2c8b6 #ece6da #fcfaf2'), w: pal('#6a4814 #a87c24 #deb44c #f8de88'), tk: pal('#4a0e18 #8e1c28 #c83834 #e6745a #f8b896') },
        'Midnight Ruby': { c: pal('#141830 #242c54 #3a467e #6070ac #96a8d8'), w: pal('#4a0e18 #8e1c28 #c83834 #f07860'), tk: pal('#5a400c #9a7418 #d0a832 #ecd070 #fcf0b8') },
        'Rose Brass': { c: pal('#4a2030 #823c52 #bc6880 #e09eb0 #f6ccd6'), w: pal('#6a5a44 #a89270 #d8c4a0 #f4e8ce'), tk: pal('#122848 #224a84 #3c78bc #74aae0 #b6daf6') },
      };
      const MAGMA_P = {
        'Solar Forge': { core: hx('#fff8c4'), hot: hx('#ffaa28'), mid: hx('#e04614'), deep: hx('#661410'), rim: hx('#ffd85c'), bg0: hx('#0d0914'), bg1: hx('#24141c') },
        'Cobalt Plasma': { core: hx('#e8fcff'), hot: hx('#3ee0ff'), mid: hx('#1874d8'), deep: hx('#0b245c'), rim: hx('#94f2ff'), bg0: hx('#070a18'), bg1: hx('#121e38') },
        'Hellfire Crimson': { core: hx('#ffecce'), hot: hx('#ff4858'), mid: hx('#c41836'), deep: hx('#4e0a1c'), rim: hx('#ff8c7a'), bg0: hx('#0e0814'), bg1: hx('#281020') },
      };
      const ARMOR_P = {
        'Brushed Gunmetal': pal('#121620 #222a38 #3e4b60 #7284a0 #d2e2f4'),
        'Damascus Steel': pal('#12141c #242936 #485266 #8492aa #e4eefc'),
        'Obsidian Titanium': pal('#100d1a #1e1930 #383254 #686290 #c0bce6'),
      };
      const CONST_P = {
        'Indigo Gold': { bg0: hx('#06091c'), bg1: hx('#121a3e'), fill: hx('#1c2a5e'), rim: hx('#f2c85c'), star: hx('#fff4c4'), arc: pal('#4a320c #8e6418 #d09c30 #f0cb66 #fff0aa') },
        'Nebula Rose': { bg0: hx('#10071c'), bg1: hx('#26123c'), fill: hx('#461e58'), rim: hx('#f49ab4'), star: hx('#ffe4e8'), arc: pal('#4a1c30 #883858 #c86484 #ec9ab0 #ffd2de') },
        'Aurora Ice': { bg0: hx('#050d1c'), bg1: hx('#0e2240'), fill: hx('#184266'), rim: hx('#66d8f2'), star: hx('#e2fbff'), arc: pal('#143850 #266488 #4aa2c4 #8cd6ec #d4f6ff') },
      };

      if (legMode === 0) {
        const CS = CAR_STEED[lB];
        ink = hx('#0c0a1e'); shc = hx('#0a0818');
        C = CS.c; W = CS.w; TK = CS.tk;
        GOLD = pal('#5a400c #9a7418 #d0a832 #ecd070 #fcf0b8');
        ROCK = GOLD;
      } else if (legMode === 1) {
        const MP = MAGMA_P[lA], AM = ARMOR_P[lB];
        ink = hx('#0a0812'); shc = MP.bg0;
        C = AM; W = [MP.deep, MP.mid, MP.hot, MP.core];
        TK = [AM[0], AM[1], AM[2], AM[3], MP.hot];
        GOLD = [MP.deep, MP.mid, MP.hot, MP.rim, MP.core];
        ROCK = AM;
      } else if (legMode === 2) {
        const CP = CONST_P[lA];
        ink = CP.rim; shc = CP.bg0;
        C = [CP.bg1, CP.fill, mix(CP.fill, CP.rim, 0.25), mix(CP.fill, CP.rim, 0.45), CP.star];
        W = [CP.fill, mix(CP.fill, CP.rim, 0.4), CP.rim, CP.star];
        TK = [CP.bg1, CP.fill, CP.rim, CP.star, CP.star];
        GOLD = CP.arc; ROCK = CP.arc;
      }

      // ---- Static room / world background ----
      const bg = new Uint32Array(n * n), B = { n, d: bg };
      const wx0 = ls < 0 ? wxOff : n - wxOff - 16, wx1 = wx0 + 16;
      const bokeh = [];

      if (legMode === 0) {
        // Carousel Night: twilight fairground sky, bokeh lights, wooden deck, striped circus canopy!
        const [CA, CB] = CAR_CAN[lA];
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          if (y < 9) {
            const stripe = Math.floor(x / 5) & 1;
            const sc = 8 + Math.round(Math.abs(Math.sin(x * 0.63)) * 2);
            if (y <= sc) { bg[y * n + x] = y === sc ? GOLD[3] : (stripe ? CA[y < 3 ? 1 : 2] : CB[y < 3 ? 1 : 2]); continue; }
          }
          if (y >= 39) {
            const row = y - 39;
            bg[y * n + x] = row === 0 ? GOLD[2] : ((x + row * 3) % 7 === 0 ? hx('#2a1812') : hx('#42261c'));
          } else {
            const tsky = (y - 9) / 30;
            bg[y * n + x] = mix(hx('#0a0c24'), hx('#221840'), clamp(tsky, 0, 1));
          }
        }
        // Distant fairground silhouette + bokeh circles
        for (let q = 0; q < 7; q++) {
          bokeh.push([K.hash(q, 1, lSeed) * n, 12 + K.hash(q, 2, lSeed) * 24, 1.8 + K.hash(q, 3, lSeed) * 2.0, q]);
        }
      } else if (legMode === 1) {
        // Magma Ironhorse: Dark industrial molten foundry chamber + blazing floor magma grate!
        const MP = MAGMA_P[lA], AM = ARMOR_P[lB];
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          let c = mix(MP.bg0, MP.bg1, clamp(y / 39, 0, 1));
          if (y < 39) {
            // Upward furnace glow washing dark steel walls
            const upGlow = Math.max(0, (y - 16) / 23);
            c = mix(c, MP.deep, upGlow * 0.55);
            if (lC === 'Smelter Vat') {
              // Overhead crucible spout pouring molten stream into magma trough!
              const sx = effFace > 0 ? 11 : 38;
              if (y < 7 && Math.abs(x - sx) <= 4) c = (Math.abs(x - sx) === 4 || y === 6) ? AM[2] : AM[1];
              if (y >= 7 && Math.abs(x - sx) <= 1.2) c = Math.abs(x - sx) < 0.6 ? MP.core : MP.hot;
              if (y >= 7 && Math.abs(x - sx) === 2) c = mix(c, MP.mid, 0.65);
              // Hanging foundry chain on opposite side
              const chX = effFace > 0 ? 41 : 8;
              if (x === chX && y < 26 && (y % 2 === 0)) c = AM[2];
            } else if (lC === 'Blast Furnace') {
              // Glowing arched iron furnace grates set in rear foundry wall
              for (const gx of [11, 38]) {
                const ad = Math.hypot((x - gx) / 6, (y - 24) / 11);
                if (ad < 1 && y < 38) {
                  const bar = (x % 3 === 0) || (y % 4 === 0);
                  c = bar ? AM[0] : (ad < 0.45 ? MP.core : ad < 0.78 ? MP.hot : MP.mid);
                } else if (ad < 1.15 && y < 38) c = AM[2];
              }
            } else {
              // Anvil Forge: heavy steel foundry bay columns + glowing rear slag vent
              if (x < 5 || x >= n - 5) c = (x === 4 || x === n - 5) ? AM[3] : ((y % 5 === 0) ? AM[2] : AM[1]);
              if (y >= 26 && y < 37 && x >= 15 && x <= 34) {
                const bar = (x % 4 === 0);
                c = bar ? AM[1] : (y > 31 ? MP.hot : MP.mid);
              }
            }
          } else if (y === 39) {
            const nearCenter = Math.abs(x - 25) < 16;
            c = nearCenter && (x % 5 === 0) ? MP.hot : AM[2];
          } else {
            // Heavy dark forged iron foundry floor with recessed central glowing magma channels (fading to dark iron at edges)
            const distC = Math.abs(x - 25);
            const inPit = distC < 15 && y >= 41 && y <= 47;
            const slot = inPit && ((x + 1) % 6 < 2) && (y !== 44);
            c = slot ? (distC < 9 && y < 46 ? MP.core : MP.hot) : ((y === 41 || y === 45) ? AM[1] : AM[0]);
            if (!slot && distC < 17 && y < 47) c = mix(c, MP.deep, clamp(1 - distC / 17, 0, 1) * 0.45);
          }
          bg[y * n + x] = c;
        }
        // Pre-seed floating forge embers into bokeh array
        for (let q = 0; q < 18; q++) {
          bokeh.push([K.hash(q, 1, lSeed) * n, K.hash(q, 2, lSeed) * n, 0.4 + K.hash(q, 3, lSeed) * 0.9, q]);
        }
      } else if (legMode === 2) {
        // Constellation: deep celestial astrolabe chart + concentric meridian rings
        const CP = CONST_P[lA];
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          const dist = Math.hypot(x - 25, y - 24);
          let c = mix(CP.bg0, CP.bg1, clamp(1 - dist / 34, 0, 1));
          if (lC === 'Astrolabe') {
            if (Math.abs(dist - 21) < 0.55 || Math.abs(dist - 14) < 0.45) c = mix(c, CP.rim, 0.28);
            if ((x === 25 || y === 24) && ((x + y) & 1) === 0 && dist < 22) c = mix(c, CP.rim, 0.22);
          } else if (lC === 'Star Grid') {
            if (x % 10 === 0 || y % 10 === 0) c = mix(c, CP.rim, 0.18);
          }
          bg[y * n + x] = c;
        }
        for (let q = 0; q < 26; q++) {
          const sx = Math.floor(K.hash(q, 1, lSeed) * n), sy = Math.floor(K.hash(q, 2, lSeed) * n);
          bokeh.push([sx, sy, K.hash(q, 3, lSeed) * TAU, q]);
          bg[sy * n + sx] = mix(CP.star, CP.bg1, 0.45);
        }
      } else {
        // Standard sunlit nursery room
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          let c;
          if (y < floorY - 3) {
            const near = ls < 0 ? x / n : 1 - x / n;
            const b = near < 0.45 ? 2 : 1;
            c = WL[b];
            if (paperK === 'Stripes' && Math.floor(x / stripeW) % 2) c = mix(WL[b], WL[b - 1], 0.4);
            if (paperK === 'Stars' && (x + (Math.floor(y / 6) % 2) * 4) % 8 === 2 && y % 6 === 2) c = WL[4];
            if (paperK === 'Stars' && (x + (Math.floor(y / 6) % 2) * 4) % 8 === 2 && (y % 6 === 1 || y % 6 === 3)) c = mix(WL[b], WL[4], 0.6);
            if (paperK === 'Stars' && ((x + (Math.floor(y / 6) % 2) * 4) % 8 === 1 || (x + (Math.floor(y / 6) % 2) * 4) % 8 === 3) && y % 6 === 2) c = mix(WL[b], WL[4], 0.6);
            if (paperK === 'Sprigs' && (x + (Math.floor(y / 5) % 2) * 3) % 6 === 1 && y % 5 === 1) c = sink(hx('#c06a6a'));
            if (paperK === 'Sprigs' && (x + (Math.floor(y / 5) % 2) * 3) % 6 === 2 && y % 5 === 2) c = sink(hx('#6a9a6a'));
          } else if (y < floorY) c = y === floorY - 3 ? WL[4] : WL[y === floorY - 1 ? 1 : 3];
          else {
            const row = y - floorY;
            let acc = 0, idx = 0; while (acc + (idx < 2 ? 2 : idx < 4 ? 3 : 4) <= row) { acc += idx < 2 ? 2 : idx < 4 ? 3 : 4; idx++; }
            const seam = row === acc, xo = x + Math.floor(K.hash(idx, 3, seed) * 40), joint = Math.floor(xo / 23);
            c = seam ? FL[1] : FL[(idx + joint) % 3 === 0 ? 3 : 2];
            if (!seam && xo % 23 === 0) c = FL[1];
            // Optional nursery braided rug under rockers
            if (hasRug) {
              const rr = Math.hypot((x - 25) / 21, (y - (footY + 1)) / 7);
              if (rr < 1) c = rr > 0.8 ? TK[1] : ((x + y) & 1 ? WL[2] : WL[1]);
            }
          }
          bg[y * n + x] = c;
        }
        // Nursery window
        const SKY = Lt.night ? pal('#0a102a #121c44 #1c2c5e #283e7c #3c589e')
          : lightK === 'Golden Hour' ? pal('#5a345a #9a4c5e #d87a58 #f4b468 #ffe098')
          : sinkR(pal('#5a7aa8 #7a9cc8 #a4c4e4 #c8e0f4 #e8f4fc'));
        for (let y = 0; y < wy1; y++) for (let x = wx0; x < wx1; x++) {
          if (x < 0 || x >= n) continue;
          const fr = x === wx0 || x === wx0 + 1 || x === wx1 - 1 || x === wx1 - 2 || y === wy1 - 1 || y === wy1 - 2 || x === wx0 + 8 || y === wy1 - 9;
          let c = fr ? WL[4] : SKY[y < wy1 - 9 ? 1 : 3];
          if (Lt.night && !fr) {
            if (Math.hypot(x - (wx0 + 5), y - 4) < 2.2) c = hx('#fff0c0');
            if ((x === wx0 + 11 && y === 3) || (x === wx0 + 12 && y === wy1 - 5)) c = hx('#d8e8ff');
          } else if (!fr) {
            const tr = Math.hypot(x - (wx0 + (ls < 0 ? 12 : 4)), (y - (wy1 - 6)) * 1.2);
            if (tr < 4.5) c = Lt.snow ? hx('#d8e8f8') : sink(hx(tr < 2.6 && (x - (wx0 + (ls < 0 ? 12 : 4)) < 0) === (ls < 0) ? '#8ab86a' : '#6a9a5a'));
          }
          if (y === wy1 - 1 || (fr && x === wx1 - 1 && ls < 0) || (fr && x === wx0 && ls > 0)) c = WL[1];
          bg[y * n + x] = c;
        }
        rect(B, wx0 - 1, wy1, wx1 - wx0 + 2, 1, Lt.snow ? hx('#e8f4fc') : WL[4]);
        rect(B, wx0 - 1, wy1 + 1, wx1 - wx0 + 2, 1, WL[1]);

        // Floor sunlight / moonlight pool
        const sunAt = (x, y) => {
          if (y < floorY) return 0;
          const dz = (y - floorY) / (n - floorY), sh = -ls * (6 + Lt.rise * 10) * dz, u = x - sh;
          if (u < wx0 + 2 || u > wx1 - 2 || Math.abs(u - (wx0 + 8.5)) < 1 || dz < 0.06) return 0;
          return dz > 0.55 && Math.abs(dz - 0.75) < 0.04 ? 0 : 1;
        };
        for (let y = floorY; y < n; y++) for (let x = 0; x < n; x++) if (sunAt(x, y)) bg[y * n + x] = mix(bg[y * n + x], Lt.key, Lt.pool);

        // Nursery wall decor (Picture / Toy Shelf / Bunting / Clock)
        const Lp = K.layer(n);
        const ph = pw - 2, pxx = face < 0 ? n - pw - pxxOff : pxxOff;
        if (decorK === 'Bunting') {
          // Festive paper pennant banner draped across top wall
          const bCols = [sinkR(RH_TACK.Red)[3], sinkR(RH_TACK.Blue)[3], GOLD[3], sinkR(RH_TACK.Green)[3]];
          for (let q = 0; q < 6; q++) {
            const bx = 4 + q * 7, by = 2 + Math.round(Math.sin((q / 5) * Math.PI) * 3);
            if (bx + 4 > wx0 - 1 && bx < wx1 + 1 && by < wy1) continue;
            const bc = bCols[q % 4];
            rect(Lp, bx, by, 5, 1, bc); rect(Lp, bx + 1, by + 1, 3, 1, bc); put(Lp, bx + 2, by + 2, bc);
          }
        } else if (ls !== -face) {
          if (decorK === 'Picture') {
            const PS = sinkR(pal('#4a6a9a #6a90c0 #9abce0')), HL = sinkR(pal('#2e5a36 #4a8a4a #7ab86a'));
            for (let y = 0; y < ph; y++) for (let x = 0; x < pw; x++) {
              const fr = x === 0 || y === 0 || x === pw - 1 || y === ph - 1;
              const hill = y > ph * 0.55 + Math.sin(x * 0.7) * 1.2;
              put(Lp, pxx + x, pyy + y, fr ? GOLD[2] : hill ? HL[y > ph * 0.75 ? 1 : 2] : Math.hypot(x - pw * 0.7, y - ph * 0.35) < 1.5 ? sink(hx('#f6d060')) : PS[2]);
            }
          } else if (decorK === 'Toy Shelf') {
            rect(Lp, pxx - 2, pyy + 8, pw + 4, 2, sink(hx('#b88446'))); rect(Lp, pxx - 2, pyy + 9, pw + 4, 1, sink(hx('#6a3e1e')));
            const BC = sinkR(RH_TACK[shelfColorK]);
            rect(Lp, pxx, pyy + 4, 4, 4, BC[2]); rect(Lp, pxx, pyy + 4, 4, 1, BC[3]);
            K.ell(Lp, pxx + pw - 2, pyy + 5.5, 2.5, 2.5, (x, y, nx, ny) => K.cel(nx, ny, [ls * 0.6, -0.6, 0.55], sinkR(RH_TACK.Red).slice(1)));
          } else if (decorK === 'Clock') {
            const cx2 = pxx + 4, cy2 = pyy + 4;
            X.disc(Lp, cx2, cy2, 4.2, (x, y) => Math.hypot(x - cx2, y - cy2) > 3.1 ? GOLD[2] : hx('#f6f0e4'));
            put(Lp, cx2, cy2, ink); put(Lp, cx2, cy2 - 2, ink); put(Lp, cx2 + 1, cy2, ink);
          }
        }
        K.commit(B, Lp, ink);
      }

      // ---- Prebake rigid horse into 96x76 half-cell grids (GF / GM / GB) ----
      const Rk = 46;
      const seg2 = (u, v, a, b, c, e) => { const dx = c - a, dy = e - b, l2 = dx * dx + dy * dy, q = clamp(((u - a) * dx + (v - b) * dy) / l2, 0, 1), ex = u - a - dx * q, ey = v - b - dy * q; return [ex * ex + ey * ey, q]; };
      const legs = [[-6.5, 14.5, -15, 4.3, 0], [6.5, 14.5, 15, 4.3, 0], [-4.8, 14.5, -12.5, 3.2, 1], [4.8, 14.5, 12.5, 3.2, 1]];
      const GW = 96, GH = 76, gi = (u, v) => clamp(((v + 2) * 2 + 0.5) | 0, 0, GH - 1) * GW + clamp(((u + 24) * 2 + 0.5) | 0, 0, GW - 1);
      const spotG = new Uint8Array(GW * GH);
      if (legMode === 1) {
        // Magma Ironhorse: incandescent magma fissures splitting armored gunmetal plates + Damascus ripple bands
        for (let gy = 0; gy < GH; gy++) for (let gx = 0; gx < GW; gx++) {
          const u = gx * 0.5 - 24, v = gy * 0.5 - 2;
          // Branching forged armor plate cracks with glowing molten seams
          const crack1 = Math.abs((v - 17.5) - Math.sin(u * 0.38) * 2.2 - u * 0.15);
          const crack2 = Math.abs((u - 5.5) + (v - 20) * 0.42 + Math.sin(v * 0.55) * 0.9);
          const crack3 = Math.abs((u + 6.5) - (v - 16) * 0.35 + Math.cos(v * 0.5) * 0.8);
          const dMin = Math.min(crack1, crack2, crack3);
          if (dMin < 0.42) spotG[gy * GW + gx] = 2; // incandescent white-hot magma core seam
          else if (dMin < 0.95) spotG[gy * GW + gx] = 1; // glowing molten fissure edge
          else if (lB === 'Damascus Steel' && Math.sin(u * 0.95 + Math.sin(v * 0.7) * 1.8) > 0.45) spotG[gy * GW + gx] = 4;
        }
      } else if (legMode < 0) {
        const srcSpots = coat.spot ? spotData : coat.flowers ? flowerData : [];
        for (const [su, sv, sr] of srcSpots) {
          const sr2 = sr * sr;
          for (let gy = Math.floor((sv - sr + 2) * 2); gy <= Math.ceil((sv + sr + 2) * 2); gy++) for (let gx = Math.floor((su - sr + 24) * 2); gx <= Math.ceil((su + sr + 24) * 2); gx++) {
            if (gx < 0 || gy < 0 || gx >= GW || gy >= GH) continue;
            const dx = gx * 0.5 - 24 - su, dy = gy * 0.5 - 2 - sv, r2 = dx * dx + dy * dy;
            if (r2 < sr2 && !spotG[gy * GW + gx]) spotG[gy * GW + gx] = r2 < 0.4225 ? 2 : 1;
          }
        }
        if (coat.pinto) {
          for (let gy = 0; gy < GH; gy++) for (let gx = 0; gx < GW; gx++) {
            const u = gx * 0.5 - 24, v = gy * 0.5 - 2;
            const a1 = (u + 6) / 5.5, b1 = (v - 18) / 4.2, a2 = (u - 8) / 4, b2 = (v - 23) / 4;
            if (a1 * a1 + b1 * b1 < 1 || a2 * a2 + b2 * b2 < 1) spotG[gy * GW + gx] = 3;
          }
        }
      }

      const lw = ls * effFace;
      const shade = (R5, nx, ny) => { const l = 0.6 * lw * nx + 0.6 * ny; return l > 0.25 ? R5[3] : l > -0.25 ? R5[2] : R5[1]; };
      function coatAt(u, v, nx, ny, edge) {
        if (legMode === 2) return edge > 0.72 ? C[3] : C[1];
        const sp = spotG[gi(u, v)];
        if (legMode === 1) {
          const MP = MAGMA_P[lA];
          if (sp === 2) return MP.core;
          if (sp === 1) return MP.hot;
          const l = 0.65 * lw * nx + 0.65 * ny;
          let idx = l > 0.6 ? 4 : l > 0.25 ? 3 : l > -0.18 ? 2 : 1;
          if (sp === 4 && idx > 0 && idx < 4) idx = idx === 1 ? 2 : idx - 1; // Damascus steel ripple
          if (ny < -0.35 && edge > 0.55) return MP.mid; // upward molten furnace rim light!
          if (edge > 0.82 && l > 0.18) return C[4]; // razor metallic specular bevel
          return C[idx];
        }
        const c = shade(C, nx, ny);
        if (sp === 3) return sinkR(RH_COAT.Bay.c)[2];
        if (sp) return coat.flowers ? (sp === 2 ? GOLD[3] : TK[2]) : mix(c, C[1], 0.6);
        if (edge > 0.8 && nx * lw > 0) return C[4];
        return c;
      }

      const isCarousel = legMode === 0 || (legMode < 0 && buildK === 'Carousel');
      const isSwingStand = legMode < 0 && buildK === 'Swing Stand';
      const isUnicorn = legMode < 0 && buildK === 'Unicorn';

      function front(u, v) {
        if (v > 26.8 || (v > 16.5 && (u < -6.5 || u > 15.8)) || u < -17.5 || u > 17.5) return 0;
        { const q = clamp((u - 3.5) / 12, 0, 1), rv = 22.5 + q * 3 - Math.sin(q * Math.PI) * 2.2; if (u > 3.5 && u < 15.5 && Math.abs(v - rv) < 0.5) return TK[1]; }
        if (Math.abs(u + 0.8) < 0.45 && v > 11.5 && v < 17) return TK[1];
        { const dx = u + 0.8, dy = v - 10.6, r2 = dx * dx + dy * dy; if (r2 < 2.25 && r2 > 0.36) return GOLD[3]; }
        const bx = u / 11, by = (v - 17.5) / 6.2, inBody1 = bx * bx + by * by < 1;
        { const d1 = (u - 3.4) * (u - 3.4) + (v - 23) * (v - 23), d2 = (u + 4.6) * (u + 4.6) + (v - 23.2) * (v - 23.2); if (d1 < 1.96 || d2 < 1.69) return TK[3]; }
        if (inBody1 && v > 20.4 && u > -4.8 && u < 3.6) return v > 22.6 ? TK[4] : TK[3];
        if (inBody1 && v > 15.2 && u > -6.2 && u < 4.4) return (v < 16.2 || u < -5.4 || u > 3.6) ? GOLD[3] : TK[2];
        for (const [a, b, c, e, far] of legs) {
          if (far) continue;
          const [d2, q] = seg2(u, v, a, b, c, e), r = 1.9 - q * 0.7;
          if (d2 < r * r) return q > 0.85 ? (legMode === 2 ? GOLD[4] : legMode === 1 ? MAGMA_P[lA].hot : ink) : coatAt(u, v, (u - a) * 0.1, 0.2, Math.sqrt(d2) / r);
        }
        return 0;
      }
      function mid(u, v) {
        if (u < -11 || u > 20.5 || v < 11.5 || v > 36) return 0;
        if (isUnicorn && seg2(u, v, 12.6, 30.2, 17.4, 34.4)[0] < 0.7225) return ((Math.floor(u + v) & 1) ? GOLD[4] : GOLD[3]);
        if (seg2(u, v, 10.4, 30.2, 10.0, 34.0)[0] < 1.0) return C[3];
        if (seg2(u, v, 11.4, 30.4, 11.8, 33.4)[0] < 0.7225) return C[1];
        if (seg2(u, v, 12.4, 30.2, 14.2, 28.8)[0] < 0.9025) return W[3];
        { const [d2, q] = seg2(u, v, 11, 29.2, 16.8, 25.2); if (d2 < 6.5025) {
          const ex = u - 12.9, ey = v - 28.4;
          if (ex * ex + ey * ey < 0.6084) return legMode === 2 ? GOLD[4] : legMode === 1 ? MAGMA_P[lA].core : ink;
          if (Math.abs(u - 15.1 + (v - 25.5) * 0.45) < 0.5) return TK[2];
          if (q > 0.86) return d2 > 1.44 && v < 25.4 ? C[0] : C[1];
          return coatAt(u, v, 0.2, 0.7, Math.sqrt(d2) / 2.55);
        } }
        { const [d2] = seg2(u, v, 6.2, 18.8, 10.6, 28.2); if (d2 < 9.9225) return coatAt(u, v, 0.4, 0.6, Math.sqrt(d2) / 3.15); }
        { const bx2 = u / 10.6, by2 = (v - 17.5) / 5.4; if (bx2 * bx2 + by2 * by2 < 1) return coatAt(u, v, bx2, by2, 0); }
        return 0;
      }
      function back(u, v) {
        if (v > 17) return 0;
        for (const [a, b, c, e, far] of legs) {
          if (!far) continue;
          const [d2, q] = seg2(u, v, a, b, c, e), r = 1.8 - q * 0.6;
          if (d2 < r * r) return q > 0.85 ? (legMode === 2 ? GOLD[4] : legMode === 1 ? MAGMA_P[lA].mid : ink) : C[1];
        }
        if (isCarousel) return 0;
        if (isSwingStand) {
          if (Math.abs(u) < 16 && v >= 2.8 && v < 4.8) return GOLD[2];
          return 0;
        }
        const bot = Rk - Math.sqrt(Math.max(0, Rk * Rk - u * u));
        if (legMode === 2 && lB === 'Crescent Moon') {
          const topArc = bot + 3.4 * Math.max(0, 1 - (u / 21) * (u / 21));
          if (Math.abs(u) < 21 && v >= bot && v < topArc) return v > topArc - 1.1 ? GOLD[4] : GOLD[3];
          return 0;
        }
        if (Math.abs(u) < 20.5 && v >= bot && v < bot + 2.6) return legMode === 1 ? (v < bot + 0.8 ? MAGMA_P[lA].mid : v > bot + 1.8 ? ROCK[4] : ROCK[2]) : (v < bot + 0.9 ? ROCK[1] : (v > bot + 1.7 ? ROCK[3] : ROCK[2]));
        for (const sgn of [-1, 1]) { const dx = u - sgn * 20.6, dy = v - 6.6, r2 = dx * dx + dy * dy; if (r2 < 3.61) return r2 < 0.64 ? GOLD[3] : ROCK[2]; }
        if (Math.abs(u) < 20.5 && v >= bot + 2.6 && v < bot + 3.2) return GOLD[2];
        return 0;
      }

      const GF = new Uint32Array(GW * GH), GM = new Uint32Array(GW * GH), GB = new Uint32Array(GW * GH);
      for (let gy = 0; gy < GH; gy++) for (let gx = 0; gx < GW; gx++) {
        const u = gx * 0.5 - 24, v = gy * 0.5 - 2, i = gy * GW + gx;
        GF[i] = front(u, v); GM[i] = GF[i] ? 0 : mid(u, v); GB[i] = GF[i] || GM[i] ? 0 : back(u, v);
      }

      // Constellation star nodes (horse frame coordinates u, v) + edges
      const STAR_NODES = [
        [15.5, 25.8], [12.5, 28.8], [10.4, 32.8], [8.2, 23.5], [5.8, 18.2], [-2.0, 18.2], [-8.8, 17.8],
        [-14.5, 4.8], [14.5, 4.8], [-19.5, 5.5], [19.5, 5.5], [0, 1.8],
      ];
      const STAR_EDGES = [[0, 1], [1, 2], [1, 3], [3, 4], [4, 5], [5, 6], [6, 7], [4, 8], [7, 9], [8, 10], [9, 11], [11, 10]];

      const L = K.layer(n), shadowM = new Uint8Array(n * n);
      let maneSw = 0, tailSw = 0;
      // Pre-allocated strand tuples: [ax, ay, dx, dy, invL2, col]
      const mane = new Array(6), tail = new Array(3);
      function swing() {
        for (let k2 = 0; k2 < 6; k2++) {
          const bu = 9.8 - k2 * 0.85, bv = 31 - k2 * 1.75, ang = -2.25 + maneSw + Math.sin(k2 * 1.7) * 0.12, len = 4.2 + (k2 % 2) * 1.2;
          const dx = Math.cos(ang) * len, dy = Math.sin(ang) * len;
          mane[k2] = [bu, bv, dx, dy, 1 / (dx * dx + dy * dy), (k2 % 2) ? W[2] : W[3]];
        }
        for (let k2 = 0; k2 < 3; k2++) {
          const ang = -2.0 + tailSw + k2 * 0.16, len = 10.5 - k2 * 1.2, bu = -10.2, bv = 19.5 - k2 * 0.6;
          const dx = Math.cos(ang) * len, dy = Math.sin(ang) * len;
          tail[k2] = [bu, bv, dx, dy, 1 / (dx * dx + dy * dy), k2 === 1 ? W[3] : W[1 + k2]];
        }
      }
      function hitStrand(u, v, m, r2) {
        const ax = u - m[0], ay = v - m[1];
        let q = (ax * m[2] + ay * m[3]) * m[4];
        if (q < 0) q = 0; else if (q > 1) q = 1;
        const ex = ax - m[2] * q, ey = ay - m[3] * q;
        return ex * ex + ey * ey < r2;
      }
      function horse(u, v) {
        const i = (((v + 2) * 2 + 0.5) | 0) * GW + (((u + 24) * 2 + 0.5) | 0);
        const f = GF[i];
        if (f) return f;
        if (u > -1 && u < 13 && v > 18 && v < 33) {
          for (let k2 = 0; k2 < 6; k2++) if (hitStrand(u, v, mane[k2], 1.1025)) return mane[k2][5];
        }
        const m = GM[i];
        if (m) return m;
        if (u < -7 && v > 5) {
          for (let k2 = 0; k2 < 3; k2++) if (hitStrand(u, v, tail[k2], 1.3225)) return tail[k2][5];
        }
        return GB[i];
      }

      // Interactive state (deterministic)
      const pushes = []; // { t, dir, x, y }
      let dragTilt = 0, dragBlend = 0, tapSeq = 0;

      return (t, dt) => {
        const ddt = Math.min(0.1, dt || 1 / 12);
        for (const tp of g.input.taps()) {
          const pushDir = tp.x * n >= x0 ? 1 : -1;
          pushes.push({ t, dir: pushDir, x: tp.x * n, y: tp.y * n, id: ++tapSeq });
          if (pushes.length > 5) pushes.shift();
        }
        const dragging = g.input.down && g.input.inside;
        const mx = g.input.x * n, my = g.input.y * n;
        if (dragging) {
          const targetTilt = clamp((g.input.x - 0.5) * 0.72 * face, -0.34, 0.34);
          dragTilt += (targetTilt - dragTilt) * Math.min(1, ddt * 9);
          dragBlend = Math.min(1, dragBlend + ddt * 8);
        } else {
          dragBlend = Math.max(0, dragBlend - ddt * 3.5);
        }

        let A = A0, pushBias = 0;
        for (const p of pushes) if (t >= p.t) {
          const age = t - p.t;
          A += 0.22 * Math.exp(-age / 3.5) * Math.min(1, age * 4);
          pushBias += p.dir * 0.14 * Math.exp(-age / 1.4) * Math.sin(age * 6);
        }
        A = Math.min(A, 0.36);
        const autoTh = A * Math.sin(om * t) + pushBias;
        const th = autoTh * (1 - dragBlend) + dragTilt * dragBlend;
        const thd = A * om * Math.cos(om * t) * (1 - dragBlend);

        maneSw = -thd * 0.38 + Math.sin(t * 1.3) * 0.06;
        tailSw = -thd * 0.48 + Math.sin(t * 1.1 + 1) * 0.07;
        swing();

        const bobY = isCarousel ? Math.sin(om * t * 0.85) * 3.2 - dragTilt * 6 : 0;
        const al = isCarousel ? -th * 0.35 : -th;
        const ca = Math.cos(al), sa = Math.sin(al);
        const Cx = x0 + (isCarousel ? 0 : effFace * Rk * th), Cy = footY + bobY - Rk;

        d.set(bg);

        // Animated background accents (Carousel bulbs/bokeh, Constellation stars/meteors, Snowy window)
        if (legMode === 0) {
          // Drifting warm bokeh fairground lights + chasing canopy marquee bulbs
          const bCols = lC === 'Amber Cyan' ? [hx('#ffd87a'), hx('#66d8f2'), hx('#ff9a52')] : lC === 'Festival' ? [hx('#ff6c7a'), hx('#ffd87a'), hx('#66d8f2')] : [hx('#ffd87a'), hx('#ffbe58'), hx('#fff0b8')];
          for (const [bx, by, br, idx] of bokeh) {
            const xw = ((bx + t * (1.2 + (idx % 3) * 0.5)) % (n + 6)) - 3;
            addGlow(d, n, xw, by, br + 1.5, bCols[idx % bCols.length], 0.26);
          }
          const phase = Math.floor(t * 5);
          for (let q = 0; q < 10; q++) {
            const bx = 2 + q * 5, on = ((q + phase) % 2) === 0;
            put(g, bx, 8, on ? hx('#fff8d8') : GOLD[2]);
            if (on) addGlow(d, n, bx, 8, 3.0, bCols[q % bCols.length], 0.36);
          }
        } else if (legMode === 1) {
          // Magma Ironhorse: pulsing foundry furnace glow, smelter stream sheen & rising forge embers!
          const MP = MAGMA_P[lA], pulse = 0.5 + 0.5 * Math.sin(t * 4.2);
          addGlow(d, n, 25, 43, 12, MP.mid, 0.24 + 0.14 * pulse);
          if (lC === 'Smelter Vat') {
            const sx = effFace > 0 ? 11 : 38;
            addGlow(d, n, sx, 24, 6.5, MP.hot, 0.24 + 0.12 * pulse);
          } else if (lC === 'Blast Furnace') {
            addGlow(d, n, 11, 26, 7.0, MP.hot, 0.22 + 0.1 * pulse);
            addGlow(d, n, 38, 26, 7.0, MP.hot, 0.22 + 0.1 * pulse);
          }
          for (const [ex, ey, sp, idx] of bokeh) {
            const yw = Math.floor(((ey - t * (5.5 + sp * 4.5)) % n + n) % n);
            const xw = Math.floor(((ex + Math.sin(t * 2.2 + idx) * 2.2) % n + n) % n);
            put(g, xw, yw, (idx % 3 === 0) ? MP.core : MP.hot);
          }
        } else if (legMode === 2) {
          const CP = CONST_P[lA];
          for (const [sx, sy, ph] of bokeh) {
            const tw = Math.sin(t * 2.8 + ph);
            if (tw > 0.35) put(g, sx, sy, tw > 0.8 ? hx('#ffffff') : CP.star);
          }
          if (lC === 'Meteor Shower') {
            const mph = frac(t * 0.45);
            if (mph < 0.4) {
              const mx0 = 42 - mph * 70, my0 = 4 + mph * 28;
              X.line(g, Math.round(mx0), Math.round(my0), Math.round(mx0 + 5), Math.round(my0 - 2), CP.star);
            }
          }
        } else if (Lt.snow && legMode < 0) {
          for (let q = 0; q < 8; q++) {
            const sx = wx0 + 2 + ((q * 3 + Math.floor(Math.sin(t + q) * 1.5)) % 12);
            const sy = Math.floor(frac(t * 0.16 + K.hash(q, 2, seed)) * (wy1 - 2));
            if (sx !== wx0 + 8 && sy !== wy1 - 9) put(g, sx, sy, hx('#f4faff'));
          }
        }

        // Brass spiral carousel pole (behind horse body top, goes through saddle to deck)
        if (isCarousel) {
          const px = Math.round(x0);
          for (let y = legMode === 0 ? 8 : 0; y <= footY + 3; y++) {
            const sp = ((y + Math.floor(t * 6)) % 4) === 0;
            put(g, px, y, sp ? GOLD[4] : GOLD[2]);
            put(g, px + 1, y, sp ? GOLD[3] : GOLD[1]);
          }
        }

        // Rasterize rocking horse from prebaked grids
        let bx0 = n, by0 = n, bx1 = 0, by1 = 0;
        for (let y = 4; y < n; y++) for (let x = 0; x < n; x++) {
          const up = (x + 0.5 - Cx) * effFace, vp = Cy - (y + 0.5);
          const u = up * ca + vp * sa, w = -up * sa + vp * ca, v = w + Rk;
          if (v < -1 || v > 36 || u < -23 || u > 23) continue;
          const c = horse(u, v);
          if (c) { L.d[y * n + x] = c; if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y; }
        }

        // Shadow on floor (Standard, Carousel Night, Porcelain)
        if (legMode !== 2) {
          shadowM.fill(0);
          const fyRef = legMode === 0 ? 41 : footY;
          for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) {
            if (!L.d[y * n + x]) continue;
            const h = fyRef - y, sx = Math.round(x - ls * h * (legMode === 0 ? 0.15 : 0.52)), sy = Math.round(fyRef + h * 0.2 + 0.5);
            if (sx >= 0 && sx < n && sy >= (legMode === 0 ? 39 : floorY) && sy < n) { shadowM[sy * n + sx] = 1; if (sx + 1 < n) shadowM[sy * n + sx + 1] = 1; }
          }
          for (let i = 0; i < n * n; i++) if (shadowM[i]) d[i] = mix(d[i], shc, legMode === 1 ? 0.26 : 0.45);
        }

        // Victorian Safety Swing Stand base frame (drawn behind/under hooves when buildK === 'Swing Stand')
        if (isSwingStand) {
          const by = footY + 1;
          rect(g, x0 - 17, by, 34, 3, ROCK[2]);
          rect(g, x0 - 17, by, 34, 1, ROCK[3]);
          rect(g, x0 - 15, by - 5, 2, 5, ROCK[1]); rect(g, x0 + 13, by - 5, 2, 5, ROCK[1]);
          put(g, x0 - 14, by - 4, GOLD[4]); put(g, x0 + 14, by - 4, GOLD[4]);
        }

        commitBox(g, L, ink, bx0 - 1, by0 - 1, bx1 + 1, by1 + 1);

        // Foreground spiral pole section above saddle on Carousel
        if (isCarousel) {
          const px = Math.round(x0);
          for (let y = legMode === 0 ? 8 : 0; y < Math.round(footY + bobY - 22); y++) {
            const sp = ((y + Math.floor(t * 6)) % 4) === 0;
            put(g, px, y, sp ? GOLD[4] : GOLD[3]);
          }
        }

        // Constellation luminous star-lines & pulsing star-vertices over the silhouette!
        if (legMode === 2) {
          const CP = CONST_P[lA];
          const toScreen = (u, v) => {
            const w = v - Rk;
            const up = u * ca - w * sa, vp = u * sa + w * ca;
            return [Cx + up * effFace, Cy - vp];
          };
          const pts = STAR_NODES.map(([u, v]) => toScreen(u, v));
          for (const [ia, ib] of STAR_EDGES) {
            X.line(g, Math.round(pts[ia][0]), Math.round(pts[ia][1]), Math.round(pts[ib][0]), Math.round(pts[ib][1]), CP.rim);
          }
          for (let i = 0; i < pts.length; i++) {
            const [sx, sy] = pts[i], pulse = Math.sin(t * 4 + i * 1.3) > 0.25;
            if (i === 1 || i === 4 || i === 5 || i === 9 || i === 10) addGlow(d, n, sx, sy, 2.8, CP.rim, 0.34);
            putSpark(g, sx, sy, hx('#ffffff'), CP.star, pulse || i === 1 || i === 5);
          }
        }

        // Magma Ironhorse: live incandescent core glow, rocker forge sparks & traveling steel specular glint!
        if (legMode === 1) {
          const MP = MAGMA_P[lA], pulse = 0.5 + 0.5 * Math.sin(t * 5.2);
          const gx = Math.round(x0 + th * 18 + 3 * effFace), gy = Math.round(footY - 19);
          put(g, gx, gy, hx('#ffffff')); put(g, gx + 1, gy, ARMOR_P[lB][4]);
          addGlow(d, n, x0 + th * 12, footY - 18, 6.0, MP.hot, 0.22 + 0.14 * pulse);
          // Incandescent sparks flying off rocking steel blade contact point!
          const rx = Math.round(x0 + effFace * th * 24), ry = footY + 1;
          addGlow(d, n, rx, ry, 4.5, MP.hot, 0.34);
          for (let q = 0; q < 5; q++) {
            const ph = frac(t * 2.4 + q * 0.2), side = (q & 1) ? 1 : -1;
            const sx = Math.round(rx + side * (1.5 + ph * 8.5)), sy = Math.round(ry - Math.sin(ph * Math.PI) * (3 + (q % 3) * 1.4));
            put(g, sx, sy, ph < 0.45 ? MP.core : MP.hot);
          }
        }

        // Tap sparkles & golden/forge dust motes
        const spCol = legMode === 2 ? CONST_P[lA].star : legMode === 1 ? MAGMA_P[lA].hot : GOLD[4];
        for (const p of pushes) {
          const age = t - p.t;
          if (age < 0 || age > 1.3) continue;
          const fade = 1 - age / 1.3;
          addGlow(d, n, p.x, p.y, 4.5 + age * 4, spCol, 0.32 * fade);
          for (let q = 0; q < 6; q++) {
            const ang = (q / 6) * TAU + p.id * 0.9 + age * 1.8;
            const rad = 1.5 + age * 7.5;
            putSpark(g, p.x + Math.cos(ang) * rad, p.y + Math.sin(ang) * rad - age * 2, hx('#fffbe6'), spCol, fade > 0.55);
          }
        }

        // Hold / drag interactive hand-rocking glow & swirling dust motes
        if (dragging) {
          addGlow(d, n, mx, my, 5.5, spCol, 0.38);
          putSpark(g, mx, my, hx('#fffbe6'), spCol, true);
          for (let q = 0; q < 3; q++) {
            const ang = t * 4.5 + q * (TAU / 3);
            put(g, Math.round(mx + Math.cos(ang) * 3.5), Math.round(my + Math.sin(ang) * 2.5), spCol);
          }
        }

        // Rare Find (Standard prints only): Tier 1 Toy Drum / Tier 2 Teddy Bear
        if (legMode < 0 && rf.tier === 1) {
          // Striped red-and-gold toy parade drum with crossed wooden drumsticks on the nursery floor!
          const dx = clamp(effFace > 0 ? 7 : n - 8, 5, n - 6), dy = clamp(footY + 1, 34, n - 5);
          const tapB = Math.sin(t * 6.5) > 0.7 ? -1 : 0;
          rect(g, dx - 3, dy - 2, 7, 5, hx('#c8322c'));
          for (let q = -2; q <= 2; q += 2) { put(g, dx + q, dy - 1, hx('#f4cc48')); put(g, dx + q + 1, dy + 1, hx('#f4cc48')); }
          rect(g, dx - 3, dy - 3, 7, 1, hx('#f8eed4')); // drumhead
          rect(g, dx - 3, dy + 2, 7, 1, hx('#3a241a')); // bottom rim
          // Crossed drumsticks bobbing gently
          put(g, dx - 3, dy - 5 + tapB, hx('#e0b468')); put(g, dx - 2, dy - 4 + tapB, hx('#c08c44')); put(g, dx - 1, dy - 3, hx('#fff0c0'));
          put(g, dx + 3, dy - 5 - tapB, hx('#e0b468')); put(g, dx + 2, dy - 4 - tapB, hx('#c08c44')); put(g, dx + 1, dy - 3, hx('#fff0c0'));
        } else if (legMode < 0 && rf.tier === 2) {
          // Cozy stitched honey-brown Teddy Bear with crimson bow-tie watching the rocking horse!
          const bx = clamp(effFace > 0 ? 7 : n - 8, 5, n - 6), by = clamp(footY, 34, n - 6);
          const nod = Math.sin(t * 2.6) > 0.65 ? -1 : 0;
          const t1 = hx('#6a3c1c'), t2 = hx('#b0723a'), t3 = hx('#e4b074'), bow = hx('#d83238');
          // Plump sitting body & paws
          rect(g, bx - 2, by - 1, 5, 4, t2);
          rect(g, bx - 1, by, 3, 2, t3); // belly patch
          put(g, bx - 3, by + 2, t1); put(g, bx + 3, by + 2, t1); // sitting feet
          put(g, bx - 3, by + nod, t2); put(g, bx + 3, by - nod, t2); // waving paws
          // Bow tie
          put(g, bx - 1, by - 1, bow); put(g, bx, by - 1, hx('#ff7a70')); put(g, bx + 1, by - 1, bow);
          // Round head, ears & dark button eyes
          rect(g, bx - 2, by - 4, 5, 3, t2);
          put(g, bx - 2, by - 5, t1); put(g, bx + 2, by - 5, t1); // round ears
          put(g, bx - 1, by - 3, ink); put(g, bx + 1, by - 3, ink); // button eyes
          put(g, bx, by - 2, t3); // snout
        }
      };
    },
  });
})();

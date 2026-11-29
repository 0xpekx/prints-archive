// Daily issue: from collections-replacements/lab/public/js/p68-garden-life.js (server/tools/import-daily-issue.mjs), its counted pieces only
// Set 4 · Garden Life: the small lives of a summer garden, close up in chunky cells: butterflies on a flowering
// bush, snails racing on a wet track, dandelion clocks letting go of their seeds. Each is lit by one light and
// never still. Uses the U.K4 kit from p31-cartography.
(function () {
  'use strict';
  const Math = window.Math;   // a local handle: hot loops look it up a lot
  const P = window.Proto, U = P.U, X = U.X, K = U.K4;
  const add = def => P.addPixel(Object.assign({ set: 4, fam: 'Buttercup Patch' }, def));
  const T = (g, k, v) => (g.trait ? g.trait(k, v) : v);
  const { mixPk: mix, put, rect, line } = X;
  const hx = K.hx, TAU = Math.PI * 2;
  const cl = (v, a, b) => (v < a ? a : v > b ? b : v);
  const ramp = s => s.trim().split(/\s+/).map(hx);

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
  const wpickH = (R, g, home, opts) => { const v = wpick(R, opts); return g.home ? home : v; };
  const ease = u => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));
  // a material ramp under a light: shadow steps lean to the ambient, lit steps to the key
  const under = (r, L) => r.map((c, i) => { const k = r.length > 1 ? i / (r.length - 1) : 0.5; return mix(mix(c, L.amb, L.sh * (1 - k * 0.7)), L.key, L.lt * k * k); });
  // K.commit inside a box only (a small object on a big layer): ink outline, then the layer's cells, then clear them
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
  // K.hash, kept local so hot loops don't reach across files
  const imul = Math.imul, hash = (x, y, s = 0) => { let h = imul(x | 0, 374761393) + imul(y | 0, 668265263) + imul(s | 0, 1274126177) | 0; h = imul(h ^ h >>> 13, 1103515245); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
  const sprite = rows => rows.map(r => r.split(''));
  const blendAt = (g, x, y, c, a) => {
    const ix = Math.round(x), iy = Math.round(y), n = g.n;
    if (ix < 0 || ix >= n || iy < 0 || iy >= n) return;
    const i = iy * n + ix;
    g.d[i] = mix(g.d[i], c, a);
  };
  const ringAt = (g, cx, cy, r, c, a = 0.75) => {
    const steps = Math.max(12, Math.round(r * 7));
    for (let i = 0; i < steps; i++) {
      const an = i / steps * TAU;
      blendAt(g, cx + Math.cos(an) * r, cy + Math.sin(an) * r, c, a);
    }
  };

  // ================================================================ BUTTERFLIES
  const WING_L = sprite(['...accc', '.aaabcw', 'aaaabbc', 'daaabc.', 'daaab..', 'dhhhm..', 'dhhsmm.', '.hhmm..', '..m....']);
  const WING_S = sprite(['..accc', '.aabcw', 'aaabcc', 'daab..', 'dhhm..', 'dhsm..', '.mm...']);
  const WING_T = sprite(['...accc', '.aaabcw', 'aaaabbc', 'daaabc.', 'daaab..', 'dhhhm..', 'dhhsmm.', '.hhmm..', '..hm...', '...m...']);
  const SHUT_L = sprite(['.....uu..', '....uuvn.', '....uvvn.', '...uuuun.', '...uuuun.', '..hnnuuu.', '.hhhhnnu.', '.hoohhhn.', '.hoohhh..', '..hhhh...', 'bbbbbbbbe']);
  const SHUT_S = sprite(['....u..', '...uvn.', '...uun.', '..uuun.', '.hnnuu.', '.hhhnn.', '.hohh..', '..hh...', 'bbbbbbe']);
  const SPECIES = {
    Peacock: { big: 1, a: '#b8342c', b: '#cc4a30', c: '#33243a', w: '#9cd2f2', d: '#4a2a26', h: '#a02e2a', s: '#4c7ccc', m: '#3a2a30', u: '#3e3236', v: '#5a4a4c', body: '#2e2024' },
    Admiral: { big: 1, a: '#2c2428', b: '#e4482c', c: '#2c2428', w: '#f6f2ea', d: '#1e181c', h: '#30282c', s: '#30282c', m: '#e4482c', u: '#4c3c44', v: '#c8543c', body: '#1e181c' },
    White: { big: 0, a: '#f4f2e6', b: '#f4f2e6', c: '#3e3e48', w: '#3e3e48', d: '#9a9a88', h: '#eeecd8', s: '#eeecd8', m: '#e6e4cc', u: '#e4ecbc', v: '#ccd89a', body: '#4a4a48' },
    Brimstone: { big: 1, a: '#f2e04e', b: '#f2e04e', c: '#ead044', w: '#ec8c2e', d: '#b0a43e', h: '#ecda4a', s: '#ec8c2e', m: '#e2d046', u: '#dcec88', v: '#c2d66c', body: '#5a5432' },
    Blue: { big: 0, a: '#6a8cec', b: '#7ea0f4', c: '#5a7adc', w: '#5a7adc', d: '#3a4a8c', h: '#6a88e6', s: '#6a88e6', m: '#eef0ff', u: '#ccccd2', v: '#ec8c44', body: '#2c3050' },
    Painted: { big: 1, a: '#ea8c4c', b: '#f4a868', c: '#2c2228', w: '#f6f0e2', d: '#6a4232', h: '#e6844a', s: '#2c2228', m: '#3c2c2a', u: '#dcbc94', v: '#8c6c5a', body: '#3a2a26' },
    Tortoiseshell: { big: 1, a: '#ea662c', b: '#2c2228', c: '#f2d254', w: '#2c2228', d: '#4a3028', h: '#e8662c', s: '#4a3a40', m: '#2e2632', u: '#6c5242', v: '#a48264', body: '#2c2024' },
    Monarch: { big: 1, a: '#ee7822', b: '#ff9c34', c: '#241a1e', w: '#fff4e0', d: '#48281c', h: '#e46c20', s: '#fff0d8', m: '#241a1e', u: '#e49642', v: '#2c1e22', body: '#241a1e' },
    Swallowtail: { big: 1, tail: 1, a: '#f4df64', b: '#2a222c', c: '#28202a', w: '#fceaa0', d: '#564c2e', h: '#ebd254', s: '#4888e0', m: '#2a222c', u: '#dcd088', v: '#504a34', body: '#2a222c' },
    Morpho: { big: 1, a: '#2484ec', b: '#52c4ff', c: '#1c2444', w: '#d4f2ff', d: '#1c3068', h: '#2076dc', s: '#7ce0ff', m: '#1a203c', u: '#5a443c', v: '#c89a68', body: '#1a2034' },
    Luna: { big: 1, tail: 1, a: '#a4d8a6', b: '#cce8c0', c: '#92647c', w: '#f2dc9a', d: '#648e6c', h: '#96cc9c', s: '#e6b87c', m: '#d4ecc4', u: '#8ec094', v: '#b4d8ae', body: '#e6e4d2' },
  };
  const BLOOMS = {
    'Purple Buddleia': ramp('#2e1840 #4c2668 #723c94 #9a5cba #c086d6 #e2b8ee'),
    'Magenta Buddleia': ramp('#3e1438 #66205a #942e7a #be4c98 #dc7cb6 #f4b4d6'),
    'White Buddleia': ramp('#4a4a5c #74748a #a2a2b2 #ccc8d0 #ebe6e6 #fffaf0'),
    Lavender: ramp('#262450 #3c3878 #5a52a0 #7c72c2 #a29ade #cac4f0'),
    Sunflowers: ramp('#5e3210 #985614 #d4881a #f0b624 #fcd84e #fff29a'),
    'Wild Roses': ramp('#581828 #8c2840 #c24260 #e46c84 #f49eb0 #ffd4dc'),
  };
  const BUTTER_LIGHT = {
    Noon: { sky: ramp('#3c7cd0 #4e8edc #64a2e6 #80b6ee #a2cbf2'), far: ramp('#366454 #48785e #609068'), haze: hx('#a2c8e0'),
      leaf: ramp('#14281e #1e3a26 #2c5230 #3e6c38 #5a8c44 #84b05c'), key: hx('#fff4d6'), amb: hx('#28406a'), sh: 0.15, lt: 0.18, sun: ramp('#fff2c4 #fffcee'), ink: hx('#1a1424'), sx: 0.18 },
    Morning: { sky: ramp('#6a8ccc #84a2d6 #a2b8de #c4cce2 #e6dcda'), far: ramp('#4a6a6c #5e7e74 #7a947e'), haze: hx('#c6d0dc'),
      leaf: ramp('#16262a #203a30 #2e5236 #42683e #5e8448 #88a660'), key: hx('#ffe8c8'), amb: hx('#34486e'), sh: 0.2, lt: 0.16, sun: ramp('#ffe6bc #fff8ea'), ink: hx('#1a1828'), sx: 0.12 },
    'Golden Hour': { sky: ramp('#4a5496 #7264a0 #a6789c #d89682 #f2be86'), far: ramp('#3c4c48 #546450 #748058'), haze: hx('#d8b294'),
      leaf: ramp('#1a2218 #2a341e #3e4e26 #586830 #7a863a #aea852'), key: hx('#ffd084'), amb: hx('#3a3466'), sh: 0.22, lt: 0.3, sun: ramp('#ffd280 #fff2cc'), ink: hx('#1c1420'), sx: 0.84 },
    Sunshower: { sky: ramp('#3c4e72 #52688a #6e86a4 #90a6bc #b8c6d2'), far: ramp('#2c4a46 #3e6256 #547c66'), haze: hx('#9eb2c2'),
      leaf: ramp('#122220 #1a342a #264c34 #386640 #50844e #78a866'), key: hx('#eef6ff'), amb: hx('#24344e'), sh: 0.22, lt: 0.16, sun: ramp('#e8f2ff #ffffff'), ink: hx('#141824'), sx: 0.22 },
    Twilight: { sky: ramp('#141838 #202454 #363274 #5a4488 #945882'), far: ramp('#1c243a #28344c #3a4660'), haze: hx('#584874'),
      leaf: ramp('#0e1422 #16202e #20303c #2e444c #446060 #668478'), key: hx('#ffc88e'), amb: hx('#1a1c42'), sh: 0.28, lt: 0.24, sun: ramp('#ffd498 #fff0cc'), ink: hx('#10101e'), sx: 0.78 },
  };

  add({
    name: 'Butterflies', countTraits: ["Flowers","Light","Rare Find"], seed: 0, sizes: [50], fps: 12,
    interactive: 'Tap to burst nectar pollen and startle butterflies into a dance; hold and drag to summon a warm sunbeam fingertip they flutter toward.',
    recipe: 'A summer garden bush close up — buddleia cones, lavender spikes, sunflowers or wild roses against a hedge, picket fence or stone wall — with butterflies basking and fluttering in noon sun, morning mist, golden hour, sunshowers or firefly twilight. Tap to burst pollen and startle them; hold and drag a sunbeam lure they gather around. In homage to the Wing Dome collection from Drop 03.',
    make(R, U, g) {
      const { n, d } = g;
      const leg = legOf(g, 'Butterflies', ['Quantum Vivarium', 'Entomology Case', 'Moonlit Lantern']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');

      // Standard parameters rolled deterministically from R (never shifted by leg)
      const seed = R.int(1, 9999);
      const lightK = wpickH(R, g, 'Noon', [['Noon', 30], ['Morning', 22], ['Golden Hour', 24], ['Sunshower', 14], ['Twilight', 10]]);
      const bloomK = wpickH(R, g, 'Purple Buddleia', [['Purple Buddleia', 24], ['Magenta Buddleia', 14], ['White Buddleia', 10], ['Lavender', 20], ['Sunflowers', 18], ['Wild Roses', 14]]);
      const backdropK = wpickH(R, g, 'Garden Hedge', [['Garden Hedge', 36], ['Picket Fence', 24], ['Stone Wall', 20], ['Meadow Hills', 20]]);
      const flockK = wpickH(R, g, 'Mixed', [['Mixed', 42], ['Monarchs', 20], ['Swallowtails', 16], ['Morphos', 12], ['Luna Moths', 10]]);
      const atmoRaw = wpickH(R, g, 'Clear', [['Clear', 38], ['Pollen Drift', 24], ['Sunbeams', 20], ['Bumblebees', 18]]);
      const count = g.home ? 4 : R.int(3, 5);
      const C = BUTTER_LIGHT[lightK];

      // ================================================ LEGENDARY 1: QUANTUM VIVARIUM
      if (leg && leg.id === 0) {
        const LR = leg.R, lseed = LR.int(1, 9999);
        const plasmaK = wpick(LR, [['Arc Cyan', 38], ['Fusion Amber', 32], ['Ion Violet', 30]]);
        const chambK = wpick(LR, [['Ceramic White', 38], ['Obsidian Lab', 32], ['Cryo Titanium', 30]]);
        const fieldK = wpick(LR, [['Gyro Rings', 38], ['Helix Column', 32], ['Hex Vault', 30]]);
        T(g, 'Plasma', plasmaK); T(g, 'Chamber', chambK); T(g, 'Field', fieldK);
        const PLASMAS = {
          'Arc Cyan': { r: ramp('#0c3c72 #1882cc #3cd0ff #9cf2ff #ecffff'), acc: hx('#ff9c38'), wing2: hx('#66a8ff') },
          'Fusion Amber': { r: ramp('#6e240c #c44e14 #ff9824 #ffd864 #fffbe0'), acc: hx('#4ce4ff'), wing2: hx('#ff6e48') },
          'Ion Violet': { r: ramp('#34126e #7228c4 #bc5cff #e2a4ff #faf0ff'), acc: hx('#4ce8ff'), wing2: hx('#ff76d0') },
        };
        const CHAMBS = {
          'Ceramic White': { shell: ramp('#243046 #465874 #7c92b0 #b6c8de #dde9f6 #f5faff'), bay: ramp('#090f1d #101a2e #182642'), deck: ramp('#182236 #2c3c56 #506482 #8ca2be'), ink: hx('#0b101e') },
          'Obsidian Lab': { shell: ramp('#0e1422 #1a2438 #2e3e5a #4e6486 #829cbe #c2d6ee'), bay: ramp('#060a14 #0b1222 #131e34'), deck: ramp('#0c1220 #18243a #2b3e5c #4e688c'), ink: hx('#070a14') },
          'Cryo Titanium': { shell: ramp('#122034 #243a56 #406286 #6e96ba #aacce6 #e2f2fc'), bay: ramp('#071222 #0e1f36 #183252'), deck: ramp('#0e1c30 #1c324e #345478 #5c84aa'), ink: hx('#08101c') },
        };
        const PL = PLASMAS[plasmaK], CH = CHAMBS[chambK];
        const bg = new Uint32Array(n * n), g0 = { n, d: bg };
        const cx = 25 + LR.int(-1, 1), cy = fieldK === 'Helix Column' ? 22 : 21;

        // precompute sleek clean-room containment chamber & recessed dark bay
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          const dx = Math.abs(x - 24.5), dy = y - 21;
          // chamfered clean-room outer frame
          const inBay = y >= 6 && y <= 37 && x >= 4 && x <= n - 5 && (dx + Math.max(0, 6 - y) + Math.max(0, y - 37) < 23) && (fieldK !== 'Hex Vault' || (dx + Math.abs(dy) * 0.85 < 25));
          if (y >= 38) {
            // clean-room perspective floor deck
            const dRow = y - 38;
            const seamH = (y === 38 || y === 42 || y === 47);
            const pX = (x - 24.5) / (1 + dRow * 0.14);
            const seamV = Math.abs(pX - Math.round(pX / 6) * 6) < 0.35;
            let c = CH.deck[y < 41 ? 2 : y < 45 ? 1 : 0];
            if (y === 38) c = CH.shell[4];
            else if (seamH || seamV) c = CH.deck[0];
            bg[y * n + x] = c;
          } else if (inBay) {
            // dark recessed quantum bay with subtle telemetry glass grid
            let c = CH.bay[y < 14 ? 0 : y < 28 ? 1 : 2];
            if ((x % 8 === 0 || y % 8 === 0) && ((x + y) & 1)) c = mix(c, CH.shell[2], 0.18);
            bg[y * n + x] = c;
          } else {
            // sleek ceramic/titanium clean-room bulkhead panels
            const rim = Math.min(x, n - 1 - x, y);
            const panelSeam = (y === 3 || x === 12 || x === 37);
            let c = y < 6 ? CH.shell[rim < 1 ? 2 : 4] : CH.shell[x < 25 ? 4 : 3];
            if (x === 4 || x === n - 5 || y === 6 || y === 37) c = CH.shell[5];
            if (panelSeam) c = CH.shell[1];
            if (rim === 0) c = CH.shell[0];
            bg[y * n + x] = c;
          }
        }
        // top ceiling projector emitter & clean-room status telemetry LEDs
        rect(g0, cx - 6, 2, 13, 3, CH.shell[2]);
        rect(g0, cx - 4, 4, 9, 2, CH.shell[4]);
        rect(g0, cx - 2, 5, 5, 1, PL.r[3]);
        for (let k = 0; k < 3; k++) {
          put(g0, 6 + k * 2, 2, k === 0 ? PL.acc : PL.r[2]);
          put(g0, n - 7 - k * 2, 2, k === 0 ? PL.acc : PL.r[2]);
        }
        // lower magnetic levitation pedestal on clean-room floor
        for (let y = 37; y <= 43; y++) {
          const hw = y === 37 ? 6 : y < 40 ? 9 : 11;
          for (let x = cx - hw; x <= cx + hw; x++) {
            const edge = Math.abs(x - cx) >= hw - 1;
            bg[y * n + x] = y === 38 ? PL.r[2] : y === 37 ? CH.shell[5] : edge ? CH.shell[1] : CH.shell[3];
          }
        }
        rect(g0, cx - 4, 38, 9, 1, PL.r[4]);
        // side field capacitor pylons for Hex Vault
        if (fieldK === 'Hex Vault') {
          for (const px of [7, n - 9]) {
            rect(g0, px, 11, 2, 24, CH.shell[3]);
            rect(g0, px + (px < 25 ? 2 : -1), 13, 1, 20, CH.shell[5]);
            for (let y = 14; y < 32; y += 4) put(g0, px + (px < 25 ? 2 : -1), y, PL.r[3]);
          }
        }

        // quantum energy butterflies orbiting the containment field (spread cleanly around the core!)
        const bCount = LR.int(3, 4), flies = [];
        for (let k = 0; k < bCount; k++) {
          const ang0 = k / bCount * TAU + 0.45 + LR.range(-0.2, 0.2);
          const rx = LR.range(11.5, 15.5), ry = LR.range(8.5, 11.5);
          const ox0 = cl(cx + Math.cos(ang0) * rx, 8, n - 9), oy0 = cl(cy + Math.sin(ang0) * ry, 9, 34);
          flies.push({
            k, ang: ang0, rx, ry, sp: (k & 1 ? 1 : -1) * LR.range(0.7, 1.15), ph: LR.range(0, TAU),
            ox: ox0, oy: oy0, big: k < 2, tail: k === 0 && LR.bool(0.5),
            alt: (k & 1) === 1,
          });
        }
        const Lb = K.layer(n);
        const sparks = [];
        let surgeT = -99, surgeX = cx, surgeY = cy, tapSeq = 0;

        return (t) => {
          for (const tp of g.input.taps()) {
            surgeT = t; surgeX = tp.x * n; surgeY = tp.y * n; tapSeq++;
            for (let i = 0; i < 14; i++) {
              const a = i / 14 * TAU + hash(tapSeq, i, lseed) * 0.35, spd = 9 + hash(i, tapSeq, lseed + 3) * 12;
              sparks.push({ x: surgeX, y: surgeY, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, t0: t, c: i % 3 === 0 ? PL.acc : PL.r[3] });
            }
          }
          d.set(bg);
          const drag = g.input.down && g.input.inside;
          const mx = drag ? g.input.x * n : cx, my = drag ? g.input.y * n : cy;
          const surge = t - surgeT < 0.85 ? 1 - (t - surgeT) / 0.85 : 0;
          const pulse = 0.88 + 0.12 * Math.sin(t * 4.5 + lseed) + surge * 0.35;

          // plasma core radial illumination + floor emitter spill (fast bounded loop)
          const grR = fieldK === 'Helix Column' ? 14 : 16, gr2 = grR * grR;
          const gx0 = Math.max(4, Math.floor(cx - grR)), gx1 = Math.min(n - 5, Math.ceil(cx + grR));
          const gy0 = Math.max(6, Math.floor(cy - grR)), gy1 = Math.min(44, Math.ceil(cy + grR));
          for (let y = gy0; y <= gy1; y++) {
            const dy2 = (y - cy) * (y - cy);
            for (let x = gx0; x <= gx1; x++) {
              const dd = (x - cx) * (x - cx) + dy2;
              if (dd < gr2) {
                const w = (1 - dd / gr2) * 0.42 * cl(pulse, 0, 1.3);
                d[y * n + x] = mix(d[y * n + x], PL.r[1], w);
              }
            }
          }

          // containment field geometry: Gyro Rings, Helix Column, or Hex Vault
          if (fieldK === 'Helix Column') {
            // vertical plasma beam + helical strands + 3 levitating magnetic stabilizer rings
            for (let y = 6; y <= 37; y++) {
              const u = (y - 6) / 31;
              blendAt(g, cx - 2, y, PL.r[1], 0.5); blendAt(g, cx + 2, y, PL.r[1], 0.5);
              blendAt(g, cx - 1, y, PL.r[2], 0.8); blendAt(g, cx + 1, y, PL.r[2], 0.8);
              put(g, cx, y, ((y + ((t * 14) | 0)) % 4 === 0) ? PL.r[4] : PL.r[3]);
              const hx1 = cx + Math.sin(u * 9 - t * 5 + lseed) * 4.2;
              const hx2 = cx - Math.sin(u * 9 - t * 5 + lseed) * 4.2;
              blendAt(g, hx1, y, PL.r[3], 0.85);
              blendAt(g, hx2, y, PL.acc, 0.55);
            }
            for (let ri = 0; ri < 3; ri++) {
              const ry = 12 + ri * 9 + Math.sin(t * 2.2 + ri * 1.6) * 0.9;
              const rx = ri === 1 ? 12 : 9.5;
              for (let i = 0; i < 36; i++) {
                const a = i / 36 * TAU, px = cx + Math.cos(a) * rx, py = ry + Math.sin(a) * 2.3;
                const front = Math.sin(a) >= 0;
                put(g, Math.round(px), Math.round(py), front ? CH.shell[5] : CH.shell[2]);
                if (front && (i % 3 === 0)) put(g, Math.round(px), Math.round(py + 1), PL.r[3]);
              }
            }
          } else if (fieldK === 'Hex Vault') {
            // energy conduits from side pylons into central core
            for (let x = 9; x <= n - 10; x++) {
              const wy = cy + Math.round(Math.sin(x * 0.45 + t * 8) * (0.8 + surge * 1.4));
              blendAt(g, x, wy, PL.r[2], 0.65);
              if (((x + ((t * 16) | 0)) % 5) === 0) put(g, x, wy, PL.r[4]);
            }
            // large segmented floating magnetic halo ring
            const rHalo = 12.2 + Math.sin(t * 2.4) * 0.4;
            for (let i = 0; i < 48; i++) {
              const a = i / 48 * TAU + t * 0.45;
              const px = cx + Math.cos(a) * rHalo, py = cy + Math.sin(a) * rHalo * 0.88;
              const seg = (i % 8) < 5;
              put(g, Math.round(px), Math.round(py), seg ? CH.shell[5] : PL.r[3]);
              if (seg) blendAt(g, cx + Math.cos(a) * (rHalo - 1), cy + Math.sin(a) * (rHalo - 1) * 0.88, PL.r[2], 0.75);
            }
          } else {
            // Gyro Rings: twin intersecting tilted floating magnetic energy rings
            const tilt1 = 0.42 + Math.sin(t * 0.9 + lseed) * 0.08;
            const tilt2 = -0.42 + Math.cos(t * 0.8 + lseed) * 0.08;
            for (const [tilt, rx, ry, dirR] of [[tilt1, 14.5, 5.2, 1], [tilt2, 13.5, 5.0, -1]]) {
              const ct = Math.cos(tilt), st = Math.sin(tilt);
              for (let i = 0; i < 44; i++) {
                const a = i / 44 * TAU;
                const ex = Math.cos(a) * rx, ey = Math.sin(a) * ry;
                const px = cx + ex * ct - ey * st, py = cy + ex * st + ey * ct;
                const front = Math.sin(a) >= 0;
                const glowNode = ((i + Math.floor(t * 10 * dirR)) % 11 + 11) % 11 === 0;
                put(g, Math.round(px), Math.round(py), glowNode ? PL.r[4] : front ? CH.shell[5] : CH.shell[2]);
                if (front) blendAt(g, px, py + 1, PL.r[2], 0.6);
              }
            }
          }

          // pulsing suspended plasma core orb
          if (fieldK !== 'Helix Column') {
            const cr = 3.7 + Math.sin(t * 5 + lseed) * 0.35 + surge * 0.8;
            K.ell(g, cx, cy, cr, cr, (x, y, nx, ny) => {
              const rr = nx * nx + ny * ny;
              return rr < 0.25 ? PL.r[4] : rr < 0.62 ? PL.r[3] : PL.r[2];
            });
            // crackling orbital core sparks
            for (let k = 0; k < 3; k++) {
              const a = t * 3.8 + k * 2.1 + lseed;
              put(g, Math.round(cx + Math.cos(a) * (cr + 1.8)), Math.round(cy + Math.sin(a) * (cr + 1.4)), k === 0 ? PL.acc : PL.r[4]);
            }
          }

          // magnetic tractor beam & reticle when dragging
          if (drag) {
            const steps = 16;
            for (let i = 1; i < steps; i++) {
              const u = i / steps, jitter = Math.sin(u * 12 + t * 18) * 1.1;
              blendAt(g, cx + (mx - cx) * u, cy + (my - cy) * u + jitter, PL.r[3], 0.7);
            }
            ringAt(g, mx, my, 3.6 + Math.sin(t * 7) * 0.5, PL.r[3], 0.85);
            put(g, Math.round(mx), Math.round(my), PL.r[4]);
            put(g, Math.round(mx - 4), Math.round(my), PL.acc); put(g, Math.round(mx + 4), Math.round(my), PL.acc);
            put(g, Math.round(mx), Math.round(my - 4), PL.acc); put(g, Math.round(mx), Math.round(my + 4), PL.acc);
          }

          // tap plasma shockwave rings
          if (surge > 0) {
            const u = 1 - surge;
            ringAt(g, surgeX, surgeY, 2 + u * 15, PL.r[4], surge * 0.9);
            ringAt(g, surgeX, surgeY, 1 + u * 11, PL.r[2], surge * 0.65);
          }

          // quantum energy butterflies with sleek metallic bodies & luminous plasma wings
          for (const b of flies) {
            const an = b.ang + t * b.sp * (1 + surge * 1.4);
            const tx = drag ? cl(mx + Math.cos(t * 2.6 + b.k * 1.7) * 8.5, 7, n - 8) : cl(cx + Math.cos(an) * b.rx, 7, n - 8);
            const ty = drag ? cl(my + Math.sin(t * 2.6 + b.k * 1.7) * 6.8, 8, 35) : cl(cy + Math.sin(an * 1.15 + b.ph) * b.ry, 8, 35);
            b.ox += (tx - b.ox) * 0.3; b.oy += (ty - b.oy) * 0.3;
            const ix = Math.round(b.ox), iy = Math.round(b.oy);
            // subtle trailing photon spark
            blendAt(g, ix - Math.cos(an + 1.4) * 3.5, iy - Math.sin(an + 1.4) * 2.5, PL.r[3], 0.65);
            const flap = 0.42 + 0.58 * Math.abs(Math.sin(t * (drag ? 6.5 : 3.6 + surge * 4) + b.ph));
            const W = b.tail ? WING_T : b.big ? WING_L : WING_S, hw = W[0].length, hh = W.length;
            const wN = Math.max(2, Math.round(hw * flap)), y0 = iy - (hh >> 1);
            const wBase = b.alt ? mix(PL.r[2], PL.wing2, 0.55) : PL.r[2];
            const wMid = b.alt ? mix(PL.r[3], PL.wing2, 0.3) : PL.r[3];
            for (let r = 0; r < hh; r++) for (let q = 0; q < wN; q++) {
              const ch = W[r][Math.min(hw - 1, Math.floor(q * hw / wN))];
              if (ch === '.') continue;
              let c = ch === 'w' || ch === 's' ? PL.r[4] : ch === 'c' || ch === 'm' ? PL.r[1] : ch === 'b' ? wMid : wBase;
              if (ch === 'w' && b.alt) c = PL.acc;
              if (r === 4 && q === wN - 1) c = PL.r[4];
              put(Lb, ix + 1 + q, y0 + r, c);
              put(Lb, ix - 1 - q, y0 + r, c);
            }
            for (let r = 1; r < hh - 1; r++) put(Lb, ix, y0 + r, r === 2 ? PL.r[4] : CH.shell[5]);
            put(Lb, ix - 1, y0 - 1, PL.r[3]); put(Lb, ix + 1, y0 - 1, PL.r[3]);
            commitBox(g, Lb, CH.ink, ix - hw - 2, y0 - 2, ix + hw + 2, y0 + hh + 2);
          }

          // tap plasma sparks
          for (let i = sparks.length - 1; i >= 0; i--) {
            const p = sparks[i], age = t - p.t0;
            if (age > 0.95) { sparks.splice(i, 1); continue; }
            const px = p.x + p.vx * age, py = p.y + p.vy * age;
            blendAt(g, px, py, age < 0.3 ? PL.r[4] : p.c, 1 - age / 0.95);
          }
        };
      }

      // ================================================ LEGENDARY 2: ENTOMOLOGY CASE
      if (leg && leg.id === 1) {
        const LR = leg.R, lseed = LR.int(1, 9999);
        const cabK = wpick(LR, [['Mahogany & Linen', 38], ['Ebony & Velvet', 32], ['Cedar & Parchment', 30]]);
        const specK = wpick(LR, [['Rare Morphos', 36], ['Imperial Swallowtails', 34], ['Jewel Moths', 30]]);
        const layK = wpick(LR, [['Diamond Five', 38], ['Twin Columns', 32], ['Crown Arc', 30]]);
        T(g, 'Cabinet', cabK); T(g, 'Specimens', specK); T(g, 'Layout', layK);
        const CABS = {
          'Mahogany & Linen': { wood: ramp('#241010 #461e18 #6e3022 #924630'), back: ramp('#d8ccb2 #e6dcc4 #efe8d4'), grid: hx('#c4b698'), brass: ramp('#866224 #c69a3c #f6dc84'), label: hx('#f6f0e0'), ink: hx('#241818'), sh: hx('#665644') },
          'Ebony & Velvet': { wood: ramp('#12121a #20202e #323244 #48485c'), back: ramp('#161c2e #1e263e #283250'), grid: hx('#344064'), brass: ramp('#8a6828 #cfa444 #f8e28c'), label: hx('#ece4d0'), ink: hx('#10101a'), sh: hx('#0e1220') },
          'Cedar & Parchment': { wood: ramp('#301a10 #56321e #7e4c2e #a66c44'), back: ramp('#c8b896 #d8caa8 #e4d8b8'), grid: hx('#b4a482'), brass: ramp('#7a5c28 #ba923c #edd078'), label: hx('#f4ecd8'), ink: hx('#221814'), sh: hx('#5e4e38') },
        };
        const CB = CABS[cabK], bg = new Uint32Array(n * n), g0 = { n, d: bg };
        // backing cloth + delicate specimen grid + beveled wooden frame + brass corners
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          const rim = Math.min(x, n - 1 - x, y, n - 1 - y);
          if (rim < 4) {
            const grain = hash(x >> 2, y, lseed) < 0.35 ? 1 : 0;
            const lit = (y < 4 || x < 4) ? 2 : 1;
            bg[y * n + x] = rim === 0 ? CB.wood[0] : rim === 3 ? CB.wood[0] : CB.wood[cl(lit + grain, 0, 3)];
          } else {
            const weave = ((x + y) & 1) ? CB.back[1] : CB.back[2];
            let c = rim === 4 ? CB.back[0] : weave;
            if (rim === 6 || ((x % 10 === 0 || y % 10 === 0) && rim > 6 && ((x + y) & 1))) c = mix(c, CB.grid, 0.35);
            bg[y * n + x] = c;
          }
        }
        // brass corner clasps
        for (const [cx, cy] of [[1, 1], [n - 4, 1], [1, n - 4], [n - 4, n - 4]]) {
          rect(g0, cx, cy, 3, 3, CB.brass[1]);
          put(g0, cx + 1, cy + 1, CB.brass[2]);
        }
        // specimen mounting positions
        const slots = layK === 'Diamond Five'
          ? [[25, 24], [13, 14], [37, 14], [13, 35], [37, 35]]
          : layK === 'Twin Columns'
            ? [[15, 13], [35, 13], [15, 26], [35, 26], [25, 38]]
            : [[25, 13], [12, 22], [38, 22], [17, 36], [33, 36]];
        // pressed paper labels + brass pins underneath each slot
        for (const [sx, sy] of slots) {
          const ly = Math.min(n - 7, sy + 6);
          rect(g0, sx - 4, ly, 9, 2, CB.label);
          put(g0, sx - 2, ly, CB.ink); put(g0, sx, ly, CB.ink); put(g0, sx + 2, ly, CB.ink);
          put(g0, sx, sy, CB.brass[2]);
        }
        const SETS = {
          'Rare Morphos': ['Morpho', 'Blue', 'Morpho', 'Swallowtail', 'White'],
          'Imperial Swallowtails': ['Swallowtail', 'Monarch', 'Peacock', 'Swallowtail', 'Brimstone'],
          'Jewel Moths': ['Luna', 'Peacock', 'Admiral', 'Luna', 'Painted'],
        };
        const setKinds = SETS[specK];
        const specs = slots.map((pt, k) => {
          const kind = setKinds[(k + LR.int(0, 4)) % setKinds.length];
          const S = SPECIES[kind], col = {};
          for (const ch of 'abcwdhsm') col[ch] = hx(S[ch]);
          col.body = hx(S.body);
          return { k, sx: pt[0], sy: pt[1], x: pt[0], y: pt[1], kind, S, col, ph: LR.range(0, TAU), wake: 0 };
        });
        const Lb = K.layer(n);
        let glassTapT = -99, startleT = -99;
        return (t) => {
          for (const tp of g.input.taps()) {
            glassTapT = t; startleT = t;
            for (const s of specs) s.wake = 1.6;
          }
          d.set(bg);
          const drag = g.input.down && g.input.inside;
          const mx = drag ? g.input.x * n : -99, my = drag ? g.input.y * n : -99;
          // one specimen gently wakes up on a slow cycle, or all wake on tap / near magnifying lens
          const activeIdx = Math.floor(t / 4.5) % specs.length;
          for (const s of specs) {
            const nearLens = drag && Math.hypot(s.x - mx, s.y - my) < 13;
            const naturalWake = s.k === activeIdx && ((t % 4.5) > 0.6 && (t % 4.5) < 3.8);
            const startled = t - startleT < 2.4;
            const alive = startled || nearLens || naturalWake;
            let tx = s.sx, ty = s.sy, lift = 0, open = 1;
            if (startled) {
              const u = (t - startleT) / 2.4;
              const ang = t * 4.2 + s.k * 1.4;
              tx = cl(s.sx + Math.cos(ang) * 7 * (1 - u * 0.5), 9, n - 10);
              ty = cl(s.sy + Math.sin(ang * 1.3) * 5 * (1 - u * 0.5), 9, n - 10);
              lift = 2.5 * (1 - u * 0.5);
              open = 0.35 + 0.65 * Math.abs(Math.sin(t * 9 + s.k));
            } else if (nearLens) {
              tx = cl(s.sx + Math.sin(t * 5 + s.ph) * 2.5, 9, n - 10);
              ty = cl(s.sy - 1.5 + Math.cos(t * 4 + s.ph) * 1.8, 9, n - 10);
              lift = 2;
              open = 0.4 + 0.6 * Math.abs(Math.sin(t * 7 + s.ph));
            } else if (naturalWake) {
              const w = Math.sin(((t % 4.5) - 0.6) / 3.2 * Math.PI);
              tx = s.sx + Math.sin(t * 2.4 + s.ph) * 2.8 * w;
              ty = s.sy - 1.8 * w;
              lift = 1.8 * w;
              open = 0.45 + 0.55 * Math.abs(Math.sin(t * 5.2 + s.ph));
            }
            s.x += (tx - s.x) * 0.3; s.y += (ty - s.y) * 0.3;
            const ix = Math.round(s.x), iy = Math.round(s.y);
            // drop shadow onto velvet/linen backing
            const shOff = Math.round(1 + lift);
            const W = s.S.tail ? WING_T : s.S.big ? WING_L : WING_S, hw = W[0].length, hh = W.length;
            const wN = Math.max(2, Math.round(hw * open)), y0 = iy - (hh >> 1);
            for (let r = 0; r < hh; r++) for (let q = 0; q < wN; q++) {
              const ch = W[r][Math.min(hw - 1, Math.floor(q * hw / wN))];
              if (ch === '.') continue;
              blendAt(g, ix + 1 + q + shOff, y0 + r + shOff, CB.sh, 0.42);
              blendAt(g, ix - 1 - q + shOff, y0 + r + shOff, CB.sh, 0.42);
            }
            // draw butterfly into Lb
            for (let r = 0; r < hh; r++) for (let q = 0; q < wN; q++) {
              const ch = W[r][Math.min(hw - 1, Math.floor(q * hw / wN))];
              if (ch === '.') continue;
              const c = s.col[ch] || s.col.a;
              put(Lb, ix + 1 + q, y0 + r, c);
              put(Lb, ix - 1 - q, y0 + r, c);
            }
            for (let r = 1; r < hh - 1; r++) put(Lb, ix, y0 + r, s.col.body);
            put(Lb, ix - 1, y0 - 1, s.col.body); put(Lb, ix + 1, y0 - 1, s.col.body);
            if (!alive) put(Lb, ix, iy, CB.brass[2]); // brass pinhead gleaming in thorax
            commitBox(g, Lb, CB.ink, ix - hw - 2, y0 - 2, ix + hw + 2, y0 + hh + 2);
          }
          // subtle museum glass diagonal sheen + tap ripple
          const sheenShift = t - glassTapT < 0.7 ? ((t - glassTapT) / 0.7) * n * 1.4 - 12 : -99;
          for (let y = 4; y < n - 4; y++) {
            const gx = 10 + Math.floor(y * 0.55);
            if (gx > 4 && gx < n - 4) blendAt(g, gx, y, hx('#fffef6'), 0.12);
            if (sheenShift > -20) {
              const rx = Math.round(sheenShift + y * 0.65);
              if (rx > 4 && rx < n - 4) { blendAt(g, rx, y, hx('#fffef6'), 0.45); blendAt(g, rx + 1, y, hx('#fffef6'), 0.25); }
            }
          }
          // brass magnifying-glass light circle when dragging
          if (drag) {
            for (let dy = -9; dy <= 9; dy++) for (let dx = -9; dx <= 9; dx++) {
              const dd = dx * dx + dy * dy;
              if (dd <= 72) blendAt(g, mx + dx, my + dy, hx('#fff2c4'), 0.16);
              else if (dd <= 88) put(g, Math.round(mx + dx), Math.round(my + dy), CB.brass[dx < dy ? 1 : 2]);
            }
          }
        };
      }

      // ================================================ LEGENDARY 3: MOONLIT LANTERN
      if (leg && leg.id === 2) {
        const LR = leg.R, lseed = LR.int(1, 9999);
        const lanK = wpick(LR, [['Vermilion Round', 36], ['Amber Tall', 34], ['Sakura Gourd', 30]]);
        const spirK = wpick(LR, [['Gold Embers', 38], ['Moonfire Cyan', 32], ['Sakura Glow', 30]]);
        const nightK = wpick(LR, [['Crescent Moon', 38], ['Starry Mist', 32], ['Falling Petals', 30]]);
        T(g, 'Lantern', lanK); T(g, 'Spirits', spirK); T(g, 'Night', nightK);
        const LANS = {
          'Vermilion Round': { body: ramp('#7a1c18 #b83222 #e45c30 #fa9a4e #ffe298'), glow: hx('#ff8c3e'), rx: 7.2, ry: 6.4 },
          'Amber Tall': { body: ramp('#6e3610 #a85c18 #dc9028 #f6c450 #fff0a8'), glow: hx('#ffb848'), rx: 5.5, ry: 8.5 },
          'Sakura Gourd': { body: ramp('#6e2042 #a63864 #d6648c #f29eb8 #ffe0ea'), glow: hx('#ff8eb2'), rx: 6.4, ry: 7.4 },
        };
        const SPIRS = {
          'Gold Embers': { core: hx('#fff6c4'), mid: hx('#ffbc48'), rim: hx('#d86024') },
          'Moonfire Cyan': { core: hx('#e8ffff'), mid: hx('#66dcf8'), rim: hx('#2874c4') },
          'Sakura Glow': { core: hx('#fff0f6'), mid: hx('#ff98c4'), rim: hx('#b84480') },
        };
        const LN = LANS[lanK], SP = SPIRS[spirK];
        const bg = new Uint32Array(n * n), g0 = { n, d: bg };
        const sky = ramp('#090d22 #101634 #182048 #222a5a #2e3468');
        K.bands(g0, 0, n, sky);
        // stars
        for (let k = 0; k < 28; k++) {
          const sx = LR.int(2, n - 3), sy = LR.int(2, n - 18);
          put(g0, sx, sy, k % 3 === 0 ? hx('#e6ecff') : hx('#8a98c4'));
        }
        // moon or mist
        const moonX = LR.pick([9, 41]), moonY = LR.int(7, 13);
        if (nightK === 'Crescent Moon') {
          K.glow(g0, moonX, moonY, 10, hx('#c8d8f8'), 3, 0.3);
          K.ell(g0, moonX, moonY, 3.6, 3.6, (x, y) => Math.hypot(x - (moonX + 1.8), y - (moonY - 0.8)) > 3.1 ? hx('#f4f2dc') : 0);
        } else if (nightK === 'Starry Mist') {
          for (let y = n - 16; y < n; y++) for (let x = 0; x < n; x++) {
            const w = ((y - (n - 16)) / 16) * (0.25 + 0.15 * Math.sin(x * 0.25 + lseed));
            bg[y * n + x] = mix(bg[y * n + x], hx('#4c5c88'), w);
          }
        }
        // overhanging dark ink-wash branch across top & silhouettes at bottom
        const lanX = Math.round(n * (moonX < 25 ? 0.56 : 0.44)), lanY = 23;
        const brInk = hx('#0d1020'), brMid = hx('#1a2238');
        const fromLeft = lanX > 25;
        for (let i = 0; i <= 36; i++) {
          const u = i / 36, bx = fromLeft ? u * (lanX + 8) : n - 1 - u * (n - lanX + 8);
          const by = 4 + Math.sin(u * 2.2) * 3.5 + u * 2;
          put(g0, Math.round(bx), Math.round(by), brInk); put(g0, Math.round(bx), Math.round(by + 1), brMid);
        }
        for (let x = 0; x < n; x++) {
          const bh = Math.round(n - 6 - 3 * Math.abs(Math.sin(x * 0.22 + lseed)) - (hash(x >> 1, 2, lseed) < 0.3 ? 2 : 0));
          for (let y = bh; y < n; y++) bg[y * n + x] = y === bh ? brMid : brInk;
        }
        // spirit butterflies orbiting the lantern
        const bCount = LR.int(4, 6);
        const spirits = Array.from({ length: bCount }, (_, k) => ({
          k, ang: k / bCount * TAU + LR.range(-0.3, 0.3), rad: LR.range(10, 17),
          sp: (k & 1 ? 1 : -1) * LR.range(0.65, 1.15), ph: LR.range(0, TAU),
          big: k < 3, x: lanX, y: lanY,
        }));
        const sparks = [], petals = nightK === 'Falling Petals' ? Array.from({ length: 10 }, (_, k) => ({ x: LR.range(0, n), y: LR.range(0, n), sp: LR.range(4, 7), ph: LR.range(0, TAU) })) : [];
        let swingT = -99, tapSeq = 0;
        return (t) => {
          for (const tp of g.input.taps()) {
            swingT = t; tapSeq++;
            const tx = tp.x * n, ty = tp.y * n;
            for (let i = 0; i < 14; i++) {
              const a = hash(tapSeq, i, lseed) * TAU, spd = 5 + hash(i, tapSeq, lseed + 5) * 11;
              sparks.push({ x: tx, y: ty, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd - 4, t0: t });
            }
          }
          d.set(bg);
          const swing = Math.sin(t * 1.1 + lseed) * 1.2 + (t - swingT < 2.2 ? Math.exp(-(t - swingT) * 1.6) * Math.sin((t - swingT) * 9) * 4.5 : 0);
          const lx = lanX + swing, ly = lanY + Math.abs(swing) * 0.15;
          // fast integer radial lantern warm glow in the night
          const pulse = 0.92 + 0.08 * Math.sin(t * 3.8 + lseed);
          const grR = 17, gr2 = grR * grR;
          const gx0 = Math.max(0, Math.floor(lx - grR)), gx1 = Math.min(n - 1, Math.ceil(lx + grR));
          const gy0 = Math.max(0, Math.floor(ly - grR)), gy1 = Math.min(n - 1, Math.ceil(ly + grR));
          for (let y = gy0; y <= gy1; y++) {
            const dy2 = (y - ly) * (y - ly);
            for (let x = gx0; x <= gx1; x++) {
              const dd = (x - lx) * (x - lx) + dy2;
              if (dd < gr2) { const w = (1 - dd / gr2) * 0.44 * pulse; d[y * n + x] = mix(d[y * n + x], LN.glow, w); }
            }
          }
          // hanging cord & lantern body with horizontal paper ribs + wooden caps + tassel
          line(g, lanX, 7, Math.round(lx), Math.round(ly - LN.ry - 2), brMid);
          const capC = hx('#1a121c');
          rect(g, Math.round(lx - 3), Math.round(ly - LN.ry - 2), 7, 2, capC);
          rect(g, Math.round(lx - 3), Math.round(ly + LN.ry + 1), 7, 2, capC);
          K.ell(g, lx, ly, LN.rx, LN.ry, (x, y, nx, ny) => {
            const rr = nx * nx + ny * ny;
            const rib = Math.abs(((y - ly + 12) % 3) - 1.5) < 0.35;
            let k = rr < 0.16 ? 4 : rr < 0.42 ? 3 : rr < 0.72 ? 2 : 1;
            if (rib) k = Math.max(0, k - 1);
            return LN.body[k];
          });
          // swaying tassel
          for (let q = 0; q < 5; q++) put(g, Math.round(lx + swing * 0.25 * q * 0.4), Math.round(ly + LN.ry + 3 + q), q < 2 ? LN.body[2] : LN.body[1]);
          // falling moonlit petals if active
          for (const p of petals) {
            const px = ((p.x - t * p.sp * 0.7 + Math.sin(t * 1.6 + p.ph) * 2) % n + n) % n;
            const py = ((p.y + t * p.sp) % n + n) % n;
            blendAt(g, px, py, hx('#f4b4cc'), 0.75);
          }
          // glowing willow-wisp lure on drag
          const drag = g.input.down && g.input.inside;
          const mx = drag ? g.input.x * n : lx, my = drag ? g.input.y * n : ly;
          if (drag) { ringAt(g, mx, my, 4.5, SP.mid, 0.5); put(g, Math.round(mx), Math.round(my), SP.core); }
          // glowing spirit butterflies with trailing ember sparks and crisp anatomy
          const spBody = mix(SP.rim, brInk, 0.55);
          for (const b of spirits) {
            const an = b.ang + t * b.sp;
            const tx = cl(mx + Math.cos(an) * (drag ? 7 + (b.k % 3) * 2 : b.rad), 6, n - 7);
            const ty = cl(my + Math.sin(an * 1.2 + b.ph) * (drag ? 6 : b.rad * 0.72), 6, n - 8);
            b.x += (tx - b.x) * 0.28; b.y += (ty - b.y) * 0.28;
            const ix = Math.round(b.x), iy = Math.round(b.y);
            blendAt(g, ix - Math.cos(an + 1.5) * 3, iy - Math.sin(an + 1.5) * 2, SP.core, 0.65);
            const flap = 0.4 + 0.6 * Math.abs(Math.sin(t * (drag ? 6.5 : 4.2) + b.ph));
            const W = b.big ? WING_L : WING_S, hw = W[0].length, hh = W.length;
            const wN = Math.max(2, Math.round(hw * flap)), y0 = iy - (hh >> 1);
            for (let r = 0; r < hh; r++) for (let q = 0; q < wN; q++) {
              const ch = W[r][Math.min(hw - 1, Math.floor(q * hw / wN))];
              if (ch === '.') continue;
              const c = ch === 'w' || ch === 's' ? SP.core : ch === 'c' || ch === 'm' || ch === 'd' ? SP.rim : ch === 'b' ? mix(SP.core, SP.mid, 0.4) : SP.mid;
              put(g, ix + 1 + q, y0 + r, c);
              put(g, ix - 1 - q, y0 + r, c);
            }
            for (let r = 1; r < hh - 1; r++) put(g, ix, y0 + r, r === 2 ? SP.core : spBody);
            put(g, ix - 1, y0 - 1, SP.rim); put(g, ix + 1, y0 - 1, SP.rim);
          }
          // tap ember sparks
          for (let i = sparks.length - 1; i >= 0; i--) {
            const p = sparks[i], age = t - p.t0;
            if (age > 1.3) { sparks.splice(i, 1); continue; }
            const px = p.x + p.vx * age, py = p.y + p.vy * age - age * 3;
            blendAt(g, px, py, age < 0.4 ? SP.core : SP.mid, 1 - age / 1.3);
          }
        };
      }

      // ================================================ STANDARD BUTTERFLIES
      const rf = rareOf(g, 'Butterflies', 'Gold-Dusted Wings', 'Ruby Hummingbird');
      T(g, 'Rare Find', rf.label);
      const E = extraOf(g, 'Butterflies');
      const gardAccK = wpickH(E, g, 'None', [['None', 24], ['Birdhouse', 20], ['Stone Lantern', 20], ['Trellis Arch', 18], ['Dewy Web', 18]]);
      const folAccK = wpickH(E, g, 'Classic', [['Classic', 24], ['Dewdrops', 20], ['Wild Berries', 20], ['Clover Blooms', 18], ['Bud Sprigs', 18]]);
      const atmoK = lightK === 'Sunshower' ? 'Rainbow' : lightK === 'Twilight' ? 'Fireflies' : atmoRaw;
      T(g, 'Flowers', bloomK); T(g, 'Light', lightK); T(g, 'Wings', flockK); T(g, 'Atmosphere', atmoK);
      T(g, 'Garden Accent', gardAccK); T(g, 'Foliage', folAccK);

      const lav = bloomK === 'Lavender', sunf = bloomK === 'Sunflowers', roses = bloomK === 'Wild Roses';
      const fl = under(BLOOMS[bloomK], C);
      const leaf = lav ? C.leaf.map(c => mix(c, hx('#7a8a9a'), 0.22)) : C.leaf;
      const ls = g.home ? -1 : (C.sx < 0.5 ? -1 : 1) * (R.bool(0.75) ? 1 : -1);
      const sunX = ls < 0 ? n * C.sx : n * (1 - C.sx);

      // --- precomputed static background: sky, rainbow/moon, backdrop architecture, bush leaves
      const bg = new Uint32Array(n * n), g0 = { n, d: bg };
      const skyH = R.int(13, 19);
      K.bands(g0, 0, skyH + 3, C.sky);
      if (lightK === 'Twilight') {
        const mx0 = sunX < n / 2 ? n - 10 : 10;
        K.glow(g0, mx0, 7, 10, hx('#d8e2ff'), 3, 0.3);
        K.ell(g0, mx0, 7, 3, 3, (x, y) => Math.hypot(x - (mx0 + 1.5), y - 6.3) > 2.6 ? hx('#f6f2dc') : 0);
        for (let k = 0; k < 14; k++) put(g0, R.int(2, n - 3), R.int(1, skyH - 2), hx('#d8e0f6'));
      } else {
        K.glow(g0, sunX, -4, 21, C.sun[0], 4, 0.45);
      }
      // soft rainbow arc on Sunshower
      if (lightK === 'Sunshower') {
        const rb = ramp('#e06870 #e8a85c #ece070 #74c488 #6ea4e4 #9c7cd4');
        const rcx = sunX < n / 2 ? n * 0.72 : n * 0.28, rcy = skyH + 10;
        for (let y = 0; y < skyH + 2; y++) for (let x = 0; x < n; x++) {
          const dist = Math.hypot(x - rcx, y - rcy);
          const bi = Math.floor(dist - 14);
          if (bi >= 0 && bi < rb.length) bg[y * n + x] = mix(bg[y * n + x], rb[bi], 0.34);
        }
      }
      // Backdrop structure: Hedge, Picket Fence, Stone Wall, or Meadow Hills
      if (backdropK === 'Picket Fence') {
        const fenceTop = skyH - 2;
        const fc = under(ramp('#7e8494 #a8aebc #d4d6de #f2f0ea'), C);
        // distant green hedge behind fence
        for (let x = 0; x < n; x++) {
          const ht = Math.round(fenceTop - 2 - 2 * Math.sin(x * 0.22 + seed));
          for (let y = Math.max(0, ht); y < n; y++) bg[y * n + x] = mix(C.far[y < ht + 2 ? 2 : 1], C.haze, 0.3);
        }
        // horizontal rails
        rect(g0, 0, fenceTop + 4, n, 2, fc[1]); rect(g0, 0, fenceTop + 12, n, 2, fc[0]);
        // crisp vertical pickets
        for (let x = 1; x < n; x += 6) {
          for (let y = fenceTop; y < n; y++) {
            const top = y - fenceTop;
            if (top === 0) { put(g0, x + 1, y, fc[3]); put(g0, x + 2, y, fc[3]); continue; }
            for (let q = 0; q < 4; q++) {
              const lit = (q === 0 && ls < 0) || (q === 3 && ls > 0);
              put(g0, x + q, y, lit ? fc[3] : q === 3 || q === 0 ? fc[1] : fc[2]);
            }
          }
        }
      } else if (backdropK === 'Stone Wall') {
        const wallTop = skyH - 1;
        const st = under(ramp('#46424a #645e66 #847e82 #a69e9c #c8c0b8'), C);
        for (let y = wallTop; y < n; y++) for (let x = 0; x < n; x++) {
          if (y === wallTop) { bg[y * n + x] = st[4]; continue; }
          if (y === wallTop + 1) { bg[y * n + x] = st[3]; continue; }
          const row = Math.floor((y - wallTop) / 4), off = (row & 1) * 4, col = Math.floor((x + off) / 8);
          const seam = (y - wallTop) % 4 === 0 || (x + off) % 8 === 0;
          const v = hash(col, row, seed);
          bg[y * n + x] = seam ? st[0] : st[v < 0.3 ? 1 : v > 0.75 ? 3 : 2];
        }
        // mossy ivy draping from wall top
        for (let k = 0; k < 5; k++) {
          const ix = R.int(4, n - 5), il = R.int(4, 10);
          for (let q = 0; q < il; q++) { put(g0, ix + Math.round(Math.sin(q * 0.7)), wallTop + q, leaf[q < 2 ? 4 : 2]); }
        }
      } else if (backdropK === 'Meadow Hills') {
        // soft fluffy clouds + rolling sunlit distant hills
        for (let k = 0; k < 3; k++) {
          const cx = R.range(5, n - 5), cy = R.range(3, skyH - 4);
          K.ell(g0, cx, cy, R.range(5, 8), R.range(2, 3), () => mix(C.sky[4], C.key, 0.55));
        }
        for (let x = 0; x < n; x++) {
          const h1 = Math.round(skyH - 2 + 3 * Math.sin(x * 0.09 + seed));
          const h2 = Math.round(skyH + 2 + 2.5 * Math.cos(x * 0.13 + seed * 2));
          for (let y = Math.max(0, h1); y < n; y++) bg[y * n + x] = mix(C.far[y < h2 ? 2 : 1], C.haze, y < h2 ? 0.45 : 0.2);
        }
      } else {
        // sunlit rolling garden hedge with layered depth (breaks up flat teal band!)
        const hedge = new Float32Array(n), crowns = [];
        for (let x = -4; x < n + 8; x += R.int(6, 10)) crowns.push({ x, r: R.range(4, 7), y: skyH - R.range(0, 3) });
        for (let x = 0; x < n; x++) { let top = skyH + 2; for (const c of crowns) { const dx = x + 0.5 - c.x; if (Math.abs(dx) < c.r) top = Math.min(top, c.y - Math.sqrt(c.r * c.r - dx * dx) * 0.75); } hedge[x] = top; }
        for (let x = 0; x < n; x++) for (let y = Math.max(0, Math.round(hedge[x])); y < n; y++) {
          let near = null; for (const c of crowns) if (!near || Math.abs(x - c.x) < Math.abs(x - near.x)) near = c;
          const nx = (x + 0.5 - near.x) / near.r, ny = (y - hedge[x]) / 3;
          const depth = cl((y - hedge[x]) / 14, 0, 1);
          let c = ny < 1 && nx * ls > -0.1 ? C.far[2] : ny < 1.3 ? C.far[1] : hash(x >> 1, y >> 1, seed) < 0.35 ? C.far[0] : C.far[1];
          if (depth > 0.45) c = mix(c, leaf[0], (depth - 0.45) * 0.6);
          bg[y * n + x] = mix(c, C.haze, 0.28 * (1 - depth * 0.5));
        }
      }

      // the bush: calm dark foliage mass in the lower half
      const bushTop = new Int16Array(n);
      for (let x = 0; x < n; x++) bushTop[x] = Math.round(n - (sunf ? 11 : 15) + 3 * Math.sin(x * 0.17 + seed) + 2 * Math.sin(x * 0.41 + seed * 2));
      for (let x = 0; x < n; x++) for (let y = bushTop[x]; y < n; y++) bg[y * n + x] = hash(x >> 1, y >> 1, seed + 3) < 0.4 ? leaf[0] : leaf[1];
      const leafAt = (x0, y0, a, L, wd, k0) => {
        for (let s = 0; s <= L; s += 0.5) {
          const u = s / L, w = Math.sin(Math.min(1, u * 1.3) * Math.PI) * wd, px = x0 + Math.cos(a) * s, py = y0 + Math.sin(a) * s + u * u * 1.5;
          for (let o = -w; o <= w + 0.01; o += 0.5) {
            const x = Math.round(px - Math.sin(a) * o), y = Math.round(py + Math.cos(a) * o);
            if (x < 0 || x >= n || y < 0 || y >= n) continue;
            const litSide = (o * -Math.sin(a)) * ls > 0 || (o * Math.cos(a)) < 0;
            bg[y * n + x] = Math.abs(o) < 0.3 && u > 0.15 && u < 0.8 ? leaf[Math.min(5, k0 + 1)] : leaf[cl(k0 + (litSide ? 1 : 0), 0, 5)];
          }
        }
      };
      for (let k = 0; k < 54; k++) {
        const v = k / 54, x0 = R.range(-2, n + 2), y0 = (bushTop[cl(Math.round(x0), 0, n - 1)] - 2) + v * (n - bushTop[cl(Math.round(x0), 0, n - 1)] + 2);
        const out = x0 < n / 2 ? -1 : 1, a = Math.PI / 2 - out * R.range(0.6, 1.4) - (R.bool(0.4) ? out * 0.8 : 0);
        leafAt(x0, y0, a - Math.PI / 2 * (R.bool(0.5) ? 1 : 0.4) * out, R.range(5, 9), R.range(1, 1.6), v < 0.4 ? 0 : v < 0.75 ? 1 : 2);
      }
      // Extra shown-only Garden Accent & Foliage accents baked into bg
      if (gardAccK === 'Birdhouse') {
        const bx0 = sunX < n / 2 ? n - 10 : 10, by0 = Math.max(8, skyH - 2);
        rect(g0, bx0, by0 + 2, 2, 10, hx('#5c3e26'));
        rect(g0, bx0 - 3, by0 - 3, 8, 6, hx('#c88e52'));
        for (let q = 0; q <= 4; q++) rect(g0, bx0 - 4 + q, by0 - 3 - q, 10 - q * 2, 1, hx('#8c3c34'));
        put(g0, bx0, by0 - 1, hx('#241818')); put(g0, bx0 + 1, by0 - 1, hx('#241818'));
      } else if (gardAccK === 'Stone Lantern') {
        const lx0 = sunX < n / 2 ? n - 9 : 9, ly0 = Math.max(9, skyH + 1);
        const st0 = hx('#7a767e'), st1 = hx('#b4aea8');
        rect(g0, lx0 - 1, ly0 + 1, 3, 7, st0); rect(g0, lx0 - 2, ly0 - 2, 5, 3, st1);
        put(g0, lx0, ly0 - 1, hx('#ffe688'));
        rect(g0, lx0 - 3, ly0 - 3, 7, 1, st1); rect(g0, lx0 - 2, ly0 - 4, 5, 1, st0); put(g0, lx0, ly0 - 5, st1);
      } else if (gardAccK === 'Trellis Arch') {
        const trC = mix(hx('#967452'), C.haze, 0.25);
        for (let x = 6; x < n - 6; x++) {
          const u = (x - n * 0.5) / (n * 0.38), ay = Math.round(skyH - 9 * (1 - u * u));
          if (ay >= 1 && ay < n) { put(g0, x, ay, trC); if (x % 4 === 0) put(g0, x, ay + 1, trC); }
        }
      } else if (gardAccK === 'Dewy Web') {
        const wx0 = sunX < n / 2 ? n - 2 : 1, wy0 = 1, dirW = sunX < n / 2 ? -1 : 1;
        const wc = mix(C.sky[3], hx('#ffffff'), 0.65);
        for (let r = 4; r <= 12; r += 4) for (let q = 0; q <= 8; q++) {
          const a = (q / 8) * (Math.PI * 0.5);
          put(g0, Math.round(wx0 + dirW * Math.cos(a) * r), Math.round(wy0 + Math.sin(a) * r), wc);
        }
        line(g0, wx0, wy0, wx0 + dirW * 12, wy0 + 4, wc);
        line(g0, wx0, wy0, wx0 + dirW * 7, wy0 + 11, wc);
      }
      if (folAccK === 'Dewdrops') {
        for (let k = 0; k < 14; k++) {
          const dx = 3 + ((k * 11 + seed) % (n - 6)), dy = n - 2 - ((k * 5 + seed) % 12);
          put(g0, dx, dy, hx('#e8f8ff')); put(g0, dx + 1, dy, hx('#98d8f0'));
        }
      } else if (folAccK === 'Wild Berries') {
        for (let k = 0; k < 10; k++) {
          const dx = 4 + ((k * 9 + seed) % (n - 8)), dy = n - 2 - ((k * 7 + seed) % 10);
          put(g0, dx, dy, hx('#d83248')); put(g0, dx + 1, dy, hx('#ff7888')); put(g0, dx, dy + 1, hx('#921a2c'));
        }
      } else if (folAccK === 'Clover Blooms') {
        for (let k = 0; k < 9; k++) {
          const dx = 4 + ((k * 11 + seed) % (n - 8)), dy = n - 2 - ((k * 5 + seed) % 9);
          put(g0, dx, dy, hx('#fff6ea')); put(g0, dx - 1, dy, hx('#f4b4cc')); put(g0, dx + 1, dy, hx('#f4b4cc'));
        }
      } else if (folAccK === 'Bud Sprigs') {
        for (let k = 0; k < 10; k++) {
          const dx = 4 + ((k * 13 + seed) % (n - 8)), dy = n - 3 - ((k * 6 + seed) % 10);
          put(g0, dx, dy, hx('#ffe264')); put(g0, dx, dy - 1, hx('#fff4aa'));
        }
      }

      // --- botanical structures: Buddleia cones, Lavender spikes, Sunflowers, or Wild Roses
      const cones = [], spikes = [], discs = [];
      if (lav) {
        const ns = g.home ? 18 : R.int(16, 22);
        for (let k = 0; k < ns; k++) {
          const bx = (k + 0.5 + R.range(-0.3, 0.3)) / ns * (n + 6) - 3, a = (bx - n / 2) / n * 0.7 + R.range(-0.12, 0.12), len = R.range(20, 42);
          spikes.push({ bx, by: n + 3, tx: bx + Math.sin(a) * len, ty: n + 3 - Math.cos(a) * len, sl: R.int(9, 12), ph: R.range(0, TAU), k });
        }
      } else if (sunf) {
        const nd = R.int(3, 4);
        for (let k = 0; k < nd; k++) {
          const bx = (k + 0.5 + R.range(-0.15, 0.15)) / nd * (n - 8) + 4;
          const hy = R.range(16, 32) - (k === 1 ? 4 : 0);
          discs.push({ bx: bx + R.range(-3, 3), hx: bx, hy, r: R.range(5.6, 7.2), ph: R.range(0, TAU), k, rose: false });
        }
        discs.sort((a, b) => a.hy - b.hy);
      } else if (roses) {
        const nd = R.int(5, 7);
        for (let k = 0; k < nd; k++) {
          const bx = (k + 0.5 + R.range(-0.22, 0.22)) / nd * (n - 6) + 3;
          const hy = R.range(16, 36);
          discs.push({ bx: bx + R.range(-5, 5), hx: bx, hy, r: R.range(3.6, 4.8), ph: R.range(0, TAU), k, rose: true });
        }
        discs.sort((a, b) => a.hy - b.hy);
      } else {
        const nc = Math.max(count, g.home ? 5 : R.int(4, 6));
        for (let k = 0; k < nc; k++) {
          const bx = (k + 0.5 + R.range(-0.2, 0.2)) / nc * n, by = R.int(n - 3, n + 3);
          const len = (k & 1 ? R.range(24, 32) : R.range(32, 41)) * (g.home && k === 2 ? 1.1 : 1), lean = (bx - n / 2) / n * 0.6 + R.range(-0.2, 0.2), up = -Math.PI / 2 + lean;
          const tipX = bx + Math.cos(up) * len, tipY = by + Math.sin(up) * len;
          const arch = (bx < n / 2 ? -1 : 1) * (R.bool(0.75) ? 1 : -1) * R.range(3, 7);
          cones.push({ bx, by, tipX, tipY: tipY + Math.abs(arch) * 0.3, cx: (bx + tipX) / 2 + Math.sin(up) * arch, cy: (by + tipY) / 2 - Math.cos(up) * arch - 2, w: R.range(3.1, 3.8), len, ph: R.range(0, TAU), k });
        }
        cones.sort((a, b) => a.by - b.by);
        for (const c of cones) {
          for (let j = 0; j < 4; j++) {
            const sgn = j & 1 ? 1 : -1, y0 = c.by - 1 + j * 3, a = sgn > 0 ? 0.35 + R.range(0, 0.4) : Math.PI - 0.35 - R.range(0, 0.4), L = R.range(6, 9);
            for (let s = 0; s <= L; s += 0.5) {
              const u = s / L, w = Math.sin(u * Math.PI) * 1.3, px = c.bx + Math.cos(a) * s, py = y0 + Math.sin(a) * s + u * u * 2;
              for (let o = -w; o <= w; o += 0.5) { const x = Math.round(px), y = Math.round(py + o); if (x >= 0 && x < n && y >= 0 && y < n) bg[y * n + x] = Math.abs(o) < 0.4 ? leaf[5] : o < 0 ? leaf[4] : leaf[3]; }
            }
          }
        }
      }

      // wind + shake
      let shakeT = -99, shakeX = n * 0.5, shakeY = n * 0.5, tapSeq = 0;
      const wind = t => Math.sin(t * 0.7 + seed) * 0.6 + Math.sin(t * 1.9 + seed * 0.3) * 0.25 + (t - shakeT < 2 ? Math.exp(-(t - shakeT) * 2.5) * Math.sin((t - shakeT) * 22) * 2.4 : 0);
      const coneAt = (c, s, sw) => {
        const a = 1 - s, x = a * a * c.bx + 2 * a * s * c.cx + s * s * c.tipX + sw * s * s, y = a * a * c.by + 2 * a * s * c.cy + s * s * c.tipY + Math.abs(sw) * s * s * 0.3;
        const tx = 2 * a * (c.cx - c.bx) + 2 * s * (c.tipX - c.cx) + 2 * sw * s, ty = 2 * a * (c.cy - c.by) + 2 * s * (c.tipY - c.cy), tl = Math.hypot(tx, ty) || 1;
        return [x, y, tx / tl, ty / tl];
      };
      const spikeAt = (sp, s, sw) => [sp.bx + (sp.tx - sp.bx) * s + sw * s * s, sp.by + (sp.ty - sp.by) * s];
      const swayOf = (o, t) => wind(t + o.k * 0.4) * (lav ? 1.2 : 1.6) + Math.sin(t * 1.3 + o.ph) * 0.4;

      const perches = [];
      if (lav) spikes.forEach((sp, i) => { if (sp.ty < n - 8) perches.push({ sp, own: i }); });
      else if (sunf || roses) discs.forEach((dc, i) => { perches.push({ dc, dx: -1.5, dy: -2, own: i }); perches.push({ dc, dx: 1.5, dy: -1, own: i }); });
      else cones.forEach((c, i) => { for (const s of [0.45, 0.66, 0.84]) perches.push({ c, s, side: (s === 0.66 ? 1 : -1) * R.range(0.2, 0.6), own: i }); });

      const perchPos = (p, t) => {
        if (p.c) { const sw = swayOf(p.c, t), [x, y, tx, ty] = coneAt(p.c, p.s, sw); return [x + -ty * p.side * p.c.w * 0.5, y - 2]; }
        if (p.dc) { const sw = swayOf(p.dc, t); return [p.dc.hx + sw * 0.8 + p.dx, p.dc.hy + p.dy]; }
        const sw = swayOf(p.sp, t), [x, y] = spikeAt(p.sp, 1, sw); return [x, y - 3];
      };

      const kinds = ['Peacock', 'Admiral', 'White', 'Brimstone', 'Blue', 'Painted', 'Tortoiseshell'];
      const homeKinds = ['Peacock', 'Brimstone', 'Painted', 'White'];
      const flies = [];
      for (let k = 0; k < count; k++) {
        const kind = g.home ? homeKinds[k % 4] : flockK === 'Monarchs' ? 'Monarch' : flockK === 'Swallowtails' ? 'Swallowtail' : flockK === 'Morphos' ? 'Morpho' : flockK === 'Luna Moths' ? 'Luna' : R.pick(kinds);
        const S = SPECIES[kind], big = S.big, tail = !!S.tail, col = {};
        for (const ch of 'abcwdhsmuv') col[ch] = mix(mix(hx(S[ch]), C.key, 0.08), C.amb, 0.05);
        col.body = hx(S.body); col.lit = {}; for (const ch of 'abcwhsm') col.lit[ch] = mix(col[ch], C.key, 0.22);
        const mine = perches.filter(p => p.own % count === k);
        for (let i = mine.length - 1; i > 0; i--) { const j = R.int(0, i); const tmp = mine[i]; mine[i] = mine[j]; mine[j] = tmp; }
        flies.push({ kind, col, big, tail, mine: mine.length ? mine : perches.slice(0, 1), P: R.range(7, 11), off: R.range(0, 11), rest: R.range(0.5, 0.65), bp: R.range(2.6, 4), bo: R.range(0, 4), shut: kind === 'White' || kind === 'Blue' ? 0.35 : 0.2, arcH: R.range(5, 11), k, lx: 0, ly: 0, lureW: 0 });
      }
      // atmosphere extras (deterministic from R)
      const motes = atmoK === 'Pollen Drift' || atmoK === 'Fireflies'
        ? Array.from({ length: atmoK === 'Fireflies' ? 9 : 12 }, () => ({ x: R.range(2, n - 2), y: R.range(8, n - 6), sp: R.range(1.2, 3.2), ph: R.range(0, TAU) })) : [];
      const bees = atmoK === 'Bumblebees'
        ? Array.from({ length: 2 }, (_, k) => ({ x: R.range(10, n - 10), y: R.range(16, 36), ph: R.range(0, TAU), k })) : [];
      const particles = [];
      const Lb = K.layer(n), Lc = K.layer(n);
      const flInk = mix(C.ink, fl[0], 0.5);
      const sunfCore = under(ramp('#24140e #3e2416 #5c3a22 #825632'), C);

      function drawFly(L, b, x, y, open, f, thin) {
        const col = b.col, W = b.tail ? WING_T : b.big ? WING_L : WING_S, hw = W[0].length, hh = W.length;
        x = Math.round(x); y = Math.round(y);
        if (open < 0.3) {
          const Sh = b.big ? SHUT_L : SHUT_S, sw = Sh[0].length, sh = Sh.length, x0 = f > 0 ? x - (sw >> 1) : x + (sw >> 1), y0 = y - sh + 3;
          for (let r = 0; r < sh; r++) for (let q = 0; q < sw; q++) {
            const ch = Sh[r][q]; if (ch === '.') continue;
            const c = ch === 'b' ? (r === sh - 1 && q > 1 && q < sw - 2 ? mix(col.body, col.u, 0.3) : col.body) : ch === 'e' ? mix(col.body, C.key, 0.3) : ch === 'v' ? col.v : ch === 'n' ? mix(col.u, col.body, 0.5)
              : ch === 'h' ? mix(mix(col.u, col.v, 0.3), col.body, 0.12) : ch === 'o' ? col.v : (r < 2 ? mix(col.u, C.key, 0.25) : col.u);
            put(L, x0 + f * q, y0 + r, c);
          }
          const hq = Sh[sh - 1].indexOf('e'), hxp = x0 + f * hq, hy = y0 + sh - 1, ak = C.ink;
          thin.push([hxp + f, hy - 1, ak], [hxp + f * 2, hy - 2, ak], [hxp + f * 2, hy - 3, ak], [hxp + f * 3, hy - 4, ak]);
          if (b.big) thin.push([hxp + f * 3, hy - 5, ak], [hxp + f * 4, hy - 6, ak], [hxp + f * 4, hy - 5, ak]); else thin.push([hxp + f * 4, hy - 5, ak], [hxp + f * 4, hy - 4, ak]);
          for (const q of b.big ? [3, 5, 6] : [3, 4]) thin.push([x0 + f * q, hy + 1, ak]);
          return;
        }
        const wN = Math.max(2, Math.round(hw * open)), y0 = y - (hh >> 1);
        for (let r = 0; r < hh; r++) for (let q = 0; q < wN; q++) {
          const ch = W[r][Math.min(hw - 1, Math.floor(q * hw / wN))]; if (ch === '.') continue;
          for (const side of [-1, 1]) {
            const lit = side === ls;
            const c = ch === 'd' ? col.d : lit && col.lit[ch] ? col.lit[ch] : col[ch];
            put(L, x + side * (1 + q), y0 + r, c);
          }
        }
        for (let r = 1; r < hh - 1; r++) put(L, x, y0 + r, r < 4 ? col.body : mix(col.body, col.d, 0.4));
        put(L, x - 1, y0 - 1, col.body); put(L, x + 1, y0 - 1, col.body); put(L, x - 2, y0 - 2, col.d); put(L, x + 2, y0 - 2, col.d);
      }

      return (t) => {
        // taps: shake bush, burst nectar pollen particles right at tap, startle butterflies into flight
        for (const tp of g.input.taps()) {
          shakeT = t; shakeX = tp.x * n; shakeY = tp.y * n; tapSeq++;
          for (const b of flies) { const v = (t + b.off) / b.P, j = Math.floor(v), u = v - j; if (u < b.rest) b.off = (j + b.rest) * b.P - t + 0.01; }
          for (let i = 0; i < 12; i++) {
            const a = i / 12 * TAU + hash(tapSeq, i, seed) * 0.4, spd = 6 + hash(i, tapSeq, seed + 5) * 9;
            particles.push({ x: shakeX, y: shakeY, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd - 3, t0: t, c: i & 1 ? fl[4] : C.sun[1] });
          }
        }
        d.set(bg);
        // subtle sunbeam shafts
        if (atmoK === 'Sunbeams') {
          for (let k = 0; k < 3; k++) {
            const sx0 = sunX + (k - 1) * 10;
            for (let y = 0; y < n - 8; y++) {
              const bx = Math.round(sx0 - ls * y * 0.32);
              blendAt(g, bx, y, C.sun[0], 0.14); blendAt(g, bx + 1, y, C.sun[0], 0.1);
            }
          }
        }
        // draw botanical flowers into Lc
        if (lav) {
          for (const sp of spikes) {
            const sw = swayOf(sp, t);
            for (let i = 0; i <= 44; i++) { const s = i / 44, [x, y] = spikeAt(sp, s, sw); if (y > sp.ty + sp.sl - 1) put(g, Math.round(x), Math.round(y), i & 7 ? leaf[3] : leaf[4]); }
            const [tx, ty] = spikeAt(sp, 1, sw), X0 = Math.round(tx), Y0 = Math.round(ty);
            for (let r = 0; r < sp.sl; r++) {
              const whorl = (r + 1) % 3, y = Y0 + r, xx = X0 - 1 + Math.round(-sw * 0.1 * r / sp.sl);
              if (r === 0) { put(Lc, xx + 1, y, fl[4]); continue; }
              if (whorl === 0) { put(Lc, xx + 1, y, fl[1]); if (r < sp.sl - 2) { put(Lc, xx, y, fl[1]); put(Lc, xx + 2, y, fl[0]); } continue; }
              const lo = whorl === 1 ? 0 : -1, hi = whorl === 1 ? 2 : 3;
              for (let q = lo; q <= hi; q++) {
                const side = (q - 1) * ls;
                put(Lc, xx + q, y, fl[cl((side > 0 ? 4 : side < 0 ? 2 : 3) - (whorl === 2 ? 1 : 0) - (q === lo || q === hi ? (side > 0 ? 0 : 1) : 0), 0, 5)]);
              }
            }
          }
        } else if (sunf || roses) {
          for (const dc of discs) {
            const sw = swayOf(dc, t), hx0 = dc.hx + sw * 0.8, hy0 = dc.hy;
            // stalk
            for (let i = 0; i <= 28; i++) {
              const u = i / 28, sx = Math.round(dc.bx + (hx0 - dc.bx) * u), sy = Math.round(n + 1 + (hy0 - n - 1) * u);
              put(g, sx, sy, leaf[2]); if (sunf) put(g, sx + (ls < 0 ? -1 : 1), sy, leaf[3]);
            }
            if (sunf) {
              K.ell(Lc, hx0, hy0, dc.r, dc.r * 0.92, (x, y, nx, ny) => {
                const rr = nx * nx + ny * ny, a = Math.atan2(ny, nx);
                if (rr < 0.28) return ((x + y) & 1) ? sunfCore[0] : (nx * ls > 0 ? sunfCore[2] : sunfCore[1]);
                if (rr > 0.65 && Math.sin(a * 11 + dc.k) < -0.25) return 0;
                const lit = nx * ls * 0.5 - ny * 0.4;
                return lit > 0.25 ? fl[4] : lit > -0.15 ? fl[3] : fl[2];
              });
            } else {
              K.ell(Lc, hx0, hy0, dc.r, dc.r * 0.9, (x, y, nx, ny) => {
                const rr = nx * nx + ny * ny, a = Math.atan2(ny, nx);
                if (rr < 0.16) return hx('#f6d458');
                const pet = Math.sin(a * 5 + dc.k);
                if (rr > 0.55 && pet < -0.2) return 0;
                const lit = nx * ls * 0.4 - ny * 0.5;
                return rr > 0.72 && lit > 0 ? fl[5] : lit > 0.15 ? fl[4] : lit > -0.2 ? fl[3] : fl[2];
              });
            }
          }
        } else {
          for (const c of cones) {
            const sw = swayOf(c, t), steps = Math.ceil(c.len * 1.15);
            const [sx0, sy0] = coneAt(c, 0, sw);
            for (let y = Math.round(sy0); y < n; y++) put(g, Math.round(sx0 + (y - sy0) * 0.08 * (c.bx < n / 2 ? 1 : -1)), y, leaf[2]);
            for (let i = 0; i <= steps; i++) {
              const s = i / steps, [px, py, tx, ty] = coneAt(c, s, sw), nx = -ty, ny = tx;
              const w = c.w * Math.min(1, s * 6) * (1 - s * 0.82) + 0.4;
              const sl = s * c.len, w1 = w + 0.5;
              for (let o = -w1; o <= w1; o += 0.8) {
                const x = Math.round(px + nx * o), y = Math.round(py + ny * o);
                if (x < 0 || x >= n || y < 0 || y >= n) continue;
                const co = (o + 8) * 0.5, cj = Math.floor(co), cu = sl * 0.5 + (cj & 1) * 0.5, ci = Math.floor(cu), lump = hash(ci, cj, seed + c.k * 7);
                const u = o / w;
                if (Math.abs(u) > 0.75 && lump < 0.45) continue;
                if (Math.abs(u) > 1 && lump < 0.75) continue;
                const fu = cu - ci - 0.5, fo = co - cj - 0.5;
                const lit = nx * u * ls * 0.7 - ny * u * 0.35 + 0.1;
                let k = lit > 0.5 ? 4 : lit > 0.15 ? 3 : lit > -0.3 ? 2 : 1;
                const sunward = (fo * nx * ls - fo * ny * 0.3) * 2 + fu * 1.4;
                k += sunward > 0.35 ? 1 : sunward < -0.45 ? -1 : 0;
                if (lump < 0.18) k -= 1;
                if (s > 0.84) k = Math.min(k, 2);
                Lc.d[y * n + x] = fl[cl(k, 0, 5)];
              }
            }
          }
        }
        commitBox(g, Lc, flInk, 0, Math.max(0, skyH - 12), n - 1, n - 1);

        // sunshower rain streaks
        if (lightK === 'Sunshower') {
          for (let k = 0; k < 14; k++) {
            const rx = ((hash(k, 1, seed) * n - t * 9) % n + n) % n;
            const ry = ((hash(k, 2, seed) * n + t * 24) % n + n) % n;
            blendAt(g, rx, ry, C.sun[1], 0.55); blendAt(g, rx - 1, ry + 1, C.sun[0], 0.35);
          }
        }
        // pollen / fireflies
        for (const m of motes) {
          const px = ((m.x + t * m.sp * (atmoK === 'Fireflies' ? 0.5 : 1) + Math.sin(t * 1.5 + m.ph) * 2.5) % n + n) % n;
          const py = cl(m.y + Math.cos(t * 1.3 + m.ph) * 2.2, 3, n - 4);
          if (atmoK === 'Fireflies') {
            const glow = 0.4 + 0.6 * Math.abs(Math.sin(t * 2.5 + m.ph));
            blendAt(g, px, py, hx('#ffe478'), glow);
            if (glow > 0.7) { blendAt(g, px + 1, py, hx('#ffb848'), 0.3); blendAt(g, px - 1, py, hx('#ffb848'), 0.3); }
          } else {
            blendAt(g, px, py, C.sun[1], 0.65);
          }
        }
        // bobbing bumblebees
        for (const bee of bees) {
          const bx = Math.round(cl(bee.x + Math.sin(t * 1.4 + bee.ph) * 10, 4, n - 5));
          const by = Math.round(cl(bee.y + Math.cos(t * 2.3 + bee.ph) * 4, 10, n - 8));
          put(g, bx, by, hx('#f4c830')); put(g, bx + 1, by, hx('#241c20')); put(g, bx - 1, by, hx('#241c20'));
          put(g, bx, by - 1, ((t * 12) | 0) & 1 ? hx('#eef6ff') : C.sun[1]);
        }

        // sunbeam fingertip lure when dragging
        const drag = g.input.down && g.input.inside;
        const mx = drag ? g.input.x * n : -99, my = drag ? g.input.y * n : -99;
        if (drag) {
          K.glow(g, mx, my, 9, C.sun[0], 3, 0.42);
          ringAt(g, mx, my, 3 + Math.sin(t * 6) * 0.6, C.sun[1], 0.7);
          put(g, Math.round(mx), Math.round(my), C.sun[1]);
        }
        // tap pollen ripple
        if (t - shakeT < 0.7) {
          const u = (t - shakeT) / 0.7;
          ringAt(g, shakeX, shakeY, 1.5 + u * 10, C.sun[1], (1 - u) * 0.7);
        }

        // butterflies: bask & flutter, or gather playfully around the sunbeam fingertip when held
        const draw = [];
        for (const b of flies) {
          const v = (t + b.off) / b.P, j = Math.floor(v), u = v - j;
          const pa = b.mine[((j % b.mine.length) + b.mine.length) % b.mine.length], pb = b.mine[(((j + 1) % b.mine.length) + b.mine.length) % b.mine.length];
          let x, y, open, f, flying = u >= b.rest;
          if (!flying) {
            [x, y] = perchPos(pa, t);
            const bu = ((t + b.bo) % b.bp) / b.bp;
            open = bu < 0.5 - b.shut * 0.5 ? 1 : bu < 0.62 - b.shut * 0.5 ? 0.6 : bu < 0.62 + b.shut * 0.5 ? 0 : bu < 0.74 + b.shut * 0.5 ? 0.6 : 1;
            f = (j & 1) ? 1 : -1;
            x = cl(x, 7, n - 8);
          } else {
            const w = (u - b.rest) / (1 - b.rest), e = ease(w), [ax, ay] = perchPos(pa, t), [bx, by] = perchPos(pb, t);
            const mx2 = (ax + bx) / 2 + (hash(j, 3, seed + b.k) - 0.5) * 16, my2 = Math.min(ay, by) - b.arcH;
            const a1 = 1 - e;
            x = a1 * a1 * ax + 2 * a1 * e * mx2 + e * e * bx + Math.sin(t * 2.3 + b.k) * Math.sin(w * Math.PI) * 2;
            y = a1 * a1 * ay + 2 * a1 * e * my2 + e * e * by + Math.sin(t * 9 + b.k) * Math.sin(w * Math.PI) * 1.2;
            const fr = ((t * 12) | 0) + b.k;
            open = [1, 0.55, 0.1, 0.55][fr & 3];
            f = bx >= ax ? 1 : -1;
            x = cl(x, 3, n - 4); y = cl(y, 4, n - 4);
          }
          if (drag) {
            b.lureW = Math.min(1, b.lureW + 0.25);
            const ang = t * 2.2 + b.k * (TAU / count);
            const rad = b.k === 0 ? 3.5 : 8.5 + (b.k & 1) * 2.5;
            const tx = cl(mx + Math.cos(ang) * rad, 5, n - 6);
            const ty = cl(my + Math.sin(ang) * rad * 0.8, 5, n - 6);
            b.lx = b.lureW < 0.3 ? x : b.lx + (tx - b.lx) * 0.35;
            b.ly = b.lureW < 0.3 ? y : b.ly + (ty - b.ly) * 0.35;
            x = x + (b.lx - x) * b.lureW;
            y = y + (b.ly - y) * b.lureW;
            const fr = ((t * 12) | 0) + b.k;
            open = [1, 0.6, 0.25, 0.6][fr & 3];
            flying = true;
          } else if (b.lureW > 0.01) {
            b.lureW *= 0.8;
            x = x + (b.lx - x) * b.lureW;
            y = y + (b.ly - y) * b.lureW;
          }
          draw.push({ b, x, y, open, f, fly: flying });
        }
        draw.sort((a, b2) => (a.fly - b2.fly) || a.y - b2.y);
        for (const it of draw) {
          const thin = [];
          drawFly(Lb, it.b, it.x, it.y, it.open, it.f, thin);
          commitBox(g, Lb, C.ink, it.x - 10, it.y - 10, it.x + 10, it.y + 10);
          for (const p of thin) put(g, p[0], p[1], p[2]);
        }
        // tap nectar particles on top
        for (let i = particles.length - 1; i >= 0; i--) {
          const p = particles[i], age = t - p.t0;
          if (age > 1.0) { particles.splice(i, 1); continue; }
          const px = p.x + p.vx * age, py = p.y + p.vy * age + age * age * 6;
          blendAt(g, px, py, p.c, 1 - age);
        }
        // Sub-legendary Rare Find overlays for Butterflies
        if (rf.tier === 1 && draw.length) {
          // Rare · Gold-Dusted Wings: shimmering 24k gold dust & sparkles trailing the lead butterfly
          const leadB = draw[draw.length - 1];
          const gx = Math.round(leadB.x), gy = Math.round(leadB.y);
          const g1 = hx('#f4c430'), g2 = hx('#fff498'), wh = hx('#ffffff');
          put(g, gx - 2, gy - 1, g1); put(g, gx + 2, gy - 1, g1); put(g, gx - 3, gy, g2); put(g, gx + 3, gy, g2);
          for (let q = 0; q < 4; q++) {
            const a = t * 3.5 + q * (TAU / 4), rad = 4.5 + (q & 1) * 1.5;
            put(g, Math.round(leadB.x + Math.cos(a) * rad), Math.round(leadB.y + Math.sin(a) * rad * 0.8), q === 0 ? wh : g2);
          }
        } else if (rf.tier === 2) {
          // Secret · Ruby Hummingbird hovering beside the flowers with blurring wings!
          const hx0 = Math.round(n * 0.5 + Math.cos(t * 1.1) * 14);
          const hy0 = Math.round(Math.max(8, skyH + 2) + Math.sin(t * 2.6) * 3.2);
          const dir = -Math.sin(t * 1.1) >= 0 ? 1 : -1;
          const flap = ((t * 16) | 0) & 1;
          const em0 = hx('#146a58'), em1 = hx('#24a688'), em2 = hx('#6ce0be'), ruby = hx('#f0385c');
          // Body, ruby throat, needle beak & tail
          put(g, hx0 - dir * 2, hy0 + 1, em0); put(g, hx0 - dir, hy0, em1); put(g, hx0, hy0, em2);
          put(g, hx0 + dir, hy0, ruby); put(g, hx0 + dir, hy0 - 1, em1); put(g, hx0 + dir * 2, hy0 - 1, hx('#16141c'));
          put(g, hx0 + dir * 3, hy0 - 1, hx('#2a2834')); put(g, hx0 + dir * 4, hy0 - 1, hx('#2a2834'));
          // Rapidly blurring pearlescent wings
          const wy = hy0 - 2 - flap;
          put(g, hx0 - dir, wy, hx('#d8f8ff')); put(g, hx0, wy - 1, hx('#ffffff')); put(g, hx0 - dir * 2, wy + 1, hx('#9ce2ee'));
        }
      };
    },
  });

  // ================================================================ SNAIL RACE
  const DIG = ['111101101101111', '010110010010111', '111001111100111', '111001011001111', '101101111001001', '111100111001111'];
  const digit = (g, k, x, y, c, back) => {
    const s = DIG[k] || DIG[0];
    if (back) for (let r = 0; r < 5; r++) for (let q = 0; q < 3; q++) if (s[r * 3 + q] === '1') put(g, x + q + 1, y + r + 1, back);
    for (let r = 0; r < 5; r++) for (let q = 0; q < 3; q++) if (s[r * 3 + q] === '1') put(g, x + q, y + r, c);
  };
  const SHELLS = {
    Amber: { c: ramp('#4a2810 #7e4a1e #b4722e #dc9e46 #f6cc7c'), paint: '#fff8ea', back: '#2e1608' },
    Chestnut: { c: ramp('#36190f #5e321e #8a4e2c #b47444 #d69c68'), band: '#2e1810', paint: '#fff8ea', back: '#20100a' },
    Lemon: { c: ramp('#5e4a16 #8a7420 #b8a030 #e0cc52 #f8ec9a'), band: '#6a4a26', paint: '#181c44', back: '#fff6cc' },
    Rose: { c: ramp('#4a2028 #763840 #a6585a #cc827a #eab0a2'), paint: '#fff8ea', back: '#34141c' },
    Olive: { c: ramp('#2e3016 #4e5424 #747c36 #9ea450 #c8cc80'), band: '#33281a', paint: '#fff8ea', back: '#1c200e' },
    Cream: { c: ramp('#564a38 #847458 #b29e7a #d4c69e #f2e8cc'), band: '#7a5232', paint: '#1c1622', back: '#fff8e8' },
  };
  const SNAIL_LIGHT = {
    Morning: { sky: ramp('#9cc0e2 #b6cfe4 #d2dde0 #ece6d2'), key: hx('#fff0c8'), amb: hx('#3a4a72'), sh: 0.16, lt: 0.2, refl: hx('#c6dcee'), haze: hx('#c4d4dc'),
      leaf: ramp('#24402e #34583a #4c744a #6e945a'), sun: hx('#fff4d6'), ink: hx('#1a1620'), pud: 3 },
    Evening: { sky: ramp('#c49a90 #e2ae8c #f2c48e #fcdca8'), key: hx('#ffc47a'), amb: hx('#4a3a6a'), sh: 0.22, lt: 0.3, refl: hx('#f2c6a0'), haze: hx('#d8b49e'),
      leaf: ramp('#2c3428 #424a34 #5e6840 #84864c'), sun: hx('#ffd696'), ink: hx('#1e1418'), pud: 3 },
    'After Rain': { sky: ramp('#8aa2bc #a4b8cc #c0cede #dce4ea'), key: hx('#eef4f6'), amb: hx('#34445a'), sh: 0.24, lt: 0.1, refl: hx('#bccede'), haze: hx('#aebccc'),
      leaf: ramp('#1e3630 #2c4e3c #44704e #689666'), sun: hx('#f4f8fa'), ink: hx('#141820'), pud: 6 },
    'Sunlit Mist': { sky: ramp('#9cb2c8 #c0cad2 #e0dcd0 #f4ecd4'), key: hx('#fff2cc'), amb: hx('#4e5874'), sh: 0.14, lt: 0.22, refl: hx('#dce4e8'), haze: hx('#e2e2da'),
      leaf: ramp('#364c42 #4c6854 #688468 #8ca47e'), sun: hx('#fff6dc'), ink: hx('#1c1c24'), pud: 3 },
    'Lantern Dusk': { sky: ramp('#1a2044 #28305e #3c3e76 #5a4c84'), key: hx('#ffd084'), amb: hx('#1e2246'), sh: 0.28, lt: 0.26, refl: hx('#665c88'), haze: hx('#464270'),
      leaf: ramp('#141c2c #1e2c3c #2c404e #425c64'), sun: hx('#ffd488'), ink: hx('#10101e'), pud: 4 },
  };
  const GROUNDS = {
    'Garden Path': ramp('#2a2e3e #404658 #5c5e6a #7a7878 #9c968a #bcb29e'),
    'Terracotta Saucer': ramp('#3a1c16 #5e2e20 #86442c #aa5e3a #c87c50 #e0a070'),
    'Mossy Board': ramp('#2a2420 #423830 #5e5044 #7c6c5a #9c8a72 #bca88c'),
    'Stepping Stones': ramp('#261e1a #3a2e26 #524236 #726e6a #98948c #beb8ac'),
    'Brick Wall': ramp('#3c1816 #642620 #8e382c #b4503c #d27256 #e69878'),
  };
  const BEDS = {
    Pinks: ramp('#9a3e6a #d06c96 #f0aac4'), Marigolds: ramp('#b4501c #e88a2c #f8c45a'),
    Blues: ramp('#44549e #7484d0 #b0bcec'), Whites: ramp('#9a9aa8 #d4d0d6 #f6f2ea'),
  };
  const BODY = ramp('#46322e #765850 #a2806c #c8a88a #e8d4b6');
  const LEAF = ramp('#1e3a1a #2e5a24 #4a7e30 #74a640 #a6cc66');
  const BERRY = ramp('#4a1018 #8a1e26 #c8302c #ea5440 #fc9478');
  const PEACH = ramp('#7c2424 #ba4434 #e67448 #faa866 #ffd69c');

  add({
    name: 'Snail Race', countTraits: ["Track","Track Accent","Rare Find"], seed: 0, sizes: [50], fps: 12,
    interactive: 'Tap a snail to cheer it with sparkles and a turbo spurt; hold and drag ahead of a snail to dangle a treat that pulls it racing forward.',
    recipe: 'Down at snail height on a wet garden path, terracotta saucer, mossy board, stepping stones or brick wall, two numbered garden snails creep toward a leaning chalk line and a strawberry, curly lettuce, peach or mushroom prize. Tap a snail to cheer it on; hold and drag ahead of it to dangle a lure. In homage to the Snail Ring collection from Drop 04.',
    make(R, U, g) {
      const { n, d } = g;
      const leg = legOf(g, 'Snail Race', ['Grand Prix Circuit', '24k Bullion Derby', 'Bioluminescent Reef']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');

      // Standard rolls from R (never shifted by leg)
      const seed = R.int(1, 9999);
      const lightK = wpickH(R, g, 'Morning', [['Morning', 30], ['Evening', 24], ['After Rain', 22], ['Sunlit Mist', 14], ['Lantern Dusk', 10]]);
      const groundK = wpickH(R, g, 'Garden Path', [['Garden Path', 28], ['Terracotta Saucer', 20], ['Mossy Board', 20], ['Stepping Stones', 16], ['Brick Wall', 16]]);
      const prizeK = wpickH(R, g, 'Strawberry', [['Strawberry', 34], ['Curly Lettuce', 26], ['Ripe Peach', 20], ['Mushroom', 20]]);
      const bedK = wpickH(R, g, 'Pinks', [['Pinks', 26], ['Marigolds', 26], ['Blues', 24], ['Whites', 24]]);
      const count = 2;
      const dir = g.home ? 1 : R.sign();
      const lsS = g.home ? -1 : R.sign(), ls = lsS * dir;
      const hz = g.home ? 21 : R.int(18, 23), vy = hz - 6;
      const C = SNAIL_LIGHT[lightK];
      const shellKs = Object.keys(SHELLS), homeShells = ['Rose', 'Amber'];
      const farR = g.home ? 4 : R.range(3.6, 4.3), nearR = g.home ? 5.6 : R.range(5.2, 5.9);
      const lanes = [[g.home ? 27 : Math.min(27, hz + R.int(3, 5)), farR], [g.home ? 48 : R.int(46, 48), nearR]];
      const stdSnails = [];
      for (let k = 0; k < count; k++) {
        let sk = g.home ? homeShells[k] : R.pick(shellKs);
        while (!g.home && stdSnails.some(s => s.sk === sk)) sk = shellKs[(shellKs.indexOf(sk) + 1) % shellKs.length];
        stdSnails.push({ sk, ph: R.range(0, TAU) });
      }
      const nums = [1, 2, 3, 4, 5]; for (let i = nums.length - 1; i > 0; i--) { const j = R.int(0, i); const tmp = nums[i]; nums[i] = nums[j]; nums[j] = tmp; }

      // Helper to build a shared deterministic race engine (used by both Standard and all 3 Legendaries!)
      function makeRaceEngine(sList, rSeed, openOff) {
        const DT = 0.25, MAXI = 480, TRACK = 22;
        const simulate = (rc) => {
          rc.pos = []; rc.fin = [];
          for (const s of sList) {
            const k = s.k, pos = new Float32Array(MAXI + 1); let p = 0, fin = -1;
            const base = 0.85 + hash(rc.r, k, rSeed + 4) * 0.45;
            for (let i = 0; i <= MAXI; i++) {
              const tau = i * DT; pos[i] = p;
              if (p >= TRACK) { if (fin < 0) fin = tau; if (p < TRACK + 1.5) p += 0.5 * DT; continue; }
              const slot = Math.floor(tau / 1.5), h = hash(rc.r * 31 + k, slot, rSeed);
              let v = h < 0.12 && tau < 60 && tau > 2 ? 0 : base * (0.55 + 0.9 * hash(rc.r * 31 + k, slot, rSeed + 7));
              for (const b of rc.boost) if (b.k === k && tau >= b.a && tau < b.a + 3) v = Math.max(v, 0.9) * 2.2;
              if (tau > 60) v = Math.max(v, 0.6);
              p = Math.min(TRACK, p + v * DT);
            }
            rc.pos.push(pos); rc.fin.push(fin < 0 ? MAXI * DT : fin);
          }
          rc.winner = 0; for (const s of sList) if (rc.fin[s.k] < rc.fin[rc.winner]) rc.winner = s.k;
          rc.tWin = rc.fin[rc.winner]; rc.tAll = Math.max(...rc.fin); rc.end = rc.t0 + rc.tAll + 3;
        };
        const newRace = (r, t0) => { const rc = { r, t0, boost: [] }; simulate(rc); return rc; };
        const posAt = (rc, k, tau) => { const f = cl(tau / DT, 0, MAXI), i = Math.min(MAXI - 1, Math.floor(f)), a = rc.pos[k]; return a[i] + (a[i + 1] - a[i]) * (f - i); };
        return { DT, simulate, newRace, posAt, init: () => newRace(0, openOff) };
      }

      // ================================================ LEGENDARY 1: GRAND PRIX CIRCUIT
      if (leg && leg.id === 0) {
        const LR = leg.R, lseed = LR.int(1, 9999);
        const circK = wpick(LR, [['Night GP', 38], ['Monaco Day', 32], ['Sunset Monza', 30]]);
        const livK = wpick(LR, [['Scarlet & Gold', 36], ['Cobalt & Silver', 34], ['Teal & Tangerine', 30]]);
        const kerbK = wpick(LR, [['Red & White', 38], ['Blue & Yellow', 32], ['Amber & Slate', 30]]);
        T(g, 'Circuit', circK); T(g, 'Livery', livK); T(g, 'Kerbs', kerbK);
        const CIRCS = {
          'Night GP': { sky: ramp('#0c1228 #141e3c #202c52'), stand: ramp('#1a2034 #283048 #3c4664'), road: ramp('#181c28 #242a38 #303848'), key: hx('#fff0c8'), ink: hx('#0e101c') },
          'Monaco Day': { sky: ramp('#367cd4 #569ce6 #8cc4f4'), stand: ramp('#566276 #7c889c #aeb6c4'), road: ramp('#2c3240 #3e4656 #545e70'), key: hx('#fff8e0'), ink: hx('#161a24') },
          'Sunset Monza': { sky: ramp('#342458 #783c68 #cc6852 #f4aa62'), stand: ramp('#30263a #4c3c54 #6e5870'), road: ramp('#242230 #343242 #484658'), key: hx('#ffd890'), ink: hx('#161220') },
        };
        const LIVS = {
          'Scarlet & Gold': [ramp('#5a1216 #9a1e22 #d8302c #f6624a #ffa884'), ramp('#644610 #a47618 #dca828 #f6d458 #fff0a8')],
          'Cobalt & Silver': [ramp('#142458 #224494 #366ed0 #64a0f2 #a8d4ff'), ramp('#484e5c #747c8e #a4acb8 #d0d6e0 #f4f6fa')],
          'Teal & Tangerine': [ramp('#103c44 #1c666e #2c9698 #56c2be #9ceae2'), ramp('#6c2810 #b04618 #e47024 #f8a244 #ffd484')],
        };
        const KERBS = {
          'Red & White': [hx('#d8322c'), hx('#f2f0ea')],
          'Blue & Yellow': [hx('#2c66c8'), hx('#f4d244')],
          'Amber & Slate': [hx('#e88a24'), hx('#3c4254')],
        };
        const CC = CIRCS[circK], LV = LIVS[livK], KB = KERBS[kerbK];
        const lHz = 21, lVy = 15, FXb = 40, vpx = 32, chalkX = y => vpx + (FXb - vpx) * (y - lVy) / (49 - lVy);
        const bg = new Uint32Array(n * n), g0 = { n, d: bg };
        K.bands(g0, 0, lHz, CC.sky);
        // grandstands + cheering spectator dots + stadium lights
        rect(g0, 0, 10, n, lHz - 10, CC.stand[0]);
        for (let r = 0; r < 3; r++) {
          const yy = 11 + r * 3;
          rect(g0, 0, yy, n, 2, CC.stand[1]);
          for (let x = 1; x < n - 1; x += 2) {
            const h = hash(x, r, lseed);
            if (h < 0.72) put(g0, x, yy, h < 0.24 ? KB[0] : h < 0.48 ? KB[1] : hx('#f4c850'));
          }
        }
        // overhead stadium floodlights (Night GP) or pit gantry
        for (const gx of [10, 26, 40]) {
          line(g0, gx, 3, gx, 11, CC.stand[2]);
          rect(g0, gx - 2, 2, 5, 2, circK === 'Night GP' ? hx('#fff4cc') : CC.stand[2]);
          if (circK === 'Night GP') K.glow(g0, gx, 3, 9, hx('#ffe6a4'), 3, 0.35);
        }
        // pit wall barrier + painted apex kerbs
        rect(g0, 0, lHz - 2, n, 2, CC.stand[2]);
        for (let x = 0; x < n; x++) {
          const kc = ((x >> 2) & 1) ? KB[0] : KB[1];
          bg[lHz * n + x] = kc; bg[(lHz + 1) * n + x] = mix(kc, CC.road[0], 0.25);
          bg[(n - 1) * n + x] = ((x >> 2) & 1) ? KB[1] : KB[0];
        }
        // asphalt track with lane dashes and checkered finish line
        for (let y = lHz + 2; y < n - 1; y++) for (let x = 0; x < n; x++) {
          const speck = hash(x, y, lseed) < 0.22 ? 0 : hash(x, y, lseed) > 0.85 ? 2 : 1;
          bg[y * n + x] = CC.road[speck];
        }
        // dashed white lane divider at y=34
        for (let x = 2; x < n - 2; x++) if ((x % 7) < 4) bg[34 * n + x] = hx('#d8dce6');
        // bold 2-row checkered finish line
        for (let y = lHz + 2; y < n - 1; y++) {
          const cx = Math.round(chalkX(y)), row = (y >> 1) & 1;
          for (let q = 0; q < 2; q++) {
            const x = cx + q;
            if (x >= 0 && x < n) bg[y * n + x] = ((row ^ q) & 1) ? hx('#f4f4f0') : hx('#181a24');
          }
        }
        // gold motorsport trophy cup past the checkered line
        const tx = 44, ty = 43, gold = ramp('#7c5414 #c08a24 #f0c446 #fff098');
        const Lp = K.layer(n);
        rect(Lp, tx - 2, ty - 7, 5, 4, gold[2]); rect(Lp, tx - 1, ty - 7, 2, 3, gold[3]);
        put(Lp, tx - 3, ty - 6, gold[1]); put(Lp, tx + 3, ty - 6, gold[1]);
        rect(Lp, tx - 1, ty - 3, 3, 2, gold[1]); rect(Lp, tx - 2, ty - 1, 5, 1, gold[0]);
        commitBox(g0, Lp, CC.ink, tx - 5, ty - 9, tx + 5, ty + 2);

        const rSnails = [0, 1].map(k => ({
          k, sh: LV[k], fy: k === 0 ? 29 : 46, R: k === 0 ? 4.1 : 5.5,
          fin: chalkX(k === 0 ? 29 : 46), x0: k === 0 ? 15 : 10, sc: (chalkX(k === 0 ? 29 : 46) - (k === 0 ? 15 : 10)) / 22,
          num: LR.int(1, 5), ph: LR.range(0, TAU), lure: 0,
        }));
        if (rSnails[0].num === rSnails[1].num) rSnails[1].num = (rSnails[0].num % 5) + 1;
        const eng = makeRaceEngine(rSnails, lseed, -LR.range(1, 9));
        let race = eng.init(), boostFx = [];
        const Ls = K.layer(n), Lsh = K.layer(n), bodyGP = ramp('#3c3a44 #686674 #9694a4 #c4c2d0 #eceaf4');
        const old = new Uint32Array(n * n);
        const drawGP = (rc, t) => {
          const tau = t - rc.t0;
          d.set(bg);
          // starting gantry light: green during race, gold on finish
          const gLight = tau >= rc.tWin ? hx('#ffdc50') : hx('#38d898');
          put(g, 25, 19, gLight); put(g, 26, 19, gLight);
          for (const s of rSnails) {
            const p = eng.posAt(rc, s.k, tau) + s.lure;
            const hx0 = cl(Math.round(s.x0 + p * s.sc), 12, n - 4), fy = s.fy, Rr = s.R;
            const cheer = rc.boost.some(b => b.k === s.k && tau >= b.a && tau < b.a + 3);
            // dark racing rubber skid trail
            for (let x = Math.max(0, Math.round(s.x0 - 3 * Rr)); x < hx0 - 2 * Rr; x++) {
              blendAt(g, x, fy, hx('#12141e'), 0.45);
              if (cheer && ((x + ((t * 12) | 0)) % 3 === 0)) blendAt(g, x, fy - 1, hx('#ffaa38'), 0.7);
            }
            // sleek racing snail body + spoiler fin
            const Lb = 3.6 * Rr, fh = Math.round(0.45 * Rr + 1);
            for (let y = fy - fh; y <= fy; y++) for (let x = Math.round(hx0 - Lb); x <= hx0; x++) put(Ls, x, y, y === fy - fh ? bodyGP[4] : y === fy ? bodyGP[1] : bodyGP[2]);
            // aerodynamic head + expressive eye stalks
            const sw = Math.round(Math.sin(t * 2.4 + s.ph) * 0.6);
            put(Ls, hx0 + 1, fy - fh, bodyGP[3]); put(Ls, hx0 + 1, fy - fh - 1, bodyGP[4]); put(Ls, hx0 + 2, fy - fh - 2, bodyGP[4]); put(Ls, hx0 + 2 + sw, fy - fh - 3, CC.ink);
            put(Ls, hx0 - 1, fy - fh - 1, bodyGP[3]); put(Ls, hx0, fy - fh - 2, bodyGP[3]); put(Ls, hx0 + sw, fy - fh - 3, CC.ink);
            // rear mini racing spoiler behind shell
            const spx = Math.round(hx0 - 3.3 * Rr), spy = Math.round(fy - Rr * 1.5);
            put(Ls, spx, spy + 1, CC.stand[2]); put(Ls, spx - 1, spy, s.sh[3]); put(Ls, spx, spy, s.sh[4]);
            commitBox(g, Ls, CC.ink, hx0 - Lb - 4, fy - Rr * 2 - 4, hx0 + 4, fy + 2);
            // racing livery shell with racing stripe + white number roundel
            const cx = Math.round(hx0 - 2.1 * Rr), cy = Math.round(fy - 1.25 * Rr);
            K.ell(Lsh, cx, cy, Rr, Rr * 0.94, (x, y, nx, ny) => {
              const rr = nx * nx + ny * ny;
              if (rr < 0.36) return hx('#f6f4ec'); // crisp racing roundel
              if (Math.abs(ny + 0.35) < 0.16) return hx('#f6f4ec'); // racing stripe
              const lit = -ny * 0.6 - nx * 0.4;
              return lit > 0.35 ? s.sh[4] : lit > 0 ? s.sh[3] : lit > -0.3 ? s.sh[2] : s.sh[1];
            });
            commitBox(g, Lsh, CC.ink, cx - Rr - 2, cy - Rr - 2, cx + Rr + 2, cy + Rr + 2);
            digit(g, s.num, cx - 1, cy - 2, CC.ink);
            // nitro exhaust flame when boosting or winning
            if (cheer || (rc.winner === s.k && tau >= rc.tWin)) {
              const fl = 2 + (((t * 14) | 0) % 3);
              for (let q = 0; q < fl; q++) put(g, spx - 1 - q, spy + 2, q === 0 ? hx('#fff4a8') : q === 1 ? hx('#ff9430') : hx('#dc3824'));
            }
          }
          // nitro tap sparks
          for (let i = boostFx.length - 1; i >= 0; i--) {
            const p = boostFx[i], age = t - p.t0;
            if (age > 0.8) { boostFx.splice(i, 1); continue; }
            blendAt(g, p.x + p.vx * age, p.y + p.vy * age, age < 0.3 ? hx('#fff4a8') : hx('#ff7828'), 1 - age / 0.8);
          }
        };
        return (t) => {
          while (t >= race.end + 0.8) { for (const s of rSnails) s.lure = 0; race = race.next || eng.newRace(race.r + 1, race.end + 0.8); }
          for (const tp of g.input.taps()) {
            const ty = tp.y * n, k = Math.abs(rSnails[1].fy - 5 - ty) < Math.abs(rSnails[0].fy - 4 - ty) ? 1 : 0;
            const tau = t - race.t0;
            if (tau < race.tWin) { race.boost.push({ k, a: tau }); eng.simulate(race); }
            for (let i = 0; i < 8; i++) boostFx.push({ x: tp.x * n, y: ty, vx: -6 - hash(i, 1, lseed) * 10, vy: (hash(i, 2, lseed) - 0.5) * 8, t0: t });
          }
          const drag = g.input.down && g.input.inside;
          if (drag) {
            const k = g.input.y * n > 36 ? 1 : 0;
            rSnails[k].lure = Math.min(8, rSnails[k].lure + 0.22);
          }
          if (t >= race.end) {
            const nxt = race.next || (race.next = eng.newRace(race.r + 1, race.end + 0.8));
            drawGP(race, t); old.set(d); drawGP(nxt, nxt.t0);
            const k = (t - race.end) / 0.8;
            for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (X.dith8(x, y) >= k) d[y * n + x] = old[y * n + x];
            return;
          }
          drawGP(race, t);
          // waving checkered flag when dragging
          if (drag) {
            const fx = Math.round(g.input.x * n), fy = Math.round(g.input.y * n);
            line(g, fx, fy, fx, fy + 6, hx('#d8d8e0'));
            for (let r = 0; r < 3; r++) for (let q = 0; q < 4; q++) {
              const wy = Math.round(Math.sin(t * 10 + q) * 0.6);
              put(g, fx + 1 + q, fy + r + wy, ((r + q) & 1) ? hx('#f6f4ec') : hx('#181a24'));
            }
          }
        };
      }

      // ================================================ LEGENDARY 2: 24K BULLION DERBY
      if (leg && leg.id === 1) {
        const LR = leg.R, lseed = LR.int(1, 9999);
        const alloyK = wpick(LR, [['24k Sovereign', 38], ['Rose Bullion', 32], ['White Gold & 24k', 30]]);
        const vaultK = wpick(LR, [['Ingot Pyramid', 38], ['Bullion Vault Door', 32], ['Treasury Columns', 30]]);
        const finK = wpick(LR, [['Mirror Ingots', 38], ['Brushed Ribbons', 32], ['Stamped Coins', 30]]);
        T(g, 'Alloy', alloyK); T(g, 'Vault', vaultK); T(g, 'Finish', finK);
        const ALLOYS = {
          '24k Sovereign': {
            g1: ramp('#221108 #542c0c #965a14 #d8981c #f8cc38 #ffec88 #fffbe4'),
            g2: ramp('#1e120a #482814 #844e1e #c2842c #eab848 #ffe084 #fff8d4'),
            vault: ramp('#0a0d18 #121728 #1c243c #2c3654'), ink: hx('#140b06'),
          },
          'Rose Bullion': {
            g1: ramp('#260e0e #5c221c #a24432 #e07850 #faac7c #ffd8b4 #fff5e8'),
            g2: ramp('#201016 #4c242c #844042 #be6c5c #eba284 #ffd2b4 #fff2e6'),
            vault: ramp('#140a14 #201120 #301a30 #442844'), ink: hx('#18090c'),
          },
          'White Gold & 24k': {
            g1: ramp('#221208 #58300e #9c6016 #dea020 #fad040 #ffef90 #fffce6'),
            g2: ramp('#161c28 #344056 #647492 #9eb0cc #d4e0f2 #f2f7ff #ffffff'),
            vault: ramp('#081214 #102226 #1a3438 #284c50'), ink: hx('#0e121a'),
          },
        };
        const AL = ALLOYS[alloyK], G = AL.g1, lHz = 22;
        const bg = new Uint32Array(n * n), g0 = { n, d: bg };
        const glintPts = [];

        // helper to draw razor-sharp 4-point star glints
        const starGlint = (tgt, gx, gy, rad, core, ray) => {
          const ix = Math.round(gx), iy = Math.round(gy);
          put(tgt, ix, iy, core);
          for (let q = 1; q <= rad; q++) {
            const c = q === 1 ? core : ray, a = q === 1 ? 0.9 : Math.max(0.35, 1 - q / (rad + 1));
            blendAt(tgt, ix + q, iy, c, a); blendAt(tgt, ix - q, iy, c, a);
            blendAt(tgt, ix, iy + q, c, a); blendAt(tgt, ix, iy - q, c, a);
          }
        };

        // dark obsidian vault chamber with subtle diagonal spotlight shafts
        for (let y = 0; y < lHz; y++) for (let x = 0; x < n; x++) {
          let c = AL.vault[y < 7 ? 0 : y < 15 ? 1 : 2];
          const beam = Math.abs((x - y * 0.7) - 10) < 4 || Math.abs((x - y * 0.7) - 29) < 4;
          if (beam) c = mix(c, G[3], 0.14);
          bg[y * n + x] = c;
        }
        // Vault backdrop architecture: Ingot Pyramid, Bullion Vault Door, or Treasury Columns
        if (vaultK === 'Ingot Pyramid') {
          const drawBar = (bx, by, w, h) => {
            for (let r = 0; r < h; r++) {
              const inset = r === 0 ? 1 : 0;
              for (let q = inset; q < w - inset; q++) {
                const px = bx + q, py = by + r;
                if (px < 0 || px >= n || py < 0 || py >= lHz) continue;
                const diag = (q - r * 1.4);
                let c = r === 0 ? G[5] : r === h - 1 ? G[1] : q === inset ? G[4] : q === w - 1 - inset ? G[1] : G[3];
                if (r > 0 && r < h - 1 && Math.abs(diag - w * 0.35) < 1.3) c = G[6]; // mirror-polished diagonal reflection
                else if (r > 0 && r < h - 1 && Math.abs(diag - w * 0.55) < 1.1) c = G[1]; // sharp dark reflection stripe
                bg[py * n + px] = c;
              }
            }
            glintPts.push({ x: bx + 2, y: by, ph: hash(bx, by, lseed) * TAU });
          };
          for (let i = 0; i < 4; i++) drawBar(2 + i * 12, 16, 11, 5);
          for (let i = 0; i < 3; i++) drawBar(8 + i * 12, 11, 11, 5);
          for (let i = 0; i < 2; i++) drawBar(14 + i * 12, 6, 11, 5);
        } else if (vaultK === 'Bullion Vault Door') {
          const vcx = 25, vcy = 12;
          K.ell(g0, vcx, vcy, 10.5, 10.2, (x, y, nx, ny) => {
            const rr = nx * nx + ny * ny;
            if (rr > 0.78) return (-nx - ny > 0.3) ? G[5] : (-nx - ny > -0.3) ? G[3] : G[1];
            if (rr < 0.16) return G[6];
            const ang = Math.atan2(ny, nx);
            const spoke = Math.abs(Math.sin(ang * 4)) < 0.16;
            if (spoke) return ny < 0 ? G[5] : G[2];
            return rr < 0.52 ? AL.vault[0] : (nx - ny < 0.1 ? G[2] : G[1]);
          });
          glintPts.push({ x: vcx - 7, y: vcy - 7, ph: 0.4 }, { x: vcx + 1, y: vcy - 1, ph: 2.3 });
          // flanking gold bullion bars on sides
          for (const bx of [3, 39]) {
            rect(g0, bx, 15, 8, 6, G[2]); rect(g0, bx + 1, 15, 6, 1, G[5]); rect(g0, bx + 2, 16, 2, 4, G[6]);
          }
        } else {
          // Treasury Columns
          for (const cx0 of [5, 17, 32, 44]) {
            for (let y = 1; y < lHz; y++) {
              bg[y * n + cx0 - 2] = G[1]; bg[y * n + cx0 - 1] = G[4]; bg[y * n + cx0] = y % 4 === 0 ? G[6] : G[5];
              bg[y * n + cx0 + 1] = G[2]; bg[y * n + cx0 + 2] = G[0];
            }
            rect(g0, cx0 - 3, 2, 7, 2, G[4]); rect(g0, cx0 - 3, 2, 7, 1, G[6]);
            rect(g0, cx0 - 3, lHz - 2, 7, 2, G[2]);
            glintPts.push({ x: cx0, y: 2, ph: hash(cx0, 3, lseed) * TAU });
          }
        }

        // heavy mirror-polished gold bezel rail separating vault from race deck
        rect(g0, 0, lHz - 1, n, 1, G[6]); rect(g0, 0, lHz, n, 1, G[3]); rect(g0, 0, lHz + 1, n, 1, G[0]);

        // lower bullion race deck (deep burnished bronze/obsidian so the blazing 24k snails POP!)
        for (let y = lHz + 2; y < n; y++) for (let x = 0; x < n; x++) {
          const sheen = Math.sin((x * 0.16 - y * 0.24) + lseed);
          if (finK === 'Brushed Ribbons') {
            const rail = (y === 29 || y === 30 || y === 46 || y === 47 || y === 36);
            let c = rail ? (sheen > 0.35 ? G[4] : sheen > -0.2 ? G[2] : G[1]) : AL.vault[y < 36 ? 2 : 1];
            if (!rail && ((x + y * 3) % 7 === 0)) c = mix(c, G[2], 0.18);
            bg[y * n + x] = c;
          } else if (finK === 'Stamped Coins') {
            const tile = (y === 35 || x % 12 === 0);
            let c = tile ? AL.ink : (sheen > 0.6 ? G[2] : sheen > -0.1 ? G[1] : G[0]);
            if (Math.abs(Math.hypot((x % 12) - 6, ((y - lHz) % 12) - 6) - 3.6) < 0.55) c = G[3];
            bg[y * n + x] = c;
          } else {
            // Mirror Ingots: deep burnished bronze vault slabs with crisp bevel glints so 24k snails blaze above them
            const row = Math.floor((y - lHz) / 7), off = (row & 1) * 7;
            const seam = ((y - lHz) % 7 === 0) || ((x + off) % 14 === 0);
            const bevHi = ((y - lHz) % 7 === 1);
            let c = seam ? AL.ink : bevHi ? G[3] : sheen > 0.68 ? G[3] : sheen > 0.1 ? G[2] : sheen > -0.45 ? G[1] : G[0];
            bg[y * n + x] = c;
          }
        }
        // blazing inlaid bullion finish line at x = 39..40
        for (let y = lHz + 2; y < n; y++) {
          const alt = (y >> 1) & 1;
          bg[y * n + 39] = alt ? G[6] : AL.ink;
          bg[y * n + 40] = alt ? G[4] : G[1];
        }
        // gleaming 24k prize artifact past finish (x = 45, y = 41)
        const px = 45, py = 42, Lp = K.layer(n);
        if (finK === 'Brushed Ribbons') {
          // solid 24k sovereign crown
          rect(Lp, px - 3, py - 2, 7, 3, G[3]); rect(Lp, px - 3, py - 3, 7, 1, G[5]);
          put(Lp, px - 3, py - 5, G[6]); put(Lp, px, py - 6, G[6]); put(Lp, px + 3, py - 5, G[6]);
          put(Lp, px - 2, py - 4, G[4]); put(Lp, px, py - 4, G[5]); put(Lp, px + 2, py - 4, G[4]);
          put(Lp, px, py - 1, hx('#ff4868'));
        } else if (finK === 'Stamped Coins') {
          // gleaming stack of mirror 24k coins
          for (let q = 0; q < 4; q++) {
            const cy0 = py - q * 2;
            rect(Lp, px - 3, cy0, 7, 2, q & 1 ? G[3] : G[4]);
            rect(Lp, px - 2, cy0, 3, 1, G[6]);
          }
        } else {
          // stacked 24k bullion ingot trophy
          rect(Lp, px - 3, py - 2, 7, 3, G[2]); rect(Lp, px - 2, py - 2, 5, 1, G[5]);
          rect(Lp, px - 2, py - 5, 5, 3, G[3]); rect(Lp, px - 1, py - 5, 3, 1, G[6]);
        }
        commitBox(g0, Lp, AL.ink, px - 5, py - 8, px + 5, py + 2);
        glintPts.push({ x: px - 1, y: py - 5, ph: 1.1 });

        const gSnails = [0, 1].map(k => ({
          k, m: k === 0 ? AL.g1 : AL.g2, fy: k === 0 ? 29 : 46, R: k === 0 ? 4.2 : 5.6,
          fin: 39, x0: k === 0 ? 14 : 10, sc: (39 - (k === 0 ? 14 : 10)) / 22,
          num: LR.int(1, 5), ph: LR.range(0, TAU), lure: 0,
        }));
        if (gSnails[0].num === gSnails[1].num) gSnails[1].num = (gSnails[0].num % 5) + 1;
        const eng = makeRaceEngine(gSnails, lseed, -LR.range(1, 9));
        let race = eng.init(), sparks = [];
        const Ls = K.layer(n), Lsh = K.layer(n), old = new Uint32Array(n * n);

        const drawBullion = (rc, t) => {
          const tau = t - rc.t0;
          d.set(bg);
          // animated subtle diagonal mirror-polish sweep across the vault floor
          const sweepX = ((t * 14 + lseed) % (n + 24)) - 12;
          for (let y = lHz + 2; y < n; y++) {
            const sx = Math.round(sweepX + (y - lHz) * 0.45);
            if (sx > 1 && sx < n - 2) { blendAt(g, sx, y, G[6], 0.25); blendAt(g, sx + 1, y, G[5], 0.15); }
          }
          let lead = 0, best = -1;
          for (const s of gSnails) {
            const p = tau >= rc.tWin ? (s.k === rc.winner ? 1e9 : 0) : eng.posAt(rc, s.k, tau) + s.lure;
            if (p > best) { best = p; lead = s.k; }
          }
          // solid 24k mirror-polished bullion snails
          for (const s of gSnails) {
            const M = s.m, p = eng.posAt(rc, s.k, tau) + s.lure;
            const hx0 = cl(Math.round(s.x0 + p * s.sc), 12, n - 4), fy = s.fy, Rr = s.R;
            const cheer = rc.boost.some(b => b.k === s.k && tau >= b.a && tau < b.a + 3);
            const won = rc.winner === s.k && tau >= rc.tWin;
            // shimmering liquid-gold trail behind snail
            for (let x = Math.max(1, Math.round(s.x0 - 3 * Rr)); x < hx0 - 2 * Rr; x++) {
              const gleam = ((x - ((t * 10) | 0)) % 5 === 0);
              blendAt(g, x, fy, gleam ? M[6] : M[4], gleam ? 0.85 : 0.48);
            }
            // cast-metal sculpted snail chassis body with mirror highlight & deep bronze base
            const Lb = 3.5 * Rr, fh = Math.round(0.46 * Rr + 1);
            for (let y = fy - fh; y <= fy; y++) for (let x = Math.round(hx0 - Lb); x <= hx0; x++) {
              const c = y === fy - fh ? M[6] : y === fy - fh + 1 ? M[4] : y === fy ? M[1] : M[2];
              put(Ls, x, y, c);
            }
            // gleaming metallic eye stalks with bright diamond-glint tips
            const sw = Math.round(Math.sin(t * 2.4 + s.ph) * 0.6);
            put(Ls, hx0 + 1, fy - fh, M[4]); put(Ls, hx0 + 1, fy - fh - 1, M[5]); put(Ls, hx0 + 2 + sw, fy - fh - 2, M[6]);
            put(Ls, hx0 - 1, fy - fh - 1, M[3]); put(Ls, hx0 + sw, fy - fh - 2, M[5]);
            commitBox(g, Ls, AL.ink, hx0 - Lb - 3, fy - Rr * 2 - 4, hx0 + 4, fy + 2);
            // solid 24k mirror-polished bullion spiral shell with sharp dark reflection band & hot crescent
            const cx = Math.round(hx0 - 2.15 * Rr), cy = Math.round(fy - 1.25 * Rr);
            const turns = Rr > 4.8 ? 2.0 : 1.7, gw = 0.85 * turns / Rr;
            K.ell(Lsh, cx, cy, Rr, Rr * 0.95, (x, y, nx, ny) => {
              const rr = nx * nx + ny * ny;
              const refl = -nx * 0.55 - ny * 0.65;
              if (rr < 0.34) return refl > 0 ? M[5] : M[4]; // clean mirror-gold center face for crisp stamped digit
              const px0 = nx + 0.15, py0 = ny + 0.08, rp = Math.hypot(px0, py0), ang = Math.atan2(py0, px0);
              const sp = ((rp * turns - ang / TAU) % 1 + 1) % 1;
              if (rp > 0.52 && sp < gw) return M[0]; // engraved bullion spiral groove on outer ring
              // true chrome/gold S-curve: blazing specular top-left, dark bronze horizon reflection band, warm gold bounce bottom
              let k;
              if (refl > 0.65) k = 6;
              else if (refl > 0.3) k = 5;
              else if (refl > 0.02) k = 4;
              else if (refl > -0.25) k = 1; // crisp dark metallic reflection band
              else if (refl > -0.55) k = 2;
              else k = 3;
              if (rr > 0.78 && refl > 0.15) k = 6;
              return M[k];
            });
            commitBox(g, Lsh, AL.ink, cx - Rr - 2, cy - Rr - 2, cx + Rr + 2, cy + Rr + 2);
            digit(g, s.num, cx - 1, cy - 2, AL.ink);
            // sharp 4-point star glint flashing on the shell specular highlight!
            const gx = cx - Math.round(Rr * 0.48), gy = cy - Math.round(Rr * 0.48);
            const gPulse = Math.sin(t * 4.2 + s.k * 2.1 + lseed);
            if (gPulse > -0.15 || cheer || won || s.k === lead) {
              const rad = (cheer || won) ? 4 : (s.k === lead && gPulse > 0.35) ? 3 : 2;
              starGlint(g, gx, gy, rad, M[6], M[4]);
            }
            if (cheer) {
              for (let q = 0; q < 2; q++) line(g, Math.round(cx - Rr - 2), Math.round(cy - 1 + q * 3), Math.round(cx - Rr - 6), Math.round(cy - 1 + q * 3), M[6]);
            }
          }
          // twinkling 4-point star glints on vault ingots & prize trophy
          for (const gp of glintPts) {
            const v = Math.sin(t * 2.8 + gp.ph);
            if (v > 0.35) starGlint(g, gp.x, gp.y, v > 0.78 ? 3 : 2, G[6], G[4]);
          }
          // tap molten-gold spark shower
          for (let i = sparks.length - 1; i >= 0; i--) {
            const p = sparks[i], age = t - p.t0;
            if (age > 0.85) { sparks.splice(i, 1); continue; }
            const sx = p.x + p.vx * age, sy = p.y + p.vy * age + age * age * 9;
            if (age < 0.22) starGlint(g, sx, sy, 1, G[6], G[4]);
            else blendAt(g, sx, sy, G[4], 1 - age / 0.85);
          }
        };

        return (t) => {
          while (t >= race.end + 0.8) { for (const s of gSnails) s.lure = 0; race = race.next || eng.newRace(race.r + 1, race.end + 0.8); }
          for (const tp of g.input.taps()) {
            const ty = tp.y * n, k = Math.abs(gSnails[1].fy - 5 - ty) < Math.abs(gSnails[0].fy - 4 - ty) ? 1 : 0;
            const tau = t - race.t0;
            if (tau < race.tWin) { race.boost.push({ k, a: tau }); eng.simulate(race); }
            for (let i = 0; i < 12; i++) {
              const a = hash(i, ((t * 10) | 0) + 3, lseed) * TAU, spd = 6 + hash(i, 7, lseed) * 10;
              sparks.push({ x: tp.x * n, y: ty, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd - 5, t0: t });
            }
          }
          const drag = g.input.down && g.input.inside;
          if (drag) { const k = g.input.y * n > 36 ? 1 : 0; gSnails[k].lure = Math.min(8, gSnails[k].lure + 0.22); }
          if (t >= race.end) {
            const nxt = race.next || (race.next = eng.newRace(race.r + 1, race.end + 0.8));
            drawBullion(race, t); old.set(d); drawBullion(nxt, nxt.t0);
            const k = (t - race.end) / 0.8;
            for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (X.dith8(x, y) >= k) d[y * n + x] = old[y * n + x];
            return;
          }
          drawBullion(race, t);
          // gleaming dangling 24k gold bullion charm lure when dragging
          if (drag) {
            const mx = Math.round(g.input.x * n), my = Math.round(g.input.y * n);
            line(g, mx, Math.max(0, my - 7), mx, my - 2, G[4]);
            rect(g, mx - 2, my - 1, 5, 3, G[3]); rect(g, mx - 1, my - 1, 3, 1, G[6]);
            starGlint(g, mx - 1, my - 1, 2, G[6], G[4]);
          }
        };
      }

      // ================================================ LEGENDARY 3: BIOLUMINESCENT REEF
      if (leg && leg.id === 2) {
        const LR = leg.R, lseed = LR.int(1, 9999);
        const glowK = wpick(LR, [['Cyan & Coral', 38], ['Amber & Violet', 32], ['Aqua & Rose', 30]]);
        const reefK = wpick(LR, [['Kelp Forest', 38], ['Coral Arch', 32], ['Thermal Vents', 30]]);
        const curK = wpick(LR, [['Bubble Stream', 38], ['Plankton Drift', 32], ['Calm Abyss', 30]]);
        T(g, 'Glow', glowK); T(g, 'Reef', reefK); T(g, 'Current', curK);
        const GLOWS = {
          'Cyan & Coral': [ramp('#0c3852 #167698 #34b8dc #84ecff #e4ffff'), ramp('#541634 #9c2c58 #e45c80 #ff9cb4 #ffe4ec')],
          'Amber & Violet': [ramp('#542c0c #9e5c18 #e89c2c #ffd468 #fff6c8'), ramp('#2c1658 #5830a4 #945ce4 #c898ff #efe0ff')],
          'Aqua & Rose': [ramp('#0c4448 #188284 #38c4be #84f2e8 #e2fffa'), ramp('#58143e #9e286e #e056a2 #ff96cf #ffe2f2')],
        };
        const GL = GLOWS[glowK], ink = hx('#081020');
        const lHz = 22, bg = new Uint32Array(n * n), g0 = { n, d: bg };
        K.bands(g0, 0, lHz, ramp('#071226 #0a1a36 #0f2448 #15305a'));
        // reef silhouettes in the deep water
        const reefC = hx('#0c1e38'), reefRim = hx('#1c3c64');
        if (reefK === 'Coral Arch') {
          for (let y = 5; y < lHz; y++) for (let x = 6; x < n - 6; x++) {
            const d0 = Math.hypot(x - 25, (y - lHz) * 1.15);
            if (d0 < 17 && d0 > 10) bg[y * n + x] = d0 > 15 ? reefRim : reefC;
          }
        } else if (reefK === 'Thermal Vents') {
          for (const [vx, vh] of [[11, 13], [27, 16], [41, 11]]) {
            for (let y = lHz - vh; y < lHz; y++) {
              const w = 1.5 + (y - (lHz - vh)) * 0.35;
              for (let x = Math.round(vx - w); x <= Math.round(vx + w); x++) if (x >= 0 && x < n) bg[y * n + x] = y === lHz - vh ? GL[0][2] : reefC;
            }
          }
        } else {
          for (let k = 0; k < 7; k++) {
            const kx = 4 + k * 7, kh = 10 + (k % 3) * 4;
            for (let q = 0; q < kh; q++) {
              const x = Math.round(kx + Math.sin(q * 0.45 + k) * 1.6);
              put(g0, x, lHz - q, reefC); put(g0, x + 1, lHz - q, reefRim);
            }
          }
        }
        // dark abyssal seabed + glowing mineral pebbles + glowing pearl finish marker
        const sand = ramp('#0a1628 #10223a #18304e #224064');
        for (let y = lHz; y < n; y++) for (let x = 0; x < n; x++) {
          const v = hash(x >> 1, y >> 1, lseed);
          bg[y * n + x] = sand[v < 0.25 ? 0 : v > 0.8 ? 2 : 1];
        }
        // glowing finish line of bioluminescent polyps
        for (let y = lHz + 1; y < n - 1; y += 2) { put(g0, 39, y, GL[0][3]); blendAt(g0, 38, y, GL[0][1], 0.5); blendAt(g0, 40, y, GL[0][1], 0.5); }
        // radiant giant pearl inside open clam past the finish
        K.glow(g0, 44, 41, 7, GL[1][3], 3, 0.45);
        K.ell(g0, 44, 41, 3, 2.8, (x, y, nx, ny) => nx * nx + ny * ny < 0.25 ? GL[1][4] : GL[1][3]);

        const bSnails = [0, 1].map(k => ({
          k, gl: GL[k], fy: k === 0 ? 29 : 46, R: k === 0 ? 4.1 : 5.5,
          fin: 39, x0: k === 0 ? 14 : 10, sc: (39 - (k === 0 ? 14 : 10)) / 22,
          num: LR.int(1, 5), ph: LR.range(0, TAU), lure: 0,
        }));
        if (bSnails[0].num === bSnails[1].num) bSnails[1].num = (bSnails[0].num % 5) + 1;
        const eng = makeRaceEngine(bSnails, lseed, -LR.range(1, 9));
        let race = eng.init(), pulses = [];
        const bubbles = Array.from({ length: curK === 'Bubble Stream' ? 14 : 7 }, (_, k) => ({ x: LR.range(3, n - 3), y: LR.range(0, n), sp: LR.range(4, 9), ph: LR.range(0, TAU) }));
        const Ls = K.layer(n), Lsh = K.layer(n), old = new Uint32Array(n * n);
        const drawBio = (rc, t) => {
          const tau = t - rc.t0;
          d.set(bg);
          // rising bubbles & drifting plankton
          for (const b of bubbles) {
            const bx = cl(b.x + Math.sin(t * 2 + b.ph) * 1.5, 1, n - 2);
            const by = ((b.y - t * b.sp) % n + n) % n;
            blendAt(g, bx, by, curK === 'Plankton Drift' ? GL[0][3] : hx('#b8e4ff'), 0.65);
          }
          // sea-snails casting glowing light pools on the abyssal floor
          for (const s of bSnails) {
            const p = eng.posAt(rc, s.k, tau) + s.lure;
            const hx0 = cl(Math.round(s.x0 + p * s.sc), 12, n - 4), fy = s.fy, Rr = s.R;
            const cx = Math.round(hx0 - 2.1 * Rr), cy = Math.round(fy - 1.25 * Rr);
            // glowing plankton dust trail
            for (let x = Math.max(1, Math.round(s.x0 - 3 * Rr)); x < hx0 - 2 * Rr; x++) {
              const tw = 0.25 + 0.35 * hash(x, ((t * 4) | 0) + s.k, lseed);
              blendAt(g, x, fy, s.gl[2], tw);
              if (hash(x, 9, lseed) < 0.22) blendAt(g, x, fy - 1, s.gl[3], tw);
            }
            // glow pool under snail
            K.glow(g, cx + 2, fy, Rr * 1.8, s.gl[2], 3, 0.36);
            // translucent glowing body + tall lantern eye stalks
            const Lb = 3.5 * Rr, fh = Math.round(0.45 * Rr + 1), sw = Math.round(Math.sin(t * 2.2 + s.ph) * 0.6);
            for (let y = fy - fh; y <= fy; y++) for (let x = Math.round(hx0 - Lb); x <= hx0; x++) put(Ls, x, y, y === fy - fh ? s.gl[3] : y === fy ? s.gl[0] : s.gl[1]);
            put(Ls, hx0, fy - fh - 1, s.gl[2]); put(Ls, hx0 + 1, fy - fh - 2, s.gl[3]); put(Ls, hx0 + 1 + sw, fy - fh - 3, s.gl[4]);
            put(Ls, hx0 - 2, fy - fh - 1, s.gl[2]); put(Ls, hx0 - 1, fy - fh - 2, s.gl[3]); put(Ls, hx0 - 1 + sw, fy - fh - 3, s.gl[4]);
            commitBox(g, Ls, ink, hx0 - Lb - 3, fy - Rr * 2 - 4, hx0 + 4, fy + 2);
            // luminous spiral shell
            K.ell(Lsh, cx, cy, Rr, Rr * 0.94, (x, y, nx, ny) => {
              const rr = Math.hypot(nx, ny), a = Math.atan2(ny, nx);
              const sp = ((rr * 2 - a / TAU) % 1 + 1) % 1;
              if (sp < 0.22) return s.gl[4];
              return rr > 0.78 ? s.gl[1] : ny < 0 ? s.gl[3] : s.gl[2];
            });
            commitBox(g, Lsh, ink, cx - Rr - 2, cy - Rr - 2, cx + Rr + 2, cy + Rr + 2);
            digit(g, s.num, cx - 1, cy - 2, ink);
          }
          // tap bioluminescent shockwave rings
          for (let i = pulses.length - 1; i >= 0; i--) {
            const p = pulses[i], age = t - p.t0;
            if (age > 0.9) { pulses.splice(i, 1); continue; }
            ringAt(g, p.x, p.y, 1.5 + age * 12, p.c, (1 - age / 0.9) * 0.8);
          }
        };
        return (t) => {
          while (t >= race.end + 0.8) { for (const s of bSnails) s.lure = 0; race = race.next || eng.newRace(race.r + 1, race.end + 0.8); }
          for (const tp of g.input.taps()) {
            const ty = tp.y * n, k = Math.abs(bSnails[1].fy - 5 - ty) < Math.abs(bSnails[0].fy - 4 - ty) ? 1 : 0;
            const tau = t - race.t0;
            if (tau < race.tWin) { race.boost.push({ k, a: tau }); eng.simulate(race); }
            pulses.push({ x: tp.x * n, y: ty, t0: t, c: bSnails[k].gl[4] });
          }
          const drag = g.input.down && g.input.inside;
          if (drag) { const k = g.input.y * n > 36 ? 1 : 0; bSnails[k].lure = Math.min(8, bSnails[k].lure + 0.22); }
          if (t >= race.end) {
            const nxt = race.next || (race.next = eng.newRace(race.r + 1, race.end + 0.8));
            drawBio(race, t); old.set(d); drawBio(nxt, nxt.t0);
            const k = (t - race.end) / 0.8;
            for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (X.dith8(x, y) >= k) d[y * n + x] = old[y * n + x];
            return;
          }
          drawBio(race, t);
          if (drag) {
            const mx = g.input.x * n, my = g.input.y * n;
            K.glow(g, mx, my, 8, GL[0][3], 3, 0.45);
            K.ell(g, mx, my, 2.2, 1.8, () => GL[0][4]);
            put(g, Math.round(mx - 1), Math.round(my + 2), GL[0][3]); put(g, Math.round(mx + 1), Math.round(my + 3), GL[0][2]);
          }
        };
      }

      // ================================================ STANDARD SNAIL RACE
      const rf = rareOf(g, 'Snail Race', 'Golden Trophy', 'Ladybug Cheerleader');
      T(g, 'Rare Find', rf.label);
      const E = extraOf(g, 'Snail Race');
      const trackAccK = wpickH(E, g, 'None', [['None', 24], ['Bunting Line', 20], ['Mossy Pebbles', 20], ['Clover Edge', 18], ['Mini Pylons', 18]]);
      const shellMarkK = wpickH(E, g, 'Plain', [['Plain', 24], ['Racing Stripe', 22], ['Star Dot', 20], ['Gold Rim', 18], ['Checkered Cap', 16]]);
      const gr = under(GROUNDS[groundK], C), body = under(BODY, C), leafC = under(LEAF, C), berry = under(BERRY, C), peachC = under(PEACH, C);
      const snails = [];
      for (let k = 0; k < count; k++) {
        const sk = stdSnails[k].sk, S = SHELLS[sk];
        snails.push({ k, sk, sh: under(S.c, C), band: S.band ? under([hx(S.band)], C)[0] : 0, paint: hx(S.paint), pBack: hx(S.back), num: g.home ? [2, 1][k] : nums[k], ph: stdSnails[k].ph, fy: lanes[k][0], R: lanes[k][1], wins: 0, lure: 0 });
      }
      snails.forEach((s, i) => { s.ceil = i ? snails[i - 1].fy + 4 : -99; });
      T(g, 'Track', groundK); T(g, 'Light', lightK); T(g, 'Prize', prizeK); T(g, 'Shells', snails[0].sk + ' & ' + snails[1].sk);
      T(g, 'Track Accent', trackAccK); T(g, 'Shell Accent', shellMarkK);

      const FXb = g.home ? 41 : R.int(39, 42), vpx = FXb - (g.home ? 8 : R.int(5, 11)), chalkX = y => vpx + (FXb - vpx) * (y - vy) / (49 - vy);
      const SX = g.home ? 19 : R.int(17, 20), startX = y => SX + 14 - 14 * (y - vy) / (49 - vy);
      for (const s of snails) { s.fin = chalkX(s.fy); s.x0 = startX(s.fy); s.sc = (s.fin - s.x0) / 22; }

      // --- precomputed static background
      const bg = new Uint32Array(n * n), g0 = { n, d: bg };
      const skyH = groundK === 'Brick Wall' ? hz - 4 : R.int(5, 9);
      K.bands(g0, 0, hz, C.sky);
      const sunX = ls < 0 ? R.range(2, 12) : R.range(n - 12, n - 2);
      K.glow(g0, sunX, 2, 22, C.sun, 4, 0.5);
      const soft = (cx, cy, r, c) => K.ell(g0, cx, cy, r, r, (x, y, nx, ny) => { const i = y * n + x, q = nx * nx + ny * ny; return q > 0.6 ? mix(bg[i], c, 0.5) : c; });
      const fog = c => mix(c, C.haze, 0.26);

      if (groundK === 'Brick Wall') {
        // open sunlit sky + distant treetops behind the top of the garden wall!
        for (let x = -3; x < n + 6; x += R.int(7, 11)) {
          const r = R.range(4, 7), cy = hz - R.range(1, 5);
          soft(x, cy, r, fog(C.leaf[1]));
          soft(x - ls, cy - 1, r * 0.55, fog(C.leaf[2]));
        }
      } else {
        for (let tier = 0; tier < 2; tier++) {
          for (let x = -4; x < n + 6; x += R.int(5, 8)) {
            const r = R.range(5, 8) - tier, cy = skyH + 4 + tier * 6 + R.range(-2, 2);
            const lit = (x - sunX) * ls < 0 ? 0 : 1;
            soft(x, cy, r, fog(mix(C.leaf[tier + lit], C.haze, tier ? 0 : 0.2)));
            soft(x - ls * 1.5, cy - 1.5, r * 0.55, fog(C.leaf[tier + 1 + lit]));
          }
        }
        for (let y = skyH + 10; y < hz; y++) for (let x = 0; x < n; x++) if (y > skyH + 13 || hash(x >> 1, y, seed) < 0.5) bg[y * n + x] = mix(bg[y * n + x], fog(C.leaf[0]), 0.55);
        // watering can or terracotta flowerpots in the blur
        const prop = g.home ? 'can' : R.pick(['can', 'pots', 'none']);
        if (prop === 'can') {
          const canC = fog(mix(hx(R.pick(['#3e6272', '#56724a', '#6e727c'])), C.key, 0.1)), canL = mix(canC, C.key, 0.3), canD = mix(canC, C.amb, 0.3);
          const cx = g.home ? 12 : R.pick([R.range(8, 16), R.range(30, 40)]), top = hz - 13, w = 6;
          for (let y = top; y < hz; y++) {
            const wy = w * (0.82 + 0.18 * (y - top) / (hz - top));
            for (let x = Math.round(cx - wy); x <= Math.round(cx + wy); x++) {
              if (x < 0 || x >= n) continue;
              const u = (x + 0.5 - cx) / wy, c = y === top + 1 || y === hz - 2 ? canL : u * ls < -0.35 ? canL : u * ls > 0.5 ? canD : canC;
              bg[y * n + x] = (Math.abs(u) > 0.88 || y === top) ? mix(bg[y * n + x], c, 0.55) : c;
            }
          }
          for (let i = 0; i < 12; i++) { const x = Math.round(cx + w + i * 0.9), y = Math.round(hz - 4 - i * 0.75); if (x < n) { put(g0, x, y, mix(bg[y * n + x], canC, 0.75)); put(g0, x, y + 1, mix(bg[(y + 1) * n + x], canD, 0.6)); } }
          soft(cx + w + 11, hz - 13, 1.6, canL);
          for (let a = 0; a <= Math.PI; a += 0.12) { const x = Math.round(cx - Math.cos(a) * (w - 1)), y = Math.round(top - Math.sin(a) * 4); put(g0, x, y, mix(bg[y * n + x], canD, 0.7)); }
        } else if (prop === 'pots') {
          const potC = fog(hx('#b25c3c')), potL = mix(potC, C.key, 0.3);
          for (const [px, pw, ph] of [[11, 5, 8], [19, 4, 6]]) {
            for (let y = hz - ph; y < hz; y++) for (let x = px - pw; x <= px + pw; x++) if (x >= 0 && x < n) bg[y * n + x] = y < hz - ph + 2 ? potL : potC;
          }
        }
        const bed = BEDS[bedK];
        for (let k = 0; k < 9; k++) { const x = R.range(0, n), y = R.range(skyH + 1, hz - 4), r = R.range(1.8, 3.2); soft(x, y, r, fog(bed[1])); soft(x - ls * 0.6, y - 0.6, r * 0.45, fog(bed[2])); }
      }
      // glowing string of garden fairy lights on Lantern Dusk!
      if (lightK === 'Lantern Dusk') {
        for (let k = 0; k < 6; k++) {
          const lx = 4 + k * 8.4, ly = 6 + Math.sin(k * 0.9) * 3;
          K.glow(g0, lx, ly, 5.5, hx('#ffc460'), 3, 0.5);
          put(g0, Math.round(lx), Math.round(ly), hx('#fff4cc'));
        }
      }

      // ground tracks
      const pud = [];
      for (let k = 0; k < C.pud; k++) pud.push({ x: R.range(0, n), y: R.range(hz + 3, n - 2), rx: R.range(3, 7), ry: R.range(0.8, 1.6) });
      for (let y = hz; y < n; y++) {
        const dz = y - vy, Z = 34 / dz, fr = cl((Z - 1) / 4.7, 0, 1);
        for (let x = 0; x < n; x++) {
          const Gx = (x + 0.5 - vpx) * Z / 8;
          let k = 3, seam = false;
          if (groundK === 'Garden Path') {
            const row = Math.floor(Z / 0.85), off = row * 0.7, col = Math.floor((Gx + off) / 1.7), colR = Math.floor(((x + 1.5 - vpx) * Z / 8 + off) / 1.7);
            seam = Math.floor((34 / (dz + 1)) / 0.85) !== row || col !== colR;
            const tone = hash(col, row, seed);
            k = tone < 0.3 ? 2 : tone > 0.8 ? 4 : 3;
          } else if (groundK === 'Mossy Board') {
            const row = Math.floor(Z / 1.1);
            seam = Math.floor((34 / (dz + 1)) / 1.1) !== row;
            const sub = Math.floor((Z / 1.1 - row) * 4), gr2 = hash(Math.floor(Gx / (2 + sub)), row * 5 + sub, seed);
            k = gr2 < 0.25 ? 2 : gr2 > 0.85 ? 4 : 3;
          } else if (groundK === 'Brick Wall') {
            const row = Math.floor(Z / 0.95), off = (row & 1) * 0.9, col = Math.floor((Gx + off) / 1.8), colR = Math.floor(((x + 1.5 - vpx) * Z / 8 + off) / 1.8);
            seam = Math.floor((34 / (dz + 1)) / 0.95) !== row || col !== colR;
            k = hash(col, row, seed) < 0.35 ? 2 : 3;
          } else if (groundK === 'Stepping Stones') {
            const sx = (Gx + 3) % 2.4 - 1.2, sz = (Z % 1.6) - 0.8;
            const inStone = sx * sx / 0.9 + sz * sz / 0.38 < 1;
            k = inStone ? (hash(Math.floor(Gx / 2.4), Math.floor(Z / 1.6), seed) < 0.4 ? 4 : 5) : (hash(x, y, seed) < 0.3 ? 0 : 1);
          } else {
            const ring = Math.floor(Z / 1.4);
            seam = Math.floor((34 / (dz + 1)) / 1.4) !== ring && ring > 0 && hash(x >> 2, ring, seed) < 0.6;
            k = 3;
          }
          const rf = fr * 3, rk = Math.floor(rf) + (X.dith4(x, y) < rf - Math.floor(rf) ? 1 : 0);
          let c = gr[cl(k - (y > n - 10 ? 1 : 0), 0, 5)];
          if (seam && Z < 3.2) c = groundK === 'Mossy Board' ? mix(C.leaf[1], gr[1], 0.4) : mix(mix(gr[1], C.amb, 0.15), gr[k], fr * 0.7);
          c = mix(c, C.refl, [0.1, 0.18, 0.26, 0.34][cl(rk, 0, 3)]);
          bg[y * n + x] = c;
        }
      }
      if (groundK === 'Terracotta Saucer') for (let y = hz - 3; y < hz + 1; y++) for (let x = 0; x < n; x++) bg[y * n + x] = y === hz - 3 ? gr[5] : y === hz - 2 ? gr[4] : y === hz ? gr[1] : gr[3];
      else if (groundK === 'Brick Wall') for (let x = 0; x < n; x++) { bg[hz * n + x] = gr[4]; bg[(hz + 1) * n + x] = gr[3]; }
      else for (let x = 0; x < n; x++) bg[hz * n + x] = mix(bg[hz * n + x], C.leaf[0], 0.6);
      for (const p of pud) K.ell(g0, p.x, p.y, p.rx, p.ry, (x, y, nx, ny) => mix(bg[y * n + x], ny < -0.3 ? mix(C.refl, C.key, 0.3) : C.refl, ny < -0.3 ? 0.6 : 0.4));
      for (let y = hz + 1; y < n; y++) {
        const cx = chalkX(y), w = y > hz + 12 ? 2 : 1;
        for (let q = 0; q < w; q++) { const x = Math.round(cx) + q; if (x >= 0 && x < n && hash(x, y >> 1, seed + 5) < 0.85) bg[y * n + x] = mix(bg[y * n + x], hx('#f4f2ea'), 0.8); }
      }
      const dew = [];
      for (let k = 0; k < 7; k++) { const y = R.int(hz + 12, n - 3); dew.push({ x: R.int(1, n - 3), y, big: true }); }
      for (const w of dew) {
        const i = w.y * n + w.x;
        bg[i] = mix(bg[i], C.refl, 0.6); bg[i + 1] = mix(bg[i + 1], C.refl, 0.4); bg[i + n] = mix(bg[i + n], C.refl, 0.25); bg[i + n + 1] = mix(bg[i + n + 1], C.ink, 0.3);
      }

      // prize past the line: Strawberry, Curly Lettuce, Ripe Peach, or Mushroom
      const prize = { x: Math.min(n - 6, Math.round(chalkX(lanes[count - 1][0] - 4) + 5)), y: lanes[count - 1][0] - 3 };
      {
        const Lp = K.layer(n), { x: px, y: py } = prize;
        if (prizeK === 'Strawberry') {
          const hw = [2.5, 3.2, 3.4, 3.2, 2.8, 2.1, 1.3, 0.6];
          for (let r = 0; r < hw.length; r++) for (let x = Math.round(px - hw[r]); x <= Math.round(px + hw[r] - 0.4); x++) {
            const u = (x + 0.5 - px) / hw[r], lit = -u * ls * 0.6 - (r < 3 ? 0.3 : -0.1) * (1 - r / 8);
            let c = lit > 0.35 ? berry[3] : lit > -0.2 ? berry[2] : berry[1];
            if (r > 0 && (x * 2 + r * 3) % 5 === 0 && Math.abs(u) < 0.85) c = lit > 0 ? mix(hx('#f6dc7a'), C.key, 0.2) : hx('#c89048');
            put(Lp, x, py - 8 + r, c);
          }
          put(Lp, Math.round(px - ls * 1.6), py - 7, berry[4]); put(Lp, Math.round(px - ls * 2), py - 6, mix(berry[4], berry[3], 0.5));
          for (const [q, r] of [[-3, 0], [-2, -1], [-1, 0], [0, -1], [1, 0], [2, -1], [3, 0], [0, -2], [0, -3]]) put(Lp, px + q, py - 9 + r, q === 0 && r < -1 ? leafC[2] : r < 0 ? leafC[3] : leafC[1]);
        } else if (prizeK === 'Ripe Peach') {
          K.ell(Lp, px, py - 4, 3.8, 3.7, (x, y, nx, ny) => {
            const lit = -nx * ls * 0.55 - ny * 0.5;
            if (Math.abs(nx - 0.15) < 0.14 && ny > -0.5) return peachC[0];
            return lit > 0.4 ? peachC[4] : lit > 0.05 ? peachC[3] : lit > -0.35 ? peachC[2] : peachC[1];
          });
          put(Lp, px, py - 8, leafC[1]); put(Lp, px + 1, py - 9, leafC[3]); put(Lp, px + 2, py - 9, leafC[4]);
        } else if (prizeK === 'Mushroom') {
          // cream stem + plump red spotted cap
          rect(Lp, px - 1, py - 4, 3, 4, hx('#ede2cc')); put(Lp, px + 1, py - 4, hx('#c8b89c'));
          K.ell(Lp, px, py - 5, 4.2, 3.1, (x, y, nx, ny) => {
            if (ny > 0.2) return 0;
            if ((Math.hypot(nx - 0.4, ny + 0.3) < 0.25) || (Math.hypot(nx + 0.45, ny + 0.15) < 0.24) || (Math.hypot(nx, ny + 0.65) < 0.22)) return hx('#fff6e4');
            return -nx * ls * 0.4 - ny * 0.5 > 0.2 ? berry[3] : berry[2];
          });
        } else {
          const H = 11, lean = -ls * 1.5;
          for (let r = 0; r <= H; r++) {
            const tq = r / H, mid = px + lean * tq * tq, hw = 0.8 + 3.6 * Math.pow(Math.sin(Math.PI * Math.min(1, tq * 0.92 + 0.04)), 0.75);
            for (let x = Math.floor(mid - hw - 1); x <= Math.ceil(mid + hw + 1); x++) {
              const dx = x + 0.5 - mid, side = dx * ls < 0 ? 1 : 0;
              const frill = r > 1 ? 1.15 * Math.sin(r * 2.9 + (dx > 0 ? 1.7 : 0)) : 0;
              const e = hw + frill - Math.abs(dx);
              if (e < 0 || (r === H && Math.abs(dx) > 1.2)) continue;
              let c = side ? leafC[3] : leafC[2];
              if (e < 1.2 && r > 1) c = side ? leafC[4] : leafC[3];
              else if (Math.abs(dx) < 2 && !side && r > 2) c = leafC[1];
              if (Math.abs(dx) < (r < 4 ? 1.1 : 0.6)) c = mix(leafC[4], hx('#f2f4d6'), r < 4 ? 0.7 : 0.5);
              put(Lp, x, py - r, c);
            }
          }
        }
        for (let x = px - 4; x <= px + 4; x++) put(g0, x, py, mix(bg[py * n + cl(x, 0, n - 1)], C.ink, 0.35));
        K.commit(g0, Lp, C.ink);
      }
      // Extra shown-only Track Accent baked into bg
      if (trackAccK === 'Bunting Line') {
        const bCols = [hx('#f04e42'), hx('#f8cc38'), hx('#3c8ce0'), hx('#fff4e4')];
        for (let x = 2; x < n - 2; x++) {
          const by = Math.round(5 + Math.sin((x / n) * Math.PI) * 4);
          put(g0, x, by, C.ink);
          if (x % 5 === 2) { const fc = bCols[(x / 5 | 0) & 3]; put(g0, x, by + 1, fc); put(g0, x + 1, by + 1, fc); put(g0, x, by + 2, fc); }
        }
      } else if (trackAccK === 'Mossy Pebbles') {
        for (const [px0, py0] of [[6, hz + 2], [15, hz + 3], [27, hz + 2], [44, n - 4]]) {
          K.ell(g0, px0, py0, 2.5, 1.4, (x, y, nx, ny) => ny < 0 ? hx('#9a9690') : hx('#5e5a56'));
          put(g0, px0 - 1, py0 - 1, leafC[3]);
        }
      } else if (trackAccK === 'Clover Edge') {
        for (let x = 3; x < n - 3; x += 6) {
          put(g0, x, hz, leafC[2]); put(g0, x + 1, hz - 1, leafC[3]); put(g0, x - 1, hz - 1, leafC[3]);
          if (x % 12 === 3) put(g0, x, hz - 2, hx('#fff2f6'));
        }
      } else if (trackAccK === 'Mini Pylons') {
        for (const py0 of [hz + 5, n - 5]) {
          const px0 = Math.round(chalkX(py0) - 3);
          put(g0, px0, py0 - 2, hx('#f46628')); put(g0, px0, py0 - 1, hx('#fff6ee')); put(g0, px0 - 1, py0, hx('#f46628')); put(g0, px0, py0, hx('#f46628')); put(g0, px0 + 1, py0, hx('#f46628'));
        }
      }

      const eng = makeRaceEngine(snails, seed, g.home ? 0 : -R.range(0, 12));
      const FADE = 0.8;
      let race = eng.init(), cheerFx = [], tapSeq = 0;
      const Ls = K.layer(n), Lsh = K.layer(n), white = mix(C.key, hx('#fffef8'), 0.7);

      function drawSnail(s, hx0, fy, tt, moving, ext, lead, up) {
        const Rr = s.R, Lb = 3.8 * Rr, fh = 0.42 * Rr + 0.6;
        const hcx = hx0 - 0.8 * Rr, hcy = fy - 0.62 * Rr - up, hrx = 0.95 * Rr, hry = 0.78 * Rr + up * 0.5;
        const inBody = (x, y) => {
          const u = hx0 - x - 0.5, v = fy - y;
          if (u < -0.5 || u > Lb || v < 0) return false;
          const th = u < 2.9 * Rr ? fh : fh * (1 - (u - 2.9 * Rr) / (Lb - 2.9 * Rr)) + 0.5;
          if (v < th && u > 0.25 * Rr) return true;
          if (u > 0.8 * Rr && u < 1.9 * Rr && v < fh + (1.9 * Rr - u) / (1.1 * Rr) * (hry + 0.6 * Rr - fh)) return true;
          const ex = (x + 0.5 - hcx) / hrx, ey = (y + 0.5 - hcy) / hry;
          return ex * ex + ey * ey <= 1;
        };
        const x0 = Math.floor(hx0 - Lb - 1), x1 = Math.ceil(hx0 + 1), y0 = Math.floor(fy - 2 * Rr - up);
        const rip = moving ? tt * 5 : 0;
        for (let y = y0; y <= fy; y++) for (let x = x0; x <= x1; x++) {
          if (!inBody(x, y)) continue;
          const u = hx0 - x, v = fy - y, top = !inBody(x, y - 1), front = !inBody(x + 1, y);
          let c = v === 0 ? body[1] : body[2];
          if (v > 1 && !inBody(x, y - 2)) c = body[3];
          if (top) c = body[4];
          else if (front && v > 0) c = body[3];
          if (v === 0 && moving && Math.floor((u + rip) / 2) % 3 === 0) c = body[0];
          put(Ls, x, y, c);
        }
        for (const uq of [0.55, 3.2]) { const x = Math.round(hx0 - uq * Rr); let y = fy; while (y > y0 && inBody(x, y - 1)) y--; put(Ls, x, y, mix(body[4], C.key, 0.6)); }
        const sh = s.sh, cx = hx0 - 2.25 * Rr, cy = fy - 0.4 * Rr - 0.95 * Rr - up * 0.5, turns = Rr > 4.8 ? 2.1 : 1.8, gw = 0.95 * turns / Rr;
        K.ell(Lsh, cx, cy, Rr, Rr * 0.95, (x, y, nx, ny) => {
          const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), lit = nx * ls * 0.55 - ny * 0.6 + nz * 0.5;
          const px = nx + 0.18, py = ny + 0.08, rr = Math.hypot(px, py), a = Math.atan2(py, px);
          const sp = ((rr * turns - a / TAU) % 1 + 1) % 1;
          let k = lit > 0.85 ? 4 : lit > 0.5 ? 3 : lit > 0.1 ? 2 : 1;
          const edge = nx * nx + ny * ny > 0.72;
          if (edge && lit < 0.2) k = 0;
          if (edge && nx * ls > 0.35 && ny < 0.5) k = lead ? 4 : 3;
          if (lead && k >= 2 && k < 4 && lit > 0.3) k++;
          if (rr > 0.12 && sp < gw) return sh[Math.max(0, Math.min(k, 2) - 2)];
          if (rr > 0.12 && sp < gw + 0.14) k = Math.min(4, k + 1);
          if (s.band && sp > 0.55 && sp < 0.55 + gw && rr > 0.3) return mix(s.band, sh[k], 0.25);
          return sh[k];
        });
        const gx = Math.round(cx + ls * Rr * 0.45), gy = Math.round(cy - Rr * 0.55);
        put(Lsh, gx, gy, lead ? white : mix(sh[4], C.key, 0.35)); put(Lsh, gx - ls, gy, lead ? mix(white, sh[4], 0.3) : sh[4]);
        if (lead) put(Lsh, gx, gy + 1, mix(white, sh[4], 0.4));
        const sl = Math.max(0, 1.45 * Rr * ext), headTop = hcy - hry, big = Rr > 4.4;
        for (const [uq, ph, c] of [[1.0, 1.4, body[3]], [0.5, 0, body[4]]]) {
          const bx = hx0 - uq * Rr, a0 = 0.3 + 0.3 * Math.sin(tt * (moving ? 1.3 : 2.1) + s.ph + ph);
          let x = bx, y = headTop + 1.2, a = a0;
          for (let i = 0; i < sl; i += 0.5) { a += 0.025; const ny = y - Math.cos(a) * 0.5; if (Math.round(ny) < s.ceil) break; x += Math.sin(a) * 0.5; y = ny; put(Ls, Math.round(x), Math.round(y), c); }
          if (sl > 1) { const ex = Math.round(x), ey = Math.round(y), cb = body[0]; put(Ls, ex, ey, cb); if (big) { put(Ls, ex + 1, ey, cb); put(Ls, ex + 1, ey - 1, mix(cb, body[4], 0.5)); put(Ls, ex, ey - 1, cb); } }
        }
        const ty0 = Math.round(fy - 0.4 * Rr);
        put(Ls, Math.round(hx0) + 1, ty0, body[3]); if (big) put(Ls, Math.round(hx0) + 2, ty0 + 1, body[2]);
        commitBox(g, Ls, C.ink, x0 - 1, y0 - 2 * Rr - 3, x1 + 4, fy + 1);
        commitBox(g, Lsh, C.ink, cx - Rr - 2, cy - Rr - 2, cx + Rr + 2, cy + Rr + 2);
        return { cx, cy, gx, gy };
      }

      function scene(rc, t, drag, mxScreen, myScreen) {
        const tau = t - rc.t0;
        d.set(bg);
        // After Rain gentle raindrop ripples
        if (lightK === 'After Rain') {
          for (let k = 0; k < 3; k++) {
            const age = ((t * 1.1 + k * 0.37) % 1);
            const rx = Math.round(hash(k, Math.floor(t * 1.1 + k * 0.37), seed + 9) * (n - 8) + 4);
            const ry = Math.round(hz + 4 + hash(k + 5, Math.floor(t * 1.1 + k * 0.37), seed + 9) * (n - hz - 8));
            if (age < 0.7) blendAt(g, rx + Math.round(age * 3), ry, C.refl, 0.55);
            if (age < 0.7) blendAt(g, rx - Math.round(age * 3), ry, C.refl, 0.55);
          }
        }
        // tiny toothpick checkered race flag stuck in the chalk line
        const fx = Math.round(chalkX(hz + 4)), fyFlag = hz + 4;
        line(g, fx, fyFlag - 6, fx, fyFlag, hx('#d6c49a'));
        for (let r = 0; r < 3; r++) for (let q = 0; q < 4; q++) {
          const wy = Math.round(Math.sin(t * 5 + q) * 0.5);
          put(g, fx + 1 + q, fyFlag - 6 + r + wy, ((r + q) & 1) ? hx('#f6f4ec') : C.ink);
        }
        for (let i = 0; i < dew.length; i++) {
          const w = dew[i], on = hash(i, Math.floor(t * 1.2 + i * 0.37), seed) < 0.12;
          if (on) { put(g, w.x, w.y, white); if (w.big) { put(g, w.x - 1, w.y, mix(d[w.y * n + w.x - 1], white, 0.5)); put(g, w.x, w.y - 1, mix(d[(w.y - 1) * n + w.x], white, 0.5)); } }
        }
        let lead = 0, best = -1;
        for (const s of snails) { const p = tau >= rc.tWin ? (s.k === rc.winner ? 1e9 : 0) : eng.posAt(rc, s.k, tau) + s.lure; if (p > best) { best = p; lead = s.k; } }
        const marks = [];
        for (const s of snails) {
          const k = s.k, p = eng.posAt(rc, k, tau) + s.lure, p2 = eng.posAt(rc, k, tau + eng.DT) + s.lure, moving = p2 > p + 0.01 || drag;
          const hx0 = cl(Math.round(s.x0 + p * s.sc), 12, n - 3), fy = s.fy, Rr = s.R;
          const tail = Math.round(hx0 - 3.8 * Rr), a = Math.max(0, Math.round(s.x0 - 3.8 * Rr)), wide = Rr > 5, sheen = mix(C.refl, C.key, 0.35);
          for (let x = a; x < Math.min(n, tail + 2); x++) {
            for (const [yy, m] of wide ? [[fy, 0.6], [fy + 1, 0.35]] : [[fy, 0.55]]) { if (yy < n) d[yy * n + x] = mix(d[yy * n + x], sheen, m); }
          }
          for (let j = 0; j < 2; j++) {
            const len = tail - a; if (len < 4) break;
            const gxp = Math.round(tail - ((t * 2.2 + j * len * 0.5 + k * 5) % len));
            for (let q = 0; q < (wide ? 3 : 2); q++) if (gxp - q >= 0 && gxp - q < n) d[fy * n + gxp - q] = q === 0 ? white : mix(white, C.refl, 0.5);
          }
          for (let x = Math.max(0, tail + 2); x <= Math.min(n - 1, hx0); x++) if (fy + 1 < n) d[(fy + 1) * n + x] = mix(d[(fy + 1) * n + x], wide ? sheen : C.ink, wide ? 0.25 : 0.35);
          const cheer = rc.boost.some(b => b.k === k && tau >= b.a && tau < b.a + 3);
          const won = rc.winner === k && tau >= rc.tWin && tau < rc.tWin + 5;
          const ext = tau < 0.6 ? tau / 0.6 : cheer ? 1.5 : won ? 1.2 + 0.25 * Math.sin(t * 8) : moving ? 1 : 1.1;
          const m = drawSnail(s, hx0, fy, t, moving, ext, k === lead, cheer || won ? 1 : 0);
          m.s = s; marks.push(m);
          if (cheer) {
            // crisp turbo speed lines behind cheered snail
            for (let q = 0; q < 2; q++) line(g, Math.round(m.cx - Rr - 3), Math.round(m.cy - 2 + q * 3), Math.round(m.cx - Rr - 6), Math.round(m.cy - 2 + q * 3), white);
          }
          if (won) for (let j = 0; j < 3; j++) {
            const v = ((tau - rc.tWin) * 1.2 + j / 3) % 1, an = j * 2.1 + Math.floor((tau - rc.tWin) * 1.2 + j / 3) * 1.3;
            const sx = Math.round(m.cx + Math.cos(an) * (Rr + 2 + v * 4)), sy = Math.round(m.cy + Math.sin(an) * (Rr + 1 + v * 3)), c = mix(hx('#ffe080'), hx('#fffef8'), 1 - v);
            put(g, sx, sy, c); if (v < 0.6) { put(g, sx - 1, sy, c); put(g, sx + 1, sy, c); put(g, sx, sy - 1, c); put(g, sx, sy + 1, c); }
          }
        }
        const lm = marks[lead], fl = (t * 0.8 + seed) % 1;
        if (fl < 0.35) { const r = fl < 0.12 || fl > 0.24 ? 1 : 2; for (let q = 1; q <= r; q++) for (const [ax, ay] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = lm.gx + ax * q, y = lm.gy + ay * q; if (x >= 0 && x < n && y >= 0 && y < n) d[y * n + x] = mix(d[y * n + x], white, q === 1 ? 0.8 : 0.5); } }
        if (dir < 0) for (let y = 0; y < n; y++) d.subarray(y * n, y * n + n).reverse();
        for (const m of marks) {
          const x = dir < 0 ? n - 1 - Math.round(m.cx) - 1 : Math.round(m.cx) - 1;
          const cyi = Math.round(m.cy);
          if (shellMarkK === 'Racing Stripe') {
            for (let dx = -2; dx <= 2; dx++) put(g, x + 1 + dx, cyi - 4, dx & 1 ? hx('#ffffff') : hx('#e84438'));
          } else if (shellMarkK === 'Star Dot') {
            put(g, x + 1, cyi - 4, hx('#ffe668')); put(g, x, cyi - 4, hx('#f4b424')); put(g, x + 2, cyi - 4, hx('#f4b424'));
          } else if (shellMarkK === 'Gold Rim') {
            put(g, x - 1, cyi - 3, hx('#f4c430')); put(g, x + 3, cyi - 3, hx('#f4c430')); put(g, x + 1, cyi - 5, hx('#fff498'));
          } else if (shellMarkK === 'Checkered Cap') {
            for (let dx = -1; dx <= 2; dx++) put(g, x + dx, cyi - 4, (dx & 1) ? hx('#ffffff') : C.ink);
          }
          digit(g, m.s.num, x, cyi - 2, m.s.paint, m.s.pBack);
        }
        // Sub-legendary Rare Find overlays for Snail Race
        if (rf.tier === 1) {
          // Rare · Golden Trophy gleaming beside the finish flag!
          const tx0 = dir < 0 ? 7 : n - 7, ty0 = hz + 1;
          const g0c = hx('#b47a14'), g1c = hx('#f2c028'), g2c = hx('#fff498'), wh = hx('#ffffff');
          rect(g, tx0 - 2, ty0 - 5, 5, 3, g1c); put(g, tx0 - 1, ty0 - 5, g2c); put(g, tx0, ty0 - 5, wh);
          put(g, tx0 - 3, ty0 - 4, g1c); put(g, tx0 + 3, ty0 - 4, g0c); // cup handles
          put(g, tx0, ty0 - 2, g0c); rect(g, tx0 - 1, ty0 - 1, 3, 1, g1c); rect(g, tx0 - 2, ty0, 5, 1, g0c);
          if (Math.sin(t * 6.5) > 0.25) { put(g, tx0 - 2, ty0 - 7, wh); put(g, tx0 + 2, ty0 - 6, g2c); }
        } else if (rf.tier === 2) {
          // Secret · Ladybug Cheerleader bobbing & flapping beside the track edge!
          const lx0 = dir < 0 ? 8 : n - 8, ly0 = hz + 3;
          const hop = Math.sin(t * 6) > 0.45 ? -1 : 0;
          const red = hx('#e4282c'), hi = hx('#ff766e'), blk = hx('#16141c');
          rect(g, lx0 - 2, ly0 - 2 + hop, 5, 3, red); put(g, lx0 - 1, ly0 - 2 + hop, hi);
          put(g, lx0, ly0 - 2 + hop, blk); put(g, lx0 - 1, ly0 - 1 + hop, blk); put(g, lx0 + 1, ly0 - 1 + hop, blk); // spots
          put(g, lx0 - 3, ly0 - 1 + hop, blk); put(g, lx0 - 3, ly0 - 2 + hop, blk); // head
          if (hop < 0) { put(g, lx0 - 1, ly0 - 4 + hop, hx('#fff6ee')); put(g, lx0 + 2, ly0 - 4 + hop, hx('#fff6ee')); }
        }
        // cheer sparkle bursts + dangling treat lure (drawn in screen coords after mirror)
        for (let i = cheerFx.length - 1; i >= 0; i--) {
          const p = cheerFx[i], age = t - p.t0;
          if (age > 0.9) { cheerFx.splice(i, 1); continue; }
          blendAt(g, p.x + p.vx * age, p.y + p.vy * age + age * age * 6, p.c, 1 - age / 0.9);
        }
        if (drag) {
          const mx = Math.round(mxScreen), my = Math.round(myScreen + Math.sin(t * 7) * 1.2);
          line(g, mx, Math.max(0, my - 7), mx, my - 2, hx('#d8ccaa'));
          K.ell(g, mx, my, 2.2, 2.2, (x, y, nx, ny) => ny < 0 ? berry[3] : berry[2]);
          put(g, mx, my - 2, leafC[4]);
          ringAt(g, mx, my, 3.6, white, 0.55);
        }
      }
      const old = new Uint32Array(n * n);
      return (t) => {
        while (t >= race.end + FADE) { snails[race.winner].wins++; for (const s of snails) s.lure = 0; race = race.next || eng.newRace(race.r + 1, race.end + FADE); }
        for (const tp of g.input.taps()) {
          tapSeq++;
          const tx = tp.x * n, ty = tp.y * n;
          let k = 0; for (let j = 1; j < count; j++) if (Math.abs(snails[j].fy - snails[j].R - ty) < Math.abs(snails[k].fy - snails[k].R - ty)) k = j;
          const tau = t - race.t0; if (tau < race.tWin) { race.boost.push({ k, a: tau }); eng.simulate(race); }
          for (let i = 0; i < 10; i++) {
            const a = i / 10 * TAU + hash(tapSeq, i, seed) * 0.4, spd = 6 + hash(i, tapSeq, seed + 3) * 8;
            cheerFx.push({ x: tx, y: ty, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd - 4, t0: t, c: i & 1 ? hx('#ffe278') : white });
          }
        }
        const drag = g.input.down && g.input.inside;
        const mx = drag ? g.input.x * n : 0, my = drag ? g.input.y * n : 0;
        if (drag) {
          const k = Math.abs(snails[1].fy - 5 - my) < Math.abs(snails[0].fy - 4 - my) ? 1 : 0;
          snails[k].lure = Math.min(8, snails[k].lure + 0.2);
        }
        if (t >= race.end) {
          const nxt = race.next || (race.next = eng.newRace(race.r + 1, race.end + FADE));
          scene(race, t, drag, mx, my); old.set(d);
          scene(nxt, nxt.t0, false, 0, 0);
          const k = (t - race.end) / FADE;
          for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (X.dith8(x, y) >= k) d[y * n + x] = old[y * n + x];
          return;
        }
        scene(race, t, drag, mx, my);
      };
    },
  });

  // ================================================================ DANDELION CLOCKS
  const MEADOW_LIGHT = {
    'Golden Hour': { sky: ramp('#46598e #6a6a9e #a07a9c #d8907e #f4b47a #fcd48e'), sun: ramp('#ffd27e #fff4cc'), glow: hx('#ffc26e'), key: hx('#ffe2a6'), amb: hx('#5a5a8e'),
      far: ramp('#6a6a6a #85785e'), grass: ramp('#1c2418 #2a3420 #3e4a26 #5a6230 #82803c #b8a252'), ink: hx('#141018'), haze: hx('#e8b080') },
    'Crimson Dusk': { sky: ramp('#242254 #44306e #78407a #b45072 #e2705e #f8a25c'), sun: ramp('#ffb060 #ffe8b0'), glow: hx('#ff9448'), key: hx('#ffc890'), amb: hx('#4a3a72'),
      far: ramp('#463454 #684456'), grass: ramp('#141220 #221c28 #342c2e #4c4034 #705838 #a47846'), ink: hx('#0e0a16'), haze: hx('#d47a6a') },
    'Morning Dew': { sky: ramp('#3662b4 #4c7cc6 #6896d4 #8ab0de #b6c8dc #e4d8c8'), sun: ramp('#fff0c4 #fffcf0'), glow: hx('#fff0c8'), key: hx('#fff6e0'), amb: hx('#5a6e9a'),
      far: ramp('#6e828c #849888'), grass: ramp('#182a20 #24402a #345a30 #4c7838 #70984a #9eb866'), ink: hx('#121a18'), haze: hx('#d8e0e0') },
    'Starlit Night': { sky: ramp('#0c1028 #141c3e #1e2854 #2a366a #3a467e #50588e'), sun: ramp('#d8e4ff #f6f8ff'), glow: hx('#9ab2e8'), key: hx('#dce6ff'), amb: hx('#1a244c'),
      far: ramp('#182038 #24304c'), grass: ramp('#0c121e #141e2c #1e2e3a #2c424c #405e64 #608080'), ink: hx('#0a0e1a'), haze: hx('#364470') },
    'Overcast Mist': { sky: ramp('#606e88 #78849a #929cae #aeb4c2 #c8ccd4 #dee0e2'), sun: ramp('#eaece8 #f8f8f4'), glow: hx('#e4e6e4'), key: hx('#f0f0ec'), amb: hx('#546078'),
      far: ramp('#6e7884 #889298'), grass: ramp('#1e2c24 #2c4030 #3e583e #56724c #748e5e #98ae78'), ink: hx('#161c20'), haze: hx('#c6ccd4') },
  };
  const DAND_YEL = ramp('#b86a14 #e8a01e #fccc32 #fff07a');
  const STEM = ramp('#3a4a24 #5a6a2e #849040 #b4b464');

  add({
    name: 'Dandelion Clocks', countTraits: ["Light","Meadow","Wind","Rare Find"], seed: 0, sizes: [50], fps: 12,
    interactive: 'Tap to blow a puff of breath that sends a cloud of parachute seeds soaring; hold and drag to paint swirling wind currents that bend stems and steer drifting seeds.',
    recipe: 'Dandelion clocks close up in a meadow, hillside ridge, garden fence or hilltop vista at golden hour, morning dew, crimson dusk, overcast mist or starlit night. Gusts lift parachute seeds away while heads go bald and fresh flowers rise. Tap to blow a cloud of seeds; hold and drag to paint swirling wind.',
    make(R, U, g) {
      const { n, d } = g;
      const leg = legOf(g, 'Dandelion Clocks', ['Starlight Wishes', 'Anti-Grav Spores', 'Hard-Light Bloom']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');

      // Standard rolls from R (never shifted by leg)
      const seed = R.int(1, 9999);
      const lightK = wpickH(R, g, 'Golden Hour', [['Golden Hour', 30], ['Morning Dew', 24], ['Crimson Dusk', 20], ['Starlit Night', 14], ['Overcast Mist', 12]]);
      const setK = wpickH(R, g, 'Rolling Meadow', [['Rolling Meadow', 35], ['Hillside Ridge', 25], ['Garden Fence', 20], ['Hilltop Tree', 20]]);
      const meadowK = wpickH(R, g, 'Buttercups', [['Buttercups', 30], ['Red Poppies', 24], ['Clover', 22], ['Bluebells', 14], ['Fireflies', 10]]);
      const windK = wpickH(R, g, 'Breeze', [['Breeze', 45], ['Gusty', 35], ['Still', 20]]);
      const nc = g.home ? 4 : R.int(3, 5);
      const C = MEADOW_LIGHT[lightK];

      // ================================================ LEGENDARY 1: STARLIGHT WISHES
      if (leg && leg.id === 0) {
        const LR = leg.R, lseed = LR.int(1, 9999);
        const nebK = wpick(LR, [['Indigo Violet', 38], ['Aurora Teal', 32], ['Rose Cosmos', 30]]);
        const skyK = wpick(LR, [['Crescent Moon', 38], ['Ringed Planet', 32], ['Meteor Shower', 30]]);
        const wishK = wpick(LR, [['Gold Stars', 38], ['Moon Cyan', 32], ['Prismatic', 30]]);
        T(g, 'Nebula', nebK); T(g, 'Sky', skyK); T(g, 'Wishes', wishK);
        const NEBS = {
          'Indigo Violet': { sky: ramp('#080a1e #121238 #241c56 #3e2876 #5a388e'), neb: hx('#8250c4'), hill: ramp('#0a0c1e #141834 #242a50') },
          'Aurora Teal': { sky: ramp('#06101e #0c1e34 #12344e #1a5068 #287082'), neb: hx('#44b6c4'), hill: ramp('#08121e #102032 #1a344c') },
          'Rose Cosmos': { sky: ramp('#14081e #281034 #481a4e #742864 #a43c72'), neb: hx('#e26c9a'), hill: ramp('#120a1a #22142c #362044') },
        };
        const WS = {
          'Gold Stars': [hx('#ffe078'), hx('#fff8d4'), hx('#f49a38')],
          'Moon Cyan': [hx('#68e4ff'), hx('#e8ffff'), hx('#3c94e8')],
          'Prismatic': [hx('#ffd868'), hx('#74ecff'), hx('#ff8cc8')],
        };
        const NB = NEBS[nebK], WP = WS[wishK];
        const bg = new Uint32Array(n * n), g0 = { n, d: bg };
        K.bands(g0, 0, n, NB.sky);
        // diagonal luminous nebula cloud ribbon
        const tilt = LR.sign() * 0.45, nOff = LR.range(10, 24);
        for (let y = 0; y < 38; y++) for (let x = 0; x < n; x++) {
          const dd = Math.abs(y - (nOff + x * tilt + Math.sin(x * 0.16 + lseed) * 4));
          if (dd < 9) {
            const w = (1 - dd / 9) * (0.25 + 0.18 * hash(x >> 1, y >> 1, lseed));
            bg[y * n + x] = mix(bg[y * n + x], NB.neb, w);
          }
        }
        // multi-scale starfield
        for (let k = 0; k < 44; k++) {
          const sx = LR.int(1, n - 2), sy = LR.int(1, 35);
          put(g0, sx, sy, k % 5 === 0 ? WP[1] : k % 2 === 0 ? hx('#b8c8f0') : hx('#6a7ca8'));
        }
        // celestial centerpiece
        const cx0 = LR.pick([10, 39]), cy0 = LR.int(7, 13);
        if (skyK === 'Crescent Moon') {
          K.glow(g0, cx0, cy0, 11, WP[0], 3, 0.32);
          K.ell(g0, cx0, cy0, 4, 4, (x, y) => Math.hypot(x - (cx0 + 2), y - (cy0 - 1)) > 3.4 ? WP[1] : 0);
        } else if (skyK === 'Ringed Planet') {
          K.glow(g0, cx0, cy0, 10, NB.neb, 3, 0.35);
          K.ell(g0, cx0, cy0, 3.2, 3.2, (x, y, nx, ny) => ny < 0 ? WP[1] : WP[0]);
          for (let q = -6; q <= 6; q++) {
            const rx = Math.round(cx0 + q), ry = Math.round(cy0 + q * 0.35);
            if (Math.abs(q) > 2 || q * 0.35 > 0) blendAt(g0, rx, ry, WP[1], 0.85);
          }
        }
        // dark velvet starlit hill silhouette
        for (let x = 0; x < n; x++) {
          const hy = Math.round(35 + 2.5 * Math.sin(x * 0.14 + lseed));
          for (let y = hy; y < n; y++) bg[y * n + x] = y === hy ? NB.hill[2] : y < hy + 4 ? NB.hill[1] : NB.hill[0];
        }
        const nCl = LR.int(3, 4), cList = [];
        for (let k = 0; k < nCl; k++) {
          const hx0 = Math.round(7 + (k + 0.5) / nCl * (n - 14) + LR.range(-1.5, 1.5));
          const r = k === 1 ? 6.2 : LR.range(4.2, 5.4), hy0 = (k & 1) ? LR.int(14, 21) : LR.int(24, 30);
          cList.push({ k, hx: hx0, hy: hy0, bx: hx0 + LR.range(-3, 3), r, ph: LR.range(0, TAU), col: WP[k % 3] });
        }
        const wishes = Array.from({ length: 18 }, (_, k) => {
          const c = cList[k % nCl];
          return { x0: c.hx, y0: c.hy, a: k / 18 * TAU, sp: LR.range(4, 8), ph: LR.range(0, TAU), off: LR.range(0, 6), c: WP[k % 3] };
        });
        const extra = [];
        let tapSeq = 0;
        return (t) => {
          for (const tp of g.input.taps()) {
            tapSeq++;
            const tx = tp.x * n, ty = tp.y * n;
            for (let i = 0; i < 12; i++) {
              const a = hash(tapSeq, i, lseed) * TAU, spd = 6 + hash(i, tapSeq, lseed + 3) * 10;
              extra.push({ x: tx, y: ty, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd - 5, t0: t, c: WP[i % 3] });
            }
          }
          d.set(bg);
          const drag = g.input.down && g.input.inside;
          const mx = drag ? g.input.x * n : -99, my = drag ? g.input.y * n : -99;
          // meteors if Meteor Shower
          if (skyK === 'Meteor Shower') {
            for (let k = 0; k < 2; k++) {
              const u = ((t * 0.7 + k * 0.52) % 1);
              if (u < 0.45) {
                const sx = 42 - u * 48 - k * 14, sy = 4 + u * 20 + k * 5;
                put(g, Math.round(sx), Math.round(sy), WP[1]);
                blendAt(g, sx + 2, sy - 1, WP[0], 0.7); blendAt(g, sx + 4, sy - 2, NB.neb, 0.45);
              }
            }
          }
          // constellation dandelion clocks
          for (const c of cList) {
            const bend = Math.sin(t * 1.1 + c.ph) * 1.5 + (drag ? cl((c.hx - mx) * 0.25, -4, 4) : 0);
            const hx0 = c.hx + bend, hy0 = c.hy;
            for (let i = 0; i <= 26; i++) {
              const u = i / 26, sx = Math.round(c.bx + (hx0 - c.bx) * u), sy = Math.round(n + (hy0 - n) * u);
              put(g, sx, sy, u > 0.7 ? c.col : NB.hill[2]);
            }
            K.glow(g, hx0, hy0, c.r + 3.5, c.col, 3, 0.32);
            // luminous starburst spokes
            for (let i = 0; i < 16; i++) {
              const a = i / 16 * TAU + Math.sin(t * 0.6 + c.ph) * 0.08;
              const ca = Math.cos(a), sa = Math.sin(a), rr = c.r * (0.85 + 0.15 * Math.sin(t * 3 + i));
              for (let q = 1.5; q < rr - 0.5; q += 1.2) blendAt(g, hx0 + ca * q, hy0 + sa * q, c.col, 0.42);
              put(g, Math.round(hx0 + ca * rr), Math.round(hy0 + sa * rr), WP[1]);
            }
            put(g, Math.round(hx0), Math.round(hy0), WP[1]);
          }
          // drifting glowing shooting-star wishes
          for (const w of wishes) {
            const age = ((t + w.off) % 5.5);
            let px = w.x0 + Math.cos(w.a) * 4 + age * w.sp * 0.75 + Math.sin(age * 1.6 + w.ph) * 2;
            let py = w.y0 + Math.sin(w.a) * 3 - age * w.sp * 0.85;
            if (drag) { px += (mx - px) * 0.22; py += (my - py) * 0.22; }
            if (px < -2 || px > n + 2 || py < -2) continue;
            put(g, Math.round(px), Math.round(py), WP[1]);
            blendAt(g, px - 1, py + 1, w.c, 0.7); blendAt(g, px - 2, py + 2, NB.neb, 0.4);
          }
          for (let i = extra.length - 1; i >= 0; i--) {
            const p = extra[i], age = t - p.t0;
            if (age > 1.5) { extra.splice(i, 1); continue; }
            const px = p.x + p.vx * age, py = p.y + p.vy * age;
            put(g, Math.round(px), Math.round(py), WP[1]);
            blendAt(g, px - p.vx * 0.08, py - p.vy * 0.08, p.c, 0.7 * (1 - age / 1.5));
          }
          if (drag) { K.glow(g, mx, my, 8, WP[0], 3, 0.45); put(g, Math.round(mx), Math.round(my), WP[1]); }
        };
      }

      // ================================================ LEGENDARY 2: ANTI-GRAV SPORES
      if (leg && leg.id === 1) {
        const LR = leg.R, lseed = LR.int(1, 9999);
        const hullK = wpick(LR, [['Aero White', 38], ['Stealth Carbon', 32], ['Titanium Chrome', 30]]);
        const ionK = wpick(LR, [['Cryo Ion Blue', 40], ['Plasma Cobalt', 32], ['Arc Teal', 28]]);
        const deckK = wpick(LR, [['Maglev Runway', 38], ['Orbital Skybridge', 32], ['Zero-G Dome', 30]]);
        T(g, 'Hull', hullK); T(g, 'Thruster', ionK); T(g, 'Deck', deckK);
        const HULLS = {
          'Aero White': { r: ramp('#202c40 #485c78 #849cb8 #c6d8ea #eef6fd #ffffff'), trim: hx('#121a2a'), stripe: hx('#2ea0ff') },
          'Stealth Carbon': { r: ramp('#0d1320 #1b263b #304260 #526a8e #829ec2 #c0d6ee'), trim: hx('#090e18'), stripe: hx('#ff8c34') },
          'Titanium Chrome': { r: ramp('#1b2436 #3c4d68 #6e82a0 #a6bad4 #dce8f6 #f8fcff'), trim: hx('#111826'), stripe: hx('#ff7828') },
        };
        const IONS = {
          'Cryo Ion Blue': ramp('#0c3c86 #1e84ea #5cd4ff #b8f2ff #eeffff'),
          'Plasma Cobalt': ramp('#18268c #3c62ff #80b4ff #cce4ff #f2f8ff'),
          'Arc Teal': ramp('#0a4c5c #189eb8 #4eeaf2 #b0fafa #ecffff'),
        };
        const HL = HULLS[hullK], ION = IONS[ionK];
        const bg = new Uint32Array(n * n), g0 = { n, d: bg };
        // stratospheric twilight aerospace sky
        K.bands(g0, 0, 38, ramp('#0b152a #122242 #1c345e #2a4c80 #406ca0 #6090c0'));
        // crisp upper-atmosphere stars
        for (let k = 0; k < 18; k++) put(g0, LR.int(2, n - 3), LR.int(1, 14), k % 3 === 0 ? hx('#dcecff') : hx('#7894be'));
        // deck / aerospace architecture
        if (deckK === 'Zero-G Dome') {
          // curved geodesic orbital dome ribs arching across sky
          for (let i = 0; i < 64; i++) {
            const a = Math.PI + i / 63 * Math.PI;
            blendAt(g0, 25 + Math.cos(a) * 23, 35 + Math.sin(a) * 29, HL.r[3], 0.55);
            blendAt(g0, 25 + Math.cos(a) * 14, 35 + Math.sin(a) * 25, HL.r[2], 0.38);
          }
          for (let y = 37; y < n; y++) for (let x = 0; x < n; x++) {
            const d0 = Math.hypot((x - 24.5) * 0.9, (y - 43) * 2.4);
            bg[y * n + x] = Math.abs(d0 - 15) < 0.9 ? ION[2] : y === 37 ? HL.r[4] : d0 < 15 ? HL.r[1] : HL.r[0];
          }
        } else if (deckK === 'Orbital Skybridge') {
          // sleek futuristic twin horizon towers + spanning skybridge arch
          for (const tx of [4, 41]) {
            rect(g0, tx, 15, 5, 23, HL.r[1]); rect(g0, tx + 1, 15, 1, 23, HL.r[3]);
            for (let y = 18; y < 34; y += 3) put(g0, tx + 2, y, ION[2]);
          }
          for (let x = 8; x <= 41; x++) {
            const ay = Math.round(28 - Math.sin((x - 8) / 33 * Math.PI) * 5);
            put(g0, x, ay, HL.r[4]); put(g0, x, ay + 1, HL.r[1]);
            if (x % 3 === 0) put(g0, x, ay + 2, ION[2]);
          }
          for (let y = 37; y < n; y++) for (let x = 0; x < n; x++) bg[y * n + x] = y === 37 ? HL.r[4] : y === 42 ? ION[1] : HL.r[y < 41 ? 1 : 0];
        } else {
          // Maglev Runway: perspective aerospace flight deck with glowing blue guide rails
          for (let y = 36; y < n; y++) for (let x = 0; x < n; x++) {
            const dRow = y - 36;
            const pX = (x - 24.5) / (1 + dRow * 0.16);
            const rail = Math.abs(Math.abs(pX) - 9.5) < 0.65 || Math.abs(pX) < 0.45;
            bg[y * n + x] = y === 36 ? mix(HL.r[3], ION[2], 0.45) : rail ? ION[2] : (y === 41 || y === 46) ? HL.r[0] : HL.r[y < 42 ? 1 : 0];
          }
        }

        const nPods = LR.int(3, 4), pods = [];
        for (let k = 0; k < nPods; k++) {
          const px = Math.round(9 + (k + 0.5) / nPods * (n - 18) + LR.range(-1.4, 1.4));
          const r = k === 1 ? 5.6 : LR.range(4.0, 4.9);
          const py = (k & 1) ? LR.int(16, 21) : LR.int(24, 29);
          pods.push({ k, x: px, y: py, r, ph: LR.range(0, TAU) });
        }
        const drones = Array.from({ length: 14 }, (_, k) => {
          const p = pods[k % nPods];
          return { x0: p.x, y0: p.y - p.r * 0.5, sp: LR.range(4.5, 8.5), ph: LR.range(0, TAU), off: LR.range(0, 5.5) };
        });
        const bursts = [], Lpod = K.layer(n);
        let pulseT = -99, pulseX = 25, pulseY = 22, tapSeq = 0;

        return (t) => {
          for (const tp of g.input.taps()) {
            pulseT = t; pulseX = tp.x * n; pulseY = tp.y * n; tapSeq++;
            for (let i = 0; i < 10; i++) {
              const a = -0.2 - hash(tapSeq, i, lseed) * 2.7, spd = 7 + hash(i, tapSeq, lseed + 2) * 10;
              bursts.push({ x: pulseX, y: pulseY, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd - 3, t0: t });
            }
          }
          d.set(bg);
          const drag = g.input.down && g.input.inside;
          const mx = drag ? g.input.x * n : -99, my = drag ? g.input.y * n : -99;
          const surge = t - pulseT < 0.85 ? 1 - (t - pulseT) / 0.85 : 0;

          // levitating anti-grav composite dandelion hover-pods
          for (const p of pods) {
            const bob = Math.sin(t * 2.1 + p.ph) * 1.4 - surge * 2.2;
            const drift = Math.sin(t * 1.1 + p.ph) * 0.9 + (drag ? cl((p.x - mx) * 0.2, -3.5, 3.5) : 0);
            const hx0 = cl(p.x + drift, 7, n - 8), hy0 = cl(p.y + bob, 9, 32);
            const thrustY = hy0 + p.r * 0.55;

            // glowing blue ion downdraft cone + floor reflection beneath levitating pod
            for (let y = Math.round(thrustY + 2); y <= 41; y++) {
              const u = (y - thrustY) / (42 - thrustY);
              const coneW = (1 - u) * p.r * 0.65;
              const a = (1 - u) * (0.28 + surge * 0.25);
              for (let dx = -Math.ceil(coneW); dx <= Math.ceil(coneW); dx++) blendAt(g, hx0 + dx, y, ION[2], a);
            }
            // floor ion reflection pool
            for (let dx = -5; dx <= 5; dx++) {
              const w = (1 - Math.abs(dx) / 5.5) * (0.45 + surge * 0.3);
              blendAt(g, hx0 + dx, 41, ION[3], w);
              blendAt(g, hx0 + dx, 42, ION[1], w * 0.6);
            }

            // docked radiating micro-spore aero crown above composite hull
            const spokes = 12;
            for (let i = 0; i < spokes; i++) {
              const a = -Math.PI + (i / (spokes - 1)) * Math.PI + Math.sin(t * 1.6 + p.ph) * 0.05;
              const ca = Math.cos(a), sa = Math.sin(a);
              const rr = p.r * 1.25;
              for (let q = p.r * 0.5; q < rr - 0.5; q += 1.2) blendAt(g, hx0 + ca * q, hy0 - 1 + sa * q, ION[2], 0.5);
              put(g, Math.round(hx0 + ca * rr), Math.round(hy0 - 1 + sa * rr), (i & 1) ? HL.r[5] : ION[4]);
            }

            // sleek aerodynamic composite hover shell (curved pod body with blue ion bounce below)
            K.ell(Lpod, hx0, hy0, p.r, p.r * 0.62, (x, y, nx, ny) => {
              const rr = nx * nx + ny * ny;
              if (Math.abs(ny + 0.05) < 0.14 && Math.abs(nx) < 0.72) return HL.stripe; // aero racing stripe
              if (ny > 0.38) return mix(HL.r[1], ION[2], 0.55); // blue ion bounce light on underside
              const lit = -ny * 0.7 - nx * 0.35;
              if (rr > 0.72 && lit < 0) return HL.r[0];
              return lit > 0.55 ? HL.r[5] : lit > 0.25 ? HL.r[4] : lit > -0.1 ? HL.r[3] : HL.r[2];
            });
            commitBox(g, Lpod, HL.trim, hx0 - p.r - 2, hy0 - p.r - 2, hx0 + p.r + 2, hy0 + p.r + 2);

            // glowing horizontal blue ion thruster ring around base of hover-pod
            const rx = p.r + 1.6, ry = 1.6;
            for (let i = 0; i < 28; i++) {
              const a = i / 28 * TAU;
              const px0 = hx0 + Math.cos(a) * rx, py0 = thrustY + Math.sin(a) * ry;
              const front = Math.sin(a) >= 0;
              const bead = ((i + ((t * 14) | 0)) % 7 === 0);
              put(g, Math.round(px0), Math.round(py0), bead ? ION[4] : front ? ION[3] : ION[1]);
              if (front) blendAt(g, px0, py0 + 1, ION[2], 0.55);
            }
          }

          // drifting anti-grav micro-drone seed gliders with ion trails
          for (const s of drones) {
            const age = ((t + s.off) % 5.5);
            let px = s.x0 + age * s.sp * 0.85 + Math.sin(age * 1.8 + s.ph) * 2.2;
            let py = s.y0 - age * 3.1 + Math.cos(age * 1.4 + s.ph) * 1.2;
            if (drag) { px += (mx - px) * 0.2; py += (my - py) * 0.2; }
            if (px < 1 || px > n - 2 || py < 1 || py > n - 2) continue;
            const ix = Math.round(px), iy = Math.round(py);
            blendAt(g, ix - 2, iy + 1, ION[1], 0.55);
            blendAt(g, ix - 1, iy + 1, ION[2], 0.8);
            put(g, ix - 1, iy - 1, HL.r[5]); put(g, ix, iy - 1, HL.r[4]); put(g, ix + 1, iy - 1, HL.r[5]);
            put(g, ix, iy, ION[4]);
          }

          // tap ion shockwave + burst drones
          if (surge > 0) ringAt(g, pulseX, pulseY, 1.5 + (1 - surge) * 13, ION[3], surge * 0.85);
          for (let i = bursts.length - 1; i >= 0; i--) {
            const b = bursts[i], age = t - b.t0;
            if (age > 1.3) { bursts.splice(i, 1); continue; }
            const ix = Math.round(b.x + b.vx * age), iy = Math.round(b.y + b.vy * age);
            put(g, ix, iy, ION[4]); blendAt(g, ix - 1, iy + 1, ION[2], 1 - age / 1.3);
          }
          // aerodynamic slipstream cursor when dragging
          if (drag) {
            ringAt(g, mx, my, 4.0 + Math.sin(t * 7) * 0.5, ION[3], 0.8);
            put(g, Math.round(mx), Math.round(my), ION[4]);
          }
        };
      }

      // ================================================ LEGENDARY 3: HARD-LIGHT BLOOM
      if (leg && leg.id === 2) {
        const LR = leg.R, lseed = LR.int(1, 9999);
        const gridK = wpick(LR, [['Cyan & Magenta', 40], ['Ice & Laser Amber', 32], ['Magenta & Ultraviolet', 28]]);
        const geoK = wpick(LR, [['Octa-Crystal', 38], ['Holo-Rings', 32], ['Prism Lattice', 30]]);
        const horK = wpick(LR, [['Data Spires', 38], ['Horizon Portal', 32], ['Circuit Sky', 30]]);
        T(g, 'Grid', gridK); T(g, 'Geometry', geoK); T(g, 'Horizon', horK);
        const GRIDS = {
          'Cyan & Magenta': {
            vd: ramp('#050814 #090e22 #101634'),
            p1: ramp('#0c4674 #1ca6e8 #64f0ff #eaffff'),
            p2: ramp('#5c0e4c #c42498 #ff5ed6 #ffe8fa'),
          },
          'Ice & Laser Amber': {
            vd: ramp('#050916 #0a1126 #111c3a'),
            p1: ramp('#0c4878 #22b2f2 #78f6ff #f0ffff'),
            p2: ramp('#6c2808 #d86414 #ffae34 #fff2c8'),
          },
          'Magenta & Ultraviolet': {
            vd: ramp('#080616 #110c2a #1b1340'),
            p1: ramp('#5e104a #c8269a #ff64da #ffe8fa'),
            p2: ramp('#241c78 #5648ec #9694ff #eef2ff'),
          },
        };
        const GR = GRIDS[gridK], horY = 34;
        const bg = new Uint32Array(n * n), g0 = { n, d: bg };
        // pitch-dark tinted obsidian void
        for (let y = 0; y < horY; y++) for (let x = 0; x < n; x++) {
          let c = GR.vd[y < 14 ? 0 : y < 26 ? 1 : 2];
          if (y > horY - 6) c = mix(c, GR.p2[0], (y - (horY - 6)) / 6 * 0.45);
          bg[y * n + x] = c;
        }
        // Tron-like digital void horizon landmark
        if (horK === 'Horizon Portal') {
          // glowing neon geometric portal sun-ring sliced by dark scanlines
          for (let y = 14; y < horY; y++) for (let x = 8; x < n - 8; x++) {
            const d0 = Math.hypot(x - 24.5, y - 31);
            if (d0 < 13.5 && (y % 3 !== 0)) {
              const rim = d0 > 11.4;
              bg[y * n + x] = rim ? GR.p2[2] : mix(bg[y * n + x], GR.p2[1], 0.35);
            }
          }
        } else if (horK === 'Circuit Sky') {
          // crisp overhead PCB circuit traces across dark void
          for (const [x0, y0, x1, y1] of [[3, 5, 16, 5], [16, 5, 20, 9], [46, 6, 33, 6], [33, 6, 29, 10], [4, 15, 11, 15], [38, 14, 46, 14]]) {
            line(g0, x0, y0, x1, y1, GR.p1[0]);
            put(g0, x1, y1, GR.p1[2]);
          }
        } else {
          // Data Spires: dark cyber-monolith silhouettes with thin neon edge circuits
          for (const [sx, sw, sh, alt] of [[3, 5, 16, 0], [11, 4, 11, 1], [34, 5, 13, 1], [42, 5, 18, 0]]) {
            const C = alt ? GR.p2 : GR.p1;
            rect(g0, sx, horY - sh, sw, sh, GR.vd[0]);
            line(g0, sx, horY - sh, sx, horY - 1, C[1]);
            line(g0, sx, horY - sh, sx + sw - 1, horY - sh, C[2]);
            for (let y = horY - sh + 3; y < horY - 2; y += 3) put(g0, sx + (sw >> 1), y, C[2]);
          }
        }
        // luminous perspective Tron grid floor (y = horY .. n-1)
        const hLines = new Set([34, 36, 39, 43, 48]);
        for (let y = horY; y < n; y++) {
          const depth = (y - horY + 1) / (n - horY);
          const isH = hLines.has(y);
          for (let x = 0; x < n; x++) {
            const vx = (x - 24.5) / (0.28 + depth * 1.45);
            const isV = Math.abs(vx - Math.round(vx / 4.5) * 4.5) < (0.22 + depth * 0.14);
            let c = GR.vd[y < 39 ? 1 : 0];
            if (y === horY) c = GR.p1[2];
            else if (isH || isV) c = mix(GR.p1[0], GR.p1[2], 0.28 + (1 - depth) * 0.48);
            if (isH && isV) c = GR.p1[3];
            bg[y * n + x] = c;
          }
        }

        const nCl = LR.int(3, 4), cList = [];
        for (let k = 0; k < nCl; k++) {
          const hx0 = Math.round(8 + (k + 0.5) / nCl * (n - 16) + LR.range(-1.2, 1.2));
          const r = k === 1 ? 6.4 : LR.range(4.4, 5.4);
          const hy0 = (k & 1) ? LR.int(13, 18) : LR.int(21, 26);
          const padY = cl(horY + 3 + (k & 1) * 5 + LR.int(0, 3), horY + 2, n - 3);
          cList.push({ k, hx: hx0, hy: hy0, bx: hx0 + ((k & 1) ? -3 : 3), by: padY, r, ph: LR.range(0, TAU), alt: (k & 1) === 1 });
        }
        const shards = Array.from({ length: 16 }, (_, k) => {
          const c = cList[k % nCl];
          return { x0: c.hx, y0: c.hy, sp: LR.range(5, 9), ph: LR.range(0, TAU), off: LR.range(0, 5.2), alt: (k & 1) === 1 };
        });
        const pulses = [];

        return (t) => {
          for (const tp of g.input.taps()) pulses.push({ x: tp.x * n, y: tp.y * n, t0: t });
          d.set(bg);
          const drag = g.input.down && g.input.inside;
          const mx = drag ? g.input.x * n : -99, my = drag ? g.input.y * n : -99;
          const surge = pulses.some(p => t - p.t0 < 0.65) ? 1 : 0;

          // animated laser data packets zipping along the horizon line
          const pk1 = ((t * 22 + lseed) % n), pk2 = n - 1 - ((t * 17 + lseed * 3) % n);
          put(g, Math.round(pk1), horY, GR.p1[3]); blendAt(g, pk1 - 1, horY, GR.p1[2], 0.7);
          put(g, Math.round(pk2), horY, GR.p2[3]); blendAt(g, pk2 + 1, horY, GR.p2[2], 0.7);

          // hard-light dandelion energy constructs
          for (const c of cList) {
            const C = c.alt ? GR.p2 : GR.p1, O = c.alt ? GR.p1 : GR.p2;
            const sway = Math.sin(t * 1.3 + c.ph) * 1.1 + (drag ? cl((c.hx - mx) * 0.2, -3.5, 3.5) : 0);
            const hx0 = Math.round(c.hx + sway), hy0 = c.hy;
            // glowing diamond emitter pad + reflection on perspective grid floor
            for (let dx = -3; dx <= 3; dx++) blendAt(g, c.bx + dx, c.by, C[2], (1 - Math.abs(dx) / 3.5) * 0.75);
            put(g, c.bx, c.by, C[3]); put(g, c.bx, c.by - 1, C[2]); put(g, c.bx, c.by + 1, C[1]);
            // stepped 90-degree circuit bus stem rising from pad to bloom
            const midY = Math.round((hy0 + c.by) * 0.55);
            line(g, c.bx, c.by - 1, c.bx, midY, C[1]);
            line(g, c.bx, midY, hx0, midY, C[2]);
            line(g, hx0, midY, hx0, hy0, C[2]);
            // upward data pulse zipping along the circuit stem
            const pu = ((t * (1.8 + surge * 2) + c.ph) % 1);
            const pyP = Math.round(c.by - 1 + (hy0 - (c.by - 1)) * pu);
            const pxP = pyP > midY ? c.bx : hx0;
            put(g, pxP, pyP, C[3]);

            // translucent solid-light geometric interior fill + razor-sharp neon wireframe edges
            const Rr = c.r;
            if (geoK === 'Octa-Crystal') {
              // faceted diamond / octahedral hard-light construct
              const ir = Math.ceil(Rr);
              for (let dy = -ir; dy <= ir; dy++) for (let dx = -ir; dx <= ir; dx++) {
                const md = Math.abs(dx) + Math.abs(dy);
                if (md <= Rr + 0.35) {
                  const edge = Math.abs(md - Rr) < 0.85;
                  const axis = dx === 0 || dy === 0;
                  if (edge) put(g, hx0 + dx, hy0 + dy, (Math.abs(dx) < 1.2 || Math.abs(dy) < 1.2) ? C[3] : C[2]);
                  else if (axis) blendAt(g, hx0 + dx, hy0 + dy, O[2], 0.75);
                  else blendAt(g, hx0 + dx, hy0 + dy, C[1], 0.34);
                }
              }
              // crisp white-hot diamond vertices + opposing neon inner diamond
              for (const [vx, vy] of [[0, -ir], [0, ir], [-ir, 0], [ir, 0]]) put(g, hx0 + vx, hy0 + vy, C[3]);
              put(g, hx0, hy0, O[3]);
              put(g, hx0 + 1, hy0, O[2]); put(g, hx0 - 1, hy0, O[2]); put(g, hx0, hy0 + 1, O[2]); put(g, hx0, hy0 - 1, O[2]);
            } else if (geoK === 'Holo-Rings') {
              // translucent sphere core + dual tilted hard-light energy rings + radial laser spokes
              const ir = Math.ceil(Rr);
              for (let dy = -ir; dy <= ir; dy++) for (let dx = -ir; dx <= ir; dx++) {
                const rr = Math.hypot(dx, dy);
                if (rr <= Rr) blendAt(g, hx0 + dx, hy0 + dy, C[1], rr > Rr - 1.1 ? 0.85 : 0.26);
              }
              for (let i = 0; i < 8; i++) {
                const a = i / 8 * TAU + t * 0.5;
                put(g, Math.round(hx0 + Math.cos(a) * Rr), Math.round(hy0 + Math.sin(a) * Rr), C[3]);
              }
              for (let i = 0; i < 24; i++) {
                const a = i / 24 * TAU + t * 0.9;
                const ex = Math.cos(a) * (Rr + 1.2), ey = Math.sin(a) * (Rr * 0.38);
                put(g, Math.round(hx0 + ex * 0.86 - ey * 0.5), Math.round(hy0 + ex * 0.5 + ey * 0.86), i % 4 === 0 ? O[3] : O[2]);
              }
              put(g, hx0, hy0, C[3]);
            } else {
              // Prism Lattice: hexagonal solid-light geometric shell with dual-color circuit spokes
              const ir = Math.ceil(Rr);
              for (let dy = -ir; dy <= ir; dy++) for (let dx = -ir; dx <= ir; dx++) {
                const hxD = Math.max(Math.abs(dx) * 0.866 + Math.abs(dy) * 0.5, Math.abs(dy));
                if (hxD <= Rr * 0.92) {
                  const edge = hxD > Rr * 0.74;
                  if (edge) put(g, hx0 + dx, hy0 + dy, C[2]);
                  else blendAt(g, hx0 + dx, hy0 + dy, C[1], 0.3);
                }
              }
              for (let i = 0; i < 12; i++) {
                const a = i / 12 * TAU;
                const ca = Math.cos(a), sa = Math.sin(a);
                for (let q = 1.5; q < Rr - 0.5; q += 1.4) blendAt(g, hx0 + ca * q, hy0 + sa * q, (i & 1) ? O[2] : C[2], 0.65);
                put(g, Math.round(hx0 + ca * Rr), Math.round(hy0 + sa * Rr), (i & 1) ? O[3] : C[3]);
              }
              put(g, hx0, hy0, C[3]);
            }
          }

          // hard-light geometric seed shards zipping across the void with crisp laser trails
          for (const s of shards) {
            const C = s.alt ? GR.p2 : GR.p1;
            const age = ((t + s.off) % 5.2);
            let px = s.x0 + age * s.sp * 0.85 + Math.sin(age * 1.8 + s.ph) * 1.6;
            let py = s.y0 - age * 3.4 + Math.cos(age * 1.3 + s.ph) * 1.2;
            if (drag) { px += (mx - px) * 0.24; py += (my - py) * 0.24; }
            if (px < 1 || px > n - 2 || py < 1 || py > n - 2) continue;
            const ix = Math.round(px), iy = Math.round(py);
            blendAt(g, ix - 3, iy + 2, C[0], 0.6);
            blendAt(g, ix - 2, iy + 1, C[1], 0.8);
            blendAt(g, ix - 1, iy + 1, C[2], 0.9);
            put(g, ix, iy, C[3]);
            put(g, ix + 1, iy, C[2]); put(g, ix, iy - 1, C[2]);
          }

          // tap geometric hard-light diamond shockwave pulses
          for (let i = pulses.length - 1; i >= 0; i--) {
            const p = pulses[i], age = t - p.t0;
            if (age > 1.0) { pulses.splice(i, 1); continue; }
            const r = Math.round(1.5 + age * 14), a = 1 - age;
            for (let q = 0; q <= r; q++) {
              const rq = r - q;
              blendAt(g, p.x + q, p.y - rq, GR.p1[3], a); blendAt(g, p.x - q, p.y - rq, GR.p2[3], a);
              blendAt(g, p.x + q, p.y + rq, GR.p2[3], a); blendAt(g, p.x - q, p.y + rq, GR.p1[3], a);
            }
            put(g, Math.round(p.x), Math.round(p.y), GR.p1[3]);
          }

          // hard-light Tron targeting reticle + laser tether on drag
          if (drag) {
            const r = 4;
            for (let q = 0; q <= r; q++) {
              const rq = r - q;
              put(g, Math.round(mx + q), Math.round(my - rq), GR.p1[2]); put(g, Math.round(mx - q), Math.round(my - rq), GR.p2[2]);
              put(g, Math.round(mx + q), Math.round(my + rq), GR.p2[2]); put(g, Math.round(mx - q), Math.round(my + rq), GR.p1[2]);
            }
            put(g, Math.round(mx), Math.round(my), GR.p1[3]);
          }
        };
      }

      // ================================================ STANDARD DANDELION CLOCKS
      const rf = rareOf(g, 'Dandelion Clocks', 'Golden Wish Seed', 'Meadow Dragonfly');
      T(g, 'Rare Find', rf.label);
      const E = extraOf(g, 'Dandelion Clocks');
      const skyVisK = wpickH(E, g, 'None', [['None', 24], ['Soft Clouds', 22], ['Distant Flock', 20], ['Drifting Kite', 18], ['Star Sparkle', 16]]);
      const grassDetK = wpickH(E, g, 'Classic', [['Classic', 24], ['Dew Pearls', 20], ['Buttercups', 20], ['Pink Daisies', 18], ['Seed Tufts', 18]]);
      T(g, 'Light', lightK); T(g, 'Setting', setK); T(g, 'Meadow', meadowK); T(g, 'Wind', windK);
      T(g, 'Sky Visitor', skyVisK); T(g, 'Meadow Accent', grassDetK);
      const wdir = g.home ? -1 : R.sign(), WS = windK === 'Gusty' ? 1.5 : windK === 'Still' ? 0.55 : 1;
      const horBase = g.home ? 31 : R.int(28, 34);
      const slope = setK === 'Hillside Ridge' ? (g.home ? 0 : R.sign() * R.range(0.18, 0.28)) : 0;
      const horAt = x => Math.round(cl(horBase + (x - n * 0.5) * slope, 22, 39));
      const sunX = g.home ? n * 0.3 : R.range(0.15, 0.85) * n;
      const sunY = horAt(sunX) - (lightK === 'Morning Dew' || lightK === 'Starlit Night' ? R.range(9, 14) : R.range(2, 5));
      const ls = sunX < n / 2 ? -1 : 1;

      const G = R.range(6, 9), gp0 = R.range(0, G), gp = g.home ? 0.6 : gp0;
      const gust = t => { const u = (((t - gp) / G) % 1 + 1) % 1; return u < 0.35 ? Math.sin(u / 0.35 * Math.PI) : 0; };
      const gustSum = t => { const k = Math.floor((t - gp) / G), u = (((t - gp) / G) % 1 + 1) % 1; const part = u < 0.35 ? (1 - Math.cos(u / 0.35 * Math.PI)) / 2 : 1; return (k + part) * G * 0.35 * 2 / Math.PI; };

      // --- precomputed static background
      const bg = new Uint32Array(n * n), g0 = { n, d: bg };
      K.bands(g0, 0, Math.min(n, horBase + 8), C.sky);
      if (lightK === 'Starlit Night') {
        for (let k = 0; k < 28; k++) put(g0, R.int(1, n - 2), R.int(1, horBase - 4), k % 4 === 0 ? hx('#eef4ff') : hx('#8c9ec8'));
        K.glow(g0, sunX, sunY, 12, C.glow, 4, 0.38);
        K.ell(g0, sunX, sunY, 3.8, 3.8, (x, y) => Math.hypot(x - (sunX + 1.8), y - (sunY - 0.8)) > 3.2 ? C.sun[1] : 0);
      } else {
        K.glow(g0, sunX, sunY, 22, C.glow, 5, 0.55);
        K.ell(g0, sunX, sunY, 3.6, 3.6, (x, y) => (y <= horAt(x) - 2 ? C.sun[1] : 0));
        K.ell(g0, sunX, sunY, 4.6, 4.6, (x, y, nx, ny) => (y <= horAt(x) - 2 && nx * nx + ny * ny > 0.62 ? C.sun[0] : 0));
      }
      // distant hedge / ridge + setting landmark (Garden Fence or Hilltop Tree)
      for (let x = 0; x < n; x++) {
        const hxY = horAt(x);
        const ft = Math.round(hxY - 1 - 2.5 * Math.abs(Math.sin(x * 0.19 + seed)) - (hash(x >> 2, 1, seed) < 0.35 ? 2 : 0));
        for (let y = Math.max(0, ft); y <= hxY; y++) bg[y * n + x] = mix(C.far[y === ft ? 1 : 0], C.haze, 0.35 * (1 - Math.abs(x - sunX) / n));
      }
      if (setK === 'Garden Fence') {
        const fc = mix(C.far[0], C.ink, 0.35), fcL = mix(C.far[1], C.key, 0.25);
        for (let x = 0; x < n; x++) {
          const hy = horAt(x);
          put(g0, x, hy - 3, fc); put(g0, x, hy - 6, fc);
          if (x % 9 === 3) { for (let q = 0; q < 8; q++) { put(g0, x, hy - q, fc); put(g0, x + 1, hy - q, fcL); } }
        }
      } else if (setK === 'Hilltop Tree') {
        const tx = sunX < n / 2 ? R.int(34, 43) : R.int(7, 16), ty = horAt(tx);
        const tc = mix(C.far[0], C.ink, 0.45), tr = mix(C.far[1], C.key, 0.25);
        rect(g0, tx - 1, ty - 5, 2, 6, tc);
        K.ell(g0, tx, ty - 9, 5.5, 4.5, (x, y, nx, ny) => (nx * ls < -0.35 ? tr : tc));
        K.ell(g0, tx - 3, ty - 7, 3.2, 2.8, () => tc);
        K.ell(g0, tx + 3, ty - 7, 3.2, 2.8, () => tc);
      }
      // meadow ground
      for (let x = 0; x < n; x++) {
        const hy = horAt(x);
        for (let y = hy + 1; y < n; y++) {
          const v = (y - hy) / Math.max(1, n - hy), base = v < 0.2 ? 3 : v < 0.5 ? 2 : v < 0.8 ? 1 : 0;
          const w = 1 + Math.floor(v * 3), tuft = hash(Math.floor(x / w), y >> 1, seed);
          let k = base + (tuft < 0.25 ? 1 : tuft > 0.85 ? -1 : 0);
          if (y === hy + 1) k = 4;
          bg[y * n + x] = C.grass[cl(k, 0, 5)];
        }
      }
      // wildflowers in the meadow
      if (meadowK !== 'Fireflies') {
        const pal = meadowK === 'Red Poppies' ? ramp('#7c141c #cc282c #f65646')
          : meadowK === 'Clover' ? ramp('#7a4a6a #c08aa8 #ecc4d8')
          : meadowK === 'Bluebells' ? ramp('#2c3c8c #5c76d4 #9cb4f8')
          : ramp('#8a6a14 #d4a822 #f8d84a');
        for (let k = 0; k < 8; k++) {
          const x = R.int(1, n - 4), hy = horAt(x), y = R.int(Math.min(n - 4, hy + 6), n - 3);
          bg[(y - 1) * n + x] = pal[2]; bg[(y - 1) * n + x + 2] = pal[1];
          bg[y * n + x] = pal[1]; bg[y * n + x + 1] = pal[ls < 0 ? 2 : 1]; bg[y * n + x + 2] = pal[0];
          bg[(y + 1) * n + x + 1] = C.grass[0];
          if (meadowK === 'Clover' || meadowK === 'Red Poppies') bg[(y - 1) * n + x + 1] = pal[2];
        }
      }
      const fireflies = meadowK === 'Fireflies' || lightK === 'Starlit Night'
        ? Array.from({ length: 8 }, () => ({ x: R.range(3, n - 3), y: R.range(horBase - 4, n - 4), ph: R.range(0, TAU), sp: R.range(1.2, 2.6) })) : [];
      // Extra shown-only Meadow Accent baked onto ground
      if (grassDetK === 'Dew Pearls') {
        for (let k = 0; k < 12; k++) {
          const dx = 3 + ((k * 11 + seed) % (n - 6)), dy = Math.min(n - 2, horAt(dx) + 4 + ((k * 5 + seed) % 10));
          put(g0, dx, dy, hx('#f4fcff')); put(g0, dx + 1, dy, hx('#9ed8f2'));
        }
      } else if (grassDetK === 'Buttercups') {
        for (let k = 0; k < 10; k++) {
          const dx = 3 + ((k * 9 + seed) % (n - 6)), dy = Math.min(n - 2, horAt(dx) + 3 + ((k * 7 + seed) % 10));
          put(g0, dx, dy, hx('#ffe248')); put(g0, dx + 1, dy, hx('#f0b220')); put(g0, dx, dy - 1, hx('#fff698'));
        }
      } else if (grassDetK === 'Pink Daisies') {
        for (let k = 0; k < 9; k++) {
          const dx = 4 + ((k * 13 + seed) % (n - 8)), dy = Math.min(n - 2, horAt(dx) + 3 + ((k * 5 + seed) % 10));
          put(g0, dx, dy, hx('#ffe066')); put(g0, dx - 1, dy, hx('#ffb0cc')); put(g0, dx + 1, dy, hx('#ffb0cc')); put(g0, dx, dy - 1, hx('#ffd6e4'));
        }
      } else if (grassDetK === 'Seed Tufts') {
        for (let k = 0; k < 10; k++) {
          const dx = 3 + ((k * 11 + seed) % (n - 6)), dy = Math.min(n - 2, horAt(dx) + 2 + ((k * 6 + seed) % 10));
          put(g0, dx, dy, hx('#fff8ec')); put(g0, dx - 1, dy - 1, hx('#e6e2da')); put(g0, dx + 1, dy - 1, hx('#e6e2da'));
        }
      }

      // clocks
      const SEEDS = 28, clocks = [];
      const slots = Array.from({ length: nc }, (_, i) => i);
      for (let i = nc - 1; i > 0; i--) { const j = R.int(0, i); const tmp = slots[i]; slots[i] = slots[j]; slots[j] = tmp; }
      if (g.home) slots.splice(0, nc, 3, 0, 2, 1);
      for (let k = 0; k < nc; k++) {
        const near = k / Math.max(1, nc - 1), r = 3.6 + near * 3.6 + R.range(-0.4, 0.4);
        const hx0 = cl((slots[k] + 0.5 + R.range(-0.25, 0.25)) / nc * n, r + 2, n - r - 3);
        const hy = cl(horAt(hx0) - 4 - near * 12 + R.range(-3, 3), r + 3, horAt(hx0) - 3);
        const P = R.range(55, 75), u0 = g.home ? [0.55, 0.36, 0.08, 0.3][k % 4] : R.range(0.1, 0.85);
        const seeds = Array.from({ length: SEEDS }, (_, i) => ({ a: (i + R.range(-0.3, 0.3)) / SEEDS * TAU, h: R.range(0, 1), ph: R.range(0, TAU), sp: R.range(0.8, 1.25), rise: R.range(0.5, 1.4) }));
        clocks.push({ k, r, hx: hx0, hy, bx: hx0 + R.range(-4, 4), P, off: u0 * P, seeds, near, ph: R.range(0, TAU) });
      }
      clocks.sort((a, b) => a.near - b.near);

      const cyc = (c, t) => { const v = (t + c.off) / c.P, j = Math.floor(v); return [j, v - j]; };
      let puffT = -99, puffX = 25, puffY = 25, tapSeq = 0;
      const headAt = (c, t, u, drag, mx, my) => {
        const grow = u < 0.06 ? ease(u / 0.06) : u > 0.95 ? 1 - ease((u - 0.95) / 0.05) : 1;
        let bend = (gust(t) * 2.2 * WS + Math.sin(t * 0.8 + c.ph) * 0.5) * wdir * (0.6 + c.near * 0.5);
        if (t - puffT < 1.2) {
          const dd = Math.hypot(c.hx - puffX, c.hy - puffY);
          bend += Math.exp(-(t - puffT) * 2.8) * Math.sin((t - puffT) * 14) * (c.hx >= puffX ? 1 : -1) * cl(1 - dd / 32, 0.2, 1) * 3.2;
        }
        if (drag) {
          const dx = c.hx - mx, dy = c.hy - my, dd = Math.hypot(dx, dy);
          if (dd < 22) bend += (dx >= 0 ? 1 : -1) * (1 - dd / 22) * 4.2;
        }
        return [c.hx + bend, n + 4 - (n + 4 - c.hy) * (0.35 + 0.65 * grow) + Math.abs(bend) * 0.2];
      };
      const blown = new Map();
      const letGo = (c, j, i) => {
        const key = c.k * 100003 + j * 31 + i, b = blown.get(key);
        const s = c.seeds[i], base = (j + 0.36 + 0.56 * Math.pow(s.h, 0.85)) * c.P - c.off;
        const kk = Math.ceil((base - gp) / G), tg = kk * G + gp + s.h * 0.9;
        return b !== undefined && b < tg ? b : tg;
      };
      const flight = (s, x0, y0, t0, tau) => {
        const drift = (gustSum(t0 + tau) - gustSum(t0)) * 2.4 * WS + tau * 1.0 * WS;
        return [x0 + wdir * drift * s.sp + Math.sin(tau * 1.4 + s.ph) * 1.4, y0 - tau * s.rise * (0.6 + WS * 0.4) + Math.sin(tau * 0.9 + s.ph) * 1.2 - Math.min(tau, 1) * 1.5];
      };
      const PALE = mix(hx('#f4f0ea'), C.key, 0.25), TUFT = mix(hx('#fffef8'), C.key, 0.35), SHADE = mix(hx('#d8d6e2'), C.amb, 0.35), SEEDC = hx('#6a4a2a');
      const grassFront = Array.from({ length: 26 }, () => ({ x: R.range(-2, n + 2), h: R.range(6, 16), lean: R.range(-0.25, 0.25), ph: R.range(0, TAU) }));
      const extraSeeds = [];

      const chute = (x, y, tilt, lit) => {
        const xx = Math.round(x), yy = Math.round(y), tl = tilt > 0.4 ? 1 : tilt < -0.4 ? -1 : 0, tc = lit ? TUFT : PALE;
        put(g, xx - 1 + tl, yy - 2, tc); put(g, xx + tl, yy - 2, TUFT); put(g, xx + 1 + tl, yy - 2, tc);
        put(g, xx, yy - 1, mix(d[cl(yy - 1, 0, n - 1) * n + cl(xx, 0, n - 1)], PALE, 0.65)); put(g, xx, yy, SEEDC);
      };

      return (t) => {
        const drag = g.input.down && g.input.inside;
        const mx = drag ? g.input.x * n : -99, my = drag ? g.input.y * n : -99;
        // taps: breath puff blowing seeds off nearest clock + joyful burst of soaring parachute seeds
        for (const tp of g.input.taps()) {
          puffT = t; puffX = tp.x * n; puffY = tp.y * n; tapSeq++;
          let best = null, bd = 1e9;
          for (const c of clocks) { const [j, u] = cyc(c, t); if (u < 0.24 || u > 0.95) continue; const [x, y] = headAt(c, t, u, false, 0, 0), dd = Math.hypot(x - puffX, y - puffY); if (dd < bd) { bd = dd; best = c; } }
          if (best) {
            const [j] = cyc(best, t);
            best.seeds.forEach((s, i) => { if (letGo(best, j, i) > t && hash(i, j, seed + tapSeq) < 0.65) blown.set(best.k * 100003 + j * 31 + i, t + s.h * 0.35); });
          }
          const ox = best ? best.hx : puffX, oy = best ? best.hy : puffY;
          for (let i = 0; i < 10; i++) {
            const a = (hash(tapSeq, i, seed) - 0.5) * 1.8, dir0 = ox >= puffX ? 1 : -1;
            extraSeeds.push({ x: ox + (hash(i, 1, seed) - 0.5) * 4, y: oy + (hash(i, 2, seed) - 0.5) * 4, vx: dir0 * (5 + hash(i, tapSeq, seed + 4) * 9), vy: -3 - hash(tapSeq, i, seed + 8) * 6 + Math.sin(a) * 2, t0: t, ph: hash(i, 5, seed) * TAU });
          }
        }
        // dragging near clocks strips seeds continuously into swirling wind
        if (drag) {
          for (const c of clocks) {
            const [j, u] = cyc(c, t);
            if (u < 0.26 || u > 0.95) continue;
            const [hx0, hy0] = headAt(c, t, u, true, mx, my);
            if (Math.hypot(hx0 - mx, hy0 - my) < c.r + 7) {
              const i = ((t * 12) | 0) % SEEDS;
              if (letGo(c, j, i) > t) blown.set(c.k * 100003 + j * 31 + i, t);
            }
          }
        }
        d.set(bg);
        // stems and heads
        for (const c of clocks) {
          const [j, u] = cyc(c, t), [hx0, hy0] = headAt(c, t, u, drag, mx, my), r = c.r;
          const sw = c.near > 0.5 ? 2 : 1;
          for (let i = 0; i <= 40; i++) {
            const s = i / 40, x = c.bx + (hx0 - c.bx) * s + (hx0 - c.hx) * s * (1 - s) * 0.8, y = n + 2 + (hy0 - n - 2) * s;
            const xx = Math.round(x), yy = Math.round(y);
            put(g, xx, yy, STEM[sw === 2 ? 1 : 0]); if (sw === 2) put(g, xx + ls, yy, STEM[2]);
          }
          const hx1 = Math.round(hx0), hy1 = Math.round(hy0);
          if (u < 0.06 || (u >= 0.16 && u < 0.24)) {
            const tall = u >= 0.16 ? 5 : 3;
            for (let q = 0; q < tall; q++) { const wq = q > 0 && q < tall - 1 ? 1 : 0; for (let e = -wq; e <= 1; e++) put(g, hx1 + e, hy1 - q, e === (ls < 0 ? -wq : 1) ? STEM[3] : STEM[q === 0 ? 1 : 2]); }
            put(g, hx1 - 1, hy1, STEM[1]); put(g, hx1 + 2, hy1, STEM[1]);
            if (u >= 0.16) { put(g, hx1, hy1 - tall, PALE); put(g, hx1 + 1, hy1 - tall + 1, PALE); }
            continue;
          }
          if (u < 0.16) {
            const fr = Math.max(2.2, r * 0.62);
            K.ell(g, hx0, hy0, fr, fr * 0.75, (x, y, nx, ny) => { const rr = nx * nx + ny * ny, a = Math.atan2(ny, nx); if (rr > 0.6 && Math.sin(a * 7) < -0.2) return 0; return rr < 0.15 ? DAND_YEL[1] : rr > 0.6 ? (ny > 0.2 ? DAND_YEL[1] : DAND_YEL[2]) : nx * ls > 0 && ny < 0.3 ? DAND_YEL[3] : DAND_YEL[2]; });
            put(g, hx1 - 1, Math.round(hy0 + fr * 0.75), STEM[1]); put(g, hx1 + 1, Math.round(hy0 + fr * 0.75), STEM[1]);
            continue;
          }
          const open = u < 0.3 ? ease((u - 0.24) / 0.06) : 1, R2 = Math.max(1.8, r * open);
          let left = 0;
          for (let i = 0; i < SEEDS; i++) if (letGo(c, j, i) > t) left++;
          K.ell(g, hx0, hy0, R2 - 0.5, R2 - 0.5, (x, y, nx, ny) => mix(d[y * n + x], nx * ls > 0.1 ? PALE : SHADE, (0.22 + 0.42 * left / SEEDS) * (1 - (nx * nx + ny * ny) * 0.42)));
          for (let i = 0; i < SEEDS; i++) {
            if (letGo(c, j, i) <= t) continue;
            const s = c.seeds[i], ca = Math.cos(s.a), sa = Math.sin(s.a), lit = ca * ls > 0.25 || sa < -0.6;
            for (let q = 1; q < R2 - 0.5; q++) { const x = Math.round(hx0 + ca * q), y = Math.round(hy0 + sa * q), ii = y * n + x; if (x >= 0 && x < n && y >= 0 && y < n) d[ii] = mix(d[ii], PALE, 0.38); }
            put(g, Math.round(hx0 + ca * R2), Math.round(hy0 + sa * R2), lit ? TUFT : mix(PALE, SHADE, 0.5));
            put(g, Math.round(hx0 + ca * (R2 - 0.9)), Math.round(hy0 + sa * (R2 - 0.9)), lit ? PALE : SHADE);
          }
          put(g, hx1, hy1, mix(SEEDC, C.key, 0.2)); if (left < SEEDS * 0.6) { put(g, hx1 + 1, hy1, SEEDC); put(g, hx1, hy1 + 1, mix(SEEDC, C.amb, 0.3)); }
        }
        // foreground swaying grass blades
        for (const b of grassFront) {
          const bend = (gust(t) * 1.6 * WS + Math.sin(t * 1.1 + b.ph) * 0.6) * wdir + (drag && Math.abs(b.x - mx) < 16 ? (b.x >= mx ? 1.5 : -1.5) : 0);
          for (let q = 0; q < b.h; q++) { const k = q / b.h, x = Math.round(b.x + (b.lean * b.h + bend) * k * k), y = n - 1 - q; put(g, x, y, q > b.h - 3 ? C.grass[3] : C.grass[1]); if (q > 2) put(g, x, y, q > b.h * 0.5 ? mix(C.grass[2], C.key, 0.2) : C.grass[1]); }
        }
        // fireflies on Fireflies meadow or Starlit Night
        for (const f of fireflies) {
          const fx = cl(f.x + Math.sin(t * f.sp + f.ph) * 3.5, 2, n - 3);
          const fy = cl(f.y + Math.cos(t * f.sp * 0.8 + f.ph) * 2.2, 6, n - 3);
          const gl = 0.4 + 0.6 * Math.abs(Math.sin(t * 2.4 + f.ph));
          blendAt(g, fx, fy, hx('#ffe67a'), gl);
        }
        // tap breath puff ribbon
        if (t - puffT < 0.65) {
          const u = (t - puffT) / 0.65;
          for (let q = -4; q <= 4; q++) {
            blendAt(g, puffX + u * 10 * wdir + q * 0.6, puffY + Math.sin(q * 0.7) * 2, TUFT, (1 - u) * 0.75);
          }
          ringAt(g, puffX, puffY, 1.5 + u * 7, TUFT, (1 - u) * 0.5);
        }
        // swirling wind ribbons while dragging
        if (drag) {
          for (let r = 0; r < 2; r++) {
            const an0 = t * 5 + r * Math.PI;
            for (let q = 0; q < 7; q++) {
              const a = an0 + q * 0.45, rad = 2.5 + q * 0.8;
              blendAt(g, mx + Math.cos(a) * rad, my + Math.sin(a) * rad * 0.7, TUFT, 0.75 - q * 0.08);
            }
          }
        }
        // airborne seeds from clock cycle
        for (const c of clocks) {
          const [j] = cyc(c, t);
          for (let jj = j - 1; jj <= j; jj++) for (let i = 0; i < SEEDS; i++) {
            const tg = letGo(c, jj, i), tau = t - tg;
            if (tau < 0 || tau > 22) continue;
            const s = c.seeds[i], u0 = ((tg + c.off) / c.P) - jj, [hx0, hy0] = headAt(c, tg, u0, false, 0, 0);
            let [x, y] = flight(s, hx0 + Math.cos(s.a) * c.r, hy0 + Math.sin(s.a) * c.r, tg, tau);
            if (drag) {
              const dx = x - mx, dy = y - my, dd = Math.hypot(dx, dy);
              if (dd < 18 && dd > 0.5) { x += (-dy / dd) * 2.5; y += (dx / dd) * 2.0 - 1.2; }
            }
            if (x < -3 || x > n + 3 || y < -3) continue;
            chute(x, y, Math.sin(tau * 1.4 + s.ph) * wdir, Math.hypot(x - sunX, y - sunY) < 18);
          }
        }
        // extra burst seeds from taps
        for (let i = extraSeeds.length - 1; i >= 0; i--) {
          const p = extraSeeds[i], age = t - p.t0;
          if (age > 4.5) { extraSeeds.splice(i, 1); continue; }
          let px = p.x + p.vx * age + Math.sin(age * 2.2 + p.ph) * 1.5;
          let py = p.y + p.vy * age + Math.cos(age * 1.6 + p.ph) * 1.1;
          if (drag) { px += (mx - px) * 0.12; py += (my - py) * 0.12; }
          if (px >= -2 && px <= n + 2 && py >= -2 && py <= n + 2) chute(px, py, Math.sin(age * 2 + p.ph), true);
        }
        // Extra shown-only Sky Visitor
        if (skyVisK === 'Soft Clouds') {
          const clC = mix(C.sky[C.sky.length - 1], hx('#ffffff'), 0.65);
          for (let k = 0; k < 2; k++) {
            const cx0 = ((k * 26 + t * 0.9 * wdir) % (n + 14) + (n + 14)) % (n + 14) - 7;
            const cy0 = 5 + k * 5;
            K.ell(g, cx0, cy0, 5.5, 2.0, clC); K.ell(g, cx0 - 2, cy0 - 1, 3.2, 1.8, clC);
          }
        } else if (skyVisK === 'Distant Flock') {
          const bc = C.ink;
          for (let k = 0; k < 4; k++) {
            const bx0 = ((k * 7 + t * 3.8 * wdir + 12) % (n + 8) + (n + 8)) % (n + 8) - 4;
            const by0 = Math.round(6 + (k & 1) * 3 + Math.sin(t * 2.5 + k) * 1.2);
            const fl = Math.sin(t * 7 + k * 1.5) > 0 ? -1 : 1;
            put(g, bx0, by0, bc); put(g, bx0 - 1, by0 + fl, bc); put(g, bx0 + 1, by0 + fl, bc);
          }
        } else if (skyVisK === 'Drifting Kite') {
          const kx0 = Math.round((sunX < n / 2 ? n - 10 : 10) + Math.sin(t * 1.6) * 2.2), ky0 = Math.round(9 + Math.cos(t * 1.9) * 1.4);
          put(g, kx0, ky0 - 1, hx('#e8463e')); put(g, kx0 - 1, ky0, hx('#f8cc3a')); put(g, kx0, ky0, hx('#e8463e')); put(g, kx0 + 1, ky0, hx('#f8cc3a')); put(g, kx0, ky0 + 1, hx('#e8463e'));
          for (let q = 1; q <= 4; q++) put(g, kx0 - q * wdir, ky0 + 1 + q + Math.round(Math.sin(t * 6 + q) * 0.6), q & 1 ? hx('#fff4dc') : hx('#e8463e'));
        } else if (skyVisK === 'Star Sparkle') {
          for (let k = 0; k < 5; k++) {
            const sx0 = 6 + ((k * 11 + seed) % (n - 12)), sy0 = 3 + ((k * 5 + seed) % Math.max(4, horBase - 9));
            if (Math.sin(t * 3 + k * 1.7) > 0.1) { put(g, sx0, sy0, hx('#ffffff')); put(g, sx0 - 1, sy0, C.key); put(g, sx0 + 1, sy0, C.key); }
          }
        }
        // Sub-legendary Rare Find overlays for Dandelion Clocks
        if (rf.tier === 1) {
          // Rare · Golden Wish Seed drifting serenely across the upper sky trailing golden starlight!
          const gx = (((t * 3.8 * wdir + 18) % (n + 8)) + (n + 8)) % (n + 8) - 4;
          const gy = Math.round(10 + Math.sin(t * 1.7) * 3.5);
          const g1 = hx('#f4c430'), g2 = hx('#fff498'), wh = hx('#ffffff');
          put(g, Math.round(gx) - 2, gy - 2, g1); put(g, Math.round(gx) - 1, gy - 2, g2); put(g, Math.round(gx), gy - 3, wh); put(g, Math.round(gx) + 1, gy - 2, g2); put(g, Math.round(gx) + 2, gy - 2, g1);
          put(g, Math.round(gx), gy - 1, g2); put(g, Math.round(gx), gy, g1); put(g, Math.round(gx), gy + 1, hx('#c27c18'));
          for (let q = 1; q <= 3; q++) put(g, Math.round(gx - wdir * q * 2.5), gy + Math.round(Math.sin(t * 5 + q) * 1.2), q === 1 ? wh : g2);
        } else if (rf.tier === 2) {
          // Secret · Meadow Dragonfly darting & hovering over the clocks with pearlescent wings!
          const dx0 = Math.round(n * 0.5 + Math.cos(t * 1.4) * 14);
          const dy0 = Math.round(Math.max(7, horBase - 14) + Math.sin(t * 2.7) * 3.2);
          const dir = -Math.sin(t * 1.4) >= 0 ? 1 : -1;
          const flap = ((t * 14) | 0) & 1;
          const b0 = hx('#1a66b8'), b1 = hx('#3ac4f0'), b2 = hx('#ffe268');
          // Slender sapphire & gold tail + thorax + eyes
          put(g, dx0 - dir * 3, dy0, b0); put(g, dx0 - dir * 2, dy0, b1); put(g, dx0 - dir, dy0, b0);
          put(g, dx0, dy0, b1); put(g, dx0 + dir, dy0, b2); put(g, dx0 + dir * 2, dy0, hx('#16141c'));
          // Four flickering translucent wings
          const w1 = dy0 - 1 - flap, w2 = dy0 + 1 + flap;
          put(g, dx0, w1, hx('#e6fbff')); put(g, dx0 - dir, w1, hx('#ffffff'));
          put(g, dx0, w2, hx('#bceeff')); put(g, dx0 - dir, w2, hx('#e6fbff'));
        }
      };
    },
  });
})();

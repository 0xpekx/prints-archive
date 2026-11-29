// Daily issue: from collections-replacements/lab/public/js/p67-handmade.js (server/tools/import-daily-issue.mjs), its counted pieces only
// Lab · Handmade: things being made by hand, drawn big in chunky cells: a scarf growing on two needles in a
// cozy nook, a sewing machine stitching in a sunlit workshop, a pot rising on a potter's wheel. Each is always
// gently moving, answers taps and drags, and rolls 3 transformative 1/400 Legendary editions. Uses U.K4.
(function () {
  'use strict';
  const Math = window.Math;
  const P = window.Proto, U = P.U, X = U.X, K = U.K4;
  const add = def => P.addPixel(Object.assign({ set: 4, fam: 'Handmade' }, def));
  const T = (g, k, v) => (g.trait ? g.trait(k, v) : v);
  const { mixPk: mix, put, rect } = X;
  const TAU = Math.PI * 2, hx = K.hx, pal = K.pal, WHITE = 0xffffffff;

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

  const choose = (g, R, home, opts) => { const v = wpick(R, opts); return g.home ? home : v; };
  const mixU = (seed, k) => { let h = Math.imul(seed ^ Math.imul(k, 0x9e3779b1), 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); h ^= h >>> 16; h = Math.imul(h ^ k, 0x27d4eb2f); h ^= h >>> 15; return (h >>> 0) / 4294967296; };
  const chooseU = (g, u, home, opts) => { if (g.home) return home; let sum = 0; for (const o of opts) sum += o[1]; let r = u * sum; for (const o of opts) { r -= o[1]; if (r < 0) return o[0]; } return opts[0][0]; };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const frac = v => v - Math.floor(v);
  const ease = v => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };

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
  const rod = (g, x0, y0, x1, y1, lit, dark) => X.line(g, x0, y0, x1, y1, (x, y) => { put(g, x, y, lit); put(g, x, y + 1, dark); });
  const addSpark = (arr, x, y, vx, vy, col, life) => { if (arr.length < 36) arr.push({ x, y, vx, vy, col, life, max: life }); };

  // =========================================================================================================
  // 1. KNITTING
  // Light: one warm source off to one side (lamp, hearth fire, afternoon window, or candle) pooling across
  // the chair/nook and rimming the scarf, needles and yarn ball; shadows sink to deep dusky room ambient.
  // Legendaries: Starloom (cosmic constellation loom), Emberknit (molten forge weave), Frostweave (aurora ice).
  // =========================================================================================================
  const KN_LIGHT = {
    Lamp:   { key: hx('#ffc878'), amb: hx('#181324'), sink: 0.40, lx: -0.15, ly: -0.2, warm: 0.12 },
    Fire:   { key: hx('#ff9a52'), amb: hx('#1a0e18'), sink: 0.46, lx: -0.20, ly: 1.05, warm: 0.22 },
    Window: { key: hx('#fff2da'), amb: hx('#242c46'), sink: 0.20, lx: 1.15,  ly: -0.1, warm: 0.04 },
    Candle: { key: hx('#ffd882'), amb: hx('#121022'), sink: 0.54, lx: 1.10,  ly: 0.35, warm: 0.18 },
  };
  const KN_CHAIR = {
    Green:   pal('#16261e #22402e #34603f #4e8052 #7aa46c'),
    Rose:    pal('#2c1620 #4c2632 #723a46 #985660 #c48480'),
    Mustard: pal('#2e2010 #523a16 #7c5a20 #a47e30 #d0aa52'),
    Blue:    pal('#141a2e #222e4c #34466c #4e6690 #7e96b6'),
    Plum:    pal('#20142a #362042 #50305c #6e4a78 #9a76a0'),
  };
  const KN_WALL = pal('#1b1522 #281f2c #392c38');
  const KN_WOOD = pal('#2a1810 #4c2c1a #764a28 #a47240 #d2a266');
  const KN_YARN = {
    Berry:  ['#c8364a', '#f2e4c8'],
    Sea:    ['#e6eee6', '#2a8c94', '#24365e'],
    Autumn: ['#e2a830', '#c2522a', '#f0dcb0'],
    Candy:  ['#f07ea2', '#f4f0e0', '#6ec4c8'],
    Forest: ['#3e7a4a', '#ece0c0', '#9a3a30'],
    Night:  ['#2e3a72', '#f2d06a', '#e6e2d6'],
  };
  const KN_NEEDLE = {
    Wood:   { s: pal('#4a2a14 #8a5428 #c08848 #f0c888'), knob: pal('#5a1a14 #a8342a #e8705a') },
    Bamboo: { s: pal('#5a4a1e #a08a46 #d8c27a #fcecb0'), knob: pal('#3a2a14 #6a4a26 #9a7040') },
    Steel:  { s: pal('#3a3e4a #7a8090 #c0c6d0 #f4f6fa'), knob: pal('#1a3a5a #2e6a9a #6aa8d8') },
    Pink:   { s: pal('#6a2a46 #b0507a #e88aae #ffd0e2'), knob: pal('#4a1a32 #8a2e56 #c85486') },
  };
  const KN_COMP = {
    'Ginger Cat': { kind: 'cat', fur: pal('#4a1e0a #9a4a1a #d47a34 #f4a860'), toe: hx('#7a3412'), stripe: true, eye: hx('#b8d442') },
    'Tuxedo Cat': { kind: 'cat', fur: pal('#12101c #201e2e #343044 #524c66'), toe: hx('#0e0c18'), paw: pal('#8a8694 #c8c4cc #eeeaf0 #fffcf8'), eye: hx('#f0c040') },
    'Grey Tabby': { kind: 'cat', fur: pal('#242632 #4c4e5e #7c7e8e #b0b2be'), toe: hx('#363846'), stripe: true, eye: hx('#8ec852') },
    'Cream Cat':  { kind: 'cat', fur: pal('#6a5440 #b49a7a #e4cfac #fff0d6'), toe: hx('#8a6e52'), stripe: false, eye: hx('#5aa8e0') },
    'Barn Owl':   { kind: 'owl', fur: pal('#48382a #886c4e #caa87c #f6ead4'), toe: hx('#5a4228'), eye: hx('#f2a830'), face: hx('#faf2e4') },
    'Red Fox':    { kind: 'fox', fur: pal('#3a140c #8a2c14 #ce5222 #f28848'), toe: hx('#1c141c'), paw: pal('#1a141c #2e242e #463a46 #645664'), eye: hx('#f4c438'), cheek: hx('#f6ead6') },
  };
  const KN_V = ['LLssDD', 'sLLDDs', 'ssLDss'];

  add({
    name: 'Knitting', countTraits: ["Light","Companion","Rare Find"], seed: 0, sizes: [50], fps: 12,
    interactive: 'Tap upper needles for a rapid stitch burst or lower seat to bat the yarn ball; hold and drag to swing the yarn ball and tease your companion.',
    recipe: 'A handmade scarf growing stitch by stitch on two needles across four cozy settings (wingback armchair, hearthside, window nook, or porch rocker), with varied knit patterns (stockinette, fair isle, cable, lace) and a curious companion batting the yarn ball. Tap to stitch or swat; hold and drag to dangle the yarn. Includes 3 transformative 1/400 Legendary editions.',
    make(R, U, g) {
      const { n, d } = g, seed = R.int(1, 99999);
      const leg = legOf(g, 'Knitting', ['Starloom', 'Emberknit', 'Frostweave']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');

      // Always roll standard R parameters deterministically first (never shifted by leg)
      const settingK = chooseU(g, mixU(seed, 10), 'Armchair', [['Armchair', 36], ['Hearthside', 26], ['Window Nook', 24], ['Porch Rocker', 14]]);
      const lightK = chooseU(g, mixU(seed, 11), 'Lamp', [['Lamp', 34], ['Fire', 26], ['Window', 26], ['Candle', 14]]);
      const yarnK = chooseU(g, mixU(seed, 12), 'Berry', [['Berry', 20], ['Sea', 18], ['Autumn', 18], ['Candy', 16], ['Forest', 16], ['Night', 12]]);
      const stitchK = chooseU(g, mixU(seed, 13), 'Stockinette', [['Stockinette', 42], ['Fair Isle', 26], ['Cable', 20], ['Lace', 12]]);
      const chairK = choose(g, R, 'Green', [['Green', 22], ['Rose', 22], ['Mustard', 20], ['Blue', 20], ['Plum', 16]]);
      const needK = choose(g, R, 'Wood', [['Wood', 34], ['Bamboo', 24], ['Steel', 24], ['Pink', 18]]);
      const compK = choose(g, R, 'Ginger Cat', [['Ginger Cat', 32], ['Tuxedo Cat', 24], ['Grey Tabby', 20], ['Cream Cat', 12], ['Barn Owl', 7], ['Red Fox', 5]]);

      const cols = g.home ? 4 : R.pick([3, 4, 4]), sw = cols * 6;
      const scx = Math.round(n / 2 + (g.home ? -3 : R.range(-4, 4))), sx0 = scx - (sw >> 1), y0 = g.home ? 15 : R.int(13, 17);
      const side = g.home ? 1 : R.sign(), br = g.home ? 5.5 : R.range(4.6, 6.0);
      const seatY = g.home ? 37 : R.int(35, 38), armW = g.home ? 8 : R.int(7, 9);
      const rate = g.home ? 1.6 : R.range(1.3, 1.9);
      const rows0 = g.home ? 5 : R.int(2, 11);
      const ybStd = KN_YARN[yarnK].map(hx), order = ybStd.map((_, k) => k);
      const sn = ybStd.length * R.int(1, 2) + (ybStd.length === 2 ? 2 : 0);
      if (!g.home) for (let k = order.length - 1; k > 0; k--) { const j = R.int(0, k); [order[k], order[j]] = [order[j], order[k]]; } else R.int(0, 1);
      const stripes = [];
      for (let k = 0; k < sn; k++) { const w = g.home ? [3, 1, 2, 1][k % 4] : R.pick([1, 1, 2, 2, 3]); for (let q = 0; q < w; q++) stripes.push(order[k % ybStd.length]); }

      // Legendary theme overrides rolled exclusively from leg.R
      let legT1 = '', legT2 = '', legT3 = '';
      if (leg) {
        if (leg.id === 0) {
          legT1 = wpick(leg.R, [['Aurora Violet', 35], ['Solar Gold', 33], ['Orion Teal', 32]]);
          legT2 = wpick(leg.R, [['Ringed Planet', 36], ['Comet Core', 32], ['Crescent Moon', 32]]);
          legT3 = wpick(leg.R, [['Gemini', 34], ['Lyra', 33], ['Cassiopeia', 33]]);
          T(g, 'Nebula', legT1); T(g, 'Orb', legT2); T(g, 'Chart', legT3);
        } else if (leg.id === 1) {
          legT1 = wpick(leg.R, [['Solar Forge', 36], ['Blue Kiln', 32], ['Crimson Magma', 32]]);
          legT2 = wpick(leg.R, [['Iron Anvil', 34], ['Obsidian Grate', 33], ['Basalt Arch', 33]]);
          legT3 = wpick(leg.R, [['Molten Chain', 35], ['Lava Braid', 33], ['Dragon Scale', 32]]);
          T(g, 'Flame', legT1); T(g, 'Hearth', legT2); T(g, 'Weave', legT3);
        } else {
          legT1 = wpick(leg.R, [['Glacier Cyan', 35], ['Boreal Rose', 33], ['Arctic Violet', 32]]);
          legT2 = wpick(leg.R, [['Snowflake Lace', 35], ['Prism Diamond', 33], ['Hoarfrost', 32]]);
          legT3 = wpick(leg.R, [['Ice Arch', 35], ['Pine Frost', 33], ['Frozen Bay', 32]]);
          T(g, 'Aurora', legT1); T(g, 'Crystal', legT2); T(g, 'Alcove', legT3);
        }
      } else {
        T(g, 'Setting', settingK); T(g, 'Light', lightK); T(g, 'Yarn', yarnK); T(g, 'Stitch', stitchK); T(g, 'Companion', compK);
      }
      const rf = leg ? { tier: 0, label: 'None', R: null } : rareOf(g, 'Knitting', 'Gold Stitch Charm', 'Steaming Tea Mug');
      if (!leg) T(g, 'Rare Find', rf.label);

      // Build lighting, palette ramps, needles, companion, and precomputed background
      let L = KN_LIGHT[lightK];
      let sink = c => mix(mix(c, L.key, L.warm), L.amb, L.sink), sinkR = r => r.map(sink);
      let F = sinkR(KN_CHAIR[chairK]), wall = sinkR(KN_WALL), WD = sinkR(KN_WOOD);
      let N = KN_NEEDLE[needK], C = KN_COMP[compK];
      let ink = mix(F[0], hx('#0c0814'), 0.62);
      let ls = L.lx < 0 ? -1 : 1;
      let lpx = L.lx < 0 ? -5 : n + 5, lpy = L.ly > 0.5 ? n + 3 : -4;
      const rampOf = c => { const t = K.tones(c); return [mix(mix(t[1], t[2], 0.25), L.amb, 0.3), mix(mix(t[1], t[2], 0.6), L.amb, 0.12), mix(t[2], L.key, 0.18), mix(mix(t[3], WHITE, 0.25), L.key, 0.3)]; };
      let YR = ybStd.map(rampOf);
      let legPalette = null;

      const bg = new Uint32Array(n * n), g0 = { n, d: bg };
      const fireEmbers = [], stars = [], snowFlakes = [];

      if (leg && leg.id === 0) {
        // ---- LEGENDARY 0: STARLOOM ----
        const nebMap = {
          'Aurora Violet': { sky: pal('#070818 #10102c #1c1846 #322464 #5c3a8c'), key: hx('#e8c8ff'), amb: hx('#0b0a20'), y: ['#9a68e8', '#f6dc88', '#78d8e8'] },
          'Solar Gold':    { sky: pal('#0a0814 #181024 #2c1836 #4e2a3c #8c4e3a'), key: hx('#ffe296'), amb: hx('#100a1a'), y: ['#f4b848', '#fff0c0', '#e06c58'] },
          'Orion Teal':    { sky: pal('#060c18 #0c182c #142c44 #1e4c64 #3c8092'), key: hx('#b8f4ff'), amb: hx('#08101c'), y: ['#4ac8d8', '#f2e8b8', '#6a8cf0'] },
        };
        const NP = nebMap[legT1];
        legPalette = NP;
        L = { key: NP.key, amb: NP.amb, sink: 0.12, lx: -0.3, ly: -0.2, warm: 0.1 };
        ls = -1; ink = hx('#080818');
        YR = NP.y.map(c => { const t = K.tones(hx(c)); return [mix(t[0], NP.amb, 0.45), t[1], mix(t[2], NP.key, 0.2), mix(t[3], WHITE, 0.35)]; });
        N = { s: pal('#383e60 #7c88b8 #c8d4f0 #fff8e0'), knob: pal('#5a4618 #c89c36 #ffe688') };
        C = { kind: 'cat', fur: pal('#141430 #242654 #444a8a #9aa8e8'), toe: hx('#0c0e24'), eye: NP.key, stripe: false };
        // Precompute nebula background + constellation chart
        const tilt = legT3 === 'Gemini' ? 0.55 : legT3 === 'Lyra' ? -0.5 : 0.2;
        const bandOff = legT3 === 'Gemini' ? -4 : legT3 === 'Lyra' ? 5 : 0;
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          const dBand = Math.abs((y - n * 0.48 - bandOff) + (x - n * 0.5) * tilt);
          const wv = Math.sin(x * 0.16 + y * 0.08) * 3 + Math.cos(y * 0.22 - x * 0.1) * 2;
          const v = clamp(3.8 - Math.abs(dBand + wv) / 6.5 + (X.dith4(x, y) - 0.5) * 0.65, 0, 4);
          bg[y * n + x] = NP.sky[Math.floor(v)];
        }
        // Constellation lines & stars
        const charts = {
          Gemini: [[6, 8], [14, 12], [20, 6], [34, 9], [43, 14], [38, 25], [8, 28], [44, 34]],
          Lyra:   [[8, 10], [16, 6], [24, 11], [15, 18], [38, 8], [44, 18], [36, 28], [45, 36]],
          Cassiopeia: [[5, 16], [13, 9], [22, 15], [32, 8], [43, 14], [8, 32], [42, 30]],
        };
        const pts = charts[legT3];
        for (let k = 0; k < pts.length - 1; k++) {
          if (k === 3) continue;
          X.line(g0, pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], (x, y, i) => { if (i % 2 === 0) put(g0, x, y, mix(bg[y * n + x], NP.key, 0.28)); });
        }
        for (const [px, py] of pts) { put(g0, px, py, WHITE); put(g0, px - 1, py, NP.key); put(g0, px + 1, py, NP.key); put(g0, px, py - 1, NP.key); put(g0, px, py + 1, NP.key); }
        // Astral seat arc (orbital track where the orb glides)
        for (let x = 2; x < n - 2; x++) {
          const ay = Math.round(seatY + 5 + Math.sin((x / n) * Math.PI) * 3);
          if (ay < n) { put(g0, x, ay, mix(NP.sky[2], NP.key, 0.35)); if (ay + 1 < n) put(g0, x, ay + 1, NP.sky[1]); }
        }
        for (let k = 0; k < 24; k++) stars.push({ x: Math.floor(K.hash(k, 41, seed) * n), y: Math.floor(K.hash(k, 42, seed) * (n - 4)), ph: K.hash(k, 43, seed) * TAU });
      } else if (leg && leg.id === 1) {
        // ---- LEGENDARY 1: EMBERKNIT ----
        const flMap = {
          'Solar Forge':   { hot: pal('#2c1010 #6e1e12 #c84c18 #f69c28 #fff0a4'), bg: pal('#140c10 #241418 #3a1e20 #582a24'), key: hx('#ffb848'), amb: hx('#160a0e') },
          'Blue Kiln':     { hot: pal('#101428 #1c325e #2e6cb0 #5ec4ec #e8faff'), bg: pal('#0e101c #1a1e30 #282e46 #3c4866'), key: hx('#82e2ff'), amb: hx('#0c0e1a') },
          'Crimson Magma': { hot: pal('#260a10 #66101c #b8222e #f05c38 #ffda88'), bg: pal('#160a0e #281016 #3e1820 #602226'), key: hx('#ff7a48'), amb: hx('#160a0e') },
        };
        const FP = flMap[legT1];
        legPalette = FP;
        L = { key: FP.key, amb: FP.amb, sink: 0.18, lx: 0, ly: 1, warm: 0.2 };
        ls = -1; ink = hx('#120a0e');
        YR = [FP.hot.slice(1, 5), [FP.hot[0], FP.hot[1], FP.hot[2], FP.hot[3]]];
        N = { s: pal('#1c181e #3a343c #665e68 #ffb868'), knob: pal('#3e1410 #a4341a #ffd468') };
        C = { kind: 'fox', fur: pal('#1a1014 #4a1c14 #a83e1c #ff9c40'), toe: hx('#140a0e'), paw: pal('#2a1210 #7a2614 #d85a20 #ffbe58'), eye: FP.hot[4], cheek: FP.hot[3] };
        // Precompute volcanic forge / hearth backdrop
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          let c;
          if (y < seatY) {
            if (legT2 === 'Obsidian Grate') {
              const gx = (x % 7) === 0 || (y % 7) === 0;
              c = gx ? FP.bg[0] : FP.bg[clamp(Math.floor(1 + (y / seatY) * 2.3), 1, 3)];
              if (!gx && y > 18 && ((x + y) % 7 === 3)) c = mix(c, FP.hot[2], 0.35);
            } else if (legT2 === 'Basalt Arch') {
              const dist = Math.hypot((x - n / 2) * 0.9, y - seatY + 4);
              c = dist < 17 ? FP.hot[clamp(Math.floor(3 - dist / 6), 0, 2)] : FP.bg[clamp(Math.floor(((x >> 2) + (y >> 2)) & 1), 0, 1)];
            } else {
              // Iron Anvil forge bricks
              const row = y >> 2, bx = (x + (row & 1) * 4) % 8;
              const mortar = (y & 3) === 0 || bx === 0;
              c = mortar ? FP.bg[0] : FP.bg[clamp(Math.floor(1 + (y / seatY) * 2.1 + (K.hash(x >> 3, row, seed) - 0.5)), 1, 3)];
            }
          } else {
            // Heavy forged anvil / iron hearth ledge
            c = y === seatY ? FP.hot[2] : y === seatY + 1 ? FP.bg[2] : y < seatY + 6 ? FP.bg[1] : FP.bg[0];
          }
          bg[y * n + x] = c;
        }
        K.glow(g0, n * 0.5, seatY - 2, 26, FP.key, 5, 0.35);
        for (let k = 0; k < 16; k++) fireEmbers.push({ x: 4 + K.hash(k, 51, seed) * (n - 8), y: K.hash(k, 52, seed) * n, sp: 6 + K.hash(k, 53, seed) * 10 });
      } else if (leg && leg.id === 2) {
        // ---- LEGENDARY 2: FROSTWEAVE ----
        const auMap = {
          'Glacier Cyan':  { sky: pal('#071020 #0d1c34 #152e4c #1e4666'), aur: pal('#144c68 #2c98ae #6ee8e2 #d6fffc'), ice: pal('#183254 #2e5c86 #5ca0c8 #a4dcf6 #eefaff'), key: hx('#c4f8ff'), amb: hx('#091326') },
          'Boreal Rose':   { sky: pal('#0d0d22 #181434 #281c4a #3e285c'), aur: pal('#5e2256 #a8427a #ea82ae #ffd8e8'), ice: pal('#202a52 #42548a #788cc8 #bad0fa #f4f6ff'), key: hx('#ffd8ec'), amb: hx('#0e0d22') },
          'Arctic Violet': { sky: pal('#080b20 #121636 #1e2252 #303470'), aur: pal('#382c7e #6c58c4 #a890f6 #e6dcff'), ice: pal('#1a2c54 #38588e #6c96cc #b4d4fa #f2f8ff'), key: hx('#dcd4ff'), amb: hx('#0a0d22') },
        };
        const AP = auMap[legT1];
        legPalette = AP;
        L = { key: AP.key, amb: AP.amb, sink: 0.14, lx: 1, ly: -0.3, warm: 0.08 };
        ls = 1; ink = hx('#091224');
        // Rich, high-contrast frost-knit yarn ramps (deep glacier blue + vivid aurora ribbon) so stitches pop crisply
        YR = [[AP.ice[0], AP.ice[1], AP.ice[2], AP.ice[4]], [AP.aur[0], AP.aur[1], AP.aur[2], AP.aur[3]]];
        N = { s: pal('#1c385c #4a82b4 #9ed8f8 #ffffff'), knob: pal('#183256 #4690c6 #d8f8ff') };
        C = { kind: 'fox', fur: pal('#3a506e #728fa8 #b8d0e4 #eef8ff'), toe: hx('#1e2e46'), paw: pal('#56708e #94aec6 #d4e6f6 #ffffff'), eye: AP.aur[2], cheek: hx('#ffffff') };
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          let c = AP.sky[clamp(Math.floor((y / seatY) * 3.1 + (X.dith4(x, y) - 0.5) * 0.45), 0, 3)];
          // Shimmering aurora curtain bands high in the night sky
          const wave = Math.sin(x * 0.18 + 1.2) * 3.5 + Math.cos(x * 0.09) * 2.5;
          const ay = y - (9 + wave);
          if (ay > -5 && ay < 10 && y < seatY - 4) {
            const av = clamp(Math.floor(3.2 - Math.abs(ay) / 2.8), 0, 3);
            if (av > 0) c = mix(c, AP.aur[av], 0.48);
          }
          if (legT3 === 'Ice Arch') {
            const ax = Math.abs(x - n / 2);
            if (y < seatY && (ax > 20 || (y < 6 && ax > 11 - y))) {
              const bevel = ax === 21 || (y === 5 && ax > 6);
              c = bevel ? AP.ice[2] : AP.ice[ax > 22 ? 0 : 1];
            }
          } else if (legT3 === 'Pine Frost') {
            // Layered snow-dusted pine boughs on far left/right (clean tiers, zero checkerboard!)
            for (const px0 of [5, n - 6]) {
              const dx = Math.abs(x - px0);
              if (y < seatY && y >= 11) {
                const tier = (y - 11) % 5;
                const hw = (y - 10) * 0.28 + tier * 0.55;
                if (dx <= hw) c = tier === 0 && dx < hw * 0.85 ? AP.ice[2] : (dx > hw * 0.55 ? AP.sky[1] : AP.ice[0]);
              }
            }
          } else {
            // Frozen Bay distant faceted icebergs
            const ridge = 24 - Math.abs(((x * 3 + 7) % 18) - 9) * 0.75;
            if (y < seatY && y > ridge) {
              const litFace = ((x * 3 + 7) % 18) < 9;
              c = y < ridge + 2 ? AP.ice[litFace ? 2 : 1] : AP.ice[litFace ? 1 : 0];
            }
          }
          // Crisp deep-ice glacial ledge below seatY so white/cyan yarn orb & snow contrast cleanly
          if (y >= seatY) c = y === seatY ? AP.ice[3] : y === seatY + 1 ? AP.ice[2] : y < seatY + 6 ? AP.ice[1] : AP.ice[0];
          bg[y * n + x] = c;
        }
        // Subtle background stars above aurora
        for (let k = 0; k < 10; k++) {
          const sx = Math.floor(K.hash(k, 64, seed) * n), sy = Math.floor(K.hash(k, 65, seed) * 14);
          put(g0, sx, sy, AP.ice[3]);
        }
        for (let k = 0; k < 18; k++) snowFlakes.push({ x: K.hash(k, 61, seed) * n, y: K.hash(k, 62, seed) * n, sp: 3 + K.hash(k, 63, seed) * 4.5 });
      } else {
        // ---- STANDARD BACKDROPS (4 genuinely distinct cozy settings!) ----
        if (settingK === 'Armchair') {
          const backTop = x => 5 + Math.round(5.5 * Math.pow((x - n / 2) / (n / 2), 2));
          const TW = 10, TH = 8, tox = scx + 5, toy = 10;
          for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
            let c;
            const bt = backTop(x);
            if (y < bt) {
              // Wallpaper stripes + wainscot/frame hints so armchair silhouette pops clearly
              c = wall[(x % 6 === 0) ? 0 : y < 3 ? 1 : 2];
            } else if (y === bt) {
              // Carved wooden crest rail framing the armchair top!
              c = WD[3];
            } else if (y === bt + 1) {
              c = WD[1];
            } else if (y < seatY) {
              const a = (x + 0.5 - tox) / TW + (y + 0.5 - toy) / TH, b = (x + 0.5 - tox) / TW - (y + 0.5 - toy) / TH;
              const fa = frac(a), fb = frac(b), da = Math.min(fa, 1 - fa) * TW, db = Math.min(fb, 1 - fb) * TW;
              const v = 2.4 - (y - bt) / (seatY - 5) * 1.1 + ((fa < 0.5) === (ls < 0) ? 0.35 : -0.35) * 0.5;
              c = F[clamp(Math.floor(v + (X.dith4(x, y) - 0.5) * 0.5), 1, 3)];
              if (da < 0.8 || db < 0.8) c = F[1];
              if (y === seatY - 1) c = F[0];
            } else {
              const front = seatY + 9;
              if (y < front) c = F[clamp(Math.floor(2.6 - (y - seatY) / 9 * 0.8 + (X.dith4(x, y) - 0.5) * 0.4), 1, 3)];
              else if (y === front) c = F[4];
              else if (y === front + 1) c = F[2];
              else c = F[1];
            }
            bg[y * n + x] = c;
          }
          // Reading lamp shade peeking in top corner on light side
          const lx0 = ls < 0 ? 1 : n - 9;
          for (let y = 0; y < 5; y++) for (let x = lx0; x < lx0 + 8; x++) {
            if (Math.abs(x - (lx0 + 3.5)) < 2.2 + y * 0.45) put(g0, x, y, y === 4 ? mix(L.key, WHITE, 0.35) : mix(L.key, WD[2], 0.4));
          }
          // Buttons on chair back
          for (let j = -2; j < 6; j++) for (let i = -4; i < 6; i++) {
            const bx = Math.round(tox + (i + j) * TW / 2), by = Math.round(toy + (i - j) * TH / 2);
            if (by < backTop(bx) + 3 || by > seatY - 3) continue;
            put(g0, bx, by, F[0]); put(g0, bx + (ls < 0 ? 1 : -1), by, F[0]); put(g0, bx, by - 1, F[2]);
          }
          // Rolled arms
          for (const s of [-1, 1]) {
            const ax = s < 0 ? armW / 2 - 1.5 : n - armW / 2 + 0.5, top = seatY - 10;
            const lit = s === ls ? 0 : 1;
            for (let y = top; y < n; y++) for (let x = 0; x < n; x++) {
              const dx = (x + 0.5 - ax) / (armW / 2 + 1);
              if (Math.abs(dx) > 1) continue;
              let c;
              if (y < top + armW / 2 + 1) {
                const dy = (y + 0.5 - (top + armW / 2 + 1)) / (armW / 2 + 1);
                if (dx * dx + dy * dy > 1) continue;
                c = K.cel(dx, dy, [ls * 0.6, -0.6, 0.55], [F[1], F[2], F[3], F[4]]);
              } else {
                const v = 2.2 - dx * s * 0.9 - (y - top) / n * 0.6 - lit * 0.3;
                c = F[clamp(Math.floor(v + (X.dith4(x, y) - 0.5) * 0.4), 0, 3)];
                if (Math.abs(dx) > 0.82) c = s * dx > 0 ? F[0] : F[1];
              }
              bg[y * n + x] = c;
            }
          }
        } else if (settingK === 'Hearthside') {
          // Stone hearth fireplace on one side + wooden mantle + warm floorboards & braided rug!
          const hs = side > 0 ? -1 : 1; // fireplace on opposite side from yarn ball
          const fx0 = hs < 0 ? 0 : n - 18, fx1 = hs < 0 ? 18 : n;
          const ST = sinkR(pal('#241e26 #40363e #605258 #847274'));
          for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
            let c;
            if (y < seatY) {
              if (x >= fx0 && x < fx1 && y >= 7) {
                // Stone chimney breast & fire arch
                const inArch = y > 17 && Math.abs(x - (fx0 + 9)) < 6 - Math.max(0, 21 - y) * 0.6;
                if (inArch) c = hx('#1a0c12');
                else {
                  const row = y >> 2, bx = (x + (row & 1) * 3) % 6;
                  c = ((y & 3) === 0 || bx === 0) ? ST[0] : ST[clamp(1 + ((x + row) & 1) + (hs * ls > 0 ? 1 : 0), 1, 3)];
                }
              } else {
                c = wall[(x % 5 === 0) ? 0 : 1];
              }
            } else {
              // Wood planks + cozy braided rug under the yarn ball
              const rx = (x - n * 0.5) / 21, ry = (y - (seatY + 7)) / 7;
              if (rx * rx + ry * ry < 1) {
                const ring = Math.floor(Math.hypot(rx, ry) * 5);
                c = ring % 2 === 0 ? F[2] : F[3];
                if (y === seatY) c = F[4];
              } else {
                c = (y % 4 === 0) ? WD[0] : WD[clamp(1 + ((x >> 3) & 1), 1, 2)];
              }
            }
            bg[y * n + x] = c;
          }
          // Wooden mantel shelf across fireplace top
          for (let x = Math.max(0, fx0 - 1); x < Math.min(n, fx1 + 1); x++) { put(g0, x, 6, WD[4]); put(g0, x, 7, WD[2]); put(g0, x, 8, WD[0]); }
          // Glowing logs & hearth fire seeds
          for (let k = 0; k < 10; k++) fireEmbers.push({ x: fx0 + 5 + K.hash(k, 71, seed) * 8, y: 20 + K.hash(k, 72, seed) * 14, sp: 4 + K.hash(k, 73, seed) * 6, hearth: true });
          K.glow(g0, fx0 + 9, 28, 28, hx('#ff9c44'), 6, 0.42);
        } else if (settingK === 'Window Nook') {
          // Recessed twilight/snowy window behind scarf + parted curtains + cushioned window bench!
          const SKY = lightK === 'Window' ? pal('#5a88c4 #82b0e0 #b4d6f0') : pal('#121834 #1e2850 #343c6e');
          const wx0 = 6, wx1 = n - 7, wy0 = 2, wy1 = seatY - 3;
          const midX = n >> 1, midY = (wy0 + wy1) >> 1;
          for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
            let c;
            if (y < seatY) {
              if (x >= wx0 && x <= wx1 && y >= wy0 && y <= wy1) {
                const fr = x === wx0 || x === wx1 || y === wy0 || y === wy1 || x === midX || y === midY;
                c = fr ? WD[3] : SKY[clamp(Math.floor(((y - wy0) / (wy1 - wy0)) * 2.9), 0, 2)];
              } else {
                c = wall[y < 4 ? 0 : 1];
              }
            } else {
              // Cushioned window bench with piped seat & wood trim below
              c = y === seatY ? F[4] : y < seatY + 7 ? F[clamp(3 - Math.floor((y - seatY) / 3), 1, 3)] : y === seatY + 7 ? WD[3] : WD[1];
            }
            bg[y * n + x] = c;
          }
          // Curtains gathered on left and right of window
          for (const e of [-1, 1]) for (let y = 1; y < seatY - 1; y++) {
            const cw = 6 + (y > 18 ? 1 : 0), cx0 = e < 0 ? 1 : n - 1 - cw;
            for (let x = cx0; x < cx0 + cw; x++) put(g0, x, y, F[clamp(1 + ((x - cx0) % 3), 1, 3)]);
          }
          for (let x = 0; x < n; x++) put(g0, x, 1, WD[3]);
          if (lightK !== 'Window') {
            for (let k = 0; k < 10; k++) {
              const sx = wx0 + 2 + Math.floor(K.hash(k, 81, seed) * (wx1 - wx0 - 4));
              const sy = wy0 + 2 + Math.floor(K.hash(k, 82, seed) * (wy1 - wy0 - 6));
              if (sx !== midX && sy !== midY) put(g0, sx, sy, hx('#fff6d2'));
            }
          }
        } else {
          // Porch Rocker: twilight sky, slatted wooden rocking-chair spindles, hanging lantern, fireflies!
          const SKY = lightK === 'Window' ? pal('#5a86be #86b0d8 #c2d8e8') : pal('#141a34 #242a4e #463c66');
          for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
            let c;
            if (y < seatY) {
              c = SKY[clamp(Math.floor((y / seatY) * 2.9 + (X.dith4(x, y) - 0.5) * 0.4), 0, 2)];
              // Slatted chair top rail + vertical wooden spindles
              const inChair = x >= 6 && x <= n - 7 && y >= 6;
              if (inChair && (y <= 9 || ((x - 6) % 5 <= 1) || x <= 8 || x >= n - 9)) {
                c = WD[y <= 7 ? 4 : ((x - 6) % 5 === 0 ? 3 : 2)];
              }
            } else {
              // Slatted porch seat + cushion pad
              const pad = x >= 6 && x <= n - 7 && y < seatY + 8;
              c = pad ? F[y === seatY ? 4 : y < seatY + 4 ? 3 : 2] : WD[y % 3 === 0 ? 1 : 2];
            }
            bg[y * n + x] = c;
          }
          // Hanging porch lantern in top corner
          const lx0 = ls < 0 ? 4 : n - 6;
          for (let y = 0; y < 5; y++) put(g0, lx0, y, WD[1]);
          for (let j = 5; j <= 8; j++) for (let i = -1; i <= 1; i++) put(g0, lx0 + i, j, i === 0 && j >= 6 && j <= 7 ? hx('#fff4c4') : WD[3]);
          K.glow(g0, lx0, 7, 22, hx('#ffd27a'), 5, 0.38);
          for (let k = 0; k < 8; k++) stars.push({ x: 3 + K.hash(k, 91, seed) * (n - 6), y: 4 + K.hash(k, 92, seed) * (seatY - 8), ph: K.hash(k, 93, seed) * TAU, fly: true });
        }
        K.glow(g0, lpx, lpy, n * 0.9, L.key, 6, lightK === 'Window' ? 0.25 : 0.36);
      }

      // ---- Simulation state ----
      // On Frostweave, keep the knit scarf nicely framed above the bottom edge (never oversized/clipped on spawn)
      // and place the frost yarn orb cleanly to the side with zero overlap against the scarf!
      const isFrost = !!(leg && leg.id === 2);
      const effCols = isFrost ? 3 : cols, effSw = effCols * 6;
      const effScx = isFrost ? Math.round(n / 2 - side * 5) : scx;
      const effSx0 = effScx - (effSw >> 1);
      const effY0 = isFrost ? 15 : y0;
      const restX = isFrost
        ? (side > 0 ? Math.min(n - br - 3, effSx0 + effSw + br + 4) : Math.max(br + 3, effSx0 - br - 4))
        : (side > 0 ? Math.min(n - armW - br - 1.2, sx0 + sw + br + 3) : Math.max(armW + br + 1.2, sx0 - br - 3));
      const by = seatY + 6.5 - br * 0.55;
      const ball = { x: restX, y: by, vx: 0, vy: 0, rot: 0 };
      const swats = [], sparks = [];
      let nextSwat = 6 + K.hash(1, 2, seed) * 5, swk = 0, last = 0, tapSeq = 0;
      let stitchBoost = 0, extraStitches = 0;
      const rowsFull = isFrost ? Math.max(6, Math.floor((seatY + 3 - effY0) / 3)) : (Math.ceil((n - y0) / 3) + 2);
      const knitT = rowsFull * effCols / rate, period = knitT + 2.2;
      const effRows0 = isFrost ? (3 + (rows0 % 3)) : rows0;
      const t0 = effRows0 * effCols / rate;
      const stripesOf = k => {
        if (k === 0) return stripes;
        const out = [], m = YR.length * (1 + (K.hash(k, 1, seed) < 0.5 ? 1 : 0)) + (YR.length === 2 ? 2 : 0), off = Math.floor(K.hash(k, 2, seed) * YR.length);
        for (let q = 0; q < m; q++) { const w = 1 + Math.floor(K.hash(k, q + 3, seed) * 3); for (let j = 0; j < w; j++) out.push((q + off) % YR.length); }
        return out;
      };
      let curK = -1, curS = stripes;
      const Ls = K.layer(n), Lb = K.layer(n);
      const keyRim = mix(L.key, WHITE, 0.3);

      return (t) => {
        const dt = clamp(t - last, 0, 0.25); last = t;
        // Handle taps immediately right where tapped
        for (const tp of g.input.taps()) {
          tapSeq++;
          const tx = tp.x * n, ty = tp.y * n;
          if (ty < seatY - 3) {
            stitchBoost = 1.6; extraStitches += 2;
            for (let q = 0; q < 7; q++) {
              const a = (q / 7) * TAU + K.hash(tapSeq, q, seed) * 0.5;
              const sp = 8 + K.hash(q, tapSeq, seed) * 14;
              addSpark(sparks, tx, ty, Math.cos(a) * sp, Math.sin(a) * sp - 4, q & 1 ? keyRim : YR[0][3], 0.65);
            }
          } else {
            swats.push(t);
            const kickDir = tx > ball.x ? -1 : 1;
            ball.vx += kickDir * (16 + K.hash(tapSeq, 9, seed) * 8);
            ball.vy -= 12;
            for (let q = 0; q < 8; q++) {
              const a = (q / 8) * TAU + K.hash(tapSeq, q + 10, seed);
              const sp = 9 + K.hash(q, tapSeq + 5, seed) * 14;
              addSpark(sparks, ball.x, ball.y, Math.cos(a) * sp, Math.sin(a) * sp - 6, q & 1 ? keyRim : YR[0][2], 0.7);
            }
          }
        }
        const dragging = g.input.down && g.input.inside;
        if (dragging) {
          const mx = clamp(g.input.x * n, 5, n - 6), my = clamp(g.input.y * n, y0 + 2, n - 5);
          ball.vx += (mx - ball.x) * 18 * dt;
          ball.vy += (my - ball.y) * 18 * dt;
          ball.vx *= 0.82; ball.vy *= 0.82;
          if (Math.floor(t * 14) !== Math.floor((t - dt) * 14)) {
            tapSeq++;
            addSpark(sparks, ball.x, ball.y, (K.hash(tapSeq, 1, seed) - 0.5) * 10, -8 - K.hash(tapSeq, 2, seed) * 6, keyRim, 0.45);
          }
        }
        stitchBoost = Math.max(0, stitchBoost - dt * 1.1);
        if (t >= nextSwat) { swk++; swats.push(t); nextSwat = t + 11 + K.hash(swk, 3, seed) * 9; }
        while (swats.length && t - swats[0] > 2.2) swats.shift();
        d.set(bg);

        // Live backdrop ambience (embers, hearth fire, twinkling stars, fireflies, falling snow)
        if (stars.length) {
          for (const st of stars) {
            const tw = 0.5 + 0.5 * Math.sin(t * (st.fly ? 3.2 : 2.5) + st.ph);
            const sx = Math.round(st.x + (st.fly ? Math.sin(t * 1.1 + st.ph) * 2.5 : 0));
            const sy = Math.round(st.y + (st.fly ? Math.cos(t * 1.4 + st.ph) * 1.8 : 0));
            if (tw > 0.35) put(g, sx, sy, st.fly ? hx('#ffe888') : (tw > 0.8 ? WHITE : L.key));
          }
        }
        if (fireEmbers.length) {
          for (const em of fireEmbers) {
            if (em.hearth) {
              const fy = em.y - frac(t * 0.7 + em.sp * 0.1) * 10;
              const fx = em.x + Math.sin(t * 5 + em.sp) * 1.4;
              put(g, Math.round(fx), Math.round(fy), fy > 25 ? hx('#ffe278') : hx('#ff7a34'));
            } else {
              const fy = ((em.y - t * em.sp) % n + n) % n;
              const fx = em.x + Math.sin(t * 2.5 + em.y) * 1.6;
              put(g, Math.round(fx), Math.round(fy), legPalette ? legPalette.hot[3] : hx('#ffba52'));
            }
          }
        }
        if (snowFlakes.length) {
          for (const sf of snowFlakes) {
            const fy = (sf.y + t * sf.sp) % n;
            const fx = (sf.x + Math.sin(t * 1.3 + sf.y) * 2 + n) % n;
            put(g, Math.round(fx), Math.round(fy), legPalette ? legPalette.ice[4] : WHITE);
          }
        }

        // Scarf progression
        const tt = t + t0 + extraStitches / rate, k = Math.floor(tt / period), lt = tt - k * period;
        if (k !== curK) { curK = k; curS = stripesOf(k); }
        const SC = r => YR[curS[((r % curS.length) + curS.length) % curS.length] % YR.length];
        const knitting = lt < knitT, st = Math.min(lt, knitT) * rate, sti = Math.floor(st), ph = knitting ? st - sti : 0;
        const Rn = Math.floor(sti / effCols), cDone = sti - Rn * effCols;
        const drop = knitting ? 0 : Math.round(ease((lt - knitT) / 1.4) * (n - effY0 + 4));

        // Shadow behind scarf
        const bot = effY0 + 3 * (Rn + 1) + drop + 3;
        for (let y = effY0 + 2 + drop; y < Math.min(seatY - 1, bot); y++)
          for (let x = effSx0 - ls * 3; x < effSx0 - ls * 3 + effSw + 1; x++)
            if (x >= 0 && x < n) d[y * n + x] = mix(d[y * n + x], L.amb, 0.42);

        // Draw scarf rows (with Stitch variety & Legendary material weaves!)
        for (let y = effY0 + drop; y < n; y++) {
          const slot = Math.floor((y - effY0 - drop) / 3), sy = (y - effY0 - drop) % 3, row = Rn - slot;
          if (row < -1) {
            const fy = y - (effY0 + drop + 3 * (Rn + 2));
            if (fy < 0) continue;
            const C0 = SC(0);
            for (let c = 0; c < effCols; c++) for (const q of [1, 4]) {
              const len = 3 + Math.floor(K.hash(c * 2 + q, k, seed) * 3);
              if (fy < len) { put(g, effSx0 + c * 6 + q, y, fy === len - 1 ? C0[1] : C0[2]); put(g, effSx0 + c * 6 + q + 1, y, C0[fy === len - 1 ? 0 : 1]); }
            }
            continue;
          }
          let C2 = SC(row), P2 = SC(row - 1);
          // Emberknit cools from white-hot top row down to dark molten iron
          if (leg && leg.id === 1) {
            const heat = clamp(1 - slot / 8, 0, 1);
            const H = legPalette.hot;
            C2 = heat > 0.72 ? [H[1], H[2], H[3], H[4]] : heat > 0.4 ? [H[0], H[1], H[2], H[3]] : [mix(H[0], L.amb, 0.35), H[0], H[1], H[2]];
            P2 = C2;
          }
          const Calt = SC(row + 1);
          const cast = row === -1;
          for (let c = 0; c < effCols; c++) {
            const xc = effSx0 + c * 6;
            if ((slot === 0 && c >= cDone && knitting) || cast) {
              const Q = cast ? C2 : P2;
              if (sy === 0) for (let q = 0; q < 6; q++) put(Ls, xc + q, y, q === 0 || q === 5 ? Q[0] : q < 3 ? Q[2] : Q[1]);
              else if (sy === 1) { put(Ls, xc + 2, y, Q[1]); put(Ls, xc + 3, y, Q[0]); }
              continue;
            }
            const isCable = (!leg && stitchK === 'Cable' && (c === 1 || c === effCols - 2))
              || (leg && leg.id === 1 && legT3 === 'Lava Braid' && (c === 1 || c === effCols - 2))
              || (isFrost && legT2 === 'Hoarfrost' && c === 1);
            const isLace = (!leg && stitchK === 'Lace') || (isFrost && legT2 === 'Snowflake Lace');
            const isFair = (!leg && stitchK === 'Fair Isle') || (leg && leg.id === 0);
            const isFrostDiam = isFrost && legT2 === 'Prism Diamond';
            for (let q = 0; q < 6; q++) {
              if (isLace && ((row + c) & 1) && sy === 1 && (q === 2 || q === 3)) continue; // open eyelet hole!
              const ch = KN_V[sy][q];
              let col = ch === 'L' ? C2[2] : ch === 'D' ? C2[1] : C2[0];
              if (isCable) {
                const tw = ((row * 3 + sy) % 6) < 3 ? q : 5 - q;
                const cHi = (leg && leg.id === 1) ? C2[2] : C2[3];
                const cMid = (leg && leg.id === 1) ? C2[1] : C2[2];
                col = tw === 2 || tw === 3 ? cHi : tw === 1 || tw === 4 ? cMid : C2[0];
              } else if (isFair && ((row + c) & 1) && (q === 2 || q === 3) && sy <= 1) {
                col = Calt[3];
              } else if (isFrostDiam && ((sy === 0 && (q === 2 || q === 3)) || (sy === 1 && (q === 1 || q === 4))) && ((row + c) % 2 === 0)) {
                // Crisp chevron frost-crystal inlay (reads as woven knit motif, never a flat checkerboard!)
                col = legPalette.aur[3];
              } else if (leg && leg.id === 1 && legT3 === 'Dragon Scale' && sy === 2 && (q === 2 || q === 3)) {
                col = C2[3];
              }
              if (ls < 0 && c === 0 && q === 0 && ch === 'L') col = C2[3];
              if (ls > 0 && c === effCols - 1 && q === 5 && ch === 'D') col = C2[2];
              put(Ls, xc + q, y, col);
            }
          }
          if (sy === 1 && !cast && !(slot === 0 && cDone === 0 && knitting)) {
            put(Ls, effSx0 - 1, y, C2[ls < 0 ? 2 : 0]);
            if (!(slot === 0 && cDone < effCols && knitting)) put(Ls, effSx0 + effSw, y, C2[ls > 0 ? 2 : 0]);
          }
          if (y === seatY + 9) for (let x = effSx0 - 1; x <= effSx0 + effSw; x++) { const i = y * n + x; if (Ls.d[i]) Ls.d[i] = mix(Ls.d[i], L.amb, 0.45); }
        }
        commitBox(g, Ls, ink, effSx0 - 3, effY0 - 2, effSx0 + effSw + 2, n - 1);

        // Needles
        const wx = effSx0 + cDone * 6 + 2.5, poke = Math.sin(clamp(ph / 0.7, 0, 1) * Math.PI), wrap = ph > 0.3 && ph < 0.6;
        const lTip = [wx + 4 - poke * 0.5, effY0 - 1 + poke * 0.6], lEnd = [Math.max(4, effSx0 - 6), 3 + poke * 0.5];
        const rTip = [wx - 3 - poke * 2.4, effY0 - 1 + poke * 1.2], rEnd = [Math.min(n - 5, effSx0 + effSw + 6), 4 - poke * 0.8];
        const needle = (a, b, front) => {
          if (isFrost) {
            // Crisp dark ink casing behind crystalline icicle needle so it never blends into bright aurora sky!
            X.line(g, a[0], a[1], b[0], b[1], (x, y) => { put(g, x, y - 1, ink); put(g, x, y + 2, ink); });
          }
          rod(g, a[0], a[1], b[0], b[1], front ? N.s[2] : N.s[1], N.s[0]);
          X.line(g, a[0], a[1], (a[0] * 2 + b[0]) / 3, (a[1] * 2 + b[1]) / 3, (x, y, i) => { if (i % 5 === 1) put(g, x, y, N.s[3]); });
          put(g, Math.round(a[0]), Math.round(a[1]), N.s[3]);
          const kx = Math.round(b[0]), ky = Math.round(b[1]);
          if (isFrost) {
            // Outlined diamond frost finial knob
            for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) {
              const md = Math.abs(i) + Math.abs(j);
              if (md === 3) put(g, kx + i, ky + j, ink);
              else if (md <= 2) put(g, kx + i, ky + j, md === 0 ? WHITE : j < 0 || i < 0 ? N.knob[2] : md === 2 ? N.knob[0] : N.knob[1]);
            }
          } else {
            for (let j = -1; j <= 2; j++) for (let i = -1; i <= 2; i++) {
              if ((i === -1 || i === 2) && (j === -1 || j === 2)) continue;
              if (leg && leg.id === 0 && i === 1 && j === 0) continue; // crescent notch on Starloom needle knob
              put(g, kx + i - (b[0] < a[0] ? 1 : 0), ky + j - 1, j < 0 || (i <= 0 && ls < 0) || (i >= 1 && ls > 0) ? N.knob[2] : j === 2 ? N.knob[0] : N.knob[1]);
            }
          }
        };
        if (wrap) { needle(rTip, rEnd, false); needle(lTip, lEnd, true); } else { needle(lTip, lEnd, true); needle(rTip, rEnd, true); }
        if ((ph > 0.32 && ph < 0.45) || stitchBoost > 0.3) {
          put(g, Math.round(wx), Math.round(effY0 - 2), keyRim);
          if (stitchBoost > 0.3) { put(g, Math.round(wx) - 1, Math.round(effY0 - 3), WHITE); put(g, Math.round(wx) + 1, Math.round(effY0 - 1), keyRim); }
        }

        // Ball physics + spring return + companion swat
        let pawA = 0, peek = 0;
        if (swats.length) {
          const a = t - swats[swats.length - 1];
          peek = a < 0.35 ? ease(a / 0.35) : a < 1.45 ? 1 : 1 - ease((a - 1.45) / 0.7);
          pawA = a < 0.45 ? ease(a / 0.45) : a < 0.75 ? 1 : 1 - ease((a - 0.75) / 0.8);
          if (a > 0.42 && a < 0.42 + dt + 1e-6) ball.vx -= side * (11 + K.hash(swats.length, swk, seed) * 6);
        }
        if (dragging) peek = Math.max(peek, 0.9);
        const tug = ph > 0.55 && ph < 0.7 ? -side * 5.5 : 0;
        if (!dragging) {
          ball.vx += (-(ball.x - restX) * 3.8 - ball.vx * 1.8 + tug) * dt;
          ball.vy += (-(ball.y - by) * 6.5 - ball.vy * 2.4) * dt;
        }
        ball.x += ball.vx * dt; ball.y += ball.vy * dt;
        ball.rot += ball.vx * dt / br + (leg ? dt * 0.8 : 0);
        if (ball.x < 5) { ball.x = 5; ball.vx *= -0.4; }
        if (ball.x > n - 6) { ball.x = n - 6; ball.vx *= -0.4; }
        if (ball.y > by + 2) { ball.y = by + 2; ball.vy *= -0.35; }
        if (ball.y < effY0 + 2) { ball.y = effY0 + 2; ball.vy *= -0.35; }
        const bcx = ball.x, bcy = ball.y;

        // Yarn strand connecting active needle stitch directly to yarn ball!
        const ya = [wx - 1, effY0], yb2 = [bcx - side * br * 0.35, bcy - br * 0.85];
        const ctrl = [side > 0 ? Math.min(n - 3, effSx0 + effSw + 6) : Math.max(2, effSx0 - 6), effY0 + 5 + (dragging ? -3 : 0)];
        const yc = leg && leg.id === 1 ? legPalette.hot : isFrost ? legPalette.aur : SC(Rn);
        let px = ya[0], py = ya[1];
        for (let s = 1; s <= 18; s++) {
          const u = s / 18, x = (1 - u) * (1 - u) * ya[0] + 2 * u * (1 - u) * ctrl[0] + u * u * yb2[0], y = (1 - u) * (1 - u) * ya[1] + 2 * u * (1 - u) * ctrl[1] + u * u * yb2[1];
          X.line(g, px, py, x, y, (xx, yy) => {
            if (isFrost) put(g, xx, yy + 1, ink);
            put(g, xx, yy, yc[leg ? 3 : 2]);
          });
          px = x; py = y;
        }

        // Draw ball (or cosmic planet/comet/moon for Starloom, molten core for Emberknit, aurora-wound frost yarn orb for Frostweave)
        if (leg && leg.id === 0 && legT2 === 'Ringed Planet') {
          // Back half of planetary ring
          for (let q = -9; q <= 9; q++) { const rx = bcx + q, ry = bcy - q * 0.35 - 1.5; if (Math.abs(q) > br * 0.5) put(g, Math.round(rx), Math.round(ry), legPalette.key); }
        }
        K.ell(Lb, bcx, bcy, br, br, (x, y, nx, ny) => {
          const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
          if (leg && leg.id === 0 && legT2 === 'Crescent Moon' && (nx - 0.45) * (nx - 0.45) + (ny + 0.15) * (ny + 0.15) < 0.65) return 0;
          if (isFrost) {
            // Sculpted, rotating aurora-spun frost yarn orb with curved wound ice-silk strands & specular gem core (ZERO checkerboard!)
            const ang = Math.atan2(ny, nx);
            const r2 = nx * nx + ny * ny;
            const l = nx * 0.55 - ny * 0.62 + nz * 0.56;
            // Curved wound yarn bands sweeping around the sphere and rotating with ball.rot
            const strandA = Math.sin((nx * 0.72 + ny * 0.68) * 5.2 + ball.rot * 2.2);
            const strandB = Math.sin((-nx * 0.55 + ny * 0.83) * 4.4 - ball.rot * 1.4);
            const isAuroraBand = (nz > 0.42 ? strandA : strandB) > 0.32;
            const groove = Math.abs(nz > 0.42 ? strandA : strandB) < 0.14;
            if (l > 0.86 && r2 < 0.48) return WHITE;
            if (groove) return legPalette.ice[0];
            if (isAuroraBand) return l > 0.45 ? legPalette.aur[3] : l > 0.05 ? legPalette.aur[2] : legPalette.aur[1];
            return l > 0.55 ? legPalette.ice[4] : l > 0.18 ? legPalette.ice[3] : l > -0.18 ? legPalette.ice[2] : legPalette.ice[1];
          }
          const u = (nx * 0.8 + ny * 0.6) * Math.cos(ball.rot) + nz * Math.sin(ball.rot), w = nx * -0.5 + ny * 0.86;
          const band = Math.floor((nz > 0.55 ? w : u) * br * 0.75 + 20);
          const R2 = YR[(band >> 1) % YR.length];
          const l = nx * ls * 0.6 + ny * (L.ly > 0.5 ? 0.6 : -0.6) + nz * 0.5;
          let c = l > 0.62 ? R2[3] : l > 0.18 ? R2[2] : l > -0.2 ? R2[1] : R2[0];
          if (band & 1 && l <= 0.62) c = mix(c, R2[0], 0.55);
          return c;
        });
        commitBox(g, Lb, ink, bcx - br - 2, bcy - br - 2, bcx + br + 2, bcy + br + 2);
        if (isFrost) {
          // Delicate orbiting frost glint around the orb
          const gx = Math.round(bcx + Math.cos(t * 2.2) * (br + 1.8));
          const gy = Math.round(bcy + Math.sin(t * 2.2) * (br * 0.45));
          put(g, gx, gy, WHITE);
        }
        if (leg && leg.id === 0 && legT2 === 'Ringed Planet') {
          for (let q = -9; q <= 9; q++) { const rx = bcx + q, ry = bcy + q * 0.35 + 1.2; put(g, Math.round(rx), Math.round(ry), Math.abs(q) < 4 ? WHITE : legPalette.key); }
        } else if (leg && leg.id === 0 && legT2 === 'Comet Core') {
          for (let q = 1; q <= 10; q++) {
            const tx = Math.round(bcx + side * (br + q * 0.85)), ty = Math.round(bcy - q * 0.45);
            put(g, tx, ty, q < 4 ? WHITE : legPalette.key);
            if (q < 8) put(g, tx, ty + 1, mix(legPalette.key, legPalette.sky[3], 0.4));
          }
        }
        // Ball shadow on seat
        if (!leg || leg.id !== 0) {
          for (let x = Math.round(bcx - br * 0.8); x <= Math.round(bcx + br * 0.8); x++) {
            const yy = Math.round(by + br) + 1, i = yy * n + x;
            if (x >= 0 && x < n && yy < n && d[i] !== ink) d[i] = mix(d[i], L.amb, 0.48);
          }
        }

        // Companion paw/wing swooping in
        if (pawA > 0.02) {
          const dxn = side * 0.9, dyn = 0.44, tipX = bcx + side * (br + 0.4) + dxn * 24 * (1 - pawA), tipY = bcy + 0.5 + dyn * 24 * (1 - pawA);
          const xa = Math.max(0, Math.floor(Math.min(tipX - 5, tipX + dxn * 38))), xb = Math.min(n - 1, Math.ceil(Math.max(tipX + 5, tipX + dxn * 38)));
          const ya2 = Math.max(0, Math.floor(tipY - 5)), yb3 = n - 1;
          for (let y = ya2; y <= yb3; y++) for (let x = xa; x <= xb; x++) {
            const rx = x + 0.5 - tipX, ry = y + 0.5 - tipY, u = rx * dxn + ry * dyn, v = -rx * dyn * side + ry * dxn * side;
            if (u < 0) continue;
            const fr = 4.6, hw = u < fr ? Math.sqrt(Math.max(0, fr * fr - (fr - u) ** 2)) : u < fr + 3 ? fr - (u - fr) * 0.4 : 3.3;
            if (Math.abs(v) > hw) continue;
            if (u < 1.6 && (Math.abs(v - 1.6) < 0.5 || Math.abs(v + 1.6) < 0.5)) continue;
            const fur = C.paw && u < 7 ? C.paw : C.fur;
            const lv = -v / hw;
            let c = lv > 0.55 ? fur[3] : lv > -0.1 ? fur[2] : lv > -0.7 ? fur[1] : fur[0];
            if (C.stripe && u > 8 && ((u + v * 0.3 + (seed & 3)) % 4) < 1.3 && lv < 0.55) c = mix(c, fur[0], 0.65);
            if (u < 3 && u > 1.2 && (Math.abs(v - 1.6) < 0.5 || Math.abs(v + 1.6) < 0.5)) c = C.toe;
            put(Lb, x, y, c);
          }
          commitBox(g, Lb, ink, xa - 1, ya2 - 1, xb + 1, yb3);
        }

        // Companion head peeking from corner (cat, owl, or fox!)
        if (peek > 0.02) {
          const hcx = side > 0 ? n - 5 : 4, hcy = n + 4 - 9.5 * peek, E = C.eye || hx('#a8d040');
          K.ell(Lb, hcx, hcy, 6.2, 5.0, (x, y, nx, ny) => {
            if (C.kind === 'owl' && Math.hypot(nx * 1.1, ny + 0.1) < 0.72) return C.face;
            if (C.kind === 'fox' && ny > 0.18 && Math.abs(nx) > 0.25) return C.cheek;
            const l = nx * ls * 0.5 - ny * 0.7;
            return l > 0.45 ? C.fur[3] : l > -0.1 ? C.fur[2] : C.fur[1];
          });
          if (C.kind !== 'owl') {
            const earH = C.kind === 'fox' ? 5 : 4;
            for (const e of [-1, 1]) for (let j = 0; j < earH; j++) for (let i = 0; i <= earH - 1 - j; i++) {
              const ex = Math.round(hcx + e * 3.5 + (e < 0 ? i - 1 : 1 - i)), ey = Math.round(hcy - 4 - j);
              put(Lb, ex, ey, C.kind === 'fox' && j >= 3 ? C.toe : (i > 0 && j < 2 && i < earH - 1 - j ? hx('#e89a9a') : C.fur[j > 1 ? 3 : 2]));
            }
          }
          const fx = Math.round(hcx - side * 1.0), fy2 = Math.round(hcy - 1);
          for (const e of [-1, 1]) {
            const ex = fx + e * 2 + (e > 0 ? 0 : -1);
            put(Lb, ex, fy2, E); put(Lb, ex + 1, fy2, E);
            put(Lb, ex + (side > 0 ? 0 : 1), fy2, hx('#fffbe8'));
            put(Lb, ex + (side > 0 ? 1 : 0), fy2 + 1, hx('#14101c'));
            put(Lb, ex + (side > 0 ? 0 : 1), fy2 + 1, E);
          }
          put(Lb, fx, fy2 + 2, C.kind === 'owl' ? hx('#e8a434') : C.kind === 'fox' ? hx('#1c141c') : hx('#d87a86'));
          commitBox(g, Lb, ink, hcx - 8, hcy - 10, hcx + 8, n - 1);
        }

        // Interactive burst particles
        for (let i = sparks.length - 1; i >= 0; i--) {
          const sp = sparks[i];
          sp.life -= dt;
          if (sp.life <= 0) { sparks.splice(i, 1); continue; }
          sp.x += sp.vx * dt; sp.y += sp.vy * dt; sp.vy += 22 * dt;
          put(g, Math.round(sp.x), Math.round(sp.y), sp.life > sp.max * 0.45 ? sp.col : mix(sp.col, L.amb, 0.4));
        }
        // Sub-legendary Rare Find overlays for Knitting
        if (!leg && rf.tier === 1) {
          // Rare · Gold Stitch Charm dangling & gently swinging from the scarf edge
          const cx0 = sx0 + 2, cy0 = y0 + 2, sw0 = Math.round(Math.sin(t * 3.4) * 1.1);
          const g0 = hx('#b87c14'), g1 = hx('#f4c430'), g2 = hx('#fff498');
          put(g, cx0, cy0, g1); put(g, cx0, cy0 + 1, g0);
          put(g, cx0 - 1 + sw0, cy0 + 2, g1); put(g, cx0 + sw0, cy0 + 2, g2); put(g, cx0 + 1 + sw0, cy0 + 2, g1);
          put(g, cx0 + sw0, cy0 + 3, g1); put(g, cx0 + sw0, cy0 + 4, g0);
          if (Math.sin(t * 7) > 0.2) { put(g, cx0 + sw0 - 1, cy0 + 1, WHITE); put(g, cx0 + sw0 + 2, cy0 + 2, g2); }
        } else if (!leg && rf.tier === 2) {
          // Secret · Steaming Tea Mug resting cozy on the side armrest with curling steam wisps!
          const mx0 = side > 0 ? 5 : n - 6, my0 = seatY - 3;
          const m0 = hx('#245a68'), m1 = hx('#3e8e9c'), m2 = hx('#86d2dc');
          rect(g, mx0 - 2, my0 - 2, 5, 5, m1); rect(g, mx0 - 2, my0 - 2, 5, 1, hx('#fff4e4'));
          put(g, mx0 - 1, my0 - 1, m2); put(g, mx0 + 2, my0 + 1, m0);
          put(g, mx0 + 3, my0 - 1, m2); put(g, mx0 + 3, my0, m1); put(g, mx0 + 3, my0 + 1, m0); // handle
          put(g, mx0, my0 - 2, hx('#b86824')); // warm tea surface
          for (let q = 0; q < 2; q++) {
            const ph = frac(t * 0.45 + q * 0.5);
            const sy = Math.round(my0 - 4 - ph * 6), sx = Math.round(mx0 + Math.sin(t * 2.5 + q * 3 + sy * 0.5));
            if (sy >= 1 && sx >= 0 && sx < n) d[sy * n + sx] = mix(d[sy * n + sx], WHITE, 0.7 * (1 - ph));
          }
        }
      };
    },
  });

  // =========================================================================================================
  // 2. SEWING MACHINE
  // Light: window/atelier daylight or warm lamp pooling on the cloth under the needle (brightest focal point).
  // Legendaries: Orbital Stitchbay (space station bay), Laser Stitchgrid (wireframe matrix), Moonloom (stained glass).
  // =========================================================================================================
  const SM_LIGHT = {
    Morning: { key: hx('#fff4de'), amb: hx('#262e46'), sink: 0.14, sky: pal('#6c9ed8 #86b4e2 #a8cce8'), far: pal('#8496b0 #9cb0c4'), lamp: 0.65 },
    Golden:  { key: hx('#ffc47a'), amb: hx('#362436'), sink: 0.20, sky: pal('#d88a5e #eaa878 #f4c896'), far: pal('#a06e64 #b88474'), lamp: 0.72 },
    Dusk:    { key: hx('#ffcc80'), amb: hx('#161428'), sink: 0.48, sky: pal('#2a2c5a #4a3e74 #8a5e86'), far: pal('#1e2040 #2a2a4c'), lamp: 1.00 },
    Rainy:   { key: hx('#ffd896'), amb: hx('#1c2438'), sink: 0.34, sky: pal('#4a5e78 #627690 #7e92aa'), far: pal('#344256 #46566c'), lamp: 0.92 },
  };
  const SM_BODY = {
    Mint:  { b: pal('#1e4a42 #3a7a68 #6ab09a #a2d8c2 #dcf4e8'), line: hx('#f2ead2') },
    Black: { b: pal('#10101a #1e1e2c #303042 #4e4e66 #8e8ea8'), line: hx('#e0b84c') },
    Cream: { b: pal('#5e5040 #9a8a6e #cebe9c #ece0c4 #fffaec'), line: hx('#a8503a') },
    Red:   { b: pal('#3e0e12 #7a1e22 #b43a34 #dc6a58 #f8aa92'), line: hx('#f4e2c0') },
    Sky:   { b: pal('#1e3456 #36588a #6088ba #94b6dc #d4e6f6'), line: hx('#f4ecd6') },
  };
  const SM_CHROME = pal('#3a3e4a #7a8294 #b8c0cc #eef2f8');
  const SM_WALL = {
    Cream: pal('#5a4c40 #7c6a58 #a08a72 #c2ac8e'),
    Sage:  pal('#34443c #4c6052 #6a8270 #8ea490'),
    Blue:  pal('#2c384c #42526a #607490 #8698b0'),
    Pink:  pal('#54383e #745258 #9a7276 #bc9696'),
  };
  const SM_WOOD = pal('#2e1a10 #54321c #7e522c #a87a46 #d0a468');
  const SM_CLOTH = {
    Gingham:   { c: pal('#f4eee2 #9cb8e0 #4a72b8'), f: (u, v) => ((u >> 1) & 1) + (((v + 1) >> 1) & 1) },
    Dots:      { c: pal('#d8506a #fbeee2 #fbeee2'), f: (u, v) => { const a = ((u % 6) + 6) % 6, o = ((Math.floor(u / 6) % 2) + 2) % 2; return (o ? v === 3 || v === 4 : v === 0 || v === 1) && a < 2 ? 1 : 0; } },
    Floral:    { c: pal('#f4ead2 #e0607a #6a9a4a'), f: (u, v) => { const a = ((u % 8) + 8) % 8, top = (Math.floor(u / 8) & 1) ? 3 : 0; return v === top && a === 3 ? 1 : v === top + 1 && a >= 2 && a <= 4 ? 1 : v === top + 1 && a === 5 ? 2 : 0; } },
    Ticking:   { c: pal('#ece4d2 #3a4e7a #3a4e7a'), f: (u, v) => (v === 0 || v === 4 ? 1 : 0) },
    Denim:     { c: pal('#3e5e90 #557aac #2c4670'), f: (u, v) => ((u + v) % 3 === 0 ? 1 : ((u - v) % 5 + 5) % 5 === 0 ? 2 : 0) },
    Patchwork: { c: pal('#e66858 #f0c858 #5894b8'), f: (u, v) => (((Math.floor(u / 6) + (v >= 2 ? 1 : 0)) % 3) + 3) % 3 },
  };
  const SM_THREAD = { Red: hx('#e0383a'), Gold: hx('#f2b830'), Navy: hx('#1e2c64'), White: hx('#fffaf0'), Green: hx('#2e8a44') };

  add({
    name: 'Sewing Machine', countTraits: ["Workshop","Light","Thread","Rare Find"], seed: 1, sizes: [50], fps: 12,
    interactive: 'Tap machine to switch stitch styles and stomp the pedal, or tap scissors to snip flying cloth scraps; hold and drag to steer custom wavy seams and speed.',
    recipe: 'A classic unbranded sewing machine in four workshops (window, tailor atelier, spool wall, or glass conservatory), feeding patterned cloth under a glowing bulb with bold stitches, spinning wheel, and scissors. Tap to switch stitch patterns or snip scraps; hold and drag to steer live seams. Includes 3 transformative 1/400 Legendary editions.',
    make(R, U, g) {
      const { n, d } = g, seed = R.int(1, 99999);
      const leg = legOf(g, 'Sewing Machine', ['Orbital Stitchbay', 'Laser Stitchgrid', 'Moonloom']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');

      // Standard rolls (never shifted by leg)
      const roomK = chooseU(g, mixU(seed, 20), 'Window', [['Window', 34], ['Atelier', 24], ['Spool Wall', 24], ['Conservatory', 18]]);
      const bodyK = chooseU(g, mixU(seed, 21), 'Mint', [['Mint', 26], ['Black', 22], ['Cream', 20], ['Red', 18], ['Sky', 14]]);
      const clothK = chooseU(g, mixU(seed, 22), 'Floral', [['Floral', 22], ['Gingham', 20], ['Dots', 18], ['Ticking', 16], ['Denim', 14], ['Patchwork', 10]]);
      const lightK = chooseU(g, mixU(seed, 131), 'Morning', [['Morning', 34], ['Golden', 26], ['Dusk', 22], ['Rainy', 18]]);
      let wallK = choose(g, R, 'Cream', [['Cream', 25], ['Sage', 25], ['Blue', 25], ['Pink', 25]]);
      if ((bodyK === 'Cream' && wallK === 'Cream') || (bodyK === 'Sky' && wallK === 'Blue') || (bodyK === 'Red' && wallK === 'Pink')) wallK = 'Sage';
      if (bodyK === 'Mint' && wallK === 'Sage') wallK = 'Pink';
      let threadK = choose(g, R, 'Red', [['Red', 24], ['Gold', 24], ['Navy', 20], ['White', 16], ['Green', 16]]);
      const clash = { Gingham: ['Navy', 'White'], Dots: ['Red', 'White'], Floral: ['White'], Ticking: ['Navy', 'White'], Denim: ['Navy', 'Green'], Patchwork: ['Gold'] }[clothK];
      if (!g.home && clash.includes(threadK)) threadK = clothK === 'Denim' ? 'Gold' : clothK === 'Dots' ? 'Navy' : 'Red';
      if ((bodyK === 'Red' && threadK === 'Red') || (bodyK === 'Black' && threadK === 'Navy') || (bodyK === 'Mint' && threadK === 'Green')) threadK = 'Gold';
      const withK = choose(g, R, 'Tape', [['Tape', 34], ['Buttons', 33], ['Thimble', 33]]);
      const ws = g.home ? -1 : R.sign();
      const ox = g.home ? 0 : R.int(-1, 1);
      const start = g.home ? 12 : R.int(4, 22);
      const rate = g.home ? 1.6 : R.range(1.3, 1.9);
      const wxOff = R.int(-2, 2), wyOff = R.int(0, 3);
      const roofs = Array.from({ length: 8 }, (_, k) => ({ x: k * 4 + R.int(-1, 1), w: R.int(4, 7), h: R.int(3, 8), lit: R.bool(0.45) }));
      const treeOff = R.int(5, 20), treeR = R.range(4, 6);
      const scOff = R.int(-1, 2);
      const handleCol = choose(g, R, pal('#5a1a1a #b83a32 #e86a50'), [[pal('#5a1a1a #b83a32 #e86a50'), 1], [pal('#1a3a5a #2e6aa8 #6aa8e0'), 1], [pal('#3a2a10 #a0782a #e8b84a'), 1]]);

      let legT1 = '', legT2 = '', legT3 = '';
      if (leg) {
        if (leg.id === 0) {
          legT1 = wpick(leg.R, [['Azure Earth', 28], ['Ringed Saturn', 25], ['Violet Exoplanet', 24], ['Crimson Mars', 23]]);
          legT2 = wpick(leg.R, [['Orbital White', 35], ['Stealth Gunmetal', 33], ['Solar Gold', 32]]);
          legT3 = wpick(leg.R, [['Panoramic Dome', 35], ['Hex Airlock', 33], ['Docking Truss', 32]]);
          T(g, 'Planet', legT1); T(g, 'Hull', legT2); T(g, 'Bay', legT3);
        } else if (leg.id === 1) {
          legT1 = wpick(leg.R, [['Electric Cyan', 36], ['Solar Amber', 32], ['Hyper Magenta', 32]]);
          legT2 = wpick(leg.R, [['Horizon Grid', 35], ['Circuit Bus', 33], ['Tunnel Rings', 32]]);
          legT3 = wpick(leg.R, [['Vertical Sweep', 35], ['Horizontal Pulse', 33], ['Crosshair Lock', 32]]);
          T(g, 'Grid', legT1); T(g, 'Matrix', legT2); T(g, 'Scan', legT3);
        } else {
          legT1 = wpick(leg.R, [['Sapphire Rose', 35], ['Amethyst Gold', 33], ['Teal Opal', 32]]);
          legT2 = wpick(leg.R, [['Starlight', 35], ['Aurora Veil', 33], ['Nebula Mist', 32]]);
          legT3 = wpick(leg.R, [['Crescent', 35], ['Full Halo', 33], ['Eclipse', 32]]);
          T(g, 'Glass', legT1); T(g, 'Silk', legT2); T(g, 'Moon', legT3);
        }
      } else {
        T(g, 'Workshop', roomK); T(g, 'Light', lightK); T(g, 'Machine', bodyK); T(g, 'Fabric', clothK); T(g, 'Thread', threadK);
      }
      const rf = leg ? { tier: 0, label: 'None', R: null } : rareOf(g, 'Sewing Machine', 'Golden Thimble', 'Tomato Pincushion');
      if (!leg) T(g, 'Rare Find', rf.label);

      let L = SM_LIGHT[lightK];
      let sink = c => mix(mix(c, L.key, 0.08), L.amb, L.sink), sinkR = r => r.map(sink);
      let M = sinkR(SM_BODY[bodyK].b), CH = sinkR(SM_CHROME), W = sinkR(SM_WALL[wallK]), WD = sinkR(SM_WOOD);
      let CL = SM_CLOTH[clothK], clothC = CL.c.map(c => mix(c, L.amb, L.sink * 0.52)), thread = mix(SM_THREAD[threadK], L.amb, L.sink * 0.25);
      let ink = mix(M[0], hx('#0a0814'), 0.55), lineC = sink(SM_BODY[bodyK].line), lampC = hx('#ffe6a8');
      const bedY = 30, armY = 6, armB = armY + 6, headB = bedY - 5, tableY = bedY + 8, frontY = n - 3;

      const inBody = (x, y) => {
        x -= ox;
        if (y >= bedY + 4 && y <= bedY + 7 && x >= 3 && x <= 46) return 1; // unified solid bed
        if (y >= armY && y <= armB && x >= 12 && x <= 41) return y > armY || (x > 15 && x < 40) ? 1 : 0;
        if (y > armB && y <= armB + 2 && x >= 18 && x <= 19 + armB + 2 - y) return 1;
        if (y >= armY && y <= bedY + 4 && x >= 32 && x <= 41) return 1; // pillar joins smoothly into bed!
        if (y >= bedY - 2 && y <= bedY + 4 && x >= 30 && x <= 43) return 1;
        if (y > armB && y < bedY - 2 && x === 31 && y > bedY - 7) return 1;
        if (y >= armY - 1 && y <= headB && x >= 6 && x <= 18) {
          if ((y === armY - 1 && (x < 9 || x > 16)) || (y === armY && x < 7) || (y === headB && x < 8)) return 0;
          return 1;
        }
        return 0;
      };

      const bg = new Uint32Array(n * n), g0 = { n, d: bg };
      const ps = -ws;
      const scx = ps > 0 ? 18 + scOff : 24 + scOff, scy = tableY + 5;
      const pcx = ps > 0 ? 42.5 : 7.5, pcy = tableY + 4.5;
      let orbCfg = null, lasCfg = null, mlCfg = null;
      const wx0 = ws < 0 ? (g.home ? 1 : Math.max(0, 1 + wxOff)) : n - 27 - wxOff, wx1 = wx0 + 26, wy0 = g.home ? 2 : wyOff, wy1 = tableY - 3;

      if (leg && leg.id === 0) {
        // ---- LEGENDARY 0: ORBITAL STITCHBAY (Futuristic Orbital Space Station Bay) ----
        const plMap = {
          'Azure Earth':      { p: pal('#0c1e4a #1a4a96 #2e84d4 #6cc8f4 #d4f8ff'), atm: hx('#66e4ff'), cloud: hx('#e8f8ff'), acc: hx('#ff9436'), ring: false },
          'Ringed Saturn':    { p: pal('#2c1810 #6a3c1c #b4722e #e8b058 #fff0b4'), atm: hx('#ffd880'), cloud: hx('#fff2cc'), acc: hx('#4ce8ff'), ring: true },
          'Violet Exoplanet': { p: pal('#1a103a #3e1e78 #7838b8 #c26ef0 #f6d8ff'), atm: hx('#d88cff'), cloud: hx('#f4e2ff'), acc: hx('#4ef0e8'), ring: true },
          'Crimson Mars':     { p: pal('#2a1016 #641e20 #a83c2c #e4744c #ffc49c'), atm: hx('#ff9c6e'), cloud: hx('#ffd6b8'), acc: hx('#58e8ff'), ring: false },
        };
        const huMap = {
          'Orbital White':    { m: pal('#1e2a40 #4a5e7c #8ea4c2 #d0e0f4 #f6fbff'), led: hx('#4ceeff'), stripe: hx('#ff8c38'), suit: pal('#1a2842 #365078 #6284b4') },
          'Stealth Gunmetal': { m: pal('#0e1424 #1e2c46 #364c72 #6484b4 #b4d4f6'), led: hx('#54f4ff'), stripe: hx('#ff9c38'), suit: pal('#142038 #284068 #4670a4') },
          'Solar Gold':       { m: pal('#2c1c0e #684416 #b47e24 #ecc04c #fff4b4'), led: hx('#62f4ff'), stripe: hx('#f45848'), suit: pal('#221c34 #483c66 #7e68a2') },
        };
        const PL = plMap[legT1], HU = huMap[legT2];
        const bayFlip = leg.R() < 0.5;
        const orbStars = [];
        for (let k = 0; k < 28; k++) orbStars.push({ x: 2 + Math.floor(leg.R() * (n - 4)), y: 2 + Math.floor(leg.R() * (tableY - 7)), ph: leg.R() * TAU });
        orbCfg = { PL, HU, bayFlip, orbStars };
        L = { key: PL.atm, amb: hx('#060a18'), sink: 0.12, lamp: 1.0 };
        M = HU.m; CH = pal('#2a364c #62789a #a8c2e2 #f0f8ff');
        WD = pal('#0c1222 #182238 #283856 #445c84 #84a8d4');
        clothC = HU.suit; thread = HU.led; ink = hx('#060a16'); lampC = HU.led;

        // Precompute pressurized viewport looking out into deep starry space + curved planet horizon framed right in the throat!
        const pcx0 = bayFlip ? 19 : 31, pcy0 = 46.5, pRad = 25.5;
        const inView = (x, y) => {
          if (y < 2 || y >= tableY - 2 || x < 2 || x >= n - 2) return false;
          if (legT3 === 'Hex Airlock') {
            const dx = Math.abs(x - n / 2), dy = Math.abs(y - (tableY - 2) * 0.5);
            return dx < 22 && (dx + dy * 1.1) < 32;
          }
          if (legT3 === 'Panoramic Dome') {
            return (x + y > 6) && ((n - 1 - x) + y > 6);
          }
          return true; // Docking Truss: full wide panoramic viewport
        };
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          let c;
          if (y < tableY) {
            if (inView(x, y)) {
              const dPl = Math.hypot(x - pcx0, y - pcy0);
              if (dPl < pRad) {
                const depth = (pRad - dPl) / pRad;
                const band = Math.sin((y * 0.55 + x * (bayFlip ? 0.22 : -0.22)) * 0.85) * 0.5 + 0.5;
                if (dPl > pRad - 1.8) c = PL.p[4]; // razor-bright sunlit atmospheric crescent limb!
                else if (dPl > pRad - 3.6) c = PL.p[3];
                else {
                  const ci = clamp(Math.floor(2.4 - depth * 2.2 + (band > 0.72 ? 1.0 : 0) + (X.dith4(x, y) - 0.5) * 0.45), 0, 3);
                  c = PL.p[ci];
                  if (legT1 === 'Azure Earth' && band > 0.8 && dPl > pRad - 10) c = PL.cloud;
                }
              } else {
                const halo = clamp(1 - (dPl - pRad) / 4.5, 0, 1);
                c = halo > 0.5 ? mix(hx('#050816'), PL.atm, 0.48) : halo > 0.15 ? mix(hx('#050816'), PL.atm, 0.18) : hx('#050816');
                // Planetary ring slicing cleanly through starry space above the limb!
                if (PL.ring) {
                  const rx = (x - pcx0) * 0.85 + (y - (pcy0 - 27)) * 0.45;
                  const ry = (y - (pcy0 - 27)) * 2.1 - (x - pcx0) * 0.5;
                  const rd = Math.abs(ry);
                  if (rd < 1.8 && Math.abs(rx) > 3 && Math.abs(rx) < 26) c = rd < 0.7 ? PL.p[4] : PL.p[3];
                }
                // Crisp sunlit moon visible inside open throat sky!
                const moonX = bayFlip ? 28 + ox : 22 + ox, moonY = 16;
                if (!PL.ring && Math.hypot(x - moonX, y - moonY) < 2.2) {
                  c = (x - moonX) * (bayFlip ? -1 : 1) > -0.6 ? PL.p[4] : PL.p[1];
                }
              }
              // Diagonal glass reflection glint across viewport
              if (Math.abs((x - y * 1.25) - (bayFlip ? 17 : 5)) < 1.0 && y < 22) c = mix(c, WHITE, 0.18);
              // Exterior docking truss / solar array silhouette in Docking Truss bay
              if (legT3 === 'Docking Truss') {
                const trX = bayFlip ? 28 + ox : 21 + ox;
                if (Math.abs(x - trX) <= 0.6 && y >= 12 && y < 21) c = WD[3];
                if (y === 16 && Math.abs(x - trX) <= 4) c = (x & 1) ? WD[4] : WD[2];
              }
            } else {
              // Heavy pressurized titanium viewport bulkhead & chamfered sill
              const edge = inView(x - 1, y) || inView(x + 1, y) || inView(x, y - 1) || inView(x, y + 1);
              c = edge ? WD[4] : (y === tableY - 1 ? WD[3] : WD[(x + y) % 8 === 0 ? 1 : 2]);
              // Caution chevron strip on Hex Airlock sill
              if (legT3 === 'Hex Airlock' && y >= tableY - 2 && y < tableY && x > 4 && x < n - 5) {
                c = (((x + y) >> 1) & 1) ? PL.acc : WD[0];
              }
            }
          } else {
            // Pressurized titanium lab workbench deck + glowing telemetry edge strip
            if (y === tableY) c = WD[4];
            else if (y === tableY + 1) c = (x % 6 < 4) ? HU.led : WD[1];
            else if (y === frontY) c = WD[3];
            else c = (x % 12 === 0 || y === tableY + 6) ? WD[0] : WD[y > frontY ? 0 : 1];
          }
          bg[y * n + x] = c;
        }
        // Bake static pinpoint stars directly in the starry upper throat & viewport so every frame sparkles!
        for (let k = 0; k < orbStars.length; k++) {
          const st = orbStars[k];
          if (bg[st.y * n + st.x] === hx('#050816')) put(g0, st.x, st.y, k % 3 === 0 ? WHITE : mix(PL.atm, WHITE, 0.4));
        }
        // Subtle atmospheric rim glow pouring from the viewport
        K.glow(g0, pcx0, 22, 22, PL.atm, 4, 0.22);
        // Zero-G magnetic diagnostic pad on workbench corner (opposite scissors)
        const pdx = ps > 0 ? 39 : 4;
        rect(g0, pdx, tableY + 3, 7, 5, WD[0]);
        for (let x = pdx + 1; x < pdx + 6; x++) put(g0, x, tableY + 4, (x & 1) ? HU.led : PL.acc);
        for (let x = pdx + 1; x < pdx + 5; x++) put(g0, x, tableY + 6, WD[4]);
        // Armored futuristic titanium sewing rig body
        const Lm = K.layer(n);
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          if (!inBody(x, y)) continue;
          const up = !inBody(x, y - 1), up2 = !inBody(x, y - 2), dn = !inBody(x, y + 1), lft = !inBody(x - 1, y), rgt = !inBody(x + 1, y);
          let c = M[2];
          if (up) c = M[4]; else if (up2 || lft) c = M[3]; else if (dn) c = M[0]; else if (rgt) c = M[1];
          // Chamfered panel seams + mission telemetry stripes
          if (y === armY + 3 && x >= 19 + ox && x <= 31 + ox) c = HU.led;
          else if (y === armY + 5 && x >= 19 + ox && x <= 31 + ox) c = HU.stripe;
          else if (x === 33 + ox && y >= armB && y <= bedY + 2) c = M[1];
          else if (y === bedY + 5 && x >= 6 + ox && x <= 44 + ox && (x % 6 === 0)) c = HU.led;
          Lm.d[y * n + x] = c;
        }
        // Optical servo dial on pillar + visor sensor lens on head
        K.ell(Lm, 37 + ox, armB + 6, 2.2, 2.2, (x, y, nx, ny) => (nx * nx + ny * ny < 0.35 ? HU.led : ny < 0 ? CH[3] : CH[1]));
        for (let y = armY + 1; y <= headB - 2; y++) { Lm.d[y * n + 6 + ox] = CH[3]; Lm.d[y * n + 7 + ox] = CH[2]; }
        K.commit(g0, Lm, ink);
        put(g0, 21 + ox, armY - 1, CH[2]); put(g0, 21 + ox, armY - 2, HU.led);
      } else if (leg && leg.id === 1) {
        // ---- LEGENDARY 1: LASER STITCHGRID (Tron-like Laser Wireframe Matrix) ----
        const grMap = {
          'Electric Cyan': { v: pal('#071224 #0d2b48 #187cb8 #3ce4ff #dcffff'), acc: hx('#ff9c2a'), accHi: hx('#fff0b4'), fill: hx('#070d1e') },
          'Solar Amber':   { v: pal('#1a0c0a #4a1e0c #a84814 #ff9c28 #fff2b0'), acc: hx('#38ecff'), accHi: hx('#d8ffff'), fill: hx('#100a14') },
          'Hyper Magenta': { v: pal('#180822 #441252 #9c249e #f64ae0 #ffd8fc'), acc: hx('#3ef0ff'), accHi: hx('#dcffff'), fill: hx('#0e081a') },
        };
        const GR = grMap[legT1];
        const packets = [];
        for (let k = 0; k < 10; k++) packets.push({ y: 4 + Math.floor(leg.R() * (tableY - 7)), dir: leg.R() < 0.5 ? 1 : -1, sp: 14 + leg.R() * 18, off: leg.R() * n });
        lasCfg = { GR, packets };
        L = { key: GR.v[3], amb: hx('#050614'), sink: 0.08, lamp: 1.0 };
        M = [GR.fill, GR.v[1], GR.v[2], GR.v[3], GR.v[4]];
        CH = [GR.v[1], GR.v[2], GR.v[3], GR.v[4]];
        WD = [GR.fill, GR.v[0], GR.v[1], GR.v[2], GR.v[3]];
        clothC = [GR.fill, GR.v[1], GR.v[2]];
        thread = GR.acc; ink = GR.v[3]; lampC = GR.accHi;

        // Precompute deep indigo-obsidian cyber void + perspective laser grid / circuit bus / tunnel rings!
        const horY = 18;
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          let c = hx('#050614');
          if (y < tableY) {
            if (legT2 === 'Horizon Grid') {
              if (y === horY) c = GR.v[3];
              else if (y > horY) {
                const depth = (y - horY) / (tableY - horY);
                const hLine = y === horY + 2 || y === horY + 5 || y === horY + 9 || y === horY + 14;
                const proj = Math.abs(((x - n / 2) / (0.28 + depth * 1.45)) % 6);
                const vLine = proj < 0.55 || proj > 5.45;
                c = (hLine || vLine) ? (depth > 0.55 ? GR.v[2] : GR.v[1]) : GR.v[0];
              } else {
                // Distant cyber-sky vertical light rails
                if (x === 6 || x === 16 || x === 34 || x === 44) c = GR.v[1];
                else if (y > horY - 4) c = mix(hx('#050614'), GR.v[2], (4 - (horY - y)) * 0.1);
              }
            } else if (legT2 === 'Circuit Bus') {
              const bx = x % 8, by = y % 8;
              const diag = ((x + y) % 12 === 0 && y < 14);
              if (by === 3 && x % 16 < 11) c = GR.v[1];
              else if (bx === 4 && y % 16 < 10) c = GR.v[1];
              else if (diag) c = GR.v[1];
              if (bx === 4 && by === 3) c = GR.v[2]; // circuit via node
            } else {
              // Tunnel Rings: receding concentric neon vector frames!
              const dx = Math.abs(x - n / 2), dy = Math.abs(y - 16) * 1.35;
              const ringD = Math.round(Math.max(dx, dy));
              if (ringD === 6 || ringD === 11 || ringD === 16 || ringD === 21) c = ringD > 15 ? GR.v[2] : GR.v[1];
              else if (Math.abs(dx - dy) < 0.7 && ringD > 6) c = GR.v[1];
            }
          } else {
            // Neon perspective floor deck below machine
            const depth = (y - tableY + 1) / (n - tableY + 1);
            const proj = Math.abs(((x - n / 2) / (0.55 + depth * 0.9)) % 7);
            const hLine = y === tableY || y === tableY + 3 || y === tableY + 7 || y === n - 2;
            const vLine = proj < 0.55 || proj > 6.45;
            c = y === tableY ? GR.v[3] : (hLine || vLine) ? GR.v[2] : GR.v[0];
          }
          bg[y * n + x] = c;
        }
        K.glow(g0, n / 2, horY, 22, GR.v[2], 4, 0.22);
        // Razor-crisp 1px glowing neon wireframe chassis with dark obsidian interior & vector trusses!
        const Lm = K.layer(n);
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          if (!inBody(x, y)) continue;
          const up = !inBody(x, y - 1), dn = !inBody(x, y + 1), lft = !inBody(x - 1, y), rgt = !inBody(x + 1, y);
          const corner = (up || dn) && (lft || rgt);
          let c = GR.fill;
          // Crisp internal wireframe vector grid + diagonal truss inside hollow obsidian chassis
          if (y === armY + 3 && x > 14 + ox && x < 39 + ox) c = GR.v[2];
          else if (x === 34 + ox && y > armY + 1 && y < bedY + 5) c = GR.v[2];
          else if ((x - y) % 6 === 0 && x > 10 + ox && x < 40 + ox && y > armY && y < bedY + 5) c = GR.v[1];
          if (corner) c = GR.v[4];
          Lm.d[y * n + x] = c;
        }
        // Internal hard-light core ring in pillar
        K.ell(Lm, 37 + ox, armB + 6, 2.2, 2.2, (x, y, nx, ny) => { const r2 = nx * nx + ny * ny; return r2 > 0.55 ? GR.v[3] : r2 < 0.22 ? GR.accHi : GR.fill; });
        K.commit(g0, Lm, GR.v[3]);
      } else if (leg && leg.id === 2) {
        // ---- LEGENDARY 2: MOONLOOM (Celestial Stained-Glass & Night Silk) ----
        const gMap = {
          'Sapphire Rose': { gl: pal('#141c44 #2a3c88 #8a3478 #d868a8'), key: hx('#f4d8ff'), amb: hx('#0e1026') },
          'Amethyst Gold': { gl: pal('#1e143c #442874 #8c4ca4 #f0be64'), key: hx('#ffeaad'), amb: hx('#120c24') },
          'Teal Opal':     { gl: pal('#0e2234 #1c4c68 #3a8ca0 #8ce4e0'), key: hx('#d4fbff'), amb: hx('#0a1422') },
        };
        const sMap = {
          'Starlight':   { c: pal('#181e46 #2c3876 #4e64a8'), th: hx('#fff4b8') },
          'Aurora Veil': { c: pal('#163848 #286a7c #4cb0b8'), th: hx('#ffd4f0') },
          'Nebula Mist': { c: pal('#2c1642 #542a76 #8e4eb0'), th: hx('#ffe498') },
        };
        const GG = gMap[legT1], SS = sMap[legT2];
        mlCfg = { GG, SS };
        L = { key: GG.key, amb: GG.amb, sink: 0.16, lamp: 1.0 };
        M = pal('#383e5c #6c769c #a6b2d4 #dce4f8 #ffffff');
        CH = pal('#464e70 #8894b8 #cad6f0 #ffffff');
        WD = pal('#121024 #201c3a #342e58 #524a7c #8078b0');
        clothC = SS.c; thread = SS.th; ink = hx('#0c0a1c'); lampC = GG.key;
        // Gothic wide cathedral stained-glass backdrop + luminous moon clearly framed inside the open throat arch!
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          let c;
          if (y < tableY) {
            const dx = (x - n / 2) / 24;
            const inArch = x >= 2 && x <= n - 3 && (y > 10 || dx * dx + (y - 10) * (y - 10) / 90 < 1);
            if (!inArch) c = WD[0];
            else {
              const lead = (x % 6 === 0) || (y % 6 === 0);
              const pane = ((Math.floor(x / 6) + Math.floor(y / 6)) & 3);
              c = lead ? ink : GG.gl[pane];
            }
          } else {
            c = y === tableY ? WD[3] : WD[y > frontY ? 0 : ((x + y) % 5 === 0 ? 2 : 1)];
          }
          bg[y * n + x] = c;
        }
        // Glowing moon framed prominently inside the throat arch (visible between head and pillar!)
        const mx0 = 25 + ox, my0 = 20;
        K.ell(g0, mx0, my0, 4.6, 4.6, (x, y, nx, ny) => {
          if (legT3 === 'Crescent' && (nx - 0.42) * (nx - 0.42) + ny * ny < 0.62) return GG.gl[0];
          if (legT3 === 'Eclipse' && nx * nx + ny * ny < 0.58) return ink;
          return mix(GG.key, WHITE, 0.55);
        });
        K.glow(g0, mx0, my0, 18, GG.key, 5, 0.38);
        // Starlit corner motes on the starry velvet table
        for (const [sx, sy] of [[8, tableY + 5], [42, tableY + 4], [34, tableY + 7], [14, tableY + 8]]) put(g0, sx, sy, GG.key);
        // Moon-porcelain body with luminous filigree
        const Lm = K.layer(n);
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          if (!inBody(x, y)) continue;
          const up = !inBody(x, y - 1), dn = !inBody(x, y + 1);
          Lm.d[y * n + x] = up ? M[4] : dn ? M[0] : (y % 4 === 0 && x > 18 && x < 34 ? GG.gl[3] : M[2]);
        }
        K.commit(g0, Lm, ink);
      } else {
        // ---- STANDARD WORKSHOPS ----
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          const u = ws < 0 ? x / n : 1 - x / n;
          bg[y * n + x] = W[clamp(Math.floor(2.5 - u * 1.5), 0, 3)];
        }
        const frameC = sinkR(pal('#a8a098 #e4ded2 #fbf8f0'));
        const midX = Math.round((wx0 + wx1) / 2), midY = Math.round(wy0 + (wy1 - wy0) * 0.42);
        if (roomK === 'Window' || roomK === 'Conservatory') {
          for (let y = wy0; y <= wy1; y++) for (let x = wx0; x <= wx1; x++) {
            if (x < 0 || x >= n) continue;
            if (roomK === 'Conservatory' && y < wy0 + 6 && Math.hypot((x - midX) / 13, (y - (wy0 + 6)) / 6) > 1) continue;
            const edge = x === wx0 || x === wx1 || y === wy0 || x === midX || y === midY || x === wx0 + 1 || x === wx1 - 1;
            let c;
            if (edge) c = (x === wx0 || y === wy0) ? frameC[0] : frameC[2];
            else {
              const v = (y - wy0) / (wy1 - wy0);
              c = L.sky[clamp(Math.floor(v * 3.1 + (X.dith4(x, y) - 0.5) * 0.4), 0, 2)];
              const ground = wy1 - 2;
              if (roomK === 'Conservatory') {
                // Lush hanging botanical ivy & ferns
                const leaf = Math.sin(x * 0.7) * 3 + wy0 + 5;
                if (y < leaf || (y > ground - 6 && ((x + y) % 3 === 0))) c = mix(hx('#387442'), L.amb, L.sink * 0.65);
                if (y > ground - 4 && (x % 4 === 1)) c = mix(hx('#60a456'), L.amb, L.sink * 0.55);
              } else {
                for (const r of roofs) {
                  const rx = wx0 + r.x;
                  if (x >= rx && x < rx + r.w && y >= ground - r.h + Math.abs(x + 0.5 - rx - r.w / 2) * 0.7) c = L.far[r.lit && lightK !== 'Dusk' ? 1 : 0];
                }
                if (Math.hypot((x - (wx0 + treeOff)) * 0.8, y - (ground - 8)) < treeR) c = mix(K.hash(x >> 1, y >> 1, seed) < 0.3 ? hx('#4a7a42') : hx('#3a6a3a'), L.amb, L.sink * 0.8);
                if (lightK === 'Dusk') for (const r of roofs) if (r.lit && (x === wx0 + r.x + 2) && (y === ground - 2 || y === ground - 3) && r.h > 4) c = hx('#ffcc6a');
                if (y >= ground) c = L.far[0];
              }
            }
            bg[y * n + x] = c;
          }
          for (let x = wx0 - 1; x <= wx1 + 1; x++) { put(g0, x, wy1 + 1, frameC[2]); put(g0, x, wy1 + 2, frameC[0]); }
          if (lightK !== 'Dusk' && lightK !== 'Rainy') for (let y = wy0; y < tableY; y++) for (let x = 0; x < n; x++) {
            const sx = ws < 0 ? wx1 + 3 + (y - wy0) * 0.5 : wx0 - 3 - (y - wy0) * 0.5;
            if ((ws < 0 ? x >= sx && x < sx + 8 : x <= sx && x > sx - 8) && !(x >= wx0 && x <= wx1)) bg[y * n + x] = mix(bg[y * n + x], L.key, 0.22);
          }
        } else if (roomK === 'Atelier') {
          // Tailor's dress-form mannequin framed clearly inside the open machine throat + corkboard & pattern paper!
          const mx = 25 + ox;
          const DF = sinkR(pal('#6a5844 #a48e72 #d6c2a2 #f0e4cc'));
          // Cork pinboard across upper wall with pinned sewing pattern paper
          rect(g0, 2, 2, n - 4, 24, WD[2]); rect(g0, 3, 3, n - 6, 22, sink(hx('#9e7c52')));
          rect(g0, 19, 13, 13, 12, frameC[2]);
          for (let x = 21; x < 31; x += 2) put(g0, x, 16, sink(hx('#4a6a9a')));
          for (let y = 14; y < 24; y += 2) put(g0, 25, y, sink(hx('#c84848')));
          // Dress-form bust standing visible in the throat space
          for (let y = 14; y < tableY - 2; y++) {
            const t2 = (y - 14) / (tableY - 16);
            const hw = y < 16 ? 1.4 : t2 < 0.35 ? 4.0 - Math.abs(t2 - 0.18) * 5 : t2 < 0.62 ? 2.6 : 4.2;
            for (let x = Math.round(mx - hw); x <= Math.round(mx + hw); x++) put(g0, x, y, x < mx ? DF[3] : DF[1]);
          }
          put(g0, mx, 13, WD[3]);
        } else {
          // Spool Wall: double wooden shelves packed with colourful thread bobbins!
          const SPC = ['#d83a3a', '#f2b830', '#2e8a44', '#2e5ab0', '#e070a0', '#f4eee0', '#8a4ab0', '#e07a2a'].map(c => sink(hx(c)));
          for (const shY of [11, 22]) {
            for (let x = 0; x < n; x++) { put(g0, x, shY, WD[3]); put(g0, x, shY + 1, WD[1]); }
            for (let k = 0, x = 1; x < n - 2; k++, x += 4) {
              const c = SPC[Math.floor(K.hash(k + shY, 3, seed) * SPC.length)], h = K.hash(k, shY, seed) < 0.35 ? 4 : 5;
              for (let j = 1; j <= h; j++) for (let i = 0; i < 3; i++) {
                const fl = j === 1 || j === h;
                put(g0, x + i, shY - j, fl ? (i === 1 ? WD[4] : WD[3]) : i === (ws < 0 ? 0 : 2) ? mix(c, WHITE, 0.3) : i === 1 ? c : mix(c, L.amb, 0.3));
              }
            }
          }
        }
        // Table
        for (let y = tableY - 1; y < n; y++) for (let x = 0; x < n; x++) {
          const u = ws < 0 ? x / n : 1 - x / n;
          let c;
          if (y === tableY - 1) c = WD[4];
          else if (y < frontY) { c = WD[K.hash((x + y * 13) >> 3, y, seed) < 0.25 ? 2 : 3]; if (u < 0.4 && lightK !== 'Dusk') c = mix(c, L.key, 0.2); }
          else if (y === frontY) c = WD[1];
          else c = K.hash(x >> 2, y, seed) < 0.15 ? WD[0] : WD[1];
          bg[y * n + x] = c;
        }
        for (let y = tableY; y < tableY + 2; y++) for (let x = 3 + ox - ws * 2; x <= 46 + ox - ws * 2; x++) if (x >= 0 && x < n) bg[y * n + x] = mix(bg[y * n + x], L.amb, 0.45);
        // Machine body (enamel shading)
        const Lm = K.layer(n), lsx = ws;
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          if (!inBody(x, y)) continue;
          const up = !inBody(x, y - 1), up2 = !inBody(x, y - 2), dn = !inBody(x, y + 1), dn2 = !inBody(x, y + 2);
          const toL = !inBody(x + lsx, y), toL2 = !inBody(x + lsx * 2, y), away = !inBody(x - lsx, y);
          let c = M[2];
          if (up) c = M[4]; else if (up2 || toL) c = M[3]; else if (dn) c = M[0]; else if (dn2 || away) c = M[1]; else if (toL2) c = mix(M[2], M[3], 0.5);
          Lm.d[y * n + x] = c;
        }
        for (let x = 21 + ox; x <= 30 + ox; x++) { Lm.d[(armY + 2) * n + x] = lineC; Lm.d[(armB - 1) * n + x] = lineC; }
        for (let y = armB + 1; y <= bedY - 4; y++) Lm.d[y * n + 34 + ox] = lineC;
        K.ell(Lm, 25.5 + ox, armY + 4, 2.6, 1.3, (x, y, nx, ny) => (ny < 0 ? CH[3] : CH[2]));
        for (let y = armY + 1; y <= headB - 2; y++) { Lm.d[y * n + 6 + ox] = ws < 0 ? CH[3] : CH[1]; Lm.d[y * n + 7 + ox] = CH[2]; }
        K.ell(Lm, 12 + ox, armY + 9, 1.7, 1.7, (x, y, nx, ny) => (nx * lsx - ny > 0.3 ? CH[3] : CH[1]));
        K.ell(Lm, 37 + ox, armB + 6, 2, 2, (x, y, nx, ny) => (nx * lsx - ny > 0.3 ? CH[3] : nx * lsx - ny > -0.4 ? CH[2] : CH[1]));
        K.commit(g0, Lm, ink);
        put(g0, 21 + ox, armY - 1, CH[2]); put(g0, 21 + ox, armY - 2, CH[3]);

        // Pincushion + third prop (tape/buttons/thimble) baked on table; scissors drawn live so they can SNAP!
        const PC = sinkR(pal('#5a1418 #a42a2a #d84a3e #f08a6a')), LEAF = sinkR(pal('#1e4a22 #3a7a32 #6aa84a'));
        const pins = [[-2.5, -2, '#f2d040'], [0.5, -3, '#4a8ae0'], [2.5, -1.5, '#f4f0e8'], [-0.5, -2.5, '#e05a9a']].slice(0, g.home ? 4 : R.int(2, 4));
        const Lp = K.layer(n);
        K.ell(Lp, pcx, pcy, 4.8, 3.5, (x, y, nx, ny) => {
          const seg = Math.abs(((x + 0.5 - pcx) % 2.5)) < 0.5 && Math.abs(nx) < 0.85;
          const l = nx * lsx * 0.6 - ny * 0.8;
          let c = l > 0.55 ? PC[3] : l > -0.05 ? PC[2] : l > -0.6 ? PC[1] : PC[0];
          return (seg && c !== PC[3]) ? mix(c, PC[0], 0.5) : c;
        });
        for (const [i, j] of [[-1, -3], [0, -3], [1, -3], [-2, -2], [2, -2], [0, -4]]) put(Lp, pcx + i, pcy + j - 0.5, LEAF[j === -4 ? 2 : j === -2 ? 0 : 1]);
        K.commit(g0, Lp, ink);
        for (const [dx, dy, col] of pins) {
          const bx = Math.round(pcx + dx), by2 = Math.round(pcy + dy - 2);
          put(g0, bx, by2 + 1, CH[3]); put(g0, bx, by2 + 2, CH[2]);
          put(g0, bx, by2, sink(hx(col))); put(g0, bx + 1, by2, mix(sink(hx(col)), WHITE, 0.3));
        }
        const tx = ps > 0 ? 33 : 15, ty = tableY + 5;
        const Lx = K.layer(n);
        if (withK === 'Tape') {
          const TP = sinkR(pal('#7a5a10 #c8a028 #f0d050 #fff0a0'));
          K.ell(Lx, tx, ty, 3, 2.4, (x, y, nx, ny) => (nx * nx + ny * ny < 0.2 ? TP[0] : nx * lsx - ny > 0.5 ? TP[3] : TP[2]));
          for (let k = 1; k < 7; k++) put(Lx, tx - ps * (3 + k), ty + 2, k % 2 ? TP[2] : TP[3]);
        } else if (withK === 'Buttons') {
          const BT = [hx('#e2483a'), hx('#f2c040'), hx('#4a9ae0')].map(sink);
          [[0, 0, 0], [3, 1, 1], [-3, 1, 2]].forEach(([i, j, k]) => { K.ell(Lx, tx + i, ty + j, 1.6, 1.2, (x, y, nx, ny) => (ny < -0.3 ? mix(BT[k], WHITE, 0.3) : BT[k])); });
        } else {
          for (let j = 0; j < 4; j++) for (let i = -2 + (j === 0 ? 1 : 0); i <= 1 - (j === 0 ? 1 : 0); i++) put(Lx, tx + i, ty - 2 + j, j === 0 ? CH[2] : (i + j) % 2 ? CH[1] : CH[2]);
        }
        K.commit(g0, Lx, ink);
      }

      // ---- Simulation state ----
      const nx0 = 13 + ox, sec = 11, rows = 5, leftEnd = 3 + ox, rightEnd = 46 + ox, bulbX = nx0 - 3, bulbY = headB + 1;
      const HC = sinkR(handleCol);
      let phase = 0, boost = 0, last = 0, snipT = 0, tapSeq = 0, userStyle = -1, flashT = 0;
      const customSeam = new Int8Array(128).fill(-1); // stores user-dragged custom seam rows!
      const sparks = [];
      const Lc = K.layer(n), Lt = K.layer(n);
      const styleAt = u => userStyle >= 0 ? userStyle : (K.hash(Math.floor(u / sec), 7, seed) < 0.4 ? 0 : K.hash(Math.floor(u / sec), 7, seed) < 0.72 ? 1 : 2);

      return (t) => {
        const dt = clamp(t - last, 0, 0.25); last = t;
        for (const tp of g.input.taps()) {
          tapSeq++;
          const tx = tp.x * n, ty = tp.y * n;
          if (ty >= tableY - 2) {
            // Snip scissors + burst colourful fabric & thread scraps!
            snipT = 0.55;
            for (let q = 0; q < 10; q++) {
              const a = -Math.PI * 0.15 - K.hash(tapSeq, q, seed) * Math.PI * 0.7;
              const sp = 14 + K.hash(q, tapSeq, seed) * 18;
              addSpark(sparks, tx, ty, Math.cos(a) * sp, Math.sin(a) * sp - 6, q % 3 === 0 ? thread : clothC[q % clothC.length], 0.85);
            }
          } else {
            // Cycle stitch mode + stomp pedal turbo + bright needle flash!
            userStyle = (userStyle + 1) % 4;
            boost = 3.5; flashT = 0.45;
            for (let q = 0; q < 7; q++) {
              const a = (q / 7) * TAU;
              addSpark(sparks, nx0, bedY + 1, Math.cos(a) * 12, Math.sin(a) * 10 - 5, q & 1 ? lampC : thread, 0.55);
            }
          }
        }
        const dragging = g.input.down && g.input.inside;
        const speedMul = dragging ? 0.5 + g.input.x * 3.0 : 1 + Math.min(1, boost) * 1.9;
        boost = Math.max(0, boost - dt);
        snipT = Math.max(0, snipT - dt);
        flashT = Math.max(0, flashT - dt);
        phase += dt * rate * speedMul;
        const pi = Math.floor(phase), pf = phase - pi;
        const dip = Math.round(3 * (0.5 - 0.5 * Math.cos(pf * TAU)));
        const feed = 3 * pi + Math.round(3 * clamp((pf - 0.6) / 0.3, 0, 1));
        const uN = feed + start;

        // If holding/dragging, record custom seam row under the needle!
        if (dragging) {
          const steerV = clamp(Math.round(g.input.y * 4.2), 1, 3);
          for (let du = 0; du < 3; du++) customSeam[((uN - du) & 127)] = steerV;
        }

        d.set(bg);

        // Live Rainy window raindrops (Standard Rainy)
        if (!leg && lightK === 'Rainy' && (roomK === 'Window' || roomK === 'Conservatory')) {
          for (let k = 0; k < 14; k++) {
            const rx = wx0 + 2 + Math.floor(K.hash(k, 31, seed) * Math.max(2, wx1 - wx0 - 4));
            const ry = wy0 + 2 + Math.floor((K.hash(k, 32, seed) * 20 + t * 14) % Math.max(2, wy1 - wy0 - 3));
            if (rx >= 0 && rx < n && ry >= 0 && ry < n) put(g, rx, ry, hx('#b8d4ec'));
          }
        }
        // Live Orbital Stitchbay stars, blinking docking beacon & arm telemetry pulse!
        if (leg && leg.id === 0) {
          const { PL, HU, bayFlip, orbStars } = orbCfg;
          for (const st of orbStars) {
            const tw = 0.5 + 0.5 * Math.sin(t * 2.8 + st.ph);
            if (tw > 0.3 && (bg[st.y * n + st.x] === hx('#050816') || bg[st.y * n + st.x] === WHITE)) put(g, st.x, st.y, tw > 0.78 ? WHITE : PL.atm);
          }
          // Blinking navigation beacon on exterior docking truss or upper viewport corner
          const bOn = Math.sin(t * 4.5) > 0.1;
          if (bOn) {
            const bx = legT3 === 'Docking Truss' ? (bayFlip ? 28 + ox : 21 + ox) : (bayFlip ? 43 : 6);
            const by = legT3 === 'Docking Truss' ? 13 : 4;
            put(g, bx, by, PL.acc); put(g, bx + 1, by, WHITE);
          }
          // Animated scanning LED bar along the titanium arm
          const ledX = 19 + ox + Math.floor(frac(phase * 0.45) * 12);
          put(g, ledX, armY + 3, WHITE);
          if (ledX > 19 + ox) put(g, ledX - 1, armY + 3, PL.atm);
        }
        // Live Laser Stitchgrid sweeping scan-beam & traveling cyber data pulses!
        if (leg && leg.id === 1) {
          const { GR, packets } = lasCfg;
          // Traveling data packets along background grid/bus
          for (const pk of packets) {
            const px = ((Math.floor(pk.off + t * pk.sp * pk.dir) % n) + n) % n;
            if (!inBody(px, pk.y) && pk.y < tableY - 1) {
              put(g, px, pk.y, GR.accHi);
              put(g, (px - pk.dir + n) % n, pk.y, GR.acc);
            }
          }
          // Sweeping laser scan-beam illuminating the wireframe machine!
          if (legT3 === 'Vertical Sweep') {
            const sx = Math.round(4 + frac(t * 0.38) * (n - 8));
            for (let y = 2; y < tableY; y++) {
              const hit = inBody(sx, y);
              put(g, sx, y, hit ? GR.accHi : mix(d[y * n + sx], GR.acc, 0.55));
              if (sx > 2) d[y * n + sx - 1] = mix(d[y * n + sx - 1], hit ? GR.v[4] : GR.acc, hit ? 0.5 : 0.25);
            }
          } else if (legT3 === 'Horizontal Pulse') {
            const sy = Math.round(3 + frac(t * 0.42) * (tableY - 4));
            for (let x = 2; x < n - 2; x++) {
              const hit = inBody(x, sy);
              put(g, x, sy, hit ? GR.accHi : mix(d[sy * n + x], GR.acc, 0.52));
              if (sy > 2) d[(sy - 1) * n + x] = mix(d[(sy - 1) * n + x], hit ? GR.v[4] : GR.acc, hit ? 0.45 : 0.22);
            }
          } else {
            // Crosshair Lock: pulsing laser lock-on beams targeting the needle head!
            const pulse = 0.5 + 0.5 * Math.sin(t * 6);
            const lx2 = nx0, ly2 = armY + 7 + Math.round(Math.sin(t * 2.2) * 3);
            for (let x = 3; x < n - 3; x += 2) put(g, x, ly2, inBody(x, ly2) ? GR.accHi : mix(d[ly2 * n + x], GR.acc, 0.55));
            for (let y = 2; y < tableY; y += 2) put(g, lx2, y, inBody(lx2, y) ? GR.accHi : mix(d[y * n + lx2], GR.acc, 0.55));
            if (pulse > 0.3) {
              for (const [dx, dy] of [[-4, -4], [4, -4], [-4, 4], [4, 4]]) put(g, lx2 + dx, ly2 + dy, GR.accHi);
            }
          }
        }

        // Cloth & bold stitches
        const clothAt = (u, v) => {
          let c;
          if (leg && leg.id === 0) {
            // High-tech EVA spacesuit ripstop hex-weave with metallic trim
            c = (v === 0 || v === 4) ? clothC[2] : (((u + v * 2) % 4 === 0) ? clothC[2] : clothC[((u >> 2) & 1)]);
          } else if (leg && leg.id === 1) {
            // Hard-light vector data ribbon with glowing neon border & pulse ticks
            c = (v === 0 || v === 4) ? lasCfg.GR.v[3] : ((u % 4 === 0) ? lasCfg.GR.v[2] : clothC[0]);
          } else if (leg && leg.id === 2) {
            const shimmer = Math.sin(u * 0.35 + v * 0.8 + t * 2) > 0.35;
            c = shimmer ? clothC[2] : (v === 0 || v === 4 ? clothC[0] : clothC[1]);
          } else {
            c = clothC[CL.f(u, v)];
          }
          if (u >= 0 && u < uN) {
            const cv = customSeam[u & 127];
            if (cv >= 0) {
              if (v === cv && ((u % 2) === 0 || v === 2)) c = thread;
            } else {
              const st = styleAt(u), k3 = ((u % 3) + 3) % 3, k4 = ((u % 4) + 4) % 4;
              if (st === 0 && (v === 2 && k3 < 2)) c = thread;
              else if (st === 1 && ((k4 === 0 && v === 1) || ((k4 === 1 || k4 === 3) && v === 2) || (k4 === 2 && v === 3))) c = thread;
              else if (st === 2 && ((k4 === 0 && (v === 1 || v === 3)) || (k4 === 1 && v === 2) || (k4 === 2 && (v === 1 || v === 3)))) c = thread; // bold cross stitch!
              else if (st === 3 && ((k4 === 0 && v === 2) || (k4 === 1 && v === 1) || (k4 === 2 && v === 1) || (k4 === 3 && v === 2))) c = thread; // scallop stitch!
            }
          }
          return c;
        };
        for (let x = leftEnd; x <= rightEnd; x++) for (let v = 0; v < rows; v++) {
          const y = bedY + v, u = x - nx0 + uN;
          let c = clothAt(u, v);
          if (v === rows - 1) c = mix(c, L.amb, 0.28);
          Lc.d[y * n + x] = c;
          if (v === rows - 1 && K.hash(Math.floor(u / 3), 9, seed) < 0.38) Lc.d[(y + 1) * n + x] = mix(c, L.amb, 0.2);
          if (v === 0 && Math.abs(x - nx0) > 3 && K.hash(Math.floor(u / 4), 11, seed) < 0.28) Lc.d[(y - 1) * n + x] = mix(clothAt(u, 0), WHITE, 0.14);
        }
        for (const e of [-1, 1]) {
          const x0 = e < 0 ? leftEnd - 1 : rightEnd + 1;
          for (let j = 0; j < tableY + 3 - bedY; j++) for (let v = 0; v < rows; v++) {
            const x = x0 + e * Math.min(v, 3), y = bedY + j + Math.max(0, v - 3);
            if (x < 0 || x >= n || y >= n) continue;
            const u = (e < 0 ? leftEnd - nx0 - 1 - j : rightEnd - nx0 + 1 + j) + uN;
            Lc.d[y * n + x] = mix(clothAt(u, v), L.amb, v === rows - 1 ? 0.38 : e === ws ? 0.05 : 0.22);
          }
        }
        // Bulb light pool on cloth
        const lampBoost = L.lamp + (flashT > 0 ? 0.45 : 0);
        for (let y = bedY; y < bedY + rows; y++) for (let x = nx0 - 7; x <= nx0 + 5; x++) {
          const i = y * n + x;
          if (Lc.d[i]) { const k2 = 1 - Math.hypot((x - nx0 + 1) / 7, (y - bedY - 1) / 5); if (k2 > 0) Lc.d[i] = mix(Lc.d[i], lampC, Math.ceil(k2 * 3) / 3 * 0.48 * lampBoost); }
        }
        commitBox(g, Lc, ink, 0, bedY - 1, n - 1, tableY + 3);

        // Needle bar, presser foot, glowing bulb, take-up lever
        const barB = headB + 1 + dip;
        rect(g, nx0 - 1, headB + 1, 2, barB - headB, CH[2]); put(g, nx0 - 1, headB + 1, CH[1]);
        put(g, nx0 - 1, barB, ink); put(g, nx0 + 1, barB - 1, ink);
        for (let y = barB + 1; y <= barB + 3; y++) if (y < bedY + 2) put(g, nx0, y, y === barB + 1 ? CH[3] : CH[0]);
        for (let y = headB + 1; y < bedY - 1; y++) put(g, nx0 + 2, y, CH[1]);
        for (let x = nx0 - 1; x <= nx0 + 4; x++) put(g, x, bedY - 1, x === nx0 + 4 ? CH[1] : CH[2]);
        put(g, bulbX, bulbY, mix(lampC, WHITE, 0.55)); put(g, bulbX - 1, bulbY, lampC);

        const ly = armY + 2 + Math.round(3 * (0.5 + 0.5 * Math.cos(pf * TAU))), lx = 4 + ox;
        for (const [i, j, c] of [[0, 0, CH[3]], [1, 0, CH[2]], [0, 1, CH[1]], [1, 1, CH[1]]]) put(Lt, lx + i, ly + j, c);
        commitBox(g, Lt, ink, lx - 1, ly - 1, lx + 2, ly + 2);

        // Hand wheel (hollow neon vector wheel in Laser Stitchgrid!)
        const hwx = 43 + ox, hwy = armY + 5, ang = phase * TAU * 0.5;
        K.ell(Lt, hwx, hwy, 2.7, 6.2, (x, y, nx2, ny2) => {
          const rr = nx2 * nx2 + ny2 * ny2;
          if (leg && leg.id === 1) {
            if (rr > 0.62) return lasCfg.GR.v[1];
            const a = frac((Math.asin(clamp(ny2 / 0.71, -1, 1)) + ang) / (TAU / 4));
            return a < 0.25 ? lasCfg.GR.v[4] : lasCfg.GR.fill;
          }
          if (rr > 0.5) return ny2 < -0.35 ? CH[3] : ny2 > 0.45 ? CH[1] : CH[2];
          const a = frac((Math.asin(clamp(ny2 / 0.71, -1, 1)) + ang) / (TAU / 4));
          return a < 0.3 ? CH[3] : M[1];
        });
        commitBox(g, Lt, ink, hwx - 4, hwy - 8, hwx + 4, hwy + 8);

        // Turning spool on top of arm
        const spx = 29 + ox, spy = armY - 1;
        for (let j = 0; j < 6; j++) for (let i = -3; i <= 3; i++) {
          const y = spy - j, flange = j === 0 || j === 5;
          if (!flange && Math.abs(i) > 2) continue;
          let c;
          if (flange) c = Math.abs(i) === 3 ? WD[2] : i * ws > 0 ? WD[4] : WD[3];
          else { const turn = ((Math.floor(i + j * 0.5 - phase * 3) % 3) + 3) % 3; c = turn === 0 ? mix(thread, WHITE, 0.3) : (i * ws > 0 ? thread : mix(thread, L.amb, 0.35)); }
          put(Lt, spx + i, y, c);
        }
        commitBox(g, Lt, ink, spx - 5, spy - 7, spx + 5, spy + 1);

        // Thread path
        X.line(g, spx - 3, spy - 3, 21 + ox, armY - 2, (x, y) => put(g, x, y, thread));
        X.line(g, 21 + ox, armY - 2, 14 + ox, armY - 1, (x, y) => put(g, x, y, thread));
        put(g, lx + 2, ly, thread); put(g, lx + 2, ly + 1, mix(thread, M[1], 0.4));
        X.line(g, nx0 - 1, headB + 1, nx0, barB + 2, (x, y) => { if (x !== nx0 || y > barB) put(g, x - 1, y, thread); });

        // Live scissors on table (snap shut when tapped! Hollow neon wireframe shears in Laser Stitchgrid!)
        const openGap = snipT > 0 ? Math.max(0, 1 - Math.sin(clamp(snipT / 0.55, 0, 1) * Math.PI) * 1.4) : 1;
        const isLas = leg && leg.id === 1;
        const scCol = isLas ? [lasCfg.GR.fill, lasCfg.GR.v[1], lasCfg.GR.v[2]] : leg ? CH : HC;
        X.line(Lt, scx, scy, scx + 9, Math.round(scy - openGap), (x, y, i) => put(Lt, x, y, isLas ? lasCfg.GR.v[1] : (i > 6 ? CH[2] : CH[3])));
        X.line(Lt, scx, scy + 1, scx + 9, Math.round(scy + 1 + openGap), (x, y, i) => put(Lt, x, y, isLas ? lasCfg.GR.fill : (i > 6 ? CH[1] : CH[2])));
        for (const [hx0, hy0] of [[scx - 3, scy - 1], [scx - 3, scy + 2]])
          for (const [i, j] of [[0, 0], [1, 0], [2, 0], [-1, 1], [3, 1], [0, 2], [1, 2], [2, 2]])
            put(Lt, hx0 + i, hy0 + j - 1, j === 0 ? scCol[2] : j === 2 ? scCol[0] : scCol[1]);
        put(Lt, scx, scy, isLas ? lasCfg.GR.accHi : WHITE);
        commitBox(g, Lt, ink, scx - 5, scy - 3, scx + 11, scy + 5);

        // Snipped scraps & needle sparks
        for (let i = sparks.length - 1; i >= 0; i--) {
          const sp = sparks[i];
          sp.life -= dt;
          if (sp.life <= 0) { sparks.splice(i, 1); continue; }
          sp.x += sp.vx * dt; sp.y += sp.vy * dt; sp.vy += 26 * dt;
          put(g, Math.round(sp.x), Math.round(sp.y), sp.col);
        }
        // Sub-legendary Rare Find overlays for Sewing Machine
        if (!leg && rf.tier === 1) {
          // Rare · Golden Thimble gleaming on the sewing table beside the bed
          const tx0 = clamp(24 + ox, 4, n - 5), ty0 = tableY + 4;
          const g0 = hx('#a86e10'), g1 = hx('#e8b228'), g2 = hx('#fff08a');
          rect(g, tx0 - 1, ty0 - 2, 3, 4, g1); put(g, tx0 - 1, ty0 - 2, g2); put(g, tx0 + 1, ty0 + 1, g0);
          put(g, tx0, ty0 - 3, g2); put(g, tx0 - 1, ty0 + 1, g0); put(g, tx0, ty0, g0); // dimples
          if (Math.sin(t * 6.5) > 0.25) { put(g, tx0 - 2, ty0 - 3, WHITE); put(g, tx0 + 2, ty0 - 2, g2); }
        } else if (!leg && rf.tier === 2) {
          // Secret · Tomato Pincushion with pearl-headed pins bobbing gently with machine vibration!
          const px0 = clamp(42 + ox, 5, n - 6), py0 = tableY + 4;
          const vib = (Math.floor(t * 10) & 1) ? 0 : 0;
          const r0 = hx('#9a1c1e'), r1 = hx('#dc3434'), r2 = hx('#ff7a6e'), leaf = hx('#3c8a38');
          K.ell(g, px0, py0 + vib, 3.2, 2.4, (x, y, nx, ny) => ny > 0.4 ? r0 : nx < -0.2 && ny < 0 ? r2 : r1);
          put(g, px0 - 1, py0 - 2, leaf); put(g, px0, py0 - 2, hx('#62b44c')); put(g, px0 + 1, py0 - 2, leaf);
          // Pearl-headed pins sticking out
          put(g, px0 - 2, py0 - 3, CH[3]); put(g, px0 - 3, py0 - 4, WHITE);
          put(g, px0 + 2, py0 - 3, CH[3]); put(g, px0 + 3, py0 - 4, hx('#ffe268'));
          put(g, px0, py0 - 4, CH[3]); put(g, px0, py0 - 5, hx('#ff7ea8'));
          if (Math.sin(t * 5) > 0.4) put(g, px0 + 3, py0 - 5, WHITE);
        }
      };
    },
  });

  // =========================================================================================================
  // 3. POTTERY WHEEL
  // Light: high studio window / kiln glow falling across shelves and clay; wet highlights on clay are brightest.
  // Legendaries: Kintsugi (urushi lacquer & liquid gold), Oil-Slick Lathe (anodized titanium), Magma Crucible.
  // =========================================================================================================
  const PW_LIGHT = {
    Morning:    { key: hx('#fff2dc'), amb: hx('#282e40'), sink: 0.20, beam: 0.30 },
    Afternoon:  { key: hx('#ffc878'), amb: hx('#322634'), sink: 0.25, beam: 0.36 },
    Evening:    { key: hx('#ffb066'), amb: hx('#181426'), sink: 0.48, beam: 0.42 },
    'Kiln Glow':{ key: hx('#ff8c42'), amb: hx('#16101c'), sink: 0.50, beam: 0.46 },
  };
  const PW_CLAY = {
    Terracotta:     pal('#3a160c #6e2e18 #a4502c #cc7646 #eaa478'),
    Stoneware:      pal('#2a2826 #504a46 #7c746c #a69c90 #d0c6b8'),
    Porcelain:      pal('#48485a #80808e #b2aeb0 #d8d2c8 #f6f0e2'),
    Buff:           pal('#3a2a18 #6a4e30 #9a764e #c4a074 #e6c89c'),
    'Iron Speckle': pal('#342a22 #5e4c3e #8e7864 #bc9e86 #e2cab4'),
  };
  const PW_SKIN = [
    pal('#5a3428 #a8705a #d49c7c #eec4a2'),
    pal('#4a2a1a #86583a #b4825a #d8a87c'),
    pal('#2e1a12 #5a3824 #845838 #aa7a52'),
    pal('#1e120e #3a241a #5a3c2a #7e5a3c'),
  ];
  const PW_GLAZE = {
    Sea:      ['#2e6a9a', '#7ab4c8', '#e8e2d0'],
    Celadon:  ['#8ab89a', '#3e6a52', '#e8dcc0'],
    Ember:    ['#b8482a', '#e0a040', '#3a2a28'],
    Speckled: ['#e4dcc8', '#6a8aa8', '#a86a4a'],
  };
  const PW_FORM = {
    Bowl:   { h: 12, p: [[0, 13], [0.3, 12.2], [0.7, 9.5], [1, 6]] },
    Vase:   { h: 23, p: [[0, 6], [0.12, 4.6], [0.3, 5.2], [0.62, 10], [0.85, 9], [1, 6.5]] },
    Jug:    { h: 20, p: [[0, 7.6], [0.15, 6.4], [0.4, 8.6], [0.62, 10.2], [0.88, 9], [1, 7]] },
    Jar:    { h: 17, p: [[0, 7.5], [0.08, 8], [0.45, 10], [0.85, 9.6], [1, 8]] },
    Bottle: { h: 24, p: [[0, 3.6], [0.1, 3], [0.32, 3.2], [0.48, 8], [0.7, 10.4], [0.9, 9.8], [1, 7]] },
  };
  const profAt = (pts, v) => {
    if (v <= pts[0][0]) return pts[0][1];
    for (let k = 1; k < pts.length; k++) if (v <= pts[k][0]) { const a = pts[k - 1], b = pts[k], u = (v - a[0]) / (b[0] - a[0]); return a[1] + (b[1] - a[1]) * (u * u * (3 - 2 * u)); }
    return pts[pts.length - 1][1];
  };

  add({
    name: 'Pottery Wheel', countTraits: ["Studio","Form","Glazes","Rare Find"], seed: 2, sizes: [50], fps: 12,
    interactive: 'Tap to kick the wheel, splash wet slip droplets, and stamp a decorative band; hold and drag along the vessel to sculpt its waist, belly, or rim live.',
    recipe: 'Clay spinning on a potter\'s wheel across four workshops (sunlit shelves, kiln room, garden doorway, or tea barn) as two wet hands centre, open, pull and shape a bowl, vase, jug, jar or bottle. Tap to kick and stamp decorative rings; hold and drag to sculpt the live silhouette. Includes 3 transformative 1/400 Legendary editions.',
    make(R, U, g) {
      const { n, d } = g, seed = R.int(1, 99999);
      const leg = legOf(g, 'Pottery Wheel', ['Kintsugi', 'Oil-Slick Lathe', 'Magma Crucible']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');

      // Standard rolls (never shifted by leg)
      const studioK = chooseU(g, mixU(seed, 30), 'Shelves', [['Shelves', 34], ['Kiln Room', 24], ['Garden Door', 24], ['Tea Barn', 18]]);
      const formK = chooseU(g, mixU(seed, 31), 'Vase', [['Vase', 24], ['Bowl', 20], ['Jug', 20], ['Jar', 18], ['Bottle', 18]]);
      const clayK = chooseU(g, mixU(seed, 32), 'Terracotta', [['Terracotta', 28], ['Stoneware', 24], ['Porcelain', 22], ['Buff', 18], ['Iron Speckle', 8]]);
      const lightK = chooseU(g, mixU(seed, 133), 'Afternoon', [['Afternoon', 34], ['Morning', 26], ['Evening', 24], ['Kiln Glow', 16]]);
      const glazeK = choose(g, R, 'Sea', [['Sea', 26], ['Celadon', 26], ['Ember', 24], ['Speckled', 24]]);
      const skinIdx = g.home ? 1 : R.int(0, 3);
      const ls = g.home ? -1 : R.sign();
      const cx = Math.round(n / 2 + (g.home ? 0 : R.range(-2, 2))), baseY = g.home ? 40 : R.int(39, 41);
      const panCol = choose(g, R, pal('#1c2236 #323e50 #4e6078 #7c90a0'), [[pal('#1c2236 #323e50 #4e6078 #7c90a0'), 2], [pal('#2a2a2a #46423e #686058 #8e8478'), 1], [pal('#3a1e1a #5e302a #864a3e #a8705e'), 1]]);
      const slCol = choose(g, R, pal('#1c2648 #2c4472 #48689a #80a0bc'), [[pal('#1c2648 #2c4472 #48689a #80a0bc'), 2], [pal('#3a2a14 #6a4e22 #9a7638 #c8a25a'), 1], [pal('#2a3a2a #405a3e #5e7e58 #8aa47e'), 1], [pal('#4a1e22 #7a3036 #a84a4e #d0767a'), 1]]);
      const shelves = [g.home ? 12 : R.int(10, 14), g.home ? 27 : R.int(25, 29)];
      const off = g.home ? 15 : R.range(5, 27);
      const glints = Array.from({ length: 6 }, (_, k) => ({ v: 0.1 + k / 6 * 0.85 + R.range(-0.04, 0.04), a: R.range(0, TAU), len: R.int(3, 4) }));
      const shelfSeeds = [R.int(0, 3), R.int(0, 3)];

      let legT1 = '', legT2 = '', legT3 = '';
      if (leg) {
        if (leg.id === 0) {
          legT1 = wpick(leg.R, [['Obsidian', 36], ['Vermilion', 32], ['Midnight Jade', 32]]);
          legT2 = wpick(leg.R, [['24k Sun', 36], ['Rose Gold', 32], ['Pale Silver', 32]]);
          legT3 = wpick(leg.R, [['Shoji Grid', 35], ['Bamboo Shadow', 33], ['Moon Window', 32]]);
          T(g, 'Lacquer', legT1); T(g, 'Gold', legT2); T(g, 'Screen', legT3);
        } else if (leg.id === 1) {
          legT1 = wpick(leg.R, [['Cobalt Prism', 36], ['Aurora Alloy', 32], ['Boro Flame', 32]]);
          legT2 = wpick(leg.R, [['Hex Flutes', 35], ['Diamond Knurl', 33], ['Lathe Grooves', 32]]);
          legT3 = wpick(leg.R, [['Brushed Bulkhead', 35], ['Laser Alignment', 33], ['Mirror Rib', 32]]);
          T(g, 'Spectrum', legT1); T(g, 'Cut', legT2); T(g, 'Bay', legT3);
        } else {
          legT1 = wpick(leg.R, [['Solar Magma', 36], ['Plasma Cobalt', 32], ['Amethyst Kiln', 32]]);
          legT2 = wpick(leg.R, [['Obsidian Bands', 35], ['Crackle Vein', 33], ['Pure Glass', 32]]);
          legT3 = wpick(leg.R, [['Glory Hole', 35], ['Twin Chimneys', 33], ['Basalt Vault', 32]]);
          T(g, 'Melt', legT1); T(g, 'Crust', legT2); T(g, 'Furnace', legT3);
        }
      } else {
        T(g, 'Studio', studioK); T(g, 'Light', lightK); T(g, 'Clay', clayK); T(g, 'Form', formK); T(g, 'Glazes', glazeK);
      }
      const rf = leg ? { tier: 0, label: 'None', R: null } : rareOf(g, 'Pottery Wheel', 'Gold Rim Glaze', 'Studio Cat');
      if (!leg) T(g, 'Rare Find', rf.label);

      let L = PW_LIGHT[lightK];
      let sink = c => mix(mix(c, L.key, 0.06), L.amb, L.sink), sinkR = r => r.map(sink);
      let CY = PW_CLAY[clayK].map(c => mix(c, L.key, 0.06));
      let WET = mix(CY[4], hx('#fffaf0'), 0.6);
      let SK = sinkR(PW_SKIN[skinIdx]);
      let ink = mix(CY[0], hx('#0c0a14'), 0.55);
      let PAN = sinkR(panCol), HEAD = sinkR(pal('#3a3e48 #6a7280 #a0a8b4 #d4dae2')), SL = sinkR(slCol);
      let wall = sinkR(pal('#4a4658 #5c5668 #726a70 #8a7e7c')), wood = sinkR(pal('#3a2414 #62401e #8e6430 #b88a4a'));

      const bg = new Uint32Array(n * n), g0 = { n, d: bg };
      const panY = baseY + 3, prx = 24, pry = 7;
      // Precomputed cylindrical 64x32 pattern lookup table for Kintsugi veins, Oil-Slick Lathe facets, or Magma crust!
      const cylTex = new Uint8Array(64 * 32);
      const anodLut = new Uint32Array(64);
      let legAcc = hx('#ffd868'), legHi = WHITE, legBgMotes = [];

      if (leg && leg.id === 0) {
        // ---- LEGENDARY 0: KINTSUGI (Urushi Lacquer & Molten Gold) ----
        const lacMap = {
          'Obsidian':      pal('#100e1c #1c1a2c #2e2a42 #4c4666 #7e769c'),
          'Vermilion':     pal('#2e0c10 #5a161a #942622 #c84434 #ec7c5c'),
          'Midnight Jade': pal('#0c1e1e #163634 #245850 #3c8274 #6eb49e'),
        };
        const gldMap = {
          '24k Sun':     { a: hx('#f4bc34'), hi: hx('#fff6b8') },
          'Rose Gold':   { a: hx('#eca084'), hi: hx('#ffe4d4') },
          'Pale Silver': { a: hx('#c0d0e8'), hi: hx('#f6faff') },
        };
        CY = lacMap[legT1];
        legAcc = gldMap[legT2].a; legHi = gldMap[legT2].hi; WET = legHi;
        L = { key: legHi, amb: hx('#100c18'), sink: 0.14, beam: 0.2 };
        ink = hx('#0a0814'); PAN = pal('#161018 #2a1c22 #4a3030 #7c5244'); HEAD = pal('#221818 #4a3422 #9a7438 #e6be60');
        // Shoji screen backdrop
        const shoji = pal('#d4b888 #ead2a6 #f8e8c4');
        const cedar = pal('#160e12 #281818 #402620');
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          let c;
          if (y < 32) {
            if (legT3 === 'Moon Window') {
              const r2 = Math.hypot(x - n / 2, y - 16);
              c = r2 < 14 ? shoji[r2 < 9 ? 2 : 1] : cedar[(x >> 2) & 1];
              if (r2 < 14 && (x === n >> 1 || y === 16)) c = cedar[1];
            } else {
              const grid = (x % 9 === 0) || (y % 8 === 0);
              c = grid ? cedar[1] : shoji[clamp(Math.floor(2 - y / 22), 0, 2)];
              if (legT3 === 'Bamboo Shadow' && !grid) {
                const bx = Math.abs(x - 12 - Math.sin(y * 0.14) * 2), bx2 = Math.abs(x - 38 + Math.cos(y * 0.12) * 2);
                if (bx < 1.3 || bx2 < 1.3 || ((y % 9 < 2) && (Math.abs(x - 16) < 4 || Math.abs(x - 34) < 4))) c = mix(c, cedar[0], 0.55);
              }
            }
          } else {
            c = y === 32 ? cedar[2] : cedar[0];
          }
          bg[y * n + x] = c;
        }
        // Precompute branching Kintsugi gold vein network in cylTex
        for (let b = 0; b < 5; b++) {
          let bx = Math.floor(K.hash(b, 101, seed) * 64);
          for (let y = 1; y < 31; y++) {
            const step = K.hash(b, y + 110, seed) < 0.35 ? -1 : K.hash(b, y + 110, seed) > 0.65 ? 1 : 0;
            bx = (bx + step + 64) & 63;
            cylTex[y * 64 + bx] = 2;
            cylTex[y * 64 + ((bx + 1) & 63)] = 1;
            if (y % 8 === 0) { // horizontal fracture spur
              for (let q = 0; q < 6; q++) cylTex[y * 64 + ((bx + q * (b & 1 ? 1 : -1) + 64) & 63)] = 2;
            }
          }
        }
        for (let k = 0; k < 12; k++) legBgMotes.push({ x: 4 + K.hash(k, 121, seed) * (n - 8), y: K.hash(k, 122, seed) * 34, sp: 2.5 + K.hash(k, 123, seed) * 3 });
      } else if (leg && leg.id === 1) {
        // ---- LEGENDARY 1: OIL-SLICK LATHE (Anodized Oil-Slick Titanium Metal) ----
        const spMap = {
          'Cobalt Prism': { stops: pal('#141c3c #1c4ed8 #7e30d8 #e45ca4 #ffd262 #42c8f0 #141c3c'), acc: hx('#48d4ff'), hi: hx('#f4fcff'), rim: hx('#ffd468') },
          'Aurora Alloy': { stops: pal('#0e2030 #14a4b4 #265ad8 #9c3cd6 #f4ba44 #44e0a8 #0e2030'), acc: hx('#58f0d8'), hi: hx('#f6ffff'), rim: hx('#c882ff') },
          'Boro Flame':   { stops: pal('#1a1426 #b85824 #f6c848 #9a38d0 #2874f0 #4ed8f4 #1a1426'), acc: hx('#ffbe48'), hi: hx('#fffaf0'), rim: hx('#58b8ff') },
        };
        const SP = spMap[legT1];
        // Precompute smooth 64-entry iridescent thin-film anodized LUT!
        const stN = SP.stops.length - 1;
        for (let i = 0; i < 64; i++) {
          const f = (i / 64) * stN, k0 = Math.floor(f), fr = f - k0;
          anodLut[i] = mix(SP.stops[k0], SP.stops[k0 + 1], fr);
        }
        legAcc = SP.acc; legHi = SP.hi;
        CY = pal('#12182c #283a5e #5a74a4 #a8c4e8 #f2faff');
        WET = SP.hi; ink = hx('#090d1a');
        L = { key: SP.hi, amb: hx('#0b0f1e'), sink: 0.14, beam: 0.2 };
        PAN = pal('#0e1322 #1e283e #384a6c #7894be');
        HEAD = pal('#182034 #384868 #7a94be #e2f2ff');
        // Brushed titanium & anodized CNC lathe calipers replacing flesh hands!
        SK = pal('#141c30 #324464 #7492ba #e0f2ff');
        SL = pal('#101628 #243250 #4c6692 #9ab8de');

        // Dark machined gunmetal CNC studio bay with razor-sharp specular overhead lightbars!
        const gm = pal('#0b0f1c #141b2e #222d46 #38496c #6c84ae');
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          let c;
          if (y < 34) {
            if (legT3 === 'Brushed Bulkhead') {
              const br = ((x * 3 + y * 11) % 7 === 0) ? 1 : 0;
              const panel = (y === 10 || y === 22 || x === 12 || x === n - 13);
              c = panel ? gm[0] : gm[clamp(1 + br + (y < 9 ? 1 : 0), 1, 3)];
              // Overhead angled specular CNC studio lightbars
              if (y >= 3 && y <= 5 && ((x >= 5 && x <= 19) || (x >= n - 20 && x <= n - 6))) c = y === 4 ? SP.hi : SP.acc;
            } else if (legT3 === 'Laser Alignment') {
              c = gm[y < 14 ? 1 : 0];
              // Twin vertical brushed-chrome CNC gantry rails with glowing calibration ticks
              if (x === 7 || x === 8 || x === n - 8 || x === n - 9) c = (x === 7 || x === n - 9) ? gm[4] : gm[2];
              else if ((x === 10 || x === n - 11) && (y % 4 === 0) && y > 3 && y < 30) c = SP.acc;
              else if (y === 3 && x >= 8 && x <= n - 9) c = gm[4];
              else if (y === 4 && x >= 12 && x <= n - 13) c = SP.hi;
            } else {
              // Mirror Rib: vertical brushed-titanium architectural flutes + triple overhead light fixture!
              const rib = x % 5;
              c = rib === 0 ? gm[0] : rib === 2 ? gm[3] : rib === 1 ? gm[2] : gm[1];
              if (y >= 2 && y <= 4 && (x >= 11 && x <= n - 12) && ((x - 11) % 10 < 7)) c = y === 3 ? SP.hi : SP.rim;
            }
          } else {
            // Dark reflective machined steel table bed with anodized horizon reflection strip
            c = y === 34 ? SP.acc : y === 35 ? gm[3] : gm[y > 38 ? 0 : 1];
          }
          bg[y * n + x] = c;
        }
        K.glow(g0, n * 0.5, 8, 22, SP.acc, 4, 0.24);
        // Precompute machined metallic facet / knurl / lathe-groove pattern in cylTex
        for (let y = 0; y < 32; y++) for (let x = 0; x < 64; x++) {
          let m = 0;
          if (legT2 === 'Diamond Knurl') {
            if (y >= 6 && y <= 24 && (((x + y) & 3) === 0 || ((x - y + 64) & 3) === 0)) m = 2;
            else if (y === 5 || y === 25) m = 3; // polished chamfer collar
          } else if (legT2 === 'Lathe Grooves') {
            if ((y % 4) === 0) m = 3; // razor bright machined crest
            else if ((y % 4) === 2) m = 2; // recessed anodized groove
          } else {
            // Hex Flutes: 8 crisp machined vertical titanium facets + bright top/bottom chamfer bands
            if (y === 3 || y === 28) m = 3;
            else if ((x & 7) === 0) m = 2; // crisp facet ridge edge!
            else if ((x & 7) === 1) m = 3; // mirror glint along facet bevel!
          }
          cylTex[y * 64 + x] = m;
        }
        for (let k = 0; k < 12; k++) legBgMotes.push({ x: 5 + leg.R() * (n - 10), y: 4 + leg.R() * 30, sp: 3 + leg.R() * 4 });
      } else if (leg && leg.id === 2) {
        // ---- LEGENDARY 2: MAGMA CRUCIBLE (Molten Glass / Volcanic Foundry) ----
        const mMap = {
          'Solar Magma':   pal('#3a1010 #8e2412 #e05c1c #ffa830 #fff4aa'),
          'Plasma Cobalt': pal('#101634 #1c3a7c #2c78c8 #68d0f8 #eaffff'),
          'Amethyst Kiln': pal('#260e34 #5c1c74 #a834a4 #f074cc #ffe8fa'),
        };
        CY = mMap[legT1]; WET = CY[4]; legAcc = CY[3]; legHi = WHITE;
        L = { key: CY[3], amb: hx('#120a10'), sink: 0.2, beam: 0.2 };
        ink = hx('#140a0e'); PAN = pal('#161218 #2a2228 #44383e #6a5656'); HEAD = pal('#241818 #52281c #944424 #e0823c');
        SK = pal('#18141c #2e2834 #4a4252 #786a78'); SL = pal('#221818 #3e2824 #643c30 #8e5640'); // iron shaping paddles!
        const rock = pal('#120c12 #20161c #34242a #4e363a');
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          const brk = ((y & 3) === 0 || ((x + (y & 4)) % 6 === 0));
          let c = brk ? rock[0] : rock[clamp(1 + (((x >> 2) + (y >> 2)) & 1), 1, 2)];
          if (y < 36) {
            if (legT3 === 'Glory Hole') {
              const d2 = Math.hypot((x - n / 2) * 0.85, y - 24);
              if (d2 < 15) c = CY[clamp(Math.floor(3.6 - d2 / 4.2), 0, 3)];
              else if (d2 < 18) c = rock[3];
            } else if (legT3 === 'Twin Chimneys') {
              // Brick furnace wall with two glowing arched fire grates left and right!
              const d1 = Math.hypot((x - 9) * 1.1, y - 25), d2 = Math.hypot((x - (n - 10)) * 1.1, y - 25);
              const dMin = Math.min(d1, d2);
              if (dMin < 7.5 && y < 32) c = CY[clamp(Math.floor(3.8 - dMin / 2.2), 0, 3)];
              else if (dMin < 9.2 && y < 32) c = rock[3];
            } else {
              // Basalt Vault glowing domed kiln ceiling
              const d2 = Math.hypot((x - n / 2) * 0.75, y - 8);
              if (d2 < 16) c = CY[clamp(Math.floor(3.4 - d2 / 4.8), 0, 3)];
            }
          }
          bg[y * n + x] = c;
        }
        K.glow(g0, n * 0.5, 25, 26, CY[2], 5, 0.34);
        for (let y = 0; y < 32; y++) for (let x = 0; x < 64; x++) {
          let m = 0;
          if (legT2 === 'Obsidian Bands' && (y < 4 || y > 25 || (y % 8 === 0))) m = 2;
          else if (legT2 === 'Crackle Vein') {
            // Bold basalt lava-crust plates with glowing incandescent cracks between them!
            const cellX = Math.floor((x + Math.sin(y * 0.4) * 3) / 10), cellY = Math.floor(y / 8);
            const lx = ((x + Math.round(Math.sin(y * 0.4) * 3)) % 10 + 10) % 10, ly = y % 8;
            if (lx > 1 && lx < 8 && ly > 1 && ly < 7 && ((cellX + cellY) & 1 || y > 18)) m = 2;
          }
          cylTex[y * 64 + x] = m;
        }
        for (let k = 0; k < 16; k++) legBgMotes.push({ x: 4 + K.hash(k, 131, seed) * (n - 8), y: K.hash(k, 132, seed) * n, sp: 7 + K.hash(k, 133, seed) * 10 });
      } else {
        // ---- STANDARD STUDIOS ----
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          bg[y * n + x] = wall[clamp(Math.floor(1.6 + (ls < 0 ? 1 - x / n : x / n) * 0.9 - y / n * 0.7), 0, 3)];
        }
        const inBeam = (x, y) => { const u = x - (ls < 0 ? 4 : n - 26) + ls * y * 0.7; return u > 0 && u < 22; };
        const GL = PW_GLAZE[glazeK].map(hx);

        if (studioK === 'Kiln Room') {
          // Arched brick kiln hearth glowing in back corner!
          const kx = ls < 0 ? 12 : n - 13;
          const BR = sinkR(pal('#341614 #622820 #8e3e2e #b85c42'));
          for (let y = 6; y < 34; y++) for (let x = Math.max(0, kx - 11); x < Math.min(n, kx + 11); x++) {
            const dist = Math.hypot((x - kx) * 0.9, y - 24);
            if (y < 14 && dist > 11) continue;
            if (y > 16 && dist < 5.5) bg[y * n + x] = dist < 3 ? hx('#ffe07a') : hx('#e86a2c');
            else bg[y * n + x] = ((y % 3 === 0) || ((x + (y & 2)) % 5 === 0)) ? BR[0] : BR[clamp(1 + ((x + y) & 1), 1, 2)];
          }
          K.glow(g0, kx, 24, 20, hx('#ff9c44'), 5, 0.35);
          for (let k = 0; k < 10; k++) legBgMotes.push({ x: kx - 4 + K.hash(k, 141, seed) * 8, y: 12 + K.hash(k, 142, seed) * 14, sp: 4 + K.hash(k, 143, seed) * 5 });
        } else if (studioK === 'Garden Door') {
          // Open bright garden doorway/window on one side with sky & swaying greenery!
          const gx0 = ls < 0 ? 2 : n - 21, gx1 = gx0 + 18;
          const SKY = lightK === 'Evening' ? pal('#3a3e72 #6c5a8c #b47888') : pal('#74a8dc #9cc4ea #cbe0f4');
          const FOL = sinkR(pal('#1e4222 #346a32 #589448'));
          for (let y = 2; y < 32; y++) for (let x = gx0; x <= gx1; x++) {
            if (x === gx0 || x === gx1 || y === 2) bg[y * n + x] = wood[2];
            else {
              let c = SKY[clamp(Math.floor(((y - 2) / 30) * 2.9), 0, 2)];
              if (y > 17 + Math.sin(x * 0.45) * 3) c = FOL[((x + y) % 3 === 0) ? 2 : 1];
              if (y > 24) c = FOL[0];
              bg[y * n + x] = c;
            }
          }
        } else if (studioK === 'Tea Barn') {
          // Rustic timber beams + hanging indigo noren banner!
          for (let x = 0; x < n; x++) { put(g0, x, 3, wood[2]); put(g0, x, 4, wood[1]); put(g0, x, 5, wood[0]); }
          for (const px of [4, n - 5]) for (let y = 0; y < 38; y++) { put(g0, px, y, wood[2]); put(g0, px + 1, y, wood[1]); }
          const NB = sinkR(pal('#141c38 #22325c #385086'));
          for (let y = 6; y < 16; y++) for (let x = 10; x < n - 10; x++) {
            if (x === 20 || x === 30) continue; // split curtain panels
            bg[y * n + x] = NB[y === 15 ? 0 : ((x + y) & 1) ? 2 : 1];
          }
        }

        // Glazed studio shelves (two shelves in Shelves, one side shelf in others so every studio still feels pottery-rich!)
        const activeShelves = studioK === 'Shelves' ? shelves : [shelves[1]];
        const potsOn = [];
        for (const [si, sy] of activeShelves.entries()) {
          for (let x = 0; x < n; x++) {
            if (studioK === 'Garden Door' && x >= (ls < 0 ? 1 : n - 22) && x <= (ls < 0 ? 21 : n - 1)) continue;
            put(g0, x, sy, wood[3]); put(g0, x, sy + 1, wood[2]); put(g0, x, sy + 2, wood[0]);
          }
          let x = shelfSeeds[si % 2];
          while (x < n - 3) {
            const w = 3 + ((Math.floor(K.hash(x, sy, seed) * 3) * 2)), h = 3 + Math.floor(K.hash(x + 1, sy, seed) * (si ? 5 : 7));
            const kind = Math.floor(K.hash(x + 2, sy, seed) * 4), col = GL[Math.floor(K.hash(x + 3, sy, seed) * 3)];
            const skipCenter = Math.abs(x + w / 2 - cx) < 14 && sy > 20;
            const skipDoor = studioK === 'Garden Door' && x >= (ls < 0 ? 1 : n - 22) && x <= (ls < 0 ? 21 : n - 1);
            if (!skipCenter && !skipDoor) potsOn.push({ x, w, h, kind, col, sy });
            x += w + 2;
          }
        }
        const bgWall = bg.slice();
        for (const p of potsOn) {
          const G = K.tones(p.col).map(sink), px = p.x + p.w / 2;
          for (let j = 0; j < p.h; j++) {
            const v = j / p.h;
            let r = p.w / 2;
            if (p.kind === 0) r *= v > 0.7 ? 0.55 : 0.85 + 0.15 * Math.sin(v * 3);
            else if (p.kind === 1) r *= 0.6 + v * 0.45;
            else if (p.kind === 2) r *= v > 0.85 ? 0.6 : 1;
            else r *= 0.8 + 0.2 * Math.sin(v * Math.PI);
            const y = p.sy - 1 - j;
            for (let x = Math.round(px - r); x < Math.round(px + r); x++) {
              const nx = (x + 0.5 - px) / Math.max(1, r), l = -nx * ls;
              put(g0, x, y, j === p.h - 1 ? G[3] : l > 0.45 ? G[3] : l > -0.3 ? G[2] : G[1]);
            }
          }
          for (let x = Math.round(px - p.w / 2 * 0.8); x < Math.round(px + p.w / 2 * 0.8); x++) put(g0, x, p.sy - 1, sink(CY[2]));
        }
        { const m = new Uint8Array(n * n);
          for (const p of potsOn) for (let j = 0; j < p.h; j++) for (let x = p.x - 1; x <= p.x + p.w; x++) { const y = p.sy - 1 - j; if (x >= 0 && x < n && y >= 0) m[y * n + x] = 2; }
          for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = y * n + x; if (m[i]) m[i] = bg[i] !== bgWall[i] ? 1 : 0; }
          for (let y = 1; y < n - 1; y++) for (let x = 1; x < n - 1; x++) { const i = y * n + x; if (!m[i] && bg[i] === bgWall[i] && (m[i - 1] || m[i + 1] || m[i - n])) bg[i] = mix(bg[i], wall[0], 0.58); } }
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (inBeam(x, y)) bg[y * n + x] = mix(bg[y * n + x], L.key, L.beam);
      }

      // Splash pan & precomputed wheel head/front rim cells
      K.ell(g0, cx, panY, prx, pry, (x, y, nx, ny) => {
        const rr = nx * nx + ny * ny;
        return rr > 0.82 ? (ny < 0 ? PAN[3] : PAN[2]) : rr > 0.7 ? PAN[0] : mix(PAN[1], CY[1], 0.42 + (K.hash(x >> 1, y, seed) < 0.2 ? 0.2 : 0));
      });
      const cells = (fx, fy, rx, ry, f) => { const out = [], tmp = { n, d: new Uint32Array(n * n) }; K.ell(tmp, fx, fy, rx, ry, f); for (let i = 0; i < n * n; i++) if (tmp.d[i]) out.push(i, tmp.d[i]); return out; };
      const headCells = cells(cx, baseY + 0.5, 13, 3.4, (x, y, nx, ny) => { const rr = nx * nx + ny * ny; if (rr > 0.78) return ny < 0 ? HEAD[3] : HEAD[1]; return rr > 0.5 && rr < 0.62 ? mix(HEAD[2], CY[1], 0.55) : HEAD[2]; });
      const rimCells = cells(cx, panY, prx + 0.6, pry + 0.6, (x, y, nx, ny) => { const rr = nx * nx + ny * ny; return ny > 0.55 && rr > 0.8 ? (rr > 0.93 ? PAN[1] : PAN[3]) : 0; });

      // ---- Simulation & Live Sculpting State ----
      const P0 = 34, Hl = 8, Rl = 11;
      const formOf = k => {
        const Fm = PW_FORM[formK], s1 = 0.9 + K.hash(k, 1, seed) * 0.2, s2 = 0.92 + K.hash(k, 2, seed) * 0.16;
        return { h: Math.round(Fm.h * s1), p: Fm.p.map(([v, r]) => [v, r * s2]) };
      };
      let angle = 0, kick = 0, last = 0, tapSeq = 0, lastCycleK = -1;
      const sculpt = new Float32Array(16); // live user radial sculpting delta per vertical band!
      const stampedBands = new Uint8Array(16); // user-tapped decorative incised/painted rings!
      const droplets = [];
      const Lp = K.layer(n), Lh = K.layer(n);
      const lumpR = v => Rl * Math.sqrt(Math.max(0, 1 - (1 - v) * (1 - v)));
      const cylR = Rc => v => Rc + (v > 0.85 ? (v - 0.85) * 5 : 0);

      return (t) => {
        const dt = clamp(t - last, 0, 0.25); last = t;
        const tt = t + off, k = Math.floor(tt / P0), c = tt - k * P0;
        if (k !== lastCycleK) { lastCycleK = k; sculpt.fill(0); stampedBands.fill(0); }
        const F = formOf(k), tgt = v => profAt(F.p, v);
        const Rc = Math.min(8.5, profAt(F.p, 0.5) * 0.85 + 1.5), Hc = Math.round(F.h * 0.8);

        let H, rf, open = 0, hand = -1, hv = 0.8, wob = 0, lift = 0, drop = 0;
        if (c < 4) {
          drop = c < 0.6 ? (1 - c / 0.6) * 30 : 0; H = Hl; rf = lumpR;
          hand = c < 0.6 ? -1 : c < 1.5 ? ease((c - 0.6) / 0.9) : 1; hv = 0.55; wob = Math.max(0, 1 - c / 4) * 1.2;
        } else if (c < 6) {
          const u = ease((c - 4) / 2); H = Hl; rf = v => lumpR(v) * (1 - u) + 10.5 * u; open = u; hand = 1; hv = 0.4;
        } else if (c < 15) {
          const pull = (c - 6) / 3, pk = Math.floor(pull), pf = pull - pk, u = ease((pk + Math.min(1, pf / 0.8)) / 3);
          H = Hl + (Hc - Hl) * u; const Rnow = 10.5 + (Rc - 10.5) * u; rf = cylR(Rnow); open = 1; hand = pf < 0.8 ? 1 : 1 - ease((pf - 0.8) / 0.2) * 0.4; hv = pf < 0.8 ? 0.95 - pf / 0.8 * 0.85 : 0.1 + (pf - 0.8) / 0.2 * 0.85;
        } else if (c < 21) {
          const u = ease((c - 15) / 5); H = Hc + (F.h - Hc) * u; const cr = cylR(Rc); rf = v => cr(v) * (1 - u) + tgt(v) * u; open = 1; hand = 1;
          hv = 0.55 + 0.3 * Math.sin((c - 15) * 1.1);
        } else {
          H = F.h; rf = tgt; open = 1; hand = c < 23 ? 1 - ease((c - 21) / 2) : 0; hv = 0.5;
          if (c > 30) lift = ease((c - 30) / 1.6) * 60;
        }
        H = Math.round(H);
        const yB = baseY - lift - drop, yT = yB - H;

        // Handle taps: kick wheel + spray slip/gold/ink/spark droplets + stamp a decorative band!
        for (const tp of g.input.taps()) {
          tapSeq++;
          kick = 3.2;
          const tx = tp.x * n, ty = tp.y * n;
          const vTap = clamp((ty - yT) / Math.max(4, H), 0, 0.99);
          const bandIdx = Math.floor(vTap * 15);
          stampedBands[bandIdx] = 1;
          for (let q = 0; q < 10; q++) {
            const sideD = (q & 1) ? 1 : -1;
            const vx = sideD * (12 + K.hash(tapSeq, q, seed) * 16);
            const vy = -12 - K.hash(q, tapSeq, seed) * 16;
            const dc = leg ? (q & 1 ? legHi : legAcc) : (q & 1 ? WET : CY[3]);
            addSpark(droplets, clamp(tx, cx - 10, cx + 10), clamp(ty, Math.max(4, yT), baseY), vx, vy, dc, 0.75);
          }
        }
        // Handle hold/drag: live clay sculpting of radial silhouette!
        if (g.input.down && g.input.inside && H > 4) {
          kick = Math.max(kick, 1.8);
          const mx = g.input.x * n, my = g.input.y * n;
          const vDrag = clamp((my - yT) / H, 0, 1);
          const desiredR = clamp(Math.abs(mx - cx), 2.5, 14.5);
          const baseR = rf(vDrag);
          const delta = clamp(desiredR - baseR, -4.5, 4.8);
          for (let b = 0; b < 16; b++) {
            const bv = b / 15, dist = Math.abs(bv - vDrag);
            if (dist < 0.28) {
              const w = 1 - dist / 0.28;
              sculpt[b] += (delta - sculpt[b]) * Math.min(1, dt * 10 * w);
            }
          }
          if (Math.floor(t * 14) !== Math.floor((t - dt) * 14)) {
            tapSeq++;
            const sd = mx >= cx ? 1 : -1;
            addSpark(droplets, cx + sd * desiredR, clamp(my, yT, yB), sd * 14, -8 - K.hash(tapSeq, 7, seed) * 8, leg ? legHi : WET, 0.5);
          }
        }
        kick = Math.max(0, kick - dt);
        const sp = c < 23 ? 1 : c < 28 ? 0.8 : c < 30 ? 0.8 * (1 - (c - 28) / 2) : c < 32 ? 0 : 0.8;
        angle += dt * TAU * (1.4 * sp + kick * 0.75);

        const rfLive = v => {
          const bf = clamp(v * 15, 0, 15), b0 = Math.floor(bf), b1 = Math.min(15, b0 + 1), fr = bf - b0;
          return Math.max(2.2, rf(v) + sculpt[b0] * (1 - fr) + sculpt[b1] * fr);
        };
        const ox = Math.round(Math.sin(angle) * wob);
        d.set(bg);

        // Live backdrop motes (gold dust in Kintsugi, anodized glints in Oil-Slick Lathe, forge sparks in Magma/Kiln)
        for (const m of legBgMotes) {
          const my = ((m.y - t * m.sp) % 36 + 36) % 36;
          const mx = m.x + Math.sin(t * 2 + m.y) * 1.4;
          put(g, Math.round(mx), Math.round(my), leg ? (leg.id === 0 ? legHi : leg.id === 1 ? (((Math.floor(t * 6 + m.x) & 1) ? legHi : legAcc)) : CY[3]) : hx('#ffb852'));
        }

        // Wheel head + glint
        for (let q = 0; q < headCells.length; q += 2) d[headCells[q]] = headCells[q + 1];
        { const gx = Math.round(cx + Math.cos(angle) * 12.4), gy = Math.round(baseY + 0.5 + Math.sin(angle) * 3); if (Math.sin(angle) > -0.2) { put(g, gx, gy, HEAD[3]); put(g, gx + 1, gy, mix(HEAD[3], WHITE, 0.5)); } }

        // Turned vessel
        const rTop = rfLive(0), angShift = Math.floor(((angle / TAU) % 1 + 1) % 1 * 64);
        if (yB > -2) {
          for (let y = Math.max(0, Math.ceil(yT)); y < Math.min(n, yB); y++) {
            const v = (y + 0.5 - yT) / Math.max(1, H), r = Math.max(0.8, rfLive(v));
            const dr = (rfLive(Math.min(1, v + 0.05)) - rfLive(Math.max(0, v - 0.05))) / 0.1 / Math.max(1, H);
            const ring = open && c > 7 && ((y - Math.round(yB)) % 3 + 3) % 3 === 0;
            const vTex = clamp(Math.floor(v * 31), 0, 31), stamped = stampedBands[clamp(Math.floor(v * 15), 0, 15)];
            for (let x = Math.round(cx + ox - r); x < Math.round(cx + ox + r); x++) {
              const nx = (x + 0.5 - cx - ox) / r, nz = Math.sqrt(Math.max(0, 1 - nx * nx));
              let l = -nx * ls * 0.65 + nz * 0.45 - dr * 0.5 - (1 - v) * 0.05;
              let col = l > 0.78 ? mix(CY[3], CY[4], 0.5) : l > 0.5 ? CY[3] : l > 0.12 ? CY[2] : l > -0.3 ? CY[1] : CY[0];
              if (ring && Math.abs(nx) < 0.9 && !leg) col = mix(col, CY[0], 0.32);
              if (!leg && clayK === 'Iron Speckle') {
                const uA = (Math.floor((Math.asin(clamp(nx, -1, 1)) / TAU + 0.5) * 32) + (angShift >> 1)) & 31;
                if (K.hash(uA, vTex, seed) < 0.11) col = CY[0];
              }
              if (leg) {
                const uTex = (Math.floor((Math.asin(clamp(nx, -1, 1)) / TAU + 0.5) * 64) + angShift) & 63;
                const tv = cylTex[vTex * 64 + uTex];
                if (leg.id === 0 && tv > 0) col = tv === 2 && l > 0.1 ? legHi : legAcc;
                else if (leg.id === 1) {
                  // Anodized oil-slick titanium: continuous thin-film iridescent hue shift + machined facets + razor mirror speculars!
                  const facetIdx = legT2 === 'Hex Flutes' ? (uTex >> 3) : 0;
                  const fShift = legT2 === 'Hex Flutes' ? ((facetIdx & 1) ? 0.18 : -0.14) : 0;
                  const irIdx = (Math.floor((nx * 20 - v * 26 + dr * 10 + (uTex * 0.25) + fShift * 18) + 256) & 63);
                  const baseIr = anodLut[irIdx];
                  const mL = l + fShift;
                  if (tv === 3) col = mix(baseIr, legHi, 0.72); // crisp chamfered mirror edge
                  else if (tv === 2) col = mix(baseIr, ink, 0.58); // machined recessed knurl / facet groove
                  else if (mL > 0.72) col = mix(baseIr, legHi, 0.62); // bright overhead lightbar reflection
                  else if (mL < -0.25) col = Math.abs(nx - ls * 0.72) < 0.16 ? mix(baseIr, legAcc, 0.55) : mix(baseIr, ink, 0.52); // metallic bounce rim vs deep tinted shadow
                  else col = baseIr;
                } else if (leg.id === 2) {
                  // Incandescent core glow with directional 3D form & tinted volcanic crust plates
                  col = tv === 2 ? mix(CY[0], hx('#1a121c'), 0.6) : CY[clamp(Math.floor(1.2 + nz * 2.6 + l * 0.85 - (v > 0.85 ? 0.9 : 0)), 1, 4)];
                }
              }
              if (stamped) col = leg ? legHi : mix(CY[0], WET, (x + Math.floor(angle * 4)) & 1 ? 0.8 : 0.15);
              if (Math.abs(nx + ls * 0.42) < (leg && leg.id === 1 ? 0.13 : 0.11)) col = leg && leg.id === 1 ? mix(col, legHi, 0.78) : mix(CY[4], WET, 0.4);
              put(Lp, x, y, col);
            }
          }
          // Vessel rim & interior opening
          if (open > 0 && yT > -3) {
            const rx = rTop, ry = Math.max(1.2, rTop * 0.32), ix = Math.max(0.6, (rTop - 1.6) * Math.min(1, open * 1.2)), iy = Math.max(0.6, ry - 1.1);
            K.ell(Lp, cx + ox, yT, rx, ry, (x, y, nx, ny) => {
              const ex = (x + 0.5 - cx - ox) / ix, ey = (y + 0.5 - yT) / iy;
              if (ex * ex + ey * ey <= 1) return leg && leg.id === 2 ? CY[4] : (ey < 0 ? (ex * ls > 0 ? CY[1] : CY[0]) : mix(CY[0], ink, 0.4));
              if (leg && leg.id === 1) {
                const rimIr = anodLut[(Math.floor((nx * 24 + angShift * 0.5) + 256) & 63)];
                return ny < 0 ? mix(rimIr, legHi, 0.55) : -nx * ls > 0.25 ? legHi : mix(rimIr, CY[3], 0.35);
              }
              return ny < 0 ? CY[3] : -nx * ls > 0.3 ? CY[4] : CY[2];
            });
          } else K.ell(Lp, cx + ox, yT + 0.5, rTop + 0.5, 1.2, (x, y, nx) => (-nx * ls > 0 ? CY[3] : CY[2]));
          if (formK === 'Jug' && c > 29 && open) {
            const sx = Math.round(cx + ox + ls * (rTop + 0.5));
            put(Lp, sx, Math.round(yT) - 1, CY[3]); put(Lp, sx + ls, Math.round(yT) - 1, CY[3]); put(Lp, sx, Math.round(yT), CY[2]); put(Lp, sx + ls, Math.round(yT) - 2, CY[4]);
          }
          // Wet spinning glints
          if (open && sp + kick > 0.05) for (const gl of glints) {
            const th = gl.a + angle * (1 + gl.v * 0.1), cz = Math.cos(th);
            if (cz < 0.25) continue;
            const v = gl.v, y = Math.round(yT + v * H), r = rfLive(v), x = cx + ox + r * Math.sin(th) * 0.92;
            for (let q = 0; q < gl.len; q++) {
              const xx = Math.round(x - gl.len / 2 + q), i = y * n + xx;
              if (y >= 0 && y < n && Lp.d[i]) Lp.d[i] = q === 0 || q === gl.len - 1 ? CY[4] : WET;
            }
          }
          commitBox(g, Lp, ink, cx - 17, Math.max(0, yT - 6), cx + 17, Math.min(n - 1, yB + 1));
        }

        // Slimmer, lower-angled hands (or iron shaping paddles in Magma Crucible) so wheel & pan stay clearly readable!
        if (hand > 0) {
          const hy = Math.round(yB - hv * H + (1 - hand) * 14);
          const rv = rfLive(clamp((hy - yT) / Math.max(1, H), 0, 1));
          const hxs = [-1, 1].map(s => cx + ox + s * (rv + 2.8 + (1 - hand) * 10));
          for (const s of [-1, 1]) {
            const hx0 = hxs[(s + 1) >> 1], ax = cx + s * 25, ay = n + 10, lt = s === ls ? 1 : 0;
            const ddx = ax - hx0, ddy = ay - hy, len = Math.hypot(ddx, ddy);
            const x0 = Math.max(0, Math.floor(Math.min(hx0, ax) - 4)), x1 = Math.min(n - 1, Math.ceil(Math.max(hx0, ax) + 4));
            for (let y = Math.max(0, hy - 2); y < n; y++) for (let x = x0; x <= x1; x++) {
              const px = x + 0.5 - hx0, py = y + 0.5 - hy, u = (px * ddx + py * ddy) / len, w = (px * ddy - py * ddx) / len;
              if (u < 2 || u > len) continue;
              const sl = u > len - 12, hw = sl ? 3.2 : 1.8 + Math.min(1, u / 16) * 0.7;
              if (Math.abs(w) > hw) continue;
              const sd = (w * s) / hw;
              let col = sd < -0.45 ? SK[lt ? 3 : 2] : sd < 0.4 ? SK[lt ? 2 : 1] : SK[lt ? 1 : 0];
              if (sl) col = u < len - 11 ? SL[3] : sd < -0.3 ? SL[lt ? 3 : 2] : sd < 0.5 ? SL[lt ? 2 : 1] : SL[0];
              put(Lh, x, y, col);
            }
          }
          commitBox(g, Lh, ink, 0, Math.max(0, hy - 4), n - 1, n - 1);
          for (const s of [-1, 1]) {
            const hx0 = hxs[(s + 1) >> 1], lt = s === ls ? 1 : 0;
            K.ell(Lh, hx0 + s * 0.5, hy, 2.6, 3.6, (x, y, nx, ny) => { const l = -nx * s * 0.4 - ny * 0.6 + (lt ? 0.35 : -0.1); return l > 0.5 ? SK[3] : l > 0 ? SK[2] : SK[1]; });
            for (let f = 0; f < 3; f++) {
              const fy = hy - 2 + f * 2, fl = f === 1 ? 3 : 2;
              for (let q = 0; q < fl; q++) put(Lh, Math.round(hx0 - s * (2 + q)), fy, q === fl - 1 ? (leg && leg.id === 2 ? CY[3] : mix(SK[2], CY[3], 0.55)) : (lt || f === 0 ? SK[3] : SK[2]));
            }
          }
          commitBox(g, Lh, ink, 0, Math.max(0, hy - 7), n - 1, Math.min(n - 1, hy + 6));
        }

        // Pan front rim
        for (let q = 0; q < rimCells.length; q += 2) d[rimCells[q]] = rimCells[q + 1];

        // Flying wet slip / gold leaf / ink / forge spark droplets
        for (let i = droplets.length - 1; i >= 0; i--) {
          const sp = droplets[i];
          sp.life -= dt;
          if (sp.life <= 0) { droplets.splice(i, 1); continue; }
          sp.x += sp.vx * dt; sp.y += sp.vy * dt; sp.vy += 30 * dt;
          put(g, Math.round(sp.x), Math.round(sp.y), sp.col);
        }
        // Sub-legendary Rare Find overlays for Pottery Wheel
        if (!leg && rf.tier === 1) {
          // Rare · Gold Rim Glaze shimmering along the spinning pot's rim!
          const ry0 = clamp(Math.round(yT), 4, n - 6);
          const rr = Math.max(3, Math.round(rTop));
          const g0 = hx('#c48818'), g1 = hx('#f4c430'), g2 = hx('#fff498');
          for (let dx = -rr; dx <= rr; dx++) {
            const x = Math.round(cx + ox + dx);
            const glint = Math.abs(dx - Math.sin(t * 4.5) * rr * 0.7) < 1.3;
            put(g, x, ry0, glint ? WHITE : (dx & 1) ? g2 : g1);
            if (Math.abs(dx) < rr && ((dx + Math.floor(t * 4)) % 3 === 0)) put(g, x, ry0 + 1, g0);
          }
          if (Math.sin(t * 7) > 0.25) { put(g, Math.round(cx + ox + rr + 1), ry0 - 2, WHITE); put(g, Math.round(cx + ox - rr - 1), ry0 - 1, g2); }
        } else if (!leg && rf.tier === 2) {
          // Secret · Studio Cat peering curiously over the top pottery shelf at the spinning wheel!
          const cx0 = ls > 0 ? 7 : n - 8, cy0 = Math.max(6, shelves[0] - 2);
          const blink = Math.sin(t * 2.1) > 0.9, wag = Math.round(Math.sin(t * 3.8) * 1.4);
          const c0 = hx('#362c3a'), c1 = hx('#685c6e'), c2 = hx('#a89cae');
          // Cat ears, head & paws over shelf
          put(g, cx0 - 2, cy0 - 4, c1); put(g, cx0 + 2, cy0 - 4, c1);
          rect(g, cx0 - 2, cy0 - 3, 5, 3, c1); put(g, cx0 - 1, cy0 - 3, c2);
          put(g, cx0 - 1, cy0 - 2, blink ? c0 : hx('#ffd648')); put(g, cx0 + 1, cy0 - 2, blink ? c0 : hx('#ffd648'));
          put(g, cx0, cy0 - 1, hx('#f09ca8')); // tiny pink nose
          put(g, cx0 - 2, cy0, hx('#f4efe8')); put(g, cx0 + 2, cy0, hx('#f4efe8')); // white paws resting on shelf
          put(g, cx0 - 3, cy0 - 1, c0); put(g, cx0 - 4, cy0 - 2 + wag, c1);
        }
      };
    },
  });
})();

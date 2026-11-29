// Daily issue: from collections-replacements/lab/public/js/p59-creatures.js (server/tools/import-daily-issue.mjs), its counted pieces only
// Set 4 · Creatures: real animals at home, drawn big in chunky cells, never still: penguins on the ice, an owl
// under the moon, frogs in a summer pond. Each answers taps and holds/drags, with rich standard variety and
// three transformative 1/400 Legendary editions per piece. Uses the U.K4 kit from p31-cartography.
(function () {
  'use strict';
  const Math = window.Math;
  const P = window.Proto, U = P.U, X = U.X, K = U.K4;
  const add = def => P.addPixel(Object.assign({ set: 4, fam: 'Critter Call' }, def));
  const T = (g, k, v) => (g.trait ? g.trait(k, v) : v);
  const { mixPk: mix, shade, put, rect, line } = X;
  const hx = K.hx, TAU = Math.PI * 2, WHITE = 0xffffffff;
  const cl = (v, a, b) => (v < a ? a : v > b ? b : v);
  const ramp = s => s.trim().split(/\s+/).map(hx);
  const ease = u => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));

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

  // A sprite from rows of chars, with a 1-cell outline '9' added round it (so it stays readable on any ground).
  function inked(rows) {
    const h = rows.length + 2, w = Math.max(...rows.map(r => r.length)) + 2, c = new Uint8Array(w * h);
    rows.forEach((r, y) => { for (let x = 0; x < r.length; x++) if (r[x] !== '.') c[(y + 1) * w + x + 1] = r.charCodeAt(x); });
    const o = c.slice();
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (o[y * w + x]) continue;
      if ((x > 0 && o[y * w + x - 1]) || (x < w - 1 && o[y * w + x + 1]) || (y > 0 && o[(y - 1) * w + x]) || (y < h - 1 && o[(y + 1) * w + x])) c[y * w + x] = 57;
    }
    return { w, h, c };
  }
  const vflip = s => { const c = new Uint8Array(s.w * s.h); for (let y = 0; y < s.h; y++) c.set(s.c.subarray((s.h - 1 - y) * s.w, (s.h - y) * s.w), y * s.w); return { w: s.w, h: s.h, c }; };
  const topOf = (s, rows) => ({ w: s.w, h: rows, c: s.c.slice(0, rows * s.w) });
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
  const at = (g, s, x, y, map, flip) => K.blit(g, s, Math.round(x - s.w / 2), Math.round(y - s.h + 1), map, flip);
  // Fast elliptical ripple ring
  function ring(g, cx, cy, rx, ry, col, a, yMin = 0) {
    const { n, d } = g, m = Math.max(14, Math.min(36, Math.round(rx * 5)));
    for (let k = 0; k < m; k++) {
      const th = (k / m) * TAU, x = Math.round(cx + Math.cos(th) * rx), y = Math.round(cy + Math.sin(th) * ry);
      if (x >= 0 && x < n && y >= yMin && y < n) d[y * n + x] = a >= 0.99 ? col : mix(d[y * n + x], col, a);
    }
  }

  // ================================================================ 1. Penguins on Ice
  // Penguins side on, facing right. K back, f flipper (lit edge), W belly, w belly shade, O beak, E eye, F feet,
  // a head mark, e cheek patch, b breast patch.
  const PEN = {
    stand: inked([
      '..KKK...',
      '.KaaKK..',
      '.KeKKEOO',
      '.KeeKbb.',
      '.KKKbWW.',
      'KKKKWWW.',
      'KKffWWW.',
      'KKffWWW.',
      'KKffWWw.',
      '.KKfWWw.',
      '.KKKWWw.',
      '..KWWw..',
      '..FF.FF.',
    ]),
    step: inked([
      '..KKK...',
      '.KaaKK..',
      '.KeKKEOO',
      '.KeeKbb.',
      '.KKKbWW.',
      'fKKKWWW.',
      'ffKKWWW.',
      '.fKKWWW.',
      '.KKKWWw.',
      '.KKKWWw.',
      '.KKKWWw.',
      '..KWWw..',
      '...FFF..',
    ]),
    flap: inked([
      '..KKK....',
      '.KaaKK...',
      '.KeKKEOO.',
      '.KeeKbb..',
      'fKKKbWW..',
      'ffKKWWW..',
      '.fKKWWW..',
      '..KKWWW..',
      '.KKKWWw..',
      '.KKKWWw..',
      '.KKKWWw..',
      '..KWWw...',
      '..FF.FF..',
    ]),
    belly: inked([
      '..........KKK..',
      '...KKKKKKKaaKK.',
      'FKKKKKKKKKKeKEOO',
      '.KKKffffKKKKbb.',
      '..WWWWWWWWWWWW.',
      '...wwwwwwwww...',
    ]),
  };
  PEN.dive = vflip(PEN.stand);
  PEN.swim = topOf(PEN.stand, 7);
  const CHICK = inked([
    '.CCC..',
    'CCCCEk',
    'CCCCC.',
    'CcCCCC',
    'CCCCCc',
    'CcCCcC',
    '.CCcC.',
    '.F..F.',
  ]);
  const KINDS = {
    King: { a: 'K', e: '#f2a02a', b: '#f6c24a', O: '#e8742a', E: '#6a7690', chick: ramp('#6a5444 #8e7660') },
    Gentoo: { a: 'W', e: 'K', b: 'W', O: '#f0742a', E: '#c8d4e4', chick: ramp('#7a8494 #a2acba') },
    Rockhopper: { a: '#f2d040', e: 'K', b: 'W', O: '#d8502a', E: '#e0303a', chick: ramp('#6a7080 #8e94a2') },
    Chinstrap: { a: 'K', e: 'W', b: 'W', O: '#2a2e3e', E: '#9aa8be', chick: ramp('#8892a4 #c4ccd8'), strap: true },
    Emperor: { a: 'K', e: '#f8cc70', b: '#fae0a0', O: '#d8663a', E: '#7c88a2', chick: ramp('#7c8698 #cfd8e4') },
  };
  const ICE_LIGHT = {
    Midday: {
      sky: ramp('#4a7ed6 #649ce2 #88bcea #b0dcf0'), sea: ramp('#5a94cc #3c78b8 #2c62a2 #22508a #1c4276'), sun: ramp('#e2f0fc #fffbe8'), sunX: 0.8, sunY: 0.13,
      snow: ramp('#86a8cc #b0cce6 #dcecf8 #f0f8fc'), face: ramp('#245a92 #3478ae #58a0cc #94c8e6 #dcf0fa'), sub: ramp('#2e8aaa #3ca2bc'), rock: ramp('#2a2a3a #3e3e50 #6a6a7e'),
      berg: ramp('#9cc0e0 #d8eaf8 #f4faff'), back: ramp('#121a2c #222c42 #4a5a78'), belly: ramp('#b8cadc #f4f7fa'), ink: hx('#0c1424'), glint: hx('#e8f4ff'),
    },
    'Low Sun': {
      sky: ramp('#34407e #5e5a9a #a06e9e #e0909a #f8c08a'), sea: ramp('#c890a0 #8a6c9a #5a5288 #423e74 #322e60'), sun: ramp('#ffc47a #fff2c8'), sunX: 0.24, sunY: 0.36,
      snow: ramp('#6c6aa0 #9890c4 #e2b8c4 #ffe0c6'), face: ramp('#2a2c66 #403e84 #6462a6 #9c94c8 #f4cebe'), sub: ramp('#3e5a92 #4e72a6'), rock: ramp('#221c34 #3a2e4a #7a5a6a'),
      berg: ramp('#7a74b2 #e8b4bc #ffe4cc'), back: ramp('#14122a #262242 #8a5a6a'), belly: ramp('#b4a4c4 #ffe8d6'), ink: hx('#100c22'), glint: hx('#ffe2a0'),
    },
    'Polar Dawn': {
      sky: ramp('#263268 #464e8e #7e6ea8 #c88eb4 #f2c2cc'), sea: ramp('#a68ab4 #6e689c #484c82 #343868 #262a52'), sun: ramp('#ffd4dc #fff4ee'), sunX: 0.76, sunY: 0.28,
      snow: ramp('#6c76a8 #9ea4cc #d8d4e8 #f8ecf2'), face: ramp('#263670 #3c508e #647ab2 #9cb0d8 #e4dcf0'), sub: ramp('#366088 #4c7ca2'), rock: ramp('#222036 #38344e #6a627e'),
      berg: ramp('#888ec0 #d4cce4 #f8eef4'), back: ramp('#14162c #262a48 #68628c'), belly: ramp('#bcc2dc #f8f0f6'), ink: hx('#0e1024'), glint: hx('#ffe0e8'),
    },
    Aurora: {
      sky: ramp('#060a1e #0a1230 #0f1c3e #16284a'), sea: ramp('#1a3452 #122a46 #0e213a #0b1a30 #081426'), aurora: ramp('#145850 #209472 #42cca0 #a0f4d0'),
      snow: ramp('#2a4464 #3e6484 #6a9cb2 #9ccfd2'), face: ramp('#0a1a34 #12304e #1e4a6a #31708a #6ab0b8'), sub: ramp('#12445a #1a5a6a'), rock: ramp('#060a14 #0e1626 #1e3442'),
      berg: ramp('#1c3452 #3e6a84 #6aa4b0'), back: ramp('#040812 #0e1628 #2e6e68'), belly: ramp('#5e8294 #a6d4d0'), ink: hx('#050812'), glint: hx('#8ae8c8'),
    },
    Snowstorm: {
      sky: ramp('#3a4c68 #546884 #7288a4 #94aac2'), sea: ramp('#4a6684 #344e6c #263e5a #1c324a #16283e'), sun: ramp('#c8d8e8 #e4eef6'), sunX: 0.72, sunY: 0.18,
      snow: ramp('#7a92ae #a6bcd4 #d2e2f0 #ecf4fa'), face: ramp('#244466 #365c82 #527ca0 #86acc8 #cbe0ee'), sub: ramp('#2a6882 #3c829c'), rock: ramp('#222834 #363e4c #5c6676'),
      berg: ramp('#7e96b2 #b8cce0 #dceaf4'), back: ramp('#101624 #1e283c #485872'), belly: ramp('#b2c2d4 #eef4f8'), ink: hx('#0c1220'), glint: hx('#dceaf6'),
    },
  };

  add({
    name: 'Penguins on Ice', countTraits: ["Penguins","Colony","Sighting","Rare Find"], seed: 0, sizes: [50], fps: 12,
    interactive: 'Tap ice to toboggan or dive; tap sea to toss a fish; hold & drag to dangle a fish lure or stir snow.',
    recipe: 'A lively penguin colony on drifting ice floes, rocky shores, twin floes, or sculpted glacier arches under midday sun, golden low sun, polar dawn, snowstorms or swaying aurora. Kings, gentoos, rockhoppers, chinstraps and emperors waddle, toboggan and dive, with rare sightings of fishing holes, orca fins or ice lanterns. Tap the sea to toss a fish, tap a penguin to launch a slide or dive, or hold and drag a fish lure or snow breeze.',
    make(R, U, g) {
      const { n, d } = g;
      const leg = legOf(g, 'Penguins on Ice', ['Titanium Floe', 'Crystal Glacier', 'Meteor Drift']);
      const seed = R.int(1, 9999);
      const kindK = wpickH(R, g, 'King', [['King', 24], ['Gentoo', 24], ['Rockhopper', 22], ['Chinstrap', 18], ['Emperor', 12]]);
      const KD = KINDS[kindK];
      const lightK = wpickH(R, g, 'Midday', [['Midday', 20], ['Low Sun', 22], ['Polar Dawn', 20], ['Aurora', 20], ['Snowstorm', 18]]);
      const iceK = wpickH(R, g, 'Floe', [['Floe', 24], ['Shore', 22], ['Berg', 20], ['Twin Floes', 18], ['Ice Arch', 16]]);
      const sightK = wpickH(R, g, 'Calm Sea', [['Calm Sea', 26], ['Snowfall', 22], ['Fish Hole', 22], ['Orca Fin', 18], ['Ice Lantern', 12]]);
      let count = g.home ? 4 : R.int(3, 6);
      const hor = 21 + R.int(-1, 1);
      const side = R.sign();

      // Legendary setup (uses leg.R only so standard R stays untouched)
      let legCfg = null;
      if (leg) {
        const LR = leg.R;
        if (leg.id === 0) {
          // Titanium Floe (Metal: Anodized Oil-Slick Titanium)
          const finishK = wpick(LR, [['Oil-Slick', 4], ['Arc Cobalt', 3], ['Heat-Blued', 3]]);
          const archK = wpick(LR, [['Stepped Monolith', 4], ['Blade Ridge', 3], ['Hex Bulkhead', 3]]);
          const sheenK = wpick(LR, [['Prism Sweep', 4], ['Star Glints', 3], ['Chrome Mirror', 3]]);
          const finishes = {
            'Oil-Slick': {
              sky: ramp('#060918 #0b112c #131c44 #1f2b5e'),
              sea: ramp('#141c3e #0d1430 #090e24 #060918'),
              slick: ramp('#1e46a8 #5c34b8 #b43c88 #e6ac38 #fff6d4'),
              metal: ramp('#121a30 #263658 #4c6490 #9cb4d8 #eef6ff'),
              gold: ramp('#946218 #dca22e #ffe88a'),
              ink: hx('#060814'),
            },
            'Arc Cobalt': {
              sky: ramp('#050b1c #091532 #10244e #1a3870'),
              sea: ramp('#122850 #0c1c3c #08132a #050c1c'),
              slick: ramp('#1458b8 #26a0e0 #5a64e8 #d8b454 #f2faff'),
              metal: ramp('#101c34 #223860 #486e9e #9ac0e8 #f0f8ff'),
              gold: ramp('#8c6a24 #d8b44c #fff0a8'),
              ink: hx('#050914'),
            },
            'Heat-Blued': {
              sky: ramp('#0c071a #180e32 #26164c #382268'),
              sea: ramp('#221440 #160d2c #0e081e #080514'),
              slick: ramp('#3e2890 #88329e #cc6032 #f0be44 #fff4d0'),
              metal: ramp('#181428 #302848 #5e5078 #aea0c6 #f6eefc'),
              gold: ramp('#9e5218 #e4942e #ffe488'),
              ink: hx('#080512'),
            },
          };
          legCfg = {
            finishK, archK, sheenK, F: finishes[finishK],
            ridgeSide: LR.sign(), sheenPhase: LR.range(0, TAU),
          };
          T(g, 'Edition', 'Legendary · ' + leg.name);
          T(g, 'Finish', finishK); T(g, 'Machining', archK); T(g, 'Sheen', sheenK); T(g, 'Penguins', kindK);
        } else if (leg.id === 1) {
          // Crystal Glacier
          const prismK = wpick(LR, [['Sapphire', 4], ['Amethyst', 3], ['Glacier Teal', 3]]);
          const coreK = wpick(LR, [['Solar Gold', 4], ['Rose Quartz', 3], ['Ice Cyan', 3]]);
          const vaultK = wpick(LR, [['Spire', 4], ['Cathedral', 3], ['Shard Arch', 3]]);
          const prisms = {
            Sapphire: { sky: ramp('#080e28 #0e1c48 #18306e #244896'), ice: ramp('#183670 #2c5ca6 #5292d8 #94ccf8 #e4f6ff'), sea: ramp('#142a58 #0e2046 #0a1836 #081228') },
            Amethyst: { sky: ramp('#140a2a #24144a #3c2272 #583498'), ice: ramp('#301a60 #543098 #8858cc #be92f2 #f0dcff'), sea: ramp('#241448 #1a0e36 #120a28 #0c061c') },
            'Glacier Teal': { sky: ramp('#061622 #0c2a3e #14445e #1e627e'), ice: ramp('#124056 #206e88 #44a8be #8ae0ec #defafe'), sea: ramp('#0e3244 #0a2434 #081a28 #06121c') },
          };
          const cores = {
            'Solar Gold': ramp('#c87420 #f2b438 #ffe88a'),
            'Rose Quartz': ramp('#b83878 #ee74ae #ffc8e4'),
            'Ice Cyan': ramp('#2094c8 #5ce0f8 #d8faff'),
          };
          legCfg = {
            prismK, coreK, vaultK, P: prisms[prismK], core: cores[coreK],
            ink: hx('#060818'), glint: cores[coreK][2], spireSide: LR.sign(),
          };
          T(g, 'Edition', 'Legendary · ' + leg.name);
          T(g, 'Prism', prismK); T(g, 'Core', coreK); T(g, 'Vault', vaultK); T(g, 'Penguins', kindK);
        } else {
          // Meteor Drift (Astral/Space: Meteor Storm Cosmos)
          const showerK = wpick(LR, [['Solar Flare', 4], ['Supernova Rose', 3], ['Ion Comet', 3]]);
          const horizonK = wpick(LR, [['Radiant Nebula', 4], ['Crescent Moon', 3], ['Twin Moons', 3]]);
          const barrageK = wpick(LR, [['Left Barrage', 4], ['Right Barrage', 3], ['Bolide Storm', 3]]);
          const showers = {
            'Solar Flare': {
              sky: ramp('#050616 #0b0d2a #161644 #261d58'),
              sea: ramp('#1a143e #120f30 #0b0a22 #060616'),
              fire: ramp('#b8381c #f27824 #ffc648 #fff8d4'),
              neb: ramp('#2e1a58 #5c287a #9e3e6e'),
              floe: ramp('#141430 #262652 #464078 #8676aa #ffdca0'),
              ink: hx('#050512'),
            },
            'Supernova Rose': {
              sky: ramp('#090516 #150b2e #241248 #381b64'),
              sea: ramp('#261244 #190c30 #100820 #080414'),
              fire: ramp('#9c225a #e64886 #ff94b8 #ffedf4'),
              neb: ramp('#3a1656 #7a2678 #c84688'),
              floe: ramp('#1c1032 #341d54 #5c367c #a66cb2 #ffd2e6'),
              ink: hx('#070412'),
            },
            'Ion Comet': {
              sky: ramp('#040816 #08122c #102046 #1a3264'),
              sea: ramp('#14264e #0d1a38 #081126 #050916'),
              fire: ramp('#1878c4 #38c4f4 #94f2ff #f2ffff'),
              neb: ramp('#123262 #225c92 #4498ba'),
              floe: ramp('#0e1c38 #1c345e #385e8e #78a8d4 #d4f8ff'),
              ink: hx('#040712'),
            },
          };
          const dir = barrageK === 'Right Barrage' ? -1 : 1;
          const mCount = barrageK === 'Bolide Storm' ? 7 : 5;
          const meteors = Array.from({ length: mCount }, (_, i) => ({
            x0: dir > 0 ? LR.range(2, 28) : LR.range(22, 48),
            y0: LR.range(0, 6),
            sp: LR.range(14, 22),
            len: LR.int(7, 11),
            ph: (i / mCount) * 3.0 + LR.range(0, 0.25),
            P: 3.0,
            big: i < 2 || (barrageK === 'Bolide Storm' && i === 2),
          }));
          legCfg = {
            showerK, horizonK, barrageK, S: showers[showerK], dir, meteors,
            moonX: LR.range(0.18, 0.82) * n,
          };
          T(g, 'Edition', 'Legendary · ' + leg.name);
          T(g, 'Shower', showerK); T(g, 'Horizon', horizonK); T(g, 'Barrage', barrageK); T(g, 'Penguins', kindK);
        }
      }

      const C = ICE_LIGHT[lightK];
      const cx = iceK === 'Shore' ? (side < 0 ? -10 : n + 10) : n / 2 + (g.home ? 0 : R.range(-3, 3));
      const hw = iceK === 'Shore' ? R.range(46, 52) : g.home ? 22 : R.range(19, 23);
      const yb = hor + 5 + R.int(0, 2), yf = yb + 9 + R.int(0, 2), cy = (yb + yf) / 2, ry = (yf - yb) / 2, faceH = 5;
      const twin = !leg && iceK === 'Twin Floes';
      const depth = x => {
        if (twin) {
          const uL = Math.abs(x + 0.5 - 11.5) / 10.5, uR = Math.abs(x + 0.5 - 38.5) / 10.5;
          const dL = uL >= 1 ? 0 : ry * 0.92 * Math.pow(1 - Math.pow(uL, 4), 0.25);
          const dR = uR >= 1 ? 0 : ry * 0.92 * Math.pow(1 - Math.pow(uR, 4), 0.25);
          return Math.max(dL, dR);
        }
        const u = Math.abs(x + 0.5 - cx) / hw;
        if (u >= 1) return 0;
        return ry * Math.pow(1 - Math.pow(u, 4), 0.25);
      };
      const backY = new Int16Array(n), frontY = new Int16Array(n), waterY = new Int16Array(n);
      for (let x = 0; x < n; x++) {
        const dp = depth(x);
        if (dp < 1) { backY[x] = frontY[x] = waterY[x] = -1; continue; }
        backY[x] = Math.round(cy - dp + (K.hash(x >> 2, 1, seed) < 0.3 ? 1 : 0));
        frontY[x] = Math.round(cy + dp);
        waterY[x] = frontY[x] + Math.round(faceH * Math.min(1, dp / ry * 1.4)) + (K.hash(x >> 1, 2, seed) < 0.25 ? 1 : 0);
      }
      const onIce = x => x >= 0 && x < n && backY[x | 0] >= 0;

      // Precompute static background into `bg`
      const bg = new Uint32Array(n * n), g0 = { n, d: bg };
      const stars = [];
      let sunX = n * C.sunX, sunLeft = true;
      let holeX = -99, holeY = -99, lanternX = -99, lanternY = -99;

      if (!leg) {
        K.bands(g0, 0, hor, C.sky);
        if (lightK === 'Aurora') {
          for (let k = 0; k < 26; k++) stars.push({ x: R.int(0, n - 1), y: R.int(0, hor - 3), ph: R.range(0, TAU), big: R.bool(0.15) });
        } else {
          sunX = n * (side > 0 && (lightK === 'Low Sun' || lightK === 'Polar Dawn') ? 1 - C.sunX : C.sunX);
          const sy = n * C.sunY;
          if (lightK !== 'Snowstorm') {
            K.glow(g0, sunX, sy, lightK === 'Midday' ? 11 : 16, C.sun[0], 4, lightK === 'Midday' ? 0.3 : 0.45);
            K.ell(g0, sunX, sy, 3.2, 3.2, (x, y) => (y < hor ? C.sun[1] : 0));
          } else {
            K.glow(g0, sunX, sy, 12, C.sun[0], 3, 0.28);
          }
          sunLeft = sunX < n / 2;
        }
        K.bands(g0, hor, n, C.sea);
        // Far bergs on the horizon
        const nb = R.int(2, 3);
        for (let k = 0; k < nb; k++) {
          const bx = (k + 0.5) / nb * n + R.range(-5, 5), bw = R.range(5, 10), bh = R.range(3, 7), flat = R.bool(0.5), pk = bx + R.range(-bw * 0.3, bw * 0.3);
          for (let x = Math.floor(bx - bw); x <= Math.ceil(bx + bw); x++) {
            if (x < 0 || x >= n) continue;
            const u = Math.abs(x + 0.5 - bx) / bw; if (u > 1) continue;
            const top = Math.round(hor - bh * (flat ? Math.min(1, (1 - u) * 3) : (x < pk ? (x + 0.5 - (bx - bw)) / (pk - bx + bw) : (bx + bw - x - 0.5) / (bx + bw - pk))));
            const lit = sunLeft ? x < pk : x >= pk;
            for (let y = Math.max(0, top); y < hor; y++) bg[y * n + x] = y === top ? C.berg[2] : lit ? C.berg[1] : C.berg[0];
            if (K.hash(x, k, seed) < 0.6) bg[(hor + 1) * n + x] = mix(bg[(hor + 1) * n + x], C.berg[1], 0.35);
          }
        }
        // Floe snow top, ice face, underwater shelf
        for (let x = 0; x < n; x++) {
          if (backY[x] < 0) continue;
          const sunU = sunLeft ? x / n : 1 - x / n;
          for (let y = backY[x]; y <= frontY[x]; y++) {
            if (y < 0 || y >= n) continue;
            const v = y === backY[x] ? 3 : y >= frontY[x] - 1 ? 2 : K.hash(x >> 2, (y + (x >> 3)) >> 1, seed + 3) < 0.18 ? 2 : 3;
            bg[y * n + x] = v === 3 && sunU > 0.75 && lightK !== 'Midday' ? mix(C.snow[3], C.snow[2], 0.4) : C.snow[v];
          }
          for (let y = frontY[x] + 1; y < waterY[x] && y < n; y++) {
            const r = (y - frontY[x] - 1) / Math.max(1, waterY[x] - frontY[x] - 1);
            let v = r < 0.2 ? 4 : r < 0.45 ? 3 : r < 0.75 ? 2 : 1;
            if (K.hash(x, 7, seed) < 0.06 && r > 0.3) v = Math.max(0, v - 1);
            bg[y * n + x] = C.face[v];
            if (iceK === 'Shore' && K.hash(x >> 1, y >> 1, seed + 5) < 0.42) bg[y * n + x] = r < 0.3 ? C.rock[2] : K.hash(x, y, seed) < 0.5 ? C.rock[1] : C.rock[0];
          }
          for (let y = waterY[x]; y < Math.min(n, waterY[x] + 4); y++) {
            const inset = (y - waterY[x]) * 2;
            const refCx = twin ? (x < n / 2 ? 11.5 : 38.5) : cx;
            if (depth(x - inset * Math.sign(x + 0.5 - refCx)) > 0.5) bg[y * n + x] = y - waterY[x] < 2 ? C.sub[1] : C.sub[0];
          }
        }
        // Dark outer edge of floe(s)
        for (let x = 0; x < n; x++) if (backY[x] >= 0 && (x === 0 || backY[x - 1] < 0 || x === n - 1 || backY[x + 1] < 0)) {
          const ox = x === 0 || backY[x - 1] < 0 ? x - 1 : x + 1;
          if (ox >= 0 && ox < n) for (let y = backY[x]; y < waterY[x] && y < n; y++) bg[y * n + ox] = mix(C.ink, C.sea[2], 0.3);
        }
        // Berg or Ice Arch
        if (iceK === 'Berg') {
          const end = R.sign(), bw = R.range(7, 10), bxc = cx + end * (hw - bw - 2), bh = R.range(11, 15);
          const lx = bxc - bw, rx = bxc + bw, base = Math.round(cy) + 1, pk = bxc + R.range(-bw * 0.4, bw * 0.4);
          const pts = [lx, base, lx + R.range(0, 2), base - bh * R.range(0.5, 0.7), pk - R.range(1, 3), base - bh, pk + R.range(1, 3), base - bh + R.range(0, 2), rx - R.range(0, 2), base - bh * R.range(0.4, 0.6), rx, base];
          const Lb = K.layer(n);
          X.poly(Lb, pts, (x, y) => { const lit = sunLeft ? x + 0.5 < pk - (y - (base - bh)) * 0.15 : x + 0.5 > pk + (y - (base - bh)) * 0.15; return y > base - 2 ? C.face[3] : lit ? (K.hash(x >> 1, y >> 2, seed + 4) < 0.15 ? C.snow[2] : C.snow[3]) : (K.hash(x, y >> 2, seed + 4) < 0.15 ? C.face[2] : C.face[3]); });
          for (let x = 0; x < n; x++) for (let y = 0; y < n; y++) if (Lb.d[y * n + x]) { Lb.d[y * n + x] = mix(C.snow[3], WHITE, lightK === 'Aurora' ? 0 : 0.3); break; }
          K.commit(g0, Lb, mix(C.ink, C.face[1], 0.3));
        } else if (iceK === 'Ice Arch') {
          const Lb = K.layer(n), ax = Math.round(cx), ay = yb + 2, arx = Math.min(19, Math.round(hw - 2)), ary = 17;
          for (let y = Math.max(2, ay - ary - 2); y <= ay + 1; y++) for (let x = Math.max(1, ax - arx - 2); x <= Math.min(n - 2, ax + arx + 2); x++) {
            const jag = Math.sin(x * 0.45 + seed) * 0.08 + Math.cos(x * 0.9) * 0.05;
            const ox = (x - ax) / arx, oy = (y - ay) / ary;
            const dOuter = ox * ox + oy * oy - jag;
            const ix = (x - ax) / (arx - 5.2), iy = (y - ay) / (ary - 5.4);
            const dInner = ix * ix + iy * iy;
            if (dOuter <= 1.0 && dInner >= 1.0 && y <= ay) {
              const lit = sunLeft ? ox < 0.12 : ox > -0.12;
              Lb.d[y * n + x] = dOuter > 0.82 && oy < -0.25 ? C.snow[3] : dInner < 1.28 ? C.face[1] : lit ? C.face[4] : C.face[2];
            }
          }
          K.commit(g0, Lb, mix(C.ink, C.face[0], 0.35));
        }
        // Sightings baked into static bg (Fish Hole / Ice Lantern)
        if (sightK === 'Fish Hole' && !twin) {
          holeX = Math.round(cl(cx + side * (hw * 0.45), 11, n - 12));
          holeY = Math.round(cy + 1);
          K.ell(g0, holeX, holeY, 4.2, 2.1, (x, y, nx, ny) => (ny < -0.35 ? C.face[2] : ny < 0.25 ? C.sea[3] : C.sea[4]));
        } else if (sightK === 'Ice Lantern') {
          lanternX = Math.round(cl(twin ? 12 : cx - side * (hw - 5), 6, n - 7));
          lanternY = Math.round(cy + 1);
          K.glow(g0, lanternX, lanternY - 3, 11, hx('#ffaa44'), 4, 0.32);
          rect(g0, lanternX - 2, lanternY - 5, 5, 5, C.face[3]);
          rect(g0, lanternX - 1, lanternY - 4, 3, 3, hx('#ffd26a'));
          put(g0, lanternX, lanternY - 3, hx('#fff8d8'));
          rect(g0, lanternX - 2, lanternY - 6, 5, 1, C.snow[3]);
          put(g0, lanternX - 3, lanternY - 4, C.ink); put(g0, lanternX + 3, lanternY - 4, C.ink);
        }
      } else if (leg.id === 0) {
        // LEGENDARY 1: Titanium Floe (Anodized Oil-Slick Titanium)
        const F0 = legCfg.F, SL = F0.slick, MT = F0.metal, ink = F0.ink;
        K.bands(g0, 0, hor, F0.sky);
        // Overhead studio arc-light reflection glow
        K.glow(g0, n * (legCfg.ridgeSide > 0 ? 0.28 : 0.72), 6, 18, SL[1], 4, 0.34);
        K.glow(g0, n * (legCfg.ridgeSide > 0 ? 0.28 : 0.72), 4, 9, SL[3], 3, 0.28);
        K.bands(g0, hor, n, F0.sea);
        // Horizon chrome-anodized laser seam
        for (let x = 0; x < n; x++) {
          const idx = Math.min(4, Math.floor(((x / n + 0.15) % 1) * 5));
          bg[hor * n + x] = mix(SL[idx], MT[4], 0.45);
        }
        // CNC-machined anodized titanium horizon architecture
        const Lm = K.layer(n);
        if (legCfg.archK === 'Stepped Monolith') {
          const blocks = legCfg.ridgeSide > 0
            ? [[9, 12, 11], [25, 16, 15], [41, 11, 9]]
            : [[9, 11, 9], [25, 16, 15], [41, 12, 11]];
          for (const [bx, bw, bh] of blocks) {
            const x0 = Math.max(1, bx - (bw >> 1)), x1 = Math.min(n - 1, bx + (bw >> 1)), y0 = hor - bh;
            for (let y = y0; y < hor; y++) for (let x = x0; x < x1; x++) {
              // Chamfer top corners so monoliths read as precision CNC-machined titanium blocks!
              const dy = y - y0;
              if (dy < 2 && (x - x0 < 2 - dy || x1 - 1 - x < 2 - dy)) continue;
              const u = (x - x0) / bw, v = dy / bh;
              const bevel = dy === 0 || (dy < 2 && (x - x0 === 2 - dy || x1 - 1 - x === 2 - dy)) || x === x0;
              const diagSpec = ((x - x0) + dy * 2) % 9 < 2;
              const oil = SL[Math.min(4, Math.floor(((u * 1.1 + v * 0.85) * 4) % 4))];
              Lm.d[y * n + x] = bevel ? MT[4] : diagSpec ? mix(MT[4], oil, 0.45) : u < 0.5 ? mix(MT[3], oil, 0.65) : mix(MT[1], oil, 0.52);
            }
          }
        } else if (legCfg.archK === 'Blade Ridge') {
          const s = legCfg.ridgeSide;
          const peaks = [[12, 11, 14], [27, 13, 17], [41, 10, 12]];
          for (const [pk, bw, bh] of peaks) {
            X.poly(Lm, [pk - bw, hor, pk + s * 2, hor - bh, pk + bw, hor], (x, y) => {
              const lit = s > 0 ? x < pk + 2 : x >= pk - 2;
              const band = Math.min(3, Math.floor(((x * 0.12 + y * 0.18) % 4 + 4) % 4));
              return y === hor - bh ? MT[4] : lit ? mix(MT[3], SL[band], 0.55) : mix(MT[0], SL[band], 0.4);
            });
          }
        } else {
          // Hex Bulkhead precision machined truss bay
          for (let y = 2; y < hor; y++) for (let x = 0; x < n; x++) {
            const hx1 = ((x + (y >> 1)) % 12 + 12) % 12, hx2 = ((x - (y >> 1)) % 12 + 12) % 12;
            if (hx1 === 0 || hx2 === 0 || y === 6 || y === 14) {
              const oi = Math.min(3, Math.floor(((x / n) * 4)));
              bg[y * n + x] = mix(MT[2], SL[oi], 0.55);
            }
          }
          for (const sx of [9, 40]) {
            X.poly(Lm, [sx - 7, hor, sx - 4, hor - 13, sx + 4, hor - 13, sx + 7, hor], (x, y) => (y === hor - 13 ? MT[4] : x < sx ? mix(MT[3], SL[1], 0.55) : mix(MT[1], SL[0], 0.5)));
          }
        }
        K.commit(g0, Lm, ink);
        // Mirror reflection of monoliths on dark chrome sea
        for (let y = hor + 1; y < Math.min(n, hor + 11); y++) {
          const sy = hor - 1 - (y - hor);
          if (sy >= 0) for (let x = 0; x < n; x++) {
            if (Lm.d[sy * n + x] || bg[sy * n + x] !== F0.sky[0]) bg[y * n + x] = mix(bg[y * n + x], bg[sy * n + x], 0.3 * (1 - (y - hor) / 11));
          }
        }
        // CNC-machined iridescent oil-slick titanium floe slab!
        for (let x = 0; x < n; x++) {
          if (backY[x] < 0) continue;
          for (let y = backY[x]; y <= frontY[x]; y++) {
            const u = ((x * 0.11 + y * 0.16) % 4 + 4) % 4;
            const si = Math.min(3, Math.floor(u));
            const bevel = y === backY[x] || y === frontY[x];
            const groove = (x % 9 === 0 && y > backY[x] + 1 && y < frontY[x] - 1);
            bg[y * n + x] = y === backY[x] ? MT[4] : y === frontY[x] ? SL[4] : groove ? MT[0] : mix(MT[2], SL[si], 0.68);
          }
          for (let y = frontY[x] + 1; y < waterY[x] && y < n; y++) {
            const r = (y - frontY[x] - 1) / Math.max(1, waterY[x] - frontY[x] - 1);
            const slash = ((x + y * 2) % 11) < 2;
            const rivet = (x % 7 === 0 && y === frontY[x] + 3);
            bg[y * n + x] = rivet ? F0.gold[2] : slash ? mix(MT[3], SL[3], 0.6) : r < 0.35 ? MT[2] : MT[0];
          }
          for (let y = waterY[x]; y < Math.min(n, waterY[x] + 3); y++) bg[y * n + x] = mix(bg[y * n + x], SL[(x >> 2) % 4], 0.32);
        }
        for (let x = 0; x < n; x++) if (backY[x] >= 0 && (x === 0 || backY[x - 1] < 0 || x === n - 1 || backY[x + 1] < 0)) {
          const ox = x === 0 || backY[x - 1] < 0 ? x - 1 : x + 1;
          if (ox >= 0 && ox < n) for (let y = backY[x]; y < waterY[x] && y < n; y++) bg[y * n + ox] = ink;
        }
      } else if (leg.id === 1) {
        // LEGENDARY 2: Crystal Glacier
        const CP = legCfg.P, ink = legCfg.ink;
        K.bands(g0, 0, hor, CP.sky);
        K.bands(g0, hor, n, CP.sea);
        // Diagonal faceted prism light shafts
        for (let y = 0; y < hor; y++) for (let x = 0; x < n; x++) {
          const d1 = ((x + y) % 14);
          if (d1 < 2) bg[y * n + x] = mix(bg[y * n + x], CP.ice[3], 0.16);
        }
        // Background crystal vault geometry (Spire / Cathedral / Shard Arch)
        const Lv = K.layer(n);
        if (legCfg.vaultK === 'Spire') {
          const sx = n * 0.5 + legCfg.spireSide * 13;
          X.poly(Lv, [sx - 9, hor + 1, sx - 5, hor - 13, sx, hor - 19, sx + 5, hor - 12, sx + 9, hor + 1], (x, y) => (x < sx ? CP.ice[3] : CP.ice[1]));
          X.poly(Lv, [sx - 16, hor + 1, sx - 12, hor - 9, sx - 8, hor + 1], (x, y) => (x < sx - 12 ? CP.ice[4] : CP.ice[2]));
        } else if (legCfg.vaultK === 'Cathedral') {
          for (const sx of [9, 40]) X.poly(Lv, [sx - 7, hor + 1, sx - 4, hor - 14, sx, hor - 18, sx + 4, hor - 14, sx + 7, hor + 1], (x, y) => (x < sx ? CP.ice[3] : CP.ice[1]));
        } else {
          for (let y = 3; y <= hor; y++) for (let x = 2; x < n - 2; x++) {
            const ox = (x - 25) / 21, oy = (y - hor) / 16, dO = ox * ox + oy * oy;
            const ix = (x - 25) / 16, iy = (y - hor) / 12, dI = ix * ix + iy * iy;
            if (dO <= 1 && dI >= 1) Lv.d[y * n + x] = (x + y) & 4 ? CP.ice[3] : CP.ice[2];
          }
        }
        K.commit(g0, Lv, ink);
        // Faceted diamond-cut crystal floe slab (angular prism shards, no grid check)
        for (let x = 0; x < n; x++) {
          if (backY[x] < 0) continue;
          for (let y = backY[x]; y <= frontY[x]; y++) {
            const diag = ((x + y * 2) % 9);
            bg[y * n + x] = y === backY[x] ? CP.ice[4] : diag < 2 ? CP.ice[4] : diag < 5 ? CP.ice[3] : CP.ice[2];
          }
          for (let y = frontY[x] + 1; y < waterY[x] && y < n; y++) {
            const shard = ((x * 2 - y * 3) % 10 + 10) % 10;
            bg[y * n + x] = y === frontY[x] + 1 ? legCfg.core[2] : shard < 4 ? CP.ice[2] : shard < 7 ? CP.ice[1] : CP.ice[0];
          }
        }
        // Subtle core glow under crystal floe
        K.glow(g0, n / 2, cy + 4, 14, legCfg.core[1], 3, 0.24);
      } else {
        // LEGENDARY 3: Meteor Drift (Astral/Space: Meteor Storm Cosmos)
        const CS = legCfg.S, ink = CS.ink;
        K.bands(g0, 0, hor, CS.sky);
        // Cosmic nebula dust band sweeping diagonally across the velvet sky
        for (let y = 0; y < hor; y++) for (let x = 0; x < n; x++) {
          const band = Math.abs((y - hor * 0.48) + (x - n * 0.5) * 0.26 * legCfg.dir + Math.sin(x * 0.22 + seed) * 2.2);
          const str = legCfg.horizonK === 'Radiant Nebula' ? 7.5 : 4.2;
          if (band < str) {
            const k = 1 - band / str;
            bg[y * n + x] = mix(bg[y * n + x], k > 0.62 ? CS.neb[2] : k > 0.3 ? CS.neb[1] : CS.neb[0], 0.52 * k);
          }
        }
        // Horizon celestial landmark (Radiant Nebula / Crescent Moon / Twin Moons)
        if (legCfg.horizonK === 'Crescent Moon') {
          const mx2 = legCfg.moonX, my2 = 9;
          K.glow(g0, mx2, my2, 12, CS.fire[1], 4, 0.38);
          K.ell(g0, mx2, my2, 5.2, 5.2, (x, y, nx, ny) => ((nx - 0.42 * legCfg.dir) ** 2 + (ny + 0.14) ** 2 < 0.68 ? 0 : nx * nx + ny * ny > 0.72 ? CS.fire[2] : CS.fire[3]));
        } else if (legCfg.horizonK === 'Twin Moons') {
          const mx2 = legCfg.moonX, my2 = 10, mx3 = cl(mx2 + (mx2 < n / 2 ? 12 : -12), 6, n - 7);
          K.glow(g0, mx2, my2, 11, CS.neb[2], 3, 0.34);
          K.ell(g0, mx2, my2, 5.4, 5.4, (x, y, nx, ny) => (nx * legCfg.dir < -0.2 ? CS.floe[4] : Math.sin(ny * 7) > 0.2 ? CS.neb[2] : CS.neb[1]));
          K.ell(g0, mx3, 6, 2.4, 2.4, (x, y, nx, ny) => (nx * legCfg.dir < 0 ? CS.fire[3] : CS.fire[1]));
        } else {
          // Radiant Nebula blazing cosmic core burst
          K.glow(g0, n * (legCfg.dir > 0 ? 0.28 : 0.72), 9, 16, CS.fire[1], 4, 0.36);
          K.glow(g0, n * (legCfg.dir > 0 ? 0.28 : 0.72), 9, 7, CS.fire[3], 3, 0.42);
        }
        // Starfield in velvet cosmos
        for (let k = 0; k < 34; k++) stars.push({ x: (K.hash(k, 1, seed + 55) * n) | 0, y: (K.hash(k, 2, seed + 55) * (hor - 1)) | 0, ph: K.hash(k, 3, seed + 55) * TAU, big: k < 5 });
        // Cosmic mirror sea
        K.bands(g0, hor, n, CS.sea);
        for (let x = 0; x < n; x++) bg[hor * n + x] = mix(CS.neb[1], CS.fire[2], 0.38);
        // Starlit celestial floe with fiery meteor rim-glow!
        for (let x = 0; x < n; x++) {
          if (backY[x] < 0) continue;
          const litSide = legCfg.dir > 0 ? x < cx + 5 : x > cx - 5;
          for (let y = backY[x]; y <= frontY[x]; y++) {
            const dust = K.hash(x, y, seed + 77) < 0.08;
            bg[y * n + x] = y === backY[x] ? (litSide ? CS.fire[3] : CS.floe[4]) : y === frontY[x] ? CS.floe[3] : dust ? CS.fire[2] : litSide ? CS.floe[2] : CS.floe[1];
          }
          for (let y = frontY[x] + 1; y < waterY[x] && y < n; y++) {
            const r = (y - frontY[x] - 1) / Math.max(1, waterY[x] - frontY[x] - 1);
            bg[y * n + x] = y === frontY[x] + 1 ? CS.fire[2] : r < 0.45 ? CS.floe[1] : CS.floe[0];
          }
          for (let y = waterY[x]; y < Math.min(n, waterY[x] + 3); y++) bg[y * n + x] = mix(bg[y * n + x], CS.fire[1], 0.24);
        }
        for (let x = 0; x < n; x++) if (backY[x] >= 0 && (x === 0 || backY[x - 1] < 0 || x === n - 1 || backY[x + 1] < 0)) {
          const ox = x === 0 || backY[x - 1] < 0 ? x - 1 : x + 1;
          if (ox >= 0 && ox < n) for (let y = backY[x]; y < waterY[x] && y < n; y++) bg[y * n + ox] = ink;
        }
      }

      // Colony placement
      const lo = twin ? 5 : Math.max(4, Math.ceil(cx - hw + 5));
      const hi = twin ? n - 6 : Math.min(n - 5, Math.floor(cx + hw - 5));
      const span = hi - lo;
      count = Math.max(3, Math.min(count, Math.floor(span / 7)));
      const slot = span / count, colonyK = count <= 3 ? 'Small' : count <= 4 ? 'Medium' : 'Big';
      const rf = !leg ? rareOf(g, 'Penguins on Ice', 'Knitted Scarf', 'Snowy Seal Pup') : { tier: 0, label: 'None', R: null };
      if (!leg) {
        T(g, 'Edition', 'Standard');
        T(g, 'Penguins', kindK);
        T(g, 'Light', lightK);
        T(g, 'Ice', iceK);
        T(g, 'Colony', colonyK);
        T(g, 'Sighting', sightK);
        T(g, 'Rare Find', rf.label);
      }
      const rfScarfC = rf.tier === 1 ? (rf.R.bool() ? [hx('#d83834'), hx('#f8cc48')] : [hx('#2c6ac0'), hx('#f8d254')]) : null;
      const rfPupX = rf.tier === 2 ? Math.round(cl(cx + (rf.R.bool() ? 1 : -1) * Math.min(12, hw * 0.55), 8, n - 9)) : 25;

      const xs = [];
      if (twin) {
        xs.push(8, 15, 34, 42);
        if (count === 3) xs.pop();
      } else {
        for (let k = 0; k < count; k++) xs.push(Math.round(lo + slot * (k + 0.5) + R.range(-slot * 0.22, slot * 0.22)));
      }
      const pens = xs.map((x, k) => {
        const bx = cl(x, 3, n - 4);
        const by = Math.max(backY[bx] >= 0 ? backY[bx] : yb, yb) + 4, fy = (frontY[bx] >= 0 ? frontY[bx] : yf) - 1;
        const row = k & 1 ? R.range(0, 0.35) : R.range(0.65, 1);
        return { x: bx, y: Math.round(by + row * Math.max(0, fy - by)), face: R.sign(), wander: R.range(0, 2.8), wp: R.range(9, 16), ph: R.range(0, TAU), flapAt: R.range(0, 9), turnAt: R.range(0, 11), dives: [], slides: [], k };
      });
      pens.sort((a, b) => a.y - b.y);
      let diver = pens[0];
      for (const p of pens) if ((frontY[p.x] >= 0 ? frontY[p.x] : yf) - p.y < (frontY[diver.x] >= 0 ? frontY[diver.x] : yf) - diver.y) diver = p;
      diver.y = (frontY[diver.x] >= 0 ? frontY[diver.x] : yf) - 1;
      let slider = null;
      if (!twin && count >= 3) {
        slider = pens.find(p => p !== diver && Math.abs(p.x - n / 2) > 6) || pens.find(p => p !== diver);
        slider.slide = { a: slider.x, b: Math.round(slider.x < n / 2 ? Math.min(hi, slider.x + 18) : Math.max(lo, slider.x - 18)), P: 13, off: R.range(0, 13) };
      }
      diver.auto = { P: R.range(15, 19), off: R.range(3.6, 5) };

      const chicks = [];
      if (kindK === 'King' || kindK === 'Emperor' || R.bool(0.32)) {
        for (let k = 0; k < (g.home ? 2 : R.int(1, 2)); k++) {
          const freeP = pens.filter(q => q !== diver && q !== slider), p = freeP[(k * 2 + 1) % Math.max(1, freeP.length)];
          if (!p) continue;
          const x = cl(p.x + (k & 1 ? 6 : -6), lo, hi);
          if (!onIce(x)) continue;
          chicks.push({ x, y: Math.min(frontY[x] - 1, p.y + 1), ph: R.range(0, TAU), face: R.sign() });
        }
      }

      // Penguin sprite colour map (adapted per standard light or legendary medium)
      let M, MC, activeInk, activeGlint, snowShade, snowLit;
      if (!leg) {
        activeInk = C.ink; activeGlint = C.glint; snowShade = C.snow[1]; snowLit = C.snow[3];
        M = {
          K: C.back[1], f: C.back[2], W: C.belly[1], w: C.belly[0], O: hx(KD.O), F: hx(KD.O), E: hx(KD.E), 9: C.ink,
          a: KD.a === 'K' ? C.back[1] : KD.a === 'W' ? C.belly[1] : hx(KD.a),
          e: KD.e === 'K' ? C.back[1] : KD.e === 'W' ? C.belly[1] : hx(KD.e),
          b: KD.b === 'W' ? C.belly[1] : hx(KD.b),
        };
        MC = { C: KD.chick[1], c: KD.chick[0], E: C.ink, k: C.ink, F: shade(hx(KD.O), 0.7), 9: C.ink };
        if (lightK === 'Aurora') { M.O = shade(M.O, 0.72); M.F = M.O; M.e = KD.e === 'K' || KD.e === 'W' ? M.e : shade(M.e, 0.72); M.b = KD.b === 'W' ? M.b : shade(M.b, 0.72); MC.C = shade(MC.C, 0.7); MC.c = shade(MC.c, 0.7); }
      } else if (leg.id === 0) {
        const F0 = legCfg.F;
        activeInk = F0.ink; activeGlint = F0.slick[4]; snowShade = F0.metal[0]; snowLit = F0.metal[4];
        M = { K: F0.metal[1], f: F0.slick[2], W: F0.metal[4], w: F0.metal[3], O: F0.gold[2], F: F0.gold[1], E: F0.slick[4], 9: F0.ink, a: F0.slick[1], e: F0.gold[2], b: F0.slick[3] };
        MC = { C: F0.metal[3], c: F0.slick[1], E: F0.ink, k: F0.ink, F: F0.gold[1], 9: F0.ink };
      } else if (leg.id === 1) {
        activeInk = legCfg.ink; activeGlint = legCfg.core[2]; snowShade = legCfg.P.ice[1]; snowLit = legCfg.P.ice[4];
        M = { K: legCfg.P.ice[1], f: legCfg.P.ice[4], W: legCfg.P.ice[3], w: legCfg.P.ice[2], O: legCfg.core[1], F: legCfg.core[0], E: legCfg.core[2], 9: legCfg.ink, a: legCfg.P.ice[4], e: legCfg.core[2], b: legCfg.core[1] };
        MC = { C: legCfg.core[2], c: legCfg.core[1], E: legCfg.ink, k: legCfg.ink, F: legCfg.core[0], 9: legCfg.ink };
      } else {
        const CS = legCfg.S;
        activeInk = CS.ink; activeGlint = CS.fire[2]; snowShade = CS.floe[0]; snowLit = CS.fire[3];
        M = { K: CS.floe[1], f: CS.fire[1], W: CS.floe[4], w: CS.floe[3], O: CS.fire[2], F: CS.fire[1], E: CS.fire[3], 9: CS.ink, a: CS.neb[2], e: CS.fire[3], b: CS.fire[2] };
        MC = { C: CS.fire[2], c: CS.neb[2], E: CS.ink, k: CS.ink, F: CS.fire[1], 9: CS.ink };
      }

      const DIVE = 7.4;
      const splashes = [], tossed = [], snowPuffs = [];
      let tapSeq = 0;
      const cur = !leg && lightK === 'Aurora' ? Array.from({ length: 3 }, () => ({ x0: R.range(0, n), w: R.range(10, 20), sp: R.range(0.15, 0.35), ph: R.range(0, TAU), y1: R.range(hor * 0.45, hor * 0.75) })) : [];
      const snowFlakes = (!leg && (lightK === 'Snowstorm' || sightK === 'Snowfall')) || (leg && (leg.id === 1 || leg.id === 2))
        ? Array.from({ length: lightK === 'Snowstorm' ? 30 : 18 }, (_, i) => ({ x: K.hash(i, 1, seed) * n, y: K.hash(i, 2, seed) * n, sp: 4 + K.hash(i, 3, seed) * 5, dr: K.hash(i, 4, seed) * 4 }))
        : [];
      const shadowAt = (x, y, w) => { for (let q = -w; q <= w; q++) { const xx = Math.round(x + q); if (xx >= 0 && xx < n && y >= 0 && y < n && onIce(xx) && y <= frontY[xx]) d[y * n + xx] = snowShade; } };

      // Helper for crisp 4-point star glint (Titanium Floe / Meteor Drift)
      const drawStarGlint = (cx2, cy2, col, coreCol, r = 2) => {
        const ix2 = Math.round(cx2), iy2 = Math.round(cy2);
        put(g, ix2, iy2, coreCol);
        for (let k = 1; k <= r; k++) {
          const c = k === 1 ? col : mix(col, activeInk, 0.35);
          put(g, ix2 - k, iy2, c); put(g, ix2 + k, iy2, c);
          put(g, ix2, iy2 - k, c); put(g, ix2, iy2 + k, c);
        }
      };

      return (t) => {
        const down = g.input.down && g.input.inside;
        const ix = g.input.x * n, iy = g.input.y * n;
        const lureInWater = down && iy >= hor + 2;
        const windDrag = down && iy < hor + 2;

        // Handle taps: sea -> toss fish + nearest penguin dives; ice/sky -> toboggan slide or dive + snow burst!
        for (const tp of g.input.taps()) {
          tapSeq++;
          const tx = tp.x * n, ty = tp.y * n;
          const inWater = !onIce(tx) || ty > (frontY[cl(tx | 0, 0, n - 1)] || yf);
          if (inWater) {
            tossed.push({ t0: t, x: cl(tx, 4, n - 5), y: cl(ty, hor + 3, n - 3), sx: tx < n / 2 ? 2 : n - 3, sy: hor - 2 });
            if (tossed.length > 5) tossed.shift();
            let best = null, bd = 1e9;
            for (const p of pens) { if (p.dives.some(s => t - s < DIVE)) continue; const dd = Math.abs(p.x - tx); if (dd < bd) { bd = dd; best = p; } }
            if (best) { best.dives.push({ t0: t, tx: cl(tx, 5, n - 6), ty: cl(ty, (waterY[best.x] >= 0 ? waterY[best.x] : yf + 4) + 2, n - 3) }); if (best.dives.length > 3) best.dives.shift(); }
          } else {
            let best = null, bd = 1e9;
            for (const p of pens) { if (p.dives.some(s => t - s < DIVE)) continue; const dd = Math.abs(p.x - tx) + Math.abs(p.y - ty) * 0.6; if (dd < bd) { bd = dd; best = p; } }
            if (best) {
              const nearEdge = Math.abs(best.y - (frontY[best.x] || yf)) <= 2 && K.hash(tapSeq, 3, seed) < 0.45;
              if (nearEdge || twin) {
                best.dives.push({ t0: t, tx: twin ? n / 2 : cl(best.x + (best.x < n / 2 ? 5 : -5), 4, n - 5), ty: Math.min(n - 3, (waterY[best.x] >= 0 ? waterY[best.x] : yf + 5) + 4) });
                if (best.dives.length > 3) best.dives.shift();
              } else {
                const dir = best.x < n / 2 ? 1 : -1;
                best.slides.push({ t0: t, a: best.x, b: cl(best.x + dir * 15, lo, hi) });
                if (best.slides.length > 3) best.slides.shift();
              }
            }
            snowPuffs.push({ t0: t, x: tx, y: ty, id: tapSeq });
            if (snowPuffs.length > 8) snowPuffs.shift();
          }
        }
        if (windDrag && ((t * 12) | 0) % 2 === 0) {
          snowPuffs.push({ t0: t, x: ix, y: iy, id: ((t * 24) | 0) + 100 });
          if (snowPuffs.length > 10) snowPuffs.shift();
        }

        d.set(bg);

        // Background animation layer per mode
        if (!leg) {
          for (const s of stars) { const v = 0.5 + 0.5 * Math.sin(t * 1.3 + s.ph); d[s.y * n + s.x] = mix(C.sky[2], hx('#e8f0ff'), 0.35 + 0.6 * v); if (s.big && v > 0.6) { put(g, s.x + 1, s.y, mix(C.sky[2], hx('#e8f0ff'), 0.4)); put(g, s.x - 1, s.y, mix(C.sky[2], hx('#e8f0ff'), 0.4)); } }
          for (const a of cur) for (let x = 0; x < n; x++) {
            const u = (x + 0.5 - a.x0 - Math.sin(t * a.sp + a.ph) * 6) / a.w; if (u < -1.2 || u > 1.2) continue;
            const wob = Math.sin(x * 0.45 + t * 0.8 + a.ph) * 2 + Math.sin(x * 0.17 - t * 0.5) * 2, bot = Math.round(a.y1 + wob), top = Math.round(bot - 6 - 4 * (1 - Math.abs(u)) - Math.sin(x * 0.9 + t * 0.4) * 2);
            const str = (1 - Math.min(1, Math.abs(u))) * (0.75 + 0.25 * Math.sin(x * 1.3 + t * 2.1 + a.ph));
            if (str <= 0.05) continue;
            for (let y = Math.max(0, top); y <= bot && y < hor; y++) {
              const r = (y - top) / Math.max(1, bot - top), lvl = Math.min(3, Math.floor((r * r) * 3.2 * str + str));
              const i = y * n + x; d[i] = mix(d[i], C.aurora[lvl], 0.35 + 0.5 * str * r);
            }
          }
          // Orca dorsal fin cruising the distant sea
          if (sightK === 'Orca Fin') {
            const ph = ((t * 0.09) % 1 + 1) % 1, ox = Math.round(-6 + ph * (n + 12)), oy = hor + 3;
            if (ox >= 0 && ox < n && (!onIce(ox) || oy < backY[ox])) {
              for (let r = 0; r < 4; r++) for (let q = -r; q <= 1; q++) {
                const px = ox + q - (r > 1 ? 1 : 0), py = oy - (3 - r);
                if (px >= 0 && px < n && py >= 0 && (!onIce(px) || py < backY[px])) put(g, px, py, q === 1 && r === 2 ? C.snow[3] : C.back[0]);
              }
              for (let q = -5; q < 0; q++) { const px = ox + q; if (px >= 0 && px < n && (!onIce(px) || oy < backY[px])) put(g, px, oy, mix(C.sea[1], C.glint, 0.55)); }
            }
          }
          // Sea glints & low-sun road
          for (let y = hor + 1; y < n; y++) {
            const near = (y - hor) / (n - hor), sp = 0.6 + near * 1.6;
            for (let k = 0; k < 2; k++) {
              const h = K.hash(y, k, seed + 9), len = 2 + Math.round(near * 3), x0 = Math.round(((h * 97 + t * sp * (k ? 1 : -0.7)) % (n + 10) + n + 10) % (n + 10)) - 5;
              if (Math.sin(t * 1.7 + h * 40) <= 0.1) continue;
              for (let q = 0; q < len; q++) { const x = x0 + q; if (x < 0 || x >= n) continue; if (onIce(x) && y >= backY[x] && y < waterY[x] + 4) continue; d[y * n + x] = mix(d[y * n + x], C.glint, 0.22 + 0.2 * (1 - near)); }
            }
            if (lightK === 'Low Sun' || lightK === 'Polar Dawn') {
              const w = 1 + near * 3;
              for (let x = Math.round(sunX - w); x <= Math.round(sunX + w); x++) {
                if (x < 0 || x >= n || (onIce(x) && y >= backY[x] && y < waterY[x] + 4)) continue;
                if (Math.sin(y * 2.1 + t * 3 + x) > -0.2) d[y * n + x] = mix(d[y * n + x], C.sun[0], 0.5 - near * 0.22);
              }
            }
          }
          for (let x = 0; x < n; x++) if (waterY[x] >= 0 && waterY[x] < n && Math.sin(x * 0.9 + t * 2.4) > 0.3) d[waterY[x] * n + x] = mix(C.face[3], WHITE, 0.4);
          // Fish Hole leaping silver fish
          if (sightK === 'Fish Hole' && holeX > 0) {
            const fu = ((t + 1.4) % 5.5) / 5.5;
            if (fu < 0.22) {
              const v = fu / 0.22, fx = Math.round(holeX + (v - 0.5) * 4), fy = Math.round(holeY - Math.sin(v * Math.PI) * 5.5);
              put(g, fx, fy, WHITE); put(g, fx - 1, fy, C.face[4]); put(g, fx + 1, fy + 1, C.face[2]);
            }
          }
          // Ice Lantern flame flicker
          if (sightK === 'Ice Lantern' && lanternX > 0 && (((t * 7) | 0) & 1)) put(g, lanternX, lanternY - 4, hx('#fffce4'));
        } else if (leg.id === 0) {
          // Titanium Floe: animated iridescent oil-slick sheen sweep & liquid-chrome ripples
          const F0 = legCfg.F, SL = F0.slick, MT = F0.metal;
          const sw = ((t * 9 + legCfg.sheenPhase * 4) % (n + 24)) - 12;
          for (let x = 0; x < n; x++) {
            if (backY[x] < 0) continue;
            const dx = Math.abs(x - sw);
            if (dx < 5) {
              for (let y = backY[x]; y <= frontY[x]; y++) {
                const k = 1 - dx / 5;
                d[y * n + x] = mix(d[y * n + x], dx < 1.5 ? MT[4] : SL[3], 0.45 * k);
              }
            }
          }
          // Shimmering iridescent oil-slick stripes on liquid-titanium sea
          for (let y = hor + 2; y < n; y += 2) {
            const near = (y - hor) / (n - hor);
            const x0 = Math.round(((K.hash(y, 4, seed) * n + t * (1.8 + near * 2.2) * (y & 2 ? 1 : -1)) % n + n) % n);
            const len = 3 + Math.round(near * 4), col = SL[(y + ((t * 2) | 0)) % 4];
            for (let q = 0; q < len; q++) {
              const xx = x0 + q;
              if (xx < 0 || xx >= n || (onIce(xx) && y >= backY[xx] && y < waterY[xx] + 2)) continue;
              d[y * n + xx] = mix(d[y * n + xx], q === (len >> 1) ? MT[4] : col, 0.55);
            }
          }
          // Razor 4-point chrome star glints on monolith peaks & floe bevels
          const gPts = [[10, hor - 10], [25, hor - 15], [Math.round(cx - hw * 0.5), Math.round(yb + 1)], [Math.round(cx + hw * 0.45), Math.round(yf)]];
          const gLim = legCfg.sheenK === 'Chrome Mirror' ? 2 : 4;
          for (let k = 0; k < gLim; k++) {
            const v = Math.sin(t * 2.8 + k * 1.9);
            if (v > 0.15) drawStarGlint(gPts[k][0], gPts[k][1], SL[3], WHITE, v > 0.68 ? 2 : 1);
          }
        } else if (leg.id === 1) {
          // Crystal Glacier: shimmering caustic pulses on crystal sea & rising diamond dust
          for (let y = hor + 2; y < n; y += 2) {
            const x = Math.round(((K.hash(y, 3, seed) * n + t * 3) % n + n) % n);
            if (!(onIce(x) && y >= backY[x] && y < waterY[x] + 2)) { put(g, x, y, legCfg.core[2]); put(g, x + 1, y, legCfg.P.ice[3]); }
          }
        } else {
          // Meteor Drift: twinkling cosmos stars + blazing streaking meteors + cosmic mirror reflections!
          const CS = legCfg.S, dir = legCfg.dir;
          for (const s of stars) {
            const v = 0.5 + 0.5 * Math.sin(t * 1.6 + s.ph);
            const col = s.big ? CS.fire[3] : CS.floe[4];
            d[s.y * n + s.x] = mix(d[s.y * n + s.x], col, 0.4 + 0.55 * v);
            if (s.big && v > 0.65) drawStarGlint(s.x, s.y, CS.fire[2], WHITE, 1);
          }
          // Blazing diagonal streaking meteors always slicing visibly across velvet sky + mirror streaks in cosmic sea!
          for (const m of legCfg.meteors) {
            const ph = ((t + m.ph) % m.P) / m.P;
            if (ph > 0.84) continue;
            const u = ph / 0.84;
            const hx2 = m.x0 + dir * u * m.sp, hy2 = m.y0 + u * (hor - m.y0 - 1);
            if (hy2 < 1 || hy2 >= hor) continue;
            const ix2 = Math.round(hx2), iy2 = Math.round(hy2);
            if (ix2 >= 0 && ix2 < n && m.big) {
              K.glow(g, ix2, iy2, 3.6, CS.fire[1], 2, 0.52 * (1 - u * 0.25));
              drawStarGlint(ix2, iy2, CS.fire[2], WHITE, 1);
            }
            for (let k = 0; k < m.len; k++) {
              const px = Math.round(hx2 - dir * k * 1.15), py = Math.round(hy2 - k * 0.68);
              if (px < 0 || px >= n || py < 0 || py >= hor) continue;
              const col = k === 0 ? WHITE : k <= 2 ? CS.fire[3] : k <= 4 ? CS.fire[2] : k <= 7 ? CS.fire[1] : CS.fire[0];
              d[py * n + px] = mix(d[py * n + px], col, Math.max(0.32, 1 - k / (m.len + 1)));
              if (m.big && k <= 2 && py + 1 < hor) put(g, px, py + 1, k === 0 ? CS.fire[3] : CS.fire[2]);
            }
            // Reflected meteor shimmer in dark mirror sea below horizon
            const ry = hor + Math.round((hor - iy2) * 0.72);
            if (ry > hor && ry < n && ix2 >= 1 && ix2 < n - 1 && (!onIce(ix2) || ry < backY[ix2] || ry > waterY[ix2])) {
              put(g, ix2, ry, CS.fire[3]); put(g, ix2 - dir, ry, CS.fire[2]); put(g, ix2 - dir * 2, ry, CS.fire[1]);
            }
          }
          // Shimmering stardust glints on cosmic sea
          for (let y = hor + 2; y < n; y += 3) {
            const x = Math.round(((K.hash(y, 8, seed) * n + t * 1.6 * dir) % n + n) % n);
            if (!(onIce(x) && y >= backY[x] && y < waterY[x] + 2)) {
              const v = 0.45 + 0.55 * Math.sin(t * 2.4 + y);
              d[y * n + x] = mix(d[y * n + x], CS.fire[2], 0.55 * v);
            }
          }
        }

        // Chicks wobble (hop excitedly when user taps or drags!)
        for (const c of chicks) {
          const excited = down || snowPuffs.some(sp => t - sp.t0 < 1.2);
          const bob = Math.sin(t * (excited ? 9 : 2.3) + c.ph) > 0.4 ? 1 : 0;
          const faceLeft = down ? ix < c.x : c.face < 0;
          shadowAt(c.x, c.y + 1, 3);
          at(g, CHICK, c.x, c.y + 1 - bob, MC, faceLeft);
        }

        // Penguins, back to front
        const water = [];
        for (const p of pens) {
          let x = p.x, y = p.y, spr = PEN.stand, flip = p.face < 0, drawn = false;
          // Active dive (manual tap or auto)
          let dv = null;
          for (const s of p.dives) if (t - s.t0 >= 0 && t - s.t0 < DIVE) dv = s;
          if (p.auto && !dv) {
            const ph = ((t - p.auto.off) % p.auto.P + p.auto.P) % p.auto.P;
            if (t >= p.auto.off && ph < DIVE) {
              const dir = p.x < n / 2 ? 1 : -1;
              dv = { t0: t - ph, tx: twin ? n / 2 : cl(p.x + dir * 5, 4, n - 5), ty: Math.min(n - 3, (waterY[p.x] >= 0 ? waterY[p.x] : yf + 5) + 5) };
            }
          }
          // Active manual toboggan slide
          let ms = null;
          for (const s of p.slides) if (t - s.t0 >= 0 && t - s.t0 < 3.4) ms = s;

          if (dv) {
            const u = t - dv.t0, ex = dv.tx, ey = dv.ty, dir = ex >= p.x ? 1 : -1;
            if (u < 0.35) { spr = PEN.stand; y = p.y + 1; flip = dir < 0; }
            else if (u < 1.1) {
              const v = (u - 0.35) / 0.75; x = p.x + (ex - p.x) * v; y = p.y + (ey - p.y) * v - Math.sin(v * Math.PI) * 7;
              spr = v < 0.45 ? PEN.belly : PEN.dive; flip = dir < 0; if (v >= 0.45) y += 6;
              if (v >= 0.45) { water.push({ x, y, spr, flip }); drawn = true; }
            } else if (u < 2.8) {
              drawn = true;
              if (!splashes.some(s => s.t0 === dv.t0 && s.p === p)) splashes.push({ t0: dv.t0, p, x: ex, y: ey });
            } else if (u < 6.7) {
              const v = (u - 2.8) / 3.9;
              const targetX = lureInWater ? cl(ix, 5, n - 6) : ex + Math.sin(v * 3 + p.ph) * 2.5;
              const sx = lureInWater ? ex + (targetX - ex) * Math.min(1, v * 1.8) : targetX;
              const bob = Math.sin(u * 3.1) > 0.3 ? 0 : 1;
              water.push({ x: sx, y: ey + bob - 1, spr: PEN.swim, flip: lureInWater ? targetX < sx : Math.sin(u * 0.8 + p.ph) < 0, wy: ey });
              drawn = true;
              if (u < 3.2 && !splashes.some(s => s.t0 === dv.t0 + 2.8 && s.p === p)) splashes.push({ t0: dv.t0 + 2.8, p, x: sx, y: ey, small: true });
            } else {
              const v = (u - 6.7) / 0.7; x = ex + (p.x - ex) * v; y = ey + (p.y - ey) * v - Math.sin(v * Math.PI) * 6; flip = dir > 0; spr = PEN.flap;
              if (y > (waterY[cl(Math.round(x), 0, n - 1)] || 0)) { water.push({ x, y, spr, flip }); drawn = true; }
            }
          } else if (ms) {
            const u = t - ms.t0, dir = ms.b >= ms.a ? 1 : -1;
            if (u < 1.6) {
              const v = ease(u / 1.6); x = ms.a + (ms.b - ms.a) * v; spr = PEN.belly; flip = dir < 0; y = p.y + 1;
              for (let j = 1; j <= 3; j++) if (v < 0.95) rect(g, Math.round(x - dir * (6 + j * 2)), y - j + 1, 2, 1, mix(snowLit, WHITE, 0.5));
              shadowAt(x, y + 1, 7);
            } else {
              const v = (u - 1.6) / 1.8; x = ms.b + (ms.a - ms.b) * v; flip = dir > 0; spr = ((t * 5) | 0) & 1 ? PEN.step : PEN.stand; y = p.y - (((t * 5) | 0) & 1);
            }
          } else if (p.slide) {
            const S = p.slide, ph = ((t + S.off) % S.P + S.P) % S.P, dir = S.b > S.a ? 1 : -1;
            if (ph < 1.6) { flip = dir < 0; spr = Math.sin(t * 6) > 0.5 && ph > 0.8 ? PEN.flap : PEN.stand; }
            else if (ph < 4.4) {
              const v = ease((ph - 1.6) / 2.8); x = S.a + (S.b - S.a) * Math.min(1, v * 1.15); spr = PEN.belly; flip = dir < 0; y = p.y + 1;
              for (let j = 1; j <= 3; j++) { const pv = Math.max(0, v - j * 0.05), px = S.a + (S.b - S.a) * Math.min(1, pv * 1.15) - dir * 8; if (v < 0.95) rect(g, Math.round(px - dir * j), y - j + (j > 2 ? 1 : 0), 2, 1, mix(snowLit, WHITE, 0.5)); }
              shadowAt(x, y + 1, 7);
            } else if (ph < 5.2) { x = S.b; spr = PEN.stand; flip = dir < 0; }
            else { const v = (ph - 5.2) / (S.P - 5.2); x = S.b + (S.a - S.b) * v; flip = dir > 0; spr = ((t * 4) | 0) & 1 ? PEN.step : PEN.stand; y = p.y - (((t * 4) | 0) & 1); }
          } else {
            const ph = ((t + p.ph) % p.wp) / p.wp, walking = p.wander > 1 && ph > 0.55;
            if (down) {
              // React eagerly to fish lure or snow breeze!
              flip = ix < p.x;
              spr = (((t * 7 + p.k) | 0) & 1) ? PEN.flap : PEN.stand;
              if (lureInWater) y = p.y + (((t * 6 + p.k) | 0) & 1 ? 0 : -1);
            } else if (walking) {
              const v = (ph - 0.55) / 0.45, dir = Math.floor((t + p.ph) / p.wp) & 1 ? 1 : -1;
              x = p.x + dir * (p.wander * (dir > 0 ? v : 1 - v)); flip = dir < 0;
              spr = ((t * 4) | 0) & 1 ? PEN.step : PEN.stand; if (spr === PEN.step) y -= 1;
            } else {
              const fl = ((t + p.flapAt) % 9) < 0.9, tu = ((t + p.turnAt) % 11) < 4;
              flip = tu ? p.face > 0 : p.face < 0; spr = fl && ((t * 8) | 0) & 1 ? PEN.flap : PEN.stand;
            }
          }
          if (!drawn) {
            if (spr !== PEN.belly) shadowAt(x, Math.round(y) + 1, 3);
            at(g, spr, x, y + 1, M, flip);
            // Titanium Floe: crisp specular chrome highlight on anodized shoulder
            if (leg && leg.id === 0 && spr !== PEN.belly && (((t * 3 + p.k * 1.7) | 0) % 3 === 0)) {
              put(g, Math.round(x + (flip ? 1 : -1)), Math.round(y - 8), WHITE);
            }
            // Meteor Drift: glowing fiery starlight rim-spark on penguin crown
            if (leg && leg.id === 2 && spr !== PEN.belly) {
              put(g, Math.round(x + (legCfg.dir > 0 ? -1 : 1)), Math.round(y - 10), legCfg.S.fire[(((t * 5 + p.k) | 0) & 1) ? 3 : 2]);
            }
            // Crystal Glacier: glowing internal crystal heart glint
            if (leg && leg.id === 1 && spr !== PEN.belly) {
              put(g, Math.round(x), Math.round(y - 5), legCfg.core[(((t * 4 + p.k) | 0) & 1) ? 2 : 1]);
            }
          }
        }

        // Tossed fish arcs from user taps
        for (let i = tossed.length - 1; i >= 0; i--) {
          const f0 = tossed[i], u = (t - f0.t0) / 0.65;
          if (u >= 1) {
            splashes.push({ t0: f0.t0 + 0.65 - 1.1, p: null, x: f0.x, y: f0.y });
            tossed.splice(i, 1); continue;
          }
          const fx = Math.round(f0.sx + (f0.x - f0.sx) * u), fy = Math.round(f0.sy + (f0.y - f0.sy) * u - Math.sin(u * Math.PI) * 10);
          put(g, fx, fy, WHITE); put(g, fx - 1, fy, activeGlint); put(g, fx + 1, fy, activeInk);
        }

        // Splashes & water rings
        for (let i = splashes.length - 1; i >= 0; i--) {
          const s = splashes[i], u = t - s.t0 - (s.small ? 0 : 1.1);
          if (u > 2.4 || u < 0) { if (u > 2.4) splashes.splice(i, 1); continue; }
          ring(g, s.x, s.y, 1.5 + u * 3.2, (1.5 + u * 3.2) * 0.35, activeGlint, 0.65 * (1 - u / 2.4), hor);
          if (!s.small && u < 0.9) for (let k = -2; k <= 2; k++) {
            const h = (0.9 - u) * (k === 0 ? 7 : 4.5) * Math.sin((u / 0.9) * Math.PI) + 0.5, xx = Math.round(s.x + k * (1.2 + u * 1.5));
            rect(g, xx, Math.round(s.y - h), 1, 2, mix(activeGlint, WHITE, 0.4));
          }
        }

        // Swimming / diving penguins
        for (const w of water) {
          if (w.spr === PEN.swim) {
            const xx = Math.round(w.x);
            for (let q = -4; q <= 4; q++) put(g, xx + q, w.wy + 1, mix(activeInk, activeGlint, Math.abs(q) > 2 ? 0.35 : 0.65));
            at(g, w.spr, w.x, w.y, M, w.flip);
            for (let q = -3; q <= 3; q++) put(g, xx + q, w.wy, mix(activeInk, activeGlint, 0.55));
          } else at(g, w.spr, w.x, w.y + 1, M, w.flip);
        }

        // Foreground legendary accents (Titanium Floe chrome rim glint / Meteor Drift stardust embers)
        if (leg && leg.id === 0) {
          const SL = legCfg.F.slick, MT = legCfg.F.metal;
          for (let x = 2; x < n - 2; x++) if (waterY[x] >= 0 && waterY[x] < n && Math.sin(x * 0.7 + t * 2.6) > 0.25) {
            d[waterY[x] * n + x] = mix(SL[(x >> 2) % 4], MT[4], 0.55);
          }
        } else if (leg && leg.id === 2) {
          const CS = legCfg.S;
          for (let x = 2; x < n - 2; x++) if (waterY[x] >= 0 && waterY[x] < n && Math.sin(x * 0.8 + t * 2.2) > 0.35) {
            d[waterY[x] * n + x] = mix(CS.fire[1], CS.fire[3], 0.6);
          }
        }

        // Snowfall / Crystal dust / Stardust embers / Interactive puffs
        for (const f of snowFlakes) {
          const drift = windDrag ? (ix - n / 2) * 0.45 : (leg && leg.id === 2 ? legCfg.dir * 8 : lightK === 'Snowstorm' ? 14 : 3);
          const fx = Math.round(((f.x + t * drift + Math.sin(t * 2 + f.dr) * 1.5) % n + n) % n);
          const fy = leg && leg.id === 1
            ? Math.round(((f.y - t * f.sp * 0.6) % n + n) % n)
            : leg && leg.id === 2
              ? Math.round(((f.y + t * f.sp * 0.55) % n + n) % n)
              : Math.round(((f.y + t * f.sp) % n + n) % n);
          put(g, fx, fy, leg && leg.id === 1 ? legCfg.core[2] : leg && leg.id === 2 ? legCfg.S.fire[(fx + fy) & 1 ? 3 : 2] : WHITE);
        }
        for (let i = snowPuffs.length - 1; i >= 0; i--) {
          const sp = snowPuffs[i], u = (t - sp.t0) / 0.85;
          if (u >= 1 || u < 0) { if (u >= 1) snowPuffs.splice(i, 1); continue; }
          for (let k = 0; k < 6; k++) {
            const a = k * (TAU / 6) + K.hash(sp.id, k, seed) * 1.2;
            const px = Math.round(sp.x + Math.cos(a) * u * 7), py = Math.round(sp.y + Math.sin(a) * u * 5 - u * 2);
            put(g, px, py, mix(activeGlint, WHITE, 1 - u * 0.5));
          }
        }
        // Hold & drag fish lure in water
        if (lureInWater) {
          const lx = Math.round(ix), ly = Math.round(iy + Math.sin(t * 8) * 1);
          ring(g, lx, ly + 1, 3 + ((t * 4) % 3), 1.4, activeGlint, 0.65, hor);
          put(g, lx, ly, WHITE); put(g, lx - 1, ly, activeGlint); put(g, lx + 1, ly - 1, hx('#ffaa44'));
        }
        // Rare Find Tier 1: cozy Knitted Scarves on standing penguins + golden bobble glint
        if (!leg && rf.tier === 1 && rfScarfC) {
          const fl = ((t * 5) | 0) & 1;
          for (let k = 0; k < pens.length; k++) {
            const p = pens[k];
            if (p.dives.length || p.slides.length) continue;
            const px = Math.round(p.x), py = Math.round(p.y - 6);
            if (px >= 3 && px < n - 3 && py >= 2 && py < n - 2) {
              rect(g, px - 1, py, 3, 1, rfScarfC[0]);
              put(g, px, py, rfScarfC[1]);
              put(g, px - p.face * 2, py + 1 + fl, rfScarfC[0]);
              put(g, px - p.face * 2, py + 2 + fl, rfScarfC[1]);
            }
          }
        }
        // Rare Find Tier 2: Secret Snowy Seal Pup lounging on the ice floe!
        if (!leg && rf.tier === 2) {
          const px = cl(rfPupX, 7, n - 8), py = Math.min(n - 5, (frontY[px] >= 0 ? frontY[px] : yf) - 2);
          const s0 = hx('#9aa8c4'), s1 = hx('#dce4f4'), s2 = hx('#f8fbff'), sDk = hx('#1a1c28');
          const blink = ((t * 0.65) % 4) > 3.7, wag = Math.sin(t * 3.4) > 0.2 ? -1 : 0;
          // Fluffy rounded white harp-seal pup body
          rect(g, px - 3, py - 2, 6, 3, s2); rect(g, px - 3, py, 6, 1, s1);
          put(g, px - 4, py - 1 + wag, s1); put(g, px - 5, py - 2 + wag, s2); // tail flipper
          // Plump head, big dark blinking eyes & button nose
          rect(g, px + 1, py - 4, 3, 3, s2); put(g, px + 1, py - 4, s1);
          put(g, px + 2, py - 3, blink ? s0 : sDk); put(g, px + 4, py - 3, blink ? s0 : sDk);
          put(g, px + 3, py - 2, sDk); // nose
          put(g, px, py + 1, s0); put(g, px + 2, py + 1 + (wag ? 0 : 1), s1); // front flipper
        }
      };
    },
  });

  // ================================================================ 2. Night Owl
  const OWLS = {
    Barn: { back: ramp('#3e3036 #6a5248 #a07c58 #c8a26e #e6c690'), face: ramp('#a4a2b4 #d4d4de #f2f2f6'), rim: hx('#a07c58'), chest: ramp('#b8b6c6 #eceaf2'), mark: hx('#8a7e8a'), eye: hx('#140c16'), beak: hx('#d8c0a8'), disc: 'heart' },
    Tawny: { back: ramp('#362224 #58382c #88583c #b68052 #d6a472'), face: ramp('#946848 #c08e64 #e2b688'), rim: hx('#4a2c22'), chest: ramp('#a47a52 #d2a876'), mark: hx('#58382c'), eye: hx('#140c16'), beak: hx('#dcc69c'), disc: 'round' },
    Snowy: { back: ramp('#5a5e84 #949cba #c8d0e0 #e8ecf2 #faf8f2'), face: ramp('#c4cad8 #e4e8f0 #f6f6fa'), rim: hx('#ccd2e0'), chest: ramp('#ccd2e0 #f0f2f6'), mark: hx('#4a4e66'), eye: hx('#f2c43a'), beak: hx('#3a3a48'), disc: 'plain' },
    'Great Horned': { back: ramp('#282026 #483834 #705848 #9e7e62 #c6a480'), face: ramp('#947452 #c49c6e #e4c290'), rim: hx('#2c1e1c'), chest: ramp('#b09a80 #e4d4bc'), mark: hx('#3c2c28'), eye: hx('#f4b028'), beak: hx('#322a30'), disc: 'round', tufts: true },
    Spectacled: { back: ramp('#1e1824 #362834 #543e48 #7a5c62 #a48284'), face: ramp('#2a202c #3c2e3c #524050'), rim: hx('#e8dcc6'), chest: ramp('#c89c60 #f2cc8a'), mark: hx('#7a5838'), eye: hx('#f6c838'), beak: hx('#d8c89c'), disc: 'spec' },
  };
  const OWL_NIGHT = {
    Silver: { sky: ramp('#100a26 #12163c #16244e #1a3460'), woods: ramp('#0a1024 #121a34'), near: hx('#06081a'), moon: ramp('#5a72b0 #c4cce0 #e8ecf6 #fbfcff'), ink: hx('#060812'), star: hx('#d8e2ff'), rim: hx('#c8d4f0') },
    Gold: { sky: ramp('#0a1020 #0f1c34 #172a48 #22385a'), woods: ramp('#081420 #0f1e2e'), near: hx('#050a14'), moon: ramp('#8a7650 #e6c88a #ffe4a6 #fff6dc'), ink: hx('#050810'), star: hx('#fff0c8'), rim: hx('#f0d49a') },
    Amber: { sky: ramp('#140a20 #22102e #34183c #4a2446'), woods: ramp('#120a1a #1c1026'), near: hx('#0a0612'), moon: ramp('#a04a3a #f09a62 #ffc488 #ffe8c8'), ink: hx('#08050c'), star: hx('#ffd8c8'), rim: hx('#f2b48a') },
    'Misty Blue': { sky: ramp('#0c1828 #14283e #1e3c56 #2c5470'), woods: ramp('#0a1826 #142c3e'), near: hx('#06101a'), moon: ramp('#628ea8 #c8e0ec #eaf6fa #f8fcff'), ink: hx('#060c16'), star: hx('#d4eef8'), rim: hx('#b8dce8'), mist: hx('#44728c') },
    Aurora: { sky: ramp('#0a0a22 #121238 #1a1e4c #242e64'), woods: ramp('#080c20 #101830'), near: hx('#050816'), moon: ramp('#54889a #b8dce0 #e2f6f4 #f6fffe'), ink: hx('#050712'), star: hx('#d0f4f0'), rim: hx('#98e4d4'), aurora: ramp('#1a5c62 #289a8c #54d4b4 #9e58c4') },
  };

  add({
    name: 'Night Owl', countTraits: ["Moon","Perch","Rare Find"], seed: 0, sizes: [50], fps: 12,
    interactive: 'Tap to summon a moth and make the owl hoot; hold & drag to guide a glowing lure the owl tracks.',
    recipe: 'A nocturnal owl perched on an oak bough, pine branch, fence post, tree hollow or mossy stone arch beneath a silver, gold, amber, misty or aurora moon: barn, tawny, snowy, great horned or spectacled, occasionally joined by a tiny fluffy owlet. It swivels its head, blinks, ruffles and hoots cold breath puffs. Tap to hoot and launch a luna moth, or hold and drag a glowing lure for the owl to follow.',
    make(R, U, g) {
      const { n, d } = g;
      const leg = legOf(g, 'Night Owl', ['Quantum Perch', 'Celestial Brass', 'Hard-Light Owl']);
      const seed = R.int(1, 9999);
      const kindK = wpickH(R, g, 'Barn', [['Barn', 28], ['Tawny', 24], ['Snowy', 20], ['Great Horned', 18], ['Spectacled', 10]]);
      const O = OWLS[kindK];
      const phaseK = wpickH(R, g, 'Full', [['Full', 32], ['Gibbous', 24], ['Half', 22], ['Crescent', 22]]);
      const moonK = wpickH(R, g, 'Silver', [['Silver', 28], ['Gold', 22], ['Amber', 20], ['Misty Blue', 18], ['Aurora', 12]]);
      const perchK = wpickH(R, g, 'Oak', [['Oak', 28], ['Pine', 22], ['Fence Post', 20], ['Hollow', 18], ['Stone Arch', 12]]);
      const nightK = wpickH(R, g, 'Clear', [['Clear', 38], ['Fireflies', 24], ['Snowfall', 20], ['Owlet', 18]]);
      const C = OWL_NIGHT[moonK];

      // Legendary setup via leg.R
      let legCfg = null;
      if (leg) {
        const LR = leg.R;
        if (leg.id === 0) {
          // Quantum Perch (Futuristic: Quantum Containment Lab)
          const coreK = wpick(LR, [['Arc Cyan', 4], ['Plasma Gold', 3], ['Fusion Violet', 3]]);
          const bayK = wpick(LR, [['Hex Viewport', 4], ['Cryo Columns', 3], ['Accelerator Bay', 3]]);
          const ringK = wpick(LR, [['Twin Gyro', 4], ['Halo Array', 3], ['Tri-Axis', 3]]);
          const cores = {
            'Arc Cyan': {
              wall: ramp('#182234 #30405a #7a8da8 #ccd8e8 #eef5fc'),
              plasma: ramp('#0d68a8 #2ec4f8 #a8f4ff #f4ffff'),
              led: hx('#ffaa38'), ink: hx('#101828'),
            },
            'Plasma Gold': {
              wall: ramp('#1a1e2c #363c50 #828ca4 #d4dae8 #f4f7fc'),
              plasma: ramp('#b85814 #f8a82c #ffe88a #fffdf0'),
              led: hx('#48dcff'), ink: hx('#121420'),
            },
            'Fusion Violet': {
              wall: ramp('#181830 #303254 #7e84a8 #cfd4ec #f0f2fc'),
              plasma: ramp('#6222b8 #ba5cf8 #ecc2ff #fcf4ff'),
              led: hx('#56e8ff'), ink: hx('#101024'),
            },
          };
          legCfg = { coreK, bayK, ringK, P: cores[coreK], rotDir: LR.sign() };
          T(g, 'Edition', 'Legendary · ' + leg.name);
          T(g, 'Core', coreK); T(g, 'Chamber', bayK); T(g, 'Field', ringK); T(g, 'Owl', kindK);
        } else if (leg.id === 1) {
          // Celestial Brass
          const chartK = wpick(LR, [['Prussian Gold', 4], ['Obsidian Silver', 3], ['Teal Bronze', 3]]);
          const ringK = wpick(LR, [['Astrolabe', 4], ['Armillary', 3], ['Compass Rose', 3]]);
          const skyK = wpick(LR, [['Constellation', 4], ['Meteor', 3], ['Eclipse', 3]]);
          const charts = {
            'Prussian Gold': { bg: ramp('#08122a #0e1e42 #162e5e #20407c'), metal: ramp('#6e4e18 #aa7c28 #e0b248 #ffea96'), face: ramp('#a88438 #dfb860 #fff0b4'), ink: hx('#060c1c'), star: hx('#fff4c4') },
            'Obsidian Silver': { bg: ramp('#0c0e1a #161a2e #222844 #323a5c'), metal: ramp('#545e78 #8492b0 #bac8e2 #eef4ff'), face: ramp('#8894b0 #c0cce4 #f4f8ff'), ink: hx('#080a12'), star: hx('#e0ecff') },
            'Teal Bronze': { bg: ramp('#081c22 #0e2e38 #164452 #205c6c'), metal: ramp('#683c20 #a26034 #d88c54 #f8ca94'), face: ramp('#9e6a40 #d49c68 #fae0b8'), ink: hx('#061218'), star: hx('#ffe6be') },
          };
          legCfg = { chartK, ringK, skyK, P: charts[chartK], rotDir: LR.sign() };
          T(g, 'Edition', 'Legendary · ' + leg.name);
          T(g, 'Chart', chartK); T(g, 'Rings', ringK); T(g, 'Sky', skyK); T(g, 'Owl', kindK);
        } else {
          // Hard-Light Owl (Tron-like: Hard-Light Energy Construct)
          const specK = wpick(LR, [['Cyan Magenta', 4], ['Laser Amber', 3], ['Ultraviolet Ice', 3]]);
          const gridK = wpick(LR, [['Horizon Grid', 4], ['Circuit Bus', 3], ['Vector Pyramid', 3]]);
          const beaconK = wpick(LR, [['Vector Sun', 4], ['Hex Gate', 3], ['Identity Disc', 3]]);
          const specs = {
            'Cyan Magenta': {
              void: ramp('#040614 #080d26 #10193e #182858'),
              pri: ramp('#0c3858 #1898c8 #4ee8ff #d4fcff'),
              sec: ramp('#4c1044 #c62898 #ff6cd2 #ffd6f4'),
              ink: hx('#040614'),
            },
            'Laser Amber': {
              void: ramp('#060614 #0d0d24 #18173a #26204e'),
              pri: ramp('#5e260a #d86c16 #ffba3c #fff2b8'),
              sec: ramp('#0c4468 #22b4e4 #7ef2ff #e4feff'),
              ink: hx('#060512'),
            },
            'Ultraviolet Ice': {
              void: ramp('#050516 #0c0a2a #181446 #261d62'),
              pri: ramp('#36146e #8a40ec #cc8cff #f4e2ff'),
              sec: ramp('#0c4c68 #24c6e8 #88f6ff #e8ffff'),
              ink: hx('#050414'),
            },
          };
          legCfg = { specK, gridK, beaconK, S: specs[specK], pulseDir: LR.sign() };
          T(g, 'Edition', 'Legendary · ' + leg.name);
          T(g, 'Spectrum', specK); T(g, 'Grid', gridK); T(g, 'Beacon', beaconK); T(g, 'Owl', kindK);
        }
      }
      const rf = !leg ? rareOf(g, 'Night Owl', 'Crescent Charm', 'Luna Moth') : { tier: 0, label: 'None', R: null };
      if (!leg) {
        T(g, 'Edition', 'Standard');
        T(g, 'Owl', kindK); T(g, 'Moon', phaseK); T(g, 'Moonlight', moonK); T(g, 'Perch', perchK); T(g, 'Night', nightK);
        T(g, 'Rare Find', rf.label);
      }
      const rfMothPh = rf.tier === 2 ? rf.R.range(0, TAU) : 0;

      const oside = g.home ? 1 : R.sign();
      const ox = Math.round(n / 2 + oside * (g.home ? 3 : R.range(2, 5)));
      const by = perchK === 'Fence Post' ? 37 : 38 + R.int(-1, 1);
      const mr = g.home ? 7.5 : R.range(6, 8.5);
      const mx = Math.round(cl(n / 2 - oside * R.range(14, 17), mr * 0.7 + 2, n - mr * 0.7 - 2));
      const my = Math.round(R.range(10, 14));
      const ms = -oside;

      const bg = new Uint32Array(n * n), g0 = { n, d: bg };
      const stars = [];
      const activeInk = !leg ? C.ink : leg.id === 0 ? legCfg.P.ink : leg.id === 1 ? legCfg.P.ink : legCfg.S.ink;
      const activeRim = !leg ? C.rim : leg.id === 0 ? legCfg.P.plasma[2] : leg.id === 1 ? legCfg.P.metal[3] : legCfg.S.pri[2];

      // Build static background
      if (!leg) {
        K.bands(g0, 0, n, [C.sky[0], C.sky[1], C.sky[1], C.sky[2]]);
        K.glow(g0, mx, my, mr * 3.2, C.sky[3], 4, 0.9);
        K.glow(g0, mx, my, mr * 1.9, C.moon[0], 3, 0.35);
        const lit = { Full: 9, Gibbous: 0.55, Half: 0, Crescent: -0.6 }[phaseK], wax = R.sign();
        K.ell(g0, mx, my, mr, mr, (x, y, nx, ny) => {
          const term = lit > 2 || nx * wax > -lit * Math.sqrt(Math.max(0, 1 - ny * ny));
          if (!term) return mix(C.sky[2], C.moon[0], 0.42);
          const sea = K.hash(Math.floor((nx + 1) * 2.5), Math.floor((ny + 1) * 2.5), seed) < 0.3 && nx * nx + ny * ny < 0.6;
          return nx * nx + ny * ny > 0.8 ? C.moon[1] : sea ? C.moon[1] : (nx < -0.2 && ny < -0.2 ? C.moon[3] : C.moon[2]);
        });
        for (let k = 0; k < 20; k++) { const x = R.int(1, n - 2), y = R.int(1, 24); if (Math.hypot(x - mx, y - my) < mr * 2.3) continue; stars.push({ x, y, ph: R.range(0, TAU), big: R.bool(0.2) }); }
        // Far woods
        const woodY = R.int(26, 31);
        for (let x0 = -R.range(0, 5); x0 < n + 5; x0 += R.range(3.5, 6.5)) {
          const h = R.range(6, 14), pine = R.bool(0.6), w = R.range(2.5, 4.5);
          for (let y = Math.round(woodY - h); y < n; y++) for (let x = Math.floor(x0 - w); x <= Math.ceil(x0 + w); x++) {
            if (x < 0 || x >= n || y < 0) continue;
            const v = (y - (woodY - h)) / h, half = pine ? w * Math.min(1, v) * (0.75 + 0.25 * ((y & 1) ? 1 : 0.6)) : w * Math.sqrt(Math.max(0, 1 - (1 - v * 1.6) * (1 - v * 1.6)));
            if (Math.abs(x + 0.5 - x0) <= half || y >= woodY) bg[y * n + x] = C.woods[1];
          }
        }
        for (let y = woodY + 4; y < n; y++) for (let x = 0; x < n; x++) bg[y * n + x] = (y > woodY + 9 || K.hash(x >> 1, y, seed) < (y - woodY - 4) / 6) ? C.woods[0] : C.woods[1];
        if (moonK === 'Misty Blue') {
          for (let y = woodY - 2; y < woodY + 7; y++) for (let x = 0; x < n; x++) if (K.hash(x >> 2, y, seed) < 0.65) bg[y * n + x] = mix(bg[y * n + x], C.mist, 0.32 * (1 - Math.abs(y - (woodY + 2)) / 5));
        }
        // Near edge trunks (skip if Hollow or Stone Arch uses its own edge structure)
        if (perchK !== 'Hollow' && perchK !== 'Stone Arch') {
          for (const tx of [R.range(1, 5), n - R.range(1, 5)]) {
            const tw = R.range(2.2, 4); if (Math.abs(tx - mx) < mr + tw + 3) continue;
            for (let y = 0; y < n; y++) for (let x = Math.round(tx - tw); x <= Math.round(tx + tw); x++) { if (x < 0 || x >= n) continue; bg[y * n + x] = (ms < 0 ? x === Math.round(tx - tw) : x === Math.round(tx + tw)) && K.hash(x, y >> 2, seed) < 0.7 ? mix(C.near, C.rim, 0.22) : C.near; }
          }
        }
        // Perches
        const bark = ramp('#1c141a #2e2228 #4a3a3a #6e5a52'), Lp = K.layer(n), bandAt = [];
        if (perchK === 'Fence Post') {
          const pw = 9, px0 = ox - 4;
          for (const wy of [by + 4, by + 9]) for (let x = 0; x < n; x++) { const sag = Math.round(Math.sin(Math.abs(x - ox) / n * Math.PI) * 2); put(g0, x, wy + sag, x % 7 === 3 ? mix(C.near, C.rim, 0.45) : mix(C.near, C.rim, 0.25)); }
          for (let y = by; y < n; y++) for (let x = px0; x < px0 + pw; x++) {
            const q = x - px0, rimc = ms < 0 ? q === 0 : q === pw - 1, grain = K.hash(q, y >> 2, seed + 2) < 0.25;
            Lp.d[y * n + x] = y === by ? mix(bark[3], C.rim, 0.35) : rimc ? mix(bark[3], C.rim, 0.25) : grain ? bark[0] : (ms < 0 ? q < 4 : q > 4) ? bark[2] : bark[1];
          }
        } else if (perchK === 'Hollow') {
          // Massive gnarled trunk on owl's side with dark hollow knot & shelf fungus
          const trunkR = oside > 0;
          const tx0 = trunkR ? n - 12 : 0, tx1 = trunkR ? n : 12;
          for (let y = 0; y < n; y++) for (let x = tx0; x < tx1; x++) {
            const edge = trunkR ? x === tx0 : x === tx1 - 1;
            Lp.d[y * n + x] = edge ? mix(bark[3], C.rim, 0.35) : K.hash(x >> 1, y >> 2, seed) < 0.25 ? bark[0] : bark[1 + ((x + (y >> 2)) & 1)];
          }
          // Dark hollow & mushroom shelf
          K.ell(Lp, trunkR ? n - 5 : 5, by - 12, 3.2, 4.5, hx('#0c0810'));
          rect(Lp, trunkR ? tx0 - 3 : tx1, by - 4, 3, 2, hx('#b69e7e'));
          // Sturdy bough stub holding the owl
          const sx0 = trunkR ? ox - 10 : 8, sx1 = trunkR ? n - 10 : ox + 10;
          for (let x = Math.max(0, sx0); x < Math.min(n, sx1); x++) for (let r = 0; r < 4; r++) Lp.d[(by + r) * n + x] = r === 0 ? mix(bark[3], C.rim, 0.3) : bark[r === 3 ? 1 : 2];
        } else if (perchK === 'Stone Arch') {
          // Mossy moonlit stone parapet & hanging ivy
          const st = ramp('#1e2230 #343a4e #545e76 #8692ac');
          for (let y = by; y < n; y++) for (let x = Math.max(0, ox - 16); x < Math.min(n, ox + 16); x++) {
            const mortar = (y - by) % 4 === 0 || ((x + (((y - by) >> 2) * 4)) % 8 === 0);
            Lp.d[y * n + x] = y === by ? mix(st[3], C.rim, 0.35) : mortar ? st[0] : st[1 + (K.hash(x >> 3, y >> 2, seed) < 0.5 ? 1 : 0)];
          }
          // Stone crenellation pillar on edge with matching mortar & moss
          const px = oside > 0 ? n - 9 : 1;
          for (let y = by - 9; y < by; y++) for (let x = px; x < px + 8; x++) {
            const m = (y - (by - 9)) % 4 === 0 || ((x - px + (((y - by) >> 2) * 3)) % 5 === 0 && y > by - 9);
            Lp.d[y * n + x] = y === by - 9 ? mix(st[3], C.rim, 0.4) : m ? st[0] : (x === px && ms < 0) || (x === px + 7 && ms > 0) ? st[3] : st[1 + (K.hash(x >> 2, y >> 2, seed) < 0.5 ? 1 : 0)];
          }
          put(Lp, px + 2, by - 9, hx('#3a6246')); put(Lp, px + 3, by - 8, hx('#223c2c'));
          // Hanging moonlit ivy
          for (let k = 0; k < 4; k++) { const ix2 = ox - 12 + k * 7; for (let j = 0; j < 6; j++) put(Lp, ix2 + ((j & 1) ? 1 : 0), by + 1 + j, j < 2 ? hx('#3a6246') : hx('#223c2c')); }
        } else {
          const fromL = R.bool(0.5), thick = perchK === 'Oak' ? 4 : 3, slope = R.range(-0.1, 0.1);
          const x0 = fromL ? 0 : Math.max(0, ox - 18), x1 = fromL ? Math.min(n, ox + 16) : n;
          for (let x = x0; x < x1; x++) {
            const yc = by + (x - ox) * slope, tail = fromL ? (x1 - x) / 6 : (x - x0) / 6, tk = Math.max(1.5, Math.min(thick, thick * Math.min(1, tail + 0.3)));
            for (let y = Math.round(yc); y < Math.round(yc + tk); y++) { if (y < 0 || y >= n) continue; const r = y - Math.round(yc); Lp.d[y * n + x] = r === 0 ? (K.hash(x >> 1, 3, seed) < 0.7 ? mix(bark[3], C.rim, 0.3) : bark[3]) : K.hash(x >> 2, r, seed + 4) < 0.2 ? bark[0] : r >= tk - 1 ? bark[1] : bark[2]; }
            bandAt[x] = Math.round(yc);
          }
          const twigs = [[R.range(0.15, 0.35), -1], [R.range(0.65, 0.85), 1]];
          for (const [u, dir] of twigs) {
            const tx = Math.round(x0 + (x1 - x0) * u); if (Math.abs(tx - ox) < 8) continue;
            const len = R.range(5, 9), lean = R.range(0.3, 0.8) * (R.bool() ? 1 : -1);
            let ex = tx, ey = (bandAt[tx] || by);
            for (let k = 0; k < len; k++) { ex = tx + Math.round(k * lean); ey = (bandAt[tx] || by) + dir * k; put(Lp, ex, ey, bark[2]); }
            const leaf = perchK === 'Oak' ? ramp('#16241a #22382a #3a5236') : ramp('#0e1e1e #16302c #244a3e');
            if (perchK === 'Oak') for (let k = 0; k < 3; k++) { const lx = ex + R.int(-3, 3), ly = ey + R.int(-2, 2); K.ell(Lp, lx, ly, 2.2, 1.6, (x, y, nx, ny) => (nx * ms > 0.2 && ny < 0 ? mix(leaf[2], C.rim, 0.2) : (x + y) % 3 === 0 ? leaf[0] : leaf[1])); }
            else for (let k = -3; k <= 3; k++) { put(Lp, ex + k, ey + (Math.abs(k) > 1 ? 1 : 0), leaf[1]); put(Lp, ex + k, ey - 1 + (Math.abs(k) > 2 ? 1 : 0), Math.abs(k) & 1 ? leaf[0] : leaf[2]); }
          }
          if (perchK === 'Pine') { const cx2 = Math.round(x0 + (x1 - x0) * (fromL ? 0.12 : 0.88)); for (let r = 0; r < 4; r++) for (let q = -1; q <= 1; q++) if (!(r === 3 && q)) put(Lp, cx2 + q, (bandAt[cx2] || by) + 3 + r, (r + q) & 1 ? hx('#5a3e2c') : hx('#7a5638')); }
        }
        K.commit(g0, Lp, C.ink);
      } else if (leg.id === 0) {
        // LEGENDARY 1: Quantum Perch (Futuristic: Quantum Containment Lab)
        const QP = legCfg.P, W = QP.wall, PL = QP.plasma, ink = QP.ink;
        // Sleek clean-room white/pearl upper bulkhead transitioning to dark gunmetal slate lower deck
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          let col = y < 29 ? (y < 4 ? W[2] : y < 24 ? W[4] : W[3]) : (y < 36 ? W[1] : W[0]);
          // Crisp architectural clean-room panel seams
          if (y === 4 || y === 29 || y === 36) col = W[1];
          else if (y === 5 || y === 30) col = W[4];
          if (y < 29 && (x === 8 || x === n - 9)) col = W[2];
          // Chamfered overhead lab light strip
          if (y === 2 && x >= 10 && x < n - 10) col = PL[2];
          bg[y * n + x] = col;
        }
        // Chamber architectural variant (Hex Viewport / Cryo Columns / Accelerator Bay)
        if (legCfg.bayK === 'Hex Viewport') {
          // Dark deep containment window centered around plasma core with chamfered steel bezel
          for (let y = 5; y < 28; y++) for (let x = 6; x < n - 6; x++) {
            const dx = Math.abs(x - 24.5), dy = Math.abs(y - 16.5);
            const hex = dx + dy * 0.72;
            if (hex < 17) bg[y * n + x] = hex > 15.2 ? W[2] : (y % 4 === 0 ? W[1] : W[0]);
            else if (hex < 18.2) bg[y * n + x] = W[1];
          }
        } else if (legCfg.bayK === 'Cryo Columns') {
          // Sleek twin vertical cylindrical white/slate containment pylons with glowing plasma tubes
          for (const cx2 of [5, n - 6]) {
            rect(g0, cx2 - 3, 4, 7, 33, W[3]);
            rect(g0, cx2 - 3, 4, 1, 33, W[1]); rect(g0, cx2 + 3, 4, 1, 33, W[1]);
            rect(g0, cx2 - 1, 7, 3, 24, W[0]);
            rect(g0, cx2, 8, 1, 22, PL[2]);
            for (const y of [12, 18, 24]) rect(g0, cx2 - 2, y, 5, 1, W[2]);
          }
          // Recessed dark containment niche behind core
          rect(g0, 12, 7, n - 24, 20, W[0]);
          for (let y = 9; y < 26; y += 3) for (let x = 13; x < n - 13; x++) bg[y * n + x] = mix(W[0], W[1], 0.5);
        } else {
          // Accelerator Bay: huge circular particle-accelerator collar recessed into clean-room wall
          K.ell(g0, 25, 18, 17, 15, (x, y, nx, ny) => {
            const r2 = nx * nx + ny * ny;
            if (r2 > 0.86) return W[2];
            if (r2 > 0.74) return W[1];
            return r2 < 0.45 ? W[0] : mix(W[0], W[1], 0.5);
          });
          for (let k = 0; k < 12; k++) {
            const a = k * (TAU / 12);
            put(g0, Math.round(25 + Math.cos(a) * 14), Math.round(18 + Math.sin(a) * 12.5), PL[2]);
          }
        }
        // Suspended Quantum Plasma Core at (mx, my) with magnetic emitter prongs
        K.glow(g0, mx, my, mr * 2.5, PL[1], 4, 0.52);
        K.glow(g0, mx, my, mr * 1.4, PL[2], 3, 0.48);
        K.ell(g0, mx, my, mr * 0.62, mr * 0.62, (x, y, nx, ny) => {
          const r2 = nx * nx + ny * ny;
          return r2 < 0.35 ? PL[3] : r2 < 0.72 ? PL[2] : PL[1];
        });
        // Magnetic stabilizer emitter claws top/bottom of plasma core
        rect(g0, mx - 2, Math.max(2, my - Math.round(mr) - 1), 5, 2, W[1]);
        put(g0, mx, Math.max(2, my - Math.round(mr)), PL[3]);
        rect(g0, mx - 2, Math.min(by - 4, my + Math.round(mr)), 5, 2, W[1]);
        put(g0, mx, Math.min(by - 4, my + Math.round(mr)), PL[3]);
        // Floor deck perspective grating lines
        for (let x = 2; x < n; x += 6) line(g0, x, 37, Math.round(25 + (x - 25) * 1.6), n - 1, W[1]);
        // Sleek cantilevered Mag-Lev Perch Rail at `by` with glowing plasma underside!
        rect(g0, 3, by, n - 6, 3, W[3]);
        rect(g0, 3, by, n - 6, 1, W[4]);
        rect(g0, 4, by + 2, n - 8, 1, W[1]);
        rect(g0, 6, by + 3, n - 12, 1, PL[2]);
        for (let x = 5; x < n - 5; x += 8) put(g0, x, by + 1, PL[1]);
        // Clean-room frame bezel & telemetry console dots
        for (let i = 0; i < n; i++) { bg[i] = W[1]; bg[(n - 1) * n + i] = W[0]; bg[i * n] = W[1]; bg[i * n + n - 1] = W[1]; }
        put(g0, 3, 32, QP.led); put(g0, 5, 32, PL[2]); put(g0, n - 4, 32, PL[2]); put(g0, n - 6, 32, QP.led);
      } else if (leg.id === 1) {
        // LEGENDARY 2: Celestial Brass Astrolabe
        const CP = legCfg.P, M0 = CP.metal, ink = CP.ink;
        K.bands(g0, 0, n, CP.bg);
        // Subtle celestial grid arcs
        for (let x = 0; x < n; x += 12) for (let y = 0; y < n; y += 2) bg[y * n + x] = mix(bg[y * n + x], M0[0], 0.45);
        for (let y = 0; y < n; y += 12) for (let x = 0; x < n; x += 2) bg[y * n + x] = mix(bg[y * n + x], M0[0], 0.45);
        // Static outer graduated brass dial ring
        ring(g0, 25, 25, 22, 22, M0[1], 0.85, 0);
        ring(g0, 25, 25, 21, 21, M0[2], 0.65, 0);
        if (legCfg.ringK === 'Compass Rose') {
          for (let k = 0; k < 8; k++) { const a = k * (TAU / 8); line(g0, 25 + Math.cos(a) * 18, 25 + Math.sin(a) * 18, 25 + Math.cos(a) * 23, 25 + Math.sin(a) * 23, M0[3]); }
        }
        // Constellation lines & bright diamond stars
        const cPts = [[6, 8], [13, 12], [19, 6], [35, 9], [43, 14], [41, 22], [8, 28]];
        for (let k = 0; k < cPts.length - 1; k++) if (k !== 2) line(g0, cPts[k][0], cPts[k][1], cPts[k + 1][0], cPts[k + 1][1], mix(CP.bg[3], M0[2], 0.45));
        for (const [sx, sy] of cPts) stars.push({ x: sx, y: sy, ph: K.hash(sx, sy, seed) * TAU, big: true });
        // Gilded moon / eclipse
        K.glow(g0, mx, my, mr * 2.1, M0[1], 3, 0.4);
        K.ell(g0, mx, my, mr, mr, (x, y, nx, ny) => {
          if (legCfg.skyK === 'Eclipse' && nx * nx + ny * ny < 0.65) return ink;
          return nx * nx + ny * ny > 0.78 ? M0[3] : M0[2];
        });
        // Engraved brass horizon perch bar
        rect(g0, 2, by, n - 4, 3, M0[1]);
        rect(g0, 2, by, n - 4, 1, M0[3]);
        for (let x = 4; x < n - 4; x += 4) put(g0, x, by + 2, ink);
      } else {
        // LEGENDARY 3: Hard-Light Owl (Tron-like: Hard-Light Energy Construct)
        const S = legCfg.S, V = S.void, PR = S.pri, SC = S.sec;
        K.bands(g0, 0, 31, [V[0], V[0], V[1], V[2]]);
        K.bands(g0, 31, n, [V[2], V[1], V[0]]);
        // Blazing Tron neon horizon beam at y = 31
        for (let x = 0; x < n; x++) {
          bg[31 * n + x] = SC[2];
          bg[30 * n + x] = mix(bg[30 * n + x], SC[1], 0.45);
          bg[32 * n + x] = mix(bg[32 * n + x], PR[1], 0.45);
        }
        // Glowing perspective floor grid (y = 32..n-1)
        for (const gy of [34, 38, 43, 48]) for (let x = 0; x < n; x++) bg[gy * n + x] = mix(bg[gy * n + x], PR[1], 0.65);
        for (let k = -5; k <= 5; k++) line(g0, 25 + k * 5, 31, 25 + k * 14, n - 1, mix(V[1], PR[1], 0.7));
        // Grid Architecture variant (Horizon Grid / Circuit Bus / Vector Pyramid)
        if (legCfg.gridK === 'Circuit Bus') {
          // Crisp 45-degree PCB/Tron laser bus lines across the obsidian sky
          for (const [x0, y0, x1, y1, col] of [
            [2, 6, 12, 6, PR[1]], [12, 6, 17, 11, PR[1]], [17, 11, 17, 29, PR[1]],
            [47, 8, 37, 8, SC[1]], [37, 8, 32, 13, SC[1]], [32, 13, 32, 29, SC[1]],
            [3, 22, 10, 22, SC[1]], [10, 22, 14, 26, SC[1]], [46, 23, 39, 23, PR[1]],
          ]) line(g0, x0, y0, x1, y1, col);
          for (const [nx2, ny2, col] of [[12, 6, PR[3]], [37, 8, SC[3]], [10, 22, SC[3]], [39, 23, PR[3]]]) put(g0, nx2, ny2, col);
        } else if (legCfg.gridK === 'Vector Pyramid') {
          // Colossal glowing wireframe energy pyramid behind the owl
          line(g0, 4, 31, 25, 4, SC[2]); line(g0, 45, 31, 25, 4, SC[2]);
          line(g0, 12, 31, 25, 11, PR[1]); line(g0, 37, 31, 25, 11, PR[1]);
          for (const py of [15, 21, 26]) {
            const hw2 = Math.round(((py - 4) / 27) * 20);
            line(g0, 25 - hw2, py, 25 + hw2, py, mix(V[1], SC[1], 0.55));
          }
        } else {
          // Horizon Grid: crisp silhouetted neon data spires on the horizon
          for (const [sx2, sw, sh, col] of [[5, 4, 12, PR[1]], [11, 3, 8, SC[1]], [38, 4, 14, PR[1]], [44, 3, 9, SC[1]]]) {
            rect(g0, sx2, 31 - sh, sw, sh, V[1]);
            for (let y = 31 - sh; y < 31; y++) { put(g0, sx2, y, col); put(g0, sx2 + sw - 1, y, col); }
            rect(g0, sx2, 31 - sh, sw, 1, WHITE);
          }
        }
        // Hard-light Beacon at (mx, my) (Vector Sun / Hex Gate / Identity Disc)
        K.glow(g0, mx, my, mr * 2.2, SC[1], 4, 0.42);
        if (legCfg.beaconK === 'Vector Sun') {
          K.ell(g0, mx, my, mr * 0.92, mr * 0.92, (x, y, nx, ny) => {
            if (ny > 0.05 && ((y & 1) === 0)) return 0;
            return ny < -0.2 ? SC[3] : ny < 0.25 ? SC[2] : PR[2];
          });
        } else if (legCfg.beaconK === 'Hex Gate') {
          const pts = [];
          for (let k = 0; k < 6; k++) { const a = k * (TAU / 6) - Math.PI / 6; pts.push([mx + Math.cos(a) * mr, my + Math.sin(a) * mr]); }
          for (let k = 0; k < 6; k++) line(g0, pts[k][0], pts[k][1], pts[(k + 1) % 6][0], pts[(k + 1) % 6][1], SC[2]);
          ring(g0, mx, my, mr * 0.52, mr * 0.52, PR[2], 0.9, 0);
        } else {
          // Identity Disc concentric laser rings
          ring(g0, mx, my, mr, mr, PR[2], 0.95, 0);
          ring(g0, mx, my, mr * 0.65, mr * 0.65, SC[2], 0.95, 0);
          ring(g0, mx, my, mr * 0.3, mr * 0.3, WHITE, 0.9, 0);
        }
        // Hard-light laser energy rail perch at `by`
        rect(g0, 2, by, n - 4, 3, PR[0]);
        rect(g0, 2, by, n - 4, 1, PR[3]);
        rect(g0, 2, by + 2, n - 4, 1, SC[2]);
        put(g0, 2, by + 1, WHITE); put(g0, n - 3, by + 1, WHITE);
      }

      // Owl colour palette (standard or adapted to legendary medium)
      let B, F, owlRim, owlChest, owlMark, owlEye, owlBeak;
      if (!leg) {
        B = O.back; F = O.face; owlRim = O.rim; owlChest = O.chest; owlMark = O.mark; owlEye = O.eye; owlBeak = O.beak;
      } else if (leg.id === 0) {
        // Quantum Perch: sleek matte-white & gunmetal clean-room cyber-armored owl with plasma optics
        const W = legCfg.P.wall, PL = legCfg.P.plasma;
        B = [W[0], W[1], W[2], W[3], W[4]]; F = [W[2], W[3], W[4]]; owlRim = PL[1]; owlChest = [W[3], W[4]]; owlMark = PL[2]; owlEye = PL[2]; owlBeak = legCfg.P.led;
      } else if (leg.id === 1) {
        const M0 = legCfg.P.metal;
        B = [legCfg.P.bg[1], M0[0], M0[1], M0[2], M0[3]]; F = legCfg.P.face; owlRim = M0[3]; owlChest = [M0[1], M0[3]]; owlMark = legCfg.P.star; owlEye = legCfg.P.star; owlBeak = M0[3];
      } else {
        // Hard-Light Owl: translucent solid-light cyan & magenta geometric energy construct
        const PR = legCfg.S.pri, SC = legCfg.S.sec;
        B = [legCfg.S.void[1], PR[0], PR[1], PR[2], PR[3]]; F = [PR[0], PR[1], PR[2]]; owlRim = SC[2]; owlChest = [PR[0], PR[1]]; owlMark = SC[2]; owlEye = SC[3]; owlBeak = WHITE;
      }

      const looks = [0, -0.6, 0.6, -1, 1, 0, 'back', 0.3, -0.3];
      const lookAt = j => { const h = K.hash(j, 5, seed); return j <= 0 ? 0 : looks[Math.floor(h * looks.length)]; };
      const L = K.layer(n);
      const hoots = [], puffs = [], tapMoths = [];
      let tapId = 0;
      const fireflies = !leg && nightK === 'Fireflies'
        ? Array.from({ length: 8 }, (_, i) => ({ x: 5 + K.hash(i, 1, seed) * (n - 10), y: 12 + K.hash(i, 2, seed) * 28, ph: K.hash(i, 3, seed) * TAU, sp: 0.4 + K.hash(i, 4, seed) * 0.4 }))
        : [];
      const snows = !leg && nightK === 'Snowfall'
        ? Array.from({ length: 18 }, (_, i) => ({ x: K.hash(i, 5, seed) * n, y: K.hash(i, 6, seed) * n, sp: 3 + K.hash(i, 7, seed) * 4 }))
        : [];
      const hasOwlet = !leg && nightK === 'Owlet' && perchK !== 'Fence Post';
      const owletX = hasOwlet ? cl(ox - oside * 12, 8, n - 9) : -99;

      return (t) => {
        const down = g.input.down && g.input.inside;
        const ix = g.input.x * n, iy = g.input.y * n;
        const petting = down && Math.hypot(ix - ox, iy - (by - 19)) < 10;

        for (const tp of g.input.taps()) {
          tapId++;
          const tx = tp.x * n, ty = tp.y * n;
          hoots.push({ t0: t, tx, ty });
          if (hoots.length > 4) hoots.shift();
          tapMoths.push({ t0: t, x: tx, y: ty, dir: tx < ox ? 1 : -1, id: tapId });
          if (tapMoths.length > 5) tapMoths.shift();
        }
        const auto = Math.floor((t - 6) / 17), at0 = auto * 17 + 6;
        let hootObj = null;
        for (const h of hoots) if (t - h.t0 >= 0 && t - h.t0 < 2.8) hootObj = h;
        if (!hootObj && t >= 6 && t - at0 < 2.8) hootObj = { t0: at0, tx: ox, ty: by - 20 };

        d.set(bg);

        // Animated backdrop details
        if (!leg && moonK === 'Aurora') {
          for (let x = 0; x < n; x++) {
            const top = Math.round(4 + Math.sin(x * 0.2 + t * 0.7) * 3), bot = Math.round(16 + Math.cos(x * 0.14 - t * 0.5) * 3);
            for (let y = Math.max(0, top); y < bot && y < 26; y++) {
              if (Math.hypot(x - mx, y - my) < mr + 1) continue;
              const r = (y - top) / Math.max(1, bot - top);
              d[y * n + x] = mix(d[y * n + x], C.aurora[r > 0.6 ? 2 : r > 0.3 ? 1 : 3], 0.32 * Math.sin(r * Math.PI));
            }
          }
        }
        for (const s of stars) {
          const v = 0.5 + 0.5 * Math.sin(t * 1.4 + s.ph);
          const sc = leg && leg.id === 1 ? legCfg.P.star : C.star;
          const i = s.y * n + s.x; d[i] = mix(d[i], sc, 0.35 + 0.6 * v);
          if (s.big && v > 0.6) { put(g, s.x + 1, s.y, mix(d[i], sc, 0.35)); put(g, s.x - 1, s.y, mix(d[i], sc, 0.35)); put(g, s.x, s.y - 1, mix(d[i], sc, 0.35)); put(g, s.x, s.y + 1, mix(d[i], sc, 0.35)); }
        }
        // Celestial Brass animated rotating astrolabe ring & meteor
        if (leg && leg.id === 1) {
          const M0 = legCfg.P.metal, ang = t * 0.45 * legCfg.rotDir;
          const rx1 = Math.round(25 + Math.cos(ang) * 16), ry1 = Math.round(25 + Math.sin(ang) * 16);
          ring(g, mx, my, mr + 4, mr + 4, M0[2], 0.55, 0);
          put(g, rx1, ry1, M0[3]); put(g, 50 - rx1, 50 - ry1, M0[3]);
          if (legCfg.skyK === 'Meteor') {
            const mu = (t * 0.35) % 1;
            if (mu < 0.3) {
              const mv = mu / 0.3, sx2 = Math.round(4 + mv * 38), sy2 = Math.round(4 + mv * 14);
              line(g, sx2, sy2, sx2 - 5, sy2 - 2, M0[3]);
            }
          }
        }
        // Quantum Perch: floating magnetic containment rings & pulsing plasma core!
        if (leg && leg.id === 0) {
          const PL = legCfg.P.plasma, ang = t * 1.4 * legCfg.rotDir;
          const pulse = 0.65 + 0.35 * Math.sin(t * 3.2);
          // Core pulsing magnetic orbit rings
          ring(g, mx, my, mr * 1.15, mr * 0.42, PL[2], 0.85, 0);
          ring(g, mx, my, mr * 0.45, mr * 1.15, PL[1], 0.72, 0);
          const orbX = Math.round(mx + Math.cos(ang) * mr * 1.15), orbY = Math.round(my + Math.sin(ang) * mr * 0.42);
          put(g, orbX, orbY, WHITE); put(g, Math.round(mx - Math.sin(ang) * mr * 0.45), Math.round(my + Math.cos(ang) * mr * 1.15), PL[3]);
          // Floating containment field rings around the chamber/owl back
          if (legCfg.ringK === 'Halo Array') {
            for (let k = 0; k < 2; k++) {
              const ry2 = by - 6 - k * 11 + Math.sin(t * 2.2 + k * 2) * 1.5;
              ring(g, ox, ry2, 13, 2.4, PL[2], 0.62 * pulse, 0);
            }
          } else {
            ring(g, ox, by - 12, 14, 3.6, PL[1], 0.58 * pulse, 0);
            if (legCfg.ringK === 'Tri-Axis') ring(g, mx, my, mr * 1.55, mr * 1.55, PL[2], 0.38 * pulse, 0);
          }
          // Blinking clean-room telemetry LEDs + mag-lev floor pulse
          if (((t * 4) | 0) & 1) { put(g, 3, 32, WHITE); put(g, n - 4, 32, WHITE); }
          for (let x = 8; x < n - 8; x += 4) put(g, x, by + 4 + (((t * 8 + x) | 0) & 1), PL[1]);
        }
        // Hard-Light Owl: animated neon data pulses racing along floor grid & circuit buses!
        if (leg && leg.id === 2) {
          const PR = legCfg.S.pri, SC = legCfg.S.sec;
          const scanY = 32 + Math.floor(((t * 7) % 17));
          for (let x = 0; x < n; x++) d[scanY * n + x] = mix(d[scanY * n + x], PR[2], 0.58);
          for (let k = 0; k < 4; k++) {
            const pu = ((t * 0.6 + k * 0.25) % 1);
            const px2 = Math.round(legCfg.pulseDir > 0 ? pu * (n - 2) : (n - 2) - pu * (n - 2));
            put(g, px2, 31, WHITE); put(g, px2 - legCfg.pulseDir, 31, SC[3]);
            put(g, px2, by, WHITE);
          }
          // Rotating neon target ticks around beacon
          const a = t * 1.2 * legCfg.pulseDir;
          put(g, Math.round(mx + Math.cos(a) * (mr + 2)), Math.round(my + Math.sin(a) * (mr + 2)), WHITE);
          put(g, Math.round(mx - Math.cos(a) * (mr + 2)), Math.round(my - Math.sin(a) * (mr + 2)), SC[3]);
        }

        // Head turn (smoothly tracks drag cursor, or snaps to tap, or owlish idle turns)
        const SEG = 3.4, j = Math.floor(t / SEG), u = ease((t - j * SEG) / 0.35);
        const val = v => (v === 'back' ? 2.2 : v);
        let turn = val(lookAt(j - 1)) + (val(lookAt(j)) - val(lookAt(j - 1))) * u;
        let hu = -1;
        if (down) {
          turn = cl((ix - ox) / 14, -1.05, 1.05);
        } else if (hootObj) {
          hu = t - hootObj.t0;
          const k = Math.min(1, hu / 0.28, (2.8 - hu) / 0.28);
          const aim = cl((hootObj.tx - ox) / 16, -0.9, 0.9);
          turn = turn * (1 - ease(k)) + aim * ease(k);
        }
        const hootOn = hu >= 0 && ((hu > 0.3 && hu < 0.85) || (hu > 1.15 && hu < 1.85));
        const blink = petting || ((t + K.hash(Math.floor(t / 4.1), 6, seed) * 2) % 4.1) < 0.18 || (hu > 2.05 && hu < 2.35);
        const ruff = petting || ((t + 4) % 11.3) < 0.9, rj = ruff ? (((t * 10) | 0) & 1) : 0;
        const bob = hootOn ? 1 : 0, sx = Math.round(ox), hy = by - 20 + bob;

        // Draw Owl into scratch layer L and commit with fast commitBox
        const brx = 8.5 + (ruff ? 1 : 0), bry = 9.5 + (ruff ? 0.5 : 0), bcy = by - 8.5;
        K.ell(L, sx, bcy, brx, bry, (x, y, nx, ny) => {
          const l = nx * ms * 0.6 - ny * 0.45 + 0.35;
          const wing = Math.abs(nx) > 0.52 - Math.max(0, ny) * 0.25 && ny > -0.55, row = (y + (x & 1)) % 3;
          if (leg && leg.id === 2) {
            // Hard-Light Owl: translucent solid-light geometric construct with magenta circuit seams & cyan scan-ribs!
            const PR = legCfg.S.pri, SC = legCfg.S.sec;
            if (wing) {
              if ((y + Math.abs(x - sx)) % 4 === 0) return SC[2];
              return (y & 1) ? PR[1] : PR[0];
            }
            if (Math.abs(x - sx) === 0 && ny > -0.2) return SC[2];
            if (y % 3 === 0) return PR[2];
            return PR[0];
          }
          if (wing) {
            if (leg && leg.id === 0 && (Math.abs(x - sx) === 6 && ny > -0.3 && ny < 0.55)) return legCfg.P.plasma[2];
            const tn = l > 0.75 ? 3 : l > 0.25 ? 2 : 1;
            if (leg && leg.id === 1 && K.hash(x, y, seed + 17) < 0.08) return owlMark;
            return row === 0 ? B[tn - 1] : (K.hash(x, y, seed) < 0.15 ? B[Math.min(4, tn + 1)] : B[tn]);
          }
          if (rj && Math.abs(nx) > 0.85) return 0;
          const tc = l > 0.4 ? 1 : 0, c = owlChest[tc];
          if (leg && leg.id === 0 && Math.abs(x - sx) <= 1 && Math.abs(y - (bcy - 1)) <= 1) return legCfg.P.plasma[3];
          if (!leg && kindK === 'Tawny' && (x + Math.floor(y / 2)) % 3 === 0 && y % 2 === 0) return owlMark;
          if (!leg && (kindK === 'Snowy' || kindK === 'Great Horned') && (y % 3 === 0) && ((x + (y >> 1)) % 4 < 2) && ny > -0.3) return owlMark;
          if (!leg && kindK === 'Barn' && K.hash(x, y, seed + 9) < 0.08) return owlMark;
          return c;
        });
        if (hootOn) K.ell(L, sx, by - 13, 3.2, 2.2, leg && leg.id === 0 ? legCfg.P.plasma[2] : leg && leg.id === 2 ? legCfg.S.sec[2] : owlChest[1]);
        rect(L, sx - 2, by - 1, 4, 2, B[1]);
        for (const tx of [sx - 3, sx + 2]) {
          put(L, tx, by, leg && leg.id === 2 ? legCfg.S.sec[2] : leg && leg.id === 0 ? legCfg.P.wall[2] : hx('#8a7a6a'));
          put(L, tx + 1, by, leg && leg.id === 2 ? legCfg.S.pri[2] : leg && leg.id === 0 ? legCfg.P.plasma[2] : hx('#5a4e46'));
        }

        // Head
        const back = Math.abs(turn) > 1.45, hs = cl(turn, -1, 1) * 2.6, hrx = 9, hry = 7;
        K.ell(L, sx, hy, hrx, hry, (x, y, nx, ny) => {
          if (leg && leg.id === 2) {
            // Geometric hard-light faceted head shell
            return (y & 1) ? legCfg.S.pri[1] : legCfg.S.pri[0];
          }
          const l = nx * ms * 0.6 - ny * 0.6 + 0.3, tn = l > 0.7 ? 3 : l > 0.1 ? 2 : 1;
          if (!leg && kindK === 'Snowy' && back && (y % 3 === 0) && (x & 1)) return owlMark;
          if (K.hash(x - Math.round(hs), y, seed + 3) < 0.07) return B[Math.max(0, tn - 1)];
          return B[tn];
        });
        // Great Horned ear tufts
        if (O.tufts) {
          for (const e of [-1, 1]) {
            const tx = Math.round(sx + e * 6 + hs * 0.35), ty = hy - 6;
            rect(L, tx - (e < 0 ? 1 : 0), ty - 2, 2, 3, leg && leg.id === 2 ? legCfg.S.sec[2] : B[2]);
            put(L, tx + e, ty - 3, leg && leg.id === 2 ? WHITE : B[3]);
          }
        }
        if (!back) {
          const fx = sx + hs, frx = 6 - Math.abs(hs) * 0.5, fcy = hy + 0.5;
          if (O.disc === 'heart') {
            K.ell(L, fx, fcy + 0.5, frx + 0.6, 6.2, (x, y, nx, ny) => (ny < -0.75 && Math.abs(nx) < 0.18 ? 0 : (nx * nx + ny * ny > 0.72 ? owlRim : nx * ms > 0.3 ? F[2] : F[1])));
          } else if (O.disc === 'round') {
            for (const e of [-1, 1]) K.ell(L, fx + e * 2.6, fcy, 3.4 - (e * hs > 0 ? 0 : Math.abs(hs) * 0.35), 3.8, (x, y, nx, ny) => (nx * nx + ny * ny > 0.75 ? owlRim : nx * ms > 0.2 ? F[2] : F[1]));
            for (const e of [-1, 1]) for (let q = 0; q < 3; q++) put(L, Math.round(fx + e * (1 + q)), Math.round(fcy - 3 + (q > 1 ? 1 : 0)), F[2]);
          } else if (O.disc === 'spec') {
            K.ell(L, fx, fcy, frx, 5, (x, y, nx, ny) => (nx * ms > 0.3 ? F[2] : F[1]));
            for (const e of [-1, 1]) K.ell(L, fx + e * 2.5, fcy - 0.5, 2.5, 2.5, (x, y, nx, ny) => (nx * nx + ny * ny > 0.45 ? owlRim : F[1]));
          } else {
            K.ell(L, fx, fcy, frx, 5, (x, y, nx, ny) => (nx * ms > 0.3 ? F[2] : F[1]));
          }
          // Eyes
          for (const e of [-1, 1]) {
            if (e * hs < -1.8) continue;
            const exx = Math.round(fx + e * 2.6 - 0.5), eyy = Math.round(hy - 0.5);
            if (blink) { rect(L, exx, eyy + 1, 2, 1, leg && leg.id === 2 ? legCfg.S.sec[2] : mix(F[0], owlRim, 0.45)); continue; }
            if (leg && leg.id === 0) {
              // Sleek dark gunmetal visor socket framing glowing quantum plasma optics!
              rect(L, exx - 1, eyy - 1, 4, 3, legCfg.P.wall[0]);
              rect(L, exx, eyy, 2, 2, owlEye);
              put(L, exx + (ms < 0 ? 0 : 1), eyy, WHITE);
            } else if (leg && leg.id === 2) {
              // Razor glowing laser optic with dark void contrast socket
              rect(L, exx, eyy, 2, 2, owlEye);
              put(L, exx + (e > 0 ? 1 : 0), eyy + 1, activeInk);
              put(L, exx + (ms < 0 ? 0 : 1), eyy, WHITE);
            } else {
              rect(L, exx, eyy, 2, 2, owlEye);
              if (kindK === 'Snowy' || kindK === 'Great Horned' || kindK === 'Spectacled' || (leg && leg.id === 1)) put(L, exx + (e > 0 ? 0 : 1), eyy + 1, activeInk);
              put(L, exx + (ms < 0 ? 0 : 1), eyy, leg ? WHITE : kindK === 'Snowy' ? hx('#fff4c8') : mix(owlEye, activeRim, 0.78));
            }
          }
          // Beak
          const bx = Math.round(fx - 0.5);
          put(L, bx, Math.round(hy + 1.5), owlBeak); put(L, bx + 1, Math.round(hy + 1.5), shade(owlBeak, 0.8)); put(L, bx, Math.round(hy + 2.5), shade(owlBeak, 0.85));
          if (hootOn) put(L, bx + 1, Math.round(hy + 2.5), leg && leg.id === 2 ? legCfg.S.sec[2] : hx('#2a1418'));
        }
        // Hard-Light Owl commits with blazing neon wireframe contour instead of dark ink!
        const owlOutline = leg && leg.id === 2 ? legCfg.S.pri[2] : activeInk;
        commitBox(g, L, owlOutline, sx - 13, hy - 12, sx + 13, by + 3);
        // Foreground floating magnetic arc in front of Quantum Perch owl + plasma glow on optics
        if (leg && leg.id === 0) {
          const PL = legCfg.P.plasma;
          const ry2 = by - 5 + Math.sin(t * 2.6) * 1.2;
          for (let k = 0; k <= 16; k++) {
            const th = (k / 16) * Math.PI;
            const px2 = Math.round(sx + Math.cos(th) * 12), py2 = Math.round(ry2 + Math.sin(th) * 2.8);
            put(g, px2, py2, k === 8 ? WHITE : PL[2]);
          }
        }
        // Hard-Light Owl: bright crisp neon energy aura around wireframe edge
        if (leg && leg.id === 2) {
          K.glow(g, sx, hy, 7, legCfg.S.pri[1], 3, 0.22);
        }

        // Companion Owlet (rare standard night trait!)
        if (hasOwlet) {
          const obob = hootOn ? 1 : 0, oblink = blink || ((t * 1.1 + 1) % 3.7) < 0.15;
          K.ell(L, owletX, by - 4 + obob, 4.2, 4.6, (x, y, nx, ny) => (ny < -0.1 ? F[2] : owlChest[1]));
          for (const e of [-1, 1]) {
            const exx = Math.round(owletX + e * 1.6);
            put(L, exx, by - 5 + obob, oblink ? owlRim : owlEye);
          }
          put(L, owletX, by - 4 + obob, owlBeak);
          commitBox(g, L, activeInk, owletX - 6, by - 11, owletX + 6, by + 2);
        }

        // Moonlit / Plasma / Hard-Light rim along owl's lit side
        if (!(leg && leg.id === 2)) {
          for (let y = Math.max(0, hy - hry); y < by; y++) {
            let edgeX = -1;
            if (ms < 0) { for (let x = Math.max(0, sx - 12); x <= Math.min(n - 2, sx + 12); x++) if (d[y * n + x] === activeInk && d[y * n + x + 1] !== activeInk) { edgeX = x + 1; break; } }
            else { for (let x = Math.min(n - 1, sx + 12); x >= Math.max(1, sx - 12); x--) if (d[y * n + x] === activeInk && d[y * n + x - 1] !== activeInk) { edgeX = x - 1; break; } }
            if (edgeX >= 0 && y < by - 2) d[y * n + edgeX] = mix(d[y * n + edgeX], activeRim, 0.55);
          }
        }

        // Breath puffs & expanding hoot sound rings
        if (hootOn && (!puffs.length || t - puffs[puffs.length - 1].t0 > 0.55)) puffs.push({ t0: t, x: sx + hs + ms * -1, y: hy + 3 });
        for (let i = puffs.length - 1; i >= 0; i--) {
          const p = puffs[i], v = (t - p.t0) / 2.2; if (v >= 1 || v < 0) { if (v >= 1) puffs.splice(i, 1); continue; }
          const dir = -ms, cx2 = p.x + dir * (2.5 + v * 8), cy2 = p.y - v * 6, r = 1.8 + v * 3.0;
          const puffCol = leg && leg.id === 0 ? legCfg.P.plasma[2] : leg && leg.id === 2 ? legCfg.S.sec[2] : hx('#e8eef8');
          K.ell(g, cx2, cy2, r * 1.2, r * 0.8, (x, y, nx, ny) => { const a = (1 - v * v) * (nx * nx + ny * ny < 0.4 ? 0.78 : 0.45); return mix(d[y * n + x], puffCol, a); });
          if (v < 0.65) ring(g, p.x, p.y - 1, 2 + v * 12, 2 + v * 12, activeRim, 0.55 * (1 - v / 0.65), 0);
        }

        // Ambient moth / falling leaf + tap-spawned fluttering moths
        const FP = 9, fj = Math.floor((t + 3) / FP), fu = ((t + 3) % FP) / FP, isMoth = K.hash(fj, 8, seed) < 0.55;
        const drawMoth = (x, y, col1, col2) => {
          const up = ((t * 14) | 0) & 1, xx = Math.round(x), yy = Math.round(y);
          put(g, xx, yy, leg && leg.id === 2 ? WHITE : activeInk); put(g, xx, yy - 1, leg && leg.id === 2 ? WHITE : activeInk);
          for (const e of [-1, 1]) {
            put(g, xx + e, yy - 1, col1); put(g, xx + e, yy + (up ? -2 : 0), col1);
            put(g, xx + 2 * e, yy + (up ? -2 : 0), col2);
          }
        };
        if (fu < 0.85) {
          const v = fu / 0.85, dir = K.hash(fj, 9, seed) < 0.5 ? 1 : -1;
          if (isMoth || (leg && (leg.id === 0 || leg.id === 2))) {
            const x = (dir > 0 ? -3 : n + 3) + dir * v * (n + 6), y = 8 + K.hash(fj, 10, seed) * 14 + Math.sin(t * 3.1) * 3;
            const mc1 = leg && leg.id === 0 ? legCfg.P.plasma[3] : leg && leg.id === 2 ? legCfg.S.sec[3] : mix(hx('#e6dcc4'), activeRim, 0.3);
            const mc2 = leg && leg.id === 0 ? legCfg.P.plasma[1] : leg && leg.id === 2 ? legCfg.S.pri[2] : hx('#a8987e');
            drawMoth(x, y, mc1, mc2);
          } else {
            const x = (dir > 0 ? 2 : n - 2) + dir * v * n * 0.9 + Math.sin(t * 2) * 3, y = -3 + v * (n + 4), fl = Math.sin(t * 2) > 0;
            const lc = K.hash(fj, 11, seed) < 0.5 ? ramp('#7a3a1e #b8642a #e09a48') : ramp('#6a5a1e #a88a2e #d8be5a');
            const xx = Math.round(x), yy = Math.round(y);
            put(g, xx, yy, lc[1]); put(g, xx + (fl ? 1 : -1), yy, lc[2]); put(g, xx, yy + 1, lc[0]); put(g, xx + (fl ? -1 : 1), yy - 1, lc[1]);
          }
        }
        for (let i = tapMoths.length - 1; i >= 0; i--) {
          const m = tapMoths[i], u = (t - m.t0) / 3.5;
          if (u >= 1 || u < 0) { if (u >= 1) tapMoths.splice(i, 1); continue; }
          const mx2 = m.x + m.dir * u * 18 + Math.sin(t * 5 + m.id) * 3, my2 = m.y - u * 9 + Math.cos(t * 6 + m.id) * 2;
          const glowC = leg && leg.id === 0 ? legCfg.P.plasma[2] : leg && leg.id === 2 ? legCfg.S.sec[2] : hx('#ffe288');
          K.glow(g, mx2, my2, 3.2, glowC, 2, 0.45 * (1 - u));
          drawMoth(mx2, my2, leg && leg.id === 2 ? legCfg.S.pri[3] : hx('#fff6d2'), glowC);
        }

        // Fireflies or Snowfall
        for (const f of fireflies) {
          const v = 0.5 + 0.5 * Math.sin(t * 2.5 + f.ph);
          if (v < 0.35) continue;
          const fx = Math.round(f.x + Math.sin(t * f.sp + f.ph) * 4), fy = Math.round(f.y + Math.cos(t * f.sp * 1.4 + f.ph) * 3);
          K.glow(g, fx, fy, 2.5, hx('#e8d458'), 2, 0.35 * v);
          put(g, fx, fy, hx('#ffffd8'));
        }
        for (const s of snows) {
          const fx = Math.round(((s.x + Math.sin(t + s.sp) * 2) % n + n) % n), fy = Math.round(((s.y + t * s.sp) % n + n) % n);
          put(g, fx, fy, activeRim);
        }

        // Hold & drag glowing lantern-moth lure
        if (down) {
          const lx2 = Math.round(ix), ly2 = Math.round(iy);
          K.glow(g, lx2, ly2, 5.5, hx('#ffcf68'), 3, 0.48);
          drawMoth(lx2, ly2, hx('#fff8d8'), hx('#f4c458'));
        }
        // Rare Find Tier 1: gleaming Golden Crescent Charm hanging from the owl's perch!
        if (!leg && rf.tier === 1) {
          const sw = Math.round(Math.sin(t * 1.9) * 0.7);
          const cx0 = cl(ox - oside * 10, 5, n - 6), cy0 = Math.min(n - 7, by + 1);
          const g0 = hx('#a87218'), g1 = hx('#f2c43a'), g2 = hx('#fff49c');
          put(g, cx0, cy0, g0); put(g, cx0 + sw, cy0 + 1, g0);
          // Miniature golden crescent moon pendant + twinkle
          put(g, cx0 + sw, cy0 + 2, g2); put(g, cx0 + sw - 1, cy0 + 3, g2); put(g, cx0 + sw - 1, cy0 + 4, g1);
          put(g, cx0 + sw, cy0 + 5, g1); put(g, cx0 + sw + 1, cy0 + 5, g0);
          if (((t * 4) | 0) % 3 === 0) { put(g, cx0 + sw - 2, cy0 + 3, WHITE); put(g, cx0 + sw + 2, cy0 + 4, g2); }
        }
        // Rare Find Tier 2: Secret Luna Moth gliding in a luminous figure-8 through the moonlit sky!
        if (!leg && rf.tier === 2) {
          const a = t * 0.95 + rfMothPh;
          const lx0 = Math.round(cl(mx + Math.cos(a) * 11, 5, n - 6));
          const ly0 = Math.round(cl(my + 8 + Math.sin(a * 2) * 5.5, 4, by - 6));
          const fl = ((t * 10) | 0) & 1;
          const w1 = hx('#76d8cc'), w2 = hx('#b8f4e8'), w3 = hx('#f2fffc'), mBd = hx('#e8dcf4');
          // Soft moonlight wings & twin swallowtails
          put(g, lx0, ly0, mBd); put(g, lx0, ly0 - 1, WHITE);
          const wy = fl ? -1 : 0;
          put(g, lx0 - 1, ly0 + wy, w2); put(g, lx0 - 2, ly0 - 1 + wy, w3); put(g, lx0 - 2, ly0 + wy, w1);
          put(g, lx0 + 1, ly0 + wy, w2); put(g, lx0 + 2, ly0 - 1 + wy, w3); put(g, lx0 + 2, ly0 + wy, w1);
          put(g, lx0 - 1, ly0 + 1, w1); put(g, lx0 + 1, ly0 + 1, w1);
          put(g, lx0 - 1, ly0 + 2, w2); put(g, lx0 + 1, ly0 + 2, w2);
          // Trailing silver wing-dust speck
          const tx0 = Math.round(mx + Math.cos(a - 0.18) * 11), ty0 = Math.round(my + 8 + Math.sin((a - 0.18) * 2) * 5.5);
          if (tx0 >= 0 && tx0 < n && ty0 >= 0 && ty0 < n) put(g, tx0, ty0, w3);
        }
      };
    },
  });

  // ================================================================ 3. Frog Pond
  const SKINS = {
    Green: { c: ramp('#1c3a1c #2c5c24 #44862e #74b43c #b4e06c'), belly: ramp('#bcc488 #e8e6ae'), spot: hx('#1e3a1a'), spots: 0.1 },
    Olive: { c: ramp('#2a2416 #4a4022 #766832 #a49046 #d0bc6c'), belly: ramp('#d0c09a #f0e4c2'), spot: hx('#382c18'), spots: 0.16 },
    Spotted: { c: ramp('#1e3a26 #2e5e34 #4c8c46 #7cb85e #b8e08a'), belly: ramp('#c8cca4 #eeeccc'), spot: hx('#1a2a18'), ring: true, spots: 0.34 },
    Lime: { c: ramp('#2e4210 #4a6c18 #78a226 #aed242 #e2f08a'), belly: ramp('#d8d49a #f6f2c4'), spot: hx('#3a5414'), spots: 0.06 },
    Cobalt: { c: ramp('#121c44 #1c347a #2c58b8 #568ae6 #9cc8ff'), belly: ramp('#a8bce0 #dce8fc'), spot: hx('#10142c'), spots: 0.28 },
  };
  const POND = {
    Evening: { sky: ramp('#3a4482 #6a5694 #b46a8a #ec9a72 #ffcc88'), water: ramp('#f2b07a #c87c7c #8a5a86 #5a4a7c #3e3e6c #30325c'), bank: ramp('#2a2038 #3e2c44'),
      light: ramp('#ffb060 #fff0c0'), lx: 0.7, ly: 0.3, ink: hx('#160e1c'), rim: hx('#ffc880'), sink: 0.12, amb: hx('#3a3060') },
    'Morning Mist': { sky: ramp('#4a7ea4 #72a4bc #a2cad2 #d6e6d8 #f6ecd0'), water: ramp('#e2e4cf #a8c6c8 #729eb0 #4c7c94 #36627a #284c64'), bank: ramp('#26424a #3e6064'),
      light: ramp('#ffe09a #fff8dc'), lx: 0.76, ly: 0.24, ink: hx('#102028'), rim: hx('#f4e8c0'), sink: 0.08, amb: hx('#588698') },
    Dusk: { sky: ramp('#181e48 #282e64 #46407e #765290 #b06e96'), water: ramp('#b27096 #785288 #4c3e72 #323060 #262650 #1c1c42'), bank: ramp('#100e24 #1e1834'),
      light: ramp('#c06e96 #f4b0b0'), lx: 0.25, ly: 0.36, ink: hx('#0a0816'), rim: hx('#ecc0cc'), sink: 0.26, amb: hx('#242252') },
    Moonlight: { sky: ramp('#0a0c22 #0e1636 #122248 #18305a'), water: ramp('#223662 #182a52 #122042 #0e1a36 #0a142c #081022'), bank: ramp('#060a16 #0e1628'),
      light: ramp('#5a76b8 #eef4ff'), lx: 0.28, ly: 0.16, ink: hx('#050812'), rim: hx('#c8d8f8'), sink: 0.34, amb: hx('#102044') },
    Sunshower: { sky: ramp('#3e78b8 #5c98d2 #86bce6 #b8daf0 #e6f2d8'), water: ramp('#94c2d8 #6298bc #4278a2 #2e6088 #224c70 #1a3c5c'), bank: ramp('#1e3830 #325846'),
      light: ramp('#ffe488 #fff8d4'), lx: 0.72, ly: 0.22, ink: hx('#0e1c24'), rim: hx('#e8f4c8'), sink: 0.05, amb: hx('#3a6884') },
  };
  const PAD = ramp('#163620 #22502a #367034 #548e3e #84b456'), BARK = ramp('#22160f #3e2a1c #604430 #86664a'), MOSS = ramp('#3e5a26 #5e7e30');
  const LILY = { Pink: ramp('#b04a7a #e682aa #fccce0'), White: ramp('#a8a4c0 #e6e4f0 #fcfcff'), Gold: ramp('#b87e1c #e8b83a #fff09a') };

  function drawFrog(L, x, y, s, f, S, sac, pose, ls, rimC, blink, style) {
    const c = S.c, B = S.belly;
    if (style === 'bullion' || style === 'nebula') {
      // Custom sculpted metallic bullion (sharp mirror-gold banding) or astral nebula (deep cosmos + starlight rim-glow) frog!
      const isB = style === 'bullion';
      const metalSkin = (nx, ny, belly) => {
        if (isB) {
          if (belly) return ny > 0.45 ? c[1] : B[1];
          const spec = nx * ls * 0.52 - ny * 0.85;
          if (spec > 0.72) return c[4];
          if (spec > 0.36) return c[3];
          if (spec > -0.05) return c[2];
          if (spec > -0.42) return c[1];
          return c[0];
        } else {
          if (belly) return ny > 0.35 ? B[0] : B[1];
          const r2 = nx * nx + ny * ny;
          const rim = ny < -0.58 || (r2 > 0.76 && (ny < -0.15 || nx * ls > 0.45));
          if (rim && (nx * ls > -0.1 || ny < -0.72)) return rimC;
          if (rim) return c[3];
          return ny < 0.0 ? c[2] : c[1];
        }
      };
      const starAt = (px, py) => !isB && K.hash(Math.floor(px), Math.floor(py), 91) < 0.045;
      const paint = (px, py, nx, ny, belly) => (starAt(px, py) ? c[4] : metalSkin(nx, ny, belly));
      const eyeHi = isB ? hx('#ff5848') : rimC, eyeCore = isB ? hx('#fff4d0') : WHITE;
      if (pose === 'leap') {
        for (let k = 0; k < Math.round(8 * s); k++) { const px = x - f * (3 * s + k), py = y - 2.4 * s + k * 0.35; rect(L, Math.round(px), Math.round(py), 1, Math.max(1, Math.round(1.4 * s)), k > 6 * s ? c[4] : c[2]); }
        K.ell(L, x, y - 3 * s, 5.2 * s, 2.3 * s, (px, py, nx, ny) => paint(px, py, nx, ny, ny > 0.45));
        K.ell(L, x + f * 4.2 * s, y - 3.6 * s, 2.6 * s, 2 * s, (px, py, nx, ny) => paint(px, py, nx, ny, ny > 0.5));
        for (let k = 0; k < Math.round(3 * s); k++) put(L, Math.round(x + f * (3 * s + k)), Math.round(y - 1.4 * s + k * 0.5), c[3]);
        K.ell(L, x + f * 3.8 * s, y - 5.4 * s, 1.3 * s, 1.2 * s, c[3]);
        put(L, Math.round(x + f * 4 * s), Math.round(y - 5.6 * s), eyeCore);
        return;
      }
      rect(L, Math.round(Math.min(x - f * 6 * s, x - f * 1 * s)), Math.round(y - 0.5), Math.round(5 * s), 1, c[2]);
      put(L, Math.round(x - f * 6.4 * s), Math.round(y - 0.5), c[4]);
      K.ell(L, x - f * 0.6 * s, y - 3.4 * s, 5 * s, 3.3 * s, (px, py, nx, ny) => paint(px, py, nx, ny, ny > 0.5 && nx * f > 0.35));
      K.ell(L, x - f * 2.6 * s, y - 2.1 * s, 3.2 * s, 2.2 * s, (px, py, nx, ny) => (nx * nx + ny * ny > 0.62 && (ny < 0 || nx * f > 0.3) ? (isB ? c[0] : c[3]) : paint(px, py, nx, ny, false)));
      K.ell(L, x + f * 3.5 * s, y - 4.1 * s, 3.6 * s, 2.6 * s, (px, py, nx, ny) => paint(px, py, nx, ny, ny > 0.4));
      for (let py = Math.round(y - 2.6 * s); py <= Math.round(y); py++) rect(L, Math.round(x + f * 3.2 * s), py, Math.max(1, Math.round(s)), 1, isB ? c[3] : c[2]);
      put(L, Math.round(x + f * 3.2 * s + f * Math.max(1, Math.round(s))), Math.round(y), c[4]);
      if (sac > 0.05) K.ell(L, x + f * 4 * s, y - 2.2 * s, (0.8 + sac * 1.9) * s, (0.6 + sac * 1.6) * s, (px, py, nx, ny) => (ny < -0.1 ? eyeCore : ny > 0.5 ? B[0] : B[1]));
      for (let k = 0; k < Math.round(4 * s); k++) put(L, Math.round(x + f * (6.4 * s - k)), Math.round(y - 3.6 * s), c[0]);
      const exx = x + f * 3 * s, eyy = y - 6.3 * s;
      K.ell(L, exx, eyy, 2 * s, 1.7 * s, (px, py, nx, ny) => (ny < -0.25 ? c[4] : c[2]));
      if (blink) rect(L, Math.round(exx - s), Math.round(eyy), Math.max(2, Math.round(2 * s)), 1, c[1]);
      else {
        K.ell(L, exx, eyy + 0.3, 1.35 * s, 1.1 * s, (px, py, nx, ny) => (ny < -0.2 ? eyeCore : eyeHi));
        rect(L, Math.round(exx - 0.5 * s), Math.round(eyy + 0.2), Math.max(1, Math.round(1.2 * s)), 1, c[0]);
      }
      return;
    }

    const spot = (px, py) => { const u = Math.floor((px - x) * f / s / 1.6), v = Math.floor((py - y) / s / 1.4); return K.hash(u, v, 77) < (S.spots || 0.1); };
    const skin = (lit, px, py, belly) => {
      if (belly) return lit > 0.3 ? B[1] : B[0];
      if (spot(px, py)) return S.ring && lit > 0.1 ? mix(S.spot, c[1], 0.2) : S.spot;
      return lit > 0.75 ? c[3] : lit > 0.15 ? c[2] : c[1];
    };
    const L3 = (nx, ny) => nx * ls * 0.55 - ny * 0.7 + 0.25;
    if (pose === 'leap') {
      for (let k = 0; k < Math.round(8 * s); k++) { const px = x - f * (3 * s + k), py = y - 2.4 * s + k * 0.35; rect(L, Math.round(px), Math.round(py), 1, Math.max(1, Math.round(1.4 * s)), k > 6 * s ? c[3] : c[1]); }
      K.ell(L, x, y - 3 * s, 5.2 * s, 2.3 * s, (px, py, nx, ny) => skin(L3(nx, ny), px, py, ny > 0.45));
      K.ell(L, x + f * 4.2 * s, y - 3.6 * s, 2.6 * s, 2 * s, (px, py, nx, ny) => skin(L3(nx, ny), px, py, ny > 0.5));
      for (let k = 0; k < Math.round(3 * s); k++) put(L, Math.round(x + f * (3 * s + k)), Math.round(y - 1.4 * s + k * 0.5), c[2]);
      K.ell(L, x + f * 3.8 * s, y - 5.4 * s, 1.3 * s, 1.2 * s, c[2]);
      put(L, Math.round(x + f * 4 * s), Math.round(y - 5.6 * s), hx('#d8b040'));
      return;
    }
    rect(L, Math.round(Math.min(x - f * 6 * s, x - f * 1 * s)), Math.round(y - 0.5), Math.round(5 * s), 1, c[1]);
    put(L, Math.round(x - f * 6.4 * s), Math.round(y - 0.5), c[2]);
    K.ell(L, x - f * 0.6 * s, y - 3.4 * s, 5 * s, 3.3 * s, (px, py, nx, ny) => skin(L3(nx, ny), px, py, ny > 0.5 && nx * f > 0.35));
    K.ell(L, x - f * 2.6 * s, y - 2.1 * s, 3.2 * s, 2.2 * s, (px, py, nx, ny) => (nx * nx + ny * ny > 0.62 && (ny < 0 || nx * f > 0.3) ? c[0] : skin(L3(nx, ny) - 0.1, px, py, false)));
    K.ell(L, x + f * 3.5 * s, y - 4.1 * s, 3.6 * s, 2.6 * s, (px, py, nx, ny) => skin(L3(nx, ny), px, py, ny > 0.4));
    for (let py = Math.round(y - 2.6 * s); py <= Math.round(y); py++) rect(L, Math.round(x + f * 3.2 * s), py, Math.max(1, Math.round(s)), 1, c[2]);
    put(L, Math.round(x + f * 3.2 * s + f * Math.max(1, Math.round(s))), Math.round(y), c[3]);
    if (sac > 0.05) K.ell(L, x + f * 4 * s, y - 2.2 * s, (0.8 + sac * 1.9) * s, (0.6 + sac * 1.6) * s, (px, py, nx, ny) => (nx * ls > 0.1 && ny < -0.1 ? hx('#fff8e0') : ny > 0.5 ? B[0] : B[1]));
    for (let k = 0; k < Math.round(4 * s); k++) put(L, Math.round(x + f * (6.4 * s - k)), Math.round(y - 3.6 * s), c[0]);
    const exx = x + f * 3 * s, eyy = y - 6.3 * s;
    K.ell(L, exx, eyy, 2 * s, 1.7 * s, (px, py, nx, ny) => (ny < -0.3 ? (ls * nx > -0.2 ? rimC : c[3]) : c[2]));
    if (blink) rect(L, Math.round(exx - s), Math.round(eyy), Math.max(2, Math.round(2 * s)), 1, c[1]);
    else {
      K.ell(L, exx, eyy + 0.3, 1.35 * s, 1.1 * s, (px, py, nx, ny) => (ny < -0.2 && nx * ls > 0 ? hx('#f8d870') : hx('#d8a030')));
      rect(L, Math.round(exx - 0.6 * s), Math.round(eyy + 0.2), Math.max(1, Math.round(1.4 * s)), 1, hx('#140c08'));
    }
  }

  add({
    name: 'Frog Pond', countTraits: ["Setting","Visitor","Rare Find"], seed: 0, sizes: [50], fps: 12,
    interactive: 'Tap water to splash & leap frogs; tap a frog to croak & snap; hold & drag to guide a firefly or ripple the pond.',
    recipe: 'Pond frogs lounging on lily pads, mossy logs, wet stepping stones, or beneath hanging willows across golden evenings, misty mornings, purple dusks, moonlit nights and sunshowers. They puff their throats, croak, and leap between pads while dragonflies, fireflies, tadpoles or koi drift by. Tap water to make ripples and jump frogs, tap near a frog to snap its tongue, or drag a glowing bug or pond wake. In homage to the Pond Pocket collection from Drop 02.',
    make(R, U, g) {
      const { n, d } = g;
      const leg = legOf(g, 'Frog Pond', ['24k Bullion Pond', 'Bioluminescent Bog', 'Nebula Lagoon']);
      const seed = R.int(1, 9999);
      const timeK = wpickH(R, g, 'Evening', [['Evening', 22], ['Morning Mist', 22], ['Dusk', 20], ['Moonlight', 20], ['Sunshower', 16]]);
      const skinK = wpickH(R, g, 'Green', [['Green', 24], ['Olive', 20], ['Spotted', 20], ['Lime', 16], ['Mixed', 12], ['Cobalt', 8]]);
      const settingK = wpickH(R, g, 'Mossy Log', [['Mossy Log', 25], ['Stepping Stones', 26], ['Willow Bank', 25], ['Lotus Cove', 24]]);
      const lilyK = wpickH(R, g, 'Pink', [['Pink', 30], ['White', 26], ['Gold', 28], ['None', 16]]);
      const visitK = wpickH(R, g, 'Dragonflies', [['Dragonflies', 26], ['Fireflies', 28], ['Koi Fish', 26], ['Tadpoles', 20]]);
      const C = POND[timeK];

      // Legendary setup via leg.R
      let legCfg = null;
      if (leg) {
        const LR = leg.R;
        if (leg.id === 0) {
          // 24k Bullion Pond (Metal: Solid 24k Gold Bullion)
          const alloyK = wpick(LR, [['24k Sovereign', 4], ['Rose Bullion', 3], ['White-Gold Mint', 3]]);
          const vaultK = wpick(LR, [['Ingot Stack', 4], ['Vault Rays', 3], ['Mint Arches', 3]]);
          const lusterK = wpick(LR, [['Star Glints', 4], ['Liquid Gold', 3], ['Mint Crest', 3]]);
          const alloys = {
            '24k Sovereign': {
              gold: ramp('#361e06 #76460c #c28016 #f2be32 #fff4b8'),
              vault: ramp('#100804 #1e1107 #321d0b'),
              water: ramp('#4a2c0a #341d07 #221205 #160b04'),
              jewel: ramp('#941a28 #e63c48 #ff9898'),
              ink: hx('#120904'),
            },
            'Rose Bullion': {
              gold: ramp('#3e180a #8c401a #dc7e34 #ffbe62 #fff6d4'),
              vault: ramp('#140806 #24100c #3a1c14'),
              water: ramp('#542814 #3a1a0e #261008 #180905'),
              jewel: ramp('#24628c #52b8e8 #c4f2ff'),
              ink: hx('#140806'),
            },
            'White-Gold Mint': {
              gold: ramp('#2a2214 #625230 #aa9456 #e2cf84 #ffffff'),
              vault: ramp('#0d0e16 #1a1b28 #2c2c3c'),
              water: ramp('#3c3624 #282418 #1a1812 #101014'),
              jewel: ramp('#22589c #56a2f2 #d0ecff'),
              ink: hx('#0c0c14'),
            },
          };
          legCfg = { alloyK, vaultK, lusterK, A: alloys[alloyK], rayDir: LR.sign() };
          T(g, 'Edition', 'Legendary · ' + leg.name);
          T(g, 'Alloy', alloyK); T(g, 'Vault', vaultK); T(g, 'Luster', lusterK); T(g, 'Frogs', skinK);
        } else if (leg.id === 1) {
          // Bioluminescent Bog (NO #1afe49!)
          const glowK = wpick(LR, [['Cyan Magenta', 4], ['Aqua Gold', 3], ['Violet Coral', 3]]);
          const floraK = wpick(LR, [['Glow Shrooms', 4], ['Spore Vines', 3], ['Crystal Reeds', 3]]);
          const waterK = wpick(LR, [['Star Mirror', 4], ['Luminous Eddies', 3], ['Spore Drift', 3]]);
          const glows = {
            'Cyan Magenta': { a: ramp('#105a74 #22a8c8 #68e8fa'), b: ramp('#5e1c6e #a83cc4 #ec8cf8'), bg: ramp('#06081a #0a0f2c #10183e #162252') },
            'Aqua Gold': { a: ramp('#125c5a #24a498 #6ce4d0'), b: ramp('#7a4e12 #d89a28 #ffe278'), bg: ramp('#06101c #0a1a2c #10263e #163450') },
            'Violet Coral': { a: ramp('#3e247c #7c4cd4 #c498ff'), b: ramp('#882838 #dc5864 #ffa4a0'), bg: ramp('#0c081c #161030 #221848 #2e2260') },
          };
          legCfg = { glowK, floraK, waterK, G: glows[glowK], ink: hx('#060612') };
          T(g, 'Edition', 'Legendary · ' + leg.name);
          T(g, 'Glow', glowK); T(g, 'Flora', floraK); T(g, 'Water', waterK); T(g, 'Frogs', skinK);
        } else {
          // Nebula Lagoon (Astral/Space: Deep Nebula & Ringed Planet)
          const nebK = wpick(LR, [['Orion Violet', 4], ['Carina Gold', 3], ['Crimson Veil', 3]]);
          const planetK = wpick(LR, [['Saturn Rising', 4], ['Zenith Ring', 3], ['Eclipse Giant', 3]]);
          const lagoonK = wpick(LR, [['Star Mirror', 4], ['Nebula Swirl', 3], ['Comet Drift', 3]]);
          const nebs = {
            'Orion Violet': {
              sky: ramp('#050516 #0b0a28 #161240'),
              cloud: ramp('#3a1468 #8a32b8 #e474e8'),
              star: ramp('#2498d8 #7ce8ff #ecfcff'),
              planet: ramp('#54244a #9e4c68 #dc8c7a #fce0b8'),
              ring: ramp('#7e5298 #cfa4e8 #fff2ff'),
              frog: ramp('#0a0a24 #1a1844 #363074 #8278c8 #e4f8ff'),
              ink: hx('#050414'),
            },
            'Carina Gold': {
              sky: ramp('#040818 #0a1330 #14224c'),
              cloud: ramp('#144278 #288ec4 #72e0f6'),
              star: ramp('#c06e18 #f6bc42 #fff6be'),
              planet: ramp('#1c4460 #3c829a #86c8c8 #fae8b0'),
              ring: ramp('#9e742c #e8c264 #fff8d4'),
              frog: ramp('#081228 #12284c #265080 #6cb0d8 #fff2ba'),
              ink: hx('#040714'),
            },
            'Crimson Veil': {
              sky: ramp('#090514 #160a26 #26123e'),
              cloud: ramp('#5e143a #bc3068 #ff82a8'),
              star: ramp('#7a5cd4 #c6b0ff #f6f2ff'),
              planet: ramp('#441c54 #88448c #d884a4 #ffe0e8'),
              ring: ramp('#8c4c78 #e498be #fff0f8'),
              frog: ramp('#120820 #281444 #522876 #a66cc2 #ffe4f0'),
              ink: hx('#070412'),
            },
          };
          legCfg = {
            nebK, planetK, lagoonK, N: nebs[nebK],
            pSide: LR.sign(), pTilt: LR.range(0.18, 0.34) * LR.sign(),
          };
          T(g, 'Edition', 'Legendary · ' + leg.name);
          T(g, 'Nebula', nebK); T(g, 'Planet', planetK); T(g, 'Lagoon', lagoonK); T(g, 'Frogs', skinK);
        }
      }

      const sinkC = col => mix(col, C.amb, C.sink), sinkR = r => r.map(sinkC);
      const skins = {};
      if (!leg) {
        for (const k in SKINS) skins[k] = { ...SKINS[k], c: sinkR(SKINS[k].c), belly: sinkR(SKINS[k].belly), spot: sinkC(SKINS[k].spot) };
      } else if (leg.id === 0) {
        const A0 = legCfg.A;
        const goldSkin = { c: A0.gold, belly: [A0.gold[2], A0.gold[4]], spot: A0.gold[0], spots: 0 };
        for (const k in SKINS) skins[k] = goldSkin;
      } else if (leg.id === 1) {
        const G1 = legCfg.G;
        const bioA = { c: [legCfg.ink, G1.a[0], G1.a[1], G1.a[2], WHITE], belly: [G1.b[1], G1.b[2]], spot: G1.b[2], spots: 0.22 };
        const bioB = { c: [legCfg.ink, G1.b[0], G1.b[1], G1.b[2], WHITE], belly: [G1.a[1], G1.a[2]], spot: G1.a[2], spots: 0.22 };
        skins.Green = skins.Spotted = bioA; skins.Olive = skins.Lime = skins.Cobalt = bioB;
      } else {
        const N2 = legCfg.N;
        const nebSkin = { c: N2.frog, belly: [N2.cloud[1], N2.star[2]], spot: N2.star[2], spots: 0 };
        for (const k in SKINS) skins[k] = nebSkin;
      }

      const pad = !leg ? sinkR(PAD) : leg.id === 0 ? legCfg.A.gold
        : leg.id === 1 ? [legCfg.ink, legCfg.G.bg[2], legCfg.G.bg[3], legCfg.G.a[1], legCfg.G.a[2]]
          : [legCfg.N.ink, legCfg.N.sky[2], legCfg.N.frog[2], legCfg.N.cloud[2], legCfg.N.star[2]];
      const bark = !leg ? sinkR(BARK) : leg.id === 0 ? [legCfg.A.gold[0], legCfg.A.gold[1], legCfg.A.gold[2], legCfg.A.gold[4]] : leg.id === 1 ? [legCfg.ink, legCfg.G.bg[2], legCfg.G.bg[3], legCfg.G.a[0]] : [legCfg.N.ink, legCfg.N.frog[1], legCfg.N.frog[2], legCfg.N.star[2]];
      const moss = !leg ? sinkR(MOSS) : leg.id === 0 ? [legCfg.A.gold[3], legCfg.A.gold[4]] : leg.id === 1 ? [legCfg.G.a[1], legCfg.G.a[2]] : [legCfg.N.cloud[2], legCfg.N.star[2]];
      const lily = lilyK === 'None' && !leg ? null : !leg ? sinkR(LILY[lilyK]) : leg.id === 0 ? legCfg.A.jewel : leg.id === 1 ? legCfg.G.b : [legCfg.N.cloud[1], legCfg.N.cloud[2], legCfg.N.star[2]];
      const activeInk = !leg ? C.ink : leg.id === 0 ? legCfg.A.ink : leg.id === 1 ? legCfg.ink : legCfg.N.ink;
      const activeRim = !leg ? C.rim : leg.id === 0 ? legCfg.A.gold[4] : leg.id === 1 ? legCfg.G.a[2] : legCfg.N.star[2];

      const hor = R.int(15, 18);
      const lx = n * (g.home ? C.lx : (R.bool() ? C.lx : 1 - C.lx)), lyy = timeK === 'Evening' ? hor - 1 : n * C.ly, lsd = lx < n / 2 ? -1 : 1;
      const bg = new Uint32Array(n * n), g0 = { n, d: bg };
      const stars = [];

      // Static background
      if (!leg) {
        K.bands(g0, 0, hor, C.sky);
        K.glow(g0, lx, lyy, timeK === 'Moonlight' ? 10 : 16, C.light[0], 4, 0.4);
        if (timeK !== 'Dusk') K.ell(g0, lx, lyy, timeK === 'Moonlight' ? 3.4 : 4, timeK === 'Moonlight' ? 3.4 : 4, (x, y) => (y < hor - 1 ? C.light[1] : 0));
        if (timeK === 'Sunshower') {
          // Subtle rainbow arc across the far sky
          const rbx = n - lx * 0.6, rby = hor + 4;
          const rbCols = [hx('#e8847a'), hx('#f0c878'), hx('#8cd498'), hx('#7ab8e8')];
          for (let y = 1; y < hor; y++) for (let x = 0; x < n; x++) {
            const dist = Math.hypot(x - rbx, y - rby);
            if (dist >= 15 && dist < 19) bg[y * n + x] = mix(bg[y * n + x], rbCols[Math.min(3, Math.floor(dist - 15))], 0.36);
          }
        }
        if (timeK === 'Dusk' || timeK === 'Moonlight') for (let k = 0; k < 14; k++) { const x = R.int(0, n - 1), y = R.int(0, hor - 4); if (Math.abs(x - lx) > 5) stars.push({ x, y, ph: R.range(0, TAU) }); }
        const bankTop = new Int16Array(n);
        for (let x = 0; x < n; x++) bankTop[x] = Math.round(hor - 2 - 3 * (0.5 + 0.5 * Math.sin(x * 0.31 + seed)) - 2 * K.hash(x >> 2, 1, seed) - (K.hash(x >> 3, 2, seed) < 0.3 ? 3 : 0));
        for (let x = 0; x < n; x++) for (let y = Math.max(0, bankTop[x]); y < hor; y++) bg[y * n + x] = y === bankTop[x] && (x < n / 2) === (lsd < 0) ? C.bank[1] : C.bank[0];
        for (let y = hor; y < n; y++) {
          const v = (y - hor) / (n - hor), b = Math.min(C.water.length - 1, Math.floor(v * C.water.length));
          for (let x = 0; x < n; x++) bg[y * n + x] = (y - hor) < (hor - bankTop[x]) * 0.7 ? mix(C.bank[0], C.water[b], 0.4) : C.water[b];
        }
        if (timeK === 'Morning Mist') {
          for (let y = hor - 2; y < hor + 5; y++) for (let x = 0; x < n; x++) if (K.hash(x >> 2, y, seed) < 0.6) bg[y * n + x] = mix(bg[y * n + x], hx('#eef4e8'), 0.35 * (1 - Math.abs(y - hor) / 5));
        }
      } else if (leg.id === 0) {
        // LEGENDARY 1: 24k Bullion Pond (Solid 24k Gold Bullion)
        const A0 = legCfg.A, G = A0.gold, V = A0.vault, W = A0.water;
        K.bands(g0, 0, hor, V);
        // Vault spotlight glow
        K.glow(g0, n * (legCfg.rayDir > 0 ? 0.3 : 0.7), 3, 20, G[2], 4, 0.34);
        if (legCfg.vaultK === 'Ingot Stack') {
          // Stacked beveled solid 24k bullion gold bars across the horizon!
          const bars = [[9, 14, 5], [24, 16, 7], [40, 14, 5], [16, 12, 10], [33, 12, 10]];
          for (const [bx, bw, bh] of bars) {
            const x0 = Math.max(1, bx - (bw >> 1)), y0 = Math.max(2, hor - bh);
            for (let y = y0; y < hor; y++) for (let x = x0; x < Math.min(n - 1, x0 + bw); x++) {
              const top = y === y0, left = x === x0, right = x === x0 + bw - 1;
              const diag = ((x - x0) + (y - y0) * 2) / (bw + bh);
              bg[y * n + x] = top ? G[4] : left ? G[3] : right ? G[0] : diag < 0.45 ? G[3] : diag < 0.78 ? G[2] : G[1];
            }
          }
        } else if (legCfg.vaultK === 'Vault Rays') {
          // Dramatic diagonal vault spotlight shafts pouring onto the liquid-gold basin
          for (let y = 0; y < hor; y++) for (let x = 0; x < n; x++) {
            const s = (((x + y * 0.65 * legCfg.rayDir) % 13) + 13) % 13;
            if (s < 4) bg[y * n + x] = mix(bg[y * n + x], s === 1 ? G[4] : G[2], 0.34);
          }
          // Low gilded bullion parapet along horizon
          rect(g0, 0, hor - 3, n, 3, G[1]);
          rect(g0, 0, hor - 3, n, 1, G[4]);
        } else {
          // Mint Arches: precision fluted 24k metallic vault arches
          for (const px of [8, 25, 42]) {
            for (let y = 1; y < hor; y++) {
              rect(g0, px - 2, y, 5, 1, G[1]);
              put(g0, px - 2, y, G[0]); put(g0, px - 1, y, G[3]); put(g0, px, y, G[4]); put(g0, px + 2, y, G[0]);
            }
          }
          rect(g0, 0, 1, n, 2, G[2]); rect(g0, 0, 1, n, 1, G[4]);
        }
        // Rich molten-bronze & 24k mirror-gold pond surface
        K.bands(g0, hor, n, W);
        for (let x = 0; x < n; x++) {
          bg[hor * n + x] = (x & 3) === 0 ? G[4] : G[3];
          bg[(hor + 1) * n + x] = mix(W[0], G[2], 0.55);
        }
      } else if (leg.id === 1) {
        // LEGENDARY 2: Bioluminescent Bog
        const G1 = legCfg.G;
        K.bands(g0, 0, hor, G1.bg);
        K.bands(g0, hor, n, [G1.bg[2], G1.bg[1], G1.bg[0], legCfg.ink]);
        // Glowing far flora & mirror reflection
        for (let k = 0; k < 16; k++) stars.push({ x: R.int(1, n - 2), y: R.int(1, hor - 3), ph: R.range(0, TAU) });
        if (legCfg.floraK === 'Spore Vines') {
          for (const vx of [5, 13, 36, 44]) for (let y = 0; y < hor + 3; y++) {
            put(g0, vx + Math.round(Math.sin(y * 0.5)), y, y % 3 === 0 ? G1.b[2] : G1.a[0]);
          }
        } else if (legCfg.floraK === 'Crystal Reeds') {
          for (const rx of [4, 8, 41, 45]) for (let y = hor - 8; y < hor + 2; y++) put(g0, rx, y, y < hor - 4 ? G1.a[2] : G1.a[1]);
        }
        K.glow(g0, lx, hor - 3, 14, G1.b[1], 4, 0.35);
      } else {
        // LEGENDARY 3: Nebula Lagoon (Astral/Space: Deep Nebula & Ringed Planet)
        const N2 = legCfg.N, CL = N2.cloud, ST = N2.star, PL = N2.planet, RG = N2.ring;
        K.bands(g0, 0, hor, N2.sky);
        // Swirling cosmic nebula clouds baked into sky!
        for (let y = 0; y < hor; y++) for (let x = 0; x < n; x++) {
          const sw = Math.sin(x * 0.16 + y * 0.24 + seed) + Math.cos(x * 0.27 - y * 0.18);
          const ridge = Math.abs((y - hor * 0.5) + (x - n * 0.5) * 0.22 * legCfg.pSide + sw * 2.1);
          if (ridge < 6.8) {
            const k = 1 - ridge / 6.8;
            bg[y * n + x] = mix(bg[y * n + x], k > 0.65 ? CL[2] : k > 0.32 ? CL[1] : CL[0], 0.65 * k);
          }
        }
        // Starfield in cosmos sky
        for (let k = 0; k < 26; k++) stars.push({ x: (K.hash(k, 3, seed + 88) * n) | 0, y: (K.hash(k, 4, seed + 88) * (hor - 1)) | 0, ph: K.hash(k, 5, seed + 88) * TAU, big: k < 4 });
        // Colossal Ringed Gas Giant in sky (back ring arc -> banded planet -> front ring arc!)
        const px2 = Math.round(n * (legCfg.pSide > 0 ? 0.7 : 0.3));
        const py2 = legCfg.planetK === 'Zenith Ring' ? 7 : hor - 4;
        const pr = legCfg.planetK === 'Zenith Ring' ? 5.2 : 7.2;
        const tilt = legCfg.pTilt;
        K.glow(g0, px2, py2, pr * 2.1, CL[1], 4, 0.4);
        const drawRingArc = (front) => {
          for (let k = 0; k < 64; k++) {
            const th = (k / 64) * TAU;
            if (front ? Math.sin(th) < 0 : Math.sin(th) >= 0) continue;
            for (const rr of [1.55, 1.82, 2.08]) {
              const rx0 = Math.cos(th) * pr * rr, ry0 = Math.sin(th) * pr * 0.36 * rr;
              const rx1 = Math.round(px2 + rx0 * Math.cos(tilt) - ry0 * Math.sin(tilt));
              const ry1 = Math.round(py2 + rx0 * Math.sin(tilt) + ry0 * Math.cos(tilt));
              if (rx1 >= 0 && rx1 < n && ry1 >= 0 && ry1 < hor) {
                bg[ry1 * n + rx1] = rr > 1.9 ? RG[2] : rr > 1.7 ? RG[1] : RG[0];
              }
            }
          }
        };
        drawRingArc(false);
        K.ell(g0, px2, py2, pr, pr, (x, y, nx, ny) => {
          if (y >= hor) return 0;
          if (legCfg.planetK === 'Eclipse Giant') {
            const r2 = nx * nx + ny * ny;
            if (r2 > 0.72) return (nx * legCfg.pSide < 0.3 ? ST[2] : CL[2]);
            return N2.sky[0];
          }
          const lit = nx * (-legCfg.pSide) * 0.65 - ny * 0.55;
          const band = Math.floor(((ny + 1) * 3.5 + Math.sin(nx * 2) * 0.25)) & 1;
          if (lit > 0.62) return PL[3];
          if (lit > 0.1) return band ? PL[2] : PL[1];
          return lit > -0.35 ? PL[0] : N2.sky[1];
        });
        drawRingArc(true);
        if (legCfg.planetK === 'Zenith Ring') {
          const mxx = cl(px2 - legCfg.pSide * 13, 4, n - 5);
          K.ell(g0, mxx, 5, 2.0, 2.0, (x, y, nx, ny) => (nx * (-legCfg.pSide) > 0 ? ST[2] : ST[0]));
        }
        // Deep cosmic star-mirror lagoon below horizon reflecting the nebula & ringed planet!
        for (let y = hor; y < n; y++) {
          const v = (y - hor) / (n - hor);
          const sy = Math.max(0, Math.min(hor - 1, Math.round(hor - 1 - (y - hor) * 0.48)));
          for (let x = 0; x < n; x++) {
            const base = v < 0.35 ? N2.sky[2] : v < 0.72 ? N2.sky[1] : N2.sky[0];
            bg[y * n + x] = mix(base, bg[sy * n + x], 0.42 * (1 - v * 0.55));
          }
        }
        for (let x = 0; x < n; x++) bg[hor * n + x] = mix(bg[hor * n + x], mix(CL[2], ST[2], 0.5), 0.35);
      }

      // Perch structure: Mossy Log OR Stepping Stones (or Glowing Mushroom Log for Bio Bog!)
      const logSide = R.sign(), logY = hor + R.int(7, 10), logL = logSide < 0 ? -2 : R.int(26, 32), logR = logSide < 0 ? R.int(18, 24) : n + 2, logH = 4;
      const useStones = !leg && settingK === 'Stepping Stones';
      const Lg = K.layer(n);
      let perchX = Math.round(logSide < 0 ? Math.max(5, logR - 8) : Math.min(n - 6, logL + 8)), perchY = logY - logH;
      if (useStones) {
        const stC = sinkR(ramp('#2a303c #4a5262 #707a8c #9ea8b8'));
        const sx1 = logSide < 0 ? 11 : n - 12, sx2 = logSide < 0 ? 22 : n - 23;
        K.ell(Lg, sx1, logY - 1, 7, 3.2, (x, y, nx, ny) => (ny < -0.2 ? stC[3] : ny > 0.3 ? stC[1] : stC[2]));
        K.ell(Lg, sx2, logY + 2, 4.5, 2.2, (x, y, nx, ny) => (ny < -0.2 ? stC[3] : stC[1]));
        perchX = sx1; perchY = logY - 3;
      } else if (leg && leg.id === 0) {
        // Massive beveled Solid 24k Gold Bullion Ingot Bar perch!
        const G = legCfg.A.gold;
        for (let x = Math.max(0, logL); x < Math.min(n, logR); x++) {
          const end = logSide < 0 ? x === logR - 1 : x === logL;
          const stamp = (x % 5 === 0);
          for (let r = 0; r < logH; r++) {
            const y = logY - logH + 1 + r;
            Lg.d[y * n + x] = r === 0 ? G[4] : end ? G[1] : r === 1 ? (stamp ? G[2] : G[3]) : r === 2 ? G[2] : G[0];
          }
        }
      } else {
        for (let x = Math.max(0, logL); x < Math.min(n, logR); x++) {
          const end = logSide < 0 ? x === logR - 1 : x === logL;
          for (let r = 0; r < logH; r++) {
            const y = logY - logH + 1 + r;
            Lg.d[y * n + x] = end ? (r === 0 ? bark[3] : bark[2]) : r === 0 ? (K.hash(x >> 1, 0, seed) < 0.5 ? moss[1] : moss[0]) : r === 1 ? bark[3] : K.hash(x >> 2, r, seed) < 0.25 ? bark[0] : bark[r === logH - 1 ? 1 : 2];
          }
          if (end && !leg) for (let r = 1; r < logH - 1; r++) Lg.d[(logY - logH + 1 + r) * n + x] = K.hash(r, 9, seed) < 0.5 ? hx('#a07a52') : hx('#c49a68');
        }
        // Glowing mushrooms on the log for Bioluminescent Bog!
        if (leg && leg.id === 1 && legCfg.floraK === 'Glow Shrooms') {
          const mx2 = logSide < 0 ? logR - 4 : logL + 4;
          K.glow(g0, mx2, logY - 6, 8, legCfg.G.b[1], 3, 0.45);
          rect(Lg, mx2, logY - 6, 1, 3, legCfg.G.a[2]);
          K.ell(Lg, mx2, logY - 7, 3, 1.8, (x, y, nx, ny) => (ny < 0 ? legCfg.G.b[2] : legCfg.G.b[1]));
        }
      }
      K.commit(g0, Lg, activeInk);

      // Reeds / Cattails (or hanging Willow vines when settingK === 'Willow Bank')
      const reeds = [], willows = [];
      const rs = -logSide;
      if (!leg && settingK === 'Willow Bank') {
        for (let k = 0; k < 6; k++) willows.push({ x: (k < 3 ? 2 + k * 4 : n - 3 - (k - 3) * 4), len: R.int(11, 20), ph: R.range(0, TAU) });
      } else {
        for (let k = 0; k < R.int(4, 6); k++) reeds.push({ x: rs < 0 ? R.int(0, 7) : R.int(n - 8, n - 1), top: R.int(hor - 4, hor + 12), ph: R.range(0, TAU), cat: R.bool(0.45) });
      }

      // Lily pads
      const scAt = y => 0.55 + (y - hor) / (n - hor) * 0.85;
      const pads = [];
      const near = { x: Math.round(n / 2 + (g.home ? -3 : R.range(-7, 7))), y: n - R.int(6, 8) };
      pads.push(near);
      for (let k = 0; k < 44 && pads.length < (settingK === 'Lotus Cove' ? 7 : 6); k++) {
        const y = R.int(hor + 5, n - 14), x = R.int(4, n - 5), sc = scAt(y), rx = 5.5 * sc + 1;
        if (pads.some(p => Math.abs(p.x - x) < (p.rx || 9) + rx + 1 && Math.abs(p.y - y) < 6)) continue;
        if (near.y - y < 16 && Math.abs(near.x - x) < 9.5 * scAt(near.y) + 3 + rx) continue;
        if (y < logY + 3 && y > logY - 5 && x > logL - 6 && x < logR + 6) continue;
        pads.push({ x, y });
      }
      for (const p of pads) {
        p.sc = scAt(p.y); p.rx = (p === near ? 9.5 : 6.2) * p.sc + 1; p.ry = p.rx * 0.32;
        p.notch = R.range(-0.8, 0.8) + (R.bool() ? 0 : Math.PI);
        p.bloom = Boolean(lily) && p !== near && (settingK === 'Lotus Cove' ? R.bool(0.75) : R.bool(0.45));
        p.dip = -9;
      }

      // Frogs
      const nf = g.home ? 3 : R.int(2, 4), frogs = [];
      const pickSkin = () => skins[skinK === 'Mixed' ? R.pick(['Green', 'Olive', 'Spotted', 'Lime', 'Cobalt']) : skinK];
      frogs.push({ pad: 0, f: R.sign(), skin: pickSkin() });
      frogs.push({ pad: -1, x: perchX, y: perchY, sc: scAt(logY) * 0.95, f: -logSide, skin: pickSkin() });
      for (let k = 2; k < nf && k < pads.length + 1; k++) frogs.push({ pad: k - 1, f: R.sign(), skin: pickSkin() });
      frogs.forEach((fr, k) => { fr.cp = R.range(5, 9); fr.co = R.range(0, 9); fr.bo = R.range(0, 7); fr.jump = null; fr.tongue = null; fr.croak = -9; fr.k = k; });

      const rf = !leg ? rareOf(g, 'Frog Pond', 'Golden Crown', 'Pond Duck') : { tier: 0, label: 'None', R: null };
      if (!leg) {
        T(g, 'Edition', 'Standard');
        T(g, 'Frogs', skinK); T(g, 'Light', timeK); T(g, 'Setting', settingK); T(g, 'Lilies', lilyK); T(g, 'Visitor', visitK);
        T(g, 'Rare Find', rf.label);
      }
      const rfDuckDir = rf.tier === 2 ? (rf.R.bool() ? 1 : -1) : 1;
      const rfDuckPh = rf.tier === 2 ? rf.R.range(0, TAU) : 0;

      const posOf = fr => (fr.pad >= 0 ? { x: pads[fr.pad].x + (fr.pad === 0 ? -fr.f * 1 : 0), y: pads[fr.pad].y + 0.5, sc: pads[fr.pad].sc * (fr.pad === 0 ? 1.15 : 1) } : { x: fr.x, y: fr.y, sc: fr.sc });
      const ripples = [], splashes = [];
      const free = () => pads.map((p, i) => i).filter(i => !frogs.some(fr => fr.pad === i || (fr.jump && fr.jump.to === i)));
      const jump = (fr, to, t) => { const a = posOf(fr); fr.jump = { from: a, to, t0: t, f: to === fr.pad ? -fr.f : pads[to].x >= a.x ? 1 : -1 }; };

      // Wildlife visitors: dragonflies, fireflies, koi fish, tadpoles
      const flies = Array.from({ length: (!leg && (visitK === 'Dragonflies' || timeK === 'Evening')) || (leg && leg.id === 2) ? 2 : 0 }, () => ({ x: R.range(8, n - 8), y: R.range(hor + 2, hor + 14), ph: R.range(0, 20), c: R.pick([ramp('#2a8aa8 #6ad0e0'), ramp('#2a6a9a #5aa8e8'), ramp('#a83a2a #f07a4a')]) }));
      const bugs = Array.from({ length: leg && leg.id === 1 ? 10 : (!leg && (visitK === 'Fireflies' || timeK === 'Dusk' || timeK === 'Moonlight')) ? 8 : 2 }, () => ({ x: R.range(3, n - 3), y: R.range(hor - 5, n - 10), ax: R.range(3, 8), ay: R.range(1.5, 4), sp: R.range(0.18, 0.42), ph: R.range(0, TAU), bp: R.range(2.2, 4), bo: R.range(0, 4) }));
      const hasKoi = (!leg && visitK === 'Koi Fish') || (leg && leg.id === 0);
      const hasTads = !leg && visitK === 'Tadpoles';
      const rainDrops = !leg && timeK === 'Sunshower' ? Array.from({ length: 16 }, (_, i) => ({ x: K.hash(i, 1, seed) * n, y: K.hash(i, 2, seed) * n, sp: 18 + K.hash(i, 3, seed) * 10 })) : [];
      const FLY = leg && leg.id === 0 ? [legCfg.A.gold[2], legCfg.A.gold[3], legCfg.A.gold[4]] : leg && leg.id === 1 ? legCfg.G.b : leg && leg.id === 2 ? legCfg.N.star : ramp('#c8e050 #f4ff9a #fffff0');
      const Lf = K.layer(n), padInk = mix(activeInk, pad[0], 0.4);
      const frogStyle = leg && leg.id === 0 ? 'bullion' : leg && leg.id === 2 ? 'nebula' : 'std';

      // Precompute lily pads into compact cell lists
      for (const p of pads) {
        const py = p.y, x0 = Math.floor(p.x - p.rx - 2), y0 = Math.floor(py - p.ry - 4), x1 = Math.ceil(p.x + p.rx + 2), y1 = Math.ceil(py + p.ry + 2);
        K.ell(Lf, p.x, py, p.rx, p.ry, (x, y, nx, ny) => {
          const a = Math.atan2(ny, nx), da = Math.abs(((a - p.notch) % TAU + TAU * 1.5) % TAU - Math.PI);
          if (da < 0.28 && nx * nx + ny * ny > 0.02) return 0;
          const r2 = nx * nx + ny * ny;
          if (leg && leg.id === 0) {
            // Heavy mirror-polished 24k bullion gold pad with sharp radial specular sheen & beveled rim
            if (r2 > 0.72) return ny < 0 ? pad[4] : pad[1];
            const sheen = nx * legCfg.rayDir - ny * 0.5;
            if (sheen > 0.48) return pad[4];
            if (sheen > 0.08) return pad[3];
            if (sheen > -0.35) return pad[2];
            return pad[1];
          }
          if (leg && leg.id === 2) {
            // Astral mirror cosmos pad with glowing starlight rim & nebula veins
            if (r2 > 0.7) return ny < 0.15 ? pad[4] : pad[3];
            const vein = Math.abs(((a * 7 / Math.PI) % 2 + 2) % 2 - 1) < 0.16 && r2 > 0.14;
            return vein ? pad[3] : pad[1];
          }
          if (ny < 0 && r2 > 0.62) return nx * lsd > -0.3 ? mix(pad[4], activeRim, 0.28) : pad[3];
          if (ny > 0 && r2 > 0.6) return pad[1];
          const vein = Math.abs(((a * 7 / Math.PI) % 2 + 2) % 2 - 1) < 0.18 && r2 > 0.12;
          return vein ? (leg && leg.id === 1 ? pad[4] : pad[3]) : pad[2];
        });
        const tmp = { n, d: new Uint32Array(n * n) };
        commitBox(tmp, Lf, padInk, x0, y0, x1, y1);
        if (p.bloom && lily) {
          const fx = Math.round(p.x + p.rx * 0.35), fy = Math.round(py - 1);
          for (const [dx, dy, k] of [[-2, 0, 0], [2, 0, 0], [-1, -1, 1], [1, -1, 1], [0, -2, 2], [-1, 0, 1], [1, 0, 1], [0, -1, 2]]) put(tmp, fx + dx, fy + dy, lily[k]);
          put(tmp, fx, fy, hx('#f2c84a'));
        }
        p.cells = [];
        for (let y = Math.max(0, y0); y <= Math.min(n - 1, y1); y++) for (let x = Math.max(0, x0); x <= Math.min(n - 1, x1); x++) if (tmp.d[y * n + x]) p.cells.push(x, y, tmp.d[y * n + x]);
      }

      let nextAuto = 4 + R.range(0, 2), autoK = 0;
      const frogCache = new Map();

      return (t) => {
        const down = g.input.down && g.input.inside;
        const ix = g.input.x * n, iy = g.input.y * n;
        const dragWater = down && iy >= hor + 2;
        const dragBug = down && iy < hor + 2;

        // Taps: water splash + jump frog OR tap near frog to puff croak & snap pink tongue!
        for (const tp of g.input.taps()) {
          const tx = tp.x * n, ty = tp.y * n;
          if (ty >= hor) {
            ripples.push({ x: tx, y: ty, t0: t, r: 0.8, grow: 9, life: 2.0 }, { x: tx, y: ty, t0: t + 0.25, r: 0.6, grow: 7, life: 1.8 });
            splashes.push({ x: tx, y: ty, t0: t });
            if (splashes.length > 6) splashes.shift();
          }
          // Check if user tapped close to a sitting frog -> croak + tongue snap!
          let nearFr = null, nd = 1e9;
          for (const fr of frogs) {
            if (fr.jump) continue;
            const p = posOf(fr), dd = Math.hypot(p.x - tx, p.y - 3 - ty);
            if (dd < nd) { nd = dd; nearFr = fr; }
          }
          if (nearFr && (nd < 10 || ty < hor)) {
            nearFr.f = tx >= posOf(nearFr).x ? 1 : -1;
            nearFr.croak = t;
            nearFr.tongue = { t0: t, tx: cl(tx, 2, n - 3), ty: cl(ty, 2, n - 3) };
          }
          // Also jump a frog to the nearest free pad if tapped in water!
          const fp = free();
          if (fp.length && ty >= hor) {
            let to = fp[0]; for (const i of fp) if (Math.hypot(pads[i].x - tx, (pads[i].y - ty) * 1.5) < Math.hypot(pads[to].x - tx, (pads[to].y - ty) * 1.5)) to = i;
            let jumper = null;
            for (const fr of frogs) { if (fr.jump) continue; const p = posOf(fr); if (!jumper || Math.hypot(p.x - tx, p.y - ty) < Math.hypot(posOf(jumper).x - tx, posOf(jumper).y - ty)) jumper = fr; }
            if (jumper) jump(jumper, jumper.pad === 0 ? 0 : to, t);
          }
        }
        // Dragging in water leaves continuous ripple trail & bobs nearby pads
        if (dragWater && ((t * 12) | 0) % 2 === 0) {
          ripples.push({ x: ix, y: iy, t0: t, r: 1, grow: 6.5, life: 1.4 });
          if (ripples.length > 18) ripples.shift();
          for (const p of pads) if (Math.hypot(p.x - ix, p.y - iy) < p.rx + 4) p.dip = t;
        }
        // Dragging a lure bug makes nearest frog turn & snap its tongue when close!
        if (dragBug) {
          for (const fr of frogs) {
            if (fr.jump) continue;
            const p = posOf(fr);
            fr.f = ix >= p.x ? 1 : -1;
            if (Math.hypot(p.x - ix, p.y - 4 - iy) < 15 && (!fr.tongue || t - fr.tongue.t0 > 0.65)) {
              fr.tongue = { t0: t, tx: ix, ty: iy };
            }
          }
        }

        if (t >= nextAuto) {
          const fp = free(), sitters = frogs.filter(fr => !fr.jump && fr.pad !== 0);
          if (fp.length && sitters.length) {
            const fr = sitters[Math.floor(K.hash(autoK, 1, seed) * sitters.length)], p0 = posOf(fr);
            let to = fp[0];
            for (const i of fp) if (Math.abs(pads[i].x - p0.x) + Math.abs(pads[i].y - p0.y) * 2 < Math.abs(pads[to].x - p0.x) + Math.abs(pads[to].y - p0.y) * 2 && i !== 0) to = i;
            if (to !== 0 || fp.length === 1) jump(fr, to, t);
          }
          autoK++; nextAuto = t + 5.5 + K.hash(autoK, 2, seed) * 3;
        }

        d.set(bg);

        // Twinkling stars
        for (const s of stars) {
          const v = 0.5 + 0.5 * Math.sin(t * 1.4 + s.ph);
          const sc = leg && leg.id === 1 ? legCfg.G.a[2] : leg && leg.id === 2 ? legCfg.N.star[2] : hx('#e8eeff');
          const i = s.y * n + s.x; d[i] = mix(d[i], sc, 0.35 + 0.55 * v);
          if (leg && leg.id === 2 && s.big && v > 0.62) {
            put(g, s.x - 1, s.y, legCfg.N.star[1]); put(g, s.x + 1, s.y, legCfg.N.star[1]);
            put(g, s.x, s.y - 1, legCfg.N.star[1]); put(g, s.x, s.y + 1, legCfg.N.star[1]);
          }
          // Reflected star twinkle on Nebula Lagoon water
          if (leg && leg.id === 2 && s.y < hor - 2) {
            const ry = hor + Math.round((hor - s.y) * 1.4);
            if (ry < n) d[ry * n + s.x] = mix(d[ry * n + s.x], sc, 0.35 * v);
          }
        }

        // Animated water surface (standard shimmer / 24k liquid bullion / bio glowing mirror / nebula cosmic lagoon)
        if (!leg) {
          for (let y = hor; y < n; y++) {
            const v = (y - hor) / (n - hor), w = 1 + v * 4;
            const rw = w * (0.6 + 0.4 * Math.sin(y * 1.3 + t * 1.6)), rc = Math.round(lx + Math.sin(y * 0.7 + t * 0.9) * 0.8);
            if (Math.sin(y * 2.3 - t * 2) > -0.5) for (let x = Math.round(rc - rw); x <= Math.round(rc + rw); x++) if (x >= 0 && x < n) d[y * n + x] = mix(d[y * n + x], C.light[timeK === 'Dusk' ? 0 : 1], (timeK === 'Dusk' ? 0.25 : 0.48) * (1 - v * 0.5));
            if (y % 2 === 0) for (let k = 0; k < 2; k++) { const h = K.hash(y, k, seed), x0 = Math.round(((h * 89 + t * (0.7 + v) * (k ? 1 : -1)) % (n + 8) + n + 8) % (n + 8)) - 4, len = 2 + Math.round(v * 4); for (let q = 0; q < len; q++) { const x = x0 + q; if (x >= 0 && x < n) d[y * n + x] = mix(d[y * n + x], C.sky[C.sky.length - 1], 0.26); } }
          }
        } else if (leg.id === 0) {
          // 24k Bullion Pond: shimmering molten-gold mirror specular ribbons!
          const G = legCfg.A.gold;
          for (let y = hor + 2; y < n - 1; y += 2) {
            const v = (y - hor) / (n - hor);
            const x0 = Math.round(((K.hash(y, 1, seed) * n + t * (1.8 + v * 1.8) * (y & 2 ? 1 : -1)) % n + n) % n);
            const len = 3 + Math.round(v * 4);
            for (let q = 0; q < len; q++) {
              const xx = x0 + q;
              if (xx >= 0 && xx < n) d[y * n + xx] = mix(d[y * n + xx], q === (len >> 1) ? G[4] : G[3], 0.62);
            }
          }
        } else if (leg.id === 1) {
          // Bioluminescent drifting glowing eddies
          for (let k = 0; k < 6; k++) {
            const ex = Math.round(((K.hash(k, 1, seed) * n + t * (k & 1 ? 2.2 : -1.8)) % n + n) % n);
            const ey = hor + 3 + Math.round(K.hash(k, 2, seed) * (n - hor - 6));
            d[ey * n + ex] = mix(d[ey * n + ex], k & 1 ? legCfg.G.a[2] : legCfg.G.b[2], 0.65);
          }
        } else {
          // Nebula Lagoon: drifting cosmic stardust currents + optional streaking comet!
          const N2 = legCfg.N;
          for (let k = 0; k < 8; k++) {
            const ex = Math.round(((K.hash(k, 2, seed) * n + t * (k & 1 ? 1.8 : -1.4)) % n + n) % n);
            const ey = hor + 3 + Math.round(K.hash(k, 3, seed) * (n - hor - 6));
            d[ey * n + ex] = mix(d[ey * n + ex], k & 1 ? N2.star[2] : N2.cloud[2], 0.68);
          }
          if (legCfg.lagoonK === 'Comet Drift' || legCfg.lagoonK === 'Nebula Swirl') {
            const cu = (t * 0.28) % 1;
            if (cu < 0.42) {
              const cv = cu / 0.42, dir = -legCfg.pSide;
              const cx2 = Math.round((dir > 0 ? 4 : n - 5) + dir * cv * 40), cy2 = Math.round(2 + cv * (hor - 5));
              for (let k = 0; k < 6; k++) {
                const px3 = cx2 - dir * k, py3 = cy2 - Math.round(k * 0.35);
                if (px3 >= 0 && px3 < n && py3 >= 0 && py3 < hor) put(g, px3, py3, k === 0 ? WHITE : k < 3 ? N2.star[2] : N2.cloud[2]);
              }
            }
          }
        }

        // Swimming Koi Fish (or 24k Gold Koi in Bullion Pond!) or Tadpoles beneath pads
        if (hasKoi) {
          const ang = t * 0.55, kx = n * 0.5 + Math.cos(ang) * 14, ky = hor + 12 + Math.sin(ang * 1.5) * 7;
          const dx = -Math.sin(ang), kc = leg && leg.id === 0 ? legCfg.A.gold[3] : hx('#e85c2c');
          const kxx = Math.round(kx), kyy = Math.round(ky), dir = dx >= 0 ? 1 : -1;
          rect(g, kxx - dir, kyy, 3, 2, kc);
          put(g, kxx + dir, kyy, WHITE);
          put(g, kxx - dir * 3, kyy + ((((t * 8) | 0) & 1) ? 0 : 1), mix(kc, WHITE, 0.5));
        }
        if (hasTads) {
          for (let k = 0; k < 4; k++) {
            const tx = Math.round(((K.hash(k, 5, seed) * n + t * (4 + k)) % n + n) % n);
            const ty = hor + 5 + Math.round(K.hash(k, 6, seed) * (n - hor - 9) + Math.sin(t * 5 + k) * 1.2);
            put(g, tx, ty, activeInk); put(g, tx - 1, ty, activeInk); put(g, tx - 2, ty + ((((t * 10 + k) | 0) & 1) ? 1 : 0), C.bank[1]);
          }
        }

        // Ripple rings & splash droplets
        for (let i = ripples.length - 1; i >= 0; i--) {
          const r0 = ripples[i], u = (t - r0.t0) / r0.life; if (u >= 1) { ripples.splice(i, 1); continue; } if (u < 0) continue;
          const rx = r0.r + u * r0.grow;
          ring(g, r0.x, r0.y, rx, rx * 0.3, activeRim, 0.58 * (1 - u), hor);
        }
        for (let i = splashes.length - 1; i >= 0; i--) {
          const sp = splashes[i], u = (t - sp.t0) / 0.55;
          if (u >= 1 || u < 0) { if (u >= 1) splashes.splice(i, 1); continue; }
          for (let k = -2; k <= 2; k++) {
            const sx2 = Math.round(sp.x + k * (1 + u * 2.5)), sy2 = Math.round(sp.y - Math.sin(u * Math.PI) * (5 - Math.abs(k)));
            put(g, sx2, sy2, mix(activeRim, WHITE, 0.5));
          }
        }
        if (((t + 1.3) % 7.7) < 1 / 12 + 1e-6) ripples.push({ x: 6 + K.hash((t / 7.7) | 0, 3, seed) * (n - 12), y: hor + 4 + K.hash((t / 7.7) | 0, 4, seed) * (n - hor - 8), t0: t, r: 0.5, grow: 5, life: 2.5 });

        // Back-to-front draw list: pads and frogs
        const items = [];
        pads.forEach(p => items.push({ y: p.y - 0.1, pad: p }));
        for (const fr of frogs) {
          let p = posOf(fr), pose = 'sit', f = fr.f, yy = p.y;
          if (fr.jump) {
            const J = fr.jump, v = (t - J.t0) / 0.9, b = posOf({ pad: J.to, f: J.f });
            if (v >= 1) {
              fr.pad = J.to; fr.f = J.f; fr.jump = null; p = posOf(fr); yy = p.y; pads[J.to].dip = t;
              ripples.push({ x: b.x, y: pads[J.to].y + 1, t0: t, r: pads[J.to].rx * 0.8, grow: 7, life: 2.2 });
            } else if (v < 0.12) { pose = 'sit'; yy = J.from.y + 1; f = J.f; }
            else {
              const w = (v - 0.12) / 0.88;
              p = { x: J.from.x + (b.x - J.from.x) * w, y: 0, sc: J.from.sc + (b.sc - J.from.sc) * w };
              yy = J.from.y + (b.y - J.from.y) * w - Math.sin(w * Math.PI) * (6 + Math.abs(b.x - J.from.x) * 0.25);
              pose = w > 0.85 ? 'sit' : 'leap'; f = J.f;
              if (w < 0.1 && fr.pad >= 0) pads[fr.pad].dip = t;
            }
          }
          const cu = ((t + fr.co) % fr.cp);
          const tapCroak = t - fr.croak >= 0 && t - fr.croak < 1.1 ? Math.sin(((t - fr.croak) / 1.1) * Math.PI) : 0;
          const sac = pose === 'sit' ? Math.max(tapCroak, cu < 1.5 ? Math.max(0, Math.sin(cu / 0.5 * Math.PI)) : 0) : 0;
          const blink = ((t + fr.bo) % 6.3) < 0.15;
          items.push({ y: fr.jump ? 99 : yy + (fr.pad === -1 ? 0.2 : 0.05), frog: fr, x: p.x, yy, sc: p.sc, pose, f, sac, blink });
        }
        items.sort((a, b) => a.y - b.y);

        for (const it of items) {
          if (it.pad) {
            const p = it.pad, dip = t - p.dip < 0.5 ? 1 : 0, cs = p.cells;
            for (let k = 0; k < cs.length; k += 3) put(g, cs[k], cs[k + 1] + dip, cs[k + 2]);
          } else {
            const fr = it.frog;
            const bx0 = it.x - 14 * it.sc, by0 = it.yy - 10 * it.sc, bx1 = it.x + 14 * it.sc, by1 = it.yy + 3;
            if (fr.jump) {
              drawFrog(Lf, it.x, it.yy, it.sc, it.f, fr.skin, it.sac, it.pose, lsd, activeRim, it.blink, frogStyle);
              commitBox(g, Lf, activeInk, bx0, by0, bx1, by1);
            } else {
              const sq = Math.round(it.sac * 4) / 4;
              const key = fr.k + ',' + Math.round(it.x * 2) + ',' + Math.round(it.yy * 2) + ',' + it.f + ',' + sq + ',' + (it.blink ? 1 : 0);
              let cs = frogCache.get(key);
              if (!cs) {
                drawFrog(Lf, it.x, it.yy, it.sc, it.f, fr.skin, sq, 'sit', lsd, activeRim, it.blink, frogStyle);
                const tmp = { n, d: new Uint32Array(n * n) }; commitBox(tmp, Lf, activeInk, bx0, by0, bx1, by1);
                cs = [];
                for (let y = Math.max(0, Math.floor(by0)); y <= Math.min(n - 1, Math.ceil(by1)); y++)
                  for (let x = Math.max(0, Math.floor(bx0)); x <= Math.min(n - 1, Math.ceil(bx1)); x++)
                    if (tmp.d[y * n + x]) cs.push(x, y, tmp.d[y * n + x]);
                if (frogCache.size > 400) frogCache.clear();
                frogCache.set(key, cs);
              }
              for (let k = 0; k < cs.length; k += 3) d[cs[k + 1] * n + cs[k]] = cs[k + 2];
            }
            // Bioluminescent croak halo / Nebula starlight croak halo
            if (leg && leg.id === 1 && it.sac > 0.25) K.glow(g, it.x + it.f * 4 * it.sc, it.yy - 2 * it.sc, 5, legCfg.G.b[1], 2, 0.35 * it.sac);
            if (leg && leg.id === 2 && it.sac > 0.25) K.glow(g, it.x + it.f * 4 * it.sc, it.yy - 2 * it.sc, 5, legCfg.N.star[1], 2, 0.42 * it.sac);
            // Snappy tongue flick toward tapped/dragged bug!
            if (fr.tongue) {
              const tu = (t - fr.tongue.t0) / 0.36;
              if (tu >= 1 || tu < 0) { if (tu >= 1) fr.tongue = null; }
              else {
                const ext = Math.sin(tu * Math.PI);
                const mx0 = it.x + it.f * 5 * it.sc, my0 = it.yy - 3.6 * it.sc;
                const tx2 = mx0 + (fr.tongue.tx - mx0) * ext, ty2 = my0 + (fr.tongue.ty - my0) * ext;
                const tCol = leg && leg.id === 0 ? legCfg.A.jewel[1] : leg && leg.id === 1 ? legCfg.G.b[2] : leg && leg.id === 2 ? legCfg.N.star[2] : hx('#f27292');
                line(g, mx0, my0, tx2, ty2, tCol);
                put(g, Math.round(tx2), Math.round(ty2), leg ? WHITE : hx('#ffc0d2'));
              }
            }
            if (fr.jump && it.pose === 'leap') { const ry2 = Math.round(Math.max(it.yy, pads[fr.jump.to].y) + 2); for (let q = -3; q <= 3; q++) put(g, Math.round(it.x) + q, ry2, mix(activeInk, activeRim, 0.15)); }
            if (it.sac > 0.6 && ((t * 6) | 0) % 3 === 0) ripples.push({ x: it.x, y: it.yy + 1, t0: t, r: it.sc * 4, grow: 3, life: 1 });
          }
        }

        // 24k Bullion Pond: razor-sharp animated 4-point star glints on bullion bar, pads & frogs!
        if (leg && leg.id === 0) {
          const G = legCfg.A.gold;
          const glintPts = [
            [perchX, perchY - 4],
            [Math.round(near.x + near.rx * 0.55), Math.round(near.y - 1)],
            [Math.round(near.x - 1), Math.round(near.y - 6)],
            [logSide < 0 ? Math.min(n - 3, logR - 2) : Math.max(2, logL + 2), logY - logH + 1],
            [legCfg.rayDir > 0 ? 14 : 36, Math.max(3, hor - 6)],
          ];
          for (let k = 0; k < glintPts.length; k++) {
            const v = Math.sin(t * 2.6 + k * 1.45);
            if (v > 0.25) {
              const gx = glintPts[k][0], gy = glintPts[k][1], r = v > 0.72 ? 2 : 1;
              put(g, gx, gy, WHITE);
              for (let q = 1; q <= r; q++) {
                const c = q === 1 ? G[4] : G[3];
                put(g, gx - q, gy, c); put(g, gx + q, gy, c); put(g, gx, gy - q, c); put(g, gx, gy + q, c);
              }
            }
          }
        }

        // Foreground reeds/cattails or swaying Willow tendrils
        for (const r of reeds) {
          const sw = Math.sin(t * 0.9 + r.ph);
          const rc1 = leg && leg.id === 0 ? legCfg.A.gold[2] : leg && leg.id === 1 ? legCfg.G.a[1] : leg && leg.id === 2 ? legCfg.N.cloud[1] : mix(C.ink, C.bank[1], 0.6);
          const rc2 = leg && leg.id === 0 ? legCfg.A.gold[4] : leg && leg.id === 1 ? legCfg.G.a[2] : leg && leg.id === 2 ? legCfg.N.star[2] : mix(rc1, activeRim, 0.3);
          for (let y = r.top; y < n; y++) { const k = (y - r.top) / (n - r.top), x = Math.round(r.x + sw * (1 - k) * 1.5); put(g, x, y, y === r.top ? rc2 : rc1); }
          if (r.cat && !leg) { const x = Math.round(r.x + sw * 1.4); rect(g, x, r.top + 2, 2, 4, sinkC(hx('#6a4228'))); put(g, x + (lsd > 0 ? 1 : 0), r.top + 2, sinkC(hx('#9a6a3e'))); }
        }
        for (const w of willows) {
          const sw = Math.sin(t * 1.1 + w.ph);
          for (let y = 0; y < w.len; y++) {
            const x = Math.round(w.x + sw * (y / w.len) * 2.2);
            put(g, x, y, y % 3 === 0 ? pad[3] : pad[1]);
            if (y % 4 === 2) put(g, x + (w.x < n / 2 ? 1 : -1), y, pad[2]);
          }
        }

        // Sunshower falling rain & raindrop ripples
        for (const rd of rainDrops) {
          const rx = Math.round(((rd.x - t * rd.sp * 0.35) % n + n) % n), ry = Math.round(((rd.y + t * rd.sp) % n + n) % n);
          put(g, rx, ry, hx('#d8eef8')); put(g, rx + 1, ry - 1, mix(hx('#d8eef8'), C.sky[2], 0.5));
        }

        // Dragonflies (or Astral Starlight Dragonflies in Nebula Lagoon!)
        for (const df of flies) {
          const ph = (t + df.ph) % 3.5, seg = Math.floor((t + df.ph) / 3.5), hov = ph < 2.4;
          const ax = 8 + K.hash(seg, 1, seed) * (n - 16), ay = hor - 4 + K.hash(seg, 2, seed) * 16, bx = 8 + K.hash(seg + 1, 1, seed) * (n - 16), by2 = hor - 4 + K.hash(seg + 1, 2, seed) * 16;
          const v = hov ? 0 : ease((ph - 2.4) / 1.1), x = Math.round(ax + (bx - ax) * v + (hov ? Math.sin(t * 3) * 0.6 : 0)), y = Math.round(ay + (by2 - ay) * v + (hov ? Math.sin(t * 5) * 0.6 : 0)), f = bx >= ax ? 1 : -1;
          const b0 = leg && leg.id === 2 ? legCfg.N.cloud[2] : df.c[0], b1 = leg && leg.id === 2 ? legCfg.N.star[2] : df.c[1];
          for (let q = 0; q < 5; q++) put(g, x - f * q, y, q === 0 ? b1 : b0);
          const up = ((t * 16) | 0) & 1, wc = leg && leg.id === 2 ? WHITE : mix(hx('#e8f2ff'), activeRim, 0.3);
          put(g, x - f, y - 1, wc); put(g, x - f * 2, y - 1, wc); if (up) { put(g, x - f, y - 2, wc); put(g, x - f * 2, y - 2, wc); } else { put(g, x - f, y + 1, wc); put(g, x - f * 2, y + 1, wc); }
        }

        // Fireflies / Bioluminescent spores
        for (const b of bugs) {
          const x = b.x + Math.sin(t * b.sp + b.ph) * b.ax, y = b.y + Math.sin(t * b.sp * 1.7 + b.ph * 2) * b.ay, on = ((t + b.bo) % b.bp) / b.bp;
          if (on > 0.45) continue;
          const k = Math.sin(on / 0.45 * Math.PI);
          K.glow(g, x, y, 3.2, FLY[0], 3, 0.45 * k);
          const xx = Math.round(x), yy = Math.round(y);
          put(g, xx, yy, mix(FLY[1], FLY[2], k)); if (k > 0.5) { put(g, xx + 1, yy, FLY[1]); put(g, xx, yy - 1, FLY[0]); }
          const ry = Math.round(y + (n - y) * 0.15 + 3); if (ry > hor && ry < n && y > hor - 8) put(g, xx, ry, mix(d[ry * n + xx] || 0, FLY[0], 0.5 * k));
        }

        // Dragged glowing lure bug in air
        if (dragBug) {
          const lx2 = Math.round(ix), ly2 = Math.round(iy);
          K.glow(g, lx2, ly2, 4.5, FLY[1], 3, 0.55);
          put(g, lx2, ly2, WHITE); put(g, lx2 - 1, ly2, FLY[1]); put(g, lx2 + 1, ly2 - 1, FLY[2]);
        }
        // Rare Find Tier 1: gleaming Golden Crown perched jauntily on the hero frog!
        if (!leg && rf.tier === 1 && frogs.length) {
          const f0 = frogs[0];
          if (!f0.jump) {
            const p0 = posOf(f0);
            const bob = Math.round(Math.sin(t * 1.4 + (f0.pad >= 0 ? pads[f0.pad].ph : 0)) * 0.4);
            const cx0 = Math.round(p0.x + f0.f * 3 * p0.sc), cy0 = Math.round(p0.y - 8.5 * p0.sc) + bob;
            const g0 = hx('#a66e10'), g1 = hx('#f2c030'), g2 = hx('#fff292'), rub = hx('#e43a44');
            if (cx0 >= 3 && cx0 < n - 3 && cy0 >= 3) {
              rect(g, cx0 - 2, cy0, 5, 1, g0);
              rect(g, cx0 - 2, cy0 - 1, 5, 1, g1);
              put(g, cx0, cy0 - 1, rub); // ruby jewel
              put(g, cx0 - 2, cy0 - 2, g2); put(g, cx0, cy0 - 2, g2); put(g, cx0 + 2, cy0 - 2, g2);
              if (((t * 5) | 0) % 3 === 0) put(g, cx0, cy0 - 3, WHITE);
            }
          }
        }
        // Rare Find Tier 2: Secret Pond Duck paddling calmly across the far pond surface!
        if (!leg && rf.tier === 2) {
          const span = n + 14;
          const dx = Math.round((((t * 2.4 * rfDuckDir + rfDuckPh * 8) % span) + span) % span) - 7;
          const dy = Math.round(hor + 3 + Math.sin(t * 2.1 + rfDuckPh) * 0.5), f = rfDuckDir;
          const dBr = hx('#7a583c'), dCr = hx('#c8b69c'), dHd = hx('#246a4a'), dBk = hx('#f2b632');
          if (dx >= -3 && dx < n + 3) {
            // Soft water wake behind duck
            put(g, dx - 3 * f, dy + 1, activeRim); put(g, dx - 5 * f, dy + 1, mix(C.water[2], activeRim, 0.5));
            // Duck body + wing + green mallard head + white neck ring + yellow bill
            for (let q = -2; q <= 2; q++) put(g, dx + q, dy, q === 0 ? dBr : dCr);
            for (let q = -2; q <= 1; q++) put(g, dx + q * f, dy - 1, dBr);
            put(g, dx + 2 * f, dy - 1, WHITE); // white neck ring
            put(g, dx + 2 * f, dy - 2, dHd); put(g, dx + 1 * f, dy - 2, dHd);
            put(g, dx + 2 * f, dy - 3, dHd);
            put(g, dx + 3 * f, dy - 2, dBk); // golden bill
          }
        }
      };
    },
  });
})();

// Daily issue: from collections-replacements/lab/public/js/p65-out-and-about.js (server/tools/import-daily-issue.mjs), its counted pieces only
// Lab family · Out and About: people out in the weather, seen close as chunky pixel art. A rainy square full of bright
// umbrellas, a sledging hill at the end of the day, a skating pond under string lights. Each scene has one light and
// everything in it is lit by that.
(function () {
  'use strict';
  const Math = window.Math;
  const P = window.Proto, U = P.U, X = U.X, K = U.K4;
  const add = def => P.addPixel(Object.assign({ set: 4, fam: 'Out and About' }, def));
  const T = (g, k, v) => (g.trait ? g.trait(k, v) : v);
  const { mixPk: mix, shade, put, line, rect } = X;
  const hx = K.hx, TAU = Math.PI * 2, WHITE = 0xffffffff;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const pal = a => a.map(hx);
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
  const wchoose = (R, g, home, opts) => { const v = wpick(R, opts); return g.home ? home : v; };

  // a vertical gradient through a ramp, dithered only between neighbouring steps
  function grad(L, y0, y1, ramp) {
    const { n, d } = L, k = ramp.length - 1;
    for (let y = Math.max(0, y0); y < Math.min(n, y1); y++) {
      const v = (y - y0 + 0.5) / Math.max(1, y1 - y0) * (k + 1) - 0.5, b = Math.floor(v), f = v - b;
      for (let x = 0; x < n; x++) d[y * n + x] = ramp[clamp(f > 0.7 && (f - 0.7) / 0.3 > X.dith4(x, y) ? b + 1 : b, 0, k)];
    }
  }
  // a stepped halo baked once (cells and weights), then laid on each frame at any strength
  function halo(n, cx, cy, r, steps = 4, sy = 1) {
    const idx = [], w = [];
    for (let y = Math.max(0, Math.floor(cy - r * sy)); y <= Math.min(n - 1, Math.ceil(cy + r * sy)); y++) for (let x = Math.max(0, Math.floor(cx - r)); x <= Math.min(n - 1, Math.ceil(cx + r)); x++) {
      const v = 1 - Math.hypot(x + 0.5 - cx, (y + 0.5 - cy) / sy) / r;
      if (v > 0) { idx.push(y * n + x); w.push(Math.ceil(v * steps) / steps); }
    }
    return { idx: Int32Array.from(idx), w: Float32Array.from(w) };
  }
  // light adds: brighten a colour by a share of the light's colour (no muddy blend toward it)
  const addL = (c, l, a) => X.rgb(Math.min(255, (c & 255) + (l & 255) * a), Math.min(255, (c >> 8 & 255) + (l >> 8 & 255) * a), Math.min(255, (c >> 16 & 255) + (l >> 16 & 255) * a));
  function shine(g, H, col, a) { const { d } = g, { idx, w } = H; for (let k = 0; k < idx.length; k++) d[idx[k]] = mix(d[idx[k]], col, w[k] * a); }
  function addShine(g, H, col, a) { const { d } = g, { idx, w } = H; for (let k = 0; k < idx.length; k++) d[idx[k]] = addL(d[idx[k]], col, w[k] * a); }
  // a sprite from rows with a 1-cell 'o' outline added round it (so it can be blitted with its ink in one go)
  function sprO(rows) {
    const h = rows.length + 2, w = Math.max(...rows.map(r => r.length)) + 2, g = Array.from({ length: h }, () => new Array(w).fill('.'));
    rows.forEach((r, y) => { for (let x = 0; x < r.length; x++) if (r[x] !== '.' && r[x] !== ' ') g[y + 1][x + 1] = r[x]; });
    const solid = (x, y) => x >= 0 && y >= 0 && x < w && y < h && g[y][x] !== '.' && g[y][x] !== 'o';
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (g[y][x] === '.' && (solid(x - 1, y) || solid(x + 1, y) || solid(x, y - 1) || solid(x, y + 1))) g[y][x] = 'o';
    return K.spr(g.map(r => r.join('')));
  }
  function ring(g, cx, cy, r, col, a, sy = 1, mask = null) {
    const { n, d } = g;
    const x0 = Math.max(0, Math.floor(cx - r - 1)), x1 = Math.min(n - 1, Math.ceil(cx + r + 1));
    const y0 = Math.max(0, Math.floor(cy - r * sy - 1)), y1 = Math.min(n - 1, Math.ceil(cy + r * sy + 1));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * n + x;
      if (mask && !mask[i]) continue;
      const e = Math.hypot(x + 0.5 - cx, (y + 0.5 - cy) / sy);
      if (Math.abs(e - r) < 0.55) d[i] = mix(d[i], col, a);
    }
  }

  // ================================================================ 1. Rainbow Umbrellas
  // umbrella cloth ramps, dark to lit: [shade, base, lit, highlight]
  const CLOTH = {
    red: ['#701830', '#bc2838', '#ec5042', '#ff9070'],
    orange: ['#7e3018', '#d0601c', '#f8922c', '#ffc46c'],
    yellow: ['#a07818', '#d0a01e', '#f6cc36', '#fff08c'],
    green: ['#1c6a40', '#26904c', '#54c458', '#a8ea7c'],
    blue: ['#1a3478', '#285ec4', '#4890ee', '#8ec6ff'],
    violet: ['#3a2070', '#6838b0', '#9660da', '#c89cf2'],
    pink: ['#701c58', '#c03486', '#ee64a6', '#ffa8cc'],
    teal: ['#125460', '#1a9294', '#38c8bc', '#96f0da'],
    cream: ['#7c7e96', '#bcbcc8', '#e4e2dc', '#fffaf0'],
    navy: ['#181a30', '#2a2e4a', '#424a6c', '#68709a'],
    terracotta: ['#662620', '#a84432', '#d86e4e', '#f4a882'],
    sage: ['#2e4c3a', '#4e7858', '#78a67c', '#b4d6ae'],
    ochre: ['#7a541a', '#b88228', '#e2b046', '#f8dc86'],
    plum: ['#441c4c', '#74327c', '#a258a8', '#d694d8'],
    vermilion: ['#7a1a22', '#c8302c', '#f4583c', '#ff9c74'],
    jade: ['#16584c', '#228a74', '#42be9c', '#92ead0'],
  };
  const RAINBOW = ['red', 'orange', 'yellow', 'green', 'blue', 'violet'];
  const CROWDS = {
    Rainbow: ['red', 'yellow', 'blue', 'green', 'orange', 'violet', 'pink', 'teal'],
    Primary: ['red', 'yellow', 'blue', 'red', 'yellow', 'blue', 'cream', 'navy'],
    Candy: ['pink', 'teal', 'yellow', 'violet', 'pink', 'cream', 'teal', 'orange'],
    Botanical: ['terracotta', 'sage', 'ochre', 'teal', 'plum', 'cream', 'orange', 'jade'],
    'Paper Lantern': ['vermilion', 'ochre', 'jade', 'plum', 'cream', 'vermilion', 'teal', 'yellow'],
  };
  const RAIN_LIGHTS = {
    Sunshower: { ground: pal(['#2c2a34', '#403a4a', '#56505c', '#6e6670', '#8a8084']), pud: pal(['#4a5a80', '#8aa2c4', '#c8d4dc', '#fbe8b8']), rain: hx('#fff0cc'), amb: hx('#403a52'), key: hx('#ffe6a8'), lit: 1, ang: -2.6, sh: 0.55, paint: hx('#e0d8c8') },
    'Grey Day': { ground: pal(['#262c3c', '#343c4e', '#444e62', '#566274', '#6c788a']), pud: pal(['#3a4860', '#62748e', '#90a2b8', '#b4c2d2']), rain: hx('#c4d0de'), amb: hx('#343c4e'), key: hx('#f0f4f8'), lit: 0.9, ang: -2.3, sh: 0.42, paint: hx('#c8ccd2') },
    Evening: { ground: pal(['#14182c', '#1e243e', '#2c3252', '#3e4466', '#565c80']), pud: pal(['#1a2240', '#2a3860', '#485c88', '#f2b05c']), rain: hx('#a4b4d8'), amb: hx('#1c223c'), key: hx('#ffc468'), lit: 0.72, ang: -Math.PI / 2, sh: 0.42, paint: hx('#9aa0bc'), warm: true },
    'Cherry Mist': { ground: pal(['#3c3242', '#524456', '#6c5a6c', '#887484', '#a894a0']), pud: pal(['#584c6c', '#8e7da0', '#c8b4ca', '#ffe2e8']), rain: hx('#ffdce4'), amb: hx('#58445c'), key: hx('#ffe4d8'), lit: 0.95, ang: -2.4, sh: 0.44, paint: hx('#ebd8dc'), petals: true },
    'Golden Storm': { ground: pal(['#1c2234', '#283048', '#38425e', '#4c5874', '#66708a']), pud: pal(['#263454', '#486086', '#94a2b8', '#ffd278']), rain: hx('#ffe29c'), amb: hx('#242c44'), key: hx('#ffbe52'), lit: 0.85, ang: -2.75, sh: 0.58, paint: hx('#d8cca8'), shafts: true },
  };
  const RU_LEG_COMET = {
    'Ion Cyan': {
      sky: pal(['#05081c', '#09102e', '#0f1b44', '#182a5e']),
      neb: hx('#1e3878'), ion: pal(['#104c78', '#1c96d4', '#38e6ff', '#ccfaff']),
      gold: pal(['#7a4012', '#d07e1c', '#ffc23c', '#fff4b0']),
      rim: hx('#54ecff'), core: hx('#f4feff'),
      canopies: [['#0f386a', '#1c78b8', '#3cd4ff', '#c6fbff'], ['#6c3814', '#c4741c', '#ffbc38', '#fff2aa'], ['#262068', '#4c42b4', '#8680f8', '#d6d4ff'], ['#0e4c58', '#188e96', '#3ee4d8', '#b8fff6']],
    },
    'Solar Flare': {
      sky: pal(['#0b071c', '#140c2e', '#211446', '#331e62']),
      neb: hx('#4e2268'), ion: pal(['#721852', '#c82c86', '#ff5cc0', '#ffd0f0']),
      gold: pal(['#7e3a10', '#d87618', '#ffba34', '#fff2a4']),
      rim: hx('#ffc444'), core: hx('#fff8e6'),
      canopies: [['#783610', '#d27018', '#ffb632', '#fff0a0'], ['#6e164e', '#c42c82', '#ff60be', '#ffcef0'], ['#361868', '#6830ba', '#aa68ff', '#e4ccff'], ['#7c2028', '#d03c3c', '#ff745c', '#ffc6b4']],
    },
    Supernova: {
      sky: pal(['#040c1a', '#08182e', '#0e2846', '#163b62']),
      neb: hx('#1c4e6c'), ion: pal(['#0c5658', '#18a49c', '#3af2dc', '#c6fff6']),
      gold: pal(['#42247c', '#7c48d4', '#be84ff', '#f0dcff']),
      rim: hx('#ffd85c'), core: hx('#f2fffe'),
      canopies: [['#0c5256', '#169a94', '#38edd8', '#c0fff4'], ['#3e2078', '#7442ce', '#b67cff', '#ecd8ff'], ['#7a4812', '#cf841e', '#ffca42', '#fff4ae'], ['#123c74', '#2272c4', '#4cb4ff', '#c4eaff']],
    },
  };
  const RU_LEG_HEX = {
    'Ion Teal': {
      deck: pal(['#070d1a', '#0d172a', '#162640', '#233a5c']),
      seam: pal(['#0b4c58', '#149a9e', '#28f0dc', '#c6fff8']),
      acc: hx('#ffa42c'), hot: hx('#e8ffff'),
      plates: [['#0c3e4c', '#147a84', '#28d8cc', '#aefcf4'], ['#14284a', '#244e84', '#468ce0', '#a8d4ff'], ['#6e3e12', '#c4741c', '#ffa834', '#ffea9c'], ['#182034', '#283652', '#42587e', '#88a8cc']],
    },
    'Hyper Amber': {
      deck: pal(['#0e0a14', '#181222', '#261d34', '#382c4a']),
      seam: pal(['#743610', '#c86814', '#ffaa22', '#fff0a4']),
      acc: hx('#36e4ff'), hot: hx('#fff8dc'),
      plates: [['#723610', '#c46616', '#ffa624', '#ffec9c'], ['#104462', '#1c84b4', '#3ad8ff', '#c0f6ff'], ['#5e2038', '#a83458', '#f06488', '#ffb6ca'], ['#201a2c', '#342c44', '#524868', '#988eb4']],
    },
    'Plasma Violet': {
      deck: pal(['#09081a', '#12102c', '#1e1a44', '#2f2862']),
      seam: pal(['#521878', '#9630d4', '#d462ff', '#f8ccff']),
      acc: hx('#36ecff'), hot: hx('#f8ecff'),
      plates: [['#4e1674', '#902cd0', '#d05eff', '#f6c8ff'], ['#0e486c', '#1c8ac0', '#3ce4ff', '#c4f8ff'], ['#6c184c', '#be2c82', '#ff60be', '#ffc8ea'], ['#1c1836', '#2e2854', '#48407e', '#8e84c8']],
    },
  };
  const RU_LEG_BIO = {
    'Abyssal Cyan': { bg: pal(['#080c1c', '#0e162e', '#162242', '#203056']), vein: hx('#24d8e8'), glow: hx('#6cf0ff'), rim: hx('#9a64ff'), cols: [['#124c78', '#1e84b8', '#38c8ec', '#a2f4ff'], ['#361c74', '#6238c0', '#9668f4', '#d4b4ff'], ['#125a64', '#1a9a9c', '#3ad6c8', '#9ef8ea'], ['#5c1c6c', '#a234b0', '#dc64e4', '#ffb2ff']] },
    'Coral Bloom': { bg: pal(['#140a1e', '#201030', '#301846', '#42225c']), vein: hx('#ff54a8'), glow: hx('#ffa464'), rim: hx('#ff6ec0'), cols: [['#78184c', '#c62c7a', '#f65ca4', '#ffb0d6'], ['#863414', '#d46224', '#fc9844', '#ffd88e'], ['#4c1a70', '#8434b4', '#bc64e8', '#e6b2ff'], ['#802234', '#ce3a4c', '#fa6c72', '#ffb4b0']] },
    'Aurora Reef': { bg: pal(['#0a1220', '#122034', '#1c304a', '#284262']), vein: hx('#36d8b4'), glow: hx('#ffd068'), rim: hx('#62c8ff'), cols: [['#145c54', '#209c88', '#42d8b8', '#a4f8e0'], ['#7c5012', '#c88820', '#f6be42', '#ffea98'], ['#1e387c', '#3266c8', '#5aa0f8', '#b0dcff'], ['#522078', '#8a3ec0', '#bc6ef2', '#e4b8ff']] },
  };

  add({
    name: 'Rainbow Umbrellas', countTraits: ["Weather","Canopy Trim","Rare Find"], seed: 0, sizes: [50], fps: 12,
    interactive: 'Tap an umbrella to spin it and fling rain, tap the ground for puddle ripples, or hold and drag to swirl a gust of wind.',
    recipe: 'A rainy square seen from straight above: bright umbrellas drifting over wet cobbles, a zebra crossing, a circular courtyard, a canal bridge or flagstones, with puddles, leaves, paper boats or ducklings. Tap umbrellas to twirl them, tap the ground for ripples, or drag to swirl the wind.',
    make(R, U, g) {
      const { n, d } = g, s = n / 50, seed = R.int(1, 999);
      const leg = legOf(g, 'Rainbow Umbrellas', ['Comet Canopy', 'Nano-Hex Aegis', 'Bioluminescent']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');

      // Shared umbrella geometry cache
      const box = new Uint32Array(32 * 32), inside = new Uint8Array(32 * 32), tone = new Int8Array(12);
      const EDGE8 = new Float32Array(65), EDGE12 = new Float32Array(65);
      const SEG8 = TAU / 8, AP8 = Math.cos(Math.PI / 8), SEG12 = TAU / 12, AP12 = Math.cos(Math.PI / 12);
      for (let q = 0; q <= 64; q++) {
        const f = q / 64;
        EDGE8[q] = AP8 / Math.cos((f - 0.5) * SEG8) * (1 - 0.08 * Math.sin(Math.PI * f));
        EDGE12[q] = AP12 / Math.cos((f - 0.5) * SEG12) * (1 - 0.04 * Math.sin(Math.PI * f));
      }
      const prepUm = (u, lx, ly) => {
        const B = Math.ceil(u.r) + 2, W = B * 2;
        u.B = B; u.W = W; u.dist = new Float32Array(W * W); u.ang = new Float32Array(W * W); u.lit = new Uint8Array(W * W);
        const inJ = [], shX = [], shY = [], hX = [], hY = [], hA = [];
        for (let yy = 0; yy < W; yy++) for (let xx = 0; xx < W; xx++) {
          const dx = xx - B + 0.5, dy = yy - B + 0.5, j = yy * W + xx, dd = Math.hypot(dx, dy);
          u.dist[j] = dd; u.ang[j] = (Math.atan2(dy, dx) + TAU) % TAU; u.lit[j] = dx * lx + dy * ly > 0 ? 1 : 0;
          if (dd <= u.r + 0.5) inJ.push(j);
          if (dd < u.r) { shX.push(xx); shY.push(yy); }
          if (dd < u.r + 3.2 && dd > u.r - 1.2) { hX.push(xx); hY.push(yy); hA.push(0.24 * (1 - Math.abs(dd - u.r) / 3.2)); }
        }
        u.inJ = Int16Array.from(inJ); u.shX = Int8Array.from(shX); u.shY = Int8Array.from(shY);
        u.hX = Int8Array.from(hX); u.hY = Int8Array.from(hY); u.hA = Float32Array.from(hA);
      };

      // ======================== LEGENDARY MODES ========================
      if (leg) {
        const LR = leg.R, lseed = LR.int(1, 999);
        const bg = K.layer(n);
        const ripples = [], wind = { x: n / 2, y: n / 2, t: -9, active: false };
        let tapCount = 0;

        if (leg.id === 0) {
          // ---- LEGENDARY 1: COMET CANOPY (Astral/Space · Comet Tail Passage) ----
          for (let q = 0; q < 7; q++) LR();
          const cometK = LR.pick(Object.keys(RU_LEG_COMET));
          const passK = LR.pick(['Twin Comets', 'Ringed Horizon', 'Constellation Rift']);
          const canK = LR.pick(['Starlight Dome', 'Solar Sail', 'Eclipse Halo']);
          T(g, 'Comet', cometK); T(g, 'Passage', passK); T(g, 'Canopy', canK);
          const CP = RU_LEG_COMET[cometK], SKY = CP.sky, ION = CP.ion, GLD = CP.gold, inkC = SKY[0], cans = CP.canopies.map(pal);
          // Deep starfield & diagonal cosmic nebula passage baked once
          const diagDir = LR.bool() ? 1 : -1;
          for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
            const dx = (diagDir > 0 ? x : n - 1 - x) - y * 0.92;
            const nebW = Math.exp(-(((dx - 4 + Math.sin(y * 0.14 + lseed) * 4.5) / 10) ** 2));
            const edge = Math.hypot(x - n * 0.5, y - n * 0.5) / (n * 0.72);
            let c = SKY[clamp(Math.floor((1 - edge * 0.7) * 2.3 + nebW * 1.3), 0, 3)];
            if (nebW > 0.25) c = mix(c, CP.neb, nebW * 0.52);
            if (nebW > 0.62 && K.hash(x, y, lseed + 3) < 0.22) c = mix(c, ION[1], 0.34);
            bg.d[y * n + x] = c;
          }
          // Persistent luminous cyan/gold comet passage stream
          const cometArc = (u, off = 0) => {
            const ax = diagDir > 0 ? u * (n + 14) - 7 : n + 6 - u * (n + 14);
            const ay = u * (n + 10) - 5 + Math.sin(u * Math.PI) * -9 + off;
            return [ax, ay];
          };
          for (let q = 0; q < 96; q++) {
            const u = q / 95, [ax, ay] = cometArc(u, 0);
            for (let oy = -2; oy <= 2; oy++) for (let ox = -2; ox <= 2; ox++) {
              const px = Math.round(ax + ox), py = Math.round(ay + oy);
              if (px >= 0 && px < n && py >= 0 && py < n) {
                const dd = Math.hypot(ox, oy);
                if (dd < 2.4) bg.d[py * n + px] = addL(bg.d[py * n + px], oy < 0 ? ION[2] : GLD[2], (1 - dd / 2.5) * 0.22);
              }
            }
          }
          // Passage-specific cosmic features
          if (passK === 'Ringed Horizon') {
            const px = diagDir > 0 ? n * 0.80 : n * 0.20, py = n * 0.22, pr = 9.5;
            for (let a = Math.PI; a < TAU; a += 0.04) {
              const rx = Math.cos(a) * 16.5, ry = Math.sin(a) * 4.2;
              const x = px + rx * 0.86 - ry * 0.5, y = py + rx * 0.5 + ry * 0.86;
              put(bg, x, y, GLD[1]);
            }
            K.ell(bg, px, py, pr, pr, (x, y, nx, ny) => {
              const lit = (-nx * diagDir * 0.72 - ny * 0.65);
              return lit > 0.52 ? GLD[3] : lit > 0.2 ? GLD[2] : lit > -0.15 ? ION[1] : lit > -0.45 ? SKY[2] : SKY[0];
            });
            for (let a = 0; a < Math.PI; a += 0.03) {
              const rx = Math.cos(a) * 16.5, ry = Math.sin(a) * 4.2;
              const x = px + rx * 0.86 - ry * 0.5, y = py + rx * 0.5 + ry * 0.86;
              put(bg, x, y, a > 0.6 && a < 2.5 ? GLD[3] : GLD[2]);
              put(bg, x, y + 1, ION[2]);
            }
          } else if (passK === 'Constellation Rift') {
            const nodes = [[8, 10], [18, 6], [28, 13], [40, 8], [10, 38], [22, 43], [35, 36], [43, 42]];
            for (let k = 0; k < nodes.length - 1; k++) if (k !== 3) line(bg, nodes[k][0], nodes[k][1], nodes[k + 1][0], nodes[k + 1][1], mix(ION[1], SKY[2], 0.45));
            for (const [nx, ny] of nodes) { put(bg, nx, ny, CP.core); put(bg, nx - 1, ny, ION[2]); put(bg, nx + 1, ny, ION[2]); put(bg, nx, ny - 1, GLD[2]); put(bg, nx, ny + 1, GLD[2]); }
          }
          // Layered starfield with sparse twinkling stars
          const twStars = [];
          for (let k = 0; k < 56; k++) {
            const sx = Math.floor(K.hash(k, 1, lseed) * n), sy = Math.floor(K.hash(k, 2, lseed) * n);
            const br = K.hash(k, 3, lseed);
            const sc = br > 0.72 ? GLD[3] : br > 0.36 ? ION[3] : mix(ION[2], SKY[3], 0.5);
            bg.d[sy * n + sx] = mix(bg.d[sy * n + sx], sc, br > 0.6 ? 0.9 : 0.55);
            if (k < 22) twStars.push({ x: sx, y: sy, ph: K.hash(k, 4, lseed) * TAU, c: k % 3 === 0 ? GLD[3] : ION[3], cross: k < 5 });
          }

          // Astral umbrellas evenly distributed across lanes so they never clump over the comet
          const lx = -0.72 * diagDir, ly = -0.68, count = 6, ums = [], span = n + 20 * s;
          for (let k = 0; k < count; k++) {
            const r = LR.range(6.2, 7.5) * s, vertical = (k % 3 === 1), dir = (k & 1) ? 1 : -1;
            const lane = vertical ? n * (0.20 + 0.60 * (k % 2)) : n * (0.14 + 0.24 * Math.floor(k * 0.75));
            const u0 = ((k / count + LR.range(0.02, 0.10)) % 1) * span;
            const u = { r, vertical, v: LR.range(2.0, 3.0) * s * dir, lane: clamp(lane + LR.range(-2, 2), 8, n - 8), ph: LR() * TAU, u0, ramp: cans[k % cans.length], ramp2: cans[(k + 1) % cans.length], spin: [], drops: [] };
            prepUm(u, lx, ly); ums.push(u);
          }
          const at = (u, t) => { const a = ((u.u0 + u.v * t) % span + span) % span - 10 * s; return u.vertical ? [u.lane + Math.sin(t * 2.6 + u.ph) * 0.5, a] : [a, u.lane + Math.sin(t * 2.6 + u.ph) * 0.5]; };
          const stardust = Array.from({ length: 24 }, (_, k) => ({ x0: LR() * n, y0: LR() * n, v: LR.range(5, 11), ph: LR() * TAU, c: k & 1 ? GLD[3] : ION[3] }));
          const drawComet = (uHead, off, primary) => {
            // Sweeping dual incandescent tail (cyan ion ray + warm gold dust fan)
            for (let q = 1; q <= 38; q++) {
              const frac = 1 - q / 39;
              const u = uHead - q * 0.021;
              const [tx, ty] = cometArc(u, off);
              const ix = Math.round(tx), iy = Math.round(ty);
              const cIon = frac > 0.65 ? ION[3] : frac > 0.3 ? ION[2] : ION[1];
              const cGld = frac > 0.6 ? GLD[3] : frac > 0.28 ? GLD[2] : GLD[1];
              if (ix >= 0 && ix < n && iy >= 0 && iy < n) d[iy * n + ix] = addL(d[iy * n + ix], primary ? cIon : cGld, frac * 0.98);
              const spread = 0.7 + (1 - frac) * 2.8;
              const px1 = Math.round(tx), py1 = Math.round(ty - spread * 0.55);
              const px2 = Math.round(tx), py2 = Math.round(ty + spread * 0.8);
              if (px1 >= 0 && px1 < n && py1 >= 0 && py1 < n) d[py1 * n + px1] = addL(d[py1 * n + px1], primary ? cIon : ION[2], frac * 0.78);
              if (px2 >= 0 && px2 < n && py2 >= 0 && py2 < n) d[py2 * n + px2] = addL(d[py2 * n + px2], primary ? cGld : GLD[2], frac * 0.85);
              if (q % 3 === 0) {
                const sx = Math.round(tx + Math.sin(q * 2.1 + lseed) * spread), sy = Math.round(ty + Math.cos(q * 1.7 + lseed) * spread);
                if (sx >= 0 && sx < n && sy >= 0 && sy < n) d[sy * n + sx] = addL(d[sy * n + sx], (q & 1) ? GLD[3] : ION[3], frac * 0.82);
              }
            }
            const [hx0, hy0] = cometArc(uHead, off);
            const cx0 = Math.round(hx0), cy0 = Math.round(hy0);
            for (let oy = -3; oy <= 3; oy++) for (let ox = -3; ox <= 3; ox++) {
              const px = cx0 + ox, py = cy0 + oy;
              if (px < 0 || px >= n || py < 0 || py >= n) continue;
              const dd = Math.hypot(ox, oy);
              if (dd < 1.2) d[py * n + px] = WHITE;
              else if (dd < 2.3) d[py * n + px] = addL(d[py * n + px], primary ? ION[3] : GLD[3], 0.95);
              else if (dd < 3.5) d[py * n + px] = addL(d[py * n + px], primary ? GLD[2] : ION[2], 0.55);
            }
            for (const [ox, oy] of [[-4, 0], [4, 0], [0, -4], [0, 4], [-3, 0], [3, 0], [0, -3], [0, 3]]) {
              const px = cx0 + ox, py = cy0 + oy;
              if (px >= 0 && px < n && py >= 0 && py < n) d[py * n + px] = addL(d[py * n + px], primary ? ION[3] : GLD[3], Math.abs(ox + oy) === 3 ? 0.9 : 0.5);
            }
          };

          return (t) => {
            for (const tp of g.input.taps()) {
              tapCount++; const tx = tp.x * n, ty = tp.y * n;
              let best = null, bd = 1e9;
              for (const u of ums) { const [ux, uy] = at(u, t), dd = Math.hypot(tx - ux, ty - uy) - u.r; if (dd < bd) { bd = dd; best = u; } }
              if (best && bd < 4.5 * s) {
                best.spin.push(t); if (best.spin.length > 4) best.spin.shift();
                const [ux, uy] = at(best, t);
                for (let q = 0; q < 14; q++) best.drops.push({ a: q / 14 * TAU, t0: t, x: ux, y: uy, c: q & 1 ? ION[3] : GLD[3] });
                if (best.drops.length > 56) best.drops.splice(0, best.drops.length - 56);
              }
              ripples.push({ x: tx, y: ty, t0: t, c: (tapCount & 1) ? ION[3] : GLD[3] });
              if (ripples.length > 8) ripples.shift();
            }
            if (g.input.down && g.input.inside) { wind.x = g.input.x * n; wind.y = g.input.y * n; wind.t = t; wind.active = true; } else wind.active = false;
            const wPow = clamp(1 - (t - wind.t) * 1.1, 0, 1);

            d.set(bg.d);
            // Twinkling beacon stars
            for (const S of twStars) {
              const p = 0.5 + 0.5 * Math.sin(t * 3.2 + S.ph);
              if (p > 0.35) {
                d[S.y * n + S.x] = addL(d[S.y * n + S.x], WHITE, (p - 0.35) * 0.9);
                if (S.cross && p > 0.62) {
                  for (const [ox, oy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
                    const px = S.x + ox, py = S.y + oy;
                    if (px >= 0 && px < n && py >= 0 && py < n) d[py * n + px] = addL(d[py * n + px], S.c, (p - 0.62) * 1.2);
                  }
                }
              }
            }
            // Hero comet sweeping cleanly across the main starfield!
            const uHero = 0.16 + ((0.52 + t * 0.14) % 0.78);
            drawComet(uHero, 0, true);
            if (passK === 'Twin Comets') drawComet(0.14 + ((uHero + 0.42) % 0.78), 13, false);

            for (let k = ripples.length - 1; k >= 0; k--) {
              const rp = ripples[k], age = t - rp.t0; if (age > 1.2) { ripples.splice(k, 1); continue; }
              ring(g, rp.x, rp.y, 1.4 + age * 14, rp.c, 0.9 * (1 - age / 1.2));
              ring(g, rp.x, rp.y, 0.7 + age * 8.5, GLD[3], 0.6 * (1 - age / 1.2));
            }
            const pos = ums.map(u => {
              let [x, y] = at(u, t), sp = 0;
              for (const t0 of u.spin) if (t > t0) sp += 2.6 * TAU * (1 - Math.exp(-(t - t0) * 1.6));
              if (wPow > 0) { const dx = x - wind.x, dy = y - wind.y, dd = Math.hypot(dx, dy); if (dd < 19) { sp += wPow * (19 - dd) * 0.16; x += dx / (dd + 2) * wPow * 2.4; y += dy / (dd + 2) * wPow * 2.4; } }
              const head = u.vertical ? (u.v > 0 ? Math.PI / 2 : -Math.PI / 2) : (u.v > 0 ? 0 : Math.PI);
              return { u, x, y, rot: head + 0.2 * Math.sin(t * 0.8 + u.ph) + sp * (u.v > 0 ? 1 : -1) };
            });
            // Luminous comet-light corona beneath each astral umbrella
            for (const p of pos) {
              const u = p.u, X0 = Math.round(p.x) - u.B, Y0 = Math.round(p.y) - u.B, hx0 = u.hX, hy0 = u.hY, ha0 = u.hA;
              for (let k = 0; k < hx0.length; k++) { const x = X0 + hx0[k], y = Y0 + hy0[k]; if (x >= 0 && x < n && y >= 0 && y < n) d[y * n + x] = addL(d[y * n + x], canK === 'Eclipse Halo' ? GLD[2] : u.ramp[2], ha0[k] * 1.15); }
            }
            // Iconic Astral Umbrellas (Starlight Dome / Solar Sail / Eclipse Halo)
            for (const p of pos) {
              const u = p.u, r = u.r, B = u.B, W = u.W, X0 = Math.round(p.x) - B, Y0 = Math.round(p.y) - B, DI = u.dist, AN = u.ang, inJ = u.inJ;
              inside.fill(0, 0, W * W);
              const rot = ((p.rot % TAU) + TAU) % TAU;
              for (let gi = 0; gi < 8; gi++) { const th = rot + (gi + 0.5) * SEG8, l = (Math.cos(th) * lx + Math.sin(th) * ly) * 0.85 + 0.15; tone[gi] = l > 0.55 ? 3 : l > 0.1 ? 2 : l > -0.35 ? 1 : 0; }
              for (let q = 0; q < inJ.length; q++) {
                const j = inJ[q], dist = DI[j];
                let a = AN[j] - rot; if (a < 0) a += TAU;
                const v = a / SEG8, gi = v | 0, f = v - gi, e = r * EDGE8[(f * 64) | 0];
                if (dist > e) continue;
                inside[j] = 1;
                const isRib = dist > 1.8 && (f < 1 - f ? f : 1 - f) * dist < 0.13;
                const isRim = dist > e - 1.15;
                if (canK === 'Eclipse Halo') {
                  box[j] = dist < 1.3 ? WHITE : isRim ? (u.lit[j] ? WHITE : GLD[3]) : isRib ? ION[2] : dist > e - 2.3 ? u.ramp[1] : SKY[0];
                } else if (canK === 'Solar Sail') {
                  const ramp = (gi & 1) ? GLD : ION;
                  box[j] = dist < 1.4 ? WHITE : isRib ? WHITE : isRim ? ramp[3] : ramp[tone[gi]];
                } else {
                  const starDot = !isRib && dist > 2.4 && dist < e - 1.5 && ((gi * 13 + Math.round(dist * 3)) % 11 === 0);
                  box[j] = dist < 1.4 ? WHITE : isRib ? GLD[3] : isRim ? (u.lit[j] ? CP.core : u.ramp[3]) : starDot ? WHITE : u.ramp[tone[gi]];
                }
              }
              for (let yy = 0; yy < W; yy++) { const y = Y0 + yy; if (y < 0 || y >= n) continue; for (let xx = 0; xx < W; xx++) {
                const x = X0 + xx; if (x < 0 || x >= n) continue;
                const j = yy * W + xx;
                if (inside[j]) d[y * n + x] = box[j];
                else if ((xx > 0 && inside[j - 1]) || (xx < W - 1 && inside[j + 1]) || (yy > 0 && inside[j - W]) || (yy < W - 1 && inside[j + W])) d[y * n + x] = inkC;
              } }
            }
            for (const u of ums) for (let k = u.drops.length - 1; k >= 0; k--) {
              const q = u.drops[k], a = t - q.t0; if (a > 0.78) { u.drops.splice(k, 1); continue; }
              const rr = u.r + 1 + a * 16, ang = q.a + a * 2.5;
              put(g, q.x + Math.cos(ang) * rr, q.y + Math.sin(ang) * rr, q.c);
            }
            if (wPow > 0) {
              for (let q = 0; q < 10; q++) {
                const a = t * 5.6 + q * TAU / 10, rr = 2.8 + (q % 3) * 3.4;
                put(g, wind.x + Math.cos(a) * rr, wind.y + Math.sin(a) * rr, q & 1 ? ION[3] : GLD[3]);
              }
            }
            // Sweeping comet stardust particles
            for (const M of stardust) {
              const x = ((M.x0 + diagDir * M.v * t * 0.55) % n + n) % n;
              const y = ((M.y0 + M.v * t * 0.45 + Math.sin(t * 1.4 + M.ph) * 1.5) % n + n) % n;
              put(g, x, y, M.c);
            }
          };
        }

        if (leg.id === 1) {
          // ---- LEGENDARY 2: NANO-HEX AEGIS (Futuristic · Nano-Hex Lattice) ----
          for (let q = 0; q < 7; q++) LR();
          const coreK = LR.pick(Object.keys(RU_LEG_HEX));
          const asmK = LR.pick(['Reactor Ring', 'Data Wave', 'Sector Grid']);
          const shdK = LR.pick(['Hard-Light Hex', 'Carbon Aegis', 'Holo-Prism']);
          T(g, 'Core', coreK); T(g, 'Assembly', asmK); T(g, 'Shield', shdK);
          const HP = RU_LEG_HEX[coreK], DK = HP.deck, SM = HP.seam, inkC = DK[0], plates = HP.plates.map(pal);
          // Precompute crisp interlocking hexagonal lattice (radius 4.6 px) + seam pulse arrays
          const HR = 4.6, SQ3 = Math.sqrt(3);
          const sIdx = [], sWave = [], sNode = [], cIdx = [], cWave = [];
          const hexDist = (px, py) => {
            const qf = (2 / 3 * px) / HR, rf = (-1 / 3 * px + SQ3 / 3 * py) / HR, sf = -qf - rf;
            let rq = Math.round(qf), rr = Math.round(rf), rs = Math.round(sf);
            const dq = Math.abs(rq - qf), dr = Math.abs(rr - rf), ds = Math.abs(rs - sf);
            if (dq > dr && dq > ds) rq = -rr - rs; else if (dr > ds) rr = -rq - rs; else rs = -rq - rr;
            const cx0 = HR * 1.5 * rq, cy0 = HR * SQ3 * (rr + rq * 0.5);
            const lx0 = Math.abs(px - cx0), ly0 = Math.abs(py - cy0);
            const eDist = Math.max(ly0, lx0 * 0.8660254 + ly0 * 0.5) / (HR * 0.8660254);
            return { rq, rr, eDist, cx0, cy0, lx0, ly0 };
          };
          for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
            const i = y * n + x, h = hexDist(x + 0.5 - n * 0.5, y + 0.5 - n * 0.5);
            const hv = K.hash(h.rq, h.rr, lseed);
            const wave = asmK === 'Reactor Ring' ? Math.hypot(h.cx0, h.cy0) * 0.24 : asmK === 'Data Wave' ? (h.cx0 * 0.72 + h.cy0 * 0.68) * 0.19 : (Math.abs(h.cx0) * 0.28 + Math.sin(h.cy0 * 0.2) * 1.4);
            if (h.eDist > 0.85) {
              bg.d[i] = DK[0];
              sIdx.push(i); sWave.push(Math.round(wave * 10.1859)); sNode.push(h.eDist > 0.95 ? 1 : 0);
            } else {
              let col = DK[hv < 0.35 ? 1 : hv < 0.78 ? 2 : 3];
              // Crisp top-left metallic micro-bevel inside each hex cell
              if (h.eDist > 0.70 && (x + 0.5 - n * 0.5 - h.cx0) + (y + 0.5 - n * 0.5 - h.cy0) < 0) col = mix(col, DK[3], 0.5);
              if (asmK === 'Sector Grid' && Math.abs(x - n * 0.5) < 7 && ((y + Math.abs(x - n * 0.5)) % 8 === 0)) col = mix(col, SM[1], 0.55);
              bg.d[i] = col;
              if (hv > 0.68) { cIdx.push(i); cWave.push(Math.round(wave * 10.1859)); }
            }
          }
          // Bake futuristic focal Reactor Ring conduits if Reactor Ring layout
          if (asmK === 'Reactor Ring') {
            for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
              const dd = Math.hypot(x + 0.5 - n * 0.5, y + 0.5 - n * 0.5);
              if (Math.abs(dd - 11.5) < 0.75) { bg.d[y * n + x] = SM[2]; sIdx.push(y * n + x); sWave.push(0); sNode.push(1); }
              else if (Math.abs(dd - 13.5) < 0.65) bg.d[y * n + x] = DK[0];
            }
          }
          const seamIdx = Int32Array.from(sIdx), seamWave = Int32Array.from(sWave), seamNode = Uint8Array.from(sNode);
          const cellIdx = Int32Array.from(cIdx), cellWave = Int32Array.from(cWave);
          const SIN64 = new Float32Array(64);
          for (let q = 0; q < 64; q++) SIN64[q] = Math.sin(q * TAU / 64);

          // Hexagonal & futuristic shield umbrella geometry
          const SEG6 = TAU / 6, AP6 = Math.cos(Math.PI / 6), EDGE6 = new Float32Array(65);
          for (let q = 0; q <= 64; q++) EDGE6[q] = AP6 / Math.cos((q / 64 - 0.5) * SEG6);
          const lx = -0.7, ly = -0.7, count = 6, ums = [], span = n + 20 * s;
          for (let k = 0; k < count; k++) {
            const r = LR.range(6.6, 8.0) * s, vertical = (k % 3 === 1), dir = (k & 1) ? 1 : -1;
            const lane = vertical ? n * (0.22 + 0.56 * (k % 2)) : n * (0.14 + 0.24 * Math.floor(k * 0.75));
            const u0 = ((k / count + LR.range(0.02, 0.10)) % 1) * span;
            const u = { r, vertical, v: LR.range(2.0, 3.1) * s * dir, lane: clamp(lane + LR.range(-2, 2), 8, n - 8), ph: LR() * TAU, u0, ramp: plates[k % plates.length], spin: [], drops: [] };
            prepUm(u, lx, ly); ums.push(u);
          }
          const at = (u, t) => { const a = ((u.u0 + u.v * t) % span + span) % span - 10 * s; return u.vertical ? [u.lane + Math.sin(t * 2.8 + u.ph) * 0.4, a] : [a, u.lane + Math.sin(t * 2.8 + u.ph) * 0.4]; };
          const nanites = Array.from({ length: 18 }, (_, k) => ({ x0: LR() * n, y0: LR() * n, v: LR.range(7, 14), ph: LR() * TAU, c: k % 3 === 0 ? HP.acc : SM[3] }));

          return (t) => {
            for (const tp of g.input.taps()) {
              tapCount++; const tx = tp.x * n, ty = tp.y * n;
              let best = null, bd = 1e9;
              for (const u of ums) { const [ux, uy] = at(u, t), dd = Math.hypot(tx - ux, ty - uy) - u.r; if (dd < bd) { bd = dd; best = u; } }
              if (best && bd < 4.5 * s) {
                best.spin.push(t); if (best.spin.length > 4) best.spin.shift();
                const [ux, uy] = at(best, t);
                for (let q = 0; q < 12; q++) best.drops.push({ a: q / 12 * TAU, t0: t, x: ux, y: uy, c: q & 1 ? SM[3] : HP.acc });
                if (best.drops.length > 48) best.drops.splice(0, best.drops.length - 48);
              }
              ripples.push({ x: tx, y: ty, t0: t, c: (tapCount & 1) ? SM[3] : HP.acc });
              if (ripples.length > 8) ripples.shift();
            }
            if (g.input.down && g.input.inside) { wind.x = g.input.x * n; wind.y = g.input.y * n; wind.t = t; wind.active = true; } else wind.active = false;
            const wPow = clamp(1 - (t - wind.t) * 1.1, 0, 1);

            d.set(bg.d);
            // Self-assembling glowing hex-seam energy pulses! (Sleek deep contrast; only pulse crest flares white-hot)
            const tPhase = Math.round(t * 31.6);
            for (let k = 0; k < seamIdx.length; k++) {
              const p = SIN64[(tPhase - seamWave[k]) & 63];
              const i = seamIdx[k];
              if (p > 0.78) d[i] = seamNode[k] ? HP.hot : SM[3];
              else if (p > 0.25) d[i] = SM[2];
              else if (p > -0.35) d[i] = SM[1];
              else d[i] = SM[0];
            }
            // Illuminated hex-cells locking in behind the assembly pulse crest
            for (let k = 0; k < cellIdx.length; k++) {
              const p = SIN64[(tPhase - cellWave[k]) & 63];
              if (p > 0.80) d[cellIdx[k]] = addL(d[cellIdx[k]], SM[1], (p - 0.80) * 1.6);
            }
            // Scanning assembly beam for Data Wave
            if (asmK === 'Data Wave') {
              const scan = ((t * 14) % (n * 1.8)) - n * 0.2;
              for (let x = 0; x < n; x++) {
                const sy = Math.round(scan - x * 0.7);
                if (sy >= 0 && sy < n) d[sy * n + x] = addL(d[sy * n + x], SM[3], 0.55);
              }
            }
            for (let k = ripples.length - 1; k >= 0; k--) {
              const rp = ripples[k], age = t - rp.t0; if (age > 1.15) { ripples.splice(k, 1); continue; }
              ring(g, rp.x, rp.y, 1.5 + age * 14, rp.c, 0.9 * (1 - age / 1.15));
              ring(g, rp.x, rp.y, 0.6 + age * 8.5, HP.hot, 0.55 * (1 - age / 1.15));
            }
            const pos = ums.map(u => {
              let [x, y] = at(u, t), sp = 0;
              for (const t0 of u.spin) if (t > t0) sp += 2.6 * TAU * (1 - Math.exp(-(t - t0) * 1.6));
              if (wPow > 0) { const dx = x - wind.x, dy = y - wind.y, dd = Math.hypot(dx, dy); if (dd < 19) { sp += wPow * (19 - dd) * 0.16; x += dx / (dd + 2) * wPow * 2.5; y += dy / (dd + 2) * wPow * 2.5; } }
              const head = u.vertical ? (u.v > 0 ? Math.PI / 2 : -Math.PI / 2) : (u.v > 0 ? 0 : Math.PI);
              return { u, x, y, rot: head + 0.22 * Math.sin(t * 0.9 + u.ph) + sp * (u.v > 0 ? 1 : -1) };
            });
            // Glowing holographic projection field beneath each shield umbrella
            for (const p of pos) {
              const u = p.u, X0 = Math.round(p.x) - u.B, Y0 = Math.round(p.y) - u.B, hx0 = u.hX, hy0 = u.hY, ha0 = u.hA;
              for (let k = 0; k < hx0.length; k++) { const x = X0 + hx0[k], y = Y0 + hy0[k]; if (x >= 0 && x < n && y >= 0 && y < n) d[y * n + x] = addL(d[y * n + x], SM[2], ha0[k] * 1.15); }
            }
            // Futuristic Nano-Hex Umbrellas (Hard-Light Hex / Carbon Aegis / Holo-Prism)
            const pulseU = 0.5 + 0.5 * Math.sin(t * 4.5);
            for (const p of pos) {
              const u = p.u, r = u.r, B = u.B, W = u.W, X0 = Math.round(p.x) - B, Y0 = Math.round(p.y) - B, DI = u.dist, AN = u.ang, inJ = u.inJ;
              inside.fill(0, 0, W * W);
              const rot = ((p.rot % TAU) + TAU) % TAU;
              const useHex = shdK === 'Hard-Light Hex';
              const SEG = useHex ? SEG6 : SEG8, EDGE = useHex ? EDGE6 : EDGE8, ribs = useHex ? 6 : 8;
              for (let gi = 0; gi < ribs; gi++) { const th = rot + (gi + 0.5) * SEG, l = (Math.cos(th) * lx + Math.sin(th) * ly) * 0.8 + 0.15; tone[gi] = l > 0.55 ? 3 : l > 0.1 ? 2 : l > -0.35 ? 1 : 0; }
              for (let q = 0; q < inJ.length; q++) {
                const j = inJ[q], dist = DI[j];
                let a = AN[j] - rot; if (a < 0) a += TAU;
                const v = a / SEG, gi = v | 0, f = v - gi, e = r * EDGE[(f * 64) | 0];
                if (dist > e) continue;
                inside[j] = 1;
                const isRib = dist > 1.7 && (f < 1 - f ? f : 1 - f) * dist < 0.14;
                const isRim = dist > e - 1.15;
                if (shdK === 'Hard-Light Hex') {
                  const innerRing = Math.abs(dist - r * 0.48) < 0.65;
                  box[j] = dist < 1.5 ? WHITE : isRim ? (u.lit[j] ? WHITE : SM[3]) : (isRib || innerRing) ? SM[2] : u.ramp[tone[gi]];
                } else if (shdK === 'Carbon Aegis') {
                  box[j] = dist < 1.5 ? (pulseU > 0.5 ? HP.hot : HP.acc) : isRib ? SM[3] : isRim ? (u.lit[j] ? SM[3] : HP.acc) : DK[u.lit[j] ? 3 : 1];
                } else {
                  const yy = (j / W) | 0;
                  const ringBand = Math.abs(dist - r * 0.52) < 0.6 || isRim;
                  const scan = ((yy + Math.floor(t * 8)) & 1) === 0;
                  box[j] = dist < 1.5 ? WHITE : isRim ? (u.lit[j] ? WHITE : HP.acc) : ringBand ? SM[3] : isRib ? SM[2] : scan ? u.ramp[1] : DK[0];
                }
              }
              for (let yy = 0; yy < W; yy++) { const y = Y0 + yy; if (y < 0 || y >= n) continue; for (let xx = 0; xx < W; xx++) {
                const x = X0 + xx; if (x < 0 || x >= n) continue;
                const j = yy * W + xx;
                if (inside[j]) d[y * n + x] = box[j];
                else if ((xx > 0 && inside[j - 1]) || (xx < W - 1 && inside[j + 1]) || (yy > 0 && inside[j - W]) || (yy < W - 1 && inside[j + W])) d[y * n + x] = inkC;
              } }
              if (shdK === 'Holo-Prism') {
                for (let k = 0; k < 4; k++) { const a = t * 2.2 + k * TAU / 4 + u.ph; put(g, p.x + Math.cos(a) * (r + 1.5), p.y + Math.sin(a) * (r + 1.5), HP.acc); }
              }
            }
            for (const u of ums) for (let k = u.drops.length - 1; k >= 0; k--) {
              const q = u.drops[k], a = t - q.t0; if (a > 0.72) { u.drops.splice(k, 1); continue; }
              const rr = u.r + 1 + a * 16, ang = q.a + a * 2.4;
              put(g, q.x + Math.cos(ang) * rr, q.y + Math.sin(ang) * rr, q.c);
            }
            if (wPow > 0) {
              for (let q = 0; q < 10; q++) {
                const a = t * 5.8 + q * TAU / 10, rr = 3 + (q % 3) * 3.2;
                put(g, wind.x + Math.cos(a) * rr, wind.y + Math.sin(a) * rr, q & 1 ? SM[3] : HP.acc);
              }
            }
            // Floating energy nanite pulses drifting along deck
            for (const N of nanites) {
              const y = ((N.y0 + N.v * t * 0.4) % n + n) % n, x = ((N.x0 + Math.sin(t * 1.5 + N.ph) * 2) % n + n) % n;
              put(g, x, y, N.c);
            }
          };
        }

        // ---- LEGENDARY 3: BIOLUMINESCENT ----
        const bioK = LR.pick(Object.keys(RU_LEG_BIO));
        const floorK = LR.pick(['Tidepools', 'Luminous Veins', 'Plankton Reef']);
        const pulseK = LR.pick(['Wave', 'Bloom', 'Swirl']);
        T(g, 'Glow', bioK); T(g, 'Floor', floorK); T(g, 'Pulse', pulseK);
        const BIO = RU_LEG_BIO[bioK], BG = BIO.bg, cols = BIO.cols.map(pal);
        const vIdx = [], vVal = [], vPh = [];
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          const i = y * n + x;
          const b = K.hash(x >> 2, y >> 2, lseed) < 0.35 ? 1 : 0;
          bg.d[i] = BG[b + (K.hash(x, y, lseed + 1) < 0.15 ? 1 : 0)];
          let m0 = 0;
          if (floorK === 'Luminous Veins') {
            const v = Math.abs(Math.sin(x * 0.18 + Math.sin(y * 0.22 + lseed) * 1.8));
            if (v < 0.18) m0 = (0.18 - v) / 0.18;
          } else if (floorK === 'Tidepools') {
            const d1 = Math.hypot(x - n * 0.28, y - n * 0.32), d2 = Math.hypot(x - n * 0.72, y - n * 0.68);
            const r1 = Math.abs(d1 - 10), r2 = Math.abs(d2 - 11);
            if (r1 < 1.5 || r2 < 1.5) m0 = 1 - Math.min(r1, r2) / 1.5;
            else if (d1 < 9 || d2 < 10) bg.d[i] = BG[2];
          } else {
            if (K.hash(x, y, lseed + 4) < 0.045) m0 = 0.85;
          }
          if (m0 > 0) { vIdx.push(i); vVal.push(m0); vPh.push(pulseK === 'Wave' ? (x + y) * 0.16 : pulseK === 'Swirl' ? Math.atan2(y - n / 2, x - n / 2) * 2 : 0); }
        }
        const veinIdx = Int32Array.from(vIdx), veinVal = Float32Array.from(vVal), veinPh = Float32Array.from(vPh);
        const lx = -0.6, ly = -0.8, count = 6, ums = [];
        for (let k = 0; k < count; k++) {
          const r = LR.range(6.8, 8.5) * s, vertical = (k % 3 === 1), dir = (k & 1) ? 1 : -1;
          const lane = vertical ? n * (0.24 + 0.52 * (k % 2)) : n * (0.15 + 0.24 * Math.floor(k * 0.75));
          const u = { r, vertical, v: LR.range(1.8, 2.9) * s * dir, lane: clamp(lane + LR.range(-3, 3), 8, n - 8), ph: LR() * TAU, u0: LR() * (n + 20), ramp: cols[k % cols.length], spin: [], drops: [] };
          prepUm(u, lx, ly); ums.push(u);
        }
        const span = n + 20 * s;
        const at = (u, t) => { const a = ((u.u0 + u.v * t) % span + span) % span - 10 * s; return u.vertical ? [u.lane + Math.sin(t * 2.5 + u.ph) * 0.8, a] : [a, u.lane + Math.sin(t * 2.5 + u.ph) * 0.8]; };
        const spores = Array.from({ length: 24 }, (_, k) => ({ x0: LR() * n, y0: LR() * n, v: LR.range(4, 10), ph: LR() * TAU, c: cols[k % cols.length][3] }));

        return (t) => {
          for (const tp of g.input.taps()) {
            tapCount++; const tx = tp.x * n, ty = tp.y * n;
            let best = null, bd = 1e9;
            for (const u of ums) { const [ux, uy] = at(u, t), dd = Math.hypot(tx - ux, ty - uy) - u.r; if (dd < bd) { bd = dd; best = u; } }
            if (best && bd < 4.5 * s) {
              best.spin.push(t); if (best.spin.length > 4) best.spin.shift();
              const [ux, uy] = at(best, t);
              for (let q = 0; q < 14; q++) best.drops.push({ a: q / 14 * TAU, t0: t, x: ux, y: uy, c: best.ramp[3] });
              if (best.drops.length > 56) best.drops.splice(0, best.drops.length - 56);
            }
            ripples.push({ x: tx, y: ty, t0: t, c: BIO.glow });
            if (ripples.length > 8) ripples.shift();
          }
          if (g.input.down && g.input.inside) { wind.x = g.input.x * n; wind.y = g.input.y * n; wind.t = t; wind.active = true; } else wind.active = false;
          const wPow = clamp(1 - (t - wind.t) * 1.1, 0, 1);

          d.set(bg.d);
          // Pulsing bioluminescent floor veins/tidepools (sparse!)
          for (let k = 0; k < veinIdx.length; k++) {
            const i = veinIdx[k], p = 0.35 + 0.45 * (0.5 + 0.5 * Math.sin(t * 2.2 - veinPh[k]));
            d[i] = addL(d[i], BIO.vein, veinVal[k] * p);
          }
          for (let k = ripples.length - 1; k >= 0; k--) {
            const rp = ripples[k], age = t - rp.t0; if (age > 1.3) { ripples.splice(k, 1); continue; }
            ring(g, rp.x, rp.y, 1.2 + age * 13, rp.c, 0.9 * (1 - age / 1.3));
            ring(g, rp.x, rp.y, 0.6 + age * 7, BIO.rim, 0.6 * (1 - age / 1.3));
          }
          const pos = ums.map(u => {
            let [x, y] = at(u, t), sp = 0;
            for (const t0 of u.spin) if (t > t0) sp += 2.6 * TAU * (1 - Math.exp(-(t - t0) * 1.5));
            if (wPow > 0) { const dx = x - wind.x, dy = y - wind.y, dd = Math.hypot(dx, dy); if (dd < 18) { sp += wPow * (18 - dd) * 0.16; x += dx / (dd + 2) * wPow * 2.5; y += dy / (dd + 2) * wPow * 2.5; } }
            const head = u.vertical ? (u.v > 0 ? Math.PI / 2 : -Math.PI / 2) : (u.v > 0 ? 0 : Math.PI);
            return { u, x, y, rot: head + 0.25 * Math.sin(t + u.ph) + sp * (u.v > 0 ? 1 : -1), head };
          });
          // Soft additive bioluminescent halo & trailing glowing tentacles/spores
          for (const p of pos) {
            const u = p.u, X0 = Math.round(p.x) - u.B, Y0 = Math.round(p.y) - u.B, hx0 = u.hX, hy0 = u.hY, ha0 = u.hA;
            for (let k = 0; k < hx0.length; k++) { const x = X0 + hx0[k], y = Y0 + hy0[k]; if (x >= 0 && x < n && y >= 0 && y < n) d[y * n + x] = addL(d[y * n + x], u.ramp[2], ha0[k]); }
            for (let q = 1; q <= 4; q++) {
              const tx = p.x - Math.cos(p.head) * (u.r + q * 2.2) + Math.sin(t * 4 + u.ph + q) * 1.2;
              const ty = p.y - Math.sin(p.head) * (u.r + q * 2.2) + Math.cos(t * 4 + u.ph + q) * 1.2;
              put(g, tx, ty, mix(u.ramp[3], BG[0], q * 0.2));
            }
          }
          // Translucent glowing jellyfish-parasols with bright pulsing ribs & glowing rim
          for (const p of pos) {
            const u = p.u, r = u.r * (0.94 + 0.07 * Math.sin(t * 3 + u.ph)), B = u.B, W = u.W, X0 = Math.round(p.x) - B, Y0 = Math.round(p.y) - B, DI = u.dist, AN = u.ang, inJ = u.inJ;
            const rot = ((p.rot % TAU) + TAU) % TAU;
            for (let q = 0; q < inJ.length; q++) {
              const j = inJ[q], dist = DI[j]; if (dist > r + 0.2) continue;
              const yy = (j / W) | 0, xx = j - yy * W, y = Y0 + yy, x = X0 + xx;
              if (x < 0 || x >= n || y < 0 || y >= n) continue;
              let a = AN[j] - rot; if (a < 0) a += TAU;
              const v = a / SEG8, gi = v | 0, f = v - gi, e = r * EDGE8[(f * 64) | 0];
              if (dist > e) continue;
              const isRib = dist > 1.8 && (f < 1 - f ? f : 1 - f) * dist < 0.14;
              const isRim = dist > e - 1.25;
              const idx = y * n + x;
              if (dist < 1.5) d[idx] = WHITE;
              else if (isRim || isRib) d[idx] = u.ramp[3];
              else d[idx] = addL(d[idx], u.ramp[(gi & 1) ? 2 : 1], 0.52);
            }
          }
          for (const u of ums) for (let k = u.drops.length - 1; k >= 0; k--) {
            const q = u.drops[k], a = t - q.t0; if (a > 0.8) { u.drops.splice(k, 1); continue; }
            const rr = u.r + 1 + a * 16, ang = q.a + a * 2.5;
            put(g, q.x + Math.cos(ang) * rr, q.y + Math.sin(ang) * rr, q.c);
          }
          if (wPow > 0) {
            for (let q = 0; q < 10; q++) {
              const a = t * 5.5 + q * TAU / 10, rr = 2.5 + (q % 3) * 3.5;
              put(g, wind.x + Math.cos(a) * rr, wind.y + Math.sin(a) * rr, BIO.glow);
            }
          }
          for (const S of spores) {
            const x = ((S.x0 + Math.sin(t * 0.9 + S.ph) * 2.5) % n + n) % n, y = ((S.y0 - S.v * t * 0.4) % n + n) % n;
            put(g, x, y, S.c);
          }
        };
      }

      // ======================== STANDARD MODE ========================
      const rf = rareOf(g, 'Rainbow Umbrellas', 'Gold-Tipped Parasol', 'Raincoat Corgi');
      T(g, 'Rare Find', rf.label);
      const E = extraOf(g, 'Rainbow Umbrellas');
      const trimK = wchoose(E, g, 'Classic', [['Classic', 24], ['Polka Dots', 22], ['White Piping', 20], ['Star Hub', 18], ['Floral Ring', 16]]);
      const streetK = wchoose(E, g, 'None', [['None', 24], ['Drain Grate', 22], ['Chalk Hopscotch', 20], ['Petal Scatter', 18], ['Street Lamp', 16]]);
      const lightK = wchoose(R, g, 'Sunshower', [['Sunshower', 35], ['Grey Day', 25], ['Evening', 25], ['Cherry Mist', 10], ['Golden Storm', 5]]);
      const groundK = wchoose(R, g, 'Cobbles', [['Cobbles', 30], ['Crossing', 25], ['Courtyard', 20], ['Canal Bridge', 15], ['Flagstones', 10]]);
      const crowdK = wchoose(R, g, 'Rainbow', [['Rainbow', 35], ['Primary', 20], ['Candy', 18], ['Botanical', 15], ['Paper Lantern', 12]]);
      const detailK = wchoose(R, g, 'Puddles', [['Puddles', 45], ['Autumn Leaves', 25], ['Paper Boats', 15], ['Ducks', 10], ['Double Rainbow', 5]]);
      const count = g.home ? 6 : R.pick([5, 6, 6, 7]);
      T(g, 'Weather', lightK); T(g, 'Ground', groundK); T(g, 'Palette', crowdK); T(g, 'Detail', detailK);
      T(g, 'Canopy Trim', trimK); T(g, 'Street Accent', streetK);

      const TM = RAIN_LIGHTS[lightK], GR = TM.ground, PD = TM.pud, lx = Math.cos(TM.ang), ly = Math.sin(TM.ang);
      const under = (c, k) => mix(c, TM.amb, (1 - TM.lit) * (0.72 - k * 0.16));
      const ink = mix(GR[0], hx('#0c0e1c'), 0.48);
      const METAL = pal(['#4a4a5a', '#9a9aaa', '#e8e8f0']).map((c, k) => under(c, k));
      const bg = K.layer(n), rough = (x, y) => K.hash(x, y, seed);
      const pud = new Uint8Array(n * n), pudCells = [];
      let canalX = -1, fountainR = 0;

      if (groundK === 'Cobbles') {
        const sw = Math.round(5 * s), sh = Math.round(4 * s);
        for (let y = 0; y < n; y++) {
          const row = Math.floor(y / sh), oy = y - row * sh, off = (row & 1) * Math.round(sw / 2);
          for (let x = 0; x < n; x++) {
            const col = Math.floor((x + off) / sw), ox = x + off - col * sw, tone0 = K.hash(col, row, seed + 3);
            let c = GR[tone0 < 0.18 ? 1 : 2];
            if (ox === sw - 1 || oy === sh - 1) c = GR[1];
            else if (oy === 0 && ox < sw - 2 && tone0 > 0.45) c = GR[3];
            bg.d[y * n + x] = c;
          }
        }
      } else if (groundK === 'Flagstones') {
        const fw = Math.round(9 * s), fh = Math.round(7 * s);
        for (let y = 0; y < n; y++) {
          const row = Math.floor(y / fh), oy = y - row * fh, off = (row & 1) * Math.round(fw * 0.45);
          for (let x = 0; x < n; x++) {
            const col = Math.floor((x + off) / fw), ox = x + off - col * fw, tone0 = K.hash(col, row, seed + 4);
            let c = GR[tone0 < 0.5 ? 2 : 3];
            if (rough(x, y) < 0.08) c = GR[tone0 < 0.5 ? 1 : 2];
            if (ox === fw - 1 || oy === fh - 1) c = GR[1];
            else if (oy === 0 && ox < fw - 2) c = GR[tone0 < 0.5 ? 3 : 4];
            bg.d[y * n + x] = c;
          }
        }
      } else if (groundK === 'Courtyard') {
        // Concentric stone courtyard with a central compass/fountain basin
        fountainR = 7.5 * s;
        const cx = n * 0.5, cy = n * 0.5;
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          const dx = x + 0.5 - cx, dy = y + 0.5 - cy, rr = Math.hypot(dx, dy), a = (Math.atan2(dy, dx) + TAU) % TAU;
          let c;
          if (rr < fountainR - 1.4) {
            pud[y * n + x] = 1;
            c = rr < 2.2 ? GR[4] : PD[rr < 4 ? 2 : 1];
          } else if (rr < fountainR) {
            c = dx * lx + dy * ly > 0 ? GR[4] : GR[1];
          } else {
            const ringI = Math.floor(rr / 4.5), secI = Math.floor(a / TAU * Math.max(8, ringI * 5));
            const inR = rr - ringI * 4.5, inA = (a - secI * TAU / Math.max(8, ringI * 5)) * rr;
            c = (inR < 0.7 || inA < 0.7) ? GR[1] : GR[(ringI + secI) & 1 ? 2 : 3];
          }
          bg.d[y * n + x] = c;
        }
      } else if (groundK === 'Canal Bridge') {
        // Canal along right third with a stone arched bridge crossing the middle
        canalX = Math.round(n * 0.68);
        const by0 = Math.round(n * 0.30), by1 = Math.round(n * 0.70);
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          let c;
          if (x >= canalX && (y < by0 || y >= by1)) {
            pud[y * n + x] = 1;
            c = x === canalX ? GR[0] : (y % 4 === 1 && (x + y) % 5 < 2) ? PD[2] : PD[1];
          } else if (x >= canalX - 1 && (y === by0 || y === by1 - 1)) {
            c = GR[4]; // stone bridge parapet
          } else if (x === canalX - 1 && (y < by0 || y >= by1)) {
            c = GR[4]; // quay curb
          } else {
            const row = Math.floor(y / 5), ox = (x + (row & 1) * 3) % 6, oy = y % 5;
            c = (ox === 5 || oy === 4) ? GR[1] : (x >= canalX ? GR[3] : GR[2]);
          }
          bg.d[y * n + x] = c;
        }
      } else {
        // Crossing: road across middle with zebra stripes
        const k0 = Math.round(n * 0.2), k1 = Math.round(n * 0.8), cx0 = Math.round(n * 0.18), cx1 = Math.round(n * 0.82), stripe = Math.round(4 * s);
        const paint = under(TM.paint, 2), paintD = mix(paint, GR[2], 0.35);
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          let c;
          if (y < k0 - 1 || y > k1) { const fy = (y < k0 ? y : y - k1) % Math.round(6 * s), fx = (x + (y < k0 ? 0 : 3)) % Math.round(8 * s); c = fy === 0 || fx === 0 ? GR[2] : GR[3]; }
          else if (y === k0 - 1 || y === k1) c = GR[4];
          else if (y === k0 || y === k1 - 1) c = GR[0];
          else {
            c = rough(x, y) < 0.12 ? GR[0] : GR[1];
            const band = Math.floor((y - k0 - 2) / stripe);
            if (x >= cx0 && x < cx1 && y > k0 + 1 && y < k1 - 2 && (band & 1) === 0) c = rough(x, y) < 0.1 ? paintD : paint;
          }
          bg.d[y * n + x] = c;
        }
      }

      // Evening shop windows & warm pools along top edge
      const warmAt = new Float32Array(n * n);
      if (TM.warm) {
        const off = R.range(0, 14) * s;
        for (let wx = off - 14 * s; wx < n + 8 * s; wx += 15 * s) {
          // glowing shop windowsill strip at top edge
          for (let x = Math.max(0, Math.round(wx - 4)); x < Math.min(n, Math.round(wx + 4)); x++) {
            bg.d[x] = hx('#ffe29c'); bg.d[n + x] = hx('#ffbe5a');
          }
          for (let y = 0; y < n * 0.56; y++) {
            const z = y / (n * 0.56), half = (4.5 + z * 5.5) * s, a = z < 0.32 ? 0.5 : z < 0.65 ? 0.32 : 0.16;
            for (let x = Math.max(0, Math.round(wx - half)); x < Math.min(n, Math.round(wx + half)); x++) { const i = y * n + x; if (a > warmAt[i]) warmAt[i] = a; }
          }
        }
        for (let i = 0; i < n * n; i++) if (warmAt[i]) bg.d[i] = addL(bg.d[i], TM.key, warmAt[i] * 0.7);
      }
      if (TM.shafts) {
        // Golden storm diagonal sunbeams
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          const v = (x * 0.8 + y * 0.5) % 20;
          if (v < 6) bg.d[y * n + x] = addL(bg.d[y * n + x], TM.key, 0.22 * Math.sin(v / 6 * Math.PI));
        }
      }

      // Puddles (for non-canal / non-courtyard, plus 1-2 extra puddles)
      const np = g.home ? 3 : (groundK === 'Courtyard' || groundK === 'Canal Bridge') ? 1 : R.int(2, 3);
      const pudCenters = [];
      for (let k = 0; k < np; k++) {
        const px = groundK === 'Canal Bridge' ? R.range(0.15, 0.52) * n : groundK === 'Courtyard' ? R.range(0.14, 0.26) * n : R.range(0.14, 0.86) * n;
        const py = (k + 0.5) / np * n + R.range(-0.08, 0.08) * n, w = R.range(5, 8) * s, h = R.range(2.8, 4.2) * s;
        pudCenters.push([px, py]);
        const blobs = [[px, py, w, h]];
        for (let q = 0; q < 2; q++) blobs.push([px + R.range(-0.7, 0.7) * w, py + R.range(-0.5, 0.5) * h, w * R.range(0.4, 0.7), h * R.range(0.6, 1)]);
        for (const [bx, by, bw, bh] of blobs) K.ell(bg, bx, by, bw, bh, (x, y) => { if (!fountainR || Math.hypot(x - n / 2, y - n / 2) > fountainR + 2) pud[y * n + x] = 1; return 0; });
      }
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        const i = y * n + x; if (!pud[i]) continue;
        pudCells.push(i);
        const up = y > 0 && !pud[i - n], lf = x > 0 && !pud[i - 1], dn = y < n - 1 && !pud[i + n];
        let c = PD[1];
        if (up || lf) c = PD[0];
        else if (dn) c = PD[2];
        else if (y > 0 && pud[i - n] && y > 1 && !pud[i - 2 * n]) c = PD[2];
        else if (y % 4 === 2 && x > 0 && pud[i - 1] && x < n - 1 && pud[i + 1] && pud[i + n]) c = warmAt[i] > 0.2 ? PD[3] : mix(PD[1], PD[2], 0.5);
        if (warmAt[i]) c = addL(c, TM.key, warmAt[i] * 0.45);
        bg.d[i] = c;
      }

      // Detail chase features baked or animated on the ground
      const leaves = [];
      if (detailK === 'Autumn Leaves') {
        const LCOLS = pal(['#c84228', '#e6842c', '#f4be3a', '#a83428']).map(c => under(c, 2));
        for (let k = 0; k < 22; k++) {
          const x = Math.floor(R() * n), y = Math.floor(R() * n), c = LCOLS[k % LCOLS.length];
          leaves.push({ x, y, c });
          put(bg, x, y, c); if (k & 1) put(bg, x + 1, y, shade(c, 0.78));
        }
      }
      const boats = [];
      if (detailK === 'Paper Boats') {
        const src = groundK === 'Canal Bridge' ? [[canalX + 7, n * 0.16], [canalX + 9, n * 0.82]] : groundK === 'Courtyard' ? [[n * 0.5, n * 0.5 - 3]] : pudCenters.slice(0, 2);
        for (let k = 0; k < src.length; k++) boats.push({ x: src[k][0], y: src[k][1], ph: R() * TAU, c: k & 1 ? hx('#ffd2be') : hx('#f6f2e8') });
      }
      const ducks = [];
      if (detailK === 'Ducks') {
        const pt = groundK === 'Canal Bridge' ? [canalX + 8, n * 0.82] : groundK === 'Courtyard' ? [n * 0.5 + 2, n * 0.5 + 1] : (pudCenters[0] || [n * 0.5, n * 0.5]);
        ducks.push({ x: pt[0], y: pt[1], ph: R() * TAU }, { x: pt[0] + 4, y: pt[1] + 1, ph: R() * TAU + 1.4 });
      }
      const rbIdx = [], rbCol = [];
      if (detailK === 'Double Rainbow') {
        const rbCols = pal(['#f05848', '#f69838', '#f8d84c', '#4cc468', '#4c94ec', '#9864dc']);
        const rcx = n * 0.82, rcy = n * 0.92;
        for (let b = 0; b < 6; b++) {
          const rr = 34 + b * 1.1;
          for (let a = 3.2; a < 4.7; a += 0.035) {
            const rx = Math.floor(rcx + Math.cos(a) * rr), ry = Math.floor(rcy + Math.sin(a) * rr);
            if (rx >= 0 && ry >= 0 && rx < n && ry < n) { rbIdx.push(ry * n + rx); rbCol.push(rbCols[b]); }
          }
        }
      }
      // Extra shown-only Street Accent baked onto ground
      if (streetK === 'Drain Grate') {
        const gx0 = Math.round(n * 0.14), gy0 = Math.round(n * 0.78);
        rect(bg, gx0, gy0, 7, 5, GR[0]);
        for (let q = 1; q <= 5; q += 2) rect(bg, gx0 + q, gy0 + 1, 1, 3, METAL[1]);
      } else if (streetK === 'Chalk Hopscotch') {
        const hx0 = Math.round(n * 0.16), hy0 = Math.round(n * 0.66), chC = mix(TM.paint, WHITE, 0.25);
        for (const [dx, dy] of [[0, 0], [4, 0], [8, -2], [8, 2], [12, 0]]) {
          rect(bg, hx0 + dx, hy0 + dy, 4, 1, chC); rect(bg, hx0 + dx, hy0 + dy + 3, 4, 1, chC);
          put(bg, hx0 + dx, hy0 + dy + 1, chC); put(bg, hx0 + dx, hy0 + dy + 2, chC);
          put(bg, hx0 + dx + 3, hy0 + dy + 1, chC); put(bg, hx0 + dx + 3, hy0 + dy + 2, chC);
        }
      } else if (streetK === 'Petal Scatter') {
        const pCols = [hx('#ffb6cc'), hx('#ffe27a'), hx('#fff2f6')];
        for (let k = 0; k < 20; k++) {
          const px = Math.floor(K.hash(k, 17, seed) * n), py = Math.floor(K.hash(k, 19, seed) * n);
          put(bg, px, py, pCols[k % 3]);
        }
      } else if (streetK === 'Street Lamp') {
        const lx0 = Math.round(n * 0.12), ly0 = Math.round(n * 0.16);
        addShine(bg, halo(n, lx0, ly0, 11, 4), hx('#ffd67a'), 0.42);
        K.ell(bg, lx0, ly0, 2.2, 2.2, hx('#ffe8a0')); put(bg, lx0, ly0, WHITE);
      }

      // ---- Umbrellas: layout matches the ground geometry!
      const crowd = CROWDS[crowdK], ums = [], crossing = groundK === 'Crossing', lanternStyle = crowdK === 'Paper Lantern';
      for (let k = 0; k < count; k++) {
        const r = (g.home ? [8, 7.2, 8.4, 7.4, 7.8, 7][k] : R.range(6.8, 8.4)) * s;
        let mode = 'line', vertical = crossing ? k < count - 2 : groundK === 'Canal Bridge' ? k < 3 : (k % 3 === 1);
        const dir = (k & 1) ? 1 : -1, v = R.range(2.2, 3.5) * s * dir;
        let lane = null, orbitR = 0, orbitA = 0, orbitW = 0;
        if (groundK === 'Courtyard' && k < 4) {
          mode = 'orbit'; orbitR = (13.5 + (k & 1) * 5.2) * s; orbitA = k * TAU / 4 + R.range(-0.3, 0.3); orbitW = ((k & 1) ? 0.24 : -0.28);
        } else if (groundK === 'Canal Bridge') {
          lane = vertical ? n * (0.14 + 0.18 * k) : n * (0.40 + 0.11 * (k - 3));
        } else if (crossing) {
          lane = vertical ? n * (0.26 + 0.48 * (k / Math.max(1, count - 3))) : k === count - 2 ? n * 0.08 : n * 0.92;
        }
        const style = g.home ? ['solid', 'rainbow', 'solid', 'two', 'solid', 'rim'][k] : R.pick(['solid', 'solid', 'two', 'rainbow', 'rim', 'solid']);
        const ck = crowd[(k + (g.home ? 0 : seed)) % crowd.length], c2 = R.pick(['cream', 'cream', crowd[(k + 3) % crowd.length]]);
        const u = { r, mode, vertical, v, lane, orbitR, orbitA, orbitW, style, ribs: lanternStyle ? 12 : 8, ramp: pal(CLOTH[ck]).map(under), ramp2: pal(CLOTH[c2]).map(under), ph: R.range(0, TAU), spin: [], drops: [] };
        if (u.style === 'rainbow') u.rb = RAINBOW.map(c => pal(CLOTH[c]).map(under));
        prepUm(u, lx, ly);
        ums.push(u);
      }
      const free = ums.filter(u => u.mode === 'line' && u.lane === null), nh = free.filter(u => !u.vertical).length, nv = free.length - nh;
      let ih = 0, iv = 0;
      for (const u of free) u.lane = u.vertical ? n * ((iv++ + 0.5) / Math.max(1, nv) * 0.8 + 0.1 + R.range(-0.04, 0.04)) : n * ((ih++ + 0.5) / Math.max(1, nh) * 0.84 + 0.08 + R.range(-0.04, 0.04));
      const span = n + 20 * s;
      const at = (u, t) => {
        if (u.mode === 'orbit') { const a = u.orbitA + u.orbitW * t; return [n * 0.5 + Math.cos(a) * u.orbitR, n * 0.5 + Math.sin(a) * u.orbitR]; }
        const a = ((u.u0 + u.v * t) % span + span) % span - 10 * s;
        return u.vertical ? [u.lane + Math.sin(t * 4 + u.ph) * 0.4, a] : [a, u.lane + Math.sin(t * 4 + u.ph) * 0.4];
      };
      for (let k = 0; k < ums.length; k++) {
        if (ums[k].mode === 'orbit') continue;
        let best = 0, bs = -1;
        for (let q = 0; q < 10; q++) {
          const u0 = R() * span; ums[k].u0 = u0;
          const [x, y] = at(ums[k], 3); let sc = Math.min(x, n - x, y, n - y) > 3 ? 0 : -8;
          let m = 99; for (let j = 0; j < k; j++) { const [x2, y2] = at(ums[j], 3); m = Math.min(m, Math.hypot(x - x2, y - y2) - ums[j].r - ums[k].r); }
          sc += Math.min(m, 6); if (sc > bs) { bs = sc; best = u0; }
        }
        ums[k].u0 = best;
      }
      ums.sort((a, b) => a.r - b.r);

      function umbrella(u, cx, cy, rot) {
        const r = u.r, B = u.B, W = u.W, X0 = Math.round(cx) - B, Y0 = Math.round(cy) - B, DI = u.dist, AN = u.ang;
        const ribs = u.ribs, SEG = ribs === 12 ? SEG12 : SEG8, EDGE = ribs === 12 ? EDGE12 : EDGE8, rib0 = 0.55 / SEG;
        inside.fill(0, 0, W * W);
        rot = ((rot % TAU) + TAU) % TAU;
        for (let p = 0; p < ribs; p++) { const th = rot + (p + 0.5) * SEG, l = (Math.cos(th) * lx + Math.sin(th) * ly) * 0.9 + 0.12 + ((p & 1) ? 0.12 : -0.12); tone[p] = l > 0.72 ? 3 : l > 0.22 ? 2 : l > -0.3 ? 1 : 0; }
        const warmBoost = TM.warm && cx >= 0 && cx < n && cy >= 0 && cy < n ? warmAt[clamp(Math.round(cy), 0, n - 1) * n + clamp(Math.round(cx), 0, n - 1)] : 0;
        const inJ = u.inJ;
        for (let q = 0; q < inJ.length; q++) {
          const j = inJ[q], dist = DI[j];
          let a = AN[j] - rot; if (a < 0) a += TAU;
          const v = a / SEG, p = v | 0, f = v - p, e = r * EDGE[(f * 64) | 0];
          if (dist > e) continue;
          inside[j] = 1;
          let k = tone[p];
          if (dist > 2.2 && (f < 1 - f ? f : 1 - f) * dist < rib0 && k > 0) k--;
          let ramp = u.ramp;
          if (u.style === 'rainbow') ramp = u.rb[p % 6];
          else if (u.style === 'two' && (p & 1)) ramp = u.ramp2;
          else if (u.style === 'rim' && dist > e - 1.6 * s && dist < e - 0.4) ramp = u.ramp2;
          let col = dist < 1.3 ? (u.lit[j] ? METAL[2] : METAL[1]) : ramp[k];
          if (trimK === 'Polka Dots' && dist > 2.2 && dist < e - 1.2 && Math.abs(dist - r * 0.62) < 0.75 && Math.abs(f - 0.5) < 0.18) col = WHITE;
          else if (trimK === 'White Piping' && dist > e - 1.0) col = WHITE;
          else if (trimK === 'Star Hub' && dist < 2.2) col = dist < 1.1 ? WHITE : hx('#ffd85a');
          else if (trimK === 'Floral Ring' && Math.abs(dist - r * 0.48) < 0.7 && (p & 1) === 0) col = hx('#fff0b8');
          if (warmBoost > 0.12 && u.lit[j]) col = addL(col, TM.key, warmBoost * 0.25);
          box[j] = col;
        }
        for (let yy = 0; yy < W; yy++) { const y = Y0 + yy; if (y < 0 || y >= n) continue; for (let xx = 0; xx < W; xx++) {
          const x = X0 + xx; if (x < 0 || x >= n) continue;
          const j = yy * W + xx;
          if (inside[j]) d[y * n + x] = box[j];
          else if ((xx > 0 && inside[j - 1]) || (xx < W - 1 && inside[j + 1]) || (yy > 0 && inside[j - W]) || (yy < W - 1 && inside[j + W])) d[y * n + x] = ink;
        } }
        const mx = X0 + B, my = Y0 + B;
        for (let q = 0; q < ribs; q++) { const a = rot + q * SEG; put(g, Math.floor(mx + Math.cos(a) * (r + 0.7)), Math.floor(my + Math.sin(a) * (r + 0.7)), METAL[0]); }
      }

      const streaks = Array.from({ length: 26 }, () => ({ x0: R() * n, y0: R() * n, v: R.range(34, 46) * s, len: R.bool(0.5) ? 4 : 3 }));
      const petals = TM.petals ? Array.from({ length: 16 }, () => ({ x0: R() * n, y0: R() * n, v: R.range(8, 15) * s, ph: R() * TAU, c: R.bool(0.5) ? hx('#ffb8cc') : hx('#ffe2ec') })) : [];
      const rainC = TM.rain, shadowA = TM.sh;
      const ripples = [], wind = { x: n / 2, y: n / 2, t: -9 };
      let tapCount = 0;

      return (t) => {
        for (const tp of g.input.taps()) {
          tapCount++; const x = tp.x * n, y = tp.y * n;
          let best = null, bd = 1e9;
          for (const u of ums) { const [ux, uy] = at(u, t), dd = Math.hypot(x - ux, y - uy) - u.r; if (dd < bd) { bd = dd; best = u; } }
          if (best && bd < 4 * s) {
            best.spin.push(t); if (best.spin.length > 4) best.spin.shift();
            const [ux, uy] = at(best, t);
            for (let q = 0; q < 14; q++) best.drops.push({ a: q / 14 * TAU, t0: t, x: ux, y: uy, c: best.ramp[3] });
            if (best.drops.length > 56) best.drops.splice(0, best.drops.length - 56);
            ripples.push({ x: ux, y: uy, t0: t, c: best.ramp[3], big: true });
          } else {
            ripples.push({ x, y, t0: t, c: mix(PD[2], TM.key, 0.45), big: false });
          }
          if (ripples.length > 10) ripples.shift();
        }
        if (g.input.down && g.input.inside) { wind.x = g.input.x * n; wind.y = g.input.y * n; wind.t = t; }
        const wPow = clamp(1 - (t - wind.t) * 1.15, 0, 1);

        d.set(bg.d);
        // Ambient puddle rings
        if (pudCells.length) for (let k = 0; k < 7; k++) {
          const slot = Math.floor(t * 1.4 + k * 0.37), a = t * 1.4 + k * 0.37 - slot, i = pudCells[Math.floor(K.hash(slot, k, seed) * pudCells.length)];
          ring(g, i % n + 0.5, Math.floor(i / n) + 0.5, 0.6 + a * 3.2 * s, mix(PD[2], TM.key, 0.3), 0.75 * (1 - a), 0.7, pud);
        }
        // Interactive tap ripples on ground/puddles
        for (let k = ripples.length - 1; k >= 0; k--) {
          const rp = ripples[k], age = t - rp.t0; if (age > 1.1) { ripples.splice(k, 1); continue; }
          const a = 1 - age / 1.1;
          ring(g, rp.x, rp.y, (rp.big ? 4 : 1) + age * 12, rp.c, 0.8 * a);
          if (!rp.big) ring(g, rp.x, rp.y, 0.5 + age * 6, mix(rainC, WHITE, 0.4), 0.6 * a);
        }
        // Paper boats & ducks bobbing in puddles
        for (const B of boats) {
          const bx = Math.round(B.x + Math.sin(t * 1.4 + B.ph) * 1.2), by = Math.round(B.y + Math.cos(t * 1.1 + B.ph) * 0.6);
          put(g, bx - 1, by, B.c); put(g, bx, by, B.c); put(g, bx + 1, by, shade(B.c, 0.8)); put(g, bx, by - 1, WHITE);
        }
        for (const D of ducks) {
          const dx = Math.round(D.x + Math.sin(t * 1.2 + D.ph) * 2.2), dy = Math.round(D.y + Math.cos(t * 0.9 + D.ph) * 1.2);
          put(g, dx, dy, hx('#f8cc36')); put(g, dx + 1, dy, hx('#f0a824')); put(g, dx - 1, dy, hx('#f47824'));
          put(g, dx, dy + 1, mix(PD[2], WHITE, 0.3));
        }

        const pos = ums.map(u => {
          let [x, y] = at(u, t), sp = 0;
          for (const t0 of u.spin) if (t > t0) sp += 2.3 * TAU * (1 - Math.exp(-(t - t0) * 1.6));
          if (wPow > 0) {
            const dx = x - wind.x, dy = y - wind.y, dd = Math.hypot(dx, dy);
            if (dd < 19) { sp += wPow * (19 - dd) * 0.15; x += dx / (dd + 2) * wPow * 2.6; y += dy / (dd + 2) * wPow * 2.6; }
          }
          const head = u.mode === 'orbit' ? (u.orbitA + u.orbitW * t + Math.PI / 2) : (u.vertical ? (u.v > 0 ? Math.PI / 2 : -Math.PI / 2) : (u.v > 0 ? 0 : Math.PI));
          return { u, x, y, rot: head + 0.18 * Math.sin(t * 0.7 + u.ph) + sp * (u.v > 0 ? 1 : -1) };
        });
        for (const p of pos) {
          const u = p.u, X0 = Math.round(p.x - lx * 2 * s) - u.B, Y0 = Math.round(p.y - ly * 2 * s) - u.B, sx = u.shX, sy = u.shY;
          for (let k = 0; k < sx.length; k++) { const x = X0 + sx[k], y = Y0 + sy[k]; if (x >= 0 && x < n && y >= 0 && y < n) d[y * n + x] = mix(d[y * n + x], GR[0], shadowA); }
        }
        for (const p of pos) umbrella(p.u, p.x, p.y, p.rot);
        // Sub-legendary Rare Find overlays for Rainbow Umbrellas
        if (rf.tier === 1 && pos.length) {
          // Rare · Gold-Tipped Parasol on the grand foreground umbrella
          const gp = pos[pos.length - 1], gx = Math.round(gp.x), gy = Math.round(gp.y);
          const gold1 = hx('#f4c430'), gold2 = hx('#fff498');
          put(g, gx, gy, WHITE); put(g, gx - 1, gy, gold1); put(g, gx + 1, gy, gold1); put(g, gx, gy - 1, gold2); put(g, gx, gy + 1, gold1);
          const ribsG = gp.u.ribs, SEGG = TAU / ribsG;
          for (let q = 0; q < ribsG; q++) {
            const a = gp.rot + q * SEGG;
            const tx0 = Math.round(gp.x + Math.cos(a) * (gp.u.r + 0.5)), ty0 = Math.round(gp.y + Math.sin(a) * (gp.u.r + 0.5));
            put(g, tx0, ty0, (q + Math.floor(t * 5)) % 2 === 0 ? gold2 : gold1);
          }
          const spA = t * 2.2;
          put(g, Math.round(gp.x + Math.cos(spA) * 3.5), Math.round(gp.y + Math.sin(spA) * 3.5), WHITE);
        } else if (rf.tier === 2) {
          // Secret · Raincoat Corgi trotting cheerfully in a bright yellow raincoat across the wet cobbles!
          const cx0 = ((t * 5.2 + 9) % (n + 12)) - 6;
          const cy0 = Math.round(n * 0.5 + Math.sin(t * 1.4) * 9);
          const step = Math.floor(t * 9) & 1;
          const cCoat = hx('#f6c828'), cHi = hx('#fff088'), cFur = hx('#d87e34'), cWht = WHITE;
          // Tiny splash puddle halo under paws
          put(g, cx0 - 2, cy0 + 2, mix(PD[2], WHITE, 0.5)); put(g, cx0 + 1, cy0 + 2, mix(PD[2], WHITE, 0.5));
          // Yellow raincoat body (top-down)
          put(g, cx0 - 2, cy0, cWht); // fluffy corgi bum
          put(g, cx0 - 1, cy0 - 1, cCoat); put(g, cx0, cy0 - 1, cHi); put(g, cx0 + 1, cy0 - 1, cCoat);
          put(g, cx0 - 1, cy0, cCoat); put(g, cx0, cy0, cHi); put(g, cx0 + 1, cy0, cCoat);
          put(g, cx0 - 1, cy0 + 1, cCoat); put(g, cx0, cy0 + 1, cCoat); put(g, cx0 + 1, cy0 + 1, cCoat);
          // Corgi head + big perked ears + tiny wagging paws
          put(g, cx0 + 2, cy0 - 1, cFur); put(g, cx0 + 2, cy0, cWht); put(g, cx0 + 2, cy0 + 1, cFur);
          put(g, cx0 + 3, cy0, hx('#1c141c')); // nose
          put(g, cx0 + 1, cy0 - 2, cFur); put(g, cx0 + 1, cy0 + 2, cFur); // perked ears
          put(g, cx0 - 2, cy0 + (step ? -1 : 1), cWht);
        }

        // Droplets flung off twirled umbrellas
        for (const u of ums) for (let k = u.drops.length - 1; k >= 0; k--) {
          const q = u.drops[k], a = t - q.t0; if (a > 0.72) { u.drops.splice(k, 1); continue; }
          const rr = u.r + 1 + a * 16 * s, ang = q.a + a * 2.2;
          const x = q.x + Math.cos(ang) * rr, y = q.y + Math.sin(ang) * rr;
          put(g, x, y, mix(rainC, q.c || WHITE, 0.45)); put(g, x - Math.cos(ang + 1.2), y - Math.sin(ang + 1.2), rainC);
        }
        // Wind swirl visual when dragging
        if (wPow > 0) {
          for (let q = 0; q < 9; q++) {
            const a = t * 5.2 + q * TAU / 9, rr = 2.8 + (q % 3) * 3.4;
            const wx = wind.x + Math.cos(a) * rr, wy = wind.y + Math.sin(a) * rr;
            if (wx >= 0 && wy >= 0 && wx < n && wy < n) {
              d[Math.floor(wy) * n + Math.floor(wx)] = mix(d[Math.floor(wy) * n + Math.floor(wx)], mix(rainC, WHITE, 0.55), 0.7 * wPow);
            }
          }
        }
        // Double rainbow mist arc chase detail
        for (let k = 0; k < rbIdx.length; k++) d[rbIdx[k]] = addL(d[rbIdx[k]], rbCol[k], 0.16);
        // Cherry petals (Cherry Mist)
        for (const P0 of petals) {
          const x = ((P0.x0 + t * 5 + Math.sin(t * 2 + P0.ph) * 2.5) % n + n) % n;
          const y = ((P0.y0 + P0.v * t) % n + n) % n;
          put(g, x, y, P0.c);
        }
        // Rain streaks (deflected slightly by wind vortex)
        const slant = 0.35 + (wPow > 0 ? Math.sin(t * 4) * 0.25 * wPow : 0);
        for (const S of streaks) {
          const y = ((S.y0 + S.v * t) % (n + 6)) - 3, x = ((S.x0 - S.v * slant * t) % n + n) % n;
          for (let q = 0; q < S.len; q++) { const xx = Math.floor(x + q * slant), yy = Math.floor(y - q); if (xx >= 0 && yy >= 0 && xx < n && yy < n) d[yy * n + xx] = mix(d[yy * n + xx], rainC, q === 0 ? 0.5 : 0.3); }
        }
      };
    },
  });

  // ================================================================ 2. Sledging Hill
  const SH_SKIES = {
    Sunset: { sky: pal(['#2a2a5c', '#3c3470', '#583e7e', '#86508a', '#bc6a84', '#e88c76', '#f8b874']), amb: hx('#3a3a6e'), key: hx('#ffb070'), lit: 0.8, snow: pal(['#3a3c6e', '#545487', '#76709e', '#a08cb2', '#d2aab8', '#f6d2c4']), far: hx('#8a6a9a'), stars: 0, sun: 0.42 },
    Afternoon: { sky: pal(['#5c86c6', '#6e96ce', '#84a8d6', '#9cbadc', '#b6cce0', '#d2dce2', '#ece6dc']), amb: hx('#5e70a8'), key: hx('#fff0d6'), lit: 1, snow: pal(['#6474a6', '#8494c0', '#a8b4d4', '#cad2e4', '#e8ecf2', '#fffcf6']), far: hx('#9aaacc'), stars: 0, sun: 0.3 },
    Dusk: { sky: pal(['#141c44', '#1c2656', '#283468', '#38447a', '#4e5a8c', '#6c739c', '#8e8aa6']), amb: hx('#1e2850'), key: hx('#ffc070'), lit: 0.55, snow: pal(['#1e2852', '#2c3866', '#42507e', '#5e6a96', '#8488b2', '#b0b0cc']), far: hx('#3e4a76'), stars: 6, sun: 0.12 },
    Midnight: { sky: pal(['#080c24', '#0c1230', '#121a3c', '#182248', '#202c54', '#2a3660']), amb: hx('#121a3c'), key: hx('#ffbc60'), lit: 0.44, snow: pal(['#141c3c', '#1e2a4e', '#2c3a62', '#425278', '#5e7092', '#8494b0']), far: hx('#222c52'), stars: 16, sun: 0, moon: hx('#e6e2c8') },
    Aurora: { sky: pal(['#0a122a', '#101a38', '#162448', '#1e3058', '#283e66', '#344c74']), amb: hx('#182a4c'), key: hx('#78e8d8'), lit: 0.62, snow: pal(['#162646', '#22385c', '#344e74', '#4e6c90', '#7498b4', '#a8ccd8']), far: hx('#24385c'), stars: 10, sun: 0, aurora: true },
    Alpenglow: { sky: pal(['#2c1c48', '#4a265c', '#74346c', '#a84874', '#d86678', '#f49080', '#ffc498']), amb: hx('#482656'), key: hx('#ffa478'), lit: 0.84, snow: pal(['#3e2452', '#5e3668', '#864e80', '#b47096', '#de9cb0', '#ffccd4']), far: hx('#9a527c'), stars: 0, sun: 0.48 },
  };
  const COATS = ['#d83a34', '#f0b030', '#3a78d8', '#3ea05a', '#e0609a', '#f07a2a', '#8a5ad0', '#2aa8a8'];
  const SH_HOUSES = { Red: '#9a3c34', Blue: '#3e5e8e', Cream: '#cdb88e', Green: '#4a6e58' };
  const RIDER = [
    '..bb...',
    '.hhhh..',
    'hhhhhh.',
    'HHHHHH.',
    '.ssse..',
    '.ffff..',
    'cccccaa',
    'ccccc..',
    '.llllkk',
  ];
  const WALK = [[
    '..bb.',
    '.hhhh',
    'hhhhh',
    'HHHHH',
    '.ess.',
    '.fff.',
    'ccccc',
    'cccca',
    'cccc.',
    '.l.l.',
    'kk.kk',
  ], [
    '..bb.',
    '.hhhh',
    'hhhhh',
    'HHHHH',
    '.ess.',
    '.fff.',
    'ccccc',
    'cccca',
    'cccc.',
    '.ll..',
    '.kk..',
  ]];
  const SLED = {
    Wooden: ['.......r', 'wwwwwwwr', 'rrrrrrr.'],
    Plastic: ['.......p', 'pppppppp', '.PPPPPP.'],
    Toboggan: ['........r', 'wwwwwwwwr', 'WWWWWWWW.'],
    'Snow Tube': ['.pppppp.', 'ppPPPPpp', '.PPPPPP.'],
  };
  const SLED_PULL = {
    Wooden: ['....rr', 'wwwwwr', 'WWWWW.', '.r..r.', 'rrrrr.'],
    Plastic: ['.....p', 'pppppp', 'PPPPPp', '.PPPP.'],
    Toboggan: ['.....r', 'wwwwwr', 'WWWWW.', 'rrrrr.'],
    'Snow Tube': ['.pppp.', 'ppPPpp', '.PPPP.'],
  };
  const DOG_SPR = [
    ['....cc.', '..ccccc', 'cccccc.', '.c...c.'],
    ['....cc.', '..ccccc', 'cccccc.', 'c.....c'],
  ];

  add({
    name: 'Sledging Hill', countTraits: ["Sky","Sledges","Rare Find"], seed: 0, sizes: [50], fps: 12,
    interactive: 'Tap to launch a turbo sledger or boost one into a jump; hold and drag along the slope to build a snow jump and throw snowballs.',
    recipe: 'A snowy hill at the end of the day: children in bobble hats whizz down on wooden sledges, plastic runners, toboggans or snow tubes past a cottage, snowman, ski jump, pine lodge or windmill, and trudge back up. Tap to launch or boost a rider, or drag to sculpt a jump. In homage to the Sledging Hill collection from Drop 03.',
    make(R, U, g) {
      const { n, d } = g, s = n / 50, seed = R.int(1, 999);
      const leg = legOf(g, 'Sledging Hill', ['Arc-Volt Run', 'Snowglobe Crystal', 'Ember Forge']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');

      const sprR = sprO(RIDER), sprW = WALK.map(sprO);
      const sleds = { Wooden: sprO(SLED.Wooden), Plastic: sprO(SLED.Plastic), Toboggan: sprO(SLED.Toboggan), 'Snow Tube': sprO(SLED['Snow Tube']) };
      const pulls = { Wooden: sprO(SLED_PULL.Wooden), Plastic: sprO(SLED_PULL.Plastic), Toboggan: sprO(SLED_PULL.Toboggan), 'Snow Tube': sprO(SLED_PULL['Snow Tube']) };
      const sprDog = DOG_SPR.map(sprO);

      // ======================== LEGENDARY MODES ========================
      if (leg) {
        const LR = leg.R, lseed = LR.int(1, 999);
        const bg = K.layer(n);
        const bursts = [], ramp = { x: -99, y: -99, t: -9 };

        if (leg.id === 0) {
          // ---- LEGENDARY 1: ARC-VOLT RUN (Tron-like · Arc-Lightning Grid) ----
          for (let q = 0; q < 7; q++) LR();
          const voltK = LR.pick(['Violet Surge', 'Cyber Magenta', 'Overdrive Gold']);
          const landK = LR.pick(['Tesla Spire', 'Cyber Gate', 'Laser Peaks']);
          const trlK = LR.pick(['Hard-Light Wall', 'Arc Sparks', 'Data Stream']);
          T(g, 'Voltage', voltK); T(g, 'Landmark', landK); T(g, 'Sled Trail', trlK);
          const AV = {
            'Violet Surge': {
              sky: pal(['#040616', '#080b26', '#10143c', '#1b1d56']),
              hull: pal(['#05081a', '#0a102c', '#121a44']),
              cyan: pal(['#104c78', '#1a96d8', '#30ebff', '#ccfdff']),
              arc: pal(['#44147a', '#8c2ee0', '#cf60ff', '#f8d2ff']),
              ink: hx('#040512'),
            },
            'Cyber Magenta': {
              sky: pal(['#0a0518', '#14092a', '#220f42', '#34165c']),
              hull: pal(['#0a061a', '#140c2e', '#201446']),
              cyan: pal(['#0e4e76', '#1a9cd8', '#32eeff', '#d0feff']),
              arc: pal(['#6c124c', '#c82684', '#ff54ba', '#ffd4f2']),
              ink: hx('#070412'),
            },
            'Overdrive Gold': {
              sky: pal(['#05081a', '#0a102c', '#121b44', '#1d285e']),
              hull: pal(['#060a1c', '#0c1430', '#142048']),
              cyan: pal(['#0e4e78', '#1a98dc', '#32ecff', '#ccfeff']),
              arc: pal(['#78380e', '#d67418', '#ffba2e', '#fff4a8']),
              ink: hx('#040714'),
            },
          }[voltK];

          const yh = Math.round(n * 0.54), y0 = n * LR.range(0.26, 0.32), y1 = n * 0.86, xa = n * 0.04, xb = n * 0.92, lflip = LR.bool();
          const Hf = x => { const u = clamp((x - xa) / (xb - xa), 0, 1); return y0 + (y1 - y0) * (0.4 * u + 0.6 * u * u * (3 - 2 * u)); };
          // Pitch-dark tinted cyber-void sky
          grad(bg, 0, yh + 1, AV.sky);
          // Subtle cyber-grid stars / data motes in deep void
          for (let k = 0; k < 24; k++) {
            const sx = Math.floor(K.hash(k, 1, lseed) * n), sy = Math.floor(K.hash(k, 2, lseed) * (yh - 5));
            put(bg, sx, sy, k % 3 === 0 ? AV.arc[2] : AV.cyan[2]);
          }
          // Glowing wireframe mountain horizon
          for (let x = 0; x < n; x++) {
            const p1 = Math.max(0, 8 - Math.abs(x - 14) * 0.72), p2 = Math.max(0, 10 - Math.abs(x - 32) * 0.65), p3 = Math.max(0, 7 - Math.abs(x - 45) * 0.8);
            const top = Math.round(yh - Math.max(2, p1, p2, p3));
            for (let y = top; y < yh; y++) {
              const ridge = y === top;
              const wire = !ridge && ((x % 7 === 0) || (y === yh - 4));
              put(bg, x, y, ridge ? AV.arc[2] : wire ? AV.arc[0] : AV.hull[0]);
            }
          }
          // True 1-point perspective Tron neon grid across the valley floor
          const vpX = Math.round(n * 0.68);
          for (let y = yh; y < n; y++) for (let x = 0; x < n; x++) bg.d[y * n + x] = AV.hull[0];
          // Glowing horizon laser beam
          for (let x = 0; x < n; x++) { put(bg, x, yh, AV.cyan[3]); put(bg, x, yh - 1, AV.arc[1]); put(bg, x, yh + 1, AV.cyan[1]); }
          for (const gy of [yh + 2, yh + 5, yh + 9, yh + 14, yh + 20]) if (gy < n) for (let x = 0; x < n; x++) put(bg, x, gy, gy === yh + 2 ? AV.cyan[2] : AV.cyan[1]);
          for (let k = -6; k <= 6; k++) line(bg, vpX, yh, vpX + k * 14, n - 1, k === 0 ? AV.arc[2] : AV.cyan[0]);

          // Iconic Tron valley landmark (Tesla Spire / Cyber Gate / Laser Peaks)
          let arcOriginX = Math.round(n * 0.74), arcOriginY = yh - 14;
          if (landK === 'Tesla Spire') {
            const px = Math.round(n * 0.74), py = yh + 2;
            arcOriginX = px; arcOriginY = py - 18;
            line(bg, px - 5, py, px, py - 17, AV.cyan[2]); line(bg, px + 5, py, px, py - 17, AV.cyan[2]);
            line(bg, px, py, px, py - 17, AV.arc[2]);
            for (const [dy, hw] of [[4, 5], [8, 4], [12, 3], [15, 2]]) rect(bg, px - hw, py - dy, hw * 2 + 1, 1, dy === 15 ? WHITE : AV.cyan[3]);
            K.ell(bg, px, py - 18, 2.3, 2.3, () => AV.arc[3]); put(bg, px, py - 18, WHITE);
          } else if (landK === 'Cyber Gate') {
            const gx = Math.round(n * 0.72), gy = yh + 3;
            arcOriginX = gx; arcOriginY = gy - 14;
            rect(bg, gx - 9, gy - 13, 3, 14, AV.hull[1]); rect(bg, gx + 7, gy - 13, 3, 14, AV.hull[1]);
            rect(bg, gx - 9, gy - 15, 19, 3, AV.hull[1]);
            line(bg, gx - 9, gy - 15, gx + 9, gy - 15, AV.cyan[3]); line(bg, gx - 9, gy - 13, gx + 9, gy - 13, AV.arc[2]);
            line(bg, gx - 9, gy - 15, gx - 9, gy, AV.cyan[2]); line(bg, gx + 9, gy - 15, gx + 9, gy, AV.cyan[2]);
            line(bg, gx - 7, gy - 12, gx - 7, gy, AV.arc[2]); line(bg, gx + 7, gy - 12, gx + 7, gy, AV.arc[2]);
            for (let y = gy - 12; y < gy; y += 2) for (let x = gx - 6; x <= gx + 6; x++) bg.d[y * n + x] = addL(bg.d[y * n + x], AV.arc[1], 0.35);
          } else {
            // Laser Peaks + segmented neon synth horizon orb
            const sx = Math.round(n * 0.74), sy = yh - 11;
            arcOriginX = sx; arcOriginY = sy;
            K.ell(bg, sx, sy, 6.5, 6.5, (x, y) => ((y % 2 === 0 && y > sy) ? AV.sky[1] : y < sy - 1 ? AV.arc[3] : AV.arc[2]));
            for (const [px, bh] of [[n * 0.58, 12], [n * 0.80, 14]]) {
              for (let q = 0; q < bh; q++) {
                const hw = Math.round(q * 0.65), yy = yh - bh + q;
                for (let x = Math.round(px - hw); x <= Math.round(px + hw); x++) {
                  const edge = x === Math.round(px - hw) || x === Math.round(px + hw);
                  put(bg, x, yy, edge ? AV.cyan[3] : x === Math.round(px) ? AV.arc[2] : (q % 3 === 0 ? AV.hull[2] : AV.hull[0]));
                }
              }
            }
          }

          // Main cyber-slope hull with blazing laser track rail & neon grid ribs
          for (let x = 0; x < n; x++) {
            const top = Math.round(Hf(x));
            for (let y = top; y < n; y++) {
              const z = y - top;
              let c = AV.hull[0];
              if (z === 0) c = WHITE;
              else if (z === 1) c = AV.cyan[3];
              else if (z === 2) c = AV.cyan[1];
              else if (z === 7 || z === 14 || z === 22) c = (x % 2 === 0) ? AV.cyan[1] : AV.arc[1];
              else if (x % 7 === 0 && z > 2) c = AV.cyan[0];
              else if (z > 2 && z < 7 && ((x + z) % 9 === 0)) c = AV.hull[2];
              bg.d[y * n + x] = c;
            }
          }

          const xTop = n * 0.08, xEnd = n * 0.80, DZR = 6, DZW = 0.5, RIDE = 2.8, STOP = 0.75, SIT = 0.65, walkV = 3.5, WALKT = (xEnd - xTop) / walkV, CYC = RIDE + STOP + WALKT + SIT;
          const makeKid = (k, t0) => {
            const neon = (k & 1) ? AV.arc : AV.cyan;
            const alt = (k & 1) ? AV.cyan : AV.arc;
            return {
              t0, boost: -9, neon, alt,
              map: { b: WHITE, h: neon[3], H: neon[2], s: AV.hull[2], e: WHITE, f: alt[3], c: neon[1], a: neon[3], l: AV.hull[2], k: WHITE, o: AV.ink },
              sled: sleds.Plastic, pull: pulls.Plastic,
              smap: { p: WHITE, P: neon[2], o: AV.ink },
            };
          };
          const kids = [0, 1, 2].map(k => makeKid(k, [-1.4, -0.45, -CYC * 0.55][k] + LR.range(-0.2, 0.2)));
          const where = (kd, t) => {
            const tau = (((t - kd.t0) % CYC) + CYC) % CYC;
            if (tau < RIDE) { const u = tau / RIDE, e = 0.15 * u + 0.85 * u * u * (3 - 2 * u); return { st: 'ride', x: xTop + (xEnd - xTop) * e, dz: DZR, v: 20 * u * (1 - u) + 4 }; }
            if (tau < RIDE + STOP) { const u = (tau - RIDE) / STOP; return { st: u < 0.5 ? 'stop' : 'turn', x: xEnd, dz: DZR + (DZW - DZR) * Math.max(0, u * 2 - 1), v: 0 }; }
            if (tau < RIDE + STOP + WALKT) { const a = tau - RIDE - STOP; return { st: 'walk', x: xEnd - a * walkV, dz: DZW, v: -walkV, step: Math.floor(a * 4) & 1 }; }
            return { st: 'sit', x: xTop, dz: DZW + (DZR - DZW) * ((tau - RIDE - STOP - WALKT) / SIT), v: 0 };
          };
          // Helper to draw a crisp crackling plasma arc between two points
          const drawArc = (x0, y0, x1, y1, tick, glowC, coreC, segs = 6, amp = 3.2) => {
            let px = x0, py = y0;
            for (let q = 1; q <= segs; q++) {
              const f = q / segs;
              const jx = q === segs ? 0 : (K.hash(q, tick, lseed) - 0.5) * amp;
              const jy = q === segs ? 0 : (K.hash(q + 17, tick, lseed + 5) - 0.5) * amp;
              const nx = x0 + (x1 - x0) * f + jx, ny = y0 + (y1 - y0) * f + jy;
              line(g, px, py + 1, nx, ny + 1, glowC);
              line(g, px, py, nx, ny, coreC);
              px = nx; py = ny;
            }
          };
          const sparks = Array.from({ length: 18 }, (_, k) => ({ x0: LR() * n, y0: LR() * yh, v: LR.range(8, 16), ph: LR() * TAU, c: k & 1 ? AV.cyan[3] : AV.arc[3] }));
          const flipRowAV = () => { for (let y = 0; y < n; y++) { const o = y * n; for (let x = 0; x < n >> 1; x++) { const a = d[o + x]; d[o + x] = d[o + n - 1 - x]; d[o + n - 1 - x] = a; } } };

          return (t) => {
            for (const tp of g.input.taps()) {
              const tx = (lflip ? 1 - tp.x : tp.x) * n, ty = tp.y * n;
              bursts.push({ x: tx, y: ty, t0: t }); if (bursts.length > 6) bursts.shift();
              if (kids.length < 7) kids.push(makeKid(kids.length, t)); else kids[kids.length - 1].boost = t;
            }
            if (g.input.down && g.input.inside) { ramp.x = (lflip ? 1 - g.input.x : g.input.x) * n; ramp.y = g.input.y * n; ramp.t = t; }
            const rPow = clamp(1 - (t - ramp.t) * 1.1, 0, 1);

            d.set(bg.d);
            // Crackling electric plasma arcs across the cyber-void!
            const tick = Math.floor(t * 7);
            drawArc(arcOriginX, arcOriginY, 6 + (tick * 7) % 18, 2 + (tick * 5) % 6, tick, AV.arc[2], WHITE, 6, 3.6);
            drawArc(arcOriginX, arcOriginY, n - 3, 4 + (tick * 3) % 10, tick + 13, AV.cyan[2], AV.cyan[3], 5, 2.8);
            if ((tick & 1) === 0) drawArc(10, 4, 28, yh - 3, tick + 29, AV.arc[1], AV.arc[3], 5, 3.2);

            // Drifting neon data sparks in the sky
            for (const S of sparks) {
              const x = ((S.x0 - S.v * t * 0.5) % n + n) % n, y = (S.y0 + Math.sin(t * 2 + S.ph) * 1.5 + yh) % yh;
              put(g, x, y, S.c);
            }
            // Interactive hard-light neon jump ramp
            if (rPow > 0) {
              const rx = Math.round(ramp.x), gy = Math.round(Hf(rx) + DZR);
              for (let dx = -5; dx <= 5; dx++) {
                const hh = Math.round((1 - Math.abs(dx) / 6) * 5 * rPow);
                for (let q = 0; q <= hh; q++) put(g, rx + dx, gy - q, q === hh ? WHITE : q === hh - 1 ? AV.cyan[3] : AV.arc[2]);
              }
              drawArc(rx - 4, gy - 4, rx + 4, gy - 5, tick + 41, AV.arc[2], WHITE, 3, 2);
            }
            // Light-sledders & hard-light trails!
            for (const kd of kids) {
              const p = where(kd, t), gy = Math.round(Hf(p.x) + p.dz);
              if (p.st === 'walk' || p.st === 'turn') {
                const wx = Math.round(p.x), sp = sprW[p.st === 'walk' ? p.step : 0];
                K.blit(g, sp, wx, gy - sp.h + 1, kd.map);
                line(g, wx + sp.w - 2, gy - 4, wx + sp.w + 4, Math.round(Hf(wx + sp.w + 4) + p.dz) - 2, kd.neon[3]);
                K.blit(g, kd.pull, wx + sp.w + 3, Math.round(Hf(wx + sp.w + 5) + p.dz) - kd.pull.h + 1, kd.smap, true);
              } else {
                const bAge = t - kd.boost, bAir = (bAge >= 0 && bAge < 0.75) ? Math.round(Math.sin(bAge / 0.75 * Math.PI) * 5.5) : 0;
                const air = Math.max(bAir, (rPow > 0 && Math.abs(p.x - ramp.x) < 8) ? Math.round(Math.cos((p.x - ramp.x) / 8 * Math.PI / 2) * 6.5 * rPow) : 0);
                const xr = Math.round(p.x) + 4, ry = Math.round(Hf(xr - 4) + p.dz) - kd.sled.h - sprR.h + 4 - air;
                // Signature Tron trail behind speeding light-sleds
                if (p.st === 'ride') {
                  const tLen = Math.min(18, Math.round((p.x - xTop) * 0.9));
                  for (let q = 1; q <= tLen; q++) {
                    const tx = xr - 7 - q, ty = Math.round(Hf(tx) + p.dz) - 1;
                    const f = 1 - q / (tLen + 1);
                    if (trlK === 'Hard-Light Wall') {
                      put(g, tx, ty, f > 0.45 ? WHITE : kd.neon[3]);
                      put(g, tx, ty - 1, f > 0.35 ? kd.neon[2] : kd.neon[1]);
                      put(g, tx, ty - 2, f > 0.5 ? kd.alt[2] : kd.neon[0]);
                    } else if (trlK === 'Arc Sparks') {
                      const jy = ((Math.floor(t * 14) + q * 3) % 3) - 1;
                      put(g, tx, ty - 1 + jy, f > 0.5 ? WHITE : kd.alt[3]);
                      if (q % 2 === 0) put(g, tx, ty - 2 - jy, kd.neon[2]);
                    } else {
                      if ((q + Math.floor(t * 10)) % 3 !== 0) {
                        put(g, tx, ty, kd.neon[3]); put(g, tx, ty - 2, f > 0.4 ? kd.alt[2] : kd.neon[1]);
                      }
                    }
                  }
                }
                K.blit(g, kd.sled, xr - kd.sled.w, Math.round(Hf(xr - 4) + p.dz) - kd.sled.h + 1 - air, kd.smap);
                K.blit(g, sprR, xr - 8, ry, kd.map);
                for (let q = 1; q <= 4; q++) put(g, xr - 6 - q, ry + 6 + ((Math.floor(t * 10) + q) & 1), q === 1 ? WHITE : kd.alt[3]);
              }
            }
            for (let k = bursts.length - 1; k >= 0; k--) {
              const B = bursts[k], a = t - B.t0; if (a > 0.85) { bursts.splice(k, 1); continue; }
              ring(g, B.x, B.y, 1.2 + a * 12, AV.cyan[3], 0.9 * (1 - a / 0.85));
              for (let q = 0; q < 8; q++) { const ang = q * TAU / 8 + a * 2; put(g, B.x + Math.cos(ang) * (2 + a * 12), B.y + Math.sin(ang) * (2 + a * 12), q & 1 ? WHITE : AV.arc[3]); }
            }
            if (lflip) flipRowAV();
          };
        }

        if (leg.id === 1) {
          // ---- LEGENDARY 2: SNOWGLOBE CRYSTAL ----
          const baseK = LR.pick(['Mahogany Brass', 'Midnight Silver', 'Delft Porcelain']);
          const glitK = LR.pick(['Gold Leaf', 'Frost Opal', 'Rose Quartz']);
          const miniK = LR.pick(['Alpine Chalet', 'Clock Tower', 'Twin Pines']);
          T(g, 'Base', baseK); T(g, 'Glitter', glitK); T(g, 'Miniature', miniK);
          const BP = {
            'Mahogany Brass': { room: pal(['#160e18', '#221424', '#2e1c2e']), base: pal(['#421e18', '#683024', '#8e4834']), trim: pal(['#a87a2c', '#deb048', '#ffe48a']), sky: pal(['#16224a', '#24366a', '#3a508a', '#5e70a8']), snow: pal(['#5e729e', '#8aa0c4', '#bccce2', '#edf4fa']) },
            'Midnight Silver': { room: pal(['#0c1020', '#141a30', '#1c2440']), base: pal(['#1c243a', '#2e3a58', '#465678']), trim: pal(['#8a9ab2', '#bccae0', '#eef4ff']), sky: pal(['#0c1434', '#16224e', '#24366c', '#3c528e']), snow: pal(['#485e8c', '#748eb8', '#a8bede', '#e4f0fc']) },
            'Delft Porcelain': { room: pal(['#161a26', '#222838', '#2e364a']), base: pal(['#2c487c', '#466ca8', '#cfd8e4']), trim: pal(['#30508c', '#c8d4e4', '#f6f8fc']), sky: pal(['#203464', '#34528c', '#5878b2', '#94aed2']), snow: pal(['#667ca6', '#92a8cc', '#c2d2e8', '#f2f6fc']) },
          }[baseK];
          const GLIT = { 'Gold Leaf': pal(['#d89c2c', '#f8d25c', '#fff4b4']), 'Frost Opal': pal(['#62c6e8', '#a8ecff', '#eefcff']), 'Rose Quartz': pal(['#dc7298', '#f8a8c4', '#ffe4ee']) }[glitK];
          const cx = n * 0.5, cy = n * 0.44, R0 = 20.5, dDir = LR.bool() ? 1 : -1;
          const inDome = new Uint8Array(n * n);
          const gHf = x => cy + 2 + (dDir > 0 ? (x - (cx - 16)) : ((cx + 16) - x)) * 0.32;
          // Cozy dark room background
          grad(bg, 0, n, BP.room);
          // Glass dome interior
          for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
            const dx = x + 0.5 - cx, dy = y + 0.5 - cy, dd = Math.hypot(dx, dy);
            if (dd > R0 + 1.2) continue;
            if (dd > R0 - 0.3) { bg.d[y * n + x] = mix(BP.trim[1], hx('#b8dcff'), 0.5); continue; }
            inDome[y * n + x] = 1;
            const sy = clamp((y - (cy - R0)) / (R0 * 1.4), 0, 1);
            const si = clamp(Math.floor(sy * BP.sky.length), 0, BP.sky.length - 1);
            bg.d[y * n + x] = BP.sky[si];
          }
          // Miniature landmark inside the dome
          const mx = Math.round(cx + dDir * 6), my = Math.round(cy + 3);
          if (miniK === 'Alpine Chalet') {
            rect(bg, mx - 4, my - 4, 8, 5, hx('#8c3c30'));
            for (let q = 0; q < 4; q++) rect(bg, mx - 5 + q, my - 5 - q, 10 - q * 2, 1, BP.snow[3]);
            rect(bg, mx - 2, my - 3, 2, 2, hx('#ffe088')); rect(bg, mx + 1, my - 3, 2, 2, hx('#ffe088'));
          } else if (miniK === 'Clock Tower') {
            rect(bg, mx - 2, my - 10, 5, 11, hx('#7a6258'));
            for (let q = 0; q < 4; q++) rect(bg, mx - 3 + q, my - 11 - q, 7 - q * 2, 1, BP.snow[3]);
            rect(bg, mx - 1, my - 8, 3, 3, hx('#ffea9c')); put(bg, mx, my - 7, hx('#181828'));
          } else {
            for (const [px, ph] of [[mx - 3, 9], [mx + 3, 11]]) {
              for (let q = 0; q < ph; q++) rect(bg, px - Math.floor(q * 0.35), my - ph + q, Math.floor(q * 0.7) + 1, 1, q % 3 === 0 ? BP.snow[3] : hx('#245044'));
            }
          }
          // Miniature snowy hill inside dome
          for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
            if (!inDome[y * n + x]) continue;
            const hy = gHf(x);
            if (y >= hy) bg.d[y * n + x] = y - hy < 1.5 ? BP.snow[3] : y - hy < 5 ? BP.snow[2] : BP.snow[1];
          }
          // Ornate pedestal base
          for (let y = Math.round(cy + R0 - 4); y < n - 1; y++) {
            const z = (y - (cy + R0 - 4)) / (n - 1 - (cy + R0 - 4));
            const hw = Math.round(13 + z * 5);
            for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
              if (x < 0 || x >= n) continue;
              const isRim = y === Math.round(cy + R0 - 4) || y === n - 2;
              bg.d[y * n + x] = isRim ? BP.trim[1] : x < cx - hw + 3 ? BP.base[0] : x > cx + hw - 4 ? BP.base[2] : BP.base[1];
            }
          }
          rect(bg, Math.round(cx - 5), n - 6, 10, 3, BP.trim[1]); rect(bg, Math.round(cx - 4), n - 5, 8, 1, BP.trim[2]);
          // Glass specular arc coordinates
          const glassHi = [];
          for (let a = 3.5; a < 4.55; a += 0.05) glassHi.push([Math.round(cx + Math.cos(a) * (R0 - 2.2)), Math.round(cy + Math.sin(a) * (R0 - 2.2))]);
          const glitters = Array.from({ length: 44 }, (_, k) => ({ a: LR() * TAU, r: LR.range(2, R0 - 2.5), v: LR.range(2, 4.5), ph: LR() * TAU, c: GLIT[k % 3] }));
          const miniRiders = [0, 1].map(k => ({ t0: k * 1.9, c: hx(COATS[(k * 3 + lseed) % COATS.length]), sc: hx(COATS[(k * 3 + 2 + lseed) % COATS.length]) }));
          let shakeT = -9;

          return (t) => {
            for (const tp of g.input.taps()) { shakeT = t; bursts.push({ x: tp.x * n, y: tp.y * n, t0: t }); if (bursts.length > 6) bursts.shift(); }
            if (g.input.down && g.input.inside) shakeT = t;
            const shPow = clamp(1 - (t - shakeT) * 0.75, 0, 1);

            d.set(bg.d);
            // Tiny sledgers zipping down inside the glass dome
            for (const mr of miniRiders) {
              const u = ((t + mr.t0) % 3.8) / 3.8;
              const rx = cx + dDir * (-14 + u * 27), ry = gHf(rx) - 1;
              if (rx > cx - 17 && rx < cx + 17 && inDome[clamp(Math.round(ry), 0, n - 1) * n + clamp(Math.round(rx), 0, n - 1)]) {
                put(g, rx - 2, ry, BP.room[0]); put(g, rx + 2, ry, BP.room[0]);
                put(g, rx - 1, ry, BP.trim[0]); put(g, rx, ry, BP.trim[1]); put(g, rx + 1, ry, BP.trim[2]);
                put(g, rx - 1, ry - 1, mr.c); put(g, rx, ry - 1, mr.c); put(g, rx, ry - 2, mr.c);
                put(g, rx, ry - 3, mr.sc); put(g, rx - dDir, ry - 2, mr.sc); put(g, rx - dDir * 2, ry - 2, mr.sc);
              }
            }
            // Swirling crystal glitter inside the dome (accelerates into vortex on tap/drag!)
            for (const G of glitters) {
              const swirl = shPow * (3.5 + (G.r / R0) * 3);
              const ang = G.a + t * 0.35 + swirl * Math.sin(t * 2.5 + G.ph);
              const gx = cx + Math.cos(ang) * G.r;
              const gy = cy + Math.sin(ang) * (G.r * 0.65) + (((G.ph * 4 + t * G.v * (1 - shPow * 0.6)) % (R0 * 1.4)) - R0 * 0.7) * (1 - shPow * 0.7);
              const ix = Math.round(gx), iy = Math.round(gy);
              if (ix >= 0 && iy >= 0 && ix < n && iy < n && inDome[iy * n + ix]) d[iy * n + ix] = mix(d[iy * n + ix], G.c, 0.85);
            }
            // Glass specular highlights on top
            for (const [hx0, hy0] of glassHi) put(g, hx0, hy0, mix(BP.sky[3], WHITE, 0.65));
            for (let k = bursts.length - 1; k >= 0; k--) {
              const B = bursts[k], a = t - B.t0; if (a > 0.9) { bursts.splice(k, 1); continue; }
              ring(g, clamp(B.x, cx - 12, cx + 12), clamp(B.y, cy - 12, cy + 12), 1 + a * 11, GLIT[2], 0.8 * (1 - a / 0.9), 1, inDome);
            }
          };
        }

        // ---- LEGENDARY 3: EMBER FORGE ----
        const magK = LR.pick(['Molten Gold', 'Plasma Blue', 'Amethyst Rift']);
        const terK = LR.pick(['Forge Tower', 'Lava Arch', 'Obsidian Spires']);
        const atmK = LR.pick(['Rising Embers', 'Meteor Fall', 'Ash Squall']);
        T(g, 'Magma', magK); T(g, 'Terrain', terK); T(g, 'Atmosphere', atmK);
        const EF = {
          'Molten Gold': { sky: pal(['#160a14', '#26101c', '#401822', '#642426', '#943a24', '#c85c28']), rock: pal(['#140e18', '#221826', '#342436', '#4a3448']), lava: pal(['#c43018', '#f06824', '#ffb438', '#fff098']), ink: hx('#100a14') },
          'Plasma Blue': { sky: pal(['#0a0c1e', '#101834', '#182850', '#243c70', '#345894', '#4e80bc']), rock: pal(['#0e1220', '#182034', '#26324c', '#384868']), lava: pal(['#1c64b8', '#2ea4e8', '#6ee0ff', '#dffcff']), ink: hx('#0a0e1a') },
          'Amethyst Rift': { sky: pal(['#140a20', '#241238', '#3c1c58', '#5c287a', '#863c9a', '#b658b4']), rock: pal(['#140e20', '#221834', '#34264c', '#4c3868']), lava: pal(['#982478', '#d442a8', '#f880d0', '#ffd8f4']), ink: hx('#100a18') },
        }[magK];
        const yh = Math.round(n * 0.56), y0 = n * LR.range(0.25, 0.33), y1 = n * 0.86, xa = n * 0.04, xb = n * 0.92, eflip = LR.bool();
        const Hf = x => { const u = clamp((x - xa) / (xb - xa), 0, 1); return y0 + (y1 - y0) * (0.4 * u + 0.6 * u * u * (3 - 2 * u)); };
        grad(bg, 0, yh + 1, EF.sky);
        // Far volcanic ridge
        for (let x = 0; x < n; x++) {
          const top = Math.round(yh - (3 + 4.5 * Math.abs(Math.sin(x * 0.14 + lseed))));
          for (let y = top; y < yh; y++) put(bg, x, y, y === top ? EF.lava[1] : EF.rock[1]);
        }
        // Lava caldera valley
        for (let y = yh; y < n; y++) for (let x = 0; x < n; x++) bg.d[y * n + x] = (Math.sin(x * 0.3 + y * 0.4 + lseed) > 0.35) ? EF.lava[1] : EF.lava[0];
        // Volcanic landmark
        const lx0 = Math.round(n * LR.range(0.66, 0.76));
        if (terK === 'Forge Tower') {
          rect(bg, lx0 - 5, yh - 10, 10, 15, EF.rock[1]);
          for (let q = 0; q <= 4; q++) rect(bg, lx0 - 6 + q, yh - 11 - q, 12 - q * 2, 1, q === 4 ? EF.lava[2] : EF.rock[2]);
          rect(bg, lx0 + 2, yh - 16, 2, 5, EF.rock[2]);
          rect(bg, lx0 - 2, yh - 8, 4, 4, EF.lava[2]); rect(bg, lx0 - 1, yh - 7, 2, 2, EF.lava[3]);
          rect(bg, lx0 - 2, yh - 1, 4, 5, EF.lava[1]);
        } else if (terK === 'Lava Arch') {
          for (let x = lx0 - 10; x <= lx0 + 10; x++) {
            const u = (x - lx0) / 10, ay = Math.round(yh - 10 * (1 - u * u));
            for (let q = 0; q < 3; q++) put(bg, x, ay + q, q === 0 ? EF.rock[3] : EF.rock[1]);
            if (Math.abs(u) > 0.75) for (let y = ay + 3; y < yh + 6; y++) put(bg, x, y, EF.rock[1]);
          }
        } else {
          for (const [sx, sh] of [[lx0 - 6, 12], [lx0, 16], [lx0 + 6, 10]]) {
            for (let q = 0; q < sh; q++) rect(bg, sx - Math.floor(q * 0.2), yh - sh + q + 4, Math.floor(q * 0.4) + 1, 1, q < 3 ? EF.lava[2] : EF.rock[1]);
          }
        }
        // Obsidian hillside with glowing lava fissures
        const fissure = new Uint8Array(n * n);
        for (let x = 0; x < n; x++) {
          const top = Math.round(Hf(x));
          for (let y = top; y < n; y++) {
            const z = y - top;
            const crack = Math.abs(Math.sin(x * 0.22 - y * 0.28 + lseed)) < 0.08 && z > 3;
            if (crack) { fissure[y * n + x] = 1; bg.d[y * n + x] = EF.lava[1]; }
            else bg.d[y * n + x] = z < 1 ? EF.lava[2] : z < 3 ? EF.rock[3] : z < 9 ? EF.rock[2] : EF.rock[1];
          }
        }
        const xTop = n * 0.07, xEnd = n * 0.80, DZR = 6, DZW = 0.5, RIDE = 2.8, STOP = 0.8, SIT = 0.7, walkV = 3.4, WALKT = (xEnd - xTop) / walkV, CYC = RIDE + STOP + WALKT + SIT;
        const makeKid = (k, t0) => ({ t0, map: { b: EF.lava[3], h: EF.lava[1], H: EF.rock[2], s: hx('#f0b894'), e: EF.ink, f: EF.lava[2], c: k & 1 ? EF.rock[3] : EF.lava[0], a: EF.rock[2], l: EF.rock[1], k: EF.ink, o: EF.ink }, sled: sleds.Wooden, pull: pulls.Wooden, smap: { w: EF.lava[2], W: EF.lava[1], r: EF.lava[3], o: EF.ink } });
        const kids = [0, 1, 2].map(k => makeKid(k, -k * CYC / 3 + LR.range(-0.4, 0.4)));
        const where = (kd, t) => {
          const tau = (((t - kd.t0) % CYC) + CYC) % CYC;
          if (tau < RIDE) { const u = tau / RIDE, e = 0.15 * u + 0.85 * u * u * (3 - 2 * u); return { st: 'ride', x: xTop + (xEnd - xTop) * e, dz: DZR, v: 20 * u * (1 - u) + 4 }; }
          if (tau < RIDE + STOP) { const u = (tau - RIDE) / STOP; return { st: u < 0.5 ? 'stop' : 'turn', x: xEnd, dz: DZR + (DZW - DZR) * Math.max(0, u * 2 - 1), v: 0 }; }
          if (tau < RIDE + STOP + WALKT) { const a = tau - RIDE - STOP; return { st: 'walk', x: xEnd - a * walkV, dz: DZW, v: -walkV, step: Math.floor(a * 4) & 1 }; }
          return { st: 'sit', x: xTop, dz: DZW + (DZR - DZW) * ((tau - RIDE - STOP - WALKT) / SIT), v: 0 };
        };
        const embers = Array.from({ length: 34 }, (_, k) => ({ x0: LR() * n, y0: LR() * n, v: LR.range(5, 11), ph: LR() * TAU, c: EF.lava[1 + (k % 3)] }));

        const flipRowEF = () => { for (let y = 0; y < n; y++) { const o = y * n; for (let x = 0; x < n >> 1; x++) { const a = d[o + x]; d[o + x] = d[o + n - 1 - x]; d[o + n - 1 - x] = a; } } };
        return (t) => {
          for (const tp of g.input.taps()) {
            bursts.push({ x: (eflip ? 1 - tp.x : tp.x) * n, y: tp.y * n, t0: t }); if (bursts.length > 6) bursts.shift();
            if (kids.length < 7) kids.push(makeKid(kids.length, t));
          }
          if (g.input.down && g.input.inside) { ramp.x = (eflip ? 1 - g.input.x : g.input.x) * n; ramp.y = g.input.y * n; ramp.t = t; }
          const rPow = clamp(1 - (t - ramp.t) * 1.1, 0, 1);

          d.set(bg.d);
          // Pulse magma fissures
          const mp = 0.5 + 0.5 * Math.sin(t * 3.2);
          for (let i = 0; i < n * n; i++) if (fissure[i]) d[i] = mix(EF.lava[1], EF.lava[3], mp * 0.7);
          // Rising embers or meteor streaks
          for (const E of embers) {
            if (atmK === 'Meteor Fall') {
              const y = ((E.y0 + E.v * 2.2 * t) % (n + 6)) - 3, x = ((E.x0 - E.v * 1.1 * t) % n + n) % n;
              put(g, x, y, E.c); put(g, x + 1, y - 1, EF.lava[1]);
            } else {
              const y = ((E.y0 - E.v * t) % n + n) % n, x = ((E.x0 + Math.sin(t * 2 + E.ph) * 2 + (atmK === 'Ash Squall' ? t * 4 : 0)) % n + n) % n;
              put(g, x, y, E.c);
            }
          }
          if (rPow > 0) { const rx = Math.round(ramp.x), gy = Math.round(Hf(rx) + DZR); for (let dx = -4; dx <= 4; dx++) { const hh = Math.round((1 - Math.abs(dx) / 5) * 4 * rPow); for (let q = 0; q <= hh; q++) put(g, rx + dx, gy - q, q === hh ? EF.lava[3] : EF.lava[1]); } }
          for (const kd of kids) {
            const p = where(kd, t), gy = Math.round(Hf(p.x) + p.dz);
            if (p.st === 'walk' || p.st === 'turn') {
              const wx = Math.round(p.x), sp = sprW[p.st === 'walk' ? p.step : 0];
              K.blit(g, sp, wx, gy - sp.h + 1, kd.map);
              K.blit(g, kd.pull, wx + sp.w + 2, Math.round(Hf(wx + sp.w + 4) + p.dz) - kd.pull.h + 1, kd.smap, true);
            } else {
              const air = (rPow > 0 && Math.abs(p.x - ramp.x) < 7) ? Math.round(Math.cos((p.x - ramp.x) / 7 * Math.PI / 2) * 6 * rPow) : 0;
              const xr = Math.round(p.x) + 4, ry = Math.round(Hf(xr - 4) + p.dz) - kd.sled.h - sprR.h + 4 - air;
              K.blit(g, kd.sled, xr - kd.sled.w, Math.round(Hf(xr - 4) + p.dz) - kd.sled.h + 1 - air, kd.smap);
              K.blit(g, sprR, xr - 8, ry, kd.map);
              if (p.st === 'ride') for (let q = 0; q < 5; q++) put(g, xr - 9 - q * 1.6, Math.round(Hf(xr - 9 - q) + p.dz) - 1 - (q % 3), EF.lava[2 + (q & 1)]);
            }
          }
          for (let k = bursts.length - 1; k >= 0; k--) {
            const B = bursts[k], a = t - B.t0; if (a > 0.9) { bursts.splice(k, 1); continue; }
            for (let q = 0; q < 10; q++) { const ang = q * TAU / 10; put(g, B.x + Math.cos(ang) * (1.5 + a * 12), B.y + Math.sin(ang) * (1.5 + a * 12) - a * 4, EF.lava[2 + (q & 1)]); }
          }
          if (eflip) flipRowEF();
        };
      }

      // ======================== STANDARD MODE ========================
      const rf = rareOf(g, 'Sledging Hill', 'Golden Toboggan', 'Snow Fox');
      T(g, 'Rare Find', rf.label);
      const E = extraOf(g, 'Sledging Hill');
      const slopeDetK = wchoose(E, g, 'None', [['None', 24], ['Trail Flags', 22], ['Wooden Signpost', 20], ['Snow Fort', 18], ['Pine Fence', 16]]);
      const scarfStyleK = wchoose(E, g, 'Solid', [['Solid', 24], ['Candy Stripe', 22], ['Gold Trim', 20], ['Long Trail', 18], ['Bright Pom', 16]]);
      const skyK = wchoose(R, g, 'Sunset', [['Sunset', 30], ['Afternoon', 22], ['Dusk', 20], ['Midnight', 15], ['Aurora', 8], ['Alpenglow', 5]]);
      const landK = wchoose(R, g, 'Cottage', [['Cottage', 35], ['Snowman', 22], ['Ski Jump', 18], ['Pine Lodge', 15], ['Windmill', 10]]);
      const sledK = wchoose(R, g, 'Wooden', [['Wooden', 35], ['Plastic', 25], ['Mixed', 20], ['Toboggan', 12], ['Snow Tube', 8]]);
      const weathK = wchoose(R, g, 'Snowfall', [['Snowfall', 45], ['Crisp Clear', 20], ['Flurry', 18], ['Lanterns', 12], ['Sled Dog', 5]]);
      const kidsN = g.home ? 3 : R.pick([3, 3, 4, 4]);
      const houseK = choose(R, g, 'Red', Object.keys(SH_HOUSES)), flip = g.home ? false : R.bool(0.35);
      T(g, 'Sky', skyK); T(g, 'Landmark', landK); T(g, 'Sledges', sledK); T(g, 'Weather', weathK);
      T(g, 'Slope Detail', slopeDetK); T(g, 'Gear Style', scarfStyleK);

      const TM = SH_SKIES[skyK], SN = TM.snow, sky = TM.sky, low = sky[sky.length - 1];
      const under = (c, k, m = 4) => mix(c, TM.amb, (1 - TM.lit) * (0.78 - k / m * 0.58));
      const ink = mix(SN[0], hx('#0c0e20'), 0.55);
      const y0 = n * (g.home ? 0.30 : R.range(0.25, 0.35)), y1 = n * 0.86, xa = n * 0.04, xb = n * 0.92, yh = Math.round(n * (g.home ? 0.56 : R.range(0.50, 0.58)));
      const Hf = x => { const u = clamp((x - xa) / (xb - xa), 0, 1); return y0 + (y1 - y0) * (0.4 * u + 0.6 * u * u * (3 - 2 * u)); };
      const Hs = new Float32Array(n + 2); for (let x = 0; x <= n + 1; x++) Hs[x] = Hf(x);
      const ground = (x, dz) => Hf(x) + dz;

      const bg = K.layer(n);
      grad(bg, 0, yh + 1, sky);
      if (TM.sun) K.glow(bg, n * 0.8, yh - 1, 24 * s, TM.key, 5, TM.sun);
      for (let k = 0; k < TM.stars; k++) { const x = Math.floor(K.hash(k, 1, seed) * n), y = Math.floor(K.hash(k, 2, seed) * yh * 0.6); put(bg, x, y, mix(sky[3], WHITE, K.hash(k, 3, seed) > 0.7 ? 0.7 : 0.35)); }
      if (TM.moon) { const mx = n * 0.74, my = n * 0.14; K.glow(bg, mx, my, 9 * s, TM.moon, 3, 0.22); K.ell(bg, mx, my, 3 * s, 3 * s, (x, y, nx) => nx < -0.4 ? shade(TM.moon, 0.85) : TM.moon); }
      const farC = mix(TM.far, low, 0.3), farTop = mix(farC, TM.key, 0.12), treeC = mix(SN[1], TM.amb, 0.4);
      for (let x = 0; x < n; x++) {
        const top = Math.round(yh - (3 + 2 * Math.sin(x * 0.11 / s + seed) + 1.2 * Math.sin(x * 0.29 / s + seed * 2)) * s);
        for (let y = top; y < yh; y++) put(bg, x, y, y === top ? farTop : farC);
      }
      for (let y = yh; y < n; y++) for (let x = 0; x < n; x++) bg.d[y * n + x] = y === yh ? SN[3] : y < yh + 3 ? SN[2] : SN[(Math.sin(x * 0.17 / s + y * 0.4 + seed) > 0.8) ? 2 : 3];
      for (let x = 0; x < n; x++) if (K.hash(x >> 1, 7, seed) < 0.55) { const h = 1 + Math.round(K.hash(x, 8, seed) * 2.4 * s); for (let q = 0; q < h; q++) put(bg, x, yh - q, treeC); }

      const PINE = pal(['#14262a', '#1c3634', '#284a3e', '#3a5e48']).map((c, k) => under(c, k, 3));
      function pine(L, cx, base, h) {
        const tw = h * 0.42;
        rect(L, Math.round(cx) - 1, Math.round(base - h * 0.2), 2, Math.round(h * 0.2) + 1, under(hx('#3a2a26'), 1));
        for (let q = 0; q < 3; q++) {
          const tb = base - h * 0.15 - q * h * 0.26, th = h * 0.42, w = tw * (1 - q * 0.26);
          for (let y = Math.round(tb - th); y <= Math.round(tb); y++) {
            const v = (y - (tb - th)) / th, hw = w * v;
            for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) put(L, x, y, v < 0.28 || (y === Math.round(tb) && (x + q) % 3 !== 0) ? SN[4] : x > cx ? PINE[2] : PINE[1]);
          }
        }
      }

      // ---- Valley Landmark: Cottage, Snowman, Ski Jump, Pine Lodge, or Windmill
      const WIN = pal(['#e0883a', '#ffbe5a', '#ffe49c', '#fff6dc']), warm = skyK !== 'Afternoon';
      let chx = -1, chy = -1, millX = -1, millY = -1, jumpX = -1;
      const hb = yh + Math.round(5 * s);
      if (landK === 'Cottage' || landK === 'Ski Jump') {
        const hw = Math.round(14 * s), hx0 = Math.round(n * (g.home ? 0.66 : R.range(0.60, 0.70))), hh = Math.round(6 * s), roofH = Math.round(6 * s);
        const TL = K.layer(n);
        pine(TL, Math.min(n - 3, hx0 + hw + 3 * s), hb, 11 * s); pine(TL, hx0 - 3 * s, hb - 1, 8 * s);
        K.commit(bg, TL, ink);
        const HL = K.layer(n), WALL = K.tones(under(hx(SH_HOUSES[houseK]), 1));
        for (let y = hb - hh; y < hb; y++) for (let x = hx0; x < hx0 + hw; x++) put(HL, x, y, (y - (hb - hh)) % Math.round(2 * s) === 1 ? WALL[1] : x < hx0 + 2 ? WALL[1] : WALL[2]);
        for (let q = 0; q <= roofH; q++) { const y = hb - hh - q, inset = q - 2; for (let x = Math.round(hx0 + inset); x < Math.round(hx0 + hw - inset); x++) put(HL, x, y, q === 0 ? SN[2] : q < 2 ? SN[3] : x > hx0 + hw / 2 + 1 ? SN[5] : SN[4]); }
        chx = Math.round(hx0 + hw * 0.7); chy = hb - hh - roofH - 3;
        rect(HL, chx, hb - hh - roofH - 1, Math.round(2.5 * s), roofH - 1, WALL[1]); rect(HL, chx - 1, hb - hh - roofH - 2, Math.round(2.5 * s) + 2, 1, SN[5]);
        const WW = Math.round(3 * s), WH = Math.round(3 * s), wins = [[Math.round(hx0 + hw * 0.14), hb - hh + Math.round(1.5 * s)], [Math.round(hx0 + hw * 0.64), hb - hh + Math.round(1.5 * s)]];
        rect(HL, Math.round(hx0 + hw * 0.4), hb - Math.round(4 * s), Math.round(3 * s), Math.round(4 * s), WALL[0]);
        K.commit(bg, HL, ink);
        if (warm) for (const [wx, wy] of wins) shine(bg, halo(n, wx + WW / 2, wy + WH / 2 + 2 * s, 7 * s, 4, 0.8), TM.key, 0.3);
        for (const [wx, wy] of wins) for (let y = 0; y < WH; y++) for (let x = 0; x < WW; x++) put(bg, wx + x, wy + y, warm ? (y === 0 ? WIN[1] : x === 1 ? WIN[3] : WIN[2]) : under(hx('#7a8aa8'), 2));
        if (warm) for (const [wx] of wins) for (let y = hb + 1; y < n; y++) { const z = (y - hb) / (n - hb), half = (1.5 + z * 3) * s, mid = wx + WW / 2; for (let x = Math.round(mid - half); x < mid + half; x++) if (x >= 0 && x < n) bg.d[y * n + x] = addL(bg.d[y * n + x], TM.key, 0.16 * (1 - z)); }
      } else if (landK === 'Pine Lodge') {
        const lx0 = Math.round(n * 0.64), lw = 16, lh = 13;
        const TL = K.layer(n);
        pine(TL, lx0 - 4, hb, 13); pine(TL, lx0 + lw + 3, hb, 12); pine(TL, lx0 - 9, hb - 1, 9);
        K.commit(bg, TL, ink);
        const HL = K.layer(n), WOODL = K.tones(under(hx('#7c4e32'), 1));
        for (let q = 0; q <= lh; q++) {
          const y = hb - q, hw0 = Math.round((lw / 2) * (1 - q / (lh + 1)));
          for (let x = lx0 + (lw >> 1) - hw0; x <= lx0 + (lw >> 1) + hw0; x++) put(HL, x, y, Math.abs(x - (lx0 + (lw >> 1))) >= hw0 - 1 ? SN[5] : (y & 1 ? WOODL[1] : WOODL[2]));
        }
        chx = lx0 + (lw >> 1) + 4; chy = hb - lh + 1;
        rect(HL, chx, hb - lh + 2, 2, 5, WOODL[0]);
        K.commit(bg, HL, ink);
        // Warm A-frame glowing attic triangle & downstairs windows
        const mx = lx0 + (lw >> 1);
        if (warm) shine(bg, halo(n, mx, hb - 5, 10, 4, 0.8), TM.key, 0.34);
        for (let q = 0; q < 4; q++) rect(bg, mx - 2 + Math.floor(q / 2), hb - 7 - q, 5 - Math.floor(q / 2) * 2, 1, warm ? WIN[2 + (q & 1)] : under(hx('#7a8aa8'), 2));
        rect(bg, mx - 3, hb - 4, 2, 3, warm ? WIN[2] : under(hx('#7a8aa8'), 2)); rect(bg, mx + 2, hb - 4, 2, 3, warm ? WIN[2] : under(hx('#7a8aa8'), 2));
      } else if (landK === 'Snowman') {
        const TL = K.layer(n);
        pine(TL, n * 0.56, hb - 1, 10); pine(TL, n * 0.86, hb, 11);
        K.commit(bg, TL, ink);
        // Wooden fence across valley
        const FNC = under(hx('#7a5234'), 1);
        for (let x = Math.round(n * 0.52); x < Math.round(n * 0.90); x++) { put(bg, x, hb - 2, FNC); if (x % 4 === 0) rect(bg, x, hb - 4, 1, 4, FNC); }
        // Jolly snowman in the valley clearing
        const sx = Math.round(n * 0.73), sy = hb + 1;
        const SL = K.layer(n);
        K.ell(SL, sx, sy - 3, 4.2, 3.6, (x, y, nx) => nx > 0.2 ? SN[5] : SN[4]);
        K.ell(SL, sx, sy - 8, 3.1, 2.7, (x, y, nx) => nx > 0.2 ? SN[5] : SN[4]);
        K.ell(SL, sx, sy - 12, 2.2, 2.0, (x, y, nx) => nx > 0.2 ? SN[5] : SN[4]);
        rect(SL, sx - 2, sy - 15, 5, 1, ink); rect(SL, sx - 1, sy - 17, 3, 2, under(hx('#2c3048'), 1));
        rect(SL, sx - 2, sy - 10, 5, 1, under(hx('#d83a34'), 3)); put(SL, sx + 2, sy - 9, under(hx('#d83a34'), 3));
        put(SL, sx - 1, sy - 12, ink); put(SL, sx + 1, sy - 12, ink); put(SL, sx, sy - 11, hx('#f47c24')); put(SL, sx - 1, sy - 11, hx('#f47c24'));
        K.commit(bg, SL, ink);
      } else {
        // Windmill across the valley (tall silhouette above walkers)
        millX = Math.round(n * 0.74); millY = hb - 12;
        const TL = K.layer(n); pine(TL, millX - 9, hb, 9); pine(TL, millX + 9, hb, 10); K.commit(bg, TL, ink);
        const ML = K.layer(n), ST = K.tones(under(hx('#968884'), 1));
        for (let q = 0; q < 14; q++) {
          const hw0 = Math.round(2.5 + q * 0.22);
          for (let x = millX - hw0; x <= millX + hw0; x++) put(ML, x, hb - 14 + q, x > millX + 1 ? ST[2] : ST[1]);
        }
        K.ell(ML, millX, hb - 14, 3.2, 2.4, () => SN[5]);
        K.commit(bg, ML, ink);
        if (warm) { shine(bg, halo(n, millX, hb - 5, 7, 3), TM.key, 0.28); rect(bg, millX - 1, hb - 6, 2, 2, WIN[2]); }
      }

      // Main foreground snowy hill
      for (let x = 0; x < n; x++) {
        const top = Math.round(Hs[x]), m = Hs[x + 1] - Hs[x];
        for (let y = Math.max(0, top); y < n; y++) {
          const z = y - top, wave = Math.sin(x * 0.21 / s - y * 0.33 + seed);
          let k = z < 1 ? 5 : z < 3 + m * 3 ? 4 : 3;
          if (z > 8 && wave > 0.9) k = 2;
          bg.d[y * n + x] = SN[k];
        }
      }
      const DZR = 6.2 * s, DZW = 0.4 * s, xTop = n * 0.07, xEnd = n * (g.home ? 0.80 : R.range(0.76, 0.82));
      for (let x = Math.floor(xTop); x < xEnd + 6 * s; x++) put(bg, x, ground(x, DZR) + 1, SN[2]);
      if (landK === 'Ski Jump') {
        jumpX = Math.round(n * 0.42);
        const jy = Math.round(ground(jumpX, DZR));
        for (let dx = -5; dx <= 2; dx++) {
          const h0 = Math.round(((dx + 5) / 7) * 4);
          for (let q = 0; q <= h0; q++) put(bg, jumpX + dx, jy - q, q === h0 ? SN[5] : SN[3]);
        }
        // Little red trail flag on the jump lip
        line(bg, jumpX + 2, jy - 8, jumpX + 2, jy - 4, ink);
        rect(bg, jumpX + 3, jy - 8, 3, 2, hx('#e63e34'));
      }

      // Crest pines
      const TL2 = K.layer(n), crestPines = g.home ? 2 : R.int(1, 3);
      for (let k = 0; k < crestPines; k++) { const x = n * (0.03 + k * 0.12) + R.range(-1, 1) * s; pine(TL2, x, Hf(x) + 1, (12 - k * 2.5 + R.range(-1, 1)) * s); }
      K.commit(bg, TL2, ink);
      // Extra shown-only Slope Detail baked along ridge
      if (slopeDetK === 'Trail Flags') {
        for (const [fx, fc] of [[0.20, hx('#e84438')], [0.46, hx('#f4c438')], [0.74, hx('#3a88e0')]]) {
          const px0 = Math.round(n * fx), py0 = Math.round(Hf(px0));
          line(bg, px0, py0 - 6, px0, py0, ink);
          rect(bg, px0 + 1, py0 - 6, 3, 2, fc);
        }
      } else if (slopeDetK === 'Wooden Signpost') {
        const px0 = Math.round(n * 0.28), py0 = Math.round(Hf(px0));
        const wd = under(hx('#7c4e2c'), 2);
        line(bg, px0, py0 - 7, px0, py0, wd);
        rect(bg, px0 - 2, py0 - 7, 6, 2, under(hx('#b8844c'), 2));
        put(bg, px0 + 4, py0 - 6, under(hx('#e85040'), 3));
      } else if (slopeDetK === 'Snow Fort') {
        const px0 = Math.round(n * 0.30), py0 = Math.round(Hf(px0));
        for (let dx = -4; dx <= 4; dx++) {
          const h0 = (dx % 2 === 0) ? 4 : 3;
          for (let q = 0; q < h0; q++) put(bg, px0 + dx, py0 - q, q === h0 - 1 ? SN[5] : SN[3]);
        }
      } else if (slopeDetK === 'Pine Fence') {
        const wd = under(hx('#6a4428'), 2);
        for (let x = Math.round(n * 0.18); x < Math.round(n * 0.56); x++) {
          const py0 = Math.round(Hf(x));
          put(bg, x, py0 - 2, wd);
          if (x % 5 === 0) { put(bg, x, py0 - 3, SN[5]); put(bg, x, py0 - 1, wd); put(bg, x, py0, wd); }
        }
      }

      // Optional glowing lanterns staked along the run
      const lanterns = [];
      if (weathK === 'Lanterns') {
        for (const fx of [0.22, 0.50, 0.78]) {
          const lx0 = Math.round(n * fx), ly0 = Math.round(Hf(lx0) + DZW - 1);
          line(bg, lx0, ly0 - 5, lx0, ly0, under(hx('#3a2a24'), 1));
          const H = halo(n, lx0, ly0 - 5, 6.5, 4);
          addShine(bg, H, hx('#ffb84e'), 0.25);
          lanterns.push({ x: lx0, y: ly0 - 5, H });
        }
      }

      // ---- Children riding & walking
      const RIDE = 3.2, STOP = 1.0, SIT = 0.8, walkV = 3.2 * s, WALKT = (xEnd - xTop) / walkV, CYC = RIDE + STOP + WALKT + SIT;
      const WOOD = pal(['#5a3420', '#8a5a34', '#c08a52']).map((c, k) => under(c, k + 1)), RUN = under(hx('#a83030'), 2), ROPE = under(hx('#6a4630'), 2);
      const SKIN = under(hx('#f0b894'), 3), BOOT = under(hx('#2a2430'), 1);
      const coats = R.shuffle(COATS.slice()), kids = [];
      function makeKid(k, t0, turbo = false) {
        const coat = under(hx(coats[k % coats.length]), 2), hat = under(hx(coats[(k + 3) % coats.length]), 2), scarf = under(hx(coats[(k + 5) % coats.length]), 3);
        const sk = sledK === 'Mixed' ? (k & 1 ? 'Plastic' : 'Wooden') : sledK, plast = under(hx(coats[(k + 2) % coats.length]), 2);
        return { t0, turbo, boost: -9, map: { b: mix(hat, WHITE, 0.6), h: hat, H: shade(hat, 0.72), s: SKIN, e: ink, f: scarf, c: coat, a: shade(coat, 0.7), l: under(hx('#3a3e66'), 1), k: BOOT, o: ink }, scarf,
          sled: sleds[sk], pull: pulls[sk], smap: { w: WOOD[2], W: WOOD[1], r: (sk === 'Wooden' || sk === 'Toboggan') ? RUN : shade(plast, 0.6), p: plast, P: shade(plast, 0.7), o: ink } };
      }
      for (let k = 0; k < kidsN; k++) {
        const r = R.range(-1, 1);
        kids.push(makeKid(k, g.home ? [3 - RIDE * 0.5, 3 - RIDE - 0.3, 3 - RIDE - STOP - (xEnd - n * 0.16) / walkV][k] : r - k * CYC / kidsN));
      }
      const where = (kd, t) => {
        const spd = kd.turbo ? 1.25 : 1, tau = ((((t - kd.t0) * spd) % CYC) + CYC) % CYC;
        if (tau < RIDE) { const u = tau / RIDE, e = 0.15 * u + 0.85 * u * u * (3 - 2 * u); return { st: 'ride', x: xTop + (xEnd - xTop) * e, dz: DZR, v: (xEnd - xTop) * (0.15 + 0.85 * 6 * u * (1 - u)) / RIDE * spd }; }
        if (tau < RIDE + STOP) { const u = (tau - RIDE) / STOP; return { st: u < 0.5 ? 'stop' : 'turn', x: xEnd, dz: DZR + (DZW - DZR) * Math.max(0, u * 2 - 1), v: 0 }; }
        if (tau < RIDE + STOP + WALKT) { const a = tau - RIDE - STOP; return { st: 'walk', x: xEnd - a * walkV, dz: DZW, v: -walkV, step: Math.floor(a * 4) & 1 }; }
        return { st: 'sit', x: xTop, dz: DZW + (DZR - DZW) * ((tau - RIDE - STOP - WALKT) / SIT), v: 0 };
      };
      function sledAt(kd, xr, dz, faceR, air = 0, S = kd.sled) {
        const w = S.w;
        for (let q = 0; q < w; q++) {
          const col = faceR ? q : w - 1 - q, x = Math.round(xr - w + 1 + q), gy = Math.round(ground(x, dz)) - S.h + 1 - air;
          for (let r = 0; r < S.h; r++) { const ch = String.fromCharCode(S.c[r * w + col]); const c = kd.smap[ch]; if (c) put(g, x, gy + r, c); }
        }
      }
      const dogMap = weathK === 'Sled Dog' ? { c: under(hx('#b8783e'), 2), o: ink } : null;
      const flakeN = weathK === 'Crisp Clear' ? 0 : weathK === 'Flurry' ? 54 : 34;
      const flakes = Array.from({ length: flakeN }, (_, k) => ({ x0: R() * n, y0: R() * n, v: R.range(weathK === 'Flurry' ? 4.5 : 2.5, weathK === 'Flurry' ? 8 : 4.5) * s, ph: R() * TAU, near: k % 3 === 0 }));
      const smokeC = mix(sky[Math.min(4, sky.length - 1)], WHITE, 0.25);
      const flipRow = () => { for (let y = 0; y < n; y++) { const o = y * n; for (let x = 0; x < n >> 1; x++) { const a = d[o + x]; d[o + x] = d[o + n - 1 - x]; d[o + n - 1 - x] = a; } } };
      const bursts = [], ramp = { x: -99, y: -99, t: -9 };

      return (t) => {
        for (const tp of g.input.taps()) {
          const tx = (flip ? 1 - tp.x : tp.x) * n, ty = tp.y * n;
          bursts.push({ x: tx, y: ty, t0: t }); if (bursts.length > 8) bursts.shift();
          let hit = null, bd = 1e9;
          for (const kd of kids) { const p = where(kd, t), dd = Math.hypot(tx - p.x, ty - ground(p.x, p.dz)); if (dd < bd) { bd = dd; hit = kd; } }
          if (hit && bd < 9) hit.boost = t;
          else if (kids.length < 8) kids.push(makeKid(kids.length, t, true));
          else kids[kids.length - 1].boost = t;
        }
        if (g.input.down && g.input.inside) { ramp.x = (flip ? 1 - g.input.x : g.input.x) * n; ramp.y = g.input.y * n; ramp.t = t; }
        const rPow = clamp(1 - (t - ramp.t) * 1.1, 0, 1);

        d.set(bg.d);
        // Aurora sky ribbons
        if (TM.aurora) {
          const ac1 = hx('#38b8a8'), ac2 = hx('#8c70e0');
          for (let x = 0; x < n; x++) {
            const top = Math.round(5 + 3.5 * Math.sin(x * 0.14 + t * 0.9) + 1.5 * Math.sin(x * 0.31 - t * 0.6));
            const h0 = Math.round(6 + 3 * Math.sin(x * 0.11 - t * 0.5));
            for (let y = Math.max(0, top); y < Math.min(yh - 3, top + h0); y++) {
              const a = 1 - Math.abs((y - top) / h0 - 0.5) * 2;
              d[y * n + x] = addL(d[y * n + x], (y - top) < h0 * 0.55 ? ac1 : ac2, a * 0.36);
            }
          }
        }
        // Windmill sails
        if (millX >= 0) {
          const sailC = under(hx('#8e6440'), 2);
          for (let b = 0; b < 4; b++) {
            const a = t * 0.7 + b * Math.PI / 2;
            const ex = millX + Math.cos(a) * 9, ey = millY + Math.sin(a) * 9;
            line(g, millX, millY, ex, ey, ink);
            line(g, millX + Math.cos(a + 0.15) * 3, millY + Math.sin(a + 0.15) * 3, ex + Math.cos(a + 0.2) * 1.5, ey + Math.sin(a + 0.2) * 1.5, sailC);
          }
          put(g, millX, millY, SN[5]);
        }
        // Snow behind
        const windDx = weathK === 'Flurry' ? 5.5 : 1.5;
        for (const F of flakes) { if (F.near) continue; const y = ((F.y0 + F.v * t) % (n + 4)) - 2, x = (((F.x0 - t * windDx * s + Math.sin(t * 0.9 + F.ph) * 1.5) % n) + n) % n; put(g, x, y, SN[4]); }
        // Chimney smoke
        if (chx >= 0) for (let k = 0; k < 6; k++) { const a = ((t * 0.5 + k / 6) % 1), x = chx + 1 - a * 5 * s + Math.sin(t + k) * 0.8, y = chy - a * 10 * s; const c = mix(smokeC, sky[Math.min(3, sky.length - 1)], a); put(g, x, y, c); put(g, x + 1, y, c); if (a < 0.6) put(g, x, y - 1, c); }
        // Flickering lanterns along slope
        for (let k = 0; k < lanterns.length; k++) {
          const L = lanterns[k], fl = 0.78 + 0.22 * Math.sin(t * 4 + k * 2.1);
          addShine(g, L.H, hx('#ffc460'), 0.18 * fl);
          put(g, L.x, L.y, fl > 0.88 ? WIN[3] : WIN[2]);
        }
        // Interactive sculpted snow ramp
        if (rPow > 0) {
          const rx = clamp(Math.round(ramp.x), 4, n - 5), gy = Math.round(ground(rx, DZR));
          for (let dx = -5; dx <= 4; dx++) {
            const h0 = Math.round((1 - Math.abs(dx) / 5.5) * 4.5 * rPow);
            for (let q = 0; q <= h0; q++) put(g, rx + dx, gy - q, q === h0 ? SN[5] : SN[3]);
          }
        }
        // Sled Dog chase detail
        if (dogMap) {
          const u = ((t * 0.24) % 1), dx = xTop + 4 + (xEnd - xTop - 8) * (u < 0.5 ? u * 2 : (1 - u) * 2), faceL = u >= 0.5;
          const dy = Math.round(ground(dx, DZR - 2.2)) - 4 - Math.abs(Math.round(Math.sin(t * 10) * 1.4));
          K.blit(g, sprDog[Math.floor(t * 8) & 1], Math.round(dx), dy, dogMap, faceL);
        }
        const now = kids.map(kd => ({ kd, p: where(kd, t) })).sort((a, b) => a.p.dz - b.p.dz);
        for (const { kd, p } of now) {
          const gy = Math.round(ground(p.x, p.dz));
          if (p.st === 'walk' || p.st === 'turn') {
            const wx = Math.round(p.x), sp = sprW[p.st === 'walk' ? p.step : 0], sx = wx + sp.w + Math.round(3 * s), PS = kd.pull;
            sledAt(kd, sx + PS.w - 1, p.dz, false, 0, PS);
            line(g, wx + sp.w - 2, gy - 4, sx + 1, Math.round(ground(sx + 1, p.dz)) - PS.h + 2, ROPE);
            K.blit(g, sp, wx, gy - sp.h + 1, kd.map);
          } else {
            let air = 0;
            if (jumpX > 0 && p.st === 'ride' && p.x > jumpX - 3 && p.x < jumpX + 12) air = Math.max(air, Math.round(Math.sin((p.x - (jumpX - 3)) / 15 * Math.PI) * 6.5));
            if (rPow > 0 && p.st === 'ride' && Math.abs(p.x - ramp.x) < 8) air = Math.max(air, Math.round(Math.cos((p.x - ramp.x) / 8 * Math.PI / 2) * 6.5 * rPow));
            const bAge = t - kd.boost; if (bAge >= 0 && bAge < 0.75) air = Math.max(air, Math.round(Math.sin(bAge / 0.75 * Math.PI) * 5.5));
            const xr = Math.round(p.x) + 4;
            sledAt(kd, xr, p.dz, true, air);
            const rx = xr - 8, ry = Math.round(ground(xr - 4, p.dz)) - kd.sled.h - sprR.h + 4 - air;
            K.blit(g, sprR, rx, ry, kd.map);
            const sl = clamp(Math.round(p.v / (4.5 * s)) + (weathK === 'Flurry' ? 1 : 0) + (scarfStyleK === 'Long Trail' ? 2 : 0), 0, 7);
            for (let q = 1; q <= sl; q++) {
              const scC = scarfStyleK === 'Candy Stripe' ? (q & 1 ? WHITE : kd.scarf) : scarfStyleK === 'Gold Trim' ? (q === sl ? hx('#ffe068') : kd.scarf) : kd.scarf;
              put(g, rx + 2 - q, ry + 6 + ((Math.floor(t * 10) + q) & 1), scC);
            }
            if (scarfStyleK === 'Bright Pom') put(g, rx + 3, ry, hx('#fff488'));
            if (rf.tier === 1 && kd === kids[0]) {
              // Rare · Golden Toboggan sheen & glittering snow-gold sparkles on lead rider
              const gy0 = Math.round(ground(xr - 4, p.dz)) - air;
              for (let q = -6; q <= 0; q++) put(g, xr + q, gy0, (q & 1) ? hx('#ffe872') : hx('#e6a822'));
              put(g, xr + 1, gy0 - 1, WHITE);
              if (p.st === 'ride') {
                const spx = xr - 8 - Math.floor((t * 14) % 6), spy = Math.round(ground(spx, p.dz)) - 2;
                put(g, spx, spy, WHITE); put(g, spx - 1, spy - 1, hx('#ffe468'));
              }
            }
            if (p.st === 'ride' && p.v > 8 * s && air === 0) for (let q = 0; q < 4; q++) { const a = q / 4, xx = xr - 8 - a * 5 * s, yy = Math.round(ground(xx, p.dz)) - 1 - a * 3 * s - K.hash(q, Math.floor(t * 12), seed) * 2; put(g, xx, yy, a < 0.5 ? SN[5] : SN[4]); }
            if (p.st === 'stop' || (p.st === 'ride' && p.x > xEnd - 6 * s)) for (let q = 0; q < 7; q++) { const a = (q * 0.37 + t * 2.5) % 1, xx = xr + 1 + a * 3 * s + (q & 1), yy = Math.round(ground(xr, p.dz)) - 1 - Math.sin(a * Math.PI) * 4 * s - (q % 3); put(g, xx, yy, a < 0.5 ? SN[5] : SN[4]); }
          }
        }
        // Interactive snowball/powder bursts
        for (let k = bursts.length - 1; k >= 0; k--) {
          const B = bursts[k], a = t - B.t0; if (a > 0.85) { bursts.splice(k, 1); continue; }
          for (let q = 0; q < 10; q++) {
            const ang = q * TAU / 10 + 0.3, rr = 1.5 + a * 11;
            put(g, B.x + Math.cos(ang) * rr, B.y + Math.sin(ang) * rr + a * a * 5, q & 1 ? SN[5] : SN[4]);
          }
        }
        if (rPow > 0) {
          for (let q = 0; q < 6; q++) {
            const ang = t * 6 + q * TAU / 6;
            put(g, ramp.x + Math.cos(ang) * 4.5, ramp.y + Math.sin(ang) * 3.5, SN[5]);
          }
        }
        // Near snow
        for (const F of flakes) { if (!F.near) continue; const y = ((F.y0 + F.v * 1.3 * t) % (n + 4)) - 2, x = (((F.x0 - t * (windDx + 0.5) * s + Math.sin(t * 0.9 + F.ph) * 2) % n) + n) % n; put(g, x, y, SN[5]); put(g, x + 1, y, SN[4]); }
        // Secret · Snow Fox bounding playfully across the snowy ridge!
        if (rf.tier === 2) {
          const u = (t * 0.16) % 1;
          const fx = Math.round(6 + (n - 14) * (u < 0.5 ? u * 2 : (1 - u) * 2));
          const dir = u < 0.5 ? 1 : -1;
          const hop = Math.round(Math.abs(Math.sin(t * 7)) * 2.2);
          const fy = Math.round(Hf(fx) - 2 - hop);
          const fO = hx('#e46c2a'), fHi = hx('#f8984a'), fDk = hx('#241c24');
          put(g, fx - dir * 2, fy, fO); put(g, fx - dir * 3, fy - 1, WHITE); // fluffy white-tipped tail
          put(g, fx - dir, fy, fO); put(g, fx, fy, fHi); put(g, fx + dir, fy, fO);
          put(g, fx + dir * 2, fy - 1, fHi); put(g, fx + dir * 2, fy - 2, fO); put(g, fx + dir * 3, fy - 1, fDk); // head, ear, nose
          put(g, fx - dir, fy + 1, fDk); put(g, fx + dir, fy + 1, fDk); // paws
        }
        if (flip) flipRow();
      };
    },
  });

  // ================================================================ 3. Ice Skating Pond
  const IP_SKIES = {
    Twilight: { sky: pal(['#161c48', '#1e2656', '#2a3266', '#3c3c74', '#5a4a80', '#7c5a88']), amb: hx('#1c2450'), lit: 0.6, stars: 3, tree: pal(['#0e1232', '#161a40', '#20244e']), snow: pal(['#1e2650', '#2c3666', '#424c80', '#5e6698', '#8488b6', '#b0b2d2']), ice: pal(['#1a2248', '#26325e', '#384678', '#4e5e92', '#6a78ac', '#8e96c4', '#b6badc']) },
    Night: { sky: pal(['#080c24', '#0c1230', '#121a3c', '#182248', '#1e2a52']), amb: hx('#10183a'), lit: 0.45, stars: 14, tree: pal(['#050818', '#0a0e22', '#10162e']), snow: pal(['#161c40', '#202a52', '#303e68', '#465680', '#62749a', '#8a9cbc']), ice: pal(['#0a1630', '#122444', '#1e345c', '#2e4472', '#465a8c', '#6474a8', '#8c90c4']) },
    Snowfall: { sky: pal(['#262c54', '#2e3660', '#38406a', '#444c74', '#525a7e', '#62688a']), amb: hx('#2e3660'), lit: 0.6, stars: 0, snowing: true, tree: pal(['#161a3a', '#1e2446', '#282e54']), snow: pal(['#262e58', '#343e6a', '#4a5682', '#66729c', '#8a96ba', '#b4bed8']), ice: pal(['#222c50', '#303e66', '#435480', '#5c6c98', '#7a88b2', '#9ca8cc', '#c2cae2']) },
    'Golden Dusk': { sky: pal(['#241c44', '#3c2856', '#663a66', '#9e546c', '#d27c68', '#f2ad74']), amb: hx('#36244c'), lit: 0.78, stars: 2, tree: pal(['#18122c', '#241a3a', '#32244a']), snow: pal(['#30244a', '#4a3860', '#6e527a', '#987292', '#c89aa6', '#f0c8ba']), ice: pal(['#2a244c', '#3c3464', '#56487e', '#766096', '#9e7ca6', '#c89eb4', '#ecc4c4']) },
    Moonrise: { sky: pal(['#0a122e', '#101c40', '#182854', '#243868', '#344c7e', '#4c6696']), amb: hx('#16244a'), lit: 0.6, stars: 10, moon: true, tree: pal(['#080e24', '#101834', '#182446']), snow: pal(['#182448', '#263862', '#3a507e', '#566e9c', '#7c96be', '#b0c6e0']), ice: pal(['#101e3e', '#1c3058', '#2c4474', '#425e90', '#627eae', '#8aa4cc', '#bcd0ec']) },
  };
  const BULBS = {
    'Warm White': ['#ffe6a8'],
    Party: ['#ff6a5a', '#ffd24a', '#5cd688', '#6aa8ff', '#ff86cc'],
    Amber: ['#ffb84a', '#ffd27a'],
    Lanterns: ['#ff543c', '#ff9840', '#ffd258'],
    Icicle: ['#88e4ff', '#d4f6ff', '#a8b8ff'],
  };
  const IP_HUTS = { Red: '#8e3a30', Green: '#3e6650', Blue: '#3c5a86', Wood: '#7a5234' };
  const SKATE = {
    a: ['......bb....', '.....hhhh...', '.....HHHH...', '..ff.hsse...', '...ffffff...', '....cccccaam', 'maaaccccc...', '....cccc....', '....CCCC....', '..llll.l....', 'kkl.....l...', 'BB......kk..', '.......BBBB.'],
    b: ['......bb....', '.....hhhh...', '.....HHHH...', '.....hsse...', '..fffffff...', 'ff..ccccc...', '.maaccccca..', '....cccc..am', '....CCCC....', '....l..l....', '...l....l...', '..kk....kk..', '.BBBB..BBBB.'],
    front: ['....bb....', '...hhhh...', '...HHHH...', '...esse...', '...ffff...', '..fcccc...', 'maaccccaam', '...cccc...', '...CCCC...', '....ll....', '....ll....', '...kkk....', '...BBBB...'],
    side: ['..m.bb.m..', '..ahhhha..', '...HHHH...', '...hsse...', '...ffff...', '...cccc...', '...cccc...', '...cccc...', '...CCCC...', '....ll....', '....ll....', '....kk....', '...BBBB...'],
    back: ['....bb....', '...hhhh...', '...HHHH...', '...hhhh...', '...ffff...', '...cccc...', 'maaccccaam', '...cccc...', '...CCCC...', '....ll....', '....ll....', '...kkk....', '...BBBB...'],
  };

  add({
    name: 'Ice Skating Pond', countTraits: ["Ice Surface","Shore Accent","Rare Find"], seed: 0, sizes: [50], fps: 12,
    interactive: 'Tap a skater for a jump-pirouette, tap the ice for a frost star, or hold and drag across the pond to carve glowing skate ribbons.',
    recipe: 'A frozen pond on a winter evening: skaters in bobble hats glide in loops, figure-eights, pairs or hockey games beneath a lakeside hut, park gazebo, stone bridge, town square or crackling bonfire, mirrored in glossy ice. Tap skaters to twirl them, or drag on the ice to carve glowing tracks. In homage to the Open Rink collection from Drop 03.',
    make(R, U, g) {
      const { n, d } = g, s = n / 50, seed = R.int(1, 999);
      const leg = legOf(g, 'Ice Skating Pond', ['Aurora Glass', 'Quicksilver Rink', 'Starlight Mirror']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');

      const SK = {}; for (const k in SKATE) SK[k] = sprO(SKATE[k]);

      // ======================== LEGENDARY MODES ========================
      if (leg) {
        const LR = leg.R, lseed = LR.int(1, 999);
        const bg = K.layer(n), ribbon = new Float32Array(n * n), starsTap = [];
        let attract = { x: n / 2, y: n * 0.72, t: -9 };

        if (leg.id === 0) {
          // ---- LEGENDARY 1: AURORA GLASS ----
          const aurK = LR.pick(['Glacier Veil', 'Solar Rose', 'Polar Prism']);
          const iceK = LR.pick(['Deep Cracks', 'Frozen Bubbles', 'Crystal Flutes']);
          const shoreK = LR.pick(['Iceberg Ridge', 'Crystal Arch', 'Frozen Pines']);
          T(g, 'Aurora', aurK); T(g, 'Ice', iceK); T(g, 'Shore', shoreK);
          const AP = {
            'Glacier Veil': { sky: pal(['#060c1e', '#0a1632', '#102448', '#18365e']), a1: hx('#26ccb4'), a2: hx('#66e4ff'), a3: hx('#9c64f0'), ice: pal(['#081428', '#10223e', '#1a365a', '#284e78', '#44729e', '#74a8cc']) },
            'Solar Rose': { sky: pal(['#100a22', '#1c1238', '#2c1c52', '#42286c']), a1: hx('#f058a4'), a2: hx('#ffb45c'), a3: hx('#9868f4'), ice: pal(['#120e28', '#1e1840', '#30265c', '#48387c', '#6e529e', '#a47cc0']) },
            'Polar Prism': { sky: pal(['#081024', '#101e3c', '#1a3058', '#284474']), a1: hx('#38c8ec'), a2: hx('#ff789c'), a3: hx('#8474f4'), ice: pal(['#0a1630', '#142648', '#203c68', '#34588a', '#5480b2', '#86b4dc']) },
          }[aurK];
          const sMid = Math.round(n * 0.38), ink = hx('#081020');
          grad(bg, 0, sMid + 1, AP.sky);
          for (let k = 0; k < 18; k++) put(bg, Math.floor(K.hash(k, 1, lseed) * n), Math.floor(K.hash(k, 2, lseed) * sMid * 0.7), mix(AP.a2, WHITE, 0.5));
          // Shore silhouettes (Iceberg Ridge, Crystal Arch, or Frozen Pines)
          if (shoreK === 'Iceberg Ridge') {
            for (const [bx, bw, bh] of [[10, 14, 12], [26, 16, 15], [41, 12, 10]]) {
              for (let q = 0; q < bh; q++) {
                const hw0 = Math.round((bw / 2) * (q / bh));
                for (let x = bx - hw0; x <= bx + hw0; x++) put(bg, x, sMid - bh + q, x > bx ? AP.ice[5] : AP.ice[3]);
              }
            }
          } else if (shoreK === 'Crystal Arch') {
            for (let x = 8; x <= 42; x++) {
              const u = (x - 25) / 17, ay = Math.round(sMid - 13 * (1 - u * u));
              for (let q = 0; q < 3; q++) put(bg, x, ay + q, q === 0 ? AP.ice[5] : AP.ice[3]);
              if (Math.abs(u) > 0.78) for (let y = ay + 3; y <= sMid; y++) put(bg, x, y, AP.ice[2]);
            }
          } else {
            for (let x = 2; x < n; x += 6) {
              const ph = 7 + Math.round(K.hash(x, 3, lseed) * 6);
              for (let q = 0; q < ph; q++) rect(bg, x - Math.floor(q * 0.3), sMid - ph + q, Math.floor(q * 0.6) + 1, 1, q % 3 === 0 ? AP.ice[4] : AP.ice[1]);
            }
          }
          // Translucent fractured glacier ice (sparse crack array for <0.3ms frames!)
          const cIdx = [], cX = [];
          for (let y = sMid; y < n; y++) for (let x = 0; x < n; x++) {
            const v = (y - sMid) / (n - sMid);
            bg.d[y * n + x] = AP.ice[clamp(3 - Math.floor(v * 3), 0, 3)];
            let hit = false;
            if (iceK === 'Deep Cracks') {
              const c1 = Math.abs((x * 0.7 + y * 0.4 + Math.sin(y * 0.25 + lseed) * 2) % 13 - 6.5);
              const c2 = Math.abs((x * 0.4 - y * 0.8 + n) % 15 - 7.5);
              hit = c1 < 0.45 || c2 < 0.4;
            } else if (iceK === 'Frozen Bubbles') {
              const gx = Math.floor(x / 8), gy = Math.floor(y / 7);
              const bx = gx * 8 + 4, by = gy * 7 + 3.5, rr = 1.4 + K.hash(gx, gy, lseed) * 1.4;
              const dd = Math.hypot(x - bx, y - by);
              hit = Math.abs(dd - rr) < 0.55;
            } else hit = ((x + y) % 10 === 0 || (x - y + n) % 13 === 0);
            if (hit) { cIdx.push(y * n + x); cX.push(x * 0.2); }
          }
          const crackIdx = Int32Array.from(cIdx), crackX = Float32Array.from(cX);
          let hasRibbon = false;
          const skaters = [0, 1, 2].map(k => ({
            th: k * TAU / 3 + LR() * 0.5, taps: [], step: k * 0.3, trail: [],
            c: [AP.a1, AP.a2, AP.a3][k],
            map: { b: WHITE, h: [AP.a2, AP.a1, AP.a3][k], H: AP.ice[2], s: hx('#f0d8dc'), e: ink, f: [AP.a1, AP.a3, AP.a2][k], c: AP.ice[3], C: AP.ice[1], a: AP.ice[4], m: WHITE, l: AP.ice[1], k: WHITE, B: AP.a2, o: ink },
          }));
          const at = (S, t) => { const a = S.th + 0.38 * t; return { x: n * 0.5 + Math.cos(a) * 16, y: n * 0.74 + Math.sin(a) * 7.5, vx: -Math.sin(a) }; };

          return (t) => {
            for (const tp of g.input.taps()) {
              const tx = tp.x * n, ty = tp.y * n;
              starsTap.push({ x: tx, y: ty, t0: t }); if (starsTap.length > 8) starsTap.shift();
              let best = null, bd = 1e9;
              for (const S of skaters) { const p = at(S, t), dd = Math.hypot(tx - p.x, ty - (p.y - 6)); if (dd < bd) { bd = dd; best = S; } }
              if (best && bd < 10) best.taps.push(t);
            }
            if (g.input.down && g.input.inside) {
              const ix = clamp(Math.floor(g.input.x * n), 0, n - 1), iy = clamp(Math.floor(g.input.y * n), 0, n - 1);
              attract = { x: ix, y: iy, t };
              if (iy >= sMid) { hasRibbon = true; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const xx = ix + dx, yy = iy + dy; if (xx >= 0 && yy >= sMid && xx < n && yy < n) ribbon[yy * n + xx] = 1; } }
            }
            d.set(bg.d);
            // Sweeping northern lights curtains in sky + vivid reflection in glacier ice!
            for (let x = 0; x < n; x++) {
              const wave = Math.sin(x * 0.14 + t * 1.1) * 4 + Math.sin(x * 0.29 - t * 0.7) * 2;
              const y0 = Math.max(1, Math.round(5 + wave)), y1 = Math.min(sMid - 1, Math.round(13 + wave * 0.7)), h0 = Math.max(1, y1 - y0);
              const col = (x + Math.floor(t * 6)) % 18 < 9 ? AP.a1 : AP.a3;
              for (let y = y0; y < y1; y++) {
                const f = 1 - Math.abs((y - y0) / h0 - 0.5) * 2;
                d[y * n + x] = addL(d[y * n + x], y - y0 < h0 * 0.45 ? AP.a2 : col, f * 0.46);
                if ((y & 1) === 0) { const my = sMid + Math.round((sMid - y) * 1.35); if (my >= sMid && my < n) d[my * n + x] = addL(d[my * n + x], col, f * 0.28); }
              }
            }
            // Sparse glowing ice cracks
            for (let k = 0; k < crackIdx.length; k++) { const i = crackIdx[k]; d[i] = addL(d[i], AP.a2, 0.26 + 0.12 * Math.sin(t * 2 + crackX[k])); }
            if (hasRibbon) {
              let any = false;
              for (let i = sMid * n; i < n * n; i++) if (ribbon[i] > 0.02) { d[i] = addL(d[i], AP.a1, ribbon[i] * 0.75); ribbon[i] *= 0.96; any = true; }
              hasRibbon = any;
            }
            for (const S of skaters) {
              const p = at(S, t);
              S.trail.push([Math.round(p.x), Math.round(p.y)]); if (S.trail.length > 10) S.trail.shift();
              for (let q = 0; q < S.trail.length; q++) { const [tx, ty] = S.trail[q]; if (tx >= 0 && ty >= sMid && tx < n && ty < n) d[ty * n + tx] = addL(d[ty * n + tx], S.c, (q / S.trail.length) * 0.65); }
            }
            const now = skaters.map(S => ({ S, p: at(S, t) })).sort((a, b) => a.p.y - b.p.y);
            for (const { S, p } of now) {
              let spr = (Math.floor(t * 2.4 + S.step * 2) & 1) ? SK.a : SK.b, flip = p.vx < 0, hop = 0;
              for (const t0 of S.taps) if (t >= t0 && t < t0 + 1.3) { const u = (t - t0) / 1.3; const f = Math.floor(u * 12) % 4; spr = [SK.front, SK.side, SK.back, SK.side][f]; flip = f === 3; hop = Math.round(Math.sin(u * Math.PI) * 3.5); }
              K.blit(g, spr, Math.round(p.x) - (spr.w >> 1), Math.round(p.y) - spr.h + 1 - hop, S.map, flip);
            }
            for (let k = starsTap.length - 1; k >= 0; k--) {
              const st = starsTap[k], a = t - st.t0; if (a > 1.0) { starsTap.splice(k, 1); continue; }
              ring(g, st.x, st.y, 1 + a * 10, AP.a2, 0.85 * (1 - a));
              put(g, st.x, st.y, WHITE);
            }
          };
        }

        if (leg.id === 1) {
          // ---- LEGENDARY 2: QUICKSILVER RINK (Metal · Liquid Mercury Chrome) ----
          for (let q = 0; q < 7; q++) LR();
          const alloyK = LR.pick(['Liquid Mercury', 'Titanium Prism', 'Obsidian Gold']);
          const shoreK = LR.pick(['Chrome Arch', 'Obsidian Spires', 'Mercury Moon']);
          const ripK = LR.pick(['Mirror Waves', 'Quicksilver Drops', 'Chrome Rings']);
          T(g, 'Alloy', alloyK); T(g, 'Shore', shoreK); T(g, 'Ripples', ripK);
          const QR = {
            'Liquid Mercury': {
              obs: pal(['#070a14', '#101628', '#1c2640', '#324262']),
              chr: pal(['#384866', '#687e9e', '#aebfd6', '#e6f0fc', '#ffffff']),
              glint: hx('#82e6ff'),
              sky: pal(['#060914', '#0d1324', '#18223a', '#2b3a58']),
            },
            'Titanium Prism': {
              obs: pal(['#0a0818', '#16122c', '#262048', '#40386c']),
              chr: pal(['#44406e', '#7674a6', '#b8b8dc', '#ececff', '#ffffff']),
              glint: hx('#74e2ff'),
              sky: pal(['#080716', '#121028', '#201c42', '#342e64']),
            },
            'Obsidian Gold': {
              obs: pal(['#0a0810', '#161220', '#282234', '#423a50']),
              chr: pal(['#52485c', '#8c7e74', '#d6c094', '#f8e6b4', '#fffcf0']),
              glint: hx('#ffd462'),
              sky: pal(['#08070e', '#13101c', '#221c2e', '#382e44']),
            },
          }[alloyK];
          const ink = QR.obs[0], sMid = Math.round(n * 0.40), CHR = QR.chr, OBS = QR.obs;
          // Deep obsidian metallic sky with razor-bright studio horizon sheen
          grad(bg, 0, sMid + 1, QR.sky);
          for (let x = 0; x < n; x++) {
            const w0 = 0.5 + 0.5 * Math.sin(x * 0.14 + lseed);
            put(bg, x, sMid - 2, mix(QR.sky[3], CHR[2], 0.5 + w0 * 0.35));
            put(bg, x, sMid - 1, w0 > 0.45 ? CHR[4] : CHR[3]);
            put(bg, x, sMid, OBS[0]);
          }
          for (let k = 0; k < 14; k++) put(bg, Math.floor(K.hash(k, 1, lseed) * n), Math.floor(K.hash(k, 2, lseed) * (sMid - 5)), k % 3 === 0 ? QR.glint : CHR[3]);

          // Mirror-polished Liquid Mercury Pond: deep obsidian base laced with razor-sharp metallic reflection bands!
          for (let y = sMid + 1; y < n; y++) {
            const dy = (y - sMid) / (n - sMid);
            const sheen = Math.pow(0.5 + 0.5 * Math.sin(dy * 19.0 + lseed * 0.7), 3.0);
            for (let x = 0; x < n; x++) {
              const warp = Math.sin(x * 0.13 + y * 0.42 + lseed) * 0.22;
              const v = sheen + warp;
              let c;
              if (v > 0.94) c = CHR[3];
              else if (v > 0.74) c = CHR[2];
              else if (v > 0.48) c = CHR[1];
              else if (v > 0.24) c = OBS[3];
              else if (v > 0.04) c = OBS[1];
              else c = OBS[0];
              bg.d[y * n + x] = c;
            }
          }

          // Sculpted Metallic Shore Landmark + crisp inverted reflection in Liquid Mercury!
          const putRefl = (x, y, col) => {
            const ix = Math.round(x), iy = Math.round(y);
            if (ix < 0 || ix >= n) return;
            if (iy >= 0 && iy < sMid) bg.d[iy * n + ix] = col;
            const my = sMid + Math.round((sMid - iy) * 1.15);
            if (my > sMid && my < n) {
              const waveX = clamp(ix + ((my & 1) ? 0 : (my % 4 === 0 ? 1 : -1)), 0, n - 1);
              bg.d[my * n + waveX] = mix(bg.d[my * n + waveX], col, col === CHR[4] ? 0.78 : 0.62);
            }
          };
          if (shoreK === 'Chrome Arch') {
            for (let x = 4; x <= n - 5; x++) {
              const u = (x - n * 0.5) / (n * 0.42), ay = Math.round(sMid - 12 * (1 - u * u));
              putRefl(x, ay - 1, CHR[4]);
              putRefl(x, ay, Math.abs(u) < 0.35 ? CHR[3] : CHR[2]);
              putRefl(x, ay + 1, OBS[2]);
              putRefl(x, ay + 2, OBS[0]);
              if (Math.abs(u) > 0.80) for (let y = ay + 2; y < sMid; y++) { putRefl(x, y, x < n * 0.5 ? (u < -0.9 ? CHR[3] : OBS[1]) : (u > 0.9 ? OBS[1] : CHR[2])); }
            }
          } else if (shoreK === 'Obsidian Spires') {
            for (const [bx, bw, bh] of [[10, 12, 13], [25, 16, 16], [40, 12, 11]]) {
              for (let q = 0; q < bh; q++) {
                const hw = Math.round((bw / 2) * (q / bh)), yy = sMid - bh + q;
                for (let x = bx - hw; x <= bx + hw; x++) {
                  const col = x === bx - hw ? CHR[4] : x < bx ? CHR[2] : x === bx ? CHR[3] : x === bx + hw ? QR.glint : OBS[0];
                  putRefl(x, yy, col);
                }
              }
            }
          } else {
            // Giant mirror-chrome Mercury Moon hovering over obsidian cliffs with liquid reflection column
            const mx = Math.round(n * 0.5), my = 9, mr = 6.2;
            for (let x = 0; x < n; x++) {
              const ch = Math.round(2 + 4 * Math.abs(Math.sin(x * 0.16 + lseed)));
              for (let q = 0; q < ch; q++) putRefl(x, sMid - 1 - q, q === ch - 1 ? CHR[3] : OBS[1]);
            }
            for (let y = 1; y < sMid - 1; y++) for (let x = mx - 8; x <= mx + 8; x++) {
              const nx = (x - mx) / mr, ny = (y - my) / mr, dd = Math.hypot(nx, ny);
              if (dd > 1.04) continue;
              const lit = -nx * 0.68 - ny * 0.72;
              const rim = dd > 0.84;
              const c = rim ? (lit > 0.1 ? CHR[4] : OBS[0]) : lit > 0.58 ? CHR[4] : lit > 0.28 ? CHR[3] : lit > -0.05 ? CHR[1] : lit > -0.45 ? OBS[2] : OBS[0];
              putRefl(x, y, c);
            }
            // Blazing liquid-silver reflection column straight down the mercury pond
            for (let y = sMid + 2; y < n - 1; y++) {
              const hw = Math.round(5.5 - (y - sMid) * 0.11 + Math.sin(y * 1.1) * 1.5);
              for (let x = mx - hw; x <= mx + hw; x++) {
                if (x >= 0 && x < n) bg.d[y * n + x] = Math.abs(x - mx) <= 1 ? CHR[4] : Math.abs(x - mx) <= 3 ? CHR[3] : CHR[2];
              }
            }
          }

          // Sparse glinting liquid-wave indices for ultra-fast metallic shimmer
          const glintRows = [];
          for (let y = sMid + 2; y < n - 1; y += 2) glintRows.push({ y, ph: K.hash(y, 9, lseed) * TAU, w: 6 + Math.floor(K.hash(y, 11, lseed) * 10), x0: Math.floor(K.hash(y, 13, lseed) * n) });
          const drops = Array.from({ length: 8 }, (_, k) => ({ x0: 6 + k * 5.2, y0: sMid + 4 + (k % 3) * 6, ph: k * 1.1, r: (k % 3 === 0) ? 2 : 1.4 }));
          const skaters = [0, 1, 2].map(k => ({
            th: k * TAU / 3 + LR() * 0.4, taps: [], step: k * 0.35, trail: [],
            map: {
              b: CHR[4], h: k === 1 ? QR.glint : CHR[3], H: OBS[1],
              s: CHR[3], e: OBS[0], f: k === 0 ? QR.glint : CHR[4],
              c: OBS[1], C: OBS[0], a: CHR[2], m: CHR[4],
              l: OBS[2], k: CHR[3], B: CHR[4], o: ink,
            },
          }));
          const at = (S, t) => { const a = S.th + 0.38 * t; return { x: n * 0.5 + Math.cos(a) * 16.5, y: n * 0.75 + Math.sin(a) * 7.2, vx: -Math.sin(a) }; };
          let hasRibbon = false;

          return (t) => {
            for (const tp of g.input.taps()) {
              const tx = tp.x * n, ty = tp.y * n;
              starsTap.push({ x: tx, y: ty, t0: t }); if (starsTap.length > 8) starsTap.shift();
              let best = null, bd = 1e9;
              for (const S of skaters) { const p = at(S, t), dd = Math.hypot(tx - p.x, ty - (p.y - 6)); if (dd < bd) { bd = dd; best = S; } }
              if (best && bd < 11) best.taps.push(t);
            }
            if (g.input.down && g.input.inside) {
              const ix = clamp(Math.floor(g.input.x * n), 0, n - 1), iy = clamp(Math.floor(g.input.y * n), 0, n - 1);
              attract = { x: ix, y: iy, t };
              if (iy > sMid) { hasRibbon = true; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const xx = ix + dx, yy = iy + dy; if (xx >= 0 && yy > sMid && xx < n && yy < n) ribbon[yy * n + xx] = 1; } }
            }

            d.set(bg.d);
            // Animated liquid-mercury specular sheen bands gliding cleanly across the pond
            for (const G of glintRows) {
              const cx0 = ((G.x0 + Math.sin(t * 1.1 + G.ph) * 6 + t * 2.2) % n + n) % n;
              const y = G.y;
              for (let dx = -G.w; dx <= G.w; dx++) {
                const x = Math.round(cx0 + dx);
                if (x < 0 || x >= n) continue;
                const f = 1 - Math.abs(dx) / (G.w + 1);
                const i = y * n + x;
                if (f > 0.72) d[i] = CHR[4];
                else if (f > 0.35) d[i] = mix(d[i], CHR[3], 0.55);
                if (y + 1 < n && f > 0.65) d[(y + 1) * n + x] = mix(d[(y + 1) * n + x], OBS[0], 0.5);
              }
            }
            // Interactive liquid-silver carved tracks
            if (hasRibbon) {
              let any = false;
              for (let i = (sMid + 1) * n; i < n * n; i++) if (ribbon[i] > 0.03) {
                d[i] = ribbon[i] > 0.55 ? CHR[4] : mix(d[i], CHR[3], ribbon[i] * 0.9);
                ribbon[i] *= 0.95; any = true;
              }
              hasRibbon = any;
            }
            // Skater liquid-mercury skate ribbons & chrome ripple rings
            for (const S of skaters) {
              const p = at(S, t);
              S.trail.push([Math.round(p.x), Math.round(p.y)]); if (S.trail.length > 11) S.trail.shift();
              for (let q = 0; q < S.trail.length; q++) {
                const [tx, ty] = S.trail[q], f = q / S.trail.length;
                if (tx >= 0 && ty > sMid && tx < n && ty < n) {
                  d[ty * n + tx] = f > 0.6 ? CHR[4] : mix(d[ty * n + tx], CHR[3], f * 0.85);
                  if (ty + 1 < n) d[(ty + 1) * n + tx] = mix(d[(ty + 1) * n + tx], OBS[0], f * 0.55);
                }
              }
              if (ripK === 'Chrome Rings') {
                const rr = 1.6 + ((t * 3.8 + S.th) % 4.6);
                ring(g, p.x, p.y + 0.5, rr + 0.8, OBS[0], 0.55, 0.45);
                ring(g, p.x, p.y + 0.5, rr, CHR[4], 0.8 * (1 - rr / 6.5), 0.45);
              }
            }
            // Levitating liquid-mercury chrome beads (Quicksilver Drops)
            if (ripK === 'Quicksilver Drops') {
              for (const D of drops) {
                const dx = D.x0 + Math.sin(t * 1.1 + D.ph) * 1.4, dy = D.y0 - 3 - Math.abs(Math.sin(t * 1.8 + D.ph)) * 5;
                put(g, dx, D.y0, OBS[0]); put(g, dx + 1, D.y0, CHR[3]);
                K.ell(g, dx, dy, D.r, D.r, (x, y, nx, ny) => (nx < -0.1 && ny < -0.1) ? CHR[4] : (nx + ny < 0.2) ? CHR[2] : OBS[0]);
              }
            }
            // Chrome Skaters + real-time inverted mirror reflections in the liquid mercury!
            const now = skaters.map(S => ({ S, p: at(S, t) })).sort((a, b) => a.p.y - b.p.y);
            for (const { S, p } of now) {
              let skK = (Math.floor(t * 2.4 + S.step * 2) & 1) ? 'a' : 'b', flip = p.vx < 0, hop = 0;
              for (const t0 of S.taps) if (t >= t0 && t < t0 + 1.3) { const u = (t - t0) / 1.3; const f = Math.floor(u * 12) % 4; skK = ['front', 'side', 'back', 'side'][f]; flip = f === 3; hop = Math.round(Math.sin(u * Math.PI) * 3.5); }
              const spr = SK[skK], raw = SKATE[skK], rw = raw[0].length, rh = raw.length;
              const sx = Math.round(p.x) - (spr.w >> 1), sy = Math.round(p.y) - spr.h + 1 - hop;
              // Crisp inverted liquid-mercury mirror reflection directly beneath the skater!
              for (let ry = 0; ry < Math.min(8, rh); ry++) {
                const my = Math.round(p.y) + 1 + ry + hop;
                if (my >= n || my <= sMid) continue;
                const row = raw[rh - 1 - ry], wave = Math.round(Math.sin(t * 4.5 + my * 0.9) * 0.7);
                for (let rx = 0; rx < rw; rx++) {
                  const ch = row[flip ? rw - 1 - rx : rx];
                  if (ch === '.' || ch === ' ') continue;
                  const mx = sx + 1 + rx + wave;
                  if (mx >= 0 && mx < n) {
                    const rc = (ch === 'b' || ch === 'f' || ch === 'B' || ch === 'm') ? CHR[3] : OBS[1];
                    d[my * n + mx] = mix(d[my * n + mx], rc, 0.62 * (1 - ry / 9));
                  }
                }
              }
              K.blit(g, spr, sx, sy, S.map, flip);
            }
            // Interactive liquid-mercury shockwave ripples (dark obsidian trough + razor-white crest!)
            for (let k = starsTap.length - 1; k >= 0; k--) {
              const st = starsTap[k], a = t - st.t0; if (a > 1.0) { starsTap.splice(k, 1); continue; }
              ring(g, st.x, st.y, 1.8 + a * 11, OBS[0], 0.7 * (1 - a), 0.55);
              ring(g, st.x, st.y, 1.0 + a * 11, CHR[4], 0.95 * (1 - a), 0.55);
              if (a < 0.35) put(g, st.x, st.y, QR.glint);
            }
          };
        }

        // ---- LEGENDARY 3: STARLIGHT MIRROR ----
        const nebK = LR.pick(['Indigo Gold', 'Velvet Plum', 'Midnight Teal']);
        const skyK = LR.pick(['Sky Lanterns', 'Meteor Shower', 'Ringed Moon']);
        const trlK = LR.pick(['Stardust', 'Constellation', 'Star Rings']);
        T(g, 'Nebula', nebK); T(g, 'Sky', skyK); T(g, 'Trail', trlK);
        const SM = {
          'Indigo Gold': { sky: pal(['#06091c', '#0c1230', '#161e46', '#242c5c']), neb: hx('#3a4888'), gold: hx('#ffd474'), star: hx('#fff2c8') },
          'Velvet Plum': { sky: pal(['#0e081c', '#1c1034', '#2e1a4e', '#46286a']), neb: hx('#78388e'), gold: hx('#ff94c8'), star: hx('#b6ecff') },
          'Midnight Teal': { sky: pal(['#06101c', '#0c1e30', '#143048', '#204662']), neb: hx('#286a82'), gold: hx('#ffe4a0'), star: hx('#b0fff0') },
        }[nebK];
        const midY = Math.round(n * 0.44), ink = hx('#060814');
        // Perfect 1:1 cosmic mirror sky & pond
        for (let y = 0; y < n; y++) {
          const dist = Math.abs(y - midY) / midY;
          const base = SM.sky[clamp(3 - Math.floor(dist * 3.5), 0, 3)];
          for (let x = 0; x < n; x++) {
            const nebBand = Math.exp(-(((x * 0.55 - (y < midY ? y : 2 * midY - y) - 4) / 8) ** 2));
            let c = nebBand > 0.25 ? mix(base, SM.neb, nebBand * 0.55) : base;
            if (y > midY) c = mix(c, SM.sky[0], 0.14);
            bg.d[y * n + x] = c;
          }
        }
        // Symmetrical stars mirrored above & below horizon
        for (let k = 0; k < 28; k++) {
          const sx = Math.floor(K.hash(k, 1, lseed) * n), sy = Math.floor(K.hash(k, 2, lseed) * (midY - 3));
          const col = k % 3 === 0 ? SM.gold : SM.star;
          put(bg, sx, sy, col);
          const my = 2 * midY - sy; if (my < n) put(bg, sx, my, mix(col, SM.sky[1], 0.25));
        }
        // Optional giant ringed planet + crescent mirrored
        if (skyK === 'Ringed Moon') {
          const mx = n * 0.74, my = midY - 13, my2 = midY + 13;
          K.ell(bg, mx, my, 4.0, 4.0, (x, y, nx) => nx < -0.2 ? SM.gold : SM.star);
          line(bg, mx - 7, my + 2, mx + 7, my - 2, SM.gold);
          K.ell(bg, mx, my2, 4.0, 4.0, (x, y, nx) => mix(nx < -0.2 ? SM.gold : SM.star, SM.sky[1], 0.45));
          line(bg, mx - 7, my2 - 2, mx + 7, my2 + 2, mix(SM.gold, SM.sky[1], 0.45));
        }
        // Dark silhouette pine horizon dividing sky and mirror pond
        for (let x = 0; x < n; x++) {
          const h0 = 2 + Math.round(K.hash(x >> 1, 8, lseed) * 4.5);
          for (let q = 0; q < h0; q++) put(bg, x, midY - q, ink);
          put(bg, x, midY + 1, SM.sky[0]);
        }
        const lanterns = Array.from({ length: 7 }, (_, k) => ({ x0: 6 + k * 6.2, y0: LR.range(0, midY - 4), v: LR.range(1.8, 3.4), ph: LR() * TAU }));
        const skaters = [0, 1, 2].map(k => ({
          th: k * TAU / 3 + LR() * 0.4, taps: [], step: k * 0.35, trail: [],
          map: { b: SM.star, h: SM.gold, H: SM.neb, s: hx('#f4d8c8'), e: ink, f: SM.gold, c: SM.sky[2], C: SM.sky[1], a: SM.neb, m: SM.star, l: SM.sky[0], k: SM.star, B: SM.gold, o: ink },
        }));
        const at = (S, t) => { const a = S.th + 0.35 * t; return { x: n * 0.5 + Math.cos(a) * 16, y: n * 0.74 + Math.sin(a) * 7.2, vx: -Math.sin(a) }; };

        return (t) => {
          for (const tp of g.input.taps()) {
            const tx = tp.x * n, ty = tp.y * n;
            starsTap.push({ x: tx, y: ty, t0: t }); if (starsTap.length > 8) starsTap.shift();
            for (const S of skaters) { const p = at(S, t); if (Math.hypot(tx - p.x, ty - (p.y - 6)) < 11) S.taps.push(t); }
          }
          if (g.input.down && g.input.inside) {
            const ix = clamp(Math.floor(g.input.x * n), 0, n - 1), iy = clamp(Math.floor(g.input.y * n), 0, n - 1);
            if (iy > midY) for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const xx = ix + dx, yy = iy + dy; if (xx >= 0 && yy > midY && xx < n && yy < n) ribbon[yy * n + xx] = 1; }
          }
          d.set(bg.d);
          // Rising golden sky lanterns or streaking meteors mirrored in the ice!
          if (skyK === 'Sky Lanterns') {
            for (const L of lanterns) {
              const ly = midY - 3 - ((L.y0 + t * L.v) % (midY - 3)), lx0 = L.x0 + Math.sin(t * 1.1 + L.ph) * 1.6;
              put(g, lx0, ly, SM.star); put(g, lx0, ly - 1, SM.gold);
              const my = 2 * midY - ly;
              if (my < n) { put(g, lx0, my, mix(SM.star, SM.sky[1], 0.25)); put(g, lx0, my + 1, mix(SM.gold, SM.sky[1], 0.3)); }
            }
          } else if (skyK === 'Meteor Shower') {
            for (let k = 0; k < 4; k++) {
              const u = ((t * 0.7 + k * 0.27) % 1), mx = (n * 0.85 - u * 26 + k * 7) % n, my = 3 + u * (midY - 7);
              line(g, mx, my, mx + 4, my - 2, SM.star); put(g, mx, my, WHITE);
              const my2 = 2 * midY - my;
              if (my2 < n) line(g, mx, my2, mx + 4, my2 + 2, mix(SM.gold, SM.sky[1], 0.3));
            }
          }
          for (let y = midY + 1; y < n; y++) for (let x = 0; x < n; x++) {
            const i = y * n + x;
            if (ribbon[i] > 0.02) { d[i] = addL(d[i], SM.gold, ribbon[i] * 0.8); ribbon[i] *= 0.96; }
          }
          // Skater stardust trails / constellations
          for (const S of skaters) {
            const p = at(S, t);
            S.trail.push([Math.round(p.x), Math.round(p.y)]); if (S.trail.length > 10) S.trail.shift();
            for (let q = 0; q < S.trail.length; q++) {
              const [tx, ty] = S.trail[q];
              if (trlK === 'Constellation' && q > 0) line(g, S.trail[q - 1][0], S.trail[q - 1][1], tx, ty, mix(SM.gold, SM.sky[1], 0.35));
              put(g, tx, ty, q === S.trail.length - 1 ? WHITE : SM.gold);
            }
            if (trlK === 'Star Rings') ring(g, p.x, p.y, 2 + ((t * 4 + S.th) % 4), SM.star, 0.45, 0.5);
          }
          const now = skaters.map(S => ({ S, p: at(S, t) })).sort((a, b) => a.p.y - b.p.y);
          for (const { S, p } of now) {
            let spr = (Math.floor(t * 2.4 + S.step * 2) & 1) ? SK.a : SK.b, flip = p.vx < 0, hop = 0;
            for (const t0 of S.taps) if (t >= t0 && t < t0 + 1.3) { const u = (t - t0) / 1.3; const f = Math.floor(u * 12) % 4; spr = [SK.front, SK.side, SK.back, SK.side][f]; flip = f === 3; hop = Math.round(Math.sin(u * Math.PI) * 3.5); }
            K.blit(g, spr, Math.round(p.x) - (spr.w >> 1), Math.round(p.y) - spr.h + 1 - hop, S.map, flip);
          }
          for (let k = starsTap.length - 1; k >= 0; k--) {
            const st = starsTap[k], a = t - st.t0; if (a > 1.0) { starsTap.splice(k, 1); continue; }
            ring(g, st.x, st.y, 1 + a * 11, SM.gold, 0.85 * (1 - a));
            if (st.y < midY) ring(g, st.x, 2 * midY - st.y, 1 + a * 11, SM.star, 0.55 * (1 - a));
          }
        };
      }

      // ======================== STANDARD MODE ========================
      const rf = rareOf(g, 'Ice Skating Pond', 'Golden Skates', 'Shooting Star');
      T(g, 'Rare Find', rf.label);
      const E = extraOf(g, 'Ice Skating Pond');
      const shoreAccK = wchoose(E, g, 'None', [['None', 24], ['Cocoa Cart', 20], ['Snowman', 20], ['Park Bench', 18], ['Lantern Posts', 18]]);
      const iceStyleK = wchoose(E, g, 'Classic', [['Classic', 24], ['Frost Stars', 20], ['Snow Rim', 20], ['Glint Sheen', 18], ['Blue Veins', 18]]);
      const venueK = wchoose(R, g, 'Lakeside Hut', [['Lakeside Hut', 32], ['Gazebo', 22], ['Stone Bridge', 18], ['Town Square', 15], ['Bonfire Cove', 13]]);
      const skyK = wchoose(R, g, 'Twilight', [['Twilight', 32], ['Night', 24], ['Snowfall', 20], ['Golden Dusk', 14], ['Moonrise', 10]]);
      const bulbK = wchoose(R, g, 'Warm White', [['Warm White', 35], ['Party', 25], ['Amber', 20], ['Lanterns', 12], ['Icicle', 8]]);
      const formK = wchoose(R, g, 'Figure Loop', [['Figure Loop', 35], ['Figure Eight', 25], ['Pair Waltz', 20], ['Hockey', 12], ['Lantern Skate', 8]]);
      const count = g.home ? 3 : R.pick([2, 3, 3]), hutK = choose(R, g, 'Red', Object.keys(IP_HUTS)), side = g.home ? -1 : R.sign();
      const lampsN = g.home ? 1 : R.pick([1, 2]);
      T(g, 'Venue', venueK); T(g, 'Evening', skyK); T(g, 'Lights', bulbK); T(g, 'Formation', formK);
      T(g, 'Shore Accent', shoreAccK); T(g, 'Ice Surface', iceStyleK);

      const TM = IP_SKIES[skyK], SN = TM.snow, ICE = TM.ice, sky = TM.sky, TR = TM.tree, KEY = hx('#ffc670');
      const under = (c, k, m = 4) => mix(c, TM.amb, (1 - TM.lit) * (0.8 - k / m * 0.6));
      const ink = mix(TR[0], hx('#080a16'), 0.42);
      const sMid = Math.round(n * (venueK === 'Town Square' ? 0.40 : g.home ? 0.36 : R.range(0.34, 0.39)));
      const scx = n * (g.home ? 0.5 : R.range(0.42, 0.58)), srx = n * 0.82, sry = venueK === 'Town Square' ? n * 0.08 : n * 0.48;
      const shore = new Int32Array(n);
      for (let x = 0; x < n; x++) shore[x] = Math.round(sMid + sry * (1 - Math.sqrt(Math.max(0, 1 - ((x + 0.5 - scx) / srx) ** 2))));
      const onIce = (x, y) => x >= 0 && x < n && y < n && y >= shore[x];

      const bg = K.layer(n);
      grad(bg, 0, sMid + 2, sky);
      for (let k = 0; k < TM.stars; k++) { const x = Math.floor(K.hash(k, 1, seed) * n), y = Math.floor(K.hash(k, 2, seed) * sMid * 0.42); put(bg, x, y, mix(sky[2], WHITE, K.hash(k, 3, seed) > 0.7 ? 0.6 : 0.3)); }
      const moonX = venueK === 'Gazebo' ? Math.round(n * 0.22) : Math.round(n * 0.52);
      if (TM.moon) {
        const mx = moonX, my = Math.round(sMid * 0.34);
        K.glow(bg, mx, my, 12 * s, hx('#d8e6ff'), 4, 0.25);
        K.ell(bg, mx, my, 4.2, 4.2, (x, y, nx) => nx < -0.35 ? hx('#ccd6e6') : hx('#f6f4e4'));
      }
      const treeTop = new Int32Array(n).fill(n);
      if (venueK !== 'Town Square') {
        for (const [row, hMin, hMax, col] of [[0, 11, 16, TR[2]], [1, 7, 12, TR[0]]]) {
          for (let k = 0, x = -2 + row * 3; x < n + 4; k++) {
            const h = (hMin + (hMax - hMin) * K.hash(k, 11 + row, seed)) * s, w = h * 0.34, xc = Math.round(x), base = shore[clamp(xc, 0, n - 1)] - 1;
            for (let q = 0; q < h; q++) {
              const hw = w * (q / h) * (1 - 0.2 * ((q % Math.round(4 * s)) / 4)), y = Math.round(base - h + q);
              for (let xx = Math.round(xc - hw); xx <= Math.round(xc + hw); xx++) if (xx >= 0 && xx < n && y >= 0) { put(bg, xx, y, col); if (y < treeTop[xx]) treeTop[xx] = y; }
            }
            x += w * 1.25 + K.hash(k, 2 + row, seed) * 2 * s;
          }
        }
      }
      // Snow bank & glossy ice
      const iceH = y => { const v = (y - sMid) / (n - sMid); return v < 0.22 ? 5 : v < 0.5 ? 4 : 3; };
      for (let x = 0; x < n; x++) {
        for (let y = shore[x] - 2; y < shore[x]; y++) if (y >= 0) bg.d[y * n + x] = y === shore[x] - 2 ? SN[4] : SN[3];
        const refl = Math.max(1, Math.round((shore[x] - Math.min(treeTop[x], shore[x])) * 0.22));
        for (let y = shore[x]; y < n; y++) {
          let k;
          if (y - shore[x] < refl) k = 1;
          else { const v = (y - sMid) / (n - sMid) * 3, b = Math.floor(v), f = v - b; k = 5 - clamp(f > 0.75 && (f - 0.75) / 0.25 > X.dith4(x, y) ? b + 1 : b, 0, 2); }
          if (y === shore[x]) k = 0;
          bg.d[y * n + x] = ICE[k];
        }
      }
      for (const [fy, len] of [[0.5, 0.5], [0.78, 0.35]]) { const y = Math.round(sMid + (n - sMid) * fy), x0 = Math.round(n * (0.1 + 0.4 * K.hash(fy * 10, 5, seed))); for (let x = x0; x < Math.min(n, x0 + n * len); x++) if (onIce(x, y)) bg.d[y * n + x] = ICE[iceH(y) + 1]; }
      // Extra shown-only Ice Surface accents baked onto pond
      if (iceStyleK === 'Frost Stars') {
        for (let k = 0; k < 8; k++) {
          const fx = 6 + ((k * 13 + seed) % (n - 12)), fy = sMid + 4 + ((k * 7 + seed) % Math.max(4, n - sMid - 7));
          if (onIce(fx, fy)) { put(bg, fx, fy, WHITE); put(bg, fx - 1, fy, ICE[6]); put(bg, fx + 1, fy, ICE[6]); put(bg, fx, fy - 1, ICE[6]); put(bg, fx, fy + 1, ICE[6]); }
        }
      } else if (iceStyleK === 'Snow Rim') {
        for (let x = 0; x < n; x++) {
          const sy = shore[x];
          if (sy < n) { bg.d[sy * n + x] = SN[5]; if (sy + 1 < n && ((x + seed) % 3 !== 0)) bg.d[(sy + 1) * n + x] = SN[4]; }
        }
      } else if (iceStyleK === 'Glint Sheen') {
        for (let y = sMid + 2; y < n - 1; y += 3) for (let x = 0; x < n; x++) {
          if (onIce(x, y) && ((x + y * 2) % 15 < 4)) bg.d[y * n + x] = mix(bg.d[y * n + x], WHITE, 0.32);
        }
      } else if (iceStyleK === 'Blue Veins') {
        for (let k = 0; k < 4; k++) {
          const x0 = 4 + k * 12, y0 = sMid + 3 + (k & 1) * 5;
          line(bg, x0, y0, x0 + 8, y0 + 10, (px, py) => { if (onIce(px, py)) bg.d[py * n + px] = ICE[1]; });
        }
      }

      // ---- Venue Architecture, Lights & Reflections
      const WIN = pal(['#e0883a', '#ffbe5a', '#ffe49c', '#fff6dc']);
      const LAMP = pal(['#f0a040', '#ffd27a', '#ffe8b0']), POST = mix(hx('#141824'), TM.amb, 0.3), bulbs = pal(BULBS[bulbK]);
      const lights = [], srcs = [];
      let chx = -1, chy = -1, hotX = n * 0.5, bonfire = null;
      const addPost = (x) => {
        const top = shore[clamp(x, 0, n - 1)] - Math.round(17 * s);
        rect(bg, x, top + 3, 1, shore[clamp(x, 0, n - 1)] - top - 3, POST);
        rect(bg, x - 1, shore[clamp(x, 0, n - 1)] - 1, 3, 1, POST);
        shine(bg, halo(n, x + 0.5, top + 1.5, 7 * s, 4), KEY, 0.26);
        rect(bg, x - 1, top - 1, 3, 1, POST); put(bg, x, top - 2, POST);
        rect(bg, x - 1, top, 3, 3, LAMP[0]); rect(bg, x, top, 1, 3, LAMP[1]); put(bg, x, top + 1, LAMP[2]);
        rect(bg, x - 1, top + 3, 3, 1, POST);
        srcs.push({ x: x + 0.5, y: top + 1.5, hw: 1.5, a: 0.5, len: 0.8, c: hx('#ffc670') });
        return top;
      };
      const addString = (x1, y1, x2, y2, sag = 3) => {
        const xa = Math.min(x1, x2), xb = Math.max(x1, x2), ya = xa === x1 ? y1 : y2, yb = xa === x1 ? y2 : y1;
        for (let x = xa + 1; x < xb; x++) {
          const u = (x - xa) / Math.max(1, xb - xa), y = Math.round(ya + (yb - ya) * u + sag * 4 * u * (1 - u));
          put(bg, x, y, mix(POST, sky[Math.min(3, sky.length - 1)], 0.3));
          if ((x - xa) % 3 === 2 && xb - x > 1) lights.push({ x: x + 0.5, y: y + 1, c: bulbs[lights.length % bulbs.length], lantern: bulbK === 'Lanterns' });
        }
      };

      if (venueK === 'Lakeside Hut') {
        const HUT = K.tones(under(hx(IP_HUTS[hutK]), 1));
        const hw = Math.round(15 * s), hh = Math.round(9 * s), hx0 = side < 0 ? 1 : n - hw - 1, roofH = 5;
        const hb = Math.min(...Array.from({ length: hw }, (_, q) => shore[clamp(hx0 + q, 0, n - 1)])) - 1;
        for (let x = hx0; x < hx0 + hw; x++) for (let y = hb; y < shore[clamp(x, 0, n - 1)]; y++) put(bg, x, y, SN[4]);
        const HL = K.layer(n);
        for (let y = hb - hh; y < hb; y++) for (let x = hx0; x < hx0 + hw; x++) put(HL, x, y, (x - hx0) % 3 === 2 ? HUT[1] : HUT[2]);
        for (let q = 0; q <= roofH; q++) { const y = hb - hh - q, inset = q * 1.3 - 2; for (let x = Math.round(hx0 + inset); x < Math.round(hx0 + hw - inset); x++) put(HL, x, y, q === 0 ? SN[2] : q < 2 ? SN[4] : SN[5]); }
        chx = Math.round(hx0 + hw * (side < 0 ? 0.25 : 0.7)); chy = hb - hh - roofH - 3;
        rect(HL, chx, hb - hh - roofH - 1, 2, roofH, HUT[0]);
        K.commit(bg, HL, ink);
        const WW = 5, WH = 4, DW = 3, DH = 6;
        const wx = hx0 + Math.round(hw * (side < 0 ? 0.52 : 0.14)), wy = hb - hh + 2, dx = hx0 + Math.round(hw * (side < 0 ? 0.14 : 0.66));
        hotX = wx + WW / 2;
        shine(bg, halo(n, hotX, wy + WH / 2, 13 * s, 4, 0.8), KEY, 0.3);
        for (let y = 0; y < WH; y++) for (let x = 0; x < WW; x++) put(bg, wx + x, wy + y, y === 0 || x === 2 ? WIN[1] : y === 1 && x !== 0 && x !== 4 ? WIN[3] : WIN[2]);
        for (let y = 0; y < DH; y++) for (let x = 0; x < DW; x++) put(bg, dx + x, hb - DH + y, x === 0 ? HUT[0] : WIN[y < 2 ? 1 : 2]);
        srcs.push({ x: hotX, y: wy + WH / 2, hw: 2.5, a: 0.76, len: 1, c: hx('#ffcf80') }, { x: dx + DW / 2, y: hb - DH / 2, hw: 1.5, a: 0.5, len: 0.7, c: hx('#ffb45c') });
        const posts = [];
        for (let k = 0; k < lampsN; k++) { const f = lampsN === 1 ? (g.home ? 0.74 : R.range(0.66, 0.8)) : [R.range(0.5, 0.58), R.range(0.84, 0.9)][k]; posts.push(Math.round(side < 0 ? n * f : n * (1 - f))); }
        const tops = posts.map(addPost);
        addString(side < 0 ? hx0 + hw - 1 : hx0, hb - hh - 1, posts[0], tops[0] + 1, 3);
      } else if (venueK === 'Gazebo') {
        const gx = Math.round(n * 0.5), gb = shore[gx] - 1, gw = 16, gh = 10;
        const GL = K.layer(n), WOOD = K.tones(under(hx('#c8b8a8'), 2));
        rect(GL, gx - (gw >> 1), gb - 2, gw, 2, WOOD[1]);
        for (const ox of [-7, -2, 2, 7]) rect(GL, gx + ox, gb - gh, 1, gh - 2, WOOD[2]);
        for (let q = 0; q <= 5; q++) rect(GL, gx - 9 + q, gb - gh - q, 19 - q * 2, 1, q < 2 ? SN[3] : SN[5]);
        put(GL, gx, gb - gh - 6, LAMP[1]);
        K.commit(bg, GL, ink);
        hotX = gx;
        shine(bg, halo(n, gx, gb - 5, 12, 4, 0.85), KEY, 0.36);
        rect(bg, gx - 5, gb - 8, 11, 5, WIN[1]); rect(bg, gx - 3, gb - 7, 7, 3, WIN[2]); rect(bg, gx - 1, gb - 6, 3, 2, WIN[3]);
        srcs.push({ x: gx, y: gb - 5, hw: 3.5, a: 0.72, len: 1, c: hx('#ffcf80') });
        const pL = addPost(6), pR = addPost(n - 7);
        addString(6, pL + 1, gx - 8, gb - gh, 2.5);
        addString(gx + 8, gb - gh, n - 7, pR + 1, 2.5);
      } else if (venueK === 'Stone Bridge') {
        const by = sMid + 2, ST = K.tones(under(hx('#7c8294'), 2));
        const BL = K.layer(n);
        for (let x = 0; x < n; x++) {
          const u = (x - n * 0.5) / (n * 0.5), top = Math.round(by - 8 - 3 * (1 - u * u));
          const arch = Math.abs(x - n * 0.5) < 13 ? Math.round(by - 6 * (1 - ((x - n * 0.5) / 13) ** 2)) : by + 2;
          for (let y = top; y < arch; y++) put(BL, x, y, y === top ? SN[5] : y === top + 1 ? SN[4] : ((x + y * 3) % 5 === 0 ? ST[0] : ST[1]));
        }
        K.commit(bg, BL, ink);
        for (const lx0 of [12, 38]) {
          const ly = Math.round(by - 12);
          rect(bg, lx0, ly, 1, 3, POST); put(bg, lx0, ly - 1, LAMP[2]);
          shine(bg, halo(n, lx0 + 0.5, ly - 1, 8, 4), KEY, 0.3);
          srcs.push({ x: lx0 + 0.5, y: ly - 1, hw: 2, a: 0.65, len: 0.9, c: hx('#ffcf80') });
        }
        addString(12, Math.round(by - 13), 38, Math.round(by - 13), 2.5);
      } else if (venueK === 'Town Square') {
        // Row of narrow snowy winter gables along far bank
        const TCOLS = pal(['#8e3c34', '#3c5c88', '#8a6838', '#486c58']).map(c => under(c, 1));
        const TL = K.layer(n);
        for (let b = 0; b < 4; b++) {
          const bx = 2 + b * 12, bw = 11, bh = 12 + (b & 1) * 3, hb = shore[clamp(bx + 5, 0, n - 1)] - 1;
          rect(TL, bx, hb - bh, bw, bh, TCOLS[b]);
          for (let q = 0; q <= 4; q++) rect(TL, bx + q, hb - bh - q, bw - q * 2, 1, q < 2 ? SN[3] : SN[5]);
        }
        K.commit(bg, TL, ink);
        for (let b = 0; b < 4; b++) {
          const bx = 2 + b * 12, hb = shore[clamp(bx + 5, 0, n - 1)] - 1;
          for (const wy of [hb - 9, hb - 4]) for (const ox of [2, 7]) {
            rect(bg, bx + ox, wy, 2, 2, WIN[2 + ((b + ox) & 1)]);
          }
          shine(bg, halo(n, bx + 5, hb - 6, 8, 3), KEY, 0.24);
          srcs.push({ x: bx + 5, y: hb - 5, hw: 2.2, a: 0.58, len: 0.9, c: hx('#ffca74') });
        }
        addString(2, 6, n - 3, 8, 3.5);
      } else {
        // Bonfire Cove: roaring shore bonfire with log bench & warm dancing reflections
        const fx = Math.round(n * (side < 0 ? 0.24 : 0.76)), fy = shore[fx] - 2;
        bonfire = { x: fx, y: fy, H: halo(n, fx, fy - 2, 14, 4, 0.85) };
        hotX = fx;
        const LOG = under(hx('#563422'), 1);
        line(bg, fx - 3, fy, fx + 3, fy - 2, LOG); line(bg, fx - 3, fy - 2, fx + 3, fy, LOG);
        // Wooden bench nearby
        const bx = fx + (side < 0 ? 9 : -14), by = shore[clamp(bx + 3, 0, n - 1)] - 2;
        rect(bg, bx, by - 1, 7, 1, LOG); put(bg, bx + 1, by, LOG); put(bg, bx + 5, by, LOG);
        srcs.push({ x: fx, y: fy - 2, hw: 3.2, a: 0.78, len: 1, c: hx('#ffa848') });
        const px = Math.round(n * (side < 0 ? 0.78 : 0.22));
        const top = addPost(px);
        addString(px, top + 1, Math.round(n * 0.5), shore[Math.round(n * 0.5)] - 9, 2.5);
      }

      if (TM.moon) srcs.push({ x: moonX, y: Math.round(sMid * 0.34), hw: 3, a: 0.45, len: 1, c: hx('#dce8ff') });
      // Extra shown-only Shore Accent along open side of snow bank
      if (shoreAccK !== 'None') {
        const ax = side < 0 ? Math.round(n * 0.84) : Math.round(n * 0.16), ay = shore[clamp(ax, 0, n - 1)] - 1;
        if (shoreAccK === 'Snowman') {
          K.ell(bg, ax, ay - 2, 2.4, 2.0, SN[5]); K.ell(bg, ax, ay - 5, 1.6, 1.5, SN[5]);
          put(bg, ax - 1, ay - 5, ink); put(bg, ax + 1, ay - 5, ink); put(bg, ax, ay - 4, hx('#f47c24'));
          rect(bg, ax - 1, ay - 3, 3, 1, hx('#e03c34'));
        } else if (shoreAccK === 'Cocoa Cart') {
          rect(bg, ax - 3, ay - 3, 7, 3, under(hx('#8e482c'), 2));
          for (let dx = -3; dx <= 3; dx++) put(bg, ax + dx, ay - 6, (dx & 1) ? hx('#e6423c') : SN[5]);
          put(bg, ax - 3, ay - 5, under(hx('#6a4428'), 1)); put(bg, ax + 3, ay - 5, under(hx('#6a4428'), 1));
          put(bg, ax, ay - 4, WIN[3]);
        } else if (shoreAccK === 'Park Bench') {
          const bw = under(hx('#7c4c2a'), 2);
          rect(bg, ax - 3, ay - 2, 7, 1, bw); rect(bg, ax - 3, ay - 4, 7, 1, bw);
          put(bg, ax - 2, ay - 1, ink); put(bg, ax + 2, ay - 1, ink);
        } else if (shoreAccK === 'Lantern Posts') {
          for (const ox of [-3, 3]) {
            const lx0 = clamp(ax + ox, 2, n - 3), ly0 = shore[lx0] - 1;
            rect(bg, lx0, ly0 - 5, 1, 5, POST); put(bg, lx0, ly0 - 6, WIN[3]);
          }
        }
      }
      for (const L of lights) L.glow = halo(n, L.x, L.y + 0.5, 1.8 * s, 2);
      for (const S of srcs) {
        const sy = shore[clamp(Math.floor(S.x), 0, n - 1)], my = sy + (sy - S.y) * 0.9, reach = (n - sy) * S.len;
        shine(bg, halo(n, S.x, my, 11 * s, 4, 0.45), S.c, 0.26 * S.a / 0.5);
        for (let y = sy + 1; y < n; y++) {
          const v = 1 - Math.abs(y - my) / (y < my ? my - sy + 1 : reach); if (v <= 0) continue;
          const st = Math.ceil(v * 4) / 4, half = S.hw * (0.5 + 0.5 * st);
          for (let x = Math.round(S.x - half); x < Math.round(S.x + half); x++) if (onIce(x, y)) { const i = y * n + x; bg.d[i] = mix(bg.d[i], S.c, S.a * st * (Math.abs(x + 0.5 - S.x) < S.hw * 0.6 ? 1 : 0.6)); }
        }
      }

      // ---- Skaters & Choreography
      const COATC = R.shuffle(['#2a8a6a', '#3a62c0', '#8a4ab8', '#c08a2a', '#2a8aa0', '#b0405a']), SCARF = R.shuffle(['#f04a3a', '#ffc83a', '#ff78b0']);
      const SKIN = under(hx('#f0b894'), 3), BOOTS = under(hx('#d8d0c8'), 2), BLADE = under(hx('#aab8d0'), 3);
      const lcx = n * 0.5 + (g.home ? 0 : R.range(-0.03, 0.03) * n), lax = n * (g.home ? 0.31 : R.range(0.28, 0.33)), lay = 7.5 * s, lcy = n - 3 * s - lay;
      const dir = g.home ? 1 : R.sign(), w = dir * (g.home ? 0.36 : R.range(0.3, 0.4)), th0 = g.home ? 0.5 : R.range(0, TAU);
      const skaters = [];
      for (let k = 0; k < count; k++) {
        const coat = under(hx(COATC[k]), 2), hat = under(hx(COATC[(k + 2) % COATC.length]), 2), scarf = under(hx(SCARF[k % SCARF.length]), 4);
        skaters.push({
          idx: k, th: th0 + (formK === 'Pair Waltz' && k === 1 ? 0.32 : k * TAU / count),
          twirler: k === 0 || R.bool(0.5), per: R.range(8, 12), off: R.range(0, 8) + (g.home ? 4 : 0), taps: [], step: R.range(0, 1),
          map: { b: mix(hat, WHITE, 0.55), h: hat, H: shade(hat, 0.7), s: SKIN, e: ink, f: scarf, c: coat, C: shade(coat, 0.72), a: shade(coat, 0.85), m: hat, l: under(hx('#2a2c4a'), 1), k: BOOTS, B: BLADE, o: ink },
        });
      }
      const TW = 1.4;
      const at = (S, t) => {
        const a = S.th + w * t;
        if (formK === 'Figure Eight') {
          return { x: lcx + Math.sin(a) * lax, y: lcy + Math.sin(a * 2) * (lay * 0.72), vx: Math.cos(a) * w };
        }
        if (formK === 'Pair Waltz' && S.idx === 1) {
          const a0 = skaters[0].th + w * t;
          return { x: lcx + Math.cos(a0) * (lax * 0.78) + 3.5, y: lcy + Math.sin(a0) * (lay * 0.78) + 1.2, vx: -Math.sin(a0) * w };
        }
        return { x: lcx + Math.cos(a) * lax, y: lcy + Math.sin(a) * lay, vx: -Math.sin(a) * w };
      };
      // Ice scratches + interactive carved skate ribbon
      const scr = new Uint8Array(n * n), ribbon = new Float32Array(n * n);
      const scratch = (x, y) => { x = Math.round(x); y = Math.round(y); if (onIce(x, y) && y > 0 && scr[y * n + x] < 3) scr[y * n + x]++; };
      const trace = (fx, a0, a1) => { let px = null, py = null; for (let a = a0; a <= a1; a += 0.04) { const [x, y] = fx(a); if (px !== null) line({ n, d: scr }, px, py, x, y, scratch); px = x; py = y; } };
      for (let k = 0; k < 2; k++) {
        const r = (k ? -1.5 : 1.2) * s;
        if (formK === 'Figure Eight') trace(a => [lcx + Math.sin(a) * (lax + r), lcy + Math.sin(a * 2) * (lay * 0.72 + r * 0.5)], 0, TAU);
        else trace(a => [lcx + Math.cos(a) * (lax + r * 2), lcy + Math.sin(a) * (lay + r)], 0, TAU);
      }
      for (let k = 0; k < 3; k++) {
        const cx0 = n * R.range(0.15, 0.85), cy0 = R.range(sMid + 6 * s, n - 3 * s), ax = R.range(3, 6) * s, a0 = R.range(0, TAU);
        trace(a => [cx0 + Math.cos(a) * ax, cy0 + Math.sin(a) * ax * 0.45], a0, a0 + R.range(3, 6));
      }
      const SCR = [0, 0.14, 0.22, 0.3], scrC = ICE[6];
      const flakes = TM.snowing ? Array.from({ length: 40 }, (_, k) => ({ x0: R() * n, y0: R() * n, v: R.range(2.5, 4.5) * s, ph: R() * TAU, near: k % 3 === 0 })) : [];
      const smokeC = mix(sky[Math.min(4, sky.length - 1)], WHITE, 0.2);
      const starsTap = [], iceGlowC = mix(ICE[6], WHITE, 0.45);
      let twinkleWave = -9, dragPt = { x: 0, y: 0, t: -9 };

      const drawSkater = (S, p, t) => {
        let spr = Math.floor(t * 2.4 + S.step * 2) & 1 ? SK.a : SK.b, flip = p.vx < 0, spin = -1, hop = 0;
        const l = t + S.off, j = Math.floor(l / S.per); if (S.twirler && l - j * S.per < TW) spin = (l - j * S.per) / TW;
        for (const t0 of S.taps) if (t >= t0 && t < t0 + TW) { spin = (t - t0) / TW; hop = Math.round(Math.sin(spin * Math.PI) * 3.2); }
        if (spin >= 0) { const f = Math.floor(spin * 12) % 4; spr = [SK.front, SK.side, SK.back, SK.side][f]; flip = f === 3; }
        const x = Math.round(p.x) - (spr.w >> 1), y = Math.round(p.y) - spr.h + 1 - hop, W = spr.w;
        const chr = (q, r) => (q < 0 || r < 0 || q >= W || r >= spr.h) ? 46 : spr.c[r * W + (flip ? W - 1 - q : q)];
        // Reflection under blades
        for (let r = 0; r < Math.min(spr.h, 6); r++) {
          const yy = Math.round(p.y) + 1 + r; if (yy >= n) break;
          for (let q = 0; q < W; q++) {
            const ch = chr(q, spr.h - 1 - r); if (ch === 46 || ch === 32) continue;
            const xx = x + q; if (!onIce(xx, yy)) continue;
            const col = S.map[String.fromCharCode(ch)]; if (col) d[yy * n + xx] = mix(d[yy * n + xx], col, 0.32 * (1 - r / 6));
          }
        }
        // Lantern Skate: warm golden pool under skater
        if (formK === 'Lantern Skate') {
          const lx0 = Math.round(p.x + (flip ? -4 : 4)), ly0 = Math.round(p.y - 5 - hop);
          for (let dy = -3; dy <= 5; dy++) for (let dx = -4; dx <= 4; dx++) {
            const xx = lx0 + dx, yy = Math.round(p.y) + dy;
            if (onIce(xx, yy)) { const a = Math.max(0, 1 - Math.hypot(dx, dy) / 5); d[yy * n + xx] = addL(d[yy * n + xx], KEY, a * 0.32); }
          }
          put(g, lx0, ly0, WIN[3]); put(g, lx0, ly0 + 1, WIN[2]);
        }
        const rd = hotX > p.x ? 1 : -1, rim = clamp(0.55 - Math.abs(hotX - p.x) / n * 0.5, 0.2, 0.55);
        K.blit(g, spr, x, y, (ch, q, r) => {
          const c = S.map[String.fromCharCode(ch)]; if (!c || ch === 111) return c;
          const nb = chr(q + rd, r); return nb === 46 || nb === 111 || chr(q, r - 1) === 111 && r < 3 ? addL(c, KEY, rim) : c;
        }, flip);
        // Hockey stick
        if (formK === 'Hockey') {
          const dirX = flip ? -1 : 1;
          line(g, Math.round(p.x) + dirX * 2, Math.round(p.y) - 5, Math.round(p.x) + dirX * 6, Math.round(p.y), under(hx('#7a4e2c'), 2));
          put(g, Math.round(p.x) + dirX * 7, Math.round(p.y), ink);
        }
        // Ice-shaving sparkles during jump-spin
        if (hop > 0) for (let q = 0; q < 4; q++) { const ang = t * 10 + q * TAU / 4; put(g, p.x + Math.cos(ang) * 4, p.y - 1 + Math.sin(ang) * 1.5, iceGlowC); }
      };

      return (t) => {
        for (const tp of g.input.taps()) {
          const tx = tp.x * n, ty = tp.y * n;
          if (ty < sMid) { twinkleWave = t; }
          else {
            starsTap.push({ x: tx, y: ty, t0: t }); if (starsTap.length > 8) starsTap.shift();
            scratch(tx, ty); scratch(tx + 1, ty); scratch(tx - 1, ty); scratch(tx, ty + 1);
          }
          let best = null, bd = 1e9;
          for (const S of skaters) { const p = at(S, t), dd = Math.hypot(tx - p.x, (ty - (p.y - 7)) * 0.7); if (dd < bd) { bd = dd; best = S; } }
          if (best && bd < 12 * s) { best.taps.push(t); if (best.taps.length > 3) best.taps.shift(); }
        }
        if (g.input.down && g.input.inside) {
          const ix = clamp(Math.floor(g.input.x * n), 0, n - 1), iy = clamp(Math.floor(g.input.y * n), 0, n - 1);
          dragPt = { x: ix, y: iy, t };
          if (onIce(ix, iy)) {
            scratch(ix, iy);
            for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const xx = ix + dx, yy = iy + dy; if (onIce(xx, yy)) ribbon[yy * n + xx] = 1; }
          } else twinkleWave = t;
        }
        const dPow = clamp(1 - (t - dragPt.t) * 1.2, 0, 1);

        d.set(bg.d);
        for (let i = 0; i < n * n; i++) {
          if (scr[i]) d[i] = mix(d[i], scrC, SCR[scr[i]]);
          if (ribbon[i] > 0.02) { d[i] = addL(d[i], KEY, ribbon[i] * 0.6); ribbon[i] *= 0.96; }
        }
        // Crackling bonfire flames + sparks
        if (bonfire) {
          const fl = 0.75 + 0.25 * Math.sin(t * 9);
          addShine(g, bonfire.H, hx('#ff9438'), 0.28 * fl);
          for (let q = -2; q <= 2; q++) {
            const fh = Math.round((3.6 - Math.abs(q) * 0.9) + Math.sin(t * 11 + q * 2) * 1.2);
            for (let y = 0; y < fh; y++) put(g, bonfire.x + q, bonfire.y - 1 - y, y < 1 ? WIN[3] : y < 2 ? WIN[2] : hx('#f2642c'));
          }
          for (let q = 0; q < 4; q++) {
            const u = ((t * 0.9 + q * 0.25) % 1), sx = bonfire.x + Math.sin(t * 4 + q * 2) * 2.5, sy = bonfire.y - 3 - u * 10;
            put(g, sx, sy, u < 0.5 ? WIN[3] : hx('#ff8c38'));
          }
        }
        // String lights twinkle (with interactive cascade wave!)
        const wAge = t - twinkleWave;
        for (let k = 0; k < lights.length; k++) {
          const L = lights[k];
          const wave = (wAge >= 0 && wAge < 1.2) ? Math.max(0, 1 - Math.abs(k / Math.max(1, lights.length) - wAge / 1.0) * 4) : 0;
          const tw = 0.75 + 0.25 * Math.sin(t * 1.7 + k * 1.3) + wave * 0.6;
          shine(g, L.glow, L.c, 0.3 * tw);
          put(g, Math.floor(L.x), Math.floor(L.y), tw > 0.88 ? mix(L.c, WHITE, 0.5) : L.c);
          if (L.lantern) put(g, Math.floor(L.x), Math.floor(L.y) + 1, L.c);
        }
        // Chimney smoke
        if (chx >= 0) for (let k = 0; k < 5; k++) { const a = ((t * 0.45 + k / 5) % 1), x = chx + 1 - side * a * 4 * s + Math.sin(t + k) * 0.7, y = chy - a * 7 * s; if (y < 0) continue; const c = mix(smokeC, sky[2], a); put(g, x, y, c); put(g, x + 1, y, c); }
        if (TM.snowing) for (const F of flakes) { if (F.near) continue; const y = ((F.y0 + F.v * t) % (n + 4)) - 2, x = (((F.x0 + Math.sin(t * 0.9 + F.ph) * 1.5) % n) + n) % n; put(g, x, y, SN[4]); }
        // Hockey puck sliding across the ice
        if (formK === 'Hockey') {
          const px = lcx + Math.cos(t * 1.9) * (lax * 0.55), py = lcy + Math.sin(t * 2.7) * (lay * 0.55);
          put(g, px, py, ink); put(g, px + 1, py, ink);
        }
        // Skaters (slightly attracted toward active drag point!)
        const now = skaters.map(S => {
          const p = at(S, t);
          if (dPow > 0 && dragPt.y >= sMid) {
            p.x += (dragPt.x - p.x) * 0.14 * dPow;
            p.y += (dragPt.y - p.y) * 0.14 * dPow;
          }
          return { S, p };
        }).sort((a, b) => a.p.y - b.p.y);
        for (const { S, p } of now) {
          drawSkater(S, p, t);
          if (rf.tier === 1 && S.idx === 0) {
            // Rare · Golden Skates glimmering on lead skater's blades + golden sparkle trail
            const bx = Math.round(p.x), by = Math.round(p.y);
            put(g, bx - 1, by, hx('#ffe468')); put(g, bx, by, WHITE); put(g, bx + 1, by, hx('#e6a820'));
            const dirX = p.vx >= 0 ? -1 : 1;
            for (let q = 1; q <= 4; q++) {
              const sx0 = bx + dirX * (q * 2), sy0 = by + ((q & 1) ? 0 : -1);
              if (onIce(sx0, sy0)) put(g, sx0, sy0, q < 3 ? hx('#fff092') : hx('#e6aa28'));
            }
          }
        }
        // Secret · Shooting Star streaking across the winter night sky with ice reflection!
        if (rf.tier === 2) {
          const u = (t * 0.42) % 1;
          const sx0 = 4 + u * (n - 8), sy0 = 3 + u * (sMid * 0.45);
          for (let q = 0; q < 8; q++) {
            const tx = Math.round(sx0 - q * 1.15), ty = Math.round(sy0 - q * 0.48);
            if (tx >= 0 && tx < n && ty >= 0 && ty < sMid) {
              put(g, tx, ty, q === 0 ? WHITE : q < 3 ? hx('#fff098') : q < 6 ? hx('#8ce0ff') : mix(d[ty * n + tx], hx('#8ce0ff'), 0.45));
            }
          }
          // Twinkling cross flash at star head & shimmer on frozen pond below
          put(g, Math.round(sx0), Math.round(sy0) - 1, hx('#fff4b4')); put(g, Math.round(sx0) + 1, Math.round(sy0), hx('#fff4b4'));
          const ry = clamp(Math.round(sMid + (sMid - sy0) * 1.1), sMid + 2, n - 2);
          if (onIce(Math.round(sx0), ry)) { put(g, Math.round(sx0), ry, hx('#fff098')); put(g, Math.round(sx0) - 1, ry, hx('#8ce0ff')); }
        }
        // Frost star bursts on tap
        for (let k = starsTap.length - 1; k >= 0; k--) {
          const st = starsTap[k], a = t - st.t0; if (a > 0.95) { starsTap.splice(k, 1); continue; }
          ring(g, st.x, st.y, 1 + a * 9, iceGlowC, 0.8 * (1 - a / 0.95), 0.55);
          put(g, st.x, st.y, WHITE); put(g, st.x + 1, st.y, iceGlowC); put(g, st.x - 1, st.y, iceGlowC); put(g, st.x, st.y - 1, iceGlowC); put(g, st.x, st.y + 1, iceGlowC);
        }
        if (TM.snowing) for (const F of flakes) { if (!F.near) continue; const y = ((F.y0 + F.v * 1.3 * t) % (n + 4)) - 2, x = (((F.x0 + Math.sin(t * 0.9 + F.ph) * 2) % n) + n) % n; put(g, x, y, SN[5]); put(g, x + 1, y, SN[4]); }
      };
    },
  });
})();

// Daily issue: from collections-replacements/lab/public/js/p86-winter-days.js (server/tools/import-daily-issue.mjs), its counted pieces only
// Lab family · Winter Days: cold days seen up close, as chunky pixel art. A snow-block igloo glowing on a blue evening,
// snow monkeys soaking in a steaming hot spring, a husky team pulling a sled under a low winter sun. Each scene has one
// light and everything in it is lit by that.
(function () {
  'use strict';
  const Math = window.Math;
  const P = window.Proto, U = P.U, X = U.X, K = U.K4;
  const add = def => P.addPixel(Object.assign({ set: 4, fam: 'Winter Days' }, def));
  const T = (g, k, v) => (g.trait ? g.trait(k, v) : v);
  const { put, rect } = X;
  const hx = K.hx, TAU = Math.PI * 2;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const mix = (a, b, t) => X.mixPk(a, b, clamp(t, 0, 1));
  const pal = a => a.map(hx);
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
  // a seeded choice; the opening variation keeps its home look (R is drawn either way, so later draws line up)
  const choose = (R, g, home, opts) => { const v = R.pick(opts); return g.home ? home : v; };
  const wchoose = (R, g, home, opts) => { const v = wpick(R, opts); return g.home ? home : v; };
  // a vertical gradient through a ramp, dithered only between neighbouring steps
  function grad(L, y0, y1, ramp) {
    const { n, d } = L, k = ramp.length - 1;
    for (let y = Math.max(0, y0); y < Math.min(n, y1); y++) {
      const v = (y - y0 + 0.5) / (y1 - y0) * (k + 1) - 0.5, b = Math.floor(v), f = v - b;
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
  function shine(g, H, col, a) { const { d } = g, { idx, w } = H; for (let k = 0; k < idx.length; k++) d[idx[k]] = addL(d[idx[k]], col, w[k] * a); }
  const lum = c => (0.299 * (c & 255) + 0.587 * (c >> 8 & 255) + 0.114 * (c >> 16 & 255)) / 255;
  // falling snow: flakes on their own clocks, wrapped round the frame; near ones are 2 cells
  function makeFlakes(R, n, count, wind) {
    return Array.from({ length: count }, () => ({ x: R.range(0, n), y: R.range(0, n), v: R.range(1.6, 3.4), sw: R.range(0, TAU), big: R.bool(0.22), w: wind * R.range(0.7, 1.3) }));
  }
  function flakeAt(f, t, n) {
    const y = ((f.y + f.v * (f.big ? 1.5 : 1) * t) % (n + 4) + n + 4) % (n + 4) - 2;
    const x = ((f.x + f.w * t + Math.sin(t * 1.1 + f.sw) * 1.2) % n + n) % n;
    return [Math.floor(x), Math.floor(y)];
  }

  // ---------------------------------------------------------------- Igloo
  const IG_SKY = {
    'Blue Hour': { sky: pal(['#0b1236', '#121c4c', '#1b2a62', '#273c7a', '#365290', '#4c68a4', '#6884b8']), snow: pal(['#18204a', '#233262', '#30447c', '#435a96', '#5c76b0', '#7c96c8', '#a4bce0']), hill: hx('#2c3f78'), stars: 9, moon: false, aurora: false, flakes: 16 },
    Twilight: { sky: pal(['#120e34', '#1e1648', '#2e1f5c', '#46296a', '#663672', '#8e4a74', '#bc6c76']), snow: pal(['#1c1a46', '#2a285e', '#3c3a78', '#544e90', '#7068a8', '#9286c0', '#bcaed8']), hill: hx('#3a3070'), stars: 7, moon: false, aurora: false, flakes: 14 },
    Aurora: { sky: pal(['#060c20', '#0a1432', '#102046', '#1a2e5c', '#264072', '#365488', '#4a6ca0']), snow: pal(['#121c3c', '#1c2c56', '#284072', '#3a5890', '#5274ae', '#7496c8', '#a4c0e2']), hill: hx('#1e325c'), stars: 12, moon: false, aurora: true, flakes: 12 },
    Moonlit: { sky: pal(['#050a1e', '#08102a', '#0c1636', '#121e44', '#1a2852', '#243460', '#30426e']), snow: pal(['#121a3a', '#1a284e', '#263866', '#344c80', '#48649a', '#6680b4', '#90a8d0']), hill: hx('#1c2a54'), stars: 15, moon: true, aurora: false, flakes: 12 },
    Blizzard: { sky: pal(['#1a2240', '#202a4a', '#283456', '#323e60', '#3e4a6c', '#4c5878', '#5c6884']), snow: pal(['#1e2648', '#2a345a', '#38446e', '#4a5884', '#606e9a', '#7c8ab0', '#a4b2ce']), hill: hx('#36426a'), stars: 0, moon: false, aurora: false, flakes: 48 },
  };
  const IG_LAMP = {
    Amber: pal(['#c8602a', '#f4943e', '#ffc066', '#ffe2a0', '#fff8dc']),
    Candle: pal(['#c88a2c', '#f2b84a', '#ffd874', '#fff0b0', '#fffcea']),
    Rose: pal(['#c04a3c', '#f07a56', '#ffa882', '#ffd4b8', '#fff4ea']),
    Hearth: pal(['#b83a1c', '#e86826', '#ffa03c', '#ffd678', '#fff5cc']),
  };
  const IG_PARKA = {
    Red: pal(['#3a1420', '#6c2030', '#a8323a', '#d65a4a']),
    Teal: pal(['#12303a', '#1a4e58', '#24767a', '#3ea29a']),
    Ochre: pal(['#422a14', '#764c1c', '#b47c28', '#e0ac48']),
    Plum: pal(['#2a1430', '#4a2052', '#703078', '#9a4c9c']),
    Pine: pal(['#142a1e', '#1e4a30', '#2c6e42', '#4c9c5e']),
  };
  const IG_FIG = K.spr([
    '..ppppp..',
    '.ppfffpp.',
    'ppfsssfpp',
    'pfsesesfp',
    'pfsssssfp',
    'ppfsssfpp',
    '.ppfffpp.',
    '.PPpppPP.',
    'PPpppppPP',
    'PPpppppPP',
    'PPpppppPP',
    '.PpppppP.',
    '.PPPPPPP.',
    '..ll.ll..',
    '..ll.ll..',
    '.bbb.bbb.',
  ]);
  const IG_FOX = K.spr([
    'e.e....',
    'www..t.',
    'wew.ttt',
    'wwwwwtt',
    '.wwwwt.',
    '.s..s..',
  ]);
  const IG_OWL = K.spr([
    '.wwwww.',
    'wweweww',
    'wwwbwww',
    '.wswsw.',
    '.wwwww.',
    '..d.d..',
  ]);
  const IG_DOG_CURLED = K.spr([
    '..d.d...',
    '.dwwd...',
    'dwewdd..',
    'dwwwwwwd',
    '.ddwwdd.',
  ]);

  function makeIglooCrystal(leg, g) {
    const R = leg.R, { n, d } = g;
    const prismK = wpick(R, [['Sapphire', 40], ['Amethyst', 32], ['Aurora Opal', 28]]);
    const icicleK = wpick(R, [['Cathedral', 55], ['Open Rim', 45]]);
    const formK = wpick(R, [['Twin Spires', 40], ['Crystal Monolith', 32], ['Frozen Arch', 28]]);
    T(g, 'Prism', prismK); T(g, 'Icicles', icicleK); T(g, 'Formation', formK);
    const PAL = {
      Sapphire: {
        cav: pal(['#050a1e', '#0a1432', '#12224c', '#1c3468', '#2a4c84']),
        ice: pal(['#142c58', '#224c84', '#387cb2', '#5cb4dc', '#9ce6fa', '#e8fcff']),
        core: pal(['#2c9cc8', '#5cd6f0', '#9ef0ff', '#dffcff', '#ffffff']),
        glow: hx('#48d4f4'), caust: hx('#78ecff'),
      },
      Amethyst: {
        cav: pal(['#0d061c', '#180e34', '#261850', '#38266c', '#4e3888']),
        ice: pal(['#24184a', '#3e2c76', '#6248a8', '#9072d4', '#c6aaf4', '#f2e8ff']),
        core: pal(['#a64cb8', '#dc7ce8', '#f6b4ff', '#ffe2ff', '#ffffff']),
        glow: hx('#e080f8'), caust: hx('#f4b4ff'),
      },
      'Aurora Opal': {
        cav: pal(['#05101e', '#0a1c32', '#122c4a', '#1c4064', '#2a587e']),
        ice: pal(['#16344c', '#245874', '#36889e', '#58bea8', '#9ae8cc', '#e8fff6']),
        core: pal(['#d88838', '#f6c260', '#9ef2da', '#d8fff4', '#ffffff']),
        glow: hx('#66e4c8'), caust: hx('#ffe29c'),
      },
    }[prismK];
    const ink = mix(PAL.cav[0], hx('#060818'), 0.5);
    const cx = Math.round(R.range(20, 30)), yB = 34, rx = R.range(15, 18), ry = rx * R.range(0.95, 1.06);
    const tx = Math.round(clamp(cx + R.range(-4, 4), 14, 36)), tyB = yB;
    const ox = 8.0, oy = 9.8, ix = 4.6, iy = 6.8;
    const bg = new Uint32Array(n * n), B = { n, d: bg };
    grad(B, 0, yB, PAL.cav);
    grad(B, yB, n, [PAL.cav[2], PAL.cav[1], PAL.cav[1], PAL.cav[0]]);
    const stars = [];
    for (let k = 0; k < (icicleK === 'Open Rim' ? 18 : 7); k++) {
      stars.push({ x: R.int(1, n - 2), y: R.int(2, yB - 10), ph: R.range(0, TAU), sp: R.range(1, 2.5) });
    }
    const drawSpire = (L2, sx, sy, w, h, lean) => {
      for (let r = 0; r < h; r++) {
        const u = r / h, hw = Math.max(0, Math.round(w * (1 - u * 0.85)));
        const px = Math.round(sx + lean * u), py = Math.round(sy - r);
        if (py < 0 || py >= n) continue;
        for (let x = px - hw; x <= px + hw; x++) {
          if (x < 0 || x >= n) continue;
          const side = x < px ? 4 : x === px ? 5 : 2;
          L2.d[py * n + x] = PAL.ice[clamp(side - (u < 0.25 ? 1 : 0), 1, 5)];
        }
      }
    };
    const Lf = K.layer(n);
    if (formK === 'Twin Spires') {
      drawSpire(Lf, 6, yB, 3.5, 18, -2); drawSpire(Lf, 10, yB, 2.5, 12, 1);
      drawSpire(Lf, 43, yB, 3.5, 17, 2); drawSpire(Lf, 39, yB, 2.5, 11, -1);
    } else if (formK === 'Crystal Monolith') {
      const side = cx > 25 ? 8 : 42;
      drawSpire(Lf, side, yB, 5.5, 24, side < 25 ? 3 : -3);
      drawSpire(Lf, side + (side < 25 ? 5 : -5), yB, 3, 14, side < 25 ? 2 : -2);
    } else {
      for (let x = 2; x < n - 2; x++) {
        const u = (x - 25) / 23, ay = Math.round(7 + u * u * 27);
        for (let k = 0; k < 3; k++) if (ay + k < yB) put(Lf, x, ay + k, k === 0 ? PAL.ice[4] : k === 1 ? PAL.ice[2] : PAL.ice[1]);
      }
      drawSpire(Lf, 5, yB, 3, 12, 1); drawSpire(Lf, 45, yB, 3, 12, -1);
    }
    K.commit(B, Lf, ink);
    // faceted crystal dome (Voronoi facets precomputed once)
    const fSites = [];
    for (let k = 0; k < 22; k++) {
      const a = R.range(-Math.PI, 0), rr = Math.sqrt(R.range(0.05, 0.95));
      fSites.push({ x: cx + Math.cos(a) * rx * rr, y: yB + Math.sin(a) * ry * rr, shade: R.int(1, 5), ph: R.range(0, TAU) });
    }
    const inDome = new Uint8Array(n * n);
    const facetCells = [];
    for (let y = Math.max(0, Math.floor(yB - ry)); y < yB; y++) for (let x = 0; x < n; x++) {
      const nx = (x + 0.5 - cx) / rx, ny = (yB - (y + 0.5)) / ry;
      if (nx * nx + ny * ny > 1) continue;
      const i = y * n + x;
      inDome[i] = 1;
      let b1 = 0, d1 = 1e9, d2 = 1e9;
      for (let k = 0; k < fSites.length; k++) {
        const dd = (x - fSites[k].x) ** 2 + (y - fSites[k].y) ** 2;
        if (dd < d1) { d2 = d1; d1 = dd; b1 = k; } else if (dd < d2) d2 = dd;
      }
      const edge = Math.sqrt(d2) - Math.sqrt(d1) < 0.72;
      const lit = ny * 0.55 - nx * 0.3 + (fSites[b1].shade - 3) * 0.22;
      if (edge) bg[i] = PAL.ice[5];
      else {
        bg[i] = PAL.ice[clamp(Math.round(2.4 + lit * 2.1), 0, 4)];
        if ((b1 & 3) === 0) facetCells.push(i, b1);
      }
    }
    K.edge(B, inDome, ink);
    // crisp flat-bottomed arched crystal doorway
    const inArch = new Uint8Array(n * n), inDoor = new Uint8Array(n * n), doorCells = [];
    for (let y = Math.floor(tyB - oy); y < tyB; y++) for (let x = Math.floor(tx - ox); x <= Math.ceil(tx + ox); x++) {
      if (x < 0 || x >= n || y < 0 || y >= n) continue;
      const ax = (x + 0.5 - tx) / ox, ay = Math.max(0, (tyB - 3 - (y + 0.5)) / (oy - 3));
      if (ax * ax + ay * ay > 1) continue;
      const i = y * n + x, bx = (x + 0.5 - tx) / ix, by = Math.max(0, (tyB - 2 - (y + 0.5)) / (iy - 2));
      if (bx * bx + by * by <= 1) { inDoor[i] = 1; doorCells.push(i, Math.hypot(bx, (tyB - 1.2 - y) / iy)); continue; }
      inArch[i] = 1;
      const a = Math.atan2(tyB - (y + 0.5), x + 0.5 - tx), seg = Math.floor(a / Math.PI * 6);
      bg[i] = PAL.ice[clamp(3 + (seg & 1) + (ay > 0.8 ? 1 : 0), 2, 5)];
    }
    const archAll = new Uint8Array(n * n);
    for (let i = 0; i < n * n; i++) archAll[i] = inArch[i] | inDoor[i];
    K.edge(B, archAll, ink);
    // stalactite icicles across top edge
    const drips = [];
    if (icicleK === 'Cathedral') {
      for (let x = 0; x < n; x++) {
        const edgeBoost = Math.pow(Math.abs(x - 25) / 25, 1.6) * 9;
        const h = Math.round(2 + edgeBoost + (K.hash(x, 11, 3) > 0.55 ? R.range(2, 6) : R.range(0, 2)));
        for (let y = 0; y < Math.min(h, yB - 12); y++) {
          bg[y * n + x] = y === h - 1 ? PAL.ice[5] : (x & 1) ? PAL.ice[3] : PAL.ice[2];
        }
        if (h > 6 && x % 7 === 2) drips.push({ x, y0: Math.min(h, yB - 12), ph: R.range(0, 4) });
      }
    } else {
      for (let k = 0; k < 4; k++) drips.push({ x: k < 2 ? 6 + k * 4 : 38 + k * 2, y0: 4, ph: R.range(0, 4) });
    }
    // foreshortened mirror reflection on flat frozen lake (reads as flat ice, not a circle!)
    for (let y = yB + 1; y < n; y++) {
      const sy = yB - 1 - Math.round((y - yB) * 1.45);
      if (sy < 0) continue;
      const fade = 0.44 * (1 - (y - yB) / (n - yB) * 0.65);
      for (let x = 0; x < n; x++) bg[y * n + x] = mix(bg[y * n + x], bg[sy * n + x], fade);
    }
    // crisp 2-row frozen shoreline band so dome sits firmly on flat ice
    for (let x = 0; x < n; x++) {
      bg[yB * n + x] = PAL.ice[4];
      if (yB + 1 < n) bg[(yB + 1) * n + x] = mix(bg[(yB + 1) * n + x], PAL.ice[2], 0.5);
    }
    const H1 = halo(n, tx, tyB - 3, 14, 4, 0.9), H2 = halo(n, tx, yB + 4, 16, 4, 0.45);
    const side = tx < 25 ? 1 : -1, figX = Math.round(clamp(tx + side * 14, 3, n - 9)), figY = yB - 8;
    const rings = [];
    let evt = 1, pulseT = -99;
    return (t) => {
      for (const tp of g.input.taps()) {
        rings.push({ x: tp.x * n, y: tp.y * n, t0: t, id: evt++ });
        if (rings.length > 5) rings.shift();
        pulseT = t;
      }
      d.set(bg);
      const pulse = clamp(1 - (t - pulseT) / 1.8, 0, 1);
      const fl = 0.92 + 0.08 * Math.sin(t * 5.2) + pulse * 0.4;
      for (const s of stars) {
        if (inDome[s.y * n + s.x]) continue;
        const v = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(t * s.sp + s.ph));
        put(g, s.x, s.y, mix(PAL.cav[2], PAL.ice[5], v));
      }
      for (let y = yB + 2; y < n; y++) {
        const u = (y - yB) / (n - yB), sh = Math.sin(y * 1.1 - t * 2.8) * 1.5;
        for (let x = 0; x < n; x++) {
          const w = Math.sin(x * 0.35 + sh + t * 1.4) * Math.sin(x * 0.18 - t * 1.9 + y * 0.5);
          if (w > 0.72) d[y * n + x] = addL(d[y * n + x], PAL.caust, (0.35 - u * 0.18) * (1 + pulse * 0.5));
        }
      }
      for (let k = 0; k < facetCells.length; k += 2) {
        const i = facetCells[k], fid = facetCells[k + 1];
        const gl = Math.sin(t * 2.4 + fid * 1.7);
        if (gl > 0.65 || pulse > 0.2) d[i] = addL(d[i], PAL.glow, (gl > 0.65 ? 0.25 : 0) + pulse * 0.35);
      }
      shine(g, H1, PAL.glow, 0.24 * fl);
      shine(g, H2, PAL.glow, 0.42 * fl);
      for (let k = 0; k < doorCells.length; k += 2) {
        const i = doorCells[k], v = doorCells[k + 1] / Math.min(1.3, fl);
        const col = v < 0.28 ? PAL.core[4] : v < 0.52 ? PAL.core[3] : v < 0.74 ? PAL.core[2] : v < 0.9 ? PAL.core[1] : PAL.core[0];
        d[i] = col;
        const x = i % n, y = (i - x) / n, ry2 = yB + 1 + Math.round((yB - y) * 0.7);
        if (ry2 < n) {
          const rx2 = x + Math.round(Math.sin(ry2 * 0.9 + t * 4) * 0.7);
          if (rx2 >= 0 && rx2 < n) d[ry2 * n + rx2] = mix(d[ry2 * n + rx2], col, 0.58);
        }
      }
      // hooded crystal-cavern explorer with glowing staff
      rect(g, figX - 1, figY + 2, 5, 5, ink); rect(g, figX, figY + 2, 3, 5, PAL.cav[1]);
      rect(g, figX, figY, 3, 2, PAL.ice[4]); put(g, figX + 1, figY + 1, PAL.core[3]);
      put(g, figX, figY + 7, ink); put(g, figX + 2, figY + 7, ink);
      const stX = figX + (side > 0 ? 4 : -2);
      for (let y = figY - 1; y < figY + 8; y++) put(g, stX, y, PAL.ice[3]);
      put(g, stX, figY - 2, PAL.core[4]); put(g, stX, figY - 1, PAL.core[3]);
      rect(g, figX, yB + 2, 3, 4, mix(d[(yB + 2) * n + figX], PAL.cav[0], 0.45));
      put(g, stX, yB + 5, PAL.core[3]);
      for (const dr of drips) {
        const u = (t * 0.7 + dr.ph) % 2.4;
        if (u < 1.2) {
          const dy = Math.round(dr.y0 + u * u * 16);
          if (dy < yB) put(g, dr.x, dy, PAL.core[3]);
          else if (dy < yB + 4) { put(g, dr.x - 1, yB + 1, PAL.caust); put(g, dr.x + 1, yB + 1, PAL.caust); }
        }
      }
      for (const rg of rings) {
        const age = t - rg.t0;
        if (age < 0 || age > 1.5) continue;
        const rad = 1.5 + age * 14, a = 1 - age / 1.5;
        for (let k = 0; k < 24; k++) {
          const th = k / 24 * TAU, rx2 = Math.round(rg.x + Math.cos(th) * rad), ry2 = Math.round(rg.y + Math.sin(th) * rad);
          if (rx2 >= 0 && rx2 < n && ry2 >= 0 && ry2 < n) d[ry2 * n + rx2] = addL(d[ry2 * n + rx2], PAL.core[3], a * 0.85);
        }
      }
      if (g.input.down && g.input.inside) {
        const mx = Math.round(g.input.x * n), my = Math.round(g.input.y * n);
        for (let y = Math.max(0, my - 5); y <= Math.min(n - 1, my + 5); y++) for (let x = Math.max(0, mx - 5); x <= Math.min(n - 1, mx + 5); x++) {
          const dd = Math.hypot(x - mx, y - my);
          if (dd < 5.2) d[y * n + x] = addL(d[y * n + x], PAL.core[3], (1 - dd / 5.2) * 0.75);
        }
        for (let k = -6; k <= 6; k++) {
          const rx2 = mx + k, ry2 = my - k;
          if (rx2 >= 0 && rx2 < n && ry2 >= 0 && ry2 < n) d[ry2 * n + rx2] = addL(d[ry2 * n + rx2], PAL.caust, 0.55);
        }
      }
    };
  }

  function makeIglooCryoDome(leg, g) {
    const R = leg.R, { n, d } = g;
    const beaconK = wpick(R, [['Solar Amber', 40], ['Plasma Coral', 32], ['Reactor Cyan', 28]]);
    const exoK = wpick(R, [['Ringed Giant', 40], ['Twin Moons', 32], ['Ion Aurora', 28]]);
    const outK = wpick(R, [['Comms Dish', 38], ['Solar Wing', 34], ['Mag-Rover', 28]]);
    T(g, 'Beacon', beaconK); T(g, 'Exoplanet', exoK); T(g, 'Outpost', outK);
    const PAL = {
      'Solar Amber': {
        sky: pal(['#050a18', '#09142b', '#0f2242', '#17345c', '#234a78']),
        ice: pal(['#101b32', '#1b2e50', '#2b4772', '#446896', '#6d94be', '#a8c8e6']),
        ti: pal(['#182236', '#2e3e58', '#566d8c', '#92aec9', '#d6e6f5']),
        core: pal(['#b84818', '#f28426', '#ffc252', '#ffeaa0', '#fffce0']),
        glow: hx('#ff9c38'), rim: hx('#66c8f4'),
      },
      'Plasma Coral': {
        sky: pal(['#080718', '#110f2d', '#1d1946', '#2c2662', '#403880']),
        ice: pal(['#141530', '#23244c', '#383a70', '#545896', '#7e84bc', '#b8bee4']),
        ti: pal(['#1b1e36', '#333a5a', '#5e688e', '#9aa6cc', '#dce4f8']),
        core: pal(['#9c1e34', '#e44252', '#ff7872', '#ffc0b0', '#fff4ec']),
        glow: hx('#ff5c62'), rim: hx('#82a8ff'),
      },
      'Reactor Cyan': {
        sky: pal(['#050b16', '#0a1628', '#11253f', '#1a385a', '#264e78']),
        ice: pal(['#0f1c2e', '#1a304c', '#294a6e', '#3f6a92', '#6694ba', '#a4cce4']),
        ti: pal(['#1a2232', '#324056', '#5c728c', '#9cb4cc', '#e2f0fa']),
        core: pal(['#106e98', '#22b4dc', '#5eeeff', '#befcff', '#f6ffff']),
        glow: hx('#36d8ff'), rim: hx('#ffb854'),
      },
    }[beaconK];
    const ink = hx('#070b18');
    const yH = Math.round(R.range(26, 29));
    const cx = Math.round(R.range(21, 29)), yB = 35, rx = R.range(14.5, 16.5), ry = rx * 0.96;
    const tx = Math.round(clamp(cx + R.range(-4, 4), 14, 36)), tyB = yB + 3;
    const openSide = cx < 25 ? 1 : -1;
    const bg = new Uint32Array(n * n), B = { n, d: bg };
    grad(B, 0, yH, PAL.sky);
    // crisp exoplanet sky landmark
    const stars = [];
    for (let k = 0; k < 22; k++) stars.push({ x: R.int(1, n - 2), y: R.int(1, yH - 5), ph: R.range(0, TAU), sp: R.range(1, 2.6) });
    const px0 = cx < 25 ? 36 : 13, py0 = 10;
    if (exoK === 'Ringed Giant') {
      const pr = 7.4;
      const pPal = beaconK === 'Plasma Coral' ? pal(['#1c183c', '#3c3474', '#6c62a8', '#a69cd8']) : pal(['#102642', '#204a72', '#3c7aa4', '#7cc0dc']);
      // back ring half
      for (let a = -18; a <= 18; a++) {
        const u = a / 18, rx2 = px0 + u * 14.5, ry2 = py0 - 2.2 + u * 4.2 - Math.sqrt(Math.max(0, 1 - u * u)) * 2.4;
        const ix = Math.round(rx2), iy = Math.round(ry2);
        if (ix >= 0 && ix < n && iy >= 0 && iy < yH) { put(B, ix, iy, pPal[2]); put(B, ix, iy + 1, pPal[1]); }
      }
      // planet body with atmospheric bands & terminator
      for (let y = Math.max(0, Math.floor(py0 - pr)); y <= Math.min(yH - 1, Math.ceil(py0 + pr)); y++) {
        for (let x = Math.max(0, Math.floor(px0 - pr)); x <= Math.min(n - 1, Math.ceil(px0 + pr)); x++) {
          const nx = (x + 0.5 - px0) / pr, ny = (y + 0.5 - py0) / pr;
          if (nx * nx + ny * ny > 1) continue;
          const lit = -nx * 0.65 - ny * 0.45 + 0.25;
          const band = Math.sin((ny * 6 + nx * 1.2)) > 0.2 ? 1 : 0;
          bg[y * n + x] = lit < -0.15 ? PAL.sky[1] : pPal[clamp(Math.round(lit * 2.4 + band * 0.6), 0, 3)];
        }
      }
      // front ring half crossing in front of planet
      for (let a = -18; a <= 18; a++) {
        const u = a / 18, rx2 = px0 + u * 14.5, ry2 = py0 - 2.2 + u * 4.2 + Math.sqrt(Math.max(0, 1 - u * u)) * 2.4;
        const ix = Math.round(rx2), iy = Math.round(ry2);
        if (ix >= 0 && ix < n && iy >= 0 && iy < yH) { put(B, ix, iy, PAL.ti[4]); if (iy + 1 < yH) put(B, ix, iy + 1, pPal[3]); }
      }
    } else if (exoK === 'Twin Moons') {
      const m1x = px0, m1y = 9.5, m1r = 6.2;
      K.ell(B, m1x, m1y, m1r, m1r, (x, y, nx, ny) => {
        const lit = -nx * 0.65 - ny * 0.35 + 0.2;
        const cr = (nx + 0.25) ** 2 + (ny - 0.15) ** 2 < 0.12 || (nx - 0.2) ** 2 + (ny + 0.3) ** 2 < 0.08;
        return lit < -0.18 ? PAL.sky[1] : PAL.ice[clamp(Math.round(2.5 + lit * 2.8) - (cr ? 1 : 0), 1, 5)];
      });
      const m2x = clamp(px0 + (px0 < 25 ? 11 : -11), 6, n - 7), m2y = 6;
      K.ell(B, m2x, m2y, 2.7, 2.7, (x, y, nx, ny) => nx + ny > 0.4 ? PAL.sky[2] : PAL.core[3]);
      // tiny orbital ring around second moon
      for (let dx = -4; dx <= 4; dx++) put(B, m2x + dx, m2y + Math.round(dx * 0.25), PAL.ti[4]);
    } else {
      // Ion Aurora + distant orbital elevator spire
      const spX = px0;
      for (let y = 0; y < yH; y++) {
        put(B, spX, y, PAL.ti[3]);
        if (y % 5 === 0) { put(B, spX - 1, y, PAL.rim); put(B, spX + 1, y, PAL.rim); }
      }
      rect(B, spX - 2, 7, 5, 2, PAL.ti[4]);
    }
    // distant jagged exoplanet glacier ridge
    const ridgeTop = new Int32Array(n);
    const rPh = R.range(0, TAU);
    for (let x = 0; x < n; x++) {
      const h = Math.round(yH - 2 - Math.abs(Math.sin(x * 0.11 + rPh)) * 5.5 - Math.abs(Math.sin(x * 0.27)) * 2);
      ridgeTop[x] = h;
      const lit = Math.cos(x * 0.11 + rPh) < 0;
      for (let y = Math.max(0, h); y < yH; y++) bg[y * n + x] = y === h ? PAL.ice[5] : (lit ? PAL.ice[3] : PAL.ice[1]);
    }
    // frozen exoplanet terrain & armored landing apron
    for (let y = yH; y < n; y++) {
      const u = (y - yH) / (n - yH);
      for (let x = 0; x < n; x++) {
        const v = 3.8 - u * 2.2 + Math.sin(x * 0.14 + y * 0.8) * 0.28;
        const k = Math.floor(v), fr = v - k;
        bg[y * n + x] = PAL.ice[clamp(fr > 0.65 && (fr - 0.65) / 0.35 > X.dith4(x, y) ? k + 1 : k, 0, 4)];
      }
    }
    // illuminated landing apron pad lines below the airlock
    for (let y = tyB + 1; y < Math.min(n - 2, tyB + 10); y++) {
      const spread = Math.round(5 + (y - tyB) * 1.15);
      const lx = tx - spread, rx2 = tx + spread;
      if (lx >= 1 && lx < n - 1) bg[y * n + lx] = (y & 1) ? PAL.ti[3] : PAL.core[2];
      if (rx2 >= 1 && rx2 < n - 1) bg[y * n + rx2] = (y & 1) ? PAL.ti[3] : PAL.core[2];
    }
    // pressurized hexagonal glass & titanium Cryo-Dome (sleek geodesic struts + glowing interior)
    const inDome = new Uint8Array(n * n), glassCells = [];
    for (let y = Math.max(0, Math.floor(yB - ry)); y < yB; y++) {
      for (let x = 0; x < n; x++) {
        const nx = (x + 0.5 - cx) / rx, ny = (yB - (y + 0.5)) / ry;
        const r2 = nx * nx + ny * ny;
        if (r2 > 1) continue;
        const i = y * n + x;
        inDome[i] = 1;
        const nz = Math.sqrt(Math.max(0.05, 1 - r2));
        // clean 3D spherical geodesic ribs: 3 crisp horizontal rings + staggered hex vertical struts
        const lat = ny * 3.6, row = Math.floor(lat), fy = lat - row;
        const lon = (Math.atan2(nx, nz) / Math.PI + 0.5) * 5.0 + (row & 1) * 0.5;
        const fx = lon - Math.floor(lon);
        const isRing = fy < 0.16 && row > 0;
        const isStrut = fx < 0.14 && fy >= 0.16;
        const isRim = r2 > 0.87;
        if (isRim || isRing || isStrut) {
          const spec = -nx * 0.65 + ny * 0.55;
          bg[i] = PAL.ti[clamp(Math.round(2.5 + spec * 1.8), 1, 4)];
        } else {
          // sleek translucent cryo-glass glowing warmly from internal holo-beacon
          const distCore = Math.hypot((x + 0.5 - cx) / (rx * 0.72), (yB - 5 - (y + 0.5)) / (ry * 0.78));
          const paneTone = clamp(1 - distCore * 0.88, 0, 1);
          bg[i] = paneTone > 0.68 ? PAL.core[3] : paneTone > 0.44 ? PAL.core[2] : paneTone > 0.22 ? mix(PAL.sky[3], PAL.core[1], 0.5) : PAL.sky[2];
          glassCells.push(i, Math.round(paneTone * 100));
        }
      }
    }
    K.edge(B, inDome, ink);
    // heavy titanium base foundation collar & status lights
    const colL = Math.max(1, Math.round(cx - rx)), colR = Math.min(n - 2, Math.round(cx + rx));
    for (let x = colL; x <= colR; x++) {
      const nx = (x - cx) / rx;
      bg[yB * n + x] = PAL.ti[nx < -0.2 ? 4 : nx < 0.4 ? 3 : 1];
      if (yB + 1 < n) bg[(yB + 1) * n + x] = (x % 4 === 0) ? PAL.core[2] : PAL.ti[0];
    }
    // apex holographic emitter dish & spire
    const apexX = cx, apexY = Math.max(3, Math.round(yB - ry));
    rect(B, apexX - 2, apexY - 1, 5, 2, PAL.ti[3]);
    rect(B, apexX - 1, apexY - 3, 3, 2, PAL.ti[4]);
    put(B, apexX, apexY - 4, PAL.core[4]);
    // pressurized armored titanium airlock tunnel & blazing holo-beacon doorway
    const ox = 8.4, oy = 9.8, ix = 4.8, iy = 6.6;
    const archAll = new Uint8Array(n * n), doorCells = [];
    for (let y = Math.floor(tyB - oy); y < tyB; y++) {
      for (let x = Math.floor(tx - ox); x <= Math.ceil(tx + ox); x++) {
        if (x < 0 || x >= n || y < 0 || y >= n) continue;
        const ax = (x + 0.5 - tx) / ox, ay = Math.max(0, (tyB - 2.5 - (y + 0.5)) / (oy - 2.5));
        if (ax * ax + ay * ay > 1) continue;
        const i = y * n + x;
        archAll[i] = 1;
        const bx = (x + 0.5 - tx) / ix, by = Math.max(0, (tyB - 1.5 - (y + 0.5)) / (iy - 1.5));
        if (bx * bx + by * by <= 1) {
          doorCells.push(i, Math.hypot(bx, (tyB - 1.5 - y) / iy));
          bg[i] = PAL.core[3];
        } else {
          const spec = -ax * 0.5 + ay * 0.6;
          bg[i] = PAL.ti[clamp(Math.round(2.3 + spec * 1.8), 1, 4)];
        }
      }
    }
    K.edge(B, archAll, ink);
    // Outpost sci-fi companion structure (opposite side of dome)
    const ox0 = clamp(Math.round(cx + openSide * (rx + 4)), 4, n - 6);
    if (outK === 'Comms Dish') {
      rect(B, ox0 - 1, yB - 6, 2, 7, PAL.ti[2]);
      rect(B, ox0 - 2, yB - 1, 4, 2, PAL.ti[1]);
      for (let k = -3; k <= 3; k++) {
        const dx = ox0 + k, dy = yB - 9 + Math.round(k * k * 0.25);
        if (dx >= 1 && dx < n - 1 && dy >= 1) { put(B, dx, dy, PAL.ti[4]); put(B, dx, dy + 1, PAL.ti[2]); }
      }
      put(B, ox0, yB - 11, PAL.ti[3]);
    } else if (outK === 'Solar Wing') {
      const sDir = openSide;
      for (let k = 0; k < 6; k++) {
        const sx2 = clamp(ox0 + (k - 2) * sDir, 1, n - 2);
        rect(B, sx2, yB - 7 + Math.floor(k * 0.5), 1, 5, (k & 1) ? hx('#1c4478') : hx('#2e6cb0'));
        put(B, sx2, yB - 7 + Math.floor(k * 0.5), PAL.ti[4]);
      }
      rect(B, ox0, yB - 2, 2, 3, PAL.ti[2]);
    } else {
      // Mag-Rover landing pad marker
      rect(B, ox0 - 3, yB + 2, 7, 1, PAL.ti[2]);
    }
    // halos for beacon glow & airlock spill
    const H1 = halo(n, tx, tyB - 3, 14, 4, 0.85), H2 = halo(n, tx, tyB + 2, 17, 5, 0.45);
    const H3 = halo(n, cx, yB - ry * 0.45, 14, 4, 0.9);
    const figSide = tx < 25 ? 1 : -1;
    const figX = clamp(Math.round(tx + figSide * 13), 4, n - 8), figY = tyB - 6;
    const snow = Array.from({ length: 16 }, () => ({ x: R.range(0, n), y: R.range(0, n), v: R.range(1.6, 3.2), ph: R.range(0, TAU) }));
    const scans = [];
    let pingT = -99, evt = 1;
    return (t) => {
      for (const tp of g.input.taps()) {
        pingT = t;
        scans.push({ x: tp.x * n, y: tp.y * n, t0: t, id: evt++ });
        if (scans.length > 4) scans.shift();
      }
      const drag = g.input.down && g.input.inside, mx = g.input.x * n, my = g.input.y * n;
      const ping = clamp(1 - (t - pingT) / 2.0, 0, 1);
      const pulse = 0.88 + 0.12 * Math.sin(t * 4.6) + ping * 0.42;
      d.set(bg);
      // twinkling alien stars
      for (const s of stars) {
        if (inDome[s.y * n + s.x] || s.y >= ridgeTop[s.x]) continue;
        const v = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(t * s.sp + s.ph));
        put(g, s.x, s.y, mix(PAL.sky[2], PAL.ti[4], v));
      }
      // Ion Aurora animated magnetosphere curtains
      if (exoK === 'Ion Aurora') {
        for (let x = 0; x < n; x++) {
          const wy = Math.round(5 + Math.sin(x * 0.15 + t * 1.1) * 3.2);
          for (let dy = 0; dy < 7; dy++) {
            const y = wy + dy;
            if (y < 0 || y >= ridgeTop[x] || inDome[y * n + x]) continue;
            const a = (1 - Math.abs(dy - 3) / 4) * (0.42 + ping * 0.2);
            d[y * n + x] = addL(d[y * n + x], dy < 3 ? PAL.rim : PAL.core[2], a);
          }
        }
      }
      // vertical orbital telemetry beam from dome apex (crisp luminous holo-beam!)
      const beamA = 0.34 + 0.1 * Math.sin(t * 5) + ping * 0.55;
      for (let y = 0; y < apexY - 4; y++) {
        const bw = ping > 0.25 ? 2 : 1;
        for (let dx = -bw; dx <= bw; dx++) {
          const bx = apexX + dx;
          if (bx >= 0 && bx < n) d[y * n + bx] = addL(d[y * n + bx], dx === 0 ? PAL.core[3] : PAL.rim, beamA * (dx === 0 ? 1 : 0.38));
        }
      }
      // animated holographic scanlines inside dome glass panes
      const scanY = Math.floor(yB - ((t * 9) % Math.max(4, Math.floor(ry))));
      for (let k = 0; k < glassCells.length; k += 2) {
        const i = glassCells[k], w = glassCells[k + 1] / 100;
        const y = (i / n) | 0;
        const scan = y === scanY || y === scanY + 1 ? 0.34 : 0;
        if (w > 0.15 || scan > 0 || ping > 0.1) d[i] = addL(d[i], PAL.glow, (w * 0.28 * pulse + scan + ping * 0.22));
      }
      shine(g, H3, PAL.glow, 0.22 * pulse);
      shine(g, H1, PAL.glow, 0.24 * pulse);
      shine(g, H2, PAL.glow, 0.44 * pulse);
      // blazing holo-beacon doorway with subtle holo-bars
      for (let k = 0; k < doorCells.length; k += 2) {
        const i = doorCells[k], v = doorCells[k + 1] / Math.min(1.35, pulse);
        const y = (i / n) | 0;
        const bar = ((y + Math.floor(t * 6)) & 3) === 0 ? 0.08 : 0;
        d[i] = v + bar < 0.32 ? PAL.core[4] : v + bar < 0.56 ? PAL.core[3] : v + bar < 0.78 ? PAL.core[2] : PAL.core[1];
      }
      // animated Outpost elements
      if (outK === 'Comms Dish') {
        const blink = (Math.floor(t * 4) & 1) === 0;
        put(g, ox0, yB - 12, blink ? PAL.core[4] : PAL.core[1]);
        if (blink) { put(g, ox0 - 1, yB - 13, PAL.rim); put(g, ox0 + 1, yB - 13, PAL.rim); }
      } else if (outK === 'Solar Wing') {
        // drifting white cryo-vent mist
        for (let k = 0; k < 4; k++) {
          const u = (t * 0.7 + k * 0.25) % 1;
          const vx = Math.round(ox0 + openSide * (1 + u * 5)), vy = Math.round(yB - 2 - u * 7);
          if (vx >= 0 && vx < n && vy >= 0 && vy < n) d[vy * n + vx] = mix(d[vy * n + vx], PAL.ti[4], (1 - u) * 0.65);
        }
      } else {
        // hovering anti-grav Mag-Rover
        const hov = Math.round(Math.sin(t * 4.5) * 0.8), ry2 = yB - 2 + hov;
        rect(g, ox0 - 3, ry2 - 2, 7, 3, PAL.ti[3]);
        rect(g, ox0 - 2, ry2 - 3, 5, 1, PAL.ti[4]);
        put(g, ox0 + (openSide > 0 ? -2 : 2), ry2 - 2, PAL.core[4]);
        put(g, ox0 - 2, ry2 + 1, PAL.rim); put(g, ox0 + 2, ry2 + 1, PAL.rim);
        d[(yB + 2) * n + ox0] = addL(d[(yB + 2) * n + ox0], PAL.rim, 0.6);
      }
      // crisp EVA space-suited polar colonist standing cleanly forward on the ice apron
      const hop = ping > 0.55 ? -1 : 0, fy = figY + hop;
      rect(g, figX - 1, fy - 2, 5, 10, ink);
      rect(g, figX, fy - 1, 3, 3, PAL.ti[4]); // round EVA helmet
      rect(g, figX + (figSide > 0 ? 0 : 1), fy, 2, 1, PAL.core[3]); // gleaming gold/amber visor
      rect(g, figX, fy + 2, 3, 4, PAL.ti[3]); // EVA suit torso
      rect(g, figX, fy + 2, 3, 1, PAL.ti[4]); // lit shoulder rim
      rect(g, figX + (figSide > 0 ? 3 : -1), fy + 2, 1, 3, PAL.ti[2]); // EVA backpack
      put(g, figX + 1, fy + 4, PAL.rim); // glowing chest telemetry
      put(g, figX, fy + 6, PAL.ti[1]); put(g, figX + 2, fy + 6, PAL.ti[1]); // legs
      put(g, figX, fy + 7, PAL.ti[4]); put(g, figX + 2, fy + 7, PAL.ti[4]); // boots
      // exoplanet frost crystal drift
      for (const f of snow) {
        const y = ((f.y + f.v * t) % n + n) % n, x = ((f.x + Math.sin(t + f.ph) * 1.4) % n + n) % n;
        put(g, Math.floor(x), Math.floor(y), PAL.ti[4]);
      }
      // tap holographic radar pulse rings
      for (const sc of scans) {
        const age = t - sc.t0;
        if (age < 0 || age > 1.4) continue;
        const rad = 1.5 + age * 15, a = 1 - age / 1.4;
        for (let k = 0; k < 24; k++) {
          const th = k / 24 * TAU, rx2 = Math.round(sc.x + Math.cos(th) * rad), ry2 = Math.round(sc.y + Math.sin(th) * rad);
          if (rx2 >= 0 && rx2 < n && ry2 >= 0 && ry2 < n) d[ry2 * n + rx2] = addL(d[ry2 * n + rx2], (k & 1) ? PAL.core[3] : PAL.rim, a * 0.9);
        }
      }
      // hold & drag live volumetric holo-scanner cone & reticle
      if (drag) {
        const sx0 = figX + 1, sy0 = fy + 3;
        X.line(g, sx0, sy0, Math.round(mx), Math.round(my), (px, py) => {
          if (px >= 0 && px < n && py >= 0 && py < n) d[py * n + px] = addL(d[py * n + px], PAL.core[3], 0.55);
        });
        for (let k = -3; k <= 3; k++) {
          if (Math.abs(k) < 2) continue;
          const x1 = Math.round(mx) + k, y1 = Math.round(my), x2 = Math.round(mx), y2 = Math.round(my) + k;
          if (x1 >= 0 && x1 < n && y1 >= 0 && y1 < n) d[y1 * n + x1] = addL(d[y1 * n + x1], PAL.rim, 0.85);
          if (x2 >= 0 && x2 < n && y2 >= 0 && y2 < n) d[y2 * n + x2] = addL(d[y2 * n + x2], PAL.rim, 0.85);
        }
        for (let k = 0; k < 6; k++) {
          const th = t * 8 + k * TAU / 6, gx = Math.round(mx + Math.cos(th) * 4), gy = Math.round(my + Math.sin(th) * 4);
          if (gx >= 0 && gx < n && gy >= 0 && gy < n) put(g, gx, gy, k & 1 ? PAL.core[4] : PAL.rim);
        }
      }
    };
  }

  function makeIglooVoltArc(leg, g) {
    const R = leg.R, { n, d } = g;
    const voltK = wpick(R, [['Cyan & Violet', 40], ['Amber & Cyan', 32], ['Magenta & Ice', 28]]);
    const skyK = wpick(R, [['Data Monoliths', 38], ['Plasma Horizon', 34], ['Orbital Ring', 28]]);
    const condK = wpick(R, [['Twin Pylons', 38], ['Circuit Floor', 34], ['Holo-Shield', 28]]);
    T(g, 'Voltage', voltK); T(g, 'Sky Grid', skyK); T(g, 'Conduit', condK);
    const PAL = {
      'Cyan & Violet': {
        void: pal(['#050614', '#080b22', '#0e1334', '#181e4a']),
        grid: pal(['#0a3656', '#1680b2', '#26e2ff', '#b4fcff']),
        arc: pal(['#561c96', '#9a42f4', '#da8eff', '#f8e6ff']),
        core: pal(['#1898c8', '#3ce8ff', '#a8fcff', '#ffffff']),
      },
      'Amber & Cyan': {
        void: pal(['#050816', '#0a1026', '#111b3a', '#1b2852']),
        grid: pal(['#0a3e58', '#1888b4', '#28e0ff', '#b6fbff']),
        arc: pal(['#9e4210', '#f48622', '#ffd262', '#fff8d4']),
        core: pal(['#c45814', '#ff9e2c', '#ffe284', '#fffce6']),
      },
      'Magenta & Ice': {
        void: pal(['#0a0516', '#140a28', '#22123e', '#321c58']),
        grid: pal(['#103862', '#207cc0', '#48ccff', '#c6f2ff']),
        arc: pal(['#8e1458', '#e83498', '#ff88ce', '#ffe4f4']),
        core: pal(['#a61c6c', '#ff44aa', '#ffa4da', '#fff4fb']),
      },
    }[voltK];
    const yH = Math.round(R.range(27, 29));
    const cx = Math.round(R.range(21, 29)), yB = 36, rx = R.range(14.5, 16.5), ry = rx * 0.94;
    const tx = Math.round(clamp(cx + R.range(-4, 4), 14, 36)), tyB = yB + 3;
    const bg = new Uint32Array(n * n), B = { n, d: bg };
    grad(B, 0, yH, [PAL.void[0], PAL.void[0], PAL.void[1], PAL.void[2]]);
    grad(B, yH, n, [PAL.void[2], PAL.void[1], PAL.void[0], PAL.void[0]]);
    // cyber-horizon sky architecture
    if (skyK === 'Data Monoliths') {
      const towers = [[3, 5, 15], [10, 4, 11], [35, 6, 17], [43, 5, 13]];
      for (const [bx, bw, bh] of towers) {
        const top = Math.max(2, yH - bh);
        rect(B, bx, top, bw, yH - top, PAL.void[1]);
        for (let y = top; y < yH; y++) {
          put(B, bx, y, PAL.grid[1]);
          put(B, bx + bw - 1, y, PAL.arc[1]);
          if ((y - top) % 3 === 1 && bw >= 5) put(B, bx + 2, y, PAL.grid[2]);
        }
        rect(B, bx, top, bw, 1, PAL.grid[2]);
      }
    } else if (skyK === 'Plasma Horizon') {
      const sx0 = cx < 25 ? 36 : 14, sy0 = yH - 3, sr = 8.5;
      for (let y = Math.max(0, Math.floor(sy0 - sr)); y < yH; y++) {
        if ((y & 1) === 1 && y > sy0 - 4) continue; // iconic sliced synth-sun bars
        for (let x = Math.max(0, Math.floor(sx0 - sr)); x <= Math.min(n - 1, Math.ceil(sx0 + sr)); x++) {
          const r2 = ((x - sx0) ** 2 + (y - sy0) ** 2) / (sr * sr);
          if (r2 <= 1) bg[y * n + x] = y < sy0 - 4 ? PAL.arc[2] : PAL.arc[1];
        }
      }
    } else {
      // Continuous glowing orbital wireframe ring arching across cyber-void
      for (let k = 0; k < 140; k++) {
        const th = k / 140 * TAU;
        const rx2 = Math.round(25 + Math.cos(th) * 22.5), ry2 = Math.round(11 + Math.sin(th) * 5.2 + Math.cos(th) * 3.0);
        if (rx2 >= 0 && rx2 < n && ry2 >= 1 && ry2 < yH - 1) {
          put(B, rx2, ry2, (k % 9 === 0) ? PAL.arc[2] : PAL.grid[2]);
          if (ry2 + 1 < yH - 1) bg[(ry2 + 1) * n + rx2] = addL(bg[(ry2 + 1) * n + rx2], PAL.grid[1], 0.45);
        }
      }
    }
    // crisp glowing horizon laser line + perspective Tron floor grid
    for (let x = 0; x < n; x++) {
      bg[yH * n + x] = PAL.grid[2];
      if (yH > 0) bg[(yH - 1) * n + x] = addL(bg[(yH - 1) * n + x], PAL.grid[1], 0.45);
    }
    // perspective radial rays from vanishing point (25, yH - 3)
    const vpX = 25, vpY = yH - 3;
    for (let k = -5; k <= 5; k++) {
      const xBot = Math.round(vpX + k * 9.5);
      X.line(B, vpX, vpY, xBot, n - 1, (px, py) => {
        if (py > yH && py < n && px >= 0 && px < n) bg[py * n + px] = PAL.grid[1];
      });
    }
    // perspective horizontal grid lines (exponential spacing)
    const hLines = [];
    for (let k = 1; k <= 6; k++) {
      const hy = Math.round(yH + Math.pow(k / 6, 1.65) * (n - 1 - yH));
      if (hy > yH && hy < n) {
        hLines.push(hy);
        for (let x = 0; x < n; x++) bg[hy * n + x] = bg[hy * n + x] === PAL.grid[1] ? PAL.grid[3] : PAL.grid[1];
      }
    }
    // Circuit Floor PCB traces if rolled
    const circuits = [];
    if (condK === 'Circuit Floor') {
      for (const dir of [-1, 1]) {
        const x1 = clamp(tx + dir * 7, 2, n - 3), x2 = clamp(tx + dir * 16, 2, n - 3);
        const y1 = tyB + 2, y2 = Math.min(n - 3, tyB + 7);
        X.line(B, tx, y1, x1, y1, (px, py) => { bg[py * n + px] = PAL.arc[1]; circuits.push([px, py]); });
        X.line(B, x1, y1, x2, y2, (px, py) => { bg[py * n + px] = PAL.arc[2]; circuits.push([px, py]); });
        put(B, x2, y2, PAL.arc[3]);
      }
    }
    // Wireframe Hard-Light Cyber-Igloo dome (obsidian body + luminous wireframe ribs)
    const inDome = new Uint8Array(n * n), wireCells = [];
    for (let y = Math.max(0, Math.floor(yB - ry)); y < yB; y++) {
      for (let x = 0; x < n; x++) {
        const nx = (x + 0.5 - cx) / rx, ny = (yB - (y + 0.5)) / ry;
        const r2 = nx * nx + ny * ny;
        if (r2 > 1) continue;
        const i = y * n + x;
        inDome[i] = 1;
        const lat = ny * 4.5, row = Math.floor(lat);
        const isLat = Math.abs(lat - Math.round(lat)) < 0.14;
        const lon = (Math.atan2(nx, Math.sqrt(Math.max(0.04, 1 - r2))) / Math.PI + 0.5) * 6 + (row & 1) * 0.5;
        const isLon = Math.abs(lon - Math.round(lon)) < 0.12;
        const isRim = r2 > 0.87;
        if (isRim || isLat || isLon) {
          bg[i] = isRim ? PAL.grid[3] : (isLat && isLon) ? PAL.core[3] : PAL.grid[2];
          wireCells.push(i, isRim ? 2 : 1);
        } else {
          bg[i] = (row & 1) ? PAL.void[1] : PAL.void[0];
        }
      }
    }
    // crisp glowing dome foundation ring
    for (let x = Math.max(0, Math.round(cx - rx)); x <= Math.min(n - 1, Math.round(cx + rx)); x++) {
      bg[yB * n + x] = PAL.grid[3];
    }
    // neon hard-light portal arch & glowing plasma core
    const ox = 8.4, oy = 9.8, ix = 4.9, iy = 6.7;
    const doorCells = [];
    for (let y = Math.floor(tyB - oy); y < tyB; y++) {
      for (let x = Math.floor(tx - ox); x <= Math.ceil(tx + ox); x++) {
        if (x < 0 || x >= n || y < 0 || y >= n) continue;
        const ax = (x + 0.5 - tx) / ox, ay = Math.max(0, (tyB - 2.5 - (y + 0.5)) / (oy - 2.5));
        const ar2 = ax * ax + ay * ay;
        if (ar2 > 1) continue;
        const i = y * n + x;
        const bx = (x + 0.5 - tx) / ix, by = Math.max(0, (tyB - 1.5 - (y + 0.5)) / (iy - 1.5));
        if (bx * bx + by * by <= 1) {
          doorCells.push(i, Math.hypot(bx, (tyB - 1.5 - y) / iy));
          bg[i] = PAL.core[2];
        } else {
          bg[i] = ar2 > 0.78 ? PAL.grid[3] : ar2 > 0.56 ? PAL.void[1] : PAL.arc[2];
        }
      }
    }
    // Twin Pylons if rolled
    const pylons = condK === 'Twin Pylons' ? [clamp(Math.round(cx - rx - 3), 2, 10), clamp(Math.round(cx + rx + 3), n - 11, n - 3)] : [];
    for (const px of pylons) {
      rect(B, px - 1, yB - 13, 3, 14, PAL.void[1]);
      for (let y = yB - 13; y <= yB; y++) { put(B, px - 1, y, PAL.grid[1]); put(B, px + 1, y, PAL.grid[1]); }
      put(B, px, yB - 14, PAL.arc[3]); put(B, px, yB - 10, PAL.arc[2]); put(B, px, yB - 6, PAL.arc[2]);
    }
    const apexX = cx, apexY = Math.max(3, Math.round(yB - ry));
    const figSide = tx < 25 ? 1 : -1, figX = clamp(Math.round(tx + figSide * 13), 4, n - 8), figY = tyB - 6;
    const H1 = halo(n, tx, tyB - 3, 13, 4, 0.9), H2 = halo(n, tx, tyB + 3, 15, 4, 0.42);
    // helper: jagged plasma lightning bolt between (x0,y0) and (x1,y1)
    const drawBolt = (x0, y0, x1, y1, seed, col, coreC) => {
      let px = x0, py = y0;
      const segs = 5;
      for (let s = 1; s <= segs; s++) {
        const u = s / segs;
        const jit = s === segs ? 0 : (K.hash(seed, s, 7) - 0.5) * 6.5;
        const nx = Math.round(x0 + (x1 - x0) * u + jit * 0.7);
        const ny = Math.round(y0 + (y1 - y0) * u + jit * 0.5);
        X.line(g, px, py, nx, ny, (bx, by) => {
          if (bx >= 0 && bx < n && by >= 0 && by < n) {
            d[by * n + bx] = coreC;
            if (bx + 1 < n) d[by * n + bx + 1] = addL(d[by * n + bx + 1], col, 0.65);
            if (bx > 0) d[by * n + bx - 1] = addL(d[by * n + bx - 1], col, 0.45);
            if (by + 1 < n) d[(by + 1) * n + bx] = addL(d[(by + 1) * n + bx], col, 0.5);
          }
        });
        px = nx; py = ny;
      }
    };
    const strikes = [];
    let surgeT = -99, evt = 1;
    return (t) => {
      for (const tp of g.input.taps()) {
        surgeT = t;
        strikes.push({ x: tp.x * n, y: tp.y * n, t0: t, id: evt++ });
        if (strikes.length > 4) strikes.shift();
      }
      const drag = g.input.down && g.input.inside, mx = Math.round(g.input.x * n), my = Math.round(g.input.y * n);
      const surge = clamp(1 - (t - surgeT) / 1.6, 0, 1);
      const tick = Math.floor(t * 10);
      d.set(bg);
      // animated grid scan wave rolling across perspective floor
      const waveY = yH + 1 + Math.floor(((t * 14) % Math.max(4, n - yH - 1)));
      for (let x = 0; x < n; x++) {
        if (waveY < n) d[waveY * n + x] = addL(d[waveY * n + x], PAL.grid[2], 0.55 + surge * 0.35);
      }
      // orbital ring light packets
      if (skyK === 'Orbital Ring') {
        for (let k = 0; k < 4; k++) {
          const th = t * 1.4 + k * TAU / 4;
          const rx2 = Math.round(25 + Math.cos(th) * 22.5), ry2 = Math.round(11 + Math.sin(th) * 5.2 + Math.cos(th) * 3.0);
          if (rx2 >= 0 && rx2 < n && ry2 >= 1 && ry2 < yH - 1) { put(g, rx2, ry2, PAL.core[3]); if (rx2 + 1 < n) put(g, rx2 + 1, ry2, PAL.arc[3]); }
        }
      }
      // circuit floor data pulses
      if (circuits.length) {
        const idx = Math.floor(t * 18) % circuits.length;
        for (let k = 0; k < 3; k++) {
          const pt = circuits[(idx + k * 7) % circuits.length];
          put(g, pt[0], pt[1], PAL.arc[3]);
        }
      }
      // pulsing dome wireframe ribs
      const pulseBand = Math.floor((t * 12) % 18);
      for (let k = 0; k < wireCells.length; k += 2) {
        const i = wireCells[k], y = (i / n) | 0;
        if (((y + pulseBand) % 9) === 0 || surge > 0.2) d[i] = addL(d[i], PAL.arc[2], 0.35 + surge * 0.45);
      }
      // Holo-Shield orbiting diamond chevrons
      if (condK === 'Holo-Shield') {
        for (let k = 0; k < 4; k++) {
          const th = t * 1.6 + k * TAU / 4;
          const sx2 = Math.round(cx + Math.cos(th) * (rx + 3.2)), sy2 = Math.round(yB - ry * 0.5 + Math.sin(th) * 4.5);
          if (sx2 >= 1 && sx2 < n - 1 && sy2 >= 1 && sy2 < n - 1) {
            put(g, sx2, sy2, PAL.arc[3]); put(g, sx2 - 1, sy2, PAL.arc[2]); put(g, sx2 + 1, sy2, PAL.arc[2]);
            put(g, sx2, sy2 - 1, PAL.grid[3]); put(g, sx2, sy2 + 1, PAL.grid[3]);
          }
        }
      }
      shine(g, H1, PAL.grid[2], 0.26 + surge * 0.25);
      shine(g, H2, PAL.arc[1], 0.38 + surge * 0.3);
      // blazing plasma portal doorway + glossy floor mirror reflection
      const fl = 0.92 + 0.08 * Math.sin(t * 9) + surge * 0.35;
      for (let k = 0; k < doorCells.length; k += 2) {
        const i = doorCells[k], v = doorCells[k + 1] / Math.min(1.3, fl);
        const col = v < 0.3 ? PAL.core[3] : v < 0.56 ? PAL.core[2] : v < 0.8 ? PAL.core[1] : PAL.core[0];
        d[i] = col;
        const x = i % n, y = (i - x) / n, ry2 = tyB + 1 + Math.round((tyB - y) * 0.72);
        if (ry2 < n) d[ry2 * n + x] = mix(d[ry2 * n + x], col, 0.55);
      }
      // dramatic crackling plasma lightning arcs leaping out into the cyber-void!
      put(g, apexX, apexY - 1, PAL.core[3]);
      if (pylons.length) {
        drawBolt(apexX, apexY - 1, pylons[0], yB - 14, tick * 3 + 1, PAL.arc[1], PAL.arc[3]);
        drawBolt(apexX, apexY - 1, pylons[1], yB - 14, tick * 3 + 2, PAL.arc[1], PAL.arc[3]);
      } else {
        const skyX1 = clamp(apexX + Math.round(Math.sin(tick * 1.3) * 14) - 8, 3, n - 4);
        const skyX2 = clamp(apexX + Math.round(Math.cos(tick * 1.9) * 12) + 8, 3, n - 4);
        drawBolt(apexX, apexY - 1, skyX1, 3 + (tick % 4), tick * 5 + 1, PAL.arc[1], PAL.arc[3]);
        drawBolt(apexX, apexY - 1, skyX2, 5 + ((tick * 3) % 5), tick * 5 + 7, PAL.grid[2], PAL.core[3]);
      }
      // sleek Tron cyber-runner figure standing cleanly forward on the grid
      const fy = figY;
      rect(g, figX - 1, fy - 2, 5, 10, PAL.void[0]);
      rect(g, figX, fy - 1, 3, 3, PAL.void[1]);
      rect(g, figX + (figSide > 0 ? 0 : 1), fy, 2, 1, PAL.core[3]); // neon visor slit
      rect(g, figX, fy + 2, 3, 4, PAL.void[1]);
      put(g, figX + 1, fy + 2, PAL.grid[3]); put(g, figX + 1, fy + 4, PAL.arc[3]); put(g, figX + 1, fy + 5, PAL.grid[2]);
      put(g, figX, fy + 6, PAL.grid[2]); put(g, figX + 2, fy + 6, PAL.grid[2]);
      put(g, figX, fy + 7, PAL.grid[3]); put(g, figX + 2, fy + 7, PAL.grid[3]);
      // glowing hard-light disc held by cyber-runner
      const discX = figX + (figSide > 0 ? 4 : -2), discY = fy + 4;
      put(g, discX, discY, PAL.arc[3]); put(g, discX, discY - 1, PAL.grid[3]); put(g, discX, discY + 1, PAL.grid[3]);
      // tap lightning strike + expanding diamond shockwave
      for (const st of strikes) {
        const age = t - st.t0;
        if (age < 0 || age > 1.3) continue;
        if (age < 0.35) {
          drawBolt(apexX, apexY - 1, Math.round(st.x), Math.round(st.y), st.id * 11 + tick, PAL.arc[2], PAL.core[3]);
        }
        const rad = Math.round(2 + age * 15), a = 1 - age / 1.3;
        for (let k = -rad; k <= rad; k++) {
          const dy = rad - Math.abs(k);
          for (const sy of [-dy, dy]) {
            const px2 = Math.round(st.x + k), py2 = Math.round(st.y + sy);
            if (px2 >= 0 && px2 < n && py2 >= 0 && py2 < n) d[py2 * n + px2] = addL(d[py2 * n + px2], (k & 1) ? PAL.grid[3] : PAL.arc[3], a * 0.9);
          }
        }
      }
      // hold & drag live plasma arc conductor to cursor!
      if (drag) {
        drawBolt(apexX, apexY - 1, mx, my, tick * 13 + 3, PAL.arc[2], PAL.core[3]);
        drawBolt(tx, tyB - 4, mx, my, tick * 13 + 9, PAL.grid[2], PAL.grid[3]);
        for (let k = 0; k < 6; k++) {
          const th = t * 12 + k * TAU / 6, gx = Math.round(mx + Math.cos(th) * 3), gy = Math.round(my + Math.sin(th) * 3);
          if (gx >= 0 && gx < n && gy >= 0 && gy < n) put(g, gx, gy, (k & 1) ? PAL.core[3] : PAL.arc[3]);
        }
      }
    };
  }

  add({
    name: 'Igloo', countTraits: ["Camp","Lamp","Visitor","Rare Find"], seed: 0, sizes: [50], fps: 12,
    interactive: 'Tap the sky for a shooting star, tap the igloo to stoke the warm glow and puff chimney smoke, or tap the figure to wave; drag to swirl a gust of snow.',
    recipe: 'A snow-block igloo close up on a cold evening, from solo domes to twin-dome camps, glowing ice lanterns, campfires, and arctic visitors under blue-hour, aurora, twilight, or blizzard skies. Tap the sky for shooting stars, stoke the glowing doorway, wave to the figure, or drag to swirl drifting snow.',
    make(R, U, g) {
      const leg = legOf(g, 'Igloo', ['Crystal Ice', 'Cryo-Dome Zero', 'Volt-Arc Igloo']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');
      if (leg) {
        if (leg.id === 0) return makeIglooCrystal(leg, g);
        if (leg.id === 1) return makeIglooCryoDome(leg, g);
        return makeIglooVoltArc(leg, g);
      }
      const { n, d } = g;
      const skyK = wchoose(R, g, 'Blue Hour', [['Blue Hour', 26], ['Twilight', 24], ['Aurora', 20], ['Moonlit', 16], ['Blizzard', 14]]);
      const campK = wchoose(R, g, 'Solo Dome', [['Solo Dome', 34], ['Twin Domes', 22], ['Campfire', 20], ['Sled Parked', 14], ['Ice Lanterns', 10]]);
      const lampK = wchoose(R, g, 'Amber', [['Amber', 42], ['Candle', 28], ['Rose', 18], ['Hearth', 12]]);
      const parkaK = wchoose(R, g, 'Red', [['Red', 30], ['Teal', 26], ['Ochre', 20], ['Plum', 14], ['Pine', 10]]);
      const visK = wchoose(R, g, 'None', [['None', 54], ['Arctic Fox', 22], ['Snowy Owl', 16], ['Shooting Star', 8]]);
      const rf = rareOf(g, 'Igloo', 'Ice Crystal Flag', 'Baby Penguin');
      T(g, 'Sky', skyK); T(g, 'Camp', campK); T(g, 'Lamp', lampK); T(g, 'Parka', parkaK); T(g, 'Visitor', visK); T(g, 'Rare Find', rf.label);
      const S = IG_SKY[skyK], LP = IG_LAMP[lampK], PK = IG_PARKA[parkaK], SN = S.snow;
      const ink = mix(SN[0], hx('#080818'), 0.5);
      // structural layout varies strongly by Camp + seed
      const yH = Math.round(g.home ? 31 : R.range(26, 33));
      const rx = g.home ? 20 : campK === 'Twin Domes' ? R.range(13.5, 15.5) : R.range(16, 20.5);
      const ry = rx * (g.home ? 1.05 : R.range(0.94, 1.08));
      const yB = Math.round(g.home ? 36 : R.range(34, 37));
      const cx = g.home ? 26 : campK === 'Twin Domes' ? (R.bool() ? R.range(14, 18) : R.range(32, 36)) : R.range(15, 35);
      const tx = Math.round(clamp(cx + (g.home ? -3 : R.range(-8, 8)), 10, 40)), tyB = yB + 6;
      const ridgeStyle = g.home ? 0 : R.int(0, 2); // 0 rolling hills, 1 alpine peaks, 2 low tundra
      const far = (g.home || campK === 'Twin Domes') ? null : (R.bool(0.55) ? { x: Math.round(cx < 25 ? R.range(37, 46) : R.range(4, 13)), r: R.range(2.5, 3.6) } : null);
      const wind = (g.home ? 1 : R.pick([1, -1])) * (skyK === 'Blizzard' ? 3.2 : 1.3);
      // ---- precompute static picture
      const bg = new Uint32Array(n * n), B = { n, d: bg };
      grad(B, 0, yH, S.sky);
      const hillTop = new Int32Array(n);
      const hPh = R.range(0, TAU);
      for (let x = 0; x < n; x++) {
        if (ridgeStyle === 1) {
          hillTop[x] = Math.round(yH - 2 - Math.abs(Math.sin(x * 0.12 + hPh)) * 6 - Math.abs(Math.sin(x * 0.27 + 1)) * 2.5);
          for (let y = Math.max(0, hillTop[x]); y < yH; y++) bg[y * n + x] = y === hillTop[x] ? SN[5] : (Math.cos(x * 0.12 + hPh) > 0 ? mix(S.hill, SN[4], 0.35) : S.hill);
        } else if (ridgeStyle === 2) {
          hillTop[x] = yH - 1;
          bg[(yH - 1) * n + x] = mix(S.hill, SN[4], 0.3);
        } else {
          hillTop[x] = Math.round(yH - 1.5 - 1.6 * Math.sin(x * 0.17 + cx) - 1.2 * Math.sin(x * 0.41 + 2));
          for (let y = Math.max(0, hillTop[x]); y < yH; y++) bg[y * n + x] = y === hillTop[x] ? mix(S.hill, SN[5], 0.35) : S.hill;
        }
      }
      // snow plain with drift ripples
      for (let y = yH; y < n; y++) {
        const u = (y - yH) / (n - yH);
        for (let x = 0; x < n; x++) {
          const v = 4.6 - u * 3 + Math.sin(x * 0.11 + y * 0.9 + cx) * 0.35, k = Math.floor(v), f = v - k;
          bg[y * n + x] = SN[clamp(f > 0.6 && (f - 0.6) / 0.4 > X.dith4(x, y) ? k + 1 : k, 1, 5)];
        }
      }
      if (far) {
        K.ell(B, far.x, yH + 2, far.r, far.r * 0.8, (x, y, nx) => y <= yH + 1 ? (nx < -0.2 ? SN[5] : SN[4]) : 0);
        put(B, Math.round(far.x + (cx < 25 ? -1 : 1)), yH + 1, LP[2]);
      }
      // twin second dome if Camp === Twin Domes
      const inDome = new Uint8Array(n * n);
      let twinWin = null;
      if (campK === 'Twin Domes') {
        const cx2 = cx < 25 ? Math.min(41, Math.round(cx + rx + 6)) : Math.max(9, Math.round(cx - rx - 6));
        const rx2 = 8.5, ry2 = 8.5, yB2 = yB - 2;
        const m2 = new Uint8Array(n * n);
        for (let y = Math.max(0, Math.floor(yB2 - ry2)); y < yB2; y++) for (let x = 0; x < n; x++) {
          const nx = (x + 0.5 - cx2) / rx2, ny = (yB2 - (y + 0.5)) / ry2;
          if (nx * nx + ny * ny > 1) continue;
          const i = y * n + x;
          m2[i] = 1; inDome[i] = 1;
          const c = Math.floor(ny * 4), seam = (y - yB2) % 3 === 0 || (x + c * 2) % 5 === 0;
          bg[i] = seam ? SN[1] : SN[nx < -0.15 ? 4 : nx < 0.45 ? 3 : 2];
        }
        K.edge(B, m2, ink);
        // glowing ice window in second dome
        twinWin = { x: cx2, y: yB2 - 4 };
        rect(B, cx2 - 2, yB2 - 5, 4, 3, LP[2]);
      }
      // main dome: courses of blocks
      const C = 5, course = new Int16Array(n * n).fill(-1), blk = new Int16Array(n * n);
      const seamI = [], seamW = [];
      const Ld = [-0.5, 0.62, 0.6], LL = Math.hypot(...Ld);
      for (let y = Math.max(0, Math.floor(yB - ry)); y < yB; y++) for (let x = 0; x < n; x++) {
        const nx = (x + 0.5 - cx) / rx, ny = (yB - (y + 0.5)) / ry;
        if (nx * nx + ny * ny > 1) continue;
        const i = y * n + x;
        inDome[i] = 1;
        const c = Math.min(C - 1, Math.floor(Math.pow(ny, 0.92) * C)), lat = Math.sqrt(Math.max(0.02, 1 - ny * ny));
        const th = Math.asin(clamp(nx / lat, -1, 1)), per = Math.max(2, Math.round(6 - c * 0.9));
        course[i] = c; blk[i] = Math.floor((th / Math.PI + 0.5) * per + 0.2 + K.hash(c, 5, 3) * 0.6);
        const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        let l = (nx * Ld[0] + ny * Ld[1] + nz * Ld[2]) / LL + (K.hash(c, blk[i], 7) - 0.5) * 0.22;
        const cTop = Math.floor(Math.pow(Math.max(0, (yB - (y - 0.5)) / ry), 0.92) * C);
        if (cTop !== c) l += 0.12;
        bg[i] = SN[l > 0.86 ? 5 : l > 0.6 ? 4 : l > 0.3 ? 3 : 2];
      }
      for (let y = 1; y < n; y++) for (let x = 1; x < n; x++) {
        const i = y * n + x;
        if (course[i] < 0) continue;
        const up = course[i - n] >= 0 && course[i - n] !== course[i], side = course[i - 1] === course[i] && blk[i - 1] !== blk[i];
        if (up || side) seamI.push(i);
      }
      K.edge(B, inDome, ink);
      // snow bank at dome base
      for (let x = 0; x < n; x++) {
        const u = (x + 0.5 - cx) / rx;
        if (Math.abs(u) > 1.08) continue;
        const bank = Math.round(1 + 0.8 * Math.sin(x * 0.9 + cx) * 0.5 + (1 - u * u) * 0.6);
        for (let k = 0; k < bank; k++) put(B, x, yB - 1 + k, k === 0 && Math.abs(u) < 0.98 ? SN[4] : SN[3]);
        if (u > -0.2) put(B, x, yB - 1 + bank, SN[2]);
      }
      // spare blocks or parked sled
      const openSide = cx < 25 ? 1 : -1;
      let campDog = null;
      if (campK === 'Sled Parked') {
        const sx = Math.round(clamp(cx + openSide * (rx + 1), 3, n - 9)), sy = yB - 6;
        const wd = hx('#6a442e'), dk = hx('#36221c');
        for (let k = 0; k < 9; k++) { put(B, sx + k * 0.4 * openSide | 0, sy + k, dk); put(B, sx + 2 + (k * 0.4 * openSide | 0), sy + k, wd); }
        rect(B, sx, sy + 2, 4, 1, wd); rect(B, sx + 1, sy + 5, 4, 1, wd);
        campDog = { x: Math.round(clamp(tx - openSide * 10, 3, n - 10)), y: tyB - 1 };
      } else if (!g.home && campK === 'Solo Dome' && R.bool(0.55)) {
        const bx = Math.round(cx + openSide * (rx + R.range(2, 4)));
        const blocks = [[0, 0], [5, 0], [2, -3]].slice(0, R.int(2, 3));
        for (const [ox2, oy2] of blocks) { const X0 = bx + ox2 * openSide - 2, Y0 = yB + 1 + oy2; rect(B, X0 - 1, Y0 - 1, 6, 5, ink); rect(B, X0, Y0, 4, 3, SN[4]); rect(B, X0, Y0, 4, 1, SN[5]); rect(B, X0 + 3, Y0, 1, 3, SN[3]); }
      }
      // arched doorway tunnel
      const ox = 10.2, oy = 11.2, ix = 6.1, iy = 7.9, inArch = new Uint8Array(n * n), inDoor = new Uint8Array(n * n), doorCells = [];
      for (let y = Math.floor(tyB - oy); y < tyB; y++) for (let x = Math.floor(tx - ox); x <= Math.ceil(tx + ox); x++) {
        if (x < 0 || x >= n || y < 0 || y >= n) continue;
        const ax = (x + 0.5 - tx) / ox, ay = (tyB - (y + 0.5)) / oy;
        if (ax * ax + ay * ay > 1) continue;
        const i = y * n + x, bx = (x + 0.5 - tx) / ix, by = (tyB - (y + 0.5)) / iy;
        if (bx * bx + by * by <= 1) { inDoor[i] = 1; doorCells.push(i, Math.hypot(bx, (tyB - 1.5 - y) / iy)); continue; }
        inArch[i] = 1;
        const a = Math.atan2(tyB - (y + 0.5), x + 0.5 - tx), b = Math.floor(a / Math.PI * 7), tone = 3 + (K.hash(b, 3, 9) < 0.45 ? 1 : 0) + (ay > 0.9 ? 1 : 0) - (ax > 0.55 ? 1 : 0);
        bg[i] = SN[clamp(tone, 2, 6)];
      }
      for (let y = 1; y < n - 1; y++) for (let x = 1; x < n - 1; x++) {
        const i = y * n + x;
        if (!inArch[i]) continue;
        const a0 = Math.floor(Math.atan2(tyB - (y + 0.5), x + 0.5 - tx) / Math.PI * 7), a1 = Math.floor(Math.atan2(tyB - (y + 0.5), x - 0.5 - tx) / Math.PI * 7);
        if (a0 !== a1 && inArch[i - 1]) bg[i] = SN[1];
      }
      const archAll = new Uint8Array(n * n); for (let i = 0; i < n * n; i++) archAll[i] = inArch[i] | inDoor[i];
      K.edge(B, archAll, ink);
      for (const i of seamI) {
        if (archAll[i] || bg[i] === ink) continue;
        const x = i % n, y = (i - x) / n, ax = (x + 0.5 - tx) / ox, ay = (tyB - (y + 0.5)) / oy, ae = Math.hypot(ax, ay);
        bg[i] = SN[1];
        if (ae < 1.4 && ay < 0.75) { seamW.push((1.4 - ae) / 0.4 * (1 - Math.max(0, ay - 0.35) / 0.4)); seamW.push(i); }
      }
      const archRim = [];
      for (let y = 1; y < n - 1; y++) for (let x = 1; x < n - 1; x++) {
        const i = y * n + x;
        if (inArch[i] && (inDoor[i + n] || inDoor[i - 1] || inDoor[i + 1] || inDoor[i + n - 1] || inDoor[i + n + 1])) archRim.push(i, y < tyB - iy * 0.6 ? 1 : 0);
      }
      // footprints + ice lanterns
      const side = tx < 25 ? 1 : -1;
      const lanterns = [];
      { let px = tx + (g.home ? 3 : R.range(-3, 3)), py = tyB + 2, dir = g.home ? 0.85 : R.range(-1.1, 1.1);
        for (let k = 0; k < 5 && py < n - 2; k++) {
          const fx2 = Math.round(px + (k & 1 ? 1.2 : -1.2)), fy2 = Math.round(py);
          put(B, fx2, fy2, SN[1]); put(B, fx2 + 1, fy2, SN[2]);
          if (campK === 'Ice Lanterns' && k < 4) {
            const lx = clamp(Math.round(px + (k & 1 ? 5 : -5)), 3, n - 4), ly = clamp(fy2 - 1, yB + 2, n - 4);
            rect(B, lx - 1, ly - 1, 3, 3, SN[5]); put(B, lx, ly, LP[2]);
            lanterns.push({ x: lx, y: ly, h: halo(n, lx, ly, 4.5, 3, 0.7) });
          }
          px += dir * 2; py += 1.8;
        }
      }
      // outdoor campfire on the opposite side of the doorway from the person (clear open snow!)
      let fire = null;
      if (campK === 'Campfire') {
        const fx2 = clamp(Math.round(tx - side * 12), 5, n - 6), fy2 = tyB + 1;
        for (let dx = -3; dx <= 3; dx++) put(B, fx2 + dx, fy2 + 1, ink);
        put(B, fx2 - 2, fy2, SN[1]); put(B, fx2 + 2, fy2, SN[1]);
        fire = { x: fx2, y: fy2, h: halo(n, fx2, fy2 - 1, 10, 4, 0.65) };
      }
      // stars + moon
      const stars = [];
      for (let k = 0; k < S.stars * 3 && stars.length < S.stars; k++) {
        const x = R.int(1, n - 2), y = R.int(1, Math.max(2, yH - 6));
        if (inDome[y * n + x] || inDome[Math.min(n * n - 1, (y + 2) * n + x)]) continue;
        stars.push({ x, y, ph: R.range(0, TAU), big: R.bool(0.24), sp: R.range(0.8, 2) });
      }
      const moon = S.moon ? { x: cx < 25 ? R.range(36, 44) : R.range(6, 14), y: R.range(5, 10) } : null;
      if (moon) {
        K.ell(B, moon.x, moon.y, 3.8, 3.8, (x, y, nx, ny) => nx * 0.7 - ny * 0.3 < -0.2 && nx * nx + ny * ny > 0.55 ? 0 : (nx > 0.35 ? hx('#c8d4e8') : hx('#eef2fa')));
        for (const s of stars) if (Math.hypot(s.x - moon.x, s.y - moon.y) < 6) s.x = -9;
      }
      // aurora curtain precomputed params
      const aurC = S.aurora ? { c1: hx('#34b8a8'), c2: hx('#78e8d0'), c3: hx('#8866cc'), ph: R.range(0, TAU) } : null;
      // light halos
      const H1 = halo(n, tx, tyB - 3, 13, 4, 0.9), H2 = halo(n, tx, tyB + 1.5, 17, 5, 0.42);
      const Htwin = twinWin ? halo(n, twinWin.x, twinWin.y, 6, 3, 0.9) : null;
      const flakes = makeFlakes(R, n, skyK === 'Blizzard' ? 56 : S.flakes, wind);
      const drift = Array.from({ length: skyK === 'Blizzard' ? 6 : 3 }, () => ({ y: R.int(yH + 2, n - 2), x: R.range(0, n), v: R.range(5, 10), len: R.int(3, 7) }));
      const off = g.home ? 0 : R.range(0, 12);
      const figX = Math.round(clamp(tx + side * 12 - 4, 2, n - 11)), figY = tyB - 13;
      const fox = visK === 'Arctic Fox' ? { x: Math.round(clamp(tx - side * 14, 2, n - 9)), y: tyB - 4, flip: side < 0 } : null;
      const owl = visK === 'Snowy Owl' ? { x: Math.round(cx - 3), y: Math.max(1, Math.round(yB - ry - 5)) } : null;
      const ventX = Math.round(cx), ventY = Math.max(2, Math.round(yB - ry));
      const FC = { p: PK[2], P: PK[1], f: hx('#d2ae86'), s: hx('#9c5e48'), e: hx('#2a1418'), l: hx('#2a2a42'), b: hx('#3a2a2e') };
      let waveT = -99, stokeT = -99, visT = -99, evt = 1;
      const shooters = [];
      const sparks = [];
      const L = K.layer(n);
      return (t) => {
        for (const tp of g.input.taps()) {
          const px = tp.x * n, py = tp.y * n, idx = clamp(Math.floor(py), 0, n - 1) * n + clamp(Math.floor(px), 0, n - 1);
          const id = evt++;
          if (py < yH && !inDome[idx] && !archAll[idx]) {
            shooters.push({ x: px, y: py, dx: px < n * 0.5 ? 24 : -24, dy: 9, t0: t });
            if (shooters.length > 4) shooters.shift();
          } else if (inDome[idx] || archAll[idx] || Math.hypot(px - tx, py - tyB + 4) < 11) {
            stokeT = t;
          } else {
            waveT = t; visT = t;
          }
          // always also wake figure/visitor if near, and spawn crisp local burst at tap point
          if (Math.hypot(px - (figX + 4), py - (figY + 8)) < 11) waveT = t;
          if ((fox && Math.hypot(px - fox.x - 3, py - fox.y - 3) < 9) || (owl && Math.hypot(px - owl.x - 3, py - owl.y - 3) < 9)) visT = t;
          for (let k = 0; k < 7; k++) {
            const ang = K.hash(id, k, 1) * TAU, spd = 5 + K.hash(id, k, 2) * 9;
            sparks.push({ x: px, y: py, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 3, t0: t, warm: inDome[idx] || archAll[idx] });
          }
          if (sparks.length > 28) sparks.splice(0, sparks.length - 28);
        }
        const drag = g.input.down && g.input.inside, mx = g.input.x * n, my = g.input.y * n;
        d.set(bg);
        const stoke = clamp(1 - (t - stokeT) / 2.2, 0, 1);
        const fl = 0.9 + 0.06 * Math.sin(t * 7.3) + 0.04 * Math.sin(t * 12.9 + 1) + stoke * 0.35 + (drag && Math.hypot(mx - tx, my - tyB + 3) < 14 ? Math.sin(t * 25) * 0.12 : 0);
        // aurora curtains
        if (aurC) {
          const dragShift = drag ? (mx - 25) * 0.05 : 0;
          for (let x = 0; x < n; x++) {
            const w1 = Math.sin(x * 0.14 + t * 0.9 + aurC.ph + dragShift) * 3.5 + Math.sin(x * 0.07 - t * 0.5) * 2.5;
            const y0 = Math.round(5 + w1), h = 9 + Math.round(Math.sin(x * 0.21 + t * 1.3) * 2.5);
            const topMax = Math.min(hillTop[x], yH);
            for (let y = Math.max(0, y0); y < Math.min(topMax, y0 + h); y++) {
              if (inDome[y * n + x]) continue;
              const u = (y - y0) / h;
              const col = u < 0.35 ? aurC.c3 : u < 0.72 ? aurC.c1 : aurC.c2;
              const a = (1 - Math.abs(u - 0.55) * 1.7) * (0.42 + stoke * 0.15);
              if (a > 0.06) d[y * n + x] = addL(d[y * n + x], col, a);
            }
          }
        }
        // stars twinkle
        for (const s of stars) {
          if (s.x < 0) continue;
          const v = 0.5 + 0.5 * Math.sin(t * s.sp + s.ph), c = mix(S.sky[3], hx('#eef2ff'), 0.35 + 0.6 * v);
          put(g, s.x, s.y, c);
          if (s.big && v > 0.55) { const c2 = mix(S.sky[2], hx('#eef2ff'), 0.35); put(g, s.x + 1, s.y, c2); put(g, s.x - 1, s.y, c2); put(g, s.x, s.y + 1, c2); put(g, s.x, s.y - 1, c2); }
        }
        // ambient shooting star (Visitor trait) + tapped shooting stars
        if (visK === 'Shooting Star') {
          const st = (t + off * 0.5) % 4.5;
          if (st < 0.9) {
            const u = st / 0.9, sx = 8 + u * 30, sy = 3 + u * 9;
            for (let k = 0; k < 6; k++) { const px2 = Math.round(sx - k * 1.4), py2 = Math.round(sy - k * 0.45); if (px2 >= 0 && px2 < n && py2 >= 0 && py2 < yH && !inDome[py2 * n + px2]) put(g, px2, py2, k === 0 ? hx('#ffffff') : mix(S.sky[2], hx('#ffeeb8'), 1 - k / 6)); }
          }
        }
        for (const sh of shooters) {
          const age = t - sh.t0;
          if (age < 0 || age > 1.1) continue;
          const sx = sh.x + sh.dx * age, sy = sh.y + sh.dy * age;
          for (let k = 0; k < 7; k++) {
            const px2 = Math.round(sx - sh.dx * 0.025 * k), py2 = Math.round(sy - sh.dy * 0.025 * k);
            if (px2 >= 0 && px2 < n && py2 >= 0 && py2 < yH && !inDome[py2 * n + px2]) put(g, px2, py2, k === 0 ? hx('#ffffff') : mix(S.sky[2], LP[3], 1 - k / 7));
          }
        }
        // warm seams + halos
        for (let k = 0; k < seamW.length; k += 2) d[seamW[k + 1]] = mix(SN[1], X.shade(LP[0], 0.8), clamp(seamW[k] * fl, 0, 1) * (0.55 + stoke * 0.3));
        shine(g, H1, LP[1], 0.16 * fl);
        shine(g, H2, LP[1], 0.5 * fl);
        if (Htwin) { shine(g, Htwin, LP[1], 0.25 * fl); rect(g, twinWin.x - 2, twinWin.y - 1, 4, 3, fl > 0.95 ? LP[3] : LP[2]); }
        for (const lt of lanterns) { shine(g, lt.h, LP[1], 0.28 * fl); put(g, lt.x, lt.y, fl > 0.94 ? LP[4] : LP[3]); }
        if (fire) {
          const ffl = 0.85 + 0.15 * Math.sin(t * 11) + stoke * 0.25;
          shine(g, fire.h, LP[1], 0.45 * ffl);
          const fh = 3 + ((Math.floor(t * 9) & 1) ? 1 : 0);
          rect(g, fire.x - 1, fire.y - 1, 3, 2, LP[1]);
          put(g, fire.x, fire.y - fh + 1, LP[3]); put(g, fire.x, fire.y, LP[4]);
          put(g, fire.x + ((Math.floor(t * 7) & 1) ? 1 : -1), fire.y - 2, LP[2]);
          // rising campfire ember
          const eu = (t * 0.9) % 1;
          put(g, Math.round(fire.x + Math.sin(t * 5) * 1.4), Math.round(fire.y - 3 - eu * 7), LP[3]);
        }
        for (let k = 0; k < archRim.length; k += 2) d[archRim[k]] = mix(SN[archRim[k + 1] ? 5 : 4], LP[2], 0.55 * Math.min(1.2, fl));
        // hot doorway core
        for (let k = 0; k < doorCells.length; k += 2) {
          const v = doorCells[k + 1] / Math.min(1.35, fl);
          d[doorCells[k]] = v < 0.3 ? LP[4] : v < 0.52 ? LP[3] : v < 0.74 ? LP[2] : v < 0.9 ? LP[1] : LP[0];
        }
        // chimney smoke wisps rising from dome apex (bigger puffs when stoked!)
        const puffCount = stoke > 0.05 ? 6 : 3;
        for (let k = 0; k < puffCount; k++) {
          const u = ((t * (0.45 + stoke * 0.35) + k / puffCount) % 1);
          const driftX = (wind * 2.5 + (drag ? (mx - ventX) * 0.15 : 0)) * u;
          const sx = Math.round(ventX + driftX + Math.sin(u * 6 + t * 2) * 1.1), sy = Math.round(ventY - 1 - u * (7 + stoke * 5));
          if (sx >= 1 && sx < n - 1 && sy >= 1 && sy < n - 1) {
            const sc = mix(SN[5], LP[3], 0.25 + stoke * 0.4), a = (1 - u) * (0.55 + stoke * 0.35);
            d[sy * n + sx] = mix(d[sy * n + sx], sc, a);
            if (stoke > 0.2 || u > 0.35) d[sy * n + sx + 1] = mix(d[sy * n + sx + 1], sc, a * 0.7);
          }
        }
        // companion sled dog curled up in the light pool
        if (campDog) {
          L.d.fill(0);
          const perk = t - visT < 1.4 || t - waveT < 1.4;
          K.blit(L, IG_DOG_CURLED, campDog.x, campDog.y - (perk ? 1 : 0), { d: hx('#2e364e'), w: SN[6], e: ink });
          if (perk && (Math.floor(t * 8) & 1)) put(L, campDog.x + 7, campDog.y - 1, SN[6]);
          K.commit(g, L, ink);
        }
        // person in the doorway light pool
        L.d.fill(0);
        const waving = t - waveT < 1.8, cyc = ((t + off) % 9) / 9;
        const look = cyc < 0.3 ? -side : cyc < 0.42 ? 0 : cyc < 0.7 ? side : 0;
        const stamp = cyc > 0.74 && cyc < 0.92 ? 1 + (Math.floor(t * 4) & 1) : 0;
        const hopY = waving && t - waveT < 0.5 ? -1 : 0;
        const fx = figX, fy = figY + hopY;
        K.blit(L, IG_FIG, fx, fy, ch => FC[String.fromCharCode(ch)], side < 0);
        if (stamp && !hopY) { const bx = fx + (stamp === 1 ? 1 : 5); for (let x = bx; x < bx + 3; x++) { L.d[(fy + 15) * n + x] = 0; L.d[(fy + 14) * n + x] = FC.b; } L.d[(fy + 13) * n + bx + 1] = 0; L.d[(fy + 13) * n + bx + (stamp === 1 ? 2 : 0)] = 0; }
        if (look) { put(L, fx + 3, fy + 3, FC.s); put(L, fx + 5, fy + 3, FC.s); put(L, fx + 3 + look, fy + 3, FC.e); put(L, fx + 5 + look, fy + 3, FC.e); }
        const ox2 = side > 0 ? fx + 8 : fx - 1, wx = side > 0 ? fx + 9 + (Math.floor(t * 6) & 1) : fx - 2 - (Math.floor(t * 6) & 1);
        if (waving) { rect(L, Math.min(ox2, wx), fy + 6, 2, 3, PK[1]); rect(L, wx, fy + 3, 2, 3, PK[1]); rect(L, wx - (side > 0 ? 0 : 1), fy + 1, 3, 2, PK[3]); }
        else rect(L, ox2 - (side > 0 ? 0 : 1), fy + 11, 2, 2, PK[3]);
        rect(L, side > 0 ? fx - 1 : fx + 8, fy + 11, 2, 2, PK[3]);
        for (let y = 1; y < n - 1; y++) for (let x = 1; x < n - 1; x++) {
          const i = y * n + x;
          if (!L.d[i] || L.d[i - side]) continue;
          if (L.d[i] !== FC.s && L.d[i] !== FC.e) L.d[i] = mix(L.d[i], LP[2], 0.5);
        }
        K.commit(g, L, ink);
        // visitor wildlife (Arctic Fox or Snowy Owl)
        if (fox) {
          L.d.fill(0);
          const fHop = t - visT < 0.7 ? -Math.round(Math.sin((t - visT) / 0.7 * Math.PI) * 2.5) : 0;
          K.blit(L, IG_FOX, fox.x, fox.y + fHop, { w: SN[6], t: SN[5], e: ink, s: SN[3] }, fox.flip);
          K.commit(g, L, ink);
        }
        if (owl) {
          L.d.fill(0);
          const flap = t - visT < 1.2 && (Math.floor(t * 8) & 1);
          const blink = ((t + off) % 4) > 3.7;
          K.blit(L, IG_OWL, owl.x, owl.y - (flap ? 1 : 0), { w: SN[6], s: SN[4], e: blink ? SN[4] : LP[2], b: LP[1], d: SN[2] });
          if (flap) { rect(L, owl.x - 2, owl.y + 1, 2, 2, SN[6]); rect(L, owl.x + 7, owl.y + 1, 2, 2, SN[6]); }
          K.commit(g, L, ink);
        }
        // frosty breath puff
        { const bt = waving ? Math.min(1.3, (t - waveT) * 0.9) : (t + off * 0.37) % 3.1;
          if (bt >= 0 && bt < 1.4) { const u = bt / 1.4, bx = Math.round(fx + 4 + side * (5 + u * 4)), by = Math.round(fy + 4 - u * 4), c = mix(SN[6], LP[3], 0.35);
            const a = 1 - u; put(g, bx, by, mix(d[by * n + bx] ?? 0, c, 0.8 * a)); put(g, bx + 1, by, mix(d[by * n + bx + 1] ?? 0, c, 0.6 * a)); if (u > 0.3) put(g, bx, by - 1, mix(d[(by - 1) * n + bx] ?? 0, c, 0.5 * a)); } }
        // falling snow (swirls around pointer when dragging!)
        for (const f of flakes) {
          let [x, y] = flakeAt(f, t, n);
          if (drag) {
            const dx = x - mx, dy = y - my, dd = Math.hypot(dx, dy);
            if (dd < 16 && dd > 0.5) {
              const s2 = (1 - dd / 16) * 4.5;
              x = Math.round(x - (dy / dd) * s2 + (dx / dd) * 1.2);
              y = Math.round(y + (dx / dd) * s2 + (dy / dd) * 1.2);
            }
          }
          if (x < 0 || y < 0 || x >= n || y >= n) continue;
          const near = Math.hypot(x - tx, (y - tyB + 3) * 1.4) < 11, c = near ? mix(SN[6], LP[3], 0.5) : SN[6];
          put(g, x, y, c);
          if (f.big) put(g, x + 1, y, SN[5]);
        }
        // drag gust swirl trail right around cursor
        if (drag) {
          for (let k = 0; k < 8; k++) {
            const th = t * 7 + k * TAU / 8, rr = 2 + (k % 3) * 2.2;
            const gx = Math.round(mx + Math.cos(th) * rr), gy = Math.round(my + Math.sin(th) * rr);
            if (gx >= 0 && gx < n && gy >= 0 && gy < n) put(g, gx, gy, k & 1 ? SN[6] : LP[3]);
          }
        }
        // tap spark/snow bursts
        for (const sp of sparks) {
          const age = t - sp.t0;
          if (age < 0 || age > 1.1) continue;
          const px2 = Math.round(sp.x + sp.vx * age), py2 = Math.round(sp.y + sp.vy * age + 10 * age * age);
          if (px2 >= 0 && px2 < n && py2 >= 0 && py2 < n) put(g, px2, py2, sp.warm ? (age < 0.4 ? LP[4] : LP[2]) : SN[6]);
        }
        // spindrift streaks
        for (const s of drift) {
          const x0 = ((s.x + s.v * t * Math.sign(wind)) % (n + 10) + n + 10) % (n + 10) - 5;
          for (let k = 0; k < s.len; k++) { const x = Math.round(x0 - k * Math.sign(wind)); if (x >= 0 && x < n && !inDome[s.y * n + x] && !inArch[s.y * n + x]) d[s.y * n + x] = mix(d[s.y * n + x], SN[6], 0.55 - k * 0.08); }
        }
        // Rare Find overlays
        if (rf.tier === 1) {
          // Rare · Ice Crystal Flag: quilted arctic expedition pennant planted beside the igloo with gleaming ice-star finial!
          const px1 = clamp(cx < 25 ? n - 9 : 8, 5, n - 9), py1 = clamp(yB + 5, yH + 4, n - 5);
          const dirW = Math.sign(wind) || 1;
          // wooden pole + glowing ice-crystal star finial
          for (let q = 0; q <= 12; q++) put(g, px1, py1 - q, q % 3 === 0 ? hx('#9a7248') : hx('#6c4c2c'));
          const finC = (Math.floor(t * 4) & 1) ? 0xffffffff : hx('#98f0ff');
          put(g, px1, py1 - 13, finC); put(g, px1 - 1, py1 - 12, hx('#70d8f4')); put(g, px1 + 1, py1 - 12, hx('#70d8f4'));
          // fluttering striped crimson & gold triangular pennant
          for (let k = 1; k <= 6; k++) {
            const wv = Math.round(Math.sin(t * 7 - k * 0.7) * (k > 2 ? 0.8 : 0.2));
            const h2 = Math.max(1, 4 - (k >> 1));
            for (let r = 0; r < h2; r++) {
              put(g, px1 + dirW * k, py1 - 11 + r + wv, (k % 2 === 1) ? hx('#e03842') : hx('#ffd654'));
            }
          }
        } else if (rf.tier === 2) {
          // Secret · Baby Penguin: plump grey-and-white emperor penguin chick waddling & flapping its flippers happily!
          const px1 = clamp(Math.round((cx < 25 ? n - 11 : 10) + Math.sin(t * 1.1) * 3.5), 6, n - 7);
          const py1 = clamp(yB + 6, yH + 5, n - 5);
          const pd = Math.cos(t * 1.1) >= 0 ? 1 : -1;
          const flap = (Math.floor(t * 6) & 1);
          const pGr = hx('#7a8498'), pDk = hx('#242838'), pWh = hx('#f8fafc'), pBk = hx('#f09430');
          // little orange feet waddling
          put(g, px1 - 1, py1 + 1 - flap, pBk); put(g, px1 + 1, py1 + 1 - (1 - flap), pBk);
          // plump fuzzy chick body & snowy belly
          rect(g, px1 - 2, py1 - 3, 5, 4, pGr);
          rect(g, px1 - 1, py1 - 2, 3, 3, pWh);
          // flapping tiny flippers
          put(g, px1 - 3, py1 - 2 - flap, pDk); put(g, px1 + 3, py1 - 2 - flap, pDk);
          // dark cap head, white cheeks, bright eye & tiny beak
          rect(g, px1 - 2, py1 - 6, 5, 3, pDk);
          put(g, px1 - 1, py1 - 4, pWh); put(g, px1 + 1, py1 - 4, pWh);
          put(g, px1 + pd, py1 - 5, 0xffffffff);
          put(g, px1 + pd * 2, py1 - 4, pBk);
        }
      };
    },
  });

  // ---------------------------------------------------------------- Snow Monkeys
  const SM_HOUR = {
    'Snowy Day': { rock: pal(['#10162a', '#1a2036', '#2a2c44', '#3e3c56', '#585068']), snow: pal(['#7c8aa8', '#a2b0c8', '#c8d4e4', '#e8eef6', '#fafcff']), steam: hx('#eef2f8'), fur: pal(['#3e3638', '#6a5e58', '#9a8a78', '#c2b29a', '#ded2bc']), lamp: null },
    Dusk: { rock: pal(['#0c0e22', '#161832', '#222644', '#323656', '#46496a']), snow: pal(['#4a5482', '#66729e', '#8a96bc', '#b0bad6', '#d4dcec']), steam: hx('#aab6d6'), fur: pal(['#2c2632', '#4a4048', '#6e6066', '#928280', '#b4a49c']), lamp: pal(['#e07a30', '#ffb050', '#ffd98a', '#fff4d0']) },
    Morning: { rock: pal(['#1c1420', '#2a202e', '#3c2e3c', '#52424c', '#6a5860']), snow: pal(['#9a8aa0', '#c0aeb8', '#e2ccc8', '#f8e4d8', '#fff6ec']), steam: hx('#fff4ec'), fur: pal(['#423232', '#6e584c', '#9e8068', '#c8a888', '#e6ceae']), lamp: null },
  };
  const SM_WATER = {
    Milky: pal(['#1c4e5e', '#2a6e7c', '#3c8e98', '#5aacb0', '#86c8c4', '#b4e0d8']),
    Jade: pal(['#1a4a40', '#24685a', '#348872', '#50a888', '#7cc4a0', '#acdcbe']),
    Deep: pal(['#0e2a40', '#16405a', '#205874', '#2e7290', '#4a90aa', '#7cb4c8']),
  };
  const SM_FACE = pal(['#4a1822', '#8e323c', '#c45652', '#e07c6c', '#f0a490']);
  // heads, front on: F lit fur, f fur, d fur in shade, q brow and face edge, p face, P lit face, e closed eye, n nose, m mouth
  const SM_BIG = K.spr([
    '......ffffffff......',
    '....ffFFFFFFFFff....',
    '...fFFFFFFFFFFFFf...',
    '..fFFFFFFFFFFFFFFf..',
    '.fFFFFffffffffFFFFf.',
    '.fFFFfqqqqqqqqfFFFf.',
    'fFFFfqppppppppqfFFFf',
    'fFFfqpeeepPeeepqfFFf',
    'fFFfqpppPPPPpppqfFFf',
    'dfFFfqppPPPPppqfFFfd',
    'dffFFfqppnnppqfFFffd',
    'ddffFFfqppppqfFFffdd',
    '.ddffFFfqmmqfFFffdd.',
    '..ddffFFfqqfFFffdd..',
    '...ddffffffffffdd...',
    '....dddffffffddd....',
  ]);
  const SM_MID = K.spr([
    '....ffffff....',
    '..ffFFFFFFff..',
    '.fFFFFFFFFFFf.',
    '.fFFfqqqqfFFf.',
    'fFFfqppppqfFFf',
    'fFfqeepPeeqfFf',
    'fFfqppPPppqfFf',
    'dfFfqpnnpqfFfd',
    'ddfFfqmmqfFfdd',
    '.ddffqqqqffdd.',
    '..dddffffddd..',
  ]);
  const SM_BABY = K.spr([
    '..ffff..',
    '.fFFFFf.',
    'fFqqqqFf',
    'fqepPeqf',
    'fqpnnpqf',
    '.fqmmqf.',
    '..dddd..',
  ]);
  // ---------------------------------------------------------------- Husky Sled
  const HS_SKY = {
    'Golden Low': { sky: pal(['#26346e', '#34468a', '#4c5e9e', '#7470a8', '#a8809e', '#d89a8a', '#f4bc86', '#ffd89c']), plain: pal(['#fff0cc', '#f8d8b0', '#dcc0bc', '#b4aec8', '#949cc4', '#7e88b8']), shade: hx('#5a6296'), sun: hx('#fff6d8'), rim: hx('#ffcf7a'), tree: pal(['#1e1c3e', '#2c2a52', '#433e68', '#6a5a7e']), night: false, squall: false },
    'Rose Alpenglow': { sky: pal(['#221c56', '#33286e', '#4c3682', '#6e4890', '#985a94', '#c67498', '#ec9a9c', '#ffc4aa']), plain: pal(['#ffe6d4', '#f6c8c0', '#d4b0c4', '#ac9ec8', '#8e8cc0', '#7878b0']), shade: hx('#585890'), sun: hx('#fff2e4'), rim: hx('#ffb894'), tree: pal(['#1c1638', '#2a204c', '#3e3062', '#644a78']), night: false, squall: false },
    'Crisp Noon': { sky: pal(['#2c5896', '#3e6eae', '#5486c2', '#709ed2', '#90b6de', '#b2cae4', '#d4dce2', '#eee8da']), plain: pal(['#fffcf2', '#f0eef2', '#d6dde8', '#b8c8e2', '#9cb0d6', '#849ac4']), shade: hx('#667cb0'), sun: hx('#fffef6'), rim: hx('#fff0c8'), tree: pal(['#1a2840', '#263854', '#384e6a', '#566e88']), night: false, squall: false },
    'Northern Lights': { sky: pal(['#070c20', '#0c1432', '#122048', '#1a2e5c', '#243c70', '#304c82', '#3c5c92', '#4a6ca0']), plain: pal(['#5674a6', '#466294', '#385284', '#2c4272', '#223460', '#1a284e']), shade: hx('#101a38'), sun: null, rim: hx('#78e8d2'), tree: pal(['#0c1228', '#141e3c', '#1e2e52', '#2c426a']), night: true, squall: false },
    'Whiteout Squall': { sky: pal(['#2c3854', '#384664', '#465474', '#566484', '#687694', '#7e8ca6', '#98a6bc', '#b6c2d4']), plain: pal(['#dce4f0', '#c8d2e2', '#b2bed4', '#9aa8c4', '#8292b2', '#6c7ca0']), shade: hx('#526084'), sun: null, rim: hx('#e4eef8'), tree: pal(['#243048', '#34425c', '#485872', '#64748c']), night: false, squall: true },
  };
  const HS_COAT = {
    Grey: { back: hx('#4a5068'), dark: hx('#30344a'), white: hx('#b8c0dc'), wd: hx('#8a92b4') },
    Silver: { back: hx('#727a98'), dark: hx('#4c5272'), white: hx('#c4cae2'), wd: hx('#949cbc') },
    Black: { back: hx('#2a2834'), dark: hx('#1a1822'), white: hx('#b8c0dc'), wd: hx('#8a92b4') },
    Copper: { back: hx('#84543e'), dark: hx('#5a3426'), white: hx('#c6b8c4'), wd: hx('#96889e') },
    White: { back: hx('#9aa4c4'), dark: hx('#6e7898'), white: hx('#e8eefc'), wd: hx('#bcc6e0') },
  };
  const HS_TEAM = {
    Greys: ['Grey', 'Silver'],
    'Mixed Pack': ['Black', 'Grey'],
    'Snow Whites': ['White', 'Silver'],
    'Copper Pack': ['Copper', 'Grey'],
    'Lead Trio': ['Black', 'Grey', 'Silver'],
  };
  const HS_PARKA = {
    Teal: pal(['#123a40', '#1c5e64', '#2e8a86']),
    Cobalt: pal(['#1c2a5a', '#2c4690', '#4a6cc0']),
    Forest: pal(['#163a2a', '#22603e', '#3c8a50']),
    Ochre: pal(['#482e14', '#825420', '#c48630']),
    Crimson: pal(['#5a1a24', '#962a32', '#d04a3e']),
  };
  const HS_MUSHER = K.spr([
    '...ppppp..',
    '..pppppff.',
    '.ppppffssf',
    '.pppffsess',
    '.ppppffssf',
    '..pppppff.',
    '..ccccccc.',
    '.Ppppppppp',
    'PPppppppkk',
    'PPpppppp..',
    'PPPppppp..',
    '.PPPpppp..',
    '.PPPpppp..',
    '..llllll..',
    '..lll.lll.',
    '..ll...ll.',
    '.bbb...bbb',
  ]);
  const HS_DOG = K.spr([
    '.bb...........',
    'bwwb.....d.d..',
    'bwbb.....bbbb.',
    '.bbbbbbbbbwew.',
    '.bbbbbbbbwwwwn',
    '.bbbbbbbbwww..',
    '..bbbbbbbww...',
    '..gwwwwwwww...',
    '..ggg...ww....',
  ]);
  const HS_PUP = K.spr([
    'd.d.',
    'bwb.',
    'wew.',
    'www.',
  ]);

  function makeSledAuroraSpirit(leg, g) {
    const R = leg.R, { n, d } = g;
    const specK = wpick(R, [['Teal & Violet', 40], ['Solar Gold', 32], ['Frost Opal', 28]]);
    const skyK = wpick(R, [['Mountain Valley', 40], ['Frozen Fjord', 34], ['Pine Canopy', 26]]);
    const constK = wpick(R, [['Dipper Arc', 38], ['Comet Tail', 34], ['Crescent Crown', 28]]);
    T(g, 'Spectrum', specK); T(g, 'Skyline', skyK); T(g, 'Constellation', constK);
    const SP = {
      'Teal & Violet': { sky: pal(['#050818', '#0a102c', '#121a44', '#1d245e', '#2c2e78']), ribA: hx('#36c8be'), ribB: hx('#825ce0'), dog: pal(['#2c94a0', '#64e6dc', '#c2fff6', '#ffffff']), sil: pal(['#090e24', '#121a38', '#1e2850']) },
      'Solar Gold': { sky: pal(['#10061a', '#1c0c2e', '#2c1446', '#421e5e', '#5c2c72']), ribA: hx('#f4a638'), ribB: hx('#d85086'), dog: pal(['#b86820', '#f6b84c', '#ffe89c', '#ffffff']), sil: pal(['#140a20', '#221234', '#341c4c']) },
      'Frost Opal': { sky: pal(['#080c22', '#10183a', '#1a2856', '#283a74', '#3a4e90']), ribA: hx('#68b8f4'), ribB: hx('#d890d8'), dog: pal(['#4882c8', '#98d6ff', '#e4f4ff', '#ffffff']), sil: pal(['#0c122c', '#162044', '#243260']) },
    }[specK];
    const flip = R.bool(), baseY = Math.round(R.range(26, 31));
    const bg = new Uint32Array(n * n), B = { n, d: bg };
    grad(B, 0, n, SP.sky);
    const stars = Array.from({ length: 24 }, () => ({ x: R.int(1, n - 2), y: R.int(1, 34), ph: R.range(0, TAU), sp: R.range(1, 2.5) }));
    // constellation or crescent moon in upper sky
    const cPts = constK === 'Dipper Arc' ? [[7, 6], [13, 8], [19, 7], [25, 10], [32, 11], [35, 6], [28, 5]] : [];
    if (constK === 'Crescent Crown') {
      const mx0 = flip ? 11 : 39, my0 = 8;
      K.ell(B, mx0, my0, 4.2, 4.2, (x, y, nx, ny) => (nx - 0.35) ** 2 + (ny + 0.15) ** 2 < 0.72 ? 0 : SP.dog[2]);
    }
    // silhouette mountains or fjord or pine canopy baked along bottom
    const silTop = new Int32Array(n);
    const ph = R.range(0, TAU);
    for (let x = 0; x < n; x++) {
      if (skyK === 'Mountain Valley') silTop[x] = Math.round(41 - Math.abs(Math.sin(x * 0.13 + ph)) * 6 - Math.abs(Math.sin(x * 0.31)) * 2.5);
      else if (skyK === 'Frozen Fjord') silTop[x] = x > 14 && x < 36 ? 43 : Math.round(38 - Math.abs(Math.sin(x * 0.19 + ph)) * 4);
      else silTop[x] = Math.round(41 - (x % 5 === 0 ? 4 : x % 5 === 1 || x % 5 === 4 ? 2 : 0));
    }
    const dogs = [{ x: 18, ph: 0 }, { x: 34, ph: 2 }];
    const L = K.layer(n);
    const novas = [];
    let boostT = -99, evt = 1;
    return (t) => {
      for (const tp of g.input.taps()) {
        boostT = t;
        novas.push({ x: (flip ? 1 - tp.x : tp.x) * n, y: tp.y * n, t0: t, id: evt++ });
        if (novas.length > 4) novas.shift();
      }
      const drag = g.input.down && g.input.inside;
      const flyOff = drag ? clamp(Math.round((g.input.y * n - baseY) * 0.5), -8, 6) : Math.round(Math.sin(t * 1.4) * 1.5);
      const yG = baseY + flyOff;
      const boost = clamp(1 - (t - boostT) / 2.2, 0, 1), sp = 1 + boost * 0.8;
      d.set(bg);
      // stars + constellation lines
      for (const s of stars) {
        const v = 0.4 + 0.6 * (0.5 + 0.5 * Math.sin(t * s.sp + s.ph));
        put(g, s.x, s.y, mix(SP.sky[2], SP.dog[3], v));
      }
      if (constK === 'Dipper Arc') {
        for (let k = 0; k < cPts.length - 1; k++) X.line(g, cPts[k][0], cPts[k][1], cPts[k + 1][0], cPts[k + 1][1], (x, y) => { if ((x + y) & 1) d[y * n + x] = addL(d[y * n + x], SP.ribA, 0.35); });
        for (const [cx2, cy2] of cPts) put(g, cx2, cy2, SP.dog[3]);
      } else if (constK === 'Comet Tail') {
        const u = (t * 0.25) % 1, cx2 = 44 - u * 38, cy2 = 5 + u * 8;
        for (let k = 0; k < 10; k++) { const px = Math.round(cx2 + k * 1.3), py = Math.round(cy2 - k * 0.25); if (px >= 0 && px < n && py >= 0 && py < n) d[py * n + px] = addL(d[py * n + px], SP.dog[k < 2 ? 3 : 1], 1 - k / 10); }
      }
      // sweeping aurora ribbon bridge under the flying team
      for (let x = 0; x < n; x++) {
        const wy = yG + Math.sin(x * 0.14 - t * 3.2 * sp) * 2.4 + Math.cos(x * 0.08 + t * 1.6) * 1.4;
        for (let dy = -6; dy <= 4; dy++) {
          const y = Math.round(wy + dy);
          if (y < 0 || y >= n) continue;
          const a = (1 - Math.abs(dy + 1) / 6.5) * (0.55 + boost * 0.35);
          if (a > 0.05) d[y * n + x] = addL(d[y * n + x], dy < -1 ? SP.ribB : SP.ribA, a);
        }
        const cy = Math.round(wy);
        if (cy >= 0 && cy < n) d[cy * n + x] = mix(d[cy * n + x], SP.dog[2], 0.7);
      }
      // glowing spirit sled, spirit musher, and galloping spirit huskies with crisp inner accents
      L.d.fill(0);
      const sx = 4, bob = Math.floor(t * 6 * sp) & 1;
      rect(L, sx, yG, 10, 1, SP.dog[2]); put(L, sx + 10, yG - 1, SP.dog[2]); put(L, sx + 11, yG - 2, SP.dog[3]);
      rect(L, sx + 5, yG - 3, 6, 1, SP.dog[1]); rect(L, sx + 6, yG - 7, 4, 4, SP.dog[0]); rect(L, sx + 6, yG - 9, 1, 8, SP.dog[2]);
      K.blit(L, HS_MUSHER, sx - 2, yG - 16 + bob, { p: SP.dog[1], P: SP.dog[0], c: SP.dog[3], f: SP.dog[2], s: SP.dog[3], e: SP.sky[1], k: SP.dog[2], l: SP.dog[0], b: SP.dog[1] });
      for (const D of dogs) {
        const f = (Math.floor(t * 10 * sp) + D.ph) & 3, gather = f === 1 || f === 3, by = yG - 13 + (gather ? -1 : 0);
        K.blit(L, HS_DOG, D.x, by, { b: SP.dog[1], w: SP.dog[3], g: SP.dog[0], d: SP.sky[2], e: SP.sky[1], n: SP.sky[1] });
        const sp2 = f === 0 ? 1 : f === 2 ? -1 : 0;
        [[3, true], [9, false]].forEach(([lx, back]) => {
          const dx = sp2 === 0 ? (back ? 1 : -1) : (back ? -sp2 * 3 : sp2 * 3);
          X.line(L, D.x + lx, by + 9, D.x + lx + dx, by + 13, (px, py) => put(L, px, py, SP.dog[2]));
        });
      }
      for (let x = sx + 11; x < dogs[1].x + 3; x++) put(g, x, yG - 7, SP.dog[2]);
      // additive aura around spirit figures, then crisp core commit
      for (let y = 1; y < n - 1; y++) for (let x = 1; x < n - 1; x++) {
        const c = L.d[y * n + x];
        if (!c) continue;
        d[y * n + x] = c;
        if (!L.d[y * n + x - 1]) d[y * n + x - 1] = addL(d[y * n + x - 1], SP.ribA, 0.45);
        if (!L.d[y * n + x + 1]) d[y * n + x + 1] = addL(d[y * n + x + 1], SP.ribA, 0.45);
        if (!L.d[(y - 1) * n + x]) d[(y - 1) * n + x] = addL(d[(y - 1) * n + x], SP.ribB, 0.45);
      }
      // starlight comet motes trailing behind paws & runners
      for (let k = 0; k < 22; k++) {
        const age = ((t * 1.3 * sp + K.hash(k, 4, 1)) % 1);
        const ox = k % 3 === 0 ? sx + 2 : dogs[k & 1].x + 4, oy = yG - (k % 3);
        const px = Math.round(ox - age * 14 * sp), py = Math.round(oy + Math.sin(age * 6 + k) * 2);
        if (px >= 0 && px < n && py >= 0 && py < n) d[py * n + px] = addL(d[py * n + px], k & 1 ? SP.dog[2] : SP.ribB, 1 - age);
      }
      // bottom skyline (or reflective Frozen Fjord!)
      for (let x = 0; x < n; x++) {
        const st = silTop[x];
        if (skyK === 'Frozen Fjord' && x > 14 && x < 36) {
          for (let y = st; y < n; y++) {
            const ry = clamp(yG + (st - y), 0, st - 1);
            d[y * n + x] = mix(SP.sil[1], d[ry * n + x], 0.48);
          }
          put(g, x, st, SP.ribA);
        } else {
          for (let y = st; y < n; y++) d[y * n + x] = y === st ? SP.sil[2] : SP.sil[0];
        }
      }
      // tap nova shockwaves
      for (const nv of novas) {
        const age = t - nv.t0;
        if (age < 0 || age > 1.4) continue;
        const rad = 1.5 + age * 15;
        for (let k = 0; k < 20; k++) {
          const th = k / 20 * TAU, rx = Math.round(nv.x + Math.cos(th) * rad), ry = Math.round(nv.y + Math.sin(th) * rad);
          if (rx >= 0 && rx < n && ry >= 0 && ry < n) d[ry * n + rx] = addL(d[ry * n + rx], SP.dog[3], (1 - age / 1.4) * 0.9);
        }
      }
      if (flip) for (let y = 0; y < n; y++) d.subarray(y * n, y * n + n).reverse();
    };
  }

  function makeSledGridRunner(leg, g) {
    const R = leg.R, { n, d } = g;
    const circK = wpick(R, [['Hyper Cyan', 40], ['Solar Orange', 32], ['Pulse Magenta', 28]]);
    const arenaK = wpick(R, [['Laser Peaks', 38], ['Neon Arches', 34], ['City Grid', 28]]);
    const modeK = wpick(R, [['Light-Ribbons', 40], ['Holo-Pack Trio', 32], ['Turbo Thruster', 28]]);
    T(g, 'Circuit', circK); T(g, 'Arena', arenaK); T(g, 'Pack Mode', modeK);
    const PAL = {
      'Hyper Cyan': {
        void: pal(['#050714', '#090e26', '#10183c', '#1a2556']),
        rail: pal(['#0c4666', '#1898cc', '#28ebff', '#c8ffff']),
        acc: pal(['#5a1ea0', '#a648ff', '#e49eff', '#f9ebff']),
        armor: pal(['#0c1228', '#172244', '#263868']),
      },
      'Solar Orange': {
        void: pal(['#050816', '#0a102a', '#121c42', '#1d2b5e']),
        rail: pal(['#8a360c', '#ec781a', '#ffc848', '#fff6c6']),
        acc: pal(['#0e4e6e', '#1ea4d4', '#4ef0ff', '#d4ffff']),
        armor: pal(['#141022', '#261e38', '#3e3054']),
      },
      'Pulse Magenta': {
        void: pal(['#0a0516', '#140a2a', '#221242', '#341e5e']),
        rail: pal(['#821454', '#ec3096', '#ff82cc', '#ffe2f4']),
        acc: pal(['#104c74', '#249ce0', '#58e2ff', '#d6f8ff']),
        armor: pal(['#140c24', '#24183c', '#3a285c']),
      },
    }[circK];
    const flip = R.bool(), yHz = 23, yG0 = 40;
    const bg = new Uint32Array(n * n), B = { n, d: bg };
    grad(B, 0, yHz, [PAL.void[0], PAL.void[0], PAL.void[1], PAL.void[2]]);
    grad(B, yHz, n, [PAL.void[2], PAL.void[1], PAL.void[0], PAL.void[0]]);
    const stars = Array.from({ length: 16 }, () => ({ x: R.int(1, n - 2), y: R.int(1, yHz - 6), ph: R.range(0, TAU) }));
    // glowing neon horizon band
    for (let x = 0; x < n; x++) {
      bg[yHz * n + x] = PAL.acc[2];
      if (yHz > 0) bg[(yHz - 1) * n + x] = addL(bg[(yHz - 1) * n + x], PAL.acc[1], 0.5);
    }
    // precompute perspective horizontal grid rows below horizon
    const hRows = [];
    for (let k = 1; k <= 6; k++) {
      const hy = Math.round(yHz + Math.pow(k / 6, 1.55) * (n - 1 - yHz));
      if (hy > yHz && hy < n) hRows.push(hy);
    }
    const peakPh = R.range(0, TAU);
    const sx = modeK === 'Holo-Pack Trio' ? 2 : 4;
    const dogs = modeK === 'Holo-Pack Trio'
      ? [{ x: 14, dy: 0, ph: 0 }, { x: 25, dy: -2, ph: 2 }, { x: 36, dy: 0, ph: 1 }]
      : [{ x: 18, dy: 0, ph: 0 }, { x: 34, dy: 0, ph: 2 }];
    const L = K.layer(n);
    const pulses = [];
    let boostT = -99, steerOff = 0, evt = 1;
    return (t) => {
      for (const tp of g.input.taps()) {
        boostT = t;
        pulses.push({ x: (flip ? 1 - tp.x : tp.x) * n, y: tp.y * n, t0: t, id: evt++ });
        if (pulses.length > 4) pulses.shift();
      }
      const drag = g.input.down && g.input.inside;
      const dpx = (flip ? 1 - g.input.x : g.input.x) * n, dpy = g.input.y * n;
      const targetSteer = drag ? clamp(dpy - yG0, -5, 4) : 0;
      steerOff += (targetSteer - steerOff) * 0.35;
      const yG = Math.round(yG0 + steerOff);
      const dragBoost = drag && dpx > 26 ? 0.55 : drag && dpx < 10 ? -0.35 : 0;
      const since = t - boostT, boost = clamp(1 - since / 2.2, 0, 1);
      const sp = clamp(1 + boost * 0.9 + dragBoost, 0.6, 2.2);
      const dist = t * 18 + (boostT > -50 ? 15 * (Math.min(since, 2.2) - Math.min(since, 2.2) ** 2 / 4.4) : 0);
      d.set(bg);
      // digital stars
      for (const st of stars) if (Math.sin(t * 2.5 + st.ph) > -0.1) put(g, st.x, st.y, PAL.acc[2]);
      // scrolling Tron Arena backdrop
      if (arenaK === 'Laser Peaks') {
        for (let x = 0; x < n; x++) {
          const wx = x + dist * 0.14;
          const p = Math.abs(Math.sin(wx * 0.08 + peakPh)) * 9 + Math.abs(Math.sin(wx * 0.19)) * 3.5;
          const top = Math.max(2, Math.round(yHz - 2 - p));
          for (let y = top; y < yHz; y++) {
            const wire = y === top || (Math.floor(wx) % 7 === 0 && (y - top) % 2 === 0);
            d[y * n + x] = wire ? (y === top ? PAL.acc[2] : PAL.acc[0]) : PAL.void[1];
          }
        }
      } else if (arenaK === 'Neon Arches') {
        // sleek double-pillar Tron speed-gate light arches overhead
        const per = 24;
        for (let k = 0; k < 4; k++) {
          const ax = Math.round(((k * per - dist * 0.42) % (per * 4) + per * 4) % (per * 4)) - 14;
          for (const px of [ax - 7, ax + 7]) {
            if (px < 0 || px >= n) continue;
            for (let y = 7; y < yHz; y++) {
              d[y * n + px] = PAL.acc[2];
              if (px + 1 < n) d[y * n + px + 1] = PAL.acc[0];
            }
          }
          for (let dx = -7; dx <= 7; dx++) {
            const px = ax + dx, py = 7 - Math.round(Math.cos(dx / 7 * 1.45) * 3.5);
            if (px >= 0 && px < n && py >= 1 && py < yHz) {
              d[py * n + px] = PAL.rail[2];
              if (py + 1 < yHz) d[(py + 1) * n + px] = PAL.acc[1];
            }
          }
        }
      } else {
        // City Grid skyline with vertical neon searchlights
        const per = 11;
        for (let k = 0; k < 7; k++) {
          const bx = Math.round(((k * per - dist * 0.16) % (per * 7) + per * 7) % (per * 7)) - 10;
          const bh = 6 + ((k * 7) % 10), bw = 6 + (k % 3);
          const top = Math.max(2, yHz - bh);
          rect(g, bx, top, bw, yHz - top, PAL.void[1]);
          rect(g, bx, top, bw, 1, PAL.acc[2]);
          for (let y = top + 2; y < yHz - 1; y += 2) {
            if (bx + 1 >= 0 && bx + 1 < n) put(g, bx + 1, y, PAL.rail[1]);
            if (bx + bw - 2 >= 0 && bx + bw - 2 < n) put(g, bx + bw - 2, y, PAL.acc[1]);
          }
          if (k % 3 === 0 && bx + 2 >= 0 && bx + 2 < n) {
            for (let y = 0; y < top; y++) d[y * n + bx + 2] = addL(d[y * n + bx + 2], PAL.rail[1], 0.32);
          }
        }
      }
      // fast-scrolling perspective Tron floor grid (subtle so blazing neon sled & dogs POP!)
      for (const hy of hRows) {
        for (let x = 0; x < n; x++) d[hy * n + x] = mix(PAL.void[1], PAL.acc[1], 0.42);
      }
      const gPer = 14;
      for (let k = -2; k < 8; k++) {
        const xTop = ((k * gPer - dist * 0.5) % (gPer * 6) + gPer * 6) % (gPer * 6) - 18;
        const xBot = 25 + (xTop - 25) * 2.75;
        X.line(g, Math.round(xTop), yHz + 1, Math.round(xBot), n - 1, (px, py) => {
          if (px >= 0 && px < n && py > yHz && py < n) d[py * n + px] = addL(d[py * n + px], PAL.acc[1], 0.34);
        });
      }
      // blazing laser sled rails & curved hard-light ribbon trail behind sled!
      const trailH = modeK === 'Light-Ribbons' ? 5 : 2;
      for (let x = 0; x < sx + 10; x++) {
        const ty = clamp(yG - Math.round(steerOff * (1 - x / Math.max(1, sx + 10)) * 0.55), yHz + 2, n - 3);
        const fade = clamp(0.35 + (x / (sx + 10)) * 0.65, 0, 1);
        d[ty * n + x] = addL(d[ty * n + x], PAL.rail[2], fade);
        if (ty + 1 < n) d[(ty + 1) * n + x] = addL(d[(ty + 1) * n + x], PAL.rail[1], fade * 0.6);
        for (let dy = 1; dy <= trailH; dy++) {
          if (ty - dy > yHz) d[(ty - dy) * n + x] = addL(d[(ty - dy) * n + x], dy === 1 ? PAL.rail[2] : PAL.rail[1], fade * (0.65 - dy * 0.1));
        }
      }
      // long luminous laser-rail guidance beam shooting ahead of the sled
      for (let x = sx + 10; x < n; x++) {
        const a = (1 - (x - sx - 10) / n) * (0.55 + boost * 0.35);
        d[yG * n + x] = addL(d[yG * n + x], PAL.rail[2], a);
      }
      // draw Cyber-Runner sled, Tron musher, and neon light-trail huskies onto layer L
      L.d.fill(0);
      const bob = Math.floor(t * 7 * sp) & 1;
      const leap = boost > 0.55 ? -Math.round(Math.sin((boost - 0.55) / 0.45 * Math.PI) * 2.5) : 0;
      const sy = yG + leap;
      // sleek angular cyber-sled with blazing laser runners
      rect(L, sx, sy, 11, 1, PAL.rail[3]); put(L, sx + 11, sy - 1, PAL.rail[3]); put(L, sx + 12, sy - 2, PAL.rail[2]);
      rect(L, sx + 4, sy - 5, 7, 4, PAL.armor[1]);
      rect(L, sx + 5, sy - 6, 6, 1, PAL.rail[2]);
      rect(L, sx + 6, sy - 4, 4, 2, PAL.armor[0]);
      put(L, sx + 7, sy - 3, PAL.acc[2]); put(L, sx + 9, sy - 3, PAL.rail[3]);
      // Turbo Thruster plasma afterburner cones
      if (modeK === 'Turbo Thruster' || boost > 0.2) {
        const fLen = (modeK === 'Turbo Thruster' ? 6 : 4) + (Math.floor(t * 16) & 3) + Math.round(boost * 4);
        for (let k = 1; k <= fLen; k++) {
          const px = sx + 3 - k;
          if (px >= 0 && px < n) {
            d[(sy - 3) * n + px] = addL(d[(sy - 3) * n + px], k < 3 ? PAL.rail[3] : PAL.acc[2], 1 - k / (fLen + 1));
            if (k < fLen - 1) d[(sy - 4) * n + px] = addL(d[(sy - 4) * n + px], PAL.rail[2], 0.75 * (1 - k / fLen));
          }
        }
      }
      // Tron-armored musher + streaming hard-light scarf
      K.blit(L, HS_MUSHER, sx - 2, sy - 17 + bob, { p: PAL.armor[1], P: PAL.armor[0], c: PAL.rail[3], f: PAL.armor[2], s: PAL.rail[2], e: PAL.rail[3], k: PAL.rail[2], l: PAL.armor[0], b: PAL.rail[2] });
      for (let k = 1; k <= (boost > 0.2 ? 6 : 4); k++) {
        const px = sx - 2 - k, py = sy - 11 + bob + ((k + Math.floor(t * 12)) & 1);
        if (px >= 0 && py >= 0 && py < n) d[py * n + px] = addL(d[py * n + px], k < 3 ? PAL.rail[3] : PAL.acc[2], 1 - k / 7);
      }
      // neon light-trail cyber-huskies
      for (const D of dogs) {
        const f = (Math.floor(t * 11 * sp) + D.ph) & 3, gather = f === 1 || f === 3;
        const by = sy - 14 + D.dy + (gather ? -1 : 0);
        // hard-light energy ribbon trailing behind each husky
        const tLen = modeK === 'Light-Ribbons' ? 12 : 8;
        for (let k = 1; k <= tLen; k++) {
          const tx2 = D.x + 2 - k;
          if (tx2 < 0 || tx2 >= n) continue;
          const a = (1 - k / (tLen + 1)) * (0.65 + boost * 0.3);
          d[(by + 4) * n + tx2] = addL(d[(by + 4) * n + tx2], PAL.rail[2], a);
          d[(by + 6) * n + tx2] = addL(d[(by + 6) * n + tx2], PAL.acc[2], a * 0.75);
        }
        K.blit(L, HS_DOG, D.x, by, { b: PAL.armor[1], w: PAL.rail[2], g: PAL.armor[0], d: PAL.rail[3], e: PAL.rail[3], n: PAL.acc[2] });
        put(L, D.x + 5, by + 4, PAL.rail[3]); put(L, D.x + 8, by + 4, PAL.acc[2]);
        const sp2 = f === 0 ? 1 : f === 2 ? -1 : 0;
        [[3, true], [5, true], [9, false], [10, false]].forEach(([lx, back], ki) => {
          const dx = sp2 === 0 ? (back ? 1 : -1) : (back ? -sp2 * 3 : sp2 * 3);
          X.line(L, D.x + lx, by + 9, D.x + lx + dx, by + 13, (px, py) => put(L, px, py, ki & 1 ? PAL.rail[3] : PAL.rail[1]));
        });
      }
      // glowing laser tow-beam connecting sled to lead husky
      for (let x = sx + 11; x < dogs[dogs.length - 1].x + 3; x++) d[(sy - 8) * n + x] = PAL.rail[3];
      // glossy mirror reflection on the dark Tron floor + razor-sharp neon rim commit!
      for (let y = 1; y < n - 1; y++) for (let x = 1; x < n - 1; x++) {
        const c = L.d[y * n + x];
        if (!c) continue;
        // reflection below yG
        const ry2 = yG + 1 + Math.round((yG - y) * 0.45);
        if (ry2 > yG && ry2 < n) d[ry2 * n + x] = mix(d[ry2 * n + x], PAL.rail[1], 0.38);
        // top neon contour rim
        const isEdge = !L.d[(y - 1) * n + x] || !L.d[y * n + x + 1];
        d[y * n + x] = isEdge ? PAL.rail[3] : c;
        if (!L.d[y * n + x - 1]) d[y * n + x - 1] = addL(d[y * n + x - 1], PAL.rail[1], 0.45);
      }
      // laser bark chevrons on boost
      if (boost > 0.55) {
        const lead = dogs[dogs.length - 1], bx = lead.x + 13, by = sy - 12;
        if (bx + 2 < n) { put(g, bx, by, PAL.rail[3]); put(g, bx + 2, by - 1, PAL.acc[3]); put(g, bx + 2, by + 1, PAL.acc[3]); }
      }
      // high-speed neon spark trails kicking off laser runners & paws
      for (let k = 0; k < 16; k++) {
        const age = ((t * 1.9 * sp + K.hash(k, 6, 1)) % 1);
        const ox = k % 3 === 0 ? sx + 2 : dogs[k % dogs.length].x + 4;
        const px = Math.round(ox - age * 14 * sp), py = Math.round(yG - age * 4 + 5 * age * age);
        if (px >= 0 && px < n && py >= 0 && py < n) d[py * n + px] = addL(d[py * n + px], (k & 1) ? PAL.rail[3] : PAL.acc[2], 1 - age);
      }
      // tap plasma diamond shockwaves
      for (const pl of pulses) {
        const age = t - pl.t0;
        if (age < 0 || age > 1.2) continue;
        const rad = Math.round(2 + age * 16), a = 1 - age / 1.2;
        for (let k = -rad; k <= rad; k++) {
          const dy = rad - Math.abs(k);
          for (const sy2 of [-dy, dy]) {
            const px = Math.round(pl.x + k), py = Math.round(pl.y + sy2);
            if (px >= 0 && px < n && py >= 0 && py < n) d[py * n + px] = addL(d[py * n + px], (k & 1) ? PAL.rail[3] : PAL.acc[3], a * 0.9);
          }
        }
      }
      if (flip) for (let y = 0; y < n; y++) d.subarray(y * n, y * n + n).reverse();
    };
  }

  function makeSledLunarEarthrise(leg, g) {
    const R = leg.R, { n, d } = g;
    const earthK = wpick(R, [['Full Earthrise', 40], ['Crescent Earth', 32], ['Eclipse Halo', 28]]);
    const terK = wpick(R, [['Crater Rim', 38], ['Lunar Base', 34], ['Orbital Wreck', 28]]);
    const suitK = wpick(R, [['Apollo White', 38], ['Orbital Gold', 34], ['Stealth Titanium', 28]]);
    T(g, 'Earth Phase', earthK); T(g, 'Lunar Terrain', terK); T(g, 'Suit & Sled', suitK);
    const SP = {
      sky: pal(['#050712', '#070a18', '#0a0f22', '#0e152e']),
      reg: earthK === 'Eclipse Halo'
        ? pal(['#0b0e1a', '#26293a', '#4e5266', '#86899e', '#c6c6d2', '#f4ecd8'])
        : pal(['#0a0d18', '#222838', '#465066', '#7c88a2', '#bcc6dc', '#eef4ff']),
      shade: hx('#090d1a'),
      rim: earthK === 'Eclipse Halo' ? hx('#ffd67a') : hx('#dceeff'),
      rcs: earthK === 'Eclipse Halo' ? hx('#ffbe52') : hx('#52e2ff'),
    };
    const SU = {
      'Apollo White': { suit: pal(['#5c6a84', '#a8b6cc', '#eef4ff']), sled: pal(['#384660', '#8696b2', '#dce6f4']), acc: hx('#ffca44'), dog: pal(['#44506a', '#98a6c2', '#edf2fc']), visor: hx('#ffd854') },
      'Orbital Gold': { suit: pal(['#20345e', '#3c609c', '#a8c6f0']), sled: pal(['#7a4c12', '#d28e26', '#ffd666']), acc: hx('#5ce4ff'), dog: pal(['#3c4662', '#8c98b4', '#e8eef8']), visor: hx('#ffe478') },
      'Stealth Titanium': { suit: pal(['#222a3c', '#485670', '#a4b4cc']), sled: pal(['#1a2030', '#3e4a62', '#8292ac']), acc: hx('#ff7c32'), dog: pal(['#242c40', '#5a6882', '#d8e4f6']), visor: hx('#ff9c3c') },
    }[suitK];
    const flip = R.bool(), yHz = 23, yG0 = 40;
    const bg = new Uint32Array(n * n), B = { n, d: bg };
    grad(B, 0, yHz, SP.sky);
    // crisp pinprick starfield + faint diagonal Milky Way stardust
    const stars = Array.from({ length: 28 }, () => ({ x: R.int(1, n - 2), y: R.int(1, yHz - 2), ph: R.range(0, TAU), big: R.bool(0.18) }));
    for (let x = 0; x < n; x++) {
      const my = Math.round(3 + x * 0.32);
      if (my >= 1 && my < yHz - 2 && K.hash(x, my, 9) > 0.55) bg[my * n + x] = addL(bg[my * n + x], hx('#3a5084'), 0.4);
    }
    // iconic Earthrise looming over the stark lunar horizon
    const ex = Math.round(R.range(28, 38)), ey = yHz - 9, er = earthK === 'Eclipse Halo' ? 6.8 : 7.8;
    const eHalo = halo(n, ex, ey, er + 4.5, 4, 1);
    shine(B, eHalo, earthK === 'Eclipse Halo' ? hx('#ffa638') : hx('#2a84e8'), earthK === 'Eclipse Halo' ? 0.52 : 0.36);
    for (let y = Math.max(0, Math.floor(ey - er - 1)); y <= Math.min(yHz - 1, Math.ceil(ey + er + 1)); y++) {
      for (let x = Math.max(0, Math.floor(ex - er - 1)); x <= Math.min(n - 1, Math.ceil(ex + er + 1)); x++) {
        const nx = (x + 0.5 - ex) / er, ny = (y + 0.5 - ey) / er, r2 = nx * nx + ny * ny;
        if (r2 > 1.06) continue;
        if (earthK === 'Eclipse Halo') {
          if (r2 > 0.82) bg[y * n + x] = nx < -0.2 && ny < -0.1 ? hx('#fffce2') : hx('#ffb846');
          else bg[y * n + x] = SP.sky[0];
        } else {
          if (r2 > 1) continue;
          // smooth spherical curved day/night terminator on Earthrise
          const term = nx - Math.sqrt(Math.max(0, 1 - ny * ny)) * (earthK === 'Crescent Earth' ? -0.25 : 0.48);
          const shadow = term > 0;
          if (shadow) {
            const city = earthK === 'Crescent Earth' && r2 < 0.7 && K.hash(x, y, 41) > 0.93;
            bg[y * n + x] = city ? hx('#ffcf68') : hx('#0a1530');
          } else {
            const n1 = Math.sin(nx * 4.5 + ny * 2.2 + 0.8) + Math.cos(ny * 5.2 - nx * 1.4);
            const cloud = Math.sin(ny * 7.5 + nx * 3.1) > 0.58;
            const limb = r2 > 0.78;
            bg[y * n + x] = cloud ? hx('#eef6ff') : limb ? hx('#62c4ff') : n1 > 0.55 ? hx('#3ca876') : n1 > 0.25 ? hx('#bfa86c') : hx('#1c6ad4');
          }
        }
      }
    }
    if (earthK === 'Eclipse Halo') {
      // dramatic diamond-ring flare on eclipse limb
      const fx = Math.round(ex - er * 0.72), fy = Math.round(ey - er * 0.62);
      put(B, fx, fy, hx('#ffffff')); put(B, fx - 1, fy, hx('#ffe688')); put(B, fx + 1, fy, hx('#ffe688')); put(B, fx, fy - 1, hx('#ffe688')); put(B, fx, fy + 1, hx('#ffe688'));
    }
    // static stark lunar regolith slope gradient
    for (let y = yHz; y < n; y++) {
      const u = (y - yHz) / (n - yHz);
      for (let x = 0; x < n; x++) {
        const v = 4.2 - u * 1.6 + Math.sin(x * 0.22 + y * 0.7) * 0.18;
        const k = Math.floor(v), fr = v - k;
        bg[y * n + x] = SP.reg[clamp(fr > 0.65 && (fr - 0.65) / 0.35 > X.dith4(x, y) ? k + 1 : k, 2, 4)];
      }
    }
    // precomputed scrolling craters & boulders
    const craters = [
      { x: 9, y: yHz + 4, rx: 5.2, ry: 2.0, vel: 0.28 },
      { x: 34, y: yHz + 6, rx: 6.5, ry: 2.3, vel: 0.36 },
      { x: 20, y: yHz + 12, rx: 7.5, ry: 2.7, vel: 0.62 },
      { x: 46, y: yHz + 21, rx: 8.5, ry: 3.0, vel: 1.05 },
    ];
    const ridgePh = R.range(0, TAU);
    const sx = 4, dogs = [{ x: 18, ph: 0 }, { x: 34, ph: 2 }];
    const L = K.layer(n);
    const pings = [];
    let leapT = -99, steerOff = 0, evt = 1;
    return (t) => {
      for (const tp of g.input.taps()) {
        leapT = t;
        pings.push({ x: (flip ? 1 - tp.x : tp.x) * n, y: tp.y * n, t0: t, id: evt++ });
        if (pings.length > 4) pings.shift();
      }
      const drag = g.input.down && g.input.inside;
      const dpx = (flip ? 1 - g.input.x : g.input.x) * n, dpy = g.input.y * n;
      const targetSteer = drag ? clamp(dpy - yG0, -5, 4) : 0;
      steerOff += (targetSteer - steerOff) * 0.32;
      const yG = Math.round(yG0 + steerOff);
      const rcsOn = (drag && dpx > 24) || (t - leapT < 1.6);
      const since = t - leapT, leapU = clamp(since / 1.6, 0, 1);
      const boost = since >= 0 && since < 1.6 ? Math.sin(leapU * Math.PI) : 0;
      const sp = clamp(1 + boost * 0.75 + (drag && dpx > 24 ? 0.45 : drag && dpx < 10 ? -0.35 : 0), 0.6, 2.0);
      const dist = t * 13 + (leapT > -50 ? 10 * Math.min(since, 1.6) : 0);
      d.set(bg);
      // crisp non-twinkling space stars (slight glint on big ones)
      for (const st of stars) {
        if (Math.hypot(st.x - ex, st.y - ey) < er + 1.5) continue;
        put(g, st.x, st.y, st.big && Math.sin(t * 2 + st.ph) > 0.3 ? SP.rim : SP.reg[4]);
      }
      // Crescent Earth occasional meteor streak
      if (earthK === 'Crescent Earth') {
        const mu = (t * 0.38) % 1;
        if (mu < 0.45) {
          const mx2 = 4 + mu * 42, my2 = 3 + mu * 10;
          for (let k = 0; k < 5; k++) { const px = Math.round(mx2 - k * 1.4), py = Math.round(my2 - k * 0.35); if (px >= 0 && px < n && py >= 0 && py < yHz) put(g, px, py, k === 0 ? hx('#ffffff') : SP.rim); }
        }
      }
      // stark sunlit lunar horizon mountain ridge (doesn't occlude Earthrise top)
      for (let x = 0; x < n; x++) {
        const wx = x + dist * 0.06;
        const h = Math.round(yHz - 1 - Math.abs(Math.sin(wx * 0.09 + ridgePh)) * 4.5 - Math.abs(Math.sin(wx * 0.23)) * 1.8);
        const lit = Math.cos(wx * 0.09 + ridgePh) < 0;
        for (let y = Math.max(0, h); y < yHz; y++) {
          if (Math.hypot(x - ex, y - ey) <= er + 0.5 && y < yHz - 2) continue;
          d[y * n + x] = y === h ? SP.reg[5] : (lit ? SP.reg[3] : SP.reg[1]);
        }
      }
      // scrolling Lunar Terrain landmark on horizon ridge (positioned cleanly in midground open space!)
      if (terK === 'Lunar Base') {
        const bx = Math.round(((28 - dist * 0.14) % (n + 26) + (n + 26)) % (n + 26)) - 8;
        K.ell(g, bx + 4, yHz, 4.0, 3.2, (x, y, nx) => y > yHz ? 0 : nx < -0.1 ? SP.reg[4] : nx < 0.4 ? SP.reg[3] : SP.reg[1]);
        K.ell(g, bx + 10, yHz, 2.6, 2.2, (x, y, nx) => y > yHz ? 0 : nx < 0 ? SP.reg[4] : SP.reg[2]);
        put(g, bx + 3, yHz - 2, SU.visor); put(g, bx + 5, yHz - 2, SU.visor);
        rect(g, bx + 10, yHz - 5, 1, 3, SP.reg[4]);
        if ((Math.floor(t * 4) & 1) === 0) put(g, bx + 10, yHz - 6, SU.acc);
      } else if (terK === 'Orbital Wreck') {
        const wx2 = Math.round(((30 - dist * 0.16) % (n + 26) + (n + 26)) % (n + 26)) - 8;
        for (let k = 0; k < 8; k++) { put(g, wx2 + Math.round(k * 0.4), yHz - k, SP.reg[4]); put(g, wx2 + 1 + Math.round(k * 0.4), yHz - k, SP.reg[1]); }
        rect(g, wx2 + 1, yHz - 6, 6, 2, hx('#1c4c86'));
        rect(g, wx2 + 1, yHz - 6, 6, 1, SP.rim);
        if ((Math.floor(t * 5) & 1) === 0) put(g, wx2 + 3, yHz - 8, hx('#ff5848'));
      }
      // stark high-contrast scrolling lunar impact craters (bright rim + pitch-indigo shadow bowl)
      const W = n + 20;
      for (const C of craters) {
        const cx2 = ((C.x - dist * C.vel) % W + W) % W - 10;
        for (let y = Math.max(yHz, Math.floor(C.y - C.ry - 1)); y <= Math.min(n - 1, Math.ceil(C.y + C.ry + 1)); y++) {
          for (let x = Math.max(0, Math.floor(cx2 - C.rx - 1)); x <= Math.min(n - 1, Math.ceil(cx2 + C.rx + 1)); x++) {
            const nx = (x - cx2) / C.rx, ny = (y - C.y) / C.ry, r2 = nx * nx + ny * ny;
            if (r2 > 1.25) continue;
            if (r2 > 0.88) d[y * n + x] = nx < 0.2 ? SP.reg[5] : SP.reg[2];
            else d[y * n + x] = (nx < -0.15 || ny < -0.25) ? SP.shade : SP.reg[2];
          }
        }
      }
      // crisp runner tracks carved into regolith behind the lunar sled
      for (let x = 0; x < sx + 2; x++) {
        const ty = clamp(yG - Math.round(steerOff * (1 - x / (sx + 2)) * 0.5), yHz + 2, n - 3);
        put(g, x, ty + 1, SP.reg[1]);
        put(g, x, ty + 3, SP.reg[2]);
      }
      // forward headlamp cone illuminating regolith ahead
      for (let dx = 1; dx < 22; dx++) {
        const bx = sx + 11 + dx, spread = Math.round(1 + dx * 0.18);
        if (bx >= n) break;
        for (let dy = -spread; dy <= spread; dy++) {
          const by = yG - 3 + dy;
          if (by >= yHz && by < n) d[by * n + bx] = addL(d[by * n + bx], SP.rim, (1 - dx / 24) * 0.22);
        }
      }
      // draw lunar rover-sled, EVA astronaut musher, and low-gravity bounding space-huskies
      L.d.fill(0);
      const lowGBob = Math.round(Math.sin(t * 4.2 * sp) * 1.2);
      const airLift = Math.round(boost * 5.5);
      const sy = yG - airLift + lowGBob;
      // lunar rover-sled with shock runners, Kapton cargo & antenna
      rect(L, sx, sy, 11, 1, SU.sled[2]); put(L, sx + 11, sy - 1, SU.sled[2]); put(L, sx + 12, sy - 2, SU.acc);
      rect(L, sx + 5, sy - 4, 6, 3, SU.sled[1]); rect(L, sx + 5, sy - 4, 6, 1, SU.sled[2]);
      rect(L, sx + 6, sy - 8, 5, 4, SU.sled[0]); rect(L, sx + 6, sy - 8, 5, 1, SU.acc);
      // comms antenna whip
      for (let k = 1; k <= 5; k++) put(L, sx + 10, sy - 8 - k, SU.sled[2]);
      put(L, sx + 10, sy - 14, (Math.floor(t * 6) & 1) ? SU.acc : SU.visor);
      // EVA astronaut musher with bulky life-support pack & gleaming gold helmet visor
      K.blit(L, HS_MUSHER, sx - 2, sy - 17, { p: SU.suit[1], P: SU.suit[0], c: SU.acc, f: SU.suit[2], s: SU.visor, e: SU.visor, k: SU.suit[2], l: SU.suit[1], b: SU.suit[0] });
      rect(L, sx - 3, sy - 10, 2, 5, SU.suit[2]); // EVA backpack
      put(L, sx + 4, sy - 14, hx('#ffffff')); // specular glint on gold visor
      // low-gravity bounding space-huskies with bubble helmets & oxygen rings
      for (const D of dogs) {
        const cyc = (t * 4.8 * sp + D.ph * 0.8) % TAU;
        const floatY = Math.round(Math.max(0, Math.sin(cyc)) * 3.5) + Math.round(boost * 4.5);
        const by = yG - 14 - floatY;
        K.blit(L, HS_DOG, D.x, by, { b: SU.dog[1], w: SU.dog[2], g: SU.dog[0], d: SP.shade, e: SU.visor, n: SP.shade });
        // oxygen collar ring
        for (let k = 3; k < 7; k++) put(L, D.x + 8, by + k, SU.acc);
        const f = Math.floor((cyc / TAU) * 4) & 3, sp2 = f === 0 ? 1 : f === 2 ? -1 : 0;
        [[3, true], [5, true], [9, false], [10, false]].forEach(([lx, back], ki) => {
          const dx = sp2 === 0 ? (back ? 1 : -1) : (back ? -sp2 * 3 : sp2 * 3);
          X.line(L, D.x + lx, by + 9, D.x + lx + dx, by + 13, (px, py) => put(L, px, py, ki & 1 ? SU.dog[2] : SU.dog[0]));
        });
      }
      // razor-sharp dark lunar cast shadows projected onto the regolith (separates when airborne!)
      for (let y = 0; y <= yG; y++) for (let x = 0; x < n; x++) {
        if (!L.d[y * n + x]) continue;
        const h = yG + 1 - y, yy = yG + 1 + Math.round(h * 0.34), xx = Math.round(x + h * 0.42);
        if (yy >= yHz && yy < n && xx >= 0 && xx < n) d[yy * n + xx] = SP.shade;
      }
      // lunar tow tether
      for (let x = sx + 12; x < dogs[1].x + 3; x++) put(g, x, sy - 8, SP.reg[4]);
      // crisp sunlight rim along top edge of suits/dogs + commit
      for (let y = 1; y < n; y++) for (let x = 0; x < n; x++) {
        const i = y * n + x;
        if (L.d[i] && !L.d[i - n]) L.d[i] = mix(L.d[i], SP.rim, 0.45);
      }
      K.commit(g, L, SP.shade);
      // RCS thruster plumes under sled & dog packs during leap or drag boost!
      if (rcsOn) {
        const jLen = 3 + (Math.floor(t * 16) & 2);
        for (let k = 0; k < jLen; k++) {
          const px = sx + 2 - k, py = sy + 1 + Math.floor(k * 0.5);
          if (px >= 0 && px < n && py >= 0 && py < n) d[py * n + px] = k < 2 ? hx('#ffffff') : SP.rcs;
        }
        for (const D of dogs) {
          const py = yG - 4 - Math.round(boost * 4);
          if (D.x + 5 < n && py >= 0 && py < n) d[py * n + D.x + 5] = SP.rcs;
        }
      }
      // ballistic parabolic lunar regolith dust plumes (no wind, clean arcs!)
      for (let k = 0; k < 20; k++) {
        const per = 1.05, src = k % 5, age = ((t * sp + K.hash(k, 9, 1) * per) % per) / per;
        const ox = src < 2 ? dogs[src].x + 4 : src < 4 ? dogs[src - 2].x + 10 : sx + 2;
        const vx = -(6 + K.hash(k, 4, 2) * 8) * sp, vy = -(5 + K.hash(k, 7, 2) * 5);
        const px = Math.round(ox + vx * age), py = Math.round(yG + vy * age + 9 * age * age);
        if (age > 0.9 || px < 0 || px >= n || py < yHz || py >= n) continue;
        put(g, px, py, age < 0.45 ? SP.reg[5] : SP.reg[3]);
      }
      // tap radio-ping shockwaves + lunar dust burst
      for (const pg of pings) {
        const age = t - pg.t0;
        if (age < 0 || age > 1.3) continue;
        const rad = 1.5 + age * 14, a = 1 - age / 1.3;
        for (let k = 0; k < 20; k++) {
          const th = k / 20 * TAU, rx2 = Math.round(pg.x + Math.cos(th) * rad), ry2 = Math.round(pg.y + Math.sin(th) * rad);
          if (rx2 >= 0 && rx2 < n && ry2 >= 0 && ry2 < n) d[ry2 * n + rx2] = addL(d[ry2 * n + rx2], (k & 1) ? SP.rcs : SP.rim, a * 0.85);
        }
      }
      if (flip) for (let y = 0; y < n; y++) d.subarray(y * n, y * n + n).reverse();
    };
  }

  add({
    name: 'Husky Sled', countTraits: ["Terrain","Musher","Rare Find"], seed: 0, sizes: [50], fps: 12,
    interactive: 'Tap to call the team into a bounding sprint with barks and flying snow; hold and drag up or down to steer across the plain, or forward and back to sprint or brake.',
    recipe: 'A husky team pulling a sled across a snowy plain, alpine peaks, frozen river, or ridge trail under low winter sun, alpenglow, northern lights, or squall skies. Tap to call the team into a bounding sprint with snow spray and barks, or drag to steer across the snow. In homage to the Checkpoint collection from Drop 03.',
    make(R, U, g) {
      const leg = legOf(g, 'Husky Sled', ['Aurora Spirit', 'Grid-Runner Sled', 'Lunar Earthrise']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');
      if (leg) {
        if (leg.id === 0) return makeSledAuroraSpirit(leg, g);
        if (leg.id === 1) return makeSledGridRunner(leg, g);
        return makeSledLunarEarthrise(leg, g);
      }
      const { n, d } = g;
      const skyK = wchoose(R, g, 'Golden Low', [['Golden Low', 24], ['Rose Alpenglow', 22], ['Crisp Noon', 20], ['Northern Lights', 20], ['Whiteout Squall', 14]]);
      const terK = wchoose(R, g, 'Pine Plain', [['Pine Plain', 32], ['Alpine Peaks', 24], ['Frozen River', 22], ['Ridge Trail', 12], ['Log Cabin', 10]]);
      const teamK = wchoose(R, g, 'Greys', [['Greys', 32], ['Mixed Pack', 24], ['Snow Whites', 20], ['Copper Pack', 14], ['Lead Trio', 10]]);
      let parkaK = wchoose(R, g, 'Teal', [['Teal', 34], ['Cobalt', 24], ['Forest', 20], ['Ochre', 14], ['Crimson', 8]]);
      if (parkaK === 'Crimson' && teamK === 'Copper Pack') parkaK = 'Cobalt';
      const cargoK = wchoose(R, g, 'Expedition Pack', [['Expedition Pack', 42], ['Lantern Rig', 24], ['Mail Crates', 20], ['Sleeping Pup', 14]]);
      const flip = g.home ? false : R.bool();
      const rf = rareOf(g, 'Husky Sled', 'Jingle Bell Garland', 'Snowy Owl');
      T(g, 'Sky', skyK); T(g, 'Terrain', terK); T(g, 'Team', teamK); T(g, 'Musher', parkaK); T(g, 'Cargo', cargoK); T(g, 'Rare Find', rf.label);
      const S = HS_SKY[skyK], PK = HS_PARKA[parkaK], ink = mix(S.tree[0], hx('#08081a'), 0.5);
      const yHz = g.home ? 22 : R.int(19, 24), yG0 = g.home ? 42 : R.int(40, 43);
      const sun = S.sun ? { x: g.home ? 30 : R.range(10, 40), y: yHz - (g.home ? 8 : skyK === 'Crisp Noon' ? R.range(10, 14) : R.range(5, 10)), r: skyK === 'Crisp Noon' ? 3.5 : 4.5 } : null;
      const harness = g.home ? hx('#e8a428') : hx(R.pick(['#d03a3a', '#2e64c8', '#e8a428', '#2a9a5a']));
      const load = g.home ? pal(['#2e4a3a', '#46705a']) : R.pick([pal(['#2e4a3a', '#46705a']), pal(['#5a3a28', '#8a5e3c']), pal(['#3a3a5e', '#585c8a'])]);
      // precompute sky + static mountains/sun + base plain gradient (fast d.set(bg)!)
      const bg = new Uint32Array(n * n), B = { n, d: bg };
      grad(B, 0, yHz, S.sky);
      if (sun) {
        K.glow(B, sun.x, sun.y, 16, S.rim, 5, 0.34);
        K.ell(B, sun.x, sun.y, sun.r, sun.r, S.sun);
      }
      const stars = S.night ? Array.from({ length: 14 }, () => ({ x: R.int(1, n - 2), y: R.int(1, Math.max(3, yHz - 4)), ph: R.range(0, TAU) })) : [];
      if (terK === 'Alpine Peaks') {
        const ph = R.range(0, TAU);
        for (let x = 0; x < n; x++) {
          const p1 = Math.abs(Math.sin(x * 0.08 + ph)) * 9 + Math.abs(Math.sin(x * 0.19 + 1.2)) * 4;
          const top = Math.max(2, Math.round(yHz - 3 - p1));
          const lit = Math.cos(x * 0.08 + ph) < 0;
          for (let y = top; y < yHz; y++) {
            const cap = y - top < 3;
            bg[y * n + x] = cap ? (lit ? S.plain[0] : S.plain[2]) : (lit ? mix(S.tree[3], S.rim, 0.25) : S.tree[2]);
          }
        }
      } else if (terK === 'Pine Plain' && !g.home && R.bool(0.45)) {
        const ph = R.range(0, TAU), amp = R.range(3, 6), haze = mix(S.sky[S.sky.length - 3], S.tree[3], 0.35);
        for (let x = 0; x < n; x++) { const top = Math.round(yHz - 2 - amp * (0.6 + 0.4 * Math.sin(x * 0.09 + ph))); for (let y = Math.max(0, top); y < yHz; y++) bg[y * n + x] = y === top ? mix(haze, S.rim, 0.4) : haze; }
      }
      // precompute snow plain gradient into bg
      for (let y = yHz; y < n; y++) {
        const u = (y - yHz) / (n - yHz), v = Math.pow(u, 0.8) * 5.4, k = Math.floor(v), fr = v - k;
        for (let x = 0; x < n; x++) bg[y * n + x] = S.plain[clamp(fr > 0.6 && (fr - 0.6) / 0.4 > X.dith4(x, y) ? k + 1 : k, 0, 5)];
      }
      const W = n + 20;
      const trees = (cnt, hMin, hMax) => Array.from({ length: cnt }, (_, k) => ({ x: k * W / cnt + R.range(-2, 2), h: R.int(hMin, hMax) }));
      const farT = trees(14, 3, 7), nearT = trees(7, 6, 12);
      function pine(x0, base, h, col, rimC) {
        for (let r = 0; r < h; r++) {
          const hw = Math.floor(r * 0.42 + (r % 3 === 2 ? 0.9 : 0)), y = base - h + r;
          if (y < 0 || y >= n) continue;
          for (let x = x0 - hw; x <= x0 + hw; x++) if (x >= 0 && x < n) d[y * n + x] = r === 0 || (x === x0 - hw && r % 3 === 2) ? rimC : col;
        }
      }
      const x0 = teamK === 'Lead Trio' ? 2 : 4, sledLen = 10;
      const coats = HS_TEAM[teamK];
      const dogs = [];
      if (teamK === 'Lead Trio') {
        for (let p = 0; p < 3; p++) dogs.push({ x: x0 + sledLen + 2 + p * 11, dy: p === 1 ? -2 : 0, coat: HS_COAT[coats[p]], ph: R.int(0, 3), tongue: R.bool(0.85), hopT: -99 });
      } else {
        for (let p = 0; p < 2; p++) dogs.push({ x: x0 + sledLen + 3 + p * 17, dy: 0, coat: HS_COAT[coats[p]], ph: R.int(0, 3), tongue: g.home || R.bool(0.85), hopT: -99 });
      }
      const squallFlakes = S.squall ? makeFlakes(R, n, 34, -5.5) : [];
      const L = K.layer(n);
      const riverC = pal(['#2c5888', '#4c84b8', '#8ec2e8']);
      const cabinX0 = R.range(10, 60);
      const aurPh = R.range(0, TAU);
      const bursts = [];
      let boostT = -99, barkT = -99, evt = 1, steerOff = 0;
      function dog(Lr, D, yG, f, t, legs) {
        const { x, coat } = D, gather = f === 1 || f === 3;
        const hop = t - D.hopT < 0.55 ? -Math.round(Math.sin((t - D.hopT) / 0.55 * Math.PI) * 3) : 0;
        const by = yG - 14 + D.dy + (gather ? -1 : 0) + hop;
        const c = coat;
        if (legs) {
          const sp = f === 0 ? 1 : f === 2 ? -1 : 0, len = gather ? 4 : 5;
          [[3, true, 0], [5, true, 1], [9, false, 0], [10, false, 1]].forEach(([lx, back, k]) => {
            const dx = sp === 0 ? (back ? 1 : -1) * (k ? 1 : 0) : (back ? -sp * 3 : sp * 3) + (k ? 0 : sp);
            X.line(g, x + lx, by + 9, x + lx + dx, by + 9 + len, (px, py) => put(g, px, py, py === by + 9 + len ? ink : k ? c.wd : mix(c.wd, c.dark, 0.5)));
          });
          return;
        }
        K.blit(Lr, HS_DOG, x, by, { b: c.back, w: c.white, g: c.wd, d: c.dark, e: ink, n: ink });
        if (f === 2) { put(Lr, x + 1, by, 0); put(Lr, x + 3, by, c.back); put(Lr, x, by + 2, 0); }
        if (D.tongue) { put(Lr, x + 12, by + 6, hx('#e8607a')); if ((Math.floor(t * 6) + D.ph) & 1) put(Lr, x + 12, by + 7, hx('#c84862')); }
        for (let k = 3; k < 8; k++) put(Lr, x + 8, by + k, harness);
        if (teamK === 'Mixed Pack' && D === dogs[dogs.length - 1]) { put(Lr, x + 9, by + 5, hx('#d83a3a')); put(Lr, x + 10, by + 6, hx('#d83a3a')); }
      }
      function rim(Lr) {
        for (let y = 1; y < n; y++) for (let x = 0; x < n; x++) { const i = y * n + x; if (Lr.d[i] && !Lr.d[i - n]) Lr.d[i] = mix(Lr.d[i], S.rim, 0.38); }
      }
      function shadow(Lr, yG) {
        for (let y = 0; y <= yG; y++) for (let x = 0; x < n; x++) {
          if (!Lr.d[y * n + x]) continue;
          const h = yG + 1 - y, yy = yG + 1 + Math.round(h * 0.4), xx = Math.round(x + h * 0.35);
          if (yy < n && xx < n) d[yy * n + xx] = S.shade;
        }
      }
      return (t) => {
        for (const tp of g.input.taps()) {
          const px = (flip ? 1 - tp.x : tp.x) * n, py = tp.y * n, id = evt++;
          boostT = t; barkT = t;
          // make tapped dog (or lead dog) leap!
          let best = dogs[dogs.length - 1], bd = 1e9;
          for (const D of dogs) { const dd = Math.hypot(D.x + 6 - px, yG0 - 9 - py); if (dd < bd) { bd = dd; best = D; } }
          best.hopT = t;
          for (let k = 0; k < 8; k++) {
            const ang = K.hash(id, k, 1) * TAU, spd = 6 + K.hash(id, k, 2) * 10;
            bursts.push({ x: px, y: py, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 4, t0: t });
          }
          if (bursts.length > 24) bursts.splice(0, bursts.length - 24);
        }
        const drag = g.input.down && g.input.inside;
        const dpx = (flip ? 1 - g.input.x : g.input.x) * n, dpy = g.input.y * n;
        const targetSteer = drag ? clamp(dpy - yG0, -5, 4) : 0;
        steerOff += (targetSteer - steerOff) * 0.35;
        const yG = Math.round(yG0 + steerOff);
        const braking = drag && dpx < x0 + 6;
        const dragBoost = drag && dpx > x0 + 18 ? 0.45 : braking ? -0.45 : 0;
        const since = t - boostT, boost = clamp(1 - since / 3.2, 0, 1), sp = clamp(1 + 0.65 * boost + dragBoost, 0.55, 2.0);
        const extra = boostT > -50 ? 12 * 0.65 * (Math.min(since, 3.2) - Math.min(since, 3.2) ** 2 / 6.4) : 0, dist = 12 * t + extra;
        d.set(bg);
        // northern lights sky aurora + twinkling stars
        if (S.night) {
          for (const st of stars) if (Math.sin(t * 2 + st.ph) > -0.2) put(g, st.x, st.y, hx('#dceeff'));
          for (let x = 0; x < n; x++) {
            const wy = Math.round(5 + Math.sin(x * 0.14 + t * 0.9 + aurPh) * 3);
            for (let dy = 0; dy < 7; dy++) {
              const y = wy + dy;
              if (y >= 0 && y < yHz) d[y * n + x] = addL(d[y * n + x], dy < 3 ? hx('#7e5cc8') : hx('#38c8b4'), (1 - Math.abs(dy - 3.5) / 4) * 0.45);
            }
          }
        }
        // parallax forests
        for (const tr of farT) pine(Math.round(((tr.x - dist * 0.04) % W + W) % W) - 10, yHz, tr.h, S.tree[2], S.tree[3]);
        for (const tr of nearT) pine(Math.round(((tr.x - dist * 0.1) % W + W) % W) - 10, yHz, tr.h, S.tree[1], mix(S.tree[2], S.rim, 0.35));
        // scrolling log cabin outpost
        if (terK === 'Log Cabin') {
          const cx2 = Math.round(((cabinX0 - dist * 0.14) % (n + 26) + (n + 26)) % (n + 26)) - 12;
          rect(g, cx2, yHz - 5, 9, 5, hx('#4e2e20'));
          for (let r = 0; r < 3; r++) rect(g, cx2 - 1 + r, yHz - 6 - r, 11 - r * 2, 1, S.plain[0]);
          rect(g, cx2 + 3, yHz - 3, 2, 2, hx('#ffd268'));
          put(g, cx2 + 7, yHz - 8, S.plain[1]); put(g, cx2 + 6, yHz - 10, S.plain[2]);
        }
        // frozen river ribbon winding across the snow plain
        if (terK === 'Frozen River') {
          for (let y = yHz + 2; y < yHz + 10; y++) {
            const u = (y - yHz - 2) / 8;
            for (let x = 0; x < n; x++) {
              const w = Math.sin((x + dist * (0.25 + u * 0.4)) * 0.09) * 2.2;
              if (Math.abs(y - (yHz + 5.5 + w)) < 1.9 + u * 1.1) {
                const gl = ((x + Math.floor(dist * 0.5)) % 11) < 2;
                d[y * n + x] = gl ? S.rim : riverC[u < 0.35 ? 2 : u < 0.7 ? 1 : 0];
              }
            }
          }
        }
        // streaming snow ruts
        for (let y = yHz + 4; y < n; y++) {
          if ((y * 5) % 3 !== 0) continue;
          const u = (y - yHz) / (n - yHz), vel = 0.3 + u * 1.2, per = 17 + (y * 11) % 13, ln = Math.round(2 + u * 4);
          for (let x = 0; x < n; x++) { const q = ((x + dist * vel + y * 29) % per + per) % per; if (q < ln) d[y * n + x] = mix(d[y * n + x], S.shade, 0.3); }
        }
        // sled runner tracks curving behind the sled
        for (let x = 0; x < x0 + 2; x++) {
          const ty = clamp(yG - Math.round(steerOff * (1 - x / (x0 + 2)) * 0.5), yHz + 3, n - 4);
          put(g, x, ty + 1, mix(d[(ty + 1) * n + x], S.shade, 0.6));
          put(g, x, ty + 3, mix(d[(ty + 3) * n + x], S.shade, 0.4));
        }
        // night headlamp cone forward from sled bow
        if (S.night) {
          for (let dx = 1; dx < 28; dx++) {
            const bx = x0 + sledLen + dx, spread = Math.round(1 + dx * 0.22);
            if (bx >= n) break;
            for (let dy = -spread; dy <= spread; dy++) {
              const by = yG - 4 + dy;
              if (by >= yHz && by < n) d[by * n + bx] = addL(d[by * n + bx], hx('#ffe298'), (1 - dx / 30) * 0.24);
            }
          }
        }
        L.d.fill(0);
        const bob = Math.floor(t * 5 * sp) & 1, sx = x0, sy = yG, wood = hx('#6a4a36'), dark = hx('#3a2a28');
        rect(L, sx, sy, sledLen, 1, dark); put(L, sx + sledLen, sy - 1, dark); put(L, sx + sledLen + 1, sy - 2, dark); put(L, sx + sledLen + 1, sy - 3, dark);
        for (let k = 0; k < 2; k++) rect(L, sx + 7 + k * 2, sy - 3, 1, 3, wood);
        rect(L, sx + 6, sy - 3, sledLen - 5, 1, hx('#8a6444'));
        // cargo variants
        if (cargoK === 'Mail Crates') {
          rect(L, sx + 6, sy - 8, 5, 5, hx('#8a603c')); rect(L, sx + 6, sy - 8, 5, 1, hx('#b68858')); rect(L, sx + 8, sy - 8, 1, 5, dark);
          rect(L, sx + 10, sy - 13, 1, 6, dark);
          const fw = Math.floor(t * 8 * sp) & 1;
          rect(L, sx + 7, sy - 13 + fw, 3, 2, hx('#d84238'));
        } else if (cargoK === 'Sleeping Pup') {
          rect(L, sx + 6, sy - 7, 5, 4, load[0]); rect(L, sx + 6, sy - 7, 5, 1, load[1]);
          K.blit(L, HS_PUP, sx + 7, sy - 11 + bob, { d: hx('#3a3e54'), b: hx('#666e8a'), w: hx('#dce2f4'), e: ink });
        } else {
          rect(L, sx + 6, sy - 8, 5, 5, load[0]); rect(L, sx + 6, sy - 8, 5, 1, load[1]); rect(L, sx + 8, sy - 8, 1, 5, hx('#c8b48a'));
        }
        rect(L, sx + 6, sy - 10, 1, 9, wood); rect(L, sx + 6, sy - 10, 2, 1, wood);
        if (cargoK === 'Lantern Rig') {
          const lsw = Math.floor(t * 6) & 1;
          put(L, sx + 7 + lsw, sy - 9, hx('#d09638')); put(L, sx + 7 + lsw, sy - 8, hx('#fff0a8'));
        }
        K.blit(L, HS_MUSHER, sx - 2, sy - 17 + bob, { p: PK[1], P: PK[0], c: PK[2], f: hx('#dcc8a8'), s: hx('#b07a60'), e: hx('#2a1418'), k: hx('#3a2a2a'), l: hx('#2a2a3e'), b: hx('#1e1a24') });
        // fluttering scarf (streams straight back when sprinting!)
        const fl = Math.floor(t * 8 * sp) & 1;
        put(L, sx - 2, sy - 11 + bob + fl, PK[2]); put(L, sx - 1, sy - 11 + bob, PK[2]);
        if (boost > 0.2 || dragBoost > 0.1) put(L, sx - 3, sy - 11 + bob + (1 - fl), PK[2]);
        const fr = D => (Math.floor(t * 10 * sp) + D.ph) & 3;
        for (let k = dogs.length - 1; k >= 0; k--) dog(L, dogs[k], yG, fr(dogs[k]), t, false);
        shadow(L, yG);
        for (const D of dogs) dog(L, D, yG, fr(D), t, true);
        const gy = yG - 8;
        for (let x = sx + sledLen + 1; x < dogs[dogs.length - 1].x + 3; x++) put(g, x, gy, dark);
        rim(L); K.commit(g, L, ink);
        // lantern glow halo
        if (cargoK === 'Lantern Rig') K.glow(g, sx + 7, sy - 8, 7, hx('#ffb84d'), 3, 0.32);
        // frosty breath puffs & bark arc from lead dog on tap
        const lead = dogs[dogs.length - 1];
        { const bu = (t * 1.4) % 1;
          if (bu < 0.7) { const bx = Math.round(lead.x + 14 - bu * 5), by = Math.round(yG - 10 - bu * 3); if (bx < n && by >= 0) put(g, bx, by, mix(d[by * n + bx], S.plain[0], 0.7 * (1 - bu))); } }
        if (t - barkT < 0.7) {
          const bx = lead.x + 13, by = yG - 16;
          put(g, bx, by, S.rim); put(g, bx + 2, by - 1, S.plain[0]); put(g, bx + 2, by + 1, S.plain[0]);
        }
        // snow spray kicked up by paws and runners (extra rooster-tails when boosting/braking!)
        const sprayN = boost > 0.15 || drag ? 38 : 26;
        for (let k = 0; k < sprayN; k++) {
          const per = 0.75, src = k % (dogs.length * 2 + 2), age = ((t * sp + K.hash(k, 3, 1) * per) % per) / per;
          const D = src < dogs.length * 2 ? dogs[src % dogs.length] : null;
          const ox = D ? D.x + (src >= dogs.length ? 4 : 10) : sx + (src === dogs.length * 2 ? 0 : 10), oy = yG;
          const vx = -(7 + K.hash(k, 5, 2) * 10) * sp, vy = -(3 + K.hash(k, 7, 2) * (braking ? 8 : 5));
          const px = Math.round(ox + vx * age), py = Math.round(oy + vy * age + 8 * age * age);
          if (age > 0.85 || px < 0 || px >= n || py < 0 || py >= n) continue;
          const col = age < 0.45 ? S.plain[0] : S.plain[1];
          put(g, px, py, col); if (k % 3 === 0) { put(g, px + 1, py, col); put(g, px, py + 1, S.plain[2]); }
        }
        // foreground snow mounds zipping past on Ridge Trail
        if (terK === 'Ridge Trail') {
          for (let k = 0; k < 3; k++) {
            const mx2 = Math.round(((k * 24 - dist * 1.45) % (n + 24) + (n + 24)) % (n + 24)) - 10;
            K.ell(g, mx2, n + 1, 7, 4.5, (x, y, nx, ny) => ny < -0.5 ? S.plain[1] : S.shade);
          }
        }
        // blowing squall snow + trail stakes
        if (S.squall) {
          const fx2 = Math.round(((20 - dist * 0.9) % (n + 20) + (n + 20)) % (n + 20)) - 6;
          rect(g, fx2, yHz + 2, 1, 7, hx('#4a2824')); rect(g, fx2 - 2, yHz + 2, 2, 2, hx('#e86a2c'));
          for (const f of squallFlakes) {
            const [fx3, fy3] = flakeAt(f, t, n);
            if (fx3 >= 0 && fx3 < n && fy3 >= 0 && fy3 < n) { put(g, fx3, fy3, S.plain[0]); if (f.big && fx3 > 0) put(g, fx3 - 1, fy3, S.plain[1]); }
          }
        }
        // tap bursts
        for (const b of bursts) {
          const age = t - b.t0;
          if (age < 0 || age > 1.0) continue;
          const px = Math.round(b.x + b.vx * age), py = Math.round(b.y + b.vy * age + 10 * age * age);
          if (px >= 0 && px < n && py >= 0 && py < n) put(g, px, py, age < 0.4 ? S.rim : S.plain[0]);
        }
        // Rare Find overlays
        if (rf.tier === 1) {
          // Rare · Jingle Bell Garland: festive crimson & gleaming brass bells strung along the trace line & sled bow, sparkling in motion!
          const gHi = hx('#fff6b0'), gMid = hx('#f4be34'), rRib = hx('#dc3038');
          const xEnd = dogs[dogs.length - 1].x + 2;
          for (let bx1 = sx + 7; bx1 <= xEnd; bx1 += 5) {
            const jg = ((Math.floor(t * 10 * sp + bx1) & 1) ? -1 : 0);
            const by1 = (bx1 < sx + sledLen + 1 ? sy - 4 : gy) + jg;
            put(g, bx1, by1 - 1, rRib);
            put(g, bx1, by1, gMid); put(g, bx1 + 1, by1, gHi);
            if (((Math.floor(t * 6) + bx1) % 5) === 0) put(g, bx1, by1 - 2, 0xffffffff);
          }
        } else if (rf.tier === 2) {
          // Secret · Snowy Owl: majestic white-and-slate snowy owl gliding along above the racing husky team!
          const ox1 = clamp(Math.round(n * 0.52 + Math.sin(t * 0.85) * 11), 6, n - 7);
          const oy1 = clamp(Math.round(Math.min(yHz - 6, 8) + Math.sin(t * 2.4) * 2.2), 4, Math.max(5, yHz - 5));
          const ph = Math.floor(t * 5) % 3;
          const oW = 0xffffffff, oL = hx('#dce6f2'), oS = hx('#6a7890'), oE = hx('#ffd040');
          // gliding snowy owl body & barred tail
          rect(g, ox1 - 2, oy1, 5, 2, oW);
          put(g, ox1 - 3, oy1 + 1, oS); put(g, ox1 - 1, oy1 + 1, oL);
          put(g, ox1 + 2, oy1, oE); put(g, ox1 + 3, oy1 + 1, ink); // golden eye & beak
          // wide sweeping silent wingbeats
          if (ph === 0) {
            for (let q = 1; q <= 4; q++) { put(g, ox1 - q, oy1 - q, q === 4 ? oS : oW); put(g, ox1 + 1 - (q >> 1), oy1 - q, oL); }
          } else if (ph === 1) {
            for (let q = -4; q <= 2; q++) put(g, ox1 + q, oy1 - 1, Math.abs(q) === 4 ? oS : oW);
          } else {
            for (let q = 1; q <= 3; q++) { put(g, ox1 - q, oy1 + q, q === 3 ? oS : oW); put(g, ox1, oy1 + q, oL); }
          }
        }
        if (flip) for (let y = 0; y < n; y++) d.subarray(y * n, y * n + n).reverse();
      };
    },
  });
})();

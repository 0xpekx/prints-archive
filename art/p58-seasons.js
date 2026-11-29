// Daily issue: from collections-replacements/lab/public/js/p58-seasons.js (server/tools/import-daily-issue.mjs), its counted pieces only
// Lab family · Seasons: the turning year as chunky pixel art, one season's small scene each, seen close. Each piece has
// one light (candlelight in a pumpkin, a low autumn sun, a lit window at dusk) and everything in it is lit by that.
(function () {
  'use strict';
  const Math = window.Math;
  const P = window.Proto, U = P.U, X = U.X, K = U.K4;
  const add = def => P.addPixel(Object.assign({ set: 4, fam: 'Turn of the Year' }, def));
  const T = (g, k, v) => (g.trait ? g.trait(k, v) : v);
  const { mixPk: mix, shade, put, line, rect, disc, poly } = X;
  const hx = K.hx, TAU = Math.PI * 2, WHITE = 0xffffffff;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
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
  const wchoose = (R, g, home, opts) => { const v = wpick(R, opts); return g.home ? home : v; };

  // a vertical gradient through a ramp, dithered only between neighbouring steps
  function grad(L, y0, y1, ramp) {
    const { n, d } = L, k = ramp.length - 1;
    for (let y = Math.max(0, y0); y < Math.min(n, y1); y++) {
      const v = (y - y0 + 0.5) / Math.max(1, y1 - y0) * (k + 1) - 0.5, b = Math.floor(v), f = v - b;
      for (let x = 0; x < n; x++) d[y * n + x] = ramp[clamp(f > 0.7 && (f - 0.7) / 0.3 > X.dith4(x, y) ? b + 1 : b, 0, k)];
    }
  }
  // lay a sparse layer (0 = see-through) over the picture
  function over(g, L) { const { d } = g, s = L.d; for (let i = 0; i < s.length; i++) if (s[i]) d[i] = s[i]; }
  // lay a sparse layer shifted by (ox, oy)
  function overShift(g, L, ox, oy) {
    const { n, d } = g, s = L.d;
    for (let y = 0; y < n; y++) {
      const sy = y - oy; if (sy < 0 || sy >= n) continue;
      const dr = y * n, sr = sy * n;
      for (let x = 0; x < n; x++) {
        const sx = x - ox; if (sx < 0 || sx >= n) continue;
        const c = s[sr + sx]; if (c) d[dr + x] = c;
      }
    }
  }
  // a warm rim on the cells of a layer whose neighbour toward the light (dx, dy) is empty
  function rim(L, dx, dy, f) {
    const { n, d } = L, out = [];
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const i = y * n + x; if (!d[i]) continue;
      const xx = x + dx, yy = y + dy;
      if (xx < 0 || yy < 0 || xx >= n || yy >= n || !d[yy * n + xx]) out.push(i);
    }
    for (const i of out) d[i] = f(d[i], i);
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
  function shine(g, H, col, a) { const { d } = g, { idx, w } = H; for (let k = 0; k < idx.length; k++) d[idx[k]] = mix(d[idx[k]], col, w[k] * a); }

  // ================================================================ PUMPKIN PATCH
  const PP_SKIES = {
    Dusk: { sky: pal(['#1c1838', '#2a1f4c', '#44295e', '#6c3564', '#a04a66', '#d26e5c', '#eea060']), amb: hx('#2a1f44'), key: hx('#f09a5a'), lit: 0.75, moon: hx('#ecd49a'), stars: 4 },
    Twilight: { sky: pal(['#0e1634', '#16224a', '#22305e', '#343e72', '#544c80', '#80607e', '#ac7880']), amb: hx('#1a2244'), key: hx('#c88a8a'), lit: 0.55, moon: hx('#ddd6ba'), stars: 9 },
    Midnight: { sky: pal(['#080a1e', '#0e1230', '#141a40', '#1c234e', '#262c5a', '#323666']), amb: hx('#121838'), key: hx('#9aa4d0'), lit: 0.42, moon: hx('#dce2d6'), stars: 16 },
    'Harvest Moon': { sky: pal(['#161028', '#281838', '#462244', '#723048', '#a64a46', '#d67448', '#f2a85a']), amb: hx('#2a1834'), key: hx('#ffae58'), lit: 0.8, moon: hx('#ffba66'), stars: 5, bigMoon: true },
    Stormy: { sky: pal(['#121324', '#1c1f36', '#282c48', '#383a58', '#4d4c68', '#685e76']), amb: hx('#1c1e34'), key: hx('#b8b0d8'), lit: 0.48, moon: hx('#c8ccd8'), stars: 2, storm: true },
  };
  const PUMPKINS = {
    Orange: ['#6a2a20', '#a8401e', '#e2701e', '#f8a038', '#ffd078'],
    Deep: ['#4e1c24', '#8e2e22', '#c44c1e', '#e47a2c', '#f6aa5c'],
    Ghost: ['#504660', '#7e7288', '#aca2a6', '#d8ccbe', '#f6eedc'],
    Tan: ['#5a3a2a', '#9a6a3a', '#cc9a52', '#e8c070', '#f8e0a0'],
    Green: ['#1e2e2a', '#34503a', '#527040', '#78904a', '#a8b468'],
  };
  const FLAME = pal(['#a8381a', '#e2702a', '#ffad42', '#ffdc84', '#fff6d2']);
  const STEM = pal(['#2a2a1e', '#4a4628', '#6e6a3a', '#9a8c52']);
  const VINE = pal(['#18241e', '#26382a', '#3a5034', '#587040']);
  const FALL = pal(['#9a3a1c', '#c85a20', '#e09030', '#b82e22', '#d8b040']);

  const EYES = {
    Tri: (u, v) => v >= -1 && v <= 0.85 && Math.abs(u) <= (v + 1.15) / 1.9,
    Round: (u, v) => u * u + v * v <= 1.05,
    Moon: (u, v) => v <= 0.25 && u * u + v * v <= 1.1,
    Diamond: (u, v) => Math.abs(u) * 0.9 + Math.abs(v) <= 1.05,
  };
  const MOUTHS = {
    Grin: (u, v) => { const c = 0.35 - 0.75 * u * u, th = 0.62 * (1 - u * u) + 0.22; if (Math.abs(u) > 1 || Math.abs(v - c) > th) return false; return !((Math.abs(Math.abs(u) - 0.34) < 0.13 && v < c - th * 0.05) || (Math.abs(u) < 0.12 && v > c + th * 0.25)); },
    Zigzag: (u, v) => { if (Math.abs(u) > 1) return false; const w = Math.abs(((u * 2.5 + 10) % 1) - 0.5) * 2, c = 0.25 - 0.45 * u * u + (w - 0.5) * 0.7; return Math.abs(v - c) <= 0.42; },
    Oh: (u, v) => (u * 2.2) ** 2 + (v * 0.95) ** 2 <= 1,
    Toothy: (u, v) => { const c = 0.2 - 0.5 * u * u; if (Math.abs(u) > 0.95 || Math.abs(v - c) > 0.6) return false; return !(Math.abs(((u * 2 + 10.25) % 1) - 0.5) < 0.17 && (v - c < -0.15 || v - c > 0.25)); },
  };
  const PP_LEAFS = [['a.a', 'aaa', '.b.'], ['.aa', 'ba.', '.aa'], ['.b.', 'aaa', 'a.a'], ['aa.', '.ab', 'aa.'], ['aab']].map(K.spr);
  const PP_SMALL = [['aa', 'ab'], ['ab'], ['ba', 'aa'], ['a', 'a']].map(K.spr);
  const BAT_SPR = [['a...a', '.aaa.', '..a..'], ['.....', 'aaaaa', '.a.a.']].map(K.spr);
  const CAT_SPR = K.spr(['.a.a.', '.aaa.', '..a..', '.aaa.', 'aaaaa', 'aaaa.']);
  const OWL_SPR = K.spr(['a...a', '.aaa.', 'a.a.a', '.aaa.', '.aaa.', '..a..']);

  // Helper: carve face holes on a pumpkin object
  function carveFace(p, n, s, R, forceClassic) {
    const small = p.ry < 7 * s;
    const ek = forceClassic ? 'Tri' : R.pick(small ? ['Tri', 'Round', 'Tri'] : Object.keys(EYES));
    const mk = forceClassic ? 'Grin' : R.pick(small ? ['Grin', 'Oh', 'Grin'] : Object.keys(MOUTHS));
    const eye = EYES[ek], mouth = MOUTHS[mk];
    const nose = R.bool(small ? 0.35 : 0.65), off = R.range(-0.08, 0.08) * (p.sh > 1.1 ? 1 : 0.5);
    const es = R.range(0.25, 0.3) * (small ? 1.15 : 1), ew = R.range(0.36, 0.42);
    const hole = (fx, fy) => {
      fx -= off;
      for (const q of [-1, 1]) if (eye((fx - q * ew) / es * q, (fy + 0.2) / es)) return true;
      if (nose && Math.abs(fx) <= (fy + 0.04) * 0.9 && fy <= 0.15 && fy >= -0.04) return true;
      return mouth(fx / 0.68, (fy - 0.4) / 0.3);
    };
    const cells = new Set();
    for (let y = Math.floor(p.cy - p.ry); y <= p.cy + p.ry; y++) for (let x = Math.floor(p.cx - p.rx); x <= p.cx + p.rx; x++) {
      if (x < 0 || y < 0 || x >= n || y >= n) continue;
      const ex = (x + 0.5 - p.cx) / p.rx, ey = (y + 0.5 - p.cy) / p.ry;
      if (ex * ex + ey * ey > 0.78) continue;
      if (hole((x + 0.5 - p.cx) / p.ry, (y + 0.5 - p.cy) / p.ry)) cells.add(y * n + x);
    }
    p.holes = [...cells].map(i => { const x = i % n, y = (i / n) | 0; return { i, flesh: !cells.has(i + n) && cells.has(i - n), dd: Math.hypot(x + 0.5 - p.cx, (y + 0.5 - p.cy - p.ry * 0.45) * 1.3) / p.ry }; });
    p.lit = true; p.ph = R.range(0, TAU); p.at = -9;
    p.glow = halo(n, p.cx, p.cy + p.ry * 0.3, p.ry * 2.2, 4, 0.8);
  }

  // ---- Legendary Pumpkin Patch renderer (3 distinct worlds)
  function makePumpkinLeg(leg, g) {
    const R = leg.R, { n, d } = g, s = n / 50, seed = R.int(1, 999);
    let actN = 0; const h01 = () => K.hash(actN++, 53, seed);
    const sparks = [], puffs = [], stars = [];

    if (leg.id === 0) {
      // -------- 1. LIGHTCYCLE PATCH: Tron-like pitch-dark cyber void, cyan/amber perspective grid & neon-armored pumpkins
      const circK = wpick(R, [['Cyan & Amber', 40], ['Solar Magenta', 32], ['Plasma Cobalt', 28]]);
      const horK = wpick(R, [['Synth Disc', 38], ['Data Spires', 34], ['Lightcycle Gate', 28]]);
      const formK = wpick(R, [['Apex Lantern', 55], ['Twin Cycles', 45]]);
      T(g, 'Circuit', circK); T(g, 'Horizon', horK); T(g, 'Formation', formK);
      const LP = {
        'Cyan & Amber': {
          sky: pal(['#050816', '#080e26', '#0d1638', '#14224e', '#1e3264']),
          grid: pal(['#0b2a46', '#166894', '#2cc4e8', '#90f6ff']),
          hull: pal(['#090e22', '#131d3b', '#1e2e58', '#30467e']),
          neon: pal(['#c43e14', '#ff7e1c', '#ffc63a', '#fff6c0']),
          sec: pal(['#1882b4', '#40e2ff', '#d0ffff']),
          ink: hx('#050714'),
        },
        'Solar Magenta': {
          sky: pal(['#090518', '#140b2c', '#221244', '#361a5e', '#4e2478']),
          grid: pal(['#38124e', '#8624a2', '#e448dc', '#ffb6fa']),
          hull: pal(['#100a22', '#1f143e', '#322260', '#4d3588']),
          neon: pal(['#1684a8', '#36daf4', '#98f8ff', '#ecffff']),
          sec: pal(['#d03488', '#ff6ac6', '#ffd2f2']),
          ink: hx('#070414'),
        },
        'Plasma Cobalt': {
          sky: pal(['#050a1c', '#091434', '#102252', '#1a3472', '#264892']),
          grid: pal(['#142a62', '#2b5cc0', '#589eff', '#bedeff']),
          hull: pal(['#0a1026', '#142044', '#223568', '#385292']),
          neon: pal(['#d23226', '#ff642c', '#ffba44', '#fff6c8']),
          sec: pal(['#2c78ec', '#6cb8ff', '#daf0ff']),
          ink: hx('#040816'),
        },
      }[circK];
      const bg = K.layer(n), H = Math.round(n * 0.48), cx0 = n * 0.5;
      grad(bg, 0, H, LP.sky);
      // crisp cyber-void star nodes
      for (let k = 0; k < 20; k++) {
        const sx = Math.floor(R() * n), sy = Math.floor(R() * (H - 4));
        put(bg, sx, sy, k % 3 === 0 ? LP.sec[2] : LP.grid[2]);
      }
      // distinct Horizon architecture
      if (horK === 'Synth Disc') {
        const dy0 = H - 4 * s, dr = 12.5 * s;
        shine(bg, halo(n, cx0, dy0, dr * 1.6, 4), LP.neon[1], 0.26);
        for (let y = Math.max(0, Math.floor(dy0 - dr)); y < H; y++) {
          for (let x = Math.max(0, Math.floor(cx0 - dr)); x <= Math.min(n - 1, Math.ceil(cx0 + dr)); x++) {
            const rr = Math.hypot(x + 0.5 - cx0, y + 0.5 - dy0);
            if (rr > dr) continue;
            if (y > dy0 + 1 && ((y - Math.floor(dy0)) % 3 === 0)) continue;
            const v = clamp((H - y) / (dr * 1.4), 0, 0.999);
            bg.d[y * n + x] = rr > dr - 1.1 ? LP.neon[3] : LP.neon[Math.floor(v * 3.8)];
          }
        }
      } else if (horK === 'Data Spires') {
        const towers = [[4, 7, 16], [12, 6, 10], [20, 8, 18], [30, 7, 13], [38, 8, 17], [46, 5, 11]];
        for (let ti = 0; ti < towers.length; ti++) {
          const [tx0, tw, th] = towers[ti], x0 = Math.round(tx0 * s - tw * s * 0.5), h0 = Math.round(th * s);
          rect(bg, x0, H - h0, Math.round(tw * s), h0, LP.hull[0]);
          rect(bg, x0, H - h0, 1, h0, ti & 1 ? LP.sec[1] : LP.grid[2]);
          rect(bg, x0 + Math.round(tw * s) - 1, H - h0, 1, h0, LP.grid[1]);
          rect(bg, x0, H - h0, Math.round(tw * s), 1, ti & 1 ? LP.neon[2] : LP.sec[2]);
          for (let wy = H - h0 + 3; wy < H - 2; wy += 3) {
            if (((wy + ti * 3) & 3) !== 0) put(bg, x0 + 2, wy, ti & 1 ? LP.neon[2] : LP.sec[2]);
            if (tw >= 7 && ((wy + ti) & 1)) put(bg, x0 + 4, wy, LP.grid[2]);
          }
        }
      } else {
        // Lightcycle Gate: monumental trapezoidal cyber portal framing the horizon
        shine(bg, halo(n, cx0, H - 9 * s, 19 * s, 4), LP.sec[0], 0.24);
        for (let ring = 0; ring < 2; ring++) {
          const wTop = (11 + ring * 5) * s, wBot = (19 + ring * 5) * s, yTop = Math.round(H - (16 + ring * 4) * s);
          const col = ring === 0 ? LP.sec[2] : LP.grid[2];
          line(bg, cx0 - wBot, H, cx0 - wTop, yTop, col);
          line(bg, cx0 + wBot, H, cx0 + wTop, yTop, col);
          line(bg, cx0 - wTop, yTop, cx0 + wTop, yTop, ring === 0 ? LP.neon[3] : col);
        }
        // recessed cyber horizon chevrons inside gate (leaving clean headroom above hero stem!)
        for (let q = 1; q <= 3; q++) {
          const cy = Math.round(H - 15 * s + q * 3.5 * s), hw = (4 + q * 2.5) * s;
          line(bg, cx0 - hw, cy, cx0 + hw, cy, LP.grid[1]);
        }
      }
      // perspective Lightcycle Grid floor (precomputed + horizontal scanline table)
      const gridYs = [];
      let prevBand = -1;
      for (let y = H; y < n; y++) {
        const z = (y - H) / Math.max(1, n - H);
        const band = Math.floor(5.2 / (z + 0.18));
        const isHLine = y === H || band !== prevBand;
        prevBand = band;
        if (isHLine && y > H) gridYs.push(y);
        for (let x = 0; x < n; x++) {
          const u = ((x + 0.5 - cx0) / (z + 0.18)) * 0.22;
          const frac = Math.abs(u - Math.round(u));
          const isVLine = frac < 0.05 + z * 0.028;
          if (y === H) {
            bg.d[y * n + x] = Math.abs(x - cx0) < n * 0.35 ? LP.grid[3] : LP.grid[2];
          } else if (isHLine || isVLine) {
            const bi = isHLine && isVLine ? 3 : z > 0.52 ? 2 : 1;
            bg.d[y * n + x] = LP.grid[bi];
          } else {
            bg.d[y * n + x] = z < 0.16 ? LP.grid[0] : LP.ink;
          }
        }
      }
      // cyber-armored neon-contoured pumpkins (positioned so the glowing perspective grid reads crisply below & around!)
      const pumps = formK === 'Apex Lantern'
        ? [
          { cx: n * 0.5, ry: 10.2 * s, sh: 1.32, yb: n - 4.2 * s, hero: true },
          { cx: n * 0.14, ry: 4.3 * s, sh: 1.2, yb: n - 7.5 * s, hero: false },
          { cx: n * 0.86, ry: 4.3 * s, sh: 1.2, yb: n - 7.5 * s, hero: false },
        ]
        : [
          { cx: n * 0.34, ry: 9.0 * s, sh: 1.28, yb: n - 4.2 * s, hero: true },
          { cx: n * 0.72, ry: 7.0 * s, sh: 1.24, yb: n - 6.2 * s, hero: true },
        ];
      for (const p of pumps) { p.rx = p.ry * p.sh; p.cy = p.yb - p.ry; p.lobes = p.ry > 7.5 * s ? 5 : 4; }
      const carved = pumps.filter(p => p.hero);
      for (const p of pumps) {
        const L = K.layer(n);
        const rimCol = p.hero ? LP.neon[2] : LP.sec[1];
        K.ell(L, p.cx, p.cy, p.rx, p.ry, (x, y, nx, ny) => {
          const curve = nx / Math.max(0.36, Math.sqrt(Math.max(0.14, 1 - ny * ny * 0.72)));
          const th = Math.asin(clamp(curve, -1, 1)), u = (th / Math.PI + 0.5) * p.lobes, f = u - Math.floor(u);
          // razor-crisp glowing neon rib contours tracing each lobe!
          if (Math.abs(f - 0.5) > 0.41) return p.hero ? (ny < 0 ? LP.neon[3] : LP.neon[2]) : LP.sec[2];
          // dark glossy obsidian cyber-hull with subtle circuit specular highlight
          if (ny < -0.58 && Math.abs(nx) < 0.55 && ((x + y) & 1) === 0) return LP.hull[3];
          const l = 0.65 - Math.abs(nx) * 0.5 - ny * 0.35;
          return LP.hull[clamp(Math.floor(l * 3.4), 0, 2)];
        });
        // glowing cyber-circuit stem
        K.thick(L, p.cx, p.cy - p.ry * 0.85, p.cx + 2 * s, p.cy - p.ry * 1.24, 2, LP.sec[1]);
        put(L, p.cx + 2 * s, p.cy - p.ry * 1.24, LP.sec[2]);
        K.commit(bg, L, rimCol);
        // subtle grid-floor neon reflection pool under pumpkin
        shine(bg, halo(n, p.cx, p.yb, p.rx * 1.25, 3, 0.35), p.hero ? LP.neon[1] : LP.sec[0], 0.28);
      }
      for (const p of carved) carveFace(p, n, s, R, false);
      // prebuilt lightcycle ribbons zipping across horizon & grid lanes
      const cycles = [
        { y: H, dir: 1, x0: R() * n, v: 22 * s, c: LP.sec[2], t: LP.sec[1] },
        { y: H + 3, dir: -1, x0: R() * n, v: 26 * s, c: LP.neon[3], t: LP.neon[1] },
        { y: n - 4, dir: 1, x0: R() * n, v: 32 * s, c: LP.sec[2], t: LP.grid[2] },
      ];
      const ribbons = [];
      let lastT = 0;
      return (t) => {
        const dt = Math.min(0.2, Math.max(0, t - lastT)); lastT = t;
        for (const tp of g.input.taps()) {
          const tx = tp.x * n, ty = tp.y * n;
          let hit = null;
          for (const p of carved) if (((tx - p.cx) / p.rx) ** 2 + ((ty - p.cy) / p.ry) ** 2 < 1.35) hit = p;
          if (hit) { hit.lit = !hit.lit; hit.at = t; }
          // spawn neon voxel burst + high-speed lightcycle ribbon!
          for (let q = 0; q < 12; q++) {
            const ang = q * TAU / 12 + t;
            sparks.push({ x: tx, y: ty, vx: Math.cos(ang) * 16 * s, vy: Math.sin(ang) * 16 * s, t0: t, c: q & 1 ? LP.neon[3] : LP.sec[2] });
          }
          ribbons.push({ x: tx, y: clamp(Math.round(ty), H, n - 2), dir: tx < n / 2 ? 1 : -1, t0: t });
        }
        if (g.input.down && g.input.inside) {
          sparks.push({ x: g.input.x * n, y: g.input.y * n, vx: (h01() - 0.5) * 6 * s, vy: (h01() - 0.5) * 6 * s, t0: t, c: LP.sec[2], trail: true });
        }
        d.set(bg.d);
        // traveling neon energy wave pulsing down perspective grid scanlines
        if (gridYs.length) {
          const pulseY = gridYs[Math.floor(t * 4.5) % gridYs.length];
          for (let x = 0; x < n; x++) {
            if (d[pulseY * n + x] === LP.grid[1] || d[pulseY * n + x] === LP.grid[2]) d[pulseY * n + x] = LP.grid[3];
          }
        }
        // lightcycle trails zipping across the cyber grid
        for (const cyc of cycles) {
          const hx1 = (((cyc.x0 + cyc.dir * cyc.v * t) % (n + 14)) + n + 14) % (n + 14) - 7;
          for (let q = 0; q < 9; q++) {
            const xx = Math.round(hx1 - cyc.dir * q);
            if (xx >= 0 && xx < n && cyc.y >= 0 && cyc.y < n) {
              const bgc = d[cyc.y * n + xx];
              if (bgc === LP.ink || bgc === LP.grid[0] || bgc === LP.grid[1] || bgc === LP.grid[2] || bgc === LP.grid[3]) {
                d[cyc.y * n + xx] = q === 0 ? WHITE : q < 3 ? cyc.c : cyc.t;
              }
            }
          }
        }
        // tap-launched extra light ribbons
        for (let k = ribbons.length - 1; k >= 0; k--) {
          const rb = ribbons[k], a = t - rb.t0; if (a > 0.9) { ribbons.splice(k, 1); continue; }
          const hx1 = rb.x + rb.dir * a * 42 * s;
          for (let q = 0; q < 10; q++) put(g, hx1 - rb.dir * q, rb.y, q === 0 ? WHITE : q < 4 ? LP.neon[3] : LP.sec[1]);
        }
        // blazing plasma-carved faces & neon floor spill
        for (const p of carved) {
          const fl = 0.78 + 0.14 * Math.sin(t * 7.8 + p.ph) + 0.08 * Math.sin(t * 15.2 + p.ph);
          if (p.lit) shine(g, p.glow, LP.neon[1], 0.16 + fl * 0.14);
          for (const h of p.holes) d[h.i] = p.lit ? LP.neon[clamp(Math.floor((fl * 1.3 - h.dd * 0.35) * 3.8), 0, 3)] : LP.ink;
        }
        // neon data-voxel sparks & live drag ribbon
        for (let k = sparks.length - 1; k >= 0; k--) {
          const sp = sparks[k], a = t - sp.t0; if (a > (sp.trail ? 0.55 : 0.85)) { sparks.splice(k, 1); continue; }
          const sx = sp.x + sp.vx * a, sy = sp.y + sp.vy * a;
          put(g, sx, sy, a < 0.18 ? WHITE : sp.c);
          if (sp.trail) put(g, sx + 1, sy, LP.neon[2]);
        }
      };
    }

    if (leg.id === 1) {
      // -------- 2. BIOLUMINESCENT: midnight enchanted fungal-glow gourds
      const glowK = wpick(R, [['Abyssal Cyan', 40], ['Fey Violet', 32], ['Sunspore Gold', 28]]);
      const floraK = wpick(R, [['Mushroom Ring', 40], ['Crystal Vines', 32], ['Will-o-Wisps', 28]]);
      const formK = wpick(R, [['Giant Gourd', 55], ['Twin Gourds', 45]]);
      T(g, 'Glow', glowK); T(g, 'Flora', floraK); T(g, 'Patch', formK);
      const BP = {
        'Abyssal Cyan': { sky: pal(['#050816', '#081026', '#0d1b38', '#142a4c', '#1e3c5e']), body: pal(['#0b1a2e', '#14324c', '#1e5274', '#2e88a8', '#60d0e8']), vein: pal(['#2894b8', '#4ed4ec', '#9cf4ff', '#e4ffff']), acc: pal(['#b83a76', '#f262a2', '#ffb2d6']), ink: hx('#060c1a') },
        'Fey Violet': { sky: pal(['#09061a', '#130c2e', '#201446', '#321e60', '#482a78']), body: pal(['#1a1034', '#301c58', '#522c88', '#8448ba', '#be7ee8']), vein: pal(['#9e4ce0', '#d87eff', '#f4b8ff', '#fff0ff']), acc: pal(['#2a88a8', '#58d4e8', '#b8f4ff']), ink: hx('#0b071c') },
        'Sunspore Gold': { sky: pal(['#060a1e', '#0c1434', '#14204c', '#1e3064', '#2a4278']), body: pal(['#1c182a', '#3c2c38', '#6e4638', '#b27438', '#eab248']), vein: pal(['#d68428', '#ffbe44', '#ffe684', '#fff8d4']), acc: pal(['#3872d0', '#6ca8ff', '#c0deff']), ink: hx('#080b1c') },
      }[glowK];
      const bg = K.layer(n), H = Math.round(n * 0.58);
      grad(bg, 0, H + 1, BP.sky);
      for (let y = H; y < n; y++) for (let x = 0; x < n; x++) {
        const z = (y - H) / (n - H);
        bg.d[y * n + x] = mix(BP.sky[z > 0.5 ? 0 : 1], BP.body[1], K.hash(x, y, seed) < 0.14 ? 0.5 : 0.18);
      }
      // starry bioluminescent canopy mist + faint moon crescent
      const bside = R.sign();
      const bmx = Math.round(n * (0.5 + bside * R.range(0.22, 0.34))), bmy = Math.round(n * R.range(0.16, 0.24));
      disc(bg, bmx, bmy, 4.2 * s, BP.vein[2]);
      disc(bg, bmx + bside * 1.8 * s, bmy - 0.6 * s, 3.6 * s, BP.sky[1]);
      for (let k = 0; k < 16; k++) put(bg, Math.floor(R() * n), Math.floor(R() * H * 0.72), k % 3 === 0 ? BP.vein[2] : BP.acc[2]);
      // luminous background flora (placed cleanly above/flanking the pumpkins so caps read crisply!)
      if (floraK === 'Mushroom Ring') {
        const ms = [[n * 0.14, H - 5 * s, 5.2 * s], [n * 0.86, H - 6 * s, 5.6 * s], [n * 0.28, H - 2 * s, 3.4 * s], [n * 0.72, H - 2 * s, 3.6 * s]];
        for (const [mx, my, mr] of ms) {
          const ML = K.layer(n);
          rect(ML, mx - 1, my, 2, H - my + 6 * s, BP.body[3]);
          K.ell(ML, mx, my, mr, mr * 0.58, (x, y, nx, ny) => {
            if (ny > 0.25) return BP.acc[2];
            if (Math.hypot((nx + 0.35) * 2, (ny + 0.2) * 2) < 0.42 || Math.hypot((nx - 0.35) * 2, (ny + 0.1) * 2) < 0.38) return BP.vein[3];
            return ny < -0.35 ? BP.acc[0] : BP.acc[1];
          });
          K.commit(bg, ML, BP.ink);
          shine(bg, halo(n, mx, my, mr * 2.1, 3), BP.acc[1], 0.24);
        }
      } else if (floraK === 'Crystal Vines') {
        for (let k = 0; k < 5; k++) {
          const cx = n * (0.1 + k * 0.2) + (R() - 0.5) * 4 * s, h = (11 + R() * 9) * s;
          poly(bg, [cx - 2.6 * s, H + 3 * s, cx, H + 3 * s - h, cx + 2.6 * s, H + 3 * s], (x, y) => x < cx ? BP.acc[1] : BP.acc[2]);
          shine(bg, halo(n, cx, H - h * 0.45, 7.5 * s, 3), BP.acc[1], 0.24);
        }
      }
      // glowing pumpkins with subtle curving bioluminescent rib veins!
      const pumps = formK === 'Giant Gourd'
        ? [{ cx: n * (0.5 - bside * 0.03), ry: 11.2 * s, sh: 1.32, yb: n - 2.5 * s }, { cx: n * 0.14, ry: 4.8 * s, sh: 1.2, yb: n - 4 * s }, { cx: n * 0.86, ry: 4.6 * s, sh: 1.2, yb: n - 4 * s }]
        : [{ cx: n * 0.37, ry: 9.6 * s, sh: 1.28, yb: n - 2.5 * s }, { cx: n * 0.72, ry: 7.4 * s, sh: 1.22, yb: n - 4 * s }, { cx: n * 0.12, ry: 4.0 * s, sh: 1.15, yb: n - 5 * s }];
      for (const p of pumps) { p.rx = p.ry * p.sh; p.cy = p.yb - p.ry; p.lobes = p.ry > 7 * s ? 5 : 4; }
      const carved = formK === 'Giant Gourd' ? [pumps[0]] : [pumps[0], pumps[1]];
      for (const p of pumps) {
        const L = K.layer(n);
        K.ell(L, p.cx, p.cy, p.rx, p.ry, (x, y, nx, ny) => {
          const curve = nx / Math.max(0.35, Math.sqrt(Math.max(0.12, 1 - ny * ny * 0.75)));
          const th = Math.asin(clamp(curve, -1, 1)), u = (th / Math.PI + 0.5) * p.lobes, f = u - Math.floor(u);
          if (Math.abs(f - 0.5) > 0.43 && p.ry > 6 * s) return BP.vein[1];
          const l = 0.62 - Math.abs(nx) * 0.52 - ny * 0.32 - (Math.abs(f - 0.5) > 0.35 ? 0.25 : 0);
          return BP.body[clamp(Math.floor(l * 4.5), 0, 3)];
        });
        K.thick(L, p.cx, p.cy - p.ry * 0.85, p.cx + bside * 2 * s, p.cy - p.ry * 1.2, 2, BP.vein[1]);
        K.commit(bg, L, BP.ink);
        shine(bg, halo(n, p.cx, p.cy, p.ry * 1.8, 4, 0.85), BP.vein[0], 0.22);
      }
      for (const p of carved) carveFace(p, n, s, R, false);
      const spores = [];
      for (let k = 0; k < 24; k++) spores.push({ x0: R() * n, y0: R() * n, v: R.range(2.2, 5.2) * s, ph: R() * TAU, c: k % 3 === 0 ? BP.acc[2] : BP.vein[2] });
      const wisps = floraK === 'Will-o-Wisps' ? [0, 1, 2].map(k => ({ cx: n * (0.2 + k * 0.3), cy: n * (0.22 + (k & 1) * 0.14), ph: k * 2.1, H: halo(n, 0, 0, 1, 1) })) : [];
      return (t) => {
        for (const tp of g.input.taps()) {
          const tx = tp.x * n, ty = tp.y * n;
          for (const p of carved) if (((tx - p.cx) / p.rx) ** 2 + ((ty - p.cy) / p.ry) ** 2 < 1.35) { p.lit = !p.lit; p.at = t; }
          for (let q = 0; q < 14; q++) sparks.push({ x: tx, y: ty, vx: Math.cos(q * 0.45 + t) * 12 * s, vy: Math.sin(q * 0.45 + t) * 10 * s - 4 * s, t0: t, c: q & 1 ? BP.vein[3] : BP.acc[2] });
        }
        if (g.input.down && g.input.inside) {
          sparks.push({ x: g.input.x * n + (h01() - 0.5) * 4, y: g.input.y * n + (h01() - 0.5) * 4, vx: (h01() - 0.5) * 6 * s, vy: -7 * s, t0: t, c: BP.vein[3] });
        }
        d.set(bg.d);
        const pulse = 0.5 + 0.5 * Math.sin(t * 2.6);
        for (const p of carved) {
          const fl = 0.72 + 0.18 * Math.sin(t * 5.4 + p.ph) + 0.1 * pulse;
          if (p.lit) shine(g, p.glow, BP.vein[1], 0.18 + fl * 0.16);
          for (const h of p.holes) d[h.i] = p.lit ? BP.vein[clamp(Math.floor((fl * 1.25 - h.dd * 0.35) * 3.8), 0, 3)] : BP.ink;
        }
        for (const w of wisps) {
          const wx = w.cx + Math.cos(t * 1.3 + w.ph) * 6 * s, wy = w.cy + Math.sin(t * 2.1 + w.ph) * 3.5 * s;
          disc(g, wx, wy, 2.3 * s, BP.acc[1]); put(g, wx, wy, BP.acc[2]); put(g, wx - 1, wy, BP.vein[3]);
        }
        for (const sp of spores) {
          const y = (((sp.y0 - t * sp.v) % n) + n) % n;
          const x = (((sp.x0 + Math.sin(t * 1.6 + sp.ph) * 3 * s) % n) + n) % n;
          put(g, x, y, sp.c);
        }
        for (let k = sparks.length - 1; k >= 0; k--) {
          const sp = sparks[k], a = t - sp.t0; if (a > 1.1) { sparks.splice(k, 1); continue; }
          put(g, sp.x + sp.vx * a, sp.y + sp.vy * a, sp.c);
        }
      };
    }

    // -------- 3. CRUCIBLE HARVEST: brushed gunmetal armor plates split by glowing incandescent magma seams & sparks
    const alloyK = wpick(R, [['Gunmetal Magma', 40], ['Titanium Plasma', 32], ['Obsidian Forge', 28]]);
    const fndK = wpick(R, [['Molten Pour', 40], ['Blast Grate', 32], ['Anvil Chimneys', 28]]);
    const armK = wpick(R, [['Forge Titan', 55], ['Twin Crucibles', 45]]);
    const pourSide = R.sign();
    T(g, 'Alloy', alloyK); T(g, 'Foundry', fndK); T(g, 'Armor', armK);
    const MP = {
      'Gunmetal Magma': {
        bg: pal(['#0d0a14', '#18121e', '#261a24', '#382226', '#4e2c28']),
        metal: pal(['#151a26', '#283244', '#46546e', '#788aa6', '#b8cae0', '#eef6ff']),
        magma: pal(['#7c1a12', '#c83a14', '#ff7a1c', '#ffd048', '#fff8cc']),
        ink: hx('#0b0912'),
      },
      'Titanium Plasma': {
        bg: pal(['#0b0d18', '#141828', '#202238', '#302a42', '#44324a']),
        metal: pal(['#1a1e2a', '#303646', '#545e74', '#8692aa', '#c6d0e2', '#f2f8ff']),
        magma: pal(['#6c1220', '#c42430', '#ff5834', '#ffbe4c', '#fff6cc']),
        ink: hx('#090b14'),
      },
      'Obsidian Forge': {
        bg: pal(['#100b10', '#1e1416', '#301d1a', '#46281e', '#5e3622']),
        metal: pal(['#1c161a', '#362a2c', '#5c4842', '#907666', '#d0b8a0', '#faeee2']),
        magma: pal(['#88240e', '#d85216', '#ff9824', '#ffe258', '#fffce0']),
        ink: hx('#0d080c'),
      },
    }[alloyK];
    const bg = K.layer(n), H = Math.round(n * 0.58);
    grad(bg, 0, H, MP.bg);
    // Foundry backdrop architecture
    let pourX = -1, pourY0 = 0;
    if (fndK === 'Molten Pour') {
      pourX = Math.round(n * (0.5 + pourSide * 0.24));
      pourY0 = Math.round(n * 0.2);
      // heavy overhead steel crucible spout
      const cxL = pourX - pourSide * 7 * s;
      poly(bg, [cxL - 6 * s, 2, cxL + 6 * s, 2, pourX + pourSide * 2, pourY0, pourX - pourSide * 4, pourY0], (x, y) => {
        if (y === 2 || y === pourY0 - 1) return MP.metal[4];
        return ((x - cxL) * pourSide > 1) ? MP.metal[3] : MP.metal[1];
      });
      // incandescent magma pool at crucible lip & splash basin at H
      shine(bg, halo(n, pourX, pourY0, 8 * s, 3), MP.magma[2], 0.35);
      shine(bg, halo(n, pourX, H, 12 * s, 4, 0.5), MP.magma[2], 0.42);
      // steel beams in dark background
      rect(bg, 3, 0, 3, H, MP.metal[0]); rect(bg, n - 6, 0, 3, H, MP.metal[0]);
      put(bg, 5, 6, MP.metal[4]); put(bg, 5, 14, MP.metal[4]); put(bg, n - 4, 6, MP.metal[4]); put(bg, n - 4, 14, MP.metal[4]);
    } else if (fndK === 'Blast Grate') {
      // monumental arched industrial blast-furnace mouth (recessed warmth so foreground armor pops!)
      const fx = n * 0.5, fr = 16.5 * s;
      shine(bg, halo(n, fx, H - 6 * s, 21 * s, 4), MP.magma[0], 0.34);
      for (let y = Math.max(3, Math.floor(H - 21 * s)); y < H; y++) {
        for (let x = Math.max(2, Math.floor(fx - fr)); x <= Math.min(n - 3, Math.ceil(fx + fr)); x++) {
          const dx = x - fx, dy = Math.min(0, y - (H - 8 * s));
          const rad = Math.hypot(dx, dy);
          if (rad > fr) continue;
          if (rad > fr - 3 * s) {
            bg.d[y * n + x] = Math.abs(rad - (fr - 1.5 * s)) < 0.7 && ((x + y) % 5 === 0) ? MP.metal[4] : MP.metal[1];
          } else {
            const bar = (y % 4 === 0) || (Math.abs(dx) < 1.3);
            if (bar) bg.d[y * n + x] = (y % 4 === 0 && (x & 3) === 0) ? MP.metal[2] : MP.metal[0];
            else bg.d[y * n + x] = MP.magma[clamp(Math.floor((1 - rad / fr) * 3.1), 0, 2)];
          }
        }
      }
    } else {
      // Anvil Chimneys: twin riveted iron stacks with blazing furnace vents & crane girder
      rect(bg, 0, 5, n, 2, MP.metal[1]); rect(bg, 0, 5, n, 1, MP.metal[3]);
      for (const [cx0, w0, h0] of [[10, 9, 22], [38, 10, 24]]) {
        const x0 = Math.round(cx0 * s - w0 * s * 0.5), y0 = Math.round(H - h0 * s);
        rect(bg, x0, y0, Math.round(w0 * s), Math.round(h0 * s), MP.metal[1]);
        rect(bg, x0 + 1, y0, 2, Math.round(h0 * s), MP.metal[3]);
        rect(bg, x0, y0, Math.round(w0 * s), 1, MP.metal[4]);
        // blazing furnace vents
        rect(bg, x0 + 2, H - 7 * s, Math.round(w0 * s) - 4, 4, MP.magma[3]);
        rect(bg, x0 + 3, H - 6 * s, Math.round(w0 * s) - 6, 2, MP.magma[4]);
        shine(bg, halo(n, cx0 * s, H - 5 * s, 9 * s, 3), MP.magma[2], 0.34);
      }
    }
    // Riveted brushed gunmetal floor plates split by incandescent magma fissures
    for (let y = H; y < n; y++) {
      const z = (y - H) / Math.max(1, n - H);
      for (let x = 0; x < n; x++) {
        // jagged magma channels cracked between steel floor plates
        const crack1 = Math.abs(x - (n * 0.28 + Math.sin(y * 0.35 + seed) * 3.5 * s));
        const crack2 = Math.abs(x - (n * 0.72 + Math.cos(y * 0.3 + seed) * 3.5 * s));
        const hSeam = (y - H) % 6 === 0;
        if (crack1 < 1.05 || crack2 < 1.05 || y === H) {
          bg.d[y * n + x] = (crack1 < 0.45 || crack2 < 0.45) ? MP.magma[4] : MP.magma[2 + ((x + y) & 1)];
        } else if (hSeam) {
          bg.d[y * n + x] = ((x + y) % 5 === 0) ? MP.magma[2] : MP.ink;
        } else if ((y - H) % 6 === 1) {
          bg.d[y * n + x] = MP.metal[z > 0.4 ? 4 : 3];
        } else {
          // brushed steel grain + corner rivets
          const rivet = ((y - H) % 6 === 3) && (x % 8 === 2);
          const brush = K.hash(x >> 2, y, seed) < 0.22;
          bg.d[y * n + x] = rivet ? MP.metal[4] : brush ? MP.metal[2] : MP.metal[1];
        }
      }
    }
    // Armored gunmetal pumpkins split by incandescent molten magma seams!
    const pumps = armK === 'Forge Titan'
      ? [
        { cx: n * 0.5, ry: 11.4 * s, sh: 1.32, yb: n - 2.5 * s, hero: true },
        { cx: n * 0.14, ry: 5.0 * s, sh: 1.22, yb: n - 5.5 * s, hero: false },
        { cx: n * 0.86, ry: 5.0 * s, sh: 1.22, yb: n - 5.5 * s, hero: false },
      ]
      : [
        { cx: n * 0.35, ry: 9.8 * s, sh: 1.28, yb: n - 2.5 * s, hero: true },
        { cx: n * 0.72, ry: 7.8 * s, sh: 1.24, yb: n - 4.5 * s, hero: true },
      ];
    for (const p of pumps) { p.rx = p.ry * p.sh; p.cy = p.yb - p.ry; p.lobes = p.ry > 7.5 * s ? 5 : 4; }
    const carved = pumps.filter(p => p.hero);
    for (const p of pumps) {
      const L = K.layer(n);
      K.ell(L, p.cx, p.cy, p.rx, p.ry, (x, y, nx, ny) => {
        const curve = nx / Math.max(0.35, Math.sqrt(Math.max(0.14, 1 - ny * ny * 0.72)));
        const th = Math.asin(clamp(curve, -1, 1)), u = (th / Math.PI + 0.5) * p.lobes, f = u - Math.floor(u);
        // razor-crisp incandescent magma seams splitting the gunmetal armor plates along each lobe!
        if (Math.abs(f - 0.5) > 0.43) {
          return ny > 0.2 ? MP.magma[3] : MP.magma[2];
        }
        // deep brushed gunmetal armor body with crisp upper-shoulder metallic sheen (keeps blazing carved face #1 focal!)
        const shoulderSpec = ny < -0.25 && ny > -0.82 && nx < 0.25 && Math.abs(f - 0.34) < 0.14;
        if (shoulderSpec && ny < -0.48 && nx < -0.1) return MP.metal[5];
        if (shoulderSpec) return MP.metal[4];
        if (ny > 0.76) return mix(MP.metal[1], MP.magma[1], 0.42);
        const l = 0.48 - Math.abs(nx) * 0.34 - ny * 0.28 + (K.hash(x >> 2, y, seed) - 0.5) * 0.12;
        return MP.metal[clamp(Math.floor(l * 4.0), 0, 3)];
      });
      // heavy forged steel hex-bolt stem with bright metallic bevel
      K.thick(L, p.cx, p.cy - p.ry * 0.84, p.cx - pourSide * 2 * s, p.cy - p.ry * 1.24, 2, MP.metal[2]);
      put(L, p.cx - pourSide * 2 * s, p.cy - p.ry * 1.24, MP.metal[5]);
      put(L, p.cx, p.cy - p.ry * 0.95, MP.metal[4]);
      K.commit(bg, L, MP.ink);
      shine(bg, halo(n, p.cx, p.yb, p.rx * 1.15, 3, 0.35), MP.magma[2], 0.25);
    }
    for (const p of carved) carveFace(p, n, s, R, false);
    // ambient rising foundry sparks & specular glint positions
    const embers = Array.from({ length: 26 }, () => ({ x: R() * n, y: R() * n, vy: R.range(5, 11) * s, ph: R() * TAU, hot: R.bool(0.45) }));
    const glints = pumps.map(p => ({ x: Math.round(p.cx - p.rx * 0.32), y: Math.round(p.cy - p.ry * 0.35), ph: R() * TAU }));
    return (t) => {
      for (const tp of g.input.taps()) {
        const tx = tp.x * n, ty = tp.y * n;
        for (const p of carved) if (((tx - p.cx) / p.rx) ** 2 + ((ty - p.cy) / p.ry) ** 2 < 1.35) { p.lit = !p.lit; p.at = t; }
        // ballistic foundry hammer-strike sparks
        for (let q = 0; q < 14; q++) {
          const ang = -Math.PI * 0.1 - h01() * Math.PI * 0.8;
          const spd = (10 + h01() * 14) * s;
          sparks.push({ x: tx, y: ty, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd, t0: t, c: MP.magma[3 + (q & 1)] });
        }
      }
      if (g.input.down && g.input.inside) {
        for (let q = 0; q < 2; q++) {
          sparks.push({ x: g.input.x * n, y: g.input.y * n, vx: (h01() - 0.5) * 16 * s, vy: -8 * s - h01() * 10 * s, t0: t, c: q ? MP.magma[4] : MP.magma[3] });
        }
      }
      d.set(bg.d);
      // animated liquid molten metal stream if Foundry === Molten Pour
      if (pourX >= 0) {
        for (let y = pourY0; y <= H + 1; y++) {
          const wob = Math.round(Math.sin(y * 0.5 - t * 14) * 0.4);
          put(g, pourX + wob - 1, y, MP.magma[2]);
          put(g, pourX + wob, y, ((y - Math.floor(t * 20)) % 4 === 0) ? MP.magma[4] : MP.magma[3]);
          put(g, pourX + wob + 1, y, MP.magma[2]);
        }
        // bubbling splash sparks right where molten stream hits slag basin
        const spX = pourX + Math.round(Math.sin(t * 17) * 2.5);
        put(g, spX, H - 1 - (Math.floor(t * 12) & 1), MP.magma[4]);
      }
      // blazing blast-furnace jack-o'-lantern faces & molten floor bounce
      for (const p of carved) {
        const fl = 0.76 + 0.14 * Math.sin(t * 8.4 + p.ph) + 0.1 * Math.sin(t * 16.5 + p.ph);
        if (p.lit) shine(g, p.glow, MP.magma[2], 0.18 + fl * 0.14);
        for (const h of p.holes) d[h.i] = p.lit ? MP.magma[clamp(Math.floor((fl * 1.32 - h.dd * 0.35) * 4.5), 1, 4)] : MP.ink;
      }
      // razor-sharp animated specular glints on gunmetal plates
      for (const gl of glints) {
        if (Math.sin(t * 3.4 + gl.ph) > 0.6) {
          put(g, gl.x, gl.y, WHITE);
          put(g, gl.x + 1, gl.y, MP.metal[5]);
          put(g, gl.x, gl.y - 1, MP.metal[5]);
        }
      }
      // rising incandescent foundry sparks
      for (const em of embers) {
        const y = (((em.y - t * em.vy) % n) + n) % n;
        const x = (((em.x + Math.sin(t * 3.2 + em.ph) * 2.4 * s) % n) + n) % n;
        put(g, x, y, em.hot && Math.sin(t * 9 + em.ph) > 0.2 ? MP.magma[4] : MP.magma[3]);
      }
      // ballistic tap/drag molten sparks with gravity bounce!
      for (let k = sparks.length - 1; k >= 0; k--) {
        const sp = sparks[k], a = t - sp.t0; if (a > 0.95) { sparks.splice(k, 1); continue; }
        const sx = sp.x + sp.vx * a, sy = sp.y + sp.vy * a + a * a * 26 * s;
        put(g, sx, sy, a < 0.2 ? WHITE : sp.c);
      }
    };
  }

  add({
    name: 'Pumpkin Patch', countTraits: ["Field","Sky Detail","Rare Find"], seed: 0, sizes: [50], fps: 12,
    interactive: 'Tap a pumpkin to light/blow it out with smoke, tap the sky for a shooting star, or drag to swirl wind & embers.',
    recipe: 'Pumpkins on the vine in a field at dusk, twilight, midnight, harvest moon or storm, arranged in a classic patch, heirloom row, stacked trio, harvest wagon or ghost patch. Carved jack-o-lanterns flicker in the breeze beside a scarecrow, fence, corn shocks, barn or oak, visited by fireflies, bats, an owl or a black cat. Tap a pumpkin to light or blow it out, tap the sky for a shooting star, or drag to swirl an autumn gust.',
    make(R, U, g) {
      const leg = legOf(g, 'Pumpkin Patch', ['Lightcycle Patch', 'Bioluminescent', 'Crucible Harvest']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');
      if (leg) return makePumpkinLeg(leg, g);

      const { n, d } = g, s = n / 50, seed = R.int(1, 999);
      const rf = rareOf(g, 'Pumpkin Patch', 'Golden Gourd', 'Friendly Ghost');
      const E = extraOf(g, 'Pumpkin Patch');
      const skyK = wchoose(R, g, 'Dusk', [['Dusk', 38], ['Twilight', 24], ['Midnight', 18], ['Harvest Moon', 12], ['Stormy', 8]]);
      const patchK = wchoose(R, g, 'Classic Patch', [['Classic Patch', 34], ['Heirloom Row', 24], ['Stacked Trio', 20], ['Harvest Wagon', 12], ['Ghost Patch', 10]]);
      const backK = wchoose(R, g, 'Scarecrow', [['Scarecrow', 32], ['Corn Shocks', 24], ['Split Fence', 22], ['Old Barn', 14], ['Gnarled Oak', 8]]);
      const guestK = wchoose(R, g, 'Falling Leaves', [['Falling Leaves', 40], ['Fireflies', 24], ['Black Cat', 16], ['Barn Owl', 12], ['Bats', 8]]);
      const side = g.home ? -1 : R.sign(); // sunset side; moon rises opposite
      const carvedN = g.home ? 2 : (patchK === 'Stacked Trio' ? 2 : R.pick([1, 2, 2, 3]));
      const fieldK = g.home ? 'Clear' : wpick(E, [['Clear', 20], ['Low Mist', 22], ['Will-o-Wisps', 20], ['Hay Bales', 20], ['Stone Lantern', 18]]);
      const skySignK = g.home ? 'Quiet' : wpick(E, [['Quiet', 24], ['Geese Flight', 22], ['Moon Ring', 20], ['Distant Windmill', 18], ['Starlight Drift', 16]]);
      T(g, 'Sky', skyK); T(g, 'Patch', patchK); T(g, 'Backdrop', backK); T(g, 'Guest', guestK);
      T(g, 'Field', fieldK); T(g, 'Sky Detail', skySignK); T(g, 'Rare Find', rf.label);
      const exSide = E.bool() ? 1 : -1;
      const rfGhost = rf.tier === 2 ? { x0: rf.R.range(10, 40), y0: rf.R.range(14, 24), ph: rf.R.range(0, TAU) } : null;

      const TM = PP_SKIES[skyK], sky = TM.sky, low = sky[sky.length - 1];
      const under = (c, k) => mix(c, TM.amb, (1 - TM.lit) * (0.7 - k * 0.12));
      const tonesOf = name => pal(PUMPKINS[name]).map((c, k) => under(c, k));
      const ink = mix(hx('#1a0e1c'), TM.amb, 0.3);
      const H = Math.round(n * (g.home ? 0.58 : (patchK === 'Stacked Trio' ? R.range(0.56, 0.62) : R.range(0.5, 0.62))));
      const LD = (() => { const v = [side * 0.5, -0.5, 0.72], m = Math.hypot(...v); return v.map(q => q / m); })();

      // ---- sky with afterglow, stars & storm clouds
      const skyL = K.layer(n);
      grad(skyL, 0, H + 2, sky);
      K.glow(skyL, n * (0.5 + side * 0.42), H, 26 * s, TM.key, 5, skyK === 'Midnight' ? 0.12 : 0.3);
      if (TM.storm) {
        for (let k = 0; k < 5; k++) K.ell(skyL, n * (0.12 + k * 0.2), n * (0.12 + (k & 1) * 0.1), 11 * s, 4 * s, (x, y, nx, ny) => ny > 0.3 ? sky[3] : sky[1]);
      }
      for (let k = 0; k < TM.stars; k++) {
        const x = Math.floor(K.hash(k, 1, seed) * n), y = Math.floor(K.hash(k, 2, seed) * H * 0.55);
        if (Math.abs(x - n * (0.5 + side * 0.42)) < n * 0.25 && skyK === 'Dusk') continue;
        put(skyL, x, y, mix(sky[2], WHITE, K.hash(k, 3, seed) > 0.7 ? 0.65 : 0.32));
      }

      // ---- land: treeline, furrowed soil, backdrop
      const fg = K.layer(n), farC = mix(low, TM.amb, 0.62), farD = mix(low, TM.amb, 0.78);
      for (let x = 0; x < n; x++) {
        const top = Math.round(H - (1.6 + 1.1 * Math.sin(x * 0.21 / s + seed) + 1.4 * Math.max(0, Math.sin(x * 0.55 / s + seed * 3)) + 0.8 * Math.sin(x * 1.3)) * s);
        for (let y = top; y < H; y++) fg.d[y * n + x] = y === top ? mix(farC, TM.key, 0.12) : farC;
      }
      const SOIL = pal(['#1a1220', '#261a2a', '#342434', '#48323c']).map(c => mix(c, TM.amb, 0.25));
      for (let y = H; y < n; y++) {
        const z = (y - H) / (n - H), row = 3.2 / (z + 0.12), haze = (1 - z) * 0.55;
        for (let x = 0; x < n; x++) {
          let c = (row % 1) < 0.35 ? SOIL[0] : (row % 1) < 0.7 ? SOIL[1] : SOIL[2];
          if (K.hash(x, y, seed) < 0.06 + 0.06 * z) c = SOIL[3];
          if (y === H) c = mix(farC, TM.key, 0.2);
          fg.d[y * n + x] = mix(c, farD, haze * 0.6);
        }
      }

      // backdrop silhouette + perch spot for owl/cat
      const BK = K.layer(n), sil = mix(ink, TM.amb, 0.45), straw = pal(['#4a3a2a', '#7a6040', '#a8885a']).map((c, k) => under(c, k));
      let perchPt = { x: Math.round(n * (0.5 + side * 0.3)), y: H - 6 * s };
      if (backK === 'Scarecrow') {
        const sx = Math.round(n * (0.5 + side * (g.home ? 0.3 : R.range(0.24, 0.33)))), base = H + Math.round(3 * s), top = Math.round(H - 0.34 * n), bar = top + Math.round(7 * s);
        rect(BK, sx, top + 2, 1, base - top - 2, sil);
        rect(BK, sx - Math.round(7 * s), bar, Math.round(14 * s) + 1, 2, sil);
        poly(BK, [sx - 4 * s, bar - 0.5, sx + 4 * s + 1, bar - 0.5, sx + 3 * s + 1, bar + 8 * s, sx - 3 * s, bar + 8 * s], sil);
        for (const q of [-1, 1]) { const hx0 = sx + q * Math.round(7.5 * s); rect(BK, hx0 - (q > 0 ? 0 : 1), bar - 1, 2, 4, straw[1]); put(BK, hx0 + q * 2, bar + 3, straw[0]); put(BK, hx0 + q, bar + 4, straw[1]); }
        for (let k = 0; k < 4; k++) put(BK, sx - 3 * s + 1 + k * 2, bar + 8 * s + (k & 1), straw[1]);
        K.ell(BK, sx + 0.5, bar - 3 * s, 2.4 * s, 2.6 * s, straw[0]);
        rect(BK, sx - Math.round(4.5 * s), bar - Math.round(5.5 * s), Math.round(9 * s) + 1, 1, sil);
        poly(BK, [sx - 2.4 * s, bar - 5.5 * s, sx + 2.6 * s + 1, bar - 5.5 * s, sx + 1.5 * s + side, bar - 10 * s, sx - 0.5 * s + side, bar - 10.5 * s], sil);
        perchPt = { x: sx - side * 5 * s, y: bar - 5 * s };
      } else if (backK === 'Split Fence') {
        const base = H + Math.round(4 * s), step = Math.round(7 * s), off = R.int(0, step - 1);
        for (let x = off - step; x < n + step; x += step) rect(BK, x, base - Math.round(7 * s), 2, Math.round(7 * s) + 1, sil);
        for (const ry of [5, 2]) for (let x = off - step; x < n + step; x += step) line(BK, x + 1, base - Math.round(ry * s) - ((x / step) & 1), x + step, base - Math.round(ry * s) - (((x / step) + 1) & 1), sil);
        perchPt = { x: Math.round(n * (0.5 + side * 0.25)), y: base - Math.round(12 * s) };
      } else if (backK === 'Corn Shocks') {
        const m = R.int(2, 3);
        for (let k = 0; k < m; k++) {
          const cx = Math.round(n * (0.5 + side * (0.36 - k * 0.2) + R.range(-0.04, 0.04))), base = H + Math.round((2 + k) * s), h = Math.round((11 - k) * s), w = Math.round((4 - k * 0.5) * s);
          poly(BK, [cx - w, base, cx + w + 1, base, cx + 1, base - h, cx, base - h], (x, y) => (x + (y >> 2)) % 3 === 0 ? straw[0] : (x - cx) * side > 0 ? straw[2] : straw[1]);
          rect(BK, cx - Math.round(w * 0.45), base - Math.round(h * 0.55), Math.round(w * 0.9) + 1, 1, sil);
          for (let q = -1; q <= 1; q++) line(BK, cx, base - h, cx + q * 2, base - h - 2, straw[1]);
        }
        perchPt = { x: Math.round(n * (0.5 - side * 0.3)), y: H - 5 * s };
      } else if (backK === 'Old Barn') {
        const bx = Math.round(n * (0.5 + side * 0.26)), base = H + Math.round(2 * s), bw = Math.round(14 * s), bh = Math.round(10 * s);
        rect(BK, bx - bw / 2, base - bh, bw, bh, sil);
        poly(BK, [bx - bw / 2 - 2, base - bh, bx - bw * 0.3, base - bh - 5 * s, bx, base - bh - 7 * s, bx + bw * 0.3, base - bh - 5 * s, bx + bw / 2 + 2, base - bh], sil);
        // silo beside barn
        const slx = bx + side * Math.round(bw * 0.55);
        rect(BK, slx - 2, base - bh - 5 * s, 5, bh + 5 * s, sil);
        K.ell(BK, slx + 0.5, base - bh - 5 * s, 2.5, 2.2, sil);
        // warm lit loft window!
        rect(BK, bx - 1, base - bh - 3 * s, 3, 3, FLAME[3]);
        perchPt = { x: bx - 1, y: base - bh - 12 * s };
      } else {
        // Gnarled Oak overhanging from sunset side
        const tx = Math.round(n * (side < 0 ? 0.08 : 0.92)), base = H + Math.round(3 * s);
        K.thick(BK, tx, base, tx - side * 4 * s, base - 14 * s, 2, sil);
        K.thick(BK, tx - side * 3 * s, base - 11 * s, tx - side * 15 * s, base - 19 * s, 1, sil);
        K.thick(BK, tx - side * 4 * s, base - 13 * s, tx - side * 11 * s, base - 23 * s, 1, sil);
        K.thick(BK, tx - side * 9 * s, base - 15 * s, tx - side * 18 * s, base - 16 * s, 1, sil);
        perchPt = { x: Math.round(tx - side * 11 * s), y: Math.round(base - 20 * s) };
      }
      rim(BK, side, 0, c => mix(c, TM.key, 0.42)); rim(BK, 0, -1, c => mix(c, TM.key, 0.28));
      K.commit(fg, BK, 0);

      // ---- pumpkins: distinct layouts per Patch trait!
      const kindsMap = {
        'Classic Patch': ['Orange', 'Orange', 'Deep', 'Orange'],
        'Heirloom Row': ['Orange', 'Green', 'Ghost', 'Tan', 'Deep'],
        'Stacked Trio': ['Orange', 'Deep', 'Tan', 'Orange'],
        'Harvest Wagon': ['Orange', 'Tan', 'Deep', 'Orange'],
        'Ghost Patch': ['Ghost', 'Ghost', 'Ghost', 'Orange'],
      };
      const kinds = kindsMap[patchK], pumps = [];
      const shape = () => R.pick([1.3, 1.38, 1.2, 1.08]);

      if (patchK === 'Stacked Trio') {
        const cx = n * (0.5 - side * 0.04);
        pumps.push({ cx: n * (0.5 + side * 0.34), ry: 4.5 * s, k: kinds[2], sh: 1.25, yb: H + 7 * s });
        pumps.push({ cx: n * (0.5 - side * 0.36), ry: 5.2 * s, k: kinds[1], sh: 1.3, yb: n - 4 * s });
        pumps.push({ cx, ry: 9.2 * s, k: kinds[0], sh: 1.42, yb: n - 2 * s, stack: 0 });
        pumps.push({ cx: cx + side * 0.5 * s, ry: 6.4 * s, k: kinds[1], sh: 1.26, yb: n - 2 * s - 16.5 * s, stack: 1 });
      } else if (patchK === 'Heirloom Row') {
        const xs = [0.16, 0.38, 0.62, 0.84];
        for (let k = 0; k < 4; k++) {
          const r = (k === 1 || k === 2 ? R.range(6.4, 7.8) : R.range(4.8, 6.0)) * s;
          pumps.push({ cx: n * (xs[k] + R.range(-0.03, 0.03)), ry: r, k: kinds[k % kinds.length], sh: shape(), yb: n - (k === 1 || k === 2 ? 2.5 : 5.5) * s });
        }
      } else if (patchK === 'Harvest Wagon') {
        // draw rustic wooden cart corner on one side
        const wx = Math.round(n * (side < 0 ? 0.62 : 0.1)), wy = H + Math.round(1 * s), ww = Math.round(18 * s);
        const WD = pal(['#2c1b18', '#523222', '#7a4c30']).map((c, k) => under(c, k));
        const WL = K.layer(n);
        rect(WL, wx, wy, ww, 8 * s, WD[1]);
        rect(WL, wx, wy, ww, 2, WD[2]); rect(WL, wx, wy + 4 * s, ww, 1, WD[0]);
        disc(WL, wx + ww * 0.5, wy + 9 * s, 4.5 * s, (x, y) => Math.hypot(x - (wx + ww * 0.5), y - (wy + 9 * s)) > 3.2 * s ? WD[2] : (Math.abs(x - (wx + ww * 0.5)) < 1 || Math.abs(y - (wy + 9 * s)) < 1) ? WD[1] : 0);
        K.commit(fg, WL, ink);
        pumps.push({ cx: wx + ww * 0.35, ry: 4.5 * s, k: kinds[1], sh: 1.2, yb: wy + 2 * s });
        pumps.push({ cx: wx + ww * 0.72, ry: 4.0 * s, k: kinds[2], sh: 1.25, yb: wy + 2 * s });
        pumps.push({ cx: n * (side < 0 ? 0.36 : 0.64), ry: 9.8 * s, k: kinds[0], sh: 1.32, yb: n - 2 * s });
        pumps.push({ cx: n * (side < 0 ? 0.72 : 0.28), ry: 6.2 * s, k: kinds[3], sh: 1.24, yb: n - 3.5 * s });
      } else {
        // Classic Patch or Ghost Patch
        const bigX = n * (g.home ? 0.42 : 0.5 + R.range(-0.14, 0.14)), bigR = (g.home ? 9.5 : R.range(8.5, 10)) * s;
        const bigK = kinds[0];
        pumps.push({ cx: bigX, ry: bigR, k: bigK, sh: shape(), yb: n - 2 * s });
        const ms = bigX < n / 2 ? 1 : -1, medR = R.range(5.5, 7) * s, medSh = shape();
        pumps.push({ cx: bigX + ms * (bigR * pumps[0].sh + medR * medSh * 0.7 + 1), ry: medR, k: kinds[1 % kinds.length], sh: medSh, yb: n - R.range(4, 7) * s });
        const nb = R.int(2, 3);
        for (let k = 0; k < nb; k++) {
          const r = R.range(3, 4.6) * s * (k ? 0.85 : 1);
          pumps.push({ cx: n * clamp(bigX / n - ms * (0.22 + k * 0.17) + R.range(-0.06, 0.06), 0.1, 0.9), ry: r, k: kinds[(k + 2) % kinds.length], sh: shape(), yb: H + (8 - k * 3) * s + R.range(-1, 1) * s });
        }
      }

      if (patchK !== 'Stacked Trio') pumps.sort((a, b) => a.yb - b.yb);
      for (const p of pumps) { p.rx = p.ry * p.sh; p.cy = p.yb - p.ry; p.lobes = p.ry > 6 * s ? 5 : 4; p.T = tonesOf(p.k); p.lean = R.sign(); }
      const carved = patchK === 'Stacked Trio'
        ? pumps.filter(p => p.stack !== undefined)
        : pumps.slice().sort((a, b) => b.ry - a.ry).slice(0, carvedN);

      // tidy ground vines (kept slightly inside frame edges so no messy edge tangle)
      const VN = K.layer(n), byX = pumps.filter(p => p.stack !== 1).sort((a, b) => a.cx - b.cx);
      for (let k = 0; k + 1 < byX.length; k++) {
        const a = byX[k], b = byX[k + 1];
        line(VN, a.cx, a.yb - 1, b.cx, b.yb - 1, (x, y, i) => { if (x > 2 && x < n - 3) put(VN, x, y + Math.round(Math.sin(i * 0.25 + k) * 1.2), VINE[1]); });
        for (let q = 0.3; q < 0.9; q += 0.4) {
          const x = a.cx + (b.cx - a.cx) * q, y = a.yb + (b.yb - a.yb) * q - 2;
          if (x > 4 && x < n - 4) K.ell(VN, x, y, 2.4 * s, 1.5 * s, (xx, yy, ex, ey) => ey < -0.4 ? VINE[3] : ex * side > 0.3 ? VINE[2] : VINE[1]);
        }
      }
      K.commit(fg, VN, mix(ink, VINE[0], 0.5));

      // draw pumpkins
      for (const p of pumps) {
        const L = K.layer(n), TT = p.T, cv = carved.includes(p);
        if (p.stack !== 1) K.ell(fg, p.cx + p.rx * 0.15, p.yb - 0.5, p.rx * 1.05, 1.6 * s, (x, y) => mix(fg.d[y * n + x], ink, 0.55));
        K.ell(L, p.cx, p.cy, p.rx, p.ry, (x, y, nx, ny) => {
          if (ny < -0.7 && Math.abs(nx) < 0.14 && nx * nx + ny * ny > 0.84) return 0;
          const th = Math.asin(clamp(nx, -1, 1)), u = (th / Math.PI + 0.5) * p.lobes, f = u - Math.floor(u);
          const ax = clamp(nx + (f - 0.5) * 0.7 * Math.sqrt(Math.max(0, 1 - ny * ny)), -1, 1), nz = Math.sqrt(Math.max(0, 1 - ax * ax - ny * ny));
          const l = ax * LD[0] + ny * LD[1] + nz * LD[2];
          let k = l > 0.86 ? 4 : l > 0.6 ? 3 : l > 0.2 ? 2 : l > -0.15 ? 1 : 0;
          if (Math.abs(f - 0.5) > 0.4) k = Math.max(0, k - 1);
          if (k === 4 && Math.abs(f - 0.5) > 0.2) k = 3;
          if (cv) k = k >= 3 ? 2 : k >= 1 ? 1 : 0;
          if (ny > 0.8) k = Math.min(k, 1);
          return TT[k];
        });
        const st = p.ry > 5 * s ? 2 : 1, top = p.cy - p.ry * 0.85;
        K.thick(L, p.cx, top, p.cx + p.lean * p.ry * 0.18, top - p.ry * 0.38, st, STEM[1]);
        put(L, p.cx + p.lean * p.ry * 0.18 + (st > 1 ? p.lean : 0), top - p.ry * 0.38, STEM[3]);
        if (st > 1) line(L, p.cx + (side > 0 ? 1 : 0), top, p.cx + (side > 0 ? 1 : 0) + p.lean * p.ry * 0.12, top - p.ry * 0.3, STEM[2]);
        K.commit(fg, L, ink);
      }
      for (let i = 0; i < carved.length; i++) carveFace(carved[i], n, s, R, g.home && i === 0);

      // ---- moon, leaves, guests (fireflies, bats, cat, owl)
      const moonX = Math.round(n * (0.5 - side * (TM.bigMoon ? 0.22 : (g.home ? 0.3 : R.range(0.2, 0.34)))));
      const moonR = (TM.bigMoon ? 7.2 : skyK === 'Dusk' ? 3.6 : 3.1) * s;
      const MOON = [shade(TM.moon, 0.82), TM.moon];
      const leaves = [];
      for (let k = 0; k < 7; k++) leaves.push({ x0: R() * (n + 12), y0: n * R.range(0.06, 0.8), v: R.range(2.5, 5) * s, ph: R.range(0, TAU), c: mix(under(FALL[R.int(0, FALL.length - 1)], 3), TM.key, 0.15), big: k < 5 });
      const flies = guestK === 'Fireflies' ? Array.from({ length: 10 }, () => ({ x: R.range(4, n - 4), y: R.range(H - 6 * s, n - 4), ph: R.range(0, TAU) })) : [];
      const bats = guestK === 'Bats' ? Array.from({ length: 3 }, (_, k) => ({ x0: R() * n, y0: n * R.range(0.08, 0.34), v: (7 + k * 2.5) * s, ph: R() * TAU })) : [];

      const wdir = -side, puffs = [], embers = [], stars = [];
      const smokeC = mix(hx('#a8a0b8'), TM.amb, 0.2);
      const flamePal = patchK === 'Ghost Patch' ? pal(['#4a6a8c', '#74b4d8', '#ace4f8', '#dcfaef', '#f6fffc']) : FLAME;
      const flick = (p, t) => clamp(0.78 + 0.1 * Math.sin(t * 9.1 + p.ph) + 0.07 * Math.sin(t * 15.3 + p.ph * 2) + 0.16 * (K.hash(p.ph * 999 | 0, Math.floor(t * 9), seed) - 0.5) - 0.22 * Math.pow(Math.sin(t * 0.21 + seed), 8), 0, 1);
      const fleshOn = patchK === 'Ghost Patch' ? hx('#7cc8d8') : hx('#d8702c'), fleshOff = under(hx('#6a3a24'), 1), deep = mix(hx('#1e0e14'), TM.amb, 0.25);
      let gustX = 0, gustY = 0, px = -1, py = -1, actCnt = 0;
      const ah = () => K.hash(actCnt++, 91, seed);

      return (t) => {
        // ---- tap & drag interaction
        for (const tp of g.input.taps()) {
          const tx = tp.x * n, ty = tp.y * n;
          let hit = null, bd = Infinity;
          for (const p of carved) { const dd = ((tx - p.cx) / p.rx) ** 2 + ((ty - p.cy) / p.ry) ** 2; if (dd < bd && dd < 1.7) { bd = dd; hit = p; } }
          if (hit) {
            hit.lit = !hit.lit; hit.at = t;
            if (!hit.lit) {
              for (let k = 0; k < 9; k++) puffs.push({ x: hit.cx + (k % 3 - 1) * hit.ry * 0.22, y: hit.cy - hit.ry * 0.85, t0: t + k * 0.16, w: k & 1 });
            } else {
              for (let k = 0; k < 12; k++) embers.push({ x: hit.cx + (ah() - 0.5) * hit.rx, y: hit.cy, vx: (ah() - 0.5) * 14 * s, vy: -10 * s - ah() * 10 * s, t0: t, c: flamePal[3 + (k & 1)] });
            }
          } else if (ty < H + 2) {
            // sky tap: shooting star + startled bat!
            stars.push({ x: tx, y: ty, vx: -side * 34 * s, vy: 12 * s, t0: t });
            embers.push({ x: tx, y: ty, vx: side * 8 * s, vy: -4 * s, t0: t, bat: true });
          } else {
            // ground/pumpkin tap: burst of swirling autumn leaves & golden sparks
            for (let k = 0; k < 10; k++) embers.push({ x: tx, y: ty, vx: (ah() - 0.5) * 18 * s, vy: -9 * s - ah() * 11 * s, t0: t, c: FALL[k % FALL.length], leaf: true });
          }
        }
        if (g.input.down && g.input.inside) {
          const x = g.input.x * n, y = g.input.y * n;
          if (px >= 0) { gustX += clamp((x - px) * 0.6, -5, 5); gustY += clamp((y - py) * 0.4, -4, 4); }
          px = x; py = y;
          // spawn live swirling ember/leaf trail right under pointer
          for (let q = 0; q < 2; q++) embers.push({ x: x + (ah() - 0.5) * 4, y: y + (ah() - 0.5) * 4, vx: gustX * 4 + wdir * 8 * s + (ah() - 0.5) * 6, vy: gustY * 3 - 4 * s, t0: t, c: q ? flamePal[3] : FALL[actCnt % FALL.length], leaf: !q });
        } else { px = -1; }
        gustX *= 0.88; gustY *= 0.88;

        d.set(skyL.d);
        // distant storm flash
        if (TM.storm && Math.pow(Math.max(0, Math.sin(t * 0.9 + seed)), 28) > 0.6) {
          for (let y = 0; y < H; y++) for (let x = 0; x < n; x++) d[y * n + x] = mix(d[y * n + x], TM.moon, 0.25);
        }
        // rising moon
        const my = TM.bigMoon ? H - 2 - 0.1 * n - 0.08 * n * (1 - Math.exp(-t / 60)) : H - 1 - 0.11 * n - 0.22 * n * (1 - Math.exp(-t / 70));
        K.glow(g, moonX, my, moonR * 2.5, TM.moon, 3, TM.bigMoon ? 0.24 : 0.18);
        K.ell(g, moonX, my, moonR, moonR, (x, y, nx) => nx * side > 0.5 ? MOON[0] : MOON[1]);
        // shooting stars from sky taps
        for (let k = stars.length - 1; k >= 0; k--) {
          const st = stars[k], a = t - st.t0; if (a > 0.65) { stars.splice(k, 1); continue; }
          const sx = st.x + st.vx * a, sy = st.y + st.vy * a;
          line(g, sx, sy, sx - st.vx * 0.12, sy - st.vy * 0.12, flamePal[3]);
          put(g, sx, sy, WHITE);
        }
        over(g, fg);

        // guest critters
        if (guestK === 'Black Cat') {
          const cx0 = clamp(Math.round(perchPt.x), 2, n - 7), cy0 = clamp(Math.round(perchPt.y), 4, H - 1);
          K.blit(g, CAT_SPR, cx0, cy0, { a: ink });
          if (Math.sin(t * 1.4 + seed) > -0.75) { put(g, cx0 + 1, cy0 + 1, flamePal[3]); put(g, cx0 + 3, cy0 + 1, flamePal[3]); }
          const wag = Math.round(Math.sin(t * 3.2) * 1.2);
          put(g, cx0 + 5, cy0 + 4 + wag, ink); put(g, cx0 + 5, cy0 + 3 + wag, ink);
        } else if (guestK === 'Barn Owl') {
          const ox0 = clamp(Math.round(perchPt.x), 2, n - 7), oy0 = clamp(Math.round(perchPt.y), 3, H - 2);
          K.blit(g, OWL_SPR, ox0, oy0, { a: mix(straw[1], TM.amb, 0.35) });
          if (Math.sin(t * 1.1 + seed) > -0.8) { put(g, ox0 + 1, oy0 + 1, flamePal[3]); put(g, ox0 + 3, oy0 + 1, flamePal[3]); }
        } else if (guestK === 'Bats') {
          for (const b of bats) {
            const bx = (((b.x0 + wdir * b.v * t) % (n + 10)) + n + 10) % (n + 10) - 5;
            const by = b.y0 + Math.sin(t * 4.5 + b.ph) * 2.5 * s;
            K.blit(g, BAT_SPR[(Math.floor(t * 9 + b.ph) & 1)], bx, by, { a: ink });
          }
        }

        // candlelight pools & flickering carved faces
        for (const p of carved) {
          const fl = flick(p, t), flare = p.lit ? clamp(1 - (t - p.at) / 0.8, 0, 1) : 0, fade = p.lit ? 1 : clamp(1 - (t - p.at) / 0.5, 0, 1);
          if (fade > 0) shine(g, p.glow, flamePal[2], (0.17 + fl * 0.12 + flare * 0.28 + Math.min(0.14, Math.abs(gustX) * 0.03)) * fade);
        }
        for (const p of carved) {
          const fl = flick(p, t), on = p.lit || t - p.at < 0.15;
          for (const h of p.holes) {
            if (!on) { d[h.i] = h.flesh ? fleshOff : deep; continue; }
            if (h.flesh) { d[h.i] = fl > 0.7 ? fleshOn : mix(fleshOn, flamePal[0], 0.4); continue; }
            const v = clamp(fl * 1.4 - h.dd * 0.45, 0, 0.999);
            d[h.i] = flamePal[1 + Math.floor(v * 4)];
          }
        }
        if (guestK === 'Fireflies') {
          for (const f of flies) {
            const on = Math.sin(t * 2.4 + f.ph) > -0.1; if (!on) continue;
            const fx = f.x + Math.sin(t * 1.3 + f.ph) * 3.5 * s + gustX * 1.5, fy = f.y + Math.cos(t * 1.9 + f.ph) * 2 * s;
            put(g, fx, fy, flamePal[4]);
            if (Math.sin(t * 2.4 + f.ph) > 0.55) put(g, fx + 1, fy, flamePal[2]);
          }
        }
        // thicker, more readable rising smoke wisps after a blow-out
        for (let k = puffs.length - 1; k >= 0; k--) {
          const q = puffs[k], a = t - q.t0;
          if (a > 2.8) { puffs.splice(k, 1); continue; }
          if (a < 0) continue;
          const x = q.x + Math.sin(a * 2.6 + k) * 1.5 + (wdir * 2.2 + gustX * 1.5) * a * s, y = q.y - a * 5.5 * s, c = 0.85 - a * 0.28;
          for (const [dx, dy] of q.w ? [[0, 0], [1, 0], [0, -1]] : [[0, 0], [1, 0], [0, -1], [1, -1]]) {
            const xx = Math.round(x + dx), yy = Math.round(y + dy);
            if (xx >= 0 && yy >= 0 && xx < n && yy < n) d[yy * n + xx] = mix(d[yy * n + xx], smokeC, c);
          }
        }
        // interactive embers, leaves & startled bats
        for (let k = embers.length - 1; k >= 0; k--) {
          const e = embers[k], a = t - e.t0; if (a > 1.3) { embers.splice(k, 1); continue; }
          const ex = e.x + e.vx * a + gustX * a * 4, ey = e.y + e.vy * a + (e.bat ? -a * 4 * s : a * a * 10 * s);
          if (e.bat) K.blit(g, BAT_SPR[Math.floor(t * 12) & 1], ex, ey, { a: ink });
          else if (e.leaf) K.blit(g, PP_SMALL[k & 3], ex, ey, { a: e.c, b: shade(e.c, 0.7) });
          else put(g, ex, ey, e.c);
        }
        // dry leaves on the wind
        const wp = t * 1.8 - 1.6 * Math.sin(2 * (0.21 * t + seed)) / 0.84;
        for (let k = 0; k < leaves.length; k++) {
          const L = leaves[k], span = n + 12;
          const x = ((L.x0 + (wdir * L.v * wp) + gustX * 4) % span + span) % span - 6;
          const y = L.y0 + Math.sin(t * 1.1 + L.ph) * 3 * s + Math.sin(t * 2.9 + L.ph) * s + gustY * 1.5;
          const fr = Math.floor(t * 4 + L.ph * 3) % (L.big ? 5 : 4);
          K.blit(g, (L.big ? PP_LEAFS : PP_SMALL)[fr], x, y, { a: L.c, b: shade(L.c, 0.7) }, wdir > 0);
        }
        // Extra shown-only Sky Detail
        if (skySignK === 'Geese Flight') {
          const gx = Math.round(((t * 3.8 * wdir + n) % (n + 16) + (n + 16)) % (n + 16) - 8), gy = Math.round(H * 0.34);
          const fl = ((t * 5) | 0) & 1;
          for (let k = 0; k < 4; k++) {
            const bx = gx - k * 3 * wdir, by = gy + (k === 0 ? 0 : k & 1 ? -k : k);
            if (bx >= 1 && bx < n - 1 && by >= 1 && by < H - 2) {
              put(g, bx, by, ink); put(g, bx - 1, by - fl, ink); put(g, bx + 1, by - fl, ink);
            }
          }
        } else if (skySignK === 'Moon Ring') {
          const rr = moonR + 3.5;
          for (let q = 0; q < 20; q++) {
            const an = q * TAU / 20, rx = Math.round(moonX + Math.cos(an) * rr), ry = Math.round(my + Math.sin(an) * rr);
            if (rx >= 0 && rx < n && ry >= 0 && ry < H) d[ry * n + rx] = mix(d[ry * n + rx], TM.moon, 0.36);
          }
        } else if (skySignK === 'Distant Windmill') {
          const wx = side < 0 ? n - 9 : 8, wy = H - 1;
          rect(g, wx - 1, wy - 7, 3, 7, sil); put(g, wx, wy - 8, sil);
          const ang = t * 0.85;
          for (let k = 0; k < 4; k++) {
            const a = ang + k * Math.PI * 0.5;
            for (let r = 1; r <= 4; r++) put(g, Math.round(wx + Math.cos(a) * r), Math.round(wy - 7 + Math.sin(a) * r), straw[1]);
          }
        } else if (skySignK === 'Starlight Drift') {
          for (let k = 0; k < 5; k++) {
            const sx = Math.round(K.hash(k, 19, seed) * (n - 4) + 2), sy = Math.round(K.hash(k, 23, seed) * (H - 6) + 2);
            const tw = ((t * 4 + k) | 0) % 3 === 0;
            put(g, sx, sy, tw ? WHITE : TM.moon);
            if (tw && sx > 1 && sx < n - 2) { put(g, sx - 1, sy, TM.moon); put(g, sx + 1, sy, TM.moon); }
          }
        }
        // Extra shown-only Field detail
        if (fieldK === 'Low Mist') {
          for (let row = 0; row < 3; row++) {
            const my2 = H + 2 + row * 2, off = Math.round(t * (1.4 + row * 0.4) * wdir);
            for (let x = 0; x < n; x++) if (((x + off + row * 5) & 7) < 4) d[my2 * n + x] = mix(d[my2 * n + x], hx('#c8c4dc'), 0.24 - row * 0.05);
          }
        } else if (fieldK === 'Will-o-Wisps') {
          const wc = hx('#86f0ec');
          for (let k = 0; k < 3; k++) {
            const wx = Math.round(n * (0.2 + k * 0.3) + Math.sin(t * 1.4 + k * 2) * 3.5);
            const wy = Math.round(H + 1 + Math.cos(t * 2.1 + k * 3) * 2.5);
            if (wx >= 1 && wx < n - 1 && wy >= 2 && wy < n - 2) {
              put(g, wx, wy, WHITE); put(g, wx - 1, wy, wc); put(g, wx + 1, wy, wc); put(g, wx, wy - 1, wc);
            }
          }
        } else if (fieldK === 'Hay Bales') {
          const hx0 = exSide > 0 ? n - 10 : 3, hy0 = H + 1;
          rect(g, hx0, hy0, 7, 4, straw[1]); rect(g, hx0, hy0, 7, 1, straw[2]);
          rect(g, hx0 + 2, hy0, 1, 4, straw[0]); rect(g, hx0 + 5, hy0, 1, 4, straw[0]);
        } else if (fieldK === 'Stone Lantern') {
          const lx = exSide > 0 ? n - 7 : 6, ly = H + 4;
          const st0 = hx('#3c3a48'), st1 = hx('#686476');
          rect(g, lx - 1, ly - 5, 3, 5, st0); rect(g, lx - 2, ly - 6, 5, 1, st1); rect(g, lx - 1, ly - 7, 3, 1, st1);
          put(g, lx, ly - 4, ((t * 6) | 0) & 1 ? flamePal[4] : flamePal[3]);
        }
        // Rare Find Tier 1: gleaming Golden Gourd nestled in the foreground with star-glint sparkles!
        if (rf.tier === 1) {
          const gx = side > 0 ? 8 : n - 9, gy = n - 6;
          const g0 = hx('#7a4e0c'), g1 = hx('#c88e1c'), g2 = hx('#f8cb42'), g3 = hx('#fff4a4');
          rect(g, gx - 3, gy - 2, 7, 5, g1); rect(g, gx - 2, gy - 3, 5, 6, g2);
          rect(g, gx - 1, gy - 3, 1, 6, g1); rect(g, gx + 1, gy - 3, 1, 6, g1);
          put(g, gx - 2, gy - 2, g3); put(g, gx, gy - 2, g3);
          put(g, gx, gy - 4, STEM[2]); put(g, gx + 1, gy - 5, STEM[3]);
          // Rotating metallic star glints
          const sp = ((t * 5) | 0) % 4;
          const sx = gx + (sp === 0 ? -2 : sp === 1 ? 2 : sp === 2 ? 0 : 1), sy = gy - (sp === 2 ? 4 : 2);
          put(g, sx, sy, WHITE); put(g, sx - 1, sy, g3); put(g, sx + 1, sy, g3);
        }
        // Rare Find Tier 2: Secret Friendly Ghost bobbing playfully across the pumpkin patch!
        if (rfGhost) {
          const gx = Math.round(clamp(rfGhost.x0 + Math.sin(t * 0.75 + rfGhost.ph) * 11, 5, n - 6));
          const gy = Math.round(rfGhost.y0 + Math.sin(t * 2.4 + rfGhost.ph) * 2.2);
          const gW = hx('#f4f6ff'), gS = hx('#b8c6e8'), gL = hx('#dce4f8');
          const wag = ((t * 6) | 0) & 1;
          // Translucent softly blended halo + crisp pixel bedsheet silhouette
          for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
            const xx = gx + dx, yy = gy + dy;
            if (xx < 0 || xx >= n || yy < 0 || yy >= n) continue;
            if (dy === -3 && Math.abs(dx) > 1) continue;
            if (dy === -2 && Math.abs(dx) > 2) continue;
            if (dy === 3 && ((dx + wag) & 1) === 0) continue;
            const c = dx < 0 ? gW : dx === 2 ? gS : gL;
            d[yy * n + xx] = mix(d[yy * n + xx], c, 0.86);
          }
          // Cute blinking eyes & tiny "o" mouth
          put(g, gx - 1, gy - 1, ink); put(g, gx + 1, gy - 1, ink);
          put(g, gx, gy + 1, hx('#7c88a8'));
        }
      };
    },
  });

  // ================================================================ AUTUMN LEAVES
  const AL_TREES = {
    Maple: { ramp: ['#4a1620', '#8a2420', '#c4421e', '#e86e26', '#f8a83a', '#fde08a'], bark: ['#24181c', '#3e2a28', '#584032', '#7a5a44'], crown: [0.42, 0.3], cy: 0.28, trunk: 5, clump: [4.5, 6.5], alt: ['#5a2414', '#9a4418', '#d0721e', '#eca02c', '#f8c844', '#fdeaa0'] },
    Oak: { ramp: ['#3a1e1a', '#70341c', '#a4501e', '#d0782a', '#eca63e', '#fad480'], bark: ['#221c1c', '#3a302c', '#54483c', '#706250'], crown: [0.56, 0.25], cy: 0.24, trunk: 6.5, clump: [4.2, 6.2], alt: ['#3a2a14', '#68461c', '#9a6a24', '#c4922e', '#e0b444', '#f4dc8a'], ragged: true },
    Birch: { ramp: ['#4a3818', '#806020', '#b48a22', '#dcb030', '#f2d24a', '#fdf0a0'], bark: ['#2a2626', '#8a847e', '#c8c2b8', '#eeeae0'], crown: [0.3, 0.28], cy: 0.25, trunk: 3, clump: [3, 4.5], sparse: 0.25, alt: ['#4a3c18', '#7a6a20', '#aa9a24', '#d2c234', '#ece050', '#fdf6b0'] },
    Willow: { ramp: ['#343418', '#5c581e', '#8c8024', '#c0aa2e', '#e6ce46', '#faf096'], bark: ['#241c18', '#403228', '#5c4a38', '#78624a'], crown: [0.48, 0.28], cy: 0.22, trunk: 5.5, clump: [4, 5.5], weep: true, alt: ['#4a3a18', '#7c5c20', '#b28426', '#deb032', '#f4d24e', '#fcf0a4'] },
    Ginkgo: { ramp: ['#543a10', '#926814', '#cc9818', '#f0c428', '#fce04c', '#fff6a6'], bark: ['#282220', '#483e38', '#685a4e', '#887868'], crown: [0.4, 0.31], cy: 0.26, trunk: 4.5, clump: [4, 5.8], alt: ['#684412', '#a87216', '#dca41c', '#f6ce34', '#ffe662', '#fff8b8'] },
  };
  const AL_TIMES = {
    'Golden Hour': { sky: pal(['#4e5c96', '#6c6aa0', '#9a7896', '#d08e7c', '#eeb070', '#f8d08a']), amb: hx('#40365e'), key: hx('#ffc878'), lit: 0.85, haze: 0.35, sun: 0.62, grass: ['#3a4a28', '#5a6a30', '#7e8636', '#a8a046'] },
    'Crisp Morning': { sky: pal(['#4a82c8', '#5e94d0', '#78a8da', '#94bce0', '#b4d0e4', '#d0e0e6']), amb: hx('#4a5a8a'), key: hx('#fff4dc'), lit: 0.95, haze: 0.28, sun: 0, grass: ['#2e5232', '#447040', '#5e8c4a', '#86aa5a'] },
    'Misty Dawn': { sky: pal(['#666c8a', '#7c809c', '#9494ac', '#aca8ba', '#c2bcc4', '#d6ccc8']), amb: hx('#4a4e6e'), key: hx('#f8e4d0'), lit: 0.68, haze: 0.52, sun: 0.38, grass: ['#2c3a34', '#405244', '#586c52', '#748464'] },
    Twilight: { sky: pal(['#181c44', '#28285c', '#46346e', '#764676', '#b06474', '#de9070']), amb: hx('#201e44'), key: hx('#ffc068'), lit: 0.52, haze: 0.32, sun: 0.45, grass: ['#1e2a28', '#2e4032', '#44583c', '#607248'], dusk: true },
    Sunshower: { sky: pal(['#38567c', '#4c6c90', '#6484a2', '#829eb4', '#a6b8c4', '#ced4d2']), amb: hx('#364c6c'), key: hx('#ffe8a8'), lit: 0.82, haze: 0.36, sun: 0.5, grass: ['#284c32', '#3c6a40', '#54884a', '#7ca658'], rain: true },
  };
  const AL_LEAF = [['ab', 'a.'], ['aa', '.b'], ['ab'], ['a', 'b'], ['.a', 'ba']].map(K.spr);
  const SQUIRREL_SPR = K.spr(['...aa', '..aaa', '.a.aa', 'baaa.', 'ba.a.']);
  const FOX_SPR = K.spr(['a..a..', 'aaa...', '.aaab.', '.aaaab', '.a..a.']);
  const HEDGE_SPR = K.spr(['.aaa.', 'aabba', '.a.a.']);

  // ---- Legendary Autumn Leaves renderer (3 distinct worlds)
  function makeAutumnLeg(leg, g) {
    const R = leg.R, { n, d } = g, s = n / 50, seed = R.int(1, 999);
    let actN = 0; const h01 = () => K.hash(actN++, 61, seed);
    const side = R.sign(), sun = -side;

    if (leg.id === 0) {
      // -------- 1. SINGULARITY GROVE: Astral Black Hole Event Horizon warping space behind a glowing autumn tree
      const accK = wpick(R, [['Solar Amber', 40], ['Crimson Quasar', 32], ['Violet Pulsar', 28]]);
      const bhK = wpick(R, [['Gargantua Tilt', 40], ['Eclipse Core', 32], ['Binary Orbit', 28]]);
      const formK = wpick(R, [['Cliffside Maple', 55], ['Asteroid Bonsai', 45]]);
      T(g, 'Accretion', accK); T(g, 'Singularity', bhK); T(g, 'Tree', formK);
      const AP = {
        'Solar Amber': {
          sky: pal(['#040614', '#080b22', '#101434', '#1a1b44']),
          disc: pal(['#6e1c14', '#ba4218', '#f48624', '#ffd058', '#fff8d4']),
          leaf: pal(['#5c161c', '#a8341c', '#ea7226', '#ffc24a', '#fff4b8']),
          rock: pal(['#0c0c1c', '#18182e', '#2a2640']),
          voidC: hx('#05040d'),
        },
        'Crimson Quasar': {
          sky: pal(['#070514', '#110a24', '#1e1036', '#2e1646']),
          disc: pal(['#661028', '#b82038', '#f24c44', '#ffa468', '#fff2d6']),
          leaf: pal(['#561024', '#a42238', '#e8524c', '#ff9e68', '#ffeed2']),
          rock: pal(['#100b1a', '#20152c', '#362240']),
          voidC: hx('#06030c'),
        },
        'Violet Pulsar': {
          sky: pal(['#060518', '#0d0a2c', '#181244', '#281c5c']),
          disc: pal(['#4e1872', '#9c2cb4', '#ec5ec8', '#ffb488', '#fff6dc']),
          leaf: pal(['#481658', '#8c2a8c', '#dc5498', '#ff9e74', '#fff0c8']),
          rock: pal(['#0e0b22', '#1c1638', '#302454']),
          voidC: hx('#050410'),
        },
      }[accK];
      const bg = K.layer(n), G = Math.round(n * 0.80);
      grad(bg, 0, n, AP.sky);
      const bhx = n * (0.5 + sun * (bhK === 'Eclipse Core' ? 0.04 : 0.14));
      const bhy = n * (bhK === 'Eclipse Core' ? 0.40 : 0.43);
      const reh = (bhK === 'Eclipse Core' ? 6.8 : 6.0) * s;
      const tilt = bhK === 'Gargantua Tilt' ? sun * 0.34 : bhK === 'Binary Orbit' ? -sun * 0.22 : 0;
      const cosT = Math.cos(tilt), sinT = Math.sin(tilt);
      // deep starfield + faint gravitationally lensed star arcs around the black hole
      for (let k = 0; k < 34; k++) {
        const sx = Math.floor(R() * n), sy = Math.floor(R() * n * 0.86);
        if (Math.hypot(sx - bhx, sy - bhy) < reh * 1.65) continue;
        put(bg, sx, sy, k % 4 === 0 ? AP.disc[4] : k % 2 === 0 ? AP.disc[3] : hx('#9ab0dc'));
      }
      // warm ambient accretion glow halo in deep space
      shine(bg, halo(n, bhx, bhy, reh * 3.8, 5, 0.72), AP.disc[1], 0.36);
      // relativistic polar jets for Eclipse Core
      if (bhK === 'Eclipse Core') {
        for (let y = 0; y < n; y++) {
          const dy = Math.abs(y - bhy);
          if (dy < reh * 0.9) continue;
          const w = Math.max(0.5, 2.2 - dy * 0.04);
          for (let dx = -2; dx <= 2; dx++) {
            if (Math.abs(dx) <= w) {
              const xx = Math.round(bhx + dx);
              if (xx >= 0 && xx < n) bg.d[y * n + xx] = mix(bg.d[y * n + xx], dx === 0 ? AP.disc[4] : AP.disc[2], Math.max(0.15, 0.65 - dy * 0.02));
            }
          }
        }
      }
      // Binary Orbit: glowing companion star in open sky away from tree + siphoned plasma bridge!
      let compX = -1, compY = -1;
      if (bhK === 'Binary Orbit') {
        compX = clamp(bhx + sun * 13 * s, 6, n - 6);
        compY = n * 0.16;
        shine(bg, halo(n, compX, compY, 7.5 * s, 4), AP.disc[3], 0.42);
        disc(bg, compX, compY, 2.8 * s, (x, y) => Math.hypot(x - compX, y - compY) < 1.6 * s ? WHITE : AP.disc[4]);
        for (let q = 0; q <= 22; q++) {
          const u = q / 22;
          const bx = compX + (bhx - compX) * u - Math.sin(u * Math.PI) * sun * 4 * s;
          const by = compY + (bhy - compY) * u - Math.sin(u * Math.PI) * 3 * s;
          put(bg, bx, by, u > 0.25 && u < 0.75 ? AP.disc[3] : AP.disc[2]);
        }
      }
      // render Gargantua-style black hole: lensed upper/lower Einstein photon ring + obsidian sphere + front accretion disc
      for (let y = 0; y < n; y++) {
        for (let x = 0; x < n; x++) {
          const dx = x + 0.5 - bhx, dy = y + 0.5 - bhy;
          const rx = dx * cosT + dy * sinT, ry = -dx * sinT + dy * cosT;
          const rr = Math.hypot(dx, dy);
          // 1. Warped upper & lower lensed accretion arches bending over the event horizon
          const archR = Math.hypot(rx * 0.88, ry * 1.02);
          if (archR >= reh * 0.96 && archR <= reh * 1.72 && rr >= reh * 0.92) {
            const u = 1 - (archR - reh * 0.96) / (reh * 0.76);
            const doppler = clamp(0.85 - rx * sun * 0.025, 0.5, 1.2);
            const idx = clamp(Math.floor(u * doppler * 4.5), 0, 4);
            bg.d[y * n + x] = mix(bg.d[y * n + x], AP.disc[idx], clamp(u * 1.35, 0.3, 1));
          }
          // 2. Pitch-tinted obsidian event horizon sphere (never #000000!)
          if (rr < reh * 0.98) {
            bg.d[y * n + x] = AP.voidC;
          } else if (rr < reh * 1.12) {
            // razor-hot Einstein photon ring right around the event horizon!
            bg.d[y * n + x] = (ry < 0 || Math.abs(rx) > reh * 0.5) ? AP.disc[4] : AP.disc[3];
          }
          // 3. Sweeping front equatorial accretion disc crossing in front of the black hole!
          const discE = Math.hypot(rx / (reh * 3.15), (ry - reh * 0.14) / (reh * 0.44));
          if (discE <= 1 && (ry > -reh * 0.12 || Math.abs(rx) > reh * 0.92)) {
            const band = 1 - Math.abs(discE - 0.52) * 2.1;
            if (band > 0) {
              const doppler = clamp(1.05 - rx * sun * 0.022, 0.55, 1.35);
              const streak = Math.sin(discE * 22 + rx * 0.2) * 0.14;
              const v = clamp((band * doppler + streak), 0, 0.999);
              bg.d[y * n + x] = AP.disc[clamp(Math.floor(v * 4.9), 0, 4)];
            }
          }
        }
      }
      // Foreground floating cliff / shattered asteroid island
      const tx = Math.round(n * (0.5 + side * 0.25));
      if (formK === 'Cliffside Maple') {
        for (let y = G - 3; y < n; y++) {
          for (let x = 0; x < n; x++) {
            const edge = side < 0 ? (n * 0.62 - (y - G) * 0.7 + Math.sin(y * 0.5 + seed) * 2) : (n * 0.38 + (y - G) * 0.7 - Math.sin(y * 0.5 + seed) * 2);
            const inside = side < 0 ? x < edge : x > edge;
            const topY = G - 1 + Math.round(Math.sin(x * 0.22 + seed) * 1.5);
            if (inside && y >= topY) {
              const isRim = y === topY || Math.abs(x - edge) < 1.3;
              bg.d[y * n + x] = isRim ? AP.disc[3] : y === topY + 1 ? AP.rock[2] : AP.rock[K.hash(x, y, seed) < 0.2 ? 1 : 0];
            }
          }
        }
      } else {
        // Asteroid Bonsai: sculpted floating basalt rock island + drifting debris shards
        const RL = K.layer(n);
        poly(RL, [tx - 10 * s, G + 1, tx - 4 * s, G - 1, tx + 5 * s, G - 1, tx + 10 * s, G + 1, tx + 6 * s, G + 6 * s, tx - 1 * s, G + 9 * s, tx - 7 * s, G + 5 * s], (x, y) => {
          return y <= G && (x - tx) * sun > -5 * s ? AP.disc[3] : K.hash(x, y, seed) < 0.22 ? AP.rock[2] : AP.rock[1];
        });
        K.commit(bg, RL, AP.voidC);
        // floating orbiting rock shards
        for (const [sx, sy, sr] of [[tx - side * 14 * s, G + 3 * s, 1.8 * s], [tx - side * 19 * s, G - 4 * s, 1.3 * s], [tx + side * 11 * s, G - 5 * s, 1.2 * s]]) {
          disc(bg, sx, sy, sr, AP.rock[2]); put(bg, sx + sun, sy - 1, AP.disc[3]);
        }
      }
      // Sculptural cosmic autumn tree rimlit by the black hole!
      const TB = K.layer(n);
      K.thick(TB, tx, G + 1, tx - side * 3 * s, n * 0.44, 3, AP.rock[0]);
      K.thick(TB, tx - side * 2 * s, n * 0.50, tx - side * 11 * s, n * 0.34, 2, AP.rock[0]);
      K.thick(TB, tx - side * 2 * s, n * 0.46, tx + side * 4 * s, n * 0.28, 1, AP.rock[0]);
      rim(TB, sun, -1, () => AP.disc[3]);
      const CL = K.layer(n);
      for (let k = 0; k < 13; k++) {
        const cx = tx - side * (R.range(-6, 13) * s), cy = n * R.range(0.10, 0.46), r = R.range(3.8, 6.4) * s;
        K.ell(CL, cx, cy, r, r * 0.75, (x, y, ex, ey) => {
          if (ex * ex + ey * ey > 0.64 && K.hash(x, y, seed) < 0.28) return 0;
          // brighter toward the black hole light source!
          const l = ex * sun * 0.55 - ey * 0.32 + (K.hash(x >> 1, y >> 1, seed) - 0.5) * 0.38;
          return AP.leaf[clamp(Math.floor((l + 0.65) * 3.4), 0, 4)];
        });
      }
      K.commit(TB, CL, AP.voidC);
      // Orbiting accretion clots + cosmic leaves spiraling into the singularity!
      const clots = Array.from({ length: 12 }, (_, k) => ({ ang: k * TAU / 12 + R() * 0.4, r: reh * R.range(1.35, 2.75), spd: R.range(1.6, 2.8) * (sun < 0 ? 1 : -1) }));
      const leaves = Array.from({ length: 34 }, () => ({
        x: tx + (R() - 0.5) * 18 * s, y: n * R.range(0.12, 0.55),
        vx: sun * R.range(2, 5) * s, vy: R.range(-2, 3) * s,
        ph: R() * TAU, c: R.pick([AP.leaf[2], AP.leaf[3], AP.leaf[4]]),
      }));
      const waves = [];
      let shake = 0, lastT = 0;
      return (t) => {
        const dt = Math.min(0.2, Math.max(0, t - lastT)); lastT = t;
        for (const tp of g.input.taps()) {
          const tx0 = tp.x * n, ty0 = tp.y * n;
          shake = 1.6;
          waves.push({ x: tx0, y: ty0, t0: t });
          for (let k = 0; k < 10; k++) {
            const L = leaves[(actN++) % leaves.length];
            L.x = tx0 + (h01() - 0.5) * 6; L.y = ty0 + (h01() - 0.5) * 6;
            L.vx = (h01() - 0.5) * 16 * s; L.vy = (h01() - 0.5) * 16 * s;
          }
        }
        shake *= 0.85;
        d.set(bg.d);
        // animated relativistic plasma clots sweeping across the front accretion disc
        for (const cl of clots) {
          const a = cl.ang + t * cl.spd;
          const lx = Math.cos(a) * cl.r * 1.15, ly = Math.sin(a) * cl.r * 0.16 + reh * 0.14;
          const sx = bhx + lx * cosT - ly * sinT, sy = bhy + lx * sinT + ly * cosT;
          if (Math.sin(a) > -0.15 || Math.hypot(sx - bhx, sy - bhy) > reh * 1.05) {
            put(g, sx, sy, Math.sin(a) > 0.35 ? WHITE : AP.disc[4]);
            put(g, sx + cosT, sy + sinT, AP.disc[3]);
          }
        }
        // gently swaying rimlit cosmic tree
        const sh = Math.round(Math.sin(t * 22) * shake * 1.6 + Math.sin(t * 1.2) * 0.5);
        overShift(g, TB, sh, 0);
        // tap gravitational lens pulse ring
        for (let k = waves.length - 1; k >= 0; k--) {
          const w = waves[k], a = t - w.t0; if (a > 0.75) { waves.splice(k, 1); continue; }
          const r = 2 + a * 22 * s;
          for (let q = 0; q < 18; q++) {
            const ang = q * TAU / 18 + a * 2;
            put(g, w.x + Math.cos(ang) * r, w.y + Math.sin(ang) * r, a < 0.25 ? WHITE : AP.disc[3]);
          }
        }
        // live drag micro-gravity well cursor glow
        const hasWell = g.input.down && g.input.inside;
        const wx = hasWell ? g.input.x * n : bhx, wy = hasWell ? g.input.y * n : bhy;
        if (hasWell) {
          for (let q = 0; q < 8; q++) {
            const ang = q * TAU / 8 + t * 5;
            put(g, wx + Math.cos(ang) * 3.5 * s, wy + Math.sin(ang) * 3.5 * s, q & 1 ? WHITE : AP.disc[4]);
          }
        }
        // cosmic autumn leaves spiraling along curved gravity wells into the event horizon!
        for (const L of leaves) {
          const dx = wx - L.x, dy = wy - L.y, dist = Math.hypot(dx, dy) + 0.01;
          const pull = hasWell ? 36 * s : 22 * s, swirl = hasWell ? 28 * s : 16 * s;
          L.vx += ((dx / dist) * pull - (dy / dist) * swirl * sun) * dt * 0.22;
          L.vy += ((dy / dist) * pull + (dx / dist) * swirl * sun) * dt * 0.22;
          L.vx *= 0.96; L.vy *= 0.96;
          L.x += L.vx * dt; L.y += L.vy * dt;
          // swallowed cleanly as they cross the photon ring so the dark event horizon stays razor-clear!
          const distBH = Math.hypot(bhx - L.x, bhy - L.y);
          if ((!hasWell && distBH < reh * 1.32) || L.x < -4 || L.x > n + 4 || L.y < -4 || L.y > n + 4) {
            L.x = tx - side * (h01() * 14 - 4) * s;
            L.y = n * (0.12 + h01() * 0.34);
            L.vx = sun * (3 + h01() * 4) * s; L.vy = (h01() - 0.5) * 4 * s;
            continue;
          }
          if (distBH < reh * 1.55) {
            put(g, L.x, L.y, AP.disc[4]);
          } else {
            K.blit(g, AL_LEAF[Math.floor(t * 3.5 + L.ph) % AL_LEAF.length], L.x, L.y, { a: L.c, b: AP.disc[2] });
          }
        }
      };
    }

    if (leg.id === 1) {
      // -------- 2. ORBITAL ARBORETUM: Futuristic pressurized titanium & glass space station bay overlooking planet & stars
      const orbK = wpick(R, [['Terra Azure', 40], ['Mars Ember', 32], ['Saturnian Ring', 28]]);
      const bayK = wpick(R, [['Hex Viewport', 40], ['Panoramic Dome', 32], ['Airlock Deck', 28]]);
      const podK = wpick(R, [['Hydroponic Pod', 55], ['Zero-G Terrarium', 45]]);
      T(g, 'Orbit', orbK); T(g, 'Bay', bayK); T(g, 'Planter', podK);
      const OP = {
        'Terra Azure': {
          space: pal(['#050816', '#080e24', '#0d1838']),
          planet: pal(['#0e2858', '#1c5098', '#3488cc', '#78ccf2', '#dcf6ff']),
          atmo: hx('#66dcff'),
          hull: pal(['#101828', '#222f46', '#3e5272', '#6e88aa', '#b4cce4']),
          hud: pal(['#1888b8', '#42e2ff', '#d4ffff']),
          leaf: pal(['#661820', '#b83222', '#ee6c28', '#ffae3c', '#ffe88c']),
        },
        'Mars Ember': {
          space: pal(['#070714', '#0e0c22', '#181434']),
          planet: pal(['#44161a', '#862c22', '#c8522c', '#f29048', '#ffe09c']),
          atmo: hx('#ffae58'),
          hull: pal(['#141824', '#283044', '#46526e', '#7686a4', '#bccce0']),
          hud: pal(['#2094b4', '#50e8ff', '#dcfcff']),
          leaf: pal(['#5e1a22', '#ae3820', '#e87c26', '#ffc244', '#fff09c']),
        },
        'Saturnian Ring': {
          space: pal(['#060718', '#0c0e2a', '#161840']),
          planet: pal(['#2e2242', '#5c4266', '#9a7284', '#d4aa9c', '#f6dfc4']),
          atmo: hx('#c8b4ff'),
          hull: pal(['#121626', '#262e46', '#445274', '#7488ae', '#b8cce6']),
          hud: pal(['#8a38c8', '#dc78ff', '#f8d4ff']),
          leaf: pal(['#681a24', '#be3822', '#f07428', '#ffba3e', '#ffec92']),
        },
      }[orbK];
      const bg = K.layer(n), G = Math.round(n * 0.77);
      // 1. Deep space viewport exterior
      grad(bg, 0, G, OP.space);
      for (let k = 0; k < 28; k++) put(bg, Math.floor(R() * n), Math.floor(R() * (G - 3)), k % 4 === 0 ? OP.hud[2] : hx('#c8d8f4'));
      // Glowing curved planet limb rising outside the pressurized viewport!
      const pcx = n * (0.5 + sun * 0.24), pcy = G + 14 * s, pr = 26 * s;
      for (let y = 0; y < G; y++) {
        for (let x = 0; x < n; x++) {
          const dx = x + 0.5 - pcx, dy = y + 0.5 - pcy, rr = Math.hypot(dx, dy);
          if (rr > pr && rr < pr + 3.2 * s) {
            const a = (1 - (rr - pr) / (3.2 * s)) * 0.65;
            bg.d[y * n + x] = mix(bg.d[y * n + x], OP.atmo, a);
          } else if (rr <= pr) {
            const edge = 1 - (pr - rr) / pr;
            const band = Math.sin(dy * 0.45 + dx * 0.14 + seed) * 0.25 + (K.hash(x >> 1, y >> 1, seed) - 0.5) * 0.2;
            if (orbK === 'Terra Azure' && band > 0.22 && edge < 0.88) bg.d[y * n + x] = OP.planet[4];
            else if (edge > 0.88) bg.d[y * n + x] = OP.planet[4];
            else bg.d[y * n + x] = OP.planet[clamp(Math.floor((edge * 1.4 + band + 0.2) * 2.6), 0, 3)];
          }
        }
      }
      if (orbK === 'Saturnian Ring') {
        // sleek solid-banded tilted planetary ring with crisp Cassini gap (zero checkerboard holes!)
        for (let x = 2; x < n - 2; x++) {
          const ry = Math.round(G * 0.50 - (x - n * 0.5) * 0.34 * sun);
          for (let dr = -2; dr <= 2; dr++) {
            const yy = ry + dr; if (yy < 2 || yy >= G - 1) continue;
            if (dr === 1) continue; // crisp dark Cassini division!
            bg.d[yy * n + x] = dr === 0 ? OP.planet[4] : dr === -1 ? OP.planet[3] : OP.planet[2];
          }
        }
      } else if (orbK === 'Mars Ember') {
        disc(bg, n * (0.5 - sun * 0.26), n * 0.22, 2.2 * s, OP.planet[4]);
      }
      // crisp diagonal viewport glass reflection streaks
      for (let q = 0; q < 14; q++) {
        const gx = Math.round(n * 0.16 + q), gy = Math.round(n * 0.12 + q * 1.3);
        if (gx < n && gy < G - 2) bg.d[gy * n + gx] = mix(bg.d[gy * n + gx], WHITE, 0.24);
      }
      // 2. Pressurized titanium deck floor with perspective deck ribs
      for (let y = G; y < n; y++) {
        const z = (y - G) / Math.max(1, n - G);
        for (let x = 0; x < n; x++) {
          const u = ((x - n * 0.5) / (z + 0.35)) * 0.2;
          const seam = Math.abs(u - Math.round(u)) < 0.04;
          bg.d[y * n + x] = y === G ? OP.hull[4] : y === G + 1 ? OP.hud[1] : seam ? OP.hull[0] : OP.hull[z > 0.55 ? 2 : 1];
        }
      }
      // 3. Station Bay bulkhead architecture (Hex Viewport / Panoramic Dome / Airlock Deck)
      if (bayK === 'Hex Viewport') {
        const ch = Math.round(9 * s);
        for (let y = 0; y < G; y++) for (let x = 0; x < n; x++) {
          const dL = x + y, dR = (n - 1 - x) + y;
          const out = dL < ch || dR < ch || x < 3 || x >= n - 3 || y < 3;
          if (out) {
            const rimEdge = dL === ch - 1 || dR === ch - 1 || (x === 2 && y >= ch - 2) || (x === n - 3 && y >= ch - 2) || (y === 2 && x >= ch - 2 && x <= n - ch + 1);
            bg.d[y * n + x] = rimEdge ? OP.hull[4] : OP.hull[1];
          }
        }
        // overhead luminous cyan grow-light gantry bar
        rect(bg, 12 * s, 2, n - 24 * s, 2, OP.hud[2]);
        shine(bg, halo(n, n * 0.5, 5, 14 * s, 4, 0.4), OP.hud[1], 0.18);
      } else if (bayK === 'Panoramic Dome') {
        for (let y = 0; y < G; y++) for (let x = 0; x < n; x++) {
          const rr = Math.hypot((x - n * 0.5) / (n * 0.54), (y - G * 0.88) / (G * 0.86));
          if (rr > 1.0) bg.d[y * n + x] = rr < 1.06 ? OP.hull[4] : OP.hull[1];
        }
        for (const fx of [0.28, 0.5, 0.72]) line(bg, n * 0.5, 1, n * fx, G, OP.hull[3]);
        rect(bg, 0, Math.round(G * 0.45), n, 1, OP.hull[2]);
      } else {
        rect(bg, 0, 0, 5, G, OP.hull[1]); rect(bg, 5, 0, 1, G, OP.hull[4]);
        rect(bg, n - 5, 0, 5, G, OP.hull[1]); rect(bg, n - 6, 0, 1, G, OP.hull[4]);
        rect(bg, 0, 0, n, 4, OP.hull[1]); rect(bg, 0, 4, n, 1, OP.hull[3]);
        const hx0 = side < 0 ? n - 14 : 6;
        rect(bg, hx0, G - 14 * s, 8 * s, 9 * s, OP.hull[0]);
        rect(bg, hx0, G - 14 * s, 8 * s, 1, OP.hud[1]);
        rect(bg, hx0, G - 5 * s, 8 * s, 1, OP.hud[1]);
        for (let r = 0; r < 3; r++) rect(bg, hx0 + 2, G - 12 * s + r * 2, (3 + (r & 1) * 2), 1, r === 1 ? OP.leaf[3] : OP.hud[2]);
      }
      // 4. Interior Planter (Hydroponic Pod vs Zero-G Terrarium) & vibrant autumn tree
      const tx = Math.round(n * (0.5 + side * 0.06));
      const TB = K.layer(n);
      let baseY = G;
      if (podK === 'Hydroponic Pod') {
        const pw = 11 * s;
        poly(bg, [tx - pw, G - 2, tx + pw, G - 2, tx + pw * 0.82, G + 6 * s, tx - pw * 0.82, G + 6 * s], (x, y) => {
          if (y === G - 2) return OP.hull[4];
          if (y === G + 1) return OP.hud[2];
          return (x - tx) * sun > 2 ? OP.hull[3] : OP.hull[2];
        });
        shine(bg, halo(n, tx, G + 1, 9 * s, 3, 0.35), OP.hud[1], 0.22);
        baseY = G - 2;
      } else {
        // Zero-G Terrarium: crisp deck emitter + clear air gap with glowing maglev rings supporting hovering soil pod!
        rect(bg, tx - 8 * s, G + 1, 16 * s, 3, OP.hull[2]);
        rect(bg, tx - 6 * s, G, 12 * s, 1, OP.hud[2]);
        // crisp floating maglev containment rings in the air gap
        rect(bg, tx - 5 * s, G - 3, 10 * s, 1, OP.hud[1]);
        rect(bg, tx - 3 * s, G - 5, 6 * s, 1, OP.hud[2]);
        baseY = Math.round(G - 9.5 * s);
        K.ell(TB, tx, baseY + 1.8 * s, 6.2 * s, 2.8 * s, (x, y, nx, ny) => ny < -0.2 ? OP.hull[4] : ny < 0.4 ? OP.hull[2] : OP.hull[1]);
        rect(TB, tx - 6 * s, baseY + 3.5 * s, 12 * s, 1, OP.hud[2]);
      }
      // Vivid golden-crimson autumn tree inside the pressurized bay!
      const trunkTop = baseY - (podK === 'Zero-G Terrarium' ? 11 : 15) * s;
      K.thick(TB, tx, baseY + 1, tx - side * 2 * s, trunkTop, 3, hx('#2a1d24'));
      K.thick(TB, tx - side * 1.5 * s, trunkTop + 4 * s, tx - side * 9 * s, trunkTop - 3 * s, 2, hx('#2a1d24'));
      K.thick(TB, tx - side * 1 * s, trunkTop + 3 * s, tx + side * 7 * s, trunkTop - 2 * s, 1, hx('#2a1d24'));
      rim(TB, sun, -1, () => OP.leaf[3]);
      const CL = K.layer(n);
      for (let k = 0; k < 14; k++) {
        const cx = tx + R.range(-12, 12) * s, cy = trunkTop + R.range(-9, 5) * s, r = R.range(3.8, 6.2) * s;
        K.ell(CL, cx, cy, r, r * 0.78, (x, y, ex, ey) => {
          if (ex * ex + ey * ey > 0.65 && K.hash(x, y, seed) < 0.28) return 0;
          const l = -ey * 0.55 + ex * sun * 0.35 + (K.hash(x >> 1, y >> 1, seed) - 0.5) * 0.4;
          return OP.leaf[clamp(Math.floor((l + 0.7) * 3.5), 0, 4)];
        });
      }
      K.commit(TB, CL, hx('#120c18'));
      // low-G floating leaves inside bay + exterior orbital probes
      const leaves = Array.from({ length: 30 }, () => ({
        x: R.range(6, n - 6), y: R.range(7, G - 2),
        vx: (R() - 0.5) * 4 * s, vy: R.range(0.8, 2.4) * s,
        ph: R() * TAU, c: R.pick([OP.leaf[2], OP.leaf[3], OP.leaf[4]]),
      }));
      const probes = [];
      let shake = 0, pulseT = -9, lastT = 0;
      return (t) => {
        const dt = Math.min(0.2, Math.max(0, t - lastT)); lastT = t;
        for (const tp of g.input.taps()) {
          const tx0 = tp.x * n, ty0 = tp.y * n;
          shake = 1.5; pulseT = t;
          if (ty0 < G * 0.45) probes.push({ x: tx0, y: ty0, vx: -sun * 28 * s, t0: t });
          for (let k = 0; k < 10; k++) {
            const L = leaves[(actN++) % leaves.length];
            L.x = clamp(tx0, 6, n - 6); L.y = clamp(ty0, 6, G - 2);
            L.vx = (h01() - 0.5) * 16 * s; L.vy = (h01() - 0.5) * 14 * s;
          }
        }
        shake *= 0.84;
        d.set(bg.d);
        // distant orbital shuttle crossing the exterior space viewport
        const sx = (((t * 5.5 * s + seed) % (n - 12)) + 6), sy = Math.round(n * 0.16 + Math.sin(t * 0.6) * 2);
        if (bg.d[sy * n + Math.round(sx)] === OP.space[0] || bg.d[sy * n + Math.round(sx)] === OP.space[1]) {
          put(g, sx, sy, OP.hud[2]); put(g, sx - 1, sy, OP.hull[4]);
        }
        // tap-launched thruster probe streaks outside the viewport
        for (let k = probes.length - 1; k >= 0; k--) {
          const prb = probes[k], a = t - prb.t0; if (a > 0.8) { probes.splice(k, 1); continue; }
          const px1 = prb.x + prb.vx * a;
          line(g, px1, prb.y, px1 - prb.vx * 0.14, prb.y, OP.hud[1]);
          put(g, px1, prb.y, WHITE);
        }
        // gentle Zero-G bobbing or tap-shake on the autumn tree
        const bobY = podK === 'Zero-G Terrarium' ? Math.round(Math.sin(t * 2.2) * 1.1) : 0;
        const shX = Math.round(Math.sin(t * 20) * shake * 1.5);
        overShift(g, TB, shX, bobY);
        // pulsing cyan gravity-stabilizer field on tap or Zero-G idle
        if (t - pulseT < 0.65) {
          const r = 4 + (t - pulseT) * 24 * s;
          for (let q = 0; q < 14; q++) {
            const ang = q * TAU / 14;
            put(g, tx + Math.cos(ang) * r, baseY + Math.sin(ang) * r * 0.45, OP.hud[2]);
          }
        }
        // blinking titanium bulkhead telemetry LEDs
        const ledOn = (Math.floor(t * 2.4) & 1) === 0;
        put(g, 3, G - 4, ledOn ? OP.hud[2] : OP.hud[0]);
        put(g, n - 4, G - 4, ledOn ? OP.leaf[3] : OP.hud[1]);
        // live cyan tractor-beam field on hold/drag!
        const tract = g.input.down && g.input.inside;
        const mx = g.input.x * n, my = g.input.y * n;
        if (tract) {
          for (let q = 0; q < 10; q++) {
            const ang = q * TAU / 10 + t * 4;
            put(g, mx + Math.cos(ang) * 4 * s, my + Math.sin(ang) * 4 * s, q & 1 ? WHITE : OP.hud[2]);
          }
        }
        // low-gravity floating autumn leaves inside the pressurized cabin
        for (const L of leaves) {
          if (tract) {
            const dx = mx - L.x, dy = my - L.y, dist = Math.hypot(dx, dy) + 0.1;
            L.vx += ((dx / dist) * 22 - (dy / dist) * 16) * dt * 0.4;
            L.vy += ((dy / dist) * 22 + (dx / dist) * 16) * dt * 0.4;
          } else {
            L.vx += (Math.sin(t * 1.4 + L.ph) * 2.5 * s - L.vx) * 0.08;
            L.vy += ((podK === 'Zero-G Terrarium' ? Math.cos(t * 1.2 + L.ph) * 1.8 : 2.0) * s - L.vy) * 0.08;
          }
          L.x += L.vx * dt; L.y += L.vy * dt;
          if (L.x < 5) { L.x = 5; L.vx = Math.abs(L.vx); }
          if (L.x > n - 6) { L.x = n - 6; L.vx = -Math.abs(L.vx); }
          if (L.y < 6) { L.y = 6; L.vy = Math.abs(L.vy); }
          if (L.y > G + 2) { L.y = 7 + h01() * 10; L.x = tx + (h01() - 0.5) * 20 * s; }
          K.blit(g, AL_LEAF[Math.floor(t * 3 + L.ph) % AL_LEAF.length], L.x, L.y, { a: L.c, b: OP.leaf[1] });
        }
      };
    }

    // -------- 3. INFRARED PRISM: Aerochrome false-colour photography (teal sky, luminous coral-pink crown)
    const filmK = wpick(R, [['Aerochrome Pink', 40], ['Crimson Cyan', 32], ['Ultraviolet Gold', 28]]);
    const lensK = wpick(R, [['Sun Flare', 40], ['Halation Ring', 32], ['Mirror Pool', 28]]);
    const treeFormK = wpick(R, [['Spreading Oak', 55], ['Twin Birch', 45]]);
    T(g, 'Film', filmK); T(g, 'Lens', lensK); T(g, 'Tree', treeFormK);
    const IP = {
      'Aerochrome Pink': { sky: pal(['#081828', '#0e283e', '#163e58', '#225874', '#387892']), ground: pal(['#2c1028', '#521a40', '#862a58', '#ba4272']), crown: pal(['#561030', '#9c1c4e', '#dc346c', '#ff6494', '#ffa4c2', '#ffe0ec']), trunk: pal(['#161224', '#2c243c', '#4c3e5a']), ink: hx('#100a1c'), flare: hx('#ff94be') },
      'Crimson Cyan': { sky: pal(['#061c24', '#0c303a', '#144854', '#226670', '#38868c']), ground: pal(['#38101c', '#661a2c', '#9c283c', '#ce4450']), crown: pal(['#5c121a', '#a81e28', '#e4383a', '#ff6a5c', '#ffa68c', '#ffe2d2']), trunk: pal(['#161620', '#2e2a36', '#4c4654']), ink: hx('#100c14'), flare: hx('#ffae88') },
      'Ultraviolet Gold': { sky: pal(['#120828', '#201044', '#341c64', '#4e2c84', '#7044a4']), ground: pal(['#261438', '#442058', '#6e3278', '#a04e98']), crown: pal(['#662448', '#a83c66', '#e06678', '#ff9e78', '#ffd494', '#fff6cc']), trunk: pal(['#1c122c', '#36244c', '#583e72']), ink: hx('#10081e'), flare: hx('#ffe29c') },
    }[filmK];
    const bg = K.layer(n), G = Math.round(n * (lensK === 'Mirror Pool' ? 0.66 : 0.76));
    grad(bg, 0, G, IP.sky);
    for (let y = G; y < n; y++) for (let x = 0; x < n; x++) {
      const z = (y - G) / (n - G);
      bg.d[y * n + x] = lensK === 'Mirror Pool'
        ? mix(IP.sky[clamp(Math.floor((1 - z) * 4), 0, 4)], IP.crown[2], 0.15)
        : IP.ground[clamp(Math.floor((1 - z * 0.6) * 3) + (K.hash(x, y, seed) < 0.15 ? 1 : 0), 0, 3)];
    }
    const TB = K.layer(n), tx = Math.round(n * (0.5 + side * 0.16));
    if (treeFormK === 'Twin Birch') {
      K.thick(TB, tx - 3 * s, G + 1, tx - 5 * s, n * 0.25, 2, IP.trunk[2]);
      K.thick(TB, tx + 3 * s, G + 1, tx + 5 * s, n * 0.28, 2, IP.trunk[2]);
    } else {
      K.thick(TB, tx, G + 2, tx - side * 2 * s, n * 0.34, 4, IP.trunk[1]);
      K.thick(TB, tx - side * 2 * s, n * 0.4, tx - side * 12 * s, n * 0.28, 2, IP.trunk[1]);
    }
    const CL = K.layer(n);
    const clumps = treeFormK === 'Twin Birch' ? 12 : 16;
    for (let k = 0; k < clumps; k++) {
      const cx = tx + R.range(-15, 15) * s, cy = n * R.range(0.08, 0.42), r = R.range(4.2, 7.2) * s;
      K.ell(CL, cx, cy, r, r * 0.82, (x, y, ex, ey) => {
        if (ex * ex + ey * ey > 0.65 && K.hash(x, y, seed) < 0.28) return 0;
        const l = -ey * 0.5 + ex * sun * 0.38 + (K.hash(x >> 1, y >> 1, seed) - 0.5) * 0.45;
        return IP.crown[clamp(Math.floor((l + 0.72) * 3.8), 1, 5)];
      });
    }
    K.commit(TB, CL, IP.ink);
    if (lensK === 'Halation Ring') shine(bg, halo(n, tx, n * 0.28, 22 * s, 5), IP.crown[3], 0.32);
    if (lensK === 'Mirror Pool') {
      // upside-down wavy infrared reflection of the pink crown in the dark pool!
      for (let y = G; y < n; y++) {
        const sy = Math.round(G - (y - G) * 1.15);
        if (sy < 0 || sy >= G) continue;
        for (let x = 0; x < n; x++) {
          const rx = clamp(Math.round(x + Math.sin(y * 0.9) * 1.2), 0, n - 1);
          const c = TB.d[sy * n + rx];
          if (c) bg.d[y * n + x] = mix(bg.d[y * n + x], c, 0.65);
        }
      }
    }
    const leaves = Array.from({ length: 34 }, () => ({ x: R() * n, y: R() * G, vx: 0, vy: R.range(3, 6) * s, ph: R() * TAU, c: R.pick([IP.crown[3], IP.crown[4], IP.crown[5]]) }));
    let gx = 0, shake = 0, lastT = 0;
    return (t) => {
      const dt = Math.min(0.2, Math.max(0, t - lastT)); lastT = t;
      for (const tp of g.input.taps()) {
        shake = 1.6;
        const tx0 = tp.x * n, ty0 = tp.y * n;
        for (let k = 0; k < 12; k++) { const L = leaves[(actN++) % leaves.length]; L.x = tx0; L.y = ty0; L.vx = (h01() - 0.5) * 18 * s; L.vy = -8 * s - h01() * 8 * s; }
      }
      if (g.input.down && g.input.inside) gx += clamp((g.input.x * n - n * 0.5) * 0.08, -2.5, 2.5);
      gx *= 0.88; shake *= 0.84;
      d.set(bg.d);
      const sh = Math.round(Math.sin(t * 20) * shake * 1.6 + Math.sin(t * 1.1) * 0.5);
      overShift(g, TB, sh, 0);
      if (lensK === 'Sun Flare') {
        const sx = n * (0.5 + sun * 0.36);
        for (let r = 0; r < 3; r++) line(g, sx, 2, sx - sun * (18 + r * 12) * s + Math.sin(t * 0.9 + r) * 2, G + 4, (x, y) => {
          if (x >= 0 && y >= 0 && x < n && y < n) d[y * n + x] = mix(d[y * n + x], IP.flare, 0.28);
        });
      }
      for (const L of leaves) {
        L.vx += ((sun * 2.5 + gx * 3.2) * s - L.vx) * 0.09; L.vy += (3.2 * s - L.vy) * 0.09;
        L.x += L.vx * dt; L.y += L.vy * dt;
        if (L.y > n - 2) { L.y = 3 + h01() * n * 0.25; L.x = tx + (h01() - 0.5) * 22 * s; L.vy = 2.6 * s; }
        if (L.x < -3) L.x += n + 6; if (L.x > n + 3) L.x -= n + 6;
        const ox = Math.cos(t * 2.6 + L.ph) * 2.2 * s;
        K.blit(g, AL_LEAF[Math.floor(t * 3 + L.ph) % AL_LEAF.length], L.x + ox, L.y, { a: L.c, b: IP.crown[2] });
      }
    };
  }

  add({
    name: 'Autumn Leaves', countTraits: ["Visitor","Ground","Rare Find"], seed: 0, sizes: [50], fps: 12,
    interactive: 'Tap the tree to shake down leaves or tap the pile to pop them up; drag to swirl a wind vortex.',
    recipe: 'A maple, oak, birch, weeping willow or golden ginkgo in full autumn colour beside a park bench, winding path, stone bridge, Victorian lamp or picnic blanket, in golden hour, crisp morning, misty dawn, twilight or sunshower. Leaves spiral down and heap up while squirrels, songbirds, hedgehogs or a red fox visit. Tap to shake the tree or pop the pile; drag to sweep a swirling autumn vortex. In homage to the Leaf Heap collection from Drop 04.',
    make(R, U, g) {
      const leg = legOf(g, 'Autumn Leaves', ['Singularity Grove', 'Orbital Arboretum', 'Infrared Prism']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');
      if (leg) return makeAutumnLeg(leg, g);

      const { n, d } = g, s = n / 50, seed = R.int(1, 999);
      const rf = rareOf(g, 'Autumn Leaves', 'Golden Maple Leaf', 'Meadow Fawn');
      const E = extraOf(g, 'Autumn Leaves');
      const treeK = wchoose(R, g, 'Maple', [['Maple', 34], ['Oak', 26], ['Birch', 22], ['Willow', 10], ['Ginkgo', 8]]);
      const timeK = wchoose(R, g, 'Golden Hour', [['Golden Hour', 36], ['Crisp Morning', 26], ['Misty Dawn', 16], ['Twilight', 12], ['Sunshower', 10]]);
      const setK = wchoose(R, g, 'Park Bench', [['Park Bench', 34], ['Winding Path', 24], ['Stone Bridge', 18], ['Lamp & Bench', 14], ['Picnic Blanket', 10]]);
      const visK = wchoose(R, g, 'Leaf Pile', [['Leaf Pile', 40], ['Squirrel', 26], ['Songbirds', 18], ['Hedgehog', 10], ['Red Fox', 6]]);
      const side = g.home ? -1 : R.sign(), sun = -side;
      const gndK = g.home ? 'Open Lawn' : wpick(E, [['Open Lawn', 22], ['Toadstools', 22], ['Park Signpost', 20], ['Fallen Log', 18], ['Rain Puddle', 18]]);
      const skyK2 = g.home ? 'Clear' : wpick(E, [['Clear', 24], ['Migrating Flock', 22], ['Soft Clouds', 20], ['Dandelion Seeds', 18], ['Distant Steeple', 16]]);
      T(g, 'Tree', treeK); T(g, 'Light', timeK); T(g, 'Setting', setK); T(g, 'Visitor', visK);
      T(g, 'Ground', gndK); T(g, 'Horizon', skyK2); T(g, 'Rare Find', rf.label);
      const rfLeafPh = rf.tier === 1 ? rf.R.range(0, TAU) : 0;
      const rfDeerSide = rf.tier === 2 ? (rf.R.bool() ? 1 : -1) : 1;

      const TR = AL_TREES[treeK], TM = AL_TIMES[timeK], sky = TM.sky, low = sky[sky.length - 1];
      const under = (c, k, m = 6) => mix(c, TM.amb, (1 - TM.lit) * (0.8 - k / m * 0.7) + 0.06);
      const LV = pal(TR.ramp).map((c, k) => mix(under(c, k), TM.key, k * 0.03));
      const LV2 = pal(TR.alt).map((c, k) => mix(under(c, k), TM.key, k * 0.03));
      const BARK = pal(TR.bark).map((c, k) => under(c, k, 4));
      const GR = pal(TM.grass).map((c, k) => under(c, k, 4)), ink = mix(LV[0], TM.amb, 0.25);
      const G = Math.round(n * (g.home ? 0.76 : R.range(0.72, 0.8)));

      // ---- background: sky, rainbow on sunshower, far trees, grass, path/stream
      const bg = K.layer(n);
      grad(bg, 0, G, sky);
      if (TM.sun) K.glow(bg, n * (0.5 + sun * 0.4), G - n * 0.1, 24 * s, TM.key, 5, TM.sun * 0.5);
      if (TM.rain) {
        // faint dithered sunshower rainbow arc!
        const rcx = n * (0.5 + sun * 0.28), rcy = G + 6 * s;
        const RB = pal(['#d8685a', '#e8b254', '#72b898', '#6892cc']);
        for (let y = 0; y < G; y++) for (let x = 0; x < n; x++) {
          const dist = Math.hypot(x - rcx, y - rcy) - 22 * s;
          if (dist >= 0 && dist < 4 * s && X.dith4(x, y) > 0.35) bg.d[y * n + x] = mix(bg.d[y * n + x], RB[Math.floor(dist / s) & 3], 0.32);
        }
      }
      const farA = mix(low, TM.amb, 0.38), farB = mix(mix(low, LV[3], 0.25), TM.amb, 0.32);
      for (let k = 0, x = -4; x < n + 6; k++) {
        const r = (3 + 3 * K.hash(k, 1, seed)) * s, h = (6 + 6 * K.hash(k, 2, seed)) * s, c = K.hash(k, 3, seed) < 0.4 ? farB : farA;
        K.ell(bg, x, G - h + r, r * 1.1, r, (xx, yy, ex, ey) => ex * sun > 0.4 && ey < 0 ? mix(c, TM.key, 0.12) : c);
        rect(bg, x - r * 1.1, G - h + r, r * 2.2, h - r + 1, c);
        x += r * 1.6 + K.hash(k, 4, seed) * 2;
      }
      for (let y = G - 2; y < G; y++) for (let x = 0; x < n; x++) bg.d[y * n + x] = mix(bg.d[y * n + x], mix(low, TM.amb, 0.5), 0.38);
      for (let y = G; y < n; y++) for (let x = 0; x < n; x++) {
        const z = (y - G) / (n - G);
        let c = (y === G ? GR[3] : z < 0.35 ? GR[2] : GR[1]);
        if (K.hash(x >> 1, y, seed) < 0.12) c = GR[z < 0.35 ? 3 : 2];
        if (K.hash(x, y, seed + 1) < 0.08) c = GR[0];
        bg.d[y * n + x] = mix(c, low, (1 - z) * TM.haze * 0.45);
      }
      const PATH = pal(['#7a6a5a', '#a8927a', '#c8b498']).map((c, k) => under(c, k, 3));
      const pathX = n * (0.5 + sun * (g.home ? 0.2 : R.range(0.1, 0.24)));
      if (setK === 'Winding Path') {
        for (let y = G; y < n; y++) {
          const z = (y - G) / (n - G), cx = pathX + Math.sin(z * 2.2 + seed) * 4 * s * z - sun * (1 - z) * 6 * s, w = (2 + z * 14) * s;
          for (let x = Math.max(0, Math.floor(cx - w)); x < Math.min(n, Math.ceil(cx + w)); x++) {
            bg.d[y * n + x] = mix(K.hash(x, y, seed) < 0.15 ? PATH[0] : (x + y) % 5 === 0 ? PATH[2] : PATH[1], low, (1 - z) * TM.haze * 0.45);
          }
        }
      } else if (setK === 'Stone Bridge') {
        // blue-gold stream running under the stone arch
        const WAT = pal(['#2c486c', '#486c92', '#829eb4', '#d8b482']).map((c, k) => mix(c, TM.amb, (1 - TM.lit) * 0.35));
        for (let y = G; y < n; y++) {
          const z = (y - G) / (n - G), cx = pathX - sun * (1 - z) * 5 * s, w = (4.5 + z * 10) * s;
          for (let x = Math.max(0, Math.floor(cx - w)); x < Math.min(n, Math.ceil(cx + w)); x++) {
            const e = Math.abs(x - cx) / w;
            bg.d[y * n + x] = e > 0.88 ? PATH[0] : ((x + y * 2) % 7 === 0 ? WAT[3] : e < 0.35 ? WAT[2] : WAT[1]);
          }
        }
      }

      // ---- tree: distinct silhouettes for Maple, Oak, Birch, Willow, Ginkgo
      const tx = Math.round(n * (0.5 + side * (g.home ? 0.2 : R.range(0.16, 0.24)))), tw = TR.trunk * s;
      const C = { x: tx - side * n * 0.04, y: n * TR.cy, rx: n * TR.crown[0], ry: n * TR.crown[1] };
      const TB = K.layer(n), crownLow = C.y + C.ry * 0.85;
      K.ell(bg, tx - sun * 8 * s, G + 3 * s, C.rx * 0.88, 2.5 * s, (x, y) => mix(bg.d[y * n + x], TM.amb, 0.4));
      const trunkTop = crownLow - 4 * s, lean = side * -1.5 * s;
      const drawTrunk = (ox, scaleW) => {
        for (let y = Math.floor(trunkTop); y <= G + 1; y++) {
          const v = (y - trunkTop) / Math.max(1, G + 1 - trunkTop), w = tw * scaleW * (0.62 + 0.38 * v) + (y > G - 2 ? 1.5 : 0), cx = tx + ox + lean * (1 - v);
          for (let x = Math.round(cx - w / 2); x < Math.round(cx + w / 2); x++) {
            const u = (x + 0.5 - (cx - w / 2)) / Math.max(1, w), lu = sun > 0 ? u : 1 - u;
            let c = lu > 0.72 ? BARK[3] : lu > 0.3 ? BARK[2] : BARK[1];
            if (treeK === 'Birch') c = lu > 0.3 ? (K.hash(x, y >> 1, seed) < 0.2 || (y + (x & 1)) % 7 === 0 ? BARK[0] : lu > 0.6 ? BARK[3] : BARK[2]) : BARK[1];
            else if (K.hash(x, y >> 1, seed) < 0.18) c = BARK[Math.max(0, BARK.indexOf(c) - 1)];
            put(TB, x, y, c);
          }
        }
      };
      drawTrunk(0, 1);
      if (treeK === 'Birch' && !g.home) drawTrunk(-side * 4 * s, 0.72); // twin birch stem!

      const clumps = [];
      const sp = TR.clump[1] * s * 1.25;
      for (let gy = C.y - C.ry; gy <= C.y + C.ry; gy += sp * 0.75) for (let gx = C.x - C.rx; gx <= C.x + C.rx; gx += sp) {
        const x = gx + R.range(-0.4, 0.4) * sp + ((Math.round(gy / sp) & 1) ? sp / 2 : 0), y = gy + R.range(-0.3, 0.3) * sp;
        const e = ((x - C.x) / C.rx) ** 2 + ((y - C.y) / C.ry) ** 2;
        if (e > (TR.ragged ? 1.12 : 1) || x < -4 || x > n + 4) continue;
        clumps.push({ x, y, r: R.range(TR.clump[0], TR.clump[1]) * s, sh: R.int(-1, 1), L: R.bool(treeK === 'Oak' ? 0.25 : 0.32) ? LV2 : LV });
      }
      const tips = clumps.filter(b => b.y > C.y - C.ry * 0.2);
      for (let k = 0; k < Math.min(6, tips.length); k++) {
        const b = tips[Math.floor(R() * tips.length)];
        K.thick(TB, tx + lean * 0.2, trunkTop + 2, b.x, b.y, k < 3 && treeK !== 'Birch' ? 2 : 1, BARK[1]);
      }
      clumps.sort((a, b) => a.y - b.y);
      const CL = K.layer(n);
      for (const b of clumps) {
        K.ell(CL, b.x, b.y, b.r, b.r * (TR.ragged ? 0.74 : 0.82), (x, y, ex, ey) => {
          const e = ex * ex + ey * ey, hs = K.hash(x >> 1, y >> 1, seed + 5);
          if (e > (TR.ragged ? 0.54 : 0.62) && K.hash(x, y, seed + 9) < 0.3 + (TR.sparse || 0)) return 0;
          const gl = ((x - C.x) / C.rx) * sun * 0.35 - ((y - C.y) / C.ry) * 0.45;
          const l = -ey * 0.55 + ex * sun * 0.35 + gl + (hs - 0.5) * 0.55 + b.sh * 0.18;
          return b.L[l > 0.7 ? 5 : l > 0.3 ? 4 : l > -0.05 ? 3 : l > -0.45 ? 2 : 1];
        });
      }
      if (TR.weep) {
        // cascading golden willow tendrils hanging down!
        for (let k = 0; k < 14; k++) {
          const fx = C.x - C.rx * 0.85 + k * (C.rx * 1.7 / 13), fy = C.y + C.ry * 0.2 + R.range(-2, 4) * s, len = R.range(10, 17) * s;
          for (let q = 0; q < len; q++) {
            const yy = fy + q; if (yy > G - 3) break;
            const xx = fx + Math.sin(q * 0.3 + k) * 0.9;
            put(CL, xx, yy, LV[clamp(Math.floor((1 - q / len) * 3.5) + 2, 1, 5)]);
          }
        }
      }
      K.commit(TB, CL, ink);
      let topY = n, botY = 0; for (const b of clumps) { topY = Math.min(topY, b.y - b.r); botY = Math.max(botY, b.y + b.r); }

      // ---- setting props: Bench, Lamp & Bench, Stone Bridge, Picnic Blanket, or Winding Path
      const BN = K.layer(n), WOOD = pal(['#3a2418', '#6a4024', '#93603a', '#b8844e']).map((c, k) => under(c, k, 4)), IRON = mix(hx('#1e1c24'), TM.amb, 0.3);
      const hasBench = setK === 'Park Bench' || setK === 'Lamp & Bench';
      const bw = Math.round(20 * s), bx = Math.round(n * (0.5 - side * 0.2) - bw / 2), seatY = G - Math.round(5 * s);
      let lampHalo = null, lampPt = null;
      if (hasBench) {
        K.ell(bg, bx + bw / 2 - sun * 3 * s, G + 1.5 * s, bw * 0.55, 1.6 * s, (x, y) => mix(bg.d[y * n + x], TM.amb, 0.45));
        for (const lx of [bx + 1, bx + bw - 3]) { rect(BN, lx, seatY, 2, G - seatY + 1, IRON); rect(BN, lx, seatY - 8 * s, 1, 8 * s, IRON); }
        for (const [y, h] of [[seatY - 8 * s, 2], [seatY - 5 * s, 2]]) { rect(BN, bx - 1, y, bw + 2, h, WOOD[2]); rect(BN, bx - 1, y, bw + 2, 1, WOOD[3]); }
        rect(BN, bx - 2, seatY - 1, bw + 4, 1, WOOD[3]); rect(BN, bx - 2, seatY, bw + 4, 1, WOOD[2]); rect(BN, bx - 2, seatY + 1, bw + 4, 1, WOOD[1]);
        for (const ax of [bx - 1, bx + bw]) { rect(BN, ax, seatY - 3 * s, 1, 3 * s, IRON); put(BN, ax + (ax < bx ? -1 : 1), seatY - 3 * s, IRON); }
        rim(BN, sun, 0, c => c === IRON ? mix(IRON, TM.key, 0.25) : c);
      }
      if (setK === 'Lamp & Bench' || TM.dusk) {
        const lx = clamp(Math.round(n * (0.5 + sun * 0.38)), 4, n - 5), ly = Math.round(G - 22 * s);
        rect(BN, lx, ly + 3, 1, G - ly - 1, IRON);
        rect(BN, lx - 2, ly - 1, 5, 1, IRON); rect(BN, lx - 2, ly + 3, 5, 1, IRON);
        const litLamp = TM.dusk || timeK === 'Misty Dawn' || timeK === 'Golden Hour';
        const LP = litLamp ? pal(['#e89434', '#ffd068', '#fff4c4']) : pal(['#7a8aa4', '#a0b0c8', '#ccd6e4']);
        rect(BN, lx - 1, ly, 3, 3, LP[0]); put(BN, lx, ly + 1, LP[2]); put(BN, lx, ly, LP[1]);
        if (litLamp) { lampPt = { x: lx, y: ly + 1 }; lampHalo = halo(n, lx, ly + 1, 13 * s, 4); }
      } else if (setK === 'Stone Bridge') {
        const ST = pal(['#565460', '#7e7c86', '#a8a4aa', '#ccc6c4']).map((c, k) => under(c, k, 4));
        const brX = Math.round(pathX), brW = Math.round(13 * s);
        for (let x = brX - brW; x <= brX + brW; x++) {
          const u = (x - brX) / brW, ay = Math.round(G - 1 - (1 - u * u) * 5 * s);
          for (let y = ay - 3; y <= ay + 3; y++) {
            const underArch = y > ay + 1 && Math.abs(u) < 0.68;
            if (underArch) continue;
            put(BN, x, y, y === ay - 3 ? ST[3] : ((x + y) % 5 === 0 ? ST[0] : ST[1 + (y < ay ? 1 : 0)]));
          }
        }
      } else if (setK === 'Picnic Blanket') {
        const px0 = Math.round(n * (0.5 + sun * 0.16));
        const BL = pal(['#a6282a', '#d84238', '#f2e6d0']).map((c, k) => under(c, k + 1, 4));
        poly(bg, [px0 - 7 * s, G + 1 * s, px0 + 9 * s, G + 1 * s, px0 + 13 * s, G + 9 * s, px0 - 11 * s, G + 9 * s], (x, y) => (((x >> 1) + (y >> 1)) & 1) ? BL[2] : (x & 1 ? BL[1] : BL[0]));
        // thermos & mug on blanket
        rect(BN, px0 + 1, G + 2 * s, 2, 4, IRON); put(BN, px0 + 1, G + 2 * s, BL[2]);
        rect(BN, px0 - 3, G + 4 * s, 2, 2, BL[2]);
      }

      // ---- leaves, heap, ground carpet
      const hp = new Float32Array(n), acc = new Float32Array(n * n);
      const heapX = hasBench ? bx + bw / 2 : (tx + pathX) / 2, heapW = (visK === 'Leaf Pile' ? 10.5 : 8.5) * s, cap = 7.5 * s;
      for (let x = 0; x < n; x++) hp[x] = Math.max(0, (visK === 'Leaf Pile' ? 6.0 : R.range(3.5, 5.2)) * s * Math.exp(-(((x - heapX) / heapW) ** 2)) + 2 * s * Math.exp(-(((x - tx) / (tw * 1.2)) ** 2)) - 0.4);
      const seat = new Float32Array(n);
      const MAXL = 96, lx = new Float32Array(MAXL), ly = new Float32Array(MAXL), lvx = new Float32Array(MAXL), lvy = new Float32Array(MAXL), lph = new Float32Array(MAXL), lr = new Float32Array(MAXL), lc = new Uint8Array(MAXL), lst = new Uint8Array(MAXL), lland = new Float32Array(MAXL);
      let rnd = 0; const h01 = () => K.hash(rnd++, 31, seed);
      const landAt = () => G + 1 + h01() * (n - G - 2);
      function spawn(x, y, st) {
        for (let i = 0; i < MAXL; i++) if (!lst[i]) { lst[i] = st; lx[i] = x; ly[i] = y; lvx[i] = 0; lvy[i] = 0; lph[i] = h01() * TAU; lr[i] = (1 + h01() * 2.2) * s; lc[i] = 2 + Math.floor(h01() * 4); lland[i] = landAt(); return i; }
        return -1;
      }
      const fromTree = () => { const b = clumps[Math.floor(h01() * clumps.length)], a = h01() * TAU; return b.y + b.r < 0 ? -1 : spawn(b.x + Math.cos(a) * b.r * 0.8, Math.max(1, b.y + Math.abs(Math.sin(a)) * b.r * 0.7), 1); };
      function settle(x, i) {
        const cx = Math.round(x);
        if (cx < 0 || cx >= n) return;
        if (hasBench && cx >= bx - 1 && cx <= bx + bw && Math.abs(ly[i] - seatY) < 2 && seat[cx] < 2) { seat[cx] += 0.5; return; }
        if (Math.abs(cx - heapX) < heapW * 1.6 || Math.abs(cx - tx) < tw) { if (hp[cx] < cap) { hp[cx] += 0.3; for (const q of [-1, 1]) { const j = cx + q; if (j >= 0 && j < n && hp[cx] - hp[j] > 1.4) { hp[cx] -= 0.3; hp[j] += 0.3; } } return; } }
        const y = Math.round(lland[i]); if (y < n) { const k = y * n + cx; acc[k] += 1; if (cx + 1 < n) acc[k + 1] += 1; }
      }
      for (let k = 0; k < 28; k++) { const i = fromTree(); if (i >= 0) ly[i] += h01() * Math.max(0, G - ly[i]); }
      for (let k = 0; k < n * 0.6; k++) { const x = clamp(Math.floor(C.x + (h01() + h01() - 1) * C.rx * (h01() < 0.8 ? 0.9 : 1.6)), 0, n - 2), y = Math.round(landAt()); acc[y * n + x] += 1.2; acc[y * n + x + 1] += 1.2; }

      // visitor state
      const vis = { x: clamp(heapX + sun * 5 * s, 5, n - 8), y: G + 2 * s, f: -sun, hop: 0 };
      const VIS_C = {
        Squirrel: { a: under(hx('#9e4c24'), 3), b: under(hx('#d89c68'), 4) },
        'Red Fox': { a: under(hx('#cc4820'), 3), b: under(hx('#f4ece0'), 4) },
        Hedgehog: { a: under(hx('#4e3a2c'), 2), b: under(hx('#b89a78'), 4) },
        Songbirds: { a: under(hx('#d45a28'), 3), b: under(hx('#3c323a'), 1) },
      }[visK];
      const rainDrops = TM.rain ? Array.from({ length: 24 }, () => ({ x: R() * n, y: R() * n, v: R.range(18, 28) * s })) : [];
      const breeze = t => 0.45 * Math.sin(t * 0.27 + seed) + 0.25 * Math.sin(t * 0.71) + 2.2 * Math.pow(Math.max(0, Math.sin(t * 0.13 + seed * 0.7)), 14) * sun;
      let gx = 0, gy = 0, px = -1, py = -1, lastT = 0, acc0 = 0, shake = 0;
      const streaks = [];
      function lift(x, k, boost = 1) {
        for (let q = 0; q < k; q++) {
          const c = clamp(Math.round(x + (h01() - 0.5) * 10 * s), 0, n - 1);
          if (hp[c] > 0.6) { hp[c] -= 0.55; const i = spawn(c, G - hp[c], 2); if (i >= 0) { lvx[i] = (gx * 2.2 + breeze(lastT) * 3 + (h01() - 0.5) * 6 * boost) * s; lvy[i] = -(5 + h01() * 7 * boost + Math.abs(gy) * 2) * s; } }
          else { const y = Math.round(G + 1 + h01() * (n - G - 2)), j = y * n + c; if (acc[j] > 0.8) { acc[j] = 0; const i = spawn(c, y, 2); if (i >= 0) { lvx[i] = (gx * 2 + (h01() - 0.5) * 5 * boost) * s; lvy[i] = -(4 + h01() * 5 * boost) * s; } } }
        }
      }
      return (t) => {
        const dt = Math.min(0.2, Math.max(0, t - lastT)); lastT = t;
        // ---- tap & drag interaction
        for (const tp of g.input.taps()) {
          const tx0 = tp.x * n, ty0 = tp.y * n;
          vis.hop = 1;
          if (ty0 < G - 2 * s) {
            // tap canopy/tree: shake the whole tree & rain down fresh leaves!
            shake = 1.6;
            for (let q = 0; q < 14; q++) {
              const i = spawn(clamp(tx0 + (h01() - 0.5) * 14 * s, 2, n - 3), clamp(ty0 + (h01() - 0.5) * 8 * s, 2, G - 4), 2);
              if (i >= 0) { lvx[i] = (h01() - 0.5) * 14 * s; lvy[i] = -3 * s + h01() * 6 * s; }
            }
          } else {
            // tap ground/heap: pop a joyous fountain of leaves!
            lift(tx0, 10, 1.5);
            for (let q = 0; q < 8; q++) {
              const i = spawn(tx0 + (h01() - 0.5) * 6 * s, ty0, 2);
              if (i >= 0) { lvx[i] = (h01() - 0.5) * 18 * s; lvy[i] = -(8 + h01() * 8) * s; }
            }
          }
          streaks.push({ x: tx0, y: ty0, vx: sun * 18 * s, t0: t });
        }
        if (g.input.inside) {
          const x = g.input.x * n, y = g.input.y * n;
          if (px >= 0) { gx += clamp((x - px) / s, -5, 5) * (g.input.down ? 0.75 : 0.4); gy += clamp((y - py) / s, -5, 5) * (g.input.down ? 0.5 : 0.25); }
          if (g.input.down) {
            lift(x, 3, 1.3);
            if (streaks.length < 10) streaks.push({ x, y, vx: (gx * 6 + sun * 10) * s, t0: t });
            // vortex pull on nearby airborne leaves
            for (let i = 0; i < MAXL; i++) if (lst[i]) {
              const dx = x - lx[i], dy = y - ly[i], d2 = dx * dx + dy * dy;
              if (d2 < 196 * s * s && d2 > 2) {
                const inv = 1 / Math.sqrt(d2);
                lvx[i] += (-dy * inv * 14 + dx * inv * 4) * dt * s;
                lvy[i] += (dx * inv * 10 - 6) * dt * s;
              }
            }
          }
          px = x; py = y;
        } else px = -1;
        gx *= 0.88; gy *= 0.88; shake *= 0.84; vis.hop *= 0.82;
        const wind = breeze(t) + gx, sway = clamp(wind * 0.8 + Math.sin(t * 24) * shake * 1.4, -3, 3);
        acc0 += dt * (1.8 + Math.abs(wind) * 3);
        while (acc0 >= 1) { acc0 -= 1; fromTree(); }
        if (Math.abs(gx) > 0.7 && px >= 0) lift(px, 2);
        if (Math.abs(breeze(t)) > 1.1) lift(heapX + (h01() - 0.5) * heapW * 2, 1);

        d.set(bg.d);
        for (let y = G; y < n; y++) for (let x = 0; x < n; x++) {
          const i = y * n + x, a = acc[i];
          if (a > 0.8) d[i] = LV[2 + Math.floor(K.hash(x >> 1, y, seed + 3) * 2.99) + (x & 1 && K.hash(x, y, seed) < 0.5 ? 1 : 0)];
          if (a > 0) acc[i] = a * 0.9998;
        }
        // swaying tree
        const span = Math.max(1, botY - topY);
        for (let y = 0; y <= G + 1 && y < n; y++) {
          const f = clamp((botY - y) / span, 0, 1), sh = Math.round(sway * f * f * 1.5), row = y * n;
          for (let x = 0; x < n; x++) { const sx = x - sh; if (sx >= 0 && sx < n) { const c = TB.d[row + sx]; if (c) d[row + x] = c; } }
        }
        if (lampHalo) shine(g, lampHalo, TM.key, 0.24 + 0.06 * Math.sin(t * 5));
        over(g, BN);
        // leaf heap
        for (let x = 0; x < n; x++) {
          const h = Math.round(hp[x]); if (h <= 0) continue;
          for (let k = 0; k < h; k++) { const y = G + 1 - k; if (y < 0 || y >= n) continue; const hs = K.hash(x, k, seed + 7); d[y * n + x] = k === h - 1 ? (hs < 0.5 ? LV[4] : LV[3]) : x - 1 >= 0 && hp[x - 1] < k && sun < 0 ? LV[3] : LV[1 + Math.floor(hs * 3.2)]; }
          put(g, x, G + 2, mix(d[Math.min(n - 1, G + 2) * n + x], TM.amb, 0.3));
        }
        if (hasBench) for (let x = bx - 1; x <= bx + bw; x++) if (seat[x] >= 1) put(g, x, seatY - 2, LV[3 + (K.hash(x, 5, seed) < 0.5 ? 1 : 0)]);

        // animated visitor
        if (VIS_C) {
          const vx = clamp(vis.x + Math.sin(t * 0.9 + seed) * (visK === 'Hedgehog' ? 3 : 6) * s, 3, n - 8);
          const hopY = Math.round(Math.abs(Math.sin(t * 5)) * (visK === 'Squirrel' ? 1.5 : 0.8) + vis.hop * 3.5);
          const flip = Math.cos(t * 0.9 + seed) < 0;
          if (visK === 'Squirrel') K.blit(g, SQUIRREL_SPR, vx, G - 3 - hopY, VIS_C, flip);
          else if (visK === 'Red Fox') K.blit(g, FOX_SPR, vx, G - 2 - hopY, VIS_C, flip);
          else if (visK === 'Hedgehog') K.blit(g, HEDGE_SPR, vx, G + 1 - hopY, VIS_C, flip);
          else if (visK === 'Songbirds') {
            const by = hasBench ? seatY - 5 : G - 2;
            K.blit(g, BIRD.sit, clamp(vx, 3, n - 8), by - hopY, { h: VIS_C.b, b: VIS_C.b, r: VIS_C.a, e: ink, k: ink, l: ink, w: VIS_C.b }, flip);
          }
        }
        // crisp wind ribbons during gusts/drags
        for (let k = streaks.length - 1; k >= 0; k--) {
          const st = streaks[k], a = t - st.t0; if (a > 0.45) { streaks.splice(k, 1); continue; }
          const sx = st.x + st.vx * a, sy = st.y + Math.sin(a * 14 + k) * 2 * s;
          line(g, sx, sy, sx - st.vx * 0.14, sy, mix(TM.key, WHITE, 0.4));
        }
        // sunshower raindrops
        if (TM.rain) {
          const rc = mix(sky[5], WHITE, 0.35);
          for (const dr of rainDrops) {
            const ry = (dr.y + t * dr.v) % n, rx = (((dr.x + t * dr.v * 0.25 * sun) % n) + n) % n;
            put(g, rx, ry, rc); put(g, rx + sun * 0.5, ry + 1, rc);
          }
        }
        // falling leaves
        for (let i = 0; i < MAXL; i++) {
          if (!lst[i]) continue;
          if (lst[i] === 2) { lvy[i] += 14 * s * dt; lvx[i] *= 0.96; if (lvy[i] > 2 * s) lst[i] = 1; }
          else { lvx[i] += (wind * 3.2 * s - lvx[i]) * 0.1; lvy[i] += ((2.2 + 0.8 * (i & 1)) * s - lvy[i]) * 0.1; }
          lx[i] += lvx[i] * dt; ly[i] += lvy[i] * dt;
          const ox = Math.cos(t * 2.4 + lph[i]) * lr[i];
          if (lx[i] + ox < -4 || lx[i] + ox > n + 4 || ly[i] < -20) { lst[i] = 0; continue; }
          const ground = Math.abs(Math.round(lx[i]) - heapX) < heapW * 1.6 ? G + 1 - (hp[clamp(Math.round(lx[i] + ox), 0, n - 1)] || 0) : lland[i];
          if (lst[i] === 1 && (ly[i] >= ground || (hasBench && Math.round(lx[i] + ox) >= bx && Math.round(lx[i] + ox) <= bx + bw && Math.abs(ly[i] - seatY) < 0.6 && (i % 3 === 0)))) { settle(lx[i] + ox, i); lst[i] = 0; continue; }
          K.blit(g, AL_LEAF[Math.floor(t * 3 + lph[i] * 2) % AL_LEAF.length], lx[i] + ox, ly[i], { a: LV[lc[i]], b: LV[Math.max(1, lc[i] - 1)] });
        }
        // Extra shown-only Horizon detail
        if (skyK2 === 'Migrating Flock') {
          const fx = Math.round(((t * 3.4 * sun + n) % (n + 14) + (n + 14)) % (n + 14) - 7), fy = Math.round(G * 0.25);
          const fl = ((t * 5) | 0) & 1;
          for (let k = 0; k < 3; k++) {
            const xx = fx - k * 3 * sun, yy = fy + (k === 1 ? -2 : k === 2 ? 2 : 0);
            if (xx >= 1 && xx < n - 1) { put(g, xx, yy, ink); put(g, xx - 1, yy - fl, ink); put(g, xx + 1, yy - fl, ink); }
          }
        } else if (skyK2 === 'Soft Clouds') {
          const cx2 = Math.round(((t * 0.9 * sun + 14) % (n + 16) + (n + 16)) % (n + 16) - 8);
          K.ell(g, cx2, 6, 6, 2.2, (x, y) => mix(d[y * n + x], mix(sky[5], WHITE, 0.4), 0.55));
          K.ell(g, cx2 + 4, 7, 4, 1.8, (x, y) => mix(d[y * n + x], mix(sky[5], WHITE, 0.35), 0.5));
        } else if (skyK2 === 'Dandelion Seeds') {
          for (let k = 0; k < 5; k++) {
            const sx = Math.round(((k * 11 + t * (2.6 + k * 0.3) * sun) % n + n) % n);
            const sy = Math.round(8 + k * 5 + Math.sin(t * 2 + k * 2) * 2.5);
            if (sy >= 1 && sy < G) { put(g, sx, sy, WHITE); put(g, sx, sy + 1, sky[5]); }
          }
        } else if (skyK2 === 'Distant Steeple') {
          const sx = Math.round(n * (0.5 + sun * 0.34)), sy = G - 3;
          rect(g, sx - 1, sy - 6, 3, 6, farA); put(g, sx, sy - 8, farA); put(g, sx, sy - 7, farA);
          put(g, sx, sy - 4, TM.dusk ? hx('#ffd26a') : mix(farA, TM.key, 0.35));
        }
        // Extra shown-only Ground detail
        if (gndK === 'Toadstools') {
          const mx = side < 0 ? 7 : n - 9, my = G + 5;
          for (const [ox, oy, big] of [[0, 0, true], [3, 1, false]]) {
            put(g, mx + ox, my + oy, hx('#ece4d4'));
            rect(g, mx + ox - (big ? 1 : 0), my + oy - 1, big ? 3 : 2, 1, hx('#d03834'));
            if (big) put(g, mx + ox, my + oy - 2, hx('#e84c44'));
            put(g, mx + ox, my + oy - 1, WHITE);
          }
        } else if (gndK === 'Park Signpost') {
          const sx = side < 0 ? n - 7 : 6, sy = G + 2;
          rect(g, sx, sy - 9, 1, 9, WOOD[0]); rect(g, sx - 2, sy - 8, 6, 2, WOOD[2]); put(g, sx + 4, sy - 8, WOOD[3]);
          rect(g, sx - 3, sy - 5, 5, 2, WOOD[1]);
        } else if (gndK === 'Fallen Log') {
          const lx0 = side < 0 ? 3 : n - 12, ly0 = G + 6;
          rect(g, lx0, ly0, 9, 3, BARK[1]); rect(g, lx0, ly0, 9, 1, BARK[3]);
          put(g, lx0 + 2, ly0, GR[3]); put(g, lx0 + 5, ly0, GR[2]); // mossy spots
        } else if (gndK === 'Rain Puddle') {
          const px0 = side < 0 ? n - 11 : 10, py0 = G + 6;
          K.ell(g, px0, py0, 5.5, 2.0, (x, y) => mix(sky[3], LV[4], ((x + ((t * 3) | 0)) & 3) === 0 ? 0.45 : 0.15));
        }
        // Rare Find Tier 1: shimmering Golden Maple Leaf spiralling serenely with stardust!
        if (rf.tier === 1) {
          const u = ((t * 0.18 + rfLeafPh * 0.15) % 1 + 1) % 1;
          const gx = Math.round(n * 0.5 + Math.sin(u * TAU * 1.5 + rfLeafPh) * 14);
          const gy = Math.round(4 + u * (n - 10));
          const g0 = hx('#b87814'), g1 = hx('#f4c434'), g2 = hx('#fff49c');
          // 5x5 crisp maple leaf silhouette + trailing gold sparkles
          put(g, gx, gy - 2, g2); put(g, gx - 2, gy - 1, g1); put(g, gx + 2, gy - 1, g1);
          rect(g, gx - 1, gy - 1, 3, 2, g1); put(g, gx, gy - 1, WHITE);
          put(g, gx, gy + 1, g0); put(g, gx, gy + 2, g0);
          for (let q = 1; q <= 3; q++) {
            const tu = (u - q * 0.04 + 1) % 1;
            const tx2 = Math.round(n * 0.5 + Math.sin(tu * TAU * 1.5 + rfLeafPh) * 14), ty2 = Math.round(4 + tu * (n - 10));
            if ((((t * 6 + q) | 0) & 1) === 0) put(g, tx2, ty2, q === 1 ? WHITE : g2);
          }
        }
        // Rare Find Tier 2: Secret Meadow Fawn with white spots standing gently near the tree!
        if (rf.tier === 2) {
          const fx = side < 0 ? n - 9 : 8, fy = G + 1, dir = fx > n * 0.5 ? -1 : 1;
          const f0 = hx('#683a1e'), f1 = hx('#a86234'), f2 = hx('#d89458'), fSp = hx('#f8eedc');
          const graze = ((t * 0.45) % 4) > 2.8 ? 1 : 0;
          // Slender legs
          put(g, fx - 2, fy, f0); put(g, fx - 2, fy + 1, f0);
          put(g, fx + 2, fy, f0); put(g, fx + 2, fy + 1, f0);
          // Warm chestnut body with white fawn spots + cotton tail
          rect(g, fx - 2, fy - 3, 5, 3, f1); rect(g, fx - 2, fy - 3, 5, 1, f2);
          put(g, fx - 1, fy - 2, fSp); put(g, fx + 1, fy - 2, fSp);
          put(g, fx - 3 * dir, fy - 3, fSp); // white tail tuft
          // Graceful neck, perked ears & gentle blinking eye
          put(g, fx + 2 * dir, fy - 4, f1); put(g, fx + 2 * dir, fy - 5 + graze, f2);
          put(g, fx + 3 * dir, fy - 5 + graze, f1); put(g, fx + 3 * dir, fy - 4 + graze, ink); // dark nose
          put(g, fx + 2 * dir, fy - 6 + graze, f0); put(g, fx + 1 * dir, fy - 6 + graze, f2); // ears
          void rfDeerSide;
        }
      };
    },
  });

  // ================================================================ SNOWMAN
  const SM_TIMES = {
    Dusk: { sky: pal(['#1e2450', '#2c3466', '#43487c', '#5e5a8e', '#82709a', '#a8869e']), amb: hx('#2c3466'), key: hx('#ffc870'), lit: 0.62, snow: pal(['#28305a', '#3a4676', '#56628e', '#7a84a8', '#a4aac4', '#d4d4e2']), win: true },
    'Starry Night': { sky: pal(['#0a0e26', '#10163a', '#18204a', '#222c5a', '#2e3a68', '#3c4874']), amb: hx('#121a3c'), key: hx('#ffc060'), lit: 0.44, snow: pal(['#1c2448', '#2a345e', '#3e4a76', '#58668e', '#7a86aa', '#aeb8d0']), win: true, stars: true },
    'Snowy Day': { sky: pal(['#6c88b8', '#7e98c2', '#94aacc', '#aabcd6', '#c0cede', '#d6dee6']), amb: hx('#6a7eae'), key: hx('#fff6e8'), lit: 0.95, snow: pal(['#56669a', '#7686b2', '#9eaacc', '#c2cade', '#e2e4ec', '#fbf8f0']), win: false },
    Aurora: { sky: pal(['#0a1028', '#101b3c', '#182a4e', '#223a60', '#2e4a70', '#3e5a7e']), amb: hx('#162444'), key: hx('#78e4dc'), lit: 0.52, snow: pal(['#1c2a4c', '#2a3e64', '#405a80', '#607e9e', '#8ca6be', '#c2d8e4']), win: true, aurora: true },
    'Pink Dawn': { sky: pal(['#444c84', '#665a92', '#946e9a', '#c6889a', '#e8aa9c', '#f8d0b0']), amb: hx('#4e4874'), key: hx('#ffce92'), lit: 0.85, snow: pal(['#464878', '#686896', '#928cb0', '#bcb2c6', '#e0d6dc', '#fbf2ec']), win: false },
  };
  const SM_OUTFITS = {
    'Top Hat & Red': { hat: 'Top Hat', scarf: ['#c8302c', '#f2e6d6'], btn: 'Coal' },
    'Bobble & Mustard': { hat: 'Bobble Hat', scarf: ['#e0a028', '#b8302c'], btn: 'Stones' },
    'Bucket & Green': { hat: 'Bucket', scarf: ['#2e8a50', '#f0d890'], btn: 'Red' },
    'Earmuffs & Blue': { hat: 'Earmuffs', scarf: ['#2e60c0', '#f0c040'], btn: 'Coal' },
    'Santa Cap': { hat: 'Santa', scarf: ['#c82c2c', '#f6efe4'], btn: 'Red' },
    'Crown & Cape': { hat: 'Crown', scarf: ['#7e2444', '#f2c44c'], btn: 'Gold' },
  };
  const HOUSES = { Blue: '#3e5a8a', Red: '#8a3a34', Cream: '#c8b48e', Green: '#4a6a58' };
  const BIRD = {
    sit: ['....hh.', '.bbbhek', 'bbbbrr.', '.bbrr..', '...l.l.'],
    peck: ['.......', '.bbbb..', 'bbbbhh.', '.bbrhek', '...l.l.'],
    hop: ['....hh.', '.bbbhek', 'bbbbrr.', '.bbrr..', '.......'],
    fly: ['.ww....', '..wwhh.', 'bbbbhek', '.bbrr..', '.......'],
    fly2: ['....hh.', 'bbbbhek', '.bwwrr.', '..ww...', '.......'],
  };
  for (const k in BIRD) BIRD[k] = K.spr(BIRD[k]);

  // ---- Legendary Snowman renderer (3 distinct worlds)
  function makeSnowmanLeg(leg, g) {
    const R = leg.R, { n, d } = g, s = n / 50, seed = R.int(1, 999);
    let actN = 0; const h01 = () => K.hash(actN++, 73, seed);

    if (leg.id === 0) {
      // -------- 1. CRYSTAL ICE: faceted translucent glacial crystal snowman under prismatic aurora
      const crysK = wpick(R, [['Glacier Sapphire', 40], ['Rose Quartz Ice', 32], ['Arctic Opal', 28]]);
      const archK = wpick(R, [['Ice Archway', 40], ['Frozen Spires', 32], ['Mirror Lake', 28]]);
      const hatK = wpick(R, [['Icicle Crown', 55], ['Crystal Top Hat', 45]]);
      T(g, 'Crystal', crysK); T(g, 'Backdrop', archK); T(g, 'Crown', hatK);
      const CP = {
        'Glacier Sapphire': { sky: pal(['#080e24', '#101c40', '#182e5c', '#224478', '#305e92']), ice: pal(['#183660', '#2a6096', '#4c96cc', '#88d2f4', '#ccf2ff', '#f2fcff']), aur: pal(['#3898c8', '#68dce8', '#a890f0']), ink: hx('#0b1630') },
        'Rose Quartz Ice': { sky: pal(['#140a24', '#24143e', '#38205a', '#522e74', '#70408c']), ice: pal(['#3e1e4c', '#6e3678', '#a65ca8', '#da94d4', '#f6c8ec', '#fff0fa']), aur: pal(['#d65898', '#ff98c4', '#ffd098']), ink: hx('#180b26') },
        'Arctic Opal': { sky: pal(['#0c1828', '#16283c', '#223c52', '#325468', '#466e7e']), ice: pal(['#24404e', '#3e6e78', '#6aa4a6', '#a4d6cc', '#dcf4e8', '#f8fff8']), aur: pal(['#56b8b8', '#f2c878', '#ffeeb8']), ink: hx('#102028') },
      }[crysK];
      const bg = K.layer(n), G = Math.round(n * 0.68), cx = Math.round(n * 0.5), yb = Math.round(n * 0.93);
      grad(bg, 0, G, CP.sky);
      for (let k = 0; k < 18; k++) put(bg, Math.floor(R() * n), Math.floor(R() * G * 0.55), CP.ice[4]);
      if (archK === 'Ice Archway') {
        for (let y = 0; y < G; y++) for (let x = 0; x < n; x++) {
          const rx = Math.abs(x - n / 2), arch = rx > 16 * s || (y < 14 * s && Math.hypot(rx, y - 14 * s) > 16 * s);
          if (arch && (rx < 21 * s || y < 5 * s)) bg.d[y * n + x] = ((x + y) % 5 === 0) ? CP.ice[3] : CP.ice[1];
        }
      } else if (archK === 'Frozen Spires') {
        for (const [px, ph, pw] of [[8, 22, 6], [17, 15, 5], [34, 18, 5], [43, 24, 6]]) {
          poly(bg, [px - pw, G, px, G - ph * s, px + pw, G], (x, y) => x < px ? CP.ice[2] : CP.ice[1]);
        }
        disc(bg, Math.round(n * 0.78), Math.round(n * 0.18), 4.5 * s, CP.ice[4]);
      }
      // icy floor
      for (let y = G; y < n; y++) for (let x = 0; x < n; x++) {
        const z = (y - G) / (n - G);
        bg.d[y * n + x] = archK === 'Mirror Lake' ? CP.ice[clamp(Math.floor((1 - z) * 2.4), 0, 2)] : CP.ice[z < 0.25 ? 3 : 2];
      }
      // faceted crystal snowman!
      const r1 = 8.4 * s, r2 = 6.2 * s, r3 = 5.4 * s, c1 = yb - r1 * 0.9, c2 = c1 - r1 * 0.78 - r2 * 0.58, c3 = c2 - r2 * 0.68 - r3 * 0.72;
      const crystBall = (cy, r) => {
        const L = K.layer(n);
        K.ell(L, cx, cy, r, r * 0.94, (x, y, nx, ny) => {
          // diamond crystal faceting!
          const fx = Math.floor((nx + 1) * 2.4), fy = Math.floor((ny + 1) * 2.4);
          const facet = ((fx * 3 + fy * 5) % 4) * 0.14;
          const v = 0.5 + nx * 0.26 - ny * 0.4 + facet;
          if (Math.abs(nx + ny * 0.65 - 0.2) < 0.065 && ny < 0.35) return CP.ice[5];
          return CP.ice[clamp(Math.floor(v * 4.4), 1, 5)];
        });
        K.commit(bg, L, CP.ink);
      };
      crystBall(c1, r1); crystBall(c2, r2); crystBall(c3, r3);
      // icicle crystal arms
      for (const q of [-1, 1]) {
        line(bg, cx + q * r2 * 0.85, c2 - 1, cx + q * (r2 + 8 * s), c2 - 5 * s, CP.ice[4]);
        line(bg, cx + q * (r2 + 4 * s), c2 - 3 * s, cx + q * (r2 + 4 * s), c2 + 1, CP.ice[3]);
      }
      // face & crystalline carrot + crown/hat
      put(bg, cx - 2, c3 - 1, CP.ink); put(bg, cx + 2, c3 - 1, CP.ink);
      line(bg, cx, c3 + 1, cx + 4, c3 + 1, CP.aur[1]);
      for (let k = 0; k < 3; k++) put(bg, cx, Math.round(c2 - 2 + k * 2.5), CP.aur[2]);
      const hy = Math.round(c3 - r3 * 0.85);
      if (hatK === 'Icicle Crown') {
        for (let k = -3; k <= 3; k++) line(bg, cx + k, hy, cx + k, hy - (Math.abs(k) % 2 === 0 ? 5 : 2) * s, Math.abs(k) & 1 ? CP.ice[3] : CP.ice[5]);
      } else {
        rect(bg, cx - 6, hy, 13, 1, CP.ice[4]);
        rect(bg, cx - 4, hy - 5, 9, 5, CP.ice[2]); rect(bg, cx - 4, hy - 2, 9, 1, CP.aur[1]);
        rect(bg, cx - 2, hy - 5, 2, 4, CP.ice[5]);
      }
      const flakes = Array.from({ length: 36 }, () => ({ x: R() * n, y: R() * n, v: R.range(3, 6) * s, ph: R() * TAU }));
      const bursts = [];
      let windBoost = 0;
      return (t) => {
        for (const tp of g.input.taps()) {
          const tx0 = tp.x * n, ty0 = tp.y * n;
          for (let q = 0; q < 12; q++) bursts.push({ x: tx0, y: ty0, vx: Math.cos(q * 0.52 + t) * 14 * s, vy: Math.sin(q * 0.52 + t) * 14 * s, t0: t, c: CP.aur[q % 3] });
        }
        if (g.input.down && g.input.inside) {
          windBoost = 3.5;
          bursts.push({ x: g.input.x * n, y: g.input.y * n, vx: (h01() - 0.5) * 8, vy: -8 * s, t0: t, c: CP.ice[5] });
        }
        windBoost *= 0.9;
        d.set(bg.d);
        // animated shimmering aurora curtains across the sky
        for (let x = 0; x < n; x++) {
          const ay = Math.round(7 * s + Math.sin(x * 0.14 + t * 1.3) * 3.5 * s + Math.cos(x * 0.08 - t * 0.8) * 2 * s);
          for (let dy = 0; dy < 7; dy++) {
            const yy = ay + dy; if (yy < 0 || yy >= G - 1) continue;
            if (bg.d[yy * n + x] === CP.sky[0] || bg.d[yy * n + x] === CP.sky[1] || bg.d[yy * n + x] === CP.sky[2]) {
              d[yy * n + x] = mix(d[yy * n + x], CP.aur[(dy > 3 ? 2 : dy > 1 ? 1 : 0)], (1 - dy / 7) * 0.52);
            }
          }
        }
        // sparkling prism glints on crystal snowman
        for (let k = 0; k < 6; k++) {
          if (Math.sin(t * 4.5 + k * 1.7) > 0.55) {
            const gx = cx + Math.round((K.hash(k, 1, seed) - 0.5) * 11 * s), gy = Math.round(c3 + K.hash(k, 2, seed) * 22 * s);
            put(g, gx, gy, WHITE); put(g, gx + 1, gy, CP.aur[1]);
          }
        }
        for (const F of flakes) {
          const y = ((F.y + F.v * t) % n), x = (((F.x + Math.sin(t + F.ph) * 2 + windBoost * t * 3) % n) + n) % n;
          put(g, x, y, F.ph > 3 ? CP.ice[5] : CP.aur[1]);
        }
        for (let k = bursts.length - 1; k >= 0; k--) {
          const b = bursts[k], a = t - b.t0; if (a > 0.75) { bursts.splice(k, 1); continue; }
          put(g, b.x + b.vx * a, b.y + b.vy * a, b.c);
        }
      };
    }

    if (leg.id === 1) {
      // -------- 2. SNOW GLOBE: miniature snowman inside a glowing glass snow globe on a parlor mantle
      const baseK = wpick(R, [['Burnished Brass', 40], ['Mahogany & Gold', 32], ['Porcelain Blue', 28]]);
      const roomK = wpick(R, [['Fireside Glow', 40], ['Starry Sill', 32], ['Candlelit Shelf', 28]]);
      const sceneK = wpick(R, [['Tiny Cottage', 40], ['Pine Grove', 32], ['Lamp Post', 28]]);
      T(g, 'Base', baseK); T(g, 'Parlor', roomK); T(g, 'Scene', sceneK);
      const ROOM = {
        'Fireside Glow': pal(['#1a0e16', '#34181e', '#5a2824', '#8e442c', '#c8723c']),
        'Starry Sill': pal(['#0b1024', '#141e3c', '#203056', '#304470', '#445c88']),
        'Candlelit Shelf': pal(['#18121e', '#2c2030', '#483242', '#70484e', '#a86e54']),
      }[roomK];
      const BASE = {
        'Burnished Brass': pal(['#523414', '#8e6022', '#c89238', '#f2cc68']),
        'Mahogany & Gold': pal(['#2c1214', '#54201c', '#7c3426', '#e6b848']),
        'Porcelain Blue': pal(['#1e3468', '#3c62a8', '#b8cde4', '#f2eee4']),
      }[baseK];
      const ink = hx('#120e1c'), gcx = n * 0.5, gcy = n * 0.43, gr = 17.5 * s;
      const bg = K.layer(n);
      grad(bg, 0, Math.round(n * 0.82), ROOM);
      // wooden mantelpiece table
      rect(bg, 0, Math.round(n * 0.82), n, n, shade(ROOM[1], 0.72));
      rect(bg, 0, Math.round(n * 0.82), n, 1, ROOM[3]);
      if (roomK === 'Candlelit Shelf') {
        for (const cx0 of [5, n - 7]) {
          rect(bg, cx0, Math.round(n * 0.62), 3, Math.round(n * 0.2), hx('#eee6d4'));
          K.glow(bg, cx0 + 1, Math.round(n * 0.58), 7 * s, hx('#ffb848'), 3, 0.35);
          put(bg, cx0 + 1, Math.round(n * 0.6), hx('#fff4cc')); put(bg, cx0 + 1, Math.round(n * 0.59), hx('#ffa838'));
        }
      } else if (roomK === 'Starry Sill') {
        for (let k = 0; k < 14; k++) put(bg, Math.floor(R() * n), Math.floor(R() * n * 0.65), hx('#e2ecff'));
      } else {
        K.glow(bg, n * 0.5, n * 0.7, 22 * s, hx('#ff9438'), 4, 0.28);
      }
      // globe interior (clipped to circle radius gr)
      const GSKY = pal(['#142048', '#223668', '#38548c', '#5878ac']);
      const GSN = pal(['#667aa6', '#9cb0d0', '#d4e0ee', '#f8fafc']);
      const gy0 = Math.round(gcy + gr * 0.45);
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        const dx = x + 0.5 - gcx, dy = y + 0.5 - gcy, rr = Math.hypot(dx, dy);
        if (rr > gr) continue;
        if (y >= gy0) bg.d[y * n + x] = GSN[y === gy0 ? 3 : 2];
        else bg.d[y * n + x] = GSKY[clamp(Math.floor((y - (gcy - gr)) / (gy0 - (gcy - gr)) * 4), 0, 3)];
      }
      // miniature backdrop inside globe
      if (sceneK === 'Tiny Cottage') {
        const hx0 = Math.round(gcx + 4 * s), hy0 = gy0 - 8 * s;
        rect(bg, hx0, hy0, 8 * s, 8 * s, hx('#7c3a32'));
        poly(bg, [hx0 - 1, hy0, hx0 + 4 * s, hy0 - 4 * s, hx0 + 9 * s, hy0], GSN[3]);
        rect(bg, hx0 + 2, hy0 + 3, 3, 3, hx('#ffcf64'));
      } else if (sceneK === 'Pine Grove') {
        for (const [px, ph] of [[gcx + 8 * s, 11 * s], [gcx - 10 * s, 9 * s]]) {
          poly(bg, [px - 4 * s, gy0, px, gy0 - ph, px + 4 * s, gy0], (x, y) => (y & 1) ? hx('#2a584c') : hx('#3e7862'));
          put(bg, px, gy0 - ph, GSN[3]);
        }
      } else {
        const lx = Math.round(gcx + 8 * s), ly = gy0 - 11 * s;
        rect(bg, lx, ly + 2, 1, 9 * s, ink);
        K.glow(bg, lx, ly + 1, 6 * s, hx('#ffc860'), 3, 0.38);
        rect(bg, lx - 1, ly, 3, 2, hx('#ffe690'));
      }
      // miniature snowman inside globe (crisply outlined + tiny twig arms!)
      const sx = Math.round(gcx - 2.5 * s), SL = K.layer(n);
      disc(SL, sx, gy0 - 3 * s, 4.0 * s, (x, y) => x < sx - 1 ? GSN[1] : GSN[3]);
      disc(SL, sx, gy0 - 8 * s, 3.0 * s, (x, y) => x < sx - 1 ? GSN[1] : GSN[3]);
      disc(SL, sx, gy0 - 12 * s, 2.4 * s, (x, y) => x < sx - 1 ? GSN[1] : GSN[3]);
      K.commit(bg, SL, GSKY[0]);
      line(bg, sx - 3, gy0 - 8 * s, sx - 6, gy0 - 10 * s, ink);
      line(bg, sx + 3, gy0 - 8 * s, sx + 6, gy0 - 10 * s, ink);
      rect(bg, sx - 3, gy0 - 15 * s, 7, 1, ink); rect(bg, sx - 2, gy0 - 18 * s, 5, 3, ink);
      rect(bg, sx - 3, gy0 - 10 * s, 7, 1, hx('#d0322c')); put(bg, sx + 3, gy0 - 9 * s, hx('#d0322c'));
      put(bg, sx - 1, gy0 - 13 * s, ink); put(bg, sx + 1, gy0 - 13 * s, ink); put(bg, sx + 1, gy0 - 12 * s, hx('#f08228'));
      // carved globe pedestal base
      const by0 = Math.round(gcy + gr * 0.72);
      poly(bg, [gcx - 11 * s, by0, gcx + 11 * s, by0, gcx + 14 * s, by0 + 10 * s, gcx - 14 * s, by0 + 10 * s], (x, y) => {
        const u = (x - gcx) / (14 * s);
        if (y === by0 || y === by0 + 9 * s) return BASE[3];
        return BASE[u < -0.4 ? 0 : u < 0.25 ? 1 : 2];
      });
      // nameplate on pedestal
      rect(bg, gcx - 4 * s, by0 + 3 * s, 8 * s, 3 * s, BASE[3]);
      // glass dome rim & curved specular highlight
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        const dx = x + 0.5 - gcx, dy = y + 0.5 - gcy, rr = Math.hypot(dx, dy);
        if (Math.abs(rr - gr) < 0.85 && y < by0 + 1) bg.d[y * n + x] = mix(bg.d[y * n + x], GSN[3], 0.55);
        if (rr > gr - 3.2 * s && rr < gr - 1.6 * s && dx < -3 * s && dy < -3 * s) bg.d[y * n + x] = mix(bg.d[y * n + x], WHITE, 0.55);
      }
      const flakes = Array.from({ length: 42 }, () => { const a = R() * TAU, r = Math.sqrt(R()) * (gr - 2); return { x: gcx + Math.cos(a) * r, y: gcy + Math.sin(a) * r, vx: 0, vy: R.range(2, 4.5) * s, ph: R() * TAU }; });
      let shake = 0, lastT = 0;
      return (t) => {
        const dt = Math.min(0.2, Math.max(0, t - lastT)); lastT = t;
        for (const tp of g.input.taps()) {
          shake = 2.0;
          for (const F of flakes) { F.vx = (h01() - 0.5) * 26 * s; F.vy = -12 * s - h01() * 14 * s; }
        }
        if (g.input.down && g.input.inside) {
          shake = Math.max(shake, 0.8);
          for (const F of flakes) { const dx = F.x - gcx, dy = F.y - gcy; F.vx += (-dy * 0.45) * dt; F.vy += (dx * 0.45 - 6) * dt; }
        }
        shake *= 0.88;
        const ox = Math.round(Math.sin(t * 26) * shake * 1.5);
        d.set(bg.d);
        if (ox) overShift(g, bg, ox, 0);
        // swirling glitter snow strictly inside glass dome!
        for (const F of flakes) {
          F.vx *= 0.96; F.vy += (4 * s - F.vy) * 0.08;
          F.x += (F.vx + Math.sin(t * 1.5 + F.ph) * 1.4 * s) * dt;
          F.y += F.vy * dt;
          if (F.y > gy0) { F.y = gcy - gr + 2 + h01() * 4; F.x = gcx + (h01() - 0.5) * gr * 1.5; }
          const dx = F.x - gcx, dy = F.y - gcy, rr = Math.hypot(dx, dy);
          if (rr > gr - 1.5) { F.x = gcx + dx / rr * (gr - 2); F.y = gcy + dy / rr * (gr - 2); F.vx = -F.vx * 0.5; }
          put(g, F.x + ox, F.y, F.ph > 4.2 ? BASE[3] : WHITE);
        }
      };
    }

    // -------- 3. LASER FROST MATRIX: Tron-like crisp vector wireframe snowman & sweeping laser scan-beam on indigo-black
    const lasK = wpick(R, [['Cryo Cyan', 40], ['Hyper Magenta', 32], ['Solar Amber', 28]]);
    const matK = wpick(R, [['Vector Pines', 40], ['Data Dome', 32], ['Circuit Monoliths', 28]]);
    const ovlK = wpick(R, [['Vector Top Hat', 55], ['Laser Crown', 45]]);
    T(g, 'Laser', lasK); T(g, 'Matrix', matK); T(g, 'Overlay', ovlK);
    const MP = {
      'Cryo Cyan': {
        sky: pal(['#040716', '#070d26', '#0b1538', '#11204c']),
        wire: pal(['#0d365c', '#1878b4', '#38d8ff', '#c8fcff']),
        acc: pal(['#a61c68', '#ff44a4', '#ffc0e4']),
        fill: hx('#060c1f'),
      },
      'Hyper Magenta': {
        sky: pal(['#080416', '#120828', '#1e0e40', '#2e165a']),
        wire: pal(['#46166c', '#9228c4', '#e852ff', '#ffd6ff']),
        acc: pal(['#1682a8', '#38e2ff', '#d0ffff']),
        fill: hx('#0b061d'),
      },
      'Solar Amber': {
        sky: pal(['#070716', '#0e0e26', '#16163a', '#222050']),
        wire: pal(['#662c12', '#be5e18', '#ffaa28', '#fff2b4']),
        acc: pal(['#1c82b8', '#44e0ff', '#d2ffff']),
        fill: hx('#0a091a'),
      },
    }[lasK];
    const bg = K.layer(n), G = Math.round(n * 0.70), cx = Math.round(n * 0.5), yb = Math.round(n * 0.91);
    const wireMask = new Uint8Array(n * n);
    const wput = (L, x, y, c, mark = 1) => {
      const ix = Math.round(x), iy = Math.round(y);
      if (ix < 0 || iy < 0 || ix >= n || iy >= n) return;
      L.d[iy * n + ix] = c;
      if (mark) wireMask[iy * n + ix] = mark;
    };
    const wline = (L, x0, y0, x1, y1, c, mark = 1) => {
      line(L, x0, y0, x1, y1, (x, y) => { wput(L, x, y, c, mark); });
    };
    grad(bg, 0, G, MP.sky);
    // deep indigo matrix star-nodes
    for (let k = 0; k < 20; k++) put(bg, Math.floor(R() * n), Math.floor(R() * (G - 4)), k % 3 === 0 ? MP.acc[2] : MP.wire[2]);
    // Matrix background geometry
    if (matK === 'Vector Pines') {
      // wireframe mountain ridge + crisp hollow neon vector pine trees!
      wline(bg, 0, G - 5 * s, n * 0.24, G - 15 * s, MP.wire[1], 1);
      wline(bg, n * 0.24, G - 15 * s, n * 0.45, G - 7 * s, MP.wire[1], 1);
      wline(bg, n * 0.56, G - 6 * s, n * 0.78, G - 16 * s, MP.wire[1], 1);
      wline(bg, n * 0.78, G - 16 * s, n - 1, G - 5 * s, MP.wire[1], 1);
      for (const [px, ph, pw] of [[9, 17, 5.5], [17, 11, 4], [40, 18, 6], [33, 12, 4]]) {
        const x0 = px * s, h0 = ph * s, w0 = pw * s;
        poly(bg, [x0 - w0, G, x0, G - h0, x0 + w0, G], MP.fill);
        wline(bg, x0 - w0, G, x0, G - h0, MP.wire[2], 1);
        wline(bg, x0 + w0, G, x0, G - h0, MP.wire[2], 1);
        wline(bg, x0 - w0, G, x0 + w0, G, MP.wire[1], 1);
        wline(bg, x0, G, x0, G - h0, MP.wire[1], 1);
        for (let k = 1; k <= 3; k++) {
          const yy = G - h0 * (k / 4), hw = w0 * (1 - k / 4);
          wline(bg, x0 - hw, yy, x0 + hw, yy, MP.wire[1], 1);
        }
        wput(bg, x0, G - h0, MP.acc[2], 2);
      }
    } else if (matK === 'Data Dome') {
      // giant geodesic wireframe dome arcing behind the snowman
      const dr = 24 * s, dy0 = G + 2;
      for (const frac of [1.0, 0.72]) {
        for (let a = 0; a <= 48; a++) {
          const th = Math.PI + (a / 48) * Math.PI;
          wput(bg, cx + Math.cos(th) * dr * frac, dy0 + Math.sin(th) * dr * frac, frac > 0.9 ? MP.wire[2] : MP.wire[1], 1);
        }
      }
      for (let k = 1; k < 6; k++) {
        const th = Math.PI + (k / 6) * Math.PI;
        wline(bg, cx, dy0, cx + Math.cos(th) * dr, dy0 + Math.sin(th) * dr, MP.wire[0], 1);
      }
      for (let ry = 8; ry < G; ry += 7) {
        const span = Math.sqrt(Math.max(0, dr * dr - (dy0 - ry) ** 2));
        if (span > 2) wline(bg, cx - span, ry, cx + span, ry, MP.wire[0], 1);
      }
    } else {
      // Circuit Monoliths: dark cyber pylons etched with glowing 90-degree neon PCB bus traces!
      for (const [mx0, mw, mh] of [[3, 9, 25], [n - 12, 9, 26]]) {
        rect(bg, mx0, G - mh, mw, mh, MP.fill);
        wline(bg, mx0, G - mh, mx0 + mw - 1, G - mh, MP.wire[2], 1);
        wline(bg, mx0, G - mh, mx0, G, MP.wire[2], 1);
        wline(bg, mx0 + mw - 1, G - mh, mx0 + mw - 1, G, MP.wire[2], 1);
        for (let k = 0; k < 3; k++) {
          const bx = mx0 + 2 + k * 2, by = G - mh + 4 + k * 5;
          wline(bg, bx, G - 1, bx, by, k === 1 ? MP.acc[1] : MP.wire[1], 1);
          wput(bg, bx, by, k === 1 ? MP.acc[2] : MP.wire[3], 2);
        }
      }
    }
    // Perspective vector matrix floor
    let prevBand = -1;
    for (let y = G; y < n; y++) {
      const z = (y - G) / Math.max(1, n - G);
      const band = Math.floor(4.0 / (z + 0.24));
      const isH = y === G || band !== prevBand;
      prevBand = band;
      for (let x = 0; x < n; x++) {
        const u = ((x + 0.5 - cx) / (z + 0.22)) * 0.22;
        const isV = Math.abs(u - Math.round(u)) < 0.05 + z * 0.024;
        if (y === G) {
          wput(bg, x, y, MP.wire[2], 1);
        } else if (isH || isV) {
          wput(bg, x, y, isH && isV ? MP.wire[3] : z > 0.55 ? MP.wire[2] : MP.wire[1], 1);
        } else {
          bg.d[y * n + x] = MP.fill;
        }
      }
    }
    // 3D Vector Wireframe Snowman (occluding dark indigo core + glowing latitude/longitude vector mesh!)
    const r1 = 8.0 * s, r2 = 5.8 * s, r3 = 5.0 * s;
    const c1 = yb - r1 * 0.9, c2 = c1 - r1 * 0.78 - r2 * 0.58, c3 = c2 - r2 * 0.68 - r3 * 0.72;
    const wireBall = (cy, r, isHead) => {
      for (let y = Math.floor(cy - r - 1); y <= Math.ceil(cy + r + 1); y++) {
        for (let x = Math.floor(cx - r - 1); x <= Math.ceil(cx + r + 1); x++) {
          if (x < 0 || y < 0 || x >= n || y >= n) continue;
          const nx = (x + 0.5 - cx) / r, ny = (y + 0.5 - cy) / (r * 0.94);
          const rr = Math.hypot(nx, ny);
          if (rr > 1.03) continue;
          if (rr > 0.85) { wput(bg, x, y, MP.wire[3], 2); continue; }
          // keep a clean dark-indigo face visor on the head so glowing eyes & laser carrot read razor-crisp!
          if (isHead && Math.abs(nx) < 0.74 && ny > -0.58 && ny < 0.58) {
            bg.d[y * n + x] = MP.fill; wireMask[y * n + x] = 0; continue;
          }
          const lat = Math.abs(((ny + 1) * 2.0) % 1 - 0.5);
          const lonSpan = Math.sqrt(Math.max(0.08, 1 - ny * ny));
          const lonAng = Math.asin(clamp(nx / lonSpan, -1, 1));
          const lon = Math.abs(((lonAng / Math.PI + 0.5) * 4.0) % 1 - 0.5);
          if (lat > 0.41 || lon > 0.42) {
            const node = lat > 0.41 && lon > 0.42;
            wput(bg, x, y, node ? MP.wire[3] : MP.wire[2], 2);
          } else {
            bg.d[y * n + x] = MP.fill;
            wireMask[y * n + x] = 0;
          }
        }
      }
    };
    wireBall(c1, r1, false); wireBall(c2, r2, false); wireBall(c3, r3, true);
    // crisp angular vector twig arms with bright glowing vertex joints!
    for (const q of [-1, 1]) {
      const x0 = cx + q * r2 * 0.9, y0 = c2 - 1, x1 = cx + q * (r2 + 7.5 * s), y1 = c2 - 5 * s;
      wline(bg, x0, y0, x1, y1, MP.wire[2], 2);
      wline(bg, x0 + q * 4 * s, y0 - 2 * s, x0 + q * 5 * s, y0 - 5.5 * s, MP.wire[2], 2);
      wput(bg, x0, y0, MP.wire[3], 2); wput(bg, x1, y1, MP.acc[2], 2);
    }
    // blazing neon 2px eyes, laser carrot nose, glowing vector buttons & collar
    wput(bg, cx - 2, c3 - 1, WHITE, 2); wput(bg, cx - 2, c3 - 2, MP.acc[2], 2);
    wput(bg, cx + 2, c3 - 1, WHITE, 2); wput(bg, cx + 2, c3 - 2, MP.acc[2], 2);
    wline(bg, cx, c3 + 1, cx + 5 * s, c3 + 1, MP.acc[1], 2); wput(bg, cx + 5 * s, c3 + 1, WHITE, 2);
    for (let k = 0; k < 3; k++) wput(bg, cx, Math.round(c2 - 2 + k * 2.4), MP.acc[2], 2);
    const neck = Math.round(c3 + r3 * 0.82);
    wline(bg, cx - 5, neck, cx + 5, neck, MP.acc[1], 2);
    wline(bg, cx - 5, neck + 1, cx + 5, neck + 1, MP.acc[2], 2);
    // separate wireframe hat layer (`hatL`) so tapping pops his wireframe hat/crown!
    const hatL = K.layer(n), hy = Math.round(c3 - r3 * 0.88);
    if (ovlK === 'Vector Top Hat') {
      rect(hatL, cx - 4, hy - 5, 9, 5, MP.fill);
      line(hatL, cx - 6, hy, cx + 6, hy, MP.wire[3]);
      line(hatL, cx - 4, hy - 5, cx + 4, hy - 5, MP.wire[3]);
      line(hatL, cx - 4, hy - 5, cx - 4, hy, MP.wire[2]);
      line(hatL, cx + 4, hy - 5, cx + 4, hy, MP.wire[2]);
      line(hatL, cx, hy - 5, cx, hy, MP.wire[1]);
      line(hatL, cx - 4, hy - 2, cx + 4, hy - 2, MP.acc[2]);
    } else {
      // Laser Crown: holographic spiked wireframe crown + orbiting halo
      line(hatL, cx - 5, hy - 1, cx + 5, hy - 1, MP.acc[2]);
      line(hatL, cx - 5, hy - 1, cx - 5, hy - 5, MP.wire[3]);
      line(hatL, cx + 5, hy - 1, cx + 5, hy - 5, MP.wire[3]);
      line(hatL, cx - 5, hy - 5, cx - 2, hy - 2, MP.wire[2]);
      line(hatL, cx - 2, hy - 2, cx, hy - 7, MP.wire[3]);
      line(hatL, cx, hy - 7, cx + 2, hy - 2, MP.wire[3]);
      line(hatL, cx + 2, hy - 2, cx + 5, hy - 5, MP.wire[2]);
      put(hatL, cx, hy - 7, WHITE); put(hatL, cx - 5, hy - 5, MP.acc[2]); put(hatL, cx + 5, hy - 5, MP.acc[2]);
    }
    const flakes = Array.from({ length: 30 }, () => ({ x: R() * n, y: R() * n, v: R.range(3, 6.5) * s, ph: R() * TAU, acc: R.bool(0.32) }));
    const ripples = [];
    let hatPop = -9, scanBoost = 0;
    return (t) => {
      for (const tp of g.input.taps()) {
        const tx0 = tp.x * n, ty0 = tp.y * n;
        if (Math.hypot(tx0 - cx, ty0 - c2) < 16 * s) hatPop = t;
        scanBoost = 1.4;
        ripples.push({ x: tx0, y: ty0, t0: t });
      }
      const dragOn = g.input.down && g.input.inside;
      if (dragOn && ripples.length < 8) ripples.push({ x: g.input.x * n, y: g.input.y * n, t0: t, sm: true });
      scanBoost *= 0.92;
      d.set(bg.d);
      // wireframe hat (pops & spins up on tap!)
      const ha = t - hatPop;
      const hatLift = ha >= 0 && ha < 0.7 ? -Math.round(Math.sin(ha / 0.7 * Math.PI) * 6 * s) : 0;
      overShift(g, hatL, 0, hatLift);
      // animated glowing vector scarf tail
      for (let k = 0; k < 6; k++) {
        const sx = cx + 5 + Math.round(Math.sin(t * 6 - k * 0.8) * 1.1) + (k >> 1);
        put(g, sx, neck + 1 + k, (k & 1) ? MP.acc[2] : MP.acc[1]);
        if (k === 5) put(g, sx + 1, neck + 1 + k, WHITE);
      }
      // sweeping laser scan-beam illuminating wireframe edges white-hot!
      const scanY = Math.round(((t * (15 + scanBoost * 10)) % (n + 10)) - 5);
      for (let dy = -2; dy <= 1; dy++) {
        const yy = scanY + dy; if (yy < 0 || yy >= n) continue;
        const row = yy * n;
        for (let x = 0; x < n; x++) {
          const m = wireMask[row + x];
          if (dy === 0) {
            d[row + x] = m >= 2 ? WHITE : m === 1 ? MP.acc[2] : mix(d[row + x], MP.acc[1], 0.35);
          } else if (m >= 2) {
            d[row + x] = dy === -1 ? MP.wire[3] : MP.acc[2];
          } else if (dy === -1) {
            d[row + x] = mix(d[row + x], MP.acc[1], 0.14);
          }
        }
      }
      // live drag targeting laser crosshair & beam from pointer
      if (dragOn) {
        const mx = Math.round(g.input.x * n), my = Math.round(g.input.y * n);
        line(g, mx, my, cx, c2, (x, y) => { if ((x + y) & 1) put(g, x, y, MP.acc[2]); });
        put(g, mx, my, WHITE); put(g, mx - 2, my, MP.acc[2]); put(g, mx + 2, my, MP.acc[2]); put(g, mx, my - 2, MP.acc[2]); put(g, mx, my + 2, MP.acc[2]);
      }
      // digital vector snow-bits drifting downward
      for (const F of flakes) {
        const y = ((F.y + F.v * t) % n), x = (((F.x + Math.sin(t * 1.4 + F.ph) * 2) % n) + n) % n;
        put(g, x, y, F.acc ? MP.acc[2] : MP.wire[3]);
      }
      // expanding neon vector pulse rings on tap/drag
      for (let k = ripples.length - 1; k >= 0; k--) {
        const rp = ripples[k], a = t - rp.t0; if (a > 0.7) { ripples.splice(k, 1); continue; }
        const r = (rp.sm ? 2 : 1) + a * 16 * s;
        for (let q = 0; q < 12; q++) {
          const ang = q * TAU / 12 + a * 2.5;
          put(g, rp.x + Math.cos(ang) * r, rp.y + Math.sin(ang) * r, a < 0.2 ? WHITE : (q & 1 ? MP.acc[2] : MP.wire[3]));
        }
      }
    };
  }

  add({
    name: 'Snowman', countTraits: ["Time","Outfit","Rare Find"], seed: 0, sizes: [50], fps: 12,
    interactive: 'Tap the snowman to toss a snowball (hit his hat to pop it!), tap elsewhere to call a bird, or drag to whip a blizzard.',
    recipe: 'A snowman in a cottage garden, lamp-lit park, pine woods, frozen pond or fairy-lit village square, at dusk, starry night, snowy day, aurora or pink dawn, wearing a top hat, bobble hat, bucket, earmuffs, Santa cap or winter crown, with robins, cardinals, a snow pup, mini snowman or glowing hand-lantern. Tap him to throw a snowball or pop his hat, tap elsewhere to call a bird, or drag to swirl a blizzard. In homage to the Ice Bits collection from Drop 02.',
    make(R, U, g) {
      const leg = legOf(g, 'Snowman', ['Crystal Ice', 'Snow Globe', 'Laser Frost Matrix']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');
      if (leg) return makeSnowmanLeg(leg, g);

      const { n, d } = g, s = n / 50, seed = R.int(1, 999);
      const rf = rareOf(g, 'Snowman', 'Starlight Scarf', 'Arctic Fox');
      const E = extraOf(g, 'Snowman');
      const setK = wchoose(R, g, 'Cottage Garden', [['Cottage Garden', 32], ['Lamp Park', 24], ['Pine Woods', 18], ['Frozen Pond', 14], ['Village Square', 12]]);
      const timeK = wchoose(R, g, 'Dusk', [['Dusk', 34], ['Starry Night', 26], ['Snowy Day', 22], ['Aurora', 10], ['Pink Dawn', 8]]);
      const outK = wchoose(R, g, 'Top Hat & Red', [['Top Hat & Red', 26], ['Bobble & Mustard', 22], ['Bucket & Green', 18], ['Earmuffs & Blue', 14], ['Santa Cap', 10], ['Crown & Cape', 10]]);
      const compK = wchoose(R, g, 'Robins', [['Robins', 38], ['Snow Pup', 22], ['Lantern', 18], ['Mini Snowman', 12], ['Cardinal Pair', 10]]);
      const houseK = R.pick(Object.keys(HOUSES));
      const key = g.home ? 1 : R.sign(), sz = g.home ? 1 : R.range(0.88, 1.03), face = g.home ? 1 : R.sign();
      const propK = g.home ? 'Classic' : wpick(E, [['Classic', 20], ['Broomstick', 22], ['Wooden Sled', 22], ['Snowy Mailbox', 18], ['Holly Sprig', 18]]);
      const skyDetK = g.home ? 'Quiet' : wpick(E, [['Quiet', 24], ['Crescent Moon', 22], ['Chimney Smoke', 20], ['Shooting Star', 18], ['Ice Crystals', 16]]);
      T(g, 'Setting', setK); T(g, 'Time', timeK); T(g, 'Outfit', outK); T(g, 'Companion', compK);
      T(g, 'Winter Prop', propK); T(g, 'Sky Detail', skyDetK); T(g, 'Rare Find', rf.label);
      const rfFoxSide = rf.tier === 2 ? (rf.R.bool() ? 1 : -1) : 1;

      const OF = SM_OUTFITS[outK], hatK = OF.hat, btnK = OF.btn;
      const TM = SM_TIMES[timeK], SN = TM.snow, sky = TM.sky, warm = TM.win, wd = -key;
      const under = (c, k, m = 4) => mix(c, TM.amb, (1 - TM.lit) * (0.85 - k / m * 0.6));
      const ink = mix(SN[0], hx('#0c0c1c'), 0.5), G = Math.round(n * (g.home ? 0.64 : R.range(0.58, 0.68)));
      const cx = Math.round(n * (0.5 - key * (g.home ? 0.08 : R.range(0.05, 0.14)))), yb = Math.round(n * 0.95);
      const r1 = 8.4 * s * sz, r2 = 6.3 * s * sz, r3 = 5.5 * s * sz, c1 = yb - r1 * 0.93, c2 = c1 - r1 * 0.8 - r2 * 0.6, c3 = c2 - r2 * 0.7 - r3 * 0.75;

      // ---- background per Setting
      const bg = K.layer(n), lights = [];
      grad(bg, 0, G, sky);
      if (TM.stars || TM.aurora) {
        for (let k = 0; k < 16; k++) put(bg, Math.floor(K.hash(k, 1, seed) * n), Math.floor(K.hash(k, 2, seed) * G * 0.6), mix(sky[3], WHITE, 0.65));
      }
      if (setK === 'Cottage Garden') {
        const HW = K.tones(under(hx(HOUSES[houseK]), 1)), corner = Math.round(n * (0.5 + key * (g.home ? 0.1 : R.range(0.06, 0.14))));
        const onWall = x => key > 0 ? x >= corner : x < corner;
        const tc = mix(sky[4], TM.amb, 0.45);
        for (let k = 0; k < 2; k++) { const tx = corner - key * (8 + k * 12) * s; line(bg, tx, G, tx + k, G - (20 - k * 5) * s, tc); for (let q = 0; q < 5; q++) { const y = G - (6 + q * 3) * s; line(bg, tx, y, tx + (q & 1 ? 1 : -1) * (5 - q * 0.6) * s, y - 3 * s, tc); } }
        for (let y = 0; y < G; y++) for (let x = 0; x < n; x++) if (onWall(x)) {
          const plank = y % Math.round(3 * s) === 2;
          bg.d[y * n + x] = x === corner || x === corner - 1 ? HW[key > 0 ? 3 : 1] : plank ? HW[0] : HW[1];
        }
        for (let x = 0; x < n; x++) if (onWall(x)) for (let y = G - 2; y < G; y++) bg.d[y * n + x] = SN[3];
        const ww = Math.round(12 * s), wh = Math.round(14 * s), wy = Math.round(n * 0.12);
        const winX = key > 0 ? Math.min(n - ww - 2, corner + 4) : Math.max(2, corner - ww - 4);
        const WIN = warm ? pal(['#d07a32', '#f4a844', '#ffd27a', '#fff0c0']) : pal(['#4a5a80', '#6a7aa0', '#8a9ac0', '#b8c6dc']);
        const frame = under(hx('#e8e0d0'), 2);
        if (warm) shine(bg, halo(n, winX + ww / 2, wy + wh / 2, ww * 1.4), TM.key, 0.3);
        rect(bg, winX - 1, wy - 1, ww + 2, wh + 2, frame);
        for (let y = 0; y < wh; y++) for (let x = 0; x < ww; x++) {
          const v = warm ? 1 - Math.hypot((x + 0.5 - ww / 2) / ww, (y + 0.5 - wh * 0.7) / wh) * 1.6 : 0.4 + ((x + y) % 9 < 2 ? 0.4 : 0) + y / wh * 0.2;
          bg.d[(wy + y) * n + winX + x] = WIN[clamp(Math.floor(v * 4), 0, 3)];
        }
        const CUR = K.tones(under(hx(warm ? '#b8483a' : '#7a5a6a'), 2));
        for (let y = 0; y < wh; y++) { const w = 2 + Math.round(y / wh * 1.5); for (let q = 0; q < w; q++) { put(bg, winX + q, wy + y, q === w - 1 ? CUR[1] : CUR[2]); put(bg, winX + ww - 1 - q, wy + y, q === w - 1 ? CUR[1] : CUR[2]); } }
        rect(bg, winX, wy + Math.round(wh / 2), ww, 1, frame); rect(bg, winX + Math.floor(ww / 2), wy, 1, wh, frame);
        rect(bg, winX - 2, wy + wh + 1, ww + 4, 1, SN[5]); rect(bg, winX - 2, wy + wh + 2, ww + 4, 1, frame);
        lights.push({ x: winX + ww / 2, w: ww });
      } else if (setK === 'Lamp Park') {
        const far = mix(sky[5], TM.amb, 0.45);
        for (let k = 0, x = -3; x < n + 4; k++) {
          const h = (6 + 7 * K.hash(k, 1, seed)) * s, w = h * 0.45;
          for (let q = 0; q < h; q++) { const hw = Math.max(0, w * q / h); for (let xx = Math.round(x - hw); xx <= Math.round(x + hw); xx++) put(bg, xx, G - h + q, q % 3 === 0 && (xx - x) * key > 0 ? mix(far, SN[4], 0.5) : far); }
          x += w * 1.5 + K.hash(k, 2, seed) * 2.5 * s;
        }
        // snowy iron fence & park bench beside lamp so park feels rich
        const pc = mix(hx('#1a1c2c'), TM.amb, 0.3);
        for (let x = 0; x < n; x += 5) { rect(bg, x, G - 5 * s, 1, 5 * s, pc); put(bg, x, G - 6 * s, SN[4]); }
        rect(bg, 0, G - 4 * s, n, 1, pc);
        const lx = Math.round(n * (0.5 + key * 0.32)), ly = Math.round(n * 0.14);
        if (warm) shine(bg, halo(n, lx, ly + 2, 16 * s, 5), TM.key, 0.34);
        rect(bg, lx, ly + 3, Math.max(1, Math.round(s * 1.2)), G + 4 * s - ly, pc);
        rect(bg, lx - 1, ly + 4 * s, 3, 1, pc);
        const LP = warm ? pal(['#f0a040', '#ffd27a', '#fff0c0']) : pal(['#8a96b4', '#a8b4cc', '#c4cede']);
        rect(bg, lx - 2, ly - 2, 5, 1, pc); rect(bg, lx - 2, ly + 3, 5, 1, pc);
        rect(bg, lx - 2, ly - 1, 5, 4, LP[0]); rect(bg, lx - 1, ly - 1, 3, 4, LP[1]); put(bg, lx, ly + 1, LP[2]); put(bg, lx, ly, LP[2]);
        rect(bg, lx - 2, ly - 3, 5, 1, SN[5]); put(bg, lx, ly - 4, pc);
        lights.push({ x: lx, w: 7 * s });
      } else if (setK === 'Pine Woods') {
        const PINE = pal(['#1a2d36', '#284448', '#3c625e']).map((c, k) => under(c, k, 3));
        for (let k = 0; k < 6; k++) {
          const px = Math.round(k * 9 * s + (K.hash(k, 1, seed) - 0.5) * 4 * s), ph = (14 + K.hash(k, 2, seed) * 10) * s, pw = ph * 0.42;
          for (let q = 0; q < ph; q++) {
            const hw = pw * q / ph;
            for (let xx = Math.round(px - hw); xx <= Math.round(px + hw); xx++) put(bg, xx, G - ph + q, (q % 4 === 0 && (xx - px) * key > -hw * 0.2) ? SN[4] : PINE[(xx - px) * key > 0 ? 2 : 1]);
          }
        }
        // tiny glowing distant cabin nestled in the pines!
        const cbx = Math.round(n * (0.5 + key * 0.3)), cby = G - 7 * s;
        rect(bg, cbx - 5, cby, 11, 7, under(hx('#543428'), 1));
        poly(bg, [cbx - 6, cby, cbx, cby - 4 * s, cbx + 6, cby], SN[5]);
        rect(bg, cbx + 2, cby - 5 * s, 2, 3, under(hx('#543428'), 0));
        rect(bg, cbx - 2, cby + 2, 4, 3, warm ? hx('#ffd27a') : hx('#8a9ac0'));
        if (warm) { shine(bg, halo(n, cbx, cby + 3, 11 * s, 4), TM.key, 0.28); lights.push({ x: cbx, w: 7 * s }); }
      } else if (setK === 'Frozen Pond') {
        const far = mix(sky[4], TM.amb, 0.45);
        for (let k = 0; k < 7; k++) { const px = k * 8 * s, ph = (7 + K.hash(k, 4, seed) * 7) * s; poly(bg, [px - 4 * s, G, px, G - ph, px + 4 * s, G], far); }
        const mx = Math.round(n * (0.5 + key * 0.28)), my = Math.round(n * 0.18);
        disc(bg, mx, my, 4 * s, warm ? hx('#ffe8b4') : WHITE);
        lights.push({ x: mx, w: 8 * s });
      } else {
        // Village Square: gabled village rooflines + warm overhead festive fairy-light string!
        const R1 = under(hx('#383044'), 1), R2 = under(hx('#523a46'), 2);
        for (const [hx0, hw, hh] of [[2, 13, 14], [15, 11, 11], [27, 12, 16], [39, 12, 12]]) {
          rect(bg, hx0, G - hh, hw, hh, (hx0 & 1) ? R1 : R2);
          poly(bg, [hx0 - 1, G - hh, hx0 + hw / 2, G - hh - 5 * s, hx0 + hw + 1, G - hh], SN[5]);
          if (warm) rect(bg, hx0 + 3, G - hh + 4, 3, 4, hx('#ffcf6a'));
        }
        lights.push({ x: n * (0.5 + key * 0.25), w: 12 * s });
      }

      // snowy ground + frozen pond ice sheen + warm light pools + footprints
      for (let y = G; y < n; y++) for (let x = 0; x < n; x++) {
        const z = (y - G) / (n - G), wave = Math.sin(x * 0.19 / s + seed) * 0.5 + Math.sin(x * 0.07 / s + y * 0.3) * 0.5;
        if (setK === 'Frozen Pond' && z < 0.45 && Math.abs(x - n * (0.5 + key * 0.18)) < 18 * s) {
          bg.d[y * n + x] = ((x + y * 2) % 9 === 0) ? SN[5] : mix(SN[2], sky[2], 0.45);
        } else {
          bg.d[y * n + x] = SN[z < 0.12 || wave + z * 1.4 > 0.9 ? 4 : 3];
        }
      }
      if (warm) for (const L of lights) for (let y = G; y < n; y++) {
        const z = (y - G) / (n - G), half = L.w * (0.6 + z * 1.2), mid = L.x + key * z * 5 * s;
        for (let x = Math.max(0, Math.floor(mid - half)); x < Math.min(n, mid + half); x++) {
          const e = Math.abs(x + 0.5 - mid) / half;
          if (e < 0.7 || X.dith4(x, y) > (e - 0.7) / 0.3) bg.d[y * n + x] = mix(bg.d[y * n + x], TM.key, 0.22 * (1 - z * 0.4));
        }
      }
      const fx0 = n * (0.5 + wd * 0.5), fy0 = n - 2, fx1 = cx + wd * (r1 + 2 * s), fy1 = yb - 2 * s, steps = Math.max(2, Math.round(Math.abs(fx1 - fx0) / (3 * s)));
      for (let k = 0; k <= steps; k++) {
        const v = k / steps, x = Math.round(fx0 + (fx1 - fx0) * v), y = Math.round(fy0 + (fy1 - fy0) * v + ((k & 1) ? 1 : -1) * s);
        rect(bg, x, y, 2, 1, SN[1]); put(bg, x + (wd > 0 ? 0 : 1), y + 1, SN[2]); rect(bg, x, y - 1, 2, 1, SN[2]);
      }

      // ---- companion static snow sculptures (Snow Pup or Mini Snowman)
      const SC = pal(OF.scarf).map(c => under(c, 2.5)), SCd = SC.map(c => mix(shade(c, 0.7), TM.amb, 0.15));
      const COAL = mix(hx('#14121a'), TM.amb, 0.2), CAR = pal(['#b04a1c', '#ec7a2a', '#fca858']).map((c, k) => under(c, k + 2, 4));
      if (compK === 'Snow Pup') {
        const px0 = clamp(Math.round(cx + key * (r1 + 7 * s)), 6, n - 7), py0 = yb - 2;
        const PL = K.layer(n);
        K.ell(PL, px0, py0 - 2.5 * s, 3.6 * s, 2.5 * s, (x, y, nx) => nx * key > 0.2 ? SN[5] : SN[3]);
        K.ell(PL, px0 - key * 2.5 * s, py0 - 5.5 * s, 2.3 * s, 2.2 * s, (x, y, nx) => nx * key > 0.2 ? SN[5] : SN[4]);
        K.commit(bg, PL, ink);
        put(bg, px0 - key * 3 * s, py0 - 6 * s, COAL); put(bg, px0 - key * 4 * s, py0 - 5 * s, COAL);
        rect(bg, px0 - key * 2.5 * s - 1, py0 - 4 * s, 3, 1, SC[0]);
      } else if (compK === 'Mini Snowman') {
        const mx0 = clamp(Math.round(cx + key * (r1 + 7.5 * s)), 6, n - 7), my0 = yb - 1;
        const ML = K.layer(n);
        K.ell(ML, mx0, my0 - 3 * s, 3.6 * s, 3.2 * s, (x, y, nx) => nx * key > 0.3 ? SN[5] : SN[3]);
        K.ell(ML, mx0, my0 - 7.5 * s, 2.6 * s, 2.5 * s, (x, y, nx) => nx * key > 0.3 ? SN[5] : SN[4]);
        K.commit(bg, ML, ink);
        put(bg, mx0 - 1, my0 - 8 * s, COAL); put(bg, mx0 + 1, my0 - 8 * s, COAL); put(bg, mx0, my0 - 7 * s, CAR[1]);
        rect(bg, mx0 - 2, my0 - 5.5 * s, 5, 1, SC[0]);
      }

      // ---- snowman body (separate hat layer so tapping his hat pops it up in the air!)
      K.ell(bg, cx - key * 3 * s, yb, r1 * 1.2, 1.8 * s, (x, y) => mix(bg.d[y * n + x], SN[1], 0.6));
      const rimC = warm ? mix(SN[5], TM.key, 0.5) : SN[5];
      const ball = (cy, r) => {
        const L = K.layer(n);
        K.ell(L, cx, cy, r, r * 0.94, (x, y, nx, ny) => {
          const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), l = nx * 0.3 * key - ny * 0.55 + nz * 0.55;
          if (nx * key > 0.5 && nx * nx + ny * ny > 0.62 && ny < 0.6) return rimC;
          return SN[l > 0.5 ? 5 : l > 0.15 ? 4 : l > -0.2 ? 3 : 2];
        });
        K.commit(bg, L, ink);
      };
      ball(c1, r1); ball(c2, r2); ball(c3, r3);

      // twig arms + optional hung hand-lantern
      const TW = pal(['#3a2418', '#5e3e26']).map((c, k) => under(c, k, 2));
      let lanternPt = null, lanternHalo = null;
      for (const q of [-1, 1]) {
        const up = q === face ? R.range(0.42, 0.72) : R.range(-0.22, 0.12);
        const x0 = cx + q * r2 * 0.9, y0 = c2 - r2 * 0.25, len = 8.8 * s * sz, x1 = x0 + q * len * Math.cos(up), y1 = y0 - len * Math.sin(up);
        line(bg, x0, y0, x1, y1, TW[0]); line(bg, x0, y0 - 1, x0 + (x1 - x0) * 0.5, y0 - 1 + (y1 - y0) * 0.5, TW[1]);
        line(bg, x0 + (x1 - x0) * 0.7, y0 + (y1 - y0) * 0.7, x1 + q, y1 - 2.3 * s, TW[0]);
        line(bg, x1, y1, x1 + q * 2.2 * s, y1 + 0.3, TW[0]);
        if (compK === 'Lantern' && q === face) {
          lanternPt = { x: Math.round(x1), y: Math.round(y1 + 2.5 * s) };
          lanternHalo = halo(n, lanternPt.x, lanternPt.y, 12 * s, 4);
        }
      }

      // face & crisp centered buttons (separated cleanly from scarf!)
      const fxc = Math.round(cx + face * 0.6 * s), ey = Math.round(c3 - r3 * 0.35);
      for (const q of [-1, 1]) {
        const x = Math.round(fxc + q * r3 * 0.4) - (q < 0 ? 1 : 0);
        rect(bg, x, ey, r3 > 5.1 * s ? 2 : 1, 2, COAL);
        put(bg, x + (key > 0 ? 1 : 0), ey, r3 > 5.1 * s ? mix(COAL, SN[4], 0.45) : COAL);
      }
      for (let k = -2; k <= 2; k++) put(bg, fxc + Math.round(k * 1.2 * s), Math.round(c3 + r3 * 0.48) - (Math.abs(k) === 2 ? 1 : 0), COAL);
      const ny0 = Math.round(c3 + r3 * 0.04);
      rect(bg, fxc - (face < 0 ? 1 : 0), ny0, 2, 2, CAR[1]); put(bg, fxc + (face > 0 ? 0 : -1), ny0, CAR[2]);
      for (let k = 2; k <= 4; k++) put(bg, fxc + face * k - (face < 0 ? 1 : 0) + (face > 0 ? -1 : 1), ny0 + (k > 2 ? 1 : 0), k === 4 ? CAR[0] : CAR[1]);
      const BT = btnK === 'Coal' ? [COAL, mix(COAL, SN[3], 0.35)]
        : btnK === 'Stones' ? [under(hx('#585460'), 1), under(hx('#96929e'), 3)]
        : btnK === 'Gold' ? [under(hx('#b88422'), 2), under(hx('#ffe078'), 4)]
        : [under(hx('#a82424'), 2), under(hx('#ec564c'), 3)];
      for (let k = 0; k < 3; k++) {
        const by = Math.round(c2 - r2 * 0.22 + k * r2 * 0.42), bx = Math.round(cx + face * 0.4 * s) - 1;
        rect(bg, bx, by, 2, 2, BT[0]); put(bg, bx + (key > 0 ? 1 : 0), by, BT[1]);
      }

      // hat drawn onto its own reusable layer `hatL` so tapping his head bounces his hat!
      const HL = K.layer(n), hatL = K.layer(n), hatBase = Math.round(c3 - r3 * 0.8), hw = Math.round(r3 * 0.75);
      let perch;
      if (hatK === 'Top Hat') {
        const HT = K.tones(under(hx('#3e3a4c'), 2)), h = Math.round(5.5 * s * sz);
        rect(HL, cx - hw - 2, hatBase, hw * 2 + 5, 1, HT[1]);
        for (let y = hatBase - h; y < hatBase; y++) for (let x = cx - hw; x <= cx + hw; x++) put(HL, x, y, y >= hatBase - 2 ? SC[0] : (x - cx) * key > hw * 0.45 ? HT[3] : (x - cx) * key < -hw * 0.5 ? HT[1] : HT[2]);
        perch = { y: hatBase - h - 1, x0: cx - hw, x1: cx + hw };
      } else if (hatK === 'Bobble Hat') {
        const h = Math.round(4.5 * s * sz);
        K.ell(HL, cx + 0.5, hatBase + 0.5, hw + 1.5, h + 0.5, (x, y, nx) => y > hatBase ? 0 : y >= hatBase - 1 ? (x & 1 ? SC[1] : SC[0]) : ((hatBase - y) >> 1) & 1 ? SC[1] : nx * key > 0.4 ? mix(SC[0], WHITE, 0.15) : SC[0]);
        K.ell(HL, cx + 0.5, hatBase - h - 0.5, 2 * s, 1.8 * s, (x, y, nx, ny) => nx * key - ny > 0.4 ? mix(SC[1], WHITE, 0.2) : SC[1]);
        perch = { y: hatBase - h, x0: cx - hw + 1, x1: cx + hw - 1 };
      } else if (hatK === 'Bucket') {
        const BK2 = K.tones(under(hx('#8894a8'), 2)), h = Math.round(6 * s * sz);
        for (let k = 0; k < h; k++) { const w = hw - 1 + Math.round(k * 0.4), y = hatBase - h + k + 1; for (let x = cx - w; x <= cx + w; x++) put(HL, x, y, k === h - 1 || k === 1 ? BK2[1] : (x - cx) * key > w * 0.3 ? BK2[3] : BK2[2]); }
        perch = { y: hatBase - h, x0: cx - hw + 1, x1: cx + hw - 1 };
      } else if (hatK === 'Earmuffs') {
        for (let a = 0; a <= 10; a++) {
          const th = Math.PI + a / 10 * Math.PI;
          put(HL, cx + Math.cos(th) * (r3 + 0.6), c3 + Math.sin(th) * (r3 + 0.6), SC[0]);
        }
        disc(HL, cx - r3 - 0.5, c3, 2.2 * s, SC[1]); disc(HL, cx + r3 + 0.5, c3, 2.2 * s, SC[1]);
        perch = { y: hatBase - 1, x0: cx - hw + 1, x1: cx + hw - 1 };
      } else if (hatK === 'Santa') {
        const h = Math.round(6 * s * sz);
        rect(HL, cx - hw - 1, hatBase - 1, hw * 2 + 3, 2, SN[5]);
        poly(HL, [cx - hw, hatBase - 1, cx + hw, hatBase - 1, cx + wd * (hw + 2), hatBase - h], SC[0]);
        disc(HL, cx + wd * (hw + 2), hatBase - h + 1, 1.6 * s, SN[5]);
        perch = { y: hatBase - h + 1, x0: cx - hw + 1, x1: cx + hw - 1 };
      } else {
        // Golden Crown
        const GD = pal(['#9a681c', '#d8a234', '#ffe278']).map((c, k) => under(c, k + 1, 4));
        rect(HL, cx - hw, hatBase - 2, hw * 2 + 1, 3, GD[1]);
        for (let k = -hw; k <= hw; k += 2) { put(HL, cx + k, hatBase - 3, GD[2]); put(HL, cx + k, hatBase - 4, GD[2]); }
        perch = { y: hatBase - 4, x0: cx - hw + 1, x1: cx + hw - 1 };
      }
      rim(HL, key, 0, c => mix(c, TM.key, warm ? 0.35 : 0.15));
      K.commit(hatL, HL, ink);
      if (hatK === 'Top Hat' || hatK === 'Bucket') rect(hatL, perch.x0, perch.y + 1, perch.x1 - perch.x0 + 1, 1, SN[5]);

      // scarf collar cleanly placed; tail tucked on outer flank so center buttons stay clear!
      const neck = Math.round(c3 + r3 * 0.8), nw = Math.round(r3 * 0.95);
      for (let y = neck - 1; y <= neck + 1; y++) for (let x = cx - nw; x <= cx + nw; x++) put(bg, x, y, (x + 20) % 4 < 1 ? SC[1] : y === neck + 1 ? SCd[0] : SC[0]);
      put(bg, cx - nw - 1, neck, ink); put(bg, cx + nw + 1, neck, ink);
      const tailX = cx + wd * (nw - 1), TAILN = Math.round(6.5 * s * sz);

      // ---- moving things: snow, birds, snowballs, fairy lights, aurora
      const flakes = [];
      for (let k = 0; k < 48; k++) flakes.push({ x0: R() * n, y0: R() * n, v: R.range(2.5, 5.2) * s, ph: R.range(0, TAU), near: k % 3 === 0 });
      const birds = [], MAXB = 4, BW = 7;
      const groundSpot = x => ({ y: Math.round(G + 4 * s + K.hash(x | 0, 2, seed) * 3 * s) - 4, x0: x - 5 * s, x1: x + 5 * s });
      birds.push({ x: (perch.x0 + perch.x1) / 2 - 3, y: perch.y - 4, f: -face, ph: R.range(0, 9), st: 'sit', x0: perch.x0 - 2, x1: perch.x1 - 4, home: true });
      if (g.home || compK === 'Cardinal Pair' || R.bool(0.55)) {
        const gx = cx - wd * (r1 + 7 * s), sp = groundSpot(gx);
        birds.push({ x: gx, y: sp.y, f: wd, ph: R.range(0, 9), st: 'sit', x0: sp.x0, x1: sp.x1, home: true });
      }
      const BC = compK === 'Cardinal Pair'
        ? { h: under(hx('#d82a2a'), 3), b: under(hx('#b82024'), 2), r: under(hx('#ee4238'), 3), e: ink, k: under(hx('#f4a832'), 3), l: ink, w: under(hx('#8e1a20'), 1) }
        : { h: under(hx('#6a5040'), 1), b: under(hx('#86705a'), 2), r: under(hx('#e8642c'), 3), e: ink, k: ink, l: ink, w: under(hx('#5a4436'), 1) };
      const AUR = pal(['#2c94a8', '#52d6d0', '#a47ce8']);
      const FAIRY = pal(['#ffbe52', '#ff7c68', '#78d4e8', '#ffe484']);
      const balls = [], splats = [], puffs = [], flurries = [];
      const inBall = (x, y, c, r) => ((x - cx) / r) ** 2 + ((y - c) / r) ** 2 < 1.12;
      const onHat = (x, y) => y > perch.y - 4 && y < hatBase + 2 && x > perch.x0 - 4 && x < perch.x1 + 4;
      const onMan = (x, y) => inBall(x, y, c1, r1) || inBall(x, y, c2, r2) || inBall(x, y, c3, r3) || onHat(x, y);
      let hatPop = -9, gustBoost = 0, gustDir = wd, actCnt = 0;
      const ah = () => K.hash(actCnt++, 83, seed);
      function scare(t) { for (const b of birds) if (b.st === 'sit' || b.st === 'land') { b.st = 'flee'; b.t0 = t; b.sx = b.x; b.sy = b.y; } }

      return (t) => {
        // ---- tap & drag interaction
        for (const tp of g.input.taps()) {
          const x = tp.x * n, y = tp.y * n;
          if (onMan(x, y)) { balls.push({ tx: x, ty: y, sx: n * 0.5 + (x - n * 0.5) * 0.4, t0: t, popHat: onHat(x, y) || inBall(x, y, c3, r3) }); continue; }
          let spot;
          if (Math.abs(x - (perch.x0 + perch.x1) / 2) < 9 * s && y < hatBase) spot = { y: perch.y - 4, x: clamp(x - 3, perch.x0 - 2, perch.x1 - 4), x0: perch.x0 - 2, x1: perch.x1 - 4 };
          else { const sp = groundSpot(x); spot = { y: Math.max(sp.y, Math.min(n - 5, Math.round(y) - 4)), x: clamp(x - 3, 0, n - BW), x0: sp.x0, x1: sp.x1 }; }
          if (birds.length >= MAXB) { const i = birds.findIndex(b => !b.home); birds.splice(i >= 0 ? i : 0, 1); }
          const from = x < n / 2 ? -BW : n;
          birds.push({ x: spot.x, y: spot.y, sx: from, sy: Math.max(-5, spot.y - 16 * s), tx: spot.x, ty: spot.y, st: 'land', t0: t, f: from < 0 ? 1 : -1, ph: t, x0: spot.x0, x1: spot.x1, home: false });
          for (let q = 0; q < 6; q++) puffs.push({ x, y, a: q / 6 * TAU, t0: t });
        }
        if (g.input.down && g.input.inside) {
          const x = g.input.x * n, y = g.input.y * n;
          gustBoost = Math.min(4.2, gustBoost + 0.55);
          gustDir = x > cx ? 1 : -1;
          for (let q = 0; q < 3; q++) flurries.push({ x: x + (ah() - 0.5) * 8, y: y + (ah() - 0.5) * 8, vx: gustDir * (14 + ah() * 10) * s, vy: (ah() - 0.5) * 10 * s, t0: t });
        }
        gustBoost *= 0.9;
        const wind = 0.6 + 0.5 * Math.sin(t * 0.37 + seed) + 0.6 * Math.pow(Math.max(0, Math.sin(t * 0.19)), 6) + gustBoost;

        d.set(bg.d);
        // animated aurora ribbons on Aurora time
        if (TM.aurora) {
          for (let x = 0; x < n; x++) {
            const ay = Math.round(6 * s + Math.sin(x * 0.13 + t * 1.1) * 3 * s);
            for (let dy = 0; dy < 6; dy++) {
              const yy = ay + dy; if (yy < 0 || yy >= G - 2) continue;
              if (bg.d[yy * n + x] === sky[0] || bg.d[yy * n + x] === sky[1] || bg.d[yy * n + x] === sky[2]) {
                d[yy * n + x] = mix(d[yy * n + x], AUR[dy > 3 ? 2 : dy > 1 ? 1 : 0], (1 - dy / 6) * 0.5);
              }
            }
          }
        }
        // festive fairy-light string across Village Square
        if (setK === 'Village Square') {
          for (let x = 0; x < n; x++) {
            const sy = Math.round(5 * s + Math.sin(x / n * Math.PI) * 5 * s);
            put(g, x, sy, ink);
            if (x % 5 === 2) {
              const fc = FAIRY[((x / 5 | 0) + Math.floor(t * 1.5)) % FAIRY.length];
              put(g, x, sy + 1, fc);
              if ((Math.floor(t * 3 + x) & 1)) put(g, x, sy + 2, mix(fc, WHITE, 0.4));
            }
          }
        }
        // hand-lantern warm flickering pool
        if (lanternHalo) {
          const lfl = 0.24 + 0.08 * Math.sin(t * 8 + seed);
          shine(g, lanternHalo, TM.key, lfl);
          rect(g, lanternPt.x - 1, lanternPt.y - 2, 3, 4, ink);
          rect(g, lanternPt.x - 1, lanternPt.y - 1, 3, 2, hx('#ffa838'));
          put(g, lanternPt.x, lanternPt.y - 1, hx('#fff4cc'));
        }
        // far snow
        for (const F of flakes) {
          if (F.near) continue;
          const y = ((F.y0 + F.v * t) % (n + 4)) - 2, x = (((F.x0 + wd * wind * t * 2 * s + Math.sin(t * 0.9 + F.ph) * 1.5) % n) + n) % n;
          put(g, x, y, SN[4]);
        }
        // draw hat (pops up & bounces when hit by a snowball!)
        const ha = t - hatPop;
        const hatLift = ha >= 0 && ha < 0.7 ? -Math.round(Math.sin(ha / 0.7 * Math.PI) * 7 * s) : 0;
        const hatShiftX = ha >= 0 && ha < 0.7 ? Math.round(Math.sin(ha / 0.7 * TAU) * 1.5) : 0;
        overShift(g, hatL, hatShiftX, hatLift);
        for (const p of splats) put(g, p[0], p[1], p[2]);
        // scarf tail flapping downwind
        for (let k = 0; k < TAILN; k++) {
          const sway = wd * (wind * k * 0.3 + Math.sin(t * 7 - k * 0.8) * k * 0.14), x = Math.round(tailX + sway), y = neck + 1 + k - Math.round(Math.abs(sway) * 0.25);
          const c = (k + 1) % 4 === 0 ? SC[1] : SC[0];
          put(g, x, y, c); put(g, x + 1, y, k & 1 ? SCd[0] : c); put(g, x - 1, y, ink); put(g, x + 2, y, ink);
          if (k === TAILN - 1) { put(g, x, y + 1, (Math.floor(t * 8) & 1) ? SC[1] : SC[0]); put(g, x + 1, y + 1 + (Math.floor(t * 8) & 1), SC[1]); }
        }
        // birds
        for (const b of birds) {
          let spr = BIRD.sit, x = b.x, y = b.y;
          if (b.st === 'sit') {
            const slot = Math.floor((t + b.ph) / 1.3), u = (t + b.ph) / 1.3 - slot, r = K.hash(slot, 7, seed + (b.ph * 10 | 0));
            if (r < 0.35 && u < 0.3) {
              const nx2 = b.x0 + K.hash(slot, 8, seed + (b.ph * 10 | 0)) * Math.max(0, b.x1 - b.x0);
              x = b.x + (nx2 - b.x) * (u / 0.3); y = b.y - Math.round(Math.sin(u / 0.3 * Math.PI) * 2); spr = BIRD.hop;
              if (u > 0.22) { b.x = nx2; b.f = nx2 >= b.x ? 1 : -1; }
            } else if (r > 0.62 && u > 0.35 && u < 0.75) spr = BIRD.peck;
            else if (r > 0.5 && r < 0.62 && u > 0.5) b.f = K.hash(slot, 9, seed) < 0.5 ? 1 : -1;
          } else if (b.st === 'flee') {
            const a = t - b.t0; x = b.sx + b.f * a * 16 * s; y = b.sy - a * 12 * s; spr = (Math.floor(t * 10) & 1) ? BIRD.fly : BIRD.fly2;
            if (a > (b.home ? 5 : 2)) { if (b.home) { b.st = 'land'; b.t0 = t; b.sx = b.f > 0 ? n + 2 : -BW - 2; b.sy = -6; b.tx = b.x; b.ty = b.y; b.f = -b.f; } else b.st = 'gone'; }
          } else if (b.st === 'land') {
            const a = clamp((t - b.t0) / 1.4, 0, 1), e = 1 - (1 - a) * (1 - a);
            x = b.sx + (b.tx - b.sx) * e; y = b.sy + (b.ty - b.sy) * e - Math.sin(a * Math.PI) * 3 * s; spr = a < 1 ? ((Math.floor(t * 10) & 1) ? BIRD.fly : BIRD.fly2) : BIRD.sit;
            if (a >= 1) { b.st = 'sit'; b.x = b.tx; b.y = b.ty; b.ph = t; }
          } else continue;
          K.blit(g, spr, x, y, BC, b.f < 0);
        }
        // near snow
        for (const F of flakes) {
          if (!F.near) continue;
          const y = ((F.y0 + F.v * 1.3 * t) % (n + 4)) - 2, x = (((F.x0 + wd * wind * t * 2.6 * s + Math.sin(t * 0.9 + F.ph) * 2) % n) + n) % n;
          put(g, x, y, SN[5]); put(g, x + 1, y, SN[4]);
        }
        // drag-swirled blizzard snow flurries
        for (let k = flurries.length - 1; k >= 0; k--) {
          const fl = flurries[k], a = t - fl.t0; if (a > 0.75) { flurries.splice(k, 1); continue; }
          const fx = fl.x + fl.vx * a, fy = fl.y + fl.vy * a + Math.sin(a * 14 + k) * 2 * s;
          put(g, fx, fy, WHITE); put(g, fx + 1, fy, SN[5]);
        }
        // snowballs
        for (let k = balls.length - 1; k >= 0; k--) {
          const B = balls[k], a = (t - B.t0) / 0.45;
          if (a >= 1) {
            balls.splice(k, 1); scare(t);
            if (B.popHat) hatPop = t;
            for (let q = 0; q < 9; q++) { const px0 = Math.round(B.tx + (K.hash(q, splats.length, seed) - 0.5) * 4 * s), py0 = Math.round(B.ty + (K.hash(q, 3 + splats.length, seed) - 0.5) * 3 * s); if (onMan(px0, py0)) splats.push([px0, py0, q < 4 ? WHITE : SN[5]]); }
            if (splats.length > 160) splats.splice(0, splats.length - 160);
            for (let q = 0; q < 8; q++) puffs.push({ x: B.tx, y: B.ty, a: q / 8 * TAU, t0: t });
            continue;
          }
          const x = B.sx + (B.tx - B.sx) * a, y = n + 3 + (B.ty - n - 3) * a - Math.sin(a * Math.PI) * 8 * s, r = (2.6 - a * 1.3) * s;
          K.ell(g, x, y, r, r, (xx, yy, ex2, ey2) => ex2 * key - ey2 > 0.6 ? WHITE : ex2 * key - ey2 < -0.7 ? SN[3] : SN[5]);
        }
        for (let k = puffs.length - 1; k >= 0; k--) {
          const p = puffs[k], a = t - p.t0; if (a > 0.6) { puffs.splice(k, 1); continue; }
          const x = p.x + Math.cos(p.a) * a * 12 * s, y = p.y + Math.sin(p.a) * a * 9 * s + a * a * 10;
          put(g, x, y, a < 0.3 ? WHITE : SN[5]); if (a < 0.3) put(g, x + 1, y, SN[5]);
        }
        // Extra shown-only Sky Detail
        if (skyDetK === 'Crescent Moon' && setK !== 'Frozen Pond') {
          const mx = key > 0 ? 8 : n - 9, my = 8;
          for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
            const r1 = dx * dx + dy * dy, r2 = (dx - 1.3) * (dx - 1.3) + (dy + 0.3) * (dy + 0.3);
            if (r1 <= 5 && r2 > 3.2) put(g, mx + dx, my + dy, r1 <= 2 ? hx('#fff4cc') : hx('#dcd2b2'));
          }
        } else if (skyDetK === 'Chimney Smoke') {
          const sx = key > 0 ? n - 8 : 8, sy = 7;
          for (let q = 0; q < 4; q++) {
            const u = ((t * 0.32 + q * 0.25) % 1);
            const px = Math.round(sx + wd * u * 7 + Math.sin(u * 6) * 0.8), py = Math.round(sy - u * 6);
            if (py >= 0 && px >= 0 && px < n) d[py * n + px] = mix(d[py * n + px], SN[5], (1 - u) * 0.65);
          }
        } else if (skyDetK === 'Shooting Star') {
          const u = (t * 0.35) % 2.4;
          if (u < 0.65) {
            const p = u / 0.65, sx = Math.round(4 + p * 26), sy = Math.round(3 + p * 8);
            if (sx < n - 1 && sy < G - 2) { put(g, sx, sy, WHITE); put(g, sx - 1, sy, hx('#ffeaa0')); put(g, sx - 2, sy - 1, hx('#a8c4f4')); }
          }
        } else if (skyDetK === 'Ice Crystals') {
          for (let k = 0; k < 5; k++) {
            const ix = Math.round(K.hash(k, 31, seed) * (n - 6) + 3), iy = Math.round(K.hash(k, 37, seed) * (G - 6) + 3);
            if (((t * 4 + k) | 0) % 3 === 0) { put(g, ix, iy, WHITE); put(g, ix - 1, iy, SN[5]); put(g, ix + 1, iy, SN[5]); put(g, ix, iy - 1, SN[5]); put(g, ix, iy + 1, SN[5]); }
          }
        }
        // Extra shown-only Winter Prop
        if (propK === 'Broomstick') {
          const bx = Math.round(cx - face * (r2 + 5)), by = yb - 1;
          line(g, bx, by - 14, bx - face * 2, by - 3, TW[1]);
          rect(g, bx - face * 2 - 2, by - 3, 5, 3, hx('#c49642')); rect(g, bx - face * 2 - 1, by - 3, 3, 1, SC[0]);
        } else if (propK === 'Wooden Sled') {
          const sx = clamp(Math.round(cx - key * (r1 + 8)), 4, n - 12), sy = yb - 2;
          rect(g, sx, sy, 9, 1, hx('#c03830')); rect(g, sx + 1, sy - 1, 7, 1, hx('#e05648'));
          rect(g, sx - 1, sy + 2, 10, 1, hx('#8a8e9c')); put(g, sx - 1, sy + 1, hx('#8a8e9c')); put(g, sx + 2, sy + 1, TW[0]); put(g, sx + 6, sy + 1, TW[0]);
        } else if (propK === 'Snowy Mailbox') {
          const mx = clamp(Math.round(cx - key * (r1 + 8)), 4, n - 7), my = yb - 1;
          rect(g, mx, my - 9, 2, 9, TW[0]); rect(g, mx - 2, my - 12, 6, 3, hx('#3a5c90'));
          rect(g, mx - 2, my - 13, 6, 1, SN[5]); put(g, mx + 3, my - 11, hx('#e04438'));
        } else if (propK === 'Holly Sprig') {
          const hx0 = cx + 2, hy0 = hatBase - 1 + hatLift;
          put(g, hx0 - 1, hy0, hx('#266a34')); put(g, hx0 + 1, hy0, hx('#266a34')); put(g, hx0, hy0 - 1, hx('#3a8e46'));
          put(g, hx0, hy0, hx('#e03030')); put(g, hx0 + 1, hy0 - 1, hx('#ff5a50'));
        }
        // Rare Find Tier 1: Starlight Scarf — glittering golden stars & shimmer woven into scarf & hat!
        if (rf.tier === 1) {
          const g1 = hx('#f2c43a'), g2 = hx('#fff49c');
          for (let q = -nw; q <= nw; q += 2) {
            const tw = ((t * 5 + q) | 0) % 3 === 0;
            put(g, cx + q, neck, tw ? WHITE : g1);
          }
          for (let k = 0; k < 4; k++) {
            const sx = Math.round(cx + Math.sin(t * 2.2 + k * 1.6) * (nw + 3)), sy = Math.round(neck - 2 + Math.cos(t * 1.8 + k * 2.1) * 5);
            if (((t * 6 + k) | 0) & 1) put(g, sx, sy, k & 1 ? WHITE : g2);
          }
        }
        // Rare Find Tier 2: Secret Arctic Fox curled happily beside the snowman!
        if (rf.tier === 2) {
          const dir = rfFoxSide;
          const fx = clamp(Math.round(cx - key * (r1 + 7)), 6, n - 7), fy = yb - 1;
          const fW = hx('#f6f8ff'), fS = hx('#bcc8e0'), fSh = hx('#7a88a8');
          const blink = ((t * 0.6) % 4) > 3.7, wag = Math.sin(t * 3.2) > 0.2 ? -1 : 0;
          // Curled snowy white fox body + fluffy tail
          rect(g, fx - 3, fy - 2, 6, 3, fW); rect(g, fx - 3, fy, 6, 1, fS);
          put(g, fx - 4 * dir, fy - 1 + wag, fW); put(g, fx - 5 * dir, fy - 2 + wag, fW); put(g, fx - 4 * dir, fy + wag, fS);
          // Alert head, pointed ears, dark nose & bright amber eyes
          rect(g, fx + dir, fy - 5, 3, 3, fW);
          put(g, fx + dir, fy - 6, fS); put(g, fx + dir + 2, fy - 6, fS);
          put(g, fx + dir + (dir > 0 ? 3 : -1), fy - 3, COAL); // button nose
          put(g, fx + dir + 1, fy - 4, blink ? fSh : hx('#f2a830'));
        }
      };
    },
  });
})();

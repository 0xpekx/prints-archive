// Daily issue: from collections-replacements/lab/public/js/p107-water.js (server/tools/import-daily-issue.mjs), its counted pieces only
// Lab family · Water: moving water, close up, as chunky pixel art: a forest waterfall tumbling into a clear pool,
// an old water mill turning its wheel beside the millstream, and a town fountain splashing in a sunny square.
// Each piece is lit by one light line, precomputes its static geometry & lookup tables for sub-0.5ms frames,
// responds immediately to taps and drags, and includes 3 transformative 1/400 Legendary editions.
(function () {
  'use strict';
  const Math = window.Math;
  const P = window.Proto, U = P.U, X = U.X, K = U.K4;
  const add = def => P.addPixel(Object.assign({ set: 4, fam: 'Fountains and Falls' }, def));
  const T = (g, k, v) => (g.trait ? g.trait(k, v) : v);
  const { mixPk: mix } = X, hx = K.hx, TAU = Math.PI * 2;
  const cl = (v, a, b) => (v < a ? a : v > b ? b : v);
  const frac = v => v - Math.floor(v);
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

  // Fast packed-color integer blend (k in 0..256) and additive glow (no floats, no allocs)
  const blend = (a, b, k) => {
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    return (0xff000000
      | ((ab + ((((b >> 16) & 255) - ab) * k >> 8)) << 16)
      | ((ag + ((((b >> 8) & 255) - ag) * k >> 8)) << 8)
      | (ar + (((b & 255) - ar) * k >> 8))) >>> 0;
  };
  const addGlow = (a, b, k) => {
    const r = Math.min(255, (a & 255) + (((b & 255) * k) >> 8));
    const g = Math.min(255, ((a >> 8) & 255) + ((((b >> 8) & 255) * k) >> 8));
    const bl = Math.min(255, ((a >> 16) & 255) + ((((b >> 16) & 255) * k) >> 8));
    return (0xff000000 | (bl << 16) | (g << 8) | r) >>> 0;
  };

  // Paint ramp under the scene's light: [deep, shade, base, lit, bright]
  const lit5 = (c, key, amb) => [mix(c, amb, 0.62), mix(c, amb, 0.34), c, mix(c, key, 0.30), mix(c, key, 0.60)];
  const litL = (nx, ny) => -0.55 * nx - 0.7 * ny + 0.45 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
  const step5 = (l, S) => (l > 0.78 ? S[4] : l > 0.42 ? S[3] : l > 0.05 ? S[2] : l > -0.32 ? S[1] : S[0]);

  const flipRows = g => {
    const { n, d } = g;
    for (let y = 0; y < n; y++) {
      const o = y * n;
      for (let a = 0, b = n - 1; a < b; a++, b--) { const v = d[o + a]; d[o + a] = d[o + b]; d[o + b] = v; }
    }
  };

  // Fast bounded layer commit: draws layer + 1-cell crisp ink outline only inside [x0..x1, y0..y1], then clears box
  function commitBox(g, L, ink, x0, y0, x1, y1) {
    const n = g.n, d = g.d, s = L.d;
    const ax = Math.max(0, x0 | 0), ay = Math.max(0, y0 | 0), bx = Math.min(n - 1, x1 | 0), by = Math.min(n - 1, y1 | 0);
    if (ink) {
      for (let y = ay; y <= by; y++) {
        const o = y * n;
        for (let x = ax; x <= bx; x++) {
          const i = o + x;
          if (s[i]) continue;
          if ((x > ax && s[i - 1]) || (x < bx && s[i + 1]) || (y > ay && s[i - n]) || (y < by && s[i + n])) d[i] = ink;
        }
      }
    }
    for (let y = ay; y <= by; y++) {
      const o = y * n;
      for (let x = ax; x <= bx; x++) {
        const v = s[o + x];
        if (v) { d[o + x] = v; s[o + x] = 0; }
      }
    }
  }

  // Fast solid ellipse (no closures, no allocs)
  function fillEll(d, n, cx, cy, rx, ry, cTop, cBot) {
    if (rx <= 0.2 || ry <= 0.2) return;
    const y0 = Math.max(0, Math.floor(cy - ry)), y1 = Math.min(n - 1, Math.ceil(cy + ry));
    const x0 = Math.max(0, Math.floor(cx - rx)), x1 = Math.min(n - 1, Math.ceil(cx + rx));
    const irx = 1 / rx, iry = 1 / ry;
    for (let y = y0; y <= y1; y++) {
      const ny = (y + 0.5 - cy) * iry, ny2 = ny * ny;
      if (ny2 > 1) continue;
      const o = y * n, col = ny > 0.25 ? cBot : cTop;
      for (let x = x0; x <= x1; x++) {
        const nx = (x + 0.5 - cx) * irx;
        if (nx * nx + ny2 <= 1) d[o + x] = col;
      }
    }
  }
  // Fast blended puff (no closures)
  function puff(d, n, cx, cy, r, col, k) {
    if (r <= 0.3 || k <= 4) return;
    const y0 = Math.max(0, Math.floor(cy - r)), y1 = Math.min(n - 1, Math.ceil(cy + r));
    const x0 = Math.max(0, Math.floor(cx - r)), x1 = Math.min(n - 1, Math.ceil(cx + r));
    const r2 = r * r;
    for (let y = y0; y <= y1; y++) {
      const dy = y + 0.5 - cy, dy2 = dy * dy;
      if (dy2 > r2) continue;
      const o = y * n;
      for (let x = x0; x <= x1; x++) {
        const dx = x + 0.5 - cx;
        if (dx * dx + dy2 <= r2) d[o + x] = blend(d[o + x], col, k);
      }
    }
  }
  const putP = (d, n, x, y, c) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && x < n && y >= 0 && y < n) d[y * n + x] = c; };

  // Precomputed 32-step unit circle LUT for fast rings/splashes
  const C32 = new Float32Array(32), S32 = new Float32Array(32);
  for (let i = 0; i < 32; i++) { C32[i] = Math.cos((i / 32) * TAU); S32[i] = Math.sin((i / 32) * TAU); }

  const boulder = (L, cx, cy, rx, ry, S, M, mossK, seed) => K.ell(L, cx, cy, rx, ry, (x, y, nx, ny) => {
    const l = litL(nx, ny), mossy = M && ny + (K.hash(x, seed, 7) - 0.5) * 0.45 < mossK - 0.75;
    return step5(l, mossy ? M : S);
  });

  // Pre-bake swaying fern frames into compact [idx, col] typed arrays so drawing all ferns costs ~0.005 ms/frame
  function bakeFerns(n, ferns, F, frames = 8) {
    const out = [];
    for (let fi = 0; fi < frames; fi++) {
      const t = (fi / frames) * (TAU / 1.3);
      const idxs = [], cols = [];
      const plot = (qx, qy, c, maxY) => {
        qx = Math.round(qx); qy = Math.round(qy);
        if (qx >= 0 && qx < n && qy >= 0 && qy < n && qy <= maxY) { idxs.push(qy * n + qx); cols.push(c); }
      };
      for (const fn of ferns) {
        const maxY = fn.maxY || n - 1;
        for (let k = 0; k < fn.f; k++) {
          const a = -Math.PI / 2 + (k / Math.max(1, fn.f - 1) - 0.5) * 2.35, cs = Math.cos(a), sn = Math.sin(a);
          const L = fn.len * (0.85 + 0.2 * Math.abs(cs)), steps = Math.round(L * 1.4);
          const sw = Math.sin(t * 1.3 + fn.ph + k * 1.7) * 0.85;
          for (let s = 0; s <= steps; s++) {
            const u = s / steps, u2 = Math.min(1, u + 0.05);
            const x = fn.x + cs * L * u + sw * u * u, y = fn.y + sn * L * u + u * u * L * 0.7 * (0.4 + Math.abs(cs));
            const x2 = fn.x + cs * L * u2 + sw * u2 * u2, y2 = fn.y + sn * L * u2 + u2 * u2 * L * 0.7 * (0.4 + Math.abs(cs));
            const tx = x2 - x, ty = y2 - y, tl = Math.hypot(tx, ty) || 1;
            const nx = -ty / tl, ny = tx / tl;
            plot(x, y, F[1], maxY);
            if ((s & 1) === 0 && u > 0.08 && u < 0.97) {
              const ll = (1 - u) * 2.3 + 0.8;
              for (let j = 1; j <= ll; j++) {
                plot(x + nx * j + (tx / tl) * j * 0.4, y + ny * j + (ty / tl) * j * 0.4, ny < 0 ? F[3] : F[2], maxY);
                plot(x - nx * j + (tx / tl) * j * 0.4, y - ny * j + (ty / tl) * j * 0.4, ny < 0 ? F[2] : F[3], maxY);
              }
            }
          }
        }
      }
      out.push({ idx: Int16Array.from(idxs), col: Uint32Array.from(cols) });
    }
    return out;
  }

  // Pack a sparse layer into parallel typed arrays for ultra-fast stamping
  function packLayer(arr) {
    const idxs = [], cols = [];
    for (let i = 0; i < arr.length; i++) if (arr[i]) { idxs.push(i); cols.push(arr[i]); }
    return { idx: Int16Array.from(idxs), col: Uint32Array.from(cols) };
  }
  const stampPack = (d, pk) => { const idx = pk.idx, col = pk.col; for (let i = 0; i < idx.length; i++) d[idx[i]] = col[i]; };

  // =========================================================================
  // 1. WATERFALL
  // =========================================================================
  const WF_LIGHT = {
    Sunny:  { key: hx('#fff0c0'), amb: hx('#14303a'), sky: ramp(['#d8ecc0', '#c4e2b0', '#b0d6a6']), haze: hx('#8ab894'), rb: 0.75, dark: 0 },
    Golden: { key: hx('#ffbe74'), amb: hx('#2a2446'), sky: ramp(['#ffe0a0', '#f8c888', '#eaae84']), haze: hx('#c49c80'), rb: 0.78, dark: 0 },
    Dusk:   { key: hx('#9cc8e8'), amb: hx('#101830'), sky: ramp(['#1c2a54', '#263a68', '#344c7a']), haze: hx('#2c4466'), rb: 0.00, dark: 1 },
    Misty:  { key: hx('#eef6f2'), amb: hx('#223648'), sky: ramp(['#c6d8da', '#b4cad0', '#a2bcc4']), haze: hx('#8eaab2'), rb: 0.35, dark: 0 },
  };
  const WF_SEASON = {
    Summer: { leaf: '#4c8a36', moss: '#6a9a34', fern: '#5a9c3a', leafA: '#f2a234', leafB: '#b8561c', snow: 0, petals: 0 },
    Autumn: { leaf: '#c46c28', moss: '#7a8e30', fern: '#b47c2e', leafA: '#e85a32', leafB: '#9e2e1c', snow: 0, petals: 0 },
    Spring: { leaf: '#6eae44', moss: '#78aa3c', fern: '#74b448', leafA: '#f6b4c8', leafB: '#d87094', snow: 0, petals: 1 },
    Winter: { leaf: '#4a6a78', moss: '#d8e8f2', fern: '#587886', leafA: '#e8f4fc', leafB: '#9ac0dc', snow: 1, petals: 0 },
  };
  const DIPPER = K.spr([
    '.....hhh.',
    '....hhhek',
    'tt.bbbww.',
    '.tbbbbww.',
    '..bbbbbw.',
    '...bbbb..',
    '....l.l..',
  ]);
  const HERON = K.spr([
    '..hhkk...',
    '.hhe.....',
    '..hh.....',
    '...h.....',
    '...bb....',
    '..bbww...',
    '..bbbw...',
    '...bb....',
    '...l.l...',
    '...l.l...',
    '...l.l...',
  ]);
  const FROG = K.spr([
    '.e..e.',
    'gggggg',
    'gttttg',
    'gggggg',
    'd.dd.d',
  ]);
  const KINGFISHER = K.spr([
    '....cc...',
    '...ccek..',
    'tt.ccoo..',
    '.tccooo..',
    '..ccoo...',
    '...l.l...',
  ]);
  const CRANE = K.spr([
    '....rhk..',
    '....hh...',
    '....h....',
    '..wwww...',
    '.wwwwbb..',
    '..wwbb...',
    '...l.l...',
    '...l.l...',
  ]);
  const LEAF_A = K.spr(['ab.', '.ba']), LEAF_B = K.spr(['a.', 'ab', '.b']);

  add({
    name: 'Waterfall', countTraits: ["Season","Fall","Visitor","Rare Find"], seed: 1, sizes: [50], fps: 12,
    interactive: 'Tap to drop leaves or skip stones across the pool; hold and drag to part the cascade and stir ripples.',
    recipe: 'A forest waterfall tumbling over mossy boulders into a deep pool: wide curtains, two-step ledges, twin crag falls, or canyon chutes under summer sun, golden hour, misty highlands, or firefly dusk. Tap to toss a leaf over the lip or skip a pebble across the pool; drag to part the falling water.',
    make(R, U, g) {
      const { n, d } = g, seed = R.int(1, 999);
      const leg = legOf(g, 'Waterfall', ['Volcanic Cascade', 'Comet Plunge', 'Bioluminescent Cavern']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');

      // Always draw standard parameters from R first so R never shifts
      const lightK = g.home ? 'Sunny' : wpick(R, [['Sunny', 42], ['Golden', 24], ['Dusk', 18], ['Misty', 16]]);
      const seasonK = g.home ? 'Summer' : wpick(R, [['Summer', 42], ['Autumn', 26], ['Spring', 22], ['Winter', 10]]);
      const fallK = g.home ? 'Wide' : wpick(R, [['Wide', 36], ['Two Steps', 28], ['Twin Falls', 20], ['Canyon', 16]]);
      const visK = g.home ? 'Dipper' : wpick(R, [['Dipper', 45], ['Heron', 25], ['Frog', 18], ['Kingfisher', 12]]);
      const flipStd = !g.home && R.bool(0.45);

      const lipY0 = g.home ? 13 : R.int(11, 15), poolY0 = g.home ? 35 : R.int(33, 37);
      const xc0 = g.home ? 23 : R.int(20, 27);
      const fw0 = fallK === 'Wide' ? (g.home ? 12 : R.int(11, 14)) : fallK === 'Canyon' ? R.int(7, 9) : R.int(8, 10);
      const stepDx = R.pick([-4, -3, 3, 4]), stepMidOff = R.int(-1, 1);
      const rbSide0 = g.home ? 1 : R.sign();

      // ================================================================
      // LEGENDARY 0: VOLCANIC CASCADE
      // ================================================================
      if (leg && leg.id === 0) {
        const LR = leg.R;
        const magmaK = wpick(LR, [['Amber', 42], ['Crimson', 34], ['Sulfur', 24]]);
        const cliffK = wpick(LR, [['Basalt Columns', 55], ['Caldera Arch', 45]]);
        const actK = wpick(LR, [['Ember Storm', 55], ['Lava Bombs', 45]]);
        T(g, 'Magma', magmaK); T(g, 'Cliff', cliffK); T(g, 'Activity', actK);

        const MP = {
          Amber:   { key: hx('#ffd860'), amb: hx('#160c1a'), lava: ramp(['#741c14', '#c43e16', '#f2781e', '#ffba38', '#fff4a8']), sky: ramp(['#1a1022', '#2c1424', '#461c26', '#662824']), glow: hx('#ff8a28') },
          Crimson: { key: hx('#ff9454'), amb: hx('#140a18'), lava: ramp(['#5a0e18', '#a61c22', '#e03e24', '#ff8034', '#ffe294']), sky: ramp(['#160c1c', '#2a1022', '#441624', '#601c22']), glow: hx('#ff522c') },
          Sulfur:  { key: hx('#fff078'), amb: hx('#141020'), lava: ramp(['#6e2c10', '#ba5814', '#e8961c', '#ffd63a', '#ffffbe']), sky: ramp(['#181426', '#281e2c', '#3e282a', '#5a3826']), glow: hx('#ffbe30') },
        }[magmaK];
        const key = MP.key, amb = MP.amb, LV = MP.lava, ink = hx('#0e0814');
        const BS = [hx('#181422'), hx('#282234'), hx('#3c3246'), mix(hx('#584052'), key, 0.28), mix(hx('#784c48'), key, 0.45)];
        const lipY = LR.int(11, 15), poolY = LR.int(34, 37), xc = LR.int(21, 28), fw = LR.int(9, 13);
        const x0 = xc - (fw >> 1), x1 = x0 + fw - 1, lSeed = LR.int(1, 999);
        const bg = new Uint32Array(n * n), G = { n, d: bg };
        K.bands(G, 0, poolY, MP.sky);
        // distant glowing caldera rim glow
        K.glow(G, xc, lipY + 4, 22, MP.glow, 5, 0.45);
        // basalt columns or caldera arch
        for (let colX = 0; colX < n; colX += 4) {
          const dist = Math.abs(colX + 2 - xc);
          if (dist < fw / 2 + 1) continue;
          const hTop = cliffK === 'Caldera Arch'
            ? Math.max(0, Math.round(lipY - 7 + (dist - fw / 2) * 0.15))
            : Math.round(lipY - 3 + Math.min(12, dist * 0.45) + (K.hash(colX, 1, lSeed) - 0.5) * 6);
          const litSide = colX + 2 < xc ? 1 : -1;
          for (let y = hTop; y < poolY + 3; y++) {
            const heat = cl(1 - (dist - fw / 2) / 14, 0, 1);
            for (let q = 0; q < 4 && colX + q < n; q++) {
              const px = colX + q;
              const edge = q === 0 || (y === hTop);
              const facing = (litSide > 0 && q === 3) || (litSide < 0 && q === 1);
              let c = edge ? ink : facing ? (heat > 0.45 ? BS[4] : BS[3]) : q === 2 ? BS[2] : BS[1];
              if (!edge && y % 6 === 0 && K.hash(colX, y, lSeed) < 0.5) c = BS[0];
              bg[y * n + px] = c;
            }
          }
        }
        if (cliffK === 'Caldera Arch') {
          for (let y = 0; y < lipY - 2; y++) {
            for (let x = 0; x < n; x++) {
              const dx = (x - xc) / (fw * 1.15), dy = (y - (lipY - 1)) / (lipY * 0.9);
              if (dx * dx + dy * dy > 0.72) bg[y * n + x] = y > lipY - 5 && dx * dx + dy * dy < 0.95 ? BS[3] : ((x + y) % 5 === 0 ? BS[0] : BS[1]);
            }
          }
        }
        // caldera pool base + cooling crust banks
        for (let y = poolY; y < n; y++) {
          const v = (y - poolY) / (n - poolY);
          const base = v < 0.25 ? LV[3] : v < 0.55 ? LV[2] : v < 0.82 ? LV[1] : LV[0];
          for (let x = 0; x < n; x++) bg[y * n + x] = base;
        }
        // foreground jagged obsidian rocks
        const fg = new Uint32Array(n * n), FG = { n, d: fg }, FL = K.layer(n);
        boulder(FL, 3, n - 2, 10, 6, BS, null, 0, lSeed + 3); K.commit(FG, FL, ink);
        boulder(FL, n - 4, n - 2, 9, 5, BS, null, 0, lSeed + 9); K.commit(FG, FL, ink);
        const fgPk = packLayer(fg);
        const colH = Array.from({ length: n }, (_, x) => ({ spd: 7 + K.hash(x, 2, lSeed) * 4, ln: 5 + K.hash(x, 3, lSeed) * 5, ph: K.hash(x, 4, lSeed) }));
        const splashes = []; let tapN = 0;

        return (t) => {
          for (const tp of g.input.taps()) {
            splashes.push({ x: tp.x * n, y: tp.y * n, t0: t, id: ++tapN });
            if (splashes.length > 8) splashes.shift();
          }
          const dragging = g.input.down && g.input.inside, mx = g.input.x * n, my = g.input.y * n;
          d.set(bg);
          // lava lip + molten falls
          for (let y = Math.max(0, lipY - 3); y < lipY; y++) {
            for (let x = x0; x <= x1; x++) d[y * n + x] = frac((y - t * 2) / 3 + x * 0.2) < 0.35 ? LV[3] : LV[2];
          }
          for (let y = lipY; y <= poolY; y++) {
            const yy = y - lipY;
            for (let x = x0; x <= x1; x++) {
              if (dragging && Math.hypot(x - mx, y - my) < 4.5) continue;
              const u = (x - x0 + 0.5) / fw, cc = colH[x];
              const core = u > 0.22 && u < 0.78;
              const wave = frac((yy - t * cc.spd) / cc.ln + cc.ph);
              let k = core ? (wave < 0.3 ? 4 : wave < 0.75 ? 3 : 2) : (wave < 0.45 ? 2 : 1);
              if (poolY - y < 3) k = Math.min(4, k + 1);
              d[y * n + x] = LV[k];
            }
            if (x0 - 1 >= 0) d[y * n + x0 - 1] = LV[0];
            if (x1 + 1 < n) d[y * n + x1 + 1] = LV[0];
          }
          // parting spray when dragging in falls
          if (dragging && my >= lipY - 2 && my <= poolY + 2 && Math.abs(mx - xc) < fw) {
            for (let k = 0; k < 10; k++) {
              const a = (k / 10) * TAU + t * 4, r = 3.5 + (k & 1) * 2;
              putP(d, n, mx + Math.cos(a) * r, my + Math.sin(a) * r, k & 1 ? LV[4] : LV[3]);
            }
          }
          // churning magma base & cooling dark crust islands in pool
          fillEll(d, n, xc, poolY + 1, fw / 2 + 4, 2.5, LV[4], LV[3]);
          for (let k = 0; k < 6; k++) {
            const p = frac(t * 0.7 + k * 0.19), bx = xc + (k - 2.5) * (fw * 0.28);
            fillEll(d, n, bx, poolY - p * 1.5, 1.8, 1.3, LV[4], LV[3]);
          }
          for (let y = poolY + 3; y < n; y += 2) {
            const drift = Math.floor(t * (y > poolY + 8 ? 3 : 2));
            for (let k = 0; k < 3; k++) {
              const px = (Math.floor(K.hash(y, k, lSeed) * n) + drift * (k & 1 ? 1 : -1) + n * 4) % n;
              const ln = 3 + (k & 1) * 2;
              for (let q = 0; q < ln && px + q < n; q++) d[y * n + px + q] = q === 0 ? LV[0] : BS[1];
            }
          }
          // rising embers / lava bombs
          const nEmb = actK === 'Ember Storm' ? 18 : 10;
          for (let k = 0; k < nEmb; k++) {
            const p = frac(t * (0.35 + (k % 3) * 0.12) + k / nEmb);
            const ex = xc + (K.hash(k, 11, lSeed) - 0.5) * 32 + Math.sin(t * 2 + k) * 2;
            const ey = poolY - p * (poolY + 2);
            putP(d, n, ex, ey, p < 0.45 ? LV[4] : p < 0.8 ? LV[3] : LV[2]);
          }
          if (actK === 'Lava Bombs') {
            for (let k = 0; k < 3; k++) {
              const p = frac(t * 0.55 + k * 0.33), sd = k & 1 ? 1 : -1;
              const bx = xc + sd * (2 + p * 14), by = poolY - 4 * p * (1 - p) * 14;
              putP(d, n, bx, by, LV[4]); putP(d, n, bx, by + 1, LV[3]);
            }
          }
          // interactive magma splashes & shockwaves
          for (const sp of splashes) {
            const s = t - sp.t0; if (s < 0 || s > 2.2) continue;
            const r = 1.5 + s * 6;
            for (let i = 0; i < 16; i++) {
              const rx = Math.round(sp.x + C32[i * 2] * r), ry = Math.round(sp.y + S32[i * 2] * r * 0.45);
              if (rx >= 0 && rx < n && ry >= 0 && ry < n) d[ry * n + rx] = s < 0.7 ? LV[4] : LV[3];
            }
            for (let k = 0; k < 6; k++) {
              const vx = (K.hash(k, sp.id, 3) - 0.5) * 12, vy = -12 - K.hash(k, sp.id, 4) * 6;
              putP(d, n, sp.x + vx * s, sp.y + vy * s + 16 * s * s, k & 1 ? LV[4] : LV[3]);
            }
          }
          if (dragging && my > poolY) {
            for (let i = 0; i < 16; i++) putP(d, n, mx + C32[i * 2] * 4, my + S32[i * 2] * 2, LV[4]);
          }
          stampPack(d, fgPk);
        };
      }

      // ================================================================
      // LEGENDARY 1: COMET PLUNGE (Astral comet tail passage & starlight cascade)
      // ================================================================
      if (leg && leg.id === 1) {
        const LR = leg.R;
        const cometK = wpick(LR, [['Ion Cyan', 46], ['Solar Gold', 30], ['Nova Violet', 24]]);
        const horizK = wpick(LR, [['Ringed Exoplanet', 40], ['Crescent Eclipse', 32], ['Twin Moons', 28]]);
        const debK = wpick(LR, [['Asteroid Belt', 50], ['Meteor Shower', 50]]);
        T(g, 'Comet', cometK); T(g, 'Horizon', horizK); T(g, 'Debris', debK);

        const CP = {
          'Ion Cyan':    { sky: ramp(['#040718', '#080e28', '#0e173c', '#162250']), neb: hx('#1c3c72'), ion: ramp(['#0e3862', '#1c86ca', '#44dcff', '#a8f6ff', '#f2ffff']), dust: ramp(['#743c12', '#cc7c20', '#ffbe3e', '#ffe684', '#fffce0']), rock: ramp(['#0a0e20', '#151b34', '#242d4e', '#3d5278', '#78d4f4']), core: hx('#ffffff') },
          'Solar Gold':  { sky: ramp(['#060618', '#0e0b2a', '#1a133e', '#261b52']), neb: hx('#44245a'), ion: ramp(['#103e68', '#2292d4', '#5ae4ff', '#baf8ff', '#f6ffff']), dust: ramp(['#7a340e', '#d6701a', '#ffb834', '#ffe478', '#fffce0']), rock: ramp(['#100c20', '#1e1732', '#322648', '#5c425e', '#ffd474']), core: hx('#fffef2') },
          'Nova Violet': { sky: ramp(['#05061a', '#0c0b2e', '#171346', '#221c5c']), neb: hx('#3a206e'), ion: ramp(['#16346e', '#2c76cc', '#5cd0ff', '#b4f0ff', '#f4ffff']), dust: ramp(['#6e1c52', '#c83e88', '#ff80c4', '#ffc8ea', '#fff4fc']), rock: ramp(['#0d0b22', '#191538', '#2c2452', '#524482', '#a8dcff']), core: hx('#f8fcff') },
        }[cometK];
        const ION = CP.ion, DST = CP.dust, RK = CP.rock, ink = hx('#050716'), lSeed = LR.int(1, 999);
        const dir = LR.bool(0.5) ? 1 : -1;
        const lipY = LR.int(15, 17), poolY = LR.int(36, 38), xc = LR.int(22, 28), fw = LR.int(9, 12);
        const x0 = xc - (fw >> 1), x1 = x0 + fw - 1;
        // High sweeping comet arc cleanly crossing open cosmic sky above the cliffs!
        const cometX = dir > 0 ? 39 : 10, cometY = 6;

        const bg = new Uint32Array(n * n), G = { n, d: bg };
        K.bands(G, 0, poolY, CP.sky);
        // Subtle diagonal cosmic nebula dust ribbon
        for (let y = 0; y < poolY; y++) {
          for (let x = 0; x < n; x++) {
            const band = Math.abs((y - 12) + dir * (x - 25) * 0.34);
            if (band < 7) {
              const w = Math.round((1 - band / 7) * 68 * (0.65 + 0.35 * Math.sin(x * 0.22 + y * 0.18 + lSeed)));
              bg[y * n + x] = addGlow(bg[y * n + x], CP.neb, w);
            }
          }
        }
        // Rich crisp starfield (clean pinpricks, open dark cosmic space)
        for (let k = 0; k < 42; k++) {
          const sx = Math.floor(K.hash(k, 1, lSeed) * n), sy = Math.floor(K.hash(k, 2, lSeed) * (poolY - 3));
          bg[sy * n + sx] = k % 8 === 0 ? CP.core : k % 3 === 0 ? ION[3] : k % 2 === 0 ? DST[3] : RK[3];
        }
        // Dramatic celestial horizon body tucked cleanly opposite & below the comet's tail path
        const px0 = dir > 0 ? 10 : n - 11, py0 = 13;
        if (horizK === 'Ringed Exoplanet') {
          K.glow(G, px0, py0, 11, ION[2], 4, 0.30);
          for (let s = -11; s <= 11; s++) {
            const rx = Math.round(px0 + s * 0.9), ry = Math.round(py0 - s * 0.34 - Math.sqrt(Math.max(0, 1 - (s / 11) ** 2)) * 2.0);
            putP(bg, n, rx, ry, DST[2]);
          }
          K.ell(G, px0, py0, 4.8, 4.8, (px, py, nx, ny) => {
            const lit = nx * dir * 0.65 - ny * 0.55 + 0.32;
            const band = ((py + Math.round(nx * 1.2)) & 2) ? 1 : 0;
            return lit > 0.55 ? (band ? ION[4] : DST[3]) : lit > 0.15 ? (band ? ION[2] : ION[1]) : RK[1];
          });
          for (let s = -11; s <= 11; s++) {
            const rx = Math.round(px0 + s * 0.9), ry = Math.round(py0 - s * 0.34 + Math.sqrt(Math.max(0, 1 - (s / 11) ** 2)) * 2.0);
            putP(bg, n, rx, ry, Math.abs(s) % 3 === 0 ? DST[4] : DST[3]);
          }
        } else if (horizK === 'Crescent Eclipse') {
          K.glow(G, px0, py0, 13, DST[2], 5, 0.48);
          fillEll(bg, n, px0, py0, 5.2, 5.2, DST[4], DST[3]);
          fillEll(bg, n, px0 - dir * 0.5, py0 + 0.3, 4.4, 4.4, CP.sky[0], CP.sky[0]);
          K.glow(G, px0 + dir * 4.5, py0 - 1.5, 5, CP.core, 3, 0.65);
          putP(bg, n, px0 + dir * 4.5, py0 - 1.5, CP.core);
        } else {
          K.glow(G, px0, py0, 9, ION[2], 3, 0.32);
          fillEll(bg, n, px0, py0, 4.2, 4.2, ION[4], ION[2]);
          fillEll(bg, n, px0 - dir * 1.7, py0 + 0.8, 3.6, 3.6, CP.sky[1], CP.sky[0]);
          fillEll(bg, n, px0 + dir * 6.5, py0 - 3, 2.0, 2.0, DST[4], DST[2]);
          fillEll(bg, n, px0 + dir * 5.8, py0 - 2.6, 1.6, 1.6, CP.sky[0], CP.sky[0]);
        }

        // Breathtaking sweeping Comet Tail Passage arcing across the high starfield!
        K.glow(G, cometX, cometY, 11, ION[2], 5, 0.55);
        for (let s = 0; s < 36; s++) {
          const u = s / 35;
          // Razor-sharp cyan ion tail streaming diagonally back & up
          const ix = cometX - dir * s * 0.96, iy = cometY - s * 0.16;
          const iw = 0.7 + u * 2.1;
          for (let q = -Math.ceil(iw); q <= Math.ceil(iw); q++) {
            const py = Math.round(iy + q), px = Math.round(ix);
            if (px >= 0 && px < n && py >= 0 && py < lipY) {
              const att = Math.max(0, 1 - Math.abs(q) / (iw + 0.4)) * (1 - u * 0.80);
              bg[py * n + px] = addGlow(bg[py * n + px], Math.abs(q) < 0.7 && u < 0.45 ? ION[4] : ION[2], Math.round(att * 215));
            }
          }
          // Sweeping golden dust tail curving gently below the ion tail
          const dx = cometX - dir * s * 0.90, dy = cometY + u * 3.8 + u * u * 2.2;
          const dw = 0.9 + u * 2.8;
          for (let q = -Math.ceil(dw); q <= Math.ceil(dw); q++) {
            const py = Math.round(dy + q), px = Math.round(dx);
            if (px >= 0 && px < n && py >= 0 && py < lipY + 2) {
              const att = Math.max(0, 1 - Math.abs(q) / (dw + 0.5)) * (1 - u * 0.78);
              bg[py * n + px] = addGlow(bg[py * n + px], u < 0.35 ? DST[4] : DST[2], Math.round(att * 190));
            }
          }
        }
        // Incandescent teardrop comet head & sharp star-glint
        fillEll(bg, n, cometX, cometY, 2.2, 2.2, CP.core, ION[4]);
        for (let k = -3; k <= 3; k++) {
          putP(bg, n, cometX + k, cometY, Math.abs(k) < 2 ? CP.core : ION[3]);
          putP(bg, n, cometX, cometY + k, Math.abs(k) < 2 ? CP.core : DST[3]);
        }

        // Sculpted craggy obsidian-indigo cliff crags flanking the cascade (clean stepped rock faces, subtle rim-light!)
        const L = K.layer(n);
        for (let y = lipY + 2; y < poolY + 2; y += 5) {
          const spread = (y - lipY) * 0.25;
          for (const sd of [-1, 1]) {
            const bx = xc + sd * (fw / 2 + 5.2 + spread);
            K.ell(L, bx, y, 6.2, 3.8, (px, py, nx, ny) => {
              const faceIn = sd > 0 ? -nx : nx;
              const l = faceIn * 0.65 - ny * 0.55;
              if (l > 0.72) return sd > 0 && dir > 0 ? DST[4] : ION[4];
              if (l > 0.38) return RK[3];
              if (l > -0.05) return RK[2];
              return l > -0.45 ? RK[1] : RK[0];
            });
            K.commit(G, L, ink);
          }
        }
        // Outer dark cliff mass filling the left/right edges below the crags
        for (let y = lipY + 5; y < poolY + 1; y++) {
          for (let x = 0; x < x0 - 6; x++) if (bg[y * n + x] === CP.sky[2] || bg[y * n + x] === CP.sky[3] || bg[y * n + x] === CP.sky[1]) bg[y * n + x] = RK[0];
          for (let x = x1 + 7; x < n; x++) if (bg[y * n + x] === CP.sky[2] || bg[y * n + x] === CP.sky[3] || bg[y * n + x] === CP.sky[1]) bg[y * n + x] = RK[0];
        }
        // Lip rocks framing the plunge notch
        for (const [lx, rx] of [[x0 - 3, 3.4], [x1 + 3, 3.4]]) {
          K.ell(L, lx, lipY + 1, rx, 2.2, (px, py, nx, ny) => (ny < -0.45 ? ION[4] : ny < 0.1 ? RK[3] : RK[1]));
          K.commit(G, L, ink);
        }
        // Floating craggy space asteroids hovering in open space for Asteroid Belt variant
        if (debK === 'Asteroid Belt') {
          const rocks = [[5, lipY + 2, 3.4, 2.1], [n - 6, lipY + 3, 3.1, 2.0], [3, poolY - 6, 3.6, 2.4], [n - 4, poolY - 5, 3.4, 2.3]];
          for (const [rx, ry, rw, rh] of rocks) {
            K.ell(L, rx, ry, rw, rh, (px, py, nx, ny) => {
              const l = -ny * 0.7 + (px < xc ? nx * 0.55 : -nx * 0.55);
              return l > 0.62 ? DST[4] : l > 0.25 ? RK[3] : l > -0.15 ? RK[2] : RK[1];
            });
            K.commit(G, L, ink);
          }
        }

        // Mirror-dark cosmic nebula pool base (clean deep reflective gradient!)
        for (let y = poolY; y < n; y++) {
          const v = (y - poolY) / (n - poolY);
          const base = v < 0.2 ? ION[1] : v < 0.52 ? CP.sky[2] : v < 0.8 ? CP.sky[1] : CP.sky[0];
          bg.fill(base, y * n, (y + 1) * n);
        }
        K.glow(G, xc, poolY + 2, 16, ION[2], 4, 0.42);
        K.glow(G, cometX, poolY + 5, 10, DST[2], 3, 0.25);

        // Foreground fractured obsidian ledges at bottom corners
        const fg = new Uint32Array(n * n), FG = { n, d: fg }, FL = K.layer(n);
        K.ell(FL, 3, n - 2, 9.2, 4.8, (px, py, nx, ny) => (ny < -0.58 ? ION[4] : nx > 0.42 ? RK[3] : ny < 0 ? RK[2] : RK[0]));
        K.commit(FG, FL, ink);
        K.ell(FL, n - 4, n - 2, 8.6, 4.6, (px, py, nx, ny) => (ny < -0.58 ? DST[4] : nx < -0.42 ? RK[3] : ny < 0 ? RK[2] : RK[0]));
        K.commit(FG, FL, ink);
        const fgPk = packLayer(fg);

        const colH = Array.from({ length: n }, (_, x) => ({ spd: 11 + K.hash(x, 4, lSeed) * 6, ln: 5 + K.hash(x, 5, lSeed) * 5, ph: K.hash(x, 6, lSeed) }));
        const impacts = []; let tapN = 0;

        return (t) => {
          for (const tp of g.input.taps()) {
            impacts.push({ x: tp.x * n, y: tp.y * n, t0: t, id: ++tapN });
            if (impacts.length > 8) impacts.shift();
          }
          const dragging = g.input.down && g.input.inside, mx = g.input.x * n, my = g.input.y * n;
          let surge = 0;
          for (const im of impacts) if (t >= im.t0) surge += Math.exp(-(t - im.t0) / 1.4);
          surge = Math.min(1.5, surge);

          d.set(bg);

          // Animated streaming stardust sparks inside the comet tail!
          for (let k = 0; k < 10; k++) {
            const p = frac(t * (0.48 + (k % 3) * 0.14) + k / 10);
            const sx = cometX - dir * p * 33;
            const sy = cometY + (k & 1 ? -p * 5 : p * 4 + p * p * 2);
            if (sy >= 0 && sy < lipY) putP(d, n, sx, sy, k & 1 ? ION[4] : DST[4]);
          }
          const flare = Math.floor(t * 6) & 1;
          putP(d, n, cometX + (flare ? 4 : 3), cometY, CP.core);
          putP(d, n, cometX - (flare ? 4 : 3), cometY, CP.core);

          // Meteor shower streaks across starfield OR glittering orbital sparks around floating asteroids
          if (debK === 'Meteor Shower') {
            for (let k = 0; k < 4; k++) {
              const p = frac(t * (0.58 + k * 0.11) + k * 0.27);
              const mx0 = dir > 0 ? 4 + k * 10 + p * 16 : n - 5 - k * 10 - p * 16;
              const my0 = 2 + (k % 2) * 4 + p * 11;
              if (my0 < lipY) {
                putP(d, n, mx0, my0, CP.core);
                putP(d, n, mx0 - dir * 1.5, my0 - 1, ION[3]);
                putP(d, n, mx0 - dir * 3, my0 - 2, DST[3]);
              }
            }
          }

          // Upper starlight stream cresting lip
          for (let y = lipY - 2; y < lipY; y++) {
            for (let x = x0; x <= x1; x++) {
              const w = frac((y - t * 4) / 3 + x * 0.22);
              d[y * n + x] = w < 0.35 ? DST[4] : w < 0.7 ? ION[3] : ION[2];
            }
          }
          // Incandescent cyan & gold comet-plasma waterfall!
          let parted = false;
          for (let y = lipY; y <= poolY; y++) {
            const yy = y - lipY, o = y * n;
            for (let x = x0; x <= x1; x++) {
              if (dragging && (x - mx) * (x - mx) + (y - my) * (y - my) < 16) { parted = true; continue; }
              const u = (x - x0 + 0.5) / fw, cc = colH[x];
              const wave = frac((yy - t * (cc.spd + surge * 5)) / cc.ln + cc.ph);
              const goldThread = Math.abs(u - (0.5 + Math.sin(y * 0.24 - t * 3.5) * 0.2)) < 0.15;
              let col;
              if (goldThread) col = wave < 0.45 ? DST[4] : DST[3];
              else {
                let k = u > 0.2 && u < 0.8 ? (wave < 0.3 ? 4 : wave < 0.72 ? 3 : 2) : (wave < 0.45 ? 2 : 1);
                if (poolY - y < 3) k = Math.min(4, k + 1);
                col = ION[k];
              }
              d[o + x] = col;
            }
            if (x0 - 1 >= 0) d[o + x0 - 1] = ION[0];
            if (x1 + 1 < n) d[o + x1 + 1] = ION[0];
          }
          if (parted) {
            for (let k = 0; k < 12; k++) {
              const a = (k / 12) * TAU + t * 6, r = 4.2 + (k & 1) * 1.8;
              putP(d, n, mx + Math.cos(a) * r, my + Math.sin(a) * r, k & 1 ? DST[4] : ION[4]);
            }
          }

          // Plunge flare + sleek horizontal reflection streaks & clean expanding rings in mirror pool
          fillEll(d, n, xc, poolY + 1, fw / 2 + 4 + surge * 2, 2.1, CP.core, ION[3]);
          for (let y = poolY + 3; y < n; y += 2) {
            const dy = y - poolY, wob = Math.round(Math.sin(y * 1.4 + t * 2.8) * 1.2);
            const hw = Math.max(2, (fw >> 1) - (dy >> 2));
            for (let x = Math.max(2, xc - hw + wob); x <= Math.min(n - 3, xc + hw + wob); x++) {
              d[y * n + x] = blend(d[y * n + x], Math.abs(x - xc) < 2 ? DST[4] : ION[3], 155);
            }
          }
          for (let j = 0; j < 2; j++) {
            const p = frac(t * (0.36 + surge * 0.2) + j * 0.5), rx = fw / 2 + 4 + p * 15, ry = rx * 0.22;
            for (let i = 2; i < 15; i++) {
              const px = Math.round(xc + C32[i] * rx), py = Math.round(poolY + 1.5 + S32[i] * ry);
              if (px >= 0 && px < n && py > poolY && py < n) d[py * n + px] = blend(d[py * n + px], j ? DST[4] : ION[4], Math.round((1 - p) * 210));
            }
          }
          // Rising incandescent comet-sparks from plunge mist
          for (let k = 0; k < 9; k++) {
            const p = frac(t * 0.35 + k / 9);
            const ex = xc + (K.hash(k, 13, lSeed) - 0.5) * 20 + Math.sin(t * 2.2 + k) * 1.5;
            const ey = poolY - p * 16;
            putP(d, n, ex, ey, k % 3 === 0 ? DST[4] : ION[4]);
          }

          // Interactive mini-comet strike + expanding shockwave on tap!
          for (const im of impacts) {
            const s = t - im.t0; if (s < 0 || s > 2.2) continue;
            if (s < 0.28) {
              const u = s / 0.28;
              const sx = im.x - dir * (1 - u) * 16, sy = im.y - (1 - u) * 12;
              putP(d, n, sx, sy, CP.core);
              putP(d, n, sx - dir * 1.5, sy - 1, ION[4]);
              putP(d, n, sx - dir * 3, sy - 2, DST[3]);
            } else {
              const age = s - 0.28, r = 1.5 + age * 8;
              for (let i = 0; i < 16; i++) {
                const rx = Math.round(im.x + C32[i * 2] * r), ry = Math.round(im.y + S32[i * 2] * r * (im.y > poolY ? 0.4 : 0.85));
                if (rx >= 0 && rx < n && ry >= 0 && ry < n) d[ry * n + rx] = i & 1 ? ION[4] : DST[4];
              }
            }
          }
          if (dragging && !parted) {
            for (let k = 0; k < 10; k++) {
              const a = (k / 10) * TAU + t * 5;
              putP(d, n, mx + Math.cos(a) * 4, my + Math.sin(a) * 2.5, k & 1 ? ION[4] : DST[4]);
            }
          }
          stampPack(d, fgPk);
        };
      }

      // ================================================================
      // LEGENDARY 2: BIOLUMINESCENT CAVERN
      // ================================================================
      if (leg && leg.id === 2) {
        const LR = leg.R;
        const glowK = wpick(LR, [['Abyssal Cyan', 40], ['Amethyst', 32], ['Aurora Opal', 28]]);
        const crysK = wpick(LR, [['Twin Spires', 52], ['Stalactite Arch', 48]]);
        const driftK = wpick(LR, [['Glowing Spores', 52], ['Crystal Fish', 48]]);
        T(g, 'Glow', glowK); T(g, 'Crystals', crysK); T(g, 'Drift', driftK);

        const GP = {
          'Abyssal Cyan': { g: ramp(['#103e62', '#1a7ca4', '#38c8e2', '#8cf2ff', '#e4ffff']), acc: hx('#b86aff'), rock: ramp(['#0c1022', '#161c36', '#242c4e', '#36446e', '#506494']) },
          'Amethyst':     { g: ramp(['#36145a', '#702ca6', '#b856e8', '#e69aff', '#fae4ff']), acc: hx('#48d8f0'), rock: ramp(['#100c20', '#1c1434', '#2c204e', '#443270', '#644a96']) },
          'Aurora Opal':  { g: ramp(['#144260', '#2486a8', '#52c2d8', '#b894ff', '#f0eaff']), acc: hx('#ff7eb8'), rock: ramp(['#0c1224', '#16203a', '#243052', '#3a4674', '#566498']) },
        }[glowK];
        const GW = GP.g, RK = GP.rock, ACC = GP.acc, ink = hx('#080a18'), lSeed = LR.int(1, 999);
        const lipY = LR.int(13, 17), poolY = LR.int(35, 38), xc = LR.int(21, 28), fw = LR.int(9, 12);
        const x0 = xc - (fw >> 1), x1 = x0 + fw - 1;

        const bg = new Uint32Array(n * n), G = { n, d: bg };
        K.bands(G, 0, poolY, [RK[0], RK[1], RK[1], RK[2]]);
        K.glow(G, xc, poolY - 4, 24, GW[2], 5, 0.42);
        // cavern walls & jagged stalactites from ceiling
        for (let x = 0; x < n; x++) {
          const stH = crysK === 'Stalactite Arch'
            ? Math.round(5 + Math.abs(x - xc) * 0.35 + K.hash(x >> 1, 1, lSeed) * 6)
            : Math.round(2 + K.hash(x >> 1, 1, lSeed) * 7);
          for (let y = 0; y < Math.min(lipY - 1, stH); y++) bg[y * n + x] = y === stH - 1 ? RK[3] : (x & 1 ? RK[1] : RK[0]);
        }
        // dark cavern boulders flanking cascade
        const L = K.layer(n);
        for (let y = lipY; y < poolY + 3; y += 6) {
          for (const sd of [-1, 1]) {
            boulder(L, xc + sd * (fw / 2 + 5 + (y - lipY) * 0.25), y, 6, 4, RK, null, 0, lSeed + y + sd * 9);
            K.commit(G, L, ink);
          }
        }
        // glowing faceted crystal clusters
        const drawCrystal = (bx, by, h, lean, colHi, colMid, colLo) => {
          for (let j = 0; j < h; j++) {
            const cx = Math.round(bx + lean * j * 0.25), cy = Math.round(by - j);
            const w = j < 2 ? 0 : j < h - 2 ? 1 : 0;
            for (let q = -w; q <= w; q++) {
              const px = cx + q;
              if (px >= 0 && px < n && cy >= 0 && cy < n) bg[cy * n + px] = q < 0 ? colHi : q === 0 ? colMid : colLo;
            }
          }
        };
        const crysSpots = crysK === 'Twin Spires'
          ? [[5, poolY, 10, 1], [8, poolY + 1, 7, 2], [n - 6, poolY, 11, -1], [n - 9, poolY + 1, 7, -2]]
          : [[6, lipY + 5, 7, 1], [n - 7, lipY + 6, 7, -1], [4, poolY + 1, 6, 1], [n - 5, poolY + 1, 6, -1]];
        for (const [cx, cy, ch, ln] of crysSpots) {
          K.glow(G, cx, cy - ch * 0.5, 8, ACC, 3, 0.35);
          drawCrystal(cx, cy, ch, ln, GW[4], ACC, GW[1]);
        }
        // illuminated lagoon base
        for (let y = poolY; y < n; y++) {
          const v = (y - poolY) / (n - poolY);
          const col = v < 0.25 ? GW[2] : v < 0.65 ? GW[1] : GW[0];
          for (let x = 0; x < n; x++) bg[y * n + x] = col;
        }
        const pulses = []; let tapN = 0;
        const colH = Array.from({ length: n }, (_, x) => ({ spd: 10 + K.hash(x, 4, lSeed) * 5, ln: 6 + K.hash(x, 5, lSeed) * 4, ph: K.hash(x, 6, lSeed) }));

        return (t) => {
          for (const tp of g.input.taps()) {
            pulses.push({ x: tp.x * n, y: tp.y * n, t0: t, id: ++tapN });
            if (pulses.length > 8) pulses.shift();
          }
          const dragging = g.input.down && g.input.inside, mx = g.input.x * n, my = g.input.y * n;
          d.set(bg);
          // luminous cascade with organic undulating bioluminescent pulse waves
          const pulseY = lipY + frac(t * 0.45) * (poolY - lipY);
          for (let y = lipY; y <= poolY; y++) {
            const yy = y - lipY;
            for (let x = x0; x <= x1; x++) {
              if (dragging && Math.hypot(x - mx, y - my) < 4.5) continue;
              const cc = colH[x], wave = frac((yy - t * cc.spd) / cc.ln + cc.ph);
              const nearP = Math.abs(y - (pulseY + Math.sin(x * 0.8 + t * 2) * 2.2)) < 1.6;
              let k = wave < 0.35 ? 3 : wave < 0.72 ? 2 : 1;
              if (nearP || poolY - y < 3) k = Math.min(4, k + 2);
              d[y * n + x] = GW[k];
            }
            if (x0 - 1 >= 0) d[y * n + x0 - 1] = GW[0];
            if (x1 + 1 < n) d[y * n + x1 + 1] = GW[0];
          }
          // glowing foam heap & ripples
          fillEll(d, n, xc, poolY + 1, fw / 2 + 4, 2.3, GW[4], GW[3]);
          for (let j = 0; j < 3; j++) {
            const p = frac(t * 0.35 + j / 3), rx = fw / 2 + 3 + p * 18, ry = rx * 0.24;
            for (let i = 0; i < 16; i++) {
              const px = Math.round(xc + C32[i] * rx), py = Math.round(poolY + 1.5 + S32[i] * ry);
              if (px >= 0 && px < n && py > poolY && py < n) d[py * n + px] = p < 0.5 ? GW[4] : GW[3];
            }
          }
          // drifting spores or darting crystal fish
          if (driftK === 'Glowing Spores') {
            for (let k = 0; k < 14; k++) {
              const p = frac(t * 0.22 + k / 14);
              const sx = 4 + K.hash(k, 8, lSeed) * (n - 8) + Math.sin(t * 1.6 + k) * 2.5;
              const sy = poolY + 6 - p * (poolY + 4);
              putP(d, n, sx, sy, k % 3 === 0 ? ACC : GW[4]);
            }
          } else {
            for (let k = 0; k < 4; k++) {
              const dir = k & 1 ? 1 : -1;
              const fx = ((k * 13 + t * 6 * dir + n * 4) % (n - 6)) + 3, fy = poolY + 4 + (k % 3) * 3;
              putP(d, n, fx, fy, GW[4]); putP(d, n, fx - dir, fy, ACC); putP(d, n, fx - dir * 2, fy, GW[3]);
            }
          }
          // tap shockwaves & drag bioluminescent trail
          for (const pl of pulses) {
            const s = t - pl.t0; if (s < 0 || s > 2.4) continue;
            const r = 1.5 + s * 7;
            for (let i = 0; i < 16; i++) {
              const rx = Math.round(pl.x + C32[i * 2] * r), ry = Math.round(pl.y + S32[i * 2] * r * (pl.y > poolY ? 0.4 : 0.9));
              if (rx >= 0 && rx < n && ry >= 0 && ry < n) d[ry * n + rx] = i & 1 ? GW[4] : ACC;
            }
          }
          if (dragging) {
            puff(d, n, mx, my, 4.5, GW[4], 160);
            for (let k = 0; k < 6; k++) putP(d, n, mx + C32[(k * 5 + Math.floor(t * 8)) & 31] * 4, my + S32[(k * 5 + Math.floor(t * 8)) & 31] * 3, ACC);
          }
        };
      }

      // ================================================================
      // STANDARD WATERFALL
      // ================================================================
      const rf = rareOf(g, 'Waterfall', 'Double Rainbow', 'River Otter');
      const E = extraOf(g, 'Waterfall');
      const stoneK = g.home ? 'Granite' : wpick(E, [['Granite', 28], ['Red Sandstone', 20], ['Slate', 20], ['Limestone', 18], ['Basalt', 14]]);
      const bankK = g.home ? 'Mossy Stones' : wpick(E, [['Mossy Stones', 26], ['Wildflowers', 22], ['Red Lantern', 18], ['Driftwood', 18], ['Stepping Stones', 16]]);
      T(g, 'Light', lightK); T(g, 'Season', seasonK); T(g, 'Fall', fallK); T(g, 'Visitor', visK);
      T(g, 'Stone', stoneK); T(g, 'Bank', bankK); T(g, 'Rare Find', rf.label);
      const C = WF_LIGHT[lightK], W0 = WF_SEASON[seasonK];
      const key = C.key, amb = C.amb, flip = flipStd;
      const dark = C.dark;
      const stoneHex = stoneK === 'Red Sandstone' ? (dark ? '#5a3a36' : '#9a5e44')
        : stoneK === 'Slate' ? (dark ? '#2c3c4e' : '#526072')
          : stoneK === 'Limestone' ? (dark ? '#585858' : '#a69c84')
            : stoneK === 'Basalt' ? (dark ? '#222632' : '#444650')
              : (dark ? '#384654' : '#6c695f');
      const S = lit5(hx(stoneHex), key, amb);
      const M = lit5(mix(hx(W0.moss), amb, dark ? 0.4 : 0.12), key, amb);
      const Lf = lit5(mix(hx(W0.leaf), amb, dark ? 0.45 : 0), key, amb);
      const F = lit5(mix(hx(W0.fern), amb, dark ? 0.35 : 0), key, amb);
      const ink = mix(hx('#121a1c'), amb, 0.35);
      const Wt = dark
        ? [mix(hx('#1c3c58'), amb, 0.25), hx('#4a7ea2'), hx('#88bdd4'), hx('#c8eaf4'), hx('#f4fcff')]
        : [mix(hx('#2c6474'), amb, 0.25), hx('#5c9cac'), hx('#9cccd0'), mix(hx('#cfeae4'), key, 0.15), mix(hx('#f6fcf4'), key, 0.12)];
      const PL = lit5(hx(dark ? '#184452' : W0.snow ? '#2a5a74' : '#2e7462'), key, amb);

      const lipY = lipY0, poolY = poolY0, fw = fw0, xc = xc0;
      const segs = [];
      if (fallK === 'Two Steps') {
        const midY = Math.round((lipY + poolY) / 2) + stepMidOff;
        segs.push({ x0: xc - (fw >> 1), x1: xc - (fw >> 1) + fw - 1, y0: lipY, y1: midY });
        segs.push({ x0: xc + stepDx - (fw >> 1) - 1, x1: xc + stepDx - (fw >> 1) + fw, y0: midY + 1, y1: poolY });
      } else if (fallK === 'Twin Falls') {
        const w1 = 5, gap = 4;
        segs.push({ x0: xc - gap - w1 + 2, x1: xc - gap + 1, y0: lipY, y1: poolY });
        segs.push({ x0: xc + gap - 1, x1: xc + gap + w1 - 2, y0: lipY, y1: poolY });
      } else {
        segs.push({ x0: xc - (fw >> 1), x1: xc - (fw >> 1) + fw - 1, y0: lipY, y1: poolY });
      }
      const last = segs[segs.length - 1], bx0 = segs[0].x0, bx1 = last.x1;
      const bxc = (segs[0].x0 + last.x1) / 2, totalW = last.x1 - segs[0].x0 + 1;

      const colH = [];
      for (let x = 0; x < n; x++) {
        const b = K.hash(x >> 1, 4, seed);
        colH.push({ k: b < 0.45 ? 4 : b < 0.82 ? 3 : 2, spd: 9 + K.hash(x, 5, seed) * 5, ln: 6 + K.hash(x, 6, seed) * 5, ph: K.hash(x, 7, seed) });
      }

      // Bake static background (woods, boulders, cliff, bridge for Canyon, pool base gradient)
      const bg = new Uint32Array(n * n), L = K.layer(n), G = { n, d: bg };
      K.bands(G, 0, poolY, C.sky);
      if (dark) {
        for (let k = 0; k < 14; k++) {
          const sx = Math.floor(K.hash(k, 1, seed) * n), sy = Math.floor(K.hash(k, 2, seed) * (lipY - 1));
          bg[sy * n + sx] = k % 3 === 0 ? hx('#eef6ff') : hx('#9ab8d8');
        }
      }
      const far = mix(Lf[2], C.haze, 0.5), farL = mix(Lf[3], C.haze, 0.4);
      for (let x = -3; x < n + 3; x += R.int(5, 8)) K.ell(G, x, R.range(4, 9), R.range(4, 6), R.range(4, 6), (px, py, nx, ny) => (litL(nx, ny) > 0.35 ? farL : far));
      const bark = lit5(mix(hx('#5e4a3a'), C.haze, 0.2), key, amb);
      for (let k = 0, tries = 0; k < 4 && tries < 30; tries++) {
        const tx = R.int(1, n - 4), tw = R.int(2, 3);
        if (tx + tw > bx0 - 3 && tx < bx1 + 3) continue;
        for (let y = 0; y < poolY; y++) for (let q = 0; q < tw; q++) bg[y * n + tx + q] = q === 0 ? bark[2] : bark[1];
        k++;
      }
      for (let x = -4 + R.int(0, 3); x < n + 4; x += R.int(7, 11)) {
        K.ell(L, x, R.range(-2, 4), R.range(6, 9), R.range(4, 6), (px, py, nx, ny) => step5(litL(nx, ny) - 0.15, Lf));
        K.commit(G, L, mix(Lf[0], amb, 0.45));
      }
      // Spring blossoms scattered in canopy
      if (W0.petals) {
        const blA = hx('#f8c4d4'), blB = hx('#e884a4');
        for (let k = 0; k < 18; k++) putP(bg, n, K.hash(k, 31, seed) * n, K.hash(k, 32, seed) * 9, k & 1 ? blA : blB);
      }
      const dkL = Lf.map(c => mix(c, amb, 0.3));
      for (let x = -3 + R.int(0, 3); x < n + 3; x += R.int(5, 7)) {
        K.ell(L, x, R.range(lipY + 9, poolY - 2), R.range(4, 6), R.range(3.5, 5), (px, py, nx, ny) => step5(litL(nx, ny) - 0.25, dkL));
        K.commit(G, L, mix(Lf[0], amb, 0.55));
      }
      const big = (x, y, rx, ry, mk) => { boulder(L, x, y, rx, ry, S, M, mk, seed + Math.round(x * 7 + y * 13)); K.commit(G, L, ink); };
      if (fallK === 'Canyon') {
        // Organic stratified dark cliff walls framing the canyon chute + wooden footbridge arching over the lip!
        for (let y = lipY - 4; y < poolY + 2; y++) {
          const lEdge = bx0 - 2 - Math.round(Math.sin(y * 0.32 + seed) * 1.4 + (y - lipY) * 0.08);
          const rEdge = bx1 + 2 + Math.round(Math.cos(y * 0.32 + seed) * 1.4 + (y - lipY) * 0.08);
          const band = K.hash(y >> 2, 19, seed);
          for (let x = 0; x <= lEdge; x++) {
            const crack = K.hash(x >> 2, y >> 2, seed) < 0.16;
            bg[y * n + x] = x === lEdge ? ink : crack ? S[0] : (lEdge - x < 3 ? S[3] : band < 0.4 ? S[1] : S[2]);
          }
          for (let x = rEdge; x < n; x++) {
            const crack = K.hash(x >> 2, y >> 2, seed) < 0.16;
            bg[y * n + x] = x === rEdge ? ink : crack ? S[0] : (x - rEdge < 3 ? S[3] : band < 0.4 ? S[1] : S[2]);
          }
        }
        // Timber arch bridge above the lip
        const wd = lit5(hx('#8a603c'), key, amb);
        for (let x = Math.max(0, bx0 - 7); x <= Math.min(n - 1, bx1 + 7); x++) {
          const u = (x - bxc) / (totalW * 0.8 + 4), arch = Math.round(lipY - 4 - (1 - u * u) * 2.5);
          if (arch >= 2) {
            bg[arch * n + x] = wd[3]; bg[(arch + 1) * n + x] = wd[1]; bg[(arch - 2) * n + x] = wd[2];
            if ((x & 3) === 0) bg[(arch - 1) * n + x] = wd[2];
          }
        }
      } else {
        const outW = y => totalW / 2 + 4 + (y - lipY) * 0.38;
        for (let y = lipY + 5; y < poolY + 3; y += 6) {
          const ow = outW(y), sc = 1 + (y - lipY) / 55;
          for (let x = bx0 - R.range(1.5, 3); x > bxc - ow - 3; x -= R.range(7, 9.5)) big(x, y + R.range(-1, 1), R.range(4.5, 6.2) * sc, R.range(3.2, 4.2) * sc, R.range(0.3, 0.65));
          for (let x = bx1 + R.range(1.5, 3); x < bxc + ow + 3; x += R.range(7, 9.5)) big(x, y + R.range(-1, 1), R.range(4.5, 6.2) * sc, R.range(3.2, 4.2) * sc, R.range(0.3, 0.65));
        }
        if (fallK === 'Two Steps') big((segs[0].x0 + segs[0].x1) / 2, segs[0].y1 + 2, fw / 2 + 2.5, 3, 0.72);
        if (fallK === 'Twin Falls') {
          big(xc, lipY + 2, 3.6, 4.2, 0.75);
          big(xc, lipY + 11, 3.8, 5.5, 0.55);
          big(xc, poolY - 2, 4.2, 3.5, 0.65);
        }
      }

      // Lip stones (packed for fast stamp)
      const lip = new Uint32Array(n * n), LP = { n, d: lip };
      for (const sd of [-1, 1]) {
        const lx = sd < 0 ? bx0 - 4.2 : bx1 + 4.2;
        boulder(L, lx, lipY - 0.5, R.range(5.2, 6.2), 3.4, S, M, W0.snow ? 0.95 : 0.85, seed + sd * 31);
        K.commit(LP, L, ink);
      }
      if (W0.snow) {
        // hanging icicles from lip stones
        for (const ix of [bx0 - 3, bx0 - 1, bx1 + 1, bx1 + 3]) {
          for (let j = 0; j < 3; j++) if (ix >= 0 && ix < n) lip[(lipY + 2 + j) * n + ix] = j < 2 ? Wt[4] : Wt[3];
        }
      }
      const lipPk = packLayer(lip);
      const streamTop = lipY - 4;
      const hw = y => totalW / 2 + 1 - (lipY - y) * 0.45;

      // Pool base gradient baked right into bg!
      const poolBase = new Uint32Array(n), poolRefl = new Uint32Array(n);
      for (let y = poolY; y < n; y++) {
        const v = (y - poolY) / (n - poolY);
        const c = v < 0.14 ? PL[3] : v < 0.42 ? PL[2] : v < 0.76 ? PL[1] : PL[0];
        poolBase[y] = c;
        poolRefl[y] = mix(c, Wt[3], 0.42);
        bg.fill(c, y * n, (y + 1) * n);
      }
      if (lightK === 'Misty') {
        for (let i = 0; i < n * poolY; i++) bg[i] = mix(bg[i], C.haze, 0.22 + 0.12 * (1 - i / (n * poolY)));
      }

      // Precompute rainbow pixels once in make()
      const rbIdx = [], rbCol = [], rbFade = [];
      if (C.rb > 0) {
        const rcx = bxc + rbSide0 * (totalW / 2 + 4), rcy = poolY + 1, R0 = 11;
        const BOW = [hx('#e85a4a'), hx('#f4c040'), hx('#6cc456'), hx('#5a8ae8')];
        for (let y = Math.max(0, rcy - R0 - 1); y <= poolY; y++) {
          for (let x = Math.max(0, Math.round(rcx - R0 - 1)); x <= Math.min(n - 1, Math.round(rcx + R0 + 1)); x++) {
            const dx = x + 0.5 - rcx, dy = y + 0.5 - rcy, r = Math.hypot(dx, dy), b = Math.floor(R0 - r);
            if (b < 0 || b > 3 || dx * rbSide0 < -2) continue;
            const fade = cl((rcy - y) / 4, 0, 1) * cl(1 - (rcy - 1 - y) / (R0 * 1.1), 0.2, 1);
            rbIdx.push(y * n + x); rbCol.push(BOW[b]); rbFade.push(Math.round(C.rb * fade * 256));
          }
        }
      }
      const rbN = rbIdx.length, rbI = Int16Array.from(rbIdx), rbC = Uint32Array.from(rbCol), rbF = Uint16Array.from(rbFade);

      // Near foreground rocks & visitor footing (packed)
      const fg = new Uint32Array(n * n), FG = { n, d: fg }, FL = K.layer(n);
      const nearL = { x: R.range(-2, 5), y: R.range(n - 4, n + 1), rx: R.range(8.5, 11.5), ry: R.range(5.5, 7.5) };
      const nearR = { x: R.range(n - 5, n + 2), y: R.range(n - 3, n + 2), rx: R.range(8, 10.5), ry: R.range(5, 6.8) };
      const dip = { x: Math.min(n - 9, Math.round(bx1 + R.range(5, 8))), y: Math.round(R.range(poolY + 4, poolY + 7)) };
      for (const b of [nearL, nearR]) { boulder(FL, b.x, b.y, b.rx, b.ry, S, M, W0.snow ? 0.8 : 0.55, seed + b.x); K.commit(FG, FL, ink); }
      if (visK === 'Dipper') { boulder(FL, dip.x + 4, dip.y + 9, 4.5, 2.6, S, M, 0.35, seed + 5); K.commit(FG, FL, ink); }
      else if (visK === 'Frog') {
        // lily pad in pool
        K.ell(FL, dip.x + 3, dip.y + 7, 5, 2.2, (px, py, nx, ny) => (ny < 0 ? M[3] : M[2]));
        K.commit(FG, FL, ink);
      } else if (visK === 'Kingfisher') {
        // overhanging branch from right edge
        for (let x = dip.x + 2; x < n; x++) { fg[(dip.y + 6) * n + x] = bark[2]; fg[(dip.y + 7) * n + x] = bark[1]; }
      }
      // Extra shown-only Bank diversity detail baked cleanly into fg (zero frame cost)
      if (bankK === 'Wildflowers') {
        const flC = [hx('#f6d448'), hx('#ee7498'), hx('#74a8f0'), hx('#fff4cc')];
        for (const [fx0, fy0, ci] of [[3, n - 8, 0], [6, n - 7, 1], [9, n - 6, 2], [n - 8, n - 7, 1], [n - 5, n - 8, 0], [n - 11, n - 5, 3], [bx0 - 5, lipY - 3, 0], [bx1 + 5, lipY - 3, 1]]) {
          const px = cl(Math.round(fx0), 1, n - 2), py = cl(Math.round(fy0), 1, n - 2);
          fg[py * n + px] = flC[ci];
          if (py + 1 < n) fg[(py + 1) * n + px] = F[2];
          if (px + 1 < n) fg[py * n + px + 1] = flC[(ci + 1) & 3];
        }
      } else if (bankK === 'Red Lantern') {
        const lx = 6, ly = Math.min(n - 11, poolY + 4);
        for (let y = ly; y <= ly + 6; y++) { fg[y * n + lx] = S[2]; fg[y * n + lx + 1] = S[1]; }
        for (let x = lx - 2; x <= lx + 3; x++) { fg[(ly - 1) * n + x] = hx('#b83428'); fg[(ly - 4) * n + x] = hx('#8c241c'); }
        for (let y = ly - 3; y <= ly - 2; y++) for (let x = lx - 1; x <= lx + 2; x++) fg[y * n + x] = y === ly - 3 ? hx('#ffe688') : hx('#f4a83c');
        fg[(ly - 5) * n + lx] = hx('#8c241c'); fg[(ly - 5) * n + lx + 1] = hx('#b83428');
        K.glow(G, lx + 0.5, ly - 2.5, 8, hx('#ffb848'), 3, dark ? 0.5 : 0.25);
      } else if (bankK === 'Driftwood') {
        const ly = Math.min(n - 4, poolY + 8);
        for (let x = 2; x <= 17; x++) {
          const y = ly - Math.round((x - 2) * 0.12);
          fg[y * n + x] = bark[3]; fg[(y + 1) * n + x] = bark[2]; fg[(y + 2) * n + x] = ink;
        }
        for (const [mx0, my0] of [[6, ly - 2], [11, ly - 3]]) {
          fg[(my0 + 1) * n + mx0] = hx('#e8dcc8'); fg[my0 * n + mx0] = hx('#d84a38'); fg[my0 * n + mx0 + 1] = hx('#f48268');
        }
      } else if (bankK === 'Stepping Stones') {
        for (const [sx0, sy0] of [[10, n - 5], [19, n - 4], [28, n - 5], [36, n - 4]]) {
          K.ell(FL, sx0, sy0, 3.6, 1.8, (px, py, nx, ny) => ny < -0.2 ? S[4] : ny < 0.4 ? S[3] : S[1]);
          K.commit(FG, FL, ink);
        }
      }
      const fgPk = packLayer(fg);

      // Pre-bake 8 sway frames of ferns!
      const ferns = [
        { x: nearL.x + nearL.rx * 0.35, y: nearL.y - nearL.ry + 1, f: 5, len: 8.5, ph: 0 },
        { x: nearR.x - nearR.rx * 0.3, y: nearR.y - nearR.ry + 1, f: 4, len: 6.8, ph: 2 },
        { x: R.pick([4, 8, n - 8]), y: poolY - R.int(6, 10), f: 4, len: 4.8, ph: 4 },
      ];
      const fernFrames = bakeFerns(n, ferns, F, 8);

      // Precompute visitor sprite color maps
      const BC = { h: mix(hx('#5a3a2a'), key, 0.1), e: hx('#1a1210'), k: hx('#2a2420'), b: mix(hx('#45362e'), amb, 0.2), t: mix(hx('#2e2620'), amb, 0.2), w: mix(hx('#f2efe4'), key, 0.1), l: hx('#a07a5a') };
      const HC = { h: hx('#d8dfe6'), e: hx('#181c24'), k: hx('#e8a434'), b: hx('#6c849a'), w: hx('#b8c8d6'), l: hx('#58544c') };
      const FC = { g: hx('#4ea83c'), t: hx('#d8e878'), d: hx('#2e6c28'), e: hx('#1a1816') };
      const KC = { c: hx('#2284c8'), t: hx('#185894'), o: hx('#f0822a'), e: hx('#14141c'), k: hx('#2a2830'), l: hx('#c86438') };
      const leafC = { a: hx(W0.leafA), b: hx(W0.leafB) };

      // Interactive state (zero R calls!)
      const leaves = [], stones = [], bursts = [];
      let tapCount = 0, startleT = -9, surgeT = -9, lastDrag = null;

      return (t) => {
        for (const tp of g.input.taps()) {
          const tx = flip ? (1 - tp.x) * n : tp.x * n, ty = tp.y * n;
          tapCount++;
          surgeT = t;
          bursts.push({ x: tx, y: ty, t0: t, id: tapCount });
          if (bursts.length > 6) bursts.shift();
          if (ty < poolY - 1) {
            for (let q = 0; q < 3; q++) {
              leaves.push({ t0: t + q * 0.14, x: cl(tx + (q - 1) * 2.4, bx0, bx1), y0: Math.max(streamTop, ty - q), id: tapCount * 4 + q });
              if (leaves.length > 12) leaves.shift();
            }
          } else {
            const dir = tx < n * 0.5 ? 1 : -1;
            stones.push({ t0: t, x0: tx, y0: cl(ty, poolY + 2, n - 4), dir, id: tapCount });
            if (stones.length > 6) stones.shift();
            startleT = t;
          }
        }
        const dragging = g.input.down && g.input.inside;
        const mx = dragging ? (flip ? (1 - g.input.x) * n : g.input.x * n) : -99;
        const my = dragging ? g.input.y * n : -99;
        if (dragging) { lastDrag = { x: mx, y: my, t0: t }; surgeT = t; }
        const surge = t - surgeT >= 0 && t - surgeT < 2.2 ? Math.exp(-(t - surgeT) / 1.1) : 0;

        d.set(bg);

        // Stream above the lip
        for (let y = streamTop; y < lipY; y++) {
          const h = hw(y), x0 = Math.round(bxc - h), x1 = Math.round(bxc + h) - 1;
          for (let x = x0; x <= x1; x++) {
            if (x < 0 || x >= n) continue;
            const b = frac((y - t * 3) / 4 + K.hash(x >> 1, 3, seed) * 0.5);
            d[y * n + x] = x === x0 || x === x1 ? Wt[0] : b < 0.22 ? Wt[2] : Wt[1];
          }
          if (x0 - 1 >= 0) d[y * n + x0 - 1] = ink;
          if (x1 + 1 < n) d[y * n + x1 + 1] = ink;
        }

        // Falling water segments (with interactive hand-parting on drag!)
        let parted = false;
        for (const sg of segs) {
          const w = sg.x1 - sg.x0 + 1;
          for (let y = sg.y0; y <= sg.y1; y++) {
            if (y < 0 || y >= n) continue;
            const yy = y - sg.y0;
            const eL = K.hash(Math.floor((y - t * 11) / 2), 1, seed) < 0.3 ? 1 : 0;
            const eR = K.hash(Math.floor((y - t * 11) / 2), 2, seed) < 0.3 ? 1 : 0;
            const x0 = sg.x0 + (yy > 2 ? eL : 0), x1 = sg.x1 - (yy > 2 ? eR : 0);
            const o = y * n;
            for (let x = x0; x <= x1; x++) {
              if (x < 0 || x >= n) continue;
              if (dragging) {
                const dx = x - mx, dy = y - my;
                if (dx * dx + dy * dy < 14) { parted = true; continue; }
              }
              let col;
              if (yy < 2) col = yy === 0 ? Wt[3] : Wt[2];
              else {
                const cc = colH[x];
                let k = cc.k;
                if (frac((yy - t * (cc.spd + surge * 5)) / cc.ln + cc.ph) < 0.32) k--;
                const u = (x - sg.x0 + 0.5) / w;
                if (u < 0.16 || u > 0.84) k--;
                if (k < 1) k = 1;
                if (sg.y1 - y < 3 && k < 3) k = 3;
                col = Wt[k];
              }
              d[o + x] = col;
            }
            if (x0 - 1 >= 0) d[o + x0 - 1] = Wt[0];
            if (x1 + 1 < n) d[o + x1 + 1] = Wt[0];
          }
          if (sg.y0 - 1 >= 0) {
            const o = (sg.y0 - 1) * n;
            for (let x = Math.max(0, sg.x0); x <= Math.min(n - 1, sg.x1); x++) d[o + x] = Wt[2];
          }
        }
        // Bright parted spray arcs around dragged hand & lingering mist plume
        if (parted) {
          for (let k = 0; k < 12; k++) {
            const a = (k / 12) * TAU + t * 5, r = 4.2 + (k & 1) * 1.8;
            putP(d, n, mx + Math.cos(a) * r, my + Math.sin(a) * r, k & 1 ? Wt[4] : Wt[3]);
          }
        } else if (lastDrag && t - lastDrag.t0 < 1.1) {
          const a = t - lastDrag.t0;
          puff(d, n, lastDrag.x, lastDrag.y - a * 2.5, 2.5 + a * 3.5, Wt[4], Math.round((1 - a / 1.1) * 155));
        }

        stampPack(d, lipPk);

        // Pool reflection streaks & ripples (bg already holds poolBase!)
        const t2 = Math.floor(t * 2), t3 = Math.floor(t * 3);
        for (let y = poolY; y < n; y++) {
          const dy = y - poolY, o = y * n;
          if (dy < 10 && K.hash(y, t3, seed + 1) < 0.75 - dy * 0.06) {
            const wob = Math.round(Math.sin(y * 1.7 + t * 2) * 0.8);
            const rx0 = Math.max(0, bx0 + 1 + wob + (dy >> 2)), rx1 = Math.min(n - 1, bx1 - 1 + wob - (dy >> 2));
            const rc = poolRefl[y];
            for (let x = rx0; x <= rx1; x++) d[o + x] = rc;
          }
          if (K.hash(y, t2, seed) < 0.45) {
            const sx = (Math.floor(K.hash(y, 9, seed) * n + t * (dy > 6 ? 2 : 1))) % n;
            const ln = 2 + (dy >> 2);
            for (let x = sx; x < Math.min(n, sx + ln); x++) d[o + x] = blend(d[o + x], PL[4], 128);
          }
        }
        // Expanding rings from foot of falls
        for (let j = 0; j < 3; j++) {
          const p = frac(t * 0.3 + j / 3), rx = totalW / 2 + 3 + p * (19 + surge * 5), ry = rx * 0.24, ka = Math.round((1 - p) * (140 + surge * 65));
          for (let i = 1; i < 16; i++) {
            const x = Math.round(bxc + C32[i] * rx), y = Math.round(poolY + 1.2 + S32[i] * ry);
            if (y > poolY && y < n && x >= 0 && x < n) d[y * n + x] = blend(d[y * n + x], PL[4], ka);
          }
        }

        // Foam heaps & boiling bubbles at foot of each segment (swells on tap/drag!)
        for (const sg of segs) {
          const w = sg.x1 - sg.x0 + 1, sc = (sg.x0 + sg.x1) / 2, main = sg.y1 === poolY, fy = sg.y1 + (main ? 1 : 0);
          fillEll(d, n, sc, fy, w / 2 + (main ? 4 + surge * 3 : 2 + surge * 1.5), main ? 2.2 + surge * 1.1 : 1.5, Wt[4], Wt[3]);
          const nb = Math.round(w / 2) + 3;
          for (let k = 0; k < nb; k++) {
            const u = k / (nb - 1) - 0.5, p = frac(t * (0.9 + surge * 0.6) + K.hash(k, 11, seed));
            const x = sc + u * (w + (main ? 5 + surge * 3 : 2.5)) + Math.sin(t * 2 + k) * 0.4;
            const r = (0.9 + (1.3 + surge * 0.8) * Math.sin(p * Math.PI)) * (1.15 - Math.abs(u));
            fillEll(d, n, x, fy - 1 - p * (1.5 + surge * 1.6) * (1.2 - Math.abs(u) * 1.4), r * 1.15, r, Wt[4], Wt[3]);
          }
        }
        // Spray puffs (fast inline puff)
        for (let k = 0; k < 7; k++) {
          const p = frac(t * 0.45 + k / 7);
          const sx = bxc + (K.hash(k, 12, seed) - 0.5) * (totalW + 10 + surge * 6) + p * 2 * (k & 1 ? 1 : -1);
          puff(d, n, sx, poolY - 1 - p * (8.5 + surge * 4), 1.1 + p * (2.0 + surge * 1.2), Wt[4], Math.round((1 - p) * (135 + surge * 65)));
        }

        // Precomputed rainbow (brightens in the surging mist!)
        if (rbN > 0) {
          const pulse = 0.85 + 0.15 * Math.sin(t * 0.7) + surge * 0.25;
          for (let i = 0; i < rbN; i++) {
            const idx = rbI[i];
            d[idx] = blend(d[idx], rbC[i], Math.min(240, (rbF[i] * pulse) | 0));
          }
        }

        // Tap splash bursts (immediate tactile spray burst at tapped coordinates!)
        for (const br of bursts) {
          const s = t - br.t0; if (s < 0 || s > 1.4) continue;
          const r = 1.5 + s * 6.5, ka = Math.round((1 - s / 1.4) * 200);
          puff(d, n, br.x, br.y - s * 2, 1.5 + s * 2.2, Wt[4], Math.round((1 - s / 1.4) * 145));
          for (let k = 0; k < 8; k++) {
            const a = k * (TAU / 8) + br.id;
            const px = Math.round(br.x + Math.cos(a) * r), py = Math.round(br.y + Math.sin(a) * r * 0.7 + 4 * s * s);
            if (px >= 0 && px < n && py >= 0 && py < n) d[py * n + px] = blend(d[py * n + px], Wt[4], ka);
          }
        }

        // Skipping stones + drag pool wake
        for (const st of stones) {
          const s = t - st.t0; if (s < 0 || s > 2.4) continue;
          for (let b = 0; b < 3; b++) {
            const bt = b * 0.35;
            if (s < bt) continue;
            const age = s - bt, bx = st.x0 + st.dir * (b * 6.5), by = st.y0 + b * 0.5;
            if (age < 1.2) {
              const r = 1 + age * 4.5, ka = Math.round((1 - age / 1.2) * 190);
              for (let i = 0; i < 16; i++) {
                const px = Math.round(bx + C32[i * 2] * r), py = Math.round(by + S32[i * 2] * r * 0.38);
                if (px >= 0 && px < n && py > poolY && py < n) d[py * n + px] = blend(d[py * n + px], Wt[4], ka);
              }
            }
          }
          if (s < 1.05) {
            const hop = frac(s / 0.35), sx = st.x0 + st.dir * s * 18.5, sy = st.y0 - 4 * hop * (1 - hop) * 3.5;
            putP(d, n, sx, sy, S[4]); putP(d, n, sx - st.dir, sy + 1, Wt[4]);
          }
        }
        if (dragging && my >= poolY) {
          const r = 2 + frac(t * 2) * 5;
          for (let i = 0; i < 16; i++) {
            const px = Math.round(mx + C32[i * 2] * r), py = Math.round(my + S32[i * 2] * r * 0.38);
            if (px >= 0 && px < n && py > poolY && py < n) d[py * n + px] = Wt[4];
          }
        }

        // Foreground rocks + pre-baked swaying ferns
        stampPack(d, fgPk);
        const ff = fernFrames[Math.floor(frac(t * 1.3 / TAU) * fernFrames.length)];
        stampPack(d, ff);

        // Visitor (Dipper, Heron, Frog, Kingfisher) — reacts if startled!
        const startled = t - startleT < 0.8;
        if (visK === 'Dipper') {
          const ph = frac(t / 2.6), bob = startled ? (Math.floor(t * 12) & 1 ? -2 : 0) : ((ph < 0.08 || (ph > 0.16 && ph < 0.24)) ? 1 : 0);
          K.blit(g, DIPPER, dip.x, dip.y + bob, (ch, q, r) => (bob > 0 && r === 6 ? 0 : BC[String.fromCharCode(ch)]), true);
        } else if (visK === 'Heron') {
          const dipH = startled ? -2 : (frac(t / 4.2) < 0.14 ? 1 : 0);
          K.blit(g, HERON, dip.x, dip.y - 2 + dipH, HC, true);
        } else if (visK === 'Frog') {
          const hop = startled ? Math.round(Math.sin(frac((t - startleT) * 3) * Math.PI) * 3) : 0;
          K.blit(g, FROG, dip.x + 1, dip.y + 2 - hop, FC, false);
        } else {
          const dart = startled ? -Math.round((t - startleT) * 14) : 0;
          K.blit(g, KINGFISHER, dip.x + 1 + dart, dip.y + (startled ? -2 : 0), KC, true);
        }

        // Ambient seasonal particles (Dusk fireflies, Spring petals, Winter snowflakes)
        if (dark) {
          for (let k = 0; k < 8; k++) {
            const on = Math.sin(t * 3 + k * 2.1) > 0.1;
            if (!on) continue;
            const fx = 4 + K.hash(k, 41, seed) * (n - 8) + Math.sin(t * 0.8 + k) * 3;
            const fy = lipY + K.hash(k, 42, seed) * (n - lipY - 5) + Math.cos(t * 1.1 + k) * 2;
            putP(d, n, fx, fy, hx('#ffe678'));
          }
        } else if (W0.snow || W0.petals) {
          const pc = W0.snow ? hx('#f2f8ff') : hx('#f8bed0');
          for (let k = 0; k < 10; k++) {
            const p = frac(t * 0.16 + k / 10);
            const sx = (K.hash(k, 43, seed) * n + Math.sin(t * 1.4 + k) * 3 + n) % n;
            putP(d, n, sx, p * (n - 2), pc);
          }
        }

        // Leaves going over the falls (one ambient + all tapped leaves)
        const allL = leaves.slice();
        const kAmb = Math.floor((t - 0.3) / 10);
        allL.push({ t0: kAmb * 10 + 0.3, x: (segs[0].x0 + segs[0].x1) / 2 + 1, y0: streamTop, id: 0 });
        for (const lf of allL) {
          const s = t - lf.t0; if (s < 0 || s > 11) continue;
          const sg0 = segs[0], fallH = Math.max(4, poolY - lf.y0), tf = Math.sqrt(2 * fallH / 34);
          let x, y, spr = LEAF_A;
          if (lf.y0 <= lipY && s < 1.4) { x = lf.x + Math.sin(s * 3) * 0.6; y = lf.y0 + (lipY - lf.y0) * (s / 1.4); }
          else {
            const u = lf.y0 <= lipY ? s - 1.4 : s;
            if (u < tf) { x = lf.x + Math.sin(u * 9 + lf.id) * 0.9; y = Math.max(lipY, lf.y0) + 17 * u * u; spr = (Math.floor(u * 8) & 1) ? LEAF_B : LEAF_A; }
            else {
              const v = u - tf - 0.35; if (v < 0) continue;
              x = lf.x + 2 + v * 2.4; y = poolY + 3 + v * 0.7 + Math.sin(v * 2 + lf.id) * 0.4;
            }
          }
          K.blit(g, spr, x, y, ch => (ch === 97 ? leafC.a : leafC.b));
        }

        // Rare Find bespoke additions (standard Waterfall only, zero allocs)
        if (rf.tier === 1) {
          // Rare · Double Rainbow: vibrant high twin prism arcs spanning the cascade with twinkling mist sparkles!
          const rcx = bxc, rcy = poolY + 3;
          const R1 = 17, R2 = 22;
          const B0 = hx('#ff5a52'), B1 = hx('#ffd048'), B2 = hx('#5ad868'), B3 = hx('#56a8ff'), B4 = hx('#b878ff');
          const pulse = 135 + Math.round(Math.sin(t * 2.2) * 30);
          for (let i = 0; i < 32; i++) {
            const c = C32[i], s = S32[i];
            if (s > 0.08) continue;
            for (let b = 0; b < 4; b++) {
              const col = b === 0 ? B0 : b === 1 ? B1 : b === 2 ? B2 : B3;
              const x1 = Math.round(rcx + c * (R1 - b)), y1 = Math.round(rcy + s * (R1 - b) * 0.9);
              if (x1 >= 0 && x1 < n && y1 >= 0 && y1 < poolY) d[y1 * n + x1] = blend(d[y1 * n + x1], col, pulse);
              const col2 = b === 0 ? B4 : b === 1 ? B3 : b === 2 ? B1 : B0;
              const x2 = Math.round(rcx + c * (R2 - b)), y2 = Math.round(rcy + s * (R2 - b) * 0.9);
              if (x2 >= 0 && x2 < n && y2 >= 0 && y2 < poolY) d[y2 * n + x2] = blend(d[y2 * n + x2], col2, (pulse * 2) / 3 | 0);
            }
          }
          for (let k = 0; k < 5; k++) {
            const ang = -0.35 - k * 0.55;
            const sx = Math.round(rcx + Math.cos(ang) * 19), sy = Math.round(rcy + Math.sin(ang) * 17);
            if (Math.sin(t * 5 + k * 1.9) > 0.2) putP(d, n, sx, sy, hx('#fffbe0'));
          }
        } else if (rf.tier === 2) {
          // Secret · River Otter: floating brown otter on its back in the pool cradling a pearl shell & paddling paws!
          const ox = Math.round(cl(bxc - 3 + Math.sin(t * 0.9) * 3, 12, n - 14));
          const oy = Math.min(n - 5, poolY + 7 + (Math.sin(t * 2.6) > 0.3 ? 1 : 0));
          const furD = hx('#4e3222'), furM = hx('#7a5036'), furL = hx('#b89270');
          // Soft water ripple behind otter
          for (let q = -4; q <= 5; q++) {
            const rx = ox + q;
            if (rx >= 0 && rx < n && oy + 2 < n) d[(oy + 2) * n + rx] = blend(d[(oy + 2) * n + rx], Wt[4], 150);
          }
          // Otter body floating supine + belly + cute round head on left
          fillEll(d, n, ox + 1, oy, 4.2, 1.8, furM, furD);
          putP(d, n, ox - 3, oy - 1, furM); putP(d, n, ox - 2, oy - 1, furL); putP(d, n, ox - 3, oy, furM); // head
          putP(d, n, ox - 3, oy - 2, furD); // ear
          putP(d, n, ox - 2, oy - 1, hx('#161010')); // eye/nose
          putP(d, n, ox, oy - 1, furL); putP(d, n, ox + 1, oy - 1, furL); // tummy
          // Shiny pearl clam on tummy
          putP(d, n, ox + 1, oy - 2, Math.sin(t * 4.5) > 0.2 ? hx('#fff8dc') : hx('#e8c4d0'));
          // Paddling tail/paws on right
          const kick = (Math.floor(t * 6) & 1) ? -1 : 0;
          putP(d, n, ox + 5, oy + kick, furD); putP(d, n, ox + 6, oy - 1 + kick, Wt[4]);
        }

        if (flip) flipRows(g);
      };
    },
  });

  // =========================================================================
  // 2. WATER WHEEL
  // =========================================================================
  const WW_LIGHT = {
    Day:         { key: hx('#fff2c8'), amb: hx('#2c3a62'), sky: ramp(['#5a9ce0', '#76b0e6', '#98c4ea', '#bad8ee']), water: hx('#3e7e8c'), tree: hx('#4e8a3e'), dusk: 0, mist: 0 },
    Golden:      { key: hx('#ffba6a'), amb: hx('#3a2c58'), sky: ramp(['#7684c2', '#a894bc', '#dcac9e', '#f6c88e']), water: hx('#58788a'), tree: hx('#6a8a3e'), dusk: 0, mist: 0 },
    Dusk:        { key: hx('#ffc276'), amb: hx('#1a2048'), sky: ramp(['#1c2454', '#262e62', '#363a72', '#4e4680']), water: hx('#28385a'), tree: hx('#2a3c3a'), dusk: 1, mist: 0 },
    'Autumn Mist': { key: hx('#ffe2b4'), amb: hx('#303850'), sky: ramp(['#9cb0c0', '#b4c0c6', '#c8ccca', '#dcd6cc']), water: hx('#4c6c78'), tree: hx('#b8682e'), dusk: 0, mist: 1 },
  };
  const DUCK = K.spr([
    '......hh.',
    '.....hhey',
    '......c..',
    'tbbbbbbb.',
    'tbwwwwbb.',
    '.bbbbbb..',
  ]);
  const SWAN = K.spr([
    '.......ww.',
    '......wwek',
    '.......w..',
    '.ww...ww..',
    'wwwwwwww..',
    '.wwwwww...',
  ]);
  const BOAT = K.spr([
    '....m....',
    '....ms...',
    '....mss..',
    'wwwwwwwww',
    '.bbbbbbb.',
  ]);
  const ORI_BOAT = K.spr([
    '....p....',
    '...ppp...',
    'ppppppppp',
    '.sssssss.',
  ]);

  // Precompute all wheel pixels once in make() -> ZERO Math.hypot/Math.atan2 in frame loop!
  function buildWheelTable(n, cx, cy, Rw, Ri, Np, Ns, hx0, wallTop, wl, hasShadow) {
    const idxs = [], rs = [], ths = [], lfs = [], zones = [], fulls = [], shadIdxs = [];
    const y0 = Math.max(0, Math.floor(cy - Rw - 2)), y1 = Math.min(n - 1, Math.ceil(cy + Rw + 2));
    const x0 = Math.max(0, Math.floor(cx - Rw - 2)), x1 = Math.min(n - 1, Math.ceil(cx + Rw + 2));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x + 0.5 - cx, dy = y + 0.5 - cy, r = Math.hypot(dx, dy);
        if (r > Rw + 2.2) continue;
        const th = Math.atan2(dy, dx), lf = -(dx * 0.55 + dy * 0.7) / (r || 1);
        const tn = ((th % TAU) + TAU) % TAU;
        let zone = 0; // 0=outer paddle, 1=outer rim, 2=bucket, 3=inner rim, 4=hub, 5=spoke
        if (r > Rw) zone = 0;
        else if (r > Rw - 1.3) zone = 1;
        else if (r > Ri) zone = 2;
        else if (r > Ri - 1.2) zone = 3;
        else if (r < 2.6) zone = 4;
        else zone = 5;
        idxs.push(y * n + x);
        rs.push(r);
        ths.push(th);
        lfs.push(lf);
        zones.push(zone);
        fulls.push((tn > TAU - 1.1 || tn < 1.2) ? 1 : 0);
        const sx = x + 2, sy = y + 1;
        shadIdxs.push((hasShadow && sx > hx0 && sx < n && sy > wallTop && sy < wl) ? (sy * n + sx) : -1);
      }
    }
    return {
      len: idxs.length, x0: Math.max(0, x0 - 1), y0: Math.max(0, y0 - 1), x1: Math.min(n - 1, x1 + 1), y1: Math.min(n - 1, y1 + 1),
      idx: Int16Array.from(idxs), r: Float32Array.from(rs), th: Float32Array.from(ths),
      lf: Float32Array.from(lfs), zone: Uint8Array.from(zones), full: Uint8Array.from(fulls),
      shad: Int16Array.from(shadIdxs),
      pa: TAU / Np, invPa: Np / TAU, sa: TAU / Ns, invSa: Ns / TAU,
    };
  }

  add({
    name: 'Water Wheel', countTraits: ["Light","Drive","Stream","Rare Find"], seed: 1, sizes: [50], fps: 12,
    interactive: 'Tap the wheel to surge the sluice, tap the stream to feed the birds, or drag to crank the wheel.',
    recipe: 'A waterside mill turning its big wheel beside the millstream: stone cottages, timber barns, red-brick mills, or turret mills fed by overshot flumes, sluice chutes, or rushing weirs. Tap the wheel to surge the water, tap the stream to feed ducks or swans, or drag directly to spin the wheel. In homage to the Mill Race collection from Drop 04.',
    make(R, U, g) {
      const { n, d } = g, seed = R.int(1, 999);
      const leg = legOf(g, 'Water Wheel', ['Holo Turbine', 'Frozen Mill', 'Hardlight Rotor']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');

      // Always draw standard parameters from R first
      const lightK = g.home ? 'Day' : wpick(R, [['Day', 36], ['Golden', 24], ['Dusk', 22], ['Autumn Mist', 18]]);
      const millK = g.home ? 'Stone Cottage' : wpick(R, [['Stone Cottage', 38], ['Timber Barn', 26], ['Red Brick', 20], ['Tower Mill', 16]]);
      const driveK = g.home ? 'Overshot' : wpick(R, [['Overshot', 45], ['Breastshot', 30], ['Undershot', 25]]);
      const streamK = g.home ? 'Ducks' : wpick(R, [['Ducks', 48], ['Lily Pads', 24], ['Rowboat', 18], ['Swan', 10]]);
      const flipStd = !g.home && R.bool(0.42);
      const wl0 = g.home ? 41 : R.int(40, 42);
      const Rw0 = g.home ? 12 : R.int(11, 13);
      const cx0 = g.home ? 16 : R.int(15, 19);
      const nDucks0 = g.home ? 2 : R.int(1, 3);
      const roofTile = !g.home && R.bool(0.45);

      // ================================================================
      // LEGENDARY 0: HOLO TURBINE (Volumetric 3D hologram deck with scanlines)
      // ================================================================
      if (leg && leg.id === 0) {
        const LR = leg.R;
        const projK = wpick(LR, [['Cyan & Gold', 48], ['Gold & Azure', 28], ['Ice Teal', 24]]);
        const deckK = wpick(LR, [['Obsidian Deck', 50], ['Titanium Pylons', 50]]);
        const overK = wpick(LR, [['Scan Sweep', 50], ['Orbit Rings', 50]]);
        T(g, 'Projection', projK); T(g, 'Chassis', deckK); T(g, 'Overlay', overK);

        const HP = {
          'Cyan & Gold':  { holo: ramp(['#083252', '#126e9e', '#30ccf2', '#92f4ff', '#e8ffff']), acc: ramp(['#885012', '#e8a228', '#ffe26e', '#fffad0']), glow: hx('#26c4ec'), room: ramp(['#050a16', '#091124', '#0e1934', '#142244']) },
          'Gold & Azure': { holo: ramp(['#562a0c', '#b46218', '#f6ac34', '#ffe278', '#fffce0']), acc: ramp(['#0e486e', '#26a8e2', '#8cf0ff', '#ecffff']), glow: hx('#e89a28'), room: ramp(['#090816', '#120f24', '#1b1634', '#241e44']) },
          'Ice Teal':     { holo: ramp(['#0a364c', '#187c96', '#46d8dc', '#a6f8f4', '#ecfffe']), acc: ramp(['#8c3e68', '#e878b4', '#ffc0e2', '#fff0f8']), glow: hx('#36ccd4'), room: ramp(['#060b18', '#0a1426', '#101f36', '#162a46']) },
        }[projK];
        const HL = HP.holo, AC = HP.acc, lSeed = LR.int(1, 999);
        const isPylon = deckK === 'Titanium Pylons';
        const DK = isPylon
          ? ramp(['#1a2232', '#324058', '#566a88', '#8aa2c0', '#d4e6fa'])
          : ramp(['#0a0e1a', '#161e32', '#263450', '#485c7e', '#92aed0']);
        const wl = 40, Rw = 12, cx = 17, cy = wl - Rw + 1, hx0 = cx + 7, wallTop = 13, roofTop = 5;

        const bg = new Uint32Array(n * n), G = { n, d: bg };
        K.bands(G, 0, wl, HP.room);
        // Subtle command-bay bulkhead columns & sparse horizon grid
        for (let x = 5; x < n; x += 14) {
          for (let y = 0; y < wl; y++) bg[y * n + x] = blend(bg[y * n + x], DK[1], 65);
        }
        // Subtle volumetric projection light cones rising from emitter apertures (clean, not blown out!)
        for (let y = 10; y < wl; y++) {
          const u = (y - 10) / (wl - 10);
          const w1 = 14 - u * 4, w2 = 11 - u * 3;
          for (let x = 0; x < n; x++) {
            const d1 = Math.abs(x - cx) / w1, d2 = Math.abs(x - (hx0 + 11)) / w2;
            if (d1 < 1) bg[y * n + x] = addGlow(bg[y * n + x], HP.glow, Math.round((1 - d1) * (10 + u * 36)));
            if (d2 < 1) bg[y * n + x] = addGlow(bg[y * n + x], HP.glow, Math.round((1 - d2) * (8 + u * 30)));
          }
        }
        // Holographic millhouse silhouette with crisp alternating scanlines & bright wireframe contours!
        for (let y = wallTop; y < wl - 2; y++) {
          const scan = (y & 1) === 0;
          for (let x = hx0; x < n - 2; x++) {
            const edge = x === hx0 || x === n - 3 || y === wallTop;
            const grid = (x - hx0) % 6 === 0 || (y - wallTop) % 6 === 0;
            if (edge) bg[y * n + x] = scan ? HL[4] : HL[2];
            else if (grid) bg[y * n + x] = addGlow(bg[y * n + x], HL[2], scan ? 110 : 40);
            else bg[y * n + x] = addGlow(bg[y * n + x], HL[1], scan ? 75 : 22);
          }
        }
        // Holographic roof (domed observatory top for Titanium Pylons vs pitched wireframe gable for Obsidian Deck!)
        for (let y = roofTop; y < wallTop; y++) {
          const scan = (y & 1) === 0;
          const x0 = isPylon
            ? Math.max(hx0, Math.round(hx0 + (1 - Math.sqrt(Math.max(0, 1 - ((wallTop - y) / (wallTop - roofTop)) ** 2))) * 10))
            : Math.max(0, hx0 - 2 + Math.round((wallTop - 1 - y) * 0.55));
          for (let x = x0; x < n - 2; x++) {
            const edge = x === x0 || x === n - 3 || y === roofTop;
            bg[y * n + x] = edge ? (scan ? HL[4] : HL[2]) : addGlow(bg[y * n + x], HL[2], scan ? 80 : 24);
          }
        }
        // Glowing gold/accent holographic telemetry window
        const wx = hx0 + 8, wy = wallTop + 6;
        for (let y = wy; y <= wy + 8; y++) for (let x = wx; x <= wx + 7; x++) {
          const fr = y === wy || y === wy + 8 || x === wx || x === wx + 7;
          const cross = x === wx + 3 || y === wy + 4;
          bg[y * n + x] = fr ? AC[3] : cross ? AC[2] : addGlow(bg[y * n + x], AC[1], (y & 1) ? 75 : 155);
        }
        // Holographic flume beam feeding turbine from left edge
        const flumeY = cy - Rw - 2;
        for (let x = 1; x <= cx + 2; x++) {
          bg[(flumeY - 1) * n + x] = HL[3];
          bg[flumeY * n + x] = addGlow(bg[flumeY * n + x], HL[1], 130);
          bg[(flumeY + 1) * n + x] = HL[4];
        }
        // Sleek chamfered emitter deck (y = wl..n-1)
        for (let y = wl; y < n; y++) {
          const dy = y - wl;
          for (let x = 0; x < n; x++) {
            const bevel = dy === 0 ? DK[4] : dy === 1 ? DK[3] : dy < 5 ? DK[2] : dy < 8 ? DK[1] : DK[0];
            const seam = x % 10 === 0 && dy > 1;
            bg[y * n + x] = seam ? DK[0] : bevel;
          }
        }
        // Raised angled projector pylons on Titanium Pylons deck!
        if (isPylon) {
          for (const px of [1, n - 4]) {
            for (let y = wl - 4; y <= wl + 2; y++) for (let q = 0; q < 3; q++) bg[y * n + px + q] = q === 1 ? DK[4] : DK[2];
            bg[(wl - 4) * n + px + 1] = AC[3];
          }
          X.line(G, 3, wl - 4, cx - 8, wl - 11, blend(HP.room[2], AC[2], 125));
          X.line(G, n - 4, wl - 4, n - 10, wl - 10, blend(HP.room[2], AC[2], 125));
        }
        // Glowing emitter projector lenses inlaid into the deck surface
        const lenses = isPylon
          ? [[cx - 6, cx + 6], [hx0 + 2, hx0 + 10], [hx0 + 14, n - 5]]
          : [[cx - 7, cx + 7], [hx0 + 4, n - 6]];
        for (const [lx0, lx1] of lenses) {
          for (let x = lx0; x <= lx1; x++) {
            bg[wl * n + x] = HL[4];
            bg[(wl + 1) * n + x] = HL[3];
            bg[(wl + 2) * n + x] = AC[2];
          }
          for (let x = lx0 + 2; x <= lx1 - 2; x += 2) bg[(wl + 5) * n + x] = HL[3];
        }
        bg[(wl + 4) * n + 2] = AC[3]; bg[(wl + 4) * n + 4] = HL[3];
        bg[(wl + 4) * n + n - 3] = AC[3]; bg[(wl + 4) * n + n - 5] = HL[3];

        const wt = buildWheelTable(n, cx, cy, Rw, Rw - 4.2, 16, 8, hx0, wallTop, wl, false);
        const taps = []; let tapN = 0, dragAngle = 0, lastDragX = null;

        return (t) => {
          for (const tp of g.input.taps()) {
            taps.push({ x: tp.x * n, y: tp.y * n, t0: t, id: ++tapN });
            if (taps.length > 6) taps.shift();
          }
          const dragging = g.input.down && g.input.inside, mx = g.input.x * n, my = g.input.y * n;
          if (dragging) {
            if (lastDragX !== null) dragAngle += (mx - lastDragX) * 0.16;
            lastDragX = mx;
          } else lastDragX = null;

          let A = t * 0.95 + dragAngle, boost = 0;
          for (const tp of taps) if (t >= tp.t0) { const dt = t - tp.t0; A += 3.8 * (1 - Math.exp(-dt / 1.6)); boost += Math.exp(-dt / 1.6); }
          boost = Math.min(1.6, boost);

          d.set(bg);

          const glitchRow = frac(t * 0.7) < 0.14 ? (10 + Math.floor(frac(t * 5.3) * 24)) : -1;

          // Razor-crisp volumetric scanlined Holo-Turbine wheel (clear translucent cyan rims + gold hub/spokes!)
          for (let i = 0; i < wt.len; i++) {
            const idx = wt.idx[i], py = (idx / n) | 0;
            const scan = (py & 1) === 0;
            const z = wt.zone[i], r = wt.r[i], lf = wt.lf[i];
            let dth = wt.th[i] - A; dth -= Math.floor(dth * wt.invPa) * wt.pa;
            const onP = Math.min(dth, wt.pa - dth) * r < 0.80;
            let c = 0;
            if (z === 0) { if (onP) c = scan ? HL[4] : HL[2]; }
            else if (z === 1) c = scan ? (lf > 0.2 ? HL[4] : HL[3]) : HL[2];
            else if (z === 3) c = scan ? AC[3] : AC[1];
            else if (z === 2) {
              if (onP) c = scan ? HL[3] : HL[1];
              else if (wt.full[i] && r > Rw - 3.3) c = scan ? AC[2] : AC[1];
              else c = scan ? blend(d[idx], HL[1], 110) : 0;
            } else if (z === 4) c = r < 1.5 ? AC[3] : AC[2];
            else {
              let ds = wt.th[i] - A + wt.sa * 0.5; ds -= Math.floor(ds * wt.invSa) * wt.sa;
              if (Math.min(ds, wt.sa - ds) * r < 0.80) c = scan ? AC[2] : AC[1];
            }
            if (c) {
              const dstIdx = py === glitchRow && (idx % n) < n - 1 ? idx + 1 : idx;
              d[dstIdx] = boost > 0.2 ? addGlow(c, HL[3], Math.round(boost * 45)) : c;
            }
          }

          // Holographic energy-water pouring from flume & cascading off turbine paddles
          for (let y = flumeY; y <= cy - Rw + 1; y++) {
            const on = frac((y - t * 10) / 3) < 0.55;
            for (let x = cx + 1; x <= cx + 3; x++) d[y * n + x] = on ? HL[4] : AC[2];
          }
          for (let k = 0; k < 16; k++) {
            const a = A + k * wt.pa, ta = ((a % TAU) + TAU) % TAU;
            if (ta > TAU - 1.1 || ta < 1.05) {
              const tx = Math.round(cx + Math.cos(a) * (Rw + 1)), ty = Math.round(cy + Math.sin(a) * (Rw + 1));
              const ln = Math.round(4 + boost * 4);
              for (let j = 0; j < ln && ty + j < wl - 1; j++) {
                putP(d, n, tx, ty + j, ((j + Math.floor(t * 10)) & 1) ? HL[4] : AC[2]);
              }
            }
          }
          // Floating holographic sine-wave water ribbon hovering right above emitter deck!
          for (let x = 2; x < n - 2; x++) {
            const wy0 = wl - 2 + Math.round(Math.sin(x * 0.35 - t * 5) * 1.0);
            d[wy0 * n + x] = (x & 3) === 0 ? AC[3] : HL[4];
            if (wy0 + 1 < wl) d[(wy0 + 1) * n + x] = addGlow(d[(wy0 + 1) * n + x], HL[2], 120);
          }

          // Corner holographic targeting reticles [ ] framing the turbine
          const rx0 = cx - Rw - 2, rx1 = cx + Rw + 2, ry0 = cy - Rw - 1, ry1 = cy + Rw + 1;
          for (const [bx, by, sx, sy] of [[rx0, ry0, 1, 1], [rx1, ry0, -1, 1], [rx0, ry1, 1, -1], [rx1, ry1, -1, -1]]) {
            putP(d, n, bx, by, AC[3]); putP(d, n, bx + sx, by, AC[2]); putP(d, n, bx, by + sy, AC[2]);
          }

          // Overlay sub-trait: Sweeping laser scan-plane + HUD bars OR Tilted Orbital Holo-Rings!
          if (overK === 'Scan Sweep') {
            const scanY = Math.round(4 + frac(t * 0.28) * (wl - 6));
            for (let x = 2; x < n - 2; x++) {
              d[scanY * n + x] = addGlow(d[scanY * n + x], AC[3], 135);
              if (scanY > 1) d[(scanY - 1) * n + x] = addGlow(d[(scanY - 1) * n + x], HL[3], 60);
            }
            for (let k = 0; k < 3; k++) {
              const bw = 3 + Math.round((0.5 + 0.5 * Math.sin(t * (2 + k) + k * 2)) * 5);
              for (let q = 0; q < bw; q++) putP(d, n, 3 + q, 3 + k * 2, k === 1 ? AC[3] : HL[3]);
            }
          } else {
            for (let i = 0; i < 32; i++) {
              const a = (i / 32) * TAU + t * 1.4;
              const ox = cx + Math.cos(a) * (Rw + 3.5), oy = cy + Math.sin(a) * 4.2 + Math.cos(a) * 2.6;
              if (oy < wl - 1) putP(d, n, ox, oy, (i & 3) === 0 ? AC[3] : HL[3]);
              const b = (i / 32) * TAU - t * 1.1;
              const ox2 = cx + Math.cos(b) * (Rw + 2.8), oy2 = cy + Math.sin(b) * 3.8 - Math.cos(b) * 2.4;
              if (oy2 < wl - 1 && (i & 1) === 0) putP(d, n, ox2, oy2, AC[2]);
            }
          }

          // Rising holographic data motes
          for (let k = 0; k < 8; k++) {
            const p = frac(t * 0.35 + k / 8);
            const dx0 = 5 + K.hash(k, 8, lSeed) * (n - 10), dy0 = wl - 1 - p * 28;
            putP(d, n, dx0, dy0, k % 3 === 0 ? AC[3] : HL[4]);
          }

          for (const tp of taps) {
            const s = t - tp.t0; if (s < 0 || s > 1.8) continue;
            const r = 1.5 + s * 8;
            for (let i = 0; i < 16; i++) {
              const px = Math.round(tp.x + C32[i * 2] * r), py = Math.round(tp.y + S32[i * 2] * r);
              if (px >= 0 && px < n && py >= 0 && py < wl) d[py * n + px] = i & 1 ? AC[3] : HL[4];
            }
          }
          if (dragging) {
            X.line(g, cx, wl, Math.round(mx), Math.round(my), AC[3]);
            for (let k = 0; k < 8; k++) putP(d, n, mx + C32[k * 4] * 3, my + S32[k * 4] * 3, HL[4]);
          }
        };
      }

      // ================================================================
      // LEGENDARY 1: FROZEN MILL (Aurora & ice-encased winter mill)
      // ================================================================
      if (leg && leg.id === 1) {
        const LR = leg.R;
        const aurK = wpick(LR, [['Teal & Violet', 55], ['Rose & Gold', 45]]);
        const skyK = wpick(LR, [['Snowfall', 55], ['Starry Clear', 45]]);
        const pondK = wpick(LR, [['Ice Floes', 55], ['Dock Lantern', 45]]);
        T(g, 'Aurora', aurK); T(g, 'Weather', skyK); T(g, 'Stream', pondK);

        const key = hx('#ffd078'), amb = hx('#141c3e'), ink = hx('#0c1228'), lSeed = LR.int(1, 999);
        const AUR = aurK === 'Teal & Violet' ? [hx('#32b8d4'), hx('#68e4f0'), hx('#8c66e8')] : [hx('#e868a8'), hx('#ffaa82'), hx('#ffe094')];
        const SN = ramp(['#7898be', '#a6c4e2', '#d2e6f6', '#f2faff']);
        const IC = ramp(['#2c5a8a', '#5aa4d4', '#9ce0f8', '#e6faff']);
        const ST = lit5(hx('#586480'), key, amb), GL = ramp(['#ff9e38', '#ffd068', '#fff4c0']);
        const wl = 41, Rw = 12, cx = 17, cy = wl - Rw + 2, hx0 = cx + 7, wallTop = 14, roofTop = 6;

        const bg = new Uint32Array(n * n), G = { n, d: bg };
        K.bands(G, 0, wl, ramp(['#0c122c', '#141e42', '#1e2c58', '#2c3c6e']));
        // stars
        for (let k = 0; k < 22; k++) {
          const sx = Math.floor(K.hash(k, 1, lSeed) * n), sy = Math.floor(K.hash(k, 2, lSeed) * 18);
          bg[sy * n + sx] = k % 3 === 0 ? hx('#f2f8ff') : hx('#9ab8dc');
        }
        // snow-covered pines on left
        for (const [tx, ty] of [[4, 24], [10, 26]]) {
          for (let j = 0; j < 14; j++) {
            const w = Math.floor(j * 0.4) + 1;
            for (let q = -w; q <= w; q++) if (tx + q >= 0 && tx + q < n) bg[(ty + j) * n + tx + q] = (j % 3 === 0) ? SN[2] : hx('#243c54');
          }
        }
        // stone millhouse + thick snow blanket on roof
        for (let y = wallTop; y < wl; y++) {
          for (let x = hx0; x < n; x++) {
            const seam = (y - wallTop) % 3 === 2 || (x - hx0 + ((y - wallTop) / 3 | 0) * 2) % 5 === 4;
            bg[y * n + x] = seam ? ST[0] : ((x + y) % 4 === 0 ? ST[2] : ST[1]);
          }
          bg[y * n + hx0] = ST[3];
        }
        for (let y = roofTop; y < wallTop; y++) {
          const x0 = Math.max(0, hx0 - 2 + Math.round((wallTop - 1 - y) * 0.5));
          for (let x = x0; x < n; x++) bg[y * n + x] = y < roofTop + 3 ? SN[3] : y < roofTop + 5 ? SN[2] : SN[1];
          if (x0 > 0) bg[y * n + x0 - 1] = ink;
        }
        // eaves icicles
        for (let x = hx0 - 1; x < n; x += 3) { bg[wallTop * n + x] = IC[3]; bg[(wallTop + 1) * n + x] = IC[2]; }
        // warm hearth window glow
        const wx = hx0 + 11, wy = wallTop + 5;
        K.glow(G, wx + 3, wy + 3, 12, GL[1], 5, 0.55);
        for (let y = wy - 1; y <= wy + 7; y++) for (let x = wx - 1; x <= wx + 6; x++) {
          const fr = y === wy - 1 || y === wy + 7 || x === wx - 1 || x === wx + 6;
          const mull = x === wx + 3 || y === wy + 3;
          bg[y * n + x] = fr ? ink : mull ? hx('#3a2418') : (y < wy + 3 ? GL[2] : GL[1]);
        }
        // snow-capped flume
        const flumeY = cy - Rw - 3;
        for (let x = 0; x <= cx + 2; x++) {
          bg[(flumeY - 1) * n + x] = SN[3]; bg[flumeY * n + x] = SN[2]; bg[(flumeY + 1) * n + x] = ST[1]; bg[(flumeY + 2) * n + x] = ink;
        }
        // icy dark stream base + optional dock lantern
        for (let y = wl; y < n; y++) {
          const v = (y - wl) / (n - wl);
          bg.fill(v < 0.35 ? hx('#1e385c') : hx('#142848'), y * n, (y + 1) * n);
        }
        if (pondK === 'Dock Lantern') {
          const lx = n - 7;
          for (let y = wl - 9; y < wl; y++) bg[y * n + lx] = hx('#2c2434');
          K.glow(G, lx, wl - 10, 8, GL[1], 4, 0.5);
          bg[(wl - 10) * n + lx] = GL[2]; bg[(wl - 11) * n + lx] = SN[3];
        }

        const wt = buildWheelTable(n, cx, cy, Rw, Rw - 4.2, 14, 7, hx0, wallTop, wl, false);
        const WL = K.layer(n);
        const taps = []; let dragAngle = 0, lastDragX = null;

        return (t) => {
          for (const tp of g.input.taps()) { taps.push(t); if (taps.length > 6) taps.shift(); }
          const dragging = g.input.down && g.input.inside;
          if (dragging) {
            if (lastDragX !== null) dragAngle += (g.input.x * n - lastDragX) * 0.14;
            lastDragX = g.input.x * n;
          } else lastDragX = null;

          let A = t * 0.45 + dragAngle, boost = 0;
          for (const t0 of taps) if (t >= t0) { const dt = t - t0; A += 2.8 * (1 - Math.exp(-dt / 2)); boost += Math.exp(-dt / 2); }
          boost = Math.min(1.5, boost);

          d.set(bg);
          // animated vertical aurora borealis curtains shimmering across the night sky
          for (let x = 0; x < hx0 + 8; x++) {
            const base = Math.round(12 + Math.sin(x * 0.22 + t * 0.8) * 3.2 + Math.cos(x * 0.11 - t * 0.5) * 2);
            const rayH = 6 + Math.round(4 * (0.5 + 0.5 * Math.sin(x * 0.45 - t * 1.4)));
            for (let j = 0; j < rayH; j++) {
              const y = base - j;
              if (y >= 0 && y < wallTop - 1) {
                const col = j < 2 ? AUR[1] : j < 5 ? AUR[0] : AUR[2];
                d[y * n + x] = addGlow(d[y * n + x], col, Math.round((1 - j / rayH) * (165 + boost * 40)));
              }
            }
          }
          // ice-encased wheel
          for (let i = 0; i < wt.len; i++) {
            const z = wt.zone[i], r = wt.r[i], lf = wt.lf[i];
            let dth = wt.th[i] - A; dth -= Math.floor(dth * wt.invPa) * wt.pa;
            const onP = Math.min(dth, wt.pa - dth) * r < 0.85;
            let c = 0;
            if (z === 0) { if (onP) c = IC[3]; }
            else if (z === 1 || z === 3) c = lf > 0.2 ? IC[3] : IC[2];
            else if (z === 2) c = onP ? IC[2] : (wt.full[i] ? IC[3] : IC[0]);
            else if (z === 4) c = IC[2];
            else {
              let ds = wt.th[i] - A + wt.sa * 0.5; ds -= Math.floor(ds * wt.invSa) * wt.sa;
              if (Math.min(ds, wt.sa - ds) * r < 0.85) c = lf > 0 ? IC[2] : IC[1];
            }
            if (c) WL.d[wt.idx[i]] = c;
          }
          commitBox(g, WL, ink, wt.x0, wt.y0, wt.x1, wt.y1);

          // freezing cascade & ice sparkles
          for (let y = flumeY + 2; y <= cy - Rw + 1; y++) {
            for (let x = cx; x <= cx + 2; x++) d[y * n + x] = ((y + Math.floor(t * 6)) & 1) ? IC[3] : IC[2];
          }
          // drifting ice floes & warm window reflection in stream
          for (let y = wl + 1; y < n; y += 2) {
            const wob = Math.round(Math.sin(y + t * 2));
            for (let x = wx + wob; x <= wx + 5 + wob; x++) if (x >= 0 && x < n) d[y * n + x] = blend(d[y * n + x], GL[1], 140);
          }
          if (pondK === 'Ice Floes') {
            for (let k = 0; k < 3; k++) {
              const fx = ((k * 16 + t * 2.5) % (n + 6)) - 3, fy = wl + 3 + (k % 2) * 3;
              fillEll(d, n, fx, fy, 4.2, 1.3, SN[3], SN[1]);
            }
          }
          fillEll(d, n, cx + 2, wl, Rw * 0.55, 1.8, IC[3], IC[2]);
          // falling snow or tap icicle burst
          const nSnow = skyK === 'Snowfall' ? 18 : 6;
          for (let k = 0; k < nSnow; k++) {
            const p = frac(t * 0.18 + k / nSnow);
            const sx = (K.hash(k, 14, lSeed) * n + Math.sin(t * 1.3 + k) * 3 + n) % n;
            putP(d, n, sx, p * (n - 1), SN[3]);
          }
          if (boost > 0.1 || dragging) {
            for (let k = 0; k < 10; k++) {
              const p = frac(t * 1.5 + k / 10);
              putP(d, n, cx + Math.cos(k * 2 + t * 4) * (Rw + 2 + p * 5), cy + Math.sin(k * 2 + t * 4) * (Rw + 2), IC[3]);
            }
          }
        };
      }

      // ================================================================
      // LEGENDARY 2: HARDLIGHT ROTOR (Tron-like hard-light energy construct)
      // ================================================================
      if (leg && leg.id === 2) {
        const LR = leg.R;
        const circK = wpick(LR, [['Cyan & Magenta', 48], ['Solar & Cyan', 28], ['Ultraviolet & Cyan', 24]]);
        const skyK = wpick(LR, [['Data Towers', 50], ['Laser Horizon', 50]]);
        const feedK = wpick(LR, [['Plasma Conduit', 50], ['Twin Laser Feed', 50]]);
        T(g, 'Circuit', circK); T(g, 'Skyline', skyK); T(g, 'Conduit', feedK);

        const TP = {
          'Cyan & Magenta':     { pri: ramp(['#0b3658', '#1484ba', '#34e2ff', '#a8faff', '#f2ffff']), sec: ramp(['#520e42', '#b81c7c', '#ff3cc2', '#ffa8e8', '#fff0fa']), void: ramp(['#040614', '#070a20', '#0b1030', '#111842']), solid: hx('#0a1632') },
          'Solar & Cyan':       { pri: ramp(['#0c3858', '#1688c4', '#3ce2ff', '#a8f8ff', '#f0ffff']), sec: ramp(['#5c2408', '#c85810', '#ff9824', '#ffd874', '#fff8d8']), void: ramp(['#060616', '#0c0b24', '#141236', '#1e1a48']), solid: hx('#101630') },
          'Ultraviolet & Cyan': { pri: ramp(['#341068', '#7826d4', '#bc62ff', '#e6b6ff', '#faf0ff']), sec: ramp(['#0c3858', '#1890cc', '#46e6ff', '#b4faff', '#f2ffff']), void: ramp(['#050516', '#0a0826', '#130e3a', '#1d1650']), solid: hx('#120e32') },
        }[circK];
        const PR = TP.pri, SC = TP.sec, VD = TP.void, ink = hx('#050612'), lSeed = LR.int(1, 999);
        const wl = 39, Rw = 12, cx = 17, cy = wl - Rw + 1, hx0 = cx + 7, wallTop = 13, roofTop = 5;

        const bg = new Uint32Array(n * n), G = { n, d: bg };
        K.bands(G, 0, wl, VD);

        // Skyline sub-trait: Tall glowing Tron Data Towers + Segmented Disc OR Vector Mountain Ridge + Sky Lasers!
        if (skyK === 'Data Towers') {
          for (let y = 10; y < 27; y++) {
            if ((y & 1) === 1 && y > 18) continue;
            const dy = y - 21, hw = Math.sqrt(Math.max(0, 72 - dy * dy));
            for (let x = Math.max(0, Math.round(11 - hw)); x <= Math.min(hx0 - 1, Math.round(11 + hw)); x++) {
              bg[y * n + x] = y < 16 ? SC[3] : y < 21 ? SC[2] : SC[1];
            }
          }
          for (const [tx, tw, th] of [[1, 5, 24], [8, 6, 18], [16, 5, 22]]) {
            const ty0 = wl - th;
            for (let y = ty0; y < wl; y++) for (let x = tx; x < tx + tw; x++) {
              const edge = x === tx || x === tx + tw - 1 || y === ty0;
              bg[y * n + x] = edge ? PR[3] : VD[0];
              if (!edge && y % 4 === 0 && x === tx + 2) bg[y * n + x] = SC[3];
            }
          }
        } else {
          // Dramatic glowing diagonal laser sky-beams + crisp geometric vector mountains
          for (let y = 0; y < wl; y++) {
            const b1 = Math.round(4 + y * 0.45), b2 = Math.round(23 - y * 0.35);
            if (b1 < hx0) { bg[y * n + b1] = addGlow(bg[y * n + b1], PR[3], 150); if (b1 + 1 < hx0) bg[y * n + b1 + 1] = addGlow(bg[y * n + b1 + 1], PR[1], 75); }
            if (b2 >= 0 && b2 < hx0) bg[y * n + b2] = addGlow(bg[y * n + b2], SC[3], 145);
          }
          for (let x = 0; x < hx0; x++) {
            const my = Math.round(26 - Math.abs(((x * 1.4 + lSeed) % 16) - 8) * 1.5);
            for (let y = my; y < wl; y++) {
              bg[y * n + x] = y === my ? SC[3] : (y === my + 1 ? SC[1] : VD[0]);
            }
          }
        }

        // Hard-light geometric monolith millhouse (translucent dark crystal interior + blazing cyan/magenta circuit edges!)
        for (let y = wallTop; y < wl; y++) {
          for (let x = hx0; x < n - 1; x++) {
            const edge = x === hx0 || x === n - 2 || y === wallTop || y === wl - 1;
            const bus = x === hx0 + 5 || y === wallTop + 13 || (x > hx0 + 5 && y === wallTop + 21);
            bg[y * n + x] = edge ? PR[4] : bus ? SC[2] : TP.solid;
          }
        }
        // Faceted angular hard-light spire roof with glowing neon ribs
        for (let y = roofTop; y < wallTop; y++) {
          const x0 = Math.max(0, hx0 - 2 + Math.round((wallTop - 1 - y) * 0.6));
          for (let x = x0; x < n - 1; x++) {
            const edge = x === x0 || x === n - 2 || y === roofTop;
            const rib = (x - x0) % 5 === 0;
            bg[y * n + x] = edge ? SC[3] : rib ? PR[2] : VD[1];
          }
        }
        // Illuminated diamond hard-light power core window
        const wx = hx0 + 12, wy = wallTop + 8;
        K.glow(G, wx, wy, 9, SC[2], 4, 0.45);
        for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
          const md = Math.abs(dx) + Math.abs(dy);
          if (md <= 4) bg[(wy + dy) * n + (wx + dx)] = md === 4 ? PR[4] : md === 3 ? SC[3] : md <= 1 ? PR[4] : SC[2];
        }
        // Overhead power conduit rail OR twin laser emitter pylons
        const flumeY = cy - Rw - 3;
        if (feedK === 'Plasma Conduit') {
          for (let x = 0; x <= cx + 3; x++) {
            bg[(flumeY - 1) * n + x] = PR[3];
            bg[flumeY * n + x] = TP.solid;
            bg[(flumeY + 1) * n + x] = SC[3];
          }
        } else {
          for (const py of [flumeY, cy - 2]) {
            for (let x = 0; x < 4; x++) { bg[(py - 1) * n + x] = PR[3]; bg[py * n + x] = SC[4]; bg[(py + 1) * n + x] = PR[3]; }
          }
        }

        // Ultra-crisp Tron perspective grid floor (clean dark obsidian void + sharp glowing neon grid lines!)
        for (let y = wl; y < n; y++) {
          const dy = y - wl;
          const isH = dy === 0 || dy === 3 || dy === 7;
          bg.fill(isH ? (dy === 0 ? PR[4] : PR[1]) : VD[0], y * n, (y + 1) * n);
        }
        for (let k = -4; k <= 4; k++) {
          X.line(G, 25 + k * 5, wl + 1, Math.round(25 + k * 14), n - 1, PR[1]);
        }
        for (let x = 0; x < n; x++) bg[wl * n + x] = PR[4];

        const wt = buildWheelTable(n, cx, cy, Rw, Rw - 4.0, 14, 7, hx0, wallTop, wl, false);
        const WL = K.layer(n);
        const pulses = []; let tapN = 0, dragAngle = 0, lastDragX = null;

        return (t) => {
          for (const tp of g.input.taps()) {
            pulses.push({ x: tp.x * n, y: tp.y * n, t0: t, id: ++tapN });
            if (pulses.length > 6) pulses.shift();
          }
          const dragging = g.input.down && g.input.inside, mx = g.input.x * n, my = g.input.y * n;
          if (dragging) {
            if (lastDragX !== null) dragAngle += (mx - lastDragX) * 0.17;
            lastDragX = mx;
          } else lastDragX = null;

          let A = t * 1.05 + dragAngle, boost = 0;
          for (const pl of pulses) if (t >= pl.t0) { const dt = t - pl.t0; A += 4.2 * (1 - Math.exp(-dt / 1.5)); boost += Math.exp(-dt / 1.5); }
          boost = Math.min(1.6, boost);

          d.set(bg);

          // Traveling neon data pulses along millhouse circuit buses
          const busY = wallTop + 1 + Math.floor(frac(t * 0.8) * (wl - wallTop - 3));
          putP(d, n, hx0 + 5, busY, SC[4]); putP(d, n, hx0 + 5, Math.max(wallTop + 1, busY - 1), SC[3]);
          const busX = hx0 + 6 + Math.floor(frac(t * 1.1) * (n - hx0 - 9));
          putP(d, n, busX, wallTop + 13, PR[4]);

          // Conduit energy stream or twin focused laser beams feeding the rotor!
          if (feedK === 'Plasma Conduit') {
            const px = Math.floor(frac(t * (1.2 + boost * 0.6)) * (cx + 2));
            putP(d, n, px, flumeY, PR[4]); putP(d, n, Math.max(0, px - 1), flumeY, SC[3]);
            for (let y = flumeY + 1; y <= cy - Rw + 1; y++) {
              const on = frac((y - t * 12) / 3) < 0.5;
              d[y * n + cx + 1] = on ? PR[4] : PR[2];
              d[y * n + cx + 2] = on ? SC[3] : PR[3];
            }
          } else {
            const p1 = frac(t * 2.2);
            X.line(g, 4, flumeY, cx, cy - Rw + 1, PR[3]);
            X.line(g, 4, cy - 2, cx - Rw + 2, cy - 2, SC[3]);
            putP(d, n, 4 + (cx - 4) * p1, flumeY + (cy - Rw + 1 - flumeY) * p1, PR[4]);
            putP(d, n, 4 + (cx - Rw - 2) * frac(p1 + 0.5), cy - 2, SC[4]);
          }

          // Hard-Light Energy Rotor (blazing translucent solid-light cyan paddles & rim + hot-magenta/gold spokes!)
          for (let i = 0; i < wt.len; i++) {
            const z = wt.zone[i], r = wt.r[i], lf = wt.lf[i];
            let dth = wt.th[i] - A; dth -= Math.floor(dth * wt.invPa) * wt.pa;
            const onP = Math.min(dth, wt.pa - dth) * r < 0.82;
            let c = 0;
            if (z === 0) { if (onP) c = PR[4]; }
            else if (z === 1) c = lf > 0.2 ? PR[4] : PR[3];
            else if (z === 3) c = lf > 0.2 ? SC[4] : SC[3];
            else if (z === 2) c = onP ? PR[3] : (wt.full[i] ? PR[0] : TP.solid);
            else if (z === 4) c = r < 1.3 ? PR[4] : SC[3];
            else {
              let ds = wt.th[i] - A + wt.sa * 0.5; ds -= Math.floor(ds * wt.invSa) * wt.sa;
              if (Math.min(ds, wt.sa - ds) * r < 0.80) c = SC[3];
            }
            if (c) WL.d[wt.idx[i]] = c;
          }
          commitBox(g, WL, ink, wt.x0, wt.y0, wt.x1, wt.y1);

          // Crisp hard-light ribbons pouring off the spinning rotor into the grid river
          for (let k = 0; k < 14; k++) {
            const a = A + k * wt.pa, ta = ((a % TAU) + TAU) % TAU;
            if (ta > TAU - 1.1 || ta < 1.05) {
              const tx = Math.round(cx + Math.cos(a) * (Rw + 1)), ty = Math.round(cy + Math.sin(a) * (Rw + 1));
              const ln = Math.round(4 + boost * 4);
              for (let j = 0; j < ln && ty + j < wl; j++) {
                putP(d, n, tx, ty + j, ((j + Math.floor(t * 12)) & 1) ? PR[4] : SC[3]);
              }
            }
          }

          // Clean subtle wheel reflection beneath rotor on pitch-dark grid floor (no noisy speckles!)
          for (let dy = 1; dy <= 5; dy++) {
            const y = wl + dy, o = y * n;
            const rx0 = Math.max(2, cx - Rw + dy * 2), rx1 = Math.min(n - 3, cx + Rw - dy * 2);
            for (let x = rx0; x <= rx1; x += 3) d[o + x] = addGlow(d[o + x], PR[2], 120 - dy * 16);
          }
          // Crisp neon Light-Skiff gliding along the Tron grid river leaving a razor-clean hard-light ribbon!
          const gx = Math.floor(frac(t * 0.24) * (n + 14)) - 7, gy = wl + 5;
          for (let q = 0; q < 13; q++) {
            const tx = gx - q;
            if (tx >= 0 && tx < n) d[gy * n + tx] = q === 0 ? PR[4] : q < 3 ? SC[4] : q < 8 ? SC[3] : SC[1];
          }
          putP(d, n, gx, gy - 1, PR[4]); putP(d, n, gx - 1, gy - 1, SC[3]);

          // Interactive neon diamond pulse waves on tap & hard-light arc on drag!
          for (const pl of pulses) {
            const s = t - pl.t0; if (s < 0 || s > 1.8) continue;
            const r = Math.round(2 + s * 10);
            for (let q = -r; q <= r; q++) {
              const oy = r - Math.abs(q);
              putP(d, n, pl.x + q, pl.y + oy, q & 1 ? PR[4] : SC[3]);
              putP(d, n, pl.x + q, pl.y - oy, q & 1 ? SC[3] : PR[4]);
            }
          }
          if (dragging) {
            for (let k = 0; k < 10; k++) {
              const a = (k / 10) * TAU + t * 7;
              putP(d, n, mx + Math.cos(a) * 4, my + Math.sin(a) * 4, k & 1 ? PR[4] : SC[4]);
            }
          }
        };
      }

      // ================================================================
      // STANDARD WATER WHEEL
      // ================================================================
      const rf = rareOf(g, 'Water Wheel', 'Golden Weathervane', 'Mill Cat');
      const E = extraOf(g, 'Water Wheel');
      const wheelK = g.home ? 'Aged Oak' : wpick(E, [['Aged Oak', 26], ['Red Cedar', 20], ['Mossy Timber', 20], ['Iron & Brass', 18], ['Painted Blue', 16]]);
      const bankK = g.home ? 'Flower Box' : wpick(E, [['Flower Box', 24], ['Climbing Ivy', 22], ['Hanging Sign', 18], ['Grain Sacks', 18], ['Weeping Willow', 18]]);
      T(g, 'Light', lightK); T(g, 'Mill', millK); T(g, 'Drive', driveK); T(g, 'Stream', streamK);
      T(g, 'Wheel', wheelK); T(g, 'Bank Detail', bankK); T(g, 'Rare Find', rf.label);
      const C = WW_LIGHT[lightK], key = C.key, amb = C.amb, dusk = C.dusk, flip = flipStd;
      const ink = mix(hx('#16141e'), amb, 0.3);
      const dk = c => (dusk ? mix(c, amb, 0.55) : c);
      const stoneHex = millK === 'Red Brick' ? '#b86248' : millK === 'Timber Barn' ? '#dcd2be' : millK === 'Tower Mill' ? '#8c8a86' : '#9c978c';
      const roofHex = millK === 'Red Brick' || roofTile ? '#a4543c' : '#55606e';
      const ST = lit5(dk(hx(stoneHex)), key, amb), RF = lit5(dk(hx(roofHex)), key, amb);
      const wheelHex = wheelK === 'Red Cedar' ? '#a05038' : wheelK === 'Mossy Timber' ? '#6c7c46' : wheelK === 'Iron & Brass' ? '#4a5262' : wheelK === 'Painted Blue' ? '#466c8e' : '#8c6640';
      const hubHex = wheelK === 'Iron & Brass' ? '#d4a438' : wheelK === 'Painted Blue' ? '#dcd0b4' : '#4a4a54';
      const WD = lit5(dk(hx(wheelHex)), key, amb), SH = lit5(dk(hx('#5e4430')), key, amb), IR = lit5(dk(hx(hubHex)), key, amb);
      const TR = lit5(C.tree, key, amb), WA = lit5(C.water, key, amb);
      const Wt = dusk ? [hx('#4a6a8a'), hx('#7a96b0'), hx('#a8bccc')] : [mix(hx('#7cb4c4'), amb, 0.1), hx('#bcdce0'), mix(hx('#f6fbf4'), key, 0.1)];
      const glassC = dusk ? [hx('#ffb054'), hx('#ffd27a'), hx('#fff0c0')] : [hx('#c08a4a'), hx('#e8b464'), hx('#ffe0a0')];

      const wl = wl0, Rw = Rw0, cx = cx0, cy = wl - Rw + 2;
      const hx0 = cx + (millK === 'Tower Mill' ? 7 : 6);
      const wallTop = millK === 'Tower Mill' ? 14 : Math.max(12, cy - Rw + 1);
      const roofTop = millK === 'Tower Mill' ? 4 : wallTop - 8;
      const win = { x: Math.min(n - 10, hx0 + (millK === 'Tower Mill' ? 7 : 11)), y: wallTop + 6, w: 6, h: 7 };
      const chim = { x: Math.min(n - 6, win.x + 2), w: 4 };
      const flumeY = driveK === 'Overshot' ? cy - Rw - 3 : driveK === 'Breastshot' ? cy - 2 : wl - 5;
      const fx1 = driveK === 'Overshot' ? cx + 2 : cx - Rw - 1;
      const Np = Rw >= 13 ? 16 : 14, Ns = 8, Ri = Rw - 4.0;

      // Bake static background
      const bg = new Uint32Array(n * n), G = { n, d: bg }, L = K.layer(n);
      K.bands(G, 0, wl, C.sky);
      if (dusk) {
        for (let k = 0; k < 14; k++) {
          const sx = Math.floor(K.hash(k, 1, seed) * (hx0 + 4)), sy = Math.floor(K.hash(k, 2, seed) * 14);
          bg[sy * n + sx] = k % 3 === 0 ? hx('#eef4ff') : hx('#9ab0d4');
        }
      }
      for (let x = -4; x < hx0 + 6; x += R.int(6, 9)) {
        K.ell(L, x, R.range(wallTop - 2, wallTop + 5), R.range(5, 8), R.range(5, 8), (px, py, nx, ny) => step5(litL(nx, ny) - 0.1, TR.map(c => mix(c, C.sky[2], dusk ? 0.1 : 0.28))));
        K.commit(G, L, 0);
      }
      for (let x = hx0 - 4; x < n + 4; x += R.int(6, 9)) {
        K.ell(L, x, R.range(roofTop - 2, roofTop + 3), R.range(5, 7), R.range(4, 6), (px, py, nx, ny) => step5(litL(nx, ny) - 0.1, TR.map(c => mix(c, C.sky[1], dusk ? 0.15 : 0.35))));
        K.commit(G, L, 0);
      }
      for (let y = wl - 4; y < wl; y++) for (let x = 0; x < n; x++) bg[y * n + x] = y === wl - 4 ? TR[3] : (K.hash(x, y, seed) < 0.3 ? TR[1] : TR[2]);

      // Mill building by architectural type!
      const millRight = millK === 'Tower Mill' ? Math.min(n - 2, hx0 + 19) : n;
      for (let y = wallTop; y < wl; y++) {
        const course = Math.floor((y - wallTop) / 3), off = (course * 3) % 5;
        for (let x = hx0; x < millRight; x++) {
          let c;
          if (millK === 'Timber Barn') {
            const beam = x === hx0 + 1 || x === hx0 + 8 || x === n - 3 || y === wallTop + 1 || y === wallTop + 11 || Math.abs((x - hx0 - 1) - (y - wallTop - 1)) === 0;
            c = beam ? WD[1] : ((x + y) % 5 === 0 ? ST[3] : ST[2]);
          } else {
            const blk = Math.floor((x - hx0 + off) / 5), seam = (y - wallTop) % 3 === 2 || (x - hx0 + off) % 5 === 4;
            const h = K.hash(blk, course, seed);
            c = seam ? ST[1] : h < 0.3 ? mix(ST[2], ST[1], 0.4) : h > 0.8 ? mix(ST[2], ST[3], 0.5) : ST[2];
          }
          if (y < wallTop + 2) c = mix(c, amb, 0.35);
          if (y >= wl - 3) c = mix(c, mix(TR[1], ST[0], 0.5), 0.42);
          bg[y * n + x] = c;
        }
        bg[y * n + hx0] = ST[dusk ? 1 : 3];
        if (millRight < n) bg[y * n + millRight] = ink;
      }
      // Roof by architectural type
      if (millK === 'Tower Mill') {
        const mcx = (hx0 + millRight) / 2, halfW = (millRight - hx0) / 2 + 2;
        for (let y = roofTop; y < wallTop; y++) {
          const u = (y - roofTop) / (wallTop - roofTop), w = Math.max(1, Math.round(halfW * u));
          for (let x = Math.round(mcx - w); x <= Math.round(mcx + w); x++) {
            if (x >= 0 && x < n) bg[y * n + x] = x < mcx ? RF[3] : RF[1];
          }
          if (mcx - w - 1 >= 0) bg[y * n + Math.round(mcx - w - 1)] = ink;
          if (mcx + w + 1 < n) bg[y * n + Math.round(mcx + w + 1)] = ink;
        }
      } else {
        for (let y = roofTop; y < wallTop; y++) {
          const x0 = Math.round(hx0 - 2 + (wallTop - 1 - y) * 0.5);
          for (let x = Math.max(0, x0); x < n; x++) {
            const r = y - roofTop, row = (wallTop - 1 - y) >> 1, seam = (x + row * 2) % 4 === 0;
            bg[y * n + x] = r === 0 ? RF[4] : ((wallTop - 1 - y) % 2 === 0 || seam) ? RF[1] : (x === x0 ? RF[3] : RF[2]);
          }
          if (x0 - 1 >= 0) bg[y * n + x0 - 1] = ink;
        }
        for (let x = Math.max(0, hx0 - 3); x < n; x++) { bg[(roofTop - 1) * n + x] = ink; bg[wallTop * n + x] = ink; }
        // Chimney
        for (let y = Math.max(1, roofTop - 5); y < roofTop + 2; y++) for (let x = chim.x - 1; x < chim.x + chim.w + 1; x++) {
          const edge = x === chim.x - 1 || x === chim.x + chim.w || y === Math.max(1, roofTop - 5);
          bg[y * n + x] = edge ? ink : y === Math.max(1, roofTop - 5) + 1 ? RF[3] : ((y + (x >> 1)) % 2 ? ST[1] : ST[2]);
        }
      }
      // Window with warm glow & flower box
      K.glow(G, win.x + win.w / 2, win.y + win.h / 2, dusk ? 11 : 6, glassC[1], 4, dusk ? 0.5 : 0.22);
      for (let y = win.y - 1; y <= win.y + win.h; y++) for (let x = win.x - 1; x <= win.x + win.w; x++) {
        const fr = y === win.y - 1 || y === win.y + win.h || x === win.x - 1 || x === win.x + win.w;
        const mull = x === win.x + (win.w >> 1) || y === win.y + (win.h >> 1);
        const q = (y - win.y) / win.h;
        bg[y * n + x] = fr ? ink : mull ? WD[1] : q < 0.3 ? glassC[2] : q < 0.7 ? glassC[1] : glassC[0];
      }
      for (let x = win.x - 2; x <= win.x + win.w + 1; x++) { if (x < n) { bg[(win.y + win.h + 1) * n + x] = ST[4]; bg[(win.y + win.h + 2) * n + x] = WD[1]; } }
      const FLW = [hx('#e84a4a'), hx('#f2d048')];
      for (let x = win.x - 1; x <= win.x + win.w; x += 2) bg[(win.y + win.h) * n + x] = FLW[(x >> 1) & 1];
      // Extra shown-only Bank Detail baked cleanly into bg (zero frame cost)
      if (bankK === 'Climbing Ivy') {
        for (let y = wallTop + 1; y < wl - 1; y++) {
          for (let q = 0; q < 2; q++) {
            const ix = hx0 + 2 + q * 3 + Math.round(Math.sin(y * 0.6 + q * 2) * 1.3);
            if (ix > hx0 && ix < win.x - 1) {
              bg[y * n + ix] = ((y + q) & 1) ? TR[3] : TR[2];
              if (ix + 1 < win.x - 1 && (y & 1)) bg[y * n + ix + 1] = TR[1];
            }
          }
        }
        for (let x = hx0; x < millRight - 1; x += 2) if (wallTop + 1 < wl) bg[(wallTop + 1) * n + x] = TR[2];
      } else if (bankK === 'Hanging Sign') {
        const sx = Math.max(hx0 + 2, win.x - 7), sy = wallTop + 3;
        for (let x = sx; x <= sx + 5; x++) if (x < n) bg[sy * n + x] = IR[2];
        for (let y = sy + 1; y <= sy + 5; y++) for (let x = sx + 1; x <= sx + 5; x++) {
          if (x < n && y < wl) bg[y * n + x] = (x === sx + 1 || x === sx + 5 || y === sy + 1 || y === sy + 5) ? ink : (y === sy + 3 && x === sx + 3 ? hx('#f2cc58') : hx('#c89c62'));
        }
      } else if (bankK === 'Grain Sacks') {
        const gx0 = Math.min(n - 9, win.x - 1), gy0 = wl - 1;
        for (const [dx, dy, rw, rh] of [[0, -2, 3.0, 2.2], [5, -2, 2.8, 2.0], [2.5, -5, 2.5, 1.8]]) {
          K.ell(L, gx0 + dx, gy0 + dy, rw, rh, (px, py, nx, ny) => ny < -0.2 ? hx('#e6d2a4') : nx < 0.2 ? hx('#cbb07c') : hx('#9a7e52'));
          K.commit(G, L, ink);
        }
      } else if (bankK === 'Weeping Willow') {
        const wC = lit5(dk(hx('#6ca648')), key, amb);
        for (let k = 0; k < 6; k++) {
          const vx = 1 + k * 3, len = 10 + ((k * 5) % 8);
          for (let y = 0; y < Math.min(wl - 5, len); y++) {
            const px = cl(vx + Math.round(Math.sin(y * 0.35 + k) * 0.8), 0, n - 1);
            bg[y * n + px] = (y & 1) ? wC[3] : wC[2];
            if (px + 1 < n && y < len - 3) bg[y * n + px + 1] = wC[1];
          }
        }
      }

      // Drive mechanism (Overshot trestle flume, Breastshot stone sluice, or Undershot timber weir bridge)
      if (driveK === 'Overshot') {
        for (const lx of [3, Math.max(3, cx - Rw - 1)]) for (let y = flumeY + 2; y < wl; y++) { bg[y * n + lx] = WD[1]; bg[y * n + lx + 1] = WD[0]; }
        for (let x = 0; x <= fx1; x++) { bg[(flumeY - 1) * n + x] = ink; bg[flumeY * n + x] = WD[3]; bg[(flumeY + 1) * n + x] = WD[2]; bg[(flumeY + 2) * n + x] = ink; }
        bg[flumeY * n + fx1 + 1] = ink; bg[(flumeY + 1) * n + fx1 + 1] = ink;
      } else if (driveK === 'Breastshot') {
        // mossy stone sluice wall on left feeding mid-wheel
        for (let y = flumeY; y < wl; y++) for (let x = 0; x <= Math.max(2, fx1); x++) bg[y * n + x] = x === fx1 ? ink : (y === flumeY ? ST[4] : ((x + y) % 4 === 0 ? ST[1] : ST[2]));
      } else {
        // wooden footbridge railing spanning left of wheel above rushing weir
        for (let x = 0; x <= hx0; x++) {
          bg[(wl - 8) * n + x] = WD[3]; bg[(wl - 7) * n + x] = WD[1]; bg[(wl - 11) * n + x] = WD[2];
          if (x % 5 === 0) { bg[(wl - 10) * n + x] = WD[2]; bg[(wl - 9) * n + x] = WD[2]; }
        }
      }
      if (C.mist) for (let y = 0; y < wl; y++) for (let x = 0; x < n; x++) bg[y * n + x] = mix(bg[y * n + x], C.sky[2], 0.16 * (1 - y / wl));

      // Precompute wheel lookup table & clean millstream base
      const wt = buildWheelTable(n, cx, cy, Rw, Ri, Np, Ns, hx0, wallTop, wl, !dusk);
      const WL = K.layer(n);
      const ducks = [];
      for (let k = 0; k < nDucks0; k++) {
        ducks.push({ x: Math.min(n - 13, cx + Rw + 4 + k * 7), amp: R.range(2, 4), sp: R.range(0.25, 0.4), ph: R.range(0, TAU), y: wl + 2 + (k % 2) * 3, drake: k !== 1 });
      }
      const DH = { h: dk(hx('#2e7a4a')), e: hx('#14141a'), y: dk(hx('#e8b030')), c: dk(hx('#f0ece0')), t: dk(hx('#3a3634')), b: dk(hx('#8a8078')), w: dk(hx('#b8aea2')) };
      const DN = { h: dk(hx('#7a5a3a')), e: hx('#14141a'), y: dk(hx('#d88a3a')), c: dk(hx('#7a5a3a')), t: dk(hx('#5a4230')), b: dk(hx('#8e6c4a')), w: dk(hx('#b08c64')) };
      const SWC = { w: dk(hx('#f4f2ec')), e: hx('#181820'), k: dk(hx('#e88a34')) };
      const BTC = { m: WD[1], s: dk(hx('#f2ece0')), w: dk(hx('#c84e38')), b: WD[1] };
      const smoke = [mix(hx('#c4c4c8'), amb, 0.3), mix(hx('#e4e2e0'), key, 0.15)];

      // Interactive state (zero R calls)
      const taps = [], crumbs = [];
      let dragAngle = 0, lastDragX = null, lampFlare = -9, tapN = 0;

      return (t) => {
        for (const tp of g.input.taps()) {
          const tx = flip ? (1 - tp.x) * n : tp.x * n, ty = tp.y * n;
          tapN++;
          if (ty >= wl - 1) {
            crumbs.push({ x: cl(tx, 4, n - 4), y: cl(ty, wl + 1, n - 2), t0: t, id: tapN });
            if (crumbs.length > 6) crumbs.shift();
          } else if (tx >= win.x - 2 && tx <= win.x + win.w + 2 && ty >= win.y - 2 && ty <= win.y + win.h + 2) {
            lampFlare = t;
          } else {
            taps.push(t); if (taps.length > 6) taps.shift();
          }
        }
        const dragging = g.input.down && g.input.inside;
        const mx = dragging ? (flip ? (1 - g.input.x) * n : g.input.x * n) : -99;
        const my = dragging ? g.input.y * n : -99;
        if (dragging && my < wl + 2) {
          if (lastDragX !== null) dragAngle += (mx - lastDragX) * 0.16;
          lastDragX = mx;
        } else lastDragX = null;

        let A = t * 0.72 + dragAngle, wSpd = 0.72;
        for (const t0 of taps) if (t >= t0) { const dt = t - t0; A += 5.5 * (1 - Math.exp(-dt / 2.0)); wSpd += 2.75 * Math.exp(-dt / 2.0); }
        const boost = cl((wSpd - 0.72) / 2.75, 0, 1);

        d.set(bg);

        // Chimney smoke (faster/bigger on surge or lamp flare)
        if (millK !== 'Tower Mill') {
          for (let k = 0; k < 5; k++) {
            const p = frac(t * (0.14 + boost * 0.1) + k / 5);
            puff(d, n, chim.x + 2 + p * 7 + Math.sin(t + k) * 0.6, Math.max(1, roofTop - 6) - p * 9, 1.2 + p * 2.0, smoke[1], Math.round((1 - p) * 180));
          }
        }
        // Lamp flare pulse on window tap
        if (t - lampFlare < 1.2) {
          puff(d, n, win.x + 3, win.y + 3, 7, glassC[2], Math.round((1 - (t - lampFlare) / 1.2) * 140));
        }

        // Ultra-fast precomputed wheel render (ZERO Math.hypot / Math.atan2!)
        for (let i = 0; i < wt.len; i++) {
          const z = wt.zone[i], r = wt.r[i], lf = wt.lf[i];
          let dth = wt.th[i] - A; dth -= Math.floor(dth * wt.invPa) * wt.pa;
          const onP = Math.min(dth, wt.pa - dth) * r < 0.82;
          let c = 0;
          if (z === 0) { if (onP) c = lf > 0.2 ? WD[4] : WD[3]; }
          else if (z === 1 || z === 3) c = lf > 0.35 ? WD[3] : lf < -0.35 ? WD[1] : WD[2];
          else if (z === 2) c = onP ? (lf > 0 ? WD[3] : WD[2]) : (wt.full[i] && r > Ri + 1 ? (dth < wt.pa * 0.5 ? Wt[1] : Wt[2]) : SH[lf > 0.3 ? 2 : 1]);
          else if (z === 4) c = r < 1.2 ? IR[3] : lf > 0.3 ? IR[2] : IR[1];
          else {
            let ds = wt.th[i] - A + wt.sa * 0.5; ds -= Math.floor(ds * wt.invSa) * wt.sa;
            if (Math.min(ds, wt.sa - ds) * r < 0.85) c = lf > 0 ? WD[3] : WD[2];
          }
          if (c) {
            WL.d[wt.idx[i]] = c;
            const sh = wt.shad[i];
            if (sh >= 0) d[sh] = blend(d[sh], amb, 76);
          }
        }
        commitBox(g, WL, ink, wt.x0, wt.y0, wt.x1, wt.y1);

        // Drive water: Overshot pour / Breastshot jet / Undershot foaming race
        if (driveK === 'Overshot') {
          const fy0 = flumeY, fy1 = cy - Rw + 1;
          for (let x = fx1 - 1; x <= fx1 + 1; x++) d[fy0 * n + x] = Wt[1];
          for (let y = fy0 + 1; y <= fy1; y++) for (let x = fx1; x <= fx1 + 2; x++) d[y * n + x] = frac((y - t * 8) / 4 + x * 0.3) < 0.3 ? Wt[1] : Wt[2];
        } else if (driveK === 'Breastshot') {
          for (let x = fx1 + 1; x <= cx - Rw + 2; x++) {
            const wy = flumeY + Math.round((x - fx1) * 0.5);
            putP(d, n, x, wy, Wt[2]); putP(d, n, x, wy + 1, Wt[1]);
          }
        }
        // Water pouring off paddles
        for (let k = 0; k < Np; k++) {
          const a = A + k * wt.pa, ta = ((a % TAU) + TAU) % TAU;
          const down = ta > TAU - 1.15 || ta < 1.05, up = ta > 1.9 && ta < 2.9;
          if (!down && !up) continue;
          const tx = Math.round(cx + Math.cos(a) * (Rw + 1)), ty = Math.round(cy + Math.sin(a) * (Rw + 1));
          if (down) {
            const len = Math.round(3 + (Math.sin(ta) + 1) * 3.2 + boost * 4.5);
            for (let j = 0; j < len; j++) {
              const y = ty + j; if (y < 0 || y >= wl) continue;
              const c = frac((j - t * 9) / 3 + k * 0.37) < 0.35 ? Wt[1] : Wt[2];
              if (tx >= 0 && tx < n) d[y * n + tx] = c;
              if (tx + 1 >= 0 && tx + 1 < n) d[y * n + tx + 1] = c;
            }
          } else {
            const p = frac(t * 1.6 + k * 0.29), y = Math.round(ty + 1 + p * 5);
            if (y >= 0 && y < wl && tx >= 0 && tx < n) { d[y * n + tx] = Wt[2]; if (y + 1 < wl) d[(y + 1) * n + tx] = Wt[1]; }
          }
        }

        // Clean horizontal-band millstream reflection (fast integer blend!)
        for (let y = wl; y < n; y++) {
          const sy = 2 * wl - 1 - y, dy = y - wl, v = dy / (n - wl);
          const o = Math.round(Math.sin(y * 1.7 + t * 2.4) * (0.6 + v));
          const wCol = v < 0.3 ? WA[3] : v < 0.7 ? WA[2] : WA[1];
          const ka = Math.round((0.36 - v * 0.14) * 256);
          const rowO = y * n, srcO = sy >= 0 ? sy * n : -1;
          for (let x = 0; x < n; x++) {
            const sx = cl(x + o, 0, n - 1);
            d[rowO + x] = srcO >= 0 ? blend(wCol, d[srcO + sx], ka) : wCol;
          }
          // subtle crisp horizontal current streaks
          const stX = (Math.floor(K.hash(y, 3, seed) * n + t * (4 + dy))) % n;
          for (let q = 0; q < 4 && stX + q < n; q++) d[rowO + stX + q] = blend(d[rowO + stX + q], WA[4], 110);
        }

        // Churn foam at foot of wheel
        for (let k = 0; k < 5; k++) {
          const p = frac(t * (0.9 + boost) + k * 0.21);
          const fx = cx - Rw * 0.25 + k * Rw * 0.3 + p * 1.5;
          const r = 0.7 + Math.sin(p * Math.PI) * (0.95 + boost * 0.9) * (0.6 + k / 7);
          fillEll(d, n, fx, wl - 0.3 - p * 0.7, r * 1.3, r, Wt[2], Wt[1]);
        }
        // Interactive crumbs & stream drag wake
        let activeCrumb = null;
        for (const cr of crumbs) {
          const s = t - cr.t0; if (s < 0 || s > 4.0) continue;
          activeCrumb = cr;
          const r = 1 + Math.min(1, s) * 5;
          if (s < 1.1) for (let i = 0; i < 16; i++) {
            const rx = Math.round(cr.x + C32[i * 2] * r), ry = Math.round(cr.y + S32[i * 2] * r * 0.35);
            if (rx >= 0 && rx < n && ry >= wl && ry < n) d[ry * n + rx] = Wt[2];
          }
          putP(d, n, cr.x, cr.y, hx('#f4d278'));
        }
        if (dragging && my >= wl) {
          for (let i = 0; i < 16; i++) {
            const rx = Math.round(mx + C32[i * 2] * 3.5), ry = Math.round(my + S32[i * 2] * 1.4);
            if (rx >= 0 && rx < n && ry >= wl && ry < n) d[ry * n + rx] = Wt[2];
          }
        }

        // Foreground stream cast (Ducks, Swan, Lily Pads, Rowboat)
        if (streamK === 'Ducks') {
          for (const du of ducks) {
            let x = du.x + Math.sin(t * du.sp + du.ph) * du.amp, right = Math.cos(t * du.sp + du.ph) > 0;
            if (activeCrumb) { const dx = activeCrumb.x - x; x += cl(dx * 0.4, -6, 6); right = dx >= 0; }
            const bob = frac(t * 0.6 + du.ph) < 0.12 ? 1 : 0, xi = Math.round(x), yi = du.y - 4 + bob;
            K.blit(g, DUCK, xi, yi, du.drake ? DH : DN, !right);
            for (let q = 1; q < 8; q++) { const px = xi + q, py = du.y + 2 + bob; if (px >= 0 && px < n && py < n) d[py * n + px] = blend(d[py * n + px], WA[4], 90); }
          }
        } else if (streamK === 'Swan') {
          let sx = hx0 + 6 + Math.sin(t * 0.35) * 6, right = Math.cos(t * 0.35) > 0;
          if (activeCrumb) { const dx = activeCrumb.x - sx; sx += cl(dx * 0.35, -7, 7); right = dx >= 0; }
          K.blit(g, SWAN, Math.round(sx), wl - 1, SWC, !right);
        } else if (streamK === 'Rowboat') {
          const bx = hx0 + 7, by = wl - 1 + Math.round(Math.sin(t * 1.4) * 0.8);
          K.blit(g, BOAT, bx, by, BTC, false);
        } else {
          // Lily pads with pink blossoms + darting blue dragonfly
          for (const [lx, ly] of [[hx0 + 4, wl + 3], [hx0 + 13, wl + 5], [hx0 + 19, wl + 2]]) {
            fillEll(d, n, lx, ly + Math.sin(t + lx) * 0.3, 3.2, 1.4, TR[3], TR[2]);
            putP(d, n, lx, ly - 1, hx('#f4a6bc'));
          }
          const dfx = hx0 + 10 + Math.sin(t * 2.3) * 6, dfy = wl - 4 + Math.cos(t * 3.1) * 2;
          putP(d, n, dfx, dfy, hx('#58c8f0')); putP(d, n, dfx - 1, dfy - 1, hx('#e8f6ff')); putP(d, n, dfx + 1, dfy - 1, hx('#e8f6ff'));
        }

        // Rare Find bespoke additions (standard Water Wheel only, zero allocs)
        if (rf.tier === 1) {
          // Rare · Golden Weathervane: gleaming gold rooster/arrow vane on the mill roofline + gilded hub sparkle & golden chaff motes!
          const vx = millK === 'Tower Mill' ? Math.round((hx0 + millRight) / 2) : Math.min(n - 5, hx0 + 9);
          const vy = Math.max(4, roofTop - 1);
          const gHi = Math.sin(t * 4.2) > 0.2 ? hx('#fff8c4') : hx('#ffe268'), gMid = hx('#e0a628');
          for (let y = vy - 4; y <= vy; y++) putP(d, n, vx, y, gMid);
          const turn = Math.sin(t * 1.4) > 0 ? 1 : -1;
          for (let q = -3; q <= 3; q++) putP(d, n, vx + q, vy - 3, q === turn * 3 ? gHi : gMid);
          putP(d, n, vx + turn * 2, vy - 4, gHi); putP(d, n, vx - turn * 2, vy - 4, gMid); // rooster crest & tail
          // Gilded hub glint on wheel + drifting golden firefly/grain motes
          putP(d, n, cx, cy, gHi);
          for (let k = 0; k < 5; k++) {
            const p = frac(t * 0.25 + k * 0.2);
            putP(d, n, hx0 - 4 + p * 16 + Math.sin(t * 2 + k) * 2, wl - 4 - p * 18, (k & 1) ? gHi : gMid);
          }
        } else if (rf.tier === 2) {
          // Secret · Mill Cat: ginger-and-white mill cat perched on the window ledge watching the wheel turn & flicking its tail!
          const kx = cl(win.x + 2, hx0 + 1, n - 6), ky = Math.max(wallTop + 2, win.y - 3);
          const fur = hx('#e48436'), furL = hx('#fff4e0'), ear = hx('#b85620');
          // Seated body + head + ears
          putP(d, n, kx - 1, ky + 1, fur); putP(d, n, kx, ky + 1, furL); putP(d, n, kx + 1, ky + 1, fur);
          putP(d, n, kx - 1, ky + 2, fur); putP(d, n, kx, ky + 2, furL); putP(d, n, kx + 1, ky + 2, fur);
          putP(d, n, kx - 1, ky - 1, fur); putP(d, n, kx, ky - 1, fur); putP(d, n, kx + 1, ky - 1, fur);
          putP(d, n, kx - 1, ky, fur); putP(d, n, kx, ky, furL); putP(d, n, kx + 1, ky, fur);
          putP(d, n, kx - 1, ky - 2, ear); putP(d, n, kx + 1, ky - 2, ear);
          // Blinking eyes watching the wheel
          if (frac(t * 0.35) < 0.88) { putP(d, n, kx - 1, ky - 1, ink); putP(d, n, kx + 1, ky - 1, ink); }
          // Swishing tail off the right side
          const sw = Math.sin(t * 3.8) > 0 ? 1 : 0;
          putP(d, n, kx + 2, ky + 2, fur); putP(d, n, kx + 3, ky + 1 - sw, furL);
        }

        if (flip) flipRows(g);
      };
    },
  });

  // =========================================================================
  // 3. FOUNTAIN SQUARE
  // =========================================================================
  const FS_LIGHT = {
    Noon:           { key: hx('#fff4d2'), amb: hx('#3a4878'), water: hx('#3c8cae'), shade: 0.28, night: 0 },
    Morning:        { key: hx('#ffe6c4'), amb: hx('#34507e'), water: hx('#4a90b0'), shade: 0.34, night: 0 },
    Evening:        { key: hx('#ffb86c'), amb: hx('#4a3264'), water: hx('#4a7aa4'), shade: 0.40, night: 0 },
    'Lantern Night':{ key: hx('#ffd480'), amb: hx('#182046'), water: hx('#246284'), shade: 0.55, night: 1 },
  };
  const FS_TOWN = {
    'Ochre Café':   ['#e2b06a', '#d4885c', '#ecca8e', '#c8785a'],
    'Pastel Piazza':['#e8b0a0', '#a8c8b8', '#f0d89c', '#c4b4d4'],
    'Whitewashed':  ['#ece6d8', '#e2d8c4', '#f2ece2', '#d8d0c0'],
    'Market Stall': ['#dca068', '#c87e58', '#e8c488', '#d49a74'],
  };
  const FS_SHADE = { Red: '#d4463a', Green: '#3a8a5c', Blue: '#3a6cb4' };
  const PIGEON = K.spr([
    '.hh......',
    'yhen.....',
    '..nbbbb..',
    '..bwwwbbt',
    '...bbbbtt',
    '....f.f..',
  ]);
  const PIGEON_UP = K.spr([
    '...w.w...',
    '..ww.ww..',
    '.hhwwww..',
    'yhenbbbbt',
  ]);
  const PIGEON_DN = K.spr([
    '.........',
    '.........',
    '.hh......',
    'yhenwwwbt',
  ]);
  const CHILD = K.spr([
    '..hhhh..',
    '.hhhhhhh',
    '.shhhhhh',
    'sesshhh.',
    'ssssshh.',
    '.sssss..',
    '..ss....',
    '.TTTTT..',
    '.TTTTTT.',
    '.TTTTTT.',
    '.TTTTTT.',
    '.PPPPP..',
    '..ll.l..',
    '..ll.l..',
    '..ll.l..',
    '.kkk.kk.',
  ]);
  const DOG = K.spr([
    '.ee.....',
    'ehh....t',
    'khhh..t.',
    '..bbbb..',
    '..bbbb..',
    '..l..l..',
    '..l..l..',
  ]);
  const CAT = K.spr([
    'h..h..',
    'hheh..',
    '.hhb.t',
    '.bbbbt',
    '..bb..',
  ]);

  add({
    name: 'Fountain Square', countTraits: ["Light","Square","Visitors","Rare Find"], seed: 1, sizes: [50], fps: 12,
    interactive: 'Tap to toss a lucky coin and surge the jets, tap pigeons to flutter them, or drag to bend the water spray.',
    recipe: 'A stone fountain in a lively town square: tiered bowls, tall plumes, lion pedestals, or dancing triple jets under sunlit ochre cafés, pastel piazzas, market bunting, or glowing lantern nights. Tap to toss a coin into the basin or flutter the pigeons; drag to sculpt the falling spray.',
    make(R, U, g) {
      const { n, d } = g, seed = R.int(1, 999);
      const leg = legOf(g, 'Fountain Square', ['Mercury Plume', 'Orbital Atrium', 'Starlight Mirage']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');

      // Always draw standard parameters from R first
      const lightK = g.home ? 'Noon' : wpick(R, [['Noon', 38], ['Morning', 22], ['Evening', 24], ['Lantern Night', 16]]);
      const squareK = g.home ? 'Ochre Café' : wpick(R, [['Ochre Café', 36], ['Pastel Piazza', 24], ['Whitewashed', 22], ['Market Stall', 18]]);
      const fountK = g.home ? 'Tiered' : wpick(R, [['Tiered', 36], ['Single Jet', 22], ['Lion Wall', 22], ['Triple Plume', 20]]);
      const visK = g.home ? 'Child & Pigeons' : wpick(R, [['Child & Pigeons', 45], ['Paper Boats', 25], ['Dog & Pigeons', 18], ['Koi & Cat', 12]]);
      const shadeK = g.home ? 'Red' : wpick(R, [['Red', 40], ['Green', 30], ['Blue', 30]]);
      const flipStd = !g.home && R.bool(0.42);

      // ================================================================
      // LEGENDARY 0: MERCURY PLUME (Quicksilver mirror & liquid chrome!)
      // ================================================================
      if (leg && leg.id === 0) {
        const LR = leg.R;
        const reflK = wpick(LR, [['Cyber Sunset', 42], ['Arctic Chrome', 32], ['Molten Gold', 26]]);
        const archK = wpick(LR, [['Steel Arches', 52], ['Monolith Pylons', 48]]);
        const sculK = wpick(LR, [['Chrome Spire', 52], ['Levitation Orb', 48]]);
        T(g, 'Reflection', reflK); T(g, 'Architecture', archK); T(g, 'Sculpture', sculK);

        const MP = {
          'Cyber Sunset':  { sky: ramp(['#090d22', '#12224c', '#2072b8', '#44dcff', '#f4fcff', '#ff74c6', '#ff9848', '#2a1638']), neonA: hx('#48e4ff'), neonB: hx('#ff5cc8'), flash: hx('#fff8f0') },
          'Arctic Chrome': { sky: ramp(['#070c1e', '#10244a', '#1e5898', '#42b8ec', '#e8fbff', '#92d8ff', '#3c6cb4', '#101830']), neonA: hx('#78eeff'), neonB: hx('#6698ff'), flash: hx('#f6fdff') },
          'Molten Gold':   { sky: ramp(['#100a1a', '#281430', '#6c243a', '#d85828', '#ffcf54', '#fff8d4', '#e88232', '#261422']), neonA: hx('#ffda5c'), neonB: hx('#ff6248'), flash: hx('#fffbe8') },
        }[reflK];
        const ST = ramp(['#0e121e', '#1d2436', '#3a465e', '#768aa6', '#c8dcf0', '#f6fcff']);
        const SKY = MP.sky, ink = hx('#080b14'), lSeed = LR.int(1, 999);
        const fx = 25, cy = 33, rx = 20, ry = 6.5, irx = 17.2, iry = 4.5, bowlY = 22, horY = 18;
        const inE = (x, y, a, b) => ((x + 0.5 - fx) / a) ** 2 + ((y + 0.5 - cy) / b) ** 2 <= 1;

        const bg = new Uint32Array(n * n), G = { n, d: bg };
        // High-contrast neon reflection sky bands (Sorayama chrome horizon!)
        for (let y = 0; y < horY; y++) {
          const idx = Math.min(SKY.length - 1, Math.floor((y / horY) * SKY.length));
          bg.fill(SKY[idx], y * n, (y + 1) * n);
        }
        for (let x = 0; x < n; x++) bg[(horY - 1) * n + x] = MP.flash;

        // Brushed dark-steel architecture framing the neon horizon
        if (archK === 'Steel Arches') {
          for (let k = 0; k < 4; k++) {
            const ax = 2 + k * 12, aw = 10;
            for (let y = 0; y < horY; y++) for (let x = ax; x < ax + aw && x < n; x++) {
              const dx = (x - (ax + 4.5)) / 4.2, dy = (y - 9) / 6.5;
              const hole = y >= 9 || (dx * dx + dy * dy < 1);
              if (hole && x > ax && x < ax + aw - 1) continue;
              const edge = x === ax + 1 || x === ax + aw - 2;
              bg[y * n + x] = edge ? ST[4] : (x === ax ? ST[3] : ST[1]);
            }
          }
          for (let x = 0; x < n; x++) { bg[0 * n + x] = ST[2]; bg[1 * n + x] = ST[4]; bg[2 * n + x] = ST[1]; }
        } else {
          for (const [px, pw] of [[1, 8], [13, 6], [31, 6], [41, 8]]) {
            for (let y = 0; y < horY; y++) for (let x = px; x < px + pw && x < n; x++) {
              const bevelL = x === px, bevelR = x === px + pw - 1, seam = x === px + (pw >> 1);
              bg[y * n + x] = bevelL ? ST[4] : bevelR ? ST[0] : seam ? (y > 3 ? MP.neonA : ST[5]) : ST[1];
            }
          }
        }

        // Sleek brushed dark-gunmetal steel plaza floor with smooth subtle horizon sheen (no busy stripes!)
        for (let y = horY; y < n; y++) {
          const v = (y - horY) / (n - horY);
          const slab = (y - horY) % 6 === 0;
          for (let x = 0; x < n; x++) {
            let c = slab ? ST[0] : (v < 0.22 ? blend(ST[2], MP.neonA, 55) : v < 0.5 ? ST[2] : ST[1]);
            if (!slab && ((x + ((y - horY) / 6 | 0) * 6) % 14 === 0)) c = ST[0];
            bg[y * n + x] = c;
          }
        }
        // Subtle reflected horizon light pool across upper dark steel floor
        K.glow(G, fx, horY + 4, 22, MP.neonA, 4, 0.22);

        // Heavy machined dark-steel & mirror-chrome basin!
        const basin = new Uint8Array(n * n);
        const yF = x => cy + ry * Math.sqrt(Math.max(0, 1 - ((x + 0.5 - fx) / rx) ** 2));
        const yB = x => cy - ry * Math.sqrt(Math.max(0, 1 - ((x + 0.5 - fx) / rx) ** 2));
        for (let y = 20; y < n; y++) for (let x = 0; x < n; x++) {
          const inO = inE(x, y, rx, ry), inI = inE(x, y, irx, iry);
          const front = y >= cy && y <= yF(x) + 4 && Math.abs(x + 0.5 - fx) < rx;
          if (!inO && !front) continue;
          basin[y * n + x] = 1;
          if (inO && !inI) {
            const rimHi = y < yB(x) + 1.2 || y > yF(x) - 1.3;
            const sideRefl = Math.abs(x - fx) > rx * 0.65;
            bg[y * n + x] = rimHi ? ST[5] : sideRefl ? blend(ST[4], MP.neonA, 105) : ST[3];
          } else if (inI) {
            bg[y * n + x] = ST[0];
          } else {
            const nx = (x + 0.5 - fx) / rx;
            const yTop = Math.round(yF(x) + 0.5);
            const chromeBand = y === yTop ? ST[5]
              : Math.abs(nx + 0.38) < 0.14 ? ST[5]
              : Math.abs(nx - 0.42) < 0.12 ? blend(ST[4], MP.neonB, 130)
              : Math.abs(nx) < 0.18 ? blend(ST[3], MP.neonA, 120)
              : Math.abs(nx) > 0.78 ? ST[0] : ST[1];
            bg[y * n + x] = y === Math.round(yF(x) + 3.5) ? ST[4] : chromeBand;
          }
        }
        K.edge(G, basin, ink);

        const watX = [], watY = [], watI = [];
        for (let y = Math.floor(cy - iry); y <= Math.ceil(cy + iry); y++) {
          for (let x = Math.floor(fx - irx); x <= Math.ceil(fx + irx); x++) {
            if (x >= 0 && x < n && y >= 0 && y < n && inE(x, y, irx, iry)) {
              watX.push(x); watY.push(y); watI.push(y * n + x);
            }
          }
        }
        const mX = Int16Array.from(watX), mY = Int16Array.from(watY), mI = Int16Array.from(watI);
        const ped = new Uint32Array(n * n), PD = { n, d: ped }, PL = K.layer(n);
        if (sculK === 'Chrome Spire') {
          K.lathe(PL, fx, bowlY, cy + 2, v => (v > 0.78 ? 3.4 : v < 0.15 ? 2.4 : 1.7 + v * 0.6), [ST[0], ST[2], ST[4], ST[5]]);
          K.ell(PL, fx, bowlY, 7.6, 2.3, (px, py, nx, ny) => (ny < -0.2 ? ST[5] : nx < -0.2 ? blend(ST[4], MP.neonA, 110) : nx > 0.35 ? blend(ST[3], MP.neonB, 110) : ST[1]));
        } else {
          K.lathe(PL, fx, cy - 4, cy + 2, v => 2.2 + v * 1.4, [ST[0], ST[2], ST[4], ST[5]]);
        }
        for (const ox of [fx - rx + 2, fx + rx - 2]) {
          K.ell(PL, ox, cy + 1, 2.2, 2.2, (px, py, nx, ny) => (ny < -0.2 ? ST[5] : ny < 0.25 ? MP.neonA : ST[1]));
        }
        K.commit(PD, PL, ink);
        const pedPk = packLayer(ped);

        const JL = K.layer(n), drops = []; let tapN = 0;

        return (t) => {
          for (const tp of g.input.taps()) {
            drops.push({ x: tp.x * n, y: tp.y * n, t0: t, id: ++tapN });
            if (drops.length > 6) drops.shift();
          }
          const dragging = g.input.down && g.input.inside, mx = g.input.x * n, my = g.input.y * n;
          const bend = dragging ? cl((mx - fx) * 0.26, -6, 6) : 0;
          let lift = 1;
          for (const dr of drops) if (t >= dr.t0) lift += 0.55 * Math.exp(-(t - dr.t0) / 1.7);

          d.set(bg);

          // Live liquid-quicksilver mirror surface reflecting warped neon sky bands!
          for (let i = 0; i < mI.length; i++) {
            const x = mX[i], y = mY[i];
            const dx = (x - fx) * 0.42, dy = (y - cy) * 1.15;
            const dist = Math.sqrt(dx * dx + dy * dy);
            let wave = Math.sin(dist * 1.45 - t * 4.2) * 1.7 + Math.cos(x * 0.32 + t * 2.1) * 0.6;
            for (const dr of drops) {
              const s = t - dr.t0;
              if (s > 0 && s < 2.0) {
                const d2 = Math.hypot((x - dr.x) * 0.6, (y - dr.y) * 1.3);
                const r0 = s * 8;
                if (Math.abs(d2 - r0) < 2.2) wave += Math.cos((d2 - r0) * 1.4) * (2.6 * (1 - s / 2.0));
              }
            }
            const refRow = cl(Math.floor(((y - (cy - iry)) / (2 * iry)) * SKY.length + wave), 0, SKY.length - 1);
            d[mI[i]] = wave > 1.35 ? ST[5] : wave < -1.45 ? ST[1] : SKY[refRow];
          }

          stampPack(d, pedPk);

          let jetOriginY = bowlY - 1;
          if (sculK === 'Levitation Orb') {
            const orbY = Math.round(bowlY - 1 + Math.sin(t * 2.2) * 1.4);
            jetOriginY = orbY - 5;
            K.ell(JL, fx, orbY, 4.8, 4.8, (px, py, nx, ny) => {
              if (ny < -0.45) return SKY[2];
              if (ny < -0.1) return Math.abs(nx + 0.35) < 0.3 ? ST[5] : MP.neonA;
              if (ny < 0.16) return MP.flash;
              if (ny < 0.48) return MP.neonB;
              return ny > 0.72 ? ST[3] : ST[0];
            });
            commitBox(g, JL, ink, fx - 6, orbY - 6, fx + 6, orbY + 6);
          }

          // Graceful tapered liquid-chrome plume & chrome crown droplets!
          const topY = Math.max(2, Math.round(jetOriginY - 13 * lift));
          for (let y = topY; y <= jetOriginY; y++) {
            const u = (jetOriginY - y) / Math.max(1, jetOriginY - topY);
            const jx = Math.round(fx + bend * u * u);
            const glint = frac((y - topY) / 3 + t * 3.8);
            if (jx > 2 && jx < n - 3) {
              JL.d[y * n + jx] = glint < 0.4 ? MP.flash : ST[5];
              if (u < 0.75) JL.d[y * n + jx - 1] = glint < 0.45 ? ST[5] : MP.neonA;
              if (u < 0.35) JL.d[y * n + jx + 1] = MP.neonB;
            }
          }
          // Feathered chrome spray crown arcing out from apex
          for (const [ox, oy, c] of [[-2, 1, MP.neonA], [-1, 0, ST[5]], [1, 0, ST[5]], [2, 1, MP.neonB], [-3, 3, ST[4]], [3, 3, ST[4]]]) {
            const px = Math.round(fx + bend + ox), py = topY + oy;
            if (px > 1 && px < n - 2 && py > 1 && py < n - 2) JL.d[py * n + px] = c;
          }
          // Sweeping quicksilver arcs cascading into mirror basin
          const arcY0 = sculK === 'Chrome Spire' ? bowlY : cy - 5;
          for (const sd of [-1, 1]) {
            for (let s = 0; s <= 18; s++) {
              const u = s / 18;
              const ax = Math.round(fx + sd * (5 + u * 10) + bend * u * 0.5);
              const ay = Math.round(arcY0 + u * (cy - arcY0) - 4 * (3.8 * lift) * u * (1 - u));
              if (ax > 1 && ax < n - 2 && ay > 1 && ay < n - 2) {
                const ph = frac(u * 4 - t * 2.8);
                JL.d[ay * n + ax] = ph < 0.35 ? ST[5] : ph < 0.65 ? MP.neonA : ST[3];
              }
            }
          }
          commitBox(g, JL, ink, 4, Math.max(1, topY - 2), n - 5, cy + 5);

          for (const sd of [-1, 1]) {
            const p = frac(t * 2.1 + (sd > 0 ? 0.5 : 0));
            fillEll(d, n, fx + sd * 14.5 + bend * 0.4, cy - p * 1.4, 1.5, 1.0, ST[5], MP.neonA);
          }
          for (const dr of drops) {
            const s = t - dr.t0; if (s < 0 || s > 1.8) continue;
            if (s < 0.25) {
              const u = s / 0.25;
              fillEll(d, n, dr.x, dr.y - (1 - u) * 10, 1.3, 1.3, ST[5], MP.neonA);
            } else {
              const age = s - 0.25, r = 1.5 + age * 7;
              for (let i = 0; i < 16; i++) putP(d, n, dr.x + C32[i * 2] * r, dr.y + S32[i * 2] * r * 0.45, i & 1 ? ST[5] : MP.neonB);
            }
          }
          if (dragging) {
            for (let k = 0; k < 6; k++) putP(d, n, mx + C32[k * 5] * 3, my + S32[k * 5] * 1.8, k & 1 ? ST[5] : MP.neonA);
          }
        };
      }

      // ================================================================
      // LEGENDARY 1: ORBITAL ATRIUM (Pressurized titanium & glass station bay!)
      // ================================================================
      if (leg && leg.id === 1) {
        const LR = leg.R;
        const planK = wpick(LR, [['Terra Azure', 38], ['Ringed Gas Giant', 34], ['Crimson Mars', 28]]);
        const viewK = wpick(LR, [['Hex Panoramic', 50], ['Truss Bay', 50]]);
        const fntK = wpick(LR, [['Hydro-Dome Jets', 50], ['Zero-G Orbs', 50]]);
        T(g, 'Planet', planK); T(g, 'Viewport', viewK); T(g, 'Fountain', fntK);

        const PP = {
          'Terra Azure':      { pl: ramp(['#0c2a58', '#1a569e', '#3894d8', '#78d2f4']), land: hx('#448e66'), cloud: hx('#eef8ff'), limb: hx('#6cf0ff'), wat: ramp(['#0e4470', '#2490cc', '#6ce4ff', '#ecffff']), led: hx('#ff5850') },
          'Ringed Gas Giant': { pl: ramp(['#4c2818', '#96542c', '#d88e48', '#f6c878']), land: hx('#b86a3a'), cloud: hx('#ffe8b8'), limb: hx('#ffcf6c'), wat: ramp(['#1a426e', '#3c8cc8', '#8ce0ff', '#f0ffff']), led: hx('#58e8ff') },
          'Crimson Mars':     { pl: ramp(['#421614', '#862e22', '#c45034', '#e88858']), land: hx('#66201a'), cloud: hx('#ffd8b8'), limb: hx('#ff986c'), wat: ramp(['#144a66', '#2aa4c4', '#78ecff', '#ecffff']), led: hx('#ffd254') },
        }[planK];
        const isTruss = viewK === 'Truss Bay';
        const TI = isTruss
          ? ramp(['#161c2a', '#2c384e', '#52627c', '#8ea2bc', '#d4e2f2'])
          : ramp(['#101522', '#1f283c', '#3b4962', '#6e809c', '#bccce0']);
        const TRIM = isTruss ? hx('#ffb848') : PP.wat[2];
        const WT = PP.wat, ink = hx('#080c16'), lSeed = LR.int(1, 999);
        const fx = 25, cy = 36, rx = 18.5, ry = 5.6, irx = 15.8, iry = 3.9, deckY = 25;
        const inE = (x, y, a, b) => ((x + 0.5 - fx) / a) ** 2 + ((y + 0.5 - cy) / b) ** 2 <= 1;

        const bg = new Uint32Array(n * n), G = { n, d: bg };
        // Deep orbital starfield behind armored viewport (y = 0..deckY-1)
        for (let y = 0; y < deckY; y++) bg.fill(y < 8 ? hx('#040714') : hx('#070c20'), y * n, (y + 1) * n);
        for (let k = 0; k < 36; k++) {
          const sx = Math.floor(K.hash(k, 1, lSeed) * n), sy = Math.floor(K.hash(k, 2, lSeed) * (deckY - 4));
          bg[sy * n + sx] = k % 5 === 0 ? hx('#f4fbff') : k % 2 === 0 ? hx('#9ec4ea') : hx('#526a90');
        }

        // Breathtaking curved planetary horizon looming outside the viewport (placed low enough for crisp Zero-G contrast!)
        const pCx = 25 + LR.int(-5, 5), pCy = 55, pR = 37;
        for (let y = 0; y < deckY; y++) {
          for (let x = 0; x < n; x++) {
            const dx = x + 0.5 - pCx, dy = y + 0.5 - pCy, r = Math.hypot(dx, dy);
            if (r > pR + 3.2) continue;
            if (r > pR) {
              const att = Math.round((1 - (r - pR) / 3.2) * 180);
              bg[y * n + x] = addGlow(bg[y * n + x], PP.limb, att);
            } else {
              const depth = (pR - r) / 10;
              if (r > pR - 1.3) bg[y * n + x] = PP.limb;
              else {
                const band = Math.sin(y * 0.55 + Math.cos(x * 0.14 + lSeed) * 1.6);
                const cloud = K.hash((x + Math.floor(y * 0.7)) >> 1, y >> 1, lSeed) > 0.74;
                if (cloud && planK === 'Terra Azure') bg[y * n + x] = PP.cloud;
                else if (band > 0.45) bg[y * n + x] = PP.land;
                else bg[y * n + x] = depth < 0.25 ? PP.pl[3] : depth < 0.6 ? PP.pl[2] : depth < 0.9 ? PP.pl[1] : PP.pl[0];
              }
            }
          }
        }
        // Tilted planetary ring for Ringed Gas Giant, tiny moon for Crimson Mars, or crescent moon for Terra Azure!
        if (planK === 'Ringed Gas Giant') {
          for (let x = 3; x < n - 3; x++) {
            const ry = Math.round(9 + (x - 25) * 0.22 + Math.sin((x - 25) * 0.06) * 2.5);
            if (ry >= 2 && ry < deckY - 1) {
              bg[ry * n + x] = PP.cloud;
              if (ry + 1 < deckY) bg[(ry + 1) * n + x] = PP.pl[3];
            }
          }
        } else if (planK === 'Crimson Mars') {
          fillEll(bg, n, 38, 8, 2.3, 2.3, TI[4], TI[2]);
        } else {
          // Distant lunar crescent visible in upper corner of orbital viewport
          const mx0 = isTruss ? 39 : 11;
          fillEll(bg, n, mx0, 7, 2.4, 2.4, hx('#e6f0fc'), hx('#92acc8'));
          fillEll(bg, n, mx0 + 1.0, 6.6, 2.0, 2.0, hx('#050816'), hx('#050816'));
        }

        // Crisp diagonal armored glass reflection streaks across viewport
        for (let y = 2; y < deckY - 1; y++) {
          for (const rx0 of [9, 34]) {
            const gx = rx0 + (y >> 1);
            if (gx >= 3 && gx < n - 3) bg[y * n + gx] = addGlow(bg[y * n + gx], hx('#d8f4ff'), 42);
          }
        }

        // Armored Pressurized Titanium Viewport Frame (dramatically distinct Hex Panoramic vs Truss Bay!)
        for (let y = 0; y < deckY; y++) {
          for (let x = 0; x < n; x++) {
            const border = y < (isTruss ? 3 : 2) || x < 3 || x >= n - 3;
            let frame = border, bevel = false;
            if (!isTruss) {
              // Hex Panoramic: heavy chamfered armored corner bulkheads with crisp metallic bevel edge
              const c1 = x + y, c2 = (n - 1 - x) + y, c3 = x + (deckY - 1 - y), c4 = (n - 1 - x) + (deckY - 1 - y);
              if (c1 < 12 || c2 < 12 || c3 < 7 || c4 < 7) frame = true;
              if (c1 === 12 || c2 === 12 || c3 === 7 || c4 === 7) { frame = true; bevel = true; }
            } else {
              // Truss Bay: wide observation dome with bright beveled structural titanium mullions + overhead header
              if (x === 12 || x === 13 || x === 36 || x === 37) { frame = true; bevel = (x === 13 || x === 36); }
              if (y === 3 && (x < 14 || x > 35)) { frame = true; bevel = true; }
            }
            if (frame) {
              const inner = bevel || x === 3 || x === n - 4 || y === (isTruss ? 3 : 2);
              bg[y * n + x] = inner ? TI[4] : ((x + y) % 6 === 0 ? TI[2] : TI[1]);
            }
          }
        }
        // Horizontal armored sill dividing viewport from observation deck (with glowing trim line!)
        for (let x = 0; x < n; x++) {
          bg[(deckY - 1) * n + x] = TI[4];
          bg[deckY * n + x] = (x > 4 && x < n - 5 && (x & 3) !== 0) ? TRIM : TI[2];
          bg[(deckY + 1) * n + x] = TI[0];
        }

        // Pressurized Titanium Observation Deck Floor (y = deckY+2..n-1)
        for (let y = deckY + 2; y < n; y++) {
          const seamH = (y - deckY) % 6 === 0;
          for (let x = 0; x < n; x++) {
            const seamV = Math.abs(x - fx) === 11 || Math.abs(x - fx) === 21;
            const c = seamH || seamV ? TI[0] : ((x + y) % 9 === 0 ? TI[2] : TI[1]);
            bg[y * n + x] = y < deckY + 7 ? blend(c, PP.limb, 35) : c;
          }
        }
        // Recessed illuminated deck guide-strips converging toward the orbital fountain
        for (let y = deckY + 3; y < n - 1; y++) {
          if (y > cy + 4) bg[y * n + fx] = TRIM;
        }
        for (let x = 3; x < n - 3; x++) {
          if (Math.abs(x - fx) > rx + 1) bg[cy * n + x] = TRIM;
        }

        // Chamfered Titanium & Glass Anti-Grav Fountain Basin
        const yF = x => cy + ry * Math.sqrt(Math.max(0, 1 - ((x + 0.5 - fx) / rx) ** 2));
        const basin = new Uint8Array(n * n);
        for (let y = deckY + 2; y < n; y++) for (let x = 0; x < n; x++) {
          const inO = inE(x, y, rx, ry), inI = inE(x, y, irx, iry);
          const front = y >= cy && y <= yF(x) + 3.5 && Math.abs(x + 0.5 - fx) < rx;
          if (!inO && !front) continue;
          basin[y * n + x] = 1;
          if (inI) bg[y * n + x] = WT[0];
          else if (inO) bg[y * n + x] = (x % 5 === 0) ? TRIM : TI[4];
          else bg[y * n + x] = y === Math.round(yF(x) + 2) ? TRIM : (x % 6 === 0 ? TI[0] : TI[2]);
        }
        K.edge(G, basin, ink);

        // Glowing central anti-grav emitter spire
        for (let y = cy - 5; y <= cy + 1; y++) {
          for (let x = fx - 2; x <= fx + 2; x++) {
            bg[y * n + x] = (x === fx - 2 || x === fx + 2) ? ink : (x === fx ? WT[3] : TI[3]);
          }
        }
        fillEll(bg, n, fx, cy - 5, 4.5, 1.5, TI[4], TRIM);

        const JL = K.layer(n), pulses = []; let tapN = 0;

        return (t) => {
          for (const tp of g.input.taps()) {
            pulses.push({ x: tp.x * n, y: tp.y * n, t0: t, id: ++tapN });
            if (pulses.length > 6) pulses.shift();
          }
          const dragging = g.input.down && g.input.inside, mx = g.input.x * n, my = g.input.y * n;
          const bend = dragging ? cl((mx - fx) * 0.24, -5.5, 5.5) : 0;
          let lift = 1;
          for (const pl of pulses) if (t >= pl.t0) lift += 0.5 * Math.exp(-(t - pl.t0) / 1.8);

          d.set(bg);

          // Blinking station bulkhead status LEDs + drifting orbital shuttle outside viewport!
          const blink = (Math.floor(t * 2) & 1) === 0;
          putP(d, n, 2, 4, blink ? PP.led : TI[2]); putP(d, n, n - 3, 4, blink ? TRIM : TI[2]);
          const shX = Math.round(5 + frac(t * 0.09) * (n - 10)), shY = 6 + Math.round(Math.sin(t * 0.6) * 1.4);
          if (d[shY * n + shX] === hx('#040714') || d[shY * n + shX] === hx('#070c20')) {
            putP(d, n, shX, shY, hx('#ffffff')); putP(d, n, shX - 1, shY, PP.limb);
          }

          // Illuminated anti-grav luminaire ripples inside the basin!
          for (let k = 0; k < 3; k++) {
            const p = frac(t * 0.45 + k / 3), rr = 2 + p * 12;
            for (let i = 0; i < 16; i++) {
              const rx0 = Math.round(fx + C32[i * 2] * rr), ry0 = Math.round(cy + S32[i * 2] * rr * 0.25);
              if (inE(rx0, ry0, irx - 0.5, iry - 0.3)) d[ry0 * n + rx0] = p < 0.45 ? WT[3] : WT[2];
            }
          }

          // Fountain sub-trait: Luminous Hydro-Dome Jets OR Crystal-Shaded Zero-G Water Orbs!
          if (fntK === 'Hydro-Dome Jets') {
            const topY = Math.max(7, Math.round(cy - 6 - 14 * lift));
            for (let y = topY; y <= cy - 6; y++) {
              const u = (cy - 6 - y) / Math.max(1, cy - 6 - topY), jx = Math.round(fx + bend * u * u);
              if (jx > 2 && jx < n - 3) {
                JL.d[y * n + jx] = WT[3];
                JL.d[y * n + jx - 1] = frac((y - topY) / 3 + t * 4) < 0.45 ? WT[3] : WT[2];
              }
            }
            for (const sd of [-1, 1]) {
              for (let s = 0; s <= 18; s++) {
                const u = s / 18;
                const ax = Math.round(fx + sd * (4 + u * 9.5) + bend * u * 0.5);
                const ay = Math.round((cy - 5) + u * 5 - 4 * (4.8 * lift) * u * (1 - u));
                if (ax > 2 && ax < n - 3 && ay > 4 && ay < n - 3) JL.d[ay * n + ax] = frac(u * 4 - t * 3) < 0.45 ? WT[3] : WT[2];
              }
            }
            for (let i = 0; i < 16; i++) {
              const a = (i / 16) * Math.PI + Math.PI;
              const hx1 = Math.round(fx + Math.cos(a) * 14), hy1 = Math.round(cy - 2 + Math.sin(a) * 14);
              if (hy1 >= 7 && (i + Math.floor(t * 4)) % 2 === 0) putP(d, n, hx1, hy1, addGlow(d[hy1 * n + hx1], WT[2], 125));
            }
            commitBox(g, JL, ink, 4, Math.max(4, topY - 2), n - 5, cy + 4);
          } else {
            // Zero-G Orbs: 3D-shaded floating liquid crystal globes orbiting in low-G!
            const mainY = Math.round(cy - 16 - Math.sin(t * 2.2) * 1.5 - (lift - 1) * 3.5);
            for (let y = mainY + 3; y <= cy - 6; y++) {
              const jx = Math.round(fx + bend * 0.5 * ((cy - 6 - y) / Math.max(1, cy - 9 - mainY)));
              JL.d[y * n + jx] = ((y + Math.floor(t * 8)) & 1) ? WT[3] : WT[2];
            }
            K.ell(JL, fx + bend * 0.5, mainY, 3.8, 3.8, (px, py, nx, ny) => {
              const l = -nx * 0.45 - ny * 0.65;
              return l > 0.55 ? hx('#ffffff') : l > 0.1 ? WT[3] : l > -0.35 ? WT[2] : WT[1];
            });
            for (let k = 0; k < 4; k++) {
              const a = t * 1.4 + k * (TAU / 4);
              const ox = fx + bend * 0.4 + Math.cos(a) * (8.5 + (lift - 1) * 3);
              const oy = mainY + 2 + Math.sin(a) * 3.8;
              fillEll(JL.d, n, ox, oy, 1.9, 1.9, WT[3], WT[1]);
              putP(JL.d, n, ox - 0.6, oy - 0.6, hx('#ffffff'));
            }
            commitBox(g, JL, ink, 4, Math.max(4, mainY - 6), n - 5, cy + 3);
          }

          for (let k = 0; k < 7; k++) {
            const p = frac(t * 0.32 + k / 7);
            const dx0 = fx + (K.hash(k, 9, lSeed) - 0.5) * 20 + bend * p * 0.5;
            const dy0 = cy - p * 18;
            putP(d, n, dx0, dy0, k & 1 ? WT[3] : PP.limb);
          }

          for (const pl of pulses) {
            const s = t - pl.t0; if (s < 0 || s > 1.8) continue;
            const r = 1.5 + s * 7;
            for (let i = 0; i < 16; i++) {
              putP(d, n, pl.x + C32[i * 2] * r, pl.y + S32[i * 2] * r * (pl.y > deckY ? 0.45 : 0.9), i & 1 ? WT[3] : TRIM);
            }
          }
          if (dragging) {
            for (let i = 0; i < 12; i++) {
              const a = (i / 12) * TAU + t * 5;
              putP(d, n, mx + Math.cos(a) * 3.6, my + Math.sin(a) * 3.6, i & 1 ? WT[3] : TRIM);
            }
          }
        };
      }

      // ================================================================
      // LEGENDARY 2: STARLIGHT MIRAGE (Desert-night oasis pouring liquid starlight!)
      // ================================================================
      if (leg && leg.id === 2) {
        const LR = leg.R;
        const starK = wpick(LR, [['Golden Comet', 42], ['Nebula Violet', 32], ['Solar Rose', 26]]);
        const skyK = wpick(LR, [['Crescent Moon', 55], ['Ringed Orb', 45]]);
        const lampK = wpick(LR, [['Hanging Lamps', 55], ['Sky Lanterns', 45]]);
        T(g, 'Starlight', starK); T(g, 'Sky', skyK); T(g, 'Lanterns', lampK);

        const SP = {
          'Golden Comet':  { st: ramp(['#885a20', '#d89a38', '#ffd468', '#fff4b8', '#fffef0']), sky: ramp(['#0b0e28', '#141a44', '#22285e']), wall: ramp(['#1a1834', '#2c264c', '#443868', '#685488']), glow: hx('#ffbe48') },
          'Nebula Violet': { st: ramp(['#3c2478', '#7c4cd4', '#b48cff', '#d8e4ff', '#f8fcff']), sky: ramp(['#0a0c24', '#16143e', '#261e58']), wall: ramp(['#181430', '#2a2048', '#423266', '#664e8c']), glow: hx('#98b8ff') },
          'Solar Rose':    { st: ramp(['#7c2c48', '#c85874', '#ff9aa0', '#ffdcb8', '#fffaf0']), sky: ramp(['#120c26', '#20143c', '#361e52']), wall: ramp(['#221632', '#382246', '#54345c', '#7c5076']), glow: hx('#ff9478') },
        }[starK];
        const ST = SP.st, WL = SP.wall, ink = hx('#0c0a1c'), lSeed = LR.int(1, 999);
        const fx = 25, cy = 34, rx = 20, ry = 6.2, irx = 17.5, iry = 4.4, bowlY = 23;
        const bg = new Uint32Array(n * n), G = { n, d: bg };
        K.bands(G, 0, 22, SP.sky);
        // starfield
        for (let k = 0; k < 28; k++) {
          const sx = Math.floor(K.hash(k, 1, lSeed) * n), sy = Math.floor(K.hash(k, 2, lSeed) * 19);
          bg[sy * n + sx] = k % 4 === 0 ? ST[4] : ST[2];
        }
        // crescent moon or ringed celestial orb
        if (skyK === 'Crescent Moon') {
          fillEll(bg, n, 10, 7, 4.2, 4.2, ST[4], ST[3]);
          fillEll(bg, n, 12, 6, 3.6, 3.6, SP.sky[0], SP.sky[0]);
        } else {
          fillEll(bg, n, 39, 7, 3.5, 3.5, ST[3], ST[2]);
          X.line(G, 33, 9, 45, 5, ST[4]);
        }
        // arched desert courtyard colonnade silhouette
        for (let x = 0; x < n; x++) {
          const arch = Math.abs((x % 12) - 6);
          const archY = 12 + Math.round(arch * arch * 0.16);
          for (let y = 10; y < 22; y++) {
            if (y < archY || arch >= 5) bg[y * n + x] = y === 10 ? WL[3] : (arch >= 5 ? WL[1] : WL[2]);
          }
        }
        // dark reflective courtyard tiles
        for (let y = 22; y < n; y++) for (let x = 0; x < n; x++) {
          bg[y * n + x] = ((x + y) % 6 === 0) ? WL[0] : WL[1];
        }
        // hanging arch lamps glow
        if (lampK === 'Hanging Lamps') {
          for (const lx of [6, 18, 30, 42]) {
            K.glow(G, lx, 15, 6, SP.glow, 3, 0.45);
            bg[14 * n + lx] = WL[0]; bg[15 * n + lx] = ST[4]; bg[16 * n + lx] = ST[3];
          }
        }
        // illuminated stone basin & star-mirror pool
        const inE = (x, y, a, b) => ((x + 0.5 - fx) / a) ** 2 + ((y + 0.5 - cy) / b) ** 2 <= 1;
        K.glow(G, fx, cy - 4, 20, SP.glow, 5, 0.35);
        for (let y = 25; y < 45; y++) for (let x = 3; x < n - 3; x++) {
          const inO = inE(x, y, rx, ry), inI = inE(x, y, irx, iry);
          const yF = cy + ry * Math.sqrt(Math.max(0, 1 - ((x + 0.5 - fx) / rx) ** 2));
          const front = y >= cy && y <= yF + 3.5 && Math.abs(x + 0.5 - fx) < rx;
          if (!inO && !front) continue;
          if (inI) bg[y * n + x] = SP.sky[0];
          else if (inO) bg[y * n + x] = y < cy ? WL[3] : ST[2];
          else bg[y * n + x] = (x % 5 === 0) ? ink : WL[2];
        }
        for (let y = bowlY; y <= cy + 1; y++) for (let x = fx - 2; x <= fx + 2; x++) bg[y * n + x] = x === fx ? ST[2] : WL[2];
        fillEll(bg, n, fx, bowlY, 7, 2.1, ST[3], WL[2]);

        const JL = K.layer(n), wishes = []; let tapN = 0;

        return (t) => {
          for (const tp of g.input.taps()) {
            wishes.push({ x: tp.x * n, y: tp.y * n, t0: t, id: ++tapN });
            if (wishes.length > 6) wishes.shift();
          }
          const dragging = g.input.down && g.input.inside, mx = g.input.x * n, my = g.input.y * n;
          const bend = dragging ? cl((mx - fx) * 0.26, -6, 6) : 0;
          let lift = 1;
          for (const w of wishes) if (t >= w.t0) lift += 0.45 * Math.exp(-(t - w.t0) / 2);

          d.set(bg);
          // starlight mirror twinkles in basin
          for (let k = 0; k < 10; k++) {
            const sx = fx + (K.hash(k, 9, lSeed) - 0.5) * irx * 1.6;
            const sy = cy + (K.hash(k, 10, lSeed) - 0.5) * iry * 1.4;
            if (Math.sin(t * 3 + k * 2) > 0) putP(d, n, sx, sy, ST[4]);
          }
          // liquid starlight plume & glowing arcs with feathery star-crown spray
          const topY = Math.max(3, Math.round(bowlY - 14 * lift));
          for (let y = topY; y <= bowlY - 1; y++) {
            const u = (bowlY - y) / Math.max(1, bowlY - topY), jx = Math.round(fx + bend * u * u);
            JL.d[y * n + jx] = ST[4]; if (jx - 1 > 0) JL.d[y * n + jx - 1] = frac((y - topY) / 3 + t * 3.5) < 0.45 ? ST[4] : ST[3];
          }
          for (const ox of [-2, -1, 1, 2]) {
            const px = Math.round(fx + bend + ox), py = topY + (Math.abs(ox) === 2 ? 2 : 1);
            if (px > 1 && px < n - 2 && py > 1 && py < n - 2) JL.d[py * n + px] = Math.abs(ox) === 1 ? ST[4] : ST[3];
          }
          for (const sd of [-1, 1]) {
            for (let s = 0; s <= 18; s++) {
              const u = s / 18;
              const ax = Math.round(fx + sd * (6 + u * 8.5) + bend * u * 0.5);
              const ay = Math.round(bowlY + u * (cy - bowlY) - 4 * (3.5 * lift) * u * (1 - u));
              if (ax > 1 && ax < n - 2 && ay > 1 && ay < n - 2) JL.d[ay * n + ax] = frac(u * 3 - t * 2.5) < 0.5 ? ST[4] : ST[2];
            }
          }
          commitBox(g, JL, ST[0], 5, Math.max(1, topY - 2), n - 6, cy + 5);
          // rising stardust motes floating UP from the fountain into the cosmos!
          for (let k = 0; k < 14; k++) {
            const p = frac(t * 0.25 + k / 14);
            const sx = fx + (K.hash(k, 15, lSeed) - 0.5) * 26 + Math.sin(t * 1.5 + k) * 2.5 + bend * p;
            const sy = cy - p * 32;
            putP(d, n, sx, sy, p < 0.5 ? ST[4] : ST[3]);
          }
          if (lampK === 'Sky Lanterns') {
            for (let k = 0; k < 4; k++) {
              const p = frac(t * 0.14 + k * 0.25);
              const lx = 8 + k * 11 + Math.sin(t + k) * 2, ly = 26 - p * 24;
              putP(d, n, lx, ly, ST[4]); putP(d, n, lx, ly - 1, ST[3]);
            }
          }
          // shooting star + wish burst on tap!
          for (const w of wishes) {
            const s = t - w.t0; if (s < 0 || s > 2.0) continue;
            const sx = 6 + s * 22, sy = 4 + s * 6;
            if (s < 1.0) { putP(d, n, sx, sy, ST[4]); putP(d, n, sx - 2, sy - 0.5, ST[3]); putP(d, n, sx - 4, sy - 1, ST[2]); }
            for (let k = 0; k < 8; k++) {
              const a = k * (TAU / 8) + s * 2, r = 1 + s * 5;
              putP(d, n, w.x + Math.cos(a) * r, w.y + Math.sin(a) * r - s * 4, ST[4]);
            }
          }
        };
      }

      // ================================================================
      // STANDARD FOUNTAIN SQUARE
      // ================================================================
      const rf = rareOf(g, 'Fountain Square', 'Wishing Gold', 'Street Musician');
      const E = extraOf(g, 'Fountain Square');
      const stoneK = g.home ? 'Travertine' : wpick(E, [['Travertine', 26], ['Rose Marble', 20], ['Verdigris Bronze', 18], ['Blue Granite', 18], ['Honey Limestone', 18]]);
      const trimK = g.home ? 'Classic Plaza' : wpick(E, [['Classic Plaza', 24], ['Cypress Trees', 20], ['Flower Pots', 20], ['Iron Streetlamp', 18], ['Mosaic Rim', 18]]);
      T(g, 'Light', lightK); T(g, 'Square', squareK); T(g, 'Fountain', fountK); T(g, 'Visitors', visK);
      T(g, 'Stone', stoneK); T(g, 'Piazza Trim', trimK); T(g, 'Rare Find', rf.label);
      const C = FS_LIGHT[lightK], key = C.key, amb = C.amb, night = C.night, flip = flipStd;
      const ink = mix(hx('#1c1824'), amb, 0.32);
      const dk = c => (night ? mix(c, amb, 0.52) : c);
      const fStoneHex = stoneK === 'Rose Marble' ? '#d8b4aa' : stoneK === 'Verdigris Bronze' ? '#4e8072' : stoneK === 'Blue Granite' ? '#8a98a8' : stoneK === 'Honey Limestone' ? '#dfc488' : '#cfc4ae';
      const cobbleHex = stoneK === 'Rose Marble' ? '#b89690' : stoneK === 'Blue Granite' ? '#848c98' : stoneK === 'Honey Limestone' ? '#c4aa7e' : '#b8a48a';
      const ST = lit5(dk(hx(fStoneHex)), key, amb), CB = lit5(dk(hx(cobbleHex)), key, amb), WA = lit5(C.water, key, amb);
      const Wt = night
        ? [hx('#2c6a98'), hx('#6cc2e8'), hx('#b8ecff'), hx('#f4fcff')]
        : [mix(hx('#3a7ea8'), amb, 0.15), hx('#8cc8e2'), hx('#c4e6f2'), mix(hx('#f6fdff'), key, 0.12)];
      const jetInk = mix(Wt[0], Wt[1], 0.35);

      const fx = g.home ? 24 : R.int(20, 29), cy = g.home ? 32 : R.int(31, 33);
      const rx = g.home ? 21 : R.int(18, 22), ry = g.home ? 6.5 : R.range(5.8, 7.4);
      const irx = rx - 2.6, iry = ry - 2, wallH = 3, groundY = 16 + (g.home ? 0 : R.int(-1, 2));
      const bowlY = cy - 11;
      const H = fountK === 'Tiered' ? (g.home ? 14 : R.int(13, 15)) : fountK === 'Single Jet' ? R.int(17, 20) : R.int(12, 15);
      const yF = x => cy + ry * Math.sqrt(Math.max(0, 1 - ((x + 0.5 - fx) / rx) ** 2));
      const yB = x => cy - ry * Math.sqrt(Math.max(0, 1 - ((x + 0.5 - fx) / rx) ** 2));
      const inE = (x, y, a, b) => ((x + 0.5 - fx) / a) ** 2 + ((y + 0.5 - cy) / b) ** 2 <= 1;

      // Bake static background (townhouses, cafés/stalls, softened cobbles, stone basin)
      const bg = new Uint32Array(n * n), G = { n, d: bg }, L = K.layer(n);
      const walls = FS_TOWN[squareK].map(c => dk(mix(hx(c), amb, squareK === 'Whitewashed' ? 0.14 : 0.06)));
      const shutC = dk(hx(squareK === 'Whitewashed' ? '#2c62a8' : R.pick(['#3e7a5a', '#4a7090', '#2f6e62', '#8a4a3a'])));
      const winLit = [hx('#ffb654'), hx('#ffe294')];
      for (let x = 0; x < n;) {
        let w = R.int(10, 15); if (n - x - w < 6) w = n - x;
        const wall = lit5(R.pick(walls), key, amb), top = R.int(0, 2), winY = [top + 3, top + 9];
        for (let y = 0; y < groundY; y++) for (let q = 0; q < w; q++) {
          let c = y < top ? lit5(dk(hx('#9a5a40')), key, amb)[q === 0 ? 3 : 2] : y === top ? wall[4] : q === w - 1 ? wall[1] : wall[2];
          if (y > top && y < top + 2) c = wall[3];
          bg[y * n + x + q] = c;
        }
        for (let wx = x + 2; wx + 4 < x + w; wx += 5) for (const wy of winY) {
          const lit = night || (lightK === 'Evening' && K.hash(wx, wy, seed) < 0.45);
          for (let y = wy; y < wy + 4 && y < groundY - 3; y++) {
            bg[y * n + wx] = shutC; bg[y * n + wx + 3] = shutC;
            bg[y * n + wx + 1] = lit ? winLit[y > wy ? 1 : 0] : mix(hx('#2a3448'), amb, 0.2);
            bg[y * n + wx + 2] = lit ? winLit[0] : mix(hx('#2a3448'), amb, 0.2);
          }
        }
        x += w;
      }
      for (let y = groundY - 3; y < groundY; y++) for (let x = 0; x < n; x++) bg[y * n + x] = mix(bg[y * n + x], amb, C.shade);

      // Softer, less noisy cobbles so the fountain & water pop in greyscale
      const cbSeam = mix(CB[1], CB[2], 0.62), cbHi = mix(CB[2], CB[3], 0.42);
      for (let y = groundY; y < n; y++) {
        const row = (y - groundY) >> 1, top = ((y - groundY) & 1) === 0;
        for (let x = 0; x < n; x++) {
          const seam = (x + row * 2) % 5 === 0, h = K.hash((x + row * 2) >> 2, row, seed);
          bg[y * n + x] = seam ? cbSeam : top ? (h < 0.35 ? CB[2] : cbHi) : CB[2];
        }
      }

      // Square props: Market Stall awnings & bunting OR Café Umbrellas
      const UMC = lit5(dk(hx(FS_SHADE[shadeK])), key, amb), UMW = lit5(dk(hx('#efe6d2')), key, amb);
      if (squareK === 'Market Stall') {
        for (const sx of [2, n - 17]) {
          for (let y = groundY - 7; y < groundY - 3; y++) for (let x = sx; x < sx + 14; x++) {
            bg[y * n + x] = ((x - sx) & 2) ? UMW[2] : UMC[2];
          }
          for (let x = sx; x < sx + 14; x++) { bg[(groundY - 8) * n + x] = ink; bg[(groundY - 3) * n + x] = UMC[1]; }
          for (let y = groundY - 3; y < groundY + 3; y++) { bg[y * n + sx + 1] = ink; bg[y * n + sx + 12] = ink; }
          // colorful fruit/flower crates beneath
          for (let x = sx + 3; x < sx + 11; x++) { bg[(groundY + 1) * n + x] = hx('#8c5e38'); bg[groundY * n + x] = (x & 1) ? hx('#f0a230') : hx('#e05442'); }
        }
        // overhead festive bunting string across the square
        const BC = [hx('#e85242'), hx('#f4c842'), hx('#4a94d8')];
        for (let x = 3; x < n - 3; x++) {
          const u = (x - 25) / 22, by = Math.round(4 + (1 - u * u) * 3.5);
          bg[by * n + x] = ink;
          if (x % 4 === 0) { bg[(by + 1) * n + x] = BC[(x / 4 | 0) % 3]; bg[(by + 1) * n + x + 1] = BC[(x / 4 | 0) % 3]; }
        }
      } else {
        const nU = R.int(2, 3);
        for (let k = 0; k < nU; k++) {
          const ux = Math.round((k + 0.5) * n / nU + R.range(-2.5, 2.5)), uy = groundY - R.int(6, 8), uw = R.range(5.5, 6.8);
          K.ell(G, ux + 1, groundY + 3, uw + 1, 2, (px, py) => mix(bg[py * n + px], amb, 0.35));
          for (let y = uy + 2; y < groundY + 3; y++) bg[y * n + ux] = mix(hx('#4a4448'), amb, 0.2);
          for (let x = ux - 2; x <= ux + 2; x++) if (x >= 0 && x < n) bg[(groundY + 1) * n + x] = UMW[2];
          for (let x = ux - 1; x <= ux + 1; x++) if (x >= 0 && x < n) bg[(groundY + 2) * n + x] = UMW[0];
          K.ell(L, ux, uy + 2.5, uw, 3.2, (px, py, nx, ny) => {
            if (ny > 0.15) return 0;
            const seg = Math.floor((Math.atan2(ny * 1.6, nx) + Math.PI) / (Math.PI / 6));
            const P5 = seg & 1 ? UMW : UMC, lt = litL(nx, ny);
            return lt > 0.5 ? P5[3] : lt > 0 ? P5[2] : P5[1];
          });
          K.commit(G, L, ink);
        }
      }
      // Festoon warm lights for Lantern Night!
      if (night) {
        for (let x = 2; x < n - 2; x++) {
          const u = (x - 25) / 23, ly = Math.round(5 + (1 - u * u) * 3.5);
          bg[ly * n + x] = ink;
          if (x % 6 === 0) { K.glow(G, x, ly + 1, 5, hx('#ffb848'), 3, 0.48); bg[(ly + 1) * n + x] = hx('#fff2b4'); }
        }
        K.glow(G, fx, cy - 3, 18, hx('#5cc8f0'), 5, 0.28);
      }

      // Basin shadow, rim, inner wall & front wall
      // Extra shown-only Piazza Trim behind/around fountain (baked into bg, zero frame cost!)
      if (trimK === 'Cypress Trees') {
        const cyC = lit5(dk(hx('#2f5c36')), key, amb);
        for (const tx of [4, n - 5]) {
          for (let y = groundY - 12; y <= groundY + 4; y++) {
            const u = (y - (groundY - 12)) / 16;
            const hw = Math.max(0, Math.round(Math.sin(u * Math.PI) * 2.5));
            for (let q = -hw; q <= hw; q++) if (y >= 0 && tx + q >= 0 && tx + q < n) bg[y * n + tx + q] = q < 0 ? cyC[3] : q === 0 ? cyC[2] : cyC[1];
          }
          for (let y = groundY + 4; y <= groundY + 6; y++) bg[y * n + tx] = hx('#5e3e28');
        }
      } else if (trimK === 'Iron Streetlamp') {
        const lx = 5, topY = Math.max(2, groundY - 11);
        for (let y = topY + 2; y <= groundY + 6; y++) bg[y * n + lx] = hx('#242834');
        for (let x = lx - 1; x <= lx + 1; x++) bg[(groundY + 6) * n + x] = hx('#242834');
        for (let y = topY; y <= topY + 2; y++) for (let x = lx - 1; x <= lx + 1; x++) bg[y * n + x] = (x === lx && y === topY + 1) ? hx('#fff4b8') : hx('#ffd068');
        bg[(topY - 1) * n + lx] = hx('#242834');
        K.glow(G, lx, topY + 1, 8, hx('#ffc85c'), 3, night ? 0.55 : 0.22);
      }
      K.ell(G, fx + 3, cy + ry + wallH - 0.5, rx + 1, 2.6, (px, py) => mix(bg[py * n + px], amb, C.shade + 0.1));
      const basin = new Uint8Array(n * n);
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        const inO = inE(x, y, rx, ry), front = y >= cy && y <= yF(x) + wallH && Math.abs(x + 0.5 - fx) < rx;
        if (!inO && !front) continue;
        basin[y * n + x] = 1;
        let c;
        if (inO && !inE(x, y, irx, iry)) c = y < cy ? (y < yB(x) + 1 ? ST[4] : ST[3]) : (y > yF(x) - 1 ? ST[4] : ST[3]);
        else if (inO) c = ST[1];
        else if (trimK === 'Mosaic Rim') {
          const tile = ((x >> 1) + y) % 3;
          c = tile === 0 ? dk(hx('#2f64a8')) : tile === 1 ? dk(hx('#e8b848')) : ST[3];
        } else { const e = Math.abs(x + 0.5 - fx) / rx, blk = ((x + (y & 1) * 2) % 5 === 0) || y === Math.round(yF(x) + 1); c = blk ? ST[0] : e > 0.75 ? ST[1] : e < 0.25 ? ST[3] : ST[2]; }
        bg[y * n + x] = c;
      }
      K.edge(G, basin, ink);
      if (trimK === 'Flower Pots') {
        const potC = lit5(dk(hx('#b85c3a')), key, amb);
        for (const [px0, py0] of [[3, n - 7], [n - 6, n - 7]]) {
          for (let y = py0; y <= py0 + 4; y++) for (let x = px0; x <= px0 + 3; x++) bg[y * n + x] = x === px0 ? potC[3] : x === px0 + 3 ? potC[1] : potC[2];
          for (let x = px0 - 1; x <= px0 + 4; x++) if (x >= 0 && x < n) bg[(py0 - 1) * n + x] = (x & 1) ? hx('#e84e58') : hx('#488c42');
          for (let x = px0; x <= px0 + 3; x++) bg[(py0 - 2) * n + x] = (x & 1) ? hx('#f6d24c') : hx('#e84e58');
        }
      }

      // Precompute basin water cells & front rim overlay cells once!
      const watIdx = [], watBase = [];
      for (let y = Math.floor(cy - iry); y <= Math.ceil(cy + iry); y++) for (let x = Math.floor(fx - irx); x <= Math.ceil(fx + irx); x++) {
        if (x < 0 || x >= n || y < 0 || y >= n || !inE(x, y, irx, iry)) continue;
        const v = (y + 0.5 - (cy - iry)) / (2 * iry);
        if (y < yB(x) + 2.2 && v < 0.2) continue;
        watIdx.push(y * n + x);
        watBase.push(v < 0.3 ? WA[3] : v < 0.65 ? WA[2] : WA[1]);
      }
      const watI = Int16Array.from(watIdx), watB = Uint32Array.from(watBase);
      const fgIdx = [], fgCol = [];
      for (let y = cy; y < n; y++) for (let x = 0; x < n; x++) {
        const i = y * n + x;
        if ((basin[i] && !inE(x, y, irx, iry)) || (!basin[i] && ((x > 0 && basin[i - 1]) || (x < n - 1 && basin[i + 1]) || (y < n - 1 && basin[i + n])))) {
          fgIdx.push(i); fgCol.push(bg[i]);
        }
      }
      const fgPk = { idx: Int16Array.from(fgIdx), col: Uint32Array.from(fgCol) };

      // Pedestal / sculpture by Fountain type!
      const ped = new Uint32Array(n * n), PD = { n, d: ped };
      const pedTop = fountK === 'Tiered' ? bowlY + 1 : fountK === 'Lion Wall' ? cy - 12 : cy - 3;
      if (fountK === 'Lion Wall') {
        // arched stone stele with carved gold-bronze lion spout!
        for (let y = pedTop; y <= cy + 1; y++) for (let x = fx - 5; x <= fx + 5; x++) {
          if (y === pedTop && Math.abs(x - fx) > 3) continue;
          L.d[y * n + x] = x < fx ? ST[3] : ST[2];
        }
        fillEll(L.d, n, fx, pedTop + 5, 2.5, 2.2, hx('#d8a64a'), hx('#986c28'));
        L.d[(pedTop + 5) * n + fx] = ink;
      } else if (fountK === 'Triple Plume') {
        for (const ox of [-7, 0, 7]) K.ell(L, fx + ox, cy - 2, ox === 0 ? 3.2 : 2.2, 1.4, (px, py, nx, ny) => (ny < 0 ? ST[4] : ST[3]));
      } else {
        K.lathe(L, fx, pedTop, cy + 1, v => (v > 0.8 ? 3 : v < 0.12 ? 2.6 : 1.8 + v * 0.6), [ST[1], ST[2], ST[3], ST[4]]);
        if (fountK === 'Tiered') K.ell(L, fx, bowlY, 7.6, 2.4, (px, py, nx, ny) => (ny < -0.2 ? ST[4] : ny < 0.4 ? ST[3] : ST[2]));
        else K.ell(L, fx, pedTop, 3.2, 1.4, (px, py, nx, ny) => (ny < 0 ? ST[4] : ST[3]));
      }
      K.commit(PD, L, ink);
      const pedPk = packLayer(ped);
      const jetBase = fountK === 'Tiered' ? bowlY - 1 : pedTop - 1;

      const arcs = [];
      const rr = g.home ? 1 : R.range(0.92, 1.04);
      for (const sd of [-1, 1]) {
        if (fountK === 'Tiered') {
          arcs.push({ x0: fx + sd * 7.0, y0: bowlY - 0.2, xl: fx + sd * irx * 0.80 * rr, yl: cy - 0.5, h: 2.2, ph: R.range(0, 1) });
          arcs.push({ x0: fx + sd * 2.5, y0: cy - 4, xl: fx + sd * irx * 0.45 * rr, yl: cy + 1.5, h: 2.0, ph: R.range(0, 1) });
        } else if (fountK === 'Lion Wall') {
          arcs.push({ x0: fx + sd * 1.5, y0: pedTop + 5, xl: fx + sd * irx * 0.72 * rr, yl: cy + 0.8, h: 3.4, ph: R.range(0, 1) });
          arcs.push({ x0: fx + sd * 4.5, y0: pedTop + 7, xl: fx + sd * irx * 0.44 * rr, yl: cy + 1.6, h: 2.2, ph: R.range(0, 1) });
        } else if (fountK === 'Single Jet') {
          arcs.push({ x0: fx + sd * 2, y0: pedTop - 0.5, xl: fx + sd * irx * 0.82 * rr, yl: cy - 0.5, h: 5.5, ph: R.range(0, 1) });
          arcs.push({ x0: fx + sd * 2, y0: pedTop + 0.5, xl: fx + sd * irx * 0.5 * rr, yl: cy + 1.5, h: 3.5, ph: R.range(0, 1) });
        }
      }

      // Visitors setup
      const childX = Math.min(n - 9, Math.round(fx + rx * (g.home ? 0.45 : R.range(0.32, 0.52)))), childTop = Math.round(cy + ry + wallH + 3 - 16);
      const handX = childX - 3, handY = Math.round(yF(handX) - 2.2);
      const skin = dk(hx(R.pick(['#c88a66', '#a86c4c', '#d8a07c', '#8a5a3e'])));
      const CH = { h: dk(hx(R.pick(['#3a2418', '#6a3a1e', '#c87a3a', '#2a2228']))), s: skin, e: hx('#241818'), T: dk(hx(R.pick(['#f2c838', '#e85a4a', '#4aa0e0']))), P: dk(hx(R.pick(['#3a5a9a', '#4a6a4a', '#d06a8a']))), l: mix(skin, amb, 0.15), k: dk(hx('#f2ece0')) };
      const PG = { h: dk(hx('#7a8296')), y: hx('#3a3434'), e: hx('#e88a3a'), n: dk(hx('#5aa08a')), b: dk(hx('#8e96a8')), w: dk(hx('#b4bac6')), t: dk(hx('#4a4e60')), f: dk(hx('#d8707a')) };
      const DGC = { e: dk(hx('#8c5630')), h: dk(hx('#c88a50')), k: hx('#241a18'), b: dk(hx('#b87a42')), l: dk(hx('#8c5630')), t: dk(hx('#c88a50')) };
      const CTC = { h: dk(hx('#e48838')), b: dk(hx('#d4742a')), e: hx('#1e1818'), t: dk(hx('#f4c888')) };
      const pL = Math.round(fx - rx * R.range(0.25, 0.4) - 4);
      const rimPig = { x: pL, y: Math.round(yF(pL + 4) - 6), flip: R.bool(0.5), ph: R.range(0, 5) };
      const bath = { x: Math.round(fx - irx + 1), y: Math.round(cy - 1.5) };

      const JL = K.layer(n), PLy = K.layer(n);
      const coins = [];
      let tapN = 0, flutterT = -9;

      const drawRing = (x0, y0, p, kMax) => {
        const r = 1 + p * 4.2, ka = Math.round((1 - p) * kMax);
        for (let i = 0; i < 16; i++) {
          const x = Math.round(x0 + C32[i * 2] * r * 1.55), y = Math.round(y0 + S32[i * 2] * r * 0.55);
          if (x >= 0 && x < n && y >= 0 && y < n && inE(x, y, irx, iry)) d[y * n + x] = blend(d[y * n + x], WA[4], ka);
        }
      };

      return (t) => {
        for (const tp of g.input.taps()) {
          const tx = flip ? (1 - tp.x) * n : tp.x * n, ty = tp.y * n;
          tapN++;
          if (Math.hypot(tx - (rimPig.x + 4), ty - (rimPig.y + 3)) < 7 || Math.hypot(tx - (bath.x + 4), ty - bath.y) < 6) {
            flutterT = t;
          }
          coins.push({ t0: t, sx: tx, sy: ty, ex: cl(tx, fx - irx + 3, fx + irx - 3), ey: cl(ty, cy - iry + 1.5, cy + iry - 1.5), id: tapN });
          if (coins.length > 6) coins.shift();
        }
        const dragging = g.input.down && g.input.inside;
        const mx = dragging ? (flip ? (1 - g.input.x) * n : g.input.x * n) : fx;
        const bend = dragging ? cl((mx - fx) * 0.26, -6, 6) : 0;

        let lift = 1;
        for (const cn of coins) if (t >= cn.t0) {
          const dt = t - cn.t0;
          lift += 0.65 * Math.exp(-dt / 2.2) * Math.min(1, dt * 4);
        }

        d.set(bg);

        // Basin water (precomputed cells!)
        const t15 = Math.floor(t * 1.5);
        for (let i = 0; i < watI.length; i++) {
          const idx = watI[i];
          d[idx] = ((idx + t15 * 7) % 37 === 0) ? WA[4] : watB[i];
        }
        // Koi swimming in basin for Koi & Cat variant
        if (visK === 'Koi & Cat') {
          for (let k = 0; k < 2; k++) {
            const a = t * (0.9 + k * 0.3) + k * 3.1;
            const kx = fx + Math.cos(a) * (irx * 0.55), ky = cy + Math.sin(a) * (iry * 0.55);
            const dx = -Math.sin(a) > 0 ? 1 : -1;
            putP(d, n, kx, ky, hx('#f47c2a')); putP(d, n, kx - dx, ky, hx('#ffe6c8')); putP(d, n, kx - dx * 2, ky, hx('#e04824'));
          }
        }
        // Paper boats sailing in basin for Paper Boats variant
        if (visK === 'Paper Boats') {
          for (let k = 0; k < 2; k++) {
            const a = t * (0.65 - k * 0.2) + k * 3.14;
            const bx = Math.round(fx + Math.cos(a) * (irx * 0.55)) - 3, by = Math.round(cy + Math.sin(a) * (iry * 0.45)) - 2;
            K.blit(g, ORI_BOAT, bx, by, { p: k ? hx('#f6e8b8') : hx('#f6f8fa'), s: k ? hx('#e08a5a') : hx('#6ca8d4') });
          }
        }

        // Pedestal
        stampPack(d, pedPk);

        // Water jets & arcs drawn into JL, committed with fast commitBox!
        const splash = [];
        let jMinY = cy, jMaxY = cy + 3, jMinX = fx - 4, jMaxX = fx + 4;
        const plotJ = (x, y, c) => {
          x = Math.round(x); y = Math.round(y);
          if (x < 1 || x >= n - 1 || y < 1 || y >= n - 1) return;
          JL.d[y * n + x] = c;
          if (x < jMinX) jMinX = x; if (x > jMaxX) jMaxX = x;
          if (y < jMinY) jMinY = y; if (y > jMaxY) jMaxY = y;
        };

        if (fountK === 'Triple Plume') {
          for (let k = 0; k < 3; k++) {
            const ox = (k - 1) * 7, hP = (k === 1 ? H : H * 0.68) * (0.85 + 0.18 * Math.sin(t * 2.4 + k * 2)) * lift;
            const top = Math.max(2, Math.floor(cy - 3 - hP));
            for (let y = top; y <= cy - 3; y++) {
              const u = (cy - 3 - y) / Math.max(1, hP), bx = fx + ox + bend * u * u;
              const col = frac((y - top) / 3 + t * 3 + k) < 0.35 ? Wt[2] : Wt[3];
              plotJ(bx, y, col); if (k === 1) plotJ(bx - 1, y, col);
            }
            const cxTop = fx + ox + bend;
            plotJ(cxTop, top, Wt[3]);
            plotJ(cxTop - 1, top + 1, Wt[2]); plotJ(cxTop + 1, top + 1, Wt[2]);
            const dp = frac(t * 1.1 + k * 0.33);
            plotJ(cxTop - 1 - dp * 2, top + 1 + dp * dp * 5, Wt[3]);
            plotJ(cxTop + 1 + dp * 2, top + 1 + dp * dp * 5, Wt[3]);
            splash.push([fx + ox + bend * 0.4, cy - 1]);
          }
        } else {
          // Central tall jet
          const top = Math.max(2, jetBase - H * lift);
          for (let y = Math.floor(top); y <= jetBase; y++) {
            const u = (jetBase - y) / Math.max(1, jetBase - top), bx = fx + bend * u * u;
            for (let q = -1; q <= 0; q++) {
              const b = frac((y - top) / 3 + t * 3 + q * 0.5);
              plotJ(bx + q, y, b < 0.35 ? Wt[2] : Wt[3]);
            }
          }
          // Crisp feathery crown & falling water droplets
          plotJ(fx + bend - 1, top, Wt[3]); plotJ(fx + bend, top, Wt[3]); plotJ(fx + bend + 1, top + 1, Wt[2]); plotJ(fx + bend - 2, top + 1, Wt[2]);
          for (let k = 0; k < 5; k++) {
            const p = frac(t * 0.85 + k / 5), sd = k & 1 ? 1 : -1, spr = 1.6 + (k >> 1) * 1.1;
            const dx = fx + bend + sd * (1 + spr * p * 1.6), dy = top + (-2 * p + 9 * p * p) * (H * lift / 12) + 1;
            if (dy < jetBase) plotJ(dx, dy, k & 1 ? Wt[2] : Wt[3]);
          }
          // Spill over upper bowl lip for Tiered
          if (fountK === 'Tiered') {
            for (let y = bowlY + 1; y <= bowlY + 4; y++) for (const sd of [-1, 1]) {
              plotJ(fx + sd * 6.5, y, frac((y - t * 6) / 3) < 0.4 ? Wt[1] : Wt[2]);
            }
          }
          // Sweeping side arcs
          for (const a of arcs) {
            const sp = 0.85 + 0.15 * lift;
            const xl = a.x0 + (a.xl - a.x0) * sp + bend * 0.45, yl = a.y0 + (a.yl - a.y0) * sp, hh = a.h * lift;
            const steps = 16;
            for (let s = 0; s <= steps; s++) {
              const u = s / steps, x = a.x0 + (xl - a.x0) * u, y = a.y0 + (yl - a.y0) * u - 4 * hh * u * (1 - u);
              plotJ(x, y, frac(u * 4 - t * 2.4 + a.ph) < 0.3 ? Wt[2] : Wt[3]);
            }
            splash.push([xl, yl]);
          }
        }
        commitBox(g, JL, jetInk, jMinX - 1, jMinY - 1, jMaxX + 1, jMaxY + 1);

        // Splashes & rings where jets land
        for (let k = 0; k < splash.length; k++) {
          const [sx, sy] = splash[k];
          drawRing(sx, sy + 0.5, frac(t * 0.8 + k * 0.37), 195);
          const p = frac(t * 2.2 + k * 0.31);
          fillEll(d, n, sx, sy - p * 1.2, 1.3 + p * 0.8, 1.0, Wt[3], Wt[2]);
        }

        // Tossed lucky coins flying in & bursting with golden sparkles!
        for (const cn of coins) {
          const s = t - cn.t0; if (s < 0 || s > 2.2) continue;
          if (s < 0.45) {
            const u = s / 0.45;
            const cx0 = cn.sx + (cn.ex - cn.sx) * u, cy0 = cn.sy + (cn.ey - cn.sy) * u - 4 * u * (1 - u) * 9;
            putP(d, n, cx0, cy0, hx('#ffe268')); putP(d, n, cx0 + 1, cy0, hx('#f0a830'));
          } else {
            const age = s - 0.45;
            drawRing(cn.ex, cn.ey, cl(age / 1.5, 0, 1), 240);
            if (age < 0.7) for (let k = 0; k < 5; k++) {
              const a = k * 1.25 + age * 4, r = 1 + age * 5;
              putP(d, n, cn.ex + Math.cos(a) * r, cn.ey - age * 6 + Math.sin(a) * r * 0.5, k & 1 ? hx('#ffe878') : Wt[3]);
            }
          }
        }

        // Bathing pigeon in water (flutters high when tapped!)
        if (visK !== 'Koi & Cat' && visK !== 'Paper Boats') {
          const startled = t - flutterT < 0.7;
          const ph = frac(t / 2.4), flap = startled ? (Math.floor(t * 14) & 1) : (ph < 0.45 && (Math.floor(t * 8) & 1));
          const by = bath.y - 3 - (startled ? Math.round(Math.sin(frac((t - flutterT) / 0.7) * Math.PI) * 5) : 0);
          K.blit(PLy, flap ? PIGEON_UP : PIGEON_DN, bath.x, by, PG);
          commitBox(g, PLy, ink, bath.x - 1, by - 1, bath.x + 10, by + 5);
          drawRing(bath.x + 4, bath.y + 1, frac(t * 0.7), 175);
        }

        // Hand-trail ripple for Child & Pigeons
        if (visK === 'Child & Pigeons') drawRing(handX + 0.5, handY + 1, frac(t * 0.5), 210);

        // Front stone rim & wall over basin water
        stampPack(d, fgPk);

        // Rim pigeon (hops on tap!)
        if (visK !== 'Koi & Cat') {
          const startled = t - flutterT < 0.7;
          const peck = !startled && frac(t / 3.2 + rimPig.ph) < 0.18 ? 1 : 0;
          const py = rimPig.y + peck - (startled ? Math.round(Math.sin(frac((t - flutterT) / 0.7) * Math.PI) * 6) : 0);
          K.blit(PLy, PIGEON, rimPig.x, py, PG, rimPig.flip);
          commitBox(g, PLy, ink, rimPig.x - 1, py - 1, rimPig.x + 10, py + 7);
        }

        // Foreground visitor (Child, Dog, or Cat perched on rim)
        if (visK === 'Child & Pigeons') {
          const dip = frac(t / 3) < 0.5 ? 1 : 0, sx = childX + 1, sy = childTop + 8, hyp = handY + dip;
          X.line(g, sx, sy, handX + 1, hyp, (x, y) => {
            if (x >= 0 && x < n && y >= 0 && y < n) {
              d[y * n + x] = y < sy + 2 ? CH.T : CH.s;
              if (y + 1 < n && x + 1 < n) d[y * n + x + 1] = y < sy + 2 ? CH.T : CH.s;
            }
          });
          if (!dip) { putP(d, n, handX, hyp, CH.s); putP(d, n, handX + 1, hyp, CH.s); }
          K.blit(g, CHILD, childX, childTop, CH);
        } else if (visK === 'Dog & Pigeons') {
          const hop = (t - flutterT < 0.6 || frac(t / 2.2) < 0.16) ? -2 : 0;
          const dx0 = childX - 1, dy0 = childTop + 8 + hop;
          K.blit(PLy, DOG, dx0, dy0, DGC, false);
          commitBox(g, PLy, ink, dx0 - 1, dy0 - 1, dx0 + 9, dy0 + 8);
        } else if (visK === 'Koi & Cat') {
          const cx0 = childX - 2, cy0 = Math.round(yF(childX) - 5);
          K.blit(PLy, CAT, cx0, cy0, CTC, false);
          commitBox(g, PLy, ink, cx0 - 1, cy0 - 1, cx0 + 7, cy0 + 6);
        }

        // Rare Find bespoke additions (standard Fountain Square only, zero allocs)
        if (rf.tier === 1) {
          // Rare · Wishing Gold: glittering sunken gold coins across the basin & golden sun-motes dancing in the spray!
          const gHi = hx('#fff4a8'), gMid = hx('#f4bc34');
          for (let k = 0; k < 10; k++) {
            const ang = k * 0.628 + 0.2, rr = 0.28 + (k % 3) * 0.24;
            const gx = Math.round(fx + Math.cos(ang) * irx * rr), gy = Math.round(cy + Math.sin(ang) * iry * rr);
            if (gx >= 0 && gx < n && gy >= 0 && gy < n && inE(gx, gy, irx - 1, iry - 0.6)) {
              const tw = Math.sin(t * 5.2 + k * 1.7) > 0.15;
              d[gy * n + gx] = tw ? gHi : gMid;
              if (tw && gx + 1 < n) d[gy * n + gx + 1] = gMid;
            }
          }
          for (let k = 0; k < 4; k++) {
            const p = frac(t * 0.45 + k * 0.25);
            putP(d, n, fx + Math.sin(t * 3 + k * 2) * 5, jetBase - p * 12, (k & 1) ? gHi : gMid);
          }
        } else if (rf.tier === 2) {
          // Secret · Street Musician: tiny beret-wearing accordion busker on the left piazza cobbles with floating music notes!
          const bx = 4, by = Math.min(cy - 6, groundY + 4);
          const beret = hx('#d83834'), shirtA = hx('#f2ece0'), shirtB = hx('#2c4a82'), acc = hx('#e8b038'), pants = hx('#363848');
          // Beret + head
          putP(d, n, bx, by - 7, beret); putP(d, n, bx + 1, by - 7, beret); putP(d, n, bx + 2, by - 7, beret);
          putP(d, n, bx, by - 6, hx('#e6b48c')); putP(d, n, bx + 1, by - 6, hx('#e6b48c'));
          // Striped torso + legs
          putP(d, n, bx, by - 5, shirtA); putP(d, n, bx + 1, by - 5, shirtB);
          putP(d, n, bx, by - 4, shirtB); putP(d, n, bx + 1, by - 4, shirtA);
          putP(d, n, bx, by - 3, pants); putP(d, n, bx + 1, by - 3, pants);
          putP(d, n, bx, by - 2, pants); putP(d, n, bx + 1, by - 2, pants);
          // Pumping accordion
          const pump = Math.sin(t * 5.5) > 0 ? 1 : 0;
          putP(d, n, bx + 2, by - 5, acc); putP(d, n, bx + 2, by - 4, acc);
          putP(d, n, bx + 3, by - 5, hx('#f4f0e4')); putP(d, n, bx + 3 + pump, by - 4, acc);
          // Floating animated musical notes
          for (let k = 0; k < 2; k++) {
            const p = frac(t * 0.45 + k * 0.5);
            const nx = bx + 3 + Math.round(Math.sin(p * 5 + k) * 1.5), ny = Math.round(by - 8 - p * 8);
            const nc = k ? hx('#ffe878') : hx('#8cf0ff');
            putP(d, n, nx, ny, nc); putP(d, n, nx + 1, ny - 1, nc);
          }
        }

        if (flip) flipRows(g);
      };
    },
  });
})();

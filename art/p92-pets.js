// Daily issue: from collections-replacements/lab/public/js/p92-pets.js (server/tools/import-daily-issue.mjs), its counted pieces only
// Set 4 · Pets: the animals that live with us, drawn big in chunky cells: a basket of puppies, a hamster in its
// wheel, two budgies in a domed cage by the window. Uses the U.K4 kit from p31-cartography.
(function () {
  'use strict';
  const Math = window.Math;
  const P = window.Proto, U = P.U, X = U.X, K = U.K4;
  const add = def => P.addPixel(Object.assign({ set: 4, fam: 'Pets' }, def));
  const T = (g, k, v) => (g.trait ? g.trait(k, v) : v);
  const { mixPk: mix, put, rect } = X;
  const hx = K.hx, TAU = Math.PI * 2, WHITE = 0xffffffff;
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
  const pickH = (R, g, home, opts) => { const v = wpick(R, opts); return g.home ? home : v; };

  const ease = u => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));
  const fr = v => v - Math.floor(v);
  const canvas = n => ({ n, d: new Uint32Array(n * n) });

  // Commit layer L onto F with a seam of `ink` drawn only where F already has something (inner lines, no halo)
  function seam(F, L, ink) {
    const { n, d } = F, s = L.d;
    for (let y = 0; y < n; y++) {
      const r = y * n;
      for (let x = 0; x < n; x++) {
        const i = r + x;
        if (s[i] || !d[i]) continue;
        if ((x > 0 && s[i - 1]) || (x < n - 1 && s[i + 1]) || (y > 0 && s[i - n]) || (y < n - 1 && s[i + n])) d[i] = ink;
      }
    }
    for (let i = 0; i < n * n; i++) if (s[i]) { d[i] = s[i]; s[i] = 0; }
  }

  // Fast bounded commit: blit non-zero pixels of L inside [x0..x1, y0..y1] onto g with 1-cell ink outline, and clear L
  function commitBox(g, L, x0, y0, x1, y1, ink) {
    const { n, d } = g, s = L.d;
    x0 = Math.max(0, x0 | 0); y0 = Math.max(0, y0 | 0);
    x1 = Math.min(n - 1, x1 | 0); y1 = Math.min(n - 1, y1 | 0);
    for (let y = y0; y <= y1; y++) {
      const r = y * n;
      for (let x = x0; x <= x1; x++) {
        const i = r + x, v = s[i];
        if (v) { d[i] = v; continue; }
        if (!ink) continue;
        if ((x > 0 && s[i - 1]) || (x < n - 1 && s[i + 1]) || (y > 0 && s[i - n]) || (y < n - 1 && s[i + n])) d[i] = ink;
      }
    }
    for (let y = y0; y <= y1; y++) { const r = y * n; for (let x = x0; x <= x1; x++) s[r + x] = 0; }
  }

  // Pack a sparse overlay array into compact [idx, col] pairs for ultra-fast per-frame blitting
  function packOverlay(arr) {
    let cnt = 0;
    for (let i = 0; i < arr.length; i++) if (arr[i]) cnt++;
    const idx = new Uint16Array(cnt), col = new Uint32Array(cnt);
    for (let i = 0, k = 0; i < arr.length; i++) if (arr[i]) { idx[k] = i; col[k++] = arr[i]; }
    return { idx, col, len: cnt };
  }
  function blitOverlay(d, ov) { const { idx, col, len } = ov; for (let i = 0; i < len; i++) d[idx[i]] = col[i]; }

  // Fast ellipse rasteriser (inlines bounds, avoids per-pixel put() overhead)
  function ell(L, cx, cy, rx, ry, col) {
    const { n, d } = L, fn = typeof col === 'function';
    const x0 = Math.max(0, Math.floor(cx - rx)), x1 = Math.min(n - 1, Math.ceil(cx + rx));
    const y0 = Math.max(0, Math.floor(cy - ry)), y1 = Math.min(n - 1, Math.ceil(cy + ry));
    const irx = 1 / rx, iry = 1 / ry;
    for (let y = y0; y <= y1; y++) {
      const ny = (y + 0.5 - cy) * iry, ny2 = ny * ny;
      if (ny2 > 1) continue;
      const r = y * n;
      for (let x = x0; x <= x1; x++) {
        const nx = (x + 0.5 - cx) * irx;
        if (nx * nx + ny2 > 1) continue;
        const c = fn ? col(x, y, nx, ny) : col;
        if (c) d[r + x] = c;
      }
    }
  }

  // Precompute polar pixel table for a circular wheel/gear so frames do zero Math.hypot / Math.atan2!
  function wheelTable(n, cx, cy, rMax) {
    const idxs = [], rs = [], as = [], lits = [];
    const y0 = Math.max(0, Math.floor(cy - rMax - 1)), y1 = Math.min(n - 1, Math.ceil(cy + rMax + 1));
    const x0 = Math.max(0, Math.floor(cx - rMax - 1)), x1 = Math.min(n - 1, Math.ceil(cx + rMax + 1));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const dx = x + 0.5 - cx, dy = y + 0.5 - cy, r = Math.hypot(dx, dy);
      if (r > rMax) continue;
      idxs.push(y * n + x); rs.push(r); as.push(Math.atan2(dy, dx)); lits.push((dx * 0.6 - dy * 0.6) / rMax);
    }
    return { len: idxs.length, idx: new Uint16Array(idxs), r: new Float32Array(rs), a: new Float32Array(as), lit: new Float32Array(lits) };
  }

  // Paste scratch canvas F onto g with its top-left at (x0, y0), mirrored if flip, with a 1-cell ink outline round it
  function paste(g, F, x0, y0, flip, ink) {
    const { n, d } = g, m = F.n, s = F.d;
    x0 = Math.round(x0); y0 = Math.round(y0);
    for (let y = -1; y <= m; y++) {
      const gy = y0 + y;
      if (gy < 0 || gy >= n) continue;
      const gr = gy * n, inY = y >= 0 && y < m, sr = y * m;
      for (let x = -1; x <= m; x++) {
        const gx = x0 + (flip ? m - 1 - x : x);
        if (gx < 0 || gx >= n) continue;
        const inX = x >= 0 && x < m, v = inX && inY ? s[sr + x] : 0;
        if (v) { d[gr + gx] = v; continue; }
        if (!ink) continue;
        if ((inY && x > 0 && x <= m && s[sr + x - 1]) ||
            (inY && x >= -1 && x < m - 1 && s[sr + x + 1]) ||
            (inX && y > 0 && y <= m && s[sr - m + x]) ||
            (inX && y >= -1 && y < m - 1 && s[sr + m + x])) d[gr + gx] = ink;
      }
    }
  }

  // Quadratic curve as a fat stroke of discs, coloured fn(u along, ny across -1..1, nx)
  function tube(L, p0, p1, p2, rad, c, steps = 14) {
    for (let k = 0; k <= steps; k++) {
      const u = k / steps, a = (1 - u) * (1 - u), b = 2 * u * (1 - u), e = u * u;
      const x = a * p0[0] + b * p1[0] + e * p2[0], y = a * p0[1] + b * p1[1] + e * p2[1], r = rad(u);
      if (r < 0.5) continue;
      for (let yy = Math.floor(y - r); yy <= Math.ceil(y + r); yy++) for (let xx = Math.floor(x - r); xx <= Math.ceil(x + r); xx++) {
        const dx = xx + 0.5 - x, dy = yy + 0.5 - y;
        if (dx * dx + dy * dy > r * r) continue;
        put(L, xx, yy, c(u, dy / r, dx / r));
      }
    }
  }

  // Mirror a finished frame left-right in place
  function mirror(g) {
    const { n, d } = g;
    for (let y = 0; y < n; y++) {
      const r = y * n;
      for (let x = 0; x < n >> 1; x++) {
        const a = d[r + x]; d[r + x] = d[r + n - 1 - x]; d[r + n - 1 - x] = a;
      }
    }
  }

  // Hard cel tone on a sphere normal from 5-step ramp T5 [deep, shadow, base, lit, highlight]
  const tone5 = (nx, ny, lx, T5) => {
    const s = 1 - nx * nx - ny * ny, nz = s > 0 ? Math.sqrt(s) : 0;
    const l = nx * lx + ny * -0.55 + nz * 0.55;
    return l > 0.8 ? T5[4] : l > 0.42 ? T5[3] : l > 0.0 ? T5[2] : T5[1];
  };

  // Draw tiny crisp heart at (cx, cy)
  function drawHeart(g, cx, cy, col, hi, ink) {
    cx = Math.round(cx); cy = Math.round(cy);
    if (ink) {
      put(g, cx - 2, cy - 1, ink); put(g, cx + 2, cy - 1, ink);
      put(g, cx - 1, cy - 2, ink); put(g, cx + 1, cy - 2, ink);
      put(g, cx, cy - 1, ink); put(g, cx - 1, cy + 1, ink); put(g, cx + 1, cy + 1, ink); put(g, cx, cy + 2, ink);
    }
    put(g, cx - 1, cy - 1, hi || col); put(g, cx + 1, cy - 1, col);
    put(g, cx - 1, cy, col); put(g, cx, cy, col); put(g, cx + 1, cy, col);
    put(g, cx, cy + 1, col);
  }

  // Draw crisp 4-point sparkle
  function drawSpark(g, x, y, c, hi, sz = 1) {
    x = Math.round(x); y = Math.round(y);
    put(g, x, y, hi || c);
    if (sz >= 1) { put(g, x - 1, y, c); put(g, x + 1, y, c); put(g, x, y - 1, c); put(g, x, y + 1, c); }
    if (sz >= 2) { put(g, x - 2, y, c); put(g, x + 2, y, c); put(g, x, y - 2, c); put(g, x, y + 2, c); }
  }

  // Draw tiny crisp music note
  function drawNote(g, x, y, c, ink) {
    x = Math.round(x); y = Math.round(y);
    if (ink) { put(g, x - 1, y, ink); put(g, x + 2, y - 3, ink); }
    put(g, x, y, c); put(g, x + 1, y, c); put(g, x + 1, y - 1, c);
    put(g, x + 1, y - 2, c); put(g, x + 1, y - 3, c); put(g, x + 2, y - 2, c);
  }

  // ================================================================================
  // 1. PUPPY BASKET
  // ================================================================================
  const PUPS = {
    Golden:    { fur: ramp('#5a2e1a #96562a #c88a40 #e6b25e #f8d890'), muz: ramp('#b88a5a #e0bc86 #f4dcae'), ear: 1 },
    Cream:     { fur: ramp('#6e5446 #a68a72 #ceb294 #e6d2b4 #fbeedc'), muz: ramp('#b49a80 #dcc8ac #f2e6d0'), ear: 1 },
    Chocolate: { fur: ramp('#24120e #44241a #6c3e28 #8e5a38 #b47e54'), muz: ramp('#7a4e34 #a87250 #c89670'), ear: 0 },
    Black:     { fur: ramp('#14101a #241e2c #383040 #524858 #766a78'), muz: ramp('#7a4622 #ae7038 #d49a58'), ear: 0, brows: true },
    Spotty:    { fur: ramp('#7e7480 #b0a6a8 #d6ccc6 #ece4dc #fbf6ee'), muz: ramp('#b0a6a8 #d6ccc6 #ece4dc'), ear: -1, patch: ramp('#2a1e20 #46322c #64483a') },
    Corgi:     { fur: ramp('#6e3214 #aa5422 #dc8238 #f2ac58 #ffda8c'), muz: ramp('#c2b6b0 #ece6de #fffcf6'), ear: 1, pointy: true, blaze: true },
    Husky:     { fur: ramp('#242a3a #3e485c #626e84 #8e9cb2 #c4d0e0'), muz: ramp('#b4bac6 #e2e6ee #f8fafe'), ear: 0, pointy: true, mask: true, blueEye: hx('#78c8f4') },
  };

  const SETTINGS = {
    'Sunny Window': {
      wall: ramp('#4a2c36 #6c4446 #8e6052 #b28466 #dcb084'),
      floor: ramp('#2a1618 #462620 #683c2c #8c5638 #b4784c'),
      rug: ramp('#3c2030 #5e3044 #8a4656 #b0626a'),
      sun: hx('#ffd894'), tint: [hx('#3a2034'), 0.06], rim: hx('#ffe2a4'), ink: hx('#1c0e14'), mode: 'sunny',
    },
    'Fireside': {
      wall: ramp('#141222 #221c32 #342842 #4a3852 #664c62'),
      floor: ramp('#180e14 #2c181a #482822 #6c3e2c #925838'),
      rug: ramp('#341620 #5a222a #863434 #b44e42'),
      sun: hx('#ff9c42'), tint: [hx('#1a1026'), 0.14], rim: hx('#ffba66'), ink: hx('#100a14'), mode: 'fire',
    },
    'Garden Porch': {
      wall: ramp('#385674 #52789a #7aa0be #a6c4d8 #d4e4ee'),
      floor: ramp('#322a2a #50443e #726458 #988676 #bea892'),
      rug: ramp('#24443a #386452 #52886c #78ae8a'),
      sun: hx('#fff2cc'), tint: [hx('#324a66'), 0.08], rim: hx('#fff6dc'), ink: hx('#141a24'), mode: 'porch',
    },
    'Rainy Nook': {
      wall: ramp('#101a2a #1a283c #263a52 #365068 #4c6a80'),
      floor: ramp('#120e16 #221a22 #382a2c #543e38 #725446'),
      rug: ramp('#221830 #36264a #503a6a #6e5288'),
      sun: hx('#ffb662'), tint: [hx('#142040'), 0.16], rim: hx('#ffc678'), ink: hx('#0a0e18'), mode: 'rain',
    },
  };

  const BASKETS = {
    Wicker: { r: ramp('#341c12 #643a1c #94602e #c48c46 #eabe6c'), style: 'weave', handle: true },
    Willow: { r: ramp('#463622 #7a643c #ac965e #d4bc84 #f0dcaa'), style: 'weave', bow: hx('#d85060') },
    Rattan: { r: ramp('#22120c #422418 #6a3e24 #8e5a34 #b27c4a'), style: 'weave', handle: true },
    Crate:  { r: ramp('#3a3e38 #5a6258 #828e80 #aebaa8 #dce4d4'), style: 'crate', stamp: hx('#b8524a') },
  };
  const BLANKETS = {
    Tartan:  ramp('#7a2028 #a83a34 #284032 #d8b060'),
    Gingham: ramp('#2c4a7a #4a72a8 #dce4ec #a8bcd8'),
    Quilt:   ramp('#8c3844 #d48a40 #386a66 #e8d8b0'),
    Sherpa:  ramp('#988c80 #c4b8aa #ece4d8 #fbf8f0'),
  };
  const SLIPPERS = [
    ramp('#8a3a5a #c4607e #ee94a8 #ffc8d0'),
    ramp('#2a4878 #3e6ab0 #6e9ad6 #b4d0f0'),
    ramp('#6a1c20 #a8322e #d85a44 #f49a78'),
  ];

  add({
    name: 'Puppy Basket', countTraits: ["Setting","Litter","Toy","Rare Find"], seed: 0, sizes: [50], fps: 12,
    interactive: 'Tap to toss a treat (pups leap to catch it & hearts pop); hold & drag to dangle a squeaky toy and pet their heads.',
    recipe: 'A basket or wooden crate full of puppies across sunlit rooms, fireside hearths, garden porches, and rainy nooks: chewing slippers, bones, or rope knots, yawning asleep, or bouncing with wagging tails. Tap to toss a biscuit treat or pop a pup up; hold and drag to dangle a squeaky toy or pet them.',
    make(R, U, g) {
      const { n, d } = g;
      const leg = legOf(g, 'Puppy Basket', ['Hex-Pod Pups', 'Cloud Litter', 'Pulse-Grid Pack']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');

      // Standard rolls always consumed identically regardless of leg (never shift R!)
      const seed = R.int(1, 9999);
      const setK = pickH(R, g, 'Sunny Window', [['Sunny Window', 38], ['Fireside', 24], ['Garden Porch', 22], ['Rainy Nook', 16]]);
      const basketK = pickH(R, g, 'Wicker', [['Wicker', 36], ['Willow', 26], ['Rattan', 20], ['Crate', 18]]);
      const blanketK = pickH(R, g, 'Tartan', [['Tartan', 34], ['Gingham', 28], ['Quilt', 22], ['Sherpa', 16]]);
      const toyK = pickH(R, g, 'Slipper', [['Slipper', 38], ['Rope Knot', 26], ['Rubber Bone', 22], ['Red Ball', 14]]);
      const count = g.home ? 3 : (R.bool(0.42) ? 4 : 3);
      const litterK = pickH(R, g, 'Mixed', [['Mixed', 40], ['Golden', 18], ['Dalmatian', 16], ['Corgi Trio', 14], ['Husky Pack', 12]]);
      const flip = g.home ? false : R.bool(0.45);
      const slipPick = g.home ? SLIPPERS[0] : R.pick(SLIPPERS);
      const picRoll = R.bool(0.65);
      const picX = R.int(30, 38), picY = R.int(3, 7), picW = R.int(8, 11), picH = R.int(7, 9);
      const picHue = R.pick([ramp('#3e6a5a #6a9a7a #b8cc94'), ramp('#4a5c8e #7a8cbe #e0c08a'), ramp('#8a4a4a #c07a5a #f0c68a')]);
      const foldOff = R.range(-14, 14);
      const sunX0 = R.range(0, 7);

      const KEYS = ['Golden', 'Cream', 'Chocolate', 'Black', 'Spotty', 'Corgi', 'Husky'];
      let coats;
      if (g.home) coats = ['Golden', 'Spotty', 'Chocolate'];
      else if (litterK === 'Mixed') coats = R.shuffle(['Golden', 'Spotty', 'Chocolate', 'Cream', 'Black', 'Corgi']).slice(0, count);
      else if (litterK === 'Golden') coats = ['Golden', 'Cream', 'Golden', 'Corgi'].slice(0, count);
      else if (litterK === 'Dalmatian') coats = ['Spotty', 'Black', 'Spotty', 'Cream'].slice(0, count);
      else if (litterK === 'Corgi Trio') coats = ['Corgi', 'Cream', 'Corgi', 'Golden'].slice(0, count);
      else coats = ['Husky', 'Spotty', 'Husky', 'Black'].slice(0, count);
      const roles = count === 4 ? ['bounce', 'chew', 'sleep', 'wag'] : ['chew', 'bounce', 'sleep'];
      if (!g.home) R.shuffle(roles);

      const rimY = 36, rx = 23, ry = 4.5, cx = 25, spacing = count === 4 ? 11 : 14.5;
      const basePups = coats.map((k, i) => {
        const back = count === 4 && (i & 1) === 1;
        return {
          k, role: roles[i],
          x: Math.round(cx + (i - (count - 1) / 2) * spacing + (g.home ? 0 : R.range(-1, 1))),
          y: rimY - 9 - (back ? 3 : 0), back,
          earLen: R.range(3.2, 4.3), hw: g.home ? 7 : R.range(6.6, 7.4),
          eyePatch: R.sign(), ph: R.range(0, 20),
          tailSide: i < (count - 1) / 2 ? -1 : 1, wagSp: R.range(11, 16), tilt: R.range(0, 10),
        };
      });

      // Helper to build a puppy sprite canvas (reused in standard & legendaries!)
      const PC = 26, F = canvas(PC), LH = canvas(PC), LE = canvas(PC), SC = canvas(n);

      // ========================================================================
      // LEGENDARY EDITIONS FOR PUPPY BASKET
      // ========================================================================
      if (leg) {
        const LR = leg.R;
        const lSeed = LR.int(1, 9999);
        const lCount = LR.bool(0.35) ? 4 : 3;
        const lSpace = lCount === 4 ? 11 : 14.2;
        const lRoles = lCount === 4 ? ['bounce', 'wag', 'sleep', 'bounce'] : ['wag', 'bounce', 'sleep'];
        const lPups = [];
        for (let i = 0; i < lCount; i++) {
          const back = lCount === 4 && (i & 1) === 1;
          lPups.push({
            i, role: lRoles[i],
            x: Math.round(cx + (i - (lCount - 1) / 2) * lSpace),
            y: rimY - 9 - (back ? 3 : 0), back,
            earLen: LR.range(3.3, 4.3), hw: LR.range(6.7, 7.4),
            pointy: LR.bool(0.3), eyePatch: LR.sign(), ph: LR.range(0, 20),
            tailSide: i < (lCount - 1) / 2 ? -1 : 1, wagSp: LR.range(10, 15), tilt: LR.range(0, 10),
          });
        }

        // ---------------- LEG 0: HEX-POD PUPS (Futuristic · Nano-Hex Lattice) ----------------
        if (leg.id === 0) {
          const coreK = wpick(LR, [['Ion Cyan', 4], ['Solar Amber', 3], ['Plasma Magenta', 3]]);
          const podK = wpick(LR, [['Hex Cradle', 4], ['Hover Pod', 3], ['Prism Bay', 3]]);
          const armorK = wpick(LR, [['Carbon Hex', 4], ['Chrome Alloy', 3], ['Holo-Shell', 3]]);
          T(g, 'Core', coreK); T(g, 'Pod', podK); T(g, 'Armor', armorK); T(g, 'Pups', lCount === 4 ? 'Four' : 'Three');

          const PAL = {
            'Ion Cyan': {
              env: ramp('#060b18 #0d162c #162442 #22385c'),
              core: ramp('#0e5478 #22a8d8 #74e8ff #e4fdff'),
              hull: ramp('#182438 #2e405e #546e92 #96b4d4 #e8f4ff'),
              acc: hx('#ffae42'),
              ink: hx('#060c1a'),
            },
            'Solar Amber': {
              env: ramp('#100a18 #1d1428 #2e203a #44304e'),
              core: ramp('#8c3810 #e2781e #ffc44a #fff6be'),
              hull: ramp('#241c2c #403448 #6c5a70 #a896aa #eee4ec'),
              acc: hx('#58dcff'),
              ink: hx('#100a16'),
            },
            'Plasma Magenta': {
              env: ramp('#0c071a #181030 #281b4a #3e2a6a'),
              core: ramp('#821658 #d83692 #ff82cc #ffe4f6'),
              hull: ramp('#1e1834 #382e58 #64548a #a494c8 #ece4ff'),
              acc: hx('#54f0ff'),
              ink: hx('#0c0718'),
            },
          }[coreK];
          const ink = PAL.ink, lx = -0.55;
          const pupRamp = armorK === 'Chrome Alloy'
            ? ramp('#2c3a50 #627694 #a8bcd6 #e0ecfa #ffffff')
            : armorK === 'Holo-Shell'
            ? [PAL.hull[0], PAL.core[0], PAL.core[1], PAL.core[2], PAL.core[3]]
            : PAL.hull;

          // Precompute crisp pointy-top hex lattice distance field for backdrop & pod
          const hexDist = (x, y, sz) => {
            const q = (x * 0.57735 - y * 0.33333) / sz, r = (y * 0.66667) / sz;
            let rq = Math.round(q), rr = Math.round(r), rs = Math.round(-q - r);
            const dq = Math.abs(rq - q), dr = Math.abs(rr - r), ds = Math.abs(rs - (-q - r));
            if (dq > dr && dq > ds) rq = -rr - rs;
            else if (dr > ds) rr = -rq - rs;
            const cxH = sz * 1.73205 * (rq + rr * 0.5), cyH = sz * 1.5 * rr;
            const dx = Math.abs(x - cxH), dy = Math.abs(y - cyH);
            const dEdge = Math.max(dx * 0.86603 + dy * 0.5, dy) / (sz * 0.86603);
            return [dEdge, ((rq * 7 + rr * 13) & 15)];
          };

          const bg = new Uint32Array(n * n), G = { n, d: bg };
          const seamIdx = [], seamPhase = [];
          for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
            const i = y * n + x;
            const vig = Math.hypot((x - 25) / 28, (y - 20) / 24);
            if (y < 40) {
              const [de, cid] = hexDist(x + 2, y + 1, 5.2);
              const cellShade = cl(Math.floor(2.2 - vig * 1.45 + ((cid & 3) === 0 ? 0.35 : 0)), 0, 2);
              bg[i] = PAL.env[cellShade];
              if (de > 0.82) {
                bg[i] = mix(PAL.env[1], PAL.core[0], 0.35);
                seamIdx.push(i);
                seamPhase.push((x * 0.14 + y * 0.18 + cid * 0.12));
              }
            } else {
              // Futuristic reflective cyber-deck floor
              const band = y === 40 ? 3 : y === 41 ? 2 : y < 46 ? 1 : 0;
              const pLine = Math.abs(((x - 25) * 14 / (y - 36)) % 8) < 0.7;
              bg[i] = pLine ? PAL.core[0] : PAL.env[cl(band, 0, 3)];
            }
          }
          // Floor horizon plasma rail
          for (let x = 0; x < n; x++) bg[40 * n + x] = (x % 5 === 0) ? PAL.core[2] : PAL.core[1];
          // Pod-specific architectural backdrop features
          if (podK === 'Prism Bay') {
            for (const px of [3, 45]) {
              rect(G, px, 4, 2, 36, PAL.hull[1]);
              for (let y = 6; y < 38; y += 6) { put(G, px, y, PAL.core[2]); put(G, px + 1, y, PAL.core[3]); }
            }
            for (let x = 5; x < 45; x++) put(G, x, 4, (x & 3) === 0 ? PAL.core[2] : PAL.hull[2]);
          } else if (podK === 'Hover Pod') {
            // Glowing anti-grav thruster pad under hovering pod
            K.glow(G, cx, 46, 18, PAL.core[1], 4, 0.55);
            ell(G, cx, 47, 17, 2.3, (x, y, nx, ny) => (nx * nx + ny * ny > 0.58 ? PAL.core[2] : PAL.core[3]));
          } else {
            // Subtle glowing orbital archway behind Hex Cradle
            for (let a = Math.PI; a <= TAU; a += 0.02) {
              const ax = cx + Math.cos(a) * 21, ay = 22 + Math.sin(a) * 18;
              put(G, ax, ay, Math.sin(a) < -0.6 ? PAL.core[2] : PAL.hull[2]);
            }
          }
          // Recessed glowing dark pod interior behind pups
          const podRimY = podK === 'Hover Pod' ? 35 : rimY;
          for (let y = podRimY - 5; y <= podRimY + 5; y++) for (let x = cx - rx; x <= cx + rx; x++) {
            const a = (x + 0.5 - cx) / (rx - 1), b = (y + 0.5 - podRimY) / (ry - 1);
            if (a * a + b * b < 1) bg[y * n + x] = PAL.core[0];
          }

          // Precompute Nano-Hex Pod front hull + live seam indices
          const front = new Uint32Array(n * n), podSeamIdx = [];
          const botY = podK === 'Hover Pod' ? 44 : 47;
          for (let y = podRimY - 2; y <= botY + 2; y++) for (let x = cx - rx - 1; x <= cx + rx + 1; x++) {
            const v = (y - podRimY) / (botY - podRimY);
            const taper = podK === 'Hover Pod' ? v * 7.2 : podK === 'Prism Bay' ? v * 1.6 : v * 3.4;
            const hw = rx + 0.4 - taper, u = (x + 0.5 - cx) / hw;
            if (Math.abs(u) > 1) continue;
            const curve = podK === 'Prism Bay' ? 1.4 * Math.max(0, 1 - Math.abs(u)) : (ry + 1.1) * Math.sqrt(Math.max(0, 1 - u * u));
            const top = podRimY + curve;
            const bot = botY + (podK === 'Prism Bay' ? 0.5 : 1.5 * Math.sqrt(Math.max(0, 1 - u * u)));
            if (y + 0.5 < top - 2.0 || y > bot) continue;
            const idx = y * n + x;
            if (y + 0.5 < top) {
              // Chamfered glowing energy rim
              front[idx] = Math.abs(u) > 0.85 ? PAL.core[3] : (y + 0.5 < top - 1 ? PAL.hull[4] : PAL.core[2]);
              podSeamIdx.push(idx);
            } else {
              const [de] = hexDist(x, y, 3.6);
              const lit = -u * 0.55 + 0.35 - v * 0.25;
              let c = PAL.hull[cl(Math.floor(lit * 3 + 1.4), 0, 4)];
              if (de > 0.80) { c = PAL.core[2]; podSeamIdx.push(idx); }
              else if (u > -0.58 && u < -0.45 && y > top + 1) c = PAL.hull[4];
              if (podK === 'Hover Pod' && y > bot - 1.6 && Math.abs(u) < 0.7) { c = PAL.core[3]; podSeamIdx.push(idx); }
              if (podK === 'Prism Bay' && (Math.abs(u) > 0.88 || Math.abs(u) < 0.08)) { c = PAL.core[2]; podSeamIdx.push(idx); }
              if (y >= bot - 0.6 || Math.abs(u) > 0.94) c = ink;
              front[idx] = c;
            }
          }
          const frontOv = packOverlay(front);
          const seamArr = new Uint16Array(seamIdx), seamPhArr = new Float32Array(seamPhase);
          const podSeamArr = new Uint16Array(podSeamIdx);

          function drawNanoPup(p, s, surge) {
            F.d.fill(0);
            const hcx = 13, hcy = 10 + s.dy;
            const glowC = surge > 0.3 ? WHITE : PAL.core[3];
            const sh = (nx, ny) => tone5(nx, ny, lx, pupRamp);
            // Armored chest with glowing hex core badge
            ell(F, hcx, hcy + 9, 6.8, 5.4, (x, y, nx, ny) => sh(nx, ny * 0.6 - 0.3));
            put(F, hcx, hcy + 8, glowC); put(F, hcx - 1, hcy + 8, PAL.core[2]); put(F, hcx + 1, hcy + 8, PAL.core[2]);
            put(F, hcx, hcy + 7, PAL.core[2]); put(F, hcx, hcy + 9, PAL.core[1]);
            // Faceted nano-hex puppy head
            ell(LH, hcx, hcy, p.hw, 6, (x, y, nx, ny) => {
              let c = sh(nx, ny);
              // Glowing nano-hex seam down brow & cheek facet
              if (Math.abs(nx) < 0.10 && ny < -0.15) c = PAL.core[2];
              if (Math.abs(Math.abs(nx) - 0.62) < 0.10 && ny > -0.25 && ny < 0.45) c = PAL.core[1];
              if (armorK === 'Chrome Alloy' && nx > -0.62 && nx < -0.35 && ny > -0.6 && ny < -0.2) c = WHITE;
              if (armorK === 'Holo-Shell' && ((y + Math.floor(s.dy)) & 1) === 0 && ny > -0.6) c = mix(c, WHITE, 0.25);
              return c;
            });
            ell(LH, hcx, hcy + 3, 3.8, 2.7, (x, y, nx, ny) => (ny < -0.2 ? pupRamp[4] : pupRamp[2]));
            seam(F, LH, armorK === 'Holo-Shell' ? PAL.core[1] : ink);
            // Luminous visor-optic eyes
            const ey = hcy - 1;
            for (const ex of [hcx - 4, hcx + 2]) {
              if (s.eyes === 'happy') {
                put(F, ex, ey + 1, glowC); put(F, ex + 1, ey, WHITE); put(F, ex + 2, ey + 1, glowC);
              } else {
                rect(F, ex, ey, 2, 2, ink);
                put(F, ex, ey, WHITE); put(F, ex + 1, ey, PAL.core[3]); put(F, ex + 1, ey + 1, PAL.core[2]);
              }
            }
            // Illuminated metallic nose + optional energy blep
            rect(F, hcx - 1, hcy + 1, 3, 1, PAL.core[2]); put(F, hcx, hcy + 1, WHITE);
            if (s.tongue) rect(F, hcx, hcy + 3, 2, 2, PAL.acc);
            // Armored ears with glowing hex-circuit tips
            for (const side of [-1, 1]) {
              const lift = s.earUp;
              const ex = hcx + side * (p.hw - 0.9 + lift * 1.2), ey2 = hcy - 1.5 + p.earLen * 0.65 - lift * 2.5;
              ell(LE, ex, ey2, 2.3, p.earLen * 1.15, (x, y, nx, ny) => {
                if (ny > 0.55) return PAL.core[2];
                return nx * side > 0.35 ? pupRamp[0] : (side < 0 ? pupRamp[3] : pupRamp[2]);
              });
            }
            seam(F, LE, armorK === 'Holo-Shell' ? PAL.core[1] : ink);
          }

          // Floating self-assembling micro hex-cells
          const motes = [];
          for (let k = 0; k < 8; k++) motes.push([LR.range(5, 45), LR.range(6, 36), LR.range(0, TAU), k]);
          const pulses = [];

          return (t) => {
            d.set(bg);
            for (const tp of g.input.taps()) pulses.push([t, tp.x * n, tp.y * n]);
            const dragging = g.input.down && g.input.inside;
            const mx = g.input.x * n, my = g.input.y * n;

            let surge = dragging ? 0.55 : 0;
            for (const [pt] of pulses) if (t - pt >= 0 && t - pt < 1.5) surge = Math.max(surge, 1 - (t - pt) / 1.5);

            // Animated energy wave pulsing across precomputed hex-lattice seams
            const waveT = t * 3.4;
            for (let k = 0; k < seamArr.length; k++) {
              const w = Math.sin(seamPhArr[k] - waveT);
              if (w > 0.72 - surge * 0.35) d[seamArr[k]] = w > 0.92 - surge * 0.2 ? PAL.core[3] : PAL.core[2];
              else if (w > 0.38) d[seamArr[k]] = PAL.core[1];
            }

            // Hover Pod gentle anti-grav bob
            const podBob = podK === 'Hover Pod' ? Math.round(Math.sin(t * 2.6) * 1) : 0;

            for (let i = 0; i < lPups.length; i++) {
              const p = lPups[i];
              const bob = (Math.sin(t * 2.5 + p.ph) > 0.5 ? -1 : 0) + podBob;
              let dy = bob, earUp = 0, eyes = 'open', tongue = false;
              for (const [pt, tx] of pulses) if (t - pt >= 0 && t - pt < 1.5) {
                const u = (t - pt) / 1.5, near = Math.abs(tx - p.x) < 15;
                dy = Math.round(dy - Math.sin(u * Math.PI) * (near ? 5 : 2.5));
                earUp = Math.max(earUp, near ? 0.95 : 0.45);
                if (near && u < 0.72) { eyes = 'happy'; tongue = true; }
              }
              if (dragging && Math.abs(mx - p.x) < 13 && Math.abs(my - p.y) < 15) { eyes = 'happy'; dy -= 2; earUp = 0.75; tongue = true; }
              drawNanoPup(p, { dy, earUp, eyes, tongue }, surge);
              paste(g, F, p.x - 13, p.y - 10 - (podK === 'Hover Pod' ? 1 : 0), false, armorK === 'Holo-Shell' ? PAL.core[2] : ink);
            }

            // Blit precomputed Nano-Hex Pod (shifted by podBob if Hover Pod)
            if (podBob === 0) {
              blitOverlay(d, frontOv);
            } else {
              const off = podBob * n, len = frontOv.len, ci = frontOv.idx, cc = frontOv.col;
              for (let i = 0; i < len; i++) { const p2 = ci[i] + off; if (p2 >= 0 && p2 < n * n) d[p2] = cc[i]; }
            }
            // Live plasma energy surge sweeping along pod hex seams
            const sweepX = ((t * 20 + lSeed) % 64) - 7;
            for (let k = 0; k < podSeamArr.length; k++) {
              const idx = podSeamArr[k] + podBob * n;
              if (idx < 0 || idx >= n * n) continue;
              const sx = idx % n;
              if (Math.abs(sx - sweepX) < 3.5 || surge > 0.45) d[idx] = Math.abs(sx - sweepX) < 1.5 ? WHITE : PAL.core[3];
            }

            // Self-assembling floating hex-cells drifting & locking near pod/cursor
            for (const [fx, fy, fp, k] of motes) {
              let x = fx + Math.sin(t * 1.4 + fp) * 3.5;
              let y = fy + Math.cos(t * 1.7 + fp) * 2.5;
              if (dragging) { x += (mx - x) * 0.25; y += (my - y) * 0.25; }
              const c = (k % 3 === 0) ? PAL.acc : PAL.core[3];
              put(g, x, y, WHITE); put(g, x - 1, y, c); put(g, x + 1, y, c); put(g, x, y - 1, PAL.core[2]); put(g, x, y + 1, PAL.core[2]);
            }

            // Tap hexagonal shock-pulse & nano-shards
            for (const [pt, tx, ty] of pulses) if (t - pt >= 0 && t - pt < 1.4) {
              const u = (t - pt) / 1.4, rad = 2.5 + u * 15;
              for (let s = 0; s < 6; s++) {
                const a1 = s * TAU / 6 + u * 0.4, a2 = (s + 1) * TAU / 6 + u * 0.4;
                X.line(g, tx + Math.cos(a1) * rad, ty + Math.sin(a1) * rad, tx + Math.cos(a2) * rad, ty + Math.sin(a2) * rad, u < 0.35 ? WHITE : PAL.core[3]);
              }
            }
            if (dragging) {
              // Magnetic hex-drone reticle
              for (let s = 0; s < 6; s++) {
                const a = s * TAU / 6 + t * 2.5;
                put(g, mx + Math.cos(a) * 4, my + Math.sin(a) * 4, PAL.core[3]);
              }
              drawSpark(g, mx, my, PAL.acc, WHITE, 1);
            }
          };
        }

        // ---------------- LEG 1: CLOUD LITTER ----------------
        if (leg.id === 1) {
          const skyK = wpick(LR, [['Aurora Night', 4], ['Rose Nebula', 3], ['Starlit Indigo', 3]]);
          const cradleK = wpick(LR, [['Crescent Moon', 4], ['Cloud Nest', 3], ['Star Boat', 3]]);
          const wingK = wpick(LR, [['Feathered', 4], ['Starlight', 3], ['Haloed', 3]]);
          T(g, 'Sky', skyK); T(g, 'Cradle', cradleK); T(g, 'Wings', wingK); T(g, 'Pups', lCount === 4 ? 'Four' : 'Three');

          const SK = {
            'Aurora Night':   { bg: ramp('#080d22 #0f1838 #182652 #24386c #36508a'), aur: ramp('#248088 #48c4ba #9cf0dc'), glow: hx('#ffe89a'), ink: hx('#101834') },
            'Rose Nebula':    { bg: ramp('#160a22 #281238 #421c52 #642c6c #8e4484'), aur: ramp('#a63c72 #e4749c #ffc2d4'), glow: hx('#ffe2a8'), ink: hx('#1c0c24') },
            'Starlit Indigo': { bg: ramp('#070b1e #101634 #1c2452 #2e3874 #465094'), aur: ramp('#4a66c4 #7ea0f0 #c4d8ff'), glow: hx('#fff0b4'), ink: hx('#0c1028') },
          }[skyK];
          const cloudFur = ramp('#4a5e8c #889ec8 #c2d4f2 #e8f0ff #ffffff');
          const cloudMuz = ramp('#9ab0d8 #dce8fc #ffffff');
          const moonR = ramp('#8e621c #c8942e #f0c654 #ffe68e #fff8cc');
          const ink = SK.ink, lx = -0.5;

          const bg = new Uint32Array(n * n);
          for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
            const v = (y / n) * 4 + (X.dith4(x, y) - 0.5) * 0.45;
            bg[y * n + x] = SK.bg[cl(Math.floor(v), 0, 4)];
          }
          const stars = [];
          for (let k = 0; k < 26; k++) stars.push([LR.int(2, n - 3), LR.int(2, 34), LR.range(0, TAU), LR.bool(0.35)]);

          // Precompute cradle sprite once in make()
          const crBuf = canvas(n), crY0 = 37;
          if (cradleK === 'Crescent Moon') {
            for (let y = crY0 - 5; y <= crY0 + 11; y++) for (let x = 2; x < 48; x++) {
              const dx = (x - 25) / 22, dy = (y - (crY0 + 1)) / 10;
              if (dx * dx + dy * dy < 1 && ((x - 25) / 19.5) ** 2 + ((y - (crY0 - 4)) / 8.5) ** 2 > 0.72) {
                put(crBuf, x, y, moonR[cl(Math.floor((1 - dy * 0.5 - dx * 0.35) * 2.2 + 0.8), 0, 4)]);
              }
            }
          } else if (cradleK === 'Cloud Nest') {
            for (const [ox, oy, rr] of [[-16, 2, 7], [-8, 5, 8], [0, 6, 9], [9, 5, 8], [16, 2, 7]]) {
              ell(crBuf, 25 + ox, crY0 + oy, rr, rr * 0.68, (x, y, nx, ny) => tone5(nx, ny, lx, cloudFur));
            }
          } else {
            for (let y = crY0; y <= crY0 + 10; y++) for (let x = 3; x < 47; x++) {
              const v = (y - crY0) / 10, hw = 22 - v * 7, u = (x - 25) / hw;
              if (Math.abs(u) > 1) continue;
              const top = crY0 + 2 * (1 - u * u);
              if (y < top) continue;
              put(crBuf, x, y, Math.abs(y - top) < 1.2 ? WHITE : moonR[cl(Math.floor(2.4 - u * 0.8 - v * 1.2), 0, 4)]);
            }
          }
          const crOv = packOverlay(crBuf.d);

          function drawCloudPup(p, s, t) {
            F.d.fill(0);
            const hcx = 13, hcy = 10 + s.dy;
            const fl = Math.sin(t * 9 + p.ph) * 2;
            if (wingK !== 'Haloed') {
              const wc = wingK === 'Starlight' ? moonR[3] : cloudFur[4];
              for (const sd of [-1, 1]) {
                ell(F, hcx + sd * 9, hcy + 1 + fl, 3.2, 2.0, wc);
                ell(F, hcx + sd * 10, hcy - 1 + fl, 2.2, 1.4, WHITE);
              }
            }
            ell(F, hcx, hcy + 8, 6.8, 5, (x, y, nx, ny) => tone5(nx, ny * 0.5, lx, cloudFur));
            ell(LH, hcx, hcy, p.hw, 6, (x, y, nx, ny) => tone5(nx, ny, lx, cloudFur));
            ell(LH, hcx - 4, hcy - 4, 2.8, 2.2, cloudFur[4]);
            ell(LH, hcx + 3, hcy - 4, 2.6, 2.1, cloudFur[3]);
            ell(LH, hcx, hcy + 3, 3.8, 2.6, (x, y, nx, ny) => (ny < -0.2 ? cloudMuz[2] : cloudMuz[1]));
            seam(F, LH, cloudFur[0]);
            const ey = hcy - 1;
            for (const ex of [hcx - 4, hcx + 2]) {
              if (s.eyes === 'closed') { put(F, ex, ey + 1, ink); put(F, ex + 1, ey + 1, ink); }
              else { rect(F, ex, ey, 2, 2, ink); put(F, ex, ey, SK.glow); }
            }
            put(F, hcx - 5, ey + 2, hx('#f49cb4')); put(F, hcx + 4, ey + 2, hx('#f49cb4'));
            rect(F, hcx - 1, hcy + 1, 3, 1, ink);
            for (const sd of [-1, 1]) {
              const ex = hcx + sd * (p.hw - 0.8 + s.earUp), ey2 = hcy - 1 + p.earLen * 0.55 - s.earUp * 2;
              ell(LE, ex, ey2, 2.3, p.earLen * 1.15, (x, y, nx, ny) => (ny > 0.5 ? cloudFur[1] : cloudFur[3]));
            }
            seam(F, LE, cloudFur[0]);
            if (wingK === 'Haloed') {
              for (let x = hcx - 3; x <= hcx + 3; x++) put(F, x, hcy - 8, moonR[3]);
              put(F, hcx - 4, hcy - 7, moonR[2]); put(F, hcx + 4, hcy - 7, moonR[2]);
            }
          }

          const wishes = [];
          return (t) => {
            d.set(bg);
            for (const tp of g.input.taps()) wishes.push([t, tp.x * n, tp.y * n]);
            const dragging = g.input.down && g.input.inside;
            const mx = g.input.x * n, my = g.input.y * n;

            // Aurora / Nebula ribbon across upper sky
            for (let x = 0; x < n; x++) {
              const wy = Math.round(10 + Math.sin(x * 0.14 + t * 0.9 + lSeed) * 4 + Math.cos(x * 0.08 - t * 0.5) * 2);
              for (let dy = -2; dy <= 2; dy++) {
                const y = wy + dy;
                if (y >= 0 && y < 32) d[y * n + x] = SK.aur[2 - Math.abs(dy)];
              }
            }
            for (const [sx, sy, sp, big] of stars) {
              const tw = Math.sin(t * 3 + sp);
              if (big && tw > 0.3) drawSpark(g, sx, sy, SK.aur[2], WHITE, 1);
              else put(g, sx, sy, tw > 0 ? WHITE : SK.aur[1]);
            }

            const floatY = Math.round(Math.sin(t * 1.6) * 1.5);
            for (let i = 0; i < lPups.length; i++) {
              const p = lPups[i];
              let dy = Math.round(Math.sin(t * 2.4 + p.ph) * 2), earUp = 0.2, eyes = 'open';
              for (const [wt, wx] of wishes) if (t - wt >= 0 && t - wt < 1.8) {
                const u = (t - wt) / 1.8;
                if (Math.abs(wx - p.x) < 16) { dy -= Math.round(Math.sin(u * Math.PI) * 6); earUp = 0.9; }
              }
              if (dragging && Math.abs(mx - p.x) < 14) { dy -= 3; earUp = 0.8; }
              drawCloudPup(p, { dy: dy + floatY, earUp, eyes }, t);
              paste(g, F, p.x - 13, p.y - 10, false, ink);
            }

            // Blit precomputed cradle with floatY vertical shift
            const dyOff = floatY * n, len = crOv.len, ci = crOv.idx, cc = crOv.col;
            for (let i = 0; i < len; i++) { const p2 = ci[i] + dyOff; if (p2 >= 0 && p2 < n * n) d[p2] = cc[i]; }
            const cyC = crY0 + floatY;
            if (cradleK === 'Crescent Moon') { drawSpark(g, 6, cyC - 2, moonR[3], WHITE, 1); drawSpark(g, 44, cyC - 2, moonR[3], WHITE, 1); }
            else if (cradleK === 'Cloud Nest') { for (let x = 8; x <= 42; x += 6) drawSpark(g, x, cyC + 5, moonR[3], WHITE, 0); }
            else { drawSpark(g, 4, cyC, SK.aur[2], WHITE, 2); drawSpark(g, 46, cyC, SK.aur[2], WHITE, 2); }

            // Shooting stars on tap + trailing star wand on drag
            for (const [wt, wx, wy] of wishes) if (t - wt >= 0 && t - wt < 1.6) {
              const u = (t - wt) / 1.6;
              for (let k = 0; k < 6; k++) {
                const a = k * 1.05 + u * 2, r = 2 + u * 13;
                drawSpark(g, wx + Math.cos(a) * r, wy + Math.sin(a) * r, moonR[3], WHITE, k & 1);
              }
            }
            if (dragging) {
              drawSpark(g, mx, my, moonR[3], WHITE, 2);
              for (let k = 1; k <= 3; k++) put(g, mx - k * 2, my + k, SK.aur[2]);
            }
          };
        }

        // ---------------- LEG 2: PULSE-GRID PACK (Tron-like · Pulse Arena) ----------------
        {
          const gridK = wpick(LR, [['Electric Cyan', 4], ['Solar Orange', 3], ['Laser Magenta', 3]]);
          const arenaK = wpick(LR, [['Horizon Grid', 4], ['Hex Stadium', 3], ['Data Tunnel', 3]]);
          const trailK = wpick(LR, [['Light Ribbons', 4], ['Disc Rings', 3], ['Vector Wire', 3]]);
          T(g, 'Grid', gridK); T(g, 'Arena', arenaK); T(g, 'Trail', trailK); T(g, 'Pups', lCount === 4 ? 'Four' : 'Three');

          const TR = {
            'Electric Cyan': {
              void: ramp('#050816 #091028 #101c40 #1a2d60'),
              neon: ramp('#0c4c78 #18a6e4 #6eeaff #e8fdff'),
              acc:  ramp('#8c3c0e #f0821e #ffd05a #fff6c8'),
              suit: ramp('#080d1e #121c38 #1e305a #345086'),
            },
            'Solar Orange': {
              void: ramp('#0e0614 #190c24 #291438 #3e1e52'),
              neon: ramp('#8c2c0e #f2681a #ffba46 #fff4bc'),
              acc:  ramp('#0e5a7c #24c0e8 #88f4ff #ebfeff'),
              suit: ramp('#140b1c #241630 #3a244c #5a3a72'),
            },
            'Laser Magenta': {
              void: ramp('#0b0518 #160c2c #241446 #382068'),
              neon: ramp('#7e145a #e630a2 #ff86d4 #ffe6f8'),
              acc:  ramp('#146482 #30d0ea #94f6ff #ecfeff'),
              suit: ramp('#120a24 #20143c #34225c #523886'),
            },
          }[gridK];
          const ink = TR.void[0];

          // Precompute pitch-dark Tron Pulse Arena backdrop + animated grid pixel indices
          const bg = new Uint32Array(n * n), G = { n, d: bg };
          const gIdx = [], gDist = [];
          const horY = 17;
          for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
            const i = y * n + x;
            let c = TR.void[0];
            if (arenaK === 'Horizon Grid') {
              if (y < horY) {
                const dyC = horY - y + 2;
                const gxC = ((x - 25) * 9) / dyC;
                const onVC = Math.abs(gxC - Math.round(gxC / 4) * 4) < 0.24 && y > 2;
                const onHC = (y === 4 || y === 9 || y === 13);
                if (onVC || onHC) {
                  c = TR.void[2];
                  gIdx.push(i); gDist.push(Math.hypot(x - 25, (horY - y) * 1.4));
                } else {
                  c = (horY - y) < 4 ? TR.void[1] : TR.void[0];
                }
              } else {
                const dy = y - horY + 1.5;
                const gx = ((x - 25) * 10) / dy;
                const onV = Math.abs(gx - Math.round(gx / 3.5) * 3.5) < (0.28 + dy * 0.012);
                const onH = Math.abs((28 / dy) - Math.round(28 / dy)) < 0.12;
                if (onV || onH) {
                  c = dy < 6 ? TR.neon[1] : TR.neon[0];
                  gIdx.push(i); gDist.push(Math.hypot(x - 25, (y - 36) * 1.3));
                } else {
                  c = TR.void[y < horY + 4 ? 1 : 0];
                }
              }
            } else if (arenaK === 'Hex Stadium') {
              const dx = x - 25, dy = (y - 33) * 1.45;
              const hexR = Math.max(Math.abs(dx) * 0.866 + Math.abs(dy) * 0.5, Math.abs(dy));
              const onHex = Math.abs(hexR - Math.round(hexR / 7) * 7) < 0.65 && y > 10;
              const onRay = y > 18 && Math.abs(Math.sin(Math.atan2(dy, dx) * 3)) < 0.08;
              if (onHex || onRay) {
                c = hexR < 16 ? TR.neon[1] : TR.neon[0];
                gIdx.push(i); gDist.push(hexR);
              } else {
                c = TR.void[y < 14 ? 0 : y < 28 ? 1 : 0];
              }
            } else {
              // Data Tunnel: receding neon octagonal tunnel rings
              const dx = Math.abs(x - 25), dy = Math.abs(y - 20);
              const oct = Math.max(dx, dy, (dx + dy) * 0.707);
              const onRing = Math.abs(oct - Math.round(oct / 5.5) * 5.5) < 0.6 && oct > 4;
              const onRail = (Math.abs(dx - dy) < 0.7 || Math.abs(dx - dy * 2.4) < 0.7 || Math.abs(dy - dx * 2.4) < 0.7) && oct > 5;
              if (onRing || onRail) {
                c = oct < 11 ? TR.neon[2] : TR.neon[0];
                gIdx.push(i); gDist.push(oct);
              } else {
                c = oct < 8 ? TR.void[2] : oct < 16 ? TR.void[1] : TR.void[0];
              }
            }
            bg[i] = c;
          }
          // Horizon spires tucked cleanly at outer flanks (never tangling behind pup heads!)
          if (arenaK === 'Horizon Grid') {
            for (let x = 0; x < n; x++) bg[horY * n + x] = TR.neon[2];
            for (const [sx, sh, sw] of [[1, 8, 4], [45, 9, 4]]) {
              rect(G, sx, horY - sh, sw, sh, TR.void[0]);
              for (let y = horY - sh; y < horY; y++) { put(G, sx, y, TR.neon[1]); put(G, sx + sw - 1, y, TR.neon[0]); }
              rect(G, sx, horY - sh, sw, 1, TR.neon[2]);
            }
            // Distant glowing neon pulse arc centered above horizon
            for (let a = Math.PI; a <= TAU; a += 0.06) {
              const px = 25 + Math.cos(a) * 8, py = horY + Math.sin(a) * 6;
              if (py < horY) put(G, px, py, Math.sin(a) < -0.5 ? TR.acc[2] : TR.neon[2]);
            }
          } else if (arenaK === 'Hex Stadium') {
            for (const px of [5, 14, 35, 44]) {
              X.line(G, px, 2, px, 22, TR.neon[1]);
              put(G, px, 2, TR.acc[2]); put(G, px, 6, TR.neon[3]);
            }
          } else {
            K.glow(G, 25, 20, 11, TR.neon[1], 4, 0.5);
          }

          // Sleek dark obsidian Tron-cradle front with razor-crisp neon rails & circuit lines
          const front = new Uint32Array(n * n), botY = 47;
          const rimIdx = [];
          for (let y = rimY - 1; y <= botY + 1; y++) for (let x = cx - rx - 1; x <= cx + rx + 1; x++) {
            const v = (y - rimY) / (botY - rimY), hw = rx + 0.5 - v * 3.4, u = (x + 0.5 - cx) / hw;
            if (Math.abs(u) > 1) continue;
            const top = rimY + (ry + 0.8) * Math.sqrt(Math.max(0, 1 - u * u));
            const bot = botY + 1.2 * Math.sqrt(Math.max(0, 1 - u * u));
            if (y + 0.5 < top - 1.5 || y > bot) continue;
            const idx = y * n + x;
            const isRim = y + 0.5 < top - 0.2;
            const isBot = y > bot - 1.1;
            const isEdge = Math.abs(u) > 0.91;
            const isMidBar = Math.abs(y - (rimY + 7.5)) < 0.7 && Math.abs(u) < 0.82;
            const isCircuit = (Math.abs(Math.abs(u) - 0.48) < 0.05 && y > top + 1 && y < bot - 1);
            if (isRim || isEdge) {
              front[idx] = isRim && Math.abs(u) < 0.5 ? TR.neon[3] : TR.neon[2];
              rimIdx.push(idx);
            } else if (isBot) {
              front[idx] = TR.neon[1];
            } else if (isMidBar) {
              front[idx] = Math.abs(u) < 0.25 ? TR.acc[2] : TR.neon[2];
              rimIdx.push(idx);
            } else if (isCircuit) {
              front[idx] = TR.neon[1];
            } else {
              front[idx] = TR.suit[u < -0.35 ? 2 : u > 0.45 ? 0 : 1];
            }
          }
          const frontOv = packOverlay(front);
          const gridArr = new Uint16Array(gIdx), gridDistArr = new Float32Array(gDist);
          const rimArr = new Uint16Array(rimIdx);

          function drawTronPup(p, s, isAlpha, pulse) {
            F.d.fill(0);
            const hcx = 13, hcy = 10 + s.dy;
            const N = isAlpha ? TR.acc : TR.neon;
            const hot = pulse > 0.35 ? WHITE : N[3];
            // Dark obsidian-suit body with glowing Tron circuit lines & identity-disc collar
            ell(F, hcx, hcy + 9, 6.8, 5.2, (x, y, nx, ny) => {
              if (Math.abs(nx) < 0.12 && ny < 0.4) return N[2];
              if (Math.abs(ny + 0.35) < 0.16 && Math.abs(nx) < 0.65) return N[2];
              return TR.suit[nx < -0.2 ? 2 : 1];
            });
            // Glowing identity disc tag on chest
            put(F, hcx, hcy + 7, WHITE); put(F, hcx - 1, hcy + 7, N[2]); put(F, hcx + 1, hcy + 7, N[2]);
            // Sleek dark obsidian helmet-head with crisp neon light-stripes
            ell(LH, hcx, hcy, p.hw, 6, (x, y, nx, ny) => {
              if (Math.abs(nx) < 0.10 && ny < -0.15) return hot;
              if (Math.abs(ny + 0.58) < 0.12 && Math.abs(nx) < 0.6) return N[2];
              return TR.suit[nx < -0.25 ? 3 : nx > 0.35 ? 0 : 1];
            });
            ell(LH, hcx, hcy + 3, 3.8, 2.7, (x, y, nx, ny) => (ny < -0.35 ? TR.suit[3] : TR.suit[2]));
            seam(F, LH, N[1]);
            // Blazing neon Tron visor-eyes
            const ey = hcy - 1;
            for (const ex of [hcx - 4, hcx + 2]) {
              if (s.eyes === 'happy') {
                put(F, ex, ey + 1, N[2]); put(F, ex + 1, ey, WHITE); put(F, ex + 2, ey + 1, N[2]);
              } else {
                rect(F, ex, ey, 2, 2, N[2]);
                put(F, ex, ey, WHITE); put(F, ex + 1, ey, hot);
              }
            }
            // Neon snout node
            rect(F, hcx - 1, hcy + 1, 3, 1, N[2]); put(F, hcx, hcy + 1, WHITE);
            // Dark armor ears with neon leading-edge circuit strips
            for (const sd of [-1, 1]) {
              const ex = hcx + sd * (p.hw - 0.8 + s.earUp), ey2 = hcy - 1.3 + p.earLen * 0.6 - s.earUp * 2.2;
              ell(LE, ex, ey2, 2.3, p.earLen * 1.15, (x, y, nx, ny) => {
                if (nx * sd > 0.25 || ny > 0.55) return N[2];
                return TR.suit[sd < 0 ? 2 : 1];
              });
            }
            seam(F, LE, N[1]);
          }

          const waves = []; // [tTap, tx, ty]
          const dragTrail = []; // recent cursor points for Tron light-ribbon!
          return (t) => {
            d.set(bg);
            for (const tp of g.input.taps()) waves.push([t, tp.x * n, tp.y * n]);
            const dragging = g.input.down && g.input.inside;
            const mx = g.input.x * n, my = g.input.y * n;
            if (dragging) {
              dragTrail.push([mx, my, t]);
              if (dragTrail.length > 10) dragTrail.shift();
            }

            // Ambient rhythmic neon shockwave expanding across precomputed arena grid!
            const autoR = fr(t * 0.42 + lSeed * 0.1) * 34;
            for (let k = 0; k < gridArr.length; k++) {
              const dd = Math.abs(gridDistArr[k] - autoR);
              if (dd < 2.2) d[gridArr[k]] = dd < 0.85 ? TR.neon[3] : TR.neon[2];
            }

            // Background Tron Light-Cycle trails / Identity Discs / Vector beams
            if (trailK === 'Light Ribbons') {
              for (let r = 0; r < 2; r++) {
                const col = r === 0 ? TR.neon : TR.acc;
                const xHead = ((t * (18 + r * 7) + r * 26 + lSeed) % 62) - 6;
                const yBase = 6 + r * 7;
                for (let s = 0; s < 14; s++) {
                  const rx2 = Math.round(xHead - s), ry2 = yBase + (s > 6 ? 2 : 0);
                  if (rx2 >= 0 && rx2 < n) put(g, rx2, ry2, s < 2 ? WHITE : s < 6 ? col[2] : col[1]);
                }
                if (xHead >= 0 && xHead < n) drawSpark(g, xHead, yBase, col[2], WHITE, 1);
              }
            } else if (trailK === 'Disc Rings') {
              for (let k = 0; k < 2; k++) {
                const a = t * (2.2 + k) + k * Math.PI;
                const dx0 = 25 + Math.cos(a) * 19, dy0 = 11 + Math.sin(a) * 4.5;
                const col = k === 0 ? TR.neon : TR.acc;
                for (let b = 0; b < TAU; b += 0.65) put(g, dx0 + Math.cos(b) * 2.4, dy0 + Math.sin(b) * 1.4, col[2]);
                put(g, dx0, dy0, WHITE);
              }
            } else {
              // Vector Wire: crisp pulsing horizontal laser telemetry beams
              const scanY = 4 + Math.floor(fr(t * 0.65) * 15);
              for (let x = 2; x < n - 2; x += 2) put(g, x, scanY, (x % 6 === 0) ? TR.acc[2] : TR.neon[2]);
              for (const [bx, by] of [[4, 4], [44, 4], [4, 17], [44, 17]]) {
                put(g, bx, by, TR.neon[3]); put(g, bx + (bx < 25 ? 1 : -1), by, TR.neon[2]); put(g, bx, by + (by < 10 ? 1 : -1), TR.neon[2]);
              }
            }

            // Draw Tron-armored pups with glowing neon outlines!
            let globalPulse = dragging ? 0.5 : 0;
            for (const [wt] of waves) if (t - wt >= 0 && t - wt < 1.3) globalPulse = Math.max(globalPulse, 1 - (t - wt) / 1.3);

            for (let i = 0; i < lPups.length; i++) {
              const p = lPups[i];
              const isAlpha = i === 1;
              let dy = Math.sin(t * 2.6 + p.ph) > 0.55 ? -2 : 0, earUp = dy < 0 ? 0.6 : 0, eyes = 'open', pulse = globalPulse;
              for (const [wt, fx] of waves) if (t - wt >= 0 && t - wt < 1.5 && Math.abs(fx - p.x) < 17) {
                const u = (t - wt) / 1.5; dy -= Math.round(Math.sin(u * Math.PI) * 4.5); earUp = 0.95; eyes = 'happy'; pulse = 1;
              }
              if (dragging && Math.abs(mx - p.x) < 15) { dy -= 2; earUp = 0.8; eyes = 'happy'; pulse = 1; }
              drawTronPup(p, { dy, earUp, eyes }, isAlpha, pulse);
              const outC = isAlpha ? (pulse > 0.5 ? TR.acc[3] : TR.acc[2]) : (pulse > 0.5 ? TR.neon[3] : TR.neon[2]);
              paste(g, F, p.x - 13, p.y - 10, false, outC);
            }

            // Blit obsidian-neon cradle + traveling light pulse along rim!
            blitOverlay(d, frontOv);
            const pPos = Math.round(((t * 26) % 54) - 2);
            for (let k = 0; k < rimArr.length; k++) {
              const idx = rimArr[k], sx = idx % n;
              if (Math.abs(sx - pPos) < 2 || globalPulse > 0.6) d[idx] = WHITE;
            }

            // Expanding hexagonal neon shockwave rings on tap!
            for (const [wt, fx, fy] of waves) if (t - wt >= 0 && t - wt < 1.4) {
              const u = (t - wt) / 1.4, rad = 2 + u * 18;
              const col = u < 0.35 ? WHITE : u < 0.7 ? TR.neon[3] : TR.acc[2];
              for (let s = 0; s < 6; s++) {
                const a1 = s * TAU / 6, a2 = (s + 1) * TAU / 6;
                X.line(g, fx + Math.cos(a1) * rad, fy + Math.sin(a1) * rad, fx + Math.cos(a2) * rad, fy + Math.sin(a2) * rad, col);
              }
            }
            // Live Tron light-cycle ribbon trail on drag!
            for (let k = 1; k < dragTrail.length; k++) {
              const p0 = dragTrail[k - 1], p1 = dragTrail[k];
              if (t - p1[2] < 0.8) X.line(g, p0[0], p0[1], p1[0], p1[1], k > dragTrail.length - 3 ? WHITE : TR.acc[2]);
            }
            if (dragging) drawSpark(g, mx, my, TR.acc[2], WHITE, 2);
          };
        }
      }

      // ========================================================================
      // STANDARD PUPPY BASKET
      // ========================================================================
      const rf = rareOf(g, 'Puppy Basket', 'Silk Bow', 'Sleeping Kitten');
      T(g, 'Rare Find', rf.label);
      T(g, 'Setting', setK); T(g, 'Litter', litterK); T(g, 'Basket', basketK); T(g, 'Toy', toyK); T(g, 'Blanket', blanketK);

      const C = SETTINGS[setK], BK = BASKETS[basketK], BL = BLANKETS[blanketK], lx = -0.5;
      const tint = c => mix(c, C.tint[0], C.tint[1]);
      const coatOf = k => {
        const c = PUPS[k];
        return {
          fur: c.fur.map((v, i) => (i === 4 ? mix(v, C.rim, 0.3) : tint(v))),
          muz: c.muz.map((v, i) => (i === 2 ? mix(v, C.rim, 0.2) : tint(v))),
          ear: c.ear, brows: c.brows, pointy: c.pointy, blaze: c.blaze, mask: c.mask, blueEye: c.blueEye,
          patch: c.patch && c.patch.map(tint),
        };
      };
      const pups = basePups.map(p => Object.assign({}, p, { C: coatOf(p.k) }));
      const ink = C.ink;

      // ---------- static room background ----------
      const bg = new Uint32Array(n * n), G = { n, d: bg }, W = C.wall, FL = C.floor, floorY = 33;
      for (let y = 0; y < floorY; y++) for (let x = 0; x < n; x++) {
        const v = 0.62 - (x / n) * 0.42;
        bg[y * n + x] = W[cl(Math.floor(v * 4), 0, 3)];
      }
      if (C.mode === 'porch') {
        // Outdoor morning garden beyond wooden porch railing
        for (let y = 0; y < 22; y++) for (let x = 0; x < n; x++) bg[y * n + x] = W[cl(Math.floor((y / 22) * 3.2 + 1), 1, 4)];
        const hedge = ramp('#285432 #3e7844 #62a058 #8cc474').map(tint);
        for (let x = 0; x < n; x++) {
          const hh = 7 + Math.round(Math.sin(x * 0.32 + seed) * 2.2 + Math.cos(x * 0.7) * 1.2);
          for (let y = 23 - hh; y < 24; y++) put(G, x, y, hedge[y < 23 - hh + 2 ? 3 : y < 20 ? 2 : 1]);
        }
        // White painted porch rail & balusters
        const rail = ramp('#88929c #bac4cc #e2e8ee #f8fafc').map(tint);
        rect(G, 0, 19, n, 2, rail[2]); rect(G, 0, 21, n, 1, rail[0]);
        for (let x = 3; x < n; x += 6) { rect(G, x, 22, 2, floorY - 22, rail[2]); put(G, x + 1, 22, rail[1]); }
        rect(G, 0, floorY - 2, n, 2, rail[1]);
      } else {
        // Skirting board
        for (let x = 0; x < n; x++) { bg[(floorY - 2) * n + x] = W[3]; bg[(floorY - 1) * n + x] = W[1]; }
      }
      // Floorboards
      for (let y = floorY; y < n; y++) for (let x = 0; x < n; x++) {
        const row = Math.floor((y - floorY) / 4), seamY = (y - floorY) % 4 === 3, joint = (x + row * 13 + seed) % 17 === 0;
        const v = 0.5 + (y - floorY) / 40 - (x / n) * 0.3 + X.dith4(x, y) * 0.15;
        bg[y * n + x] = seamY || joint ? FL[0] : FL[cl(Math.floor(v * 3), 1, 3)];
      }

      if (C.mode === 'sunny') {
        const px0 = g.home ? 2 : sunX0, pw = 14, py0 = 3, ph = 19;
        for (let y = py0; y < py0 + ph; y++) {
          const left = px0 + Math.floor((y - py0) / 2);
          for (let x = Math.floor(left); x < left + pw; x++) {
            if (x < 0 || x >= n || y >= floorY - 2) continue;
            const u = (x - left) / pw, v = (y - py0) / ph;
            if (Math.abs(u - 0.5) < 0.08 || Math.abs(v - 0.48) < 0.06) continue;
            bg[y * n + x] = mix(W[3], C.sun, u < 0.12 || v < 0.08 ? 0.12 : 0.32);
          }
        }
        for (let y = floorY; y < n; y++) {
          const k = (y - floorY) / (n - floorY), left = px0 + 6 + k * 10, w = 12 + k * 6;
          for (let x = Math.floor(left); x < left + w; x++) if (x >= 0 && x < n && Math.abs((x - left) / w - 0.5) > 0.07) bg[y * n + x] = mix(bg[y * n + x], C.sun, 0.25);
        }
        if (g.home || picRoll) {
          const fx = g.home ? 33 : picX, fy = g.home ? 5 : picY, fw = g.home ? 9 : picW, fh = g.home ? 8 : picH;
          rect(G, fx - 1, fy - 1, fw + 2, fh + 2, tint(hx('#3a2418'))); rect(G, fx, fy, fw, fh, tint(picHue[1]));
          rect(G, fx, fy + fh - 3, fw, 3, tint(picHue[0]));
          K.ell(G, fx + fw * 0.68, fy + 2.4, 1.6, 1.6, tint(picHue[2]));
        }
      } else if (C.mode === 'fire') {
        // Brick hearth & mantel behind the basket (glow animates live in frame!)
        const br = ramp('#36181a #582824 #7c3c30 #a45640').map(tint);
        rect(G, 2, 10, 26, floorY - 10, br[1]);
        for (let y = 11; y < floorY - 1; y++) for (let x = 3; x < 27; x++) {
          const mortar = (y % 3 === 0) || ((x + (Math.floor(y / 3) & 1) * 3) % 6 === 0);
          bg[y * n + x] = mortar ? br[0] : br[1 + ((x + y) & 1)];
        }
        // Wooden mantel shelf + candle
        rect(G, 0, 8, 30, 3, tint(hx('#583020'))); rect(G, 0, 8, 30, 1, tint(hx('#844c32')));
        rect(G, 6, 4, 2, 4, hx('#f4ead2'));
        // Dark firebox opening
        rect(G, 6, 17, 18, floorY - 17, hx('#160a10'));
        K.glow(G, 15, 25, 28, mix(C.sun, W[2], 0.4), 5, 0.45);
      } else if (C.mode === 'rain') {
        // Twilight rainy window on the right + glowing bedside lamp on the left
        rect(G, 29, 3, 18, 22, hx('#182840'));
        for (let y = 4; y < 24; y++) for (let x = 30; x < 46; x++) bg[y * n + x] = y < 12 ? hx('#1c2e4a') : hx('#263e5c');
        rect(G, 29, 3, 18, 1, hx('#4a586e')); rect(G, 29, 24, 18, 1, hx('#4a586e'));
        rect(G, 29, 3, 1, 22, hx('#4a586e')); rect(G, 46, 3, 1, 22, hx('#4a586e'));
        rect(G, 37, 3, 1, 22, hx('#3a485e')); rect(G, 29, 13, 18, 1, hx('#3a485e'));
        // Glowing warm table lamp on the left
        K.glow(G, 5, 10, 30, mix(C.sun, W[2], 0.35), 5, 0.55);
        K.glow(G, 5, 10, 12, C.sun, 3, 0.35);
        for (let y = 4; y < 13; y++) {
          const w = 3.5 + (y - 4) * 0.5;
          for (let x = Math.round(5 - w); x <= Math.round(5 + w); x++) put(G, x, y, y < 5 ? hx('#fff2cc') : mix(hx('#ffca7a'), hx('#ff9842'), (y - 4) / 9));
        }
        rect(G, 4, 13, 2, floorY - 15, hx('#3a2624'));
      }

      // Rug
      K.ell(G, cx, 47, 27, 5, (x, y, nx, ny) => { const r = nx * nx + ny * ny; return r > 0.8 ? C.rug[2] : r > 0.72 ? C.rug[3] : (x + y) % 4 === 0 && r < 0.5 ? C.rug[2] : C.rug[1]; });
      K.ell(G, cx + 2, 49, 23, 2.6, (x, y) => mix(bg[y * n + x], C.rug[0], 0.6));

      // Basket handle behind pups (if wicker/rattan)
      const B = BK.r.map(tint);
      if (BK.handle) {
        for (let a = Math.PI; a <= TAU; a += 0.025) {
          const hx1 = cx + Math.cos(a) * 21.5, hy1 = rimY - 2 + Math.sin(a) * 23;
          const lit = Math.cos(a) < -0.2 ? B[3] : Math.cos(a) > 0.4 ? B[1] : B[2];
          put(G, hx1, hy1, lit); put(G, hx1, hy1 + 1, B[1]); put(G, hx1, hy1 - 1, B[0]);
        }
      }

      // Blanket helper
      const blanket = (x, y, dark) => {
        const tx = (x + seed) % 6, ty = y % 6;
        let c;
        if (blanketK === 'Tartan') c = tx < 2 && ty < 2 ? BL[3] : tx < 2 || ty < 2 ? BL[2] : BL[0];
        else if (blanketK === 'Gingham') c = tx < 3 && ty < 3 ? BL[0] : tx < 3 || ty < 3 ? BL[3] : BL[2];
        else if (blanketK === 'Quilt') c = BL[((Math.floor((x + seed) / 4) + Math.floor(y / 4)) & 3)];
        else c = ((x + y) & 1) ? BL[3] : BL[2];
        return mix(tint(c), C.tint[0], dark);
      };

      const inEll = (x, y, ex, ey) => { const a = (x + 0.5 - cx) / ex, b = (y + 0.5 - rimY) / ey; return a * a + b * b; };
      for (let y = rimY - ry - 2; y <= rimY + ry + 2; y++) for (let x = cx - rx - 2; x <= cx + rx + 2; x++) {
        if (x < 0 || x >= n || y < 0 || y >= n) continue;
        if (BK.style === 'crate') {
          if (x >= cx - 22 && x <= cx + 22 && y >= rimY - 3 && y <= rimY + 3) bg[y * n + x] = blanket(x, y, 0.42);
        } else if (inEll(x, y, rx - 1.5, ry - 1.2) < 1) {
          bg[y * n + x] = blanket(x, y, 0.45);
        }
      }

      // Front of basket or wooden crate
      const front = new Uint32Array(n * n), FR = { n, d: front };
      const botY = 48;
      if (BK.style === 'crate') {
        // Painted slatted wooden crate (distinct boxy silhouette!)
        for (let y = rimY + 1; y <= botY; y++) for (let x = cx - 23; x <= cx + 23; x++) {
          const slat = (y - rimY) % 4 === 0;
          const post = Math.abs(x - cx) > 19;
          const u = (x - cx) / 23;
          let k = post ? 3 : 2 + (u < -0.35 ? 1 : u > 0.45 ? -1 : 0);
          if (slat && !post) k = 0;
          if (y === rimY + 1) k = 4;
          if (y === botY || Math.abs(x - cx) === 23) k = 0;
          front[y * n + x] = B[cl(k, 0, 4)];
        }
        // Little stenciled heart in the center of the crate
        drawHeart(FR, cx, rimY + 7, tint(BK.stamp), tint(hx('#e47c70')), null);
      } else {
        const rimCol = (x, y, fh) => {
          const u = (x + 0.5 - cx) / rx, lit = -u * 0.5 + 0.35, tw = ((x + y * 2 + (fh ? 0 : 1)) % 4 + 4) % 4;
          return B[cl(Math.floor((lit + (tw === 0 ? 0.35 : tw === 3 ? -0.3 : 0)) * 3 + 1.5), 1, 4)];
        };
        for (let y = rimY - ry - 2; y <= rimY + ry + 2; y++) for (let x = cx - rx - 2; x <= cx + rx + 2; x++) {
          if (x < 0 || x >= n || y < 0 || y >= n) continue;
          const eo = inEll(x, y, rx + 1, ry + 1.4), ei = inEll(x, y, rx - 1.5, ry - 1.2);
          if (eo < 1 && ei >= 1) { const fh = y + 0.5 >= rimY; (fh ? front : bg)[y * n + x] = rimCol(x, y, fh); }
        }
        for (let y = rimY; y <= botY + 2; y++) for (let x = cx - rx - 1; x <= cx + rx + 1; x++) {
          const v = (y - rimY) / (botY - rimY), hw = rx + 0.6 - v * 2.6, u = (x + 0.5 - cx) / hw;
          if (Math.abs(u) > 1) continue;
          const top = rimY + (ry + 1.4) * Math.sqrt(Math.max(0, 1 - u * u)), bot = botY + 1.8 * Math.sqrt(Math.max(0, 1 - u * u));
          if (y + 0.5 < top || y > bot || front[y * n + x]) continue;
          const yy = y + 0.5 - top, row = Math.floor(yy / 3), ry3 = Math.floor(yy) - row * 3, j = Math.floor((x - cx + 2.5) / 5), sx = x - cx - j * 5;
          const over = ((j + row) & 1) === 0, bump = over ? 0 : Math.abs(sx) <= 0.5 ? -2 : Math.abs(sx) <= 1.5 ? -1 : 0;
          let k = 2 + (ry3 === 0 ? 1 : ry3 === 2 ? -1 : 0) + (u < -0.45 ? 1 : u > 0.55 ? -1 : 0) + bump;
          if (!over && Math.abs(sx) <= 0.5) k = ry3 === 1 ? 1 : 0;
          front[y * n + x] = B[cl(k, 0, 4)];
          if (y >= bot - 0.5 || Math.abs(u) > 0.95) front[y * n + x] = B[0];
        }
        if (BK.bow) {
          const bw = tint(BK.bow), bwh = mix(bw, WHITE, 0.35), bwd = mix(bw, ink, 0.4);
          rect(FR, cx - 3, rimY + 5, 2, 2, bw); rect(FR, cx + 2, rimY + 5, 2, 2, bw);
          put(FR, cx - 3, rimY + 5, bwh); put(FR, cx + 2, rimY + 5, bwh);
          rect(FR, cx - 1, rimY + 5, 3, 2, bwd); put(FR, cx, rimY + 5, bw);
          put(FR, cx - 1, rimY + 7, bw); put(FR, cx + 1, rimY + 7, bw);
          put(FR, cx - 2, rimY + 8, bw); put(FR, cx + 2, rimY + 8, bw);
        }
      }
      // Blanket corner hanging over front rim
      const foldX = g.home ? cx + 12 : cx + foldOff;
      for (let y = rimY + 3; y < rimY + 11; y++) {
        const w = 5 - (y - rimY - 3) * 0.5 + (y === rimY + 10 ? -1 : 0), x0 = foldX - w + (y - rimY) * 0.3;
        for (let x = Math.round(x0); x <= Math.round(foldX + w * 0.6); x++) if (x >= 0 && x < n) front[y * n + x] = blanket(x, y, (x - x0) < 1 ? 0.25 : 0);
      }
      const fm = new Uint8Array(n * n);
      for (let i = 0; i < n * n; i++) fm[i] = front[i] ? 1 : 0;
      for (let y = 1; y < n - 1; y++) for (let x = 1; x < n - 1; x++) {
        const i = y * n + x;
        if (!fm[i] && y > rimY && (fm[i - 1] || fm[i + 1] || fm[i + n])) front[i] = mix(B[0], ink, 0.5);
      }

      const frontOv = packOverlay(front);
      // ---------- standard puppy sprite ----------
      function pup(p, s) {
        F.d.fill(0);
        const Fu = p.C.fur, Mu = p.C.muz, hcx = 13, hcy = 10 + s.dy;
        ell(F, hcx, hcy + 9, 7, 5.5, (x, y, nx, ny) => tone5(nx, ny * 0.6 - 0.3, lx, Fu));
        if (p.C.patch) ell(F, hcx + p.eyePatch * 2.5, hcy + 10, 3.4, 2.6, p.C.patch[1]);
        else ell(F, hcx, hcy + 9, 2.8, 3.2, Mu[2]);
        ell(LH, hcx, hcy, p.hw, 6, (x, y, nx, ny) => {
          if (p.C.mask && ny > -0.25 && Math.abs(nx) < 0.7) return Mu[ny < 0.1 ? 2 : 1];
          return tone5(nx, ny, lx, Fu);
        });
        if (p.C.blaze) rect(LH, hcx - 1, hcy - 4, 2, 5, Mu[2]);
        if (p.C.patch) ell(LH, hcx + p.eyePatch * 3.2, hcy - 0.8, 2.8, 2.6, (x, y, nx, ny) => (ny < -0.4 ? p.C.patch[2] : p.C.patch[1]));
        if (p.C.brows) { rect(LH, hcx - 4, hcy - 3, 2, 1, Mu[1]); rect(LH, hcx + 2, hcy - 3, 2, 1, Mu[1]); }
        ell(LH, hcx, hcy + 3, 4, 2.9, (x, y, nx, ny) => (ny < -0.3 ? Mu[2] : nx * lx > 0.3 ? Mu[2] : Mu[1]));
        seam(F, LH, Fu[0]);

        // Eyes (with gaze tracking toward cursor or happy squint!)
        const ey = hcy - 1, eyeL = hcx - 4, eyeR = hcx + 2, eink = mix(ink, Fu[0], 0.2);
        const gx = s.lookX || 0;
        for (const ex of [eyeL, eyeR]) {
          if (s.eyes === 'happy') {
            put(F, ex, ey + 1, eink); put(F, ex + 1, ey, eink); put(F, ex + 2, ey + 1, eink);
          } else if (s.eyes === 'closed') {
            put(F, ex - 1, ey, eink); put(F, ex, ey + 1, eink); put(F, ex + 1, ey + 1, eink); put(F, ex + 2, ey, eink);
          } else if (s.eyes === 'half') {
            rect(F, ex, ey, 2, 1, Fu[1]); rect(F, ex, ey + 1, 2, 1, eink);
          } else {
            rect(F, ex, ey, 2, 2, eink);
            put(F, ex + (gx > 0 ? 1 : 0), ey, p.C.blueEye || hx('#f4f0ee'));
            if (s.eyes === 'wide') rect(F, ex, ey + 2, 2, 1, eink);
          }
        }
        // Nose & mouth
        const ny0 = hcy + 1;
        rect(F, hcx - 1, ny0, 3, 1, eink); put(F, hcx, ny0 + 1, eink); put(F, hcx - 1, ny0, mix(eink, WHITE, 0.35));
        if (s.yawn > 0.15) {
          const h = Math.round(1 + s.yawn * 2.4), mo = hx('#4a1420');
          rect(F, hcx - 1, ny0 + 3, 3, h, mo); put(F, hcx - 2, ny0 + 3, mo); put(F, hcx + 2, ny0 + 3, mo);
          rect(F, hcx - 1, ny0 + 2 + h, 3, 1, hx('#e2687a'));
        } else {
          const ml = mix(Mu[0], eink, 0.35); put(F, hcx, ny0 + 2, ml); put(F, hcx - 1, ny0 + 3, ml); put(F, hcx + 1, ny0 + 3, ml);
          if (s.tongue) { rect(F, hcx, ny0 + 3, 2, 2, hx('#ee7a8a')); put(F, hcx, ny0 + 4, hx('#c45468')); }
        }
        // Ears: upright triangular for Corgi/Husky, floppy for others
        const earC = p.C.patch ? p.C.patch : [Fu[0], Fu[Math.max(1, 1 + p.C.ear)], Fu[2 + Math.max(0, p.C.ear)]];
        for (const side of [-1, 1]) {
          if (p.C.pointy) {
            const lift = s.earUp * 1.4;
            for (let q = 0; q < 5; q++) {
              const w = Math.max(0, 2 - Math.floor(q * 0.55));
              const ex = Math.round(hcx + side * (4.2 + q * 0.45)), ey2 = Math.round(hcy - 4 - q - lift);
              for (let dx = -w; dx <= w; dx++) put(LE, ex + dx, ey2, Math.abs(dx) === w ? earC[0] : (dx === 0 && q < 3 ? hx('#d8888a') : earC[2]));
            }
          } else {
            const cock = s.tilt === side ? 1 : 0, lift = Math.min(1, s.earUp + cock * 0.8), len = p.earLen * 1.25 * (1 - lift * 0.35);
            const ex = hcx + side * (p.hw - 0.9 + lift * 1.4), ey2 = hcy - 1.6 + len * 0.55 - lift * 3;
            ell(LE, ex, ey2, 2.3, len, (x, y, nx, ny) => (nx * side > 0.4 || ny > 0.65 ? earC[0] : (side * lx > 0 ? earC[2] : earC[1])));
            if (cock) ell(LE, ex - side * 0.6, ey2 + 0.5, 1.1, len * 0.55, hx('#c87a7a'));
          }
        }
        seam(F, LE, Fu[0]);
      }

      // Draw the stolen toy held by the chewer
      function drawToy(hx0, hy0, a, dir) {
        const L = SC;
        if (toyK === 'Rubber Bone') {
          const b1 = tint(hx('#f4c848')), b2 = tint(hx('#ffe88c')), b0 = tint(hx('#b88424'));
          const sx = Math.round(hx0), sy = Math.round(hy0 + Math.sin(a * 3));
          rect(L, sx - 5, sy - 1, 11, 3, b1); rect(L, sx - 4, sy - 1, 9, 1, b2);
          for (const ex of [-6, 6]) for (const ey of [-2, 1]) { rect(L, sx + ex - 1, sy + ey, 2, 2, b1); put(L, sx + ex - 1, sy + ey, b2); }
          put(L, sx - 5, sy + 1, b0); put(L, sx + 5, sy + 1, b0);
        } else if (toyK === 'Rope Knot') {
          const r1 = tint(hx('#d85046')), r2 = tint(hx('#f0d8a8')), r3 = tint(hx('#386898'));
          const sway = Math.sin(a * 4) * 2.5;
          tube(L, [hx0, hy0 - 1], [hx0 + dir * 3 + sway * 0.5, hy0 + 4], [hx0 + dir * 5 + sway, hy0 + 9], u => 1.8 - u * 0.3, (u) => (Math.floor(u * 10) % 3 === 0 ? r1 : Math.floor(u * 10) % 3 === 1 ? r2 : r3), 8);
          ell(L, hx0 + dir * 3 + sway * 0.5, hy0 + 4, 2.5, 2.2, r2);
          for (let k = -2; k <= 2; k++) put(L, hx0 + dir * 5 + sway + k, hy0 + 10 + (k & 1), r2);
        } else if (toyK === 'Red Ball') {
          const bx = hx0 + dir * 2, by = hy0 + 2 + Math.sin(a * 4) * 1.5;
          const ballR = ramp('#6a1822 #b02832 #e04648 #f88274 #ffd0c0').map(tint);
          ell(L, bx, by, 4.2, 4.2, (x, y, nx, ny) => tone5(nx, ny, lx, ballR));
          put(L, bx - 1.5, by - 1.5, WHITE);
        } else {
          // Plush slipper
          const ca = Math.cos(a), sa = Math.sin(a), sc = 1.1;
          for (let y = Math.floor(hy0 - 5); y < hy0 + 15; y++) for (let x = Math.floor(hx0 - 14); x < hx0 + 14; x++) {
            const dx = (x + 0.5 - hx0) / sc, dy = (y + 0.5 - hy0) / sc;
            const u = dir * dx * ca + dy * sa, v = -(-dir * dx * sa + dy * ca);
            if (u < -1 || u > 11.5) continue;
            let c = 0;
            if (v >= -1.5 && v < -0.4) c = u < 0 || u > 11 ? hx('#8a6a4a') : hx('#c8a47a');
            else if (v >= -0.4) {
              const top = u < 4 ? 2.2 : 1.6 + 2.4 * Math.sqrt(Math.max(0, 1 - Math.pow((u - 7.6) / 4.4, 2)));
              if (v < top) c = u > 0.5 && u < 4 && v > 0.9 ? (v > 1.7 ? WHITE : slipPick[0]) : v > top - 1 ? slipPick[3] : u > 9.5 ? slipPick[1] : slipPick[2];
              if (u >= 3.6 && u < 4.6 && v < top && v > 0.6) c = WHITE;
            }
            const pu = u - 7.6, pv = v - 3.8;
            if (pu * pu + pv * pv < 4.4) c = pv > 0.4 || pu < -0.6 ? WHITE : hx('#e2d6d6');
            if (c) put(L, x, y, c);
          }
        }
        commitBox(g, L, hx0 - 16, hy0 - 6, hx0 + 16, hy0 + 16, ink);
      }

      const treats = []; // [tTap, tx, ty, targetPup]
      return (t) => {
        d.set(bg);
        for (const tp of g.input.taps()) {
          const tx = (flip ? 1 - tp.x : tp.x) * n, ty = tp.y * n;
          let best = pups[0];
          for (const p of pups) if (Math.abs(p.x - tx) < Math.abs(best.x - tx)) best = p;
          treats.push([t, tx, ty, best]);
        }
        const dragging = g.input.down && g.input.inside;
        const mx = (flip ? 1 - g.input.x : g.input.x) * n, my = g.input.y * n;

        // Live room atmosphere (fireplace flames / porch petals / rainy window streaks)
        if (C.mode === 'fire') {
          const f1 = Math.sin(t * 7), f2 = Math.cos(t * 11);
          K.ell(g, 15, 29, 6 + f1 * 0.8, 4.5 + f2 * 0.8, hx('#e86426'));
          K.ell(g, 15 + f2, 29, 3.8, 3.4 + f1 * 0.6, hx('#ffb442'));
          K.ell(g, 15, 30, 2, 2, hx('#fff0b0'));
          // Candle flame on mantel
          put(g, 6 + (f1 > 0 ? 1 : 0), 3, hx('#ffda70')); put(g, 6, 2, hx('#fff4cc'));
        } else if (C.mode === 'rain') {
          for (let k = 0; k < 8; k++) {
            const ph = fr(t * 1.6 + k * 0.31);
            const rx1 = 31 + ((k * 5 + Math.floor(t * 2)) % 14), ry1 = 4 + ph * 19;
            put(g, rx1, ry1, hx('#7aa4c8')); put(g, rx1 - 1, ry1 + 1, hx('#567ca0'));
          }
        } else if (C.mode === 'porch') {
          for (let k = 0; k < 5; k++) {
            const ph = fr(t * 0.35 + k * 0.21);
            const px = (k * 11 + ph * 22) % n, py = 2 + ph * 26;
            put(g, px, py, k & 1 ? hx('#ffccd8') : hx('#fff0cc'));
          }
        }

        // Compute each pup's pose
        const S = pups.map(p => {
          const s = { dy: 0, dx: 0, eyes: 'open', yawn: 0, tongue: false, earUp: 0, tilt: 0, wag: true, chew: 0, lookX: 0, petted: false };
          const blinkU = fr((t + p.ph) / 4.3); if (blinkU < 0.04) s.eyes = 'closed';
          if (p.role === 'sleep') {
            const u = (t + 1.2) % 18;
            if (u < 1.5) s.eyes = blinkU < 0.04 ? 'closed' : 'open';
            else if (u < 3.4) { s.yawn = Math.sin((u - 1.5) / 1.9 * Math.PI); s.eyes = 'closed'; s.dy = -Math.round(s.yawn); }
            else if (u < 5.4) { s.eyes = fr(u * 0.9) < 0.3 ? 'closed' : 'half'; s.dy = Math.round(ease((u - 3.4) / 2) * 3); }
            else if (u < 16.5) { s.eyes = 'closed'; s.dy = 3 + (Math.sin(t * TAU / 3.4) > 0.3 ? 1 : 0); s.wag = false; }
            else { s.eyes = u < 17.2 ? 'half' : 'open'; s.dy = Math.round(3 * (1 - ease((u - 16.5) / 1.4))); }
            if (u >= 5.4 && u < 16.5) s.wag = false;
          } else if (p.role === 'chew') {
            const burst = fr((t + p.ph) / 3.6) < 0.62;
            s.dy = 2; s.eyes = burst ? 'half' : s.eyes; s.chew = burst ? Math.sin(t * 15) : Math.sin(t * 2) * 0.2;
            s.dx = Math.round(s.chew); s.tilt = burst ? 0 : (Math.sin(t * 0.8 + p.tilt) > 0.6 ? 1 : 0);
          } else if (p.role === 'bounce') {
            const u = fr((t + p.ph) / 2.6), hop = u < 0.35 ? Math.sin(u / 0.35 * Math.PI) : 0;
            s.dy = -Math.round(hop * 4); s.earUp = hop * 0.8; s.tongue = true;
            s.tilt = Math.sin(t * 0.7 + p.tilt) > 0.5 ? -1 : 0;
          } else {
            s.tongue = Math.sin(t * 0.9 + p.ph) > -0.2; s.tilt = Math.sin(t * 0.55 + p.tilt) > 0.3 ? (p.tailSide < 0 ? 1 : -1) : 0;
            s.dy = Math.sin(t * TAU / 1.4 + p.ph) > 0.6 ? -1 : 0;
          }
          // Tap: tossed treat / pop up!
          for (const [tt, , , tp] of treats) if (tp === p && t - tt >= 0 && t - tt < 2.0) {
            const u = (t - tt) / 2.0, up = u < 0.22 ? ease(u / 0.22) : 1 - ease((u - 0.55) / 0.45);
            s.dy = Math.round(-6 * up + (1 - up) * s.dy); s.earUp = Math.max(s.earUp, up);
            s.eyes = u > 0.25 && u < 0.7 ? 'happy' : 'wide'; s.yawn = 0; s.tongue = up > 0.4; s.wag = true; s.tilt = 0;
          }
          // Drag: gaze follows dangling toy, or happy squint when petted directly!
          if (dragging) {
            s.lookX = mx > p.x + 2 ? 1 : mx < p.x - 2 ? -1 : 0;
            s.wag = true; s.yawn = 0;
            if (Math.hypot(mx - p.x, my - (p.y + s.dy)) < 8.5) {
              s.eyes = 'happy'; s.petted = true; s.dy = Math.min(s.dy, -1); s.earUp = Math.max(s.earUp, 0.5); s.tongue = true;
            } else {
              s.earUp = Math.max(s.earUp, 0.65); s.dy = Math.min(s.dy, -2); s.tilt = s.lookX;
            }
          }
          return s;
        });

        pups.forEach((p, i) => { if (p.role === 'bounce' && S[i].dy <= -3) for (const j of [i - 1, i + 1]) if (pups[j] && pups[j].role !== 'chew') S[j].dx += j < i ? -1 : 1; });

        // Wagging tails (bounded commit)
        const LT = SC;
        pups.forEach((p, i) => {
          if (!S[i].wag || p.role === 'chew') return;
          const sp = dragging ? p.wagSp * 1.6 : p.wagSp;
          const a = Math.sin(t * sp + p.ph) * 0.65, bx = p.x + p.tailSide * 8 + S[i].dx, by = p.y + 6;
          const ex = bx + p.tailSide * 2.5 + Math.sin(a) * 4, ey = by - 9 + Math.abs(a) * 2;
          tube(LT, [bx, by], [bx + p.tailSide * 3, by - 4], [ex, ey], u => 1.7 - u * 0.8, (u, ny, nx) => (nx * lx > 0.2 ? p.C.fur[3] : u > 0.8 && p.C.patch ? p.C.fur[3] : p.C.fur[2]), 8);
        });
        commitBox(g, LT, 0, 12, n - 1, 36, ink);

        // Pups back-to-front
        const order = pups.map((p, i) => i).sort((a, b) => (pups[b].back - pups[a].back) || (pups[a].role === 'chew') - (pups[b].role === 'chew'));
        for (const i of order) { const p = pups[i], s = S[i]; pup(p, s); paste(g, F, p.x - 13 + s.dx, p.y - 10, false, ink); }

        // Basket front
        blitOverlay(d, frontOv);

        // All paws batched into ONE bounded commit
        const LP = SC;
        pups.forEach((p, i) => {
          const s = S[i]; if (s.dy < -2) return;
          const u = (p.x - cx) / (rx + 1);
          const ry0 = BK.style === 'crate' ? rimY + 1.2 : rimY + (ry + 1.4) * Math.sqrt(Math.max(0, 1 - u * u)) - 1.2;
          for (const side of [-1, 1]) {
            const M = p.C.patch ? p.C.fur : p.C.muz;
            ell(LP, p.x + s.dx + side * 3.5, ry0, 2.6, 1.7, (xx, yy, nx, ny) => (ny < -0.1 ? M[2] : M[1]));
            put(LP, p.x + s.dx + side * 3.5 + 0.5, ry0 + 0.6, M[0]);
            put(LP, p.x + s.dx + side * 3.5 - 1, ry0 + 0.6, M[0]);
          }
        });
        commitBox(g, LP, 0, rimY - 3, n - 1, rimY + 10, ink);

        // Stolen toy held by chewer
        const ch = pups.find(p => p.role === 'chew');
        if (ch) {
          const i = pups.indexOf(ch), s = S[i], dir = Math.abs(ch.x - cx) < 3 ? (seed & 1 ? 1 : -1) : ch.x < cx ? 1 : -1;
          drawToy(ch.x + s.dx - dir * 2 + (dir < 0 ? 1 : 0), ch.y + s.dy + 6, 0.18 + s.chew * 0.16, dir);
        }

        // Tossed biscuit treats, crumbs & floating hearts on tap
        for (let ti = 0; ti < treats.length; ti++) {
          const [tt, tx, ty, tp] = treats[ti], dt0 = t - tt;
          if (dt0 < 0 || dt0 > 1.9) continue;
          if (dt0 < 0.36) {
            const u = dt0 / 0.36;
            const bx = tx + (tp.x - tx) * u, by = Math.min(ty, 10) + (tp.y - 6 - Math.min(ty, 10)) * u - Math.sin(u * Math.PI) * 7;
            rect(g, Math.round(bx - 1), Math.round(by), 3, 2, hx('#e8b264'));
            put(g, Math.round(bx - 2), Math.round(by), hx('#f8d894')); put(g, Math.round(bx + 2), Math.round(by), hx('#f8d894'));
          } else {
            const u = (dt0 - 0.36) / 1.54;
            if (u < 0.45) {
              for (let k = 0; k < 4; k++) {
                const ang = (k - 1.5) * 0.8, r = u * 14;
                put(g, tp.x + Math.cos(ang) * r, tp.y - 6 - Math.sin(u * Math.PI) * 5 + k, hx('#f4cc7c'));
              }
            }
            drawHeart(g, tp.x + Math.sin(u * 5 + ti) * 2, tp.y - 11 - u * 8, hx('#f06884'), hx('#ffc0ce'), ink);
          }
        }

        // Dragging: dangling star squeaky toy + petting hearts
        if (dragging) {
          X.line(g, mx, Math.max(0, my - 10), mx, my - 2, hx('#f2e4c8'));
          drawSpark(g, mx, my, hx('#ffba42'), hx('#fff4b8'), 2);
          pups.forEach((p, i) => {
            if (S[i].petted) drawHeart(g, p.x + Math.sin(t * 5) * 2, p.y - 11 - fr(t * 1.4) * 5, hx('#f06884'), hx('#ffc0ce'), ink);
          });
        }

        // Rare Find overlays on Puppy Basket
        if (rf.tier === 1) {
          // Rare · Silk Bow: plump crimson ribbon bow + gold charm tag on basket rim
          const bx = cx, by = rimY + 6, sw = Math.sin(t * 3.2) > 0 ? 1 : 0;
          rect(g, bx - 5, by - 2, 11, 5, ink);
          rect(g, bx - 4, by - 1, 3, 3, hx('#d82c42')); put(g, bx - 3, by - 1, hx('#ff7a8c'));
          rect(g, bx + 2, by - 1, 3, 3, hx('#d82c42')); put(g, bx + 3, by - 1, hx('#ff7a8c'));
          rect(g, bx - 1, by - 1, 3, 3, hx('#f2c23c')); put(g, bx, by, hx('#fff4b4'));
          X.line(g, bx - 1, by + 2, bx - 3 - sw, by + 6, hx('#b82034'));
          X.line(g, bx + 1, by + 2, bx + 3 + sw, by + 6, hx('#d82c42'));
          if ((Math.floor(t * 4) % 4) === 0) drawSpark(g, bx, by - 2, hx('#ffd654'), WHITE, 1);
        } else if (rf.tier === 2) {
          // Secret · Sleeping Kitten curled snugly in the lower corner with drifting Zs
          const kx = 6, ky = n - 7, br = Math.sin(t * 2.1) > 0.35 ? -1 : 0;
          K.ell(g, kx + 2, ky + 1, 5.2, 3.6, ink);
          K.ell(g, kx + 2, ky + 1 + br * 0.3, 4.2, 2.8, (x, y, nx, ny) => ny < -0.2 ? hx('#f2a856') : ((x & 1) ? hx('#c86c28') : hx('#e28a3c')));
          put(g, kx - 1, ky - 2, hx('#e28a3c')); put(g, kx + 1, ky - 2, hx('#e28a3c')); // tiny ears
          put(g, kx, ky, ink); put(g, kx + 1, ky, hx('#f494a4')); // closed eye & pink nose
          const zu = fr(t * 0.55);
          const zx = Math.round(kx + 2 + Math.sin(zu * 5) * 1.5), zy = Math.round(ky - 4 - zu * 9);
          put(g, zx, zy, hx('#fff4cc')); put(g, zx + 1, zy, hx('#fff4cc')); put(g, zx, zy + 1, hx('#ffe294'));
        }

        if (flip) mirror(g);
      };
    },
  });

  // ================================================================================
  // 2. HAMSTER WHEEL
  // ================================================================================
  const HAMS = {
    Golden: { fur: ramp('#5e2c16 #9c5626 #d48a3a #eeb25c #fcd894'), belly: ramp('#c4a884 #eadcc0 #fff6e6') },
    Cream:  { fur: ramp('#7a5e4a #b0927a #d8bea0 #ecdcc0 #fff4e2'), belly: ramp('#cbb8a6 #ece2d6 #fffaf2') },
    Dove:   { fur: ramp('#3a3644 #5e5a6c #8a8698 #b0aec0 #d8d8e4'), belly: ramp('#b4b0bc #dedce4 #f8f8fc') },
    Panda:  { fur: ramp('#8a8290 #bab2b6 #dcd4d0 #eee8e2 #fffaf4'), belly: ramp('#bab2b6 #e6e0da #fffaf4'), patch: ramp('#141018 #241e28 #3a3440') },
    Calico: { fur: ramp('#8a7e84 #c4b8b8 #e4dcd4 #f4eee6 #fffcf6'), belly: ramp('#c4b8b4 #eae2dc #fffaf4'), patch: ramp('#241c24 #5e3824 #cc7a34'), calico: true },
  };
  const HROOM = {
    Lamp:       { wall: ramp('#1a1428 #261c36 #362848 #4c3656 #6a4a60'), bar: ramp('#4a4660 #8a8aa2 #d8d4e0'), glow: hx('#ffb868'), src: hx('#fff0c8'), tint: [hx('#241a40'), 0.12], ink: hx('#0c0814'), mode: 'lamp' },
    Morning:    { wall: ramp('#445066 #5c6a84 #7a8aa2 #9caac0 #c2ccd8'), bar: ramp('#545a6c #949cac #e4e8f0'), glow: hx('#fff2d0'), src: hx('#fffaf0'), tint: [hx('#4a5a78'), 0.08], ink: hx('#141a26'), mode: 'morning' },
    Nightlight: { wall: ramp('#080c1c #0e1428 #141e36 #1c2a46 #2a3a58'), bar: ramp('#1e2640 #4a5878 #8ea0c4'), glow: hx('#ffcc7a'), src: hx('#fff4d4'), tint: [hx('#141e44'), 0.22], ink: hx('#04060e'), mode: 'night' },
  };
  const WHEELS = {
    Teal:         ramp('#12363e #1e525c #2e767c #4c9c9a #86ccc2'),
    'Cedar Wood': ramp('#3a2012 #643a20 #925c32 #be884c #e6ba78'),
    Coral:        ramp('#541c26 #883238 #ba524e #de7e68 #f6b090'),
    Sky:          ramp('#183054 #264c80 #3c70a8 #6498cc #a0c8ec'),
  };
  const BEDS = {
    Shavings:     ramp('#5a3e22 #8a6a3c #b8945e #dcbc84 #f4dcaa'),
    'Paper Puff': ramp('#6a6470 #9a94a0 #c6c0c8 #e4e0e4 #fcfaf8'),
    'Meadow Hay': ramp('#4a4420 #74682e #a69442 #ceb860 #ecd88c'),
  };

  add({
    name: 'Hamster Wheel', countTraits: ["Coat","Wheel","Rare Find"], seed: 0, sizes: [50], fps: 12,
    interactive: 'Tap to drop sunflower seeds (the hamster dashes to stuff its cheeks!) or tap the wheel for turbo spin; hold & drag to lure it with a treat.',
    recipe: 'A hamster habitat close up — wire cage, naturalistic glass tank, habitrail tube castle, or timber attic hutch — with a round hamster sprinting in its wheel, stuffing its cheeks with seeds, and burrowing in the bedding. Tap to drop seeds or turbo-spin the wheel; hold and drag to lure it along the bedding.',
    make(R, U, g) {
      const { n, d } = g;
      const leg = legOf(g, 'Hamster Wheel', ['Dynamo Lab', 'Astro Capsule', 'Mecha-Steel Rig']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');

      // Standard rolls (always consumed identically)
      const seed = R.int(1, 9999);
      const habK = pickH(R, g, 'Wire Cage', [['Wire Cage', 36], ['Glass Tank', 24], ['Tube Castle', 22], ['Attic Hutch', 18]]);
      const coatK = pickH(R, g, 'Golden', [['Golden', 34], ['Cream', 22], ['Panda', 20], ['Dove', 14], ['Calico', 10]]);
      const lightK = pickH(R, g, 'Lamp', [['Lamp', 36], ['Morning', 32], ['Nightlight', 32]]);
      const wheelK = pickH(R, g, 'Teal', [['Teal', 30], ['Cedar Wood', 26], ['Coral', 24], ['Sky', 20]]);
      const bedK = pickH(R, g, 'Shavings', [['Shavings', 40], ['Paper Puff', 30], ['Meadow Hay', 30]]);
      const flip = g.home ? false : R.bool(0.45);
      const wxR = R.int(16, 19), bowlXR = R.int(37, 40), bottleXR = R.int(42, 45);
      const bowlCR = R.pick([ramp('#5a2a3a #9a4a5a #d47a84 #f4b0b0'), ramp('#2a4a5a #3e7088 #64a0b8 #a8d4e0'), ramp('#5a4a2a #8e7440 #c4a460 #ecd898')]);
      const ph0R = R.range(0, 26);

      const HM = 26, F = canvas(HM), SC = canvas(n);

      // Shared hamster sprite builder (customizable for standard & legendaries)
      function drawHamSprite(fur, belly, patch, calico, ink, pnk, pk2, lx, st, extra) {
        F.d.fill(0);
        const bx = 12, by = 13 + st.bob, rx = st.run ? 8.6 : 7.8, ry = st.run ? 5.6 : 6.2;
        const fp = st.feet;
        for (const [fx, ph] of [[bx + 4, 0], [bx - 5, 1], [bx + 2, 1], [bx - 3, 0]]) {
          const o = fp ? Math.round(Math.sin(fp + ph * Math.PI) * 1.6) : 0;
          rect(F, fx + o, by + ry - 1, 2, 2, ph ? pk2 : pnk); put(F, fx + o + (o > 0 ? 1 : 0), by + ry, pk2);
        }
        K.ell(F, bx, by, rx, ry, (x, y, nx, ny) => {
          let c = tone5(nx, ny, lx, fur);
          if (patch) {
            if (calico) {
              if (nx < -0.15 && ny < 0.2) c = patch[2];
              else if (nx > 0.1 && ny < -0.25) c = patch[0];
            } else if (nx < -0.05 || (ny < -0.35 && nx < 0.45)) {
              c = tone5(nx, ny, lx, [0, patch[0], patch[1], patch[2], patch[2]]);
            }
          }
          if (ny > 0.25 && nx > -0.55) c = ny > 0.6 ? belly[0] : nx > 0.3 ? belly[2] : belly[1];
          return c;
        });
        const ck = st.cheeks;
        K.ell(F, bx + rx - 3.8 - ck * 0.5, by + 2, 2.8 + ck * 2.2, 2.4 + ck * 1.8, (x, y, nx, ny) => (ny < -0.4 ? fur[3] : nx > 0.2 ? belly[2] : belly[1]));
        const ex = bx + 1.5, ey = by - ry + (st.run ? 0.8 : 0);
        K.ell(F, ex, ey, 2.3, 2, (x, y, nx, ny) => (nx < -0.2 ? (patch ? patch[1] : fur[1]) : nx > 0.5 ? fur[2] : pnk));
        const eyx = Math.round(bx + rx - 4.5), eyy = by - 2;
        rect(F, eyx, eyy, 2, 2, ink); put(F, eyx + 1, eyy, WHITE);
        if (st.blink) rect(F, eyx, eyy, 2, 1, fur[2]);
        const nx0 = bx + Math.round(rx) - 1, ny0 = by - 1;
        put(F, nx0, ny0, pnk); put(F, nx0 + 1, ny0, pnk); put(F, nx0 + 1, ny0 + 1, pk2);
        if (st.wh) { put(F, nx0 + 2, ny0 - 1, fur[4]); put(F, nx0 + 2, ny0 + 1, fur[4]); }
        if (extra) extra(F, bx, by, rx, ry, eyx, eyy);
      }

      // ========================================================================
      // LEGENDARY EDITIONS FOR HAMSTER WHEEL
      // ========================================================================
      if (leg) {
        const LR = leg.R;
        const lSeed = LR.int(1, 9999);
        const lCoat = wpick(LR, [['Golden', 4], ['Cream', 3], ['Panda', 3]]);

        // ---------------- LEG 0: DYNAMO LAB ----------------
        if (leg.id === 0) {
          const arcK = wpick(LR, [['Tesla Blue', 4], ['Amber Filament', 3], ['Plasma Violet', 3]]);
          const gaugeK = wpick(LR, [['Dial Meter', 4], ['Nixie Tubes', 3], ['Oscilloscope', 3]]);
          const gearK = wpick(LR, [['Goggled', 4], ['Static Fluff', 3], ['Tin Helmet', 3]]);
          T(g, 'Arc', arcK); T(g, 'Gauge', gaugeK); T(g, 'Gear', gearK); T(g, 'Coat', lCoat);

          const AR = {
            'Tesla Blue':     { a: ramp('#1e5298 #4698e8 #94dcff #eefaff'), wall: ramp('#0c1020 #141c32 #1e2a46 #2c3c5c'), ink: hx('#080c18') },
            'Amber Filament': { a: ramp('#8c3c10 #d87a24 #ffb84a #fff2b4'), wall: ramp('#181018 #261822 #38242c #4e343a'), ink: hx('#100a10') },
            'Plasma Violet':  { a: ramp('#5e1c8e #9c42d8 #d884ff #f8dcff'), wall: ramp('#120c22 #1e1436 #2c204c #3e2e66'), ink: hx('#0c0818') },
          }[arcK];
          const cop = ramp('#4a2212 #7e3e1c #b8662e #e2964e #ffd088');
          const HC = HAMS[lCoat], fur = HC.fur, belly = HC.belly, patch = HC.patch, ink = AR.ink, lx = 0.6;
          const wx = 17, wy = 22, wr = 15;

          const bg = new Uint32Array(n * n), G = { n, d: bg };
          // Dark riveted workshop wall + wooden bench
          for (let y = 0; y < 40; y++) for (let x = 0; x < n; x++) {
            const panel = (x % 16 === 0 || y % 14 === 0) ? 0 : 1;
            bg[y * n + x] = AR.wall[cl(panel + (x > 26 ? 1 : 0), 0, 3)];
          }
          for (let y = 40; y < n; y++) for (let x = 0; x < n; x++) bg[y * n + x] = y === 40 ? cop[2] : y === 41 ? cop[1] : hx('#221614');
          // Copper busbar wiring from dynamo hub to right-hand Tesla coil & panel
          for (let x = wx; x <= 42; x++) { bg[38 * n + x] = cop[2]; bg[39 * n + x] = cop[0]; }
          // Instrument panel top-right (3 distinct gauges!)
          rect(G, 33, 3, 15, 13, hx('#161824')); rect(G, 32, 2, 17, 1, cop[2]); rect(G, 32, 16, 17, 1, cop[1]);
          rect(G, 32, 2, 1, 15, cop[2]); rect(G, 48, 2, 1, 15, cop[1]);
          // Tesla coil tower lower-right
          rect(G, 40, 26, 6, 14, cop[1]);
          for (let y = 27; y < 39; y += 2) rect(G, 39, y, 8, 1, cop[3]);
          K.ell(G, 43, 24, 4.2, 2.2, (x, y, nx, ny) => (ny < 0 ? cop[4] : cop[2]));
          // Dynamo A-frame stand
          for (let k = 0; k < 7; k++) { put(G, wx - 1 - k * 0.7, wy + wr - 2 + k, cop[2]); put(G, wx + 1 + k * 0.7, wy + wr - 2 + k, cop[3]); }

        // Precomputed polar wheel tables for zero Math.hypot/Math.atan2 in frame!
          const wtDyn = wheelTable(n, wx, wy, wr + 0.3);
          const surges = [];
          return (t) => {
            d.set(bg);
            for (const tp of g.input.taps()) surges.push([t, tp.x * n, tp.y * n]);
            const dragging = g.input.down && g.input.inside;
            const mx = g.input.x * n, my = g.input.y * n;

            let boost = 0;
            for (const [st] of surges) if (t - st >= 0 && t - st < 1.8) boost = Math.max(boost, 1 - (t - st) / 1.8);
            if (dragging) boost = Math.max(boost, 0.85);
            const speed = 1 + boost * 1.4;
            const ang = t * 5.8 * speed;

            // Glowing aura around Tesla coil
            K.glow(g, 43, 23, 10 + boost * 5, AR.a[1], 3, 0.4 + boost * 0.25);

            // Live instrument gauge
            if (gaugeK === 'Dial Meter') {
              ell(g, 40, 11, 6, 4.6, hx('#2a2838'));
              for (let a = -2.6; a <= -0.5; a += 0.35) put(g, 40 + Math.cos(a) * 4.8, 12 + Math.sin(a) * 4.2, a > -1.2 ? AR.a[2] : cop[4]);
              const na = -2.4 + (0.65 + boost * 0.8 + Math.sin(t * 9) * 0.12);
              X.line(g, 40, 12, 40 + Math.cos(na) * 4.5, 12 + Math.sin(na) * 4, AR.a[3]);
              put(g, 40, 12, cop[4]);
            } else if (gaugeK === 'Nixie Tubes') {
              for (let k = 0; k < 3; k++) {
                rect(g, 35 + k * 4, 5, 3, 9, hx('#221a28'));
                const h = Math.min(7, 3 + Math.round((speed + Math.sin(t * 8 + k) * 0.4) * 2.2));
                rect(g, 36 + k * 4, 13 - h, 1, h, AR.a[2]);
                put(g, 36 + k * 4, 13 - h, AR.a[3]);
              }
            } else {
              for (let x = 34; x < 47; x++) {
                const wy2 = Math.round(9.5 + Math.sin(x * 0.7 - t * 14 * speed) * (2 + boost * 2.5));
                put(g, x, wy2, AR.a[2]); put(g, x, wy2 - 1, AR.a[1]);
              }
            }

            // Copper dynamo wheel (fast polar table)
            for (let k = 0; k < wtDyn.len; k++) {
              const r = wtDyn.r[k], a = wtDyn.a[k] - ang, lit = wtDyn.lit[k];
              let c;
              if (r > wr - 2) c = cop[cl(Math.floor(2 + lit * 1.6 + ((Math.floor((a / TAU) * 28) & 1) ? 0.5 : -0.4)), 0, 4)];
              else if (r > wr - 3.2) c = ((Math.floor((a / TAU) * 16) & 1) ? AR.a[2] : cop[0]);
              else { const sp = fr(a / TAU * 6); c = sp < 0.14 ? cop[2] : sp < 0.2 ? cop[3] : AR.wall[1]; }
              if (r < 2.6) c = r < 1.2 ? AR.a[3] : cop[4];
              d[wtDyn.idx[k]] = c;
            }

            // Hamster sprinting inside dynamo with mad-scientist gear
            const st = { run: true, feet: t * 24 * speed, bob: Math.round(Math.sin(t * 24 * speed)) & 1, cheeks: 0.2, wh: true, blink: false };
            drawHamSprite(fur, belly, patch, false, ink, hx('#e88a94'), hx('#b85a6a'), lx, st, (F2, bx, by, rx, ry, eyx, eyy) => {
              if (gearK === 'Goggled') {
                rect(F2, eyx - 1, eyy - 1, 4, 3, cop[3]); rect(F2, eyx, eyy, 2, 1, AR.a[3]);
              } else if (gearK === 'Tin Helmet') {
                K.ell(F2, bx + 2, by - ry + 1, 4.5, 2.4, (x, y, nx, ny) => (ny < -0.2 ? cop[4] : cop[2]));
                put(F2, bx + 2, by - ry - 2, AR.a[3]);
              } else if (fr(t * 8) < 0.6) {
                put(F2, bx - 4, by - ry - 1, AR.a[3]); put(F2, bx + 1, by - ry - 2, AR.a[2]);
              }
            });
            paste(g, F, wx - 12, wy + wr - 21, false, ink);

            // Crackling lightning arcs from Tesla coil to wheel & cursor!
            const targetX = dragging ? mx : wx + wr - 1, targetY = dragging ? my : wy - 2;
            const segs = 6;
            let px = 43, py = 22;
            for (let k = 1; k <= segs; k++) {
              const u = k / segs;
              const jx = k === segs ? 0 : (K.hash(k, Math.floor(t * 12), lSeed) - 0.5) * (5 + boost * 4);
              const jy = k === segs ? 0 : (K.hash(k + 9, Math.floor(t * 12), lSeed) - 0.5) * (5 + boost * 4);
              const nx2 = 43 + (targetX - 43) * u + jx, ny2 = 22 + (targetY - 22) * u + jy;
              X.line(g, px, py, nx2, ny2, AR.a[2]);
              put(g, nx2, ny2, AR.a[3]);
              px = nx2; py = ny2;
            }
            for (const [st0, sx, sy] of surges) if (t - st0 >= 0 && t - st0 < 1.2) {
              const u = (t - st0) / 1.2;
              for (let k = 0; k < 5; k++) {
                const a = k * 1.25 + u * 4, r = 2 + u * 10;
                drawSpark(g, sx + Math.cos(a) * r, sy + Math.sin(a) * r, AR.a[2], AR.a[3], 1);
              }
            }
          };
        }

        // ---------------- LEG 1: ASTRO CAPSULE ----------------
        if (leg.id === 1) {
          const orbitK = wpick(LR, [['Ringed Giant', 4], ['Blue Horizon', 3], ['Crimson Moon', 3]]);
          const suitK = wpick(LR, [['White Apollo', 4], ['Solar Gold', 3], ['Signal Orange', 3]]);
          const zgk = wpick(LR, [['Floating Seeds', 4], ['Water Globules', 3], ['Star Confetti', 3]]);
          T(g, 'Orbit', orbitK); T(g, 'Suit', suitK); T(g, 'Zero-G', zgk); T(g, 'Coat', lCoat);

          const ink = hx('#080c1a'), hull = ramp('#283246 #46546c #7888a2 #b6c4d8 #eef4fc');
          const suitR = suitK === 'Solar Gold' ? ramp('#8a6016 #cc9428 #f6cc54 #fff2a8')
            : suitK === 'Signal Orange' ? ramp('#802614 #c44620 #f27438 #ffb878')
            : ramp('#7a8496 #b4becd #e2e8f2 #ffffff');
          const plR = orbitK === 'Blue Horizon' ? ramp('#163878 #2664b8 #4ca0e8 #a8dcff')
            : orbitK === 'Crimson Moon' ? ramp('#581822 #922c34 #ce504a #f6967a')
            : ramp('#624426 #9c7442 #d4ac6c #f6dc9e');
          const HC = HAMS[lCoat], fur = HC.fur, belly = HC.belly, patch = HC.patch, lx = 0.65;
          const wx = 19, wy = 24, wr = 15;

          const bg = new Uint32Array(n * n), G = { n, d: bg };
          // Space station interior hull with large circular viewport
          for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
            const dp = Math.hypot(x - 32, y - 18);
            if (dp < 15.5) {
              bg[y * n + x] = dp < 14 ? hx('#080c1c') : hull[2];
            } else {
              const rib = (x % 12 === 0 || y === 42) ? 0 : 1;
              bg[y * n + x] = hull[cl(rib + (y < 20 ? 1 : 0), 0, 2)];
            }
          }
          // Planet inside viewport
          const pxP = 36, pyP = 18;
          for (let y = 4; y < 32; y++) for (let x = 18; x < 47; x++) {
            if (Math.hypot(x - 32, y - 18) >= 14) continue;
            const dx = (x - pxP) / 8, dy = (y - pyP) / 8;
            if (dx * dx + dy * dy < 1) {
              const l = dx * -0.5 - dy * 0.4 + 0.5;
              bg[y * n + x] = plR[cl(Math.floor(l * 3.5), 0, 3)];
            }
          }
          if (orbitK === 'Ringed Giant') {
            for (let a = 0; a < TAU; a += 0.05) {
              const rx2 = pxP + Math.cos(a) * 12.5, ry2 = pyP + Math.sin(a) * 3.2 - Math.cos(a) * 2.5;
              if (Math.hypot(rx2 - 32, ry2 - 18) < 13.8 && Math.hypot(rx2 - pxP, ry2 - pyP) > 7.5) put(G, rx2, ry2, plR[3]);
            }
          }
          for (let k = 0; k < 14; k++) {
            const sx = LR.int(20, 44), sy = LR.int(6, 30);
            if (Math.hypot(sx - 32, sy - 18) < 13.5 && bg[sy * n + sx] === hx('#080c1c')) bg[sy * n + sx] = k & 1 ? WHITE : hx('#9cc0f0');
          }
          // Bottom control deck
          rect(G, 0, 43, n, 7, hull[1]); rect(G, 0, 43, n, 1, hull[3]);

          const wtAst = wheelTable(n, wx, wy, wr + 0.3);
          const floaters = [];
          for (let k = 0; k < 6; k++) floaters.push([LR.range(28, 46), LR.range(8, 38), LR.range(0, TAU), k]);
          const puffs = [];

          return (t) => {
            d.set(bg);
            for (const tp of g.input.taps()) puffs.push([t, tp.x * n, tp.y * n]);
            const dragging = g.input.down && g.input.inside;
            const mx = g.input.x * n, my = g.input.y * n;

            for (let k = 0; k < 4; k++) {
              const on = ((Math.floor(t * 3) + k) % 3) === 0;
              rect(g, 30 + k * 4, 45, 2, 2, on ? (k & 1 ? hx('#ff8c42') : hx('#58d4f0')) : hull[0]);
            }

            let boost = dragging ? 0.7 : 0;
            for (const [pt] of puffs) if (t - pt >= 0 && t - pt < 1.8) boost = Math.max(boost, 1 - (t - pt) / 1.8);
            const ang = t * 5.0 * (1 + boost);
            for (let k = 0; k < wtAst.len; k++) {
              const r = wtAst.r[k], a = wtAst.a[k] - ang, lit = wtAst.lit[k];
              let c;
              if (r > wr - 2.3) c = ((Math.floor((a / TAU) * 16) & 1) ? suitR[2] : hull[cl(Math.floor(2 + lit * 1.5), 1, 4)]);
              else if (r > wr - 3.3) c = hull[0];
              else {
                const sp = fr(a / TAU * 4);
                if (sp < 0.12 && r > 3) c = hull[3];
                else if (r < 3.2) c = r < 1.5 ? hx('#66d8f8') : hull[4];
                else continue;
              }
              d[wtAst.idx[k]] = c;
            }

            // Astro-hamster in bubble helmet + suit collar
            const st = { run: true, feet: t * 20 * (1 + boost), bob: Math.round(Math.sin(t * 20)) & 1, cheeks: 0.3, wh: false, blink: false };
            drawHamSprite(fur, belly, patch, false, ink, hx('#e88a94'), hx('#b85a6a'), lx, st, (F2, bx, by, rx, ry) => {
              // Spacesuit backpack & collar
              rect(F2, bx - 7, by - 4, 4, 6, suitR[2]); rect(F2, bx - 6, by - 3, 2, 4, suitR[3]);
              rect(F2, bx + 1, by + 2, 5, 2, suitR[1]);
              // Crisp bubble helmet arc framing the head without obscuring the eye
              for (let a = -2.3; a <= 1.2; a += 0.22) {
                const hx2 = bx + 5.2 + Math.cos(a) * 5.8, hy2 = by - 1.2 + Math.sin(a) * 5.6;
                put(F2, hx2, hy2, a < -0.6 ? WHITE : hx('#88d8f8'));
              }
            });
            const bobZ = dragging ? Math.round((my - (wy + wr - 10)) * 0.15) : Math.round(Math.sin(t * 2.5) * 1.5);
            paste(g, F, wx - 12, wy + wr - 21 + bobZ, false, ink);

            // Drifting Zero-G objects
            for (const [fx, fy, fp, k] of floaters) {
              const x = fx + Math.sin(t * 0.9 + fp) * 3, y = fy + Math.cos(t * 1.1 + fp) * 2.5;
              if (zgk === 'Water Globules') {
                K.ell(g, x, y, 2, 2, hx('#68b8ec')); put(g, x - 1, y - 1, WHITE);
              } else if (zgk === 'Star Confetti') {
                drawSpark(g, x, y, k & 1 ? suitR[3] : hx('#78d8ff'), WHITE, 0);
              } else {
                put(g, x, y, hx('#3a3438')); put(g, x + 1, y, hx('#ece8dc')); put(g, x, y + 1, hx('#ece8dc'));
              }
            }
            // Tap spawns floating zero-G bubble burst; drag acts as tractor beam!
            for (const [pt, px2, py2] of puffs) if (t - pt >= 0 && t - pt < 1.8) {
              const u = (t - pt) / 1.8;
              for (let k = 0; k < 5; k++) {
                const a = k * 1.25 + u * 2, r = 2 + u * 11;
                K.ell(g, px2 + Math.cos(a) * r, py2 + Math.sin(a) * r - u * 4, 1.3, 1.3, k & 1 ? hx('#84dcff') : suitR[3]);
              }
            }
            if (dragging) {
              drawSpark(g, mx, my, hx('#78e0ff'), WHITE, 2);
              X.line(g, wx + 4, wy + 2, mx, my, hx('#4ca8d8'));
            }
          };
        }

        // ---------------- LEG 2: MECHA-STEEL RIG (Metal · Heavy Gunmetal Mecha-Steel) ----------------
        {
          const alloyK = wpick(LR, [['Tungsten Steel', 4], ['Magma Gunmetal', 3], ['Titanium Cobalt', 3]]);
          const chasK = wpick(LR, [['Blast Bulkhead', 4], ['Turbine Bay', 3], ['Forge Gantry', 3]]);
          const pilotK = wpick(LR, [['Chrome Visor', 4], ['Molten Core', 3], ['Brushed Gold', 3]]);
          T(g, 'Alloy', alloyK); T(g, 'Chassis', chasK); T(g, 'Pilot', pilotK);

          const AL = {
            'Tungsten Steel': {
              steel: ramp('#141b28 #2c384e #546682 #98aecb #eef6ff'),
              vent:  ramp('#8c3610 #e2781e #ffc44c #fff6be'),
              dark:  hx('#0c101a'),
              haz:   hx('#e8a428'),
            },
            'Magma Gunmetal': {
              steel: ramp('#181320 #322a3c #5a5068 #968aa4 #ebe4f0'),
              vent:  ramp('#8c1814 #e44c1c #ffac3c #fff4b4'),
              dark:  hx('#0f0a14'),
              haz:   hx('#f05a28'),
            },
            'Titanium Cobalt': {
              steel: ramp('#10192b #243652 #48668e #88b0dc #e6f4ff'),
              vent:  ramp('#1450a4 #389ef4 #9ce8ff #f0feff'),
              dark:  hx('#090f1e'),
              haz:   hx('#4cb8ff'),
            },
          }[alloyK];
          const ST = AL.steel, VT = AL.vent, ink = AL.dark, lx = 0.65;
          const wx = 19, wy = 24, wr = 15.5;

          // Precompute heavy bolted gunmetal armor bay backdrop
          const bg = new Uint32Array(n * n), G = { n, d: bg };
          const drawPlate = (x0, y0, w, h, hi) => {
            rect(G, x0, y0, w, h, ST[1]);
            // Chamfered bright tungsten top & right bevel + dark recessed shadow seams
            rect(G, x0 + 1, y0 + 1, w - 2, 1, hi ? ST[3] : ST[2]);
            rect(G, x0 + w - 2, y0 + 1, 1, h - 2, ST[2]);
            rect(G, x0, y0, w, 1, ink); rect(G, x0, y0 + h - 1, w, 1, ink);
            rect(G, x0, y0, 1, h, ink); rect(G, x0 + w - 1, y0, 1, h, ink);
            // Corner hex bolts with specular glint
            for (const [bx, by] of [[x0 + 2, y0 + 2], [x0 + w - 3, y0 + 2], [x0 + 2, y0 + h - 3], [x0 + w - 3, y0 + h - 3]]) {
              put(G, bx, by, ST[4]); put(G, bx, by + 1, ST[0]);
            }
          };

          for (let i = 0; i < n * n; i++) bg[i] = ink;
          if (chasK === 'Blast Bulkhead') {
            drawPlate(0, 0, 26, 20, true); drawPlate(26, 0, 24, 18, true);
            drawPlate(0, 20, 26, 20, false); drawPlate(26, 18, 24, 22, false);
            // Diagonal industrial hazard chevron strip along lower bulkhead
            for (let y = 39; y < 43; y++) for (let x = 0; x < n; x++) {
              bg[y * n + x] = (((x + y) >> 2) & 1) ? AL.haz : ST[0];
            }
          } else if (chasK === 'Turbine Bay') {
            drawPlate(0, 0, 50, 42, false);
            // Massive curved armored turbine cowling recess behind wheel
            ell(G, wx, wy, wr + 4.5, wr + 4.5, ST[0]);
            for (let a = 0; a < TAU; a += 0.04) {
              const rx2 = wx + Math.cos(a) * (wr + 4.2), ry2 = wy + Math.sin(a) * (wr + 4.2);
              put(G, rx2, ry2, Math.cos(a) - Math.sin(a) > 0 ? ST[4] : ST[2]);
            }
            // Cooling radiator fins upper-right
            for (let y = 4; y < 16; y += 3) { rect(G, 35, y, 12, 2, ST[2]); rect(G, 35, y, 12, 1, ST[3]); }
          } else {
            // Forge Gantry: dark recessed furnace slits behind heavy bolted steel I-beam trusses
            for (let y = 0; y < 42; y++) for (let x = 0; x < n; x++) {
              const slit = (x % 9 >= 3 && x % 9 <= 6 && y > 4 && y < 38);
              bg[y * n + x] = slit ? VT[y < 14 ? 0 : y < 26 ? 1 : 2] : ST[0];
            }
            // Heavy diagonal steel I-beam trusses
            for (let k = -8; k < 58; k += 16) {
              X.line(G, k, 0, k + 18, 42, ST[2]); X.line(G, k + 1, 0, k + 19, 42, ST[3]);
              X.line(G, k + 18, 0, k, 42, ST[1]); X.line(G, k + 19, 0, k + 1, 42, ST[2]);
            }
            rect(G, 0, 0, n, 4, ST[2]); rect(G, 0, 0, n, 1, ST[4]); rect(G, 0, 3, n, 1, ink);
          }
          // Heavy riveted diamond-plate steel deck at bottom
          for (let y = 43; y < n; y++) for (let x = 0; x < n; x++) {
            const tread = ((x + y) % 4 === 0 && (y & 1) === 0);
            bg[y * n + x] = y === 43 ? ST[4] : y === 44 ? ST[2] : tread ? ST[2] : ST[1];
          }
          // Heavy chamfered A-frame gunmetal wheel stanchion
          for (let k = 0; k < 8; k++) {
            rect(G, Math.round(wx - 2 - k * 0.8), wy + 13 + k, 3, 1, ST[2]);
            put(G, Math.round(wx - 2 - k * 0.8), wy + 13 + k, ST[4]);
            rect(G, Math.round(wx + k * 0.8), wy + 13 + k, 3, 1, ST[1]);
            put(G, Math.round(wx + 2 + k * 0.8), wy + 13 + k, ST[3]);
          }
          // Right-hand hydraulic cylinder housing
          rect(G, 39, 34, 7, 9, ST[2]); rect(G, 39, 34, 7, 1, ST[4]); rect(G, 40, 35, 5, 7, ST[1]);
          put(G, 40, 36, ST[4]); put(G, 44, 36, ST[4]);

          const wtSub = wheelTable(n, 41, 17, 7.2), wtMain = wheelTable(n, wx, wy, wr + 1.5);
          const pilotR = pilotK === 'Brushed Gold'
            ? { fur: ramp('#5e3e12 #9c6c1e #d8a234 #f8d464 #fff6c2'), belly: ramp('#8e7040 #c8aa6e #f6e4b4'), plate: ST }
            : pilotK === 'Molten Core'
            ? { fur: ramp('#242234 #444058 #767090 #b4aec8 #f2eef8'), belly: ramp('#4a3c52 #806a88 #c8b6d2'), plate: VT }
            : { fur: ramp('#243046 #4e6280 #8ea6c4 #cfe0f4 #ffffff'), belly: ramp('#5a6a82 #9cb0c8 #e4eef8'), plate: ST };

          const surges = [];
          return (t) => {
            d.set(bg);
            for (const tp of g.input.taps()) surges.push([t, tp.x * n, tp.y * n]);
            const dragging = g.input.down && g.input.inside;
            const mx = g.input.x * n, my = g.input.y * n;

            let boost = dragging ? 0.95 : 0;
            for (const [st0] of surges) if (t - st0 >= 0 && t - st0 < 1.8) boost = Math.max(boost, 1 - (t - st0) / 1.8);
            const sp = 1 + boost * 1.7;
            const ang = t * 5.0 * sp;

            // Live glowing exhaust heat vents on right bulkhead
            for (let k = 0; k < 3; k++) {
              const hot = boost > 0.35 || ((Math.floor(t * 6) + k) % 3 === 0);
              rect(g, 37 + k * 4, 24, 2, 7, hot ? VT[2] : VT[1]);
              if (hot) put(g, 37 + k * 4, 25, VT[3]);
            }

            // Reciprocating chrome hydraulic piston shaft synced with turbine RPM
            const pistY = Math.round(25 + Math.sin(ang * 2) * 3.5);
            rect(g, 41, pistY, 3, 35 - pistY, ST[3]);
            rect(g, 41, pistY, 1, 35 - pistY, ST[4]);
            rect(g, 40, pistY - 1, 5, 2, ST[2]); put(g, 40, pistY - 1, ST[4]);

            // Secondary interlocking armored steel gear upper-right
            for (let k = 0; k < wtSub.len; k++) {
              const r = wtSub.r[k], a = wtSub.a[k] + ang * 1.8;
              const tooth = Math.cos(a * 10) > 0.25 ? 1.2 : 0;
              if (r > 5.8 + tooth) continue;
              if (r < 3.8 && r > 2.2 && fr(a / TAU * 4) > 0.28) continue;
              const spec = wtSub.lit[k] > 0.55 ? 4 : cl(Math.floor(2.1 + wtSub.lit[k] * 1.6), 0, 4);
              d[wtSub.idx[k]] = r < 1.8 ? VT[boost > 0.3 ? 3 : 2] : ST[spec];
            }
            put(g, 41, 17, WHITE);

            // Massive bolted armored gunmetal flywheel with bright tungsten rim light!
            for (let k = 0; k < wtMain.len; k++) {
              const r = wtMain.r[k], a = wtMain.a[k] - ang, lit = wtMain.lit[k];
              const lug = Math.cos(a * 18) > 0.35 ? 1.3 : 0;
              if (r > wr + lug) continue;
              let c;
              if (r > wr - 2.3) {
                // Chamfered steel rim with bright directional tungsten specular glint
                const notch = (Math.floor((a / TAU) * 18) & 1) ? 0.35 : -0.3;
                const hi = lit > 0.45 && r > wr - 1.2;
                c = hi ? WHITE : ST[cl(Math.floor(2.1 + lit * 1.8 + notch), 0, 4)];
              } else if (r > wr - 3.6) {
                // Glowing recessed plasma/heat-vent ring segments
                const ventOn = (Math.floor((a / TAU) * 12) & 1) === 0;
                c = ventOn ? VT[boost > 0.35 ? 3 : 2] : ink;
              } else if (r < 3.2) {
                c = r < 1.5 ? VT[boost > 0.3 ? 3 : 2] : (lit > 0.2 ? ST[4] : ST[2]);
              } else {
                const spU = fr(a / TAU * 5);
                if (spU < 0.08) c = ST[4]; // Razor chamfer leading bevel on spoke
                else if (spU < 0.24) c = ST[cl(Math.floor(2 + lit * 1.2), 1, 3)];
                else if (spU < 0.28) c = ST[0];
                else continue;
              }
              d[wtMain.idx[k]] = c;
            }

            // Mecha-armored hamster sprinting furiously inside turbine!
            const st = { run: true, feet: t * 24 * sp, bob: Math.round(Math.sin(t * 24 * sp)) & 1, cheeks: 0.15, wh: false, blink: false };
            drawHamSprite(pilotR.fur, pilotR.belly, null, false, ink, ST[3], ST[1], lx, st, (F2, bx, by, rx, ry, eyx, eyy) => {
              // Glowing armored visor slit over eye
              rect(F2, eyx - 1, eyy, 4, 2, ink);
              rect(F2, eyx, eyy, 3, 1, boost > 0.3 ? WHITE : VT[2]);
              put(F2, eyx + 2, eyy, WHITE);
              // Chamfered armored shoulder pauldron + glowing reactor core rivet
              rect(F2, bx - 5, by - 3, 6, 4, ST[2]); rect(F2, bx - 5, by - 3, 6, 1, ST[4]);
              rect(F2, bx - 4, by - 2, 4, 2, ST[1]);
              put(F2, bx - 2, by - 1, boost > 0.3 ? WHITE : VT[2]);
              if (pilotK === 'Molten Core') {
                put(F2, bx + 1, by, VT[2]); put(F2, bx + 2, by + 1, VT[3]);
              }
              // Back thruster fin + glowing exhaust nozzle
              rect(F2, bx - 7, by - 2, 2, 3, ST[3]);
              put(F2, bx - 8, by - 1, boost > 0.2 ? WHITE : VT[2]);
            });
            paste(g, F, wx - 12, wy + wr - 21, false, ink);

            // Hot tungsten sparks kicking off the spinning wheel tread!
            for (let k = 0; k < (boost > 0.25 ? 7 : 4); k++) {
              const ph = fr(t * (2.6 * sp) + k * 0.29);
              const sx = wx - 5 - ph * 11, sy = wy + wr - 3 - Math.sin(ph * Math.PI) * 5 + (k & 1);
              if (sx >= 1 && sx < n - 1 && sy >= 1 && sy < n - 1) {
                put(g, sx, sy, ph < 0.35 ? WHITE : ph < 0.7 ? VT[3] : VT[1]);
              }
            }

            // Overdrive spark bursts on tap + magnetic overdrive beam on drag!
            for (const [st0, x0, y0] of surges) if (t - st0 >= 0 && t - st0 < 1.3) {
              const u = (t - st0) / 1.3;
              for (let k = 0; k < 6; k++) {
                const a = k * 1.05 + u * 3.5, r = 2 + u * 12;
                drawSpark(g, x0 + Math.cos(a) * r, y0 + Math.sin(a) * r, VT[2], WHITE, u < 0.45 ? 1 : 0);
              }
            }
            if (dragging) {
              X.line(g, wx, wy, mx, my, VT[2]);
              drawSpark(g, mx, my, VT[3], WHITE, 2);
              drawSpark(g, wx, wy, VT[2], WHITE, 1);
            }
          };
        }
      }

      // ========================================================================
      // STANDARD HAMSTER WHEEL
      // ========================================================================
      const rf = rareOf(g, 'Hamster Wheel', 'Golden Seed', 'Tiny Mouse');
      T(g, 'Rare Find', rf.label);
      T(g, 'Habitat', habK); T(g, 'Coat', coatK); T(g, 'Wheel', wheelK); T(g, 'Bedding', bedK); T(g, 'Light', lightK);

      const C = HROOM[lightK], ink = C.ink, tint = c => mix(c, C.tint[0], C.tint[1]), lx = 0.7;
      const HC = HAMS[coatK], fur = HC.fur.map((c, i) => (i === 4 ? mix(c, C.glow, 0.25) : tint(c))), belly = HC.belly.map(tint), patch = HC.patch && HC.patch.map(tint);
      const WH = WHEELS[wheelK].map(tint), BD = BEDS[bedK].map(tint);
      const wx = g.home ? 18 : wxR, wy = 19, wr = 15.5, bedY = 39;
      const bowlX = g.home ? 39 : bowlXR, digX = wx + 7, bottleX = g.home ? 44 : bottleXR;
      const bowlC = bowlCR.map(tint);

      // ---------- static habitat background ----------
      const bg = new Uint32Array(n * n), G = { n, d: bg }, W = C.wall, B = C.bar.map(tint);
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        const v = 0.3 + (x / n) * 0.35 - (y / n) * 0.1;
        bg[y * n + x] = W[cl(Math.floor(v * 4), 0, 3)];
      }
      if (C.mode === 'lamp') { K.glow(G, n - 3, 4, 30, mix(C.glow, W[3], 0.3), 6, 0.6); K.glow(G, n - 3, 4, 10, C.glow, 3, 0.5); }
      if (C.mode === 'morning') {
        for (let y = 1; y < 22; y++) for (let x = 2; x < 22; x++) {
          bg[y * n + x] = x === 2 || x === 21 || y === 1 || y === 21 ? W[1] : x === 11 || y === 11 ? W[2] : y < 8 ? hx('#cfe2ee') : y < 15 ? hx('#bad4e6') : hx('#a6c4dc');
        }
        K.glow(G, 12, 11, 22, C.glow, 4, 0.3);
      }
      if (C.mode === 'night') {
        K.glow(G, 6, 30, 22, mix(C.glow, W[2], 0.45), 5, 0.5);
        K.glow(G, 6, 30, 8, C.glow, 3, 0.5);
        // Little glowing nightlight moon plug
        K.ell(G, 6, 30, 2.2, 2.2, hx('#ffe89c'));
      }

      // Habitat-specific architecture!
      if (habK === 'Wire Cage') {
        for (let x = 1; x < n; x += 4) for (let y = 2; y < bedY; y++) bg[y * n + x] = (x / n) > 0.55 ? B[2] : B[1];
        for (let x = 0; x < n; x++) { bg[2 * n + x] = B[2]; bg[3 * n + x] = B[0]; bg[24 * n + x] = mix(B[1], W[1], 0.3); }
      } else if (habK === 'Glass Tank') {
        // Wooden hideout cabin on the right & crisp diagonal glass reflections
        const wd = ramp('#3e2414 #683e22 #966036 #c08a52').map(tint);
        rect(G, 35, 25, 13, 14, wd[1]); rect(G, 34, 23, 15, 3, wd[3]); rect(G, 34, 25, 15, 1, wd[0]);
        K.ell(G, 41, 37, 3.5, 4.5, hx('#160e12')); // arched hideout doorway
        rect(G, 40, 28, 3, 2, hx('#160e12')); // little cabin window
        // Diagonal glass shine streaks
        for (let k = 0; k < 14; k++) { put(G, 4 + k, 4 + k, mix(bg[(4 + k) * n + (4 + k)], WHITE, 0.22)); put(G, 8 + k, 4 + k, mix(bg[(4 + k) * n + (8 + k)], WHITE, 0.14)); }
      } else if (habK === 'Tube Castle') {
        // Translucent habitrail tunnel curving down from top-right!
        const tbC = ramp('#285a7a #488eb4 #84c4e2 #ccf0ff').map(tint);
        const ringC = tint(hx('#e46848'));
        for (let x = 1; x < n; x += 6) for (let y = 2; y < bedY; y++) bg[y * n + x] = mix(B[1], W[1], 0.4);
        tube(G, [48, 4], [41, 16], [42, 34], () => 3.5, (u, ny, nx) => (Math.abs(fr(u * 4) - 0.5) < 0.08 ? ringC : nx > 0.3 ? tbC[3] : nx < -0.4 ? tbC[0] : tbC[2]), 18);
      } else {
        // Attic Hutch: warm timber frame, starry window & hanging hay rack
        const wd = ramp('#321c12 #543220 #7e4e30 #a86e46').map(tint);
        for (let y = 0; y < bedY; y++) { bg[y * n + 0] = wd[2]; bg[y * n + 1] = wd[1]; bg[y * n + 48] = wd[1]; bg[y * n + 49] = wd[0]; }
        rect(G, 0, 0, n, 3, wd[2]); rect(G, 0, 3, n, 1, wd[0]);
        // Little wooden shelf with hanging hay bundle on top-right
        rect(G, 34, 14, 14, 2, wd[3]);
        for (let x = 36; x < 46; x++) for (let y = 16; y < 22 + (x & 1); y++) put(G, x, y, BEDS['Meadow Hay'][1 + ((x + y) & 2)]);
      }

      // Bedding
      const bedTop = x => bedY + Math.round(Math.sin(x * 0.4 + seed) * 0.8 + Math.sin(x * 0.13 + seed * 2) * 1.2);
      const bedAt = (x, y) => {
        const h = K.hash(x >> 1, y, seed), top = bedTop(x), v = (y - top) / 10;
        let k = 3 - Math.floor(v * 2.2) + (h < 0.3 ? -1 : h > 0.8 ? 1 : 0);
        if (bedK === 'Shavings' && ((x + (y & 1) * 2) % 5 === 0)) k -= 1;
        if (bedK === 'Meadow Hay' && ((x * 2 + y) % 4 === 0)) k += 1;
        if (bedK === 'Paper Puff' && K.hash(x >> 1, y >> 1, seed + 3) < 0.25) k -= 1;
        return BD[cl(k, 0, 4)];
      };
      for (let x = 0; x < n; x++) for (let y = bedTop(x); y < n; y++) bg[y * n + x] = bedAt(x, y);
      // Tiny chamomile blossom dots in Meadow Hay
      if (bedK === 'Meadow Hay') for (let k = 0; k < 4; k++) { const fx = 6 + k * 11; put(G, fx, bedTop(fx) + 2, hx('#fff6d0')); put(G, fx + 1, bedTop(fx) + 2, hx('#e8b83c')); }

      // Front tray lip
      const trayY = 45, shade = c => mix(c, ink, 0.4);
      const TR = [hx('#1a1a2a'), shade(WH[1]), WH[1], WH[2], WH[3]].map((c, i) => (i ? mix(c, W[1], 0.35) : tint(c)));
      const front = new Uint32Array(n * n);
      for (let y = trayY; y < n; y++) for (let x = 0; x < n; x++) front[y * n + x] = y === trayY ? TR[4] : y === trayY + 1 ? TR[3] : (x / n) > 0.6 ? TR[3] : TR[2];

      // Wheel stand, seed bowl, water bottle committed into static bg
      const SF = canvas(n);
      for (let k = 0; k < 8; k++) { put(SF, wx - 1 - k * 0.8, wy + wr - 3 + k, B[1]); put(SF, wx + 1 + k * 0.8, wy + wr - 3 + k, B[2]); }
      const BW = canvas(n);
      for (let y = bedY - 2; y < bedY + 4; y++) for (let x = bowlX - 6; x <= bowlX + 6; x++) {
        const u = (x + 0.5 - bowlX) / 6, w = 1 - (y - bedY + 2) * 0.12; if (Math.abs(u) > w) continue;
        put(BW, x, y, y === bedY - 2 ? bowlC[3] : u > 0.3 ? bowlC[2] : u < -0.5 ? bowlC[0] : bowlC[1]);
      }
      for (let k = 0; k < 9; k++) {
        const sx = bowlX - 4 + (k % 5) * 2 + (k > 4 ? 1 : 0), sy = bedY - 3 - (k > 4 ? 1 : 0) - (k === 7 ? 1 : 0);
        if (K.hash(k, 9, seed) < 0.55) { put(BW, sx, sy, tint(hx('#3a3436'))); put(BW, sx + 1, sy, tint(hx('#e0dcd0'))); }
        else { put(BW, sx, sy, tint(hx('#e0a83e'))); put(BW, sx + 1, sy, tint(hx('#b07a2a'))); }
      }
      const BT = canvas(n), water = ramp('#3a78b0 #5aa0d4 #8cc8ec #d4f0ff').map(c => mix(c, C.tint[0], C.tint[1] * 0.6));
      const btTop = 5, btBot = 25, hasBottle = habK === 'Wire Cage' || habK === 'Attic Hutch';
      let tipX = bottleX - 3, tipY = btBot + 8;
      if (hasBottle) {
        for (let y = btTop; y < btBot; y++) for (let x = bottleX - 3; x <= bottleX + 2; x++) {
          const u = (x + 0.5 - bottleX) / 3, air = y < btTop + 5;
          let c = air ? (u > 0.3 ? mix(water[2], B[1], 0.3) : mix(water[1], W[2], 0.45)) : u > 0.45 ? water[2] : u < -0.5 ? water[0] : water[1];
          put(BT, x, y, c);
        }
        for (let x = bottleX - 3; x <= bottleX + 2; x++) { put(BT, x, btTop + 5, water[3]); put(BT, x, btTop + 9, tint(hx('#e8e4ec'))); }
        rect(BT, bottleX - 2, btTop - 2, 4, 2, WH[1]); rect(BT, bottleX - 2, btBot, 4, 2, WH[1]); put(BT, bottleX + 1, btBot, WH[3]);
        for (let k = 0; k < 6; k++) { put(BT, bottleX - k * 0.7, btBot + 2 + k, B[2]); put(BT, bottleX - k * 0.7 + 1, btBot + 2 + k, B[1]); }
        tipX = Math.round(bottleX - 3.5); tipY = btBot + 8;
        put(BT, tipX, tipY, B[2]);
      }
      const stat = canvas(n);
      K.commit(stat, SF, ink); if (hasBottle) K.commit(stat, BT, ink); K.commit(stat, BW, ink);
      for (let i = 0; i < n * n; i++) if (stat.d[i]) bg[i] = stat.d[i];

      // 26-second daily cycle
      const DAY = 26;
      const P0 = [wx, wy + wr - 8.5], P1 = [wx + 13, bedY - 6], PB = [bowlX - 11, bedY - 6], PD = [digX, bedY - 6];
      const lerp = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
      function plan(u) {
        const s = { x: P0[0], y: P0[1], dir: 1, run: false, feet: 0, bob: 0, cheeks: 0, sink: 0, inWheel: false, hidden: false, pop: 0, wh: false, blink: false, speed: 0 };
        if (u < 9) { s.inWheel = true; s.run = true; s.speed = 1; s.feet = u * 22; s.bob = Math.round(Math.sin(u * 22)) & 1; }
        else if (u < 9.8) { s.inWheel = true; s.speed = 1 - (u - 9) / 0.8; s.wh = true; }
        else if (u < 10.6) { const k = (u - 9.8) / 0.8, p = lerp(P0, P1, k); s.x = p[0]; s.y = p[1] - Math.sin(k * Math.PI) * 6; s.inWheel = k < 0.4; }
        else if (u < 12) { const k = ease((u - 10.6) / 1.4), p = lerp(P1, PB, k); s.x = p[0]; s.y = p[1]; s.feet = u * 12; }
        else if (u < 15.5) { s.x = PB[0] + 1; s.y = PB[1] + (fr(u * 1.6) < 0.5 ? 1 : 0); s.cheeks = ease((u - 12) / 3); s.wh = fr(u * 3) < 0.5; }
        else if (u < 16.7) { const k = ease((u - 15.5) / 1.2), p = lerp(PB, PD, k); s.x = p[0]; s.y = p[1]; s.dir = -1; s.feet = u * 12; s.cheeks = 1; }
        else if (u < 18.2) { s.x = PD[0]; s.y = PD[1]; s.dir = -1; s.cheeks = 1; s.sink = ease((u - 16.7) / 1.5) * 14; s.feet = u * 20; }
        else if (u < 21.6) { s.hidden = true; s.x = PD[0] + Math.sin((u - 18.2) * 1.3) * 3; s.y = PD[1]; }
        else if (u < 23.4) { const k = (u - 21.6) / 1.8; s.x = PD[0]; s.y = PD[1]; s.pop = 1; s.sink = 14 - 10 * Math.min(1, k / 0.12) - (k > 0.75 ? 4 * ease((k - 0.75) / 0.25) : 0); s.dir = fr(u * 0.9) < 0.5 ? -1 : 1; s.wh = true; }
        else if (u < 24.6) { const k = (u - 23.4) / 1.2, p = lerp(PD, P1, k); s.x = p[0]; s.y = p[1]; s.feet = u * 12; s.dir = -1; }
        else { const k = (u - 24.6) / 1.4, p = lerp(P1, P0, k); s.x = p[0]; s.y = p[1] - Math.sin(k * Math.PI) * 6; s.dir = -1; s.inWheel = k > 0.6; }
        s.blink = !s.run && fr(u / 3.3) < 0.04;
        return s;
      }
      const turn = u => (u < 9 ? u : u < 9.8 ? 9 + (u - 9) * (1 - (u - 9) / 1.6) : 9.4) * 5.2;
      let ph0 = g.home ? 4 : ph0R;
      if ((3 + ph0) % DAY > 16.4 && (3 + ph0) % DAY < 22.5) ph0 += 7;

      const wtStd = wheelTable(n, wx, wy, wr + 0.3);
      const frontOvH = packOverlay(front);
      const dropped = []; // [tTap, tx, ty, isWheel]
      return (t) => {
        d.set(bg);
        for (const tp of g.input.taps()) {
          const tx = (flip ? 1 - tp.x : tp.x) * n, ty = tp.y * n;
          const onWheel = Math.hypot(tx - wx, ty - wy) < wr + 1;
          dropped.push([t, tx, ty, onWheel]);
        }
        const dragging = g.input.down && g.input.inside;
        const mx = (flip ? 1 - g.input.x : g.input.x) * n, my = g.input.y * n;

        const uu = t + ph0, u = uu % DAY, s = plan(u);
        // Active tap effects: turbo wheel boost OR dropped sunflower seeds!
        let turbo = 0, activeSeed = null;
        for (let k = dropped.length - 1; k >= 0; k--) {
          const dr = dropped[k], age = t - dr[0];
          if (age < 0 || age > 2.6) continue;
          if (dr[3]) turbo = Math.max(turbo, 1 - age / 2.6);
          else if (!activeSeed) activeSeed = [dr[0], dr[1], dr[2], age];
        }
        if (turbo > 0 && s.inWheel) { s.run = true; s.speed = 1 + turbo * 1.3; s.feet = t * 34; s.bob = Math.round(Math.sin(t * 34)) & 1; }
        if (activeSeed) {
          const [, sx, , age] = activeSeed;
          const targetX = cl(sx, 8, n - 9);
          s.hidden = false; s.sink = 0; s.inWheel = false;
          const k = ease(Math.min(1, age / 0.55));
          s.x = s.x + (targetX - s.x) * k;
          s.y = bedY - 6 + (age > 0.55 ? (fr(t * 4) < 0.5 ? 1 : 0) : -Math.sin(k * Math.PI) * 3);
          s.dir = targetX >= s.x - 0.5 ? 1 : -1;
          s.feet = age < 0.55 ? t * 24 : 0;
          s.cheeks = Math.min(1, Math.max(s.cheeks, ease(Math.max(0, (age - 0.45) / 0.7))));
          s.wh = true;
        }
        if (dragging) {
          const lxT = cl(mx, 8, n - 9);
          if (Math.hypot(mx - wx, my - wy) < wr + 1 && s.inWheel) {
            turbo = Math.max(turbo, 0.9); s.run = true; s.speed = 1.9; s.feet = t * 36;
          } else {
            s.hidden = false; s.sink = 0; s.inWheel = false;
            s.dir = lxT >= s.x ? 1 : -1;
            s.x = s.x * 0.35 + lxT * 0.65;
            s.y = bedY - 6 - (my < bedY - 10 ? 2 : 0);
            s.feet = t * 22; s.wh = true;
          }
        }

        const ang = turn(u) + Math.floor(uu / DAY) * turn(DAY) + turbo * t * 4.5;

        // Wheel (fast precomputed polar table)
        for (let k = 0; k < wtStd.len; k++) {
          const r = wtStd.r[k], a = wtStd.a[k] - ang, lit = wtStd.lit[k];
          let c;
          if (r > wr - 2) c = WH[cl(Math.floor(2 + lit * 1.6 + ((Math.floor((a / TAU) * 36) & 1) ? 0.4 : -0.4)), 0, 4)];
          else if (r > wr - 3) c = WH[0];
          else {
            c = WH[cl(Math.floor(1.5 + lit * 1.2), 1, 3)];
            const sl = fr(a / TAU * 8);
            if (r > 4 && r < wr - 5 && sl < 0.18) c = WH[0];
            if (r > 4 && r < wr - 5 && sl >= 0.18 && sl < 0.26) c = WH[3];
          }
          if (r < 2.2) c = r < 1.1 ? B[2] : WH[4];
          d[wtStd.idx[k]] = c;
        }
        // Motion streaks & turbo stars on tread
        if (s.speed > 0.6 || turbo > 0.1) {
          for (let k = 0; k < 3 + (turbo > 0.2 ? 2 : 0); k++) {
            const a = ang * 0.15 + k * 1.6;
            for (let q = 0; q < 4; q++) put(g, wx + Math.cos(a + q * 0.07) * (wr - 4), wy + Math.sin(a + q * 0.07) * (wr - 4), turbo > 0.2 ? hx('#fff0a8') : WH[3]);
          }
        }

        // Hamster
        if (!s.hidden) {
          drawHamSprite(fur, belly, patch, HC.calico, ink, tint(hx('#e88a94')), tint(hx('#b85a6a')), lx, s);
          const L = SC, x0 = Math.round(s.x) - 12, y0 = Math.round(s.y) - 13 + Math.round(s.sink);
          paste(L, F, x0, y0, s.dir < 0, ink);
          if (s.sink > 0) for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (L.d[y * n + x] && y >= bedTop(x) - 1 && Math.abs(x - s.x) < 11) L.d[y * n + x] = 0;
          for (let i = 0; i < n * n; i++) if (L.d[i]) { d[i] = L.d[i]; L.d[i] = 0; }
          if (s.pop) { const hx0 = Math.round(s.x) - 1, hy0 = Math.round(s.y - 7 + s.sink) - 1; rect(g, hx0, hy0, 2, 1, BD[4]); put(g, hx0 + 2, hy0 + 1, BD[3]); }
        }
        if (s.inWheel) for (let a = 0.15; a < Math.PI - 0.15; a += 0.05) put(g, wx + Math.cos(a) * (wr - 0.5), wy + Math.sin(a) * (wr - 0.5), a > 0.6 && a < 2.4 ? WH[2] : WH[1]);

        // Burrow mound
        if (s.hidden || s.sink > 2) {
          const mx2 = Math.round(s.x), mh = s.hidden ? 3 + (fr(t * 2) < 0.5 ? 1 : 0) : 2;
          for (let x = mx2 - 6; x <= mx2 + 6; x++) {
            const top = bedTop(x) - Math.round(mh * (1 - Math.pow((x - mx2) / 6.5, 2)));
            for (let y = top; y < bedTop(x); y++) put(g, x, y, bedAt(x, y + 3));
            if (top < bedTop(x)) put(g, x, top, BD[4]);
          }
          for (let k = 0; k < 4; k++) {
            const ph = fr(t * 1.3 + k * 0.25), fx = mx2 + (k - 1.5) * 2.5 * ph * 1.6, fy = bedTop(mx2) - 2 - Math.sin(ph * Math.PI) * 6;
            if (ph < 0.9) { put(g, fx, fy, BD[4]); put(g, fx + 1, fy, BD[3]); }
          }
        }

        // Water bottle drip
        if (hasBottle) {
          const ph = fr(t / 3.1 + 0.2), dy = ph < 0.6 ? 0 : (ph - 0.6) / 0.4;
          if (ph < 0.6) { if (ph > 0.25) put(g, tipX, tipY + 1, mix(hx('#8cc8ec'), WHITE, 0.3)); }
          else {
            const y = tipY + 1 + dy * dy * (bedTop(tipX) - tipY - 1);
            if (dy < 0.92) { put(g, tipX, y, hx('#bfe6ff')); put(g, tipX, y + 1, hx('#7ab8e4')); }
            else { const by2 = bedTop(tipX) - 1; put(g, tipX - 1, by2, hx('#bfe6ff')); put(g, tipX + 1, by2, hx('#bfe6ff')); }
          }
          const bu = fr(t / 3.1 + 0.2 - 0.62);
          if (bu < 0.35) { const yb = btBot - 2 - bu / 0.35 * 12; if (yb > btTop + 6) put(g, bottleX - 1, yb, water[3]); }
        }

        // Dropped sunflower seeds & crunch crumbs on tap
        for (const [dt0, sx, sy, onW] of dropped) {
          const age = t - dt0;
          if (age < 0 || age > 2.4) continue;
          if (onW) {
            const u = age / 1.4;
            if (u < 1) for (let k = 0; k < 4; k++) {
              const a = k * 1.57 + u * 4, r = 3 + u * 9;
              drawSpark(g, sx + Math.cos(a) * r, sy + Math.sin(a) * r, hx('#ffd86a'), WHITE, 0);
            }
          } else {
            for (let k = -1; k <= 1; k++) {
              const fall = Math.min(1, age / 0.42);
              const px2 = cl(sx + k * 2.5, 4, n - 5);
              const py2 = sy + (bedTop(Math.round(px2)) - 1 - sy) * fall * fall;
              if (age < 0.9) { put(g, px2, py2, hx('#3a3438')); put(g, px2 + 1, py2, hx('#ece8dc')); }
            }
            if (age > 0.55 && age < 1.5) {
              const u = (age - 0.55) / 0.95;
              put(g, s.x + s.dir * 5 + u * 3, s.y - 2 - u * 4, hx('#ffe28a'));
              put(g, s.x + s.dir * 3 - u * 2, s.y - 3 - u * 3, hx('#ece8dc'));
            }
          }
        }
        // Dragging treat lure
        if (dragging) {
          rect(g, Math.round(mx - 1), Math.round(my - 1), 3, 2, hx('#f4c860'));
          put(g, Math.round(mx), Math.round(my - 1), WHITE);
          put(g, Math.round(mx - 1), Math.round(my + 1), hx('#3a3438'));
        }

        // Rare Find overlays on Hamster Wheel
        if (rf.tier === 1) {
          // Rare · Golden Seed: gleaming prized golden sunflower seed trophy on brass pedestal
          const gx = cl(bowlX - 2, 6, n - 8), gy = bedTop(gx) - 3;
          rect(g, gx - 2, gy + 1, 5, 2, hx('#b88420')); put(g, gx, gy + 1, hx('#ffe270'));
          rect(g, gx - 1, gy - 3, 3, 4, ink);
          put(g, gx, gy - 3, hx('#fff4b4')); put(g, gx - 1, gy - 2, hx('#f2c038')); put(g, gx, gy - 2, WHITE); put(g, gx + 1, gy - 2, hx('#dca024'));
          put(g, gx, gy - 1, hx('#f2c038'));
          if ((Math.floor(t * 5) % 4) === 0) drawSpark(g, gx, gy - 4, hx('#ffe060'), WHITE, 1);
        } else if (rf.tier === 2) {
          // Secret · Tiny Mouse peeking out of the bedding with pink ears and curled tail
          const mpx = cl(bowlX + 3, 10, n - 8), mpy = bedTop(mpx) - 2 + (Math.sin(t * 3.5) > 0.5 ? -1 : 0);
          rect(g, mpx - 3, mpy - 2, 6, 4, ink);
          rect(g, mpx - 2, mpy - 1, 4, 2, hx('#eae6ee')); put(g, mpx - 1, mpy - 1, WHITE);
          put(g, mpx - 2, mpy - 3, hx('#f298ac')); put(g, mpx, mpy - 3, hx('#f298ac')); // pink round ears
          put(g, mpx + 1, mpy - 1, ink); put(g, mpx + 2, mpy, hx('#f298ac')); // eye & nose
          const tw = Math.sin(t * 6) > 0 ? 1 : 0;
          put(g, mpx - 4, mpy + 1, hx('#e68ca0')); put(g, mpx - 5, mpy + tw, hx('#e68ca0')); // tail
        }

        blitOverlay(d, frontOvH);
        if (flip) mirror(g);
      };
    },
  });

  // ================================================================================
  // 3. BUDGIE CAGE
  // ================================================================================
  const BUDS = {
    Green:  { body: ramp('#163a1a #24642a #3c9a36 #6cc84c #a8ec7c'), face: ramp('#b8961e #eed23e #fff27a'), bar: hx('#1c1e16'), tail: ramp('#14304e #24507a'), cere: hx('#3a5ac8') },
    Blue:   { body: ramp('#10204e #1a3a86 #2c62c0 #5894e0 #98c8f6'), face: ramp('#aab2c4 #e6eaf2 #ffffff'), bar: hx('#16161e'), tail: ramp('#0e1e48 #1c3678'), cere: hx('#c89a6a') },
    Yellow: { body: ramp('#6a5010 #a8841c #dab22c #f2d656 #fff29c'), face: ramp('#c4a430 #f2da58 #fff8b4'), bar: hx('#b8902c'), tail: ramp('#a88a3a #d4b85a'), cere: hx('#d0a882') },
    White:  { body: ramp('#56607a #8894ac #bac6da #dce6f2 #f8fbff'), face: ramp('#b0b8c8 #eaeef4 #ffffff'), bar: hx('#5a6276'), tail: ramp('#4a5878 #70809e'), cere: hx('#6a7ad0') },
    Violet: { body: ramp('#2a1852 #4a2a88 #7448c0 #a278e4 #d4b8fa'), face: ramp('#b8b4cc #ebe8f4 #ffffff'), bar: hx('#1e162a'), tail: ramp('#24144a #442882'), cere: hx('#d09c7c') },
    Pied:   { body: ramp('#18407a #2a6ec0 #e6c438 #f6e068 #fff6a8'), face: ramp('#c0a224 #f0d648 #fff498'), bar: hx('#1c202a'), tail: ramp('#163058 #2a568e'), cere: hx('#3a62cc') },
  };
  const SUNS = {
    Morning: { wall: ramp('#2c3650 #404e68 #566680 #74869e #9caebc'), sky: ramp('#6494c2 #80acd4 #a0c4e2'), sun: hx('#ffe6a8'), tint: [hx('#2e3a5c'), 0.08], ink: hx('#0e1220'), trim: ramp('#848c9e #bec4d0 #e6eaf0') },
    Noon:    { wall: ramp('#4c424c #685c62 #867a7c #a69a96 #cabeb2'), sky: ramp('#4686ca #6ea4dc #a0c8ec'), sun: hx('#fff4d0'), tint: [hx('#4a4058'), 0.05], ink: hx('#160e16'), trim: ramp('#98908e #ccc4bc #f0eae2') },
    Evening: { wall: ramp('#2a1e38 #42304c #5e4058 #845466 #b07470'), sky: ramp('#d88856 #eeac6e #fcd494'), sun: hx('#ffb864'), tint: [hx('#2a1840'), 0.12], ink: hx('#100816'), trim: ramp('#7a5e66 #b08a84 #dab4a0'), disc: true },
  };
  const METALS = {
    'Brass Dome':   { r: ramp('#4a3010 #8a6020 #c8962e #ecc45a #fff0a8'), style: 'dome' },
    'Pagoda':       { r: ramp('#5a1a1c #942c2a #c84a3c #e87e62 #f8b896'), style: 'pagoda' },
    'Hanging Ring': { r: ramp('#5e6478 #9ca2b4 #d2d6e0 #eceef4 #ffffff'), style: 'hanging' },
    'Wrought Arch': { r: ramp('#242a38 #465064 #727e94 #a4b0c4 #dce4f0'), style: 'arch' },
  };

  add({
    name: 'Budgie Cage', countTraits: ["Birds","Cage","Rare Find"], seed: 0, sizes: [50], fps: 12,
    interactive: 'Tap to chime the bell & launch musical notes (budgies chirp & fluff!); hold & drag to push the swing or whistle a tune they follow.',
    recipe: 'Two budgies in a brass dome, pagoda, wrought arch, or hanging cage beside a window overlooking gardens, rainy roofs, cherry blossoms, or starry dusk. One rides the swing while the other hops to peck its mirror, millet, or bell. Tap to ring and launch musical notes; hold and drag to swing the perch.',
    make(R, U, g) {
      const { n, d } = g;
      const leg = legOf(g, 'Budgie Cage', ['Eclipse Aviary', 'Holo-Perch Deck', 'Lantern Spirits']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');

      // Standard rolls (always consumed identically)
      const seed = R.int(1, 9999);
      const timeK = pickH(R, g, 'Morning', [['Morning', 36], ['Noon', 32], ['Evening', 32]]);
      const cageK = pickH(R, g, 'Brass Dome', [['Brass Dome', 34], ['Pagoda', 24], ['Hanging Ring', 22], ['Wrought Arch', 20]]);
      const viewK = pickH(R, g, 'Sunny Garden', [['Sunny Garden', 34], ['Rainy Roofs', 24], ['Cherry Blossoms', 22], ['Starry Dusk', 20]]);
      const toyK = pickH(R, g, 'Brass Bell', [['Brass Bell', 36], ['Bead Ladder', 28], ['Millet Spray', 20], ['Paper Pinwheel', 16]]);
      const pairK = pickH(R, g, 'Green & Blue', [['Green & Blue', 30], ['Cobalt & Gold', 22], ['Pastel Pair', 18], ['Emerald Pair', 16], ['Pied Rare', 14]]);
      const flip = g.home ? false : R.bool(0.45);
      const cxR = R.int(29, 32), hwR = R.int(15, 16), domeTR = R.int(5, 7), pjR = R.int(-1, 1), wx1R = R.int(14, 18);
      const plantRoll = R.bool(0.68), plantXR = R.int(3, 8), phR = R.range(0, 20), sphR = R.range(0, 10);

      // Rotated ellipse helper + shared budgie sprite drawer
      function rell(L, ex, ey, rx, ry, ang, fn) {
        const ca = Math.cos(ang), sa = Math.sin(ang), R0 = Math.max(rx, ry) + 1;
        for (let y = Math.floor(ey - R0); y <= ey + R0; y++) for (let x = Math.floor(ex - R0); x <= ex + R0; x++) {
          const dx = x + 0.5 - ex, dy = y + 0.5 - ey, nx = (dx * ca + dy * sa) / rx, ny = (-dx * sa + dy * ca) / ry;
          if (nx * nx + ny * ny > 1) continue;
          const c = fn(x, y, nx, ny); if (c) put(L, x, y, c);
        }
      }
      const BN = 22, F = canvas(BN), SC = canvas(n);
      function drawBudgie(Bc, st, lx, ink, tintFn) {
        F.d.fill(0);
        const fl = st.fluff, lean = -0.4, bx = 7.4, by = 9, hx0 = 10 + st.peck, hy0 = 3.5 + st.peck * 0.8 + st.bob;
        const barC = mix(Bc.bar, Bc.body[1], 0.35), edge = mix(Bc.face[1], Bc.body[3], 0.3);
        for (let k = 0; k < 8; k++) {
          const x = 5 - k * 0.55, y = 13 + k;
          put(F, x, y, Bc.tail[1]); if (k < 6) put(F, x + 1, y, k > 3 ? Bc.tail[0] : Bc.tail[1]);
        }
        const rx = 3.6 + fl * 1.1, ry = 5.8 + fl * 0.6;
        rell(F, bx, by, rx, ry, lean, (x, y, nx, ny) => (fl > 0.3 && nx * nx + ny * ny > 0.75 && K.hash(x, y, 3) < 0.45 ? 0 : tone5(nx, ny, lx, Bc.body)));
        const scal = (x, y, nx, ny) => {
          const k = Math.floor((ny + 1) * 3.2);
          if (ny > 0.75) return Bc.tail[1];
          return (Math.floor((ny + 1) * 6.4) % 2 === 0) && (x + k) % 3 !== 0 ? edge : barC;
        };
        if (st.wings) rell(F, bx - 3.2, by - 4, 2.5, 4.5, -1.1, scal);
        else rell(F, bx - 1.7, by + 0.6, 2.1, 4.5, lean, scal);
        K.ell(F, hx0, hy0, 3.4 + fl * 0.4, 3.1 + fl * 0.3, (x, y, nx, ny) => (nx > -0.25 && ny > -0.45 ? (nx > 0.4 && ny < 0.1 ? Bc.face[2] : Bc.face[1]) : ((y & 1) ? barC : Bc.face[nx > -0.5 ? 2 : 1])));
        put(F, hx0 - 0.5, hy0 + 3, Bc.bar); put(F, hx0 + 1.5, hy0 + 3, Bc.bar);
        put(F, hx0 + 1, hy0 - 1, ink);
        put(F, hx0 + 3, hy0 - 0.4, Bc.cere);
        const bk = tintFn(hx('#e8c48a')), bk2 = tintFn(hx('#b08a5a'));
        put(F, hx0 + 3, hy0 + 0.6, bk); put(F, hx0 + 4, hy0 + 0.6, bk); put(F, hx0 + 3, hy0 + 1.6 + (st.chirp ? 1 : 0), bk2);
        const ft = tintFn(hx('#c08a8a')); put(F, 7, 14, ft); put(F, 9, 14, ft);
      }

      // ========================================================================
      // LEGENDARY EDITIONS FOR BUDGIE CAGE
      // ========================================================================
      if (leg) {
        const LR = leg.R;
        const lSeed = LR.int(1, 9999);
        const lPair = wpick(LR, [[['Green', 'Blue'], 4], [['Yellow', 'Violet'], 3], [['Pied', 'White'], 3]]);

        // ---------------- LEG 0: ECLIPSE AVIARY (Astral/Space · Total Solar Eclipse) ----------------
        if (leg.id === 0) {
          const corK = wpick(LR, [['Solar Gold', 4], ['Blood Eclipse', 3], ['Blue Supergiant', 3]]);
          const ringK = wpick(LR, [['Astrolabe Ring', 4], ['Solar Arch', 3], ['Orbital Halo', 3]]);
          const flareK = wpick(LR, [['Diamond Ring', 4], ['Twin Prominence', 3], ['Comet Veil', 3]]);
          T(g, 'Corona', corK); T(g, 'Ring', ringK); T(g, 'Flare', flareK);

          const EC = {
            'Solar Gold': {
              void: ramp('#050714 #0b1026 #151e40'),
              cor:  ramp('#681e12 #c24c16 #f8a42c #ffe888'),
              rim:  hx('#fff8cc'),
              met:  ramp('#101428 #242c4c #4c5678'),
              acc:  hx('#8cd4ff'),
            },
            'Blood Eclipse': {
              void: ramp('#0d0512 #1a0b22 #2e1438'),
              cor:  ramp('#5c0e24 #b62034 #f05c3c #ffbe6c'),
              rim:  hx('#fff0c4'),
              met:  ramp('#1a0c1e #341a38 #5c345c'),
              acc:  hx('#ff96b8'),
            },
            'Blue Supergiant': {
              void: ramp('#040818 #0a1430 #14244e'),
              cor:  ramp('#123688 #2678d8 #70ceff #dcf8ff'),
              rim:  hx('#f4feff'),
              met:  ramp('#0a1228 #1c2c52 #3c5686'),
              acc:  hx('#ffd87a'),
            },
          }[corK];
          const ink = EC.void[0];
          const ex = 25, ey = 17, rMoon = 7.0;

          // Precompute pitch-dark cosmos + concentrated blazing solar eclipse corona + crisp stars!
          const bg = new Uint32Array(n * n), G = { n, d: bg };
          for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
            const dx = x - ex, dy = y - ey, r = Math.hypot(dx, dy), ang = Math.atan2(dy, dx);
            let c = EC.void[0];
            if (r < rMoon) {
              const limb = r > rMoon - 1.2 && (dx * -0.5 + dy * 0.6) > 1.8;
              c = limb ? EC.void[1] : EC.void[0];
            } else if (r < rMoon + 1.4) {
              c = r < rMoon + 0.75 ? WHITE : EC.rim;
            } else {
              // Tight, dramatic radial solar corona streamers against vast open dark cosmos!
              const streamer = 1 + 0.35 * Math.sin(ang * 4 + lSeed) + 0.20 * Math.cos(ang * 7 - lSeed * 0.6);
              const reach = (r - rMoon) / (7.5 * streamer);
              const val = 1 - reach + (X.dith4(x, y) - 0.5) * 0.14;
              if (val > 0.72) c = EC.cor[3];
              else if (val > 0.48) c = EC.cor[2];
              else if (val > 0.24) c = EC.cor[1];
              else if (val > 0.08) c = EC.cor[0];
              else if (val > -0.08) c = EC.void[1];
            }
            bg[y * n + x] = c;
          }
          // Deep-space crisp starfield in open dark cosmos
          const stars = [];
          for (let k = 0; k < 30; k++) {
            const sx = LR.int(1, n - 2), sy = LR.int(1, n - 2);
            if (Math.hypot(sx - ex, sy - ey) > rMoon + 5) {
              stars.push([sx, sy, LR.range(0, TAU), k % 4 === 0]);
              bg[sy * n + sx] = k & 1 ? EC.acc : EC.rim;
            }
          }

          // Celestial cage architecture (3 distinct cosmic silhouettes, rim-lit by the eclipse!)
          const cageBuf = new Uint32Array(n * n), CG = { n, d: cageBuf };
          if (ringK === 'Astrolabe Ring') {
            for (let a = 0; a < TAU; a += 0.015) {
              const px = ex + Math.cos(a) * 20.5, py = 24 + Math.sin(a) * 20.5;
              const pxIn = ex + Math.cos(a) * 19.5, pyIn = 24 + Math.sin(a) * 19.5;
              put(CG, px, py, EC.met[1]);
              put(CG, pxIn, pyIn, Math.sin(a) < 0.2 ? EC.cor[3] : EC.cor[2]);
            }
            for (let k = 0; k < 12; k++) {
              const a = k * TAU / 12;
              put(CG, ex + Math.cos(a) * 21.6, 24 + Math.sin(a) * 21.6, k % 3 === 0 ? EC.rim : EC.cor[2]);
            }
            X.line(CG, ex, 0, ex, 3, EC.cor[2]); put(CG, ex, 2, WHITE);
          } else if (ringK === 'Solar Arch') {
            for (let a = Math.PI; a <= TAU; a += 0.015) {
              const ax = ex + Math.cos(a) * 20.5, ay = 19 + Math.sin(a) * 15.5;
              put(CG, ax, ay, EC.met[1]); put(CG, ex + Math.cos(a) * 19.3, 19 + Math.sin(a) * 14.3, EC.cor[3]);
            }
            for (const sd of [-1, 1]) {
              for (let y = 19; y < 44; y++) {
                put(CG, ex + sd * 20.5, y, EC.met[1]);
                put(CG, ex + sd * 19.5, y, EC.cor[2]);
              }
            }
            rect(CG, 4, 43, 42, 3, EC.met[0]); rect(CG, 5, 43, 40, 1, EC.cor[2]);
          } else {
            for (let a = 0; a < TAU; a += 0.015) {
              const rx2 = Math.cos(a) * 22.5, ry2 = Math.sin(a) * 7.5;
              const px = ex + rx2 * 0.92 - ry2 * 0.39, py = ey + 4 + rx2 * 0.39 + ry2 * 0.92;
              if (Math.sin(a) > 0 || Math.hypot(px - ex, py - ey) > rMoon + 1) {
                put(CG, px, py, Math.sin(a) > 0 ? EC.cor[3] : EC.cor[1]);
                put(CG, px, py + 1, EC.met[0]);
              }
            }
            for (const [mxM, myM] of [[7, 11], [43, 30]]) {
              ell(CG, mxM, myM, 2.2, 2.2, EC.met[0]);
              put(CG, mxM + (mxM < ex ? 1 : -1), myM, EC.rim);
              put(CG, mxM + (mxM < ex ? 1 : -1), myM + (myM < ey ? 1 : -1), EC.cor[2]);
            }
          }
          // Rim-lit lower orbital perch bar (cleanly below the eclipse!)
          for (let x = 10; x <= 40; x++) {
            const py = Math.round(38 + ((x - ex) * (x - ex)) * 0.007);
            put(CG, x, py, EC.cor[3]); put(CG, x, py + 1, EC.met[1]);
          }
          const cageOv = packOverlay(cageBuf);

          // Crisp rim-lit dark cosmic-indigo budgie silhouettes (unmistakable against pitch space!)
          const silA = {
            body: [EC.void[0], EC.met[0], EC.met[1], EC.cor[2], EC.rim],
            face: [EC.met[1], EC.cor[2], WHITE],
            bar: EC.void[0],
            tail: [EC.met[0], EC.cor[2]],
            cere: WHITE,
          };
          const silB = {
            body: [EC.void[0], EC.met[0], EC.met[2], EC.cor[3], WHITE],
            face: [EC.met[1], EC.cor[3], WHITE],
            bar: EC.void[0],
            tail: [EC.met[0], EC.cor[3]],
            cere: EC.acc,
          };

          const surges = [];
          return (t) => {
            d.set(bg);
            for (const tp of g.input.taps()) surges.push([t, tp.x * n, tp.y * n]);
            const dragging = g.input.down && g.input.inside;
            const mx = g.input.x * n, my = g.input.y * n;

            let surge = dragging ? 0.55 : 0;
            for (const [st0] of surges) if (t - st0 >= 0 && t - st0 < 1.6) surge = Math.max(surge, 1 - (t - st0) / 1.6);

            // Twinkling cosmic stars
            for (const [sx, sy, sp, big] of stars) {
              const tw = Math.sin(t * 3.2 + sp);
              if (big && tw > 0.35) drawSpark(g, sx, sy, EC.cor[2], WHITE, 1);
              else put(g, sx, sy, tw > 0 ? WHITE : EC.void[2]);
            }

            // Blazing Diamond-Ring burst / Twin Prominence / Comet Veil!
            const drX = ex + 5.2, drY = ey - 5.2;
            if (flareK === 'Twin Prominence') {
              for (const sd of [-1, 1]) {
                const ph = Math.sin(t * 3 + sd) * 1.0;
                for (let a = -0.6; a <= 0.6; a += 0.14) {
                  const rad = rMoon + 1.2 + Math.cos(a * 2.4) * (2.6 + surge * 2.2 + ph);
                  const ang = (sd < 0 ? Math.PI + 0.25 : -0.25) + a;
                  put(g, ex + Math.cos(ang) * rad, ey + Math.sin(ang) * rad, Math.abs(a) < 0.3 ? WHITE : EC.cor[2]);
                }
              }
            } else if (flareK === 'Comet Veil') {
              const cu = fr(t * 0.24 + lSeed * 0.1);
              const cx2 = 4 + cu * 42, cy2 = 5 + cu * 9 + Math.sin(cu * Math.PI) * -2.5;
              for (let s = 0; s < 12; s++) {
                put(g, cx2 - s * 1.1, cy2 - s * 0.25, s < 2 ? WHITE : s < 6 ? EC.acc : EC.cor[1]);
              }
              drawSpark(g, cx2, cy2, EC.acc, WHITE, 1);
            }
            // Signature blazing Diamond-Ring starburst on upper-right lunar limb!
            const fSz = (surge > 0.3 || Math.sin(t * 4) > 0.35) ? 2 : 1;
            drawSpark(g, drX, drY, EC.cor[3], WHITE, fSz);
            if (fSz === 2) {
              put(g, drX - 3, drY, EC.cor[2]); put(g, drX + 3, drY, EC.cor[2]);
              put(g, drX, drY - 3, EC.cor[2]); put(g, drX, drY + 3, EC.cor[2]);
              put(g, drX - 1, drY - 1, WHITE); put(g, drX + 1, drY + 1, WHITE);
            }

            // Blit precomputed rim-lit celestial cage
            blitOverlay(d, cageOv);

            // Cleanly framed left-mid swing budgie & lower-right perch budgie (zero moon overlap!)
            const sA = dragging ? cl((mx - 15) * 0.035, -0.45, 0.45) : Math.sin(t * 1.9) * 0.14;
            const sxC = 14 + Math.sin(sA) * 7, syC = 22 + Math.cos(sA) * 7;
            X.line(g, 11, 14, sxC - 3, syC, EC.cor[2]); X.line(g, 17, 14, sxC + 3, syC, EC.cor[2]);
            rect(g, Math.round(sxC - 3), Math.round(syC), 7, 1, EC.rim);
            rect(g, Math.round(sxC - 3), Math.round(syC + 1), 7, 1, EC.met[0]);

            const exc = surge > 0.2;
            const rimCol = surge > 0.4 ? WHITE : EC.cor[3];
            drawBudgie(silA, { peck: 0, fluff: exc ? 0.55 : 0, wings: exc && fr(t * 6) < 0.5 ? 1 : 0, chirp: exc || fr(t * 0.9) < 0.16 ? 1 : 0, bob: exc ? 1 : 0 }, 0.75, WHITE, () => EC.cor[3]);
            paste(g, F, sxC - 8, syC - 15, false, rimCol);

            drawBudgie(silB, { peck: fr(t * 1.4) < 0.22 ? 1 : 0, fluff: 0, wings: exc ? 1 : 0, chirp: exc || fr(t * 1.1) < 0.16 ? 1 : 0, bob: 0 }, -0.75, WHITE, () => EC.cor[3]);
            paste(g, F, 34 - 13, 38 - 15, true, rimCol);

            // Expanding solar shockwave & glowing star-notes on tap + comet cursor on drag
            for (const [st0, tx, ty] of surges) if (t - st0 >= 0 && t - st0 < 1.5) {
              const u = (t - st0) / 1.5, rad = 3 + u * 16;
              for (let a = 0; a < TAU; a += 0.35) {
                put(g, ex + Math.cos(a) * (rMoon + rad * 0.7), ey + Math.sin(a) * (rMoon + rad * 0.7), u < 0.4 ? WHITE : EC.cor[3]);
              }
              drawNote(g, tx + Math.sin(u * 6) * 2, ty - u * 10, WHITE, EC.cor[1]);
              drawSpark(g, tx, ty - u * 5, EC.cor[2], WHITE, u < 0.4 ? 1 : 0);
            }
            if (dragging) {
              drawSpark(g, mx, my, EC.cor[3], WHITE, 2);
              put(g, mx - 2, my + 1, EC.cor[2]); put(g, mx - 4, my + 2, EC.cor[1]);
            }
          };
        }

        // ---------------- LEG 1: HOLO-PERCH DECK (Futuristic · Volumetric Hologram Deck) ----------------
        if (leg.id === 1) {
          const specK = wpick(LR, [['Cyber Cyan', 4], ['Solar Gold', 3], ['Neon Violet', 3]]);
          const emitK = wpick(LR, [['Orbital Pad', 4], ['Prism Pedestal', 3], ['Bridge Console', 3]]);
          const projK = wpick(LR, [['Wireframe Dome', 4], ['Hex Field', 3], ['Scanline Matrix', 3]]);
          T(g, 'Spectrum', specK); T(g, 'Emitter', emitK); T(g, 'Projection', projK);

          const HO = {
            'Cyber Cyan': {
              room: ramp('#060b18 #0c152a #142240 #1f335c'),
              holo: ramp('#0c4c70 #1ca4d8 #74ecff #e8fdff'),
              acc:  ramp('#8c4c10 #e89a28 #ffe274 #fff8cc'),
              met:  ramp('#182234 #324460 #5e789c #a6c4e2 #eef6ff'),
              ink:  hx('#050a16'),
            },
            'Solar Gold': {
              room: ramp('#0f0a18 #1c142a #2c2040 #42305a'),
              holo: ramp('#864810 #e09624 #ffdf68 #fff8cc'),
              acc:  ramp('#105a7c #28bce8 #8ef4ff #ecfeff'),
              met:  ramp('#221c2c #3e344a #6c5e78 #aba0b6 #efe8f2'),
              ink:  hx('#0d0816'),
            },
            'Neon Violet': {
              room: ramp('#0b071a #160f30 #24194a #38286a'),
              holo: ramp('#5e1c98 #a848ec #e09eff #faf0ff'),
              acc:  ramp('#126280 #2ecce8 #92f6ff #ecfeff'),
              met:  ramp('#1c1832 #342e54 #5e5484 #9e94c2 #ece6fa'),
              ink:  hx('#090616'),
            },
          }[specK];
          const MT = HO.met, HL = HO.holo, AC = HO.acc, ink = HO.ink;
          const cx = 25, domeT = 6, domeB = 18, hw = 16, baseY = 39;

          // Precompute dark brushed-metal command chamber + physical metallic emitter base
          const bg = new Uint32Array(n * n), G = { n, d: bg };
          for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
            const seamX = (x === 8 || x === 41) && y < 40;
            const seamY = (y === 14 || y === 28) && (x < 8 || x > 41);
            const band = y < 14 ? 0 : y < 28 ? 1 : y < 40 ? 2 : 1;
            bg[y * n + x] = (seamX || seamY) ? ink : HO.room[band];
          }
          // Subtle recessed chamber floor deck
          for (let y = 41; y < n; y++) for (let x = 0; x < n; x++) bg[y * n + x] = y === 41 ? MT[1] : HO.room[0];

          // Physical chamfered metallic emitter hardware (3 distinct bases!)
          if (emitK === 'Orbital Pad') {
            for (let y = baseY; y < 48; y++) {
              const padW = 19 - Math.max(0, y - 43) * 0.6;
              for (let x = Math.round(cx - padW); x <= Math.round(cx + padW); x++) {
                const u = (x - cx) / padW;
                let c = y === baseY ? MT[4] : y === baseY + 1 ? MT[3] : u < -0.35 ? MT[3] : u > 0.45 ? MT[0] : MT[2];
                if (y === baseY + 1 && Math.abs(u) < 0.72) c = HL[2];
                if (y === baseY && Math.abs(u) < 0.65) c = WHITE;
                if (y === 44 && Math.abs(u) < 0.8) c = MT[0];
                put(G, x, y, c);
              }
            }
          } else if (emitK === 'Prism Pedestal') {
            // Stepped cyber pedestal + twin side convergence pylons
            rect(G, 11, baseY, 28, 9, MT[1]); rect(G, 11, baseY, 28, 1, MT[4]);
            rect(G, 14, baseY, 22, 2, HL[2]); rect(G, 17, baseY, 16, 1, WHITE);
            rect(G, 13, 44, 24, 4, MT[2]); rect(G, 13, 44, 24, 1, MT[3]);
            for (const px of [4, 43]) {
              rect(G, px, 27, 3, 21, MT[1]); rect(G, px, 27, 1, 21, MT[3]);
              put(G, px + 1, 26, WHITE); put(G, px + 1, 27, HL[2]); put(G, px + 1, 33, AC[2]);
            }
          } else {
            // Bridge Console: full-width curved holo-table with dual emitter lenses
            for (let y = baseY; y < n; y++) for (let x = 0; x < n; x++) {
              bg[y * n + x] = y === baseY ? MT[3] : y === baseY + 1 ? MT[2] : y < 45 ? MT[1] : MT[0];
            }
            for (const lx0 of [16, 34]) {
              rect(G, lx0 - 5, baseY, 11, 2, HL[2]); rect(G, lx0 - 3, baseY, 7, 1, WHITE);
            }
            rect(G, 21, baseY + 1, 8, 1, AC[2]);
          }

          // Precompute upward volumetric light cone pixels + holographic dome cage pixels!
          const coneIdx = [], coneY = [];
          for (let y = domeT; y < baseY; y++) {
            const v = (baseY - y) / (baseY - domeT);
            const halfW = 11 + v * 9;
            for (let x = Math.round(cx - halfW); x <= Math.round(cx + halfW); x++) {
              if (x < 1 || x >= n - 1) continue;
              const edge = Math.abs(x - cx) / halfW;
              if (edge > 0.88 || ((x + y) % 5 === 0 && edge < 0.85)) {
                coneIdx.push(y * n + x); coneY.push(y);
              }
            }
          }
          const cagePts = []; // [idx, y, tier (1=dim, 2=bright, 3=accent)]
          const pushCage = (x, y, tier) => {
            x = Math.round(x); y = Math.round(y);
            if (x >= 1 && x < n - 1 && y >= 1 && y < baseY) cagePts.push([y * n + x, y, tier]);
          };
          // Outer holographic dome silhouette (shared across all 3 projections!)
          for (let a = Math.PI; a <= TAU; a += 0.025) pushCage(cx + Math.cos(a) * hw, domeB + Math.sin(a) * (domeB - domeT), 2);
          for (const sx of [cx - hw, cx + hw]) for (let y = domeB; y < baseY; y++) pushCage(sx, y, 2);
          if (projK === 'Wireframe Dome') {
            // Meridian wireframe ribs + latitude rings
            for (const ox of [-8, 0, 8]) {
              for (let y = domeB; y < baseY; y += 2) pushCage(cx + ox, y, 1);
              for (let y = domeT; y < domeB; y++) {
                const dx = ox * Math.sqrt(Math.max(0, 1 - Math.pow((domeB - y) / (domeB - domeT + 0.5), 2)));
                pushCage(cx + dx, y, 1);
              }
            }
            for (const ry of [domeB, 28]) for (let x = cx - hw + 1; x < cx + hw; x += 2) pushCage(x, ry, 1);
          } else if (projK === 'Hex Field') {
            // Holographic hexagonal containment field facets inside dome
            for (let y = domeT + 2; y < baseY - 1; y++) for (let x = cx - hw + 1; x < cx + hw; x++) {
              const inDome = y >= domeB || Math.pow((x - cx) / hw, 2) + Math.pow((domeB - y) / (domeB - domeT), 2) < 0.94;
              if (!inDome) continue;
              const hx2 = ((x - cx + 24) % 6), hy2 = (y % 6);
              if ((hy2 === 0 && hx2 >= 1 && hx2 <= 4) || (hy2 === 3 && (hx2 === 0 || hx2 === 5)) || ((hy2 === 1 || hy2 === 2) && (hx2 === 1 || hx2 === 4))) {
                pushCage(x, y, 1);
              }
            }
          } else {
            // Scanline Matrix: vertical projection struts + crisp HUD targeting brackets [ ]
            for (const ox of [-10, 10]) for (let y = domeB; y < baseY; y += 2) pushCage(cx + ox, y, 1);
            for (const [bx, by, sx, sy] of [[5, 5, 1, 1], [44, 5, -1, 1], [5, 36, 1, -1], [44, 36, -1, -1]]) {
              for (let k = 0; k < 4; k++) { pushCage(bx + k * sx, by, 3); pushCage(bx, by + k * sy, 3); }
            }
          }
          // Glowing holographic perch bars inside projection
          for (let x = cx + 1; x <= cx + hw - 2; x++) pushCage(x, 34, 2);

          const coneArr = new Uint16Array(coneIdx), coneYArr = new Uint8Array(coneY);
          const holoA = { body: [HL[0], HL[1], HL[2], HL[3], WHITE], face: [HL[2], HL[3], WHITE], bar: HL[0], tail: [HL[0], HL[2]], cere: WHITE };
          const holoB = { body: [AC[0], AC[1], AC[2], AC[3], WHITE], face: [AC[2], AC[3], WHITE], bar: AC[0], tail: [AC[0], AC[2]], cere: WHITE };

          // Apply volumetric scanline + micro-glitch pass directly onto scratch budgie canvas F!
          function holoScanF(t, phase, boost, pal) {
            const scanOff = Math.floor(t * 10 + phase);
            const glitchRow = fr(t * 1.7 + phase) < 0.16 ? (Math.floor(t * 19 + phase) % 14) + 2 : -1;
            const fd = F.d;
            for (let y = 0; y < BN; y++) {
              const r = y * BN;
              if (y === glitchRow) {
                for (let x = BN - 1; x > 0; x--) fd[r + x] = fd[r + x - 1];
                fd[r] = 0;
              }
              const scanHit = ((y + scanOff) % 3) === 0;
              const scanDim = ((y + scanOff) % 3) === 2;
              for (let x = 0; x < BN; x++) {
                const v = fd[r + x];
                if (!v) continue;
                if (boost > 0.35 || scanHit) fd[r + x] = mix(v, WHITE, boost > 0.35 ? 0.55 : 0.25);
                else if (scanDim) fd[r + x] = mix(v, pal[0], 0.35);
              }
            }
          }

          const motes = [];
          for (let k = 0; k < 10; k++) motes.push([LR.range(cx - 14, cx + 14), LR.range(8, 37), LR.range(0.7, 1.5), k]);
          const scans = [];

          return (t) => {
            d.set(bg);
            for (const tp of g.input.taps()) scans.push([t, tp.x * n, tp.y * n]);
            const dragging = g.input.down && g.input.inside;
            const mx = g.input.x * n, my = g.input.y * n;

            let scanBoost = dragging ? 0.5 : 0;
            let beamY = -99;
            for (const [st0] of scans) if (t - st0 >= 0 && t - st0 < 1.5) {
              const u = (t - st0) / 1.5;
              scanBoost = Math.max(scanBoost, 1 - u);
              if (u < 0.65) beamY = Math.round(baseY - (u / 0.65) * (baseY - domeT));
            }

            // Volumetric upward light-cone rays with live scanline flicker
            const scanTick = Math.floor(t * 10);
            for (let k = 0; k < coneArr.length; k++) {
              const cy2 = coneYArr[k];
              if (((cy2 + scanTick) & 3) === 0 || scanBoost > 0.3) {
                d[coneArr[k]] = mix(d[coneArr[k]], HL[1], 0.32 + scanBoost * 0.2);
              }
            }
            if (emitK === 'Prism Pedestal') {
              X.line(g, 5, 26, cx - 8, 22, HL[1]); X.line(g, 44, 26, cx + 8, 22, HL[1]);
            }

            // Physical emitter animated telemetry LEDs & equalizer bars
            for (let k = 0; k < 5; k++) {
              const on = ((Math.floor(t * 5) + k) % 3) === 0;
              put(g, 16 + k * 4, 43, on ? AC[2] : HL[1]);
              if (emitK === 'Bridge Console') {
                const bh = 1 + ((Math.floor(t * 6 + k * 2)) % 3);
                rect(g, 4 + k * 2, 47 - bh, 1, bh, k & 1 ? HL[2] : AC[2]);
              }
            }
            // Upper-left mini HUD telemetry waveform
            for (let x = 2; x < 10; x++) {
              const wy2 = 5 + Math.round(Math.sin(x * 0.9 + t * 8) * 1.4);
              put(g, x, wy2, AC[2]);
            }

            // Blit rear holographic lattice/wireframe BEFORE budgies so birds read razor-clean!
            for (let k = 0; k < cagePts.length; k++) {
              const [idx, cy2, tier] = cagePts[k];
              if (tier !== 1) continue;
              const onScan = ((cy2 + scanTick) % 5) === 0;
              d[idx] = (Math.abs(cy2 - beamY) < 2) ? HL[3] : onScan ? HL[2] : HL[0];
            }

            // Holographic swing & two translucent scanline-sliced 3D budgies!
            const sA = dragging ? cl((mx - 20) * 0.035, -0.45, 0.45) : Math.sin(t * 2.0) * 0.16;
            const sxC = 20 + Math.sin(sA) * 8, syC = 15 + Math.cos(sA) * 8;
            X.line(g, 17, 10, sxC - 3, syC, HL[1]); X.line(g, 23, 10, sxC + 3, syC, HL[1]);
            rect(g, Math.round(sxC - 3), Math.round(syC), 7, 1, HL[3]);

            const exc = scanBoost > 0.2;
            drawBudgie(holoA, { peck: 0, fluff: exc ? 0.5 : 0, wings: exc && fr(t * 6) < 0.5 ? 1 : 0, chirp: exc || fr(t * 0.9) < 0.15 ? 1 : 0, bob: exc ? 1 : 0 }, -0.5, HL[0], () => HL[3]);
            holoScanF(t, 0, scanBoost, HL);
            paste(g, F, sxC - 8, syC - 15, false, HL[1]);

            drawBudgie(holoB, { peck: fr(t * 1.5) < 0.25 ? 1 : 0, fluff: 0, wings: exc ? 1 : 0, chirp: exc || fr(t * 1.1) < 0.15 ? 1 : 0, bob: 0 }, -0.5, AC[0], () => AC[3]);
            holoScanF(t, 3.1, scanBoost, AC);
            paste(g, F, cx + 8 - 13, 34 - 15, true, AC[1]);

            // Blit outer holographic dome rim & HUD brackets OVER budgies!
            for (let k = 0; k < cagePts.length; k++) {
              const [idx, cy2, tier] = cagePts[k];
              if (tier === 1) continue;
              const onScan = ((cy2 + scanTick) % 5) === 0;
              d[idx] = tier === 3 ? (onScan ? WHITE : AC[2]) : (Math.abs(cy2 - beamY) < 2) ? WHITE : onScan ? HL[3] : HL[2];
            }

            // Rising holographic data motes inside the light cone
            for (const [fx, fy, sp, k] of motes) {
              const py = baseY - 2 - ((baseY - fy + t * 7 * sp) % (baseY - domeT - 3));
              const px = fx + Math.sin(t * 2 + k) * 1.2;
              put(g, px, py, (k % 3 === 0) ? AC[2] : HL[3]);
            }

            // Sweeping white-core recalibration scan-beam & holo-notes on tap!
            if (beamY >= domeT && beamY < baseY) {
              for (let x = cx - hw + 1; x < cx + hw; x++) put(g, x, beamY, (x & 1) ? WHITE : HL[3]);
            }
            for (const [st0, tx, ty] of scans) if (t - st0 >= 0 && t - st0 < 1.5) {
              const u = (t - st0) / 1.5;
              drawNote(g, tx + Math.sin(u * 6) * 2, ty - u * 10, u < 0.4 ? WHITE : AC[2], HL[0]);
              drawSpark(g, tx, ty - u * 4, HL[3], WHITE, u < 0.35 ? 1 : 0);
            }
            // Dragging: holographic targeting reticle + projection beam from emitter!
            if (dragging) {
              X.line(g, cx, baseY, mx, my, HL[1]);
              drawSpark(g, mx, my, AC[2], WHITE, 1);
              put(g, mx - 3, my - 3, HL[3]); put(g, mx + 3, my - 3, HL[3]);
              put(g, mx - 3, my + 3, HL[3]); put(g, mx + 3, my + 3, HL[3]);
            }
          };
        }

        // ---------------- LEG 2: LANTERN SPIRITS ----------------
        {
          const flK = wpick(LR, [['Amber Gold', 4], ['Spirit Cyan', 3], ['Lotus Rose', 3]]);
          const lanK = wpick(LR, [['Paper Pagoda', 4], ['Filigree Orb', 3], ['Hex Shrine', 3]]);
          const nightK = wpick(LR, [['Firefly Marsh', 4], ['Starry Lake', 3], ['Bamboo Mist', 3]]);
          T(g, 'Flame', flK); T(g, 'Lantern', lanK); T(g, 'Night', nightK); T(g, 'Birds', lPair[0] + ' & ' + lPair[1]);

          const FL = flK === 'Spirit Cyan'
            ? { core: ramp('#185872 #329cb4 #72e0ec #c8fcff #ffffff'), glow: hx('#58d4e8'), bg: ramp('#060c1a #0c162c #142240 #1e3258'), ink: hx('#060c18') }
            : flK === 'Lotus Rose'
            ? { core: ramp('#7a1c46 #c44072 #f682a8 #ffcce0 #ffffff'), glow: hx('#f078a0'), bg: ramp('#10081c #1c102e #2c1844 #40245c'), ink: hx('#0e0616') }
            : { core: ramp('#7e3a10 #c86c1c #f8b238 #ffe88c #ffffff'), glow: hx('#ffbe52'), bg: ramp('#080a1c #10142e #1a2044 #28305c'), ink: hx('#080814') };
          const gold = ramp('#624014 #a47024 #dfb044 #ffe68e');
          const ink = FL.ink, lx = -0.4;
          const spA = { body: FL.core, face: [FL.core[2], FL.core[3], WHITE], bar: FL.core[0], tail: [FL.core[1], FL.core[2]], cere: WHITE };
          const spB = { body: FL.core, face: [FL.core[2], FL.core[3], WHITE], bar: FL.core[0], tail: [FL.core[1], FL.core[2]], cere: gold[3] };

          const bg = new Uint32Array(n * n), G = { n, d: bg };
          for (let y = 0; y < 40; y++) for (let x = 0; x < n; x++) {
            const v = (y / 40) * 3 + (X.dith4(x, y) - 0.5) * 0.4;
            bg[y * n + x] = FL.bg[cl(Math.floor(v), 0, 3)];
          }
          // Water / marsh / bamboo horizon at bottom
          for (let y = 40; y < n; y++) for (let x = 0; x < n; x++) {
            const rip = ((x + y * 3) % 7 === 0) ? 1 : 0;
            bg[y * n + x] = FL.bg[cl(rip, 0, 2)];
          }
          if (nightK === 'Bamboo Mist') {
            for (const bx of [4, 8, 43, 47]) for (let y = 0; y < 46; y++) { bg[y * n + bx] = FL.bg[2]; if (y % 9 === 0) bg[y * n + bx] = FL.bg[3]; }
          } else if (nightK === 'Starry Lake') {
            for (let k = 0; k < 16; k++) { const sx = LR.int(2, 47), sy = LR.int(2, 24); bg[sy * n + sx] = k & 1 ? WHITE : FL.core[3]; }
          } else {
            for (let x = 0; x < n; x += 5) { const h = 4 + (x % 3) * 2; X.line(G, x, 46, x + 1, 46 - h, FL.bg[2]); }
          }
          // Warm lantern ambient halo pre-baked in center
          const cx = 25, cyL = 23;
          K.glow(G, cx, cyL, 22, FL.glow, 5, 0.36);

          // Lantern frame geometry (3 distinct silhouettes!)
          const frame = new Uint32Array(n * n), FR = { n, d: frame };
          X.line(FR, cx, 0, cx, 6, gold[2]);
          if (lanK === 'Filigree Orb') {
            for (let a = 0; a < TAU; a += 0.02) {
              put(FR, cx + Math.cos(a) * 16.5, cyL + Math.sin(a) * 15.5, Math.sin(a) < 0 ? gold[3] : gold[1]);
              put(FR, cx + Math.cos(a) * 9, cyL + Math.sin(a) * 15.5, gold[1]);
            }
            rect(FR, cx - 5, 6, 11, 2, gold[2]); rect(FR, cx - 5, 38, 11, 2, gold[2]);
          } else if (lanK === 'Hex Shrine') {
            for (let x = cx - 13; x <= cx + 13; x++) { put(FR, x, 9, gold[3]); put(FR, x, 37, gold[2]); }
            for (let y = 9; y <= 37; y++) {
              const out = y < 23 ? (y - 9) * 0.35 : (37 - y) * 0.35;
              put(FR, cx - 13 - out, y, gold[2]); put(FR, cx + 13 + out, y, gold[1]);
              put(FR, cx - 6, y, gold[0]); put(FR, cx + 6, y, gold[0]);
            }
            rect(FR, cx - 6, 6, 13, 3, gold[1]);
          } else {
            // Paper Pagoda
            for (let x = cx - 17; x <= cx + 17; x++) {
              const eave = Math.abs(x - cx) > 12 ? (Math.abs(x - cx) - 12) * 0.7 : 0;
              put(FR, x, 10 - eave, gold[3]); put(FR, x, 11 - eave, gold[1]);
            }
            for (let x = cx - 14; x <= cx + 14; x += 7) for (let y = 11; y <= 37; y++) put(FR, x, y, gold[1]);
            rect(FR, cx - 15, 37, 31, 3, gold[2]);
          }
          // Glowing perches inside lantern
          rect(FR, cx - 12, 26, 10, 1, gold[3]); rect(FR, cx + 2, 33, 10, 1, gold[3]);

          const flies = [];
          for (let k = 0; k < 10; k++) flies.push([LR.range(4, 46), LR.range(6, 42), LR.range(0, TAU), k]);
          const flares = [];

          return (t) => {
            d.set(bg);
            for (const tp of g.input.taps()) flares.push([t, tp.x * n, tp.y * n]);
            const dragging = g.input.down && g.input.inside;
            const mx = g.input.x * n, my = g.input.y * n;

            let flare = dragging ? 0.6 : 0;
            for (const [ft] of flares) if (t - ft >= 0 && t - ft < 1.5) flare = Math.max(flare, 1 - (t - ft) / 1.5);
            if (flare > 0.05) K.glow(g, cx, cyL, 20 + flare * 8, FL.glow, 4, 0.25 + flare * 0.25);

            // Horizontal shimmering water ripples below lantern
            for (let y = 42; y < 49; y += 2) {
              const w = Math.max(2, 11 - (y - 42) * 1.3);
              const shift = Math.sin(t * 3 + y * 1.1) * 2.2;
              for (let x = Math.round(cx - w + shift); x <= Math.round(cx + w + shift); x++) {
                put(g, x, y, Math.abs(x - cx - shift) < w * 0.45 ? FL.core[3] : FL.core[1]);
              }
            }

            // Hanging silk tassel below lantern
            const tsw = Math.sin(t * 2.2) * 2;
            X.line(g, cx, 39, cx + tsw, 45, FL.core[2]);
            put(g, cx + tsw, 46, FL.core[3]); put(g, cx + tsw - 1, 45, FL.core[1]); put(g, cx + tsw + 1, 45, FL.core[1]);

            // Swing + 2 radiant spirit budgies (cleanly separated left-upper & right-lower)
            const sA = dragging ? cl((mx - cx) * 0.03, -0.45, 0.45) : Math.sin(t * 2.1) * 0.18;
            const sxC = cx - 5 + Math.sin(sA) * 8, syC = 15 + Math.cos(sA) * 8;
            X.line(g, cx - 8, 11, sxC - 3, syC, gold[2]); X.line(g, cx - 2, 11, sxC + 3, syC, gold[2]);
            rect(g, Math.round(sxC - 3), Math.round(syC), 7, 1, gold[3]);

            drawBudgie(spA, { peck: 0, fluff: flare > 0.2 ? 0.5 : 0, wings: flare > 0.3 ? 1 : 0, chirp: flare > 0.2 || fr(t * 0.9) < 0.15 ? 1 : 0, bob: 0 }, lx, ink, c => c);
            paste(g, F, sxC - 8, syC - 15, false, FL.core[0]);

            drawBudgie(spB, { peck: fr(t * 1.6) < 0.25 ? 1 : 0, fluff: 0, wings: flare > 0.4 ? 1 : 0, chirp: flare > 0.2 ? 1 : 0, bob: flare > 0.3 ? 1 : 0 }, lx, ink, c => c);
            paste(g, F, cx + 7 - 13, 34 - 15, true, FL.core[0]);

            // Lantern bars over birds
            for (let i = 0; i < n * n; i++) if (frame[i]) d[i] = frame[i];

            // Orbiting fireflies
            for (const [fx, fy, fp, k] of flies) {
              const x = fx + Math.sin(t * 1.4 + fp) * 4, y = fy + Math.cos(t * 1.8 + fp) * 3;
              if (Math.sin(t * 4 + fp) > -0.2) drawSpark(g, x, y, FL.core[2], WHITE, k % 3 === 0 ? 1 : 0);
            }
            for (const [ft, x0, y0] of flares) if (t - ft >= 0 && t - ft < 1.5) {
              const u = (t - ft) / 1.5;
              for (let k = 0; k < 6; k++) {
                const a = k * 1.05 + u * 3, r = 2 + u * 12;
                drawSpark(g, x0 + Math.cos(a) * r, y0 + Math.sin(a) * r, FL.core[2], WHITE, 1);
              }
            }
            if (dragging) drawSpark(g, mx, my, FL.core[3], WHITE, 2);
          };
        }
      }

      // ========================================================================
      // STANDARD BUDGIE CAGE
      // ========================================================================
      const rf = rareOf(g, 'Budgie Cage', 'Golden Mirror', 'Monarch Butterfly');
      T(g, 'Rare Find', rf.label);
      T(g, 'Birds', pairK); T(g, 'Cage', cageK); T(g, 'View', viewK); T(g, 'Toy', toyK); T(g, 'Light', timeK);

      const PAIR_MAP = {
        'Green & Blue':  ['Green', 'Blue'],
        'Cobalt & Gold': ['Blue', 'Yellow'],
        'Pastel Pair':   ['Violet', 'White'],
        'Emerald Pair':  ['Green', 'Yellow'],
        'Pied Rare':     ['Pied', 'White'],
      };
      const [aK, bK] = PAIR_MAP[pairK];
      const C = SUNS[timeK], ink = C.ink, tint = c => mix(c, C.tint[0], C.tint[1]), lx = -0.7;
      const birdC = k => {
        const b = BUDS[k];
        return { body: b.body.map((c, i) => (i === 4 ? mix(c, C.sun, 0.2) : tint(c))), face: b.face.map(tint), bar: tint(b.bar), tail: b.tail.map(tint), cere: b.cere };
      };
      const A = birdC(aK), Bb = birdC(bK), CM = METALS[cageK], M = CM.r.map(tint), W = C.wall;
      const cx = g.home ? 30 : cxR, hw = g.home ? 16 : hwR, domeT = g.home ? 6 : domeTR, domeB = domeT + 11, baseY = CM.style === 'hanging' ? 39 : 41, pj = g.home ? 0 : pjR;

      // ---------- static room & window ----------
      const bg = new Uint32Array(n * n), G = { n, d: bg };
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) bg[y * n + x] = W[cl(Math.floor(1.2 + (1 - x / n) * 1.3 - y / n * 0.6), 0, 3)];
      const wx0 = -1, wx1 = g.home ? 17 : wx1R, wy0 = 3, wy1 = 36;

      // Sky outside window tailored to View!
      const skyR = viewK === 'Starry Dusk' ? ramp('#101630 #1e284e #363e6c')
        : viewK === 'Rainy Roofs' ? ramp('#3a485e #54667e #74889e')
        : C.sky;
      for (let y = wy0; y < wy1; y++) for (let x = 0; x <= wx1; x++) {
        const v = (y - wy0) / (wy1 - wy0) * 3 + (X.dith4(x, y) - 0.5) * 0.5;
        bg[y * n + x] = skyR[cl(Math.floor(v), 0, 2)];
      }
      if (viewK === 'Starry Dusk') {
        K.ell(G, 6, 11, 2.5, 2.5, hx('#fff0b4'));
        for (let k = 0; k < 6; k++) put(G, 2 + ((k * 5 + seed) % Math.max(4, wx1 - 3)), 5 + (k * 3) % 14, WHITE);
      } else if (C.disc && viewK !== 'Rainy Roofs') {
        K.glow(G, 7, 22, 9, hx('#fff0c0'), 3, 0.55); K.ell(G, 7, 22, 2.5, 2.5, hx('#fff4d4'));
      }

      // Window skyline
      for (let x = wx0; x <= wx1; x++) {
        const h = viewK === 'Rainy Roofs' ? (((x + seed) % 8 < 5) ? 8 + ((x + seed) % 8 < 2 ? 2 : 0) : 5)
          : viewK === 'Starry Dusk' ? (((x + seed) % 9 < 5) ? 7 : 4)
          : 4 + Math.round(2.4 * Math.abs(Math.sin(x * 0.55 + seed)) + K.hash(x, 1, seed) * 1.5);
        for (let y = wy1 - h; y < wy1; y++) put(G, x, y, mix(skyR[0], W[1], 0.55 + (y > wy1 - 3 ? 0.15 : 0)));
        if (viewK === 'Starry Dusk' && (x % 4 === 1) && h >= 7) put(G, x, wy1 - 4, hx('#ffd87a'));
      }
      if (viewK === 'Cherry Blossoms') {
        X.line(G, 0, 12, wx1 - 3, 16, hx('#4e3228'));
        for (const [bx, by] of [[3, 11], [7, 13], [11, 15], [5, 15], [13, 17]]) {
          if (bx < wx1) { K.ell(G, bx, by, 2.1, 1.8, hx('#f09cb0')); put(G, bx, by, hx('#ffd6e2')); }
        }
      }

      // Window frame & sill
      const TR = C.trim.map(tint);
      for (let y = wy0 - 1; y <= wy1 + 1; y++) for (let x = wx0; x <= wx1 + 1; x++) {
        if (x === wx1 || x === wx1 + 1 || y === wy0 - 1 || y === wy0 || y === wy1) put(G, x, y, x === wx1 + 1 ? TR[0] : TR[1]);
        if (x === Math.round(wx1 / 2) && y > wy0 && y < wy1) put(G, x, y, TR[1]);
        if (y === Math.round((wy0 + wy1) / 2) && x < wx1) put(G, x, y, TR[1]);
      }
      rect(G, 0, wy1 + 1, wx1 + 3, 2, TR[2]); rect(G, 0, wy1 + 3, wx1 + 2, 1, TR[0]);
      if (g.home || plantRoll) {
        const px = g.home ? 5 : plantXR, lv = ramp('#1e4a2a #2e6e34 #4e9a44 #7cc05a').map(tint);
        rect(G, px - 2, wy1 - 3, 5, 4, tint(hx('#b0603a'))); rect(G, px - 2, wy1 - 3, 5, 1, tint(hx('#d07e4e'))); put(G, px + 2, wy1 - 2, tint(hx('#843e26')));
        for (let k = 0; k < 7; k++) { const a = -Math.PI / 2 + (k - 3) * 0.42, r = 3 + (k & 1) * 2; for (let q = 1; q <= r; q++) put(G, px + Math.cos(a) * q, wy1 - 3 + Math.sin(a) * q, q === r ? lv[3] : lv[k & 1 ? 1 : 2]); }
      }
      // Sun patch on wall
      if (viewK !== 'Rainy Roofs' && viewK !== 'Starry Dusk') {
        for (let y = 4; y < baseY + 6; y++) for (let x = wx1 + 2; x < n; x++) {
          const sx = x - (y - 4) * 0.35;
          if (sx <= wx1 + 6 || sx >= wx1 + 36) continue;
          const barSh = ((Math.round(sx) - cx) % 4 + 4) % 4 === 1 && y > 14;
          bg[y * n + x] = mix(bg[y * n + x], C.sun, barSh ? 0.08 : 0.25);
        }
      }
      // Table top (omitted for Hanging Ring!)
      if (CM.style !== 'hanging') {
        const tb = ramp('#3a2418 #5a3822 #7e5230 #a06e40').map(tint);
        for (let y = baseY + 4; y < n; y++) for (let x = 0; x < n; x++) bg[y * n + x] = y === baseY + 4 ? tb[3] : y === baseY + 5 ? tb[2] : tb[1];
        K.ell(G, cx + 3, baseY + 6, hw + 2, 1.8, (x, y) => mix(bg[y * n + x], tb[0], 0.6));
      }

      // ---------- static cage architecture (4 distinct silhouettes!) ----------
      const cage = canvas(n), barX = [];
      for (let x = cx - hw; x <= cx + hw; x += 4) barX.push(x);
      const barCol = x => ((x - cx) / hw < -0.35 ? M[3] : (x - cx) / hw > 0.5 ? M[1] : M[2]);
      const domeX = (bx, y) => cx + (bx - cx) * Math.sqrt(Math.max(0, 1 - Math.pow((domeB - y) / (domeB - domeT + 0.5), 2)));

      if (CM.style === 'pagoda') {
        for (const bx of barX) {
          for (let y = domeB; y < baseY; y++) put(cage, bx, y, barCol(bx));
          const topP = domeT + Math.abs(bx - cx) * 0.65;
          for (let y = Math.round(topP); y < domeB; y++) put(cage, bx, y, barCol(bx));
        }
        // Sweeping pagoda eaves
        for (let x = cx - hw - 3; x <= cx + hw + 3; x++) {
          const u = Math.abs(x - cx) / (hw + 3);
          const ey = Math.round(domeT + Math.pow(u, 0.7) * (domeB - domeT) - (u > 0.8 ? (u - 0.8) * 12 : 0));
          put(cage, x, ey, M[4]); put(cage, x, ey + 1, M[2]); put(cage, x, ey + 2, M[0]);
        }
        rect(cage, cx, domeT - 3, 1, 3, M[4]);
      } else if (CM.style === 'hanging') {
        // Ceiling chain + teardrop suspended cage
        for (let y = 0; y < domeT; y++) put(cage, cx, y, (y & 1) ? M[3] : M[1]);
        for (const bx of barX) {
          for (let y = domeT; y < domeB; y++) put(cage, domeX(bx, y), y, barCol(bx));
          for (let y = domeB; y < baseY; y++) put(cage, bx, y, barCol(bx));
        }
        for (let a = Math.PI; a <= TAU; a += 0.02) put(cage, cx + Math.cos(a) * (hw + 0.4), domeB + Math.sin(a) * (domeB - domeT + 0.6), Math.cos(a) < -0.3 ? M[4] : M[2]);
        // Decorative tassel finial hanging below bottom
        for (let y = baseY + 4; y < baseY + 9; y++) put(cage, cx, y, M[2]);
        put(cage, cx - 1, baseY + 7, M[3]); put(cage, cx + 1, baseY + 7, M[1]);
      } else {
        // Brass Dome or Wrought Arch
        for (const bx of barX) {
          for (let y = domeT; y < domeB; y++) put(cage, domeX(bx, y), y, barCol(bx));
          for (let y = domeB; y < baseY; y++) put(cage, bx, y, barCol(bx));
        }
        for (let a = Math.PI; a <= TAU; a += 0.02) put(cage, cx + Math.cos(a) * (hw + 0.4), domeB + Math.sin(a) * (domeB - domeT + 0.6), Math.cos(a) < -0.3 ? M[4] : M[2]);
        for (let a = 0; a < TAU; a += 0.12) put(cage, cx + Math.cos(a) * 2, domeT - 3 + Math.sin(a) * 2, Math.sin(a) < 0 ? M[4] : M[2]);
        if (CM.style === 'arch') {
          // Scrolled wrought finials on shoulders
          for (const sd of [-1, 1]) { put(cage, cx + sd * (hw + 1), domeB - 1, M[3]); put(cage, cx + sd * (hw + 2), domeB - 2, M[4]); put(cage, cx + sd * (hw + 2), domeB, M[2]); }
        }
      }
      for (const ry of [domeB, baseY - 9]) for (let x = cx - hw; x <= cx + hw; x++) put(cage, x, ry, (x - cx) / hw < -0.3 ? M[3] : M[2]);

      // Perches (cleanly spaced so swing bird & hopper never crowd!)
      const wood = ramp('#4a2c18 #7a4e2a #aa7440 #d0a062').map(tint);
      const perchU = { x0: cx - hw + 1, x1: cx - 5, y: 29 + pj }, perchL = { x0: cx + 1, x1: cx + hw - 1, y: baseY - 4 };
      for (const p of [perchU, perchL]) for (let x = p.x0; x <= p.x1; x++) { put(cage, x, p.y, wood[3]); put(cage, x, p.y + 1, wood[1]); }
      // Mirror on right
      const mX = cx + hw - 3, mY = 26;
      K.ell(cage, mX, mY, 2.6, 3.4, (x, y, nx, ny) => (nx * nx + ny * ny > 0.55 ? M[1] : nx < -0.1 && ny < -0.1 ? hx('#e8f4fc') : hx('#9cc4dc')));
      put(cage, mX, mY - 4, M[2]); put(cage, mX, mY - 5, M[2]);
      // Seed cup + base tray
      rect(cage, cx - hw + 1, baseY - 6, 5, 3, tint(hx('#d8dce4'))); rect(cage, cx - hw + 1, baseY - 7, 5, 1, tint(hx('#c8a450')));
      for (let y = baseY; y < baseY + 4; y++) for (let x = cx - hw - 2; x <= cx + hw + 2; x++) put(cage, x, y, y === baseY ? M[4] : y === baseY + 1 ? M[3] : (x - cx) / hw > 0.5 ? M[1] : M[2]);

      const stat = canvas(n); K.commit(stat, cage, null);
      for (let i = 0; i < n * n; i++) if (stat.d[i]) bg[i] = stat.d[i];

      // Swing & hopper schedule (kept comfortably inside dome/pagoda roof!)
      const swX = cx + 1, swY = domeT + 7, swL = 9;
      const pM = [perchL.x0 + 6, perchL.y], pU = [perchU.x0 + 6, perchU.y];
      const bellX = perchU.x0 + 2, bellTop = domeB + 1;
      function hopper(u) {
        const s = { x: pM[0], y: pM[1], dir: 1, peck: 0, fluff: 0, wings: 0, chirp: 0, bob: 0 };
        const hop = (a, b, k) => { s.x = a[0] + (b[0] - a[0]) * k; s.y = a[1] + (b[1] - a[1]) * k - Math.sin(k * Math.PI) * 6; s.wings = 1; s.dir = b[0] > a[0] ? 1 : -1; };
        if (u < 4) { s.peck = fr(u * 2.2) < 0.3 ? 1 : 0; s.chirp = fr(u * 1.1) < 0.15 ? 1 : 0; }
        else if (u < 4.7) hop(pM, pU, (u - 4) / 0.7);
        else if (u < 7.5) { s.x = pU[0]; s.y = pU[1]; s.dir = -1; const k = (u - 5.4) / 1.2; if (k > 0 && k < 1) { s.fluff = Math.sin(k * Math.PI); if (k > 0.75) s.x += (fr(u * 8) < 0.5 ? 1 : -1); } s.bob = fr(u * 0.7) < 0.2 ? 1 : 0; }
        else if (u < 10.5) { s.x = pU[0]; s.y = pU[1]; s.dir = -1; const k = fr((u - 7.5) / 0.75); s.peck = k < 0.3 ? 1 : 0; }
        else if (u < 11.2) hop(pU, pM, (u - 10.5) / 0.7);
        else if (u < 14) { s.dir = fr(u * 0.4) < 0.5 ? 1 : -1; s.chirp = fr(u * 1.3) < 0.15 ? 1 : 0; s.bob = fr(u * 1.3) < 0.15 ? 1 : 0; }
        else if (u < 15.4) { const k = (u - 14) / 1.4; s.fluff = Math.sin(k * Math.PI); if (k > 0.7) s.x += fr(u * 8) < 0.5 ? 1 : -1; }
        else { s.peck = fr(u * 2.2) < 0.3 ? 1 : 0; }
        return s;
      }

      const ringAt = [], ph = g.home ? 0 : phR, sph = sphR;
      return (t) => {
        d.set(bg);
        for (const tp of g.input.taps()) ringAt.push([t, (flip ? 1 - tp.x : tp.x) * n, tp.y * n]);
        const dragging = g.input.down && g.input.inside;
        const mx = (flip ? 1 - g.input.x : g.input.x) * n, my = g.input.y * n;

        // Live window weather
        if (viewK === 'Rainy Roofs') {
          for (let k = 0; k < 8; k++) {
            const p = fr(t * 1.8 + k * 0.27);
            const rx = 1 + ((k * 4 + Math.floor(t * 3)) % Math.max(4, wx1 - 2)), ry = wy0 + 1 + p * (wy1 - wy0 - 3);
            put(g, rx, ry, hx('#9cc0dc')); put(g, rx - 1, ry + 1, hx('#7aa0be'));
          }
        } else if (viewK === 'Cherry Blossoms') {
          for (let k = 0; k < 5; k++) {
            const p = fr(t * 0.45 + k * 0.23);
            const px = (k * 3 + p * wx1) % Math.max(4, wx1 - 1), py = wy0 + 2 + p * (wy1 - wy0 - 4);
            put(g, px, py, k & 1 ? hx('#ffc4d4') : hx('#ffe8f0'));
          }
        }

        const u = (t + ph) % 20, H = hopper(u);
        let lastRing = -99, hard = 0;
        for (let k = 0; k < 4; k++) { const tr = t - (u - (7.5 + k * 0.75)); if (tr <= t && t - tr < 3) { lastRing = tr; hard = 0.5; } }
        for (const [r] of ringAt) if (r <= t && r >= lastRing) { lastRing = r; hard = 1; }
        const since = t - lastRing;
        const bAng = since < 3 ? Math.sin(since * 11) * Math.exp(-since * 1.6) * 0.55 * (0.5 + hard) : Math.sin(t * 1.3) * 0.03;
        const bx = bellX + Math.sin(bAng) * 6, by = bellTop + Math.cos(bAng) * 6;

        // Hanging cage toy (Brass Bell / Bead Ladder / Millet Spray / Paper Pinwheel)
        const L = SC;
        X.line(g, bellX, bellTop, bx, by - 1, M[1]);
        if (toyK === 'Bead Ladder') {
          const bCols = [hx('#e04c4a'), hx('#f4c244'), hx('#3c92c8'), hx('#68b858')];
          for (let k = 0; k < 4; k++) K.ell(L, bx + Math.sin(bAng) * k * 0.4, by + k * 2.1, 1.6, 1.3, tint(bCols[k]));
        } else if (toyK === 'Millet Spray') {
          const ml = ramp('#9c7a24 #d2ae40 #f6de78').map(tint);
          for (let k = 0; k < 5; k++) {
            K.ell(L, bx + (k & 1 ? -1 : 1) * 0.8, by + k * 1.6, 1.8, 1.3, ml[k & 1 ? 1 : 2]);
          }
        } else if (toyK === 'Paper Pinwheel') {
          const spin = t * (since < 2 ? 14 : 2.5);
          const pCols = [hx('#e85654'), hx('#f4c842'), hx('#4698d4'), hx('#ec82a4')];
          for (let k = 0; k < 4; k++) {
            const a = spin + k * Math.PI / 2;
            X.line(L, bx, by + 2, bx + Math.cos(a) * 3.5, by + 2 + Math.sin(a) * 3.5, tint(pCols[k]));
            put(L, bx + Math.cos(a + 0.35) * 2.8, by + 2 + Math.sin(a + 0.35) * 2.8, tint(pCols[k]));
          }
          put(L, bx, by + 2, WHITE);
        } else {
          for (let r = 0; r < 5; r++) {
            const w = [1, 1.5, 2, 2.5, 3][r];
            for (let x = Math.round(bx - w); x <= Math.round(bx + w); x++) {
              const uu = (x - bx) / w;
              put(L, x, by + r, r === 4 ? M[1] : uu < -0.3 ? M[4] : uu > 0.4 ? M[2] : M[3]);
            }
          }
          put(L, bx, by + 5, M[0]);
        }
        K.commit(g, L, ink);

        // Chime arcs when rung
        if (since < 1.3) {
          const k = Math.floor(since * 5) % 2, RL = SC;
          for (const sd of [-1, 1]) for (const [o, h] of [[4 + k, 3], [6 + k, 5]]) for (let q = 0; q < h; q++) {
            put(RL, bx + sd * (o + (q === 0 || q === h - 1 ? -1 : 0)), by + 2 - (h >> 1) + q, hx('#fff6d8'));
          }
          K.commit(g, RL, ink);
        }

        // Hanging swing (drag pushes the swing directly!)
        const push = Math.sin(t * 0.37 + sph) > 0.5 ? 1 : 0.45;
        const sA = dragging ? cl((mx - swX) * 0.035, -0.52, 0.52) : Math.sin(t * 2.1) * 0.2 * push + (since < 1.4 && hard === 1 ? Math.sin(since * 9) * 0.16 : 0);
        const sxC = swX + Math.sin(sA) * swL, syC = swY + Math.cos(sA) * swL;
        for (const o of [-3.5, 3.5]) X.line(g, swX + o * 0.3, swY, sxC + o, syC, M[1]);
        for (let x = -4; x <= 4; x++) put(g, sxC + x, syC, x === -4 || x === 4 ? tint(hx('#d8584a')) : wood[3]);
        for (let x = -3; x <= 3; x++) put(g, sxC + x, syC + 1, wood[1]);

        // Swinging budgie + hopping budgie react to taps & drags!
        const tapExcited = since < 1.5 && hard === 1;
        const au = (t + sph) % 13;
        const aS = {
          peck: 0,
          fluff: tapExcited ? 0.65 * Math.sin((since / 1.5) * Math.PI) : (au > 8 && au < 9.4 ? Math.sin((au - 8) / 1.4 * Math.PI) : 0),
          wings: tapExcited && since < 0.55 ? 1 : 0,
          chirp: tapExcited || dragging || fr(t * 0.8) < 0.12 ? 1 : 0,
          bob: tapExcited ? 1 : 0,
        };
        const af = dragging ? (mx < sxC) : (au > 4 && au < 8);
        drawBudgie(A, aS, lx, ink, tint);
        paste(g, F, sxC - (af ? 13 : 8), syC - 15, af, ink);

        if (tapExcited) { H.bob = 1; H.chirp = 1; if (since < 0.5) H.wings = 1; }
        if (dragging) { H.dir = mx >= H.x ? 1 : -1; H.chirp = fr(t * 3) < 0.5 ? 1 : 0; }
        drawBudgie(Bb, H, lx, ink, tint);
        paste(g, F, H.x - (H.dir < 0 ? 13 : 8), H.y - 15, H.dir < 0, ink);

        // Rising musical notes & fluttering feathers on tap!
        for (let k = 0; k < ringAt.length; k++) {
          const [rt, tx, ty] = ringAt[k], age = t - rt;
          if (age < 0 || age > 1.7) continue;
          const nu = age / 1.7;
          drawNote(g, sxC + 3 + Math.sin(nu * 6 + k) * 2, syC - 14 - nu * 10, hx('#fff0a4'), ink);
          drawNote(g, H.x - 2 - Math.sin(nu * 5) * 2, H.y - 13 - nu * 9, hx('#a8e2ff'), ink);
          if (age < 0.9) {
            put(g, tx + Math.sin(age * 9) * 3, ty - age * 5, A.body[3]);
            put(g, tx - Math.cos(age * 8) * 3, ty - age * 4, Bb.body[3]);
          }
        }
        // Dragging whistles musical notes along cursor
        if (dragging) drawNote(g, mx, my - 2 - fr(t * 2) * 3, hx('#fff0a8'), ink);

        // Rare Find overlays on Budgie Cage
        if (rf.tier === 1) {
          // Rare · Golden Mirror: ornate oval golden bird mirror hanging inside cage with moving glint
          const mrx = Math.min(n - 6, cx + 10), mry = perchL.y - 5;
          X.line(g, mrx, domeB + 1, mrx, mry - 4, hx('#d49e28'));
          K.ell(g, mrx, mry, 3.3, 4.4, hx('#261a10'));
          K.ell(g, mrx, mry, 2.5, 3.6, (x, y, nx, ny) => ny < -0.3 ? hx('#fff0a4') : hx('#dca42c'));
          K.ell(g, mrx, mry, 1.7, 2.6, (x, y, nx, ny) => ((x + y + Math.floor(t * 5)) % 5 === 0) ? WHITE : hx('#98d4f0'));
          if ((Math.floor(t * 5) % 4) === 0) drawSpark(g, mrx + 1, mry - 3, hx('#ffe268'), WHITE, 1);
        } else if (rf.tier === 2) {
          // Secret · Monarch Butterfly fluttering gracefully outside the sunlit windowpane
          const mx1 = Math.round(Math.max(3, Math.min(wx1 - 3, 7 + Math.sin(t * 1.4) * 4)));
          const my1 = Math.round(wy0 + 8 + Math.cos(t * 2.1) * 4);
          const wf = Math.floor(t * 9) & 1;
          put(g, mx1, my1, ink); put(g, mx1, my1 + 1, ink);
          rect(g, mx1 - 2, my1 - 1 - wf, 2, 2, hx('#f47c24')); put(g, mx1 - 2, my1 - 1 - wf, ink);
          rect(g, mx1 + 1, my1 - 1 - wf, 2, 2, hx('#f47c24')); put(g, mx1 + 2, my1 - 1 - wf, ink);
          put(g, mx1 - 1, my1 + 1, hx('#ffd048')); put(g, mx1 + 1, my1 + 1, hx('#ffd048'));
        }

        if (flip) mirror(g);
      };
    },
  });
})();

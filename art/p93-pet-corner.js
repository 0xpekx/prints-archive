// Daily issue: from collections-replacements/lab/public/js/p93-pet-corner.js (server/tools/import-daily-issue.mjs), its counted pieces only
// Set 4 · Pet Corner: the small pets of the garden and the shed, drawn big in chunky cells: a tortoise plodding over
// the lawn to a strawberry, two rabbits in their hutch's run, guinea pigs popping about in the hay. Uses the U.K4 kit
// from p31-cartography.
(function () {
  'use strict';
  const Math = window.Math;
  const P = window.Proto, U = P.U, X = U.X, K = U.K4;
  const add = def => P.addPixel(Object.assign({ set: 4, fam: 'Hutch and Hay' }, def));
  const T = (g, k, v) => (g.trait ? g.trait(k, v) : v);
  const { mixPk: mix, put, rect } = X;
  const hx = K.hx, TAU = Math.PI * 2;
  const cl = (v, a, b) => (v < a ? a : v > b ? b : v);
  const ramp = s => s.trim().split(/\s+/).map(hx);
  const ease = u => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));
  const fr = v => v - Math.floor(v);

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

  const canvas = n => ({ n, d: new Uint32Array(n * n) });
  // paste scratch canvas F onto g with its top-left at (x0, y0), mirrored if flip, with a 1-cell ink outline round it
  function paste(g, F, x0, y0, flip, ink) {
    const { n, d } = g, m = F.n, s = F.d;
    const nb = (a, b) => a >= 0 && b >= 0 && a < m && b < m && s[b * m + a];
    for (let y = -1; y <= m; y++) {
      const gy = y0 + y; if (gy < 0 || gy >= n) continue;
      for (let x = -1; x <= m; x++) {
        const gx = x0 + (flip ? m - 1 - x : x);
        if (gx < 0 || gx >= n) continue;
        const v = x >= 0 && y >= 0 && x < m && y < m ? s[y * m + x] : 0;
        if (v) { d[gy * n + gx] = v; continue; }
        if (ink && (nb(x - 1, y) || nb(x + 1, y) || nb(x, y - 1) || nb(x, y + 1))) d[gy * n + gx] = ink;
      }
    }
  }
  // lay canvas S over B (S shifted down by dy), with an ink seam on B's cells that touch S (inner lines, no halo)
  function over(B, S, dy, ink) {
    const m = B.n, b = B.d, s = S.d, at = (x, y) => (x >= 0 && x < m && y - dy >= 0 && y - dy < m ? s[(y - dy) * m + x] : 0);
    for (let y = 0; y < m; y++) for (let x = 0; x < m; x++) {
      const i = y * m + x, v = at(x, y);
      if (v) b[i] = v; else if (b[i] && ink && (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1))) b[i] = ink;
    }
  }
  // darken an oval toward `c` (a soft cast shadow on the ground), two steps
  function shadow(g, cx, cy, rx, ry, c, k) {
    K.ell(g, cx, cy, rx, ry, (x, y, nx, ny) => { const i = y * g.n + x, q = nx * nx + ny * ny; return mix(g.d[i], c, q < 0.55 ? k : k * 0.55); });
  }
  // additive-style safe mix brighten at (x, y)
  function glowPx(g, x, y, c, k) {
    if (x < 0 || y < 0 || x >= g.n || y >= g.n) return;
    const i = y * g.n + x;
    g.d[i] = mix(g.d[i], c, k);
  }
  // garden backdrops: board fence, clipped hedge, brick wall with ivy, white picket with hollyhocks, glasshouse, or orchard
  function gardenBack(bset, WP, backK, hy, ls, seed, tint, R) {
    const backTop = backK === 'Wall' ? hy - 9 : backK === 'Fence' || backK === 'Greenhouse' ? hy - 12 : backK === 'Picket' ? hy - 11 : hy - 10;
    if (backK === 'Fence') {
      const W = ramp('#4a2e22 #6e4a30 #94683e #b8885a #d4a876').map(tint);
      for (let x = 0; x < WP; x++) {
        const q = x % 5, top = backTop + (q === 2 ? -1 : q === 4 ? 1 : 0);
        for (let y = Math.max(0, top); y <= hy; y++) {
          let c = q === 4 ? W[0] : (q === 0) === (ls < 0) ? W[3] : W[2];
          if (y === top && q !== 4) c = W[4];
          if (y === backTop + 3 || y === hy - 3) c = q === 4 ? W[0] : mix(c, W[1], 0.5);
          if (y > hy - 2) c = W[1];
          if (q !== 4 && K.hash(x, y >> 1, seed) < 0.08) c = mix(c, W[1], 0.6);
          bset(x, y, c);
        }
      }
    } else if (backK === 'Hedge' || backK === 'Orchard') {
      const HG = ramp('#0e2420 #163426 #20482c #2e5e30 #487a38').map(tint);
      for (let x = 0; x < WP; x++) {
        const top = backTop - Math.round(Math.sin(x * TAU * 8 / WP + seed) * 1.2 + Math.sin(x * TAU * 3 / WP + seed * 3) * 1.6);
        for (let y = Math.max(0, top); y <= hy; y++) {
          const h = K.hash(x >> 1, y >> 1, seed), lit = (y - top < 3) || (ls < 0 ? x % 10 < 3 : x % 10 > 6);
          bset(x, y, y === top ? HG[4] : h < 0.18 ? HG[lit ? 4 : 3] : h > 0.85 ? HG[0] : y > hy - 2 ? HG[0] : HG[lit ? 3 : 2]);
        }
      }
      if (backK === 'Orchard') {
        const apple = ramp('#7c1c24 #c63232 #f06a56').map(tint), trunk = ramp('#3a241a #5c3c2a').map(tint);
        for (let tx = 8; tx < WP; tx += 28) {
          for (let y = backTop + 2; y <= hy; y++) { bset(tx, y, trunk[0]); bset(tx + 1, y, trunk[1]); }
          for (let k = 0; k < 4; k++) {
            const ax = tx - 4 + ((k * 7 + seed) % 11), ay = backTop + 1 + (k % 3) * 2;
            bset(ax, ay, apple[1]); bset(ax + 1, ay, apple[2]); bset(ax, ay + 1, apple[0]);
          }
        }
      }
    } else if (backK === 'Picket') {
      const PK = ramp('#6c7482 #9aa4b0 #c8d0d6 #e8ece8 #faf8f0').map(tint);
      const FL = ramp('#8a2648 #cc4a6c #f48ca4').map(tint), LF = ramp('#183a24 #2c5e30 #48843e').map(tint);
      // leafy bushes + hollyhock blooms peeking behind white pickets
      for (let x = 0; x < WP; x++) {
        const top = backTop - 2 + Math.round(Math.sin(x * TAU * 5 / WP + seed) * 1.5);
        for (let y = Math.max(0, top); y <= hy; y++) {
          const h = K.hash(x, y, seed + 5);
          bset(x, y, h < 0.2 ? LF[2] : h > 0.78 ? LF[0] : LF[1]);
        }
        if ((x + seed) % 11 === 3) {
          for (let dy = -1; dy <= 3; dy += 2) { bset(x, backTop + dy, FL[1]); bset(x + 1, backTop + dy, FL[2]); }
        }
      }
      for (let x = 0; x < WP; x++) {
        const q = x % 6;
        for (let y = Math.max(0, backTop); y <= hy; y++) {
          const rail = y === backTop + 4 || y === hy - 3;
          if (q < 4) {
            if (y === backTop && (q === 0 || q === 3)) continue;
            let c = q === 0 && ls < 0 ? PK[4] : q === 3 && ls > 0 ? PK[4] : q === 3 ? PK[2] : PK[3];
            if (y === backTop) c = PK[4];
            if (y > hy - 2) c = PK[1];
            bset(x, y, c);
          } else if (rail) {
            bset(x, y, PK[1]);
          }
        }
      }
    } else if (backK === 'Greenhouse') {
      const FR = ramp('#2c3c3a #445a54 #648074 #8ca898').map(tint);
      const GL = ramp('#3c5c6a #588292 #82b0be #b8dce4').map(tint);
      const PT = ramp('#6e3022 #a44c30 #cc6e48').map(tint), LF = ramp('#1e4a28 #3a7634 #5ca042').map(tint);
      for (let y = Math.max(0, backTop); y <= hy; y++) for (let x = 0; x < WP; x++) {
        const mullion = x % 10 === 0 || x % 10 === 9 || y === backTop || y === backTop + 1 || y === hy - 3 || y === hy;
        if (mullion) { bset(x, y, y === backTop ? FR[3] : x % 10 === 0 ? FR[2] : FR[1]); continue; }
        if (y > hy - 3) { bset(x, y, FR[0]); continue; }
        const diag = ((x + y) % 9) < 2;
        let c = diag ? GL[3] : y < backTop + 5 ? GL[2] : GL[1];
        // terracotta pots & plants visible behind glass panes
        const px = x % 10;
        if (y >= hy - 6 && y < hy - 3 && px >= 3 && px <= 6) c = mix(c, px === 3 ? PT[2] : PT[1], 0.72);
        else if (y >= hy - 9 && y < hy - 6 && px >= 2 && px <= 7 && K.hash(x, y, seed + 13) < 0.6) c = mix(c, LF[y < hy - 7 ? 2 : 1], 0.65);
        bset(x, y, c);
      }
    } else {
      const Bk = ramp('#3a2228 #5a3230 #7c4638 #9c6048 #c08868').map(tint), mort = tint(hx('#b8a890')), IV = ramp('#13301e #1e4a26 #2e6a2c').map(tint);
      for (let y = Math.max(0, backTop); y <= hy; y++) for (let x = 0; x < WP; x++) {
        const row = Math.floor((y - backTop) / 3), joint = (y - backTop) % 3 === 2 || (x + row * 3) % 6 === 0, h = K.hash(Math.floor((x + row * 3) / 6) % 20, row, seed);
        bset(x, y, y === backTop ? Bk[4] : joint ? mix(mort, Bk[1], 0.55) : h < 0.25 ? Bk[3] : h > 0.8 ? Bk[1] : Bk[2]);
      }
      for (const ix of [R.int(0, 40), R.int(60, 100)]) for (let y = backTop - 1; y <= hy; y++) for (let x = ix; x < ix + 14; x++) {
        const h = K.hash(x >> 1, y >> 1, seed + 9), e = 1 - Math.abs(x - ix - 7) / 7; if (h < e * 0.85 + (y > hy - 3 ? 0.15 : 0)) bset(x, y, IV[h < 0.2 ? 2 : h < 0.5 ? 1 : 0]);
      }
    }
    return backTop;
  }
  // a mown lawn from row hy + 1 down into turf (WP cells wide): stripes widening toward the front, grass strokes
  function gardenLawn(turf, WP, n, hy, C, seed) {
    for (let y = hy + 1; y < n; y++) {
      const dz = y - hy - 1, band = Math.floor(Math.sqrt(dz + 1) * 1.9), seamRow = Math.floor(Math.sqrt(dz) * 1.9) !== band;
      for (let x = 0; x < WP; x++) {
        const b = seamRow && ((x + y) & 1) ? band - 1 : band;
        let c = C.lawn[cl((b & 1 ? 2 : 3) + (dz < 3 ? 1 : 0) - (dz > 26 ? 1 : 0), 0, 4)];
        if (dz === 0) c = mix(c, C.shade, 0.45); else if (dz === 1) c = mix(c, C.shade, 0.2);
        turf[y * WP + x] = c;
      }
    }
    for (let y = hy + 3; y < n; y += 2) for (let x = 0; x < WP; x += 2) {
      const h = K.hash(x, y, seed); if (h > 0.3) continue;
      const xx = x + (h < 0.15 ? 1 : 0), i = y * WP + xx, base = turf[i];
      turf[i - WP] = mix(base, C.sun, 0.28); if (y > hy + 12) turf[i - 2 * WP] = mix(base, C.sun, 0.14);
      if (h < 0.06) turf[i] = mix(base, C.lawn[0], 0.35);
    }
  }
  const DAISY = K.spr(['.w.', 'wyw', '.w.', '.s.']), DAISY_BIG = K.spr(['.w.w.', 'wwyww', '.wyw.', 'ww.ww', '..s..', '..s..']);
  const HEART = K.spr(['.r.r.', 'rrrrr', '.rrr.', '..r..']);

  // ---------------------------------------------------------------- Tortoise
  const DAYS = {
    Noon: { sky: ramp('#4f8ccc #6aa2da #86b8e4 #a6cdec'), lawn: ramp('#163024 #224e2c #336c2e #4c8a32 #6ea840'), sun: hx('#fff4cc'), shade: hx('#14303c'), tint: [hx('#fff0c0'), 0.04], ls: -1, long: 4 },
    Morning: { sky: ramp('#7aa8d0 #92bade #accce6 #c6dcea'), lawn: ramp('#13302a #1d4a30 #2c6834 #44863c #66a252'), sun: hx('#f4f4dc'), shade: hx('#18304a'), tint: [hx('#d8e6f0'), 0.08], ls: 1, long: 6 },
    Golden: { sky: ramp('#c8886a #dc9e72 #eab880 #f4d098'), lawn: ramp('#1c3020 #2a4c22 #446a26 #64862c #8ca03c'), sun: hx('#ffdc94'), shade: hx('#2a2440'), tint: [hx('#ffb460'), 0.12], ls: -1, long: 9 },
    Twilight: { sky: ramp('#0d122c #182046 #2a3060 #484276'), lawn: ramp('#0c1c26 #142c34 #1e4042 #2a5652 #3c7066'), sun: hx('#ffd88a'), shade: hx('#090e20'), tint: [hx('#6474b8'), 0.18], ls: 1, long: 8, night: true },
    Sunshower: { sky: ramp('#364c64 #4a6680 #64849c #8aa8ba'), lawn: ramp('#102a24 #1a4430 #266038 #387e42 #549c54'), sun: hx('#e8f2dc'), shade: hx('#102432'), tint: [hx('#90b8cc'), 0.12], ls: -1, long: 3, rain: true },
    Autumn: { sky: ramp('#9c6a5a #bc8468 #d8a27c #ecc498'), lawn: ramp('#242c1a #384420 #545e28 #747832 #969444'), sun: hx('#ffe29c'), shade: hx('#281c30'), tint: [hx('#e89e5a'), 0.1], ls: 1, long: 7, autumn: true },
    Snowfall: { sky: ramp('#5e7a9e #7a98b8 #9ab6d0 #c2d6e6'), lawn: ramp('#6e86a4 #8ea8c2 #b4cae0 #d4e4f2 #eef4fa'), sun: hx('#fff8e6'), shade: hx('#3c5276'), tint: [hx('#d8e8f8'), 0.1], ls: -1, long: 5, snow: true },
  };
  const SHELLS = {
    Amber: { sh: ramp('#36200f #5a3614 #84521a #ac7424 #cc9632 #e6b44c'), ar: ramp('#a8761e #cc9a2c #e8bc44 #f8d870 #fff0ac'), pat: 'rings' },
    Olive: { sh: ramp('#262414 #3e3e1c #5a5c24 #78782e #96943c #b4b052'), ar: ramp('#7a7426 #9c9632 #bcb444 #d8d060 #eee894'), pat: 'rings' },
    Starred: { sh: ramp('#241a12 #38281a #4e3a22 #664e2c #806636 #9c8044'), ar: ramp('#a47a1c #cca02a #e8c240 #f8dc68 #fff09e'), pat: 'star' },
    Calico: { sh: ramp('#2a1816 #4c281e #763e28 #a45e38 #d08854 #ecc28a'), ar: ramp('#b88e64 #d6b286 #ecd0a8 #f8e6c8 #fff6e4'), pat: 'calico' },
    Jade: { sh: ramp('#142a2a #1c423c #285e50 #3a7c64 #569e7e #82c29e'), ar: ramp('#3c785c #589c74 #7cc090 #a8dca8 #d6f2cc'), pat: 'rings' },
  };
  const SKIN = ramp('#2e261c #4e4232 #74644a #9a8a64 #c0b088');

  function buildShell(S, SH, ls, sunC, opts) {
    const m = S.n, cx = 18, base = 33.5, rx = 13.5, ry = 11.5;
    const seeds = [[-5.6, 0.9], [0, 0.97], [5.6, 0.9], [-9.4, 0.46], [-3.2, 0.5], [3.2, 0.5], [9.4, 0.46]].map(([dx, v]) => [cx + dx, base - v * ry]);
    const Lx = ls * 0.5, Ly = 0.66, Lz = 0.56;
    const mode = opts && opts.mode;
    for (let y = 0; y < m; y++) for (let x = 0; x < m; x++) {
      const i = y * m + x, px = x + 0.5, py = y + 0.5, u = (px - cx) / rx, v = (base - py) / ry;
      if (v < -0.1 || u * u + v * v > 1) { S.d[i] = 0; continue; }
      const r = Math.hypot(u, v), nz = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = u * Lx + Math.max(0, v) * Ly + nz * Lz, off = l > 0.92 ? 2 : l > 0.62 ? 1 : l > 0.22 ? 0 : -1;
      let col;
      if (mode === 'photon') {
        const band = v < 0.15 || r > 0.86;
        let d1 = 1e9, d2 = 1e9, k1 = 0;
        for (let k = 0; k < seeds.length; k++) { const dx = px - seeds[k][0], dy = (py - seeds[k][1]) * 1.25, dd = Math.hypot(dx, dy); if (dd < d1) { d2 = d1; d1 = dd; k1 = k; } else if (dd < d2) d2 = dd; }
        const q = d1 / ((d1 + d2) / 2);
        const rimGlow = (v >= 0.11 && v < 0.16) || (r > 0.87 && r < 0.95 && v >= 0.11);
        const seam = d2 - d1 < 1.35;
        if (rimGlow) col = l > 0.55 ? opts.neon[2] : opts.neon[1];
        else if (band) col = SH.sh[cl(1 + off, 0, 4)];
        else if (seam) col = l > 0.45 ? opts.neon[2] : opts.neon[1];
        else if (opts.wire && q < 0.3) col = l > 0.5 ? opts.acc[2] : opts.acc[1];
        else col = SH.sh[cl(2 + off, 0, 5)];
        if (l > 0.95 && !seam && !rimGlow) col = mix(opts.neon[2], sunC, 0.72);
      } else if (mode === 'quicksilver') {
        // true liquid-chrome environment reflection shader: dark steel zenith, thin neon sky bands, razor white highlight, crisp dark horizon terminator
        let ry = v;
        if (opts.finish === 'Damascus Chrome') {
          ry = v + Math.sin(Math.hypot(u * 5.2, v * 4.8) * 2.5 + Math.sin(u * 4.2 + (opts.seed || 0)) * 1.3) * 0.16;
        } else if (opts.finish === 'Faceted Alloy') {
          let d1 = 1e9, k1 = 0;
          for (let k = 0; k < seeds.length; k++) { const dd = Math.hypot(px - seeds[k][0], (py - seeds[k][1]) * 1.2); if (dd < d1) { d1 = dd; k1 = k; } }
          ry = 0.18 + ((k1 * 0.19 + (u * 0.18) + (v * 0.45)) % 0.78);
        } else {
          ry = v + Math.sin(u * 4.2 + (opts.seed || 0)) * 0.04;
        }
        const spec = u * (-0.54) + Math.max(0, v) * 0.74 + nz * 0.4;
        if (spec > 0.945) col = hx('#ffffff');
        else if (ry > 0.79) col = opts.skyTop;
        else if (ry > 0.67) col = mix(opts.bandA, hx('#ffffff'), 0.28);
        else if (ry > 0.56) col = hx('#dce8f6');
        else if (ry > 0.46) col = hx('#ffffff');
        else if (ry > 0.31) col = opts.gndDark;
        else if (ry > 0.19) col = mix(opts.gndDark, opts.silver, 0.55);
        else if (ry > 0.09) col = mix(opts.gndDark, opts.bandB, 0.78);
        else col = mix(opts.silver, hx('#ffffff'), 0.35);
        if (r > 0.91 && v > 0.22) col = mix(col, hx('#ffffff'), 0.52);
      } else if (v < 0.15 || r > 0.85) {
        const a = v < 0.15 ? (px - cx) / 3 : Math.atan2(v, u) / 0.36 * (u < 0 ? -1 : 1) + 50;
        const seam = fr(a) < (v < 0.15 ? 0.34 : 0.3) || (r > 0.85 && r < 0.9 && v > 0.15) || (v >= 0.13 && v < 0.15 + 0.087 && r <= 0.85);
        col = seam ? SH.sh[cl(off, 0, 1)] : SH.sh[cl(3 + off - (v < 0.02 ? 2 : 0), 0, 5)];
      } else {
        let d1 = 1e9, d2 = 1e9, k1 = 0;
        for (let k = 0; k < seeds.length; k++) { const dx = px - seeds[k][0], dy = (py - seeds[k][1]) * 1.25, dd = Math.hypot(dx, dy); if (dd < d1) { d2 = d1; d1 = dd; k1 = k; } else if (dd < d2) d2 = dd; }
        const q = d1 / ((d1 + d2) / 2);
        if (d2 - d1 < 1.5) col = SH.sh[cl(off, 0, 1)];
        else if (SH.pat === 'star') {
          const a = Math.atan2(py - seeds[k1][1], px - seeds[k1][0]), ray = fr(a / TAU * 4 + 0.12) < 0.3 && q < 0.9;
          col = q < 0.36 ? SH.ar[cl(2 + off, 0, 4)] : ray ? SH.ar[cl(1 + off, 0, 4)] : SH.sh[cl(2 + off, 0, 5)];
        } else if (SH.pat === 'calico') {
          const warm = (k1 & 1) === 0;
          col = warm ? (q < 0.45 ? SH.ar[cl(2 + off, 0, 4)] : SH.sh[cl(3 + off, 0, 5)]) : (q < 0.38 ? SH.sh[cl(2 + off, 0, 5)] : SH.sh[cl(1 + off, 0, 4)]);
        } else col = q < 0.4 ? SH.ar[cl(1 + off, 0, 3)] : q < 0.56 ? SH.sh[cl(2 + off, 0, 5)] : q < 0.84 ? SH.sh[cl(3 + off, 0, 5)] : SH.sh[cl(2 + off, 0, 5)];
      }
      if (!mode && l > 0.975) col = mix(SH.ar[4], sunC, 0.6);
      S.d[i] = col;
    }
  }

  add({
    name: 'Tortoise', countTraits: ["Shell","Treat","Rare Find"], seed: 0, sizes: [50], fps: 12,
    interactive: 'Tap the tortoise to tuck into its shell; tap the lawn to drop a berry; hold and drag to dangle a treat it cranes toward.',
    recipe: 'A tortoise out on a garden lawn, plodding toward strawberries, lettuce, peaches or dandelions while its patterned shell catches the light. Seeds shift the time of day, weather, garden backdrop, shell pattern and garden visitors—even a tiny hatchling. Tap to startle it or toss a berry, or drag to dangle a treat.',
    make(R, U, g) {
      const leg = legOf(g, 'Tortoise', ['World Turtle', 'Photon Carapace', 'Quicksilver Dome']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');
      const { n, d } = g;

      // ============================================================ TORTOISE LEGENDARIES
      if (leg) {
        const LR = leg.R, lseed = LR.int(1, 9999);
        const TC = 44, B = canvas(TC), S1 = canvas(TC), FL = K.layer(n);
        const bg = new Uint32Array(n * n), G = { n, d: bg };
        let tapSeq = 0;

        // ------------------------------------------ LEG 0: WORLD TURTLE (Cosmic Island Bearer)
        if (leg.id === 0) {
          const realmK = wpick(LR, [['Nebula', 4], ['Aurora', 3], ['Eclipse', 3]]);
          const isleK = wpick(LR, [['Pine Peak', 4], ['Lantern Isle', 3], ['Crystal Spire', 3]]);
          const skyK = wpick(LR, [['Orbit Moons', 4], ['Comet Tail', 3], ['Starfire', 3]]);
          T(g, 'Realm', realmK); T(g, 'Island', isleK); T(g, 'Sky', skyK);
          const RP = {
            Nebula: { sky: ramp('#08081e #121036 #241852 #3c226a'), neb: ramp('#4a1c64 #8c3088 #d86aa4'), star: hx('#fff2cc'), glow: hx('#9a6aff'), skin: ramp('#242246 #3c3a6e #5c5e98 #8892c8 #bcc8f0'), sh: ramp('#1e1836 #322854 #4c3e78 #6c5aa0 #9684cc #c4b4f0'), ar: ramp('#5a4c98 #7c72c4 #a6a2e6 #d2d4ff #f4f6ff') },
            Aurora: { sky: ramp('#061020 #0a1c32 #102c46 #1a405c'), neb: ramp('#185868 #289498 #68d8c8'), star: hx('#e8fff6'), glow: hx('#66e4d0'), skin: ramp('#1c2c3a #2e485a #486c7e #6c98a8 #a4d0d8'), sh: ramp('#162834 #24404e #365e6c #4e828e #72aab2 #a4d8d8'), ar: ramp('#367880 #52a4a8 #7ed0cc #b4eee8 #e4fff8') },
            Eclipse: { sky: ramp('#0c0816 #1a1028 #2c1838 #422244'), neb: ramp('#682636 #b44a38 #f0944c'), star: hx('#ffe4a0'), glow: hx('#ffb454'), skin: ramp('#2a1c28 #48303e #6c4c58 #987076 #cca4a0'), sh: ramp('#241420 #3e2230 #5e3642 #845056 #b2766e #e0a88e'), ar: ramp('#884830 #ba6c38 #e69c4c #ffd078 #fff0b8') },
          }[realmK];
          const ink = hx('#0c0a1c');
          K.bands(G, 0, n, RP.sky);
          // nebula diagonal cloud wash (precomputed stepped bands)
          for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
            const w = Math.sin(x * 0.11 + y * 0.08 + lseed) + Math.cos(x * 0.06 - y * 0.13 + lseed * 2) * 0.7;
            if (w > 0.75) bg[y * n + x] = mix(bg[y * n + x], RP.neb[w > 1.2 ? 2 : w > 0.98 ? 1 : 0], 0.42);
          }
          if (realmK === 'Eclipse') {
            const ex = LR.int(34, 43), ey = LR.int(7, 13);
            K.glow(G, ex, ey, 14, RP.glow, 4, 0.55);
            K.ell(G, ex, ey, 5.2, 5.2, RP.star);
            K.ell(G, ex, ey, 4.1, 4.1, RP.sky[0]);
          } else if (realmK === 'Aurora') {
            for (let x = 0; x < n; x++) {
              const ay = Math.round(7 + Math.sin(x * 0.18 + lseed) * 3.5);
              for (let dy = -3; dy <= 5; dy++) if (ay + dy >= 0 && ay + dy < n) bg[(ay + dy) * n + x] = mix(bg[(ay + dy) * n + x], RP.neb[dy < 1 ? 2 : 1], cl(0.55 - Math.abs(dy) * 0.09, 0.08, 0.55));
            }
          }
          const stars = [];
          for (let k = 0; k < 34; k++) stars.push({ x: LR.int(1, n - 2), y: LR.int(1, n - 2), b: LR.bool(0.35), ph: LR.range(0, TAU) });
          buildShell(S1, { sh: RP.sh, ar: RP.ar, pat: 'star' }, -1, RP.star);
          // build miniature island right onto the upper shell canvas
          const turf = ramp('#1c4a34 #2e7044 #4ca058'), snowC = hx('#eef4fc'), rock = ramp('#2c2e48 #4c5276 #7c86aa');
          const roofR = ramp('#7c1c28 #c43238 #f06050'), goldC = hx('#ffd868');
          const crys = realmK === 'Eclipse' ? ramp('#b44830 #ee8444 #ffe090') : ramp('#3078b4 #58b8e8 #c4f4ff');
          if (isleK === 'Pine Peak') {
            for (let dy = 0; dy < 11; dy++) for (let dx = -dy; dx <= dy; dx++) {
              const x = 18 + dx, y = 13 + dy;
              if (y >= 0 && y < TC && x >= 0 && x < TC) S1.d[y * TC + x] = dy < 3 ? snowC : dx < 0 ? rock[2] : rock[1];
            }
            for (const [px, py] of [[11, 22], [14, 21], [23, 22], [26, 23]]) {
              for (let h = 0; h < 5; h++) rect(S1, px - (h >> 1), py - 4 + h, 1 + (h >> 1) * 2, 1, turf[h < 2 ? 2 : 1]);
            }
          } else if (isleK === 'Lantern Isle') {
            rect(S1, 13, 18, 10, 5, rock[1]); rect(S1, 16, 19, 4, 4, goldC);
            for (let dx = -7; dx <= 7; dx++) { put(S1, 18 + dx, 17 - (Math.abs(dx) > 5 ? 1 : 0), roofR[2]); if (Math.abs(dx) < 6) put(S1, 18 + dx, 16, roofR[1]); }
            for (let dx = -4; dx <= 4; dx++) put(S1, 18 + dx, 15, roofR[2]);
            put(S1, 18, 14, goldC);
            put(S1, 11, 20, goldC); put(S1, 25, 20, goldC);
          } else {
            for (const [cx0, ch, w] of [[14, 8, 2], [18, 11, 3], [22, 7, 2]]) {
              for (let dy = 0; dy < ch; dy++) for (let dx = 0; dx < w; dx++) {
                if (dy === 0 && dx !== (w >> 1)) continue;
                put(S1, cx0 + dx - (w >> 1), 23 - ch + dy, dx === 0 ? crys[2] : dy < 3 ? crys[2] : crys[1]);
              }
            }
          }
          // moss rim along top of shell
          for (let x = 9; x <= 27; x++) put(S1, x, 23, turf[(x + lseed) % 2 ? 2 : 1]);

          const SK = RP.skin, nail = RP.star;
          const drops = [], puffs = []; let tuckAt = -10;
          return (t) => {
            d.set(bg);
            for (const s of stars) {
              const tw = Math.sin(t * 2.4 + s.ph);
              const c = tw > 0.55 ? RP.star : s.b ? mix(RP.star, RP.glow, 0.5) : mix(RP.sky[3], RP.star, 0.45);
              put(g, s.x, s.y, c);
              if (s.b && tw > 0.7) { glowPx(g, s.x - 1, s.y, RP.glow, 0.4); glowPx(g, s.x + 1, s.y, RP.glow, 0.4); }
            }
            // orbiting moons / comets / starfire
            if (skyK === 'Orbit Moons') {
              for (let k = 0; k < 2; k++) {
                const a = t * (0.65 + k * 0.35) + k * 2.8;
                const mx = Math.round(22 + Math.cos(a) * (18 - k * 4)), my = Math.round(14 + Math.sin(a) * (6 + k * 3));
                K.ell(g, mx, my, 2.2 - k * 0.5, 2.2 - k * 0.5, k === 0 ? RP.star : RP.glow);
                if (k === 0) { put(g, mx - 3, my, RP.neb[2]); put(g, mx + 3, my, RP.neb[2]); }
              }
            } else if (skyK === 'Comet Tail') {
              for (let k = 0; k < 2; k++) {
                const u = fr(t * 0.16 + k * 0.52);
                const cx0 = Math.round(u * (n + 18) - 8), cy0 = Math.round(5 + k * 9 + u * 8);
                for (let j = 0; j < 7; j++) glowPx(g, cx0 - j, cy0 - (j >> 1), j < 2 ? RP.star : RP.glow, 0.85 - j * 0.11);
              }
            } else {
              for (let k = 0; k < 7; k++) {
                const fx = Math.round(((k * 11 + t * 4 + Math.sin(t + k) * 3) % n + n) % n);
                const fy = Math.round(7 + (k * 6) % 34 + Math.sin(t * 2 + k * 2) * 2);
                glowPx(g, fx, fy, k & 1 ? RP.star : RP.glow, 0.85);
              }
            }
            const TX = 17, baseY = 39 + Math.round(Math.sin(t * 1.4) * 1.6);
            // handle taps & drag
            for (const tp of g.input.taps()) {
              const tx = tp.x * n, ty = tp.y * n;
              if (Math.hypot(tx - TX, ty - (baseY - 11)) < 14) {
                tuckAt = t;
                for (let k = 0; k < 6; k++) puffs.push({ x: TX + Math.cos(k * 1.05) * 9, y: baseY - 12 + Math.sin(k * 1.05) * 6, t0: t, vx: Math.cos(k * 1.05) * 8, vy: Math.sin(k * 1.05) * 5 });
              } else {
                drops.push({ x: cl(Math.round(tx), 4, n - 4), y: cl(Math.round(ty), 6, n - 6), t0: t });
                if (drops.length > 6) drops.shift();
              }
              tapSeq++;
            }
            const drag = g.input.down && g.input.inside, dmx = g.input.x * n, dmy = g.input.y * n;
            const ts = t - tuckAt, tucked = ts >= 0 && ts < 2.8;
            // cosmic aura ring under floating turtle
            K.ell(g, TX + 2, baseY + 3, 17, 2.6, (x, y, nx, ny) => mix(d[y * n + x], RP.glow, 0.25 * (1 - Math.min(1, nx * nx + ny * ny))));
            // build floating turtle sprite
            B.d.fill(0);
            const swim = Math.sin(t * 2.2), ext = tucked ? (ts < 0.35 ? 1 - ts / 0.35 : ts < 1.9 ? 0 : (ts - 1.9) / 0.9) : (drag ? 1.15 : 0.95);
            const dip = drag ? cl((dmy - (baseY - 10)) * 0.25, -4, 4) : Math.sin(t * 1.8) * 1.2;
            const legF = (x, w, near, ph) => {
              const dy = Math.round(Math.sin(t * 2.2 + ph) * 1.4);
              const top = 30, bot = 37 + dy - (tucked ? 3 : 0);
              for (let y = top; y < bot; y++) for (let k = 0; k < w; k++) put(B, x + k, y, near ? (k === 0 ? SK[3] : SK[2]) : SK[1]);
              if (!tucked) put(B, x + w - 1, bot - 1, nail);
            };
            legF(11, 5, false, 0); legF(22, 5, false, 2);
            if (!tucked) { rect(B, 2, 33, 3, 1, SK[2]); put(B, 3, 32, SK[3]); }
            legF(6, 6, true, 1.4); legF(24, 6, true, 3.6);
            const hxC = 26 + ext * 10, hyC = 30 - ext * 2.5 + dip;
            for (let k = 0; k <= 7; k++) {
              const u = k / 7; K.ell(B, 25 + (hxC - 2 - 25) * u, 31 + (hyC + 0.5 - 31) * u, 2.4, 2.3, (xx, yy, nx, ny) => (ny < -0.35 ? SK[3] : ny > 0.45 ? SK[1] : SK[2]));
            }
            K.ell(B, hxC, hyC, 4.1, 3.1, (x, y, nx, ny) => (ny < -0.4 ? SK[4] : ny < 0 ? SK[3] : ny > 0.55 ? SK[1] : SK[2]));
            const ex = Math.round(hxC) + 1, ey = Math.round(hyC) - 2;
            rect(B, ex - 1, ey, 2, 2, RP.star); put(B, ex, ey, hx('#ffffff'));
            over(B, S1, tucked ? 2 : 0, ink);
            paste(g, B, TX - 18, baseY - 38, false, ink);
            // starlight waterfall cascading off shell rim
            const wfX = TX - 6, wfY = baseY - 9;
            for (let dy = 0; dy < 14; dy++) {
              const wx = wfX + ((Math.floor(t * 7 + dy) & 1) ? 0 : 1);
              glowPx(g, wx, wfY + dy, dy % 3 === 0 ? RP.star : RP.glow, cl(0.85 - dy * 0.05, 0.2, 0.85));
            }
            // floating star-fruit ahead
            const sfx = 41 + Math.round(Math.sin(t * 1.1) * 2), sfy = baseY - 9 + Math.round(Math.cos(t * 1.6) * 2);
            K.ell(FL, sfx, sfy, 3, 3, (x, y, nx, ny) => (nx * nx + ny * ny < 0.35 ? hx('#fffbe0') : RP.star));
            put(FL, sfx, sfy - 4, RP.glow); put(FL, sfx, sfy + 4, RP.glow); put(FL, sfx - 4, sfy, RP.glow); put(FL, sfx + 4, sfy, RP.glow);
            K.commit(g, FL, ink);
            // dropped star-fruits
            for (const dr of drops) {
              const age = t - dr.t0; if (age < 0 || age > 8) continue;
              const dy = Math.round(Math.sin(age * 3) * 1.5);
              K.ell(g, dr.x, dr.y + dy, 2.2, 2.2, RP.star);
              glowPx(g, dr.x, dr.y + dy - 3, RP.glow, 0.7); glowPx(g, dr.x, dr.y + dy + 3, RP.glow, 0.7);
            }
            for (const pf of puffs) {
              const age = t - pf.t0; if (age < 0 || age > 1.2) continue;
              glowPx(g, Math.round(pf.x + pf.vx * age), Math.round(pf.y + pf.vy * age), RP.star, 1 - age / 1.2);
            }
            if (drag) {
              const cx0 = Math.round(dmx), cy0 = Math.round(dmy);
              K.ell(g, cx0, cy0, 2.4, 2.4, RP.star);
              glowPx(g, cx0 - 3, cy0, RP.glow, 0.8); glowPx(g, cx0 + 3, cy0, RP.glow, 0.8);
              glowPx(g, cx0, cy0 - 3, RP.glow, 0.8); glowPx(g, cx0, cy0 + 3, RP.glow, 0.8);
            }
          };
        }

        // ------------------------------------------ LEG 1: PHOTON CARAPACE (Tron-like · Photon Rail Vector)
        if (leg.id === 1) {
          const vecK = wpick(LR, [['Solar Cyan', 4], ['Cryo Blaze', 3], ['Hyper Violet', 3]]);
          const trkK = wpick(LR, [['Laser Tunnel', 4], ['Data Spires', 3], ['Dual Rail', 3]]);
          const corK = wpick(LR, [['Hex Reactor', 4], ['Arc Ring', 3], ['Pulse Vents', 3]]);
          T(g, 'Vector', vecK); T(g, 'Track', trkK); T(g, 'Core', corK);
          const VP = {
            'Solar Cyan': {
              sky: ramp('#050816 #081028 #0e1a3e #162858'),
              flr: ramp('#040714 #070d22 #0b1432'),
              sh: ramp('#0b1228 #142246 #203668 #325294 #5480c4 #90beee'),
              sk: ramp('#0e162e #1a284c #2c4274 #4c6ea8 #84b4e8'),
              neon: ramp('#b8440e #ff7a1c #ffd884'),
              acc: ramp('#147898 #34e4ff #c4fcff'),
              ink: hx('#060918'),
            },
            'Cryo Blaze': {
              sky: ramp('#060918 #0a122a #122044 #1c3262'),
              flr: ramp('#050816 #080f24 #0d1836'),
              sh: ramp('#0a1428 #122444 #1c3a64 #2e5a90 #528ec0 #96d4f4'),
              sk: ramp('#0c182c #182e4c #2a4c74 #4c7ca8 #8ec4e8'),
              neon: ramp('#147ca0 #38ecff #d4feff'),
              acc: ramp('#b83e0e #ff6e1c #ffd078'),
              ink: hx('#050816'),
            },
            'Hyper Violet': {
              sky: ramp('#08061a #110c2e #1e164a #30226a'),
              flr: ramp('#060516 #0b0924 #130f38'),
              sh: ramp('#120e2c #201a4c #322c72 #4c48a0 #7478d0 #b0baff'),
              sk: ramp('#141030 #262052 #3e387c #6460b0 #9ea0e6'),
              neon: ramp('#c44a10 #ff8422 #ffe090'),
              acc: ramp('#1882a8 #46f0ff #d8ffff'),
              ink: hx('#070518'),
            },
          }[vecK];
          const hy = 19, footY = 41, ink = VP.ink;
          K.bands(G, 0, hy, VP.sky);
          K.bands(G, hy, n, VP.flr);
          // horizon glow strip
          for (let x = 0; x < n; x++) {
            bg[(hy - 1) * n + x] = mix(bg[(hy - 1) * n + x], VP.acc[1], 0.35);
            bg[hy * n + x] = mix(VP.acc[1], VP.neon[1], (x & 3) === 0 ? 0.5 : 0.15);
          }
          // backdrop vector architecture
          if (trkK === 'Laser Tunnel') {
            for (const [rx, ry, col] of [[24, 18, VP.acc[0]], [18, 13, VP.acc[1]], [12, 8, VP.neon[1]]]) {
              for (let a = 0; a <= 36; a++) {
                const ang = Math.PI + (a / 36) * Math.PI;
                const gx = Math.round(25 + Math.cos(ang) * rx), gy = Math.round(hy + Math.sin(ang) * ry);
                if (gx >= 0 && gx < n && gy >= 0 && gy < hy) bg[gy * n + gx] = col;
              }
            }
          } else if (trkK === 'Data Spires') {
            for (const [sx, sw, sh] of [[3, 6, 13], [12, 5, 9], [31, 7, 15], [41, 6, 11]]) {
              rect(G, sx, hy - sh, sw, sh, VP.sh[0]);
              for (let y = hy - sh; y < hy; y++) {
                put(G, sx, y, VP.acc[1]); put(G, sx + sw - 1, y, VP.sh[2]);
                if ((y & 3) === 0) put(G, sx + 2, y, VP.neon[1]);
              }
              rect(G, sx, hy - sh, sw, 1, VP.acc[2]);
            }
          } else {
            // Dual Rail pylons & horizon radar pulse
            for (const px of [7, 18, 34, 44]) {
              for (let y = 4; y < hy; y++) {
                const dx = Math.round((hy - y) * (px < 25 ? -0.22 : 0.22));
                put(G, px + dx, y, y < 7 ? VP.neon[2] : VP.sh[2]);
                if (y % 4 === 0) put(G, px + dx + 1, y, VP.acc[1]);
              }
            }
            K.glow(G, 25, hy - 1, 13, VP.neon[1], 4, 0.34);
          }
          // razor-thin crossing electric-orange & ice-cyan laser beams in upper void
          for (let x = 0; x < n; x++) {
            const y1 = Math.round(3 + x * 0.24), y2 = Math.round(14 - x * 0.22);
            if (y1 >= 0 && y1 < hy) {
              bg[y1 * n + x] = VP.neon[2];
              if (y1 > 0) bg[(y1 - 1) * n + x] = mix(bg[(y1 - 1) * n + x], VP.neon[1], 0.45);
            }
            if (y2 >= 0 && y2 < hy) {
              bg[y2 * n + x] = VP.acc[2];
              if (y2 + 1 < hy) bg[(y2 + 1) * n + x] = mix(bg[(y2 + 1) * n + x], VP.acc[1], 0.45);
            }
          }
          // precompute crisp perspective photon rails on floor
          for (let y = hy + 1; y < n; y++) {
            const v = (y - hy) / (n - hy);
            for (let x = 0; x < n; x++) {
              const p = (x - 25) / (0.28 + v * 1.25);
              const railD = Math.abs(p - Math.round(p / 6) * 6);
              if (railD < 0.34) {
                const isMain = Math.abs(Math.round(p / 6)) === 1;
                bg[y * n + x] = mix(bg[y * n + x], isMain ? VP.neon[2] : VP.acc[1], 0.45 + v * 0.5);
              }
            }
          }
          buildShell(S1, { sh: VP.sh, ar: VP.neon }, -1, hx('#ffffff'), { mode: 'photon', neon: VP.neon, acc: VP.acc, wire: vecK === 'Cryo Blaze' });
          const SK = VP.sk, drops = [], sparks = [];
          let boostAt = -10;
          return (t) => {
            d.set(bg);
            const TX = 16;
            for (const tp of g.input.taps()) {
              const tx = tp.x * n, ty = tp.y * n;
              if (Math.hypot(tx - TX, ty - (footY - 12)) < 14) {
                boostAt = t;
                for (let k = 0; k < 12; k++) sparks.push({ x: TX + 1, y: footY - 12, vx: Math.cos(k * TAU / 12) * 18, vy: Math.sin(k * TAU / 12) * 12 - 3, c: k & 1 ? VP.neon[2] : VP.acc[2], t0: t });
              } else {
                drops.push({ x: cl(Math.round(tx), 5, n - 5), y: cl(Math.round(ty), hy + 4, n - 4), t0: t });
                if (drops.length > 5) drops.shift();
                for (let k = 0; k < 6; k++) sparks.push({ x: tx, y: ty, vx: Math.cos(k * 1.05) * 11, vy: Math.sin(k * 1.05) * 8 - 4, c: VP.acc[2], t0: t });
              }
            }
            const drag = g.input.down && g.input.inside, dmx = g.input.x * n, dmy = g.input.y * n;
            const bs = t - boostAt, boosted = bs >= 0 && bs < 2.2;
            const spd = boosted ? 2.5 : drag ? 1.5 : 1;
            // scrolling horizontal perspective laser bars + racing photon packets
            for (let k = 0; k < 5; k++) {
              const u = fr(t * 0.42 * spd + k * 0.2);
              const ry = hy + 1 + Math.floor(u * u * (n - hy - 2));
              const col = (k & 1) ? VP.acc[1] : VP.neon[1];
              for (let x = 0; x < n; x++) d[ry * n + x] = mix(d[ry * n + x], col, 0.32 + u * 0.55);
            }
            // live digital spark pops along upper laser intersection
            const ix = 24, iy = 9;
            if ((Math.floor(t * 10) & 1) === 0) {
              put(g, ix, iy, hx('#ffffff'));
              glowPx(g, ix - 1, iy, VP.neon[2], 0.8); glowPx(g, ix + 1, iy, VP.acc[2], 0.8);
              glowPx(g, ix, iy - 1, VP.acc[2], 0.7); glowPx(g, ix, iy + 1, VP.neon[2], 0.7);
            }
            // neon reflection pool under cyber-tortoise
            K.ell(g, TX + 2, footY + 2, 16, 2.5, (x, y, nx, ny) => mix(d[y * n + x], boosted ? VP.neon[2] : VP.acc[1], 0.36 * (1 - Math.min(1, nx * nx + ny * ny))));
            // hard-light trail streaming behind tortoise feet
            for (let j = 1; j <= 10; j++) {
              const gx = TX - 11 - j;
              if (gx >= 0) {
                glowPx(g, gx, footY - 1, j < 4 ? VP.neon[2] : VP.neon[1], cl(0.95 - j * 0.08, 0.1, 0.95));
                glowPx(g, gx, footY - 4, j < 4 ? VP.acc[2] : VP.acc[1], cl(0.75 - j * 0.07, 0.1, 0.75));
              }
            }
            // cyber tortoise body
            B.d.fill(0);
            const tick = Math.floor(t * 4.5 * spd), st = tick & 1, bob = (tick & 3) === 0 ? 1 : 0;
            const tucked = boosted && bs < 0.65;
            const strut = (x, near, lift) => {
              const bot = 38 - lift - (tucked ? 3 : 0);
              rect(B, x, 30, 5, bot - 30, near ? SK[2] : SK[1]);
              rect(B, x + 1, 30, 1, bot - 31, near ? SK[4] : SK[2]);
              put(B, x + 2, 33, near ? VP.acc[2] : VP.acc[1]);
              rect(B, x, bot - 2, 5, 2, near ? VP.neon[1] : SK[1]);
              if (near) put(B, x + 4, bot - 1, VP.neon[2]);
            };
            strut(12 + st, false, st); strut(23 + (1 - st), false, 1 - st);
            strut(7 + (1 - st), true, 1 - st); strut(25 + st, true, st);
            const ext = tucked ? 0.25 : drag ? 1.15 : 0.92 + Math.sin(t * 2.2 * spd) * 0.1;
            const dip = drag ? cl((dmy - (footY - 10)) * 0.28, -4, 4) : 0;
            const hxC = 26 + ext * 10, hyC = 30 - ext * 2.5 + dip;
            for (let k = 0; k <= 6; k++) {
              const u = k / 6; K.ell(B, 25 + (hxC - 2 - 25) * u, 31 + (hyC - 31) * u, 2.2, 2.1, (k & 1) ? SK[2] : VP.acc[1]);
            }
            K.ell(B, hxC, hyC, 4.1, 3.1, (x, y, nx, ny) => (ny < -0.45 ? VP.acc[2] : ny < 0 ? SK[4] : ny > 0.5 ? SK[0] : SK[2]));
            // razor glowing Tron visor eye
            const ex = Math.round(hxC), ey = Math.round(hyC) - 2;
            rect(B, ex, ey, 3, 2, VP.neon[2]); put(B, ex + 1, ey, hx('#ffffff'));
            over(B, S1, bob + (tucked ? 2 : 0), ink);
            paste(g, B, TX - 18, footY - 38, false, ink);
            // bespoke Core energy feature
            const sx = TX, sy = footY - 11 + bob;
            if (corK === 'Hex Reactor') {
              const pul = 0.5 + 0.5 * Math.sin(t * 7 * spd);
              K.glow(g, sx, sy, 6, VP.acc[1], 3, 0.38 + pul * 0.22);
              K.ell(g, sx, sy, 2.4, 2.4, VP.acc[2]);
              put(g, sx, sy, hx('#ffffff'));
            } else if (corK === 'Arc Ring') {
              const ry = footY - 23 + Math.round(Math.sin(t * 3.2) * 1.4);
              for (let a = 0; a < 18; a++) {
                const ang = a * TAU / 18 + t * 2.4;
                const rx = Math.round(sx + Math.cos(ang) * 9), ryy = Math.round(ry + Math.sin(ang) * 2);
                put(g, rx, ryy, (a & 1) ? VP.acc[2] : VP.neon[2]);
              }
            } else {
              // Pulse Vents streaming digital spark bursts behind shell
              rect(g, TX - 13, footY - 13 + bob, 2, 3, VP.acc[2]);
              for (let k = 0; k < 6; k++) {
                const u = fr(t * 1.4 * spd + k * 0.17);
                const px = Math.round(TX - 14 - u * 12), py = Math.round(footY - 12 + bob + Math.sin(k * 2.3 + t * 8) * 2.2);
                glowPx(g, px, py, k & 1 ? VP.neon[2] : VP.acc[2], 1 - u);
              }
            }
            // bobbing holographic data-prism ahead
            const px0 = 42, py0 = footY - 9 + Math.round(Math.sin(t * 3) * 1.8);
            K.glow(g, px0, py0, 7, VP.neon[1], 3, 0.34);
            for (let dy = -3; dy <= 3; dy++) {
              const hw = 3 - Math.abs(dy);
              for (let dx = -hw; dx <= hw; dx++) put(g, px0 + dx, py0 + dy, Math.abs(dx) === hw ? VP.neon[2] : dy < 0 ? VP.acc[2] : VP.acc[1]);
            }
            put(g, px0, py0 - 1, hx('#ffffff'));
            // dropped photon nodes
            for (const dr of drops) {
              const age = t - dr.t0; if (age < 0 || age > 7) continue;
              const r = (age * 14) % 9;
              if (age < 1.2) for (let a = 0; a < 12; a++) glowPx(g, Math.round(dr.x + Math.cos(a * TAU / 12) * r), Math.round(dr.y + Math.sin(a * TAU / 12) * r * 0.45), VP.acc[2], 0.7 * (1 - age / 1.2));
              rect(g, dr.x - 1, dr.y - 2, 3, 3, VP.neon[2]); put(g, dr.x, dr.y - 1, hx('#ffffff'));
            }
            // digital spark bursts
            for (const sp of sparks) {
              const age = t - sp.t0; if (age < 0 || age > 0.85) continue;
              glowPx(g, Math.round(sp.x + sp.vx * age), Math.round(sp.y + sp.vy * age + 10 * age * age), sp.c, 1 - age / 0.85);
            }
            if (boosted && bs < 0.7) {
              const r = bs * 24;
              for (let a = 0; a < 20; a++) glowPx(g, Math.round(TX + Math.cos(a * TAU / 20) * r), Math.round(footY - 10 + Math.sin(a * TAU / 20) * r * 0.65), VP.acc[2], 0.85 * (1 - bs / 0.7));
            }
            if (drag) {
              const mx = Math.round(dmx), my = Math.round(dmy);
              for (let k = -3; k <= 3; k++) { glowPx(g, mx + k, my, VP.acc[2], 0.85); glowPx(g, mx, my + k, VP.neon[2], 0.85); }
              put(g, mx, my, hx('#ffffff'));
            }
          };
        }

        // ------------------------------------------ LEG 2: QUICKSILVER DOME (Metal · Quicksilver Mirror)
        const skyK = wpick(LR, [['Neon Synth', 4], ['Solar Chrome', 3], ['Arctic Prism', 3]]);
        const surfK = wpick(LR, [['Mirror Pool', 4], ['Chrome Lattice', 3], ['Wave Crest', 3]]);
        const finK = wpick(LR, [['Liquid Mirror', 4], ['Damascus Chrome', 3], ['Faceted Alloy', 3]]);
        T(g, 'Skyband', skyK); T(g, 'Surface', surfK); T(g, 'Finish', finK);
        const QP = {
          'Neon Synth': {
            sky: ramp('#070b18 #0d1428 #141f3c'),
            steel: ramp('#080d1a #10192e #1a2744 #2c3e64'),
            bandA: hx('#3ef0ff'), bandB: hx('#ff44b8'),
            sk: ramp('#121a2e #2a3a58 #5c7498 #a4bcd8 #e8f4ff'),
            ink: hx('#070a14'),
          },
          'Solar Chrome': {
            sky: ramp('#0b0a1a #14122c #201c42'),
            steel: ramp('#0a0b1a #14162c #222544 #363a64'),
            bandA: hx('#ffc038'), bandB: hx('#a854ff'),
            sk: ramp('#181828 #34344e #6a6c8e #b4b8d4 #f2f4ff'),
            ink: hx('#090814'),
          },
          'Arctic Prism': {
            sky: ramp('#060e1c #0c1a30 #142a48'),
            steel: ramp('#07101e #0f1e34 #1a3050 #2c4c76'),
            bandA: hx('#58f6ff'), bandB: hx('#4484ff'),
            sk: ramp('#101c2e #263e5c #567aa0 #a2c6e4 #ecf8ff'),
            ink: hx('#060c18'),
          },
        }[skyK];
        const hy = 18, footY = 41, ink = QP.ink;
        K.bands(G, 0, hy, QP.sky);
        K.bands(G, hy, n, QP.steel);
        // razor-thin neon sky bands suspended in dark polished steel sky
        const bands = [
          { y: 4, c: QP.bandA },
          { y: 10, c: hx('#eef6ff') },
          { y: 14, c: QP.bandB },
        ];
        for (const b of bands) {
          for (let x = 0; x < n; x++) {
            bg[b.y * n + x] = mix(b.c, hx('#ffffff'), 0.32);
            if (b.y > 0) bg[(b.y - 1) * n + x] = mix(bg[(b.y - 1) * n + x], b.c, 0.22);
            if (b.y + 1 < hy) bg[(b.y + 1) * n + x] = mix(bg[(b.y + 1) * n + x], b.c, 0.22);
          }
        }
        // crisp bright liquid-silver horizon line
        for (let x = 0; x < n; x++) bg[hy * n + x] = hx('#eef6ff');
        // liquid chrome floor surface reflecting the bright neon sky bands on dark steel
        for (let y = hy + 1; y < n; y++) {
          const dz = y - hy;
          for (let x = 0; x < n; x++) {
            let w = 0;
            if (surfK === 'Mirror Pool') {
              const r0 = Math.hypot((x - 24) * 0.55, (y - 34) * 1.35);
              w = Math.sin(r0 * 1.15 + lseed * 0.2);
            } else if (surfK === 'Chrome Lattice') {
              const gx = (x + ((y >> 2) & 1) * 4) % 8, gy = dz % 4;
              w = (gx === 0 || gy === 0) ? 0.9 : Math.sin(x * 0.25 + y * 0.4) * 0.55;
            } else {
              w = Math.sin(y * 0.85 + Math.sin(x * 0.22 + lseed) * 1.6);
            }
            const refC = dz < 8 ? QP.bandB : dz < 16 ? hx('#dceeff') : QP.bandA;
            if (w > 0.74) bg[y * n + x] = mix(bg[y * n + x], hx('#f2f8ff'), 0.65);
            else if (w > 0.35) bg[y * n + x] = mix(bg[y * n + x], refC, 0.42);
            else if (w < -0.45) bg[y * n + x] = mix(bg[y * n + x], ink, 0.55);
          }
        }
        buildShell(S1, { sh: QP.sk }, -1, hx('#ffffff'), { mode: 'quicksilver', bandA: QP.bandA, bandB: QP.bandB, skyTop: QP.sky[1], gndDark: QP.steel[0], silver: QP.sk[3], finish: finK, seed: lseed });
        const SK = QP.sk;
        const ripples = [], beads = [];
        let flashAt = -10;
        return (t) => {
          d.set(bg);
          const TX = 16;
          for (const tp of g.input.taps()) {
            const tx = tp.x * n, ty = tp.y * n;
            if (Math.hypot(tx - TX, ty - (footY - 12)) < 14) {
              flashAt = t;
              for (let k = 0; k < 10; k++) beads.push({ x: TX + 1, y: footY - 13, vx: Math.cos(k * 0.63) * 13, vy: -9 + Math.sin(k * 0.63) * 6, t0: t });
            }
            ripples.push({ x: cl(Math.round(tx), 4, n - 4), y: cl(Math.round(ty), hy + 3, n - 4), t0: t, orb: Math.hypot(tx - TX, ty - (footY - 12)) >= 14 });
            if (ripples.length > 6) ripples.shift();
          }
          const drag = g.input.down && g.input.inside, dmx = g.input.x * n, dmy = g.input.y * n;
          // animated liquid-chrome reflection glints across the pool
          for (let k = 0; k < 6; k++) {
            const ry = hy + 2 + k * 5;
            const rx = Math.round(((k * 11 + t * (4 + (k & 1) * 2)) % (n - 8)) + 2);
            const rc = k % 3 === 0 ? hx('#ffffff') : k % 3 === 1 ? QP.bandA : QP.bandB;
            for (let j = 0; j < 6; j++) glowPx(g, rx + j, ry, rc, j === 2 || j === 3 ? 0.72 : 0.34);
          }
          // interactive liquid-chrome ripples & floating mercury orbs
          for (const rp of ripples) {
            const age = t - rp.t0; if (age < 0 || age > 4.5) continue;
            const r = 2 + age * 7;
            if (age < 1.8) for (let a = 0; a < 18; a++) {
              const gx = Math.round(rp.x + Math.cos(a * TAU / 18) * r), gy = Math.round(rp.y + Math.sin(a * TAU / 18) * r * 0.42);
              glowPx(g, gx, gy, (a & 1) ? hx('#ffffff') : QP.bandA, cl(0.85 * (1 - age / 1.8), 0, 0.85));
            }
            if (rp.orb) {
              const oy = rp.y - 2 - Math.round(Math.sin(age * 3.5) * 1.2);
              K.ell(g, rp.x, oy, 2.3, 2.1, (x, y, nx, ny) => (ny < -0.35 ? hx('#ffffff') : ny < 0.05 ? QP.bandA : ny < 0.35 ? ink : QP.bandB));
            }
          }
          // mirror reflection of the tortoise dome under footY
          K.ell(g, TX + 1, footY + 3, 14, 2.8, (x, y, nx, ny) => mix(d[y * n + x], Math.abs(ny) < 0.3 ? hx('#f0f8ff') : QP.bandA, 0.4 * (1 - Math.min(1, nx * nx + ny * ny))));
          const fs = t - flashAt, tucked = fs >= 0 && fs < 1.9;
          // chrome tortoise limbs & head
          B.d.fill(0);
          const st = Math.floor(t * 2.4) & 1;
          const legM = (x, w, near, lift) => {
            const bot = 38 - lift - (tucked ? 3 : 0);
            for (let y = 30; y < bot; y++) for (let k = 0; k < w; k++) {
              const c = near ? (k === 0 ? hx('#ffffff') : k === 1 ? SK[4] : k === 2 ? SK[0] : SK[3]) : SK[1];
              put(B, x + k, y, c);
            }
            if (!tucked) put(B, x + w - 1, bot - 1, QP.bandA);
          };
          legM(12 + st, 5, false, st); legM(23 + (1 - st), 5, false, 1 - st);
          legM(7 + (1 - st), 6, true, 1 - st); legM(25 + st, 6, true, st);
          const ext = tucked ? (fs < 0.35 ? 1 - fs / 0.35 : fs < 1.2 ? 0 : (fs - 1.2) / 0.7) : 0.96;
          const dip = drag ? cl((dmy - (footY - 10)) * 0.25, -4, 4) : Math.sin(t * 1.5) * 1.1;
          const hxC = 26 + ext * 10, hyC = 30 - ext * 2.5 + dip;
          for (let k = 0; k <= 7; k++) {
            const u = k / 7; K.ell(B, 25 + (hxC - 2 - 25) * u, 31 + (hyC + 0.5 - 31) * u, 2.4, 2.2, (xx, yy, nx, ny) => (ny < -0.35 ? SK[4] : ny < 0.15 ? SK[0] : SK[3]));
          }
          K.ell(B, hxC, hyC, 4.1, 3.1, (x, y, nx, ny) => (ny < -0.5 ? hx('#ffffff') : ny < -0.1 ? QP.bandA : ny < 0.25 ? SK[0] : SK[3]));
          const ex = Math.round(hxC) + 1, ey = Math.round(hyC) - 2;
          rect(B, ex - 1, ey, 2, 2, ink); put(B, ex, ey, hx('#ffffff'));
          over(B, S1, tucked ? 2 : 0, ink);
          paste(g, B, TX - 18, footY - 38, false, ink);
          // animated specular sweep across the chrome dome
          const swX = TX - 10 + Math.round(((t * 14) % 24));
          for (let dy = -16; dy <= -6; dy++) {
            const gx = swX + ((dy + 16) >> 2), gy = footY + dy;
            if (gx > TX - 11 && gx < TX + 11 && gy > footY - 22 && gy < footY - 8) glowPx(g, gx, gy, hx('#ffffff'), 0.45);
          }
          if (fs >= 0 && fs < 0.85) K.glow(g, TX, footY - 12, 13, hx('#ffffff'), 3, 0.45 * (1 - fs / 0.85));
          // levitating liquid-mercury orb ahead over neon ripple
          const ox = 41, oy = footY - 6 + Math.round(Math.sin(t * 2.6) * 1.8);
          K.ell(g, ox, footY + 1, 5.5, 1.6, (x, y, nx, ny) => mix(d[y * n + x], QP.bandB, 0.5));
          K.ell(FL, ox, oy, 3.4, 3.2, (x, y, nx, ny) => (nx * nx + (ny + 0.35) * (ny + 0.35) < 0.18 ? hx('#ffffff') : ny < -0.25 ? QP.bandA : ny < 0.12 ? ink : ny < 0.52 ? SK[3] : QP.bandB));
          K.commit(g, FL, ink);
          // splashing silver mercury droplets
          for (const bd of beads) {
            const age = t - bd.t0; if (age < 0 || age > 0.95) continue;
            const bx = Math.round(bd.x + bd.vx * age), by = Math.round(bd.y + bd.vy * age + 18 * age * age);
            put(g, bx, by, hx('#ffffff')); glowPx(g, bx, by + 1, QP.bandA, 0.65);
          }
          if (drag) {
            const mx = Math.round(dmx), my = Math.round(dmy);
            K.ell(g, mx, my, 2.6, 2.6, (x, y, nx, ny) => (ny < -0.2 ? hx('#ffffff') : ny < 0.2 ? ink : QP.bandA));
            glowPx(g, mx - 3, my, QP.bandB, 0.75); glowPx(g, mx + 3, my, QP.bandA, 0.75);
          }
        };
      }

      // ============================================================ TORTOISE STANDARD
      const seed = R.int(1, 9999);
      const dayK = hpick(R, g, 'Noon', [['Noon', 32], ['Morning', 22], ['Golden', 20], ['Twilight', 14], ['Sunshower', 12]]);
      const shellK = hpick(R, g, 'Amber', [['Amber', 34], ['Olive', 24], ['Starred', 18], ['Calico', 14], ['Jade', 10]]);
      const treatK = hpick(R, g, 'Strawberry', [['Strawberry', 32], ['Lettuce', 22], ['Melon', 20], ['Peach', 16], ['Clover', 10]]);
      const backK = hpick(R, g, 'Fence', [['Fence', 28], ['Hedge', 22], ['Wall', 20], ['Picket', 18], ['Greenhouse', 12]]);
      const visK = hpick(R, g, 'Bee', [['Bee', 36], ['Butterfly', 24], ['Ladybug', 18], ['Snail', 14], ['Hatchling', 8]]);
      const rf = rareOf(g, 'Tortoise', 'Golden Crown', 'Garden Hedgehog');
      T(g, 'Rare Find', rf.label);
      T(g, 'Shell', shellK); T(g, 'Treat', treatK); T(g, 'Light', dayK); T(g, 'Garden', backK); T(g, 'Visitor', visK);

      const C = DAYS[dayK], tint = c => mix(c, C.tint[0], C.tint[1]), ink = mix(hx('#140e12'), C.shade, 0.25);
      const SH = SHELLS[shellK], SHt = { sh: SH.sh.map(tint), ar: SH.ar.map(tint), pat: SH.pat }, SK = SKIN.map(tint);
      const mirror = g.home ? false : R.bool(), ls = mirror ? -C.ls : C.ls;
      const hy = g.home ? 15 : R.int(12, 18);
      const footY = g.home ? 41 : R.int(39, 44);
      const bg = new Uint32Array(n * n), G = { n, d: bg };
      K.bands(G, 0, hy + 1, C.sky);
      if (C.night) {
        const mx = ls < 0 ? 7 : n - 8;
        K.glow(G, mx, 4, 14, C.sun, 4, 0.28);
        K.ell(G, mx, 4, 3, 3, hx('#fff4d0'));
        K.ell(G, mx + (ls < 0 ? 1.5 : -1.5), 3.4, 2.5, 2.5, C.sky[0]);
      } else {
        K.glow(G, ls < 0 ? -2 : n + 2, -2, 22, C.sun, 4, C.rain ? 0.2 : 0.35);
      }
      const WP = 120, back = new Uint32Array(WP * n), turf = new Uint32Array(WP * n);
      const backTop = gardenBack((x, y, c) => { if (y >= 0 && y < n) back[y * WP + (((x % WP) + WP) % WP)] = c; }, WP, backK, hy, ls, seed, tint, R);
      gardenLawn(turf, WP, n, hy, C, seed);
      const dWhite = tint(hx('#e6e2d2')), dGold = tint(hx('#f0b830')), stalk = C.lawn[1];
      const daisies = [];
      for (let k = 0, m = g.home ? 16 : R.int(10, 20); k < m; k++) {
        const y = R.int(hy + 3, n - 4); if (y > footY - 10 && y < footY + 2) continue;
        daisies.push({ x: R.int(0, WP - 1), y, big: y > footY + 2 && R.bool(0.6), ph: R.range(0, TAU) });
      }
      const TR = {
        Strawberry: { body: ramp('#5a1420 #9a1e26 #d03a30 #f06a4c').map(tint), leaf: ramp('#1e4a22 #3c7a2c').map(tint), seed: tint(hx('#f2d070')) },
        Lettuce: { body: ramp('#2a5a22 #4a8a2a #7cb43c #b4dc6c').map(tint), leaf: ramp('#2a5a22 #d8ecaa').map(tint) },
        Melon: { body: ramp('#7a1e2a #c43a3c #ec6a5a #fca07c').map(tint), leaf: ramp('#1e4a26 #d6e8b0').map(tint), seed: tint(hx('#2a1a18')) },
        Peach: { body: ramp('#8a2c24 #cc5632 #f08a48 #fcc074').map(tint), leaf: ramp('#1e4a22 #488a34').map(tint), seed: tint(hx('#fff0b8')) },
        Clover: { body: ramp('#184826 #2a7234 #469c46 #74c462').map(tint), leaf: ramp('#943a74 #e27ab4').map(tint) },
      }[treatK];
      const DAND = { head: ramp('#a86a10 #e0a018 #f8cc38 #fff08a').map(tint), leaf: ramp('#1a4422 #2e6a2a #4a8a34').map(tint) };
      const FL = K.layer(n);
      function drawTreat(x0, bites) {
        const by = footY, w = 7;
        const bitten = (x, y) => { for (let b = 0; b < bites; b++) { const bx = x0 - 0.5 + b * 0.8, byy = by - 5 + b * 1.4; if (Math.hypot(x + 0.5 - bx, y + 0.5 - byy) < 2.4 + b * 0.4) return true; } return false; };
        if (treatK === 'Strawberry') {
          for (let y = by - 8; y < by; y++) {
            const v = (y - (by - 8)) / 8, hw = v < 0.2 ? 2.6 + v * 5 : 3.6 - (v - 0.2) * 3.4;
            for (let x = Math.round(x0 + 3.5 - hw); x < Math.round(x0 + 3.5 + hw); x++) {
              if (bitten(x, y)) continue;
              const u = (x + 0.5 - x0 - 3.5) / hw, lit = u * ls > 0.2 && v < 0.6;
              let c = lit ? TR.body[3] : u * ls < -0.5 || v > 0.8 ? TR.body[1] : TR.body[2];
              if ((x * 3 + y * 5) % 7 === 0 && v > 0.15) c = TR.seed;
              put(FL, x, y, c);
            }
          }
          if (bites < 3) for (const [dx, dy] of [[1, -9], [2, -9], [3, -10], [4, -9], [5, -9], [0, -8], [6, -8], [3, -11]]) put(FL, x0 + dx, by + dy, dy === -11 ? TR.leaf[0] : TR.leaf[(dx + dy) & 1]);
        } else if (treatK === 'Lettuce') {
          for (let y = by - 7; y < by; y++) for (let x = x0 - 1; x < x0 + w + 1; x++) {
            const u = (x + 0.5 - x0 - 3.5) / 4.6, v = (y + 0.5 - (by - 3.5)) / 3.6, wav = Math.sin((x + y) * 1.7) * 0.12;
            if (u * u + v * v > 1 + wav || bitten(x, y)) continue;
            const rib = Math.abs(y + 0.5 - (by - 3.5) - u * 1.2) < 0.6, vein = !rib && (x + y) % 3 === 0 && u * u + v * v < 0.6;
            put(FL, x, y, rib || vein ? TR.leaf[1] : v < -0.3 || u * ls > 0.4 ? TR.body[3] : v > 0.5 ? TR.body[1] : TR.body[2]);
          }
        } else if (treatK === 'Peach') {
          for (let y = by - 8; y < by; y++) for (let x = x0; x < x0 + 8; x++) {
            const u = (x + 0.5 - x0 - 3.5) / 3.8, v = (y + 0.5 - (by - 4)) / 3.8;
            if (u * u + v * v > 1 || bitten(x, y)) continue;
            const blush = u * ls > 0.15 && v < 0.25;
            put(FL, x, y, blush ? TR.body[3] : v > 0.55 ? TR.body[0] : u < -0.2 ? TR.body[1] : TR.body[2]);
          }
          if (bites < 3) { put(FL, x0 + 3, by - 9, TR.leaf[0]); put(FL, x0 + 4, by - 9, TR.leaf[1]); put(FL, x0 + 5, by - 10, TR.leaf[1]); }
        } else if (treatK === 'Clover') {
          for (const [cx0, cy0] of [[x0 + 2, by - 4], [x0 + 5, by - 4], [x0 + 3.5, by - 6.5]]) {
            K.ell(FL, cx0, cy0, 2.3, 2, (x, y, nx, ny) => (bitten(x, y) ? 0 : ny < -0.2 ? TR.body[3] : TR.body[2]));
          }
          if (bites < 2) { put(FL, x0 + 4, by - 8, TR.leaf[1]); put(FL, x0 + 3, by - 8, TR.leaf[0]); put(FL, x0 + 4, by - 9, TR.leaf[1]); }
        } else {
          for (let y = by - 6; y < by; y++) for (let x = x0 - 1; x < x0 + w + 1; x++) {
            const u = (x + 0.5 - x0 - 3.5) / 4.8, v = (by - (y + 0.5)) / 5.6, r = Math.hypot(u, v);
            if (r > 1 || bitten(x, y)) continue;
            let c = r > 0.86 ? TR.leaf[0] : r > 0.72 ? TR.leaf[1] : u * ls > 0.25 && v > 0.4 ? TR.body[3] : v < 0.2 ? TR.body[1] : TR.body[2];
            if (r < 0.62 && r > 0.3 && (x * 5 + y * 3) % 7 === 0) c = TR.seed;
            put(FL, x, y, c);
          }
        }
        K.commit(g, FL, ink);
      }
      function drawDand(x0, bites, sway) {
        const by = footY; x0 += 2;
        for (const s of [-1, 1]) K.ell(FL, x0 + 0.5 + s * 2.8, by - 1, 2.8, 1.3, (x, y, nx, ny) => (ny < -0.2 ? DAND.leaf[2] : (x & 1) && Math.abs(nx) > 0.5 ? 0 : DAND.leaf[1]));
        const hr = 2.6 - bites * 0.7, top = by - 7;
        for (let y = top + 2; y < by - 1; y++) put(FL, x0 + (y < top + 4 ? sway : 0), y, DAND.leaf[0]);
        if (hr > 0.6) K.ell(FL, x0 + 0.5 + sway, top + 0.5, hr + 0.4, hr, (x, y, nx, ny) => (nx * ls + -ny * 0.6 > 0.45 ? DAND.head[3] : ny > 0.4 ? DAND.head[1] : DAND.head[2]));
        K.commit(g, FL, ink);
      }
      const TC = 44, B = canvas(TC), S1 = canvas(TC);
      buildShell(S1, SHt, ls, C.sun);
      const nail = tint(hx('#d8cca0'));
      function tortoise(o, ll) {
        B.d.fill(0);
        const st = o.step, tuck = o.tuck || 0, FT = 38;
        const leg = (x, w, near, lift) => {
          const top = 29, bot = FT - lift - tuck * 3;
          for (let y = top; y < bot; y++) for (let k = 0; k < w; k++) {
            let c = near ? (k === (ll < 0 ? 0 : w - 1) ? SK[3] : y === bot - 1 ? SK[1] : SK[2]) : SK[1];
            if (near && y < bot - 1 && K.hash(x + k, y, 7) < 0.22) c = SK[1];
            put(B, x + k, y, c);
          }
          if (!tuck) { put(B, x + w - 1, bot - 1, nail); put(B, x + w - 3, bot - 1, nail); }
        };
        leg(12 + (st === 1 ? 1 : 0), 5, false, st === 1 ? 1 : 0);
        leg(23 + (st === 0 ? 1 : 0), 5, false, st === 0 ? 1 : 0);
        if (!tuck) { rect(B, 2, 33, 3, 1, SK[2]); put(B, 3, 32, SK[3]); put(B, 4, 32, SK[2]); }
        leg(6 + (st === 0 ? 1 : 0), 6, true, st === 0 ? 1 : 0);
        leg(25 + (st === 1 ? 1 : 0), 6, true, st === 1 ? 1 : 0);
        const ext = o.ext, hxC = 26.5 + ext * 11, hyC = 30 - ext * 3 + (o.dip || 0) + tuck;
        for (let k = 0; k <= 8; k++) {
          const u = k / 8, x = 25 + (hxC - 2 - 25) * u, y = 31 + (hyC + 0.5 - 31) * u;
          K.ell(B, x, y, 2.5, 2.4, (xx, yy, nx, ny) => (ny < -0.4 ? SK[3] : ny > 0.45 ? SK[1] : (xx % 3 === 0) && ext > 0.5 ? SK[1] : SK[2]));
        }
        K.ell(B, hxC, hyC, 4.2, 3.2, (x, y, nx, ny) => (ny < -0.45 && nx * ll > -0.3 ? SK[4] : ny < 0 ? SK[3] : ny > 0.6 ? SK[1] : SK[2]));
        const fx = Math.round(hxC + 3.6), my = Math.round(hyC + 1);
        rect(B, fx - 4, my, 4, 1, SK[0]); if (o.jaw) { rect(B, fx - 3, my + 1, 3, 1, SK[0]); put(B, fx - 1, my, hx('#8a3a3a')); }
        put(B, fx, Math.round(hyC) - 1, SK[0]);
        const ex = Math.round(hxC) + 1, ey = Math.round(hyC) - 2;
        if (o.blink) rect(B, ex - 1, ey + 1, 2, 1, SK[0]);
        else { rect(B, ex - 1, ey, 2, 2, hx('#141016')); put(B, ex, ey, mix(hx('#ffffff'), C.sun, 0.5)); }
        over(B, S1, (o.bob || 0) + tuck * 2, ink);
      }
      const D = 13, WALK = 9, MUNCH = g.home ? 5.5 : R.range(4.5, 6.5), LEG = WALK + MUNCH, off = g.home ? 5 : R.range(0, LEG * 3);
      const TX = 16;
      const kinds = g.home ? [0, 1] : R.bool(0.7) ? [0, 1] : [0, 1, 1];
      function where(tau) {
        const u = Math.max(0, tau + off), k = Math.floor(u / LEG), v = u - k * LEG;
        if (v < WALK) { const steps = 7, p = v / WALK * steps, j = Math.floor(p); return { s: k * D + D * (j + ease(fr(p) * 1.5)) / steps, k, pose: 'walk', step: fr(p) < 0.66 ? (j & 1) : 2, w: v / WALK }; }
        return { s: (k + 1) * D, k, pose: 'munch', w: (v - WALK) / MUNCH };
      }
      const bee = { cx: g.home ? 26 : R.int(16, 34), cy: hy + (g.home ? 5 : R.int(3, 7)), ph: R.range(0, 20) };
      const BEE = [K.spr(['.ww.', 'ykyk', 'ykyk']), K.spr(['ww..', 'ykyk', 'ykyk'])];
      const BFLY = [K.spr(['w.w', 'wkw', 'w.w']), K.spr(['.w.', 'wkw', '.w.'])];
      const beeC = { w: tint(hx('#e8f0f4')), y: tint(hx('#f2b828')), k: hx('#2a1c14') };
      const bflyC = { w: tint(dayK === 'Twilight' ? hx('#7cc8f8') : hx('#f48a3c')), k: hx('#241820') };
      const clouds = []; for (let k = 0, m = R.int(1, 2); k < m; k++) clouds.push({ x: R.range(0, n), w: R.int(6, 10), y: R.int(1, Math.max(2, backTop - 4)), sp: R.range(0.25, 0.5) });
      const cloudC = [mix(C.sky[3], hx('#ffffff'), C.night ? 0.15 : 0.55), mix(C.sky[3], C.sky[1], 0.35)];
      const tucks = [], RET = 4.2, drops = [], puffs = [];
      const bBerry = ramp('#7c1824 #cc3434 #f46e56').map(tint), bLeaf = tint(hx('#387a32'));
      const fireflies = []; if (C.night) for (let k = 0; k < 7; k++) fireflies.push({ x: R.range(4, n - 4), y: R.range(hy + 2, n - 5), ph: R.range(0, TAU) });
      return (t) => {
        d.set(bg);
        if (!C.night) for (const c of clouds) {
          const x = Math.round(((c.x + t * c.sp) % (n + c.w * 2)) - c.w);
          for (let k = 0; k < c.w; k++) for (let j = 0; j < 3; j++) {
            const yy = c.y + j, xx = x + k; if (yy >= backTop - 1 || xx < 0 || xx >= n) continue;
            if (j === 0 && (k < 2 || k > c.w - 3)) continue;
            d[yy * n + xx] = j === 2 ? cloudC[1] : cloudC[0];
          }
        }
        // input in logical un-mirrored coordinates
        for (const tp of g.input.taps()) {
          const tx = (mirror ? 1 - tp.x : tp.x) * n, ty = tp.y * n;
          if (Math.abs(tx - TX) < 14 && Math.abs(ty - (footY - 11)) < 13) {
            if (!tucks.length || t - tucks[tucks.length - 1] > RET) tucks.push(t);
            for (let k = 0; k < 5; k++) puffs.push({ x: TX - 8 + k * 4, y: footY - 2, vy: -4 - (k & 1) * 2, t0: t });
          } else {
            drops.push({ x: cl(Math.round(tx), 4, n - 4), y: footY, t0: t });
            if (drops.length > 5) drops.shift();
          }
        }
        const drag = g.input.down && g.input.inside;
        const dmx = (mirror ? 1 - g.input.x : g.input.x) * n, dmy = g.input.y * n;
        const scratching = drag && Math.abs(dmx - TX) < 13 && Math.abs(dmy - (footY - 12)) < 11;

        let tau = t, ts = -1; for (const c of tucks) { tau -= cl(t - c, 0, RET); if (t >= c && t - c < RET) ts = t - c; }
        const w = where(tau), sc = Math.round(w.s), sb = Math.round(w.s * 0.5);
        for (let y = Math.max(0, backTop - 2); y < n; y++) {
          const strip = y > hy ? turf : back, o = y > hy ? sc : sb;
          for (let x = 0; x < n; x++) { const c = strip[y * WP + (x + o) % WP]; if (c) d[y * n + x] = c; }
        }
        const o = { ext: 1, step: 2 };
        if (ts >= 0) {
          o.ext = ts < 0.35 ? 1 - ts / 0.35 : ts < 2.6 ? 0 : ts < 3.5 ? 0.3 : ease((ts - 3.5) / 0.7) * 0.7 + 0.3;
          o.tuck = ts > 0.25 && ts < 3.6 ? 1 : 0; o.blink = ts > 2.9 && ts < 3.05;
        } else if (drag && !scratching) {
          o.ext = 1.15;
          o.dip = cl((dmy - (footY - 10)) * 0.35, -5, 4);
          o.jaw = Math.hypot(dmx - (TX + 22), dmy - (footY - 10)) < 12 && (Math.floor(t * 6) & 1);
          o.step = w.step;
        } else if (scratching) {
          o.ext = 1.05; o.bob = (Math.floor(t * 6) & 1); o.blink = true;
        } else if (w.pose === 'walk') {
          o.step = w.step; o.ext = 0.85 + Math.sin(t * 2) * 0.15; o.blink = fr(t * 0.23 + seed * 0.1) < 0.03;
        } else {
          const bite = fr(w.w * 3.2); o.dip = w.w > 0.92 ? 0 : bite < 0.55 ? 3 : 1; o.jaw = (bite < 0.55 || w.w > 0.92) && (Math.floor(t * 5) & 1);
        }
        const mouth = TX + 24;
        for (let k = w.k; k <= w.k + 2; k++) {
          const x = mouth + (k + 1) * D - w.s; if (x > n) break;
          const bites = k === w.k && w.pose === 'munch' ? Math.min(4, 1 + Math.floor(w.w * 3.6)) : 0;
          if (bites >= 4) continue;
          if (kinds[k % kinds.length] === 0) drawTreat(Math.round(x), bites); else drawDand(Math.round(x) - 1, bites, Math.sin(t * 1.1 + k) > 0.6 ? 1 : 0);
        }
        shadow(g, TX + 2 - ls * C.long * 0.4, footY, 16 + C.long * 0.4, 2.6, C.shade, 0.45);
        const dx = d2 => ((d2.x - sc) % WP + WP) % WP;
        for (const dz of daisies) if (dz.y <= footY) { const x = dx(dz); if (x < n + 2) K.blit(g, DAISY, x - 2 + (Math.sin(t * 1.3 + dz.ph) > 0.7 ? 1 : 0), dz.y, { w: dWhite, y: dGold, s: stalk }); }
        // rare Hatchling plodding behind the big tortoise
        if (visK === 'Hatchling') {
          const hx0 = 2, hy0 = footY - 1, hs = Math.floor(t * 3) & 1;
          shadow(g, hx0 + 3, hy0 + 1, 5, 1.2, C.shade, 0.4);
          K.ell(FL, hx0 + 3, hy0 - 2.5, 3.8, 2.8, (x, y, nx, ny) => (ny < -0.2 ? SHt.ar[3] : ny > 0.5 ? SHt.sh[1] : SHt.sh[3]));
          rect(FL, hx0 + 6, hy0 - 3, 3, 2, SK[3]); put(FL, hx0 + 8, hy0 - 3, hx('#141016'));
          put(FL, hx0 + 1 + hs, hy0, SK[2]); put(FL, hx0 + 5 - hs, hy0, SK[2]);
          K.commit(g, FL, ink);
        }
        tortoise(o, ls);
        paste(g, B, TX - 18, footY - 38, false, ink);
        // dropped interactive berries
        for (const dr of drops) {
          const age = t - dr.t0; if (age < 0 || age > 7) continue;
          const bounce = age < 0.45 ? Math.round(Math.sin(age / 0.45 * Math.PI) * 5) : 0;
          const bx = dr.x, by = dr.y - 3 - bounce;
          K.ell(FL, bx, by, 2.6, 2.8, (x, y, nx, ny) => (nx * ls > 0.2 ? bBerry[2] : ny > 0.5 ? bBerry[0] : bBerry[1]));
          put(FL, bx, by - 3, bLeaf); put(FL, bx + 1, by - 3, bLeaf);
          K.commit(g, FL, ink);
        }
        for (const dz of daisies) if (dz.y > footY) { const x = dx(dz); if (x < n + 3) K.blit(g, dz.big ? DAISY_BIG : DAISY, x - 3 + (Math.sin(t * 1.3 + dz.ph) > 0.7 ? 1 : 0), dz.y, { w: dWhite, y: dGold, s: stalk }); }
        // visitors
        if (visK === 'Bee') {
          const bt = t + bee.ph, bx = Math.round(bee.cx + Math.sin(bt * 0.53) * 14 + Math.sin(bt * 1.7) * 2), by = Math.round(bee.cy + Math.sin(bt * 0.9) * 3 + Math.sin(bt * 2.3));
          K.blit(FL, BEE[Math.floor(t * 12) & 1], bx, by, beeC, Math.cos(bt * 0.53) < 0); K.commit(g, FL, ink);
        } else if (visK === 'Butterfly') {
          const bt = t + bee.ph, bx = Math.round(bee.cx + Math.sin(bt * 0.48) * 15), by = Math.round(bee.cy + Math.sin(bt * 1.4) * 4);
          K.blit(FL, BFLY[Math.floor(t * 7) & 1], bx, by, bflyC); K.commit(g, FL, ink);
        } else if (visK === 'Ladybug') {
          const lx = Math.round(((t * 3 + seed) % (n + 6)) - 3), ly = footY + 3;
          K.ell(FL, lx, ly, 2, 1.6, hx('#cc262c')); put(FL, lx, ly, ink); put(FL, lx + 2, ly, ink); K.commit(g, FL, ink);
        } else if (visK === 'Snail') {
          const sx = Math.round(((n - ((t * 1.4 + seed) % (n + 8))) + 4)), sy = footY + 4;
          rect(FL, sx - 2, sy, 6, 1, SK[3]); K.ell(FL, sx + 1, sy - 2, 2.3, 2, hx('#b87c44')); put(FL, sx + 1, sy - 2, hx('#6e4422'));
          put(FL, sx - 2, sy - 1, SK[3]); K.commit(g, FL, ink);
        }
        // weather & night effects
        if (C.rain) {
          const rc = hx('#c6e0ee');
          for (let k = 0; k < 14; k++) {
            const rx = Math.round(((k * 17 + Math.floor(t * 24) * 3) % (n + 10)) - 5);
            const ry = Math.round(((k * 13 + Math.floor(t * 38)) % n));
            glowPx(g, rx, ry, rc, 0.55); glowPx(g, rx - 1, ry + 1, rc, 0.45);
          }
        }
        if (C.night) {
          const fc = hx('#ffe87c');
          for (const f of fireflies) {
            const pulse = 0.5 + 0.5 * Math.sin(t * 3.2 + f.ph);
            if (pulse > 0.25) {
              const fx = Math.round(f.x + Math.sin(t * 0.9 + f.ph) * 4), fy = Math.round(f.y + Math.cos(t * 1.1 + f.ph) * 2.5);
              glowPx(g, fx, fy, fc, pulse * 0.95);
              glowPx(g, fx + 1, fy, fc, pulse * 0.35);
            }
          }
        }
        // puffs & drag treat / shell scratch hearts
        for (const pf of puffs) {
          const age = t - pf.t0; if (age < 0 || age > 0.8) continue;
          glowPx(g, Math.round(pf.x), Math.round(pf.y + pf.vy * age), dWhite, 0.7 * (1 - age / 0.8));
        }
        if (scratching) {
          const hy0 = footY - 22 - Math.round((t * 6) % 6);
          K.blit(g, HEART, TX - 2, hy0, { r: hx('#f46a7c') });
        } else if (drag) {
          const mx = Math.round(dmx), my = Math.round(dmy);
          K.ell(FL, mx, my, 2.5, 2.8, (x, y, nx, ny) => (nx * ls > 0.2 ? bBerry[2] : bBerry[1]));
          put(FL, mx, my - 3, bLeaf); put(FL, mx + 1, my - 3, bLeaf);
          K.commit(g, FL, ink);
        }
        // Rare Find overlays on Tortoise
        if (rf.tier === 1) {
          // Rare · Golden Crown gleaming atop the tortoise dome
          const cx0 = TX, cy0 = footY - 21;
          rect(g, cx0 - 3, cy0 - 2, 7, 3, ink);
          rect(g, cx0 - 2, cy0 - 1, 5, 2, hx('#e8b228'));
          put(g, cx0 - 2, cy0 - 2, hx('#fff094')); put(g, cx0, cy0 - 3, hx('#fff4b4')); put(g, cx0 + 2, cy0 - 2, hx('#fff094'));
          put(g, cx0, cy0 - 1, hx('#e03444')); // ruby gem
          if ((Math.floor(t * 5) % 4) === 0) { put(g, cx0, cy0 - 4, hx('#ffffff')); glowPx(g, cx0 + 1, cy0 - 3, hx('#fff4b4'), 0.8); }
        } else if (rf.tier === 2) {
          // Secret · Garden Hedgehog waddling cheerfully along the foreground lawn
          const hx0 = Math.round(((t * 3.8 + 4) % (n + 10)) - 5), hy0 = Math.min(n - 3, footY + 4);
          const leg = Math.floor(t * 9) & 1;
          K.ell(g, hx0, hy0 - 2, 4.2, 2.8, ink);
          K.ell(g, hx0 - 0.5, hy0 - 2, 3.3, 2.1, (x, y, nx, ny) => ((x + y) & 1) ? hx('#6e4c34') : hx('#a67c56'));
          rect(g, hx0 + 2, hy0 - 2, 3, 2, hx('#d8b48c')); // snout
          put(g, hx0 + 3, hy0 - 2, ink); put(g, hx0 + 5, hy0 - 1, ink); // eye & black nose
          put(g, hx0 - 2 + leg, hy0, hx('#5a3e2a')); put(g, hx0 + 1 - leg, hy0, hx('#5a3e2a'));
        }
        if (mirror) for (let y = 0; y < n; y++) d.subarray(y * n, y * n + n).reverse();
      };
    },
  });

  // ---------------------------------------------------------------- Rabbit Hutch
  const BUNS = {
    Agouti: { fur: ramp('#3a2826 #5c4234 #826246 #a6845c #c6a67a'), pale: ramp('#b8a690 #e2d4bc'), ear: hx('#d49080') },
    White: { fur: ramp('#6e6a7a #9894a2 #c2bec6 #e0dcdc #f4f0e8'), pale: ramp('#c2bec6 #f4f0e8'), ear: hx('#e8a0a0') },
    Grey: { fur: ramp('#2a2a36 #444452 #626272 #868694 #aaaab6'), pale: ramp('#a8a6b0 #dcdadc'), ear: hx('#c89090') },
    Ginger: { fur: ramp('#4e2418 #7a3c20 #a8602c #cc8640 #e6ac64'), pale: ramp('#d8b890 #f2e2c4'), ear: hx('#e09a84') },
    Dutch: { fur: ramp('#18161e #26232c #36323c #4c4854 #686470'), pale: ramp('#c2bec6 #f2eee6'), ear: hx('#c88c88'), blaze: true },
    Harlequin: { fur: ramp('#4a2216 #7c3c20 #b8662c #dc9248 #f0ba70'), pale: ramp('#2a2632 #484252'), ear: hx('#d89480'), blaze: true },
    Himalayan: { fur: ramp('#807a82 #ada8b0 #d4d0d4 #eae6e2 #f8f4ec'), pale: ramp('#262028 #3c343e'), ear: hx('#483c44') },
  };
  const PAINTS = {
    Sage: ramp('#22343a #304a4c #446660 #608678 #86a696'),
    Red: ramp('#381a1e #5a2426 #80342e #a44c3a #c46e56'),
    Natural: ramp('#3a281e #5a3e28 #7e5a36 #a27a48 #c29c66'),
    Blue: ramp('#1c283e #2a3c58 #3c5476 #567296 #7894b2'),
    Cottage: ramp('#7a7068 #a49a8e #ccc2b4 #e6ded0 #f6f0e4'),
  };
  const FLOP = canvas(28);
  function bunny(L, o, F, ll) {
    L.d.fill(0);
    const by = 26, fur = F.fur, pale = F.pale;
    const furC = (cut) => (x, y, nx, ny) => {
      if (F.blaze && x >= cut) return ny < -0.3 ? pale[1] : ny > 0.6 ? pale[0] : pale[1];
      return ny < -0.55 && nx * ll > -0.4 ? fur[4] : ny < -0.05 ? fur[3] : ny > 0.6 ? fur[1] : fur[2];
    };
    const ear = (bx, by0, tx, ty, near) => {
      for (let k = 0; k <= 9; k++) {
        const u = k / 9, x = bx + (tx - bx) * u, y = by0 + (ty - by0) * u, r = 0.9 + Math.sin(Math.min(1, u * 1.15) * Math.PI) * 0.72;
        K.ell(L, x, y, r + 0.18, r + 0.18, near ? fur[3] : fur[1]);
      }
      if (near) for (let k = 2; k <= 7; k++) { const u = k / 9; put(L, Math.round(bx + (tx - bx) * u), Math.round(by0 + (ty - by0) * u), F.ear); }
    };
    const hd = o.hd || 0;
    if (o.pose === 'flop') {
      K.ell(L, 13, by - 3.8, 8, 3.6, furC(16));
      K.ell(L, 12, by - 1.4, 6.5, 1.3, pale[1]);
      K.ell(L, 2.5, by - 5, 1.9, 1.9, pale[1]);
      const S = FLOP; S.d.fill(0);
      K.ell(S, 7.5, by - 3.6, 4.2, 3.2, (x, y, nx, ny) => (ny < -0.4 ? fur[3] : ny > 0.5 ? fur[1] : fur[2]));
      K.ell(S, 3.5, by - 1.5, 3.4, 1.1, fur[1]); put(S, 1, by - 1, pale[0]);
      K.ell(S, 20.5, by - 3.4, 3.9, 3.1, furC(17));
      rect(S, 23, by - 1, 3, 1, F.blaze ? pale[1] : fur[3]);
      over(L, S, 0, fur[0]);
      ear(19, by - 6, 11, by - 7.5, false); ear(19.5, by - 5.5, 12, by - 6, true);
      rect(L, 21, by - 4, 2, 1, fur[0]); put(L, 24, by - 3, F.ear);
      return;
    }
    if (o.pose === 'hop') {
      const kick = o.kick || 0;
      K.ell(L, 3, by - 3 - kick * 6, 3.2, 1.3, fur[2]);
      K.ell(L, 8, by - 6 - kick * 2, 5, 4.4, furC(99));
      K.ell(L, 13, by - 6.5, 7.8, 3.9, furC(16));
      K.ell(L, 2.5, by - 8 - kick * 2, 1.9, 1.9, pale[1]);
      rect(L, 19, by - 3, 3, 1, fur[2]); rect(L, 17, by - 2, 2, 1, fur[1]);
      K.ell(L, 19.5, by - 9, 4, 3.3, furC(17));
      if (o.lop) ear(17, by - 11, 16, by - 5, true); else { ear(15, by - 11, 9, by - 17, false); ear(16.5, by - 11, 11, by - 18, true); }
      rect(L, 20, by - 10, 2, 2, hx('#140e16')); put(L, 21, by - 10, hx('#f4f0ea'));
      put(L, 23, by - 9 + (o.nose || 0), F.ear);
      return;
    }
    K.ell(L, 9, by - 1, 4.5, 1.3, fur[2]);
    K.ell(L, 8.5, by - 5.5, 6.4, 5.4, furC(99));
    K.ell(L, 12.5, by - 5, 6.6, 4.8, furC(15));
    K.ell(L, 2.8, by - 6.5, 2, 2, pale[1]);
    const hx0 = 18.5, hy0 = by - 9.5 + hd;
    if (!o.lop) ear(15.5, hy0 - 2, 13.5 + (o.earB || 0), hy0 - 9.5 + Math.abs(o.earB || 0) * 0.5, false);
    K.ell(L, 16.5, by - 5, 3.4, 4, furC(15));
    K.ell(L, hx0, hy0, 4.2, 3.5, furC(16));
    if (o.lop) ear(16.5, hy0 - 2, 15.5, hy0 + 5, true);
    else ear(17, hy0 - 2.5, 16 + (o.earA || 0), hy0 - 10.5 + Math.abs(o.earA || 0) * 0.5, true);
    if (o.wash) { rect(L, 19, hy0 + 1, 2, 2, pale[1]); rect(L, 17, hy0 + 2, 2, 2, pale[0]); }
    else { rect(L, 17, by - 2, 2, 2, F.blaze ? pale[1] : fur[3]); rect(L, 19, by - 2, 2, 2, F.blaze ? pale[1] : fur[3]); put(L, 19, by - 2, F.blaze ? pale[0] : fur[2]); }
    if (o.blink) rect(L, 19, Math.round(hy0) - 1, 2, 1, fur[0]);
    else { rect(L, 19, Math.round(hy0) - 1, 2, 2, hx('#140e16')); put(L, 20, Math.round(hy0) - 1, hx('#f4f0ea')); }
    put(L, 22, Math.round(hy0) + (o.nose || 0), F.ear); put(L, 21, Math.round(hy0) + 2, mix(fur[1], F.ear, 0.3));
  }

  add({
    name: 'Rabbit Hutch', countTraits: ["Hutch","Season","Rare Find"], seed: 0, sizes: [50], fps: 12,
    interactive: 'Tap to trigger a twisting binky leap or drop a carrot; hold and drag to tempt the rabbits toward your hand.',
    recipe: 'A wooden hutch and run in the garden with rabbits out on the grass: one nibbling a carrot and washing its face, the other hopping and flopping in the sun. Seeds shift the coats, hutch style, season, garden backdrop and rare baby kits. Tap for a joyful binky or toss a carrot, or drag to beckon them.',
    make(R, U, g) {
      const leg = legOf(g, 'Rabbit Hutch', ['Moon Rabbits', 'Orbital Hutch', 'Optic Burrow']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');
      const { n, d } = g;

      // ============================================================ RABBIT HUTCH LEGENDARIES
      if (leg) {
        const LR = leg.R, lseed = LR.int(1, 9999);
        const LA = canvas(28), LB = canvas(28);
        const bg = new Uint32Array(n * n), G = { n, d: bg };

        // ------------------------------------------ LEG 0: MOON RABBITS (Celestial Jade-Moon Legend)
        if (leg.id === 0) {
          const lunK = wpick(LR, [['Silver Crater', 4], ['Harvest Gold', 3], ['Crimson Eclipse', 3]]);
          const spK = wpick(LR, [['Jade Mist', 4], ['Starlight', 3], ['Rose Quartz', 3]]);
          const shK = wpick(LR, [['Moon Gate', 4], ['Cloud Pavilion', 3], ['Jade Mortar', 3]]);
          T(g, 'Lunar', lunK); T(g, 'Spirit', spK); T(g, 'Shrine', shK);
          const LP = {
            'Silver Crater': { sky: ramp('#070b1e #0e1634 #18264e #263a6c'), gnd: ramp('#243050 #3a4c72 #5a7098 #86a0c4 #bcd2ec'), glow: hx('#dceeff'), gold: hx('#ffe488'), ink: hx('#0b0e20') },
            'Harvest Gold': { sky: ramp('#120c24 #22163c #382252 #543264'), gnd: ramp('#3e2c3a #624648 #906c58 #c29c72 #eed09c'), glow: hx('#ffe8a0'), gold: hx('#fff0a8'), ink: hx('#140c1e') },
            'Crimson Eclipse': { sky: ramp('#140814 #260e20 #40162c #5e2236'), gnd: ramp('#2c1828 #48283a #6c4052 #966470 #c8949a'), glow: hx('#ffaa78'), gold: hx('#ffd880'), ink: hx('#160812') },
          }[lunK];
          const SP = {
            'Jade Mist': { fur: ramp('#2a6864 #46968c #6ec4b4 #a4e8d8 #dcfff4'), pale: ramp('#96dfd0 #e4fff8'), ear: hx('#ffe498') },
            Starlight: { fur: ramp('#6e5c3e #a48a58 #d2b87c #f0dea8 #fff8dc'), pale: ramp('#e8d8a8 #fffbe8'), ear: hx('#f4a898') },
            'Rose Quartz': { fur: ramp('#6c3e58 #9c607e #ca8aa8 #ebb6ce #fce2ee'), pale: ramp('#e4b4cc #fff0f8'), ear: hx('#ffe098') },
          }[spK];
          const ink = LP.ink;
          K.bands(G, 0, 32, LP.sky);
          // giant radiant moon disc behind shrine
          const mx0 = 33, my0 = 15;
          K.glow(G, mx0, my0, 20, LP.glow, 5, 0.36);
          if (lunK === 'Crimson Eclipse') {
            K.ell(G, mx0, my0, 10.5, 10.5, LP.glow);
            K.ell(G, mx0, my0, 8.6, 8.6, LP.sky[0]);
          } else {
            K.ell(G, mx0, my0, 10, 10, (x, y, nx, ny) => mix(LP.glow, hx('#ffffff'), nx * nx + ny * ny < 0.5 ? 0.45 : 0.12));
          }
          // curved lunar terrain with craters
          for (let y = 26; y < n; y++) for (let x = 0; x < n; x++) {
            const curve = 31 + Math.round(((x - 25) * (x - 25)) * 0.008);
            if (y < curve) continue;
            const d0 = y - curve;
            bg[y * n + x] = LP.gnd[d0 < 2 ? 4 : d0 < 6 ? 3 : d0 < 12 ? 2 : 1];
          }
          for (const [cx0, cy0, rx, ry] of [[10, 39, 5, 2], [30, 44, 6, 2.2], [42, 37, 4, 1.6]]) {
            K.ell(G, cx0, cy0, rx, ry, LP.gnd[0]);
            K.ell(G, cx0, cy0 + 0.8, rx - 0.8, ry - 0.5, LP.gnd[2]);
          }
          // celestial shrine on left replacing hutch
          if (shK === 'Moon Gate') {
            for (let a = 0; a < 40; a++) {
              const ang = a / 40 * TAU, gx = Math.round(11 + Math.cos(ang) * 8), gy = Math.round(23 + Math.sin(ang) * 8);
              if (gy <= 31) { put(G, gx, gy, LP.gold); put(G, gx, gy + 1, LP.gnd[2]); }
            }
            rect(G, 3, 14, 17, 2, LP.gold); rect(G, 5, 12, 13, 1, LP.glow);
          } else if (shK === 'Cloud Pavilion') {
            rect(G, 4, 17, 2, 14, LP.gold); rect(G, 18, 17, 2, 14, LP.gold);
            for (let dx = -10; dx <= 10; dx++) { put(G, 12 + dx, 16 - (Math.abs(dx) > 7 ? 1 : 0), LP.gold); if (Math.abs(dx) < 8) put(G, 12 + dx, 15, LP.glow); }
            for (let dx = -6; dx <= 6; dx++) put(G, 12 + dx, 14, LP.gold);
          } else {
            // giant glowing jade mortar & pestle clearly visible between the two rabbits
            K.ell(G, 24, 33, 4.8, 2.2, LP.gnd[0]);
            rect(G, 20, 27, 9, 5, SP.fur[2]); rect(G, 21, 26, 7, 2, SP.fur[4]);
            K.ell(G, 24.5, 26, 3.6, 1.4, hx('#fffef2'));
            for (let k = 0; k < 7; k++) { put(G, 25 + k, 19 + k, LP.gold); put(G, 26 + k, 19 + k, LP.glow); }
          }
          const stars = []; for (let k = 0; k < 24; k++) stars.push({ x: LR.int(1, n - 2), y: LR.int(1, 26), ph: LR.range(0, TAU) });
          const binks = [], sparkles = [];
          return (t) => {
            d.set(bg);
            for (const s of stars) {
              const tw = Math.sin(t * 2.5 + s.ph);
              if (tw > -0.2) glowPx(g, s.x, s.y, tw > 0.6 ? LP.gold : LP.glow, 0.75);
            }
            // swirling gold cloud ribbon
            for (let x = 0; x < n; x += 2) {
              const ry = Math.round(24 + Math.sin(x * 0.22 + t * 1.2) * 2);
              glowPx(g, x, ry, LP.gold, 0.38);
            }
            for (const tp of g.input.taps()) {
              const tx = tp.x * n, ty = tp.y * n;
              binks.push(t);
              for (let k = 0; k < 7; k++) sparkles.push({ x: tx, y: ty, vx: Math.cos(k * 0.9) * 10, vy: Math.sin(k * 0.9) * 8 - 3, t0: t });
            }
            const drag = g.input.down && g.input.inside, dmx = g.input.x * n, dmy = g.input.y * n;
            const lastB = binks.length ? t - binks[binks.length - 1] : 99, bink = lastB >= 0 && lastB < 1.5;
            // Rabbit A sitting at moon shrine
            const oA = { pose: 'sit', hd: Math.sin(t * 2.2) > 0.4 ? -1 : 1, nose: Math.floor(t * 6) & 1 ? -1 : 0, earA: Math.sin(t * 1.7) > 0.7 ? 1 : 0 };
            bunny(LA, oA, SP, 1);
            shadow(g, 11, 39, 9, 1.8, ink, 0.4);
            paste(g, LA, 1, 39 - 26, false, ink);
            // Rabbit B soaring in airy low-gravity arcs across the moon
            const arcU = fr(t * 0.34), bxBase = drag ? cl(dmx, 22, 44) : 34 + Math.sin(t * 0.7) * 7;
            const up = bink ? Math.sin(lastB / 1.5 * Math.PI) * 14 : Math.sin(arcU * Math.PI) * 8;
            const flipB = drag ? dmx < 34 : Math.cos(t * 0.7) < 0;
            const oB = { pose: up > 1.5 ? 'hop' : 'sit', kick: bink && lastB > 0.35 && lastB < 1.1 ? 1 : 0, nose: -1 };
            shadow(g, Math.round(bxBase), 46, Math.max(3, 8 - up * 0.35), 1.6, ink, 0.4);
            // stardust arc trail
            for (let j = 1; j <= 4; j++) glowPx(g, Math.round(bxBase + (flipB ? j * 3 : -j * 3)), Math.round(40 - up + j * 1.5), LP.gold, 0.75 - j * 0.15);
            bunny(LB, oB, SP, flipB ? -1 : 1);
            paste(g, LB, Math.round(bxBase) - 13, 46 - 26 - Math.round(up), flipB, ink);
            for (const sp of sparkles) {
              const age = t - sp.t0; if (age < 0 || age > 1.2) continue;
              glowPx(g, Math.round(sp.x + sp.vx * age), Math.round(sp.y + sp.vy * age), LP.gold, 1 - age / 1.2);
            }
            if (drag) {
              const cx0 = Math.round(dmx), cy0 = Math.round(dmy);
              K.ell(g, cx0, cy0, 2.2, 2.2, LP.gold);
              glowPx(g, cx0 - 3, cy0, LP.glow, 0.7); glowPx(g, cx0 + 3, cy0, LP.glow, 0.7);
            }
          };
        }

        // ------------------------------------------ LEG 1: ORBITAL HUTCH (Futuristic · Orbital Space Station Bay)
        if (leg.id === 1) {
          const orbK = wpick(LR, [['Azure Earth', 4], ['Ringed Saturn', 3], ['Crimson Mars', 3]]);
          const hullK = wpick(LR, [['Titanium White', 4], ['Stealth Gunmetal', 3], ['Solar Gold', 3]]);
          const modK = wpick(LR, [['Cryo Pod', 4], ['Holo Deck', 3], ['Airlock Bay', 3]]);
          T(g, 'Orbit', orbK); T(g, 'Hull', hullK); T(g, 'Module', modK);
          const HP = {
            'Titanium White': {
              hull: ramp('#182234 #2e3e58 #546a8a #94aecb #dce8f6'),
              deck: ramp('#101828 #1c283e #2c3e5a #465e82'),
              glow: hx('#3ceeff'), acc: hx('#ffae38'),
              bunA: ramp('#243046 #465a7a #849ec0 #cadcf0 #f4f9ff'),
              bunB: ramp('#4a3420 #8a5e28 #d0983c #f4cf6e #fff4b8'),
              ink: hx('#090e1c'),
            },
            'Stealth Gunmetal': {
              hull: ramp('#0d1220 #1a2438 #30405e #546a8e #90a8cc'),
              deck: ramp('#0a0f1c #141e32 #202e4a #34486e'),
              glow: hx('#ff9a2e'), acc: hx('#3ef0ff'),
              bunA: ramp('#1a263e #344c72 #6488b8 #a8ccf0 #e4f4ff'),
              bunB: ramp('#4c2618 #8e4422 #d87434 #f8b468 #ffe6b4'),
              ink: hx('#070b16'),
            },
            'Solar Gold': {
              hull: ramp('#12182c #243050 #425680 #b88828 #f6d468'),
              deck: ramp('#0e1426 #1a243e #28385c #3e5482'),
              glow: hx('#44f2ff'), acc: hx('#ffd450'),
              bunA: ramp('#5e4416 #9a7022 #d8a63c #f8da7c #fff6c8'),
              bunB: ramp('#2a3652 #4c6288 #86a2c8 #c8ddf4 #f2f8ff'),
              ink: hx('#080c1a'),
            },
          }[hullK];
          const ink = HP.ink, deckY = 28;
          // deep space backdrop inside orbital viewport
          K.bands(G, 0, deckY, ramp('#040714 #070d22 #0b1432'));
          // curved planet & glowing atmosphere outside pressurized viewport
          if (orbK === 'Azure Earth') {
            const pcx = 37, pcy = 42, pr = 27;
            K.glow(G, pcx - 8, pcy - 20, 18, hx('#3ee6ff'), 4, 0.34);
            for (let y = 2; y < deckY; y++) for (let x = 2; x < n - 2; x++) {
              const dist = Math.hypot(x - pcx, y - pcy);
              if (dist > pr + 2.2) continue;
              if (dist > pr) { bg[y * n + x] = mix(bg[y * n + x], hx('#68f4ff'), 0.72); continue; }
              const swirl = Math.sin(x * 0.24 + y * 0.16 + lseed) + Math.cos(x * 0.11 - y * 0.22);
              const land = Math.sin(x * 0.16 - y * 0.08 + lseed * 0.5) > 0.45 && dist < pr - 2;
              bg[y * n + x] = swirl > 0.75 ? hx('#e8f6ff') : dist > pr - 2.4 ? hx('#38b8ee') : land ? hx('#267a72') : dist > pr - 9 ? hx('#1c64b0') : hx('#123678');
            }
          } else if (orbK === 'Ringed Saturn') {
            const pcx = 34, pcy = 15, pr = 7.8;
            K.glow(G, pcx, pcy, 15, hx('#ffcb68'), 4, 0.28);
            // back half of rings
            for (let a = 0; a < 48; a++) {
              const ang = Math.PI + (a / 48) * Math.PI;
              for (const rr of [11, 13.5, 15.5]) {
                const rx = Math.cos(ang) * rr, ry = Math.sin(ang) * (rr * 0.28);
                const gx = Math.round(pcx + rx * 0.92 - ry * 0.38), gy = Math.round(pcy + rx * 0.38 + ry * 0.92);
                if (gx > 2 && gx < n - 2 && gy > 2 && gy < deckY) bg[gy * n + gx] = rr === 13.5 ? hx('#ffe8a4') : hx('#c89248');
              }
            }
            K.ell(G, pcx, pcy, pr, pr, (x, y, nx, ny) => {
              const band = Math.sin(ny * 7 + nx * 1.5);
              return nx < -0.45 && ny < 0 ? hx('#fff0bc') : nx > 0.55 ? hx('#4c3024') : band > 0.3 ? hx('#eab864') : band > -0.3 ? hx('#c2843c') : hx('#8c562c');
            });
            // front half of rings
            for (let a = 0; a < 48; a++) {
              const ang = (a / 48) * Math.PI;
              for (const rr of [11, 13.5, 15.5]) {
                const rx = Math.cos(ang) * rr, ry = Math.sin(ang) * (rr * 0.28);
                const gx = Math.round(pcx + rx * 0.92 - ry * 0.38), gy = Math.round(pcy + rx * 0.38 + ry * 0.92);
                if (gx > 2 && gx < n - 2 && gy > 2 && gy < deckY) bg[gy * n + gx] = rr === 13.5 ? hx('#fff4c8') : hx('#dca454');
              }
            }
          } else {
            // Crimson Mars limb + orbiting moon
            const pcx = 39, pcy = 39, pr = 24;
            K.glow(G, pcx - 7, pcy - 18, 16, hx('#ff8448'), 4, 0.32);
            for (let y = 2; y < deckY; y++) for (let x = 2; x < n - 2; x++) {
              const dist = Math.hypot(x - pcx, y - pcy);
              if (dist > pr + 2) continue;
              if (dist > pr) { bg[y * n + x] = mix(bg[y * n + x], hx('#ffaa68'), 0.68); continue; }
              const dust = Math.sin(x * 0.25 + y * 0.2 + lseed);
              bg[y * n + x] = (y < 18 && x > 32 && x < 44) ? hx('#f2e6e0') : dist > pr - 2.3 ? hx('#ee7442') : dust > 0.35 ? hx('#c6482c') : hx('#822820');
            }
            K.ell(G, 30, 8, 2.3, 2.3, (x, y, nx) => (nx < 0 ? hx('#dce4f0') : hx('#52627c')));
          }
          // subtle pressurized viewport diagonal glass sheen
          for (let y = 3; y < deckY; y++) for (let x = 3; x < n - 3; x++) {
            const u = x + y * 0.9;
            if ((u > 32 && u < 35) || (u > 56 && u < 58)) bg[y * n + x] = mix(bg[y * n + x], hx('#d8f2ff'), 0.14);
          }
          // heavy titanium viewport bulkhead frame + corner gussets + rivets
          for (let y = 0; y < deckY + 2; y++) for (let x = 0; x < n; x++) {
            const corner = (x + y < 8) || ((n - 1 - x) + y < 8);
            const rim = x < 2 || x >= n - 2 || y < 2 || y === deckY || y === deckY + 1 || corner;
            if (!rim) continue;
            const hi = x === 2 || y === 2 || y === deckY || (x + y === 8) || ((n - 1 - x) + y === 8);
            bg[y * n + x] = hi ? HP.hull[3] : (x === 0 || x === n - 1 || y === 0) ? HP.hull[0] : HP.hull[2];
          }
          // viewport structural mullion bar
          for (let y = 2; y < deckY; y++) { put(G, 23, y, HP.hull[1]); put(G, 24, y, HP.hull[3]); }
          for (const [rx, ry] of [[3, 3], [n - 4, 3], [23, 5], [23, 15], [23, 25], [6, deckY], [43, deckY]]) put(G, rx, ry, HP.hull[4]);
          // pressurized metallic station deck floor with perspective deck seams & glowing strip lights
          K.bands(G, deckY + 2, n, HP.deck);
          for (let y = deckY + 2; y < n; y++) {
            const v = (y - deckY) / (n - deckY);
            for (let x = 0; x < n; x++) {
              const p = (x - 25) / (0.45 + v * 1.15);
              if (Math.abs(p - Math.round(p / 9) * 9) < 0.36) bg[y * n + x] = HP.hull[0];
            }
          }
          for (let x = 3; x < n - 3; x++) {
            if (x % 6 < 4) bg[(deckY + 3) * n + x] = HP.glow;
            bg[(deckY + 4) * n + x] = mix(bg[(deckY + 4) * n + x], HP.glow, 0.28);
          }
          // futuristic rabbit habitat module on left (Cryo Pod / Holo Deck / Airlock Bay)
          if (modK === 'Cryo Pod') {
            rect(G, 3, 12, 17, 19, HP.hull[1]);
            rect(G, 4, 13, 15, 17, HP.hull[0]);
            // glowing pressurized glass bio-cylinder
            for (let y = 15; y < 29; y++) for (let x = 6; x < 17; x++) {
              bg[y * n + x] = x === 7 ? hx('#e6fcff') : x < 10 ? HP.glow : mix(HP.hull[0], HP.glow, 0.42);
            }
            rect(G, 3, 11, 17, 3, HP.hull[3]); rect(G, 4, 11, 15, 1, HP.hull[4]);
            rect(G, 3, 29, 17, 3, HP.hull[2]); rect(G, 5, 30, 4, 1, HP.acc); rect(G, 11, 30, 4, 1, HP.glow);
          } else if (modK === 'Holo Deck') {
            // metallic emitter base projecting luminous cyan/gold wireframe bio-hutch
            rect(G, 3, 28, 17, 4, HP.hull[2]); rect(G, 4, 28, 15, 1, HP.hull[4]);
            rect(G, 6, 29, 11, 1, HP.glow);
            for (let y = 13; y < 28; y++) for (let x = 4; x < 19; x++) {
              const edge = x === 4 || x === 18 || y === 13 || x === 11;
              if (edge) bg[y * n + x] = HP.glow;
              else if ((y & 1) === 0) bg[y * n + x] = mix(bg[y * n + x], HP.glow, 0.24);
            }
            for (let dx = -7; dx <= 7; dx++) put(G, 11 + dx, 12 - (Math.abs(dx) < 4 ? 1 : 0), HP.acc);
          } else {
            // heavy beveled Airlock Bay hatch with glowing porthole
            rect(G, 3, 12, 17, 20, HP.hull[2]);
            rect(G, 4, 13, 15, 18, HP.hull[1]);
            for (let x = 3; x < 20; x++) { put(G, x, 12, HP.hull[4]); put(G, x, 31, HP.hull[0]); }
            K.ell(G, 11.5, 20, 4.8, 4.8, HP.hull[3]);
            K.ell(G, 11.5, 20, 3.3, 3.3, mix(HP.hull[0], HP.glow, 0.72));
            put(G, 10, 18, hx('#ffffff'));
            rect(G, 5, 27, 4, 2, HP.acc); rect(G, 14, 27, 4, 2, HP.glow);
          }
          const stars = [];
          for (let k = 0; k < 22; k++) stars.push({ x: LR.int(3, n - 4), y: LR.int(3, deckY - 3), ph: LR.range(0, TAU) });
          const FA = { fur: HP.bunA, pale: [HP.bunA[3], HP.bunA[4]], ear: HP.glow };
          const FB = { fur: HP.bunB, pale: [HP.bunB[3], HP.bunB[4]], ear: HP.acc };
          const pulses = [], sparks = []; let binkAt = -10;
          return (t) => {
            d.set(bg);
            // twinkling deep-space stars inside viewport (only over dark space pixels)
            for (const s of stars) {
              if (s.x < 21 && s.y > 10) continue;
              const tw = Math.sin(t * 2.8 + s.ph);
              if (tw > 0.1) glowPx(g, s.x, s.y, tw > 0.7 ? hx('#ffffff') : HP.glow, 0.75);
            }
            // slow orbital satellite glint crossing viewport
            const satX = Math.round(25 + fr(t * 0.08 + lseed * 0.1) * 21);
            glowPx(g, satX, 5, hx('#ffffff'), 0.9); glowPx(g, satX - 1, 5, HP.glow, 0.45);
            // blinking console telemetry LEDs
            put(g, 17, 14, (Math.floor(t * 3) & 1) ? HP.acc : HP.glow);
            put(g, 17, 16, (Math.floor(t * 4 + 1) & 1) ? HP.glow : HP.hull[0]);
            for (const tp of g.input.taps()) {
              const tx = tp.x * n, ty = tp.y * n;
              pulses.push({ x: tx, y: ty, t0: t });
              if (pulses.length > 4) pulses.shift();
              binkAt = t;
              for (let k = 0; k < 8; k++) sparks.push({ x: tx, y: ty, vx: Math.cos(k * 0.8) * 12, vy: Math.sin(k * 0.8) * 9 - 2, t0: t });
            }
            const drag = g.input.down && g.input.inside, dmx = g.input.x * n, dmy = g.input.y * n;
            const bs = t - binkAt, bink = bs >= 0 && bs < 1.5;
            // anti-grav pulse rings
            for (const p of pulses) {
              const age = t - p.t0; if (age < 0 || age > 1.5) continue;
              const r = age * 20;
              for (let a = 0; a < 20; a++) glowPx(g, Math.round(p.x + Math.cos(a * TAU / 20) * r), Math.round(p.y + Math.sin(a * TAU / 20) * r * 0.65), HP.glow, 0.8 * (1 - age / 1.5));
            }
            // Astro-Rabbit A floating gently beside habitat module
            const floatA = Math.round(Math.sin(t * 2.1) * 1.4);
            const oA = { pose: 'sit', hd: Math.sin(t * 1.9) > 0.4 ? 1 : 0, nose: Math.floor(t * 6) & 1 ? -1 : 0 };
            bunny(LA, oA, FA, -1);
            K.ell(g, 11, 41, 7, 1.5, (x, y, nx, ny) => mix(d[y * n + x], HP.glow, 0.48 * (1 - Math.min(1, nx * nx + ny * ny))));
            paste(g, LA, 1, 40 - 26 + floatA, false, ink);
            // Astro-Rabbit B bounding in low-gravity station bay
            const hopU = fr(t * 0.42), up = bink ? Math.sin(bs / 1.5 * Math.PI) * 12 : Math.sin(hopU * Math.PI) * 6;
            const bx = drag ? Math.round(cl(dmx, 23, 43)) : Math.round(35 + Math.sin(t * 0.75) * 6);
            const flipB = drag ? dmx < 34 : Math.cos(t * 0.75) < 0;
            const oB = { pose: up > 1.8 ? 'hop' : 'sit', kick: bink && bs > 0.3 && bs < 1.05 ? 1 : 0, nose: -1 };
            K.ell(g, bx, 46, Math.max(3, 8 - up * 0.3), 1.6, (x, y, nx, ny) => mix(d[y * n + x], HP.acc, 0.45 * (1 - Math.min(1, nx * nx + ny * ny))));
            bunny(LB, oB, FB, flipB ? -1 : 1);
            paste(g, LB, bx - 13, 45 - 26 - Math.round(up), flipB, ink);
            // telemetry sparks
            for (const sp of sparks) {
              const age = t - sp.t0; if (age < 0 || age > 1.1) continue;
              glowPx(g, Math.round(sp.x + sp.vx * age), Math.round(sp.y + sp.vy * age), HP.glow, 1 - age / 1.1);
            }
            if (drag) {
              const mx = Math.round(dmx), my = Math.round(dmy);
              // tractor beam line to Rabbit B + holo carrot beacon
              for (let k = 1; k <= 7; k++) {
                const u = k / 8;
                glowPx(g, Math.round(bx + (mx - bx) * u), Math.round(38 - up + (my - (38 - up)) * u), HP.glow, 0.65);
              }
              K.ell(g, mx, my, 2.5, 2.5, HP.acc); put(g, mx, my, hx('#ffffff'));
              glowPx(g, mx - 3, my, HP.glow, 0.8); glowPx(g, mx + 3, my, HP.glow, 0.8);
            }
          };
        }

        // ------------------------------------------ LEG 2: OPTIC BURROW (Tron-like · Optic Fiber Core)
        const fibK = wpick(LR, [['Cyan Pulse', 4], ['Solar Neon', 3], ['Ultraviolet', 3]]);
        const corK = wpick(LR, [['Prism Nexus', 4], ['Fiber Lattice', 3], ['Neural Loom', 3]]);
        const flwK = wpick(LR, [['Data Packets', 4], ['Node Sync', 3], ['Wave Cascade', 3]]);
        T(g, 'Fiber', fibK); T(g, 'Core', corK); T(g, 'Flow', flwK);
        const OP = {
          'Cyan Pulse': {
            bg: ramp('#050814 #080e24 #0d1636'),
            fib: ramp('#146a8c #32eeff #d4feff'),
            nod: ramp('#aa2072 #ff48bc #ffd0f0'),
            obs: ramp('#090f22 #121d3a #1d305c #345694 #78b4ec'),
            bunA: ramp('#080d1e #101b36 #1b2e56 #2d4c84 #5a8ed0'),
            bunB: ramp('#0e0a1e #1a1438 #2d205c #4e3892 #8c68d4'),
            ink: hx('#050714'),
          },
          'Solar Neon': {
            bg: ramp('#090616 #110c28 #1b133e'),
            fib: ramp('#b84c12 #ff8c24 #ffe89e'),
            nod: ramp('#1882a8 #42f2ff #dcfeff'),
            obs: ramp('#100c20 #1e1638 #302458 #503e86 #8a78c4'),
            bunA: ramp('#120c1c #201632 #362452 #5c3e7e #9e6eb8'),
            bunB: ramp('#0b1020 #14203c #223662 #3c5c94 #76a6de'),
            ink: hx('#070514'),
          },
          Ultraviolet: {
            bg: ramp('#070618 #0e0c2c #171444'),
            fib: ramp('#7828bc #c25cff #f2ceff'),
            nod: ramp('#1a8cae #48f6ff #e0ffff'),
            obs: ramp('#0c0b20 #16143a #24225e #3e3c92 #7c7cd0'),
            bunA: ramp('#0e0a24 #181440 #282268 #463ea0 #8278dc'),
            bunB: ramp('#0a1220 #12223c #1c3a62 #306296 #68a8dc'),
            ink: hx('#060516'),
          },
        }[fibK];
        const ink = OP.ink, deckY = 29;
        K.bands(G, 0, deckY, OP.bg);
        K.bands(G, deckY, n, [OP.bg[0], OP.bg[1]]);
        // precompute optic-fiber strand paths & luminous junction nodes
        const strands = [], nodes = [];
        const addLine = (x0, y0, x1, y1, sag) => {
          const pts = [], steps = Math.max(8, Math.round(Math.hypot(x1 - x0, y1 - y0) * 1.4));
          for (let i = 0; i <= steps; i++) {
            const u = i / steps;
            const px = Math.round(x0 + (x1 - x0) * u);
            const py = Math.round(y0 + (y1 - y0) * u + Math.sin(u * Math.PI) * sag);
            if (px >= 0 && px < n && py >= 0 && py < n) {
              pts.push([px, py]);
              bg[py * n + px] = mix(bg[py * n + px], OP.fib[0], 0.75);
            }
          }
          strands.push(pts);
        };
        if (corK === 'Prism Nexus') {
          // faceted dark obsidian prism burrow on left radiating optic cables
          for (let y = 11; y < 30; y++) for (let x = 3; x < 20; x++) {
            const dx = Math.abs(x - 11), top = 11 + Math.floor(dx * 0.5);
            if (y < top) continue;
            const edge = y === top || x === 3 || x === 19 || x === 11 || y === 29;
            bg[y * n + x] = edge ? OP.fib[1] : x < 11 ? OP.obs[1] : OP.obs[0];
          }
          addLine(11, 11, 48, 4, 4); addLine(19, 15, 49, 13, 3); addLine(19, 21, 49, 24, -2);
          addLine(19, 27, 48, 36, 3); addLine(11, 29, 32, 48, 4); addLine(3, 18, 0, 6, -2);
          nodes.push({ x: 11, y: 11, ph: 0 }, { x: 19, y: 15, ph: 1.2 }, { x: 19, y: 27, ph: 2.4 }, { x: 34, y: 8, ph: 3.6 }, { x: 42, y: 21, ph: 4.8 }, { x: 26, y: 38, ph: 5.5 });
        } else if (corK === 'Fiber Lattice') {
          // geometric obsidian burrow + crisp vertical/horizontal optic routing matrix
          for (let x = 26; x < n; x += 7) addLine(x, 1, x, deckY, 0);
          for (let y = 5; y < deckY; y += 7) addLine(20, y, n - 1, y, 0);
          rect(G, 3, 12, 17, 18, OP.obs[0]);
          for (let y = 12; y < 30; y++) { put(G, 3, y, OP.fib[1]); put(G, 19, y, OP.fib[1]); put(G, 11, y, OP.fib[0]); }
          for (let x = 3; x < 20; x++) { put(G, x, 12, OP.fib[2]); put(G, x, 21, OP.fib[0]); put(G, x, 29, OP.fib[1]); }
          addLine(19, 29, 48, 33, 0); addLine(11, 29, 38, 47, 0); addLine(4, 29, 18, 48, 0);
          nodes.push({ x: 3, y: 12, ph: 0 }, { x: 19, y: 12, ph: 1.1 }, { x: 26, y: 5, ph: 2.2 }, { x: 33, y: 12, ph: 3.3 }, { x: 40, y: 19, ph: 4.4 }, { x: 19, y: 29, ph: 5.1 });
        } else {
          // Neural Loom: sweeping catenary fiber-optic bundles draping into arched obsidian dome
          for (let y = 12; y < 30; y++) for (let x = 3; x < 20; x++) {
            const u = (x - 11) / 8.5, v = (30 - y) / 18;
            if (u * u + v * v > 1) continue;
            const rim = u * u + v * v > 0.78;
            bg[y * n + x] = rim ? OP.fib[1] : OP.obs[0];
          }
          addLine(1, 2, 11, 13, 5); addLine(48, 2, 15, 14, 7); addLine(49, 8, 18, 20, 6);
          addLine(49, 18, 19, 26, 4); addLine(19, 28, 48, 42, -3); addLine(9, 30, 29, 48, 3);
          nodes.push({ x: 11, y: 13, ph: 0.4 }, { x: 18, y: 20, ph: 1.6 }, { x: 33, y: 11, ph: 2.8 }, { x: 41, y: 18, ph: 4.0 }, { x: 32, y: 34, ph: 5.2 }, { x: 19, y: 28, ph: 0.9 });
        }
        // subtle floor optic data buses
        for (let y = deckY; y < n; y += 6) for (let x = 0; x < n; x++) bg[y * n + x] = mix(bg[y * n + x], OP.fib[0], 0.35);
        // helper to paste obsidian rabbit with glowing fiber-optic contour & internal stitched circuit vein
        function opticPaste(F, x0, y0, flip, rimC, nodC) {
          paste(g, F, x0, y0, flip, ink);
          const m = F.n, s = F.d;
          for (let y = 1; y < m - 1; y++) for (let x = 1; x < m - 1; x++) {
            if (!s[y * m + x]) continue;
            const gx = x0 + (flip ? m - 1 - x : x), gy = y0 + y;
            if (gx < 0 || gx >= n || gy < 0 || gy >= n) continue;
            if (!s[(y - 1) * m + x]) d[gy * n + gx] = rimC;
            else if (y === 21 && (x === 9 || x === 10 || x === 11)) d[gy * n + gx] = x === 10 ? nodC : rimC;
          }
        }
        const FA = { fur: OP.bunA, pale: [OP.bunA[3], OP.fib[2]], ear: OP.fib[1] };
        const FB = { fur: OP.bunB, pale: [OP.bunB[3], OP.nod[2]], ear: OP.nod[1] };
        const surges = []; let binkAt = -10;
        return (t) => {
          d.set(bg);
          for (const tp of g.input.taps()) {
            surges.push({ x: tp.x * n, y: tp.y * n, t0: t });
            if (surges.length > 4) surges.shift();
            binkAt = t;
          }
          const drag = g.input.down && g.input.inside, dmx = g.input.x * n, dmy = g.input.y * n;
          // live fiber-optic light propagation along every strand
          for (let si = 0; si < strands.length; si++) {
            const pts = strands[si], len = pts.length;
            if (flwK === 'Data Packets') {
              for (let pk = 0; pk < 2; pk++) {
                const idx = Math.floor(fr(t * 0.55 + si * 0.19 + pk * 0.5) * len);
                for (let j = 0; j < 4; j++) {
                  const pt = pts[(idx - j + len) % len];
                  glowPx(g, pt[0], pt[1], j === 0 ? hx('#ffffff') : j === 1 ? OP.fib[2] : OP.fib[1], 1 - j * 0.22);
                }
              }
            } else if (flwK === 'Wave Cascade') {
              const wv = fr(t * 0.35 + si * 0.12);
              const center = Math.floor(wv * len);
              for (let j = -4; j <= 4; j++) {
                const ii = center + j;
                if (ii >= 0 && ii < len) glowPx(g, pts[ii][0], pts[ii][1], Math.abs(j) < 2 ? OP.fib[2] : OP.fib[1], 0.9 - Math.abs(j) * 0.18);
              }
            } else {
              // Node Sync: crisp lit strands pulsing gently in unison
              const p = 0.45 + 0.55 * Math.sin(t * 3.4 + si * 0.7);
              for (let i = 0; i < len; i += 2) glowPx(g, pts[i][0], pts[i][1], OP.fib[2], p * 0.65);
            }
          }
          // pulsing luminous light nodes with 1px cross glints
          for (const nd of nodes) {
            const p = 0.45 + 0.55 * Math.sin(t * 4.2 + nd.ph);
            put(g, nd.x, nd.y, p > 0.75 ? hx('#ffffff') : OP.nod[2]);
            if (p > 0.55) {
              glowPx(g, nd.x - 1, nd.y, OP.nod[1], p * 0.85); glowPx(g, nd.x + 1, nd.y, OP.nod[1], p * 0.85);
              glowPx(g, nd.x, nd.y - 1, OP.nod[1], p * 0.85); glowPx(g, nd.x, nd.y + 1, OP.nod[1], p * 0.85);
            }
          }
          // tap surge rings
          for (const sg of surges) {
            const age = t - sg.t0; if (age < 0 || age > 1.3) continue;
            const r = age * 24;
            for (let a = 0; a < 20; a++) glowPx(g, Math.round(sg.x + Math.cos(a * TAU / 20) * r), Math.round(sg.y + Math.sin(a * TAU / 20) * r), (a & 1) ? OP.fib[2] : OP.nod[2], 0.88 * (1 - age / 1.3));
          }
          const bs = t - binkAt, bink = bs >= 0 && bs < 1.35;
          // Obsidian Optic Rabbit A
          const oA = { pose: 'sit', hd: Math.sin(t * 2.1) > 0.4 ? 1 : 0, nose: Math.floor(t * 6) & 1 ? -1 : 0 };
          bunny(LA, oA, FA, -1);
          K.ell(g, 11, 41, 8, 1.6, (x, y, nx, ny) => mix(d[y * n + x], OP.fib[1], 0.42 * (1 - Math.min(1, nx * nx + ny * ny))));
          opticPaste(LA, 1, 40 - 26, false, OP.fib[2], OP.nod[2]);
          // glowing optic eye override for Rabbit A
          put(g, 20, 30 + (oA.hd || 0), OP.nod[2]); put(g, 21, 30 + (oA.hd || 0), hx('#ffffff'));
          // Obsidian Optic Rabbit B
          const bx = drag ? Math.round(cl(dmx, 25, 43)) : Math.round(36 + Math.sin(t * 0.9) * 4);
          const hop = bink ? Math.sin(bs / 1.35 * Math.PI) * 11 : Math.abs(Math.sin(t * 1.8)) * 4.5;
          const flipB = drag ? dmx < 35 : Math.cos(t * 0.9) < 0;
          const oB = { pose: hop > 2 ? 'hop' : 'sit', kick: bink && bs > 0.3 && bs < 0.95 ? 1 : 0, nose: -1 };
          K.ell(g, bx, 45, Math.max(3, 8 - hop * 0.3), 1.6, (x, y, nx, ny) => mix(d[y * n + x], OP.nod[1], 0.45 * (1 - Math.min(1, nx * nx + ny * ny))));
          // fiber spark trail during hops
          if (hop > 1.8) for (let j = 1; j <= 4; j++) glowPx(g, bx + (flipB ? j * 2 : -j * 2), 40 - Math.round(hop) + j, j & 1 ? OP.fib[2] : OP.nod[2], 0.9 - j * 0.18);
          bunny(LB, oB, FB, flipB ? -1 : 1);
          opticPaste(LB, bx - 13, 44 - 26 - Math.round(hop), flipB, OP.nod[2], OP.fib[2]);
          if (drag) {
            const mx = Math.round(dmx), my = Math.round(dmy);
            for (let k = 1; k <= 8; k++) {
              const u = k / 9;
              glowPx(g, Math.round(13 + (mx - 13) * u), Math.round(35 + (my - 35) * u), OP.fib[2], 0.72);
              glowPx(g, Math.round(bx + (mx - bx) * u), Math.round(38 - hop + (my - (38 - hop)) * u), OP.nod[2], 0.72);
            }
            K.ell(g, mx, my, 2.2, 2.2, OP.fib[2]); put(g, mx, my, hx('#ffffff'));
          }
        };
      }

      // ============================================================ RABBIT HUTCH STANDARD
      const seed = R.int(1, 9999);
      const paintK = hpick(R, g, 'Sage', [['Sage', 28], ['Red', 22], ['Natural', 20], ['Blue', 18], ['Cottage', 12]]);
      const coatA = hpick(R, g, 'Agouti', [['Agouti', 28], ['White', 20], ['Grey', 16], ['Ginger', 16], ['Dutch', 10], ['Harlequin', 5], ['Himalayan', 5]]);
      let coatB = hpick(R, g, 'White', [['White', 28], ['Dutch', 18], ['Ginger', 18], ['Grey', 14], ['Agouti', 10], ['Harlequin', 6], ['Himalayan', 6]]);
      if (coatB === coatA) coatB = coatA === 'White' ? 'Agouti' : 'White';
      const dayK = hpick(R, g, 'Noon', [['Noon', 30], ['Morning', 18], ['Golden', 18], ['Twilight', 12], ['Autumn', 12], ['Snowfall', 10]]);
      const backK = hpick(R, g, 'Hedge', [['Hedge', 32], ['Fence', 26], ['Wall', 20], ['Orchard', 22]]);
      const lopA = g.home ? false : R.bool(0.3), lopB = g.home ? false : R.bool(0.4);
      const hasKit = g.home ? false : R.bool(0.12);
      const rf = rareOf(g, 'Rabbit Hutch', 'Golden Carrot', 'Bluebird Visitor');
      T(g, 'Rare Find', rf.label);
      T(g, 'Rabbits', hasKit ? coatA + ' Trio' : coatA + ' & ' + coatB);
      T(g, 'Hutch', paintK);
      T(g, 'Season', dayK);
      T(g, 'Ears', lopA || lopB ? (lopA && lopB ? 'Lop' : 'One lop') : 'Upright');
      T(g, 'Garden', backK);

      const C = DAYS[dayK], tint = c => mix(c, C.tint[0], C.tint[1]), ink = mix(hx('#140e12'), C.shade, 0.25);
      const mirror = g.home ? false : R.bool(), ls = -(mirror ? -C.ls : C.ls);
      const hy = g.home ? 19 : R.int(17, 21);
      const bg = new Uint32Array(n * n), G = { n, d: bg };
      K.bands(G, 0, hy + 1, C.sky);
      if (C.night) {
        const mx = ls < 0 ? 42 : 8;
        K.ell(G, mx, 5, 2.8, 2.8, hx('#fff4cc'));
        for (let k = 0; k < 10; k++) put(G, R.int(2, n - 3), R.int(1, hy - 5), hx('#dce6ff'));
      } else {
        K.glow(G, ls < 0 ? -2 : n + 2, -2, 24, C.sun, 4, 0.35);
      }
      gardenBack((x, y, c) => { if (x >= 0 && x < n && y >= 0 && y < n) bg[y * n + x] = c; }, n, backK, hy, ls, seed, tint, R);
      const turf = new Uint32Array(n * n); gardenLawn(turf, n, n, hy, C, seed);
      for (let i = (hy + 1) * n; i < n * n; i++) bg[i] = turf[i];
      // scattered autumn leaves on ground
      if (C.autumn) {
        const lfC = ramp('#a83222 #d86424 #eeaa34').map(tint);
        for (let k = 0; k < 18; k++) put(G, R.int(1, n - 2), R.int(hy + 2, n - 2), lfC[k % 3]);
      }
      const PT = PAINTS[paintK].map(tint), WD = ramp('#4a3424 #6e5034 #94704a #b89464 #d6b886').map(tint), trim = tint(hx('#e6dcc4'));
      const hx1 = g.home ? 22 : R.int(20, 24), runTop = hy - 3 + (g.home ? 0 : R.int(-1, 1)), runBot = hy + 12, wire = tint(hx('#c8ccd0'));
      for (let y = runTop; y <= runBot; y++) for (let x = hx1; x < n; x++) {
        const i = y * n + x, post = (x - hx1) % 13 < 2, rail = y - runTop < 2 || runBot - y < 2;
        if (post || rail) bg[i] = (rail && y - runTop === 0) || (post && (x - hx1) % 13 === (ls > 0 ? 1 : 0)) ? WD[3] : WD[2];
        else if ((x + y) % 4 === 0 || (x - y + 400) % 4 === 0) bg[i] = mix(bg[i], wire, 0.25);
      }
      for (let x = hx1; x < n; x++) { put(G, x, runTop + 2, WD[0]); put(G, x, runBot + 1, mix(bg[(runBot + 1) * n + x], C.shade, 0.5)); }
      const x0 = 1, x1 = hx1 + 1, top = runTop - 9, bot = runBot - 4, div = x0 + 8;
      for (const lx of [x0 + 1, x1 - 4]) { rect(G, lx, bot, 3, runBot + 2 - bot, PT[1]); rect(G, lx + (ls > 0 ? 2 : 0), bot, 1, runBot + 2 - bot, PT[2]); }
      for (let x = x0 - 1; x <= x1 + 1; x++) put(G, x, runBot + 2, mix(bg[(runBot + 2) * n + x] || C.lawn[1], C.shade, 0.5));
      for (let y = top; y < bot; y++) for (let x = x0; x < x1; x++) {
        let c = PT[2];
        if (x === x0 || x === x1 - 1 || y === top || y === bot - 1 || x === div || x === div - 1) c = (x === x1 - 1 && ls > 0) || (x === x0 && ls < 0) ? PT[4] : PT[3];
        else if (x < div - 1) c = (x - x0) % 3 === 0 ? PT[1] : PT[2];
        else {
          const hay = y > bot - 5 + Math.round(Math.sin(x * 1.3) * 0.8);
          c = hay ? (K.hash(x, y, seed) < 0.4 ? tint(hx('#d8b860')) : tint(hx('#a88838'))) : y < top + 3 ? WD[0] : mix(WD[0], WD[1], 0.5);
          if ((x - div) % 3 === 0 || (y - top) % 3 === 0) c = mix(c, wire, 0.32);
        }
        bg[y * n + x] = c;
      }
      rect(G, div - 4, top + 7, 2, 2, trim); put(G, div - 4, top + 8, PT[1]);
      rect(G, x0 + 2, top + 2, 3, 2, PT[0]);
      // pitched roof for Cottage, classic felt roof otherwise, plus snow cap in Snowfall
      if (paintK === 'Cottage') {
        const rf = ramp('#5e2624 #8c3a32 #ba5644').map(tint);
        for (let dy = 0; dy < 5; dy++) for (let x = x0 - 1 + dy; x <= x1 - dy; x++) put(G, x, top - 1 - dy, rf[dy === 4 ? 2 : (x + dy) & 1 ? 1 : 0]);
        // flowerbox under mesh
        rect(G, div + 2, bot - 2, 7, 2, WD[1]);
        put(G, div + 3, bot - 3, tint(hx('#e86888'))); put(G, div + 5, bot - 3, tint(hx('#f4c844'))); put(G, div + 7, bot - 3, tint(hx('#e86888')));
      } else {
        for (let x = x0 - 1; x <= x1; x++) {
          put(G, x, top - 3, C.snow ? hx('#f2f6fc') : mix(hx('#3c3c4c'), C.sun, 0.25));
          put(G, x, top - 2, C.snow ? hx('#d4e4f4') : hx('#3a3a4a'));
          put(G, x, top - 1, hx('#2c2c3a'));
        }
      }
      if (C.snow && paintK === 'Cottage') for (let x = x0; x <= x1 - 1; x++) put(G, x, top - 2, hx('#eef4fc'));
      for (let x = x0; x < x1; x++) put(G, x, top, PT[0]);
      // warm glowing lantern hung beside hutch in Twilight
      if (C.night) {
        K.glow(G, x1 + 2, top + 6, 18, hx('#ffc466'), 4, 0.32);
        rect(G, x1 + 1, top + 4, 3, 4, hx('#ffe698')); put(G, x1 + 2, top + 3, WD[0]);
      }

      const DH = ramp('#b87a10 #e8a818 #fad040').map(tint), clockC = tint(hx('#ece8dc')), stalkC = C.lawn[1];
      const dands = [];
      if (!C.snow) for (let k = 0, m = g.home ? 8 : R.int(5, 10); k < m; k++) dands.push({ x: R.int(1, n - 4), y: R.int(runBot + 3, n - 3), clock: R.bool(0.3), ph: R.range(0, TAU) });
      dands.sort((a, b) => a.y - b.y);
      const HEAD = K.spr(['.a.', 'aba', '.c.', '.s.']), CLOCK = K.spr(['.www.', 'w...w', 'w...w', '.w.w.', '..s..', '..s..']);
      const A = { x: g.home ? 1 : R.int(0, 3), foot: g.home ? 39 : R.int(38, 40) }, Bf = g.home ? 47 : R.int(46, 48);
      const FA = BUNS[coatA], FB = BUNS[coatB];
      const FAt = { fur: FA.fur.map(tint), pale: FA.pale.map(tint), ear: tint(FA.ear), blaze: FA.blaze };
      const FBt = { fur: FB.fur.map(tint), pale: FB.pale.map(tint), ear: tint(FB.ear), blaze: FB.blaze };
      const carrot = ramp('#a8401a #e06a22 #f8964a').map(tint), carrotTop = ramp('#2a5a22 #4a8a2e').map(tint);
      const spots = g.home ? [37, 41, 38, 34] : [R.int(34, 38), R.int(38, 41), R.int(35, 40), R.int(30, 35)];
      const plan = []; let px = spots[spots.length - 1], tt = 0;
      for (let k = 0; k < spots.length; k++) {
        const to = spots[k], hops = Math.max(1, Math.round(Math.abs(to - px) / 4));
        plan.push({ kind: 'hop', from: px, to, t0: tt, dur: hops * 0.8, hops }); tt += hops * 0.8;
        const rest = k === 1 ? 'flop' : 'graze', dur = k === 1 ? 7 : R.range(3, 5);
        plan.push({ kind: rest, at: to, dir: Math.sign(to - px) || 1, t0: tt, dur }); tt += dur; px = to;
      }
      const PLAN = tt, offB = g.home ? 0.25 - 3 : R.range(0, PLAN);
      function whereB(tau) {
        const u = ((tau + offB) % PLAN + PLAN) % PLAN;
        let dir = 1;
        for (const s of plan) {
          if (s.kind === 'hop') dir = Math.sign(s.to - s.from) || dir;
          if (u >= s.t0 + s.dur) continue;
          const v = (u - s.t0) / s.dur;
          if (s.kind === 'hop') { const p = v * s.hops, j = Math.floor(p), f = fr(p), air = f < 0.6 ? f / 0.6 : 1; return { x: s.from + (s.to - s.from) * (j + ease(air)) / s.hops, up: f < 0.6 ? Math.sin(air * Math.PI) * 4 : 0, pose: f < 0.6 ? 'hop' : 'sit', dir }; }
          return { x: s.at, up: 0, pose: s.kind === 'flop' ? (v > 0.08 && v < 0.92 ? 'flop' : 'sit') : 'sit', graze: s.kind === 'graze', dir: s.dir };
        }
        return { x: plan[0].from, up: 0, pose: 'sit', dir: 1 };
      }
      const LA = canvas(28), LB = canvas(28), FLK = K.layer(n), binks = [], BINK = 1.3, tossed = [], fluffs = [];
      const seeds = []; for (const c of dands) if (c.clock) for (let k = 0; k < 3; k++) seeds.push({ x: c.x + 2, y: c.y, ph: R.range(0, 1), sp: R.range(0.05, 0.09) });
      const weatherP = [];
      if (C.snow || C.autumn || C.night) for (let k = 0; k < 12; k++) weatherP.push({ x: R.range(0, n), y: R.range(0, n), sp: R.range(4, 9), ph: R.range(0, TAU), k });
      const autC = ramp('#b83422 #e07228 #f4ba3c').map(tint);
      return (t) => {
        d.set(bg);
        for (const dz of dands) if (dz.y < A.foot) K.blit(g, dz.clock ? CLOCK : HEAD, dz.x, dz.y - (dz.clock ? 5 : 3), { a: DH[2], b: DH[1], c: DH[0], s: stalkC, w: clockC });
        for (const tp of g.input.taps()) {
          const tx = (mirror ? 1 - tp.x : tp.x) * n, ty = tp.y * n;
          if (!binks.length || t - binks[binks.length - 1] > BINK + 0.15) binks.push(t);
          if (ty > runBot) {
            tossed.push({ x: cl(Math.round(tx), 4, n - 6), y: cl(Math.round(ty), runBot + 4, n - 3), t0: t });
            if (tossed.length > 4) tossed.shift();
          }
          for (let k = 0; k < 5; k++) fluffs.push({ x: tx, y: ty, vx: (k - 2) * 5 + 3, vy: -6 - (k & 1) * 4, t0: t });
        }
        const drag = g.input.down && g.input.inside;
        const dmx = (mirror ? 1 - g.input.x : g.input.x) * n, dmy = g.input.y * n;

        const ca = fr((t + seed % 7) / 18), sitUp = drag || (ca > 0.45 && ca < 0.62), wash = !drag && ca > 0.62 && ca < 0.74;
        const oA = { pose: 'sit', lop: lopA, hd: sitUp ? -1 : wash ? 0 : 2, wash, nose: (Math.floor(t * (drag ? 12 : 7)) & 1) && !wash ? -1 : 0, earA: fr(t / 3.1) < 0.08 ? 1 : 0, earB: fr(t / 4.3 + 0.5) < 0.07 ? -1 : 0, blink: fr(t / 3.7) < 0.04 };
        const len = Math.round(8 - Math.min(ca, 0.45) / 0.45 * 2.5 - Math.max(0, ca - 0.74) / 0.26 * 2);
        const cx0 = A.x + 23, cy0 = A.foot - 2;
        shadow(g, A.x + 12, A.foot, 10, 1.8, C.shade, 0.4);
        bunny(LA, oA, FAt, ls);
        paste(g, LA, A.x, A.foot - 26, false, ink);
        if (!sitUp) {
          const chew = !wash && (Math.floor(t * 5) & 1);
          for (let k = 0; k < len; k++) { const x = cx0 + k + (chew && k === 0 ? 1 : 0); put(g, x, cy0, carrot[1]); put(g, x, cy0 - 1, carrot[2]); if (k > len - 3) put(g, x, cy0 + 1, carrot[0]); }
          for (let k = 0; k < 3; k++) { put(g, cx0 + len + k, cy0 - 1 - k, carrotTop[k & 1]); put(g, cx0 + len + k + 1, cy0 - k, carrotTop[1]); }
          for (let x = cx0 - 1; x <= cx0 + len + 3; x++) put(g, x, cy0 + 2, mix(g.d[(cy0 + 2) * n + x] || 0, C.shade, 0.4));
        }
        // rare tiny baby kit hopping in clear lawn foreground with crisp ink outline
        if (hasKit) {
          const kx = Math.round(28 + Math.sin(t * 1.1 + seed) * 4), ky = runBot + 7 - Math.round(Math.abs(Math.sin(t * 3.4)) * 2.5);
          shadow(g, kx, runBot + 8, 4, 1, C.shade, 0.38);
          K.ell(FLK, kx, ky - 2, 3.6, 2.8, (x, y, nx, ny) => (ny < -0.2 ? FAt.fur[4] : ny > 0.5 ? FAt.fur[2] : FAt.fur[3]));
          put(FLK, kx - 3, ky - 2, FAt.pale[1]);
          rect(FLK, kx + 1, ky - 6, 1, 3, FAt.fur[2]); rect(FLK, kx + 2, ky - 6, 1, 3, FAt.ear);
          put(FLK, kx + 2, ky - 3, ink);
          K.commit(g, FLK, ink);
        }
        let tau = t, bs = -1; for (const b of binks) { tau -= cl(t - b, 0, BINK); if (t >= b && t - b < BINK) bs = t - b; }
        const w = whereB(tau);
        let bx = Math.round(w.x), up = w.up, flip = w.dir < 0;
        const oB = { pose: w.pose, lop: lopB, hd: w.graze ? 2 : 0, nose: (Math.floor(t * 8) & 1) ? -1 : 0, earA: fr(t / 2.7) < 0.08 ? -1 : 0, earB: fr(t / 3.3 + 0.3) < 0.08 ? 1 : 0, blink: fr(t / 4.1) < 0.04 };
        if (drag && bs < 0) {
          const tx = cl(dmx, 20, n - 7);
          bx = Math.round(w.x + (tx - w.x) * 0.65);
          flip = tx < w.x;
          oB.pose = Math.abs(tx - w.x) > 3 ? 'hop' : 'sit';
          up = oB.pose === 'hop' ? Math.abs(Math.sin(t * 7)) * 4 : 0;
        }
        if (bs >= 0) { const v = bs / BINK; up = Math.sin(v * Math.PI) * 11; oB.pose = v < 0.1 || v > 0.9 ? 'sit' : 'hop'; oB.kick = v > 0.3 && v < 0.7 ? 1 : 0; if (v > 0.35 && v < 0.65) flip = !flip; }
        const sh = 1 - up / 14;
        shadow(g, bx, Bf, 8 * sh + 2, 1.6, C.shade, 0.45);
        for (const dz of dands) if (dz.y >= A.foot && dz.y < Bf) K.blit(g, dz.clock ? CLOCK : HEAD, dz.x, dz.y - (dz.clock ? 5 : 3), { a: DH[2], b: DH[1], c: DH[0], s: stalkC, w: clockC });
        bunny(LB, oB, FBt, flip ? -ls : ls);
        paste(g, LB, bx - 13, Bf - 26 - Math.round(up), flip, ink);
        for (const dz of dands) if (dz.y >= Bf) K.blit(g, dz.clock ? CLOCK : HEAD, dz.x, dz.y - (dz.clock ? 5 : 3), { a: DH[2], b: DH[1], c: DH[0], s: stalkC, w: clockC });
        // tossed interactive carrots
        for (const cr of tossed) {
          const age = t - cr.t0; if (age < 0 || age > 7) continue;
          const bnc = age < 0.4 ? Math.round(Math.sin(age / 0.4 * Math.PI) * 4) : 0;
          for (let k = 0; k < 5; k++) { put(g, cr.x + k, cr.y - bnc, carrot[1]); put(g, cr.x + k, cr.y - 1 - bnc, carrot[2]); }
          put(g, cr.x + 5, cr.y - 1 - bnc, carrotTop[1]); put(g, cr.x + 6, cr.y - 2 - bnc, carrotTop[0]);
        }
        for (const s of seeds) { const v = fr(t * s.sp + s.ph), x = Math.round(s.x + v * 40), y = Math.round(s.y - 6 - v * 22 + Math.sin(t * 2 + s.ph * 9) * 1.5); if (x < n && y > 0) { put(g, x, y, clockC); put(g, x, y + 1, mix(clockC, C.lawn[2], 0.5)); } }
        for (const fl of fluffs) {
          const age = t - fl.t0; if (age < 0 || age > 1.4) continue;
          glowPx(g, Math.round(fl.x + fl.vx * age), Math.round(fl.y + fl.vy * age), clockC, 0.85 * (1 - age / 1.4));
        }
        // seasonal particles (snow, autumn leaves, twilight fireflies)
        for (const p of weatherP) {
          if (C.snow) {
            const x = Math.round(((p.x + Math.sin(t * 1.4 + p.ph) * 2.5) % n + n) % n), y = Math.round(((p.y + t * p.sp) % n + n) % n);
            put(g, x, y, hx('#f4f8ff'));
          } else if (C.autumn) {
            const x = Math.round(((p.x + t * 3 + Math.sin(t * 2 + p.ph) * 3) % n + n) % n), y = Math.round(((p.y + t * (p.sp * 0.7)) % n + n) % n);
            put(g, x, y, autC[p.k % 3]);
          } else if (C.night) {
            const pulse = 0.5 + 0.5 * Math.sin(t * 3 + p.ph);
            if (pulse > 0.35) glowPx(g, Math.round(p.x + Math.sin(t + p.ph) * 3), Math.round(cl(p.y, hy + 2, n - 4)), hx('#ffe884'), pulse * 0.9);
          }
        }
        if (drag) {
          const mx = Math.round(dmx), my = Math.round(dmy);
          for (let k = 0; k < 5; k++) { put(g, mx - 2 + k, my, carrot[2]); put(g, mx - 2 + k, my + 1, carrot[1]); }
          put(g, mx + 3, my - 1, carrotTop[1]); put(g, mx + 4, my - 2, carrotTop[0]);
        }
        // Rare Find overlays on Rabbit Hutch
        if (rf.tier === 1) {
          // Rare · Golden Carrot resting prominently on the foreground lawn with sparkle aura
          const gx = 37, gy = Math.min(n - 3, Bf + 2);
          rect(g, gx - 4, gy - 2, 9, 4, ink);
          for (let k = 0; k < 6; k++) {
            put(g, gx - 3 + k, gy - 1, k < 2 ? hx('#fff4b4') : hx('#ffd244'));
            if (k < 4) put(g, gx - 3 + k, gy, hx('#d89c1e'));
          }
          put(g, gx + 3, gy - 2, hx('#4ea854')); put(g, gx + 4, gy - 2, hx('#76cc68')); put(g, gx + 4, gy - 1, hx('#3a8442'));
          if ((Math.floor(t * 5) % 4) === 0) { put(g, gx - 1, gy - 3, hx('#ffffff')); glowPx(g, gx, gy - 2, hx('#fff4b4'), 0.8); }
        } else if (rf.tier === 2) {
          // Secret · Bluebird Visitor perched cheerfully on the hutch roof singing notes
          const bbx = 12 + Math.round(Math.sin(t * 1.1) * 2), bby = 12 - (Math.sin(t * 5.2) > 0.7 ? 1 : 0);
          rect(g, bbx - 2, bby - 2, 6, 4, ink);
          rect(g, bbx - 1, bby - 1, 4, 2, hx('#347cd8')); put(g, bbx, bby - 1, hx('#78b8f8'));
          put(g, bbx + 1, bby, hx('#e67c44')); // russet breast
          put(g, bbx + 3, bby - 1, hx('#f4c444')); // beak
          put(g, bbx + 2, bby - 1, ink); // eye
          put(g, bbx - 3, bby, hx('#22549a')); // tail
          const na = fr(t * 0.65);
          const nx = Math.round(bbx + 4 + na * 5), ny = Math.round(bby - 3 - na * 6);
          put(g, nx, ny, hx('#fff298')); put(g, nx + 1, ny - 1, hx('#fff298')); put(g, nx + 1, ny - 2, hx('#fff298'));
        }
        if (mirror) for (let y = 0; y < n; y++) d.subarray(y * n, y * n + n).reverse();
      };
    },
  });

  // ---------------------------------------------------------------- Guinea Pigs
  const PIGFUR = {
    white: ramp('#bcb2b0 #e2dad2 #f6f0e6'), ginger: ramp('#8e4422 #c26a30 #e0924a'), black: ramp('#1c141a #2c2228 #443a40'),
    cream: ramp('#b28e66 #d4b488 #ecd4aa'), agouti: ramp('#4a3826 #6e563a #927a56'), lilac: ramp('#6a5e66 #8a7e86 #aca0a6'),
    gold: ramp('#9c6a1c #d4982e #f4c85a'),
  };
  const PIGCOATS = {
    Tricolour: ['white', 'ginger', 'black'], Ginger: ['ginger', 'white'], Cream: ['cream', 'white'], Agouti: ['agouti', 'cream'],
    Dutch: ['white', 'black'], Lilac: ['lilac', 'white'], Calico: ['gold', 'black', 'white'],
  };
  const PENS = {
    Sunbeam: { wall: ramp('#4a2e22 #6a442e #8a5e3c #a87a4e #c49866'), hay: ramp('#4e381c #705626 #947632 #b49444 #d2b45e'), sun: hx('#fff0bc'), beam: 0.48, shade: hx('#2a1c22'), tint: [hx('#ffe0a0'), 0.04] },
    Evening: { wall: ramp('#3e2422 #5c362c #7c4c36 #9a6644 #b8825a'), hay: ramp('#482e1a #6a4a24 #8c6630 #ae8440 #cca256'), sun: hx('#ffb868'), beam: 0.52, shade: hx('#261a2a'), tint: [hx('#ff9a50'), 0.1] },
    Shade: { wall: ramp('#3a2c2a #564036 #745840 #8e7050 #a88a64'), hay: ramp('#463a24 #66562e #86723a #a4904a #c0ac62'), sun: hx('#f0f0e0'), beam: 0, shade: hx('#1e1c2a'), tint: [hx('#c8d0e0'), 0.08] },
    'Night Lamp': { wall: ramp('#141626 #1e2238 #2a304c #384060 #4c5678'), hay: ramp('#1c1c28 #2c2c3a #403c48 #585058 #766868'), sun: hx('#ffd078'), beam: 0.62, shade: hx('#0d0e1c'), tint: [hx('#ffd088'), 0.08], lamp: true },
    'Garden Run': { wall: ramp('#4a2e22 #6e4a30 #94683e #b8885a #d4a876'), hay: ramp('#1a3c24 #285a2c #3c7834 #54963e #76b44e'), sun: hx('#fff4c8'), beam: 0.25, shade: hx('#142c2e'), tint: [hx('#fff0c0'), 0.04], outdoor: true },
  };
  function cavy(L, o, cols, k, ll) {
    L.d.fill(0);
    const by = 15, dip = o.dip || 0, up = o.up || 0;
    const cut1 = 6 + Math.floor(K.hash(k, 1, 3) * 4), cut2 = 11 + Math.floor(K.hash(k, 2, 3) * 3), wav = K.hash(k, 3, 3) * 6;
    const col = (x, y) => { const xx = x + Math.round(Math.sin(y * 0.9 + wav)); return xx < cut1 ? cols[1] : xx < cut2 ? cols[0] : cols[2] || cols[1]; };
    const shadeF = (x, y, nx, ny) => { const c = col(x, y); return ny < -0.45 && nx * ll > -0.5 ? c[2] : ny > 0.55 ? c[0] : c[1]; };
    if (o.kick) { rect(L, 3, by - 3, 2, 1, hx('#c89088')); rect(L, 12, by - 2, 2, 1, hx('#c89088')); }
    else { rect(L, 5, by - 1, 2, 1, hx('#a87470')); rect(L, 13, by - 1, 2, 1, hx('#a87470')); }
    K.ell(L, 8.5, by - 5.2, 7.6, 4.8, shadeF);
    const hx0 = 14.6, hy0 = by - 6.4 + dip - up;
    K.ell(L, hx0, hy0, 3.9, 3.5, shadeF);
    K.ell(L, 17.2, hy0 + 0.8, 1.8, 1.8, shadeF);
    const ec = col(12, 3)[0];
    rect(L, 12, Math.round(hy0) - 4, 2, 2, mix(ec, hx('#a06a64'), 0.4)); put(L, 12, Math.round(hy0) - 2, ec);
    const ex = 15, ey = Math.round(hy0) - 2;
    if (o.blink) rect(L, ex, ey + 1, 2, 1, hx('#1a1218')); else { rect(L, ex, ey, 2, 2, hx('#1a1218')); put(L, ex + 1, ey, hx('#f8f4ee')); }
    put(L, 19, Math.round(hy0), mix(col(18, 8)[0], hx('#5a3a3a'), 0.6));
    if (o.mouth) { put(L, 18, Math.round(hy0) + 2, hx('#6a2c34')); put(L, 19, Math.round(hy0) + 2, hx('#6a2c34')); }
  }

  add({
    name: 'Guinea Pigs', countTraits: ["Pigs","Light","Hideout","Rare Find"], seed: 0, sizes: [50], fps: 12,
    interactive: 'Tap for a wheek-wheek chorus, popcorn hops and a fresh veggie; hold and drag to rustle greens and call the pigs over.',
    recipe: 'Guinea pigs in a cosy pen with a hideout and bowl of crisp veggies. One pops out of the hideout door, one nibbles strands of hay, and another popcorns with joy. Seeds shift the coats, count, hideout style, bedding and light. Tap for a chorus of wheeks and popcorn hops, or drag to wave fresh greens.',
    make(R, U, g) {
      const leg = legOf(g, 'Guinea Pigs', ['Neon Arcade', 'Bioluminescent', 'Chrome Cavies']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');
      const { n, d } = g;

      // ============================================================ GUINEA PIGS LEGENDARIES
      if (leg) {
        const LR = leg.R, lseed = LR.int(1, 9999);
        const PC = [canvas(21), canvas(21), canvas(21)];
        const bg = new Uint32Array(n * n), G = { n, d: bg };
        const front = new Uint32Array(n * n);

        // ------------------------------------------ LEG 0: NEON ARCADE (80s Synthwave CRT)
        if (leg.id === 0) {
          const thK = wpick(LR, [['Synth Magenta', 4], ['Sunset Grid', 3], ['Cyber Aqua', 3]]);
          const horK = wpick(LR, [['Retro Sun', 4], ['Star Warp', 3], ['Sound Bars', 3]]);
          const fxK = wpick(LR, [['CRT Scanline', 4], ['Pixel Rain', 3], ['Laser Arch', 3]]);
          T(g, 'Theme', thK); T(g, 'Horizon', horK); T(g, 'Cabinet', fxK);
          const NP = {
            'Synth Magenta': { sky: ramp('#090518 #140a30 #24104e #3a186c'), grid: hx('#ff3ea8'), acc: hx('#36ecff'), gold: hx('#ffd448'), ink: hx('#0c061c'), p0: [ramp('#541a78 #a832c4 #ff6ee6'), ramp('#1c6088 #2ca8dc #86f6ff')], p1: [ramp('#8c3818 #dc6828 #ffc258'), ramp('#541a78 #9832c0 #f472e2')], p2: [ramp('#1a587c #2ea0cc #7cf4ff'), ramp('#8c205c #e04492 #ff96cc')] },
            'Sunset Grid': { sky: ramp('#120618 #240c2c #401440 #682048'), grid: hx('#ff7638'), acc: hx('#ffe054'), gold: hx('#ff4ca0'), ink: hx('#14081a'), p0: [ramp('#8c2c18 #dc5a28 #ffb04c'), ramp('#641a52 #b83882 #ff84be')], p1: [ramp('#785216 #c89424 #ffde5c'), ramp('#34205c #6c40a8 #b882ff')], p2: [ramp('#881e46 #d83c6c #ff88a8'), ramp('#98681c #e4b238 #fff088')] },
            'Cyber Aqua': { sky: ramp('#060c1c #0c1834 #142852 #1e3e74'), grid: hx('#30e4ff'), acc: hx('#c468ff'), gold: hx('#ffe46c'), ink: hx('#081020'), p0: [ramp('#145a7c #26a8d4 #82f4ff'), ramp('#4c247c #8c48d4 #d89eff')], p1: [ramp('#886618 #d2a42c #ffea78'), ramp('#1a5878 #329ec8 #84ecff')], p2: [ramp('#542478 #9a44cc #e296ff'), ramp('#1c6c7c #36b8c4 #92f8f8')] },
          }[thK];
          const hy = 19, ink = NP.ink;
          K.bands(G, 0, hy, NP.sky);
          // retro striped sun on horizon
          if (horK === 'Retro Sun') {
            K.ell(G, 15, hy - 1, 9, 9, (x, y) => (y >= hy ? 0 : y > hy - 6 && (y & 1) ? NP.sky[2] : y < hy - 5 ? NP.gold : NP.grid));
          } else if (horK === 'Star Warp') {
            for (let k = 0; k < 22; k++) put(G, LR.int(1, n - 2), LR.int(1, hy - 2), k & 1 ? NP.acc : NP.gold);
          }
          // crisp perspective neon laser grid floor (clean logarithmic row spacing)
          const hRows = new Set([hy, hy + 2, hy + 5, hy + 9, hy + 14, hy + 20, hy + 27]);
          for (let y = hy; y < n; y++) {
            const v = (y - hy) / (n - hy), isH = hRows.has(y);
            for (let x = 0; x < n; x++) {
              const p = (x - 25) / (0.32 + v * 1.15);
              const isV = Math.abs(p - Math.round(p / 7) * 7) < 0.38;
              bg[y * n + x] = isH || isV ? mix(NP.sky[0], NP.grid, y === hy ? 0.95 : 0.45 + v * 0.45) : NP.sky[0];
            }
          }
          // glowing neon arcade hideout arch at right with pitched synth gable
          const hX = 31, hW = 18, hB = 34, hT = 22, dX = hX + 4, dW = 10, dT = 24;
          for (let y = hT; y < hB; y++) for (let x = hX; x < hX + hW; x++) {
            const inDoor = x >= dX && x < dX + dW && y >= dT;
            if (inDoor) { bg[y * n + x] = ink; continue; }
            const edge = x === hX || x === hX + hW - 1 || y === hT || x === dX - 1 || x === dX + dW || y === dT - 1;
            front[y * n + x] = edge ? NP.acc : NP.sky[1];
          }
          for (let dy = 0; dy < 5; dy++) {
            const hw = 9 - dy * 2;
            for (let dx = -hw; dx <= hw; dx++) {
              const gx = hX + 9 + dx, gy = hT - 1 - dy;
              if (gx >= 0 && gx < n && gy >= 0) front[gy * n + gx] = Math.abs(dx) >= hw - 1 || dy === 0 ? NP.gold : NP.sky[2];
            }
          }
          const cols = [NP.p0, NP.p1, NP.p2], sqs = [], drops = [];
          const eqSeed = [5, 8, 4, 10, 6, 9, 5, 7];
          return (t) => {
            d.set(bg);
            if (horK === 'Sound Bars') {
              for (let k = 0; k < 8; k++) {
                const bh = 2 + Math.round((0.5 + 0.5 * Math.sin(t * 5 + eqSeed[k])) * 10);
                for (let dy = 0; dy < bh; dy++) rect(g, 3 + k * 5, hy - 1 - dy, 3, 1, dy > 6 ? NP.gold : dy > 3 ? NP.grid : NP.acc);
              }
            }
            if (fxK === 'Pixel Rain') {
              for (let k = 0; k < 10; k++) {
                const rx = (k * 9 + 3) % n, ry = Math.round(((t * 18 + k * 7) % hy));
                glowPx(g, rx, ry, k & 1 ? NP.acc : NP.grid, 0.7);
              }
            }
            for (const tp of g.input.taps()) {
              sqs.push({ x: tp.x * n, y: tp.y * n, t0: t });
              drops.push({ x: cl(Math.round(tp.x * n), 5, n - 5), y: cl(Math.round(tp.y * n), hy + 4, n - 4), t0: t });
              if (drops.length > 5) drops.shift();
            }
            const drag = g.input.down && g.input.inside, dmx = g.input.x * n, dmy = g.input.y * n;
            const last = sqs.length ? t - sqs[sqs.length - 1].t0 : 99, sq = last >= 0 && last < 1.5;
            // P0 emerging from neon arcade arch
            const u0 = fr((t + 2) / 10) * 10;
            const x0 = sq ? hX - 4 : u0 < 3 ? dX + 3 : u0 < 5 ? dX + 3 + (hX - 5 - (dX + 3)) * ease((u0 - 3) / 2) : u0 < 8 ? hX - 5 : hX - 5 + (dX + 3 - (hX - 5)) * ease((u0 - 8) / 2);
            const pop0 = sq ? Math.round(Math.sin(Math.min(1, last * 1.4) * Math.PI) * 5) : 0;
            cavy(PC[0], { up: sq ? 1 : 0, mouth: sq, kick: pop0 > 1 }, cols[0], 11 + lseed, 1);
            paste(g, PC[0], Math.round(x0) - 10, hB - 14 - pop0, true, ink);
            const fx0 = x0 > dX + 1 ? 0 : dX;
            for (let y = hT - 6; y < hB; y++) for (let x = fx0; x < n; x++) { const c = front[y * n + x]; if (c) d[y * n + x] = c; }
            // P1 & P2 glowing arcade cavies
            const p1x = drag ? Math.round(cl(12 + (dmx - 12) * 0.45, 7, 26)) : 12;
            const pop1 = sq ? Math.round(Math.sin(Math.min(1, last * 1.6) * Math.PI) * 6) : 0;
            cavy(PC[1], { up: sq || drag ? 1 : 0, mouth: sq || (Math.floor(t * 6) & 1), kick: pop1 > 1 }, cols[1], 12 + lseed, -1);
            paste(g, PC[1], p1x - 10, 42 - 15 - pop1, drag && dmx < p1x, ink);

            const p2u = fr(t / 5) * 5, autoPop = p2u > 3.6 && p2u < 4.2;
            const pop2 = sq ? Math.round(Math.sin(Math.min(1, last * 1.5) * Math.PI) * 7) : autoPop ? Math.round(Math.sin((p2u - 3.6) / 0.6 * Math.PI) * 6) : 0;
            const p2x = drag ? Math.round(cl(34 + (dmx - 34) * 0.45, 22, 43)) : Math.round(33 + Math.sin(t * 0.8) * 4);
            cavy(PC[2], { up: sq || drag ? 1 : 0, mouth: sq, kick: pop2 > 1 }, cols[2], 13 + lseed, -1);
            paste(g, PC[2], p2x - 10, 47 - 15 - pop2, drag ? dmx < p2x : Math.cos(t * 0.8) < 0, ink);
            // arcade coins/hearts dropped
            for (const dr of drops) {
              const age = t - dr.t0; if (age < 0 || age > 7) continue;
              K.blit(g, HEART, dr.x - 2, dr.y - 3 - Math.round(Math.sin(age * 4) * 1.5), { r: NP.gold });
            }
            if (sq) {
              const s = sqs[sqs.length - 1], r = last * 18;
              for (let a = 0; a < 16; a++) glowPx(g, Math.round(s.x + Math.cos(a * TAU / 16) * r), Math.round(s.y + Math.sin(a * TAU / 16) * r), NP.acc, cl(0.85 * (1 - last / 1.5), 0, 0.85));
              for (const [hx1, hy1] of [[p1x + 5, 27], [p2x + 5, 31]]) {
                put(g, hx1, hy1 - 3, NP.gold); put(g, hx1 + 2, hy1 - 4, NP.acc); put(g, hx1 + 4, hy1 - 2, NP.grid);
              }
            }
            if (drag) {
              const mx = Math.round(dmx), my = Math.round(dmy);
              K.ell(g, mx, my, 2.5, 2.5, NP.gold);
              glowPx(g, mx - 3, my, NP.acc, 0.8); glowPx(g, mx + 3, my, NP.acc, 0.8);
            }
            if (fxK === 'CRT Scanline') for (let y = 1; y < n; y += 2) for (let x = 0; x < n; x++) d[y * n + x] = mix(d[y * n + x], ink, 0.14);
          };
        }

        // ------------------------------------------ LEG 1: BIOLUMINESCENT (Glowing Mushroom Grotto)
        if (leg.id === 1) {
          const glK = wpick(LR, [['Aqua Spore', 4], ['Amber Fungi', 3], ['Violet Crystal', 3]]);
          const grK = wpick(LR, [['Giant Toadstool', 4], ['Crystal Cave', 3], ['Moss Hollow', 3]]);
          const airK = wpick(LR, [['Floating Spores', 4], ['Firefly Drift', 3], ['Glowing Dew', 3]]);
          T(g, 'Glow', glK); T(g, 'Grotto', grK); T(g, 'Air', airK);
          const BP = {
            'Aqua Spore': { wall: ramp('#081020 #0e1c34 #162a48 #203c5e'), moss: ramp('#0a1a22 #122c34 #1c4248 #285c5e'), glow: ramp('#247888 #48c2cc #b4fcf8'), acc: hx('#ffe488'), ink: hx('#070d1a'), p0: [ramp('#1e5266 #368ea4 #8ae8f2'), ramp('#283c54 #46688a #84b4d8')], p1: [ramp('#544878 #8c7ac0 #d4c4ff'), ramp('#1c5868 #349aa8 #8cf2f0')], p2: [ramp('#32645a #54a490 #a4f0d8'), ramp('#243858 #40628c #82b0de')] },
            'Amber Fungi': { wall: ramp('#140c18 #221426 #341e36 #482a46'), moss: ramp('#1a141c #2a2028 #3e2e34 #584244'), glow: ramp('#9c5218 #e4942c #ffe88c'), acc: hx('#94e4ff'), ink: hx('#100814'), p0: [ramp('#7c461a #c47e2c #ffd070'), ramp('#482c3a #7a4c5e #c2889c')], p1: [ramp('#64482a #a47a44 #ecd08c'), ramp('#3a2634 #684458 #ac7c94')], p2: [ramp('#783a24 #c0683c #f8b478'), ramp('#54462e #8c764c #d8c288')] },
            'Violet Crystal': { wall: ramp('#0c081e #161036 #241850 #34246c'), moss: ramp('#120e28 #1e1840 #2e245c #423478'), glow: ramp('#7a2898 #c454dc #f8b4ff'), acc: hx('#78e8ff'), ink: hx('#090618'), p0: [ramp('#5c247c #9e48c8 #eda4ff'), ramp('#264c78 #4684c0 #9ce0ff')], p1: [ramp('#742c5c #be5492 #ffa8d6'), ramp('#3c266e #6e48b4 #c29eff')], p2: [ramp('#245a78 #429cc4 #9ef2ff'), ramp('#642874 #ac4cc0 #f4a4ff')] },
          }[glK];
          const wallBot = 19, ink = BP.ink;
          K.bands(G, 0, wallBot, BP.wall);
          K.bands(G, wallBot, n, BP.moss);
          // cave stalactites / hanging vines & varied background mushrooms on cavern wall
          for (let k = 0; k < 5; k++) {
            const sx = LR.int(3, n - 4), sh = LR.int(3, 8);
            for (let dy = 0; dy < sh; dy++) rect(G, sx - ((sh - dy) >> 2), dy, 1 + ((sh - dy) >> 1), 1, BP.wall[dy === sh - 1 ? 3 : 0]);
          }
          const mCount = LR.int(3, 5);
          for (let k = 0; k < mCount; k++) {
            const mx = 4 + Math.round(k * (26 / mCount)) + LR.int(0, 3), mh = LR.int(3, 6), my = wallBot - 1;
            rect(G, mx, my - mh, 2, mh + 1, BP.glow[0]);
            K.ell(G, mx + 0.5, my - mh - 1, LR.range(2.4, 3.6), 1.8, BP.glow[1]); put(G, mx, my - mh - 1, BP.glow[2]);
            K.glow(G, mx, my - mh, 7, BP.glow[1], 3, 0.24);
          }
          // mossy tufts on floor
          for (let k = 0; k < 45; k++) {
            const fx = LR.int(1, n - 2), fy = LR.int(wallBot + 1, n - 2);
            put(G, fx, fy, BP.moss[k % 3 + 1]);
          }
          // giant glowing hideout at right (Toadstool / Crystal Cave / Moss Hollow)
          const hX = 30, hW = 19, hB = 34, hT = 22, dX = hX + 4, dW = 10, dT = 24;
          for (let y = dT; y < hB; y++) for (let x = dX; x < dX + dW; x++) bg[y * n + x] = ink;
          for (let y = hT; y < hB; y++) for (let x = hX; x < hX + hW; x++) {
            const inDoor = x >= dX && x < dX + dW && y >= dT;
            if (inDoor) continue;
            front[y * n + x] = grK === 'Crystal Cave' ? BP.glow[(x + y) & 1 ? 1 : 0] : BP.moss[x === hX ? 3 : 2];
          }
          if (grK === 'Giant Toadstool') {
            K.ell({ n, d: front }, hX + 9, hT - 2, 11.5, 6.5, (x, y, nx, ny) => (ny > 0.5 ? BP.glow[0] : ny < -0.25 ? BP.glow[2] : BP.glow[1]));
            for (const [sx, sy] of [[hX + 4, hT - 3], [hX + 9, hT - 5], [hX + 14, hT - 3]]) K.ell({ n, d: front }, sx, sy, 1.6, 1.3, hx('#fffef0'));
            K.glow(G, hX + 9, hT - 2, 18, BP.glow[1], 4, 0.28);
          } else if (grK === 'Crystal Cave') {
            for (const [cx0, ch] of [[hX + 3, 7], [hX + 9, 10], [hX + 15, 7]]) {
              for (let dy = 0; dy < ch; dy++) rect({ n, d: front }, cx0 - 1, hT - ch + dy, 3, 1, dy < 3 ? BP.glow[2] : BP.glow[1]);
            }
            K.glow(G, hX + 9, hT - 4, 16, BP.glow[1], 4, 0.3);
          } else {
            K.ell({ n, d: front }, hX + 9, hT - 1, 10.5, 5, (x, y, nx, ny) => (ny < -0.2 ? BP.moss[3] : BP.moss[2]));
            for (let k = 0; k < 5; k++) put({ n, d: front }, hX + 3 + k * 3, hT - 2 - (k & 1), BP.glow[2]);
            K.glow(G, hX + 9, hT, 14, BP.glow[1], 4, 0.25);
          }
          // glowing berry dish on left
          K.ell(G, 8, wallBot + 6, 4.5, 2.2, BP.glow[1]);
          rect(G, 4, wallBot + 7, 9, 3, BP.wall[3]); put(G, 7, wallBot + 5, BP.glow[2]); put(G, 9, wallBot + 5, BP.acc);
          const cols = LR.bool() ? [BP.p0, BP.p1, BP.p2] : [BP.p2, BP.p0, BP.p1];
          const spores = [], bursts = [];
          for (let k = 0; k < 14; k++) spores.push({ x: LR.range(2, n - 2), y: LR.range(4, n - 4), sp: LR.range(2.5, 5.5), ph: LR.range(0, TAU) });
          let pulseAt = -10;
          return (t) => {
            d.set(bg);
            for (const tp of g.input.taps()) {
              pulseAt = t;
              const tx = tp.x * n, ty = tp.y * n;
              for (let k = 0; k < 9; k++) bursts.push({ x: tx, y: ty, vx: Math.cos(k * 0.7) * 10, vy: Math.sin(k * 0.7) * 8 - 4, t0: t });
            }
            const drag = g.input.down && g.input.inside, dmx = g.input.x * n, dmy = g.input.y * n;
            const ps = t - pulseAt, pulsed = ps >= 0 && ps < 1.5;
            const u0 = fr((t + 2.5) / 11) * 11;
            const x0 = pulsed ? hX - 5 : u0 < 3 ? dX + 3 : u0 < 5 ? dX + 3 + (hX - 5 - (dX + 3)) * ease((u0 - 3) / 2) : u0 < 8.5 ? hX - 5 : hX - 5 + (dX + 3 - (hX - 5)) * ease((u0 - 8.5) / 2.5);
            const pop0 = pulsed ? Math.round(Math.sin(Math.min(1, ps * 1.4) * Math.PI) * 5) : 0;
            cavy(PC[0], { up: pulsed ? 1 : 0, mouth: pulsed, kick: pop0 > 1 }, cols[0], 21 + lseed, 1);
            paste(g, PC[0], Math.round(x0) - 10, hB - 14 - pop0, true, ink);
            const fx0 = x0 > dX + 1 ? 0 : dX;
            for (let y = hT - 11; y < hB; y++) for (let x = fx0; x < n; x++) { const c = front[y * n + x]; if (c) d[y * n + x] = c; }
            const p1x = drag ? Math.round(cl(12 + (dmx - 12) * 0.45, 7, 26)) : 12;
            const pop1 = pulsed ? Math.round(Math.sin(Math.min(1, ps * 1.6) * Math.PI) * 5) : 0;
            cavy(PC[1], { up: pulsed || drag ? 1 : 0, mouth: pulsed || (Math.floor(t * 5) & 1), kick: pop1 > 1 }, cols[1], 22 + lseed, -1);
            paste(g, PC[1], p1x - 10, 42 - 15 - pop1, drag && dmx < p1x, ink);
            const p2x = drag ? Math.round(cl(33 + (dmx - 33) * 0.45, 22, 43)) : Math.round(33 + Math.sin(t * 0.7) * 4);
            const pop2 = pulsed ? Math.round(Math.sin(Math.min(1, ps * 1.5) * Math.PI) * 6) : 0;
            cavy(PC[2], { up: pulsed || drag ? 1 : 0, mouth: pulsed, kick: pop2 > 1 }, cols[2], 23 + lseed, -1);
            paste(g, PC[2], p2x - 10, 47 - 15 - pop2, drag ? dmx < p2x : Math.cos(t * 0.7) < 0, ink);
            // ambient spores / fireflies / glowing dew
            for (const s of spores) {
              const pulse = 0.45 + 0.55 * Math.sin(t * 2.6 + s.ph);
              const sx = Math.round(((s.x + Math.sin(t + s.ph) * 3) % n + n) % n);
              const sy = airK === 'Glowing Dew' ? Math.round(((s.y + t * s.sp * 1.6) % n + n) % n) : Math.round(((s.y - t * s.sp) % n + n) % n);
              glowPx(g, sx, sy, pulse > 0.75 ? BP.glow[2] : BP.glow[1], pulse * 0.9);
            }
            for (const b of bursts) {
              const age = t - b.t0; if (age < 0 || age > 1.3) continue;
              glowPx(g, Math.round(b.x + b.vx * age), Math.round(b.y + b.vy * age), BP.glow[2], 1 - age / 1.3);
            }
            if (drag) {
              const mx = Math.round(dmx), my = Math.round(dmy);
              K.glow(g, mx, my, 9, BP.glow[1], 3, 0.45);
              K.ell(g, mx, my, 2, 2, BP.glow[2]);
            }
          };
        }

        // ------------------------------------------ LEG 2: CHROME CAVIES (Metal · Liquid Mercury Chrome)
        const tintK = wpick(LR, [['Pure Mercury', 4], ['Cobalt Chrome', 3], ['Platinum Gold', 3]]);
        const chmK = wpick(LR, [['Obsidian Vault', 4], ['Mercury Basin', 3], ['Chrome Monoliths', 3]]);
        const sclK = wpick(LR, [['Chrome Arch', 4], ['Alloy Bunker', 3], ['Liquid Dome', 3]]);
        T(g, 'Tint', tintK); T(g, 'Chamber', chmK); T(g, 'Sculpt', sclK);
        const MP = {
          'Pure Mercury': {
            wall: ramp('#060912 #0c1222 #151e34 #22304c'),
            flr: ramp('#050810 #0a101e #121c30 #1c2a44'),
            chr: ramp('#101726 #2e3e58 #6a80a2 #b6c8e0 #edf4fc #ffffff'),
            rim: hx('#82d0ff'), hi: hx('#ffffff'), ink: hx('#060812'),
          },
          'Cobalt Chrome': {
            wall: ramp('#050818 #0a122e #12204c #1c3270'),
            flr: ramp('#040714 #091026 #101c40 #1a2c5e'),
            chr: ramp('#0c1632 #243e76 #5a82c4 #a8ccf4 #e8f4ff #ffffff'),
            rim: hx('#58c4ff'), hi: hx('#ffffff'), ink: hx('#050816'),
          },
          'Platinum Gold': {
            wall: ramp('#0a0812 #151220 #221e32 #342e48'),
            flr: ramp('#080710 #12101c #1c192c #2a2640'),
            chr: ramp('#181620 #443e4c #8a8490 #d4ced8 #fdf6e8 #ffffff'),
            rim: hx('#ffd878'), hi: hx('#ffffff'), ink: hx('#090710'),
          },
        }[tintK];
        const ink = MP.ink, wallBot = 19;
        K.bands(G, 0, wallBot, MP.wall);
        K.bands(G, wallBot, n, MP.flr);
        // dark obsidian chamber studio light architecture
        if (chmK === 'Obsidian Vault') {
          for (let x = 0; x < n; x += 10) for (let y = 0; y < wallBot; y++) put(G, x, y, MP.wall[0]);
          // crisp studio overhead white light bars reflecting in obsidian
          for (const [bx, bw, by] of [[4, 16, 4], [24, 14, 7], [6, 12, 12]]) {
            rect(G, bx, by, bw, 2, MP.hi);
            for (let x = bx - 2; x <= bx + bw + 1; x++) {
              glowPx(G, x, by - 1, MP.rim, 0.35); glowPx(G, x, by + 2, MP.rim, 0.35);
            }
          }
        } else if (chmK === 'Mercury Basin') {
          // horizon light strip + sculpted liquid-mercury wave horizon
          for (let x = 2; x < n - 2; x++) {
            bg[5 * n + x] = MP.hi;
            bg[4 * n + x] = mix(bg[4 * n + x], MP.rim, 0.45);
            bg[6 * n + x] = mix(bg[6 * n + x], MP.rim, 0.45);
          }
          for (let y = 11; y < wallBot; y++) for (let x = 0; x < n; x++) {
            const w = Math.sin(x * 0.28 + y * 0.5 + lseed);
            if (w > 0.65) bg[y * n + x] = MP.chr[4];
            else if (w > 0.25) bg[y * n + x] = MP.chr[2];
          }
        } else {
          // Chrome Monoliths: sleek beveled dark-obsidian pillars catching razor 1px white specular slits
          const offM = (lseed % 3) - 1;
          for (const [mx, mw, mh] of [[4 + offM, 7, 15], [14, 6, 12], [23 - offM, 8, 16], [38, 9, 14]]) {
            for (let y = wallBot - mh; y < wallBot; y++) {
              const fy = (y - (wallBot - mh)) / mh;
              for (let dx = 0; dx < mw; dx++) {
                const c = dx === 0 ? (fy < 0.65 ? MP.hi : MP.chr[3]) : dx === 1 ? (fy < 0.4 ? MP.chr[3] : MP.chr[1]) : dx === mw - 1 ? mix(MP.chr[0], MP.rim, 0.55) : MP.chr[0];
                put(G, mx + dx, y, c);
              }
            }
            rect(G, mx, wallBot - mh, mw, 1, MP.hi);
          }
        }
        // razor-sharp horizon chrome trim & liquid mercury floor reflections
        for (let x = 0; x < n; x++) bg[wallBot * n + x] = MP.chr[4];
        for (let y = wallBot + 1; y < n; y++) {
          const dz = y - wallBot;
          for (let x = 0; x < n; x++) {
            const r0 = Math.hypot((x - 22) * 0.55, (y - 35) * 1.25);
            const rip = chmK === 'Mercury Basin'
              ? Math.sin(r0 * 1.2 + Math.sin(x * 0.22 + lseed) * 1.2)
              : Math.sin(r0 * 0.85 + Math.cos(x * 0.18 + lseed) * 1.5);
            if (rip > 0.78) bg[y * n + x] = mix(bg[y * n + x], MP.hi, 0.75);
            else if (rip > 0.42) bg[y * n + x] = mix(bg[y * n + x], dz & 1 ? MP.rim : MP.chr[2], 0.4);
            else if (rip < -0.5) bg[y * n + x] = ink;
          }
        }
        // liquid-chrome hideout at right (Chrome Arch / Alloy Bunker / Liquid Dome)
        const hX = 30, hW = 19, hB = 34, hT = 22, dX = hX + 4, dW = 10, dT = 24;
        for (let y = dT; y < hB; y++) for (let x = dX; x < dX + dW; x++) bg[y * n + x] = ink;
        if (sclK === 'Chrome Arch') {
          for (let y = hT - 5; y < hB; y++) for (let x = hX; x < hX + hW; x++) {
            const ax = (x + 0.5 - (hX + hW / 2)) / (hW / 2), ay = (y + 0.5 - hB) / 17;
            if (ax * ax + ay * ay > 1) continue;
            const inDoor = x >= dX && x < dX + dW && y >= dT && (y >= dT + 3 || Math.hypot((x - (dX + dW / 2)) / 5, (y - (dT + 3)) / 3) <= 1);
            if (inDoor) continue;
            const rim = ax * ax + ay * ay > 0.86;
            front[y * n + x] = rim ? (ay < -0.2 ? MP.hi : MP.chr[3]) : ay < -0.76 ? MP.chr[1] : ay < -0.56 ? MP.hi : ay < -0.28 ? MP.chr[0] : ay < 0.08 ? MP.chr[3] : MP.chr[1];
          }
        } else if (sclK === 'Alloy Bunker') {
          for (let y = hT - 3; y < hB; y++) for (let x = hX; x < hX + hW; x++) {
            const inDoor = x >= dX && x < dX + dW && y >= dT;
            if (inDoor) continue;
            const edge = x === hX || x === hX + hW - 1 || y === hT - 3 || x === dX - 1 || x === dX + dW || y === dT - 1;
            const bevel = y < hT;
            front[y * n + x] = edge ? MP.hi : bevel ? MP.chr[3] : y < hT + 4 ? MP.chr[0] : y < hT + 8 ? MP.chr[2] : MP.chr[1];
          }
        } else {
          // Liquid Dome: organic molten-mercury dome with razor-sharp specular arc over dark horizon band
          for (let y = hT - 6; y < hB; y++) for (let x = hX - 1; x < hX + hW + 1; x++) {
            if (x < 0 || x >= n) continue;
            const ax = (x + 0.5 - (hX + hW / 2)) / (hW / 2 + 1), ay = (y + 0.5 - hB) / 18;
            if (ax * ax + ay * ay > 1 + Math.sin(ax * 5) * 0.06) continue;
            const inDoor = x >= dX && x < dX + dW && y >= dT;
            if (inDoor) continue;
            const spec = Math.abs(ay + 0.62 - ax * 0.22) < 0.1 && ax < 0.4;
            front[y * n + x] = spec ? MP.hi : ay < -0.74 ? MP.chr[2] : ay < -0.48 ? MP.chr[4] : ay < -0.18 ? MP.chr[0] : ay < 0.18 ? MP.rim : MP.chr[1];
          }
        }
        // mirror-chrome bowl holding floating liquid-mercury spheres on left
        rect(G, 4, wallBot + 7, 9, 3, MP.chr[2]); rect(G, 4, wallBot + 7, 9, 1, MP.hi); rect(G, 5, wallBot + 9, 7, 1, MP.chr[0]);
        for (const [sx, sy] of [[6, wallBot + 5], [9, wallBot + 4], [11, wallBot + 5]]) {
          K.ell(G, sx, sy, 1.8, 1.8, (x, y, nx, ny) => (ny < -0.25 ? MP.hi : ny < 0.2 ? MP.chr[0] : MP.rim));
        }
        // bespoke liquid-mercury chrome guinea pig shader (dark crown -> razor white specular -> dark obsidian terminator -> gleaming silver belly)
        function chromeCavy(L, o, k, ll, shPh) {
          L.d.fill(0);
          const by = 15, dip = o.dip || 0, up = o.up || 0;
          const shadeM = (x, y, nx, ny) => {
            const wav = Math.sin(nx * 3.5 + shPh + k * 1.7) * 0.08;
            const v = ny + wav;
            if (v < -0.72) return MP.chr[2];
            if (v < -0.44 && nx * ll > -0.7) return MP.hi;
            if (v < -0.22) return MP.chr[4];
            if (v < 0.14) return MP.chr[0];
            if (v < 0.52) return (nx > 0.35 ? MP.rim : MP.chr[3]);
            return MP.chr[1];
          };
          if (o.kick) { rect(L, 3, by - 3, 2, 1, MP.chr[4]); rect(L, 12, by - 2, 2, 1, MP.chr[4]); }
          else { rect(L, 5, by - 1, 2, 1, MP.chr[3]); rect(L, 13, by - 1, 2, 1, MP.chr[3]); }
          K.ell(L, 8.5, by - 5.2, 7.6, 4.8, shadeM);
          const hx0 = 14.6, hy0 = by - 6.4 + dip - up;
          K.ell(L, hx0, hy0, 3.9, 3.5, shadeM);
          K.ell(L, 17.2, hy0 + 0.8, 1.8, 1.8, shadeM);
          rect(L, 12, Math.round(hy0) - 4, 2, 2, MP.chr[4]); put(L, 12, Math.round(hy0) - 2, MP.chr[1]);
          const ex = 15, ey = Math.round(hy0) - 2;
          if (o.blink) rect(L, ex, ey + 1, 2, 1, ink);
          else { rect(L, ex, ey, 2, 2, ink); put(L, ex + 1, ey, MP.hi); }
          put(L, 19, Math.round(hy0), MP.rim);
          if (o.mouth) { put(L, 18, Math.round(hy0) + 2, MP.chr[0]); put(L, 19, Math.round(hy0) + 2, MP.rim); }
        }
        const drops = [], ripples = [];
        for (let k = 0; k < 7; k++) drops.push({ x: LR.range(3, n - 3), y: LR.range(wallBot + 3, n - 4), ph: LR.range(0, TAU) });
        const beads = [];
        return (t) => {
          d.set(bg);
          // sweeping liquid-chrome specular glints across obsidian floor
          for (let k = 0; k < 5; k++) {
            const ry = wallBot + 3 + k * 5;
            const rx = Math.round(((k * 12 + t * (4 + (k & 1) * 2)) % (n - 7)) + 2);
            for (let j = 0; j < 5; j++) glowPx(g, rx + j, ry, j === 2 ? MP.hi : MP.rim, j === 2 ? 0.82 : 0.36);
          }
          for (const tp of g.input.taps()) {
            const tx = tp.x * n, ty = tp.y * n;
            ripples.push({ x: tx, y: ty, t0: t });
            if (ripples.length > 4) ripples.shift();
            for (let k = 0; k < 8; k++) beads.push({ x: tx, y: ty, vx: Math.cos(k * 0.8) * 12, vy: -9 + Math.sin(k * 0.8) * 6, t0: t });
          }
          const drag = g.input.down && g.input.inside, dmx = g.input.x * n, dmy = g.input.y * n;
          const last = ripples.length ? t - ripples[ripples.length - 1].t0 : 99, sq = last >= 0 && last < 1.5;
          const shPh = t * 1.4;
          // P0 emerging from chrome hideout
          const u0 = fr((t + 2) / 12) * 12;
          const x0 = sq ? hX - 5 : u0 < 3 ? dX + 3 : u0 < 5 ? dX + 3 + (hX - 5 - (dX + 3)) * ease((u0 - 3) / 2) : u0 < 9 ? hX - 5 : hX - 5 + (dX + 3 - (hX - 5)) * ease((u0 - 9) / 3);
          const pop0 = sq ? Math.round(Math.sin(Math.min(1, last * 1.4) * Math.PI) * 5) : 0;
          chromeCavy(PC[0], { up: sq ? 1 : 0, mouth: sq, kick: pop0 > 1 }, 1, 1, shPh);
          paste(g, PC[0], Math.round(x0) - 10, hB - 14 - pop0, true, ink);
          const fx0 = x0 > dX + 1 ? 0 : dX;
          for (let y = hT - 7; y < hB; y++) for (let x = fx0; x < n; x++) { const c = front[y * n + x]; if (c) d[y * n + x] = c; }
          // P1 liquid mercury cavy on left
          const p1x = drag ? Math.round(cl(12 + (dmx - 12) * 0.45, 7, 26)) : 12;
          const pop1 = sq ? Math.round(Math.sin(Math.min(1, last * 1.6) * Math.PI) * 6) : 0;
          K.ell(g, p1x, 42, 7.5 - pop1 * 0.4, 1.5, (x, y, nx, ny) => mix(d[y * n + x], MP.chr[4], 0.42 * (1 - Math.min(1, nx * nx + ny * ny))));
          chromeCavy(PC[1], { up: sq || drag ? 1 : 0, mouth: sq || (Math.floor(t * 5) & 1), kick: pop1 > 1 }, 2, -1, shPh + 0.8);
          paste(g, PC[1], p1x - 10, 42 - 15 - pop1, drag && dmx < p1x, ink);
          // P2 liquid mercury cavy roaming right
          const p2u = fr(t / 6) * 6, autoPop = p2u > 4.6 && p2u < 5.2;
          const p2x = drag ? Math.round(cl(33 + (dmx - 33) * 0.45, 22, 43)) : Math.round(33 + Math.sin(t * 0.7) * 4);
          const pop2 = sq ? Math.round(Math.sin(Math.min(1, last * 1.5) * Math.PI) * 6) : autoPop ? Math.round(Math.sin((p2u - 4.6) / 0.6 * Math.PI) * 5) : 0;
          K.ell(g, p2x, 47, 7.5 - pop2 * 0.4, 1.5, (x, y, nx, ny) => mix(d[y * n + x], MP.rim, 0.45 * (1 - Math.min(1, nx * nx + ny * ny))));
          chromeCavy(PC[2], { up: sq || drag ? 1 : 0, mouth: sq, kick: pop2 > 1 }, 3, -1, shPh + 1.6);
          paste(g, PC[2], p2x - 10, 47 - 15 - pop2, drag ? dmx < p2x : Math.cos(t * 0.7) < 0, ink);
          // hovering liquid mercury micro-droplets
          for (const dr of drops) {
            const dy = Math.round(Math.sin(t * 2.4 + dr.ph) * 1.4);
            put(g, Math.round(dr.x), Math.round(dr.y) + dy, MP.hi);
            glowPx(g, Math.round(dr.x), Math.round(dr.y) + dy + 1, MP.rim, 0.55);
          }
          // expanding liquid-chrome ripple rings on tap
          for (const rp of ripples) {
            const age = t - rp.t0; if (age < 0 || age > 1.5) continue;
            const r = age * 18;
            for (let a = 0; a < 18; a++) glowPx(g, Math.round(rp.x + Math.cos(a * TAU / 18) * r), Math.round(rp.y + Math.sin(a * TAU / 18) * r * 0.5), (a & 1) ? MP.hi : MP.rim, cl(0.88 * (1 - age / 1.5), 0, 0.88));
          }
          // flying mercury splash beads
          for (const bd of beads) {
            const age = t - bd.t0; if (age < 0 || age > 0.9) continue;
            const bx = Math.round(bd.x + bd.vx * age), by = Math.round(bd.y + bd.vy * age + 18 * age * age);
            put(g, bx, by, MP.hi); glowPx(g, bx, by + 1, MP.rim, 0.65);
          }
          if (drag) {
            const mx = Math.round(dmx), my = Math.round(dmy);
            K.ell(g, mx, my, 2.6, 2.6, (x, y, nx, ny) => (ny < -0.25 ? MP.hi : ny < 0.2 ? ink : MP.rim));
            glowPx(g, mx - 3, my, MP.hi, 0.8); glowPx(g, mx + 3, my, MP.hi, 0.8);
            glowPx(g, mx, my - 3, MP.rim, 0.8); glowPx(g, mx, my + 3, MP.rim, 0.8);
          }
        };
      }

      // ============================================================ GUINEA PIGS STANDARD
      const seed = R.int(1, 9999);
      const lightK = hpick(R, g, 'Sunbeam', [['Sunbeam', 34], ['Evening', 22], ['Shade', 18], ['Night Lamp', 14], ['Garden Run', 12]]);
      const count = g.home ? 3 : wpick(R, [[3, 48], [2, 38], [4, 14]]);
      const coatKeys = Object.keys(PIGCOATS);
      const coatKs = g.home ? ['Tricolour', 'Cream', 'Agouti'] : [0, 0, 0].map(() => R.pick(coatKeys));
      const houseK = hpick(R, g, 'Pine', [['Pine', 30], ['Blue', 20], ['Red', 20], ['Willow Tunnel', 18], ['Wood Castle', 12]]);
      const bedK = g.home ? 'Golden Hay' : lightK === 'Garden Run' ? 'Clover Turf' : wpick(R, [['Golden Hay', 44], ['Fleece Plaid', 32], ['Cedar Shavings', 24]]);
      const rf = rareOf(g, 'Guinea Pigs', 'Flower Crown', 'Curious Duckling');
      T(g, 'Rare Find', rf.label);
      T(g, 'Pigs', count === 4 ? 'Four (+Pup)' : count === 3 ? 'Three' : 'Two');
      T(g, 'Coats', g.home ? 'Tricolour Mix' : (coatKs[0] === coatKs[1] ? coatKs[0] + ' Pair' : coatKs[0] + ' & ' + coatKs[1]));
      T(g, 'Light', lightK);
      T(g, 'Hideout', houseK);
      T(g, 'Bedding', bedK);

      const C = PENS[lightK], tint = c => mix(c, C.tint[0], C.tint[1]), ink = mix(hx('#140c12'), C.shade, 0.3);
      const mirror = g.home ? false : R.bool(), ls = -1;
      const wallBot = g.home ? 17 : R.int(15, 19), bg = new Uint32Array(n * n), G = { n, d: bg };
      // back wall (outdoor sky + low fence in Garden Run, or wide pine boards indoors)
      if (C.outdoor) {
        K.bands(G, 0, wallBot - 7, ramp('#5a98d4 #7eb4e2 #a8d2ee'));
        gardenBack((x, y, c) => { if (x >= 0 && x < n && y >= 0 && y < n) bg[y * n + x] = c; }, n, 'Fence', wallBot, ls, seed, tint, R);
      } else {
        for (let y = 0; y < wallBot; y++) for (let x = 0; x < n; x++) {
          const row = (y + 1) % 5, h = K.hash(x >> 2, (y / 5) | 0, seed);
          let c = row === 0 ? C.wall[0] : row === 1 ? C.wall[3] : h < 0.3 ? C.wall[1] : C.wall[2];
          if (K.hash(x, y, seed + 2) < 0.025 && row > 1) c = C.wall[0];
          bg[y * n + x] = c;
        }
      }
      const bx0 = g.home ? 4 : R.int(2, 10);
      if (C.beam && !C.lamp && !C.outdoor) for (let y = 1; y < wallBot - 1; y++) for (let x = 0; x < n; x++) {
        const u = x - bx0 - (y * 0.35), inP = (u >= 0 && u < 5) || (u >= 6 && u < 11);
        if (inP && y > 2 && y < wallBot - 3 && y !== 8) bg[y * n + x] = mix(bg[y * n + x], C.sun, C.beam * 0.9);
      }
      // bedding floor: Golden Hay, Fleece Plaid, Clover Turf, or Cedar Shavings
      if (bedK === 'Fleece Plaid') {
        const fp = R.bool() ? ramp('#284c5c #3e6e7c #70a0ac #c2dce0').map(tint) : ramp('#5c2c40 #88445c #b86c82 #e4b0be').map(tint);
        for (let y = wallBot; y < n; y++) for (let x = 0; x < n; x++) {
          const sx = (x % 8) < 4, sy = ((y - wallBot) % 6) < 3;
          let c = sx && sy ? fp[2] : sx || sy ? fp[1] : fp[0];
          if (x % 8 === 0 || (y - wallBot) % 6 === 0) c = mix(c, fp[3], 0.35);
          bg[y * n + x] = c;
        }
      } else if (bedK === 'Clover Turf') {
        gardenLawn(bg, n, n, wallBot - 1, DAYS.Noon, seed);
        for (let k = 0; k < 7; k++) put(G, R.int(2, n - 3), R.int(wallBot + 3, n - 3), hx('#f4f0dc'));
      } else if (bedK === 'Cedar Shavings') {
        const cd = ramp('#5e4430 #866646 #ae8a62 #d0b288').map(tint);
        for (let y = wallBot; y < n; y++) for (let x = 0; x < n; x++) bg[y * n + x] = cd[y < wallBot + 2 ? 0 : 1];
        for (let k = 0; k < 160; k++) {
          const x = R.int(0, n - 2), y = R.int(wallBot + 1, n - 1), c = cd[R.bool(0.35) ? 0 : R.bool(0.7) ? 2 : 3];
          put(G, x, y, c); put(G, x + 1, y, c); if (k & 1) put(G, x + 1, y - 1, cd[3]);
        }
      } else {
        for (let y = wallBot; y < n; y++) for (let x = 0; x < n; x++) bg[y * n + x] = C.hay[y < wallBot + 2 ? 0 : 1];
        for (let k = 0; k < 210; k++) {
          const x = R.int(-2, n), y = R.int(wallBot, n), a = R.int(0, 3), len = R.int(3, 5), c = C.hay[R.bool(0.32) ? 0 : R.bool(0.78) ? 2 : 3];
          const dx = [1, 1, 1, 0][a], dy = [0, 1, -1, 1][a];
          for (let j = 0; j < len; j++) put(G, x + dx * j, y + dy * j, c);
        }
      }
      for (let x = 0; x < n; x++) { bg[wallBot * n + x] = C.wall[0]; bg[(wallBot + 1) * n + x] = mix(bg[(wallBot + 1) * n + x], C.shade, 0.4); }
      if (C.lamp) {
        // overhead warm heat-lamp fixture + golden light cone over the pigs
        rect(G, 21, 0, 8, 2, hx('#3a3644')); rect(G, 22, 2, 6, 2, hx('#ffe698'));
        for (let y = 4; y < n; y++) for (let x = 0; x < n; x++) {
          const hw = 4 + (y - 4) * 0.55, d0 = Math.abs(x - 24.5) / hw;
          if (d0 < 1) bg[y * n + x] = mix(bg[y * n + x], C.sun, (1 - d0 * d0) * 0.48);
        }
      } else if (C.beam && !C.outdoor) {
        for (let y = wallBot + 2; y < n; y++) for (let x = 0; x < n; x++) {
          const u = x - (bx0 + 8) - (y - wallBot) * 0.9, v = (y - wallBot - 2) / (n - wallBot);
          if (u > -6 - v * 6 && u < 10 + v * 8) { const i = y * n + x; bg[i] = mix(bg[i], C.sun, C.beam * (u > -4 - v * 6 && u < 8 + v * 8 ? 0.72 : 0.4)); }
        }
      }

      // hideout: Pine / Blue / Red house, Willow Tunnel, or Wood Castle
      const HP = {
        Pine: ramp('#5a3a22 #7e5430 #a4723e #c49254 #dcb070'),
        Blue: ramp('#1e2a40 #2c3e58 #3e5674 #587294 #7a92b0'),
        Red: ramp('#3a1a1c #5e2626 #843630 #a84e3c #c46e54'),
        'Willow Tunnel': ramp('#3c2a18 #5e4424 #826234 #a68248 #c8a462'),
        'Wood Castle': ramp('#4e3826 #725438 #98744e #ba966a #d8b88c'),
      }[houseK].map(tint);
      const roofC = ramp('#3a2620 #5a3a2a #7a5236 #9a6c44').map(tint);
      const hW = 19, hX = n - hW - (g.home ? 1 : R.int(0, 3)), hB = wallBot + (g.home ? 15 : R.int(13, 16)), hT = hB - 11;
      const dW = 11, dX = hX + 4, dT = hB - 10;
      const front = new Uint32Array(n * n);
      for (let y = dT; y < hB; y++) for (let x = dX; x < dX + dW; x++) {
        const ax = (x + 0.5 - dX - dW / 2) / (dW / 2), ay = (y + 0.5 - dT - 4) / 4;
        if (y < dT + 4 && ax * ax + ay * ay > 1) continue;
        bg[y * n + x] = y > hB - 3 ? mix(C.hay[0], C.shade, 0.5) : mix(HP[0], C.shade, 0.6);
      }
      if (houseK === 'Willow Tunnel') {
        for (let y = hT - 3; y < hB; y++) for (let x = hX; x < hX + hW; x++) {
          const ax = (x + 0.5 - (hX + hW / 2)) / (hW / 2), ay = (y + 0.5 - hB) / 13.5;
          if (ax * ax + ay * ay > 1) continue;
          const dx2 = (x + 0.5 - dX - dW / 2) / (dW / 2), dy2 = (y + 0.5 - dT - 4) / 4;
          const inDoor = x >= dX && x < dX + dW && y >= dT && (y >= dT + 4 || dx2 * dx2 + dy2 * dy2 <= 1);
          if (inDoor) continue;
          const rim = x >= dX - 1 && x <= dX + dW && y >= dT - 1 && (y >= dT + 4 || dx2 * dx2 + dy2 * dy2 <= 1.3);
          const weave = ((x >> 1) + y) & 1;
          front[y * n + x] = rim ? HP[0] : ay < -0.78 ? HP[4] : weave ? HP[3] : HP[1];
        }
      } else {
        for (let y = hT; y < hB; y++) for (let x = hX; x < hX + hW; x++) {
          const ax = (x + 0.5 - dX - dW / 2) / (dW / 2), ay = (y + 0.5 - dT - 4) / 4, inDoor = x >= dX && x < dX + dW && y >= dT && (y >= dT + 4 || ax * ax + ay * ay <= 1);
          if (inDoor) continue;
          const rim = x >= dX - 1 && x <= dX + dW && y >= dT - 1 && !inDoor;
          let c = (x - hX) % 4 === 3 ? HP[1] : HP[2];
          if (x === hX) c = HP[3]; if (x === hX + hW - 1) c = HP[1];
          if (rim) c = HP[3];
          if (C.beam && x - hX < 8 && y > hT + 2) c = mix(c, C.sun, 0.15);
          front[y * n + x] = c;
        }
        if (houseK === 'Wood Castle') {
          // crenellated battlements along top
          for (let x = hX - 1; x <= hX + hW; x++) {
            const merlon = ((x - hX + 1) % 4) < 2;
            for (let dy = 1; dy <= (merlon ? 4 : 2); dy++) if (hT - dy >= 0) front[(hT - dy) * n + x] = dy === 4 ? HP[4] : (x & 1) ? HP[3] : HP[2];
          }
        } else {
          for (let y = hT - 9; y < hT + 1; y++) {
            const k = y - (hT - 9), half = 2 + k * 1.35;
            for (let x = Math.round(hX + hW / 2 - half); x < Math.round(hX + hW / 2 + half); x++) {
              if (x < hX - 2 || x > hX + hW + 1) continue;
              const left = x < hX + hW / 2, edge = y === hT || Math.abs(x + 0.5 - hX - hW / 2) > half - 1.2;
              front[y * n + x] = edge ? roofC[left ? 3 : 1] : (y + (left ? x : -x)) % 3 === 0 ? roofC[0] : left ? roofC[2] : roofC[1];
            }
          }
        }
      }
      // bowl of crisp veggies & hay heap
      const bowl = ramp('#8a7e72 #b4aa9a #dcd4c2').map(tint), greens = ramp('#2a5a26 #4a8a30 #7cb446').map(tint);
      const pepper = ramp('#9c2224 #dc3c34 #f87458').map(tint);
      const bwX = g.home ? 2 : R.int(1, 4), bwY = wallBot + (g.home ? 7 : R.int(6, 8));
      const heapX = g.home ? 16 : R.int(12, 20);
      if (bedK === 'Golden Hay') {
        K.ell(G, heapX, wallBot + 1, 9, 4.5, (x, y, nx, ny) => C.hay[ny < -0.4 ? 4 : K.hash(x, y, 4) < 0.4 ? 3 : 2]);
        for (let k = 0; k < 6; k++) { const x = heapX - 7 + k * 3, y = wallBot - 3 + (k & 1); for (let j = 0; j < 3; j++) put(G, x + j, y - j, C.hay[4]); }
      }
      const hasPepper = !g.home && R.bool(0.45);
      K.ell(G, bwX + 5, bwY - 2, 4.5, 2.2, (x, y, nx, ny) => (hasPepper && x > bwX + 5 ? pepper[ny < -0.2 ? 2 : 1] : greens[ny < -0.3 ? 2 : (x + y) & 1 ? 1 : 0]));
      for (let y = bwY - 1; y < bwY + 3; y++) for (let x = bwX + (y - bwY > 1 ? 1 : 0); x < bwX + 11 - (y - bwY > 1 ? 1 : 0); x++) put(G, x, y, y === bwY - 1 ? bowl[2] : x < bwX + 4 ? bowl[2] : bowl[1]);

      const cols = coatKs.map(kk => PIGCOATS[kk].map(c => PIGFUR[c].map(tint)));
      const PC = [canvas(21), canvas(21), canvas(21)];
      const p0Out = hX - 5, p0In = dX + dW / 2 - 2;
      const p1 = { x: g.home ? 11 : R.int(9, 14), foot: g.home ? n - 7 : R.int(n - 9, n - 6) };
      const p2 = { x: g.home ? 33 : R.int(30, 36), foot: g.home ? n - 2 : R.int(n - 3, n - 2) };
      const strawC = [C.hay[4], C.hay[3]];
      const squeaks = [], veggies = [], hayBits = [];
      const markC = tint(hx('#fff6dc'));
      const off0 = g.home ? 3 : R.range(0, 20), off1 = R.range(0, 10), off2 = R.range(0, 10);
      return (t) => {
        d.set(bg);
        for (const tp of g.input.taps()) {
          const tx = (mirror ? 1 - tp.x : tp.x) * n, ty = tp.y * n;
          if (!squeaks.length || t - squeaks[squeaks.length - 1] > 0.5) squeaks.push(t);
          veggies.push({ x: cl(Math.round(tx), 4, n - 5), y: cl(Math.round(ty), wallBot + 4, n - 3), red: (veggies.length & 1) === 1, t0: t });
          if (veggies.length > 5) veggies.shift();
          for (let k = 0; k < 6; k++) hayBits.push({ x: tx, y: ty, vx: (k - 2.5) * 6, vy: -9 - (k & 1) * 4, t0: t });
        }
        const drag = g.input.down && g.input.inside;
        const dmx = (mirror ? 1 - g.input.x : g.input.x) * n, dmy = g.input.y * n;
        const last = squeaks.length ? t - squeaks[squeaks.length - 1] : 99, sq = last >= 0 && last < 1.6;
        // P0: inside .. peek .. trot out .. nibble outside (pops right out on tap/drag!)
        const u0 = fr((t + off0) / 16) * 16;
        let x0 = p0In, dir0 = -1, o0 = { mouth: 0 };
        if (sq || drag) { x0 = p0Out; dir0 = drag && dmx > x0 ? 1 : -1; o0.up = 1; o0.mouth = 1; }
        else if (u0 < 2.5) { x0 = p0In; dir0 = -1; o0.blink = u0 > 1.2 && u0 < 1.35; }
        else if (u0 < 4.5) { x0 = p0In + (p0Out - p0In) * ease((u0 - 2.5) / 2); o0.bob = Math.floor(t * 8) & 1; }
        else if (u0 < 11) { x0 = p0Out; const b = fr(t * 0.6); o0.dip = b < 0.5 ? 2 : 0; o0.mouth = b < 0.5 && (Math.floor(t * 6) & 1); }
        else if (u0 < 13) { x0 = p0Out + (p0In - p0Out) * ease((u0 - 11) / 2); dir0 = 1; o0.bob = Math.floor(t * 8) & 1; }
        else { x0 = p0In; dir0 = 1; }
        const pop0 = sq && last < 0.75 ? Math.round(Math.sin(last / 0.75 * Math.PI) * 4) : 0;
        if (pop0 > 1) o0.kick = 1;
        const f0 = hB + 1;
        cavy(PC[0], o0, cols[0], 1 + seed, dir0 < 0 ? -ls : ls);
        paste(g, PC[0], Math.round(x0) - 10, f0 - 15 - (o0.bob ? 1 : 0) - pop0, dir0 < 0, ink);
        const fx0 = x0 > dX + 2 ? 0 : dX;
        for (let y = Math.max(0, hT - 10); y < hB; y++) for (let x = fx0; x < n; x++) { const c = front[y * n + x]; if (c) d[y * n + x] = c; }
        // dropped veggie snacks on floor
        for (const vg of veggies) {
          const age = t - vg.t0; if (age < 0 || age > 7) continue;
          const bnc = age < 0.35 ? Math.round(Math.sin(age / 0.35 * Math.PI) * 3) : 0;
          const pal = vg.red ? pepper : greens;
          rect(g, vg.x - 1, vg.y - 1 - bnc, 3, 2, pal[1]); put(g, vg.x, vg.y - 2 - bnc, pal[2]);
        }
        // P1: nibbles hay, popcorns on tap, scoots toward dragged greens
        const u1 = fr((t + off1) / 5), len = Math.round(6 - u1 * 5), dip1 = u1 > 0.85 ? 2 : 0;
        const p1x = drag ? Math.round(cl(p1.x + (dmx - p1.x) * 0.45, 7, 28)) : p1.x;
        const pop1 = sq && last > 0.1 && last < 0.85 ? Math.round(Math.sin((last - 0.1) / 0.75 * Math.PI) * 5) : 0;
        const flip1 = drag && dmx < p1x;
        const o1 = { dip: sq || drag ? 0 : dip1, up: sq || drag ? 1 : 0, mouth: sq || (Math.floor(t * 6) & 1), blink: fr(t / 3.3) < 0.04, kick: pop1 > 1 };
        shadow(g, p1x + 0.5, p1.foot, 7 - pop1 * 0.4, 1.3, C.shade, 0.35);
        cavy(PC[1], o1, cols[1], 2 + seed, flip1 ? -ls : ls);
        paste(g, PC[1], p1x - 10, p1.foot - 15 - pop1, flip1, ink);
        if (!sq && !drag && dip1 === 0) { const mx = p1x + 9, my = p1.foot - 6; for (let j = 0; j < len; j++) put(g, mx + j, my + (j >> 1), strawC[j & 1]); }
        // P2: roams and popcorns
        let p2xDraw = p2.x;
        if (count >= 3) {
          const u2 = fr((t + off2) / 7) * 7, pop = u2 > 5.2 && u2 < 5.75, wan = Math.sin((t + off2) * 0.35) * 5;
          const tapPop = sq && last > 0.2 && last < 0.95 ? Math.round(Math.sin((last - 0.2) / 0.75 * Math.PI) * 6) : 0;
          const up = tapPop || (pop ? Math.round(Math.sin((u2 - 5.2) / 0.55 * Math.PI) * 5) : 0);
          const dir2 = drag ? (dmx < p2.x ? -1 : 1) : Math.cos((t + off2) * 0.35) > 0 ? 1 : -1;
          const o2 = { kick: pop || tapPop > 1, up: sq || drag ? 1 : 0, mouth: sq || drag, dip: !sq && !drag && !pop && fr(t * 0.4) < 0.4 ? 2 : 0, blink: fr(t / 4.1) < 0.04 };
          const x2 = drag ? Math.round(cl(p2.x + (dmx - p2.x) * 0.45, 22, 43)) : Math.round(p2.x + wan);
          p2xDraw = x2;
          shadow(g, x2 + 0.5, p2.foot, 7 - up * 0.5, 1.4, C.shade, 0.4);
          const flip2 = (pop && (u2 - 5.2) > 0.27 ? -dir2 : dir2) < 0;
          cavy(PC[2], o2, cols[2], 3 + seed, flip2 ? -ls : ls);
          paste(g, PC[2], x2 - 10, p2.foot - 15 - up, flip2, ink);
        }
        // rare 4th baby guinea pig pup!
        if (count === 4) {
          const px4 = Math.round(23 + Math.sin(t * 1.1 + seed) * 3), py4 = wallBot + 17 - (sq ? Math.round(Math.abs(Math.sin(last * 8)) * 3) : 0);
          K.ell(g, px4, py4 - 2, 3.8, 2.5, cols[0][0][1]);
          put(g, px4 - 2, py4 - 2, cols[0][1][1]); put(g, px4 + 2, py4 - 3, ink); put(g, px4 + 3, py4 - 2, hx('#8a4a4a'));
        }
        // flying hay bits on tap
        for (const hb of hayBits) {
          const age = t - hb.t0; if (age < 0 || age > 0.9) continue;
          put(g, Math.round(hb.x + hb.vx * age), Math.round(hb.y + hb.vy * age + 18 * age * age), strawC[0]);
        }
        // squeak marks on tap or rhythmic pulses while rustling greens on drag
        if ((sq && (Math.floor(last * 5) & 1) === 0) || (drag && (Math.floor(t * 4) & 1) === 0)) {
          const heads = [[x0 + (dir0 < 0 ? -6 : 6), f0 - 12, x0 < dX + 2], [p1x + (flip1 ? -6 : 6), p1.foot - 12, true]];
          if (count >= 3) heads.push([p2xDraw + 6, p2.foot - 12, true]);
          for (const [hx1, hy1, vis] of heads) if (vis) for (const [dx, dy, ex, ey] of [[-1, -3, 0, -1], [2, -2, 1, -1], [3, 0, 1, 0]]) for (let j = 0; j < 3; j++) put(g, Math.round(hx1 + dx + ex * j), Math.round(hy1 + dy + ey * j), markC);
        }
        if (drag) {
          const mx = Math.round(dmx), my = Math.round(dmy);
          K.ell(g, mx, my, 3, 2.2, (x, y, nx, ny) => (ny < -0.2 ? greens[2] : greens[1]));
          put(g, mx, my + 2, greens[0]);
        }
        // Rare Find overlays on Guinea Pigs
        if (rf.tier === 1) {
          // Rare · Flower Crown woven with daisies & buttercups resting on P1's head
          const fcx = p1x + (flip1 ? -4 : 4), fcy = p1.foot - 12 - pop1;
          rect(g, fcx - 3, fcy - 1, 7, 2, hx('#3a8442'));
          put(g, fcx - 2, fcy - 1, hx('#fff4cc')); put(g, fcx, fcy - 2, hx('#ffd438')); put(g, fcx + 2, fcy - 1, hx('#f48aa4'));
          if ((Math.floor(t * 5) % 4) === 0) put(g, fcx, fcy - 3, hx('#ffffff'));
        } else if (rf.tier === 2) {
          // Secret · Curious Duckling waddling briskly across the front hay
          const dux = Math.round(8 + 32 * (0.5 + 0.5 * Math.sin(t * 0.55)));
          const duy = n - 5 - (Math.floor(t * 6) & 1), ddir = Math.cos(t * 0.55) >= 0 ? 1 : -1;
          rect(g, dux - 3, duy - 3, 7, 5, ink);
          rect(g, dux - 2, duy - 1, 5, 2, hx('#f8d238'));
          rect(g, dux + (ddir > 0 ? 0 : -2), duy - 3, 3, 2, hx('#ffe664'));
          put(g, dux + ddir * 2, duy - 3, ink); // eye
          put(g, dux + ddir * 3, duy - 2, hx('#ee7628')); // orange bill
          put(g, dux - 1, duy + 1, hx('#ee7628')); put(g, dux + 1, duy + 1, hx('#ee7628')); // feet
        }
        if (mirror) for (let y = 0; y < n; y++) d.subarray(y * n, y * n + n).reverse();
      };
    },
  });
})();

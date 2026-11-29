// Daily issue: from collections-replacements/lab/public/js/p74-trinkets.js (server/tools/import-daily-issue.mjs), its counted pieces only
// Set 4 · Trinkets: small, light things that move in the air or tick in the hand, drawn close in chunky cells.
// Uses the U.K4 kit from p31-cartography.
(function () {
  'use strict';
  const Math = window.Math;
  const P = window.Proto, U = P.U, X = U.X, K = U.K4, WHITE = 0xffffffff;
  const add = def => P.addPixel(Object.assign({ set: 4, fam: 'Trinkets' }, def));
  const T = (g, k, v) => (g.trait ? g.trait(k, v) : v);
  const { mixPk: mix, shade, put, rect } = X;
  const hx = K.hx, TAU = Math.PI * 2;
  const ramp = s => s.trim().split(/\s+/).map(hx);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const wrapA = a => { a %= TAU; if (a > Math.PI) a -= TAU; if (a < -Math.PI) a += TAU; return a; };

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
  // Neighbour-decorrelated weighted roll (preserves g.home's signature look; pass home=null for legendaries).
  const wroll = (g, R, home, opts) => {
    const u = ((R() * 7919 + R() * 104729) % 1 + 1) % 1;
    let s = 0; for (const o of opts) s += o[1];
    let r = u * s, pick = opts[0][0];
    for (const o of opts) { r -= o[1]; if (r < 0) { pick = o[0]; break; } }
    return (g && g.home && home !== null) ? home : pick;
  };
  const lpick = (LR, opts) => wroll(null, LR, null, opts);
  const star4 = (g, x, y, a, c, core = WHITE) => {
    x = Math.round(x); y = Math.round(y);
    for (let q = 1; q <= a; q++) { put(g, x + q, y, c); put(g, x - q, y, c); put(g, x, y + q, c); put(g, x, y - q, c); }
    put(g, x, y, core);
  };
  // Tiny 4x5 musical note glyph for chime strikes
  const drawNote = (g, x, y, c, sh) => {
    x = Math.round(x); y = Math.round(y);
    put(g, x + 1, y + 1, sh); put(g, x, y, c); put(g, x + 1, y, c);
    put(g, x + 1, y - 1, c); put(g, x + 1, y - 2, c); put(g, x + 1, y - 3, c); put(g, x + 2, y - 2, c);
  };

  // ================================================================ 1. WIND CHIMES
  // Light line (standard): sun or moon/lantern from the open side lights the chimes' key column and beam face;
  // garden behind is hazed toward the sky. Tube glints, knock sparks and sound arcs are the brightest points.
  const CHIME_ATMO = {
    Sunny: {
      sky: ramp('#72acda #92c4e6 #b6daee'), far: ramp('#3e6856 #548064 #709c74 #92b886'),
      lawn: ramp('#4c7842 #628e4c #7ca658'), sun: hx('#fff4cc'), ink: hx('#1a1826'), dark: false,
    },
    Golden: {
      sky: ramp('#b86862 #dc906e #f4be86'), far: ramp('#4c4232 #66583e #86724c #ac905e'),
      lawn: ramp('#5a582e #746c36 #928242'), sun: hx('#ffe29c'), ink: hx('#241420'), dark: false,
    },
    'Misty Dawn': {
      sky: ramp('#88a6c8 #b0c2d8 #dfc8d4'), far: ramp('#4a6670 #648288 #84a0a4 #a8bec0'),
      lawn: ramp('#547a66 #6a9276 #84aa88'), sun: hx('#fff2e4'), ink: hx('#1c2030'), dark: false,
    },
    Moonlit: {
      sky: ramp('#080d24 #111a3c #1d2956'), far: ramp('#0c1728 #142438 #20344a #2e4860'),
      lawn: ramp('#0d1c24 #152b30 #1f3c3e'), sun: hx('#ffd88a'), ink: hx('#060814'), dark: true,
    },
    Rainy: {
      sky: ramp('#3e5266 #546c80 #728a9c'), far: ramp('#243c38 #345048 #48685c #628274'),
      lawn: ramp('#2c4a38 #3c5e44 #4e7452'), sun: hx('#d8e8f4'), ink: hx('#121a24'), dark: false,
    },
    'Cherry Breeze': {
      sky: ramp('#6ea6dc #94c2e8 #c4def4'), far: ramp('#486864 #628478 #82a290 #a6bfa8'),
      lawn: ramp('#52804e #6a9858 #86b268'), sun: hx('#fff6dc'), ink: hx('#221828'), dark: false,
    },
  };
  const CHIME_METALS = {
    Silver: ramp('#2a2e38 #525c6c #8090a2 #b6c6d4 #f4f9fe'),
    Brass: ramp('#3a220e #704c18 #aa8432 #dcb864 #fff5d0'),
    Copper: ramp('#3a1410 #7e3422 #b8663e #e2a47a #fee6d0'),
    Bamboo: ramp('#2e3016 #5e5a28 #94864a #c8b284 #f6e8cc'),
    'Sea Glass': ramp('#183c48 #2c6c78 #4ca2a8 #8cd4d2 #e4fcf8'),
  };
  const CHIME_WOOD = ramp('#2a1a14 #4a2e20 #6e4830 #926642 #b88858');
  const DRIFT_WOOD = ramp('#2c2826 #524a44 #7c7268 #a89e92 #d4ccc0');
  const ACCENT_COLS = {
    'Rose Petals': [hx('#cc5270'), hx('#f094a8')],
    Lavender: [hx('#8268b8'), hx('#b49ee0')],
    Marigold: [hx('#dc862c'), hx('#f6be58')],
    Fireflies: [hx('#e8b848'), hx('#fff49c')],
    Dragonfly: [hx('#3298c8'), hx('#92e4f8')],
    Hummingbird: [hx('#228474'), hx('#e85c78')],
  };

  function makeChimesCrystal(leg, g) {
    const { n, d } = g, s = n / 50, LR = leg.R;
    const crysK = lpick(LR, [['Amethyst', 26], ['Aquamarine', 26], ['Rose Quartz', 24], ['Citrine', 24]]);
    const cavK = lpick(LR, [['Grotto Pool', 36], ['Geode Arch', 34], ['Abyssal Shaft', 30]]);
    const resK = lpick(LR, [['Harmonic Rings', 36], ['Prism Rays', 34], ['Floating Shards', 30]]);
    T(g, 'Crystal', crysK); T(g, 'Cavern', cavK); T(g, 'Resonance', resK);

    const CRYS = {
      Amethyst: { c: ramp('#241246 #52288a #8a4cd0 #c488f8 #f8e4ff'), bg: ramp('#09071a #120e2e #1e1848'), rock: ramp('#141028 #241e40 #38305a'), glow: hx('#d89cff'), spark: hx('#ffe4ff') },
      Aquamarine: { c: ramp('#0c2840 #1a587c #3698b8 #7cdaf0 #e6fcff'), bg: ramp('#060f1e #0c1c34 #162e4c'), rock: ramp('#0e1c2e #1c3048 #2e4866'), glow: hx('#78e8ff'), spark: hx('#e8ffff') },
      'Rose Quartz': { c: ramp('#3c1228 #7a2850 #c05282 #ee92b8 #ffe8f2'), bg: ramp('#140814 #241024 #381834'), rock: ramp('#241222 #3a1e34 #542e4a'), glow: hx('#ff9ec8'), spark: hx('#fff0f6') },
      Citrine: { c: ramp('#3c2008 #7c4410 #c47c22 #f2be56 #fff6cc'), bg: ramp('#120c08 #22160e #362414'), rock: ramp('#241810 #3a281a #543c28'), glow: hx('#ffd86e'), spark: hx('#fff8d8') },
    }[crysK];
    const ink = CRYS.bg[0], seed = LR.int(1, 1e6), dir = LR.sign();
    const cx = Math.round(n * LR.range(0.46, 0.54));
    const N = LR.pick([5, 6, 7]);
    const rr = 11 * s, rc = 3.2 * s, rt = 1.8 * s;
    const ringY = Math.round(12 * s), topY = ringY + Math.round(3 * s), hc = Math.round(10 * s), clY = topY + hc;
    const waterY = cavK === 'Grotto Pool' ? Math.round(n * 0.78) : n;

    // Static cavern background
    const bg = { n, d: new Uint32Array(n * n) };
    K.bands(bg, 0, n, CRYS.bg);
    if (cavK === 'Abyssal Shaft') {
      // Diagonal moonbeam shaft slicing behind the chimes
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        const u = (x - (cx + (y - n * 0.35) * 0.45 * dir)) / (11 * s);
        if (Math.abs(u) < 1) bg.d[y * n + x] = mix(bg.d[y * n + x], CRYS.glow, (1 - Math.abs(u)) * 0.24);
      }
    }
    K.glow(bg, cx, topY + 9 * s, n * 0.52, CRYS.glow, 4, 0.22);
    // Stalactites overhead
    const stalH = new Float32Array(n);
    for (let x = 0; x < n; x++) {
      let h = 4.5 + 2.5 * Math.sin(x * 0.22 + seed) + 2.2 * Math.sin(x * 0.57 + seed * 2);
      if (cavK === 'Geode Arch') h += Math.pow(Math.abs(x / n - 0.5) * 2, 2.2) * 14;
      stalH[x] = clamp(h * s, 2, 18 * s);
      for (let y = 0; y < stalH[x]; y++) {
        const edge = y >= stalH[x] - 1.2;
        bg.d[y * n + x] = edge ? CRYS.rock[2] : y > stalH[x] * 0.55 ? CRYS.rock[1] : CRYS.rock[0];
      }
      if (stalH[x] < n - 1) bg.d[Math.floor(stalH[x]) * n + x] = ink;
    }
    // Geode walls framing sides
    if (cavK === 'Geode Arch') {
      for (let y = 0; y < n; y++) for (let side of [-1, 1]) {
        const w = Math.round((3.5 + 3.5 * Math.sin(y * 0.16 + side + seed) + (y / n) * 5) * s);
        for (let q = 0; q < w; q++) {
          const x = side < 0 ? q : n - 1 - q;
          if (x < 0 || x >= n) continue;
          const rim = q >= w - 1;
          bg.d[y * n + x] = rim ? CRYS.c[2] : q > w - 3 ? CRYS.rock[2] : CRYS.rock[0];
        }
      }
    }
    // Embedded glowing wall crystals
    for (let k = 0; k < 6; k++) {
      const gx = k < 3 ? LR.range(2, 10) : LR.range(n - 10, n - 2);
      const gy = LR.range(12, Math.min(waterY - 4, n - 8));
      put(bg, gx, gy, CRYS.c[4]); put(bg, gx + 1, gy, CRYS.c[3]); put(bg, gx, gy + 1, CRYS.c[2]);
    }
    // Underground pool base
    if (cavK === 'Grotto Pool') {
      for (let y = waterY; y < n; y++) for (let x = 0; x < n; x++) {
        const band = Math.floor((y - waterY) / 3) & 1;
        bg.d[y * n + x] = band ? mix(CRYS.bg[1], CRYS.c[1], 0.35) : mix(CRYS.bg[0], CRYS.c[0], 0.4);
      }
      for (let x = 0; x < n; x++) bg.d[waterY * n + x] = mix(CRYS.glow, CRYS.bg[2], 0.55);
    }
    // Silver anchor crown & filament
    const anchorY = Math.max(3, Math.round(stalH[cx]));
    const cord = CRYS.c[2];
    X.line(bg, cx, anchorY, cx, ringY - 1, CRYS.c[3]);
    K.ell(bg, cx + 0.5, ringY + 0.5, rr + 2 * s, 2.5 * s, ink);
    K.ell(bg, cx + 0.5, ringY, rr + 1.2 * s, 1.8 * s, (x, y, nx, ny) => (ny < 0 ? CRYS.c[3] : CRYS.c[1]));

    // Crystal prism tubes arranged neatly in a wide spread
    const tubes = [];
    for (let i = 0; i < N; i++) {
      const frac = N === 1 ? 0.5 : i / (N - 1);
      const qx = (frac - 0.5) * 2 * rr;
      const qz = Math.sin(frac * Math.PI) * 3.5 * s * (i % 2 ? 1 : -1);
      const L = (12 + 8 * Math.sin(frac * Math.PI) + (i % 2 ? 2 : 0)) * s;
      tubes.push({ qx, qz, top: topY + Math.round(Math.abs(frac - 0.5) * 2 * s), L, k: (TAU * (0.9 - 0.25 * frac)) ** 2, px: 0, pz: 0, vx: 0, vz: 0, last: -9, flash: -9, tp: LR.range(0, TAU) });
    }
    const cl = { px: 0, pz: 0, vx: 0, vz: 0, k: (TAU * 0.55) ** 2 };
    const strikes = [], motes = [], tapG = [];
    for (let k = 0; k < 10; k++) motes.push({ x: LR.range(2, n - 2), y: LR.range(6, waterY - 2), ph: LR.range(0, TAU), sp: LR.range(0.6, 1.5) });
    let pc = 0, sailA = LR.range(0, TAU), dragPrevX = -1, tapCnt = 0;

    function step(t, h) {
      let W = 0.22 + 0.14 * Math.sin(t * 0.7 + seed), sg = dir;
      for (const gp of tapG) { const u = (t - gp.t0) / 2.2; if (u > 0 && u < 1) { const e = Math.sin(Math.PI * u) ** 2 * 1.2; if (e > W) { W = e; sg = gp.sg; } } }
      const wx = sg * W * (1 + 0.4 * Math.sin(t * 2.4)) * s, wz = W * 0.7 * Math.sin(t * 1.9 + seed) * s;
      for (const tb of tubes) {
        tb.vx += (-tb.k * tb.px - 0.8 * tb.vx + tb.k * wx * 0.65) * h;
        tb.vz += (-tb.k * tb.pz - 0.8 * tb.vz + tb.k * wz * 0.65) * h;
        tb.px = clamp(tb.px + tb.vx * h, -5 * s, 5 * s);
        tb.pz = clamp(tb.pz + tb.vz * h, -4 * s, 4 * s);
      }
      cl.vx += (-cl.k * cl.px - 0.85 * cl.vx + cl.k * wx * 6.5) * h;
      cl.vz += (-cl.k * cl.pz - 0.85 * cl.vz + cl.k * wz * 6.5) * h;
      cl.px = clamp(cl.px + cl.vx * h, -rr * 0.8, rr * 0.8);
      cl.pz = clamp(cl.pz + cl.vz * h, -5 * s, 5 * s);
      for (let i = 0; i < tubes.length; i++) {
        const tb = tubes[i], dx = tb.qx + tb.px - cl.px, dz = tb.qz + tb.pz - cl.pz, dist = Math.hypot(dx, dz) || 1e-6;
        if (dist < rc + rt) {
          const nx = dx / dist, nz = dz / dist, vr = (cl.vx - tb.vx) * nx + (cl.vz - tb.vz) * nz;
          if (vr > 0) {
            cl.vx -= vr * 1.1 * nx; tb.vx += vr * 0.6 * nx;
            if (vr > 1.8 * s && t - tb.last > 0.25) { tb.last = t; tb.flash = t; strikes.push({ i, t0: t, x: cx + tb.qx + tb.px, y: clY }); }
          }
        }
      }
      sailA += (0.8 + 2.5 * W) * sg * h;
    }
    for (let k = 0; k < 24; k++) step(-2 + k / 12, 1 / 12);
    strikes.length = 0;
    const Lr = K.layer(n);

    return (t, dt) => {
      for (const tp of g.input.taps()) {
        tapCnt++;
        const tx = tp.x * n, ty = tp.y * n;
        tapG.push({ t0: t, sg: tx < cx ? 1 : -1 }); if (tapG.length > 4) tapG.shift();
        let best = 0, bd = 999;
        for (let i = 0; i < tubes.length; i++) { const dd = Math.abs(cx + tubes[i].qx + tubes[i].px - tx); if (dd < bd) { bd = dd; best = i; } }
        const tb = tubes[best]; tb.vx += (tx < cx + tb.qx ? 1 : -1) * 18 * s; tb.flash = t; tb.last = t;
        strikes.push({ i: best, t0: t, x: cx + tb.qx + tb.px, y: clamp(ty, tb.top + 2, tb.top + tb.L - 2) });
      }
      if (g.input.down && g.input.inside) {
        const mx = g.input.x * n, my = g.input.y * n;
        cl.vx += clamp((mx - (cx + cl.px)) * 1.4, -22, 22) * dt;
        for (let i = 0; i < tubes.length; i++) {
          const tb = tubes[i], tx = cx + tb.qx + tb.px;
          if (Math.abs(mx - tx) < 3 * s && my >= tb.top - 2 && my <= tb.top + tb.L + 2 && t - tb.last > 0.16) {
            tb.vx += (dragPrevX >= 0 && mx >= dragPrevX ? 1 : -1) * 16 * s;
            tb.flash = t; tb.last = t;
            strikes.push({ i, t0: t, x: tx, y: my });
          }
        }
        dragPrevX = mx;
      } else dragPrevX = -1;

      const sub = 3, h = Math.min(0.1, dt) / sub;
      for (let k = 0; k < sub; k++) step(t - dt + (k + 1) * h, h);
      pc = t;
      d.set(bg.d);

      // Ambient drifting crystal motes
      for (const m of motes) {
        const mx = (m.x + Math.sin(t * m.sp + m.ph) * 2.5 + n) % n;
        const my = ((m.y - t * m.sp * 1.8) % (waterY - 4) + (waterY - 4)) % (waterY - 4) + 3;
        const tw = Math.sin(t * 4 + m.ph) > 0.2;
        put(g, mx, my, tw ? CRYS.spark : CRYS.c[3]);
      }

      // Draw faceted crystal prisms
      for (let i = 0; i < tubes.length; i++) {
        const tb = tubes[i], x0 = cx + tb.qx, lean = tb.px / hc, ring = pc - tb.flash < 0.35;
        X.line(g, cx + tb.qx * 0.95, ringY + 1, x0 + tb.px * 0.12, tb.top, cord);
        const pulse = 0.5 + 0.5 * Math.sin(t * 2.6 + tb.tp);
        for (let y = tb.top; y < tb.top + tb.L; y++) {
          const v = (y - tb.top) / tb.L;
          const xc = x0 + tb.px * 0.12 + lean * (y - tb.top);
          // Pointed crystal tip at top and bottom
          const tip = v < 0.14 ? v / 0.14 : v > 0.82 ? (1 - v) / 0.18 : 1;
          const hw = Math.max(0.6, 1.8 * s * tip);
          for (let x = Math.round(xc - hw); x <= Math.round(xc + hw); x++) {
            const u = (x - xc) / Math.max(0.5, hw);
            let c = ring ? CRYS.c[4] : u < -0.25 ? CRYS.c[3] : u < 0.35 ? (pulse > 0.65 && Math.abs(v - 0.45) < 0.2 ? CRYS.c[4] : CRYS.c[2]) : CRYS.c[1];
            put(Lr, x, y, c);
          }
        }
        K.commit(g, Lr, ink);
      }

      // Floating glowing geode clapper & crystal pendant sail
      const clx = cx + cl.px, sailY = clY + 7 * s;
      X.line(g, cx, ringY + 1, clx, clY, cord);
      X.line(g, clx, clY + 1, clx + cl.px * 0.2, sailY, cord);
      K.ell(Lr, clx, clY, 2.3 * s, 2.3 * s, (x, y, nx, ny) => (nx * nx + ny * ny < 0.3 ? WHITE : CRYS.c[3]));
      // Diamond crystal sail rotating
      const sx = clx + cl.px * 0.2, wf = Math.max(0.25, Math.abs(Math.cos(sailA)));
      for (let dy = 0; dy < 9 * s; dy++) {
        const v = dy / (9 * s), hw = (1 - Math.abs(v * 2 - 1)) * 3.5 * s * wf;
        for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
          put(Lr, sx + dx, sailY + dy, dx < 0 ? CRYS.c[4] : CRYS.c[2]);
        }
      }
      K.commit(g, Lr, ink);

      // Grotto pool shimmering reflections
      if (cavK === 'Grotto Pool') {
        for (let y = waterY + 1; y < n; y++) {
          const ry = Math.max(4, waterY - (y - waterY) * 2);
          const sh = Math.round(Math.sin(t * 3.5 + y * 0.7) * 1.4);
          for (let x = 2; x < n - 2; x++) {
            const src = d[ry * n + clamp(x + sh, 0, n - 1)];
            if (src === CRYS.c[4] || src === CRYS.c[3] || src === CRYS.spark || src === WHITE) {
              d[y * n + x] = mix(d[y * n + x], CRYS.glow, 0.45);
            }
          }
        }
      }

      // Resonance strikes
      for (let k = strikes.length - 1; k >= 0; k--) {
        const st = strikes[k], age = t - st.t0;
        if (age > 0.65 || age < 0) { strikes.splice(k, 1); continue; }
        const rad = (2 + age * 18) * s, fade = 1 - age / 0.65;
        if (age < 0.2) star4(g, st.x, st.y, 2, CRYS.spark, WHITE);
        if (resK === 'Prism Rays') {
          for (let a = 0; a < 6; a++) {
            const ang = a * TAU / 6 + age * 0.6;
            const x1 = st.x + Math.cos(ang) * rad * 0.4, y1 = st.y + Math.sin(ang) * rad * 0.4;
            const x2 = st.x + Math.cos(ang) * rad, y2 = st.y + Math.sin(ang) * rad;
            X.line(g, x1, y1, x2, y2, (x, y) => { if (x >= 0 && y >= 0 && x < n && y < n) d[y * n + x] = mix(d[y * n + x], CRYS.spark, fade * 0.8); });
          }
        } else if (resK === 'Floating Shards') {
          for (let a = 0; a < 8; a++) {
            const ang = a * TAU / 8 + st.i;
            const px = st.x + Math.cos(ang) * rad * 0.85, py = st.y + Math.sin(ang) * rad * 0.65 - age * 5 * s;
            put(g, px, py, fade > 0.4 ? CRYS.spark : CRYS.c[3]);
          }
        } else {
          for (let a = 0; a < 20; a++) {
            const ang = a * TAU / 20, px = Math.round(st.x + Math.cos(ang) * rad), py = Math.round(st.y + Math.sin(ang) * rad);
            if (px >= 0 && py >= 0 && px < n && py < n) d[py * n + px] = mix(d[py * n + px], CRYS.glow, fade * 0.85);
          }
        }
      }
      // Drag breeze sparkles
      if (g.input.down && g.input.inside) star4(g, g.input.x * n, g.input.y * n, 1, CRYS.spark, WHITE);
    };
  }

  function makeChimesFurin(leg, g) {
    const { n, d } = g, s = n / 50, LR = leg.R;
    const wbK = lpick(LR, [['Twilight Indigo', 26], ['Vermilion Sunset', 26], ['Mist Celadon', 24], ['Moonlit Pine', 24]]);
    const motK = lpick(LR, [['Goldfish', 26], ['Wave', 26], ['Maple', 24], ['Crane', 24]]);
    const layK = lpick(LR, [['Triple Shrine', 36], ['Twin Bells', 34], ['Lantern Eave', 30]]);
    T(g, 'Woodblock', wbK); T(g, 'Motif', motK); T(g, 'Layout', layK);

    const WB = {
      'Twilight Indigo': { sky: ramp('#1e3258 #36527c #6a86a8 #c8c4b4'), hill: ramp('#182844 #2a3e60'), paper: hx('#efe4cc'), eave: ramp('#4a1414 #84201c #bc362a'), strip: ramp('#d8caa8 #f2e8d0'), ink: hx('#121828'), acc: hx('#e04c38') },
      'Vermilion Sunset': { sky: ramp('#c24a36 #e07c52 #f2b47c #f6dfb4'), hill: ramp('#4c2632 #743a44'), paper: hx('#f6e8cc'), eave: ramp('#28141c #4c2026 #783034'), strip: ramp('#e8d4b0 #fcf0d8'), ink: hx('#1c1018'), acc: hx('#28548a') },
      'Mist Celadon': { sky: ramp('#628a86 #8cb0a8 #bad2c8 #e4ece4'), hill: ramp('#2a484c #406668'), paper: hx('#f0ece0'), eave: ramp('#4c1816 #882620 #be3c30'), strip: ramp('#dce6dc #f4f8f0'), ink: hx('#162428'), acc: hx('#d44838') },
      'Moonlit Pine': { sky: ramp('#101c34 #1e3252 #345072 #627e96'), hill: ramp('#0c1826 #182a3c'), paper: hx('#f4ead0'), eave: ramp('#3c1214 #6c1e1c #a02e26'), strip: ramp('#d6d4c8 #f2eee0'), ink: hx('#0a101e'), acc: hx('#e8b848') },
    }[wbK];
    const MOT_C = { Goldfish: hx('#e44830'), Wave: hx('#2a5a98'), Maple: hx('#c83824'), Crane: hx('#f2ede0') }[motK];
    const ink = WB.ink, seed = LR.int(1, 1e6), dir = LR.sign();

    // Precompute woodblock background with washi grain, flat hill bands, sun/moon disc, shrine eave
    const bg = { n, d: new Uint32Array(n * n) };
    K.bands(bg, 0, Math.round(n * 0.72), WB.sky);
    // Washi paper horizontal fibre grain
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      if (K.hash(x >> 2, y, 31) < 0.14) bg.d[y * n + x] = mix(bg.d[y * n + x], WB.paper, 0.14);
    }
    // Woodblock sun or moon disc
    const discX = dir > 0 ? n * 0.78 : n * 0.22, discY = n * 0.34;
    K.ell(bg, discX, discY, 5.5 * s, 5.5 * s, wbK === 'Vermilion Sunset' ? hx('#fff4d4') : WB.paper);
    // Stylized woodblock cloud bands
    const cy1 = Math.round(n * 0.25);
    for (let x = 0; x < n; x++) {
      const cw = Math.sin(x * 0.14 + seed) * 2 + Math.sin(x * 0.31) * 1.2;
      if (cw > 0.6) for (let dy = 0; dy < 3; dy++) put(bg, x, cy1 + dy, mix(WB.paper, WB.sky[2], 0.35));
    }
    // Layered woodblock mountains
    const hy = Math.round(n * 0.68);
    for (let x = 0; x < n; x++) {
      const h1 = hy - Math.round((4 + 5 * Math.sin(x * 0.09 + seed) + 2.5 * Math.sin(x * 0.21)) * s);
      const h2 = hy + Math.round((4 + 3 * Math.sin(x * 0.13 + seed * 2)) * s);
      for (let y = Math.max(0, h1); y < n; y++) bg.d[y * n + x] = y >= h2 ? WB.hill[0] : WB.hill[1];
      put(bg, x, h1, ink); put(bg, x, h2, ink);
    }
    // Vermilion lacquered shrine eave across top
    const eaveH = Math.round(7 * s);
    for (let y = 0; y < eaveH; y++) for (let x = 0; x < n; x++) {
      const tile = y < 3 * s && (x % Math.round(5 * s) === 0);
      bg.d[y * n + x] = y === eaveH - 1 ? ink : tile ? WB.eave[0] : y < 3 * s ? WB.eave[2] : WB.eave[1];
    }
    // Optional paper shrine lantern tucked under the corner of the eave
    if (layK === 'Lantern Eave') {
      const lx = dir > 0 ? n - 8 * s : 8 * s, ly = eaveH + 6 * s;
      K.glow(bg, lx, ly, 12 * s, hx('#ffb858'), 4, 0.28);
      X.line(bg, lx, eaveH, lx, ly - 4 * s, ink);
      K.ell(bg, lx, ly, 4.2 * s, 5.2 * s, ink);
      K.ell(bg, lx, ly, 3.4 * s, 4.4 * s, (x, y, nx, ny) => (Math.abs(ny) > 0.7 ? WB.eave[0] : Math.abs(ny * 4 - Math.round(ny * 4)) < 0.18 ? hx('#d86030') : hx('#ffce74')));
    }

    // Furin bells layout
    const bellDefs = layK === 'Twin Bells'
      ? [{ x: n * 0.36, y: eaveH + 9 * s, r: 6.2 * s, sl: 17 * s }, { x: n * 0.66, y: eaveH + 12 * s, r: 5.2 * s, sl: 15 * s }]
      : layK === 'Lantern Eave'
        ? [{ x: dir > 0 ? n * 0.36 : n * 0.64, y: eaveH + 9 * s, r: 6.8 * s, sl: 18 * s }, { x: dir > 0 ? n * 0.60 : n * 0.40, y: eaveH + 13 * s, r: 4.8 * s, sl: 14 * s }]
        : [{ x: n * 0.5, y: eaveH + 9 * s, r: 6.5 * s, sl: 18 * s }, { x: n * 0.23, y: eaveH + 13 * s, r: 4.5 * s, sl: 14 * s }, { x: n * 0.77, y: eaveH + 13 * s, r: 4.5 * s, sl: 14 * s }];
    const bells = bellDefs.map((b, i) => ({ ...b, ang: 0, vel: 0, flash: -9, ph: LR.range(0, TAU), id: i }));
    const ripples = [], tapG = [];
    const Lr = K.layer(n), cord = hx('#c83228');

    return (t, dt) => {
      for (const tp of g.input.taps()) {
        const tx = tp.x * n, ty = tp.y * n;
        tapG.push({ t0: t, sg: tx < n * 0.5 ? 1 : -1 }); if (tapG.length > 4) tapG.shift();
        for (const b of bells) {
          const dist = Math.hypot(tx - b.x, ty - b.y);
          b.vel += (tx < b.x ? 1 : -1) * (dist < b.r * 2 ? 3.2 : 1.8);
          if (dist < b.r * 2.2) { b.flash = t; ripples.push({ x: b.x, y: b.y, t0: t }); }
        }
        ripples.push({ x: tx, y: ty, t0: t });
      }
      let dragW = 0;
      if (g.input.down && g.input.inside) {
        const mx = g.input.x * n, my = g.input.y * n;
        dragW = clamp((mx - n * 0.5) / (n * 0.4), -1.4, 1.4);
        for (const b of bells) {
          if (Math.hypot(mx - b.x, my - b.y) < b.r + 4 && t - b.flash > 0.22) {
            b.flash = t; b.vel += (mx < b.x ? 2.8 : -2.8);
            ripples.push({ x: b.x, y: b.y, t0: t });
          }
        }
      }
      let gust = 0.25 * dir + 0.18 * Math.sin(t * 0.9 + seed) + dragW;
      for (const gp of tapG) { const u = (t - gp.t0) / 2.0; if (u > 0 && u < 1) gust += Math.sin(Math.PI * u) ** 2 * 1.4 * gp.sg; }
      const h = Math.min(0.08, dt);
      for (const b of bells) {
        b.vel += (-9 * b.ang - 1.4 * b.vel + gust * 4.5 + Math.sin(t * 2.2 + b.ph) * 0.8) * h;
        b.ang = clamp(b.ang + b.vel * h, -0.55, 0.55);
        if (Math.abs(b.vel) > 1.7 && t - b.flash > 0.5) { b.flash = t; ripples.push({ x: b.x, y: b.y + b.r * 0.5, t0: t }); }
      }

      d.set(bg.d);
      // Draw each furin glass bell + fluttering tanzaku paper strip
      for (const b of bells) {
        const bx = b.x + Math.sin(b.ang) * 4 * s, by = b.y;
        X.line(g, b.x, eaveH, bx, by - b.r, cord);
        // Fluttering tanzaku paper strip below the bell
        const stTop = by + b.r + 1, stW = Math.max(3, Math.round(b.r * 0.55));
        for (let k = 0; k < b.sl; k++) {
          const u = k / b.sl;
          const swx = bx + Math.sin(b.ang) * (2 + u * 8) * s + Math.sin(t * 4.2 - u * 4.2 + b.ph) * (1.2 + u * 2.8) * s + gust * u * 3.5 * s;
          const sy = stTop + k;
          if (sy >= n) break;
          for (let dx = -Math.floor(stW / 2); dx <= Math.floor(stW / 2); dx++) {
            let c = dx < 0 ? WB.strip[1] : WB.strip[0];
            if (k < 2 || k > b.sl - 3) c = WB.acc;
            else if (dx === 0 && k % 3 === 1 && k > 3 && k < b.sl - 4) c = ink; // brush calligraphy strokes
            put(Lr, swx + dx, sy, c);
          }
        }
        // Glass furin dome (semi-transparent over woodblock sky, bold ink rim + painted motif)
        const r = b.r, ring = t - b.flash < 0.25;
        for (let y = Math.floor(by - r); y <= Math.ceil(by + r * 0.85); y++) {
          for (let x = Math.floor(bx - r); x <= Math.ceil(bx + r); x++) {
            if (x < 0 || y < 0 || x >= n || y >= n) continue;
            const nx = (x + 0.5 - bx) / r, ny = (y + 0.5 - by) / r, q = nx * nx + ny * ny;
            if (q > 1 || ny > 0.72) continue;
            const i = y * n + x;
            let c = mix(d[i], WB.paper, ring ? 0.58 : 0.34);
            if (q > 0.68) c = mix(c, WHITE, 0.45);
            // Painted motif inside the glass bell
            if (motK === 'Goldfish' && Math.hypot(nx - 0.05, ny - 0.15) < 0.36) c = MOT_C;
            else if (motK === 'Wave' && ny > 0.22 + 0.14 * Math.sin(nx * 6)) c = MOT_C;
            else if (motK === 'Maple' && (Math.abs(nx) + Math.abs(ny - 0.1) < 0.42)) c = MOT_C;
            else if (motK === 'Crane' && Math.abs(ny - 0.1 + Math.abs(nx) * 0.4) < 0.18 && Math.abs(nx) < 0.55) c = MOT_C;
            // Crisp specular window highlight
            if (nx > -0.62 && nx < -0.22 && ny > -0.58 && ny < -0.1) c = WHITE;
            put(Lr, x, y, c);
          }
        }
        // Little glass clapper bead at the rim
        put(Lr, bx + Math.sin(b.ang) * 2, by + r * 0.72, WB.acc);
        K.commit(g, Lr, ink);
      }

      // Ink-wash / gold-leaf sound ripples on strike
      for (let k = ripples.length - 1; k >= 0; k--) {
        const rp = ripples[k], age = t - rp.t0;
        if (age > 0.6 || age < 0) { ripples.splice(k, 1); continue; }
        const rad = (3 + age * 14) * s, fade = 1 - age / 0.6;
        for (let a = 0; a < 16; a++) {
          const ang = a * TAU / 16, px = Math.round(rp.x + Math.cos(ang) * rad), py = Math.round(rp.y + Math.sin(ang) * rad);
          if (px >= 0 && py >= 0 && px < n && py < n) d[py * n + px] = mix(d[py * n + px], hx('#ffe898'), fade * 0.8);
        }
      }
    };
  }

  function makeChimesAstral(leg, g) {
    const { n, d } = g, s = n / 50, LR = leg.R;
    const nebK = lpick(LR, [['Carina Gold', 26], ['Veil Violet', 26], ['Orion Cyan', 24], ['Rose Supernova', 24]]);
    const aliK = lpick(LR, [['Eclipse', 34], ['Crescent Crown', 34], ['Comet Tail', 32]]);
    const chmK = lpick(LR, [['Star Rods', 36], ['Planet Beads', 34], ['Prism Moons', 30]]);
    T(g, 'Nebula', nebK); T(g, 'Alignment', aliK); T(g, 'Chimes', chmK);

    const NEB = {
      'Carina Gold': { bg: ramp('#080818 #14122c #281e42'), cloud: hx('#b87438'), glow: hx('#ffd87a'), metal: ramp('#3c260c #7e561c #c49238 #f0ca6e #fff6d4'), acc: hx('#78c8f0') },
      'Veil Violet': { bg: ramp('#09071a #171034 #2a1c54'), cloud: hx('#7e46b8'), glow: hx('#e0a8ff'), metal: ramp('#2c283e #605c80 #9ca0c4 #d4daf0 #ffffff'), acc: hx('#ffd87a') },
      'Orion Cyan': { bg: ramp('#060c1c #0e1c38 #1a3058'), cloud: hx('#2e7ea4'), glow: hx('#8ef0ff'), metal: ramp('#382610 #7a5820 #be943c #ecc86e #fff6d8'), acc: hx('#ff9ec8') },
      'Rose Supernova': { bg: ramp('#120816 #241028 #3c183c'), cloud: hx('#b44472'), glow: hx('#ffa4c4'), metal: ramp('#3e2218 #804832 #c27c5c #eab494 #fff0e2'), acc: hx('#ffe28a') },
    }[nebK];
    const ink = NEB.bg[0], seed = LR.int(1, 1e6), M = NEB.metal;
    const cx = Math.round(n * 0.5), ringY = Math.round(13 * s), rr = 12 * s, clY = Math.round(28 * s);

    // Precompute cosmos background + nebula + stars + alignment feature
    const bg = { n, d: new Uint32Array(n * n) };
    K.bands(bg, 0, n, NEB.bg);
    // Diagonal sweeping nebula band
    const na = LR.range(-0.6, 0.6);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const u = ((x - n * 0.5) * Math.sin(na) + (y - n * 0.5) * Math.cos(na)) / (14 * s);
      const w = Math.sin(x * 0.16 + y * 0.11 + seed) * 0.5 + 0.5;
      const e = Math.max(0, 1 - Math.abs(u)) * w;
      if (e > 0.25) bg.d[y * n + x] = mix(bg.d[y * n + x], NEB.cloud, e > 0.6 ? 0.42 : 0.22);
    }
    if (aliK === 'Eclipse') {
      K.glow(bg, cx, ringY + 12 * s, 15 * s, NEB.glow, 4, 0.35);
      K.ell(bg, cx, ringY + 12 * s, 6.2 * s, 6.2 * s, NEB.glow);
      K.ell(bg, cx, ringY + 12 * s, 5.2 * s, 5.2 * s, NEB.bg[0]);
    } else if (aliK === 'Comet Tail') {
      const c0 = [n * 0.16, n * 0.22], c1 = [n * 0.85, n * 0.72];
      for (let q = 0; q < 24; q++) {
        const u = q / 23, px = c0[0] + (c1[0] - c0[0]) * u, py = c0[1] + (c1[1] - c0[1]) * u;
        K.glow(bg, px, py, (4 - u * 2.5) * s, NEB.glow, 2, (1 - u) * 0.28);
      }
      star4(bg, c0[0], c0[1], 2, NEB.glow, WHITE);
    }
    const stars = Array.from({ length: 28 }, (_, i) => ({ x: LR.int(1, n - 2), y: LR.int(1, n - 2), ph: LR.range(0, TAU), big: i < 6 }));
    for (const st of stars) put(bg, st.x, st.y, mix(NEB.glow, WHITE, st.big ? 0.7 : 0.35));

    // Ornate celestial astrolabe ring/crown at top
    X.line(bg, cx, 0, cx, ringY - 3 * s, M[3]);
    if (aliK === 'Crescent Crown') {
      K.ell(bg, cx, ringY - 4 * s, 6 * s, 6 * s, M[3]);
      K.ell(bg, cx, ringY - 6 * s, 5 * s, 5 * s, NEB.bg[0]);
    }
    K.ell(bg, cx, ringY + 0.5, rr + 2.5 * s, 3.2 * s, ink);
    K.ell(bg, cx, ringY, rr + 1.8 * s, 2.4 * s, (x, y, nx, ny) => (nx * nx + ny * ny < 0.45 ? 0 : ny < 0 ? M[4] : M[2]));
    star4(bg, cx, ringY - 2 * s, 2, M[4], WHITE);

    const N = 5;
    const tubes = [];
    for (let i = 0; i < N; i++) {
      const f = i / (N - 1), qx = (f - 0.5) * 2 * rr;
      const L = (12 + 7 * Math.sin(f * Math.PI)) * s;
      tubes.push({ qx, qz: (i % 2 ? 1 : -1) * 2.5 * s, top: ringY + 3 * s, L, px: 0, vx: 0, flash: -9, last: -9, ph: LR.range(0, TAU), col: i % 2 ? NEB.acc : M[3] });
    }
    const cl = { px: 0, vx: 0 }, waves = [], meteors = [];
    const Lr = K.layer(n);
    let sailA = 0, tapCnt = 0;

    return (t, dt) => {
      for (const tp of g.input.taps()) {
        tapCnt++;
        const tx = tp.x * n, ty = tp.y * n;
        for (const tb of tubes) {
          const dist = Math.abs(cx + tb.qx + tb.px - tx);
          tb.vx += (tx < cx + tb.qx ? 1 : -1) * (dist < 6 ? 18 : 9) * s;
          if (dist < 6) { tb.flash = t; tb.last = t; }
        }
        cl.vx += (tx < cx + cl.px ? 1 : -1) * 16 * s;
        waves.push({ x: tx, y: ty, t0: t });
        meteors.push({ x: tx, y: Math.max(2, ty - 6), vx: (K.hash(tapCnt, 1, seed) < 0.5 ? 1 : -1) * 28 * s, vy: 12 * s, t0: t });
      }
      if (g.input.down && g.input.inside) {
        const mx = g.input.x * n, my = g.input.y * n;
        cl.vx += clamp((mx - (cx + cl.px)) * 2.0, -24, 24) * dt;
        for (const tb of tubes) {
          if (Math.abs(mx - (cx + tb.qx + tb.px)) < 3 * s && my >= tb.top && my <= tb.top + tb.L && t - tb.last > 0.16) {
            tb.vx += (mx < cx + tb.qx ? 14 : -14) * s; tb.flash = t; tb.last = t;
            waves.push({ x: cx + tb.qx + tb.px, y: my, t0: t });
          }
        }
      }
      const h = Math.min(0.08, dt), breeze = Math.sin(t * 0.8 + seed) * 3.5 * s;
      for (const tb of tubes) {
        tb.vx += (-18 * tb.px - 1.2 * tb.vx + (breeze + Math.sin(t * 2.1 + tb.ph) * 2 * s)) * h;
        tb.px = clamp(tb.px + tb.vx * h, -5 * s, 5 * s);
      }
      cl.vx += (-10 * cl.px - 1.0 * cl.vx + breeze * 2.4) * h;
      cl.px = clamp(cl.px + cl.vx * h, -rr * 0.8, rr * 0.8);
      for (const tb of tubes) {
        if (Math.abs(tb.qx + tb.px - cl.px) < 2.6 * s && Math.abs(cl.vx - tb.vx) > 2.2 * s && t - tb.last > 0.3) {
          tb.flash = t; tb.last = t; tb.vx += Math.sign(cl.vx || 1) * 8 * s; cl.vx *= -0.7;
          waves.push({ x: cx + tb.qx + tb.px, y: clY, t0: t });
        }
      }
      sailA += 1.8 * h;

      d.set(bg.d);
      // Twinkle stars
      for (const st of stars) if (Math.sin(t * 3.5 + st.ph) > 0.65) put(g, st.x, st.y, WHITE);

      // Hanging celestial chimes
      for (let i = 0; i < tubes.length; i++) {
        const tb = tubes[i], x0 = cx + tb.qx, lean = tb.px / (10 * s), ring = t - tb.flash < 0.35;
        const bx = x0 + tb.px * 0.15 + lean * tb.L, by = tb.top + tb.L;
        X.line(g, cx + tb.qx * 0.95, ringY + 1, x0 + tb.px * 0.15, tb.top, M[2]);
        if (chmK === 'Planet Beads') {
          X.line(Lr, x0 + tb.px * 0.15, tb.top, bx, by, M[3]);
          const py = tb.top + tb.L * 0.55, px = x0 + tb.px * 0.15 + lean * tb.L * 0.55;
          K.ell(Lr, px, py, 2.3 * s, 2.3 * s, ring ? WHITE : tb.col);
          X.line(Lr, px - 3.5 * s, py + 1, px + 3.5 * s, py - 1, M[4]);
          star4(Lr, bx, by, 1, M[4], WHITE);
        } else if (chmK === 'Prism Moons') {
          X.line(Lr, x0 + tb.px * 0.15, tb.top, bx, by, M[2]);
          const my = tb.top + tb.L * 0.56, mx = x0 + tb.px * 0.15 + lean * tb.L * 0.56;
          // Crisp carved crescent moon (exclude inner offset disc)
          K.ell(Lr, mx, my, 3.0 * s, 3.0 * s, (x, y) => {
            const dx2 = x + 0.5 - (mx + 1.45 * s), dy2 = y + 0.5 - (my - 0.55 * s);
            if (dx2 * dx2 + dy2 * dy2 < (2.35 * s) ** 2) return 0;
            return ring ? WHITE : (x < mx ? M[4] : M[3]);
          });
          star4(Lr, bx, by, 1, NEB.glow, WHITE);
        } else {
          // Star Rods
          for (let y = tb.top; y < by; y++) {
            const xc = x0 + tb.px * 0.15 + lean * (y - tb.top);
            put(Lr, xc - 1, y, ring ? WHITE : M[4]);
            put(Lr, xc, y, ring ? NEB.glow : M[3]);
            put(Lr, xc + 1, y, M[1]);
          }
          star4(Lr, bx, by, ring ? 2 : 1, NEB.glow, WHITE);
        }
        K.commit(g, Lr, ink);
      }

      // Radiant sun-orb clapper & astrolabe counterweight sail
      const clx = cx + cl.px, sy = clY + 8 * s;
      X.line(g, cx, ringY + 1, clx, clY, M[3]);
      X.line(g, clx, clY + 2, clx + cl.px * 0.2, sy, M[2]);
      K.ell(Lr, clx, clY, 2.6 * s, 2.6 * s, (x, y, nx, ny) => (nx * nx + ny * ny < 0.3 ? WHITE : M[4]));
      const sx = clx + cl.px * 0.2, rw = Math.max(1.2, Math.abs(Math.cos(sailA)) * 4.2 * s);
      K.ell(Lr, sx, sy + 4 * s, rw, 4.2 * s, (x, y, nx, ny) => (nx * nx + ny * ny < 0.45 ? 0 : M[3]));
      star4(Lr, sx, sy + 4 * s, 1, NEB.glow, WHITE);
      K.commit(g, Lr, ink);

      // Orbital shockwaves & shooting stars
      for (let k = waves.length - 1; k >= 0; k--) {
        const wv = waves[k], age = t - wv.t0;
        if (age > 0.6 || age < 0) { waves.splice(k, 1); continue; }
        const rad = (2 + age * 16) * s, fade = 1 - age / 0.6;
        for (let a = 0; a < 18; a++) {
          const ang = a * TAU / 18, px = Math.round(wv.x + Math.cos(ang) * rad), py = Math.round(wv.y + Math.sin(ang) * rad * 0.65);
          if (px >= 0 && py >= 0 && px < n && py < n) d[py * n + px] = mix(d[py * n + px], NEB.glow, fade * 0.85);
        }
      }
      for (let k = meteors.length - 1; k >= 0; k--) {
        const mt = meteors[k], age = t - mt.t0;
        if (age > 0.45 || age < 0) { meteors.splice(k, 1); continue; }
        const mx = mt.x + mt.vx * age, my = mt.y + mt.vy * age;
        X.line(g, mx, my, mx - mt.vx * 0.1, my - mt.vy * 0.1, NEB.glow);
        put(g, mx, my, WHITE);
      }
    };
  }

  add({
    name: 'Wind Chimes', countTraits: ["Tubes","Atmosphere","Rare Find"], seed: 0, sizes: [50], fps: 12,
    interactive: 'Tap a tube or the air to ring & send a gust; hold and drag to strum the chimes and sweep a breeze.',
    recipe: 'Wind chimes hanging from a porch beam, pagoda arch or driftwood bar against sunny, golden, misty, rainy or moonlit gardens. Tubes swing and ring with musical arcs and notes, while petals, fireflies or hummingbirds drift past. Tap to strike or send a gust; drag across to strum.',
    make(R, U, g) {
      const leg = legOf(g, 'Wind Chimes', ['Crystal Cavern', 'Furin Temple', 'Astral Orrery']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');
      if (leg) {
        if (leg.id === 0) return makeChimesCrystal(leg, g);
        if (leg.id === 1) return makeChimesFurin(leg, g);
        return makeChimesAstral(leg, g);
      }

      const { n, d } = g, s = n / 50;
      const metK = wroll(g, R, 'Silver', [['Silver', 30], ['Brass', 26], ['Copper', 22], ['Bamboo', 16], ['Sea Glass', 6]]);
      const atmK = wroll(g, R, 'Sunny', [['Sunny', 28], ['Golden', 22], ['Misty Dawn', 18], ['Moonlit', 16], ['Rainy', 10], ['Cherry Breeze', 6]]);
      const frmK = wroll(g, R, 'Round Ring', [['Round Ring', 42], ['Pagoda Arch', 24], ['Driftwood', 20], ['Spiral', 14]]);
      const sailK = wroll(g, R, 'Leaf', [['Leaf', 32], ['Crescent', 20], ['Bell', 18], ['Fish', 16], ['Sunburst', 14]]);
      const accK = wroll(g, R, 'Rose Petals', [['Rose Petals', 28], ['Lavender', 18], ['Marigold', 16], ['Fireflies', 16], ['Dragonfly', 12], ['Hummingbird', 10]]);
      const rf = rareOf(g, 'Wind Chimes', 'Glass Prism', 'Porch Sparrow');
      T(g, 'Tubes', metK); T(g, 'Atmosphere', atmK); T(g, 'Frame', frmK); T(g, 'Sail', sailK); T(g, 'Accent', accK);
      T(g, 'Rare Find', rf.label);

      const M = CHIME_METALS[metK], LT = CHIME_ATMO[atmK], FL = ACCENT_COLS[accK];
      const WOOD = frmK === 'Driftwood' ? DRIFT_WOOD : CHIME_WOOD;
      const N = g.home ? 5 : R.pick([5, 5, 6, 6, 7]);
      const ink = LT.ink, seed = R.int(1, 1e6), dir = g.home ? 1 : R.sign();
      const cx = Math.round(n * (g.home ? 0.5 : R.range(0.45, 0.55)));
      const beamH = Math.round((g.home ? 6 : R.int(4, 6)) * s);
      const post = g.home ? 1 : (atmK === 'Cherry Breeze' ? 0 : R.pick([-1, 0, 1]));
      const rail = g.home ? true : R.bool(0.55);
      const rr = (g.home ? 10 : R.range(9.5, 11.5)) * s, rc = 3.4 * s, rt = 1.6 * s;
      const ringY = beamH + Math.round(7 * s), topY = ringY + Math.round(3 * s), hc = Math.round(10 * s), clY = topY + hc;
      const Lmin = 12 * s, Lmax = (g.home ? 21 : R.range(19, 23)) * s;
      const sailTop = clY + Math.round(7 * s), sh = 11 * s, sw = 9 * s;
      const hor = Math.round(n * (g.home ? 0.5 : R.range(0.44, 0.56))), lawnY = hor + Math.round(n * 0.14);
      const railY = Math.round(n * 0.84);

      // Arrange tubes according to Frame style so layouts differ structurally
      const tubes = [];
      if (frmK === 'Round Ring') {
        let phi0 = 0, bestGap = -1;
        for (let k = 0; k < 24; k++) {
          const a = k / 24 * TAU / N, xs = Array.from({ length: N }, (_, i) => Math.cos(a + i * TAU / N)).sort((p, q) => p - q);
          let gp = 9; for (let i = 1; i < N; i++) gp = Math.min(gp, xs[i] - xs[i - 1]);
          if (gp > bestGap + 1e-6) { bestGap = gp; phi0 = a; }
        }
        phi0 += R.bool(0.5) ? 0 : TAU / N;
        for (let i = 0; i < N; i++) {
          const ph = phi0 + i * TAU / N, L = Lmin + (Lmax - Lmin) * i / Math.max(1, N - 1), f = 0.95 - 0.35 * i / Math.max(1, N - 1);
          tubes.push({ qx: Math.cos(ph) * rr, qz: Math.sin(ph) * rr, top: topY - Math.round(Math.sin(ph) * 1.5 * s), L, k: (TAU * f) ** 2, px: 0, pz: 0, vx: 0, vz: 0, last: -9, flash: -9, tp: R.range(0, TAU), bead: false });
        }
      } else {
        for (let i = 0; i < N; i++) {
          const frac = i / Math.max(1, N - 1), qx = (frac - 0.5) * 2.15 * rr;
          const arch = Math.sin(frac * Math.PI);
          const L = frmK === 'Pagoda Arch' ? Lmin + (Lmax - Lmin) * (1 - arch * 0.55) : frmK === 'Spiral' ? Lmin + (Lmax - Lmin) * frac : Lmin + (Lmax - Lmin) * (0.3 + 0.7 * K.hash(i, 4, seed));
          const topOff = frmK === 'Pagoda Arch' ? Math.round((1 - arch) * 2.5 * s) : frmK === 'Spiral' ? Math.round(frac * 3 * s) : Math.round(Math.sin(i * 2.1) * 1.8 * s);
          const f = 0.95 - 0.32 * frac;
          tubes.push({ qx, qz: (i % 2 ? 1 : -1) * 1.8 * s, top: topY + topOff, L, k: (TAU * f) ** 2, px: 0, pz: 0, vx: 0, vz: 0, last: -9, flash: -9, tp: R.range(0, TAU), bead: frmK !== 'Pagoda Arch' });
        }
      }
      const cl = { px: 0, pz: 0, vx: 0, vz: 0, k: (TAU * 0.52) ** 2 };
      const ph1 = R.range(0, TAU), ph2 = R.range(0, TAU), ph3 = R.range(0, TAU);

      // ---- Precompute static garden, atmosphere, porch and top frame
      const bg = { n, d: new Uint32Array(n * n) };
      K.bands(bg, 0, hor + 2, LT.sky);
      if (atmK === 'Moonlit') {
        const mx = n * (dir > 0 ? 0.2 : 0.8), my = beamH + 9 * s;
        K.ell(bg, mx, my, 4 * s, 4 * s, hx('#eef4ff'));
        K.ell(bg, mx + 1.6 * s, my - 1 * s, 3.4 * s, 3.4 * s, LT.sky[0]);
        for (let k = 0; k < 14; k++) put(bg, R.int(1, n - 2), R.int(beamH + 2, hor - 2), mix(hx('#eef4ff'), LT.sky[2], 0.3));
        // Warm porch lantern glow from the opposite side
        K.glow(bg, n * (dir > 0 ? 0.96 : 0.04), beamH + 10 * s, n * 0.65, LT.sun, 4, 0.25);
      } else if (atmK === 'Golden') {
        const sx = n * (dir > 0 ? 0.16 : 0.84);
        K.glow(bg, sx, hor - 4 * s, n * 0.72, LT.sun, 4, 0.3);
        K.ell(bg, sx, hor - 3 * s, 4.5 * s, 4.5 * s, hx('#fff0bc'));
      } else {
        K.glow(bg, n * (dir > 0 ? 0.06 : 0.94), beamH, n * 0.68, LT.sun, 4, 0.22);
      }

      const soft = (x0, y0, rx, ry, inner, lit) => K.ell(bg, x0, y0, rx, ry, (x, y, nx, ny) => {
        const q = nx * nx + ny * ny, i = y * n + x;
        return q > 0.72 ? mix(bg.d[i], inner, 0.5) : (nx * dir < -0.15 && ny < -0.1 ? lit : inner);
      });
      const nb = R.int(5, 8);
      for (let k = 0; k < nb; k++) soft(R.range(-0.05, 1.05) * n, hor - R.range(1, 7) * s, R.range(5, 10) * s, R.range(5, 8) * s, LT.far[1], LT.far[2]);
      for (let y = hor; y < n; y++) for (let x = 0; x < n; x++) {
        bg.d[y * n + x] = y < lawnY ? (y < hor + 2 ? mix(LT.far[1], LT.far[0], 0.5) : LT.far[0]) : LT.lawn[y < lawnY + 4 * s ? 2 : y < lawnY + 10 * s ? 1 : 0];
      }
      if (atmK === 'Misty Dawn') {
        for (let y = hor - 3; y < hor + 4; y++) for (let x = 0; x < n; x++) if (y >= 0 && y < n) bg.d[y * n + x] = mix(bg.d[y * n + x], LT.sky[2], 0.35);
      }
      for (let k = 0; k < 6; k++) soft(R.range(0, 1) * n, hor + R.range(0, 4) * s, R.range(4, 7) * s, R.range(2.5, 4) * s, LT.far[1], LT.far[2]);
      if (!LT.dark) {
        const nf = R.int(6, 10);
        for (let k = 0; k < nf; k++) {
          const fx = R.range(0, 1) * n, fy = R.range(hor + 1 * s, lawnY + 3 * s), fr = R.range(1.6, 2.8) * s;
          const c0 = mix(FL[0], LT.far[0], 0.25), c1 = mix(FL[1], LT.far[1], 0.2);
          K.ell(bg, fx, fy, fr, fr, (x, y, nx, ny) => (nx * nx + ny * ny > 0.6 ? mix(bg.d[y * n + x], c0, 0.55) : ny < -0.1 ? c1 : c0));
        }
      }
      // Cherry bough framing corner
      if (atmK === 'Cherry Breeze') {
        const bx0 = dir > 0 ? n - 1 : 0, bx1 = dir > 0 ? n * 0.62 : n * 0.38;
        K.thick(bg, bx0, beamH + 4 * s, bx1, beamH + 14 * s, 2, CHIME_WOOD[1]);
        for (let k = 0; k < 7; k++) {
          const u = k / 6, px = bx0 + (bx1 - bx0) * u + (K.hash(k, 1, seed) - 0.5) * 6, py = beamH + (5 + u * 10) * s + (K.hash(k, 2, seed) - 0.5) * 4;
          K.ell(bg, px, py, 3 * s, 2.5 * s, (x, y, nx, ny) => (ny < 0 ? hx('#ffd6e4') : hx('#e894b0')));
        }
      }
      if (rail) {
        for (let y = railY; y < n; y++) for (let x = 0; x < n; x++) {
          const i = y * n + x;
          if (y < railY + 3 * s) bg.d[i] = y === railY ? CHIME_WOOD[3] : y < railY + 2 * s ? CHIME_WOOD[2] : CHIME_WOOD[1];
          else if ((x + cx) % Math.round(6 * s) < 2 * s) bg.d[i] = (x + cx) % Math.round(6 * s) < 1 ? CHIME_WOOD[2] : CHIME_WOOD[1];
        }
        for (let x = 0; x < n; x++) bg.d[(railY - 1) * n + x] = ink;
      }
      if (post) {
        const pw = Math.round(5 * s), x0 = post < 0 ? 0 : n - pw;
        for (let y = 0; y < n; y++) for (let x = x0; x < x0 + pw; x++) {
          const u = x - x0;
          bg.d[y * n + x] = u === (dir > 0 ? 0 : pw - 1) ? CHIME_WOOD[3] : u === (dir > 0 ? pw - 1 : 0) ? CHIME_WOOD[1] : (K.hash(x, y >> 2, 5) < 0.15 ? CHIME_WOOD[1] : CHIME_WOOD[2]);
        }
        for (let y = 0; y < n; y++) bg.d[y * n + (post < 0 ? pw : n - pw - 1)] = ink;
      }
      // Porch beam
      for (let y = 0; y < beamH; y++) for (let x = 0; x < n; x++) {
        const under = y >= beamH - Math.max(1, Math.round(1.5 * s));
        let c = under ? CHIME_WOOD[1] : y === 0 ? CHIME_WOOD[2] : CHIME_WOOD[3];
        if (!under && K.hash(x >> 3, y, 9) < 0.22 && K.hash(x, y, 10) < 0.8) c = CHIME_WOOD[2];
        bg.d[y * n + x] = c;
      }
      for (let x = 0; x < n; x++) bg.d[beamH * n + x] = ink;

      // Top frame structure (Round Ring, Pagoda Arch, Driftwood, or Spiral)
      const hookY = beamH + Math.round(2 * s), trx = rr + 2.5 * s, cord = mix(WOOD[1], ink, 0.35);
      K.ell(bg, cx + 0.5, hookY, 1.4 * s, 1.4 * s, (x, y, nx, ny) => (nx * nx + ny * ny < 0.25 ? 0 : ny < 0 ? M[3] : M[1]));
      put(bg, cx, beamH + 1, M[2]);
      if (frmK === 'Pagoda Arch') {
        X.line(bg, cx, hookY + 1, cx - rr * 0.7, ringY, cord); X.line(bg, cx, hookY + 1, cx + rr * 0.7, ringY, cord);
        for (let dx = -Math.ceil(trx + 1); dx <= Math.ceil(trx + 1); dx++) {
          const u = dx / trx, ay = ringY + Math.round((u * u * 2.5 - 1.5) * s);
          for (let dy = -1; dy <= 2; dy++) put(bg, cx + dx, ay + dy, dy === -1 ? ink : dy === 0 ? WOOD[4] : dy === 1 ? WOOD[2] : ink);
        }
      } else if (frmK === 'Driftwood') {
        X.line(bg, cx, hookY + 1, cx - rr * 0.75, ringY, cord); X.line(bg, cx, hookY + 1, cx + rr * 0.75, ringY, cord);
        for (let dx = -Math.ceil(trx + 2); dx <= Math.ceil(trx + 2); dx++) {
          const wy = ringY + Math.round(Math.sin(dx * 0.28 + seed) * 1.1 * s);
          put(bg, cx + dx, wy - 1, ink); put(bg, cx + dx, wy, WOOD[4]); put(bg, cx + dx, wy + 1, WOOD[2]); put(bg, cx + dx, wy + 2, ink);
        }
      } else {
        for (const dx of [-trx + 1, 0, trx - 1]) X.line(bg, cx, hookY + 1, cx + dx, ringY - 1, cord);
        K.ell(bg, cx + 0.5, ringY + 1, trx + 1, 3 * s, ink);
        K.ell(bg, cx + 0.5, ringY + 0.5, trx, 2.6 * s, (x, y, nx, ny) => (ny < -0.2 ? (nx * dir < 0 ? WOOD[4] : WOOD[3]) : ny < 0.45 ? WOOD[2] : WOOD[1]));
      }

      // ---- Wind, physics & visitor state
      const tapG = [], strikes = [], windStreaks = [];
      const petals = Array.from({ length: atmK === 'Cherry Breeze' ? 6 : 4 }, () => ({ on: false, x: 0, y: 0, sg: 1, ph: 0 }));
      const fireflies = (atmK === 'Moonlit' || accK === 'Fireflies')
        ? Array.from({ length: 7 }, (_, i) => ({ x: R.range(4, n - 4), y: R.range(beamH + 6, n - 6), ph: R.range(0, TAU), sp: R.range(0.7, 1.4), id: i }))
        : [];
      const hasFlyer = accK === 'Dragonfly' || accK === 'Hummingbird';
      const flyer = { x: cx - dir * 14 * s, y: topY + 8 * s, tx: cx - dir * 12 * s, ty: topY + 6 * s, spook: -9 };
      const rain = atmK === 'Rainy' ? Array.from({ length: 16 }, () => ({ x: R.range(0, n), y: R.range(beamH, n), sp: R.range(24, 34) * s })) : [];

      const wind = t => {
        let w = 0, sg = dir;
        const Pd = 5.2, k0 = Math.floor(t / Pd);
        for (let k = k0 - 1; k <= k0; k++) {
          const st = k * Pd + K.hash(k, 1, seed) * 2.2, du = 2.0 + K.hash(k, 2, seed) * 2.0;
          const am = K.hash(k, 3, seed) < 0.08 ? 0 : 0.55 + 0.55 * K.hash(k, 4, seed), u = (t - st) / du;
          if (u > 0 && u < 1) { const e = Math.sin(Math.PI * u) ** 2 * am; if (e > w) { w = e; sg = K.hash(k, 5, seed) < 0.75 ? dir : -dir; } }
        }
        for (const gp of tapG) { const u = (t - gp.t0) / 2.4; if (u > 0 && u < 1) { const e = Math.sin(Math.PI * u) ** 2 * 1.25; if (e > w) { w = e; sg = gp.sg; } } }
        return [w, sg];
      };

      let lastAny = -9, sailA = R.range(0, TAU), pc = 0, curW = 0, curS = dir, prevDragX = -1;
      function step(t, h) {
        const [W, sg] = wind(t), base = 0.22 + 0.08 * Math.sin(t * 0.6 + ph1), a = base + W;
        curW = W; curS = sg;
        const wx = sg * a * (1 + 0.35 * Math.sin(t * 2.3 + ph1) + 0.25 * Math.sin(t * 5.3 + ph2)) * s;
        const wz = (a * 0.8 * Math.sin(t * 1.7 + ph3) + 0.35 * W * Math.sin(t * 4.1 + ph2)) * s;
        for (const tb of tubes) {
          const tu = 1 + 0.3 * Math.sin(t * 3 + tb.tp);
          tb.vx += (-tb.k * tb.px - 0.72 * tb.vx + tb.k * wx * 0.75 * tu) * h;
          tb.vz += (-tb.k * tb.pz - 0.72 * tb.vz + tb.k * wz * 0.75 * tu) * h;
          tb.px += tb.vx * h; tb.pz += tb.vz * h;
          const lim = hc * 0.44;
          if (Math.abs(tb.px) > lim) { tb.px = Math.sign(tb.px) * lim; tb.vx *= -0.3; }
          if (Math.abs(tb.pz) > lim) { tb.pz = Math.sign(tb.pz) * lim; tb.vz *= -0.3; }
        }
        cl.vx += (-cl.k * cl.px - 0.88 * cl.vx + cl.k * wx * 7.8) * h;
        cl.vz += (-cl.k * cl.pz - 0.88 * cl.vz + cl.k * wz * 7.8) * h;
        cl.px += cl.vx * h; cl.pz += cl.vz * h;
        const m = Math.hypot(cl.px, cl.pz), lim = rr - rt - rc * 0.4;
        if (m > lim) {
          cl.px *= lim / m; cl.pz *= lim / m;
          const vr = (cl.vx * cl.px + cl.vz * cl.pz) / lim;
          if (vr > 0) { cl.vx -= vr * cl.px / lim; cl.vz -= vr * cl.pz / lim; }
        }
        for (let i = 0; i < tubes.length; i++) {
          const tb = tubes[i], dx = tb.qx + tb.px - cl.px, dz = tb.qz + tb.pz - cl.pz, dist = Math.hypot(dx, dz) || 1e-6, D = rc + rt;
          if (dist >= D) continue;
          const nx = dx / dist, nz = dz / dist, ov = D - dist;
          cl.px -= nx * ov * 0.6; cl.pz -= nz * ov * 0.6; tb.px += nx * ov * 0.4; tb.pz += nz * ov * 0.4;
          const vr = (cl.vx - tb.vx) * nx + (cl.vz - tb.vz) * nz;
          if (vr <= 0) continue;
          const j = 1.05 * vr;
          cl.vx -= j * nx; cl.vz -= j * nz; tb.vx += j * 0.5 * nx; tb.vz += j * 0.5 * nz;
          if (vr > 1.9 * s && t - tb.last > 0.24 && t - lastAny > 0.16) {
            tb.last = t; lastAny = t; tb.flash = t;
            strikes.push({ i, t0: t, amp: clamp(vr / (7 * s), 0.45, 1), x: cx + cl.px + nx * rc, y: clY });
          }
        }
        sailA += (0.55 + 3.2 * a) * sg * h;
      }
      // Fast prewarm
      for (let k = 0; k < 36; k++) step(-3 + k / 12, 1 / 12);
      strikes.length = 0;

      const Lr = K.layer(n), sunPale = mix(LT.sun, WHITE, 0.45);
      const drawTube = (tb) => {
        const x0 = cx + tb.qx, top = tb.top, lean = tb.px / hc;
        const glintY = top + tb.L * clamp(0.45 + lean * 3, 0.12, 0.85), ring = pc - tb.flash < 0.32;
        X.line(g, cx + tb.qx * (frmK === 'Round Ring' ? (trx / rr) * 0.92 : 1), ringY + 1, x0 + tb.px * 0.1, top, cord);
        if (tb.bead) { put(Lr, Math.round(x0 + tb.px * 0.1), top - 1, FL[1]); }
        const wv = Math.max(3, Math.round(3 * s));
        for (let y = top; y < top + tb.L; y++) {
          const xc = x0 + tb.px * 0.1 + lean * (y - top), xl = Math.round(xc - 1.5 * s);
          const gl = Math.abs(y - glintY) < 2.5 * s, node = metK === 'Bamboo' && (Math.round(y - top) % Math.round(7 * s) === 4);
          for (let q = 0; q < wv; q++) {
            const u = q / (wv - 1), lu = dir > 0 ? u : 1 - u;
            let c = lu < 0.34 ? (gl || ring ? M[4] : M[3]) : lu < 0.67 ? (gl ? M[3] : M[2]) : M[1];
            if (metK === 'Sea Glass' && lu >= 0.34 && lu < 0.67) c = mix(X.get(g, xl + q, y), gl || ring ? M[4] : M[3], 0.68);
            if (y === top || y >= top + tb.L - 1) c = y === top ? M[3] : M[1];
            if (node) c = lu < 0.34 ? M[2] : M[1];
            put(Lr, xl + q, y, c);
          }
        }
        K.commit(g, Lr, ink);
      };

      const drawClapper = () => {
        const x = cx + cl.px, sx = cx + cl.px * 1.25 + curS * curW * 1.5 * s;
        X.line(g, cx, ringY + 2, x, clY, cord);
        X.line(g, x, clY + 1, sx, sailTop, cord);
        const cs = Math.cos(sailA), wf = Math.max(0.18, Math.abs(cs)), front = cs > 0;
        for (let y = sailTop; y < sailTop + sh; y++) {
          const v = (y - sailTop + 0.5) / sh;
          let prof = 0;
          if (sailK === 'Leaf') prof = Math.pow(Math.sin(Math.PI * Math.pow(v, 0.8)), 0.9);
          else if (sailK === 'Bell') prof = v < 0.25 ? 0.35 + v * 1.4 : v < 0.85 ? 0.7 + (v - 0.25) * 0.5 : 1.05;
          else if (sailK === 'Fish') prof = v < 0.72 ? Math.sin(v / 0.72 * Math.PI) * 0.95 : (v - 0.72) / 0.28 * 0.85;
          else if (sailK === 'Sunburst') prof = Math.sqrt(Math.max(0, 1 - (2 * v - 1) ** 2)) * (0.82 + 0.22 * Math.sin(v * 20));
          else prof = Math.sqrt(Math.max(0, 1 - (2 * v - 1) ** 2)); // Crescent
          const hw = Math.max(0.5, prof * sw / 2 * wf), xs = sx + (v - 0.5) * cl.px * 0.15;
          for (let px = Math.round(xs - hw); px < Math.round(xs + hw); px++) {
            const u = (px + 0.5 - xs) / hw * dir;
            if (sailK === 'Crescent' && front && wf > 0.4 && Math.hypot((px + 0.5 - (xs + hw * 0.45)) / (hw * 0.7), (v - 0.48) * 1.8) < 0.72) continue;
            let c = front ? (u < -0.4 ? WOOD[4] : WOOD[3]) : (u < -0.4 ? WOOD[3] : WOOD[2]);
            if (u > 0.55) c = front ? WOOD[2] : WOOD[1];
            if (sailK === 'Sunburst' && Math.hypot((px - xs) / Math.max(1, hw), v - 0.5) < 0.35) c = M[4];
            if (sailK === 'Leaf' && front && wf > 0.45 && Math.abs(px + 0.5 - xs) < 0.6 && v > 0.15 && v < 0.85) c = WOOD[2];
            put(Lr, px, y, c);
          }
        }
        K.ell(Lr, x + 0.5, clY + 1, rc, 1.6 * s, WOOD[1]);
        K.ell(Lr, x + 0.5, clY, rc, 1.5 * s, (xx, yy, nx, ny) => (ny < -0.1 ? (nx * dir < 0 ? WOOD[4] : WOOD[3]) : WOOD[2]));
        K.commit(g, Lr, ink);
      };

      const order = tubes.map((_, i) => i);
      return (t, dt) => {
        // Immediate tactile tap: strike the nearest tube + send a directional gust + spawn petals
        for (const tq of g.input.taps()) {
          const tx = tq.x * n, ty = tq.y * n, sg = tx < cx ? 1 : -1;
          tapG.push({ t0: t, sg }); if (tapG.length > 4) tapG.shift();
          windStreaks.push({ x: tx, y: ty, sg, t0: t });
          let best = -1, bd = 9 * s;
          for (let i = 0; i < tubes.length; i++) {
            const tb = tubes[i], dist = Math.abs(cx + tb.qx + tb.px - tx);
            if (dist < bd && ty >= tb.top - 4 && ty <= tb.top + tb.L + 4) { bd = dist; best = i; }
          }
          if (best < 0) {
            bd = 999;
            for (let i = 0; i < tubes.length; i++) { const dist = Math.abs(cx + tubes[i].qx + tubes[i].px - tx); if (dist < bd) { bd = dist; best = i; } }
          }
          const tb = tubes[best];
          tb.vx += sg * 19 * s; tb.flash = t; tb.last = t;
          cl.vx += sg * 14 * s;
          strikes.push({ i: best, t0: t, amp: 1, x: cx + tb.qx + tb.px, y: clamp(ty, tb.top + 2, tb.top + tb.L - 2) });
          if (hasFlyer) flyer.spook = t;
          // Burst a petal on tap
          const p0 = petals.find(p => !p.on) || petals[0];
          p0.on = true; p0.sg = sg; p0.x = tx; p0.y = ty; p0.ph = t * 3;
        }
        // Hold & drag: sweep breeze & strum across each chime like a harp!
        if (g.input.down && g.input.inside) {
          const mx = g.input.x * n, my = g.input.y * n;
          const dsg = prevDragX >= 0 && Math.abs(mx - prevDragX) > 0.2 ? Math.sign(mx - prevDragX) : (mx < cx ? 1 : -1);
          cl.vx += clamp((mx - (cx + cl.px)) * 1.5, -24, 24) * dt;
          if (prevDragX >= 0 && Math.abs(mx - prevDragX) > 0.6) windStreaks.push({ x: mx, y: my, sg: dsg, t0: t });
          for (let i = 0; i < tubes.length; i++) {
            const tb = tubes[i], tx = cx + tb.qx + tb.px;
            if (Math.abs(mx - tx) < 3.2 * s && my >= tb.top - 3 && my <= tb.top + tb.L + 3 && t - tb.last > 0.16) {
              tb.vx += dsg * 17 * s; tb.flash = t; tb.last = t;
              strikes.push({ i, t0: t, amp: 0.95, x: tx, y: my });
            }
          }
          prevDragX = mx;
        } else prevDragX = -1;

        const sub = 3, h = Math.min(0.1, dt) / sub;
        for (let k = 0; k < sub; k++) step(t - dt + (k + 1) * h, h);
        pc = t;
        d.set(bg.d);

        // Rain streaks
        for (const rn of rain) {
          rn.x = (rn.x + dir * rn.sp * 0.22 * dt + n) % n;
          rn.y += rn.sp * dt;
          if (rn.y >= n) { rn.y = beamH + 1; rn.x = (rn.x + 17) % n; }
          X.line(g, rn.x, rn.y, rn.x - dir * 1.2, rn.y - 3, mix(LT.sky[2], WHITE, 0.35));
        }

        // Petals blown on gusts
        for (let k = 0; k < petals.length; k++) {
          const p = petals[k];
          if (!p.on && curW > 0.35 && K.hash(Math.floor(t * 3), k, seed) < 0.08 * curW) {
            p.on = true; p.sg = curS; p.x = curS > 0 ? -2 : n + 2; p.y = n * (0.2 + 0.5 * K.hash(Math.floor(t * 7), k + 9, seed)); p.ph = k * 2.1;
          }
          if (!p.on) continue;
          p.x += p.sg * (7 + 25 * curW) * s * dt; p.y += (Math.sin(t * 3 + p.ph) * 4 + 3) * s * dt;
          if (p.x < -4 || p.x > n + 4 || p.y > n) { p.on = false; continue; }
          const fl = Math.floor(t * 4 + p.ph) & 1, px0 = Math.round(p.x), py0 = Math.round(p.y);
          put(g, px0, py0, FL[1]); put(g, px0 + 1, py0, FL[fl]); put(g, px0 + (fl ? 1 : 0), py0 + 1, FL[0]);
        }

        // Fireflies (Moonlit or Firefly accent)
        for (const ff of fireflies) {
          const fx = ff.x + Math.sin(t * ff.sp + ff.ph) * 4 * s, fy = ff.y + Math.cos(t * ff.sp * 0.8 + ff.ph) * 3 * s;
          const br = 0.5 + 0.5 * Math.sin(t * 3.2 + ff.ph * 2);
          if (br > 0.3) {
            put(g, fx, fy, br > 0.7 ? WHITE : hx('#ffe880'));
            if (br > 0.75) { put(g, fx + 1, fy, mix(X.get(g, fx + 1, fy), hx('#ffcf56'), 0.5)); put(g, fx - 1, fy, mix(X.get(g, fx - 1, fy), hx('#ffcf56'), 0.5)); }
          }
        }

        // Back-to-front tubes and clapper
        order.sort((a, b) => (tubes[a].qz + tubes[a].pz) - (tubes[b].qz + tubes[b].pz));
        let clDone = false;
        for (let j = order.length - 1; j >= 0; j--) {
          const tb = tubes[order[j]];
          if (!clDone && tb.qz + tb.pz < cl.pz) { drawClapper(); clDone = true; }
          drawTube(tb);
        }
        if (!clDone) drawClapper();

        // Visiting Hummingbird or Dragonfly
        if (hasFlyer) {
          const spk = t - flyer.spook < 1.0;
          const tx = spk ? (cx - dir * 20 * s) : (cx - dir * (13 + 3 * Math.sin(t * 0.8)) * s);
          const ty = spk ? (beamH + 5 * s) : (topY + (8 + 4 * Math.sin(t * 1.4)) * s);
          flyer.x += (tx - flyer.x) * Math.min(1, dt * 4); flyer.y += (ty - flyer.y) * Math.min(1, dt * 4);
          const fx = Math.round(flyer.x), fy = Math.round(flyer.y), flap = Math.floor(t * 18) & 1;
          if (accK === 'Hummingbird') {
            put(Lr, fx, fy, FL[0]); put(Lr, fx - dir, fy, FL[0]); put(Lr, fx + dir, fy, FL[1]); put(Lr, fx + dir * 2, fy, ink);
            put(Lr, fx, fy - (flap ? 2 : 1), mix(FL[0], WHITE, 0.5)); put(Lr, fx - dir, fy - 1, mix(FL[0], WHITE, 0.35));
            put(Lr, fx - dir * 2, fy + 1, FL[0]);
          } else {
            put(Lr, fx, fy, FL[0]); put(Lr, fx - dir, fy, FL[0]); put(Lr, fx - dir * 2, fy, FL[1]); put(Lr, fx + dir, fy, FL[1]);
            put(Lr, fx, fy - (flap ? 2 : 1), WHITE); put(Lr, fx - dir, fy + (flap ? 1 : -1), FL[1]);
          }
          K.commit(g, Lr, ink);
        }

        // Breeze streaks from tap/drag
        for (let k = windStreaks.length - 1; k >= 0; k--) {
          const ws = windStreaks[k], age = t - ws.t0;
          if (age > 0.35 || age < 0) { windStreaks.splice(k, 1); continue; }
          const x0 = ws.x + ws.sg * age * 28 * s, len = (5 - age * 8) * s;
          if (len > 1) X.line(g, x0, ws.y, x0 - ws.sg * len, ws.y + Math.sin(age * 16) * 1.2, (x, y) => {
            if (x >= 0 && y >= 0 && x < n && y < n) d[y * n + x] = mix(d[y * n + x], WHITE, (1 - age / 0.35) * 0.65);
          });
        }

        // Strike sparks, curved sound arcs, and floating pixel music note
        for (let k = strikes.length - 1; k >= 0; k--) {
          const st = strikes[k], age = t - st.t0;
          if (age > 0.65 || age < 0) { strikes.splice(k, 1); continue; }
          if (k < strikes.length - 3) continue;
          const tb = tubes[st.i];
          if (age < 0.22) star4(g, st.x, st.y, age < 0.11 ? 2 : 1, sunPale, WHITE);
          const sd = tb.qx >= 0 ? 1 : -1, my = tb.top + tb.L * 0.48;
          for (const lag of [0, 0.14]) {
            const u = age - lag;
            if (u < 0) continue;
            const rq = rr + (3.5 + u * 10) * s, fade = 1 - u / 0.65, RA = 5 * s / Math.sin(0.75);
            for (let a = -0.7; a <= 0.7; a += 0.1) {
              const x = Math.round(cx + sd * (rq - (1 - Math.cos(a)) * RA)), y = Math.round(my + Math.sin(a) * RA);
              if (x >= 0 && y >= 0 && x < n && y < n) d[y * n + x] = mix(d[y * n + x], sunPale, fade * 0.8 * st.amp);
            }
          }
          // Rising musical note
          if (age > 0.05 && age < 0.58) {
            drawNote(g, cx + sd * (rr + 4 * s + age * 5 * s), my - age * 11 * s, WHITE, ink);
          }
        }

        // Rare Find (Standard prints only): Tier 1 Glass Prism / Tier 2 Porch Sparrow
        if (rf.tier === 1) {
          // Faceted crystal teardrop prism swaying from the porch beam, casting rainbow sparkle flashes!
          const sway = Math.sin(t * 2.1 + cl.px * 0.25) * 1.8;
          const px0 = clamp(Math.round(cx + dir * (rr + 4 * s) + sway), 4, n - 5);
          const py0 = clamp(Math.round(topY + 9 * s), beamH + 5, n - 8);
          for (let y = beamH; y < py0 - 2; y++) put(g, Math.round(cx + dir * (rr + 4 * s) + sway * ((y - beamH) / Math.max(1, py0 - beamH))), y, hx('#d8e4f0'));
          put(g, px0, py0 - 2, WHITE);
          put(g, px0 - 1, py0 - 1, hx('#ffd0e8')); put(g, px0, py0 - 1, WHITE); put(g, px0 + 1, py0 - 1, hx('#9ce8ff'));
          put(g, px0 - 1, py0, hx('#ffe688')); put(g, px0, py0, hx('#d8f8ff')); put(g, px0 + 1, py0, hx('#c8b0ff'));
          put(g, px0, py0 + 1, hx('#a0e4ff')); put(g, px0, py0 + 2, WHITE);
          if (Math.sin(t * 4.5) > 0.2) star4(g, px0 + (Math.sin(t * 2) > 0 ? 1 : -1), py0 - 1, 1, hx('#ffe480'), WHITE);
        } else if (rf.tier === 2) {
          // Plump Porch Sparrow perched beside the chimes on the porch beam, bobbing & singing musical notes!
          const sx = clamp(Math.round(cx - dir * (rr + 4 * s)), 6, n - 7);
          const sy = clamp(beamH - 1, 3, n - 10);
          const bob = Math.sin(t * 3.8) > 0.55 ? -1 : 0;
          const b1 = hx('#5e3e2a'), b2 = hx('#9a6c46'), b3 = hx('#e8d4b4'), bk = hx('#e8aa38');
          // Tail, body, pale belly, head & beak
          put(g, sx - dir * 3, sy - 1, b1); put(g, sx - dir * 2, sy, b1);
          put(g, sx - dir, sy, b2); put(g, sx, sy, b3); put(g, sx + dir, sy, b3);
          put(g, sx - dir, sy - 1, b2); put(g, sx, sy - 1, b2);
          put(g, sx + dir, sy - 2 + bob, b2); put(g, sx + dir * 2, sy - 2 + bob, ink);
          put(g, sx + dir * 3, sy - 2 + bob, bk);
          put(g, sx, sy + 1, b1); put(g, sx + dir, sy + 1, b1); // tiny feet on beam
          // Floating song note every few seconds
          const np = (t * 0.55) % 1;
          if (np < 0.55) drawNote(g, sx + dir * (4 + np * 5), sy - 3 - np * 4, hx('#fff4b8'), ink);
        }
      };
    },
  });

  // ================================================================ 2. POCKET WATCH
  // Light line (standard): warm desk lamp up-left; case rim gleams on upper-left outer & lower-right inner edges,
  // surface takes a warm pool round the watch and falls dark at corners. Moving gleam is the brightest spark.
  const CLOTHS = {
    'Burgundy Velvet': ramp('#1d0610 #3a0c1c #5c1428 #7e2836 #a04a4e'),
    'Forest Velvet': ramp('#06140e #0e2a1c #1a422a #2e5e3c #4e7c54'),
    'Navy Velvet': ramp('#070c1c #101c3a #1c2e5a #2e4678 #4c6694'),
    'Walnut Desk': ramp('#24120a #3e2214 #5a3620 #74492c #8e5e3a'),
    'Parchment Map': ramp('#58442c #846a48 #b09468 #d4bc8e #ecdcba'),
    'Watchmaker Mat': ramp('#0c221e #163830 #225046 #326c5e #4a8a78'),
  };
  const CASES = {
    Gold: ramp('#3a2408 #74501a #b08434 #e0bc66 #fff2cc'),
    Silver: ramp('#262a34 #4e5664 #8a94a4 #c4ccd8 #f6f8fc'),
    Rose: ramp('#3a1c18 #74402e #b0705a #e0a690 #fde6d8'),
    Gunmetal: ramp('#16181e #2e323c #50566a #7e869a #c8d0de'),
    Bronze: ramp('#2e1c0e #583a1e #8a6234 #b89056 #e8cca0'),
  };
  const DIALS = {
    Ivory: { b: ramp('#b4a890 #d4c8ae #ece2ca #f8f0de'), mark: hx('#2a2430'), hand: hx('#1a2660'), sec: hx('#b8323a'), dark: false },
    Cream: { b: ramp('#b89c74 #d4b88e #e8d0a6 #f4e2bc'), mark: hx('#3a2418'), hand: hx('#2a1810'), sec: hx('#a02a2a'), dark: false },
    Blue: { b: ramp('#0e1836 #15224a #1d2e5e #283c72'), mark: 0, hand: 0, sec: hx('#e8c860'), dark: true },
    Black: { b: ramp('#0c0c12 #15151d #1e1e28 #2a2a36'), mark: 0, hand: 0, sec: hx('#d84a3a'), dark: true },
    Emerald: { b: ramp('#0a241c #123c2e #1c5844 #28745a'), mark: 0, hand: 0, sec: hx('#f0d072'), dark: true },
  };
  const LAMP = hx('#ffd9a0');

  // Helper to draw a crisp toothed pixel gear centered at (gx, gy)
  function drawGear(g, gx, gy, r, teeth, ang, col, hi, hub) {
    const { n, d } = g;
    const x0 = Math.max(0, Math.floor(gx - r - 1)), x1 = Math.min(n - 1, Math.ceil(gx + r + 1));
    const y0 = Math.max(0, Math.floor(gy - r - 1)), y1 = Math.min(n - 1, Math.ceil(gy + r + 1));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const dx = x + 0.5 - gx, dy = y + 0.5 - gy, rr = Math.hypot(dx, dy);
      if (rr > r + 0.9) continue;
      const a = Math.atan2(dy, dx) - ang;
      const tooth = Math.cos(a * teeth) > 0.25 ? 0.85 : 0;
      if (rr > r - 0.1 + tooth) continue;
      if (rr < r * 0.28) { d[y * n + x] = hub; continue; }
      if (rr < r * 0.68 && Math.abs(Math.sin(a * 2)) > 0.28) continue;
      d[y * n + x] = (dx + dy < 0 && rr > r * 0.65) ? hi : col;
    }
  }

  function makeWatchMercury(leg, g) {
    // Light line: razor-bright studio rim-light slicing across dark tinted obsidian;
    // mirror-polished liquid mercury chrome reflects stark horizon bands, pure-white specular
    // crescents, and a crisp accent bounce along the dark obsidian edge.
    const { n, d } = g, s = n / 50, LR = leg.R;
    const alloyK = lpick(LR, [['Liquid Silver', 32], ['Obsidian Chrome', 24], ['Cobalt Mercury', 22], ['Platinum Rose', 22]]);
    const poolK = lpick(LR, [['Mirror Pool', 36], ['Mercury Drops', 34], ['Molten Stream', 30]]);
    const dialK = lpick(LR, [['Liquid Vortex', 36], ['Split Horizon', 34], ['Quicksilver Drops', 30]]);
    T(g, 'Alloy', alloyK); T(g, 'Pool', poolK); T(g, 'Dial', dialK);

    const ALLOY = {
      'Liquid Silver': {
        obs: ramp('#050812 #0b1122 #151e36'),
        chr: ramp('#141c2e #344560 #6e86a8 #bccfe6 #f4f9ff'),
        acc: hx('#70e4ff'), accHi: hx('#dcf8ff'),
      },
      'Obsidian Chrome': {
        obs: ramp('#06070e #0e101d #1a1e32'),
        chr: ramp('#141724 #343b50 #6e7894 #bcc6dc #f8fbff'),
        acc: hx('#ffd25a'), accHi: hx('#fff2be'),
      },
      'Cobalt Mercury': {
        obs: ramp('#040814 #09132a #122246'),
        chr: ramp('#10203c #2c4a7a #648ec2 #b0d4f4 #f2faff'),
        acc: hx('#58d8ff'), accHi: hx('#d6f6ff'),
      },
      'Platinum Rose': {
        obs: ramp('#0c060b #190d16 #2a1624'),
        chr: ramp('#1e1620 #483c4c #887a8e #cec4d4 #fff8fb'),
        acc: hx('#ff5276'), accHi: hx('#ffd4de'),
      },
    }[alloyK];
    const OBS = ALLOY.obs, M = ALLOY.chr, ACC = ALLOY.acc, ACCHI = ALLOY.accHi;
    const seed = LR.int(1, 1e6), dir = LR.sign();
    const cx = Math.round(n * (poolK === 'Molten Stream' ? 0.54 : 0.52));
    const cy = Math.round(n * 0.55);
    const Rc = Math.round(16.2 * s), Rd = Math.round(11.6 * s);
    const LA = Math.atan2(-1, -dir * 0.85);

    // Helper: draw a glossy liquid-mercury chrome droplet with dark reflection & razor white glint
    const chromeDrop = (tgt, dx0, dy0, r, rimC) => {
      K.ell(tgt, dx0 + dir * 0.4, dy0 + 0.6, r + 0.6, r + 0.6, OBS[0]);
      K.ell(tgt, dx0, dy0, r, r, (x, y, nx, ny) => {
        const q = nx * nx + ny * ny;
        const h = ny + nx * dir * 0.25;
        if (q > 0.72 && h > 0.22) return rimC;
        if (h < -0.34) return M[4];
        if (h < -0.02) return M[3];
        if (h < 0.24) return OBS[1];
        return M[1];
      });
      put(tgt, dx0 - dir * r * 0.34, dy0 - r * 0.36, WHITE);
    };

    // ---- Precompute dark tinted obsidian surface + clean studio light slash + liquid mercury feature
    const bg = { n, d: new Uint32Array(n * n) };
    K.bands(bg, 0, n, [OBS[0], OBS[1], OBS[0]]);
    // Sleek diagonal studio reflection sheen across obsidian glass
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const diag = ((x - n * 0.5) * dir * 0.65 + (y - n * 0.42)) / (n * 0.38);
      const band = Math.exp(-diag * diag * 8.5);
      if (band > 0.28) bg.d[y * n + x] = mix(bg.d[y * n + x], OBS[2], band * 0.72);
      if (Math.abs(diag - 0.06) < 0.036) bg.d[y * n + x] = mix(bg.d[y * n + x], M[2], 0.28);
    }

    const poolDroplets = [];
    if (poolK === 'Mirror Pool') {
      // Wide obsidian mirror basin with crisp concentric liquid-mercury ripple rings around the watch
      const px0 = cx, py0 = cy + 3.5 * s, prx = 22.8 * s, pry = 14.5 * s;
      K.ell(bg, px0, py0, prx, pry, (x, y, nx, ny) => {
        const rho = Math.hypot(nx, ny);
        const rip = Math.sin(rho * 16 - 0.8);
        if (rho > 0.92) return ny < 0 ? M[3] : ACC;
        if (rip > 0.68) return ny < 0.15 ? M[4] : M[2];
        if (rip > 0.25) return M[1];
        return OBS[0];
      });
      K.glow(bg, cx, cy, Rc + 7 * s, ACC, 4, 0.14);
    } else if (poolK === 'Molten Stream') {
      // Sinuous ribbon of liquid mercury pouring diagonally across obsidian beneath the watch
      for (let k = 0; k <= 92; k++) {
        const u = k / 92;
        const sx = (dir > 0 ? 0.05 + u * 0.9 : 0.95 - u * 0.9) * n + Math.sin(u * Math.PI * 2.0 + seed) * 5.5 * s;
        const sy = n * (0.14 + u * 0.74) + Math.cos(u * Math.PI * 1.6 + seed) * 4.0 * s;
        const rw = (2.0 + 1.1 * Math.sin(u * Math.PI * 3 + 0.4)) * s;
        K.ell(bg, sx, sy + 0.7, rw + 0.7, rw + 0.7, OBS[0]);
        K.ell(bg, sx, sy, rw, rw, (x, y, nx, ny) => {
          const h = ny + nx * dir * 0.25;
          if (h < -0.35) return WHITE;
          if (h < 0.0) return M[3];
          if (h < 0.35) return OBS[1];
          return ACC;
        });
      }
      K.glow(bg, cx, cy, Rc + 6 * s, ACC, 4, 0.14);
    } else {
      // Mercury Drops: 4 cleanly separated glossy liquid-chrome droplets in open corners (zero bezel clutter!)
      K.glow(bg, cx, cy, Rc + 6 * s, ACC, 4, 0.12);
      const spots = [
        [dir > 0 ? 7.5 : n - 8.5, 9.5, 3.1],
        [dir > 0 ? n - 7.5 : 7.5, 11.0, 2.5],
        [dir > 0 ? n - 7.0 : 7.0, n - 8.0, 3.2],
        [dir > 0 ? 9.5 : n - 9.5, n - 6.5, 2.2],
      ];
      for (let i = 0; i < spots.length; i++) {
        const dx0 = spots[i][0] + LR.range(-1.2, 1.2), dy0 = spots[i][1] + LR.range(-1.2, 1.2);
        const dr = spots[i][2] * s;
        if (Math.hypot(dx0 - cx, dy0 - cy) > Rc + dr + 2.2) {
          chromeDrop(bg, dx0, dy0, dr, ACC);
          poolDroplets.push({ x: dx0, y: dy0, r: dr, ph: LR.range(0, TAU) });
        }
      }
    }

    // Sleek beaded liquid-mercury fob chain curving cleanly down the left side with breathing room
    const chainPts = [];
    if (poolK !== 'Molten Stream') {
      for (let k = 0; k < 10; k++) {
        const u = k / 9;
        const lx = cx - dir * (4.2 + Math.sin(u * 2.15) * 18.8) * s;
        const ly = (cy - Rc - 4.4 * s) + u * 31.5 * s;
        if (Math.hypot(lx - cx, ly - cy) > Rc + 2.6 && lx > 2 && lx < n - 2 && ly > 2 && ly < n - 2) {
          chromeDrop(bg, lx, ly, (k % 2 === 0 ? 1.55 : 1.15) * s, M[2]);
          chainPts.push({ x: lx, y: ly, u });
        }
      }
    }

    // ---- Sculpted Mirror-Chrome Crown & Bow at 12 o'clock
    const bowY = cy - Rc - 4.2 * s;
    K.ell(bg, cx, bowY, 4.9 * s, 3.9 * s, (x, y, nx, ny) => (nx * nx + ny * ny < 0.26 ? 0 : OBS[0]));
    K.ell(bg, cx, bowY, 4.0 * s, 3.0 * s, (x, y, nx, ny) => {
      if (nx * nx + ny * ny < 0.44) return 0;
      return ny < -0.15 ? M[4] : nx * dir < 0 ? M[3] : M[1];
    });
    put(bg, cx - dir * 2.0 * s, bowY - 2.0 * s, WHITE);
    // Fluted chrome winding crown
    rect(bg, cx - 3, Math.round(cy - Rc - 2.4 * s), 7, 3, OBS[0]);
    for (let dx = -2; dx <= 2; dx++) {
      const c = dx * dir < 0 ? WHITE : dx === 0 ? M[3] : M[1];
      put(bg, cx + dx, Math.round(cy - Rc - 2.0 * s), c);
      put(bg, cx + dx, Math.round(cy - Rc - 1.0 * s), dx === 0 ? M[4] : M[2]);
    }

    // ---- Domed Mirror-Polished Chrome Watch Case (razor-crisp horizon banding!)
    K.ell(bg, cx + dir * 0.9, cy + 1.2, Rc + 1.4, Rc + 1.4, OBS[0]);
    K.ell(bg, cx, cy, Rc + 0.9, Rc + 0.9, OBS[0]);
    const bezelPts = [], dialPts = [];
    for (let y = Math.max(0, Math.floor(cy - Rc - 1)); y <= Math.min(n - 1, Math.ceil(cy + Rc + 1)); y++) {
      for (let x = Math.max(0, Math.floor(cx - Rc - 1)); x <= Math.min(n - 1, Math.ceil(cx + Rc + 1)); x++) {
        const dx = x + 0.5 - cx, dy = y + 0.5 - cy, r = Math.hypot(dx, dy);
        if (r > Rc) continue;
        const i = y * n + x, a = Math.atan2(dy, dx);
        if (r > Rd) {
          const u = (r - Rd) / (Rc - Rd);
          const da = wrapA(a - LA);
          const lit = Math.cos(da);
          let c;
          if (u < 0.18) c = OBS[0]; // crisp recessed inner dial chamfer
          else if (u > 0.85) c = lit > 0.1 ? M[4] : lit < -0.3 ? ACC : M[2];
          else if (lit > 0.60) c = (u > 0.40 && u < 0.72) ? WHITE : M[4];
          else if (lit > 0.14) c = M[3];
          else if (lit > -0.28) c = OBS[1]; // stark mirror-chrome reflection trough!
          else if (lit > -0.68) c = M[1];
          else c = u > 0.52 ? ACC : M[2]; // sharp opposite-rim bounce light
          bg.d[i] = c;
          if (u > 0.24 && u < 0.86) bezelPts.push(i, a, u);
        } else {
          dialPts.push(i, dx / Rd, dy / Rd, r / Rd, a);
          bg.d[i] = OBS[0];
        }
      }
    }

    // Precompute cardinal hour markers on dial edge
    const ticks = [];
    for (let h = 0; h < 12; h++) {
      const ang = h * TAU / 12 - Math.PI / 2;
      const major = h % 3 === 0;
      const r0 = Rd - (major ? 2.4 : 1.3) * s, r1 = Rd - 0.5 * s;
      ticks.push({ x0: cx + Math.cos(ang) * r0, y0: cy + Math.sin(ang) * r0, x1: cx + Math.cos(ang) * r1, y1: cy + Math.sin(ang) * r1, major });
    }

    let mins = LR.range(0, 720), spin = 0, spinFrom = 0, spinTo = 0, spinT = -9, taps = 0;
    const ripples = [], splashes = [];
    const crownX = cx;

    return (t, dt) => {
      for (const tp of g.input.taps()) {
        taps++;
        const tx = tp.x * n, ty = tp.y * n;
        spinFrom = spin; spinTo = spin + 60 * (2 + Math.floor(K.hash(taps, 5, seed) * 4)); spinT = t;
        ripples.push({ x: tx, y: ty, t0: t });
        for (let q = 0; q < 7; q++) {
          const a = q * TAU / 7 + K.hash(taps, q, seed);
          splashes.push({ x: cx + Math.cos(a) * Rd * 0.6, y: cy + Math.sin(a) * Rd * 0.6, vx: Math.cos(a) * 18, vy: Math.sin(a) * 18, t0: t });
        }
      }
      if (t - spinT < 1.25) { const u = (t - spinT) / 1.25, e = u * u * (3 - 2 * u); spin = spinFrom + (spinTo - spinFrom) * e; } else spin = spinTo;

      let dragA = null;
      if (g.input.down && g.input.inside) {
        const mx = g.input.x * n, my = g.input.y * n;
        dragA = Math.atan2(my - cy, mx - cx);
        const norm = (((dragA + Math.PI / 2) / TAU) % 1 + 1) % 1;
        mins = norm * 720;
        if (Math.floor(t * 24) !== Math.floor((t - dt) * 24)) {
          splashes.push({ x: mx, y: my, vx: (K.hash(Math.floor(t * 30), 1, seed) - 0.5) * 10, vy: (K.hash(Math.floor(t * 30), 2, seed) - 0.5) * 10, t0: t });
        }
      }

      d.set(bg.d);
      const specA = dragA !== null ? dragA : LA + Math.sin(t * 0.55 + seed) * 0.62;
      const specPhase = t * 2.1 + (dragA !== null ? dragA * 1.4 : 0);

      // ---- Animated Liquid-Mercury Dial (3 bespoke sub-traits)
      if (dialK === 'Liquid Vortex') {
        for (let j = 0; j < dialPts.length; j += 5) {
          const idx = dialPts[j], nx = dialPts[j + 1], ny = dialPts[j + 2], rho = dialPts[j + 3], a = dialPts[j + 4];
          const sw = Math.sin(a * 2 + rho * 7.0 - specPhase);
          let c;
          if (rho < 0.16) c = ACCHI;
          else if (sw > 0.72) c = (nx * dir + ny < 0.1) ? WHITE : M[4];
          else if (sw > 0.22) c = M[3];
          else if (sw > -0.25) c = M[1];
          else if (sw > -0.70) c = OBS[1];
          else c = OBS[0];
          d[idx] = c;
        }
      } else if (dialK === 'Split Horizon') {
        const tilt = Math.sin(specA) * 0.12;
        for (let j = 0; j < dialPts.length; j += 5) {
          const idx = dialPts[j], nx = dialPts[j + 1], ny = dialPts[j + 2], rho = dialPts[j + 3];
          const hor = tilt + Math.sin(nx * 4.2 + specPhase) * 0.08;
          const dy = ny - hor;
          let c;
          if (Math.abs(dy) < 0.09) c = Math.abs(nx) < 0.6 ? WHITE : ACCHI;
          else if (dy < -0.44) c = M[3];
          else if (dy < -0.16) c = M[2];
          else if (dy < 0) c = M[1];
          else if (dy < 0.26) c = OBS[0];
          else if (rho > 0.80) c = M[1];
          else c = OBS[1];
          d[idx] = c;
        }
        // Gleaming liquid-mercury tourbillon bead oscillating in lower obsidian half
        const ox = cx + Math.sin(t * 2.8) * Rd * 0.34, oy = cy + Rd * 0.46;
        K.ell(g, ox, oy, 2.2 * s, 2.2 * s, (x, y, nx, ny) => (nx + ny < -0.2 ? WHITE : ny < 0.25 ? M[3] : ACC));
      } else {
        // Quicksilver Drops: deep obsidian mirror dial with orbiting liquid-mercury beads
        for (let j = 0; j < dialPts.length; j += 5) {
          const idx = dialPts[j], nx = dialPts[j + 1], ny = dialPts[j + 2], rho = dialPts[j + 3];
          const sheen = Math.abs(nx * dir * 0.68 + ny + Math.sin(t * 0.9) * 0.26);
          if (rho > 0.88) d[idx] = M[2];
          else if (sheen < 0.14) d[idx] = OBS[2];
          else d[idx] = rho < 0.42 ? OBS[1] : OBS[0];
        }
        const cr = (2.4 + 0.3 * Math.sin(t * 3.2)) * s;
        K.ell(g, cx, cy, cr, cr, (x, y, nx, ny) => (nx * dir + ny < -0.2 ? WHITE : ny < 0.25 ? M[3] : ACC));
        for (let k = 0; k < 4; k++) {
          const oa = t * (0.95 + k * 0.18) + k * TAU / 4;
          const orad = Rd * (0.44 + (k & 1) * 0.24);
          const bx = cx + Math.cos(oa) * orad, by = cy + Math.sin(oa) * orad;
          const br = (k & 1 ? 1.45 : 1.9) * s;
          K.ell(g, bx, by, br, br, (x, y, nx, ny) => (nx + ny < -0.2 ? WHITE : ny < 0.25 ? M[4] : ACC));
        }
      }

      // Crisp dial hour markers (dark shadow + bright tip so they pop on both light and dark halves)
      for (const tk of ticks) {
        if (tk.major) {
          X.line(g, tk.x0 + 1, tk.y0 + 1, tk.x1 + 1, tk.y1 + 1, OBS[0]);
          X.line(g, tk.x0, tk.y0, tk.x1, tk.y1, ACCHI);
        } else put(g, tk.x1, tk.y1, M[4]);
      }

      // ---- Razor-Sharp Chrome Hands (bold dark obsidian shadow + pure WHITE blade + ACC sweep)
      const m = mins + t / 60 + spin;
      const aH = (m / 720) * TAU - Math.PI / 2;
      const aM = ((m % 60) / 60) * TAU - Math.PI / 2;
      const aS = ((t * 4) % 60) / 60 * TAU - Math.PI / 2;
      const drawHand = (a, len, w, col, tail) => {
        const x0 = cx - Math.cos(a) * tail, y0 = cy - Math.sin(a) * tail;
        const x1 = cx + Math.cos(a) * len, y1 = cy + Math.sin(a) * len;
        K.thick(g, x0, y0, x1, y1, w + 1, OBS[0]);
        if (w > 1) K.thick(g, x0, y0, x1, y1, w, col);
        else X.line(g, x0, y0, x1, y1, col);
      };
      drawHand(aH, Rd * 0.56, 2, WHITE, 1.8 * s);
      drawHand(aM, Rd * 0.84, 1, WHITE, 2.2 * s);
      X.line(g, cx - Math.cos(aS) * 2.4 * s, cy - Math.sin(aS) * 2.4 * s, cx + Math.cos(aS) * Rd * 0.88, cy + Math.sin(aS) * Rd * 0.88, ACC);
      K.ell(g, cx, cy, 1.8 * s, 1.8 * s, OBS[0]);
      K.ell(g, cx, cy, 1.1 * s, 1.1 * s, WHITE);
      put(g, cx, cy, ACCHI);

      // ---- Sliding Razor-White Specular Arc & Star Glint on the Chrome Bezel
      for (let j = 0; j < bezelPts.length; j += 3) {
        const da = Math.abs(wrapA(bezelPts[j + 1] - specA));
        if (da < 0.34) d[bezelPts[j]] = da < 0.14 ? WHITE : M[4];
        else if (Math.abs(wrapA(bezelPts[j + 1] - (specA + Math.PI))) < 0.22) d[bezelPts[j]] = ACCHI;
      }
      const glR = (Rc + Rd) * 0.52;
      const gx = cx + Math.cos(specA) * glR, gy = cy + Math.sin(specA) * glR;
      star4(g, gx, gy, (dragA !== null || Math.sin(t * 2.2) > 0.2) ? 3 : 2, ACCHI, WHITE);
      if (Math.sin(t * 2.8 + 1.2) > 0.35) star4(g, crownX - dir * 2, bowY - 2, 1, M[4], WHITE);

      // Traveling glint along beaded chain or mercury drops
      const glU = (t * 0.28) % 1.4;
      for (const cp of chainPts) if (Math.abs(cp.u - glU) < 0.08) put(g, cp.x, cp.y, WHITE);
      for (const dr of poolDroplets) if (Math.sin(t * 2.5 + dr.ph) > 0.6) put(g, dr.x - dir * dr.r * 0.32, dr.y - dr.r * 0.34, ACCHI);

      // ---- Tap Liquid-Mercury Shockwave Ripples & Chrome Droplet Splashes
      for (let k = ripples.length - 1; k >= 0; k--) {
        const rp = ripples[k], age = t - rp.t0;
        if (age > 0.6 || age < 0) { ripples.splice(k, 1); continue; }
        const rad = (3 + age * 26) * s, fade = 1 - age / 0.6;
        for (let a = 0; a < 24; a++) {
          const ang = a * TAU / 24, px = Math.round(rp.x + Math.cos(ang) * rad), py = Math.round(rp.y + Math.sin(ang) * rad);
          if (px >= 0 && py >= 0 && px < n && py < n) d[py * n + px] = mix(d[py * n + px], (a & 1) ? WHITE : ACC, fade * 0.9);
        }
      }
      for (let k = splashes.length - 1; k >= 0; k--) {
        const sp = splashes[k], age = t - sp.t0;
        if (age > 0.48 || age < 0) { splashes.splice(k, 1); continue; }
        const sx = sp.x + sp.vx * age, sy = sp.y + sp.vy * age;
        put(g, sx, sy, age < 0.2 ? WHITE : M[4]);
        put(g, sx + 1, sy, ACC);
      }
    };
  }

  function makeWatchAstral(leg, g) {
    const { n, d } = g, s = n / 50, LR = leg.R;
    const cosK = lpick(LR, [['Solar Eclipse', 26], ['Aurora Wave', 26], ['Crimson Nebula', 24], ['Deep Void', 24]]);
    const caseK = lpick(LR, [['Gilded Filigree', 36], ['Starlight Silver', 34], ['Obsidian Gold', 30]]);
    const orbK = lpick(LR, [['Constellation Chain', 36], ['Twin Rings', 34], ['Comet Arc', 30]]);
    T(g, 'Cosmos', cosK); T(g, 'Casework', caseK); T(g, 'Orbit', orbK);

    const COS = {
      'Solar Eclipse': { bg: ramp('#060718 #10122c #201c42'), glow: hx('#ffcf68'), dial: ramp('#080a22 #12183a #1e2858'), neb: hx('#b8743a') },
      'Aurora Wave': { bg: ramp('#050c1a #0b1c30 #14324a'), glow: hx('#66e8d8'), dial: ramp('#08182a #102a42 #1a405e'), neb: hx('#3694a8') },
      'Crimson Nebula': { bg: ramp('#120714 #240e24 #3c1836'), glow: hx('#ff94b4'), dial: ramp('#180a1e #281234 #3e1e4e'), neb: hx('#b83e68') },
      'Deep Void': { bg: ramp('#050614 #0c0e24 #181a3a'), glow: hx('#a8c4ff'), dial: ramp('#06081a #0e1432 #1a224c'), neb: hx('#4e58a8') },
    }[cosK];
    const M = caseK === 'Starlight Silver' ? CASES.Silver : caseK === 'Obsidian Gold' ? ramp('#141420 #302838 #8c6a28 #e0bc66 #fff4cc') : CASES.Gold;
    const cx = Math.round(n * 0.5), cy = Math.round(n * 0.54), Rc = Math.round(16 * s), Rd = Rc - 3.2 * s;
    const seed = LR.int(1, 1e6);

    const bg = { n, d: new Uint32Array(n * n) };
    K.bands(bg, 0, n, COS.bg);
    // Sweeping aurora/nebula waves
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const w = Math.sin(x * 0.14 + y * 0.08 + seed) * Math.cos(y * 0.12 - x * 0.05);
      if (w > 0.35) bg.d[y * n + x] = mix(bg.d[y * n + x], COS.neb, (w - 0.35) * 0.65);
    }
    K.glow(bg, cx, cy, Rc + 8 * s, COS.glow, 4, 0.25);
    const stars = Array.from({ length: 30 }, () => ({ x: LR.int(1, n - 2), y: LR.int(1, n - 2), ph: LR.range(0, TAU) }));
    for (const st of stars) put(bg, st.x, st.y, mix(COS.glow, WHITE, 0.6));

    // Orbit / Constellation Chain background motif
    if (orbK === 'Constellation Chain') {
      const pts = [[cx, cy - Rc - 6], [cx - 12, cy - Rc - 2], [cx - 18, cy - 4], [cx - 19, cy + 12], [cx - 10, cy + 20]];
      for (let i = 1; i < pts.length; i++) X.line(bg, pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], mix(COS.glow, M[3], 0.5));
      for (const p of pts) star4(bg, p[0], p[1], 1, COS.glow, WHITE);
    } else if (orbK === 'Twin Rings') {
      for (let a = 0; a < 72; a++) {
        const ang = a * TAU / 72;
        put(bg, cx + Math.cos(ang) * (Rc + 6), cy + Math.sin(ang) * (Rc * 0.45), mix(M[3], COS.glow, 0.5));
      }
    } else {
      X.line(bg, 3, n - 8, n - 4, 6, mix(COS.glow, COS.bg[2], 0.4));
      star4(bg, n - 6, 7, 2, COS.glow, WHITE);
    }

    // Sculpted celestial case + crescent crown + cardinal star prongs
    K.ell(bg, cx, cy, Rc + 1, Rc + 1, COS.bg[0]);
    K.ell(bg, cx, cy, Rc, Rc, (x, y, nx, ny) => {
      const r = Math.hypot(nx, ny);
      return r > 0.88 ? (nx + ny < 0 ? M[4] : M[1]) : (nx + ny < 0 ? M[3] : M[2]);
    });
    // Crescent crown at top
    K.ell(bg, cx, cy - Rc - 3.5, 4, 4, M[3]);
    K.ell(bg, cx, cy - Rc - 5, 3.2, 3.2, COS.bg[0]);
    for (const [dx, dy] of [[0, -Rc], [Rc, 0], [0, Rc], [-Rc, 0]]) star4(bg, cx + dx, cy + dy, 1, M[4], WHITE);

    let mins = LR.range(0, 720), spin = 0, spinFrom = 0, spinTo = 0, spinT = -9, taps = 0;
    const dialStars = Array.from({ length: 16 }, () => ({ a: LR.range(0, TAU), r: LR.range(2, Rd - 2), ph: LR.range(0, TAU) }));
    const flashes = [];

    return (t, dt) => {
      for (const tp of g.input.taps()) {
        taps++; spinFrom = spin; spinTo = spin + 60 * (2 + Math.floor(K.hash(taps, 2, 13) * 4)); spinT = t;
        flashes.push({ x: tp.x * n, y: tp.y * n, t0: t });
      }
      if (t - spinT < 1.3) { const u = (t - spinT) / 1.3, e = u * u * (3 - 2 * u); spin = spinFrom + (spinTo - spinFrom) * e; } else spin = spinTo;
      if (g.input.down && g.input.inside) {
        const ang = Math.atan2(g.input.y * n - cy, g.input.x * n - cx) + Math.PI / 2;
        mins = (((ang / TAU) % 1 + 1) % 1) * 720;
      }

      d.set(bg.d);
      for (const st of stars) if (Math.sin(t * 3 + st.ph) > 0.7) put(g, st.x, st.y, WHITE);
      // Swirling cosmic dial
      K.ell(g, cx, cy, Rd, Rd, (x, y, nx, ny) => {
        const r = Math.hypot(nx, ny), a = Math.atan2(ny, nx);
        const sw = Math.sin(a * 2 + r * 5 - t * 1.4);
        return r < 0.2 ? COS.glow : sw > 0.45 ? COS.dial[2] : r > 0.7 ? COS.dial[0] : COS.dial[1];
      });
      // Concentric astrolabe ring & spinning dial stars
      for (let a = 0; a < 48; a++) {
        const ang = a * TAU / 48;
        put(g, cx + Math.cos(ang) * Rd * 0.65, cy + Math.sin(ang) * Rd * 0.65, mix(M[3], COS.dial[2], 0.4));
      }
      for (const ds of dialStars) {
        const a = ds.a + t * 0.25 + (mins + spin) * 0.01;
        put(g, cx + Math.cos(a) * ds.r, cy + Math.sin(a) * ds.r, Math.sin(t * 4 + ds.ph) > 0 ? WHITE : COS.glow);
      }

      // Celestial sun & moon hands
      const m = mins + t / 60 + spin;
      const aH = (m / 720) * TAU - Math.PI / 2, aM = (m % 60) / 60 * TAU - Math.PI / 2, aS = (t * 0.8) % TAU - Math.PI / 2;
      const hx1 = cx + Math.cos(aH) * Rd * 0.55, hy1 = cy + Math.sin(aH) * Rd * 0.55;
      const mx1 = cx + Math.cos(aM) * Rd * 0.82, my1 = cy + Math.sin(aM) * Rd * 0.82;
      const sx1 = cx + Math.cos(aS) * Rd * 0.9, sy1 = cy + Math.sin(aS) * Rd * 0.9;
      X.line(g, cx, cy, hx1, hy1, M[4]); star4(g, hx1, hy1, 1, M[4], WHITE);
      X.line(g, cx, cy, mx1, my1, COS.glow); K.ell(g, mx1, my1, 1.5, 1.5, WHITE);
      X.line(g, cx, cy, sx1, sy1, mix(COS.glow, WHITE, 0.4));
      star4(g, cx, cy, 1, M[4], WHITE);

      for (let k = flashes.length - 1; k >= 0; k--) {
        const fl = flashes[k], age = t - fl.t0;
        if (age > 0.5 || age < 0) { flashes.splice(k, 1); continue; }
        star4(g, fl.x, fl.y, Math.max(1, Math.round(3 - age * 5)), COS.glow, WHITE);
      }
    };
  }

  function makeWatchMolten(leg, g) {
    const { n, d } = g, s = n / 50, LR = leg.R;
    const magK = lpick(LR, [['Solar Forge', 34], ['Crimson Lava', 34], ['Blue Brimstone', 32]]);
    const relK = lpick(LR, [['Cracked Basalt', 36], ['Runic Iron', 34], ['Slag Chain', 30]]);
    const frgK = lpick(LR, [['Rising Embers', 36], ['Magma Fissures', 34], ['Volcanic Ash', 30]]);
    T(g, 'Magma', magK); T(g, 'Relic', relK); T(g, 'Forge', frgK);

    const MAG = {
      'Solar Forge': { lava: ramp('#5e1808 #b83810 #f27c18 #ffd04a #fff8c8'), rock: ramp('#10080a #1e1012 #2e1a1a #543630'), iron: ramp('#241818 #44302c #6e5046 #9c7664'), glow: hx('#ffaa32') },
      'Crimson Lava': { lava: ramp('#4a080c #9c1418 #e23624 #ff8248 #ffe4a8'), rock: ramp('#12070a #200e14 #30161e #522832'), iron: ramp('#26141a #462630 #72404c #a26470'), glow: hx('#ff5638') },
      'Blue Brimstone': { lava: ramp('#0a2448 #185496 #349ce0 #82e0ff #f0fcff'), rock: ramp('#0a0e16 #161c2a #222c3e #3a4a64'), iron: ramp('#1c2434 #34445c #587090 #84a2c4'), glow: hx('#58c8ff') },
    }[magK];
    const cx = Math.round(n * 0.52), cy = Math.round(n * 0.55), Rc = Math.round(16 * s), Rd = Rc - 3.6 * s;
    const seed = LR.int(1, 1e6);

    const bg = { n, d: new Uint32Array(n * n) };
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const h = K.hash(x >> 1, y >> 1, seed);
      const cr = Math.abs(Math.sin(x * 0.17 + Math.sin(y * 0.13 + seed) * 2.2) + Math.cos(y * 0.15 - x * 0.08));
      const thr = frgK === 'Magma Fissures' ? 0.18 : 0.1;
      if (cr < thr) bg.d[y * n + x] = cr < thr * 0.45 ? MAG.lava[2] : MAG.lava[0];
      else bg.d[y * n + x] = MAG.rock[h < 0.35 ? 0 : h < 0.78 ? 1 : 2];
    }
    K.glow(bg, cx, cy, Rc + 6 * s, MAG.glow, 4, 0.28);

    // Glowing forged chain curving around left side
    for (let k = 0; k < 14; k++) {
      const u = k / 13, lx = cx - 4 - Math.sin(u * 2.5) * 18, ly = cy - Rc - 4 + u * 34;
      K.ell(bg, lx, ly, 2.2, 2.2, MAG.rock[0]);
      K.ell(bg, lx, ly, 1.3, 1.3, (k & 1) || relK === 'Slag Chain' ? MAG.lava[3] : MAG.iron[2]);
    }

    // Hammered volcanic iron case with crisp lit rim + glowing magma veins so silhouette pops!
    K.ell(bg, cx, cy, Rc + 1.3, Rc + 1.3, MAG.rock[0]);
    K.ell(bg, cx, cy, Rc, Rc, (x, y, nx, ny) => {
      const a = Math.atan2(ny, nx), r = Math.hypot(nx, ny);
      const crack = Math.abs(Math.sin(a * 5 + r * 4 + seed)) < 0.095;
      if (crack) return r > 0.85 ? MAG.lava[4] : MAG.lava[3];
      if (r > 0.87) return nx + ny < 0.2 ? MAG.iron[3] : MAG.iron[1];
      return nx + ny < -0.25 ? MAG.iron[2] : nx + ny > 0.45 ? MAG.iron[0] : MAG.iron[1];
    });
    // Crisp glowing inner bezel collar
    K.ell(bg, cx, cy, Rd + 1.0, Rd + 1.0, (x, y, nx, ny) => (nx + ny < 0 ? MAG.lava[2] : MAG.lava[3]));
    // Forged crown + bow clearly silhouetted at 12 o'clock
    K.ell(bg, cx, cy - Rc - 3.6, 4.6, 4.0, (x, y, nx, ny) => (nx * nx + ny * ny < 0.25 ? 0 : MAG.rock[0]));
    K.ell(bg, cx, cy - Rc - 3.6, 3.8, 3.2, (x, y, nx, ny) => (nx * nx + ny * ny < 0.38 ? 0 : ny < 0 ? MAG.iron[3] : MAG.iron[2]));
    rect(bg, cx - 2, cy - Rc - 2, 5, 2, MAG.lava[3]);
    // Dark obsidian dial with glowing runic hour notches
    K.ell(bg, cx, cy, Rd, Rd, (x, y, nx, ny) => (nx * nx + ny * ny < 0.45 ? MAG.rock[1] : MAG.rock[0]));
    for (let h = 0; h < 12; h++) {
      const a = h * TAU / 12 - Math.PI / 2;
      const rx = cx + Math.cos(a) * (Rd - 1.7), ry = cy + Math.sin(a) * (Rd - 1.7);
      put(bg, rx, ry, h % 3 === 0 ? MAG.lava[4] : MAG.lava[2]);
      if (h % 3 === 0) put(bg, cx + Math.cos(a) * (Rd - 3.0), cy + Math.sin(a) * (Rd - 3.0), MAG.lava[3]);
    }

    const embers = Array.from({ length: frgK === 'Rising Embers' ? 16 : 10 }, () => ({
      x: LR.range(2, n - 2), y: LR.range(2, n - 2), vx: LR.range(-3, 3), vy: -LR.range(5, 11), ph: LR.range(0, TAU),
    }));
    const bursts = [];
    let mins = LR.range(0, 720), spin = 0, spinFrom = 0, spinTo = 0, spinT = -9, taps = 0;

    return (t, dt) => {
      for (const tp of g.input.taps()) {
        taps++; spinFrom = spin; spinTo = spin + 60 * (2 + Math.floor(K.hash(taps, 7, 19) * 4)); spinT = t;
        for (let q = 0; q < 8; q++) {
          const a = q * TAU / 8 + K.hash(taps, q, 3);
          bursts.push({ x: tp.x * n, y: tp.y * n, vx: Math.cos(a) * 16, vy: Math.sin(a) * 16 - 6, t0: t });
        }
      }
      if (t - spinT < 1.3) { const u = (t - spinT) / 1.3, e = u * u * (3 - 2 * u); spin = spinFrom + (spinTo - spinFrom) * e; } else spin = spinTo;
      if (g.input.down && g.input.inside) {
        const ang = Math.atan2(g.input.y * n - cy, g.input.x * n - cx) + Math.PI / 2;
        mins = (((ang / TAU) % 1 + 1) % 1) * 720;
        bursts.push({ x: g.input.x * n, y: g.input.y * n, vx: (K.hash(Math.floor(t * 20), 1, seed) - 0.5) * 10, vy: -10, t0: t });
      }

      d.set(bg.d);
      const pulse = 0.5 + 0.5 * Math.sin(t * 3.4);
      // Pulsing furnace heart balance window
      const wy = cy + Rd * 0.42;
      K.ell(g, cx, wy, 3.6, 3.6, (x, y, nx, ny) => {
        const q = nx * nx + ny * ny;
        return q < 0.25 ? MAG.lava[4] : q < 0.65 ? (pulse > 0.5 ? MAG.lava[3] : MAG.lava[2]) : MAG.lava[1];
      });
      // Red-hot forged hands
      const m = mins + t / 60 + spin;
      const aH = (m / 720) * TAU - Math.PI / 2, aM = (m % 60) / 60 * TAU - Math.PI / 2, aS = (Math.floor(t * 2) % 60) / 60 * TAU - Math.PI / 2;
      K.thick(g, cx, cy, cx + Math.cos(aH) * Rd * 0.55, cy + Math.sin(aH) * Rd * 0.55, 2, MAG.lava[3]);
      X.line(g, cx, cy, cx + Math.cos(aM) * Rd * 0.84, cy + Math.sin(aM) * Rd * 0.84, MAG.lava[4]);
      X.line(g, cx, cy, cx + Math.cos(aS) * Rd * 0.9, cy + Math.sin(aS) * Rd * 0.9, MAG.lava[2]);
      K.ell(g, cx, cy, 1.6, 1.6, MAG.lava[4]);

      // Rising forge embers
      for (const em of embers) {
        em.x = (em.x + (em.vx + Math.sin(t * 3 + em.ph) * 3) * dt + n) % n;
        em.y = (em.y + em.vy * dt + n) % n;
        put(g, em.x, em.y, Math.sin(t * 5 + em.ph) > 0.2 ? MAG.lava[4] : MAG.lava[2]);
      }
      for (let k = bursts.length - 1; k >= 0; k--) {
        const b = bursts[k], age = t - b.t0;
        if (age > 0.55 || age < 0) { bursts.splice(k, 1); continue; }
        put(g, b.x + b.vx * age, b.y + b.vy * age + 18 * age * age, age < 0.25 ? MAG.lava[4] : MAG.lava[2]);
      }
    };
  }

  add({
    name: 'Pocket Watch', countTraits: ["Dial","Surface","Rare Find"], seed: 0, sizes: [50], fps: 12,
    interactive: 'Tap to wind & spin time forward; hold and drag around the dial to scrub the hands and steer the lamp gleam.',
    recipe: 'A pocket watch lying on its chain under a warm desk lamp: open face, hunter lid, skeleton gearwork, moonphase or chronograph, on velvet, walnut, antique chart or a watchmaker mat. Tap to wind and spin time; hold and drag to scrub the hands and tilt the gleam. In homage to the Under the Loupe collection from Drop 03.',
    make(R, U, g) {
      const leg = legOf(g, 'Pocket Watch', ['Quicksilver Chrono', 'Astral Astrolabe', 'Molten Relic']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');
      if (leg) {
        if (leg.id === 0) return makeWatchMercury(leg, g);
        if (leg.id === 1) return makeWatchAstral(leg, g);
        return makeWatchMolten(leg, g);
      }

      const { n, d } = g, s = n / 50;
      const styleK = wroll(g, R, 'Open Face', [['Open Face', 34], ['Hunter', 24], ['Skeleton', 18], ['Moonphase', 14], ['Chronograph', 10]]);
      const caseK = wroll(g, R, 'Gold', [['Gold', 30], ['Silver', 25], ['Rose', 20], ['Gunmetal', 15], ['Bronze', 10]]);
      const dialK = wroll(g, R, 'Ivory', [['Ivory', 32], ['Cream', 22], ['Blue', 20], ['Black', 16], ['Emerald', 10]]);
      const surfK = wroll(g, R, 'Burgundy Velvet', [['Burgundy Velvet', 22], ['Forest Velvet', 16], ['Navy Velvet', 16], ['Walnut Desk', 18], ['Parchment Map', 14], ['Watchmaker Mat', 14]]);
      const fobK = wroll(g, R, 'T-bar', [['T-bar', 32], ['Seal', 26], ['Key', 24], ['Compass', 18]]);
      const rf = rareOf(g, 'Pocket Watch', 'Brass Loupe', 'Clockwork Scarab');
      T(g, 'Style', styleK); T(g, 'Case', caseK); T(g, 'Dial', dialK); T(g, 'Surface', surfK); T(g, 'Fob', fobK);
      T(g, 'Rare Find', rf.label);

      const M = CASES[caseK], DL = DIALS[dialK], C = CLOTHS[surfK], lid = styleK === 'Hunter';
      const markC = DL.mark || M[3], handC = DL.hand || M[3], ink = shade(C[0], 0.7);
      const Rc = (g.home ? 17 : lid ? R.range(14, 15.2) : R.range(15.5, 17.5)) * s, Rd = Rc - 3.4 * s;
      const ang0 = g.home ? -0.28 : lid ? R.range(-0.3, 0.2) : R.range(-0.55, 0.55);
      const cx = n * (g.home ? 0.54 : lid ? R.range(0.62, 0.67) : R.range(0.44, 0.56)), cy = n * 0.5 + Rc * 0.3 + 1;
      const up = [Math.sin(ang0), -Math.cos(ang0)], rt = [Math.cos(ang0), Math.sin(ang0)];
      const at = (u, w) => [cx + up[0] * u + rt[0] * w, cy + up[1] * u + rt[1] * w];
      const LA = Math.atan2(-1, -1);

      // ---- Static surface background
      const bg = { n, d: new Uint32Array(n * n) }, fa = R.range(0, TAU), fp = R.range(0, TAU), fq = R.range(0.11, 0.17);
      const lx = n * 0.12, ly = n * 0.1;
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        let v;
        const pool = 1 - Math.hypot(x - lx, y - ly) / (n * 1.15);
        if (surfK === 'Walnut Desk') {
          const pl = Math.floor((y + x * 0.18) / (8 * s)), gy = (y + x * 0.18) % (8 * s);
          v = 0.45 + pool * 0.5 + (K.hash(pl, 1, 3) - 0.5) * 0.2 + (K.hash(x >> 2, Math.floor(y + x * 0.18), pl) < 0.15 ? -0.12 : 0);
          v = gy < 1 ? 0.05 : v;
        } else if (surfK === 'Parchment Map') {
          v = 0.52 + pool * 0.42 + (K.hash(x >> 1, y >> 1, 7) - 0.5) * 0.12;
        } else if (surfK === 'Watchmaker Mat') {
          v = 0.42 + pool * 0.46 + (K.hash(x, y, 5) - 0.5) * 0.06;
        } else {
          const u = (x * Math.cos(fa) + y * Math.sin(fa)) * fq, w2 = (-x * Math.sin(fa) + y * Math.cos(fa)) * 0.07;
          const f = Math.sin(u + 1.6 * Math.sin(w2 + fp)) * 0.6 + Math.sin(u * 0.5 + w2 * 2 + fp) * 0.4;
          v = 0.3 + pool * 0.55 + f * 0.22;
        }
        bg.d[y * n + x] = C[clamp(Math.floor(v * 4.2), 0, 4)];
      }
      if (surfK === 'Parchment Map') {
        const ln = C[1];
        for (let y = 0; y < n; y += 10) for (let x = 0; x < n; x++) bg.d[y * n + x] = mix(bg.d[y * n + x], ln, 0.45);
        for (let x = 0; x < n; x += 10) for (let y = 0; y < n; y++) bg.d[y * n + x] = mix(bg.d[y * n + x], ln, 0.45);
        // Tiny compass rose in upper-right corner
        const rx = n - 7, ry = 7;
        X.line(bg, rx - 4, ry, rx + 4, ry, C[0]); X.line(bg, rx, ry - 4, rx, ry + 4, C[0]);
      } else if (surfK === 'Watchmaker Mat') {
        for (let x = 2; x < n - 2; x++) {
          put(bg, x, n - 3, C[4]);
          if (x % 4 === 0) put(bg, x, n - 4, C[4]);
          if (x % 8 === 0) put(bg, x, n - 5, C[4]);
        }
        // Tiny brass bench screws in upper corner
        put(bg, n - 6, 6, M[3]); put(bg, n - 5, 6, M[1]); put(bg, n - 9, 9, M[3]); put(bg, n - 9, 10, M[2]);
      }
      K.glow(bg, lx, ly, n * 0.55, LAMP, 4, 0.18);

      const shadowAt = (x, y, a) => { if (x >= 0 && y >= 0 && x < n && y < n) bg.d[y * n + x] = mix(bg.d[y * n + x], ink, a); };
      const side = g.home ? -1 : lid ? 1 : R.sign(), bowC = at(Rc + 4.6 * s, 0);
      const rot = (v, a) => [v[0] * Math.cos(a) - v[1] * Math.sin(a), v[0] * Math.sin(a) + v[1] * Math.cos(a)];
      const e1 = rot(up, side * R.range(1.5, 2.0)), e2 = rot(up, side * R.range(0.7, 1.0));
      const P0 = [bowC[0] + up[0] * 3 * s, bowC[1] + up[1] * 3 * s];
      const P1 = [P0[0] + up[0] * 8.5 * s + rt[0] * side * 5 * s, P0[1] + up[1] * 8.5 * s + rt[1] * side * 5 * s];
      const P2 = [cx + e2[0] * (Rc + 13 * s), cy + e2[1] * (Rc + 13 * s)];
      const P3 = [cx + e1[0] * (Rc + R.range(5, 8.5) * s), cy + e1[1] * (Rc + R.range(5, 8.5) * s)];
      const bez = u => { const a = 1 - u; return [0, 1].map(k => a * a * a * P0[k] + 3 * a * a * u * P1[k] + 3 * a * u * u * P2[k] + u * u * u * P3[k]); };
      const links = [];
      let prev = bez(0), acc = 0;
      for (let u = 0; u <= 1.0001; u += 0.004) {
        const p = bez(u); acc += Math.hypot(p[0] - prev[0], p[1] - prev[1]); prev = p;
        if (acc >= 1.9 * s || !links.length) { acc = 0; if (Math.hypot(p[0] - cx, p[1] - cy) > Rc + 1.5) links.push({ x: Math.round(p[0]), y: Math.round(p[1]), u, k: links.length }); }
      }
      for (const lk of links) for (let yy = -1; yy <= 1; yy++) for (let xx = -1; xx <= 1; xx++) shadowAt(lk.x + xx + 1, lk.y + yy + 1, 0.42);
      const endP = bez(1), endDir = [endP[0] - bez(0.96)[0], endP[1] - bez(0.96)[1]], el = Math.hypot(...endDir) || 1, ed = [endDir[0] / el, endDir[1] / el];

      const box = (u0, w0, hu, hw, fn) => {
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          const dx = x + 0.5 - cx, dy = y + 0.5 - cy, u = dx * up[0] + dy * up[1] - u0, w = dx * rt[0] + dy * rt[1] - w0;
          if (Math.abs(u) <= hu && Math.abs(w) <= hw) { const c = fn(u / hu, w / hw); if (c) bg.d[y * n + x] = c; }
        }
      };

      K.ell(bg, cx + 2 * s, cy + 2.5 * s, Rc + 0.5, Rc + 0.5, (x, y) => mix(bg.d[y * n + x], ink, 0.55));
      const rimMid = (Rc + Rd + 1.2 * s) / 2, rimHw = (Rc - Rd - 1.2 * s) / 2;
      const caseTone = (x, y, ox = cx, oy = cy) => {
        const dx = x + 0.5 - ox, dy = y + 0.5 - oy, r = Math.hypot(dx, dy), th = Math.atan2(dy, dx), q = (r - rimMid) / rimHw, f = q * Math.cos(th - LA);
        return f > 0.6 ? M[4] : f > 0.15 ? M[3] : f > -0.35 ? M[2] : M[1];
      };
      if (lid) {
        const [lx2, ly2] = at(0, -(2 * Rc + 1.5 * s));
        K.ell(bg, lx2 + 2 * s, ly2 + 2.5 * s, Rc + 0.5, Rc + 0.5, (x, y) => mix(bg.d[y * n + x], ink, 0.55));
        K.ell(bg, lx2, ly2, Rc + 1, Rc + 1, ink);
        K.ell(bg, lx2, ly2, Rc, Rc, (x, y) => caseTone(x, y, lx2, ly2));
        K.ell(bg, lx2, ly2, Rd + 1.2 * s, Rd + 1.2 * s, (x, y, nx, ny) => {
          const r = Math.hypot(nx, ny) * (Rd + 1.2 * s), a = Math.atan2(ny, nx), k = (nx + ny) * 0.7071;
          if (Math.abs(r - (Rd + 1.2 * s) * 0.66) < 0.5) return M[1];
          if (r < 3.6 * s) return r < 1.1 * s ? M[4] : Math.abs(Math.sin(2 * a)) > 0.75 ? M[1] : M[2];
          if (Math.abs(k + 0.35) < 0.09) return M[4];
          return k < -0.45 ? M[3] : k > 0.55 ? M[1] : M[2];
        });
        box(0, -(Rc + 0.8 * s), 2.5 * s, 1.3 * s, (u) => (u > 0 ? M[3] : M[1]));
      }
      // Chronograph side pushers
      if (styleK === 'Chronograph') {
        for (const ps of [-1, 1]) {
          const [px, py] = at(Rc * 0.88, ps * Rc * 0.58);
          K.ell(bg, px, py, 2.2 * s, 2.2 * s, ink);
          K.ell(bg, px, py, 1.4 * s, 1.4 * s, ps < 0 ? M[4] : M[2]);
        }
      }
      K.ell(bg, cx, cy, Rc + 1, Rc + 1, ink);
      K.ell(bg, cx, cy, Rc, Rc, (x, y) => caseTone(x, y));
      K.ell(bg, cx, cy, Rd + 1.2 * s, Rd + 1.2 * s, (x, y, nx, ny) => (nx + ny < -0.3 ? M[1] : nx + ny > 0.5 ? M[3] : M[2]));
      const bowR = 3.5 * s, bowCtr = Rc + 4.5 * s;
      box(bowCtr, 0, bowR + 1, bowR * 1.25 + 1, (u, w) => { const q = u * u + w * w; return q <= 1 && q > 0.22 ? ink : 0; });
      box(bowCtr, 0, bowR, bowR * 1.25, (u, w) => { const q = u * u + w * w; return q <= 1 && q > 0.36 ? (u > 0.3 || w < -0.4 ? M[3] : q > 0.8 ? M[1] : M[2]) : 0; });
      box(Rc + 1.4 * s, 0, 1.5 * s, 1.4 * s, (u, w) => (w < -0.3 ? M[3] : M[2]));
      box(Rc + 2.2 * s, 0, 1.3 * s, 2.4 * s, (u, w) => (Math.round((w + 1) * 2.4 * s) & 1 ? M[1] : u > 0 ? M[4] : M[3]));

      // Dial face
      const lit = DL.b, PLATE = mix(M[0], C[0], 0.45);
      K.ell(bg, cx, cy, Rd, Rd, (x, y, nx, ny) => (nx + ny < -0.75 ? lit[3] : nx + ny > 0.9 ? lit[1] : lit[2]));
      const chR = Rd - 3.4 * s;
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        const r = Math.hypot(x + 0.5 - cx, y + 0.5 - cy);
        if (Math.abs(r - chR) < 0.45) bg.d[y * n + x] = mix(bg.d[y * n + x], markC, 0.5);
      }
      for (let hI = 0; hI < 12; hI++) {
        const a = hI * TAU / 12, big = hI % 3 === 0;
        for (let rr = Rd - 2.5 * s; rr <= Rd - 0.8 * s; rr += 0.5) {
          const pu = Math.cos(a) * rr, pw = Math.sin(a) * rr, [mx, my] = at(pu, pw);
          put(bg, mx, my, markC);
          if (big) { const [mx2, my2] = at(pu - Math.sin(a) * 0.9, pw + Math.cos(a) * 0.9); put(bg, mx2, my2, markC); }
        }
      }
      // Style-specific dial apertures
      const winU = -Rd * 0.44, wr = Math.max(3.1, Rd * 0.31), [wx, wy] = at(winU, 0);
      const [mpx, mpy] = at(Rd * 0.38, 0);
      const [subLx, subLy] = at(0, -Rd * 0.46), [subRx, subRy] = at(0, Rd * 0.46);
      if (styleK === 'Skeleton') {
        K.ell(bg, cx, cy, chR - 0.5, chR - 0.5, PLATE);
        K.ell(bg, cx, cy, chR, chR, (x, y, nx, ny) => (nx * nx + ny * ny > 0.84 ? (nx + ny < 0 ? M[1] : M[3]) : 0));
      } else if (styleK === 'Moonphase') {
        K.ell(bg, mpx, mpy, Rd * 0.34, Rd * 0.25, (x, y, nx, ny) => (ny > 0.35 ? 0 : hx('#0c1638')));
        K.ell(bg, wx, wy, wr * 0.95, wr * 0.95, (x, y, nx, ny) => (nx * nx + ny * ny > 0.72 ? M[2] : lit[1]));
      } else if (styleK === 'Chronograph') {
        for (const [sx, sy] of [[subLx, subLy], [subRx, subRy]]) {
          K.ell(bg, sx, sy, Rd * 0.29, Rd * 0.29, (x, y, nx, ny) => (nx * nx + ny * ny > 0.66 ? markC : lit[0]));
        }
      } else {
        K.ell(bg, wx, wy, wr + 1, wr + 1, (x, y, nx, ny) => (nx + ny < 0 ? M[1] : M[3]));
      }

      // Precompute rim pixels & crystal glare indices so frame loop stays < 0.25 ms!
      const rimPts = [], crystPts = [];
      for (let y = Math.max(0, Math.floor(cy - Rc)); y <= Math.min(n - 1, Math.ceil(cy + Rc)); y++) {
        for (let x = Math.max(0, Math.floor(cx - Rc)); x <= Math.min(n - 1, Math.ceil(cx + Rc)); x++) {
          const dx = x + 0.5 - cx, dy = y + 0.5 - cy, r = Math.hypot(dx, dy);
          if (r <= Rc && r >= Rd + 1.2 * s) {
            const q = (r - rimMid) / rimHw;
            if (q > -0.2) rimPts.push(y * n + x, Math.atan2(dy, dx));
          } else if (r < Rd - 0.6 && dx <= 1 && dy <= 1) {
            crystPts.push(y * n + x, (dx + dy) * 0.7071 + Rd * 0.62);
          }
        }
      }

      let mins = g.home ? 10 * 60 + 9 : R.range(0, 720), sec0 = R.range(0, 60);
      let spin = 0, spinFrom = 0, spinTo = 0, spinT = -9, windBoost = -9, taps = 0;
      const JEWEL = hx('#d8304a'), STEEL = ramp('#3a4250 #6a7484 #aab4c2'), glow2 = mix(M[4], WHITE, 0.5);
      const ringPulses = [], sparks = [];
      const [crownX, crownY] = at(Rc + 3 * s, 0);

      const handLine = (a, len, w, c, tail) => {
        const [x1, y1] = at(Math.cos(a) * len, Math.sin(a) * len), [x0, y0] = at(-Math.cos(a) * tail, -Math.sin(a) * tail);
        X.line(g, x0 + 1, y0 + 1, x1 + 1, y1 + 1, (x, y) => {
          for (let q = 0; q < w; q++) {
            const xx = x + q, i = y * n + xx;
            if (xx >= 0 && y >= 0 && xx < n && y < n && (xx + 0.5 - cx) ** 2 + (y + 0.5 - cy) ** 2 < Rd * Rd) d[i] = mix(d[i], ink, 0.32);
          }
        });
        if (w > 1) K.thick(g, x0, y0, x1, y1, w, c); else X.line(g, x0, y0, x1, y1, c);
      };

      return (t, dt) => {
        for (const tq of g.input.taps()) {
          taps++;
          const tx = tq.x * n, ty = tq.y * n;
          if (Math.hypot(tx - crownX, ty - crownY) < 7 * s) {
            windBoost = t;
            for (let q = 0; q < 6; q++) {
              const a = q * TAU / 6 + K.hash(taps, q, 5);
              sparks.push({ x: crownX, y: crownY, vx: Math.cos(a) * 14, vy: Math.sin(a) * 14, t0: t });
            }
          } else {
            spinFrom = spin; spinTo = spin + 60 * (2 + Math.floor(K.hash(taps, 3, 7) * 4)); spinT = t; windBoost = t;
            ringPulses.push({ t0: t });
          }
        }
        if (t - spinT < 1.4) { const u = (t - spinT) / 1.4, e = u * u * (3 - 2 * u); spin = spinFrom + (spinTo - spinFrom) * e; } else spin = spinTo;

        // Hold & drag: scrub time directly + steer live lamp gleam!
        let dragLampA = null, compassAng = -Math.PI / 2 + 0.3 * Math.sin(t * 1.4);
        if (g.input.down && g.input.inside) {
          const mx = g.input.x * n, my = g.input.y * n;
          const dx = mx - cx, dy = my - cy;
          const u = dx * up[0] + dy * up[1], w = dx * rt[0] + dy * rt[1];
          const aPtr = Math.atan2(w, u);
          const norm = ((aPtr / TAU) % 1 + 1) % 1;
          mins = norm * 720;
          dragLampA = Math.atan2(dy, dx);
          compassAng = Math.atan2(my - endP[1], mx - endP[0]);
        }

        d.set(bg.d);
        const boost = t - windBoost < 1.8 ? 2.4 : 1.0;
        const m = mins + t / 60 + spin;

        // Style-specific animated dial complications
        if (styleK === 'Skeleton') {
          const gAng = t * 1.5 * boost + m * 0.08;
          drawGear(g, cx - 3.5 * s, cy - 2 * s, 4.8 * s, 9, gAng, M[2], M[4], JEWEL);
          drawGear(g, cx + 3.6 * s, cy + 1.5 * s, 4.0 * s, 8, -gAng * 1.2, STEEL[1], STEEL[2], M[4]);
          drawGear(g, wx, wy, 3.3 * s, 7, 2.2 * Math.sin(TAU * 1.3 * boost * t), M[3], M[4], JEWEL);
        } else if (styleK === 'Moonphase') {
          // Animated crescent moon & star in the upper night window
          const mp = (m / 360) % 1, moonX = mpx + (mp - 0.5) * 7 * s, moonY = mpy - 0.5 * s;
          if (Math.hypot(moonX - mpx, moonY - mpy) < Rd * 0.25) {
            K.ell(g, moonX, moonY, 1.8 * s, 1.8 * s, hx('#ffe68c'));
            K.ell(g, moonX + 0.9 * s, moonY - 0.4 * s, 1.5 * s, 1.5 * s, hx('#0c1638'));
          }
          put(g, mpx - 2.5 * s, mpy - 1.5 * s, WHITE); put(g, mpx + 2.5 * s, mpy - 1 * s, hx('#d8e6ff'));
          // Small seconds subdial at 6
          const sA = ((t + sec0) % 60) / 60 * TAU;
          X.line(g, wx, wy, wx + Math.sin(sA) * (wr - 1), wy - Math.cos(sA) * (wr - 1), DL.sec);
          put(g, wx, wy, M[4]);
        } else if (styleK === 'Chronograph') {
          const a1 = ((t * 2 + sec0) % 60) / 60 * TAU, a2 = (m % 30) / 30 * TAU;
          X.line(g, subLx, subLy, subLx + Math.sin(a1) * Rd * 0.2, subLy - Math.cos(a1) * Rd * 0.2, DL.sec);
          X.line(g, subRx, subRy, subRx + Math.sin(a2) * Rd * 0.2, subRy - Math.cos(a2) * Rd * 0.2, handC);
          put(g, subLx, subLy, M[4]); put(g, subRx, subRy, M[4]);
        } else {
          // Classic balance wheel behind its window
          const beta = 2.5 * Math.sin(TAU * 1.2 * boost * t) + 0.4 * Math.sin(TAU * 0.13 * t);
          K.ell(g, wx, wy, wr, wr, (x, y, nx, ny) => (nx + ny > 0.6 ? shade(PLATE, 0.8) : PLATE));
          const rimR = wr - 1.2 * s;
          for (let y = Math.floor(wy - wr); y <= Math.ceil(wy + wr); y++) for (let x = Math.floor(wx - wr); x <= Math.ceil(wx + wr); x++) {
            if (x < 0 || y < 0 || x >= n || y >= n) continue;
            const dx = x + 0.5 - wx, dy = y + 0.5 - wy, r = Math.hypot(dx, dy);
            if (r > wr - 0.4) continue;
            const a = Math.atan2(dy, dx), i = y * n + x;
            if (Math.abs(r - rimR) < 0.65) d[i] = Math.abs(wrapA((a - beta) * 2)) < 0.35 ? M[4] : Math.sin(a - LA) < -0.2 ? M[3] : M[2];
            else if (r < rimR && Math.abs(Math.sin(a - beta)) * r < 0.55) d[i] = M[2];
          }
          X.line(g, wx - (wr - 0.6) * 0.75, wy + (wr - 0.6) * 0.65, wx, wy, (x, y) => { put(g, x, y, STEEL[1]); put(g, x, y - 1, STEEL[2]); });
          put(g, wx, wy, JEWEL); put(g, wx - 1, wy - 1, mix(JEWEL, WHITE, 0.5));
        }

        // Hour, minute and ticking second hands
        const hA = (m / 720) * TAU, mA = (m % 60) / 60 * TAU;
        handLine(hA, Rd * 0.38, 2, handC, 1.5 * s);
        handLine(hA, Rd * 0.56, 1, handC, 0);
        handLine(mA, Rd * 0.84, Math.max(1, Math.round(1.4 * s)), handC, 2 * s);
        if (styleK !== 'Moonphase') {
          const sc = Math.floor(t + sec0), rec = (t + sec0) % 1 < 0.09 ? 0.025 : 0, sA = (sc % 60) / 60 * TAU + rec;
          handLine(sA, Rd * 0.9, 1, DL.sec, 3 * s);
        }
        K.ell(g, cx, cy, 1.6 * s, 1.6 * s, (x, y, nx, ny) => (nx + ny < 0 ? M[3] : M[1]));
        put(g, cx - 0.5, cy - 0.5, M[4]);

        // Precomputed crystal glare streaks (fast!)
        const off = dragLampA !== null ? Math.cos(dragLampA) * 3 * s : Math.sin(t * 0.25) * 1.5 * s;
        const cMix = DL.dark ? 0.14 : 0.24;
        for (let j = 0; j < crystPts.length; j += 2) {
          const k = crystPts[j + 1] + off;
          if (Math.abs(k) < 0.8 * s || Math.abs(k - 2.6 * s) < 0.5 * s) d[crystPts[j]] = mix(d[crystPts[j]], WHITE, cMix);
        }

        // Precomputed sliding bezel gleam
        const ga = dragLampA !== null ? dragLampA : LA + 0.55 * Math.sin(t * 0.37) + 0.25 * Math.sin(t * 0.91);
        for (let j = 0; j < rimPts.length; j += 2) {
          const da = Math.abs(wrapA(rimPts[j + 1] - ga));
          if (da < 0.32) d[rimPts[j]] = da < 0.14 ? glow2 : M[4];
        }
        const pk = dragLampA !== null ? 0.9 : Math.sin(t * 0.9 + 1);
        if (pk > 0.55) {
          star4(g, cx + Math.cos(ga) * (rimMid + rimHw * 0.4), cy + Math.sin(ga) * (rimMid + rimHw * 0.4), pk > 0.85 ? 3 : 2, glow2, WHITE);
        }

        // Chain with traveling glint
        const gl = (t * 0.15) % 1.6;
        for (const lk of links) {
          const face = lk.k % 2 === 0, hot = Math.abs(lk.u - gl) < 0.045;
          if (face) {
            for (let yy = -1; yy <= 1; yy++) for (let xx = -1; xx <= 1; xx++) if (xx || yy) put(g, lk.x + xx, lk.y + yy, hot ? M[4] : yy < 0 || xx < 0 ? M[3] : M[1]);
          } else put(g, lk.x, lk.y, hot ? M[4] : M[2]);
        }

        // Fob at chain end (T-bar, Seal, Key, or live mini Compass!)
        const fx = Math.round(endP[0] + ed[0] * 2 * s), fy = Math.round(endP[1] + ed[1] * 2 * s);
        if (fobK === 'T-bar') {
          X.line(g, fx - ed[1] * 3.5 * s, fy + ed[0] * 3.5 * s, fx + ed[1] * 3.5 * s, fy - ed[0] * 3.5 * s, (x, y) => { put(g, x + 1, y + 1, ink); });
          X.line(g, fx - ed[1] * 3.5 * s, fy + ed[0] * 3.5 * s, fx + ed[1] * 3.5 * s, fy - ed[0] * 3.5 * s, (x, y) => { put(g, x, y, M[3]); put(g, x, y - 1, M[4]); });
        } else if (fobK === 'Seal') {
          K.ell(g, fx + ed[0] * 2 * s + 1, fy + ed[1] * 2 * s + 1, 3 * s, 3 * s, ink);
          K.ell(g, fx + ed[0] * 2 * s, fy + ed[1] * 2 * s, 3 * s, 3 * s, (x, y, nx, ny) => (nx * nx + ny * ny < 0.4 ? (nx + ny < -0.3 ? hx('#5ec0a0') : hx('#1e7a62')) : nx + ny < 0 ? M[3] : M[1]));
        } else if (fobK === 'Compass') {
          const kx = fx + ed[0] * 2 * s, ky = fy + ed[1] * 2 * s;
          K.ell(g, kx + 1, ky + 1, 3.2 * s, 3.2 * s, ink);
          K.ell(g, kx, ky, 3.1 * s, 3.1 * s, (x, y, nx, ny) => (nx * nx + ny * ny < 0.55 ? hx('#f0e6cc') : nx + ny < 0 ? M[4] : M[1]));
          X.line(g, kx, ky, kx + Math.cos(compassAng) * 2.1 * s, ky + Math.sin(compassAng) * 2.1 * s, hx('#c83232'));
          X.line(g, kx, ky, kx - Math.cos(compassAng) * 1.8 * s, ky - Math.sin(compassAng) * 1.8 * s, hx('#263248'));
        } else {
          const kx = fx + ed[0] * 2 * s, ky = fy + ed[1] * 2 * s;
          K.ell(g, kx, ky, 2.4 * s, 2.4 * s, (x, y, nx, ny) => (nx * nx + ny * ny < 0.3 ? 0 : nx + ny < 0 ? M[3] : M[2]));
          X.line(g, kx + ed[0] * 2 * s, ky + ed[1] * 2 * s, kx + ed[0] * 7 * s, ky + ed[1] * 7 * s, (x, y) => { put(g, x, y, M[2]); put(g, x + 1, y + 1, ink); });
          const bx = kx + ed[0] * 6 * s, by = ky + ed[1] * 6 * s;
          X.line(g, bx, by, bx - ed[1] * 2 * s, by + ed[0] * 2 * s, M[3]);
        }

        // Tap chime ring pulses & winding sparks
        for (let k = ringPulses.length - 1; k >= 0; k--) {
          const rp = ringPulses[k], age = t - rp.t0;
          if (age > 0.55 || age < 0) { ringPulses.splice(k, 1); continue; }
          const rad = Rc + age * 10 * s, fade = 1 - age / 0.55;
          for (let a = 0; a < 28; a++) {
            const ang = a * TAU / 28, px = Math.round(cx + Math.cos(ang) * rad), py = Math.round(cy + Math.sin(ang) * rad);
            if (px >= 0 && py >= 0 && px < n && py < n) d[py * n + px] = mix(d[py * n + px], glow2, fade * 0.85);
          }
        }
        for (let k = sparks.length - 1; k >= 0; k--) {
          const sp = sparks[k], age = t - sp.t0;
          if (age > 0.45 || age < 0) { sparks.splice(k, 1); continue; }
          put(g, sp.x + sp.vx * age, sp.y + sp.vy * age, age < 0.2 ? WHITE : M[4]);
        }

        // Rare Find (Standard prints only): Tier 1 Brass Loupe / Tier 2 Clockwork Scarab
        if (rf.tier === 1) {
          // Watchmaker's gleaming brass magnifying loupe with sapphire-glinted lens resting in the upper-right corner!
          const lx0 = clamp(Math.round(n * 0.84), 8, n - 7), ly0 = clamp(Math.round(n * 0.16), 7, n - 10);
          K.ell(g, lx0 + 1, ly0 + 1, 5.2 * s, 5.2 * s, ink);
          K.ell(g, lx0, ly0, 5.0 * s, 5.0 * s, (x, y, nx, ny) => {
            const q = nx * nx + ny * ny;
            if (q > 0.52) return nx + ny < -0.15 ? hx('#ffe898') : nx + ny > 0.4 ? hx('#7a541c') : hx('#c8983c');
            const sh = Math.sin(t * 2.2) * 0.35;
            if (Math.abs((nx + ny) - sh) < 0.25) return WHITE;
            return q < 0.22 ? hx('#84c8ec') : hx('#386898');
          });
          if (Math.sin(t * 3.2) > 0.45) star4(g, lx0 - 2, ly0 - 2, 1, hx('#fff0a8'), WHITE);
        } else if (rf.tier === 2) {
          // Jeweled gold-and-turquoise Clockwork Scarab orbiting smoothly around the watch bezel!
          const a = t * 0.65;
          const sr = Rc + 3.2 * s;
          const sx = clamp(Math.round(cx + Math.cos(a) * sr), 4, n - 5);
          const sy = clamp(Math.round(cy + Math.sin(a) * sr), 4, n - 5);
          const tick = (Math.floor(t * 10) & 1);
          const g1 = hx('#8c5e18'), g2 = hx('#e0b040'), g3 = hx('#fff0a4'), tq = hx('#3cc4c0');
          put(g, sx, sy - 2, g2); // head
          put(g, sx - 1, sy - 1, tq); put(g, sx, sy - 1, g3); put(g, sx + 1, sy - 1, tq);
          put(g, sx - 1, sy, g2); put(g, sx, sy, tq); put(g, sx + 1, sy, g2);
          put(g, sx - 1, sy + 1, g1); put(g, sx, sy + 1, g2); put(g, sx + 1, sy + 1, g1);
          // Ticking brass legs
          put(g, sx - 2, sy - 1 + tick, g1); put(g, sx + 2, sy - tick, g1);
          put(g, sx - 2, sy + 1 - tick, g1); put(g, sx + 2, sy + 1 - (1 - tick), g1);
          if (Math.sin(t * 6) > 0.5) put(g, sx, sy - 1, WHITE);
        }
      };
    },
  });

  // ================================================================ 3. BUBBLE WAND
  // Light line (standard): high sun on the open side; calm sky & setting behind. Each bubble is see-through:
  // iridescent rim, soft internal bands, crisp bright window highlight facing the sun (brightest point).
  const BUB_LIGHT = {
    Noon: { sky: ramp('#5894d4 #6ea8dc #86bee6'), cloud: hx('#bedaf2'), hedge: ramp('#1c3e30 #26563a #387044 #56885a'), lawn: ramp('#4c8442 #5e9a4a #74ae56'), sun: hx('#fff6d8'), ink: hx('#16202a'), dark: false },
    Morning: { sky: ramp('#78a2c8 #90b6d6 #b2cee2'), cloud: hx('#d2e2ee'), hedge: ramp('#1e3a34 #28503e #3a684a #56805e'), lawn: ramp('#4e7c4c #608e56 #76a266'), sun: hx('#fffaee'), ink: hx('#18202c'), dark: false },
    Golden: { sky: ramp('#6274b0 #a87e9e #e4a67e'), cloud: hx('#f6cca4'), hedge: ramp('#242c1e #364026 #525830 #767440'), lawn: ramp('#586430 #6e7838 #8a8e42'), sun: hx('#ffe29c'), ink: hx('#1e1622'), dark: false },
    Twilight: { sky: ramp('#141c3c #262e5c #4c4276'), cloud: hx('#7e6896'), hedge: ramp('#0c1824 #142434 #1e3446 #2c465a'), lawn: ramp('#12222c #1a303a #26424c'), sun: hx('#ffb488'), ink: hx('#0a0d1c'), dark: true },
  };
  const WAND_COLS = {
    Pink: ramp('#6a1e4a #a83a78 #e070a8 #ffaad0'),
    Blue: ramp('#16306a #2a56a8 #4a88e0 #8cc0ff'),
    Yellow: ramp('#6a4a0a #b08414 #e8c034 #fff08a'),
    Purple: ramp('#3a1e6a #6a3aa8 #9a68e0 #c8a8ff'),
    Coral: ramp('#6e2420 #b24438 #ec7660 #ffb49c'),
  };
  const SKINS = [ramp('#7a4c3a #b07656 #d49a78 #ecbc98'), ramp('#6a4230 #9a643e #c08658 #dca878'), ramp('#4a2a1c #74482e #986642 #b8845a')];
  const IRI = ramp('#ff9ad8 #ffd27a #9af0c8 #84ccff #c8a4ff');

  function makeBubbleDeepSea(leg, g) {
    const { n, d } = g, s = n / 50, LR = leg.R;
    const bioK = lpick(LR, [['Abyss Cyan', 26], ['Coral Magenta', 26], ['Electric Gold', 24], ['Violet Trench', 24]]);
    const reefK = lpick(LR, [['Kelp Forest', 36], ['Sunken Arch', 34], ['Thermal Vent', 30]]);
    const wandK = lpick(LR, [['Pearl Ring', 36], ['Coral Trident', 34], ['Nautilus Loop', 30]]);
    T(g, 'Biolume', bioK); T(g, 'Reef', reefK); T(g, 'Wand', wandK);

    const BIO = {
      'Abyss Cyan': { water: ramp('#040c1e #081a36 #0f2c52 #1a4470'), glow: hx('#5ceeff'), sec: hx('#a8f8ff'), coral: ramp('#163a48 #2a6e7c #54b8c4 #a6f2f6') },
      'Coral Magenta': { water: ramp('#0a081e #161236 #261e52 #3a2e72'), glow: hx('#ff6ec8'), sec: hx('#ffc0ec'), coral: ramp('#4a1434 #88285e #cc5294 #ffa0d4') },
      'Electric Gold': { water: ramp('#06101c #0c2034 #16364e #24506c'), glow: hx('#ffd85c'), sec: hx('#fff2a8'), coral: ramp('#4a2c0c #8c5618 #d08c32 #ffe088') },
      'Violet Trench': { water: ramp('#07081c #121236 #201e56 #323078'), glow: hx('#b888ff'), sec: hx('#e4ccff'), coral: ramp('#2a184c #56328c #8e60cc #d2b4ff') },
    }[bioK];
    const ink = BIO.water[0], seed = LR.int(1, 1e6), side = LR.sign();
    const X0 = x => (side > 0 ? x : n - 1 - x);

    // Precompute abyssal water + caustic light shafts + reef silhouette
    const bg = { n, d: new Uint32Array(n * n) };
    K.bands(bg, 0, n, BIO.water);
    // Caustic sunlight shafts from top surface
    for (let k = 0; k < 3; k++) {
      const rx = n * (0.2 + k * 0.3);
      for (let y = 0; y < n * 0.72; y++) for (let x = 0; x < n; x++) {
        const u = Math.abs(x - (rx + y * 0.25 * side)) / (4.5 * s);
        if (u < 1) bg.d[y * n + x] = mix(bg.d[y * n + x], BIO.glow, (1 - u) * (1 - y / (n * 0.72)) * 0.2);
      }
    }
    // Seabed floor
    for (let x = 0; x < n; x++) {
      const fy = Math.round(n - 5 - 2 * Math.sin(x * 0.16 + seed));
      for (let y = fy; y < n; y++) bg.d[y * n + x] = y === fy ? BIO.water[2] : BIO.water[0];
    }
    if (reefK === 'Sunken Arch') {
      const ax = X0(n * 0.68), ay = n - 2;
      K.ell(bg, ax, ay, 13 * s, 16 * s, (x, y, nx, ny) => {
        const q = nx * nx + ny * ny;
        return q > 0.45 && q <= 1 ? (nx < 0 ? BIO.water[2] : BIO.water[1]) : 0;
      });
    } else if (reefK === 'Thermal Vent') {
      const vx = X0(n * 0.72);
      for (let y = n - 14; y < n; y++) {
        const hw = 2 + (y - (n - 14)) * 0.35;
        for (let x = Math.round(vx - hw); x <= Math.round(vx + hw); x++) put(bg, x, y, y < n - 12 ? BIO.glow : BIO.water[1]);
      }
      K.glow(bg, vx, n - 14, 9 * s, BIO.glow, 3, 0.35);
    }

    const L0 = [X0(n * 0.26), n * 0.62], fist = [X0(n * 0.14), n * 0.92];
    const bubbles = [], motes = [], Lr = K.layer(n);
    let cnt = 0, nextB = 0.2, dragOff = [0, 0], dragEmit = 0;
    const spawn = (x, y, r, vx, vy, t) => {
      cnt++;
      bubbles.push({ x, y, r, vx, vy, t0: t, life: 5 + 4 * K.hash(cnt, 2, seed), ph: K.hash(cnt, 3, seed) * TAU, popT: -1 });
      if (bubbles.length > 9) bubbles.shift();
    };
    const popB = (b, t) => {
      b.popT = t;
      for (let q = 0; q < 7; q++) {
        const a = q * TAU / 7 + b.ph;
        motes.push({ x: b.x + Math.cos(a) * b.r * 0.6, y: b.y + Math.sin(a) * b.r * 0.6, vx: Math.cos(a) * 10, vy: Math.sin(a) * 10 - 6, t0: t });
      }
    };
    for (let k = 0; k < 4; k++) spawn(X0(n * (0.4 + k * 0.14)), n * (0.2 + k * 0.16), (4 + (k % 3) * 1.4) * s, side * 2, -5, -2 + k * 0.5);

    const drawBioBubble = (bx, by, r, ph, t) => {
      const rx = r * (1 + 0.08 * Math.sin(t * 4 + ph)), ry = r * (1 - 0.07 * Math.sin(t * 4 + ph));
      for (let y = Math.max(0, Math.floor(by - ry)); y <= Math.min(n - 1, Math.ceil(by + ry)); y++) {
        for (let x = Math.max(0, Math.floor(bx - rx)); x <= Math.min(n - 1, Math.ceil(bx + rx)); x++) {
          const nx = (x + 0.5 - bx) / rx, ny = (y + 0.5 - by) / ry, q = nx * nx + ny * ny;
          if (q > 1) continue;
          const i = y * n + x, b0 = d[i];
          let c = q > 0.58 ? mix(b0, BIO.glow, q > 0.8 ? 0.85 : 0.48) : mix(b0, BIO.sec, 0.18);
          if ((nx - 0.35 * side) ** 2 + (ny + 0.38) ** 2 < 0.06) c = WHITE;
          d[i] = c;
        }
      }
    };

    return (t, dt) => {
      for (const tp of g.input.taps()) {
        const tx = tp.x * n, ty = tp.y * n;
        const hit = bubbles.find(b => b.popT < 0 && Math.hypot(b.x - tx, b.y - ty) < b.r + 2);
        if (hit) popB(hit, t);
        else spawn(L0[0] + dragOff[0], L0[1] + dragOff[1], (4.5 + 2.5 * K.hash(cnt + 1, 5, seed)) * s, (tx - L0[0]) * 0.45, -7, t);
      }
      if (g.input.down && g.input.inside) {
        const tx = clamp(g.input.x * n - L0[0], -10, 14) * 0.65, ty = clamp(g.input.y * n - L0[1], -14, 10) * 0.65;
        dragOff[0] += (tx - dragOff[0]) * Math.min(1, dt * 8);
        dragOff[1] += (ty - dragOff[1]) * Math.min(1, dt * 8);
        if (t - dragEmit > 0.24) {
          dragEmit = t;
          spawn(L0[0] + dragOff[0], L0[1] + dragOff[1], (3.4 + 2.2 * K.hash(cnt, 7, seed)) * s, side * 4 + (dragOff[0] * 0.4), -8, t);
        }
      } else { dragOff[0] *= 0.88; dragOff[1] *= 0.88; }

      const lp = [L0[0] + dragOff[0] + Math.sin(t * 1.3) * 1.4, L0[1] + dragOff[1] + Math.cos(t * 1.0) * 1.2];
      if (t >= nextB) {
        nextB = t + 1.1;
        spawn(lp[0] + side * 4, lp[1] - 2, (4.2 + 2.6 * K.hash(cnt, 4, seed)) * s, side * 4.5, -6.5, t);
      }

      d.set(bg.d);
      // Swaying kelp fronds framing edges
      if (reefK === 'Kelp Forest') {
        for (const kx of [X0(n - 5), X0(n - 11), X0(5)]) {
          for (let y = n - 24; y < n - 3; y++) {
            const sway = Math.sin(t * 1.8 + y * 0.15 + kx) * 1.8;
            put(g, kx + sway, y, BIO.water[2]); put(g, kx + sway + 1, y, BIO.water[1]);
          }
        }
      }
      // Underwater pearl & coral wand
      X.line(Lr, lp[0], lp[1] + 5, fist[0] + dragOff[0] * 0.4, fist[1], (x, y) => { put(Lr, x, y, BIO.coral[2]); put(Lr, x + side, y, BIO.coral[1]); });
      if (wandK === 'Coral Trident') {
        for (const ox of [-3.5, 0, 3.5]) X.line(Lr, lp[0] + ox, lp[1] - 4, lp[0] + ox * 0.6, lp[1] + 4, BIO.coral[3]);
        X.line(Lr, lp[0] - 4, lp[1] + 2, lp[0] + 4, lp[1] + 2, BIO.coral[2]);
      } else {
        K.ell(Lr, lp[0], lp[1], 5.2, 5.6, (x, y, nx, ny) => {
          const q = nx * nx + ny * ny;
          if (q < 0.56) return 0;
          return (ny < -0.3 || (wandK === 'Nautilus Loop' && nx * side > 0.2)) ? BIO.coral[3] : BIO.coral[2];
        });
      }
      put(Lr, lp[0], lp[1] + 5, WHITE); // pearl gem
      K.commit(g, Lr, ink);

      // Update & draw rising bioluminescent bubbles
      for (let k = bubbles.length - 1; k >= 0; k--) {
        const b = bubbles[k];
        if (b.popT >= 0) { if (t - b.popT > 0.22) bubbles.splice(k, 1); continue; }
        b.x += (b.vx + Math.sin(t * 2.5 + b.ph) * 3) * dt;
        b.y += b.vy * dt;
        b.vx *= 0.96;
        if (b.y < -b.r - 2 || b.x < -b.r - 2 || b.x > n + b.r + 2) { bubbles.splice(k, 1); continue; }
        if (t - b.t0 > b.life) { popB(b, t); continue; }
        drawBioBubble(b.x, b.y, b.r, b.ph, t);
      }
      for (let k = motes.length - 1; k >= 0; k--) {
        const m = motes[k], age = t - m.t0;
        if (age > 0.75 || age < 0) { motes.splice(k, 1); continue; }
        put(g, m.x + m.vx * age, m.y + m.vy * age, age < 0.35 ? WHITE : BIO.glow);
      }
    };
  }

  function makeBubbleEclipse(leg, g) {
    // Light line: pitch cosmic void pierced by a blazing total solar eclipse high in the open sky;
    // a white-hot diamond-ring flare burns on the umbral rim with tapered corona streamers, while
    // a glowing rim-silhouetted wand streams crisp eclipse-ring bubbles across the open cosmos below.
    const { n, d } = g, s = n / 50, LR = leg.R;
    const corK = lpick(LR, [['Solar Gold', 28], ['Blue Diamond', 26], ['Blood Corona', 24], ['Violet Prominence', 22]]);
    const phenK = lpick(LR, [['Diamond Ring', 36], ['Twin Eclipses', 34], ['Prominence Arc', 30]]);
    const orbK = lpick(LR, [['Eclipse Orbs', 36], ['Corona Rings', 34], ['Starlight Lenses', 30]]);
    T(g, 'Corona', corK); T(g, 'Phenomenon', phenK); T(g, 'Orbs', orbK);

    const COR = {
      'Solar Gold': {
        void: ramp('#040510 #080b1c #121734'),
        cor: ramp('#4a140c #9e3812 #ea8622 #ffd866 #fff9dc'),
        star: hx('#ffeec4'),
      },
      'Blue Diamond': {
        void: ramp('#040712 #081024 #101e40'),
        cor: ramp('#0e2a58 #1e62a8 #4cb8f0 #a6ecff #f4feff'),
        star: hx('#dcf8ff'),
      },
      'Blood Corona': {
        void: ramp('#0a0410 #16081e #261032'),
        cor: ramp('#540a16 #a81c2e #ec4c46 #ffa078 #fff0dc'),
        star: hx('#ffe0d4'),
      },
      'Violet Prominence': {
        void: ramp('#060414 #0e0a26 #1c1442'),
        cor: ramp('#361060 #782ab8 #c664f2 #f4b4ff #fff6ff'),
        star: hx('#f4deff'),
      },
    }[corK];
    const VD = COR.void, CR = COR.cor;
    const seed = LR.int(1, 1e6), side = LR.sign();
    const X0 = x => (side > 0 ? x : n - 1 - x);

    // ---- Precompute pitch cosmic void + tight iconic total solar eclipse in upper-open sky
    const bg = { n, d: new Uint32Array(n * n) };
    K.bands(bg, 0, n, [VD[0], VD[1], VD[0]]);

    // Position the Total Solar Eclipse proudly in the upper-open quadrant (never overlapped by bubbles!)
    const ex = X0(n * 0.72), ey = n * 0.25;
    const eR = (phenK === 'Prominence Arc' ? 7.6 : phenK === 'Twin Eclipses' ? 6.4 : 7.0) * s;
    const wingA = -0.32 * side;
    const cw = Math.cos(wingA), sw = Math.sin(wingA);

    // Tight, crisp feathered corona streamers fading cleanly into pitch space!
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const dx = x + 0.5 - ex, dy = y + 0.5 - ey;
      const r = Math.hypot(dx, dy);
      if (r <= eR - 0.2) continue;
      const rx = dx * cw + dy * sw, ry = -dx * sw + dy * cw;
      const ang = Math.atan2(ry, rx);
      const wing = Math.pow(Math.abs(Math.cos(ang)), 3.2) * 1.35 + 0.22;
      const plume = 0.16 * Math.sin(ang * 8 + seed) + 0.10 * Math.cos(ang * 14);
      const reach = (6.2 * wing + 1.8 * plume + 2.2) * s;
      const dist = r - eR;
      if (dist < reach) {
        const u = 1 - dist / reach;
        const glow = u * u * u * (0.85 + 0.35 * wing);
        if (dist < 1.25 * s) bg.d[y * n + x] = CR[4];
        else if (glow > 0.42) bg.d[y * n + x] = CR[3];
        else if (glow > 0.19) bg.d[y * n + x] = CR[2];
        else if (glow > 0.07) bg.d[y * n + x] = CR[1];
        else if (glow > 0.025) bg.d[y * n + x] = mix(bg.d[y * n + x], CR[0], 0.85);
      }
    }

    // Phenomenon-specific cosmic backdrop feature (cleanly separated in upper-near sky!)
    if (phenK === 'Twin Eclipses') {
      // Sleek silhouetted ringed planet in the upper-near corner
      const px2 = X0(n * 0.22), py2 = n * 0.20, r2 = 3.6 * s;
      for (let a = 0; a < 48; a++) {
        const ang = a * TAU / 48;
        const rx = Math.cos(ang) * r2 * 2.1, ry = Math.sin(ang) * r2 * 0.52;
        const qx = px2 + rx * 0.92 - ry * 0.38 * side, qy = py2 + rx * 0.38 * side + ry * 0.92;
        if (Math.sin(ang) < 0) put(bg, qx, qy, CR[2]);
      }
      K.ell(bg, px2, py2, r2 + 0.5, r2 + 0.5, (x, y, nx, ny) => (nx * side > 0.25 ? CR[3] : VD[1]));
      K.ell(bg, px2, py2, r2 - 0.35, r2 - 0.35, VD[0]);
      for (let a = 0; a < 48; a++) {
        const ang = a * TAU / 48;
        const rx = Math.cos(ang) * r2 * 2.1, ry = Math.sin(ang) * r2 * 0.52;
        const qx = px2 + rx * 0.92 - ry * 0.38 * side, qy = py2 + rx * 0.38 * side + ry * 0.92;
        if (Math.sin(ang) >= 0) put(bg, qx, qy, CR[4]);
      }
    } else if (phenK === 'Prominence Arc') {
      // Fiery arching solar plasma prominence loops off the umbral limb + shooting comet
      for (const [pa, pr] of [[-2.25 * side, 2.9 * s], [0.95 * side, 2.5 * s]]) {
        const lx = ex + Math.cos(pa) * (eR + 0.4), ly = ey + Math.sin(pa) * (eR + 0.4);
        for (let k = 0; k < 20; k++) {
          const ang = pa - 1.2 + (k / 19) * 2.4;
          const px = lx + Math.cos(ang) * pr, py = ly + Math.sin(ang) * pr;
          if (Math.hypot(px - ex, py - ey) > eR + 0.1) put(bg, px, py, k > 4 && k < 15 ? CR[3] : CR[2]);
        }
      }
      const c0 = [X0(n * 0.15), n * 0.18], c1 = [X0(n * 0.38), n * 0.08];
      X.line(bg, c0[0], c0[1], c1[0], c1[1], (x, y) => {
        if (x >= 0 && y >= 0 && x < n && y < n) bg.d[y * n + x] = mix(bg.d[y * n + x], CR[3], 0.55);
      });
      star4(bg, c0[0], c0[1], 1, CR[4], WHITE);
    }

    // Razor-clean pitch umbral moon disc + incandescent thin inner corona ring
    K.ell(bg, ex, ey, eR + 0.7, eR + 0.7, (x, y, nx, ny) => (Math.hypot(nx, ny) > 0.85 ? CR[4] : VD[0]));
    K.ell(bg, ex, ey, eR - 0.15, eR - 0.15, VD[0]);

    // Crisp deep-space starfield (outside the eclipse disc!)
    const stars = [];
    for (let k = 0; k < 34; k++) {
      const sx = LR.int(1, n - 2), sy = LR.int(1, n - 2);
      if (Math.hypot(sx - ex, sy - ey) < eR + 2.4) continue;
      const big = k < 7;
      stars.push({ x: sx, y: sy, ph: LR.range(0, TAU), big });
      put(bg, sx, sy, big ? COR.star : mix(COR.star, VD[2], 0.55));
    }

    // Blazing Diamond-Ring Flare pinned to the eclipse rim facing the wand!
    const diaAng = Math.atan2(n * 0.62 - ey, X0(n * 0.22) - ex) - 0.45 * side;
    const diaX = ex + Math.cos(diaAng) * (eR + 0.35), diaY = ey + Math.sin(diaAng) * (eR + 0.35);

    // ---- Wand & Eclipse-Bubble simulation (bubbles drift cleanly through the lower-open cosmos!)
    const L0 = [X0(n * 0.23), n * 0.58], fist = [X0(n * 0.12), n * 0.96];
    const bubbles = [], sparks = [], rings = [], Lr = K.layer(n);
    let cnt = 0, nextB = 0.85, dragOff = [0, 0], dragEmit = -9, wandFlare = -9;

    const spawn = (x, y, r, vx, vy, t) => {
      cnt++;
      bubbles.push({ x, y, r, vx, vy, t0: t, life: 5.5 + 3.5 * K.hash(cnt, 2, seed), ph: K.hash(cnt, 3, seed) * TAU, popT: -1 });
      if (bubbles.length > 6) bubbles.shift();
    };
    const popOrb = (b, t) => {
      b.popT = t;
      rings.push({ x: b.x, y: b.y, r0: b.r * 0.8, t0: t });
      for (let q = 0; q < 8; q++) {
        const a = q * TAU / 8 + b.ph;
        sparks.push({ x: b.x + Math.cos(a) * b.r * 0.5, y: b.y + Math.sin(a) * b.r * 0.5, vx: Math.cos(a) * 14, vy: Math.sin(a) * 14, t0: t });
      }
    };
    // Pre-populate 3 cleanly separated floating eclipse orbs in the open middle/lower cosmos (zero eclipse overlap!)
    spawn(X0(n * 0.44), n * 0.56, 4.3 * s, side * 3.0, 0.35, -1.6);
    spawn(X0(n * 0.64), n * 0.66, 5.1 * s, side * 2.8, 0.20, -1.1);
    spawn(X0(n * 0.82), n * 0.76, 3.8 * s, side * 2.6, 0.45, -0.6);

    const drawEclipseOrb = (bx, by, r, ph, t) => {
      const sunA = Math.atan2(ey - by, ex - bx);
      const scx = Math.cos(sunA), scy = Math.sin(sunA);
      const rx = r * (1 + 0.04 * Math.sin(t * 3.6 + ph)), ry = r * (1 - 0.04 * Math.sin(t * 3.6 + ph));
      const x0 = Math.max(0, Math.floor(bx - rx - 1)), x1 = Math.min(n - 1, Math.ceil(bx + rx + 1));
      const y0 = Math.max(0, Math.floor(by - ry - 1)), y1 = Math.min(n - 1, Math.ceil(by + ry + 1));
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const nx = (x + 0.5 - bx) / rx, ny = (y + 0.5 - by) / ry, q = nx * nx + ny * ny;
          if (q > 1.04) continue;
          const i = y * n + x, b0 = d[i];
          const dot = nx * scx + ny * scy; // > 0 faces the eclipsed sun
          if (orbK === 'Eclipse Orbs') {
            // Miniature total eclipse orb: dark umbral heart + crisp blazing corona rim
            if (q > 0.72) d[i] = dot > 0.35 ? CR[4] : dot > -0.15 ? CR[3] : CR[1];
            else if (q > 0.56) d[i] = mix(b0, CR[2], 0.45);
            else d[i] = mix(b0, VD[0], 0.72);
          } else if (orbK === 'Corona Rings') {
            // Hollow glowing plasma halo ring with swirling solar arcs
            const sw = Math.sin(Math.atan2(ny, nx) * 3 - t * 3.2 + ph);
            if (q > 0.70) d[i] = (dot > 0.25 || sw > 0.45) ? CR[4] : CR[2];
            else if (q > 0.50) d[i] = mix(b0, CR[3], 0.42);
            else d[i] = mix(b0, VD[1], 0.30);
          } else {
            // Starlight Lenses: gravitational-lens cosmic bubble with bent inner crescent
            if (q > 0.74) d[i] = dot > 0.18 ? CR[4] : CR[2];
            else if (q > 0.42 && dot > 0.56) d[i] = mix(b0, CR[4], 0.78);
            else d[i] = mix(b0, VD[0], 0.48);
          }
        }
      }
      // Pinpoint diamond-ring glint on the sunward edge of each bubble!
      const fx = bx + scx * rx * 0.88, fy = by + scy * ry * 0.88;
      star4(g, fx, fy, r > 4.9 * s ? 2 : 1, CR[4], WHITE);
      if (orbK === 'Starlight Lenses') {
        const oa = t * 2.8 + ph;
        put(g, bx + Math.cos(oa) * (rx + 1.4), by + Math.sin(oa) * (ry + 1.4), COR.star);
      }
    };

    return (t, dt) => {
      for (const tp of g.input.taps()) {
        const tx = tp.x * n, ty = tp.y * n;
        const hit = bubbles.find(b => b.popT < 0 && Math.hypot(b.x - tx, b.y - ty) < b.r + 2.4);
        if (hit) popOrb(hit, t);
        else {
          const lp = [L0[0] + dragOff[0], L0[1] + dragOff[1]];
          const vx = tx - lp[0], vy = ty - lp[1], vl = Math.hypot(vx, vy) || 1;
          spawn(lp[0] + vx / vl * 5.0, lp[1] + vy / vl * 5.0, (4.0 + 1.6 * K.hash(cnt + 1, 5, seed)) * s, vx / vl * 7.8, vy / vl * 7.8, t);
          wandFlare = t;
        }
      }
      if (g.input.down && g.input.inside) {
        const mx = g.input.x * n, my = g.input.y * n;
        const tx = clamp(mx - L0[0], -10, 15) * 0.68, ty = clamp(my - L0[1], -14, 11) * 0.68;
        dragOff[0] += (tx - dragOff[0]) * Math.min(1, dt * 8.5);
        dragOff[1] += (ty - dragOff[1]) * Math.min(1, dt * 8.5);
        if (t - dragEmit > 0.28) {
          dragEmit = t;
          const lp = [L0[0] + dragOff[0], L0[1] + dragOff[1]];
          spawn(lp[0] + side * 4.8, lp[1] + 0.5, (3.6 + 1.6 * K.hash(cnt, 7, seed)) * s, side * 4.8 + (tx - dragOff[0]) * 0.3, 0.4 + (ty - dragOff[1]) * 0.3, t);
          wandFlare = t;
        }
        for (const b of bubbles) {
          if (b.popT >= 0) continue;
          const dx = b.x - mx, dy = b.y - my, dd = Math.hypot(dx, dy);
          if (dd > 1 && dd < 14 * s) { b.vx += (dx / dd) * 12 * dt; b.vy += (dy / dd) * 12 * dt; }
        }
      } else { dragOff[0] *= 0.87; dragOff[1] *= 0.87; }

      const lp = [L0[0] + dragOff[0] + Math.sin(t * 1.15) * 1.0, L0[1] + dragOff[1] + Math.cos(t * 0.95) * 0.9];
      if (t >= nextB) {
        nextB = t + 1.45;
        spawn(lp[0] + side * 5.2, lp[1] + 0.5, (3.9 + 1.6 * K.hash(cnt, 4, seed)) * s, side * 4.2, 0.5 + Math.sin(cnt) * 0.9, t);
        wandFlare = t;
      }

      d.set(bg.d);

      // Live twinkling cosmos stars
      for (const st of stars) {
        const tw = Math.sin(t * 3.2 + st.ph);
        if (tw > 0.65) put(g, st.x, st.y, WHITE);
        else if (st.big && tw < -0.5) put(g, st.x, st.y, CR[2]);
      }

      // Live blazing Diamond-Ring Flare & Baily's Beads on the total solar eclipse!
      const fPulse = 0.5 + 0.5 * Math.sin(t * 3.4);
      const flareArm = fPulse > 0.4 ? 5 : 4;
      for (let q = 1; q <= 2; q++) {
        put(g, diaX + q, diaY + q, CR[3]); put(g, diaX - q, diaY - q, CR[3]);
        put(g, diaX + q, diaY - q, CR[3]); put(g, diaX - q, diaY + q, CR[3]);
      }
      star4(g, diaX, diaY, flareArm, CR[4], WHITE);
      K.ell(g, diaX, diaY, 1.5 * s, 1.5 * s, WHITE);
      for (const offA of [-0.30, 0.30]) {
        const ba = diaAng + offA;
        if (Math.sin(t * 4.5 + offA * 9) > -0.15) put(g, ex + Math.cos(ba) * (eR + 0.35), ey + Math.sin(ba) * (eR + 0.35), WHITE);
      }

      // ---- Glowing Rim-Silhouetted Eclipse Wand (bold dark umbral silhouette + full blazing corona rim!)
      const sunDx = ex - lp[0], sunDy = ey - lp[1], sunL = Math.hypot(sunDx, sunDy) || 1;
      const sNx = sunDx / sunL, sNy = sunDy / sunL;
      const fx = fist[0] + dragOff[0] * 0.45, fy = fist[1] + dragOff[1] * 0.45;
      // Silhouetted wand shaft: crisp 3px profile (cool dark shadow edge, umbral core, blazing corona rim!)
      X.line(Lr, lp[0], lp[1] + 5.5, fx, fy, (x, y) => {
        put(Lr, x - side, y, VD[2]);
        put(Lr, x, y, VD[0]);
        put(Lr, x + side, y, CR[3]);
      });
      // Sculpted eclipse-ring wand loop: unmistakably readable glowing rim silhouette!
      K.ell(Lr, lp[0], lp[1], 5.8 * s, 6.2 * s, (x, y, nx, ny) => {
        const q = nx * nx + ny * ny;
        if (q < 0.50) return 0;
        const dot = nx * sNx + ny * sNy;
        if (q > 0.72) {
          if (dot > 0.48) return WHITE;
          if (dot > 0.05) return CR[4];
          if (dot > -0.35) return CR[2];
          return VD[2]; // subtle cool silhouette back-rim so entire loop reads cleanly!
        }
        return dot < -0.4 && q < 0.62 ? CR[2] : VD[1];
      });
      // Silhouetted hand at bottom corner with blazing sunward rim highlight
      K.ell(Lr, fx, fy + 1.0, 4.8 * s, 3.8 * s, (x, y, nx, ny) => {
        const q = nx * nx + ny * ny, dot = nx * sNx + ny * sNy;
        if (q > 0.68 && dot > 0.32) return CR[3];
        if (q > 0.75) return VD[2];
        return VD[1];
      });
      K.commit(g, Lr, VD[0]);
      // Pinpoint diamond glint on the sunward crown of the wand hoop
      const flr = t - wandFlare < 0.28;
      star4(g, lp[0] + sNx * 5.0, lp[1] + sNy * 5.3, flr ? 2 : 1, CR[4], WHITE);

      // ---- Update & Draw Drifting Eclipse Orbs
      for (let k = bubbles.length - 1; k >= 0; k--) {
        const b = bubbles[k];
        if (b.popT >= 0) { if (t - b.popT > 0.22) bubbles.splice(k, 1); continue; }
        b.x += (b.vx + Math.sin(t * 2.0 + b.ph) * 1.1) * dt;
        b.y += (b.vy + Math.cos(t * 1.8 + b.ph) * 0.9) * dt;
        if (b.x < -b.r - 3 || b.x > n + b.r + 3 || b.y < -b.r - 3 || b.y > n + b.r + 3) { bubbles.splice(k, 1); continue; }
        if (t - b.t0 > b.life) { popOrb(b, t); continue; }
        drawEclipseOrb(b.x, b.y, b.r, b.ph, t);
      }

      // ---- Supernova Pop Shockwave Rings & Diamond Sparks
      for (let k = rings.length - 1; k >= 0; k--) {
        const rg = rings[k], age = t - rg.t0;
        if (age > 0.45 || age < 0) { rings.splice(k, 1); continue; }
        const rad = rg.r0 + age * 16 * s, fade = 1 - age / 0.45;
        for (let a = 0; a < 18; a++) {
          const ang = a * TAU / 18, px = Math.round(rg.x + Math.cos(ang) * rad), py = Math.round(rg.y + Math.sin(ang) * rad);
          if (px >= 0 && py >= 0 && px < n && py < n) d[py * n + px] = mix(d[py * n + px], (a & 1) ? WHITE : CR[3], fade * 0.85);
        }
      }
      for (let k = sparks.length - 1; k >= 0; k--) {
        const sp = sparks[k], age = t - sp.t0;
        if (age > 0.6 || age < 0) { sparks.splice(k, 1); continue; }
        const sx = sp.x + sp.vx * age, sy = sp.y + sp.vy * age;
        if (age < 0.22) star4(g, sx, sy, 1, CR[4], WHITE);
        else put(g, sx, sy, age < 0.42 ? CR[3] : CR[2]);
      }
    };
  }

  function makeBubbleAlchemist(leg, g) {
    const { n, d } = g, s = n / 50, LR = leg.R;
    const elxK = lpick(LR, [['Aether Gold', 26], ['Phoenix Ember', 26], ['Moonlight Indigo', 24], ['Amethyst Mist', 24]]);
    const stdK = lpick(LR, [['Moon Window', 36], ['Potion Shelves', 34], ['Cauldron Rim', 30]]);
    const wndK = lpick(LR, [['Rune Ring', 36], ['Crescent Staff', 34], ['Twisted Brass', 30]]);
    T(g, 'Elixir', elxK); T(g, 'Study', stdK); T(g, 'Wand', wndK);

    const ELX = {
      'Aether Gold': { wall: ramp('#120c18 #1e1428 #2e1e38'), glow: hx('#ffd468'), core: hx('#fff4b8'), rim: hx('#ff9e42') },
      'Phoenix Ember': { wall: ramp('#160a10 #28121a #3c1a24'), glow: hx('#ff6a44'), core: hx('#ffe29c'), rim: hx('#ff9848') },
      'Moonlight Indigo': { wall: ramp('#090c1e #121834 #1c264c'), glow: hx('#78d8ff'), core: hx('#e8faff'), rim: hx('#9ea8ff') },
      'Amethyst Mist': { wall: ramp('#12091c #201032 #321a4a'), glow: hx('#d884ff'), core: hx('#f8e4ff'), rim: hx('#ff8ec8') },
    }[elxK];
    const BRASS = CASES.Gold, ink = ELX.wall[0], seed = LR.int(1, 1e6), side = LR.sign();
    const X0 = x => (side > 0 ? x : n - 1 - x);

    const bg = { n, d: new Uint32Array(n * n) };
    K.bands(bg, 0, n, ELX.wall);
    // Stone masonry joints
    for (let y = 0; y < n; y += 6) for (let x = 0; x < n; x++) if ((x + ((y / 6) & 1) * 5) % 10 === 0 || y % 6 === 0) bg.d[y * n + x] = mix(bg.d[y * n + x], ink, 0.35);

    if (stdK === 'Moon Window') {
      const wx = X0(n * 0.68), wy = n * 0.34;
      K.ell(bg, wx, wy, 10 * s, 13 * s, (x, y, nx, ny) => (ny > 0.65 ? 0 : hx('#0d1634')));
      K.ell(bg, wx + 2, wy - 3, 3.6, 3.6, hx('#f4f0d8'));
      K.ell(bg, wx + 3.5, wy - 4, 3.0, 3.0, hx('#0d1634'));
      X.line(bg, wx, wy - 12, wx, wy + 8, ink); X.line(bg, wx - 9, wy, wx + 9, wy, ink);
      K.glow(bg, wx, wy, 16 * s, ELX.glow, 4, 0.2);
    } else if (stdK === 'Potion Shelves') {
      for (const sy of [17, 33]) {
        rect(bg, 0, sy, n, 2, hx('#261614'));
        for (let k = 0; k < 4; k++) {
          const bx = X0(16 + k * 9);
          const bottleCol = mix(ELX.wall[2], k % 2 ? ELX.glow : ELX.rim, 0.34);
          K.ell(bg, bx, sy - 3, 2.3, 2.8, bottleCol);
          put(bg, bx - 1, sy - 4, mix(bottleCol, ELX.core, 0.45));
          rect(bg, bx - 1, sy - 7, 2, 2, ELX.wall[2]);
        }
      }
    } else {
      // Bubbling cauldron rim glowing in bottom corner
      const cx2 = X0(n * 0.72), cy2 = n - 2;
      K.glow(bg, cx2, cy2 - 6, 16 * s, ELX.glow, 4, 0.34);
      K.ell(bg, cx2, cy2, 14 * s, 9 * s, hx('#16141e'));
      K.ell(bg, cx2, cy2 - 6, 11 * s, 2.6 * s, ELX.glow);
    }
    // Warm candle glow in bottom corner
    K.glow(bg, X0(6), n - 4, 16 * s, hx('#ffaa44'), 4, 0.24);

    const L0 = [X0(n * 0.28), n * 0.56], fist = [X0(n * 0.14), n * 0.92];
    const bubbles = [], stars = [], Lr = K.layer(n);
    let cnt = 0, nextB = 0.2, dragOff = [0, 0], dragEmit = 0;
    const spawn = (x, y, r, vx, vy, t) => {
      cnt++;
      bubbles.push({ x, y, r, vx, vy, t0: t, life: 5 + 4 * K.hash(cnt, 2, seed), ph: K.hash(cnt, 3, seed) * TAU, popT: -1 });
      if (bubbles.length > 8) bubbles.shift();
    };
    const popP = (b, t) => {
      b.popT = t;
      for (let q = 0; q < 8; q++) {
        const a = q * TAU / 8 + b.ph;
        stars.push({ x: b.x + Math.cos(a) * b.r * 0.5, y: b.y + Math.sin(a) * b.r * 0.5, vx: Math.cos(a) * 12, vy: Math.sin(a) * 12 - 4, t0: t });
      }
    };
    for (let k = 0; k < 4; k++) spawn(X0(n * (0.42 + k * 0.14)), n * (0.22 + (k % 2) * 0.26), (4.6 + (k % 3) * 1.2) * s, side * 3, -2.5, -2 + k * 0.4);

    const drawPotionOrb = (bx, by, r, ph, t) => {
      const rx = r * (1 + 0.06 * Math.sin(t * 4 + ph)), ry = r * (1 - 0.06 * Math.sin(t * 4 + ph));
      for (let y = Math.max(0, Math.floor(by - ry)); y <= Math.min(n - 1, Math.ceil(by + ry)); y++) {
        for (let x = Math.max(0, Math.floor(bx - rx)); x <= Math.min(n - 1, Math.ceil(bx + rx)); x++) {
          const nx = (x + 0.5 - bx) / rx, ny = (y + 0.5 - by) / ry, q = nx * nx + ny * ny;
          if (q > 1) continue;
          const i = y * n + x, b0 = d[i];
          const swirl = Math.sin(Math.atan2(ny, nx) * 2 + Math.sqrt(q) * 4.5 - t * 3 + ph);
          let c = q > 0.62 ? mix(b0, ELX.core, 0.85) : swirl > 0.25 ? mix(b0, ELX.glow, 0.65) : mix(b0, ELX.rim, 0.28);
          if ((nx - 0.34 * side) ** 2 + (ny + 0.34) ** 2 < 0.07) c = WHITE;
          d[i] = c;
        }
      }
      // Orbiting rune spark
      const oa = t * 3.5 + ph;
      put(g, bx + Math.cos(oa) * (r + 1.5), by + Math.sin(oa) * (r + 1.5), ELX.core);
    };

    return (t, dt) => {
      for (const tp of g.input.taps()) {
        const tx = tp.x * n, ty = tp.y * n;
        const hit = bubbles.find(b => b.popT < 0 && Math.hypot(b.x - tx, b.y - ty) < b.r + 2);
        if (hit) popP(hit, t);
        else spawn(L0[0] + dragOff[0], L0[1] + dragOff[1], (4.5 + 2.4 * K.hash(cnt + 1, 5, seed)) * s, (tx - L0[0]) * 0.45, (ty - L0[1]) * 0.4, t);
      }
      if (g.input.down && g.input.inside) {
        const tx = clamp(g.input.x * n - L0[0], -10, 14) * 0.65, ty = clamp(g.input.y * n - L0[1], -14, 10) * 0.65;
        dragOff[0] += (tx - dragOff[0]) * Math.min(1, dt * 8);
        dragOff[1] += (ty - dragOff[1]) * Math.min(1, dt * 8);
        if (t - dragEmit > 0.24) {
          dragEmit = t;
          spawn(L0[0] + dragOff[0], L0[1] + dragOff[1], (3.6 + 2.2 * K.hash(cnt, 7, seed)) * s, side * 4.5, -3.5, t);
        }
      } else { dragOff[0] *= 0.88; dragOff[1] *= 0.88; }

      const lp = [L0[0] + dragOff[0] + Math.sin(t * 1.2) * 1.2, L0[1] + dragOff[1] + Math.cos(t * 0.9) * 1];
      if (t >= nextB) {
        nextB = t + 1.15;
        spawn(lp[0] + side * 4.5, lp[1] - 1, (4.4 + 2.4 * K.hash(cnt, 4, seed)) * s, side * 4.2, -3.2, t);
      }

      d.set(bg.d);
      // Twisted brass & gem arcane wand
      X.line(Lr, lp[0], lp[1] + 5, fist[0] + dragOff[0] * 0.4, fist[1], (x, y) => { put(Lr, x, y, BRASS[3]); put(Lr, x + side, y, BRASS[1]); });
      if (wndK === 'Crescent Staff') {
        K.ell(Lr, lp[0], lp[1], 5.6, 5.6, (x, y, nx, ny) => ((nx - 0.35 * side) ** 2 + ny * ny < 0.5 ? 0 : BRASS[3]));
      } else {
        K.ell(Lr, lp[0], lp[1], 5.2, 5.6, (x, y, nx, ny) => {
          const q = nx * nx + ny * ny;
          if (q < 0.56) return 0;
          return ny < -0.25 ? BRASS[4] : BRASS[2];
        });
      }
      put(Lr, lp[0], lp[1] + 5, ELX.glow);
      K.commit(g, Lr, ink);
      star4(g, lp[0], lp[1], 1, ELX.glow, ELX.core);

      for (let k = bubbles.length - 1; k >= 0; k--) {
        const b = bubbles[k];
        if (b.popT >= 0) { if (t - b.popT > 0.2) bubbles.splice(k, 1); continue; }
        b.x += (b.vx + Math.sin(t * 2.2 + b.ph) * 2.2) * dt;
        b.y += (b.vy + Math.cos(t * 1.8 + b.ph) * 1.5) * dt;
        if (b.x < -b.r - 2 || b.x > n + b.r + 2 || b.y < -b.r - 2 || b.y > n + b.r + 2) { bubbles.splice(k, 1); continue; }
        if (t - b.t0 > b.life) { popP(b, t); continue; }
        drawPotionOrb(b.x, b.y, b.r, b.ph, t);
      }
      for (let k = stars.length - 1; k >= 0; k--) {
        const st = stars[k], age = t - st.t0;
        if (age > 0.6 || age < 0) { stars.splice(k, 1); continue; }
        const sx = st.x + st.vx * age, sy = st.y + st.vy * age;
        if (age < 0.25) star4(g, sx, sy, 1, ELX.glow, WHITE);
        else put(g, sx, sy, ELX.core);
      }
    };
  }

  add({
    name: 'Bubble Wand', countTraits: ["Wand","Light","Breeze","Rare Find"], seed: 0, sizes: [50], fps: 12,
    interactive: 'Tap a bubble to pop it or tap open air to blow toward it; hold and drag to wave the wand and stream bubbles!',
    recipe: 'A hand waving a round, star, heart, double-ring or giant-hoop bubble wand across flower gardens, picket fences, seaside piers, meadows or twilight rooftops. Iridescent soap bubbles swell, wobble and pop into droplets. Tap to pop or aim a fresh bubble; hold and drag to wave the wand and stream a ribbon of bubbles.',
    make(R, U, g) {
      const leg = legOf(g, 'Bubble Wand', ['Deep Sea Biolume', 'Diamond Eclipse', 'Alchemist Potion']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');
      if (leg) {
        if (leg.id === 0) return makeBubbleDeepSea(leg, g);
        if (leg.id === 1) return makeBubbleEclipse(leg, g);
        return makeBubbleAlchemist(leg, g);
      }

      const { n, d } = g, s = n / 50;
      const shapeK = wroll(g, R, 'Round Loop', [['Round Loop', 28], ['Star Wand', 22], ['Heart Loop', 20], ['Double Ring', 16], ['Giant Hoop', 14]]);
      const colK = wroll(g, R, 'Pink', [['Pink', 24], ['Blue', 22], ['Yellow', 22], ['Purple', 18], ['Coral', 14]]);
      const setK = wroll(g, R, 'Flower Garden', [['Flower Garden', 24], ['White Picket', 20], ['Seaside Pier', 20], ['Park Meadow', 18], ['Rooftop Dusk', 18]]);
      const litK = wroll(g, R, 'Noon', [['Noon', 28], ['Morning', 24], ['Golden', 26], ['Twilight', 22]]);
      const brzK = wroll(g, R, 'Gentle', [['Gentle', 34], ['Steady', 30], ['Gusty', 24], ['Bubble Storm', 12]]);
      const rf = rareOf(g, 'Bubble Wand', 'Prism Bubble', 'Bubble Dragonfly');
      T(g, 'Wand', shapeK); T(g, 'Colour', colK); T(g, 'Setting', setK); T(g, 'Light', litK); T(g, 'Breeze', brzK);
      T(g, 'Rare Find', rf.label);

      const WD = WAND_COLS[colK], LT = BUB_LIGHT[setK === 'Rooftop Dusk' && !g.home && litK === 'Noon' ? 'Golden' : litK];
      const side = g.home ? 1 : R.sign(), SK = SKINS[g.home ? 0 : R.int(0, 2)], ink = LT.ink, seed = R.int(1, 1e6);
      const X0 = x => (side > 0 ? x : n - 1 - x);
      const hor = Math.round(n * (g.home ? 0.5 : R.range(0.45, 0.57)));
      const lawnY = hor + Math.round((setK === 'Park Meadow' ? 6 : 9) * s);
      const windS = brzK === 'Gentle' ? 1.8 : brzK === 'Steady' ? 2.8 : brzK === 'Bubble Storm' ? 3.2 : 2.3;
      const gusty = brzK === 'Gusty';

      // ---- Precompute setting background
      const bg = { n, d: new Uint32Array(n * n) }, sky = new Uint8Array(n * n);
      K.bands(bg, 0, hor + 3, LT.sky);
      K.glow(bg, X0(n * 0.92), LT.dark ? hor * 0.7 : 0, n * 0.62, LT.sun, 4, LT.dark ? 0.3 : 0.25);
      for (let y = 0; y < hor + 6 * s; y++) for (let x = 0; x < n; x++) sky[y * n + x] = 1;
      if (LT.dark) {
        for (let k = 0; k < 14; k++) put(bg, R.int(1, n - 2), R.int(2, hor - 4), mix(WHITE, LT.sky[2], 0.35));
      }

      if (setK === 'Seaside Pier') {
        const seaC = LT.dark ? ramp('#0d2240 #16365e #244e7e') : ramp('#20609c #327cc0 #529ce0');
        for (let y = hor; y < n; y++) for (let x = 0; x < n; x++) {
          sky[y * n + x] = 0;
          const band = y < hor + 3 ? 2 : y < lawnY ? 1 : 0;
          bg.d[y * n + x] = seaC[band];
        }
        // Distant tiny white sailboat
        const sbx = X0(n * 0.74), sby = hor + 1;
        X.line(bg, sbx, sby - 5, sbx, sby, WHITE); X.line(bg, sbx, sby - 5, sbx + 3, sby - 1, WHITE);
        X.line(bg, sbx - 2, sby, sbx + 3, sby, hx('#6e3a24'));
        // Wooden pier rail in foreground bottom
        const py0 = n - 7;
        for (let x = 0; x < n; x++) {
          bg.d[py0 * n + x] = CHIME_WOOD[3]; bg.d[(py0 + 1) * n + x] = CHIME_WOOD[2];
          if (x % 8 < 2) for (let y = py0; y < n; y++) bg.d[y * n + x] = x % 8 === 0 ? CHIME_WOOD[3] : CHIME_WOOD[1];
        }
      } else if (setK === 'Rooftop Dusk') {
        const bld = LT.dark ? ramp('#0c1020 #161c34 #222a48') : ramp('#2c2438 #423650 #584a68');
        let bx = 0;
        while (bx < n) {
          const bw = R.int(7, 13), bh = R.int(8, 18), top = Math.max(hor - 8, n - bh - 8);
          for (let y = top; y < n; y++) for (let x = bx; x < Math.min(n, bx + bw); x++) {
            sky[y * n + x] = 0;
            bg.d[y * n + x] = x === bx ? bld[2] : y === top ? bld[2] : bld[1];
          }
          // Warm lit windows
          for (let wy = top + 3; wy < n - 4; wy += 4) for (let wx = bx + 2; wx < Math.min(n - 1, bx + bw - 2); wx += 3) {
            if (K.hash(wx, wy, seed) < 0.45) put(bg, wx, wy, hx('#ffd67a'));
          }
          bx += bw;
        }
      } else if (setK === 'Park Meadow') {
        for (let x = 0; x < n; x++) {
          const h1 = Math.round(hor - 2 + Math.sin(x * 0.08 + seed) * 3.5 * s);
          const h2 = Math.round(lawnY + Math.sin(x * 0.11 + seed * 2) * 2.5 * s);
          for (let y = Math.max(0, h1); y < n; y++) {
            sky[y * n + x] = 0;
            bg.d[y * n + x] = y >= h2 ? LT.lawn[2] : y >= h2 - 3 ? LT.lawn[1] : LT.hedge[2];
          }
        }
        // Rounded distant oak silhouette on open side
        const tx = X0(n * 0.78), ty = hor - 4;
        rect(bg, tx - 1, ty + 3, 3, 6, CHIME_WOOD[1]);
        K.ell(bg, tx, ty, 6.5 * s, 5.2 * s, (x, y, nx, ny) => (ny < -0.2 ? LT.hedge[3] : LT.hedge[1]));
      } else {
        // Flower Garden or White Picket
        const hp = [R.range(0, TAU), R.range(0, TAU)];
        for (let x = 0; x < n; x++) {
          const top = Math.round(hor - (2 + 1.5 * Math.sin(x * 0.31 + hp[0]) + 1.2 * Math.sin(x * 0.13 + hp[1])) * s);
          for (let y = Math.max(0, top); y < n; y++) {
            const i = y * n + x;
            sky[i] = 0;
            if (y >= lawnY) { const st = Math.floor((x * 0.5 + y) / (7 * s)) & 1; bg.d[i] = y < lawnY + 1 ? LT.lawn[0] : st ? LT.lawn[2] : LT.lawn[1]; continue; }
            const bump = Math.sin(x * 0.9 + y * 0.4) + Math.sin(x * 0.37 - y * 0.8);
            bg.d[i] = y < top + 2 * s ? LT.hedge[3] : bump > 1.1 ? LT.hedge[2] : y > lawnY - 2 * s ? LT.hedge[0] : LT.hedge[1];
          }
        }
        if (setK === 'White Picket') {
          const fy0 = hor + Math.round(1 * s), pw = Math.round(3 * s), gap = Math.round(2 * s), FC = ramp('#8a8478 #c4beb0 #ece6d8');
          for (let x = 0; x < n; x++) {
            const q = (x + seed) % (pw + gap);
            for (let y = fy0 - (q === 1 ? 1 : 0); y < lawnY; y++) {
              const rail = Math.abs(y - (fy0 + 2 * s)) < 0.6 || Math.abs(y - (lawnY - 2 * s)) < 0.6;
              if (q < pw) bg.d[y * n + x] = q === pw - 1 ? FC[1] : q === 0 && side > 0 ? FC[2] : FC[1 + (q === 0 ? 1 : 0)];
              else if (rail) bg.d[y * n + x] = FC[0];
            }
          }
        } else {
          const FLW = [ramp('#b83a5a #f07a98'), ramp('#d89a2a #ffd060'), ramp('#a074d0 #e0c8ff')];
          const nf = R.int(6, 9);
          for (let k = 0; k < nf; k++) {
            const fx = R.range(2, n - 2), fy = lawnY - R.range(1.5, 4.5) * s, F = FLW[k % 3];
            X.line(bg, fx, fy, fx, lawnY, LT.hedge[0]);
            K.ell(bg, fx + 0.5, fy, 2 * s, 1.6 * s, (x, y, nx, ny) => (ny < -0.2 ? F[1] : F[0]));
            put(bg, fx, fy, mix(F[1], LT.sun, 0.6));
          }
        }
      }

      const clouds = Array.from({ length: g.home ? 2 : R.int(1, 3) }, () => ({ x: R.range(0, n), y: R.range(3, hor * 0.48), w: R.range(5, 9) * s, v: R.range(0.3, 0.7) * s }));
      const L0 = [X0(n * 0.27), n * 0.52], fist = [X0(n * 0.16), n * 0.87];
      const lrx = (shapeK === 'Giant Hoop' ? 6.2 : 4.8) * s, lry = (shapeK === 'Giant Hoop' ? 6.8 : 5.4) * s;
      const sleeveC = ramp('#c8bca4 #e8dcc0'), Lr = K.layer(n);

      const drawHand = (ox, oy) => {
        const fx = fist[0] + ox * 0.55, fy = fist[1] + oy * 0.55;
        const hp2 = (dx, dy, c) => put(Lr, Math.round(fx + side * dx), Math.round(fy + dy), c);
        for (let y = 3; y < 13; y++) for (let dx = -5 - (y - 3) * 0.45; dx <= 0 - (y - 3) * 0.45; dx++) {
          hp2(dx, y, y < 5 ? (dx > -2.5 - (y - 3) * 0.45 ? SK[1] : SK[2]) : (Math.floor(y / 2) & 1 ? WD[2] : sleeveC[1]));
        }
        for (let y = -3; y < 4; y++) for (let dx = -4; dx <= -1; dx++) hp2(dx, y, dx === -4 ? SK[1] : SK[2]);
        for (let k = 0; k < 4; k++) {
          const y0 = -2 + k * 1.65, len = k === 3 ? 2 : 3;
          for (let dx = -1; dx <= len; dx++) { hp2(dx, Math.round(y0), dx === len ? SK[1] : SK[3]); hp2(dx, Math.round(y0) + 1, dx === len ? SK[0] : SK[1]); }
        }
        for (let dx = -3; dx <= 2; dx++) { hp2(dx, -4, dx === 2 ? SK[2] : SK[3]); hp2(dx, -3, SK[2]); }
      };

      const drawWandLoop = (lx, ly) => {
        if (shapeK === 'Star Wand') {
          // Crisp open 5-point star outline with clear hollow center
          const pts = [];
          for (let k = 0; k < 10; k++) {
            const ang = k * TAU / 10 - Math.PI / 2;
            const rr = (k % 2 === 0 ? 6.4 : 3.2) * s;
            pts.push([lx + Math.cos(ang) * rr, ly + Math.sin(ang) * rr]);
          }
          for (let k = 0; k < 10; k++) {
            const p0 = pts[k], p1 = pts[(k + 1) % 10];
            X.line(Lr, p0[0], p0[1], p1[0], p1[1], (x, y) => put(Lr, x, y, y < ly ? WD[3] : WD[2]));
          }
        } else if (shapeK === 'Heart Loop') {
          for (let a = 0; a < 64; a++) {
            const u = a * TAU / 64;
            const hx2 = 16 * Math.pow(Math.sin(u), 3) * 0.34 * s;
            const hy2 = -(13 * Math.cos(u) - 5 * Math.cos(2 * u) - 2 * Math.cos(3 * u) - Math.cos(4 * u)) * 0.32 * s;
            put(Lr, lx + hx2, ly + hy2, hy2 < 0 ? WD[3] : WD[2]);
            put(Lr, lx + hx2, ly + hy2 + 1, WD[1]);
          }
        } else if (shapeK === 'Double Ring') {
          for (const oy of [-3.4 * s, 2.8 * s]) {
            K.ell(Lr, lx, ly + oy, 3.8 * s, 3.8 * s, (x, y, nx, ny) => {
              const q = nx * nx + ny * ny;
              return q < 0.52 ? 0 : ny < -0.2 ? WD[3] : WD[2];
            });
          }
        } else {
          K.ell(Lr, lx, ly, lrx + 0.5, lry + 0.5, (x, y, nx, ny) => {
            const q = nx * nx + ny * ny;
            return q < (shapeK === 'Giant Hoop' ? 0.72 : 0.62) ? 0 : (nx * side > 0.3 && ny < 0.2) || ny < -0.6 ? WD[3] : ny > 0.5 ? WD[1] : WD[2];
          });
        }
      };

      const bubbles = [], drops = [];
      let blow = null, nextBlow = 0.4, count = 0, popped = 0, dragOff = [0, 0], dragEmit = -9;
      const windAt = t => {
        const gst = gusty ? Math.max(0, Math.sin(t * 0.45 + seed)) ** 3 * 4 : 0;
        return [side * (windS + gst + Math.sin(t * 0.3) * 1.2) * s, (-0.35 + Math.sin(t * 0.21) * 0.8) * s];
      };
      const loopPos = t => [L0[0] + dragOff[0] + Math.sin(t * 1.1) * 1.2 * s, L0[1] + dragOff[1] + Math.sin(t * 0.8 + 1) * 0.9 * s];
      const spawnDirect = (x, y, r, vx, vy, t) => {
        count++;
        bubbles.push({ x, y, r, vx, vy, t0: t, life: 5.5 + 5 * K.hash(count, 4, seed), ph: K.hash(count, 5, seed) * TAU, spin: (K.hash(count, 6, seed) - 0.5) * 2.4, lift: (K.hash(count, 8, seed) - 0.5) * 2.8 * s, popT: -1 });
        if (bubbles.length > (brzK === 'Bubble Storm' ? 10 : 8)) {
          const old = bubbles.find(b => b.popT < 0); if (old) pop(old, t);
        }
      };
      const startBlow = (t, tx, ty) => {
        count++;
        const baseR = shapeK === 'Giant Hoop' ? 6.6 : shapeK === 'Double Ring' ? 4.4 : 5.0;
        const r = (baseR + 2.6 * K.hash(count, 1, seed)) * s, a0 = -0.35 + (K.hash(count, 2, seed) - 0.5) * 0.85;
        let dx = side * Math.cos(a0), dy = Math.sin(a0);
        if (tx !== undefined) { const lp = loopPos(t), vx = tx - lp[0], vy = ty - lp[1], vl = Math.hypot(vx, vy) || 1; dx = vx / vl; dy = vy / vl; }
        blow = { t0: t, r, dx, dy, id: count };
      };
      const pop = (b, t) => {
        popped++;
        const k = 5 + Math.floor(K.hash(popped, 3, seed) * 3);
        for (let q = 0; q < k; q++) {
          const a = q / k * TAU + K.hash(popped, q, seed);
          drops.push({ x: b.x + Math.cos(a) * b.r * 0.8, y: b.y + Math.sin(a) * b.r * 0.8, vx: Math.cos(a) * 10 * s, vy: Math.sin(a) * 10 * s - 4 * s, t0: t, c: IRI[q % 5] });
        }
        b.popT = t;
      };
      function update(t, dt) {
        if (!blow && t >= nextBlow) startBlow(t);
        if (blow) {
          const dur = brzK === 'Bubble Storm' ? 0.65 : 1.0;
          const u = (t - blow.t0) / dur;
          if (u >= 1) {
            const lp = loopPos(t), w = windAt(t);
            spawnDirect(lp[0] + blow.dx * (blow.r + lry * 0.55), lp[1] + blow.dy * (blow.r + lry * 0.55), blow.r, blow.dx * 7 * s + w[0] * 0.5, blow.dy * 7 * s, t);
            if (shapeK === 'Double Ring') {
              spawnDirect(lp[0] + blow.dx * (blow.r * 0.8) + side * 2, lp[1] - 4 * s, blow.r * 0.72, blow.dx * 6 * s + w[0] * 0.5, blow.dy * 6 * s - 1.5, t);
            }
            blow = null; nextBlow = t + (brzK === 'Bubble Storm' ? 0.55 : 1.15) + 0.9 * K.hash(count, 7, seed);
          }
        }
        for (let k = bubbles.length - 1; k >= 0; k--) {
          const b = bubbles[k];
          if (b.popT >= 0) { if (t - b.popT > 0.2) bubbles.splice(k, 1); continue; }
          const w = windAt(t);
          b.vx += (w[0] - b.vx) * 0.7 * dt;
          b.vy += (w[1] + b.lift + Math.sin(t * 0.9 + b.ph) * 2 * s - b.vy) * 0.7 * dt;
          b.x += b.vx * dt; b.y += b.vy * dt;
          if (b.x < -b.r - 2 || b.x > n + b.r + 2 || b.y < -b.r - 2 || b.y > n + b.r) { bubbles.splice(k, 1); continue; }
          if (t - b.t0 > b.life) pop(b, t);
        }
        for (let k = drops.length - 1; k >= 0; k--) {
          const p = drops[k]; p.vy += 30 * s * dt; p.x += p.vx * dt; p.y += p.vy * dt;
          if (t - p.t0 > 0.65) drops.splice(k, 1);
        }
      }
      const PRE = 6;
      for (let k = 0; k < PRE * 12; k++) update(k / 12, 1 / 12);

      const iri = a => IRI[Math.floor((((a / TAU) % 1) + 1) % 1 * 5) % 5];
      const film = (bx, by, rx, ry, sw, rimOnly) => {
        const edge = 1 - 1.65 / Math.min(rx, ry);
        for (let y = Math.max(0, Math.floor(by - ry)); y <= Math.min(n - 1, Math.ceil(by + ry)); y++) {
          for (let x = Math.max(0, Math.floor(bx - rx)); x <= Math.min(n - 1, Math.ceil(bx + rx)); x++) {
            const nx = (x + 0.5 - bx) / rx, ny = (y + 0.5 - by) / ry, q = nx * nx + ny * ny;
            if (q > 1) continue;
            const rho = Math.sqrt(q), i = y * n + x, b0 = d[i], th = Math.atan2(ny, nx);
            let c;
            if (rho > edge) c = mix(mix(b0, iri(th + sw), 0.58), WHITE, rho > (1 + edge) / 2 ? 0.55 : 0.3);
            else if (rimOnly) c = mix(b0, iri(ny * 2 + sw), 0.14);
            else {
              const band = Math.sin(nx * 2.2 + ny * 3.4 + sw * 1.3 + Math.sin(ny * 4 + sw) * 1.2);
              c = band > 0.55 && rho > 0.3 ? mix(b0, iri(th * 0.5 + sw + ny * 2), 0.4) : mix(b0, WHITE, 0.1);
            }
            const hX = nx - 0.4 * side, hY = ny + 0.42;
            const h1 = (hX * hX) / 0.045 + (hY * hY) / 0.032;
            if (h1 < 1) c = mix(b0, WHITE, h1 < 0.45 ? 0.94 : 0.72);
            const lX = nx + 0.45 * side, lY = ny - 0.5;
            if (lX * lX + lY * lY < 0.018) c = mix(c, WHITE, 0.45);
            d[i] = c;
          }
        }
      };

      return (tt, dt) => {
        const t = tt + PRE;
        for (const tq of g.input.taps()) {
          const x = tq.x * n, y = tq.y * n;
          const hit = bubbles.find(b => b.popT < 0 && Math.hypot(b.x - x, b.y - y) < b.r + 1.8);
          if (hit) pop(hit, t);
          else {
            const lp = loopPos(t), vx = x - lp[0], vy = y - lp[1], vl = Math.hypot(vx, vy) || 1;
            spawnDirect(lp[0] + vx / vl * 5 * s, lp[1] + vy / vl * 5 * s, (4.8 + 2.4 * K.hash(count + 1, 9, seed)) * s, vx / vl * 9 * s, vy / vl * 9 * s, t);
          }
        }
        // Hold & drag: wave the wand smoothly toward your pointer and stream fresh bubbles!
        if (g.input.down && g.input.inside) {
          const tx = clamp(g.input.x * n - L0[0], -10 * s, 16 * s) * 0.7;
          const ty = clamp(g.input.y * n - L0[1], -15 * s, 12 * s) * 0.7;
          dragOff[0] += (tx - dragOff[0]) * Math.min(1, dt * 9);
          dragOff[1] += (ty - dragOff[1]) * Math.min(1, dt * 9);
          const lp = loopPos(t);
          if (t - dragEmit > 0.22) {
            dragEmit = t;
            spawnDirect(lp[0] + side * 4 * s, lp[1] - 1, (3.8 + 2.4 * K.hash(count + 3, 2, seed)) * s, side * 6 * s + (tx - dragOff[0]) * 0.5, -1.5 + (ty - dragOff[1]) * 0.4, t);
          }
          // Gentle draft pushes nearby bubbles
          for (const b of bubbles) {
            if (b.popT >= 0) continue;
            const dx = b.x - g.input.x * n, dy = b.y - g.input.y * n, dd = Math.hypot(dx, dy);
            if (dd > 1 && dd < 14 * s) { b.vx += (dx / dd) * 14 * dt; b.vy += (dy / dd) * 14 * dt; }
          }
        } else {
          dragOff[0] *= 0.86; dragOff[1] *= 0.86;
        }

        update(t, Math.min(0.1, dt));
        d.set(bg.d);

        // Animated clouds
        for (const c of clouds) {
          const cxp = ((c.x + t * c.v * side) % (n + 2 * c.w) + n + 2 * c.w) % (n + 2 * c.w) - c.w;
          for (const [ox, oy, r] of [[-0.55, 0.15, 0.45], [0, -0.15, 0.6], [0.55, 0.1, 0.45]]) {
            K.ell(g, cxp + ox * c.w, c.y + oy * c.w, r * c.w, r * c.w * 0.85, (x, y, nx, ny) => (!sky[y * n + x] || y > c.y + 0.35 * c.w ? 0 : ny > 0.4 ? mix(LT.cloud, LT.sky[1], 0.4) : LT.cloud));
          }
        }
        // Subtle sea sparkles on Seaside Pier
        if (setK === 'Seaside Pier') {
          for (let k = 0; k < 6; k++) {
            const sx = (k * 9 + Math.floor(t * 3 + k * 2)) % n, sy = hor + 2 + (k % 3) * 3;
            put(g, sx, sy, mix(WHITE, LT.sun, 0.4));
          }
        }

        // Hand, wand stick & shaped loop
        const lp = loopPos(t), ox = lp[0] - L0[0], oy = lp[1] - L0[1];
        X.line(Lr, lp[0], lp[1] + lry * 0.9, fist[0] + ox * 0.55 + side * 0.5, fist[1] + oy * 0.55 - 2, (x, y) => { put(Lr, x, y, WD[2]); put(Lr, x + side, y, WD[1]); });
        drawHand(ox, oy);
        drawWandLoop(lp[0], lp[1]);
        K.commit(g, Lr, ink);

        // Soap film in loop or swelling bubble
        if (blow) {
          const dur = brzK === 'Bubble Storm' ? 0.65 : 1.0;
          const u = Math.min(1, (t - blow.t0) / dur), r = 2.5 * s + (blow.r - 2.5 * s) * u * u, off = (r + lry * 0.55) * u;
          film(lp[0] + blow.dx * off, lp[1] + blow.dy * off, r * (1 + 0.1 * Math.sin(t * 9)), r * (1 - 0.08 * Math.sin(t * 9)), t * 0.8, false);
        } else if (shapeK === 'Round Loop' || shapeK === 'Giant Hoop') {
          film(lp[0], lp[1], lrx - 1.2, lry - 1.2, t * 0.5, true);
        }

        for (const b of bubbles) {
          const w = Math.sin(t * 4.3 + b.ph) * 0.07 + Math.sin(t * 2.1 + b.ph * 2) * 0.04, sw = b.ph + t * b.spin;
          if (b.popT >= 0) {
            for (let k = 0; k < 10; k++) {
              const a = k / 10 * TAU + b.ph, r = b.r * (1 + (t - b.popT) * 2.2);
              const px = b.x + Math.cos(a) * r, py = b.y + Math.sin(a) * r;
              put(g, px, py, mix(X.get(g, px, py), WHITE, 0.75));
              put(g, b.x + Math.cos(a + 0.12) * r, b.y + Math.sin(a + 0.12) * r, mix(X.get(g, px, py), IRI[k % 5], 0.6));
            }
            continue;
          }
          film(b.x, b.y, b.r * (1 + w), b.r * (1 - w), sw, false);
        }
        for (const p of drops) {
          const x = Math.round(p.x), y = Math.round(p.y);
          if (x < 0 || y < 0 || x >= n - 1 || y >= n - 1) continue;
          d[y * n + x] = mix(d[y * n + x], WHITE, 0.8);
          d[(y + 1) * n + x] = mix(d[(y + 1) * n + x], p.c || WHITE, 0.5);
          d[y * n + x + 1] = mix(d[y * n + x + 1], WHITE, 0.35);
        }

        // Rare Find (Standard prints only): Tier 1 Prism Bubble / Tier 2 Bubble Dragonfly
        if (rf.tier === 1) {
          // Extra-luminous double-ring Prism Bubble drifting majestically across the upper sky with starlight glints!
          const bx = clamp(X0(n * 0.68) + Math.sin(t * 0.7) * 6 * s, 9, n - 10);
          const by = clamp(n * 0.24 + Math.cos(t * 1.05) * 4 * s, 8, n - 14);
          const br = 6.2 * s;
          film(bx, by, br, br * 0.96, t * 2.1, false);
          // Crisp starlight crown glints orbiting the prism bubble
          const ang = t * 2.4;
          star4(g, bx + Math.cos(ang) * (br + 1.5), by + Math.sin(ang) * (br + 1.5), 1, hx('#ffe680'), WHITE);
          if (Math.sin(t * 4) > 0) star4(g, bx - Math.cos(ang) * (br + 1.2), by - Math.sin(ang) * (br + 1.2), 1, hx('#a8f0ff'), WHITE);
        } else if (rf.tier === 2) {
          // Shimmering azure-and-gold Bubble Dragonfly darting & hovering among the floating bubbles!
          const dx = clamp(Math.round(X0(n * 0.66) + Math.sin(t * 1.4) * 10 * s), 6, n - 7);
          const dy = clamp(Math.round(n * 0.34 + Math.sin(t * 2.8) * 5 * s), 6, n - 8);
          const ddir = (Math.cos(t * 1.4) * side) >= 0 ? 1 : -1;
          const wf = (Math.floor(t * 22) & 1);
          const az1 = hx('#1a66a8'), az2 = hx('#42b8ec'), gd = hx('#ffe268'), wg = hx('#e8f8ff');
          // Slender segmented turquoise tail + golden thorax + jewel eyes
          put(g, dx - ddir * 3, dy + 1, az1); put(g, dx - ddir * 2, dy + 1, az2); put(g, dx - ddir, dy, az1);
          put(g, dx, dy, gd); put(g, dx + ddir, dy, az2); put(g, dx + ddir * 2, dy, ink);
          // Rapidly fluttering double translucent wings
          if (wf) {
            put(g, dx - ddir, dy - 2, wg); put(g, dx, dy - 2, WHITE); put(g, dx + ddir, dy - 2, wg);
            put(g, dx - ddir * 2, dy - 1, wg); put(g, dx + ddir, dy - 1, wg);
          } else {
            put(g, dx - ddir, dy - 1, wg); put(g, dx, dy - 1, WHITE); put(g, dx - ddir, dy + 1, wg); put(g, dx + ddir, dy + 1, wg);
          }
        }
      };
    },
  });
})();

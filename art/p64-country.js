// Daily issue: from collections-replacements/lab/public/js/p64-country.js (server/tools/import-daily-issue.mjs), its counted pieces only
// Set 4 · Country: farm and village scenes, close up, as chunky pixel art. Each is lit by one light line
// (dawn, noon, golden afternoon, sunset, moonlit, autumn, spring) and responds to wind, taps, and dragging.
(function () {
  'use strict';
  const Math = window.Math;
  const P = window.Proto, U = P.U, X = U.X, K = U.K4;
  const add = def => P.addPixel(Object.assign({ set: 4, fam: 'Country' }, def));
  const T = (g, k, v) => (g.trait ? g.trait(k, v) : v);
  const { mixPk: mix, shade, put, rect, line, poly } = X, hx = K.hx, TAU = Math.PI * 2, WHITE = 0xffffffff;
  const cl = (v, a, b) => (v < a ? a : v > b ? b : v);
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

  // a material ramp put under a light: shadows mixed toward the ambient, lit steps toward the key
  const under = (r, L) => r.map((c, i) => { const k = r.length > 1 ? i / (r.length - 1) : 0.5; return mix(mix(c, L.amb, L.sh * (1 - k * 0.6)), L.key, L.lt * k * k); });
  const pset = (d, n, x, y, c) => { const xi = x | 0, yi = y | 0; if (xi >= 0 && xi < n && yi >= 0 && yi < n) d[yi * n + xi] = c; };
  const pmix = (d, n, x, y, c, a) => { const xi = x | 0, yi = y | 0; if (xi >= 0 && xi < n && yi >= 0 && yi < n) { const i = yi * n + xi; d[i] = mix(d[i], c, a); } };

  // A gust that comes and goes: the wind's strength 0..1 at t (two slow swells, phases from R), and its integral
  const gusts = R => {
    const k1 = TAU / R.range(8, 12), k2 = TAU / R.range(4.5, 6.5), p1 = R.range(0, TAU), p2 = R.range(0, TAU), a2 = R.range(0.3, 0.5);
    const F = x => 0.25 * (1.5 * x - 2 * Math.sin(x) + 0.25 * Math.sin(2 * x));
    const f = x => { const c = (1 - Math.cos(x)) / 2; return c * c; };
    return {
      at: t => cl(f(k1 * t + p1) + a2 * f(k2 * t + p2), 0, 1),
      sum: t => (F(k1 * t + p1) - F(p1)) / k1 + a2 * (F(k2 * t + p2) - F(p2)) / k2,
    };
  };

  // clouds: soft lumps with a flat base, as tone codes 1 (shade) 2 (base) 3 (lit, on the sun's side) on a strip CW wide
  const cloudStrip = (R, n, CW, y0, y1, count, sunSide) => {
    const cf = new Uint8Array(CW * n);
    for (let k = 0; k < count; k++) {
      const cx = (k + R.range(0.1, 0.9)) / count * CW, cy = R.range(y0, y1), w = R.range(0.12, 0.22) * n, h = w * R.range(0.32, 0.45), lumps = R.int(3, 5);
      for (let j = 0; j < lumps; j++) {
        const lx = cx + (j / (lumps - 1) - 0.5) * w * 1.3, lr = w * (0.28 + 0.22 * Math.sin(j / (lumps - 1) * Math.PI)) * R.range(0.85, 1.15), ly = cy - lr * 0.35;
        for (let y = Math.floor(ly - lr); y <= Math.ceil(cy); y++) for (let x = Math.floor(lx - lr); x <= Math.ceil(lx + lr); x++) {
          const nx = (x + 0.5 - lx) / lr, ny = (y + 0.5 - ly) / (lr * 0.8); if (nx * nx + ny * ny > 1 || y < 0 || y >= n || y > cy) continue;
          const i = y * CW + ((x % CW) + CW) % CW, tone = y > cy - h * 0.3 ? 1 : (nx * sunSide > 0.1 && ny < 0.2) || ny < -0.55 ? 3 : 2;
          if (tone > cf[i] || (cf[i] === 3 && tone === 1 && y > cy - h * 0.3)) cf[i] = tone;
        }
      }
    }
    return cf;
  };

  // ================================================================ WINDMILL
  const MILL_LIGHT = {
    Noon: {
      sky: ramp(['#3a78c8', '#5290d8', '#70a8e4', '#94c2ee', '#bcdaf4']), cloud: ramp(['#a4bcdc', '#dce8f4', '#ffffff']), sun: ramp(['#fff2c0', '#fffcec']), glow: hx('#fff6d8'),
      amb: hx('#3a4a7a'), key: hx('#fff4d8'), sh: 0.12, lt: 0.12, ink: hx('#1e1c2c'), haze: hx('#a6c6e8'),
    },
    Dawn: {
      sky: ramp(['#3c4886', '#5e5ea0', '#8c72ac', '#c88aaa', '#f0b0a4', '#fcd2b0']), cloud: ramp(['#6e6496', '#cc98b4', '#fcd8c8']), sun: ramp(['#ffe2b4', '#fff8e8']), glow: hx('#ffd4b0'),
      amb: hx('#3c3a72'), key: hx('#ffc8a0'), sh: 0.35, lt: 0.3, ink: hx('#1c1a34'), haze: hx('#b08ab4'),
    },
    Sunset: {
      sky: ramp(['#4e3a84', '#6e468a', '#9a548a', '#c66682', '#ea8668', '#f8ae62']), cloud: ramp(['#7c4a86', '#d27884', '#fcb672']), sun: ramp(['#ffd27a', '#fff2c0']), glow: hx('#ffb45a'),
      amb: hx('#2c2050'), key: hx('#ffa850'), sh: 0.66, lt: 0.45, ink: hx('#160e26'), haze: hx('#9a5a86'),
      sil: ramp(['#1c1226', '#271a33', '#34233f', '#422c4b', '#523657']), rim: hx('#ffbc6a'), litWin: true,
    },
    Moonlit: {
      sky: ramp(['#0c132e', '#141e44', '#1e2c5c', '#2c4078', '#425c96']), cloud: ramp(['#1c284e', '#324674', '#5c78a8']), sun: ramp(['#dce8fc', '#f6faff']), glow: hx('#9ec2f4'),
      amb: hx('#121c3e'), key: hx('#c8def8'), sh: 0.56, lt: 0.25, ink: hx('#0b0e20'), haze: hx('#2e4272'),
      rim: hx('#b8d4f8'), litWin: true, night: true,
    },
    Storm: {
      sky: ramp(['#1e2434', '#2c3448', '#3e4860', '#546078', '#6e7c90']), cloud: ramp(['#283044', '#3c465c', '#606e84']), sun: null, glow: hx('#8a98b0'),
      amb: hx('#1e2438'), key: hx('#c6d2e0'), sh: 0.48, lt: 0.16, ink: hx('#121422'), haze: hx('#4e5a70'),
      litWin: true, storm: true,
    },
  };
  const silh = (r, L) => r.map((c, i) => { const k = r.length > 1 ? i / (r.length - 1) : 0.5; return mix(L.sil[Math.round(k * (L.sil.length - 1))], c, 0.16); });
  const MILLS = {
    Brick: { body: ramp(['#4a2220', '#743428', '#a04c34', '#c66a44', '#e28e62']), cap: ramp(['#22242c', '#363a46', '#545a68', '#7a8090']), trim: ramp(['#5a3e2c', '#8a6446', '#c09a6c', '#e6cca0']) },
    White: { body: ramp(['#625c6e', '#8e8694', '#bab2b0', '#ddd4c4', '#f4ecd8']), cap: ramp(['#1c2a26', '#2a4038', '#3e5c4c', '#5c8068']), trim: ramp(['#3a2c26', '#5e4636', '#8a684c', '#b28e68']) },
    Wooden: { body: ramp(['#2a2224', '#3e3234', '#584848', '#78625c', '#9a8070']), cap: ramp(['#7a7668', '#b6b0a0', '#dcd6c4', '#f4f0e2']), trim: ramp(['#4a2a22', '#7a4030', '#a45a40', '#c87e5c']) },
    Stone: { body: ramp(['#38343e', '#56505a', '#787278', '#9e9896', '#c6c0b8']), cap: ramp(['#1e2636', '#303c52', '#4a5a74', '#7084a0']), trim: ramp(['#46382c', '#6e5844', '#9e8264', '#c8ae8a']) },
  };
  const FIELDS = {
    Wheat: [ramp(['#9a6a24', '#c8962e', '#e6bc4a', '#f6dc84']), ramp(['#4a6e2a', '#628a32', '#82a63e', '#a6c058'])],
    Rapeseed: [ramp(['#9a8a1c', '#cab826', '#ecd83a', '#faf08a']), ramp(['#3e6a2c', '#548636', '#72a242', '#96bc58'])],
    Tulips: [ramp(['#8a1e2a', '#c4303a', '#e85a4a', '#f89a7a']), ramp(['#a8762a', '#e0a832', '#f6cc4a', '#fce48a']), ramp(['#8a2e5a', '#c24e86', '#e67eaa', '#f8b6cc']), ramp(['#3e6a2c', '#548636', '#72a242', '#96bc58'])],
    Meadow: [ramp(['#3e6a2c', '#548636', '#72a242', '#96bc58']), ramp(['#5a7a2a', '#7a9a34', '#9ab444', '#bccc66'])],
    Snow: [ramp(['#68789a', '#90a2c2', '#bccbe0', '#dce6f2']), ramp(['#566a8c', '#7a90b2', '#a4b8d4', '#cad8ea'])],
  };
  const GRASS = ramp(['#1e3a24', '#2c5a2c', '#447a34', '#64983e', '#8cb456']);
  const SNOW_G = ramp(['#56688a', '#788cb0', '#a2b6d4', '#cad8ec', '#ebf2fa']);
  const SAILS = {
    Canvas: { cloth: ramp(['#9a92a0', '#cabeb0', '#ece0c6', '#fbf2dc']), frame: ramp(['#4e3628', '#5e4432', '#7e6046']) },
    Rust: { cloth: ramp(['#6a2a1e', '#9a4028', '#c05c34', '#dc8250']), frame: ramp(['#4a3226', '#5a3e2c', '#7a5a40']) },
    Striped: { cloth: ramp(['#9a92a0', '#cabeb0', '#ece0c6', '#fbf2dc']), stripe: ramp(['#7a2626', '#b03c32', '#d65c44', '#ee8868']), frame: ramp(['#4e3628', '#5e4432', '#7e6046']) },
    Bare: { cloth: null, frame: ramp(['#4a3226', '#5a3e2c', '#7a5a40']) },
  };

  // ---------------- Windmill Legendaries ----------------
  function makeWindmillLeg(leg, g) {
    const R = leg.R, { n, d } = g, seed = R.int(1, 999);
    const W = gusts(R);
    let pSeq = 1;

    // ---- 1. Optic Fiber Rotor (Tron-like: Optic Fiber Core) ----
    if (leg.id === 0) {
      const specK = R.pick(['Cyan Pulse', 'Hyper Magenta', 'Solar Amber']);
      const gridK = R.pick(['Horizon Grid', 'Fiber Conduits', 'Relay Ring']);
      const rotK = R.pick(['4-Fiber Blades', '6-Lumen Array', 'Twin-Ring Flux']);
      T(g, 'Spectrum', specK); T(g, 'Grid', gridK); T(g, 'Rotor', rotK);

      const SPEC = {
        'Cyan Pulse': { fib: ramp(['#0c345a', '#1676b4', '#30ccf4', '#98f6ff', '#eefeff']), acc: ramp(['#6e2c10', '#d8761c', '#ffc854', '#fff2b8']), grid: hx('#16467a') },
        'Hyper Magenta': { fib: ramp(['#42103c', '#982078', '#e642b8', '#ff98ec', '#ffe8fc']), acc: ramp(['#0e3e5e', '#2296cc', '#6ceeff', '#e6feff']), grid: hx('#4e1c5a') },
        'Solar Amber': { fib: ramp(['#541e0c', '#b44816', '#f49024', '#ffd866', '#fff6cc']), acc: ramp(['#103e62', '#2694d4', '#7ceeff', '#e8feff']), grid: hx('#582c18') },
      }[specK];
      const VOID = ramp(['#050714', '#080c20', '#0d1330', '#141d44']);
      const OBS = ramp(['#0a0d1c', '#13192e', '#212b48', '#38466c']);
      const INK = hx('#040610');

      const cx = R.int(21, 29) + 0.5, hubY = R.int(15, 19), hor = R.int(34, 38), yBase = 43, yTop = hubY + 3, hwTop = 5.2, hwBase = 9.0;
      const nBlades = rotK === '6-Lumen Array' ? 6 : 4, SR = rotK === '6-Lumen Array' ? 20 : 21;

      // Precompute obsidian-indigo void + Tron perspective floor grid / conduits / relay ring
      const bg = new Uint32Array(n * n), gb = { n, d: bg };
      K.bands(gb, 0, hor, VOID);
      // Ambient horizon glow strip
      for (let dy = -5; dy <= 5; dy++) {
        const y = hor + dy; if (y < 0 || y >= n) continue;
        const a = 0.34 * (1 - Math.abs(dy) / 6);
        for (let x = 0; x < n; x++) pmix(bg, n, x, y, SPEC.fib[1], a);
      }
      // Subtle vertical circuit traces in dark sky
      for (let k = 0; k < 6; k++) {
        const sx = 4 + ((k * 9 + seed) % (n - 8)), sy0 = 2 + (k % 3) * 3, sy1 = hor - 4;
        for (let y = sy0; y < sy1; y++) pset(bg, n, sx, y, VOID[3]);
        pset(bg, n, sx, sy0, SPEC.fib[1]);
        if (k & 1) { for (let dx = 0; dx < 4; dx++) pset(bg, n, sx + dx, sy0 + 5, VOID[3]); pset(bg, n, sx + 4, sy0 + 5, SPEC.acc[1]); }
      }
      // Floor below horizon: dark obsidian-navy base
      for (let y = hor; y < n; y++) for (let x = 0; x < n; x++) bg[y * n + x] = VOID[y > hor + 5 ? 0 : 1];
      // Horizon laser bar
      for (let x = 0; x < n; x++) bg[hor * n + x] = SPEC.fib[2];

      if (gridK === 'Horizon Grid') {
        // Receding perspective laser lines from vanishing point (cx, hor - 2)
        for (let k = -7; k <= 7; k++) {
          const bx = cx + k * 7.5;
          line(gb, cx + k * 1.4, hor, bx, n - 1, k === 0 ? SPEC.fib[2] : SPEC.grid);
        }
        // Perspective horizontal rows
        for (const ry of [hor + 2, hor + 5, hor + 9, hor + 14]) {
          if (ry < n) for (let x = 0; x < n; x++) bg[ry * n + x] = ry === hor + 2 ? SPEC.fib[1] : SPEC.grid;
        }
      } else if (gridK === 'Fiber Conduits') {
        // Curving luminous fiber cables snaking across the floor into the tower base
        for (const side of [-1, 1]) {
          for (let j = 0; j < 3; j++) {
            const yEnd = hor + 3 + j * 4;
            for (let x = 0; x < n; x++) {
              if ((side < 0 && x > cx - 4) || (side > 0 && x < cx + 4)) continue;
              const f = cl(Math.abs(x - cx) / 26, 0, 1);
              const cy0 = Math.round(yBase - 2 + (yEnd - (yBase - 2)) * f + Math.sin(f * Math.PI) * (j - 1) * 2.5);
              pset(bg, n, x, cy0, j === 1 ? SPEC.fib[2] : SPEC.grid);
            }
          }
        }
        for (let ry = hor + 4; ry < n; ry += 5) for (let x = 0; x < n; x += 2) pset(bg, n, x, ry, VOID[3]);
      } else {
        // Relay Ring: giant concentric photonic arc behind rotor + twin sky pillars
        for (const px of [Math.round(cx - 17), Math.round(cx + 17)]) {
          if (px > 1 && px < n - 2) for (let y = 3; y <= hor; y++) pset(bg, n, px, y, (y & 3) === 0 ? SPEC.acc[2] : SPEC.grid);
        }
        for (let a = 0; a < 96; a++) {
          const th = a * TAU / 96;
          pset(bg, n, cx + Math.cos(th) * 19, hubY + Math.sin(th) * 19, (a & 3) === 0 ? SPEC.fib[2] : SPEC.grid);
        }
        for (let k = -5; k <= 5; k++) line(gb, cx + k * 2, hor, cx + k * 9, n - 1, SPEC.grid);
      }
      K.glow(gb, cx, hubY + 10, 16, SPEC.fib[1], 4, 0.25);

      // Precompute obsidian tower stitched with fiber-optic seams
      const tower = K.layer(n);
      const hwAt = y => hwTop + (hwBase - hwTop) * (y - yTop) / (yBase - yTop);
      // Obsidian base pedestal
      for (let y = yBase - 1; y <= yBase + 2; y++) {
        const hw = hwBase + 2 + (y - yBase);
        for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
          put(tower, x, y, y === yBase - 1 ? SPEC.fib[2] : y === yBase + 2 ? OBS[0] : OBS[1]);
        }
      }
      // Faceted dark obsidian tower body with glowing stitched fiber seams
      for (let y = yTop; y <= yBase; y++) {
        const hw = hwAt(y);
        for (let x = Math.floor(cx - hw); x < Math.ceil(cx + hw); x++) {
          const nx = (x + 0.5 - cx) / hw, ax = Math.abs(nx);
          let c = ax > 0.84 ? SPEC.fib[2] : nx > 0.35 ? OBS[3] : nx > -0.35 ? OBS[2] : OBS[1];
          // Horizontal stitched obsidian panel joints
          if ((y - yTop) % 5 === 0) c = ax > 0.7 ? SPEC.fib[3] : OBS[0];
          // Vertical central & flank fiber channels
          if (Math.abs(x + 0.5 - cx) < 0.8) c = SPEC.fib[1];
          put(tower, x, y, c);
        }
      }
      // Sharp obsidian geometric cap with neon rim
      for (let dy = 0; dy < 6; dy++) {
        const hw = Math.max(0.8, hwTop + 1.5 - dy * 1.1);
        for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
          const edge = Math.abs(x + 0.5 - cx) >= hw - 1 || dy === 5;
          put(tower, x, yTop - dy, edge ? SPEC.fib[3] : OBS[2]);
        }
      }
      rect(tower, Math.round(cx - hwTop - 2), yTop + 1, Math.round(2 * hwTop + 4), 1, SPEC.acc[2]);
      // Central core housing ring
      const coreY = Math.round((yTop + yBase) * 0.52);
      K.ell(tower, cx, coreY, 3.6, 3.6, SPEC.fib[2]);
      K.ell(tower, cx, coreY, 2.3, 2.3, OBS[0]);
      const towerBuf = new Uint32Array(n * n);
      K.commit({ n, d: towerBuf }, tower, INK);

      const SLy = K.layer(n);
      const drawFiberBlade = (th, phase, boostAmt) => {
        const ex = Math.cos(th), ey = Math.sin(th), px = -ey, py = ex, m = Math.max(Math.abs(ex), Math.abs(ey)), hy = hubY + 0.5;
        const sw = rotK === '6-Lumen Array' ? 3.2 : 5.2, r0 = 3.5;
        let x0 = n, x1 = -1, y0 = n, y1 = -1;
        for (const [u, v] of [[0, -2], [SR + 1, -2], [SR + 1, sw + 1], [0, sw + 1]]) {
          const X0 = cx + ex * u + px * v, Y0 = hy + ey * u + py * v;
          x0 = Math.min(x0, X0); x1 = Math.max(x1, X0); y0 = Math.min(y0, Y0); y1 = Math.max(y1, Y0);
        }
        const pulseU = r0 + ((phase * 18) % (SR - r0));
        for (let y = Math.max(0, Math.floor(y0)); y <= Math.min(n - 1, Math.ceil(y1)); y++) {
          for (let x = Math.max(0, Math.floor(x0)); x <= Math.min(n - 1, Math.ceil(x1)); x++) {
            const dx = x + 0.5 - cx, dy = y + 0.5 - hy, u = dx * ex + dy * ey, v = dx * px + dy * py;
            if (u < -m || u >= SR + 1) continue;
            let c = 0;
            if (v >= -m && v < m) {
              const hot = Math.abs(u - pulseU) < 2.2 || boostAmt > 0.35;
              c = hot ? SPEC.fib[4] : SPEC.fib[3];
            } else if (v >= m && v < sw && u >= r0 && u < SR) {
              const outer = v >= sw - m || u >= SR - m;
              const rib = (u - r0) % 4 < m;
              if (rotK === '6-Lumen Array') {
                c = outer ? SPEC.fib[3] : rib ? SPEC.acc[2] : OBS[0];
              } else {
                const node = Math.abs(u - pulseU) < 1.6 && v > sw * 0.4;
                c = node ? SPEC.acc[3] : outer ? SPEC.fib[3] : rib ? SPEC.fib[2] : OBS[0];
              }
            }
            if (c) SLy.d[y * n + x] = c;
          }
        }
      };

      const sparks = [], pulses = [];
      let spinVel = 0, spinAng = R.range(0, TAU), boost = 0;
      return (t, dt) => {
        for (const tp of g.input.taps()) {
          const tx = tp.x * n, ty = tp.y * n;
          spinVel += (tx < cx ? -1 : 1) * 4.2;
          boost = 1.2;
          pulses.push({ x: tx, y: ty, age: 0, life: 0.75 });
          for (let k = 0; k < 12; k++) {
            const a = K.hash(pSeq++, k, seed) * TAU, sp = 10 + K.hash(pSeq++, k + 7, seed) * 16;
            sparks.push({ x: tx, y: ty, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, c: (k & 1) ? SPEC.fib[4] : SPEC.acc[3], age: 0, life: 0.7 });
          }
        }
        let dragPt = null;
        if (g.input.down && g.input.inside) {
          const px = g.input.x * n, py = g.input.y * n;
          dragPt = [px, py];
          spinVel += ((px < cx ? -1 : 1) * 6.0 - spinVel) * cl(dt * 4.5, 0, 1);
          boost = Math.max(boost, 0.8);
          if (sparks.length < 28) {
            const a = K.hash(pSeq++, 1, seed) * TAU;
            sparks.push({ x: px, y: py, vx: Math.cos(a) * 10, vy: Math.sin(a) * 10, c: SPEC.fib[3], age: 0, life: 0.55 });
          }
        }
        spinVel *= Math.exp(-dt * 1.45);
        boost = Math.max(0, boost - dt * 1.0);
        spinAng -= (0.75 + W.at(t) * 1.35 + spinVel) * dt;

        d.set(bg);
        // Animated grid data pulses racing along horizon/floor
        const gx1 = ((t * 18) % n), gx2 = ((n - (t * 14) % n) % n);
        pset(d, n, gx1, hor, SPEC.fib[4]); pset(d, n, gx1 - 1, hor, SPEC.fib[3]);
        pset(d, n, gx2, hor, SPEC.acc[3]); pset(d, n, gx2 + 1, hor, SPEC.acc[2]);
        // Blit obsidian tower
        for (let i = 0; i < n * n; i++) if (towerBuf[i]) d[i] = towerBuf[i];
        // Live optic data packets climbing the tower spine & flanking seams
        for (let k = 0; k < 3; k++) {
          const py = yBase - ((t * 14 + k * 9) % (yBase - yTop));
          pset(d, n, cx, py, SPEC.fib[4]);
          pset(d, n, cx, py + 1, SPEC.fib[3]);
          const hw = hwAt(py);
          pset(d, n, cx - hw + 0.5, py, SPEC.acc[3]);
          pset(d, n, cx + hw - 0.5, py, SPEC.acc[3]);
        }
        // Pulsing optic core node
        const pCore = 0.5 + 0.5 * Math.sin(t * 6) + boost * 0.5;
        K.ell(g, cx, coreY, 2.2, 2.2, pCore > 0.9 ? SPEC.fib[3] : SPEC.fib[2]);
        K.ell(g, cx, coreY, 1.1, 1.1, pCore > 0.65 ? SPEC.fib[4] : SPEC.acc[3]);

        // Twin-Ring Flux rotating outer photonic ring
        const hy = hubY + 0.5;
        if (rotK === 'Twin-Ring Flux') {
          for (let a = 0; a < 44; a++) {
            const th = a * TAU / 44 + spinAng * 0.6;
            const c = (a % 4 === 0) ? SPEC.acc[3] : (a & 1) ? SPEC.fib[3] : SPEC.fib[1];
            pset(d, n, cx + Math.cos(th) * (SR - 3), hy + Math.sin(th) * (SR - 3), c);
          }
        }
        // Hard-light energy trails behind spinning blade tips
        for (let k = 0; k < nBlades; k++) {
          const a0 = spinAng + k * TAU / nBlades;
          for (let j = 1; j <= 8; j++) {
            const aj = a0 + j * 0.1 * (spinVel < -1 ? -1 : 1);
            pmix(d, n, cx + Math.cos(aj) * (SR - 0.5), hy + Math.sin(aj) * (SR - 0.5), j < 3 ? SPEC.fib[4] : j < 6 ? SPEC.fib[3] : SPEC.fib[1], 0.85 - j * 0.09);
          }
          drawFiberBlade(a0, t + k * 0.37, boost);
        }
        K.commit(g, SLy, INK);
        // Glowing photonic rotor hub + orbiting nodes
        K.ell(g, cx, hy, 2.7, 2.7, SPEC.fib[2]);
        K.ell(g, cx, hy, 1.5, 1.5, SPEC.fib[4]);
        for (let k = 0; k < nBlades; k++) {
          const a = spinAng + k * TAU / nBlades;
          pset(d, n, cx + Math.cos(a) * SR, hy + Math.sin(a) * SR, SPEC.acc[3]);
        }
        // Live drag fiber-optic tether beam
        if (dragPt) {
          line(g, cx, hy, dragPt[0], dragPt[1], SPEC.acc[2]);
          K.ell(g, dragPt[0], dragPt[1], 1.8, 1.8, SPEC.fib[4]);
        }
        // Expanding hard-light tap shockwaves
        for (let i = pulses.length - 1; i >= 0; i--) {
          const pl = pulses[i]; pl.age += dt;
          if (pl.age >= pl.life) { pulses.splice(i, 1); continue; }
          const r = 2 + pl.age * 24, a = 1 - pl.age / pl.life;
          for (let k = 0; k < 24; k++) pmix(d, n, pl.x + Math.cos(k * TAU / 24) * r, pl.y + Math.sin(k * TAU / 24) * r, a > 0.5 ? SPEC.fib[4] : SPEC.acc[3], a * 0.85);
        }
        // Fiber packet sparks
        for (let i = sparks.length - 1; i >= 0; i--) {
          const sp = sparks[i]; sp.age += dt;
          if (sp.age >= sp.life) { sparks.splice(i, 1); continue; }
          sp.x += sp.vx * dt; sp.y += sp.vy * dt;
          pset(d, n, sp.x, sp.y, sp.c);
        }
      };
    }

    // ---- 2. Tungsten Turbine (Metal: Heavy Gunmetal Mecha-Steel) ----
    if (leg.id === 1) {
      const alloyK = R.pick(['Dark Gunmetal', 'Titanium Chrome', 'Obsidian Forged']);
      const armK = R.pick(['Bolted Bastion', 'Dual Exhaust', 'Gantry Frame']);
      const bladeK = R.pick(['Mecha Fin', 'Sawtooth Vanes', 'Heavy 6-Fan']);
      T(g, 'Alloy', alloyK); T(g, 'Armor', armK); T(g, 'Blades', bladeK);

      const AL = {
        'Dark Gunmetal': {
          steel: ramp(['#101520', '#202a3c', '#3c4c66', '#6c82a2', '#b8cae0', '#f4f8ff']),
          rim: hx('#fff2c4'),
          vent: ramp(['#6e240c', '#c85214', '#ff9628', '#ffdc70', '#fff8d4']),
          sky: ramp(['#0b0f1a', '#141c2e', '#202c44', '#30405c']),
        },
        'Titanium Chrome': {
          steel: ramp(['#141926', '#2a344c', '#526486', '#8ea4c6', '#d4e2f4', '#ffffff']),
          rim: hx('#eef8ff'),
          vent: ramp(['#0e3656', '#1e78b4', '#42c8f4', '#a4f2ff', '#ecfeff']),
          sky: ramp(['#0c1220', '#162036', '#243454', '#384c74']),
        },
        'Obsidian Forged': {
          steel: ramp(['#12101a', '#242032', '#423c56', '#726a88', '#b8b0cc', '#f2ecfa']),
          rim: hx('#ffe294'),
          vent: ramp(['#6a1410', '#c42e16', '#f86824', '#ffc04c', '#fff2b4']),
          sky: ramp(['#0e0c18', '#1a162a', '#2c223e', '#443050']),
        },
      }[alloyK];
      const INK = hx('#070a12');
      const lit = R.sign();
      const cx = R.int(21, 29) + 0.5, hubY = R.int(15, 19), hor = R.int(31, 35), yBase = 43, yTop = hubY + 3, hwTop = 5.6, hwBase = 9.6;
      const nBlades = bladeK === 'Heavy 6-Fan' ? 6 : 4, SR = bladeK === 'Heavy 6-Fan' ? 19 : 21;

      // Precompute dramatic dark foundry sky with diagonal tungsten spotlight beam & distant steel skyline
      const bg = new Uint32Array(n * n), gb = { n, d: bg };
      K.bands(gb, 0, hor + 4, AL.sky);
      // Diagonal tungsten searchlight shaft from lit side
      for (let y = 0; y < hor + 2; y++) for (let x = 0; x < n; x++) {
        const beam = Math.abs((x - cx) - lit * (22 - y * 0.72));
        if (beam < 9) pmix(bg, n, x, y, AL.rim, 0.22 * (1 - beam / 9));
      }
      // Distant silhouetted industrial steel ridge & towers at horizon (extends seamlessly to bastion hill)
      for (let x = 0; x < n; x++) {
        const blk = ((x >> 2) * 7 + seed) % 5;
        const th = hor - 2 - (blk === 0 ? 5 : blk === 2 ? 3 : 1);
        for (let y = th; y < n; y++) {
          bg[y * n + x] = y === th && ((x * lit) > 0) ? AL.steel[3] : y > hor + 3 ? AL.sky[1] : AL.steel[0];
        }
      }
      // Low foundry plasma haze along the base behind the armored hill
      for (let y = hor + 2; y < yBase + 4; y++) {
        const f = cl(1 - Math.abs(y - (yBase - 2)) / 8, 0, 1);
        for (let x = 0; x < n; x++) pmix(bg, n, x, y, AL.vent[1], 0.28 * f);
      }
      // Optional Gantry Frame steel truss mast behind mill
      if (armK === 'Gantry Frame') {
        const gx = Math.round(cx - lit * 16);
        if (gx > 3 && gx < n - 4) {
          for (let y = 7; y < yBase; y++) {
            pset(bg, n, gx, y, AL.steel[2]); pset(bg, n, gx + 3, y, AL.steel[1]);
            if ((y % 4) === 0) { pset(bg, n, gx + 1, y, AL.steel[3]); pset(bg, n, gx + 2, y, AL.steel[2]); }
            else if ((y % 4) === 2) pset(bg, n, gx + 1 + ((y >> 2) & 1), y, AL.steel[2]);
          }
          for (let dx = -3; dx <= 6; dx++) pset(bg, n, gx + dx, 7, AL.steel[4]);
          pset(bg, n, gx, 6, AL.vent[3]);
        }
      }

      // Bolted armored gunmetal bastion hill + heavy chamfered mecha-steel tower
      const tower = K.layer(n);
      const hwAt = y => hwTop + (hwBase - hwTop) * (y - yTop) / (yBase - yTop);
      // Heavy sloped armor deck at bottom
      for (let x = 0; x < n; x++) {
        const top = Math.round(yBase - 2 + Math.abs(x + 0.5 - cx) * 0.24);
        for (let y = Math.max(0, top); y < n; y++) {
          const seam = (x % 8 === 0) || (y - top === 4);
          let c = y === top ? AL.rim : y === top + 1 ? AL.steel[4] : seam ? AL.steel[0] : (x < cx === lit < 0 ? AL.steel[2] : AL.steel[1]);
          if (y === top + 2 && (x % 8 === 2 || x % 8 === 6)) c = AL.steel[4]; // heavy bolts
          bg[y * n + x] = c;
        }
      }
      // Optional Dual Exhaust thruster stacks flanking the tower
      const vents = [];
      if (armK === 'Dual Exhaust') {
        for (const side of [-1, 1]) {
          const ex = Math.round(cx + side * (hwBase + 1));
          for (let y = yTop + 6; y <= yBase; y++) {
            put(tower, ex, y, side === lit ? AL.steel[4] : AL.steel[2]);
            put(tower, ex + side, y, side === lit ? AL.steel[2] : AL.steel[1]);
          }
          put(tower, ex, yTop + 5, AL.rim); put(tower, ex + side, yTop + 5, AL.vent[3]);
          vents.push([ex + side * 0.5, yTop + 4]);
        }
      } else {
        vents.push([cx - lit * (hwTop + 2), yTop + 4]);
      }

      // Chamfered heavy gunmetal armor slabs on tower body
      for (let y = yTop; y <= yBase; y++) {
        const hw = hwAt(y), slab = (y - yTop) % 6;
        for (let x = Math.floor(cx - hw); x < Math.ceil(cx + hw); x++) {
          const nx = (x + 0.5 - cx) / hw, l = nx * lit;
          // Sharp metallic specular band + chamfered bevels
          let k = l > 0.78 ? 5 : l > 0.42 ? 4 : l > 0.05 ? 3 : l > -0.45 ? 2 : 1;
          if (slab === 0) k = Math.max(0, k - 2); // deep armor seam
          else if (slab === 1 && l > -0.2) k = Math.min(5, k + 1); // chamfered top bevel
          if (Math.abs(nx) > 0.87) k = l > 0 ? 5 : 0;
          let col = AL.steel[k];
          // Bright tungsten rim edge on key-light side
          if (l > 0.84) col = AL.rim;
          // Recessed molten magma / plasma seam in center panel
          if (slab === 3 && Math.abs(nx) < 0.28) col = AL.vent[2];
          put(tower, x, y, col);
          // Bolted rivets on armor corners
          if (slab === 2 && (Math.abs(Math.abs(nx) - 0.62) < 0.12)) put(tower, x, y, l > 0 ? AL.steel[5] : AL.steel[3]);
        }
      }
      // Armored angled turret cap with glowing visor slit
      for (let dy = 0; dy < 6; dy++) {
        const hw = Math.max(1.5, hwTop + 2 - dy * 0.9);
        for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
          const nx = (x + 0.5 - cx) / hw, l = nx * lit;
          let c = dy === 5 ? AL.rim : l > 0.65 ? AL.steel[5] : l > 0.15 ? AL.steel[4] : l > -0.35 ? AL.steel[2] : AL.steel[1];
          if (dy === 2 && Math.abs(nx) < 0.5) c = AL.vent[3];
          put(tower, x, yTop - dy, c);
        }
      }
      rect(tower, Math.round(cx - hwTop - 2), yTop + 1, Math.round(2 * hwTop + 4), 1, AL.steel[4]);
      // Armored plasma reactor vent at tower base
      const ventY = yBase - 4;
      rect(tower, Math.round(cx - 3), ventY - 1, 6, 5, AL.steel[0]);
      rect(tower, Math.round(cx - 2), ventY, 4, 3, AL.vent[2]);
      const towerBuf = new Uint32Array(n * n);
      K.commit({ n, d: towerBuf }, tower, INK);

      const SLy = K.layer(n);
      const drawArmorBlade = (th, specGlint) => {
        const ex = Math.cos(th), ey = Math.sin(th), px = -ey, py = ex, m = Math.max(Math.abs(ex), Math.abs(ey)), hy = hubY + 0.5;
        const sw = bladeK === 'Heavy 6-Fan' ? 4.2 : 6.0, r0 = 3.6;
        let x0 = n, x1 = -1, y0 = n, y1 = -1;
        for (const [u, v] of [[0, -2], [SR + 1, -2], [SR + 1, sw + 1], [0, sw + 1]]) {
          const X0 = cx + ex * u + px * v, Y0 = hy + ey * u + py * v;
          x0 = Math.min(x0, X0); x1 = Math.max(x1, X0); y0 = Math.min(y0, Y0); y1 = Math.max(y1, Y0);
        }
        for (let y = Math.max(0, Math.floor(y0)); y <= Math.min(n - 1, Math.ceil(y1)); y++) {
          for (let x = Math.max(0, Math.floor(x0)); x <= Math.min(n - 1, Math.ceil(x1)); x++) {
            const dx = x + 0.5 - cx, dy = y + 0.5 - hy, u = dx * ex + dy * ey, v = dx * px + dy * py;
            if (u < -m || u >= SR + 1) continue;
            if (bladeK === 'Sawtooth Vanes' && v > sw - 1.6 && ((Math.floor(u) % 4) === 0)) continue;
            let c = 0;
            if (v >= -m && v < m) {
              c = specGlint > 0.55 ? AL.rim : AL.steel[4];
            } else if (v >= m && v < sw && u >= r0 && u < SR) {
              const lead = v < m + 1.1, trail = v >= sw - m, tip = u >= SR - 1.8;
              const seam = (u - r0) % 5 < m;
              if (tip) c = AL.vent[3];
              else if (lead) c = specGlint > 0.2 ? AL.rim : AL.steel[5];
              else if (trail) c = AL.steel[0];
              else if (seam) c = AL.steel[1];
              else if (bladeK === 'Mecha Fin' && v > sw * 0.45 && v < sw * 0.65 && u < SR - 3) c = AL.vent[2];
              else c = specGlint > 0.65 ? AL.steel[4] : specGlint > 0.0 ? AL.steel[3] : AL.steel[2];
            }
            if (c) SLy.d[y * n + x] = c;
          }
        }
      };

      const sparks = [];
      let spinVel = 0, spinAng = R.range(0, TAU), heat = 0;
      return (t, dt) => {
        for (const tp of g.input.taps()) {
          const tx = tp.x * n, ty = tp.y * n;
          spinVel += (tx < cx ? -1 : 1) * 4.5;
          heat = 1.3;
          for (let k = 0; k < 14; k++) {
            const a = K.hash(pSeq++, k, seed) * TAU, sp = 10 + K.hash(pSeq++, k + 7, seed) * 16;
            sparks.push({ x: tx, y: ty, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 6, age: 0, life: 0.75 });
          }
          for (const [vx, vy] of vents) for (let k = 0; k < 4; k++) {
            sparks.push({ x: vx, y: vy, vx: (K.hash(pSeq++, k, seed) - 0.5) * 8, vy: -10 - K.hash(pSeq++, k + 3, seed) * 8, age: 0, life: 0.85 });
          }
        }
        let spotX = -99, spotY = -99;
        if (g.input.down && g.input.inside) {
          spotX = g.input.x * n; spotY = g.input.y * n;
          spinVel += ((spotX < cx ? -1 : 1) * 5.8 - spinVel) * cl(dt * 4, 0, 1);
          heat = Math.max(heat, 0.85);
          if (sparks.length < 28) sparks.push({ x: spotX, y: spotY, vx: (K.hash(pSeq++, 1, seed) - 0.5) * 14, vy: -8 - K.hash(pSeq++, 2, seed) * 6, age: 0, life: 0.6 });
        }
        spinVel *= Math.exp(-dt * 1.4);
        heat = Math.max(0, heat - dt * 0.9);
        spinAng -= (0.72 + W.at(t) * 1.3 + spinVel) * dt;

        d.set(bg);
        for (let i = 0; i < n * n; i++) if (towerBuf[i]) d[i] = towerBuf[i];
        // Live plasma reactor vent glow + exhaust shimmer
        const flk = 0.5 + 0.5 * Math.sin(t * 7) + heat * 0.6;
        rect(g, Math.round(cx - 2), ventY, 4, 3, flk > 0.95 ? AL.vent[3] : AL.vent[2]);
        rect(g, Math.round(cx - 1), ventY + 1, 2, 1, flk > 0.6 ? AL.vent[4] : AL.vent[3]);
        for (const [vx, vy] of vents) {
          const h = 2 + Math.round(flk * 2.2);
          for (let j = 0; j < h; j++) pset(d, n, vx + Math.round(Math.sin(t * 9 + j) * 0.5), vy - j, j === 0 ? AL.vent[4] : j < 2 ? AL.vent[3] : AL.vent[2]);
        }
        // Heavy armored turbine blades with live metallic specular flash
        const hy = hubY + 0.5;
        for (let k = 0; k < nBlades; k++) {
          const a = spinAng + k * TAU / nBlades;
          const glint = Math.cos(a + (lit > 0 ? 0.5 : 2.6));
          drawArmorBlade(a, glint + (spotX > 0 ? 0.25 : 0));
        }
        K.commit(g, SLy, INK);
        // Heavy bolted tungsten hub cap
        K.ell(g, cx, hy, 3.2, 3.2, AL.steel[1]);
        K.ell(g, cx, hy, 2.2, 2.2, AL.steel[4]);
        K.ell(g, cx + lit * 0.5, hy - 0.5, 1.1, 1.1, AL.rim);
        pset(d, n, cx, hy, AL.vent[3]);
        // Live tungsten glint when dragging
        if (spotX > 0) {
          K.ell(g, spotX, spotY, 1.6, 1.6, AL.rim);
          for (let k = -3; k <= 3; k++) { pmix(d, n, spotX + k, spotY, AL.rim, 0.55); pmix(d, n, spotX, spotY + k, AL.rim, 0.55); }
        }
        // Hot molten sparks
        for (let i = sparks.length - 1; i >= 0; i--) {
          const sp = sparks[i]; sp.age += dt;
          if (sp.age >= sp.life) { sparks.splice(i, 1); continue; }
          sp.x += sp.vx * dt; sp.y += sp.vy * dt; sp.vy += 20 * dt;
          pset(d, n, sp.x, sp.y, sp.age < sp.life * 0.35 ? AL.vent[4] : sp.age < sp.life * 0.7 ? AL.vent[3] : AL.vent[2]);
        }
      };
    }

    // ---- 3. Starlight Orrery ----
    const nebK = R.pick(['Amethyst Rose', 'Aether Cyan', 'Solar Gold']);
    const sailK = R.pick(['Solar Wings', 'Astrolabe Rings', 'Prism Vanes']);
    const orbK = R.pick(['Twin Moons', 'Ringed Planet', 'Comet Shower']);
    T(g, 'Nebula', nebK); T(g, 'Sails', sailK); T(g, 'Orbits', orbK);

    const SPACE = ramp(['#08091a', '#10112c', '#181840', '#242258']);
    const NEB = {
      'Amethyst Rose': ramp(['#381c4c', '#6a2868', '#a84284', '#e072aa', '#fcc0de']),
      'Aether Cyan': ramp(['#102c4a', '#1c5076', '#2e80a8', '#58bce0', '#b2f0fc']),
      'Solar Gold': ramp(['#3a2016', '#723c1e', '#b46628', '#e8a244', '#fce08e']),
    }[nebK];
    const SILV = ramp(['#222642', '#3c446c', '#64729e', '#9eb0d6', '#dde8fa']);
    const INK = hx('#070816');

    const cx = R.int(22, 28) + 0.5, hubY = R.int(16, 20), yBase = 36, yTop = hubY + 3, SR = 19;
    const bodyX = cx > 25 ? R.int(9, 14) : R.int(36, 41), bodyY = R.int(8, 13);

    // Precompute cosmos + diagonal nebula + celestial body
    const bg = new Uint32Array(n * n), gb = { n, d: bg };
    K.bands(gb, 0, n, SPACE);
    const slope = R.sign() * 0.45, nOff = R.range(-5, 5);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const dist = Math.abs((y - n * 0.45) - slope * (x - n * 0.5) - nOff);
      const w = 8 + 4 * Math.sin(x * 0.14 + seed);
      if (dist < w) {
        const f = 1 - dist / w;
        const k = f > 0.72 ? 3 : f > 0.45 ? 2 : f > 0.2 ? 1 : 0;
        if (((x + y) & 1) || f > 0.45) bg[y * n + x] = mix(bg[y * n + x], NEB[k], 0.55);
      }
    }
    if (orbK === 'Ringed Planet') {
      K.glow(gb, bodyX, bodyY, 10, NEB[3], 3, 0.35);
      K.ell(gb, bodyX, bodyY, 3.8, 3.8, NEB[2]); K.ell(gb, bodyX - 0.8, bodyY - 0.8, 2.4, 2.4, NEB[4]);
      for (let k = -7; k <= 7; k++) pset(bg, n, bodyX + k, bodyY + Math.round(k * 0.35), Math.abs(k) > 3 ? SILV[4] : NEB[4]);
    } else if (orbK === 'Twin Moons') {
      K.ell(gb, bodyX, bodyY, 3.5, 3.5, SILV[4]); K.ell(gb, bodyX + 1.3, bodyY - 0.6, 2.8, 2.8, SPACE[1]);
      K.ell(gb, bodyX + (bodyX < 25 ? 7 : -7), bodyY + 4, 2, 2, NEB[4]);
    } else {
      for (let c = 0; c < 3; c++) {
        const sx = 6 + c * 15, sy = 6 + (c % 2) * 7;
        for (let k = 0; k < 8; k++) pset(bg, n, sx + k, sy - Math.round(k * 0.45), k === 0 ? WHITE : k < 3 ? NEB[4] : NEB[2]);
      }
    }
    const stars = [];
    for (let k = 0; k < 34; k++) stars.push({ x: R.int(1, n - 2), y: R.int(1, n - 2), ph: R.range(0, TAU), hi: k < 8 });

    // Floating crystalline islet + silver spire tower (animated subtle float!)
    const spireL = K.layer(n);
    // Tapered floating rock underside
    for (let dy = 0; dy < 11; dy++) {
      const hw = Math.max(1, Math.round((11 - dy) * 1.15 - (dy > 5 ? (dy - 5) * 0.4 : 0)));
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const c = dy === 0 ? NEB[4] : dy === 1 ? NEB[3] : dy < 4 ? SILV[2] : (x < cx ? SILV[1] : SILV[0]);
        put(spireL, x, yBase + dy, c);
      }
    }
    // Silver crystalline mill tower
    for (let y = yTop; y <= yBase; y++) {
      const hw = 4 + (y - yTop) / (yBase - yTop) * 3.5;
      for (let x = Math.floor(cx - hw); x < Math.ceil(cx + hw); x++) {
        const nx = (x + 0.5 - cx) / hw;
        put(spireL, x, y, nx > 0.35 ? SILV[4] : nx > -0.2 ? SILV[3] : nx > -0.65 ? SILV[2] : SILV[1]);
      }
    }
    // Pointed crystal spire cap & glowing window slit
    for (let dy = 0; dy < 6; dy++) {
      const hw = Math.max(0, Math.round((5 - dy) * 0.9));
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) put(spireL, x, yTop - dy, dy > 3 ? NEB[4] : NEB[3]);
    }
    rect(spireL, Math.round(cx - 1), yTop + 5, 2, 5, NEB[4]);
    const spireBuf = new Uint32Array(n * n);
    K.commit({ n, d: spireBuf }, spireL, INK);

    const SLy = K.layer(n);
    const drawOrbSail = (th, hy) => {
      const ex = Math.cos(th), ey = Math.sin(th), px = -ey, py = ex, m = Math.max(Math.abs(ex), Math.abs(ey));
      const sw = sailK === 'Prism Vanes' ? 5.5 : 4.5, r0 = 3.5;
      for (let u = 0; u <= SR; u += 0.85) {
        const sx = cx + ex * u, sy = hy + ey * u;
        pset(SLy.d, n, sx, sy, SILV[4]);
        if (u >= r0) {
          const span = sailK === 'Solar Wings' ? sw * (1 - 0.35 * (u / SR)) : sailK === 'Prism Vanes' ? sw * Math.sin(((u - r0) / (SR - r0)) * Math.PI) : sw * 0.7;
          for (let v = 1; v <= span; v += 0.9) {
            const c = v > span - 1 ? NEB[4] : u > SR * 0.65 ? NEB[3] : NEB[2];
            pset(SLy.d, n, sx + px * v, sy + py * v, c);
          }
        }
      }
    };

    const motes = [], comets = [];
    let ang = R.range(0, TAU), vel = 0;
    return (t, dt) => {
      for (const tp of g.input.taps()) {
        const tx = tp.x * n, ty = tp.y * n;
        vel += (tx < cx ? -1 : 1) * 3.8;
        comets.push({ x: tx, y: ty, vx: (tx < 25 ? 24 : -24), vy: -10, age: 0, life: 0.9 });
        for (let k = 0; k < 12; k++) {
          const a = K.hash(pSeq++, k, seed) * TAU, sp = 7 + K.hash(pSeq++, k + 5, seed) * 14;
          motes.push({ x: tx, y: ty, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, age: 0, life: 1.2 });
        }
      }
      if (g.input.down && g.input.inside) {
        const px = g.input.x * n, py = g.input.y * n;
        vel += ((px < cx ? -1 : 1) * 5 - vel) * cl(dt * 4, 0, 1);
        if (motes.length < 30) {
          const a = t * 6 + pSeq * 0.7;
          motes.push({ x: px + Math.cos(a) * 2, y: py + Math.sin(a) * 2, vx: Math.cos(a + 1.5) * 9, vy: Math.sin(a + 1.5) * 9, age: 0, life: 1.0 });
          pSeq++;
        }
      }
      vel *= Math.exp(-dt * 1.4);
      ang -= (0.65 + W.at(t) * 1.2 + vel) * dt;
      const bob = Math.round(Math.sin(t * 1.6) * 1.1);
      const hy = hubY + bob + 0.5;

      d.set(bg);
      // Twinkling stars
      for (const st of stars) {
        const b = Math.sin(t * 3 + st.ph);
        if (b > -0.3) pset(d, n, st.x, st.y, b > 0.6 && st.hi ? WHITE : b > 0.2 ? SILV[4] : SILV[2]);
      }
      // Orbiting astrolabe ring behind tower
      if (sailK === 'Astrolabe Rings') {
        for (let a = 0; a < 48; a++) {
          const th = a * TAU / 48 + t * 0.4;
          pset(d, n, cx + Math.cos(th) * (SR - 2), hy + Math.sin(th) * (SR - 2) * 0.42, (a & 1) ? NEB[3] : SILV[3]);
        }
      }
      // Blit floating spire shifted by bob
      for (let y = 0; y < n; y++) {
        const sy = y - bob; if (sy < 0 || sy >= n) continue;
        for (let x = 0; x < n; x++) { const c = spireBuf[sy * n + x]; if (c) d[y * n + x] = c; }
      }
      // Floating pebble crumbs under islet
      for (let k = 0; k < 4; k++) {
        const px = cx + (k - 1.5) * 4.5, py = yBase + 10 + (k & 1) * 2 + Math.round(Math.sin(t * 2.2 + k * 1.7));
        pset(d, n, px, py, SILV[3]);
      }
      // Luminous comet-tail trails behind the 4 sail tips
      for (let k = 0; k < 4; k++) {
        const a0 = ang + k * Math.PI / 2;
        for (let j = 1; j <= 8; j++) {
          const aj = a0 + j * 0.11;
          pmix(d, n, cx + Math.cos(aj) * (SR - 1), hy + Math.sin(aj) * (SR - 1), j < 4 ? NEB[4] : NEB[2], 0.8 - j * 0.08);
        }
        drawOrbSail(a0, hy);
      }
      K.commit(g, SLy, 0);
      K.ell(g, cx, hy, 2.3, 2.3, NEB[3]); K.ell(g, cx, hy, 1.2, 1.2, WHITE);

      // Comets & stardust motes
      for (let i = comets.length - 1; i >= 0; i--) {
        const cm = comets[i]; cm.age += dt;
        if (cm.age >= cm.life) { comets.splice(i, 1); continue; }
        cm.x += cm.vx * dt; cm.y += cm.vy * dt;
        for (let k = 0; k < 5; k++) pset(d, n, cm.x - cm.vx * k * 0.03, cm.y - cm.vy * k * 0.03, k === 0 ? WHITE : k < 3 ? NEB[4] : NEB[2]);
      }
      for (let i = motes.length - 1; i >= 0; i--) {
        const mt = motes[i]; mt.age += dt;
        if (mt.age >= mt.life) { motes.splice(i, 1); continue; }
        mt.x += mt.vx * dt; mt.y += mt.vy * dt;
        pset(d, n, mt.x, mt.y, mt.age < mt.life * 0.4 ? WHITE : NEB[4]);
      }
    };
  }

  add({
    name: 'Windmill', countTraits: ["Mill","Sky","Rare Find"], seed: 0, sizes: [50], fps: 12,
    interactive: 'Tap to burst a wind gust and scatter dandelion seeds; hold and drag to steer the wind and spin the sails.',
    recipe: 'An old windmill on a hill above the fields — brick, whitewashed, weatherboarded or stone — its four sails turning in the country wind across seasons and skies from noon to moonlit night and storm. Tap to burst a gust and scatter seeds; hold and drag to steer the wind and spin the sails. In homage to the Mill Mound collection from Drop 03.',
    make(R, U, g) {
      const leg = legOf(g, 'Windmill', ['Optic Fiber Rotor', 'Tungsten Turbine', 'Starlight Orrery']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');
      if (leg) return makeWindmillLeg(leg, g);
      const rf = rareOf(g, 'Windmill', 'Brass Weathervane', 'Hot Air Balloon');
      T(g, 'Rare Find', rf.label);

      const { n, d } = g, s = n / 50, seed = R.int(1, 999);
      const timeK = g.home ? 'Noon' : wpick(R, [['Noon', 26], ['Dawn', 20], ['Sunset', 24], ['Moonlit', 16], ['Storm', 14]]), L = MILL_LIGHT[timeK];
      const millK = g.home ? 'Brick' : wpick(R, [['Brick', 36], ['White', 28], ['Wooden', 22], ['Stone', 14]]);
      let sailK = g.home ? 'Canvas' : wpick(R, [['Canvas', 44], ['Rust', 22], ['Striped', 18], ['Bare', 16]]);
      if (sailK === 'Rust' && millK === 'Brick') sailK = 'Striped';
      const fieldK = g.home ? 'Wheat' : wpick(R, [['Wheat', 30], ['Rapeseed', 20], ['Tulips', 20], ['Meadow', 18], ['Snow', 12]]);
      const skyK = timeK === 'Storm' ? 'Squall'
        : fieldK === 'Snow' ? 'Snowfall'
        : timeK === 'Moonlit' ? wpick(R, [['Starlight', 55], ['Fireflies', 30], ['Comet', 15]])
        : g.home ? 'Clear' : wpick(R, [['Clear', 40], ['Flock', 26], ['Breeze', 18], ['Rainbow', 10], ['Kite', 6]]);
      T(g, 'Mill', millK); T(g, 'Sails', sailK); T(g, 'Fields', fieldK); T(g, 'Time', timeK); T(g, 'Sky', skyK);

      const back = !!L.sil, dress = r => (back ? silh(r, L) : under(r, L));
      const M = MILLS[millK], body = dress(M.body), cap = dress(M.cap), trim = dress(M.trim);
      const grass = under(fieldK === 'Snow' ? SNOW_G : GRASS, L);
      const SL = SAILS[sailK], cloth = SL.cloth && dress(SL.cloth), stripe = SL.stripe && dress(SL.stripe), frame = dress(SL.frame);

      // Wider layout variety across siblings
      const cx = Math.round(n * (g.home ? 0.5 : R.range(0.32, 0.68))) + 0.5;
      const hubY = Math.round(n * (g.home ? 0.3 : R.range(0.26, 0.34)));
      const SR = n * (g.home ? 0.45 : R.range(0.4, 0.47)), yBase = Math.round(n * (g.home ? 0.85 : R.range(0.81, 0.88)));
      const hwTop = (g.home ? 5.5 : R.range(4.8, 6.1)) * s, hwBase = hwTop + (g.home ? 3.5 : R.range(2.6, 4.3)) * s, yTop = hubY + Math.round(2 * s);
      const hor = Math.round(n * (g.home ? 0.6 : R.range(0.54, 0.65)));
      const sunSide = g.home ? -1 : R.sign();
      const sunX = n * (0.5 + sunSide * R.range(0.3, 0.4));
      const sunY = timeK === 'Noon' || timeK === 'Moonlit' ? n * R.range(0.09, 0.16) : hor - n * R.range(0.08, 0.16);
      const lit = Math.sign(sunX - cx) || 1, sunR = (timeK === 'Noon' ? 3 : timeK === 'Moonlit' ? 3.2 : timeK === 'Dawn' ? 3.6 : 4.5) * s;

      // Sky + sun/moon + optional rainbow
      const sky = new Uint32Array(n * n), gs = { n, d: sky };
      K.bands(gs, 0, hor, L.sky);
      if (L.sun) {
        K.glow(gs, sunX, sunY, (timeK === 'Noon' ? 12 : 17) * s, L.glow, 4, timeK === 'Noon' ? 0.38 : 0.52);
        K.ell(gs, sunX, sunY, sunR, sunR, L.sun[0]);
        if (timeK === 'Moonlit') K.ell(gs, sunX + 1.2, sunY - 0.5, sunR * 0.78, sunR * 0.78, L.sky[1]);
        else K.ell(gs, sunX - 0.4 * s, sunY - 0.4 * s, sunR * 0.6, sunR * 0.6, L.sun[1]);
      } else {
        K.glow(gs, sunX, sunY, 18 * s, L.glow, 3, 0.28);
      }
      if (skyK === 'Rainbow') {
        const rbX = cx > 25 ? 12 : 38, rbY = hor + 4, rbC = [hx('#e86c68'), hx('#f4bc58'), hx('#76c072'), hx('#68a8e4')];
        for (let y = 0; y < hor; y++) for (let x = 0; x < n; x++) {
          const dist = Math.hypot(x - rbX, y - rbY);
          const idx = Math.floor(dist - 19);
          if (idx >= 0 && idx < 4) sky[y * n + x] = mix(sky[y * n + x], rbC[idx], 0.42);
        }
      }
      const stars = [];
      if (L.night) for (let k = 0; k < 24; k++) stars.push({ x: R.int(1, n - 2), y: R.int(1, hor - 3), ph: R.range(0, TAU) });

      // Static land + fields + far cottage/trees + hill + mill
      const fg = new Uint32Array(n * n), gf = { n, d: fg };
      const hill = x => Math.round(yBase - 1 * s + Math.pow((x + 0.5 - cx) / (0.55 * n), 2) * 11 * s);
      const path = under(fieldK === 'Snow' ? ramp(['#566482', '#7c8ca8', '#b0bed6']) : ramp(['#6a4e34', '#9a7a54', '#c6a274']), L);
      const FL = FIELDS[fieldK].map(r => under(r, L)), hedge = under(fieldK === 'Snow' ? ramp(['#3a4a68', '#566886', '#8296b4']) : ramp(['#1c3424', '#2a4a30', '#3e6238']), L);
      const bandsY = [hor + 1]; for (let k = 0, y = hor + 1; y < n; k++) { y += Math.round((1.4 + k * 1.3) * s); bandsY.push(y); }
      const vpx = n * 0.5 + R.range(-8, 8) * s;
      for (let b = 0; b + 1 < bandsY.length; b++) {
        const y0 = bandsY[b], y1 = bandsY[b + 1], cuts = [], far = cl(b / 5, 0, 1);
        for (let x = -R.int(0, 12); x < n; x += Math.round(R.range(8, 18) * s * (1 + b * 0.15))) cuts.push(x);
        cuts.push(n + 20);
        for (let c = 0; c + 1 < cuts.length; c++) {
          const tone = fieldK === 'Tulips' ? FL[(c + b * 2) % FL.length] : FL[K.hash(c, b, seed) < 0.62 ? 0 : 1];
          for (let y = y0; y < Math.min(n, y1); y++) for (let x = Math.max(0, cuts[c]); x < Math.min(n, cuts[c + 1]); x++) {
            let col = y === y0 ? tone[3] : tone[2];
            if (b >= (back ? 4 : 2) && y > y0) { const u = (x + 0.5 - vpx) / (y - hor + 2) * 6; if (((u % 2) + 2) % 2 < 0.7) col = tone[1]; }
            if (x === cuts[c] && b > 2) col = tone[0];
            fg[y * n + x] = mix(col, L.haze, 0.45 * (1 - far));
          }
        }
        for (let x = 0; x < n; x++) if (b > 0 && (b & 1) && K.hash(x >> 2, b, seed) < 0.7) fg[y0 * n + x] = mix(hedge[K.hash(x, b, seed) < 0.5 ? 2 : 1], L.haze, 0.35 * (1 - far));
      }
      for (let x = 0; x < n; x++) {
        const h = Math.round((K.hash(x >> 2, 3, seed) < 0.4 ? 2 + K.hash(x, 4, seed) * 2 : K.hash(x >> 3, 5, seed) < 0.3 ? 1 : 0) * s);
        for (let y = hor - h; y <= hor; y++) fg[y * n + x] = mix(hedge[1], L.haze, 0.6);
      }

      // Optional miller's cottage silhouette on opposite hill slope
      const hasCottage = !g.home && R.bool(0.45);
      const cotX = cx > 25 ? R.int(5, 11) : R.int(37, 43), cotY = hor + 2;
      if (hasCottage) {
        const cw = under(ramp(['#8a7e76', '#c2b6a6']), L), cr = under(ramp(['#5a2824', '#8e3c30']), L);
        for (let y = 0; y < 5; y++) for (let x = 0; x < 7; x++) {
          const top = y < 2 ? 2 - y : 0; if (x < top || x > 6 - top) continue;
          const col = y < 2 ? cr[1] : (x === 3 && y === 3 ? (L.litWin ? hx('#ffd27a') : L.ink) : cw[x < 4 ? 1 : 0]);
          pset(fg, n, cotX + x, cotY - 4 + y, mix(col, L.haze, 0.25));
        }
      }

      // Hill + path + optional fence posts
      const hasFence = !g.home && R.bool(0.5);
      for (let x = 0; x < n; x++) {
        const top = hill(x);
        for (let y = Math.max(0, top); y < n; y++) {
          const sideLit = (x - cx) * lit > 0 ? 1 : 0, depth = y - top;
          let c = depth === 0 ? grass[4] : depth < 2 ? grass[3] : K.hash(x, (y + (x & 1)) / 3 | 0, seed) < 0.22 ? grass[1 + sideLit] : grass[2 + (sideLit && depth < 4 ? 1 : 0)];
          const pw = 2 * s + (y - yBase) * 0.45, px = cx + (y - yBase) * 0.35 * -lit;
          if (y >= yBase && Math.abs(x + 0.5 - px) < pw) c = Math.abs(x + 0.5 - px) > pw - 1 ? path[0] : y % 3 === 0 && K.hash(x, y, seed) < 0.3 ? path[1] : path[2];
          fg[y * n + x] = c;
        }
      }
      if (hasFence) {
        const fDir = cx > 25 ? -1 : 1;
        for (let k = 0; k < 5; k++) {
          const fx = Math.round(cx + fDir * (12 + k * 4)); if (fx < 1 || fx >= n - 1) continue;
          const fy = hill(fx);
          for (let j = 0; j < 4; j++) pset(fg, n, fx, fy - j, trim[j === 3 ? 2 : 1]);
          if (k < 4) for (let dx = 1; dx < 4; dx++) pset(fg, n, fx + fDir * dx, fy - 2, trim[2]);
        }
      }

      // The mill tower
      const Lm = K.layer(n), hwAt = y => hwTop + (hwBase - hwTop) * (y - yTop) / (yBase - yTop);
      const baseY = millK === 'Wooden' ? yBase - Math.round(6 * s) : yBase + 1, baseB = dress(MILLS.Brick.body);
      const ivyC = under(GRASS, L);
      for (let y = yTop; y <= yBase; y++) {
        const hw = hwAt(y);
        for (let x = Math.floor(cx - hw); x < Math.ceil(cx + hw); x++) {
          if (x < 0 || x >= n) continue;
          const nx = (x + 0.5 - cx) / hw, l = nx * lit;
          const B = y >= baseY ? baseB : body;
          let k = l > 0.55 ? 3 : l > -0.05 ? 2 : l > -0.6 ? 1 : 0;
          if (l > 0.7 && l < 0.85) k = 4;
          if (back) { Lm.d[y * n + x] = B[l > 0.5 ? 4 : l > -0.4 ? 3 : 2]; continue; }
          if (millK === 'Wooden' && y < baseY) { if ((y - yTop) % 2 === 1) k = Math.max(0, k - 1); if (Math.abs(Math.abs(nx) - 0.5) < 0.09) k = Math.max(0, k - 1); }
          else if (millK === 'Stone') { if ((y - yTop) % 3 === 2 || ((x + ((y / 3) | 0) * 2) % 4 === 0 && K.hash(x, y, 11) < 0.7)) k = Math.max(0, k - 1); }
          else if ((y - yTop) % 3 === 2 && K.hash(x, y, 7) < 0.85) k = Math.max(0, k - 1);
          let col = B[k];
          if (millK === 'Stone' && y > yBase - 11 && l < -0.15 && K.hash(x >> 1, y >> 1, seed + 5) < 0.52) col = ivyC[2];
          Lm.d[y * n + x] = col;
        }
      }
      // Door & windows
      const doorW = Math.round(4 * s), doorH = Math.round(6 * s), dx0 = Math.round(cx - doorW / 2);
      for (let y = yBase - doorH; y <= yBase; y++) for (let x = dx0; x < dx0 + doorW; x++) {
        const top = y === yBase - doorH && (x === dx0 || x === dx0 + doorW - 1);
        if (!top) Lm.d[y * n + x] = (x - dx0) % 2 === 0 ? trim[0] : trim[1];
      }
      rect(Lm, dx0 - 1, yBase - doorH - 1, doorW + 2, 1, trim[2]);
      const wins = [[0, 0.3], [lit * 0.35, 0.58]];
      if (millK === 'Brick' || millK === 'Stone') wins.push([-lit * 0.3, 0.12]);
      const winPos = [];
      for (const [fx, fy] of wins) {
        const wy = Math.round(yTop + (yBase - yTop) * fy), wx = Math.round(cx + fx * hwAt(wy) - 1);
        winPos.push([wx, wy]);
        if (L.litWin) { rect(Lm, wx, wy, 2, Math.round(3 * s), hx('#e8904a')); rect(Lm, wx, wy, 2, Math.round(2 * s), hx('#ffcc72')); }
        else { rect(Lm, wx, wy, 2, Math.round(3 * s), mix(L.ink, L.sky[1], 0.25)); put(Lm, wx + (lit > 0 ? 1 : 0), wy, mix(L.sky[2], L.key, 0.3)); }
        rect(Lm, wx - 1, wy + Math.round(3 * s), 4, 1, trim[3]);
      }
      if (millK === 'Brick' || millK === 'White') {
        const sy = Math.round(yTop + (yBase - yTop) * 0.44), sw = hwAt(sy) + 3 * s;
        for (let x = Math.round(cx - sw); x < Math.round(cx + sw); x++) {
          const l = (x + 0.5 - cx) / sw * lit;
          Lm.d[sy * n + x] = l > 0.3 ? trim[3] : trim[2]; Lm.d[(sy + 1) * n + x] = trim[0];
          if (((x - Math.round(cx - sw)) % 3) === 0) for (let k = 1; k <= 3; k++) Lm.d[(sy - k) * n + x] = l > 0.3 ? trim[2] : trim[1];
          Lm.d[(sy - 3) * n + x] = l > 0.3 ? trim[3] : trim[2];
        }
        for (const sg of [-1, 1]) line(Lm, cx + sg * (sw - 1), sy + 1, cx + sg * (hwAt(sy + 4 * s) - 0.5), sy + 4 * s, trim[0]);
      }
      // Cap + optional snow dusting
      const capH = Math.round(6 * s), capW = hwTop + 2 * s, capY = yTop;
      K.ell(Lm, cx, capY + 0.5, capW, capH, (x, y, nx, ny) => {
        if (y > capY) return 0;
        if (fieldK === 'Snow' && ny < -0.35 && !back) return SNOW_G[4];
        const l = nx * lit - ny * 0.6;
        return l > 0.75 ? cap[3] : l > 0.2 ? cap[2] : l > -0.4 ? cap[1] : cap[0];
      });
      rect(Lm, Math.round(cx - capW - 1), capY + 1, Math.round(2 * capW + 2), 1, trim[1]);
      rect(Lm, Math.round(cx - capW), capY + 1, Math.round(capW + (lit > 0 ? capW : 0)), 1, trim[2]);
      rect(Lm, Math.floor(cx), capY - capH - 1, 1, 2, cap[1]); put(Lm, Math.floor(cx), capY - capH - 2, cap[3]);

      const millM = new Uint8Array(n * n), millC = Lm.d.map(v => (v ? 1 : 0));
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (Lm.d[y * n + x]) for (let j = -1; j <= 1; j++) for (let k = -1; k <= 1; k++) {
        const X0 = x + k, Y0 = y + j; if (X0 >= 0 && Y0 >= 0 && X0 < n && Y0 < n) millM[Y0 * n + X0] = 1;
      }
      K.commit(gf, Lm, L.ink);
      if (timeK !== 'Noon' && !L.storm) for (let y = 0; y < n; y++) for (let x = lit > 0 ? n - 1 : 0; lit > 0 ? x >= 0 : x < n; x -= lit) if (millC[y * n + x]) { fg[y * n + x] = L.rim || mix(L.key, WHITE, 0.2); break; }

      // Precompute sun halo test for fast cloud rendering
      const sunR2 = (sunR + 0.5) * (sunR + 0.5);
      const sunCloud = L.sun ? [mix(L.cloud[0], L.sun[0], 0.35), mix(L.cloud[1], L.sun[0], 0.35)] : [L.cloud[0], L.cloud[1]];

      // Grass tufts + atmospheric elements
      const tufts = [];
      for (let k = 0; k < 20 * s; k++) {
        const x = R.range(0, n), top = hill(Math.floor(x));
        if (Math.abs(x - cx) < hwBase + 1 && top < yBase + 2) continue;
        tufts.push({ x, y: top + R.int(0, Math.round(n - top - 2)), h: R.range(2, 4.5) * s * (1 + (n - top) / n), ph: R.range(0, TAU), c: fieldK !== 'Snow' && R.bool(0.18) ? hx(R.pick(['#f4f0e4', '#f2c64a', '#e8708a'])) : 0 });
      }
      tufts.sort((a, b) => a.y - b.y);
      const birds = [];
      if (skyK === 'Flock') for (let k = 0; k < 5; k++) birds.push({ x: R.range(0, n), y: R.range(4, hor - 9), sp: R.range(4, 6.5), ph: R.range(0, TAU) });
      const flies = [];
      if (skyK === 'Fireflies') for (let k = 0; k < 10; k++) flies.push({ x: R.range(2, n - 2), y: R.range(hor, n - 3), ph: R.range(0, TAU) });
      const kiteX = cx > 25 ? 10 : 40, kiteY = 12;

      const CW = 2 * n, cf = cloudStrip(R, n, CW, 0.1 * n, hor - 0.1 * n, L.storm ? 6 : g.home ? 4 : R.int(3, 5), lit);
      const W = gusts(R), w0 = L.storm ? 1.1 : 0.68, wg = L.storm ? 2.2 : 1.3;
      const sw = Math.round((g.home ? 6 : R.int(5, 7)) * s), r0 = 3.5 * s, nBars = Math.max(5, Math.round((SR - r0) / (3 * s))), step = (SR - r0) / nBars;
      const clothTo = sailK === 'Bare' ? 0 : g.home ? 1 : R.range(0.65, 1), uC = r0 + (SR - r0) * clothTo, SLy = K.layer(n), SLt = new Uint8Array(n * n);
      const sail = (th, Ls) => {
        const ex = Math.cos(th), ey = Math.sin(th), px = -ey, py = ex, m = Math.max(Math.abs(ex), Math.abs(ey)), hy = hubY + 0.5;
        const F = frame, face = cloth && (back ? cloth[1] : Ls > 0 ? cloth[3] : cloth[2]), bar = cloth && (back ? cloth[0] : Ls > 0 ? cloth[2] : cloth[1]), lath = back ? F[1] : Ls > 0 ? F[2] : F[1];
        const sFace = stripe && (back ? stripe[1] : Ls > 0 ? stripe[3] : stripe[2]);
        let x0 = n, x1 = -1, y0 = n, y1 = -1;
        for (const [u, v] of [[0, -2], [SR + 1, -2], [SR + 1, sw + 1], [0, sw + 1]]) {
          const X0 = cx + ex * u + px * v, Y0 = hy + ey * u + py * v;
          x0 = Math.min(x0, X0); x1 = Math.max(x1, X0); y0 = Math.min(y0, Y0); y1 = Math.max(y1, Y0);
        }
        for (let y = Math.max(0, Math.floor(y0)); y <= Math.min(n - 1, Math.ceil(y1)); y++) for (let x = Math.max(0, Math.floor(x0)); x <= Math.min(n - 1, Math.ceil(x1)); x++) {
          const dx = x + 0.5 - cx, dy = y + 0.5 - hy, u = dx * ex + dy * ey, v = dx * px + dy * py;
          if (u < -m || u >= SR + 1) continue;
          let c = 0;
          if (v >= -m && v < m) c = F[0];
          else if (v >= m && v < sw && u >= r0 && u < SR) {
            const outer = v >= sw - m, isBar = (u - r0) % step < m;
            if (cloth && u < uC) {
              const stp = sFace && (Math.floor((u - r0) / step) & 1);
              c = outer ? cloth[back ? 0 : 1] : isBar ? bar : (stp ? sFace : face);
            } else if (outer || isBar) { c = lath; SLt[y * n + x] = 1; }
          }
          if (c) SLy.d[y * n + x] = c;
        }
      };

      // Interactive state (deterministic, zero R usage!)
      let pSeq = 1, spinAng = R.range(0, TAU), extraVel = 0, windDir = -1, lanternFlash = 0;
      const seeds = [], ribbons = [];
      const seedCol = fieldK === 'Snow' ? hx('#f2f6fc') : timeK === 'Sunset' ? hx('#ffda8c') : hx('#fcf6e0');

      return (t, dt) => {
        for (const tp of g.input.taps()) {
          const tx = tp.x * n, ty = tp.y * n;
          const dir = tx < cx ? 1 : -1;
          windDir = dir;
          extraVel += dir * -3.6;
          if (Math.abs(tx - cx) < 10 && ty > yTop && ty < yBase) lanternFlash = 1.2;
          ribbons.push({ x: tx, y: ty, dir, age: 0, life: 1.1 });
          for (let k = 0; k < 8; k++) {
            const vx = dir * (7 + K.hash(pSeq++, k, seed) * 11), vy = (K.hash(pSeq++, k + 5, seed) - 0.5) * 9 - 2;
            seeds.push({ x: tx, y: ty, vx, vy, age: 0, life: 1.6 + K.hash(pSeq, k, seed) * 0.7 });
          }
        }
        let dragWind = 0;
        if (g.input.down && g.input.inside) {
          const px = g.input.x * n, py = g.input.y * n;
          windDir = px < cx ? 1 : -1;
          dragWind = 1.2;
          extraVel += (windDir * -4.2 - extraVel) * cl(dt * 4, 0, 1);
          if (seeds.length < 26) {
            seeds.push({ x: px, y: py, vx: windDir * (9 + K.hash(pSeq++, 1, seed) * 7), vy: (K.hash(pSeq++, 2, seed) - 0.5) * 7, age: 0, life: 1.3 });
          }
          if ((pSeq & 3) === 0 && ribbons.length < 6) ribbons.push({ x: px, y: py, dir: windDir, age: 0, life: 0.7 });
        }
        extraVel *= Math.exp(-dt * 1.35);
        lanternFlash = Math.max(0, lanternFlash - dt);

        const gust = cl(W.at(t) + Math.abs(extraVel) * 0.3 + dragWind * 0.5, 0, 1.8);
        const off = t * 0.9 * s + W.sum(t) * 1.6 * s;
        // Sky + clouds
        const flash = L.storm && K.hash((t * 3) | 0, 77, seed) > 0.96;
        for (let y = 0; y < hor + 1; y++) {
          const dy2 = (y - sunY) * (y - sunY);
          for (let x = 0; x < n; x++) {
            const i = y * n + x, v = cf[y * CW + (((x + off) | 0) % CW)];
            let c = v ? ((L.sun && v < 3 && (x - sunX) * (x - sunX) + dy2 < sunR2) ? sunCloud[v - 1] : L.cloud[v - 1]) : sky[i];
            if (flash) c = mix(c, hx('#dce6fa'), 0.35);
            d[i] = c;
          }
        }
        if (L.night) for (const st of stars) if (Math.sin(t * 2.5 + st.ph) > -0.2 && !cf[st.y * CW + (((st.x + off) | 0) % CW)]) pset(d, n, st.x, st.y, hx('#dce8fc'));
        for (let y = hor - 4; y < n; y++) for (let x = 0; x < n; x++) { const i = y * n + x; if (fg[i]) d[i] = fg[i]; else if (y > hor) d[i] = sky[i]; }
        for (let i = 0; i < hor * n; i++) if (fg[i]) d[i] = fg[i];

        // Lantern glow flash when tapped on mill
        if (lanternFlash > 0) for (const [wx, wy] of winPos) { rect(g, wx, wy, 2, 3, hx('#ffe28a')); pmix(d, n, wx - 1, wy + 1, hx('#ffb854'), 0.45); pmix(d, n, wx + 2, wy + 1, hx('#ffb854'), 0.45); }
        // Chimney smoke from far cottage
        if (hasCottage) {
          for (let k = 0; k < 3; k++) {
            const age = ((t * 0.9 + k * 0.33) % 1);
            pmix(d, n, cotX + 5 + age * 4 * windDir, cotY - 5 - age * 5, L.cloud[1], 0.65 * (1 - age));
          }
        }

        // Sky extras (birds, kite, comet)
        if (skyK === 'Flock') {
          const bc = L.ink;
          for (const bd of birds) {
            const bx = ((bd.x + t * bd.sp) % (n + 6)) - 3, by = Math.round(bd.y + Math.sin(t * 2.4 + bd.ph));
            const w = Math.sin(t * 7 + bd.ph) > 0 ? -1 : 1;
            pset(d, n, bx, by, bc); pset(d, n, bx - 1, by + w, bc); pset(d, n, bx + 1, by + w, bc);
          }
        } else if (skyK === 'Kite') {
          const kx = Math.round(kiteX + Math.sin(t * 2.1) * 2), ky = Math.round(kiteY + Math.cos(t * 1.7) * 1.5);
          pset(d, n, kx, ky - 1, hx('#e84a3c')); pset(d, n, kx - 1, ky, hx('#f4c842')); pset(d, n, kx, ky, hx('#e84a3c')); pset(d, n, kx + 1, ky, hx('#f4c842')); pset(d, n, kx, ky + 1, hx('#e84a3c'));
          for (let k = 1; k <= 4; k++) pset(d, n, kx - k * 0.8, ky + 1 + k + Math.round(Math.sin(t * 6 + k)), k & 1 ? hx('#f6f0dc') : hx('#e84a3c'));
        } else if (skyK === 'Comet') {
          const cp = (t * 0.35) % 1, cmx = n - cp * n, cmy = 3 + cp * 11;
          for (let k = 0; k < 6; k++) pmix(d, n, cmx + k, cmy - k * 0.35, hx('#dceeff'), 1 - k * 0.16);
        }

        // Sails turning with base wind + gusts + interactive velocity
        spinAng -= (w0 + wg * W.at(t) + extraVel) * dt;
        for (let k = 0; k < 4; k++) { const a = spinAng + k * Math.PI / 2; sail(a, Math.cos(a + Math.PI / 4) * lit); }
        if (back) for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          const i = y * n + x, xs = x + lit, open = j => !SLy.d[j] && !millM[j];
          if (SLy.d[i] && !SLt[i] && ((xs >= 0 && xs < n && open(i + lit)) || (y + 1 < n && open(i + n)))) SLy.d[i] = L.rim;
        }
        K.commit(g, SLy, 0); SLt.fill(0);
        K.ell(g, cx, hubY + 0.5, 2.2 * s, 2.2 * s, L.ink); K.ell(g, cx, hubY + 0.5, 1.4 * s, 1.4 * s, cap[1]); put(g, Math.floor(cx) + (lit > 0 ? 0 : -1), hubY, cap[3]);

        // Grass tufts bending with windDir & gust
        for (const tf of tufts) {
          const lean = (0.35 + gust * 1.1) * (1 + 0.25 * Math.sin(t * 3 + tf.ph)), hh = Math.round(tf.h);
          for (let j = 0; j < hh; j++) {
            const f = j / tf.h, x = Math.round(tf.x + windDir * lean * f * f * tf.h * 0.8);
            put(g, x, tf.y - j, j === hh - 1 && tf.c ? tf.c : j > hh * 0.5 ? grass[4] : grass[3]);
          }
        }

        // Weather overlays: Squall rain, Snowfall, Fireflies, Breeze streaks
        if (skyK === 'Squall') {
          const rc = hx('#9ab0cc');
          for (let k = 0; k < 22; k++) {
            const rx = ((K.hash(k, 1, seed) * n + t * 24 * windDir) % n + n) % n;
            const ry = ((K.hash(k, 2, seed) * n + t * 38) % n);
            pmix(d, n, rx, ry, rc, 0.55); pmix(d, n, rx - windDir, ry - 2, rc, 0.35);
          }
        } else if (skyK === 'Snowfall') {
          for (let k = 0; k < 20; k++) {
            const sx = ((K.hash(k, 3, seed) * n + t * 6 * windDir + Math.sin(t * 2 + k) * 2) % n + n) % n;
            const sy = ((K.hash(k, 4, seed) * n + t * 8) % n);
            pset(d, n, sx, sy, hx('#f4f8ff'));
          }
        } else if (skyK === 'Fireflies') {
          for (const ff of flies) if (Math.sin(t * 4 + ff.ph) > 0.1) pset(d, n, ff.x + Math.sin(t + ff.ph) * 2, ff.y + Math.cos(t * 1.3 + ff.ph), hx('#ffe27a'));
        } else if (skyK === 'Breeze') {
          const bx = ((t * 14) % (n + 16)) - 8, by = 10 + ((t * 3) | 0) % 12;
          for (let k = 0; k < 5; k++) pmix(d, n, bx - k, by + Math.round(Math.sin(k * 0.9)), WHITE, 0.45);
        }

        // Interactive gust ribbons & dandelion seeds
        for (let i = ribbons.length - 1; i >= 0; i--) {
          const rb = ribbons[i]; rb.age += dt;
          if (rb.age >= rb.life) { ribbons.splice(i, 1); continue; }
          const a = 1 - rb.age / rb.life, rx = rb.x + rb.dir * rb.age * 24;
          for (let k = 0; k < 8; k++) pmix(d, n, rx - rb.dir * k, rb.y + Math.round(Math.sin(k * 0.7 + rb.age * 10) * 1.4), WHITE, a * (0.75 - k * 0.08));
        }
        for (let i = seeds.length - 1; i >= 0; i--) {
          const sd = seeds[i]; sd.age += dt;
          if (sd.age >= sd.life) { seeds.splice(i, 1); continue; }
          sd.x += sd.vx * dt; sd.y += (sd.vy + Math.sin(t * 5 + i) * 3) * dt;
          pset(d, n, sd.x, sd.y, seedCol);
          if (sd.age < sd.life * 0.6) pmix(d, n, sd.x - windDir, sd.y, WHITE, 0.45);
        }
        // Sub-legendary Rare Find overlays for Windmill
        if (rf.tier === 1) {
          // Rare · Brass Weathervane perched on the mill cap finial, swinging with windDir
          const vx = Math.floor(cx), vy = Math.max(4, capY - capH - 3);
          const dir = windDir >= 0 ? 1 : -1;
          const b0 = hx('#9e6816'), b1 = hx('#e4b034'), b2 = hx('#fff092');
          pset(d, n, vx, vy + 1, b0); pset(d, n, vx, vy, b1);
          pset(d, n, vx - 2, vy, b1); pset(d, n, vx - 1, vy, b1); pset(d, n, vx + 1, vy, b1); pset(d, n, vx + 2, vy, b1);
          pset(d, n, vx + dir * 2, vy - 1, b2); pset(d, n, vx + dir, vy - 2, b1); pset(d, n, vx, vy - 1, b1); pset(d, n, vx - dir, vy - 2, b2); pset(d, n, vx - dir * 2, vy - 2, b0);
          if (Math.sin(t * 5) > 0.35) pset(d, n, vx + dir, vy - 3, WHITE);
        } else if (rf.tier === 2) {
          // Secret · Hot Air Balloon drifting across the upper sky with flickering burner glow
          const bx0 = ((t * 1.4 + (cx > 25 ? 8 : 34)) % (n + 10)) - 5;
          const by0 = Math.round(7 + Math.sin(t * 1.1) * 1.5);
          const r1 = hx('#e64a42'), r2 = hx('#f8d048'), r3 = hx('#3e8ed6'), r4 = hx('#fff4d8');
          for (let dy = -3; dy <= 2; dy++) {
            const hw = dy === -3 ? 2 : dy === 2 ? 1 : dy === 1 ? 2 : 3;
            for (let dx = -hw; dx <= hw; dx++) {
              const col = Math.abs(dx) === 0 ? r2 : (dx & 1) ? r1 : r3;
              pset(d, n, bx0 + dx, by0 + dy, dy === -3 && dx === -1 ? r4 : col);
            }
          }
          pset(d, n, bx0, by0 + 3, Math.sin(t * 9) > 0 ? hx('#ffaa38') : hx('#ffd868'));
          pset(d, n, bx0 - 1, by0 + 4, hx('#7c522c')); pset(d, n, bx0, by0 + 4, hx('#a8723e')); pset(d, n, bx0 + 1, by0 + 4, hx('#7c522c'));
          pset(d, n, bx0, by0 + 5, hx('#5c3a1e'));
        }
      };
    },
  });

  // ================================================================ SCARECROW
  const FIELD_LIGHT = {
    Golden: {
      sky: ramp(['#3e7cc4', '#5c96d4', '#80b0de', '#a8c8e2', '#d6dccc']), cloud: ramp(['#a2b4d0', '#e6e2d8', '#fff8e6']), sun: ramp(['#fff0c0', '#fffbe8']), glow: hx('#fff0c8'),
      amb: hx('#3a4a7a'), key: hx('#ffe0a0'), sh: 0.14, lt: 0.25, haze: hx('#c4d2d8'), clouds: 3,
    },
    Morning: {
      sky: ramp(['#6488c0', '#82a0d0', '#a4badc', '#c8d0dc', '#eedcc8']), cloud: ramp(['#98a4c4', '#dcdce4', '#fff6ea']), sun: ramp(['#fff2d8', '#ffffff']), glow: hx('#fff4e0'),
      amb: hx('#56648e'), key: hx('#fff0d8'), sh: 0.25, lt: 0.2, haze: hx('#d0d6e0'), clouds: 2,
    },
    Sunset: {
      sky: ramp(['#2e2a68', '#4e3678', '#80447e', '#bc5876', '#ea7a5a', '#f8aa58']), cloud: ramp(['#4e3468', '#b45c7a', '#f8a466']), sun: ramp(['#ffd27a', '#fff2c0']), glow: hx('#ffb45a'),
      amb: hx('#2c2050'), key: hx('#ffa850'), sh: 0.5, lt: 0.4, haze: hx('#9a5a86'), clouds: 3,
    },
    'Harvest Moon': {
      sky: ramp(['#121432', '#1e204c', '#302e68', '#4c3e7e', '#76548c']), cloud: ramp(['#20204a', '#443a6c', '#826490']), sun: ramp(['#f6c478', '#fff0c8']), glow: hx('#e89e5c'),
      amb: hx('#16163a'), key: hx('#f4c47a'), sh: 0.54, lt: 0.32, haze: hx('#524276'), clouds: 2, night: true,
    },
    Overcast: {
      sky: ramp(['#4e5a6c', '#626e7e', '#78848e', '#909aa0', '#a8b0b0']), cloud: ramp(['#3e4858', '#6a7684', '#98a2a8']), sun: null, glow: hx('#c8ccc4'),
      amb: hx('#343c4e'), key: hx('#e8e2d0'), sh: 0.3, lt: 0.12, haze: hx('#8a94a0'), clouds: 5, rain: true,
    },
  };
  const COATS = {
    Blue: ramp(['#1c2440', '#2a3e70', '#3c5c9c', '#6c88b4']),
    Red: ramp(['#421a1e', '#702a2a', '#9e3e36', '#c4604a']),
    Green: ramp(['#1a3022', '#2a4c32', '#406c46', '#64905e']),
    Brown: ramp(['#34221a', '#563a26', '#7c5634', '#a47a4c']),
    Plaid: ramp(['#4a1c1e', '#862e2a', '#be4e38', '#e68c54']),
  };
  const STRAW = ramp(['#7c5822', '#a4782e', '#d4a640', '#f0cc6a', '#fae6a0']), SACK = ramp(['#4e3a2a', '#7e6244', '#ae8c64', '#d2b486']);
  const SOIL = ramp(['#2e2018', '#4a3424', '#6a4e34', '#8a6c4a']), CORN = ramp(['#1e3a1e', '#2e5628', '#4a7a32', '#74a040']), CROW = ramp(['#121020', '#22203a', '#4c547c']);
  const PUMPKIN = ramp(['#5c2210', '#9a3e16', '#d66622', '#f49a3c', '#fcd074']);
  const TURNIP = ramp(['#462848', '#784e76', '#b8a0b2', '#dfd4cc', '#f4eee4']);
  const CROWS = {
    sit: K.spr(['....ss...', '...bbbekk', '..sbbbb..', 'bbbbbbb..', '.bbbbb...', '...l.l...']),
    peck: K.spr(['.........', 'ss.......', '.sbbbb...', '..bbbbbb.', '...l.bbe.', '...l..kk.']),
    up: K.spr(['...ss.....', '....sb....', 'bb..bbb...', '.bbbbbbbek', '...bbb....', '..........']),
    down: K.spr(['..........', '..........', 'bb........', '.bbbbbbbek', '...bbbb...', '....bb....']),
  };
  const OWL_SPR = K.spr(['.ww...ww.', '.wfffffw.', '.wfefew..', '.wffkffw.', '..bbbbb..', '..bwswb..', '...l.l...']);
  const CAT_SPR = K.spr(['..k..k...', '..kkkk...', '..keke...', '...kkk...', '..kkkkk..', '..kkkkk..', '.kk...kk.']);

  // ---------------- Scarecrow Legendaries ----------------
  function makeScarecrowLeg(leg, g) {
    const R = leg.R, { n, d } = g, seed = R.int(1, 999);
    const W = gusts(R);
    let pSeq = 1;

    // ---- 1. Orbital Sentinel (Astral/Space: Zero-G Orbital Horizon) ----
    if (leg.id === 0) {
      const planK = R.pick(['Azure Earth', 'Amber Exoplanet', 'Violet Gas Giant']);
      const cosK = R.pick(['Deep Starfield', 'Eclipse Sun', 'Meteor Drift']);
      const suitK = R.pick(['EVA Patchwork', 'Solar Cape', 'Starlight Frame']);
      T(g, 'Planet', planK); T(g, 'Cosmos', cosK); T(g, 'Suit', suitK);

      const PLAN = {
        'Azure Earth': {
          limb: ramp(['#103478', '#2272c8', '#4ec4fa', '#b6f4ff', '#f2feff']),
          surf: ramp(['#070d20', '#0e1b3c', '#18305e']),
          city: hx('#ffda7a'),
        },
        'Amber Exoplanet': {
          limb: ramp(['#6c2210', '#c45218', '#f69a30', '#ffe082', '#fff8d4']),
          surf: ramp(['#160b14', '#2c1520', '#48242c']),
          city: hx('#82ecff'),
        },
        'Violet Gas Giant': {
          limb: ramp(['#3c1464', '#842ca8', '#d462e8', '#f8b2ff', '#fff0ff']),
          surf: ramp(['#100a22', '#221442', '#3a2268']),
          city: hx('#ffe28a'),
        },
      }[planK];
      const SUIT = {
        'EVA Patchwork': { body: ramp(['#222c46', '#4c5c7e', '#8fa2c2', '#d4e2f4', '#f8fbff']), visor: hx('#ffbe38'), acc: hx('#f05248') },
        'Solar Cape': { body: ramp(['#161a2e', '#2c3456', '#566490', '#d8a234', '#fce284']), visor: hx('#5ceeff'), acc: hx('#ffd866') },
        'Starlight Frame': { body: ramp(['#182038', '#34446a', '#667ea8', '#b0c6e4', '#eef6ff']), visor: hx('#ff6ce0'), acc: hx('#58e8ff') },
      }[suitK];
      const SPACE = ramp(['#040614', '#080c24', '#0e1436']);
      const INK = hx('#040612');

      const cx = R.int(19, 31), plCx = n * 0.5 + R.range(-8, 8), plCy = n + R.int(31, 37), plR = 48;
      const eclipseX = cx > 25 ? 11 : 39, eclipseY = Math.round(plCy - Math.sqrt(plR * plR - (eclipseX - plCx) * (eclipseX - plCx))) - 1;
      const hasStation = R.bool(0.5);
      const stX = cx > 25 ? R.int(7, 13) : R.int(36, 43), stY = R.int(7, 14);

      // Precompute deep space + curved glowing planetary horizon + atmosphere halo
      const bg = new Uint32Array(n * n), gb = { n, d: bg };
      K.bands(gb, 0, n, SPACE);
      // Optional faint diagonal nebula streak in deep starfield
      if (cosK === 'Deep Starfield') {
        const sl = R.sign() * 0.35;
        for (let y = 0; y < 34; y++) for (let x = 0; x < n; x++) {
          const dist = Math.abs((y - 14) - sl * (x - 25));
          if (dist < 7 && ((x + y) & 1)) pmix(bg, n, x, y, PLAN.limb[1], 0.32 * (1 - dist / 7));
        }
      }
      // Planetary ring arc behind Violet Gas Giant
      if (planK === 'Violet Gas Giant') {
        for (let x = 0; x < n; x++) {
          const ry = Math.round(28 - (x - 25) * 0.38 + Math.sin(x * 0.06) * 2);
          pmix(bg, n, x, ry, PLAN.limb[3], 0.55); pmix(bg, n, x, ry + 1, PLAN.limb[2], 0.35);
        }
      }
      // Curved planet surface & blazing atmospheric limb
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        const dist = Math.hypot(x + 0.5 - plCx, y + 0.5 - plCy);
        if (dist <= plR - 1.5) {
          const depth = plR - dist;
          const band = Math.sin(x * 0.16 + y * 0.25 + seed) > 0.35 ? 2 : depth < 5 ? 1 : 0;
          let c = PLAN.surf[band];
          // Tiny orbital city/storm glow dots on night side
          if (depth > 3 && depth < 12 && K.hash(x, y, seed) > 0.965) c = PLAN.city;
          bg[y * n + x] = c;
        } else if (dist <= plR + 0.6) {
          bg[y * n + x] = PLAN.limb[4]; // razor-bright atmosphere limb
        } else if (dist <= plR + 2.4) {
          bg[y * n + x] = PLAN.limb[3];
        } else if (dist <= plR + 5.2) {
          bg[y * n + x] = mix(bg[y * n + x], PLAN.limb[2], 0.72);
        } else if (dist <= plR + 10.5) {
          bg[y * n + x] = mix(bg[y * n + x], PLAN.limb[1], 0.42 * (1 - (dist - plR - 5.2) / 5.3));
        }
      }
      // Eclipse Sun corona peeking over the curved horizon
      if (cosK === 'Eclipse Sun') {
        K.glow(gb, eclipseX, eclipseY, 15, PLAN.limb[3], 4, 0.55);
        K.ell(gb, eclipseX, eclipseY, 3.6, 3.6, PLAN.limb[4]);
        K.ell(gb, eclipseX, eclipseY, 2.3, 2.3, SPACE[0]);
        for (let k = -8; k <= 8; k++) pmix(bg, n, eclipseX + k, eclipseY, WHITE, 0.75 * (1 - Math.abs(k) / 9));
      }

      const stars = [];
      for (let k = 0; k < 34; k++) {
        const sx = R.int(1, n - 2), sy = R.int(1, 34);
        if (Math.hypot(sx - plCx, sy - plCy) > plR + 2) stars.push({ x: sx, y: sy, ph: R.range(0, TAU), hi: k < 9 });
      }
      const floaters = [];
      for (let k = 0; k < 14; k++) floaters.push({ x: R.range(2, n - 2), y: R.range(4, 38), vy: R.range(-2.2, -0.8), vx: R.range(-1.5, 1.5), ph: R.range(0, TAU) });
      const satCrows = [
        { a: 0.4, r: 15, y0: 15, sp: 0.85 },
        { a: 2.5, r: 17, y0: 21, sp: -0.75 },
        { a: 4.7, r: 12, y0: 11, sp: 1.05 },
      ];
      const meteors = [], sparks = [];
      let offX = 0, offY = 0, sway = 0, swayV = 0, boost = 0;

      const Ls = K.layer(n);
      return (t, dt) => {
        for (const tp of g.input.taps()) {
          const tx = tp.x * n, ty = tp.y * n;
          swayV += (tx < cx ? 1 : -1) * 14;
          boost = 1.2;
          meteors.push({ x: tx < 25 ? 2 : n - 3, y: cl(ty - 6, 3, 24), vx: (tx < 25 ? 28 : -28), vy: 9, age: 0, life: 0.9 });
          for (let k = 0; k < 10; k++) {
            const a = K.hash(pSeq++, k, seed) * TAU, sp = 7 + K.hash(pSeq++, k + 5, seed) * 12;
            sparks.push({ x: tx, y: ty, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, age: 0, life: 1.0 });
          }
        }
        let dragPt = null;
        if (g.input.down && g.input.inside) {
          const px = g.input.x * n, py = g.input.y * n;
          dragPt = [px, py];
          offX += (cl((px - cx) * 0.45, -7, 7) - offX) * cl(dt * 4, 0, 1);
          offY += (cl((py - 20) * 0.35, -5, 5) - offY) * cl(dt * 4, 0, 1);
          boost = Math.max(boost, 0.7);
          if (sparks.length < 24) sparks.push({ x: px, y: py, vx: (K.hash(pSeq++, 1, seed) - 0.5) * 10, vy: (K.hash(pSeq++, 2, seed) - 0.5) * 10, age: 0, life: 0.8 });
        } else {
          offX *= Math.exp(-dt * 2.5);
          offY *= Math.exp(-dt * 2.5);
        }
        swayV += (-sway * 14 - swayV * 3.0) * dt;
        sway += swayV * dt;
        boost = Math.max(0, boost - dt * 1.1);

        d.set(bg);
        // Twinkling deep-space stars
        for (const st of stars) {
          const b = Math.sin(t * 2.8 + st.ph);
          if (b > -0.3) pset(d, n, st.x, st.y, b > 0.65 && st.hi ? WHITE : b > 0.15 ? PLAN.limb[3] : PLAN.limb[1]);
        }
        // Ambient Meteor Drift streaks
        if (cosK === 'Meteor Drift') {
          for (let m = 0; m < 2; m++) {
            const p = ((t * 0.42 + m * 0.5) % 1), mx = (m ? n - 2 - p * n : p * n), my = 3 + m * 6 + p * 14;
            for (let k = 0; k < 5; k++) pmix(d, n, mx - (m ? -k : k), my - k * 0.35, k === 0 ? WHITE : PLAN.limb[3], 1 - k * 0.19);
          }
        }
        // Floating starlit zero-G particles drifting above horizon
        for (const fl of floaters) {
          const fx = ((fl.x + fl.vx * t + Math.sin(t + fl.ph) * 1.5) % n + n) % n;
          const fy = ((fl.y + fl.vy * t) % 38 + 38) % 38;
          pset(d, n, fx, fy, Math.sin(t * 4 + fl.ph) > 0.3 ? PLAN.limb[4] : PLAN.limb[2]);
        }

        // Weightless Orbital Sentinel Scarecrow
        const fx = Math.round(cx + offX + Math.sin(t * 1.1) * 1.4);
        const fy = Math.round(14 + offY + Math.sin(t * 1.7) * 1.8);
        const tilt = cl(sway * 0.35 + Math.sin(t * 1.3) * 0.6, -3.5, 3.5);
        const sx = dy => Math.round(tilt * (16 - dy) * 0.12);

        // Glowing zero-G tether cable curving down to the curved horizon
        for (let j = 0; j < 18; j++) {
          const f = j / 17;
          const tx0 = fx + Math.sin(f * Math.PI + t * 1.6) * 3.5 + (cx - fx) * f * 0.6;
          const ty0 = fy + 18 + j * 1.1;
          if (ty0 < n) pset(d, n, tx0, ty0, (j % 3 === 0) ? PLAN.limb[4] : PLAN.limb[2]);
        }
        // Zero-G scarecrow body on crisp outlined layer
        const shY = fy + 7, hemY = fy + 20;
        // Outstretched articulated orbital arms + floating solar/straw filaments
        for (const side of [-1, 1]) {
          for (let k = 4; k <= 15; k++) {
            const ay = shY + Math.round(Math.sin(t * 2.4 + k * 0.25 * side) * 1.2 - k * 0.1);
            put(Ls, fx + side * k + sx(7), ay - 1, SUIT.body[3]);
            put(Ls, fx + side * k + sx(7), ay, SUIT.body[2]);
            put(Ls, fx + side * k + sx(7), ay + 1, PLAN.limb[3]); // horizon under-rim light!
            if (k === 15) {
              // Weightless glowing tether-straw strands streaming off cuffs
              for (let r = -1; r <= 1; r++) {
                put(Ls, fx + side * (k + 1) + sx(7), ay + r, PLAN.limb[4]);
                put(Ls, fx + side * (k + 2) + sx(7), ay + r + Math.round(Math.sin(t * 5 + r)), SUIT.visor);
              }
            }
          }
        }
        // Torso suit / solar poncho with planetary under-rim lighting & tattered floating zero-G hem
        for (let y = shY; y <= hemY + 2; y++) {
          const f = cl((y - shY) / (hemY - shY), 0, 1);
          const hw = suitK === 'Solar Cape' ? (4.4 + f * 4.2) : (4.8 + f * 1.4 - Math.sin(f * Math.PI) * 0.7);
          const ox = sx(y - fy);
          for (let x = Math.round(fx - hw); x <= Math.round(fx + hw); x++) {
            // Floating ragged zero-G coat tails at hem
            if (y > hemY && (((x - fx + 10) % 3) === 0 || (y === hemY + 2 && ((x - fx + 10) & 1)))) continue;
            const nx = (x - fx) / Math.max(1, hw);
            let c = y >= hemY ? PLAN.limb[4] : y >= hemY - 2 ? PLAN.limb[3] : Math.abs(nx) > 0.74 ? SUIT.body[4] : nx > 0.1 ? SUIT.body[2] : SUIT.body[1];
            if (suitK === 'EVA Patchwork' && y >= shY + 3 && y <= shY + 6 && Math.abs(x - fx) <= 2) {
              c = (y === shY + 4 && x === fx) ? SUIT.acc : (y === shY + 3 || y === shY + 6 ? SUIT.body[1] : SUIT.body[3]);
            } else if (suitK === 'Solar Cape') {
              c = y >= hemY ? PLAN.limb[4] : Math.abs(nx) > 0.6 ? SUIT.body[4] : (nx > 0 ? SUIT.body[3] : SUIT.body[2]);
            } else if (suitK === 'Starlight Frame') {
              // Dark titanium exo-ribs with compact glowing starlight core diamond
              const md = Math.abs(x - fx) + Math.abs(y - (shY + 5));
              c = md <= 1 ? WHITE : md === 2 ? PLAN.limb[4] : (y >= hemY ? PLAN.limb[4] : (y === shY + 3 || y === shY + 7 ? SUIT.body[3] : SUIT.body[0]));
            }
            put(Ls, x + ox, y, c);
          }
        }
        // Subtle distant orbital station silhouette in background space
        if (hasStation) {
          for (let dx = -3; dx <= 3; dx++) pset(d, n, stX + dx, stY, PLAN.limb[2]);
          pset(d, n, stX - 2, stY - 1, PLAN.limb[3]); pset(d, n, stX + 2, stY - 1, PLAN.limb[3]);
          pset(d, n, stX - 2, stY + 1, PLAN.limb[1]); pset(d, n, stX + 2, stY + 1, PLAN.limb[1]);
          if (((t * 3) | 0) & 1) pset(d, n, stX, stY - 1, SUIT.acc);
        }
        // Helmeted head with luminous visor & wide orbital brim-hat
        const hox = sx(2);
        K.ell(Ls, fx + hox, fy + 3, 4.4, 3.8, (x, y, nx, ny) => ny > 0.55 ? PLAN.limb[4] : nx > 0.2 ? SUIT.body[4] : SUIT.body[2]);
        // Glowing visor faceplate
        rect(Ls, fx + hox - 2, fy + 2, 5, 2, SUIT.visor);
        put(Ls, fx + hox - 1, fy + 2, WHITE);
        // Wide-brimmed metallic space-hat
        for (let y = fy - 5; y < fy; y++) {
          const hw = Math.max(1, Math.round(3.8 - (fy - y) * 0.5));
          for (let x = fx - hw; x <= fx + hw; x++) put(Ls, x + hox, y, y === fy - 1 ? SUIT.acc : (x > fx ? SUIT.body[3] : SUIT.body[1]));
        }
        for (let x = fx - 8; x <= fx + 8; x++) {
          put(Ls, x + hox, fy, Math.abs(x - fx) > 5 ? PLAN.limb[4] : SUIT.body[4]);
          put(Ls, x + hox, fy + 1, PLAN.limb[3]);
        }
        K.commit(g, Ls, INK);

        // Orbiting zero-G starlight/drone crows
        for (let k = 0; k < satCrows.length; k++) {
          const sc = satCrows[k], ang = sc.a + t * sc.sp + boost * 0.6;
          const bx = (dragPt ? dragPt[0] * 0.35 + fx * 0.65 : fx) + Math.cos(ang) * sc.r;
          const by = sc.y0 + Math.sin(ang * 1.3) * 3.5;
          const sp = ((t * 6 + k) | 0) & 1 ? CROWS.up : CROWS.down;
          K.blit(g, sp, Math.round(bx - 4), Math.round(by - 3), ch => ch === 101 ? SUIT.visor : ch === 115 ? PLAN.limb[4] : ch ? SUIT.body[1] : 0, Math.sin(ang) > 0);
        }
        // Tap meteors & stardust sparks
        for (let i = meteors.length - 1; i >= 0; i--) {
          const mt = meteors[i]; mt.age += dt;
          if (mt.age >= mt.life) { meteors.splice(i, 1); continue; }
          mt.x += mt.vx * dt; mt.y += mt.vy * dt;
          for (let k = 0; k < 6; k++) pmix(d, n, mt.x - mt.vx * k * 0.025, mt.y - mt.vy * k * 0.025, k === 0 ? WHITE : PLAN.limb[4], 1 - k * 0.16);
        }
        for (let i = sparks.length - 1; i >= 0; i--) {
          const sp = sparks[i]; sp.age += dt;
          if (sp.age >= sp.life) { sparks.splice(i, 1); continue; }
          sp.x += sp.vx * dt; sp.y += sp.vy * dt;
          pset(d, n, sp.x, sp.y, sp.age < sp.life * 0.4 ? WHITE : PLAN.limb[3]);
        }
      };
    }

    // ---- 2. Gantry Mecha (Futuristic: Mecha Hangar Gantry) ----
    if (leg.id === 1) {
      const bayK = R.pick(['Amber Alert', 'Plasma Reactor', 'Cryo Lock']);
      const chasK = R.pick(['Heavy Armor', 'Recon Drone', 'Hazard Yellow']);
      const telK = R.pick(['HUD Lock', 'Diagnostic Grid', 'Vent Steam']);
      T(g, 'Bay', bayK); T(g, 'Chassis', chasK); T(g, 'Telemetry', telK);

      const BAY = {
        'Amber Alert': { wall: ramp(['#090d1a', '#131b2e', '#222f4a', '#3a4c70']), vent: ramp(['#0e3e66', '#1e88cc', '#4ce2ff', '#d8fcff']), warn: ramp(['#74260c', '#d86614', '#ffb830', '#fff2b0']) },
        'Plasma Reactor': { wall: ramp(['#0b0c1c', '#181a34', '#2a2e52', '#464d78']), vent: ramp(['#6e1e0e', '#ce4e18', '#ff9830', '#fff0b8']), warn: ramp(['#0e425e', '#2498cc', '#70f0ff', '#e8feff']) },
        'Cryo Lock': { wall: ramp(['#08121c', '#122434', '#223d52', '#3c607a']), vent: ramp(['#0c4640', '#1c9684', '#4cf2cc', '#dcfff4']), warn: ramp(['#7c360c', '#e4821c', '#ffd04c', '#fff6c4']) },
      }[bayK];
      const CHAS = {
        'Heavy Armor': ramp(['#161c2c', '#2e3a52', '#566886', '#92a8c8', '#dce8f8']),
        'Recon Drone': ramp(['#1a1426', '#38223e', '#6e3250', '#c24658', '#f8928e']),
        'Hazard Yellow': ramp(['#3a240e', '#764c14', '#be841c', '#f2be38', '#fce68a']),
      }[chasK];
      const INK = hx('#060912');

      const cx = R.int(22, 28), deckY = 41, topGantry = 5;

      // Precompute industrial sci-fi hangar bay walls, steel gantry clamps, hazard deck & plasma floor vents
      const bg = new Uint32Array(n * n), gb = { n, d: bg };
      K.bands(gb, 0, deckY, [BAY.wall[0], BAY.wall[1], BAY.wall[2], BAY.wall[1]]);
      // Vertical steel structural bay ribs & recessed catwalk
      for (const rx of [3, 11, n - 12, n - 4]) {
        for (let y = 0; y < deckY; y++) {
          pset(bg, n, rx, y, BAY.wall[2]); pset(bg, n, rx + 1, y, BAY.wall[0]);
          if (y % 6 === 0) pset(bg, n, rx, y, BAY.wall[3]);
        }
      }
      // Catwalk horizontal girder
      for (let x = 0; x < n; x++) {
        bg[17 * n + x] = BAY.wall[0]; bg[18 * n + x] = BAY.wall[2];
        if (x % 4 === 0) bg[16 * n + x] = BAY.wall[3];
      }
      // Overhead steel gantry beam + clamping arms
      for (let y = 0; y <= topGantry; y++) for (let x = 0; x < n; x++) {
        bg[y * n + x] = y === topGantry ? BAY.wall[3] : ((x + y) % 5 === 0 ? BAY.wall[2] : BAY.wall[0]);
      }
      // Gantry lock clamps descending toward mecha shoulders
      for (const side of [-1, 1]) {
        const gx = cx + side * 12;
        for (let y = topGantry; y <= 19; y++) { pset(bg, n, gx, y, BAY.wall[3]); pset(bg, n, gx + side, y, BAY.wall[1]); }
        rect(gb, gx - 1, 18, 3, 2, BAY.warn[2]);
      }
      // Industrial deck floor with hazard chevron trim & plasma vent grilles
      for (let y = deckY; y < n; y++) for (let x = 0; x < n; x++) {
        if (y === deckY) bg[y * n + x] = (((x >> 2) & 1) ? BAY.warn[2] : BAY.wall[0]);
        else if (y === deckY + 1) bg[y * n + x] = BAY.wall[3];
        else bg[y * n + x] = (x % 9 === 0) ? BAY.wall[0] : BAY.wall[1];
      }
      // Twin recessed glowing plasma floor vents
      for (const vx of [cx - 13, cx + 8]) {
        rect(gb, vx, deckY + 3, 6, 4, BAY.wall[0]);
        for (let dx = 1; dx < 5; dx++) { pset(bg, n, vx + dx, deckY + 4, BAY.vent[2]); pset(bg, n, vx + dx, deckY + 5, BAY.vent[3]); }
      }
      // Subtle upward plasma floor glow
      K.glow(gb, cx - 10, deckY + 3, 10, BAY.vent[1], 3, 0.3);
      K.glow(gb, cx + 11, deckY + 3, 10, BAY.vent[1], 3, 0.3);

      const drones = [
        { bx: cx - 13, by: 20, ph: 0.3 },
        { bx: cx + 13, by: 20, ph: 2.4 },
        { bx: cx - 9, by: 11, ph: 4.5 },
      ];
      const sparks = [];
      let surge = 0, armFlex = 0, sway = 0, swayV = 0;
      const Lm = K.layer(n);

      return (t, dt) => {
        for (const tp of g.input.taps()) {
          const tx = tp.x * n, ty = tp.y * n;
          surge = 1.4; armFlex = 3.2;
          swayV += (tx < cx ? 1 : -1) * 12;
          for (let k = 0; k < 12; k++) {
            const a = K.hash(pSeq++, k, seed) * TAU, sp = 9 + K.hash(pSeq++, k + 5, seed) * 15;
            sparks.push({ x: tx, y: ty, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 5, c: (k & 1) ? BAY.warn[3] : BAY.vent[3], age: 0, life: 0.8 });
          }
        }
        let scanPt = null;
        if (g.input.down && g.input.inside) {
          scanPt = [g.input.x * n, g.input.y * n];
          swayV += (cl((scanPt[0] - cx) * 0.22, -3.5, 3.5) - sway) * dt * 18;
          surge = Math.max(surge, 0.8);
          if (sparks.length < 24) sparks.push({ x: scanPt[0], y: scanPt[1], vx: (K.hash(pSeq++, 1, seed) - 0.5) * 10, vy: -8, c: BAY.vent[3], age: 0, life: 0.6 });
        }
        swayV += (-sway * 18 - swayV * 4.5) * dt;
        sway += swayV * dt;
        surge = Math.max(0, surge - dt * 1.1);
        armFlex = Math.max(0, armFlex - dt * 3.0);

        d.set(bg);
        // Alternating flashing amber warning beacons on overhead gantry
        const bL = Math.sin(t * 7) > 0 || surge > 0.4, bR = Math.sin(t * 7 + Math.PI) > 0 || surge > 0.4;
        const bxL = 7, bxR = n - 8;
        if (bL) { K.glow(g, bxL, topGantry + 1, 8, BAY.warn[2], 3, 0.45); rect(g, bxL - 1, topGantry, 3, 2, BAY.warn[3]); }
        else rect(g, bxL - 1, topGantry, 3, 2, BAY.warn[0]);
        if (bR) { K.glow(g, bxR, topGantry + 1, 8, BAY.warn[2], 3, 0.45); rect(g, bxR - 1, topGantry, 3, 2, BAY.warn[3]); }
        else rect(g, bxR - 1, topGantry, 3, 2, BAY.warn[0]);

        // Rising plasma vent plumes from floor grilles
        for (const vx of [cx - 11, cx + 10]) {
          for (let k = 0; k < (telK === 'Vent Steam' ? 6 : 3); k++) {
            const age = (t * 1.4 + k * 0.21 + (vx & 3) * 0.1) % 1;
            const py = deckY + 2 - age * (telK === 'Vent Steam' ? 14 : 7) - surge * 3;
            const px = vx + Math.sin(t * 5 + k) * 1.8;
            pmix(d, n, px, py, age < 0.4 ? BAY.vent[3] : BAY.vent[2], 0.75 * (1 - age));
          }
        }

        // Docked Mecha-Scarecrow Chassis
        const ox = Math.round(sway);
        const headY = 12, shY = 20, hemY = 35;
        // Central hydraulic pylon mounting mecha to deck
        for (let y = hemY; y <= deckY; y++) {
          put(Lm, cx - 2 + ox, y, CHAS[1]); put(Lm, cx - 1 + ox, y, CHAS[3]);
          put(Lm, cx + ox, y, CHAS[2]); put(Lm, cx + 1 + ox, y, CHAS[0]);
        }
        // Outstretched gantry hydraulic arms with servo joints
        for (const side of [-1, 1]) {
          for (let k = 5; k <= 17; k++) {
            const ay = shY + 1 - Math.round(armFlex * (k / 17));
            const joint = (k === 10 || k === 16);
            put(Lm, cx + ox + side * k, ay - 1, joint ? BAY.warn[2] : CHAS[3]);
            put(Lm, cx + ox + side * k, ay, CHAS[2]);
            put(Lm, cx + ox + side * k, ay + 1, joint ? BAY.warn[1] : CHAS[1]);
            if (k < 14 && (k % 3 === 0)) put(Lm, cx + ox + side * k, ay + 2, BAY.vent[2]);
          }
          // Claw/antenna cuff emitters
          put(Lm, cx + ox + side * 18, shY - Math.round(armFlex), BAY.vent[3]);
          put(Lm, cx + ox + side * 18, shY + 2 - Math.round(armFlex), BAY.vent[3]);
        }
        // Armored mecha-scarecrow torso with glowing reactor core & shoulder pauldrons
        for (let y = shY; y <= hemY; y++) {
          const hw = 5.5 + (y < shY + 5 ? 1.2 : (y - shY) * 0.08);
          for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
            const nx = (x - cx) / hw;
            let c = nx > 0.45 ? CHAS[4] : nx > -0.25 ? CHAS[3] : nx > -0.7 ? CHAS[2] : CHAS[1];
            if ((y === shY + 5 || y === shY + 11) && Math.abs(nx) < 0.85) c = CHAS[0];
            if (y === hemY && ((x & 1) === 0)) c = BAY.warn[2];
            put(Lm, x + ox, y, c);
          }
        }
        // Blazing chest plasma reactor core
        const corePulse = Math.sin(t * 6) > 0 || surge > 0.3;
        rect(Lm, cx + ox - 2, shY + 2, 5, 4, BAY.wall[0]);
        rect(Lm, cx + ox - 1, shY + 3, 3, 2, corePulse ? BAY.vent[3] : BAY.vent[2]);
        put(Lm, cx + ox, shY + 3, WHITE);
        // Armored sensor head + glowing visor optics + sloped mecha-hat cowl
        K.ell(Lm, cx + ox, headY + 4, 4.4, 3.6, (x, y, nx) => nx > 0.25 ? CHAS[4] : nx > -0.35 ? CHAS[3] : CHAS[1]);
        rect(Lm, cx + ox - 3, headY + 3, 7, 2, BAY.wall[0]);
        put(Lm, cx + ox - 2, headY + 3, BAY.warn[3]); put(Lm, cx + ox + 2, headY + 3, BAY.warn[3]);
        put(Lm, cx + ox, headY + 4, BAY.vent[3]);
        // Wide armored sensor-hat cowl
        for (let y = headY - 4; y <= headY; y++) {
          const hw = Math.max(2, Math.round(4.5 - (headY - y) * 0.6));
          for (let x = cx - hw; x <= cx + hw; x++) put(Lm, x + ox, y, y === headY ? BAY.warn[2] : (x > cx ? CHAS[4] : CHAS[2]));
        }
        for (let x = cx - 9; x <= cx + 9; x++) {
          put(Lm, x + ox, headY + 1, Math.abs(x - cx) > 6 ? BAY.warn[2] : CHAS[4]);
          put(Lm, x + ox, headY + 2, CHAS[1]);
        }
        K.commit(g, Lm, INK);

        // Hovering inspection micro-drones (replacing crows)
        for (let k = 0; k < drones.length; k++) {
          const dr = drones[k];
          const dx = dr.bx + Math.sin(t * 1.9 + dr.ph) * (3 + surge * 3);
          const dy = dr.by + Math.cos(t * 2.5 + dr.ph) * 1.6 - surge * 2;
          pset(d, n, dx, dy, CHAS[4]); pset(d, n, dx - 1, dy, CHAS[2]); pset(d, n, dx + 1, dy, CHAS[2]);
          pset(d, n, dx, dy - 1, BAY.vent[3]);
          if (telK === 'Diagnostic Grid') pmix(d, n, (dx + cx) * 0.5, (dy + 24) * 0.5, BAY.vent[2], 0.55);
        }

        // Live HUD Telemetry overlay
        if (telK === 'HUD Lock') {
          const sy = (Math.floor(t * 14) % (deckY - topGantry - 2)) + topGantry + 1;
          for (let x = 3; x < n - 3; x += 2) pmix(d, n, x, sy, BAY.vent[3], 0.45);
          // Corner telemetry power bars
          for (let b = 0; b < 4; b++) {
            const on = b < 2 + Math.round(1.5 + Math.sin(t * 4 + b) + surge);
            rect(g, 2, deckY - 3 - b * 2, 3, 1, on ? BAY.vent[3] : BAY.wall[2]);
          }
          // Lock brackets framing upper chassis cleanly outside hat brim
          pset(d, n, cx + ox - 11, headY - 4, BAY.warn[3]); pset(d, n, cx + ox - 10, headY - 4, BAY.warn[3]); pset(d, n, cx + ox - 11, headY - 3, BAY.warn[3]);
          pset(d, n, cx + ox + 11, headY - 4, BAY.warn[3]); pset(d, n, cx + ox + 10, headY - 4, BAY.warn[3]); pset(d, n, cx + ox + 11, headY - 3, BAY.warn[3]);
          pset(d, n, cx + ox - 11, shY + 12, BAY.warn[3]); pset(d, n, cx + ox - 10, shY + 12, BAY.warn[3]); pset(d, n, cx + ox - 11, shY + 11, BAY.warn[3]);
          pset(d, n, cx + ox + 11, shY + 12, BAY.warn[3]); pset(d, n, cx + ox + 10, shY + 12, BAY.warn[3]); pset(d, n, cx + ox + 11, shY + 11, BAY.warn[3]);
        } else if (telK === 'Diagnostic Grid') {
          for (let k = -10; k <= 10; k += 2) { pmix(d, n, cx + ox + k, shY + 4, BAY.vent[2], 0.4); pmix(d, n, cx + ox, shY + 4 + k, BAY.vent[2], 0.4); }
        }
        // Live drag targeting laser
        if (scanPt) {
          line(g, cx + ox, headY + 3, scanPt[0], scanPt[1], BAY.vent[3]);
          K.ell(g, scanPt[0], scanPt[1], 2.0, 2.0, BAY.warn[3]);
        }
        // Welding/plasma sparks
        for (let i = sparks.length - 1; i >= 0; i--) {
          const sp = sparks[i]; sp.age += dt;
          if (sp.age >= sp.life) { sparks.splice(i, 1); continue; }
          sp.x += sp.vx * dt; sp.y += sp.vy * dt; sp.vy += 18 * dt;
          pset(d, n, sp.x, sp.y, sp.c);
        }
      };
    }

    // ---- 3. Lantern Spirit ----
    const flameK = R.pick(['Jack-o-Gold', 'Foxfire Cyan', 'Amethyst Wisp']);
    const skyK = R.pick(['Blood Eclipse', 'Aurora Veil', 'Starlit Mist']);
    const famK = R.pick(['Ghost Crows', 'Spirit Moths', 'Will-o-Wisps']);
    T(g, 'Flame', flameK); T(g, 'Sky', skyK); T(g, 'Familiars', famK);

    const FLM = {
      'Jack-o-Gold': ramp(['#6c2410', '#be4c18', '#f28e28', '#ffd464', '#fff6c8']),
      'Foxfire Cyan': ramp(['#10364c', '#1c6c84', '#38b2c4', '#7cecf4', '#e0fcfc']),
      'Amethyst Wisp': ramp(['#321454', '#642894', '#a44ed6', '#de94fa', '#f8dcff']),
    }[flameK];
    const BG = ramp(['#080a1a', '#10142c', '#1a2042', '#262e58']);
    const CLOAK = ramp(['#0c0e20', '#181c36', '#283052', '#424e76']);
    const INK = hx('#060814');

    const cx = R.int(22, 28), headY = 14, shY = 22;
    const bg = new Uint32Array(n * n), gb = { n, d: bg };
    K.bands(gb, 0, n, BG);
    if (skyK === 'Blood Eclipse') {
      const ex = cx > 25 ? 12 : 38, ey = 11;
      K.glow(gb, ex, ey, 14, hx('#d8483c'), 4, 0.45);
      K.ell(gb, ex, ey, 5.2, 5.2, hx('#f47c54')); K.ell(gb, ex, ey, 4.1, 4.1, BG[0]);
    } else if (skyK === 'Aurora Veil') {
      for (let x = 0; x < n; x++) {
        const ay = 10 + Math.round(4 * Math.sin(x * 0.14 + seed));
        for (let dy = -4; dy <= 5; dy++) pmix(bg, n, x, ay + dy, dy < 1 ? FLM[2] : FLM[1], 0.45 * (1 - Math.abs(dy) / 6));
      }
    } else {
      for (let k = 0; k < 28; k++) pset(bg, n, R.int(1, n - 2), R.int(1, 28), k < 7 ? FLM[3] : CLOAK[3]);
    }
    // Crooked bare silhouette branches framing edges
    for (const side of [-1, 1]) {
      const bx = side < 0 ? 1 : n - 2;
      line(gb, bx, n - 1, bx + side * -5, 22, INK);
      line(gb, bx + side * -3, 30, bx + side * -11, 20, INK);
      line(gb, bx + side * -5, 22, bx + side * -10, 12, INK);
    }

    const fams = [];
    for (let k = 0; k < 5; k++) fams.push({ a: k * TAU / 5, r: 12 + (k & 1) * 5, y0: 14 + (k % 3) * 5, sp: (k & 1 ? 0.9 : -1.1) });
    const wisps = [];
    let flare = 0, leanT = 0;

    return (t, dt) => {
      for (const tp of g.input.taps()) {
        const tx = tp.x * n, ty = tp.y * n;
        flare = 1.4;
        for (let k = 0; k < 12; k++) {
          const a = K.hash(pSeq++, k, seed) * TAU, sp = 8 + K.hash(pSeq++, k + 7, seed) * 14;
          wisps.push({ x: tx, y: ty, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 5, age: 0, life: 1.3 });
        }
      }
      let targetX = cx, targetY = 22, dragging = false;
      if (g.input.down && g.input.inside) {
        dragging = true; targetX = g.input.x * n; targetY = g.input.y * n;
        leanT += (cl((targetX - cx) * 0.22, -4, 4) - leanT) * cl(dt * 5, 0, 1);
        flare = Math.max(flare, 0.7);
        if (wisps.length < 30) wisps.push({ x: targetX, y: targetY, vx: (K.hash(pSeq++, 1, seed) - 0.5) * 10, vy: -8 - K.hash(pSeq++, 2, seed) * 6, age: 0, life: 1.0 });
      } else {
        leanT *= Math.exp(-dt * 3);
      }
      flare = Math.max(0, flare - dt * 1.1);

      d.set(bg);
      // Swirling luminous ground mist + glowing rune ring
      for (let y = 39; y < n; y++) {
        const f = (y - 38) / 12;
        for (let x = 0; x < n; x++) {
          const w = Math.sin(x * 0.2 + t * 1.4 + y * 0.3);
          if (w > 0.1) pmix(d, n, x, y, FLM[1], 0.32 * f);
        }
      }
      for (let a = 0; a < 28; a++) {
        const th = a * TAU / 28 + t * 0.6;
        pmix(d, n, cx + Math.cos(th) * 9, 43 + Math.sin(th) * 2.5, flare > 0.3 ? FLM[4] : FLM[2], 0.75);
      }

      // Hovering lantern scarecrow spirit
      const hover = Math.round(Math.sin(t * 2.2) * 1.5);
      const ox = Math.round(leanT);
      // Spirit aura behind head
      K.glow(g, cx + ox, headY + 3 + hover, 10 + flare * 3, FLM[2], 3, 0.35 + flare * 0.15);

      const Ls = K.layer(n);
      // Billowing tattered cloak dissolving at bottom
      for (let y = shY + hover; y <= 38 + hover; y++) {
        const f = (y - (shY + hover)) / 16, hw = 5.5 + f * 3.5;
        const swayX = Math.round(ox * (1 - f * 0.4) + Math.sin(t * 4 + y * 0.4) * f * 2);
        for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
          if (y > 33 + hover && K.hash(x, y + ((t * 4) | 0), seed) < (y - 33 - hover) * 0.22) continue;
          const rim = Math.abs(x - cx) > hw - 1.3;
          put(Ls, x + swayX, y, rim ? FLM[2] : (y < shY + 4 + hover ? CLOAK[2] : CLOAK[1]));
        }
      }
      // Floating tattered sleeves
      for (const side of [-1, 1]) {
        for (let k = 5; k <= 17; k++) {
          const ay = shY + 1 + hover + Math.round(Math.sin(t * 3.5 + k * 0.35 * side) * 1.4);
          for (let j = -1; j <= 3; j++) put(Ls, cx + ox + side * k, ay + j, j === -1 ? FLM[2] : CLOAK[1]);
        }
      }
      // Glowing lantern head
      K.ell(Ls, cx + ox, headY + 3 + hover, 4.8, 4.2, (x, y, nx, ny) => {
        const r = Math.hypot(nx, ny);
        return r < 0.55 ? (flare > 0.3 ? FLM[4] : FLM[3]) : r < 0.85 ? FLM[2] : FLM[1];
      });
      // Carved dark-rimmed blazing eyes & grin
      put(Ls, cx + ox - 2, headY + 2 + hover, FLM[4]); put(Ls, cx + ox + 2, headY + 2 + hover, FLM[4]);
      put(Ls, cx + ox - 2, headY + 3 + hover, INK); put(Ls, cx + ox + 2, headY + 3 + hover, INK);
      for (let x = -2; x <= 2; x++) put(Ls, cx + ox + x, headY + 5 + hover, (x & 1) ? FLM[4] : INK);
      // Crooked wide spirit hat
      for (let y = headY - 6 + hover; y < headY + hover; y++) for (let x = cx - 4; x <= cx + 4; x++) {
        const tilt = Math.round((headY + hover - y) * 0.4);
        if (Math.abs(x - cx) <= 4 - Math.floor((headY + hover - y) * 0.55)) put(Ls, x + ox + tilt, y, y === headY - 1 + hover ? FLM[3] : CLOAK[2]);
      }
      for (let x = cx - 9; x <= cx + 9; x++) put(Ls, x + ox, headY + hover, Math.abs(x - cx) > 6 ? FLM[2] : CLOAK[1]);
      K.commit(g, Ls, INK);

      // Ambient rising cloak embers
      for (let k = 0; k < 7; k++) {
        const age = (t * 0.8 + k * 0.14) % 1;
        pset(d, n, cx + ox + (K.hash(k, 1, seed) - 0.5) * 14, 38 - age * 14, age < 0.4 ? FLM[4] : FLM[2]);
      }
      // Orbiting familiars (Ghost Crows / Spirit Moths / Will-o-Wisps)
      for (let k = 0; k < fams.length; k++) {
        const fm = fams[k], ang = fm.a + t * fm.sp;
        const fx = (dragging ? targetX * 0.45 + cx * 0.55 : cx) + Math.cos(ang) * fm.r;
        const fy = (dragging ? targetY * 0.45 + fm.y0 * 0.55 : fm.y0) + Math.sin(ang * 1.4) * 4;
        if (famK === 'Ghost Crows') {
          const sp = ((t * 6 + k) | 0) & 1 ? CROWS.up : CROWS.down;
          K.blit(g, sp, Math.round(fx - 4), Math.round(fy - 3), ch => ch === 101 ? FLM[4] : ch === 115 ? FLM[3] : ch ? FLM[2] : 0, Math.sin(ang) > 0);
        } else if (famK === 'Spirit Moths') {
          const flap = ((t * 10 + k) | 0) & 1 ? 1 : 0;
          pset(d, n, fx, fy, FLM[4]);
          pset(d, n, fx - 1, fy - flap, FLM[3]); pset(d, n, fx + 1, fy - flap, FLM[3]);
          pset(d, n, fx - 2, fy + 1 - flap, FLM[2]); pset(d, n, fx + 2, fy + 1 - flap, FLM[2]);
        } else {
          pmix(d, n, fx, fy, FLM[2], 0.55); pset(d, n, fx, fy, FLM[4]); pset(d, n, fx, fy - 1, FLM[3]);
        }
      }
      // Tap/drag wisps
      for (let i = wisps.length - 1; i >= 0; i--) {
        const ws = wisps[i]; ws.age += dt;
        if (ws.age >= ws.life) { wisps.splice(i, 1); continue; }
        ws.x += ws.vx * dt; ws.y += ws.vy * dt;
        pset(d, n, ws.x, ws.y, ws.age < ws.life * 0.4 ? FLM[4] : FLM[3]);
      }
    };
  }

  add({
    name: 'Scarecrow', countTraits: ["Crop","Company","Rare Find"], seed: 0, sizes: [50], fps: 12,
    interactive: 'Tap to startle the crows, shake loose straw and bounce his hat; hold and drag to sway him in the wind and guide the crows.',
    recipe: 'A scarecrow in a straw hat and patched coat standing in wheat, corn, sunflowers or pumpkins under golden light, sunset, overcast drizzle or harvest moon. Crows — and sometimes a barn owl or field cat — keep him company. Tap to startle the crows and bounce his hat; hold and drag to sway him. In homage to the Scarecrow collection from Drop 03.',
    make(R, U, g) {
      const leg = legOf(g, 'Scarecrow', ['Orbital Sentinel', 'Gantry Mecha', 'Lantern Spirit']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');
      if (leg) return makeScarecrowLeg(leg, g);
      const rf = rareOf(g, 'Scarecrow', 'Golden Sunflower', 'Robin Nest');
      T(g, 'Rare Find', rf.label);

      const { n, d } = g, seed = R.int(1, 999);
      const lightK = g.home ? 'Golden' : wpick(R, [['Golden', 28], ['Morning', 20], ['Sunset', 22], ['Harvest Moon', 18], ['Overcast', 12]]), L = FIELD_LIGHT[lightK];
      const cropK = g.home ? 'Wheat' : wpick(R, [['Wheat', 34], ['Corn', 26], ['Sunflowers', 22], ['Pumpkins', 18]]);
      const coatK = g.home ? 'Blue' : wpick(R, [['Blue', 26], ['Red', 24], ['Green', 20], ['Brown', 16], ['Plaid', 14]]);
      const headK = g.home ? 'Buttons' : wpick(R, [['Buttons', 38], ['Stitched', 26], ['Pumpkin', 22], ['Turnip', 14]]);
      const compK = g.home ? '3 Crows' : wpick(R, [['2 Crows', 24], ['3 Crows', 30], ['4 Crows', 20], ['Barn Owl', 14], ['Field Cat', 12]]);
      const nCrows = compK === '4 Crows' ? 4 : compK === '3 Crows' ? 3 : 2;
      T(g, 'Crop', cropK); T(g, 'Coat', coatK); T(g, 'Light', lightK); T(g, 'Head', headK); T(g, 'Company', compK);

      const coat = under(COATS[coatK], L), straw = under(STRAW, L), sack = under(SACK, L), soil = under(SOIL, L), crow = under(CROW, L), wood = under(MILLS.Brick.trim, L);
      const pump = under(PUMPKIN, L), turn = under(TURNIP, L), cornC = under(CORN, L);
      const others = Object.keys(COATS).filter(k => k !== coatK && k !== 'Plaid');
      const patchC = [under(COATS[R.pick(others)], L), under(COATS[R.pick(others)], L)];
      const ink = mix(L.amb, hx('#100c18'), 0.6), band = under(ramp([R.pick(['#b83a32', '#2e5a9a', '#c88a2a', '#7a3a7a'])]), L)[0];
      const hasScarf = !g.home && R.bool(0.42), scarfC = under(ramp([R.pick(['#c83a34', '#d89a28', '#386ea8', '#8a3e7a'])]), L)[0];
      const pointedHat = !g.home && R.bool(0.24);

      const cx = g.home ? 25 : R.int(17, 33), lit = g.home ? -1 : R.sign(), tl = g.home ? 0 : R.pick([-1, 1]) * R.range(0, 0.11), lean = g.home ? 0 : R.range(-1.6, 1.6);
      const ady = x => Math.round((x + 0.5 - cx) * tl);
      const brimY = g.home ? 11 : R.int(10, 13), headY = brimY + 1, shY = headY + 8, hemY = shY + (g.home ? 15 : R.int(13, 17)), groundY = 44;
      const armL = g.home ? 19 : R.int(16, 21), armR = g.home ? 19 : R.int(16, 21), brimW = g.home ? 9 : R.int(7, 10), droop = R.bool(0.5);
      const hor = Math.min(shY + 7, 30), stripY = 40;
      const sunX = lightK === 'Harvest Moon' ? (cx > 25 ? R.range(8, 16) : R.range(34, 42)) : (lit > 0 ? R.range(38, 46) : R.range(4, 12));
      const sunY = lightK === 'Sunset' ? hor - R.range(3, 6) : lightK === 'Harvest Moon' ? hor - R.range(9, 13) : lightK === 'Morning' ? hor - R.range(7, 11) : R.range(5, 9);

      // Precompute sky, sun/moon, far trees, barn, foreground soil & pumpkins
      const bg = new Uint32Array(n * n), gb = { n, d: bg };
      K.bands(gb, 0, hor, L.sky);
      if (L.sun) {
        const sr = lightK === 'Harvest Moon' ? 5.2 : 3.2;
        K.glow(gb, sunX, sunY, lightK === 'Harvest Moon' ? 20 : 16, L.glow, 4, 0.5);
        K.ell(gb, sunX, sunY, sr, sr, L.sun[0]); K.ell(gb, sunX - 0.5, sunY - 0.5, sr * 0.65, sr * 0.65, L.sun[1]);
      } else K.glow(gb, sunX, sunY, 20, L.glow, 4, 0.35);

      const isSky = new Uint8Array(n * n).fill(1);
      const tree = under(ramp(['#1e3424', '#2c4a30', '#40623a']), L);
      for (let x = 0; x < n; x++) {
        const h = K.hash(x >> 2, 3, seed) < 0.45 ? 2 + Math.round(K.hash(x >> 1, 4, seed) * 2) : 0;
        for (let y = hor - h; y < hor; y++) { isSky[y * n + x] = 0; bg[y * n + x] = mix(tree[K.hash(x, y, seed) < 0.3 ? 2 : 1], L.haze, 0.5); }
      }
      if (g.home || R.bool(0.58)) {
        const bx = Math.round(-lit > 0 ? R.range(36, 42) : R.range(3, 8)), barn = under(ramp(['#6a2420', '#9a3428', '#c04a34']), L), roof = under(ramp(['#3a3440', '#5a5260']), L);
        for (let y = 0; y < 7; y++) for (let x = 0; x < 8; x++) {
          const top = y < 3 ? 3 - y : 0; if (x < top || x > 7 - top) continue;
          const c = y < 3 ? (y === 0 || x === top || x === 7 - top ? roof[1] : roof[0]) : (x === 3 || x === 4) && y > 4 ? (L.night ? hx('#ffd27a') : mix(barn[0], ink, 0.4)) : (x < 4) === (lit < 0) ? barn[2] : barn[1];
          bg[(hor - 7 + y) * n + bx + x] = mix(c, L.haze, 0.35); isSky[(hor - 7 + y) * n + bx + x] = 0;
        }
      }
      for (let y = stripY; y < n; y++) {
        const k = y - stripY, fr = Math.max(2, Math.round(1.5 + k * 0.35));
        for (let x = 0; x < n; x++) bg[y * n + x] = y === stripY ? soil[3] : ((k + Math.round(x * 0.08 * lit)) % fr) === 0 ? soil[3] : K.hash(x, y, seed) < 0.12 ? soil[0] : ((k % fr) === 1 ? soil[1] : soil[2]);
      }
      for (let k = 0; k < 16; k++) { const x = R.int(0, n - 2), y = R.int(stripY + 2, n - 1); put(gb, x, y, straw[2]); if (R.bool()) put(gb, x, y - 1, straw[3]); }
      // Foreground pumpkins if cropK === 'Pumpkins'
      if (cropK === 'Pumpkins') {
        const pSpots = [cx > 25 ? 8 : 41, cx > 25 ? 16 : 34, cx > 25 ? 42 : 7];
        for (let i = 0; i < pSpots.length; i++) {
          const px = pSpots[i], py = stripY + 3 + (i % 2) * 3, pr = 3.2 - i * 0.3;
          K.ell(gb, px, py, pr + 0.6, pr * 0.78 + 0.5, ink);
          K.ell(gb, px, py, pr, pr * 0.72, (x, y, nx) => pump[nx * lit > 0.3 ? 3 : nx * lit > -0.35 ? 2 : 1]);
          put(gb, px, Math.round(py - pr * 0.8), cornC[2]);
        }
      }

      // Precompute row-hazed crop ramps so field() does ZERO per-pixel mix()!
      const rows = stripY - hor;
      const hStraw = Array.from({ length: rows }, (_, ry) => { const f = 0.35 * (1 - ry / rows); return straw.map(c => mix(c, L.haze, f)); });
      const hCorn = Array.from({ length: rows }, (_, ry) => { const f = 0.35 * (1 - ry / rows); return cornC.map(c => mix(c, L.haze, f)); });
      const hPump = Array.from({ length: rows }, (_, ry) => { const f = 0.35 * (1 - ry / rows); return pump.map(c => mix(c, L.haze, f)); });

      const W = gusts(R), clouds = cloudStrip(R, n, 2 * n, 2, hor - 8, L.clouds, lit), CW = 2 * n;
      const fh = new Uint8Array(n * 64); for (let y = 0; y < n; y++) for (let k = 0; k < 64; k++) fh[y * 64 + k] = K.hash(k - 16, y, seed) < 0.12 ? 1 : 0;
      const hemJ = new Uint8Array(n); for (let x = 0; x < n; x++) hemJ[x] = K.hash(x, 5, seed) < 0.3 ? 1 : 0;
      const field = (t, gust, dragX) => {
        for (let y = hor; y < stripY; y++) {
          const ry = y - hor, k = ry / rows, per = 2 + Math.round(k * 3), amp = 0.6 + gust * 1.4;
          const hs = hStraw[ry], hc = hCorn[ry], hp = hPump[ry];
          for (let x = 0; x < n; x++) {
            const dPull = dragX >= 0 && Math.abs(x - dragX) < 10 ? Math.sign(x - dragX) * 1.5 : 0;
            const xs = x + Math.round(amp * Math.sin(t * 2.2 - x * 0.18 + y * 0.35) * (0.4 + k) + dPull);
            let c;
            if (cropK === 'Wheat') {
              const col = ((xs % per) + per) % per, row = ry % (per + 1);
              c = col === 0 ? hs[1] : row === 0 ? hs[4] : row < 2 ? hs[3] : hs[2];
              if (fh[y * 64 + ((Math.floor(xs / per) + 16) & 63)]) c = hs[1];
            } else if (cropK === 'Sunflowers') {
              const col = ((xs % (per + 2)) + per + 2) % (per + 2), row = ry % (per + 2);
              if (row === 0 && col === 1) c = hs[4];
              else if (row === 1 && col === 1) c = soil[0];
              else c = col === 0 ? hc[0] : col === 2 ? hc[3] : hc[2];
            } else if (cropK === 'Pumpkins') {
              const col = ((xs % (per + 3)) + per + 3) % (per + 3), row = ry % (per + 2);
              c = (row === 1 && (col === 2 || col === 3) && fh[y * 64 + ((Math.floor(xs / (per + 3)) + 16) & 63)]) ? hp[3] : (col === 0 ? hc[0] : row === 0 ? hc[3] : hc[1]);
            } else {
              const col = ((xs % (per + 1)) + per + 1) % (per + 1), row = ry % (per + 2);
              c = col === 0 ? hc[0] : row === 0 && col === 1 ? hc[3] : col === per ? hc[1] : hc[2];
              if (ry === 0 && ((xs >> 1) & 1)) c = hs[3];
            }
            d[y * n + x] = c;
          }
        }
      };

      const cornTop = new Int8Array(n); if (cropK === 'Corn') for (let x = 0; x < n; x++) cornTop[x] = Math.round(2 + K.hash(x >> 1, 9, seed) * 3);
      const stalks = []; for (let k = 0; k < 7; k++) { const left = k < 3 || (k === 6 && R.bool()); const x = left ? R.range(0, 9) : R.range(41, 50); stalks.push({ x, y: R.int(n - 3, n), h: R.range(12, 19), ph: R.range(0, TAU) }); }
      const patches = [[lit > 0 ? R.int(-5, -3) : R.int(0, 2), R.int(6, 9), 4, 4, patchC[0]], [R.pick([-1, 1]) * R.int(9, 13), 0, 4, 3, patchC[1]]];
      if (!g.home && R.bool(0.5)) patches.push([lit > 0 ? R.int(0, 2) : R.int(-5, -3), R.int(1, 4), 3, 3, patchC[0]]);
      const stars = []; if (L.night) for (let k = 0; k < 18; k++) stars.push({ x: R.int(1, n - 2), y: R.int(1, hor - 4), ph: R.range(0, TAU) });
      const flies = []; if (L.night) for (let k = 0; k < 8; k++) flies.push({ x: R.range(2, n - 2), y: R.range(hor, n - 2), ph: R.range(0, TAU) });

      const Lf = K.layer(n), offR = new Int8Array(n);
      const figure = (t, sw, gust, hatPop) => {
        for (let y = 0; y < n; y++) offR[y] = Math.round((sw + lean) * (groundY - y) / (groundY - brimY + 6));
        const off = y => offR[cl(y, 0, n - 1)], P0 = (x, y, c) => put(Lf, x + offR[y < 0 ? 0 : y >= n ? n - 1 : y], y, c), PA = (x, y, c) => P0(x, y + ady(x), c);
        for (let y = shY - 1; y < groundY; y++) { P0(cx - 1, y, wood[lit < 0 ? 2 : 1]); P0(cx, y, wood[lit < 0 ? 1 : 2]); }
        for (let x = cx - armL; x <= cx + armR; x++) { PA(x, shY + 1, wood[2]); PA(x, shY + 2, wood[1]); }
        for (let y = shY; y <= hemY + 3; y++) {
          const hw = 5.5 + (y - shY) * 0.14;
          for (let x = Math.round(cx - hw); x < Math.round(cx + hw); x++) {
            const nx = (x + 0.5 - cx) / hw, hem = hemY + hemJ[cl(x, 0, n - 1)] + Math.round(gust * (0.6 + 0.6 * Math.sin(t * 9 + x * 1.3)) * 1.6);
            if (y > hem) continue;
            const l = nx * lit; let c = l > 0.45 ? coat[3] : l > -0.25 ? coat[2] : coat[1];
            if (coatK === 'Plaid') {
              const vBar = ((x - cx + 20) % 4) === 0, hBar = ((y - shY) % 4) === 0;
              if (vBar && hBar) c = coat[0];
              else if (vBar) c = coat[0];
              else if (hBar) c = mix(coat[3], straw[2], 0.35);
            }
            if (Math.abs(nx) > 0.86 || y === hem) c = coat[l > 0.45 ? 2 : 0];
            if (y - shY < 4 && Math.abs(x + 0.5 - cx) < 3.5 - (y - shY)) c = y - shY < 1 ? straw[3] : straw[2];
            if (y - shY < 5 && Math.abs(Math.abs(x + 0.5 - cx) - (4.5 - (y - shY))) < 0.6) c = coat[l > 0 ? 3 : 1];
            P0(x, y, c);
          }
        }
        for (let k = 0; k < 3; k++) P0(cx + (lit > 0 ? 1 : -2), shY + 5 + k * 3, mix(wood[0], ink, 0.3));
        const belt = shY + 10; for (let x = Math.round(cx - 6.9); x < Math.round(cx + 6.9); x++) P0(x, belt, (x & 1) ? straw[1] : straw[2]);
        P0(cx + 3 * lit, belt + 1, straw[2]); P0(cx + 3 * lit, belt + 2, straw[1]); P0(cx + 4 * lit, belt + 1, straw[1]);
        // Sleeves & straw tufts
        for (const side of [-1, 1]) {
          const reach = side < 0 ? armL : armR, x0 = side < 0 ? cx - reach + 3 : cx + 5, x1 = side < 0 ? cx - 5 : cx + reach - 3;
          for (let x = x0; x <= x1; x++) {
            const far = Math.abs(x + 0.5 - cx) / reach, hang = 3 + Math.round(far * 1.2 + gust * (0.5 + 0.5 * Math.sin(t * 10 - x * 0.9 * side)) * (0.8 + far * 1.6));
            for (let y = shY - 1; y <= shY + hang; y++) {
              let c = y === shY - 1 ? coat[3] : y === shY ? coat[2] : y === shY + hang ? coat[0] : coat[1];
              if (coatK === 'Plaid' && (((x - cx) & 3) === 0)) c = coat[0];
              if (x === (side < 0 ? x0 : x1)) c = coat[0];
              if (((x - cx) * side) % 5 === 0 && y > shY) c = coat[0];
              PA(x, y, c);
            }
          }
          const ex = side < 0 ? x0 - 1 : x1 + 1;
          for (let r = 0; r < 5; r++) {
            const len = 2 + Math.round(K.hash(r, side + 5, seed) * 2 + gust * (0.5 + 0.5 * Math.sin(t * 12 + r)));
            for (let j = 0; j < len; j++) PA(ex + side * j, shY - 1 + r + (j > 1 ? (r < 2 ? -1 : r > 2 ? 1 : 0) : 0), j === len - 1 ? straw[4] : r & 1 ? straw[2] : straw[3]);
          }
          if (side === lit) for (let j = 0; j < 5; j++) PA(ex - side * 2 - Math.round(gust * j * 0.6 * -lit) + (j > 2 ? Math.round(Math.sin(t * 8 + j)) : 0), shY + 4 + j, coat[j & 1 ? 1 : 2]);
        }
        // Patches
        for (const [px, py, pw, ph, pc] of patches) for (let y = 0; y < ph; y++) for (let x = 0; x < pw; x++) {
          const edge = x === 0 || y === 0 || x === pw - 1 || y === ph - 1, X0 = cx + px + x, Y0 = shY + py + y;
          (Math.abs(px) > 8 ? PA : P0)(X0, Y0, edge && ((x + y) & 1) ? straw[4] : (x + y) & 1 ? pc[2] : pc[3]);
        }
        for (let k = -3; k <= 3; k += 2) { P0(cx + k, shY - 1, straw[3]); P0(cx + k + (k > 0 ? 1 : -1), shY, straw[2]); }
        // Optional fluttering scarf
        if (hasScarf) {
          for (let x = cx - 3; x <= cx + 3; x++) P0(x, shY - 1, scarfC);
          for (let j = 1; j <= 6; j++) P0(cx + 3 + Math.round(j * 0.4 + gust * j * 0.45), shY - 1 + j + Math.round(Math.sin(t * 8 + j) * 0.6), j & 1 ? scarfC : mix(scarfC, ink, 0.25));
        }

        // Head variants: Buttons, Stitched, Pumpkin, Turnip
        const ey = headY + 3;
        if (headK === 'Pumpkin') {
          for (let y = headY; y < shY; y++) for (let x = cx - 5; x <= cx + 4; x++) {
            const nx = (x + 0.5 - cx) / 5, ny = (y + 0.5 - headY - 3.6) / 4; if (nx * nx + ny * ny > 1) continue;
            const l = nx * lit, rib = ((x - cx + 6) % 3) === 0;
            P0(x, y, rib ? pump[1] : l > 0.3 ? pump[4] : l > -0.35 ? pump[3] : pump[2]);
          }
          const glowEye = L.night || lightK === 'Sunset' ? hx('#ffe688') : ink;
          P0(cx - 3, ey, glowEye); P0(cx - 2, ey, glowEye); P0(cx - 2, ey - 1, glowEye);
          P0(cx + 1, ey, glowEye); P0(cx + 2, ey, glowEye); P0(cx + 1, ey - 1, glowEye);
          for (let x = cx - 3; x <= cx + 2; x++) P0(x, ey + 2 + ((x - cx) & 1 ? 0 : 1), glowEye);
        } else if (headK === 'Turnip') {
          for (let y = headY; y < shY; y++) for (let x = cx - 5; x <= cx + 4; x++) {
            const nx = (x + 0.5 - cx) / 4.7, ny = (y + 0.5 - headY - 3.5) / 4; if (nx * nx + ny * ny > 1) continue;
            const l = nx * lit;
            P0(x, y, y < headY + 2 ? turn[1] : l > 0.25 ? turn[4] : l > -0.4 ? turn[3] : turn[2]);
          }
          P0(cx - 2, ey, ink); P0(cx + 1, ey, ink);
          for (let x = cx - 2; x <= cx + 1; x++) P0(x, ey + 2, ink);
        } else {
          for (let y = headY; y < shY; y++) for (let x = cx - 5; x <= cx + 4; x++) {
            const nx = (x + 0.5 - cx) / 4.8, ny = (y + 0.5 - headY - 3.5) / 4; if (nx * nx + ny * ny > 1) continue;
            const l = nx * lit; P0(x, y, y === headY ? sack[0] : y === headY + 1 ? sack[1] : l > 0.35 ? sack[3] : l > -0.45 ? sack[2] : sack[1]);
          }
          for (const ex of [cx - 3, cx + 1]) {
            if (headK === 'Buttons') { P0(ex, ey, ink); P0(ex + 1, ey, ink); P0(ex, ey + 1, ink); P0(ex + 1, ey + 1, ink); P0(ex + (lit > 0 ? 1 : 0), ey, sack[3]); }
            else { P0(ex, ey - 1, ink); P0(ex + 1, ey, ink); P0(ex + 1, ey - 1, ink); P0(ex, ey, ink); }
          }
          // Crisp smile (no moustache confusion)
          for (let x = cx - 2; x <= cx + 1; x++) P0(x, ey + 3, ink);
          P0(cx - 3, ey + 2, ink); P0(cx + 2, ey + 2, ink);
          P0(cx - 1, ey + 1, sack[0]);
        }
        for (let x = cx - 3; x <= cx + 2; x++) P0(x, shY - 1, (x & 1) ? straw[1] : straw[0]);

        // Hat (with interactive hatPop bounce!)
        const hY = brimY - Math.round(hatPop);
        if (pointedHat) {
          const felt = under(ramp(['#221c2a', '#383044', '#544a62']), L);
          for (let y = hY - 7; y < hY; y++) {
            const hw = Math.max(0, Math.round(4 - (hY - y) * 0.52));
            for (let x = cx - hw; x <= cx + hw; x++) P0(x, y, y === hY - 1 ? band : (x - cx) * lit > 0 ? felt[2] : felt[1]);
          }
          for (let x = cx - brimW; x <= cx + brimW - 1; x++) { P0(x, hY, felt[2]); P0(x, hY + 1, felt[0]); }
        } else {
          for (let y = hY - 6; y < hY; y++) for (let x = cx - 4; x <= cx + 3; x++) {
            if (y === hY - 6 && (x === cx - 4 || x === cx + 3)) continue;
            const nx = (x + 0.5 - cx) / 4, l = nx * lit;
            P0(x, y, y >= hY - 2 ? (y === hY - 2 ? band : mix(band, ink, 0.3)) : l > 0.3 ? straw[4] : l > -0.4 ? ((y & 1) ? straw[3] : straw[2]) : straw[1]);
          }
          for (let x = cx - brimW; x <= cx + brimW - 1; x++) {
            const end = Math.abs(x + 0.5 - cx) > brimW - 2.5, dy = droop && end ? 1 : 0, l = (x + 0.5 - cx) / brimW * lit;
            P0(x, hY + dy, l > 0.2 ? straw[4] : straw[3]); P0(x, hY + 1 + dy, straw[1]);
          }
        }
        K.commit(g, Lf, ink);
        return off;
      };

      // Crows & optional Owl / Cat
      const spots = [];
      for (const side of [-1, 1]) { const reach = side < 0 ? armL : armR; for (let k = 0; k < 2; k++) { const sx = cx + side * (k ? reach - 6 : 11); spots.push({ x: sx - 4, y: shY - 2 + ady(sx), on: 1 }); } }
      spots.push({ x: cx - 4, y: brimY - 7, on: 1 });
      for (let k = 0; k < 6; k++) spots.push({ x: [3, 10, 33, 40, 15, 28][k] + R.int(-2, 2), y: R.int(stripY + 2, n - 2), on: 0 });
      const order = R.shuffle(spots.map((_, i) => i));
      const crows = [];
      for (let k = 0; k < nCrows; k++) { const sp = order[k]; crows.push({ sp, x: spots[sp].x, y: spots[sp].y, face: R.sign(), fly: null, ph: R.range(0, 20) }); }
      const free = (skip, h) => { const taken = new Set(crows.filter(c => c !== skip).map(c => c.fly ? c.fly.to : c.sp)); const opts = spots.map((_, i) => i).filter(i => !taken.has(i) && i !== skip.sp); return opts[Math.floor(h * opts.length) % opts.length]; };

      const feathers = [], rings = [];
      let nScare = 0, pSeq = 1, hatPop = 0, hatV = 0, dragLean = 0;
      const scare = (t0, all) => {
        nScare++;
        crows.forEach((c, i) => {
          if (c.fly || (!all && K.hash(nScare, i, seed) < 0.15)) return;
          const to = free(c, K.hash(nScare, i + 7, seed)), dur = 2.2 + K.hash(nScare, i + 3, seed) * 1.4;
          c.fly = { t0: t0 + i * 0.1, dur, fx: c.x, fy: c.y, to, H: 14 + K.hash(nScare, i, seed) * 11 };
          if (all) for (let f = 0; f < 3; f++) feathers.push({ x: c.x + 3, y: c.y - 2, vx: (K.hash(pSeq++, f, seed) - 0.5) * 14, vy: -4 - K.hash(pSeq++, f + 2, seed) * 6, c: crow[2], age: 0, life: 1.4 });
        });
      };
      const P0 = 7.5;
      let kEv = 0, swEvents = [];
      const evAt = k => (k + 0.35 + 0.5 * K.hash(k, 1, seed)) * P0;
      const owlCol = under(ramp(['#4e3a2c', '#987c60', '#d8ccb8', '#f6f0e2']), L);
      const catX = cx > 25 ? cx - 9 : cx + 7, catY = groundY + 1;

      return (t, dt) => {
        for (const tp of g.input.taps()) {
          const tx = tp.x * n, ty = tp.y * n;
          scare(t, true);
          swEvents.push(t);
          rings.push({ x: tx, y: ty, age: 0 });
          if (ty < shY + 6) hatV = 16;
          for (let k = 0; k < 7; k++) feathers.push({ x: cx + (K.hash(pSeq++, k, seed) - 0.5) * 18, y: shY + K.hash(pSeq++, k + 3, seed) * 10, vx: (tx < cx ? 6 : -6) + (K.hash(pSeq++, k + 7, seed) - 0.5) * 12, vy: -5 - K.hash(pSeq++, k + 9, seed) * 6, c: straw[4], age: 0, life: 1.5 });
        }
        let dragX = -1;
        if (g.input.down && g.input.inside) {
          dragX = g.input.x * n;
          dragLean += (cl((dragX - cx) * 0.25, -4.5, 4.5) - dragLean) * cl(dt * 5, 0, 1);
          if (feathers.length < 22 && (pSeq & 1)) feathers.push({ x: dragX, y: g.input.y * n, vx: (dragX < cx ? 8 : -8), vy: -2 + K.hash(pSeq++, 1, seed) * 6, c: straw[3], age: 0, life: 1.1 });
          pSeq++;
        } else {
          dragLean *= Math.exp(-dt * 3.5);
        }
        if (hatPop > 0 || hatV > 0) { hatPop += hatV * dt; hatV -= 52 * dt; if (hatPop < 0) { hatPop = 0; hatV = 0; } }

        while (evAt(kEv) <= t) { swEvents.push(evAt(kEv)); scare(evAt(kEv), false); kEv++; }
        while (swEvents.length && t - swEvents[0] > 5) swEvents.shift();
        const gust = cl(W.at(t) * 0.7 + swEvents.reduce((a, e) => a + Math.exp(-(t - e) / 1.5), 0) * 0.8 + Math.abs(dragLean) * 0.2, 0, 1.4);
        let sw = (0.3 + 0.4 * W.at(t)) * Math.sin(t * 1.3) + dragLean;
        for (const e of swEvents) sw += 2.2 * Math.exp(-(t - e) / 1.3) * Math.sin((t - e) * 4.2) * -lit;

        const coff = t * 0.7 + W.sum(t) * 1.2;
        for (let y = 0; y < hor; y++) for (let x = 0; x < n; x++) {
          const i = y * n + x, v = clouds[y * CW + (((x + coff) | 0) % CW)];
          d[i] = v && isSky[i] ? L.cloud[v - 1] : bg[i];
        }
        if (L.night) for (const st of stars) if (isSky[st.y * n + st.x] && Math.sin(t * 2.6 + st.ph) > -0.2) pset(d, n, st.x, st.y, hx('#f4e8c4'));
        field(t, gust, dragX);
        if (cropK === 'Corn') for (let x = 0; x < n; x++) {
          const xs = x + Math.round((0.6 + gust) * Math.sin(t * 2.2 - x * 0.18));
          for (let j = 1; j <= cornTop[((xs % n) + n) % n]; j++) d[(hor - j) * n + x] = j === cornTop[((xs % n) + n) % n] ? straw[3] : cornC[(xs & 1) + 1];
        }
        d.set(bg.subarray(stripY * n), stripY * n);

        const draw = c => {
          let x = c.x, y = c.y, sp = CROWS.sit, face = c.face;
          if (c.fly) {
            const f = c.fly, p = (t - f.t0) / f.dur, to = spots[f.to];
            if (p >= 1) { c.sp = f.to; c.x = to.x; c.y = to.y; c.fly = null; c.face = K.hash(c.sp, nScare, seed) < 0.5 ? -1 : 1; x = c.x; y = c.y; }
            else if (p > 0) {
              const e = p * p * (3 - 2 * p);
              x = f.fx + (to.x - f.fx) * e + (dragX >= 0 ? (dragX - f.fx) * 0.25 * Math.sin(Math.PI * p) : 0);
              y = f.fy + (to.y - f.fy) * e - f.H * Math.sin(Math.PI * p);
              face = to.x >= f.fx ? 1 : -1; sp = ((t * 7 + c.ph) | 0) & 1 ? CROWS.up : CROWS.down;
            }
          }
          if (!c.fly) {
            const s = spots[c.sp];
            if (s.on) x += offNow(y);
            else {
              const k = Math.floor((t + c.ph) / 1.7), f = (t + c.ph) / 1.7 - k, hop = K.hash(k, c.sp, seed);
              if (hop < 0.3 && f < 0.25) y -= 1;
              if (hop > 0.55 && f > 0.2 && f < 0.7) sp = CROWS.peck;
              face = K.hash(k >> 1, c.sp + 3, seed) < 0.5 ? -1 : 1;
              x += Math.round((K.hash(k >> 1, c.sp + 9, seed) - 0.5) * 4);
            }
          }
          const ox = Math.round(x), oy = Math.round(y) - sp.h + 1;
          K.blit(g, sp, ox, oy, ch => ch === 98 ? crow[1] : ch === 115 ? mix(crow[2], L.key, 0.3) : ch === 101 ? hx('#f2e4b0') : ch === 107 ? mix(crow[2], straw[2], 0.4) : ch === 108 ? crow[2] : 0, face < 0);
        };

        let offNow = () => 0;
        for (const c of crows) if (!c.fly && !spots[c.sp].on && c.y < groundY) draw(c);
        offNow = figure(t, sw, gust, hatPop);
        for (const c of crows) if (c.fly || spots[c.sp].on || c.y >= groundY) draw(c);

        // Optional Barn Owl perched on arm/hat or Field Cat sitting by post
        if (compK === 'Barn Owl') {
          const ox = cx + lit * 11 - 4 + offNow(shY - 2), oy = shY - 8 + ady(cx + lit * 11) - Math.round(hatPop * 0.5);
          const blink = Math.sin(t * 2.3) > 0.92;
          K.blit(g, OWL_SPR, ox, oy, ch => ch === 119 ? owlCol[1] : ch === 102 ? owlCol[3] : ch === 98 ? owlCol[2] : ch === 115 ? owlCol[3] : ch === 101 ? (blink ? owlCol[2] : hx('#ffd04c')) : ch === 107 ? straw[2] : ch === 108 ? straw[1] : 0, false);
        } else if (compK === 'Field Cat') {
          const blink = Math.sin(t * 1.9) > 0.9;
          K.blit(g, CAT_SPR, catX - 4, catY - 6, ch => ch === 107 ? crow[0] : ch === 101 ? (blink ? crow[1] : hx('#f6c844')) : 0, cx < catX);
          const tw = Math.round(Math.sin(t * 4) * 1.5);
          pset(d, n, catX + 3, catY - 2, crow[0]); pset(d, n, catX + 4, catY - 3 + tw, crow[1]);
        }

        // Foreground framing stalks
        for (const st of stalks) {
          const leanS = (0.25 + gust * 0.8) * -1 + 0.15 * Math.sin(t * 2 + st.ph), hh = Math.round(st.h);
          for (let j = 0; j < hh; j++) {
            const f = j / st.h, x = Math.round(st.x + leanS * f * f * st.h * 0.5), y = st.y - j;
            if (cropK === 'Wheat') { put(g, x, y, j > hh - 5 ? (j & 1 ? straw[4] : straw[3]) : straw[1]); if (j > hh - 5) put(g, x + 1, y, straw[2]); }
            else if (cropK === 'Sunflowers') {
              put(g, x, y, cornC[2]);
              if (j === hh - 1) { K.ell(g, x, y - 1, 2.2, 2.2, straw[4]); put(g, x, y - 1, soil[0]); }
            } else { put(g, x, y, j > hh - 3 ? straw[3] : cornC[2]); if (j % 5 === 2 && j < hh - 3) { put(g, x + 1, y - 1, cornC[3]); put(g, x + 2, y - 2, cornC[3]); put(g, x - 1, y, cornC[1]); } }
          }
        }
        // Overcast drizzle / Harvest Moon fireflies
        if (L.rain) for (let k = 0; k < 16; k++) {
          const rx = ((K.hash(k, 1, seed) * n - t * 14) % n + n) % n, ry = ((K.hash(k, 2, seed) * n + t * 30) % n);
          pmix(d, n, rx, ry, hx('#c2d0dc'), 0.45);
        }
        if (L.night) for (const ff of flies) if (Math.sin(t * 3.8 + ff.ph) > 0.1) pset(d, n, ff.x + Math.sin(t + ff.ph) * 2, ff.y + Math.cos(t * 1.4 + ff.ph), hx('#ffe480'));

        // Interactive tap rings & floating feathers/straw
        for (let i = rings.length - 1; i >= 0; i--) {
          const rg = rings[i]; rg.age += dt;
          if (rg.age > 0.6) { rings.splice(i, 1); continue; }
          const r = 2 + rg.age * 14, a = 1 - rg.age / 0.6;
          for (let k = 0; k < 12; k++) pmix(d, n, rg.x + Math.cos(k * TAU / 12) * r, rg.y + Math.sin(k * TAU / 12) * r, WHITE, a * 0.65);
        }
        for (let i = feathers.length - 1; i >= 0; i--) {
          const ft = feathers[i]; ft.age += dt;
          if (ft.age >= ft.life) { feathers.splice(i, 1); continue; }
          ft.x += ft.vx * dt; ft.y += (ft.vy + 10 * ft.age) * dt;
          pset(d, n, ft.x, ft.y, ft.c); pset(d, n, ft.x + 1, ft.y, ft.c);
        }
        // Sub-legendary Rare Find overlays for Scarecrow
        if (rf.tier === 1) {
          // Rare · Golden Sunflower tucked into the scarecrow's hatband with radiant golden sparkle
          const fx = cx + lit * 4 + offNow(brimY - 2), fy = brimY - 2 - Math.round(hatPop);
          const p0 = hx('#f4b422'), p1 = hx('#ffe866'), mid = hx('#5c3018');
          pset(d, n, fx, fy - 2, p1); pset(d, n, fx, fy + 2, p0); pset(d, n, fx - 2, fy, p0); pset(d, n, fx + 2, fy, p1);
          pset(d, n, fx - 1, fy - 1, p1); pset(d, n, fx + 1, fy - 1, p1); pset(d, n, fx - 1, fy + 1, p0); pset(d, n, fx + 1, fy + 1, p0);
          pset(d, n, fx, fy - 1, p1); pset(d, n, fx, fy + 1, p0); pset(d, n, fx - 1, fy, p0); pset(d, n, fx + 1, fy, p1);
          pset(d, n, fx, fy, mid);
          if (Math.sin(t * 6) > 0.25) { pset(d, n, fx + lit * 3, fy - 2, WHITE); pset(d, n, fx - lit * 2, fy - 3, p1); }
        } else if (rf.tier === 2) {
          // Secret · Robin Nest on the scarecrow's outstretched sleeve with bobbing red-breasted robin & music notes
          const rx = cx - lit * 10 + offNow(shY - 2), ry = shY - 2 + ady(cx - lit * 10);
          const twig1 = hx('#684222'), twig2 = hx('#98683a');
          for (let dx = -3; dx <= 3; dx++) pset(d, n, rx + dx, ry, (dx & 1) ? twig1 : twig2);
          for (let dx = -2; dx <= 2; dx++) pset(d, n, rx + dx, ry + 1, twig1);
          const bob = Math.sin(t * 5) > 0.35 ? -1 : 0;
          // Robin body, red breast, beak
          pset(d, n, rx - 1, ry - 1 + bob, hx('#6c564a')); pset(d, n, rx, ry - 1 + bob, hx('#d83e2a')); pset(d, n, rx + 1, ry - 1 + bob, hx('#f05e3a'));
          pset(d, n, rx - 2, ry - 2 + bob, hx('#564238')); pset(d, n, rx, ry - 2 + bob, hx('#6c564a')); pset(d, n, rx + 1, ry - 2 + bob, hx('#141018'));
          pset(d, n, rx + 2, ry - 2 + bob, hx('#f2b638'));
          // Tiny floating musical chirp note
          const ny = Math.round(ry - 4 - ((t * 3.5) % 4));
          if (Math.sin(t * 4) > -0.1) { pset(d, n, rx + 2, ny, hx('#fff096')); pset(d, n, rx + 3, ny - 1, hx('#fff096')); }
        }
      };
    },
  });

  // ================================================================ DUCK POND
  const POND_LIGHT = {
    Summer: {
      sky: ramp(['#4a88d0', '#64a0dc', '#84b8e6', '#a8d0ee', '#cae2f2']), glow: hx('#fff6dc'), amb: hx('#2a3a5a'), key: hx('#fff4d8'), sh: 0.12, lt: 0.18,
      water: hx('#2e5a74'), deep: ramp(['#3c6c8c', '#33607e', '#2c5470', '#264a64']), glint: hx('#e6f2fa'), haze: hx('#a8c8dc'),
    },
    Morning: {
      sky: ramp(['#7894c4', '#98aed4', '#bcc4da', '#dcd4d4', '#f4e0c8']), glow: hx('#fff0d8'), amb: hx('#4a5682'), key: hx('#ffe8c8'), sh: 0.22, lt: 0.22,
      water: hx('#4a5e7e'), deep: ramp(['#6a7c9c', '#5a6e90', '#4c6082', '#425476']), glint: hx('#fff4e4'), haze: hx('#c8ccd8'),
    },
    Evening: {
      sky: ramp(['#4a4488', '#7a5090', '#b8608a', '#e88a6e', '#f8b874']), glow: hx('#ffc070'), amb: hx('#2c2454'), key: hx('#ffb060'), sh: 0.42, lt: 0.35,
      water: hx('#3a3262'), deep: ramp(['#5a4a7c', '#4c406e', '#403864', '#36305a']), glint: hx('#ffd8a0'), haze: hx('#a6728e'),
    },
    Autumn: {
      sky: ramp(['#4674b4', '#6892c6', '#92b2d4', '#c0ced6', '#e8dac2']), glow: hx('#ffecd0'), amb: hx('#38344e'), key: hx('#ffdca4'), sh: 0.18, lt: 0.24,
      water: hx('#344e66'), deep: ramp(['#4a6880', '#3d5870', '#324a62', '#283e54']), glint: hx('#fae8c8'), haze: hx('#b8bcc4'),
      autumn: true,
    },
    Blossom: {
      sky: ramp(['#5c92d4', '#7eaee2', '#a6c8ee', '#cfe0f4', '#f4e6ec']), glow: hx('#fff4f0'), amb: hx('#3c446a'), key: hx('#fff2ec'), sh: 0.14, lt: 0.16,
      water: hx('#3a6a8c'), deep: ramp(['#4e80a4', '#427294', '#386484', '#2e5876']), glint: hx('#fceef4'), haze: hx('#c8d4e6'),
      blossom: true,
    },
  };
  const DUCK = K.spr(['........HHH....', '.......HHHHH...', '.......HHeHKKK.', '........HHHKK..', 'T.......RRR....', 'TTBBBBBBBBBB...', '.TBBWWWWWBBBB..', '..BBBWWWBBBBB..', '...bbbbbbbbbb..']);
  const SWAN = K.spr(['.........HHH...', '........HHeKK..', '.........HH....', '.........HH....', 'T........HH....', 'TTBBBBBBBBBB...', '.TBBWWWWWBBBB..', '..BBBWWWBBBBB..', '...bbbbbbbbbb..']);
  const DUCKLING = K.spr(['....hh.', '...hhek', '.t.hh..', 'tbbbbb.', '.bbbbb.']);
  const TIPUP = [K.spr(['...T.....', '...TT.K..', '..BBT....', '..BBBB.K.', '.BBBBBB..', '.BBBBBBB.', 'bbbbbbbbb']), K.spr(['...T.....', '.K.TT....', '..BBT..K.', '..BBBB...', '.BBBBBB..', '.BBBBBBB.', 'bbbbbbbbb'])];
  const DUCKS = {
    White: { body: ramp(['#8a88a4', '#b8b6c6', '#dedcde', '#f6f4ea']), head: null, bill: hx('#f29a30'), kids: 'Yellow' },
    Brown: { body: ramp(['#3e2a1c', '#6e4c30', '#9a7048', '#c09868']), head: ramp(['#4a3422', '#7a5838', '#a88052']), bill: hx('#d88a34'), kids: 'Wild' },
    Mallard: { body: ramp(['#5e5e68', '#8e8e98', '#bcbab6', '#dcdad2']), head: ramp(['#14402a', '#1e6a3e', '#3a9a5a']), bill: hx('#e0c840'), breast: hx('#7c3c2a'), tail: hx('#1c1c28'), kids: 'Wild' },
    Mandarin: { body: ramp(['#58261a', '#984426', '#d67834', '#f4b454']), head: ramp(['#1c3e44', '#2c686e', '#4c9ca0']), bill: hx('#d84c38'), breast: hx('#78243a'), tail: hx('#242034'), kids: 'Yellow' },
    Swan: { body: ramp(['#9698b2', '#c4c6d4', '#e4e4e8', '#faf8f2']), head: null, bill: hx('#e87828'), kids: 'Cygnet', swan: true },
    Drake: { body: ramp(['#5e5e68', '#8e8e98', '#bcbab6', '#dcdad2']), head: ramp(['#14402a', '#1e6a3e', '#3a9a5a']), bill: hx('#e0c840'), breast: hx('#7c3c2a'), tail: hx('#1c1c28') },
  };
  const KIDS = {
    Yellow: { body: ramp(['#a87e1e', '#cc9e28', '#ecc842', '#fae68a']), head: ramp(['#dcb22e', '#f4d856', '#fff0a2']), bill: hx('#e0862e') },
    Wild: { body: ramp(['#4a3420', '#6e5030', '#8e6c40', '#b08c56']), head: ramp(['#c8a440', '#e6c860', '#f6e08a']), bill: hx('#5a4a3a') },
    Cygnet: { body: ramp(['#6e7080', '#9698a6', '#bebec8', '#e0e0e6']), head: ramp(['#a4a6b2', '#caccd4', '#e8e8ee']), bill: hx('#46424c') },
  };
  const ORI_DUCK = K.spr(['.......HH......', '......HHHK.....', '......HHHHKK...', 'T......HH......', 'TTBBBBBBBB.....', '.TBBWWBBBBBB...', '..BBBBBBBBBBB..', '...bbbbbbbbbb..']);
  const ORI_KID = K.spr(['...h...', '..hhk..', 't.hh...', 'tbbbbb.', '.bbbbb.']);

  // ---------------- Duck Pond Legendaries ----------------
  function makePondLeg(leg, g) {
    const R = leg.R, { n, d } = g, seed = R.int(1, 999);
    const W = gusts(R);
    let pSeq = 1;

    // ---- 1. Holo-Vector Pond (Tron-like: Holo-Vector HUD) ----
    if (leg.id === 0) {
      const hudK = R.pick(['Azure & Gold', 'Plasma & Cyan', 'Solar Gold']);
      const ovlK = R.pick(['Radar Sweep', 'Target Lock', 'Topo Contours']);
      const deckK = R.pick(['Perspective Grid', 'Hex Matrix', 'Sonar Rings']);
      T(g, 'HUD', hudK); T(g, 'Overlay', ovlK); T(g, 'Deck', deckK);

      const H = {
        'Azure & Gold': { vec: ramp(['#0c2a5a', '#1a68c4', '#42d0ff', '#c6f6ff']), gold: ramp(['#6c3c0c', '#c87c18', '#ffc642', '#fff4b6']), grid: hx('#133870') },
        'Plasma & Cyan': { vec: ramp(['#0e3c5c', '#2092cc', '#62eeff', '#e4feff']), gold: ramp(['#54165c', '#ae32c0', '#ff7af2', '#ffe6fc']), grid: hx('#361858') },
        'Solar Gold': { vec: ramp(['#5a300c', '#b86c16', '#ffc23c', '#fff4b4']), gold: ramp(['#0e3e68', '#2294dc', '#6cf0ff', '#e8feff']), grid: hx('#4e3214') },
      }[hudK];
      const VOID = ramp(['#040818', '#08102a', '#0d193d']);
      const wl = R.sign(), E0 = R.int(16, 19);

      // Precompute deep midnight-navy HUD void + vector topography, wireframe bridge & pond deck
      const bg = new Uint32Array(n * n), gb = { n, d: bg };
      K.bands(gb, 0, E0, VOID);
      // Top HUD compass tick bar
      for (let x = 2; x < n - 2; x += 4) {
        pset(bg, n, x, 1, x % 12 === 2 ? H.gold[2] : H.vec[1]);
        if (x % 12 === 2) pset(bg, n, x, 2, H.gold[2]);
      }
      // Wireframe mountain/bank ridge silhouette
      const ridge = new Int16Array(n);
      for (let x = 0; x < n; x++) ridge[x] = Math.round(E0 - 4 - 3 * Math.abs(Math.sin(x * 0.14 + seed)) - (ovlK === 'Topo Contours' ? 2 * Math.cos(x * 0.28) : 0));
      for (let x = 0; x < n; x++) {
        pset(bg, n, x, ridge[x], H.vec[2]);
        if (ovlK === 'Topo Contours' && ridge[x] + 2 < E0) pset(bg, n, x, ridge[x] + 2, H.vec[1]);
        if (x % 6 === 0) for (let y = ridge[x]; y < E0; y++) pset(bg, n, x, y, H.grid);
      }
      // Wireframe arched footbridge on far bank
      const bx = wl < 0 ? 32 : 18;
      for (let x = bx - 9; x <= bx + 9; x++) {
        const arch = Math.round(3.5 * Math.sin(Math.PI * cl((x - (bx - 9)) / 18, 0, 1)));
        pset(bg, n, x, E0 - 1 - arch, H.gold[2]);
        pset(bg, n, x, E0 - 4 - arch, H.gold[3]);
        if ((x - bx) % 3 === 0) for (let y = E0 - 4 - arch; y < E0; y++) pset(bg, n, x, y, H.gold[1]);
      }
      // Hanging digital vector willow data-strands in top corner
      const wx = wl < 0 ? 2 : n - 3;
      for (let k = 0; k < 5; k++) {
        const fx = wx - wl * (k * 3), flen = 9 + (k % 3) * 3;
        for (let y = 3; y < 3 + flen; y++) pset(bg, n, fx, y, y === 2 + flen ? H.gold[3] : (y & 1) ? H.vec[2] : H.vec[0]);
      }
      // Pond water deck (Perspective Grid / Hex Matrix / Sonar Rings)
      for (let y = E0; y < n; y++) for (let x = 0; x < n; x++) bg[y * n + x] = VOID[0];
      for (let x = 0; x < n; x++) bg[E0 * n + x] = H.vec[2];
      if (deckK === 'Perspective Grid') {
        for (let k = -7; k <= 7; k++) line(gb, n * 0.5 + k * 2.5, E0, n * 0.5 + k * 9.5, n - 1, H.grid);
        for (const ry of [E0 + 3, E0 + 7, E0 + 12, E0 + 19, E0 + 27]) if (ry < n) for (let x = 0; x < n; x++) bg[ry * n + x] = H.grid;
      } else if (deckK === 'Hex Matrix') {
        for (let y = E0 + 1; y < n; y++) for (let x = 0; x < n; x++) {
          const row = ((y - E0) / 4) | 0, xs = (x + (row & 1) * 4) % 8, ys = (y - E0) % 4;
          if ((ys === 0 && xs < 5) || (ys > 0 && (xs === 0 || xs === 5))) bg[y * n + x] = H.grid;
        }
      } else {
        for (const r of [7, 14, 21, 28]) for (let a = 0; a < 64; a++) {
          const th = a * TAU / 64, px = Math.round(n * 0.5 + Math.cos(th) * r), py = Math.round(E0 + 15 + Math.sin(th) * r * 0.42);
          if (py > E0 && py < n) pset(bg, n, px, py, H.grid);
        }
        for (let x = 0; x < n; x += 2) pset(bg, n, x, E0 + 15, H.grid);
      }

      // Draw razor-crisp glowing wireframe holo-duck (bright outline + tinted fill + gold eye/bill node)
      const drawVecDuck = (spr, x, y, flip, hiGold, scanX) => {
        const x0 = Math.round(x - spr.w / 2), y0 = Math.round(y) - spr.h + 1;
        const litUp = Math.abs(x - scanX) < 6;
        const edgeC = hiGold ? (litUp ? H.gold[3] : H.gold[2]) : (litUp ? H.vec[3] : H.vec[2]);
        const fillC = hiGold ? H.gold[0] : H.vec[0];
        const at = (q, r) => q >= 0 && q < spr.w && r >= 0 && r < spr.h && spr.c[r * spr.w + q] && spr.c[r * spr.w + q] !== 46;
        // Faint holo reflection under duck
        for (let q = 2; q < spr.w - 2; q += 2) pmix(d, n, x0 + q, Math.round(y) + 2, edgeC, 0.45);
        for (let r = 0; r < spr.h; r++) for (let q = 0; q < spr.w; q++) {
          const qq = flip ? spr.w - 1 - q : q;
          if (!at(qq, r)) continue;
          const ch = spr.c[r * spr.w + qq];
          const isEdge = !at(qq - 1, r) || !at(qq + 1, r) || !at(qq, r - 1) || !at(qq, r + 1);
          let c = isEdge ? edgeC : fillC;
          if (ch === 75 || ch === 107) c = H.gold[3];
          else if (ch === 101) c = WHITE;
          else if (ch === 87) c = hiGold ? H.gold[1] : H.vec[1];
          pset(d, n, x0 + q, y0 + r, c);
        }
      };

      const drawBracket = (bx0, by0, rx, ry, c) => {
        const x0 = Math.round(bx0 - rx), x1 = Math.round(bx0 + rx), y0 = Math.round(by0 - ry), y1 = Math.round(by0 + ry);
        pset(d, n, x0, y0, c); pset(d, n, x0 + 1, y0, c); pset(d, n, x0, y0 + 1, c);
        pset(d, n, x1, y0, c); pset(d, n, x1 - 1, y0, c); pset(d, n, x1, y0 + 1, c);
        pset(d, n, x0, y1, c); pset(d, n, x0 + 1, y1, c); pset(d, n, x0, y1 - 1, c);
        pset(d, n, x1, y1, c); pset(d, n, x1 - 1, y1, c); pset(d, n, x1, y1 - 1, c);
      };

      const cy = E0 + 15, nKids = R.int(3, 5), ph0 = (R.bool() ? R.range(1.85, 2.1) : R.range(5.0, 5.25)) - 0.35;
      const path = tau => { const a = ph0 + tau * 0.11; return [n / 2 + 23 * Math.cos(a), cy + 6.2 * Math.sin(a), -Math.sin(a)]; };
      const feeder = { x: wl < 0 ? 14 : 36, y: n - 6, face: -wl, target: null };
      const pings = [];

      return (t, dt) => {
        for (const tp of g.input.taps()) {
          const tx = cl(tp.x * n, 3, n - 3), ty = cl(tp.y * n, E0 + 3, n - 3);
          feeder.target = { x: tx, y: ty };
          pings.push({ x: tx, y: ty, age: 0, life: 1.4 });
        }
        let cursor = null;
        if (g.input.down && g.input.inside) {
          const px = cl(g.input.x * n, 3, n - 3), py = cl(g.input.y * n, E0 + 3, n - 3);
          cursor = [px, py];
          feeder.target = { x: px, y: py };
          if (pings.length < 8 && (pSeq & 3) === 0) pings.push({ x: px, y: py, age: 0, life: 0.9 });
          pSeq++;
        }
        if (feeder.target) {
          const dx = feeder.target.x - feeder.x, dy = feeder.target.y - feeder.y, dd = Math.hypot(dx, dy);
          if (dd > 1.5) { const v = Math.min(dd, 11 * dt); feeder.x += dx / dd * v; feeder.y += dy / dd * v; if (Math.abs(dx) > 0.4) feeder.face = Math.sign(dx); }
          else feeder.target = null;
        }

        d.set(bg);
        // Live sweeping vertical HUD radar scan bar with trailing phosphor glow!
        const scanX = (t * 15 + (seed % 37) + 9) % n;
        const sxI = Math.floor(scanX);
        for (let y = 3; y < n; y++) {
          pmix(d, n, sxI, y, H.gold[3], 0.72);
          for (let trail = 1; trail <= 4; trail++) {
            const tx = (sxI - trail + n) % n;
            pmix(d, n, tx, y, trail === 1 ? H.vec[3] : H.vec[2], 0.42 - trail * 0.08);
          }
          if (bg[y * n + sxI] === H.grid) d[y * n + sxI] = H.gold[3];
        }
        // Dotted vector trajectory wake behind mother duck
        for (let k = 1; k <= 16; k += 2) {
          const p = path(t - k * 0.6);
          pmix(d, n, p[0], p[1] + 1, k < 7 ? H.gold[2] : H.vec[2], 0.8 - k * 0.04);
        }
        // Expanding vector sonar pings
        for (let i = pings.length - 1; i >= 0; i--) {
          const pg = pings[i]; pg.age += dt;
          if (pg.age >= pg.life) { pings.splice(i, 1); continue; }
          const r = 2 + pg.age * 11, a = 1 - pg.age / pg.life;
          for (let k = 0; k < 20; k++) pmix(d, n, pg.x + Math.cos(k * TAU / 20) * r, pg.y + Math.sin(k * TAU / 20) * r * 0.4, a > 0.5 ? H.gold[3] : H.vec[2], a * 0.85);
          if (pg.age < 0.6) drawBracket(pg.x, pg.y, 4, 2, H.gold[3]);
        }
        // Vector ducks & ducklings back-to-front
        const list = [];
        const pm = path(t);
        list.push({ y: pm[1], f: () => drawVecDuck(DUCK, pm[0], pm[1], pm[2] < 0, false, scanX) });
        for (let k = 1; k <= nKids; k++) {
          const pk = path(t - k * 2.7);
          list.push({ y: pk[1], f: () => drawVecDuck(DUCKLING, pk[0], pk[1], pk[2] < 0, false, scanX) });
        }
        list.push({ y: feeder.y, f: () => drawVecDuck(DUCK, feeder.x, feeder.y, feeder.face < 0, true, scanX) });
        list.sort((a, b) => a.y - b.y);
        for (const s of list) s.f();

        // Live targeting brackets & HUD corner ticks
        if (ovlK === 'Target Lock' || ovlK === 'Radar Sweep') {
          drawBracket(pm[0], pm[1] - 3, 8, 5, H.gold[2]);
          if (ovlK === 'Target Lock') drawBracket(feeder.x, feeder.y - 3, 8, 5, H.vec[3]);
        }
        // Corner HUD frame ticks
        for (const [cx0, cy0, dx0, dy0] of [[1, 3, 1, 1], [n - 2, 3, -1, 1], [1, n - 2, 1, -1], [n - 2, n - 2, -1, -1]]) {
          pset(d, n, cx0, cy0, H.gold[2]); pset(d, n, cx0 + dx0, cy0, H.gold[2]); pset(d, n, cx0, cy0 + dy0, H.gold[2]);
        }
        if (cursor) {
          drawBracket(cursor[0], cursor[1], 5, 3, H.gold[3]);
          pset(d, n, cursor[0], cursor[1], WHITE);
        }
      };
    }

    // ---- 2. Quicksilver Pond (Metal: Quicksilver Mirror) ----
    if (leg.id === 1) {
      const neonK = R.pick(['Cyber Horizon', 'Solar Chrome', 'Aurora Mercury']);
      const allK = R.pick(['Mirror Silver', 'Rose Chrome', 'Liquid Gold']);
      const bankK = R.pick(['Chrome Arch', 'Neon Torii', 'Liquid Columns']);
      T(g, 'Neon Sky', neonK); T(g, 'Alloy', allK); T(g, 'Bank', bankK);

      const NEON = {
        'Cyber Horizon': { sky: ramp(['#080a18', '#141432', '#3a1a5e', '#b82e96', '#ff5ec4', '#4ceeff']), glint: hx('#e8fcff'), band2: hx('#ff4eb8'), band1: hx('#3eeeff') },
        'Solar Chrome': { sky: ramp(['#0c0a18', '#1c142e', '#4c1e3a', '#b63e28', '#ff8c30', '#ffe484']), glint: hx('#fff8dc'), band2: hx('#ff6438'), band1: hx('#ffd860') },
        'Aurora Mercury': { sky: ramp(['#060d1a', '#0e1e36', '#1e3c62', '#5c38a4', '#38d8c8', '#b4fff4']), glint: hx('#ecfffc'), band2: hx('#9e64ff'), band1: hx('#3cf0d0') },
      }[neonK];
      const DUCK_M = {
        'Mirror Silver': { ramp: ramp(['#141a2c', '#3c4a68', '#8ea2c2', '#dce8f8', '#ffffff']), bill: NEON.band1 },
        'Rose Chrome': { ramp: ramp(['#241428', '#5e2e4c', '#b46888', '#f2b8cc', '#fff2f8']), bill: NEON.band1 },
        'Liquid Gold': { ramp: ramp(['#28180c', '#6e4414', '#c88824', '#f8d262', '#fff8cc']), bill: NEON.band2 },
      }[allK];
      const STEEL = ramp(['#0a0e1a', '#1a2236', '#3a4866', '#8498b8', '#eef6ff']);
      const wl = R.sign(), E0 = R.int(16, 19);

      // Precompute dark steel sky with blazing neon horizon bands & chrome bank/bridge
      const sky = new Uint32Array(n * n), gs = { n, d: sky };
      K.bands(gs, 0, E0, NEON.sky);
      // Razor-bright neon sky stripes for dramatic quicksilver mirror reflections
      const bY1 = Math.max(3, E0 - 9), bY2 = Math.max(6, E0 - 5);
      for (let x = 0; x < n; x++) {
        sky[bY1 * n + x] = NEON.band2;
        sky[bY2 * n + x] = NEON.band1;
        sky[(E0 - 1) * n + x] = NEON.glint;
      }
      // Sculpted dark chrome shore silhouette
      for (let x = 0; x < n; x++) {
        const h = E0 - 2 - Math.round(2.5 * Math.abs(Math.sin(x * 0.16 + seed)));
        for (let y = h; y < E0 - 1; y++) sky[y * n + x] = y === h ? STEEL[3] : STEEL[0];
      }
      // Bank centerpiece (Chrome Arch / Neon Torii / Liquid Columns)
      const bx = wl < 0 ? 31 : 19;
      if (bankK === 'Chrome Arch') {
        for (let x = bx - 9; x <= bx + 9; x++) {
          const arch = Math.round(3.6 * Math.sin(Math.PI * cl((x - (bx - 9)) / 18, 0, 1)));
          pset(sky, n, x, E0 - 1 - arch, STEEL[0]);
          pset(sky, n, x, E0 - 2 - arch, STEEL[3]);
          pset(sky, n, x, E0 - 3 - arch, STEEL[4]);
          if (Math.abs(x - bx) < 3) pset(sky, n, x, E0 - 3 - arch, NEON.glint);
        }
      } else if (bankK === 'Neon Torii') {
        for (const px of [bx - 6, bx + 6]) for (let y = E0 - 11; y < E0; y++) { pset(sky, n, px, y, STEEL[1]); pset(sky, n, px + 1, y, STEEL[3]); }
        for (let x = bx - 9; x <= bx + 9; x++) { pset(sky, n, x, E0 - 11, NEON.glint); pset(sky, n, x, E0 - 10, NEON.band1); pset(sky, n, x, E0 - 8, NEON.band2); }
      } else {
        // Liquid Columns: sculpted chrome monoliths + neon specular tops
        for (const [cx0, ch] of [[bx - 7, 8], [bx, 11], [bx + 7, 7]]) {
          for (let y = E0 - ch; y < E0; y++) { pset(sky, n, cx0 - 1, y, STEEL[0]); pset(sky, n, cx0, y, STEEL[3]); pset(sky, n, cx0 + 1, y, STEEL[1]); }
          pset(sky, n, cx0, E0 - ch, NEON.glint);
        }
      }
      // Liquid-chrome willow drips in corner
      const wx = wl < 0 ? 2 : n - 3;
      const drips = [];
      for (let k = 0; k < 5; k++) drips.push({ x: wx - wl * (k * 3), len: 8 + (k % 3) * 4, ph: R.range(0, TAU) });

      // Precompute sine LUT for ultra-fast liquid-chrome ripple refraction
      const SIN = new Float32Array(256);
      for (let i = 0; i < 256; i++) SIN[i] = Math.sin(i * TAU / 256);

      const drawChromeDuck = (spr, x, y, flip) => {
        const x0 = Math.round(x - spr.w / 2), y0 = Math.round(y) - spr.h + 1;
        const at = (q, r) => q >= 0 && q < spr.w && r >= 0 && r < spr.h && spr.c[r * spr.w + q] && spr.c[r * spr.w + q] !== 46;
        // Distorted dark-chrome + neon reflection beneath duck
        for (let r = 0; r < 3; r++) {
          const ry = Math.round(y) + 1 + r; if (ry >= n) break;
          const wob = ((ry + (x | 0)) & 1) ? 1 : -1;
          for (let q = 2; q < spr.w - 2; q++) pmix(d, n, x0 + q + wob, ry, r === 0 ? DUCK_M.ramp[3] : STEEL[0], 0.68 - r * 0.16);
        }
        // Crisp 1px dark-steel rim outline so mirror-chrome ducks pop cleanly off neon reflections
        for (let r = -1; r <= spr.h; r++) for (let q = -1; q <= spr.w; q++) {
          const qq = flip ? spr.w - 1 - q : q;
          if (at(qq, r)) continue;
          if (at(qq - 1, r) || at(qq + 1, r) || at(qq, r - 1) || at(qq, r + 1)) pset(d, n, x0 + q, y0 + r, STEEL[0]);
        }
        for (let r = 0; r < spr.h; r++) for (let q = 0; q < spr.w; q++) {
          const qq = flip ? spr.w - 1 - q : q, ch = spr.c[r * spr.w + qq]; if (!ch || ch === 46) continue;
          let c = ch === 75 || ch === 107 ? DUCK_M.bill
            : ch === 101 ? STEEL[0]
            : ch === 87 ? DUCK_M.ramp[4]
            : ch === 98 ? DUCK_M.ramp[0]
            : r <= 1 ? DUCK_M.ramp[4]
            : r <= 3 ? DUCK_M.ramp[3]
            : r <= 6 ? DUCK_M.ramp[2]
            : DUCK_M.ramp[1];
          pset(d, n, x0 + q, y0 + r, c);
        }
      };

      const cy = E0 + 15, nKids = R.int(3, 5), ph0 = (R.bool() ? R.range(1.85, 2.1) : R.range(5.0, 5.25)) - 0.35;
      const path = tau => { const a = ph0 + tau * 0.11; return [n / 2 + 23 * Math.cos(a), cy + 6 * Math.sin(a), -Math.sin(a)]; };
      const feeder = { x: wl < 0 ? 14 : 36, y: n - 6, face: -wl, target: null };
      const waves = [], drops = [];

      return (t, dt) => {
        for (const tp of g.input.taps()) {
          const tx = cl(tp.x * n, 3, n - 3), ty = cl(tp.y * n, E0 + 2, n - 3);
          feeder.target = { x: tx, y: ty };
          waves.push({ x: tx, y: ty, age: 0, life: 1.5 });
          for (let k = 0; k < 8; k++) drops.push({ x: tx, y: ty, vx: (K.hash(pSeq++, k, seed) - 0.5) * 16, vy: -9 - K.hash(pSeq++, k + 4, seed) * 7, age: 0, life: 0.55 });
        }
        if (g.input.down && g.input.inside) {
          const px = cl(g.input.x * n, 3, n - 3), py = cl(g.input.y * n, E0 + 2, n - 3);
          feeder.target = { x: px, y: py };
          if (waves.length < 8 && (pSeq & 1)) waves.push({ x: px, y: py, age: 0, life: 1.0 });
          pSeq++;
        }
        if (feeder.target) {
          const dx = feeder.target.x - feeder.x, dy = feeder.target.y - feeder.y, dd = Math.hypot(dx, dy);
          if (dd > 1.5) { const v = Math.min(dd, 10 * dt); feeder.x += dx / dd * v; feeder.y += dy / dd * v; if (Math.abs(dx) > 0.4) feeder.face = Math.sign(dx); }
          else feeder.target = null;
        }

        // Copy metallic neon sky
        d.set(sky.subarray(0, E0 * n));
        // Live liquid-mercury mirror water: sleek horizontal striated chrome ripples reflecting neon sky bands!
        const tIdx = (t * 24) | 0;
        for (let y = E0; y < n; y++) {
          const dy = y - E0, rowOff = y * n;
          const baseMy = cl(E0 - 1 - ((dy * 0.48) | 0), 0, E0 - 1);
          const rowShift = Math.round(SIN[(dy * 31 + tIdx) & 255] * 2.1);
          for (let x = 0; x < n; x++) {
            const w1 = SIN[(x * 4 + dy * 29 + tIdx) & 255];
            const w2 = SIN[(x * 7 - dy * 19 - (tIdx >> 1)) & 255];
            const slope = w1 * 0.85 + w2 * 0.55;
            const my = cl(baseMy + Math.round(slope * 1.4), 0, E0 - 1);
            const mx = cl(x + rowShift, 0, n - 1);
            let c = mix(sky[my * n + mx], STEEL[0], 0.34);
            // Crisp striated liquid-mercury crests & dark gunmetal wave troughs
            if (slope > 1.24) c = mix(NEON.glint, WHITE, 0.45);
            else if (slope > 0.92) c = mix(c, STEEL[4], 0.48);
            else if (slope < -0.88) c = mix(c, STEEL[0], 0.72);
            d[rowOff + x] = c;
          }
        }
        // Liquid chrome horizon seam
        for (let x = 0; x < n; x++) d[E0 * n + x] = (x & 3) ? STEEL[4] : NEON.glint;

        // Expanding mirror-chrome ripple rings
        for (let i = waves.length - 1; i >= 0; i--) {
          const wv = waves[i]; wv.age += dt;
          if (wv.age >= wv.life) { waves.splice(i, 1); continue; }
          const a = 1 - wv.age / wv.life, rx = 2.5 + wv.age * 11, ry = rx * 0.36;
          for (let k = 0; k < 24; k++) {
            const px = wv.x + Math.cos(k * TAU / 24) * rx, py = wv.y + Math.sin(k * TAU / 24) * ry;
            if (py >= E0) {
              pset(d, n, px, py, a > 0.45 ? WHITE : NEON.band1);
              pmix(d, n, px, py + 1, STEEL[0], 0.65);
            }
          }
        }
        // Sculpted mirror-chrome ducks sorted back-to-front
        const list = [];
        const pm = path(t);
        list.push({ y: pm[1], f: () => drawChromeDuck(DUCK, pm[0], pm[1], pm[2] < 0) });
        for (let k = 1; k <= nKids; k++) {
          const pk = path(t - k * 2.7);
          list.push({ y: pk[1], f: () => drawChromeDuck(DUCKLING, pk[0], pk[1], pk[2] < 0) });
        }
        list.push({ y: feeder.y, f: () => drawChromeDuck(DUCK, feeder.x, feeder.y, feeder.face < 0) });
        list.sort((a, b) => a.y - b.y);
        for (const s of list) s.f();

        // Hanging liquid-mercury willow beads
        for (const dr of drips) {
          for (let j = 0; j < dr.len; j++) {
            const x = Math.round(dr.x + Math.sin(t * 1.4 + dr.ph + j * 0.2) * (j / dr.len) * 1.5);
            pset(d, n, x, j, j === dr.len - 1 ? NEON.glint : (j % 3 === 0 ? STEEL[4] : STEEL[2]));
          }
        }
        // Chrome splash droplets
        for (let i = drops.length - 1; i >= 0; i--) {
          const dr = drops[i]; dr.age += dt;
          if (dr.age >= dr.life) { drops.splice(i, 1); continue; }
          dr.x += dr.vx * dt; dr.y += (dr.vy + 34 * dr.age) * dt;
          pset(d, n, dr.x, dr.y, dr.age < dr.life * 0.5 ? WHITE : NEON.band1);
        }
      };
    }

    // ---- 3. Bioluminescent ----
    const glowK = R.pick(['Abyssal Cyan', 'Moonlight Violet', 'Lantern Gold']);
    const skyK = R.pick(['Starry Mirror', 'Crescent Moon', 'Aurora Mist']);
    const floraK = R.pick(['Glow Lotuses', 'Crystal Reeds', 'Hanging Spores']);
    T(g, 'Glow', glowK); T(g, 'Sky', skyK); T(g, 'Flora', floraK);

    const GLW = {
      'Abyssal Cyan': ramp(['#103c52', '#1c7894', '#38c4dc', '#88f0fc', '#e2fcff']),
      'Moonlight Violet': ramp(['#2c1452', '#5c2896', '#9e54dc', '#d898fc', '#f8dcff']),
      'Lantern Gold': ramp(['#522410', '#9c4c18', '#e6942e', '#ffd468', '#fff6cc']),
    }[glowK];
    const SKY = ramp(['#070a18', '#0c1228', '#141d3c', '#1e2c54']);
    const SIL = hx('#090d1e');
    const wl = R.sign(), E0 = R.int(15, 19);

    const bg = new Uint32Array(n * n), gb = { n, d: bg };
    K.bands(gb, 0, E0, SKY);
    if (skyK === 'Crescent Moon') {
      const mx = wl < 0 ? 35 : 15, my = 7;
      K.glow(gb, mx, my, 12, GLW[2], 3, 0.35);
      K.ell(gb, mx, my, 3.6, 3.6, GLW[4]); K.ell(gb, mx + 1.4, my - 0.6, 3, 3, SKY[1]);
    } else if (skyK === 'Aurora Mist') {
      for (let x = 0; x < n; x++) {
        const ay = 6 + Math.round(3 * Math.sin(x * 0.16 + seed));
        for (let dy = -3; dy <= 4; dy++) pmix(bg, n, x, ay + dy, GLW[2], 0.4 * (1 - Math.abs(dy) / 5));
      }
    }
    // Silhouetted nocturnal bank & arched bridge
    for (let x = 0; x < n; x++) {
      const th = E0 - 3 - Math.round(2.5 * Math.sin(x * 0.22 + seed) + 1.5 * Math.cos(x * 0.45));
      for (let y = th; y < E0; y++) bg[y * n + x] = SIL;
    }
    const bx = wl < 0 ? 32 : 18;
    for (let x = bx - 8; x <= bx + 8; x++) {
      const ay = E0 - 2 - Math.round(2.5 * Math.sin(Math.PI * cl((x - (bx - 8)) / 16, 0, 1)));
      pset(bg, n, x, ay, GLW[1]); pset(bg, n, x, ay + 1, SIL);
    }
    // Mirror sky softly into dark starry pond
    for (let y = E0; y < n; y++) for (let x = 0; x < n; x++) {
      const my = 2 * E0 - 1 - y;
      bg[y * n + x] = my >= 0 ? mix(bg[my * n + x], SKY[0], 0.5) : SKY[0];
    }

    const stars = [];
    for (let k = 0; k < 22; k++) stars.push({ x: R.int(1, n - 2), y: R.int(1, E0 - 3), ph: R.range(0, TAU) });
    const vines = [];
    const wx = wl < 0 ? 1 : n - 2;
    for (let k = 0; k < 6; k++) vines.push({ x: wx - wl * (1 + k * 2.8), len: R.int(14, 24), ph: R.range(0, TAU) });

    const cy = E0 + 16, nKids = R.int(3, 5), ph0 = (R.bool() ? R.range(1.85, 2.1) : R.range(5.0, 5.25)) - 0.35;
    const path = tau => { const a = ph0 + tau * 0.11; return [n / 2 + 25 * Math.cos(a), cy + 6 * Math.sin(a), -Math.sin(a)]; };
    const feeder = { x: wl < 0 ? 14 : 36, y: n - 6, face: -wl, target: null };
    const waves = [], spores = [];

    const drawBioDuck = (spr, x, y, flip) => {
      const x0 = Math.round(x - spr.w / 2), y0 = Math.round(y) - spr.h + 1;
      for (let r = 0; r < spr.h; r++) for (let q = 0; q < spr.w; q++) {
        const qq = flip ? spr.w - 1 - q : q, ch = spr.c[r * spr.w + qq]; if (!ch || ch === 46) continue;
        const c = ch === 75 || ch === 107 ? GLW[4] : ch === 101 ? SIL : ch === 87 ? GLW[4] : ch === 98 ? GLW[2] : (r < 3 ? GLW[4] : GLW[3]);
        pset(d, n, x0 + q, y0 + r, c);
      }
      // Glowing reflection under water
      for (let q = 2; q < spr.w - 2; q++) pmix(d, n, x0 + q, Math.round(y) + 1, GLW[2], 0.65);
    };

    return (t, dt) => {
      for (const tp of g.input.taps()) {
        const tx = cl(tp.x * n, 3, n - 3), ty = cl(tp.y * n, E0 + 2, n - 3);
        feeder.target = { x: tx, y: ty };
        waves.push({ x: tx, y: ty, age: 0, life: 1.7 });
        for (let k = 0; k < 10; k++) spores.push({ x: tx, y: ty, vx: (K.hash(pSeq++, k, seed) - 0.5) * 14, vy: -5 - K.hash(pSeq++, k + 5, seed) * 8, age: 0, life: 1.4 });
      }
      if (g.input.down && g.input.inside) {
        const px = cl(g.input.x * n, 3, n - 3), py = cl(g.input.y * n, E0 + 2, n - 3);
        feeder.target = { x: px, y: py };
        if (waves.length < 10 && (pSeq & 1)) waves.push({ x: px, y: py, age: 0, life: 1.1 });
        if (spores.length < 28) spores.push({ x: px, y: py, vx: (K.hash(pSeq++, 1, seed) - 0.5) * 6, vy: -6, age: 0, life: 1.0 });
        pSeq++;
      }
      if (feeder.target) {
        const dx = feeder.target.x - feeder.x, dy = feeder.target.y - feeder.y, dd = Math.hypot(dx, dy);
        if (dd > 1.5) { const v = Math.min(dd, 10 * dt); feeder.x += dx / dd * v; feeder.y += dy / dd * v; if (Math.abs(dx) > 0.4) feeder.face = Math.sign(dx); }
        else feeder.target = null;
      }

      d.set(bg);
      // Twinkling stars + mirrored pond stars
      for (const st of stars) {
        if (Math.sin(t * 2.5 + st.ph) > -0.15) {
          pset(d, n, st.x, st.y, GLW[4]);
          pmix(d, n, st.x, 2 * E0 - 1 - st.y, GLW[3], 0.5);
        }
      }
      // Bioluminescent plankton wake ribbons behind mother & ducklings
      for (let k = 1; k <= 16; k++) {
        const p = path(t - k * 0.5), a = 0.88 * (1 - k / 17);
        pmix(d, n, p[0], p[1] + 1, k < 7 ? GLW[3] : GLW[2], a);
        pmix(d, n, p[0] + 1, p[1] + 1, GLW[2], a * 0.72);
        if (k < 10) pmix(d, n, p[0], p[1] + 2, GLW[1], a * 0.55);
      }
      // Expanding bioluminescent splash rings
      for (let i = waves.length - 1; i >= 0; i--) {
        const wv = waves[i]; wv.age += dt;
        if (wv.age >= wv.life) { waves.splice(i, 1); continue; }
        const a = 1 - wv.age / wv.life, rx = 2.5 + wv.age * 10, ry = rx * 0.35;
        for (let k = 0; k < 22; k++) pmix(d, n, wv.x + Math.cos(k * TAU / 22) * rx, wv.y + Math.sin(k * TAU / 22) * ry, a > 0.5 ? GLW[4] : GLW[3], a * 0.85);
      }
      // Flora: Glow Lotuses / Crystal Reeds / Hanging Spores
      if (floraK === 'Glow Lotuses') {
        for (const [lx, ly] of [[12, E0 + 10], [38, E0 + 14], [22, n - 5]]) {
          K.ell(g, lx, ly + 1, 3, 1.3, GLW[1]);
          pset(d, n, lx - 1, ly, GLW[3]); pset(d, n, lx, ly - 1, GLW[4]); pset(d, n, lx + 1, ly, GLW[3]);
        }
      } else if (floraK === 'Crystal Reeds') {
        const rx0 = wl < 0 ? n - 10 : 2;
        for (let k = 0; k < 5; k++) {
          const rx = rx0 + k * 2, rh = 8 + (k % 3) * 4;
          for (let j = 0; j < rh; j++) pset(d, n, rx, n - 1 - j, j > rh - 3 ? GLW[4] : j > rh - 6 ? GLW[3] : GLW[1]);
        }
      }

      // Luminous ducks
      const pm = path(t);
      drawBioDuck(DUCK, pm[0], pm[1], pm[2] < 0);
      for (let k = 1; k <= nKids; k++) { const pk = path(t - k * 2.8); drawBioDuck(DUCKLING, pk[0], pk[1], pk[2] < 0); }
      drawBioDuck(DUCK, feeder.x, feeder.y, feeder.face < 0);

      // Hanging glowing willow vines
      for (const vn of vines) {
        for (let j = 0; j < vn.len; j++) {
          const sw = Math.sin(t * 1.4 + vn.ph + j * 0.14) * (j / vn.len) * 2;
          const x = Math.round(vn.x + sw), y = j;
          pset(d, n, x, y, j === vn.len - 1 || (j % 4 === 0) ? GLW[4] : GLW[2]);
        }
      }
      // Drifting glowing spores
      if (floraK === 'Hanging Spores') for (let k = 0; k < 10; k++) {
        const sx = (K.hash(k, 1, seed) * n + Math.sin(t + k) * 3 + n) % n, sy = (n - ((t * 4 + k * 6) % n));
        pset(d, n, sx, sy, GLW[4]);
      }
      for (let i = spores.length - 1; i >= 0; i--) {
        const sp = spores[i]; sp.age += dt;
        if (sp.age >= sp.life) { spores.splice(i, 1); continue; }
        sp.x += sp.vx * dt; sp.y += sp.vy * dt;
        pset(d, n, sp.x, sp.y, sp.age < sp.life * 0.5 ? GLW[4] : GLW[3]);
      }
    };
  }

  add({
    name: 'Duck Pond', countTraits: ["Mother","Ducklings","Bridge","Rare Find"], seed: 0, sizes: [50], fps: 12,
    interactive: 'Tap the water to toss bread crumbs and splash rings (or tap the willow to shake leaves); hold and drag to ripple the pond and lure the ducks.',
    recipe: 'A village duck pond with a willow or blossom bough trailing its fronds, reeds in the near corner, and a wooden footbridge, stone arch, stepping stones or landing pier at the far bank. A mother duck or swan leads her ducklings in a loop while a drake tips up for bread. Tap to toss bread; hold and drag to ripple the pond.',
    make(R, U, g) {
      const leg = legOf(g, 'Duck Pond', ['Holo-Vector Pond', 'Quicksilver Pond', 'Bioluminescent']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');
      if (leg) return makePondLeg(leg, g);
      const rf = rareOf(g, 'Duck Pond', 'Golden Duckling', 'Kingfisher');
      T(g, 'Rare Find', rf.label);

      const { n, d } = g, seed = R.int(1, 999);
      const lightK = g.home ? 'Summer' : wpick(R, [['Summer', 26], ['Morning', 20], ['Evening', 20], ['Autumn', 20], ['Blossom', 14]]), L = POND_LIGHT[lightK];
      const duckK = g.home ? 'White' : wpick(R, [['White', 32], ['Brown', 24], ['Mallard', 22], ['Mandarin', 12], ['Swan', 10]]);
      const nKids = g.home ? 5 : R.int(3, 6);
      const bridgeK = g.home ? 'Wooden' : wpick(R, [['Wooden', 40], ['Stone', 30], ['Stepping', 16], ['Pier', 14]]);
      const lifeK = g.home ? 'Lily Pads' : wpick(R, [['Lily Pads', 34], ['Dragonflies', 24], ['Koi Flash', 18], ['Pond Frog', 14], ['Fireflies', 10]]);
      T(g, 'Mother', duckK); T(g, 'Ducklings', nKids); T(g, 'Light', lightK); T(g, 'Bridge', bridgeK); T(g, 'Pond Life', lifeK);

      const wl = g.home ? -1 : R.sign();
      const E0 = g.home ? 16 : R.int(14, 19);
      const sunX = wl < 0 ? R.range(30, 42) : R.range(8, 20), sunY = lightK === 'Summer' || lightK === 'Blossom' ? -6 : E0 - 8;
      const lit = sunX > 25 ? 1 : -1;

      const treeRaw = L.autumn ? ramp(['#3a1e18', '#68301e', '#9e4c24', '#cc7630', '#eea848'])
        : L.blossom ? ramp(['#1a3428', '#2a5038', '#427048', '#6c9658', '#a0be74'])
        : ramp(['#142a1e', '#1e3e26', '#2c5630', '#44723a', '#64903e']);
      const wilRaw = L.autumn ? ramp(['#522e16', '#86501e', '#be7e2c', '#e6b244', '#fae084'])
        : L.blossom ? ramp(['#6a344e', '#9e5070', '#d07898', '#f0aac2', '#fce0ea'])
        : ramp(['#2a4a1e', '#3e6a26', '#5e8e30', '#88b042', '#b4d064']);
      const tree = under(treeRaw, L), bank = under(L.autumn ? ramp(['#4a4424', '#6c622c', '#92823a', '#baaa54']) : ramp(['#2e5a28', '#427430', '#5e903a', '#80ac4c']), L);
      const willow = under(wilRaw, L), bark = under(ramp(['#2a1e18', '#46342a', '#6a5240', '#8e7458']), L);
      const reed = under(ramp(['#2a3e1e', '#40602a', '#5e8436', '#88a84a']), L), cat = under(ramp(['#3a2216', '#5e3a22', '#845634']), L);
      const ink = mix(L.amb, hx('#0c0a14'), 0.55);

      const sc = new Uint32Array(n * n), gs = { n, d: sc };
      K.bands(gs, 0, E0 - 4, L.sky);
      K.glow(gs, sunX, sunY, lightK === 'Summer' || lightK === 'Blossom' ? 30 : 20, L.glow, 4, lightK === 'Summer' ? 0.3 : 0.55);
      if (lightK !== 'Summer' && lightK !== 'Blossom') { K.ell(gs, sunX, sunY, 2.6, 2.6, mix(L.glow, WHITE, 0.4)); K.ell(gs, sunX - 0.3, sunY - 0.3, 1.6, 1.6, WHITE); }
      const top = new Int16Array(n);
      for (let x = 0; x < n; x++) top[x] = Math.round(E0 - 7 - 2.2 * Math.sin(x * 0.35 + seed) - 1.6 * Math.sin(x * 0.13 + seed * 0.3) - (K.hash(x >> 1, 2, seed) < 0.3 ? 1 : 0));
      for (let x = 0; x < n; x++) for (let y = Math.max(0, top[x]); y < E0; y++) {
        const k = y - top[x], fl = (x + 0.5 - sunX) * lit < 0;
        sc[y * n + x] = mix(k === 0 ? tree[3] : k < 2 && fl ? tree[4] : K.hash(x >> 1, (y + (x & 2)) >> 1, seed) < 0.3 ? tree[1] : k > 4 ? tree[1] : tree[2], L.haze, 0.28);
      }
      for (let x = 0; x < n; x++) for (let y = E0 - 3; y < E0; y++) sc[y * n + x] = y === E0 - 3 ? bank[3] : y === E0 - 1 ? bank[0] : K.hash(x, y, seed) < 0.3 ? bank[1] : bank[2];

      // Bridge / Stepping Stones / Pier at far bank
      const span = g.home ? 18 : R.int(14, 20), bxc = Math.round(wl < 0 ? R.range(26, 36) : R.range(14, 24)), bx0 = bxc - (span >> 1), bx1 = bx0 + span;
      const deck = x => E0 - 4 - Math.round((bridgeK === 'Stone' ? 1.5 : 2.8) * Math.sin(Math.PI * cl((x + 0.5 - bx0) / span, 0, 1)));
      const wood = under(ramp(['#3a2618', '#5e4028', '#86603c', '#ae8656', '#d0aa74']), L);
      const stone = under(ramp(['#3e3a44', '#5e5a62', '#827c80', '#a69e9a', '#c8c0b6']), L);

      if (bridgeK === 'Wooden' || bridgeK === 'Stone') {
        for (let x = bx0 + 2; x < bx1 - 2; x++) for (let y = E0 - 4; y < E0; y++) sc[y * n + x] = y === E0 - 4 ? bank[1] : y === E0 - 3 ? mix(L.water, ink, 0.3) : mix(L.water, L.sky[3], 0.45);
      }
      if (bridgeK === 'Wooden') {
        for (let x = bx0; x < bx1; x++) {
          const y = deck(x);
          put(gs, x, y, wood[4]); put(gs, x, y + 1, (x & 1) ? wood[1] : wood[2]); put(gs, x, y - 3, wood[3]);
          if ((x - bx0) % 3 === 0 || x === bx1 - 1) { put(gs, x, y - 1, wood[2]); put(gs, x, y - 2, wood[2]); }
        }
        for (const u of [0.04, 0.5, 0.96]) { const x = Math.round(bx0 + u * (span - 1)); for (let y = deck(x) + 2; y < E0; y++) put(gs, x, y, wood[0]); }
      } else if (bridgeK === 'Stone') {
        const aw = span * 0.3, ah = 3;
        for (let x = bx0 - 1; x <= bx1; x++) {
          const ax = (x + 0.5 - bxc) / aw, hole = Math.abs(ax) < 1 ? E0 - Math.round(ah * Math.sqrt(1 - ax * ax)) : E0 + 1;
          for (let y = deck(x) - 1; y < Math.min(E0, hole); y++) {
            const k = y - deck(x);
            let c = k <= 0 ? stone[4] : ((y + (((x + (y >> 1 & 1) * 2) >> 2) & 1)) % 2 === 0 && K.hash(x >> 2, y, seed) < 0.5) ? stone[1] : stone[2];
            if (y === hole - 1) c = stone[1];
            sc[y * n + x] = c;
          }
        }
      } else if (bridgeK === 'Stepping') {
        for (let k = 0; k < 5; k++) {
          const sx = bx0 + 1 + k * 4, sy = E0 - 1 + (k & 1);
          K.ell(gs, sx, sy, 1.8, 0.9, stone[3]); put(gs, sx, sy, stone[4]); put(gs, sx - 1, sy, bank[2]);
        }
      } else {
        // Wooden Pier jutting out into pond
        const pw = 8, px0 = bxc - 4;
        for (let y = E0 - 4; y <= E0 + 1; y++) for (let x = px0; x < px0 + pw; x++) put(gs, x, y, y === E0 + 1 ? wood[0] : (y & 1) ? wood[3] : wood[2]);
        for (const px of [px0, px0 + pw - 1]) { for (let y = E0 - 6; y <= E0 + 2; y++) put(gs, px, y, wood[1]); put(gs, px, E0 - 6, wood[4]); }
      }

      // Willow / blossom crown
      const wx = wl < 0 ? -2 : n + 1, crownR = g.home ? 16 : R.range(13, 18);
      for (let y = E0 - 1; y >= 0; y--) for (let x = wx - 3; x <= wx + 3; x++) if (x >= 0 && x < n) sc[y * n + x] = (x - wx) * lit > 0 ? bark[2] : (x - wx) * lit === 0 ? bark[1] : bark[0];
      K.ell(gs, wx + wl * -2, 1, crownR, 10, (x, y, nx, ny) => {
        const l = nx * lit - ny * 0.8 + (K.hash(x >> 2, y >> 1, seed + 2) - 0.5) * 0.5;
        return l > 0.6 ? willow[3] : l > 0 ? willow[2] : l > -0.6 ? willow[1] : willow[0];
      });
      const fronds = [];
      for (let k = 0; k < 6; k++) {
        const fx = wx - wl * (3 + k * 2.8 + R.range(0, 0.8)), dist = Math.abs(fx - wx) / crownR; if (dist > 1.05) continue;
        const y0 = Math.max(0, Math.round(1 + 10 * Math.sqrt(Math.max(0, 1 - dist * dist)) - 2));
        fronds.push({ x: fx, y0, len: R.range(12, 22) * (1 - dist * 0.35), ph: R.range(0, TAU) });
      }

      // Water reflections (softer blend on Evening so the water reads calm & clear)
      const refl = new Uint32Array(n * n);
      const reflMix = lightK === 'Evening' ? 0.44 : 0.28;
      for (let y = E0; y < n; y++) for (let x = 0; x < n; x++) {
        const my = 2 * E0 - 1 - y, i = y * n + x;
        const base = my >= 0 ? mix(shade(sc[my * n + x], 0.86), L.water, reflMix) : L.deep[Math.min(3, Math.floor(-my / 5))];
        refl[i] = y === E0 ? mix(base, L.glint, 0.35) : base;
      }
      if (lightK !== 'Summer' && lightK !== 'Blossom') for (let y = E0 + 1; y < n; y++) if (K.hash(y, 4, seed) < 0.6) {
        const w = 1 + Math.round(K.hash(y, 5, seed) * 3), x0 = Math.round(sunX - w / 2 + (K.hash(y, 6, seed) - 0.5) * 3);
        for (let x = x0; x < x0 + w; x++) if (x >= 0 && x < n) refl[y * n + x] = mix(refl[y * n + x], L.glint, 0.65 - (y - E0) / n * 0.45);
      }

      // Pond Life precomputed positions
      const pads = [];
      if (lifeK === 'Lily Pads' || lifeK === 'Pond Frog') {
        const pCount = lifeK === 'Pond Frog' ? 3 : 5;
        for (let k = 0; k < pCount; k++) {
          const px = wl < 0 ? R.range(6, 20) + (k % 2) * 20 : R.range(28, 44) - (k % 2) * 20;
          const py = E0 + 6 + k * 5.2 + R.range(-1, 1);
          pads.push({ x: cl(px, 5, n - 6), y: cl(py, E0 + 4, n - 4), r: R.range(2.2, 3.2), bloom: k < 2 && lifeK === 'Lily Pads' });
        }
      }
      const frogPad = lifeK === 'Pond Frog' ? pads[pads.length - 1] : null;
      let frogHop = 0;
      const koiList = [];
      if (lifeK === 'Koi Flash') for (let k = 0; k < 2; k++) koiList.push({ x: 15 + k * 20, y: E0 + 12 + k * 11, ph: R.range(0, TAU), sp: k ? -0.5 : 0.6 });
      const dflies = [];
      if (lifeK === 'Dragonflies') for (let k = 0; k < 2; k++) dflies.push({ x: 20 + k * 14, y: E0 + 5 + k * 9, ph: R.range(0, TAU) });
      const fflies = [];
      if (lifeK === 'Fireflies') for (let k = 0; k < 9; k++) fflies.push({ x: R.range(3, n - 3), y: R.range(4, n - 4), ph: R.range(0, TAU) });
      const driftLeaves = [];
      if (L.autumn || L.blossom) for (let k = 0; k < 7; k++) driftLeaves.push({ x: R.range(3, n - 3), y: R.range(E0 + 3, n - 3), sp: R.range(1.2, 2.5), c: L.blossom ? willow[4] : willow[3] });

      const reeds = [];
      for (let k = 0; k < 11; k++) { const x = wl < 0 ? R.range(n - 12, n + 1) : R.range(-1, 12); reeds.push({ x, h: R.range(9, 22), ph: R.range(0, TAU), bend: R.bool(0.3) ? -wl : 0, cat: R.bool(0.3) }); }
      reeds.sort((a, b) => a.h - b.h);

      const cy = E0 + (g.home ? 17 : R.range(14, 19)), Ay = g.home ? 7 : R.range(5.5, 8), Ax = 31, spd = 2, w0 = spd / 22;
      const ph0 = (g.home ? 5.2 : R.bool() ? R.range(1.85, 2.2) : R.range(5, 5.35)) - 3 * spd / 22;
      const path = tau => { const a = ph0 + w0 * tau + 0.15 * Math.sin(w0 * tau * 2.3); return [n / 2 + Ax * Math.cos(a), cy + Ay * Math.sin(a), -Math.sin(a)]; };
      const lag = 3.4;
      const M = DUCKS[duckK], Kd = KIDS[M.kids], F = DUCKS[duckK === 'White' && !g.home && R.bool(0.3) ? 'White' : 'Drake'];
      const MSPR = M.swan ? SWAN : DUCK;
      const bodyCol = (D, ch, r, h) => {
        const B = under(D.body, L), Hd = D.head ? under(D.head, L) : B.slice(1);
        if (ch === 72 || ch === 104) return r === 0 ? Hd[2] : Hd[1];
        if (ch === 101) return ink;
        if (ch === 75 || ch === 107) return under([D.bill], L)[0];
        if (ch === 82) return D.breast ? under([hx('#f4f2ec')], L)[0] : Hd[1];
        if (ch === 84 || ch === 116) return D.tail ? under([D.tail], L)[0] : B[1];
        if (ch === 87) return r === 6 ? B[2] : B[1];
        if (ch === 98) return B[0];
        return r <= h - 4 ? B[3] : B[2];
      };
      const cmap = (D, s) => { const m = new Map(); for (let r = 0; r < s.h; r++) for (let q = 0; q < s.w; q++) { const ch = s.c[r * s.w + q]; if (ch && ch !== 46) m.set(r * 256 + ch, bodyCol(D, ch, r, s.h)); } return m; };
      const mapM = cmap(M, MSPR), mapK = cmap(Kd, DUCKLING), mapF = cmap(F, DUCK), mapT = [cmap(F, TIPUP[0]), cmap(F, TIPUP[1])];
      if (M.breast) for (const r of [5, 6, 7]) for (const q of [10, 11, 12]) if (MSPR.c[r * MSPR.w + q] === 66) mapM.set(r * 256 + 66 + 1000 * q, under([M.breast], L)[0]);
      if (F.breast) for (const r of [5, 6, 7]) for (const q of [10, 11, 12]) if (DUCK.c[r * DUCK.w + q] === 66) mapF.set(r * 256 + 66 + 1000 * q, under([F.breast], L)[0]);
      const breadC1 = under([hx('#f4e2b8')], L)[0], breadC2 = under([hx('#c89a5a')], L)[0];
      const padC1 = under([hx('#245a2e')], L)[0], padC2 = under([hx('#3e8442')], L)[0], bloomC = under([hx('#f8b6cc')], L)[0];
      const ripC = mix(L.glint, L.water, 0.25);

      const streak = (x0, x1, y, a) => { if (y < E0 || y >= n) return; for (let x = Math.max(0, Math.round(x0)); x <= Math.min(n - 1, Math.round(x1)); x++) { const i = y * n + x; d[i] = mix(d[i], ripC, a); } };
      const swim = (s, map, x, y, flip, breast, noInk) => {
        const x0 = Math.round(x - s.w / 2), y0 = Math.round(y) - s.h + 1;
        for (let r = 0; r < s.h - 1 && r < 4; r++) {
          const ry = Math.round(y) + 1 + r, rr = s.h - 2 - r; if (ry >= n) break;
          for (let q = 0; q < s.w; q++) { const ch = s.c[rr * s.w + (flip ? s.w - 1 - q : q)]; if (!ch || ch === 46) continue; const xx = x0 + q; if (xx < 0 || xx >= n) continue; const i = ry * n + xx; d[i] = mix(d[i], shade(map.get(rr * 256 + ch) || ink, 0.75), 0.55 - r * 0.12); }
        }
        for (let r = 0; r < s.h; r++) for (let q = 0; q < s.w; q++) {
          const qq = flip ? s.w - 1 - q : q, ch = s.c[r * s.w + qq]; if (!ch || ch === 46) continue;
          put(g, x0 + q, y0 + r, (breast && breast.get(r * 256 + ch + 1000 * qq)) || map.get(r * 256 + ch));
        }
        if (!noInk) for (let r = 0; r < s.h - 1; r++) for (let q = -1; q <= s.w; q++) {
          const qq = flip ? s.w - 1 - q : q, at = (a, b) => a >= 0 && a < s.w && b >= 0 && b < s.h && s.c[b * s.w + a] && s.c[b * s.w + a] !== 46;
          if (at(qq, r)) continue;
          if (at(qq - 1, r) || at(qq + 1, r) || at(qq, r - 1) || at(qq, r + 1)) put(g, x0 + q, y0 + r, ink);
        }
      };
      const wake = (tau, big) => {
        for (let k = 1; k <= 5; k++) {
          const p = path(tau - k * 0.45), a = 0.75 - k * 0.12, sp = Math.round(k * (big ? 0.55 : 0.4)), hw = 1 + (big ? 1 : 0);
          streak(p[0] - hw, p[0] + hw, Math.round(p[1]) + 1 + sp, a);
          if (sp > 0) streak(p[0] - hw + 1, p[0] + hw - 1, Math.round(p[1]) - sp + 1, a * 0.7);
        }
      };

      const home = { x: wl < 0 ? R.range(9, 17) : R.range(33, 41), y: n - R.range(3, 5) };
      const fd = { x: home.x, y: home.y, face: -wl, tipT: -9 };
      const crumbs = [], rings = [], drops = [], falling = [];
      const W = gusts(R);
      let pSeq = 1, dragLure = null;

      return (t, dt) => {
        for (const tp of g.input.taps()) {
          const tx = cl(tp.x * n, 3, n - 3), ty = tp.y * n;
          if (ty < E0) {
            // Tap willow/sky to shake leaves/petals down onto the pond!
            for (let k = 0; k < 6; k++) falling.push({ x: tx + (K.hash(pSeq++, k, seed) - 0.5) * 8, y: ty, vx: (K.hash(pSeq++, k + 3, seed) - 0.5) * 6, vy: 5 + K.hash(pSeq++, k + 7, seed) * 5, targetY: cl(E0 + 5 + K.hash(pSeq++, k + 9, seed) * 20, E0 + 3, n - 3), c: willow[4] });
          } else {
            const by = cl(ty, E0 + 3, n - 3);
            crumbs.push({ x: tx, y: by }); if (crumbs.length > 4) crumbs.shift();
            rings.push({ x: tx, y: by, t0: t });
            for (let k = 0; k < 5; k++) drops.push({ x: tx, y: by, vx: (K.hash(pSeq++, k, seed) - 0.5) * 14, vy: -8 - K.hash(pSeq++, k + 3, seed) * 6, age: 0, life: 0.45 });
            if (frogPad && Math.hypot(tx - frogPad.x, by - frogPad.y) < 10) frogHop = 1.0;
          }
        }
        dragLure = null;
        if (g.input.down && g.input.inside) {
          const px = cl(g.input.x * n, 3, n - 3), py = cl(g.input.y * n, E0 + 3, n - 3);
          dragLure = { x: px, y: py };
          if (rings.length < 10 && (pSeq & 1)) rings.push({ x: px, y: py, t0: t });
          pSeq++;
        }
        frogHop = Math.max(0, frogHop - dt * 2.5);
        const gust = W.at(t);

        d.set(sc.subarray(0, E0 * n));
        const t3 = (t * 3) | 0, t2 = (t * 2) | 0;
        for (let y = E0; y < n; y++) {
          const wob = ((y * 7 + t3) % 9 === 0) ? 1 : ((y * 5 + t2) % 11 === 0) ? -1 : 0;
          for (let x = 0; x < n; x++) d[y * n + x] = refl[y * n + cl(x + wob, 0, n - 1)];
          if (y > E0 + 1 && K.hash(y, 8, seed) < 0.35) { const gx = Math.floor((K.hash(y, 9, seed) * n + t * (0.6 + K.hash(y, 10, seed))) % (n + 6)) - 3; streak(gx, gx + 1 + (y > 34 ? 1 : 0), y, 0.3); }
        }

        // Underwater Koi Flash
        for (const k of koiList) {
          const a = t * k.sp + k.ph;
          const kx = (dragLure ? k.x * 0.65 + dragLure.x * 0.35 : k.x) + Math.cos(a) * 8;
          const ky = (dragLure ? k.y * 0.65 + dragLure.y * 0.35 : k.y) + Math.sin(a) * 3;
          for (let s0 = 0; s0 < 4; s0++) {
            const sa = a - s0 * 0.18 * Math.sign(k.sp);
            pmix(d, n, (dragLure ? k.x * 0.65 + dragLure.x * 0.35 : k.x) + Math.cos(sa) * 8, (dragLure ? k.y * 0.65 + dragLure.y * 0.35 : k.y) + Math.sin(sa) * 3, s0 < 2 ? hx('#f29238') : hx('#c84824'), 0.65 - s0 * 0.1);
          }
        }
        // Floating Lily Pads & Pond Frog
        for (const pd of pads) {
          const bob = Math.sin(t * 1.8 + pd.x) * 0.5;
          K.ell(g, pd.x, pd.y + bob, pd.r, pd.r * 0.45, (x, y) => (x > pd.x + 1 && Math.abs(y - (pd.y + bob)) < 0.6 ? 0 : y < pd.y + bob ? padC2 : padC1));
          if (pd.bloom) { pset(d, n, pd.x, pd.y - 1 + bob, bloomC); pset(d, n, pd.x - 1, pd.y + bob, bloomC); pset(d, n, pd.x + 1, pd.y + bob, WHITE); }
        }
        if (frogPad) {
          const fy = frogPad.y - 1 - Math.round(Math.sin(frogHop * Math.PI) * 5);
          pset(d, n, frogPad.x, fy, hx('#4e9a3c')); pset(d, n, frogPad.x + 1, fy, hx('#34742a')); pset(d, n, frogPad.x, fy - 1, hx('#e8dc70'));
        }
        // Floating autumn leaves / blossom petals
        for (const lf of driftLeaves) {
          const lx = ((lf.x + t * lf.sp * -wl) % n + n) % n;
          pset(d, n, lx, lf.y + Math.sin(t * 2 + lf.x) * 0.5, lf.c);
        }

        // Feeder duck AI: chases nearest bread crumb or dragLure, tips up when eating
        let tipping = false;
        const goal = dragLure || (crumbs.length ? crumbs[0] : null);
        if (goal) {
          const dx = goal.x - fd.x, dy = goal.y - fd.y, dd = Math.hypot(dx, dy);
          if (dd > 1.4) { const v = Math.min(dd, (dragLure ? 8 : 5.5) * dt); fd.x += dx / dd * v; fd.y += dy / dd * v; if (Math.abs(dx) > 0.5) fd.face = Math.sign(dx); }
          else if (!dragLure && crumbs.length) { fd.tipT = t; crumbs.shift(); rings.push({ x: fd.x, y: fd.y, t0: t }); }
        } else {
          const k = Math.floor(t / 9), f = t / 9 - k;
          if (f > 0.45 && f < 0.75) { if (t - fd.tipT > 3) { fd.tipT = t; rings.push({ x: fd.x, y: fd.y, t0: t }); } }
          else {
            const tx = home.x + (K.hash(k, 1, seed) - 0.5) * 10, ty = home.y + (K.hash(k, 2, seed) - 0.5) * 3, dx = tx - fd.x, dy = ty - fd.y, dd = Math.hypot(dx, dy);
            if (dd > 0.6 && t - fd.tipT > 2.8) { const v = Math.min(dd, 1.1 * dt); fd.x += dx / dd * v; fd.y += dy / dd * v; if (Math.abs(dx) > 0.8) fd.face = Math.sign(dx); }
          }
        }
        tipping = t - fd.tipT < 2.6 && t >= fd.tipT;

        // Ripples & bread crumbs
        for (let j = rings.length - 1; j >= 0; j--) {
          const r = rings[j], a = (t - r.t0) / 2.2; if (a > 1) { rings.splice(j, 1); continue; }
          const rx = 3 + a * 9, ry = rx * 0.32;
          for (const sg of [-1, 1]) streak(r.x - rx * 0.6, r.x + rx * 0.6, Math.round(r.y + sg * ry) + 1, 0.85 * (1 - a));
          streak(r.x - rx, r.x - rx * 0.7, Math.round(r.y) + 1, 0.75 * (1 - a)); streak(r.x + rx * 0.7, r.x + rx, Math.round(r.y) + 1, 0.75 * (1 - a));
        }
        for (const b of crumbs) { put(g, b.x, b.y, breadC1); put(g, b.x + 1, b.y, breadC2); put(g, b.x - 1, b.y + 1, breadC1); }

        // Swimmers sorted back-to-front
        const list = [];
        list.push({ y: path(t)[1], f: () => { const p = path(t); wake(t, true); swim(MSPR, mapM, p[0], p[1] + Math.round(Math.sin(t * 2) * 0.4), p[2] < 0, M.breast ? mapM : null); } });
        for (let k = 1; k <= nKids; k++) {
          const tk = t - k * lag - (k > 2 ? 0.6 : 0), p = path(tk), bob = Math.round(Math.sin(t * 4 + k * 1.7) * 0.5);
          list.push({ y: p[1], f: () => { wake(tk, false); swim(DUCKLING, mapK, p[0] + (p[2] < 0 ? -1 : 1) * Math.sin(t * 1.3 + k) * 0.6, p[1] + bob, p[2] < 0, null, true); } });
        }
        list.push({ y: fd.y, f: () => { if (tipping) swim(TIPUP[((t * 6) | 0) & 1], mapT[((t * 6) | 0) & 1], fd.x, fd.y, false); else swim(DUCK, mapF, fd.x, fd.y + Math.round(Math.sin(t * 1.7) * 0.4), fd.face < 0, F.breast ? mapF : null); } });
        list.sort((a, b) => a.y - b.y);
        for (const s of list) s.f();

        // Splash droplets & shaken willow leaves
        for (let i = drops.length - 1; i >= 0; i--) {
          const dr = drops[i]; dr.age += dt;
          if (dr.age >= dr.life) { drops.splice(i, 1); continue; }
          dr.x += dr.vx * dt; dr.y += (dr.vy + 34 * dr.age) * dt;
          pset(d, n, dr.x, dr.y, L.glint);
        }
        for (let i = falling.length - 1; i >= 0; i--) {
          const fl = falling[i];
          fl.x += (fl.vx + Math.sin(t * 5 + i) * 3) * dt; fl.y += fl.vy * dt;
          if (fl.y >= fl.targetY) { rings.push({ x: fl.x, y: fl.y, t0: t }); falling.splice(i, 1); continue; }
          pset(d, n, fl.x, fl.y, fl.c);
        }

        // Willow fronds (organic tapering clusters)
        for (const fr of fronds) {
          const len = Math.round(fr.len);
          for (let j = 0; j < len; j++) {
            const f = j / fr.len, sw = (0.7 + gust * 1.5) * Math.sin(t * 1.1 + fr.ph + j * 0.12) * f * f * 1.5 + gust * f * f * 1.8 * -wl;
            const x = Math.round(fr.x + sw), y = fr.y0 + j, clst = (j + Math.round(fr.ph * 4)) % 3;
            put(g, x, y, clst === 0 ? willow[2] : willow[4]);
            if (j < len - 2 && clst !== 2) put(g, x + (clst ? 1 : -1), y, willow[3]);
          }
        }
        // Reeds & bulrushes
        for (const rd of reeds) {
          const hh = Math.round(rd.h);
          for (let j = 0; j < hh; j++) {
            const f = j / rd.h, x = Math.round(rd.x + (0.4 + gust * 0.9) * Math.sin(t * 1.6 + rd.ph) * f * f * 1.4 + rd.bend * f * f * f * 4), y = n - 1 - j;
            put(g, x, y, (x - rd.x) * lit > 0 || j > hh - 3 ? reed[3] : j & 1 ? reed[1] : reed[2]);
            if (rd.cat && j >= hh - 5 && j < hh - 1) { put(g, x, y, j === hh - 2 ? cat[2] : cat[1]); put(g, x + 1, y, cat[0]); }
          }
        }
        // Darting Dragonflies & Fireflies
        for (const df of dflies) {
          const dx = df.x + Math.sin(t * 1.9 + df.ph) * 8 + Math.cos(t * 4.3 + df.ph) * 2;
          const dy = df.y + Math.cos(t * 2.3 + df.ph) * 3;
          pset(d, n, dx, dy, hx('#3aa8d8')); pset(d, n, dx + 1, dy, hx('#1c5a8a'));
          if (((t * 12) | 0) & 1) { pset(d, n, dx, dy - 1, WHITE); pset(d, n, dx, dy + 1, WHITE); }
        }
        for (const ff of fflies) if (Math.sin(t * 3.6 + ff.ph) > 0.1) pset(d, n, ff.x + Math.sin(t + ff.ph) * 2, ff.y + Math.cos(t * 1.3 + ff.ph) * 2, hx('#ffe27a'));
        // Sub-legendary Rare Find overlays for Duck Pond
        if (rf.tier === 1) {
          // Rare · Golden Duckling swimming right behind mother duck with shimmering golden wake
          const gp = path(t - lag * 0.62);
          const gx = Math.round(gp[0]), gy = Math.round(gp[1] + Math.sin(t * 4.2) * 0.5);
          const dir = gp[2] < 0 ? -1 : 1;
          const g0 = hx('#c68616'), g1 = hx('#f4c430'), g2 = hx('#fff498');
          pset(d, n, gx - dir, gy, g0); pset(d, n, gx, gy, g1); pset(d, n, gx + dir, gy, g1);
          pset(d, n, gx - dir, gy - 1, g1); pset(d, n, gx, gy - 1, g2); pset(d, n, gx + dir, gy - 1, g2);
          pset(d, n, gx + dir, gy - 2, g2); pset(d, n, gx + dir * 2, gy - 1, hx('#e87024'));
          if (Math.sin(t * 7) > 0.2) { pset(d, n, gx - dir * 2, gy - 2, WHITE); pset(d, n, gx, gy - 3, g2); }
        } else if (rf.tier === 2) {
          // Secret · Kingfisher darting & hovering with vivid turquoise wings and amber chest
          const cyc = (t * 0.45) % 1;
          const kx = Math.round(n * 0.5 + Math.cos(t * 1.3) * 14);
          const ky = Math.round(E0 + 3 + (cyc > 0.72 && cyc < 0.88 ? Math.sin((cyc - 0.72) / 0.16 * Math.PI) * 9 : Math.sin(t * 2.8) * 1.6));
          const dir = -Math.sin(t * 1.3) >= 0 ? 1 : -1;
          const flap = Math.sin(t * 14) > 0 ? -1 : 1;
          const kBlue = hx('#1ec8e4'), kDark = hx('#1276a4'), kChest = hx('#f2802c');
          pset(d, n, kx - dir, ky, kDark); pset(d, n, kx, ky, kChest); pset(d, n, kx + dir, ky - 1, kBlue);
          pset(d, n, kx + dir * 2, ky - 1, hx('#161824')); pset(d, n, kx + dir * 3, ky - 1, hx('#303846'));
          pset(d, n, kx - dir, ky + flap, kBlue); pset(d, n, kx - dir * 2, ky + flap * 2, kDark);
          pset(d, n, kx, ky - 1, WHITE);
        }
      };
    },
  });
})();

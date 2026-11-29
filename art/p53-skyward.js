// Daily issue: from collections-replacements/lab/public/js/p53-skyward.js (server/tools/import-daily-issue.mjs), its counted pieces only
// Lab family · Skyward: things that rise into the sky or drift down from it, as chunky pixel art. Each piece has one
// light (a low sun, a rocket's flame, paper lamps, or its legendary world's light) and everything in it is lit by that.
(function () {
  'use strict';
  const Math = window.Math;
  const P = window.Proto, U = P.U, X = U.X, K = U.K4;
  const add = def => P.addPixel(Object.assign({ set: 4, fam: 'Skyward' }, def));
  const T = (g, k, v) => (g.trait ? g.trait(k, v) : v);
  const { mixPk: mix, shade, put, line, rect } = X;
  const hx = K.hx, TAU = Math.PI * 2;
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

  // Vertical gradient through a ramp, dithered only between neighbouring steps.
  function grad(L, y0, y1, ramp) {
    const { n, d } = L, k = ramp.length - 1, span = Math.max(1, y1 - y0);
    for (let y = Math.max(0, y0); y < Math.min(n, y1); y++) {
      const v = (y - y0 + 0.5) / span * (k + 1) - 0.5, b = Math.floor(v), f = v - b;
      for (let x = 0; x < n; x++) d[y * n + x] = ramp[clamp(f > 0.7 && (f - 0.7) / 0.3 > X.dith4(x, y) ? b + 1 : b, 0, k)];
    }
  }
  const step = (v, k) => Math.ceil(clamp(v, 0, 1) * k) / k;

  // Fast bounded commit: outlines and blits only within [x0..x1, y0..y1] and clears that box on L.
  function commitBox(g, L, x0, y0, x1, y1, ink) {
    const { n, d } = g, s = L.d;
    const ax = Math.max(0, Math.floor(x0) - 1), ay = Math.max(0, Math.floor(y0) - 1);
    const bx = Math.min(n - 1, Math.ceil(x1) + 1), by = Math.min(n - 1, Math.ceil(y1) + 1);
    if (ink) {
      for (let y = ay; y <= by; y++) {
        const row = y * n;
        for (let x = ax; x <= bx; x++) {
          const i = row + x;
          if (s[i]) continue;
          if ((x > 0 && s[i - 1]) || (x < n - 1 && s[i + 1]) || (y > 0 && s[i - n]) || (y < n - 1 && s[i + n])) d[i] = ink;
        }
      }
    }
    for (let y = ay; y <= by; y++) {
      const row = y * n;
      for (let x = ax; x <= bx; x++) {
        const i = row + x;
        if (s[i]) { d[i] = s[i]; s[i] = 0; }
      }
    }
  }

  // Crisp 1-cell circle ring (for ripples, heat rings, telemetry pings).
  function ring(g, cx, cy, r, col, aspect = 1) {
    if (r < 0.6) return;
    const steps = Math.max(12, Math.round(r * 7));
    for (let i = 0; i < steps; i++) {
      const a = i / steps * TAU;
      put(g, cx + Math.cos(a) * r, cy + Math.sin(a) * r * aspect, col);
    }
  }

  // Fast stepped halo using squared distance (no Math.hypot/sqrt per pixel).
  function fastGlow(g, cx, cy, r, col, steps = 4, a = 0.6) {
    const { n, d } = g, r2 = r * r, invR2 = 1 / Math.max(0.01, r2);
    const y0 = Math.max(0, Math.floor(cy - r)), y1 = Math.min(n - 1, Math.ceil(cy + r));
    const x0 = Math.max(0, Math.floor(cx - r)), x1 = Math.min(n - 1, Math.ceil(cx + r));
    const cr = col & 255, cg = col >> 8 & 255, cb = col >> 16 & 255;
    for (let y = y0; y <= y1; y++) {
      const dy = y + 0.5 - cy, dy2 = dy * dy, row = y * n;
      for (let x = x0; x <= x1; x++) {
        const dx = x + 0.5 - cx, d2 = dx * dx + dy2;
        if (d2 >= r2) continue;
        const t = 1 - d2 * invR2;
        const k = (Math.ceil(t * steps) / steps) * a;
        const i = row + x, v = d[i], vr = v & 255, vg = v >> 8 & 255, vb = v >> 16 & 255;
        d[i] = (255 << 24 | ((vb + (cb - vb) * k) & 255) << 16 | ((vg + (cg - vg) * k) & 255) << 8 | ((vr + (cr - vr) * k) & 255)) >>> 0;
      }
    }
  }

  const FLAME = [
    ['.o.', 'oyo', 'ywy', '.y.'], ['o..', 'oyo', 'ywy', '.y.'], ['..o', 'oyo', 'ywy', '.y.'],
  ].map(K.spr);

  // ================================================================
  // 1. HOT AIR BALLOONS
  // ================================================================
  const BALLOON_TIMES = {
    Dawn: { sky: pal(['#1f2756', '#353a72', '#5e4f86', '#9c6688', '#d88a86', '#f4b98c']), sun: hx('#fff2cc'), glow: hx('#ffc48a'), sunY: 0.86, amb: hx('#2c2d5c'), key: hx('#ffb27a'), lit: 0.6 },
    Morning: { sky: pal(['#3462b4', '#4b7cc6', '#6696d4', '#86b0de', '#accbe6', '#d6e5ee']), sun: hx('#fffbea'), glow: hx('#fff0c4'), sunY: 0.28, amb: hx('#46689a'), key: hx('#fff0c8'), lit: 0.95 },
    Golden: { sky: pal(['#2c3870', '#544e82', '#8e6678', '#c88462', '#eba858', '#fce098']), sun: hx('#fff6d2'), glow: hx('#ffc868'), sunY: 0.72, amb: hx('#3c3054'), key: hx('#ffbe62'), lit: 0.78 },
    Dusk: { sky: pal(['#1a1844', '#36245e', '#64306c', '#a8405e', '#e0644e', '#f6a050']), sun: hx('#ffe6a8'), glow: hx('#ff9a50'), sunY: 0.84, amb: hx('#2c1f4c'), key: hx('#ff8c58'), lit: 0.55 },
    'Night Glow': { sky: pal(['#080a22', '#0e1436', '#16204c', '#1e2c60', '#2a3c74']), sun: hx('#f4eed6'), glow: hx('#9cb4e6'), sunY: 0.22, amb: hx('#161b40'), key: hx('#ffb65c'), lit: 0.28, night: 1 },
  };
  const ENVELOPES = {
    Circus: ['#e2453a', '#f4c432', '#2f6cc0', '#f4eee2'],
    Candy: ['#ea5c92', '#f6d650', '#3aa8a4', '#f6eee4'],
    Harvest: ['#d4502e', '#2e8a5a', '#f0b032', '#2c4876'],
    Prism: ['#8a4ec0', '#f49a34', '#3aa0dc', '#f6ece0'],
    Royal: ['#a82848', '#e8b63c', '#266e64', '#f2e8d4'],
  };
  const FIELDS = pal(['#4c7c3a', '#6a9c42', '#3a6a46', '#a8a24a', '#d2b052', '#8a6c9c', '#7a5638', '#8ab45a']);

  // ---- Legendaries for Hot Air Balloons
  function makeBalloonLeg(leg, n, d, g) {
    const R = leg.R, s = n / 40, seed = R.int(1, 999);
    const Lr = K.layer(n);
    const windDir = R.bool() ? 1 : -1;
    const sparks = [];
    let rnd = 0;
    const h01 = () => K.hash(rnd++, 31, seed);
    const addSpark = (x, y, vx, vy, life, col) => { if (sparks.length < 70) sparks.push({ x, y, vx, vy, age: 0, life, col }); };

    // ---------- Legendary 0: Starweave Ascent ----------
    if (leg.id === 0) {
      const constell = R.pick(['Starlight Gold', 'Pulsar Cyan', 'Supernova Rose']);
      const rift = R.pick(['Aurora Veil', 'Spiral Nebula', 'Eclipse Halo']);
      const form = R.pick(['Starlight Fleet', 'Zodiac Solo', 'Twin Tether']);
      T(g, 'Constellation', constell); T(g, 'Rift', rift); T(g, 'Formation', form);

      const CON = {
        'Starlight Gold': { void: pal(['#050618', '#0a0c28', '#131640', '#1e2058']), star: pal(['#9e5818', '#e69b28', '#ffd866', '#fff9dc']), neb: pal(['#1c5686', '#38c4c4', '#9452d8']), ink: hx('#06071a') },
        'Pulsar Cyan': { void: pal(['#04081a', '#08112e', '#0e1c48', '#172a62']), star: pal(['#1858a8', '#2eb8f0', '#8ef0ff', '#ecfeff']), neb: pal(['#6c248c', '#cf4ec2', '#426ee8']), ink: hx('#05091c') },
        'Supernova Rose': { void: pal(['#0a0518', '#170b2b', '#271344', '#3a1d5e']), star: pal(['#9c224c', '#e44c7c', '#ff9ec0', '#fff0f6']), neb: pal(['#2070a4', '#5cdce0', '#f09440']), ink: hx('#0a061a') },
      };
      const CN = CON[constell], sky = CN.void, ST = CN.star, NB = CN.neb, ink = CN.ink;
      const H = Math.round(n * 0.72), sunX = n * (windDir > 0 ? 0.74 : 0.26), sunY = H * 0.36;

      const bg = K.layer(n);
      grad(bg, 0, n, sky);
      // Diagonal starlight cosmic rift band baked into bg
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        const diag = ((x / n) * 0.75 + (y / n) * 0.65) - 0.72 + Math.sin(x * 0.11 / s + seed) * 0.08;
        const band = Math.max(0, 1 - Math.abs(diag) * 4.2);
        if (band > 0.08) {
          const wob = Math.sin(x * 0.16 / s - y * 0.12 / s + seed) * 0.5 + 0.5;
          const k = band * (0.45 + 0.55 * wob);
          if (k > 0.22) bg.d[y * n + x] = mix(bg.d[y * n + x], k > 0.66 ? NB[1] : k > 0.42 ? NB[2] : NB[0], k > 0.6 ? 0.44 : 0.24);
        }
      }
      // Deep-space starfield + faint background zodiac web
      const bgNodes = [];
      for (let k = 0; k < 72; k++) {
        const sx = K.hash(k, 1, seed) * n, sy = K.hash(k, 2, seed) * n * 0.94, br = K.hash(k, 3, seed);
        put(bg, sx, sy, br > 0.86 ? ST[3] : br > 0.6 ? ST[2] : mix(sky[3], ST[2], 0.45));
        if (br > 0.91 && bgNodes.length < 7) {
          bgNodes.push([sx, sy]);
          put(bg, sx - 1, sy, ST[1]); put(bg, sx + 1, sy, ST[1]); put(bg, sx, sy - 1, ST[1]); put(bg, sx, sy + 1, ST[1]);
        }
      }
      for (let i = 1; i < bgNodes.length; i++) {
        const a = bgNodes[i - 1], b = bgNodes[i];
        if (Math.hypot(a[0] - b[0], a[1] - b[1]) < n * 0.45) {
          const steps = 14;
          for (let q = 2; q < steps - 1; q += 2) put(bg, a[0] + (b[0] - a[0]) * q / steps, a[1] + (b[1] - a[1]) * q / steps, mix(sky[2], ST[1], 0.45));
        }
      }
      if (rift === 'Spiral Nebula') {
        const pr = 5.2 * s;
        K.glow(bg, sunX, sunY, 13 * s, NB[1], 4, 0.32);
        K.ell(bg, sunX, sunY, pr, pr, (x, y, nx, ny) => nx * -windDir > -0.2 ? mix(NB[1], ST[2], ny < 0 ? 0.45 : 0.15) : sky[1]);
        for (let a = 0; a < 72; a++) {
          const th = a / 72 * TAU, rx0 = Math.cos(th) * pr * 1.9, ry0 = Math.sin(th) * pr * 0.36;
          const xx = sunX + rx0 * 0.92 - ry0 * 0.38, yy = sunY + rx0 * 0.38 + ry0 * 0.92;
          if (Math.sin(th) > -0.15 || Math.hypot(xx - sunX, yy - sunY) > pr) put(bg, xx, yy, a & 1 ? ST[2] : NB[1]);
        }
      } else if (rift === 'Eclipse Halo') {
        K.glow(bg, sunX, sunY, 15 * s, ST[1], 5, 0.42);
        ring(bg, sunX, sunY, 5.2 * s, ST[3]);
        ring(bg, sunX, sunY, 6.2 * s, ST[1]);
        for (let k = 0; k < 8; k++) {
          const a = k / 8 * TAU + 0.3;
          line(bg, sunX + Math.cos(a) * 6.5 * s, sunY + Math.sin(a) * 6.5 * s, sunX + Math.cos(a) * 11 * s, sunY + Math.sin(a) * 11 * s, mix(sky[2], ST[2], 0.5));
        }
        K.ell(bg, sunX, sunY, 4.4 * s, 4.4 * s, ink);
      }
      // Curved star-sea cosmic rift horizon below H
      for (let x = 0; x < n; x++) {
        const curveY = Math.round(H + Math.pow((x - n * 0.5) / (n * 0.5), 2) * 3.5 * s + Math.sin(x * 0.16 / s + seed) * 1.2 * s);
        for (let y = curveY; y < n; y++) {
          const dy = y - curveY;
          bg.d[y * n + x] = dy === 0 ? ST[2] : dy < 2 ? NB[1] : dy < 4 ? NB[0] : mix(sky[0], NB[0], 0.35);
        }
      }

      // Constellation balloon fleet
      let balloons;
      if (form === 'Zodiac Solo') {
        balloons = [
          { id: 0, z: 1.0, r: 7.8 * s, x: n * 0.5, base: H * 0.44, y: 0, vy: 0, ph: R.range(0, TAU), burn: 0.7, cool: 1.8 },
          { id: 1, z: 0.34, r: 2.5 * s, x: n * 0.17, base: H * 0.32, y: 0, vy: 0, ph: R.range(0, TAU), burn: 0, cool: 2.5 },
          { id: 2, z: 0.3, r: 2.2 * s, x: n * 0.84, base: H * 0.54, y: 0, vy: 0, ph: R.range(0, TAU), burn: 0, cool: 3.1 },
        ];
      } else if (form === 'Twin Tether') {
        balloons = [
          { id: 0, z: 0.92, r: 5.8 * s, x: n * 0.32, base: H * 0.42, y: 0, vy: 0, ph: R.range(0, TAU), burn: 0.6, cool: 2.0 },
          { id: 1, z: 0.86, r: 5.2 * s, x: n * 0.68, base: H * 0.52, y: 0, vy: 0, ph: R.range(0, TAU), burn: 0.3, cool: 2.6 },
          { id: 2, z: 0.28, r: 2.1 * s, x: n * 0.5, base: H * 0.22, y: 0, vy: 0, ph: R.range(0, TAU), burn: 0, cool: 3.4 },
        ];
      } else {
        const cnt = 4;
        balloons = Array.from({ length: cnt }, (_, k) => {
          const z = k === 0 ? 0.98 : k === 1 ? 0.64 : R.range(0.26, 0.44);
          return {
            id: k, z, r: (1.8 + 5.0 * Math.pow(z, 1.35)) * s,
            x: ((k + 0.5) / cnt + R.range(-0.06, 0.06)) * n,
            base: z > 0.8 ? H * R.range(0.4, 0.54) : H * R.range(0.24, 0.6),
            y: 0, vy: 0, ph: R.range(0, TAU), burn: k === 0 ? 0.7 : 0, cool: R.range(0.8, 3.2),
          };
        });
      }
      balloons.sort((a, b) => a.z - b.z);
      for (const b of balloons) b.y = b.base + Math.sin(b.ph) * 2.2 * s;

      const pulses = [];
      let lastT = 0, dragOn = 0, wX = 0, wY = 0;
      return (t) => {
        const dt = Math.min(0.2, t - lastT); lastT = t;
        for (const tp of g.input.taps()) {
          const tx = tp.x * n, ty = tp.y * n;
          pulses.push({ x: tx, y: ty, r: 1, max: 14 * s, col: ST[3] });
          let best = null, bd = 1e9;
          for (const b of balloons) { const dd = Math.hypot(tx - b.x, ty - b.y) / (0.5 + b.z); if (dd < bd) { bd = dd; best = b; } }
          if (best) { best.burn = 1.9; best.vy -= 2.8 * s; best.cool = t + 2.4; }
          for (let q = 0; q < 12; q++) {
            const a = q / 12 * TAU + h01() * 0.3;
            addSpark(tx, ty, Math.cos(a) * 5.5 * s, Math.sin(a) * 5 * s - 1 * s, 0.8 + h01() * 0.5, q & 1 ? ST[3] : NB[1]);
          }
        }
        if (g.input.down && g.input.inside) {
          wX = g.input.x * n; wY = g.input.y * n; dragOn = clamp(dragOn + dt * 5, 0, 1);
          addSpark(wX + (h01() - 0.5) * 2, wY + (h01() - 0.5) * 2, (h01() - 0.5) * 2 * s, -2 * s, 0.7, ST[2]);
          for (const b of balloons) {
            const dx = wX - b.x, dy = wY - b.y;
            if (dx * dx + dy * dy < 400 * s * s) { b.vy -= 2.3 * s * dt; b.x += clamp(dx * 0.3, -4, 4) * dt; b.burn = Math.max(b.burn, 0.5); }
          }
        } else dragOn = Math.max(0, dragOn - dt * 3);

        d.set(bg.d);
        // Sweeping cosmic aurora veil ribbons
        const aurAmp = rift === 'Aurora Veil' ? 0.58 : 0.34;
        for (let x = 0; x < n; x++) {
          const ay = Math.round(H * (rift === 'Aurora Veil' ? 0.16 : 0.1) + Math.sin(x * 0.13 / s + t * 0.75) * 3.5 * s + Math.cos(x * 0.07 / s - t * 0.45) * 2.2 * s);
          const ah = Math.round((rift === 'Aurora Veil' ? 9.5 : 5.5) * s + Math.sin(x * 0.18 / s + t) * 2 * s);
          for (let q = 0; q < ah; q++) {
            const yy = ay + q; if (yy < 0 || yy >= H - 1) continue;
            const c = q < ah * 0.35 ? NB[1] : q < ah * 0.7 ? NB[2] : NB[0];
            d[yy * n + x] = mix(d[yy * n + x], c, (1 - q / ah) * aurAmp);
          }
        }
        // Subtle starlight tether linking Twin Tether heroes
        if (form === 'Twin Tether' && balloons.length >= 2) {
          const a = balloons[balloons.length - 1], b = balloons[balloons.length - 2];
          for (let q = 1; q < 18; q++) {
            const u = q / 18, lx = a.x + (b.x - a.x) * u, ly = a.y + (b.y - a.y) * u + Math.sin(u * Math.PI) * 3.5 * s;
            if ((q + ((t * 6) | 0)) & 1) put(g, lx, ly, q === 9 ? ST[3] : ST[2]);
          }
        }
        // Drag cosmic tether feedback
        if (dragOn > 0.1) {
          ring(g, wX, wY, 2.8 * s, ST[3]);
          for (const b of balloons) if (Math.hypot(wX - b.x, wY - b.y) < 18 * s) {
            for (let q = 1; q < 8; q += 2) put(g, wX + (b.x - wX) * q / 8, wY + (b.y - wY) * q / 8, ST[2]);
          }
        }

        for (const b of balloons) {
          const target = b.base + Math.sin(t * 0.22 + b.ph) * 2.8 * s;
          if (b.burn <= 0 && b.y > target && t > b.cool) { b.burn = 1.2; b.cool = t + 2.4 + h01() * 2.6; }
          if (b.burn > 0) { b.vy -= 2.2 * s * dt * (0.4 + b.z); b.burn -= dt; } else b.vy += 0.5 * s * dt * (0.4 + b.z);
          b.vy = clamp(b.vy * 0.97, -2.6 * s, 1.4 * s); b.y = clamp(b.y + b.vy * dt, b.r + 1.5, H - b.r * 0.7);
          b.x += windDir * (0.22 + 0.65 * b.z) * 0.85 * s * dt;
          if (b.x > n + 2 * b.r) b.x = -2 * b.r; if (b.x < -2 * b.r) b.x = n + 2 * b.r;

          const r = b.r, cx = b.x, cy = b.y, mouth = cy + 1.24 * r, flared = b.burn > 0;
          const wireC = flared ? ST[3] : ST[2], ribC = flared ? ST[2] : ST[1];
          // Soft cosmic glow behind each constellation balloon
          fastGlow(g, cx, cy + r * 0.1, r * 1.45, flared ? ST[1] : NB[1], 3, flared ? 0.34 : 0.2);

          // Translucent nebula-filled constellation silhouette with glowing star-wire ribs
          for (let y = Math.max(0, Math.floor(cy - r)); y < Math.min(n, Math.ceil(mouth)); y++) {
            const dy = (y + 0.5 - cy) / r;
            const half = dy < 0.25 ? r * Math.sqrt(Math.max(0, 1 - dy * dy)) : r * 0.968 * (1 - Math.pow(dy - 0.25, 1.3) * 0.72);
            const row = y * n;
            const xL = Math.max(0, Math.round(cx - half)), xR = Math.min(n - 1, Math.round(cx + half) - 1);
            for (let x = xL; x <= xR; x++) {
              const nx = clamp((x + 0.5 - cx) / Math.max(0.5, half), -0.99, 0.99);
              const isEdge = x === xL || x === xR || y === Math.max(0, Math.floor(cy - r)) || y === Math.min(n - 1, Math.ceil(mouth) - 1);
              const isMerid = r > 3.5 && (Math.abs(nx) < 0.13 || (r > 5 && Math.abs(Math.abs(nx) - 0.52) < 0.1));
              const isLat = r > 3.2 && (Math.abs(dy + 0.22) < 0.09 || Math.abs(dy - 0.34) < 0.09);
              const isDiag = r > 5.5 && Math.abs(Math.abs(nx) - Math.abs(dy + 0.1) * 0.85) < 0.09;
              if (isEdge) {
                d[row + x] = (nx * windDir > -0.1 || flared) ? wireC : ribC;
              } else if (isMerid || isLat || isDiag) {
                d[row + x] = mix(d[row + x], isLat ? wireC : ribC, 0.78);
              } else {
                // Luminous cosmic interior + pinned internal starfield
                const core = clamp(1 - Math.hypot(nx * 0.9, (dy - 0.1) * 0.85), 0, 1);
                const tint = flared ? ST[1] : (core > 0.55 ? NB[1] : NB[2]);
                let c = mix(d[row + x], tint, 0.26 + core * 0.32);
                const lx = Math.round(x - cx), ly = Math.round(y - cy);
                if (K.hash(lx, ly, seed + b.id * 17) > 0.92) c = ST[3];
                d[row + x] = c;
              }
            }
          }
          // Bright 4-point constellation star nodes at crown, shoulders, equator & mouth
          const nodes = [[cx, cy - r], [cx - r * 0.92, cy - r * 0.15], [cx + r * 0.92, cy - r * 0.15], [cx, cy - r * 0.22], [cx, cy + r * 0.34], [cx, mouth]];
          if (r > 4.2) nodes.push([cx - r * 0.5, cy + r * 0.34], [cx + r * 0.5, cy + r * 0.34]);
          for (let ni = 0; ni < nodes.length; ni++) {
            const nx0 = nodes[ni][0], ny0 = nodes[ni][1];
            put(g, nx0, ny0, ST[3]);
            if (r > 4.2 && (ni === 0 || ni === 3 || ni === 5)) {
              const tw = ((t * 5 + ni + b.id) | 0) & 1;
              const gc = tw ? ST[2] : ST[1];
              put(g, nx0 - 1, ny0, gc); put(g, nx0 + 1, ny0, gc); put(g, nx0, ny0 - 1, gc); put(g, nx0, ny0 + 1, gc);
            }
          }
          // Starlight tethers + geometric astrolabe gondola
          const mw = r * 0.26, by = mouth + r * 0.3, bw = Math.max(1.2, r * 0.28);
          line(g, cx - mw, mouth, cx - bw * 0.7, by, ribC);
          line(g, cx + mw, mouth, cx + bw * 0.7, by, ribC);
          put(g, cx, by, ST[3]); put(g, cx - 1, by + 1, ST[2]); put(g, cx + 1, by + 1, ST[2]); put(g, cx, by + 2, ST[1]);
          if (flared && r > 2.2) {
            fastGlow(g, cx, mouth, r * 0.95, ST[2], 3, 0.45);
            put(g, cx, mouth, ST[3]); put(g, cx, mouth + 1, ST[2]);
            if (((t * 12 + b.id * 3) | 0) % 3 === 0) addSpark(cx + (h01() - 0.5) * r * 0.4, mouth + 1, -windDir * 1.4 * s, 2.2 * s, 0.8, ST[2]);
          }
        }
        for (let i = pulses.length - 1; i >= 0; i--) {
          const p = pulses[i]; p.r += 16 * s * dt;
          if (p.r > p.max) { pulses.splice(i, 1); continue; }
          ring(g, p.x, p.y, p.r, p.col);
        }
        for (let i = sparks.length - 1; i >= 0; i--) {
          const sp = sparks[i]; sp.age += dt;
          if (sp.age >= sp.life) { sparks.splice(i, 1); continue; }
          sp.x += sp.vx * dt; sp.y += sp.vy * dt;
          put(g, sp.x, sp.y, sp.age > sp.life * 0.6 ? ST[1] : sp.col);
        }
      };
    }

    // ---------- Legendary 1: Cryo-Lift Vault ----------
    if (leg.id === 1) {
      const coolant = R.pick(['Cryo Cyan', 'Plasma Mint', 'Cobalt Zero']);
      const chamber = R.pick(['Stasis Bay', 'Reactor Core', 'Cryo Viewport']);
      const hudMode = R.pick(['Active HUD', 'Scan Sweep', 'Cryo Lockdown']);
      T(g, 'Coolant', coolant); T(g, 'Chamber', chamber); T(g, 'Telemetry', hudMode);

      const COOLS = {
        'Cryo Cyan': { bg: pal(['#080e1a', '#0e192c', '#152740', '#1d3654']), ti: pal(['#162030', '#2b3b52', '#526884', '#8ea8c4', '#dcecfc']), cy: pal(['#10527c', '#20a8dc', '#78ecff', '#ebfeff']), acc: hx('#ff9c38') },
        'Plasma Mint': { bg: pal(['#071018', '#0c1c28', '#132d3b', '#1b3f4f']), ti: pal(['#14222c', '#263e4a', '#4a6b78', '#86abb6', '#d8f0f2']), cy: pal(['#0e5c5a', '#20bcac', '#78f8de', '#eafffa']), acc: hx('#ff5c84') },
        'Cobalt Zero': { bg: pal(['#080b1c', '#0f1530', '#182248', '#233060']), ti: pal(['#161b32', '#2b3558', '#52628e', '#8da0ca', '#dce6fc']), cy: pal(['#22389c', '#4c7cf4', '#9ecaff', '#eef6ff']), acc: hx('#ffd248') },
      };
      const CL = COOLS[coolant], TI = CL.ti, CY = CL.cy, ACC = CL.acc, ink = CL.bg[0];
      const H = Math.round(n * 0.74);

      const bg = K.layer(n);
      grad(bg, 0, H, CL.bg);
      // Subtle horizontal brushed-titanium interior wall ribbing
      for (let y = 2; y < H; y += 3) {
        const c = mix(CL.bg[1], TI[1], (y & 1) ? 0.32 : 0.16);
        for (let x = 3; x < n - 3; x++) if (((x + y) & 3) !== 0) bg.d[y * n + x] = c;
      }
      // Chamber architecture
      if (chamber === 'Reactor Core') {
        // Recessed cryo-plasma reactor conduit behind the pods (darker so foreground pods pop!)
        const rcx = Math.round(n * 0.5), rw = Math.max(2, Math.round(2.1 * s));
        for (let y = 2; y < H; y++) {
          for (let x = rcx - rw; x <= rcx + rw; x++) {
            const e = Math.abs(x - rcx) / Math.max(1, rw);
            bg.d[y * n + x] = e < 0.28 ? CY[1] : e < 0.72 ? mix(CL.bg[2], CY[0], 0.75) : TI[1];
          }
          if (y % Math.max(5, Math.round(6 * s)) === 0) rect(bg, rcx - rw - 1, y, rw * 2 + 3, 1, TI[3]);
        }
        // Octagonal chamfered frosted-titanium corner armor
        const ch = Math.round(7 * s);
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          const d0 = x + y, d1 = (n - 1 - x) + y;
          if (d0 < ch || d1 < ch) bg.d[y * n + x] = (d0 === ch - 1 || d1 === ch - 1) ? TI[4] : ((y & 3) === 0 ? TI[3] : TI[2]);
        }
      } else if (chamber === 'Cryo Viewport') {
        // Angled frosted-titanium window mullions + frost-glass horizon lines
        for (let y = 0; y < H; y++) {
          const mx1 = Math.round(n * 0.22 - y * 0.14), mx2 = Math.round(n * 0.78 + y * 0.14);
          if (mx1 > 1 && mx1 < n - 2) { put(bg, mx1, y, TI[2]); put(bg, mx1 + 1, y, TI[4]); }
          if (mx2 > 1 && mx2 < n - 2) { put(bg, mx2, y, TI[4]); put(bg, mx2 + 1, y, TI[2]); }
        }
        for (let y = Math.round(H * 0.32); y < H; y += Math.round(H * 0.32)) {
          for (let x = 2; x < n - 2; x += 2) put(bg, x, y, mix(CL.bg[2], CY[1], 0.35));
        }
      }
      // Heavy brushed-titanium left/right bulkheads + stasis coolant tubes (strongest in Stasis Bay)
      const bwWall = chamber === 'Stasis Bay' ? Math.max(4, Math.round(4.2 * s)) : Math.max(2, Math.round(2.4 * s));
      for (let y = 0; y < n; y++) {
        const grain = ((y * 7 + seed) % 5) === 0 ? TI[3] : (y & 1) ? TI[2] : TI[1];
        for (let q = 0; q < bwWall; q++) {
          bg.d[y * n + q] = q === bwWall - 1 ? TI[4] : grain;
          bg.d[y * n + (n - 1 - q)] = q === bwWall - 1 ? TI[3] : grain;
        }
      }
      if (chamber === 'Stasis Bay') {
        for (let y = 5; y < H - 4; y++) {
          const tubeC = ((y >> 1) & 1) ? CY[2] : CY[1];
          put(bg, 1, y, tubeC); put(bg, n - 2, y, tubeC);
        }
      }
      // Overhead brushed-titanium header beam
      rect(bg, 0, 0, n, 2, TI[2]); rect(bg, bwWall, 2, n - bwWall * 2, 1, TI[4]);
      // Machined brushed-titanium cryo floor deck with glowing stasis mist grates
      for (let y = H; y < n; y++) {
        const dy = y - H;
        for (let x = 0; x < n; x++) {
          if (dy === 0) bg.d[y * n + x] = TI[4];
          else if (dy === 1) bg.d[y * n + x] = TI[2];
          else {
            const inGrate = x > bwWall + 2 && x < n - bwWall - 3 && dy >= 2 && dy <= Math.max(4, Math.round(4.5 * s)) && ((x & 1) === 0);
            bg.d[y * n + x] = inGrate ? (dy === 2 ? CY[3] : CY[2]) : ((y & 1) ? TI[1] : TI[0]);
          }
        }
      }
      // Bake soft cryo stasis floor uplight into bg
      for (let gx = bwWall + 5; gx < n - bwWall - 4; gx += Math.round(10 * s)) fastGlow(bg, gx, H - 1, 7 * s, CY[1], 3, 0.28);

      // Cryo-stasis suspension balloon pods
      const count = R.int(3, 4);
      const balloons = Array.from({ length: count }, (_, k) => {
        const z = k === 0 ? 0.96 : k === 1 ? 0.66 : R.range(0.32, 0.5);
        return {
          id: k, z, r: (2.0 + 4.8 * Math.pow(z, 1.35)) * s,
          x: bwWall + 4 * s + ((k + 0.5) / count) * (n - (bwWall + 4 * s) * 2) + R.range(-2, 2),
          base: z > 0.8 ? H * R.range(0.42, 0.54) : H * R.range(0.28, 0.58),
          y: 0, vy: 0, ph: R.range(0, TAU), burn: k === 0 ? 0.7 : 0, cool: R.range(0.8, 3.0),
        };
      }).sort((a, b) => a.z - b.z);
      for (const b of balloons) b.y = b.base + Math.sin(b.ph) * 2 * s;

      const pulses = [];
      let lastT = 0, trackOn = 0, txPtr = n * 0.5, tyPtr = H * 0.5;
      return (t) => {
        const dt = Math.min(0.2, t - lastT); lastT = t;
        for (const tp of g.input.taps()) {
          const tx = tp.x * n, ty = tp.y * n;
          pulses.push({ x: tx, y: ty, r: 1, max: 14 * s, col: CY[3] });
          let best = null, bd = 1e9;
          for (const b of balloons) { const dd = Math.hypot(tx - b.x, ty - b.y) / (0.5 + b.z); if (dd < bd) { bd = dd; best = b; } }
          if (best) { best.burn = 1.9; best.vy -= 2.6 * s; best.cool = t + 2.4; }
          for (let q = 0; q < 10; q++) {
            const a = q / 10 * TAU + h01() * 0.3;
            addSpark(tx, ty, Math.cos(a) * 4.5 * s, Math.sin(a) * 4 * s - 1.5 * s, 0.75 + h01() * 0.4, q & 1 ? CY[3] : ACC);
          }
        }
        if (g.input.down && g.input.inside) {
          txPtr = g.input.x * n; tyPtr = g.input.y * n; trackOn = clamp(trackOn + dt * 5, 0, 1);
          for (const b of balloons) {
            const dx = txPtr - b.x, dy = tyPtr - b.y;
            if (dx * dx + dy * dy < 380 * s * s) { b.vy -= 2.2 * s * dt; b.x += clamp(dx * 0.3, -4, 4) * dt; b.burn = Math.max(b.burn, 0.5); }
          }
        } else trackOn = Math.max(0, trackOn - dt * 3);

        d.set(bg.d);
        // Drifting luminous ice-cyan stasis mist rising smoothly from floor grates (stepped, zero checkerboard!)
        for (let k = 0; k < 6; k++) {
          const mx = bwWall + 3 + ((K.hash(k, 14, seed) * (n - bwWall * 2 - 6) + t * (1.1 + (k & 1) * 0.7) * windDir * s + n * 4) % Math.max(4, n - bwWall * 2 - 6));
          const my = H - 1.2 * s - Math.abs(Math.sin(t * 0.85 + k * 1.7)) * 3.2 * s;
          const mw = (3.8 + (k % 3) * 1.3) * s;
          K.ell(g, mx, my, mw, mw * 0.3, (x, y, nx, ny) => {
            if (x <= bwWall || x >= n - bwWall - 1 || y >= H) return 0;
            const core = 1 - (nx * nx + ny * ny);
            return core > 0.62 ? mix(d[y * n + x], CY[2], 0.58) : core > 0.25 ? mix(d[y * n + x], CY[1], 0.45) : mix(d[y * n + x], CY[0], 0.35);
          });
        }
        // Cryo Lockdown containment tether beams from deck grates to pods
        if (hudMode === 'Cryo Lockdown') {
          for (const b of balloons) if (b.z > 0.5) {
            for (let q = 0; q < 10; q++) {
              const u = q / 10, lx = b.x, ly = b.y + b.r * 1.4 + (H - (b.y + b.r * 1.4)) * u;
              if (((q + ((t * 8) | 0)) & 1) && ly < H) put(g, lx, ly, CY[2]);
            }
          }
        }

        for (const b of balloons) {
          const target = b.base + Math.sin(t * 0.25 + b.ph) * 2.4 * s;
          if (b.burn <= 0 && b.y > target && t > b.cool) { b.burn = 1.1; b.cool = t + 2.6 + h01() * 2.4; }
          if (b.burn > 0) { b.vy -= 2.1 * s * dt * (0.4 + b.z); b.burn -= dt; } else b.vy += 0.45 * s * dt * (0.4 + b.z);
          b.vy = clamp(b.vy * 0.96, -2.4 * s, 1.4 * s); b.y = clamp(b.y + b.vy * dt, b.r + 3.5, H - b.r * 1.2);
          b.x = clamp(b.x + Math.sin(t * 0.45 + b.ph) * 0.55 * s * dt, bwWall + b.r + 1.5, n - bwWall - b.r - 1.5);

          const r = b.r, cx = b.x, cy = b.y, mouth = cy + 1.22 * r, flared = b.burn > 0;
          fastGlow(g, cx, cy, r * 1.35, CY[1], 3, flared ? 0.32 : 0.16);
          for (let y = Math.max(2, Math.floor(cy - r)); y < Math.min(H, Math.ceil(mouth)); y++) {
            const dy = (y + 0.5 - cy) / r;
            const half = dy < 0.25 ? r * Math.sqrt(Math.max(0, 1 - dy * dy)) : r * 0.968 * (1 - Math.pow(dy - 0.25, 1.3) * 0.72);
            const row = y * n;
            for (let x = Math.max(bwWall, Math.round(cx - half)); x < Math.min(n - bwWall, Math.round(cx + half)); x++) {
              const nx = clamp((x + 0.5 - cx) / Math.max(0.5, half), -0.99, 0.99);
              const inGlass = Math.abs(dy + 0.04) < 0.34;
              const isStrut = r > 3.5 && (Math.abs(nx) < 0.12 || Math.abs(Math.abs(nx) - 0.62) < 0.11);
              let c;
              if (inGlass && !isStrut) {
                // Luminous ice-cyan stasis plasma chamber inside the frosted pod!
                const core = clamp(1 - Math.hypot(nx * 0.85, (dy + 0.04) * 1.8), 0, 1);
                const pulse = 0.08 * Math.sin(t * 6 + b.ph + dy * 4);
                c = (core + pulse > 0.66 || flared) ? CY[3] : core > 0.34 ? CY[2] : CY[1];
                if (nx > 0.35 && dy < 0.05) c = CY[3]; // razor glass specular glint
              } else {
                // Frosted brushed titanium shell with crisp specular ridge
                const spec = nx * windDir * 0.82 - dy * 0.32 + 0.12;
                c = spec > 0.62 ? TI[4] : spec > 0.18 ? TI[3] : spec > -0.28 ? TI[2] : TI[1];
                if ((y & 1) === 0 && spec > -0.2 && spec < 0.55) c = mix(c, TI[3], 0.25);
                if (Math.abs(Math.abs(dy + 0.04) - 0.35) < 0.08) c = TI[4]; // bezel ring
              }
              Lr.d[row + x] = c;
            }
          }
          // Titanium stasis collar & hovering anti-grav gondola with glowing ACC LED
          const mw = r * 0.28, by = mouth + r * 0.26, bw = Math.max(1.4, r * 0.34), bh = Math.max(1.6, r * 0.24);
          rect(Lr, cx - mw, mouth - 1, mw * 2, 1.5, TI[4]);
          line(Lr, cx - mw, mouth, cx - bw * 0.8, by, TI[3]); line(Lr, cx + mw - 1, mouth, cx + bw * 0.8 - 1, by, TI[3]);
          rect(Lr, cx - bw, by, bw * 2, bh, TI[1]); rect(Lr, cx - bw, by, bw * 2, 1, TI[3]);
          put(Lr, cx, by + 1, ACC);
          commitBox(g, Lr, cx - r - 2, cy - r - 2, cx + r + 2, by + bh + 2, ink);
          if (flared && r > 2.2) {
            fastGlow(g, cx, mouth + 1, r * 0.9, CY[2], 3, 0.44);
            put(g, cx, mouth, CY[3]); put(g, cx, mouth + 1, CY[2]);
          }
        }

        // Glowing Holographic HUD Overlay (gauges, brackets, scanner)
        const hudX1 = bwWall + 1, hudX2 = n - bwWall - 2;
        // Corner HUD brackets
        const hc = CY[2];
        line(g, hudX1, 4, hudX1 + 2, 4, hc); line(g, hudX1, 4, hudX1, 6, hc);
        line(g, hudX2 - 2, 4, hudX2, 4, hc); line(g, hudX2, 4, hudX2, 6, hc);
        // Live vertical cryo-pressure bar gauges on left/right bulkhead edge
        const barH = Math.round(H * 0.38), barY0 = Math.round(H * 0.24);
        const hero = balloons[balloons.length - 1];
        const fillL = Math.round(barH * clamp(0.35 + 0.55 * (1 - hero.y / H), 0.15, 0.95));
        const fillR = Math.round(barH * clamp(0.45 + 0.3 * Math.sin(t * 1.8) + (hero.burn > 0 ? 0.25 : 0), 0.15, 0.98));
        for (let q = 0; q < barH; q += 2) {
          put(g, hudX1, barY0 + barH - q, q < fillL ? (q > barH * 0.72 ? ACC : CY[2]) : TI[1]);
          put(g, hudX2, barY0 + barH - q, q < fillR ? (q > barH * 0.72 ? ACC : CY[2]) : TI[1]);
        }
        if (hudMode === 'Scan Sweep') {
          const sy = 4 + Math.round(((t * 0.42 + seed) % 1) * (H - 6));
          for (let x = bwWall + 1; x < n - bwWall - 1; x++) d[sy * n + x] = mix(d[sy * n + x], CY[3], (x & 1) ? 0.52 : 0.28);
        } else if (hudMode === 'Active HUD') {
          // Target-lock brackets around hero cryo-pod
          const tr = Math.round(hero.r + 2), hx = Math.round(hero.x), hy = Math.round(hero.y);
          put(g, hx - tr, hy - tr, ACC); put(g, hx - tr + 1, hy - tr, ACC); put(g, hx - tr, hy - tr + 1, ACC);
          put(g, hx + tr, hy - tr, ACC); put(g, hx + tr - 1, hy - tr, ACC); put(g, hx + tr, hy - tr + 1, ACC);
          put(g, hx - tr, hy + tr, CY[2]); put(g, hx + tr, hy + tr, CY[2]);
        } else {
          // Cryo Lockdown pulsing bulkhead status beacons
          const blink = ((t * 4) | 0) & 1;
          put(g, bwWall - 1, 5, blink ? ACC : CY[1]); put(g, n - bwWall, 5, blink ? ACC : CY[1]);
        }
        if (trackOn > 0.1) {
          ring(g, txPtr, tyPtr, 3 * s, ACC);
          put(g, txPtr, tyPtr, CY[3]);
        }
        for (let i = pulses.length - 1; i >= 0; i--) {
          const p = pulses[i]; p.r += 17 * s * dt;
          if (p.r > p.max) { pulses.splice(i, 1); continue; }
          ring(g, p.x, p.y, p.r, p.col);
        }
        for (let i = sparks.length - 1; i >= 0; i--) {
          const sp = sparks[i]; sp.age += dt;
          if (sp.age >= sp.life) { sparks.splice(i, 1); continue; }
          sp.x += sp.vx * dt; sp.y += sp.vy * dt;
          put(g, sp.x, sp.y, sp.col);
        }
      };
    }

    // ---------- Legendary 2: Lantern Drift ----------
    const skyLight = R.pick(['Full Moon', 'Aurora Veil', 'Starfall']);
    const lanternHue = R.pick(['Vermilion Gold', 'Jade Spirit', 'Lotus Rose']);
    const waterline = R.pick(['Ink Peaks', 'Open Mirror', 'Pine Crags']);
    T(g, 'Sky Light', skyLight); T(g, 'Lantern Hue', lanternHue); T(g, 'Waterline', waterline);

    const LHUES = {
      'Vermilion Gold': pal(['#6a1828', '#c83434', '#f47e34', '#ffd068', '#fff4cc']),
      'Jade Spirit': pal(['#144048', '#227c78', '#48c0a8', '#a8f0d8', '#eefcf6']),
      'Lotus Rose': pal(['#5c1c48', '#b43c78', '#ee78a4', '#ffc0cc', '#fff0f2']),
    };
    const LH = LHUES[lanternHue], sky = pal(['#06091c', '#0b1230', '#121d46', '#1c2b5c', '#263a6e']);
    const ink = hx('#0c1026'), moonC = hx('#f4eed6'), auroraA = hx('#36b8c4'), auroraB = hx('#9a58d8');
    const H = Math.round(n * 0.62), moonX = n * (windDir > 0 ? 0.74 : 0.26), moonY = H * 0.34;

    const bg = K.layer(n);
    grad(bg, 0, H, sky);
    const starN = skyLight === 'Starfall' ? 75 : 38;
    for (let k = 0; k < starN; k++) {
      const sx = K.hash(k, 1, seed) * n, sy = K.hash(k, 2, seed) * H * 0.85;
      put(bg, sx, sy, mix(sky[2], moonC, K.hash(k, 3, seed) > 0.78 ? 0.85 : 0.35));
    }
    if (skyLight === 'Full Moon') {
      K.glow(bg, moonX, moonY, 13 * s, mix(moonC, sky[3], 0.4), 5, 0.35);
      K.ell(bg, moonX, moonY, 4.2 * s, 4.2 * s, moonC);
    }
    if (waterline === 'Ink Peaks') {
      for (let x = 0; x < n; x++) {
        const h1 = Math.round(H - (2.2 + 3.2 * Math.abs(Math.sin(x * 0.11 / s + seed)) + 1.5 * Math.sin(x * 0.27 / s)) * s);
        for (let y = h1; y < H; y++) put(bg, x, y, mix(ink, sky[3], 0.32));
      }
    } else if (waterline === 'Pine Crags') {
      const sideX = windDir > 0 ? 0 : n - 1;
      for (let x = 0; x < n; x++) {
        const dist = Math.abs(x - sideX) / (n * 0.32);
        if (dist < 1) {
          const top = Math.round(H - (1 - dist * dist) * 11 * s - ((x & 1) ? 1.5 * s : 0));
          for (let y = top; y < H; y++) put(bg, x, y, ink);
        }
      }
    }
    // Mirror sea base
    for (let y = H; y < n; y++) {
      const my = clamp(2 * H - y - 1, 0, H - 1);
      for (let x = 0; x < n; x++) bg.d[y * n + x] = shade(bg.d[my * n + x], 0.62);
    }

    const count = R.int(4, 6);
    const balloons = Array.from({ length: count }, (_, k) => {
      const z = k === 0 ? 0.96 : k === 1 ? 0.62 : R.range(0.18, 0.45);
      return {
        id: k, z, r: (1.5 + 4.8 * Math.pow(z, 1.35)) * s,
        x: ((k + 0.5) / count + R.range(-0.08, 0.08)) * n,
        base: z > 0.8 ? H * R.range(0.4, 0.58) : H * R.range(0.22, 0.68),
        y: 0, vy: 0, ph: R.range(0, TAU), pulse: 0,
      };
    }).sort((a, b) => a.z - b.z);
    for (const b of balloons) b.y = b.base + Math.sin(b.ph) * 2.5 * s;

    const ripples = [];
    let lastT = 0;
    return (t) => {
      const dt = Math.min(0.2, t - lastT); lastT = t;
      for (const tp of g.input.taps()) {
        const tx = tp.x * n, ty = tp.y * n;
        for (let q = 0; q < 14; q++) { const a = q / 14 * TAU + h01() * 0.3; addSpark(tx, ty, Math.cos(a) * 3.5 * s, Math.sin(a) * 3 * s - 2 * s, 1.0 + h01() * 0.6, LH[q & 1 ? 4 : 3]); }
        ripples.push({ x: tx, y: clamp(ty > H ? ty : H + (H - ty) * 0.45, H + 1, n - 2), r: 1, max: 9 * s });
        for (const b of balloons) if (Math.hypot(tx - b.x, ty - b.y) < 16 * s) { b.vy -= 2.4 * s; b.pulse = 1.4; }
      }
      if (g.input.down && g.input.inside) {
        const px = g.input.x * n, py = g.input.y * n;
        addSpark(px, py, (h01() - 0.5) * 2 * s, -2.5 * s, 0.8, LH[4]);
        for (const b of balloons) { const dx = px - b.x, dy = py - b.y; if (dx * dx + dy * dy < 320 * s * s) { b.vy -= 1.8 * s * dt; b.x += clamp(dx * 0.25, -3, 3) * dt; } }
      }

      d.set(bg.d);
      if (skyLight === 'Aurora Veil') {
        for (let x = 0; x < n; x++) {
          const ay = Math.round(H * 0.24 + Math.sin(x * 0.14 / s + t * 0.7) * 3.5 * s + Math.cos(x * 0.08 / s - t * 0.4) * 2 * s);
          const ah = Math.round(6 * s + Math.sin(x * 0.2 / s + t) * 2 * s);
          for (let q = 0; q < ah; q++) {
            const yy = ay + q; if (yy < 0 || yy >= H - 2) continue;
            const c = q < ah * 0.45 ? auroraA : auroraB;
            d[yy * n + x] = mix(d[yy * n + x], c, (1 - q / ah) * 0.45);
          }
        }
      } else if (skyLight === 'Starfall') {
        const st = (t * 0.65 + seed) % 3.2;
        if (st < 0.7) {
          const sx = (0.15 + ((Math.floor(t * 0.2) * 37) % 70) / 100) * n + st * 22 * s;
          const sy = 3 * s + st * 12 * s;
          line(g, sx, sy, sx - 4 * s, sy - 2 * s, LH[4]);
        }
      }

      for (const b of balloons) {
        b.y = clamp(b.y + b.vy * dt, b.r + 1.5, H - b.r * 0.5);
        b.vy += ((b.base + Math.sin(t * 0.45 + b.ph) * 2.5 * s - b.y) * 0.7 - b.vy * 1.4) * dt;
        b.pulse = Math.max(0, b.pulse - dt);
        b.x += windDir * (0.2 + 0.65 * b.z) * 0.75 * s * dt;
        if (b.x > n + 2 * b.r) b.x = -2 * b.r; if (b.x < -2 * b.r) b.x = n + 2 * b.r;

        const r = b.r, cx = b.x, cy = b.y, mouth = cy + 1.2 * r;
        const glowAmt = 0.36 + 0.18 * b.pulse + 0.05 * Math.sin(t * 5 + b.ph);
        fastGlow(g, cx, cy + r * 0.25, r * 1.9, LH[2], 3, glowAmt);
        for (let y = Math.max(0, Math.floor(cy - r)); y < Math.min(H, Math.ceil(mouth)); y++) {
          const dy = (y + 0.5 - cy) / r, half = dy < 0.25 ? r * Math.sqrt(Math.max(0, 1 - dy * dy)) : r * 0.968 * (1 - Math.pow(dy - 0.25, 1.3) * 0.72);
          for (let x = Math.max(0, Math.round(cx - half)); x < Math.min(n, Math.round(cx + half)); x++) {
            const nx = clamp((x + 0.5 - cx) / half, -0.99, 0.99);
            const core = 1 - Math.hypot(nx * 0.85, (dy - 0.32) * 0.85);
            let c = core > 0.62 ? LH[4] : core > 0.36 ? LH[3] : core > 0.08 ? LH[2] : LH[1];
            // Delicate bamboo horizontal ribs
            if (r > 3.2 && Math.abs(((dy + 1) * 2.6) % 1 - 0.5) > 0.42) c = mix(c, LH[0], 0.55);
            Lr.d[y * n + x] = c;
          }
        }
        const mw = r * 0.26, by = mouth + r * 0.24;
        rect(Lr, cx - mw, mouth, mw * 2, 1, LH[0]);
        put(Lr, cx, by, LH[4]);
        commitBox(g, Lr, cx - r - 2, cy - r - 2, cx + r + 2, by + 2, ink);
        // Glowing lantern reflection in the mirror water
        const ry0 = Math.round(2 * H - cy), rw = Math.max(1, Math.round(r * 0.85));
        for (let ry = H + 1; ry < n; ry++) {
          const dist = Math.abs(ry - ry0);
          if (dist > r * 1.4) continue;
          const wob = Math.round(Math.sin(ry * 1.6 + t * 3 + b.ph) * 0.9);
          const span = Math.round(rw * (1 - dist / (r * 1.5)));
          for (let xx = Math.round(cx) - span; xx <= Math.round(cx) + span; xx++) {
            if (xx + wob >= 0 && xx + wob < n && ((ry + ((t * 4) | 0)) & 1)) d[ry * n + xx + wob] = mix(d[ry * n + xx + wob], dist < r * 0.5 ? LH[3] : LH[2], 0.55);
          }
        }
        if (b.z > 0.45 && ((t * 12 + b.id * 5) | 0) % 7 === 0) addSpark(cx + (h01() - 0.5) * r * 0.6, mouth, (h01() - 0.5) * s, -1.6 * s, 1.3, LH[3]);
      }
      // Floating water lotus candles on Open Mirror
      if (waterline === 'Open Mirror') {
        for (let k = 0; k < 5; k++) {
          const lx = (K.hash(k, 12, seed) * n + t * 0.35 * windDir * s + n * 4) % n;
          const ly = H + 2 + K.hash(k, 13, seed) * (n - H - 4);
          put(g, lx, ly, LH[4]); put(g, lx - 1, ly, LH[2]); put(g, lx + 1, ly, LH[2]);
        }
      }
      for (let i = ripples.length - 1; i >= 0; i--) {
        const rp = ripples[i]; rp.r += 7 * s * dt;
        if (rp.r > rp.max) { ripples.splice(i, 1); continue; }
        ring(g, rp.x, rp.y, rp.r, LH[3], 0.35);
      }
      for (let i = sparks.length - 1; i >= 0; i--) {
        const sp = sparks[i]; sp.age += dt;
        if (sp.age >= sp.life) { sparks.splice(i, 1); continue; }
        sp.x += (sp.vx + Math.sin(t * 4 + i) * 0.6 * s) * dt; sp.y += sp.vy * dt;
        put(g, sp.x, sp.y, sp.age > sp.life * 0.6 ? LH[2] : sp.col);
      }
    };
  }

  add({
    name: 'Hot Air Balloons', countTraits: ["Landscape","Sky","Rare Find"], seed: 1, sizes: [40, 50], fps: 12,
    interactive: 'Tap to fire burners with a spark burst; hold and drag to steer the wind thermal.',
    recipe: 'Hot air balloons in varied fleets (festivals, close-ups, convoys, solo drifts or a vintage dirigible) rise over river valleys, red-rock canyons, alpine peaks, sea cliffs or cloud seas at dawn, morning, golden hour, dusk or night glow. Tap to fire a burner burst; hold and drag to steer the wind thermal.',
    make(R, U, g) {
      const { n, d } = g, s = n / 40;
      const leg = legOf(g, 'Hot Air Balloons', ['Starweave Ascent', 'Cryo-Lift Vault', 'Lantern Drift']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');
      if (leg) return makeBalloonLeg(leg, n, d, g);

      const seed = R.int(1, 999);
      const time = wchoose(R, g, 'Dawn', [['Dawn', 28], ['Morning', 25], ['Golden', 20], ['Dusk', 17], ['Night Glow', 10]]);
      const land = wchoose(R, g, 'River Valley', [['River Valley', 26], ['Canyon', 22], ['Alpine Peaks', 20], ['Coast', 18], ['Cloud Sea', 14]]);
      const fleet = wchoose(R, g, 'Festival', [['Festival', 36], ['Close-Up', 20], ['Convoy', 18], ['Solo Drift', 16], ['Dirigible', 10]]);
      const envName = wchoose(R, g, 'Circus', [['Circus', 25], ['Candy', 22], ['Harvest', 20], ['Prism', 18], ['Royal', 15]]);
      const skyDet = wchoose(R, g, 'Mist', time === 'Night Glow'
        ? [['Starlight', 55], ['Mist', 25], ['Clear', 20]]
        : [['Clear', 28], ['Clouds', 28], ['Mist', 22], ['Flock', 14], ['Rainbow', 8]]);

      T(g, 'Time', time); T(g, 'Landscape', land); T(g, 'Fleet', fleet); T(g, 'Envelopes', envName); T(g, 'Sky', skyDet);
      const rfBal = rareOf(g, 'Hot Air Balloons', 'Golden Sunburst', 'Sky Biplane');
      T(g, 'Rare Find', rfBal.label);
      const balPlaneDir = rfBal.tier === 2 ? (rfBal.R.bool(0.5) ? 1 : -1) : 1;
      const balPlaneY = rfBal.tier === 2 ? rfBal.R.range(0.14, 0.28) : 0.20;

      const TM = BALLOON_TIMES[time], ENV = pal(ENVELOPES[envName]), sky = TM.sky, low = sky[sky.length - 1];
      const H = Math.round(n * (land === 'Cloud Sea' ? 0.72 : land === 'Alpine Peaks' ? 0.66 : land === 'Canyon' ? 0.56 : land === 'Coast' ? 0.62 : 0.6));
      const sunSide = R.bool() ? 1 : -1, sunX = n * (0.5 + sunSide * R.range(0.18, 0.34)), sunY = H * TM.sunY;
      const ink = shade(TM.amb, 0.48), wind = R.range(0.35, 0.85) * (R.bool() ? 1 : -1);

      // ---- Static background
      const bg = K.layer(n);
      grad(bg, 0, H, sky);
      if (TM.night || skyDet === 'Starlight') {
        for (let k = 0; k < (TM.night ? 55 : 22); k++) {
          put(bg, K.hash(k, 1, seed) * n, K.hash(k, 2, seed) * H * 0.82, mix(sky[1], hx('#fff8e6'), K.hash(k, 3, seed) > 0.75 ? 0.85 : 0.35));
        }
      }
      // Rainbow arc (rare daytime chase)
      if (skyDet === 'Rainbow' && !TM.night) {
        const rx = n * (0.5 - sunSide * 0.12), ry = H + 3 * s, rbR = n * 0.52;
        const RB = pal(['#ea5c5c', '#f4a84c', '#f4dc64', '#58b47c', '#5494dc', '#8868c8']);
        for (let y = 0; y < H; y++) for (let x = 0; x < n; x++) {
          const dd = Math.hypot(x - rx, y - ry) - rbR;
          if (dd >= 0 && dd < 3.6 * s) {
            const bi = clamp(Math.floor(dd / (0.6 * s)), 0, RB.length - 1);
            bg.d[y * n + x] = mix(bg.d[y * n + x], RB[bi], 0.34);
          }
        }
      }
      K.glow(bg, sunX, sunY, (TM.night ? 9 : 14) * s, TM.glow, 5, time === 'Morning' ? 0.3 : TM.night ? 0.22 : 0.5);
      K.ell(bg, sunX, sunY, (TM.night ? 2.1 : 2.6) * s, (TM.night ? 2.1 : 2.6) * s, TM.sun);
      if (TM.night) K.ell(bg, sunX + 1.1 * s, sunY - 0.5 * s, 1.9 * s, 1.9 * s, sky[1]); // crisp crescent moon

      const water = new Uint8Array(n * n);
      const fieldOf = FIELDS.map(c => mix(mix(shade(c, 0.5 + 0.5 * TM.lit), TM.amb, 0.24), TM.key, 0.08));

      if (land === 'River Valley') {
        for (let k = 0; k < 2; k++) {
          const c = mix(low, TM.amb, k ? 0.45 : 0.25), rim = mix(c, TM.key, 0.32);
          for (let x = 0; x < n; x++) {
            const top = Math.round(H - (k ? 1 : 2) * s - Math.pow(Math.abs(x - n / 2) / (n / 2), 1.6) * (k ? 3 : 7) * s - Math.sin(x * 0.3 / s + seed) * s);
            for (let y = top; y < H; y++) if (y >= 0) bg.d[y * n + x] = y === top && (x - sunX) * sunSide > -n * 0.3 ? rim : c;
          }
        }
        const riverX = Z => Math.sin(Z * 0.55 + seed) * 1.1 + Math.sin(Z * 0.21) * 0.6;
        const fb = Math.max(2, Math.round(1.6 * s)), nfb = Math.max(2, Math.round((n - H) * 0.32 / fb)), farRows = nfb * fb;
        for (let y = H; y < n; y++) {
          const p = (y - H + 0.5) / (n - H), Z = 1 / (p + 0.07), row = Math.floor(Z * 0.9), haze = Math.pow(1 - p, 2.2) * 0.78;
          if (y - H < farRows) {
            const bi = Math.floor((y - H) / fb), hz = 0.8 - 0.38 * bi / Math.max(1, nfb - 1), segW = n * (0.3 + 0.08 * bi), off = K.hash(bi, 3, seed) * n;
            for (let x = 0; x < n; x++) {
              const i = y * n + x, col = Math.floor((x + off) / segW);
              if (Math.abs((x + 0.5 - n / 2) * Z * 3.2 / n - riverX(Z)) < 0.32) { water[i] = 1; bg.d[i] = 0; continue; }
              bg.d[i] = mix(fieldOf[Math.floor(K.hash(col, bi + 40, seed) * FIELDS.length)], low, hz);
            }
            continue;
          }
          for (let x = 0; x < n; x++) {
            const wx = (x + 0.5 - n / 2) * Z * 3.2 / n, off = K.hash(row, 7, seed) * 1.3, col = Math.floor(wx + off), i = y * n + x;
            let c = fieldOf[Math.floor(K.hash(col, row, seed) * FIELDS.length)];
            const kind = K.hash(col, row, seed + 1);
            if (kind < 0.3 && (y & 1)) c = shade(c, 0.86);
            else if (kind > 0.85 && K.hash(x, y, seed) < 0.18) c = mix(c, TM.key, 0.35);
            const wxl = (x - 0.5 - n / 2) * Z * 3.2 / n, Zu = 1 / ((y - H - 0.5) / (n - H) + 0.07);
            if (p > 0.12 && (Math.floor(wxl + off) !== col || Math.floor(Zu * 0.9) !== row)) c = mix(c, TM.amb, 0.55);
            if (Math.abs(wx - riverX(Z)) < 0.32) { water[i] = 1; c = 0; }
            bg.d[i] = c ? mix(c, low, haze) : 0;
          }
        }
      } else if (land === 'Canyon') {
        // Red-rock mesas, towering hoodoo spires, and stepped terracotta gorge
        const rock = pal(['#662c28', '#8e4032', '#b85c3c', '#d88252', '#e8a872']).map(c => mix(shade(c, 0.45 + 0.55 * TM.lit), TM.amb, 0.22));
        // Far flat-top mesas
        const mesas = Array.from({ length: 3 }, (_, m) => ({ x: (0.18 + m * 0.32 + K.hash(m, 5, seed) * 0.12) * n, w: (4.5 + K.hash(m, 6, seed) * 4) * s, h: (4.5 + K.hash(m, 7, seed) * 4.5) * s }));
        for (let x = 0; x < n; x++) {
          let top = H - 1.5 * s;
          for (const m of mesas) { const e = Math.abs(x - m.x) - m.w; if (e < 0) top = Math.min(top, H - m.h); else if (e < m.h * 0.65) top = Math.min(top, H - m.h + e * 1.45); }
          for (let y = Math.round(top); y < H; y++) if (y >= 0) bg.d[y * n + x] = y === Math.round(top) ? rock[4] : mix(rock[2], low, 0.32);
        }
        // Stepped canyon gorge below H with winding shadow ravine
        for (let y = H; y < n; y++) {
          const p = (y - H) / (n - H), ravX = n * 0.5 + Math.sin(p * 4.5 + seed) * n * 0.22;
          const ravW = (1.6 + p * 6.5) * s, strata = ((y + Math.floor(p * 6)) % 4 === 0) ? 1 : 0;
          for (let x = 0; x < n; x++) {
            const dist = Math.abs(x - ravX) - ravW;
            let c;
            if (dist < 0) c = rock[0];
            else if (dist < 2.2 * s) c = (x - ravX) * sunSide < 0 ? rock[3] : rock[1];
            else c = strata ? rock[3] : rock[2];
            bg.d[y * n + x] = mix(c, low, Math.pow(1 - p, 2) * 0.55);
          }
        }
        // Foreground spire framing left or right
        const spX = Math.round(n * (sunSide > 0 ? 0.12 : 0.88)), spH = Math.round(10 * s);
        for (let y = H - spH; y < n; y++) {
          const hw = Math.max(1, Math.round((1.4 + Math.max(0, y - (H - spH)) * 0.22) * s));
          for (let x = spX - hw; x <= spX + hw; x++) if (x >= 0 && x < n) bg.d[y * n + x] = (x - spX) * sunSide > 0 ? rock[3] : rock[1];
        }
      } else if (land === 'Alpine Peaks') {
        const mtnFar = mix(low, TM.amb, 0.38), mtnMid = mix(hx('#485878'), TM.amb, 0.35), snow = mix(hx('#f4f6fc'), TM.key, 0.22), snowSh = mix(hx('#9cb4d6'), TM.amb, 0.35);
        const pine = [mix(hx('#24483a'), TM.amb, 0.35), mix(hx('#34664a'), TM.amb, 0.25), mix(hx('#4e8458'), TM.key, 0.12)];
        // Jagged snow-capped peaks rising high into sky
        const peaks = [0.16, 0.42, 0.68, 0.88].map((px, i) => ({ x: (px + (K.hash(i, 9, seed) - 0.5) * 0.08) * n, h: (8 + K.hash(i, 10, seed) * 7.5) * s }));
        for (let x = 0; x < n; x++) {
          let top = H, bestP = peaks[0];
          for (const pk of peaks) { const ty = H - Math.max(0, pk.h - Math.abs(x - pk.x) * 0.82); if (ty < top) { top = ty; bestP = pk; } }
          const lit = (x - bestP.x) * sunSide > 0;
          const snowLine = top + Math.min(4.2 * s, (H - top) * 0.45) + Math.sin(x * 0.9) * 0.8;
          for (let y = Math.round(top); y < H; y++) if (y >= 0) bg.d[y * n + x] = y < snowLine ? (lit ? snow : snowSh) : (lit ? mix(mtnMid, TM.key, 0.18) : mtnFar);
        }
        // Alpine foothills + serene lake band
        const lakeY = Math.round(H + (n - H) * 0.34);
        for (let y = H; y < n; y++) for (let x = 0; x < n; x++) {
          const i = y * n + x;
          if (y >= lakeY && y < lakeY + Math.round((n - H) * 0.38)) { water[i] = 1; bg.d[i] = 0; continue; }
          const tree = K.hash(x >> 1, y, seed) < 0.35 && y < lakeY;
          bg.d[i] = y === H ? pine[2] : tree ? pine[0] : pine[1];
        }
      } else if (land === 'Coast') {
        // Sea horizon + sparkling ocean + cliff headland with tiny lighthouse
        for (let y = H; y < n; y++) for (let x = 0; x < n; x++) { water[y * n + x] = 1; bg.d[y * n + x] = 0; }
        const cliffSide = -sunSide;
        const cliffC = [mix(hx('#38444a'), TM.amb, 0.35), mix(hx('#586868'), TM.amb, 0.25), mix(hx('#527c4a'), TM.amb, 0.22)];
        const headX = cliffSide > 0 ? n - 1 : 0;
        for (let x = 0; x < n; x++) {
          const dEdge = Math.abs(x - headX) / (n * 0.36);
          if (dEdge < 1) {
            const top = Math.round(H - (1 - dEdge * dEdge) * 6.5 * s);
            const bot = Math.round(H + (1 - dEdge * 0.7) * (n - H) * 0.82);
            for (let y = top; y < Math.min(n, bot); y++) {
              water[y * n + x] = 0;
              bg.d[y * n + x] = y < top + 2 ? cliffC[2] : ((x + y) & 3) === 0 ? cliffC[0] : cliffC[1];
            }
          }
        }
        // Tiny pixel lighthouse on headland
        const lx = Math.round(cliffSide > 0 ? n * 0.84 : n * 0.16), ly = Math.round(H - 4.5 * s);
        rect(bg, lx - 1, ly - 4 * s, 3, 4 * s + 1, hx('#ece8dc'));
        rect(bg, lx - 1, ly - 2 * s, 3, 1, hx('#d44234'));
        put(bg, lx, ly - 5 * s, hx('#fff0a8'));
      } else {
        // Cloud Sea: soaring high above rolling multi-layer cumulus cloud decks with deep shadow valleys!
        const cRamp = [mix(low, TM.amb, 0.68), mix(low, TM.amb, 0.42), mix(low, TM.key, 0.26), mix(low, TM.sun, 0.68)];
        for (let y = H; y < n; y++) for (let x = 0; x < n; x++) bg.d[y * n + x] = cRamp[0];
        for (let layer = 0; layer < 4; layer++) {
          const ly = H - 1.5 * s + layer * (n - H + 3 * s) / 3.5;
          const cnt = 5 + layer * 2;
          const shadeK = layer === 0 ? 0.18 : layer === 3 ? 0 : 0.08;
          for (let k = 0; k < cnt; k++) {
            const cx = ((k + 0.25 + K.hash(k, layer, seed) * 0.55) / cnt) * n;
            const cr = (3.4 + K.hash(k, layer + 10, seed) * 2.4) * s;
            K.ell(bg, cx, ly, cr * 1.4, cr * 0.72, (x, y, nx, ny) => {
              const col = ny < -0.35 && nx * sunSide > -0.3 ? cRamp[3] : ny < 0.08 ? cRamp[2] : ny < 0.5 ? cRamp[1] : cRamp[0];
              return shadeK ? mix(col, TM.amb, shadeK) : col;
            });
          }
        }
      }
      // Night Glow tiny warm town/campfire lights along the ground
      if (TM.night && land !== 'Cloud Sea') {
        for (let k = 0; k < 14; k++) {
          const tx = Math.round(K.hash(k, 21, seed) * (n - 2) + 1), ty = Math.round(H + 1 + K.hash(k, 22, seed) * (n - H - 3));
          if (!water[ty * n + tx]) put(bg, tx, ty, k & 1 ? hx('#ffbe58') : hx('#ffe8a0'));
        }
      }

      // ---- Build the fleet (distinct layouts & silhouettes!)
      const PAT = ['stripes', 'gores', 'patched', 'zigzag', 'crown', 'chevron'];
      const balloons = [];
      if (fleet === 'Close-Up') {
        // 1 massive hero balloon + 2-3 tiny distant specks
        balloons.push({ id: 0, z: 1.0, r: 8.6 * s, x: n * (0.5 - sunSide * 0.14), base: H * 0.48, y: 0, vy: 0, ph: R.range(0, TAU), rot: R.range(0, 3), burn: 0.7, cool: 1.5, nb: 0, pat: R.pick(PAT), cols: [ENV[0], ENV[1], ENV[2]], G: 10, shape: R.pick(['classic', 'broad', 'scallop']) });
        const tinyN = R.int(2, 3);
        for (let k = 1; k <= tinyN; k++) balloons.push({ id: k, z: R.range(0.12, 0.32), r: R.range(1.4, 2.5) * s, x: n * (0.5 + sunSide * R.range(0.14, 0.4)), base: H * R.range(0.24, 0.64), y: 0, vy: 0, ph: R.range(0, TAU), rot: 0, burn: 0, cool: R.range(1, 5), nb: 0, pat: 'stripes', cols: [ENV[k & 3], ENV[(k + 1) & 3], ENV[(k + 2) & 3]], G: 6, shape: 'classic' });
      } else if (fleet === 'Convoy') {
        const cnt = R.int(6, 8), diag = R.bool() ? 1 : -1;
        for (let k = 0; k < cnt; k++) {
          const u = (k + 0.5) / cnt, z = 0.2 + 0.72 * (diag > 0 ? u : 1 - u);
          balloons.push({ id: k, z, r: (1.1 + 4.3 * Math.pow(z, 1.35)) * s, x: u * n, base: H * (0.2 + 0.58 * (diag > 0 ? 1 - u : u)), y: 0, vy: 0, ph: k * 0.9, rot: R.range(0, 3), burn: k === cnt - 1 ? 0.5 : 0, cool: R.range(0, 4), nb: 0, pat: R.pick(PAT), cols: [ENV[k & 3], ENV[(k + 1) & 3], ENV[(k + 2) & 3]], G: 8, shape: 'classic' });
        }
      } else if (fleet === 'Solo Drift') {
        balloons.push({ id: 0, z: 0.95, r: 7.2 * s, x: n * (0.5 + R.range(-0.14, 0.14)), base: H * R.range(0.42, 0.56), y: 0, vy: 0, ph: R.range(0, TAU), rot: R.range(0, 3), burn: 0.8, cool: 2, nb: 0, pat: R.pick(PAT), cols: [ENV[0], ENV[1], ENV[2]], G: 10, shape: 'scallop' });
        if (R.bool(0.5)) balloons.push({ id: 1, z: 0.15, r: 1.5 * s, x: n * (0.5 - sunSide * 0.34), base: H * 0.38, y: 0, vy: 0, ph: 1, rot: 0, burn: 0, cool: 4, nb: 0, pat: 'stripes', cols: [ENV[2], ENV[3], ENV[0]], G: 6, shape: 'classic' });
      } else if (fleet === 'Dirigible') {
        // Vintage blimp/airship + 2 companion balloons!
        balloons.push({ id: 0, z: 0.96, r: 6.2 * s, x: n * 0.48, base: H * 0.42, y: 0, vy: 0, ph: R.range(0, TAU), rot: 0, burn: 0, cool: 3, nb: 0, pat: 'dirigible', cols: [ENV[3], ENV[0], ENV[1]], G: 8, shape: 'dirigible' });
        for (let k = 1; k <= 2; k++) balloons.push({ id: k, z: R.range(0.28, 0.55), r: R.range(2.2, 3.8) * s, x: n * (k === 1 ? 0.18 : 0.82), base: H * R.range(0.32, 0.65), y: 0, vy: 0, ph: R.range(0, TAU), rot: R.range(0, 3), burn: 0, cool: R.range(0, 4), nb: 0, pat: R.pick(PAT), cols: [ENV[k & 3], ENV[(k + 2) & 3], ENV[(k + 1) & 3]], G: 8, shape: 'classic' });
      } else {
        // Classic Festival (home)
        const cnt = g.home ? 5 : R.int(4, 7);
        const slots = Array.from({ length: cnt }, (_, k) => k);
        for (let k = cnt - 1; k > 0; k--) { const j = R.int(0, k); [slots[k], slots[j]] = [slots[j], slots[k]]; }
        for (let k = 0; k < cnt; k++) {
          const z = k === 0 ? R.range(0.88, 1) : k === 1 ? R.range(0.5, 0.7) : R.range(0.08, 0.45);
          balloons.push({ id: k, z, r: (1 + 5.2 * Math.pow(z, 1.4)) * s, x: (slots[k] + R.range(0.25, 0.75)) / cnt * n, base: z > 0.8 ? H * R.range(0.42, 0.6) : H * (0.35 + 0.58 * (1 - z)) * R.range(0.6, 1), y: 0, vy: 0, ph: R.range(0, TAU), rot: R.range(0, 3), burn: 0, cool: R.range(0, 4), nb: 0, pat: k === 0 && g.home ? 'stripes' : R.pick(PAT), cols: [ENV[k & 3], ENV[(k + 1 + R.int(0, 2)) & 3], ENV[(k + 2) & 3]], G: R.pick([6, 8, 10]), shape: k === 0 && !g.home ? R.pick(['classic', 'broad', 'scallop']) : 'classic' });
        }
      }
      balloons.sort((a, b) => a.z - b.z);
      for (const b of balloons) { b.y = b.base + Math.sin(b.ph) * H * 0.1; b.tones = b.cols.map(K.tones); b.farT0 = K.tones(mix(b.cols[0], low, 0.15 + 0.3 * (1 - b.z))); }

      // Drifting clouds / birds
      const clouds = skyDet === 'Clouds' ? Array.from({ length: 4 }, (_, k) => ({ x: K.hash(k, 40, seed) * n, y: H * (0.14 + K.hash(k, 41, seed) * 0.42), w: (4.5 + K.hash(k, 42, seed) * 4) * s, sp: (0.3 + K.hash(k, 43, seed) * 0.4) * s })) : [];
      const birds = skyDet === 'Flock' ? Array.from({ length: 5 }, (_, k) => ({ x: n * 0.2 + k * 2.5 * s, y: H * 0.25 + Math.abs(k - 2) * 1.4 * s, ph: k * 0.8 })) : [];

      const Lr = K.layer(n), warm = hx('#ffb44a'), basketC = K.tones(hx('#8a5a32'));
      const sparks = [], rings = [];
      let rnd = 0, lastT = 0, dragWind = 0, dragX = 0, dragY = 0, dragOn = 0, prevDragX = -1;
      const h01 = () => K.hash(rnd++, 51, seed);

      function drawDirigible(b, t) {
        const rx = b.r * 1.65, ry = b.r * 0.72, cx = b.x, cy = b.y, dir = wind >= 0 ? 1 : -1;
        const bodyT = b.tones[0], stripeT = b.tones[1], finT = b.tones[2];
        for (let y = Math.max(0, Math.floor(cy - ry - 2)); y <= Math.min(n - 1, Math.ceil(cy + ry + 2)); y++) {
          const ny = (y + 0.5 - cy) / ry;
          if (Math.abs(ny) > 1) continue;
          const half = rx * Math.sqrt(1 - ny * ny);
          for (let x = Math.max(0, Math.round(cx - half)); x < Math.min(n, Math.round(cx + half)); x++) {
            const nx = (x + 0.5 - cx) / rx;
            const TN = Math.abs(ny) < 0.22 ? stripeT : bodyT;
            const l = -ny * 0.75 + nx * sunSide * 0.35 + 0.1;
            let c = l > 0.55 ? TN[4] : l > 0.1 ? TN[3] : l > -0.35 ? TN[2] : TN[1];
            if (TM.night || b.burn > 0) c = mix(c, warm, b.burn > 0 ? 0.3 : 0.12);
            Lr.d[y * n + x] = c;
          }
        }
        // Tail fins
        const tx = cx - dir * rx * 0.82;
        rect(Lr, tx - 1.5 * s, cy - ry * 0.95, 2.5 * s, ry * 0.5, finT[2]);
        rect(Lr, tx - 1.5 * s, cy + ry * 0.45, 2.5 * s, ry * 0.45, finT[1]);
        // Suspended gondola + lit cabin windows + rear prop
        const gy = cy + ry + 1.2 * s, gw = rx * 0.38, gh = Math.max(2, b.r * 0.32);
        line(Lr, cx - gw * 0.7, cy + ry * 0.85, cx - gw * 0.6, gy, ink);
        line(Lr, cx + gw * 0.7, cy + ry * 0.85, cx + gw * 0.6, gy, ink);
        rect(Lr, cx - gw, gy, gw * 2, gh, basketC[2]);
        for (let wx = -1; wx <= 1; wx++) put(Lr, cx + wx * 1.5 * s, gy + 1, warm);
        const px = cx - dir * (gw + 1.4), pf = ((t * 14) | 0) & 1;
        put(Lr, px, gy + 1, bodyT[4]); put(Lr, px, gy + (pf ? 0 : 2), bodyT[3]);
        commitBox(g, Lr, cx - rx - 3, cy - ry - 3, cx + rx + 3, gy + gh + 2, ink);
        if (b.burn > 0) fastGlow(g, cx, gy + 1, b.r * 0.9, warm, 3, 0.35);
      }

      function envelope(b, t) {
        if (b.shape === 'dirigible') { drawDirigible(b, t); return; }
        const { r, z } = b, cx = b.x, cy = b.y, mouth = cy + 1.25 * r;
        const glowK = b.burn > 0 ? 1 : (TM.night ? 0.62 : 0);
        if (r < 2.4 * s && r < 3) {
          const TN = b.farT0, x0 = Math.round(cx), y0 = Math.round(cy);
          const colA = TM.night ? mix(TN[2], warm, 0.5) : TN[2], colB = TM.night ? mix(TN[3], warm, 0.65) : TN[3];
          if (r < 1.8) { rect(Lr, x0 - 1, y0 - 1, 2, 2, colA); put(Lr, sunSide > 0 ? x0 : x0 - 1, y0 - 1, colB); put(Lr, sunSide > 0 ? x0 : x0 - 1, y0 + 1, TN[1]); put(Lr, sunSide > 0 ? x0 - 1 : x0, y0 + 2, ink); commitBox(g, Lr, x0 - 2, y0 - 2, x0 + 2, y0 + 3, 0); return; }
          K.ell(Lr, cx, cy, r, r * 0.95, (x, y, nx) => Math.abs(nx) < 0.3 && r > 2 ? b.tones[1][2] : nx * sunSide > 0.2 ? colB : colA);
          put(Lr, cx, cy + r, TN[1]); put(Lr, cx, cy + r + 1, ink);
          commitBox(g, Lr, cx - r - 1, cy - r - 1, cx + r + 1, cy + r + 2, 0);
          return;
        }
        const G = b.G, rot = b.rot + t * 0.05, broad = b.shape === 'broad' ? 1.12 : 1;
        const flk = glowK ? (0.55 * glowK) * (0.85 + 0.15 * Math.sin(t * 24 + b.id)) : 0;
        for (let y = Math.max(0, Math.floor(cy - r)); y < Math.min(n, Math.ceil(mouth)); y++) {
          const dy = (y + 0.5 - cy) / r;
          const half = (dy < 0.25 ? r * Math.sqrt(Math.max(0, 1 - dy * dy)) : r * 0.968 * (1 - Math.pow((dy - 0.25), 1.3) * 0.72)) * broad;
          const gk = flk ? step((dy + 0.35) / 1.55, 3) * flk : 0;
          const row = y * n;
          for (let x = Math.max(0, Math.round(cx - half)); x < Math.min(n, Math.round(cx + half)); x++) {
            const nx = clamp((x + 0.5 - cx) / half, -0.999, 0.999), u = Math.asin(nx) + rot, gu = u / Math.PI * G, gi = Math.floor(gu), gf = gu - gi;
            let ci;
            if (b.pat === 'stripes') ci = gi & 1;
            else if (b.pat === 'gores') ci = ((gi % 3) + 3) % 3;
            else if (b.pat === 'patched') ci = Math.floor(K.hash(gi, Math.floor((dy + 1) * 2.5), b.id + seed) * 3);
            else if (b.pat === 'zigzag') ci = dy < -0.55 ? 1 : dy + 0.1 > Math.abs(gf - 0.5) * 0.7 + 0.05 && dy < 0.55 + Math.abs(gf - 0.5) * 0.5 ? 2 : 0;
            else if (b.pat === 'chevron') ci = (Math.floor((dy + 1.2) * 3 + Math.abs(nx) * 2.2) % 3 + 3) % 3;
            else ci = dy < -0.35 ? 1 : dy > 0.75 ? 2 : (gi & 1) ? 0 : 1;
            const TN = b.tones[ci], l = nx * sunSide * 0.8 - dy * 0.35 + 0.15;
            let c = l > 0.72 ? TN[3] : l > 0 ? TN[2] : l > -0.55 ? TN[1] : TN[0];
            if (r > 5 && gf < 0.12 && b.pat !== 'patched') c = TN[1];
            if (b.shape === 'scallop' && dy > 0.62 && dy < 0.78 && ((gi & 1) === 0)) c = b.tones[1][3];
            if (l > 0.8 && dy > -0.75 && dy < -0.35 && Math.abs(nx * sunSide - 0.55) < 0.12) c = TN[4];
            if (gk > 0) c = mix(c, warm, gk);
            else if (time !== 'Morning') c = mix(c, TM.amb, 0.12);
            Lr.d[row + x] = c;
          }
        }
        const mw = r * 0.27, by = mouth + r * 0.32, bw = Math.max(1, r * 0.28), bh = Math.max(1.5, r * 0.26);
        rect(Lr, cx - mw, mouth - 1, 2 * mw, 1, ink);
        line(Lr, cx - mw, mouth, cx - bw, by, ink); line(Lr, cx + mw - 1, mouth, cx + bw - 1, by, ink);
        rect(Lr, cx - bw, by, 2 * bw, bh, basketC[2]); rect(Lr, cx - bw, by, 2 * bw, 1, basketC[3]);
        if (r > 4) rect(Lr, cx - bw, by + bh - 1, 2 * bw, 1, basketC[1]);
        if (r > 7 * s) { put(Lr, cx - bw * 0.3, by - 1, ink); put(Lr, cx + bw * 0.3, by - 1, ink); }
        commitBox(g, Lr, cx - r * broad - 2, cy - r - 2, cx + r * broad + 2, by + bh + 2, ink);
      }

      function flame(b, t) {
        if (b.shape === 'dirigible' || (b.burn <= 0 && !TM.night) || b.r < 2.4 * s) return;
        const mouth = b.y + 1.25 * b.r, sc = b.r > 6 * s ? 2 : 1, fr = FLAME[(t * 12 + b.id | 0) % 3];
        fastGlow(g, b.x, mouth, b.r * (b.burn > 0 ? 0.95 : 0.7), warm, 3, b.burn > 0 ? 0.38 : 0.24);
        if (b.burn > 0) K.blit(g, fr, b.x - 1.5 * sc, mouth - 1 - sc, { o: hx('#ff7a2a'), y: hx('#ffd04a'), w: hx('#fff6d8') }, false, sc);
      }

      return (t) => {
        const dt = Math.min(0.2, t - lastT); lastT = t;
        for (const tp of g.input.taps()) {
          const tx = tp.x * n, ty = tp.y * n;
          let best = null, bd = 1e9;
          for (const b of balloons) { const dd = Math.hypot(tx - b.x, ty - (b.y + 0.4 * b.r)) / (0.5 + b.z); if (dd < bd) { bd = dd; best = b; } }
          if (best) { best.burn = 1.8; best.vy -= 2.6 * s; best.cool = t + 2.6; }
          rings.push({ x: tx, y: ty, r: 1, max: 7.5 * s });
          for (let q = 0; q < 9; q++) {
            const a = q / 9 * TAU + h01() * 0.35;
            sparks.push({ x: tx, y: ty, vx: Math.cos(a) * 5 * s, vy: Math.sin(a) * 4 * s - 2 * s, age: 0, life: 0.65 + h01() * 0.4, col: q & 1 ? hx('#fff4c8') : hx('#ffaa3c') });
          }
        }
        if (g.input.down && g.input.inside) {
          const px = g.input.x * n, py = g.input.y * n;
          if (prevDragX >= 0) dragWind = clamp(dragWind * 0.7 + (px - prevDragX) * 0.6, -4.5, 4.5);
          prevDragX = px; dragX = px; dragY = py; dragOn = 1;
          for (const b of balloons) {
            const dx = px - b.x, dy = py - b.y;
            if (dx * dx + dy * dy < 380 * s * s) { b.vy -= 2.2 * s * dt; b.burn = Math.max(b.burn, 0.35); }
          }
        } else { prevDragX = -1; dragWind *= 0.9; dragOn = Math.max(0, dragOn - dt * 3); }

        d.set(bg.d);
        // Water reflections (River Valley, Alpine lake, Coast)
        if (land === 'River Valley' || land === 'Alpine Peaks' || land === 'Coast') {
          for (let y = H; y < n; y++) for (let x = 0; x < n; x++) {
            const i = y * n + x; if (!water[i]) continue;
            const my = clamp(2 * H - y - 1, 0, H - 1), src = bg.d[my * n + x];
            const rip = ((x * 3 + y * 7 + Math.floor(t * 3)) % 13) < 2;
            const sunny = Math.abs(x + 0.5 - sunX) < (1.2 + (y - H) * 0.25) * s && ((y + Math.floor(t * 4)) & 1);
            d[i] = sunny ? mix(TM.glow, TM.sun, 0.55) : rip ? mix(src, TM.sun, 0.35) : shade(src, 0.8);
          }
        }
        // Coast tiny sailboat drifting
        if (land === 'Coast') {
          const bx = ((n * (sunSide > 0 ? 0.28 : 0.72) + t * 0.55 * wind * s) % n + n) % n, by = H + Math.round((n - H) * 0.45);
          if (water[by * n + Math.round(bx)]) { put(g, bx, by, ink); put(g, bx + 1, by, ink); put(g, bx, by - 1, hx('#f4efe4')); put(g, bx, by - 2, hx('#f4efe4')); }
        }
        // Drifting clouds
        if (clouds.length) {
          const cTop = mix(low, TM.sun, 0.65), cBot = mix(low, TM.amb, 0.25);
          for (const cl of clouds) {
            const cx = ((cl.x + t * cl.sp * (wind >= 0 ? 1 : -1)) % (n + cl.w * 2) + n + cl.w * 2) % (n + cl.w * 2) - cl.w;
            K.ell(g, cx, cl.y, cl.w, cl.w * 0.36, (x, y, nx, ny) => ny < 0.15 ? cTop : cBot);
          }
        }
        // Morning/dawn mist
        if (skyDet === 'Mist' && time !== 'Morning') {
          const mc = mix(low, TM.sun, 0.25);
          for (let y = Math.max(0, H - 1); y < H + 4 * s && y < n; y++) for (let x = 0; x < n; x++) {
            const v = K.hash(Math.floor((x + t * 0.8) / (3 * s)), Math.floor(y / 2), seed + 9) * (1 - (y - H + 1) / (4 * s + 1));
            if (v > 0.5) d[y * n + x] = mix(d[y * n + x], mc, 0.38);
          }
        }
        // Migrating V-flock of birds
        if (birds.length) {
          const bCol = shade(TM.amb, 0.55);
          for (const bd of birds) {
            const bx = ((bd.x + t * 2.8 * s) % (n + 10)) - 5, by = bd.y + Math.sin(t * 2 + bd.ph) * 1.2 * s;
            const flap = Math.sin(t * 9 + bd.ph) > 0 ? -1 : 0;
            put(g, bx, by, bCol); put(g, bx - 1, by + flap, bCol); put(g, bx + 1, by + flap, bCol);
          }
        }
        // Thermal wind streaks while holding/dragging
        if (dragOn > 0.1) {
          const wc = mix(TM.sun, low, 0.3), dir = dragWind >= 0 ? 1 : -1;
          for (let k = -1; k <= 1; k++) {
            const ox = ((t * 22 * dir) % 6);
            line(g, dragX - 4 * s + ox * 0.4, dragY + k * 2.5 * s, dragX + 4 * s + ox * 0.4, dragY + k * 2.5 * s - 1.2 * s, wc);
          }
        }

        for (const b of balloons) {
          const target = b.base + Math.sin(t * 0.08 + b.ph) * H * 0.11;
          if (b.burn <= 0 && b.y > target && t > b.cool) { b.burn = 0.7 + K.hash(b.id, b.nb, seed) * 0.9; b.cool = t + 2 + K.hash(b.id, b.nb++, seed + 1) * 5; }
          if (b.burn > 0) { b.vy -= 2.4 * s * dt * (0.3 + b.z); b.burn -= dt; } else b.vy += 0.5 * s * dt * (0.3 + b.z);
          b.vy = clamp(b.vy * 0.985, -2.8 * s, 1.5 * s); b.y += b.vy * dt;
          if (b.y < b.r + 1) { b.y = b.r + 1; b.vy = Math.max(0, b.vy); }
          b.x += (wind + dragWind * 0.9) * (0.25 + 0.75 * b.z) * s * dt;
          if (b.x > n + 2 * b.r) b.x = -2 * b.r; if (b.x < -2 * b.r) b.x = n + 2 * b.r;
          envelope(b, t);
          flame(b, t);
        }
        for (let i = rings.length - 1; i >= 0; i--) {
          const rp = rings[i]; rp.r += 12 * s * dt;
          if (rp.r > rp.max) { rings.splice(i, 1); continue; }
          ring(g, rp.x, rp.y, rp.r, mix(TM.sun, warm, 0.5));
        }
        for (let i = sparks.length - 1; i >= 0; i--) {
          const sp = sparks[i]; sp.age += dt;
          if (sp.age >= sp.life) { sparks.splice(i, 1); continue; }
          sp.x += sp.vx * dt; sp.y += sp.vy * dt; sp.vy -= 1.5 * s * dt;
          put(g, sp.x, sp.y, sp.col);
        }

        // Rare Find overlays on Hot Air Balloons (Golden Sunburst / Sky Biplane)
        if (rfBal.tier === 1) {
          // Rare · Golden Sunburst: shimmering golden crepuscular rays fanning from sun/moon + twinkling sky motes!
          const rayC = hx('#fff2b8'), moteC = hx('#ffe27a');
          for (let ray = 0; ray < 4; ray++) {
            const ang = (sunSide > 0 ? 1.85 : 0.45) + ray * 0.26 + Math.sin(t * 0.6 + ray) * 0.04;
            const dx = Math.cos(ang), dy = Math.sin(ang);
            for (let q = 4; q < Math.round(24 * s); q += 2) {
              const px = Math.round(sunX + dx * q), py = Math.round(sunY + dy * q);
              if (px >= 0 && px < n && py >= 0 && py < H) d[py * n + px] = mix(d[py * n + px], rayC, 0.34 * (1 - q / (26 * s)));
            }
          }
          for (let q = 0; q < 6; q++) {
            const mx = Math.round((sunX + Math.sin(t * 0.9 + q * 1.7) * 14 * s + n) % n);
            const my = Math.round(4 + ((q * 5 + t * 2.5) % Math.max(8, H - 6)));
            if (Math.sin(t * 3.8 + q * 2.1) > 0.25) put(g, mx, my, (q & 1) ? rayC : moteC);
          }
        } else if (rfBal.tier === 2) {
          // Secret · Sky Biplane: cheerful vintage crimson-and-cream biplane puttering across the sky with puff trail!
          const px = ((n * 0.5 + balPlaneDir * t * 4.5 * s) % (n + 16) + (n + 16)) % (n + 16) - 8;
          const py = Math.round(H * balPlaneY + Math.sin(t * 2.4) * 1.2 * s);
          const ix = Math.round(px), dir = balPlaneDir;
          const pRed = hx('#d93038'), pHi = hx('#ff7668'), pCream = hx('#f8f2e0'), pProp = hx('#dce8f8');
          // Trailing tiny white skywriting smoke puffs
          for (let q = 1; q <= 3; q++) {
            const sx = ix - dir * (4 + q * 3), sy = py + (((q + ((t * 4) | 0)) & 1) ? 0 : -1);
            if (sx >= 0 && sx < n && sy >= 0 && sy < H) d[sy * n + sx] = mix(d[sy * n + sx], pCream, 0.85 - q * 0.18);
          }
          // Fuselage + tail fin
          put(g, ix - dir * 3, py - 1, pRed);
          put(g, ix - dir * 3, py, pRed); put(g, ix - dir * 2, py, pRed); put(g, ix - dir * 1, py, pHi);
          put(g, ix, py, pRed); put(g, ix + dir * 1, py, pHi); put(g, ix + dir * 2, py, pCream);
          // Classic twin biplane wings (upper + lower) + spinning propeller!
          put(g, ix - dir * 1, py - 2, pCream); put(g, ix, py - 2, pCream); put(g, ix + dir * 1, py - 2, pCream);
          put(g, ix, py + 1, pCream); put(g, ix + dir * 1, py + 1, pCream);
          const spinF = ((t * 16) | 0) & 1;
          put(g, ix + dir * 3, py + (spinF ? -1 : 1), pProp);
          put(g, ix + dir * 3, py, pCream);
        }
      };
    },
  });

  // ================================================================
  // 2. ROCKET LAUNCH
  // ================================================================
  const ROCKET_TIMES = {
    Night: { sky: pal(['#0a0822', '#0e1032', '#121a44', '#182656', '#1f3466']), amb: hx('#141c40'), smoke: pal(['#2a2848', '#3e4266', '#5a6486', '#7e8ea8']), stars: 65, beams: 1 },
    Dawn: { sky: pal(['#1c2252', '#33386e', '#5e4e86', '#a86a8a', '#e49e88']), amb: hx('#2c2c5c'), smoke: pal(['#4a4468', '#726a8c', '#a69cb4', '#d8ccd2']), stars: 16, sun: hx('#fff0c8'), glow: hx('#ffc090') },
    Day: { sky: pal(['#2c5cac', '#3a70be', '#5088cc', '#72a4da', '#9cc2e6']), amb: hx('#46689a'), smoke: pal(['#76869e', '#9eaabe', '#c6cedc', '#e8ecf0']), stars: 0, clouds: 1 },
    Dusk: { sky: pal(['#1a1644', '#342260', '#5a2c66', '#8a3c60', '#c05a52', '#ec9050']), amb: hx('#2a1e4a'), smoke: pal(['#463858', '#6e5470', '#a27c86', '#d8aa9c']), stars: 10, sun: hx('#ffe0a0'), glow: hx('#ff9a50') },
    Eclipse: { sky: pal(['#0b0a22', '#18143a', '#2c1e52', '#522c5c', '#8e4c4a', '#d8884c']), amb: hx('#1e163c'), smoke: pal(['#342648', '#563c5c', '#825c6c', '#bc8e84']), stars: 48, eclipse: 1 },
  };
  const ROCKET_COLS = {
    'Red & White': ['#eceae4', '#d8402e'],
    Cobalt: ['#eceae4', '#2f64b8'],
    Tangerine: ['#b8c0cc', '#f08a2a'],
    'Teal & Cream': ['#efe4cc', '#2a9a94'],
    'Obsidian Gold': ['#34323c', '#e8b434'],
    'Sage & Coral': ['#b8d2be', '#dc5448'],
  };

  // ---- Legendaries for Rocket Launch
  function makeRocketLeg(leg, n, d, g) {
    const R = leg.R, s = n / 40, seed = R.int(1, 999);
    const side = R.bool() ? 1 : -1;
    const padX = Math.round(n * (0.5 - side * R.range(0.04, 0.14)));
    const H = Math.round(n * 0.62), G = Math.round(n * 0.84), platH = Math.round(1.5 * s);
    const L = R.range(13, 17) * s, w = Math.max(1.6, L * 0.125), pitch = side * R.range(0.5, 0.78);
    const Lr = K.layer(n);
    const MAXP = 120, px = new Float32Array(MAXP), py = new Float32Array(MAXP), pr = new Float32Array(MAXP), pm = new Float32Array(MAXP), pvx = new Float32Array(MAXP), pvy = new Float32Array(MAXP), page = new Float32Array(MAXP), plife = new Float32Array(MAXP);
    let head = 0, rnd = 0;
    const h01 = () => K.hash(rnd++, 71, seed);
    const puff = (x, y, vx, vy, r, rm, life) => { const i = head; head = (head + 1) % MAXP; px[i] = x; py[i] = y; pvx[i] = vx; pvy[i] = vy; pr[i] = r; pm[i] = rm; page[i] = 0; plife[i] = life; };
    const pings = [], sparks = [];
    const addSpark = (x, y, vx, vy, life, col) => { if (sparks.length < 60) sparks.push({ x, y, vx, vy, age: 0, life, col }); };

    // ---------- Legendary 0: Hexgrid Ignition ----------
    if (leg.id === 0) {
      const gridPulse = R.pick(['Tron Cyan', 'Solar Amber', 'Synth Magenta']);
      const arena = R.pick(['Hex Horizon', 'Energy Dome', 'Circuit Deck']);
      const trailStyle = R.pick(['Light Ribbons', 'Shock Rings', 'Data Sparks']);
      T(g, 'Grid Pulse', gridPulse); T(g, 'Arena', arena); T(g, 'Trail', trailStyle);

      const PULSES = {
        'Tron Cyan': { void: pal(['#050614', '#080b22', '#0d1236', '#141c4c']), ne: pal(['#0e4a8a', '#1cb4f0', '#6cf2ff', '#ecfeff']), acc: pal(['#c85618', '#ff9e2c', '#ffe882']) },
        'Solar Amber': { void: pal(['#0a0514', '#140a24', '#201038', '#30184e']), ne: pal(['#8c3410', '#f47a1c', '#ffd048', '#fff8d4']), acc: pal(['#1a88c8', '#4ceeff', '#d8fcff']) },
        'Synth Magenta': { void: pal(['#070516', '#100a28', '#1b1240', '#281c58']), ne: pal(['#7c1a6e', '#e63cc2', '#ff8ce8', '#ffeefc']), acc: pal(['#1888c4', '#42e8ff', '#e2fdff']) },
      };
      const PL = PULSES[gridPulse], NE = PL.ne, AC = PL.acc, VD = PL.void;
      const bg = K.layer(n), hexMask = new Uint8Array(n * n);
      grad(bg, 0, H, VD);
      // Arena upper architecture in pitch-dark indigo/obsidian void
      if (arena === 'Energy Dome') {
        for (let ri = 0; ri < 3; ri++) ring(bg, n * 0.5, H + 3 * s, (13 + ri * 7.5) * s, mix(VD[1], NE[0], 0.65 - ri * 0.12), 0.72);
        for (let k = 0; k < 5; k++) {
          const a = Math.PI + (k + 0.5) / 5 * Math.PI;
          line(bg, n * 0.5, H + 3 * s, n * 0.5 + Math.cos(a) * n * 0.75, H + 3 * s + Math.sin(a) * n * 0.55, mix(VD[1], NE[0], 0.45));
        }
      } else if (arena === 'Hex Horizon') {
        for (const px0 of [Math.round(n * 0.14), Math.round(n * 0.86)]) {
          const ph = Math.round(9 * s);
          rect(bg, px0 - 1, H - ph, 3, ph, VD[2]);
          line(bg, px0, H - ph, px0, H, NE[1]);
          put(bg, px0, H - ph - 1, AC[2]);
        }
      } else {
        // Circuit Deck glowing power-bus conduits feeding into the arena
        for (const cy of [H - Math.round(5 * s), H - Math.round(10 * s)]) {
          line(bg, 1, cy, Math.round(n * 0.24), cy, NE[0]); line(bg, Math.round(n * 0.24), cy, Math.round(n * 0.3), H, NE[1]);
          line(bg, n - 2, cy, Math.round(n * 0.76), cy, NE[0]); line(bg, Math.round(n * 0.76), cy, Math.round(n * 0.7), H, NE[1]);
          put(bg, Math.round(n * 0.24), cy, AC[1]); put(bg, Math.round(n * 0.76), cy, AC[1]);
        }
      }
      // Subtle ambient horizon neon strip
      for (let x = 0; x < n; x++) {
        if (H > 1) bg.d[(H - 1) * n + x] = mix(bg.d[(H - 1) * n + x], NE[1], 0.42);
        bg.d[H * n + x] = NE[2];
      }
      // Perspective glowing hexagonal energy grid floor (crisp dark obsidian cells + razor neon hex walls!)
      const s3 = 1.7320508;
      for (let y = H + 1; y < n; y++) {
        const p = (y - H + 0.5) / Math.max(1, n - H);
        const z = 1 / (p + 0.2);
        const thresh = 0.905 - p * 0.035;
        for (let x = 0; x < n; x++) {
          const wx = (x + 0.5 - n * 0.5) * z * 0.13;
          const wy = z * 0.26;
          const hx1 = Math.abs(((wx % 1) + 1.5) % 1 - 0.5), hy1 = Math.abs(((wy % s3) + s3 * 1.5) % s3 - s3 * 0.5);
          const hx2 = Math.abs((((wx + 0.5) % 1) + 1.5) % 1 - 0.5), hy2 = Math.abs((((wy + s3 * 0.5) % s3) + s3 * 1.5) % s3 - s3 * 0.5);
          const d1 = Math.max(hx1 * 2, hx1 + hy1 * s3);
          const d2 = Math.max(hx2 * 2, hx2 + hy2 * s3);
          const edge = Math.min(d1, d2);
          const i = y * n + x;
          if (edge > thresh) {
            hexMask[i] = 1;
            bg.d[i] = p > 0.3 ? NE[2] : NE[1];
          } else if (edge > thresh - 0.09) {
            bg.d[i] = mix(VD[0], NE[0], 0.45);
          } else {
            bg.d[i] = VD[0];
          }
        }
      }
      // Laser wireframe launch gantry + glowing pad ring
      const tx = Math.round(padX - side * (w + 4.2 * s)), tw = Math.max(2, Math.round(2.1 * s)), tTop = Math.round(G - platH - L - 2 * s);
      for (let y = tTop; y < G; y++) {
        put(bg, tx - tw, y, NE[1]); put(bg, tx + tw, y, NE[1]);
        if ((y - tTop) % Math.max(3, Math.round(3.5 * s)) === 0) line(bg, tx - tw, y, tx + tw, y, NE[0]);
      }
      rect(bg, tx - tw - 1, tTop - 1, tw * 2 + 3, 1, NE[2]);
      rect(bg, padX - 8 * s, G, 16 * s, 2, VD[2]);
      rect(bg, padX - 8 * s, G, 16 * s, 1, NE[3]);

      let phase = 'pad', since = 0, launchAt = 0.3, rx = padX, ry = G - platH, ang = 0, v = 0, flameK = 0, lastT = 0, boost = 0, nextWave = 0;
      const trailPts = [], waves = [];
      return (t) => {
        const dt = Math.min(0.2, t - lastT); lastT = t;
        for (const tp of g.input.taps()) {
          const tx0 = tp.x * n, ty0 = tp.y * n;
          waves.push({ x: tx0, y: ty0, r: 1, max: 18 * s, floor: ty0 > H, col: AC[2] });
          for (let q = 0; q < 10; q++) { const a = q / 10 * TAU; addSpark(tx0, ty0, Math.cos(a) * 6.5 * s, Math.sin(a) * 6.5 * s, 0.65, q & 1 ? NE[3] : AC[1]); }
          if (phase === 'pad') launchAt = Math.min(launchAt, t);
          else if (phase === 'climb') { boost = 0.8; v += 4.5 * s; waves.push({ x: rx, y: ry, r: 1.5, max: 14 * s, floor: false, col: NE[3] }); }
          else { phase = 'pad'; since = 0; launchAt = t + 0.15; rx = padX; ry = G - platH; ang = 0; v = 0; trailPts.length = 0; }
        }
        const holding = g.input.down && g.input.inside;
        since += dt; boost = Math.max(0, boost - dt);
        if (phase === 'pad' && t >= launchAt && !holding) { phase = 'ignite'; since = 0; }
        if (phase === 'ignite' && since > 0.65) { phase = 'climb'; since = 0; v = 0; waves.push({ x: padX, y: G, r: 2, max: n * 0.72, floor: true, col: NE[3] }); }
        if (phase === 'climb' && (ry < -4 * s || rx < -L || rx > n + L)) { phase = 'gone'; since = 0; }
        if (phase === 'gone' && since > 3.2) { phase = 'pad'; since = 0; launchAt = t + 2.2; rx = padX; ry = G - platH; ang = 0; v = 0; trailPts.length = 0; }

        flameK = phase === 'ignite' || (phase === 'pad' && holding) ? Math.min(1, since / 0.35 + (holding ? 0.85 : 0)) : phase === 'climb' ? 1 : Math.max(0, flameK - dt * 4);
        if (flameK > 0.4 && t >= nextWave) {
          nextWave = t + 0.55;
          waves.push({ x: padX, y: G, r: 2 * s, max: n * 0.68, floor: true, col: NE[3] });
          if (phase === 'climb' && trailStyle === 'Shock Rings') waves.push({ x: rx, y: ry, r: 1.2 * s, max: 9 * s, floor: false, col: AC[2] });
        }
        if (phase === 'climb') {
          const alt = G - platH - ry;
          v += (3.0 + Math.min(4, since) * 0.9) * s * dt;
          let targAng = pitch * Math.pow(clamp((alt - 3 * s) / (20 * s), 0, 1), 1.15);
          if (holding) targAng = clamp(Math.atan2(g.input.x * n - rx, -(g.input.y * n - ry)), -1.1, 1.1);
          ang += (targAng - ang) * Math.min(1, dt * 6);
          rx += Math.sin(ang) * v * dt; ry -= Math.cos(ang) * v * dt;
          if (trailPts.length === 0 || Math.hypot(rx - trailPts[trailPts.length - 1][0], ry - trailPts[trailPts.length - 1][1]) > 1.2) {
            trailPts.push([rx, ry, Math.cos(ang), Math.sin(ang)]);
            if (trailPts.length > 48) trailPts.shift();
          }
          if (trailStyle === 'Data Sparks' && ((t * 12) | 0) % 2 === 0) addSpark(rx + (h01() - 0.5) * 3 * s, ry, (h01() - 0.5) * 8 * s, 3 * s, 0.7, h01() > 0.5 ? NE[3] : AC[1]);
        }

        d.set(bg.d);
        // Pulsing beacon on laser gantry + Circuit Deck energy packets
        put(g, tx, tTop - 2, ((t * 5) | 0) & 1 ? AC[2] : NE[1]);
        if (arena === 'Circuit Deck') {
          const u = (t * 0.9) % 1;
          put(g, u * n * 0.24, H - Math.round(5 * s), NE[3]);
          put(g, n - 1 - u * n * 0.24, H - Math.round(5 * s), NE[3]);
        }
        // Expanding neon arena shockwaves (energizing hex grid pixels as they sweep!)
        for (let i = waves.length - 1; i >= 0; i--) {
          const wv = waves[i]; wv.r += 24 * s * dt;
          if (wv.r > wv.max) { waves.splice(i, 1); continue; }
          if (wv.floor) {
            const asp = 0.34, st = Math.max(24, Math.round(wv.r * 5));
            for (let k = 0; k < st; k++) {
              const a = k / st * TAU, wx = Math.round(wv.x + Math.cos(a) * wv.r), wy = Math.round(wv.y + Math.sin(a) * wv.r * asp);
              if (wx >= 0 && wx < n && wy > H && wy < n) {
                const idx = wy * n + wx;
                d[idx] = hexMask[idx] ? NE[3] : mix(d[idx], wv.col, 0.65);
              }
            }
          } else {
            ring(g, wv.x, wv.y, wv.r, wv.col);
          }
        }
        // Blazing neon ground reflection glow under rocket nozzle
        if (flameK > 0) fastGlow(g, rx, Math.min(G, ry + 1.5 * s), (8.5 + 4.5 * flameK) * s, NE[1], 3, 0.42 * flameK);

        // Trailing hard-light arcs behind rocket
        if (trailPts.length > 1) {
          for (let i = 1; i < trailPts.length; i++) {
            const p0 = trailPts[i - 1], p1 = trailPts[i], fresh = i / trailPts.length;
            const col = fresh > 0.65 ? NE[3] : fresh > 0.3 ? NE[2] : NE[1];
            line(g, p0[0], p0[1], p1[0], p1[1], col);
            if (trailStyle === 'Light Ribbons' && fresh > 0.25) {
              const off = 1.4 * s * fresh;
              line(g, p0[0] - p0[2] * off, p0[1] - p0[3] * off, p1[0] - p1[2] * off, p1[1] - p1[3] * off, AC[1]);
              line(g, p0[0] + p0[2] * off, p0[1] + p0[3] * off, p1[0] + p1[2] * off, p1[1] + p1[3] * off, NE[2]);
            }
          }
        }
        // Hard-light obsidian + neon laser wireframe rocket
        if (phase !== 'gone') {
          const ax = Math.sin(ang), ay = -Math.cos(ang), nx = -ay, ny = ax;
          const tipX = rx + ax * L, tipY = ry + ay * L;
          const x0 = Math.min(rx, tipX) - w * 3.2, x1 = Math.max(rx, tipX) + w * 3.2, y0 = Math.min(ry, tipY) - w * 3.2, y1 = Math.max(ry, tipY) + w * 3.2;
          for (let y = Math.max(0, Math.floor(y0)); y <= Math.min(n - 1, Math.ceil(y1)); y++) for (let x = Math.max(0, Math.floor(x0)); x <= Math.min(n - 1, Math.ceil(x1)); x++) {
            const qx = x + 0.5 - rx, qy = y + 0.5 - ry, u = (qx * ax + qy * ay) / L, vv = qx * nx + qy * ny, av = Math.abs(vv);
            if (u < 0 || u > 1) continue;
            const half = u < 0.72 ? w : w * Math.cos((u - 0.72) / 0.28 * Math.PI * 0.5);
            const inFin = u < 0.3 && av < w + w * 1.45 * (1 - u / 0.3);
            if (av < half) {
              const spine = av < 0.55;
              const ringBand = Math.abs(u - 0.64) < 0.05 || Math.abs(u - 0.26) < 0.045;
              Lr.d[y * n + x] = ringBand ? AC[2] : spine ? NE[2] : VD[1];
            } else if (inFin) {
              Lr.d[y * n + x] = u < 0.08 ? AC[1] : VD[2];
            }
          }
          // Razor-bright neon laser contour outline around the rocket!
          commitBox(g, Lr, x0, y0, x1, y1, NE[3]);
          // Hard-light neon thruster lance
          if (flameK > 0) {
            const flen = (7.5 + 3.2 * (boost > 0 ? 1.5 : 0) + 2 * K.hash((t * 12) | 0, 3, seed)) * s * flameK;
            const ex = rx - ax * flen, ey = ry - ay * flen;
            K.thick(g, rx, ry, ex, ey, Math.max(2, Math.round(w * 1.25)), NE[1]);
            K.thick(g, rx, ry, rx - ax * flen * 0.75, ry - ay * flen * 0.75, Math.max(1, Math.round(w * 0.75)), NE[2]);
            line(g, rx, ry, rx - ax * flen * 0.55, ry - ay * flen * 0.55, NE[3]);
          }
        }
        if (holding) {
          const hx0 = g.input.x * n, hy0 = g.input.y * n;
          ring(g, hx0, hy0, 2.8 * s, AC[2]); put(g, hx0, hy0, NE[3]);
        }
        for (let i = sparks.length - 1; i >= 0; i--) {
          const sp = sparks[i]; sp.age += dt;
          if (sp.age >= sp.life) { sparks.splice(i, 1); continue; }
          sp.x += sp.vx * dt; sp.y += sp.vy * dt;
          put(g, sp.x, sp.y, sp.col);
        }
      };
    }

    // ---------- Legendary 1: Cosmic Void ----------
    if (leg.id === 1) {
      const nebula = R.pick(['Amethyst Veil', 'Turquoise Rift', 'Solar Ember']);
      const body = R.pick(['Ringed Giant', 'Twin Moons', 'Eclipse Wormhole']);
      const surf = R.pick(['Crater Basalt', 'Crystal Spires', 'Obsidian Flats']);
      T(g, 'Nebula', nebula); T(g, 'Horizon Body', body); T(g, 'Surface', surf);

      const NEBS = {
        'Amethyst Veil': { sky: pal(['#08061a', '#120c2c', '#201442', '#321c58']), neb: pal(['#662488', '#a83c9c', '#e67cc2']), ion: pal(['#5634cc', '#a44ef0', '#64ecff', '#f0fcff']), rock: pal(['#1a1430', '#2c2448', '#463c68']) },
        'Turquoise Rift': { sky: pal(['#060d1c', '#0a1830', '#102846', '#183c5c']), neb: pal(['#186684', '#28a2b2', '#7ce6dc']), ion: pal(['#1868c8', '#34c4ec', '#a8f8ff', '#f2feff']), rock: pal(['#121e30', '#20324c', '#365070']) },
        'Solar Ember': { sky: pal(['#0d081a', '#1c0e28', '#301634', '#4a2238']), neb: pal(['#982c38', '#dc5838', '#f8a454']), ion: pal(['#d63828', '#ff8c34', '#ffe078', '#fff8dc']), rock: pal(['#221426', '#382236', '#56384c']) },
      };
      const NB = NEBS[nebula], ink = hx('#0c0a1c'), chrome = pal(['#444c68', '#7884a4', '#b8c4dc', '#eef4ff']);
      const bg = K.layer(n);
      grad(bg, 0, H, NB.sky);
      // Swirling dithered nebula ribbon precomputed once
      for (let y = 0; y < H; y++) for (let x = 0; x < n; x++) {
        const v = Math.sin(x * 0.1 / s + y * 0.14 / s + seed) * Math.cos(x * 0.06 / s - y * 0.08 / s + 1.2);
        if (v > 0.25) bg.d[y * n + x] = mix(bg.d[y * n + x], NB.neb[v > 0.65 ? 2 : v > 0.45 ? 1 : 0], v > 0.55 ? 0.5 : 0.28);
      }
      for (let k = 0; k < 68; k++) put(bg, K.hash(k, 1, seed) * n, K.hash(k, 2, seed) * H * 0.92, mix(NB.neb[2], chrome[3], K.hash(k, 3, seed)));
      // Cosmic horizon body
      const bx = n * (0.5 + side * 0.24), by = H * 0.36;
      if (body === 'Ringed Giant') {
        const pr = 6.5 * s;
        K.ell(bg, bx, by, pr, pr, (x, y, nx, ny) => { const band = Math.sin(ny * 7 + nx * 1.5); const lit = nx * -side > -0.25; return mix(lit ? NB.neb[band > 0 ? 2 : 1] : NB.sky[2], chrome[3], lit && nx * -side > 0.45 ? 0.35 : 0); });
        for (let a = 0; a < 90; a++) {
          const th = a / 90 * TAU, rx0 = Math.cos(th) * pr * 1.85, ry0 = Math.sin(th) * pr * 0.44;
          const xx = bx + rx0 * 0.92 - ry0 * 0.38, yy = by + rx0 * 0.38 + ry0 * 0.92;
          if (Math.sin(th) > -0.15 || Math.hypot(xx - bx, yy - by) > pr) put(bg, xx, yy, a & 1 ? chrome[2] : NB.ion[2]);
        }
      } else if (body === 'Twin Moons') {
        K.ell(bg, bx, by, 4.6 * s, 4.6 * s, (x, y, nx) => nx * -side > -0.1 ? NB.neb[2] : NB.sky[1]);
        K.ell(bg, bx - side * 9 * s, by - 4 * s, 2.4 * s, 2.4 * s, (x, y, nx) => nx * -side > -0.2 ? NB.ion[2] : NB.sky[2]);
      } else {
        K.glow(bg, bx, by, 10 * s, NB.ion[1], 4, 0.45);
        ring(bg, bx, by, 4.5 * s, NB.ion[2]); ring(bg, bx, by, 5.5 * s, NB.neb[2]);
        K.ell(bg, bx, by, 3.6 * s, 3.6 * s, ink);
      }
      // Alien surface below H
      for (let y = H; y < n; y++) for (let x = 0; x < n; x++) {
        if (surf === 'Obsidian Flats') {
          const my = clamp(2 * H - y - 1, 0, H - 1);
          bg.d[y * n + x] = mix(shade(bg.d[my * n + x], 0.55), NB.rock[0], 0.38);
        } else {
          const ridge = Math.sin(x * 0.2 / s + y * 0.4 / s + seed);
          bg.d[y * n + x] = y === H ? NB.rock[2] : ridge > 0.5 ? NB.rock[2] : ridge < -0.4 ? NB.rock[0] : NB.rock[1];
        }
      }
      if (surf === 'Crater Basalt') {
        for (let c = 0; c < 4; c++) {
          const cx = K.hash(c, 18, seed) * n, cy = H + 3 + K.hash(c, 19, seed) * (n - H - 5), cr = (2 + K.hash(c, 20, seed) * 2.5) * s;
          K.ell(bg, cx, cy, cr, cr * 0.45, NB.rock[0]); ring(bg, cx, cy, cr, NB.rock[2], 0.45);
        }
      } else if (surf === 'Crystal Spires') {
        for (let k = 0; k < 5; k++) {
          const cx = ((k * 0.21 + 0.08) * n + (Math.abs(k * 0.21 + 0.08 - padX / n) < 0.14 ? 8 * s : 0)) % n;
          const ch = (4 + K.hash(k, 23, seed) * 5) * s;
          for (let q = 0; q < ch; q++) { const hw = Math.max(0, Math.round((1 - q / ch) * 1.6 * s)); rect(bg, cx - hw, G - q, hw * 2 + 1, 1, q > ch * 0.5 ? NB.ion[2] : NB.ion[1]); }
        }
      }
      // Alien launch pad & pylon
      rect(bg, padX - 7 * s, G, 14 * s, 2 * s, chrome[1]); rect(bg, padX - 7 * s, G, 14 * s, 1, NB.ion[2]);
      const tx = Math.round(padX - side * (w + 4.5 * s));
      line(bg, tx, G, tx, G - L - 2 * s, chrome[2]); line(bg, tx + 1, G, tx + 1, G - L, chrome[0]);

      let phase = 'pad', since = 0, launchAt = 0.3, rx = padX, ry = G - platH, ang = 0, v = 0, flameK = 0, lastT = 0;
      return (t) => {
        const dt = Math.min(0.2, t - lastT); lastT = t;
        for (const tp of g.input.taps()) {
          pings.push({ x: tp.x * n, y: tp.y * n, r: 1, max: 9 * s });
          for (let q = 0; q < 10; q++) { const a = q / 10 * TAU; addSpark(tp.x * n, tp.y * n, Math.cos(a) * 6 * s, Math.sin(a) * 6 * s, 0.7, NB.ion[3]); }
          if (phase === 'pad') launchAt = Math.min(launchAt, t);
          else if (phase === 'climb') v += 4 * s;
          else { phase = 'pad'; since = 0; launchAt = t + 0.15; rx = padX; ry = G - platH; ang = 0; v = 0; }
        }
        const holding = g.input.down && g.input.inside;
        since += dt;
        if (phase === 'pad' && t >= launchAt && !holding) { phase = 'ignite'; since = 0; }
        if (phase === 'ignite' && since > 0.65) { phase = 'climb'; since = 0; v = 0; }
        if (phase === 'climb' && (ry < -4 * s || rx < -L || rx > n + L)) { phase = 'gone'; since = 0; }
        if (phase === 'gone' && since > 3.2) { phase = 'pad'; since = 0; launchAt = t + 2.4; rx = padX; ry = G - platH; ang = 0; v = 0; }

        flameK = phase === 'ignite' || (phase === 'pad' && holding) ? Math.min(1, since / 0.35 + (holding ? 0.85 : 0)) : phase === 'climb' ? 1 : Math.max(0, flameK - dt * 4);
        if (phase === 'climb') {
          const alt = G - platH - ry;
          v += (3.0 + Math.min(4, since) * 0.9) * s * dt;
          let targAng = pitch * Math.pow(clamp((alt - 3 * s) / (20 * s), 0, 1), 1.2);
          if (holding) targAng = clamp(Math.atan2(g.input.x * n - rx, -(g.input.y * n - ry)), -1.1, 1.1);
          ang += (targAng - ang) * Math.min(1, dt * 6);
          rx += Math.sin(ang) * v * dt; ry -= Math.cos(ang) * v * dt;
        }
        if (flameK > 0.3) {
          for (let q = 0; q < 2; q++) puff(rx + (h01() - 0.5) * 2.5 * s, Math.min(G - 1, ry + 1), (h01() - 0.5) * 8 * s, -0.6 * s, 1.1 * s, (2.4 + h01() * 1.8) * s, 4.2);
        }
        for (let i = 0; i < MAXP; i++) {
          if (plife[i] <= 0) continue;
          page[i] += dt; if (page[i] > plife[i]) { plife[i] = 0; continue; }
          px[i] += pvx[i] * dt; py[i] += pvy[i] * dt; pvx[i] *= 0.93; pr[i] += (pm[i] - pr[i]) * 0.06;
        }

        d.set(bg.d);
        put(g, tx, G - L - 3 * s, ((t * 3) | 0) & 1 ? NB.ion[3] : NB.ion[0]);
        if (flameK > 0) fastGlow(g, rx, Math.min(G, ry + 2 * s), (8 + 5 * flameK) * s, NB.ion[1], 3, 0.45 * flameK);
        // Glowing stardust plasma puffs
        for (let i = 0; i < MAXP; i++) {
          if (plife[i] <= 0) continue;
          const f = page[i] / plife[i], c = f < 0.25 ? NB.ion[2] : f < 0.55 ? NB.ion[1] : NB.neb[0];
          K.ell(g, px[i], py[i], pr[i] * (1 - f * 0.4), pr[i] * 0.78 * (1 - f * 0.4), (x, y) => ((x + y + i) & 3) === 0 && f > 0.35 ? 0 : c);
        }
        // Chrome starship rocket
        if (phase !== 'gone') {
          const ax = Math.sin(ang), ay = -Math.cos(ang), nx = -ay, ny = ax;
          const tipX = rx + ax * L, tipY = ry + ay * L;
          const x0 = Math.min(rx, tipX) - w * 3, x1 = Math.max(rx, tipX) + w * 3, y0 = Math.min(ry, tipY) - w * 3, y1 = Math.max(ry, tipY) + w * 3;
          for (let y = Math.max(0, Math.floor(y0)); y <= Math.min(n - 1, Math.ceil(y1)); y++) for (let x = Math.max(0, Math.floor(x0)); x <= Math.min(n - 1, Math.ceil(x1)); x++) {
            const qx = x + 0.5 - rx, qy = y + 0.5 - ry, u = (qx * ax + qy * ay) / L, vv = qx * nx + qy * ny, av = Math.abs(vv);
            if (u < 0 || u > 1) continue;
            const half = u < 0.7 ? w : w * Math.cos((u - 0.7) / 0.3 * Math.PI * 0.5);
            const inFin = u < 0.32 && av < w + w * 1.45 * (1 - u / 0.32);
            if (av < half) Lr.d[y * n + x] = (Math.abs(u - 0.55) < 0.06 || Math.abs(u - 0.2) < 0.05) ? NB.ion[2] : vv * side < 0 ? chrome[3] : chrome[1];
            else if (inFin) Lr.d[y * n + x] = NB.ion[1];
          }
          commitBox(g, Lr, x0, y0, x1, y1, ink);
          if (flameK > 0) {
            const flen = (7 + 2.5 * K.hash((t * 12) | 0, 4, seed)) * s * flameK;
            K.thick(g, rx, ry, rx - ax * flen, ry - ay * flen, Math.max(2, Math.round(w * 1.3)), NB.ion[1]);
            line(g, rx, ry, rx - ax * flen * 0.65, ry - ay * flen * 0.65, NB.ion[3]);
          }
        }
        for (let i = pings.length - 1; i >= 0; i--) { const p = pings[i]; p.r += 15 * s * dt; if (p.r > p.max) { pings.splice(i, 1); continue; } ring(g, p.x, p.y, p.r, NB.ion[3]); }
        for (let i = sparks.length - 1; i >= 0; i--) { const sp = sparks[i]; sp.age += dt; if (sp.age >= sp.life) { sparks.splice(i, 1); continue; } sp.x += sp.vx * dt; sp.y += sp.vy * dt; put(g, sp.x, sp.y, sp.col); }
      };
    }

    // ---------- Legendary 2: Platinum Apex ----------
    const ledName = R.pick(['Laser Crimson', 'Volt Cyan', 'Amber Telemetry']);
    const finish = R.pick(['Mirror Platinum', 'Dark Titanium', 'Champagne Alloy']);
    const bay = R.pick(['Launch Silo', 'Carbon Hangar', 'Monolith Deck']);
    T(g, 'LED Accent', ledName); T(g, 'Finish', finish); T(g, 'Bay', bay);

    const LEDS = {
      'Laser Crimson': pal(['#9e182e', '#ff2e4c', '#ff92a6', '#fff0f4']),
      'Volt Cyan': pal(['#106c9c', '#1ce4ff', '#9af6ff', '#f0feff']),
      'Amber Telemetry': pal(['#a64c10', '#ff9e24', '#ffe078', '#fff9de']),
    };
    const FINS = {
      'Mirror Platinum': { pl: pal(['#1c222e', '#3e485c', '#7c8aa2', '#c2d0e4', '#f2f7ff']), cb: pal(['#0b0e16', '#131824', '#1d2434', '#2a3346']) },
      'Dark Titanium': { pl: pal(['#151822', '#303648', '#626e88', '#a6b4cc', '#e4ecf8']), cb: pal(['#090b12', '#10141e', '#19202e', '#263044']) },
      'Champagne Alloy': { pl: pal(['#1e1d24', '#44404a', '#88828a', '#cec8c4', '#f8f4ec']), cb: pal(['#0d0d14', '#161620', '#22222e', '#323242']) },
    };
    const LED = LEDS[ledName], FN = FINS[finish], PL = FN.pl, CB = FN.cb, ink = CB[0];
    const bg = K.layer(n);
    // Matte woven carbon-fiber twill backdrop with subtle studio sheen
    for (let y = 0; y < n; y++) {
      const sheen = 1 - Math.abs(y / n - 0.42) * 0.9;
      for (let x = 0; x < n; x++) {
        const twill = ((x + y) & 3) === 0 ? 2 : ((x + y) & 1) ? 1 : 0;
        const litX = 1 - Math.abs((x - padX) / (n * 0.7));
        bg.d[y * n + x] = twill === 2 && sheen * litX > 0.32 ? CB[2] : twill === 1 ? CB[1] : CB[0];
      }
    }
    // Architectural luxury metal bay framing
    if (bay === 'Launch Silo') {
      const sw = Math.max(4, Math.round(5.2 * s));
      for (let y = 0; y < G; y++) {
        const sheen = ((y * 3 + seed) % 7) === 0;
        for (let q = 0; q < sw; q++) {
          const colL = q === sw - 1 ? PL[4] : q === sw - 2 ? PL[0] : q === 0 ? PL[1] : sheen ? PL[3] : PL[2];
          const colR = q === sw - 1 ? PL[3] : q === sw - 2 ? PL[0] : q === 0 ? PL[1] : sheen ? PL[3] : PL[2];
          bg.d[y * n + q] = colL;
          bg.d[y * n + (n - 1 - q)] = colR;
        }
        // Horizontal machined blast panel seams
        if (y % Math.max(7, Math.round(8 * s)) === 0) {
          rect(bg, 0, y, sw - 1, 1, PL[0]); rect(bg, n - sw + 1, y, sw - 1, 1, PL[0]);
          if (y + 1 < G) { rect(bg, 0, y + 1, sw - 2, 1, PL[3]); rect(bg, n - sw + 2, y + 1, sw - 2, 1, PL[3]); }
        }
      }
      // Single razor-bright vertical LED strip on the shadow wall
      const ledWallX = side > 0 ? sw - 3 : n - sw + 2;
      for (let y = Math.round(n * 0.14); y < Math.round(G * 0.72); y++) bg.d[y * n + ledWallX] = LED[1];
      put(bg, ledWallX, Math.round(n * 0.14), LED[3]);
    } else if (bay === 'Carbon Hangar') {
      // Machined platinum structural rib cross-beams & stepped horizon header
      for (let k = 0; k < 2; k++) {
        const y0 = Math.round(H * (0.34 + k * 0.42));
        for (let x = 0; x < n; x++) {
          bg.d[y0 * n + x] = PL[2];
          if (y0 + 1 < n) bg.d[(y0 + 1) * n + x] = PL[0];
        }
      }
      for (let q = 0; q < Math.round(9 * s); q++) {
        line(bg, q, 0, 0, q, q === Math.round(9 * s) - 1 ? PL[4] : ((q & 1) ? PL[2] : PL[1]));
        line(bg, n - 1 - q, 0, n - 1, q, q === Math.round(9 * s) - 1 ? PL[3] : ((q & 1) ? PL[2] : PL[1]));
      }
      // Razor horizontal LED telemetry line across upper bulkhead
      const ly = Math.round(H * 0.34) - 1;
      for (let x = Math.round(n * 0.12); x < Math.round(n * 0.32); x++) bg.d[ly * n + x] = LED[1];
    } else {
      // Monolith Deck: twin monumental machined platinum pylons flanking the horizon
      for (const px0 of [Math.round(n * 0.13), Math.round(n * 0.87)]) {
        const pw = Math.max(2, Math.round(2.4 * s)), pTop = Math.round(H - 12 * s);
        for (let y = pTop; y < G; y++) {
          for (let dx = -pw; dx <= pw; dx++) {
            const xx = px0 + dx; if (xx < 0 || xx >= n) continue;
            const l = dx * -side;
            bg.d[y * n + xx] = dx === -side * pw ? PL[4] : l > 0 ? PL[3] : l === 0 ? PL[2] : PL[1];
          }
        }
        put(bg, px0, pTop + 2, LED[1]); put(bg, px0, pTop + 3, LED[2]);
      }
    }
    // Mirror-brushed platinum launch deck below G (and apron at H..G)
    for (let y = H; y < G; y++) {
      const p = (y - H) / Math.max(1, G - H);
      for (let x = 0; x < n; x++) {
        if (bay === 'Launch Silo' && (x < Math.max(4, Math.round(5.2 * s)) || x >= n - Math.max(4, Math.round(5.2 * s)))) continue;
        if (y === H) bg.d[y * n + x] = PL[3];
        else if (((y - H) & 1) === 0 && p > 0.3) bg.d[y * n + x] = mix(CB[1], PL[1], 0.35);
      }
    }
    for (let y = G; y < n; y++) {
      const dy = y - G;
      for (let x = 0; x < n; x++) {
        const brush = ((x * 3 + y * 11 + seed) % 7) === 0 ? PL[3] : (dy === 0 ? PL[4] : dy === 1 ? PL[3] : (dy & 1) ? PL[1] : PL[2]);
        bg.d[y * n + x] = Math.abs(x - padX) < 10 * s && dy === 1 ? LED[1] : brush;
      }
    }
    // Machined brushed-platinum launch gantry
    const tx = Math.round(padX - side * (w + 4.4 * s)), tw = Math.max(2, Math.round(2 * s)), tTop = Math.round(G - platH - L - 2 * s);
    for (let y = tTop; y < G; y++) {
      put(bg, tx - tw, y, side > 0 ? PL[4] : PL[2]);
      put(bg, tx + tw, y, side > 0 ? PL[2] : PL[4]);
      if ((y - tTop) % 3 === 0) line(bg, tx - tw + 1, y, tx + tw - 1, y, PL[1]);
    }
    rect(bg, tx - tw - 1, tTop - 1, tw * 2 + 3, 1, PL[4]);

    let phase = 'pad', since = 0, launchAt = 0.3, rx = padX, ry = G - platH, ang = 0, v = 0, flameK = 0, lastT = 0, boost = 0;
    return (t) => {
      const dt = Math.min(0.2, t - lastT); lastT = t;
      for (const tp of g.input.taps()) {
        const tx0 = tp.x * n, ty0 = tp.y * n;
        pings.push({ x: tx0, y: ty0, r: 1, max: 9 * s });
        for (let q = 0; q < 10; q++) { const a = q / 10 * TAU; addSpark(tx0, ty0, Math.cos(a) * 6 * s, Math.sin(a) * 5 * s, 0.7, q & 1 ? PL[4] : LED[2]); }
        if (phase === 'pad') launchAt = Math.min(launchAt, t);
        else if (phase === 'climb') { boost = 0.85; v += 4.5 * s; }
        else { phase = 'pad'; since = 0; launchAt = t + 0.15; rx = padX; ry = G - platH; ang = 0; v = 0; }
      }
      const holding = g.input.down && g.input.inside;
      since += dt; boost = Math.max(0, boost - dt);
      if (phase === 'pad' && t >= launchAt && !holding) { phase = 'ignite'; since = 0; }
      if (phase === 'ignite' && since > 0.65) { phase = 'climb'; since = 0; v = 0; }
      if (phase === 'climb' && (ry < -4 * s || rx < -L || rx > n + L)) { phase = 'gone'; since = 0; }
      if (phase === 'gone' && since > 3.2) { phase = 'pad'; since = 0; launchAt = t + 2.2; rx = padX; ry = G - platH; ang = 0; v = 0; }

      flameK = phase === 'ignite' || (phase === 'pad' && holding) ? Math.min(1, since / 0.35 + (holding ? 0.85 : 0)) : phase === 'climb' ? 1 : Math.max(0, flameK - dt * 4);
      if (phase === 'climb') {
        const alt = G - platH - ry;
        v += (2.9 + Math.min(4, since) * 0.9) * s * dt;
        let targAng = pitch * Math.pow(clamp((alt - 3 * s) / (20 * s), 0, 1), 1.2);
        if (holding) targAng = clamp(Math.atan2(g.input.x * n - rx, -(g.input.y * n - ry)), -1.1, 1.1);
        ang += (targAng - ang) * Math.min(1, dt * 6);
        rx += Math.sin(ang) * v * dt; ry -= Math.cos(ang) * v * dt;
      }
      if (flameK > 0.3) puff(rx + (h01() - 0.5) * 3 * s, Math.min(G - 1, ry + 1), (h01() - 0.5) * 9 * s, -0.7 * s, 1.3 * s, (2.8 + h01() * 1.9) * s, 3.8);
      for (let i = 0; i < MAXP; i++) {
        if (plife[i] <= 0) continue;
        page[i] += dt; if (page[i] > plife[i]) { plife[i] = 0; continue; }
        px[i] += pvx[i] * dt; py[i] += pvy[i] * dt; pvx[i] *= 0.93; pr[i] += (pm[i] - pr[i]) * 0.06;
      }

      d.set(bg.d);
      // Pulsing razor-bright LED beacon atop machined gantry
      put(g, tx, tTop - 2, ((t * 4) | 0) & 1 ? LED[3] : LED[1]);
      if (flameK > 0) {
        fastGlow(g, rx, Math.min(G, ry + 2 * s), (8 + 5 * flameK) * s, LED[1], 3, 0.38 * flameK);
        // Specular reflection streak across the brushed platinum blast deck
        for (let y = G + 1; y < n; y++) {
          const rw = Math.max(1, Math.round((4.5 - (y - G) * 0.35) * s * flameK));
          for (let dx = -rw; dx <= rw; dx++) {
            const xx = Math.round(rx) + dx;
            if (xx >= 0 && xx < n && ((y + ((t * 6) | 0)) & 1)) d[y * n + xx] = mix(d[y * n + xx], Math.abs(dx) < rw * 0.4 ? LED[3] : LED[1], 0.55);
          }
        }
      }
      // Sleek sculpted cryo-vapor billows catching hot LED specular rim-light
      for (let i = 0; i < MAXP; i++) {
        if (plife[i] <= 0) continue;
        const f = page[i] / plife[i], r = pr[i] * (1 - f * 0.45);
        const near = Math.hypot(px[i] - rx, py[i] - ry) < 11 * s;
        K.ell(g, px[i], py[i], r, r * 0.78, (x, y, nx, ny) => {
          if (f > 0.45 && ((x + y + i) & 3) === 0) return 0;
          if (near && ny < 0.1) return LED[2];
          return ny < -0.2 ? PL[3] : ny < 0.3 ? PL[2] : PL[1];
        });
      }
      // Machined Brushed Platinum & Carbon-Fiber Rocket with ONE razor LED strip
      if (phase !== 'gone') {
        const ax = Math.sin(ang), ay = -Math.cos(ang), nx = -ay, ny = ax;
        const tipX = rx + ax * L, tipY = ry + ay * L;
        const x0 = Math.min(rx, tipX) - w * 3.2, x1 = Math.max(rx, tipX) + w * 3.2, y0 = Math.min(ry, tipY) - w * 3.2, y1 = Math.max(ry, tipY) + w * 3.2;
        for (let y = Math.max(0, Math.floor(y0)); y <= Math.min(n - 1, Math.ceil(y1)); y++) for (let x = Math.max(0, Math.floor(x0)); x <= Math.min(n - 1, Math.ceil(x1)); x++) {
          const qx = x + 0.5 - rx, qy = y + 0.5 - ry, u = (qx * ax + qy * ay) / L, vv = qx * nx + qy * ny, av = Math.abs(vv);
          if (u < 0 || u > 1) continue;
          const half = u < 0.72 ? w : w * Math.cos((u - 0.72) / 0.28 * Math.PI * 0.5);
          const inFin = u < 0.3 && av < w + w * 1.45 * (1 - u / 0.3);
          if (av < half) {
            const e = (vv * -side) / Math.max(0.5, half);
            const isCarbonBand = (u > 0.46 && u < 0.57) || u < 0.1;
            const isLedStrip = u > 0.62 && u < 0.82 && Math.abs(vv) < 0.55;
            if (isLedStrip) Lr.d[y * n + x] = u > 0.7 ? LED[3] : LED[1];
            else if (isCarbonBand) Lr.d[y * n + x] = ((x + y) & 1) ? CB[2] : CB[1];
            else Lr.d[y * n + x] = e > 0.32 && e < 0.68 ? PL[4] : e > 0.05 ? PL[3] : e > -0.42 ? PL[2] : PL[1];
          } else if (inFin) {
            Lr.d[y * n + x] = av > w + w * 1.1 * (1 - u / 0.3) ? PL[3] : CB[2];
          }
        }
        commitBox(g, Lr, x0, y0, x1, y1, ink);
        if (flameK > 0) {
          const flen = (7.2 + 3 * (boost > 0 ? 1.4 : 0) + 2.2 * K.hash((t * 12) | 0, 5, seed)) * s * flameK;
          K.thick(g, rx, ry, rx - ax * flen, ry - ay * flen, Math.max(2, Math.round(w * 1.25)), LED[1]);
          line(g, rx, ry, rx - ax * flen * 0.7, ry - ay * flen * 0.7, LED[3]);
        }
      }
      if (holding) { const hx0 = g.input.x * n, hy0 = g.input.y * n; ring(g, hx0, hy0, 2.5 * s, LED[2]); put(g, hx0, hy0, LED[3]); }
      for (let i = pings.length - 1; i >= 0; i--) { const p = pings[i]; p.r += 16 * s * dt; if (p.r > p.max) { pings.splice(i, 1); continue; } ring(g, p.x, p.y, p.r, LED[2]); }
      for (let i = sparks.length - 1; i >= 0; i--) { const sp = sparks[i]; sp.age += dt; if (sp.age >= sp.life) { sparks.splice(i, 1); continue; } sp.x += sp.vx * dt; sp.y += sp.vy * dt; sp.vy += 5 * s * dt; put(g, sp.x, sp.y, sp.col); }
    };
  }

  add({
    name: 'Rocket Launch', countTraits: ["Time","Vehicle","Camera","Rare Find"], seed: 2, sizes: [40, 50], fps: 12,
    interactive: 'Tap to ignite, boost or rush rollout; hold on pad to rev thrusters, drag in flight to steer the arc.',
    recipe: 'Classic, heavy tri-booster, slender needle, retro-finned or twin-pod rockets launch from coastal pads, desert mesas, snowy tundra, mountain highlands or offshore barges across dusk, floodlit night, dawn, day or eclipse skies. Tap to launch or fire a boost; hold to rev on the pad or drag in flight to steer. In homage to the Liftoff collection from Drop 03.',
    make(R, U, g) {
      const { n, d } = g, s = n / 40;
      const leg = legOf(g, 'Rocket Launch', ['Hexgrid Ignition', 'Cosmic Void', 'Platinum Apex']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');
      if (leg) return makeRocketLeg(leg, n, d, g);

      const seed = R.int(1, 999);
      const site = wchoose(R, g, 'Sea', [['Sea', 28], ['Desert', 24], ['Tundra', 18], ['Highlands', 18], ['Floating Barge', 12]]);
      const time = wchoose(R, g, 'Dusk', [['Dusk', 28], ['Night', 26], ['Dawn', 20], ['Day', 18], ['Eclipse', 8]]);
      const vehicle = wchoose(R, g, 'Classic', [['Classic', 32], ['Heavy', 24], ['Needle', 18], ['Retro Fin', 16], ['Twin Pod', 10]]);
      const colName = wchoose(R, g, 'Red & White', [['Red & White', 26], ['Cobalt', 20], ['Tangerine', 18], ['Teal & Cream', 14], ['Obsidian Gold', 12], ['Sage & Coral', 10]]);
      const cam = wchoose(R, g, 'Pad View', [['Pad View', 45], ['Wide Horizon', 30], ['Close Gantry', 25]]);
      T(g, 'Site', site); T(g, 'Time', time); T(g, 'Vehicle', vehicle); T(g, 'Livery', colName); T(g, 'Camera', cam);
      const rfRk = rareOf(g, 'Rocket Launch', 'Comet Streak', 'Solar Satellite');
      T(g, 'Rare Find', rfRk.label);
      const rkDir = rfRk.tier > 0 ? (rfRk.R.bool(0.5) ? 1 : -1) : 1;
      const rkY = rfRk.tier > 0 ? rfRk.R.range(0.12, 0.28) : 0.18;

      const TM = ROCKET_TIMES[time], sky = TM.sky, low = sky[sky.length - 1], ink = shade(TM.amb, 0.45), SM = TM.smoke;
      const H = Math.round(n * (site === 'Floating Barge' ? 0.52 : site === 'Highlands' ? 0.55 : site === 'Tundra' ? 0.58 : 0.62));
      const G = Math.round(n * (site === 'Floating Barge' ? 0.8 : cam === 'Close Gantry' ? 0.86 : 0.84));
      const side = R.bool() ? 1 : -1;
      const posK = cam === 'Wide Horizon' ? (R.bool() ? -1 : 1) : R.pick([-1, 0, 1]);
      const padX = Math.round(n * (g.home ? 0.5 - side * 0.06 : cam === 'Wide Horizon' ? 0.5 + posK * 0.28 : 0.5 + posK * 0.16 + R.range(-0.04, 0.04)));
      const towers = g.home ? 'Single' : (vehicle === 'Heavy' || vehicle === 'Twin Pod' || R.bool(0.35)) ? 'Twin' : 'Single';
      const tside = g.home ? -side : (posK ? posK : (R.bool() ? 1 : -1));
      const pdir = towers === 'Twin' ? (posK ? -posK : side) : -tside;

      const camSc = cam === 'Close Gantry' ? 1.2 : cam === 'Wide Horizon' ? 0.86 : 1.0;
      const L = ({ Classic: 14, Heavy: 15, Needle: 18.5, 'Retro Fin': 12.5, 'Twin Pod': 13.5 }[vehicle]) * s * camSc;
      const w = ({ Classic: Math.max(1.6, L * 0.12), Heavy: Math.max(1.7, L * 0.12), Needle: Math.max(1.25, L * 0.072), 'Retro Fin': Math.max(2.1, L * 0.18), 'Twin Pod': Math.max(1.3, L * 0.095) }[vehicle]);
      const platH = Math.round(1.5 * s);
      const twoStage = vehicle === 'Heavy' || vehicle === 'Classic' && !g.home && R.bool(0.4);
      const uS = 0.44, wU = 0.78, sepAlt = R.range(0.38, 0.5) * G;
      const [bodyC, accC] = pal(ROCKET_COLS[colName]), BT = K.tones(bodyC), AT = K.tones(accC);
      const bandAt = R.range(0.52, 0.62), pitch = pdir * R.range(0.55, 0.88), wind = R.range(0.6, 1.6) * (R.bool() ? 1 : -1);
      const sunX = n * (0.5 + side * 0.28), FL = pal(['#ff6a24', '#ffb43a', '#ffe68a', '#fffbe8']);

      // ---- Static background
      const bg = K.layer(n);
      grad(bg, 0, H, sky);
      for (let k = 0; k < TM.stars; k++) { const x = K.hash(k, 1, seed) * n, y = K.hash(k, 2, seed) * H * 0.82; put(bg, x, y, mix(sky[1], hx('#fff8ec'), K.hash(k, 3, seed) > 0.78 ? 0.82 : 0.35)); }
      if (TM.sun) { K.glow(bg, sunX, H, 13 * s, TM.glow, 5, 0.5); K.ell(bg, sunX, H - 0.5, 2.4 * s, 2.4 * s, TM.sun); }
      if (TM.eclipse) {
        const ex = n * (0.5 + side * 0.24), ey = H * 0.32;
        K.glow(bg, ex, ey, 10 * s, hx('#ffaa58'), 4, 0.45);
        ring(bg, ex, ey, 3.3 * s, hx('#fff0b8'));
        K.ell(bg, ex, ey, 2.7 * s, 2.7 * s, sky[0]);
      }
      if (TM.clouds) {
        for (let k = 0; k < 3; k++) {
          const cx = K.hash(k, 31, seed) * n, cy = H * (0.2 + K.hash(k, 32, seed) * 0.45), cw = (5 + K.hash(k, 33, seed) * 4) * s;
          K.ell(bg, cx, cy, cw, cw * 0.35, (x, y, nx, ny) => ny < 0.2 ? hx('#edf2f8') : hx('#bccada'));
        }
      }

      const far = mix(low, TM.amb, 0.5);
      if (site === 'Desert') {
        const mesas = Array.from({ length: R.int(2, 4) }, () => ({ x: R.range(0, 1) * n, w: R.range(3, 8) * s, h: R.range(3, 7) * s }));
        const mesaC = mix(mix(hx('#a0583a'), TM.amb, 0.6), low, 0.2), mesaLit = mix(mesaC, TM.sun || low, 0.35);
        for (let x = 0; x < n; x++) {
          let top = H - (0.6 + 0.6 * Math.sin(x * 0.2 / s + seed)) * s;
          for (const m of mesas) { const e = Math.abs(x - m.x) - m.w; if (e < 0) top = Math.min(top, H - m.h); else if (e < m.h * 0.8) top = Math.min(top, H - m.h + e * 1.25); }
          for (let y = Math.round(top); y < H; y++) bg.d[y * n + x] = y === Math.round(top) ? mesaLit : mesaC;
        }
        const sand = [mix(hx('#c49058'), TM.amb, 0.55), mix(hx('#d4a466'), TM.amb, 0.42), mix(hx('#e2b878'), TM.amb, 0.3)];
        for (let y = H; y < n; y++) { const p = (y - H) / (n - H); for (let x = 0; x < n; x++) { const dune = Math.sin(x * 0.18 / s + y * 0.9 / s / (p + 0.3) + seed) > 0.7; bg.d[y * n + x] = y >= G ? sand[(K.hash(x >> 1, y, seed) < 0.12) ? 0 : 2] : dune ? sand[0] : sand[1]; } }
      } else if (site === 'Tundra') {
        const ice = [mix(hx('#7c98b8'), TM.amb, 0.45), mix(hx('#b2c8e0'), TM.amb, 0.32), mix(hx('#e2eef8'), TM.amb, 0.16)];
        for (let x = 0; x < n; x++) {
          const top = Math.round(H - (2.5 + 3.5 * Math.abs(Math.sin(x * 0.13 / s + seed)) + 1.5 * Math.cos(x * 0.31 / s)) * s);
          for (let y = top; y < H; y++) bg.d[y * n + x] = y < top + 2 * s ? ice[2] : ice[0];
        }
        for (let y = H; y < n; y++) for (let x = 0; x < n; x++) {
          const drift = Math.sin(x * 0.22 / s + y * 0.6 + seed) > 0.55;
          bg.d[y * n + x] = y === G ? ice[2] : drift ? ice[0] : ice[1];
        }
      } else if (site === 'Highlands') {
        const mtn = mix(hx('#3c4c60'), TM.amb, 0.42), pine = [mix(hx('#244438'), TM.amb, 0.45), mix(hx('#386248'), TM.amb, 0.35)];
        for (let x = 0; x < n; x++) {
          const top = Math.round(H - (3 + 4 * Math.sin(x * 0.11 / s + seed) + 2.5 * Math.cos(x * 0.25 / s)) * s);
          for (let y = top; y < H; y++) if (y >= 0) bg.d[y * n + x] = y === top ? mix(mtn, low, 0.35) : mtn;
        }
        for (let y = H; y < n; y++) for (let x = 0; x < n; x++) {
          const sp = y < G ? (((x * 3 + y) % 5 === 0) ? pine[0] : pine[1]) : mix(hx('#6a6c64'), TM.amb, 0.42);
          bg.d[y * n + x] = sp;
        }
        // Hilltop tracking radar dome on opposite side
        const dx = Math.round(padX < n / 2 ? n * 0.8 : n * 0.2), dy = H + 2 * s;
        K.ell(bg, dx, dy, 3 * s, 2.6 * s, mix(hx('#e8e4dc'), TM.amb, 0.3));
        rect(bg, dx - 3 * s, dy, 6 * s, 2 * s, mix(hx('#8c9094'), TM.amb, 0.4));
      } else if (site === 'Floating Barge') {
        // Expansive open ocean all the way to bottom!
        for (let y = H; y < n; y++) for (let x = 0; x < n; x++) {
          const my = clamp(2 * H - y - 1, 0, H - 1);
          bg.d[y * n + x] = mix(bg.d[my * n + x], TM.amb, 0.38);
        }
      } else {
        // Classic Sea (home)
        for (let x = 0; x < n; x++) { const top = Math.round(H - (0.5 + 0.8 * Math.max(0, Math.sin(x * 0.09 / s + seed))) * s); for (let y = top; y < H; y++) bg.d[y * n + x] = far; }
        for (let y = H; y < G; y++) for (let x = 0; x < n; x++) bg.d[y * n + x] = mix(bg.d[(2 * H - y - 1) * n + x], TM.amb, 0.35);
        const land = [mix(hx('#5a5a50'), TM.amb, 0.5), mix(hx('#7a7a6a'), TM.amb, 0.4), mix(hx('#9a9686'), TM.amb, 0.3)];
        for (let y = G; y < n; y++) for (let x = 0; x < n; x++) bg.d[y * n + x] = y === G ? land[2] : (y - G) % 3 === 2 && K.hash(x >> 2, y, seed) < 0.5 ? land[0] : land[1];
      }

      const padC = K.tones(mix(hx('#9a9a94'), TM.amb, 0.35)), metal = K.tones(mix(hx('#b84a30'), TM.amb, 0.45));
      if (site === 'Floating Barge') {
        rect(bg, padX - 11 * s, G, 22 * s, 3 * s, padC[1]);
        rect(bg, padX - 11 * s, G, 22 * s, 1, padC[3]);
        rect(bg, padX - 10 * s, G + 3 * s, 20 * s, 1.5 * s, metal[0]);
      } else {
        rect(bg, padX - 9 * s, G, 18 * s, 2 * s, padC[2]); rect(bg, padX - 9 * s, G, 18 * s, 1, padC[3]); rect(bg, padX - 2 * s, G + 1, 4 * s, s + 1, padC[0]);
      }
      const towerW = Math.max(2, Math.round(2.3 * s * camSc)), towerTop = Math.round(G - platH - L - 2 * s);
      const towerXs = (towers === 'Twin' ? [-1, 1] : [tside]).map(k => Math.round(padX + k * (w * (vehicle === 'Heavy' ? 2.1 : 1.2) + 3.8 * s)));
      // Distant tracking dish / far gantry on Wide Horizon
      const beacons = [];
      if (cam === 'Wide Horizon' && site !== 'Floating Barge') {
        const fx = Math.round(padX < n / 2 ? n * 0.78 : n * 0.22);
        const fh = Math.round(5 * s), base = H - 1;
        for (let y = base - fh; y < base; y++) put(bg, fx, y, mix(metal[1], low, 0.45));
        beacons.push({ x: fx, y: base - fh - 1 });
      }

      // ---- Smoke pool
      const SMT = TM.sun ? SM.map((c, k) => mix(c, TM.glow, 0.15 + k * 0.08)) : SM.map(c => mix(c, low, 0.2));
      const WARM = [0, 1, 2, 3].map(k => SM.map(c => mix(c, FL[1], k / 3 * 0.75)));
      const MAXP = 135, trail = new Uint8Array(MAXP), px = new Float32Array(MAXP), py = new Float32Array(MAXP), pr = new Float32Array(MAXP), pm = new Float32Array(MAXP), pvx = new Float32Array(MAXP), pvy = new Float32Array(MAXP), page = new Float32Array(MAXP), plife = new Float32Array(MAXP);
      let head = 0, rnd = 0;
      const h01 = () => K.hash(rnd++, 11, seed), B4 = Float32Array.from({ length: 16 }, (_, i) => X.dith4(i & 3, i >> 2));
      function puff(x, y, vx, vy, r, rmax, life, tr = 0) { const i = head; trail[i] = tr; head = (head + 1) % MAXP; px[i] = x; py[i] = y; pvx[i] = vx; pvy[i] = vy; pr[i] = r; pm[i] = rmax; page[i] = 0; plife[i] = life; }
      const sparks = [], pings = [];

      let phase = 'pad', since = 0, launchAt = 0.3, rx = padX, ry = G - platH, ang = 0, v = 0, platX = padX, lastT = 0, flameK = 0, staged = false, sepDone = false, flash = 0, boost = 0;
      const boosters = [];
      const Lr = K.layer(n), lrd = Lr.d, nozA = shade(TM.amb, 1.6), nozB = shade(TM.amb, 1.2);
      const portC = hx('#8ae4ff'), redBeaconC = hx('#ff4a3a'), beamCol = hx('#b8d4ff'), offBeaconC = mix(metal[0], low, 0.5);
      const _B = new Int32Array(4);

      function box(bx, by, ax, ay, nx, ny, u0, u1, hw) {
        const xA = bx + ax * u0 - nx * hw, yA = by + ay * u0 - ny * hw;
        const xB = bx + ax * u0 + nx * hw, yB = by + ay * u0 + ny * hw;
        const xC = bx + ax * u1 - nx * hw, yC = by + ay * u1 - ny * hw;
        const xD = bx + ax * u1 + nx * hw, yD = by + ay * u1 + ny * hw;
        let x0 = xA < xB ? xA : xB; if (xC < x0) x0 = xC; if (xD < x0) x0 = xD;
        let x1 = xA > xB ? xA : xB; if (xC > x1) x1 = xC; if (xD > x1) x1 = xD;
        let y0 = yA < yB ? yA : yB; if (yC < y0) y0 = yC; if (yD < y0) y0 = yD;
        let y1 = yA > yB ? yA : yB; if (yC > y1) y1 = yC; if (yD > y1) y1 = yD;
        _B[0] = Math.max(0, Math.floor(x0) - 1); _B[1] = Math.max(0, Math.floor(y0) - 1);
        _B[2] = Math.min(n - 1, Math.ceil(x1) + 1); _B[3] = Math.min(n - 1, Math.ceil(y1) + 1);
        return _B;
      }

      function drawRocket(bx, by, a, shake) {
        const ax = Math.sin(a), ay = -Math.cos(a), nx = -ay, ny = ax, u0 = staged ? uS : 0;
        const W2 = vehicle === 'Heavy' ? w * 3.1 : vehicle === 'Twin Pod' ? w * 3.0 : w * 2.5;
        bx += shake;
        const B = box(bx, by, ax, ay, nx, ny, u0 * L, L, W2);
        const invL = 1 / L;
        for (let y = B[1]; y <= B[3]; y++) {
          const qy = y + 0.5 - by, row = y * n, qyAy = qy * ay, qyNy = qy * ny;
          for (let x = B[0]; x <= B[2]; x++) {
            const qx = x + 0.5 - bx, u = (qx * ax + qyAy) * invL;
            if (u < u0 || u > 1) continue;
            const vv = qx * nx + qyNy, av = vv < 0 ? -vv : vv;
            let c = 0;
            const lit = vv * side < 0 ? 1 : 0, k0 = u - u0;
            if (vehicle === 'Twin Pod') {
              const off = w * 1.15, dv = Math.abs(av - off);
              if (u > 0.35 && u < 0.55 && av < off) c = AT[2];
              if (dv < w * 0.82 && u < 0.78) c = (u > 0.5 && u < 0.58) ? AT[lit ? 3 : 2] : BT[lit ? 3 : 2];
              else if (u >= 0.78 && dv < w * 0.82 * Math.cos((u - 0.78) / 0.22 * Math.PI * 0.5)) c = AT[lit ? 3 : 2];
              else if (u < 0.22 && av > off + w * 0.6 && av < off + w * 1.5 * (1 - u / 0.22)) c = AT[1];
            } else if (vehicle === 'Retro Fin') {
              const wb = w * Math.sin((u < 0.04 ? 0.04 : u > 1 ? 1 : u) * Math.PI * 0.86 + 0.22);
              if (av < wb) {
                const duL = (u - 0.56) * L, isPort = vv * vv + duL * duL < (w * 0.45) * (w * 0.45);
                const TN = (u > 0.78 || (u > 0.22 && u < 0.29)) ? AT : BT;
                c = isPort ? portC : TN[av / (wb > 0.5 ? wb : 0.5) > 0.65 ? (lit ? 2 : 1) : lit ? 3 : 2];
              } else if (u < 0.34 && av < wb + w * 1.35 * (1 - u / 0.34)) c = AT[lit ? 2 : 1];
            } else {
              const wb = twoStage && u > uS ? w * wU : w;
              if (k0 < 0.07) { if (av < wb * (0.55 + (0.07 - k0) * 3)) c = av > wb * 0.3 ? nozA : nozB; }
              else if (u < 0.74) {
                if (av < wb) {
                  const TN = (u > bandAt && u < bandAt + 0.06) || (k0 > 0.07 && k0 < 0.12) || (twoStage && u > uS - 0.06 && u < uS) ? AT : BT, e = av / wb;
                  c = e > 0.7 ? TN[lit ? 2 : 1] : lit && e > 0.2 && e < 0.45 ? TN[4] : TN[lit ? 3 : 2];
                } else if (vehicle === 'Heavy' && !staged && u < 0.65) {
                  const boff = w * 1.95, bv = Math.abs(av - boff);
                  const bw = u < 0.48 ? w * 0.55 : w * 0.55 * Math.max(0, 1 - (u - 0.48) / 0.17);
                  if (av > w * 1.28 && bv < bw) c = u > 0.46 ? AT[lit ? 3 : 2] : BT[lit ? 3 : 1];
                } else if (!staged && u < 0.3 && av < w + w * 1.3 * (1 - (u - 0.07) / 0.23)) c = AT[av - w > w * 0.6 ? 1 : 2];
              } else {
                const wt = twoStage ? w * wU : w, k = (u - 0.74) / 0.26, half = wt * Math.cos(k * Math.PI / 2) * (1 - 0.1 * k);
                const hm = half > 0.5 ? half : 0.5;
                if (av < hm) c = AT[av / hm > 0.6 ? (lit ? 2 : 1) : lit ? 3 : 2];
              }
            }
            if (c) lrd[row + x] = c;
          }
        }
        commitBox(g, Lr, B[0], B[1], B[2], B[3], ink);
      }

      function lattice(tx, top, tw, blink) {
        const m2 = 2 * tw;
        for (let y = top; y < G; y++) for (let x = tx - tw; x <= tx + tw; x++) {
          const e = x === tx - tw || x === tx + tw, cr = ((y - top) + (x - tx + tw)) % m2 === 0 || ((y - top) - (x - tx + tw)) % m2 === 0;
          if (e || cr) put(g, x, y, (x - tx) * side < 0 ? metal[1] : metal[2]);
        }
        rect(g, tx - tw - 1, top - 1, m2 + 3, 1, metal[0]);
        put(g, tx, top - 2, blink & 1 ? redBeaconC : metal[0]);
      }

      function drawFlame(bx, by, a, k, t, fw) {
        if (k <= 0) return;
        const ax = -Math.sin(a), ay = Math.cos(a), nx = -ay, ny = ax;
        const len = (6.5 + 3 * K.hash(Math.floor(t * 12), 3, seed) + boost * 4.5) * s * k * (staged ? 0.82 : 1);
        const B = box(bx, by, ax, ay, nx, ny, -0.5, len, fw * 1.35);
        const invLen = 1 / len, s15 = 1.5 * s, invS75 = 1 / (7.5 * s);
        for (let y = B[1]; y <= B[3]; y++) {
          const qy = y + 0.5 - by, row = y * n, qyAy = qy * ay, qyNy = qy * ny;
          for (let x = B[0]; x <= B[2]; x++) {
            const qx = x + 0.5 - bx, u = qx * ax + qyAy;
            if (u < -0.3 || u > len) continue;
            const vv = Math.abs(qx * nx + qyNy);
            const q = u * invLen;
            const half = fw * Math.pow(1 - q, 0.55) * (u < s15 ? 0.8 + u * invS75 : 1);
            if (vv > half) continue;
            const e = vv / half;
            d[row + x] = q < 0.35 && e < 0.5 ? FL[3] : q < 0.6 && e < 0.75 ? FL[2] : e < 0.9 && q < 0.85 ? FL[1] : FL[0];
          }
        }
      }

      return (t) => {
        const dt = Math.min(0.2, t - lastT); lastT = t;
        for (const tp of g.input.taps()) {
          const tx = tp.x * n, ty = tp.y * n;
          pings.push({ x: tx, y: ty, r: 1, max: 7 * s });
          if (phase === 'pad') {
            launchAt = Math.min(launchAt, t);
            for (let q = 0; q < 10; q++) sparks.push({ x: padX + (h01() - 0.5) * 4 * s, y: G - 1, vx: (h01() - 0.5) * 14 * s, vy: -h01() * 5 * s, age: 0, life: 0.7, col: FL[q & 1 ? 3 : 2] });
          } else if (phase === 'climb') {
            boost = 0.85; v += 4.2 * s; flash = 0.45;
            for (let q = 0; q < 8; q++) { const a = q / 8 * TAU; puff(rx, ry, Math.cos(a) * 5 * s, Math.sin(a) * 4 * s, 1.2 * s, 2.2 * s, 4, 1); }
          } else if (phase === 'gone') since = Math.max(since, 4);
          else if (phase === 'roll') since += 2.2;
        }
        const holding = g.input.down && g.input.inside;
        since += dt; boost = Math.max(0, boost - dt);
        if (phase === 'pad' && t >= launchAt && !holding) { phase = 'ignite'; since = 0; }
        if (phase === 'ignite' && since > 0.7) { phase = 'climb'; since = 0; v = 0; }
        if (phase === 'climb' && (ry < -3 * s || rx < -L || rx > n + L)) { phase = 'gone'; since = 0; }
        if (phase === 'gone' && since > 3.6) { phase = 'roll'; since = 0; }
        if (phase === 'roll' && since > 4.5) { phase = 'pad'; since = 0; launchAt = t + 4.5; }
        if (phase === 'roll') { staged = false; sepDone = false; boosters.length = 0; }

        flameK = (phase === 'ignite' || (phase === 'pad' && holding)) ? Math.min(1, since / 0.4 + (holding ? 0.85 : 0)) : phase === 'climb' ? 1 : Math.max(0, flameK - dt * 4);
        if (phase === 'climb') {
          const alt = G - platH - ry;
          v += (2.7 + Math.min(4, since) * 0.85) * s * dt;
          let targAng = pitch * Math.pow(clamp((alt - 4 * s) / (22 * s), 0, 1), 1.2);
          if (holding) targAng = clamp(Math.atan2(g.input.x * n - rx, -(g.input.y * n - ry)), -1.15, 1.15);
          ang += (targAng - ang) * Math.min(1, dt * 6);
          rx += Math.sin(ang) * v * dt; ry -= Math.cos(ang) * v * dt;
        }
        if (phase === 'roll') { const k = clamp(since / 4.5, 0, 1), e = 1 - Math.pow(1 - k, 3); platX = padX - side * (1 - e) * (n * 0.8 + 12 * s); rx = platX; ry = G - platH; ang = 0; }
        if (phase === 'pad') { platX = padX; rx = padX; ry = G - platH; }
        const alt = G - platH - ry, u0L = staged ? uS * L : 0, nozX = rx + Math.sin(ang) * u0L, nozY = ry - Math.cos(ang) * u0L;

        if (phase === 'climb' && (twoStage || g.home) && !sepDone && alt > sepAlt) {
          sepDone = true; flash = 0.4; if (twoStage) staged = true;
          const sx = rx + Math.sin(ang) * uS * L, sy = ry - Math.cos(ang) * uS * L;
          for (let q = 0; q < 10; q++) { const a = (q + h01() * 0.5) / 10 * TAU; puff(sx + Math.cos(a) * s, sy + Math.sin(a) * s, Math.cos(a) * (4 + h01() * 3) * s, Math.sin(a) * (2.5 + h01() * 2) * s, 1.4 * s, (2 + h01() * 1.4) * s, 7 + h01() * 4, 1); }
          if (vehicle === 'Heavy') {
            for (const dir of [-1, 1]) boosters.push({ x: rx + dir * w * 1.7, y: ry - L * 0.25, vx: dir * 5 * s, vy: -1.5 * s, life: 2.2, age: 0 });
          }
        }
        flash = Math.max(0, flash - dt);

        if (phase === 'ignite' || (phase === 'pad' && holding) || (phase === 'climb' && alt < 11 * s)) {
          const k = phase === 'climb' ? 1 - alt / (11 * s) : 0.9;
          if (h01() < 0.5) puff(padX + (h01() - 0.5) * 4 * s, G - s, (h01() - 0.5) * 3 * s, -(2 + h01() * 4) * s, 1.5 * s, (2.6 + h01() * 2) * s, 8 + h01() * 5);
          for (let q = 0; q < 2; q++) { const dir = h01() < 0.5 ? -1 : 1; puff(padX + dir * h01() * 3 * s, G - h01() * 1.5 * s, dir * (3 + h01() * 10) * s * (0.5 + k), -h01() * 2.5 * s, 1.2 * s, (2.2 + h01() * 2.5) * s, 8 + h01() * 6); }
        }
        if (phase === 'climb' && alt > 2 * s) for (let q = 0; q < (v * dt > 1.6 * s ? 2 : 1); q++) puff(nozX - Math.sin(ang) * q * v * dt * 0.5 + (h01() - 0.5) * s, nozY + Math.cos(ang) * q * v * dt * 0.5, (h01() - 0.5) * s, 0, 0.8 * s, (1.5 + h01()) * s * (0.8 + Math.min(1, alt / (30 * s))), 7 + h01() * 5, 1);
        if (phase === 'pad' && !holding && t - launchAt > -4 && ((t * 12) | 0) % 5 === 0) puff(rx + pdir * w * 0.8, ry - L * 0.55, side * 1.5 * s, -0.5 * s, 0.6 * s, 1.1 * s, 2.5);

        for (let i = 0; i < MAXP; i++) {
          if (plife[i] <= 0) continue;
          page[i] += dt; if (page[i] > plife[i]) { plife[i] = 0; continue; }
          pvx[i] = pvx[i] * 0.93 + wind * s * 0.02; pvy[i] = pvy[i] * 0.95 - 0.04 * s;
          px[i] += pvx[i] * dt; py[i] += pvy[i] * dt; pr[i] += (pm[i] - pr[i]) * 0.04;
        }

        // ---- Draw frame
        d.set(bg.d);
        for (let k = 0; k < TM.stars; k += 3) if (K.hash(k, Math.floor(t * 2), seed) > 0.85) put(g, K.hash(k, 1, seed) * n, K.hash(k, 2, seed) * H * 0.8, sky[3]);
        // Iconic crisscrossing Night floodlight beams aiming at the rocket!
        if (TM.beams && (phase === 'pad' || phase === 'ignite' || (phase === 'climb' && alt < 18 * s))) {
          for (const bx0 of [Math.max(2, padX - 15 * s), Math.min(n - 3, padX + 15 * s)]) {
            const aimY = Math.max(2, ry - L * 0.62);
            for (let q = -1; q <= 1; q++) line(g, bx0 + q, G - 1, rx + q * 2, aimY, (x, y) => { if (x >= 0 && x < n && y >= 0 && y < G) d[y * n + x] = mix(d[y * n + x], beamCol, q === 0 ? 0.34 : 0.18); });
          }
        }
        const glowK = flameK * clamp(1 - alt / (40 * s), 0.25, 1);
        if (site === 'Sea' || site === 'Floating Barge') {
          const wyEnd = site === 'Floating Barge' ? n : G, isBarge = site === 'Floating Barge', t3 = Math.floor(t * 3), t2 = Math.floor(t * 2), t6 = Math.floor(t * 6), g4s = G + 4 * s, pad11 = 11 * s;
          for (let y = H; y < wyEnd; y++) {
            const my = clamp(2 * H - y - 1, 0, H - 1), row = y * n;
            if ((y + t3) % 3 === 0) {
              const bargeRow = isBarge && y >= G && y < g4s, y3t2 = y * 3 + t2;
              for (let x = 0; x < n; x++) if (((x * 5 + y3t2) % 11) < 2 && !(bargeRow && Math.abs(x - padX) < pad11)) d[row + x] = mix(d[row + x], low, 0.36);
            }
            if (flameK > 0 && nozY < H && my <= nozY + 6 * s && my >= nozY - 1 && !(isBarge && y >= G && y < g4s)) {
              const xx = nozX + ((y + t6) % 3) - 1;
              for (let q = -1; q <= 1; q++) put(g, xx + q, y, mix(d[row + Math.round(clamp(xx + q, 0, n - 1))], q ? FL[1] : FL[2], q ? 0.5 : 0.8));
            }
          }
        }
        if (glowK > 0) fastGlow(g, nozX, Math.min(G, nozY + 3 * s), (7.5 + 6.5 * glowK) * s, FL[1], 3, 0.4 * glowK);
        if (flash > 0) fastGlow(g, nozX, nozY, 6.5 * s, FL[3], 3, flash);

        for (const tx of towerXs) {
          lattice(tx, towerTop, towerW, (t * 1.5) | 0);
          if (phase === 'pad') { const ay = Math.round(G - platH - L * 0.7), k = tx > padX ? 1 : -1; line(g, tx - k * towerW, ay, rx + k * w, ay, metal[1]); }
        }
        for (const b of beacons) put(g, b.x, b.y, ((t * 1.5 + 0.5) | 0) & 1 ? redBeaconC : offBeaconC);

        const warmRad2 = (14 * s) * (14 * s), invWarmR2 = 1 / warmRad2, nozY2s = nozY + 2 * s, side03 = -side * 0.3;
        for (let i = 0; i < MAXP; i++) {
          const j = (head + i) % MAXP;
          const lf = plife[j];
          if (lf <= 0 || pr[j] < 0.5) continue;
          let fade = (page[j] - lf * 0.55) / (lf * 0.45);
          if (fade < 0) fade = 0; else if (fade > 1) fade = 1;
          const r = pr[j] * (1 - fade * 0.5), cx = px[j], cy = py[j];
          const ddx = cx - nozX, ddy = cy - nozY2s, dd2 = ddx * ddx + ddy * ddy;
          let nv = flameK * (1 - dd2 * invWarmR2); if (nv < 0) nv = 0; else if (nv > 1) nv = 1;
          const near = flameK > 0 && dd2 < warmRad2 ? Math.ceil(nv * 3) / 3 : 0;
          const fk = Math.ceil(fade * 4) / 4 * 0.9, ry2 = r * 0.85, invRy2 = 1 / ry2, TR = trail[j] ? SMT : SM;
          const b = side03 / r;
          const y0 = Math.max(0, Math.floor(cy - ry2)), y1 = Math.min(n - 1, Math.ceil(cy + ry2));
          for (let y = y0; y <= y1; y++) {
            const ey = (y + 0.5 - cy) * invRy2, ey2 = ey * ey;
            if (ey2 > 1) continue;
            const row = y * n;
            let wk = 0;
            if (near > 0) { let wv = near * (0.55 + 0.45 * ey); if (wv < 0) wv = 0; else if (wv > 1) wv = 1; wk = Math.round(wv * 3); }
            const half = r * Math.sqrt(1 - ey2), C = wk ? WARM[wk] : TR, a = -ey * 0.7;
            const x0 = Math.max(0, Math.ceil(cx - half - 0.5)), x1 = Math.min(n - 1, Math.floor(cx + half - 0.5));
            if (fk > 0) {
              const dy4 = (y & 3) * 4;
              for (let x = x0; x <= x1; x++) {
                if (B4[dy4 + (x & 3)] < fk) continue;
                const l = a + (x + 0.5 - cx) * b;
                d[row + x] = C[l > 0.45 ? 3 : l > 0 ? 2 : l > -0.45 ? 1 : 0];
              }
            } else {
              for (let x = x0; x <= x1; x++) {
                const l = a + (x + 0.5 - cx) * b;
                d[row + x] = C[l > 0.45 ? 3 : l > 0 ? 2 : l > -0.45 ? 1 : 0];
              }
            }
          }
        }

        // Tumbling separated Heavy side boosters
        for (let i = boosters.length - 1; i >= 0; i--) {
          const bs = boosters[i]; bs.age += dt;
          if (bs.age > bs.life) { boosters.splice(i, 1); continue; }
          bs.x += bs.vx * dt; bs.y += bs.vy * dt; bs.vy += 4.5 * s * dt;
          line(g, bs.x, bs.y - 2 * s, bs.x + Math.sin(bs.age * 5) * 1.5 * s, bs.y + 2 * s, BT[2]);
          put(g, bs.x, bs.y - 2 * s, AT[2]);
        }

        rect(g, platX - 5 * s, G - platH, 10 * s, platH, metal[0]); rect(g, platX - 5 * s, G - platH, 10 * s, 1, padC[1]);
        if (phase === 'roll') for (let k = -4; k <= 4; k += 2) put(g, platX + k * s, G, ((t * 8 + k) | 0) & 1 ? padC[0] : ink);
        if (phase !== 'gone') {
          const shake = phase === 'ignite' || (phase === 'pad' && holding) || (phase === 'climb' && alt < 2 * s) ? (((t * 24) | 0) & 1) * 0.7 - 0.35 : 0;
          drawRocket(rx, ry, ang, shake);
          if (vehicle === 'Heavy' && !staged) {
            const perpX = Math.cos(ang) * w * 1.95, perpY = Math.sin(ang) * w * 1.95;
            drawFlame(nozX - perpX, nozY - perpY, ang, flameK * 0.85, t + 0.2, w * 0.55);
            drawFlame(nozX + perpX, nozY + perpY, ang, flameK * 0.85, t + 0.4, w * 0.55);
          } else if (vehicle === 'Twin Pod') {
            const perpX = Math.cos(ang) * w * 1.15, perpY = Math.sin(ang) * w * 1.15;
            drawFlame(nozX - perpX, nozY - perpY, ang, flameK, t, w * 0.8);
            drawFlame(nozX + perpX, nozY + perpY, ang, flameK, t + 0.2, w * 0.8);
          }
          if (vehicle !== 'Twin Pod') drawFlame(nozX, nozY, ang, flameK, t, w * 1.05 * (staged ? wU : 1));
          if (flameK > 0.5 && alt < 3 * s) for (let q = 1; q < 6 * s; q++) { put(g, padX - q, G - 1 + ((q + (t * 12 | 0)) & 1), FL[q < 3 * s ? 2 : 1]); put(g, padX + q, G - 1 + ((q + (t * 12 | 0) + 1) & 1), FL[q < 3 * s ? 2 : 1]); }
        }
        if (holding && phase === 'climb') { ring(g, g.input.x * n, g.input.y * n, 2.2 * s, FL[2]); }
        for (let i = pings.length - 1; i >= 0; i--) { const p = pings[i]; p.r += 15 * s * dt; if (p.r > p.max) { pings.splice(i, 1); continue; } ring(g, p.x, p.y, p.r, FL[2]); }
        for (let i = sparks.length - 1; i >= 0; i--) { const sp = sparks[i]; sp.age += dt; if (sp.age >= sp.life) { sparks.splice(i, 1); continue; } sp.x += sp.vx * dt; sp.y += sp.vy * dt; sp.vy += 6 * s * dt; put(g, sp.x, sp.y, sp.col); }

        // Rare Find overlays on Rocket Launch (Comet Streak / Solar Satellite)
        if (rfRk.tier === 1) {
          // Rare · Comet Streak: luminous golden-cyan comet arcing across the upper launch sky!
          const prog = (t * 0.26) % 1;
          const cx0 = Math.round(rkDir > 0 ? (0.14 + prog * 0.72) * n : (0.86 - prog * 0.72) * n);
          const cy0 = Math.round(H * rkY + prog * 6 * s);
          const cHi = hx('#fffbe0'), cMd = hx('#ffd860'), cIon = hx('#6ae6ff');
          for (let q = 1; q <= 9; q++) {
            const tx = cx0 - rkDir * q, ty = cy0 - Math.round(q * 0.35);
            if (tx >= 0 && tx < n && ty >= 0 && ty < H) {
              put(g, tx, ty, q < 3 ? cHi : q < 6 ? cIon : cMd);
              if (q < 5 && ty - 1 >= 0) put(g, tx, ty - 1, q < 3 ? cMd : cIon);
            }
          }
          put(g, cx0, cy0, cHi);
          if (((t * 6) | 0) & 1) { put(g, cx0 - 1, cy0, cIon); put(g, cx0 + 1, cy0, cIon); put(g, cx0, cy0 - 1, cHi); put(g, cx0, cy0 + 1, cMd); }
        } else if (rfRk.tier === 2) {
          // Secret · Solar Satellite: sleek miniature deep-space probe with cobalt-gold solar wings & blinking beacon!
          const sx = ((n * 0.5 + rkDir * t * 3.2 * s) % (n + 14) + (n + 14)) % (n + 14) - 7;
          const sy = Math.round(H * rkY + Math.sin(t * 1.6) * 1.2 * s);
          const ix = Math.round(sx);
          const pan = hx('#2e72c8'), panHi = hx('#70c6ff'), body = hx('#e4ebf5'), gold = hx('#ffd24c'), blink = ((t * 5) | 0) % 3 === 0;
          // Twin cobalt solar panel wings
          put(g, ix - 4, sy, pan); put(g, ix - 3, sy, panHi); put(g, ix - 2, sy, pan);
          put(g, ix + 2, sy, pan); put(g, ix + 3, sy, panHi); put(g, ix + 4, sy, pan);
          put(g, ix - 3, sy - 1, pan); put(g, ix + 3, sy - 1, pan);
          // Gold-foiled satellite bus + silver antenna dish + blinking red-gold telemetry beacon
          put(g, ix - 1, sy, gold); put(g, ix, sy, body); put(g, ix + 1, sy, gold);
          put(g, ix, sy - 1, body);
          put(g, ix, sy + 1, body);
          put(g, ix, sy - 2, blink ? redBeaconC : gold);
          if (blink) { put(g, ix - 1, sy - 2, gold); put(g, ix + 1, sy - 2, gold); }
        }
      };
    },
  });

  // ================================================================
  // 3. CHERRY BLOSSOM
  // ================================================================
  const BLOSSOM_TIMES = {
    Morning: { sky: pal(['#86a6d2', '#9eb8de', '#b8c8e4', '#d4d2e4', '#ecdcdc', '#f8e6d4']), amb: hx('#6c6c9c'), key: hx('#fff0d0'), lit: 1, sun: hx('#fff8e6'), glow: hx('#ffe4bc') },
    Evening: { sky: pal(['#222452', '#36306a', '#56407a', '#86527e', '#bc6c7c', '#e6967c']), amb: hx('#33295a'), key: hx('#ffb060'), lit: 0.62, lamps: 1 },
    Night: { sky: pal(['#090b24', '#0f1334', '#161c44', '#1e2652', '#28305e']), amb: hx('#1a1c44'), key: hx('#ffb060'), lit: 0.42, lamps: 1, moon: hx('#f4f0da') },
    'Golden Hour': { sky: pal(['#30386c', '#58487a', '#985c72', '#d27c5c', '#f0aa64', '#fce09e']), amb: hx('#443054'), key: hx('#ffd478'), lit: 0.85, sun: hx('#fff4cc'), glow: hx('#ffc46a') },
    'Misty Dawn': { sky: pal(['#5c6c94', '#7e88ac', '#a6a4be', '#ccc2d0', '#e6d8dc', '#f2e8e4']), amb: hx('#585c80'), key: hx('#ffe6cc'), lit: 0.88, mist: 1 },
  };
  const BLOSSOMS = {
    'Pale Pink': ['#a8648e', '#dc8eae', '#f6bcc8', '#fde6e2'],
    'Deep Pink': ['#8c3a6c', '#cc5c8c', '#ee8ca8', '#fcc8c8'],
    'Snow White': ['#9690b4', '#ccc4da', '#ece2e8', '#fff8f0'],
    'Coral Peach': ['#a65460', '#e08074', '#f8b298', '#fee2c8'],
    'Weeping Rose': ['#964878', '#d678a0', '#f6b0c4', '#fde0e4'],
  };

  // Shared tree builder (returns { TB, blobs, segs, topY, canopyLow })
  function buildCherryTree(R, n, s, seed, trees, bark, BL, ink, sunSide, weeping, shrinkTop) {
    const TB = K.layer(n), blobs = [], segs = [];
    let cur = null;
    function grow(x, y, a, len, wid, depth, top) {
      const x2 = x + Math.cos(a) * len, y2 = y + Math.sin(a) * len;
      segs.push({ x, y, x2, y2, w: Math.max(1, Math.round(wid)), depth: top - depth, tr: cur });
      if (depth === 0 || len < 2) { blobs.push({ x: x2, y: y2, r: R.range(2.3, 3.5) * s, tr: cur }); return; }
      if (depth <= 3) blobs.push({ x: (x + x2) / 2 + R.range(-1, 1) * s, y: (y + y2) / 2 - s, r: R.range(2.1, 3.1) * s, tr: cur });
      const k = R.bool(0.3) ? 3 : 2;
      for (let q = 0; q < k; q++) {
        const spread = (q / (k - 1) - 0.5) * R.range(1, 1.38), na = clamp(a + spread + R.range(-0.15, 0.15), -Math.PI + 0.25, -0.25);
        grow(x2, y2, na, len * R.range(0.66, 0.8), wid * 0.62, depth - 1, top);
      }
    }
    for (const tr of trees) { cur = tr; grow(tr.x, tr.y, tr.a != null ? tr.a : (-Math.PI / 2 + R.range(-0.14, 0.14)), tr.len, tr.wid, tr.depth, tr.depth); }
    if (shrinkTop) {
      for (const tr of trees) {
        const mine = blobs.filter(b => b.tr === tr);
        if (!mine.length) continue;
        const top = Math.min(...mine.map(b => b.y - b.r)), minTop = n * (tr === trees[trees.length - 1] ? 0.18 : 0.32);
        if (top >= minTop) continue;
        const f = (tr.y - minTop) / Math.max(1, tr.y - top), sx = x => tr.x + (x - tr.x) * f, sy = y => tr.y + (y - tr.y) * f;
        for (const b of mine) { b.x = sx(b.x); b.y = sy(b.y); b.r *= f; }
        for (const sg of segs) if (sg.tr === tr) { sg.x = sx(sg.x); sg.y = sy(sg.y); sg.x2 = sx(sg.x2); sg.y2 = sy(sg.y2); sg.w = Math.max(1, Math.round(sg.w * Math.sqrt(f))); }
      }
    }
    let topY = n, canopyLow = 0;
    for (const b of blobs) { topY = Math.min(topY, b.y - b.r); canopyLow = Math.max(canopyLow, b.y); }
    for (const sg of segs) K.thick(TB, sg.x, sg.y, sg.x2, sg.y2, sg.w, sg.depth < 2 ? bark[1] : bark[0]);
    for (const sg of segs) if (sg.w > 1) K.thick(TB, sg.x + sunSide * (sg.w > 2 ? 1 : 0), sg.y, sg.x2 + sunSide * (sg.w > 2 ? 1 : 0), sg.y2, 1, bark[2]);
    const BLr = K.layer(n);
    for (const b of blobs) {
      const deep = clamp((b.y - topY) / Math.max(1, canopyLow - topY), 0, 1);
      K.ell(BLr, b.x, b.y, b.r, b.r * 0.85, (x, y, ex, ey) => {
        const e = ex * ex + ey * ey, hsh = K.hash(x, y, seed + 5);
        if (e > 0.6 && hsh < 0.22) return 0;
        const l = -ey * 0.5 + ex * sunSide * 0.4 + (hsh - 0.5) * 0.6 - deep * 0.55;
        return BL[l > 0.45 ? 3 : l > 0 ? 2 : l > -0.5 ? 1 : 0];
      });
      // Weeping Rose cascading blossom tendrils!
      if (weeping && K.hash(Math.round(b.x), Math.round(b.y), seed + 9) > 0.35) {
        const len = Math.round((4 + K.hash(Math.round(b.x), 3, seed) * 7) * s);
        for (let q = 0; q < len; q++) {
          const yy = Math.round(b.y + b.r * 0.5 + q);
          if (yy >= 0 && yy < n - 3) put(BLr, b.x + Math.sin(q * 0.45) * 0.5, yy, q < len * 0.4 ? BL[2] : q < len * 0.8 ? BL[1] : BL[3]);
        }
      }
    }
    K.commit(TB, BLr, ink);
    return { TB, blobs, segs, topY, canopyLow };
  }

  // ---- Legendaries for Cherry Blossom
  function makeBlossomLeg(leg, n, d, g) {
    const R = leg.R, s = n / 40, seed = R.int(1, 999), sunSide = R.bool() ? 1 : -1;
    let rnd = 0, lastT = 0, gx = 0, gy = 0, lastX = -1, lastY = -1, shake = 0;
    const h01 = () => K.hash(rnd++, 91, seed);
    const MAXP = 110, ex = new Float32Array(MAXP), ey = new Float32Array(MAXP), evx = new Float32Array(MAXP), evy = new Float32Array(MAXP), eph = new Float32Array(MAXP), est = new Uint8Array(MAXP);
    const ripples = [];

    // ---------- Legendary 0: Orbital Bloom ----------
    if (leg.id === 0) {
      const anchor = R.pick(['Floating Asteroid', 'Orbital Ring', 'Rootless Zero-G']);
      const orbit = R.pick(['Deep Space', 'Ringed Sky', 'Solar Sunrise']);
      const limbName = R.pick(['Terra Azure', 'Titan Gold', 'Nebula Rose', 'Cobalt Eclipse']);
      T(g, 'Planet Limb', limbName); T(g, 'Orbit', orbit); T(g, 'Anchor', anchor);

      const LIMBS = {
        'Terra Azure': { sky: pal(['#040614', '#080c22', '#0f1636']), limb: pal(['#0c2868', '#1c6ec8', '#62d0ff', '#e8fcff']), body: pal(['#070f26', '#0e1e42', '#1a3668']), bl: pal(['#5c3a74', '#aa6ca8', '#f2b2d4', '#fff2fa']), bark: [hx('#12162c'), hx('#243050'), hx('#68c8f8')] },
        'Titan Gold': { sky: pal(['#080614', '#120c22', '#1e1432']), limb: pal(['#5e2416', '#bc5e22', '#ffbc52', '#fff6d0']), body: pal(['#140c18', '#261822', '#422a2c']), bl: pal(['#743048', '#c85c70', '#ffa6a8', '#fff0e8']), bark: [hx('#1a121c'), hx('#34222c'), hx('#ffc058')] },
        'Nebula Rose': { sky: pal(['#060516', '#0e0a28', '#1a1240']), limb: pal(['#421864', '#9232a4', '#ee76dc', '#ffecfc']), body: pal(['#100a24', '#1e143c', '#34225e']), bl: pal(['#4c387a', '#986cc8', '#f0b0ec', '#fff4ff']), bark: [hx('#141028'), hx('#281e46'), hx('#f082e0')] },
        'Cobalt Eclipse': { sky: pal(['#040816', '#091228', '#112042']), limb: pal(['#104258', '#2098a8', '#78f2e4', '#ebfffc']), body: pal(['#06101e', '#0d2034', '#183854']), bl: pal(['#424a7c', '#8294d4', '#d0e2ff', '#f6faff']), bark: [hx('#0e1828'), hx('#1c3048'), hx('#74f0e0')] },
      };
      const LM = LIMBS[limbName], ink = LM.sky[0];
      const pcx = n * 0.5, pcy = n * 1.98, pR = n * 1.24;

      const bg = K.layer(n);
      grad(bg, 0, n, LM.sky);
      // Fine 1px starlight cosmic dust ribbon in deep space
      for (let y = 0; y < n * 0.76; y++) for (let x = 0; x < n; x++) {
        const d0 = Math.abs((x / n) * 0.7 - (y / n) * 0.6 - 0.05);
        if (d0 < 0.14 && K.hash(x, y, seed + 3) > 0.78) bg.d[y * n + x] = mix(bg.d[y * n + x], LM.limb[1], (0.14 - d0) * 2.2);
      }
      // Crisp starfield
      for (let k = 0; k < 72; k++) {
        const sx = K.hash(k, 1, seed) * n, sy = K.hash(k, 2, seed) * n * 0.76, br = K.hash(k, 3, seed);
        put(bg, sx, sy, br > 0.86 ? LM.limb[3] : br > 0.58 ? LM.bl[3] : mix(LM.sky[2], LM.limb[2], 0.45));
        if (br > 0.93) { put(bg, sx - 1, sy, LM.limb[1]); put(bg, sx + 1, sy, LM.limb[1]); put(bg, sx, sy - 1, LM.limb[1]); put(bg, sx, sy + 1, LM.limb[1]); }
      }
      if (orbit === 'Ringed Sky') {
        // Sweeping luminous planetary rings arching across upper cosmos
        for (let y = 0; y < n * 0.74; y++) for (let x = 0; x < n; x++) {
          const rx0 = (x - n * 0.82) * 0.82 + (y - n * 0.12) * 0.57;
          const ry0 = -(x - n * 0.82) * 0.57 + (y - n * 0.12) * 0.82;
          const rVal = Math.hypot(rx0 * 0.45, ry0 * 1.65);
          if (rVal > 14 * s && rVal < 22 * s && Math.abs(Math.sin(rVal * 1.4)) > 0.45) {
            bg.d[y * n + x] = mix(bg.d[y * n + x], rVal < 18 * s ? LM.limb[2] : LM.bl[2], 0.42);
          }
        }
      } else if (orbit === 'Deep Space') {
        const mx = n * (0.5 + sunSide * 0.3), my = n * 0.18;
        K.ell(bg, mx, my, 2.8 * s, 2.8 * s, (x, y, nx) => nx * -sunSide > -0.15 ? LM.limb[3] : LM.body[1]);
      }
      // Curved glowing planet horizon below!
      const sunPeakX = orbit === 'Solar Sunrise' ? n * (0.5 + sunSide * 0.24) : n * 0.5;
      for (let y = Math.floor(n * 0.56); y < n; y++) for (let x = 0; x < n; x++) {
        const dist = Math.hypot(x + 0.5 - pcx, y + 0.5 - pcy) - pR;
        const nearSun = Math.max(0, 1 - Math.abs(x - sunPeakX) / (n * 0.55));
        if (dist < 0) {
          // Dark planet curvature with subtle cloud bands & orbital lights
          const band = Math.sin(dist * 0.45 + x * 0.08 / s + seed);
          let c = dist > -1.5 * s ? LM.limb[1] : band > 0.45 ? LM.body[2] : band < -0.35 ? LM.body[0] : LM.body[1];
          if (dist < -3 * s && K.hash(x, y, seed + 11) > 0.965) c = LM.limb[2];
          bg.d[y * n + x] = c;
        } else if (dist < 1.25 * s) {
          bg.d[y * n + x] = nearSun > 0.45 ? LM.limb[3] : LM.limb[2];
        } else if (dist < 2.8 * s) {
          bg.d[y * n + x] = mix(bg.d[y * n + x], LM.limb[2], 0.65 + nearSun * 0.25);
        } else if (dist < 5.2 * s) {
          bg.d[y * n + x] = mix(bg.d[y * n + x], LM.limb[1], 0.36 + nearSun * 0.16);
        } else if (dist < 8.2 * s) {
          bg.d[y * n + x] = mix(bg.d[y * n + x], LM.limb[0], 0.24);
        }
      }
      if (orbit === 'Solar Sunrise') {
        const sy = Math.round(pcy - Math.sqrt(Math.max(1, pR * pR - (sunPeakX - pcx) * (sunPeakX - pcx))));
        fastGlow(bg, sunPeakX, sy, 12 * s, LM.limb[2], 4, 0.55);
        K.ell(bg, sunPeakX, sy, 2.2 * s, 2.2 * s, LM.limb[3]);
        line(bg, sunPeakX - 11 * s, sy, sunPeakX + 11 * s, sy, LM.limb[3]);
      }

      // Build Zero-G Orbital Cherry Tree floating cleanly above the glowing planet limb!
      const mainX = n * (0.5 - sunSide * 0.04), baseY = Math.round(n * 0.62);
      const trs = [{ x: mainX, y: baseY, a: -Math.PI / 2 + sunSide * 0.08, len: 0.195 * n, wid: 2.5 * s, depth: 5 }];
      const { TB, blobs, topY } = buildCherryTree(R, n, s, seed, trs, LM.bark, LM.bl, ink, sunSide, false, true);
      // Add luminous planetary under-rim glow along lower edges of the floating canopy
      for (let y = 1; y < baseY; y++) for (let x = 1; x < n - 1; x++) {
        const i = y * n + x;
        if (TB.d[i] && y + 1 < n && !TB.d[i + n] && y > topY + (baseY - topY) * 0.35) TB.d[i] = mix(TB.d[i], LM.limb[3], 0.58);
      }
      // Anchor structure floating in Zero-G
      if (anchor === 'Floating Asteroid') {
        K.ell(TB, mainX, baseY + 2.2 * s, 6.2 * s, 2.8 * s, (x, y, nx, ny) => ny > 0.45 ? LM.limb[2] : ny > 0.05 ? LM.bark[1] : LM.bark[0]);
        K.ell(TB, mainX - 9 * s, baseY + 3.2 * s, 1.4 * s, 1.1 * s, (x, y, nx, ny) => ny > 0.2 ? LM.limb[2] : LM.bark[1]);
        K.ell(TB, mainX + 8.5 * s, baseY + 1.4 * s, 1.1 * s, 0.9 * s, (x, y, nx, ny) => ny > 0.2 ? LM.limb[2] : LM.bark[1]);
      } else if (anchor === 'Orbital Ring') {
        ring(TB, mainX, baseY + 0.5 * s, 8.5 * s, LM.limb[2], 0.32);
        ring(TB, mainX, baseY + 1.2 * s, 8.5 * s, LM.bark[1], 0.32);
        put(TB, mainX - 8.5 * s, baseY + 0.5 * s, LM.limb[3]); put(TB, mainX + 8.5 * s, baseY + 0.5 * s, LM.limb[3]);
      } else {
        // Rootless Zero-G: trailing luminous starlit roots hanging into space
        for (let k = -2; k <= 2; k++) {
          const rx1 = mainX + k * 2.2 * s, ry1 = baseY + (3.2 + (2 - Math.abs(k)) * 1.4) * s;
          line(TB, mainX + k * 0.7 * s, baseY, rx1, ry1, Math.abs(k) === 2 ? LM.limb[2] : LM.bark[2]);
          put(TB, rx1, ry1, LM.limb[3]);
        }
      }

      // Weightless Zero-G floating starlit petals & cosmic particles
      const spawnP = (x, y, vx = (h01() - 0.5) * 1.6 * s, vy = (h01() - 0.5) * 1.4 * s) => {
        for (let i = 0; i < MAXP; i++) if (!est[i]) { est[i] = 1 + (i % 3); ex[i] = x; ey[i] = y; evx[i] = vx; evy[i] = vy; eph[i] = h01() * TAU; return; }
      };
      for (let k = 0; k < 56; k++) spawnP(h01() * n, h01() * n * 0.84, (h01() - 0.5) * 1.5 * s, (h01() - 0.5) * 1.2 * s);

      let ptrX = n * 0.5, ptrY = n * 0.45, ptrOn = 0;
      return (t) => {
        const dt = Math.min(0.2, t - lastT); lastT = t;
        for (const tp of g.input.taps()) {
          shake = 1.3;
          const tx = tp.x * n, ty = tp.y * n;
          ripples.push({ x: tx, y: ty, r: 1, max: 13 * s });
          for (let q = 0; q < 18; q++) { const a = q / 18 * TAU; spawnP(tx, ty, Math.cos(a) * 5.2 * s, Math.sin(a) * 5.2 * s); }
        }
        if (g.input.inside && g.input.down) {
          ptrX = g.input.x * n; ptrY = g.input.y * n; ptrOn = clamp(ptrOn + dt * 5, 0, 1);
          if (lastX >= 0) { gx += clamp((ptrX - lastX) / s, -4, 4) * 0.35; gy += clamp((ptrY - lastY) / s, -4, 4) * 0.25; }
          lastX = ptrX; lastY = ptrY;
        } else { lastX = -1; ptrOn = Math.max(0, ptrOn - dt * 3); }
        gx *= 0.92; gy *= 0.92; shake = Math.max(0, shake - dt * 2.5);

        if (((t * 12) | 0) % 2 === 0) {
          const b = blobs[Math.floor(h01() * blobs.length)];
          spawnP(b.x, b.y, (h01() - 0.5) * 2.4 * s, (h01() - 0.5) * 2.0 * s);
        }

        d.set(bg.d);
        // Subtle twinkling orbital stars
        for (let k = 0; k < 14; k++) {
          if (K.hash(k, Math.floor(t * 4), seed) > 0.78) put(g, K.hash(k, 1, seed) * n, K.hash(k, 2, seed) * n * 0.68, LM.limb[3]);
        }
        // Zero-G gently floating + swaying cherry tree
        const bobY = Math.round(Math.sin(t * 0.9 + seed) * 1.2 * s);
        const sway = clamp(0.45 * Math.sin(t * 0.55 + seed) + gx + Math.sin(t * 24) * shake * 0.7, -2.2, 2.2);
        const span = Math.max(1, baseY - topY);
        for (let y = 0; y < n; y++) {
          const sy = y - bobY;
          if (sy < 0 || sy >= n) continue;
          const sh = sy < baseY ? Math.round(sway * Math.pow(clamp((baseY - sy) / span, 0, 1), 1.8) * 1.2) : 0;
          const sRow = sy * n, dRow = y * n;
          for (let x = 0; x < n; x++) {
            const sx0 = x - sh;
            if (sx0 >= 0 && sx0 < n) { const c = TB.d[sRow + sx0]; if (c) d[dRow + x] = c; }
          }
        }
        // Zero-G gravity vortex visual when dragging
        if (ptrOn > 0.1) ring(g, ptrX, ptrY, 3.2 * s, LM.limb[2]);
        // Weightless floating starlit petals & particles
        for (let i = 0; i < MAXP; i++) {
          if (!est[i]) continue;
          if (ptrOn > 0.1) {
            const dx = ptrX - ex[i], dy = ptrY - ey[i], dd = Math.hypot(dx, dy);
            if (dd > 1 && dd < 18 * s) {
              // Tangential zero-G orbital swirl around pointer!
              evx[i] += ((-dy / dd) * 4.5 + (dx / dd) * 1.8) * s * dt;
              evy[i] += ((dx / dd) * 4.5 + (dy / dd) * 1.8) * s * dt;
            }
          }
          evx[i] = evx[i] * 0.985 + (Math.cos(t * 0.6 + eph[i]) * 0.45 + gx * 0.5) * s * dt;
          evy[i] = evy[i] * 0.985 + (Math.sin(t * 0.5 + eph[i]) * 0.35 + gy * 0.5) * s * dt;
          ex[i] += evx[i] * dt; ey[i] += evy[i] * dt;
          if (ex[i] < -2) ex[i] = n + 1; if (ex[i] > n + 2) ex[i] = -1;
          if (ey[i] < -2 || ey[i] > n + 2) { est[i] = 0; continue; }
          const col = est[i] === 1 ? LM.bl[3] : est[i] === 2 ? LM.bl[2] : LM.limb[3];
          put(g, ex[i], ey[i], col);
        }
        for (let i = ripples.length - 1; i >= 0; i--) {
          const rp = ripples[i]; rp.r += 14 * s * dt;
          if (rp.r > rp.max) { ripples.splice(i, 1); continue; }
          ring(g, rp.x, rp.y, rp.r, LM.limb[3]);
        }
      };
    }

    // ---------- Legendary 1: Crystal Frost ----------
    if (leg.id === 1) {
      const aurora = R.pick(['Glacier Cyan', 'Rose Borealis', 'Solar Gold']);
      const crystal = R.pick(['Diamond Ice', 'Amethyst Frost', 'Opal Glass']);
      const ground = R.pick(['Snow Drift', 'Frozen Pond', 'Icicle Arch']);
      T(g, 'Aurora', aurora); T(g, 'Crystal', crystal); T(g, 'Ground', ground);

      const AURS = {
        'Glacier Cyan': [hx('#2894c8'), hx('#68ecfc'), hx('#7c58d8')],
        'Rose Borealis': [hx('#b43c88'), hx('#f482c4'), hx('#6c48c8')],
        'Arctic Teal': [hx('#209a9c'), hx('#76f2dc'), hx('#4a66d0')],
      };
      const CRYS = {
        'Diamond Ice': pal(['#4676a8', '#78b4de', '#b6e4fa', '#f2fcff']),
        'Amethyst Frost': pal(['#5c4898', '#9078cc', '#cbb4f2', '#f6eeff']),
        'Opal Glass': pal(['#5c78a8', '#9ab4dc', '#ebd2dc', '#fff8f2']),
      };
      const aurora2 = aurora === 'Solar Gold' ? 'Arctic Teal' : aurora;
      T(g, 'Aurora', aurora2);
      const AU = AURS[aurora2], CR = CRYS[crystal], sky = pal(['#080c24', '#0e1638', '#16244e', '#203466']);
      const ink = hx('#121c3c'), bark = [hx('#2c446c'), hx('#567ca8'), hx('#a8d4f4')];
      const B = Math.round(n * 0.7), W = ground === 'Frozen Pond' ? Math.round(n * 0.76) : n + 1;
      const groundTop = x => ground === 'Frozen Pond' ? B : Math.round(B + Math.pow((x - n * 0.5) / (n * 0.5), 2) * 0.15 * n);

      const bg = K.layer(n);
      grad(bg, 0, n, sky);
      for (let k = 0; k < 55; k++) put(bg, K.hash(k, 1, seed) * n, K.hash(k, 2, seed) * B * 0.85, mix(sky[2], CR[3], K.hash(k, 3, seed) > 0.75 ? 0.9 : 0.4));
      for (let x = 0; x < n; x++) {
        const top = Math.round(B - (2 + 2.5 * Math.abs(Math.sin(x * 0.14 / s + seed))) * s);
        for (let y = top; y < B; y++) bg.d[y * n + x] = mix(sky[3], CR[0], 0.45);
      }
      const snow = [hx('#6482b0'), hx('#9ebae0'), hx('#dceeff')];
      for (let x = 0; x < n; x++) for (let y = groundTop(x); y < Math.min(n, W); y++) {
        const row = y - groundTop(x);
        bg.d[y * n + x] = row === 0 ? snow[2] : (K.hash(x, y, seed) < 0.14 ? snow[0] : snow[1]);
      }

      const mainX = n * (0.5 + R.range(-0.08, 0.08));
      const trs = [{ x: mainX, y: groundTop(Math.round(mainX)) + 1, len: 0.19 * n, wid: 2.3 * s, depth: 5 }];
      const { TB, blobs, topY } = buildCherryTree(R, n, s, seed, trs, bark, CR, ink, sunSide, ground === 'Icicle Arch', false);
      // Sparkling icicle tips if Icicle Arch
      if (ground === 'Icicle Arch') {
        for (const b of blobs) if (K.hash(Math.round(b.x), Math.round(b.y), seed) > 0.45) {
          for (let q = 1; q <= 4; q++) put(TB, b.x, b.y + b.r + q, q < 3 ? CR[2] : CR[3]);
        }
      }

      const spawnP = (x, y, vx = 0, vy = 0.7 * s) => { for (let i = 0; i < MAXP; i++) if (!est[i]) { est[i] = 1; ex[i] = x; ey[i] = y; evx[i] = vx; evy[i] = vy; eph[i] = h01() * TAU; return; } };
      for (let k = 0; k < 42; k++) spawnP(h01() * n, h01() * (n - 2));
      let chime = 0;

      return (t) => {
        const dt = Math.min(0.2, t - lastT); lastT = t;
        for (const tp of g.input.taps()) {
          chime = 1.2; shake = 1.1;
          const tx = tp.x * n, ty = tp.y * n;
          ripples.push({ x: tx, y: ty, r: 1, max: 11 * s });
          for (let q = 0; q < 16; q++) { const a = q / 16 * TAU; spawnP(tx, ty, Math.cos(a) * 5 * s, Math.sin(a) * 4 * s - 1.5 * s); }
        }
        if (g.input.inside) { const x = g.input.x * n, y = g.input.y * n; if (lastX >= 0) { gx += clamp((x - lastX) / s, -4, 4) * 0.35; gy += clamp((y - lastY) / s, -4, 4) * 0.2; } lastX = x; lastY = y; } else lastX = -1;
        gx *= 0.9; gy *= 0.9; chime = Math.max(0, chime - dt * 1.5); shake = Math.max(0, shake - dt * 2.5);
        const wind = 0.55 * Math.sin(t * 0.4 + seed) + gx, sway = clamp(wind * 0.7 + Math.sin(t * 26) * shake * 0.6, -2, 2);

        if (((t * 12) | 0) % 2 === 0) spawnP(h01() * n, 0);
        d.set(bg.d);
        // Animated aurora borealis ribbons overhead
        for (let x = 0; x < n; x++) {
          const ay = Math.round(n * 0.14 + Math.sin(x * 0.14 / s + t * 0.8) * 3.5 * s + Math.cos(x * 0.08 / s - t * 0.45) * 2 * s);
          const ah = Math.round(8 * s + Math.sin(x * 0.19 / s + t) * 2.5 * s);
          for (let q = 0; q < ah; q++) {
            const yy = ay + q; if (yy < 0 || yy >= B - 1) continue;
            const c = q < ah * 0.35 ? AU[1] : q < ah * 0.7 ? AU[0] : AU[2];
            d[yy * n + x] = mix(d[yy * n + x], c, (1 - q / ah) * 0.52);
          }
        }
        const span = Math.max(1, B - topY);
        for (let y = 0; y < Math.min(n, B + 2); y++) {
          const sh = Math.round(sway * Math.pow(clamp((B - y) / span, 0, 1), 2) * 1.2), row = y * n;
          for (let x = 0; x < n; x++) { const sx0 = x - sh; if (sx0 >= 0 && sx0 < n) { const c = TB.d[row + sx0]; if (c) d[row + x] = c; } }
        }
        // Twinkling diamond glints across the crystal canopy
        for (let k = 0; k < blobs.length; k++) {
          if (chime > 0.2 || K.hash(k, Math.floor(t * 5), seed) > 0.8) put(g, blobs[k].x, blobs[k].y, CR[3]);
        }
        if (W < n) {
          for (let y = W; y < n; y++) {
            const my = clamp(2 * W - y - 1, 0, W - 1);
            for (let x = 0; x < n; x++) {
              const crack = Math.abs(x - n * 0.42 - (y - W) * 1.4) < 0.7;
              d[y * n + x] = crack ? CR[3] : mix(shade(d[my * n + x], 0.72), CR[1], 0.22);
            }
          }
        }
        for (let i = 0; i < MAXP; i++) {
          if (!est[i]) continue;
          evx[i] += (wind * 2.6 * s - evx[i]) * 0.1; evy[i] += ((1.3 + gy * 0.5) * s - evy[i]) * 0.08;
          ex[i] += (evx[i] + Math.sin(t * 2.5 + eph[i]) * 0.9 * s) * dt; ey[i] += evy[i] * dt;
          if (ex[i] < -2 || ex[i] > n + 2 || ey[i] > n) { est[i] = 0; continue; }
          put(g, ex[i], ey[i], (i & 1) ? CR[3] : CR[2]);
        }
        for (let i = ripples.length - 1; i >= 0; i--) { const rp = ripples[i]; rp.r += 14 * s * dt; if (rp.r > rp.max) { ripples.splice(i, 1); continue; } ring(g, rp.x, rp.y, rp.r, CR[3]); }
      };
    }

    // ---------- Legendary 2: Ember Spirit ----------
    const flame = R.pick(['Phoenix Ember', 'Astral Cyan', 'Foxfire Violet']);
    const sanct = R.pick(['Obsidian Hill', 'Mirror Pool', 'Standing Stones']);
    const drift = R.pick(['Rising Embers', 'Swirling Wisps']);
    T(g, 'Spirit Flame', flame); T(g, 'Sanctuary', sanct); T(g, 'Drift', drift);

    const FLMS = {
      'Phoenix Ember': { sky: pal(['#100814', '#1c0c1c', '#2c1222', '#441a26']), bl: pal(['#98241e', '#e25224', '#ffaa38', '#fff0a8']), glow: hx('#ff7828'), bark: [hx('#181018'), hx('#2a1a22'), hx('#ff9c38')], ground: pal(['#181018', '#261822', '#3c242c']) },
      'Astral Cyan': { sky: pal(['#060b1a', '#0a142c', '#102042', '#18305c']), bl: pal(['#1a58a8', '#2ca4dc', '#74e8ff', '#eafcff']), glow: hx('#30b8f0'), bark: [hx('#101628'), hx('#1c2842'), hx('#6ce4ff')], ground: pal(['#0e1424', '#18243a', '#263a58']) },
      'Foxfire Violet': { sky: pal(['#0c081c', '#181032', '#28184c', '#3c2466']), bl: pal(['#7a2284', '#c842b0', '#f688d4', '#ffe4f2']), glow: hx('#d850c8'), bark: [hx('#161026'), hx('#281c3e'), hx('#f488d8')], ground: pal(['#140e22', '#221836', '#362652']) },
    };
    const FM = FLMS[flame], ink = FM.sky[0];
    const B = Math.round(n * (sanct === 'Mirror Pool' ? 0.66 : 0.72)), W = sanct === 'Mirror Pool' ? Math.round(n * 0.72) : n + 1;
    const groundTop = x => sanct === 'Mirror Pool' ? B : Math.round(B + Math.pow((x - n * 0.5) / (n * 0.5), 2) * 0.14 * n);

    const bg = K.layer(n);
    grad(bg, 0, n, FM.sky);
    for (let k = 0; k < 50; k++) put(bg, K.hash(k, 1, seed) * n, K.hash(k, 2, seed) * B * 0.82, mix(FM.sky[2], FM.bl[3], K.hash(k, 3, seed) > 0.8 ? 0.85 : 0.3));
    for (let x = 0; x < n; x++) for (let y = groundTop(x); y < Math.min(n, W); y++) {
      const row = y - groundTop(x);
      bg.d[y * n + x] = row === 0 ? FM.ground[2] : (K.hash(x, y, seed) < 0.18 ? FM.ground[0] : FM.ground[1]);
    }
    if (sanct === 'Standing Stones') {
      for (const sx of [n * 0.16, n * 0.84]) {
        const sy = groundTop(Math.round(sx));
        rect(bg, sx - 2, sy - 6 * s, 4, 7 * s, FM.ground[1]);
        rect(bg, sx - 2, sy - 6 * s, 1, 7 * s, FM.ground[2]);
        put(bg, sx, sy - 4 * s, FM.bl[2]); put(bg, sx, sy - 2 * s, FM.bl[3]);
      }
    } else if (sanct === 'Obsidian Hill') {
      // Glowing root veins spreading through dark soil
      line(bg, n * 0.5, B + 1, n * 0.25, n - 4, FM.bl[1]);
      line(bg, n * 0.5, B + 1, n * 0.76, n - 3, FM.bl[1]);
    }

    const mainX = n * (0.5 + R.range(-0.06, 0.06));
    const trs = [{ x: mainX, y: groundTop(Math.round(mainX)) + 1, len: 0.19 * n, wid: 2.8 * s, depth: 5 }];
    const { TB, blobs, segs, topY, canopyLow } = buildCherryTree(R, n, s, seed, trs, [FM.bark[0], FM.bark[1], mix(FM.bark[1], FM.bark[2], 0.4)], FM.bl, ink, sunSide, false, false);
    // Glowing cracked spirit vein along trunk center
    for (const sg of segs) if (sg.depth < 2) line(TB, sg.x, sg.y, sg.x2, sg.y2, FM.bark[2]);
    // Bake the rich static base canopy spirit aura into bg once (zero per-frame Math.hypot!)
    fastGlow(bg, mainX, (topY + canopyLow) * 0.5, 19 * s, FM.glow, 5, 0.34);
    const spawnP = (x, y, vx = 0, vy = -1.6 * s) => { for (let i = 0; i < MAXP; i++) if (!est[i]) { est[i] = 1; ex[i] = x; ey[i] = y; evx[i] = vx; evy[i] = vy; eph[i] = h01() * TAU; return; } };
    for (let k = 0; k < 42; k++) { const b = blobs[Math.floor(h01() * blobs.length)]; spawnP(b.x + (h01() - 0.5) * 14 * s, h01() * B); }
    let pulse = 0;

    return (t) => {
      const dt = Math.min(0.2, t - lastT); lastT = t;
      for (const tp of g.input.taps()) {
        pulse = 1.4; shake = 1.2;
        const tx = tp.x * n, ty = tp.y * n;
        ripples.push({ x: tx, y: ty, r: 1, max: 11 * s });
        for (let q = 0; q < 18; q++) { const a = q / 18 * TAU; spawnP(tx, ty, Math.cos(a) * 5 * s, Math.sin(a) * 4 * s - 2.5 * s); }
      }
      if (g.input.inside) { const x = g.input.x * n, y = g.input.y * n; if (lastX >= 0) { gx += clamp((x - lastX) / s, -4, 4) * 0.35; gy += clamp((y - lastY) / s, -4, 4) * 0.2; } lastX = x; lastY = y; } else lastX = -1;
      gx *= 0.9; gy *= 0.9; pulse = Math.max(0, pulse - dt * 1.6); shake = Math.max(0, shake - dt * 2.5);
      const wind = 0.55 * Math.sin(t * 0.45 + seed) + gx, sway = clamp(wind * 0.8 + Math.sin(t * 28) * shake * 0.7, -2.2, 2.2);

      if (((t * 12) | 0) % 2 === 0) { const b = blobs[Math.floor(h01() * blobs.length)]; spawnP(b.x, b.y, (h01() - 0.5) * 2 * s, drift === 'Rising Embers' ? -2.2 * s : 0.8 * s); }

      d.set(bg.d);
      if (pulse > 0.05) fastGlow(g, mainX, (topY + canopyLow) * 0.5, 13 * s, FM.glow, 3, pulse * 0.16);
      const span = Math.max(1, B - topY);
      for (let y = 0; y < Math.min(n, B + 2); y++) {
        const sh = Math.round(sway * Math.pow(clamp((B - y) / span, 0, 1), 2) * 1.4), row = y * n;
        for (let x = 0; x < n; x++) { const sx0 = x - sh; if (sx0 >= 0 && sx0 < n) { const c = TB.d[row + sx0]; if (c) d[row + x] = c; } }
      }
      // Orbiting spirit wisps
      if (drift === 'Swirling Wisps') {
        for (let k = 0; k < 5; k++) {
          const a = t * 1.1 + k * TAU / 5, wx = mainX + Math.cos(a) * (10 + (k & 1) * 5) * s, wy = (topY + canopyLow) * 0.52 + Math.sin(a * 1.5) * 6 * s;
          fastGlow(g, wx, wy, 2.8 * s, FM.glow, 2, 0.38); put(g, wx, wy, FM.bl[3]);
        }
      }
      if (W < n) {
        for (let y = W; y < n; y++) {
          const my = clamp(2 * W - y - 1, 0, W - 1), wob = Math.round(Math.sin(y * 1.4 + t * 2.2) * 0.9);
          for (let x = 0; x < n; x++) d[y * n + x] = shade(d[my * n + clamp(x + wob, 0, n - 1)], 0.72);
        }
      }
      for (let i = 0; i < MAXP; i++) {
        if (!est[i]) continue;
        const targetVy = drift === 'Rising Embers' ? -2.2 * s : 1.0 * s;
        evx[i] += (wind * 2.6 * s - evx[i]) * 0.1; evy[i] += ((targetVy + gy * 0.8 * s) - evy[i]) * 0.08;
        ex[i] += (evx[i] + Math.sin(t * 3 + eph[i]) * 1.2 * s) * dt; ey[i] += evy[i] * dt;
        if (ex[i] < -2 || ex[i] > n + 2 || ey[i] < -2 || ey[i] > n) { est[i] = 0; continue; }
        put(g, ex[i], ey[i], (i & 1) ? FM.bl[3] : FM.bl[2]);
      }
      for (let i = ripples.length - 1; i >= 0; i--) { const rp = ripples[i]; rp.r += 14 * s * dt; if (rp.r > rp.max) { ripples.splice(i, 1); continue; } ring(g, rp.x, rp.y, rp.r, FM.bl[3]); }
    };
  }

  add({
    name: 'Cherry Blossom', countTraits: ["Blossom","Time","Rare Find"], seed: 3, sizes: [50], fps: 12,
    interactive: 'Tap to shake loose a blossom shower or ripple water; drag to sweep a petal-swirling gust.',
    recipe: 'Cherry trees in full or weeping blossom atop a hill, along a bridged canal, beside a garden path, in a stone courtyard or overhanging a moon pond, across morning, golden hour, misty dawn, evening or starlit night. Tap to shake loose a shower of petals or ripple water; drag to sweep a petal-swirling gust.',
    make(R, U, g) {
      const { n, d } = g, s = n / 40;
      const leg = legOf(g, 'Cherry Blossom', ['Orbital Bloom', 'Crystal Frost', 'Ember Spirit']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');
      if (leg) return makeBlossomLeg(leg, n, d, g);

      const seed = R.int(1, 999);
      const bloomName = wchoose(R, g, 'Pale Pink', [['Pale Pink', 32], ['Deep Pink', 24], ['Snow White', 20], ['Coral Peach', 14], ['Weeping Rose', 10]]);
      const time = wchoose(R, g, 'Evening', [['Evening', 28], ['Morning', 25], ['Night', 22], ['Golden Hour', 15], ['Misty Dawn', 10]]);
      const setting = wchoose(R, g, 'Hill', [['Hill', 24], ['Canal', 20], ['Path', 20], ['Courtyard', 18], ['Moon Pond', 18]]);
      const weather = wchoose(R, g, 'Gentle Breeze', (time === 'Evening' || time === 'Night')
        ? [['Gentle Breeze', 36], ['Petal Storm', 22], ['Fireflies', 20], ['Spring Rain', 12], ['Clear Calm', 10]]
        : [['Gentle Breeze', 38], ['Petal Storm', 24], ['Spring Rain', 18], ['Clear Calm', 20]]);
      const detail = wchoose(R, g, 'Lanterns', (time === 'Evening' || time === 'Night')
        ? [['Lanterns', 44], ['Stone Lamp', 24], ['Wooden Bench', 14], ['Songbirds', 10], ['None', 8]]
        : [['Stone Lamp', 28], ['Wooden Bench', 26], ['Songbirds', 16], ['Lanterns', 12], ['None', 18]]);

      T(g, 'Blossom', bloomName); T(g, 'Time', time); T(g, 'Setting', setting); T(g, 'Weather', weather); T(g, 'Detail', detail);
      const rfCB = rareOf(g, 'Cherry Blossom', 'Gold Petals', 'Shrine Fox');
      T(g, 'Rare Find', rfCB.label);
      const cbGoldP = rfCB.tier === 1 ? Array.from({ length: 12 }, (_, k) => ({
        x: rfCB.R.range(0.08, 0.92) * n, y: rfCB.R.range(0.08, 0.78) * n,
        sp: rfCB.R.range(2.2, 4.4) * s, ph: k * 1.37,
      })) : null;
      const cbFoxSide = rfCB.tier === 2 ? (rfCB.R.bool(0.5) ? 1 : -1) : 1;

      const TM = BLOSSOM_TIMES[time], sky = TM.sky, low = sky[sky.length - 1], sunSide = R.bool() ? 1 : -1;
      const BL = pal(BLOSSOMS[bloomName]).map((c, k) => mix(mix(c, TM.amb, (1 - TM.lit) * (0.75 - k * 0.15)), TM.key, k * 0.04));
      const ink = mix(shade(BL[0], 0.45), TM.amb, 0.4);
      const bark = [mix(hx('#2a1c24'), TM.amb, 0.3), mix(hx('#4a3038'), TM.amb, 0.3), mix(hx('#6a4a4a'), TM.key, 0.15)];
      const grass = [hx('#3e6a3e'), hx('#56844a'), hx('#76a05a')].map(c => mix(shade(c, 0.5 + 0.5 * TM.lit), TM.amb, 0.3 * (1 - TM.lit) + 0.12));

      const B = Math.round(n * (setting === 'Hill' ? 0.7 : setting === 'Moon Pond' ? 0.68 : setting === 'Courtyard' ? 0.66 : 0.64));
      const W = setting === 'Canal' ? Math.round(n * 0.75) : setting === 'Moon Pond' ? Math.round(n * 0.73) : n + 1;
      const groundTop = x => setting === 'Hill' ? Math.round(B + Math.pow((x - n * 0.5) / (n * 0.5), 2) * 0.16 * n) : B;
      const groundY = new Int16Array(n);
      let minGY = n;
      for (let x = 0; x < n; x++) { groundY[x] = groundTop(x); if (groundY[x] < minGY) minGY = groundY[x]; }

      const bg = K.layer(n);
      grad(bg, 0, n, sky);
      if (TM.sun) { const sx = n * (0.5 + sunSide * 0.34), sy = n * (time === 'Golden Hour' ? 0.42 : 0.28); K.glow(bg, sx, sy, 16 * s, TM.glow, 5, 0.45); K.ell(bg, sx, sy, 2.5 * s, 2.5 * s, TM.sun); }
      if (TM.moon) { const mx = n * (0.5 + sunSide * 0.34), my = n * 0.14; K.glow(bg, mx, my, 7.5 * s, TM.moon, 3, 0.18); K.ell(bg, mx, my, 2.2 * s, 2.2 * s, TM.moon); }
      for (let k = 0; k < (TM.moon ? 44 : time === 'Evening' ? 12 : 0); k++) put(bg, K.hash(k, 1, seed) * n, K.hash(k, 2, seed) * n * 0.46, mix(sky[1], hx('#fffaf0'), K.hash(k, 3, seed) > 0.8 ? 0.75 : 0.3));

      const farC = mix(low, TM.amb, 0.5), farD = mix(low, TM.amb, 0.7);
      if (setting === 'Canal') {
        for (let x = -2, k = 0; x < n; k++) {
          const w0 = Math.round((5 + 4 * K.hash(k, 1, seed)) * s), h0 = Math.round((4 + 5 * K.hash(k, 2, seed)) * s), top = B - h0;
          for (let y = top; y < B; y++) for (let q = 0; q < w0; q++) {
            const xx = x + q, row = y - top, roof = row < w0 / 2 && (q < w0 / 2 - row || q >= w0 / 2 + row);
            if (!roof && xx >= 0 && xx < n) put(bg, xx, y, row > 2 && q % 3 === 1 && row % 3 === 1 && TM.lamps && K.hash(xx, y, seed) > 0.58 ? mix(TM.key, farC, 0.25) : row === 0 || q === 0 ? farD : farC);
          }
          x += w0 + Math.round(K.hash(k, 3, seed) * 2);
        }
      } else {
        for (let x = 0; x < n; x++) {
          const top = Math.round(B - (2 + 1.5 * Math.sin(x * 0.17 / s + seed) + Math.sin(x * 0.41 / s)) * s * (setting === 'Hill' ? 1.6 : 1.1));
          for (let y = top; y < n; y++) put(bg, x, y, setting === 'Path' && K.hash(x >> 1, y >> 1, seed) < 0.3 ? mix(farC, BL[1], 0.25) : farC);
        }
      }
      if (TM.mist) {
        const mc = mix(low, hx('#fff8f4'), 0.45);
        for (let y = B - Math.round(5 * s); y < B + 2; y++) for (let x = 0; x < n; x++) if (K.hash(x >> 2, y, seed + 6) > 0.35) bg.d[y * n + x] = mix(bg.d[y * n + x], mc, 0.45);
      }

      // Ground, path, canal quay, courtyard steps, or moon pond bank
      const stone = [mix(hx('#585464'), TM.amb, 0.32), mix(hx('#7c7886'), TM.amb, 0.28), mix(hx('#a8a2ae'), TM.amb, 0.22)];
      for (let x = 0; x < n; x++) for (let y = groundTop(x); y < Math.min(n, W); y++) {
        const i = y * n + x, row = y - groundTop(x);
        let c = row === 0 ? grass[2] : K.hash(x, y >> 1, seed) < 0.15 ? grass[0] : grass[1];
        if (setting === 'Path') {
          const pCenter = n * 0.5 + Math.sin((y - B) * 0.18 + seed) * 4 * s, pHalf = (2.5 + (y - B) * 0.25) * s;
          if (Math.abs(x - pCenter) < pHalf) { const gr = [mix(hx('#b0a088'), TM.amb, 0.3 + 0.3 * (1 - TM.lit)), mix(hx('#cabaa0'), TM.amb, 0.25 + 0.3 * (1 - TM.lit))]; c = K.hash(x, y, seed) < 0.22 ? gr[0] : gr[1]; }
        } else if (setting === 'Canal' && y >= W - Math.round(1.6 * s)) {
          c = y === W - Math.round(1.6 * s) ? stone[2] : ((x + (y & 1) * 2) % 4 === 0 ? stone[0] : stone[1]);
        } else if (setting === 'Courtyard') {
          const stepRow = Math.floor((y - B) / Math.max(3, Math.round(3.5 * s)));
          c = (y - B) % Math.max(3, Math.round(3.5 * s)) === 0 ? stone[2] : ((x + stepRow * 3) % 5 === 0 ? stone[0] : stone[1]);
        } else if (setting === 'Moon Pond' && y >= W - 2) {
          c = y === W - 2 ? stone[2] : stone[1];
        }
        bg.d[i] = c;
      }
      // Courtyard warm-lit wooden pavilion eave on opposite side!
      if (setting === 'Courtyard') {
        const px = sunSide > 0 ? n - Math.round(12 * s) : 0, pw = Math.round(12 * s), py = B - Math.round(9 * s);
        const wood = [mix(hx('#3a2420'), TM.amb, 0.3), mix(hx('#623c32'), TM.amb, 0.22)];
        rect(bg, px, py + 2 * s, pw, B - (py + 2 * s), wood[0]);
        rect(bg, px + 2, py + 3.5 * s, pw - 4, 4.5 * s, mix(TM.key, hx('#ffe8a8'), TM.lamps ? 0.55 : 0.2));
        for (let rx = px + 4; rx < px + pw - 2; rx += 3) line(bg, rx, py + 3.5 * s, rx, py + 8 * s, wood[0]);
        for (let q = 0; q < 3 * s; q++) rect(bg, px - (sunSide > 0 ? q : 0), py + q, pw + q, 1, q === 0 ? stone[2] : wood[1]);
      }
      // Canal arched wooden footbridge!
      if (setting === 'Canal') {
        const bx = n * (0.5 + sunSide * 0.14), bw = 11 * s, brC = [mix(hx('#5a3628'), TM.amb, 0.3), mix(hx('#8e5238'), TM.amb, 0.2)];
        for (let q = -bw; q <= bw; q++) {
          const u = q / bw, arch = Math.round(W - 2 * s - (1 - u * u) * 3.5 * s);
          put(bg, bx + q, arch, brC[1]); put(bg, bx + q, arch + 1, brC[0]);
          if (Math.abs(Math.round(q)) % 3 === 0) { put(bg, bx + q, arch - 1, brC[1]); put(bg, bx + q, arch - 2, brC[0]); }
        }
      }
      // Detail: Stone Lamp or Wooden Bench on ground
      let stoneLampPos = null;
      if (detail === 'Stone Lamp') {
        const lx = Math.round(n * (setting === 'Hill' ? (0.5 + sunSide * 0.22) : (0.5 + sunSide * 0.24))), ly = groundTop(lx);
        rect(bg, lx - 1, ly - 5, 3, 6, stone[1]); rect(bg, lx - 2, ly - 6, 5, 1, stone[2]); rect(bg, lx - 2, ly, 5, 1, stone[0]);
        put(bg, lx, ly - 4, hx('#ffd678'));
        stoneLampPos = { x: lx, y: ly - 4 };
      } else if (detail === 'Wooden Bench') {
        const bx = Math.round(n * (0.5 + sunSide * 0.2)), by = groundTop(bx) + 1;
        const wc = [mix(hx('#482c22'), TM.amb, 0.3), mix(hx('#784c36'), TM.amb, 0.22)];
        rect(bg, bx - 4, by - 2, 9, 1, wc[1]); rect(bg, bx - 4, by - 4, 9, 1, wc[1]);
        put(bg, bx - 3, by - 1, wc[0]); put(bg, bx + 3, by - 1, wc[0]); put(bg, bx - 3, by - 3, wc[0]); put(bg, bx + 3, by - 3, wc[0]);
      }

      // ---- Trees (cleaner framing on Canal/Path + dramatic overhanging bough on Moon Pond!)
      const mainX = setting === 'Hill' ? n * (0.5 + R.range(-0.08, 0.08))
        : setting === 'Moon Pond' ? n * (0.5 - sunSide * 0.34)
        : setting === 'Courtyard' ? n * (0.5 - sunSide * 0.16)
        : n * (0.5 - sunSide * R.range(0.14, 0.22));
      const trees = [{
        x: mainX, y: groundTop(Math.round(mainX)) + 1,
        a: setting === 'Moon Pond' ? (-Math.PI / 2 + sunSide * 0.5) : undefined,
        len: (setting === 'Hill' ? 0.19 : setting === 'Moon Pond' ? 0.21 : 0.165) * n,
        wid: 2.4 * s, depth: 5,
      }];
      if (setting === 'Canal' || setting === 'Path') {
        const x2 = n * (0.5 + sunSide * R.range(0.24, 0.34));
        trees.unshift({ x: x2, y: B, len: R.range(0.095, 0.115) * n, wid: 1.3 * s, depth: 4 });
      }
      const { TB, blobs, topY, canopyLow } = buildCherryTree(R, n, s, seed, trees, bark, BL, ink, sunSide, bloomName === 'Weeping Rose', setting !== 'Hill');

      // Hanging paper lamps
      const lamps = [];
      if (detail === 'Lanterns' || (g.home && TM.lamps)) {
        if (setting === 'Hill' || setting === 'Moon Pond' || setting === 'Courtyard') {
          const under = blobs.filter(b => b.y > canopyLow - 6 * s).sort((a, b) => a.x - b.x);
          const m = Math.min(5, under.length);
          for (let k = 0; k < m; k++) { const b = under[Math.floor(k * under.length / m)]; lamps.push({ x: b.x, y: b.y + b.r * 0.8 + 2 * s, top: b.y, ph: R.range(0, TAU), swing: 0 }); }
        } else {
          const ly = Math.round(canopyLow + 2 * s), m = R.int(5, 6);
          for (let k = 0; k < m; k++) { const x = (k + 0.5) / m * n; lamps.push({ x, y: ly + Math.round(Math.sin((k + 0.5) / m * Math.PI) * 2 * s), top: -1, ph: R.range(0, TAU), swing: 0 }); }
        }
      }
      const LAMP = pal(['#c8502a', '#ff9a3a', '#ffd27a', '#fff2c8']);

      // Songbirds (rare chase) & Fireflies
      const birds = detail === 'Songbirds' ? [0, 1].map(k => {
        const b = blobs[Math.floor(K.hash(k, 8, seed) * blobs.length)];
        return { x: b.x, y: b.y - b.r * 0.5, hx: b.x, hy: b.y - b.r * 0.5, vx: 0, vy: 0, fly: 0, ph: k * 2.1 };
      }) : [];
      const flies = weather === 'Fireflies' ? Array.from({ length: 10 }, (_, k) => ({ x: K.hash(k, 60, seed) * n, y: B - 8 * s + K.hash(k, 61, seed) * (n - B + 6 * s), ph: K.hash(k, 62, seed) * TAU })) : [];

      // Petals pool
      const MAXP = weather === 'Petal Storm' ? 190 : 150;
      const ex = new Float32Array(MAXP), ey = new Float32Array(MAXP), evx = new Float32Array(MAXP), evy = new Float32Array(MAXP), eph = new Float32Array(MAXP), eland = new Float32Array(MAXP), est = new Uint8Array(MAXP);
      const acc = new Float32Array(n * n);
      const ripples = [];
      let rnd = 0, spawnAcc = 0, gx = 0, gy = 0, lastX = -1, lastY = -1, lastT = 0, shake = 0;
      const h01 = () => K.hash(rnd++, 17, seed);
      const landY = x => { const gt = groundTop(clamp(Math.round(x), 0, n - 1)); return gt + h01() * (n - gt); };
      function spawn(x, y, vx = 0, vy = 0.5 * s) {
        for (let i = 0; i < MAXP; i++) if (!est[i]) { est[i] = 1; ex[i] = x; ey[i] = y; evx[i] = vx; evy[i] = vy; eph[i] = h01() * TAU; eland[i] = landY(x); return i; }
        return -1;
      }
      function drop(x, y) { x = Math.round(x); y = Math.floor(y); if (x < 0 || x >= n || y >= n || y >= W - 1) return; const i = y * n + x; acc[i] += 1; if (x > 0) acc[i - 1] += 0.45; if (x < n - 1) acc[i + 1] += 0.45; }
      const afloat = () => { let k = 0; for (let i = 0; i < MAXP; i++) if (est[i] === 2) k++; return k; };
      const fromTree = () => { const b = blobs[Math.floor(h01() * blobs.length)], a = h01() * TAU; return spawn(b.x + Math.cos(a) * b.r * 0.8, b.y + Math.sin(a) * b.r * 0.6); };

      const initP = weather === 'Petal Storm' ? 85 : weather === 'Clear Calm' ? 18 : 45;
      for (let k = 0; k < initP; k++) { const i = fromTree(); if (i >= 0) ey[i] = ey[i] + h01() * (eland[i] - ey[i]); }
      for (let k = 0; k < n * 2; k++) {
        const b = blobs[Math.floor(h01() * blobs.length)], x = clamp(b.x + (h01() - 0.5) * 8 * s, 0, n - 1), y = landY(x);
        if (y < W - 2 * s) drop(x, y);
        else if (k % 3 === 0 && afloat() < 12) { const i = spawn(x, y); if (i >= 0) { est[i] = 2; ey[i] = Math.max(W + 1, Math.min(n - 1, y)); } }
      }
      const breeze = t => 0.5 * Math.sin(t * 0.31 + seed) + 0.3 * Math.sin(t * 0.83) + 1.4 * Math.pow(Math.max(0, Math.sin(t * 0.21 + seed * 0.7)), 12);

      return (t) => {
        const dt = Math.min(0.2, t - lastT); lastT = t;
        for (const tp of g.input.taps()) {
          const tx = tp.x * n, ty = tp.y * n;
          shake = 1.5;
          if (ty >= W) {
            ripples.push({ x: tx, y: ty, r: 1, max: 7.5 * s });
          } else {
            // Burst of fresh petals right at tap + shake canopy
            for (let q = 0; q < 18; q++) {
              const a = q / 18 * TAU + h01() * 0.35;
              spawn(tx + (h01() - 0.5) * 3 * s, ty + (h01() - 0.5) * 3 * s, Math.cos(a) * 5 * s, Math.sin(a) * 3.5 * s - 2 * s);
            }
            for (let q = 0; q < 6; q++) fromTree();
          }
          for (const l of lamps) if (Math.hypot(tx - l.x, ty - l.y) < 12 * s) l.swing = 2.4;
          for (const bd of birds) { bd.fly = 1.8; bd.vx = (bd.x < tx ? -1 : 1) * 6 * s; bd.vy = -5 * s; }
        }
        if (g.input.inside) {
          const x = g.input.x * n, y = g.input.y * n;
          if (lastX >= 0) { gx += clamp((x - lastX) / s, -4.5, 4.5) * (g.input.down ? 0.52 : 0.35); gy += clamp((y - lastY) / s, -4.5, 4.5) * (g.input.down ? 0.3 : 0.2); }
          if (g.input.down && ((t * 12) | 0) % 2 === 0) spawn(x + (h01() - 0.5) * 2 * s, y + (h01() - 0.5) * 2 * s, gx * 1.5 * s, -1 * s);
          lastX = x; lastY = y;
        } else lastX = -1;
        gx *= 0.9; gy *= 0.9; shake = Math.max(0, shake - dt * 2.5);

        const baseWind = breeze(t) * (weather === 'Petal Storm' ? 1.8 : weather === 'Clear Calm' ? 0.45 : setting === 'Hill' ? 1 : 0.8);
        const wind = baseWind + gx, sway = clamp(wind * 0.9 + Math.sin(t * 28) * shake * 0.8, -2.5, 2.5);
        const rate = weather === 'Petal Storm' ? 6 : weather === 'Clear Calm' ? 0.9 : 2;
        spawnAcc += dt * (rate + Math.abs(wind) * 6);
        while (spawnAcc >= 1) { spawnAcc -= 1; fromTree(); }

        if (Math.abs(gx) > 1.0) for (let k = 0; k < 3; k++) {
          const x = clamp(Math.round(lastX + (h01() - 0.5) * 12 * s), 0, n - 1), y0 = groundTop(x);
          for (let y = y0; y < Math.min(n, W); y++) { const i = y * n + x; if (acc[i] > 0.5) { acc[i] -= 1; const p = spawn(x, y - 1, gx * 2 * s, -3 * s); if (p >= 0) eland[p] = landY(x); break; } }
        }

        d.set(bg.d);
        if (stoneLampPos) fastGlow(g, stoneLampPos.x, stoneLampPos.y, 4.5 * s, TM.key, 2, 0.32 + 0.06 * Math.sin(t * 8));

        const maxGY = Math.min(n, W);
        for (let y = minGY; y < maxGY; y++) {
          const row = y * n;
          for (let x = 0; x < n; x++) {
            const i = row + x, a = acc[i];
            if (a <= 0.01) continue;
            acc[i] = a * 0.9993;
            if (a > 0.8 && y >= groundY[x]) {
              const hsh = K.hash(x, y, seed + 3);
              d[i] = a > 2.2 ? (hsh < 0.3 ? BL[3] : BL[2]) : a > 1.5 ? (hsh < 0.5 ? BL[2] : BL[1]) : mix(d[i], BL[1], hsh < 0.5 ? 0.6 : 0.35);
            }
          }
        }

        const span = Math.max(1, B - topY);
        for (let y = 0; y < Math.min(n, B + 2); y++) {
          const sh = Math.round(sway * Math.pow(clamp((B - y) / span, 0, 1), 2) * 1.6), row = y * n;
          for (let x = 0; x < n; x++) { const sx = x - sh; if (sx >= 0 && sx < n) { const c = TB.d[row + sx]; if (c) d[row + x] = c; } }
        }

        if (lamps.length) {
          for (const l of lamps) {
            l.swing = Math.max(0, l.swing - dt * 1.8);
            fastGlow(g, l.x + Math.sin(t * 1.2 + l.ph) * 0.4 * s, l.y, (5.5 + l.swing) * s, TM.key, 3, 0.32 + l.swing * 0.06);
          }
          if (setting === 'Canal' || setting === 'Path') for (let x = 0; x < n; x++) { const k = (x + 0.5) / n, y = lamps[0].y - 2 * s + Math.sin(k * Math.PI) * 2 * s; put(g, x, y, ink); }
          for (const l of lamps) {
            const lx = l.x + Math.sin(t * (1.2 + l.swing * 2.5) + l.ph) * 0.45 * s * (1 + Math.abs(wind) + l.swing * 1.5);
            const flick = K.hash(l.ph * 100 | 0, Math.floor(t * 6), seed) > 0.9;
            if (l.top >= 0) line(g, l.x, l.top, lx, l.y - 1.6 * s, ink); else line(g, l.x, l.y - 2 * s, lx, l.y - 1.6 * s, ink);
            K.ell(g, lx, l.y, 1.3 * s, 1.6 * s, (x, y, a, b) => b < -0.75 || b > 0.75 ? LAMP[0] : Math.abs(a) < 0.4 && Math.abs(b) < 0.45 ? LAMP[flick ? 2 : 3] : Math.abs(a) < 0.75 ? LAMP[2] : LAMP[1]);
          }
        }

        for (let i = 0; i < MAXP; i++) {
          if (est[i] !== 1) continue;
          evx[i] += (wind * 3 * s - evx[i]) * 0.12; evy[i] += ((1.4 + gy * 0.8) * s - evy[i]) * 0.08;
          if (g.input.inside && (Math.abs(gx) + Math.abs(gy) > 0.5 || g.input.down)) {
            const dx = ex[i] - lastX, dy = ey[i] - lastY, r2 = dx * dx + dy * dy;
            if (r2 < 120 * s * s && r2 > 1) { const k = (Math.abs(gx) + Math.abs(gy) + (g.input.down ? 1.5 : 0)) * 4 * s / Math.sqrt(r2); evx[i] += -dy * k * 0.12; evy[i] += dx * k * 0.12; }
          }
          ex[i] += (evx[i] + Math.sin(t * 2.6 + eph[i]) * 1.2 * s) * dt; ey[i] += evy[i] * dt;
          if (ex[i] < -3 || ex[i] > n + 3 || ey[i] < -6) { est[i] = 0; continue; }
          if (ey[i] >= eland[i]) {
            if (eland[i] >= W) { est[i] = afloat() < 14 ? 2 : 0; continue; }
            drop(ex[i], eland[i]); est[i] = 0;
          }
        }

        // Canal / Moon Pond reflections & floating petals + lily pads
        if (W < n) {
          for (let y = W; y < n; y++) {
            const my = clamp(2 * W - y - 1, 0, W - 1), wob = Math.round(Math.sin(y * 1.3 + t * 1.5) * (y - W) * 0.06), dk = (y + Math.floor(t * 3)) % 4 === 0 ? 0.62 : 0.74;
            for (let x = 0; x < n; x++) { const sx = clamp(x + wob, 0, n - 1); d[y * n + x] = mix(shade(d[my * n + sx], dk), TM.amb, 0.15); }
          }
          if (setting === 'Moon Pond') {
            for (let k = 0; k < 3; k++) { const lx = n * (0.28 + k * 0.24), ly = W + 3 + (k & 1) * 4; K.ell(g, lx, ly, 2.2 * s, 1 * s, grass[1]); put(g, lx + 1, ly, BL[3]); }
          }
          for (let i = 0; i < MAXP; i++) {
            if (est[i] !== 2) continue;
            ex[i] += (0.18 * s + wind * 0.08 * s) * dt; ey[i] = Math.max(W + 1, ey[i]);
            if (ex[i] < -2 || ex[i] > n + 2) { est[i] = 0; continue; }
            const px = Math.round(ex[i]), py = Math.round(ey[i]);
            put(g, px, py, BL[2]); put(g, px + sunSide, py, BL[3]);
          }
          for (let i = ripples.length - 1; i >= 0; i--) { const rp = ripples[i]; rp.r += 7 * s * dt; if (rp.r > rp.max) { ripples.splice(i, 1); continue; } ring(g, rp.x, rp.y, rp.r, BL[3], 0.38); }
        }

        // Spring Rain streaks
        if (weather === 'Spring Rain') {
          const rCol = mix(low, hx('#dceeff'), 0.45);
          for (let k = 0; k < 22; k++) {
            const rx0 = ((K.hash(k, 70, seed) * n + t * 8 * s) % n + n) % n, ry0 = ((K.hash(k, 71, seed) * n + t * 28 * s) % n);
            put(g, rx0, ry0, rCol); put(g, rx0 - 1, ry0 + 2, rCol);
          }
        }
        // Warm golden fireflies
        if (flies.length) {
          for (const f of flies) {
            const fx = f.x + Math.sin(t * 1.1 + f.ph) * 4 * s, fy = f.y + Math.cos(t * 1.4 + f.ph) * 2.5 * s;
            const on = Math.sin(t * 3.5 + f.ph) > -0.2;
            if (on) { put(g, fx, fy, hx('#ffe670')); put(g, fx + 1, fy, mix(d[clamp(Math.round(fy), 0, n - 1) * n + clamp(Math.round(fx + 1), 0, n - 1)], hx('#ffba42'), 0.45)); }
          }
        }
        // Perched / fluttering songbirds
        for (const bd of birds) {
          if (bd.fly > 0) {
            bd.fly -= dt; bd.x += bd.vx * dt; bd.y += bd.vy * dt; bd.vy += 6 * s * dt;
            if (bd.fly <= 0) { bd.x = bd.hx; bd.y = bd.hy; bd.vx = 0; bd.vy = 0; }
          }
          put(g, bd.x, bd.y, hx('#3a3248')); put(g, bd.x + 1, bd.y, hx('#e66852'));
          if (bd.fly > 0 && ((t * 14) | 0) & 1) put(g, bd.x, bd.y - 1, hx('#3a3248'));
        }

        for (let i = 0; i < MAXP; i++) if (est[i] === 1) {
          const tumble = Math.sin(t * 5 + eph[i]);
          put(g, ex[i], ey[i], tumble > 0.3 ? BL[3] : tumble > -0.3 ? BL[2] : BL[1]);
          if (tumble > 0.75 && (i & 3) === 0) put(g, ex[i] + 1, ey[i], BL[2]);
        }

        // Rare Find overlays on Cherry Blossom (Gold Petals / Shrine Fox)
        if (rfCB.tier === 1 && cbGoldP) {
          // Rare · Gold Petals: luminous 24k golden sakura petals tumbling & sparkling across the breeze!
          const gHi = hx('#fff9d0'), gMd = hx('#ffd448'), gDk = hx('#c9841c');
          for (let q = 0; q < cbGoldP.length; q++) {
            const gp = cbGoldP[q];
            const px = ((gp.x + t * (1.8 * s + wind * 1.5 * s) + Math.sin(t * 2.4 + gp.ph) * 2.5 * s) % n + n) % n;
            const py = ((gp.y + t * gp.sp) % (n - 3)) + 1;
            const tw = Math.sin(t * 5.2 + gp.ph);
            put(g, px, py, tw > 0.45 ? gHi : tw > -0.2 ? gMd : gDk);
            if (tw > 0.7) { put(g, px + 1, py, gMd); put(g, px, py - 1, gHi); }
          }
        } else if (rfCB.tier === 2) {
          // Secret · Shrine Fox: adorable russet-and-ivory sitting fox with fluffy wagging tail perched beneath the sakura!
          const foxX = Math.round(n * (setting === 'Courtyard' ? (sunSide > 0 ? 0.24 : 0.76) : (cbFoxSide > 0 ? 0.78 : 0.22)));
          const foxY = Math.min(W - 2, groundTop(clamp(foxX, 0, n - 1)) + 1);
          const dir = foxX > n * 0.5 ? -1 : 1;
          const fur = hx('#d96828'), furHi = hx('#f49a48'), furDk = hx('#8c3816'), ivory = hx('#fff6e4');
          const blink = ((t * 1.3) % 4) > 3.7;
          const wag = Math.round(Math.sin(t * 3.4) * 1.1);
          // Fluffy russet tail with white tip wagging gently
          put(g, foxX - dir * 3, foxY - 1, fur);
          put(g, foxX - dir * 4, foxY - 2 + wag, furHi);
          put(g, foxX - dir * 5, foxY - 3 + wag, ivory);
          // Sitting russet body + ivory chest ruff
          rect(g, foxX - 2, foxY - 3, 5, 3, fur);
          put(g, foxX + dir * 1, foxY - 2, ivory); put(g, foxX + dir * 1, foxY - 1, ivory);
          put(g, foxX - dir * 1, foxY - 1, furDk);
          // Fox head + pointed black-tipped ears + snout + blinking eye
          rect(g, foxX - 1, foxY - 6, 4, 3, furHi);
          put(g, foxX + dir * 2, foxY - 5, fur);
          put(g, foxX + dir * 3, foxY - 5, ink); // tiny nose
          put(g, foxX - 1, foxY - 7, ink); put(g, foxX + 1, foxY - 7, ink); // pointed dark ear tips
          if (!blink) put(g, foxX + dir * 1, foxY - 5, hx('#ffe278'));
        }
      };
    },
  });
})();

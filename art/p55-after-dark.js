// Daily issue: from collections-replacements/lab/public/js/p55-after-dark.js (server/tools/import-daily-issue.mjs), its counted pieces only
// Lab · After Dark: cosy night scenes with one warm light in them, as chunky pixel art (Daily issue lab).
(function () {
  'use strict';
  const Math = window.Math;
  const P = window.Proto, U = P.U, X = U.X, K = U.K4, WHITE = 0xffffffff;
  const add = def => P.addPixel(Object.assign({ set: 4, fam: 'Small Hours' }, def));
  const T = (g, k, v) => (g.trait ? g.trait(k, v) : v);
  const { mixPk: mix, shade, put, rect } = X;
  const TAU = Math.PI * 2, hx = K.hx;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const sat = (c, k) => { const r = c & 255, gg = c >> 8 & 255, b = c >> 16 & 255, m = (r + gg + b) / 3; return X.rgb(clamp(m + (r - m) * k, 0, 255), clamp(m + (gg - m) * k, 0, 255), clamp(m + (b - m) * k, 0, 255)); };
  const pick = (g, R, home, arr) => (g.home ? (R(), home) : R.pick(arr));
  const ramp = (cols, v, x, y) => cols[clamp(Math.floor(v * (cols.length - 1) + X.dith4(x, y)), 0, cols.length - 1)];
  const blend = (g, x, y, c, a) => { const xi = x | 0, yi = y | 0; if (xi >= 0 && xi < g.n && yi >= 0 && yi < g.n) g.d[yi * g.n + xi] = mix(g.d[yi * g.n + xi], c, a); };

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
  const wp = (g, R, home, opts) => (g.home ? (R(), home) : wpick(R, opts));

  // night sky stars keyed deterministically to position
  function stars(g, y1, t, count, seed, col) {
    const n = g.n, d = g.d, tb = (t * 2) | 0;
    for (let k = 0; k < count; k++) {
      const x = (K.hash(k, 1, seed) * n) | 0, y = (K.hash(k, 2, seed) * y1) | 0;
      if (y < 0 || y >= n) continue;
      const tw = K.hash(k, tb + k, seed);
      if (tw > 0.18) {
        const i = y * n + x;
        d[i] = tw > 0.88 ? mix(col, WHITE, 0.55) : mix(d[i], col, tw > 0.55 ? 0.45 : 0.24);
      }
    }
  }

  // ------------------------------------------------------------------ Volcano
  const LAVA = {
    Orange: ['#1e0f17', '#3d1418', '#6e1a14', '#b02e10', '#e85a14', '#ff9228', '#ffcc55', '#fff2c4'],
    Gold: ['#1e1017', '#3d1a16', '#73280f', '#b8480c', '#ec7a10', '#ffae2a', '#ffdc66', '#fff8d4'],
    Crimson: ['#1e0d18', '#3d1020', '#6e1420', '#a8201c', '#dc401c', '#ff7030', '#ffb460', '#ffe8c8'],
    Sulfur: ['#121024', '#182048', '#1d3c84', '#2664c8', '#3e98f0', '#70c8ff', '#b2ecff', '#eefbff'],
  };
  const VSKY = {
    Night: ['#05081d', '#0a0f30', '#121842', '#1c2150', '#262656'],
    'Blood Dusk': ['#120c2c', '#26143e', '#461e4e', '#722a54', '#a43e56'],
    Moonlit: ['#081028', '#0e1a3c', '#16254e', '#20305c', '#2c3c68'],
    Storm: ['#070d16', '#0e1824', '#162432', '#203242', '#2c4252'],
    Aurora: ['#04091c', '#08142e', '#0e2242', '#163052', '#203a60'],
  };
  const VSEA = {
    Night: ['#03050f', '#070a20', '#0e1232', '#1c1e48'],
    'Blood Dusk': ['#0a0718', '#160c28', '#26143a', '#42204a'],
    Moonlit: ['#050a18', '#0a1228', '#121e3c', '#203056'],
    Storm: ['#040910', '#09121c', '#101d2a', '#1b2d3c'],
    Aurora: ['#040a16', '#081428', '#10203a', '#1a3250'],
  };

  function makeVolcanoBismuth(R, LR, g) {
    const { n, d } = g, s = n / 40, seed = LR.int(1, 999);
    const oxideK = T(g, 'Oxide', wpick(LR, [['Peacock Prism', 38], ['Solar Titanium', 32], ['Aether Chrome', 30]]));
    const crysK = T(g, 'Crystal', wpick(LR, [['Hopper Spire', 36], ['Twin Monolith', 34], ['Stepped Citadel', 30]]));
    const coreK = T(g, 'Core', wpick(LR, [['Molten Surge', 36], ['Arc Discharge', 34], ['Prismatic Vent', 30]]));
    const OX = {
      'Peacock Prism': ['#162258', '#2252c4', '#18b2e2', '#5ef6ee', '#ffd844', '#ff5ea2', '#a83ae8', '#f2faff'],
      'Solar Titanium': ['#1d1244', '#562298', '#c6328e', '#f4623c', '#ffc434', '#fff29c', '#5ce4ff', '#fafcff'],
      'Aether Chrome': ['#101c42', '#1c4c94', '#20a2c8', '#74f4ea', '#b68eff', '#f262cc', '#ffe484', '#f6fcff'],
    }[oxideK].map(hx);
    const CORE = {
      'Peacock Prism': ['#3a1238', '#982254', '#ea5828', '#ffb030', '#fff098', '#fffef0'],
      'Solar Titanium': ['#3a1220', '#9e2618', '#ec621c', '#ffbc38', '#fff29e', '#fffef0'],
      'Aether Chrome': ['#102048', '#1c549c', '#2ea8e8', '#78ecff', '#d8fbff', '#ffffff'],
    }[coreK === 'Arc Discharge' ? 'Aether Chrome' : oxideK].map(hx);
    const VOID = ['#050714', '#090d22', '#101634', '#1a224a'].map(hx);
    const METAL = ['#090c1a', '#131a30', '#232f52', '#3d507c'].map(hx);

    const H = Math.round(n * 0.70);
    const cx = Math.round(n * LR.range(0.45, 0.55));
    const peak = Math.round(n * (crysK === 'Stepped Citadel' ? 0.30 : 0.22));
    const Hpk = H - peak;
    const base = new Uint32Array(n * n), B = { n, d: base };
    const crysMask = new Uint8Array(n * n), crysPhase = new Uint8Array(n * n);
    const topY = new Int16Array(n).fill(H);

    // Metallic vault backdrop with subtle radial iridescent crown glow
    for (let y = 0; y < H; y++) {
      const v = y / H;
      for (let x = 0; x < n; x++) {
        const dist = Math.hypot((x - cx) * 0.9, (y - peak - 3 * s) * 1.15) / (n * 0.48);
        let c = VOID[clamp((v * 3.2) | 0, 0, 3)];
        if (dist < 1) {
          const glow = (1 - dist) * 0.42;
          c = mix(c, OX[2], glow * 0.65);
          if (dist < 0.48) c = mix(c, CORE[2], (0.48 - dist) * 0.85);
        }
        base[y * n + x] = c;
      }
    }
    // Crisp stepped distant bismuth shard silhouettes on horizon flanks
    for (let k = 0; k < 2; k++) {
      const sx = k === 0 ? Math.round(n * 0.06) : Math.round(n * 0.84);
      const sw = Math.round(5 * s), sh = Math.round((5 + (k ? 2 : 0)) * s);
      for (let y = H - sh; y < H; y++) for (let x = sx; x < sx + sw; x++) {
        if (x < 0 || x >= n) continue;
        const step = ((y - (H - sh)) / Math.max(2, Math.round(2 * s))) | 0;
        const inset = Math.max(0, (2 - step));
        if (x < sx + inset || x >= sx + sw - inset) continue;
        base[y * n + x] = (y === H - sh || x === sx + inset) ? OX[3] : METAL[1];
      }
    }

    // Build discrete right-angled bismuth crystal terraces
    const stepH = Math.max(3, Math.round(3.2 * s));
    const paintBlock = (x0, y0, x1, y1, phBase) => {
      const xa = Math.max(0, Math.round(x0)), xb = Math.min(n - 1, Math.round(x1));
      const ya = Math.max(2, Math.round(y0)), yb = Math.min(H - 1, Math.round(y1));
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * n + x;
        if (y < topY[x]) topY[x] = y;
        const dL = x - xa, dR = xb - x, dT = y - ya, dB = yb - y;
        const ring = Math.min(dL, dR, dT, dB);
        const onTop = dT === 0, onLeft = dL === 0, onRight = dR === 0;
        if (onTop || onLeft) {
          crysMask[i] = 3; // razor specular bevel
          crysPhase[i] = (phBase + ring * 2) & 255;
        } else if (onRight) {
          crysMask[i] = 1; // dark metallic shadow bevel
          crysPhase[i] = (phBase + 1) & 255;
        } else {
          // Concentric stepped hopper recession inside each block
          const hop = (ring >> 1) & 3;
          crysMask[i] = ((ring & 1) === 0 && (dT === ring || dL === ring)) ? 4 : (dR === ring && ring > 0) ? 1 : 2;
          crysPhase[i] = (phBase + hop * 2 + ((x + y) >> 4)) & 255;
        }
      }
    };

    const vents = [];
    if (crysK === 'Hopper Spire') {
      const tiers = 6;
      for (let k = tiers - 1; k >= 0; k--) {
        const u = k / (tiers - 1);
        const hw = Math.round((3.4 + u * 16.5) * s);
        const ty = peak + Math.round(u * (Hpk - stepH));
        paintBlock(cx - hw, ty, cx + hw, H - 1, k * 3 + (seed & 7));
      }
      // Cantilevered stepped bismuth side-hoppers
      paintBlock(cx - Math.round(14 * s), peak + Math.round(10 * s), cx - Math.round(5 * s), H - 1, 5);
      paintBlock(cx + Math.round(5 * s), peak + Math.round(12 * s), cx + Math.round(15 * s), H - 1, 9);
      vents.push({ x: cx, y: peak, w: Math.round(3.2 * s) });
    } else if (crysK === 'Twin Monolith') {
      const c1 = Math.round(cx - 7.5 * s), c2 = Math.round(cx + 7.5 * s);
      const pk1 = peak, pk2 = peak + Math.round(3 * s);
      for (let k = 4; k >= 0; k--) {
        const u = k / 4;
        paintBlock(c1 - (3 + u * 9) * s, pk1 + u * (H - pk1 - stepH), c1 + (3 + u * 7) * s, H - 1, k * 3 + 1);
        paintBlock(c2 - (3 + u * 7) * s, pk2 + u * (H - pk2 - stepH), c2 + (3 + u * 9) * s, H - 1, k * 3 + 4);
      }
      // Stepped metallic bridge spanning the molten gorge
      paintBlock(c1 + 2 * s, peak + Math.round(9 * s), c2 - 2 * s, H - 1, 7);
      vents.push({ x: c1, y: pk1, w: Math.round(2.4 * s) }, { x: c2, y: pk2, w: Math.round(2.4 * s) });
    } else {
      // Stepped Citadel: wide terraced crown with dramatic square side ledges
      for (let k = 4; k >= 0; k--) {
        const u = k / 4;
        const hw = Math.round((6.5 + u * 13.5) * s);
        paintBlock(cx - hw, peak + Math.round(u * (Hpk - stepH)), cx + hw, H - 1, k * 2 + 2);
      }
      paintBlock(cx - Math.round(16 * s), peak + Math.round(5 * s), cx - Math.round(8 * s), peak + Math.round(11 * s), 6);
      paintBlock(cx + Math.round(8 * s), peak + Math.round(6 * s), cx + Math.round(16 * s), peak + Math.round(12 * s), 10);
      vents.push({ x: cx, y: peak, w: Math.round(5.2 * s) });
    }

    // Carve right-angle orthogonal stepped molten channels down the crystal face
    const chanCells = [];
    for (let ch = 0; ch < 3; ch++) {
      const v0 = vents[ch % vents.length];
      let x = v0.x + (ch === 0 ? -Math.round(1.5 * s) : ch === 1 ? 0 : Math.round(1.8 * s));
      const dir = ch === 0 ? -1 : ch === 2 ? 1 : (seed & 1 ? 1 : -1);
      const pts = [];
      for (let y = v0.y + 1; y < H - 1; y++) {
        if (x >= 0 && x < n && crysMask[y * n + x] > 0) {
          pts.push([x, y]);
          crysMask[y * n + x] = 5;
        }
        if (((y - v0.y) % stepH) === 0 && y < H - 3) {
          const jog = Math.round((1.5 + (ch === 1 ? 0.6 : 1.4)) * s);
          for (let q = 1; q <= jog; q++) {
            const nx = x + dir * q;
            if (nx >= 0 && nx < n && crysMask[y * n + nx] > 0) {
              pts.push([nx, y]);
              crysMask[y * n + nx] = 5;
            }
          }
          x += dir * jog;
        }
      }
      chanCells.push(pts);
    }

    const shards = Array.from({ length: 6 }, (_, k) => ({
      ang: (k / 6) * TAU, r: (3.2 + (k & 1) * 2.2) * s, y0: peak - (3.5 + (k % 3) * 2.4) * s, sz: (k & 1) ? 2 : 1,
    }));
    const sparks = [], ripples = [];
    let boom = 0.55, tilt = 0, ev = 1;
    const spawn = (cnt, hot) => {
      for (let k = 0; k < cnt && sparks.length < 110; k++) {
        const v0 = vents[k % vents.length];
        const h1 = K.hash(ev, k * 3, seed), h2 = K.hash(ev, k * 3 + 1, seed), h3 = K.hash(ev, k * 3 + 2, seed);
        sparks.push({
          x: v0.x + (h1 - 0.5) * v0.w * 1.4, y: v0.y,
          vx: (h2 - 0.5) * 18 * s + tilt * 10 * s, vy: -(12 + h3 * 16) * s * (hot ? 1.3 : 1),
          age: 0, life: 1.0 + h1 * 0.9, big: h3 > 0.72,
        });
      }
      ev++;
    };
    spawn(14, false);

    return (t, dtIn) => {
      const dt = Math.min(dtIn || 1 / 12, 0.1);
      for (const tp of g.input.taps()) {
        boom = 1;
        spawn(Math.round(28 * s), true);
        ripples.push({ x: tp.y * n >= H ? tp.x * n : cx, y: tp.y * n >= H ? tp.y * n : H + Math.round(3 * s), age: 0, maxR: 11 * s });
      }
      const hold = g.input.down && g.input.inside;
      if (hold) {
        tilt += (clamp((g.input.x - 0.5) * 2.4, -1.2, 1.2) - tilt) * Math.min(1, dt * 6);
        boom = Math.min(1, boom + dt * 0.9);
      } else tilt *= Math.max(0, 1 - dt * 2.5);
      boom = Math.max(0.25, boom - dt * 0.42);

      d.set(base);
      const shift = t * 1.2 + tilt * 2.8 + boom * 1.5;

      // Render stepped iridescent bismuth alloy geometry
      for (let y = 0; y < H; y++) {
        const row = y * n;
        for (let x = 0; x < n; x++) {
          const i = row + x, mk = crysMask[i];
          if (!mk || mk === 5) continue;
          const ph = crysPhase[i];
          const band = (((ph * 0.45 + shift) % 7) + 7) % 7;
          const idx = band | 0;
          if (mk === 3) {
            // Razor-sharp metallic chrome/oxide bevel highlight
            const spec = Math.sin((x + y) * 0.25 - shift * 2.2) > 0.35;
            d[i] = spec ? OX[7] : OX[clamp((idx + 2) % 7, 2, 6)];
          } else if (mk === 4) {
            // Recessed hopper crystal edge: vivid bright rainbow oxide step
            d[i] = OX[clamp((idx + 1) % 7, 1, 6)];
          } else if (mk === 2) {
            // Lit metallic terrace face: rich darker-to-vivid iridescent oxide
            d[i] = idx === 0 ? METAL[3] : mix(METAL[2], OX[idx], 0.78);
          } else {
            // Deep gunmetal shadow facet with crisp metallic oxide sheen edge
            d[i] = (ph & 1) === 0 ? mix(METAL[1], OX[(idx + 1) % 7], 0.42) : METAL[1];
          }
        }
      }

      // Stepped molten bismuth channels + glowing crater rims
      for (let k = 0; k < chanCells.length; k++) {
        const pts = chanCells[k], L = pts.length;
        for (let j = 0; j < L; j++) {
          const [x, y] = pts[j], u = j / Math.max(1, L);
          const pulse = ((u * 3.5 - t * 1.1 + k * 0.35) % 1 + 1) % 1 < 0.28;
          put(g, x, y, pulse || (boom > 0.65 && u < 0.4) ? CORE[5] : u < 0.45 ? CORE[4] : u < 0.8 ? CORE[3] : CORE[2]);
        }
      }
      for (const v0 of vents) {
        for (let x = v0.x - v0.w; x <= v0.x + v0.w; x++) {
          const hot = Math.sin(x * 1.3 - t * 4) > 0.1 || boom > 0.6;
          put(g, x, v0.y, hot ? CORE[5] : CORE[4]);
          put(g, x, v0.y + 1, CORE[3]);
        }
        // Incandescent geometric vertical energy plume above crater
        const fh = Math.round((3.5 + 4.5 * boom + Math.sin(t * 5) * 1.0) * s);
        for (let q = 1; q <= fh; q++) {
          const u = q / fh, px = Math.round(v0.x + tilt * q * 0.45);
          put(g, px, v0.y - q, u < 0.45 ? CORE[5] : u < 0.75 ? CORE[4] : CORE[3]);
          if (u < 0.65) { put(g, px - 1, v0.y - q, CORE[3]); put(g, px + 1, v0.y - q, OX[3]); }
        }
      }

      // Core variant signature: Arc Discharge lightning OR Prismatic Vent floating crystals
      if (coreK === 'Arc Discharge') {
        const boltOn = ((t * 6) | 0) % 3 !== 0 || boom > 0.6;
        if (boltOn) {
          for (let b = 0; b < 2; b++) {
            const v0 = vents[b % vents.length];
            let ax = v0.x + (b ? v0.w : -v0.w), ay = v0.y - 1;
            for (let q = 0; q < Math.round(9 * s); q++) {
              put(g, ax, ay, q < 4 ? CORE[5] : OX[3]);
              ay -= (q & 1) ? 1 : 0;
              ax += (b ? 1 : -1) + (K.hash(q, (t * 10) | 0, seed + b) > 0.6 ? (b ? 1 : -1) : 0);
              if (ay < 2 || ax < 1 || ax >= n - 1) break;
            }
          }
        }
      } else if (coreK === 'Prismatic Vent') {
        for (let k = 0; k < shards.length; k++) {
          const sh = shards[k], a = sh.ang + t * 1.1 + tilt;
          const sx = Math.round(cx + Math.cos(a) * sh.r * 1.35);
          const sy = Math.round(sh.y0 + Math.sin(a * 1.5 + t) * 1.6 * s);
          const col = OX[(k + ((t * 3) | 0)) % 7];
          if (sh.sz === 2) { rect(g, sx, sy, 2, 2, col); put(g, sx, sy, OX[7]); }
          else put(g, sx, sy, OX[7]);
        }
      }

      // Geometric spark cubes
      if (K.hash(t * 12 | 0, 7, seed) < 0.4 + boom * 0.35) spawn(1, false);
      for (let k = sparks.length - 1; k >= 0; k--) {
        const p = sparks[k]; p.age += dt;
        p.vx += tilt * 14 * s * dt; p.vy += 30 * s * dt; p.x += p.vx * dt; p.y += p.vy * dt;
        const xi = p.x | 0, yi = p.y | 0;
        if (p.age > p.life || xi < 0 || xi >= n || yi >= H) { sparks.splice(k, 1); continue; }
        const c = p.age < 0.3 ? CORE[5] : p.age < 0.65 ? CORE[4] : OX[5];
        put(g, xi, yi, c);
        if (p.big && p.age < 0.45) put(g, xi + 1, yi, OX[3]);
      }

      // Liquid-metal mirror pool reflecting the iridescent bismuth terraces & molten core
      for (let y = H; y < n; y++) {
        const k = y - H, row = y * n, even = (k & 1) === 0;
        const wob = Math.round(Math.sin(k * 1.6 + t * 2.4) * 0.8 + tilt * 1.2);
        const my = clamp(H - 1 - Math.round(k * 1.25), 0, H - 1);
        for (let x = 0; x < n; x++) {
          const sx = clamp(x + wob, 0, n - 1);
          const src = d[my * n + sx];
          const basePool = METAL[k === 0 ? 3 : k < 4 ? 1 : 0];
          d[row + x] = k === 0 ? mix(OX[3], CORE[4], Math.abs(x - cx) < 6 * s ? 0.55 : 0.15)
            : even ? mix(basePool, src, clamp(0.68 - k * 0.035, 0.18, 0.68))
            : mix(basePool, src, 0.25);
        }
      }
      // Expanding metallic shock-rings in the liquid pool
      for (let k = ripples.length - 1; k >= 0; k--) {
        const rp = ripples[k]; rp.age += dt;
        if (rp.age > 1.2) { ripples.splice(k, 1); continue; }
        const r = 1 + (rp.age / 1.2) * rp.maxR, a = 1 - rp.age / 1.2;
        for (let q = 0; q < 16; q++) {
          const ang = q * TAU / 16, rx = rp.x + Math.cos(ang) * r, ry = rp.y + Math.sin(ang) * r * 0.35;
          if (ry >= H && ry < n) blend(g, rx, ry, q & 1 ? OX[7] : OX[3], a * 0.75);
        }
      }
      if (hold) {
        const gx = Math.round(g.input.x * n), gy = Math.round(g.input.y * n);
        put(g, gx, gy, OX[7]); blend(g, gx - 1, gy, OX[3], 0.6); blend(g, gx + 1, gy, OX[5], 0.6);
      }
    };
  }

  function makeVolcanoTerrarium(R, LR, g) {
    const { n, d } = g, s = n / 40, seed = LR.int(1, 999);
    const domeK = T(g, 'Dome', wpick(LR, [['Bell Jar', 42], ['Prism', 34], ['Globe', 24]]));
    const minK = T(g, 'Mineral', wpick(LR, [['Amber Magma', 42], ['Amethyst Geode', 32], ['Opal Vent', 26]]));
    const baseK = T(g, 'Base', wpick(LR, [['Moss & Pebble', 42], ['Obsidian Sand', 34], ['Tide Pool', 24]]));
    const CORE = {
      'Amber Magma': ['#2a1014', '#6c1e16', '#c84818', '#ff9428', '#ffda66', '#fff6cc'],
      'Amethyst Geode': ['#200c2a', '#52186a', '#982eb8', '#dc60ec', '#f6a8ff', '#fff0ff'],
      'Opal Vent': ['#0c1c2e', '#164668', '#2484a8', '#44c8dc', '#9cf2f8', '#eefeff'],
    }[minK].map(hx);
    const FRAME = {
      'Amber Magma': ['#3a2414', '#724c24', '#b4823c', '#e6bd6c'],
      'Amethyst Geode': ['#26283a', '#4e546e', '#8690b0', '#c8d2ec'],
      'Opal Vent': ['#2c221c', '#5c4434', '#947254', '#caa682'],
    }[minK].map(hx);
    const SUB = {
      'Moss & Pebble': ['#0b1c18', '#163428', '#24523c', '#3c7450'],
      'Obsidian Sand': ['#120e1c', '#20182e', '#322642', '#523e5c'],
      'Tide Pool': ['#081a2a', '#10344e', '#1c5a7c', '#3488a8'],
    }[baseK].map(hx);
    const BG = ['#090814', '#100e1e', '#181428', '#221c34'].map(hx);
    const WOOD = ['#1a0e0c', '#2c1812', '#44261a', '#623a26'].map(hx);
    const GLASS = hx('#c8e4ff'), ROCK = ['#120e1c', '#1e162a', '#2e2038', '#482e46'].map(hx);

    const cx = Math.floor(n / 2), tableY = Math.round(n * 0.80), floorY = Math.round(n * 0.74);
    const jarW = Math.round(n * (domeK === 'Globe' ? 0.36 : 0.34)), jarTop = Math.round(n * (domeK === 'Globe' ? 0.14 : 0.12));
    const inside = (x, y) => {
      const dx = (x + 0.5 - cx) / jarW;
      if (y > floorY) return false;
      if (domeK === 'Bell Jar') {
        const domeY = jarTop + jarW * 0.85;
        if (y >= domeY) return Math.abs(dx) <= 1;
        const dy = (y - domeY) / (domeY - jarTop);
        return dx * dx + dy * dy <= 1;
      }
      if (domeK === 'Prism') {
        const sh = jarTop + Math.round(jarW * 0.65);
        if (y < jarTop) return false;
        const lim = y < sh ? 0.36 + 0.64 * (y - jarTop) / (sh - jarTop) : 1;
        return Math.abs(dx) <= lim;
      }
      const cy = (jarTop + floorY) * 0.52, ry = (floorY - jarTop) * 0.52;
      const dy = (y - cy) / ry;
      return dx * dx + dy * dy <= 1;
    };
    const rimDist = (x, y) => {
      if (!inside(x, y)) return -1;
      if (!inside(x - 1, y) || !inside(x + 1, y) || !inside(x, y - 1) || !inside(x, y + 1)) return 0;
      return 1;
    };

    const base = new Uint32Array(n * n), glassMask = new Uint8Array(n * n);
    // Room backdrop + wooden table + jar stand
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      let c;
      if (y < tableY) c = BG[clamp((y * 3 / tableY) | 0, 0, 3)];
      else c = y === tableY ? WOOD[3] : WOOD[clamp(2 - ((y - tableY) > 3 ? 1 : 0) - (((x + y * 5) % 9 === 0) ? 1 : 0), 0, 2)];
      base[y * n + x] = c;
    }
    // Miniature volcano inside the terrarium
    const vPeak = Math.round(n * 0.42), vH = floorY - vPeak, vW = jarW * 0.86;
    const vTop = new Int16Array(n);
    for (let x = 0; x < n; x++) {
      const u = Math.abs(x + 0.5 - cx) / vW;
      vTop[x] = u >= 1 ? floorY : u < 0.16 ? vPeak : Math.round(floorY - vH * Math.pow((1 - u) / 0.84, 1.35));
    }
    for (let y = 0; y <= floorY; y++) for (let x = 0; x < n; x++) {
      const rd = rimDist(x, y);
      if (rd < 0) continue;
      const i = y * n + x;
      glassMask[i] = 1;
      const dx = x + 0.5 - cx, dist = Math.hypot(dx, (y - vPeak) * 1.2) / s;
      // Warm interior glow
      let c = dist < 6 ? mix(BG[2], CORE[2], 0.45) : dist < 12 ? mix(BG[1], CORE[1], 0.35) : BG[1];
      // Miniature obsidian cone
      if (y >= vTop[x] && y < floorY - 2) {
        const edge = y === vTop[x] || (x > 0 && y < vTop[x - 1]) || (x < n - 1 && y < vTop[x + 1]);
        c = edge ? (dist < 4.5 ? CORE[3] : ROCK[3]) : dist < 3 ? CORE[2] : dx > 0 ? ROCK[0] : ROCK[1];
      } else if (y >= floorY - 2) {
        const h = K.hash(x, y, seed);
        c = SUB[h > 0.72 ? 3 : h > 0.35 ? 2 : 1];
      }
      // Glass specular highlight on left curve & rim
      if (rd === 0) c = FRAME[2];
      else if (dx < -jarW * 0.58 && dx > -jarW * 0.86 && y > jarTop + 2 && y < floorY - 4) c = mix(c, GLASS, 0.38);
      base[i] = c;
    }
    // Brass finial on top + brass base pedestal on table
    const B = { n, d: base };
    rect(B, cx - 2, jarTop - 2, 4, 2, FRAME[2]); put(B, cx - 1, jarTop - 3, FRAME[3]); put(B, cx, jarTop - 3, FRAME[3]);
    for (let y = floorY; y < tableY + 2; y++) {
      const w = Math.round(jarW * (y > floorY + 1 ? 1.08 : 0.96));
      for (let x = cx - w; x <= cx + w; x++) {
        if (x < 0 || x >= n) continue;
        const hi = Math.abs(x - (cx - w * 0.45)) < 2;
        base[y * n + x] = y === floorY ? FRAME[3] : y === tableY + 1 ? FRAME[0] : hi ? FRAME[3] : FRAME[1];
      }
    }
    // 3 miniature lava veins on the cone
    const veins = [-0.45, 0.04, 0.48].map((a, k) => {
      const cells = [];
      for (let y = vPeak + 1; y < floorY - 2; y++) {
        const u = (y - vPeak) / vH, x = Math.round(cx + a * vW * u + Math.sin(y * 0.6 + k) * 0.6);
        if (x >= 0 && x < n && y >= vTop[x]) cells.push([x, y]);
      }
      return cells;
    });
    const embers = Array.from({ length: 18 }, (_, k) => ({
      x: cx + (K.hash(k, 1, seed) - 0.5) * jarW * 0.7,
      y: vPeak - 2 - K.hash(k, 2, seed) * 8 * s,
      vx: (K.hash(k, 3, seed) - 0.5) * 6,
      vy: -(2 + K.hash(k, 4, seed) * 6),
      ph: K.hash(k, 5, seed) * TAU,
    }));
    let flare = 0.5, ev = 1;

    return (t, dtIn) => {
      const dt = Math.min(dtIn || 1 / 12, 0.1);
      for (const tp of g.input.taps()) {
        flare = 1;
        for (let k = 0; k < embers.length; k++) {
          embers[k].vx += (K.hash(ev, k, seed) - 0.5) * 18;
          embers[k].vy -= 6 + K.hash(ev + 1, k, seed) * 12;
        }
        ev++; void tp;
      }
      const hold = g.input.down && g.input.inside;
      const hx0 = g.input.x * n, hy0 = g.input.y * n;
      if (hold) flare = Math.min(1, flare + dt * 1.4);
      flare = Math.max(0.25, flare - dt * 0.45);
      d.set(base);

      // Glowing miniature veins + pulsating crystal crater
      for (let k = 0; k < veins.length; k++) {
        const vc = veins[k];
        for (let j = 0; j < vc.length; j++) {
          const [x, y] = vc[j], p = ((j / vc.length * 3 - t * 0.9 + k * 0.4) % 1 + 1) % 1 < 0.3;
          put(g, x, y, p ? CORE[5] : j < vc.length * 0.5 ? CORE[4] : CORE[3]);
        }
      }
      for (let x = cx - 2; x <= cx + 2; x++) put(g, x, vPeak, Math.sin(x * 1.4 - t * 3) > 0.2 ? CORE[5] : CORE[4]);
      const fh = Math.round((2.5 + 3.5 * flare + Math.sin(t * 4) * 0.8) * s);
      for (let q = 0; q < fh; q++) {
        const y = vPeak - 1 - q, x = Math.round(cx + Math.sin(q * 0.9 - t * 5) * 0.6);
        if (y > jarTop + 2) put(g, x, y, q < fh * 0.5 ? CORE[5] : CORE[4]);
      }
      // Trapped glowing embers floating & bouncing gently inside the glass dome
      for (const em of embers) {
        if (hold) { em.vx += clamp(hx0 - em.x, -8, 8) * dt * 2.4; em.vy += clamp(hy0 - em.y, -8, 8) * dt * 2.4; }
        else {
          const targetY = jarTop + 4 + (em.ph / TAU) * (vPeak - jarTop - 5);
          em.vy += ((targetY - em.y) * 1.1 + Math.sin(t * 2.2 + em.ph) * 4.5) * dt;
          em.vx += Math.sin(t * 1.6 + em.ph * 1.7) * 5.2 * dt;
        }
        em.vx *= 0.92; em.vy *= 0.92;
        const nx = em.x + em.vx * dt, ny = em.y + em.vy * dt;
        const nxi = Math.round(nx), nyi = Math.round(ny);
        if (nxi >= 0 && nxi < n && nyi >= jarTop + 2 && nyi < floorY - 2 && glassMask[nyi * n + nxi]) {
          em.x = nx; em.y = ny;
        } else {
          em.vx = -em.vx * 0.75; em.vy = -em.vy * 0.75;
          if (ny >= floorY - 3) { em.x = cx + Math.sin(t + em.ph) * 2; em.y = vPeak - 1; em.vy = -6; }
        }
        put(g, em.x, em.y, Math.sin(t * 5 + em.ph) > 0 ? CORE[5] : CORE[4]);
      }
      // Tabletop reflection glow + interactive glass glint
      const glW = Math.round((jarW * 0.8) * (0.85 + 0.25 * flare));
      for (let x = cx - glW; x <= cx + glW; x++) {
        const a = (1 - Math.abs(x - cx) / (glW + 1)) * 0.28 * flare;
        blend(g, x, tableY + 2, CORE[3], a);
        blend(g, x, tableY + 3, CORE[2], a * 0.6);
      }
      if (hold && inside(hx0, hy0)) {
        blend(g, hx0, hy0, GLASS, 0.7); blend(g, hx0 + 1, hy0, CORE[5], 0.45); blend(g, hx0, hy0 + 1, CORE[5], 0.45);
      }
    };
  }

  function makeVolcanoCosmic(R, LR, g) {
    const { n, d } = g, s = n / 40, seed = LR.int(1, 999);
    const plasK = T(g, 'Plasma', wpick(LR, [['Solar Gold', 38], ['Nebula Rose', 34], ['Ion Cyan', 28]]));
    const orbK = T(g, 'Orbit', wpick(LR, [['Ringed Giant', 42], ['Binary Moons', 32], ['Comet Tail', 26]]));
    const crK = T(g, 'Crust', wpick(LR, [['Fractured', 42], ['Cratered', 32], ['Crystalline', 26]]));
    const PL = {
      'Solar Gold': ['#1c1026', '#4c1e2a', '#983822', '#e47220', '#ffb83c', '#ffe688', '#fffce0'],
      'Nebula Rose': ['#180b26', '#461448', '#8a2476', '#d8489c', '#ff80bc', '#ffc2dc', '#fff2f8'],
      'Ion Cyan': ['#0a1028', '#14265a', '#1e4ea0', '#328ce0', '#64ccf8', '#b0ecff', '#f0fcff'],
    }[plasK].map(hx);
    const VOID = ['#040512', '#080a20', '#101230', '#1c1a42'].map(hx);
    const MOON = ['#0d0e1c', '#181a2c', '#262840', '#3a3c58', '#565878'].map(hx);

    const cx = Math.round(n * LR.range(0.42, 0.58)), H0 = Math.round(n * 0.72), peak = Math.round(n * 0.36);
    const base = new Uint32Array(n * n), B = { n, d: base }, solid = new Uint8Array(n * n);
    // Deep space nebula backdrop
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const neb = Math.sin(x * 0.11 + y * 0.08 + seed) * Math.cos(y * 0.14 - x * 0.06);
      base[y * n + x] = neb > 0.35 ? mix(VOID[2], PL[1], 0.55) : neb > 0.05 ? VOID[1] : VOID[0];
    }
    // Orbiting celestial feature
    const ox = cx > n * 0.5 ? Math.round(n * 0.22) : Math.round(n * 0.78), oy = Math.round(n * 0.20);
    if (orbK === 'Ringed Giant') {
      K.ell(B, ox, oy, 5 * s, 5 * s, (x, y, nx, ny) => nx - ny < -0.5 ? PL[4] : nx - ny < 0.2 ? mix(MOON[3], PL[2], 0.45) : MOON[1]);
      for (let q = -9; q <= 9; q++) {
        const rx = Math.round(ox + q * s), ry = Math.round(oy + q * 0.35 * s);
        if (Math.hypot((rx - ox) / s, (ry - oy) / s) > 4.6 || q > 0) { put(B, rx, ry, PL[5]); put(B, rx, ry + 1, PL[3]); }
      }
    } else if (orbK === 'Binary Moons') {
      K.ell(B, ox, oy, 4 * s, 4 * s, (x, y, nx, ny) => nx < 0.2 ? PL[5] : MOON[2]);
      K.ell(B, ox + 6 * s, oy + 3 * s, 2.2 * s, 2.2 * s, (x, y, nx, ny) => nx < 0 ? PL[4] : MOON[1]);
    } else {
      for (let q = 0; q < 15 * s; q++) {
        const u = q / (15 * s), x = ox + (cx > n * 0.5 ? q : -q), y = oy - q * 0.28 - u * u * 2.2 * s;
        blend(B, x, y, PL[u < 0.25 ? 6 : u < 0.6 ? 4 : 2], (1 - u) * 0.85);
      }
      put(B, ox, oy, PL[6]); put(B, ox + (cx > n * 0.5 ? 1 : -1), oy, PL[5]);
    }
    // Curved exo-moon horizon + volcanic cone protruding from the limb
    const topY = new Int16Array(n);
    for (let x = 0; x < n; x++) {
      const ex = (x + 0.5 - n / 2) / (n * 0.65);
      const limb = H0 + ex * ex * 7 * s;
      const dx = Math.abs(x + 0.5 - cx) / (n * 0.34);
      const cone = dx < 0.14 ? (limb - peak) : dx >= 1 ? 0 : (limb - peak) * Math.pow((1 - dx) / 0.86, 1.4);
      topY[x] = Math.round(limb - cone);
    }
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      if (y < topY[x]) continue;
      const i = y * n + x; solid[i] = 1;
      const edge = y === topY[x] || (x > 0 && y < topY[x - 1]) || (x < n - 1 && y < topY[x + 1]);
      const dist = Math.hypot(x - cx, (y - peak) * 1.2) / s;
      let c = edge ? (dist < 6 ? PL[4] : MOON[4]) : dist < 4 ? PL[2] : x > cx ? MOON[0] : MOON[1];
      if (!edge && y > H0 + 1) {
        if (crK === 'Fractured' && Math.abs(Math.sin((x + y * 0.7) * 0.35 + seed)) < 0.11) c = PL[3];
        else if (crK === 'Cratered' && ((x * 3 + y * 5) % 17 === 0)) c = MOON[3];
        else if (crK === 'Crystalline' && Math.abs((x - y) % 9) === 0 && y < H0 + 6) c = PL[4];
      }
      base[i] = c;
    }
    if (crK === 'Crystalline') {
      for (const sx of [Math.round(n * 0.15), Math.round(n * 0.84)]) {
        for (let q = 0; q < 5 * s; q++) { put(B, sx, topY[sx] - q, PL[4]); put(B, sx + 1, topY[sx] - q + 1, PL[2]); }
      }
    }

    const parts = [];
    let ev = 1, flare = 0.5, pullX = 0, pullY = 0;
    const spawn = (cnt, hot) => {
      for (let k = 0; k < cnt && parts.length < 130; k++) {
        const h1 = K.hash(ev, k * 3, seed), h2 = K.hash(ev, k * 3 + 1, seed), h3 = K.hash(ev, k * 3 + 2, seed);
        parts.push({ x: cx + (h1 - 0.5) * 4 * s, y: peak, vx: (h2 - 0.5) * 18 * s, vy: -(10 + h3 * 16) * s * (hot ? 1.3 : 1), age: 0, life: 1.5 + h1 * 1.3 });
      }
      ev++;
    };
    spawn(14, false);

    return (t, dtIn) => {
      const dt = Math.min(dtIn || 1 / 12, 0.1);
      for (const tp of g.input.taps()) { flare = 1; spawn(Math.round(28 * s), true); void tp; }
      const hold = g.input.down && g.input.inside;
      if (hold) { pullX = g.input.x * n; pullY = g.input.y * n; flare = Math.min(1, flare + dt); }
      flare = Math.max(0.3, flare - dt * 0.35);
      d.set(base);
      stars(g, H0, t, 55, seed, PL[6]);

      // Glowing magnetic plasma plume arcing out of the crater into vacuum
      const ph = Math.round((7 + 7 * flare) * s);
      for (let q = 0; q < ph; q++) {
        const u = q / ph, y = peak - q, bend = hold ? (pullX - cx) * u * u * 0.65 : Math.sin(u * 4 - t * 3) * 2.2 * s;
        const x = Math.round(cx + bend);
        put(g, x, y, u < 0.35 ? PL[6] : u < 0.7 ? PL[5] : PL[4]);
        if (u < 0.55) put(g, x + 1, y, PL[4]);
      }
      // Pulsing magma fissures on the cone
      for (let k = -1; k <= 1; k++) {
        for (let y = peak + 1; y < n - 2; y++) {
          const u = (y - peak) / (n - peak), x = Math.round(cx + k * u * 14 * s + Math.sin(y * 0.4 + k) * 0.8);
          if (x >= 0 && x < n && solid[y * n + x]) {
            const p = ((u * 4 - t * 0.8 + k) % 1 + 1) % 1 < 0.28;
            put(g, x, y, p ? PL[6] : u < 0.4 ? PL[4] : PL[2]);
          }
        }
      }
      if (K.hash(t * 12 | 0, 5, seed) < 0.45 + flare * 0.3) spawn(1, false);
      for (let k = parts.length - 1; k >= 0; k--) {
        const p = parts[k]; p.age += dt;
        if (hold) { p.vx += clamp(pullX - p.x, -16, 16) * dt * 1.8; p.vy += clamp(pullY - p.y, -16, 16) * dt * 1.8; }
        else p.vy += 11 * s * dt; // low moon gravity!
        p.x += p.vx * dt; p.y += p.vy * dt;
        const xi = p.x | 0, yi = p.y | 0;
        if (p.age > p.life || xi < 0 || xi >= n || yi < 0 || yi >= n || (p.vy > 0 && solid[yi * n + xi])) { parts.splice(k, 1); continue; }
        put(g, xi, yi, PL[clamp(6 - ((p.age / p.life * 4) | 0), 2, 6)]);
      }
      if (hold) { put(g, pullX, pullY, PL[6]); blend(g, pullX + 1, pullY, PL[4], 0.6); blend(g, pullX - 1, pullY, PL[4], 0.6); }
    };
  }

  add({
    name: 'Volcano', countTraits: ["Eruption","Sky","Lava","Rare Find"], seed: 1, sizes: [40, 50], fps: 12,
    interactive: 'Tap anywhere to erupt, summon lightning, or ripple the sea; hold and drag to steer the wind, ash plume, and falling lava.',
    recipe: 'An island volcano at night: tall fountains, a wide caldera lake, an ash plume with lightning, or a rare twin peak, framed by open sea, jungle palms, a coastal village, or basalt sea stacks. Tap to erupt or call lightning; hold and drag to bend the wind and embers. In homage to the Lava Lake collection from Drop 03.',
    make(R, U, g) {
      const leg = legOf(g, 'Volcano', ['Bismuth Caldera', 'Glass Terrarium', 'Cosmic Forge']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');
      if (leg) {
        if (leg.id === 0) return makeVolcanoBismuth(R, leg.R, g);
        if (leg.id === 1) return makeVolcanoTerrarium(R, leg.R, g);
        return makeVolcanoCosmic(R, leg.R, g);
      }

      const { n, d } = g, s = n / 40;
      const rf = rareOf(g, 'Volcano', 'Obsidian Crown', 'Sea Dragon');
      const E = extraOf(g, 'Volcano');
      const style = T(g, 'Eruption', wp(g, R, 'Fountains', [['Fountains', 34], ['Caldera', 26], ['Ash Plume', 26], ['Twin Peak', 14]]));
      const setting = T(g, 'Setting', wp(g, R, 'Open Sea', [['Open Sea', 32], ['Jungle', 24], ['Village', 22], ['Basalt Cliffs', 22]]));
      const skyK = T(g, 'Sky', wp(g, R, 'Night', [['Night', 30], ['Blood Dusk', 24], ['Moonlit', 22], ['Storm', 15], ['Aurora', 9]]));
      const lavaK = T(g, 'Lava', wp(g, R, 'Orange', [['Orange', 42], ['Gold', 24], ['Crimson', 24], ['Sulfur', 10]]));
      const horK = T(g, 'Horizon', g.home ? 'Clear' : wpick(E, [['Clear', 22], ['Distant Ships', 22], ['Lighthouse', 22], ['Crescent Moon', 18], ['Sea Mist', 16]]));
      const smkK = T(g, 'Plume', g.home ? 'Wisps' : wpick(E, [['Wisps', 28], ['Ember Rings', 26], ['Steam Vents', 24], ['Ash Fall', 22]]));
      T(g, 'Rare Find', rf.label);
      const ashFlakes = smkK === 'Ash Fall' ? Array.from({ length: 18 }, () => ({ x: E.range(0, n), y: E.range(0, n), sp: E.range(2.2, 4.4) * s, ph: E.range(0, TAU) })) : [];
      const lhSide = E.bool() ? 1 : -1;
      const rfDrag = rf.tier === 2 ? { dir: rf.R.bool() ? 1 : -1, ph: rf.R.range(0, TAU), y: Math.round(n * rf.R.range(0.76, 0.88)) } : null;
      const LV = LAVA[lavaK].map(hx), SKY = VSKY[skyK].map(hx), SEA = VSEA[skyK].map(hx), seed = R.int(1, 999);
      const ASH = ['#1c1828', '#2e2638', '#45384c', '#625064', '#806878'].map(hx);
      const ROCK = (lavaK === 'Sulfur' ? ['#0a0b16', '#121528', '#1a2038', '#24304c', '#304468'] : ['#0b0912', '#141020', '#1f1729', '#2e1d2e', '#4a2428']).map(hx);
      const JUN = ['#060d10', '#0b181b', '#122624', '#1d362d'].map(hx);
      const HALO = hx(lavaK === 'Sulfur' ? '#244070' : skyK === 'Blood Dusk' ? '#a64a5c' : style === 'Ash Plume' ? '#622e42' : '#4e2648');

      // Structural framing variety (home stays centered classic)
      const H = Math.round(n * (setting === 'Jungle' ? 0.64 : setting === 'Village' ? 0.66 : 0.68));
      const cx = g.home ? (R(), n * 0.5) : n * (style === 'Twin Peak' ? R.range(0.37, 0.44) : R.range(0.38, 0.62));
      const peak = Math.round(n * (style === 'Caldera' ? R.range(0.31, 0.36) : R.range(0.24, 0.30)));
      const Hpk = H - peak, WL = n * R.range(0.42, 0.54), WR = n * R.range(0.42, 0.54);
      const cr = style === 'Caldera' ? 0.22 + R.range(0, 0.04) : 0.1 + R.range(0, 0.03), ex = style === 'Caldera' ? 1.05 : 1.5;
      // Optional secondary cone for Twin Peak
      const cx2 = cx < n * 0.5 ? cx + n * 0.26 : cx - n * 0.26, pk2 = peak + Math.round(6 * s), W2 = n * 0.28;

      const topY = new Int16Array(n);
      for (let x = 0; x < n; x++) {
        const dx = x + 0.5 - cx, u = Math.abs(dx) / (dx < 0 ? WL : WR);
        let h = u < cr ? Hpk : u >= 1 ? 0 : Hpk * Math.pow((1 - u) / (1 - cr), ex);
        if (style === 'Twin Peak') {
          const u2 = Math.abs(x + 0.5 - cx2) / W2;
          const h2 = u2 < 0.14 ? (H - pk2) : u2 >= 1 ? 0 : (H - pk2) * Math.pow((1 - u2) / 0.86, 1.45);
          if (h2 > h) h = h2;
        }
        if (h > 1 && h < Hpk) h += (K.hash(x >> 1, 3, seed) - 0.5) * 1.5;
        topY[x] = Math.round(H - h);
      }
      const craterX0 = Math.ceil(cx - cr * WL * 0.72), craterX1 = Math.floor(cx + cr * WR * 0.72);
      for (let x = craterX0; x <= craterX1; x++) if (x >= 0 && x < n) topY[x] = peak + 1;
      const half = (h, side) => (1 - (1 - cr) * Math.pow(clamp(h / Hpk, 0, 1), 1 / ex)) * (side < 0 ? WL : WR);
      const lip = peak + 1;

      const isle = new Uint32Array(n * n), mask = new Uint8Array(n * n), THROAT = mix(ROCK[4], LV[2], 0.6);
      const jTop = new Int16Array(n);
      for (let x = 0; x < n; x++) jTop[x] = setting === 'Jungle' ? Math.round(H - (1.5 + 1.5 * K.hash(x / 3 | 0, 7, seed) + Math.abs(Math.sin(x * 0.75 + seed)) * 1.1) * s) : n;
      for (let y = 0; y < H; y++) for (let x = 0; x < n; x++) {
        if (y < topY[x]) continue;
        const i = y * n + x, dx = x + 0.5 - cx, a = dx / Math.max(0.5, half(H - y, dx)), rr = Math.hypot(dx, (y - lip) * 1.3) / s;
        mask[i] = 1;
        const edge = y === topY[x] || (x > 0 && y < topY[x - 1]) || (x < n - 1 && y < topY[x + 1]);
        let c;
        if (edge) c = rr < 5 && style !== 'Caldera' ? LV[4] : rr < 11 ? LV[3] : rr < 16 ? LV[2] : ROCK[3];
        else if (rr < 3.5) c = THROAT;
        else if (rr < 5.5) c = ROCK[4];
        else if (rr < 8) c = ROCK[3];
        else c = a + X.dith4(x, y) * 0.12 > 0.42 ? ROCK[0] : ROCK[1];
        isle[i] = y >= jTop[x] ? (K.hash(x, y, seed) > 0.8 ? JUN[2] : JUN[(x + y) % 3 ? 1 : 0]) : c;
      }

      const nRiv = style === 'Caldera' ? R.int(2, 3) : R.int(3, 5), rivs = [];
      for (let k = 0; k < nRiv; k++) {
        const a0 = clamp((k + 0.5) / nRiv * 2 - 1 + R.range(-0.14, 0.14), -0.88, 0.88), ph = R.range(0, TAU), cells = [];
        const len = style === 'Caldera' ? R.range(0.45, 0.72) : R.range(0.72, 1);
        let px = null;
        for (let y = peak + 2; y < H - 1; y++) {
          const h = H - y, a = a0 * Math.min(1, (y - peak + 1) / 3) + Math.sin(y * 0.35 * (1 / s) + ph) * 0.09, side = a < 0 ? -1 : 1;
          const x = Math.round(cx + a * half(h, side) * 0.92);
          if (px !== null) for (let q = Math.min(px, x) + 1; q < Math.max(px, x); q++) cells.push([q, y]);
          cells.push([x, y]); px = x;
          if ((y - peak) / Hpk > len) break;
        }
        rivs.push({ cells, ph: R.range(0, 10), base: R.range(0.65, 0.95), sp: R.range(0.25, 0.45), wide: k === (nRiv >> 1) });
      }
      if (style === 'Twin Peak') {
        const cells2 = [];
        for (let y = pk2 + 1; y < H - 1; y++) {
          const u = (y - pk2) / (H - pk2), x = Math.round(cx2 + Math.sin(y * 0.45 + seed) * 1.1 + (cx2 > cx ? 0.25 : -0.25) * u * W2);
          if (x >= 0 && x < n && y >= topY[x]) cells2.push([x, y]);
        }
        rivs.push({ cells: cells2, ph: 1.5, base: 0.78, sp: 0.32, wide: false });
      }

      const palms = setting !== 'Jungle' ? [] : [[0.06, false], [0.95, true]].filter((_, k) => k === 0 || R() < 0.8).map(([bx, fl]) => {
        const tx = Math.round(n * (fl ? R.range(0.78, 0.86) : R.range(0.12, 0.2))), ty = Math.round(n * R.range(0.28, 0.38));
        const fronds = [-0.95, -0.76, -0.56, -0.35, -0.14, 0.08, 0.85].map(a => ({ a: Math.PI * a + R.range(-0.08, 0.08), len: R.range(5.8, 8.2), droop: R.range(0.35, 0.58), ph: R.range(0, TAU) }));
        return { bx: Math.round(bx * n), tx, ty, fl, fronds };
      });
      // Village huts & boats for Setting=Village; basalt sea stacks for Basalt Cliffs
      const vSide = cx > n * 0.5 ? 0 : 1;
      const huts = setting !== 'Village' ? [] : Array.from({ length: 4 }, (_, k) => ({
        x: Math.round(vSide ? n * 0.62 + k * 4.5 * s : n * 0.05 + k * 4.5 * s),
        w: Math.round((3 + (k & 1)) * s), h: Math.round((3 + ((k + 1) & 1)) * s),
        lit: k !== 2,
      }));
      const boatX = Math.round(n * (vSide ? 0.24 : 0.74));
      const stacks = setting !== 'Basalt Cliffs' ? [] : [
        { x: Math.round(n * 0.09), w: Math.round(5.5 * s), h: Math.round(11 * s) },
        { x: Math.round(n * 0.90), w: Math.round(4.5 * s), h: Math.round(9 * s) },
      ];

      const parts = [], puffs = [], ripples = [];
      let boom = 0.5, surge = 0.3, nextAuto = R.range(5, 9), puffT = 0, bolt = -1, boltX = cx + 2 * s, wind = 0, ev = 1;
      const spawn = (count, hot) => {
        for (let k = 0; k < count && parts.length < 200; k++) {
          const h1 = K.hash(ev, k * 4, seed), h2 = K.hash(ev, k * 4 + 1, seed), h3 = K.hash(ev, k * 4 + 2, seed), h4 = K.hash(ev, k * 4 + 3, seed);
          const lake = style === 'Caldera' && !hot;
          const vy = -s * (lake ? (5 + h2 * 4) : (14 + h2 * 16) * (hot ? 1.25 : 1));
          parts.push({ x: craterX0 + h1 * (craterX1 - craterX0 + 1), y: lip, vx: s * ((h3 - 0.5) * 8 * (hot ? 1.55 : 1) + wind * 8), vy, age: 0, life: 1.2 + h4 * 1.1 });
        }
        ev++;
      };
      const sparks = Array.from({ length: Math.round(14 * s) }, () => ({ ph: R.range(0, 1), sp: R.range(0.08, 0.16), x: R.range(-3, 3) * s, w: R.range(0.5, 1.5) }));
      const rainDrops = skyK === 'Storm' ? Array.from({ length: 28 }, () => ({ x: R(), y: R(), sp: R.range(0.8, 1.2) })) : [];
      if (style === 'Ash Plume') for (let k = 0; k < 7; k++) puffs.unshift({ x: cx + k * 1.0 * s, y: lip - 1 - k * 2.8 * s, r: (2.8 + k * 0.85) * s, age: k * 1.1, id: k + 1 });

      const lv = v => LV[clamp(Math.round(v * 7), 0, 7)];
      const haloR = (style === 'Caldera' ? 15 : style === 'Ash Plume' ? 24 : 20) * s;
      const SPILL = [mix(ROCK[3], LV[2], 0.65), mix(ROCK[2], LV[2], 0.4)], REFL = mix(ROCK[0], SEA[1], 0.4), RIVR = mix(LV[2], SEA[1], 0.3);
      const moonX = n * (cx > n * 0.5 ? 0.18 : 0.82), moonY = n * 0.16;
      const AUR1 = hx('#24949c'), AUR2 = hx('#56c8c0'), AUR3 = hx('#8650c4');
      const HUT_WIN = hx('#ffcf70'), RAIN_C = hx('#5c7292');
      // Precompute 3 quantized sky+halo buffers in make() so K.glow NEVER runs inside frame()!
      const skyC = [0, 1, 2].map(hq => {
        const buf = new Uint32Array(H * n), B = { n, d: buf }, hh = 0.55 + hq * 0.24;
        K.bands(B, 0, H, SKY);
        if (skyK === 'Moonlit') {
          K.glow(B, moonX, moonY, 5 * s, hx('#c8d4f4'), 3, 0.2);
          K.ell(B, moonX, moonY, 2.8 * s, 2.8 * s, hx('#e0e0cc'));
          K.ell(B, moonX - 0.8 * s, moonY - 0.6 * s, 1.0 * s, 0.8 * s, hx('#c4c4b2'));
        }
        K.glow(B, cx, lip + 3 * s, haloR + 2 * s * hh, HALO, 4, 0.48 + 0.24 * hh);
        return buf;
      });

      return (t, dtIn) => {
        const dt = Math.min(dtIn || 1 / 12, 0.1);
        for (const tp of g.input.taps()) {
          const tx = tp.x * n, ty = tp.y * n;
          boom = 1; surge = Math.min(1.4, surge + 0.55); spawn(Math.round(36 * s), true);
          bolt = t; boltX = ty < lip ? tx : cx + (K.hash(ev, 7, seed) - 0.5) * 6 * s;
          if (ty >= H) ripples.push({ x: tx, y: ty, age: 0, maxR: 7 * s });
          else ripples.push({ x: cx, y: H + 3 * s, age: 0, maxR: 5 * s });
          ev++;
        }
        const hold = g.input.down && g.input.inside;
        if (hold) {
          const gx = g.input.x * n, gy = g.input.y * n;
          wind += (clamp((gx - cx) / (n * 0.42), -1.2, 1.2) - wind) * Math.min(1, dt * 6);
          if (Math.abs(gx - cx) < 6 * s && Math.abs(gy - lip) < 8 * s) boom = Math.min(1, boom + dt * 0.9);
        } else wind *= Math.max(0, 1 - dt * 2.2);

        if (t > nextAuto) { boom = Math.max(boom, 0.72); surge = Math.min(1.2, surge + 0.3); spawn(Math.round(16 * s), true); nextAuto = t + 7 + K.hash(ev, 2, seed) * 5; }
        boom = Math.max(0, boom - dt * 0.35); surge = Math.max(0, surge - dt * 0.06);
        const heat = 0.55 + 0.45 * boom + 0.08 * Math.sin(t * 2.3);

        // Precomputed sky + halo buffer lookup (zero K.glow per frame!)
        const hq = clamp(Math.round((heat - 0.52) * 3.8), 0, 2);
        d.set(skyC[hq]);

        if (skyK === 'Aurora') {
          for (let x = 0; x < n; x++) {
            const w1 = 4 * s + Math.sin(x * 0.16 + t * 0.8) * 2.6 * s + Math.sin(x * 0.07 - t * 0.4) * 1.6 * s;
            const h1 = Math.round((4 + Math.sin(x * 0.22 - t * 0.6) * 2.2) * s);
            for (let q = 0; q < h1; q++) {
              const y = (w1 + q) | 0;
              if (y >= 0 && y < H - 4) blend(g, x, y, q < 2 ? AUR3 : q < 4 ? AUR2 : AUR1, (1 - q / (h1 + 1)) * 0.42);
            }
          }
        }
        if (skyK !== 'Storm') stars(g, H - 6 * s, t, skyK === 'Blood Dusk' ? 14 : 46, seed, hx('#e8e4ff'));

        // Ash plume puffs
        if (style === 'Ash Plume') {
          puffT += dt;
          if (puffT > 0.72 && puffs.length < 14) {
            puffT = 0;
            puffs.push({ x: cx + (K.hash(ev, 11, seed) - 0.5) * 3 * s, y: lip - 1, r: (2.1 + K.hash(ev, 12, seed)) * s, age: 0, id: ev++ });
          }
        }
        for (let k = puffs.length - 1; k >= 0; k--) {
          const p = puffs[k];
          p.age += dt; p.y -= dt * s * (4.4 / (1 + p.age * 0.3)); p.x += dt * s * (1.0 + wind * 3.5) * Math.min(1, p.age * 0.35); p.r = Math.min(8.5 * s, p.r + dt * s * 0.8);
          if (p.y + p.r < -2 || p.age > 15) { puffs.splice(k, 1); continue; }
          const lit = clamp(1 - (lip - p.y) / (15 * s), 0, 1) * heat, up = clamp((lip - p.y) / (lip + 4), 0, 1), k0 = up > 0.6 ? 1 : 2;
          const belly = lit > 0.2 ? mix(LV[3], ASH[2], 0.48) : 0, hot = lit > 0.65 ? mix(LV[4], ASH[3], 0.38) : belly;
          K.ell(g, p.x, p.y, p.r, p.r * 0.82, (x, y, nx, ny) => {
            if (ny > 0.22 && belly) return ny > 0.52 ? hot : belly;
            if (nx + ny < -0.7) return ASH[k0 + 2];
            if (nx + ny < -0.15) return ASH[k0 + 1];
            return ASH[k0];
          });
        }
        // Volcanic / storm lightning
        const autoBolt = (style === 'Ash Plume' || skyK === 'Storm') && K.hash(t * 2 | 0, 17, seed) > 0.94;
        if ((bolt >= 0 && t - bolt < 0.28) || autoBolt) {
          let bx = (bolt >= 0 && t - bolt < 0.28) ? boltX : cx + 3 * s;
          let by = Math.max(1, lip - 16 * s);
          const bc = hx('#f0ecff');
          for (let q = 0; q < 13 * s && by < lip; q++) {
            put(g, bx, by, bc); blend(g, bx + 1, by, LV[5], 0.45);
            by += 1; bx += K.hash(q, (t * 14) | 0, seed + 3) < 0.5 ? -1 : 1;
            if (bx > cx + 2) bx -= 0.35; else if (bx < cx - 2) bx += 0.35;
          }
        }

        // Island cone + rivulets
        for (let i = 0; i < H * n; i++) if (mask[i]) d[i] = isle[i];
        for (const r of rivs) {
          const L = r.cells.length, hot = clamp(r.base + 0.12 * Math.sin(t * 0.25 + r.ph) + surge * 0.45, 0.25, 1);
          for (let k = 0; k < L; k++) {
            const [x, y] = r.cells[k], v = k / L, i = y * n + x;
            if (y >= jTop[x] || x < 0 || x >= n) continue;
            if (v > hot) { d[i] = K.hash(x, y, seed) > 0.7 ? LV[2] : LV[1]; continue; }
            const pulse = ((v * 4 - t * r.sp + r.ph) % 1 + 1) % 1 < 0.2 ? 0.14 : 0, val = 1 - 0.55 * v / hot + pulse + 0.1 * boom;
            for (const dx of [-1, 1]) { const j = i + dx; if (x + dx >= 0 && x + dx < n && mask[j] && d[j] === isle[j]) d[j] = SPILL[v < hot * 0.5 ? 0 : 1]; }
            d[i] = lv(clamp(val, 0.43, 1));
            if (r.wide && v < hot * 0.6 && x + 1 < n) d[i + 1] = lv(clamp(val - 0.15, 0.43, 0.86));
          }
        }
        // Crater & secondary Twin Peak vent
        const lipC = mix(ROCK[4], LV[4], 0.4 * heat);
        if (style === 'Caldera') {
          for (let y = lip - 1; y <= lip + 1; y++) for (let x = craterX0 - 1; x <= craterX1 + 1; x++) {
            const end = x < craterX0 || x > craterX1;
            if (end && y < lip + 1) continue;
            if (y < lip && (x === craterX0 || x === craterX1)) { put(g, x, y, lipC); continue; }
            if (y > lip) { put(g, x, y, end ? LV[3] : LV[4]); continue; }
            const plate = Math.sin(x * 0.85 - t * 0.7 + y * 2.1) + Math.sin(x * 0.37 + t * 0.4) > 1.05;
            put(g, x, y, plate ? LV[3] : Math.abs(x + 0.5 - cx) < 2 && y === lip - 1 ? LV[7] : LV[6]);
          }
        } else {
          for (let x = craterX0; x <= craterX1; x++) put(g, x, lip, Math.sin(x * 1.3 - t * 2) > 0.6 ? LV[5] : LV[6]);
        }
        if (style === 'Twin Peak') {
          for (let x = Math.round(cx2) - 1; x <= Math.round(cx2) + 1; x++) put(g, x, pk2 + 1, LV[6]);
          put(g, cx2, pk2, LV[5]);
        }

        // Fountains & lava bombs
        if (style === 'Fountains' || style === 'Twin Peak') {
          const hf = (5 + 5.8 * heat + 1.4 * Math.sin(t * 4.1)) * s;
          for (let q = 0; q < hf; q++) {
            const u = q / hf, y = lip - 1 - q, x = cx - 0.5 + wind * q * 0.45 + Math.sin(q * 0.7 - t * 5) * 0.7 * u;
            put(g, x, y, u < 0.35 ? LV[7] : u < 0.7 ? LV[6] : LV[5]);
            if (u < 0.45) put(g, x + 1, y, LV[6]);
          }
          if (K.hash(t * 12 | 0, 1, seed) < 0.55 + boom * 0.35) spawn(1 + (boom > 0.6 ? 1 : 0), false);
        } else if (K.hash(t * 12 | 0, 2, seed) < 0.25 + boom * 0.3) spawn(1, false);

        for (let k = parts.length - 1; k >= 0; k--) {
          const p = parts[k];
          p.age += dt; p.vx += wind * 14 * s * dt; p.vy += 38 * s * dt; p.x += p.vx * dt; p.y += p.vy * dt;
          const xi = Math.floor(p.x), yi = Math.floor(p.y);
          if (p.age > p.life || xi < 0 || xi >= n || yi >= H || (p.vy > 0 && yi >= topY[xi] + 1)) { parts.splice(k, 1); continue; }
          put(g, xi, yi, lv(1.05 - p.age / p.life * 0.8));
          if (p.age < 0.3 && p.vy < 0) put(g, xi, yi + 1, LV[5]);
        }
        for (const sp of sparks) {
          const u = (t * sp.sp + sp.ph) % 1, y = lip - 2 - u * (lip + 4), x = cx + sp.x * (1 + u * 2) + Math.sin(t * sp.w * 2 + sp.ph * 9) * 1.2 + u * (5 + wind * 14) * s;
          if (u < 0.48) put(g, x, y, u < 0.16 ? LV[6] : u < 0.32 ? LV[5] : LV[3]);
        }

        // Sea with cone reflection, lava glitter path, and Moonlit silver path
        for (let y = H; y < n; y++) {
          const k = y - H, dep = k / (n - H), my = H - 1 - Math.round(k * 1.25), even = !(k & 1);
          const band = dep < 0.18 ? SEA[2] : dep < 0.5 ? SEA[1] : SEA[0], row = y * n;
          for (let x = 0; x < n; x++) {
            const mi = my * n + x;
            let c = band;
            if (my >= 0 && mask[mi]) {
              c = REFL;
              const mc = d[mi];
              if (even && ((mc & 255) > 155 || ((mc >> 16) & 255) > 180)) c = RIVR;
            }
            if (k === 0) c = my >= 0 && mask[mi] ? (K.hash(x, (t * 1.5) | 0, seed) > 0.85 ? SEA[3] : ROCK[0]) : SEA[3];
            d[row + x] = c;
          }
          if (k === 0) continue;
          if (skyK === 'Moonlit' && even) {
            const mw = (0.7 + dep * 1.8) * s, mc0 = moonX + Math.sin(k * 1.5 - t * 1.1) * 0.8;
            for (let x = Math.max(0, Math.floor(mc0 - mw)); x <= Math.min(n - 1, Math.ceil(mc0 + mw)); x++)
              if (Math.abs(x - mc0) < mw) d[row + x] = mix(d[row + x], hx('#c8d4f0'), 0.42);
          }
          const wv = Math.sin(k * 1.9 + t * 1.6) + Math.sin(k * 0.7 - t * 0.9);
          if (wv < -0.7) continue;
          const w = (0.8 + dep * 2.8) * s * (even ? 1 : 0.35) * (0.7 + 0.3 * heat) * (0.75 + 0.25 * Math.sin(k * 2.3 + t * 2));
          const c0 = cx + Math.sin(k * 1.1 + t * 1.3) * 1.2 * s;
          for (let x = Math.max(0, Math.floor(c0 - w)); x <= Math.min(n - 1, Math.ceil(c0 + w)); x++) {
            const e = Math.abs(x + 0.5 - c0) / w;
            if (e > 1) continue;
            d[row + x] = !even ? (e < 0.6 ? LV[2] : LV[1]) : e < 0.3 ? (dep < 0.5 ? LV[5] : LV[4]) : e < 0.65 ? LV[3] : LV[2];
          }
        }
        // Interactive sea ripples
        for (let k = ripples.length - 1; k >= 0; k--) {
          const rp = ripples[k]; rp.age += dt;
          if (rp.age > 1.3) { ripples.splice(k, 1); continue; }
          const r = 1 + (rp.age / 1.3) * rp.maxR, a = 1 - rp.age / 1.3;
          for (let q = 0; q < 14; q++) {
            const ang = q * TAU / 14, rx = rp.x + Math.cos(ang) * r, ry = rp.y + Math.sin(ang) * r * 0.38;
            if (ry >= H && ry < n) blend(g, rx, ry, LV[5], a * 0.65);
          }
        }

        // Foreground setting layers
        const rim = mix(ROCK[3], LV[4], 0.52 + 0.22 * heat), rim2 = mix(ROCK[2], LV[2], 0.45);
        if (setting === 'Jungle') {
          const jRim = mix(JUN[3], LV[3], 0.5 + 0.25 * heat), jRim2 = mix(JUN[2], LV[2], 0.45);
          for (let x = 0; x < n; x++) {
            const e = Math.abs(x + 0.5 - n / 2) / (n / 2), bump = Math.abs(Math.sin(x * 0.8 + seed)) * 1.4 + K.hash(x >> 1, 11, seed) * 1.1;
            const top = Math.round(n - (e < 0.5 ? 0 : ((e - 0.5) * 15 + bump) * s));
            for (let y = Math.max(0, top); y < n; y++) d[y * n + x] = y === top ? jRim2 : JUN[y - top < 2 ? 1 : 0];
          }
          for (const pm of palms) {
            const { bx, tx, ty, fl } = pm, by = n, inner = fl ? -1 : 1;
            for (let y = ty; y < by; y++) { const v = (y - ty) / (by - ty), x = Math.round(tx + (bx - tx) * v * v); put(g, x, y, JUN[0]); put(g, x - inner, y, JUN[y % 3 ? 0 : 1]); put(g, x + inner, y, y % 3 === 2 ? jRim2 : jRim); }
            for (const fr of pm.fronds) {
              const sway = Math.sin(t * 1.1 + fr.ph) * 0.05 + wind * 0.16, L = fr.len * s, ca = Math.cos(fr.a + sway), sa = Math.sin(fr.a + sway), toward = ca * (cx - tx) > 0;
              for (let q = 1; q <= L; q++) {
                const x = Math.round(tx + ca * q), y = Math.round(ty + sa * q * 0.75 + q * q * fr.droop / L), hang = q < 2 ? 0 : Math.round(1.9 * s * Math.sin(Math.PI * q / L));
                put(g, x, y, toward && q > 1 ? (q > L * 0.5 ? jRim : jRim2) : JUN[0]);
                for (let k = 1; k <= hang; k++) put(g, x, y + k, (x + k) & 1 ? JUN[0] : JUN[1]);
              }
            }
            rect(g, tx - 1, ty - 1, 3, 2, JUN[0]); put(g, tx + inner, ty - 1, jRim);
          }
        } else if (setting === 'Village') {
          const pierY = Math.round(n * 0.86), px0 = vSide ? Math.round(n * 0.56) : 0, px1 = vSide ? n : Math.round(n * 0.44);
          for (let y = pierY; y < n; y++) for (let x = px0; x < px1; x++) d[y * n + x] = y === pierY ? rim2 : ROCK[0];
          for (const h of huts) {
            const hy = pierY - h.h;
            rect(g, h.x, hy, h.w, h.h, ROCK[0]);
            rect(g, h.x - 1, hy - 1, h.w + 2, 1, rim2);
            rect(g, h.x, hy - 2, h.w, 1, ROCK[1]);
            if (h.lit) { put(g, h.x + 1, hy + 1, HUT_WIN); blend(g, h.x + 1, pierY + 2, HUT_WIN, 0.45); blend(g, h.x + 1, pierY + 4, LV[3], 0.3); }
          }
          // Moored sailing boat gently bobbing in the bay
          const by = Math.round(H + (n - H) * 0.42 + Math.sin(t * 2.1) * 0.6);
          rect(g, boatX - 2, by, 5, 1, ROCK[0]); rect(g, boatX - 1, by + 1, 3, 1, ROCK[0]);
          for (let q = 1; q <= 4; q++) put(g, boatX, by - q, ROCK[1]);
          put(g, boatX + (boatX < cx ? 1 : -1), by - 2, rim); put(g, boatX + (boatX < cx ? 1 : -1), by - 1, rim2);
        } else if (setting === 'Basalt Cliffs') {
          for (const st of stacks) {
            const left = st.x < cx, inner = left ? 1 : -1;
            for (let y = n - st.h; y < n; y++) {
              const u = (y - (n - st.h)) / st.h, hw = Math.max(1, Math.round(st.w * (0.45 + 0.55 * u)));
              for (let x = st.x - hw; x <= st.x + hw; x++) {
                if (x < 0 || x >= n) continue;
                const onRim = (left && x === st.x + hw) || (!left && x === st.x - hw) || y === n - st.h;
                d[y * n + x] = onRim ? (y < H + 2 ? rim : rim2) : (x - st.x) * inner > 0 ? ROCK[1] : ROCK[0];
              }
            }
          }
        }
        // Storm rain streaks
        if (skyK === 'Storm') {
          for (const r of rainDrops) {
            const ry = ((r.y * n + t * 28 * r.sp) % n), rx = (((r.x * n + t * (6 + wind * 14) - ry * 0.25) % n) + n) % n;
            blend(g, rx, ry, RAIN_C, 0.4); blend(g, rx - 0.3, ry + 1, RAIN_C, 0.55);
          }
        }
        // Extra shown-only Horizon diversity
        if (horK === 'Crescent Moon' && skyK !== 'Moonlit') {
          const mx = Math.round(cx > n * 0.5 ? n * 0.16 : n * 0.84), my = Math.round(n * 0.15);
          const mc = hx('#f4ecc8'), mg = hx('#d2c8a0');
          for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
            const r1 = dx * dx + dy * dy, r2 = (dx - 1.3) * (dx - 1.3) + (dy + 0.4) * (dy + 0.4);
            if (r1 <= 5 && r2 > 3.2) put(g, mx + dx, my + dy, r1 <= 2 ? mc : mg);
          }
        } else if (horK === 'Distant Ships') {
          for (let k = 0; k < 2; k++) {
            const sx = Math.round(((n * (k ? 0.82 : 0.18) + (k ? -1 : 1) * t * 0.8) % n + n) % n);
            const sy = H + (k ? 2 : 1) + (Math.sin(t * 2 + k * 3) > 0.3 ? 1 : 0);
            if (Math.abs(sx - cx) > 6 * s) {
              rect(g, sx - 2, sy, 5, 1, ROCK[0]); put(g, sx, sy - 1, ROCK[2]); put(g, sx, sy - 2, ROCK[2]);
              put(g, sx + (k ? -1 : 1), sy - 1, HUT_WIN);
              blend(g, sx + (k ? -1 : 1), sy + 2, HUT_WIN, 0.4);
            }
          }
        } else if (horK === 'Lighthouse') {
          const lx = lhSide > 0 ? Math.round(n * 0.88) : Math.round(n * 0.12), ly = H;
          rect(g, lx - 1, ly - 5, 3, 5, ROCK[1]); rect(g, lx - 1, ly - 4, 3, 1, hx('#d8d4e0')); rect(g, lx - 1, ly - 2, 3, 1, hx('#d8d4e0'));
          put(g, lx, ly - 6, HUT_WIN);
          const sweep = Math.sin(t * 1.8);
          if (sweep > -0.1) {
            const dir = lx > n * 0.5 ? -1 : 1, len = Math.round((4 + sweep * 7) * s);
            for (let q = 1; q <= len; q++) blend(g, lx + dir * q, ly - 6 + ((q > 5) ? 1 : 0), HUT_WIN, (1 - q / (len + 1)) * 0.55);
          }
        } else if (horK === 'Sea Mist') {
          for (let k = 0; k < 3; k++) {
            const my = H + k, off = Math.round(t * (1.8 + k * 0.5) * (k & 1 ? -1 : 1));
            for (let x = 0; x < n; x++) {
              if (((x + off + k * 7) & 7) < 3) blend(g, x, my, mix(SEA[3], LV[4], 0.35), 0.28 - k * 0.06);
            }
          }
        }
        // Extra shown-only Plume diversity
        if (smkK === 'Ember Rings') {
          for (let k = 0; k < 2; k++) {
            const u = (t * 0.32 + k * 0.5) % 1;
            const ry = Math.round(lip - 2 - u * (lip - 3)), rx = Math.round(cx + wind * u * 8 * s), rad = 1.6 + u * 3.4 * s;
            if (ry > 1) for (let q = 0; q < 10; q++) {
              const an = q * TAU / 10;
              blend(g, rx + Math.cos(an) * rad, ry + Math.sin(an) * rad * 0.35, u < 0.45 ? LV[5] : ASH[3], (1 - u) * 0.65);
            }
          }
        } else if (smkK === 'Steam Vents') {
          for (const sd of [-1, 1]) {
            const vx = Math.round(cx + sd * Math.round(7 * s)), vy = topY[clamp(vx, 0, n - 1)];
            for (let q = 0; q < 4; q++) {
              const u = (t * 0.8 + q * 0.25 + (sd > 0 ? 0.3 : 0)) % 1;
              blend(g, vx + Math.sin(u * 6 + sd) * 1.2 + wind * u * 3, vy - 1 - u * 5 * s, ASH[3], (1 - u) * 0.6);
            }
          }
        } else if (smkK === 'Ash Fall') {
          for (const af of ashFlakes) {
            const ay = Math.round((af.y + t * af.sp) % H), ax = Math.round(((af.x + Math.sin(t * 1.4 + af.ph) * 2 + t * wind * 4) % n + n) % n);
            blend(g, ax, ay, Math.abs(ax - cx) < 9 * s ? LV[4] : ASH[4], 0.65);
          }
        }
        // Rare Find Tier 1: Obsidian Crown (razor crystal spires & crackling crown sparks on summit)
        if (rf.tier === 1) {
          const ob0 = hx('#1a1432'), ob1 = hx('#4e3c78'), ob2 = hx('#b8a4f0'), ob3 = hx('#ffe27a');
          const spikes = [craterX0 - 2, craterX0, Math.round(cx), craterX1, craterX1 + 2];
          for (let k = 0; k < spikes.length; k++) {
            const sx = clamp(spikes[k], 1, n - 2), sh = (k === 2 ? 4 : k === 1 || k === 3 ? 3 : 2) + (s > 1.1 ? 1 : 0);
            for (let q = 0; q < sh; q++) {
              const yy = lip - 1 - q;
              if (yy >= 1) {
                put(g, sx, yy, q === sh - 1 ? ob2 : q === 0 ? ob0 : ob1);
                if (q === sh - 1 && (((t * 5 + k) | 0) % 3 === 0)) put(g, sx, yy - 1, ob3);
              }
            }
          }
        }
        // Rare Find Tier 2: Secret Sea Dragon undulating across the glowing volcanic bay
        if (rfDrag) {
          const dx0 = Math.round(((t * 3.8 * rfDrag.dir * s + n * 1.5) % (n + 14) + (n + 14)) % (n + 14) - 7);
          const dy0 = clamp(rfDrag.y, H + 2, n - 3), f = rfDrag.dir;
          const dDk = hx('#183644'), dMd = hx('#2c7482'), dHi = hx('#5cc8c8'), dGd = hx('#ffd258'), dEy = hx('#fff4b8');
          // 3 undulating spine arches + tail + raised dragon head
          for (let seg = 0; seg < 10; seg++) {
            const sx = dx0 - seg * f;
            const arch = Math.sin(seg * 0.9 - t * 4.5 + rfDrag.ph);
            const sy = dy0 + (arch > 0.15 ? -1 : 0);
            if (sx >= 0 && sx < n && sy >= H && sy < n) {
              put(g, sx, sy, seg === 0 ? dHi : arch > 0.35 ? dHi : dMd);
              if (arch > 0.45 && sy - 1 >= H) put(g, sx, sy - 1, seg % 2 === 0 ? dGd : dDk);
              if (sy + 1 < n) blend(g, sx, sy + 1, LV[4], 0.32);
            }
          }
          // Raised serpent head, horn & glowing golden eye
          const hx1 = dx0 + f, hy1 = dy0 - 2 + (Math.sin(t * 3.5 + rfDrag.ph) > 0.2 ? -1 : 0);
          if (hx1 >= 1 && hx1 < n - 1 && hy1 >= H - 2 && hy1 < n - 1) {
            put(g, dx0, dy0 - 1, dMd); put(g, hx1, hy1, dHi); put(g, hx1 + f, hy1, dMd);
            put(g, hx1, hy1 - 1, dGd); // golden crest horn
            put(g, hx1 + f, hy1, dEy); // bright eye
          }
        }
        if (hold) {
          const gx = g.input.x * n, gy = g.input.y * n;
          blend(g, gx, gy, LV[6], 0.65); blend(g, gx + wind * 2, gy, LV[4], 0.45);
        }
      };
    },
  });

  // ------------------------------------------------------------------ Night Tram
  const F3 = { A: [2, 5, 7, 5, 5], B: [6, 5, 6, 5, 6], D: [6, 5, 5, 5, 6], E: [7, 4, 6, 4, 7], I: [7, 2, 2, 2, 7], K: [5, 5, 6, 5, 5], L: [4, 4, 4, 4, 7], M: [5, 7, 7, 5, 5], N: [6, 5, 5, 5, 5], O: [2, 5, 5, 5, 2], P: [6, 5, 6, 4, 4], R: [6, 5, 6, 5, 5], S: [3, 4, 2, 1, 6], T: [7, 2, 2, 2, 2], U: [5, 5, 5, 5, 7], V: [5, 5, 5, 5, 2], Z: [7, 1, 2, 4, 7], 0: [7, 5, 5, 5, 7], 1: [2, 6, 2, 2, 7], 2: [6, 1, 2, 4, 7], 3: [6, 1, 2, 1, 6], 4: [5, 5, 7, 1, 1], 5: [7, 4, 6, 1, 6], 6: [3, 4, 7, 5, 7], 7: [7, 1, 1, 2, 2], 8: [7, 5, 7, 5, 7], 9: [7, 5, 7, 1, 6] };
  function text3(put3, str, x, y) { for (const ch of str) { const r = F3[ch]; if (r) for (let j = 0; j < 5; j++) for (let b = 0; b < 3; b++) if (r[j] >> (2 - b) & 1) put3(x + b, y + j); x += 4; } return x; }
  const WORDS = ['LUMA', 'KAVO', 'PELU', 'ODRA', 'SUNI', 'NIKA', 'TESA', 'VOLA', 'ZENO', 'RIKO', 'BELO', 'NURA', 'OKO', 'ULA', 'ELI', 'TAV', 'DORI', 'SAPO'];
  const LIVERY = {
    Maroon: [['#2e2630', '#5a4c4c', '#8c7a6c', '#ae9c86', '#cbbc9e'], ['#1a0a14', '#3a0f1e', '#621a2a', '#8a2a36', '#a84444']],
    Green: [['#0c1a1a', '#14302c', '#22483c', '#33604c', '#4c7c5c'], ['#2e2630', '#5a4c4c', '#8c7a6c', '#ae9c86', '#cbbc9e']],
    Blue: [['#0c1028', '#162044', '#223466', '#344c84', '#4c68a0'], ['#2e2630', '#5a4c4c', '#8c7a6c', '#ae9c86', '#cbbc9e']],
    Red: [['#1a0a14', '#3a0f1e', '#6a1a28', '#982a32', '#bc4a44'], ['#2e2630', '#5a4c4c', '#8c7a6c', '#ae9c86', '#cbbc9e']],
    Tangerine: [['#2a120e', '#5a2414', '#8c3c18', '#b8561e', '#d47a34'], ['#0e0c16', '#1a1826', '#2a2638', '#3a3448', '#4c445a']],
    Teal: [['#0c1e24', '#163842', '#225864', '#367c8a', '#5ca4b0'], ['#362a28', '#68564c', '#9c8674', '#c4ae96', '#e0ceba']],
  };
  const NEON = {
    Pink: ['#3a0a2a', '#7a1450', '#c42a78', '#ff5aa0', '#ffb0d4'],
    Teal: ['#062226', '#0c4a4a', '#14807a', '#2ec8b4', '#a8f4e4'],
    Amber: ['#32140a', '#6e2c10', '#b85418', '#ff9430', '#ffd898'],
    Violet: ['#1a0a34', '#38146a', '#6428b4', '#a060ff', '#dcc4ff'],
  };

  function makeTramSpectral(R, LR, g) {
    const { n, d } = g, seed = LR.int(1, 999);
    const auraK = T(g, 'Aura', wpick(LR, [['Moonfire Cyan', 40], ['Wraith Violet', 34], ['Astral Gold', 26]]));
    const setK = T(g, 'Setting', wpick(LR, [['Moon Bridge', 40], ['Starlight Trestle', 34], ['Misty Pines', 26]]));
    const skyK = T(g, 'Apparition', wpick(LR, [['Full Moon', 42], ['Astral Comet', 32], ['Lantern Swarm', 26]]));
    const AU = {
      'Moonfire Cyan': ['#0b1e2e', '#144462', '#2480a8', '#4ec4e4', '#9cf0ff', '#ebfcff'],
      'Wraith Violet': ['#160c2c', '#361a64', '#6834aa', '#a464e8', '#d4a8ff', '#f5ebff'],
      'Astral Gold': ['#201614', '#4a321c', '#886028', '#cca046', '#f4d682', '#fff7d4'],
    }[auraK].map(hx);
    const SKY = ['#040612', '#080c22', '#0f1636', '#18224a', '#24305e'].map(hx);
    const SIL = ['#070914', '#0e1222', '#171d32', '#222b44'].map(hx);
    const RAIL = 35, ROOF = 16, WIRE = 10;

    // Precompute sky & apparition
    const skyBuf = new Uint32Array(n * n), SB = { n, d: skyBuf };
    K.bands(SB, 0, n, SKY);
    const mx = LR.range(0.18, 0.82) * n, my = 8;
    if (skyK === 'Full Moon') {
      K.glow(SB, mx, my, 12, AU[2], 4, 0.35);
      K.ell(SB, mx, my, 4.5, 4.5, (x, y, nx, ny) => nx * nx + ny * ny < 0.72 ? AU[5] : AU[4]);
    } else if (skyK === 'Astral Comet') {
      for (let q = 0; q < 22; q++) blend(SB, mx + q * 0.9, my - q * 0.25, AU[q < 5 ? 5 : 3], 1 - q / 24);
      K.ell(SB, mx, my, 2, 2, AU[5]);
    }
    const wisps = Array.from({ length: 16 }, (_, k) => ({ x: K.hash(k, 1, seed) * n, y: 12 + K.hash(k, 2, seed) * 26, ph: K.hash(k, 3, seed) * TAU, sp: 4 + K.hash(k, 4, seed) * 7 }));
    const pines = Array.from({ length: 24 }, (_, k) => ({ x: k * 9, h: 12 + Math.floor(K.hash(k, 5, seed) * 14) }));
    let W = LR.range(0, 100), spd = 7, flare = 0, sparks = [], ev = 1;
    const spawnS = (cnt, x, y) => { for (let k = 0; k < cnt && sparks.length < 60; k++) sparks.push({ x, y, vx: (K.hash(ev, k * 2, seed) - 0.5) * 16, vy: -4 + K.hash(ev, k * 2 + 1, seed) * 8, age: 0, life: 0.55 }); ev++; };

    return (t, dtIn) => {
      const dt = Math.min(dtIn || 1 / 12, 0.1);
      for (const tp of g.input.taps()) { flare = 1; spawnS(14, 24, WIRE + 1); spawnS(8, tp.x * n, tp.y * n); }
      const hold = g.input.down && g.input.inside;
      const targetSpd = hold ? clamp((g.input.x - 0.2) * 18, 0.5, 16) : 7;
      spd += (targetSpd - spd) * Math.min(1, dt * 5);
      flare = Math.max(0, flare - dt * 1.4);
      W += spd * dt;
      d.set(skyBuf);
      stars(g, 24, t, 36, seed, AU[5]);

      // Background bridge / trestle / misty pines
      if (setK === 'Misty Pines') {
        for (const p of pines) {
          const sx = (((p.x - W * 0.4) % (24 * 9)) + 24 * 9) % (24 * 9) - 10;
          if (sx < -6 || sx > n + 6) continue;
          for (let q = 0; q < p.h; q++) { const hw = Math.floor(q * 0.25); rect(g, sx - hw, RAIL - p.h + q, hw * 2 + 1, 1, SIL[1]); }
        }
      } else {
        for (let k = -1; k < 5; k++) {
          const ax = Math.round(((k * 16 - W * 0.7) % 80 + 80) % 80 - 14);
          if (setK === 'Moon Bridge') {
            for (let y = RAIL; y < n; y++) for (let x = ax; x < ax + 16; x++) {
              const dx = x - (ax + 8), dy = y - (RAIL + 10);
              if (x >= 0 && x < n && (y < RAIL + 3 || dx * dx + dy * dy > 34)) d[y * n + x] = y === RAIL ? AU[2] : SIL[1];
            }
          } else {
            for (let y = RAIL; y < n; y++) { put(g, ax + 2, y, SIL[2]); put(g, ax + 13, y, SIL[2]); if ((y - RAIL) % 4 === 0) rect(g, ax, y, 16, 1, SIL[1]); }
          }
        }
      }
      // Overhead spectral wire
      for (let x = 0; x < n; x++) put(g, x, WIRE, ((x + (W | 0)) & 7) === 0 ? AU[4] : AU[1]);
      // Spectral translucent ghost tram (x 8..41)
      const tx0 = 8, tL = 34, hover = Math.round(Math.sin(t * 2.5) * 0.6);
      for (let q = 0; q < tL; q++) {
        const x = tx0 + q, end = Math.min(q, tL - 1 - q), pil = (q - 3) % 5 === 0;
        for (let y = ROOF + hover; y <= 33 + hover; y++) {
          const iy = y - hover;
          if (iy === ROOF && end < 2) continue;
          if (iy >= 18 && iy <= 24 && !pil && end >= 2) {
            const winC = iy === 18 ? AU[5] : iy === 24 ? AU[2] : AU[4];
            blend(g, x, y, winC, 0.78 + flare * 0.18);
            const wi = ((q - 3) / 5) | 0;
            if ((wi & 1) && (q - 3) % 5 === 2 && iy >= 20 && iy <= 23) put(g, x, y, SIL[0]);
          } else if (iy === ROOF || iy === 25 || iy === 32) {
            blend(g, x, y, AU[3], 0.85);
          } else if (iy > 25 && iy < 32) {
            blend(g, x, y, iy === 26 ? AU[4] : AU[1], 0.72);
          } else {
            blend(g, x, y, AU[2], 0.65);
          }
        }
      }
      // Ethereal pantograph + glowing headlamp beam
      X.line(g, 21, ROOF + hover, 25, WIRE + 1, AU[4]); rect(g, 22, WIRE + 1, 5, 1, AU[5]);
      for (let x = tx0 + tL; x < n; x++) {
        const dx = x - (tx0 + tL), spread = 1 + dx * 0.35;
        for (let y = Math.max(20, Math.floor(27 - spread)); y < Math.min(RAIL, Math.ceil(27 + spread)); y++) blend(g, x, y, AU[4], 0.25 * (1 - dx / 12));
      }
      // Spectral trailing mist & spirit wisps
      for (const w of wisps) {
        const wx = ((w.x - t * (w.sp + spd * 0.5)) % n + n) % n, wy = w.y + Math.sin(t * 2.2 + w.ph) * 2.2;
        blend(g, wx, wy, AU[4], 0.6); blend(g, wx + 1, wy, AU[2], 0.35);
      }
      if (skyK === 'Lantern Swarm') {
        for (let k = 0; k < 5; k++) {
          const lx = (((k * 12 + 4 - t * 2) % n) + n) % n, ly = 5 + (k % 3) * 3 + Math.sin(t * 1.8 + k) * 1.2;
          put(g, lx, ly, AU[5]); blend(g, lx, ly + 1, AU[3], 0.6);
        }
      }
      // Glowing rail + soft wavering vertical ectoplasm reflections below
      for (let x = 0; x < n; x++) {
        put(g, x, RAIL, x >= tx0 && x < tx0 + tL ? AU[5] : AU[1]);
        if (x >= tx0 && x < tx0 + tL && ((x - tx0) % 5) !== 3) {
          const wob = Math.round(Math.sin(t * 2.5 + x * 0.4) * 0.6);
          for (let k = 1; k < 8; k++) if (k < 4 || (k & 1) === 0) blend(g, x + wob, RAIL + k, AU[k < 3 ? 4 : 2], 0.44 - k * 0.045);
        }
      }
      for (let k = sparks.length - 1; k >= 0; k--) {
        const p = sparks[k]; p.age += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 16 * dt;
        if (p.age > p.life) { sparks.splice(k, 1); continue; }
        put(g, p.x, p.y, p.age < 0.2 ? AU[5] : AU[3]);
      }
    };
  }

  function makeTramComet(R, LR, g) {
    const { n, d } = g, seed = LR.int(1, 999);
    const cometK = T(g, 'Comet', wpick(LR, [['Cyan & Gold', 40], ['Solar Flare', 30], ['Ion Violet', 30]]));
    const skyK = T(g, 'Sky', wpick(LR, [['Nebula Rift', 36], ['Ringed World', 34], ['Eclipse Corona', 30]]));
    const carK = T(g, 'Carriage', wpick(LR, [['Observation Dome', 36], ['Twin Sleeper', 32], ['Solar Sail', 32]]));
    const ION = {
      'Cyan & Gold': ['#0a2244', '#145898', '#22a8e0', '#64e6ff', '#c4f8ff', '#ffffff'],
      'Solar Flare': ['#3c1228', '#8e2a34', '#dc6028', '#ffae38', '#ffe896', '#ffffff'],
      'Ion Violet': ['#181048', '#3e269a', '#7c4ce8', '#ba86ff', '#e6d2ff', '#ffffff'],
    }[cometK].map(hx);
    const DUST = {
      'Cyan & Gold': ['#3a2010', '#8a4c18', '#e09028', '#ffd262', '#fff6c8'],
      'Solar Flare': ['#122646', '#205a90', '#3aace0', '#8ce8ff', '#e4fbff'],
      'Ion Violet': ['#0a2838', '#166682', '#2cc8dc', '#84f6ff', '#e6fdff'],
    }[cometK].map(hx);
    const VOID = ['#030510', '#060a1e', '#0b1230', '#131d44'].map(hx);
    const HULL = ['#0a0e20', '#16203c', '#283860', '#486092', '#82a2d4', '#dceaff'].map(hx);
    const RAIL = 35, ROOF = 16, WIRE = 10;

    // Precompute deep starfield void + dramatic celestial landmark
    const skyBuf = new Uint32Array(n * n), SB = { n, d: skyBuf };
    for (let y = 0; y < n; y++) {
      const v = y / n;
      for (let x = 0; x < n; x++) {
        let c = VOID[clamp((v * 2.8) | 0, 0, 2)];
        if (skyK === 'Nebula Rift') {
          const diag = Math.abs((y - 10) * 1.15 + (x - 24) * 0.45);
          const w = Math.sin(x * 0.16 + seed) * 3.5 + Math.cos(y * 0.22 - seed) * 2.2;
          const nb = clamp(1 - Math.abs(diag + w) / 14, 0, 1);
          if (nb > 0.18) c = mix(c, nb > 0.6 ? ION[1] : DUST[0], nb * 0.65);
        }
        skyBuf[y * n + x] = c;
      }
    }
    const lx = Math.round(LR.range(0.16, 0.26) * n), ly = Math.round(LR.range(0.16, 0.22) * n);
    if (skyK === 'Ringed World') {
      K.glow(SB, lx, ly, 12, ION[0], 3, 0.35);
      K.ell(SB, lx, ly, 5.8, 5.8, (x, y, nx, ny) => {
        const lit = nx * 0.8 - ny * 0.6;
        return lit > 0.45 ? DUST[3] : lit > 0.05 ? mix(HULL[3], DUST[2], 0.5) : lit > -0.35 ? HULL[1] : VOID[0];
      });
      for (let q = -10; q <= 10; q++) {
        const rx = Math.round(lx + q), ry = Math.round(ly + q * 0.32);
        const dist = Math.hypot(rx - lx, ry - ly);
        if (dist > 5.4 || q > 0) {
          put(SB, rx, ry, Math.abs(q) > 7 ? ION[2] : DUST[4]);
          put(SB, rx, ry + 1, ION[1]);
        }
      }
    } else if (skyK === 'Eclipse Corona') {
      K.glow(SB, lx, ly, 11, DUST[2], 4, 0.42);
      K.ell(SB, lx, ly, 4.8, 4.8, (x, y, nx, ny) => {
        const r2 = nx * nx + ny * ny;
        if (r2 > 0.72) return DUST[4];
        if (r2 > 0.58) return ION[3];
        return VOID[0];
      });
      // Blazing diamond-ring flare on the upper-right limb
      const dx = lx + 4, dy = ly - 2;
      put(SB, dx, dy, ION[5]); put(SB, dx - 1, dy, DUST[4]); put(SB, dx + 1, dy, DUST[4]);
      put(SB, dx, dy - 1, ION[4]); put(SB, dx, dy + 1, ION[4]);
    }

    const starList = Array.from({ length: 58 }, (_, k) => ({
      x: K.hash(k, 1, seed) * n, y: K.hash(k, 2, seed) * n,
      sp: 0.4 + K.hash(k, 3, seed) * 2.2, bright: K.hash(k, 4, seed),
    }));
    const cometY0 = Math.round(LR.range(5, 7));
    const meteors = [], sparks = [];
    let W = LR.range(0, 120), spd = 10, flare = 0.3, tilt = 0, ev = 1;
    const spawnS = (cnt, x, y) => {
      for (let k = 0; k < cnt && sparks.length < 65; k++) {
        sparks.push({ x, y, vx: -6 - K.hash(ev, k * 2, seed) * 14, vy: (K.hash(ev, k * 2 + 1, seed) - 0.5) * 10, age: 0, life: 0.55 });
      }
      ev++;
    };

    const drawAstralCar = (x0, len, topY, hov) => {
      const yT = topY + hov;
      // Sleek beveled hull with glowing cyan/gold upper rim catching comet light
      rect(g, x0 + 2, yT, len - 4, 1, ION[4]);
      rect(g, x0 + 1, yT + 1, len - 2, 1, HULL[4]);
      rect(g, x0, yT + 2, len, 13, HULL[1]);
      // Aerodynamic nose taper on front (right end)
      put(g, x0 + len, yT + 5, HULL[3]); put(g, x0 + len, yT + 6, ION[4]);
      rect(g, x0 + len, yT + 7, 2, 6, HULL[2]); put(g, x0 + len + 1, yT + 9, DUST[4]);
      put(g, x0 + len + 1, yT + 10, ION[5]); // blazing front headlamp core
      // Illuminated warm golden cabin windows + star-gazing silhouettes
      for (let wx = x0 + 3; wx < x0 + len - 4; wx += 5) {
        rect(g, wx, yT + 3, 4, 5, DUST[3]);
        rect(g, wx, yT + 3, 4, 1, DUST[4]);
        rect(g, wx, yT + 7, 4, 1, DUST[2]);
        if (((wx - x0) / 5 | 0) & 1) { put(g, wx + 1, yT + 5, HULL[0]); rect(g, wx + 1, yT + 6, 2, 2, HULL[0]); }
      }
      // Metallic livery stripe & glowing plasma under-skirt
      rect(g, x0, yT + 9, len, 1, DUST[3]);
      rect(g, x0 + 1, yT + 11, len - 2, 2, HULL[2]);
      rect(g, x0 + 2, yT + 14, len - 4, 1, ION[3]);
      // Anti-grav star-bogie glow pads
      for (const bx of [x0 + 5, x0 + len - 7]) {
        rect(g, bx, yT + 15, 4, 1, ION[5]);
        blend(g, bx + 1, yT + 16, ION[3], 0.7); blend(g, bx + 2, yT + 16, DUST[3], 0.55);
      }
    };

    return (t, dtIn) => {
      const dt = Math.min(dtIn || 1 / 12, 0.1);
      for (const tp of g.input.taps()) {
        flare = 1;
        spawnS(14, 24, WIRE + 1);
        for (let m = 0; m < 4 && meteors.length < 16; m++) {
          meteors.push({ x: n - 2 - m * 5, y: 2 + K.hash(ev, m, seed) * 14, vx: -34 - m * 5, vy: 8 + m * 2, age: 0 });
        }
        ev++; void tp;
      }
      const hold = g.input.down && g.input.inside;
      const targetSpd = hold ? clamp((g.input.x - 0.1) * 26, 2, 24) : 10;
      spd += (targetSpd - spd) * Math.min(1, dt * 5);
      tilt += ((hold ? (g.input.y - 0.5) * 6 : 0) - tilt) * Math.min(1, dt * 5);
      flare = Math.max(0.25, flare - dt * 1.1);
      W += spd * dt;
      d.set(skyBuf);

      // Parallax warp-responsive starfield
      const streak = spd > 13 ? Math.min(4, ((spd - 11) / 3) | 0) : 0;
      for (const st of starList) {
        const sx = (((st.x - W * st.sp * 0.28) % n) + n) % n, sy = st.y | 0;
        const col = st.bright > 0.78 ? ION[5] : st.bright > 0.45 ? DUST[4] : HULL[4];
        put(g, sx, sy, col);
        for (let q = 1; q <= streak; q++) blend(g, sx + q, sy, ION[2], 0.5 - q * 0.1);
      }

      // Blazing hero comet streaking across upper sky with incandescent cyan + gold dual tail!
      const cHeadX = 43, cHeadY = clamp(Math.round(cometY0 + Math.sin(t * 1.2) * 0.7 + tilt * 0.4), 4, 10);
      for (let x = 0; x <= cHeadX; x++) {
        const u = (cHeadX - x) / cHeadX; // 0 at comet head -> 1 at left edge
        const arc = cHeadY + u * u * (5.8 + tilt * 0.6) + Math.sin(u * 4.5 - t * 3) * 0.45;
        const wIon = 1.2 + u * 2.6;
        // Upper incandescent cyan ion tail (strictly clamped alpha!)
        for (let dy = -Math.ceil(wIon); dy <= Math.ceil(wIon * 0.6); dy++) {
          const y = Math.round(arc + dy);
          if (y < 0 || y >= RAIL) continue;
          const e = Math.abs(dy) / (wIon + 0.6);
          if (e >= 1) continue;
          const a = clamp((1 - u * 0.68) * (1 - e) * (0.72 + flare * 0.25), 0, 1);
          blend(g, x, y, u < 0.18 ? ION[5] : e < 0.42 ? ION[3] : ION[2], a);
        }
        // Lower curved golden dust tail sweeping smoothly below the ion stream
        const dustY = arc + 1.3 + u * 3.4;
        const aD = clamp((1 - u * 0.64) * (0.72 + flare * 0.22), 0, 1);
        blend(g, x, dustY, u < 0.24 ? DUST[4] : DUST[3], aD);
        blend(g, x, dustY + 1, DUST[2], clamp(aD * 0.65, 0, 1));
      }
      // Blazing comet nucleus & star-flare cross
      K.ell(g, cHeadX, cHeadY, 2.3 + flare * 0.6, 2.3 + flare * 0.6, (x, y, nx, ny) => nx * nx + ny * ny < 0.32 ? ION[5] : nx * nx + ny * ny < 0.68 ? ION[4] : DUST[4]);
      for (let q = -4; q <= 4; q++) {
        const aX = clamp(0.88 - Math.abs(q) * 0.18, 0, 1);
        blend(g, cHeadX + q, cHeadY, ION[5], aX);
        blend(g, cHeadX, cHeadY + q, ION[4], clamp(aX * 0.9, 0, 1));
      }

      // Overhead luminous star-tether wire
      for (let x = 0; x < n; x++) {
        const pulse = (((x + (W * 1.4 | 0)) % 9) + 9) % 9 === 0;
        blend(g, x, WIRE, pulse ? ION[5] : ION[2], pulse ? 0.9 : 0.45);
      }

      // Luminous comet-tail celestial rail track beneath the tram (y = RAIL..RAIL+9)
      for (let x = 0; x < n; x++) {
        const wave = Math.sin((x + W * 1.2) * 0.22) * 0.9;
        const ry = Math.round(RAIL + wave * 0.45);
        put(g, x, ry, (((x + (W * 1.5 | 0)) & 3) === 0) ? ION[5] : ION[4]);
        put(g, x, ry + 1, ION[3]);
        put(g, x, ry + 2, DUST[3]);
        // Braided stardust wake & cosmic shimmer beneath rail
        for (let k = 3; k < 12; k++) {
          const rib = Math.sin((x + W * (0.8 + k * 0.08)) * 0.18 + k * 1.1);
          if (rib > 0.25) blend(g, x, ry + k, (k & 1) ? DUST[2] : ION[1], (1 - k / 12) * 0.48);
        }
      }

      // Astral Tram carriage
      const hov = Math.round(Math.sin(t * 2.6) * 0.55);
      if (carK === 'Twin Sleeper') {
        drawAstralCar(4, 17, ROOF, hov);
        drawAstralCar(24, 19, ROOF, hov);
        rect(g, 21, ROOF + 5 + hov, 3, 6, ION[2]);
        rect(g, 21, ROOF + 7 + hov, 3, 2, ION[5]);
        X.line(g, 31, ROOF + hov, 34, WIRE + 1, ION[4]); put(g, 34, WIRE + 1, ION[5]);
      } else {
        drawAstralCar(8, 34, ROOF, hov);
        if (carK === 'Observation Dome') {
          // Arched glass star-gazing dome atop the carriage
          for (let q = 0; q < 18; q++) {
            const u = (q / 17) * 2 - 1, dh = Math.round((1 - u * u) * 4.2);
            const dx = 15 + q;
            for (let y = ROOF - dh + hov; y < ROOF + hov; y++) {
              put(g, dx, y, y === ROOF - dh + hov ? ION[4] : q < 6 ? ION[3] : DUST[3]);
            }
          }
          X.line(g, 35, ROOF + hov, 38, WIRE + 1, ION[4]); put(g, 38, WIRE + 1, ION[5]);
        } else {
          // Solar Sail: swept golden-rimmed cosmic collector fins!
          for (let q = 0; q < 7; q++) {
            X.line(g, 13 + q, ROOF + hov, 9 + q, ROOF - 5 + hov, q === 0 ? DUST[4] : ION[3]);
            X.line(g, 25 + q, ROOF + hov, 21 + q, ROOF - 5 + hov, q === 0 ? DUST[4] : ION[3]);
          }
          X.line(g, 10, ROOF - 5 + hov, 27, ROOF - 5 + hov, DUST[4]);
          X.line(g, 22, ROOF - 5 + hov, 25, WIRE + 1, ION[5]);
        }
      }

      // Incandescent rear ion exhaust stream + front headlamp cone
      const backX = carK === 'Twin Sleeper' ? 3 : 7;
      for (let q = 0; q < 7; q++) {
        const a = (1 - q / 7) * (0.75 + flare * 0.25);
        blend(g, backX - q, 26 + hov, q < 2 ? ION[5] : ION[3], a);
        blend(g, backX - q, 27 + hov, q < 3 ? DUST[4] : DUST[2], a * 0.85);
      }
      const frontX = carK === 'Twin Sleeper' ? 45 : 44;
      for (let x = frontX; x < n; x++) {
        const dx = x - frontX, sp = 1.2 + dx * 0.45;
        for (let y = Math.max(16, Math.floor(26 + hov + tilt * 0.3 - sp)); y <= Math.min(RAIL, Math.ceil(26 + hov + tilt * 0.3 + sp)); y++) {
          blend(g, x, y, ION[4], 0.32 * (1 - dx / 9));
        }
      }

      // Shooting meteors & ion collector sparks
      for (let k = meteors.length - 1; k >= 0; k--) {
        const m = meteors[k]; m.age += dt; m.x += m.vx * dt; m.y += m.vy * dt;
        if (m.age > 0.7 || m.x < -4 || m.y > RAIL) { meteors.splice(k, 1); continue; }
        put(g, m.x, m.y, ION[5]); blend(g, m.x + 1, m.y - 0.3, DUST[4], 0.75); blend(g, m.x + 2, m.y - 0.6, ION[3], 0.45);
      }
      if (K.hash(t * 12 | 0, 9, seed) < 0.35 + flare * 0.3) spawnS(1, backX, 27 + hov);
      for (let k = sparks.length - 1; k >= 0; k--) {
        const p = sparks[k]; p.age += dt; p.x += p.vx * dt; p.y += p.vy * dt;
        if (p.age > p.life || p.x < 0) { sparks.splice(k, 1); continue; }
        put(g, p.x, p.y, p.age < 0.2 ? ION[5] : p.age < 0.4 ? DUST[4] : ION[2]);
      }
    };
  }

  function makeTramColony(R, LR, g) {
    const { n, d } = g, seed = LR.int(1, 999);
    const worldK = T(g, 'World', wpick(LR, [['Crimson Horizon', 38], ['Amber Titan', 32], ['Violet Dusk', 30]]));
    const colK = T(g, 'Colony', wpick(LR, [['Geodesic Domes', 38], ['Orbital Spire', 32], ['Solar Array', 30]]));
    const podK = T(g, 'Pod', wpick(LR, [['Bullet Maglev', 36], ['Articulated Pod', 32], ['Sky Shuttle', 32]]));
    const SKY = {
      'Crimson Horizon': ['#0b0a22', '#171034', '#2c1748', '#4c1e54', '#76285a', '#ac3e58', '#dc6452', '#ffb268'],
      'Amber Titan': ['#071226', '#0d1e38', '#18304d', '#284660', '#485462', '#886852', '#c88448', '#ffd06c'],
      'Violet Dusk': ['#0a0820', '#140e34', '#241650', '#3e2070', '#622e8e', '#9242a6', '#c860b6', '#ffaccc'],
    }[worldK].map(hx);
    const CON = {
      'Crimson Horizon': ['#0a2638', '#145c7e', '#26b4dc', '#7ef2ff', '#ecfeff'],
      'Amber Titan': ['#0a2834', '#126478', '#22bed2', '#7cf4ff', '#ecfeff'],
      'Violet Dusk': ['#3a1a0c', '#8a4414', '#e48820', '#ffd25a', '#fff8ce'],
    }[worldK].map(hx);
    const MESA = {
      'Crimson Horizon': ['#120a1a', '#241228', '#3e1e38', '#64304a'],
      'Amber Titan': ['#120e16', '#241c22', '#423030', '#6a4c42'],
      'Violet Dusk': ['#100a20', '#201438', '#382058', '#58367e'],
    }[worldK].map(hx);
    const TIT = ['#0d1020', '#1d243c', '#364464', '#64789c', '#a8bcdb', '#eef5ff'].map(hx);
    const RAIL = 35;

    // Precompute alien sunset sky, twin moons & distant exo-planet mesas
    const skyBuf = new Uint32Array(n * n), SB = { n, d: skyBuf };
    for (let y = 0; y < RAIL; y++) {
      const v = y / (RAIL - 1);
      for (let x = 0; x < n; x++) skyBuf[y * n + x] = ramp(SKY, v, x, y);
    }
    for (let y = RAIL; y < n; y++) for (let x = 0; x < n; x++) skyBuf[y * n + x] = MESA[y < RAIL + 5 ? 1 : 0];
    // Subtle zenith stars
    for (let k = 0; k < 20; k++) {
      const sx = (K.hash(k, 1, seed) * n) | 0, sy = (K.hash(k, 2, seed) * 10) | 0;
      put(SB, sx, sy, mix(SKY[1], TIT[5], 0.65));
    }
    // Twin Alien Moons (full crisp spherical silhouettes with crescent alien-sunset rim!)
    const m1x = Math.round(LR.range(0.16, 0.28) * n), m1y = Math.round(LR.range(0.16, 0.22) * n);
    const m2x = m1x + Math.round(LR.range(10, 14)), m2y = Math.max(5, m1y - Math.round(LR.range(1, 3)));
    K.glow(SB, m1x, m1y, 9, SKY[5], 3, 0.26);
    K.ell(SB, m1x, m1y, 4.9, 4.9, (x, y, nx, ny) => {
      const lit = ny * 0.72 - nx * 0.52;
      const cr = ((x * 3 + y * 5) % 13 === 0) ? -1 : 0;
      return lit > 0.34 ? SKY[7] : lit > -0.12 ? mix(TIT[4], SKY[6], 0.55 + cr * 0.14) : mix(SKY[2], MESA[2], 0.65);
    });
    K.ell(SB, m2x, m2y, 2.7, 2.7, (x, y, nx, ny) => {
      const lit = ny * 0.7 - nx * 0.5;
      return lit > 0.28 ? SKY[7] : lit > -0.25 ? SKY[5] : MESA[2];
    });
    // Distant jagged alien mesas along horizon
    for (let x = 0; x < n; x++) {
      const mh = 26 + Math.round(Math.sin(x * 0.14 + seed) * 2.2 + K.hash((x / 5) | 0, 7, seed) * 3.0);
      for (let y = mh; y < RAIL; y++) skyBuf[y * n + x] = y === mh ? MESA[3] : MESA[2];
    }

    // Precompute scrolling Colony Dome / Orbital Spire / Solar Array strip
    const SW = 160, strip = new Uint32Array(SW * RAIL);
    const sp = (x, y, c) => { if (x >= 0 && x < SW && y >= 0 && y < RAIL) strip[y * SW + x] = c; };
    if (colK === 'Geodesic Domes') {
      for (let d0 = 0; d0 < 4; d0++) {
        const dx0 = 20 + d0 * 40, r = d0 & 1 ? 15 : 18, baseY = RAIL - 1;
        // Glowing interior colony habitat towers rising inside the towering biodome!
        for (let tx = dx0 - r + 5; tx <= dx0 + r - 5; tx += 4) {
          const th = 7 + ((tx * 7 + seed) % 9);
          for (let y = baseY - th; y < baseY; y++) {
            sp(tx, y, MESA[1]); sp(tx + 1, y, MESA[1]);
            if ((y & 1) === 0) sp(tx, y, SKY[7]);
          }
        }
        // Grand geodesic glass biodome shell & glowing cyan/titanium lattice ribs rising above the maglev!
        for (let dy = -r; dy <= 0; dy++) for (let dx = -r; dx <= r; dx++) {
          const rr = Math.hypot(dx, dy * 0.96);
          if (rr > r) continue;
          const x = dx0 + dx, y = baseY + dy;
          const rim = rr > r - 1.2;
          const rib = Math.abs(dx) % 5 === 0 || Math.abs(dy) % 5 === 0 || Math.abs(dx + dy) % 9 === 0;
          if (rim) sp(x, y, dy < -r * 0.35 ? TIT[5] : CON[3]);
          else if (rib) sp(x, y, mix(TIT[4], CON[3], 0.5));
          else if (!strip[y * SW + x]) sp(x, y, mix(SKY[3], CON[1], 0.38));
        }
        // Glowing energy conduit collar at dome base
        for (let x = dx0 - r - 1; x <= dx0 + r + 1; x++) { sp(x, baseY, TIT[3]); sp(x, baseY - 1, CON[3]); }
      }
    } else if (colK === 'Orbital Spire') {
      for (let k = 0; k < 4; k++) {
        const sx = 20 + k * 40, big = (k & 1) === 0;
        const top = big ? 1 : 9;
        // Towering needle spire & illuminated orbital docking rings
        for (let y = top; y < RAIL; y++) {
          const hw = y > 26 ? 3 : y > 17 ? 2 : 1;
          for (let dx = -hw; dx <= hw; dx++) sp(sx + dx, y, dx === -hw ? TIT[5] : dx === hw ? TIT[0] : TIT[2]);
          if (y === 8 || y === 14 || y === 22) for (let dx = -hw - 4; dx <= hw + 4; dx++) sp(sx + dx, y, dx === -hw - 4 || dx === hw + 4 ? CON[4] : CON[3]);
        }
        sp(sx, top, CON[4]);
        // Flanking gleaming habitat dome
        for (let dy = -9; dy <= 0; dy++) for (let dx = -9; dx <= 9; dx++) {
          const r2 = dx * dx + dy * dy;
          if (r2 <= 81) sp(sx + 15 + dx, RAIL - 1 + dy, r2 > 64 ? TIT[5] : (dx % 4 === 0 || dy === -4) ? CON[3] : TIT[1]);
        }
      }
    } else {
      // Solar Array: sleek angled collector towers & glowing beacon pylons
      for (let k = 0; k < 5; k++) {
        const sx = 14 + k * 32;
        for (let y = 11; y < RAIL; y++) { sp(sx, y, TIT[2]); sp(sx + 1, y, TIT[4]); }
        // Angled solar wing blades catching alien sunset light
        for (let q = -7; q <= 7; q++) {
          const py = 13 + Math.round(q * 0.42);
          sp(sx + q, py, SKY[7]); sp(sx + q, py + 1, CON[3]); sp(sx + q, py + 2, TIT[1]);
        }
        // Hex habitat pod beside tower
        for (let y = 24; y < RAIL; y++) for (let dx = 5; dx <= 14; dx++) {
          sp(sx + dx, y, y === 24 ? TIT[5] : y === 27 ? CON[3] : TIT[1]);
        }
      }
    }

    let W = LR.range(0, SW), spd = 11, surge = -5, hoverOff = 0, beamTilt = 0;
    const drawPod = (x0, len, topY, hov) => {
      const yT = topY + hov, yB = 31 + hov;
      // Sleek beveled titanium upper shell lit by warm alien sunset
      rect(g, x0 + 2, yT, len - 5, 1, SKY[7]);
      rect(g, x0 + 1, yT + 1, len - 3, 2, TIT[5]);
      rect(g, x0, yT + 3, len - 1, yB - yT - 3, TIT[3]);
      // Aerodynamic tapered nose cone on right
      for (let q = 0; q < 4; q++) {
        const nx = x0 + len - 1 + q;
        rect(g, nx, yT + 2 + q * 2, 1, Math.max(2, yB - (yT + 2 + q * 2)), q === 0 ? TIT[4] : TIT[2]);
        put(g, nx, yT + 2 + q * 2, SKY[7]);
      }
      // Illuminated wrap-around cockpit visor + panoramic passenger windows
      rect(g, x0 + len - 2, yT + 4, 3, 4, CON[4]);
      for (let wx = x0 + 3; wx < x0 + len - 4; wx += 4) {
        rect(g, wx, yT + 4, 3, 4, CON[3]);
        rect(g, wx, yT + 4, 3, 1, CON[4]);
        if (((wx - x0) / 4 | 0) % 2 === 0) rect(g, wx + 1, yT + 6, 1, 2, TIT[0]);
      }
      // Lower gunmetal armored skirt + continuous plasma energy stripe
      rect(g, x0, yB - 3, len + 2, 3, TIT[1]);
      rect(g, x0 + 1, yB - 2, len, 1, CON[3]);
      // Twin anti-grav plasma levitation cushions (hovering clearly above the rail!)
      for (const px of [x0 + 4, x0 + len - 7]) {
        rect(g, px, yB, 5, 1, CON[4]);
        for (let k = 1; k <= 3; k++) {
          const gy = yB + k;
          if (gy < RAIL) { blend(g, px + 1, gy, CON[3], 0.65 - k * 0.16); blend(g, px + 2, gy, CON[4], 0.72 - k * 0.16); blend(g, px + 3, gy, CON[3], 0.65 - k * 0.16); }
        }
      }
    };

    return (t, dtIn) => {
      const dt = Math.min(dtIn || 1 / 12, 0.1);
      for (const tp of g.input.taps()) { surge = t; void tp; }
      const hold = g.input.down && g.input.inside;
      const targetSpd = hold ? clamp((g.input.x - 0.12) * 24, 0, 22) : 11;
      spd += (targetSpd - spd) * Math.min(1, dt * 5);
      hoverOff += ((hold ? clamp((g.input.y - 0.5) * 4, -2, 1.5) : 0) - hoverOff) * Math.min(1, dt * 6);
      beamTilt = hold ? clamp((g.input.y - 0.5) * 4, -2, 2) : 0;
      W += spd * dt;
      d.set(skyBuf);

      // Scrolling colony domes / orbital spires
      const off = Math.floor(W * 0.55);
      for (let y = 0; y < RAIL; y++) {
        const row = y * n, srow = y * SW;
        for (let x = 0; x < n; x++) {
          const sx = ((x + off) % SW + SW) % SW;
          const c = strip[srow + sx];
          if (c) d[row + x] = c;
        }
      }

      // Elevated futuristic titanium maglev guideway + glowing plasma energy conduit
      const sa = t - surge, boost = sa >= 0 && sa < 1.2 ? 1 - sa / 1.2 : 0;
      rect(g, 0, RAIL, n, 1, TIT[4]);
      rect(g, 0, RAIL + 1, n, 2, TIT[1]);
      rect(g, 0, RAIL + 3, n, 1, TIT[0]);
      // Animated plasma energy pulses racing along the conduit
      for (let x = 0; x < n; x++) {
        const p = (((x + Math.floor(W * 1.8)) % 10) + 10) % 10;
        const wave = boost > 0 && Math.abs(x - ((sa * 52) % n)) < 6;
        put(g, x, RAIL + 1, wave || p < 2 ? CON[4] : p < 5 ? CON[3] : CON[1]);
        put(g, x, RAIL + 2, wave ? CON[3] : CON[0]);
      }
      // Scrolling support pylons with vertical glowing energy conduits beneath the guideway
      for (let k = -1; k < 4; k++) {
        const px = Math.round(((k * 20 - (W * 0.9)) % 80 + 80) % 80 - 10);
        if (px >= -4 && px < n + 4) {
          rect(g, px, RAIL + 4, 5, n - RAIL - 4, TIT[1]);
          rect(g, px, RAIL + 4, 1, n - RAIL - 4, TIT[3]);
          rect(g, px + 2, RAIL + 4, 1, n - RAIL - 4, boost > 0.2 ? CON[4] : CON[2]);
          rect(g, px - 1, RAIL + 4, 7, 1, TIT[2]);
        }
      }

      // Levitating Maglev Pod
      const hov = Math.round(Math.sin(t * 3.0) * 0.5 + hoverOff);
      if (podK === 'Articulated Pod') {
        drawPod(4, 16, 18, hov);
        drawPod(23, 18, 18, hov);
        rect(g, 20, 22 + hov, 3, 6, TIT[0]);
        rect(g, 20, 24 + hov, 3, 2, CON[4]);
      } else if (podK === 'Sky Shuttle') {
        drawPod(8, 33, 14, hov);
        // Upper observation deck glazing + stabilizer roof fin
        rect(g, 11, 16 + hov, 26, 3, CON[3]);
        rect(g, 11, 16 + hov, 26, 1, CON[4]);
        for (let x = 15; x < 36; x += 5) rect(g, x, 16 + hov, 1, 3, TIT[2]);
        rect(g, 14, 12 + hov, 14, 1, CON[3]); rect(g, 15, 13 + hov, 12, 1, TIT[4]);
      } else {
        drawPod(7, 34, 18, hov);
      }

      // Forward holographic laser headlamp cone
      const hx0 = podK === 'Articulated Pod' ? 44 : 44;
      for (let x = hx0; x < n; x++) {
        const dx = x - hx0, spread = 1.2 + dx * 0.45;
        for (let y = Math.max(16, Math.floor(25 + hov + beamTilt * 0.4 - spread)); y <= Math.min(RAIL - 1, Math.ceil(25 + hov + beamTilt * 0.4 + spread)); y++) {
          blend(g, x, y, CON[4], (0.28 + boost * 0.2) * (1 - dx / 8));
        }
      }
      // Subtle energy slipstream wake behind pod when gliding fast
      if (spd > 6) {
        const bx = podK === 'Articulated Pod' ? 3 : 6;
        for (let q = 0; q < 6; q++) {
          blend(g, bx - q, 29 + hov, q < 2 ? CON[4] : CON[2], (1 - q / 6) * 0.65);
          blend(g, bx - q, 22 + hov, SKY[7], (1 - q / 6) * 0.35);
        }
      }
    };
  }

  add({
    name: 'Night Tram', countTraits: ["District","Tram","Weather","Rare Find"], seed: 2, sizes: [50], fps: 12,
    interactive: 'Tap to ring the bell, flash wire sparks, or hail a stop; hold and drag left or right to drive the throttle and aim the headlamp.',
    recipe: 'A lit tram glides through a night city: classic single car, double set, tall double-decker, or open-air streetcar passing neon downtown shops, a moonlit canal, park trees, stone viaduct arches, or festive market garlands in rain, snow, fog, or amber dusk. Tap to ring or hail; drag to control speed.',
    make(R, U, g) {
      const leg = legOf(g, 'Night Tram', ['Spectral Express', 'Comet Rail', 'Colony Maglev']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');
      if (leg) {
        if (leg.id === 0) return makeTramSpectral(R, leg.R, g);
        if (leg.id === 1) return makeTramComet(R, leg.R, g);
        return makeTramColony(R, leg.R, g);
      }

      const { n, d } = g;
      const rf = rareOf(g, 'Night Tram', 'Brass Headlamp', 'Rooftop Cat');
      const distK = T(g, 'District', wp(g, R, 'Downtown', [['Downtown', 32], ['Canal Side', 24], ['Park Avenue', 22], ['Viaduct', 14], ['Market Row', 8]]));
      const tramK = T(g, 'Tram', wp(g, R, 'Classic', [['Classic', 38], ['Double', 26], ['Double-Decker', 22], ['Open-Air', 14]]));
      const weather = T(g, 'Weather', wp(g, R, 'Rain', [['Rain', 38], ['Snow', 26], ['Fog', 20], ['Amber Dusk', 16]]));
      const livK = T(g, 'Livery', wp(g, R, 'Maroon', [['Maroon', 22], ['Green', 18], ['Blue', 18], ['Red', 16], ['Tangerine', 14], ['Teal', 12]]));
      const neonK = T(g, 'Signs', wp(g, R, 'Pink', [['Pink', 30], ['Teal', 26], ['Amber', 24], ['Violet', 20]]));
      T(g, 'Rare Find', rf.label);
      const rfCatCol = rf.tier === 2 ? (rf.R.bool() ? hx('#e69044') : hx('#221c2c')) : hx('#221c2c');
      const [LA, LB] = LIVERY[livK].map(a => a.map(hx)), NE = NEON[neonK].map(hx);
      const wet = weather === 'Rain' || weather === 'Fog', snowy = weather === 'Snow';

      const SKY = (weather === 'Amber Dusk'
        ? ['#160d2c', '#2c1742', '#4c2454', '#7e3a5c', '#b4585e']
        : weather === 'Fog'
        ? ['#08101c', '#101d2c', '#1a2c3e', '#263e52', '#345064']
        : ['#05081d', '#0a0f30', '#121842', '#1c2150', '#262656']).map(hx);
      const FAC = (weather === 'Amber Dusk'
        ? ['#120c1c', '#1c142a', '#2a1d3c', '#3c294e', '#523862']
        : ['#0a0814', '#120f22', '#1b1730', '#272040', '#3a2c4e']).map(hx);
      const COB = (snowy
        ? ['#222842', '#363f60', '#505c80', '#707da2', '#9aa6c8']
        : ['#07070f', '#0e0f20', '#161830', '#222440', '#302f52']).map(hx);
      const WIN = ['#7a3a24', '#b0602a', '#e08a36', '#f8b050', '#ffcc70', '#ffe6b0'].map(hx);
      const INK = hx('#0a0610'), SIL = hx('#281418'), RAIN_C = hx('#4e5c8e'), SNOW_C = hx('#dce6fa');
      const SPK = ['#4a3a9a', '#7a80e0', '#b8ccff', '#f0f6ff'].map(hx), LAMP = hx('#ffd890');
      const TREE = ['#061214', '#0b1e20', '#122c2c', '#1d3e38'].map(hx);
      const CANW = ['#060b1c', '#0b142e', '#142246', '#203662'].map(hx);

      const seed = R.int(1, 999), isDD = tramK === 'Double-Decker';
      const WIRE = isDD ? 7 : 11, ROOF = isDD ? 10 : 15, RAIL = 35;

      // Precompute sky buffer once!
      const skyBuf = new Uint32Array(RAIL * n), SB = { n, d: skyBuf };
      K.bands(SB, 0, RAIL, SKY);

      // Build District scrolling strip (pre-baked glows so frame loop is blazing fast!)
      const shops = []; let SW = 0;
      const nBlks = distK === 'Downtown' || distK === 'Market Row' ? 10 : 8;
      for (let k = 0; k < nBlks; k++) {
        const w = R.int(20, 26);
        const sign = (distK === 'Downtown' || distK === 'Market Row') && R() < 0.6 && !(shops.length && shops[shops.length - 1].sign);
        shops.push({ x: SW, w, top: sign ? 0 : R.int(2, 7), word: R.pick(WORDS), sign, warm: R() < 0.6, flick: R() < 0.2, c: R.int(1, 3) });
        SW += w;
      }
      const strip = new Uint32Array(SW * RAIL), signId = new Uint8Array(SW * RAIL);
      const sp = (x, y, c, id) => { if (x >= 0 && x < SW && y >= 0 && y < RAIL) { strip[y * SW + x] = c; if (id !== undefined) signId[y * SW + x] = id; } };

      if (distK === 'Downtown' || distK === 'Market Row') {
        shops.forEach((sh, k) => {
          const fc = FAC[sh.c], fd = FAC[sh.c - 1];
          for (let y = sh.top; y < RAIL; y++) for (let x = sh.x; x < sh.x + sh.w; x++)
            sp(x, y, x === sh.x || x === sh.x + sh.w - 1 ? fd : y === sh.top ? (snowy ? SNOW_C : FAC[sh.c + 1]) : fc);
          for (let wy = sh.sign ? 13 : sh.top + 3; wy < 18; wy += 5) for (let wx = sh.x + 3; wx + 2 < sh.x + sh.w - 2; wx += 5) {
            const lit = K.hash(wx, wy, seed) > 0.78, wc = lit ? mix(WIN[0], FAC[2], 0.25) : FAC[0];
            for (let y = wy; y < wy + 3; y++) for (let x = wx; x < wx + 2; x++) sp(x, y, y === wy && lit ? WIN[1] : wc);
          }
          if (sh.sign) {
            const tw = sh.word.length * 4 - 1, sx = sh.x + Math.floor((sh.w - tw) / 2), sy = 2;
            // Pre-bake subtle neon halo onto strip facade
            for (let y = Math.max(0, sy - 3); y < Math.min(RAIL, sy + 9); y++) for (let x = Math.max(sh.x, sx - 3); x < Math.min(sh.x + sh.w, sx + tw + 3); x++) {
              const dist = Math.hypot((x - (sx + tw / 2)) * 0.65, y - (sy + 2));
              if (dist < 7 && strip[y * SW + x]) strip[y * SW + x] = mix(strip[y * SW + x], NE[1], (1 - dist / 7) * 0.45);
            }
            for (let y = sy - 1; y < sy + 6; y++) for (let x = sx - 1; x < sx + tw + 1; x++) sp(x, y, y === sy - 1 || y === sy + 5 ? NE[0] : FAC[0], 0);
            text3((x, y) => sp(x, y, NE[3], k + 1), sh.word, sx, sy);
          }
          for (let x = sh.x + 2; x < sh.x + sh.w - 2; x++) { sp(x, 21, snowy ? SNOW_C : (x & 1) ? NE[0] : FAC[3]); sp(x, 22, FAC[0]); }
          for (let y = 23; y < 33; y++) for (let x = sh.x + 2; x < sh.x + sh.w - 2; x++) {
            const door = x >= sh.x + sh.w - 7 && x < sh.x + sh.w - 4;
            sp(x, y, door ? (y < 25 ? FAC[0] : FAC[1]) : sh.warm ? (y < 25 ? mix(WIN[0], FAC[3], 0.2) : mix(WIN[0], FAC[2], 0.52)) : (y < 25 ? mix(NE[1], FAC[2], 0.3) : mix(NE[0], FAC[2], 0.4)));
            if (!door && y > 26 && K.hash(x, y >> 1, seed) > 0.72) sp(x, y, FAC[1]);
          }
          for (let x = sh.x; x < sh.x + sh.w; x++) { sp(x, 33, COB[3]); sp(x, 34, COB[1]); }
        });
      } else if (distK === 'Canal Side') {
        // Open sky above! Distant city roofline, arched canal bridge, canal water & iron railing
        for (let x = 0; x < SW; x++) {
          const bH = 14 + Math.round(6 * K.hash((x / 9) | 0, 13, seed));
          for (let y = bH; y < 23; y++) {
            const lit = (x % 4 === 1) && (y % 3 === 1) && K.hash(x, y, seed + 2) > 0.78;
            sp(x, y, lit ? WIN[2] : FAC[1]);
          }
          for (let y = 23; y < 32; y++) {
            const k = y - 23, band = CANW[k < 2 ? 2 : k < 6 ? 1 : 0];
            const glint = K.hash((x >> 1), y, seed) > 0.92;
            sp(x, y, glint ? mix(WIN[2], NE[2], (x & 4) ? 0.6 : 0.1) : band);
          }
          // Stone parapet & iron railing
          sp(x, 32, FAC[3]); sp(x, 33, FAC[2]); sp(x, 34, FAC[1]);
          if (x % 3 === 0) for (let y = 28; y < 32; y++) sp(x, y, INK);
          sp(x, 28, FAC[3]);
        }
      } else if (distK === 'Park Avenue') {
        // Distant low townhouses, overhanging leafy night trees, wrought-iron park fence
        for (let x = 0; x < SW; x++) {
          const roof = 16 + ((x / 16 | 0) % 2) * 3;
          for (let y = roof; y < 33; y++) sp(x, y, FAC[1]);
          if (x % 5 === 2 && K.hash(x, 2, seed) > 0.65) { sp(x, roof + 3, WIN[1]); sp(x + 1, roof + 3, WIN[1]); }
          if (x % 3 === 0) for (let y = 26; y < 33; y++) sp(x, y, INK);
          sp(x, 26, FAC[2]); sp(x, 33, COB[3]); sp(x, 34, COB[1]);
        }
        // Lush dark tree crowns & trunks
        for (let tx = 8; tx < SW - 6; tx += 18) {
          const ty = 13 + (tx % 5);
          for (let y = ty + 4; y < 33; y++) { sp(tx, y, INK); sp(tx + 1, y, FAC[0]); }
          for (let dy = -6; dy <= 5; dy++) for (let dx = -7; dx <= 7; dx++) {
            const rr = (dx * dx) / 48 + (dy * dy) / 30;
            if (rr < 1 && K.hash(tx + dx, ty + dy, seed) > rr * 0.55) {
              const edge = rr > 0.72;
              sp(tx + dx, ty + dy, snowy && dy < -2 ? SNOW_C : edge ? TREE[3] : dy < 0 ? TREE[2] : TREE[0]);
            }
          }
        }
      } else {
        // Viaduct: grand stone arches with recessed glowing alcoves & pilasters
        for (let x = 0; x < SW; x++) {
          const ax = x % 24, dx = ax - 12;
          for (let y = 3; y < RAIL; y++) {
            const inArch = y >= 13 && (y > 21 || dx * dx + (y - 21) * (y - 21) < 64);
            if (y < 6) sp(x, y, y === 3 ? (snowy ? SNOW_C : FAC[4]) : FAC[3]);
            else if (inArch && Math.abs(dx) < 8) {
              sp(x, y, y > 24 && Math.abs(dx) < 5 ? mix(WIN[0], FAC[1], 0.45) : FAC[0]);
            } else {
              const brick = ((x + ((y >> 1) & 1) * 3) % 6 === 0) || (y % 4 === 0);
              sp(x, y, brick ? FAC[2] : FAC[3]);
            }
          }
          // Pendant lamp at top of each arch
          if (ax === 12) { sp(x, 14, INK); sp(x, 15, WIN[4]); sp(x - 1, 15, WIN[2]); sp(x + 1, 15, WIN[2]); }
          sp(x, 33, COB[3]); sp(x, 34, COB[1]);
        }
      }

      const FW = 160, far = new Int16Array(FW);
      for (let x = 0; x < FW; x++) far[x] = Math.round(3 + 8 * K.hash((x / 7) | 0, 5, seed));

      // Tram cars layout
      const L1 = tramK === 'Double' ? 21 : 34, FRONT = tramK === 'Double' ? 45 : 42;
      const carList = [{ x0: FRONT - L1 + 1, len: L1, cab: true }];
      if (tramK === 'Double') carList.push({ x0: FRONT - L1 + 1 - 2 - 21, len: 21, cab: false });
      for (const c of carList) {
        c.doors = c.cab ? [c.len - 9] : [3];
        if (c.len > 30) c.doors.push(5);
        c.pax = []; for (let k = 0; k < 8; k++) c.pax.push(R() < 0.55 ? (R() < 0.35 ? 2 : 1) : 0);
        c.upPax = []; for (let k = 0; k < 8; k++) c.upPax.push(R() < 0.5 ? 1 : 0);
      }
      const panto = carList[0].x0 + Math.round(carList[0].len * 0.45), number = String(R.int(1, 39)), fleetNo = String(R.int(101, 899));
      const VMAX = 6.8, BRAKE = 2.4, DWELL = 5.5, GO = 2.2;
      let W = R.range(0, SW), phase = 'cruise', left = 4.5, v = VMAX, bell = -9, flash = -9, doorOpen = 0, ev = 1, beamTilt = 0;
      const sparks = [], stops = [];
      const spark = (k, x, y) => {
        for (let q = 0; q < k && sparks.length < 70; q++) {
          const h1 = K.hash(ev, q * 3, seed), h2 = K.hash(ev, q * 3 + 1, seed), h3 = K.hash(ev, q * 3 + 2, seed);
          sparks.push({ x, y, vx: (h1 - 0.5) * 12 - v * 0.3, vy: -5 + h2 * 7, age: 0, life: 0.3 + h3 * 0.4 });
        }
        ev++;
      };
      const drops = Array.from({ length: weather === 'Rain' ? 42 : snowy ? 32 : 0 }, () => ({ x: R.range(0, 1), y: R.range(0, 1), sp: R.range(0.75, 1.25), ph: R.range(0, TAU) }));
      const MAN = K.spr(['.uuu.', 'uuuuu', '..h..', '.hh..', '.kkk.', '.kkk.', '.kkk.', '.k.k.', '.k.k.']);
      const MAN2 = K.spr(['.....', '.....', '..h..', '.hh..', '.kkk.', '.kkk.', '.kkk.', '.k.k.', '.k.k.']);
      const doorX = () => carList[0].x0 + carList[0].doors[0];
      const refT = new Uint32Array(n), refS = new Uint32Array(n), refL = new Uint32Array(n);
      const sxTab = new Int16Array(n), flickOff = new Uint8Array(shops.length);
      const tailTab = new Float32Array(n);
      for (let x = 0; x < n; x++) tailTab[x] = (weather === 'Rain' ? 13 : 9) * (0.7 + 0.3 * K.hash(x, 3, seed));
      const TS = [sat(shade(WIN[3], 0.7), 1.25), sat(shade(WIN[2], 0.55), 1.3), shade(WIN[1], 0.42)];
      const STAR_C = hx('#e8e4ff'), FAR_WIN = mix(WIN[0], FAC[1], 0.5), WIRE_C = hx('#2a2a48');
      const TAIL_RED = hx('#e83a3a'), PM = hx('#6a6488'), PM_HI = hx('#8a84a8'), STOP_C = hx('#c8c4d8'), SKIN_M = hx('#c89070');
      const RAIL_LIT = mix(COB[4], WIN[3], 0.35), RAIL_DIM = mix(COB[2], COB[3], 0.5);

      return (t, dtIn) => {
        const dt = Math.min(dtIn || 1 / 12, 0.1);
        for (const tp of g.input.taps()) {
          const tx = tp.x * n, ty = tp.y * n;
          bell = t; flash = t; spark(16, panto, WIRE + 1);
          if (phase === 'dwell') { phase = 'go'; left = GO; }
          else if (ty > RAIL - 5 && tx > doorX() && stops.length < 2) {
            stops.push({ wx: W + VMAX * 1.4 + doorX() + 8, man: true, walk: 0 });
            phase = 'brake'; left = 1.6;
          } else {
            spark(8, tx, Math.min(ty, RAIL - 2));
          }
        }
        const hold = g.input.down && g.input.inside;
        if (hold) {
          const targetV = clamp((g.input.x - 0.18) * 16, 0, 14);
          v += (targetV - v) * Math.min(1, dt * 6);
          beamTilt = clamp((g.input.y - 0.5) * 4, -2, 2);
          if (v > 9 && K.hash(t * 12 | 0, 4, seed) < 0.35) spark(2, panto, WIRE + 1);
        } else {
          beamTilt *= Math.max(0, 1 - dt * 4);
          left -= dt;
          if (phase === 'cruise' && left <= 0) { phase = 'brake'; left = BRAKE; stops.push({ wx: W + VMAX * BRAKE / 2 + doorX() + 12, man: true, walk: 0 }); }
          else if (phase === 'brake' && left <= 0) { phase = 'dwell'; left = DWELL; }
          else if (phase === 'dwell' && left <= 0) { phase = 'go'; left = GO; bell = t; flash = t; spark(10, panto, WIRE + 1); }
          else if (phase === 'go' && left <= 0) { phase = 'cruise'; left = 9 + K.hash(ev++, 8, seed) * 4; }
          v = phase === 'cruise' ? VMAX : phase === 'brake' ? VMAX * Math.max(0, left / BRAKE) : phase === 'dwell' ? 0 : VMAX * (1 - Math.max(0, left / GO));
        }
        W += v * dt;
        doorOpen = clamp(doorOpen + (phase === 'dwell' && left > 0.8 && !hold ? dt : -dt) * 4, 0, 1);
        if (v > 1 && K.hash(t * 12 | 0, 11, seed) < (phase === 'go' ? 0.35 : 0.12)) { spark(3, panto, WIRE + 1); if (K.hash(t * 12 | 0, 12, seed) < 0.4) flash = t; }

        // Sky & far skyline
        d.set(skyBuf);
        if (!wet && !snowy) stars(g, 13, t, 28, seed, STAR_C);
        if (distK === 'Downtown' || distK === 'Market Row') {
          for (let x = 0; x < n; x++) {
            const fx = ((Math.floor(x + W * 0.3) % FW) + FW) % FW;
            for (let y = far[fx]; y < 18; y++) d[y * n + x] = (fx % 7 > 1 && (y - far[fx]) % 3 === 1 && K.hash(fx, y, seed + 1) > 0.93) ? FAR_WIN : FAC[1];
          }
        }
        // Scrolling district strip (row-major & per-shop flicker cached once per frame)
        const off = W * 0.8, tb7 = (t * 7) | 0;
        for (let idx = 0; idx < shops.length; idx++) flickOff[idx] = (shops[idx].flick && K.hash(idx + 1, tb7, seed) < 0.18) ? 1 : 0;
        for (let x = 0; x < n; x++) sxTab[x] = ((Math.floor(x + off) % SW) + SW) % SW;
        for (let y = 0; y < RAIL; y++) {
          const row = y * n, srow = y * SW;
          for (let x = 0; x < n; x++) {
            const si = srow + sxTab[x], c = strip[si];
            if (!c) continue;
            const id = signId[si];
            d[row + x] = id && flickOff[id - 1] ? NE[1] : c;
          }
        }
        // Market Row festive overhead string bulbs!
        if (distK === 'Market Row') {
          for (let x = 0; x < n; x++) {
            const gx = ((x + Math.floor(off)) % 16 + 16) % 16;
            const sag = Math.round(Math.sin(gx * Math.PI / 16) * 2.5);
            const gy = WIRE - 4 + sag;
            if (gy >= 1 && gy < RAIL) {
              put(g, x, gy, INK);
              if (gx % 4 === 2) { put(g, x, gy + 1, (gx & 4) ? WIN[4] : NE[3]); blend(g, x, gy + 2, (gx & 4) ? WIN[2] : NE[2], 0.45); }
            }
          }
        }
        // Streetlamp poles & overhead wire
        refL.fill(0);
        const lampA = weather === 'Fog' ? 0.34 : 0.2;
        for (let k = Math.floor((W - 60) / 44); k * 44 - W < n + 4; k++) {
          const px = Math.round(k * 44 - W + 30);
          if (px < -6 || px > n + 6) continue;
          for (let y = Math.max(1, WIRE - 2); y < RAIL; y++) { put(g, px, y, INK); put(g, px + 1, y, y & 1 ? FAC[2] : INK); }
          rect(g, px + 2, 13, 3, 1, INK); rect(g, px + 3, 14, 2, 1, LAMP);
          for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
            const r2 = dx * dx + dy * dy;
            if (r2 < 8) blend(g, px + 3 + dx, 14 + dy, WIN[2], (1 - r2 / 8) * lampA);
          }
          if (px + 3 >= 0 && px + 3 < n) refL[px + 3] = WIN[1];
          if (px + 4 >= 0 && px + 4 < n) refL[px + 4] = WIN[1];
        }
        for (let x = 0; x < n; x++) {
          const wx = Math.floor(x + W);
          put(g, x, WIRE, ((wx % 9) + 9) % 9 === 0 ? FAC[4] : WIRE_C);
          if (WIRE > 3) { put(g, x, WIRE - 2, INK); if (((wx % 6) + 6) % 6 === 0) put(g, x, WIRE - 1, INK); }
        }

        // The Tram (Classic / Double / Double-Decker / Open-Air)
        const lean = phase === 'brake' ? 1 : phase === 'go' ? -1 : 0;
        const isOpen = tramK === 'Open-Air';
        for (const c of carList) {
          const { x0, len } = c, d0 = c.doors[0], d1 = c.doors.length > 1 ? c.doors[1] : -99;
          for (let q = 0; q < len; q++) {
            const x = x0 + q; if (x < 0 || x >= n) continue;
            const endD = Math.min(q, len - 1 - q), front = c.cab && q >= len - 3, rear = q <= 2 && (c.cab ? carList.length === 1 : true);
            const doorQ = (q >= d0 && q < d0 + 4) ? d0 : (q >= d1 && q < d1 + 4) ? d1 : -1;
            const door = !isOpen && doorQ >= 0, pillar = !door && (q - 3) % 5 === 0;
            for (let y = ROOF; y <= 34; y++) {
              let col = 0;
              if (y === ROOF) col = endD >= 2 ? (snowy ? SNOW_C : LB[1]) : 0;
              else if (y === ROOF + 1) col = endD >= 1 ? (endD >= 3 ? LB[2] : LB[1]) : 0;
              else if (isDD && y >= 12 && y <= 16) {
                // Upper deck of Double-Decker!
                if (endD < 2 || pillar) col = LA[1];
                else {
                  const wi = Math.floor((q - 3) / 5), within = (q - 3) % 5;
                  col = y === 12 ? WIN[5] : y === 16 ? WIN[2] : WIN[4];
                  if (c.upPax[wi % c.upPax.length] && y >= 14 && within >= 2 && within <= 3) col = SIL;
                }
              } else if (y === 17) col = LB[2];
              else if (y >= 18 && y <= 24) {
                if (front || (rear && q <= 1)) {
                  const cab = front && q === len - 1 ? (y === 18 || y === 24 ? LA[1] : WIN[1]) : WIN[2];
                  col = (front && q === len - 2 && y >= 20 && y <= 23 && (y > 20 || lean >= 0)) ? SIL : (y === 18 ? WIN[3] : cab);
                } else if (pillar || endD < 2) col = isOpen ? LB[2] : LA[1];
                else if (door) col = doorOpen > 0.5 ? WIN[4] : (q === doorQ + 1 || q === doorQ + 2) && doorOpen > 0.1 ? WIN[4] : (q === doorQ + 1 ? LA[1] : y === 18 ? WIN[4] : WIN[3]);
                else {
                  const wi = Math.floor((q - 3) / 5), within = (q - 3) % 5, kind = c.pax[wi % c.pax.length];
                  col = y === 18 ? WIN[5] : y === 24 ? WIN[2] : X.dith4(x, y) < 0.3 && y > 21 ? WIN[3] : WIN[4];
                  if (isOpen && y === 18 && within === 2) col = WIN[5];
                  const hx0 = 2 + lean + (K.hash(wi, (t * 0.3) | 0, seed) > 0.8 ? 1 : 0);
                  if (kind === 1 && ((y >= 21 && y <= 22 && within >= hx0 && within <= hx0 + 1) || (y >= 23 && within >= 1 && within <= 4))) col = SIL;
                  if (kind === 2 && ((y >= 19 && y <= 20 && within >= hx0 && within <= hx0 + 1) || (y >= 21 && within >= hx0 - 1 && within <= hx0 + 2))) col = SIL;
                  if (wet && !isOpen && K.hash(x, Math.floor(y - t * 2 + x * 3), seed) > 0.93) col = mix(col, LA[1], 0.4);
                }
              } else if (y === 25) col = isOpen ? WIN[2] : LB[2];
              else if (y <= 31) {
                if (isOpen && !pillar && endD >= 3 && y < 29) col = y === 26 ? WIN[2] : LB[1];
                else if (door && !(doorOpen > 0.5)) col = y === 26 ? LA[2] : LA[1];
                else if (door) col = y > 29 ? WIN[1] : WIN[2];
                else col = y === 26 ? LA[3] : y === 31 || endD < 1 ? LA[0] : y === 27 ? LA[2] : LA[1];
              } else if (y === 32) col = endD >= 1 ? LB[1] : 0;
              else col = endD >= 3 ? INK : 0;
              if (col) d[y * n + x] = col;
            }
          }
          for (const wq of [3, len - 7]) for (let k = 0; k < 4; k++) { put(g, x0 + wq + k, 33, k === 1 + ((W * 2 | 0) & 1) ? FAC[3] : INK); put(g, x0 + wq + k, 34, INK); }
          if (!isOpen) text3((x, y) => put(g, x, y, LB[3]), c.cab ? fleetNo : String(+fleetNo + 1), x0 + Math.round(len / 2) - 6, 27);
          if (c.cab) { rect(g, x0 + len - 2, 28, 2, 2, WIN[5]); rect(g, x0 + len - 7, 17, 5, 1, WIN[4]); }
          if (!c.cab || carList.length === 1) rect(g, x0, 28, 1, 2, TAIL_RED);
        }
        if (carList.length > 1) { const bx = carList[1].x0 + carList[1].len; for (let y = 18; y <= 31; y++) for (let x = bx; x < bx + 2; x++) put(g, x, y, y & 1 ? INK : LB[0]); }

        // Pantograph
        X.line(g, panto - 3, ROOF - 1, panto + 1, WIRE + 1, PM); X.line(g, panto + 1, WIRE + 1, panto - 1, WIRE, PM);
        rect(g, panto - 3, WIRE + 1, 4, 1, PM_HI); rect(g, panto - 5, ROOF - 1, 4, 1, INK);

        // Rare Find Tier 1: Brass Headlamp, gilded roof trim & twinkling star-flare
        if (rf.tier === 1) {
          const br0 = hx('#a46c18'), br1 = hx('#eab438'), br2 = hx('#fff2a6');
          const c0 = carList[0], fx = c0.x0 + c0.len;
          for (let q = 3; q < c0.len - 3; q += 2) put(g, c0.x0 + q, ROOF + 1, q % 4 === 3 ? br2 : br1);
          rect(g, fx - 3, 27, 3, 4, br0); rect(g, fx - 2, 28, 2, 2, br2);
          if (((t * 5) | 0) % 2 === 0) { put(g, fx, 28, WHITE); put(g, fx - 1, 27, br2); put(g, fx - 1, 30, br2); }
          rect(g, fx - 7, 16, 5, 2, br1); put(g, fx - 6, 16, br2);
        }
        // Rare Find Tier 2: Secret Rooftop Cat watching the sparks behind the pantograph!
        if (rf.tier === 2) {
          const cx = carList[0].x0 + Math.min(carList[0].len - 7, Math.max(5, Math.round(carList[0].len * 0.72)));
          const cy = ROOF - 1;
          const cHi = mix(rfCatCol, WHITE, 0.32), blink = ((t * 0.6) % 3.8) > 3.5;
          const tailUp = Math.sin(t * 3.8) > 0 ? -1 : 0;
          // Curled cat body on roof
          rect(g, cx - 2, cy - 1, 4, 2, rfCatCol); put(g, cx - 1, cy - 1, cHi);
          // Perked head & ears facing forward
          rect(g, cx + 1, cy - 3, 3, 2, rfCatCol);
          put(g, cx + 1, cy - 4, rfCatCol); put(g, cx + 3, cy - 4, rfCatCol);
          // Bright amber eyes blinking
          if (!blink) { put(g, cx + 2, cy - 3, hx('#ffd84a')); put(g, cx + 3, cy - 3, hx('#ffd84a')); }
          // Swishing tail behind
          put(g, cx - 3, cy - 1, rfCatCol); put(g, cx - 4, cy - 2 + tailUp, cHi);
        }

        // Reflections & Street surface
        const tx0 = carList[carList.length - 1].x0, hxF = carList[0].x0 + carList[0].len;
        for (let x = 0; x < n; x++) {
          let tc = 0, sc = 0;
          if (x >= tx0 && x < hxF) {
            for (let y = 19; y <= 23; y++) { const c = d[y * n + x]; if ((c & 255) > 190) { tc = c; break; } }
          }
          const sxs = sxTab[x];
          for (let y = 2; y <= 6 && !sc; y++) if (signId[y * SW + sxs]) sc = NE[2];
          refT[x] = tc; refS[x] = sc;
        }
        for (let y = RAIL; y < n; y++) {
          const k = y - RAIL, base = k < 3 ? COB[2] : COB[1], wob = wet && k > 6 ? Math.round(Math.sin(y * 1.7 + t * 3) * 0.55) : 0;
          const gap = wet && (y * 5 + Math.floor(t * 4)) % 7 === 0, row = y * n;
          for (let x = 0; x < n; x++) {
            const sx = clamp(x + wob, 0, n - 1);
            let c = base;
            if (snowy) {
              c = k < 2 ? COB[1] : k > 5 ? COB[4] : COB[3];
              if (refT[x] && k >= 1 && k < 7) c = mix(c, WIN[3], (1 - k / 7) * 0.42);
              else if (refS[x] && k >= 5 && k < 10) c = mix(c, NE[2], 0.2);
            } else if (wet && !gap) {
              if (refS[sx] && (sx & 1) && k >= 7 && k < 14 && !(k % 3 === 2)) c = k < 10 ? NE[1] : NE[0];
              if (refL[sx] && k >= 2 && k < 12) c = k < 6 ? shade(refL[sx], 0.7) : shade(refL[sx], 0.45);
              if (refT[sx] && k >= 1) {
                const inner = sx > 0 && sx < n - 1 && refT[sx - 1] && refT[sx + 1], tail = tailTab[sx];
                if (k < 3) c = TS[0]; else if (k < 8 && inner) c = TS[1]; else if (k < tail && inner && (k & 1)) c = TS[2];
              }
            } else if (!wet && refT[x] && k >= 1 && k < 3) c = mix(base, refT[x], 0.22);
            d[row + x] = c;
          }
        }
        for (const ry of [RAIL, RAIL + 3]) for (let x = 0; x < n; x++) put(g, x, ry, refT[x] ? RAIL_LIT : ry === RAIL ? COB[3] : RAIL_DIM);

        // Headlamp beam in air + cone on street (stronger in Fog!)
        const fogK = weather === 'Fog' ? 1.55 : 1;
        for (let y = 24; y < RAIL; y++) for (let x = hxF; x < n; x++) {
          const dx = x - hxF, dyB = y - (28.5 + beamTilt * (dx / 10));
          if (Math.abs(dyB) < 1 + dx * 0.34 && dx < 12) { const i = y * n + x; d[i] = mix(d[i], WIN[4], (dx < 5 ? 0.22 : 0.12) * fogK); }
        }
        for (let y = RAIL + 1; y < n; y++) {
          const k = y - RAIL, xa = hxF - 3 + k * 0.4, xb = hxF + 3 + k * 1.3;
          for (let x = Math.max(0, Math.ceil(xa)); x < Math.min(n, xb); x++) {
            const i = y * n + x, e = (x - xa) / (xb - xa), r = k / (n - RAIL);
            const a = (e < 0.18 || e > 0.82 ? 0.14 : 0.28) * (r < 0.45 ? 1 : 0.65) * (wet ? 1.15 : 0.85);
            d[i] = mix(d[i], WIN[3], a);
          }
        }
        // Subtle drifting fog band in Fog weather
        if (weather === 'Fog') {
          for (let y = RAIL - 3; y < RAIL + 5; y++) {
            const a = y === RAIL ? 0.14 : 0.08;
            for (let x = 0; x < n; x++) if (((x + (t * 2 | 0) + y * 3) & 3) < 2) d[y * n + x] = mix(d[y * n + x], SKY[4], a);
          }
        }

        // Waiting stops & boarding passengers
        for (let k = stops.length - 1; k >= 0; k--) {
          const st = stops[k], x = Math.round(st.wx - W);
          if (x < -10) { stops.splice(k, 1); continue; }
          if (x > n + 6) continue;
          for (let y = 32; y < 42; y++) put(g, x, y, INK); rect(g, x - 1, 30, 3, 3, hx('#c8c4d8')); rect(g, x - 1, 31, 3, 1, NE[2]);
          if (st.man) {
            if (phase === 'dwell' && doorOpen > 0.6) st.walk += dt * 2.5;
            const mx = x - 3 - st.walk;
            if (mx <= doorX() + 1) { st.man = false; const idx = carList[0].pax.indexOf(0); carList[0].pax[idx >= 0 ? idx : 0] = 1; continue; }
            K.blit(g, weather === 'Rain' ? MAN : MAN2, mx - 2, 33, (ch, q, r) => ch === 117 ? (r === 0 ? NE[3] : NE[2]) : ch === 104 ? hx('#c89070') : q === 1 && r > 3 ? WIN[1] : FAC[4], false);
          }
        }
        // Wire sparks & bell rings
        if (t - flash < 0.18) { const fx = panto - 1, fy = WIRE + 1; put(g, fx, fy, SPK[3]); put(g, fx - 1, fy, SPK[2]); put(g, fx + 1, fy, SPK[2]); put(g, fx, fy - 1, SPK[2]); put(g, fx - 2, fy - 1, SPK[1]); put(g, fx + 2, fy + 1, SPK[1]); }
        for (let k = sparks.length - 1; k >= 0; k--) {
          const p = sparks[k]; p.age += dt; p.vy += 30 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
          if (p.age > p.life || p.y >= RAIL) { sparks.splice(k, 1); continue; }
          const a = p.age / p.life; put(g, p.x, p.y, SPK[a < 0.2 ? 3 : a < 0.45 ? 2 : a < 0.75 ? 1 : 0]);
        }
        if (t - bell < 0.75 && ((t - bell) * 8 | 0) % 2 === 0) { const bx = hxF + 1, by = ROOF + 1; put(g, bx, by - 1, WIN[5]); put(g, bx + 1, by - 2, WIN[5]); put(g, bx + 1, by, WIN[5]); put(g, bx + 3, by - 3, WIN[4]); put(g, bx + 3, by + 1, WIN[4]); put(g, bx + 4, by - 1, WIN[4]); }

        // Rain or Snow
        for (const r of drops) {
          if (weather === 'Rain') {
            const y = ((r.y * n + t * 30 * r.sp) % (n + 4)) - 2, x = (((r.x * n * 1.4 - t * (4 + v * 0.8) - y * 0.25) % n) + n) % n;
            for (let q = 0; q < 2; q++) { const yy = Math.round(y + q), xx = Math.round(x + q * 0.25); if (yy < 0 || yy >= n) continue; const i = yy * n + (xx | 0); d[i] = mix(d[i], (d[i] & 255) > 150 ? WHITE : RAIN_C, q ? 0.48 : 0.28); }
          } else {
            const y = (r.y * n + t * 4.5 * r.sp) % n, x = (((r.x * n - t * (1.2 + v * 0.3) + Math.sin(t + r.ph) * 1.5) % n) + n) % n;
            put(g, x, y, r.sp > 1.05 ? SNOW_C : COB[4]);
          }
        }
        if (weather === 'Rain') for (let k = 0; k < 5; k++) {
          const x = Math.floor(K.hash(k, (t * 6) | 0, seed) * n), y = RAIL + 2 + Math.floor(K.hash(k, ((t * 6) | 0) + 7, seed) * (n - RAIL - 2)), c = mix(COB[4], RAIN_C, 0.3);
          put(g, x, y, c); put(g, x - 1, y - 1, c); put(g, x + 1, y - 1, c);
        }
      };
    },
  });

  // ------------------------------------------------------------------ Night Stall
  const AWN = {
    Red: ['#3a0c12', '#6e1420', '#a82430', '#d8443e'],
    Indigo: ['#0e1236', '#1a2058', '#2c3684', '#4a56b0'],
    Green: ['#0a2418', '#123c26', '#1e5e36', '#2e8248'],
    Ochre: ['#3a2008', '#6a3c10', '#a46418', '#d4922a'],
    Plum: ['#2a0c26', '#501846', '#7c286a', '#ac4692'],
  };

  function makeStallSampan(R, LR, g) {
    const { n, d } = g, H = a => a.map(hx), seed = LR.int(1, 999);
    const lanK = T(g, 'Lantern', wpick(LR, [['Vermilion', 42], ['Golden Silk', 32], ['Lotus Pink', 26]]));
    const watK = T(g, 'Water', wpick(LR, [['Calm Canal', 40], ['Moonlit Bay', 34], ['Misty River', 26]]));
    const canK = T(g, 'Canopy', wpick(LR, [['Bamboo Arch', 42], ['Festive String', 34], ['Tasseled Silk', 24]]));
    const LAN = {
      Vermilion: ['#4a0e16', '#941c1c', '#d84220', '#ff8034', '#ffd078'],
      'Golden Silk': ['#3a1e0c', '#7c4212', '#c8781c', '#f8b43c', '#ffeca0'],
      'Lotus Pink': ['#3c0e24', '#841e4c', '#ce3c78', '#ff78a8', '#ffd0e2'],
    }[lanK].map(hx);
    const SKY = {
      'Calm Canal': ['#050818', '#0a102a', '#121a3e', '#1c2650'],
      'Moonlit Bay': ['#060e20', '#0c1b36', '#142a4e', '#1f3b66'],
      'Misty River': ['#08121c', '#10202e', '#1a3242', '#284658'],
    }[watK].map(hx);
    const WAT = {
      'Calm Canal': ['#040712', '#080e22', '#0e1734'],
      'Moonlit Bay': ['#050b18', '#0a162c', '#122444'],
      'Misty River': ['#060e16', '#0d1b28', '#162c3e'],
    }[watK].map(hx);
    const WOOD = H(['#1e100c', '#361c12', '#56301c', '#824c28', '#bc783e']);
    const BAM = H(['#3a2614', '#684622', '#9a6c34', '#cc9850', '#ecc278']);
    const IN = H(['#482016', '#843e1c', '#c86a24', '#f8aa44', '#ffe498', '#fff8d8']);
    const STEAM = H(['#5a6c94', '#92a8ce', '#ccdcf4']);
    const WH = 35;

    const skyBuf = new Uint32Array(WH * n), SB = { n, d: skyBuf };
    K.bands(SB, 0, WH, SKY);
    if (watK === 'Moonlit Bay') {
      K.glow(SB, 41, 7, 7, hx('#c8d8f8'), 3, 0.25);
      K.ell(SB, 41, 7, 2.8, 2.8, hx('#e6e8d8'));
    }
    // Distant canal skyline silhouette
    for (let x = 0; x < n; x++) {
      const h = 5 + Math.floor(K.hash((x / 6) | 0, 3, seed) * 9);
      for (let y = WH - h; y < WH; y++) {
        const lit = (x % 3 === 1) && (y % 3 === 1) && K.hash(x, y, seed + 1) > 0.85;
        skyBuf[y * n + x] = lit ? IN[3] : SKY[0];
      }
    }
    const lotuses = Array.from({ length: 4 }, (_, k) => ({ x: 4 + k * 13, y: WH + 4 + (k % 3) * 3, ph: k * 1.7 }));
    let lid = -9, swing = 0.2, swingV = 0, wind = 0;

    return (t, dtIn) => {
      const dt = Math.min(dtIn || 1 / 12, 0.1);
      for (const tp of g.input.taps()) { lid = t; swingV += 2.2; void tp; }
      const hold = g.input.down && g.input.inside;
      wind += ((hold ? clamp((g.input.x - 0.5) * 2.4, -1.2, 1.2) : 0) - wind) * Math.min(1, dt * 5);
      swingV += (-swing * 5 - swingV * 0.65 + Math.sin(t * 0.9) * 0.6 + wind * 2.2) * dt; swing += swingV * dt;
      const bob = Math.round(Math.sin(t * 1.6) * 0.8);
      const la = t - lid, lidUp = la >= 0 && la < 2.2 ? Math.round(Math.sin(Math.min(1, la / 2.2) * Math.PI) * 4) : 0;

      d.set(skyBuf);
      stars(g, 20, t, 28, seed, hx('#e8e8ff'));
      // Wooden dock pier on the left with a seated diner
      rect(g, 0, WH - 2, 10, 2, WOOD[2]); rect(g, 0, WH - 3, 10, 1, WOOD[4]);
      for (let y = WH; y < n; y++) { put(g, 2, y, WOOD[0]); put(g, 8, y, WOOD[0]); }
      // Diner silhouette on dock facing the sampan
      rect(g, 4, 24, 3, 3, hx('#181020')); rect(g, 3, 27, 5, 5, hx('#181020')); put(g, 6, 24, IN[4]); put(g, 7, 27, IN[3]);

      // Floating Sampan boat (x 10..44) bobbing gently on water
      const bx = 11, bw = 32, deckY = 30 + bob;
      // Glowing interior cabin under arched bamboo canopy
      for (let y = 17 + bob; y < deckY; y++) for (let x = bx + 4; x < bx + bw - 4; x++) {
        const rr = Math.hypot(x - (bx + 16), (y - (21 + bob)) * 1.2);
        d[y * n + x] = rr < 4 ? IN[5] : rr < 8 ? IN[4] : rr < 12 ? IN[3] : IN[2];
      }
      // Cook silhouette/figure & steaming noodle pot
      rect(g, bx + 18, 19 + bob, 4, 2, hx('#f4ece0')); rect(g, bx + 18, 21 + bob, 4, 3, hx('#e4a474'));
      rect(g, bx + 17, 24 + bob, 6, 6, hx('#d8ccb6'));
      rect(g, bx + 10, 25 + bob, 6, 5, hx('#7c6e78')); rect(g, bx + 10, 24 + bob - lidUp, 6, 1, hx('#c2b0a8'));
      // Curved bamboo roof canopy
      for (let q = 0; q < bw - 2; q++) {
        const u = (q / (bw - 3)) * 2 - 1, arch = Math.round(u * u * 3.5);
        const rx = bx + 1 + q, ry = 13 + bob + arch;
        for (let k = 0; k < 4; k++) put(g, rx, ry + k, canK === 'Tasseled Silk' ? LAN[k === 0 ? 1 : 2] : BAM[k === 0 ? 4 : k === 1 ? 3 : 2]);
        if (canK === 'Tasseled Silk' && (q & 1) === 0) put(g, rx, ry + 4, LAN[3]);
      }
      // Curved wooden sampan hull with upturned prow & stern
      for (let q = 0; q < bw; q++) {
        const u = (q / (bw - 1)) * 2 - 1, rise = Math.round(Math.max(0, u * u - 0.5) * 7);
        const x = bx + q, y0 = deckY - rise;
        for (let y = y0; y <= WH + 1; y++) put(g, x, y, y === y0 ? WOOD[4] : y === y0 + 1 ? WOOD[3] : y > WH - 1 ? WOOD[0] : WOOD[1]);
      }
      // Hanging paper lantern(s)
      const lanXs = canK === 'Festive String' ? [bx + 6, bx + 13, bx + 19, bx + 26] : [bx + 3, bx + bw - 4];
      for (let i = 0; i < lanXs.length; i++) {
        const ax = lanXs[i], lx = Math.round(ax + Math.sin(swing + i * 0.5) * 1.5), ly = 19 + bob + (canK === 'Festive String' ? 1 : 0);
        put(g, ax, ly - 3, WOOD[0]);
        K.ell(g, lx, ly, canK === 'Festive String' ? 1.5 : 2.2, canK === 'Festive String' ? 1.9 : 2.8, (x, y, nx, ny) => nx * nx + ny * ny < 0.25 ? LAN[4] : LAN[2]);
      }
      // Rising steam curls
      for (let w = 0; w < (lidUp ? 3 : 2); w++) {
        for (let k = 0; k < 14 + lidUp * 2; k++) {
          const sy = 23 + bob - lidUp - k, sx = bx + 12 + w * 2 + Math.sin(k * 0.35 - t * 2 + w) * 1.3 + k * wind * 0.45;
          if (sy >= 0) blend(g, sx, sy, STEAM[k < 5 ? 2 : k < 10 ? 1 : 0], 0.8);
        }
      }
      // Canal water with shimmering reflections of the sampan & lanterns + drifting lotus candles
      for (let y = WH; y < n; y++) {
        const k = y - WH, row = y * n, baseW = WAT[k < 4 ? 2 : k < 9 ? 1 : 0];
        const wob = Math.round(Math.sin(k * 1.4 + t * 2.6) * 0.9);
        for (let x = 0; x < n; x++) {
          let c = baseW;
          const sx = clamp(x + wob, 0, n - 1), my = WH - 2 - Math.round(k * 1.1);
          if (my >= 14 && (k & 1) === 0) {
            const mc = d[my * n + sx];
            if ((mc & 255) > 170) c = mix(baseW, mc, 0.58 - k * 0.025);
          }
          d[row + x] = c;
        }
      }
      for (const lt of lotuses) {
        const lx = ((lt.x + t * (1.2 + wind * 2)) % n + n) % n;
        put(g, lx, lt.y, LAN[4]); put(g, lx - 1, lt.y, LAN[2]); put(g, lx + 1, lt.y, LAN[2]);
        blend(g, lx, lt.y + 1, LAN[3], 0.5);
      }
    };
  }

  function makeStallMecha(R, LR, g) {
    const { n, d } = g, H = a => a.map(hx), seed = LR.int(1, 999);
    const armK = T(g, 'Armor', wpick(LR, [['Gunmetal Tungsten', 38], ['Titanium Cobalt', 32], ['Obsidian Forge', 30]]));
    const unitK = T(g, 'Unit', wpick(LR, [['Heavy Mech-Chef', 38], ['Servo Gantry', 32], ['Armored Pilot', 30]]));
    const bayK = T(g, 'Bay', wpick(LR, [['Blast Canopy', 38], ['Mecha Dock', 32], ['Vent Stacks', 30]]));
    const STEEL = {
      'Gunmetal Tungsten': H(['#0a0d16', '#151b2b', '#242e44', '#3d4d6c', '#687ea4', '#bccce6']),
      'Titanium Cobalt': H(['#080e1c', '#122038', '#20385e', '#3a5e8e', '#6c98c8', '#cae6ff']),
      'Obsidian Forge': H(['#0d0a16', '#1a1526', '#2e263e', '#4c405c', '#7c6c88', '#ccc0d4']),
    }[armK];
    const TUNG = {
      'Gunmetal Tungsten': H(['#3e180c', '#8c3a14', '#dc7622', '#ffbc48', '#ffea98', '#fffce8']),
      'Titanium Cobalt': H(['#122444', '#22589c', '#42a4e8', '#8ce4ff', '#d8f6ff', '#ffffff']),
      'Obsidian Forge': H(['#420e10', '#9c2214', '#e8581c', '#ff9e34', '#ffe082', '#fff8dc']),
    }[armK];
    const ACC = hx(armK === 'Titanium Cobalt' ? '#ff9c38' : '#44d4f8');
    const GR = 40, CT = 28, cx0 = 8, CW = 36;

    // Precompute dark industrial hangar bay + bolted chamfered gunmetal mecha-steel stall
    const base = new Uint32Array(n * n), B = { n, d: base };
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      if (y < GR) {
        const rib = (x % 10 === 0 || x % 10 === 1) ? 1 : 0;
        const seam = y % 9 === 0 ? 1 : 0;
        base[y * n + x] = seam ? STEEL[0] : rib ? STEEL[2] : STEEL[1];
      } else {
        // Slatted steel hangar floor grating
        base[y * n + x] = y === GR ? STEEL[4] : ((y - GR) % 2 === 0 || (x % 6 === 0)) ? STEEL[0] : STEEL[1];
      }
    }
    // Hangar bay background variant
    if (bayK === 'Mecha Dock') {
      // Looming giant armored mecha leg / docking gantry silhouette on left with bright tungsten rim!
      for (let y = 0; y < GR; y++) {
        const w = y < 14 ? 7 : y < 22 ? 9 : 6;
        for (let x = 0; x < w; x++) base[y * n + x] = x === w - 1 ? TUNG[3] : x === w - 2 ? STEEL[3] : STEEL[0];
      }
      // Illuminated bay telemetry pips
      rect(B, 2, 6, 3, 1, ACC); rect(B, 2, 16, 4, 2, TUNG[4]); rect(B, 2, 26, 3, 1, ACC);
    } else if (bayK === 'Vent Stacks') {
      // Twin heavy bolted armored exhaust chimneys rising above the blast canopy
      for (const vx of [cx0 + 4, cx0 + CW - 9]) {
        rect(B, vx, 0, 5, 8, STEEL[2]); rect(B, vx, 0, 1, 8, STEEL[5]); rect(B, vx + 4, 0, 1, 8, STEEL[0]);
        rect(B, vx - 1, 3, 7, 2, STEEL[3]); put(B, vx, 3, TUNG[4]); put(B, vx + 4, 3, STEEL[0]);
        rect(B, vx + 1, 5, 3, 1, ACC);
      }
    } else {
      // Hangar overhead catwalk & recessed industrial ceiling strip lamps cleanly above canopy
      rect(B, 0, 3, n, 1, STEEL[3]); rect(B, 0, 4, n, 1, STEEL[0]);
      rect(B, 2, 1, 5, 1, TUNG[4]); rect(B, n - 7, 1, 5, 1, TUNG[4]);
    }
    // Subtle tungsten light spill onto hangar walls around the armored stall
    K.glow(B, cx0 + CW / 2, 20, 22, TUNG[1], 4, 0.36);

    // Blazing tungsten-lit armored galley interior
    for (let y = 13; y < CT; y++) for (let x = cx0 + 2; x < cx0 + CW - 2; x++) {
      const r = Math.hypot((x - (cx0 + 16)) * 0.85, (y - 18) * 1.25);
      base[y * n + x] = r < 4.5 ? TUNG[5] : r < 9.5 ? TUNG[4] : r < 14.5 ? TUNG[3] : r < 20 ? TUNG[2] : TUNG[1];
    }
    // Overhead armored tungsten light bar
    rect(B, cx0 + 4, 13, CW - 8, 1, TUNG[5]);

    // Heavy chamfered gunmetal blast-shield canopy (45-degree clipped armor corners + bolts!)
    for (let y = 7; y <= 12; y++) {
      const cut = y === 7 ? 2 : y === 8 ? 1 : 0;
      const xa = cx0 - 2 + cut, xb = cx0 + CW + 2 - cut;
      for (let x = xa; x < xb; x++) {
        let c = STEEL[2];
        if (y === 7) c = TUNG[4]; // razor tungsten top bevel highlight
        else if (y === 8) c = STEEL[5];
        else if (y === 12) c = STEEL[0];
        else if (x === xa || x === xa + 1) c = STEEL[4];
        else if (x === xb - 1) c = STEEL[0];
        else if (y === 10 && ((x - cx0) % 6 < 3)) c = bayK === 'Blast Canopy' ? TUNG[3] : STEEL[3];
        put(B, x, y, c);
      }
    }
    // Canopy specular corner rivets + gleaming chrome hydraulic support pistons
    for (const rx of [cx0 + 1, cx0 + 12, cx0 + 24, cx0 + CW - 2]) { put(B, rx, 9, TUNG[5]); put(B, rx, 11, STEEL[0]); }
    for (const px of [cx0, cx0 + CW - 2]) {
      rect(B, px, 13, 2, CT - 13, STEEL[2]);
      rect(B, px, 13, 1, CT - 13, STEEL[5]); // chrome hydraulic shaft
      rect(B, px, 19, 2, 3, STEEL[3]); put(B, px, 19, TUNG[4]);
    }

    // Chamfered armored counter lip (razor bright tungsten specular edge!)
    rect(B, cx0 - 1, CT, CW + 2, 1, TUNG[5]);
    rect(B, cx0 - 1, CT + 1, CW + 2, 1, STEEL[4]);
    rect(B, cx0 - 1, CT + 2, CW + 2, 1, STEEL[0]);

    // Bolted heavy gunmetal armor slabs below counter (3 chamfered plates + recessed seams + rivets)
    for (let y = CT + 3; y < GR; y++) for (let x = cx0; x < cx0 + CW; x++) {
      const lx = x - cx0, slab = (lx / 12) | 0, sx = lx % 12, sy = y - (CT + 3);
      const isSeam = sx === 0 || sx === 11 || sy === 0 || y === GR - 1;
      const isBevel = sx === 1 || sy === 1;
      let c = isSeam ? STEEL[0] : isBevel ? STEEL[4] : sx === 10 ? STEEL[1] : STEEL[2];
      // Specular bolts in each armor slab corner
      if ((sx === 2 || sx === 9) && (sy === 2 || y === GR - 3)) c = TUNG[4];
      // Armor cooling louvres on middle slab
      if (slab === 1 && sx >= 3 && sx <= 8 && (sy === 4 || sy === 6)) c = STEEL[0];
      base[y * n + x] = c;
    }
    // Glowing tactical status strips & centered heavy hydraulic floor-lock stabilizer between diners!
    rect(B, cx0 + 3, CT + 6, 6, 1, ACC); rect(B, cx0 + 27, CT + 6, 6, 1, TUNG[3]);
    rect(B, cx0 + 16, CT + 8, 4, 4, STEEL[3]); rect(B, cx0 + 16, CT + 8, 4, 1, TUNG[4]);
    rect(B, cx0 + 17, CT + 9, 2, 3, STEEL[5]); rect(B, cx0 + 15, GR - 1, 6, 1, STEEL[4]);

    const sparks = [];
    let lid = -9, wind = 0, ev = 1, spotX = cx0 + 18, spotY = 18;
    const spawnSparks = (cnt) => {
      for (let k = 0; k < cnt && sparks.length < 48; k++) {
        sparks.push({
          x: cx0 + 10 + K.hash(ev, k * 2, seed) * 6, y: 21,
          vx: (K.hash(ev, k * 2 + 1, seed) - 0.5) * 14 + wind * 8,
          vy: -10 - K.hash(ev + 1, k, seed) * 12, age: 0, life: 0.65,
        });
      }
      ev++;
    };

    return (t, dtIn) => {
      const dt = Math.min(dtIn || 1 / 12, 0.1);
      for (const tp of g.input.taps()) { lid = t; spawnSparks(14); void tp; }
      const hold = g.input.down && g.input.inside;
      if (hold) {
        spotX = g.input.x * n; spotY = g.input.y * n;
        wind += (clamp((g.input.x - 0.5) * 2.4, -1.2, 1.2) - wind) * Math.min(1, dt * 6);
      } else wind *= Math.max(0, 1 - dt * 3);
      if (t - lid > 7 && ((t * 0.25) % 1) < 0.03) { lid = t; spawnSparks(8); }
      const la = t - lid, up = la < 0 || la > 2.2 ? 0 : Math.sin(Math.min(1, la / 2.2) * Math.PI);
      const lidUp = Math.round(up * 5);

      d.set(base);
      // Pulsing hangar beacon light in upper corner
      if (((t * 3) | 0) % 2 === 0 || lidUp > 0) {
        put(g, cx0 - 2, 6, TUNG[5]); blend(g, cx0 - 3, 6, TUNG[3], 0.55); blend(g, cx0 - 1, 6, TUNG[3], 0.55);
      }

      // Armored Galley Unit behind counter (Heavy Mech-Chef / Servo Gantry / Armored Pilot)
      const ck = cx0 + 19;
      if (unitK === 'Heavy Mech-Chef') {
        // Broad chamfered shoulder armor & boxy mecha head with sweeping glowing visor
        rect(g, ck + 1, 15, 6, 4, STEEL[3]); rect(g, ck + 1, 15, 6, 1, TUNG[4]);
        const vPos = ((t * 4) | 0) % 4;
        rect(g, ck + 2, 17, 4, 1, STEEL[0]); put(g, ck + 2 + vPos, 17, ACC); put(g, ck + 2 + ((vPos + 1) & 3), 17, TUNG[5]);
        rect(g, ck - 1, 19, 10, 9, STEEL[2]); rect(g, ck - 1, 19, 10, 1, STEEL[5]);
        rect(g, ck + 1, 21, 6, 4, STEEL[3]); rect(g, ck + 2, 22, 4, 2, TUNG[3]); // chest furnace core
        // Articulated hydraulic arm operating the induction vat
        const ay = lidUp ? 20 - lidUp : 23 + (((t * 3) | 0) & 1);
        X.line(g, ck, 21, cx0 + 15, ay, STEEL[5]); X.line(g, ck, 22, cx0 + 15, ay + 1, STEEL[1]);
      } else if (unitK === 'Servo Gantry') {
        // Overhead twin articulated robotic gantry arms + glowing optic core
        const sway = Math.round(Math.sin(t * 2.5) * 1.2);
        rect(g, ck + 1 + sway, 14, 6, 4, STEEL[3]); rect(g, ck + 1 + sway, 14, 6, 1, STEEL[5]);
        rect(g, ck + 3 + sway, 16, 2, 2, ACC); put(g, ck + 3 + sway, 16, TUNG[5]);
        X.line(g, ck + 1 + sway, 18, cx0 + 13, 21 - lidUp, STEEL[4]);
        X.line(g, ck + 6 + sway, 18, ck + 9, 24, STEEL[4]);
        put(g, cx0 + 13, 21 - lidUp, TUNG[4]); put(g, ck + 9, 24, TUNG[4]);
      } else {
        // Armored Pilot with glossy titanium dome helmet & bright tungsten visor glare
        K.ell(g, ck + 4, 17, 3.2, 2.8, (x, y, nx, ny) => ny < -0.25 ? TUNG[4] : Math.abs(ny) < 0.25 && nx < 0.4 ? TUNG[5] : STEEL[2]);
        rect(g, ck, 20, 8, 8, STEEL[1]); rect(g, ck, 20, 8, 1, STEEL[5]); rect(g, ck + 1, 21, 3, 6, STEEL[3]);
        X.line(g, ck + 1, 22, cx0 + 15, 22 - lidUp, STEEL[4]);
      }

      // Pressurized Armored Induction Vat (x = cx0+8..17) with glowing furnace base & piston lid
      const vx = cx0 + 8;
      rect(g, vx, 22, 9, 6, STEEL[2]); rect(g, vx, 22, 1, 6, STEEL[5]); rect(g, vx + 8, 22, 1, 6, STEEL[0]);
      rect(g, vx + 1, 26, 7, 1, TUNG[4]); rect(g, vx + 2, 25, 5, 1, ((t * 8) | 0) & 1 ? TUNG[5] : TUNG[3]);
      if (lidUp) {
        rect(g, vx + 1, 22, 7, 1, TUNG[5]);
        for (let y = 21 - lidUp; y < 22; y++) put(g, vx + 4, y, STEEL[4]); // hydraulic hatch piston
      }
      rect(g, vx - 1, 21 - lidUp, 11, 1, TUNG[4]);
      rect(g, vx, 20 - lidUp, 9, 1, STEEL[3]); put(g, vx + 4, 19 - lidUp, STEEL[5]);

      // Pressurized white-hot exhaust steam rising past blast canopy
      const nW = lidUp > 0 ? 3 : 2;
      for (let w = 0; w < nW; w++) {
        for (let k = 0; k < 15 + lidUp * 2; k++) {
          const sy = 19 - lidUp - k, sx = Math.round(vx + 3 + w * 2 + Math.sin(k * 0.42 - t * 2.6 + w) * 1.2 + k * wind * 0.45);
          if (sy >= 1) blend(g, sx, sy, k < 5 ? TUNG[5] : k < 10 ? STEEL[5] : STEEL[4], 0.78 - k * 0.03);
        }
      }
      // Vent stack steam puffs if Bay = Vent Stacks
      if (bayK === 'Vent Stacks') {
        for (const ex of [cx0 + 6, cx0 + CW - 7]) {
          for (let q = 0; q < 4; q++) blend(g, ex + Math.sin(t * 3 + q) * 1.2 + q * wind, 2 - q * 0.5, STEEL[5], 0.55 - q * 0.12);
        }
      }

      // Seated Heavy Armored Crew Diners on welded steel stools with razor tungsten rim light!
      for (const dx of [cx0 + 1, cx0 + CW - 8]) {
        const dip = Math.sin(t * 1.3 + dx) > 0.55 ? 1 : 0;
        // Chamfered armored helmet & heavy shoulder pauldrons
        rect(g, dx + 2, 19 + dip, 3, 1, TUNG[5]); // razor tungsten top rim!
        rect(g, dx + 1, 20 + dip, 5, 3, STEEL[1]); put(g, dx + 1, 20 + dip, TUNG[4]); put(g, dx + 5, 20 + dip, TUNG[4]);
        rect(g, dx, 23 + dip, 7, 10, STEEL[0]);
        rect(g, dx, 23 + dip, 7, 1, TUNG[4]); // bright tungsten shoulder bevel!
        put(g, dx, 24 + dip, STEEL[4]); put(g, dx + 6, 24 + dip, STEEL[4]);
        // Welded steel barstool
        rect(g, dx + 1, 33, 5, 1, STEEL[4]); rect(g, dx + 3, 34, 1, 6, STEEL[2]); rect(g, dx + 1, 39, 5, 1, STEEL[3]);
      }

      // Tungsten-lit steel floor grating reflections
      for (let y = GR + 1; y < n; y++) {
        const k = y - GR;
        if ((k & 1) === 1) continue;
        for (let x = cx0 + 2; x < cx0 + CW - 2; x++) {
          if ((x % 3) !== 0) blend(g, x, y, k < 4 ? TUNG[4] : TUNG[2], (0.44 - k * 0.035) * (1 + up * 0.35));
        }
      }

      // Bright tungsten weld-sparks
      if (K.hash(t * 12 | 0, 11, seed) < 0.28 + up * 0.45) spawnSparks(1);
      for (let k = sparks.length - 1; k >= 0; k--) {
        const sp = sparks[k]; sp.age += dt; sp.x += sp.vx * dt; sp.y += sp.vy * dt; sp.vy += 26 * dt;
        if (sp.age > sp.life || sp.y >= GR) { sparks.splice(k, 1); continue; }
        put(g, sp.x, sp.y, sp.age < 0.25 ? TUNG[5] : TUNG[3]);
      }
      // Interactive roving tungsten spotlight glint on hold/drag
      if (hold) {
        const gx = Math.round(spotX), gy = Math.round(spotY);
        put(g, gx, gy, TUNG[5]);
        blend(g, gx - 1, gy, TUNG[4], 0.65); blend(g, gx + 1, gy, TUNG[4], 0.65);
        blend(g, gx, gy - 1, TUNG[4], 0.65); blend(g, gx, gy + 1, TUNG[4], 0.65);
      }
    };
  }

  function makeStallCyber(R, LR, g) {
    const { n, d } = g, H = a => a.map(hx), seed = LR.int(1, 999);
    const neonK = T(g, 'Neon', wpick(LR, [['Magenta & Cyan', 40], ['Amber & Teal', 34], ['Violet & Coral', 26]]));
    const holoK = T(g, 'Holo Sign', wpick(LR, [['Ramen Bowl', 40], ['Holo Cat', 34], ['Orb Glyph', 26]]));
    const chefK = T(g, 'Chef', wpick(LR, [['Chrome Bot', 40], ['Visor Cook', 34], ['Wok Drone', 26]]));
    const [N1, N2] = {
      'Magenta & Cyan': [H(['#3a0a2a', '#8e1860', '#e83c98', '#ff90cc']), H(['#082434', '#125a7c', '#28b4dc', '#a4f0ff'])],
      'Amber & Teal': [H(['#381608', '#8c3a12', '#eb7a20', '#ffce70']), H(['#082428', '#14585e', '#28a8a8', '#98ece8'])],
      'Violet & Coral': [H(['#220c3c', '#541e94', '#9848f0', '#d8b0ff']), H(['#3a1014', '#8e2428', '#ea5442', '#ffb298'])],
    }[neonK];
    const CHROME = H(['#121322', '#22263c', '#3c4464', '#68769c', '#a8b8da', '#e6eeff']);
    const DARK = H(['#060712', '#0c0e1e', '#14172e', '#1e2240']);
    const GR = 40, CT = 28, cx0 = 9, CW = 34;

    // Precompute dark synth megacity alley & chrome kiosk pod
    const base = new Uint32Array(n * n), B = { n, d: base };
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      base[y * n + x] = y < GR ? DARK[y < 14 ? 0 : 1] : y === GR ? CHROME[2] : DARK[(y - GR) % 3 === 0 ? 0 : 1];
    }
    // Towering megacity monoliths in alley gap on left & right
    for (let y = 0; y < GR; y++) {
      for (let x = 0; x < 7; x++) base[y * n + x] = (x === 2 || x === 5) && (y % 4 === 1) ? N2[2] : DARK[2];
      for (let x = n - 6; x < n; x++) base[y * n + x] = (x === n - 3) && (y % 5 === 2) ? N1[2] : DARK[2];
    }
    // Chrome pod interior lit by dual neon tubes
    for (let y = 13; y < CT; y++) for (let x = cx0 + 1; x < cx0 + CW - 1; x++) {
      const u = (x - cx0) / CW;
      base[y * n + x] = mix(u < 0.5 ? N2[0] : N1[0], y < 17 ? N2[2] : DARK[2], y < 16 ? 0.55 : 0.35);
    }
    rect(B, cx0 + 2, 13, CW - 4, 1, N2[3]); // LED under-canopy light bar
    // Curved metallic canopy + neon trim strips
    rect(B, cx0 - 2, 10, CW + 4, 3, CHROME[2]); rect(B, cx0 - 1, 9, CW + 2, 1, CHROME[4]);
    rect(B, cx0 - 2, 12, CW + 4, 1, N1[2]);
    // Brushed chrome counter & lower metallic body
    rect(B, cx0 - 1, CT, CW + 2, 1, CHROME[5]); rect(B, cx0 - 1, CT + 1, CW + 2, 1, N2[2]);
    for (let y = CT + 2; y < GR; y++) for (let x = cx0; x < cx0 + CW; x++)
      base[y * n + x] = y === GR - 1 ? CHROME[0] : (x - cx0) % 8 === 0 ? CHROME[1] : CHROME[2];
    rect(B, cx0 + 6, CT + 4, 22, 1, N1[2]); rect(B, cx0 + 6, CT + 6, 14, 1, N2[2]);

    const rain = Array.from({ length: 30 }, (_, k) => ({ x: K.hash(k, 1, seed), y: K.hash(k, 2, seed), sp: 0.8 + K.hash(k, 3, seed) * 0.5 }));
    let pulse = -9, wind = 0;

    return (t, dtIn) => {
      const dt = Math.min(dtIn || 1 / 12, 0.1);
      for (const tp of g.input.taps()) { pulse = t; void tp; }
      const hold = g.input.down && g.input.inside;
      wind += ((hold ? clamp((g.input.x - 0.5) * 2.5, -1.3, 1.3) : 0) - wind) * Math.min(1, dt * 5);
      const pa = t - pulse, boost = pa >= 0 && pa < 2 ? 1 - pa / 2 : 0;
      d.set(base);

      // Floating animated holographic sign above the pod (subtle shimmer, never blanks out!)
      const bob = Math.round(Math.sin(t * 2.8) * 0.7), dim = K.hash((t * 10) | 0, 3, seed) < 0.1;
      const cA = dim ? N1[2] : N1[3], cB = dim ? N2[2] : N2[3], cMid = dim ? N1[1] : N1[2];
      const hx0 = 26, hy0 = 4 + bob;
      if (holoK === 'Ramen Bowl') {
        rect(g, hx0 - 5, hy0 + 2, 10, 1, cA); rect(g, hx0 - 4, hy0 + 3, 8, 1, cMid); rect(g, hx0 - 2, hy0 + 4, 4, 1, N1[1]);
        X.line(g, hx0 - 2, hy0 - 1, hx0 + 4, hy0 + 1, cB); X.line(g, hx0 - 2, hy0, hx0 + 4, hy0 + 2, N2[2]);
      } else if (holoK === 'Holo Cat') {
        rect(g, hx0 - 3, hy0, 6, 4, cMid); put(g, hx0 - 3, hy0 - 1, cA); put(g, hx0 + 2, hy0 - 1, cA);
        put(g, hx0 - 2, hy0 + 1, cB); put(g, hx0 + 1, hy0 + 1, cB);
        put(g, hx0 + 4, hy0 + (((t * 4) | 0) & 1), cA);
      } else {
        K.ell(g, hx0, hy0 + 2, 3.2, 3.2, (x, y, nx, ny) => nx * nx + ny * ny > 0.55 ? cA : cMid);
        rect(g, hx0 - 6, hy0 + 2, 12, 1, cB);
      }
      // Cyber chef behind counter
      const ck = cx0 + 17;
      if (chefK === 'Chrome Bot') {
        rect(g, ck + 1, 15, 5, 4, CHROME[4]); rect(g, ck + 1, 17, 5, 1, N2[3]);
        rect(g, ck, 20, 7, 8, CHROME[3]); rect(g, ck + 2, 22, 3, 2, N1[2]);
      } else if (chefK === 'Visor Cook') {
        rect(g, ck + 1, 15, 5, 4, hx('#d89a78')); rect(g, ck, 16, 6, 1, N1[3]);
        rect(g, ck, 20, 7, 8, DARK[3]); rect(g, ck + 1, 21, 5, 6, N2[1]);
      } else {
        // Hovering twin-arm wok drone!
        const dy = Math.round(Math.sin(t * 4) * 0.8);
        K.ell(g, ck + 3, 18 + dy, 3.2, 2.2, (x, y, nx, ny) => Math.abs(ny) < 0.25 ? N2[3] : CHROME[4]);
        X.line(g, ck + 1, 20 + dy, ck - 3, 24, CHROME[3]); X.line(g, ck + 5, 20 + dy, ck + 8, 24, CHROME[3]);
      }
      // Glowing induction wok + rising holographic steam/particles
      rect(g, cx0 + 8, 23, 8, 5, CHROME[3]); rect(g, cx0 + 7, 22, 10, 1, N1[3]);
      for (let w = 0; w < (boost > 0.1 ? 3 : 2); w++) {
        for (let k = 0; k < 14 + Math.round(boost * 6); k++) {
          const sy = 21 - k, sx = cx0 + 11 + w * 2 + Math.sin(k * 0.4 - t * 3 + w) * 1.4 + k * wind * 0.5;
          if (sy >= 0) blend(g, sx, sy, (k & 1) ? N2[3] : N1[2], 0.72);
        }
      }
      // Hooded cyber diners with glowing rim-light
      for (const [dx, col] of [[cx0 + 1, N2[3]], [cx0 + 26, N1[3]]]) {
        const dip = Math.sin(t * 1.2 + dx) > 0.5 ? 1 : 0;
        rect(g, dx + 1, 19 + dip, 5, 4, DARK[1]); rect(g, dx, 23 + dip, 7, 10, DARK[1]);
        rect(g, dx + 1, 19 + dip, 5, 1, col); put(g, dx, 23 + dip, col); put(g, dx + 6, 23 + dip, col);
        rect(g, dx + 1, 33, 5, 1, CHROME[4]); rect(g, dx + 3, 34, 1, 6, CHROME[2]);
      }
      // Neon-streaked wet ground reflections
      for (let y = GR + 1; y < n; y++) {
        const k = y - GR;
        if ((k + (t * 5 | 0)) % 5 === 0) continue;
        for (let x = cx0; x < cx0 + CW; x++) {
          if ((x % 3) !== 0) blend(g, x, y, x < cx0 + CW / 2 ? N2[2] : N1[2], 0.42 - k * 0.03 + boost * 0.15);
        }
      }
      // Neon rain streaks
      for (const r of rain) {
        const y = (r.y * (n + 4) + t * 32 * r.sp) % (n + 4) - 2, x = (((r.x * n + y * (0.25 + wind * 0.3)) % n) + n) % n;
        if (y >= 9 && y < GR && x >= cx0 - 2 && x <= cx0 + CW + 2) continue;
        blend(g, x, y, N2[3], 0.35); blend(g, x + 0.3, y + 1, N1[3], 0.45);
      }
    };
  }

  add({
    name: 'Night Stall', countTraits: ["Awning","Diners","Detail","Rare Find"], seed: 1, sizes: [50], fps: 12,
    interactive: 'Tap the pot to lift the lid in a burst of steam, tap the lantern to swing it, or tap diners to serve; hold and drag to blow the alley breeze.',
    recipe: 'A glowing street food cart in a dark night alley: noodles, glowing charcoal skewers, stacked bamboo dumpling steamers, or a sizzling griddle under a striped awning or swaying noren curtains, with rain, snow, clear stars, or drifting autumn leaves and an occasional alley cat or parked bicycle. Tap to lift the lid or swing the lantern; drag to steer the breeze.',
    make(R, U, g) {
      const leg = legOf(g, 'Night Stall', ['Floating Sampan', 'Mecha Canteen', 'Cyber Noodle Bar']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');
      if (leg) {
        if (leg.id === 0) return makeStallSampan(R, leg.R, g);
        if (leg.id === 1) return makeStallMecha(R, leg.R, g);
        return makeStallCyber(R, leg.R, g);
      }

      const { n, d } = g, H = a => a.map(hx);
      const rf = rareOf(g, 'Night Stall', 'Lucky Maneki-Neko', 'Hungry Tanuki');
      const awnK = T(g, 'Awning', wp(g, R, 'Red', [['Red', 28], ['Indigo', 22], ['Green', 20], ['Ochre', 18], ['Plum', 12]])), AW = AWN[awnK].map(hx);
      const fare = T(g, 'Fare', wp(g, R, 'Noodles', [['Noodles', 24], ['Skewers', 28], ['Dumplings', 24], ['Griddle', 24]]));
      const weather = T(g, 'Weather', wp(g, R, 'Rain', [['Rain', 32], ['Snow', 26], ['Clear', 22], ['Autumn Breeze', 20]]));
      const nCust = g.home ? (R(), 2) : wpick(R, [[1, 26], [2, 44], [3, 30]]);
      T(g, 'Diners', ['One', 'Two', 'Three'][nCust - 1]);
      const detail = T(g, 'Detail', wp(g, R, 'Classic', [['Classic', 14], ['Alley Cat', 26], ['Noren Curtains', 26], ['Twin Lanterns', 20], ['Parked Bike', 14]]));
      T(g, 'Rare Find', rf.label);
      const rfGoldCat = rf.tier === 1 ? rf.R.bool() : false;

      const seed = R.int(1, 999), flip = g.home ? (R(), false) : R() < 0.45, lanOut = g.home ? (R(), true) : R() < 0.65;
      const openSky = !g.home && R() < 0.35;
      const lampY = 7 + R.int(0, 4), loneA = R() < 0.5;

      const WALL = H(['#0a0914', '#100e1c', '#181628']), SKY = H(['#06091c', '#0d1330', '#181e44']);
      const COOL = hx('#dceaff'), COOLG = hx('#425e9c');
      const PAVE = H(['#08080f', '#0e0e1b', '#15162a', '#1e2038']), INK = hx('#120a10');
      const IN = H(['#3a1a16', '#6a301a', '#9c4a1e', '#cc7028', '#f0a040', '#ffd27a', '#fff2cc']);
      const WOOD = H(['#24110c', '#3c1c12', '#58301a', '#7e4622', '#b0682c', '#f0b060']);
      const MET = H(['#2a2430', '#4c4250', '#7a6a72', '#b49c94', '#f0dcc4']), BAM = H(['#6a4a26', '#9a7240', '#c89c5c', '#e8c482']);
      const LAN = H(['#4a0e16', '#8e1a1c', '#cc3a20', '#f07030', '#ffb860']);
      const STEAM = H(['#56648e', '#8a9cc6', '#c4d4ee']);
      const SIL = H(['#1c1222', '#191528', '#24131c']), RIM = hx('#ffdc98'), RIM2 = hx('#5a2a24');
      const JK = H(['#8a7a6c', '#c8b89e', '#f0e6d0']), CAP = hx('#f8f0e2'), CAP2 = hx('#c8bca8'), FACE = H(['#b06c4a', '#e8a474']), EYE = hx('#3a1a16');
      const CANV = hx('#a29282'), CANV2 = hx('#76665e'), SNOW = H(['#2c3050', '#41466a', '#5c6288', '#7c84a8', '#a8b0cc']);
      const BOWL = H(['#9a948c', '#e8e2d8']), CHINA = hx('#f4efe6');
      const LEAF = H(['#8a3018', '#c85a20', '#e89634']);
      const COAL = H(['#4a1210', '#9a2414', '#e8521c', '#ffa638']);
      const cx0 = 10, CW = 37, GR = 40, CT = 28, LX = cx0 + 15, LY = 15;
      const px0 = cx0 + 9, ck = cx0 + 19;

      // Static alley, subtle far opening (fixed: no thick blue pillar!), cart, awning, dithered snow/wet ground
      const base = new Uint32Array(n * n), B = { n, d: base };
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        let c;
        if (y < GR) {
          if (openSky && y < 14) c = SKY[clamp((y / 5) | 0, 0, 2)];
          else {
            const row = y >> 2, off = (row & 1) * 4;
            c = y % 4 === 3 || (x + off) % 8 === 7 ? WALL[0] : WALL[1];
          }
        } else c = y === GR ? PAVE[3] : (y - GR) % 3 === 0 ? PAVE[0] : PAVE[1];
        base[y * n + x] = c;
      }
      if (openSky) {
        // Rooftop cornice coping along low courtyard wall
        rect(B, 0, 14, n, 1, WALL[2]);
        for (let k = 0; k < 18; k++) {
          const sx = (K.hash(k, 1, seed) * n) | 0, sy = (K.hash(k, 2, seed) * 11) | 0;
          put(B, sx, sy, mix(SKY[2], COOL, 0.65));
        }
      }
      // Subtle atmospheric far alley gap on left (x 1..6) with slender dark streetlight pole
      for (let y = 0; y < GR; y++) for (let x = 1; x < 7; x++) base[y * n + x] = y >= GR - 4 ? mix(WALL[1], SKY[2], 0.45) : SKY[y < 14 ? 0 : 1];
      for (let y = lampY + 2; y < GR; y++) base[y * n + 3] = WALL[0];
      rect(B, 2, lampY, 3, 1, WALL[2]); rect(B, 2, lampY + 1, 3, 1, COOL);
      K.glow(B, 3.5, lampY + 1.5, 5.5, COOLG, 3, 0.36);

      // Parked bicycle silhouette leaning against alley wall if Detail=Parked Bike
      if (detail === 'Parked Bike') {
        const bx = 3, by = GR - 3;
        K.ell(B, bx, by, 2.2, 2.2, (x, y, nx, ny) => nx * nx + ny * ny > 0.5 ? PAVE[3] : 0);
        K.ell(B, bx + 5, by, 2.2, 2.2, (x, y, nx, ny) => nx * nx + ny * ny > 0.5 ? PAVE[3] : 0);
        X.line(B, bx, by, bx + 3, by - 3, PAVE[3]); X.line(B, bx + 3, by - 3, bx + 5, by, PAVE[3]);
        X.line(B, bx + 1, by - 4, bx + 4, by - 4, PAVE[3]);
      }

      // Warm spill from cart onto wall & ground (smoothly Bayer-dithered for snow!)
      K.glow(B, cx0 + 17, 22, 26, IN[1], 5, 0.4);
      if (weather === 'Snow') {
        const SWARM = [SNOW[3], mix(SNOW[3], IN[3], 0.2), mix(SNOW[2], IN[3], 0.36), mix(SNOW[2], IN[4], 0.52)];
        for (let y = GR; y < n; y++) for (let x = 0; x < n; x++) {
          const k = y - GR, r = Math.hypot((x - cx0 - 17) / 1.7, k * 1.35);
          const w = clamp(1 - r / 17, 0, 1);
          let c = y === GR ? SNOW[1] : ramp(SWARM, w, x, y);
          if (K.hash(x >> 1, y, seed + 2) > 0.94 && k > 1) c = SNOW[1];
          base[y * n + x] = c;
        }
      } else for (let y = GR + 1; y < n; y++) for (let x = cx0 + 2; x < cx0 + CW - 2; x++) {
        const k = y - GR, i = y * n + x;
        if (weather === 'Rain') { if (k < 4 && (x - cx0) % 6 !== 0) base[i] = mix(base[i], IN[3], 0.36 - k * 0.09); }
        else if (k < 5) base[i] = mix(base[i], IN[2], 0.24 - k * 0.04);
      }

      // Lit cart interior round the bulb
      for (let y = 12; y < CT; y++) for (let x = cx0 + 1; x < cx0 + CW - 1; x++) {
        const r = Math.hypot(x + 0.5 - LX, (y + 0.5 - LY) * 1.25);
        base[y * n + x] = r < 3 ? IN[5] : r < 7 ? IN[4] : r < 11.5 ? IN[3] : r < 16 ? IN[2] : IN[1];
      }
      rect(B, LX - 1, 12, 2, 1, WOOD[0]); rect(B, LX - 1, 13, 2, 2, IN[6]);
      for (let y = 12; y < GR - 1; y++) { base[y * n + cx0] = y < CT ? WOOD[2] : WOOD[1]; base[y * n + cx0 + CW - 1] = y < CT ? WOOD[2] : WOOD[1]; }
      rect(B, cx0 - 1, CT, CW + 2, 1, WOOD[5]); rect(B, cx0 - 1, CT + 1, CW + 2, 1, WOOD[3]);
      for (let y = CT + 2; y < GR - 1; y++) for (let x = cx0; x < cx0 + CW; x++)
        base[y * n + x] = y === CT + 2 || y === GR - 2 ? WOOD[0] : (x - cx0) % 6 === 3 ? WOOD[1] : WOOD[2];
      rect(B, cx0 + 1, GR - 1, CW - 2, 1, PAVE[0]);
      K.ell(B, cx0 + 24.5, 37.5, 4, 4, (x, y, nx, ny) => { const r2 = nx * nx + ny * ny; return r2 > 0.55 ? WOOD[r2 > 0.8 ? 0 : 3] : r2 < 0.07 ? WOOD[4] : (Math.abs(nx) < 0.13 || Math.abs(ny) < 0.13) ? WOOD[3] : WOOD[1]; });

      // Striped canvas awning (plus snow cap if Snow)
      rect(B, cx0 - 1, 6, CW + 2, 1, AW[0]);
      for (let y = 7; y < 12; y++) {
        const e = (y - 7) >> 1;
        for (let x = cx0 - 2 - e; x < cx0 + CW + 2 + e; x++) {
          const s0 = Math.floor((x - cx0 + 30) / 3) & 1, edge = y === 7 || y === 11;
          put(B, x, y, s0 ? AW[edge ? 1 : 2] : edge ? CANV2 : CANV);
        }
      }
      for (let x = cx0 - 4; x < cx0 + CW + 4; x++) if ((x - cx0 + 30) % 3 === 1) put(B, x, 12, Math.floor((x - cx0 + 30) / 3) & 1 ? AW[1] : CANV2);
      if (weather === 'Snow') for (let x = cx0 - 2; x < cx0 + CW + 2; x++) { put(B, x, 6, hx('#dce4f4')); if (K.hash(x >> 1, 5, seed) > 0.55) put(B, x, 5, hx('#a8b0cc')); }

      // Diners & counter food
      const SA = cx0, SC = cx0 + 18, SB = cx0 + 27;
      const slots = nCust === 1 ? [loneA ? SA : SB] : nCust === 2 ? [SA, SB] : [SA, SC, SB];
      const cust = slots.map((x, i) => ({ x, ph: R.range(0, 10), sil: SIL[i % 3], tall: R.int(0, 1), wide: R() < 0.4, bun: R() < 0.3, cheer: -9 }));
      const food = [SA + 1, SC + 2, SB + 1].filter(fx => !slots.some(s => Math.abs(s + 1 - fx) < 3));
      const m = new Uint8Array(7 * 18);
      const wisp = [0, 1, 2, 3].map(w => ({ ph: R.range(0, TAU), sp: R.range(1.4, 2.0), dr: -R.range(0.1, 0.24) + (w === 3 ? 0.3 : 0), dx: [0, 2, -3, 4][w] }));
      const flakes = Array.from({ length: weather === 'Rain' ? 30 : weather === 'Snow' ? 32 : weather === 'Autumn Breeze' ? 16 : 8 }, () => ({ x: R.range(0, 1), y: R.range(0, 1), sp: R.range(0.7, 1.3), ph: R.range(0, TAU) }));
      const grillSparks = [];
      let lid = -9, swing = 0.25, swingV = 0, wind = 0, catPerk = -9, ev = 1;

      return (t, dtIn) => {
        const dt = Math.min(dtIn || 1 / 12, 0.1);
        for (const tp of g.input.taps()) {
          const rx = flip ? (1 - tp.x) * n : tp.x * n, ry = tp.y * n;
          if (t - lid > 0.6) lid = t;
          swingV += rx > cx0 + CW / 2 ? 2.4 : -2.4;
          catPerk = t;
          for (const c of cust) if (Math.abs(rx - (c.x + 3)) < 8 && ry > 18) c.cheer = t;
          for (let k = 0; k < 7 && grillSparks.length < 30; k++) {
            grillSparks.push({ x: px0 + 2 + K.hash(ev, k * 2, seed) * 5, y: 22, vx: (K.hash(ev, k * 2 + 1, seed) - 0.5) * 9, vy: -8 - K.hash(ev + 1, k, seed) * 8, age: 0 });
          }
          ev++;
        }
        const hold = g.input.down && g.input.inside;
        const rawDir = hold ? ((flip ? (1 - g.input.x) : g.input.x) - 0.5) * 2.4 : 0;
        wind += (clamp(rawDir, -1.2, 1.2) - wind) * Math.min(1, dt * 5);

        if (t - lid > 8 && (t * 0.2 % 1) < 0.02 && K.hash((t * 0.2) | 0, 3, seed) > 0.5) lid = t;
        swingV += (-swing * 6 - swingV * 0.6 + Math.sin(t * 0.7) * 0.5 + wind * 3.0) * dt; swing += swingV * dt;
        const la = t - lid, up = la < 0 || la > 2.4 ? 0 : la < 0.3 ? la / 0.3 : la > 2.1 ? (2.4 - la) / 0.3 : 1, lidUp = Math.round(up * 5);
        const burst = la < 0 ? 0 : clamp(1 - la / 3, 0, 1);
        d.set(base);

        // Hanging Noren curtains along awning front if Detail=Noren Curtains
        if (detail === 'Noren Curtains') {
          const sway = Math.round(Math.sin(t * 1.4) * 0.6 + wind * 1.2);
          for (let p = 0; p < 4; p++) {
            const nx0 = cx0 + 2 + p * 8;
            for (let y = 12; y < 16; y++) for (let q = 0; q < 6; q++) {
              const x = nx0 + q + (y > 14 ? sway : 0);
              const sym = y === 14 && (q === 2 || q === 3);
              put(g, x, y, sym ? CANV : AW[y === 15 ? 1 : 2]);
            }
          }
        }

        // The cook
        const look = lidUp > 0 ? 0 : 1;
        rect(g, ck + 2, 13, 3, 1, CAP); rect(g, ck + 1, 14, 5, 1, CAP); rect(g, ck + 1, 15, 5, 1, CAP2);
        rect(g, ck + 1, 16, 5, 3, FACE[1]); rect(g, ck + 4, 16, 2, 3, FACE[0]); put(g, ck + 1, 18, IN[3]); put(g, ck + 5, 18, IN[3]);
        put(g, ck + 1 + look, 17, EYE); put(g, ck + 3 + look, 17, EYE);
        for (let y = 19; y < CT; y++) for (let q = 0; q < 7; q++) { if (y === 19 && (q === 0 || q === 6)) continue; put(g, ck + q, y, q < 3 ? JK[2] : q < 6 ? JK[1] : JK[0]); }

        // Cooking station: Noodles pot / Skewers glowing charcoal grill / Dumplings bamboo steamer / Griddle hotplate
        let sx = px0 + 3.5, sy = 17;
        if (fare === 'Noodles') {
          for (let y = 22; y < CT; y++) for (let q = 0; q < 8; q++) d[y * n + px0 + q] = MET[q === 0 ? 0 : q < 3 ? 1 : q < 5 ? 2 : q < 7 ? 3 : 2];
          rect(g, px0 - 1, 21, 10, 1, MET[3]); put(g, px0 + 6, 21, MET[4]); put(g, px0 - 1, 23, MET[1]); put(g, px0 + 8, 23, MET[2]);
          if (lidUp) { rect(g, px0, 21, 8, 1, hx('#d89a48')); sy = 20; }
          const lx0 = px0 + (lidUp ? Math.round(up * 3) : 0), ly0 = 20 - lidUp;
          rect(g, lx0, ly0, 8, 1, MET[3]); rect(g, lx0 + 1, ly0 - 1, 6, 1, MET[2]); put(g, lx0 + 5, ly0 - 1, MET[3]); rect(g, lx0 + 3, ly0 - 2, 2, 1, MET[4]);
          if (lidUp) { X.line(g, ck, 20, lx0 + 6, ly0 - 1, JK[2]); X.line(g, ck, 21, lx0 + 6, ly0, JK[1]); rect(g, lx0 + 6, ly0 - 2, 2, 2, FACE[1]); }
          else { const w = Math.sin(t * 3) > 0 ? 1 : 0; X.line(g, ck + 1, 21, ck + 1 + w, 25, JK[1]); rect(g, ck + 1 + w, 26, 2, 1, FACE[1]); sy = 16; }
        } else if (fare === 'Skewers') {
          // Glowing red-orange charcoal yakitori grill box + skewers sizzling across!
          rect(g, px0 - 1, 24, 10, 4, MET[0]); rect(g, px0, 25, 8, 2, MET[1]);
          for (let q = 0; q < 8; q++) {
            const glow = Math.sin(t * 5 + q * 1.4) + burst * 1.5;
            put(g, px0 + q, 24, glow > 0.6 ? COAL[3] : glow > -0.2 ? COAL[2] : COAL[1]);
          }
          // 3 skewers over the coals
          for (let k = 0; k < 3; k++) {
            const x = px0 + 1 + k * 3, lift = lidUp && k === 2 ? Math.round(up * 3) : 0;
            rect(g, x, 22 - lift, 2, 2, hx('#b85624')); put(g, x, 22 - lift, hx('#e89448')); put(g, x + 1, 21 - lift, hx('#d4b480'));
          }
          // Cook fanning or turning skewers
          const w = lidUp ? 2 : (Math.sin(t * 4) > 0 ? 1 : 0);
          X.line(g, ck, 21, px0 + 7, 22 - w, JK[2]); rect(g, px0 + 6, 21 - w, 2, 2, FACE[1]);
          sy = 21;
        } else if (fare === 'Dumplings') {
          for (let k = 0; k < 3; k++) { const y = CT - 2 - k * 2; rect(g, px0, y, 8, 1, BAM[2]); rect(g, px0, y + 1, 8, 1, BAM[1]); put(g, px0, y, BAM[1]); put(g, px0, y + 1, BAM[0]); }
          if (lidUp) { rect(g, px0, 21, 8, 1, BAM[1]); for (let q = 1; q < 8; q += 3) rect(g, px0 + q, 21, 2, 1, CHINA); sy = 20; }
          const lx0 = px0 + (lidUp ? Math.round(up * 3) : 0), ly0 = 20 - lidUp;
          rect(g, lx0, ly0, 8, 1, BAM[3]); rect(g, lx0 + 1, ly0 - 1, 6, 1, BAM[2]); rect(g, lx0 + 3, ly0 - 2, 2, 1, BAM[1]);
          if (lidUp) { X.line(g, ck, 20, lx0 + 6, ly0 - 1, JK[2]); rect(g, lx0 + 6, ly0 - 2, 2, 2, FACE[1]); }
          else { const w = Math.sin(t * 3) > 0 ? 1 : 0; X.line(g, ck + 1, 21, ck + 1 + w, 25, JK[1]); rect(g, ck + 1 + w, 26, 2, 1, FACE[1]); sy = 16; }
        } else {
          // Cast-iron sizzling Griddle with golden rounds & flip spatula
          rect(g, px0 - 1, 25, 10, 3, MET[0]); rect(g, px0 - 1, 25, 10, 1, MET[2]);
          for (let k = 0; k < 3; k++) {
            const hop = lidUp && k === 1 ? Math.round(up * 3) : 0;
            rect(g, px0 + k * 3, 24 - hop, 2, 1, hx('#e6a244')); put(g, px0 + k * 3, 23 - hop, hx('#ffdc84'));
          }
          const w = lidUp ? 2 : (Math.sin(t * 3.5) > 0 ? 1 : 0);
          X.line(g, ck, 21, px0 + 6, 23 - w, JK[2]); put(g, px0 + 5, 23 - w, MET[4]);
          sy = 21;
        }

        // Counter dishes in gaps between diners
        for (const fx of food) {
          if (fare === 'Noodles') { rect(g, fx, 25, 5, 1, hx('#f0cc70')); put(g, fx + 1, 25, hx('#c87a30')); rect(g, fx, 26, 5, 1, BOWL[1]); rect(g, fx + 1, 27, 3, 1, BOWL[0]); rect(g, fx + 2, 24, 4, 1, WOOD[4]); }
          else if (fare === 'Skewers') { rect(g, fx - 1, 27, 6, 1, CHINA); for (let k = 0; k < 2; k++) { const y = 26 - k; X.line(g, fx - 1 + k, y, fx + 5, y, hx('#c89a60')); rect(g, fx + k, y, 2, 1, k ? hx('#c86a30') : hx('#8a3a1c')); rect(g, fx + 2 + k, y, 2, 1, k ? hx('#e8c070') : hx('#a04a20')); } }
          else { rect(g, fx - 1, 27, 6, 1, CHINA); for (const q of [0, 3]) { rect(g, fx + q - 0.5, 26, 2, 1, hx('#f2e6c8')); put(g, fx + q, 25, hx('#fff6e0')); } }
        }

        // Sizzling grill/tap sparks
        for (let k = grillSparks.length - 1; k >= 0; k--) {
          const sp = grillSparks[k]; sp.age += dt; sp.x += (sp.vx + wind * 8) * dt; sp.y += sp.vy * dt; sp.vy += 12 * dt;
          if (sp.age > 0.7) { grillSparks.splice(k, 1); continue; }
          put(g, sp.x, sp.y, sp.age < 0.3 ? IN[6] : COAL[3]);
        }

        // Rising cool steam wisps responding to lid burst & drag wind
        const nW = burst > 0.15 ? 3 : 2;
        for (let w = 0; w < nW; w++) {
          const ws = wisp[w], L = 19 + 4 * Math.sin(t * 0.5 + w * 2.1) + burst * 5, bx = sx + ws.dx * (w < 2 ? 0.6 : 1);
          let px = -99;
          for (let k = 0; k <= L; k++) {
            const y = sy - k; if (y < 0) break;
            const x = Math.round(bx + Math.sin(k * 0.3 - t * ws.sp + ws.ph) * (0.3 + k * 0.09) + k * (ws.dr + wind * 0.45));
            if (k > L - 5 && (k & 1)) { px = -99; continue; }
            const tone = k < 7 ? 2 : k < 13 ? 1 : 0, wid = (k < 3 ? 2 : k < 10 ? 3 : k < 15 ? 2 : 1) - (burst > 0.4 && w > 1 && k < 10 ? 1 : 0), x0 = x - (wid >> 1);
            const a0 = px === -99 ? x0 : Math.min(px, x0), a1 = Math.max(px === -99 ? x0 : px, x0) + wid - 1;
            for (let xx = a0; xx <= a1; xx++) blend(g, xx, y, STEAM[tone], 0.85);
            px = x0;
          }
        }

        // Diners on stools
        for (const c of cust) {
          const excited = t - c.cheer < 1.2 ? ((t * 6 | 0) & 1) : 0;
          const dip = excited || (Math.sin(t * 0.9 + c.ph) > 0.55 ? 1 : 0), ht = 19 - c.tall + dip, toL = c.x + 3 > LX ? -1 : 1;
          for (let y = 35; y < GR; y++) { put(g, c.x + 1, y, WOOD[0]); put(g, c.x + 5, y, WOOD[0]); }
          rect(g, c.x, 34, 7, 1, WOOD[3]);
          m.fill(0);
          for (let y = 16; y < 34; y++) {
            const r = y - ht; let a = 9, b = -1;
            if (r === -1 && c.bun) { a = 2; b = 4; }
            else if (r >= 0 && r < 5) { a = r === 0 || r === 4 ? 2 : 1; b = 6 - a; }
            else if (r >= 4 && y < 24) { a = 2; b = 4; }
            else if (y === 24) { a = c.wide ? 0 : 1; b = 6 - a; }
            else if (y >= 25 && y < 32) { a = 0; b = 6; }
            else if (y >= 32) { a = 1; b = 5; }
            for (let q = a; q <= b; q++) m[(y - 16) * 7 + q] = 1;
          }
          for (let r = 0; r < 18; r++) for (let q = 0; q < 7; q++) {
            if (!m[r * 7 + q]) continue;
            const y = r + 16, top = r === 0 || !m[(r - 1) * 7 + q], side = q + toL < 0 || q + toL > 6 || !m[r * 7 + q + toL];
            put(g, c.x + q, y, top ? RIM : side && y < CT && y > 20 ? RIM2 : c.sil);
          }
        }

        // Alley cat sitting beside the cart if Detail=Alley Cat (perks ears & flicks tail!)
        if (detail === 'Alley Cat') {
          const catX = 4, catY = GR - 4, perk = t - catPerk < 1.2 ? 1 : 0;
          rect(g, catX, catY + 1, 4, 3, SIL[0]); rect(g, catX + 1, catY - 1, 3, 2, SIL[0]);
          put(g, catX + 1, catY - 2 - perk, SIL[0]); put(g, catX + 3, catY - 2 - perk, SIL[0]); // ears
          put(g, catX + 3, catY, RIM); // lit cheek facing cart
          const tw = Math.sin(t * 3.5 + (perk ? 3 : 0)) > 0 ? 0 : 1;
          put(g, catX - 1, catY + 3, SIL[0]); put(g, catX - 2, catY + 2 - tw, SIL[0]);
        }

        // Swinging paper lantern(s)
        const lanPositions = detail === 'Twin Lanterns' ? [cx0 - 1, cx0 + CW - 1] : [lanOut ? cx0 + CW - 1 : cx0 - 1];
        for (let li = 0; li < lanPositions.length; li++) {
          const ax = lanPositions[li], lx = ax + 0.5 + Math.sin(swing + li * 0.4) * 2, ly = 17, lc = Math.floor(lx);
          X.line(g, ax, 12, lc, 13, INK);
          K.glow(g, lx, ly, 9, LAN[2], 3, 0.34);
          K.ell(g, lx, ly, 2.7, 3.3, (x, y, nx, ny) => (Math.abs(ny) > 0.72 ? LAN[1] : nx * nx + ny * ny < 0.2 ? LAN[4] : nx < 0.2 && ny < 0.35 ? LAN[3] : LAN[2]));
          rect(g, lc - 1, 13, 3, 1, INK); rect(g, lc - 1, 21, 3, 1, INK); put(g, lc, 22, LAN[1]); put(g, lc, 23, LAN[0]);
          if (weather === 'Rain') for (let k = 1; GR + k < n; k++) {
            if ((k + Math.floor(t * 5)) % 6 === 0) continue;
            const y = GR + k, x = lc + (k > 3 && Math.sin(k * 1.7 + t * 3) > 0.75 ? 1 : 0);
            blend(g, x, y, k < 3 ? LAN[3] : k < 6 ? LAN[2] : LAN[1], k < 6 ? 0.9 : 0.7);
            if (k < 4) { blend(g, x - 1, y, LAN[1], 0.5); blend(g, x + 1, y, LAN[1], 0.5); }
          } else if (weather === 'Clear' || weather === 'Autumn Breeze') for (let k = 1; k < 4; k++) for (let x = lc - 2; x <= lc + 2; x++) blend(g, x, GR + k, LAN[1], 0.25);
        }

        // Rare Find Tier 1: Lucky Maneki-Neko beckoning on the counter corner with golden coin & glint!
        if (rf.tier === 1) {
          const mx = cx0 + CW - 5, my = CT - 5;
          const mBody = rfGoldCat ? hx('#f6c844') : hx('#faf4e6'), mSh = rfGoldCat ? hx('#c88a1e') : hx('#d4c8b4');
          const mCol = hx('#e43a3a'), mCoin = hx('#ffdf58');
          const wave = Math.sin(t * 5.2) > 0 ? 1 : 0;
          rect(g, mx, my + 2, 4, 3, mBody); rect(g, mx + 3, my + 2, 1, 3, mSh);
          rect(g, mx, my, 4, 2, mBody);
          put(g, mx, my - 1, mCol); put(g, mx + 3, my - 1, mCol); // ears
          put(g, mx + 1, my + 1, EYE); put(g, mx + 2, my + 1, EYE); // happy eyes
          rect(g, mx, my + 2, 4, 1, mCol); put(g, mx + 1, my + 3, mCoin); put(g, mx + 2, my + 3, mCoin); // gold koban coin
          // Beckoning paw waving up & down!
          put(g, mx - 1, my + 2 - wave, mBody); put(g, mx - 1, my + 1 - wave, WHITE);
          if (((t * 4) | 0) % 3 === 0) put(g, mx + 2, my - 2, mCoin);
        }
        // Rare Find Tier 2: Secret Hungry Tanuki peeking from the alley with leaf on head & striped tail!
        if (rf.tier === 2) {
          const tx = detail === 'Alley Cat' ? 1 : 3, ty = GR - 6;
          const tFur = hx('#7a5436'), tLt = hx('#b88c62'), tDk = hx('#2e1c14'), tLf = hx('#56a844');
          const sniff = Math.sin(t * 4.2) > 0.35 ? -1 : 0;
          const tailW = Math.sin(t * 3.0) > 0 ? 1 : 0;
          // Round belly + body standing on hind paws
          rect(g, tx + 1, ty + 2, 4, 4, tFur); rect(g, tx + 2, ty + 3, 2, 2, tLt);
          // Head with dark raccoon-dog eye mask & warm snout
          rect(g, tx + 1, ty, 4, 2, tLt);
          put(g, tx + 1, ty - 1, tFur); put(g, tx + 4, ty - 1, tFur); // round ears
          put(g, tx + 2, ty, tDk); put(g, tx + 4, ty, tDk); // eye mask
          put(g, tx + 3, ty + 1 + sniff, WHITE); // bright eager eye glint facing cart
          put(g, tx + 5, ty + 1 + sniff, tDk); // nose sniffing up
          // Magic green leaf balanced on head!
          put(g, tx + 2, ty - 2, tLf); put(g, tx + 3, ty - 2, hx('#88cc5e'));
          // Bushy striped tail behind
          put(g, tx, ty + 4, tDk); put(g, tx - 1, ty + 3 + tailW, tFur); put(g, tx - 1, ty + 2 + tailW, tDk);
        }

        // Mirror cart to left side on flipped prints
        if (flip) for (let y = 0; y < n; y++) d.subarray(y * n, y * n + n).reverse();

        // Weather particles (Rain / Snow / Autumn Breeze leaves / Clear warm moths)
        const u0 = flip ? n - cx0 - CW - 2 : cx0 - 3, u1 = flip ? n - cx0 + 2 : cx0 + CW + 2;
        const under = (x, y) => y >= 6 && y < GR && x >= u0 && x < u1;
        const wSign = flip ? -wind : wind;
        for (const f of flakes) {
          if (weather === 'Rain') {
            const y = (f.y * (n + 4) + t * 28 * f.sp) % (n + 4) - 2, x = (((f.x * n + y * (0.25 + wSign * 0.35)) % n) + n) % n;
            if (under(x, y)) continue;
            blend(g, x, y, hx('#9aa6d0'), 0.3); blend(g, x + 0.25, y + 1, hx('#9aa6d0'), 0.5);
          } else if (weather === 'Snow') {
            const y = (f.y * n + t * 3.2 * f.sp) % n, x = (((f.x * n + Math.sin(t * 0.8 + f.ph) * 1.5 + t * wSign * 5) % n) + n) % n;
            if (under(x, y)) continue;
            const c = f.sp > 1.1 ? hx('#e8eefa') : hx('#a8b0cc');
            put(g, x, y, c);
            if (f.sp > 1.18) { put(g, x + 1, y, c); put(g, x, y + 1, c); put(g, x + 1, y + 1, c); }
          } else if (weather === 'Autumn Breeze') {
            const y = (f.y * n + t * 5.2 * f.sp) % n, x = (((f.x * n + t * (5 + wSign * 9) + Math.sin(t * 2 + f.ph) * 2.2) % n) + n) % n;
            if (under(x, y)) continue;
            const c = LEAF[(f.ph * 3) | 0 % 3];
            put(g, x, y, c); put(g, x + 1, y, mix(c, IN[4], 0.3));
          } else {
            // Clear night: tiny warm moths orbiting near the bulb & streetlight
            const mx = (flip ? n - LX : LX) + Math.cos(t * (2.2 + f.sp) + f.ph) * 5.5 + wSign * 3;
            const my = LY + 2 + Math.sin(t * (3.1 + f.sp) + f.ph) * 2.5;
            if (Math.sin(t * 7 + f.ph) > -0.2) put(g, mx, my, IN[5]);
          }
        }
      };
    },
  });
})();

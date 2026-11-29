// Daily issue: from collections-replacements/lab/public/js/p101-funfair.js (server/tools/import-daily-issue.mjs), its counted pieces only
// Lab family · Funfair: the rides and stalls of a summer fair, seen close as chunky pixel art (Daily issue lab).
// A striped helter skelter by the sea, bumper cars under a sparking grid, a coconut shy. Each scene and legendary
// obeys one clear light line, crisp stepped ramps, zero neutral black, and tactile tap + drag play.
(function () {
  'use strict';
  const Math = window.Math;
  const P = window.Proto, U = P.U, X = U.X, K = U.K4;
  const add = def => P.addPixel(Object.assign({ set: 4, fam: 'Funfair' }, def));
  const T = (g, k, v) => (g.trait ? g.trait(k, v) : v);
  const { mixPk: mix, shade, put, rect } = X;
  const hx = K.hx, TAU = Math.PI * 2, WHITE = 0xffffffff;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), hyp = (a, b) => Math.sqrt(a * a + b * b);
  const pal = a => a.map(hx);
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

  // light adds: brighten a colour by a share of the light's colour
  const addL = (c, l, a) => X.rgb(
    Math.min(255, (c & 255) + (l & 255) * a),
    Math.min(255, ((c >> 8) & 255) + ((l >> 8) & 255) * a),
    Math.min(255, ((c >> 16) & 255) + ((l >> 16) & 255) * a)
  );
  function halo(n, cx, cy, r, steps = 3, sy = 1) {
    const idx = [], w = [];
    for (let y = Math.max(0, Math.floor(cy - r * sy)); y <= Math.min(n - 1, Math.ceil(cy + r * sy)); y++) {
      for (let x = Math.max(0, Math.floor(cx - r)); x <= Math.min(n - 1, Math.ceil(cx + r)); x++) {
        const v = 1 - hyp(x + 0.5 - cx, (y + 0.5 - cy) / sy) / r;
        if (v > 0) { idx.push(y * n + x); w.push(Math.ceil(v * steps) / steps); }
      }
    }
    return { idx: Int32Array.from(idx), w: Float32Array.from(w) };
  }
  const shineAdd = (d, H, col, a) => {
    const { idx, w } = H;
    for (let k = 0; k < idx.length; k++) d[idx[k]] = addL(d[idx[k]], col, w[k] * a);
  };
  const flipRows = (d, n) => {
    for (let y = 0; y < n; y++) {
      const r = y * n;
      for (let x = 0; x < (n >> 1); x++) { const a = d[r + x]; d[r + x] = d[r + n - 1 - x]; d[r + n - 1 - x] = a; }
    }
  };
  const putAdd = (d, n, x, y, col, a) => {
    x = x | 0; y = y | 0;
    if (x < 0 || y < 0 || x >= n || y >= n) return;
    const i = y * n + x;
    d[i] = addL(d[i], col, a);
  };

  // skin and hair: mid values, so faces never read as skulls in greyscale
  const SKINS = [['#7a4a32', '#b07a56'], ['#5e3a28', '#8a5a3e'], ['#94664a', '#c8946c'], ['#6e4630', '#a06c4a']].map(pal);
  const HAIRS = pal(['#2a1a14', '#4a2e1c', '#7a4a22', '#b0803a', '#3a2a26']);
  const SHIRTS = [['#1e3a6a', '#3a6ab0'], ['#1e5a3a', '#3a9a5a'], ['#4a2a6a', '#7a4ab0'], ['#1a5a6a', '#2a90a8'], ['#6a2a3e', '#a84862']].map(pal);
  const GULL = [K.spr(['##...##', '..#.#..', '...#...']), K.spr(['.......', '###.###', '...#...'])];

  // ==================================================================
  // 1. HELTER SKELTER
  // ==================================================================
  const STRIPE = {
    Red: ['#4a0c16', '#8a1a22', '#c8302c', '#ec5a40'],
    Blue: ['#0c1a4a', '#1a3480', '#2a56b8', '#4a82dc'],
    Emerald: ['#0a3222', '#145a3a', '#208652', '#44ae70'],
    Plum: ['#2a1244', '#4c2276', '#723ea4', '#9e68cc'],
    Gold: ['#5a3008', '#985c14', '#d49222', '#f8c848'],
  };
  const SKY_HS = {
    Day: { sky: ['#4482cc', '#5896d8', '#6eaadf', '#88bfe6', '#a8d4ee'], sea: ['#1a4a86', '#28609e', '#3a7ab4', '#96cce8'], sand: ['#8a6a48', '#b08c5e', '#d0ac76', '#e8ca96'], key: '#fff2d0', amb: '#345896' },
    'Golden Hour': { sky: ['#383c7c', '#6e4e8a', '#b66078', '#e6845a', '#f8b46c'], sea: ['#262c5c', '#483c6c', '#7c4e6c', '#f4a864'], sand: ['#5c3a40', '#805248', '#a87052', '#d09464'], key: '#ffc474', amb: '#4a3a7a' },
    Dusk: { sky: ['#18163a', '#2e2256', '#522e6c', '#824072', '#b85c6c'], sea: ['#121434', '#22224c', '#3c2e60', '#c87c78'], sand: ['#2c2034', '#422e42', '#5c404e', '#78565c'], key: '#ffb468', amb: '#281e4e' },
    Midnight: { sky: ['#060a22', '#0a1030', '#10183e', '#18224c', '#222e5c'], sea: ['#060a1e', '#0c1430', '#142042', '#526288'], sand: ['#141428', '#1e1e36', '#2a2842', '#3a3650'], key: '#ffd88a', amb: '#182048' },
  };

  function makeHelterLegendary(leg, U, g) {
    const { n, d } = g;
    const R = leg.R;
    const seed = R.int(1, 9999);
    const id = leg.id; // 0: Lighthouse Spiral, 1: Singularity Drop, 2: Quantum Helix

    // Shared helix constants
    const cx = R.int(20, 25);
    const turns = R.pick([3, 3, 4]);
    const GROUND = 43, RT = 5.8, RS = 10.6, RM = 8.2, TOP = 12, APEX = 3, ROOFR = 8.2;
    const H0 = 15, H1 = 40, TH = turns * TAU, PITCH = (H1 - H0) / turns, FS = 0.28;
    const hOf = th => H0 + (th / TAU) * PITCH;
    const yOf = (th, r) => hOf(th) + FS * r * Math.cos(th);
    const RUN = RS + 4.5, RUNY = yOf(TH, RM);

    const bg = new Uint32Array(n * n), B = { n, d: bg };
    const st = new Uint32Array(n * n), zb = new Float32Array(n * n).fill(-1e9), kind = new Uint8Array(n * n);
    const plot = (x, y, z, c, k) => {
      x = Math.floor(x); y = Math.floor(y);
      if (x < 0 || y < 0 || x >= n || y >= n) return;
      const i = y * n + x;
      if (z >= zb[i]) { zb[i] = z; st[i] = c; kind[i] = k; }
    };

    if (id === 0) {
      // ---- LEGENDARY 0: LIGHTHOUSE SPIRAL ----
      // Light line: sweeping warm lantern searchlight beam cutting across storm-slate indigo sky and foaming sea.
      const beamK = T(g, 'Beam', wpick(R, [['Gold', 45], ['Amber', 32], ['Seafoam', 23]]));
      const stormK = T(g, 'Storm', wpick(R, [['Squall', 42], ['Gale', 34], ['Lightning', 24]]));
      const towerK = T(g, 'Masonry', wpick(R, [['Granite', 40], ['Crimson Band', 35], ['Slate Stone', 25]]));

      const SKY = pal(stormK === 'Lightning'
        ? ['#070b1e', '#0d1430', '#162044', '#223058', '#30426e']
        : ['#050816', '#0a1026', '#121c38', '#1c2a4c', '#283a60']);
      const SEA = pal(['#06101c', '#0b1c2e', '#142d44', '#244862', '#8cc2d8']);
      const ROCK = pal(['#0e121e', '#1c2232', '#2d3648', '#424e64']);
      const BEAM = pal(beamK === 'Seafoam' ? ['#288890', '#6ce0d8', '#d8fff8'] : beamK === 'Amber' ? ['#c45e18', '#ff9e40', '#ffe4a8'] : ['#c89828', '#ffe078', '#fff8d4']);
      const TOW = pal(towerK === 'Crimson Band' ? ['#421218', '#781e24', '#b43430', '#dc5a4c']
        : towerK === 'Slate Stone' ? ['#1a2232', '#2e3a50', '#485872', '#6c7e9a']
        : ['#262c38', '#424a58', '#687282', '#949eae']);
      const CR = pal(['#2c3242', '#586274', '#94a0b2', '#cdd6e2']);
      const SLR = pal(['#183640', '#2a5a66', '#468894', '#72b8c0', '#b4e4e8']);
      const INK = hx('#060916'), FOAM = hx('#cbe4f0'), LANTERN = BEAM[2];

      const HZ = 34;
      K.bands(B, 0, HZ, SKY);
      // Storm clouds
      for (let k = 0; k < 6; k++) {
        const x0 = R.range(0, n), y0 = R.range(2, 16), rw = R.range(7, 13);
        K.ell(B, x0, y0, rw, 2.6, (x, y, nx, ny) => (ny < -0.1 ? SKY[1] : SKY[0]));
      }
      // Stormy sea base
      for (let y = HZ; y < n; y++) for (let x = 0; x < n; x++) {
        bg[y * n + x] = y < HZ + 4 ? SEA[2] : y < HZ + 9 ? SEA[1] : SEA[0];
      }
      // Craggy dark rocky headland under the lighthouse
      for (let y = 37; y < n; y++) {
        const hw = 7 + (y - 37) * 1.4;
        for (let x = 0; x < n; x++) {
          const dx = Math.abs(x - cx);
          const jag = Math.sin(x * 0.7 + seed) * 2.2 + K.hash(x >> 1, y >> 1, seed) * 2.2;
          if (dx < hw + jag) bg[y * n + x] = dx < hw * 0.45 ? ROCK[2] : y < 40 ? ROCK[3] : ROCK[1];
        }
      }
      // Stone Lighthouse tower
      for (let y = TOP; y < GROUND; y++) {
        const rad = RT * (0.76 + 0.34 * ((y - TOP) / (GROUND - TOP)));
        for (let x = 0; x < n; x++) {
          const dx = x + 0.5 - cx; if (Math.abs(dx) >= rad) continue;
          const nx = dx / rad;
          const tone = nx < -0.35 ? 3 : nx < 0.2 ? 2 : nx < 0.65 ? 1 : 0;
          let c;
          if (towerK === 'Crimson Band') c = (((y - TOP) >> 2) % 2 === 0) ? TOW[tone] : CR[tone];
          else {
            const mortar = (y % 3 === 0) || ((x + ((y / 3) | 0) * 2) % 4 === 0);
            c = mortar ? TOW[Math.max(0, tone - 1)] : TOW[tone];
          }
          plot(x, y, Math.sqrt(Math.max(0, rad * rad - dx * dx)), c, 1);
        }
      }
      // Glowing warm porthole windows
      const wins = [];
      for (let k = 0; k < turns; k++) {
        const wy = Math.round(hOf(TAU * k) + 5);
        if (wy + 3 < GROUND) {
          wins.push(wy);
          for (let y = wy; y < wy + 3; y++) for (let x = cx - 1; x <= cx + 1; x++) {
            const i = y * n + x; st[i] = y === wy + 1 && x === cx ? BEAM[2] : BEAM[1]; kind[i] = 3;
          }
        }
      }
      // Glass lantern room + iron gallery + dome cap
      for (let x = cx - 6; x <= cx + 6; x++) { plot(x, TOP, RT + 3, ROCK[3], 4); plot(x, TOP - 1, RT + 3, ROCK[1], 4); }
      for (let y = TOP - 6; y < TOP - 1; y++) {
        for (let x = cx - 4; x <= cx + 4; x++) {
          const edge = Math.abs(x - cx) === 4 || Math.abs(x - cx) === 1;
          plot(x, y, RT + 3, edge ? ROCK[1] : BEAM[Math.abs(x - cx) < 2 ? 2 : 1], 4);
        }
      }
      for (let y = APEX; y < TOP - 6; y++) {
        const hw = 0.8 + ((y - APEX) / (TOP - 6 - APEX)) * 4.8;
        for (let x = 0; x < n; x++) {
          const dx = x + 0.5 - cx; if (Math.abs(dx) >= hw) continue;
          plot(x, y, RT + 3, dx < 0 ? TOW[3] : TOW[1], 4);
        }
      }
      plot(cx, APEX - 1, RT + 3, BEAM[2], 4);

      // Wet sea-glass & iron spiral chute
      for (let th = -0.15; th <= TH + 0.01; th += 0.012) {
        const s = Math.sin(th), c = Math.cos(th);
        const face = c < -0.15 ? 1 : s < 0.2 ? 3 : 2;
        for (let r = RT - 0.3; r <= RS; r += 0.35) {
          const x = cx + r * s, y = yOf(th, r), z = r * c;
          plot(x, y, z, r > RS - 0.8 ? SLR[4] : SLR[face], 5);
        }
        if (c > -0.3) {
          const x = cx + RS * s, y = yOf(th, RS), z = RS * c;
          plot(x, y + 1, z, ROCK[3], 6); plot(x, y + 2, z, INK, 6);
        }
      }
      // Chute splashes right into a bobbing wooden dock/boat at the bottom right
      for (let q = 0; q <= RUN; q += 0.5) {
        const x = cx + q, yy = RUNY + q * 0.14;
        for (let r = -2.2; r <= 2.6; r += 0.5) plot(x, yy + r * FS - 0.5, RM + r, r > 2.0 ? SLR[4] : SLR[2], 5);
        plot(x, yy + 2.8 * FS + 0.5, RM + 3, ROCK[3], 6);
      }

      const comp = bg.slice();
      for (let i = 0; i < n * n; i++) if (kind[i]) comp[i] = st[i];
      const lanternH = halo(n, cx, TOP - 4, 15, 4, 0.9);
      const rainN = stormK === 'Gale' ? 42 : stormK === 'Lightning' ? 32 : 24;
      const rain = Array.from({ length: rainN }, (_, k) => ({ x: R.range(0, n), y: R.range(0, n), sp: R.range(18, 28) }));
      const buoyX = cx < 23 ? n - 7 : 6;
      const taps = [];
      let tapSeq = 0;
      const PER = 4.2, SLIDE = 2.2 + turns * 0.45, OUT = 0.65;
      const ofs = K.hash(seed, 3, 1) * PER;

      return (t) => {
        for (const tp of g.input.taps()) {
          taps.push({ s: t, x: tp.x * n, y: tp.y * n, k: 2000 + (++tapSeq) });
          if (taps.length > 6) taps.shift();
        }
        d.set(comp);
        // Periodic lightning flash on Lightning storm
        const flash = stormK === 'Lightning' && ((Math.floor(t * 2.5) % 9) === 0) && ((t * 2.5) % 1 < 0.18);
        if (flash) {
          for (let y = 0; y < HZ; y++) for (let x = 0; x < n; x++) d[y * n + x] = addL(d[y * n + x], BEAM[1], 0.28);
        }
        // Sweeping volumetric lighthouse searchlight beam! Dragging aims the beam directly!
        let ang = Math.sin(t * 1.15 + seed * 0.1) * 0.95;
        let beamBoost = 0;
        if (g.input.down && g.input.inside) {
          ang = Math.atan2(g.input.y * n - (TOP - 4), g.input.x * n - cx);
          beamBoost = 0.25;
        }
        const lx = cx, ly = TOP - 4;
        const bdx = Math.cos(ang), bdy = Math.sin(ang);
        const px0 = -bdy, py0 = bdx;
        // Solid smooth volumetric searchlight cone (zero speckle gaps)
        for (let y = 0; y < n; y++) {
          for (let x = 0; x < n; x++) {
            const dx = x + 0.5 - lx, dy = y + 0.5 - ly;
            const along = dx * bdx + dy * bdy;
            if (along < 2.5 || along > 34) continue;
            const perp = Math.abs(dx * px0 + dy * py0);
            const half = 1.1 + along * 0.2;
            if (perp > half) continue;
            const str = (1 - along / 36) * (1 - (perp / (half + 0.4)) * 0.75) * (0.46 + beamBoost);
            d[y * n + x] = addL(d[y * n + x], BEAM[1], str);
          }
        }
        shineAdd(d, lanternH, BEAM[0], 0.32 + beamBoost * 0.4);

        // Animated foamy ocean waves & bobbing buoy
        for (let y = HZ; y < n; y += 2) {
          for (let x = 0; x < n; x++) {
            const wv = Math.sin(x * 0.35 + t * (stormK === 'Gale' ? 5.5 : 3.5) + y * 0.7);
            if (wv > 0.78 && !kind[y * n + x] && d[y * n + x] !== ROCK[1] && d[y * n + x] !== ROCK[2]) {
              d[y * n + x] = y < HZ + 5 ? FOAM : SEA[3];
            }
          }
        }
        const by0 = HZ + 4 + Math.round(Math.sin(t * 3.5) * 1.2);
        put(g, buoyX, by0, TOW[2]); put(g, buoyX + 1, by0, TOW[2]); put(g, buoyX, by0 - 1, ((Math.floor(t * 3) & 1) ? BEAM[2] : BEAM[0]));

        // Riders in yellow oilskins sliding down with lantern glow + splashing into waves!
        const starts = [];
        const k0 = Math.floor((t - ofs - SLIDE - OUT) / PER) - 1;
        for (let k = k0; k <= k0 + 3; k++) starts.push({ s: ofs + k * PER, k });
        for (const tp of taps) starts.push({ s: tp.s, k: tp.k });
        const speedMul = (g.input.down && g.input.inside) ? 1.45 : 1.0;

        for (const r of starts) {
          const a = (t - r.s) * speedMul;
          if (a < 0 || a > SLIDE + OUT + 0.5) continue;
          let rx, ry, rz = 50;
          if (a < SLIDE) {
            const u = a / SLIDE, th = TH * (u * u * 0.35 + u * 0.65);
            rx = cx + RM * Math.sin(th); ry = yOf(th, RM); rz = RM * Math.cos(th);
          } else if (a < SLIDE + OUT) {
            const u = (a - SLIDE) / OUT, q = u * (RUN + 5);
            rx = cx + q; ry = RUNY + q * 0.14 + (q > RUN ? (q - RUN) * 0.8 : 0);
          } else {
            // Big sea splash at landing!
            const u = (a - SLIDE - OUT) / 0.5, sx = Math.round(cx + RUN + 5), sy = Math.round(RUNY + RUN * 0.14 + 3);
            for (let q = -3; q <= 3; q++) {
              const spx = sx + Math.round(q * (1 + u * 1.5)), spy = sy - Math.round((3 - Math.abs(q)) * Math.sin(u * Math.PI));
              put(g, spx, spy, FOAM);
            }
            continue;
          }
          const ix = Math.round(rx), iy = Math.round(ry);
          if (ix >= 1 && iy >= 4 && ix < n - 1 && iy < n - 1 && (zb[iy * n + ix] <= rz + 2.5)) {
            put(g, ix, iy - 4, hx('#f8c43a')); put(g, ix - 1, iy - 4, hx('#c88a1e'));
            put(g, ix, iy - 3, hx('#e0a870'));
            put(g, ix - 1, iy - 2, hx('#e8b028')); put(g, ix, iy - 2, hx('#ffe068')); put(g, ix + 1, iy - 2, BEAM[2]);
            put(g, ix - 1, iy - 1, ROCK[3]); put(g, ix, iy - 1, ROCK[3]); put(g, ix + 1, iy - 1, ROCK[3]);
            putAdd(d, n, ix + 1, iy - 2, BEAM[1], 0.45);
          }
        }
        // Tap lightning/flare bursts right at tapped location
        for (const tp of taps) {
          const a = t - tp.s; if (a < 0 || a > 0.55) continue;
          const u = a / 0.55, rad = 2 + u * 5;
          for (let q = 0; q < 8; q++) {
            const aa = q * (TAU / 8) + u;
            put(g, Math.round(tp.x + Math.cos(aa) * rad), Math.round(tp.y + Math.sin(aa) * rad), q & 1 ? BEAM[2] : FOAM);
          }
        }
        // Slanted storm rain streaks
        const tilt = stormK === 'Gale' ? -0.45 : -0.25;
        for (const rn of rain) {
          const ry = (rn.y + t * rn.sp) % n, rx = ((rn.x + t * rn.sp * tilt) % n + n) % n;
          putAdd(d, n, rx, ry, FOAM, 0.35);
          putAdd(d, n, rx + tilt * 2, ry + 1, SEA[3], 0.25);
        }
      };
    }

    if (id === 1) {
      // ---- LEGENDARY 1: SINGULARITY DROP (Black Hole Event Horizon) ----
      // Light line: blazing warped accretion disc & photon ring bending space behind the obsidian spiral spire; everything unlit drops to deep indigo-obsidian void.
      const accK = T(g, 'Accretion', wpick(R, [['Solar Amber', 44], ['Quasar Blue', 30], ['Crimson Rift', 26]]));
      const lensK = T(g, 'Lens', wpick(R, [['Einstein Ring', 42], ['Relativistic Jet', 32], ['Tidal Halo', 26]]));
      const spireK = T(g, 'Spire', wpick(R, [['Obsidian Chrome', 42], ['Titanium Rib', 32], ['Void Monolith', 26]]));

      const VOID = pal(accK === 'Quasar Blue' ? ['#030612', '#070e24', '#0e1b3c', '#182e5c']
        : accK === 'Crimson Rift' ? ['#0a0412', '#160822', '#281038', '#421a4e']
        : ['#040512', '#090b20', '#121636', '#202652']);
      const ACC = pal(accK === 'Quasar Blue' ? ['#0a2254', '#1652a8', '#38a2f4', '#9ae8ff', '#eefcff']
        : accK === 'Crimson Rift' ? ['#420a1c', '#981838', '#ec3c4e', '#ff945c', '#fff0d4']
        : ['#4c1608', '#ad3610', '#f4801e', '#ffd45c', '#fff8ce']);
      const SPIRE = pal(spireK === 'Titanium Rib' ? ['#121826', '#28344a', '#526480', '#96aac4', '#e0ecfa']
        : spireK === 'Void Monolith' ? ['#0b0a1a', '#1b1836', '#342e5c', '#625894', '#b4aaf0']
        : ['#0c101c', '#1c2438', '#3a4664', '#7284a8', '#cce0f6']);
      const HOLE = hx('#03040c');

      // Deep cosmic void backdrop + subtle nebula dust
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        const dust = Math.sin(x * 0.09 - y * 0.12 + seed) * 0.5 + 0.5;
        const lv = (y / n) * 1.4 + dust * 1.4;
        bg[y * n + x] = VOID[Math.min(3, lv > 2.2 ? 3 : lv > 1.5 ? 2 : lv > 0.8 ? 1 : 0)];
      }
      // Black hole prominently framed in open cosmic space to the upper-right/left behind the spire!
      const bhx = cx < 23 ? 35.5 : 13.5, bhy = 15.0, bhr = 6.2;
      const tilt = lensK === 'Tidal Halo' ? -0.32 : -0.22;
      const ct = Math.cos(tilt), st0 = Math.sin(tilt);

      // Background starfield with subtle gravitational lensing arc distortion near the black hole!
      for (let k = 0; k < 44; k++) {
        const sx = Math.floor(K.hash(k, 1, seed) * n), sy = Math.floor(K.hash(k, 2, seed) * n);
        const dd = hyp(sx - bhx, sy - bhy);
        if (dd < bhr + 4.5) continue;
        bg[sy * n + sx] = K.hash(k, 3, seed) > 0.78 ? ACC[4] : VOID[3];
        if (dd < bhr + 9.5) {
          const ang = Math.atan2(sy - bhy, sx - bhx) + Math.PI * 0.5;
          put(B, Math.round(sx + Math.cos(ang)), Math.round(sy + Math.sin(ang)), ACC[2]);
        }
      }

      // Relativistic polar plasma jets shooting vertically from black hole poles!
      if (lensK === 'Relativistic Jet') {
        for (let y = 0; y < n; y++) {
          const dy = Math.abs(y - bhy);
          if (dy < bhr - 0.5) continue;
          const jx = bhx + (y - bhy) * (-st0 * 0.45);
          const hw = 0.9 + (dy - bhr) * 0.085;
          for (let q = -Math.ceil(hw + 1); q <= Math.ceil(hw + 1); q++) {
            const xx = Math.round(jx + q);
            if (xx < 0 || xx >= n) continue;
            const u = Math.abs(q) / (hw + 0.5);
            if (u < 1) bg[y * n + xx] = addL(bg[y * n + xx], u < 0.35 ? ACC[4] : u < 0.7 ? ACC[2] : ACC[1], 0.88 - u * 0.52);
          }
        }
      }

      // Massive warped Gargantua accretion disc + unmistakable dark Event Horizon + Einstein-ring arches!
      const accHalo = halo(n, bhx, bhy, 20, 5, 0.85);
      shineAdd(bg, accHalo, ACC[1], 0.32);
      const discPts = [];
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        const dx = x + 0.5 - bhx, dy = y + 0.5 - bhy;
        const dd = hyp(dx, dy);
        const rx = dx * ct - dy * st0, ry = dx * st0 + dy * ct;
        const discR = hyp(rx, ry * 4.2);
        // Warped Einstein-ring upper & lower arches bending cleanly over & under the dark event horizon!
        const haloR = hyp(dx * 0.94, (dy + (dy < 0 ? 0.9 : -0.9)) * 1.04);
        const onUpperArch = haloR >= bhr - 0.2 && haloR <= bhr + (lensK === 'Einstein Ring' ? 3.8 : 2.8) && dy < 2.2;
        const onLowerArch = lensK !== 'Relativistic Jet' && haloR >= bhr - 0.2 && haloR <= bhr + (lensK === 'Einstein Ring' ? 2.8 : 2.0) && dy > 2.0;
        const onDisc = discR >= bhr + 0.2 && discR <= (lensK === 'Tidal Halo' ? 23.0 : 19.5) && Math.abs(ry) < 2.9;

        if (onUpperArch || onLowerArch) {
          const u = 1 - Math.abs(haloR - (bhr + 0.85)) / 3.0;
          if (u > 0) {
            const col = u > 0.7 ? ACC[4] : u > 0.45 ? ACC[3] : u > 0.22 ? ACC[2] : ACC[1];
            bg[y * n + x] = col;
            if (((x + y) & 1) === 0 && u > 0.3) discPts.push({ i: y * n + x, ph: Math.atan2(dy, dx), rad: haloR, hot: u > 0.65 });
          }
        }
        // Pitch-dark Event Horizon sphere with razor-thin blazing photon ring!
        if (dd < bhr) {
          bg[y * n + x] = dd > bhr - 1.05 ? ACC[4] : dd > bhr - 1.75 ? ACC[2] : HOLE;
        }
        // Sweeping front accretion disc crossing across the equator of the black hole!
        if (onDisc && (ry > -0.9 || dd >= bhr)) {
          const band = 1 - Math.abs(discR - (bhr + 3.2)) / 16.5;
          const doppler = rx < 0 ? 0.22 : -0.08;
          const v = clamp(band + doppler - Math.abs(ry) * 0.2, 0, 1);
          const col = v > 0.78 ? ACC[4] : v > 0.55 ? ACC[3] : v > 0.32 ? ACC[2] : v > 0.14 ? ACC[1] : ACC[0];
          bg[y * n + x] = col;
          if (v > 0.22 && ((x ^ y) & 1)) discPts.push({ i: y * n + x, ph: Math.atan2(ry * 4.2, rx), rad: discR, hot: v > 0.6 });
        }
      }
      // Floating grav-anchor deck at base of spire
      for (let y = GROUND - 1; y <= GROUND + 3; y++) {
        const hw = 13 - Math.abs(y - (GROUND + 1)) * 2.5;
        for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
          if (x >= 0 && x < n) bg[y * n + x] = y === GROUND - 1 ? ACC[3] : y === GROUND ? SPIRE[3] : y === GROUND + 1 ? SPIRE[1] : SPIRE[0];
        }
      }

      // Helter Skelter Obsidian / Titanium / Monolith Spire (lit dramatically from the Black Hole!)
      const bhSide = bhx >= cx ? 1 : -1;
      for (let y = TOP; y < GROUND; y++) for (let x = 0; x < n; x++) {
        const dx = x + 0.5 - cx; if (Math.abs(dx) >= RT) continue;
        const nx = dx / RT, l = nx * bhSide;
        const rim = l > 0.62;
        const tone = l > 0.45 ? 4 : l > 0.05 ? 3 : l > -0.45 ? 2 : 1;
        let c;
        if (spireK === 'Titanium Rib') {
          const rib = ((y - TOP) % 4 === 0);
          const coreSlit = Math.abs(dx) < 1.25;
          c = coreSlit ? ACC[3] : rib ? SPIRE[Math.min(4, tone)] : SPIRE[Math.max(0, tone - 2)];
        } else if (spireK === 'Void Monolith') {
          const rune = Math.abs(dx) < 1.1 && ((y - TOP) % 3 !== 0);
          c = rune ? ACC[4] : rim ? ACC[2] : SPIRE[Math.max(0, tone - 1)];
        } else {
          // Obsidian Chrome: razor-sharp specular highlight facing the black hole
          c = rim ? ACC[3] : Math.abs(nx - bhSide * 0.35) < 0.16 ? SPIRE[4] : SPIRE[Math.max(0, tone - 1)];
        }
        plot(x, y, Math.sqrt(RT * RT - dx * dx), c, 1);
      }
      // Sleek tapered singularity crown & floating event-beacon at APEX
      for (let y = APEX + 2; y <= TOP; y++) {
        const u = (y - (APEX + 2)) / (TOP - (APEX + 2));
        const hw = 1.0 + u * (ROOFR - 0.6);
        for (let x = 0; x < n; x++) {
          const dx = x + 0.5 - cx; if (Math.abs(dx) >= hw) continue;
          const nx = dx / Math.max(1, hw), l = nx * bhSide;
          const c = y === TOP ? ACC[3] : l > 0.65 ? ACC[3] : l > 0.15 ? SPIRE[4] : l > -0.35 ? SPIRE[2] : SPIRE[0];
          plot(x, y, RT + 3, c, 4);
        }
      }
      // Glowing hard-light grav-chute spiral!
      for (let th = -0.15; th <= TH + 0.01; th += 0.012) {
        const s = Math.sin(th), c = Math.cos(th), back = c < -0.05;
        const face = back ? 0 : (s * bhSide > 0.15 ? 3 : 2);
        for (let r = RT - 0.3; r <= RS; r += 0.35) {
          const x = cx + r * s, y = yOf(th, r), z = r * c;
          const rail = r > RS - 0.9, inner = r < RT + 0.7;
          plot(x, y, z, rail ? ACC[back ? 2 : 4] : inner ? SPIRE[1] : SPIRE[face], 5);
        }
        if (c > -0.25) {
          const x = cx + RS * s, y = yOf(th, RS), z = RS * c;
          plot(x, y + 1, z, ACC[s * bhSide > 0 ? 3 : 2], 6);
          plot(x, y + 2, z, SPIRE[0], 6);
        }
      }
      // Run-out chute straight into a swirling miniature warp-portal ring!
      for (let q = 0; q <= RUN; q += 0.5) {
        const x = cx + q, yy = RUNY + q * 0.12;
        for (let r = -2.2; r <= 2.6; r += 0.5) plot(x, yy + r * FS - 0.5, RM + r, r > 1.9 ? ACC[4] : SPIRE[2], 5);
        plot(x, yy + 2.8 * FS + 0.5, RM + 3, ACC[2], 6);
      }
      const comp = bg.slice();
      for (let i = 0; i < n * n; i++) if (kind[i]) comp[i] = st[i];
      // Precompute orbiting tidal debris motes
      const motes = Array.from({ length: 18 }, (_, k) => ({
        ang: R.range(0, TAU), rad: R.range(bhr + 2.5, 22), sp: R.range(0.6, 1.5),
      }));
      const portX = Math.min(n - 4, Math.round(cx + RUN + 3.5)), portY = Math.round(RUNY + RUN * 0.12 + 1);
      const taps = [];
      let tapSeq = 0;
      const PER = 3.6, SLIDE = 2.0 + turns * 0.45, OUT = 0.62;
      const ofs = K.hash(seed, 5, 1) * PER;

      return (t) => {
        for (const tp of g.input.taps()) {
          taps.push({ s: t, x: tp.x * n, y: tp.y * n, k: 3000 + (++tapSeq) });
          if (taps.length > 6) taps.shift();
        }
        d.set(comp);
        const drag = g.input.down && g.input.inside;
        const gx = drag ? g.input.x * n : bhx, gy = drag ? g.input.y * n : bhy;

        // Live swirling plasma shimmer along the accretion disc & Einstein ring (behind spire)
        const sw = t * (drag ? 5.5 : 2.8);
        for (let k = 0; k < discPts.length; k++) {
          const pt = discPts[k];
          if (kind[pt.i]) continue;
          const v = Math.sin(pt.ph * 3 - sw + pt.rad * 0.55);
          if (v > 0.62) d[pt.i] = addL(d[pt.i], pt.hot ? ACC[4] : ACC[3], 0.48);
        }
        // Orbiting fiery stardust motes whipping around the black hole
        for (const m of motes) {
          const aa = m.ang + t * m.sp * (drag ? 2.2 : 1.0);
          const mx0 = Math.cos(aa) * m.rad, my0 = Math.sin(aa) * m.rad * 0.28;
          const mx = Math.round(bhx + mx0 * ct + my0 * st0), my = Math.round(bhy - mx0 * st0 + my0 * ct);
          if (mx >= 0 && mx < n && my >= 0 && my < n && !kind[my * n + mx]) {
            put(g, mx, my, m.rad < bhr + 6 ? ACC[4] : ACC[3]);
          }
        }
        // Floating orbiting singularity beacon at APEX
        const bx0 = Math.round(Math.cos(t * 3.5) * 4.2), by0 = Math.round(Math.sin(t * 3.5) * 1.4);
        put(g, cx, APEX, ACC[4]); put(g, cx, APEX + 1, ACC[2]);
        put(g, cx + bx0, APEX + by0, ACC[4]); put(g, cx - bx0, APEX - by0, ACC[3]);
        putAdd(d, n, cx, APEX, ACC[2], 0.5);

        // Swirling mini warp-portal at chute landing!
        for (let q = 0; q < 10; q++) {
          const aa = t * 5 + q * (TAU / 10);
          const px = Math.round(portX + Math.cos(aa) * 2.2), py = Math.round(portY + Math.sin(aa) * 3.2);
          put(g, px, py, q & 1 ? ACC[4] : ACC[2]);
        }
        put(g, portX, portY, HOLE);

        // Relativistic astro-glider riders streaking down with blazing plasma trails!
        const starts = [];
        const k0 = Math.floor((t - ofs - SLIDE - OUT) / PER) - 1;
        for (let k = k0; k <= k0 + 4; k++) starts.push({ s: ofs + k * PER, k });
        for (const tp of taps) starts.push({ s: tp.s, k: tp.k });

        for (const r of starts) {
          const a = (t - r.s) * (drag ? 1.55 : 1);
          if (a < 0 || a > SLIDE + OUT + 0.35) continue;
          if (a >= SLIDE + OUT) {
            // Warp-portal flash when rider dives into singularity ring!
            const u = (a - SLIDE - OUT) / 0.35;
            for (let q = 0; q < 8; q++) {
              const aa = q * (TAU / 8) + u * 2, rad = 1.5 + u * 4.5;
              putAdd(d, n, portX + Math.cos(aa) * rad, portY + Math.sin(aa) * rad, ACC[4], 1 - u);
            }
            continue;
          }
          for (let tr = 3; tr >= 0; tr--) {
            const aa = a - tr * 0.065;
            if (aa < 0) continue;
            let rx, ry, rz = 50;
            if (aa < SLIDE) {
              const u = aa / SLIDE, th = TH * (u * u * 0.38 + u * 0.62);
              rx = cx + RM * Math.sin(th); ry = yOf(th, RM); rz = RM * Math.cos(th);
            } else {
              const u = (aa - SLIDE) / OUT, q = u * (RUN + 3.5);
              rx = cx + q; ry = RUNY + q * 0.12;
            }
            const ix = Math.round(rx), iy = Math.round(ry);
            if (ix >= 1 && iy >= 3 && ix < n - 1 && iy < n - 1 && zb[iy * n + ix] <= rz + 2.5) {
              if (tr === 0) {
                put(g, ix, iy - 3, WHITE);
                put(g, ix - 1, iy - 2, ACC[4]); put(g, ix, iy - 2, WHITE); put(g, ix + 1, iy - 2, ACC[4]);
                put(g, ix - 1, iy - 1, SPIRE[4]); put(g, ix, iy - 1, ACC[3]); put(g, ix + 1, iy - 1, SPIRE[4]);
                putAdd(d, n, ix, iy - 2, ACC[3], 0.55);
              } else {
                putAdd(d, n, ix, iy - 1, ACC[tr === 1 ? 4 : 2], 0.72 - tr * 0.18);
              }
            }
          }
        }
        // Tap gravitational lensing flare + drag singularity vortex!
        for (const tp of taps) {
          const a = t - tp.s; if (a < 0 || a > 0.65) continue;
          const u = a / 0.65, rad = 1.5 + u * 7.5;
          for (let q = 0; q < 12; q++) {
            const aa = q * (TAU / 12) + u * 2.5;
            putAdd(d, n, tp.x + Math.cos(aa) * rad, tp.y + Math.sin(aa) * rad, q & 1 ? WHITE : ACC[3], 1 - u);
          }
        }
        if (drag) {
          for (let q = 0; q < 8; q++) {
            const aa = t * 9 + q * (TAU / 8), rr = 2.5 + (q % 2) * 2.2;
            putAdd(d, n, gx + Math.cos(aa) * rr, gy + Math.sin(aa) * rr, q & 1 ? WHITE : ACC[3], 0.8);
          }
          put(g, Math.round(gx), Math.round(gy), HOLE);
        }
      };
    }

    // ---- LEGENDARY 2: QUANTUM HELIX (Quantum Containment Lab) ----
    // Light line: intense luminous central plasma reactor & levitating magnetic energy rings illuminating sleek white-ceramic and slate clean-room tech.
    const plasK = T(g, 'Plasma', wpick(R, [['Fusion Cyan', 44], ['Antimatter Violet', 30], ['Ion Amber', 26]]));
    const labK = T(g, 'Lab', wpick(R, [['Clean Room', 42], ['Orbital Bay', 32], ['Cryo Vault', 26]]));
    const ringK = T(g, 'Rings', wpick(R, [['Tri-Gimbal', 42], ['Maglev Coils', 32], ['Hex Shield', 26]]));

    const PLAS = pal(plasK === 'Antimatter Violet' ? ['#2e125a', '#6e2ed0', '#b474ff', '#e4c4ff', '#faf2ff']
      : plasK === 'Ion Amber' ? ['#5a2408', '#bc5812', '#f89e28', '#ffdc72', '#fff8d4']
      : ['#0a3c58', '#1680be', '#48cef8', '#aef4ff', '#f0fdff']);
    const LAB = pal(labK === 'Cryo Vault' ? ['#0d1828', '#1a2f4a', '#355474', '#7ea6c8', '#d4ecfc']
      : labK === 'Orbital Bay' ? ['#0c1220', '#1e2a3e', '#465874', '#92a8c2', '#e4effa']
      : ['#162030', '#2d3b50', '#586b84', '#9bb0c6', '#e8f1fa']);
    const TECH = pal(['#0d1320', '#1e293c', '#3c4d66', '#8298b4', '#dce8f6']);
    const SPACE = pal(['#050816', '#0a1228', '#142246', '#284476']);

    const FLR = 39;
    // Sleek clean-room / orbital / cryo lab backdrop (richer slate midtones so the white-ceramic & plasma spire pops!)
    for (let y = 0; y < FLR; y++) for (let x = 0; x < n; x++) {
      if (labK === 'Orbital Bay' && y >= 5 && y <= 26 && x >= 4 && x < n - 4) {
        const limb = hyp(x - (cx < 23 ? 38 : 12), y - 34);
        if (limb < 16) bg[y * n + x] = limb > 14.5 ? PLAS[3] : limb > 12 ? SPACE[3] : SPACE[2];
        else bg[y * n + x] = SPACE[y < 14 ? 0 : 1];
      } else if (labK === 'Cryo Vault') {
        const panel = (x % 10 === 0) || (y % 8 === 0);
        bg[y * n + x] = panel ? LAB[0] : (y < 10 ? LAB[2] : y < 28 ? LAB[1] : LAB[2]);
      } else {
        // Sleek architectural white-trim & silver-slate clean-room chamber with ceiling light bars!
        const seam = (x % 12 === 0) || (y % 9 === 0);
        const topLight = y >= 2 && y <= 3 && (x % 12 > 2) && (x % 12 < 10);
        const trimBand = y === 9 || y === 27;
        bg[y * n + x] = topLight ? LAB[4] : trimBand ? LAB[3] : seam ? LAB[0] : (y < 9 ? LAB[2] : y < 27 ? LAB[1] : LAB[2]);
      }
    }
    // Stars in Orbital Bay viewport + crisp viewport window frame
    if (labK === 'Orbital Bay') {
      for (let k = 0; k < 24; k++) {
        const sx = 5 + Math.floor(K.hash(k, 1, seed) * (n - 10)), sy = 6 + Math.floor(K.hash(k, 2, seed) * 18);
        if (bg[sy * n + sx] === SPACE[0] || bg[sy * n + sx] === SPACE[1]) bg[sy * n + sx] = k & 1 ? WHITE : PLAS[3];
      }
      for (let x = 3; x < n - 3; x++) { bg[4 * n + x] = LAB[3]; bg[27 * n + x] = LAB[3]; bg[28 * n + x] = LAB[1]; }
      for (let y = 4; y <= 27; y++) { bg[y * n + 3] = LAB[3]; bg[y * n + n - 4] = LAB[3]; }
    }
    // Side lab telemetry consoles & clean-room wall pillars
    for (const sx of [1, n - 5]) {
      rect(B, sx, 29, 4, 9, TECH[1]); rect(B, sx, 29, 4, 1, TECH[4]);
      rect(B, sx + 1, 31, 2, 3, PLAS[2]); put(B, sx + 1, 31, PLAS[4]);
    }
    // High-tech grated clean-room floor + recessed plasma floor reflection trench
    for (let y = FLR; y < n; y++) for (let x = 0; x < n; x++) {
      const grid = (y === FLR) || ((x + (y - FLR)) % 8 === 0) || (y % 3 === 0);
      bg[y * n + x] = y === FLR ? LAB[4] : grid ? TECH[0] : (y < 44 ? TECH[2] : TECH[1]);
    }
    // Glowing containment emitter pad under the spire
    K.ell(B, cx, GROUND + 1, 12, 3.2, (x, y, nx, ny) => {
      const rr = nx * nx + ny * ny;
      return rr > 0.72 ? TECH[4] : rr > 0.42 ? PLAS[2] : PLAS[3];
    });

    // Central Quantum Containment Spire: sleek white-ceramic outer fins framing a dark glass jacket & intense central plasma core!
    const coreIdx = [];
    for (let y = TOP; y < GROUND; y++) for (let x = 0; x < n; x++) {
      const dx = x + 0.5 - cx; if (Math.abs(dx) >= RT) continue;
      const nx = dx / RT, adx = Math.abs(dx);
      const collar = ((y - TOP) % 8 === 0) || ((y - TOP) % 8 === 1);
      let c;
      if (collar) {
        c = nx < -0.2 ? LAB[4] : nx < 0.35 ? LAB[3] : TECH[1];
      } else if (adx < 2.2) {
        c = adx < 1.05 ? PLAS[4] : PLAS[2];
        coreIdx.push({ i: y * n + x, y, inner: adx < 1.05 });
      } else if (adx < 3.4) {
        // Dark tinted containment glass frame around the plasma core for razor-sharp contrast!
        c = TECH[0];
      } else {
        c = nx < -0.5 ? LAB[4] : nx > 0.5 ? TECH[1] : LAB[3];
      }
      plot(x, y, Math.sqrt(RT * RT - dx * dx), c, 1);
    }
    // Sleek futuristic dome emitter crown at top (APEX..TOP)
    for (let y = APEX + 3; y <= TOP; y++) {
      const u = (y - (APEX + 3)) / (TOP - (APEX + 3));
      const hw = 1.6 + Math.sin(u * Math.PI * 0.5) * (ROOFR - 1.2);
      for (let x = 0; x < n; x++) {
        const dx = x + 0.5 - cx; if (Math.abs(dx) >= hw) continue;
        const nx = dx / Math.max(1, hw);
        const c = Math.abs(dx) < 1.2 ? PLAS[3] : y === TOP ? TECH[0] : nx < -0.2 ? LAB[4] : nx < 0.4 ? LAB[3] : TECH[1];
        plot(x, y, RT + 3, c, 4);
      }
    }
    // Translucent maglev crystal-tech spiral chute: dark titanium base + clean white deck + blazing plasma rail!
    for (let th = -0.15; th <= TH + 0.01; th += 0.012) {
      const s = Math.sin(th), c = Math.cos(th), back = c < -0.05;
      for (let r = RT - 0.3; r <= RS; r += 0.35) {
        const x = cx + r * s, y = yOf(th, r), z = r * c;
        const rail = r > RS - 0.9, inner = r < RT + 0.85;
        plot(x, y, z, rail ? PLAS[back ? 1 : 4] : inner ? TECH[1] : LAB[back ? 1 : (s < 0.25 ? 4 : 3)], 5);
      }
      if (c > -0.25) {
        const x = cx + RS * s, y = yOf(th, RS), z = RS * c;
        plot(x, y + 1, z, TECH[1], 6);
        plot(x, y + 2, z, TECH[0], 6);
      }
    }
    // Sleek maglev run-out ramp & docking emitter on right
    for (let q = 0; q <= RUN; q += 0.5) {
      const x = cx + q, yy = RUNY + q * 0.12;
      for (let r = -2.2; r <= 2.6; r += 0.5) plot(x, yy + r * FS - 0.5, RM + r, r > 1.9 ? PLAS[4] : LAB[3], 5);
      plot(x, yy + 2.8 * FS + 0.5, RM + 3, TECH[2], 6);
    }
    const dockX = Math.min(n - 4, Math.round(cx + RUN + 2.5)), dockY = Math.round(RUNY + RUN * 0.12 + 1);
    rect(B, dockX - 2, dockY + 1, 5, 2, TECH[2]); rect(B, dockX - 1, dockY, 3, 1, PLAS[3]);

    const comp = bg.slice();
    for (let i = 0; i < n * n; i++) if (kind[i]) comp[i] = st[i];
    const coreH = halo(n, cx, (TOP + GROUND) / 2, 18, 4, 1.15);
    const taps = [];
    let tapSeq = 0;
    const PER = 3.5, SLIDE = 1.9 + turns * 0.44, OUT = 0.58;
    const ofs = K.hash(seed, 7, 1) * PER;

    return (t) => {
      for (const tp of g.input.taps()) {
        taps.push({ s: t, x: tp.x * n, y: tp.y * n, k: 4000 + (++tapSeq) });
        if (taps.length > 6) taps.shift();
      }
      d.set(comp);
      const drag = g.input.down && g.input.inside;
      const gx = drag ? g.input.x * n : cx, gy = drag ? g.input.y * n : 22;
      const spd = drag ? 2.6 : 1.0;

      // Live pulsing plasma core waves rising up inside the containment glass!
      for (let k = 0; k < coreIdx.length; k++) {
        const ci = coreIdx[k];
        const wv = Math.sin(ci.y * 0.55 - t * 9 * spd);
        if (wv > 0.35) d[ci.i] = ci.inner ? WHITE : PLAS[4];
        else if (wv < -0.5) d[ci.i] = ci.inner ? PLAS[3] : PLAS[1];
      }
      shineAdd(d, coreH, PLAS[1], (drag ? 0.34 : 0.2) + 0.05 * Math.sin(t * 6));

      // Wide, unmistakable floating magnetic containment rings orbiting clearly out in open lab space!
      const drawRing = (ry, rxR, ryR, tiltA, phase) => {
        const steps = 64;
        for (let q = 0; q < steps; q++) {
          const aa = (q / steps) * TAU + phase;
          const lx = Math.cos(aa) * rxR, lz = Math.sin(aa) * rxR;
          const x = Math.round(cx + lx * Math.cos(tiltA) - lz * 0.1 * Math.sin(tiltA));
          const y = Math.round(ry + lx * Math.sin(tiltA) * 0.48 + Math.sin(aa) * ryR);
          if (x < 0 || x >= n || y < 0 || y >= n) continue;
          const i = y * n + x;
          if (lz < zb[i] - 1.5 && kind[i]) continue;
          const spark = ((q + Math.floor(t * 14 * spd)) % 12) === 0;
          d[i] = spark ? WHITE : lz > 0 ? PLAS[3] : PLAS[1];
          if (lz > 2) putAdd(d, n, x, y + 1, PLAS[2], 0.42);
        }
      };
      if (ringK === 'Tri-Gimbal') {
        drawRing(21, 17.5, 4.2, 0.36 + Math.sin(t * 1.2) * 0.06, t * 2.4 * spd);
        drawRing(28, 18.0, 4.0, -0.34 + Math.cos(t * 1.1) * 0.06, -t * 2.0 * spd);
        drawRing(14, 14.5, 2.8, 0.12, t * 3.1 * spd);
      } else if (ringK === 'Maglev Coils') {
        for (let k = 0; k < 3; k++) {
          const yy = 14 + ((k * 9 + (t * 4 * spd) % 9) % 24);
          drawRing(yy, 16.5, 3.0, 0, t * 2.5 * spd + k * 2);
        }
      } else {
        drawRing(24, 17.5, 4.2, 0.08, t * 1.8 * spd);
        for (let k = 0; k < 6; k++) {
          const aa = t * 1.4 * spd + (k / 6) * TAU;
          const nx0 = Math.round(cx + Math.cos(aa) * 17.5), ny0 = Math.round(24 + Math.sin(aa) * 7.2);
          const nz = Math.sin(aa) * 17.5;
          if (nx0 >= 1 && nx0 < n - 1 && ny0 >= 1 && ny0 < n - 1 && (nz >= zb[ny0 * n + nx0] - 1 || !kind[ny0 * n + nx0])) {
            rect(g, nx0 - 1, ny0 - 1, 3, 3, PLAS[2]); put(g, nx0, ny0, WHITE);
          }
        }
      }

      // Levitating plasma orb above the APEX emitter crown!
      const orbY = APEX + Math.round(Math.sin(t * 4.5) * 0.9);
      K.ell(g, cx, orbY, 2.2, 2.2, (x, y, nx, ny) => ((nx * nx + ny * ny) < 0.35 ? WHITE : PLAS[3]));
      putAdd(d, n, cx, orbY, PLAS[2], 0.55);

      // Blinking telemetry monitor LEDs on side consoles
      const ledOn = (Math.floor(t * 5) & 1) === 0;
      put(g, 2, 32, ledOn ? WHITE : PLAS[3]); put(g, n - 4, 33, ledOn ? PLAS[3] : WHITE);
      if (labK === 'Cryo Vault') {
        for (let k = 0; k < 6; k++) {
          const vx = 4 + k * 8, vy = Math.round(FLR - ((t * 7 + k * 3) % 9));
          putAdd(d, n, vx, vy, LAB[4], 0.45);
        }
      }

      // Maglev hover-capsules accelerating down the Quantum Helix!
      const starts = [];
      const k0 = Math.floor((t - ofs - SLIDE - OUT) / PER) - 1;
      for (let k = k0; k <= k0 + 4; k++) starts.push({ s: ofs + k * PER, k });
      for (const tp of taps) starts.push({ s: tp.s, k: tp.k });

      for (const r of starts) {
        const a = (t - r.s) * (drag ? 1.55 : 1);
        if (a < 0 || a > SLIDE + OUT + 0.3) continue;
        if (a >= SLIDE + OUT) {
          const u = (a - SLIDE - OUT) / 0.3;
          for (let q = -3; q <= 3; q++) putAdd(d, n, dockX + q, dockY - Math.round(u * 3), PLAS[4], 1 - u);
          continue;
        }
        for (let tr = 3; tr >= 0; tr--) {
          const aa = a - tr * 0.065;
          if (aa < 0) continue;
          let rx, ry, rz = 50;
          if (aa < SLIDE) {
            const u = aa / SLIDE, th = TH * (u * u * 0.35 + u * 0.65);
            rx = cx + RM * Math.sin(th); ry = yOf(th, RM); rz = RM * Math.cos(th);
          } else {
            const u = (aa - SLIDE) / OUT, q = u * (RUN + 2.5);
            rx = cx + q; ry = RUNY + q * 0.12;
          }
          const ix = Math.round(rx), iy = Math.round(ry);
          if (ix >= 1 && iy >= 3 && ix < n - 1 && iy < n - 1 && zb[iy * n + ix] <= rz + 2.5) {
            if (tr === 0) {
              put(g, ix - 1, iy - 2, LAB[4]); put(g, ix, iy - 2, WHITE); put(g, ix + 1, iy - 2, LAB[4]);
              put(g, ix - 1, iy - 1, PLAS[3]); put(g, ix, iy - 1, PLAS[4]); put(g, ix + 1, iy - 1, PLAS[3]);
              putAdd(d, n, ix, iy - 2, PLAS[2], 0.55);
            } else {
              putAdd(d, n, ix, iy - 1, PLAS[tr === 1 ? 4 : 2], 0.7 - tr * 0.18);
            }
          }
        }
      }
      // Tap magnetic containment shockwave + drag overclock plasma arc!
      for (const tp of taps) {
        const a = t - tp.s; if (a < 0 || a > 0.6) continue;
        const u = a / 0.6, rad = 1.5 + u * 7;
        for (let q = 0; q < 12; q++) {
          const aa = q * (TAU / 12) + u * 2;
          putAdd(d, n, tp.x + Math.cos(aa) * rad, tp.y + Math.sin(aa) * rad, q & 1 ? WHITE : PLAS[3], 1 - u);
        }
      }
      if (drag) {
        // Electric plasma filament arcing from the core to the cursor!
        const steps = 8;
        let px0 = cx, py0 = 22;
        for (let k = 1; k <= steps; k++) {
          const u = k / steps;
          const jx = k < steps ? (K.hash(k, Math.floor(t * 20), seed) - 0.5) * 4 : 0;
          const jy = k < steps ? (K.hash(k + 20, Math.floor(t * 20), seed) - 0.5) * 4 : 0;
          const nx0 = Math.round(cx + (gx - cx) * u + jx), ny0 = Math.round(22 + (gy - 22) * u + jy);
          X.line(g, px0, py0, nx0, ny0, (xx, yy) => putAdd(d, n, xx, yy, PLAS[4], 0.85));
          px0 = nx0; py0 = ny0;
        }
        put(g, Math.round(gx), Math.round(gy), WHITE);
      }
    };
  }

  add({
    name: 'Helter Skelter', countTraits: ["Stripes","Banner","Rare Find"], seed: 0, sizes: [50], fps: 12,
    interactive: 'Tap anywhere to launch a rider with a confetti burst; hold and drag to steer the seaside wind, whirl the flag, and boost riders off the slide.',
    recipe: 'A striped helter skelter at a seaside fair, the flag snapping on top and gulls going over. Riders climb up inside past glowing windows, sit on a mat at the top, spiral down the chute and shoot onto the sand. Tap to launch a rider with confetti; drag to steer the wind and turbo-boost the ride. In homage to the Helter Skelter collection from Drop 03.',
    make(R, U, g) {
      const leg = legOf(g, 'Helter Skelter', ['Lighthouse Spiral', 'Singularity Drop', 'Quantum Helix']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');
      if (leg) return makeHelterLegendary(leg, U, g);

      const { n, d } = g;
      const timeK = T(g, 'Time', wchoose(R, g, 'Day', [['Day', 40], ['Golden Hour', 26], ['Dusk', 20], ['Midnight', 14]]));
      const stK = T(g, 'Stripes', wchoose(R, g, 'Red', [['Red', 34], ['Blue', 26], ['Emerald', 20], ['Plum', 14], ['Gold', 6]]));
      const setK = T(g, 'Setting', wchoose(R, g, 'Seaside', [['Seaside', 38], ['Boardwalk', 26], ['Carnival', 22], ['Cliffside', 14]]));
      const wxK = T(g, 'Weather', wchoose(R, g, 'Clear', [['Clear', 44], ['Breeze', 24], ['Rainbow', 14], ['Fireworks', 10], ['Lanterns', 8]]));
      const rf = rareOf(g, 'Helter Skelter', 'Golden Mat', 'Beach Crab');
      const E = extraOf(g, 'Helter Skelter');
      const shoreK = T(g, 'Shoreline', g.home ? 'Open Sand' : wpick(E, [['Open Sand', 24], ['Sailboats', 22], ['Beach Umbrellas', 20], ['Kite Flier', 18], ['Pier Lamps', 16]]));
      const banK = T(g, 'Banner', g.home ? 'Classic' : wpick(E, [['Classic', 24], ['Bunting Strings', 22], ['Gold Spire', 20], ['Star Trim', 18], ['Ribbon Streamers', 16]]));
      T(g, 'Rare Find', rf.label);
      const slide0 = choose(R, g, 'Yellow', ['Yellow', 'Wood', 'Aqua']);
      const slideK = timeK === 'Midnight' && slide0 === 'Aqua' ? 'Yellow' : slide0;
      const turns = g.home ? (R(), 3) : R.pick([3, 3, 4]);
      const seed = R.int(1, 9999), flip = g.home ? (R(), false) : R() < 0.45;
      const cx = g.home ? (R(), 22) : R.int(18, 25);
      const nGull = g.home ? (R(), 3) : R.int(2, 4);

      const S = SKY_HS[timeK], SKY = pal(S.sky), SEA = pal(S.sea), SAND = pal(S.sand), KEY = hx(S.key), AMB = hx(S.amb);
      const night = timeK === 'Midnight', dusk = timeK === 'Dusk', gold = timeK === 'Golden Hour';
      const sunL = timeK === 'Day' ? -1 : 1;
      const lit = c => (night ? mix(shade(c, 0.72), AMB, 0.14) : dusk ? mix(shade(c, 0.78), AMB, 0.1) : gold ? mix(shade(c, 0.88), KEY, 0.12) : c);
      const ST = pal(STRIPE[stK]).map(lit), CR = pal(['#6a5a5a', '#b8a698', '#e8dcc6', '#fff6e6']).map(lit);
      const SLR = pal(slideK === 'Wood' ? ['#4a2a14', '#7a4a24', '#a86a34', '#cc8e4a', '#eab470']
        : slideK === 'Aqua' ? ['#16444c', '#246e78', '#3c9aa4', '#6cc4cc', '#b4ecf0']
        : ['#6a3a10', '#a8661a', '#e09a2a', '#f6c040', '#fff0a0']).map(lit);
      const INK = night || dusk ? hx('#060818') : mix(AMB, hx('#100c20'), 0.72);
      const DOOR = (night || dusk) ? hx('#ffc468') : hx('#2a1828');
      const FLAG = pal(stK === 'Red' ? ['#1a4a9a', '#3a7ad0'] : ['#b81e2a', '#ec4a3a']).map(lit), POLE = lit(hx('#4a4050'));
      const MAT = pal(['#5a3418', '#8a5a2a', '#b08040']).map(lit), BULB = pal(['#ffb040', '#fff2b0']);
      const GU = night ? pal(['#50587c', '#8894b8']) : dusk ? pal(['#6a4870', '#e6b8c4']) : gold ? pal(['#6a4a6a', '#f4d4c2']) : pal(['#6a7a96', '#ffffff']);
      const CONF = pal(['#ff5a6e', '#ffd448', '#48c8f0', '#c468ff', '#fff4d0']);

      const GROUND = 44, HZ = 33, RT = 6, RS = 10.5, RM = 8.2, TOP = 11, APEX = 3, ROOFR = 8.5;
      const H0 = 14, H1 = 41, TH = turns * TAU, PITCH = (H1 - H0) / turns, FS = 0.28;
      const hOf = th => H0 + (th / TAU) * PITCH;
      const yOf = (th, r) => hOf(th) + FS * r * Math.cos(th);
      const RUN = RS + 5, RUNY = yOf(TH, RM);

      // ---- Precomputed background
      const bg = new Uint32Array(n * n), B = { n, d: bg };
      K.bands(B, 0, HZ, SKY);
      if (gold) {
        K.glow(B, n - 7, HZ - 3, 15, hx('#ffd080'), 4, 0.52);
        K.ell(B, n - 7, HZ - 4, 3.6, 3.6, () => hx('#fff0b8'));
      }
      if (night || dusk) {
        const nSt = night ? 44 : 20;
        for (let k = 0; k < nSt; k++) {
          const x = (K.hash(k, 1, seed) * n) | 0, y = (K.hash(k, 2, seed) * (HZ - 6)) | 0;
          bg[y * n + x] = mix(bg[y * n + x], hx('#e4e8ff'), K.hash(k, 3, seed) > 0.65 ? 0.85 : 0.45);
        }
        if (night) {
          const mx = cx < 22 ? n - 9 : 8;
          K.ell(B, mx, 8, 3.2, 3.2, (x, y, nx, ny) => (nx - ny > 0.35 ? SKY[1] : hx('#f4eed6')));
        }
      }
      // Rainbow weather arc
      if (wxK === 'Rainbow') {
        const rb = pal(['#e85a5a', '#f4a848', '#f6e068', '#5cc0a0', '#6498e8']);
        const rcx = cx < 22 ? 32 : 16, rcy = HZ + 4;
        for (let y = 0; y < HZ; y++) for (let x = 0; x < n; x++) {
          const dd = hyp(x - rcx, y - rcy);
          const bi = Math.floor(dd - 16);
          if (bi >= 0 && bi < rb.length) bg[y * n + x] = mix(bg[y * n + x], rb[bi], night ? 0.25 : 0.45);
        }
      }
      // Clouds
      if (!night) {
        const nCl = wxK === 'Breeze' ? 4 : 3;
        for (let k = 0; k < nCl; k++) {
          const cx0 = R.range(2, n - 2), cy0 = R.range(4, 17), w = R.range(5, 9);
          K.ell(B, cx0, cy0, w, 1.8, (x, y, nx, ny) => (ny < -0.2 ? mix(SKY[4], WHITE, dusk ? 0.2 : gold ? 0.35 : 0.78) : mix(SKY[3], WHITE, dusk ? 0.1 : gold ? 0.18 : 0.48)));
        }
      }
      // Setting-specific horizon silhouettes
      if (setK === 'Seaside') {
        for (let x = 0; x < n; x++) {
          const h = Math.round(2 + 2 * Math.sin(x * 0.11 + seed) + K.hash(x >> 2, 3, seed));
          if (x < 17 || x > 39) for (let y = HZ - h; y < HZ; y++) bg[y * n + x] = mix(SKY[4], SEA[1], 0.48);
        }
      } else if (setK === 'Boardwalk') {
        // Distant Ferris wheel silhouette on right or left horizon + pier deck
        const fwx = cx < 22 ? n - 9 : 8, fwy = HZ - 7;
        const sil = mix(SKY[3], INK, 0.55);
        for (let k = 0; k < 24; k++) {
          const aa = (k / 24) * TAU;
          put(B, Math.round(fwx + Math.cos(aa) * 6), Math.round(fwy + Math.sin(aa) * 6), sil);
          if (k % 3 === 0) X.line(B, fwx, fwy, Math.round(fwx + Math.cos(aa) * 6), Math.round(fwy + Math.sin(aa) * 6), (x, y) => put(B, x, y, mix(SKY[3], INK, 0.35)));
        }
        X.line(B, fwx, fwy, fwx - 3, HZ, (x, y) => put(B, x, y, sil));
        X.line(B, fwx, fwy, fwx + 3, HZ, (x, y) => put(B, x, y, sil));
      } else if (setK === 'Carnival') {
        // Big-top tent peaks across the mid-ground
        const btx = cx < 22 ? n - 10 : 8;
        for (let y = 0; y < 9; y++) for (let q = -y; q <= y; q++) {
          const xx = btx + q, yy = HZ - 9 + y;
          if (xx >= 0 && xx < n && yy >= 0) bg[yy * n + xx] = ((q + 40) >> 1) & 1 ? mix(CR[2], SKY[2], 0.35) : mix(ST[2], SKY[2], 0.35);
        }
        put(B, btx, HZ - 10, FLAG[1]); put(B, btx + 1, HZ - 10, FLAG[1]);
      } else if (setK === 'Cliffside') {
        // Dramatic rocky cliff & miniature distant lighthouse on side
        const sideL = cx > 22;
        for (let x = 0; x < n; x++) {
          const dist = sideL ? x : (n - 1 - x);
          if (dist < 16) {
            const h = Math.round(Math.max(0, 8 - dist * 0.45 + Math.sin(x * 0.6) * 1.2));
            for (let y = HZ - h; y < HZ; y++) bg[y * n + x] = y < HZ - h + 2 ? mix(SAND[1], SEA[1], 0.35) : mix(SEA[0], INK, 0.35);
          }
        }
        const lhx = sideL ? 5 : n - 6;
        rect(B, lhx, HZ - 12, 2, 5, CR[2]); put(B, lhx, HZ - 13, BULB[1]);
      }

      // Sea & sand / boardwalk planks
      for (let y = HZ; y < 39; y++) for (let x = 0; x < n; x++) bg[y * n + x] = y === HZ ? SEA[2] : y < 36 ? SEA[1] : SEA[0];
      for (let k = 0; k < 10; k++) {
        const y = HZ + 1 + (k % 5), x = R.int(0, n - 5), w = R.int(2, 4);
        for (let q = 0; q < w; q++) bg[y * n + x + q] = SEA[3];
      }
      if (setK === 'Boardwalk') {
        // Wooden promenade planks instead of plain sand
        const PL = pal(['#3a2418', '#5e3c28', '#845a3a', '#a87c52']).map(lit);
        for (let y = 39; y < n; y++) for (let x = 0; x < n; x++) {
          bg[y * n + x] = y === 39 ? PL[3] : (y % 3 === 0 || (x + y * 5) % 11 === 0) ? PL[0] : (y % 2 ? PL[2] : PL[1]);
        }
      } else {
        for (let y = 39; y < n; y++) for (let x = 0; x < n; x++) {
          bg[y * n + x] = y === 39 ? SAND[3] : y < 42 ? SAND[2] : (y + (x >> 2)) % 7 === 0 && K.hash(x >> 1, y, seed) > 0.6 ? SAND[0] : SAND[1];
        }
      }
      // Side fairground tents / beach huts
      const tents = [{ x: R.int(1, 5), col: ST }, { x: R.int(n - 11, n - 6), col: FLAG }];
      for (const tt of tents) {
        if (Math.abs(tt.x - cx) < 11) continue;
        for (let y = 0; y < 6; y++) for (let q = -y; q <= y + 3; q++) {
          const x = tt.x + q, yy = 34 + y;
          if (x >= 0 && x < n) bg[yy * n + x] = ((q + 40) >> 1) % 2 ? mix(CR[1], SKY[2], 0.28) : mix(tt.col[1] || tt.col[0], SKY[2], 0.28);
        }
        rect(B, tt.x - 3, 40, 10, 3, mix(SAND[0], INK, 0.3));
        rect(B, tt.x + 1, 40, 2, 3, (night || dusk) ? BULB[0] : INK);
      }

      // ---- Precomputed tower + helix slide with depth buffer
      const st = new Uint32Array(n * n), zb = new Float32Array(n * n).fill(-1e9), kind = new Uint8Array(n * n);
      const plot = (x, y, z, c, k) => {
        x = Math.floor(x); y = Math.floor(y);
        if (x < 0 || y < 0 || x >= n || y >= n) return;
        const i = y * n + x;
        if (z >= zb[i]) { zb[i] = z; st[i] = c; kind[i] = k; }
      };
      const stripeAt = nx => { const a = Math.asin(clamp(nx, -1, 1)); return Math.floor((a / Math.PI + 0.5) * 4 + 40) % 2; };
      const toneAt = nx => { const l = nx * sunL; return l > 0.42 ? 3 : l > -0.25 ? 2 : l > -0.7 ? 1 : 0; };
      for (let y = TOP; y < GROUND; y++) for (let x = 0; x < n; x++) {
        const dx = x + 0.5 - cx; if (Math.abs(dx) >= RT) continue;
        const nx = dx / RT, tone = toneAt(nx), c = stripeAt(nx) ? ST[tone] : CR[tone];
        plot(x, y, Math.sqrt(RT * RT - dx * dx), c, 1);
      }
      // Door at top & glowing/framed climber windows
      const wins = [];
      for (let y = TOP + 1; y < H0 + 1; y++) for (let x = Math.round(cx - 1.5); x < Math.round(cx + 1.5); x++) {
        const i = y * n + x; st[i] = y === TOP + 1 && (x === Math.round(cx - 1.5) || x === Math.round(cx + 0.5)) ? st[i] : DOOR; kind[i] = 2;
      }
      for (let k = 0; k < turns; k++) {
        const wy = Math.round(hOf(TAU * k) + 5.8 - (turns - 3) * 0.6);
        if (wy + 4 > GROUND - 1) continue;
        wins.push(wy);
        for (let y = wy; y < wy + 4; y++) for (let x = Math.round(cx - 1.5); x < Math.round(cx + 1.5); x++) {
          const i = y * n + x;
          if (y === wy && x !== Math.round(cx - 0.5)) continue;
          st[i] = (night || dusk) ? mix(BULB[0], DOOR, 0.5) : INK;
          kind[i] = 3;
        }
      }
      // Roof cone
      for (let y = APEX; y <= TOP; y++) {
        const hw = 0.6 + ((y - APEX) / (TOP - APEX)) * ROOFR;
        for (let x = 0; x < n; x++) {
          const dx = x + 0.5 - cx; if (Math.abs(dx) >= hw) continue;
          const nx = dx / hw, tone = toneAt(nx);
          plot(x, y, RT + 2, y === TOP ? (Math.floor(x + 0.5 - cx + 20) % 3 === 1 ? CR[Math.max(1, tone)] : CR[Math.max(0, tone - 1)]) : stripeAt(nx) ? ST[tone] : CR[tone], 4);
        }
      }
      for (let x = Math.round(cx - ROOFR); x < Math.round(cx + ROOFR); x++) if ((x + 40) % 3 !== 0) plot(x, TOP + 1, RT + 2, CR[1], 4);
      // Continuous helix slide with stronger front/back contrast so every loop reads cleanly as a 3D spiral
      for (let th = -0.2; th <= TH + 0.01; th += 0.012) {
        const s = Math.sin(th), c = Math.cos(th), l = s * sunL;
        const back = c < -0.05;
        const face = back ? 0 : (l > 0.35 ? 3 : l > -0.35 ? 2 : 1);
        for (let r = RT - 0.3; r <= RS; r += 0.35) {
          const x = cx + r * s, y = yOf(th, r), z = r * c;
          const edge = r > RS - 0.85, shinyR = Math.abs(r - (RT + 2.2)) < 0.5 && c > 0.2;
          plot(x, y, z, edge ? SLR[Math.min(4, face + 1)] : shinyR ? SLR[Math.min(4, face + 1)] : SLR[face], 5);
        }
        const x = cx + RS * s, y = yOf(th, RS), z = RS * c;
        if (c > -0.25) {
          plot(x, y + 1, z, ST[l > 0.3 ? 3 : l > -0.4 ? 2 : 1], 6);
          plot(x, y + 2, z, ST[l > 0.3 ? 1 : 0], 6);
        }
      }
      // Run-out chute onto mats
      for (let q = 0; q <= RUN; q += 0.5) {
        const x = cx + q, yy = RUNY + q * 0.12;
        for (let r = -2.5; r <= 3; r += 0.5) plot(x, yy + r * FS - 0.5, RM + r, r > 2.4 ? SLR[4] : SLR[2], 5);
        plot(x, yy + 3 * FS + 0.5, RM + 3, ST[2], 6); plot(x, yy + 3 * FS + 1.5, RM + 3, ST[0], 6);
      }
      // Shadow under each spiral turn onto tower
      for (let x = 0; x < n; x++) for (let y = n - 1; y > 0; y--) {
        const i = y * n + x;
        if (kind[i] === 1 && (kind[i - n] === 6 || kind[i - n] === 5)) st[i] = mix(st[i], INK, 0.42);
      }
      const EX = Math.round(cx + RUN + 1), EY = GROUND + 2;
      const comp = bg.slice();
      for (let y = GROUND - 1; y < GROUND + 3; y++) {
        for (let x = Math.round(cx - RS - 1 + sunL * -3); x < Math.round(cx + RS + 1 + sunL * -3); x++) {
          if (x >= 0 && x < n) comp[y * n + x] = mix(comp[y * n + x], INK, night ? 0.22 : 0.32);
        }
      }
      for (let i = 0; i < n * n; i++) if (kind[i]) comp[i] = st[i];
      for (let k = 0; k < 3; k++) rect({ n, d: comp }, EX - 1 + k, EY - k, 6 - k, 1, MAT[k]);

      // Bulbs & halos (illuminated at Midnight, Dusk, Golden Hour)
      const bulbs = [];
      if (night || dusk || gold) {
        for (let x = Math.round(cx - ROOFR) + 1; x < cx + ROOFR - 1; x += 2) bulbs.push({ x, y: TOP + 1, k: bulbs.length });
        for (let th = 0.3; th < TH; th += 0.65) {
          if (Math.cos(th) < 0.1) continue;
          bulbs.push({ x: Math.floor(cx + RS * Math.sin(th)), y: Math.floor(yOf(th, RS) + 1), k: bulbs.length });
        }
      }
      const glowH = (night || dusk) ? halo(n, cx, (TOP + GROUND) / 2, 22, 4, 1.1) : null;

      // Riders + weather actors
      const PER = 4.4, CLIMB = 3.0, WAIT = 0.45, SLIDE = 2.3 + turns * 0.52, OUT = 0.68, LAND = 1.5;
      const ofs = g.home ? 1.4 - CLIMB - WAIT - PER : K.hash(seed, 9, 1) * PER;
      const taps = [];
      let tapSeq = 0;
      const riderLook = k0 => {
        const k = k0 + 50;
        return {
          skin: SKINS[Math.floor(K.hash(k, 1, seed) * SKINS.length)].map(lit),
          hair: lit(HAIRS[Math.floor(K.hash(k, 2, seed) * HAIRS.length)]),
          shirt: SHIRTS[Math.floor(K.hash(k, 3, seed) * SHIRTS.length)].map(lit),
        };
      };
      const gulls = Array.from({ length: nGull }, () => ({ x0: R.range(0, 60), y0: R.range(4, 19), sp: R.range(2.2, 4.2) * (R() < 0.5 ? -1 : 1), ph: R.range(0, 9) }));
      const lanterns = wxK === 'Lanterns' ? Array.from({ length: 8 }, () => ({ x: R.range(2, n - 2), y: R.range(4, 34), sp: R.range(2.2, 4.2), ph: R.range(0, TAU) })) : [];

      const drawRider = (x, y, z, look, right, k, boost) => {
        const arms = boost || K.hash(k, Math.floor(x / 3), seed) > 0.5;
        const px = (q, r, c) => {
          const xx = Math.round(x + (right ? q : -q)), yy = Math.round(y + r);
          if (xx < 0 || yy < 0 || xx >= n || yy >= n) return;
          const i = yy * n + xx;
          if (zb[i] > z + 1.2 && kind[i] !== 5 && kind[i] !== 6) return;
          if ((kind[i] === 5 || kind[i] === 6) && zb[i] > z + 2.5) return;
          d[i] = c;
        };
        px(-1, -7, look.hair); px(0, -7, look.hair); px(1, -7, look.hair);
        px(-1, -6, look.hair); px(0, -6, look.skin[1]); px(1, -6, look.skin[1]);
        px(-1, -5, look.skin[0]); px(0, -5, look.skin[1]); px(1, -5, look.skin[0]);
        for (let r = -4; r <= -3; r++) for (let q = -1; q <= 1; q++) px(q, r, look.shirt[q < 1 ? 1 : 0]);
        if (arms) { px(-2, -6, look.skin[1]); px(-2, -7, look.skin[1]); px(2, -6, look.skin[1]); px(2, -7, look.skin[1]); px(-2, -5, look.shirt[1]); px(2, -5, look.shirt[1]); }
        else px(2, -4, look.skin[1]);
        for (let q = 0; q <= 3; q++) px(q, -2, q === 3 ? INK : look.shirt[0]);
        px(-1, -2, look.shirt[0]);
        for (let q = -2; q <= 3; q++) px(q, -1, rf.tier === 1 ? (q < 0 ? hx('#fff498') : hx('#e8b428')) : MAT[q < 0 ? 2 : 1]);
        if (boost || rf.tier === 1) { px(-3, -2, hx('#fff6b4')); px(-4, -3, hx('#f4c434')); }
      };

      return (t) => {
        for (const tp of g.input.taps()) {
          const tx = (flip ? 1 - tp.x : tp.x) * n, ty = tp.y * n;
          taps.push({ s: t, x: tx, y: ty, k: 1000 + (++tapSeq) });
          if (taps.length > 6) taps.shift();
        }
        d.set(comp);
        if (glowH) shineAdd(d, glowH, hx('#ff9a40'), night ? 0.18 : 0.1);

        const drag = g.input.down && g.input.inside;
        const gx = drag ? (flip ? 1 - g.input.x : g.input.x) * n : n * 0.5;
        const gy = drag ? g.input.y * n : n * 0.5;
        const windDir = drag ? (gx < cx ? -1 : 1) : 1;
        const windAmp = drag ? 2.1 : (wxK === 'Breeze' ? 1.45 : 1.0);

        // Weather: Fireworks or Lanterns
        if (wxK === 'Fireworks') {
          const slot = Math.floor(t * 0.75), a = (t * 0.75) % 1;
          const fx = Math.round(K.hash(slot, 11, seed) * (n - 12) + 6);
          const fy = Math.round(K.hash(slot, 12, seed) * 14 + 4);
          const fc = CONF[slot % CONF.length];
          if (a < 0.75) {
            const rad = 1.2 + a * 8;
            for (let q = 0; q < 8; q++) {
              const aa = q * (TAU / 8);
              putAdd(d, n, fx + Math.cos(aa) * rad, fy + Math.sin(aa) * rad + a * 2, fc, 1 - a);
            }
          }
        } else if (wxK === 'Lanterns') {
          for (const ln of lanterns) {
            const ly = ((ln.y - t * ln.sp) % (HZ + 4) + (HZ + 4)) % (HZ + 4);
            const lx = Math.round(ln.x + Math.sin(t * 1.4 + ln.ph) * 2 + (drag ? windDir * 2 : 0));
            put(g, lx, Math.round(ly), BULB[1]);
            putAdd(d, n, lx, Math.round(ly) - 1, BULB[0], 0.35);
          }
        }

        // Gulls (react to wind & taps)
        for (const gl of gulls) {
          const span = n + 16;
          const x = ((gl.x0 + t * gl.sp * windAmp) % span + span) % span - 8;
          const y = gl.y0 + Math.sin(t * 0.8 + gl.ph) * 2;
          const fr = GULL[(Math.floor(t * (drag ? 7 : 4) + gl.ph) & 1)];
          K.blit(g, fr, x, y, ch => (ch === 35 ? GU[1] : 0), gl.sp < 0);
          put(g, Math.round(x + 3), Math.round(y + 2), GU[0]);
        }

        // Flag snapping in the wind
        const px0 = Math.round(cx - 0.5);
        for (let y = 0; y < APEX; y++) put(g, px0, y, banK === 'Gold Spire' ? hx('#f4c438') : POLE);
        for (let q = 1; q <= 6; q++) {
          const w = Math.round(Math.sin(t * 7 * windAmp - q * 0.9) * (q / 6) * (drag ? 1.4 : 0.9));
          const hgt = 3 - Math.floor(q / 2.5);
          for (let r = 0; r < hgt; r++) put(g, px0 + q * windDir, (r + w + (3 - hgt) / 2) | 0, r === 0 ? FLAG[1] : FLAG[0]);
        }
        // Extra Banner visual diversity trait (Helter Skelter)
        if (banK === 'Gold Spire') {
          put(g, px0, 0, hx('#fff8c4')); put(g, px0 - 1, 1, hx('#e6b42c')); put(g, px0 + 1, 1, hx('#e6b42c'));
          putAdd(d, n, px0, 1, hx('#ffd84c'), 0.45);
        } else if (banK === 'Bunting Strings') {
          const yE = TOP + 1;
          for (let x = 1; x < px0 - 8; x += 3) {
            const dy = Math.round(Math.sin(x / (px0 - 8) * Math.PI) * 2.5);
            put(g, x, yE + dy, (x & 1) ? FLAG[1] : BULB[1]); put(g, x + 1, yE + dy + 1, (x & 1) ? FLAG[0] : BULB[0]);
          }
          for (let x = px0 + 9; x < n - 1; x += 3) {
            const dy = Math.round(Math.sin((x - px0 - 9) / Math.max(1, n - px0 - 10) * Math.PI) * 2.5);
            put(g, x, yE + dy, (x & 1) ? ST[3] : BULB[1]); put(g, x + 1, yE + dy + 1, (x & 1) ? ST[2] : BULB[0]);
          }
        } else if (banK === 'Star Trim') {
          for (let x = Math.round(cx - ROOFR) + 1; x <= Math.round(cx + ROOFR) - 1; x += 3) {
            const tw = ((x + Math.floor(t * 4)) & 1) ? hx('#fff8c8') : hx('#f4c438');
            put(g, x, TOP, tw);
          }
        } else if (banK === 'Ribbon Streamers') {
          for (let q = 1; q <= 9; q++) {
            const wy = Math.round(Math.sin(t * 8 * windAmp - q * 0.7) * (q * 0.22));
            put(g, px0 + q * windDir, TOP - 1 + wy, q & 1 ? hx('#ff6e90') : hx('#ffe258'));
            put(g, px0 - q * windDir, TOP + wy, q & 1 ? hx('#58d2ff') : hx('#fff4d0'));
          }
        }
        // Extra Shoreline visual diversity trait (Helter Skelter)
        if (shoreK === 'Sailboats') {
          for (let b = 0; b < 2; b++) {
            const sx2 = Math.round(((b * 28 + t * (1.4 + b * 0.5)) % (n + 6)) - 3), sy2 = HZ + 2 + b * 2;
            if (Math.abs(sx2 - cx) > 10) {
              rect(g, sx2 - 2, sy2, 5, 1, hx('#4e2e1a'));
              put(g, sx2, sy2 - 1, hx('#fff8ee')); put(g, sx2, sy2 - 2, hx('#fff8ee')); put(g, sx2 + 1, sy2 - 1, hx('#dce8f4'));
            }
          }
        } else if (shoreK === 'Beach Umbrellas') {
          for (const ux of [5, n - 7]) {
            if (Math.abs(ux - cx) < 11) continue;
            rect(g, ux, 40, 1, 5, hx('#d8c498'));
            for (let dx = -3; dx <= 3; dx++) put(g, ux + dx, 39 + (Math.abs(dx) > 2 ? 1 : 0), (dx & 1) ? hx('#e6424a') : hx('#fff4e4'));
          }
        } else if (shoreK === 'Kite Flier') {
          const kx2 = (cx < 22 ? 40 : 9) + Math.round(Math.sin(t * 2.1) * 2.5);
          const ky2 = 10 + Math.round(Math.cos(t * 2.8) * 1.8);
          put(g, kx2, ky2 - 2, hx('#ff5868')); put(g, kx2 - 1, ky2 - 1, hx('#ffd84a')); put(g, kx2, ky2 - 1, hx('#fff8dc')); put(g, kx2 + 1, ky2 - 1, hx('#4cc8f4')); put(g, kx2, ky2, hx('#ff5868'));
          for (let q = 1; q <= 4; q++) put(g, kx2 - q + Math.round(Math.sin(t * 6 + q)), ky2 + q, q & 1 ? hx('#fff4d0') : hx('#ffd84a'));
        } else if (shoreK === 'Pier Lamps') {
          for (const lx of [3, n - 4]) {
            rect(g, lx, 33, 1, 10, hx('#2a2c38'));
            put(g, lx, 32, BULB[1]); putAdd(d, n, lx, 32, BULB[0], 0.5);
            putAdd(d, n, lx - 1, 32, BULB[0], 0.25); putAdd(d, n, lx + 1, 32, BULB[0], 0.25);
          }
        }

        // Chasing marquee bulbs
        for (const b of bulbs) {
          const on = ((b.k + Math.floor(t * (drag ? 9 : 4.5))) % 3) !== 0;
          put(g, b.x, b.y, on ? BULB[1] : BULB[0]);
          if (on && (night || dusk)) {
            putAdd(d, n, b.x + 1, b.y, BULB[0], 0.25); putAdd(d, n, b.x - 1, b.y, BULB[0], 0.25);
            putAdd(d, n, b.x, b.y + 1, BULB[0], 0.25); putAdd(d, n, b.x, b.y - 1, BULB[0], 0.25);
          }
        }

        // Riders
        const starts = [];
        const k0 = Math.floor((t - ofs - SLIDE - OUT - LAND) / PER) - 1;
        for (let k = k0; k <= k0 + 4; k++) starts.push({ s: ofs + k * PER + CLIMB + WAIT, k });
        for (const tp of taps) starts.push({ s: tp.s, k: tp.k });

        // Climber inside glowing windows
        for (const r of starts) {
          if (r.k >= 1000) continue;
          const c0 = r.s - WAIT - CLIMB, u = (t - c0) / CLIMB;
          if (u < 0 || u > 1) continue;
          const look = riderLook(r.k), yy = Math.round(GROUND - 2 - u * (GROUND - 2 - TOP - 2)) + (Math.floor(t * 6) & 1);
          for (const wy of wins) for (let y = wy + 1; y < wy + 4; y++) for (let x = Math.round(cx - 1.5); x < Math.round(cx + 1.5); x++) {
            const r2 = y - yy; let c = 0;
            if (r2 === 0) c = look.hair; else if (r2 === 1) c = look.skin[1]; else if (r2 >= 2 && r2 < 5) c = look.shirt[1];
            if (c) d[y * n + x] = c;
          }
        }

        const rBoost = drag ? 1.45 : 1.0;
        for (const r of starts) {
          const a = (t - r.s) * (r.k >= 1000 || drag ? rBoost : 1);
          if (a < -WAIT || a > SLIDE + OUT + LAND) continue;
          const look = riderLook(r.k);
          if (a < 0) { drawRider(cx, H0 + 1.5, RT + 1.5, look, true, r.k, false); continue; }
          if (a < SLIDE) {
            const u = a / SLIDE, th = TH * (u * u * 0.35 + u * 0.65);
            const x = cx + RM * Math.sin(th), y = yOf(th, RM), z = RM * Math.cos(th);
            drawRider(x, y, z, look, Math.cos(th) >= 0, r.k, drag);
          } else if (a < SLIDE + OUT) {
            const u = (a - SLIDE) / OUT, q = u * (RUN + 6);
            const leap = drag ? 4.2 : 2.1;
            const y = q <= RUN ? RUNY + q * 0.12 : RUNY + RUN * 0.12 + (q - RUN) * 0.5 - Math.sin(((q - RUN) / 6) * Math.PI) * leap;
            drawRider(cx + q, y, 50, look, true, r.k, drag);
          } else {
            const u = (a - SLIDE - OUT) / LAND, x = Math.round(EX + 3 + u * 12), y = EY;
            if (x < n + 2) {
              const lg = Math.floor(t * 8) & 1;
              const P2 = (q, r2, c) => put(g, x + q, y + r2, c);
              P2(0, -6, look.hair); P2(1, -6, look.hair); P2(0, -5, look.skin[1]); P2(1, -5, look.skin[0]);
              for (let r2 = -4; r2 < -1; r2++) { P2(0, r2, look.shirt[1]); P2(1, r2, look.shirt[0]); }
              P2(lg ? -1 : 0, -1, INK); P2(lg ? 2 : 1, -1, INK);
            }
          }
        }

        // Tap confetti pop right at tap point!
        for (const tp of taps) {
          const a = t - tp.s; if (a < 0 || a > 1.15) continue;
          const u = a / 1.15;
          for (let q = 0; q < 14; q++) {
            const ang = (q / 14) * TAU + K.hash(tp.k, q, 7) * 0.6;
            const dist = (1.5 + u * 9.5) * (0.7 + 0.5 * K.hash(tp.k, q + 20, 7));
            const px2 = Math.round(tp.x + Math.cos(ang) * dist + windDir * u * 2.5);
            const py2 = Math.round(tp.y + Math.sin(ang) * dist + u * u * 4.5);
            put(g, px2, py2, CONF[(q + tp.k) % CONF.length]);
          }
        }

        // Tactile seaside wind ribbons when holding & dragging!
        if (drag) {
          for (let k = -2; k <= 2; k++) {
            const wy = Math.round(gy + k * 3);
            for (let q = -6; q <= 6; q++) {
              const wx = Math.round(gx + q + Math.sin(t * 14 + k * 2) * 1.5);
              const curl = Math.round(Math.sin(q * 0.65 - t * 12) * 1.3);
              putAdd(d, n, wx, wy + curl, WHITE, 0.45 - Math.abs(q) * 0.045);
            }
          }
        }
        // ---- Rare Find visual art (Helter Skelter)
        if (rf.tier === 1) {
          // Rare · Golden Mat: gilded mat pile at run-out + shimmering golden star dust on exit chute
          for (let k = 0; k < 3; k++) rect(g, EX - 1 + k, EY - k, 6 - k, 1, k === 2 ? hx('#fff498') : hx('#e8b428'));
          const gx2 = EX + 2 + Math.round(Math.sin(t * 4.5) * 2), gy2 = EY - 3 - Math.round(Math.abs(Math.cos(t * 3.5)) * 2);
          put(g, gx2, gy2, hx('#fffbe0')); putAdd(d, n, gx2, gy2, hx('#ffd64a'), 0.5);
        } else if (rf.tier === 2) {
          // Secret · Beach Crab: cheeky red crab scuttling sideways across the foreground sand/boardwalk!
          const crX = Math.round(8 + ((Math.sin(t * 1.3) * 0.5 + 0.5) * 10)), crY = 47;
          const clawUp = (Math.floor(t * 5) & 1) ? 1 : 0;
          rect(g, crX - 2, crY - 1, 5, 2, hx('#e03438'));
          put(g, crX - 1, crY - 2, hx('#ff6e68')); put(g, crX + 1, crY - 2, hx('#ff6e68'));
          put(g, crX - 1, crY - 2, INK); put(g, crX + 1, crY - 2, INK);
          put(g, crX - 3, crY - 1 - clawUp, hx('#f4524c')); put(g, crX + 3, crY - 1 - clawUp, hx('#f4524c'));
          put(g, crX - 2, crY + 1, hx('#a81e24')); put(g, crX, crY + 1, hx('#a81e24')); put(g, crX + 2, crY + 1, hx('#a81e24'));
        }
        if (flip) flipRows(d, n);
      };
    },
  });

  // ==================================================================
  // 2. BUMPER CARS
  // ==================================================================
  const PAINTS = {
    red: ['#4a0a14', '#8a1622', '#d02a2a', '#ff6a4a'],
    yellow: ['#5a3a08', '#a8701a', '#f0b828', '#ffe070'],
    teal: ['#08303a', '#10606a', '#1aa0a0', '#60dccc'],
    blue: ['#0e1a4a', '#1c3488', '#2e5ad0', '#6a98ff'],
    pink: ['#4a0a3a', '#8a1a62', '#d83a90', '#ff86c0'],
    emerald: ['#0a3424', '#166644', '#269a64', '#6ad496'],
    orange: ['#5a1c06', '#a83a10', '#f0661a', '#ffa850'],
    violet: ['#2a104a', '#52228c', '#8244cc', '#b882ff'],
  };
  const PAINT_SETS = {
    Candy: ['red', 'yellow', 'teal', 'pink', 'blue'],
    Sunset: ['orange', 'yellow', 'violet', 'pink', 'red'],
    Retro: ['red', 'blue', 'emerald', 'yellow', 'orange'],
    Electric: ['pink', 'teal', 'violet', 'orange', 'blue'],
  };
  const BULBS_BC = {
    Candy: [['#ffb040', '#fff0b0']],
    Sunset: [['#ff7c30', '#ffe09c'], ['#ff5484', '#ffd0dc']],
    Retro: [['#ffd268', '#fff8d4']],
    Electric: [['#50d0ff', '#daf6ff'], ['#ff5aa8', '#ffd4ea'], ['#ffc040', '#fff2b8']],
  };
  const FLOORS_BC = {
    'Brushed Steel': ['#0a1220', '#141c30', '#202842', '#2e3456', '#4a4c78'],
    Checker: ['#0c0e1e', '#181a34', '#282c4e', '#3c4068', '#565a86'],
    Radial: ['#100c22', '#1c1636', '#2a224e', '#3c3068', '#544488'],
    'Polished Oak': ['#1a100c', '#2e1c14', '#482c1e', '#66402a', '#88583a'],
  };

  function makeBumperLegendary(leg, U, g) {
    const { n, d } = g;
    const R = leg.R;
    const seed = R.int(1, 9999);
    const id = leg.id; // 0: Bumper Boats, 1: Neon Vector, 2: Crucible Derby

    const nCar = R.pick([3, 4]);
    const AX0 = 8, AX1 = n - 8, AY1 = 24, RAD = 8.4, DT = 1 / 30, FY0 = 28, FSQ = 0.52;
    const init = [];
    for (let k = 0; k < nCar; k++) {
      const x = AX0 + 2 + ((k + 0.5) / nCar) * (AX1 - AX0 - 4) + R.range(-2, 2);
      const y = (nCar === 3 ? [5, 20, 9] : [4, 20, 6, 22])[k] + R.range(-2, 2);
      init.push({ x, y, h: R.range(0, TAU), wan: R.range(0, 99), look: { skin: SKINS[R.int(0, SKINS.length - 1)], hair: HAIRS[R.int(0, HAIRS.length - 1)], shirt: SHIRTS[R.int(0, SHIRTS.length - 1)] } });
    }
    let cars, simT, bumps, tapLog = [], chase;
    const reset = () => {
      cars = init.map(c => Object.assign({ vx: 0, vy: 0, w: 0, laugh: -9, trail: [] }, c));
      simT = 0; bumps = []; chase = cars.map(() => ({ to: -1, until: -1 }));
    };
    reset();

    const stepSim = (drag, gx, gy) => {
      const t = simT;
      for (const tp of tapLog) if (tp.t > t - DT && tp.t <= t) {
        const order = cars.map((c, k) => [hyp(c.x - tp.x, (c.y - tp.y) * 0.8), k]).sort((a, b) => a[0] - b[0]);
        const a = order[0][1], b = order[1][1];
        chase[a] = { to: b, until: t + 1.8 }; chase[b] = { to: a, until: t + 1.8 };
      }
      let dragIdx = -1;
      if (drag) {
        let bd = 1e9;
        cars.forEach((c, k) => { const dd = hyp(c.x - gx, c.y - gy); if (dd < bd) { bd = dd; dragIdx = k; } });
      }
      cars.forEach((c, k) => {
        let tx, ty, thrust = 16;
        if (k === dragIdx) { tx = gx; ty = clamp(gy, 0, AY1); thrust = 34; }
        else if (chase[k].until > t) { tx = cars[chase[k].to].x; ty = cars[chase[k].to].y; thrust = 28; }
        else { const slot = Math.floor((t + c.wan) / 2.1); tx = AX0 + K.hash(k, slot, seed) * (AX1 - AX0); ty = K.hash(k, slot + 77, seed) * AY1; }
        const want = Math.atan2(ty - c.y, tx - c.x);
        const dh = (((want - c.h) % TAU) + TAU * 1.5) % TAU - Math.PI;
        c.w += clamp(dh, -1, 1) * 9.5 * DT; c.w *= 0.9; c.h += c.w * DT;
        c.vx += Math.cos(c.h) * thrust * DT; c.vy += Math.sin(c.h) * thrust * DT;
        c.vx *= 0.952; c.vy *= 0.952;
        c.x += c.vx * DT; c.y += c.vy * DT;
        if (c.x < AX0) { c.x = AX0; c.vx = Math.abs(c.vx) * 0.72; c.w += 2; }
        if (c.x > AX1) { c.x = AX1; c.vx = -Math.abs(c.vx) * 0.72; c.w -= 2; }
        if (c.y < 0) { c.y = 0; c.vy = Math.abs(c.vy) * 0.72; c.w -= 2; }
        if (c.y > AY1) { c.y = AY1; c.vy = -Math.abs(c.vy) * 0.72; c.w += 2; }
        if (id === 1 && ((Math.round(simT / DT) & 1) === 0)) {
          c.trail.push([c.x, c.y]);
          if (c.trail.length > 10) c.trail.shift();
        }
      });
      for (let a = 0; a < cars.length; a++) for (let b = a + 1; b < cars.length; b++) {
        const A = cars[a], Bc = cars[b], dx = Bc.x - A.x, dy = Bc.y - A.y, dd = hyp(dx, dy);
        if (dd >= RAD * 2 || dd < 1e-6) continue;
        const nx = dx / dd, ny = dy / dd, rel = (A.vx - Bc.vx) * nx + (A.vy - Bc.vy) * ny, push = (RAD * 2 - dd) / 2;
        A.x -= nx * push; A.y -= ny * push; Bc.x += nx * push; Bc.y += ny * push;
        if (rel > 0) {
          const j = rel * 0.96; A.vx -= nx * j; A.vy -= ny * j; Bc.vx += nx * j; Bc.vy += ny * j;
          const spin = (nx * A.vy - ny * A.vx) > 0 ? 1 : -1;
          A.w += spin * (3 + rel * 0.4); Bc.w -= spin * (3 + rel * 0.4);
          if (rel > 1.8) {
            bumps.push({ t: simT, x: A.x + nx * RAD, y: A.y + ny * RAD });
            A.laugh = simT; Bc.laugh = simT;
            if (bumps.length > 8) bumps.shift();
            chase[a].until = chase[b].until = -1;
          }
        }
      }
      simT += DT;
    };

    if (id === 0) {
      // ---- LEGENDARY 0: BUMPER BOATS (Sunlit outdoor splash lagoon!) ----
      const waterK = T(g, 'Water', wpick(R, [['Lagoon', 42], ['Sunset Cove', 32], ['Biolume', 26]]));
      const tubeK = T(g, 'Tubes', wpick(R, [['Tropical', 40], ['Nautical', 35], ['Pastel', 25]]));
      const floatK = T(g, 'Floater', wpick(R, [['Beach Ball', 40], ['Rubber Duck', 35], ['Lily Pads', 25]]));

      const SKY = pal(waterK === 'Biolume' ? ['#060a20', '#0c1434', '#16244c', '#243a68']
        : waterK === 'Sunset Cove' ? ['#423678', '#8c4c78', '#dc7660', '#f8b874']
        : ['#4888d4', '#6aaae4', '#92caf2', '#bce4fa']);
      const POOL = pal(waterK === 'Biolume' ? ['#061624', '#0a283e', '#144460', '#38a8c8', '#9cf4ff']
        : waterK === 'Sunset Cove' ? ['#222a4e', '#36406c', '#5a5c88', '#a88494', '#f8c494']
        : ['#0c4870', '#146696', '#228cba', '#4ebae0', '#c4f2ff']);
      const DECK = pal(waterK === 'Biolume' ? ['#161c2c', '#263046', '#3a4864'] : ['#9c8668', '#c8b290', '#ebd8b8']);
      const TUBES = (tubeK === 'Nautical' ? ['red', 'blue', 'yellow', 'teal']
        : tubeK === 'Pastel' ? ['pink', 'teal', 'yellow', 'violet']
        : ['orange', 'teal', 'pink', 'yellow']).map(k => pal(PAINTS[k]));
      const FOAM = POOL[4], INK = hx('#0c1828');

      const bg = new Uint32Array(n * n), B = { n, d: bg };
      K.bands(B, 0, 12, SKY);
      // Pool stone coping & festive flags along the back deck
      for (let y = 12; y < 18; y++) for (let x = 0; x < n; x++) {
        bg[y * n + x] = y === 12 ? DECK[2] : y < 16 ? DECK[1] : y === 16 ? DECK[2] : DECK[0];
        if (y >= 13 && y < 16 && (x % 8 === 0)) bg[y * n + x] = DECK[0];
      }
      // Hanging triangle bunting along top
      for (let x = 2; x < n - 2; x += 6) {
        const bc = TUBES[(x / 6 | 0) % TUBES.length][2];
        rect(B, x, 2, 4, 2, bc); put(B, x + 1, 4, bc); put(B, x + 2, 4, bc);
      }
      // Pool water gradient
      for (let y = 18; y < n; y++) for (let x = 0; x < n; x++) {
        bg[y * n + x] = y === 18 ? POOL[0] : y < 25 ? POOL[1] : y < 38 ? POOL[2] : POOL[1];
      }
      const flx0 = R.range(12, n - 12), fly0 = R.range(24, 42);

      return (t) => {
        for (const tp of g.input.taps()) {
          tapLog.push({ t, x: tp.x * n, y: (tp.y * n - FY0) / FSQ });
          if (tapLog.length > 10) tapLog.shift();
        }
        const drag = g.input.down && g.input.inside;
        const gx = drag ? g.input.x * n : n / 2, gy = drag ? (g.input.y * n - FY0) / FSQ : 12;
        if (t < simT - DT * 2 || t - simT > 120) { reset(); simT = Math.round(Math.max(0, t - 12) / DT) * DT; }
        let guard = 0; while (simT + DT <= t && guard++ < 4000) stepSim(drag, gx, gy);

        d.set(bg);
        // Animated caustic shimmer & ripples
        for (let y = 20; y < n - 1; y += 3) for (let x = 2; x < n - 2; x += 4) {
          const w = Math.sin(x * 0.4 + t * 3 + y * 0.5);
          if (w > 0.55) { put(g, x, y, POOL[3]); put(g, x + 1, y, POOL[3]); }
        }
        // Floating pool prop
        const fx = Math.round(flx0 + Math.sin(t * 1.1) * 3), fy = Math.round(fly0 + Math.cos(t * 1.5) * 1.5);
        if (floatK === 'Beach Ball') {
          K.ell(g, fx, fy, 2.6, 2.4, (x, y, nx, ny) => (nx < -0.2 ? TUBES[0][3] : nx < 0.35 ? WHITE : TUBES[1][2]));
        } else if (floatK === 'Rubber Duck') {
          rect(g, fx - 2, fy - 1, 4, 2, hx('#f8d038')); rect(g, fx + 1, fy - 3, 2, 2, hx('#ffe668')); put(g, fx + 3, fy - 2, hx('#f07828'));
        } else {
          K.ell(g, fx, fy, 3.2, 2.0, () => hx('#2c8854')); put(g, fx, fy - 1, hx('#ff94b8'));
          K.ell(g, fx + 7, fy - 3, 2.4, 1.5, () => hx('#207246'));
        }

        // Boats back to front
        const order = cars.map((_, k) => k).sort((a, b) => cars[a].y - cars[b].y);
        for (const k of order) {
          const c = cars[k], P2 = TUBES[k % TUBES.length], x = c.x, y = FY0 + c.y * FSQ;
          const S = 1.15 + 0.32 * clamp(c.y / AY1, 0, 1);
          const laugh = t - c.laugh < 1.3;
          // Foam ripple ring around boat
          const rip = 7.4 * S + Math.sin(t * 6 + k) * 0.5;
          K.ell(g, x, y + 1.8 * S, rip, 3.8 * S, (xx, yy, nx, ny) => ((nx * nx + ny * ny) > 0.72 ? FOAM : POOL[1]));
          // Fat striped inflatable rubber tube
          K.ell(g, x, y + 0.5 * S, 6.8 * S, 3.6 * S, (xx, yy, nx, ny) => {
            const ang = Math.atan2(ny, nx) + c.h;
            const stripe = (Math.floor(((ang + TAU) % TAU) / (TAU / 6)) & 1) === 0;
            return ny > 0.55 ? (stripe ? P2[0] : hx('#94a6b8')) : ny < -0.45 ? (stripe ? P2[3] : WHITE) : (stripe ? P2[2] : hx('#dce8f4'));
          });
          // Inner cockpit + motor nub + laughing swimmer
          K.ell(g, x, y - 0.3 * S, 3.2 * S, 1.8 * S, () => P2[0]);
          const hx0 = Math.round(x - 1.5), hy0 = Math.round(y - 5.2 * S) - (laugh && (Math.floor(t * 8) & 1) ? 1 : 0);
          rect(g, hx0 - 1, hy0 + 3, 5, 3, c.look.shirt[1]);
          rect(g, hx0, hy0, 3, 1, c.look.hair);
          rect(g, hx0, hy0 + 1, 3, 2, c.look.skin[1]);
          if (laugh) { put(g, hx0 - 2, hy0 + 1, c.look.skin[1]); put(g, hx0 + 4, hy0 + 1, c.look.skin[1]); }
          // Trailing water spray behind moving boat
          const bx = Math.round(x - Math.cos(c.h) * 6 * S), by = Math.round(y - Math.sin(c.h) * 3 * S);
          put(g, bx, by, FOAM); put(g, bx + (Math.floor(t * 10 + k) & 1 ? 1 : -1), by + 1, POOL[3]);
        }
        // Splash plumes on bump!
        for (const b of bumps) {
          const a = t - b.t; if (a < 0 || a > 0.45) continue;
          const u = a / 0.45, bx = Math.round(b.x), by = Math.round(FY0 + b.y * FSQ);
          for (let q = 0; q < 8; q++) {
            const aa = (q / 8) * TAU, rad = 2 + u * 6;
            put(g, Math.round(bx + Math.cos(aa) * rad), Math.round(by + Math.sin(aa) * rad * 0.6 - Math.sin(u * Math.PI) * 3), FOAM);
          }
        }
        // Tap splash rings + drag wake beacon
        for (const tp of tapLog) {
          const a = t - tp.t; if (a < 0 || a > 0.55) continue;
          const u = a / 0.55, rx = tp.x, ry = FY0 + tp.y * FSQ, rr = 2 + u * 7;
          for (let q = 0; q < 12; q++) { const aa = (q / 12) * TAU; put(g, Math.round(rx + Math.cos(aa) * rr), Math.round(ry + Math.sin(aa) * rr * 0.55), FOAM); }
        }
        if (drag) {
          const rx = Math.round(g.input.x * n), ry = Math.round(g.input.y * n);
          for (let q = 0; q < 8; q++) { const aa = t * 6 + (q / 8) * TAU; put(g, Math.round(rx + Math.cos(aa) * 4), Math.round(ry + Math.sin(aa) * 2.4), FOAM); }
        }
      };
    }

    if (id === 1) {
      // ---- LEGENDARY 1: NEON VECTOR (Luminous synth-grid hover pods & glowing ribbon trails!) ----
      const glowK = T(g, 'Glow', wpick(R, [['Cyan-Pink', 42], ['Amber-Violet', 32], ['Ice-Coral', 26]]));
      const gridK = T(g, 'Grid', wpick(R, [['Perspective', 44], ['Pulse Grid', 32], ['Diamond', 24]]));
      const trailK = T(g, 'Trails', wpick(R, [['Ribbon', 42], ['Dotted', 32], ['Plasma', 26]]));

      const VOID = pal(glowK === 'Amber-Violet' ? ['#0b0618', '#160c2c', '#261446']
        : glowK === 'Ice-Coral' ? ['#060d1c', '#0c1832', '#16284e']
        : ['#070618', '#100c2c', '#1c1646']);
      const PODS = (glowK === 'Amber-Violet'
        ? ['#ffb838', '#c068ff', '#ff5888', '#ffe478']
        : glowK === 'Ice-Coral'
        ? ['#58e0ff', '#ff6470', '#a894ff', '#ffd080']
        : ['#3ce8ff', '#ff4cb4', '#ffc040', '#a068ff']).map(hx);
      const GRIDC = PODS[0], HORIZ = PODS[1];

      const bg = new Uint32Array(n * n), B = { n, d: bg };
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        bg[y * n + x] = y < 12 ? VOID[0] : y < 20 ? VOID[1] : VOID[0];
      }
      // Twinkling retro stars + synth skyline mountains + glowing striped sun
      const VP = 18;
      for (let k = 0; k < 22; k++) {
        const sx = Math.floor(K.hash(k, 1, seed) * n), sy = Math.floor(K.hash(k, 2, seed) * (VP - 3));
        bg[sy * n + sx] = k & 1 ? PODS[0] : WHITE;
      }
      const sunX = Math.round(n / 2 + (R() - 0.5) * 12);
      K.ell(B, sunX, VP - 2, 8.5, 8.5, (x, y) => (y >= VP ? VOID[0] : (y % 2 === 0 ? HORIZ : mix(HORIZ, PODS[2], 0.55))));
      // Wireframe synth mountain silhouettes along horizon
      for (let x = 0; x < n; x++) {
        const mh = Math.round(Math.max(0, 5 - Math.abs(((x + seed) % 18) - 9) * 0.7));
        if (mh > 0) {
          for (let y = VP - mh; y < VP; y++) bg[y * n + x] = y === VP - mh ? PODS[0] : VOID[2];
        }
      }
      for (let x = 0; x < n; x++) bg[VP * n + x] = HORIZ;
      // Perspective laser grid floor
      for (let y = VP + 1; y < n; y++) {
        const fy = (y - VP) / (n - VP);
        const rowHit = gridK === 'Diamond' ? false : ((y - VP) === 2 || (y - VP) === 6 || (y - VP) === 12 || (y - VP) === 20 || (y - VP) === 29);
        for (let x = 0; x < n; x++) {
          if (rowHit) bg[y * n + x] = mix(VOID[0], GRIDC, 0.35 + fy * 0.4);
          if (gridK === 'Diamond' && (((x + y) % 8 === 0) || ((x - y + 60) % 8 === 0))) bg[y * n + x] = mix(VOID[0], GRIDC, 0.3 + fy * 0.35);
        }
      }
      if (gridK !== 'Diamond') {
        for (let k = -5; k <= 5; k++) {
          X.line(B, Math.round(n / 2 + k * 3), VP + 1, Math.round(n / 2 + k * 14), n - 1, (x, y) => {
            if (x >= 0 && x < n && y >= VP + 1 && y < n) bg[y * n + x] = mix(bg[y * n + x], GRIDC, 0.45);
          });
        }
      }

      return (t) => {
        for (const tp of g.input.taps()) {
          tapLog.push({ t, x: tp.x * n, y: (tp.y * n - FY0) / FSQ });
          if (tapLog.length > 10) tapLog.shift();
        }
        const drag = g.input.down && g.input.inside;
        const gx = drag ? g.input.x * n : n / 2, gy = drag ? (g.input.y * n - FY0) / FSQ : 12;
        if (t < simT - DT * 2 || t - simT > 120) { reset(); simT = Math.round(Math.max(0, t - 12) / DT) * DT; }
        let guard = 0; while (simT + DT <= t && guard++ < 4000) stepSim(drag, gx, gy);

        d.set(bg);
        // Scanning pulse wave across floor on Pulse Grid
        if (gridK === 'Pulse Grid') {
          const py = VP + 1 + Math.floor((t * 14) % (n - VP - 1));
          for (let x = 0; x < n; x++) d[py * n + x] = addL(d[py * n + x], HORIZ, 0.55);
        }
        // Glowing hover-pod trails
        cars.forEach((c, k) => {
          const col = PODS[k % PODS.length];
          for (let j = 0; j < c.trail.length; j++) {
            if (trailK === 'Dotted' && (j & 1)) continue;
            const pt = c.trail[j], a = (j + 1) / c.trail.length;
            const tx = Math.round(pt[0]), ty = Math.round(FY0 + pt[1] * FSQ);
            putAdd(d, n, tx, ty, col, a * 0.75);
            if (trailK === 'Plasma') { putAdd(d, n, tx, ty - 1, WHITE, a * 0.45); putAdd(d, n, tx + 1, ty, col, a * 0.45); }
            else putAdd(d, n, tx, ty + 1, col, a * 0.35);
          }
        });
        // Wireframe / neon hover-saucers
        const order = cars.map((_, k) => k).sort((a, b) => cars[a].y - cars[b].y);
        for (const k of order) {
          const c = cars[k], col = PODS[k % PODS.length], x = c.x, y = FY0 + c.y * FSQ;
          const S = 1.15 + 0.3 * clamp(c.y / AY1, 0, 1);
          // Hover glow underneath
          K.ell(g, x, y + 3.4 * S, 6.4 * S, 2.0 * S, (xx, yy) => addL(d[yy * n + xx], col, 0.35));
          // Dark glossy vector hull + bright neon contour ring
          K.ell(g, x, y, 6.8 * S, 3.4 * S, (xx, yy, nx, ny) => {
            const rr = nx * nx + ny * ny;
            if (rr > 0.68) return col;
            if (rr > 0.52 && ny < 0) return WHITE;
            return mix(VOID[1], col, 0.18);
          });
          // Glowing visor cockpit
          K.ell(g, x, y - 1.5 * S, 2.6 * S, 1.8 * S, (xx, yy, nx, ny) => (ny < -0.2 ? WHITE : col));
          // Energy antenna beam straight up
          const ax = Math.round(x), ay = Math.round(y - 3 * S);
          for (let yy = 0; yy < ay; yy += 2) putAdd(d, n, ax, yy, col, 0.25);
          put(g, ax, ay, WHITE);
        }
        // Shockwave rings on bump & tap!
        for (const b of bumps) {
          const a = t - b.t; if (a < 0 || a > 0.45) continue;
          const u = a / 0.45, bx = b.x, by = FY0 + b.y * FSQ, rr = 2 + u * 10;
          for (let q = 0; q < 16; q++) { const aa = (q / 16) * TAU; putAdd(d, n, bx + Math.cos(aa) * rr, by + Math.sin(aa) * rr * 0.55, WHITE, 1 - u); }
        }
        for (const tp of tapLog) {
          const a = t - tp.t; if (a < 0 || a > 0.55) continue;
          const u = a / 0.55, bx = tp.x, by = FY0 + tp.y * FSQ, rr = 1.5 + u * 9;
          for (let q = 0; q < 14; q++) { const aa = (q / 14) * TAU; putAdd(d, n, bx + Math.cos(aa) * rr, by + Math.sin(aa) * rr * 0.55, HORIZ, 1 - u); }
        }
        if (drag) {
          const rx = Math.round(g.input.x * n), ry = Math.round(g.input.y * n);
          for (let q = -4; q <= 4; q++) { putAdd(d, n, rx + q, ry, WHITE, 0.7); putAdd(d, n, rx, ry + q, WHITE, 0.7); }
        }
      };
    }

    // ---- LEGENDARY 2: CRUCIBLE DERBY (Molten Foundry Metal) ----
    // Light line: incandescent magma seams splitting heavy brushed-gunmetal armor plates & pouring foundry crucibles; fierce warm underlight vs razor-sharp cool steel bevel glints.
    const magK = T(g, 'Magma', wpick(R, [['Incandescent', 44], ['Blue Forge', 30], ['Solar Gold', 26]]));
    const armK = T(g, 'Armor', wpick(R, [['Gunmetal', 42], ['Damascus', 32], ['Obsidian Chrome', 26]]));
    const fndK = T(g, 'Foundry', wpick(R, [['Crucible Vats', 42], ['Blast Furnace', 32], ['Anvil Pit', 26]]));

    const MAG = pal(magK === 'Blue Forge' ? ['#0a2050', '#1854be', '#44bcf8', '#b4f0ff', '#f2fcff']
      : magK === 'Solar Gold' ? ['#522606', '#a85e0e', '#eeaa20', '#ffe464', '#fffce0']
      : ['#521008', '#a8280c', '#f46e18', '#ffd248', '#fff8cc']);
    const ARM = pal(armK === 'Obsidian Chrome' ? ['#0a0d16', '#1a2030', '#38445c', '#98aec8', '#f2f8ff']
      : armK === 'Damascus' ? ['#121622', '#262e42', '#505e78', '#90a2be', '#e2ecf8']
      : ['#101420', '#222a3a', '#445066', '#8294ae', '#dce8f8']);
    const IRON = pal(['#0b0d16', '#181c2a', '#2c3244', '#4e5870']);
    const INK = hx('#080a12');

    const bg = new Uint32Array(n * n), B = { n, d: bg };
    const seamPts = [];
    // Dark forged-iron foundry upper wall & ceiling girders (y = 0..18)
    for (let y = 0; y < 19; y++) for (let x = 0; x < n; x++) {
      const girder = y < 4 || y === 17 || y === 18 || (x % 12 === 0);
      bg[y * n + x] = girder ? (y === 3 || y === 17 ? ARM[3] : IRON[1]) : IRON[0];
    }
    // Foundry backdrop architecture (3 distinct sub-traits!)
    const pourXs = [];
    if (fndK === 'Crucible Vats') {
      // Twin massive tilted iron crucibles pouring glowing cascades of molten metal!
      for (const vx of [11, n - 12]) {
        pourXs.push(vx);
        rect(B, vx - 4, 3, 9, 5, ARM[2]); rect(B, vx - 4, 3, 9, 1, ARM[4]); rect(B, vx - 3, 7, 7, 1, ARM[1]);
        for (let y = 7; y < 18; y++) {
          bg[y * n + vx] = MAG[4]; bg[y * n + vx - 1] = MAG[2]; bg[y * n + vx + 1] = MAG[2];
          seamPts.push({ i: y * n + vx, ph: y * 0.45, hot: true });
        }
        // Glowing slag pool lip at wall base
        for (let q = -4; q <= 4; q++) bg[17 * n + vx + q] = Math.abs(q) < 2 ? MAG[4] : MAG[2];
      }
    } else if (fndK === 'Blast Furnace') {
      // Three arched fiery blast-furnace grates glowing hot behind dark iron bars!
      for (const fx of [9, 25, 41]) {
        for (let y = 6; y < 17; y++) for (let q = -4; q <= 4; q++) {
          if (y === 6 && Math.abs(q) > 2) continue;
          const bar = (q === -2 || q === 2);
          const col = bar ? IRON[1] : y > 13 ? MAG[4] : y > 10 ? MAG[3] : y > 8 ? MAG[2] : MAG[1];
          bg[y * n + fx + q] = col;
          if (!bar && y > 10) seamPts.push({ i: y * n + fx + q, ph: (fx + y) * 0.3, hot: y > 13 });
        }
        for (let q = -5; q <= 5; q++) bg[5 * n + fx + q] = ARM[3];
      }
    } else {
      // Anvil Pit: riveted blast bunker plates with diagonal hazard vents & fiery exhaust slots
      for (let x = 2; x < n - 2; x++) {
        if (x % 6 === 0) put(B, x, 6, ARM[4]);
        if (x >= 5 && x < n - 5 && ((x >> 2) & 1)) {
          rect(B, x, 13, 2, 3, MAG[2]); put(B, x, 14, MAG[4]);
          seamPts.push({ i: 14 * n + x, ph: x * 0.3, hot: true });
        }
        if ((x % 4) < 2) { bg[16 * n + x] = MAG[2]; bg[17 * n + x] = IRON[1]; }
      }
    }

    // Heavy brushed-gunmetal / Damascus armor plate arena floor split by glowing incandescent magma seams!
    for (let y = 19; y < n; y++) {
      const fy = (y - 19) / (n - 19);
      const rowH = y === 25 || y === 35 || y === 45;
      for (let x = 0; x < n; x++) {
        const px = (x - n / 2) / (0.62 + fy * 0.85);
        const colSeam = Math.abs(((px + 60) % 16) - 8) < 0.55;
        const isSeam = rowH || colSeam;
        if (isSeam) {
          bg[y * n + x] = (rowH && colSeam) ? MAG[3] : MAG[1];
          seamPts.push({ i: y * n + x, ph: (x * 0.25 + y * 0.35), hot: rowH && colSeam });
        } else {
          // Dark sleek brushed gunmetal / Damascus steel plates so armored cars pop cleanly!
          const bevelTop = y === 26 || y === 36 || y === 46 || y === 19;
          let c;
          if (armK === 'Damascus') {
            const wav = Math.sin(x * 0.45 + Math.sin(y * 0.6) * 2.2);
            c = bevelTop ? ARM[2] : wav > 0.35 ? ARM[1] : ARM[0];
          } else {
            const brush = ((x + y * 7) % 13 === 0);
            c = bevelTop ? ARM[2] : brush ? IRON[2] : ARM[0];
          }
          bg[y * n + x] = c;
        }
      }
    }
    // Warm molten glow spilling up from back wall seam
    const wallGlow = halo(n, n / 2, 18, 22, 4, 0.32);
    shineAdd(bg, wallGlow, MAG[1], 0.2);
    // Floating foundry embers
    const embers = Array.from({ length: 14 }, () => ({ x: R.range(2, n - 2), y: R.range(4, n - 2), sp: R.range(5, 11), ph: R.range(0, TAU) }));

    return (t) => {
      for (const tp of g.input.taps()) {
        tapLog.push({ t, x: tp.x * n, y: (tp.y * n - FY0) / FSQ });
        if (tapLog.length > 10) tapLog.shift();
      }
      const drag = g.input.down && g.input.inside;
      const gx = drag ? g.input.x * n : n / 2, gy = drag ? (g.input.y * n - FY0) / FSQ : 12;
      if (t < simT - DT * 2 || t - simT > 120) { reset(); simT = Math.round(Math.max(0, t - 12) / DT) * DT; }
      let guard = 0; while (simT + DT <= t && guard++ < 4000) stepSim(drag, gx, gy);

      d.set(bg);
      // Pulsing incandescent magma shimmer along floor armor seams & foundry vats (fast phase-bucket lookup)
      const phTick = Math.floor(t * 6);
      for (let k = 0; k < seamPts.length; k++) {
        const sp = seamPts[k];
        const b = ((Math.floor(sp.ph * 1.27) + phTick) & 7);
        if (b === 0 || b === 1) d[sp.i] = sp.hot ? MAG[4] : MAG[2];
        else if (b === 4 || b === 5) d[sp.i] = MAG[0];
      }
      // Pouring molten drips splashing out of Crucible Vats
      for (const vx of pourXs) {
        const sy = 17 - (Math.floor(t * 10 + vx) % 3);
        put(g, vx + (Math.floor(t * 8) & 1 ? 2 : -2), sy, MAG[4]);
      }

      // Armored Foundry Juggernaut Bumper Cars (back to front)
      let dragIdx = -1;
      if (drag) {
        let bd = 1e9;
        cars.forEach((c, k) => { const dd = hyp(c.x - gx, c.y - gy); if (dd < bd) { bd = dd; dragIdx = k; } });
      }
      const order = cars.map((_, k) => k).sort((a, b) => cars[a].y - cars[b].y);
      for (const k of order) {
        const c = cars[k], x = c.x, y = FY0 + c.y * FSQ;
        const S = 1.16 + 0.32 * clamp(c.y / AY1, 0, 1);
        const ch = Math.cos(c.h), shh = Math.sin(c.h) * FSQ;
        const hot = (t - c.laugh < 0.8) || k === dragIdx;

        // Crisp dark obsidian contact shadow + warm molten reflection ring so car pops off floor seams!
        K.ell(g, x, y + 3.4 * S, 7.6 * S, 3.0 * S, () => INK);
        K.ell(g, x, y + 4.1 * S, 6.2 * S, 1.5 * S, (xx, yy) => addL(d[yy * n + xx], hot ? MAG[3] : MAG[1], hot ? 0.52 : 0.28));
        // Heavy riveted gunmetal outer ram-bumper with razor-sharp specular top highlight & single glowing magma waist seam!
        K.ell(g, x, y + 1.3 * S, 7.6 * S, 3.8 * S, (xx, yy, nx, ny) => {
          if (Math.abs(ny - 0.12) < 0.15 && Math.abs(nx) < 0.88) return hot ? MAG[4] : MAG[3];
          return ny < -0.45 ? ARM[4] : ny > 0.5 ? INK : ARM[1];
        });
        // Smooth sculpted metallic armored hull with razor-sharp specular ridge & crisp front molten grille!
        const chH = Math.cos(c.h), shH = Math.sin(c.h);
        K.ell(g, x, y - 0.3 * S, 6.4 * S, 3.2 * S, (xx, yy, nx, ny) => {
          const fwd = nx * chH + ny * shH;
          if (fwd > 0.72) return hot ? WHITE : MAG[3];
          if (armK === 'Obsidian Chrome') {
            return ny < -0.62 ? WHITE : ny < -0.25 ? ARM[3] : ny > 0.5 ? ARM[0] : ARM[1];
          }
          if (armK === 'Damascus') {
            return ny < -0.6 ? ARM[4] : (((xx + yy) & 3) < 2) ? ARM[3] : ARM[2];
          }
          return ny < -0.6 ? ARM[4] : ny < 0.1 ? ARM[3] : ny > 0.55 ? ARM[1] : ARM[2];
        });
        // Forged steel overhead power-arc spar & sparking contact tip
        const px = Math.round(x - ch * 4.2 * S), py = Math.round(y - 1 - shh * 4.2 * S);
        X.line(g, px, py, px, 2, (xx, yy) => put(g, xx, yy, ARM[2]));
        if (hot || K.hash(k, Math.floor(t * 14), seed) > 0.65) {
          put(g, px, 2, WHITE); put(g, px - 1, 3, MAG[3]); put(g, px + 1, 3, MAG[3]);
        }
        // Dark armored cockpit well + helmeted foundry driver with glowing visor!
        K.ell(g, x, y - 0.8 * S, 2.8 * S, 1.5 * S, () => INK);
        const hx0 = Math.round(x - 1.5), hy0 = Math.round(y - 5.2 * S);
        rect(g, hx0 - 1, hy0 + 3, 5, 3, ARM[2]); put(g, hx0 - 1, hy0 + 3, ARM[4]); put(g, hx0 + 3, hy0 + 3, ARM[1]);
        rect(g, hx0, hy0, 3, 3, ARM[3]); put(g, hx0, hy0, ARM[4]); put(g, hx0 + 1, hy0, ARM[4]);
        rect(g, hx0, hy0 + 1, 3, 1, hot ? WHITE : MAG[4]);
        put(g, hx0 + 2, hy0 + 2, ARM[1]);
      }

      // Massive foundry welding-spark showers on bump!
      for (const b of bumps) {
        const a = t - b.t; if (a < 0 || a > 0.55) continue;
        const u = a / 0.55, bx = Math.round(b.x), by = Math.round(FY0 + b.y * FSQ) - 2;
        if (u < 0.3) K.ell(g, bx, by, 3 * (1 - u), 2 * (1 - u), () => WHITE);
        for (let q = 0; q < 12; q++) {
          const aa = (q / 12) * TAU + K.hash(q, Math.floor(b.t * 10), seed) * 0.5;
          const dist = 1.8 + u * (7.5 + (q % 3) * 2);
          const sx = Math.round(bx + Math.cos(aa) * dist), sy = Math.round(by + Math.sin(aa) * dist * 0.65 - Math.sin(u * Math.PI) * 3.5 + u * u * 4);
          put(g, sx, sy, u < 0.4 ? WHITE : q & 1 ? MAG[4] : MAG[2]);
        }
      }
      // Rising glowing foundry embers
      for (const em of embers) {
        const ey = ((em.y - t * em.sp) % n + n) % n;
        const ex = Math.round(em.x + Math.sin(t * 2.5 + em.ph) * 1.5);
        putAdd(d, n, ex, Math.round(ey), MAG[3], 0.72);
      }
      // Tap incandescent forge-slam shockwave + drag molten reticle
      for (const tp of tapLog) {
        const a = t - tp.t; if (a < 0 || a > 0.52) continue;
        const u = a / 0.52, bx = tp.x, by = FY0 + tp.y * FSQ, rr = 2 + u * 9.5;
        for (let q = 0; q < 14; q++) {
          const aa = (q / 14) * TAU;
          putAdd(d, n, bx + Math.cos(aa) * rr, by + Math.sin(aa) * rr * 0.55, q & 1 ? WHITE : MAG[3], 1 - u);
        }
      }
      if (drag) {
        const rx = Math.round(g.input.x * n), ry = Math.round(g.input.y * n);
        for (let q = -4; q <= 4; q++) if (Math.abs(q) > 1) { put(g, rx + q, ry, MAG[4]); put(g, rx, ry + q, MAG[4]); }
        put(g, rx, ry, WHITE);
      }
    };
  }

  add({
    name: 'Bumper Cars', countTraits: ["Arena","Floor","Special","Rare Find"], seed: 0, sizes: [50], fps: 12,
    interactive: 'Tap to drop an electric shockwave that slams nearby cars together in sparks; hold and drag to steer the nearest car across the floor.',
    recipe: 'Bumper cars on a gleaming fairground floor under a grid of chasing bulbs: round cars with riders at the wheel whizz, bump, spin off and laugh as poles spark overhead. Tap to trigger a shockwave collision; hold and drag to drive the nearest car. In homage to the Dodgems collection from Drop 03.',
    make(R, U, g) {
      const leg = legOf(g, 'Bumper Cars', ['Bumper Boats', 'Neon Vector', 'Crucible Derby']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');
      if (leg) return makeBumperLegendary(leg, U, g);

      const { n, d } = g;
      const arenaK = T(g, 'Arena', wchoose(R, g, 'Classic Hall', [['Classic Hall', 38], ['Neon Arcade', 24], ['Vintage Pavilion', 22], ['Midnight Rink', 16]]));
      const palK = T(g, 'Palette', wchoose(R, g, 'Candy', [['Candy', 36], ['Sunset', 26], ['Retro', 22], ['Electric', 16]]));
      const floorK = T(g, 'Floor', wchoose(R, g, 'Brushed Steel', [['Brushed Steel', 40], ['Checker', 26], ['Radial', 20], ['Polished Oak', 14]]));
      const nCar = g.home ? (R(), 3) : Number(wpick(R, [['3', 48], ['4', 38], ['5', 14]]));
      T(g, 'Count', String(nCar));
      const specK = T(g, 'Special', wchoose(R, g, 'Classic', [['Classic', 52], ['Spark Shower', 22], ['Confetti Pop', 16], ['Disco Ball', 10]]));
      const rf = rareOf(g, 'Bumper Cars', 'Chrome Bumper', 'Ride Mascot');
      T(g, 'Rare Find', rf.label);

      const seed = R.int(1, 9999), flip = g.home ? (R(), false) : R() < 0.45;
      const HALL = pal(arenaK === 'Vintage Pavilion' ? ['#160c0a', '#261412', '#3a1e18', '#542c22', '#744030']
        : arenaK === 'Midnight Rink' ? ['#050816', '#0a1028', '#141e42', '#223060', '#364882']
        : arenaK === 'Neon Arcade' ? ['#0a0618', '#140c2c', '#221444', '#361e64', '#522c8c']
        : ['#05060e', '#0c0a1a', '#161028', '#22163a', '#341e4a']);
      const FL = pal(FLOORS_BC[floorK]);
      const BS = BULBS_BC[palK].map(pal), INK = hx('#07060e'), RUB = pal(['#141018', '#2a2230', '#484252']);
      const POLE = pal(['#2c2c3e', '#707088', '#b8b8cc']), SPARK = pal(['#4a8aff', '#a8d0ff', '#ffffff']), SEAT = pal(['#1c1424', '#342a3e']);
      const CONF = pal(['#ff5a7a', '#ffd448', '#48d0ff', '#c870ff', '#fff4d0']);
      const KEYC = BS[0][0];
      const paints = PAINT_SETS[palK].map(k => pal(PAINTS[k]));
      const VP = 34, CEIL = 10, WALL = 20, FY0 = 29, FSQ = 0.5;

      // ---- Precomputed hall
      const bg = new Uint32Array(n * n), B = { n, d: bg };
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        bg[y * n + x] = y < CEIL ? (y < 4 ? HALL[0] : HALL[1]) : y < WALL ? HALL[y < 14 ? 1 : 2] : FL[y < 24 ? 1 : y < 38 ? 2 : 1];
      }
      const gx = [], gy = [1, 4, 7, 9];
      for (let k = -6; k <= 6; k++) gx.push(n / 2 + k * 7);
      const xAt = (x0, y) => n / 2 + ((x0 - n / 2) * (VP - y)) / VP;
      for (let y = 0; y < CEIL; y++) for (const x0 of gx) {
        const x = Math.round(xAt(x0, y));
        if (x >= 0 && x < n) bg[y * n + x] = HALL[3];
      }
      for (const y of gy) for (let x = 0; x < n; x++) bg[y * n + x] = y === 9 ? HALL[4] : HALL[3];
      rect(B, 0, CEIL, n, 1, HALL[0]);
      // Arena-specific back fascia wall
      if (arenaK === 'Vintage Pavilion') {
        for (let y = 11; y < 17; y++) for (let x = 0; x < n; x++) {
          const st = ((x >> 2) & 1);
          bg[y * n + x] = y === 11 || y === 16 ? HALL[4] : st ? mix(HALL[3], KEYC, 0.25) : HALL[2];
        }
      } else if (arenaK === 'Neon Arcade') {
        for (let y = 12; y < 16; y++) for (let x = 0; x < n; x++) {
          bg[y * n + x] = ((x + y) % 4 === 0) ? mix(HALL[4], BS[BS.length - 1][0], 0.55) : HALL[1];
        }
      } else if (arenaK === 'Midnight Rink') {
        for (let k = 0; k < 22; k++) {
          const sx = Math.floor(K.hash(k, 1, seed) * n), sy = 1 + Math.floor(K.hash(k, 2, seed) * 8);
          bg[sy * n + sx] = hx('#d8e4ff');
        }
        for (let y = 12; y < 16; y++) for (let x = 0; x < n; x++) bg[y * n + x] = y === 13 || y === 14 ? mix(HALL[3], KEYC, 0.2) : HALL[1];
      } else {
        for (let y = 12; y < 16; y++) for (let x = 0; x < n; x++) {
          bg[y * n + x] = y === 12 || y === 15 ? HALL[1] : ((x + (y === 13 ? 0 : 1)) >> 1) % 3 === 0 ? mix(HALL[3], KEYC, 0.28) : HALL[2];
        }
      }
      // Back padded barrier rail
      for (let x = 0; x < n; x++) { bg[17 * n + x] = HALL[4]; bg[18 * n + x] = RUB[1]; bg[19 * n + x] = RUB[0]; }

      // Floor patterns + subtle centre medallion ring so foreground is rich!
      for (let y = WALL; y < n; y++) {
        const fy = (y - WALL) / (n - WALL);
        for (let x = 0; x < n; x++) {
          if (floorK === 'Checker') {
            const tx = Math.floor((x - n / 2) / (5 + fy * 4) + 20), ty = Math.floor(fy * 6);
            bg[y * n + x] = ((tx + ty) & 1) ? FL[2] : FL[1];
          } else if (floorK === 'Radial') {
            const rr = hyp(x - n / 2, (y - 34) * 2.1);
            bg[y * n + x] = (Math.abs(rr - 10) < 1.2 || Math.abs(rr - 20) < 1.2) ? FL[3] : FL[1];
          } else if (floorK === 'Polished Oak') {
            bg[y * n + x] = (y % 4 === 0 || (x + y * 3) % 13 === 0) ? FL[0] : (y % 2 ? FL[2] : FL[1]);
          } else {
            if ([0, 0.18, 0.42, 0.75].some(v => Math.abs(fy - v) < 0.5 / (n - WALL))) bg[y * n + x] = FL[0];
          }
        }
      }
      // Subtle centre floor ring on steel/oak
      if (floorK === 'Brushed Steel' || floorK === 'Polished Oak') {
        for (let q = 0; q < 40; q++) {
          const aa = (q / 40) * TAU;
          const rx = Math.round(n / 2 + Math.cos(aa) * 12), ry = Math.round(35 + Math.sin(aa) * 4.5);
          if (rx >= 0 && rx < n && ry >= WALL && ry < n) bg[ry * n + rx] = FL[3];
        }
      }

      const bulbs = [];
      for (const y of gy) for (const x0 of gx) {
        const x = Math.round(xAt(x0, y));
        if (x >= 0 && x < n) bulbs.push({ x, y, c: BS[(bulbs.length + (y >> 1)) % BS.length], k: bulbs.length });
      }
      const front = bulbs.filter(b => b.y === 9);

      // ---- Car physics simulation (deterministic fixed-step)
      const AX0 = 7, AX1 = n - 7, AY1 = 26, RAD = nCar === 5 ? 7.8 : 8.8, DT = 1 / 30;
      const init = [];
      for (let k = 0; k < nCar; k++) {
        const x = AX0 + 2 + ((k + 0.5) / nCar) * (AX1 - AX0 - 4) + R.range(-2, 2);
        const ys = nCar === 3 ? [6, 22, 10] : nCar === 4 ? [4, 22, 6, 24] : [4, 22, 8, 24, 14];
        const y = ys[k] + R.range(-2, 2);
        init.push({
          x, y, h: R.range(0, TAU), paint: paints[k % paints.length],
          look: { skin: SKINS[R.int(0, SKINS.length - 1)], hair: HAIRS[R.int(0, HAIRS.length - 1)], shirt: SHIRTS[R.int(0, SHIRTS.length - 1)] },
          wan: R.range(0, 99),
        });
      }
      let cars, simT, bumps, tapLog = [], chase;
      const reset = () => {
        cars = init.map(c => Object.assign({ vx: 0, vy: 0, w: 0, laugh: -9 }, c));
        simT = 0; bumps = []; chase = cars.map(() => ({ to: -1, until: -1 }));
      };
      reset();

      const step = (drag, gx0, gy0) => {
        const t = simT;
        for (const tp of tapLog) if (tp.t > t - DT && tp.t <= t) {
          const order = cars.map((c, k) => [hyp(c.x - tp.x, (c.y - tp.y) * 0.8), k]).sort((a, b) => a[0] - b[0]);
          const a = order[0][1], b = order[1][1];
          chase[a] = { to: b, until: t + 1.8 }; chase[b] = { to: a, until: t + 1.8 };
        }
        let dragIdx = -1;
        if (drag) {
          let bd = 1e9;
          cars.forEach((c, k) => { const dd = hyp(c.x - gx0, c.y - gy0); if (dd < bd) { bd = dd; dragIdx = k; } });
        }
        cars.forEach((c, k) => {
          let tx, ty, thrust = 15.5;
          if (k === dragIdx) { tx = gx0; ty = clamp(gy0, 0, AY1); thrust = 34; }
          else if (chase[k].until > t) { tx = cars[chase[k].to].x; ty = cars[chase[k].to].y; thrust = 28; }
          else { const slot = Math.floor((t + c.wan) / 2.2); tx = AX0 + K.hash(k, slot, seed) * (AX1 - AX0); ty = K.hash(k, slot + 77, seed) * AY1; }
          const want = Math.atan2(ty - c.y, tx - c.x);
          const dh = (((want - c.h) % TAU) + TAU * 1.5) % TAU - Math.PI;
          c.w += clamp(dh, -1, 1) * 9.5 * DT; c.w *= 0.9; c.h += c.w * DT;
          c.vx += Math.cos(c.h) * thrust * DT; c.vy += Math.sin(c.h) * thrust * DT;
          c.vx *= 0.955; c.vy *= 0.955;
          c.x += c.vx * DT; c.y += c.vy * DT;
          if (c.x < AX0) { c.x = AX0; c.vx = Math.abs(c.vx) * 0.7; c.w += 2; }
          if (c.x > AX1) { c.x = AX1; c.vx = -Math.abs(c.vx) * 0.7; c.w -= 2; }
          if (c.y < 0) { c.y = 0; c.vy = Math.abs(c.vy) * 0.7; c.w -= 2; }
          if (c.y > AY1) { c.y = AY1; c.vy = -Math.abs(c.vy) * 0.7; c.w += 2; }
        });
        for (let a = 0; a < cars.length; a++) for (let b = a + 1; b < cars.length; b++) {
          const A = cars[a], Bc = cars[b], dx = Bc.x - A.x, dy = Bc.y - A.y, dd = hyp(dx, dy);
          if (dd >= RAD * 2 || dd < 1e-6) continue;
          const nx = dx / dd, ny = dy / dd, rel = (A.vx - Bc.vx) * nx + (A.vy - Bc.vy) * ny, push = (RAD * 2 - dd) / 2;
          A.x -= nx * push; A.y -= ny * push; Bc.x += nx * push; Bc.y += ny * push;
          if (rel > 0) {
            const j = rel * 0.96; A.vx -= nx * j; A.vy -= ny * j; Bc.vx += nx * j; Bc.vy += ny * j;
            const spin = (nx * A.vy - ny * A.vx) > 0 ? 1 : -1;
            A.w += spin * (3 + rel * 0.4); Bc.w -= spin * (3 + rel * 0.4);
            if (rel > 1.8) {
              bumps.push({ t: simT, x: A.x + nx * RAD, y: A.y + ny * RAD });
              A.laugh = simT; Bc.laugh = simT;
              if (bumps.length > 8) bumps.shift();
              chase[a].until = chase[b].until = -1;
            }
          }
        }
        simT += DT;
      };

      const pole = new Array(6);
      const drawCar = (c, k, t, steered) => {
        const P2 = c.paint, x = c.x, y = FY0 + c.y * FSQ;
        const S = (nCar === 5 ? 1.08 : 1.18) + 0.34 * clamp(c.y / AY1, 0, 1), L = c.look;
        const ch = Math.cos(c.h), shh = Math.sin(c.h) * FSQ, fc = Math.cos(c.h), fs = Math.sin(c.h);
        const laugh = t - c.laugh < 1.4, jig = laugh && (Math.floor(t * 8) & 1) ? 1 : 0;

        // Reflection + optional steered underglow
        K.ell(g, x, y + 4.7 * S, 6.7 * S, 1.7 * S, (xx, yy) => mix(d[yy * n + xx], steered ? SPARK[1] : P2[1], steered ? 0.55 : 0.4));
        // Rubber bumper + body side + lit deck
        K.ell(g, x, y + 1.6 * S, 7.5 * S, 4.0 * S, (xx, yy, nx, ny) => (ny > 0.7 ? RUB[0] : ny < -0.4 ? RUB[2] : RUB[1]));
        K.ell(g, x, y + 0.7 * S, 6.6 * S, 3.5 * S, (xx, yy, nx, ny) => (ny > 0.5 ? P2[0] : P2[1]));
        K.ell(g, x, y - 0.4 * S, 6.3 * S, 3.3 * S, (xx, yy, nx, ny) => {
          const f = nx * fc + ny * fs;
          return f > 0.62 ? P2[3] : ny < -0.6 ? P2[3] : f > 0.4 ? P2[1] : P2[2];
        });
        // Crisp 1px metallic pole
        const bx = x - ch * 2 * S, by = y - 0.6 * S - shh * 2 * S;
        const px = Math.round(x - ch * 4.5 * S), py = Math.round(y - 1 - shh * 4.5 * S);
        const topY = Math.round(CEIL - 1 - c.y * 0.2), lean = Math.round((px - n / 2) * 0.08);
        X.line(g, px, py, px + lean, topY, (xx, yy) => put(g, xx, yy, POLE[1]));
        put(g, px + lean - 1, topY, POLE[2]); put(g, px + lean + 1, topY, POLE[2]);
        const cowl = () => K.ell(g, px + 0.5, py + 1.2 * S, 3.0 * S, 1.8 * S, (xx, yy, nx, ny) => (ny < -0.45 ? P2[3] : ny > 0.5 ? P2[1] : P2[2]));
        const rearFar = shh > 0;
        if (rearFar) cowl();
        K.ell(g, bx, by, 2.5 * S, 1.5 * S, (xx, yy, nx, ny) => (ny < -0.3 ? SEAT[1] : SEAT[0]));
        // Expressive rider
        const hs = S > 1.38 ? 4 : 3, hx0 = Math.round(bx - hs / 2), hy0 = Math.round(by - hs - 3.4 * S) - jig, faceUs = fs > -0.25;
        rect(g, hx0 - 1, hy0 + hs, hs + 2, 4, L.shirt[1]); rect(g, hx0 + hs, hy0 + hs, 1, 4, L.shirt[0]);
        rect(g, hx0, hy0, hs, 1, L.hair);
        rect(g, hx0, hy0 + 1, hs, hs - 1, faceUs ? L.skin[1] : L.hair);
        if (faceUs) {
          rect(g, hx0 + hs - 1, hy0 + 1, 1, hs - 1, L.skin[0]);
          put(g, hx0, hy0 + 1, L.hair);
          if (hs > 3) { put(g, hx0 + 1, hy0 + 2, INK); put(g, hx0 + 2, hy0 + 2, INK); }
        } else rect(g, hx0, hy0 + hs - 1, hs, 1, L.skin[0]);
        if (faceUs && laugh) rect(g, hx0 + 1, hy0 + hs - 1, hs - 2, 1, INK);
        if (laugh) { rect(g, hx0 - 2, hy0 + 1, 1, 3, L.skin[1]); rect(g, hx0 + hs + 1, hy0 + 1, 1, 3, L.skin[1]); }
        const wx = Math.round(bx + ch * 3.1 * S), wy = Math.round(by + shh * 3.1 * S) - 2;
        if (faceUs) { rect(g, wx - 1, wy, 3, 1, INK); put(g, wx, wy + 1, INK); put(g, wx - 2, wy, L.skin[1]); put(g, wx + 2, wy, L.skin[1]); }
        if (!rearFar) cowl();
        pole[k] = [px + lean, topY];
      };

      return (t) => {
        for (const tp of g.input.taps()) {
          const tx = (flip ? 1 - tp.x : tp.x) * n, ty = (tp.y * n - FY0) / FSQ;
          tapLog.push({ t, x: tx, y: ty });
          if (tapLog.length > 10) tapLog.shift();
        }
        const drag = g.input.down && g.input.inside;
        const gx0 = drag ? (flip ? 1 - g.input.x : g.input.x) * n : n / 2;
        const gy0 = drag ? (g.input.y * n - FY0) / FSQ : 12;
        if (t < simT - DT * 2 || t - simT > 120) { reset(); simT = Math.round(Math.max(0, t - 20) / DT) * DT; }
        let guard = 0; while (simT + DT <= t && guard++ < 4000) step(drag, gx0, gy0);

        d.set(bg);
        const ph = Math.floor(t * 5);
        for (const b of bulbs) {
          const on = (b.k + ph) % 4 !== 0, c = b.c;
          put(g, b.x, b.y, on ? c[1] : c[0]);
          if (on) {
            putAdd(d, n, b.x + 1, b.y, c[0], 0.3); putAdd(d, n, b.x - 1, b.y, c[0], 0.3);
            putAdd(d, n, b.x, b.y + 1, c[0], 0.3); putAdd(d, n, b.x, b.y - 1, c[0], 0.3);
          }
        }
        for (const b of front) {
          const on = (b.k + ph) % 4 !== 0, x = Math.round(n / 2 + (b.x - n / 2) * 1.35);
          for (let y = WALL + 1; y < n - 1; y++) {
            const fade = 1 - (y - WALL) / (n - WALL), xx = Math.round(x + ((x - n / 2) * (y - WALL)) / 40);
            if (xx < 0 || xx >= n || (y % 3 === 0 && y > 30)) continue;
            const i = y * n + xx; d[i] = addL(d[i], b.c[0], (on ? 0.38 : 0.16) * fade);
          }
        }
        for (let x = 0; x < n; x++) d[17 * n + x] = addL(d[17 * n + x], KEYC, 0.22);

        // Special: Disco ball + sweeping shimmer spots on floor!
        if (specK === 'Disco Ball') {
          const dbx = n >> 1, dby = 12;
          put(g, dbx, 10, POLE[1]); put(g, dbx, 11, POLE[1]);
          K.ell(g, dbx, dby, 2.5, 2.5, (x, y) => (((x + y + Math.floor(t * 6)) & 1) ? WHITE : POLE[1]));
          for (let k = 0; k < 10; k++) {
            const sx = Math.round(((k * 7 + t * 12) % (n - 4)) + 2);
            const sy = Math.round(WALL + 3 + ((k * 5) % (n - WALL - 5)));
            putAdd(d, n, sx, sy, BS[k % BS.length][1], 0.7);
          }
        }

        // Drag steering beacon on floor
        let dragIdx = -1;
        if (drag) {
          let bd = 1e9;
          cars.forEach((c, k) => { const dd = hyp(c.x - gx0, c.y - gy0); if (dd < bd) { bd = dd; dragIdx = k; } });
          const rx = Math.round(gx0), ry = Math.round(FY0 + clamp(gy0, 0, AY1) * FSQ);
          for (let q = 0; q < 8; q++) {
            const aa = t * 7 + (q / 8) * TAU;
            putAdd(d, n, rx + Math.cos(aa) * 4.2, ry + Math.sin(aa) * 2.2, SPARK[1], 0.75);
          }
        }

        // Cars back to front
        const order = cars.map((_, k) => k).sort((a, b) => cars[a].y - cars[b].y);
        for (const k of order) drawCar(cars[k], k, t, k === dragIdx);

        // Pole sparks on ceiling grid
        const lastBump = bumps.length ? t - bumps[bumps.length - 1].t : 9;
        const spThresh = specK === 'Spark Shower' ? 0.52 : 0.72;
        cars.forEach((c, k) => {
          const [x, y] = pole[k], v = K.hash(k, Math.floor(t * 12), seed), big = (lastBump < 0.35 && (t - c.laugh) < 0.35) || k === dragIdx;
          if (v < spThresh && !big) return;
          put(g, x, y, SPARK[2]); put(g, x - 1, y, SPARK[1]); put(g, x + 1, y, SPARK[1]); put(g, x, y + 1, SPARK[1]);
          if (big || v > 0.88) {
            put(g, x - 2, y - 1, SPARK[0]); put(g, x + 2, y + 1, SPARK[0]); put(g, x + 1, y + 2, SPARK[1]); put(g, x - 1, y + 3, SPARK[0]);
            putAdd(d, n, x - 1, y - 1, SPARK[0], 0.4); putAdd(d, n, x + 1, y - 1, SPARK[0], 0.4);
          }
        });

        // Bump star-bursts & Confetti Pop
        for (const b of bumps) {
          const a = t - b.t; if (a < 0 || a > 0.45) continue;
          const x = Math.round(b.x), y = Math.round(FY0 + b.y * FSQ) - 1;
          if (a < 0.3) {
            const r = a < 0.15 ? 2 : 1;
            for (let q = -r; q <= r; q++) { put(g, x + q, y, SPARK[q ? 1 : 2]); put(g, x, y + q, SPARK[q ? 1 : 2]); }
            if (r === 2) { put(g, x - 1, y - 1, SPARK[0]); put(g, x + 1, y + 1, SPARK[0]); put(g, x + 1, y - 1, SPARK[0]); put(g, x - 1, y + 1, SPARK[0]); }
          }
          if (specK === 'Confetti Pop') {
            const u = a / 0.45;
            for (let q = 0; q < 8; q++) {
              const aa = (q / 8) * TAU + u * 2;
              put(g, Math.round(x + Math.cos(aa) * (2 + u * 6)), Math.round(y + Math.sin(aa) * (1.5 + u * 4) - 2), CONF[q % CONF.length]);
            }
          }
        }
        // Immediate electric shockwave ring on tap!
        for (const tp of tapLog) {
          const a = t - tp.t; if (a < 0 || a > 0.5) continue;
          const u = a / 0.5, tx = tp.x, ty = FY0 + tp.y * FSQ, rr = 1.8 + u * 8.5;
          for (let q = 0; q < 14; q++) {
            const aa = (q / 14) * TAU;
            putAdd(d, n, tx + Math.cos(aa) * rr, ty + Math.sin(aa) * rr * 0.55, q & 1 ? SPARK[2] : SPARK[1], 1 - u);
          }
        }
        // ---- Rare Find visual art (Bumper Cars)
        if (rf.tier === 1) {
          // Rare · Chrome Bumper: gleaming golden-chrome bumper trim & dancing star-glint around lead car + rail!
          const c0 = cars[0], cx0 = c0.x, cy0 = FY0 + c0.y * FSQ;
          const S0 = (nCar === 5 ? 1.08 : 1.18) + 0.34 * clamp(c0.y / AY1, 0, 1);
          for (let q = 0; q < 10; q++) {
            const aa = t * 2.8 + q * (TAU / 10);
            put(g, Math.round(cx0 + Math.cos(aa) * 7.2 * S0), Math.round(cy0 + 1.5 * S0 + Math.sin(aa) * 3.8 * S0), (q & 1) ? hx('#fff8c4') : hx('#f4c438'));
          }
          const [px0, py0] = pole[0];
          put(g, px0, py0, hx('#fffbe0')); putAdd(d, n, px0, py0, hx('#ffd64a'), 0.65);
        } else if (rf.tier === 2) {
          // Secret · Ride Mascot: glowing smiling golden fairground bear marquee sign on the back fascia wall!
          const mx = n >> 1, my = 14, wink = (t % 3.2) < 0.25 || lastBump < 0.4;
          rect(g, mx - 5, my - 3, 11, 6, hx('#24122e'));
          rect(g, mx - 4, my - 2, 9, 4, hx('#d8942c'));
          put(g, mx - 3, my - 3, hx('#f4c444')); put(g, mx + 3, my - 3, hx('#f4c444'));
          put(g, mx - 2, my - 1, INK); put(g, mx + 2, my - 1, wink ? hx('#fff6b8') : INK);
          rect(g, mx - 1, my, 3, 2, hx('#fff0c8')); put(g, mx, my, INK);
          if (lastBump < 0.5) { put(g, mx - 6, my - 1, hx('#fff6b4')); put(g, mx + 6, my - 1, hx('#fff6b4')); }
          putAdd(d, n, mx, my, hx('#ffb844'), 0.24);
        }
        if (flip) flipRows(d, n);
      };
    },
  });

  // ==================================================================
  // 3. COCONUT SHY
  // ==================================================================
  const CANOPY = {
    Red: ['#5a0e16', '#9a1c22', '#d8342e', '#ff6a4a'],
    Blue: ['#0e1a4a', '#1c3888', '#2e5cc8', '#5a8af0'],
    Emerald: ['#0a3622', '#14663e', '#229658', '#58ca84'],
    Orange: ['#5a2008', '#a84a12', '#ec7a1e', '#ffb050'],
    Plum: ['#321048', '#5c2280', '#8c3eb8', '#c074e8'],
  };
  const CURTAIN = {
    Forest: ['#06120e', '#0c2418', '#163826', '#285032'],
    Crimson: ['#16060a', '#2a0c12', '#42141a', '#5e2026'],
    Navy: ['#060818', '#0c1028', '#141a3a', '#202a54'],
  };

  function makeCoconutLegendary(leg, U, g) {
    const { n, d } = g;
    const R = leg.R;
    const seed = R.int(1, 9999);
    const id = leg.id; // 0: Tiki Torch Shy, 1: Meteor Volley, 2: Neon Arcade Gallery

    const np = R.pick([3, 4]);
    const posts = [];
    for (let k = 0; k < np; k++) {
      posts.push({ x: Math.round(8 + ((k + 0.5) / np) * (n - 16) - 1), top: R.int(21, 25) });
    }
    const PER = 2.6, FLY = 0.36, WIND = 0.35, DOWN = 4.2;
    const taps = [];
    let tapSeq = 0;
    const getThrows = t => {
      const out = [], k1 = Math.floor(t / PER);
      for (let k = Math.max(0, k1 - 6); k <= k1; k++) {
        const v = K.hash(k, 3, seed), kd = v < 0.22 ? 0 : v < 0.58 ? 1 : 2;
        out.push({ s: k * PER + 0.5, j: Math.floor(K.hash(k, 4, seed) * np), kind: kd, k, fast: false });
      }
      for (const tp of taps) out.push(tp);
      return out.sort((a, b) => a.s - b.s);
    };

    if (id === 0) {
      // ---- LEGENDARY 0: TIKI TORCH SHY (Open volcanic moonlit beach hut!) ----
      const flameK = T(g, 'Flame', wpick(R, [['Fire', 44], ['Blue Flame', 30], ['Sunset', 26]]));
      const backK = T(g, 'Backdrop', wpick(R, [['Volcano', 42], ['Full Moon', 34], ['Starry Cove', 24]]));
      const carvK = T(g, 'Carving', wpick(R, [['Painted', 42], ['Gilded', 32], ['Jade', 26]]));

      const SKY = pal(flameK === 'Sunset' ? ['#28183c', '#5a284e', '#a4444e', '#e07a52'] : ['#060a1e', '#0c1432', '#162248', '#223460']);
      const SEA = pal(['#08182c', '#102c46', '#1c4666', '#5c94b0']);
      const BAMB = pal(['#2c1c0e', '#583c1c', '#8c6430', '#c0944c', '#e6c278']);
      const THATCH = pal(['#322010', '#5e401e', '#926a34', '#c49650']);
      const FLAME = pal(flameK === 'Blue Flame' ? ['#1858a8', '#48b8f8', '#d8f8ff'] : ['#c83414', '#ff8c28', '#fff29c']);
      const ACC = pal(carvK === 'Jade' ? ['#165a48', '#34a884', '#86e8c4'] : carvK === 'Gilded' ? ['#966818', '#e8b638', '#fff09c'] : ['#b82828', '#f06848', '#ffe078']);
      const TIKI = pal(['#26140c', '#4c2c18', '#784828', '#a86c3c']);
      const INK = hx('#090814');

      const bg = new Uint32Array(n * n), B = { n, d: bg };
      K.bands(B, 0, 29, SKY);
      for (let k = 0; k < 28; k++) bg[((K.hash(k, 1, seed) * 20 | 0) + 6) * n + (K.hash(k, 2, seed) * n | 0)] = hx('#dce8ff');
      if (backK === 'Volcano') {
        for (let x = 0; x < n; x++) {
          const dd = Math.abs(x - 25);
          if (dd < 15) {
            const h = Math.round(13 - dd * 0.85);
            for (let y = 29 - h; y < 29; y++) bg[y * n + x] = dd < 3 && y < 19 ? FLAME[1] : hx('#1a1426');
          }
        }
      } else if (backK === 'Full Moon') {
        K.ell(B, 25, 16, 5.5, 5.5, (x, y, nx, ny) => (nx + ny < 0 ? hx('#fff8e0') : hx('#d8cca8')));
      }
      // Ocean & beach counter
      for (let y = 29; y < 37; y++) for (let x = 0; x < n; x++) bg[y * n + x] = y < 32 ? SEA[2] : SEA[1];
      // Bamboo counter & uprights
      for (let x = 0; x < n; x++) {
        bg[37 * n + x] = BAMB[3]; bg[38 * n + x] = BAMB[2]; bg[39 * n + x] = BAMB[0];
        bg[40 * n + x] = BAMB[4]; bg[41 * n + x] = BAMB[3];
        for (let y = 42; y < n; y++) bg[y * n + x] = (x % 5 === 0) ? BAMB[0] : (y % 4 === 0 ? BAMB[1] : BAMB[2]);
      }
      for (const ux of [0, n - 3]) for (let y = 8; y < n; y++) for (let q = 0; q < 3; q++) bg[y * n + ux + q] = (y % 5 === 0) ? BAMB[0] : BAMB[q === 1 ? 3 : 1];
      // Jagged thatch palm roof
      for (let y = 0; y < 11; y++) for (let x = 0; x < n; x++) {
        const jag = 8 + ((x * 7 + seed) % 3);
        if (y < jag) bg[y * n + x] = THATCH[((x + y) % 3 === 0 ? 3 : y < 3 ? 1 : 2)];
      }
      // Bamboo target posts + pile of magma-stones on the bamboo counter
      for (const p of posts) {
        for (let y = p.top; y < 37; y++) { bg[y * n + p.x] = (y % 4 === 0) ? BAMB[1] : BAMB[3]; bg[y * n + p.x + 1] = BAMB[1]; }
        rect(B, p.x - 1, p.top, 4, 1, BAMB[4]);
      }
      // Woven basket of glowing volcanic stones on counter left
      rect(B, 5, 36, 9, 4, BAMB[1]); rect(B, 5, 36, 9, 1, BAMB[3]);
      for (const [bx, by] of [[7, 35], [10, 35], [12, 35], [8.5, 33.5], [11, 33.5]]) {
        K.ell(B, bx, by, 1.5, 1.5, (x, y, nx, ny) => (nx + ny < 0 ? FLAME[2] : FLAME[0]));
      }
      const torchL = halo(n, 4, 15, 11, 3, 1), torchR = halo(n, n - 5, 15, 11, 3, 1);

      const drawTiki = (cx, cy) => {
        K.ell(g, cx, cy, 3.8, 4.2, (x, y, nx, ny) => (ny < -0.5 ? TIKI[3] : ny > 0.5 ? TIKI[0] : TIKI[2]));
        // Carved glowing eyes & tribal brow
        rect(g, Math.round(cx - 2), Math.round(cy - 2), 5, 1, ACC[1]);
        put(g, Math.round(cx - 1), Math.round(cy - 1), FLAME[2]); put(g, Math.round(cx + 1), Math.round(cy - 1), FLAME[2]);
        rect(g, Math.round(cx - 1), Math.round(cy + 1), 3, 1, ACC[2]);
      };

      return (t) => {
        for (const tp of g.input.taps()) {
          const x = tp.x * n;
          let j = 0, bd = 1e9;
          posts.forEach((p, q) => { const dd = Math.abs(p.x - x); if (dd < bd) { bd = dd; j = q; } });
          taps.push({ s: t - WIND + 0.02, j, kind: 2, k: 900 + (++tapSeq), fast: true, tx: x, ty: tp.y * n });
          if (taps.length > 6) taps.shift();
        }
        d.set(bg);
        const pul = 0.8 + 0.2 * Math.sin(t * 7);
        shineAdd(d, torchL, FLAME[0], 0.34 * pul); shineAdd(d, torchR, FLAME[0], 0.34 * pul);
        // Animated sea glints
        for (let k = 0; k < 7; k++) {
          const sx = Math.round(((k * 9 + t * 5) % (n - 8)) + 4), sy = 30 + (k % 5);
          put(g, sx, sy, SEA[3]); put(g, sx + 1, sy, SEA[3]);
        }
        // Flickering bamboo torches on left & right uprights
        for (const tx of [4, n - 5]) {
          rect(g, tx - 1, 16, 3, 2, BAMB[1]);
          const fl = Math.round(Math.sin(t * 14 + tx) * 1);
          rect(g, tx - 1, 13, 3, 3, FLAME[0]);
          put(g, tx + fl, 12, FLAME[1]); put(g, tx, 14, FLAME[2]); put(g, tx, 11, FLAME[2]);
        }
        const list = getThrows(t);
        const downAt = posts.map(() => -99), wobAt = posts.map(() => -99);
        for (const th of list) {
          const hit = th.s + WIND + FLY;
          if (hit > t) continue;
          const isDown = hit - downAt[th.j] < DOWN;
          th.res = isDown ? 0 : th.kind;
          if (th.res === 2) downAt[th.j] = hit; else if (th.res === 1) wobAt[th.j] = hit;
        }
        posts.forEach((p, j) => {
          const a = t - downAt[j], cx = p.x + 1, cy = p.top - 3.6;
          if (a < DOWN) {
            if (a < 0.25) drawTiki(cx + a * 6, cy - a * 6);
            else if (a < 0.7) { const u = (a - 0.25) / 0.45; drawTiki(cx + 2 + u * 2, cy - 1.5 + u * u * (35 - cy)); }
            else if (a > DOWN - 0.35) drawTiki(cx, cy - (DOWN - a) * 18);
          } else {
            const w = t - wobAt[j], wob = w < 1 ? Math.round(Math.sin(w * 28) * 1.4 * (1 - w)) : 0;
            drawTiki(cx + wob, cy);
          }
        });
        // Fiery magma-stone throws + ember trails
        for (const th of list) {
          const a = t - th.s; if (a < WIND || a > WIND + FLY + 0.5) continue;
          const p = posts[th.j], tx = p.x + 1, ty = p.top - 3.6, u = (a - WIND) / FLY;
          if (u <= 1) {
            const bx = 30 + (tx - 30) * u, by = 43 + (ty - 43) * u - Math.sin(u * Math.PI) * 8;
            K.ell(g, bx, by, 2.2 - u * 0.4, 2.2 - u * 0.4, (x, y, nx, ny) => (nx + ny < 0 ? FLAME[2] : FLAME[1]));
            putAdd(d, n, bx + 1, by + 2, FLAME[0], 0.55);
          } else if (u < 1.5 && th.res > 0) {
            const v = (u - 1) / 0.5;
            for (let q = 0; q < 8; q++) {
              const aa = (q / 8) * TAU + v * 2;
              put(g, Math.round(tx + Math.cos(aa) * (2 + v * 6)), Math.round(ty + Math.sin(aa) * (2 + v * 6)), q & 1 ? FLAME[2] : FLAME[1]);
            }
          }
        }
        // Drag flame-reticle aiming
        if (g.input.down && g.input.inside) {
          const rx = Math.round(g.input.x * n), ry = Math.round(g.input.y * n);
          for (let q = -3; q <= 3; q++) if (Math.abs(q) > 1) { put(g, rx + q, ry, FLAME[2]); put(g, rx, ry + q, FLAME[2]); }
          putAdd(d, n, rx, ry, FLAME[1], 0.65);
        }
      };
    }

    if (id === 1) {
      // ---- LEGENDARY 1: METEOR VOLLEY (Meteor Storm Cosmos) ----
      // Light line: fiery streaking meteors & shimmering stardust slashing across deep velvet cosmos, rim-lighting levitating planetary/crystal targets on gravity beams.
      const cosK = T(g, 'Cosmos', wpick(R, [['Velvet Indigo', 42], ['Carina Rose', 32], ['Andromeda Teal', 26]]));
      const metK = T(g, 'Meteors', wpick(R, [['Solar Fire', 44], ['Ion Cyan', 30], ['Nova Magenta', 26]]));
      const tgtK = T(g, 'Targets', wpick(R, [['Mini Planets', 42], ['Star Crystals', 32], ['Magma Asteroids', 26]]));

      const COS = pal(cosK === 'Carina Rose' ? ['#0c0518', '#1e0c30', '#3e184a', '#6e2a62', '#a84a7c']
        : cosK === 'Andromeda Teal' ? ['#040b18', '#091830', '#122e50', '#225078', '#3e82aa']
        : ['#050718', '#0d1030', '#1b1d50', '#342f78', '#5e4ea4']);
      const MET = pal(metK === 'Ion Cyan' ? ['#0e366e', '#2078cc', '#5cd4ff', '#c8f6ff', '#f4fdff']
        : metK === 'Nova Magenta' ? ['#621244', '#bc2870', '#f868a4', '#ffc8dc', '#fff2f8']
        : ['#6c1a0a', '#ce4412', '#fa9824', '#ffe478', '#fffbe0']);
      const DECK = pal(['#0b0c1a', '#1a1e34', '#343c5c', '#68769e', '#c6d4f0']);
      const PLAN = [
        pal(['#2a1850', '#5a38a8', '#9872e8', '#e0d0ff']),
        pal(['#123c4e', '#247c96', '#58c8dc', '#ccf8ff']),
        pal(['#521a28', '#a83c48', '#f07c64', '#ffe0b8']),
        pal(['#3e2e0c', '#886820', '#dab444', '#fff4b0']),
      ];

      const bg = new Uint32Array(n * n), B = { n, d: bg };
      // Deep velvet cosmos with swirling diagonal nebula ribbon!
      for (let y = 0; y < 39; y++) for (let x = 0; x < n; x++) {
        const rib = Math.sin((x * 0.08 + y * 0.14) + seed) * 0.5 + 0.5;
        const cloud = Math.cos((x * 0.13 - y * 0.09) + seed * 0.5) * 0.5 + 0.5;
        const lv = rib * 2.2 + cloud * 1.4 - (y < 10 ? 0.5 : 0);
        bg[y * n + x] = COS[Math.min(4, Math.max(0, Math.floor(lv)))];
      }
      // Shimmering stardust field
      const stars = [];
      for (let k = 0; k < 58; k++) {
        const sx = 2 + Math.floor(K.hash(k, 1, seed) * (n - 4)), sy = 1 + Math.floor(K.hash(k, 2, seed) * 34);
        const bright = K.hash(k, 3, seed) > 0.72;
        bg[sy * n + sx] = bright ? MET[4] : COS[4];
        if (bright) stars.push({ x: sx, y: sy, ph: K.hash(k, 4, seed) * TAU });
      }
      // Dramatic distant crescent exoplanet in the upper cosmos
      const epx = seed & 1 ? 39 : 11, epy = 10;
      K.ell(B, epx, epy, 6.2, 6.2, (x, y, nx, ny) => {
        const cres = nx * (seed & 1 ? -1 : 1) + ny * 0.55;
        return cres > 0.58 ? MET[4] : cres > 0.34 ? MET[2] : cres > 0.05 ? COS[3] : COS[0];
      });
      // Sleek obsidian-starlight observatory launch counter (y = 38..49) & narrow side pylons
      for (let x = 0; x < n; x++) {
        bg[38 * n + x] = MET[3]; bg[39 * n + x] = DECK[3]; bg[40 * n + x] = DECK[1];
        for (let y = 41; y < n; y++) {
          const rib = (x % 8 === 0) || (y === 44);
          bg[y * n + x] = rib ? DECK[2] : DECK[0];
        }
      }
      for (const ux of [0, n - 2]) for (let y = 0; y < n; y++) {
        bg[y * n + ux] = DECK[1]; bg[y * n + ux + 1] = ux === 0 ? DECK[3] : DECK[0];
      }
      // Gravity-emitter pads along the rail under each cosmic target
      for (const p of posts) {
        rect(B, p.x - 1, 36, 4, 2, DECK[2]);
        rect(B, p.x, 36, 2, 1, MET[4]);
      }
      // Glowing cradle of ready-to-launch fiery mini-meteors on counter left!
      rect(B, 4, 36, 10, 3, DECK[1]); rect(B, 4, 36, 10, 1, DECK[4]);
      for (const [bx, by] of [[6.5, 34.5], [9.5, 34.5], [12, 34.5], [8, 32.8], [10.8, 32.8]]) {
        K.ell(B, bx, by, 1.5, 1.5, (x, y, nx, ny) => (nx + ny < 0 ? MET[4] : MET[2]));
      }
      const skyGlow = halo(n, epx, epy, 14, 4, 1);
      shineAdd(bg, skyGlow, MET[1], 0.22);

      // Animated streaking meteor shower pool across the velvet cosmos (always bold & blazing!)
      const shower = Array.from({ length: 10 }, (_, k) => ({
        x0: 12 + (k * 9 + R.range(0, 7)) % (n + 6), y0: -2 + (k % 4) * 5 + R.range(-2, 2),
        sp: R.range(20, 32), len: R.range(7, 12), per: R.range(1.6, 2.6), off: (k / 10) * 2.4,
      }));

      const drawCosmicTarget = (cx, cy, j, t) => {
        const x = Math.round(cx), y = Math.round(cy);
        const P2 = PLAN[j % PLAN.length];
        if (tgtK === 'Star Crystals') {
          // Faceted luminous astral crystal spire
          for (let r = -4; r <= 4; r++) {
            const hw = Math.max(0, 3 - Math.abs(r) * 0.75);
            for (let q = -Math.floor(hw); q <= Math.floor(hw); q++) {
              put(g, x + q, y + r, q < 0 ? WHITE : r < 0 ? P2[3] : P2[2]);
            }
          }
          put(g, x - 1, y - 2, WHITE); put(g, x, y - 4, MET[4]);
          putAdd(d, n, x, y, P2[2], 0.42);
        } else if (tgtK === 'Magma Asteroids') {
          // Craggy dark space asteroid split by incandescent molten veins!
          K.ell(g, x, y, 3.7, 3.4, (xx, yy, nx, ny) => {
            const crack = Math.abs(nx * 1.1 + ny * 0.7) < 0.22 || Math.abs(nx - ny * 0.9) < 0.16;
            if (crack) return (Math.abs(nx) < 0.3 ? MET[4] : MET[2]);
            return ny < -0.45 ? DECK[4] : ny > 0.45 ? DECK[0] : DECK[2];
          });
        } else {
          // Mini Planets: vibrant cratered worlds & tilted glowing rings!
          K.ell(g, x, y, 3.5, 3.5, (xx, yy, nx, ny) => {
            const band = ((yy - y) & 1) === 0;
            return nx + ny < -0.45 ? P2[3] : nx + ny > 0.5 ? P2[0] : band ? P2[2] : P2[1];
          });
          // Tilted orbital ring wrapping around the planet!
          for (let q = -5; q <= 5; q++) {
            const rx = x + q, ry = Math.round(y + q * 0.34);
            if (Math.abs(q) >= 3 || ry > y) put(g, rx, ry, (q & 1) ? MET[4] : MET[3]);
          }
        }
      };

      return (t) => {
        for (const tp of g.input.taps()) {
          const x = tp.x * n;
          let j = 0, bd = 1e9;
          posts.forEach((p, q) => { const dd = Math.abs(p.x - x); if (dd < bd) { bd = dd; j = q; } });
          taps.push({ s: t - WIND + 0.02, j, kind: 2, k: 900 + (++tapSeq), fast: true });
          if (taps.length > 6) taps.shift();
        }
        d.set(bg);
        const drag = g.input.down && g.input.inside;
        const gx = drag ? g.input.x * n : n / 2, gy = drag ? g.input.y * n : 18;

        // Twinkling stardust sparkles
        for (let k = 0; k < stars.length; k++) {
          const st1 = stars[k];
          if (Math.sin(t * 4.5 + st1.ph) > 0.6) {
            put(g, st1.x, st1.y, WHITE);
            putAdd(d, n, st1.x - 1, st1.y, MET[3], 0.35); putAdd(d, n, st1.x + 1, st1.y, MET[3], 0.35);
          }
        }
        // Fiery streaking meteors slashing diagonally across the velvet cosmos!
        for (const mt of shower) {
          const u = ((t + mt.off) % mt.per) / mt.per;
          if (u > 0.85) continue;
          const dist = u * mt.sp * 1.15;
          const hx0 = mt.x0 - dist, hy0 = mt.y0 + dist * 0.62;
          for (let q = 0; q <= mt.len; q++) {
            const sx = Math.round(hx0 + q * 0.85), sy = Math.round(hy0 - q * 0.53);
            if (sx < 2 || sx >= n - 2 || sy < 0 || sy >= 36) continue;
            const col = q === 0 ? WHITE : q < 3 ? MET[4] : q < 6 ? MET[3] : MET[2];
            if (q < 2) { put(g, sx, sy, col); putAdd(d, n, sx, sy + 1, MET[3], 0.55); }
            else putAdd(d, n, sx, sy, col, 1 - q / (mt.len + 1));
          }
        }
        // Shimmering vertical gravity-beams levitating each cosmic target
        for (const p of posts) {
          for (let y = p.top; y < 36; y++) {
            const pulse = 0.25 + 0.2 * Math.sin(y * 0.7 - t * 8);
            putAdd(d, n, p.x, y, MET[2], pulse);
            putAdd(d, n, p.x + 1, y, MET[3], pulse * 1.15);
          }
        }

        const list = getThrows(t);
        const downAt = posts.map(() => -99), wobAt = posts.map(() => -99);
        for (const th of list) {
          const hit = th.s + WIND + FLY;
          if (hit > t) continue;
          const isDown = hit - downAt[th.j] < DOWN;
          th.res = isDown ? 0 : th.kind;
          if (th.res === 2) downAt[th.j] = hit; else if (th.res === 1) wobAt[th.j] = hit;
        }
        let aimJ = -1;
        if (drag) {
          let bd = 1e9;
          posts.forEach((p, q) => { const dd = Math.abs(p.x - gx); if (dd < bd) { bd = dd; aimJ = q; } });
        }
        // Cosmic targets bobbing, shattering into supernovas, and coalescing from stardust!
        posts.forEach((p, j) => {
          const a = t - downAt[j], cx = p.x + 1, cy = p.top - 4 + Math.sin(t * 2.6 + j * 1.7) * 1.1;
          if (a < DOWN) {
            if (a < 0.72) {
              const u = a / 0.72;
              for (let q = 0; q < 12; q++) {
                const aa = (q / 12) * TAU + j;
                const rr = 2 + u * 8.5;
                putAdd(d, n, cx + Math.cos(aa) * rr, cy + Math.sin(aa) * rr, q & 1 ? WHITE : MET[3], 1 - u);
              }
            } else if (a > DOWN - 0.55) {
              const u = (a - (DOWN - 0.55)) / 0.55;
              if (u > 0.52) drawCosmicTarget(cx, cy, j, t);
              for (let q = 0; q < 8; q++) {
                const aa = t * 8 + q * (TAU / 8), rr = (1 - u) * 7;
                put(g, Math.round(cx + Math.cos(aa) * rr), Math.round(cy + Math.sin(aa) * rr), MET[4]);
              }
            }
          } else {
            const w = t - wobAt[j];
            let wob = w < 0.9 ? Math.round(Math.sin(w * 28) * 1.5 * (1 - w)) : 0;
            if (j === aimJ) wob += (Math.floor(t * 16) & 1) ? 1 : -1;
            drawCosmicTarget(cx + wob, cy, j, t);
          }
        });
        // Pitched fiery meteor projectiles with blazing ember trails & supernova hit bursts!
        for (const th of list) {
          const a = t - th.s; if (a < WIND || a > WIND + FLY + 0.45) continue;
          const p = posts[th.j], tx = p.x + 1, ty = p.top - 4, u = (a - WIND) / FLY;
          if (u <= 1) {
            const bx = 30 + (tx - 30) * u, by = 44 + (ty - 44) * u - Math.sin(u * Math.PI) * 7.5;
            for (let tr = 3; tr >= 1; tr--) {
              const u2 = Math.max(0, u - tr * 0.08);
              const tx2 = 30 + (tx - 30) * u2, ty2 = 44 + (ty - 44) * u2 - Math.sin(u2 * Math.PI) * 7.5;
              putAdd(d, n, tx2, ty2, MET[tr === 1 ? 4 : 2], 0.85 - tr * 0.22);
            }
            K.ell(g, bx, by, 2.1 - u * 0.35, 2.1 - u * 0.35, (x, y, nx, ny) => ((nx * nx + ny * ny) < 0.3 ? WHITE : MET[3]));
          } else if (th.res > 0) {
            const v = (u - 1) / 0.45;
            for (let q = 0; q < 8; q++) {
              const aa = (q / 8) * TAU + v * 2, rr = 1.5 + v * 6.5;
              putAdd(d, n, tx + Math.cos(aa) * rr, ty + Math.sin(aa) * rr, q & 1 ? WHITE : MET[3], 1 - v);
            }
          }
        }
        // Celestial star-reticle crosshair & focused meteor streak when dragging!
        if (drag) {
          const rx = Math.round(gx), ry = Math.round(gy);
          for (let q = -4; q <= 4; q++) if (Math.abs(q) > 1) { put(g, rx + q, ry, MET[4]); put(g, rx, ry + q, MET[4]); }
          put(g, rx - 2, ry - 2, MET[3]); put(g, rx + 2, ry - 2, MET[3]); put(g, rx - 2, ry + 2, MET[3]); put(g, rx + 2, ry + 2, MET[3]);
          put(g, rx, ry, WHITE);
        }
      };
    }

    // ---- LEGENDARY 2: NEON ARCADE GALLERY (Retro CRT pixel shooting gallery!) ----
    const cabK = T(g, 'Cabinet', wpick(R, [['Synth', 42], ['Amber CRT', 32], ['Cyber Ice', 26]]));
    const tgtK = T(g, 'Targets', wpick(R, [['Space Bots', 42], ['Pixel Ducks', 32], ['Crystal Orbs', 26]]));
    const bgK = T(g, 'Screen', wpick(R, [['Starfield', 42], ['Horizon', 32], ['Wave Grid', 26]]));

    const CRT = pal(cabK === 'Amber CRT' ? ['#120a04', '#241508', '#42260e', '#ffaa30', '#ffe89c']
      : cabK === 'Cyber Ice' ? ['#060c1a', '#0c1830', '#1a325c', '#4ee0ff', '#d8faff']
      : ['#080618', '#141034', '#261c56', '#3ce4ff', '#ff4cb8']);
    const GOLD = hx('#ffd848');

    const bg = new Uint32Array(n * n), B = { n, d: bg };
    // Glowing CRT bezel + phosphor screen gradient
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const border = x < 3 || x >= n - 3 || y < 6 || y >= n - 6;
      if (border) bg[y * n + x] = (x === 3 || x === n - 4 || y === 6 || y === n - 6) ? CRT[3] : (y < 6 ? CRT[2] : CRT[1]);
      else bg[y * n + x] = (y & 1) ? CRT[0] : mix(CRT[0], CRT[1], 0.72);
    }
    if (bgK === 'Horizon') {
      // Glowing synth mountain peaks + perspective floor lines!
      for (let x = 4; x < n - 4; x++) {
        const mh = Math.round(Math.max(0, 7 - Math.abs(((x + seed) % 16) - 8)));
        for (let y = 29 - mh; y < 29; y++) bg[y * n + x] = y === 29 - mh ? CRT[4] : CRT[1];
        bg[29 * n + x] = CRT[4];
      }
      for (let y = 31; y < n - 6; y += 3) for (let x = 4; x < n - 4; x++) bg[y * n + x] = mix(CRT[0], CRT[3], 0.48);
    } else if (bgK === 'Wave Grid') {
      for (let x = 5; x < n - 5; x += 5) for (let y = 7; y < n - 6; y++) bg[y * n + x] = mix(CRT[0], CRT[2], 0.85);
      for (let y = 10; y < n - 6; y += 6) for (let x = 4; x < n - 4; x++) bg[y * n + x] = mix(CRT[0], CRT[2], 0.7);
      for (let x = 4; x < n - 4; x++) {
        const wy = Math.round(27 + Math.sin(x * 0.35 + seed) * 2.5);
        bg[wy * n + x] = CRT[4];
      }
    } else {
      for (let k = 0; k < 36; k++) {
        const sx = 4 + Math.floor(K.hash(k, 1, seed) * (n - 8)), sy = 7 + Math.floor(K.hash(k, 2, seed) * 26);
        bg[sy * n + sx] = k % 3 === 0 ? WHITE : k & 1 ? CRT[3] : CRT[4];
      }
    }
    // Glowing neon rail bar, arcade header marquee blocks, and bottom control deck buttons
    for (let x = 4; x < n - 4; x++) { bg[34 * n + x] = CRT[3]; bg[35 * n + x] = CRT[2]; }
    for (let x = 5; x < n - 5; x += 4) rect(B, x, 2, 3, 2, ((x >> 2) & 1) ? CRT[4] : GOLD);
    rect(B, 6, n - 4, 4, 2, CRT[4]); rect(B, 12, n - 4, 3, 2, GOLD);
    rect(B, n - 10, n - 4, 4, 2, CRT[3]); rect(B, n - 15, n - 4, 3, 2, CRT[4]);
    const crtGlow = halo(n, n / 2, 22, 22, 3, 0.8);
    shineAdd(bg, crtGlow, CRT[3], 0.14);

    const drawTarget = (cx, cy, t) => {
      const x = Math.round(cx), y = Math.round(cy);
      if (tgtK === 'Pixel Ducks') {
        rect(g, x - 3, y - 1, 6, 3, GOLD); rect(g, x + 1, y - 3, 2, 2, GOLD);
        put(g, x + 3, y - 2, CRT[4]); put(g, x + 2, y - 3, CRT[0]);
        put(g, x - 1, y, CRT[3]); put(g, x, y, CRT[3]);
      } else if (tgtK === 'Crystal Orbs') {
        K.ell(g, x, y - 1, 3.2, 3.2, (xx, yy, nx, ny) => (nx + ny < -0.4 ? WHITE : (nx * nx + ny * ny) > 0.55 ? CRT[4] : CRT[3]));
      } else {
        // Space Bots!
        const flap = (Math.floor(t * 4) & 1) ? 1 : 0;
        rect(g, x - 3, y - 2, 7, 3, CRT[4]);
        rect(g, x - 2, y - 3, 5, 1, CRT[3]);
        put(g, x - 1, y - 1, WHITE); put(g, x + 1, y - 1, WHITE);
        put(g, x - 3, y + 1 + flap, CRT[3]); put(g, x + 3, y + 1 + flap, CRT[3]);
      }
    };

    return (t) => {
      for (const tp of g.input.taps()) {
        const x = tp.x * n;
        let j = 0, bd = 1e9;
        posts.forEach((p, q) => { const dd = Math.abs(p.x - x); if (dd < bd) { bd = dd; j = q; } });
        taps.push({ s: t - WIND + 0.02, j, kind: 2, k: 900 + (++tapSeq), fast: true, tx: x, ty: tp.y * n });
        if (taps.length > 6) taps.shift();
      }
      d.set(bg);
      const list = getThrows(t);
      const downAt = posts.map(() => -99), wobAt = posts.map(() => -99);
      for (const th of list) {
        const hit = th.s + WIND + FLY;
        if (hit > t) continue;
        const isDown = hit - downAt[th.j] < DOWN;
        th.res = isDown ? 0 : th.kind;
        if (th.res === 2) downAt[th.j] = hit; else if (th.res === 1) wobAt[th.j] = hit;
      }
      // Bobbing neon rail targets
      posts.forEach((p, j) => {
        const a = t - downAt[j];
        const cx = p.x + 1 + Math.sin(t * 2.2 + j * 1.5) * 1.4, cy = p.top - 3;
        // Glowing pedestal strut down to rail
        for (let y = Math.round(cy + 3); y < 34; y++) put(g, Math.round(cx), y, CRT[2]);
        if (a < DOWN) {
          if (a < 0.6) {
            const u = a / 0.6;
            for (let q = 0; q < 8; q++) {
              const aa = (q / 8) * TAU;
              put(g, Math.round(cx + Math.cos(aa) * (2 + u * 6)), Math.round(cy + Math.sin(aa) * (2 + u * 6)), q & 1 ? WHITE : GOLD);
            }
          }
        } else {
          const w = t - wobAt[j], wob = w < 0.8 ? Math.round(Math.sin(w * 28) * 1.5) : 0;
          drawTarget(cx + wob, cy, t);
        }
      });
      // Laser bolts firing up from bottom blaster
      for (const th of list) {
        const a = t - th.s; if (a < WIND || a > WIND + FLY + 0.3) continue;
        const p = posts[th.j], tx = p.x + 1, ty = p.top - 3, u = (a - WIND) / FLY;
        if (u <= 1) {
          const bx = 25 + (tx - 25) * u, by = 43 + (ty - 43) * u;
          X.line(g, Math.round(bx), Math.round(by), Math.round(bx + (25 - tx) * 0.14), Math.round(by + (43 - ty) * 0.14), (x, y) => put(g, x, y, CRT[3]));
          put(g, Math.round(bx), Math.round(by), WHITE);
        }
      }
      // Bottom glowing pixel cannon
      const canX = (g.input.down && g.input.inside) ? clamp(Math.round(g.input.x * n), 6, n - 7) : 25;
      rect(g, canX - 3, 41, 7, 2, CRT[3]); rect(g, canX - 1, 39, 3, 2, WHITE);
      // Neon aiming crosshair when dragging
      if (g.input.down && g.input.inside) {
        const rx = Math.round(g.input.x * n), ry = Math.round(g.input.y * n);
        for (let q = -4; q <= 4; q++) if (Math.abs(q) > 1) { put(g, rx + q, ry, GOLD); put(g, rx, ry + q, GOLD); }
        put(g, rx, ry, WHITE);
      }
    };
  }

  add({
    name: 'Coconut Shy', countTraits: ["Time","Stall","Targets","Rare Find"], seed: 0, sizes: [50], fps: 12,
    interactive: 'Tap anywhere to fire an instant pitch at that spot with a spark burst; hold and drag to aim a crosshair and charge a power throw.',
    recipe: 'A coconut shy at the fair, close up across the counter: hairy coconuts in cups on tall posts against a draped curtain under a bulb-lit striped canopy. A hand pitches wooden balls—misses, wobbles, and topples onto the sacking. Tap to pitch instantly; hold and drag to aim and charge a power throw.',
    make(R, U, g) {
      const leg = legOf(g, 'Coconut Shy', ['Tiki Torch Shy', 'Meteor Volley', 'Neon Arcade Gallery']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');
      if (leg) return makeCoconutLegendary(leg, U, g);

      const { n, d } = g;
      const timeK = T(g, 'Time', wchoose(R, g, 'Evening', [['Evening', 38], ['Night', 26], ['Golden Hour', 22], ['Sunny Day', 14]]));
      const stallK = T(g, 'Stall', wchoose(R, g, 'Classic Stripes', [['Classic Stripes', 38], ['Velvet Sideshow', 24], ['Seaside Boardwalk', 22], ['Circus Bigtop', 16]]));
      const tgtK = T(g, 'Targets', wchoose(R, g, '4 Coconuts', [['4 Coconuts', 42], ['3 Coconuts', 24], ['5 Coconuts', 18], ['Golden Prize', 16]]));
      const prizeK = T(g, 'Prize', wchoose(R, g, 'Plush Bear', [['Plush Bear', 32], ['Goldfish Bowl', 26], ['Pinwheels', 24], ['Trophy Cup', 18]]));
      const rf = rareOf(g, 'Coconut Shy', 'Golden Ball', 'Cheeky Monkey');
      const E = extraOf(g, 'Coconut Shy');
      const buntK = T(g, 'Bunting', g.home ? 'None' : wpick(E, [['None', 24], ['Star Flags', 22], ['Fair Lanterns', 20], ['Prize Bell', 18], ['Side Rosettes', 16]]));
      const ballK = T(g, 'Balls', g.home ? 'Wood' : wpick(E, [['Wood', 26], ['Crimson', 20], ['Cobalt', 20], ['Turquoise', 18], ['Plum', 16]]));
      T(g, 'Rare Find', rf.label);

      const canK = choose(R, g, 'Red', ['Red', 'Blue', 'Emerald', 'Orange', 'Plum']);
      const curK = choose(R, g, 'Forest', canK === 'Emerald' ? ['Crimson', 'Navy'] : ['Forest', 'Crimson', 'Navy']);
      const np = tgtK === '3 Coconuts' ? 3 : tgtK === '5 Coconuts' ? 5 : 4;
      const goldIdx = tgtK === 'Golden Prize' ? (np >> 1) : -1;
      const seed = R.int(1, 9999), flip = g.home ? (R(), false) : R() < 0.45;

      const day = timeK === 'Sunny Day', night = timeK === 'Night', goldH = timeK === 'Golden Hour';
      const CA = pal(CANOPY[canK]), CU = pal(CURTAIN[curK]), CREAM = pal(['#5a4a44', '#a8927c', '#e6d4b4', '#fff4dc']);
      const NUT = pal(['#26140c', '#4a2c18', '#76482a', '#a67442', '#dca866']), HUSK = hx('#3a2212');
      const GNUT = pal(['#4e3008', '#8a5c14', '#cca028', '#f6d458', '#fff4a8']);
      const WOOD = pal(['#2a160c', '#5a3418', '#8a5a2a', '#b88442', '#e6b46a']);
      const BALL = rf.tier === 1 ? GNUT
        : ballK === 'Crimson' ? pal(['#480c14', '#981e28', '#df4646', '#ff9e96'])
        : ballK === 'Cobalt' ? pal(['#0e1a48', '#224698', '#487ee0', '#a4ccff'])
        : ballK === 'Turquoise' ? pal(['#0c363c', '#1c747a', '#3cb6b8', '#9ef0ec'])
        : ballK === 'Plum' ? pal(['#2e1042', '#642484', '#a448c8', '#e0a2f8'])
        : pal(['#4a2a12', '#a8703a', '#e6b068', '#ffe8b0']);
      const HESS = pal(['#2a2014', '#4a3a22', '#6e5832', '#96804a']), INK = hx('#0a0608'), BULB = pal(['#ffa030', '#ffd890', '#fffbe8']);
      const SLV = SHIRTS[R.int(0, SHIRTS.length - 1)], SK = SKINS[R.int(0, SKINS.length - 1)];
      const WARM = goldH ? hx('#ff9c44') : hx('#ffb050');
      const POSTR = n - 3, CAN1 = 7, SCAL = 10, CUR0 = 11, PIT = 33, RAIL = 37, CNT = 40;

      // ---- Precomputed stall
      const bg = new Uint32Array(n * n), B = { n, d: bg };
      // Stall-specific curtain / backdrop
      for (let y = CUR0; y < RAIL; y++) for (let x = 0; x < n; x++) {
        if (stallK === 'Seaside Boardwalk') {
          const plank = (x % 6 === 0) ? 0 : (y < CUR0 + 6 ? 2 : 1);
          bg[y * n + x] = mix(CU[plank], hx('#1a3852'), 0.45);
        } else if (stallK === 'Circus Bigtop') {
          const dia = ((x + y) % 8 === 0 || (x - y + 60) % 8 === 0);
          bg[y * n + x] = dia ? CU[3] : CU[y < CUR0 + 6 ? 2 : 1];
        } else {
          const fold = (x + Math.round(Math.sin(y * 0.15) * 0.6)) % 5;
          const v = fold === 0 ? 0 : fold === 2 ? 2 : 1;
          bg[y * n + x] = CU[Math.min(3, v + (y < CUR0 + 5 ? 1 : 0))];
        }
      }
      // Golden Hour warm sunbeam diagonal across the curtain!
      if (goldH) {
        for (let y = CUR0; y < PIT; y++) for (let x = 3; x < n - 3; x++) {
          if (x + y * 0.65 > 22 && x + y * 0.65 < 42) bg[y * n + x] = addL(bg[y * n + x], hx('#ffb458'), 0.22);
        }
      }
      // Sunny Day dappled sky light & stronger shadow contrast so Day pops crisply!
      if (day) {
        for (let y = CUR0; y < PIT; y++) for (let x = 3; x < n - 3; x++) {
          if (y < CUR0 + 7) bg[y * n + x] = mix(bg[y * n + x], hx('#568ec8'), 0.25);
          else if (y > PIT - 8) bg[y * n + x] = addL(bg[y * n + x], hx('#ffe2a8'), 0.14);
        }
      }
      // Hessian sacking pit
      for (let y = PIT; y < RAIL; y++) for (let x = 0; x < n; x++) {
        bg[y * n + x] = y === PIT ? HESS[3] : (x + y * 3) % 7 === 0 ? HESS[1] : y === RAIL - 1 ? HESS[1] : HESS[2];
      }
      for (let x = 0; x < n; x++) if (K.hash(x >> 2, 1, seed) > 0.5) bg[PIT * n + x] = HESS[2];
      // Rail & counter front
      for (let x = 0; x < n; x++) {
        bg[RAIL * n + x] = WOOD[3]; bg[(RAIL + 1) * n + x] = WOOD[1]; bg[(RAIL + 2) * n + x] = WOOD[0];
        bg[CNT * n + x] = WOOD[4]; bg[(CNT + 1) * n + x] = WOOD[3];
        for (let y = CNT + 2; y < n; y++) {
          const pat = stallK === 'Circus Bigtop' ? (((x + y) >> 2) & 1) : ((x >> 2) & 1);
          bg[y * n + x] = y === CNT + 2 ? INK : pat ? (y < CNT + 4 ? CREAM[1] : mix(CREAM[1], CREAM[0], 0.5)) : (y < CNT + 4 ? CA[1] : mix(CA[1], CA[0], 0.5));
        }
      }
      // Uprights
      for (const ux of [0, POSTR]) for (let y = CAN1; y < n; y++) for (let q = 0; q < 3; q++) {
        bg[y * n + ux + q] = q === (ux ? 0 : 2) ? WOOD[1] : q === 1 ? WOOD[3] : WOOD[2];
      }
      // Stall-specific canopy
      for (let y = 0; y < SCAL; y++) for (let x = 0; x < n; x++) {
        const st = stallK === 'Circus Bigtop' ? (((x + y) >> 2) & 1) : (((x + 1) >> 2) & 1);
        const sc = (x + 1) % 6, scY = CAN1 + (sc === 0 || sc === 5 ? 1 : 3);
        if (y >= CAN1 && y >= scY) continue;
        const tone = y < 2 ? 1 : y === CAN1 - 1 ? 1 : 2;
        if (stallK === 'Velvet Sideshow') {
          bg[y * n + x] = y >= CAN1 ? GNUT[3] : y === CAN1 - 1 ? GNUT[2] : CA[tone];
        } else {
          bg[y * n + x] = y === CAN1 - 2 ? CREAM[3] : st ? CA[tone] : CREAM[tone];
        }
      }
      for (let x = 0; x < n; x++) { const sc = (x + 1) % 6, scY = CAN1 + (sc === 0 || sc === 5 ? 1 : 3); if (scY < n) bg[scY * n + x] = CA[0]; }

      // Posts
      const posts = [];
      for (let k = 0; k < np; k++) {
        const span = np === 5 ? (n - 12) : (n - 14);
        const off = np === 5 ? 6 : 7;
        const x = Math.round(off + ((k + 0.5) / np) * span - 1 + (g.home ? 0 : R.range(-0.8, 0.8)));
        const top = g.home ? [23, 21, 22, 24][k] : R.int(20, 25);
        posts.push({ x, top });
        for (let y = top; y < RAIL; y++) { bg[y * n + x] = WOOD[3]; bg[y * n + x + 1] = WOOD[1]; }
        rect(B, x - 1, top, 4, 1, stallK === 'Velvet Sideshow' ? GNUT[3] : WOOD[2]);
        rect(B, x - 1, top - 1, 1, 1, WOOD[3]); rect(B, x + 2, top - 1, 1, 1, WOOD[1]);
      }

      // Prize prop on counter or upright
      const BKX = flip ? 34 : 5;
      const PRX = flip ? 4 : n - 10;
      if (prizeK === 'Plush Bear') {
        // Cute hanging pixel teddy bear on side upright
        const bx = PRX + 3, by = 18;
        put(B, bx - 1, by - 3, WOOD[3]); put(B, bx + 2, by - 3, WOOD[3]);
        rect(B, bx - 1, by - 2, 4, 3, WOOD[3]); put(B, bx, by - 1, INK); put(B, bx + 1, by - 1, INK);
        rect(B, bx - 1, by + 1, 4, 4, WOOD[2]); rect(B, bx, by + 2, 2, 2, WOOD[4]);
      } else if (prizeK === 'Goldfish Bowl') {
        const bx = PRX + 3, by = CNT - 3;
        K.ell(B, bx, by, 3.2, 2.8, (x, y, nx, ny) => (ny < -0.5 ? CREAM[3] : (nx * nx + ny * ny) > 0.65 ? hx('#96d6ec') : hx('#3888b0')));
        put(B, bx, by, hx('#ff8428')); put(B, bx + 1, by, hx('#ffb848'));
      } else if (prizeK === 'Trophy Cup') {
        const bx = PRX + 3, by = CNT - 5;
        rect(B, bx - 1, by, 4, 3, GNUT[3]); put(B, bx - 2, by + 1, GNUT[2]); put(B, bx + 3, by + 1, GNUT[2]);
        rect(B, bx, by + 3, 2, 1, GNUT[2]); rect(B, bx - 1, by + 4, 4, 1, GNUT[3]);
      }

      const bucketBalls = [[1, 0], [4, 0], [7, 0], [2.5, -2], [5.5, -2]];
      const bulbs = []; for (let x = 4; x < n - 3; x += 6) bulbs.push(x);
      const glowCur = halo(n, n / 2, CUR0, 30, 4, 0.35), glowCnt = halo(n, n / 2, CNT, 28, 3, 0.15);
      const amb = day ? 0.12 : night ? 0.14 : 0.18;
      shineAdd(bg, glowCur, WARM, amb); shineAdd(bg, glowCnt, WARM, amb);
      // Precompute static bulb halos for speed!
      const bulbHalos = bulbs.map(bx => halo(n, bx + 1, SCAL + 1, day ? 3 : 4.5, 3, 1));

      // Throws
      const PER = 2.6, FLY = 0.38, WIND = 0.42, DOWN = 4.4, taps = [];
      let tapSeq = 0;
      const throws = t => {
        const out = [], k1 = Math.floor(t / PER);
        for (let k = Math.max(0, k1 - 6); k <= k1; k++) {
          const v = K.hash(k, 3, seed), kd = (g.home && k === 0) ? 2 : v < 0.26 ? 0 : v < 0.64 ? 1 : 2;
          out.push({ s: k * PER + (g.home ? 1.8 : 0.6), j: Math.floor(K.hash(k, 4, seed) * np), kind: kd, k, power: false });
        }
        for (const tp of taps) out.push(tp);
        return out.sort((a, b) => a.s - b.s);
      };

      const HX = flip ? 12 : 37, HY = 37, RX = flip ? 19 : 30, RY = 28;
      const CUFF = CREAM[2];
      const drawArm = (hx0, hy0, ball, power) => {
        const sx0 = flip ? -5 : n + 4, sy0 = n + 6, dir = flip ? -1 : 1;
        X.line(g, sx0, sy0, hx0 + dir * 3, hy0 + 4, (x, y) => { const far = hyp(x - hx0 - dir * 3, y - hy0 - 4); K.ell(g, x, y, 3.4, 3.4, far < 1.5 ? CUFF : SLV[1]); });
        X.line(g, sx0 + dir * 2, sy0 + 1, hx0 + dir * 5, hy0 + 6, (x, y) => K.ell(g, x, y, 1.6, 1.6, SLV[0]));
        K.ell(g, hx0 + dir * 3, hy0 + 4, 2.5, 2.5, (x, y, nx, ny) => (ny < -0.2 ? mix(CUFF, WHITE, 0.2) : CUFF));
        K.ell(g, hx0 + 0.5, hy0 + 1.8, 3.1, 2.7, (x, y, nx, ny) => (ny < -0.45 ? SK[1] : nx * dir > 0.5 ? SK[0] : SK[1]));
        if (ball) {
          const B2 = power ? GNUT : BALL;
          K.ell(g, hx0 + 0.5, hy0 - 0.8, 2.2, 2.2, (x, y, nx, ny) => (nx + ny < -0.5 ? B2[3] : nx + ny > 0.6 ? B2[1] : B2[2]));
          for (let q = -2; q <= 1; q++) put(g, Math.round(hx0 + q * dir), Math.round(hy0 + 0.5), (q & 1) ? SK[0] : SK[1]);
        } else for (let q = -1; q <= 2; q++) put(g, Math.round(hx0 - q * dir), Math.round(hy0 - 1 + (q & 1)), SK[1]);
      };

      const nutAt = (cx, cy0, isGold) => {
        const cy = cy0 - 0.6;
        const R2 = isGold ? GNUT : NUT;
        K.ell(g, cx, cy, 3.8, 3.9, (x, y, nx, ny) => {
          const hairy = !isGold && K.hash(x - Math.round(cx) + 9, (y - Math.round(cy) + 9) >> 1, seed) > 0.58;
          const l = -ny * 0.8 - nx * 0.2 * (flip ? -1 : 1);
          let c = l > 0.52 ? R2[4] : l > 0.08 ? R2[3] : l > -0.45 ? R2[2] : R2[1];
          if (hairy && c !== R2[4]) c = mix(c, HUSK, 0.48);
          return c;
        });
        if (isGold) {
          put(g, Math.round(cx - 1), Math.round(cy - 2), WHITE);
          put(g, Math.round(cx), Math.round(cy - 5), GNUT[4]); put(g, Math.round(cx - 1), Math.round(cy - 4), GNUT[3]); put(g, Math.round(cx + 1), Math.round(cy - 4), GNUT[3]);
        } else {
          // Subtle coconut dimples & organic husk tuft
          put(g, Math.round(cx - 1), Math.round(cy + 1), NUT[1]); put(g, Math.round(cx + 1), Math.round(cy + 1), NUT[1]);
          put(g, Math.round(cx), Math.round(cy - 4), NUT[3]); put(g, Math.round(cx + 1), Math.round(cy - 5), NUT[2]);
        }
      };

      return (t) => {
        for (const tp of g.input.taps()) {
          const x = (flip ? 1 - tp.x : tp.x) * n;
          let j = 0, bd = 1e9;
          posts.forEach((p, q) => { const dd = Math.abs(p.x - x); if (dd < bd) { bd = dd; j = q; } });
          const resKind = K.hash(++tapSeq, Math.floor(t * 10), seed) < 0.7 ? 2 : 1;
          taps.push({ s: t - WIND + 0.03, j, kind: resKind, k: 900 + tapSeq, power: true, tx: x, ty: tp.y * n });
          if (taps.length > 6) taps.shift();
        }
        d.set(bg);

        // Animated spinning pinwheels if Prize === 'Pinwheels'
        if (prizeK === 'Pinwheels') {
          const px = PRX + 3, py = 18;
          for (let y = py; y < py + 8; y++) put(g, px, y, WOOD[2]);
          for (let q = 0; q < 4; q++) {
            const aa = t * 5 + q * (TAU / 4);
            put(g, Math.round(px + Math.cos(aa) * 2), Math.round(py + Math.sin(aa) * 2), q & 1 ? CA[3] : CREAM[3]);
            put(g, Math.round(px + Math.cos(aa) * 3), Math.round(py + Math.sin(aa) * 3), q & 1 ? CA[2] : BULB[1]);
          }
          put(g, px, py, BULB[2]);
        }

        const drag = g.input.down && g.input.inside;
        const gx = drag ? (flip ? 1 - g.input.x : g.input.x) * n : n / 2;
        const gy = drag ? g.input.y * n : 22;
        let aimJ = -1;
        if (drag) {
          let bd = 1e9;
          posts.forEach((p, q) => { const dd = Math.abs(p.x - gx); if (dd < bd) { bd = dd; aimJ = q; } });
        }

        const list = throws(t);
        const downAt = posts.map(() => -99), wobAt = posts.map(() => -99);
        for (const th of list) {
          const hit = th.s + WIND + FLY; th.hitT = hit;
          if (hit > t) continue;
          const isDown = hit - downAt[th.j] < DOWN;
          th.res = isDown ? 0 : th.kind;
          if (th.res === 2) downAt[th.j] = hit; else if (th.res === 1) wobAt[th.j] = hit;
        }

        // Coconuts (with anticipation shiver when aimed at during drag!)
        posts.forEach((p, j) => {
          const a = t - downAt[j], cx = p.x + 1, cy = p.top - 3.2, isG = j === goldIdx;
          if (a < DOWN) {
            if (a < 0.25) nutAt(cx + a * 6, cy - a * 6, isG);
            else if (a < 0.7) { const u = (a - 0.25) / 0.45; nutAt(cx + 2 + u * 2, cy - 1.5 + u * u * (PIT + 1 - cy), isG); }
            else nutAt(cx + 4, PIT + 1.5, isG);
            if (a > DOWN - 0.35) nutAt(cx, cy - (DOWN - a) * 20, isG);
          } else {
            const w = t - wobAt[j];
            let wob = w < 1 ? Math.round(Math.sin(w * 28) * 1.4 * (1 - w)) : 0;
            if (j === aimJ) wob += (Math.floor(t * 16) & 1) ? 1 : -1;
            nutAt(cx + wob, cy - (w < 0.3 && wob ? 1 : 0), isG);
          }
        });

        // Canopy bulbs using precomputed halos
        for (let q = 0; q < bulbs.length; q++) {
          const x = bulbs[q], pul = 0.75 + 0.25 * Math.sin(t * 2.4 + q * 1.3);
          shineAdd(d, bulbHalos[q], BULB[0], (day ? 0.14 : 0.32) * pul);
          rect(g, x, SCAL, 2, 2, BULB[1]); put(g, x, SCAL, BULB[2]);
          if ((!day || night) && pul > 0.8) put(g, x + 1, SCAL + 1, BULB[2]);
          put(g, x, SCAL - 1, INK); put(g, x + 1, SCAL - 1, INK);
        }

        // Ball bucket
        rect(g, BKX, CNT - 4, 10, 4, WOOD[1]); rect(g, BKX, CNT - 4, 10, 1, WOOD[3]); rect(g, BKX + 1, CNT - 1, 8, 1, WOOD[0]);
        for (const [bx, by] of bucketBalls) K.ell(g, BKX + bx + 1, CNT - 5 + by, 1.6, 1.6, (x, y, nx, ny) => (nx + ny < -0.5 ? BALL[3] : nx + ny > 0.6 ? BALL[1] : BALL[2]));

        // Flying balls with crisp motion trail & big golden impact star-burst!
        let arm = null;
        for (const th of list) {
          const a = t - th.s; if (a < 0 || a > WIND + FLY + 1.3) continue;
          arm = { a, th };
          if (a > WIND && a < WIND + FLY + 1.1) {
            const p = posts[th.j], tx = p.x + 1, ty = p.top - 3.5, u = (a - WIND) / FLY;
            let bx, by, r = 2.0;
            if (u <= 1) {
              bx = RX + (tx - RX) * u; by = RY + (ty - RY) * u - Math.sin(u * Math.PI) * 7.5; r = 2.1 - u * 0.35;
              // Motion arc trail dots so the ball reads unmistakably!
              for (let tr = 1; tr <= 2; tr++) {
                const u2 = Math.max(0, u - tr * 0.12);
                const tx2 = RX + (tx - RX) * u2, ty2 = RY + (ty - RY) * u2 - Math.sin(u2 * Math.PI) * 7.5;
                putAdd(d, n, tx2, ty2, th.power ? GNUT[4] : BULB[1], 0.55 - tr * 0.18);
              }
            } else {
              const v = (a - WIND - FLY) / 1.1, hit = th.res > 0;
              bx = tx + (hit ? -3 : 2) * Math.min(1, v * 3);
              by = ty + (hit ? -2 : 0) + (PIT + 1 - ty) * Math.min(1, v * v * 3);
              r = 1.6;
              if (!hit && v < 0.25) for (let q = -2; q <= 2; q++) put(g, Math.round(tx + 2 + q), Math.round(ty + 4 - Math.abs(q)), CU[3]);
            }
            const B2 = th.power ? GNUT : BALL;
            K.ell(g, bx, by, r, r, (x, y, nx, ny) => (nx + ny < -0.5 ? B2[3] : nx + ny > 0.6 ? B2[1] : B2[2]));
            if (u > 0.92 && u < 1.32 && th.res > 0) {
              const sx = Math.round(tx), sy = Math.round(ty) - 1;
              for (const [ox, oy] of [[-4, -2], [4, -2], [-3, 2], [3, 2], [0, -5], [-5, 0], [5, 0]]) {
                put(g, sx + ox, sy + oy, BULB[2]);
                put(g, sx + Math.sign(ox) * Math.max(0, Math.abs(ox) - 1), sy + Math.sign(oy) * Math.max(0, Math.abs(oy) - 1), th.j === goldIdx || th.power ? GNUT[3] : BULB[1]);
              }
            }
          }
        }

        // Aiming crosshair & charged arm when holding & dragging!
        let hx0 = HX, hy0 = HY, holding = true, powerArm = false;
        if (drag) {
          const dir = flip ? -1 : 1;
          hx0 = HX + dir * 5 + (gx - n / 2) * 0.12;
          hy0 = HY + 2.5 + Math.sin(t * 14) * 0.8;
          holding = true; powerArm = true;
          const rx = Math.round(gx), ry = Math.round(gy);
          for (let q = -4; q <= 4; q++) if (Math.abs(q) > 1) { put(g, rx + q, ry, BULB[2]); put(g, rx, ry + q, BULB[2]); }
          putAdd(d, n, rx, ry, GNUT[3], 0.7);
          put(g, rx - 2, ry - 2, GNUT[3]); put(g, rx + 2, ry - 2, GNUT[3]); put(g, rx - 2, ry + 2, GNUT[3]); put(g, rx + 2, ry + 2, GNUT[3]);
        } else if (arm) {
          const a = arm.a, dir = flip ? -1 : 1;
          powerArm = arm.th.power;
          if (a < WIND) { const u = a / WIND; hx0 = HX + dir * 6 * Math.sin((u * Math.PI) / 2); hy0 = HY + 3 * Math.sin((u * Math.PI) / 2); }
          else if (a < WIND + 0.15) { const u = (a - WIND) / 0.15; hx0 = HX + dir * 6 + (RX - HX - dir * 6) * u; hy0 = HY + 3 + (RY - HY - 3) * u; holding = u < 0.6; }
          else if (a < WIND + 0.5) { hx0 = RX - dir * 1; hy0 = RY + 3; holding = false; }
          else { const u = Math.min(1, (a - WIND - 0.5) / 0.6); hx0 = RX + (HX - RX) * u; hy0 = RY + 3 + (HY - RY - 3) * u; holding = u > 0.85; }
        }
        drawArm(hx0, hy0, holding, powerArm);

        // ---- Extra Bunting visual diversity trait (Coconut Shy)
        if (buntK === 'Star Flags') {
          for (let x = 4; x < n - 4; x += 5) {
            const by2 = CUR0 + Math.round(Math.sin((x - 4) / (n - 8) * Math.PI) * 2);
            const fc = ((x / 5 | 0) & 1) ? CA[3] : GNUT[3];
            rect(g, x, by2, 3, 2, fc); put(g, x + 1, by2 + 2, fc);
          }
        } else if (buntK === 'Fair Lanterns') {
          for (const lx of [5, n - 6]) {
            rect(g, lx - 1, CUR0 + 2, 3, 4, hx('#e03c44')); rect(g, lx, CUR0 + 3, 1, 2, BULB[2]);
            putAdd(d, n, lx, CUR0 + 3, hx('#ff9044'), 0.45);
          }
        } else if (buntK === 'Prize Bell') {
          const jing = Math.round(Math.sin(t * 14) * (posts.some((_, j) => (t - downAt[j]) < 0.6) ? 1 : 0));
          const bx2 = (n >> 1) + jing;
          rect(g, bx2 - 1, CUR0 + 1, 3, 3, GNUT[3]); rect(g, bx2 - 2, CUR0 + 4, 5, 1, GNUT[4]); put(g, bx2, CUR0 + 5, GNUT[2]);
        } else if (buntK === 'Side Rosettes') {
          for (const rx of [1, n - 2]) {
            rect(g, rx - 1, 23, 3, 3, hx('#d82e3c')); put(g, rx, 24, GNUT[4]);
            put(g, rx - 1, 26, hx('#b0202c')); put(g, rx + 1, 26, hx('#b0202c'));
          }
        }

        // ---- Rare Find visual art (Coconut Shy)
        if (rf.tier === 1) {
          // Rare · Golden Ball: gleaming gold glints on the bucket of golden balls!
          const gbx = BKX + 2 + ((Math.floor(t * 6) % 3) * 2), gby = CNT - 6;
          put(g, gbx, gby, hx('#fffbe6')); putAdd(d, n, gbx, gby, hx('#ffd64a'), 0.5);
        } else if (rf.tier === 2) {
          // Secret · Cheeky Monkey: mischievous brown monkey peeking over the left upright, clapping on topples!
          const mx = flip ? n - 6 : 5, toppled = posts.some((_, j) => (t - downAt[j]) < 1.2);
          const my = 15 - (toppled ? Math.round(Math.abs(Math.sin(t * 12)) * 2) : 0);
          K.ell(g, mx, my, 2.5, 2.3, (x, y, nx, ny) => (ny > 0 ? hx('#d8a878') : hx('#6e4020')));
          put(g, mx - 3, my, hx('#c89264')); put(g, mx + 3, my, hx('#c89264'));
          put(g, mx - 1, my - 1, INK); put(g, mx + 1, my - 1, INK);
          put(g, mx, my + 1, hx('#422414'));
          if (toppled) { put(g, mx - 2, my + 2, hx('#c89264')); put(g, mx + 2, my + 2, hx('#c89264')); }
        }
        if (flip) flipRows(d, n);
      };
    },
  });
})();

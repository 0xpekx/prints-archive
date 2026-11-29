// Daily issue: from collections-replacements/lab/public/js/p60-journeys.js (server/tools/import-daily-issue.mjs), its counted pieces only
// Lab family · Journeys: travelling somewhere, as chunky pixel art: the view from a train, paper planes in flight, a
// cable car over a valley. Each piece has one light (the sun or the moon outside, a lamp inside, or its legendary
// world's light) and everything in it is lit by that.
(function () {
  'use strict';
  const Math = window.Math;
  const P = window.Proto, U = P.U, X = U.X, K = U.K4;
  const add = def => P.addPixel(Object.assign({ set: 4, fam: 'Journeys' }, def));
  const T = (g, k, v) => (g.trait ? g.trait(k, v) : v);
  const { mixPk: mix, shade, put, line, rect } = X;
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

  // Vertical gradient through a ramp, dithered only between neighbouring steps.
  function grad(L, y0, y1, ramp, x0 = 0, x1 = L.n, dith = true) {
    const { n, d } = L, k = ramp.length - 1, span = Math.max(1, y1 - y0);
    for (let y = Math.max(0, y0); y < Math.min(n, y1); y++) {
      const v = (y - y0 + 0.5) / span * (k + 1) - 0.5, b = Math.floor(v), f = v - b;
      const row = y * n;
      for (let x = Math.max(0, x0); x < Math.min(n, x1); x++) {
        d[row + x] = ramp[clamp(dith && f > 0.7 && (f - 0.7) / 0.3 > X.dith4(x, y) ? b + 1 : b, 0, k)];
      }
    }
  }
  // Smooth 1D value noise in 0..1.
  const noise1 = (x, s) => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f), a = K.hash(i, 17, s), b = K.hash(i + 1, 17, s); return a + (b - a) * u; };
  const smooth = v => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };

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

  // Fast stepped halo using squared distance (no Math.hypot per pixel).
  function fastGlow(g, cx, cy, r, col, steps = 4, a = 0.5) {
    const { n, d } = g, r2 = r * r, invR2 = 1 / Math.max(0.01, r2);
    const y0 = Math.max(0, Math.floor(cy - r)), y1 = Math.min(n - 1, Math.ceil(cy + r));
    const x0 = Math.max(0, Math.floor(cx - r)), x1 = Math.min(n - 1, Math.ceil(cx + r));
    const cr = col & 255, cg = col >> 8 & 255, cb = col >> 16 & 255;
    for (let y = y0; y <= y1; y++) {
      const dy = y + 0.5 - cy, dy2 = dy * dy, row = y * n;
      for (let x = x0; x <= x1; x++) {
        const dx = x + 0.5 - cx, d2 = dx * dx + dy2;
        if (d2 >= r2) continue;
        const k = (Math.ceil((1 - d2 * invR2) * steps) / steps) * a;
        const i = row + x, v = d[i], vr = v & 255, vg = v >> 8 & 255, vb = v >> 16 & 255;
        d[i] = (255 << 24 | ((vb + (cb - vb) * k) & 255) << 16 | ((vg + (cg - vg) * k) & 255) << 8 | ((vr + (cr - vr) * k) & 255)) >>> 0;
      }
    }
  }

  // Crisp 1-cell circle ring for pings, ripples, wind halos.
  function ring(g, cx, cy, r, col, aspect = 1) {
    if (r < 0.6) return;
    const steps = Math.max(12, Math.round(r * 7));
    for (let i = 0; i < steps; i++) {
      const a = i / steps * TAU;
      put(g, cx + Math.cos(a) * r, cy + Math.sin(a) * r * aspect, col);
    }
  }

  // ================================================================
  // 1. TRAIN WINDOW
  // ================================================================
  const TRAIN_TIMES = {
    Golden: { sky: pal(['#3a3a78', '#5a4888', '#8a5a8a', '#c47478', '#ec9a6c', '#fac282']), sun: hx('#fff4cc'), glow: hx('#ffb460'), sunY: 0.82, sunX: 0.7, amb: hx('#3c3466'), key: hx('#ffae6a'), lit: 0.72, stars: 0 },
    Morning: { sky: pal(['#3f70bc', '#5284ca', '#6c9cd6', '#8cb4e0', '#b0cce8', '#d4e4ee']), sun: hx('#fffbea'), glow: hx('#fff0c4'), sunY: 0.58, sunX: 0.74, amb: hx('#4a6898'), key: hx('#fff0cc'), lit: 1, stars: 0 },
    Dawn: { sky: pal(['#262b5c', '#453b74', '#7a5286', '#bc728a', '#e89d8a', '#f8cca4']), sun: hx('#fff2d2'), glow: hx('#ffb68a'), sunY: 0.86, sunX: 0.34, amb: hx('#342e5c'), key: hx('#ffbc92'), lit: 0.65, stars: 8 },
    Night: { sky: pal(['#0b0d28', '#111536', '#181e44', '#202a52', '#2a3762', '#36456e']), sun: hx('#f2eed6'), glow: hx('#8a98cc'), sunY: 0.56, sunX: 0.28, amb: hx('#1a2046'), key: hx('#ffc266'), lit: 0.32, stars: 26 },
    Aurora: { sky: pal(['#090d24', '#0f1636', '#152048', '#1c2b58', '#25396a', '#30497a']), sun: hx('#eaf4f8'), glow: hx('#66c8c0'), sunY: 0.45, sunX: 0.24, amb: hx('#162044'), key: hx('#78e0d4'), lit: 0.36, stars: 24, aurora: 1 },
  };
  const CARRIAGES = {
    Green: { wall: '#3e6a50', style: 'classic', trim: '#8a8e98' },
    Timber: { wall: '#784830', style: 'sleeper', trim: '#c8a054', drape: '#9e3844' },
    Maroon: { wall: '#7a3036', style: 'vintage', trim: '#b89860' },
    Navy: { wall: '#2e4676', style: 'express', trim: '#a0aab8' },
    Pullman: { wall: '#543e52', style: 'pullman', trim: '#d4b05c', drape: '#d8b468' },
  };
  const CUPS = ['#ece6d8', '#c8463a', '#3c6cb4', '#e6b43a', '#5a9a6a'];
  const HOUSE_WALLS = pal(['#e8dcc0', '#d8b47a', '#c46a4a', '#f0ece2', '#a8b8c0']);
  const HOUSE_ROOFS = pal(['#9a3e2e', '#5a4a5a', '#7a5a3a', '#3e4c62']);
  const FIELD_C = pal(['#5c9a44', '#76ac4a', '#a8a24a', '#d2b052', '#4a8248', '#8ab45a']);

  add({
    name: 'Train Window', countTraits: ["Carriage","Table","Rare Find"], seed: 1, sizes: [50], fps: 12,
    interactive: 'Tap window for a tunnel, station or bridge + steam puff; tap cup to clink it; hold & drag to throttle speed or warm the glass.',
    recipe: 'Looking out of a train window, a cup trembling on the little table as posts, bushes, villages and far ridges glide past in parallax. Fields, coast, mountains, snow or red canyon; morning, dawn, golden hour, starry night or aurora; classic, timber sleeper, maroon, navy express or Pullman dining carriage; plus rare Starlight Express, Submarine Rail and Ion Slipstream editions. In homage to the Lower Berth collection from Drop 03.',
    make(R, U, g) {
      const { n, d } = g;
      const leg = legOf(g, 'Train Window', ['Starlight Express', 'Submarine Rail', 'Ion Slipstream']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');

      const seed = R.int(1, 999);
      const land = wchoose(R, g, 'Fields', [['Fields', 30], ['Coast', 22], ['Mountains', 22], ['Snowy', 14], ['Canyon', 12]]);
      const time = wchoose(R, g, 'Golden', [['Golden', 30], ['Morning', 28], ['Dawn', 16], ['Night', 16], ['Aurora', 10]]);
      const wRoll = wpick(R, [['Clear', 46], ['Clouds', 24], ['Rain', 16], ['Snow', 8], ['Blossom', 6]]);
      const weather = g.home ? 'Clear' : wRoll === 'Rain' && land === 'Snowy' ? 'Snow' : (wRoll === 'Snow' && land === 'Canyon' ? 'Clear' : wRoll);
      const carriage = wchoose(R, g, 'Green', [['Green', 26], ['Timber', 22], ['Maroon', 20], ['Navy', 18], ['Pullman', 14]]);
      const tableItem = wchoose(R, g, 'Ticket', [['Ticket', 32], ['Book', 26], ['Apple', 18], ['Compass', 12], ['Bento', 12]]);
      const cupPick = g.home ? CUPS[0] : R.pick(CUPS);
      const cupX0 = g.home ? 31 : R.pick([14, 18, 31, 35]);
      const itemX0 = cupX0 < 25 ? R.int(30, 36) : R.int(11, 17);
      const woodPick = R.pick(['#9a6a3c', '#b08a5a', '#7a5a44']);
      const bookPick = R.pick(['#3a5a9a', '#9a3a3a', '#d8a83a', '#4a7a4a']);
      const initScroll = R.range(0, 4000);
      const autoFirst = R.range(14, 22);
      const autoType0 = R.bool() ? 'tunnel' : 'station';
      const greyCloud = R.bool(0.3);
      const sunFrac = g.home ? 0.7 : R.range(0.16, 0.84);

      const rf = !leg ? rareOf(g, 'Train Window', 'Golden Pocket Watch', 'Window Cat') : { tier: 0, label: 'None', R: null };
      if (!leg) {
        T(g, 'Land', land);
        T(g, 'Time', time);
        T(g, 'Carriage', carriage);
        T(g, 'Weather', weather);
        T(g, 'Table', tableItem);
        T(g, 'Rare Find', rf.label);
      }
      const rfCatGinger = rf.tier === 2 ? rf.R.bool() : false;

      // ---- LEGENDARY EDITIONS ----
      if (leg) {
        const LR = leg.R, lseed = LR.int(1, 999);
        const VX0 = 4, VX1 = 46, VY0 = 3, VY1 = 34;
        const cupX = LR.pick([15, 31]), itemX = cupX < 25 ? 32 : 12;
        const Lc = K.layer(n);
        let scroll = LR.range(0, 2000), lastT = 0, speed = 28;
        let clinkT = -9, tapCnt = 0;
        const puffs = []; // { x, y, vx, vy, born, col }

        // ============================================================
        // LEGENDARY 0: STARLIGHT EXPRESS
        // ============================================================
        if (leg.id === 0) {
          const nebName = wpick(LR, [['Amethyst', 38], ['Sapphire', 34], ['Solar Flare', 28]]);
          const celName = wpick(LR, [['Ringed Planet', 42], ['Twin Moons', 32], ['Comet Tail', 26]]);
          const frmName = wpick(LR, [['Brass Arch', 55], ['Velvet Oval', 45]]);
          T(g, 'Nebula', nebName); T(g, 'Celestial', celName); T(g, 'Window', frmName);

          const NEBS = {
            Amethyst: { sky: pal(['#08071b', '#120d2e', '#1e1446', '#331d60', '#4f2872']), neb: pal(['#7a3492', '#c052a8', '#f294b4', '#ffd894']), star: hx('#f8e8c8'), amb: hx('#1a1238'), key: hx('#ffd07a') },
            Sapphire: { sky: pal(['#060b1e', '#0b1634', '#11244e', '#1a366a', '#244b84']), neb: pal(['#2c6ea4', '#46a4c8', '#8ce0ec', '#e4f6ff']), star: hx('#e8f6ff'), amb: hx('#122042'), key: hx('#a8e8ff') },
            'Solar Flare': { sky: pal(['#120816', '#240f24', '#3c1830', '#5e2438', '#86383e']), neb: pal(['#b84838', '#e47c44', '#f8b85c', '#fff0b0']), star: hx('#fff2cc'), amb: hx('#281428'), key: hx('#ffc46a') },
          };
          const NB = NEBS[nebName], ink = shade(NB.amb, 0.42), brass = K.tones(hx('#c89a4a')), velvet = K.tones(hx(nebName === 'Sapphire' ? '#1c2c52' : '#3a1c42'));
          const oval = frmName === 'Velvet Oval';
          const inWin = (x, y) => {
            if (x < VX0 || x >= VX1 || y < VY0 || y >= VY1) return false;
            if (oval) {
              const dx = (x + 0.5 - 25) / 21, dy = (y + 0.5 - 18.5) / 15.5;
              return dx * dx + dy * dy <= 1;
            }
            const cx = x < VX0 + 5 ? VX0 + 5 : x >= VX1 - 5 ? VX1 - 6 : x;
            const cy = y < VY0 + 6 ? VY0 + 6 : y >= VY1 - 3 ? VY1 - 4 : y;
            return (x - cx) * (x - cx) + (y - cy) * (y - cy) <= (y < VY0 + 6 ? 26 : 10);
          };

          // Precompute cosmic backdrop (sky + drifting nebula cloud band + stars)
          const bg = K.layer(n);
          grad(bg, VY0, VY1, NB.sky, 0, n, false);
          for (let y = VY0; y < VY1; y++) for (let x = VX0; x < VX1; x++) {
            const band = Math.sin(x * 0.14 + lseed) * 4.5 + 17 - y;
            const d0 = Math.abs(band) / 8 + (noise1(x * 0.22 + y * 0.13, lseed) - 0.5) * 0.9;
            if (d0 < 0.95) {
              const idx = clamp(Math.floor((1 - d0) * 4), 0, 3);
              bg.d[y * n + x] = mix(bg.d[y * n + x], NB.neb[idx], 0.55);
            }
          }
          for (let k = 0; k < 46; k++) {
            const sx = VX0 + 1 + K.hash(k, 1, lseed) * (VX1 - VX0 - 2);
            const sy = VY0 + 1 + K.hash(k, 2, lseed) * (VY1 - VY0 - 2);
            put(bg, sx, sy, K.hash(k, 3, lseed) > 0.78 ? NB.star : mix(NB.sky[3], NB.star, 0.55));
          }

          // Precompute observatory carriage overlay
          const cab = K.layer(n);
          const wood = K.tones(hx('#6a3c28'));
          for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
            if (inWin(x, y)) continue;
            let c = y < 10 ? velvet[3] : y > 40 ? velvet[0] : velvet[2];
            if ((x & 3) === 0 && y < 36) c = mix(c, velvet[1], 0.45);
            if (y >= 44 && y <= 48 && x >= 10 && x < 40) c = (x & 1) ? brass[1] : brass[0];
            cab.d[y * n + x] = c;
          }
          for (let y = VY0 - 2; y < VY1 + 2; y++) for (let x = VX0 - 2; x < VX1 + 2; x++) {
            if (x < 0 || y < 0 || x >= n || y >= n || inWin(x, y)) continue;
            let near = 9;
            for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (inWin(x + dx, y + dy)) near = Math.min(near, Math.max(Math.abs(dx), Math.abs(dy)));
            if (near === 1) cab.d[y * n + x] = ink;
            else if (near === 2) cab.d[y * n + x] = y >= VY1 ? brass[4] : y < VY0 + 2 ? brass[3] : brass[2];
          }
          // Brass astrolabe rivets at corners
          for (const [rx, ry] of [[3, 3], [46, 3], [3, 34], [46, 34]]) put(cab, rx, ry, brass[4]);
          // Rich mahogany table with brass rail
          rect(cab, 6, 36, 38, 5, wood[2]); rect(cab, 6, 36, 38, 1, wood[4]); rect(cab, 6, 40, 38, 1, ink);
          rect(cab, 6, 38, 38, 1, brass[3]);
          rect(cab, 5, 36, 1, 6, ink); rect(cab, 44, 36, 1, 6, ink);
          const cabD = cab.d;
          const cupT = K.tones(hx(nebName === 'Sapphire' ? '#d8e8f8' : '#f4e4c8'));
          const meteors = [];
          let warpUntil = -5;

          return (t) => {
            const dt = Math.min(0.2, t - lastT); lastT = t;
            const held = g.input.down && g.input.inside;
            const pxIn = g.input.x * n, pyIn = g.input.y * n;
            for (const tp of g.input.taps()) {
              tapCnt++;
              const tx = tp.x * n, ty = tp.y * n;
              if (ty > 31) {
                clinkT = t;
                for (let k = 0; k < 6; k++) puffs.push({ x: cupX + (K.hash(tapCnt, k, lseed) - 0.5) * 4, y: 28, vx: (K.hash(tapCnt, k + 9, lseed) - 0.5) * 6, vy: -8 - K.hash(tapCnt, k + 15, lseed) * 6, born: t, col: NB.key });
              } else {
                meteors.push({ x: tx + 10, y: Math.max(VY0 + 1, ty - 5), vx: -34, vy: 11, born: t });
                if ((tapCnt % 3) === 0) warpUntil = t + 1.8;
              }
            }
            const warp = t < warpUntil;
            const targetSp = warp ? 78 : held ? 14 + (pxIn / n) * 42 : 28;
            speed += (targetSp - speed) * Math.min(1, dt * 4);
            scroll += speed * dt;

            d.set(bg.d);
            // Parallax starfield drifting fast
            for (let k = 0; k < 28; k++) {
              const sp = 0.25 + (k % 3) * 0.35;
              const sx = VX0 + (((K.hash(k, 8, lseed) * 60 - scroll * sp) % 44 + 44) % 44);
              const sy = VY0 + 1 + K.hash(k, 9, lseed) * 28;
              const sc = (k & 1) ? NB.star : NB.neb[3];
              put(g, sx, sy, sc);
              if (warp) { put(g, sx + 1, sy, NB.neb[2]); put(g, sx + 2, sy, NB.neb[1]); put(g, sx + 3, sy, NB.neb[0]); }
            }
            // Celestial hero object in slow parallax
            const cx0 = VX0 + 10 + (((24 - scroll * 0.04) % 48 + 48) % 48) - 8;
            if (celName === 'Ringed Planet') {
              const py0 = 14;
              fastGlow(g, cx0, py0, 9, NB.neb[2], 3, 0.32);
              K.ell(g, cx0, py0, 4.6, 4.6, (x, y, nx, ny) => nx - ny * 0.5 > 0.35 ? NB.neb[3] : nx - ny * 0.5 > -0.25 ? NB.neb[2] : NB.neb[0]);
              for (let a = -8; a <= 8; a++) {
                const rx = cx0 + a, ry = py0 + a * 0.32 + 1.1;
                if (Math.abs(a) > 3 || ry > py0 + 0.5) put(g, rx, ry, Math.abs(a) > 5 ? NB.key : WHITE);
              }
            } else if (celName === 'Twin Moons') {
              fastGlow(g, cx0, 12, 8, NB.key, 3, 0.35);
              K.ell(g, cx0, 12, 3.6, 3.6, NB.star);
              K.ell(g, cx0 + 1.2, 11.2, 3.0, 3.0, NB.sky[1]);
              K.ell(g, cx0 + 9, 17, 2.2, 2.2, NB.neb[3]);
            } else {
              // Comet Tail
              const hx0 = cx0 - 4, hy0 = 12;
              for (let j = 0; j < 14; j++) {
                const yy = hy0 - j * 0.35;
                put(g, hx0 + j, yy, NB.neb[clamp(3 - (j >> 2), 0, 3)]);
                if (j < 9) put(g, hx0 + j, yy + 1, NB.neb[1]);
              }
              fastGlow(g, hx0, hy0, 6, WHITE, 3, 0.45);
              K.ell(g, hx0, hy0, 2.1, 2.1, WHITE);
            }

            // Golden starlight viaduct arches & glowing lamps flashing past near the sill
            const VP = 22, vk0 = Math.floor((scroll - 4) / VP);
            for (let x = VX0; x < VX1; x++) {
              const wx = x + scroll;
              d[32 * n + x] = brass[2]; d[33 * n + x] = brass[1];
              if ((Math.floor(wx) & 3) === 0) d[31 * n + x] = NB.key;
            }
            for (let k = vk0; k < vk0 + 4; k++) {
              const px = Math.round(k * VP + 6 - scroll);
              if (px < VX0 - 4 || px > VX1 + 4) continue;
              rect(g, px, 24, 2, 10, brass[1]);
              put(g, px, 23, NB.key); put(g, px + 1, 23, WHITE);
              fastGlow(g, px + 0.5, 23, 3.5, NB.key, 2, 0.35);
            }

            // Meteors (ambient + tapped)
            if (Math.floor(t * 0.4) !== Math.floor((t - dt) * 0.4)) {
              const mk = Math.floor(t * 0.4);
              meteors.push({ x: VX1 - 2, y: VY0 + 3 + K.hash(mk, 4, lseed) * 14, vx: -28, vy: 8, born: t });
            }
            for (let i = meteors.length - 1; i >= 0; i--) {
              const m = meteors[i], age = t - m.born;
              if (age > 1.2) { meteors.splice(i, 1); continue; }
              const mx = m.x + m.vx * age, my = m.y + m.vy * age;
              for (let j = 0; j < 6; j++) put(g, mx - m.vx * j * 0.03, my - m.vy * j * 0.03, j === 0 ? WHITE : j < 3 ? NB.key : NB.neb[2]);
            }

            // Hold/drag constellation shimmer in the window
            if (held && pyIn < 35) {
              fastGlow(g, pxIn, pyIn, 6, NB.key, 3, 0.4);
              ring(g, pxIn, pyIn, 2.5 + (t * 6) % 3, NB.star);
            }

            // Blit observatory carriage
            for (let i = 0; i < n * n; i++) if (cabD[i]) d[i] = cabD[i];

            // Glowing porcelain teacup with rising stardust motes
            const jig = ((scroll % 36) < speed * dt + 0.05) || (t - clinkT < 0.25) ? 1 : 0;
            const cy1 = 36 - jig, cy0 = cy1 - 6;
            K.ell(Lc, cupX + 0.5, cy1 + 0.2, 5.4, 1.3, brass[3]);
            K.lathe(Lc, cupX + 0.5, cy0, cy1, v => 3.5 - v * 0.55, cupT, -0.5);
            const hs = cupX < 25 ? -1 : 1, hxp = hs > 0 ? cupX + 4 : cupX - 4;
            put(Lc, hxp, cy0 + 1, brass[3]); put(Lc, hxp + hs, cy0 + 2, brass[3]); put(Lc, hxp, cy0 + 3, brass[3]);
            commitBox(g, Lc, cupX - 6, cy0 - 2, cupX + 7, cy1 + 3, ink);
            rect(g, cupX - 2, cy0 - 1, 6, 1, NB.neb[2]); put(g, cupX + ((Math.floor(t * 6)) % 3) - 1, cy0 - 1, WHITE);
            for (let k = 0; k < 6; k++) {
              const sy = cy0 - 3 - ((t * 5 + k * 2.1) % 10);
              const sx = cupX + 0.5 + Math.sin(sy * 0.6 + k * 2 + t * 2) * 2.2;
              put(g, sx, sy, (k & 1) ? NB.key : WHITE);
            }
            // Brass astrolabe compass on table
            K.ell(g, itemX + 2, 36.2, 2.8, 1.8, brass[3]); K.ell(g, itemX + 2, 36.2, 1.8, 1.1, NB.sky[2]); put(g, itemX + 2, 36, NB.key);
            // Tap puffs
            for (let i = puffs.length - 1; i >= 0; i--) {
              const pf = puffs[i], age = t - pf.born;
              if (age > 0.9) { puffs.splice(i, 1); continue; }
              put(g, pf.x + pf.vx * age, pf.y + pf.vy * age, age < 0.35 ? WHITE : pf.col);
            }
          };
        }

        // ============================================================
        // LEGENDARY 1: SUBMARINE RAIL
        // ============================================================
        if (leg.id === 1) {
          const reefName = wpick(LR, [['Abyssal Glow', 38], ['Sunlit Shallows', 34], ['Volcanic Vent', 28]]);
          const wildName = wpick(LR, [['Jellyfish', 38], ['Manta Ray', 32], ['Fish School', 30]]);
          const hullName = wpick(LR, [['Riveted Brass', 55], ['Deep Steel', 45]]);
          T(g, 'Reef', reefName); T(g, 'Wildlife', wildName); T(g, 'Hull', hullName);

          const REEFS = {
            'Abyssal Glow': { wat: pal(['#071228', '#0c1e3e', '#122e56', '#19406e', '#225484']), glow: hx('#5ce6f2'), accent: hx('#f272a8'), sand: hx('#1c3658'), amb: hx('#0e2040') },
            'Sunlit Shallows': { wat: pal(['#165c82', '#1d7698', '#2894b0', '#44b4c6', '#7ad4dc']), glow: hx('#fff2b2'), accent: hx('#f0785a'), sand: hx('#c4b482'), amb: hx('#1a5274') },
            'Volcanic Vent': { wat: pal(['#120e24', '#1d1838', '#2b244e', '#40305c', '#5e3c5a']), glow: hx('#ff9c4a'), accent: hx('#ffd068'), sand: hx('#3a2a38'), amb: hx('#1c1632') },
          };
          const RF = REEFS[reefName], ink = shade(RF.amb, 0.38);
          const hullT = K.tones(hx(hullName === 'Riveted Brass' ? '#8c6234' : '#3a5264'));
          const trimT = K.tones(hx(hullName === 'Riveted Brass' ? '#d4a652' : '#9ab0be'));
          const inPort = (x, y) => {
            const dx = (x + 0.5 - 25) / 19.5, dy = (y + 0.5 - 18.5) / 14.5;
            return dx * dx + dy * dy <= 1;
          };

          const bg = K.layer(n);
          grad(bg, VY0, VY1, RF.wat, 0, n, false);
          if (reefName === 'Sunlit Shallows') {
            for (let r = 0; r < 4; r++) {
              const rx0 = 10 + r * 9;
              for (let y = VY0; y < VY1; y++) {
                const xx = Math.round(rx0 + (y - VY0) * 0.45);
                if (xx >= VX0 && xx < VX1) bg.d[y * n + xx] = mix(bg.d[y * n + xx], RF.glow, 0.25);
              }
            }
          }
          // Precompute bathysphere bulkhead & bolted porthole
          const cab = K.layer(n);
          for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
            if (inPort(x, y)) continue;
            let c = y < 12 ? hullT[3] : y > 40 ? hullT[0] : hullT[2];
            if (y === 44 || y === 47) c = hullT[0];
            cab.d[y * n + x] = c;
          }
          for (let y = 1; y < 37; y++) for (let x = 2; x < 48; x++) {
            if (inPort(x, y)) continue;
            const dx = (x + 0.5 - 25) / 19.5, dy = (y + 0.5 - 18.5) / 14.5, rr = dx * dx + dy * dy;
            if (rr < 1.15) cab.d[y * n + x] = ink;
            else if (rr < 1.36) cab.d[y * n + x] = y < 19 ? trimT[3] : trimT[1];
            else if (rr < 1.44) cab.d[y * n + x] = ink;
          }
          // Porthole bolts around bezel
          for (let a = 0; a < 12; a++) {
            const ang = a / 12 * TAU;
            put(cab, 25 + Math.cos(ang) * 21.3, 18.5 + Math.sin(ang) * 16.0, trimT[4]);
          }
          // Pressure gauge top-left
          K.ell(cab, 5, 5, 3, 3, ink); K.ell(cab, 5, 5, 2, 2, hx('#efe6cc')); put(cab, 5, 4, hx('#d0463a')); put(cab, 6, 5, ink);
          // Bolted shelf table
          rect(cab, 7, 36, 36, 4, hullT[3]); rect(cab, 7, 36, 36, 1, trimT[3]); rect(cab, 7, 40, 36, 1, ink);
          put(cab, 9, 38, trimT[4]); put(cab, 40, 38, trimT[4]);
          const cabD = cab.d;
          const cupT = K.tones(hx('#d8e0e6'));
          const bubbles = [];
          for (let k = 0; k < 14; k++) bubbles.push({ x: VX0 + K.hash(k, 2, lseed) * 40, y: VY0 + K.hash(k, 3, lseed) * 28, sp: 4 + K.hash(k, 4, lseed) * 5 });

          return (t) => {
            const dt = Math.min(0.2, t - lastT); lastT = t;
            const held = g.input.down && g.input.inside;
            const pxIn = g.input.x * n, pyIn = g.input.y * n;
            for (const tp of g.input.taps()) {
              tapCnt++;
              const tx = tp.x * n, ty = tp.y * n;
              if (ty > 31) clinkT = t;
              for (let k = 0; k < 6; k++) bubbles.push({ x: clamp(tx + (K.hash(tapCnt, k, lseed) - 0.5) * 6, VX0 + 1, VX1 - 2), y: clamp(ty, VY0 + 2, VY1 - 2), sp: 7 + K.hash(tapCnt, k + 5, lseed) * 6, extra: true });
              if (bubbles.length > 34) bubbles.splice(14, bubbles.length - 34);
            }
            const targetSp = held ? 10 + (pxIn / n) * 30 : 20;
            speed += (targetSp - speed) * Math.min(1, dt * 3);
            scroll += speed * dt;

            d.set(bg.d);
            // Far coral/rock ridges + seabed
            const fs = scroll * 0.14 + lseed * 3;
            const sandT = K.tones(RF.sand);
            for (let x = VX0; x < VX1; x++) {
              const h = 4 + 5 * noise1((x + fs) / 7, lseed);
              const top = Math.round(31 - h);
              for (let y = top; y < VY1; y++) d[y * n + x] = y === top ? sandT[3] : y < top + 3 ? sandT[2] : sandT[1];
            }
            // Swaying kelp fronds + glowing coral fans
            const ks = scroll * 0.55;
            const k0 = Math.floor((ks - 4) / 7);
            for (let k = k0; k < k0 + 9; k++) {
              const sx = Math.round(k * 7 + 3 - ks);
              if (sx < VX0 - 2 || sx > VX1 + 2) continue;
              const isCoral = K.hash(k, 11, lseed) < 0.42;
              const kh = 5 + Math.floor(K.hash(k, 12, lseed) * 6);
              if (isCoral) {
                for (let j = 0; j < kh; j++) {
                  const col = j > kh - 3 ? RF.accent : mix(RF.accent, RF.amb, 0.4);
                  put(g, sx, 32 - j, col);
                  if (j > 2 && (j & 1)) { put(g, sx - 1, 32 - j, col); put(g, sx + 1, 32 - j, col); }
                }
              } else {
                const kelpC = reefName === 'Volcanic Vent' ? hx('#6e5880') : hx('#2a7a78');
                for (let j = 0; j < kh; j++) {
                  const sw = Math.round(Math.sin(t * 2.2 + k + j * 0.5) * 1.1);
                  put(g, sx + sw, 32 - j, j > kh - 2 ? RF.glow : kelpC);
                }
              }
            }
            // Wildlife hero in mid-water
            if (wildName === 'Jellyfish') {
              for (let j = 0; j < 3; j++) {
                const jx = VX0 + (((K.hash(j, 20, lseed) * 44 - scroll * 0.22 + j * 14) % 44 + 44) % 44);
                const jy = 10 + j * 5 + Math.sin(t * 2.6 + j * 2) * 2.2;
                const bellC = reefName === 'Sunlit Shallows' ? hx('#e8789a') : RF.accent;
                fastGlow(g, jx, jy, 4.2, RF.glow, 2, 0.25);
                K.ell(g, jx, jy, 2.5, 1.5, (x, y, nx, ny) => ny > 0.35 ? 0 : ny < -0.2 ? mix(bellC, WHITE, 0.35) : bellC);
                put(g, jx - 1, jy - 1, WHITE);
                for (let tt = -1; tt <= 1; tt++) for (let l = 1; l <= 3; l++) put(g, jx + tt * 1.1 + Math.sin(t * 4 + l + j) * 0.5, jy + l, mix(bellC, RF.glow, 0.55));
              }
            } else if (wildName === 'Manta Ray') {
              const mx = VX0 + (((34 - scroll * 0.35) % 52 + 52) % 52) - 4;
              const my = 15 + Math.sin(t * 1.8) * 2.5;
              const flap = Math.sin(t * 4.5) * 1.8;
              K.ell(g, mx, my, 4.8, 1.8, mix(RF.wat[4], WHITE, 0.3));
              line(g, mx - 4, my, mx - 7, my + flap, RF.glow);
              line(g, mx + 4, my, mx + 7, my - flap * 0.6, RF.glow);
              line(g, mx + 3, my + 1, mx + 9, my + 2.5, RF.wat[3]);
            } else {
              // Shimmering fish school
              const fx0 = VX0 + (((40 - scroll * 0.4) % 52 + 52) % 52) - 4;
              for (let f = 0; f < 7; f++) {
                const fx = fx0 + (K.hash(f, 25, lseed) - 0.5) * 14;
                const fy = 12 + (K.hash(f, 26, lseed) - 0.5) * 10 + Math.sin(t * 3 + f) * 1.2;
                put(g, fx, fy, RF.glow); put(g, fx + 1, fy, RF.accent); put(g, fx + 2, fy, WHITE);
              }
            }
            // Passing tunnel glass-arch ribs
            const AR = 28, ak0 = Math.floor((scroll - 4) / AR);
            for (let k = ak0; k < ak0 + 3; k++) {
              const ax = Math.round(k * AR + 10 - scroll);
              if (ax < VX0 || ax >= VX1) continue;
              for (let y = VY0; y < VY1; y++) d[y * n + ax] = mix(d[y * n + ax], trimT[2], 0.35);
            }
            // Rising bubbles
            for (const b of bubbles) {
              b.y -= b.sp * dt;
              b.x -= speed * 0.12 * dt;
              if (b.y < VY0 + 1) { b.y = VY1 - 2; b.x = VX0 + ((b.x - VX0 + 44) % 40); }
              if (b.x < VX0) b.x += 40;
              put(g, b.x, b.y, WHITE); put(g, b.x + 1, b.y, RF.glow);
            }
            // Bathysphere searchlight beam on hold/drag
            if (held && pyIn < 35) {
              fastGlow(g, pxIn, pyIn, 8.5, RF.glow, 4, 0.48);
              ring(g, pxIn, pyIn, 3, WHITE);
            }

            // Blit bulkhead
            for (let i = 0; i < n * n; i++) if (cabD[i]) d[i] = cabD[i];

            // Glowing metal mug + warm gauge lamp
            const jig = (t - clinkT < 0.25) ? 1 : 0;
            const cy1 = 36 - jig, cy0 = cy1 - 6;
            K.lathe(Lc, cupX + 0.5, cy0, cy1, v => 3.4 - v * 0.4, cupT, -0.5);
            put(Lc, cupX + 4, cy0 + 1, trimT[3]); put(Lc, cupX + 5, cy0 + 2, trimT[3]); put(Lc, cupX + 4, cy0 + 3, trimT[3]);
            commitBox(g, Lc, cupX - 5, cy0 - 2, cupX + 7, cy1 + 2, ink);
            rect(g, cupX - 2, cy0 - 1, 6, 1, RF.glow);
            for (let j = 0; j < 5; j++) put(g, cupX + Math.sin(t * 2.5 + j) * 1.4, cy0 - 3 - j, mix(RF.glow, WHITE, 0.4));
            // Little brass lantern on table
            rect(g, itemX, 33, 4, 4, trimT[2]); rect(g, itemX + 1, 34, 2, 2, hx('#ffe28a'));
            fastGlow(g, itemX + 2, 35, 4, hx('#ffbe58'), 2, 0.35);
          };
        }

        // ============================================================
        // LEGENDARY 2: ION SLIPSTREAM (Futuristic · Anti-Grav Hover Tech)
        // ============================================================
        const skyName = wpick(LR, [['Orbital Dusk', 40], ['Hyper-Tunnel', 34], ['Cloud Deck', 26]]);
        const trafName = wpick(LR, [['Hover Pods', 38], ['Maglev Drones', 34], ['Cruiser Fleet', 28]]);
        const vpName = wpick(LR, [['Carbon Canopy', 55], ['Aero Titanium', 45]]);
        T(g, 'Skyway', skyName); T(g, 'Traffic', trafName); T(g, 'Viewport', vpName);

        const SKYS = {
          'Orbital Dusk': { sky: pal(['#090e26', '#101a3e', '#192b5a', '#26447a', '#3b649c']), ion: pal(['#12487c', '#1e82cc', '#44c8fa', '#9ceeff', '#ecfdff']), hull: pal(['#28344c', '#4c5e7c', '#889cb8', '#c6d6e8', '#f0f8ff']), spire: hx('#162448'), acc: hx('#ff6e48'), ink: hx('#080c1c') },
          'Hyper-Tunnel': { sky: pal(['#0b0d1e', '#141932', '#1e2646', '#2c385e', '#3c4e76']), ion: pal(['#104c84', '#1c88d4', '#44ccf8', '#a0f0ff', '#eaffff']), hull: pal(['#263046', '#465874', '#8094b2', '#c0d0e4', '#eef6ff']), spire: hx('#1c2440'), acc: hx('#ff9c3a'), ink: hx('#080a18') },
          'Cloud Deck': { sky: pal(['#12244a', '#1d3b6e', '#2d5894', '#487db8', '#78a8d8']), ion: pal(['#145290', '#2492de', '#54d4ff', '#b2f2ff', '#f0fdff']), hull: pal(['#2c3c54', '#506480', '#90a4be', '#cedee9', '#f4faff']), spire: hx('#244472'), acc: hx('#ff6488'), ink: hx('#0c162c') },
        };
        const SK = SKYS[skyName], ink = SK.ink;
        const inAero = (x, y) => {
          if (x < VX0 || x >= VX1 || y < VY0 || y >= VY1) return false;
          const dx = Math.min(x - VX0, VX1 - 1 - x), dy = Math.min(y - VY0, VY1 - 1 - y);
          return dx + dy >= 4;
        };

        // Precompute skyway backdrop
        const bg = K.layer(n);
        grad(bg, VY0, VY1, SK.sky, 0, n, false);
        if (skyName === 'Orbital Dusk') {
          for (let k = 0; k < 24; k++) {
            const sx = VX0 + 1 + K.hash(k, 1, lseed) * (VX1 - VX0 - 2);
            const sy = VY0 + 1 + K.hash(k, 2, lseed) * 14;
            put(bg, sx, sy, K.hash(k, 3, lseed) > 0.72 ? SK.ion[4] : SK.ion[2]);
          }
        } else if (skyName === 'Hyper-Tunnel') {
          for (let y = VY0 + 2; y < VY1 - 2; y += 5) {
            rect(bg, VX0, y, VX1 - VX0, 1, mix(SK.sky[3], SK.ion[1], 0.3));
          }
          rect(bg, VX0, 29, VX1 - VX0, 2, SK.ion[0]);
        } else {
          // High-altitude stratospheric cloud deck
          for (let x = VX0; x < VX1; x++) {
            const cy = 24 + Math.round(Math.sin(x * 0.25 + lseed) * 1.8 + Math.cos(x * 0.55) * 1.1);
            for (let y = cy; y < VY1; y++) bg.d[y * n + x] = y === cy ? SK.hull[4] : y < cy + 3 ? SK.hull[3] : SK.hull[2];
          }
        }

        // Precompute futuristic chamfered aerospace canopy & induction console
        const cab = K.layer(n);
        const wallT = vpName === 'Aero Titanium'
          ? pal(['#384862', '#566a88', '#869cb8', '#bccde0', '#e6f0f8'])
          : pal(['#101526', '#1a2238', '#26324e', '#3c4e72', '#647ca4']);
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          if (inAero(x, y)) continue;
          let c = y < 8 ? wallT[3] : y > 41 ? wallT[0] : wallT[2];
          if ((y & 3) === 0 && y > 35) c = wallT[1];
          if (x < 2 || x >= n - 2) c = wallT[1];
          cab.d[y * n + x] = c;
        }
        // Crisp beveled glowing ion-cyan inner viewport frame
        for (let y = VY0 - 2; y <= VY1 + 1; y++) for (let x = VX0 - 2; x <= VX1 + 1; x++) {
          if (x < 0 || y < 0 || x >= n || y >= n || inAero(x, y)) continue;
          let near = 9;
          for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (inAero(x + dx, y + dy)) near = Math.min(near, Math.max(Math.abs(dx), Math.abs(dy)));
          if (near === 1) cab.d[y * n + x] = y >= VY1 ? SK.ion[3] : y < VY0 ? SK.ion[2] : ink;
          else if (near === 2) cab.d[y * n + x] = y >= VY1 ? wallT[4] : wallT[3];
        }
        // Top canopy HUD telemetry notches & corner nav LEDs
        for (let x = 14; x <= 36; x += 4) put(cab, x, 1, SK.ion[2]);
        put(cab, 3, 2, SK.acc); put(cab, 46, 2, SK.ion[3]);
        // Sleek composite console deck + glowing blue anti-grav induction pad under cupX
        rect(cab, 5, 36, 40, 5, wallT[1]); rect(cab, 5, 36, 40, 1, wallT[4]); rect(cab, 5, 41, 40, 1, ink);
        rect(cab, 7, 39, 36, 1, SK.ion[0]);
        rect(cab, cupX - 4, 36, 10, 2, ink); rect(cab, cupX - 3, 36, 8, 1, SK.ion[2]); rect(cab, cupX - 1, 36, 4, 1, SK.ion[4]);
        rect(cab, itemX - 1, 36, 8, 1, SK.ion[1]); rect(cab, itemX + 1, 36, 4, 1, SK.ion[3]);
        // Lower status bar telemetry
        rect(cab, 10, 44, 10, 1, SK.ion[2]); rect(cab, 22, 44, 6, 1, SK.ion[3]); rect(cab, 32, 44, 4, 1, SK.acc);
        const cabD = cab.d;
        const sparks = [];
        let boostUntil = -5;

        return (t) => {
          const dt = Math.min(0.2, t - lastT); lastT = t;
          const held = g.input.down && g.input.inside;
          const pxIn = g.input.x * n, pyIn = g.input.y * n;
          for (const tp of g.input.taps()) {
            tapCnt++;
            const tx = tp.x * n, ty = tp.y * n;
            if (ty > 30) {
              clinkT = t;
              for (let k = 0; k < 7; k++) sparks.push({ x: cupX + (K.hash(tapCnt, k, lseed) - 0.5) * 5, y: 34, vx: (K.hash(tapCnt, k + 7, lseed) - 0.5) * 14, vy: -9 - K.hash(tapCnt, k + 13, lseed) * 8, born: t, col: SK.ion[3] });
            } else {
              boostUntil = t + 1.4;
              for (let k = 0; k < 6; k++) sparks.push({ x: clamp(tx, VX0 + 2, VX1 - 3), y: clamp(ty + (K.hash(tapCnt, k, lseed) - 0.5) * 4, VY0 + 2, VY1 - 2), vx: -28 - k * 4, vy: (K.hash(tapCnt, k + 5, lseed) - 0.5) * 6, born: t, col: SK.ion[4] });
            }
          }
          const boost = t < boostUntil;
          const targetSp = boost ? 74 : held ? 18 + (pxIn / n) * 56 : 34;
          speed += (targetSp - speed) * Math.min(1, dt * 4);
          scroll += speed * dt;

          d.set(bg.d);
          // Far futuristic aerodynamic sky-towers in slow parallax
          const fs = scroll * 0.14 + lseed * 3;
          const fk0 = Math.floor((fs - 6) / 14);
          for (let k = fk0; k < fk0 + 5; k++) {
            const tx = Math.round(k * 14 + 4 - fs);
            if (tx < VX0 - 6 || tx > VX1 + 4) continue;
            const th = 7 + Math.floor(K.hash(k, 4, lseed) * 10);
            const tw = 3 + (k & 1) * 2;
            const top = 31 - th;
            rect(g, tx, top, tw, th + 2, SK.spire);
            rect(g, tx, top, 1, th + 2, mix(SK.spire, SK.hull[2], 0.45));
            put(g, tx + (tw >> 1), top - 1, (k & 1) ? SK.ion[3] : SK.acc);
            for (let wy = top + 2; wy < 30; wy += 3) put(g, tx + 1, wy, SK.ion[2]);
          }

          // Luminous anti-grav maglev guideway & passing ion ring pylons along lower window
          rect(g, VX0, 31, VX1 - VX0, 3, SK.hull[0]);
          rect(g, VX0, 31, VX1 - VX0, 1, SK.ion[2]);
          for (let x = VX0; x < VX1; x++) {
            if (((Math.floor(x + scroll * 1.1)) & 3) === 0) put(g, x, 31, SK.ion[4]);
          }
          const GP = 24, gk0 = Math.floor((scroll * 0.85 - 4) / GP);
          for (let k = gk0; k < gk0 + 4; k++) {
            const gx = Math.round(k * GP + 8 - scroll * 0.85);
            if (gx < VX0 - 3 || gx > VX1 + 3) continue;
            rect(g, gx, 25, 2, 9, SK.hull[1]);
            put(g, gx, 25, SK.hull[4]);
            // Glowing blue ion thruster arc at gate top
            fastGlow(g, gx + 0.5, 24.5, 3.8, SK.ion[2], 2, 0.42);
            put(g, gx - 1, 24, SK.ion[2]); put(g, gx, 24, SK.ion[4]); put(g, gx + 1, 24, SK.ion[4]); put(g, gx + 2, 24, SK.ion[2]);
          }

          // Hero levitating anti-grav composite craft with glowing blue ion thruster rings!
          if (trafName === 'Hover Pods') {
            for (let j = 0; j < 2; j++) {
              const spMul = 0.32 + j * 0.22;
              const hx0 = VX0 + (((42 - scroll * spMul + j * 25) % 54 + 54) % 54) - 6;
              const hy0 = 12 + j * 8 + Math.sin(t * 2.8 + j * 2.5) * 1.6;
              // Ion slipstream wake behind pod
              for (let s = 1; s <= 7; s++) put(g, hx0 + 5 + s, hy0 + 0.5, s < 3 ? SK.ion[3] : SK.ion[1]);
              // Glowing blue anti-grav ion thruster ring underneath pod!
              fastGlow(g, hx0, hy0 + 3, 5.2, SK.ion[2], 3, 0.45);
              ring(g, hx0, hy0 + 2.8, 3.2, SK.ion[3], 0.36);
              rect(g, hx0 - 2, hy0 + 2.5, 5, 1, SK.ion[4]);
              // Sleek aerodynamic composite teardrop shell
              K.ell(g, hx0, hy0, 5.2, 2.2, (x, y, nx, ny) => ny < -0.35 ? SK.hull[4] : ny < 0.2 ? SK.hull[3] : SK.hull[1]);
              rect(g, hx0 - 3, hy0 - 1, 4, 1, ink); put(g, hx0 - 2, hy0 - 1, SK.ion[3]);
              put(g, hx0 + 4, hy0, SK.acc);
            }
          } else if (trafName === 'Maglev Drones') {
            for (let j = 0; j < 3; j++) {
              const dx0 = VX0 + (((38 - scroll * (0.28 + j * 0.12) + j * 16) % 52 + 52) % 52) - 5;
              const dy0 = 10 + j * 6 + Math.sin(t * 3.4 + j * 2.1) * 1.8;
              fastGlow(g, dx0, dy0 + 1.5, 4.5, SK.ion[2], 2, 0.44);
              // Twin glowing blue hover-thruster rings
              ring(g, dx0 - 2.2, dy0 + 1.8, 1.9, SK.ion[3], 0.45);
              ring(g, dx0 + 2.2, dy0 + 1.8, 1.9, SK.ion[3], 0.45);
              put(g, dx0 - 2, dy0 + 2, SK.ion[4]); put(g, dx0 + 2, dy0 + 2, SK.ion[4]);
              // Composite aero wing-body
              rect(g, dx0 - 4, dy0 - 1, 9, 2, SK.hull[3]); rect(g, dx0 - 3, dy0 - 2, 7, 1, SK.hull[4]);
              put(g, dx0 - 1, dy0, ink); put(g, dx0, dy0, SK.acc); put(g, dx0 + 1, dy0, ink);
              for (let s = 1; s <= 4; s++) put(g, dx0 + 4 + s, dy0, SK.ion[2]);
            }
          } else {
            // Cruiser Fleet: monumental aerodynamic wedge hover-cruiser with twin glowing blue ion rings
            const cx0 = VX0 + (((44 - scroll * 0.25) % 60 + 60) % 60) - 8;
            const cy0 = 15 + Math.sin(t * 2.1) * 1.5;
            // Twin massive blue ion thruster rings underneath hull
            fastGlow(g, cx0 - 3, cy0 + 4, 5.8, SK.ion[2], 3, 0.46);
            fastGlow(g, cx0 + 4, cy0 + 4, 5.4, SK.ion[2], 3, 0.44);
            ring(g, cx0 - 3, cy0 + 3.6, 3.3, SK.ion[3], 0.36);
            ring(g, cx0 + 4, cy0 + 3.6, 3.0, SK.ion[3], 0.36);
            rect(g, cx0 - 5, cy0 + 3.5, 4, 1, SK.ion[4]); rect(g, cx0 + 2, cy0 + 3.5, 4, 1, SK.ion[4]);
            // Sleek composite aerodynamic fuselage
            K.ell(g, cx0, cy0, 9.2, 2.9, (x, y, nx, ny) => ny < -0.35 ? SK.hull[4] : ny < 0.15 ? SK.hull[3] : SK.hull[1]);
            rect(g, cx0 - 6, cy0 - 1, 7, 1, ink); rect(g, cx0 - 5, cy0 - 1, 4, 1, SK.ion[3]);
            rect(g, cx0 + 3, cy0, 5, 1, SK.hull[2]); put(g, cx0 + 8, cy0, SK.acc);
            for (let s = 1; s <= 9; s++) put(g, cx0 + 9 + s, cy0, s < 4 ? SK.ion[4] : SK.ion[2]);
          }

          // High-speed ion slipstream light streaks across glass
          const streakN = boost || held ? 14 : 7;
          for (let k = 0; k < streakN; k++) {
            const sx = VX0 + (((K.hash(k, 14, lseed) * 48 - scroll * (0.9 + (k % 3) * 0.4)) % 44 + 44) % 44);
            const sy = VY0 + 2 + K.hash(k, 15, lseed) * 26;
            const len = boost || held ? 4 : 2;
            for (let j = 0; j < len; j++) put(g, sx + j, sy, j === 0 ? SK.ion[4] : SK.ion[2]);
          }

          // Hold/drag futuristic ion telemetry reticle
          if (held && pyIn < 35) {
            fastGlow(g, pxIn, pyIn, 6.5, SK.ion[2], 3, 0.42);
            ring(g, pxIn, pyIn, 3.4, SK.ion[3]);
            put(g, pxIn - 4, pyIn, SK.ion[4]); put(g, pxIn + 4, pyIn, SK.ion[4]);
            put(g, pxIn, pyIn - 4, SK.ion[4]); put(g, pxIn, pyIn + 4, SK.ion[4]);
          }

          // Blit aerospace canopy
          for (let i = 0; i < n * n; i++) if (cabD[i]) d[i] = cabD[i];

          // Hero Interior Prop: LEVITATING anti-grav titanium thermo-pod over glowing blue ion pad!
          const surge = (t - clinkT < 0.45) ? Math.sin((t - clinkT) / 0.45 * Math.PI) * 2.4 : 0;
          const hover = Math.round(Math.sin(t * 4.2) * 0.65 + surge);
          const cy1 = 33 - hover, cy0 = cy1 - 6;
          // Pulsing blue anti-grav hover ring under the levitating cup!
          fastGlow(g, cupX + 0.5, 35.5, 5.5, SK.ion[2], 3, 0.48);
          ring(g, cupX + 0.5, 35.2, 3.8 + (surge > 0 ? 1.2 : 0), SK.ion[3], 0.35);
          rect(g, cupX - 2, 35, 6, 1, SK.ion[4]);
          // Sleek brushed-titanium thermo-pod
          K.lathe(Lc, cupX + 0.5, cy0, cy1, v => 3.1 - Math.abs(v - 0.45) * 0.8, SK.hull, -0.5);
          commitBox(g, Lc, cupX - 5, cy0 - 2, cupX + 6, cy1 + 2, ink);
          rect(g, cupX - 2, cy0 + 2, 6, 1, SK.ion[3]); put(g, cupX, cy0 + 2, WHITE);
          rect(g, cupX - 2, cy0, 6, 1, SK.hull[4]);
          for (let j = 0; j < 4; j++) {
            const sy = cy0 - 2 - ((t * 4.5 + j * 1.9) % 7);
            put(g, cupX + 0.5 + Math.sin(sy * 0.7 + t * 2) * 1.4, sy, (j & 1) ? SK.ion[4] : SK.ion[2]);
          }
          // Hovering holo-transit pass on console dock
          const hy = 34 - ((Math.floor(t * 3) & 1) ? 1 : 0);
          rect(g, itemX, hy, 6, 2, SK.ion[1]); rect(g, itemX + 1, hy, 4, 1, SK.ion[4]); put(g, itemX + 4, hy + 1, SK.acc);
          // Tap ion sparks
          for (let i = sparks.length - 1; i >= 0; i--) {
            const sf = sparks[i], age = t - sf.born;
            if (age > 0.7) { sparks.splice(i, 1); continue; }
            put(g, sf.x + sf.vx * age, sf.y + sf.vy * age, age < 0.22 ? WHITE : sf.col);
          }
        };
      }

      // ---- STANDARD TRAIN WINDOW ----
      const TM = TRAIN_TIMES[time], night = time === 'Night' || time === 'Aurora';
      const grey = weather === 'Rain' || weather === 'Snow' || (weather === 'Clouds' && greyCloud);
      const sky = grey ? TM.sky.map(c => mix(c, mix(TM.amb, hx('#9aa2b0'), night ? 0.15 : 0.6), night ? 0.2 : 0.45)) : TM.sky;
      const low = sky[sky.length - 1], ink = shade(TM.amb, 0.45);
      const CS = CARRIAGES[carriage];
      const VX0 = 4, VX1 = 46, VY0 = 3, VY1 = 34;
      const HY = land === 'Mountains' ? 20 : land === 'Coast' ? 17 : land === 'Canyon' ? 19 : 18, NY = VY1 - 7;
      const lightOf = (c, k = 1) => {
        const l = night ? mix(shade(c, 0.8), TM.amb, 0.5) : mix(shade(c, 0.5 + 0.5 * TM.lit), TM.amb, 0.22);
        return k > 0 ? mix(l, TM.key, (night ? 0.05 : 0.15) * k) : mix(l, TM.amb, 0.25 * -k);
      };
      const haze = (c, k) => mix(c, low, k);

      // Still sky backdrop
      const bg = K.layer(n);
      grad(bg, VY0, HY + 2, sky, 0, n, false);
      const sunX = Math.round(VX0 + (VX1 - VX0) * (g.home ? TM.sunX : sunFrac));
      const sunY = night ? VY0 + 2 : Math.round(VY0 + (HY - VY0) * TM.sunY), sunR = night ? 2.2 : 2.8;
      for (let k = 0; k < TM.stars; k++) {
        put(bg, VX0 + K.hash(k, 1, seed) * (VX1 - VX0), VY0 + K.hash(k, 2, seed) * (HY - VY0) * 0.78, mix(sky[2], WHITE, K.hash(k, 3, seed) > 0.75 ? 0.7 : 0.35));
      }
      if (!grey || night) {
        fastGlow(bg, sunX, sunY, night ? 8 : 13, TM.glow, 4, night ? 0.35 : time === 'Morning' ? 0.3 : 0.5);
        K.ell(bg, sunX, sunY, sunR, sunR, TM.sun);
        if (night) K.ell(bg, sunX + 0.9, sunY - 0.6, sunR * 0.8, sunR * 0.8, (x, y) => mix(bg.d[y * n + x], sky[1], 0.75));
      }

      // Materials lit by time of day
      const grassBase = land === 'Snowy' ? hx('#e4ecf2') : land === 'Canyon' ? hx('#c47448') : hx('#5e9846');
      const G = K.tones(lightOf(grassBase));
      const nearG = land === 'Snowy'
        ? [lightOf(hx('#9aa8bc')), lightOf(hx('#c4d0de')), lightOf(hx('#e2eaf2'))]
        : land === 'Canyon'
          ? [lightOf(hx('#6a3222')), lightOf(hx('#94482e')), lightOf(hx('#bc6840'))]
          : [lightOf(hx('#2e5a34')), lightOf(hx('#3e6e3a')), lightOf(hx('#548a42'))];
      const bushC = land === 'Snowy' ? K.tones(lightOf(hx('#3a5a48'))) : land === 'Canyon' ? K.tones(lightOf(hx('#4e6e44'))) : K.tones(lightOf(hx('#3a7040')));
      const farBase = land === 'Canyon' ? hx('#a85848') : land === 'Mountains' || land === 'Snowy' ? hx('#6a7090') : land === 'Coast' ? hx('#6a8a6a') : hx('#5a8a5a');
      const farC = time === 'Morning' ? haze(lightOf(farBase), 0.45) : mix(lightOf(farBase), sky[2], 0.48);
      const farRim = mix(farC, night ? sky[4] : TM.key, 0.35);
      const snowC = night ? mix(lightOf(hx('#f4f6fa')), TM.sun, 0.35) : haze(lightOf(hx('#f4f6fa')), 0.2);
      const midC = land === 'Snowy' ? lightOf(hx('#d8e2ec')) : land === 'Canyon' ? lightOf(hx('#b25e3c')) : land === 'Mountains' ? lightOf(hx('#3c6448')) : haze(lightOf(hx('#5a9a4c')), 0.15);
      const pineC = K.tones(lightOf(hx(land === 'Snowy' ? '#2e4a40' : '#2a5236')));
      const seaC = [haze(lightOf(hx('#2a5c94')), 0.25), lightOf(hx('#2a5c94')), lightOf(hx('#244e84'))];
      const fields = FIELD_C.map(c => lightOf(c));
      const postC = K.tones(lightOf(hx('#6a4a32'), -1)), wireC = mix(ink, sky[2], night ? 0.3 : 0.1);
      const winLit = hx('#ffc860'), winLit2 = hx('#fff0b0');
      const STONE = [lightOf(hx('#5a5048'), -1), lightOf(hx('#b0a490'), 1), lightOf(hx('#8a8070'))], ROCK = pal(['#141019', '#1e1824', '#2c2432']);
      const BRICK = pal(['#3a2620', '#5a3a2a', '#7a5038']), CAN = K.tones(lightOf(hx('#46586a'))).slice(0, 4), PAVE = K.tones(lightOf(hx('#a49c8c'))).slice(1);
      const BWALL = K.tones(lightOf(hx('#a8644a'))), GLASS = [lightOf(hx('#2a3a4a')), lightOf(hx('#5a7a92'), 1)], SIGN = hx('#2a4c86');
      const BRIDGE_C = K.tones(lightOf(hx('#7a3e38')));
      const COATS = pal(['#b8402e', '#2e5a9a', '#c89a3a', '#3a7a5a', '#7a4a8a', '#5a5a62']);
      const SKIN = lightOf(hx('#e2b08e'), 1), CASE = lightOf(hx('#8a4a2a'), 1), BENCH = lightOf(hx('#8a6040'), 1);
      const sunSide = sunX > n / 2 ? 1 : -1;

      // Motion & events
      const v0 = 30, F = { cloud: 0.03, far: 0.05, mid: 0.14, vil: 0.32, near: 1 };
      let scroll = initScroll, lastT = 0, speed = v0, clinkT = -9, tapCnt = 0;
      const events = [];
      let nextAuto = scroll + v0 * autoFirst, nextType = autoType0;
      const span = type => type === 'tunnel' ? v0 * 2.5 : type === 'bridge' ? 76 : 84;
      function addEvent(type, atLeast) {
        let E = atLeast;
        for (const e of events) E = Math.max(E, e.E + e.len + 20);
        events.push({ type, E, len: span(type), id: events.length + seed });
      }
      const steamPuffs = []; // interactive steam puffs

      // Carriage interior (5 distinct architectural styles!)
      const WT = K.tones(hx(CS.wall)), wood = K.tones(hx(woodPick)), trim = K.tones(hx(CS.trim));
      const drapeT = CS.drape ? K.tones(hx(CS.drape)) : null;
      const cupC = K.tones(hx(cupPick)), cupX = cupX0, item = tableItem, itemX = itemX0, bookC = K.tones(hx(bookPick));
      const inWin = (x, y) => {
        if (x < VX0 || x >= VX1 || y < VY0 || y >= VY1) return false;
        const rad = CS.style === 'express' ? 5 : 3;
        const cx = x < VX0 + rad ? VX0 + rad : x >= VX1 - rad ? VX1 - rad - 1 : x;
        const cy = y < VY0 + rad ? VY0 + rad : y >= VY1 - rad ? VY1 - rad - 1 : y;
        return (x - cx) * (x - cx) + (y - cy) * (y - cy) <= rad * rad + 1;
      };
      const VENT = VY0 + 5;
      function cabin(lamp) {
        const L = K.layer(n), warm = hx('#ffcf8a'), light = lamp ? warm : mix(TM.key, WHITE, 0.4);
        const W = WT.map(c => mix(c, light, lamp ? 0.12 : 0.06)), tr = trim.map(c => mix(c, light, 0.1));
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          if (inWin(x, y)) continue;
          let c = W[2];
          if (lamp) c = y < 8 ? W[3] : y > 40 ? W[1] : W[2];
          else { const dw = Math.max(VX0 - x, x - VX1 + 1, VY0 - y, y - VY1 + 1); c = dw <= 2 ? W[2] : y > 40 ? W[0] : W[1]; }
          if (CS.style === 'sleeper' && (x % 5 === 0) && y < 36) c = mix(c, W[0], 0.35);
          if (y >= 45 && y <= 48 && x >= 10 && x < 40) c = y === 45 ? W[0] : (x & 1) ? mix(W[0], ink, 0.4) : W[1];
          L.d[y * n + x] = c;
        }
        for (let y = VY0 - 2; y < VY1 + 2; y++) for (let x = VX0 - 2; x < VX1 + 2; x++) {
          if (x < 0 || y < 0 || x >= n || y >= n || inWin(x, y)) continue;
          let near = 9;
          for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (inWin(x + dx, y + dy)) near = Math.min(near, Math.max(Math.abs(dx), Math.abs(dy)));
          if (near === 1) L.d[y * n + x] = ink;
          else if (near === 2) L.d[y * n + x] = y >= VY1 ? tr[3] : y < VY0 ? tr[1] : tr[2];
        }
        // Window architecture by carriage style
        if (CS.style === 'classic' || CS.style === 'vintage') {
          for (let x = VX0; x < VX1; x++) if (inWin(x, VENT)) { L.d[VENT * n + x] = tr[2]; L.d[(VENT + 1) * n + x] = ink; L.d[(VENT - 1) * n + x] = tr[3]; }
          rect(L, 22, VENT - 2, 6, 1, tr[1]);
          if (CS.style === 'vintage') { rect(L, 24, VY0, 2, 5, tr[2]); } // twin upper vent panes
        } else if (CS.style === 'sleeper' && drapeT) {
          // Tied-back curtains flanking the sleeper window
          const DR = drapeT.map(c => mix(c, light, lamp ? 0.14 : 0.06));
          for (let y = VY0; y < VY1 - 1; y++) {
            const cw = y < 14 ? 4 : y < 22 ? 3 : 2;
            for (let dx = 0; dx < cw; dx++) {
              L.d[y * n + (VX0 + dx)] = (dx & 1) ? DR[2] : DR[1];
              L.d[y * n + (VX1 - 1 - dx)] = (dx & 1) ? DR[2] : DR[1];
            }
            if (y === 21) { L.d[y * n + VX0 + 1] = tr[4]; L.d[y * n + VX1 - 2] = tr[4]; }
          }
        } else if (CS.style === 'pullman' && drapeT) {
          // Scalloped gold valance across top of window
          const DR = drapeT.map(c => mix(c, light, lamp ? 0.14 : 0.08));
          for (let x = VX0; x < VX1; x++) {
            const sc = 3 + ((x - VX0) % 6 < 3 ? 1 : 0);
            for (let y = VY0; y < VY0 + sc; y++) if (inWin(x, y)) L.d[y * n + x] = y === VY0 + sc - 1 ? tr[4] : ((x & 1) ? DR[2] : DR[1]);
          }
        } else if (CS.style === 'express') {
          // Clean panoramic barless window with sleek sill highlight
          rect(L, VX0 + 4, VY1, VX1 - VX0 - 8, 1, tr[4]);
        }
        // Table
        const tc = wood.map(c => mix(c, light, lamp ? 0.12 : 0.1));
        rect(L, 7, 36, 36, 3, tc[3]); rect(L, 7, 36, 36, 1, tc[4]); rect(L, 7, 39, 36, 2, tc[1]); rect(L, 7, 41, 36, 1, ink);
        rect(L, 8, 42, 34, 1, mix(W[0], ink, 0.5));
        rect(L, 6, 36, 1, 6, ink); rect(L, 43, 36, 1, 6, ink);
        if (CS.style === 'pullman') {
          // Tiny brass Pullman lamp on edge of sill
          const lx = cupX > 25 ? 8 : 39;
          rect(L, lx, 31, 3, 2, hx('#ffe294')); rect(L, lx + 1, 33, 1, 3, tr[3]); rect(L, lx, 35, 3, 1, tr[2]);
        }
        return L.d;
      }
      const inDay = cabin(night), inLamp = night ? inDay : cabin(true);
      // Compact non-window cabin pixel list for ultra-fast blit
      const cabIdx = [], cabDay = [], cabLamp = [];
      for (let i = 0; i < n * n; i++) if (inDay[i]) { cabIdx.push(i); cabDay.push(inDay[i]); cabLamp.push(inLamp[i]); }
      const cabLen = cabIdx.length;
      const cabIdxA = new Int32Array(cabIdx), cabDayA = new Uint32Array(cabDay), cabLampA = new Uint32Array(cabLamp);
      // Precomputed 1D noise LUT for fast parallax ridges
      const NL = 512, ntab0 = new Float32Array(NL), ntab1 = new Float32Array(NL), ntab2 = new Float32Array(NL);
      for (let i = 0; i < NL; i++) { ntab0[i] = K.hash(i, 17, seed); ntab1[i] = K.hash(i, 17, seed + 1); ntab2[i] = K.hash(i, 17, seed + 2); }
      const fnoise = (x, tab) => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f), a = tab[i & 511], b = tab[(i + 1) & 511]; return a + (b - a) * u; };

      // Scenery helpers
      function cloud(k, sx) {
        const w = 6 + K.hash(k, 4, seed) * 9, y = VY0 + 2 + K.hash(k, 5, seed) * (HY - VY0 - 8);
        const cc = night ? [mix(sky[2], sky[4], 0.5), mix(sky[3], sky[5], 0.6)] : [mix(low, TM.amb, 0.25), mix(low, WHITE, 0.55)];
        K.ell(g, sx, y + 2, w, 2.1, cc[0]); K.ell(g, sx - w * 0.3, y + 1, w * 0.5, 2.3, cc[0]); K.ell(g, sx + w * 0.2, y + 0.5, w * 0.45, 2.4, cc[0]);
        K.ell(g, sx - w * 0.3, y + 0.6, w * 0.4, 1.5, cc[1]); K.ell(g, sx + w * 0.2, y, w * 0.35, 1.7, cc[1]);
      }
      function house(sx, base, k, roofSnow) {
        const w = 5 + Math.floor(K.hash(k, 6, seed) * 3), h = 3 + Math.floor(K.hash(k, 7, seed) * 2);
        const wallC = land === 'Canyon' ? lightOf(hx('#d8b08a')) : lightOf(HOUSE_WALLS[Math.floor(K.hash(k, 8, seed) * 5)]);
        const roofC = roofSnow ? snowC : land === 'Canyon' ? lightOf(hx('#8e4830')) : lightOf(HOUSE_ROOFS[Math.floor(K.hash(k, 9, seed) * 4)]);
        const x0 = Math.round(sx), top = base - h;
        rect(g, x0, top, w, h, wallC);
        rect(g, sunSide > 0 ? x0 + w - 1 : x0, top, 1, h, mix(wallC, TM.amb, 0.35));
        if (land === 'Canyon') {
          rect(g, x0 - 1, top - 1, w + 2, 1, roofC); // flat adobe roof
        } else {
          for (let r = 0; r < 3; r++) rect(g, x0 - 1 + r, top - 1 - r, w + 2 - 2 * r, 1, r === 2 ? mix(roofC, TM.key, night ? 0 : 0.25) : roofC);
          if (K.hash(k, 10, seed) < 0.5) rect(g, x0 + w - 2, top - 4, 1, 2, mix(roofC, ink, 0.4));
        }
        const lit = night ? K.hash(k, 11, seed) < 0.85 : false;
        const wc = lit ? (K.hash(k, 12, seed) < 0.5 ? winLit : winLit2) : mix(ink, sky[3], 0.4);
        put(g, x0 + 1, top + 1, wc);
        if (w > 5) put(g, x0 + w - 2, top + 1, lit && K.hash(k, 13, seed) < 0.4 ? mix(ink, sky[3], 0.4) : wc);
        if (lit) fastGlow(g, x0 + w / 2, base - 1, 3.2, winLit, 2, 0.2);
        put(g, x0 + (w >> 1), base - 1, mix(ink, wallC, 0.3));
      }
      function tree(sx, base, k, pine) {
        const x0 = Math.round(sx);
        if (land === 'Canyon') {
          // Saguaro cactus silhouette
          const ch = 4 + Math.floor(K.hash(k, 14, seed) * 2);
          rect(g, x0, base - ch, 1, ch, bushC[2]);
          put(g, x0 - 1, base - ch + 2, bushC[2]); put(g, x0 - 1, base - ch + 1, bushC[3]);
          put(g, x0 + 1, base - ch + 3, bushC[1]);
          return;
        }
        if (pine) {
          const h = 4 + Math.floor(K.hash(k, 14, seed) * 3);
          for (let r = 0; r < h; r++) {
            const hw = Math.floor(r * 0.45 + 0.4);
            rect(g, x0 - hw, base - h + r, 2 * hw + 1, 1, r % 2 && land === 'Snowy' ? snowC : (r & 1 ? pineC[1] : pineC[2]));
          }
          return;
        }
        const r = 1.8 + K.hash(k, 15, seed) * 1.2, cy = base - 1.5 - r;
        put(g, x0, base - 1, postC[1]);
        K.ell(g, x0 + 0.5, cy, r, r, (x, y, nx, ny) => nx * sunSide - ny > 0.5 ? bushC[3] : nx * sunSide - ny > -0.5 ? bushC[2] : bushC[1]);
      }

      const segK = new Float64Array(n).fill(-1e9), segC = new Uint32Array(n), Lc = K.layer(n);
      const evAt = new Int8Array(n), evOff = new Float32Array(n), evIdx = new Int16Array(n);
      const auroraC = pal(['#38b8b8', '#68dce0', '#9680e0']);
      const petalC = pal(['#f8b8c8', '#fde0e8', '#e888a4']);

      return (t) => {
        const dt = Math.min(0.2, t - lastT); lastT = t;
        const held = g.input.down && g.input.inside;
        const pxIn = g.input.x * n, pyIn = g.input.y * n;
        for (const tp of g.input.taps()) {
          tapCnt++;
          const tx = tp.x * n, ty = tp.y * n;
          if (ty > 31) {
            clinkT = t;
            for (let k = 0; k < 4; k++) steamPuffs.push({ x: cupX + (K.hash(tapCnt, k, seed) - 0.5) * 4, y: 28, vx: (K.hash(tapCnt, k + 4, seed) - 0.5) * 4, vy: -7 - k, born: t, r: 1.4 });
          } else {
            addEvent(nextType, scroll + VX1 + 1);
            nextType = nextType === 'tunnel' ? 'station' : nextType === 'station' ? 'bridge' : 'tunnel';
            for (let k = 0; k < 5; k++) steamPuffs.push({ x: clamp(tx + k * 2, VX0 + 1, VX1 - 2), y: clamp(ty - k * 0.5, VY0 + 1, VY1 - 2), vx: -18 - k * 2, vy: -2, born: t, r: 2.2 });
          }
        }
        if (scroll + n > nextAuto) {
          addEvent(nextType, nextAuto);
          nextType = nextType === 'tunnel' ? 'station' : nextType === 'station' ? 'bridge' : 'tunnel';
          nextAuto += v0 * (24 + K.hash(events.length, 19, seed) * 12);
        }
        while (events.length && events[0].E + events[0].len < scroll - 10) events.shift();

        let slow = 0;
        for (const e of events) if (e.type === 'station') {
          const c = e.E + e.len / 2 - scroll - n / 2;
          slow = Math.max(slow, 1 - Math.abs(c) / (e.len / 2 + n * 0.6));
        }
        const dragMul = held ? (0.35 + (pxIn / n) * 1.45) : 1;
        const target = v0 * dragMul * (1 - 0.65 * smooth(slow * 1.5));
        speed += (target - speed) * Math.min(1, dt * 2.5);
        scroll += speed * dt;

        evAt.fill(0); evIdx.fill(-1);
        for (let ei = 0; ei < events.length; ei++) {
          const e = events[ei];
          const code = e.type === 'tunnel' ? 1 : e.type === 'station' ? 2 : 3;
          for (let x = 0; x < n; x++) {
            const o = x + scroll - e.E;
            if (o >= 0 && o < e.len) { evAt[x] = code; evOff[x] = o; evIdx[x] = ei; }
          }
        }
        let dark = 0;
        for (let x = VX0; x < VX1; x++) if (evAt[x] === 1) dark++;
        dark = Math.round(dark / (VX1 - VX0) * 3) / 3;

        d.set(bg.d);
        // Aurora sky ribbon
        if (TM.aurora) {
          for (let x = VX0; x < VX1; x++) {
            const yBase = VY0 + 3 + Math.round(Math.sin(x * 0.16 + t * 0.9) * 2.6 + Math.cos(x * 0.08 - t * 0.5) * 1.6);
            for (let dy = 0; dy < 6; dy++) {
              const yy = yBase + dy;
              if (yy >= VY0 && yy < HY) {
                const col = auroraC[dy < 2 ? 2 : dy < 4 ? 1 : 0];
                d[yy * n + x] = mix(d[yy * n + x], col, dy < 3 ? 0.45 : 0.28);
              }
            }
          }
        }
        if (weather !== 'Clear' && weather !== 'Blossom') {
          const cs = scroll * F.cloud, k0 = Math.floor((cs - 20) / 22);
          for (let k = k0; k < k0 + 5; k++) if (K.hash(k, 3, seed) < (grey ? 0.95 : 0.65)) cloud(k, k * 22 + 11 - cs);
        }
        const fs = scroll * F.far + seed * 7, ms = scroll * F.mid + seed * 3, mtn = land === 'Mountains' || land === 'Snowy';
        for (let x = 0; x < n; x++) {
          const wx = x + fs;
          let h;
          if (mtn) h = 2 + (land === 'Mountains' ? 9 : 7) * Math.pow(fnoise(wx / 8, ntab0), 1.5) + 1.5 * fnoise(wx / 2.5, ntab1);
          else if (land === 'Canyon') {
            const raw = fnoise(wx / 10, ntab0);
            h = raw > 0.62 ? 8 : raw > 0.35 ? 4.5 : 1.5; // stepped flat-top mesas!
          } else if (land === 'Coast') h = 1 + 5 * Math.max(0, fnoise(wx / 14, ntab0) - 0.35) + fnoise(wx / 4, ntab1);
          else h = 1 + 3 * fnoise(wx / 11, ntab0) + 0.8 * fnoise(wx / 3.5, ntab1);
          const top = Math.round(HY - h);
          for (let y = top; y < HY + 2; y++) {
            d[y * n + x] = y === top && !grey ? farRim : mtn && y < top + 2 + (h > 8 ? 2 : 0) && h > 6 ? snowC : (land === 'Canyon' && (y - top) === 3 ? mix(farC, farRim, 0.45) : farC);
          }
        }
        segK.fill(-1e9);
        for (let x = 0; x < n; x++) {
          const wx = x + ms;
          if (land === 'Coast') {
            for (let y = HY; y < NY; y++) {
              const r = y - HY, glint = !grey && Math.abs(x - sunX) < 1 + r * 0.6 && ((Math.floor(wx * 0.5 + t * 2) + y) % 3 === 0);
              d[y * n + x] = glint ? mix(TM.glow, TM.sun, 0.5) : r < 2 ? seaC[0] : (((x + Math.floor(scroll * 0.2)) >> 2) + y) % 7 === 0 ? mix(seaC[1], low, 0.3) : seaC[r < 6 ? 1 : 2];
            }
            continue;
          }
          const top = Math.round(HY + 1 - 2.5 * fnoise(wx / 9, ntab2));
          for (let y = top; y < NY; y++) {
            let c = midC;
            if (land === 'Fields' && y > top) {
              const sg = Math.floor((wx + (y - HY) * 2.5) / 9);
              if (segK[y] !== sg) {
                segK[y] = sg;
                const fi = Math.floor(K.hash(sg, Math.floor((y - HY) / 3), seed) * fields.length);
                c = haze(fields[fi], clamp(0.35 - (y - HY) * 0.05, 0, 0.35));
                if ((y - HY) % 3 === 0) c = mix(c, TM.amb, 0.3);
                segC[y] = c;
              } else c = segC[y];
            }
            if (y === top) c = mix(c, TM.key, night ? 0.06 : 0.3);
            d[y * n + x] = c;
          }
        }
        // Coastal sailboats on the water!
        if (land === 'Coast') {
          const sk0 = Math.floor((ms - 6) / 18);
          for (let k = sk0; k < sk0 + 4; k++) {
            if (K.hash(k, 41, seed) > 0.65) continue;
            const bx = Math.round(k * 18 + 6 - ms), by = HY + 3 + (k & 1) * 2;
            if (bx < VX0 || bx >= VX1) continue;
            put(g, bx, by, lightOf(hx('#7a4a30'))); put(g, bx + 1, by, lightOf(hx('#7a4a30')));
            put(g, bx, by - 1, WHITE); put(g, bx, by - 2, WHITE); put(g, bx + 1, by - 1, mix(WHITE, TM.key, 0.3));
          }
        }
        if (land === 'Mountains' || land === 'Snowy') {
          const k0 = Math.floor((ms - 4) / 5);
          for (let k = k0; k < k0 + 13; k++) if (K.hash(k, 20, seed) < 0.6) {
            const sx = k * 5 + 2 - ms, top = Math.round(HY + 1 - 2.5 * noise1((sx + ms) / 9, seed + 2));
            tree(sx, top + 3 + Math.floor(K.hash(k, 21, seed) * 3), k, true);
          }
        }
        const vs = scroll * F.vil + seed * 5, VB = NY - 1;
        if (land === 'Coast') {
          for (let x = 0; x < n; x++) {
            const wx = x + vs, top = VB - 2 - Math.round(1.5 * noise1(wx / 7, seed + 4));
            for (let y = top; y < NY; y++) d[y * n + x] = y === top ? lightOf(hx('#e2cc96'), 1) : lightOf(hx('#c8b07a'));
          }
        } else {
          for (let x = 0; x < n; x++) {
            const top = VB - 2;
            for (let y = top; y < NY; y++) d[y * n + x] = y === top ? G[3] : G[2];
          }
        }
        {
          const k0 = Math.floor((vs - 10) / 8);
          for (let k = k0; k < k0 + 9; k++) {
            const sx = k * 8 + 1 + K.hash(k, 22, seed) * 2 - vs, town = noise1(k / 4, seed + 5), r = K.hash(k, 23, seed);
            if (r < (land === 'Canyon' ? 0.22 : 0.32) + town * 0.45) house(sx, VB, k, land === 'Snowy');
            else if (r < 0.56 + town * 0.3) tree(sx + 2, VB, k, land !== 'Fields' && land !== 'Coast');
          }
        }
        // Near bank, bushes, posts and wires
        for (let x = 0; x < n; x++) {
          if (evAt[x] && evAt[x] !== 3) continue;
          const wx = x + scroll, top = NY - Math.round(noise1(wx / 6, seed + 6) * 1.5);
          for (let y = top; y < VY1; y++) d[y * n + x] = y === top ? nearG[2] : y < top + 3 ? nearG[1] : nearG[0];
        }
        {
          const k0 = Math.floor((scroll - 10) / 10);
          for (let k = k0; k < k0 + 8; k++) {
            if (K.hash(k, 24, seed) > 0.55) continue;
            const sx = k * 10 + K.hash(k, 25, seed) * 4 - scroll, w = 3 + K.hash(k, 26, seed) * 3, h = 2 + K.hash(k, 27, seed) * 2.5;
            if (evAt[clamp(Math.round(sx), 0, n - 1)]) continue;
            K.ell(g, sx, NY + 1, w, h, (x, y, nx, ny) => evAt[x] ? 0 : nx * sunSide - ny > 0.7 ? bushC[2] : nx * sunSide - ny > -0.3 ? bushC[1] : bushC[0]);
          }
        }
        const PS = 34, pk0 = Math.floor((scroll - 4) / PS), postTop = VY0 + 4;
        const postXs = [];
        for (let k = pk0; k < pk0 + 3; k++) postXs.push(Math.round(k * PS + 8 - scroll));
        for (let i = 0; i + 1 < postXs.length; i++) for (let w = 0; w < 2; w++) {
          const a = postXs[i] + (w ? 3 : -2), b = postXs[i + 1] + (w ? 3 : -2), y0 = postTop + w;
          for (let x = a; x <= b; x++) { if (x < 0 || x >= n || evAt[x]) continue; const u = (x - a) / (b - a); put(g, x, Math.round(y0 + 4 * u * (1 - u) * 3.2), wireC); }
        }
        for (const px of postXs) {
          if (px < -4 || px > n + 3 || evAt[clamp(px, 0, n - 1)]) continue;
          rect(g, px, postTop, 2, VY1 - postTop, postC[1]); rect(g, sunSide > 0 ? px + 1 : px, postTop, 1, VY1 - postTop, postC[2]);
          rect(g, px - 3, postTop, 8, 1, postC[0]); put(g, px - 2, postTop - 1, trim[3]); put(g, px + 3, postTop - 1, trim[3]);
        }

        // Tunnels, stations & iron truss bridges
        const PT = VY1 - 8, lampOn = night || time === 'Golden' || time === 'Dawn';
        for (let x = 0; x < n; x++) {
          const ev = evAt[x]; if (!ev) continue;
          const o = evOff[x], q = Math.floor(o), e = events[evIdx[x]], len = e ? e.len : 1;
          if (ev === 1) {
            const portal = o < 5 || o >= len - 5;
            for (let y = VY0; y < VY1; y++) {
              let c;
              if (portal) { const row = (y - VY0) / 3 | 0, jt = (y - VY0) % 3 === 2 || (q + (row & 1) * 3) % 6 === 0; c = jt ? STONE[0] : (o < 5 ? q : len - 1 - q) < 1 ? STONE[1] : STONE[2]; }
              else if (y >= VY0 + 10 && y < VY1 - 5) { const row = (y - VY0 - 10) / 3 | 0, jt = (y - VY0 - 10) % 3 === 2 || (q + (row & 1) * 4) % 8 === 0, edgeK = y === VY0 + 10 || y === VY1 - 6; c = jt ? BRICK[0] : edgeK ? BRICK[1] : BRICK[2]; }
              else c = y < VY0 + 10 ? (y < VY0 + 5 ? ROCK[0] : ROCK[1]) : y === VY1 - 3 ? ROCK[2] : ROCK[0];
              d[y * n + x] = c;
            }
            const lq = q % 40;
            if (!portal && lq < 3) put(g, x, VY0 + 7, lq === 1 ? hx('#fff4d0') : hx('#ffc870'));
          } else if (ev === 2) {
            const cq = q % 16, wallSpan = o >= 12 && o < len - 12;
            for (let y = VY0; y < VY1; y++) {
              let c = -1;
              if (y < VENT) c = y === VENT - 2 ? CAN[3] : CAN[2];
              else if (y <= VENT + 3) c = y === VENT + 3 ? (q % 3 < 2 ? CAN[1] : -1) : CAN[0];
              if (c === -1 && y < PT && wallSpan) {
                const wq = (q - 12) % 12, win = wq >= 4 && wq < 8 && y >= VENT + 7 && y < VENT + 13, sill = wq >= 3 && wq < 9 && y === VENT + 13;
                c = win ? (lampOn ? (y === VENT + 7 || wq === 5 ? winLit : winLit2) : (wq === 4 || y === VENT + 7 ? GLASS[1] : GLASS[0])) : sill ? BWALL[3] : y > PT - 3 ? BWALL[1] : y === VENT + 4 ? BWALL[0] : BWALL[2];
              }
              if (cq < 2 && y > VENT + 3 && y < PT) c = (cq === 0) === (sunSide < 0) ? CAN[3] : CAN[1];
              if (y >= PT) c = y === PT ? PAVE[3] : y < PT + 4 ? ((q % 6 === 0 && y > PT) ? PAVE[1] : PAVE[2]) : y === PT + 4 ? hx('#e8c040') : y === PT + 5 ? PAVE[3] : PAVE[0];
              if (c !== -1) d[y * n + x] = c;
            }
          } else {
            // Iron truss bridge flashing past the glass!
            const bq = q % 14;
            d[(VY1 - 3) * n + x] = BRIDGE_C[2]; d[(VY1 - 2) * n + x] = BRIDGE_C[1]; d[(VY1 - 1) * n + x] = BRIDGE_C[0];
            d[(VY0 + 6) * n + x] = BRIDGE_C[2]; d[(VY0 + 7) * n + x] = BRIDGE_C[0];
            if (bq < 2) for (let y = VY0 + 6; y < VY1; y++) d[y * n + x] = bq === 0 ? BRIDGE_C[2] : BRIDGE_C[1];
            else {
              const diag = VY0 + 7 + Math.round((bq < 7 ? bq : 14 - bq) * 2.8);
              if (diag >= VY0 + 6 && diag < VY1 - 2) { d[diag * n + x] = BRIDGE_C[1]; d[(diag + 1) * n + x] = BRIDGE_C[0]; }
            }
          }
        }
        // Station sprites
        for (const e of events) {
          if (e.type !== 'station') continue;
          for (let c = 8; c < e.len; c += 16) {
            const sx = Math.round(e.E + c - scroll); if (sx < -5 || sx > n + 4) continue;
            put(g, sx, VENT + 4, CAN[0]); rect(g, sx - 1, VENT + 5, 3, 1, lampOn ? winLit2 : CAN[3]);
            if (lampOn) fastGlow(g, sx + 0.5, VENT + 6, 5, winLit, 3, 0.3);
          }
          const bx = Math.round(e.E + 26 - scroll);
          if (bx > -16 && bx < n) { put(g, bx + 2, VENT + 4, ink); put(g, bx + 11, VENT + 4, ink); rect(g, bx, VENT + 5, 14, 5, ink); rect(g, bx + 1, VENT + 6, 12, 3, SIGN); for (let i = 0; i < 4; i++) rect(g, bx + 2 + i * 3, VENT + 7, 2, 1, hx('#f0ece0')); }
          const cx = Math.round(e.E + 58 - scroll);
          if (cx > -6 && cx < n + 6) { put(g, cx, VENT + 4, ink); K.ell(g, cx + 0.5, VENT + 7.5, 2.6, 2.6, ink); K.ell(g, cx + 0.5, VENT + 7.5, 1.8, 1.8, lampOn ? winLit2 : hx('#f0ece0')); put(g, cx, VENT + 7, ink); put(g, cx, VENT + 6, ink); put(g, cx + 1, VENT + 7, ink); }
          for (let p = 0; p < 4; p++) {
            const px = Math.round(e.E + 10 + p * 18 + K.hash(e.id, p, seed) * 8 - scroll);
            if (px < -4 || px > n + 3) continue;
            const coat = K.tones(lightOf(COATS[Math.floor(K.hash(e.id, p + 20, seed) * COATS.length)], 1));
            const kind = K.hash(e.id, p + 9, seed);
            if (kind < 0.25) { rect(g, px - 3, PT - 3, 7, 1, PAVE[0]); rect(g, px - 3, PT - 2, 7, 1, BENCH); rect(g, px - 3, PT - 1, 1, 2, ink); rect(g, px + 3, PT - 1, 1, 2, ink); continue; }
            const y0 = PT - 6 + (kind > 0.8 ? 1 : 0);
            rect(g, px - 1, y0 - 1, 4, 8, ink);
            rect(g, px, y0, 2, 5, coat[2]); put(g, sunSide > 0 ? px + 1 : px, y0, coat[3]); rect(g, px, y0 + 5, 2, 2, ink);
            rect(g, px, y0 - 3, 2, 2, SKIN); rect(g, px - 1, y0 - 4, 4, 1, ink); rect(g, px - 1, y0 - 3, 1, 2, ink); rect(g, px + 2, y0 - 3, 1, 2, ink);
            if (kind > 0.6) rect(g, px, y0 - 3, 2, 1, coat[1]);
            if (K.hash(e.id, p + 5, seed) < 0.5) { rect(g, px + 2, y0 + 3, 3, 3, ink); rect(g, px + 3, y0 + 4, 2, 2, CASE); }
          }
        }

        // Weather on and through the glass
        if (weather === 'Rain') for (let k = 0; k < 22; k++) {
          const sp = 0.6 + K.hash(k, 30, seed), x = VX1 - ((K.hash(k, 31, seed) * 60 + t * 9 * sp) % 60), y = VY0 + ((K.hash(k, 32, seed) * 40 + t * 3 * sp) % (VY1 - VY0));
          for (let j = 0; j < 3; j++) { const xx = Math.round(x + j), yy = Math.round(y - j * 0.4); if (xx >= 0 && xx < n && yy >= 0 && yy < n) d[yy * n + xx] = mix(d[yy * n + xx], mix(low, WHITE, 0.5), j ? 0.35 : 0.6); }
        } else if (weather === 'Snow') for (let k = 0; k < 14; k++) {
          const sp = 0.5 + K.hash(k, 30, seed), x = VX1 - ((K.hash(k, 31, seed) * 60 + t * 20 * sp) % 60), y = VY0 + ((K.hash(k, 32, seed) * 40 + t * 5 * sp) % (VY1 - VY0));
          const c = mix(WHITE, sky[3], night ? 0.3 : 0.1); put(g, x, y, c); put(g, x + 1, y, mix(c, sky[3], 0.45));
        } else if (weather === 'Blossom') for (let k = 0; k < 16; k++) {
          const sp = 0.7 + K.hash(k, 30, seed), x = VX1 - ((K.hash(k, 31, seed) * 60 + t * 18 * sp) % 60), y = VY0 + ((K.hash(k, 32, seed) * 40 + t * 4 * sp + Math.sin(t * 3 + k) * 2) % (VY1 - VY0));
          put(g, x, y, petalC[k % 3]);
        }

        // Interactive locomotive steam puffs & warm glass hold ring
        for (let i = steamPuffs.length - 1; i >= 0; i--) {
          const sf = steamPuffs[i], age = t - sf.born;
          if (age > 1.1) { steamPuffs.splice(i, 1); continue; }
          const sx = sf.x + sf.vx * age, sy = sf.y + sf.vy * age;
          K.ell(g, sx, sy, sf.r + age * 1.2, sf.r * 0.8 + age * 0.9, (x, y) => mix(d[y * n + x], WHITE, 0.55 * (1 - age * 0.85)));
        }
        if (held && pyIn < 35) {
          fastGlow(g, pxIn, pyIn, 6, hx('#fff0c8'), 3, 0.32);
          ring(g, pxIn, pyIn, 2.4, WHITE);
        }

        // Soft glare band across glass
        for (let y = VY0; y < VY1; y++) for (let j = 0; j < 2; j++) {
          const x = VX1 - 9 - (y - VY0) + j * 3;
          if (x >= VX0 && x < VX1) d[y * n + x] = mix(d[y * n + x], night ? hx('#ffd8a0') : WHITE, dark > 0.5 ? 0.12 : 0.07);
        }

        // Blit carriage via compact index list
        const lampK = night ? 1 : dark;
        if (lampK <= 0) { for (let j = 0; j < cabLen; j++) d[cabIdxA[j]] = cabDayA[j]; }
        else if (lampK >= 1) { for (let j = 0; j < cabLen; j++) d[cabIdxA[j]] = cabLampA[j]; }
        else { for (let j = 0; j < cabLen; j++) d[cabIdxA[j]] = mix(cabDayA[j], cabLampA[j], lampK); }

        // Cup trembling at rail joints or tapped clink
        const jp = scroll % 40, step = speed * dt + 0.01, jig = (jp < step || (jp >= 6 && jp < 6 + step) || (t - clinkT < 0.25)) ? 1 : 0;
        const CT = cupC.map(c => mix(c, night || dark > 0.5 ? hx('#ffcf8a') : TM.key, 0.1)), cy1 = 36 - jig, cy0 = cy1 - 6;
        K.ell(Lc, cupX + 0.5, cy1 + 0.2, 5.6, 1.4, CT[2]); rect(Lc, cupX - 4, cy1, 10, 1, CT[1]);
        K.lathe(Lc, cupX + 0.5, cy0, cy1, v => 3.6 - v * 0.6, CT, -0.6 * sunSide);
        const hs = cupX < 25 ? -1 : 1, hxp = hs > 0 ? cupX + 4 : cupX - 4;
        put(Lc, hxp, cy0 + 1, CT[1]); put(Lc, hxp + hs, cy0 + 1, CT[1]); put(Lc, hxp + hs, cy0 + 2, CT[1]); put(Lc, hxp + hs, cy0 + 3, CT[1]); put(Lc, hxp, cy0 + 3, CT[1]);
        commitBox(g, Lc, cupX - 6, cy0 - 2, cupX + 7, cy1 + 3, ink);
        rect(g, cupX - 3, cy0 - 1, 8, 1, CT[3]); rect(g, cupX - 2, cy0 - 1, 6, 1, hx('#6a3a1c')); put(g, cupX - 3, cy0, CT[3]); put(g, cupX + 4, cy0, CT[3]);
        rect(g, cupX - 2, cy0, 6, 1, CT[1]);
        const shiv = Math.floor(scroll / 3) % 2;
        put(g, cupX - 1 + (jig ? 2 : shiv), cy0 - 1, hx('#b07040')); if (jig) put(g, cupX + 3, cy0 - 1, hx('#b07040'));
        rect(g, cupX - 3, cy0 - 2, 8, 1, ink);
        if (t - clinkT < 0.35) { put(g, cupX - 4, cy0 - 3, WHITE); put(g, cupX + 5, cy0 - 2, hx('#ffe28a')); }
        for (let w = 0; w < 2; w++) for (let j = 0; j < 6; j++) {
          const yy = cy0 - 3 - j - ((t * 3 + w * 3) % 2 | 0), xx = Math.round(cupX - 1 + w * 3 + Math.sin(j * 0.8 + t * 1.6 + w * 2) * 1.2);
          const a = (1 - j / 6) * (night ? 0.42 : 0.45);
          if (yy >= 0 && xx >= 0 && xx < n) d[yy * n + xx] = mix(d[yy * n + xx], hx('#f4eee4'), Math.ceil(a * 3) / 3);
        }

        // Table items (5 distinct props!)
        const ic = night || dark > 0.5 ? c => mix(c, hx('#ffcf8a'), 0.1) : c => c;
        if (item === 'Ticket') {
          const tx = itemX; rect(g, tx, 36, 7, 2, ic(hx('#efe6c8'))); rect(g, tx + 1, 36, 5, 1, ic(hx('#f8f2de'))); rect(g, tx + 4, 37, 2, 1, ic(hx('#c84a3a'))); rect(g, tx, 38, 7, 1, ic(hx('#a89a7a')));
        } else if (item === 'Book') {
          rect(g, itemX - 1, 35, 10, 3, ic(bookC[2])); rect(g, itemX - 1, 35, 10, 1, ic(bookC[3])); rect(g, itemX, 37, 9, 1, ic(hx('#efe6d0'))); rect(g, itemX - 1, 38, 10, 1, ink);
        } else if (item === 'Apple') {
          K.ell(g, itemX + 1.5, 35.5, 2.2, 2, (x, y, nx, ny) => ic(nx * sunSide - ny > 0.6 ? hx('#ec6a4a') : hx('#c8302a'))); put(g, itemX + 1, 33, ic(hx('#5a3a20'))); put(g, itemX + 2, 33, ic(hx('#5aa040'))); rect(g, itemX - 1, 38, 5, 1, ink);
        } else if (item === 'Compass') {
          K.ell(g, itemX + 2, 36.2, 2.8, 1.8, ic(hx('#d4a84c'))); K.ell(g, itemX + 2, 36.2, 1.8, 1.1, ic(hx('#f4eedc'))); put(g, itemX + 2, 36, ic(hx('#c83830'))); put(g, itemX + 3, 36, ink);
        } else if (item === 'Bento') {
          rect(g, itemX - 1, 34, 9, 4, ink); rect(g, itemX, 35, 7, 2, ic(hx('#b84434'))); rect(g, itemX + 1, 35, 5, 1, ic(hx('#e8b854'))); rect(g, itemX - 1, 33, 9, 1, ic(hx('#d8b882')));
        }
        // Rare Find Tier 1: Golden Pocket Watch & dangling chain gleaming on the carriage table!
        if (rf.tier === 1) {
          const wx = Math.round((cupX + itemX) * 0.5), wy = 42;
          const g0 = hx('#8c5a10'), g1 = hx('#e4ac28'), g2 = hx('#fff08a'), fc = hx('#f8f2e0');
          // Dangling gold fob chain draped over table edge
          put(g, wx + 3, wy, g1); put(g, wx + 4, wy + 1, g0); put(g, wx + 5, wy + 2, g1); put(g, wx + 5, wy + 3, g2);
          // Open golden watch case + ivory clock face + ticking hand
          rect(g, wx - 2, wy - 2, 5, 5, g0); rect(g, wx - 2, wy - 2, 5, 4, g1);
          rect(g, wx - 1, wy - 1, 3, 3, fc); put(g, wx, wy - 3, g2); // crown ring
          put(g, wx, wy, ink);
          const tk = ((t * 2) | 0) % 4;
          put(g, wx + (tk === 1 ? 1 : tk === 3 ? -1 : 0), wy + (tk === 0 ? -1 : tk === 2 ? 1 : 0), hx('#c83830'));
          if (((t * 4) | 0) % 3 === 0) put(g, wx - 2, wy - 2, WHITE);
        }
        // Rare Find Tier 2: Secret Window Cat curled on the window sill watching the view go by!
        if (rf.tier === 2) {
          const cx0 = cupX < 25 ? 40 : 9, cy0 = 33;
          const c0 = rfCatGinger ? hx('#8a4218') : hx('#22202c'), c1 = rfCatGinger ? hx('#d87c36') : hx('#484658'), c2 = rfCatGinger ? hx('#f6bc76') : hx('#ece8e0');
          const earT = Math.sin(t * 2.5) > 0.65 ? -1 : 0, tailS = Math.sin(t * 3.4) > 0 ? 1 : 0;
          // Curled cat silhouette looking out the window (back & perked ears + tail)
          rect(g, cx0 - 2, cy0 - 2, 5, 3, c1); rect(g, cx0 - 1, cy0 - 2, 3, 1, c2);
          rect(g, cx0 - 1, cy0 - 5, 3, 3, c1);
          put(g, cx0 - 1, cy0 - 6 + earT, c0); put(g, cx0 + 1, cy0 - 6, c0); // twitching ears
          put(g, cx0 - 3, cy0, c0); put(g, cx0 - 4, cy0 - 1 - tailS, c1); put(g, cx0 - 4, cy0 - 2 - tailS, c2); // swishing tail
        }
      };
    },
  });

  // ================================================================
  // 2. PAPER PLANES
  // ================================================================
  function tri(L, ax, ay, bx, by, cx, cy, fn) {
    const { n, d } = L, area = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
    if (Math.abs(area) < 0.05) return;
    const x0 = Math.max(0, Math.floor(Math.min(ax, bx, cx))), x1 = Math.min(n - 1, Math.ceil(Math.max(ax, bx, cx)));
    const y0 = Math.max(0, Math.floor(Math.min(ay, by, cy))), y1 = Math.min(n - 1, Math.ceil(Math.max(ay, by, cy)));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const px = x + 0.5, py = y + 0.5;
      const w0 = ((bx - px) * (cy - py) - (by - py) * (cx - px)) / area;
      const w1 = ((cx - px) * (ay - py) - (cy - py) * (ax - px)) / area;
      const w2 = 1 - w0 - w1;
      if (w0 < -0.02 || w1 < -0.02 || w2 < -0.02) continue;
      const c = fn(x, y, w0, w1, w2);
      if (c) d[y * n + x] = c;
    }
  }
  const PLANE_TIMES = {
    Morning: { sky: pal(['#5a8ccc', '#6e9ed6', '#88b2de', '#a6c6e6', '#c6dcec']), sun: hx('#fffbea'), key: hx('#fff2d0'), amb: hx('#5a6e96'), lit: 1, lamp: 0, slope: 0.7 },
    Golden: { sky: pal(['#4a5a9a', '#7a6a9e', '#b47a8e', '#e69a7a', '#f8c486']), sun: hx('#fff0c0'), key: hx('#ffbe78'), amb: hx('#4a4270'), lit: 0.85, lamp: 0, slope: 1.6 },
    Dusk: { sky: pal(['#1a1c46', '#262a5c', '#3a3a70', '#5a4a80', '#8a5a84']), sun: hx('#ffd9a0'), key: hx('#ffcf8a'), amb: hx('#22244a'), lit: 0.52, lamp: 1, slope: 0 },
    Rainy: { sky: pal(['#384c66', '#4a607a', '#627890', '#7e94a8', '#9eb0be']), sun: hx('#dbe6ee'), key: hx('#ffe0a8'), amb: hx('#36445c'), lit: 0.65, lamp: 1, slope: 0, rain: 1 },
  };
  const PAPERS = {
    White: ['#f6f2e8'],
    Lined: ['#f2eee0'],
    Coloured: ['#f4a2b0', '#94c6f0', '#f4d672', '#a8da9a', '#cbaaea'],
    Newsprint: ['#ddd8c8'],
    'Origami Foil': ['#f6cf66', '#66c8d8', '#ec8698', '#d8a4f0'],
  };
  const DART = [[0.5, 0, 0.02], [-0.5, 0, 0], [-0.5, 0.36, 0.09], [-0.5, -0.36, 0.09], [0.22, 0, 0], [-0.42, 0, -0.17]];
  const DART_FACES = [[0, 1, 2], [0, 1, 3], [4, 1, 5]];
  const v3 = {
    cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
    dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
    norm: a => { const m = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / m, a[1] / m, a[2] / m]; },
  };

  add({
    name: 'Paper Planes', countTraits: ["Setting","Time","Trail","Rare Find"], seed: 2, sizes: [50], fps: 12,
    interactive: 'Tap anywhere to launch a looping paper plane with an air puff; hold & drag to blow a wind gust that steers and lifts the planes.',
    recipe: 'Folded paper planes glide, swoop and loop the loop across a sunny classroom, over attic rooftops, through a sunlit library or across an arched stone courtyard, leaving trails as they go. White, lined, coloured, newsprint or metallic foil paper; morning, golden hour, dusk or rainy light; plus rare Circuit Gliders, Damascus Darts and Eclipse Wings editions.',
    make(R, U, g) {
      const { n, d } = g;
      const leg = legOf(g, 'Paper Planes', ['Circuit Gliders', 'Damascus Darts', 'Eclipse Wings']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');

      const seed = R.int(1, 999);
      const setting = wchoose(R, g, 'Classroom', [['Classroom', 34], ['Rooftops', 26], ['Library', 22], ['Courtyard', 18]]);
      const time = wchoose(R, g, 'Golden', [['Golden', 32], ['Morning', 28], ['Dusk', 22], ['Rainy', 18]]);
      const paper = wchoose(R, g, 'Mixed', [['Mixed', 28], ['White', 20], ['Lined', 18], ['Coloured', 16], ['Newsprint', 10], ['Origami Foil', 8]]);
      const cnt = R.int(2, 5), count = g.home ? 3 : Math.min(cnt, setting === 'Classroom' ? 4 : 5);
      const flow = wchoose(R, g, 0, [[0, 50], [1, 25], [-1, 25]]);
      const trailStyle = wchoose(R, g, 'Dotted', [['Dotted', 55], ['Ribbon', 25], ['Sparkle', 12], ['Chalk Dust', 8]]);
      const side = g.home ? 1 : R.sign();

      const rf = !leg ? rareOf(g, 'Paper Planes', 'Gold Foil Stars', 'Origami Crane') : { tier: 0, label: 'None', R: null };
      if (!leg) {
        T(g, 'Setting', setting);
        T(g, 'Time', time);
        T(g, 'Paper', paper);
        T(g, 'Planes', count);
        T(g, 'Trail', trailStyle);
        T(g, 'Rare Find', rf.label);
      }
      const rfCrane = rf.tier === 2 ? { dir: rf.R.bool() ? 1 : -1, y0: rf.R.range(9, 20), ph: rf.R.range(0, TAU) } : null;

      // ---- SHARED 3D FLIGHT & RENDER ENGINE (used by standard & customized per legendary) ----
      const Lp = K.layer(n), E = 0.62, cE = Math.cos(E), sE = Math.sin(E), CAM = [0, sE, cE];
      const bg = K.layer(n), B = bg.d;
      let ground = [[6, 44, 41]];
      let air = [6, 24], RL = 4.5, LD = 1.55, OFF = 15;
      let TM = PLANE_TIMES[time], ink = shade(TM.amb, 0.45), lampOn = TM.lamp > 0;
      let Ld = v3.norm([side * 0.55, 0.75, 0.3]);
      let legCfg = null;
      let sheetFn = null;
      let trailDark = mix(TM.amb, hx('#6a4a3a'), 0.4);
      let planeCount = count, planeSeed = seed, planeFlow = flow;
      let extraBgAnim = null;

      if (leg) {
        const LR = leg.R;
        planeSeed = LR.int(1, 999);
        planeCount = LR.int(3, 4);
        planeFlow = LR.pick([0, 1, -1]);
        const lSide = LR.sign();
        Ld = v3.norm([lSide * 0.6, 0.75, 0.25]);

        // ============================================================
        // LEGENDARY 0: CIRCUIT GLIDERS (Tron-like · Neon Circuit Conduit)
        // ============================================================
        if (leg.id === 0) {
          const busName = wpick(LR, [['Cyan Matrix', 40], ['Amber Overclock', 32], ['Magenta Core', 28]]);
          const brdName = wpick(LR, [['CPU Die', 38], ['Bus Grid', 34], ['Core Matrix', 28]]);
          const pktName = wpick(LR, [['Hard-Light', 55], ['Data Pulse', 45]]);
          T(g, 'Bus', busName); T(g, 'Board', brdName); T(g, 'Packet', pktName);

          const BUSES = {
            'Cyan Matrix': { bg: pal(['#050916', '#080f24', '#0c1632']), trace: hx('#163864'), glow: hx('#34ecff'), hi: hx('#dcfcff'), acc: hx('#ff42a8'), plane: pal(['#071024', '#0e2042', '#183a6e', '#2666a4', '#68f2ff']) },
            'Amber Overclock': { bg: pal(['#0e0814', '#160d20', '#20132e']), trace: hx('#4e2e1c'), glow: hx('#ffb82e'), hi: hx('#fff2c4'), acc: hx('#3ce8ff'), plane: pal(['#160c18', '#2c1722', '#4c2a22', '#8a4c22', '#ffd668']) },
            'Magenta Core': { bg: pal(['#09071a', '#110c2a', '#1a123c']), trace: hx('#401d5c'), glow: hx('#ff44b8'), hi: hx('#ffd8f4'), acc: hx('#44f0ff'), plane: pal(['#120a24', '#261246', '#461e72', '#8030a2', '#ff94dc']) },
          };
          const BC = BUSES[busName];
          ink = BC.glow;
          grad(bg, 0, n, BC.bg, 0, n, false);
          // Subtle matte silicon micro-grid
          for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
            if ((x % 6 === 0 || y % 6 === 0) && ((x + y) & 1)) B[y * n + x] = mix(B[y * n + x], BC.trace, 0.28);
          }
          // Precompute glowing PCB trace paths for animated zipping data packets
          const pcbPaths = [];
          const drawTrace = (pts, bright = false) => {
            const col = bright ? mix(BC.trace, BC.glow, 0.34) : BC.trace;
            for (let i = 0; i + 1 < pts.length; i++) line(bg, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], col);
            for (const [vx, vy] of pts) { put(bg, vx, vy, bright ? BC.glow : mix(BC.trace, BC.glow, 0.45)); }
            pcbPaths.push(pts);
          };

          if (brdName === 'CPU Die') {
            // Central silicon processor die with 45-degree bus traces fanning to edge pins
            drawTrace([[2, 8], [11, 8], [17, 14], [17, 18]], true);
            drawTrace([[2, 22], [10, 22], [16, 22]], false);
            drawTrace([[2, 37], [11, 37], [18, 30]], true);
            drawTrace([[47, 10], [38, 10], [32, 16]], true);
            drawTrace([[47, 25], [37, 25], [33, 25]], false);
            drawTrace([[47, 38], [38, 38], [31, 31]], true);
            drawTrace([[22, 2], [22, 11], [24, 13]], false);
            drawTrace([[28, 47], [28, 36], [26, 34]], true);
            const dieRim = mix(BC.trace, BC.glow, 0.55);
            rect(bg, 17, 14, 16, 16, BC.bg[0]);
            rect(bg, 17, 14, 16, 1, dieRim); rect(bg, 17, 29, 16, 1, dieRim);
            rect(bg, 17, 14, 1, 16, dieRim); rect(bg, 32, 14, 1, 16, dieRim);
            rect(bg, 20, 17, 10, 10, BC.bg[2]);
            rect(bg, 21, 18, 8, 1, BC.acc); rect(bg, 21, 25, 8, 1, dieRim);
            for (let k = 0; k < 4; k++) {
              put(bg, 19 + k * 4, 13, BC.glow); put(bg, 19 + k * 4, 30, BC.glow);
              put(bg, 16, 16 + k * 4, BC.glow); put(bg, 33, 16 + k * 4, BC.glow);
            }
            fastGlow(bg, 25, 22, 10, BC.glow, 3, 0.16);
          } else if (brdName === 'Bus Grid') {
            // Tron perspective neon floor grid + vertical silicon bus conduits
            for (let y = 35; y < n; y += 3) rect(bg, 0, y, n, 1, mix(BC.trace, BC.glow, (y - 34) / 28));
            for (let k = -4; k <= 4; k++) line(bg, 25 + k * 4, 35, 25 + k * 14, n - 1, BC.trace);
            rect(bg, 0, 35, n, 1, mix(BC.trace, BC.glow, 0.65));
            drawTrace([[4, 35], [4, 14], [11, 7], [22, 7]], true);
            drawTrace([[13, 35], [13, 18], [18, 13], [32, 13]], false);
            drawTrace([[36, 35], [36, 20], [42, 14], [47, 14]], true);
            drawTrace([[45, 35], [45, 7], [36, 7]], false);
            drawTrace([[2, 27], [18, 27], [24, 21], [47, 21]], true);
            // Dark silicon IC modules
            rect(bg, 19, 16, 8, 5, BC.bg[0]); rect(bg, 19, 16, 8, 1, BC.acc);
            rect(bg, 30, 24, 7, 5, BC.bg[0]); rect(bg, 30, 24, 7, 1, mix(BC.trace, BC.glow, 0.55));
          } else {
            // Core Matrix: dual glowing processor nodes linked by parallel diagonal highways
            drawTrace([[4, 12], [14, 12], [26, 24], [36, 24], [46, 34]], true);
            drawTrace([[4, 16], [12, 16], [24, 28], [34, 28], [46, 40]], false);
            drawTrace([[4, 38], [16, 38], [28, 26], [38, 16], [46, 16]], true);
            drawTrace([[14, 3], [14, 10], [22, 18], [46, 18]], false);
            drawTrace([[34, 46], [34, 36], [26, 28], [26, 6]], true);
            const nodeRim = mix(BC.trace, BC.glow, 0.55);
            for (const [cx, cy] of [[11, 13], [38, 34]]) {
              rect(bg, cx - 4, cy - 4, 9, 9, BC.bg[0]);
              rect(bg, cx - 4, cy - 4, 9, 1, nodeRim); rect(bg, cx - 4, cy + 4, 9, 1, nodeRim);
              rect(bg, cx - 4, cy - 4, 1, 9, nodeRim); rect(bg, cx + 4, cy - 4, 1, 9, nodeRim);
              rect(bg, cx - 1, cy - 1, 3, 3, mix(BC.bg[2], BC.acc, 0.7));
              fastGlow(bg, cx, cy, 6, BC.glow, 2, 0.18);
            }
          }
          // Crisp corner silicon bezel brackets
          rect(bg, 1, 1, 5, 1, BC.glow); rect(bg, 1, 1, 1, 5, BC.glow);
          rect(bg, n - 6, 1, 5, 1, BC.glow); rect(bg, n - 2, 1, 1, 5, BC.glow);
          rect(bg, 1, n - 2, 5, 1, BC.acc); rect(bg, 1, n - 6, 1, 5, BC.acc);
          rect(bg, n - 6, n - 2, 5, 1, BC.acc); rect(bg, n - 2, n - 6, 1, 5, BC.acc);

          // Precompute polyline segment lengths for fast zipping packets
          const pkRoutes = pcbPaths.map(pts => {
            const segs = []; let tot = 0;
            for (let i = 0; i + 1 < pts.length; i++) {
              const len = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]);
              segs.push({ x0: pts[i][0], y0: pts[i][1], dx: pts[i + 1][0] - pts[i][0], dy: pts[i + 1][1] - pts[i][1], len, s0: tot });
              tot += len;
            }
            return { segs, tot: Math.max(1, tot) };
          });
          const sampleRoute = (rt, dist) => {
            const d0 = ((dist % rt.tot) + rt.tot) % rt.tot;
            for (const s of rt.segs) if (d0 <= s.s0 + s.len) { const u = (d0 - s.s0) / Math.max(0.01, s.len); return [s.x0 + s.dx * u, s.y0 + s.dy * u]; }
            const last = rt.segs[rt.segs.length - 1]; return [last.x0 + last.dx, last.y0 + last.dy];
          };

          ground = [[6, 44, 41.5]];
          air = [6, 31]; RL = 5.2;
          sheetFn = () => ({ kind: 'Circuit', tn: BC.plane, rule: BC.glow, out: BC.glow, trail: BC.glow });
          trailDark = BC.hi;
          legCfg = { id: 0, bc: BC, pkt: pktName };
          extraBgAnim = (t) => {
            // Zipping luminous neon data packets racing along the PCB conduits!
            for (let r = 0; r < pkRoutes.length; r++) {
              const rt = pkRoutes[r], sp = 14 + (r % 3) * 5, head = t * sp + r * 11;
              const col = (r & 1) ? BC.acc : BC.glow;
              for (let j = 0; j < 4; j++) {
                const [px, py] = sampleRoute(rt, head - j * 1.4);
                put(g, px, py, j === 0 ? WHITE : j === 1 ? BC.hi : col);
              }
            }
          };
        }

        // ============================================================
        // LEGENDARY 1: DAMASCUS DARTS (Metal · Forged Damascus Steel)
        // ============================================================
        else if (leg.id === 1) {
          const fldName = wpick(LR, [['Cold Silver', 40], ['Blued Titanium', 32], ['Forge Ember', 28]]);
          const patName = wpick(LR, [['Wave Grain', 38], ['Feather Twist', 34], ['Raindrop Forge', 28]]);
          const edgName = wpick(LR, [['Quench Mist', 55], ['Grind Sparks', 45]]);
          T(g, 'Fold', fldName); T(g, 'Pattern', patName); T(g, 'Edge', edgName);

          const FOLDS = {
            'Cold Silver': { steel: pal(['#0d121d', '#182132', '#28364d', '#405372', '#6a82a4']), blade: pal(['#1a2334', '#3c4e68', '#7e94b4', '#ccdef4', '#ffffff']), acc: hx('#b4e2ff'), ember: hx('#9ad4ff'), out: hx('#070b14') },
            'Blued Titanium': { steel: pal(['#0b0f22', '#151c3a', '#24305c', '#3c4d88', '#6278bc']), blade: pal(['#161e3a', '#384a7c', '#748ec8', '#c6dcff', '#ffffff']), acc: hx('#98ccff'), ember: hx('#78b4ff'), out: hx('#070918') },
            'Forge Ember': { steel: pal(['#11111e', '#1e1f30', '#313348', '#4c506a', '#767c98']), blade: pal(['#202436', '#4a526a', '#909cb4', '#d8e4f2', '#ffffff']), acc: hx('#ff9c42'), ember: hx('#ff7a2e'), out: hx('#0a0b15') },
          };
          const DM = FOLDS[fldName];
          ink = DM.out;
          // Precompute forged rippled Damascus steel billet backdrop
          for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
            let v;
            if (patName === 'Wave Grain') {
              v = Math.sin(y * 0.62 + Math.sin(x * 0.16 + planeSeed) * 3.1 + Math.cos((x - y) * 0.11) * 1.5);
            } else if (patName === 'Feather Twist') {
              v = Math.sin(Math.abs(x - 25) * 0.64 + y * 0.42 + Math.sin(y * 0.26 + planeSeed) * 2.2);
            } else {
              // Elongated forged raindrop-Damascus steel grain (organic flowing folded billet!)
              const warp = Math.sin(x * 0.17 + planeSeed) * 2.4 + Math.cos(y * 0.22 - planeSeed) * 1.6;
              const rx1 = Math.hypot((x - 15) * 0.48, (y - 16) * 1.05), rx2 = Math.hypot((x - 36) * 0.48, (y - 28) * 1.05);
              v = Math.sin(Math.min(rx1, rx2) * 1.25 + warp + y * 0.35);
            }
            const band = (v * 0.5 + 0.5);
            // Specular metallic light sweep across upper diagonal so backdrop has rich depth & dark space
            const lightBias = clamp(1 - Math.hypot((x - (lSide > 0 ? 34 : 16)) / 38, (y - 11) / 34), 0, 1);
            const idx = clamp(Math.floor((band * 0.58 + lightBias * 0.42) * 4.2), 0, 4);
            let c = DM.steel[idx];
            if (fldName === 'Forge Ember' && y > 36) {
              const hot = clamp((y - 36) / 14, 0, 1);
              c = mix(c, hot > 0.6 ? hx('#ff8c34') : hx('#b83820'), hot * 0.55);
            }
            B[y * n + x] = c;
          }
          // Forged beveled steel anvil shelf along bottom with razor cold-silver specular edge
          rect(bg, 0, 42, n, 8, DM.steel[0]);
          rect(bg, 0, 42, n, 1, DM.blade[3]);
          rect(bg, 0, 43, n, 1, DM.steel[2]);
          for (let x = 4; x < n - 4; x += 10) put(bg, x, 45, DM.steel[3]);

          ground = [[6, 44, 41.5]];
          air = [6, 31]; RL = 5.0;
          sheetFn = () => ({ kind: 'Damascus', tn: DM.blade, rule: DM.steel[1], out: DM.out, trail: DM.acc });
          trailDark = WHITE;
          legCfg = { id: 1, dm: DM, edg: edgName, seed: planeSeed };
          extraBgAnim = (t) => {
            if (edgName === 'Grind Sparks') {
              // Flying white-hot grind sparks streaking across the dark steel backdrop
              for (let k = 0; k < 12; k++) {
                const ph = (t * (0.9 + (k % 3) * 0.35) + K.hash(k, 11, planeSeed)) % 1;
                const sx = 6 + ((K.hash(k, 12, planeSeed) * 38 + ph * 22 * (k & 1 ? 1 : -1)) + 48) % 44;
                const sy = 40 - ph * 34 + ph * ph * 14;
                put(g, sx, sy, ph < 0.35 ? WHITE : DM.ember);
                if (ph < 0.6) put(g, sx - (k & 1 ? 1 : -1), sy + 0.6, mix(DM.steel[1], DM.ember, 0.7));
              }
            } else {
              // Cool drifting quench mist motes + subtle specular glint sweep on anvil edge
              for (let k = 0; k < 10; k++) {
                const mx = (K.hash(k, 21, planeSeed) * n + t * (2.5 + (k % 3))) % n;
                const my = 40 - ((t * 3.5 + K.hash(k, 22, planeSeed) * 36) % 36);
                put(g, mx, my, (k & 1) ? DM.acc : DM.blade[3]);
              }
              const gx = Math.floor((t * 14) % n);
              put(g, gx, 42, WHITE); put(g, (gx + 1) % n, 42, WHITE);
            }
          };
        }

        // ============================================================
        // LEGENDARY 2: ECLIPSE WINGS (Astral/Space · Total Solar Eclipse)
        // ============================================================
        else {
          const corName = wpick(LR, [['Diamond Gold', 40], ['Crimson Prominence', 32], ['Astral Violet', 28]]);
          const cosName = wpick(LR, [['Corona Streamers', 38], ['Starfield Horizon', 34], ['Comet Veil', 28]]);
          const flrName = wpick(LR, [['Diamond Ring', 55], ['Solar Wind', 45]]);
          T(g, 'Corona', corName); T(g, 'Cosmos', cosName); T(g, 'Flare', flrName);

          const CORONAS = {
            'Diamond Gold': { v: pal(['#050612', '#090b1d', '#11142c']), cor: pal(['#5e1e18', '#b84220', '#f48c32', '#ffe078', '#fffce8']), rim: hx('#ffe480'), sil: pal(['#070814', '#0e1022', '#191b32', '#2e2a46', '#ffe480']) },
            'Crimson Prominence': { v: pal(['#090512', '#12091e', '#1e0f2e']), cor: pal(['#5c1228', '#b8243c', '#f25838', '#ffb864', '#fff6dc']), rim: hx('#ff9058'), sil: pal(['#0b0614', '#150b22', '#261434', '#3e2046', '#ff9460']) },
            'Astral Violet': { v: pal(['#050716', '#0a0d26', '#13183c']), cor: pal(['#282068', '#5446b8', '#68b4ee', '#bcf2ff', '#ffffff']), rim: hx('#b0f0ff'), sil: pal(['#060818', '#0d112a', '#182042', '#2c3662', '#b0f0ff']) },
          };
          const EC = CORONAS[corName];
          ink = EC.rim;
          const ex = lSide > 0 ? 31 : 19, ey = 18;
          const dx0 = ex + 4.4 * lSide, dy0 = ey - 4.4;
          grad(bg, 0, n, EC.v, 0, n, true);
          // Deep pitch cosmos starfield across entire void
          for (let k = 0; k < 50; k++) {
            const sx = 1 + K.hash(k, 1, planeSeed) * 48, sy = 1 + K.hash(k, 2, planeSeed) * 48;
            put(bg, sx, sy, K.hash(k, 3, planeSeed) > 0.78 ? WHITE : mix(EC.v[2], EC.rim, 0.55));
          }
          // Dramatic total solar eclipse corona & cosmic backdrop
          for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
            const dx = x + 0.5 - ex, dy = y + 0.5 - ey, dist = Math.hypot(dx, dy);
            const ang = Math.atan2(dy, dx);
            let glowK = 0;
            if (dist >= 6.0 && dist < 24) {
              const radial = Math.exp(-(dist - 6.0) / 4.2);
              const streamer = cosName === 'Corona Streamers'
                ? 0.45 + 0.9 * Math.pow(Math.abs(Math.cos(ang + 0.28 * lSide)), 3)
                : 0.55 + 0.35 * Math.sin(ang * 5 + planeSeed);
              glowK = clamp(radial * streamer, 0, 1);
            }
            if (cosName === 'Comet Veil') {
              const band = Math.abs((y - 26) - (x - 25) * -0.35 * lSide);
              if (band < 7) glowK = Math.max(glowK, (1 - band / 7) * 0.28);
            }
            if (glowK > 0.08) {
              const ci = clamp(Math.floor(glowK * 4.6), 0, 4);
              B[y * n + x] = mix(B[y * n + x], EC.cor[ci], clamp(glowK * 1.15, 0, 0.95));
            }
          }
          // Razor-hot incandescent inner eclipse corona + pitch-dark lunar umbra disc
          ring(bg, ex, ey, 6.7, EC.cor[3]);
          ring(bg, ex, ey, 6.3, WHITE);
          K.ell(bg, ex, ey, 6.0, 6.0, EC.v[0]);
          // Blazing diamond-ring gem on the eclipse rim!
          fastGlow(bg, dx0, dy0, 7.5, EC.cor[3], 4, 0.6);
          K.ell(bg, dx0, dy0, 1.9, 1.9, WHITE);
          for (let s = 1; s <= 6; s++) {
            const sc = s < 3 ? WHITE : s < 5 ? EC.cor[3] : EC.cor[2];
            put(bg, dx0 + s, dy0, sc); put(bg, dx0 - s, dy0, sc);
            put(bg, dx0, dy0 + s, sc); put(bg, dx0, dy0 - s, sc);
            if (s <= 3) {
              put(bg, dx0 + s, dy0 - s, EC.cor[3]); put(bg, dx0 - s, dy0 + s, EC.cor[3]);
            }
          }
          if (cosName === 'Starfield Horizon') {
            // Curved dark planetary limb silhouette at bottom with glowing atmospheric rim!
            for (let x = 0; x < n; x++) {
              const top = Math.round(41 + Math.pow((x - 25) / 22, 2) * 5);
              for (let y = top; y < n; y++) B[y * n + x] = y === top ? EC.cor[3] : y === top + 1 ? EC.cor[1] : EC.v[0];
            }
          }

          ground = [[8, 42, 42.5]];
          air = [6, 32]; RL = 5.0;
          sheetFn = () => ({ kind: 'Eclipse', tn: EC.sil, rule: WHITE, out: EC.rim, trail: EC.cor[3] });
          trailDark = WHITE;
          legCfg = { id: 2, ec: EC, ex, ey, dx0, dy0, flr: flrName };
          extraBgAnim = (t) => {
            // Live shimmering diamond-ring diffraction flare + coronal pulse!
            const pulse = 5 + Math.round(Math.sin(t * 5.2) * 2.2);
            put(g, dx0 + pulse, dy0, WHITE); put(g, dx0 - pulse, dy0, WHITE);
            put(g, dx0, dy0 + pulse, WHITE); put(g, dx0, dy0 - pulse, WHITE);
            if (flrName === 'Solar Wind') {
              const rw = 7.2 + ((t * 4.5) % 9);
              ring(g, ex, ey, rw, mix(EC.v[0], EC.cor[2], clamp(1 - (rw - 7.2) / 9, 0.15, 0.75)));
            } else {
              // Subtle orbiting solar prominence sparks around the eclipse rim
              for (let k = 0; k < 4; k++) {
                const a = t * 0.9 + k * 1.57;
                put(g, ex + Math.cos(a) * 7.4, ey + Math.sin(a) * 7.4, (k & 1) ? WHITE : EC.cor[3]);
              }
            }
          };
        }
      } else {
        // ---- STANDARD BACKGROUNDS (4 rich settings!) ----
        const lit = (c, k = 0) => {
          const l = mix(shade(c, 0.55 + 0.45 * TM.lit), TM.amb, lampOn ? 0.35 : 0.18);
          return k > 0 ? mix(l, TM.key, 0.25 * k) : k < 0 ? mix(l, TM.amb, -0.35 * k) : l;
        };
        const sky = TM.sky;

        if (setting === 'Classroom') {
          const wallC = K.tones(lit(hx(g.home ? '#eccf9e' : R.pick(['#eccf9e', '#e8c0a0', '#dcd4a4', '#e6d2ae'])))), panel = K.tones(lit(hx('#b88250')));
          const floorC = K.tones(lit(hx('#8e5e38'))), deskC = K.tones(lit(hx('#d4a464'))), leaf = K.tones(lit(hx(time === 'Golden' ? '#7a9a3a' : '#4a8a4a')));
          for (let y = 0; y < 31; y++) for (let x = 0; x < n; x++) {
            let c = y < 2 ? mix(wallC[2], wallC[1], 0.45) : wallC[2];
            if (y === 25) c = panel[3]; else if (y === 26) c = panel[1]; else if (y > 26) c = (x + 3) % 8 === 0 ? mix(panel[2], panel[1], 0.6) : y === 27 ? mix(panel[2], panel[1], 0.3) : panel[2];
            B[y * n + x] = c;
          }
          const wx0 = side > 0 ? 35 : 3, wx1 = wx0 + 12, wy0 = 3, wy1 = 19;
          const bx0 = side > 0 ? 3 : 24, bx1 = bx0 + 23, by0 = 7, by1 = 19, gx = side > 0 ? 27 : 17;
          grad(bg, wy0, wy1, sky, wx0, wx1);
          if (!lampOn) fastGlow(bg, side > 0 ? wx1 - 2 : wx0 + 2, wy0 + 2, 8, TM.sun, 3, 0.45);
          else for (let k = 0; k < 6; k++) put(bg, wx0 + 1 + K.hash(k, 1, seed) * 10, wy0 + 1 + K.hash(k, 2, seed) * 8, mix(sky[1], WHITE, 0.5));
          K.ell(bg, wx0 + (side > 0 ? 3 : 9), wy1 - 2, 5, 6, (x, y, nx, ny) => x < wx0 || x >= wx1 ? 0 : -ny + nx * side * 0.3 > 0.4 ? leaf[2] : leaf[1]);
          const frame = K.tones(lit(hx('#ece6d6'), 1));
          rect(bg, wx0 - 1, wy0 - 1, 14, 1, frame[2]); rect(bg, wx0 - 1, wy0, 1, wy1 - wy0, frame[2]); rect(bg, wx1, wy0, 1, wy1 - wy0, frame[1]);
          rect(bg, wx0 + 6, wy0, 1, wy1 - wy0, frame[2]); rect(bg, wx0, 11, 12, 1, frame[2]); rect(bg, wx0 - 2, wy1, 16, 2, frame[3]); rect(bg, wx0 - 2, wy1 + 2, 16, 1, wallC[0]);
          const px = side > 0 ? wx0 + 8 : wx0 + 1; rect(bg, px, wy1 - 3, 3, 3, lit(hx('#c06a3a'))); rect(bg, px, wy1 - 3, 3, 1, lit(hx('#d88a4a'), 1));
          K.ell(bg, px + 1.5, wy1 - 5, 2.4, 2, (x, y, nx, ny) => ny < -0.2 ? leaf[3] : leaf[2]);

          const board = pal(['#1a3430', '#24443a', '#2e5444']).map(c => lit(c)), wood = K.tones(lit(hx('#9a6a3c')));
          rect(bg, bx0 - 1, by0 - 1, bx1 - bx0 + 2, by1 - by0 + 2, wood[1]); rect(bg, bx0 - 1, by0 - 1, bx1 - bx0 + 2, 1, wood[3]);
          rect(bg, bx0, by0, bx1 - bx0, by1 - by0, board[2]); rect(bg, bx0, by1 - 2, bx1 - bx0, 2, board[1]);
          rect(bg, bx0 - 2, by1 + 1, bx1 - bx0 + 4, 1, wood[3]); rect(bg, bx0 - 2, by1 + 2, bx1 - bx0 + 4, 1, wood[0]);
          rect(bg, bx0 + 3, by1, 3, 1, lit(hx('#f4f2ea'), 1)); rect(bg, bx0 + 8, by1, 2, 1, lit(hx('#f0b0b8'), 1)); rect(bg, bx1 - 6, by1, 4, 1, lit(hx('#5a4a44')));
          const chalk = mix(lit(hx('#eeeadc'), 1), board[2], 0.3), chalk2 = mix(lit(hx(R.pick(['#f2d870', '#f2a0b0', '#a0d0f0'])), 1), board[2], 0.35);
          const cp = (x, y, c) => { if (x >= bx0 && x < bx1 && y >= by0 && y < by1 - 1) put(bg, x, y, c); };
          const doodles = {
            sun(x, y, c) { for (let a = 0; a < 16; a++) cp(Math.round(x + 2 * Math.cos(a / 16 * TAU)), Math.round(y + 2 * Math.sin(a / 16 * TAU)), c); for (let a = 0; a < 8; a++) cp(Math.round(x + 3.6 * Math.cos(a / 8 * TAU)), Math.round(y + 3.6 * Math.sin(a / 8 * TAU)), c); },
            house(x, y, c) { x = Math.round(x - 2); y = Math.round(y - 1); for (let q = 0; q < 5; q++) { cp(x + q, y + 4, c); cp(x + q, y, c); } for (let q = 0; q < 4; q++) { cp(x, y + q, c); cp(x + 4, y + q, c); } cp(x + 1, y - 1, c); cp(x + 2, y - 2, c); cp(x + 3, y - 1, c); cp(x + 2, y + 3, c); },
            flower(x, y, c) { x = Math.round(x); y = Math.round(y - 1); for (const [a, b] of [[0, -1], [-1, 0], [1, 0], [0, 1]]) { cp(x + a * 2, y + b * 2, c); cp(x + a * 2 + (b ? 1 : 0), y + b * 2 + (a ? 1 : 0), c); } for (let q = 2; q < 6; q++) cp(x, y + q + 1, c); cp(x + 1, y + 4, c); },
            waves(x, y, c) { for (let q = -4; q <= 4; q++) { cp(Math.round(x + q), Math.round(y - 1 + Math.sin(q * 1.2)), c); cp(Math.round(x + q), Math.round(y + 2 + Math.sin(q * 1.2 + 1)), c); } },
            star(x, y, c) { x = Math.round(x); y = Math.round(y); for (let q = -2; q <= 2; q++) { cp(x + q, y, c); cp(x, y + q, c); } cp(x - 1, y - 1, c); cp(x + 1, y + 1, c); cp(x + 1, y - 1, c); cp(x - 1, y + 1, c); },
            plane(x, y, c) { x = Math.round(x); y = Math.round(y); for (let q = 0; q < 5; q++) { cp(x - 2 + q, y - (q >> 1) + 2, c); cp(x - 2 + q, y + 2, c); } cp(x + 3, y + 1, c); for (let q = 0; q < 3; q++) cp(x - 4 - q * 2, y + 3 - q, c); },
          };
          const picks = R.shuffle(Object.keys(doodles)).slice(0, 3), cols = [chalk, chalk2, chalk];
          picks.forEach((k, i) => doodles[k](bx0 + 4.5 + i * 7, by0 + (i === 1 ? 4.5 : 6), cols[i]));

          const sheets = [[gx + 1, 7, 5, 6], [gx + 2, 15, 4, 5]].slice(0, g.home || R.bool(0.6) ? 2 : 1);
          sheets.forEach(([x, y, w, h], i) => {
            rect(bg, x + 1, y + 1, w, h, mix(wallC[2], TM.amb, 0.35));
            rect(bg, x, y, w, h, lit(hx(i ? '#f6e6b0' : '#f4f0e4'), 1));
            if (i === 0) { K.ell(bg, x + 1.5, y + 1.8, 1.2, 1.2, lit(hx('#f0a840'))); rect(bg, x + 1, y + h - 2, w - 2, 1, lit(hx('#5aa050'))); put(bg, x + 3, y + 3, lit(hx('#c0503a'))); }
            else { rect(bg, x + 1, y + 1, 2, 2, lit(hx('#6a90d0'))); rect(bg, x + 1, y + 3, w - 2, 1, lit(hx('#8aa0b0'))); }
            put(bg, x + (w >> 1), y, lit(hx('#d83c3c'), 1));
          });
          for (let y = 31; y < n; y++) for (let x = 0; x < n; x++) {
            const row = (y - 32) >> 1, joint = (x + Math.floor(K.hash(row, 3, seed) * 11)) % 11 === 0;
            B[y * n + x] = y === 31 ? floorC[0] : (y - 32) % 2 === 1 || joint ? mix(floorC[2], floorC[1], 0.55) : (row & 1) ? floorC[2] : mix(floorC[2], floorC[3], 0.2);
          }
          const ax = g.home ? 22 : R.int(16, 28), aw = 5, dy0 = 39, dy1 = 45;
          for (const [x0, x1] of [[-2, ax], [ax + aw, n + 2]]) {
            for (let y = dy0; y < n; y++) for (let x = Math.max(0, x0); x < Math.min(n, x1); x++) {
              if ((y === dy0 || y === dy1 + 1) && (x === x0 || x === x1 - 1)) continue;
              let c;
              if (y === dy0) c = deskC[3];
              else if (y <= dy1) c = K.hash(y, Math.floor((x + y * 7) / 9), 5) < 0.18 ? mix(deskC[2], deskC[1], 0.35) : deskC[2];
              else if (y <= dy1 + 2) c = y === dy1 + 1 ? deskC[1] : mix(deskC[1], deskC[0], 0.5);
              else c = (x === x0 + 2 || x === x1 - 3) ? deskC[0] : mix(floorC[0], TM.amb, 0.45);
              B[y * n + x] = c;
            }
          }
          for (let y = dy0; y < n; y++) for (let x = ax; x < ax + aw; x++) B[y * n + x] = mix(mix(floorC[2], floorC[1], (y & 1) * 0.4), TM.amb, 0.3);
          const deskA = [2, ax - 2], deskB = [ax + aw + 2, n - 2];
          const book = R.pick(['#c0503e', '#3e6aa8', '#4a8a5a']), bx = side > 0 ? deskA[0] + 2 : deskB[1] - 9;
          rect(bg, bx + 1, dy0 + 3, 7, 3, mix(deskC[2], TM.amb, 0.4)); rect(bg, bx, dy0 + 2, 7, 3, lit(hx(book))); rect(bg, bx, dy0 + 2, 7, 1, lit(hx(book), 1)); rect(bg, bx + 6, dy0 + 2, 1, 3, lit(hx('#f2ead6'), 1));
          const ps = side > 0 ? deskB[1] - 8 : deskA[0] + 2;
          rect(bg, ps + 1, dy0 + 2, 5, 3, mix(deskC[2], TM.amb, 0.35)); rect(bg, ps, dy0 + 1, 5, 3, lit(hx('#f0ece0'), 1)); rect(bg, ps, dy0 + 3, 5, 1, lit(hx('#dcd6c6')));
          const pc = side > 0 ? deskA[1] - 7 : deskB[0] + 1; rect(bg, pc, dy1 - 1, 5, 1, lit(hx('#e8b440'), 1)); put(bg, pc + 5, dy1 - 1, lit(hx('#e8c8a0'))); put(bg, pc - 1, dy1 - 1, lit(hx('#e88a90')));
          ground = [[deskA[0] + 4, deskA[1] - 4, dy0 + 1.5], [deskB[0] + 4, deskB[1] - 4, dy0 + 1.5]];
          air = [6, 22]; RL = 4.2;
          if (!lampOn) {
            for (let y = 31; y < n; y++) for (let x = 0; x < n; x++) {
              const xs = x + side * (TM.slope * 9 + (y - 31) * TM.slope * 0.55), top = (y >= dy0 && y <= dy1) || y < dy0;
              if (!top || xs < wx0 - 1 || xs >= wx1 + 1 || (y >= dy0 && Math.abs(xs - (wx0 + 6)) < 0.6)) continue;
              B[y * n + x] = mix(B[y * n + x], TM.key, y >= dy0 ? 0.32 : 0.28);
            }
          } else {
            fastGlow(bg, n / 2, -6, 32, TM.key, 5, 0.28);
            for (const lx of [n * 0.27, n * 0.73]) K.ell(bg, lx, dy0 + 3, 9, 3, (x, y, nx, ny) => y >= dy0 && y <= dy1 ? mix(B[y * n + x], TM.key, 0.3 * (1 - nx * nx - ny * ny > 0.4 ? 1 : 0.5)) : 0);
          }
        } else if (setting === 'Rooftops') {
          const sunX = side > 0 ? n * 0.82 : n * 0.18;
          grad(bg, 0, 35, sky);
          if (!lampOn) { fastGlow(bg, sunX, 9, 12, TM.sun, 4, time === 'Golden' ? 0.45 : 0.3); K.ell(bg, sunX, 9, 2.6, 2.6, TM.sun); }
          else if (!TM.rain) { for (let k = 0; k < 20; k++) put(bg, 4 + K.hash(k, 1, seed) * (n - 8), K.hash(k, 2, seed) * 16, mix(sky[1], WHITE, 0.45)); K.ell(bg, sunX, 7, 2, 2, hx('#f2eed6')); }
          const low = sky[sky.length - 1], far = mix(mix(lit(hx('#6a6a88')), low, 0.5), TM.amb, 0.1), farLit = mix(far, TM.key, 0.25);
          for (let x = 0, k = 0; x < n; k++) {
            const w = R.int(3, 7), h = R.int(2, 6), kind = R.pick(['b', 'b', 'b', 'spire', 'tree']);
            for (let q = 0; q < w && x + q < n; q++) {
              let top = 25 - h;
              if (kind === 'spire') top = 25 - h - Math.max(0, 4 - Math.abs(q - (w >> 1)) * 3);
              if (kind === 'tree') top = 25 - Math.round(2 + 1.5 * Math.sin((q + 0.5) / w * Math.PI));
              for (let y = top; y < 30; y++) B[y * n + x + q] = y === top && (q < w / 2) === (side < 0) ? farLit : far;
              if (lampOn && kind === 'b' && K.hash(x + q, k, seed) < 0.15) put(bg, x + q, top + 2, mix(hx('#ffc860'), far, 0.4));
            }
            x += w;
          }
          const roofCols = pal(['#a84a36', '#5e5a72', '#8a5a40', '#4e6078']), wallCols = pal(['#e2d2b0', '#d0a478', '#c4b8ac', '#e8dcc6', '#b8c4b0']);
          for (let x0 = -R.int(0, 5); x0 < n;) {
            const w = R.int(9, 12), wh = R.int(4, 6), rh = Math.round(w / 2 * R.range(0.7, 1)), base = 34, top = base - wh;
            const rc = K.tones(mix(lit(R.pick(roofCols)), low, 0.15)), wc = K.tones(mix(lit(R.pick(wallCols)), low, 0.15));
            const chim = R.bool(0.6) ? x0 + R.int(2, w - 3) : -99;
            for (let y = top - rh; y < base; y++) for (let x = x0; x < x0 + w; x++) {
              if (x < 0 || x >= n) continue;
              const dx = Math.abs(x + 0.5 - (x0 + w / 2)), ry = top - rh + dx * rh / (w / 2);
              if (y < top) { if (y + 0.5 < ry) continue; B[y * n + x] = y + 0.5 - ry < 1 ? rc[4] : ((x + 0.5 < x0 + w / 2) === (side < 0) ? rc[3] : rc[2]); continue; }
              const wq = (x - x0 - 1) % 4, wy = (y - top) % 3;
              let c = y === top ? wc[1] : (x === x0 || x === x0 + w - 1) ? wc[1] : wc[2];
              if (wq >= 1 && wq < 3 && wy >= 1 && x > x0 + 1 && x < x0 + w - 2 && y < base - 1) c = lampOn && K.hash(x0, x - wq, seed) < 0.6 ? (wy === 1 ? hx('#ffd27a') : hx('#ffc060')) : (wy === 1 ? mix(lit(hx('#9ab4c8'), 1), low, 0.2) : lit(hx('#4a5a6a')));
              B[y * n + x] = c;
            }
            if (chim > -99) { const cy = top - rh + Math.abs(chim + 1 - (x0 + w / 2)) * rh / (w / 2); rect(bg, chim, cy - 4, 2, 4, lit(hx('#9a5a44'))); rect(bg, chim - 1, cy - 4, 4, 1, lit(hx('#7a4a3a'))); }
            x0 += w + R.int(0, 2);
          }
          const tile = K.tones(lit(hx(g.home ? '#b4583c' : R.pick(['#b4583c', '#6a7084', '#a0704c'])))), ridgeY = 34, TW = 5;
          for (let y = ridgeY; y < 44; y++) for (let x = 0; x < n; x++) {
            if (y === ridgeY) { B[y * n + x] = tile[4]; continue; }
            const row = Math.floor((y - ridgeY - 1) / 3), ly = (y - ridgeY - 1) % 3, tx = (x + row * 2 + seed) % TW, k = side > 0 ? TW - 1 - tx : tx;
            B[y * n + x] = ly === 0 ? (k === 0 ? tile[1] : mix(tile[1], tile[0], 0.5)) : ly === 1 ? (k === TW - 1 ? tile[1] : k === 0 ? tile[3] : tile[2]) : (k === TW - 1 ? tile[2] : k === 0 ? tile[4] : tile[3]);
          }
          const fr = K.tones(lit(hx('#e8e2d4'), 1)), wallIn = K.tones(lit(hx('#7a6a7a'), -1));
          rect(bg, 0, 0, 3, n, wallIn[1]); rect(bg, n - 3, 0, 3, n, wallIn[1]); rect(bg, 3, 0, 1, n, fr[2]); rect(bg, n - 4, 0, 1, n, fr[1]);
          rect(bg, 0, 44, n, 6, fr[2]); rect(bg, 0, 44, n, 1, fr[3]); rect(bg, 0, 46, n, 4, wallIn[1]); rect(bg, 0, 45, n, 1, fr[1]);
          const potX = side > 0 ? 39 : 6; rect(bg, potX, 41, 4, 3, lit(hx('#c06a3a'))); rect(bg, potX, 41, 4, 1, lit(hx('#d88a4a'), 1));
          const leaf = K.tones(lit(hx('#4a8a4a'))); K.ell(bg, potX + 2, 38.5, 3, 2.6, (x, y, nx, ny) => ny < -0.2 ? leaf[3] : leaf[2]);
          ground = side > 0 ? [[8, 32, 38.5]] : [[17, 42, 38.5]];
          air = [6, 27]; RL = 5;
        } else if (setting === 'Library') {
          // Tall wood-paneled library with arched window, colourful book spines, reading table & warm lamp!
          const shelfW = K.tones(lit(hx('#7a4d30'))), wallW = K.tones(lit(hx('#4a3c48'))), tableW = K.tones(lit(hx('#a86e3c')));
          const spines = pal(['#b84238', '#38629a', '#488858', '#d4a038', '#8a4878', '#c8723a', '#4e7a8a']).map(c => lit(c));
          rect(bg, 0, 0, n, 38, wallW[1]);
          // Arched tall window in centre-side
          const ax0 = side > 0 ? 29 : 5, aw = 16;
          for (let y = 2; y < 29; y++) for (let x = ax0; x < ax0 + aw; x++) {
            const dx = (x + 0.5 - (ax0 + aw / 2)) / (aw / 2);
            const inArch = y >= 10 || (dx * dx + Math.pow((10 - y) / 8, 2) <= 1);
            if (!inArch) continue;
            const si = clamp(Math.floor((y - 2) / 27 * sky.length), 0, sky.length - 1);
            B[y * n + x] = sky[si];
          }
          // Mullions
          rect(bg, ax0 + (aw >> 1), 2, 1, 27, shelfW[1]); rect(bg, ax0, 14, aw, 1, shelfW[1]); rect(bg, ax0, 22, aw, 1, shelfW[1]);
          // Bookshelf wall opposite window
          const sx0 = side > 0 ? 1 : 23, sx1 = side > 0 ? 27 : 49;
          rect(bg, sx0, 1, sx1 - sx0, 35, shelfW[0]);
          for (let row = 0; row < 4; row++) {
            const sy = 3 + row * 8;
            rect(bg, sx0, sy + 6, sx1 - sx0, 2, shelfW[2]); rect(bg, sx0, sy + 6, sx1 - sx0, 1, shelfW[3]);
            for (let x = sx0 + 1; x < sx1 - 2;) {
              const bw = 2 + (K.hash(x, row, seed) > 0.65 ? 1 : 0);
              const bh = 4 + (K.hash(x, row + 9, seed) > 0.4 ? 1 : 0);
              const sc = spines[Math.floor(K.hash(x, row + 17, seed) * spines.length)];
              rect(bg, x, sy + 6 - bh, bw, bh, sc);
              put(bg, x, sy + 6 - bh + 1, mix(sc, WHITE, 0.3));
              x += bw + (K.hash(x, row + 3, seed) < 0.15 ? 2 : 0);
            }
          }
          // Reading table across foreground + glowing banker's lamp
          rect(bg, 0, 37, n, 13, wallW[0]);
          rect(bg, 2, 38, n - 4, 6, tableW[2]); rect(bg, 2, 38, n - 4, 1, tableW[4]); rect(bg, 2, 44, n - 4, 2, tableW[1]);
          const lx = side > 0 ? 7 : 39;
          rect(bg, lx, 34, 5, 2, lit(hx('#2e7c58'), 1)); rect(bg, lx + 2, 36, 1, 3, lit(hx('#d4a84c'), 1)); rect(bg, lx + 1, 38, 3, 1, lit(hx('#b0883c')));
          fastGlow(bg, lx + 2.5, 36, 9, hx('#ffd478'), 4, lampOn ? 0.5 : 0.28);
          if (!lampOn) {
            for (let y = 26; y < 44; y++) for (let x = ax0 - 6; x < ax0 + aw; x++) {
              if (x >= 0 && x < n && (y > 37 || x > ax0 - 2)) B[y * n + x] = mix(B[y * n + x], TM.key, 0.22);
            }
          }
          ground = [[12, 38, 39.5]];
          air = [5, 25]; RL = 4.4;
        } else {
          // Courtyard: open-air sunlit stone terrace, classical archways, climbing ivy, distant hills & balustrade!
          grad(bg, 0, 36, sky);
          const sunX = side > 0 ? 38 : 12;
          if (!lampOn) { fastGlow(bg, sunX, 9, 13, TM.sun, 4, 0.42); K.ell(bg, sunX, 9, 2.8, 2.8, TM.sun); }
          else { for (let k = 0; k < 18; k++) put(bg, 4 + K.hash(k, 1, seed) * 42, 2 + K.hash(k, 2, seed) * 18, mix(sky[1], WHITE, 0.5)); K.ell(bg, sunX, 8, 2.2, 2.2, hx('#f4eed6')); }
          const hillC = mix(lit(hx('#5a8666')), sky[sky.length - 1], 0.35), stone = K.tones(lit(hx(R.pick(['#dcd2be', '#e2c8a8', '#c8c4be'])))), ivy = K.tones(lit(hx('#3c7a44')));
          for (let x = 0; x < n; x++) {
            const top = 28 - Math.round(3 + 3.5 * noise1((x + seed) / 9, seed));
            for (let y = top; y < 38; y++) B[y * n + x] = y === top ? mix(hillC, TM.key, 0.25) : hillC;
          }
          // Stone archway columns framing the sides + arch across top
          for (let y = 0; y < 38; y++) for (let x = 0; x < n; x++) {
            const pillar = x < 6 || x >= n - 6;
            const archY = 10 - Math.sqrt(Math.max(0, 1 - Math.pow((x - 25) / 19, 2))) * 8;
            if (pillar || y < archY) {
              const block = ((y >> 2) + (x >> 3)) & 1;
              B[y * n + x] = (x === 5 || x === n - 6 || Math.abs(y - archY) < 1) ? stone[3] : block ? stone[2] : mix(stone[2], stone[1], 0.4);
            }
          }
          // Climbing ivy draped from top corner
          for (let k = 0; k < 18; k++) {
            const ix = (side > 0 ? 3 : 35) + K.hash(k, 5, seed) * 12;
            const iy = 2 + K.hash(k, 6, seed) * 13;
            K.ell(bg, ix, iy, 1.8, 1.5, (k & 1) ? ivy[2] : ivy[3]);
          }
          // Stone balustrade & tiled terrace floor at bottom
          rect(bg, 0, 36, n, 2, stone[3]); rect(bg, 0, 36, n, 1, stone[4]);
          for (let x = 3; x < n - 3; x += 6) rect(bg, x, 38, 2, 6, stone[2]);
          for (let y = 44; y < n; y++) for (let x = 0; x < n; x++) {
            const ch = ((x >> 2) + ((y - 44) >> 1)) & 1;
            B[y * n + x] = ch ? stone[2] : stone[1];
          }
          ground = [[7, 43, 36.5]];
          air = [8, 28]; RL = 4.6;
        }

        const kinds = paper === 'Mixed' ? ['Lined', 'White', 'Coloured', 'Newsprint'] : [paper], koff = g.home ? 0 : R.int(0, 3);
        sheetFn = k => {
          const kind = kinds[(k + koff) % kinds.length], opts = PAPERS[kind], base = opts[(k * 3 + seed) % opts.length];
          const tn = K.tones(mix(mix(shade(hx(base), 0.82 + 0.18 * TM.lit), TM.key, 0.12), TM.amb, lampOn ? 0.22 : 0.06));
          return { kind, tn, rule: mix(tn[2], lit(hx(kind === 'Lined' ? '#5a86d8' : '#6a6660')), kind === 'Lined' ? 0.55 : 0.35), out: mix(ink, tn[0], 0.35), trail: mix(tn[3], WHITE, 0.5) };
        };
        if (TM.rain) {
          extraBgAnim = (t) => {
            for (let k = 0; k < 18; k++) {
              const rx = (K.hash(k, 40, seed) * 56 - t * 6) % 56;
              const ry = (K.hash(k, 41, seed) * 44 + t * 18) % 44;
              if (rx >= 3 && rx < n - 3 && ry >= 3 && ry < 36) put(g, rx, ry, mix(d[Math.floor(ry) * n + Math.floor(rx)], WHITE, 0.35));
            }
          };
        }
      }

      // ---- FLIGHT SCHEDULER ----
      const planes = [];
      function flight(p, prev, t0, from, o = {}) {
        const j = p.nf++, h = k => K.hash(p.id * 131 + j, k, planeSeed);
        const f = { t0, v: p.v * (0.9 + h(1) * 0.2), roll0: (h(2) - 0.5) * 0.5, yaw0: (h(3) - 0.5) * 0.6, amp: 1 + h(4) * 2.2, fq: 0.5 + h(5) * 0.4, ph: h(6) * TAU, sc: 0.92 + h(7) * 0.12, loops: [] };
        if (from) { f.x0 = from[0]; f.y0 = from[1]; f.dir = from[2]; f.rise = 1; }
        else if (prev && h(8) < 0.25) { f.dir = planeFlow || (h(9) < 0.5 ? 1 : -1); f.x0 = f.dir > 0 ? -4 + h(10) * 14 : n + 4 - h(10) * 14; f.y0 = n + 6; f.rise = 2; }
        else { f.dir = o.dir || planeFlow || (prev ? -prev.dir : (h(9) < 0.5 ? 1 : -1)); f.x0 = f.dir > 0 ? -OFF : n + OFF; f.rise = 0; }
        f.lane = o.lane != null ? o.lane : air[0] + h(11) * (air[1] - air[0]);
        if (o.loops ? o.loops.length : h(12) < 0.5) { f.loops = o.loops || [0.3 + h(13) * 0.3]; f.lane = Math.max(f.lane, air[0] + 2 * RL + 2); }
        if (f.rise === 1) f.lane = Math.max(f.lane, f.y0 - 0.45 * Math.abs((f.dir > 0 ? n + OFF : -OFF) - f.x0));
        f.land = !!(prev && !from && !f.rise && h(14) < 0.3);
        if (f.land) {
          const gs = ground[Math.floor(h(15) * ground.length)];
          f.x1 = gs[0] + h(16) * (gs[1] - gs[0]) - f.dir * 1.25; f.y1 = gs[2]; f.loops = f.loops.filter(u => u < 0.4);
        } else f.x1 = f.dir > 0 ? n + OFF : -OFF;
        f.D = (Math.abs(f.x1 - f.x0) + (f.rise ? Math.abs(f.y0 - f.lane) * 0.6 : 0)) / f.v;
        f.slide = f.land ? 0.8 : 0;
        f.total = f.D + f.slide + (f.land ? 2.5 + h(17) * 3 : 0.3 + h(18) * 1.5);
        return f;
      }
      function at(f, s) {
        if (s >= f.D) {
          if (!f.land) return [f.x1, f.lane, 0];
          const q = Math.min(1, (s - f.D) / f.slide);
          return [f.x1 + f.dir * 2.5 * (1 - (1 - q) * (1 - q)), f.y1, 1];
        }
        const u = Math.max(0, s) / f.D;
        let x = f.x0 + (f.x1 - f.x0) * u, y = f.lane + f.amp * Math.sin(f.fq * s + f.ph);
        if (f.rise) { const k = clamp(u / 0.8, 0, 1); y = f.y0 + (y - f.y0) * (1 - Math.pow(1 - k, 1.6)); }
        if (f.land) y += (f.y1 - y) * smooth((u - 0.5) / 0.5);
        for (const L0 of f.loops) {
          const w = (s - L0 * f.D) / LD;
          if (w > 0 && w < 1) { const a = TAU * w - Math.sin(TAU * w); x += f.dir * RL * Math.sin(a); y -= RL * (1 - Math.cos(a)); }
        }
        return [x, y, 0];
      }
      function newPlane(k, L) { return { id: k + 1, L, pap: sheetFn(k), wob: K.hash(k, 9, planeSeed) * TAU, v: 6.5 + K.hash(k, 8, planeSeed) * 2, nf: 0, fl: [], gx: 0, gy: 0 }; }

      const T0 = 3, lanes = [];
      for (let k = 0; k < planeCount; k++) lanes.push(air[0] + 1 + (air[1] - air[0] - 2) * (planeCount === 1 ? 0.5 : k / (planeCount - 1)) + (K.hash(k, 51, planeSeed) - 0.5) * 2);
      const heroLane = lanes.splice(planeCount >> 1, 1)[0];
      const slots = Array.from({ length: planeCount }, (_, i) => 9 + i / Math.max(1, planeCount - 1) * (n - 18));
      const hDir = planeFlow || (g.home ? 1 : (K.hash(3, 52, planeSeed) < 0.5 ? 1 : -1));
      const hi = slots.reduce((b, v, i) => Math.abs(v - n / 2 - hDir * 6) < Math.abs(slots[b] - n / 2 - hDir * 6) ? i : b, 0);
      const heroX = slots.splice(hi, 1)[0];
      for (let k = 0; k < planeCount; k++) {
        const p = newPlane(k, k === 0 ? 12 : 10 + (k & 1)); planes.push(p);
        const dir = planeFlow || (k === 0 ? hDir : (k & 1 ? -planes[0].fl[0].dir : planes[0].fl[0].dir));
        const lane = k === 0 ? Math.max(heroLane, air[0] + 2 * RL + 2) : lanes[k - 1];
        const xt = (k === 0 ? heroX : slots[k - 1]) + (K.hash(k, 53, planeSeed) - 0.5) * 4;
        const f = flight(p, null, 0, null, { dir, lane, loops: [] });
        const u3 = (xt - f.x0) / (f.x1 - f.x0);
        f.t0 = T0 - u3 * f.D;
        if (k === 0) f.loops = [u3 - (0.45 + LD) / f.D];
        else if (K.hash(k, 54, planeSeed) < 0.5) f.loops = [u3 + (0.8 + K.hash(k, 55, planeSeed) * 2) / f.D];
        p.fl.push(f);
      }

      function current(p, t) {
        let f = p.fl[p.fl.length - 1];
        for (let guard = 0; t >= f.t0 + f.total && guard < 400; guard++) {
          const e = at(f, f.D + f.slide);
          f = flight(p, f, f.t0 + f.total, f.land ? [e[0], e[1] - 0.5, planeFlow || (e[0] < n / 2 ? 1 : -1)] : null);
          p.fl.push(f); if (p.fl.length > 3) p.fl.shift();
        }
        return f;
      }
      function pose(p, t, windOn, wx, wy) {
        const f = current(p, t), s = t - f.t0, P0 = at(f, s);
        let px = P0[0] + p.gx, py = P0[1] + p.gy;
        let A = f.dir > 0 ? 0 : Math.PI, roll = 0, yaw = f.yaw0 * 0.6;
        if (!P0[2] && s < f.D) {
          const a = at(f, s - 0.05), b = at(f, s + 0.05);
          A = Math.atan2(-(b[1] - a[1]), b[0] - a[0]);
          const ay = (b[1] - 2 * P0[1] + a[1]) / 0.0025;
          roll = clamp(f.roll0 + 0.22 * Math.sin(t * 2.1 + p.wob) + clamp(ay * 0.02, -0.25, 0.25) * f.dir, -0.6, 0.6);
          yaw = f.yaw0 + 0.15 * Math.sin(t * 0.8 + p.wob * 2) + (f.rise === 2 ? -0.5 * (1 - smooth(s / f.D / 0.8)) : 0);
          if (windOn) {
            const d2 = (px - wx) * (px - wx) + (py - wy) * (py - wy);
            if (d2 < 320) {
              const push = (1 - d2 / 320);
              roll = clamp(roll + push * 0.45 * f.dir, -0.75, 0.75);
              py -= push * 2.2;
            }
          }
        }
        const grow = f.rise === 2 && s < f.D ? 1 + 0.35 * (1 - smooth(s / f.D / 0.8)) : 1;
        return { p, f, s, X: px, Y: py, down: P0[2], A, dir: f.dir, roll, yaw, L: p.L * f.sc * grow };
      }

      function drawPlane(q) {
        const { A, dir, L } = q, pp = q.p.pap, tn = pp.tn, cy = Math.cos(q.yaw);
        const fw = [Math.cos(A) * cy, Math.sin(A) * cy, Math.sin(q.yaw)];
        const r0 = v3.norm(v3.cross(fw, [-dir * Math.sin(A), dir * Math.cos(A), 0])), u0 = v3.cross(r0, fw);
        const c = Math.cos(q.roll), s = Math.sin(q.roll), r = r0.map((v, i) => v * c + u0[i] * s), u = u0.map((v, i) => v * c - r0[i] * s);
        const W = DART.map(m => [0, 1, 2].map(i => (fw[i] * m[0] + r[i] * m[1] + u[i] * m[2]) * L));
        const S = W.map(w => [q.X + w[0], q.Y - w[1] * cE + w[2] * sE, w[1] * sE + w[2] * cE]);
        const fs = DART_FACES.map((fc, i) => {
          let nr = v3.norm(v3.cross(W[fc[1]].map((v, k) => v - W[fc[0]][k]), W[fc[2]].map((v, k) => v - W[fc[0]][k])));
          const under = v3.dot(nr, CAM) < 0; if (under) nr = nr.map(v => -v);
          return { fc, i, under, l: v3.dot(nr, Ld) + (under ? -0.35 : 0), dep: (S[fc[0]][2] + S[fc[1]][2] + S[fc[2]][2]) / 3, tall: Math.abs(S[fc[2]][1] - S[fc[1]][1]) + Math.abs(S[fc[2]][0] - S[fc[1]][0]) * 0.5 };
        });
        const [w0, w1] = fs[0].l >= fs[1].l ? [fs[0], fs[1]] : [fs[1], fs[0]];
        w0.tone = w0.under ? 2 : (pp.kind === 'Origami Foil' ? 4 : 3);
        w1.tone = Math.max(1, w0.tone - 1);
        fs[2].tone = 1;
        fs.sort((a, b) => a.dep - b.dep);
        for (const F of fs) {
          const [i0, i1, i2] = F.fc, base = tn[F.tone], m0 = DART[i0], m1 = DART[i1], m2 = DART[i2];
          const marks = F.i < 2 && (pp.kind === 'Damascus' || pp.kind === 'Circuit' || pp.kind === 'Eclipse' || (F.tall > 2.2 && (pp.kind === 'Lined' || pp.kind === 'Newsprint' || pp.kind === 'Origami Foil')));
          tri(Lp, S[i0][0], S[i0][1], S[i1][0], S[i1][1], S[i2][0], S[i2][1], (x, y, a, b, e) => {
            if (!marks) return base;
            const lat = Math.abs(a * m0[1] + b * m1[1] + e * m2[1]), fwd = a * m0[0] + b * m1[0] + e * m2[0];
            if (pp.kind === 'Damascus') {
              // Rippled folded Damascus steel layers + razor cold-silver specular leading edge!
              if (fwd > 0.34 || lat > 0.30) return WHITE;
              const rip = Math.sin(fwd * 18 + Math.sin(lat * 26) * 2.2);
              return rip > 0.35 ? tn[4] : rip > -0.25 ? tn[3] : tn[1];
            }
            if (pp.kind === 'Circuit') {
              // Dark matte silicon dart traced with luminous neon circuit conduits
              if (fwd > 0.34) return WHITE;
              if (Math.abs(lat - 0.19) < 0.05 || Math.abs(fwd - lat * 1.1) < 0.05) return pp.rule;
              return tn[F.tone > 2 ? 1 : 0];
            }
            if (pp.kind === 'Eclipse') {
              // Pitch silhouette body with blazing solar-rim highlight along leading edge!
              if (fwd > 0.32 || lat > 0.28) return WHITE;
              return tn[F.tone > 2 ? 2 : 0];
            }
            if (pp.kind === 'Origami Foil') return Math.abs(fwd - lat * 1.4) < 0.08 ? WHITE : base;
            if (pp.kind === 'Lined') return Math.abs(lat - 0.2) < 0.05 ? mix(base, pp.rule, 0.8) : base;
            return (lat > 0.08 && lat < 0.32 && Math.floor(lat / 0.07) % 2 === 1 && (fwd * L / 2.6 - Math.floor(fwd * L / 2.6)) < 0.7) ? mix(base, pp.rule, 0.7) : base;
          });
        }
        const crease = legCfg && legCfg.id === 0 ? legCfg.bc.hi : legCfg && legCfg.id === 1 ? WHITE : legCfg && legCfg.id === 2 ? legCfg.ec.cor[3] : tn[1];
        line(Lp, S[0][0], S[0][1], S[1][0] * 0.9 + S[0][0] * 0.1, S[1][1] * 0.9 + S[0][1] * 0.1, (x, y) => { if (x >= 0 && y >= 0 && x < n && y < n && Lp.d[y * n + x]) Lp.d[y * n + x] = crease; });
        const bx0 = Math.min(...S.map(v => v[0])), bx1 = Math.max(...S.map(v => v[0]));
        const by0 = Math.min(...S.map(v => v[1])), by1 = Math.max(...S.map(v => v[1]));
        commitBox(g, Lp, bx0, by0, bx1, by1, pp.out);
        if (legCfg && legCfg.id === 0) fastGlow(g, q.X, q.Y, 4.4, legCfg.bc.glow, 2, 0.26);
        else if (legCfg && legCfg.id === 2) fastGlow(g, q.X, q.Y, 4.2, legCfg.ec.cor[2], 2, 0.22);
      }

      function trail(q, t) {
        const { f, s } = q;
        if (q.down || s >= f.D) return;
        const dt = 1 / f.v, back = q.L * 0.55 / f.v; let since = 99;
        for (const L0 of f.loops) if (s > L0 * f.D + LD) since = Math.min(since, s - L0 * f.D - LD); else if (s > L0 * f.D) since = 0;
        const len = since < 1.8 ? since + LD + 0.9 : 1.15, i1 = Math.floor((s - back) / dt), i0 = Math.max(0, Math.ceil((s - back - len) / dt));
        const mode = legCfg ? (legCfg.id === 0 ? (legCfg.pkt === 'Hard-Light' ? 'Ribbon' : 'Dotted') : 'Sparkle') : trailStyle;
        for (let i = i1; i >= i0; i--) {
          if (mode === 'Dotted' && (i & 3) > 1) continue;
          if (mode === 'Sparkle' && (i % 2) !== 0) continue;
          const pt = at(f, i * dt), x = Math.floor(pt[0] + q.p.gx), y = Math.floor(pt[1] + q.p.gy);
          if (x < 0 || y < 0 || x >= n || y >= n) continue;
          const k = y * n + x, c0 = d[k], lum = ((c0 & 255) * 3 + (c0 >> 8 & 255) * 6 + (c0 >> 16 & 255)) / 2550;
          const fade = 1 - 0.65 * (s - i * dt - back) / (len + 0.01);
          const col = legCfg && legCfg.id === 0
            ? ((i & 1) ? legCfg.bc.hi : (legCfg.pkt === 'Data Pulse' && (i % 4 === 0) ? legCfg.bc.acc : legCfg.bc.glow))
            : mode === 'Sparkle' ? ((i & 1) ? WHITE : q.p.pap.trail) : (lum > 0.62 ? trailDark : q.p.pap.trail);
          d[k] = mix(c0, col, (lum > 0.62 && !legCfg && mode !== 'Sparkle' ? 0.5 : 0.86) * fade);
          if (mode === 'Chalk Dust' && (i & 3) === 0 && y > 0) d[(y - 1) * n + x] = mix(d[(y - 1) * n + x], WHITE, 0.35 * fade);
        }
      }

      const bursts = []; // tap puffs
      let lastT = 0, tapCnt = 0;

      return (t) => {
        const dt = Math.min(0.2, t - lastT); lastT = t;
        const held = g.input.down && g.input.inside;
        const wx = g.input.x * n, wy = g.input.y * n;
        for (const tp of g.input.taps()) {
          tapCnt++;
          let p = planes.length < 7 ? null : planes.reduce((a, b) => (b.fl[b.fl.length - 1].t0 < a.fl[a.fl.length - 1].t0 ? b : a));
          if (!p) { p = newPlane(planes.length, 11); planes.push(p); }
          const x = clamp(tp.x * n, 3, n - 3), y = clamp(tp.y * n, 5, n - 4), dir = planeFlow || (x < n / 2 ? 1 : -1);
          p.gx = 0; p.gy = 0;
          p.fl = [flight(p, null, t, [x, y, dir], { lane: clamp(y - 5, air[0], air[1]), loops: [0.35] })];
          bursts.push({ x, y, born: t });
        }

        // Smooth wind gust push when holding/dragging
        for (const p of planes) {
          if (held) {
            const f = current(p, t), P0 = at(f, t - f.t0);
            const dx = (P0[0] + p.gx) - wx, dy = (P0[1] + p.gy) - wy, d2 = dx * dx + dy * dy;
            if (!P0[2] && d2 < 260) {
              const str = (1 - d2 / 260) * dt * 16;
              p.gy = clamp(p.gy - str, -6, 6);
              p.gx = clamp(p.gx + (dx >= 0 ? str * 0.5 : -str * 0.5), -5, 5);
            }
          }
          p.gx *= Math.max(0, 1 - dt * 1.4);
          p.gy *= Math.max(0, 1 - dt * 1.4);
        }

        d.set(B);
        if (extraBgAnim) extraBgAnim(t);

        // Legendary hold/drag fields & Standard wind-gust streamlines
        if (held) {
          if (legCfg && legCfg.id === 2) {
            fastGlow(g, wx, wy, 9.5, legCfg.ec.cor[2], 4, 0.45);
            ring(g, wx, wy, 3.6 + (t * 4) % 3, legCfg.ec.rim);
          } else if (legCfg && legCfg.id === 0) {
            fastGlow(g, wx, wy, 8, legCfg.bc.glow, 3, 0.36);
            ring(g, wx, wy, 4.2, legCfg.bc.acc);
            line(g, wx - 6, wy, wx + 6, wy, legCfg.bc.glow); line(g, wx, wy - 6, wx, wy + 6, legCfg.bc.glow);
          } else {
            const wc = legCfg && legCfg.id === 1 ? legCfg.dm.acc : WHITE;
            for (let s = -1; s <= 1; s++) {
              const sy = wy + s * 3.2;
              for (let j = -5; j <= 5; j++) {
                const sx = wx + j + ((t * 14) % 4) - 2;
                const yy = sy + Math.sin((j + t * 8) * 0.6) * 1.1;
                if (sx >= 1 && sx < n - 1 && yy >= 1 && yy < n - 1) put(g, sx, yy, mix(d[Math.floor(yy) * n + Math.floor(sx)], wc, 0.75));
              }
            }
          }
        }

        const poses = planes.map(p => pose(p, t, held, wx, wy)).filter(q => q.X > -10 && q.X < n + 10 && q.Y > -8 && q.Y < n + 6);
        poses.sort((a, b) => (b.down - a.down) || (a.L - b.L));
        for (const q of poses) trail(q, t);

        // Circuit Gliders neon target lock-on brackets on lead plane
        if (legCfg && legCfg.id === 0 && legCfg.pkt === 'Data Pulse' && poses.length) {
          const lead = poses[0], lx = Math.round(lead.X), ly = Math.round(lead.Y);
          const lc = legCfg.bc.acc;
          put(g, lx - 6, ly - 5, lc); put(g, lx - 5, ly - 5, lc); put(g, lx - 6, ly - 4, lc);
          put(g, lx + 6, ly - 5, lc); put(g, lx + 5, ly - 5, lc); put(g, lx + 6, ly - 4, lc);
          put(g, lx - 6, ly + 5, lc); put(g, lx - 5, ly + 5, lc); put(g, lx - 6, ly + 4, lc);
          put(g, lx + 6, ly + 5, lc); put(g, lx + 5, ly + 5, lc); put(g, lx + 6, ly + 4, lc);
        }

        for (const q of poses) {
          if (q.down) K.ell(g, q.X, q.Y + 2.2, q.L * 0.45, 1, (x, y) => mix(d[y * n + x], TM.amb, 0.35));
          drawPlane(q);
          // Rare Find Tier 1: Gold Foil Stars & stardust trailing every paper plane!
          if (!leg && rf.tier === 1 && !q.down) {
            const g1 = hx('#f4c438'), g2 = hx('#fff49c');
            const sx = Math.round(q.X - q.vx * 0.4), sy = Math.round(q.Y - q.vy * 0.4);
            if (sx >= 2 && sx < n - 2 && sy >= 2 && sy < n - 2) {
              const tw = ((t * 6 + sx) | 0) & 1;
              put(g, sx, sy, WHITE); put(g, sx - 1, sy, tw ? g2 : g1); put(g, sx + 1, sy, tw ? g2 : g1);
              put(g, sx, sy - 1, g1); put(g, sx, sy + 1, g1);
            }
          }
        }
        // Rare Find Tier 2: Secret Origami Crane soaring & flapping alongside the planes!
        if (!leg && rfCrane) {
          const span = n + 18, f = rfCrane.dir;
          const cx0 = Math.round((((t * 6.5 * f + rfCrane.ph * 8) % span) + span) % span) - 9;
          const cy0 = Math.round(rfCrane.y0 + Math.sin(t * 2.1 + rfCrane.ph) * 2.6);
          const fl = Math.sin(t * 7.5 + rfCrane.ph);
          const wy = fl > 0.25 ? -2 : fl < -0.25 ? 2 : 0;
          const pW = hx('#faf6ec'), pS = hx('#d2c8b8'), pG = hx('#f4c238');
          if (cx0 >= -4 && cx0 < n + 4) {
            // Folded paper body + gold foil trim
            rect(g, cx0 - 2, cy0, 5, 1, pW); put(g, cx0, cy0 + 1, pS); put(g, cx0 - f, cy0 + 1, pG);
            // Long folded crane neck + head + beak forward
            put(g, cx0 + 2 * f, cy0 - 1, pW); put(g, cx0 + 3 * f, cy0 - 2, pW); put(g, cx0 + 4 * f, cy0 - 2, pG);
            // Pointed folded tail upward behind
            put(g, cx0 - 3 * f, cy0 - 1, pS); put(g, cx0 - 4 * f, cy0 - 2, pW);
            // Flapping triangular folded origami wings
            put(g, cx0, cy0 + (wy < 0 ? -1 : wy > 0 ? 1 : -1), pW);
            put(g, cx0 - f, cy0 + wy, pW); put(g, cx0, cy0 + wy, pG); put(g, cx0 + f, cy0 + (wy >> 1), pS);
          }
        }

        // Tap launch burst rings
        for (let i = bursts.length - 1; i >= 0; i--) {
          const b = bursts[i], age = t - b.born;
          if (age > 0.55) { bursts.splice(i, 1); continue; }
          const bc = legCfg && legCfg.id === 0 ? legCfg.bc.acc : legCfg && legCfg.id === 1 ? legCfg.dm.acc : legCfg && legCfg.id === 2 ? legCfg.ec.cor[3] : WHITE;
          ring(g, b.x, b.y, 1.5 + age * 11, bc);
        }
      };
    },
  });

  // ================================================================
  // 3. CABLE CAR
  // ================================================================
  const CABLE_TIMES = {
    Day: { sky: pal(['#3e74c0', '#5088cc', '#68a0d8', '#88b8e2', '#acd0ea']), sun: hx('#fffbea'), glow: hx('#fff0c8'), key: hx('#fff2d4'), amb: hx('#4e6a9a'), lit: 1, night: 0 },
    Sunset: { sky: pal(['#3a3474', '#5e4286', '#94508a', '#cc6a74', '#ee9468', '#f8c07a']), sun: hx('#fff0c4'), glow: hx('#ffa860'), key: hx('#ffa86a'), amb: hx('#3e3068'), lit: 0.75, night: 0, warmWin: 1 },
    Dawn: { sky: pal(['#2a3668', '#4c4c86', '#866694', '#c48692', '#eca892', '#f8d2a8']), sun: hx('#fff4d8'), glow: hx('#ffc498'), key: hx('#ffc290'), amb: hx('#3c3a6a'), lit: 0.82, night: 0 },
    Night: { sky: pal(['#090d26', '#101638', '#18214c', '#222e60', '#2e3e76']), sun: hx('#f4eed6'), glow: hx('#90a6dc'), key: hx('#ffc86c'), amb: hx('#161e44'), lit: 0.35, night: 1, warmWin: 1 },
  };
  const CABINS = { Red: '#d23e34', Yellow: '#eab230', Blue: '#2f6ac0', Green: '#2f9a6a', Orange: '#ec7a2a' };
  const SEASONS = {
    Summer: { slope: '#5a9a46', pine: '#2e6a3a', far: '#7a8aa8' },
    Winter: { slope: '#e6eef4', pine: '#2e5a48', far: '#c8d4e6' },
    Autumn: { slope: '#a8963e', pine: '#c8742e', far: '#8a8aa0' },
    Spring: { slope: '#68ac52', pine: '#367844', far: '#7e94b4' },
  };

  add({
    name: 'Cable Car', countTraits: ["Season","Time","Weather","Rare Find"], seed: 3, sizes: [50], fps: 12,
    interactive: 'Tap a cabin to ring & rock it, or tap sky to dispatch a car; hold & drag to gust wind and speed or brake the line.',
    recipe: 'A cable car cabin glides up its cable over a valley town, high peaks above clouds, a blue glacier or a stone-bridge gorge, swinging over the pylon while another car descends behind. Spring, summer, autumn or winter; day, dawn, sunset or starry night with lit cabins; plus rare Cryo Lift, Aurora Ice and Cloud Kingdom editions.',
    make(R, U, g) {
      const { n, d } = g;
      const leg = legOf(g, 'Cable Car', ['Cryo Lift', 'Aurora Ice', 'Cloud Kingdom']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');

      const seed = R.int(1, 999);
      const season = wchoose(R, g, 'Summer', [['Summer', 36], ['Autumn', 28], ['Winter', 24], ['Spring', 12]]);
      const time = wchoose(R, g, 'Day', [['Day', 38], ['Sunset', 30], ['Dawn', 18], ['Night', 14]]);
      const place = wchoose(R, g, 'Valley', [['Valley', 32], ['Peaks', 28], ['Glacier', 22], ['Gorge', 18]]);
      const cabName = wchoose(R, g, 'Red', [['Red', 24], ['Yellow', 20], ['Blue', 18], ['Orange', 14], ['Green', 12], ['Mixed', 12]]);
      const weather = wchoose(R, g, 'Clear', [['Clear', 54], ['Breeze', 22], ['Snowfall', 14], ['Mist', 10]]);
      const mirror = g.home ? false : R.bool();
      const pxStd = g.home ? 30 : R.int(26, 34);
      const pyStd = place === 'Peaks' ? R.int(17, 21) : R.int(19, 23);
      const sunFrac = g.home ? 0.78 : R.range(0.6, 0.85);
      const steelCol = g.home ? '#8c929e' : R.pick(['#8c929e', '#b0463a', '#7c8a98']);
      const gapStd = R.range(46, 58);
      const startUpX = g.home ? 21 : R.range(12, 22);
      const startDnX = R.range(44, 62); // staggered away from pylon so up/down cars don't collide on pylon

      const rf = !leg ? rareOf(g, 'Cable Car', 'Alpine Garland', 'Soaring Eagle') : { tier: 0, label: 'None', R: null };
      if (!leg) {
        T(g, 'Cabins', cabName);
        T(g, 'Place', place);
        T(g, 'Season', season);
        T(g, 'Time', time);
        T(g, 'Weather', weather);
        T(g, 'Rare Find', rf.label);
      }
      const rfEagle = rf.tier === 2 ? { dir: rf.R.bool() ? 1 : -1, y0: rf.R.range(6, 15), ph: rf.R.range(0, TAU) } : null;

      // ---- LEGENDARY EDITIONS ----
      if (leg) {
        const LR = leg.R, lseed = LR.int(1, 999);
        const px = LR.int(26, 33), py = LR.int(18, 22);
        const A = [-16, 44], B = [n + 18, -4], sag = 3.2;
        const cableY = x => { const [x0, y0, x1, y1] = x < px ? [A[0], A[1], px, py] : [px, py, B[0], B[1]], u = (x - x0) / (x1 - x0); return y0 + (y1 - y0) * u + sag * 4 * u * (1 - u); };
        const RO = [2, -5], rearY = x => cableY(x - RO[0]) + RO[1];
        const Lc = K.layer(n);
        const sp = 3.8, gap = 50;
        const cars = [];
        for (let k = 0; k < 3; k++) cars.push({ id: k, up: true, x0: 19 - k * gap - 3 * sp, th: 0, w: 0, passed: false, pingT: -9 });
        for (let k = 0; k < 3; k++) cars.push({ id: 10 + k, up: false, x0: 46 + k * gap + 3 * sp, th: 0, w: 0, passed: false, pingT: -9 });
        let lastT = 0, sent = 0, tapCnt = 0, cableOff = 0, speedMul = 1;
        const sparks = [];

        // ============================================================
        // LEGENDARY 0: CRYO LIFT (Futuristic · Cryo-Stasis Chamber)
        // ============================================================
        if (leg.id === 0) {
          const allName = wpick(LR, [['Brushed Titanium', 40], ['Cobalt Cryo', 34], ['Frost Pearl', 26]]);
          const bayName = wpick(LR, [['Stasis Vaults', 38], ['HUD Wall', 34], ['Reactor Spine', 28]]);
          const podName = wpick(LR, [['Cryo Capsule', 55], ['Bio-Dome Pod', 45]]);
          T(g, 'Alloy', allName); T(g, 'Bay', bayName); T(g, 'Pod', podName);

          const ALLOYS = {
            'Brushed Titanium': { wall: pal(['#0e1522', '#1a2538', '#2c3d56', '#465d7a', '#708aa8']), metal: pal(['#263448', '#4a5e78', '#8299b4', '#c2d6e8', '#f0f8ff']), cryo: pal(['#0e4c68', '#1a8eb0', '#44dcf2', '#a8f6ff', '#eaffff']), hud: hx('#ff9c42'), ink: hx('#080e1a') },
            'Cobalt Cryo': { wall: pal(['#0a1026', '#131d40', '#203060', '#344c88', '#5874b4']), metal: pal(['#202d4c', '#3e5480', '#7490be', '#b8d0f0', '#ecf6ff']), cryo: pal(['#10487e', '#2286d8', '#52ccff', '#b2ecff', '#f0fcff']), hud: hx('#ff5a78'), ink: hx('#060a1c') },
            'Frost Pearl': { wall: pal(['#121d2a', '#203244', '#344c62', '#526f86', '#84a2b8']), metal: pal(['#2e4054', '#587088', '#96aec4', '#d2e4f0', '#f6fcff']), cryo: pal(['#0c565e', '#1ca4a8', '#48f0e6', '#aefcf4', '#eefffe']), hud: hx('#ffae42'), ink: hx('#0a121c') },
          };
          const CR = ALLOYS[allName], ink = CR.ink;
          const bg = K.layer(n);
          // Frosted brushed-titanium chamber bay bulkhead
          grad(bg, 0, n, CR.wall, 0, n, false);
          for (let y = 0; y < n; y++) {
            const brush = (K.hash(1, y, lseed) - 0.5) * 0.25;
            const seam = (y % 12 === 0);
            for (let x = 0; x < n; x++) {
              if (seam) bg.d[y * n + x] = CR.wall[0];
              else if (brush > 0.06 && ((x >> 2) + y) % 3 === 0) bg.d[y * n + x] = mix(bg.d[y * n + x], CR.metal[3], 0.16);
            }
          }
          // Upper & lower titanium bulkhead girders
          rect(bg, 0, 0, n, 4, CR.wall[0]); rect(bg, 0, 4, n, 1, CR.metal[2]);
          for (let x = 4; x < n; x += 12) { put(bg, x, 2, CR.metal[3]); put(bg, x + 1, 2, CR.cryo[2]); }

          // Monumental Cryo-Chamber Backdrop Architecture
          const vaults = [5, 19, 39];
          if (bayName === 'Stasis Vaults') {
            for (const vx of vaults) {
              rect(bg, vx - 1, 7, 10, 34, CR.wall[0]);
              rect(bg, vx, 7, 8, 3, CR.metal[2]); rect(bg, vx, 7, 8, 1, CR.metal[4]);
              rect(bg, vx, 38, 8, 3, CR.metal[2]);
              // Luminous vertical frosted glass cryo-stasis cylinder
              for (let y = 10; y < 38; y++) {
                bg.d[y * n + vx] = CR.cryo[0]; bg.d[y * n + vx + 7] = CR.cryo[0];
                bg.d[y * n + vx + 1] = CR.cryo[1]; bg.d[y * n + vx + 6] = CR.cryo[1];
                bg.d[y * n + vx + 2] = CR.cryo[2]; bg.d[y * n + vx + 5] = CR.cryo[2];
                bg.d[y * n + vx + 3] = CR.cryo[3]; bg.d[y * n + vx + 4] = (y % 4 === 0) ? CR.cryo[4] : CR.cryo[3];
              }
              fastGlow(bg, vx + 4, 24, 9, CR.cryo[2], 3, 0.28);
              put(bg, vx + 3, 8, CR.hud);
            }
          } else if (bayName === 'HUD Wall') {
            // Giant backlit Cryo-Telemetry HUD monitor bank across the back wall
            rect(bg, 3, 7, 34, 24, CR.wall[0]);
            rect(bg, 3, 7, 34, 1, CR.cryo[2]); rect(bg, 3, 30, 34, 1, CR.cryo[2]);
            rect(bg, 3, 7, 1, 24, CR.cryo[2]); rect(bg, 36, 7, 1, 24, CR.cryo[2]);
            for (let y = 11; y < 29; y += 4) rect(bg, 5, y, 30, 1, CR.wall[1]);
            for (let x = 9; x < 35; x += 6) rect(bg, x, 9, 1, 20, CR.wall[1]);
            // Static cryo bar gauges on right side of display
            for (let b = 0; b < 4; b++) {
              const bh = 6 + ((b * 3 + lseed) % 8);
              rect(bg, 25 + b * 2, 28 - bh, 1, bh, b === 3 ? CR.hud : CR.cryo[3]);
            }
            fastGlow(bg, 18, 18, 12, CR.cryo[2], 3, 0.22);
          } else {
            // Reactor Spine: frosted titanium cross-trusses & glowing cryo-coolant pipes
            for (let k = 0; k < 3; k++) {
              const y0 = 10 + k * 10;
              rect(bg, 0, y0, n, 3, CR.metal[1]); rect(bg, 0, y0, n, 1, CR.metal[3]);
              rect(bg, 0, y0 + 1, n, 1, CR.cryo[2]);
            }
            for (let x = 6; x < n; x += 14) {
              rect(bg, x, 5, 3, 38, CR.metal[1]); rect(bg, x, 5, 1, 38, CR.metal[3]);
              put(bg, x + 1, 11, CR.hud); put(bg, x + 1, 21, CR.cryo[4]); put(bg, x + 1, 31, CR.cryo[4]);
            }
          }
          // Corner glowing HUD telemetry gauges (top-left)
          rect(bg, 2, 2, 7, 1, CR.cryo[3]); rect(bg, 2, 2, 3, 1, CR.cryo[4]); put(bg, 10, 2, CR.hud);

          const mist = Array.from({ length: 14 }, (_, k) => ({ x: K.hash(k, 1, lseed) * n, y: 34 + K.hash(k, 2, lseed) * 14, sp: 3 + K.hash(k, 3, lseed) * 4 }));

          function cryoPod(car, gx, gy, sc, th, t, flash) {
            const W = 12.5 * sc, H = 10 * sc, hh = 4.8 * sc, cs = Math.cos(th), sn = Math.sin(th);
            const r = Math.ceil(hh + H + 3), x0 = Math.max(0, Math.floor(gx - r)), x1 = Math.min(n - 1, Math.ceil(gx + r)), y0 = Math.max(0, Math.floor(gy - 2)), y1 = Math.min(n - 1, Math.ceil(gy + r));
            for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
              const dx = x + 0.5 - gx, dy = y + 0.5 - gy, u = dx * cs + dy * sn, v = -dx * sn + dy * cs;
              let c = 0;
              // Magnetic cryo-bogie clamp + sleek strut
              if (v < 0.6 && v > -1.7 && Math.abs(u) < 2.6 * sc) c = v < -0.5 ? CR.cryo[3] : CR.metal[3];
              else if (v >= 0.6 && v < hh && Math.abs(u) < 0.7) c = CR.metal[2];
              else if (v >= hh && v < hh + H && Math.abs(u) < W / 2) {
                const vy = v - hh, ax = Math.abs(u);
                // Beveled octagonal titanium capsule or rounded Bio-Dome canopy
                if (podName === 'Cryo Capsule') {
                  if ((vy < 1.8 * sc && ax > W / 2 - (1.8 * sc - vy)) || (vy > H - 1.8 * sc && ax > W / 2 - (vy - (H - 1.8 * sc)))) continue;
                } else {
                  if (vy < 2.6 * sc && ax > W / 2 * Math.sqrt(Math.max(0, 1 - Math.pow((2.6 * sc - vy) / (2.8 * sc), 2)))) continue;
                  if (vy > H - 1.6 * sc && ax > W / 2 - (vy - (H - 1.6 * sc)) * 1.1) continue;
                }
                if (vy < 1.8 * sc) c = vy < 0.9 * sc ? CR.metal[4] : CR.metal[3];
                else if (vy >= 2.3 * sc && vy < 6.6 * sc && ax < W / 2 - 1.4 * sc) {
                  // Luminous frosted ice-cyan stasis chamber interior with crisp glass slash!
                  const rib = Math.abs(u) < 0.55 * sc && podName === 'Cryo Capsule';
                  if (rib) c = CR.metal[2];
                  else if (flash) c = WHITE;
                  else if (Math.abs((u - vy * 0.6) + 2.8 * sc) < 0.85 * sc) c = WHITE;
                  else c = vy < 3.4 * sc ? CR.cryo[4] : (ax < 1.4 * sc && vy > 3.8 * sc ? CR.cryo[1] : CR.cryo[3]);
                } else if (vy > H - 1.4 * sc) {
                  c = Math.abs(u) < 2.2 * sc ? CR.cryo[3] : CR.metal[1];
                } else {
                  c = (Math.abs(vy - 7.3 * sc) < 0.6 * sc && u > 1.5 * sc) ? CR.hud : (u > 1.6 * sc ? CR.metal[3] : CR.metal[2]);
                }
              }
              if (c) Lc.d[y * n + x] = c;
            }
            commitBox(g, Lc, x0, y0, x1, y1, ink);
            // Trailing frost cryo-mist puff under foreground pod
            if (sc > 0.85) {
              for (let j = 0; j < 3; j++) {
                const my = gy + hh + H + 1 + ((t * 4 + j * 1.4) % 4);
                put(g, gx - 2 + j * 2 + Math.sin(t * 3 + j) * 0.8, my, (j === 1) ? CR.cryo[4] : CR.cryo[2]);
              }
            }
          }

          return (t) => {
            const dt = Math.min(0.2, t - lastT); lastT = t;
            const held = g.input.down && g.input.inside, pxIn = g.input.x * n, pyIn = g.input.y * n;
            for (const tp of g.input.taps()) {
              tapCnt++;
              const tx = tp.x * n, ty = tp.y * n;
              let hitCar = null;
              for (const c of cars) if (c.up && Math.hypot(c.x - tx, cableY(c.x) + 8 - ty) < 11) hitCar = c;
              if (hitCar) { hitCar.w += 2.4; hitCar.pingT = t; }
              else {
                let lastUp = 1e9; for (const c of cars) if (c.up) lastUp = Math.min(lastUp, c.x0 + cableOff);
                cars.push({ id: 20 + sent++, up: true, extra: true, x0: Math.min(-10, lastUp - 16) - cableOff, th: 0.3, w: 1.5, passed: false, pingT: t });
                if (cars.length > 11) cars.splice(cars.findIndex(c => c.extra), 1);
              }
              for (let k = 0; k < 7; k++) sparks.push({ x: px, y: py, vx: (K.hash(tapCnt, k, lseed) - 0.5) * 18, vy: -8 - K.hash(tapCnt, k + 9, lseed) * 10, born: t });
            }
            const tMul = held ? (0.3 + (pxIn / n) * 2.2) : 1;
            speedMul += (tMul - speedMul) * Math.min(1, dt * 4);
            cableOff += sp * speedMul * dt;

            d.set(bg.d);
            // Live chamber backdrop animation
            if (bayName === 'Stasis Vaults') {
              for (let v = 0; v < vaults.length; v++) {
                const vx = vaults[v] + 3;
                for (let b = 0; b < 3; b++) {
                  const by = 36 - ((t * (3.5 + b) + v * 9 + b * 8) % 25);
                  put(g, vx + ((b + v) & 1), by, WHITE);
                }
              }
            } else if (bayName === 'HUD Wall') {
              // Live animated cryo-stasis telemetry waveform!
              for (let x = 5; x < 23; x++) {
                const wy = 19 + Math.round(Math.sin(x * 0.55 - t * 6) * 2.5 * (Math.abs((x + Math.floor(t * 8)) % 12 - 6) < 2 ? 1.8 : 0.4));
                put(g, x, clamp(wy, 9, 28), CR.cryo[4]);
              }
              if ((Math.floor(t * 3) & 1) === 0) rect(g, 6, 9, 4, 1, CR.hud);
            } else {
              // Flowing luminous coolant pulses inside horizontal cryo-pipes
              for (let k = 0; k < 3; k++) {
                const px0 = Math.floor((t * (14 + k * 4) + k * 17) % n);
                rect(g, px0, 11 + k * 10, 3, 1, CR.cryo[4]);
              }
            }

            // Luminous rolling ice-cyan cryo-stasis mist across chamber floor
            for (let x = 0; x < n; x++) {
              const top = 42 + Math.round(Math.sin(x * 0.22 + t * 1.4) * 1.8 + Math.cos(x * 0.45 - t * 0.9) * 1.1);
              for (let y = top; y < n; y++) {
                d[y * n + x] = y === top ? CR.cryo[3] : y < top + 2 ? CR.cryo[2] : y < top + 4 ? CR.cryo[1] : CR.cryo[0];
              }
            }

            // Update cars
            for (const c of cars) {
              const x = c.up ? c.x0 + cableOff : c.x0 - cableOff;
              const over = c.up ? x > px : x < px;
              if (over && !c.passed) { c.passed = true; c.w += (c.up ? -1.2 : 1.2); }
              if (!over) c.passed = false;
              const gust = held ? ((pxIn - 25) / 25) * 1.8 : 0;
              c.w += (-9 * c.th - 0.55 * c.w + 0.25 * Math.sin(t * 0.9 + c.id) + gust) * dt;
              c.th = clamp(c.th + c.w * dt, -0.52, 0.52); c.x = x;
              if (c.up && x > n + 28) { if (c.extra) c.gone = true; else c.x0 -= 3 * gap; }
              if (!c.up && x < -28) c.x0 += 3 * gap;
            }
            for (let i = cars.length - 1; i >= 0; i--) if (cars[i].gone) cars.splice(i, 1);

            for (let x = 0; x < n; x++) put(g, x, Math.round(rearY(x)), mix(CR.cryo[1], CR.metal[2], 0.5));
            for (const c of cars) if (!c.up && c.x > -12 && c.x < n + 12) cryoPod(c, c.x + RO[0], rearY(c.x + RO[0]), 0.72, c.th, t, false);

            // Brushed-titanium cryo-pylon with glowing cyan vertical conduit & HUD beacon
            for (let y = py + 2; y < n; y++) {
              const hw = 1 + (y - py) * 0.09;
              const xl = Math.round(px - hw), xr = Math.round(px + hw);
              rect(g, xl, y, xr - xl + 1, 1, CR.metal[1]);
              put(g, xl, y, CR.metal[3]); put(g, xr, y, CR.metal[0]);
              put(g, px, y, ((y - Math.floor(t * 8)) & 3) === 0 ? CR.cryo[4] : CR.cryo[2]);
            }
            rect(g, px - 3, py + 1, 7, 2, CR.metal[3]);
            rect(g, px - 2, py + 1, 5, 1, CR.cryo[3]);
            put(g, px, py - 1, (Math.floor(t * 4) & 1) ? CR.hud : CR.cryo[4]);

            // Luminous cyan cryo-conduit cable with animated pulse ticks
            for (let x = 0; x < n; x++) {
              const cy = Math.round(cableY(x));
              put(g, x, cy, (((x - Math.floor(cableOff * 1.5)) & 7) === 0) ? CR.cryo[4] : CR.cryo[2]);
            }
            for (const c of cars) if (c.up && c.x > -12 && c.x < n + 12) {
              const cy = cableY(c.x), flash = (t - c.pingT < 0.45);
              fastGlow(g, c.x, cy + 9, 8, CR.cryo[2], 3, flash ? 0.52 : 0.34);
              cryoPod(c, c.x, cy, 1, c.th, t, flash);
              if (flash) ring(g, c.x, cy + 9, 4 + (t - c.pingT) * 14, CR.cryo[4]);
            }
            // Rising frosted stasis mist particles
            for (const m of mist) {
              const mx = (m.x + t * m.sp * 0.4 + Math.sin(t * 2 + m.y) * 1.2) % n;
              const my = 48 - ((t * m.sp + m.y) % 16);
              put(g, mx, my, my > 41 ? CR.cryo[4] : CR.cryo[2]);
            }
            for (let i = sparks.length - 1; i >= 0; i--) {
              const s0 = sparks[i], age = t - s0.born;
              if (age > 0.7) { sparks.splice(i, 1); continue; }
              put(g, s0.x + s0.vx * age, s0.y + s0.vy * age + 18 * age * age, age < 0.25 ? WHITE : CR.cryo[3]);
            }
            if (held) {
              fastGlow(g, pxIn, pyIn, 7, CR.cryo[2], 3, 0.38);
              ring(g, pxIn, pyIn, 3.6, CR.cryo[4]);
              put(g, pxIn - 4, pyIn, CR.hud); put(g, pxIn + 4, pyIn, CR.hud);
            }
          };
        }

        // ============================================================
        // LEGENDARY 1: AURORA ICE
        // ============================================================
        if (leg.id === 1) {
          const aurName = wpick(LR, [['Cyan & Violet', 40], ['Rose & Indigo', 32], ['Polar Gold', 28]]);
          const terName = wpick(LR, [['Ice Spires', 38], ['Frozen Fjord', 34], ['Glacier Arch', 28]]);
          const cabType = wpick(LR, [['Crystal Lantern', 55], ['Polar Express', 45]]);
          T(g, 'Aurora', aurName); T(g, 'Terrain', terName); T(g, 'Cabin', cabType);

          const AURS = {
            'Cyan & Violet': { sky: pal(['#070b20', '#0c1434', '#13204a', '#1b2e60']), rib: pal(['#2c9cb8', '#68e2ee', '#a47ef0']), ice: pal(['#1c345a', '#305684', '#6498c8', '#cfeaff']), glow: hx('#ffd074'), ink: hx('#0d162c') },
            'Rose & Indigo': { sky: pal(['#0b0820', '#161036', '#241a50', '#342668']), rib: pal(['#c04a8c', '#f486b8', '#9880ec']), ice: pal(['#242e58', '#3c4c86', '#7c96ce', '#dceaff']), glow: hx('#ffd882'), ink: hx('#120e28') },
            'Polar Gold': { sky: pal(['#060d1e', '#0c1832', '#142648', '#1e365e']), rib: pal(['#3cb8be', '#82e6de', '#fce494']), ice: pal(['#1a3656', '#2e5880', '#66a0c8', '#d6f2fa']), glow: hx('#ffe088'), ink: hx('#0c182a') },
          };
          const AU = AURS[aurName], ink = AU.ink;
          const bg = K.layer(n);
          grad(bg, 0, n, AU.sky, 0, n, false);
          for (let k = 0; k < 28; k++) put(bg, K.hash(k, 1, lseed) * n, K.hash(k, 2, lseed) * 22, K.hash(k, 3, lseed) > 0.7 ? WHITE : AU.ice[2]);
          // Faceted crystalline mountain spires shaded cleanly by left vs right slope face!
          const fpeaks = Array.from({ length: 4 }, (_, k) => ({ x: 6 + k * 13 + (K.hash(k, 5, lseed) - 0.5) * 6, h: 12 + K.hash(k, 6, lseed) * 10 }));
          const peakTop = x => { let t0 = 36, best = null; for (const fp of fpeaks) { const v = 36 - fp.h + Math.abs(x - fp.x) * 1.15; if (v < t0) { t0 = v; best = fp; } } return [t0, best]; };
          for (let x = 0; x < n; x++) {
            const [rawT, fp] = peakTop(x), top = Math.round(rawT);
            const litFace = fp && x < fp.x;
            for (let y = Math.max(0, top); y < (terName === 'Frozen Fjord' ? 39 : n); y++) {
              const ridge = fp && Math.abs(x - fp.x) < 1;
              bg.d[y * n + x] = (y === top || ridge) ? AU.ice[3] : litFace ? (y < top + 5 ? AU.ice[2] : AU.ice[1]) : (y < top + 3 ? AU.ice[1] : AU.ice[0]);
            }
          }
          if (terName === 'Frozen Fjord') {
            for (let y = 39; y < n; y++) for (let x = 0; x < n; x++) bg.d[y * n + x] = mix(AU.sky[1], AU.ice[1], 0.45);
          } else if (terName === 'Glacier Arch') {
            for (let x = 8; x < 42; x++) {
              const ay = 37 + Math.round(Math.pow((x - 25) / 14, 2) * 8);
              for (let y = ay; y < n; y++) bg.d[y * n + x] = y === ay ? AU.ice[3] : AU.sky[0];
            }
          }
          const cabC = cabType === 'Polar Express' ? K.tones(hx('#b83440')) : K.tones(hx('#6eb8dc'));
          const snow = Array.from({ length: 16 }, (_, k) => ({ x: K.hash(k, 11, lseed) * n, y: K.hash(k, 12, lseed) * n, sp: 4 + K.hash(k, 13, lseed) * 4 }));

          function iceCabin(car, gx, gy, sc, th) {
            const W = 12 * sc, H = 10 * sc, hh = 5 * sc, cs = Math.cos(th), sn = Math.sin(th);
            const r = Math.ceil(hh + H + 3), x0 = Math.max(0, Math.floor(gx - r)), x1 = Math.min(n - 1, Math.ceil(gx + r)), y0 = Math.max(0, Math.floor(gy - 2)), y1 = Math.min(n - 1, Math.ceil(gy + r));
            for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
              const dx = x + 0.5 - gx, dy = y + 0.5 - gy, u = dx * cs + dy * sn, v = -dx * sn + dy * cs;
              let c = 0;
              if (v < 0.5 && v > -1.5 && Math.abs(u) < 2.2 * sc) c = AU.ice[3];
              else if (v >= 0.5 && v < hh && Math.abs(u) < 0.6) c = AU.ice[2];
              else if (v >= hh && v < hh + H && Math.abs(u) < W / 2) {
                const vy = v - hh, ax = Math.abs(u);
                // Diamond-cut crystal silhouette when Crystal Lantern
                if (cabType === 'Crystal Lantern' && (vy < 2 * sc && ax > W / 2 - (2 * sc - vy) || vy > H - 2 * sc && ax > W / 2 - (vy - (H - 2 * sc)))) continue;
                if (vy >= 2.4 * sc && vy < 6.8 * sc && ax < W / 2 - 1.4 * sc) {
                  c = Math.abs(u) < 0.6 * sc ? cabC[1] : (vy < 4 * sc ? WHITE : AU.glow);
                } else c = vy < 1.5 * sc ? AU.ice[3] : u > 1.5 * sc ? cabC[3] : cabC[2];
              }
              if (c) Lc.d[y * n + x] = c;
            }
            commitBox(g, Lc, x0, y0, x1, y1, ink);
          }

          let pulseT = -9;
          return (t) => {
            const dt = Math.min(0.2, t - lastT); lastT = t;
            const held = g.input.down && g.input.inside, pxIn = g.input.x * n, pyIn = g.input.y * n;
            for (const tp of g.input.taps()) {
              tapCnt++; pulseT = t;
              const tx = tp.x * n, ty = tp.y * n;
              let hit = false;
              for (const c of cars) if (c.up && Math.hypot(c.x - tx, cableY(c.x) + 8 - ty) < 11) { c.w += 2.2; c.pingT = t; hit = true; }
              if (!hit) {
                let lastUp = 1e9; for (const c of cars) if (c.up) lastUp = Math.min(lastUp, c.x0 + cableOff);
                cars.push({ id: 20 + sent++, up: true, extra: true, x0: Math.min(-10, lastUp - 16) - cableOff, th: 0.25, w: 1.2, passed: false, pingT: t });
                if (cars.length > 11) cars.splice(cars.findIndex(c => c.extra), 1);
              }
            }
            const tMul = held ? (0.3 + (pxIn / n) * 2.1) : 1;
            speedMul += (tMul - speedMul) * Math.min(1, dt * 4);
            cableOff += sp * speedMul * dt;

            d.set(bg.d);
            // Sweeping live aurora curtains across the sky (and mirrored in Frozen Fjord!)
            const boost = (t - pulseT < 0.8) ? 0.25 : 0;
            for (let x = 0; x < n; x++) {
              const bend = held ? Math.exp(-Math.pow((x - pxIn) / 9, 2)) * (pyIn - 12) * 0.4 : 0;
              const y0 = 6 + Math.round(Math.sin(x * 0.14 + t * 1.1) * 3.5 + Math.cos(x * 0.08 - t * 0.7) * 2 + bend);
              for (let dy = 0; dy < 11; dy++) {
                const yy = y0 + dy;
                if (yy >= 0 && yy < 28) {
                  const col = AU.rib[dy < 3 ? 2 : dy < 7 ? 1 : 0];
                  d[yy * n + x] = mix(d[yy * n + x], col, clamp((dy < 5 ? 0.52 : 0.3) + boost, 0, 0.85));
                }
              }
              if (terName === 'Frozen Fjord') {
                const ry = 41 + ((y0 * 0.3) | 0);
                if (ry < n) d[ry * n + x] = mix(d[ry * n + x], AU.rib[1], 0.42);
              }
            }

            for (const c of cars) {
              const x = c.up ? c.x0 + cableOff : c.x0 - cableOff;
              const over = c.up ? x > px : x < px;
              if (over && !c.passed) { c.passed = true; c.w += (c.up ? -1.1 : 1.1); }
              if (!over) c.passed = false;
              c.w += (-9 * c.th - 0.55 * c.w + 0.25 * Math.sin(t * 0.9 + c.id) + (held ? ((pxIn - 25) / 25) * 1.6 : 0)) * dt;
              c.th = clamp(c.th + c.w * dt, -0.5, 0.5); c.x = x;
              if (c.up && x > n + 28) { if (c.extra) c.gone = true; else c.x0 -= 3 * gap; }
              if (!c.up && x < -28) c.x0 += 3 * gap;
            }
            for (let i = cars.length - 1; i >= 0; i--) if (cars[i].gone) cars.splice(i, 1);

            for (let x = 0; x < n; x++) put(g, x, Math.round(rearY(x)), AU.ice[1]);
            for (const c of cars) if (!c.up && c.x > -12 && c.x < n + 12) iceCabin(c, c.x + RO[0], rearY(c.x + RO[0]), 0.72, c.th);
            // Frosted icicle pylon
            for (let y = py + 3; y < n; y++) {
              const hw = 1 + (y - py) * 0.12;
              put(g, px - hw, y, AU.ice[2]); put(g, px + hw, y, AU.ice[3]);
              if ((y % 4) === 0) line(g, px - hw, y, px + hw, y, AU.ice[1]);
            }
            rect(g, px - 3, py + 1, 7, 1, AU.ice[3]);
            put(g, px - 2, py + 2, AU.ice[3]); put(g, px + 2, py + 2, AU.ice[3]); put(g, px + 2, py + 3, AU.ice[2]); // icicles!
            for (let x = 0; x < n; x++) put(g, x, Math.round(cableY(x)), AU.ice[3]);
            for (const c of cars) if (c.up && c.x > -12 && c.x < n + 12) {
              const cy = cableY(c.x);
              fastGlow(g, c.x, cy + 9, 8.5, AU.glow, 4, 0.42);
              iceCabin(c, c.x, cy, 1, c.th);
              if (t - c.pingT < 0.5) ring(g, c.x, cy + 9, 4 + (t - c.pingT) * 14, AU.rib[1]);
            }
            for (const s0 of snow) {
              const sx = (s0.x - t * 3 + Math.sin(t * 2 + s0.y) * 1.5 + n * 4) % n, sy = (s0.y + t * s0.sp) % n;
              put(g, sx, sy, WHITE);
            }
            if (held) fastGlow(g, pxIn, pyIn, 7, AU.rib[1], 3, 0.45);
          };
        }

        // ============================================================
        // LEGENDARY 2: CLOUD KINGDOM
        // ============================================================
        const skyName = wpick(LR, [['Celestial Noon', 38], ['Peach Mirage', 34], ['Twilight Citadel', 28]]);
        const islName = wpick(LR, [['Sky Waterfalls', 38], ['Spire Citadel', 34], ['Archipelago', 28]]);
        const gonName = wpick(LR, [['Gilded Ivory', 55], ['Azure Sail', 45]]);
        T(g, 'Sky', skyName); T(g, 'Islands', islName); T(g, 'Gondola', gonName);

        const SKIES = {
          'Celestial Noon': { sky: pal(['#2862b8', '#4284d2', '#68ace8', '#9cd0f6', '#d8eefc']), cld: pal(['#a6c8e8', '#d8ecfc', '#ffffff']), gold: hx('#f0c24c'), grass: hx('#4e9a62'), rock: hx('#82788a'), ink: hx('#243054') },
          'Peach Mirage': { sky: pal(['#443c7c', '#7c568c', '#ba748e', '#e89e8c', '#fcd2a8']), cld: pal(['#d69aa2', '#f4c8b8', '#fff0de']), gold: hx('#f6c858'), grass: hx('#669458'), rock: hx('#786074'), ink: hx('#2a2044') },
          'Twilight Citadel': { sky: pal(['#161a48', '#262b68', '#423e84', '#6c589a', '#a078a8']), cld: pal(['#565284', '#867cb0', '#c8bedc']), gold: hx('#ffd868'), grass: hx('#3a6e64'), rock: hx('#4e486c'), ink: hx('#141432') },
        };
        const CK = SKIES[skyName], ink = CK.ink;
        const bg = K.layer(n);
        grad(bg, 0, n, CK.sky, 0, n, false);
        if (skyName === 'Twilight Citadel') {
          for (let k = 0; k < 18; k++) put(bg, K.hash(k, 1, lseed) * n, K.hash(k, 2, lseed) * 24, K.hash(k, 3, lseed) > 0.7 ? WHITE : CK.cld[2]);
        }
        fastGlow(bg, 12, 10, 8, CK.cld[2], 3, 0.35); K.ell(bg, 12, 10, 2.7, 2.7, WHITE);
        // Floating sky-islands!
        const islands = islName === 'Archipelago'
          ? [[10, 32, 8], [26, 38, 9], [41, 27, 8]]
          : [[11, 31, 9], [38, 34, 11]];
        for (const [ix, iy, iw] of islands) {
          // Rocky tapered underside + lush green top
          for (let dy = 0; dy < 7; dy++) {
            const hw = Math.max(1, Math.round((iw / 2) * (1 - dy / 7)));
            rect(bg, ix - hw, iy + dy, hw * 2 + 1, 1, dy < 2 ? CK.grass : dy < 4 ? CK.rock : shade(CK.rock, 0.72));
          }
          if (islName === 'Spire Citadel') {
            rect(bg, ix - 2, iy - 6, 5, 6, CK.cld[2]); rect(bg, ix - 1, iy - 9, 3, 3, CK.gold); put(bg, ix, iy - 10, WHITE);
          } else {
            // Tiny golden dome or windmill
            rect(bg, ix - 1, iy - 4, 3, 4, CK.cld[2]); put(bg, ix, iy - 5, CK.gold);
          }
        }
        const gonT = gonName === 'Gilded Ivory' ? K.tones(hx('#f2e8d0')) : K.tones(hx('#3874c4'));
        const trimBand = gonName === 'Gilded Ivory' ? hx('#c83c48') : CK.gold;
        const winGlass = skyName === 'Twilight Citadel' ? hx('#ffcf68') : hx('#325e9c');
        const birds = [];

        function skyGondola(car, gx, gy, sc, th, t) {
          const W = 12 * sc, H = 9.5 * sc, hh = 5 * sc, cs = Math.cos(th), sn = Math.sin(th);
          const r = Math.ceil(hh + H + 3), x0 = Math.max(0, Math.floor(gx - r)), x1 = Math.min(n - 1, Math.ceil(gx + r)), y0 = Math.max(0, Math.floor(gy - 2)), y1 = Math.min(n - 1, Math.ceil(gy + r));
          for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
            const dx = x + 0.5 - gx, dy = y + 0.5 - gy, u = dx * cs + dy * sn, v = -dx * sn + dy * cs;
            let c = 0;
            if (v < 0.6 && v > -1.5 && Math.abs(u) < 2.2 * sc) c = CK.gold;
            else if (v >= 0.6 && v < hh && Math.abs(u) < 0.6) c = CK.gold;
            else if (v >= hh && v < hh + H && Math.abs(u) < W / 2) {
              const vy = v - hh, ax = Math.abs(u);
              // Boat-shaped sky-gondola hull curving in at bottom
              if (vy > H - 2.5 * sc && ax > W / 2 - (vy - (H - 2.5 * sc)) * 1.1) continue;
              if (vy < 1.5 * sc) c = CK.gold;
              else if (vy >= 2.2 * sc && vy < 5.6 * sc && ax < W / 2 - 1.2 * sc) {
                c = Math.abs(u) < 0.7 * sc ? ink : (vy < 3.4 * sc ? mix(winGlass, WHITE, 0.35) : winGlass);
              } else c = Math.abs(vy - 6.4 * sc) < 0.7 * sc ? trimBand : (u > 1.5 * sc ? gonT[3] : gonT[2]);
            }
            if (c) Lc.d[y * n + x] = c;
          }
          commitBox(g, Lc, x0, y0, x1, y1, ink);
          // Fluttering crimson/gold pennant behind roof
          if (sc > 0.85) {
            const fl = Math.round(Math.sin(t * 7 + car.id) * 0.9);
            const pCol = gonName === 'Gilded Ivory' ? hx('#d84248') : CK.gold;
            put(g, gx - 6, gy + 5, pCol); put(g, gx - 7, gy + 5 + fl, pCol); put(g, gx - 8, gy + 5 + fl, WHITE);
          }
        }

        return (t) => {
          const dt = Math.min(0.2, t - lastT); lastT = t;
          const held = g.input.down && g.input.inside, pxIn = g.input.x * n, pyIn = g.input.y * n;
          for (const tp of g.input.taps()) {
            tapCnt++;
            const tx = tp.x * n, ty = tp.y * n;
            for (let k = 0; k < 4; k++) birds.push({ x: tx + (K.hash(tapCnt, k, lseed) - 0.5) * 4, y: ty + (K.hash(tapCnt, k + 5, lseed) - 0.5) * 3, vx: (k & 1 ? 10 : -10) + K.hash(tapCnt, k + 9, lseed) * 4, vy: -4 - k, born: t });
            let hit = false;
            for (const c of cars) if (c.up && Math.hypot(c.x - tx, cableY(c.x) + 8 - ty) < 11) { c.w += 2.2; c.pingT = t; hit = true; }
            if (!hit) {
              let lastUp = 1e9; for (const c of cars) if (c.up) lastUp = Math.min(lastUp, c.x0 + cableOff);
              cars.push({ id: 20 + sent++, up: true, extra: true, x0: Math.min(-10, lastUp - 16) - cableOff, th: 0.25, w: 1.2, passed: false, pingT: t });
              if (cars.length > 11) cars.splice(cars.findIndex(c => c.extra), 1);
            }
          }
          const tMul = held ? (0.35 + (pxIn / n) * 2.0) : 1;
          speedMul += (tMul - speedMul) * Math.min(1, dt * 4);
          cableOff += sp * speedMul * dt;

          d.set(bg.d);
          // Cascading sky waterfalls pouring off islands into clouds!
          if (islName === 'Sky Waterfalls') {
            for (const [ix, iy] of islands) {
              for (let y = iy + 2; y < 46; y++) {
                put(g, ix + 1, y, ((y - Math.floor(t * 10)) & 3) === 0 ? WHITE : CK.cld[1]);
              }
            }
          }
          // Billowing cloud sea at bottom
          for (let x = 0; x < n; x++) {
            const top = 42 + Math.round(Math.sin(x * 0.24 + t * 0.6) * 2 + Math.cos(x * 0.5 - t * 0.4) * 1.2);
            for (let y = top; y < n; y++) d[y * n + x] = y === top ? CK.cld[2] : y < top + 3 ? CK.cld[1] : CK.cld[0];
          }
          for (const c of cars) {
            const x = c.up ? c.x0 + cableOff : c.x0 - cableOff;
            const over = c.up ? x > px : x < px;
            if (over && !c.passed) { c.passed = true; c.w += (c.up ? -1.1 : 1.1); }
            if (!over) c.passed = false;
            c.w += (-9 * c.th - 0.55 * c.w + 0.25 * Math.sin(t * 0.9 + c.id) + (held ? ((pxIn - 25) / 25) * 1.6 : 0)) * dt;
            c.th = clamp(c.th + c.w * dt, -0.5, 0.5); c.x = x;
            if (c.up && x > n + 28) { if (c.extra) c.gone = true; else c.x0 -= 3 * gap; }
            if (!c.up && x < -28) c.x0 += 3 * gap;
          }
          for (let i = cars.length - 1; i >= 0; i--) if (cars[i].gone) cars.splice(i, 1);

          for (let x = 0; x < n; x++) put(g, x, Math.round(rearY(x)), mix(CK.gold, CK.cld[2], 0.4));
          for (const c of cars) if (!c.up && c.x > -12 && c.x < n + 12) skyGondola(c, c.x + RO[0], rearY(c.x + RO[0]), 0.72, c.th, t);
          // White marble & gold sky-spire pylon
          for (let y = py + 2; y < 44; y++) {
            const hw = 1 + (y - py) * 0.08;
            rect(g, Math.round(px - hw), y, Math.max(2, Math.round(hw * 2)), 1, (y & 3) === 0 ? CK.gold : CK.cld[2]);
          }
          rect(g, px - 3, py + 1, 7, 1, CK.gold);
          for (let x = 0; x < n; x++) put(g, x, Math.round(cableY(x)), CK.gold);
          for (const c of cars) if (c.up && c.x > -12 && c.x < n + 12) {
            const cy = cableY(c.x);
            skyGondola(c, c.x, cy, 1, c.th, t);
            if (t - c.pingT < 0.5) ring(g, c.x, cy + 8, 4 + (t - c.pingT) * 14, CK.gold);
          }
          // Tap sky-birds
          for (let i = birds.length - 1; i >= 0; i--) {
            const b = birds[i], age = t - b.born;
            if (age > 1.8) { birds.splice(i, 1); continue; }
            const bx = b.x + b.vx * age, by = b.y + b.vy * age + Math.sin(age * 10 + i) * 1.2;
            const wing = (Math.floor(age * 10) & 1) ? -1 : 1;
            put(g, bx, by, WHITE); put(g, bx - 1, by + wing, CK.gold); put(g, bx + 1, by + wing, CK.gold);
          }
          if (held) {
            for (let j = -5; j <= 5; j++) put(g, pxIn + j, pyIn + Math.sin(j * 0.7 + t * 8) * 1.2, CK.gold);
          }
        };
      }

      // ---- STANDARD CABLE CAR ----
      const TM = CABLE_TIMES[time], SE = SEASONS[season], sky = TM.sky, low = sky[sky.length - 1], ink = shade(TM.amb, 0.42);
      const warmWin = !!TM.warmWin;
      const lit = (c, k = 0) => {
        const l = mix(shade(c, 0.55 + 0.45 * TM.lit), TM.amb, TM.night ? 0.35 : 0.2);
        return k > 0 ? mix(l, TM.key, 0.3 * k) : k < 0 ? mix(l, TM.amb, -0.4 * k) : l;
      };
      const px = pxStd, py = pyStd;
      const A = [-16, place === 'Peaks' ? 40 : 46], B = [n + 18, place === 'Peaks' ? -6 : -2], sag = 3.2;
      const cableY = x => { const [x0, y0, x1, y1] = x < px ? [A[0], A[1], px, py] : [px, py, B[0], B[1]], u = (x - x0) / (x1 - x0); return y0 + (y1 - y0) * u + sag * 4 * u * (1 - u); };
      const RO = [2, -5], rearY = x => cableY(x - RO[0]) + RO[1];
      const sunX = n * sunFrac, sunY = time === 'Sunset' || time === 'Dawn' ? 24 : 9;

      // Still background
      const bg = K.layer(n);
      grad(bg, 0, n, sky, 0, n, false);
      if (TM.night) {
        for (let k = 0; k < 26; k++) put(bg, K.hash(k, 1, seed) * n, K.hash(k, 2, seed) * 24, K.hash(k, 3, seed) > 0.72 ? WHITE : mix(sky[2], WHITE, 0.45));
        fastGlow(bg, sunX, sunY, 10, TM.glow, 4, 0.35);
        K.ell(bg, sunX, sunY, 2.8, 2.8, TM.sun);
        K.ell(bg, sunX + 1.1, sunY - 0.7, 2.3, 2.3, sky[1]);
      } else {
        fastGlow(bg, sunX, sunY, time === 'Sunset' ? 16 : 11, TM.glow, 4, time === 'Sunset' ? 0.5 : 0.3);
        K.ell(bg, sunX, sunY, 2.6, 2.6, TM.sun);
      }

      // Far peaks
      const farC = mix(mix(lit(hx(SE.far)), TM.amb, 0.2), low, 0.35), farLit = mix(farC, TM.key, 0.3);
      const farSnow = mix(lit(hx('#f4f6fa'), 1), low, 0.25), farSnowSh = mix(farSnow, TM.amb, 0.25);
      const peaks = Array.from({ length: R.int(3, 5) }, () => ({ x: R.range(-5, n + 5), h: R.range(7, 14) + (place === 'Peaks' || place === 'Glacier' ? 4 : 0), w: R.range(0.8, 1.4) }));
      const farTop = x => { let top = 34; for (const p of peaks) top = Math.min(top, 34 - p.h + Math.abs(x - p.x) * p.w + (K.hash(x, 3, seed) < 0.3 ? 1 : 0)); return top; };
      for (let x = 0; x < n; x++) {
        const top = Math.round(farTop(x));
        for (let y = Math.max(0, top); y < n; y++) {
          const fromTop = y - top, right = farTop(x + 1) > farTop(x - 1);
          bg.d[y * n + x] = fromTop < 2 + (34 - top) * 0.25 && (34 - top) > 6 ? ((right === (sunX > n / 2)) ? farSnow : farSnowSh) : (right === (sunX > n / 2)) ? farLit : farC;
        }
      }

      // Near slope (4 distinct places!)
      const slopeC = season === 'Winter' || place === 'Glacier'
        ? pal(['#8e9cba', '#b0bed2', '#ccd8e6', '#eaf0f2', '#f6f8fa']).map(c => lit(c))
        : K.tones(lit(hx(SE.slope)));
      const pine = K.tones(lit(hx(SE.pine)));
      const groundY = x => {
        if (place === 'Gorge') return 35 + 13 * Math.exp(-Math.pow((x - 18) / 11, 2)) - Math.max(0, x - 24) * 0.45;
        if (place === 'Peaks') return 50 - Math.max(0, x - 6) * 0.62 + 2 * Math.sin(x * 0.3 + seed);
        if (place === 'Glacier') return 48 - Math.max(0, x - 10) * 0.58 + 1.5 * Math.sin(x * 0.22 + seed);
        return 47 - Math.max(0, x - 14) * 0.55 + 1.2 * Math.sin(x * 0.25 + seed);
      };
      const groundArr = new Int16Array(n);
      for (let x = 0; x < n; x++) {
        const top = Math.round(groundY(x));
        groundArr[x] = top;
        for (let y = Math.max(0, top); y < n; y++) {
          let c = y === top ? slopeC[3] : y < top + 3 ? slopeC[2] : slopeC[1];
          if (place === 'Glacier' && y > top + 3) {
            const ledge = Math.abs((y - top) - (6 + Math.round(noise1((x + seed) / 6, seed) * 5)));
            if (ledge < 1) c = lit(hx('#4e98be'));
            else if (ledge === 1) c = lit(hx('#82c4e0'));
          }
          bg.d[y * n + x] = c;
        }
      }
      if (place === 'Peaks') {
        for (let x = 0; x < n; x++) { const top = Math.round(groundY(x)); for (let y = Math.max(0, top); y < Math.min(n, top + 2); y++) if (K.hash(x, y, seed) < 0.5 && season !== 'Winter') bg.d[y * n + x] = lit(hx('#8a8496')); }
      }
      // Pines & Spring wildflowers on slope
      for (let k = 0; k < 24; k++) {
        const x = Math.round(K.hash(k, 7, seed) * n), base = Math.round(groundY(x)) + 2 + Math.floor(K.hash(k, 8, seed) * 6), h = 3 + Math.floor(K.hash(k, 9, seed) * 3);
        if (base >= n + 2 || (place === 'Valley' && x < 14) || (place === 'Gorge' && x > 8 && x < 27) || place === 'Glacier') continue;
        const pc = season === 'Autumn' && K.hash(k, 10, seed) < 0.5 ? K.tones(lit(hx('#e0a02e'))) : pine;
        for (let r = 0; r < h; r++) { const hw = Math.floor(r * 0.5 + 0.3); for (let q = -hw; q <= hw; q++) put(bg, x + q, base - h + r, (q > 0) === (sunX > n / 2) ? pc[3] : pc[2]); }
        if (season === 'Winter') put(bg, x, base - h, slopeC[4]);
        put(bg, x, base, pc[0]);
      }
      if (season === 'Spring' && place !== 'Glacier') {
        const flCols = pal(['#f6d658', '#f490a8', '#ffffff']);
        for (let k = 0; k < 14; k++) {
          const fx = 16 + Math.floor(K.hash(k, 14, seed) * 32), fy = Math.round(groundY(fx)) + 1 + (k % 4);
          if (fy < n) put(bg, fx, fy, flCols[k % 3]);
        }
      }

      // Place hero landmarks: Valley town, Gorge stone arch bridge, or Glacier summit chalet
      const townLights = [];
      if (place === 'Valley') {
        const vy = 45, valley = K.tones(lit(hx(season === 'Winter' ? '#dce6ee' : season === 'Autumn' ? '#9a9a4a' : '#6aa04e')));
        for (let y = vy; y < n; y++) for (let x = 0; x < Math.min(n, 18 + (y - vy) * 2); x++) if (y > groundY(x) - 0.5 || x < 16) bg.d[y * n + x] = y === vy ? valley[3] : valley[2];
        const river = mix(lit(hx('#4a7ab8')), low, 0.3);
        for (let y = vy + 1; y < n; y++) { const x0 = Math.round(3 + (y - vy) * 1.6 + Math.sin(y) * 0.6); rect(bg, x0, y, 3, 1, (y & 1) ? river : mix(river, low, 0.35)); }
        const walls = pal(['#eadcc0', '#d8b080', '#f0ece2']), roofs = pal(['#b04a34', '#6a5a6a', '#8a5a3a']);
        for (let k = 0; k < 7; k++) {
          const hx0 = Math.round(K.hash(k, 11, seed) * 17), hy = vy + 1 + Math.floor(K.hash(k, 12, seed) * 3);
          rect(bg, hx0, hy, 3, 2, lit(walls[k % 3])); rect(bg, hx0, hy - 1, 3, 1, lit(roofs[k % 3])); put(bg, hx0 + 1, hy - 2, lit(roofs[k % 3]));
          if (warmWin) townLights.push([hx0 + 1, hy + 1]);
        }
        const cx = Math.round(6 + K.hash(1, 13, seed) * 6); rect(bg, cx, vy - 2, 2, 4, lit(hx('#f0ece2'), 1)); put(bg, cx, vy - 3, lit(hx('#6a5a6a'))); put(bg, cx + 1, vy - 3, lit(hx('#6a5a6a'))); put(bg, cx, vy - 4, lit(hx('#6a5a6a')));
      } else if (place === 'Gorge') {
        // Rushing river at bottom + stone arch viaduct spanning the gorge!
        const riv = lit(hx('#3878b8'));
        for (let y = 45; y < n; y++) rect(bg, 11, y, 14, 1, (y & 1) ? riv : mix(riv, WHITE, 0.35));
        const st = K.tones(lit(hx('#b8afa0')));
        rect(bg, 7, 39, 22, 2, st[3]);
        for (let x = 9; x < 27; x++) {
          const arch = 41 + Math.round(Math.pow((x - 18) / 7, 2) * 5);
          for (let y = 41; y < Math.min(n, arch); y++) bg.d[y * n + x] = st[2];
        }
        rect(bg, 9, 41, 2, 8, st[1]); rect(bg, 25, 41, 2, 8, st[1]);
      } else if (place === 'Glacier') {
        // Blue glacial tongue flowing into valley + tiny alpine chalet
        for (let x = 0; x < 24; x++) {
          const gy = 43 + Math.round(Math.sin(x * 0.25) * 1.5);
          for (let y = gy; y < n; y++) bg.d[y * n + x] = y === gy ? lit(hx('#d8f2fc'), 1) : ((x + y) % 5 === 0 ? lit(hx('#4896c0')) : lit(hx('#7ec4e2')));
        }
        if (warmWin) { rect(bg, 41, 25, 4, 3, lit(hx('#8a5a3a'))); townLights.push([42, 26]); townLights.push([43, 26]); }
      }

      // Pylon
      const steel = K.tones(lit(hx(steelCol)));
      const pyBase = Math.round(groundY(px)) + 3, pyTop = Math.round(py) + 3;
      function pylon(t) {
        for (let y = pyTop; y < Math.min(n, pyBase); y++) {
          const hw = 1 + (y - pyTop) * 0.12, xl = Math.round(px - hw), xr = Math.round(px + hw);
          put(g, xl, y, steel[1]); put(g, xr, y, steel[2]);
          const span = xr - xl, k = (y - pyTop) % Math.max(2, span);
          if (span > 1) { put(g, xl + Math.min(span, k), y, steel[1]); put(g, xr - Math.min(span, k), y, steel[1]); }
        }
        rect(g, px - 1, pyTop - 3, 3, 3, steel[2]); rect(g, px - 1, pyTop - 3, 3, 1, steel[3]);
        line(g, px, pyTop - 3, px + RO[0], Math.round(py + RO[1]) + 1, steel[1]);
        rect(g, px - 3, Math.round(py) + 1, 7, 1, steel[0]); rect(g, px - 3 + RO[0], Math.round(py + RO[1]) + 1, 7, 1, steel[0]);
        if (weather === 'Breeze') {
          // Fluttering alpine safety pennant on top of pylon
          const fl = Math.round(Math.sin(t * 9) * 0.8);
          put(g, px, pyTop - 4, steel[2]); put(g, px + 1, pyTop - 4, hx('#e8483c')); put(g, px + 2, pyTop - 4 + fl, hx('#f8c448'));
        }
      }

      // Cabins
      const cabCols = Object.values(CABINS), mainCab = hx(CABINS[cabName] || CABINS.Red);
      const glassC = warmWin ? [mix(lit(hx('#4a4a6a')), TM.key, 0.15), hx('#ffd27a')] : [lit(hx('#3a5a7a')), lit(hx('#b8d4ea'), 1)];
      const Lc = K.layer(n);
      const warmTones = c => [mix(shade(c, 0.4), TM.amb, 0.35), mix(shade(c, 0.66), TM.amb, 0.25), c, mix(c, TM.key, 0.35), mix(c, TM.key, 0.7)];
      function cabin(car, gx, gy, sc, th, flash) {
        const W = 12 * sc, H = 10 * sc, hh = 5 * sc, BT = car.T || (car.T = warmTones(lit(car.col))), cs = Math.cos(th), sn = Math.sin(th), sunR = sunX > n / 2 ? 1 : -1;
        const r = Math.ceil(hh + H + 2), x0 = Math.max(0, Math.floor(gx - r)), x1 = Math.min(n - 1, Math.ceil(gx + r)), y0 = Math.max(0, Math.floor(gy - 2)), y1 = Math.min(n - 1, Math.ceil(gy + r));
        for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
          const dx = x + 0.5 - gx, dy = y + 0.5 - gy, u = dx * cs + dy * sn, v = -dx * sn + dy * cs;
          let c = 0;
          if (v < 0.5 && v > -1.6 && Math.abs(u) < 2.2 * sc) c = v < -0.6 ? steel[2] : steel[0];
          else if (v >= 0.5 && v < hh && Math.abs(u) < 0.6) c = steel[1];
          else if (v >= hh - 1 && v < hh && Math.abs(u) < 3 * sc) c = steel[1];
          else if (v >= hh && v < hh + H && Math.abs(u) < W / 2) {
            const vy = v - hh, ax = Math.abs(u), cr = 2 * sc, cr2 = cr * cr;
            if (vy < cr && ax > W / 2 - cr) { const ddx = ax - (W / 2 - cr), ddy = cr - vy; if (ddx * ddx + ddy * ddy > cr2) continue; }
            if (vy > H - cr && ax > W / 2 - cr) { const ddx = ax - (W / 2 - cr), ddy = vy - (H - cr); if (ddx * ddx + ddy * ddy > cr2) continue; }
            const litSide = u * sunR > W / 2 - 2.5 * sc, shSide = u * sunR < -(W / 2 - 2 * sc);
            if (vy < 1.6 * sc) c = vy < 0.8 ? BT[4] : BT[3];
            else if (vy >= 2.6 * sc && vy < 6.2 * sc && ax < W / 2 - 1.2 * sc) {
              const wq = Math.floor((u + W / 2 - 1.2 * sc) / (3.2 * sc)), wu = (u + W / 2 - 1.2 * sc) - wq * 3.2 * sc;
              if (wu < 0.8 * sc) c = BT[1];
              else {
                c = flash ? hx('#fff2a8') : (vy < 3.6 * sc ? glassC[1] : glassC[0]);
                const head = K.hash(car.id, wq, seed) < 0.45 && vy > 4.2 * sc && Math.abs(wu - 2 * sc) < 0.9 * sc;
                if (head) c = warmWin ? mix(ink, glassC[1], 0.25) : ink;
              }
            } else c = vy > H - 1.2 * sc ? BT[1] : litSide ? BT[3] : shSide ? BT[1] : BT[2];
            if (vy >= 6.8 * sc && vy < 7.6 * sc) c = mix(c, WHITE, 0.45);
          }
          if (c) Lc.d[y * n + x] = c;
        }
        commitBox(g, Lc, x0, y0, x1, y1, ink);
      }

      const sp = 3.6, gap = gapStd, cars = [];
      const col = k => cabName === 'Mixed' ? hx(cabCols[(k + seed) % cabCols.length]) : mainCab;
      for (let k = 0; k < 3; k++) cars.push({ id: k, up: true, x0: startUpX - k * gap - 3 * sp, th: 0, w: 0, col: col(k), passed: false, pingT: -9 });
      for (let k = 0; k < 3; k++) cars.push({ id: 10 + k, up: false, x0: startDnX + k * gap + 3 * sp, th: 0, w: 0, col: col(k + 1), passed: false, pingT: -9 });
      let lastT = 0, sent = 0, tapCnt = 0, cableOff = 0, speedMul = 1;
      const sparks = [];
      const cloudC = time === 'Sunset'
        ? [mix(sky[3], hx('#d8a89a'), 0.45), mix(sky[5], hx('#fff0d8'), 0.65)]
        : TM.night
          ? [mix(sky[1], sky[3], 0.5), mix(sky[2], sky[4], 0.6)]
          : [mix(low, TM.amb, 0.15), mix(low, WHITE, 0.6)];

      return (t) => {
        const dt = Math.min(0.2, t - lastT); lastT = t;
        const held = g.input.down && g.input.inside;
        const pxIn = (mirror ? (1 - g.input.x) : g.input.x) * n, pyIn = g.input.y * n;
        for (const tp of g.input.taps()) {
          tapCnt++;
          const tx = (mirror ? (1 - tp.x) : tp.x) * n, ty = tp.y * n;
          let hitCar = null;
          for (const c of cars) if (c.up && Math.hypot(c.x - tx, cableY(c.x) + 8 - ty) < 11) hitCar = c;
          if (hitCar) {
            hitCar.w += 2.3; hitCar.pingT = t;
          } else {
            let lastUp = 1e9; for (const c of cars) if (c.up) lastUp = Math.min(lastUp, c.x0 + cableOff);
            cars.push({ id: 20 + sent++, up: true, extra: true, x0: Math.min(-10, lastUp - 16) - cableOff, th: 0.28, w: 1.4, col: col(3 + sent), passed: false, pingT: t });
            if (cars.length > 11) cars.splice(cars.findIndex(c => c.extra), 1);
            for (const c of cars) if (c.up) c.w += 0.9;
          }
          for (let k = 0; k < 5; k++) sparks.push({ x: px, y: py, vx: (K.hash(tapCnt, k, seed) - 0.5) * 16, vy: -7 - K.hash(tapCnt, k + 7, seed) * 8, born: t });
        }
        const tMul = held ? (0.3 + (pxIn / n) * 2.1) : 1;
        speedMul += (tMul - speedMul) * Math.min(1, dt * 4);
        cableOff += sp * speedMul * dt;

        d.set(bg.d);
        for (let k = 0; k < 3; k++) {
          const cw = 10 + K.hash(k, 30, seed) * 8, cx = ((K.hash(k, 31, seed) * 90 + t * (0.5 + k * 0.2)) % 90) - 20, cy = 4 + K.hash(k, 32, seed) * 12;
          K.ell(g, cx, cy + 1, cw / 2, 1.8, cloudC[0]); K.ell(g, cx - cw * 0.15, cy, cw * 0.28, 1.8, cloudC[1]); K.ell(g, cx + cw * 0.15, cy - 0.4, cw * 0.22, 1.6, cloudC[1]);
        }
        if (place === 'Peaks') for (let x = 0; x < n; x++) {
          const top = 40 + Math.round(2.2 * Math.sin(x * 0.22 + t * 0.35 + seed) + 1.4 * Math.sin(x * 0.53 - t * 0.2));
          for (let y = top; y < n; y++) if (y > groundArr[x] + 1 || x < px - 6) d[y * n + x] = y === top ? cloudC[1] : y < top + 3 ? mix(cloudC[1], cloudC[0], 0.4) : cloudC[0];
        }
        if (weather === 'Mist') {
          for (let x = 0; x < n; x++) {
            const my = 36 + Math.round(Math.sin(x * 0.18 + t * 0.5) * 2);
            for (let dy = 0; dy < 4; dy++) if (my + dy < n) d[(my + dy) * n + x] = mix(d[(my + dy) * n + x], cloudC[1], 0.28);
          }
        }
        for (const [lx, ly] of townLights) put(g, lx, ly, (Math.floor(t * 0.7 + lx) % 7) ? hx('#ffd070') : hx('#ffb050'));

        for (const c of cars) {
          const x = c.up ? c.x0 + cableOff : c.x0 - cableOff;
          const over = c.up ? x > px : x < px;
          if (over && !c.passed) { c.passed = true; c.w += (c.up ? -1.1 : 1.1); }
          if (!over) c.passed = false;
          const gust = held ? ((pxIn - 25) / 25) * 1.9 : 0;
          c.w += (-9 * c.th - 0.55 * c.w + (weather === 'Breeze' ? 0.5 : 0.25) * Math.sin(t * 1.1 + c.id) + gust) * dt;
          c.th = clamp(c.th + c.w * dt, -0.52, 0.52); c.x = x;
          if (c.up && x > n + 30) { if (c.extra) c.gone = true; else c.x0 -= 3 * gap; }
          if (!c.up && x < -30) c.x0 += 3 * gap;
        }
        for (let i = cars.length - 1; i >= 0; i--) if (cars[i].gone) cars.splice(i, 1);

        for (let x = 0; x < n; x++) put(g, x, Math.round(rearY(x)), mix(ink, low, 0.35));
        for (const c of cars) if (!c.up && c.x > -12 && c.x < n + 12) cabin(c, c.x + RO[0], rearY(c.x + RO[0]), 0.72, c.th, false);
        pylon(t);
        for (let x = 0; x < n; x++) put(g, x, Math.round(cableY(x)), ink);
        for (const c of cars) if (c.up && c.x > -12 && c.x < n + 12) {
          const cy = cableY(c.x), flash = (t - c.pingT < 0.45);
          if (warmWin || flash) fastGlow(g, c.x, cy + 9, TM.night ? 8 : 5.5, hx('#ffcf78'), 3, TM.night ? 0.4 : 0.25);
          cabin(c, c.x, cy, 1, c.th, flash);
          // Rare Find Tier 1: Alpine Garland & twinkling gold bell across every ascending cabin roof!
          if (rf.tier === 1) {
            const rx = Math.round(c.x), ry = Math.round(cy + 5);
            const fl1 = hx('#ee5458'), fl2 = hx('#f8d248'), gr = hx('#368446');
            for (let q = -5; q <= 5; q++) put(g, rx + q, ry, (q & 1) ? gr : (q % 4 === 0 ? fl1 : fl2));
            put(g, rx, ry - 1, ((t * 5) | 0) & 1 ? WHITE : fl2);
          }
          if (flash) ring(g, c.x, cy + 9, 4 + (t - c.pingT) * 14, hx('#fff0a8'));
        }
        // Rare Find Tier 2: Secret Soaring Eagle gliding across the alpine sky!
        if (rfEagle) {
          const span = n + 18, f = rfEagle.dir;
          const ex = Math.round((((t * 4.8 * f + rfEagle.ph * 8) % span) + span) % span) - 9;
          const ey = Math.round(rfEagle.y0 + Math.sin(t * 1.4 + rfEagle.ph) * 2.2);
          const bank = Math.sin(t * 3.8 + rfEagle.ph) > 0.55 ? -1 : 0;
          const e0 = hx('#3a2414'), e1 = hx('#7a4e28'), eHd = hx('#f4f2ec'), eBk = hx('#f2b832');
          if (ex >= -4 && ex < n + 4) {
            // Sweeping dark-brown wings + snowy white head & tail + gold beak
            put(g, ex - 3 * f, ey + bank, e0); put(g, ex - 2 * f, ey - 1 + bank, e1); put(g, ex - f, ey, e0);
            put(g, ex, ey, e1); put(g, ex + f, ey - 1 + bank, e1); put(g, ex + 2 * f, ey + bank, e0);
            put(g, ex + f, ey, eHd); put(g, ex + 2 * f, ey, eBk); // white head & gold beak
            put(g, ex - 2 * f, ey + 1, eHd); // white tail fan
          }
        }
        if (weather === 'Snowfall' || (season === 'Winter' && weather === 'Breeze')) {
          for (let k = 0; k < 14; k++) {
            const sx = (K.hash(k, 40, seed) * n - t * 4 + n * 4) % n, sy = (K.hash(k, 41, seed) * n + t * 7) % n;
            put(g, sx, sy, WHITE);
          }
        }
        for (let i = sparks.length - 1; i >= 0; i--) {
          const s0 = sparks[i], age = t - s0.born;
          if (age > 0.6) { sparks.splice(i, 1); continue; }
          put(g, s0.x + s0.vx * age, s0.y + s0.vy * age + 16 * age * age, age < 0.2 ? WHITE : hx('#ffd468'));
        }
        if (held) {
          for (let s = -1; s <= 1; s++) for (let j = -4; j <= 4; j++) put(g, pxIn + j, pyIn + s * 3 + Math.sin(j * 0.7 + t * 8) * 0.9, WHITE);
        }
        if (mirror) for (let y = 0; y < n; y++) { const r = y * n; for (let x = 0; x < n >> 1; x++) { const a = d[r + x]; d[r + x] = d[r + n - 1 - x]; d[r + n - 1 - x] = a; } }
      };
    },
  });
})();

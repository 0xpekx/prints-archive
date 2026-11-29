// Daily issue: from collections-replacements/lab/public/js/p104-pantry.js (server/tools/import-daily-issue.mjs), its counted pieces only
// Lab · Pantry: things being cooked on the stove at home, close up, as chunky pixel art in the Set 4 way (flat stepped
// tones, 1-cell ink outlines, light that spills), each always gently moving and each answering taps and drags.
(function () {
  'use strict';
  const Math = window.Math;
  const P = window.Proto, U = P.U, X = U.X, K = U.K4, WHITE = 0xffffffff;
  const add = def => P.addPixel(Object.assign({ set: 4, fam: 'Pantry' }, def));
  const T = (g, k, v) => (g.trait ? g.trait(k, v) : v);
  const { mixPk: mix, put, rect } = X;
  const TAU = Math.PI * 2, hx = K.hx, pal = K.pal;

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
  const choose = (g, R, home, opts) => { const v = wpick(R, opts); return g.home ? home : v; };
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const ease = v => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };
  const inE = (x, y, ex, ey, a, b) => { const u = (x + 0.5 - ex) / a, v = (y + 0.5 - ey) / b; return u * u + v * v <= 1; };
  const grab = (n, L, ink) => { const tmp = { n, d: new Uint32Array(n * n) }; K.commit(tmp, L, ink); const out = []; for (let i = 0; i < n * n; i++) if (tmp.d[i]) out.push(i, tmp.d[i]); return out; };
  const stamp = (d, s) => { for (let k = 0; k < s.length; k += 2) d[s[k]] = s[k + 1]; };
  const mirror = g => { const { n, d } = g; for (let y = 0; y < n; y++) { let a = y * n, b = a + n - 1; while (a < b) { const v = d[a]; d[a++] = d[b]; d[b--] = v; } } };

  // Soft rising steam wisps keyed by wisp index (deterministic, zero R draws).
  function steam(g, t, o) {
    const { n, d } = g, k1 = Math.floor(t * o.rate);
    for (let k = k1 - Math.ceil(o.life * o.rate); k <= k1; k++) {
      const age = t - k / o.rate;
      if (age < 0 || age > o.life) continue;
      const u = age / o.life, h1 = K.hash(k, 1, o.seed), h2 = K.hash(k, 2, o.seed);
      const x = o.x0 + (o.x1 - o.x0) * h1 + Math.sin(age * 1.4 + h2 * 6) * 2.4 * u + (o.drift || 0) * age * age;
      const y = o.y0 - age * o.rise, r = 1.3 + u * (o.grow || 3.2);
      const a = Math.round(o.a * Math.min(1, u * 4) * (1 - u) * 4) / 4;
      if (a <= 0) continue;
      K.ell(g, x, y, r, r * 0.75, (xx, yy, nx, ny) => { const i = yy * n + xx; d[i] = mix(d[i], o.col, nx * nx + ny * ny < 0.35 ? a : a * 0.55); return 0; });
    }
  }

  // =========================================================================================================
  // 1. JAM MAKING
  // Light: warm kitchen window (or hanging lamp at Evening) spills gold onto the copper rim, glossy jam swirls,
  // and steam; the tiled/timber/stone/greenhouse backdrop sits in cool ambient shade so the jam shine pops.
  // =========================================================================================================
  const JAMS = {
    Strawberry: pal('#2a0612 #54101e #861a2a #bc323c #ec645a #ffd0bc'),
    Raspberry: pal('#2c0620 #5a0e34 #8e1c4a #c23664 #ee6e8e #ffd0dc'),
    Apricot: pal('#341606 #6a320c #a45614 #da8422 #f6b644 #fff0b8'),
    Blackberry: pal('#160820 #2e1038 #4a1a54 #6e2e76 #9e5c9e #e4bce0'),
    Blueberry: pal('#0e1030 #1c2052 #2c3478 #4650a4 #7882cc #ccd2f4'),
  };
  const BERRY = {
    Strawberry: { s: K.spr(['.g.g.', 'ggggg', 'hRsRr', 'RRRsr', '.sRr.', '..r..']), c: pal('#5a0c18 #c42c34 #ff8e7c #ffe48a #4a963a') },
    Raspberry: { s: K.spr(['.hR.', 'hRrR', 'RrRr', '.rr.']), c: pal('#6a0e2e #d03a5e #ff9ab0 #ffe48a #4a963a') },
    Apricot: { s: K.spr(['.hR.', 'hRRs', 'RRrr', '.rr.']), c: pal('#8a3a0e #df7c1e #ffd070 #f49c36 #4a963a') },
    Blackberry: { s: K.spr(['.hR.', 'hRrR', 'RrRr', '.rr.']), c: pal('#1a0a26 #4a2058 #b07ab8 #ffe48a #4a963a') },
    Blueberry: { s: K.spr(['.gg.', 'hRRr', 'RRrr', '.rr.']), c: pal('#1a1a44 #3a4a9a #9aaee8 #ffe48a #1c1c3c') },
  };
  const LIDS = {
    'Red Gingham': hx('#c8303a'),
    'Blue Gingham': hx('#3456b4'),
    'Sage Gingham': hx('#368654'),
    'Sun Gingham': hx('#dca22a'),
    'Wax Seal': hx('#a82632'),
  };
  const JHOURS = {
    Morning: { key: hx('#ffe6b0'), sky: pal('#7cb4da #a8d0e8 #e4eef2'), sun: hx('#fff8e0'), amb: hx('#162436') },
    Afternoon: { key: hx('#ffd084'), sky: pal('#5e9ad0 #8cb8da #ebd6ae'), sun: hx('#fff0c0'), amb: hx('#241c2c') },
    Evening: { key: hx('#ffaa62'), sky: pal('#161b3e #2c2654 #6e3c5c'), sun: hx('#ffd294'), amb: hx('#141428') },
    'Rainy Day': { key: hx('#ffe0a4'), sky: pal('#4a5b70 #607288 #7e90a4'), sun: hx('#c8d4e0'), amb: hx('#1a2230') },
  };
  const COPPER = pal('#2a0e08 #5a2010 #8e3c1a #c2622c #e8964e #ffdfa8');
  const WOOD = pal('#2a160e #4a2a18 #6e4426 #946036 #b8824a');
  const BEECH = pal('#3a2414 #7a5232 #b88a58 #e0b884 #f8dcae');
  const STEEL = pal('#2a2c34 #50545e #8a909a #c4c8cc #f0f2f0');
  const GLASS = pal('#1e343a #3e646c #668e92 #96b8b6 #d4ece6');

  add({
    name: 'Jam Making', countTraits: ["Covers","Kitchen","Hour","Rare Find"], seed: 0, sizes: [50], fps: 12,
    interactive: 'Tap the pan to drop fresh berries & splash; tap the jars to ladle; hold & drag across the pan to stir the spoon.',
    recipe: 'A wide copper preserving pan bubbles on the stove across cottage tile, timber shelf, stone hearth, or greenhouse kitchens. A wooden spoon stirs glossy fruit swirls while a ladle fills jars with gingham or wax seals. Tap the pan to toss berries in, tap jars to ladle, or drag to stir the spoon yourself.',
    make(R, U, g) {
      const { n, d } = g;
      const leg = legOf(g, 'Jam Making', ['Alchemist Elixir', 'Arc Preserves', 'Platinum Kettle']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');

      // Standard draws always consumed first (independent of leg)
      R(); R();
      const fruit = choose(g, R, 'Strawberry', [['Strawberry', 34], ['Raspberry', 22], ['Apricot', 20], ['Blackberry', 14], ['Blueberry', 10]]);
      const lidK = choose(g, R, 'Red Gingham', [['Red Gingham', 32], ['Blue Gingham', 24], ['Sage Gingham', 18], ['Sun Gingham', 16], ['Wax Seal', 10]]);
      const kitchenK = choose(g, R, 'Cottage Tile', [['Cottage Tile', 36], ['Timber Shelf', 26], ['Stone Hearth', 22], ['Greenhouse', 16]]);
      const hourK = choose(g, R, 'Morning', [['Morning', 36], ['Afternoon', 28], ['Evening', 22], ['Rainy Day', 14]]);
      const extraK = choose(g, R, 'Berries', [['Berries', 46], ['Lemon & Sugar', 22], ['Spice Jars', 20], ['Sill Cat', 12]]);
      const N = g.home ? 3 : (R.bool(0.55) ? 3 : 4);
      const flip = g.home ? false : R.bool(0.45);
      const seed = R.int(1, 999);
      const cxStd = g.home ? 19 : R.int(17, 21), cyStd = g.home ? 33 : R.int(32, 34), rxStd = g.home ? 16 : R.int(15, 17);
      const wx0Std = g.home ? 29 : R.int(26, 31);
      const startActOff = R.range(-1.5, 1);

      // =====================================================================
      // LEGENDARY 0: ALCHEMIST ELIXIR (Candlelit Arcane Apothecary)
      // =====================================================================
      if (leg && leg.id === 0) {
        const LR = leg.R; LR(); LR();
        const elixirK = wpick(LR, [['Astral Cyan', 38], ['Phoenix Gold', 34], ['Amethyst Mist', 28]]);
        const shelfK = wpick(LR, [['Tomes & Skulls', 36], ['Moon Orbs', 34], ['Crystal Cluster', 30]]);
        const flameK = wpick(LR, [['Runic Ring', 52], ['Twin Braziers', 48]]);
        const lFlip = LR.bool(0.4), lSeed = LR.int(1, 999);
        T(g, 'Elixir', elixirK); T(g, 'Apothecary', shelfK); T(g, 'Hearth', flameK); T(g, 'Phials', N === 3 ? 'Three' : 'Four');

        const ELIX = {
          'Astral Cyan': { r: pal('#0a182c #103252 #185c84 #2c96be #62d2ee #ccf8ff'), fl: pal('#1e4a90 #42a0e0 #b4f0ff'), glow: hx('#58d8ff') },
          'Phoenix Gold': { r: pal('#2c0c12 #5c1c14 #9e3814 #d8681c #f6a838 #fff4b8'), fl: pal('#902218 #e86820 #ffe488'), glow: hx('#ffb440') },
          'Amethyst Mist': { r: pal('#1c082c #3c1258 #6c2290 #a43ec8 #da7cf2 #ffd8ff'), fl: pal('#5a1888 #b44ce8 #f8c4ff'), glow: hx('#dc74ff') },
        }[elixirK];
        const J = ELIX.r, ink = hx('#120c18'), stone = pal('#141020 #1e182e #2b2340 #3b3154 #52456e');
        const brass = pal('#261a0e #523a18 #846024 #b88c38 #e4bc62 #fff0b4');
        const bg = new Uint32Array(n * n), G = { n, d: bg };
        const cx = 19, cy = 33, rx = 16, ry = 8, D = 7, jx = cx, jy = cy + 1.2, jrx = rx - 2.6, jry = ry - 2.2;

        // Stone apothecary wall + gothic arch window
        for (let y = 0; y < 23; y++) for (let x = 0; x < n; x++) {
          const brick = y % 4 === 0 || ((x + (Math.floor(y / 4) & 1) * 4) % 8 === 0);
          const l = clamp(1 - Math.hypot(x - cx, (y - 26) * 1.1) / 36, 0, 1);
          const k = clamp(1 + Math.floor(l * 2.2 + X.dith4(x, y) * 0.5), 1, 3);
          bg[y * n + x] = brick ? stone[0] : stone[k];
        }
        // Gothic arched window on top right showing starry night + moon
        const ax = 38, ay = 10;
        for (let y = 1; y <= 14; y++) for (let x = 31; x <= 45; x++) {
          const dx = x - ax, inside = y >= 6 ? Math.abs(dx) <= 6 : (dx * dx + (y - 6) * (y - 6) * 1.4 <= 36);
          if (!inside) continue;
          const rim = y === 14 || Math.abs(dx) === 6 || (y < 6 && dx * dx + (y - 6) * (y - 6) * 1.4 > 25) || dx === 0 || y === 8;
          bg[y * n + x] = rim ? stone[4] : (y < 5 ? hx('#0e122c') : y < 10 ? hx('#181d42') : hx('#242854'));
        }
        put(G, 34, 4, hx('#fff4d0')); put(G, 41, 6, hx('#d8e4ff')); put(G, 35, 11, hx('#ffdca8'));
        K.ell(G, 41, 4, 2, 2, hx('#f6ecc8'));
        // Left apothecary shelf with props varying by shelfK
        rect(G, 1, 10, 24, 2, hx('#3a261c')); rect(G, 1, 11, 24, 1, hx('#221410'));
        if (shelfK === 'Tomes & Skulls') {
          rect(G, 2, 4, 3, 6, hx('#6a1e2e')); rect(G, 5, 5, 3, 5, hx('#26486e')); rect(G, 8, 3, 3, 7, hx('#4e3866'));
          put(G, 3, 6, brass[4]); put(G, 9, 5, brass[4]);
          K.ell(G, 16, 7, 2.6, 2.5, hx('#e0d8c8')); rect(G, 15, 9, 3, 1, hx('#c4baa8')); put(G, 15, 7, ink); put(G, 17, 7, ink);
        } else if (shelfK === 'Moon Orbs') {
          for (let k = 0; k < 3; k++) {
            const ox = 5 + k * 7;
            K.ell(G, ox, 6, 2.5, 2.5, (x, y, nx, ny) => nx + ny < -0.3 ? J[5] : nx + ny < 0.4 ? J[3] : J[1]);
            rect(G, ox - 1, 9, 3, 1, brass[3]);
          }
        } else {
          for (const [cx0, h, col] of [[4, 6, J[4]], [7, 8, J[5]], [10, 5, J[3]], [16, 7, J[4]], [19, 5, J[3]]]) {
            for (let q = 0; q < h; q++) { put(G, cx0, 10 - q, col); if (q < h - 2) put(G, cx0 + 1, 10 - q, J[2]); }
          }
        }
        // Dark timber altar worktop
        for (let y = 23; y < n; y++) for (let x = 0; x < n; x++) {
          bg[y * n + x] = y === 23 ? hx('#4a342c') : (y - 23) % 5 === 0 ? hx('#1c1218') : hx('#2a1c24');
        }
        // Glowing cauldron glow on wall & altar
        K.glow(G, cx, cy - 4, 24, ELIX.glow, 5, 0.24);
        if (flameK === 'Runic Ring') {
          K.ell(G, cx, 45, 19, 4.5, (x, y, nx, ny) => { const rr = nx * nx + ny * ny; return rr > 0.65 && rr < 0.96 ? ((x + y) % 3 === 0 ? J[5] : J[3]) : 0; });
        } else {
          for (const bx of [2, 36]) {
            rect(G, bx, 21, 3, 4, brass[2]); rect(G, bx - 1, 20, 5, 1, brass[4]);
            K.glow(G, bx + 1, 18, 7, hx('#ffaa40'), 3, 0.25);
          }
        }

        // Cauldron body (dark iron + ornate brass rim & rivets)
        const PL = K.layer(n), iron = pal('#12101a #1e1c2a #2c2a3e #42405a #686684');
        for (let x = Math.max(0, cx - rx); x <= cx + rx; x++) {
          const nx = (x + 0.5 - cx) / rx; if (Math.abs(nx) > 1) continue;
          const yb = cy + ry * Math.sqrt(1 - nx * nx);
          for (let y = Math.floor(cy); y < Math.min(n, Math.round(yb + D)); y++) {
            const bulge = Math.sin((y - cy) / (yb + D - cy) * Math.PI);
            const k = nx > 0.5 ? 3 : nx > 0.05 ? 2 : 1;
            const rivet = y === Math.floor(cy) + 3 && Math.abs(x - cx) % 4 === 1;
            put(PL, x, y, rivet ? brass[4] : y >= Math.round(yb + D) - 1 ? iron[0] : (nx > 0.58 && nx < 0.7 && bulge > 0.3) ? J[3] : iron[k]);
          }
        }
        for (const s of [-1, 1]) { rect(PL, cx + s * (rx + 1) - (s < 0 ? 2 : 0), cy + 2, 3, 3, brass[s > 0 ? 4 : 2]); }
        for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = cx - rx; x <= cx + rx; x++) {
          if (!inE(x, y, cx, cy, rx, ry)) continue;
          const nx = (x + 0.5 - cx) / rx, ny = (y + 0.5 - cy) / ry;
          if (!inE(x, y, cx, cy, rx - 1.5, ry - 1.2)) put(PL, x, y, nx > 0.2 || ny < -0.3 ? brass[4] : brass[2]);
          else put(PL, x, y, iron[1]);
        }
        const panS = grab(n, PL, ink);

        // Crystal mortar on front right
        const ML = K.layer(n);
        for (let y = 40; y < 48; y++) {
          const hw = 5.5 - Math.pow((y - 40) / 8, 2) * 2.4;
          for (let x = Math.round(43 - hw); x < Math.round(43 + hw); x++) {
            put(ML, x, y, y === 42 ? brass[4] : (x - 43) > 1 ? stone[4] : stone[2]);
          }
        }
        for (const [ox, oy, c] of [[-2, -2, J[4]], [0, -4, J[5]], [2, -2, J[3]], [-1, -1, J[5]], [1, -3, J[4]]]) rect(ML, 43 + ox, 40 + oy, 2, 2, c);
        const mortarS = grab(n, ML, ink);

        const jam = [];
        for (let y = Math.floor(jy - jry); y <= jy + jry; y++) for (let x = Math.floor(jx - jrx); x <= jx + jrx; x++) {
          if (x < 0 || y < 0 || x >= n || y >= n || !inE(x, y, jx, jy, jrx, jry)) continue;
          const nx = (x + 0.5 - jx) / jrx, ny = (y + 0.5 - jy) / jry;
          jam.push(y * n + x, nx, ny, Math.atan2(ny, nx), Math.hypot(nx, ny));
        }

        const jw = N === 3 ? 6 : 5, jgap = N === 3 ? 8 : 7, jx0 = N === 3 ? 25 : 23, Jt = 14, Jb = 24;
        const fresh = () => Array.from({ length: N }, () => ({ lv: 0, lid: -1 }));
        let jars = fresh(), act = { j: 0, t0: -0.6 }, next = 1.4, swapT = -1, off = 0, tNow = 0;
        let stirAng = 0, lastT = null, stirVel = 1.1, evId = 0;
        const splashes = [], sparks = [];
        const JL = K.layer(n), spoonL = K.layer(n), ladleL = K.layer(n);
        const jarX = j => jx0 + j * jgap + off;

        return (t) => {
          const dt = lastT === null ? 0 : clamp(t - lastT, 0, 0.5); lastT = t; tNow = t;
          for (const tp of g.input.taps()) {
            const tx = (lFlip ? 1 - tp.x : tp.x) * n, ty = tp.y * n;
            evId++;
            if (ty < 25 && tx > 20) {
              const j = jars.findIndex(o => o.lv < 0.5);
              if (j >= 0 && !act && swapT < 0) act = { j, t0: t };
            } else {
              const px = clamp(tx, jx - jrx + 2, jx + jrx - 2), py = clamp(ty, jy - jry + 1, jy + jry - 1);
              splashes.push({ x: px, y: py, t0: t, id: evId });
              for (let k = 0; k < 6; k++) sparks.push({ x: px, y: py, vx: (K.hash(evId, k, lSeed) - 0.5) * 14, vy: -8 - K.hash(evId, k + 9, lSeed) * 10, t0: t });
              stirVel = 3.2;
            }
          }
          let dragSpoon = null;
          if (g.input.down && g.input.inside) {
            const mx = (lFlip ? 1 - g.input.x : g.input.x) * n, my = g.input.y * n;
            const ux = clamp((mx - jx) / jrx, -0.75, 0.75), uy = clamp((my - jy) / jry, -0.75, 0.75);
            const r = Math.hypot(ux, uy);
            const sc = r > 0.75 ? 0.75 / r : 1;
            dragSpoon = [jx + ux * sc * jrx, jy + uy * sc * jry];
            stirVel = Math.max(stirVel, 3.6);
            if (Math.floor(t * 12) !== Math.floor((t - dt) * 12)) {
              evId++;
              sparks.push({ x: dragSpoon[0], y: dragSpoon[1], vx: (K.hash(evId, 1, lSeed) - 0.5) * 8, vy: -9 - K.hash(evId, 2, lSeed) * 6, t0: t });
            }
          }
          stirVel = Math.max(1.1, stirVel - dt * 1.4);
          stirAng += dt * stirVel;

          if (!act && swapT < 0 && t >= next) { const j = jars.findIndex(o => o.lv < 0.5); if (j >= 0) act = { j, t0: t }; }
          let lad = null, pour = 0;
          if (act) {
            const u = t - act.t0, J0 = jars[act.j], tx = jarX(act.j) + jw / 2 - 3, ty = Jt - 6;
            const p0x = cx + 6, p0y = cy;
            if (u < 1.0) { const e = ease(u); lad = [p0x + (tx - p0x) * e, p0y + (ty - p0y) * e - Math.sin(Math.PI * e) * 5, 0]; }
            else if (u < 2.5) { lad = [tx, ty, 1]; pour = 1; J0.lv = Math.max(J0.lv, 0.9 * ease((u - 1.0) / 1.5)); }
            else if (u < 3.5) { J0.lv = Math.max(J0.lv, 0.9); if (J0.lid < 0 && u > 2.6) J0.lid = t; const e = ease(u - 2.5); lad = [tx + (p0x - tx) * e, ty + (p0y - ty) * e - Math.sin(Math.PI * e) * 5, 0]; }
            else { act = null; next = t + 1.2 + K.hash(Math.floor(t), 5, lSeed) * 1.2; }
            if (u < 0) lad = null;
          }
          if (!act && swapT < 0 && jars.every(o => o.lid >= 0)) swapT = t + 1.8;
          if (swapT >= 0 && t > swapT) {
            const u = t - swapT;
            if (u < 1.5) off = ease(u / 1.5) * 30;
            else if (u < 3.0) { if (jars[0].lid >= 0) jars = fresh(); off = -30 * (1 - ease((u - 1.5) / 1.5)); }
            else { off = 0; swapT = -1; next = t + 0.6; }
          }

          d.set(bg);
          // Brazier flames if Twin Braziers
          if (flameK === 'Twin Braziers') {
            for (const bx of [3, 37]) {
              const fh = 2 + (K.hash(bx, Math.floor(t * 7), lSeed) < 0.5 ? 1 : 0);
              for (let q = 0; q < fh; q++) put(g, bx, 19 - q, q === fh - 1 ? hx('#fff4b8') : hx('#ff9430'));
            }
          }
          // Crystal phials
          for (let j = 0; j < N; j++) {
            const J0 = jars[j], x0 = Math.round(jarX(j)), top = Jb - Math.round(J0.lv * (Jb - Jt - 2));
            for (let y = Jt; y < Jb; y++) {
              const neck = y < Jt + 2, w = neck ? jw - 2 : jw, xa = x0 + (neck ? 1 : 0);
              for (let x = xa; x < xa + w; x++) {
                const u = (x + 0.5 - xa) / w, full = y >= top;
                put(JL, x, y, full ? (u > 0.6 ? J[5] : y === top ? J[4] : J[3]) : (u > 0.65 ? hx('#9ab4d4') : hx('#384664')));
              }
            }
            if (J0.lid >= 0) {
              const dy = -Math.round(3 * (1 - ease((tNow - J0.lid) / 0.3)));
              rect(JL, x0 + 1, Jt - 2 + dy, jw - 2, 2, hx('#8a5a32'));
              rect(JL, x0 + 1, Jt + dy, jw - 2, 1, brass[4]);
            }
            K.commit(g, JL, ink);
          }
          // Arcane flames under cauldron
          for (let k = -4; k <= 4; k++) {
            const fx = cx + k * 3, h = 1 + (K.hash(k, Math.floor(t * 7), lSeed) < 0.55 ? 2 : 1);
            for (let q = 0; q < h; q++) put(g, fx, n - 1 - q, ELIX.fl[Math.min(2, q)]);
          }
          stamp(d, panS);

          // Glowing swirling elixir surface
          const ex = dragSpoon ? dragSpoon[0] : jx + Math.cos(stirAng) * jrx * 0.45;
          const ey = dragSpoon ? dragSpoon[1] : jy + Math.sin(stirAng) * jry * 0.4;
          for (let k = 0; k < jam.length; k += 5) {
            const i = jam[k], nx = jam[k + 1], ny = jam[k + 2], a = jam[k + 3], r = jam[k + 4];
            const sw = Math.sin(a * 3 - stirAng * 1.4 + r * 7);
            let c = r > 0.85 ? 1 : sw > 0.65 ? 5 : sw > 0.1 ? 4 : sw > -0.5 ? 3 : 2;
            const x = i % n, y = (i / n) | 0;
            const dr = Math.hypot(x + 0.5 - ex, (y + 0.5 - ey) * 1.6);
            if (dr < 2.8) c = 5;
            d[i] = J[c];
          }
          // Tap splash rings
          for (let s = splashes.length - 1; s >= 0; s--) {
            const sp = splashes[s], age = t - sp.t0;
            if (age > 1.2) { splashes.splice(s, 1); continue; }
            const rr = 1 + age * 8;
            K.ell(g, sp.x, sp.y, rr, rr * 0.55, (x, y, nx, ny) => { const m = nx * nx + ny * ny; return m > 0.62 && inE(x, y, jx, jy, jrx, jry) ? WHITE : 0; });
          }
          // Glowing elixir bubbles
          const kb = Math.floor(t * 5);
          for (let k = kb - 5; k <= kb; k++) {
            const age = t - k / 5; if (age < 0 || age > 1.3) continue;
            const a = K.hash(k, 3, lSeed) * TAU, rr = Math.sqrt(K.hash(k, 4, lSeed)) * 0.72;
            const bx = jx + Math.cos(a) * rr * jrx, by = jy + Math.sin(a) * rr * jry;
            if (age < 1.0) { K.ell(g, bx, by, 1.1 + age, (1.1 + age) * 0.75, J[4]); put(g, bx + 0.5, by - 0.6, WHITE); }
            else for (const [ox, oy] of [[-2, 0], [2, 0], [0, -1], [0, 1]]) put(g, bx + ox, by + oy, J[5]);
          }
          // Runed staff / stirrer
          const hxp = cx - 8 + (ex - jx) * 0.5, hyp = 9 + (ey - jy) * 0.35;
          X.line(spoonL, ex, ey, hxp, hyp, (x, y) => { put(spoonL, x, y, brass[4]); put(spoonL, x + 1, y, brass[2]); });
          K.ell(spoonL, hxp, hyp, 1.8, 1.8, J[5]);
          K.commit(g, spoonL, ink);
          // Brass ladle
          if (lad) {
            const [lx0, ly0, tip] = lad;
            X.line(ladleL, lx0 + 2, ly0, lx0 - 6, ly0 - 9, (x, y) => { put(ladleL, x, y, brass[4]); put(ladleL, x + 1, y, brass[2]); });
            K.ell(ladleL, lx0 + 3, ly0 + 1.5, 3, 2, (x, y, nx, ny) => ny < -0.2 ? J[5] : brass[3]);
            K.commit(g, ladleL, ink);
            if (pour) {
              const sx = Math.round(lx0 + 5), J0 = jars[act.j], top = Jb - Math.round(J0.lv * (Jb - Jt - 2));
              for (let y = Math.round(ly0 + 2); y < top; y++) { put(g, sx, y, J[5]); put(g, sx + 1, y, (y + Math.floor(t * 10)) % 2 ? WHITE : J[4]); }
            }
          }
          stamp(d, mortarS);
          // Rising arcane steam + twinkling star sparks
          steam(g, t, { x0: cx - 10, x1: cx + 9, y0: cy - 2, rise: 7.5, life: 4, rate: 2.8, a: 0.55, col: J[5], seed: lSeed, drift: 0.18, grow: 3.2 });
          const ks = Math.floor(t * 7);
          for (let k = ks - 8; k <= ks; k++) {
            const age = t - k / 7; if (age < 0 || age > 1.8) continue;
            const sx = cx - 10 + K.hash(k, 7, lSeed) * 20 + Math.sin(age * 3 + k) * 2.5, sy = cy - 2 - age * 14;
            put(g, sx, sy, age < 0.9 ? WHITE : J[4]);
          }
          for (let s = sparks.length - 1; s >= 0; s--) {
            const sp = sparks[s], age = t - sp.t0;
            if (age > 0.9) { sparks.splice(s, 1); continue; }
            put(g, sp.x + sp.vx * age, sp.y + sp.vy * age + 6 * age * age, age < 0.4 ? WHITE : J[5]);
          }
          if (lFlip) mirror(g);
        };
      }

      // =====================================================================
      // LEGENDARY 1: ARC PRESERVES (Tron-like Arc-Lightning Grid)
      // =====================================================================
      if (leg && leg.id === 1) {
        const LR = leg.R; LR();
        const arcK = wpick(LR, [['Cyan Surge', 34], ['Ultraviolet Pulse', 33], ['Dual Volt', 33]]);
        const horK = wpick(LR, [['Data Pylons', 34], ['Circuit Arch', 33], ['Ion Ring', 33]]);
        const fldK = wpick(LR, [['Tesla Coils', 50], ['Plasma Bus', 50]]);
        const lN = LR.bool(0.5) ? 3 : 4;
        const lFlip = LR.bool(0.45);
        const lSeed = LR.int(1, 999);
        T(g, 'Arc', arcK); T(g, 'Horizon', horK); T(g, 'Field', fldK); T(g, 'Cells', lN === 3 ? 'Three' : 'Four');

        const ARC = {
          'Cyan Surge': {
            sky: pal('#050716 #090d24 #101638 #1a2052'),
            grid: hx('#1c4678'), gridHi: hx('#44dcff'), sec: hx('#a854ff'),
            jam: pal('#061a30 #0c446c #1a86ba #4cd8ff #b8f6ff #f4feff'),
            vat: pal('#0a0e22 #141c3c #223060 #48d8ff #ccf8ff'),
          },
          'Ultraviolet Pulse': {
            sky: pal('#080518 #120a2c #1e1246 #2e1c64'),
            grid: hx('#4e1e84'), gridHi: hx('#d668ff'), sec: hx('#3ee2ff'),
            jam: pal('#180832 #46167a #842ecc #ce68ff #f2c4ff #fff4ff'),
            vat: pal('#0e0a24 #1c1440 #302268 #d668ff #f8d4ff'),
          },
          'Dual Volt': {
            sky: pal('#060718 #0c0e2c #161842 #242260'),
            grid: hx('#3c2476'), gridHi: hx('#48e0ff'), sec: hx('#ff56c8'),
            jam: pal('#0a1834 #164478 #2888c4 #58dcff #ff86e0 #fff8ff'),
            vat: pal('#0a0c20 #161c3c #28305e #ff62d0 #d4fbff'),
          },
        }[arcK];
        const ink = hx('#050614');
        const cx = 19, cy = 33, rx = 16, ry = 8, D = 7, jx = cx, jy = cy + 1.2, jrx = rx - 2.6, jry = ry - 2.2;

        // Fast jagged pixel lightning bolt helper
        const drawArc = (tgt, x0, y0, x1, y1, col, core, sd, segs) => {
          let px = x0, py = y0;
          for (let s = 1; s <= segs; s++) {
            const u = s / segs;
            const jx0 = s < segs ? (K.hash(s, sd, lSeed) - 0.5) * 4.5 : 0;
            const jy0 = s < segs ? (K.hash(s + 11, sd, lSeed) - 0.5) * 3.5 : 0;
            const nx0 = x0 + (x1 - x0) * u + jx0, ny0 = y0 + (y1 - y0) * u + jy0;
            X.line(tgt, px, py, nx0, ny0, (x, y) => { put(tgt, x, y, col); if ((x + y) & 1) put(tgt, x, y - 1, core); });
            px = nx0; py = ny0;
          }
        };

        // Precompute deep cyber-void + crisp perspective Tron grid floor + horizon feature
        const bg = new Uint32Array(n * n), G = { n, d: bg };
        for (let y = 0; y < 22; y++) for (let x = 0; x < n; x++) {
          const v = y / 22;
          let c = v < 0.35 ? ARC.sky[0] : v < 0.72 ? ARC.sky[1] : ARC.sky[2];
          if (K.hash(x, y, lSeed) < 0.014) c = ARC.gridHi;
          bg[y * n + x] = c;
        }
        // Horizon mega-structure per horK
        if (horK === 'Data Pylons') {
          for (const [px, pw, ph] of [[2, 7, 17], [11, 5, 13], [36, 6, 15], [43, 6, 18]]) {
            const py0 = 22 - ph;
            rect(G, px, py0, pw, ph, ARC.vat[0]);
            for (let y = py0; y < 22; y++) { put(G, px, y, ARC.sec); put(G, px + pw - 1, y, ARC.gridHi); }
            rect(G, px, py0, pw, 1, ARC.gridHi);
            for (let y = py0 + 3; y < 21; y += 3) rect(G, px + 2, y, pw - 4, 1, y % 6 === 0 ? ARC.gridHi : ARC.sec);
          }
        } else if (horK === 'Circuit Arch') {
          for (let y = 2; y < 22; y++) {
            put(G, 4, y, ARC.gridHi); put(G, 5, y, ARC.vat[2]);
            put(G, 45, y, ARC.gridHi); put(G, 44, y, ARC.vat[2]);
          }
          rect(G, 5, 2, 40, 1, ARC.gridHi); rect(G, 6, 3, 38, 1, ARC.sec);
          for (const [ax, ay] of [[9, 2], [25, 2], [40, 2]]) rect(G, ax - 1, ay - 1, 3, 3, WHITE);
          X.line(G, 5, 9, 13, 2, (x, y) => put(G, x, y, ARC.sec));
          X.line(G, 44, 9, 36, 2, (x, y) => put(G, x, y, ARC.sec));
        } else {
          K.ell(G, 24, 12, 13.5, 9.5, (x, y, nx, ny) => {
            const rr = nx * nx + ny * ny;
            if (rr > 0.78 && rr <= 1.0) return (nx + ny < 0) ? ARC.gridHi : ARC.sec;
            if (rr > 0.68 && rr <= 0.78) return WHITE;
            return 0;
          });
        }
        // Clean, crisp 3D perspective Tron laser grid deck (y = 22..49)
        const hRows = [22, 26, 32, 40, 48];
        for (let y = 22; y < n; y++) for (let x = 0; x < n; x++) {
          bg[y * n + x] = y < 29 ? ARC.sky[1] : ARC.sky[0];
        }
        for (let k = -3; k <= 3; k++) {
          X.line(G, 25 + k * 6.5, 22, 25 + k * 16.5, 49, (x, y) => {
            if (y >= 22) put(G, x, y, y > 36 ? ARC.sec : ARC.grid);
          });
        }
        for (const ry0 of hRows) {
          const col = ry0 === 22 ? ARC.gridHi : ry0 >= 40 ? ARC.gridHi : ARC.grid;
          for (let x = 0; x < n; x++) bg[ry0 * n + x] = col;
        }
        K.glow(G, cx, cy - 3, 24, ARC.gridHi, 5, 0.22);
        K.glow(G, 25, 22, 18, ARC.sec, 4, 0.16);

        // Field feature: Twin Tesla Coils OR Plasma Bus conduits
        if (fldK === 'Tesla Coils') {
          for (const tx of [2, 36]) {
            rect(G, tx, 18, 3, 8, ARC.vat[1]);
            put(G, tx + 1, 19, ARC.vat[4]); put(G, tx + 1, 21, ARC.vat[4]); put(G, tx + 1, 23, ARC.vat[4]);
            K.ell(G, tx + 1, 16, 2.2, 2.2, (x, y, nx, ny) => nx * nx + ny * ny < 0.3 ? WHITE : ARC.gridHi);
            K.glow(G, tx + 1, 16, 7, ARC.gridHi, 3, 0.25);
          }
        } else {
          for (const by0 of [29, 44]) {
            for (let x = 0; x < n; x++) {
              bg[by0 * n + x] = ARC.sec;
              if (by0 + 1 < n) bg[(by0 + 1) * n + x] = ARC.vat[0];
            }
          }
        }

        // Hard-light wireframe containment vat
        const PL = K.layer(n);
        for (let x = Math.max(0, cx - rx); x <= cx + rx; x++) {
          const nx = (x + 0.5 - cx) / rx; if (Math.abs(nx) > 1) continue;
          const yb = cy + ry * Math.sqrt(1 - nx * nx);
          for (let y = Math.floor(cy); y < Math.min(n, Math.round(yb + D)); y++) {
            const rib = Math.abs(x - cx) % 5 === 0;
            const eq = y === Math.floor(cy + 4);
            const bot = y >= Math.round(yb + D) - 1;
            let c = nx > 0.45 ? ARC.vat[2] : nx > -0.35 ? ARC.vat[1] : ARC.vat[0];
            if (bot) c = ARC.sec;
            else if (eq) c = ARC.gridHi;
            else if (rib) c = nx > 0 ? ARC.vat[4] : ARC.vat[3];
            put(PL, x, y, c);
          }
        }
        for (const s of [-1, 1]) {
          const hx0 = cx + s * (rx + 1) - (s < 0 ? 2 : 0);
          rect(PL, hx0, cy + 1, 3, 4, ARC.vat[2]);
          put(PL, hx0 + 1, cy + 2, ARC.gridHi); put(PL, hx0 + 1, cy + 3, WHITE);
        }
        for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = cx - rx; x <= cx + rx; x++) {
          if (!inE(x, y, cx, cy, rx, ry)) continue;
          const nx = (x + 0.5 - cx) / rx, ny = (y + 0.5 - cy) / ry;
          if (!inE(x, y, cx, cy, rx - 1.5, ry - 1.2)) put(PL, x, y, (nx + ny < 0.2) ? WHITE : ARC.gridHi);
          else put(PL, x, y, ARC.vat[0]);
        }
        const panS = grab(n, PL, ink);

        // Foreground capacitor bank / energy node cluster at bottom right
        const BL = K.layer(n);
        for (let y = 40; y < 48; y++) {
          const hw = 5.4 - Math.pow((y - 40) / 8, 2) * 1.8;
          for (let x = Math.round(43 - hw); x < Math.round(43 + hw); x++) {
            put(BL, x, y, y === 41 ? ARC.gridHi : y === 45 ? ARC.sec : (x > 43 ? ARC.vat[2] : ARC.vat[1]));
          }
        }
        for (const [ox, oy] of [[-2, -2], [1, -4], [3, -1]]) {
          K.ell(BL, 43 + ox, 39 + oy, 1.8, 1.6, (x, y, nx, ny) => nx * nx + ny * ny < 0.35 ? WHITE : ARC.jam[3]);
        }
        const capS = grab(n, BL, ink);

        const jam = [];
        for (let y = Math.floor(jy - jry); y <= jy + jry; y++) for (let x = Math.floor(jx - jrx); x <= jx + jrx; x++) {
          if (x < 0 || y < 0 || x >= n || y >= n || !inE(x, y, jx, jy, jrx, jry)) continue;
          const nx = (x + 0.5 - jx) / jrx, ny = (y + 0.5 - jy) / jry;
          jam.push(y * n + x, nx, ny, Math.atan2(ny, nx), Math.hypot(nx, ny));
        }

        const jw = lN === 3 ? 6 : 5, jgap = lN === 3 ? 8 : 7, jx0 = lN === 3 ? 25 : 23, Jt = 13, Jb = 23;
        const fresh = () => Array.from({ length: lN }, () => ({ lv: 0, lid: -1 }));
        let jars = fresh(), act = { j: 0, t0: -0.5 }, next = 1.4, swapT = -1, off = 0, tNow = 0;
        let lastT = null, stirAng = 0, stirVel = 1.4, evId = 0;
        const strikes = [], sparks = [];
        const JL = K.layer(n), spoonL = K.layer(n), ladleL = K.layer(n);
        const jarX = j => jx0 + j * jgap + off;

        return (t) => {
          const dt = lastT === null ? 0 : clamp(t - lastT, 0, 0.5); lastT = t; tNow = t;
          for (const tp of g.input.taps()) {
            const tx = (lFlip ? 1 - tp.x : tp.x) * n, ty = tp.y * n;
            evId++;
            if (ty < 25 && tx > 21) {
              if (!act && swapT < 0) { const j = jars.findIndex(o => o.lv < 0.5); if (j >= 0) act = { j, t0: t }; }
            } else {
              const px = clamp(tx, jx - jrx + 2, jx + jrx - 2), py = clamp(ty, jy - jry + 1, jy + jry - 1);
              strikes.push({ x: px, y: py, t0: t, id: evId });
              for (let k = 0; k < 7; k++) sparks.push({ x: px, y: py, vx: (K.hash(evId, k, lSeed) - 0.5) * 18, vy: -9 - K.hash(evId, k + 9, lSeed) * 11, t0: t });
              stirVel = 4.0;
            }
          }
          let dragSpoon = null;
          if (g.input.down && g.input.inside) {
            const mx = (lFlip ? 1 - g.input.x : g.input.x) * n, my = g.input.y * n;
            const ux = clamp((mx - jx) / jrx, -0.75, 0.75), uy = clamp((my - jy) / jry, -0.75, 0.75);
            const r = Math.hypot(ux, uy), sc = r > 0.75 ? 0.75 / r : 1;
            dragSpoon = [jx + ux * sc * jrx, jy + uy * sc * jry];
            stirVel = Math.max(stirVel, 4.2);
          }
          stirVel = Math.max(1.4, stirVel - dt * 1.8);
          stirAng += dt * stirVel;

          if (!act && swapT < 0 && t >= next) { const j = jars.findIndex(o => o.lv < 0.5); if (j >= 0) act = { j, t0: t }; }
          let lad = null, pour = 0;
          if (act) {
            const u = t - act.t0, J0 = jars[act.j], tx = jarX(act.j) + jw / 2 - 3, ty = Jt - 6;
            const p0x = cx + 6, p0y = cy;
            if (u < 1.0) { const e = ease(u); lad = [p0x + (tx - p0x) * e, p0y + (ty - p0y) * e - Math.sin(Math.PI * e) * 5, 0]; }
            else if (u < 2.5) { lad = [tx, ty, 1]; pour = 1; J0.lv = Math.max(J0.lv, 0.92 * ease((u - 1.0) / 1.5)); }
            else if (u < 3.5) { J0.lv = Math.max(J0.lv, 0.92); if (J0.lid < 0 && u > 2.6) J0.lid = t; const e = ease(u - 2.5); lad = [tx + (p0x - tx) * e, ty + (p0y - ty) * e - Math.sin(Math.PI * e) * 5, 0]; }
            else { act = null; next = t + 1.3; }
            if (u < 0) lad = null;
          }
          if (!act && swapT < 0 && jars.every(o => o.lid >= 0)) swapT = t + 1.8;
          if (swapT >= 0 && t > swapT) {
            const u = t - swapT;
            if (u < 1.5) off = ease(u / 1.5) * 30;
            else if (u < 3.0) { if (jars[0].lid >= 0) jars = fresh(); off = -30 * (1 - ease((u - 1.5) / 1.5)); }
            else { off = 0; swapT = -1; next = t + 0.6; }
          }

          d.set(bg);
          // Travelling Tron pulse packets along horizon & plasma bus
          const pPos = (t * 22) % n;
          put(g, pPos, 22, WHITE); put(g, (pPos + 1) % n, 22, ARC.gridHi);
          if (fldK === 'Plasma Bus') {
            for (const by0 of [29, 44]) {
              const bx0 = ((t * 18 + by0 * 3) % n);
              rect(g, Math.round(bx0), by0, 3, 1, WHITE);
            }
          }

          // Glowing energy containment cells
          for (let j = 0; j < lN; j++) {
            const J0 = jars[j], x0 = Math.round(jarX(j)), top = Jb - Math.round(J0.lv * (Jb - Jt - 2));
            for (let y = Jt; y < Jb; y++) {
              const neck = y < Jt + 2, w = neck ? jw - 2 : jw, xa = x0 + (neck ? 1 : 0);
              for (let x = xa; x < xa + w; x++) {
                const full = y >= top, edge = x === xa || x === xa + w - 1;
                put(JL, x, y, edge ? ARC.vat[3] : full ? (y === top ? WHITE : (x === xa + 1 ? ARC.jam[4] : ARC.jam[3])) : ARC.vat[1]);
              }
            }
            if (J0.lid >= 0) {
              const dy = -Math.round(3 * (1 - ease((tNow - J0.lid) / 0.25)));
              rect(JL, x0, Jt - 1 + dy, jw, 2, ARC.sec);
              rect(JL, x0 + 1, Jt - 1 + dy, jw - 2, 1, WHITE);
            }
            K.commit(g, JL, ink);
          }

          // Pulsing inductive floor arcs under vat
          const tick = Math.floor(t * 7);
          for (let k = -4; k <= 4; k++) {
            const fx = cx + k * 3;
            const hi = K.hash(k, tick, lSeed) < 0.45;
            put(g, fx, n - 1, hi ? WHITE : ARC.gridHi);
            put(g, fx, n - 2, hi ? ARC.gridHi : ARC.sec);
          }
          stamp(d, panS);

          // Crackling electric plasma-jam vortex
          const ex = dragSpoon ? dragSpoon[0] : jx + Math.cos(stirAng) * jrx * 0.46;
          const ey = dragSpoon ? dragSpoon[1] : jy + Math.sin(stirAng) * jry * 0.42;
          for (let k = 0; k < jam.length; k += 5) {
            const i = jam[k], nx = jam[k + 1], ny = jam[k + 2], a = jam[k + 3], r = jam[k + 4];
            const sw = Math.sin(a * 3 - stirAng * 1.7 + r * 8);
            const ring = Math.abs(r - 0.55) < 0.06;
            let c = r > 0.86 ? 1 : ring ? 4 : sw > 0.72 ? 5 : sw > 0.2 ? 3 : sw > -0.4 ? 2 : 1;
            const x = i % n, y = (i / n) | 0;
            if (Math.hypot(x + 0.5 - ex, (y + 0.5 - ey) * 1.6) < 2.6) c = 5;
            d[i] = ARC.jam[c];
          }
          // Ambient crackling lightning arcs (Tesla coils -> vat, or rim-to-rim arcs)
          if (fldK === 'Tesla Coils') {
            if (K.hash(tick, 1, lSeed) < 0.72) drawArc(g, 3, 16, cx - rx + 2, cy - 2, ARC.gridHi, WHITE, tick * 3 + 1, 3);
            if (K.hash(tick, 2, lSeed) < 0.65) drawArc(g, 37, 16, cx + rx - 2, cy - 2, ARC.sec, WHITE, tick * 3 + 2, 3);
          } else {
            if (K.hash(tick, 3, lSeed) < 0.75) drawArc(g, cx - rx + 3, cy, cx + rx - 3, cy - 2, ARC.gridHi, WHITE, tick * 5 + 3, 4);
          }
          // Tap lightning strike bolts + expanding neon shockwaves
          for (let s = strikes.length - 1; s >= 0; s--) {
            const st = strikes[s], age = t - st.t0;
            if (age > 1.2) { strikes.splice(s, 1); continue; }
            if (age < 0.32) drawArc(g, st.x + (K.hash(st.id, 1, lSeed) - 0.5) * 10, 0, st.x, st.y, ARC.sec, WHITE, st.id + tick, 5);
            const rr = 1.4 + age * 9;
            K.ell(g, st.x, st.y, rr, rr * 0.55, (x, y, nx, ny) => nx * nx + ny * ny > 0.65 && inE(x, y, jx, jy, jrx, jry) ? WHITE : 0);
          }
          // Neon plasma bubbles popping into cross-flares
          const kb = Math.floor(t * 5);
          for (let k = kb - 5; k <= kb; k++) {
            const age = t - k / 5; if (age < 0 || age > 1.2) continue;
            const a = K.hash(k, 3, lSeed) * TAU, rr = Math.sqrt(K.hash(k, 4, lSeed)) * 0.72;
            const bx = jx + Math.cos(a) * rr * jrx, by = jy + Math.sin(a) * rr * jry;
            if (age < 0.85) { K.ell(g, bx, by, 1.3, 1.0, ARC.jam[3]); put(g, bx, by - 0.5, WHITE); }
            else { put(g, bx, by, WHITE); for (const [ox, oy] of [[-2, 0], [2, 0], [0, -1], [0, 1]]) put(g, bx + ox, by + oy, ARC.sec); }
          }
          // Hard-light arc stirrer rod
          const hxp = cx - 8 + (ex - jx) * 0.5, hyp = 9 + (ey - jy) * 0.35;
          X.line(spoonL, ex, ey, hxp, hyp, (x, y) => { put(spoonL, x, y, WHITE); put(spoonL, x + 1, y, ARC.gridHi); });
          K.ell(spoonL, hxp, hyp, 1.8, 1.8, ARC.sec);
          K.commit(g, spoonL, ink);
          if (dragSpoon) drawArc(g, ex, ey, cx + (ex > cx ? rx - 2 : -rx + 2), cy, ARC.gridHi, WHITE, tick * 7, 3);

          // Hard-light plasma transfer ladle
          if (lad) {
            const [lx0, ly0, tip] = lad;
            X.line(ladleL, lx0 + 2, ly0, lx0 - 6, ly0 - 9, (x, y) => { put(ladleL, x, y, ARC.gridHi); put(ladleL, x + 1, y, ARC.sec); });
            K.ell(ladleL, lx0 + 3, ly0 + 1.5, 3, 2, (x, y, nx, ny) => ny < -0.2 ? WHITE : ARC.gridHi);
            K.commit(g, ladleL, ink);
            if (pour) {
              const sx = Math.round(lx0 + 5), J0 = jars[act.j], top = Jb - Math.round(J0.lv * (Jb - Jt - 2));
              for (let y = Math.round(ly0 + 2); y < top; y++) { put(g, sx, y, WHITE); put(g, sx + 1, y, (y + tick) % 2 ? ARC.gridHi : ARC.sec); }
            }
          }
          stamp(d, capS);
          // Rising cyber data-sparks & ionization wisps
          const ks = Math.floor(t * 9);
          for (let k = ks - 9; k <= ks; k++) {
            const age = t - k / 9; if (age < 0 || age > 1.7) continue;
            const sx = cx - 11 + K.hash(k, 7, lSeed) * 22, sy = cy - 2 - age * 15;
            put(g, sx, sy, age < 0.7 ? WHITE : (k & 1) ? ARC.gridHi : ARC.sec);
            if (age < 0.5) put(g, sx, sy + 1, ARC.jam[2]);
          }
          for (let s = sparks.length - 1; s >= 0; s--) {
            const sp = sparks[s], age = t - sp.t0;
            if (age > 0.85) { sparks.splice(s, 1); continue; }
            put(g, sp.x + sp.vx * age, sp.y + sp.vy * age + 8 * age * age, age < 0.35 ? WHITE : ARC.gridHi);
          }
          if (lFlip) mirror(g);
        };
      }

      // =====================================================================
      // LEGENDARY 2: PLATINUM KETTLE (Brushed Platinum & Carbon Metal)
      // =====================================================================
      if (leg && leg.id === 2) {
        const LR = leg.R;
        const machK = wpick(LR, [['Mirror Bevel', 34], ['Fluted Mill', 33], ['Damascus Grain', 33]]);
        const ledK = wpick(LR, [['Laser Cyan', 34], ['Crimson Diode', 33], ['Volt Amber', 33]]);
        const deckK = wpick(LR, [['Carbon Twill', 50], ['Brushed Slate', 50]]);
        const lN = LR.bool(0.5) ? 3 : 4;
        const lFlip = LR.bool(0.5);
        const lSeed = LR.int(1, 999);
        T(g, 'LED', ledK); T(g, 'Machining', machK); T(g, 'Deck', deckK); T(g, 'Canisters', lN === 3 ? 'Three' : 'Four');

        const LED = {
          'Laser Cyan': { lo: hx('#0e4a66'), mid: hx('#24b8e6'), hi: hx('#66f2ff'), hot: hx('#e0fdff') },
          'Crimson Diode': { lo: hx('#580c1a'), mid: hx('#d81e3c'), hi: hx('#ff4a68'), hot: hx('#ffd8df') },
          'Volt Amber': { lo: hx('#583008'), mid: hx('#e08414'), hi: hx('#ffc236'), hot: hx('#fff4c8') },
        }[ledK];
        const PLAT = pal('#1e2330 #464e62 #788298 #b0bacd #dde4f0 #f8fbff');
        const CARB = pal('#0c0e14 #141822 #1d2230 #293042 #3a4258');
        const ink = hx('#090b12');
        const cx = 19, cy = 33, rx = 16, ry = 8, D = 7, jx = cx, jy = cy + 1.2, jrx = rx - 2.6, jry = ry - 2.2;

        // Precompute matte carbon-fiber twill / brushed slate architectural studio backdrop
        const bg = new Uint32Array(n * n), G = { n, d: bg };
        for (let y = 0; y < 22; y++) for (let x = 0; x < n; x++) {
          let c;
          if (deckK === 'Carbon Twill') {
            const tw = ((x + y) & 3);
            c = tw === 0 ? CARB[0] : tw === 1 ? CARB[2] : CARB[1];
          } else {
            const br = (y === 6 || y === 14) ? 0 : (y === 7 || y === 15) ? 3 : ((x * 3 + y * 17) % 13 === 0) ? 2 : 1;
            c = CARB[br];
          }
          bg[y * n + x] = c;
        }
        // Machined brushed-platinum architectural wall header & razor-thin 1px LED accent slit
        if (deckK === 'Carbon Twill') {
          rect(G, 2, 2, 46, 1, PLAT[4]); rect(G, 2, 3, 46, 6, CARB[0]); rect(G, 2, 9, 46, 1, PLAT[2]);
          for (let x = 4; x < 46; x++) put(G, x, 6, Math.abs(x - 36) < 4 ? LED.hot : LED.hi);
        } else {
          // Brushed platinum architectural wall rib + twin recessed vertical precision light slits
          rect(G, 2, 3, 46, 3, PLAT[2]); rect(G, 2, 3, 46, 1, PLAT[4]);
          for (let x = 5; x < 45; x++) put(G, x, 8, Math.abs(x - 16) < 4 ? LED.hot : LED.hi);
          rect(G, 4, 10, 14, 10, CARB[0]); rect(G, 4, 10, 14, 1, PLAT[3]);
          put(G, 6, 13, PLAT[4]); put(G, 10, 13, PLAT[3]); put(G, 14, 13, LED.hi);
        }
        // Exposed machined platinum hex-bolts in wall corners
        for (const [bx, by0] of [[4, 15], [44, 15], [4, 20], [44, 20]]) {
          rect(G, bx, by0, 2, 2, PLAT[4]); put(G, bx, by0, WHITE);
        }
        // Dark anodized induction slab below y = 22
        for (let y = 22; y < n; y++) for (let x = 0; x < n; x++) {
          if (y === 22) bg[y * n + x] = PLAT[4];
          else if (y === 23) bg[y * n + x] = PLAT[1];
          else {
            const tw = deckK === 'Carbon Twill' ? ((x + y) & 3) === 0 : (y % 6 === 0);
            bg[y * n + x] = tw ? CARB[0] : CARB[1];
          }
        }
        // Glowing recessed induction LED ring under the kettle
        K.ell(G, cx, 44.5, rx + 2.5, 4.6, (x, y, nx, ny) => {
          const rr = nx * nx + ny * ny;
          return rr > 0.7 && rr < 0.96 ? (ny > 0.2 ? LED.hi : LED.mid) : 0;
        });
        K.glow(G, 26, 6, 18, LED.hi, 4, 0.18);
        K.glow(G, cx, 45, 19, LED.mid, 4, 0.22);

        // Machined brushed-platinum & carbon kettle body
        const PL = K.layer(n);
        for (let x = Math.max(0, cx - rx); x <= cx + rx; x++) {
          const nx = (x + 0.5 - cx) / rx; if (Math.abs(nx) > 1) continue;
          const yb = cy + ry * Math.sqrt(1 - nx * nx);
          for (let y = Math.floor(cy); y < Math.min(n, Math.round(yb + D)); y++) {
            const foot = y >= Math.round(yb + D) - 1;
            const waist = y === Math.floor(cy + 4) || y === Math.floor(cy + 5);
            const ledSeam = y === Math.floor(cy + 6);
            let c;
            if (foot) c = CARB[0];
            else if (ledSeam) c = Math.abs(nx - 0.35) < 0.25 ? LED.hot : LED.hi;
            else if (machK === 'Mirror Bevel') {
              // Razor-sharp chrome reflection stripes + dark carbon waist band
              if (waist) c = ((x + y) & 1) ? CARB[0] : CARB[2];
              else c = (nx > 0.42 && nx < 0.58) ? WHITE : (nx > 0.28 && nx <= 0.42) ? PLAT[1] : (nx > -0.18 && nx < -0.05) ? PLAT[5] : nx > 0.58 ? PLAT[4] : nx > -0.45 ? PLAT[3] : PLAT[2];
            } else if (machK === 'Fluted Mill') {
              // Vertical CNC-machined platinum flutes
              const fl = (x - cx + 32) % 3;
              c = fl === 0 ? (nx > 0 ? WHITE : PLAT[4]) : fl === 1 ? PLAT[3] : PLAT[1];
            } else {
              // Rippled Damascus platinum-titanium grain + mirror specular stripe
              const dam = Math.sin(x * 0.55 + Math.sin(y * 0.6) * 2.4);
              c = (nx > 0.46 && nx < 0.58) ? WHITE : dam > 0.45 ? PLAT[4] : dam > -0.25 ? PLAT[3] : PLAT[1];
            }
            put(PL, x, y, c);
          }
        }
        // Carbon-fiber bolted side handles
        for (const s of [-1, 1]) {
          const hx0 = cx + s * (rx + 1) - (s < 0 ? 2 : 0);
          rect(PL, hx0, cy + 1, 3, 4, CARB[2]);
          put(PL, hx0 + 1, cy + 2, PLAT[5]);
        }
        // Thick double-beveled mirror platinum lip
        for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = cx - rx; x <= cx + rx; x++) {
          if (!inE(x, y, cx, cy, rx, ry)) continue;
          const nx = (x + 0.5 - cx) / rx, ny = (y + 0.5 - cy) / ry;
          if (!inE(x, y, cx, cy, rx - 1.5, ry - 1.2)) put(PL, x, y, (nx > 0.25 || ny < -0.5) ? WHITE : (nx > -0.35 ? PLAT[4] : PLAT[2]));
          else put(PL, x, y, CARB[1]);
        }
        const panS = grab(n, PL, ink);

        // Foreground carbon tray with mirror-polished platinum bearing spheres
        const BL = K.layer(n);
        for (let y = 41; y < 48; y++) {
          const hw = 5.6 - Math.pow((y - 41) / 7, 2) * 2.0;
          for (let x = Math.round(43 - hw); x < Math.round(43 + hw); x++) {
            put(BL, x, y, y === 42 ? PLAT[4] : ((x + y) & 1) ? CARB[1] : CARB[2]);
          }
        }
        for (const [ox, oy] of [[-2.5, -2], [1, -3.5], [3, -1.5], [-0.5, -0.5]]) {
          K.ell(BL, 43 + ox, 40.5 + oy, 1.8, 1.7, (x, y, nx, ny) => nx + ny < -0.55 ? WHITE : nx + ny < 0.2 ? PLAT[4] : PLAT[1]);
        }
        const trayS = grab(n, BL, ink);

        const jam = [];
        for (let y = Math.floor(jy - jry); y <= jy + jry; y++) for (let x = Math.floor(jx - jrx); x <= jx + jrx; x++) {
          if (x < 0 || y < 0 || x >= n || y >= n || !inE(x, y, jx, jy, jrx, jry)) continue;
          const nx = (x + 0.5 - jx) / jrx, ny = (y + 0.5 - jy) / jry;
          jam.push(y * n + x, nx, ny, Math.atan2(ny, nx), Math.hypot(nx, ny));
        }

        const jw = lN === 3 ? 6 : 5, jgap = lN === 3 ? 8 : 7, jx0 = lN === 3 ? 25 : 23, Jt = 13, Jb = 23;
        const fresh = () => Array.from({ length: lN }, () => ({ lv: 0, lid: -1 }));
        let jars = fresh(), act = { j: 0, t0: -0.5 }, next = 1.4, swapT = -1, off = 0, tNow = 0;
        let lastT = null, stirAng = 0, stirVel = 1.0, evId = 0;
        const drops = [], ripples = [];
        const JL = K.layer(n), spoonL = K.layer(n), ladleL = K.layer(n);
        const jarX = j => jx0 + j * jgap + off;

        return (t) => {
          const dt = lastT === null ? 0 : clamp(t - lastT, 0, 0.5); lastT = t; tNow = t;
          for (const tp of g.input.taps()) {
            const tx = (lFlip ? 1 - tp.x : tp.x) * n, ty = tp.y * n;
            evId++;
            if (ty < 25 && tx > 21) {
              if (!act && swapT < 0) { const j = jars.findIndex(o => o.lv < 0.5); if (j >= 0) act = { j, t0: t }; }
            } else {
              const px = clamp(tx, jx - jrx + 2, jx + jrx - 2), py = clamp(ty, jy - jry + 1, jy + jry - 1);
              drops.push({ x0: 43, y0: 38, x1: px, y1: py, t0: t });
              ripples.push({ x: px, y: py, t0: t + 0.3 });
              stirVel = 3.4;
            }
          }
          let dragSpoon = null;
          if (g.input.down && g.input.inside) {
            const mx = (lFlip ? 1 - g.input.x : g.input.x) * n, my = g.input.y * n;
            const ux = clamp((mx - jx) / jrx, -0.75, 0.75), uy = clamp((my - jy) / jry, -0.75, 0.75);
            const r = Math.hypot(ux, uy), sc = r > 0.75 ? 0.75 / r : 1;
            dragSpoon = [jx + ux * sc * jrx, jy + uy * sc * jry];
            stirVel = Math.max(stirVel, 3.6);
          }
          stirVel = Math.max(1.0, stirVel - dt * 1.5);
          stirAng += dt * stirVel;

          if (!act && swapT < 0 && t >= next) { const j = jars.findIndex(o => o.lv < 0.5); if (j >= 0) act = { j, t0: t }; }
          let lad = null, pour = 0;
          if (act) {
            const u = t - act.t0, J0 = jars[act.j], tx = jarX(act.j) + jw / 2 - 3, ty = Jt - 6;
            const p0x = cx + 6, p0y = cy;
            if (u < 1.0) { const e = ease(u); lad = [p0x + (tx - p0x) * e, p0y + (ty - p0y) * e - Math.sin(Math.PI * e) * 5, 0]; }
            else if (u < 2.5) { lad = [tx, ty, 1]; pour = 1; J0.lv = Math.max(J0.lv, 0.92 * ease((u - 1.0) / 1.5)); }
            else if (u < 3.5) { J0.lv = Math.max(J0.lv, 0.92); if (J0.lid < 0 && u > 2.6) J0.lid = t; const e = ease(u - 2.5); lad = [tx + (p0x - tx) * e, ty + (p0y - ty) * e - Math.sin(Math.PI * e) * 5, 0]; }
            else { act = null; next = t + 1.4; }
            if (u < 0) lad = null;
          }
          if (!act && swapT < 0 && jars.every(o => o.lid >= 0)) swapT = t + 1.8;
          if (swapT >= 0 && t > swapT) {
            const u = t - swapT;
            if (u < 1.5) off = ease(u / 1.5) * 30;
            else if (u < 3.0) { if (jars[0].lid >= 0) jars = fresh(); off = -30 * (1 - ease((u - 1.5) / 1.5)); }
            else { off = 0; swapT = -1; next = t + 0.6; }
          }

          d.set(bg);
          // Travelling specular shimmer along top architectural LED bar
          const glintX = 6 + ((t * 14) % 38);
          rect(g, Math.round(glintX), deckK === 'Carbon Twill' ? 6 : 8, 3, 1, WHITE);

          // Brushed platinum vacuum canisters with vertical razor-LED level gauges
          for (let j = 0; j < lN; j++) {
            const J0 = jars[j], x0 = Math.round(jarX(j)), top = Jb - Math.round(J0.lv * (Jb - Jt - 2));
            for (let y = Jt; y < Jb; y++) {
              const neck = y < Jt + 2, w = neck ? jw - 2 : jw, xa = x0 + (neck ? 1 : 0);
              for (let x = xa; x < xa + w; x++) {
                const full = y >= top, gauge = (x === xa + 1 && !neck);
                let c;
                if (gauge) c = full ? (y === top ? LED.hot : LED.hi) : CARB[0];
                else if (x === xa + w - 2) c = WHITE;
                else c = x > xa + (w >> 1) ? PLAT[4] : PLAT[2];
                put(JL, x, y, c);
              }
            }
            if (J0.lid >= 0) {
              const dy = -Math.round(3 * (1 - ease((tNow - J0.lid) / 0.25)));
              rect(JL, x0, Jt - 1 + dy, jw, 2, PLAT[4]);
              put(JL, x0 + 1, Jt - 1 + dy, WHITE);
              put(JL, x0 + jw - 2, Jt + dy, LED.hi);
            }
            K.commit(g, JL, ink);
          }

          // Pulsing induction LED core dots under kettle
          const pulse = (Math.sin(t * 4) > 0) ? LED.hot : LED.hi;
          for (let k = -3; k <= 3; k++) put(g, cx + k * 4, n - 2, (Math.abs(k) & 1) ? LED.mid : pulse);

          stamp(d, panS);
          // Subtle traveling mirror-sheen glint on kettle rim
          const sheenA = (t * 0.9) % TAU;
          const shx = cx + Math.cos(sheenA) * (rx - 0.6), shy = cy + Math.sin(sheenA) * (ry - 0.5);
          put(g, shx, shy, WHITE); put(g, shx + 1, shy, PLAT[5]);

          // Swirling liquid platinum-mercury alloy with sharp LED accent reflection
          const ex = dragSpoon ? dragSpoon[0] : jx + Math.cos(stirAng) * jrx * 0.45;
          const ey = dragSpoon ? dragSpoon[1] : jy + Math.sin(stirAng) * jry * 0.4;
          for (let k = 0; k < jam.length; k += 5) {
            const i = jam[k], nx = jam[k + 1], ny = jam[k + 2], a = jam[k + 3], r = jam[k + 4];
            const sw = Math.sin(a * 2 - stirAng * 1.3 + r * 7);
            let col;
            if (r > 0.86) col = PLAT[0];
            else if (sw > 0.78) col = WHITE;
            else if (sw > 0.45 && nx > 0.1) col = LED.hi;
            else if (sw > 0.15) col = PLAT[4];
            else if (sw > -0.35) col = PLAT[2];
            else col = PLAT[1];
            const x = i % n, y = (i / n) | 0;
            if (Math.hypot(x + 0.5 - ex, (y + 0.5 - ey) * 1.6) < 2.4) col = WHITE;
            d[i] = col;
          }
          // Mercury splash rings from dropped platinum bearings
          for (let s = ripples.length - 1; s >= 0; s--) {
            const rp = ripples[s], age = t - rp.t0;
            if (age < 0) continue;
            if (age > 1.2) { ripples.splice(s, 1); continue; }
            const rr = 1.2 + age * 8;
            K.ell(g, rp.x, rp.y, rr, rr * 0.55, (x, y, nx, ny) => nx * nx + ny * ny > 0.65 && inE(x, y, jx, jy, jrx, jry) ? (age < 0.45 ? WHITE : LED.hi) : 0);
          }
          // Liquid-chrome alloy bubbles
          const kb = Math.floor(t * 4.5);
          for (let k = kb - 4; k <= kb; k++) {
            const age = t - k / 4.5; if (age < 0 || age > 1.2) continue;
            const a = K.hash(k, 3, lSeed) * TAU, rr = Math.sqrt(K.hash(k, 4, lSeed)) * 0.72;
            const bx = jx + Math.cos(a) * rr * jrx, by = jy + Math.sin(a) * rr * jry;
            if (age < 0.9) { K.ell(g, bx, by, 1.3, 1.0, PLAT[3]); put(g, bx + 0.5, by - 0.5, WHITE); }
            else for (const [ox, oy] of [[-2, 0], [2, 0], [0, -1], [0, 1]]) put(g, bx + ox, by + oy, PLAT[5]);
          }
          // Arcing dropped platinum bearing sphere
          for (let s = drops.length - 1; s >= 0; s--) {
            const dr = drops[s], u = (t - dr.t0) / 0.32;
            if (u > 1) { drops.splice(s, 1); continue; }
            const bx0 = dr.x0 + (dr.x1 - dr.x0) * u, by0 = dr.y0 + (dr.y1 - dr.y0) * u - Math.sin(u * Math.PI) * 11;
            K.ell(g, bx0, by0, 1.7, 1.7, (x, y, nx, ny) => nx + ny < -0.4 ? WHITE : PLAT[3]);
          }
          // Machined titanium & carbon-grip stirrer
          const hxp = cx - 8 + (ex - jx) * 0.5, hyp = 9 + (ey - jy) * 0.35;
          X.line(spoonL, ex, ey, hxp, hyp, (x, y) => { put(spoonL, x, y, WHITE); put(spoonL, x + 1, y, PLAT[2]); });
          K.ell(spoonL, hxp, hyp, 1.8, 1.8, CARB[2]); put(spoonL, hxp, hyp, LED.hi);
          K.commit(g, spoonL, ink);
          // Precision machined ladle
          if (lad) {
            const [lx0, ly0, tip] = lad;
            X.line(ladleL, lx0 + 2, ly0, lx0 - 6, ly0 - 9, (x, y) => { put(ladleL, x, y, PLAT[5]); put(ladleL, x + 1, y, PLAT[2]); });
            K.ell(ladleL, lx0 + 3, ly0 + 1.5, 3, 2, (x, y, nx, ny) => ny < -0.2 ? WHITE : PLAT[3]);
            K.commit(g, ladleL, ink);
            if (pour) {
              const sx = Math.round(lx0 + 5), J0 = jars[act.j], top = Jb - Math.round(J0.lv * (Jb - Jt - 2));
              for (let y = Math.round(ly0 + 2); y < top; y++) { put(g, sx, y, WHITE); put(g, sx + 1, y, (y + Math.floor(t * 10)) % 2 ? PLAT[4] : LED.hi); }
            }
          }
          stamp(d, trayS);
          // Crisp silver thermal vapor wisps
          steam(g, t, { x0: cx - 9, x1: cx + 8, y0: cy - 2, rise: 7, life: 3.8, rate: 2.5, a: 0.45, col: PLAT[5], seed: lSeed, drift: 0.16, grow: 2.8 });
          if (lFlip) mirror(g);
        };
      }

      // =====================================================================
      // STANDARD JAM MAKING
      // =====================================================================
      const rf = rareOf(g, 'Jam Making', 'Gold Wax Seal', 'Jam Bee');
      T(g, 'Fruit', fruit); T(g, 'Covers', lidK); T(g, 'Kitchen', kitchenK); T(g, 'Hour', hourK); T(g, 'Extra', extraK);
      T(g, 'Rare Find', rf.label);

      const H = JHOURS[hourK], key = H.key, J = JAMS[fruit], spec = mix(J[5], WHITE, 0.55), side = 1;
      const ink = hx('#1a0c10');
      const cop = COPPER.map((c, i) => i > 2 ? mix(c, key, 0.14) : c);
      const TL = kitchenK === 'Cottage Tile' ? pal('#0e2028 #163038 #204248 #2c5458 #467472') :
        kitchenK === 'Timber Shelf' ? pal('#22140c #3a2416 #543622 #704a30 #8e6442') :
        kitchenK === 'Stone Hearth' ? pal('#1c1a20 #2c2830 #3e3a42 #524c54 #6c646c') :
        pal('#142820 #203c30 #2e5442 #427058 #649678');

      const bg = new Uint32Array(n * n), G = { n, d: bg };
      const counterY = 22;
      const wx0 = kitchenK === 'Greenhouse' ? 3 : wx0Std;
      const wx1 = kitchenK === 'Greenhouse' ? n - 4 : Math.min(n - 2, wx0 + 18);
      const wy1 = kitchenK === 'Greenhouse' ? 17 : 8;
      const lx = (wx0 + wx1) / 2, ly = 4;

      // Backdrop wall tailored to Kitchen trait
      for (let y = 0; y < counterY; y++) for (let x = 0; x < n; x++) {
        const l = clamp(1 - Math.hypot(x - lx, (y - ly) * 1.2) / 34, 0, 1);
        let k = clamp(1 + Math.floor(l * 2.2 + X.dith4(x, y) * 0.5), 1, 3);
        let c = TL[k];
        if (kitchenK === 'Cottage Tile') {
          const gr = y % 4 === 3 || x % 4 === 3;
          c = gr ? TL[0] : (y % 4 === 0 && l > 0.58 ? TL[4] : TL[k]);
        } else if (kitchenK === 'Timber Shelf') {
          c = x % 5 === 0 ? TL[0] : (y === 11 || y === 12 ? WOOD[4] : TL[k]);
        } else if (kitchenK === 'Stone Hearth') {
          const row = Math.floor(y / 4), off = (row & 1) * 4;
          const mortar = y % 4 === 3 || (x + off) % 8 === 7;
          c = mortar ? TL[0] : TL[clamp(k + (K.hash(Math.floor((x + off) / 8), row, seed) < 0.3 ? -1 : 0), 1, 3)];
        } else {
          c = y === counterY - 1 ? TL[0] : TL[k];
        }
        bg[y * n + x] = c;
      }

      // Window (tall panoramic garden window for Greenhouse, classic kitchen window otherwise)
      const frame = mix(hx('#dfd2b8'), key, 0.2), frameS = hx('#988870');
      const winPane = new Uint8Array(n * n);
      for (let y = 0; y <= wy1 + 1; y++) for (let x = wx0 - 1; x <= wx1 + 1; x++) {
        if (x < 0 || x >= n) continue;
        const i = y * n + x;
        const mullion = kitchenK === 'Greenhouse' ? ((x - wx0) % 11 === 0 || y === 8) : (x === Math.round(lx));
        const edge = x === wx0 - 1 || x === wx1 + 1 || y === wy1 + 1 || mullion;
        if (y === wy1 + 1) bg[i] = frameS;
        else if (edge || y === wy1) bg[i] = frame;
        else {
          winPane[i] = 1;
          const v = y / wy1;
          bg[i] = v < 0.35 ? H.sky[0] : v < 0.7 ? H.sky[1] : H.sky[2];
        }
      }
      if (hourK === 'Morning' || hourK === 'Afternoon') K.ell(G, wx1 - 3, 2, 2.4, 2, H.sun);
      else if (hourK === 'Evening') { K.ell(G, wx0 + 4, 2.5, 1.8, 1.8, hx('#f4ecd8')); put(G, wx1 - 4, 4, hx('#ffe6a8')); }
      // Greenhouse garden foliage & hanging ivy
      if (kitchenK === 'Greenhouse') {
        for (let x = wx0 + 1; x < wx1; x++) {
          const fh = 4 + Math.round(K.hash(x >> 1, 12, seed) * 4);
          for (let y = wy1 - fh; y < wy1; y++) if (winPane[y * n + x]) bg[y * n + x] = (x + y) % 3 === 0 ? hx('#3a6e44') : hx('#285234');
        }
        for (const vx of [wx0 + 4, wx0 + 18, wx1 - 5]) for (let q = 0; q < 6; q++) { put(G, vx + (q & 1), 1 + q, hx('#367642')); put(G, vx + 1, 2 + q, hx('#5ca058')); }
      }
      // Stone Hearth: hanging copper pan & dried herb bundle on left wall
      if (kitchenK === 'Stone Hearth') {
        for (let y = 2; y < 8; y++) put(G, 6, y, hx('#262228'));
        K.ell(G, 6, 11, 3.8, 3.8, (x, y, nx, ny) => nx + ny < -0.2 ? cop[4] : nx + ny < 0.4 ? cop[3] : cop[1]);
        for (let q = 0; q < 5; q++) { put(G, 15 + (q & 1), 3 + q, hx('#4a6e3a')); put(G, 16, 4 + q, hx('#709852')); }
      }
      // Timber Shelf: little ceramic pitcher & spice tins on upper left shelf
      if (kitchenK === 'Timber Shelf') {
        rect(G, 3, 6, 4, 5, hx('#c8443e')); rect(G, 4, 7, 2, 2, hx('#f4e6cc'));
        rect(G, 9, 5, 5, 6, hx('#d8ceb8')); put(G, 14, 7, hx('#d8ceb8')); put(G, 14, 8, hx('#d8ceb8'));
        rect(G, 16, 7, 4, 4, hx('#42728e'));
      }
      // Evening hanging pendant lamp
      if (hourK === 'Evening') {
        for (let y = 0; y < 4; y++) put(G, 12, y, hx('#282026'));
        rect(G, 9, 4, 7, 2, hx('#8c5628')); rect(G, 10, 6, 5, 1, hx('#fff0b8'));
        K.glow(G, 12, 7, 18, key, 4, 0.24);
      }
      for (let x = wx0 - 2; x <= wx1 + 2; x++) put(G, x, wy1 + 2, frameS);
      K.glow(G, lx, wy1 + 3, 16, key, 4, hourK === 'Evening' ? 0.1 : 0.18);

      // Worktop planks
      for (let y = counterY; y < n; y++) for (let x = 0; x < n; x++) {
        const pl = y === counterY ? 4 : (y - counterY) % 5 === 0 ? 1 : x > n * 0.55 ? 3 : 2;
        bg[y * n + x] = WOOD[pl];
      }

      // Copper preserving pan
      const cx = cxStd, cy = cyStd, rx = rxStd, ry = 8, D = 6, jx = cx, jy = cy + 1.4, jrx = rx - 2.6, jry = ry - 2.2;
      const PL = K.layer(n);
      for (let y = 42; y < n; y++) for (let x = cx - 15; x <= cx + 15; x++) if (x >= 0 && x < n && inE(x, y, cx, 47, 16, 5)) bg[y * n + x] = (x + y) % 4 === 0 ? hx('#3a3438') : hx('#1c1a20');
      for (let x = Math.max(0, cx - rx); x <= cx + rx; x++) {
        const nx = (x + 0.5 - cx) / rx; if (Math.abs(nx) > 1) continue;
        const yb = cy + ry * Math.sqrt(1 - nx * nx);
        for (let y = Math.floor(cy); y < Math.min(n, Math.round(yb + D)); y++) {
          const k = nx * side > 0.55 ? 4 : nx * side > 0.15 ? 3 : nx * side > -0.5 ? 2 : 1;
          const foot = y >= Math.round(yb + D) - 1;
          put(PL, x, y, foot ? cop[1] : (nx * side > 0.62 && nx * side < 0.74) ? cop[5] : cop[k]);
        }
      }
      for (const s of [-1, 1]) rect(PL, cx + s * (rx + 1) - (s < 0 ? 2 : 0), cy + 2, 3, 2, s === side ? cop[4] : cop[2]);
      for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = cx - rx; x <= cx + rx; x++) {
        if (!inE(x, y, cx, cy, rx, ry)) continue;
        const nx = (x + 0.5 - cx) / rx, ny = (y + 0.5 - cy) / ry;
        if (!inE(x, y, cx, cy, rx - 1.4, ry - 1.1)) put(PL, x, y, ny < 0 ? (nx * side > 0.2 ? cop[4] : cop[3]) : (nx * side > 0.3 ? cop[4] : cop[3]));
        else put(PL, x, y, nx * side < -0.1 ? cop[3] : cop[1]);
      }
      const panS = grab(n, PL, ink);

      const jam = [];
      for (let y = Math.floor(jy - jry); y <= jy + jry; y++) for (let x = Math.floor(jx - jrx); x <= jx + jrx; x++) {
        if (x < 0 || y < 0 || x >= n || y >= n || !inE(x, y, jx, jy, jrx, jry)) continue;
        const nx = (x + 0.5 - jx) / jrx, ny = (y + 0.5 - jy) / jry;
        jam.push(y * n + x, nx, ny, Math.atan2(ny, nx), Math.hypot(nx, ny));
      }

      // Foreground corner prop tailored to Extra trait
      const BL = K.layer(n), bx = 43.5, by = 41;
      const BW = pal('#3a3440 #8a8494 #c8c2c4 #e4ded4 #f6f0e4'), band = LIDS[lidK];
      const BR = BERRY[fruit], bm = { R: BR.c[1], r: BR.c[0], h: BR.c[2], s: BR.c[3], g: BR.c[4] };
      if (extraK === 'Berries' || extraK === 'Sill Cat') {
        for (let y = by; y < by + 7; y++) {
          const hw = 6.6 - Math.pow((y - by) / 7, 2) * 3.2;
          for (let x = Math.round(bx - hw); x < Math.round(bx + hw); x++) {
            const nx = (x + 0.5 - bx) / hw;
            put(BL, x, y, y === by + 2 ? (nx > 0.2 ? mix(band, WHITE, 0.22) : band) : nx > 0.45 ? BW[4] : nx > -0.35 ? BW[3] : BW[2]);
          }
        }
        const bs = BR.s, pile = [[-4, -3], [1, -4], [-1, -7], [4, -2], [-5, 0], [0, -1], [3, -6]];
        for (const [ox, oy] of pile) K.blit(BL, bs, bx + ox - bs.w / 2, by + oy - bs.h / 2 + 1, bm, ox > 2);
        K.blit(BL, bs, 38, 47, bm);
      } else if (extraK === 'Lemon & Sugar') {
        // Sugar bowl + bright cut lemon half
        for (let y = by - 1; y < by + 7; y++) {
          const hw = 5.4 - Math.pow((y - by) / 8, 2) * 2.2;
          for (let x = Math.round(bx - hw); x < Math.round(bx + hw); x++) put(BL, x, y, y === by + 1 ? band : x > bx ? BW[4] : BW[3]);
        }
        K.ell(BL, bx, by - 2, 4.2, 2.2, hx('#fffaf0'));
        K.ell(BL, 37, 45, 3.6, 2.8, (x, y, nx, ny) => nx * nx + ny * ny > 0.65 ? hx('#f2c828') : (Math.abs(nx) < 0.18 || Math.abs(ny) < 0.18) ? hx('#fff4cc') : hx('#ffe064'));
      } else {
        // Spice Jars + cinnamon sticks
        rect(BL, 39, 36, 5, 9, hx('#9a5a2c')); rect(BL, 40, 34, 3, 2, hx('#d8a868'));
        rect(BL, 44, 38, 5, 8, hx('#6a2c24')); rect(BL, 45, 36, 3, 2, hx('#d8a868'));
        X.line(BL, 36, 46, 45, 48, (x, y) => { put(BL, x, y, hx('#7e3c1a')); put(BL, x, y + 1, hx('#4e220e')); });
      }
      const bowlS = grab(n, BL, ink);

      // Jars on back of worktop
      const jw = N === 3 ? 7 : 6, jgap = N === 3 ? 8 : 7, jx0 = N === 3 ? 24 : 22, Jt = 13, Jb = 23;
      const lidC = LIDS[lidK], lidM = mix(lidC, hx('#f4eee0'), 0.5), lidW = hx('#f2ece0');
      const gl = GLASS.map((c, i) => i > 2 ? mix(c, key, 0.1) : c);
      const JL = K.layer(n), spoonL = K.layer(n), ladleL = K.layer(n), wood = BEECH.map((c, i) => i > 2 ? mix(c, key, 0.15) : c);
      const fresh = () => Array.from({ length: N }, () => ({ lv: 0, lid: -1 }));
      let jars = fresh(), act = null, next = 1.5, swapT = -1, off = 0, tNow = 0;
      if (g.home) { jars[0].lv = 0.9; jars[0].lid = -10; act = { j: 1, t0: 0.4 }; } else { act = { j: 0, t0: startActOff }; }
      const jarX = j => jx0 + j * jgap + off;

      // Interactive state (deterministic, never draws from R)
      let stirAng = 0, stirVel = 0.9, lastT = null, evId = 0;
      const drops = [], splashes = [];
      const rainStreaks = hourK === 'Rainy Day' ? Array.from({ length: 14 }, (_, k) => ({ x: K.hash(k, 1, seed) * 24, y: K.hash(k, 2, seed) * 20, v: 14 + K.hash(k, 3, seed) * 6 })) : null;

      function drawJar(j) {
        const J0 = jars[j], x0 = Math.round(jarX(j)), top = Jb - Math.round(J0.lv * (Jb - Jt - 1));
        for (let y = Jt; y < Jb; y++) {
          const neck = y < Jt + 2, w = neck ? jw - 2 : jw, xa = x0 + (neck ? 1 : 0);
          for (let x = xa; x < xa + w; x++) {
            const u = (x + 0.5 - xa) / w, full = y >= top;
            let c;
            if (full) c = u * side > 0.62 && u < 0.86 ? J[5] : (u < 0.2 || u > 0.88) ? J[1] : y === top ? J[4] : J[2 + (u > 0.5 ? 1 : 0)];
            else c = u > 0.65 && u < 0.86 ? gl[4] : (u < 0.2 || u > 0.88) ? gl[1] : gl[2];
            if (y === Jt && J0.lid < 0) c = full ? J[1] : gl[0];
            put(JL, x, y, c);
          }
        }
        if (J0.lid >= 0) {
          const dy = -Math.round(4 * (1 - ease((tNow - J0.lid) / 0.35)));
          if (lidK === 'Wax Seal') {
            rect(JL, x0, Jt - 1 + dy, jw, 2, hx('#e6d4b2'));
            rect(JL, x0 + 1, Jt + 1 + dy, jw - 2, 1, hx('#9e6c3a'));
            rect(JL, x0 + 2, Jt + dy, 2, 3, hx('#b82834'));
          } else {
            for (let r = 0; r < 4; r++) {
              const w = [jw - 2, jw, jw + 2, jw + 2][r], xa = x0 + (jw - w) / 2, y = Jt - 1 + r + dy;
              for (let x = xa; x < xa + w; x++) {
                if (r === 3 && (x - xa) % 2) continue;
                const ch = (x & 1) + (y & 1);
                put(JL, x, y, r === 0 && x > xa + w * 0.5 ? mix(lidW, key, 0.2) : ch === 2 ? lidC : ch === 1 ? lidM : lidW);
              }
            }
          }
        }
        K.commit(g, JL, ink);
      }

      return (t) => {
        const dt = lastT === null ? 0 : clamp(t - lastT, 0, 0.5); lastT = t; tNow = t;
        const startAct = (targetJ) => {
          const j = targetJ >= 0 ? targetJ : jars.findIndex(o => o.lv < 0.5);
          if (j >= 0) act = { j, t0: t };
        };
        // Taps: jar area ladles that jar; pan/bowl area tosses fresh berries in + jam splash!
        for (const tp of g.input.taps()) {
          const tx = (flip ? 1 - tp.x : tp.x) * n, ty = tp.y * n;
          evId++;
          if (ty < 25 && tx >= jx0 - 2) {
            const jIdx = clamp(Math.floor((tx - jx0) / jgap), 0, N - 1);
            if (!act && swapT < 0) startAct(jars[jIdx].lv < 0.5 ? jIdx : -1);
          } else {
            const px = clamp(tx, jx - jrx + 2, jx + jrx - 2), py = clamp(ty, jy - jry + 1, jy + jry - 1);
            drops.push({ x0: 42, y0: 36, x1: px, y1: py, t0: t, id: evId });
            splashes.push({ x: px, y: py, t0: t + 0.35, id: evId });
            stirVel = Math.max(stirVel, 2.8);
          }
        }
        // Hold/drag across pan steers the wooden spoon directly!
        let dragSpoon = null;
        if (g.input.down && g.input.inside) {
          const mx = (flip ? 1 - g.input.x : g.input.x) * n, my = g.input.y * n;
          const ux = clamp((mx - jx) / jrx, -0.75, 0.75), uy = clamp((my - jy) / jry, -0.75, 0.75);
          const r = Math.hypot(ux, uy), sc = r > 0.75 ? 0.75 / r : 1;
          dragSpoon = [jx + ux * sc * jrx, jy + uy * sc * jry];
          stirVel = Math.max(stirVel, 3.2);
        }
        stirVel = Math.max(0.9, stirVel - dt * 1.4);
        stirAng += dt * stirVel;

        if (!act && swapT < 0 && t >= next) startAct(-1);
        let lad = null, pour = 0;
        if (act) {
          const u = t - act.t0, J0 = jars[act.j], tx = jarX(act.j) + jw / 2 - 3, ty = Jt - 6;
          const p0x = cx + 6, p0y = cy;
          if (u < 1.1) { const e = ease(u / 1.1); lad = [p0x + (tx - p0x) * e, p0y + (ty - p0y) * e - Math.sin(Math.PI * e) * 5, 0]; }
          else if (u < 2.8) { lad = [tx, ty, 1]; pour = 1; J0.lv = Math.max(J0.lv, 0.9 * ease((u - 1.1) / 1.7)); }
          else if (u < 3.9) { J0.lv = Math.max(J0.lv, 0.9); if (J0.lid < 0 && u > 2.95) J0.lid = t; const e = ease((u - 2.8) / 1.1); lad = [tx + (p0x - tx) * e, ty + (p0y - ty) * e - Math.sin(Math.PI * e) * 5, 0]; }
          else { act = null; next = t + 1.2 + K.hash(Math.floor(t), 5, seed) * 1.5; }
          if (u < 0 && act) lad = null;
        }
        if (!act && swapT < 0 && jars.every(o => o.lid >= 0)) swapT = t + 2;
        if (swapT >= 0 && t > swapT) {
          const u = t - swapT;
          if (u < 1.6) off = ease(u / 1.6) * 32;
          else if (u < 3.2) { if (jars[0].lid >= 0) jars = fresh(); off = -32 * (1 - ease((u - 1.6) / 1.6)); }
          else { off = 0; swapT = -1; next = t + 0.6; }
        }

        d.set(bg);
        // Rain streaks in Rainy Day window
        if (rainStreaks) {
          const rc = hx('#c8d8e8');
          for (const rs of rainStreaks) {
            const ry0 = (rs.y + t * rs.v) % (wy1 + 4), rx0 = wx0 + ((rs.x - ry0 * 0.3) % (wx1 - wx0) + (wx1 - wx0)) % (wx1 - wx0);
            for (let q = 0; q < 2; q++) {
              const x = Math.round(rx0 - q * 0.3), y = Math.round(ry0 - q);
              if (x >= 0 && y >= 0 && x < n && y < n && winPane[y * n + x]) d[y * n + x] = rc;
            }
          }
        }
        // Rare Sill Cat perched on the window sill watching the steam!
        if (extraK === 'Sill Cat') {
          const catX = wx1 - 6, catY = wy1 + 1, wag = Math.round(Math.sin(t * 2.4));
          K.ell(g, catX, catY - 2, 2.5, 2.2, hx('#d47a3a'));
          K.ell(g, catX - 2, catY - 4.5, 1.8, 1.6, hx('#e8944e'));
          put(g, catX - 3, catY - 6, hx('#d47a3a')); put(g, catX - 1, catY - 6, hx('#d47a3a'));
          put(g, catX - 3, catY - 5, hx('#261810'));
          put(g, catX + 2, catY - 2, hx('#b8602a')); put(g, catX + 3, catY - 3 + wag, hx('#d47a3a'));
        }
        for (let j = 0; j < N; j++) drawJar(j);

        // Flames under pan: warm wood embers for Stone Hearth, flickering blue gas otherwise
        for (let k = -4; k <= 4; k++) {
          const fx = cx + k * 3, h = 1 + (K.hash(k, Math.floor(t * 6), seed) < 0.5 ? 1 : 0);
          if (kitchenK === 'Stone Hearth') {
            for (let q = 0; q < h + 1; q++) put(g, fx, n - 1 - q, q === h ? hx('#ffe088') : hx('#e05820'));
            put(g, fx + 1, n - 1, hx('#b83814'));
          } else {
            for (let q = 0; q < h + 1; q++) put(g, fx, n - 1 - q, q === h ? hx('#b8d4ff') : hx('#3a6ae0'));
            put(g, fx + 1, n - 1, hx('#3a6ae0'));
          }
        }
        stamp(d, panS);

        // Jam surface: swirling arms, bright glossy window reflection, active spoon ripple
        const ex = dragSpoon ? dragSpoon[0] : jx + Math.cos(stirAng) * jrx * 0.45;
        const ey = dragSpoon ? dragSpoon[1] : jy + Math.sin(stirAng) * jry * 0.4;
        for (let k = 0; k < jam.length; k += 5) {
          const i = jam[k], nx = jam[k + 1], ny = jam[k + 2], a = jam[k + 3], r = jam[k + 4];
          let c = 2;
          if (r > 0.84 || (ny < -0.62 && r > 0.7)) c = 1;
          else {
            const sw = Math.sin(a * 2 - stirAng + r * 6);
            if (sw > 0.72) c = nx * side > 0 ? 4 : 3; else if (sw < -0.85) c = 1; else if (nx * side > 0.25 && ny < 0.5) c = 3;
          }
          const wu = (nx * side - 0.08) / 0.56, wv = (ny + 0.72) / 0.55;
          if (wu > 0 && wu < 1 && wv > 0 && wv < 1 && Math.abs(wu - 0.5) > 0.07 && Math.sin(wv * 6 + t * 2.2 + wu * 2) > -0.75) c = wv < 0.6 ? 6 : 5;
          const x = i % n, y = (i / n) | 0, dr = Math.hypot(x + 0.5 - ex, (y + 0.5 - ey) * 1.6);
          if (dr > 1.5 && dr < 3.0) c = Math.max(c, dragSpoon ? 5 : 3);
          d[i] = c === 6 ? spec : J[c];
        }

        // Splash rings from dropped berries
        for (let s = splashes.length - 1; s >= 0; s--) {
          const sp = splashes[s], age = t - sp.t0;
          if (age < 0) continue;
          if (age > 1.2) { splashes.splice(s, 1); continue; }
          const rr = 1.2 + age * 7.5;
          K.ell(g, sp.x, sp.y, rr, rr * 0.55, (x, y, nx, ny) => { const m = nx * nx + ny * ny; return m > 0.62 && inE(x, y, jx, jy, jrx, jry) ? J[5] : 0; });
          if (age < 0.55) {
            for (let q = 0; q < 4; q++) {
              const ang = K.hash(sp.id, q, seed) * TAU, d0 = age * 9;
              put(g, sp.x + Math.cos(ang) * d0, sp.y + Math.sin(ang) * d0 * 0.6 - Math.sin(age / 0.55 * Math.PI) * 3.5, J[4]);
            }
          }
        }

        // Bubbles
        const rate = 5 + (stirVel > 1.5 ? 2 : 0), life = 1.5, kb = Math.floor(t * rate);
        for (let k = kb - 6; k <= kb; k++) {
          const age = t - k / rate; if (age < 0 || age > life) continue;
          const a = K.hash(k, 3, seed) * TAU, rr = Math.sqrt(K.hash(k, 4, seed)) * 0.78, bxx = jx + Math.cos(a) * rr * jrx, byy = jy + Math.sin(a) * rr * jry, big = K.hash(k, 6, seed) < 0.3 ? 1.5 : 1;
          if (age < life * 0.8) {
            const s = (1.1 + age * 1.1) * big;
            K.ell(g, bxx, byy, s, s * 0.8, (x, y, nx, ny) => ny < -0.2 && nx * side > -0.1 ? J[4] : J[3]);
            put(g, bxx + side * (s * 0.45), byy - s * 0.5, J[5]);
          } else {
            const s = 2.2 * big;
            for (const [ox, oy] of [[-s, 0], [s, 0], [0, -s * 0.7], [-s * 0.7, s * 0.5], [s * 0.7, s * 0.5]]) put(g, bxx + ox, byy + oy, J[4]);
          }
        }

        // Arcing dropped berries from tap
        for (let s = drops.length - 1; s >= 0; s--) {
          const dr = drops[s], u = (t - dr.t0) / 0.38;
          if (u > 1) { drops.splice(s, 1); continue; }
          const bx0 = dr.x0 + (dr.x1 - dr.x0) * u, by0 = dr.y0 + (dr.y1 - dr.y0) * u - Math.sin(u * Math.PI) * 11;
          K.blit(g, BR.s, bx0 - 2, by0 - 2, bm);
        }

        // Wooden spoon
        const hxp = cx - 8 + (ex - jx) * 0.55, hyp = 9 + (ey - jy) * 0.4;
        X.line(spoonL, ex, ey, hxp, hyp, (x, y) => { put(spoonL, x, y, wood[4]); put(spoonL, x + 1, y, wood[2]); put(spoonL, x, y + 1, wood[3]); put(spoonL, x + 1, y + 1, wood[1]); });
        K.ell(spoonL, hxp + 0.5, hyp, 1.6, 1.6, (x, y, nx) => nx > 0.2 ? wood[2] : wood[4]);
        X.line(spoonL, ex, ey, hxp, hyp, (x, y, i) => { if (i < 2) { put(spoonL, x, y, J[1]); put(spoonL, x + 1, y, J[1]); put(spoonL, x, y + 1, J[0]); put(spoonL, x + 1, y + 1, J[0]); } });
        K.commit(g, spoonL, ink);

        // Ladle
        if (lad) {
          const [lx0, ly0, tip] = lad;
          X.line(ladleL, lx0 + 2, ly0, lx0 - 6, ly0 - 9, (x, y) => { put(ladleL, x, y, STEEL[4]); put(ladleL, x + 1, y, STEEL[2]); });
          K.ell(ladleL, lx0 + 3, ly0 + 1.5, 3.3, 2.2, (x, y, nx, ny) => ny < -0.25 + (tip ? nx * 0.5 : 0) ? J[tip ? 4 : 3] : nx > 0.3 ? STEEL[4] : STEEL[2]);
          K.commit(g, ladleL, ink);
          if (pour) {
            const sx = Math.round(lx0 + 5), J0 = jars[act.j], top = Jb - Math.round(J0.lv * (Jb - Jt - 1));
            for (let y = Math.round(ly0 + 2); y < top; y++) { put(g, sx, y, J[4]); put(g, sx + 1, y, (y + Math.floor(t * 8)) % 3 ? J[2] : J[5]); }
          }
        }
        stamp(d, bowlS);
        steam(g, t, { x0: cx - 10, x1: cx + 9, y0: cy - 2, rise: 7, life: 4.2, rate: 2.6 + (stirVel > 1.5 ? 2 : 0), a: hourK === 'Evening' ? 0.52 : 0.65, col: mix(hx('#fff4ea'), key, 0.25), seed, drift: 0.25, grow: 3.4 });

        // ---- Rare Find visual art (Jam Making)
        if (rf.tier === 1) {
          // Rare · Gold Wax Seal: gilded wax medallions on every jar & shimmering golden sugar motes over the jam pan!
          for (let q = 0; q < jars.length; q++) {
            const jx0 = jars[q].x;
            rect(g, jx0 - 2, Jt - 1, 5, 2, hx('#f4c438'));
            put(g, jx0 - 1, Jt - 1, hx('#fff8c4'));
            put(g, jx0, Jt + 2, hx('#e6aa24'));
          }
          for (let q = 0; q < 4; q++) {
            const ph = (t * 0.75 + q * 0.25) % 1;
            const sx2 = Math.round(cx - 6 + q * 4 + Math.sin(t * 4 + q) * 1.5);
            const sy2 = Math.round(cy - 2 - ph * 11);
            put(g, sx2, sy2, ph < 0.5 ? hx('#fffbe0') : hx('#ffd64c'));
          }
        } else if (rf.tier === 2) {
          // Secret · Jam Bee: chubby fuzzy bumblebee hovering in a figure-8 over the sweet jam pot & bowl!
          const bx2 = Math.round(cx + Math.sin(t * 2.2) * 11), by2 = Math.round(13 + Math.sin(t * 4.4) * 2.8);
          const wingUp = (Math.floor(t * 16) & 1) ? 1 : 0;
          // Translucent white wings
          put(g, bx2 - 1, by2 - 1 - wingUp, hx('#eef6ff')); put(g, bx2 + 1, by2 - 1 - wingUp, hx('#eef6ff'));
          put(g, bx2, by2 - 2 + wingUp, hx('#d4e8ff'));
          // Striped fuzzy body
          rect(g, bx2 - 2, by2, 5, 2, hx('#f4c830'));
          rect(g, bx2 - 1, by2, 1, 2, hx('#1c1614')); rect(g, bx2 + 1, by2, 1, 2, hx('#1c1614'));
          put(g, bx2 + 2, by2, hx('#1c1614'));
        }
        if (flip) mirror(g);
      };
    },
  });

  // =========================================================================================================
  // 2. SOUP POT
  // Light: warm pendant lamp (or lantern/hearth) pools amber light on the simmering broth, pot shoulder, and side
  // bread; the window delivers cool weather-matched ambient light so the lit soup and curling steam read brightest.
  // =========================================================================================================
  const SOUPS = {
    Vegetable: { c: pal('#3a1408 #6e2810 #a84a1c #d0702e #ec9a52 #ffd8ac'), bits: ['carrot', 'pea', 'potato', 'celery', 'carrot', 'bean'] },
    Minestrone: { c: pal('#300a08 #5e1a10 #92301c #c04a2a #e07a4a #ffc8a8'), bits: ['pasta', 'carrot', 'bean', 'pasta', 'celery', 'pea'] },
    'Chicken Noodle': { c: pal('#3a2408 #6e4a12 #a8781e #d8a83a #f0cc6a #fff2c8'), bits: ['noodle', 'carrot', 'noodle', 'celery', 'pea', 'noodle'] },
    'Pea & Mint': { c: pal('#1a2a08 #344e12 #527a1e #74a030 #9cc452 #e4f6b4'), bits: ['crouton', 'mint', 'crouton', 'pea', 'mint', 'crouton'] },
    'Miso Ramen': { c: pal('#341a08 #623410 #94561c #c27e30 #e2aa54 #ffe4a4'), bits: ['naruto', 'egg', 'scallion', 'noodle', 'naruto', 'scallion'] },
  };
  const BITS = {
    carrot: { s: K.spr(['.oo.', 'oOOo', '.oo.']), c: { o: hx('#d0601c'), O: hx('#ffa442') } },
    pea: { s: K.spr(['gG', 'gg']), c: { g: hx('#3e8a26'), G: hx('#8ed050') } },
    potato: { s: K.spr(['PPp', 'Ppp']), c: { P: hx('#f4e2b0'), p: hx('#c8b07a') } },
    celery: { s: K.spr(['cCc', '.c.']), c: { c: hx('#7aa83a'), C: hx('#c0e070') } },
    bean: { s: K.spr(['.bb', 'bBb', 'bb.']), c: { b: hx('#8a2a2a'), B: hx('#c85a4a') } },
    pasta: { s: K.spr(['pPp', 'p.p']), c: { p: hx('#d8b060'), P: hx('#fff0b8') } },
    noodle: { s: K.spr(['nN..', '.nnN']), c: { n: hx('#e8cc78'), N: hx('#fff4c8') } },
    crouton: { s: K.spr(['cC', 'cc']), c: { c: hx('#b87830'), C: hx('#f0c070') } },
    mint: { s: K.spr(['.m', 'mM']), c: { m: hx('#1e6a3a'), M: hx('#5ab070') } },
    naruto: { s: K.spr(['.ww.', 'wppw', 'wpww', '.ww.']), c: { w: hx('#fff6ee'), p: hx('#ea6686') } },
    egg: { s: K.spr(['.ww.', 'wYYw', 'wYYw', '.ww.']), c: { w: hx('#fff6e8'), Y: hx('#ff9c24') } },
    scallion: { s: K.spr(['gGg', 'g.g']), c: { g: hx('#347a38'), G: hx('#84c868') } },
  };
  const VESSELS = {
    'Enamel Blue': { r: pal('#0e1630 #1a2a56 #2a4686 #4268b4 #78a0dc #c8dcf8'), trim: hx('#e0b45c') },
    Terracotta: { r: pal('#2c100a #582214 #8a3a22 #b45434 #d87a52 #f4b28a'), trim: hx('#6a2c18') },
    'Cast Iron': { r: pal('#10121c #1c202e #2a3042 #3c445a #5c6680 #9aa4bc'), trim: hx('#e0b050') },
    'Copper Stock': { r: pal('#2a0e08 #5a2010 #8e3c1a #c2622c #e8964e #ffdfa8'), trim: hx('#ffe4a0') },
    'Crimson Pot': { r: pal('#260a0c #521418 #862226 #b8362e #e06850 #ffbca0'), trim: hx('#e8dcc4') },
  };
  const WEATHERS = {
    'Rainy Day': { sky: pal('#54647a #687890 #7c8ea4'), roofs: pal('#343e50 #424c62'), lit: hx('#ffd890'), wall: pal('#2a2422 #3a302c #4e4038 #645246'), amb: hx('#445472') },
    Snowfall: { sky: pal('#24304c #364666 #506284'), roofs: pal('#b8c6d8 #dce6f2'), lit: hx('#ffce74'), wall: pal('#241e22 #342c30 #483c40 #604e4e'), amb: hx('#384a6e') },
    Thunderstorm: { sky: pal('#161c34 #222848 #32385c'), roofs: pal('#101424 #181e32'), lit: hx('#ffc060'), wall: pal('#1a1620 #26202a #362e38 #483c46'), amb: hx('#262c50') },
    'Clear Dusk': { sky: pal('#1e2048 #4a2e62 #9c526a'), roofs: pal('#18182e #242240'), lit: hx('#ffd078'), wall: pal('#241c24 #342830 #48383e #604a4c'), amb: hx('#382854') },
    'Golden Dawn': { sky: pal('#4c6a9c #9c7e98 #eab284'), roofs: pal('#3a364c #524a62'), lit: hx('#ffe6a4'), wall: pal('#302622 #44362e #5c4a3e #786050'), amb: hx('#585478') },
  };

  add({
    name: 'Soup Pot', countTraits: ["Soup","Kitchen","Rare Find"], seed: 0, sizes: [50], fps: 12,
    interactive: 'Tap the pot to drop garnishes & splash; tap the window to stir the weather; hold & drag across the pot to stir with the ladle.',
    recipe: 'A simmering pot of soup on the hob across rainy, snowy, stormy, or golden-dawn windows. Enamel, terracotta, cast-iron, or copper vessels bubble with hearty veggies or ramen fixings. Tap to toss garnishes in, tap the window, or drag to stir with the ladle.',
    make(R, U, g) {
      const { n, d } = g;
      const leg = legOf(g, 'Soup Pot', ['Witch Cauldron', 'Eclipse Broth', 'Ramen Stall']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');

      // Standard draws always consumed first
      R(); R();
      const soupK = choose(g, R, 'Vegetable', [['Vegetable', 32], ['Minestrone', 24], ['Chicken Noodle', 20], ['Pea & Mint', 14], ['Miso Ramen', 10]]);
      const vesselK = choose(g, R, 'Enamel Blue', [['Enamel Blue', 30], ['Terracotta', 24], ['Cast Iron', 22], ['Copper Stock', 14], ['Crimson Pot', 10]]);
      const weatherK = choose(g, R, 'Rainy Day', [['Rainy Day', 34], ['Snowfall', 24], ['Thunderstorm', 16], ['Clear Dusk', 16], ['Golden Dawn', 10]]);
      const kitchenK = choose(g, R, 'Plaster & Lamp', [['Plaster & Lamp', 34], ['Subway Tile', 26], ['Wood Cabin', 22], ['Brick Hearth', 18]]);
      const sideK = choose(g, R, 'Loaf & Bowls', [['Loaf & Bowls', 42], ['Baguette & Butter', 24], ['Herb Mortar', 20], ['Sleeping Cat', 14]]);
      const flip = g.home ? false : R.bool(0.45), seed = R.int(1, 999), nBowls = g.home ? 2 : R.int(1, 3);
      const lampXStd = g.home ? 43 : R.int(42, 45), wx0Std = g.home ? 3 : R.int(2, 5), wxWStd = g.home ? 19 : R.int(16, 20);
      const cxStd = g.home ? 27 : R.int(26, 29), rxStd = g.home ? 14 : R.int(13, 15);
      const nBits = g.home ? 9 : R.int(7, 10);
      const bitSpecs = Array.from({ length: nBits }, (_, k) => ({ k, a: R.range(0, TAU), r: R.range(0.2, 0.76), w: R.range(0.16, 0.34) * (R.bool(0.8) ? 1 : -1), ph: R.range(0, TAU) }));

      // =====================================================================
      // LEGENDARY 0: WITCH CAULDRON (Moonlit Cottage Midnight Brew)
      // =====================================================================
      if (leg && leg.id === 0) {
        const LR = leg.R; LR(); LR();
        const brewK = wpick(LR, [['Moonlit Cyan', 38], ['Ember Elixir', 32], ['Nightshade', 30]]);
        const moonK = wpick(LR, [['Harvest Gold', 38], ['Blood Moon', 32], ['Silver Crescent', 30]]);
        const famK = wpick(LR, [['Black Cat', 38], ['Perched Owl', 32], ['Floating Candles', 30]]);
        const lSeed = LR.int(1, 999);
        T(g, 'Brew', brewK); T(g, 'Moon', moonK); T(g, 'Familiar', famK); T(g, 'Vessel', 'Iron Cauldron');

        const BREW = {
          'Moonlit Cyan': pal('#0c2030 #123e54 #1a6680 #2c9ab8 #62d4ec #ccf8ff'),
          'Ember Elixir': pal('#2c0c08 #5e1c10 #9c3814 #d8661c #f6a638 #fff2b8'),
          Nightshade: pal('#1e082c #3e1458 #6c248c #a23ec2 #d878ee #ffd4ff'),
        }[brewK];
        const MOON = {
          'Harvest Gold': { c: hx('#ffda78'), h: hx('#fff2b8'), sky: pal('#0e122c #181e42 #262a54') },
          'Blood Moon': { c: hx('#d44234'), h: hx('#ff8c6a'), sky: pal('#1a0c1c #2e1428 #481e30') },
          'Silver Crescent': { c: hx('#dce8f8'), h: hx('#ffffff'), sky: pal('#0a1026 #141c3c #222a52') },
        }[moonK];
        const ink = hx('#100c18'), stone = pal('#141020 #1e182e #2a223e #3a3052');
        const bg = new Uint32Array(n * n), G = { n, d: bg };
        const cx = 27, cy = 21, rx = 14, ry = 7, by = 40, sx = cx, sy = cy + 1.2, srx = rx - 2.3, sry = ry - 1.9;

        // Crooked stone cottage wall + arched moonlit window
        for (let y = 0; y < 34; y++) for (let x = 0; x < n; x++) {
          const m = y % 5 === 0 || ((x + (Math.floor(y / 5) & 1) * 4) % 8 === 0);
          bg[y * n + x] = m ? stone[0] : stone[clamp(1 + Math.floor(K.hash(x >> 3, y / 5 | 0, lSeed) * 2.5), 1, 3)];
        }
        const wx0 = 2, wx1 = 21, wy0 = 2, wy1 = 22;
        const pane = new Uint8Array(n * n);
        for (let y = wy0 - 1; y <= wy1 + 1; y++) for (let x = wx0 - 1; x <= wx1 + 1; x++) {
          if (x < 0 || y < 0 || x >= n) continue;
          const fr = x === wx0 - 1 || x === wx1 + 1 || y === wy0 - 1 || y === wy1 + 1 || x === 11 || y === 12;
          if (fr) { bg[y * n + x] = hx('#3a2c24'); continue; }
          pane[y * n + x] = 1;
          const v = (y - wy0) / (wy1 - wy0);
          bg[y * n + x] = v < 0.35 ? MOON.sky[0] : v < 0.7 ? MOON.sky[1] : MOON.sky[2];
        }
        // Giant moon + pine silhouettes in window
        K.ell(G, 15, 8, 4.4, 4.4, (x, y, nx, ny) => {
          if (!pane[y * n + x]) return 0;
          if (moonK === 'Silver Crescent' && (nx - 0.35) ** 2 + (ny + 0.15) ** 2 < 0.65) return 0;
          return nx + ny < -0.3 ? MOON.h : MOON.c;
        });
        for (let k = 0; k < 10; k++) {
          const stx = wx0 + Math.floor(K.hash(k, 1, lSeed) * 18), sty = wy0 + Math.floor(K.hash(k, 2, lSeed) * 10);
          if (pane[sty * n + stx]) bg[sty * n + stx] = hx('#eef2ff');
        }
        for (const px of [5, 10, 18]) for (let q = 0; q < 7; q++) {
          const w = Math.floor(q * 0.5) + 1;
          for (let dx = -w; dx <= w; dx++) { const xx = px + dx, yy = wy1 - 7 + q; if (pane[yy * n + xx]) bg[yy * n + xx] = hx('#101424'); }
        }
        // Hearth floor + wood logs
        for (let y = 34; y < n; y++) for (let x = 0; x < n; x++) bg[y * n + x] = y === 34 ? hx('#463c4c') : hx('#1a1622');
        K.glow(G, cx, by + 2, 18, hx('#ff7a28'), 4, 0.32);
        K.glow(G, cx, cy - 2, 20, BREW[4], 5, 0.25);

        // Spellbooks & dripping candle on left + mortar/bottles on right
        const FL = K.layer(n);
        rect(FL, 1, 41, 11, 3, hx('#5a1e30')); rect(FL, 2, 42, 9, 1, hx('#e8c878'));
        rect(FL, 2, 38, 9, 3, hx('#243866')); rect(FL, 3, 39, 7, 1, hx('#c8b070'));
        rect(FL, 5, 33, 3, 5, hx('#f0e4cc'));
        rect(FL, 42, 39, 6, 8, hx('#2a2434')); rect(FL, 43, 37, 4, 2, BREW[4]);
        const frontS = grab(n, FL, ink);

        // Bulbous iron cauldron with feet
        const PL = K.layer(n), iron = pal('#10101a #1c1c2c #2a2c40 #424460 #6a6c88');
        for (let x = cx - rx; x <= cx + rx; x++) {
          const nx = (x + 0.5 - cx) / rx; if (Math.abs(nx) > 1) continue;
          const yb = by + 2.5 * Math.sqrt(1 - nx * nx);
          for (let y = cy; y < yb; y++) {
            const k = nx > 0.55 ? 3 : nx > 0.1 ? 2 : 1;
            put(PL, x, y, nx > 0.42 && nx < 0.56 && y < by - 4 ? BREW[3] : iron[k]);
          }
        }
        rect(PL, cx - 10, by, 3, 4, iron[1]); rect(PL, cx + 8, by, 3, 4, iron[2]);
        for (let y = cy - ry; y <= cy + ry; y++) for (let x = cx - rx; x <= cx + rx; x++) {
          if (!inE(x, y, cx, cy, rx, ry)) continue;
          if (!inE(x, y, cx, cy, rx - 1.4, ry - 1.1)) put(PL, x, y, iron[4]);
          else put(PL, x, y, iron[0]);
        }
        const potS = grab(n, PL, ink);

        const soup = [];
        for (let y = Math.floor(sy - sry); y <= sy + sry; y++) for (let x = Math.floor(sx - srx); x <= sx + srx; x++) {
          if (x < 0 || y < 0 || x >= n || y >= n || !inE(x, y, sx, sy, srx, sry)) continue;
          const nx = (x + 0.5 - sx) / srx, ny = (y + 0.5 - sy) / sry;
          soup.push(y * n + x, nx, ny, Math.atan2(ny, nx), Math.hypot(nx, ny));
        }

        const bits = Array.from({ length: 7 }, (_, k) => ({ a: LR.range(0, TAU), r: LR.range(0.22, 0.72), w: LR.range(0.2, 0.4), ph: LR.range(0, TAU), kind: k % 3 }));
        const ladL = K.layer(n);
        let phase = 0, lastT = null, stirT = -99, evId = 0;
        const splashes = [];

        return (t) => {
          const dt = lastT === null ? 0 : clamp(t - lastT, 0, 0.5); lastT = t;
          for (const tp of g.input.taps()) {
            const tx = tp.x * n, ty = tp.y * n;
            evId++; stirT = t;
            splashes.push({ x: clamp(tx, sx - srx + 2, sx + srx - 2), y: clamp(ty, sy - sry + 1, sy + sry - 1), t0: t, id: evId });
          }
          const drag = (g.input.down && g.input.inside) ? [clamp(g.input.x * n, sx - srx * 0.75, sx + srx * 0.75), clamp(g.input.y * n, sy - sry * 0.75, sy + sry * 0.75)] : null;
          const stir = drag ? 1 : clamp(1 - (t - stirT) / 3.2, 0, 1);
          phase += dt * (1 + 3.2 * ease(stir));

          d.set(bg);
          // Familiar
          if (famK === 'Black Cat') {
            const blink = (Math.floor(t * 2) % 7) === 0;
            K.ell(g, 7, 22, 2.5, 3, hx('#161420')); K.ell(g, 7, 18.5, 2, 1.8, hx('#161420'));
            put(g, 5, 16, hx('#161420')); put(g, 9, 16, hx('#161420'));
            if (!blink) { put(g, 6, 18, hx('#ffdc48')); put(g, 8, 18, hx('#ffdc48')); }
          } else if (famK === 'Perched Owl') {
            K.ell(g, 6, 14, 2.2, 2.8, hx('#7a6250')); put(g, 5, 12, hx('#ffd848')); put(g, 7, 12, hx('#ffd848'));
          } else {
            for (let k = 0; k < 3; k++) {
              const fx = 28 + k * 7, fy = 7 + Math.round(Math.sin(t * 2.2 + k * 2) * 1.5);
              rect(g, fx, fy, 2, 4, hx('#f4ead4')); put(g, fx, fy - 1, hx('#ffaa38')); put(g, fx, fy - 2, hx('#fff4b8'));
            }
          }
          // Crackling woodfire under cauldron
          for (let k = -4; k <= 4; k++) {
            const fx = cx + k * 3, fh = 2 + (K.hash(k, Math.floor(t * 8), lSeed) < 0.5 ? 2 : 0);
            for (let q = 0; q < fh; q++) put(g, fx, 46 - q, q === fh - 1 ? hx('#fff0a8') : q === 0 ? hx('#d03c14') : hx('#ff8c28'));
          }
          stamp(d, potS);
          // Swirling luminous brew
          for (let k = 0; k < soup.length; k += 5) {
            const i = soup[k], nx = soup[k + 1], ny = soup[k + 2], a = soup[k + 3], r = soup[k + 4];
            const sw = Math.sin(a * 3 - phase * 1.4 + r * 6);
            d[i] = r > 0.86 ? BREW[1] : sw > 0.65 ? BREW[5] : sw > 0.1 ? BREW[4] : sw > -0.45 ? BREW[3] : BREW[2];
          }
          // Magical bobbing mushrooms & stars
          for (const b of bits) {
            const a = b.a + phase * b.w, x = sx + Math.cos(a) * b.r * srx, y = sy + Math.sin(a) * b.r * sry + (Math.sin(t * 2.5 + b.ph) > 0.3 ? -1 : 0);
            if (b.kind === 0) { put(g, x, y, WHITE); put(g, x + 1, y, BREW[5]); put(g, x - 1, y, BREW[5]); put(g, x, y - 1, BREW[5]); }
            else if (b.kind === 1) { rect(g, x - 1, y - 1, 3, 2, hx('#d83848')); put(g, x, y - 1, WHITE); put(g, x, y + 1, hx('#f4e4c8')); }
            else { K.ell(g, x, y, 1.3, 1.0, BREW[5]); put(g, x, y - 0.5, WHITE); }
          }
          for (let s = splashes.length - 1; s >= 0; s--) {
            const sp = splashes[s], age = t - sp.t0; if (age > 1.2) { splashes.splice(s, 1); continue; }
            const rr = 1.2 + age * 8;
            K.ell(g, sp.x, sp.y, rr, rr * 0.55, (x, y, nx, ny) => nx * nx + ny * ny > 0.6 && inE(x, y, sx, sy, srx, sry) ? WHITE : 0);
          }
          // Gnarled stirring ladle
          const sa = stir > 0 ? phase * 1.8 : 0;
          const lbx = drag ? drag[0] : (stir > 0 ? sx + Math.cos(sa) * srx * 0.48 : sx + srx * 0.45);
          const lby = drag ? drag[1] : (stir > 0 ? sy + Math.sin(sa) * sry * 0.48 : sy - sry * 0.1);
          X.line(ladL, lbx, lby, lbx + 6, cy - 8, (x, y) => { put(ladL, x, y, hx('#7c5234')); put(ladL, x + 1, y, hx('#4a2e1a')); });
          K.ell(ladL, lbx, lby + 0.5, 2.2, 1.2, BREW[4]);
          K.commit(g, ladL, ink);
          stamp(d, frontS);
          put(g, 6, 32, hx('#ffaa38')); put(g, 6, 31 - (Math.floor(t * 6) & 1), hx('#fff4b8'));
          steam(g, t, { x0: sx - 9, x1: sx + 8, y0: sy - 2, rise: 7, life: 4, rate: 3 + stir * 2, a: 0.58, col: BREW[5], seed: lSeed, drift: -0.3, grow: 3.4 });
          // Rising arcane fireflies
          const ks = Math.floor(t * 6);
          for (let k = ks - 6; k <= ks; k++) {
            const age = t - k / 6; if (age < 0 || age > 1.8) continue;
            put(g, sx - 9 + K.hash(k, 8, lSeed) * 18 + Math.sin(age * 3 + k) * 2, sy - 2 - age * 12, WHITE);
          }
        };
      }

      // =====================================================================
      // LEGENDARY 1: ECLIPSE BROTH (Astral/Space Total Solar Eclipse)
      // =====================================================================
      if (leg && leg.id === 1) {
        const LR = leg.R;
        const corK = wpick(LR, [['Solar Gold', 35], ['Crimson Flare', 33], ['Astral Cyan', 32]]);
        const skyK = wpick(LR, [['Starfield Void', 34], ['Nebula Veil', 33], ['Ringed Giant', 33]]);
        const brK = wpick(LR, [['Stardust Vortex', 50], ['Solar Flares', 50]]);
        const lFlip = LR.bool(0.45);
        const lSeed = LR.int(1, 999);
        T(g, 'Corona', corK); T(g, 'Cosmos', skyK); T(g, 'Broth', brK); T(g, 'Vessel', 'Eclipse Cauldron');

        const COR = {
          'Solar Gold': {
            sky: pal('#050614 #0b0d24 #151738 #281c44'),
            ray: pal('#3a0e10 #862614 #da661c #ffb842 #fff0a8 #ffffff'),
            neb: pal('#14102c #281844 #4c2254'),
            rim: hx('#ffda74'),
          },
          'Crimson Flare': {
            sky: pal('#080514 #120822 #200d34 #381442'),
            ray: pal('#340818 #7c1428 #d02e3a #ff6e54 #ffd2a8 #ffffff'),
            neb: pal('#1c0c28 #3a143c #641e4c'),
            rim: hx('#ff8a70'),
          },
          'Astral Cyan': {
            sky: pal('#040816 #081028 #0e1c42 #182c5c'),
            ray: pal('#0a1838 #163a76 #2872bc #5cc2f8 #ccf4ff #ffffff'),
            neb: pal('#0c1434 #162652 #244078'),
            rim: hx('#8ee6ff'),
          },
        }[corK];
        const ink = hx('#050612'), obs = pal('#080a1a #11152c #1c2244 #2d3662');
        const ex0 = 13, ey0 = 11.5, mr = 5.4;
        const cx = 27, cy = 22, rx = 14, ry = 7, by = 40, sx = cx, sy = cy + 1.2, srx = rx - 2.3, sry = ry - 1.9;
        const bg = new Uint32Array(n * n), G = { n, d: bg };

        // Pitch cosmos + radial total-solar-eclipse corona streamers
        for (let y = 0; y < 34; y++) for (let x = 0; x < n; x++) {
          const dx = x + 0.5 - ex0, dy = y + 0.5 - ey0, r = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
          const stream = 0.5 + 0.5 * Math.sin(a * 6 + 0.7) * Math.cos(a * 3 - 0.4);
          const eff = r / (1 + stream * 0.34);
          let c = COR.sky[0];
          if (skyK === 'Nebula Veil') {
            const nVal = Math.sin(x * 0.14 + y * 0.11 + Math.cos(y * 0.2) * 1.4);
            c = nVal > 0.55 ? COR.neb[2] : nVal > 0.05 ? COR.neb[1] : COR.neb[0];
          } else {
            c = r < 22 ? COR.sky[1] : COR.sky[0];
          }
          const dith = X.dith4(x, y) * 1.0;
          if (r <= mr) c = COR.sky[0];
          else if (r <= mr + 0.9) c = COR.ray[4];
          else if (eff < 7.6 + dith) c = COR.ray[3];
          else if (eff < 10.6 + dith) c = COR.ray[2];
          else if (eff < 14.0 + dith) c = COR.ray[1];
          else if (eff < 17.5 + dith) c = COR.ray[0];
          bg[y * n + x] = c;
        }
        // Crisp multi-scale starfield in open cosmos
        for (let k = 0; k < 28; k++) {
          const stx = Math.floor(K.hash(k, 1, lSeed) * n), sty = Math.floor(K.hash(k, 2, lSeed) * 31);
          if (Math.hypot(stx - ex0, sty - ey0) > 12) bg[sty * n + stx] = (k % 5 === 0) ? COR.ray[4] : (k & 1) ? hx('#dce8ff') : hx('#7888b8');
        }
        // Distant backlit ringed exoplanet in upper-right cosmos for Ringed Giant
        if (skyK === 'Ringed Giant') {
          K.ell(G, 41, 8, 9.5, 2.2, (x, y, nx, ny) => { const m = nx * nx + ny * ny; return m > 0.65 && ny < 0.2 ? COR.ray[2] : 0; });
          K.ell(G, 41, 8, 4.6, 4.6, (x, y, nx, ny) => {
            const m = nx * nx + ny * ny;
            return (nx < -0.58 && m > 0.62) ? COR.rim : (nx < -0.25 ? obs[2] : obs[0]);
          });
          K.ell(G, 41, 8, 9.5, 2.2, (x, y, nx, ny) => { const m = nx * nx + ny * ny; return m > 0.65 && ny >= 0.2 ? COR.ray[4] : 0; });
        }
        // Pitch lunar/obsidian altar horizon below y = 33 with blazing eclipse rim-light
        for (let y = 33; y < n; y++) for (let x = 0; x < n; x++) {
          const near = Math.abs(x - 16) < 16;
          bg[y * n + x] = y === 33 ? (near ? COR.ray[4] : COR.ray[2]) : y === 34 ? (near ? COR.ray[1] : obs[2]) : (y > 43 ? obs[0] : obs[1]);
        }

        // Backlit obsidian eclipse vessel with blazing corona-lit rim silhouette & hovering orbital ring
        const PL = K.layer(n);
        for (let x = cx - rx; x <= cx + rx; x++) {
          const nx = (x + 0.5 - cx) / rx; if (Math.abs(nx) > 1) continue;
          const yb = by + 2.4 * Math.sqrt(1 - nx * nx);
          for (let y = cy; y < yb; y++) {
            const leftRim = nx < -0.84;
            const leftGlow = nx < -0.68;
            const rightRim = nx > 0.88 && y < by - 4;
            const band = y === cy + 8;
            let c = nx < -0.3 ? obs[2] : nx < 0.35 ? obs[1] : obs[0];
            if (leftRim) c = COR.ray[4];
            else if (leftGlow) c = COR.ray[2];
            else if (rightRim) c = COR.ray[1];
            else if (band) c = nx < 0 ? COR.ray[3] : COR.ray[1];
            put(PL, x, y, c);
          }
        }
        // Twin backlit crescent side handles
        for (const s of [-1, 1]) {
          const hx0 = s < 0 ? cx - rx - 3 : cx + rx;
          rect(PL, hx0, cy + 3, 3, 3, s < 0 ? COR.ray[3] : obs[2]);
          put(PL, hx0 + (s < 0 ? 0 : 2), cy + 3, s < 0 ? WHITE : COR.ray[2]);
        }
        // Razor-bright eclipse rim around pot mouth
        for (let y = cy - ry; y <= cy + ry; y++) for (let x = cx - rx; x <= cx + rx; x++) {
          if (!inE(x, y, cx, cy, rx, ry)) continue;
          const nx = (x + 0.5 - cx) / rx, ny = (y + 0.5 - cy) / ry;
          if (!inE(x, y, cx, cy, rx - 1.4, ry - 1.1)) put(PL, x, y, (nx < 0.1 || ny < -0.3) ? WHITE : COR.ray[3]);
          else put(PL, x, y, obs[0]);
        }
        const potS = grab(n, PL, ink);

        // Foreground backlit lunar obsidian spires (left) & rim-lit eclipse bowls (right)
        const FL = K.layer(n);
        for (const [spX, spH] of [[3, 9], [7, 12], [11, 7]]) {
          for (let q = 0; q < spH; q++) {
            const w = Math.max(1, Math.round((spH - q) * 0.32));
            for (let dx = -w; dx <= w; dx++) {
              const rim = dx === w || q === spH - 1;
              put(FL, spX + dx, 46 - q, rim ? COR.ray[3] : dx === -w ? COR.ray[1] : obs[1]);
            }
          }
        }
        for (let b = 0; b < 2; b++) {
          const ty = 43 - b * 4;
          for (let y = ty; y < ty + 4; y++) for (let x = 40; x < 48; x++) {
            put(FL, x, y, x === 40 ? COR.ray[4] : y === ty ? COR.ray[3] : obs[1]);
          }
        }
        const frontS = grab(n, FL, ink);

        const soup = [];
        for (let y = Math.floor(sy - sry); y <= sy + sry; y++) for (let x = Math.floor(sx - srx); x <= sx + srx; x++) {
          if (x < 0 || y < 0 || x >= n || y >= n || !inE(x, y, sx, sy, srx, sry)) continue;
          const nx = (x + 0.5 - sx) / srx, ny = (y + 0.5 - sy) / sry;
          soup.push(y * n + x, nx, ny, Math.atan2(ny, nx), Math.hypot(nx, ny));
        }

        const bits = Array.from({ length: 7 }, (_, k) => ({ a: LR.range(0, TAU), r: LR.range(0.22, 0.74), w: LR.range(0.18, 0.36), ph: LR.range(0, TAU), kind: k % 3 }));
        const ladL = K.layer(n);
        let phase = 0, lastT = null, stirT = -99, flareT = -99, evId = 0;
        const splashes = [];

        return (t) => {
          const dt = lastT === null ? 0 : clamp(t - lastT, 0, 0.5); lastT = t;
          for (const tp of g.input.taps()) {
            const tx = (lFlip ? 1 - tp.x : tp.x) * n, ty = tp.y * n;
            evId++;
            if (tx < 24 && ty < 24) {
              flareT = t;
            } else {
              stirT = t;
              splashes.push({ x: clamp(tx, sx - srx + 2, sx + srx - 2), y: clamp(ty, sy - sry + 1, sy + sry - 1), t0: t });
            }
          }
          const drag = (g.input.down && g.input.inside) ? [clamp((lFlip ? 1 - g.input.x : g.input.x) * n, sx - srx * 0.75, sx + srx * 0.75), clamp(g.input.y * n, sy - sry * 0.75, sy + sry * 0.75)] : null;
          const stir = drag ? 1 : clamp(1 - (t - stirT) / 3.2, 0, 1);
          phase += dt * (1 + 3.2 * ease(stir));

          d.set(bg);
          // Living solar corona pulse + iconic blazing Diamond Ring flare on upper-right lunar limb
          const flBoost = clamp(1 - (t - flareT) / 1.4, 0, 1);
          const drx = ex0 + 4.0, dry = ey0 - 3.6;
          const spLen = 6 + Math.round(Math.sin(t * 3.5) * 1.4 + flBoost * 6);
          for (let q = -spLen; q <= spLen; q++) {
            const col = Math.abs(q) < 3 ? WHITE : Math.abs(q) < spLen * 0.65 ? COR.ray[4] : COR.ray[3];
            put(g, drx + q, dry, col);
            put(g, drx, dry + q, col);
          }
          for (let q = -Math.round(spLen * 0.55); q <= Math.round(spLen * 0.55); q++) {
            put(g, drx + q, dry + q, Math.abs(q) < 2 ? WHITE : COR.ray[4]);
            put(g, drx + q, dry - q, Math.abs(q) < 2 ? WHITE : COR.ray[4]);
          }
          K.ell(g, drx, dry, 2.3 + flBoost * 0.8, 2.3 + flBoost * 0.8, (x, y, nx, ny) => nx * nx + ny * ny < 0.6 ? WHITE : COR.ray[4]);
          if (flBoost > 0.05) {
            const rr = mr + (1 - flBoost) * 18;
            K.ell(g, ex0, ey0, rr, rr, (x, y, nx, ny) => nx * nx + ny * ny > 0.78 && y < 33 ? COR.ray[4] : 0);
          }
          // Periodic shooting comet streaking across the open cosmos
          const cu = (t * 0.45 + (flBoost > 0 ? 0.2 : 0)) % 3.2;
          if (cu < 0.7) {
            const u = cu / 0.7, cmx = 46 - u * 24, cmy = 2 + u * 11;
            put(g, cmx, cmy, WHITE); put(g, cmx + 1, cmy - 0.5, COR.ray[4]); put(g, cmx + 2, cmy - 1, COR.ray[3]); put(g, cmx + 3, cmy - 1.5, COR.ray[2]);
          }

          stamp(d, potS);
          // Tilted hovering glowing orbital ring crossing front of pot waist
          for (let x = cx - rx - 3; x <= cx + rx + 3; x++) {
            const nx = (x - cx) / (rx + 3);
            if (Math.abs(nx) <= 1) {
              const ry0 = Math.round(cy + 10.5 + nx * 3.4 + Math.sqrt(1 - nx * nx) * 2.2);
              put(g, x, ry0, Math.abs(nx + 0.35) < 0.3 ? WHITE : COR.ray[3]);
            }
          }

          // Swirling eclipse-corona / stardust cosmic broth
          for (let k = 0; k < soup.length; k += 5) {
            const i = soup[k], nx = soup[k + 1], ny = soup[k + 2], a = soup[k + 3], r = soup[k + 4];
            const sw = Math.sin(a * 3 - phase * 1.4 + r * 6.5);
            if (brK === 'Stardust Vortex') {
              d[i] = r > 0.84 ? COR.ray[3] : sw > 0.72 ? WHITE : sw > 0.25 ? COR.ray[4] : sw > -0.35 ? COR.ray[2] : COR.sky[2];
            } else {
              d[i] = r > 0.84 ? COR.ray[4] : sw > 0.62 ? WHITE : sw > 0.1 ? COR.ray[3] : sw > -0.45 ? COR.ray[2] : COR.ray[1];
            }
          }
          // Orbiting celestial stars, crescents & solar-flare beads inside broth
          for (const b of bits) {
            const a = b.a + phase * b.w, x = sx + Math.cos(a) * b.r * srx, y = sy + Math.sin(a) * b.r * sry;
            if (b.kind === 0) {
              put(g, x, y, WHITE); put(g, x - 1, y, COR.ray[4]); put(g, x + 1, y, COR.ray[4]); put(g, x, y - 1, COR.ray[4]);
            } else if (b.kind === 1) {
              put(g, x, y, COR.ray[4]); put(g, x - 1, y - 1, WHITE); put(g, x - 1, y + 1, COR.ray[3]);
            } else {
              K.ell(g, x, y, 1.3, 1.0, COR.ray[3]); put(g, x, y - 0.5, WHITE);
            }
          }
          // Tap corona splash rings
          for (let s = splashes.length - 1; s >= 0; s--) {
            const sp = splashes[s], age = t - sp.t0; if (age > 1.2) { splashes.splice(s, 1); continue; }
            const rr = 1.2 + age * 8;
            K.ell(g, sp.x, sp.y, rr, rr * 0.55, (x, y, nx, ny) => nx * nx + ny * ny > 0.62 && inE(x, y, sx, sy, srx, sry) ? WHITE : 0);
          }
          // Backlit obsidian & corona-rimmed celestial ladle
          const sa = stir > 0 ? phase * 1.8 : 0;
          const lbx = drag ? drag[0] : (stir > 0 ? sx + Math.cos(sa) * srx * 0.46 : sx + srx * 0.44);
          const lby = drag ? drag[1] : (stir > 0 ? sy + Math.sin(sa) * sry * 0.46 : sy - sry * 0.1);
          X.line(ladL, lbx, lby, lbx + 6, cy - 8, (x, y) => { put(ladL, x, y, COR.ray[4]); put(ladL, x + 1, y, obs[2]); });
          K.ell(ladL, lbx, lby + 0.5, 2.3, 1.2, COR.ray[3]);
          K.commit(g, ladL, ink);
          stamp(d, frontS);
          // Rising luminescent stardust steam curling toward the eclipse
          steam(g, t, { x0: sx - 9, x1: sx + 7, y0: sy - 2, rise: 6.5, life: 4, rate: 2.8 + stir * 2, a: 0.52, col: COR.ray[4], seed: lSeed, drift: -0.35, grow: 3.0 });
          const ks = Math.floor(t * 7);
          for (let k = ks - 6; k <= ks; k++) {
            const age = t - k / 7; if (age < 0 || age > 1.6) continue;
            put(g, sx - 8 + K.hash(k, 8, lSeed) * 16 - age * 3, sy - 2 - age * 13, age < 0.7 ? WHITE : COR.ray[3]);
          }
          if (lFlip) mirror(g);
        };
      }

      // =====================================================================
      // LEGENDARY 2: RAMEN STALL (Midnight Rainy Neon Yatai)
      // =====================================================================
      if (leg && leg.id === 2) {
        const LR = leg.R; LR(); LR();
        const lanternK = wpick(LR, [['Crimson & Gold', 38], ['Amber & Indigo', 34], ['Rose & Violet', 28]]);
        const brothK = wpick(LR, [['Tonkotsu', 38], ['Spicy Miso', 32], ['Shoyu', 30]]);
        const curtainK = wpick(LR, [['Three-Panel Noren', 54], ['Slatted Awning', 46]]);
        const lSeed = LR.int(1, 999);
        T(g, 'Lanterns', lanternK); T(g, 'Broth', brothK); T(g, 'Stall', curtainK); T(g, 'Vessel', 'Steel Stockpot');

        const LT = {
          'Crimson & Gold': { lan: pal('#7a1018 #c42428 #f05442 #ffba82'), noren: pal('#141c38 #22305c #344a84'), neon: hx('#ff5884'), key: hx('#ffbe70') },
          'Amber & Indigo': { lan: pal('#7a3408 #c86414 #f49c28 #ffe490'), noren: pal('#162040 #243668 #385292'), neon: hx('#48c8f4'), key: hx('#ffd478') },
          'Rose & Violet': { lan: pal('#6e1444 #b8286a #ec5c96 #ffc0d8'), noren: pal('#241438 #3c225c #583484'), neon: hx('#ff74b8'), key: hx('#ffc4d8') },
        }[lanternK];
        const BRTH = {
          Tonkotsu: pal('#4a3418 #846436 #be9a60 #e4c890 #f6e4bc #fff8e4'),
          'Spicy Miso': pal('#3c0c08 #781c10 #b83818 #e26424 #f89c44 #ffdc94'),
          Shoyu: pal('#221008 #482410 #763e1a #a6622c #d4944e #f6d498'),
        }[brothK];
        const ink = hx('#120e18');
        const cx = 26, cy = 22, rx = 14, ry = 7, by = 40, sx = cx, sy = cy + 1.2, srx = rx - 2.3, sry = ry - 1.9;
        const bg = new Uint32Array(n * n), G = { n, d: bg };

        // Midnight rainy neon alley backdrop
        for (let y = 0; y < 34; y++) for (let x = 0; x < n; x++) {
          bg[y * n + x] = y < 14 ? hx('#0e1022') : y < 25 ? hx('#161830') : hx('#1e203a');
        }
        // Distant neon alley bokeh signs
        rect(G, 3, 14, 4, 10, mix(LT.neon, hx('#14162c'), 0.45)); rect(G, 4, 15, 2, 8, LT.neon);
        rect(G, 43, 13, 4, 9, hx('#3a6ca0')); rect(G, 44, 14, 2, 7, hx('#84d4ff'));
        K.glow(G, 5, 19, 10, LT.neon, 3, 0.25);
        K.glow(G, 45, 17, 9, hx('#5cc8ff'), 3, 0.2);

        // Noren curtain or wooden slatted awning across top
        if (curtainK === 'Three-Panel Noren') {
          for (let p = 0; p < 3; p++) {
            const x0 = 2 + p * 16;
            rect(G, x0, 0, 14, 10, LT.noren[1]);
            rect(G, x0, 9, 14, 1, LT.noren[2]);
            K.ell(G, x0 + 7, 5, 2.5, 2.2, hx('#f4ead4'));
          }
        } else {
          for (let y = 0; y < 8; y++) for (let x = 0; x < n; x++) bg[y * n + x] = y % 2 === 0 ? hx('#4a3020') : hx('#2e1c14');
          for (let p = 0; p < 4; p++) { rect(G, 4 + p * 11, 2, 5, 7, hx('#e8d8b4')); rect(G, 6 + p * 11, 3, 1, 5, ink); }
        }
        // Wooden yatai counter
        for (let y = 34; y < n; y++) for (let x = 0; x < n; x++) bg[y * n + x] = y === 34 ? hx('#c89252') : y === 35 ? hx('#966434') : hx('#6e4422');
        K.glow(G, 11, 13, 16, LT.key, 4, 0.28);
        K.glow(G, 41, 13, 16, LT.key, 4, 0.28);

        // Brushed stainless yatai stockpot
        const PL = K.layer(n);
        for (let x = cx - rx; x <= cx + rx; x++) {
          const nx = (x + 0.5 - cx) / rx; if (Math.abs(nx) > 1) continue;
          const yb = by + 2.2 * Math.sqrt(1 - nx * nx);
          for (let y = cy; y < yb; y++) {
            let c = nx > 0.55 ? STEEL[4] : nx > 0.1 ? STEEL[3] : nx > -0.45 ? STEEL[2] : STEEL[1];
            if (nx < -0.55 && y < by - 4) c = mix(c, LT.neon, 0.3);
            else if (nx > 0.45 && nx < 0.62) c = mix(STEEL[4], LT.key, 0.35);
            put(PL, x, y, c);
          }
        }
        for (const s of [-1, 1]) rect(PL, s < 0 ? cx - rx - 3 : cx + rx, cy + 3, 3, 2, STEEL[3]);
        for (let y = cy - ry; y <= cy + ry; y++) for (let x = cx - rx; x <= cx + rx; x++) {
          if (!inE(x, y, cx, cy, rx, ry)) continue;
          if (!inE(x, y, cx, cy, rx - 1.3, ry - 1)) put(PL, x, y, STEEL[4]);
          else put(PL, x, y, STEEL[1]);
        }
        const potS = grab(n, PL, ink);

        // Ramen bowl & chopsticks on counter
        const FL = K.layer(n);
        for (let y = 38; y < 46; y++) {
          const hw = 6 - (y - 38) * 0.55;
          for (let x = Math.round(7 - hw); x < Math.round(7 + hw); x++) put(FL, x, y, y === 40 ? hx('#d03830') : hx('#221c24'));
        }
        rect(FL, 39, 43, 10, 1, hx('#e4be7a')); rect(FL, 39, 45, 10, 1, hx('#d4a862'));
        const frontS = grab(n, FL, ink);

        const soup = [];
        for (let y = Math.floor(sy - sry); y <= sy + sry; y++) for (let x = Math.floor(sx - srx); x <= sx + srx; x++) {
          if (x < 0 || y < 0 || x >= n || y >= n || !inE(x, y, sx, sy, srx, sry)) continue;
          const nx = (x + 0.5 - sx) / srx, ny = (y + 0.5 - sy) / sry;
          soup.push(y * n + x, nx, ny, Math.atan2(ny, nx), Math.hypot(nx, ny));
        }

        const rTypes = ['naruto', 'egg', 'scallion', 'noodle', 'naruto', 'scallion', 'egg'];
        const bits = rTypes.map((bk, k) => ({ b: BITS[bk], a: LR.range(0, TAU), r: LR.range(0.2, 0.74), w: LR.range(0.18, 0.35), ph: LR.range(0, TAU) }));
        const rain = Array.from({ length: 24 }, (_, k) => ({ x: K.hash(k, 1, lSeed) * 50, y: K.hash(k, 2, lSeed) * 36, v: 20 + K.hash(k, 3, lSeed) * 8 }));
        const ladL = K.layer(n);
        let phase = 0, lastT = null, stirT = -99, swayBoost = 0, evId = 0;

        return (t) => {
          const dt = lastT === null ? 0 : clamp(t - lastT, 0, 0.5); lastT = t;
          for (const tp of g.input.taps()) {
            const tx = tp.x * n, ty = tp.y * n;
            evId++; stirT = t; swayBoost = 1.6;
            if (bits.length < 13) {
              const bk = rTypes[evId % rTypes.length];
              bits.push({ b: BITS[bk], a: Math.atan2(ty - sy, tx - sx), r: clamp(Math.hypot((tx - sx) / srx, (ty - sy) / sry), 0.15, 0.72), w: 0.28, ph: t });
            }
          }
          const drag = (g.input.down && g.input.inside) ? [clamp(g.input.x * n, sx - srx * 0.75, sx + srx * 0.75), clamp(g.input.y * n, sy - sry * 0.75, sy + sry * 0.75)] : null;
          const stir = drag ? 1 : clamp(1 - (t - stirT) / 3.0, 0, 1);
          swayBoost = Math.max(0, swayBoost - dt * 1.1);
          phase += dt * (1 + 3.0 * ease(stir));

          d.set(bg);
          // Alley rain behind stall
          const rc = mix(LT.neon, hx('#c8d8f0'), 0.65);
          for (const r of rain) {
            const y0 = (r.y + t * r.v) % 34, x0 = ((r.x - y0 * 0.3) % 50 + 50) % 50;
            if (y0 > 9) { put(g, x0, y0, rc); put(g, x0 + 0.5, y0 - 1, rc); }
          }
          // Two swaying glowing paper chochin lanterns
          for (const lx0 of [11, 41]) {
            const sw = Math.sin(t * 2.2 + lx0) * (1 + swayBoost);
            K.ell(g, lx0 + sw, 14, 3.6, 4.4, (x, y, nx, ny) => Math.abs(ny) > 0.78 ? ink : (Math.abs(ny) < 0.25 ? LT.lan[3] : nx * nx < 0.4 ? LT.lan[2] : LT.lan[1]));
          }
          stamp(d, potS);
          for (let k = 0; k < soup.length; k += 5) {
            const i = soup[k], nx = soup[k + 1], ny = soup[k + 2], a = soup[k + 3], r = soup[k + 4];
            const sw = Math.sin(a * 2 - phase * 1.2 + r * 5);
            d[i] = r > 0.86 ? BRTH[1] : sw > 0.7 ? BRTH[5] : nx > 0.15 ? BRTH[4] : BRTH[3];
          }
          for (const v of bits) {
            const a = v.a + phase * v.w, x = sx + Math.cos(a) * v.r * srx - v.b.s.w / 2, y = sy + Math.sin(a) * v.r * sry - v.b.s.h / 2 + (Math.sin(t * 2.4 + v.ph) > 0.4 ? -1 : 0);
            K.blit(g, v.b.s, x, y, v.b.c);
          }
          // Bamboo noodle strainer basket
          const sa = stir > 0 ? phase * 1.8 : 0;
          const lbx = drag ? drag[0] : (stir > 0 ? sx + Math.cos(sa) * srx * 0.48 : sx + srx * 0.44);
          const lby = drag ? drag[1] : (stir > 0 ? sy + Math.sin(sa) * sry * 0.48 : sy - sry * 0.1);
          X.line(ladL, lbx, lby, lbx + 5, cy - 8, (x, y) => { put(ladL, x, y, hx('#e0be78')); put(ladL, x + 1, y, hx('#9e7c3e')); });
          K.ell(ladL, lbx, lby + 0.5, 2.5, 1.4, hx('#d0ae68'));
          K.commit(g, ladL, ink);
          stamp(d, frontS);
          steam(g, t, { x0: sx - 9, x1: sx + 8, y0: sy - 2, rise: 7, life: 4.2, rate: 3.4 + stir * 2.5, a: 0.62, col: mix(hx('#fff4e8'), LT.key, 0.3), seed: lSeed, drift: -0.35, grow: 3.8 });
        };
      }

      // =====================================================================
      // STANDARD SOUP POT
      // =====================================================================
      const rf = rareOf(g, 'Soup Pot', 'Golden Ladle', 'Kitchen Mouse');
      T(g, 'Soup', soupK); T(g, 'Vessel', vesselK); T(g, 'Weather', weatherK); T(g, 'Kitchen', kitchenK); T(g, 'Side', sideK);
      T(g, 'Rare Find', rf.label);

      const S = SOUPS[soupK], SC = S.c, W = WEATHERS[weatherK], key = hx('#ffcc80'), amb = W.amb, side = 1, ink = hx('#1a1014');
      const V = VESSELS[vesselK];
      const PT = V.r.map((c, i) => i < 2 ? mix(c, amb, 0.18) : i > 2 ? mix(c, key, 0.14) : c);
      const bg = new Uint32Array(n * n), G = { n, d: bg };

      const lampX = lampXStd, wallY = 33;
      const tileTint = hx('#367e72'), cabinTint = hx('#784c2c'), brickTint = hx('#864232');
      for (let y = 0; y < wallY; y++) for (let x = 0; x < n; x++) {
        const l = clamp(1 - Math.hypot(x - lampX, (y - 10) * 1.2) / 30, 0, 1);
        let c = W.wall[clamp(Math.floor(l * 3.2 + X.dith4(x, y) * 0.7), 0, 3)];
        if (kitchenK === 'Subway Tile' && y > 12) c = ((y - 13) % 4 === 3 || (x + ((y >> 2) & 1) * 3) % 6 === 5) ? mix(c, W.wall[0], 0.4) : mix(c, tileTint, 0.34);
        else if (kitchenK === 'Wood Cabin') c = (y % 5 === 0) ? mix(W.wall[0], cabinTint, 0.3) : mix(c, cabinTint, 0.38);
        else if (kitchenK === 'Brick Hearth') c = (y % 4 === 3 || (x + ((y >> 2) & 1) * 4) % 8 === 7) ? W.wall[0] : mix(c, brickTint, 0.38);
        bg[y * n + x] = c;
      }

      const wx0 = wx0Std, wx1 = wx0 + wxWStd, wy0 = 3, wy1 = 23, mx = Math.round((wx0 + wx1) / 2), my = 12;
      const pane = new Uint8Array(n * n), frameC = pal('#8a8070 #c8bca4 #ece2cc');
      const roofH = []; for (let x = 0; x < n; x++) roofH.push(17 + Math.round(K.hash(x >> 2, 9, seed) * 3) + ((x >> 2) % 3 === 0 ? -2 : 0));
      for (let y = wy0 - 1; y <= wy1 + 1; y++) for (let x = wx0 - 1; x <= wx1 + 1; x++) {
        const i = y * n + x, fr = x === wx0 - 1 || x === wx1 + 1 || y === wy0 - 1 || y === wy1 + 1 || x === mx || y === my;
        if (fr) { bg[i] = x === wx1 + 1 || y === wy1 + 1 ? frameC[0] : frameC[1]; continue; }
        pane[i] = 1;
        const v = (y - wy0) / (wy1 - wy0);
        if (y >= roofH[x]) {
          const litWin = (x * 7 + y * 3) % 11 === 0 && y > roofH[x] + 1 && (weatherK === 'Thunderstorm' || weatherK === 'Clear Dusk' || weatherK === 'Snowfall');
          bg[i] = litWin ? W.lit : (y >= roofH[x] + 3 ? W.roofs[0] : W.roofs[1]);
        } else {
          bg[i] = v < 0.3 ? W.sky[0] : v < 0.65 ? W.sky[1] : W.sky[2];
        }
      }
      if (weatherK === 'Clear Dusk') {
        for (let k = 0; k < 6; k++) {
          const stx = wx0 + 1 + Math.floor(K.hash(k, 2, seed) * (wx1 - wx0 - 2)), sty = wy0 + 1 + Math.floor(K.hash(k, 3, seed) * 6);
          if (pane[sty * n + stx]) bg[sty * n + stx] = hx('#fff4d8');
        }
      } else if (weatherK === 'Golden Dawn') {
        K.ell(G, wx0 + 5, wy1 - 7, 3.2, 3.2, (x, y) => pane[y * n + x] ? hx('#fff0b4') : 0);
      } else if (weatherK === 'Snowfall') {
        // Subtle frost in window corners
        for (const [fx, fy] of [[wx0, wy0], [wx0 + 1, wy0], [wx0, wy0 + 1], [wx1, wy0], [wx1 - 1, wy0]]) if (pane[fy * n + fx]) bg[fy * n + fx] = hx('#dce8f4');
      }
      for (let x = wx0 - 2; x <= wx1 + 2; x++) { put(G, x, wy1 + 2, frameC[2]); put(G, x, wy1 + 3, frameC[0]); }
      // Herbs on sill (or hanging garlic/peppers in Wood Cabin)
      const hpX = wx0 + 3;
      rect(G, hpX, wy1 - 1, 4, 3, hx('#b8603a')); rect(G, hpX - 1, wy1 - 2, 6, 1, hx('#d8804a'));
      for (const [ox, oy] of [[0, -4], [2, -6], [3, -3], [1, -2], [-1, -3]]) { rect(G, hpX + ox, wy1 + oy, 2, 2, hx('#3a863a')); put(G, hpX + ox + 1, wy1 + oy, hx('#7ac458')); }
      if (kitchenK === 'Subway Tile') {
        rect(G, wx1 + 4, 10, 12, 1, STEEL[2]);
        for (const ux of [wx1 + 6, wx1 + 10, wx1 + 14]) { rect(G, ux, 11, 1, 5, STEEL[3]); put(G, ux, 16, COPPER[4]); }
      } else if (kitchenK === 'Wood Cabin') {
        for (let k = 0; k < 3; k++) { K.ell(G, wx1 + 5 + k * 3, 12 + (k & 1), 1.5, 2, k === 1 ? hx('#cc3828') : hx('#e8dcc4')); }
      }

      // Pendant lamp
      K.glow(G, lampX, 9, 22, key, 5, weatherK === 'Thunderstorm' || weatherK === 'Clear Dusk' ? 0.34 : 0.22);
      for (let y = 0; y < 5; y++) put(G, lampX, y, hx('#2a2024'));
      const LL = K.layer(n), shadeC = kitchenK === 'Brick Hearth' ? pal('#5a2614 #8c401e #c26430 #ea9452') : pal('#2e5a44 #3a6a52 #4e8a66 #7ab08a');
      for (let y = 4; y < 9; y++) { const hw = 1.5 + (y - 4) * 1.3; for (let x = Math.round(lampX - hw); x < Math.round(lampX + hw); x++) put(LL, x, y, y === 8 ? shadeC[1] : (x - lampX) > hw * 0.2 ? shadeC[3] : (x - lampX) > -hw * 0.5 ? shadeC[2] : shadeC[0]); }
      K.commit(G, LL, ink);
      rect(G, lampX - 3, 9, 7, 1, hx('#fff2c8')); rect(G, lampX - 1, 9, 3, 1, hx('#fffcec'));

      // Hob
      for (let y = wallY; y < n; y++) for (let x = 0; x < n; x++) bg[y * n + x] = y === wallY ? hx('#8a8478') : y === wallY + 1 ? hx('#5a564e') : y >= n - 5 ? (y === n - 5 ? hx('#3a3840') : hx('#26242c')) : hx('#34323a');
      for (let k = 0; k < 4; k++) { const kx = 6 + k * 12 + (k > 1 ? 2 : 0); K.ell(G, kx, n - 2.5, 2.3, 2.1, (x, y, nx, ny) => nx * nx + ny * ny > 0.6 ? hx('#4a4650') : ny < -0.1 ? hx('#c8c2b8') : hx('#8a857c')); put(G, kx, n - 3, hx('#2a2830')); put(G, kx, n - 4, hx('#2a2830')); }

      // Pot with decorative ribs/rivets/bands so the body reads richly crafted
      const cx = cxStd, cy = 20, rx = rxStd, ry = 7, by = 40, sx = cx, sy = cy + 1.2, srx = rx - 2.2, sry = ry - 1.9;
      K.ell(G, cx, by + 1, rx + 2, 3, (x, y, nx, ny) => ny > 0.1 && nx * nx + ny * ny > 0.4 ? (vesselK === 'Cast Iron' ? hx('#3c78f0') : hx('#e85a2a')) : hx('#1e1c22'));
      K.glow(G, cx, by + 2, rx + 4, vesselK === 'Cast Iron' ? hx('#4e8aff') : hx('#ff7a3a'), 3, 0.26);
      const PL = K.layer(n);
      for (let x = cx - rx; x < cx + rx; x++) {
        const nx = (x + 0.5 - cx) / rx; if (Math.abs(nx) > 1) continue;
        const yb = by + 2 * Math.sqrt(1 - nx * nx);
        for (let y = cy; y < yb; y++) {
          const l = nx * side;
          let k = l > 0.7 ? 4 : l > 0.25 ? 3 : l > -0.45 ? 2 : 1;
          if (y > by - 3 && k > 1) k--;
          if (l > 0.42 && l < 0.55 && y < by - 4) k = 5;
          let c = PT[k];
          // Decorative bands / ribs / rivets per vessel
          if (y === cy + 6 || y === cy + 7) c = vesselK === 'Terracotta' ? PT[Math.max(0, k - 1)] : (y === cy + 6 ? V.trim : c);
          if (vesselK === 'Copper Stock' && y === cy + 4 && Math.abs(x - cx) % 4 === 1) c = V.trim;
          if (vesselK === 'Crimson Pot' && (x - cx) % 4 === 0 && y > cy + 7 && y < by - 3) c = PT[Math.max(1, k - 1)];
          put(PL, x, y, c);
        }
      }
      for (const s of [-1, 1]) { const hx0 = s < 0 ? cx - rx - 3 : cx + rx; rect(PL, hx0, cy + 3, 3, 2, s === side ? V.trim : PT[1]); put(PL, hx0 + (s < 0 ? 0 : 2), cy + 5, s === side ? PT[2] : PT[0]); }
      for (let y = cy - ry; y <= cy + ry; y++) for (let x = cx - rx; x < cx + rx; x++) {
        if (!inE(x, y, cx, cy, rx, ry)) continue;
        const nx = (x + 0.5 - cx) / rx, ny = (y + 0.5 - cy) / ry;
        if (!inE(x, y, cx, cy, rx - 1.2, ry - 1)) put(PL, x, y, ny < 0 ? (nx * side > 0 ? PT[5] : PT[4]) : V.trim);
        else put(PL, x, y, mix(PT[1], hx('#e4ded4'), 0.2));
      }
      const potS = grab(n, PL, ink);

      const soup = [];
      for (let y = Math.floor(sy - sry); y <= sy + sry; y++) for (let x = Math.floor(sx - srx); x <= sx + srx; x++) {
        if (x < 0 || y < 0 || x >= n || y >= n || !inE(x, y, sx, sy, srx, sry)) continue;
        const nx = (x + 0.5 - sx) / srx, ny = (y + 0.5 - sy) / sry;
        soup.push(y * n + x, nx, ny, Math.atan2(ny, nx), Math.hypot(nx, ny));
      }

      // Foreground props tailored to Side trait
      const FL = K.layer(n), crust = pal('#4a2410 #7a4018 #b0682a #d89a4a #f4c47a');
      if (sideK === 'Loaf & Bowls' || sideK === 'Baguette & Butter') {
        for (let y = 43; y < 47; y++) for (let x = 0; x < 15; x++) put(FL, x, y, y === 43 ? WOOD[4] : y === 46 ? WOOD[1] : WOOD[2]);
        if (sideK === 'Loaf & Bowls') {
          K.ell(FL, 7, 39.5, 6.5, 4.6, (x, y, nx, ny) => { const l = nx * 0.6 - ny * 0.8; return y > 42 ? 0 : l > 0.55 ? crust[4] : l > 0.05 ? crust[3] : l > -0.5 ? crust[2] : crust[1]; });
          for (const ox of [-3, 0, 3]) { put(FL, 7 + ox, 37, crust[1]); put(FL, 8 + ox, 36, crust[1]); put(FL, 6 + ox, 38, crust[4]); }
        } else {
          // Sliced baguette + yellow butter pat
          K.ell(FL, 4, 40, 4.5, 2.8, (x, y, nx, ny) => y > 42 ? 0 : ny < 0 ? crust[4] : crust[2]);
          K.ell(FL, 10, 41, 2.5, 2.2, (x, y, nx, ny) => nx * nx + ny * ny > 0.55 ? crust[2] : hx('#f6ead0'));
          rect(FL, 11, 41, 3, 2, hx('#ffe270'));
        }
      } else if (sideK === 'Herb Mortar') {
        // Stoneware herb mortar + garlic bulb
        for (let y = 39; y < 46; y++) { const hw = 5 - (y - 39) * 0.3; for (let x = Math.round(7 - hw); x < Math.round(7 + hw); x++) put(FL, x, y, x > 7 ? hx('#9e968c') : hx('#6e6862')); }
        X.line(FL, 7, 39, 11, 34, (x, y) => put(FL, x, y, hx('#c2b8aa')));
        K.ell(FL, 14, 44, 2.2, 2, hx('#f0e6d6'));
      }
      // Stacked ceramic bowls on front right
      const bowlC = pal('#3a3442 #8a8494 #c4bebf #e6e0d6 #f8f2e8'), bandC = vesselK === 'Enamel Blue' ? hx('#d8603a') : hx('#3a6ab4');
      for (let b = 0; b < nBowls; b++) {
        const bcx = 44, top = 44 - b * 3;
        for (let y = top; y < top + 4; y++) { const hw = 6 - (y - top) * 0.9; for (let x = Math.round(bcx - hw); x < Math.round(bcx + hw); x++) { const nx = (x + 0.5 - bcx) / hw; put(FL, x, y, y === top + 1 ? bandC : nx < -0.4 ? bowlC[2] : nx > 0.3 ? bowlC[4] : bowlC[3]); } }
        for (let x = bcx - 6; x < bcx + 6; x++) put(FL, x, top, b === nBowls - 1 ? (x < bcx - 3 || x > bcx + 3 ? bowlC[4] : bowlC[1]) : bowlC[3]);
      }
      const frontS = grab(n, FL, ink);

      const bits = bitSpecs.map(bs => ({ b: BITS[S.bits[bs.k % S.bits.length]], a: bs.a, r: bs.r, w: bs.w, ph: bs.ph }));
      const precipCount = weatherK === 'Thunderstorm' ? 26 : weatherK === 'Snowfall' ? 18 : weatherK === 'Rainy Day' ? 16 : 0;
      const drops = Array.from({ length: precipCount }, (_, k) => ({ x: K.hash(k, 1, seed) * 28, y: K.hash(k, 2, seed) * 34, v: weatherK === 'Snowfall' ? 4 + K.hash(k, 3, seed) * 4 : 16 + K.hash(k, 3, seed) * 6, l: weatherK === 'Snowfall' ? 1 : 3 }));
      const beads = (weatherK === 'Rainy Day' || weatherK === 'Thunderstorm') ? Array.from({ length: 4 }, (_, k) => ({ x: wx0 + 1 + Math.floor(K.hash(k, 5, seed) * (wx1 - wx0 - 2)), y: K.hash(k, 6, seed) * 20, v: 0.7 + K.hash(k, 7, seed) * 0.8 })) : [];
      const rainC = weatherK === 'Snowfall' ? hx('#eef4fc') : mix(W.sky[2], hx('#e0e8f4'), 0.4);
      const ladL = K.layer(n), spec = mix(SC[5], WHITE, 0.4);
      let phase = 0, lastT = null, stirT = -99, flashT = -99, evId = 0;
      const splashes = [];

      return (t) => {
        const dt = lastT === null ? 0 : clamp(t - lastT, 0, 0.5); lastT = t;
        for (const tp of g.input.taps()) {
          const tx = (flip ? 1 - tp.x : tp.x) * n, ty = tp.y * n;
          evId++;
          if (tx >= wx0 - 1 && tx <= wx1 + 1 && ty >= wy0 - 1 && ty <= wy1 + 1) {
            flashT = t; // window tap triggers weather flash / fresh gust
          } else {
            stirT = t;
            const px = clamp(tx, sx - srx + 2, sx + srx - 2), py = clamp(ty, sy - sry + 1, sy + sry - 1);
            splashes.push({ x: px, y: py, t0: t });
            if (bits.length < 15) {
              const bk = S.bits[evId % S.bits.length];
              bits.push({ b: BITS[bk], a: Math.atan2(py - sy, px - sx), r: clamp(Math.hypot((px - sx) / srx, (py - sy) / sry), 0.16, 0.74), w: 0.28, ph: t });
            }
          }
        }
        const drag = (g.input.down && g.input.inside) ? [clamp((flip ? 1 - g.input.x : g.input.x) * n, sx - srx * 0.72, sx + srx * 0.72), clamp(g.input.y * n, sy - sry * 0.72, sy + sry * 0.72)] : null;
        const stir = drag ? 1 : clamp(1 - (t - stirT) / 3.4, 0, 1), boost = 1 + 3.4 * ease(stir);
        phase += dt * boost;

        d.set(bg);
        // Subtle periodic thunderstorm flash (or window tap flash)
        const autoFlash = weatherK === 'Thunderstorm' && ((t % 6.5) > 6.25);
        const manualFlash = (t - flashT) >= 0 && (t - flashT) < 0.45;
        if (autoFlash || manualFlash) {
          for (let y = wy0; y < wy1; y++) for (let x = wx0; x < wx1; x++) {
            const i = y * n + x;
            if (pane[i]) d[i] = mix(d[i], hx('#e8f2ff'), manualFlash ? 0.5 : 0.35);
          }
        }
        // Rain or Snow in window
        for (const r of drops) {
          if (weatherK === 'Snowfall') {
            const y0 = wy0 + ((r.y + t * r.v) % (wy1 - wy0)), x0 = wx0 + ((r.x + Math.sin(t * 2 + r.y) * 2) % (wx1 - wx0) + (wx1 - wx0)) % (wx1 - wx0);
            const i = Math.round(y0) * n + Math.round(x0);
            if (i >= 0 && i < n * n && pane[i]) d[i] = rainC;
          } else {
            const y0 = ((r.y + t * r.v) % 36) - 8 + wy0, x0 = wx0 + ((r.x - y0 * 0.35) % 28 + 28) % 28;
            for (let q = 0; q < r.l; q++) { const x = Math.round(x0 - q * 0.35), y = Math.round(y0 - q); if (x >= 0 && y >= 0 && x < n && y < n && pane[y * n + x]) d[y * n + x] = rainC; }
          }
        }
        for (const b of beads) {
          const y = Math.round(wy0 + ((b.y + t * b.v) % 20));
          for (const [ox, oy, c] of [[0, 0, rainC], [1, 0, mix(rainC, WHITE, 0.4)], [0, 1, W.sky[0]]]) { const i = (y + oy) * n + b.x + ox; if (i >= 0 && i < n * n && pane[i]) d[i] = c; }
        }

        stamp(d, potS);
        // Soup surface
        for (let k = 0; k < soup.length; k += 5) {
          const i = soup[k], nx = soup[k + 1], ny = soup[k + 2], a = soup[k + 3], r = soup[k + 4];
          let c = nx * side > 0.1 ? 3 : 2;
          if (r > 0.86 || (ny < -0.6 && r > 0.62)) c = 1;
          else {
            const sw = Math.sin(a * 2 - phase * 1.2 + r * 5);
            if (sw > 0.8) c++;
            const ld = Math.hypot(nx * side - 0.42, (ny + 0.2) * 1.4);
            if (ld < 0.22) c = 5; else if (ld < 0.36) c = Math.max(c, 4);
          }
          d[i] = c === 5 && ((i + Math.floor(t * 3)) % 5 === 0) ? spec : SC[c];
        }
        // Tap garnish splash rings
        for (let s = splashes.length - 1; s >= 0; s--) {
          const sp = splashes[s], age = t - sp.t0; if (age > 1.2) { splashes.splice(s, 1); continue; }
          const rr = 1.2 + age * 7;
          K.ell(g, sp.x, sp.y, rr, rr * 0.55, (x, y, nx, ny) => nx * nx + ny * ny > 0.6 && inE(x, y, sx, sy, srx, sry) ? SC[5] : 0);
        }
        // Simmering bubbles
        const rate = 3.5 + stir * 2, life = 1.2, kb = Math.floor(t * rate);
        for (let k = kb - 5; k <= kb; k++) {
          const age = t - k / rate; if (age < 0 || age > life) continue;
          const a = K.hash(k, 3, seed) * TAU, rr = Math.sqrt(K.hash(k, 4, seed)) * 0.75, x = sx + Math.cos(a) * rr * srx, y = sy + Math.sin(a) * rr * sry;
          if (age < life * 0.75) { const s = 0.8 + age; K.ell(g, x, y, s, s * 0.7, (xx, yy, nx, ny) => ny < -0.1 ? SC[4] : SC[3]); put(g, x + s * 0.4, y - s * 0.4, SC[5]); }
          else for (const [ox, oy] of [[-2, 0], [2, 0], [0, -1], [-1, 1], [1, 1]]) put(g, x + ox, y + oy, SC[4]);
        }
        // Floating chunky vegetables / noodles
        for (const v of bits) {
          const a = v.a + phase * v.w, x = sx + Math.cos(a) * v.r * srx - v.b.s.w / 2, bob = Math.sin(t * 2.3 + v.ph) > 0.4 ? -1 : 0, y = sy + Math.sin(a) * v.r * sry - v.b.s.h / 2 + bob;
          K.blit(g, v.b.s, x, y, v.b.c);
          if (bob) for (let q = 0; q < v.b.s.w; q++) put(g, x + q, y + v.b.s.h + 1, SC[4]);
        }
        // Ladle: dragged directly by pointer or stirred on tap
        const sa = stir > 0 ? (t - stirT) * 3.2 : 0;
        const lbx = drag ? drag[0] : (stir > 0 ? sx + Math.cos(sa) * srx * 0.5 : sx + srx * 0.45);
        const lby = drag ? drag[1] : (stir > 0 ? sy + Math.sin(sa) * sry * 0.5 : sy - sry * 0.1);
        const hx1 = lbx + 5 + (stir > 0 && !drag ? Math.cos(sa) * 2 : 0), hy1 = cy - 7;
        X.line(ladL, lbx, lby, hx1, hy1, (x, y) => { put(ladL, x, y, STEEL[3]); put(ladL, x + 1, y, STEEL[1]); });
        put(ladL, hx1 - 1, hy1 - 1, STEEL[3]); put(ladL, hx1 - 1, hy1, STEEL[2]); put(ladL, hx1 - 2, hy1 + 1, STEEL[2]);
        K.ell(ladL, lbx, lby + 0.5, 2.4, 1.3, (x, y, nx, ny) => ny < 0 ? SC[2] : STEEL[2]);
        K.commit(g, ladL, ink);

        stamp(d, frontS);
        // Rare Sleeping Cat curled warmly beside the hob on the left!
        if (sideK === 'Sleeping Cat') {
          const br = Math.sin(t * 2) > 0.3 ? -1 : 0;
          K.ell(g, 7, 42 + br * 0.4, 5.2, 3.2, (x, y, nx, ny) => ny < -0.2 ? hx('#e69850') : hx('#c06e30'));
          K.ell(g, 11, 41, 2.2, 2, hx('#e69850'));
          put(g, 10, 39, hx('#c06e30')); put(g, 12, 39, hx('#c06e30'));
          put(g, 11, 41, hx('#2a1810'));
        }
        steam(g, t, { x0: sx - srx * 0.7, x1: sx + srx * 0.5, y0: sy - 1, rise: 6, life: 4.5, rate: 3 + stir * 3, a: 0.58, col: mix(hx('#f4eee6'), key, 0.22), seed, drift: -0.45, grow: 3.6 });

        // ---- Rare Find visual art (Soup Pot)
        if (rf.tier === 1) {
          // Rare · Golden Ladle: gleaming heirloom gold soup ladle & shimmering golden herb motes in the steam!
          const ldx = Math.round(sx + Math.cos(t * 1.4) * 3.5), ldy = Math.round(sy - 1);
          X.line(g, ldx, ldy, ldx + 7, ldy - 10, hx('#f4c434'));
          X.line(g, ldx + 1, ldy, ldx + 8, ldy - 10, hx('#c89218'));
          put(g, ldx + 7, ldy - 10, hx('#fff8c4'));
          for (let q = 0; q < 4; q++) {
            const ph = (t * 0.65 + q * 0.25) % 1;
            put(g, Math.round(sx - 5 + q * 3.5 + Math.sin(t * 3.5 + q) * 1.5), Math.round(sy - 2 - ph * 13), ph < 0.5 ? hx('#fffbe0') : hx('#ffd64c'));
          }
        } else if (rf.tier === 2) {
          // Secret · Kitchen Mouse: tiny brown mouse in a miniature white chef toque peeking beside the hob!
          const mx = 42, my = 44, sniff = Math.sin(t * 6) > 0.5 ? 1 : 0;
          K.ell(g, mx, my, 2.8, 2.2, hx('#8c6244'));
          K.ell(g, mx - 2.2, my - 1.2, 1.9, 1.7, hx('#a87c58'));
          put(g, mx - 3, my - 3, hx('#e8a4a8')); put(g, mx - 1, my - 3, hx('#e8a4a8'));
          // Tiny chef hat!
          rect(g, mx - 3, my - 5, 3, 2, hx('#f6f4ee')); put(g, mx - 2, my - 6, hx('#ffffff'));
          put(g, mx - 4, my - 1 - sniff, hx('#f498a4')); put(g, mx - 3, my - 2, hx('#181216'));
          X.line(g, mx + 2, my + 1, mx + 5, my - 1 + sniff, hx('#d89aa2'));
        }
        if (flip) mirror(g);
      };
    },
  });

  // =========================================================================================================
  // 3. FRIED EGGS
  // Light: warm kitchen overhead-left key lays a broad sheen across the dark pan and lights one glossy shoulder
  // of every yolk; the worktop and pan wall sit in cool slate ambient so the crisp white skirts and yolks pop.
  // =========================================================================================================
  const PANS = {
    'Cast Iron': pal('#10121a #1a1c28 #262a38 #363c4c #525a6c #848ca0'),
    'Square Griddle': pal('#12141c #1c202c #282e3c #384052 #545e74 #8894ac'),
    'Copper Skillet': pal('#1a1210 #2a1e1a #382a24 #4a3a32 #e8964e #ffd0a0'),
    'Enamel Dutch': pal('#101422 #1c2236 #28324c #384668 #5a6c94 #94a8ce'),
    'Camp Skillet': pal('#141216 #201c22 #2e2830 #403842 #5c525e #8c8290'),
  };
  const RIMS = {
    'Cast Iron': null,
    'Square Griddle': null,
    'Copper Skillet': pal('#5a2010 #8e3c1a #c2622c #e8964e #ffd8a4'),
    'Enamel Dutch': pal('#5a1016 #941e26 #ca3834 #ee6c56 #ffb89e'),
    'Camp Skillet': pal('#261e20 #3c3234 #544648 #746262 #9c8a88'),
  };
  const YOLKS = {
    Golden: pal('#a8500a #e08a14 #ffb428 #ffd86a #fff4c8'),
    'Deep Amber': pal('#982e06 #d65a0c #ff8a1e #ffbc5a #ffeacc'),
    'Pale Gold': pal('#a8700a #e0a81a #ffd23a #ffe88a #fffae0'),
    'Farm Speckled': pal('#8c2606 #ca4a08 #f67614 #ffb248 #ffe8bc'),
  };
  const TOPS = {
    'Oak Counter': pal('#3a2212 #5e3a20 #82542e #a2703e'),
    'Checker Diner': pal('#242630 #bab4a6 #383c48 #cbc4b6'),
    'Blue Slate': pal('#181e28 #242c38 #323c4a #445060'),
    'Stove Burner': pal('#16161e #22242e #30323e #444858'),
    'Picnic Gingham': pal('#6a1e22 #a43236 #c88882 #d6c8b8'),
  };

  // Fast 2-pass Chamfer distance transform for crisp egg edge distance (50x faster than O(n^4) scan)
  function buildEggCells(lobes, yx, yy, id, seed, shapeMode) {
    const W = 23, H = 21, ox0 = -11, oy0 = -10;
    const grid = new Uint8Array(W * H);
    const dist = new Float32Array(W * H);
    const inside = (dx, dy) => {
      if (shapeMode === 'flower') {
        const r = Math.hypot(dx + 0.5, dy + 0.5), a = Math.atan2(dy + 0.5, dx + 0.5);
        return r <= 5.6 + Math.cos(a * 5) * 1.4;
      }
      for (let i = 0; i < lobes.length; i++) {
        const [lx, ly, r] = lobes[i];
        const u = dx + 0.5 - lx, v = (dy + 0.5 - ly) / 0.9;
        if (u * u + v * v <= r * r) return true;
      }
      return false;
    };
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const idx = y * W + x;
      if (inside(x + ox0, y + oy0)) { grid[idx] = 1; dist[idx] = 9; } else dist[idx] = 0;
    }
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
      const i = y * W + x; if (!grid[i]) continue;
      let m = dist[i];
      const a = dist[i - 1] + 1, b = dist[i - W] + 1, c = dist[i - W - 1] + 1.41, dd = dist[i - W + 1] + 1.41;
      if (a < m) m = a; if (b < m) m = b; if (c < m) m = c; if (dd < m) m = dd;
      dist[i] = m;
    }
    for (let y = H - 2; y >= 1; y--) for (let x = W - 2; x >= 1; x--) {
      const i = y * W + x; if (!grid[i]) continue;
      let m = dist[i];
      const a = dist[i + 1] + 1, b = dist[i + W] + 1, c = dist[i + W + 1] + 1.41, dd = dist[i + W - 1] + 1.41;
      if (a < m) m = a; if (b < m) m = b; if (c < m) m = c; if (dd < m) m = dd;
      dist[i] = m;
    }
    const cells = [];
    let maxD = 1;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x; if (!grid[i]) continue;
      const dx = x + ox0, dy = y + oy0, d0 = Math.hypot(dx, dy);
      if (d0 > maxD) maxD = d0;
      cells.push({ dx, dy, e: Math.max(0.2, dist[i] - 0.5), dist: d0, yd: Math.hypot(dx + 0.5 - yx, dy + 0.5 - yy), hs: K.hash(dx, dy, id * 7 + seed), lit: (dx + dy) < -3 });
    }
    return { cells, maxD };
  }

  add({
    name: 'Fried Eggs', countTraits: ["Cook","Worktop","Eggs","Rare Find"], seed: 0, sizes: [50], fps: 12,
    interactive: 'Tap the pan to crack a fresh egg; tap a yolk to jiggle & sizzle it; hold & drag to slide eggs & sizzle butter with the spatula.',
    recipe: 'A frying pan close up from above — cast iron, square griddle, copper skillet, enamel Dutch oven, or camp iron. Eggs crack in, set glossy white from the edges, crisp golden and lacy, with optional double yolks, sizzling bacon, or herbs. Tap to crack or poke yolks; drag the spatula to sizzle butter.',
    make(R, U, g) {
      const { n, d } = g;
      const leg = legOf(g, 'Fried Eggs', ['Cosmic Skillet', 'Colony Griddle', 'Ember Forge']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');

      // Standard draws always consumed first
      R(); R();
      const panK = choose(g, R, 'Cast Iron', [['Cast Iron', 32], ['Square Griddle', 22], ['Copper Skillet', 20], ['Enamel Dutch', 16], ['Camp Skillet', 10]]);
      const cookK = choose(g, R, 'Sunny Side', [['Sunny Side', 38], ['Bacon & Eggs', 22], ['Double Yolk', 18], ['Herb & Chili', 14], ['Tomato & Sage', 8]]);
      const topK = choose(g, R, 'Oak Counter', [['Oak Counter', 34], ['Checker Diner', 24], ['Blue Slate', 20], ['Stove Burner', 14], ['Picnic Gingham', 8]]);
      const yolkK = choose(g, R, 'Golden', [['Golden', 40], ['Deep Amber', 30], ['Pale Gold', 20], ['Farm Speckled', 10]]);
      const countK = choose(g, R, 'Three', [['Three', 50], ['Four', 30], ['Two Big', 20]]);
      const max = countK === 'Four' ? 4 : countK === 'Two Big' ? 2 : 3;
      const flip = g.home ? false : R.bool(0.45), seed = R.int(1, 999);
      const spotOffs = Array.from({ length: 6 }, () => [R.range(-2, 2), R.range(-2, 2)]);
      const preT = g.home ? [-14, -6, 1.6] : [-R.range(8, 16), -R.range(2, 6), R.range(0.5, 2.5)];

      // =====================================================================
      // LEGENDARY 0: COSMIC SKILLET (Orbital Astrolabe & Solar-System Eggs)
      // =====================================================================
      if (leg && leg.id === 0) {
        const LR = leg.R; LR(); LR();
        const nebK = wpick(LR, [['Solar Gold', 38], ['Rose Supernova', 32], ['Astral Cyan', 30]]);
        const ringK = wpick(LR, [['Brass Astrolabe', 54], ['Obsidian Eclipse', 46]]);
        const orbK = wpick(LR, [['Ringed Yolks', 52], ['Twin Moons', 48]]);
        const lSeed = LR.int(1, 999);
        T(g, 'Nebula', nebK); T(g, 'Bezel', ringK); T(g, 'Orbit', orbK); T(g, 'Systems', countK);

        const NEB = {
          'Solar Gold': { sp: pal('#080a1c #101432 #1a204a #282e66'), wh: pal('#344c88 #6484c4 #a6c4f2 #e8f2ff'), sun: pal('#b04808 #e88414 #ffb832 #ffe27c #fffce0'), acc: hx('#ffd870') },
          'Rose Supernova': { sp: pal('#14081e #241034 #38184c #522468'), wh: pal('#6a346c #a8568e #e494bc #ffe0f0'), sun: pal('#a02014 #dc4e1c #ff8834 #ffc874 #fff4d0'), acc: hx('#ff94c8') },
          'Astral Cyan': { sp: pal('#060c1a #0c1830 #14264a #1e3866'), wh: pal('#1e5c82 #3e96ba #88d4ec #e0faff'), sun: pal('#b46810 #e8a028 #ffd458 #fff09c #ffffff'), acc: hx('#6ce0ff') },
        }[nebK];
        const ink = hx('#0c0a18'), brass = pal('#38240c #6e4a18 #a8782c #dfb054 #ffe89a');
        const cx = 24, cy = 26, rx = 23, ry = 21.5, frx = rx - 2.8, fry = ry - 3, fcy = cy + 1;
        const bg = new Uint32Array(n * n), G = { n, d: bg };

        // Deep space starfield + nebula clouds
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          const d0 = Math.hypot((x - 25) / 28, (y - 25) / 28);
          let c = d0 < 0.5 ? NEB.sp[2] : d0 < 0.85 ? NEB.sp[1] : NEB.sp[0];
          if (K.hash(x, y, lSeed) < 0.03) c = hx('#e4ecff');
          bg[y * n + x] = c;
        }
        // Crescent moon cradling star-seeds in top-left corner
        K.ell(G, 4, 4, 4.5, 4.5, (x, y, nx, ny) => ((nx - 0.35) ** 2 + (ny + 0.1) ** 2 < 0.55) ? 0 : hx('#ffe8a0'));
        put(G, 6, 4, WHITE); put(G, 8, 2, NEB.acc);

        // Astrolabe skillet bezel + celestial degree ticks
        const PL = K.layer(n);
        X.line(PL, cx + rx - 3, cy + 8, n + 5, n + 1, (x, y) => { for (let q = -2; q <= 2; q++) put(PL, x + q, y - q, ringK === 'Brass Astrolabe' ? brass[q === -2 ? 4 : 2] : hx('#2a2840')); });
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          if (!inE(x, y, cx, cy, rx, ry)) continue;
          const nx = (x + 0.5 - cx) / rx, ny = (y + 0.5 - cy) / ry;
          if (!inE(x, y, cx, cy, rx - 1.8, ry - 1.8)) {
            const ang = Math.atan2(ny, nx), tick = Math.abs((ang * 12 / Math.PI) % 1) < 0.14;
            put(PL, x, y, ringK === 'Brass Astrolabe' ? (tick ? brass[4] : nx + ny < 0 ? brass[3] : brass[1]) : (tick ? NEB.acc : hx('#1a182c')));
          } else if (!inE(x, y, cx, fcy, frx, fry)) {
            put(PL, x, y, NEB.sp[3]);
          } else {
            const r = Math.hypot((x + 0.5 - cx) / frx, (y + 0.5 - fcy) / fry);
            const grid = Math.abs(r - 0.5) < 0.03 || Math.abs(x - cx) === 0 || Math.abs(y - fcy) === 0;
            put(PL, x, y, grid ? NEB.sp[2] : (K.hash(x, y, lSeed + 4) < 0.035 ? hx('#ccd8ff') : NEB.sp[0]));
          }
        }
        K.commit(G, PL, ink);

        const makeSys = (id, x, y, t0) => {
          const h = j => K.hash(id, j, lSeed);
          const lobes = [[0, 0, 5.8 + h(1) * 0.8]];
          for (let j = 0; j < 3; j++) { const a = h(2 + j) * TAU, dd = 2.6 + h(5 + j) * 2.2; lobes.push([Math.cos(a) * dd, Math.sin(a) * dd * 0.9, 3.4 + h(8 + j) * 1.6]); }
          const yx = (h(12) - 0.5) * 2, yy = (h(13) - 0.5) * 1.8;
          const { cells, maxD } = buildEggCells(lobes, yx, yy, id, lSeed);
          return { id, x, y, t0, cells, maxD, yx, yy, ph: h(14) * TAU, ox: 0, oy: 0, pokeT: -9 };
        };
        const spots = [[cx - 8, fcy - 6], [cx + 8, fcy - 5], [cx, fcy + 7], [cx - 8, fcy + 5]];
        let eggs = [], nid = 1, next = 5, rem = null, evId = 0;
        const crack = (t, x, y) => { const id = nid++; eggs.push(makeSys(id, Math.round(x), Math.round(y), t)); };
        for (let k = 0; k < Math.min(3, max); k++) crack(preT[k], spots[k][0], spots[k][1]);
        const SL = K.layer(n), restX = cx + 12, restY = 3;
        const trail = [];

        return (t) => {
          for (const tp of g.input.taps()) {
            const x = clamp(tp.x * n, cx - frx + 6, cx + frx - 6), y = clamp(tp.y * n, fcy - fry + 6, fcy + fry - 6);
            evId++;
            const hit = eggs.find(e => Math.hypot(x - (e.x + e.yx), y - (e.y + e.yy)) < 5.5);
            if (hit) hit.pokeT = t;
            else crack(t, x, y);
          }
          const drag = (g.input.down && g.input.inside) ? [g.input.x * n, g.input.y * n] : null;
          if (drag) {
            trail.push({ x: drag[0], y: drag[1], t0: t });
            for (const e of eggs) {
              const dx = e.x - drag[0], dy = e.y - drag[1], dd = Math.hypot(dx, dy);
              if (dd < 11 && dd > 0.5) { e.x = clamp(e.x + dx / dd * 0.6, cx - frx + 6, cx + frx - 6); e.y = clamp(e.y + dy / dd * 0.6, fcy - fry + 6, fcy + fry - 6); }
            }
          }
          if (t >= next) { const s = spots[nid % spots.length]; crack(t, s[0], s[1]); next = t + 6.5; }
          if (!rem && eggs.length > max) rem = { e: eggs[0], t0: t };
          let sbx = drag ? drag[0] - 4 : restX, sby = drag ? drag[1] - 3 : restY, slideX = 0;
          if (rem && !drag) {
            const u = t - rem.t0, e = rem.e, tx = e.x - 2, ty = e.y - 3;
            if (u < 1) { const k = ease(u); sbx = restX + (tx - restX) * k; sby = restY + (ty - restY) * k; }
            else if (u < 2.2) { slideX = ease((u - 1) / 1.2) * 38; sbx = tx + slideX; sby = ty - 1; e.ox = slideX; }
            else { eggs = eggs.filter(o => o !== e); rem = null; }
          }

          d.set(bg);
          for (const e of eggs) {
            const te = t - e.t0; if (te < 0.35) continue;
            const ox = Math.round(e.x + e.ox), oy = Math.round(e.y + e.oy), s = ease((te - 0.35) / 0.7);
            const poke = clamp(1 - (t - e.pokeT) / 1.2, 0, 1);
            // Swirling nebula spiral "white"
            for (const c of e.cells) {
              if (c.dist > s * e.maxD + 0.5) continue;
              const x = ox + c.dx, y = oy + c.dy; if (x < 0 || y < 0 || x >= n || y >= n) continue;
              const ang = Math.atan2(c.dy - e.yy, c.dx - e.yx), sw = Math.sin(ang * 2 - t * 1.4 + c.yd * 0.65);
              d[y * n + x] = c.yd < 4.4 ? NEB.wh[3] : sw > 0.35 ? NEB.wh[2] : c.e < 1.2 ? NEB.wh[0] : NEB.wh[1];
            }
            // Blazing miniature star "yolk"
            const wob = Math.sin(t * 4 + e.ph) * 0.2 + Math.sin((t - e.pokeT) * 18) * poke * 1.2;
            const yxx = ox + e.yx, yyy = oy + e.yy, yr = 3.5 + wob * 0.35, yh = 3.2 - wob * 0.3;
            if (orbK === 'Ringed Yolks') {
              K.ell(g, yxx, yyy, yr + 2.4, 1.5, (x, y, nx, ny) => nx * nx + ny * ny > 0.62 && ny < 0.2 ? NEB.acc : 0);
            }
            K.ell(g, yxx, yyy, yr, yh, (x, y, nx, ny) => { const r = Math.hypot(nx, ny); return r < 0.38 ? NEB.sun[4] : r < 0.68 ? NEB.sun[3] : r < 0.88 ? NEB.sun[2] : NEB.sun[1]; });
            if (orbK === 'Ringed Yolks') {
              K.ell(g, yxx, yyy, yr + 2.4, 1.5, (x, y, nx, ny) => nx * nx + ny * ny > 0.62 && ny >= 0.2 ? WHITE : 0);
            } else {
              for (let m = 0; m < 2; m++) {
                const ma = t * (2.2 + m) + e.ph + m * Math.PI;
                put(g, yxx + Math.cos(ma) * 5.2, yyy + Math.sin(ma) * 4.2, m === 0 ? WHITE : NEB.acc);
              }
            }
            if (poke > 0.1) {
              const rr = 2 + (1 - poke) * 10;
              K.ell(g, yxx, yyy, rr, rr, (x, y, nx, ny) => nx * nx + ny * ny > 0.72 ? WHITE : 0);
            }
          }
          // Stardust drag trail
          for (let k = trail.length - 1; k >= 0; k--) {
            const tr = trail[k], age = t - tr.t0; if (age > 1.2) { trail.splice(k, 1); continue; }
            put(g, tr.x, tr.y, age < 0.5 ? WHITE : NEB.acc);
          }
          // Celestial brass scoop spatula
          X.line(SL, sbx + 7, sby + 1, sbx + 17, sby - 10, (x, y) => { put(SL, x, y, brass[3]); put(SL, x + 1, y, brass[1]); });
          for (let r = 0; r < 6; r++) for (let q = 0; q < 8; q++) put(SL, sbx + q, sby + r, (r === 2 || r === 4) && q === 4 ? NEB.sp[0] : brass[r === 0 ? 4 : 3]);
          K.commit(g, SL, ink);
        };
      }

      // =====================================================================
      // LEGENDARY 1: COLONY GRIDDLE (Futuristic Exo-Planet Colony Dome)
      // =====================================================================
      if (leg && leg.id === 1) {
        const LR = leg.R; LR(); LR();
        const worldK = wpick(LR, [['Crimson Sunset', 38], ['Amber Desert', 34], ['Violet Horizon', 28]]);
        const hullK = wpick(LR, [['Titanium White', 54], ['Stealth Graphite', 46]]);
        const synthK = wpick(LR, [['Holo-Grid Eggs', 52], ['Solar-Core Eggs', 48]]);
        const lFlip = LR.bool(0.45);
        const lSeed = LR.int(1, 999);
        T(g, 'Exo-World', worldK); T(g, 'Hardware', hullK); T(g, 'Synthesis', synthK); T(g, 'Pods', countK);

        const WRLD = {
          'Crimson Sunset': {
            sky: pal('#100c26 #3a1642 #8c2c4c #e2604c #ffb464'),
            m1: pal('#8a384c #d87a78 #ffcca8'), m2: pal('#788ec4 #c8e0ff'),
            ridge: hx('#1e0e28'), cond: hx('#3ee6ff'), condHi: hx('#ccfaff'),
          },
          'Amber Desert': {
            sky: pal('#0c182a #203852 #78564e #d88e46 #ffe08a'),
            m1: pal('#34707c #6ec4c8 #ccf8f4'), m2: pal('#d8a052 #fff0b8'),
            ridge: hx('#241a20'), cond: hx('#44f4c8'), condHi: hx('#d4fff2'),
          },
          'Violet Horizon': {
            sky: pal('#0d0a24 #2c1854 #6e2e88 #c658a4 #ffb8d8'),
            m1: pal('#506ca8 #94b8f0 #e4f2ff'), m2: pal('#c8822c #ffe288'),
            ridge: hx('#1a0e30'), cond: hx('#ffbe38'), condHi: hx('#fff4b8'),
          },
        }[worldK];
        const HULL = hullK === 'Titanium White'
          ? pal('#2c3448 #58647c #929eb4 #cbd4e4 #f2f6fc')
          : pal('#0e121e #1a2032 #2a344e #465476 #7c8eb4');
        const ink = hx('#0a0c18');
        const Y = synthK === 'Solar-Core Eggs' ? YOLKS['Deep Amber'] : YOLKS.Golden;
        const W = pal('#7e8ea4 #bcc8d8 #e8f0fa #ffffff');
        const bg = new Uint32Array(n * n), G = { n, d: bg };

        // Top panoramic curved exo-planet colony dome viewport (y = 0..14)
        for (let y = 0; y < 15; y++) for (let x = 0; x < n; x++) {
          const v = y / 14;
          const dth = X.dith4(x, y) * 0.14;
          const k = clamp(Math.floor((v + dth) * 4.5), 0, 4);
          bg[y * n + x] = WRLD.sky[k];
        }
        // Subtle stars in upper alien zenith
        for (let k = 0; k < 12; k++) {
          const sx0 = Math.floor(K.hash(k, 1, lSeed) * n), sy0 = Math.floor(K.hash(k, 2, lSeed) * 6);
          bg[sy0 * n + sx0] = hx('#eef4ff');
        }
        // Twin alien moons in exo-dome sky (large ringed primary + smaller companion)
        K.ell(G, 11, 5.5, 6.2, 1.4, (x, y, nx, ny) => nx * nx + ny * ny > 0.65 && ny < 0.2 ? WRLD.m1[1] : 0);
        K.ell(G, 11, 5.5, 3.4, 3.4, (x, y, nx, ny) => nx + ny < -0.35 ? WRLD.m1[2] : nx + ny < 0.3 ? WRLD.m1[1] : WRLD.m1[0]);
        K.ell(G, 11, 5.5, 6.2, 1.4, (x, y, nx, ny) => nx * nx + ny * ny > 0.65 && ny >= 0.2 ? WRLD.m1[2] : 0);
        K.ell(G, 39, 4.5, 2.0, 2.0, (x, y, nx, ny) => nx + ny < -0.2 ? WRLD.m2[1] : WRLD.m2[0]);
        // Distant alien mesa / crater ridge silhouette along dome horizon
        for (let x = 0; x < n; x++) {
          const rh = 12 + Math.round(Math.sin(x * 0.22 + lSeed) * 1.1 + Math.cos(x * 0.45) * 0.8);
          for (let y = rh; y < 15; y++) bg[y * n + x] = y === rh ? mix(WRLD.ridge, WRLD.sky[4], 0.4) : WRLD.ridge;
        }
        // Curved geodesic colony dome canopy struts framing the alien viewport
        for (const sx0 of [4, 24, 45]) {
          for (let y = 0; y < 14; y++) {
            const ox = sx0 === 24 ? 0 : (sx0 < 24 ? -Math.round((14 - y) * 0.25) : Math.round((14 - y) * 0.25));
            const xx = clamp(sx0 + ox, 0, n - 1);
            bg[y * n + xx] = HULL[1];
            if (xx + 1 < n) bg[y * n + xx + 1] = HULL[3];
          }
        }
        // Sleek colony galley bulkhead deck (y = 14..49)
        for (let y = 14; y < n; y++) for (let x = 0; x < n; x++) {
          let c = y === 14 ? HULL[4] : y === 15 ? HULL[2] : (x < 6 || x > n - 7 || y > n - 6) ? HULL[1] : HULL[0];
          if (y > 16 && ((x === 3 || x === n - 4) || (y === 47 && x > 6 && x < n - 7))) c = HULL[2];
          bg[y * n + x] = c;
        }
        // Glowing energy conduits feeding the central colony griddle from deck ports
        for (const cy0 of [23, 36]) {
          for (let x = 0; x < 6; x++) bg[cy0 * n + x] = WRLD.cond;
          for (let x = n - 6; x < n; x++) bg[cy0 * n + x] = WRLD.cond;
        }
        for (let x = 8; x < 42; x++) bg[16 * n + x] = (x % 7 === 0) ? WRLD.condHi : WRLD.cond;

        // Octagonal-rounded anti-grav colony induction griddle
        const cx = 24, cy = 31.5, rx = 20.5, ry = 16.5, frx = rx - 2.6, fry = ry - 2.4;
        const inGrid = (x, y, rxx, ryy) => {
          const ux = Math.abs(x + 0.5 - cx) / rxx, uy = Math.abs(y + 0.5 - cy) / ryy;
          return ux <= 1 && uy <= 1 && (ux + uy) <= 1.62;
        };
        const PL = K.layer(n);
        for (let y = 14; y < n; y++) for (let x = 0; x < n; x++) {
          if (!inGrid(x, y, rx, ry)) continue;
          const nx = (x + 0.5 - cx) / rx, ny = (y + 0.5 - cy) / ry;
          if (!inGrid(x, y, rx - 1.7, ry - 1.6)) {
            const node = Math.abs(nx) < 0.14 || Math.abs(ny) < 0.16;
            put(PL, x, y, node ? WRLD.cond : (nx + ny < -0.2 ? HULL[4] : nx + ny < 0.5 ? HULL[3] : HULL[2]));
          } else if (!inGrid(x, y, frx, fry)) {
            put(PL, x, y, HULL[1]);
          } else {
            // Recessed dark hex/circuit induction surface
            const hxG = ((x + y) % 6 === 0 || (x - y + 50) % 6 === 0);
            const r = Math.hypot((x + 0.5 - cx) / frx, (y + 0.5 - cy) / fry);
            put(PL, x, y, hxG ? hx('#17223a') : r < 0.55 ? hx('#0d1528') : hx('#090f1e'));
          }
        }
        // Bottom bezel glowing telemetry status bar
        rect(PL, cx - 6, 47, 12, 1, WRLD.cond);
        rect(PL, cx - 2, 47, 4, 1, WRLD.condHi);
        K.commit(G, PL, ink);

        const makeColonyEgg = (id, x, y, t0) => {
          const h = j => K.hash(id, j, lSeed);
          const lobes = [[0, 0, 5.2 + h(1) * 0.6]];
          for (let j = 0; j < 3; j++) { const a = h(2 + j) * TAU, dd = 2.4 + h(5 + j) * 1.8; lobes.push([Math.cos(a) * dd, Math.sin(a) * dd * 0.85, 3.0 + h(8 + j) * 1.3]); }
          const yx = (h(12) - 0.5) * 1.8, yy = (h(13) - 0.5) * 1.5;
          const { cells, maxD } = buildEggCells(lobes, yx, yy, id, lSeed);
          return { id, x, y, t0, cells, maxD, yx, yy, ph: h(14) * TAU, ox: 0, oy: 0, pokeT: -9 };
        };
        const spots = [[cx - 8, cy - 4], [cx + 8, cy - 3], [cx, cy + 5], [cx - 8, cy + 4]];
        let eggs = [], nid = 1, next = 5.5, rem = null, evId = 0;
        const crack = (t, x, y) => { const id = nid++; eggs.push(makeColonyEgg(id, Math.round(x), Math.round(y), t)); };
        for (let k = 0; k < Math.min(3, max); k++) crack(preT[k], spots[k][0], spots[k][1]);
        const SL = K.layer(n), restX = cx + 11, restY = 17, trail = [];

        return (t) => {
          for (const tp of g.input.taps()) {
            const x = clamp((lFlip ? 1 - tp.x : tp.x) * n, cx - frx + 5, cx + frx - 5);
            const y = clamp(tp.y * n, cy - fry + 5, cy + fry - 5);
            evId++;
            const hit = eggs.find(e => Math.hypot(x - (e.x + e.yx), y - (e.y + e.yy)) < 5.5);
            if (hit) hit.pokeT = t;
            else crack(t, x, y);
          }
          const drag = (g.input.down && g.input.inside) ? [(lFlip ? 1 - g.input.x : g.input.x) * n, g.input.y * n] : null;
          if (drag) {
            if (inGrid(drag[0], drag[1], frx - 1, fry - 1)) trail.push({ x: drag[0], y: drag[1], t0: t });
            for (const e of eggs) {
              const dx = e.x - drag[0], dy = e.y - drag[1], dd = Math.hypot(dx, dy);
              if (dd < 10 && dd > 0.5) {
                const nx0 = clamp(e.x + dx / dd * 0.65, cx - frx + 5, cx + frx - 5);
                const ny0 = clamp(e.y + dy / dd * 0.65, cy - fry + 5, cy + fry - 5);
                if (inGrid(nx0, ny0, frx - 4, fry - 4)) { e.x = nx0; e.y = ny0; }
              }
            }
          }
          if (t >= next) { const s = spots[nid % spots.length]; crack(t, s[0], s[1]); next = t + 6.5; }
          if (!rem && eggs.length > max) rem = { e: eggs[0], t0: t };
          let sbx = drag ? drag[0] - 4 : restX, sby = drag ? drag[1] - 3 : restY, slideX = 0;
          if (rem && !drag) {
            const u = t - rem.t0, e = rem.e, tx = e.x - 2, ty = e.y - 3;
            if (u < 1) { const k = ease(u); sbx = restX + (tx - restX) * k; sby = restY + (ty - restY) * k; }
            else if (u < 2.2) { slideX = ease((u - 1) / 1.2) * 38; sbx = tx + slideX; sby = ty - 1; e.ox = slideX; }
            else { eggs = eggs.filter(o => o !== e); rem = null; }
          }

          d.set(bg);
          // Distant blinking colony shuttle gliding across alien sunset sky
          const shX = (t * 3.8 + lSeed) % n, shY = 7.5 + Math.sin(t * 0.8) * 1.2;
          put(g, shX, shY, WHITE); put(g, (shX - 1 + n) % n, shY, WRLD.cond);
          // Animated glowing energy pulses flowing along colony conduits into griddle
          const pOff = Math.floor(t * 10);
          for (const cy0 of [23, 36]) {
            put(g, pOff % 6, cy0, WHITE);
            put(g, n - 1 - (pOff % 6), cy0, WHITE);
          }
          put(g, 8 + ((pOff * 2) % 34), 16, WHITE);

          // Anti-grav plasma drag trail
          for (let k = trail.length - 1; k >= 0; k--) {
            const tr = trail[k], age = t - tr.t0; if (age > 1.1) { trail.splice(k, 1); continue; }
            put(g, tr.x, tr.y, age < 0.4 ? WHITE : WRLD.cond);
          }

          // Bio-synth / solar-core eggs sizzling on hex induction plate
          for (const e of eggs) {
            const te = t - e.t0; if (te < 0.3) continue;
            const ox = Math.round(e.x + e.ox), oy = Math.round(e.y + e.oy), s = ease((te - 0.3) / 0.6);
            const poke = clamp(1 - (t - e.pokeT) / 1.1, 0, 1);
            // Subtle glowing induction coil ring under each egg
            const indCol = mix(hx('#0d1528'), WRLD.cond, 0.35);
            const holoRim = mix(W[2], WRLD.cond, 0.42);
            K.ell(g, ox, oy, 7.2, 6.2, (x, y, nx, ny) => nx * nx + ny * ny > 0.8 && inGrid(x, y, frx, fry) ? indCol : 0);
            for (const c of e.cells) {
              if (c.dist > s * e.maxD + 0.5) continue;
              const x = ox + c.dx, y = oy + c.dy; if (x < 0 || y < 0 || x >= n || y >= n) continue;
              if (synthK === 'Holo-Grid Eggs') {
                const scan = ((y + Math.floor(t * 4)) % 3 === 0);
                d[y * n + x] = c.e < 0.85 ? holoRim : c.e < 1.5 ? W[1] : (c.yd < 4.2 || c.lit) ? W[3] : scan ? W[2] : W[1];
              } else {
                d[y * n + x] = c.e < 0.85 ? hx('#e87828') : c.e < 1.5 ? hx('#ffd280') : c.lit || c.yd < 4.2 ? W[3] : W[2];
              }
            }
            const wob = Math.sin(t * 4 + e.ph) * 0.18 + Math.sin((t - e.pokeT) * 18) * poke * 1.2;
            const yxx = ox + e.yx, yyy = oy + e.yy, yr = 3.2 + wob * 0.3, yh = 2.9 - wob * 0.28;
            K.ell(g, yxx, yyy, yr, yh, (x, y, nx, ny) => { const l = -nx * 0.6 - ny * 0.7; return nx * nx + ny * ny > 0.75 && l < 0.2 ? Y[0] : l > 0.5 ? Y[3] : l > -0.2 ? Y[2] : Y[1]; });
            put(g, yxx - 1, yyy - 1, Y[4]); put(g, yxx, yyy - 1.3, WHITE);
            if (poke > 0.1) {
              const rr = 2 + (1 - poke) * 9;
              K.ell(g, yxx, yyy, rr, rr * 0.85, (x, y, nx, ny) => nx * nx + ny * ny > 0.72 ? WRLD.condHi : 0);
            }
            // Futuristic laser-drop dispenser pod animation replacing organic shell
            if (te < 0.95) {
              const py0 = Math.max(15, oy - 10 + Math.min(1, te * 2.5) * 3);
              if (te > 0.2 && te < 0.7) {
                for (let y = Math.round(py0 + 2); y < oy; y++) put(g, ox, y, (y & 1) ? WHITE : WRLD.cond);
              }
              K.ell(SL, ox, py0, 3.2, 2.0, (x, y, nx, ny) => ny < 0 ? HULL[4] : HULL[2]);
              put(SL, ox, py0, WRLD.condHi);
              K.commit(g, SL, ink);
            }
          }
          // Sleek titanium energy-blade spatula
          X.line(SL, sbx + 7, sby + 1, sbx + 17, sby - 9, (x, y) => { put(SL, x, y, HULL[3]); put(SL, x + 1, y, HULL[1]); });
          for (let r = 0; r < 6; r++) for (let q = 0; q < 8; q++) {
            const slot = (r === 2 || r === 4) && (q === 3 || q === 5);
            put(SL, sbx + q, sby + r, slot ? HULL[0] : q === 0 ? WRLD.condHi : r === 0 ? HULL[4] : HULL[3]);
          }
          K.commit(g, SL, ink);
          if (lFlip) mirror(g);
        };
      }

      // =====================================================================
      // LEGENDARY 2: EMBER FORGE (Volcanic Crucible & Molten Magma Yolks)
      // =====================================================================
      if (leg && leg.id === 2) {
        const LR = leg.R; LR(); LR();
        const metalK = wpick(LR, [['Molten Gold', 38], ['Crimson Magma', 34], ['Blue Plasma', 28]]);
        const hearthK = wpick(LR, [['Basalt Cracks', 52], ['Coal Bed', 48]]);
        const sparkK = wpick(LR, [['Anvil Shower', 52], ['Heat Shimmer', 48]]);
        const lSeed = LR.int(1, 999);
        T(g, 'Metal', metalK); T(g, 'Hearth', hearthK); T(g, 'Sparks', sparkK); T(g, 'Ingots', countK);

        const MET = {
          'Molten Gold': { crust: pal('#2a1210 #682212 #b44616 #ee8824 #ffd864'), core: pal('#a83408 #e86c14 #ffb42c #ffe888 #fffef0'), glow: hx('#ff9c28') },
          'Crimson Magma': { crust: pal('#260c10 #5c1614 #9e2618 #dc4c20 #ff9448'), core: pal('#8c1810 #cc3418 #f66424 #ffb058 #fff2c8'), glow: hx('#ff5824') },
          'Blue Plasma': { crust: pal('#10182a #1c3054 #2e548c #5288c8 #a4d4f8'), core: pal('#1e4a98 #3c84d8 #7cc8ff #c8eeff #ffffff'), glow: hx('#60c4ff') },
        }[metalK];
        const ink = hx('#120c10'), iron = pal('#161418 #262228 #3a343c #564e56 #7e7278');
        const cx = 24, cy = 26, rx = 23, ry = 21.5, frx = rx - 3, fry = ry - 3.2, fcy = cy + 1.2;
        const bg = new Uint32Array(n * n), G = { n, d: bg };

        // Dark basalt rock with glowing magma cracks OR glowing coal bed
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          if (hearthK === 'Basalt Cracks') {
            const cr = Math.abs(Math.sin(x * 0.22 + Math.cos(y * 0.19) * 2.5));
            bg[y * n + x] = cr < 0.08 ? MET.core[3] : cr < 0.16 ? MET.crust[2] : (K.hash(x >> 1, y >> 1, lSeed) < 0.3 ? iron[0] : iron[1]);
          } else {
            const coal = K.hash(x >> 1, y >> 1, lSeed);
            bg[y * n + x] = coal < 0.18 ? MET.core[2] : coal < 0.38 ? MET.crust[2] : iron[0];
          }
        }
        // Forged iron crucible with glowing rivets & tongs handle
        const PL = K.layer(n);
        X.line(PL, cx + rx - 3, cy + 8, n + 5, n + 2, (x, y) => { for (let q = -2; q <= 2; q++) put(PL, x + q, y - q, q === -2 ? MET.crust[3] : iron[2]); });
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          if (!inE(x, y, cx, cy, rx, ry)) continue;
          const nx = (x + 0.5 - cx) / rx, ny = (y + 0.5 - cy) / ry;
          if (!inE(x, y, cx, cy, rx - 1.6, ry - 1.6)) {
            const rivet = Math.abs((Math.atan2(ny, nx) * 8 / Math.PI) % 1) < 0.12;
            put(PL, x, y, rivet ? MET.core[3] : nx + ny < 0 ? iron[4] : iron[2]);
          } else if (!inE(x, y, cx, fcy, frx, fry)) {
            put(PL, x, y, MET.crust[1]);
          } else {
            const sh = Math.hypot((x + 0.5 - cx) / frx, (y + 0.5 - fcy) / fry);
            put(PL, x, y, sh < 0.45 ? iron[2] : sh < 0.78 ? iron[1] : iron[0]);
          }
        }
        K.commit(G, PL, ink);

        const makeMolten = (id, x, y, t0) => {
          const h = j => K.hash(id, j, lSeed);
          const lobes = [[0, 0, 5.8 + h(1) * 0.8]];
          for (let j = 0; j < 3; j++) { const a = h(2 + j) * TAU, dd = 2.6 + h(5 + j) * 2.2; lobes.push([Math.cos(a) * dd, Math.sin(a) * dd * 0.9, 3.5 + h(8 + j) * 1.6]); }
          const yx = (h(12) - 0.5) * 2, yy = (h(13) - 0.5) * 1.8;
          const { cells, maxD } = buildEggCells(lobes, yx, yy, id, lSeed);
          return { id, x, y, t0, cells, maxD, yx, yy, ph: h(14) * TAU, ox: 0, oy: 0, pokeT: -9 };
        };
        const spots = [[cx - 8, fcy - 6], [cx + 8, fcy - 5], [cx, fcy + 7], [cx - 8, fcy + 5]];
        let eggs = [], nid = 1, next = 6, rem = null, evId = 0;
        const crack = (t, x, y) => { const id = nid++; eggs.push(makeMolten(id, Math.round(x), Math.round(y), t)); };
        for (let k = 0; k < Math.min(3, max); k++) crack(preT[k], spots[k][0], spots[k][1]);
        const SL = K.layer(n), restX = cx + 12, restY = 3, sparks = [];

        return (t) => {
          for (const tp of g.input.taps()) {
            const x = clamp(tp.x * n, cx - frx + 6, cx + frx - 6), y = clamp(tp.y * n, fcy - fry + 6, fcy + fry - 6);
            evId++;
            const hit = eggs.find(e => Math.hypot(x - (e.x + e.yx), y - (e.y + e.yy)) < 5.5);
            if (hit) hit.pokeT = t; else crack(t, x, y);
            for (let k = 0; k < 8; k++) sparks.push({ x, y, vx: (K.hash(evId, k, lSeed) - 0.5) * 18, vy: -8 - K.hash(evId, k + 9, lSeed) * 12, t0: t });
          }
          const drag = (g.input.down && g.input.inside) ? [g.input.x * n, g.input.y * n] : null;
          if (drag) {
            evId++;
            sparks.push({ x: drag[0], y: drag[1], vx: (K.hash(evId, 1, lSeed) - 0.5) * 10, vy: -8 - K.hash(evId, 2, lSeed) * 8, t0: t });
          }
          if (t >= next) { const s = spots[nid % spots.length]; crack(t, s[0], s[1]); next = t + 6.5; }
          if (!rem && eggs.length > max) rem = { e: eggs[0], t0: t };
          let sbx = drag ? drag[0] - 4 : restX, sby = drag ? drag[1] - 3 : restY, slideX = 0;
          if (rem && !drag) {
            const u = t - rem.t0, e = rem.e, tx = e.x - 2, ty = e.y - 3;
            if (u < 1) { const k = ease(u); sbx = restX + (tx - restX) * k; sby = restY + (ty - restY) * k; }
            else if (u < 2.2) { slideX = ease((u - 1) / 1.2) * 38; sbx = tx + slideX; sby = ty - 1; e.ox = slideX; }
            else { eggs = eggs.filter(o => o !== e); rem = null; }
          }

          d.set(bg);
          for (const e of eggs) {
            const te = t - e.t0; if (te < 0.35) continue;
            const ox = Math.round(e.x + e.ox), oy = Math.round(e.y + e.oy), s = ease((te - 0.35) / 0.6);
            const pulse = 0.5 + 0.5 * Math.sin(t * 4 + e.ph);
            for (const c of e.cells) {
              if (c.dist > s * e.maxD + 0.5) continue;
              const x = ox + c.dx, y = oy + c.dy; if (x < 0 || y < 0 || x >= n || y >= n) continue;
              // Molten slag white cooling from edges in with glowing veins
              d[y * n + x] = c.e < 1.1 ? MET.crust[0] : c.e < 2.0 ? MET.crust[1] : (c.yd < 4.4 ? MET.crust[4] : c.hs < 0.25 + pulse * 0.15 ? MET.crust[3] : MET.crust[2]);
            }
            const yxx = ox + e.yx, yyy = oy + e.yy;
            const poke = clamp(1 - (t - e.pokeT) / 1.0, 0, 1);
            const yr = 3.5 + pulse * 0.25 + Math.sin((t - e.pokeT) * 16) * poke;
            K.ell(g, yxx, yyy, yr, yr * 0.9, (x, y, nx, ny) => { const r = Math.hypot(nx, ny); return r < 0.38 ? MET.core[4] : r < 0.68 ? MET.core[3] : r < 0.88 ? MET.core[2] : MET.core[1]; });
            if (sparkK === 'Heat Shimmer') {
              const hr = 4.5 + ((t * 3 + e.ph) % 3);
              K.ell(g, yxx, yyy, hr, hr * 0.9, (x, y, nx, ny) => nx * nx + ny * ny > 0.78 ? MET.core[3] : 0);
            }
          }
          // Ambient forge sparks
          const kb = Math.floor(t * (sparkK === 'Anvil Shower' ? 10 : 5));
          for (let k = kb - 6; k <= kb; k++) {
            const age = t - k / (sparkK === 'Anvil Shower' ? 10 : 5); if (age < 0 || age > 0.8) continue;
            const sx = cx + (K.hash(k, 1, lSeed) - 0.5) * 30, sy = cy + (K.hash(k, 2, lSeed) - 0.5) * 26 - age * 14;
            put(g, sx, sy, age < 0.35 ? WHITE : MET.core[3]);
          }
          for (let k = sparks.length - 1; k >= 0; k--) {
            const sp = sparks[k], age = t - sp.t0; if (age > 0.8) { sparks.splice(k, 1); continue; }
            put(g, sp.x + sp.vx * age, sp.y + sp.vy * age + 10 * age * age, age < 0.35 ? WHITE : MET.core[3]);
          }
          // Forged iron smithing peel
          X.line(SL, sbx + 7, sby + 1, sbx + 17, sby - 10, (x, y) => { put(SL, x, y, iron[3]); put(SL, x + 1, y, iron[1]); });
          for (let r = 0; r < 6; r++) for (let q = 0; q < 8; q++) put(SL, sbx + q, sby + r, r === 0 ? MET.crust[3] : iron[3]);
          K.commit(g, SL, ink);
        };
      }

      // =====================================================================
      // STANDARD FRIED EGGS
      // =====================================================================
      const rf = rareOf(g, 'Fried Eggs', 'Golden Yolk', 'Butter Chick');
      T(g, 'Pan', panK); T(g, 'Cook', cookK); T(g, 'Worktop', topK); T(g, 'Yolks', yolkK); T(g, 'Eggs', countK);
      T(g, 'Rare Find', rf.label);

      const key = hx('#ffe2a8'), ink = hx('#100c14');
      const PN = PANS[panK], RM = RIMS[panK], Y = YOLKS[yolkK], TP = TOPS[topK];
      const isSq = panK === 'Square Griddle';
      const cx = 24, cy = 26, rx = 22.5, ry = 21, frx = rx - 2.8, fry = ry - 3.2, fcy = cy + 1.4;
      const inPan = (x, y, rxx, ryy, cyy) => {
        if (isSq) {
          const ux = Math.abs(x + 0.5 - cx) / (rxx * 0.92), uy = Math.abs(y + 0.5 - cyy) / (ryy * 0.92);
          return ux <= 1 && uy <= 1 && (Math.max(0, ux - 0.72) ** 2 + Math.max(0, uy - 0.72) ** 2) <= 0.28 * 0.28;
        }
        return inE(x, y, cx, cyy, rxx, ryy);
      };

      const bg = new Uint32Array(n * n), G = { n, d: bg };
      // Worktop background tailored to topK
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        let c;
        if (topK === 'Oak Counter') c = (y % 7 === 0) ? TP[0] : (x + y * 3) % 23 === 0 ? TP[1] : TP[2];
        else if (topK === 'Checker Diner') c = (((x >> 3) + (y >> 3)) & 1) ? TP[1] : TP[0];
        else if (topK === 'Picnic Gingham') {
          const gx = (x >> 2) & 1, gy = (y >> 2) & 1;
          c = gx && gy ? TP[1] : (gx || gy) ? TP[2] : TP[3];
        } else if (topK === 'Stove Burner') {
          const grate = (Math.abs(x - cx) < 2 || Math.abs(y - cy) < 2 || Math.abs((x - cx) - (y - cy)) < 2 || Math.abs((x - cx) + (y - cy)) < 2);
          c = grate ? TP[3] : TP[0];
        } else {
          c = K.hash(x >> 1, y >> 1, seed) < 0.22 ? TP[1] : TP[2];
        }
        bg[y * n + x] = c;
      }
      if (panK === 'Camp Skillet') {
        // Glowing campfire logs & embers around the camp pan!
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          const d0 = Math.hypot(x - cx, y - cy);
          if (d0 > 21 && d0 < 27 && K.hash(x >> 1, y >> 1, seed) < 0.38) bg[y * n + x] = K.hash(x, y, seed) < 0.4 ? hx('#ff9430') : hx('#b43414');
        }
      }
      K.glow(G, 4, 2, 30, key, 4, 0.16);

      // Corner prop: bowl of eggs (speckled or classic) or diner shakers
      const BL = K.layer(n);
      const shellC = yolkK === 'Farm Speckled' ? pal('#5a321a #8c522c #b87a4a #dca474') : pal('#7a4a2a #b07a4e #d8a676 #f2cca0');
      if (topK === 'Checker Diner') {
        // Red ketchup bottle & glass salt shaker in top-left corner
        K.ell(BL, 4, 5, 3.2, 3.2, (x, y, nx, ny) => nx + ny < -0.3 ? hx('#f05a4a') : hx('#c42428'));
        put(BL, 4, 2, hx('#f4e8d8'));
        K.ell(BL, 10, 3, 2.2, 2.2, hx('#dce4ea'));
      } else {
        K.ell(BL, 3, 3, 7, 6, (x, y, nx, ny) => nx * nx + ny * ny > 0.62 ? (ny < 0 ? hx('#fff6e6') : hx('#c8c0b4')) : hx('#a89c8c'));
        for (const [ex, ey] of [[2, 1], [6, 3], [1, 5]]) K.ell(BL, ex, ey, 2.4, 2.1, (x, y, nx, ny) => {
          if (yolkK === 'Farm Speckled' && (x + y * 3) % 5 === 0) return shellC[0];
          return nx + ny < -0.6 ? shellC[3] : nx + ny < 0.4 ? shellC[2] : shellC[1];
        });
      }
      K.commit(G, BL, ink);

      // Pan body + clear handle(s) + floor sheen (or grill ridges for Square Griddle)
      const PL = K.layer(n), hd = pal('#1a1418 #2e2428 #4a3a3e #746264');
      if (panK === 'Enamel Dutch') {
        // Twin curved side loop handles!
        for (const s of [-1, 1]) {
          rect(PL, cx + s * (rx) - (s < 0 ? 3 : 0), cy - 3, 4, 7, RM[3]);
          rect(PL, cx + s * (rx) - (s < 0 ? 2 : -1), cy - 1, 2, 3, RM[0]);
        }
      } else {
        // Bold visible handle extending cleanly to bottom-right with brass rivet & hanging eyelet
        X.line(PL, cx + rx - 4, cy + 10, n - 1, n - 1, (x, y) => {
          for (let q = -2; q <= 2; q++) {
            put(PL, x + q, y - q, q === -2 ? hd[3] : q < 1 ? hd[2] : hd[1]);
            put(PL, x + q + 1, y - q, q === -2 ? hd[3] : q < 1 ? hd[2] : hd[1]);
          }
        });
        put(PL, cx + rx - 3, cy + 11, COPPER[4]);
      }
      // Twin pouring spouts on Cast Iron
      if (panK === 'Cast Iron') {
        K.ell(PL, cx - rx + 0.5, cy, 2.2, 3.2, PN[3]);
        K.ell(PL, cx + rx - 0.5, cy, 2.2, 3.2, PN[4]);
      }
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        if (!inPan(x, y, rx, ry, cy)) continue;
        const nx = (x + 0.5 - cx) / rx, ny = (y + 0.5 - cy) / ry;
        let c;
        if (!inPan(x, y, rx - 1.2, ry - 1.2, cy)) c = RM ? (nx + ny < -0.3 ? RM[4] : nx + ny < 0.5 ? RM[3] : RM[1]) : (nx + ny < -0.4 ? PN[5] : nx + ny < 0.6 ? PN[4] : PN[2]);
        else if (!inPan(x, y, frx, fry, fcy)) c = ny < 0 ? PN[nx > 0.2 ? 3 : 2] : PN[1];
        else {
          const fx = (x + 0.5 - cx) / frx, fy = (y + 0.5 - fcy) / fry, sh = Math.hypot(fx + 0.32, fy + 0.4);
          c = sh < 0.2 ? PN[4] : sh < 0.36 ? PN[3] : sh < 0.55 ? PN[2] : fx + fy > 0.9 ? PN[0] : PN[1];
          if (isSq && (y % 4 === 0)) c = mix(c, PN[4], 0.25);
        }
        put(PL, x, y, c);
      }
      K.commit(G, PL, ink);

      const floorC = i => bg[i];
      const W = pal('#8e8676 #ccc2ae #f0e8d8 #fffaee'), CR = pal('#6a3a18 #a8642a #d89a48 #f0c070');
      // Glossy translucent raw albumen: dark warm pan shine + bright specular rim, never muddy grey
      const rawOf = c => mix(c, hx('#e8dcb8'), 0.16);
      function makeEgg(id, x, y, t0) {
        const h = j => K.hash(id, j, seed);
        const big = countK === 'Two Big' ? 1.2 : max > 3 ? 0.92 : 1.0;
        const lobes = [[0, 0, (6.2 * big) + h(1) * 0.7]];
        for (let j = 0; j < 3; j++) { const a = h(2 + j) * TAU, dd = (2.5 + h(5 + j) * 2.2) * big; lobes.push([Math.cos(a) * dd, Math.sin(a) * dd * 0.9, (3.4 + h(8 + j) * 1.6) * big]); }
        const yx = (h(12) - 0.5) * 2.4, yy = (h(13) - 0.5) * 2.0;
        const { cells, maxD } = buildEggCells(lobes, yx, yy, id, seed);
        return {
          id, x, y, t0, cells, maxD, yx, yy, ph: h(14) * TAU, ox: 0, oy: 0, pokeT: -9,
          chives: Array.from({ length: 4 }, (_, j) => [(h(20 + j) - 0.5) * 8, (h(24 + j) - 0.5) * 7, h(28 + j) < 0.5]),
        };
      }
      const baseSpots = cookK === 'Bacon & Eggs'
        ? [[cx - 7, fcy - 6], [cx - 6, fcy + 6], [cx + 2, fcy - 2], [cx - 9, fcy + 1]]
        : countK === 'Two Big'
          ? [[cx - 7, fcy - 4], [cx + 7, fcy + 5], [cx + 6, fcy - 7], [cx - 6, fcy + 7]]
          : [[cx - 8, fcy - 7], [cx + 8, fcy - 5], [cx, fcy + 7], [cx - 9, fcy + 5], [cx + 9, fcy + 7], [cx + 1, fcy - 2]];
      const spots = baseSpots.map(([x, y], k) => g.home ? [x, y] : [x + spotOffs[k % 6][0], y + spotOffs[k % 6][1]]);
      let eggs = [], nid = 1, next = 0, rem = null, evId = 0;
      const freeSpot = () => { let best = spots[0], bd = -1; for (const s of spots) { let m = 99; for (const e of eggs) m = Math.min(m, Math.hypot(e.x - s[0], e.y - s[1])); if (m > bd) { bd = m; best = s; } } return best; };
      const crack = (t, x, y) => { const id = nid++; eggs.push(makeEgg(id, Math.round(x + (K.hash(id, 30, seed) - 0.5) * 2), Math.round(y + (K.hash(id, 31, seed) - 0.5) * 2), t)); };
      for (const t0 of preT.slice(0, Math.min(3, max))) { const s = freeSpot(); crack(t0, s[0], s[1]); }
      next = preT[preT.length - 1] + 6;

      const SL = K.layer(n), restX = cx + 12, restY = 3;
      const stl = STEEL.map((c, i) => i > 2 ? mix(c, key, 0.1) : c);
      const butterFoam = [];
      function spatula(bx, by) {
        bx = Math.round(bx); by = Math.round(by);
        X.line(SL, bx + 7, by + 1, bx + 18, by - 12, (x, y) => { put(SL, x - 1, y, hd[3]); put(SL, x, y, hd[2]); put(SL, x + 1, y, hd[1]); put(SL, x, y + 1, hd[1]); });
        for (let r = 0; r < 7; r++) for (let q = 0; q < 9; q++) {
          if ((r === 0 || r === 6) && q === 0) continue;
          const slot = r > 1 && r < 5 && (q === 2 || q === 4 || q === 6);
          put(SL, bx + q, by + r, slot ? stl[0] : r === 0 || q === 8 ? stl[4] : q < 2 ? stl[2] : stl[3]);
        }
        K.commit(g, SL, ink);
      }

      return (t) => {
        // Taps: poke an existing yolk to jiggle + sizzle pop, OR crack a new egg in empty pan space!
        for (const tp of g.input.taps()) {
          let x = (flip ? 1 - tp.x : tp.x) * n, y = tp.y * n;
          evId++;
          const hit = eggs.find(e => Math.hypot(x - (e.x + e.yx), y - (e.y + e.yy)) < 5.2);
          if (hit) {
            hit.pokeT = t;
            for (let k = 0; k < 5; k++) butterFoam.push({ x: hit.x + (K.hash(evId, k, seed) - 0.5) * 9, y: hit.y + (K.hash(evId, k + 6, seed) - 0.5) * 9, t0: t });
          } else {
            const u = (x - cx) / (frx - 6), v = (y - fcy) / (fry - 6), m = Math.hypot(u, v);
            if (m > 1) { x = cx + u / m * (frx - 6); y = fcy + v / m * (fry - 6); }
            crack(t, x, y);
          }
        }
        // Hold / Drag: steer spatula directly to nudge eggs & leave sizzling golden butter foam!
        const drag = (g.input.down && g.input.inside) ? [(flip ? 1 - g.input.x : g.input.x) * n, g.input.y * n] : null;
        if (drag) {
          if (inPan(drag[0], drag[1], frx - 2, fry - 2, fcy)) {
            evId++;
            butterFoam.push({ x: drag[0] + (K.hash(evId, 1, seed) - 0.5) * 3, y: drag[1] + (K.hash(evId, 2, seed) - 0.5) * 3, t0: t });
          }
          for (const e of eggs) {
            const dx = e.x - drag[0], dy = e.y - drag[1], dd = Math.hypot(dx, dy);
            if (dd < 10 && dd > 0.5) {
              const nx = e.x + dx / dd * 0.7, ny = e.y + dy / dd * 0.7;
              if (inPan(nx, ny, frx - 6, fry - 6, fcy)) { e.x = nx; e.y = ny; }
            }
          }
        }

        if (t >= next) { const s = freeSpot(); crack(t, s[0], s[1]); next = t + 6 + K.hash(nid, 40, seed) * 2; }
        if (!rem && eggs.length > max) rem = { e: eggs[0], t0: t };
        let sbx = drag ? drag[0] - 4 : restX, sby = drag ? drag[1] - 3 : restY, slideX = 0;
        if (rem && !drag) {
          const u = t - rem.t0, e = rem.e, tx = e.x - 2, ty = e.y - 3;
          if (u < 1) { const k = ease(u); sbx = restX + (tx - restX) * k; sby = restY + (ty - restY) * k; }
          else if (u < 2.4) { slideX = ease((u - 1) / 1.4) * 40; sbx = tx + slideX; sby = ty - (u < 1.3 ? (u - 1) * 6 : 1.8); }
          else if (u < 3.4) { eggs = eggs.filter(o => o !== e); const k = ease((u - 2.4) / 1); sbx = n + 8 + (restX - n - 8) * k; sby = ty + (restY - ty) * k; }
          else rem = null;
          if (rem && u < 2.4) { e.ox = slideX; e.oy = u > 1 ? -1 : 0; }
        }

        d.set(bg);
        // Flickering blue gas flame tips around pan on Stove Burner
        if (topK === 'Stove Burner') {
          for (let k = 0; k < 12; k++) {
            const a = k * TAU / 12 + 0.15, fl = 0.8 + (K.hash(k, Math.floor(t * 7), seed) < 0.5 ? 1 : 0);
            put(g, cx + Math.cos(a) * (rx + fl), cy + Math.sin(a) * (ry + fl), hx('#4888ff'));
            put(g, cx + Math.cos(a) * (rx + 0.4), cy + Math.sin(a) * (ry + 0.4), hx('#b8dcff'));
          }
        }
        // Sizzling golden butter foam trail from drag/poke
        for (let k = butterFoam.length - 1; k >= 0; k--) {
          const bf = butterFoam[k], age = t - bf.t0;
          if (age > 1.8) { butterFoam.splice(k, 1); continue; }
          const col = age < 0.6 ? hx('#fff4b8') : hx('#e8b852');
          put(g, bf.x, bf.y, col);
          if (age < 1.0) put(g, bf.x + 1, bf.y, hx('#ffd870'));
        }
        // Sizzling bacon rashers for Bacon & Eggs trait!
        if (cookK === 'Bacon & Eggs') {
          for (let r = 0; r < 2; r++) {
            const bx0 = cx + 8 + r * 5, by0 = fcy - 9 + r * 2;
            for (let q = 0; q < 18; q++) {
              const wx = bx0 + Math.sin(q * 0.65 + r * 1.4 + Math.sin(t * 5 + r) * 0.25) * 1.5;
              const wy = by0 + q;
              put(g, wx - 1, wy, hx('#7e221a'));
              put(g, wx, wy, q % 3 === 0 ? hx('#f6d8b4') : hx('#ba3c2c'));
              put(g, wx + 1, wy, q % 4 === 0 ? hx('#f8e4c8') : hx('#8a261c'));
            }
          }
        }
        // Blistered cherry tomatoes & fried sage for Tomato & Sage trait!
        if (cookK === 'Tomato & Sage') {
          for (const [tx, ty] of [[cx + 11, fcy - 6], [cx + 13, fcy + 2], [cx + 8, fcy + 9]]) {
            K.ell(g, tx, ty, 2.5, 2.3, (x, y, nx, ny) => nx + ny < -0.4 ? hx('#ff947c') : nx + ny < 0.4 ? hx('#d83228') : hx('#7e1614'));
            put(g, tx - 1, ty - 1, hx('#ffd8c4'));
          }
          for (const [lx, ly] of [[cx - 11, fcy - 1], [cx + 10, fcy + 5]]) {
            K.ell(g, lx, ly, 2.4, 1.3, hx('#3a6e38')); put(g, lx, ly, hx('#6ea45a'));
          }
        }

        // Eggs
        for (const e of eggs) {
          const te = t - e.t0; if (te < 0.45) continue;
          const ox = Math.round(e.x + e.ox), oy = Math.round(e.y + e.oy), s = ease((te - 0.45) / 0.7), fresh = clamp(1 - te / 14, 0.25, 1);
          const poke = clamp(1 - (t - e.pokeT) / 1.2, 0, 1);
          for (const c of e.cells) {
            if (c.dist > s * e.maxD + 0.5) continue;
            const x = ox + c.dx, y = oy + c.dy; if (x < 0 || y < 0 || x >= n || y >= n) continue;
            const i = y * n + x, tc = 1 + 3.2 * Math.min(1, c.e / 3.5) + 1.2 * clamp(1 - c.yd / 5, 0, 1), k = (te - tc) / 0.9;
            let col;
            if (k < X.dith4(x, y)) col = c.e < 1.0 && c.lit ? mix(floorC(i), WHITE, 0.48) : rawOf(floorC(i));
            else col = c.yd < 4.2 ? W[3] : c.lit ? W[3] : c.e < 1.2 && !c.lit ? W[1] : W[2];
            const crisp = clamp((te - 6) / 8, 0, 1) * 1.65;
            if (c.e < crisp) col = c.e < 0.6 ? (c.hs < 0.3 ? CR[0] : CR[1]) : c.e < 1.1 && c.hs < 0.6 ? CR[2] : CR[3];
            d[i] = col;
          }
          // Yolk(s): single or lucky Double Yolk!
          if (te > 0.55) {
            const w = te - 0.55;
            const wob = Math.sin(w * 15) * Math.exp(-w * 1.6) * 1.1 + Math.sin(t * 3 + e.ph) * 0.12 + Math.sin((t - e.pokeT) * 20) * poke * 1.3;
            const yOffsets = cookK === 'Double Yolk' ? [[-2.1, -0.8], [2.2, 0.9]] : [[0, 0]];
            const yScale = cookK === 'Double Yolk' ? 0.78 : 1.0;
            for (const [dyx, dyy] of yOffsets) {
              const yr = (3.5 + wob * 0.35) * yScale, yh = (3.1 - wob * 0.35) * yScale;
              const yxx = ox + e.yx + dyx, yyy = oy + e.yy + dyy - Math.max(0, 2 - w * 6);
              K.ell(g, yxx, yyy + 0.8, yr + 0.6, yh * 0.7, (x, y, nx, ny) => ny > 0 ? mix(W[1], Y[0], 0.2) : 0);
              K.ell(g, yxx, yyy, yr, yh, (x, y, nx, ny) => { const l = -nx * 0.6 - ny * 0.7; return nx * nx + ny * ny > 0.72 && l < 0.2 ? Y[0] : l > 0.55 ? Y[3] : l > -0.2 ? Y[2] : Y[1]; });
              put(g, yxx - 1.1 * yScale, yyy - 1.3 * yScale + wob * 0.35, Y[4]);
              put(g, yxx - 0.2, yyy - 1.5 * yScale + wob * 0.35, Y[4]);
            }
          }
          // Herb & Chili topping
          if (cookK === 'Herb & Chili' && te > 3) {
            for (const [cxx, cyy, b] of e.chives) {
              const x = ox + cxx, y = oy + cyy;
              if (b) { put(g, x, y, hx('#3a8a2a')); put(g, x + 1, y, hx('#6ec244')); }
              else { put(g, x, y, hx('#d42e24')); put(g, x + 1, y, hx('#ff7a42')); }
            }
          }
          // Sizzle bubbles & fat spits
          const kb = Math.floor(t * 6);
          for (let k = kb - 3; k <= kb; k++) {
            if (K.hash(k, e.id, seed + 3) > fresh + poke) continue;
            const age = t - k / 6, c = e.cells[Math.floor(K.hash(k, e.id, seed) * e.cells.length)];
            if (!c || age < 0 || age > 0.6 || c.dist > s * e.maxD) continue;
            if (c.e < 1.6) {
              const dirx = c.dx / (c.dist || 1), diry = c.dy / (c.dist || 1), sp = 4 + K.hash(k, 2, e.id) * 4;
              const x = ox + c.dx + dirx * sp * age * 2, y = oy + c.dy + diry * sp * age * 2 - Math.sin(age / 0.6 * Math.PI) * 4;
              put(g, x, y, hx('#fff6dc')); put(g, x + 1, y, hx('#d8c8a0'));
            } else if (age < 0.35) {
              const x = ox + c.dx, y = oy + c.dy;
              put(g, x, y, WHITE); put(g, x + 1, y, W[1]); put(g, x, y - 1, W[3]);
            }
          }
          // Bold cracking shell above the pan
          if (te < 1.05) {
            const sx = e.x - 2, sy = e.y - 13 + Math.min(1, te * 3) * 4, part = te < 0.38 ? 0 : ease((te - 0.38) / 0.42) * 3.8;
            const shell = (x0, y0, half) => K.ell(SL, x0 + 2.5, y0 + 3, 2.9, 3.4, (x, y, nx) => (half < 0 && nx > 0.05) || (half > 0 && nx < -0.05) ? 0 : half && Math.abs(nx) < 0.4 ? hx('#fff4e4') : nx < -0.3 ? shellC[3] : nx < 0.3 ? shellC[2] : shellC[1]);
            if (te < 0.38) shell(sx, sy, 0); else { shell(sx - part, sy - part * 0.6, -1); shell(sx + part, sy - part * 0.6, 1); }
            if (te > 0.35 && te < 0.78) {
              for (let y = Math.round(sy + 5); y < e.y; y++) put(SL, sx + 2, y, Y[2]);
            }
            K.commit(g, SL, ink);
          }
        }
        spatula(sbx, sby);

        // ---- Rare Find visual art (Fried Eggs)
        if (rf.tier === 1) {
          // Rare · Golden Yolk: 24k gold star-glints twinkling atop every cooked yolk & shimmering golden butter motes!
          for (let q = 0; q < eggs.length; q++) {
            const e = eggs[q];
            if (t - e.t0 <= 0.6) continue;
            const gx = Math.round(e.x + e.ox + e.yx - 1), gy = Math.round(e.y + e.oy + e.yy - 1);
            const tw = ((Math.floor(t * 6) + q) & 1);
            put(g, gx, gy, hx('#fffbe6'));
            if (tw) { put(g, gx - 1, gy, hx('#ffe468')); put(g, gx + 1, gy, hx('#ffe468')); put(g, gx, gy - 1, hx('#ffe468')); put(g, gx, gy + 1, hx('#ffe468')); }
          }
          const bx2 = Math.round(cx + Math.sin(t * 2.5) * 9), by2 = Math.round(fcy + Math.cos(t * 2.1) * 7);
          put(g, bx2, by2, hx('#fff8c4')); put(g, bx2 + 1, by2 - 1, hx('#f4c434'));
        } else if (rf.tier === 2) {
          // Secret · Butter Chick: adorable tiny yellow chick-shaped butter pat perched on the corner worktop!
          const cx2 = 7, hop = Math.round(Math.abs(Math.sin(t * 4.5)) * 1.4), cy2 = 8 - hop;
          K.ell(g, cx2, cy2 + 1, 2.7, 2.2, (x, y, nx, ny) => (ny < -0.2 ? hx('#fff488') : hx('#f4c830')));
          K.ell(g, cx2 + 1.4, cy2 - 1.5, 1.9, 1.8, (x, y, nx, ny) => (ny < -0.2 ? hx('#fff8a8') : hx('#ffe048')));
          put(g, cx2 + 3, cy2 - 1, hx('#ec7820')); // tiny orange beak
          put(g, cx2 + 2, cy2 - 2, hx('#1a1418')); // shiny eye
          put(g, cx2 - 1, cy2 + 1, hx('#e0a61c')); // little wing
          put(g, cx2, cy2 + 3, hx('#e07824')); put(g, cx2 + 2, cy2 + 3, hx('#e07824'));
        }
        if (flip) mirror(g);
      };
    },
  });
})();

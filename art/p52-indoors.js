// Daily issue: from collections-replacements/lab/public/js/p52-indoors.js (server/tools/import-daily-issue.mjs), its counted pieces only
// Lab · Indoors: small cosy scenes inside a room, as chunky pixel art in the Set 4 way (flat stepped tones,
// 1-cell ink outlines, light that spills), each always gently moving and most answering a touch.
(function () {
  'use strict';
  const Math = window.Math;
  const P = window.Proto, U = P.U, X = U.X, K = U.K4, WHITE = 0xffffffff;
  const add = def => P.addPixel(Object.assign({ set: 4, fam: 'Indoors' }, def));
  const T = (g, k, v) => (g.trait ? g.trait(k, v) : v);
  const { mixPk: mix, shade, put, rect } = X;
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
  // a seeded choice from [value, weight] pairs; the home variation (g.home) keeps `home`. Always draws once from R.
  const choose = (g, R, home, opts) => { let sum = 0; for (const o of opts) sum += o[1]; let r = R() * sum; if (g.home) return home; for (const o of opts) { r -= o[1]; if (r < 0) return o[0]; } return opts[0][0]; };
  const frac = v => v - Math.floor(v);
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  // spectrum palettes: vivid sunlit rainbow & opalescent moonlight rainbow
  const SPEC = pal('#ff5268 #ff9a3c #ffe35c #60d484 #4cb4ff #a884ff');
  const MOON_SPEC = pal('#d8f4ff #98d8ff #b8b4ff #f2c4ff #fff2c8 #8ae6e0');

  // ---------------------------------------------------------------------------------------------------------
  // Sun Catcher: a faceted crystal hanging in a window throws dancing rainbows round the room.
  // Light: sun (or full moon) streams through the window and lands as a sheared bright patch on the floor and wall;
  // the room rests in soft tinted shade; the crystal's star glint is the brightest point; the rainbows are the accent.
  const WALLS = {
    Sage: pal('#21362b #3d6348 #6b916c #a5bd9c #dff0d4'),
    Rose: pal('#40272c #78484e #ad7272 #d6a59f #fee0d6'),
    Indigo: pal('#192238 #2e4266 #4c6994 #84a6c8 #cbe4f8'),
    Butter: pal('#34321c #625b30 #968752 #c7b68c #f5e7cc'),
    Wainscot: pal('#362c24 #685648 #a6947c #d8c8ae #f4ebda'),
  };
  const FLOORS = {
    Oak: pal('#2d1107 #632f0c #925a26 #b48d61 #d5c1a0'),
    Walnut: pal('#28100d #5a2719 #894c30 #ae7e5e #d3b599'),
    Tiles: pal('#242630 #484b58 #828694 #b6bac4 #e8e9ec'),
    Terracotta: pal('#34150e #703020 #ab553a #d4896a #f0c2a4'),
  };
  const HOURS = {
    Morning: { key: hx('#fff0c4'), sky: pal('#7ec0ec #a8d4f0 #d8ecfa'), skew: 0.45, wallY: 0.22, dark: 0 },
    Noon: { key: hx('#fffbe6'), sky: pal('#5ca8ea #82c0f2 #b2daf8'), skew: 0.12, wallY: 0.34, dark: 0 },
    Golden: { key: hx('#ffc66e'), sky: pal('#7a9ad0 #c8a8c0 #f6c288'), skew: 0.85, wallY: 0.16, dark: 0.1 },
    'Pink Dusk': { key: hx('#ffaa90'), sky: pal('#564882 #a8628c #f8a088'), skew: 0.72, wallY: 0.18, dark: 0.3 },
    Moonlight: { key: hx('#b8e2ff'), sky: pal('#0c1434 #162350 #26386c'), skew: 0.48, wallY: 0.2, dark: 0.56 },
  };
  const CURTAINS = pal('#c8574a #e0b04a #4f8a7a #6a6fb0 #e6dccb #d47fa0');
  const GLASS = pal('#344252 #587c94 #90bed0 #ccebf4 #ffffff');
  const BRASS = pal('#4a320e #8a621c #c89a38 #f4d474 #fff4b8');
  const PAINT = pal('#6a6052 #b4a894 #e8dec8 #fbf6ea');

  // Helper: draw a 4-point sparkle star with optional diagonal tips
  function drawStar(g, x, y, arm, core, tip) {
    x = Math.round(x); y = Math.round(y);
    for (let k = -arm; k <= arm; k++) {
      const c = Math.abs(k) >= arm && arm > 1 ? tip : core;
      put(g, x + k, y, c); put(g, x, y + k, c);
    }
    if (arm > 1) for (const [ax, ay] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) put(g, x + ax, y + ay, tip);
  }

  // ---- Sun Catcher Legendary Renderer ----
  function makeSunCatcherLeg(leg, U, g) {
    const { n, d } = g, s = n / 40, LR = leg.R, id = leg.id, Lr = K.layer(n);
    const seed = LR.int(1, 999);
    const bg = new Uint32Array(n * n), kind = new Uint8Array(n * n), outside = new Uint32Array(n * n), fg = new Uint32Array(n * n);
    let tapN = 0, spinV = 0, swayV = 0, swayA = 0, pulse = 0, lastDrag = -9;
    const sparks = [];
    const spawnSparks = (px, py, cols, cnt) => {
      for (let k = 0; k < cnt; k++) {
        tapN++;
        const a = K.hash(tapN, k, 71) * TAU, sp = (6 + K.hash(tapN, k, 73) * 14) * s;
        sparks.push({ x: px, y: py, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 2 * s, life: 1, c: cols[tapN % cols.length] });
      }
      if (sparks.length > 36) sparks.splice(0, sparks.length - 36);
    };

    if (id === 0) {
      // LEGENDARY 1: Damascus Prism — forged layered Damascus steel vault, razor cold-silver blade prism & sweeping tempered light caustics
      const forgeK = wpick(LR, [['Katana Prism', 34], ['Ringed Halberd', 33], ['Twin Crescent', 33]]);
      const tempK = wpick(LR, [['Quenched Ice', 34], ['Forge Heat', 33], ['Blue Temper', 33]]);
      const grainK = wpick(LR, [['Raindrop', 34], ['Feather', 33], ['Wave', 33]]);
      const vaultK = wpick(LR, [['Mirror Slate', 50], ['Anvil Plinth', 50]]);
      T(g, 'Forging', forgeK); T(g, 'Temper', tempK); T(g, 'Grain', grainK); T(g, 'Vault', vaultK);

      const INK = hx('#090d16');
      const SLATE = pal('#0c1220 #141d30 #1f2c44 #2f405e #4b6184');
      const STEEL = pal('#161f2e #243247 #3c4f6b #667e9e #9db6d2 #d6e6f6 #f5fbff');
      const TEMP = tempK === 'Quenched Ice'
        ? pal('#143452 #246898 #46b2e6 #9ce8ff #e8fbff')
        : tempK === 'Forge Heat'
          ? pal('#421610 #942e18 #e06020 #ffb038 #fff0a8')
          : pal('#1c1e4a #364498 #5e78e6 #a8b4ff #eef2ff');

      const floorY = Math.round(n * 0.72), sillY = Math.round(n * 0.65);
      const wx = n * 0.5, wy = forgeK === 'Ringed Halberd' ? n * 0.35 : n * 0.36;
      const wr = forgeK === 'Ringed Halberd' ? n * 0.29 : n * 0.27;

      // Precomputed sine LUT for ultra-fast Damascus wave shading (< 0.4ms frame)
      const SIN = new Float32Array(256);
      for (let k = 0; k < 256; k++) SIN[k] = Math.sin((k / 256) * TAU);
      const fsin = v => SIN[((v * 40.743665) | 0) & 255];

      // Helper: seamless organic forged Damascus steel wave value in [0, 1]
      const damascus = (x, y, ph) => {
        if (grainK === 'Raindrop') {
          // Seamless hammered raindrop Damascus (zero tile seams!)
          const wx1 = x * 0.46 + Math.sin(y * 0.24 + ph) * 1.15;
          const wy1 = y * 0.46 + Math.cos(x * 0.22 - ph) * 1.15;
          const cell = Math.cos(wx1) * Math.cos(wy1);
          return 0.5 + 0.5 * Math.sin(cell * 4.6 + (x - y) * 0.14);
        }
        if (grainK === 'Feather') {
          const ax = Math.abs(x - wx);
          return 0.5 + 0.5 * Math.sin((y * 0.55 - ax * 0.72) + Math.sin(ax * 0.35 + ph) * 1.3);
        }
        return 0.5 + 0.5 * Math.sin(y * 0.62 + Math.sin(x * 0.28 + y * 0.14 + ph) * 2.1 + x * 0.18);
      };

      const bevelPx = [], wallSheenPx = [];
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        const i = y * n + x;
        const dx = x + 0.5 - wx, dy = y + 0.5 - wy, ax = Math.abs(dx);
        let inAp = false, isBevel = false, isRimOuter = false;

        if (forgeK === 'Ringed Halberd') {
          const r = Math.hypot(dx, dy);
          inAp = r <= wr - 1.4;
          isBevel = r > wr - 1.4 && r <= wr + 1.1;
          isRimOuter = r > wr + 1.1 && r <= wr + 2.6;
        } else if (forgeK === 'Katana Prism') {
          // Octagonal chamfered heavy steel vault aperture
          const hw = n * 0.25, topY = n * 0.08, botY = sillY;
          const inOct = ax <= hw && y >= topY && y < botY && (ax + (topY + hw * 0.45 - y) <= hw * 1.02 || y >= topY + hw * 0.45);
          const inInner = ax <= hw - 1.6 && y >= topY + 1.6 && y < botY - 0.5 && (ax + (topY + hw * 0.45 - y) <= hw * 1.02 - 2.0 || y >= topY + hw * 0.45);
          inAp = inInner;
          isBevel = inOct && !inInner;
          isRimOuter = !inOct && ax <= hw + 1.6 && y >= topY - 1.4 && y < botY && (ax + (topY + hw * 0.45 - y) <= hw * 1.02 + 1.8 || y >= topY + hw * 0.45);
        } else {
          // Twin Crescent: sharp pointed chevron-blade steel aperture
          const hw = n * 0.26, botY = sillY;
          const roofY = n * 0.06 + ax * 1.08;
          const inChev = ax <= hw && y >= roofY && y < botY;
          const inInner = ax <= hw - 1.7 && y >= roofY + 2.1 && y < botY - 0.5;
          inAp = inInner;
          isBevel = inChev && !inInner;
          isRimOuter = !inChev && ax <= hw + 1.6 && y >= roofY - 1.7 && y < botY;
        }

        if (inAp) {
          kind[i] = 1;
          // Deep obsidian-slate skylight void with subtle vertical steel-blue haze gradient
          const v = clamp((y - 3) / Math.max(1, sillY - 3), 0, 1);
          const shaft = Math.max(0, 1 - Math.abs((x - wx) - (y - wy) * 0.38) / (11 * s));
          const base = v < 0.32 ? SLATE[0] : v < 0.72 ? SLATE[1] : SLATE[2];
          outside[i] = shaft > 0.35 ? mix(base, STEEL[2], (shaft - 0.35) * 0.42) : base;
          bg[i] = outside[i];
        } else if (isBevel) {
          kind[i] = 2;
          // Razor cold-silver beveled lip: bright top-left specular, deep gunmetal bottom-right
          const lit = (-dx * 0.65 - dy * 0.75) / (wr + 1);
          const c = lit > 0.25 ? STEEL[6] : lit > -0.1 ? STEEL[4] : lit > -0.45 ? STEEL[2] : STEEL[1];
          bg[i] = c;
          bevelPx.push(i, Math.floor(((Math.atan2(dy, dx) + Math.PI) / TAU) * 32) & 31, lit > 0 ? 1 : 0);
        } else if (isRimOuter) {
          kind[i] = 2;
          // Tempered inlay groove framing the aperture bevel
          const dVal = damascus(x, y, seed * 0.13);
          bg[i] = dVal > 0.62 ? TEMP[2] : TEMP[0];
          bevelPx.push(i, Math.floor(((Math.atan2(dy, dx) + Math.PI) / TAU) * 32) & 31, 2);
        } else if (y >= floorY) {
          kind[i] = 3;
          const fy = y - floorY;
          if (vaultK === 'Mirror Slate') {
            // Honed mirror-slate slabs with crisp recessed metal channels
            const seamH = fy === 0 || fy === 5 || fy === 10;
            const seamV = Math.abs(dx) < 0.75 || Math.abs(Math.abs(dx) - (10 + fy * 0.55)) < 0.75;
            const dm = damascus(x * 0.8, fy * 1.4, seed * 0.21);
            bg[i] = seamH || seamV ? INK : dm > 0.72 ? SLATE[2] : dm > 0.3 ? SLATE[1] : SLATE[0];
          } else {
            // Anvil Plinth: forged stepped Damascus iron deck plates
            const row = Math.floor(fy / 4), col = Math.floor((x + (row & 1) * 6) / 12);
            const seam = fy % 4 === 0 || (x + (row & 1) * 6) % 12 === 0;
            const dm = damascus(x, y, seed * 0.17);
            bg[i] = seam ? INK : dm > 0.66 ? STEEL[2] : K.hash(col, row, seed) < 0.4 ? STEEL[1] : SLATE[1];
          }
        } else {
          kind[i] = 0;
          // Forged Damascus steel wall plates with subtle seam lines & unmistakable rippled grain
          const seamV = Math.abs(x - Math.round(n * 0.14)) === 0 || Math.abs(x - Math.round(n * 0.86)) === 0;
          const seamH = y === Math.round(n * 0.34) || y === sillY + 2;
          if (seamV || seamH) {
            bg[i] = INK;
          } else {
            const dm = damascus(x, y, seed * 0.09);
            const dist = Math.hypot(dx, dy) / n;
            const boost = dist < 0.42 ? 1 : 0;
            let lv = dm > 0.74 ? 3 : dm > 0.5 ? 2 : dm > 0.26 ? 1 : 0;
            if (boost && dm > 0.84) lv = 4;
            bg[i] = lv === 0 ? SLATE[0] : lv === 1 ? SLATE[1] : lv === 2 ? STEEL[1] : lv === 3 ? STEEL[2] : STEEL[3];
            if (dm > 0.72) wallSheenPx.push(i, (x + y) & 31, lv);
          }
        }
      }

      // Heavy forged beveled steel sill with rivets
      const sillW = Math.round(n * 0.34);
      for (let x = Math.round(wx - sillW); x <= Math.round(wx + sillW); x++) {
        const edge = Math.abs(x - wx) > sillW - 2;
        put({ n, d: bg }, x, sillY, edge ? STEEL[3] : STEEL[5]);
        put({ n, d: bg }, x, sillY + 1, STEEL[2]);
        put({ n, d: bg }, x, sillY + 2, INK);
      }
      for (const rx of [Math.round(wx - sillW + 3), Math.round(wx + sillW - 3)]) {
        put({ n, d: bg }, rx, sillY + 1, STEEL[6]);
      }
      const vents = vaultK === 'Anvil Plinth'
        ? [Math.round(wx - sillW + 6), Math.round(wx + sillW - 6)]
        : [];
      for (const vx of vents) {
        rect({ n, d: bg }, vx - 2, sillY - 3, 5, 3, STEEL[1]);
        rect({ n, d: bg }, vx - 1, sillY - 3, 3, 1, STEEL[4]);
        put({ n, d: bg }, vx, sillY - 2, TEMP[3]);
      }

      // Ambient drifting metallic motes inside the aperture
      const motes = Array.from({ length: 12 }, (_, k) => ({
        x: wx + (K.hash(k, 1, seed) - 0.5) * wr * 1.4,
        y: wy + (K.hash(k, 2, seed) - 0.5) * wr * 1.3,
        ph: K.hash(k, 3, seed) * TAU,
        sp: 0.8 + K.hash(k, 4, seed) * 1.2,
      }));

      // Helper: draw crisp razor caustic light-blade on floor (high-contrast metallic slash)
      const drawBladePool = (cx, cy, halfL, halfH, tilt, colCore, colEdge, alpha) => {
        const x0 = Math.max(0, Math.floor(cx - halfL - 1)), x1 = Math.min(n - 1, Math.ceil(cx + halfL + 1));
        const y0 = Math.max(floorY, Math.floor(cy - halfH - 2)), y1 = Math.min(n - 1, Math.ceil(cy + halfH + 2));
        const iL = 1 / Math.max(0.5, halfL), iH = 1 / Math.max(0.5, halfH);
        for (let y = y0; y <= y1; y++) {
          const row = y * n;
          for (let x = x0; x <= x1; x++) {
            const idx = row + x;
            if (kind[idx] !== 3) continue;
            const ox = x + 0.5 - cx, oy = (y + 0.5 - cy) - ox * tilt;
            const d2 = Math.abs(ox) * iL + Math.abs(oy) * iH;
            if (d2 >= 1) continue;
            if (d2 < 0.28) {
              d[idx] = mix(d[idx], colCore, clamp(alpha * 1.15, 0, 0.96));
            } else {
              d[idx] = mix(d[idx], colEdge, clamp((1 - d2) * alpha * 1.1, 0, 0.9));
            }
          }
        }
      };

      const cx0 = wx, cy0 = wy;
      let th = LR.range(0, TAU), aimX = wx, aimY = floorY + 6;
      const sparkCols = [STEEL[6], STEEL[5], TEMP[4], TEMP[3], TEMP[2]];

      return (t, dt) => {
        dt = Math.min(dt || 1 / 12, 0.25);
        for (const tp of g.input.taps()) {
          spinV += 9.5; swayV += (tp.x < 0.5 ? 1 : -1) * 5.8; pulse = 1;
          spawnSparks(tp.x * n, tp.y * n, sparkCols, 14);
        }
        if (g.input.down && g.input.inside) {
          aimX = g.input.x * n; aimY = g.input.y * n;
          swayV += (g.input.x - 0.5) * 28 * dt; spinV += 10 * dt; lastDrag = t;
          if (((t * 14) | 0) % 2 === 0) spawnSparks(aimX, aimY, sparkCols, 2);
        } else if (g.input.inside) {
          spinV += (g.input.x - 0.5) * 4.5 * dt;
        }
        swayV += (-swayA * 15 - swayV * 2.7) * dt; swayA = clamp(swayA + swayV * dt, -0.5, 0.5);
        spinV *= Math.exp(-2.1 * dt); pulse = Math.max(0, pulse - dt * 1.45);
        th += dt * (0.85 + spinV);

        d.set(bg);

        // Animated cold-silver sheen gliding across Damascus steel wall grain + tap shockwave (zero trig!)
        const sheenBand = ((t * 8 + th * 2) | 0) & 31;
        const pBand = (pulse * 28) | 0;
        for (let k = 0; k < wallSheenPx.length; k += 3) {
          const i = wallSheenPx[k], b = wallSheenPx[k + 1], lv = wallSheenPx[k + 2];
          if (((b - sheenBand) & 31) < 3) {
            d[i] = lv >= 4 ? STEEL[5] : STEEL[4];
          } else if (pulse > 0.2 && ((b - pBand) & 15) < 2) {
            d[i] = mix(d[i], TEMP[3], 0.55 * pulse);
          }
        }
        // Glinting bevel rim around the forged aperture (integer bucket math, zero trig!)
        const bBuck = ((th * 4.6) | 0) & 31;
        for (let k = 0; k < bevelPx.length; k += 3) {
          const i = bevelPx[k], b = bevelPx[k + 1], role = bevelPx[k + 2];
          const db = (b - bBuck) & 31;
          const hit = db < 3 || db > 29;
          if (role === 2) {
            if (pulse > 0.1 || hit) d[i] = pulse > 0.35 ? TEMP[4] : TEMP[3];
          } else if (hit) {
            d[i] = WHITE;
          }
        }

        // Dynamic angled skylight beam through the aperture
        const beamShift = Math.sin(th * 0.6) * 2.5 * s + swayA * 6 * s;
        for (let y = 5; y < sillY; y++) {
          const cxR = wx + beamShift * 0.35 + (y - wy) * 0.34, hw = 4.2 * s;
          const x0 = Math.max(0, Math.floor(cxR - hw)), x1 = Math.min(n - 1, Math.ceil(cxR + hw));
          const row = y * n;
          for (let x = x0; x <= x1; x++) {
            const idx = row + x;
            if (kind[idx] === 1) d[idx] = mix(d[idx], TEMP[2], 0.18 + pulse * 0.18);
          }
        }

        // Drifting metallic dust motes inside the skylight aperture
        for (const m of motes) {
          const mx = Math.round(m.x + fsin(t * m.sp + m.ph) * 2.2);
          const my = Math.round(m.y + fsin(t * m.sp * 0.7 + m.ph + 1.57) * 1.8);
          if (mx >= 0 && my >= 0 && mx < n && my < sillY && kind[my * n + mx] === 1) {
            const tw = fsin(t * 3.4 + m.ph);
            if (tw > 0.1) d[my * n + mx] = tw > 0.7 ? WHITE : TEMP[3];
          }
        }

        // Anvil Plinth quench vents pulsing with tempered glow
        for (const vx of vents) {
          const fl = 0.55 + 0.35 * fsin(t * 7 + vx) + pulse * 0.4;
          put(g, vx, sillY - 2, fl > 0.85 ? WHITE : TEMP[4]);
          put(g, vx - 1, sillY - 2, TEMP[2]); put(g, vx + 1, sillY - 2, TEMP[2]);
          K.glow(g, vx, sillY - 2, 2.8 * s, TEMP[2], 1, clamp(0.28 + pulse * 0.25, 0, 0.6));
        }

        // Sweeping razor-sharp specular & tempered light-blades cast onto the dark slate floor
        const sweep = Math.sin(th * 0.85) * 8.5 * s + swayA * 12 * s;
        const bladeBr = clamp(0.78 + 0.18 * Math.sin(th * 1.9) + pulse * 0.25, 0.55, 0.98);
        drawBladePool(wx + sweep, floorY + 5.2, 9.5 * s, 2.0 * s, 0.14, WHITE, TEMP[3], bladeBr);
        drawBladePool(wx - sweep * 0.65 + 5 * s, floorY + 9.2, 7.6 * s, 1.7 * s, -0.15, TEMP[4], TEMP[2], bladeBr * 0.92);
        drawBladePool(wx + sweep * 0.45 - 8.5 * s, floorY + 3.2, 6.0 * s, 1.4 * s, 0.12, STEEL[6], TEMP[3], bladeBr * 0.88);
        // Mirror Slate crisp vertical reflection of the hanging steel prism directly beneath
        if (vaultK === 'Mirror Slate') {
          const refX = wx + swayA * 5.5 * s;
          drawBladePool(refX, floorY + 7.2, 3.6 * s, 3.2 * s, 0, STEEL[6], TEMP[2], 0.56 + pulse * 0.22);
        }
        // Subtle razor glints dancing at the tips of the primary floor caustic
        put(g, Math.round(wx + sweep), floorY + 5, WHITE);
        put(g, Math.round(wx - sweep * 0.65 + 5 * s), floorY + 9, TEMP[4]);

        // Interactive drag caustic laser-blade focus
        if (t - lastDrag < 1.2) {
          const fade = Math.max(0, 1 - (t - lastDrag) / 1.2);
          drawBladePool(aimX, Math.max(floorY + 2, aimY), 8.0 * s, 2.0 * s, Math.sin(th) * 0.2, WHITE, TEMP[3], 0.92 * fade);
          drawStar(g, aimX, aimY, 2, WHITE, TEMP[3]);
        }

        // Hero Hanging Forged Damascus Prism (3 distinct bold collector silhouettes with unmistakable layered steel grain!)
        const cxc = cx0 + (Math.sin(t * 1.15) * 0.55 + swayA * 5.2) * s;
        const cyc = cy0 + 0.5 * s;
        // Braided cold-silver suspension wire from aperture crown
        const wireTop = Math.round(n * 0.08);
        const wireBot = Math.round(cyc - (forgeK === 'Katana Prism' ? 8.5 : 7.0) * s);
        for (let y = wireTop; y < wireBot; y++) {
          const f = (y - wireTop) / Math.max(1, wireBot - wireTop);
          put(g, Math.round(cx0 + (cxc - cx0) * f), y, (y & 1) ? STEEL[5] : STEEL[3]);
        }

        const specSpin = Math.cos(th * 1.5), glintHot = Math.abs(specSpin) > 0.78 || pulse > 0.25;
        const thWave = th * 1.3;
        const shadeDamascus = (nx, ny, bevelSide, spineDist) => {
          // High-contrast layered Damascus ripples on the forged steel blade (LUT-accelerated!)
          const wave = fsin(ny * 9.5 + nx * 4.5 + fsin(nx * 6.5 + thWave) * 1.8);
          if (spineDist < 0.11) return glintHot ? WHITE : STEEL[6];
          if (bevelSide > 0.58) return wave > 0.15 ? STEEL[6] : STEEL[4];
          if (bevelSide > 0.08) {
            return wave > 0.35 ? STEEL[5] : wave > -0.25 ? STEEL[3] : STEEL[1];
          }
          if (bevelSide > -0.34) {
            return wave > 0.35 ? STEEL[3] : wave > -0.2 ? STEEL[2] : STEEL[0];
          }
          return wave > 0.4 ? TEMP[2] : STEEL[0];
        };

        if (forgeK === 'Katana Prism') {
          // Tall diamond-beveled forged Damascus blade-prism with razor cutting edge & fuller spine
          const halfW = 5.4 * s, halfH = 9.4 * s;
          K.ell(Lr, cxc, cyc, halfW, halfH, (x, y, nx, ny) => {
            const dDia = Math.abs(nx) * 1.05 + Math.abs(ny);
            if (dDia > 1.02) return 0;
            if (dDia > 0.86) return (nx * specSpin - ny * 0.5 > 0) ? WHITE : TEMP[3];
            const bevel = (-nx * (0.78 + 0.3 * specSpin)) - ny * 0.2;
            return shadeDamascus(nx, ny, bevel, Math.abs(nx));
          });
          // Beveled forged steel crossguard hilt (2px crisp highlight + dark underside)
          const gy = Math.round(cyc - 3.8 * s), gw = Math.round(4.6 * s);
          for (let ox = -gw; ox <= gw; ox++) {
            const tip = Math.abs(ox) >= gw - 1;
            put(Lr, Math.round(cxc + ox), gy, tip ? TEMP[4] : STEEL[6]);
            put(Lr, Math.round(cxc + ox), gy + 1, tip ? TEMP[2] : STEEL[1]);
          }
        } else if (forgeK === 'Ringed Halberd') {
          // Forged Damascus steel sun-ring with razor outer bevel, hollow star cutout & spinning inner gyro blade
          const rOut = 7.4 * s;
          K.ell(Lr, cxc, cyc, rOut, rOut, (x, y, nx, ny) => {
            const r = Math.hypot(nx, ny);
            if (r > 1) return 0;
            if (r < 0.44) {
              const coreD = Math.abs(nx) + Math.abs(ny);
              if (coreD > 0.42) return 0;
              return coreD < 0.16 ? WHITE : (nx < 0 ? TEMP[4] : TEMP[2]);
            }
            if (r < 0.62) return 0;
            if (r > 0.86) return (-nx - ny > 0.1) ? WHITE : TEMP[3];
            const ang = Math.atan2(ny, nx) + th;
            const bevel = (-nx * 0.65 - ny * 0.45) + fsin(ang * 4) * 0.35;
            return shadeDamascus(nx, ny, bevel, Math.abs(r - 0.74) * 3.5);
          });
          for (let q = 0; q < 4; q++) {
            const a = th * 0.5 + q * (TAU / 4);
            const sx = cxc + Math.cos(a) * (rOut + 1.1), sy = cyc + Math.sin(a) * (rOut + 1.1);
            put(Lr, sx, sy, (q & 1) ? TEMP[4] : WHITE);
          }
        } else {
          // Twin Crescent: dual interlocking forged Damascus sickle-blades with crisp dark ripples & razor cold-silver outer edge
          const rC = 7.0 * s;
          const ca = Math.cos(th * 0.55), sa = Math.sin(th * 0.55);
          K.ell(Lr, cxc, cyc, rC, rC * 1.04, (x, y, nx, ny) => {
            const r = Math.hypot(nx, ny);
            if (r > 1) return 0;
            const core = Math.abs(nx) * 1.1 + Math.abs(ny);
            if (core < 0.34) return core < 0.14 ? WHITE : (nx - ny < 0 ? STEEL[6] : TEMP[3]);
            const rx = nx * ca - ny * sa, ry = nx * sa + ny * ca;
            const dL = Math.hypot(rx + 0.3, ry), dR = Math.hypot(rx - 0.3, ry);
            const inLeft = r > 0.5 && dL < 0.86 && rx < 0.12;
            const inRight = r > 0.5 && dR < 0.86 && rx > -0.12;
            if (!inLeft && !inRight) return 0;
            // Crisp 1px razor outer cutting edge; rippled layered Damascus steel body inside
            if (r > 0.87) return (inLeft ? WHITE : TEMP[4]);
            if (r < 0.57) return STEEL[0];
            const bevel = inLeft ? (0.48 - ry * 0.45) : (-0.28 - ry * 0.45);
            return shadeDamascus(rx, ry, bevel, Math.abs(r - 0.78) * 3.2);
          });
        }

        // Tempered aura glow behind the forged prism + crisp ink outline commit
        K.glow(g, cxc, cyc, 5.2 * s, TEMP[2], 2, 0.24 + pulse * 0.3);
        K.commit(g, Lr, INK);

        // Razor specular glint star at the hottest bevel point
        const starArm = Math.round((glintHot || pulse > 0.3 ? 3 : 2) * s);
        drawStar(g, cxc - 2.2 * s, cyc - 2.6 * s, starArm, WHITE, TEMP[3]);
        if (pulse > 0.25) drawStar(g, cxc + 2.2 * s, cyc + 2.5 * s, Math.round(2 * s), WHITE, STEEL[5]);

        // Forged sparks that bounce sharply off the dark slate floor!
        for (let i = sparks.length - 1; i >= 0; i--) {
          const sp = sparks[i];
          sp.x += sp.vx * dt; sp.y += sp.vy * dt; sp.vy += 18 * dt;
          if (sp.y >= floorY + 6 && sp.vy > 0) { sp.y = floorY + 6; sp.vy *= -0.45; sp.vx *= 0.8; }
          sp.life -= dt * 1.15;
          if (sp.life <= 0) { sparks.splice(i, 1); continue; }
          put(g, sp.x, sp.y, sp.life > 0.55 ? WHITE : sp.c);
          if (sp.life > 0.35) put(g, sp.x - sp.vx * 0.035, sp.y - sp.vy * 0.035, sp.c);
        }
      };
    }

    if (id === 1) {
      // LEGENDARY 2: Astral Orrery — midnight observatory dome & spinning celestial brass armillary prism
      const nebK = wpick(LR, [['Aurora Veil', 34], ['Crimson Rift', 33], ['Indigo Void', 33]]);
      const orrK = wpick(LR, [['Armillary', 34], ['Eclipse Disc', 33], ['Comet Cage', 33]]);
      const obsK = wpick(LR, [['Telescope', 34], ['Star Charts', 33], ['Hourglass', 33]]);
      const trimK = wpick(LR, [['Antique Brass', 50], ['Silver Astrolabe', 50]]);
      T(g, 'Nebula', nebK); T(g, 'Orrery', orrK); T(g, 'Observatory', obsK); T(g, 'Trim', trimK);

      const ROOM = pal('#0a0c1c #141834 #21284e #364070 #6270a4');
      const METAL = trimK === 'Antique Brass' ? BRASS : pal('#303a4e #607290 #9cb2d0 #d4e4f8 #ffffff');
      const NEB = nebK === 'Aurora Veil'
        ? pal('#091428 #123254 #1e7c8a #3cd4c4 #98f0e8 #a884f8')
        : nebK === 'Crimson Rift'
          ? pal('#160a22 #3c143c #882658 #d85284 #ff9eb0 #ffe4a4')
          : pal('#080d24 #12204c #223e84 #4e78c8 #a4c8f8 #ffe098');
      const floorY = Math.round(n * 0.74), wx = n * 0.5, wy = n * 0.36, wr = n * 0.31;
      const starMap = Array.from({ length: 28 }, (_, k) => ({
        x: Math.round(wx + (K.hash(k, 1, seed) - 0.5) * wr * 1.9),
        y: Math.round(wy + (K.hash(k, 2, seed) - 0.5) * wr * 1.7),
        ph: K.hash(k, 3, seed) * TAU, big: k < 6,
      }));
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        const i = y * n + x;
        const dx = x + 0.5 - wx, dy = y + 0.5 - wy;
        const inDome = y < n * 0.65 && (y < wy ? Math.hypot(dx, dy) <= wr : Math.abs(dx) <= wr);
        const rim = y < n * 0.65 && (y < wy ? Math.abs(Math.hypot(dx, dy) - wr) < 1.6 : Math.abs(Math.abs(dx) - wr) < 1.6);
        if (rim) {
          kind[i] = 2; bg[i] = dx + dy < 0 ? METAL[3] : METAL[1];
        } else if (inDome) {
          kind[i] = 1;
          const swirl = Math.sin(dx * 0.16 + dy * 0.12 + Math.sin(dy * 0.22 + seed) * 1.8);
          const lv = swirl > 0.55 ? 3 : swirl > 0.1 ? 2 : swirl > -0.45 ? 1 : 0;
          outside[i] = NEB[lv];
          if (nebK === 'Indigo Void') {
            const px = wx + wr * 0.42, py = wy - wr * 0.36, pr = Math.hypot(x - px, y - py);
            if (pr < 4.5 * s) outside[i] = pr < 3.2 * s && (x - px + y - py) < 0 ? NEB[4] : NEB[3];
            const ringD = Math.abs((x - px) * 0.45 + (y - py) * 0.9);
            if (ringD < 0.9 && pr > 4.2 * s && pr < 7.8 * s) outside[i] = NEB[5];
          }
          bg[i] = outside[i];
        } else if (y >= floorY) {
          kind[i] = 3;
          const row = y - floorY, plank = row % 2 === 0;
          bg[i] = trimK === 'Antique Brass'
            ? (plank ? hx('#261a24') : hx('#1a121c'))
            : (plank ? ROOM[1] : ROOM[0]);
          // compass circle etched on observatory floor
          const fr = Math.hypot((x - wx) * 0.7, (y - (floorY + 6.5)) * 1.5);
          if (Math.abs(fr - 9 * s) < 0.7 || Math.abs(fr - 4.5 * s) < 0.6) bg[i] = METAL[1];
        } else {
          kind[i] = 0;
          const panel = (x % 6 === 0) ? 0 : 1;
          bg[i] = ROOM[panel + (y > n * 0.64 ? 1 : 0)];
        }
      }
      // brass sill & observatory prop
      const sillY = Math.round(n * 0.65);
      for (let x = Math.round(wx - wr - 1); x <= Math.round(wx + wr + 1); x++) {
        put({ n, d: bg }, x, sillY, METAL[3]); put({ n, d: bg }, x, sillY + 1, METAL[1]);
      }
      const sb = { n, d: fg };
      if (obsK === 'Telescope') {
        const bx = Math.round(wx - wr * 0.65), by = sillY - 1;
        K.thick(sb, bx, by, bx - 2, by - 5, 1, METAL[1]);
        K.thick(sb, bx, by, bx + 2, by - 5, 1, METAL[1]);
        K.thick(sb, bx - 4, by - 4, bx + 5, by - 9, 2, METAL[2]);
        put(sb, bx + 5, by - 9, NEB[4]);
      } else if (obsK === 'Star Charts') {
        rect(sb, wx - wr * 0.75, sillY - 4, 11, 4, hx('#dcd0b0'));
        rect(sb, wx - wr * 0.75, sillY - 4, 11, 1, hx('#f4ead0'));
        put(sb, wx - wr * 0.75 + 3, sillY - 2, NEB[3]); put(sb, wx - wr * 0.75 + 7, sillY - 2, METAL[2]);
      } else {
        const hx0 = Math.round(wx + wr * 0.58), hy0 = sillY - 1;
        rect(sb, hx0 - 2, hy0 - 7, 5, 1, METAL[3]); rect(sb, hx0 - 2, hy0, 5, 1, METAL[2]);
        for (let k = 1; k < 7; k++) { const w = Math.abs(k - 3.5) * 0.65; for (let xx = -Math.round(w); xx <= Math.round(w); xx++) put(sb, hx0 + xx, hy0 - k, k > 3 ? NEB[4] : NEB[5]); }
      }
      let th = LR.range(0, TAU), aimX = wx, aimY = wy;
      const comets = [];
      return (t, dt) => {
        dt = Math.min(dt || 1 / 12, 0.25);
        for (const tp of g.input.taps()) {
          spinV += 9; pulse = 1;
          spawnSparks(tp.x * n, tp.y * n, [NEB[3], NEB[4], NEB[5], WHITE], 12);
          tapN++;
          comets.push({ x: wx - wr * 0.8 + K.hash(tapN, 5, 9) * wr * 1.4, y: wy - wr * 0.6, vx: (14 + K.hash(tapN, 6, 9) * 10) * s, vy: 7 * s, life: 1 });
        }
        if (g.input.down && g.input.inside) {
          aimX = g.input.x * n; aimY = g.input.y * n;
          swayV += (g.input.x - 0.5) * 24 * dt; spinV += 10 * dt; lastDrag = t;
          if (((t * 12) | 0) % 2 === 0) spawnSparks(aimX, aimY, [NEB[4], NEB[5], METAL[3]], 2);
        } else if (g.input.inside) spinV += (g.input.x - 0.5) * 3.5 * dt;
        swayV += (-swayA * 12 - swayV * 2.5) * dt; swayA = clamp(swayA + swayV * dt, -0.5, 0.5);
        spinV *= Math.exp(-2.0 * dt); pulse = Math.max(0, pulse - dt * 1.3);
        th += dt * (0.9 + spinV);

        d.set(bg);
        // animated nebula shimmer & twinkling stars inside dome
        for (const st of starMap) {
          const i = st.y * n + st.x;
          if (st.x < 0 || st.y < 0 || st.x >= n || st.y >= n || kind[i] !== 1) continue;
          const tw = Math.sin(t * 2.8 + st.ph);
          if (tw > -0.2) d[i] = tw > 0.65 ? WHITE : NEB[4];
          if (st.big && tw > 0.35) { put(g, st.x + 1, st.y, NEB[3]); put(g, st.x - 1, st.y, NEB[3]); }
        }
        // shooting stars in dome
        for (let i = comets.length - 1; i >= 0; i--) {
          const cm = comets[i]; cm.x += cm.vx * dt; cm.y += cm.vy * dt; cm.life -= dt * 1.5;
          if (cm.life <= 0) { comets.splice(i, 1); continue; }
          for (let q = 0; q < 5; q++) {
            const cx1 = Math.round(cm.x - cm.vx * 0.03 * q), cy1 = Math.round(cm.y - cm.vy * 0.03 * q);
            if (cx1 >= 0 && cy1 >= 0 && cx1 < n && cy1 < n && kind[cy1 * n + cx1] === 1) d[cy1 * n + cx1] = q === 0 ? WHITE : NEB[4];
          }
        }
        // ambient shooting star every few seconds
        const ssPh = frac(t * 0.22 + seed * 0.01);
        if (ssPh < 0.25) {
          const u = ssPh / 0.25, sx = wx - wr * 0.55 + u * wr * 1.1, sy = wy - wr * 0.55 + u * wr * 0.45;
          for (let q = 0; q < 4; q++) { const xx = Math.round(sx - q * 1.4), yy = Math.round(sy - q * 0.6); if (xx >= 0 && yy >= 0 && xx < n && yy < n && kind[yy * n + xx] === 1) d[yy * n + xx] = q ? NEB[4] : WHITE; }
        }
        // starlight constellation pool cast onto the observatory floor
        for (let k = 0; k < 7; k++) {
          const a = th * 0.45 + k * TAU / 7, fx = Math.round(wx + Math.cos(a) * 14 * s + swayA * 8 * s), fy = Math.round(floorY + 5.5 + Math.sin(a) * 3.8 * s);
          if (fy >= floorY && fy < n && fx > 0 && fx < n - 1) {
            const gc = k & 1 ? NEB[4] : NEB[5];
            d[fy * n + fx] = WHITE;
            if (fx > 0) d[fy * n + fx - 1] = mix(d[fy * n + fx - 1], gc, 0.55);
            if (fx < n - 1) d[fy * n + fx + 1] = mix(d[fy * n + fx + 1], gc, 0.55);
            if (fy > floorY) d[(fy - 1) * n + fx] = mix(d[(fy - 1) * n + fx], gc, 0.55);
            if (fy < n - 1) d[(fy + 1) * n + fx] = mix(d[(fy + 1) * n + fx], gc, 0.55);
          }
        }
        for (let i = 0; i < n * n; i++) if (fg[i]) d[i] = fg[i];

        // central hanging brass/silver orrery & living star crystal
        const cxc = wx + swayA * 4.5 * s, cyc = wy + 1 * s;
        for (let y = Math.round(wy - wr + 1); y < cyc - 8 * s; y++) put(g, Math.round(wx + (cxc - wx) * ((y - (wy - wr)) / Math.max(1, cyc - (wy - wr)))), y, METAL[2]);
        const rOrb = 8.2 * s;
        if (orrK === 'Armillary') {
          // two spinning tilted brass rings + blazing crystal core
          for (let q = 0; q < 36; q++) {
            const a = q * TAU / 36;
            const x1 = cxc + Math.cos(a) * rOrb, y1 = cyc + Math.sin(a) * rOrb * (0.35 + 0.45 * Math.abs(Math.cos(th * 0.7)));
            const x2 = cxc + Math.cos(a + th) * rOrb * 0.78, y2 = cyc + Math.sin(a + th) * rOrb * 0.92;
            put(Lr, x1, y1, Math.sin(a) > 0 ? METAL[3] : METAL[1]);
            put(Lr, x2, y2, Math.cos(a + th) > 0 ? METAL[4] : METAL[2]);
          }
          K.ell(Lr, cxc, cyc, 3.2 * s, 4.2 * s, (x, y, nx, ny) => Math.abs(nx) + Math.abs(ny) < 1.1 ? (nx + ny < 0 ? WHITE : NEB[4]) : 0);
        } else if (orrK === 'Eclipse Disc') {
          K.ell(Lr, cxc, cyc, 6.2 * s, 6.2 * s, (x, y, nx, ny) => {
            const r = Math.hypot(nx, ny);
            return r > 0.76 ? (nx + ny < 0 ? WHITE : NEB[5]) : ROOM[0];
          });
          // orbiting moon bead
          const mx = cxc + Math.cos(th * 1.4) * (rOrb + 1.5), my = cyc + Math.sin(th * 1.4) * 3.2 * s;
          K.ell(Lr, mx, my, 1.8 * s, 1.8 * s, (x, y, nx, ny) => nx + ny < 0 ? WHITE : NEB[4]);
        } else {
          // Comet Cage: faceted star-prism with 3 orbiting moons
          K.ell(Lr, cxc, cyc, 4.5 * s, 6.5 * s, (x, y, nx, ny) => Math.abs(nx) * 1.1 + Math.abs(ny) < 1.15 ? (nx < 0 ? NEB[4] : NEB[3]) : 0);
          for (let m = 0; m < 3; m++) {
            const a = th * (1.2 + m * 0.4) + m * 2.1;
            const mx = cxc + Math.cos(a) * (rOrb * (0.75 + m * 0.14)), my = cyc + Math.sin(a) * (3.2 + m) * s;
            put(Lr, mx, my, WHITE); put(Lr, mx - Math.sin(a) * 1.5, my + Math.cos(a) * 0.7, METAL[3]);
          }
        }
        K.glow(g, cxc, cyc, 6.5 * s, orrK === 'Eclipse Disc' ? NEB[5] : NEB[4], 2, 0.34 + pulse * 0.28);
        K.commit(g, Lr, ROOM[0]);
        drawStar(g, cxc, cyc, Math.round((pulse > 0.3 ? 4 : 2) * s), WHITE, NEB[5]);

        for (let i = sparks.length - 1; i >= 0; i--) {
          const sp = sparks[i]; sp.x += sp.vx * dt; sp.y += sp.vy * dt; sp.life -= dt * 1.1;
          if (sp.life <= 0) { sparks.splice(i, 1); continue; }
          put(g, sp.x, sp.y, sp.life > 0.5 ? WHITE : sp.c);
        }
      };
    }

    // LEGENDARY 3: Greenhouse Rain — Victorian conservatory sun-shower, wet terracotta, dewdrop crystal & double rainbow
    const ghK = wpick(LR, [['Iron Dome', 34], ['Apex Roof', 33], ['Arch Alcove', 33]]);
    const botK = wpick(LR, [['Hanging Ferns', 34], ['Orchids', 33], ['Monstera', 33]]);
    const showK = wpick(LR, [['Double Arc', 34], ['Sunbreak', 33], ['Misty Downpour', 33]]);
    const ironK = wpick(LR, [['Verdigris', 50], ['Wrought Charcoal', 50]]);
    T(g, 'Glasshouse', ghK); T(g, 'Botanicals', botK); T(g, 'Sunshower', showK); T(g, 'Ironwork', ironK);

    const IRON = ironK === 'Verdigris'
      ? pal('#142826 #264c46 #40786c #6aa89a')
      : pal('#141822 #262e3e #404c62 #6a7890');
    const TILE = ironK === 'Verdigris'
      ? pal('#2e120c #642c1c #9a4a30 #cc7854 #f0b48a')
      : pal('#1a2228 #34444e #546a76 #849ca6 #bed0d6');
    const SKY = pal('#38526e #587896 #88a8be #d4d8c8 #ffe8a8');
    const LEAF = pal('#163420 #265c32 #428c46 #76be64 #b6e088');
    const floorY = Math.round(n * 0.72), wx = n * 0.5;

    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const i = y * n + x;
      if (y >= floorY) {
        kind[i] = 3;
        const row = y - floorY, checker = ((Math.floor(x / 4) + Math.floor(row / 3)) & 1);
        const seam = row % 3 === 0 || x % 4 === 0;
        bg[i] = seam ? TILE[0] : checker ? TILE[2] : TILE[1];
      } else {
        let isFrame = false;
        if (ghK === 'Iron Dome') {
          const r = Math.hypot((x - wx) * 0.85, (y - floorY * 0.65) * 1.15);
          isFrame = x < 3 || x >= n - 3 || y < 3 || Math.abs(r - n * 0.44) < 1.1 || Math.abs(x - wx) < 0.7 || Math.abs(x - n * 0.22) < 0.7 || Math.abs(x - n * 0.78) < 0.7 || y === Math.round(n * 0.42);
        } else if (ghK === 'Apex Roof') {
          const peak = Math.abs(x - wx) * 0.72 + 4;
          isFrame = x < 3 || x >= n - 3 || y < peak || Math.abs(y - peak) < 1.5 || Math.abs(y - (peak + 11)) < 0.9 || Math.abs(x - wx) < 0.7 || Math.abs(x - n * 0.25) < 0.7 || Math.abs(x - n * 0.75) < 0.7;
        } else {
          const arch = Math.hypot(x - wx, y - n * 0.36);
          isFrame = x < 4 || x >= n - 4 || y < 3 || (y < n * 0.36 && arch > n * 0.38) || Math.abs(arch - n * 0.38) < 1.4 || Math.abs(x - n * 0.24) < 0.8 || Math.abs(x - n * 0.76) < 0.8 || y === Math.round(n * 0.56);
        }
        if (isFrame) {
          kind[i] = 2;
          const solidSpandrel = (ghK === 'Arch Alcove' && y < n * 0.36 && Math.hypot(x - wx, y - n * 0.36) > n * 0.395) || (ghK === 'Apex Roof' && y < Math.abs(x - wx) * 0.72 + 2.5);
          bg[i] = (x < 2 || x >= n - 2) ? IRON[0] : solidSpandrel ? ((x % 4 === 0) ? IRON[2] : IRON[1]) : ((x + y) & 1 ? IRON[1] : IRON[2]);
        } else {
          kind[i] = 1;
          const v = y / floorY;
          let c = v < 0.28 ? SKY[0] : v < 0.58 ? SKY[1] : v < 0.82 ? SKY[2] : SKY[3];
          // misty garden trees at bottom of glasshouse
          const bush = floorY - 3 - Math.round((4 + 3 * Math.sin(x * 0.35 + seed) + 2 * Math.cos(x * 0.19)) * s);
          if (y >= bush) c = y === bush ? LEAF[2] : LEAF[1];
          // double rainbow arc in the mist
          if (showK === 'Double Arc') {
            const rr = Math.hypot(x - (wx + 6), y - (floorY + 2));
            const b1 = rr - n * 0.44, b2 = rr - n * 0.57;
            if (b1 >= 0 && b1 < 4.5 && y < bush) c = mix(c, SPEC[clamp(Math.floor(b1 * 1.35), 0, 5)], 0.58);
            if (b2 >= 0 && b2 < 3 && y < bush) c = mix(c, SPEC[clamp(5 - Math.floor(b2 * 2), 0, 5)], 0.32);
          }
          outside[i] = c; bg[i] = c;
        }
      }
    }
    // conservatory botanicals on sill / hanging
    const sb = { n, d: fg };
    if (botK === 'Hanging Ferns') {
      for (const fx of [Math.round(n * 0.16), Math.round(n * 0.84)]) {
        for (let k = 0; k < 5; k++) {
          const ang = (k - 2) * 0.35 + Math.PI * 0.5;
          for (let q = 0; q < 9; q++) { put(sb, fx + Math.cos(ang) * q, 5 + Math.sin(ang) * q + q * 0.3, q & 1 ? LEAF[3] : LEAF[2]); }
        }
      }
      for (const px of [Math.round(n * 0.16), Math.round(n * 0.82)]) {
        rect(sb, px - 2, floorY - 4, 5, 4, hx('#b85c38'));
        K.ell(sb, px, floorY - 6, 4, 3, (x, y, nx, ny) => ny < 0 ? LEAF[3] : LEAF[2]);
      }
    } else if (botK === 'Orchids') {
      const flC = pal('#ff6a98 #ffa4c8 #c878ff #fff2b8');
      for (const [px, col] of [[Math.round(n * 0.18), flC[0]], [Math.round(n * 0.82), flC[2]]]) {
        rect(sb, px - 2, floorY - 4, 5, 4, hx('#d07448'));
        K.thick(sb, px, floorY - 4, px + (px < wx ? 3 : -3), floorY - 13, 1, LEAF[2]);
        for (let b = 0; b < 3; b++) {
          const bx = px + (px < wx ? b + 1 : -b - 1), by = floorY - 8 - b * 2.5;
          K.ell(sb, bx, by, 2.2, 1.8, (x, y, nx, ny) => Math.hypot(nx, ny) < 0.45 ? flC[3] : col);
        }
      }
    } else {
      for (const px of [Math.round(n * 0.18), Math.round(n * 0.82)]) {
        rect(sb, px - 3, floorY - 4, 6, 4, hx('#705038'));
        K.ell(sb, px, floorY - 9, 5.5, 5, (x, y, nx, ny) => (Math.abs(ny - 0.1) < 0.18 && Math.abs(nx) > 0.35) ? 0 : nx + ny < -0.2 ? LEAF[3] : LEAF[1]);
      }
    }
    const rainDrops = Array.from({ length: showK === 'Misty Downpour' ? 38 : 24 }, (_, k) => ({
      x: K.hash(k, 1, seed) * n, y: K.hash(k, 2, seed) * floorY, sp: (22 + K.hash(k, 3, seed) * 14) * s, len: 2 + (k % 3),
    }));
    const ripples = [];
    const cTop = Math.round(n * 0.22), cH = Math.round(n * 0.24);
    let th = LR.range(0, TAU), beamX = wx;

    return (t, dt) => {
      dt = Math.min(dt || 1 / 12, 0.25);
      for (const tp of g.input.taps()) {
        spinV += 8; swayV += (tp.x < 0.5 ? 1 : -1) * 5.5; pulse = 1;
        spawnSparks(tp.x * n, tp.y * n, SPEC, 10);
        ripples.push({ x: clamp(tp.x * n, 6, n - 6), y: clamp(Math.max(floorY + 3, tp.y * n), floorY + 2, n - 3), r: 1, life: 1 });
      }
      if (g.input.down && g.input.inside) {
        beamX = g.input.x * n; swayV += (g.input.x - 0.5) * 26 * dt; spinV += 8 * dt; lastDrag = t;
      } else if (g.input.inside) spinV += (g.input.x - 0.5) * 4 * dt;
      swayV += (-swayA * 14 - swayV * 2.6) * dt; swayA = clamp(swayA + swayV * dt, -0.5, 0.5);
      spinV *= Math.exp(-2.2 * dt); pulse = Math.max(0, pulse - dt * 1.4);
      th += dt * (0.85 + spinV);

      d.set(bg);
      // golden sunbreak shaft cutting diagonally across glasshouse
      const bx0 = t - lastDrag < 1.2 ? beamX : wx + Math.sin(t * 0.4) * 5;
      const rayStr = showK === 'Sunbreak' ? 0.34 : 0.2;
      for (let y = 4; y < n; y++) {
        const cxR = bx0 + (y - n * 0.35) * 0.38, hw = 6 + y * 0.12;
        const x0 = Math.max(0, Math.floor(cxR - hw)), x1 = Math.min(n - 1, Math.ceil(cxR + hw));
        for (let x = x0; x <= x1; x++) {
          const i = y * n + x;
          if (kind[i] === 1 || kind[i] === 3) d[i] = mix(d[i], SKY[4], rayStr * (kind[i] === 3 ? 1.3 : 0.85));
        }
      }
      // animated rain streaks outside glass panes
      for (const rd of rainDrops) {
        const ry = (rd.y + t * rd.sp) % floorY, rx = (rd.x - t * rd.sp * 0.28 + n * 4) % n;
        for (let q = 0; q < rd.len; q++) {
          const xx = Math.round(rx + q * 0.3), yy = Math.round(ry - q);
          if (xx >= 0 && yy >= 0 && xx < n && yy < floorY && kind[yy * n + xx] === 1) d[yy * n + xx] = mix(d[yy * n + xx], WHITE, q === 0 ? 0.72 : 0.38);
        }
      }
      // liquid caustic rainbow shimmer & ripples on wet terracotta tiles
      for (let k = 0; k < 7; k++) {
        const rx = wx + Math.sin(th * 0.7 + k * 0.9) * 14 * s + swayA * 8 * s, ry = floorY + 3 + (k % 3) * 3.5;
        K.ell(g, rx, ry, 3.2 * s, 1.4 * s, (x, y, nx, ny) => kind[y * n + x] === 3 ? mix(d[y * n + x], SPEC[(k + ((nx > 0) ? 1 : 0)) % 6], 0.65) : 0);
      }
      // ambient + tap puddle ripples
      const ar = frac(t * 0.55) * 7 * s;
      K.ell(g, wx - 4, floorY + 7, ar, ar * 0.45, (x, y, nx, ny) => Math.abs(Math.hypot(nx, ny) - 0.88) < 0.16 && kind[y * n + x] === 3 ? mix(d[y * n + x], WHITE, 0.55 * (1 - ar / (7 * s))) : 0);
      for (let i = ripples.length - 1; i >= 0; i--) {
        const rp = ripples[i]; rp.r += 14 * dt; rp.life -= dt * 0.9;
        if (rp.life <= 0) { ripples.splice(i, 1); continue; }
        K.ell(g, rp.x, rp.y, rp.r, rp.r * 0.48, (x, y, nx, ny) => Math.abs(Math.hypot(nx, ny) - 0.88) < 0.22 && kind[y * n + x] === 3 ? mix(d[y * n + x], SPEC[(i * 2) % 6], 0.7 * rp.life) : 0);
      }
      for (let i = 0; i < n * n; i++) if (fg[i]) d[i] = fg[i];

      // hanging dewdrop faceted crystal with dangling rain-beads
      const cxc = wx + (Math.sin(t * 1.1) * 0.7 + swayA * 5.5) * s;
      for (let y = 4; y < cTop; y++) put(g, Math.round(wx + (cxc - wx) * (y / cTop)), y, IRON[3]);
      const Wd = 4.6 * s;
      for (let y = cTop; y < cTop + cH; y++) {
        const v = (y + 0.5 - cTop) / cH;
        const w = v < 0.58 ? Wd * Math.pow(v / 0.58, 0.8) : Wd * Math.sqrt(Math.max(0, 1 - Math.pow((v - 0.58) / 0.42, 2)));
        for (let x = Math.round(cxc - w); x < Math.round(cxc + w); x++) {
          const nx = clamp((x + 0.5 - cxc) / Math.max(0.5, w), -1, 1), l = Math.cos(Math.asin(nx) + th) * 0.7;
          const col = l > 0.45 ? WHITE : l > 0.05 ? GLASS[3] : l > -0.35 ? SPEC[(Math.floor((v * 5 + th)) % 6 + 6) % 6] : GLASS[1];
          put(Lr, x, y, mix(col, GLASS[3], 0.35));
        }
      }
      // glistening drop falling off bottom tip
      const dropV = frac(t * 0.75);
      if (dropV < 0.6) put(Lr, Math.round(cxc), Math.round(cTop + cH + dropV * 12), WHITE);
      K.glow(g, cxc, cTop + cH * 0.5, 5.2 * s, SKY[4], 2, 0.32 + pulse * 0.25);
      K.commit(g, Lr, IRON[0]);
      drawStar(g, cxc - 1.5 * s, cTop + cH * 0.35, Math.round((pulse > 0.3 ? 3 : 2) * s), WHITE, SKY[4]);

      for (let i = sparks.length - 1; i >= 0; i--) {
        const sp = sparks[i]; sp.x += sp.vx * dt; sp.y += sp.vy * dt; sp.vy += 10 * dt; sp.life -= dt * 1.1;
        if (sp.life <= 0) { sparks.splice(i, 1); continue; }
        put(g, sp.x, sp.y, sp.life > 0.5 ? WHITE : sp.c);
      }
    };
  }


  // ---------------------------------------------------------------------------------------------------------
  // Noodle Soup: a steaming bowl of noodle soup seen from above, with varied serving layouts, broths, toppings & lighting.
  // Light: warm lamp, lantern, sunlight or midnight neon-lit counter; broth highlights and egg/moon yolk are the brightest points.
  const TABLES = {
    Check: [pal('#2a1418 #602a30 #975550 #c18c7e'), pal('#2c2420 #8a7a6a #c8b8a0 #e8dcc6')],
    Blue: [pal('#0e142a #243d67 #406e9c #73a1c1'), pal('#22242a #7a7e88 #b8bcc4 #dcdee2')],
    Wood: [pal('#270d07 #5f2e17 #925b35 #b9926e'), null],
    Mat: [pal('#2a2008 #5a4614 #8a7032 #b4986a'), null],
    Slate: [pal('#12141e #242838 #3b4156 #5c647e'), null],
  };
  const BROTHS = {
    Shoyu: pal('#3a1a0a #6a3414 #94561f #c4823e #f0c070'),
    Miso: pal('#4a2c14 #8a5a2c #b8834c #d8aa70 #f6dcae'),
    Tonkotsu: pal('#7a6448 #b49c76 #d8c4a0 #ecdec0 #fff8e8'),
    Spicy: pal('#4a1006 #8a240c #c03e14 #e0702c #ffc070'),
    Matcha: pal('#1a301e #2f5c38 #4d864c #7eb46e #c4e29a'),
  };
  const BOWLS = {
    'Blue Rings': { body: pal('#3a4250 #b8bcc4 #e8e6e0 #f4f1e8'), pat: hx('#2c5aa0'), kind: 'rings' },
    Waves: { body: pal('#3a4250 #b8bcc4 #e8e6e0 #f4f1e8'), pat: hx('#2c5aa0'), kind: 'waves' },
    Red: { body: pal('#3a0c0c #7a1a16 #b42c22 #e05a40'), pat: hx('#1c0a0a'), kind: 'rim' },
    Speckled: { body: pal('#3e3428 #a8987c #d8cbb0 #efe6d2'), pat: hx('#6a5038'), kind: 'speckle' },
    Obsidian: { body: pal('#141218 #2a2834 #464252 #6c687c'), pat: hx('#e0b44a'), kind: 'rim' },
  };
  const NOODLE = pal('#7a5c22 #b8903e #e2c27a #fff0c8'), NOODLE_GLINT = hx('#fffbee'), STEAM = hx('#d4e2f2');

  // ---- Noodle Soup Legendary Renderer ----
  function makeNoodleSoupLeg(leg, U, g) {
    const { n, d } = g, s = n / 40, LR = leg.R, id = leg.id, Lr = K.layer(n);
    const seed = LR.int(1, 999);
    const cx = n * 0.46, cy = n * 0.5, rb = n * 0.385, rIn = rb * 0.83, rBr = rb * 0.74;
    const restX = n * 0.87, restY = n * 0.52;
    const bg = new Uint32Array(n * n), brothM = new Uint8Array(n * n), noodM = new Uint8Array(n * n), nood = [];
    const nAng = LR.range(0, TAU), noodleSkew = LR.range(-0.6, 0.6);
    const ncx = cx - Math.cos(nAng) * rBr * 0.16, ncy = cy - Math.sin(nAng) * rBr * 0.16;

    // Shared interactive state (deterministic counters only, zero R calls in frame)
    let lift = -1, nextLift = 2.6 + (seed % 15) * 0.12, pick = [cx, cy], tapN = 0;
    let swirlOff = 0, swirlV = 0, dragX = restX, dragY = restY, dragOn = false, lastDragX = restX, lastDragY = restY, flare = 0;
    const ripples = [], sparks = [];
    const pickDet = () => {
      tapN++;
      const a = noodleSkew + (K.hash(tapN, 1, seed) - 0.5) * 2.2 + Math.PI * 0.25;
      const r = rBr * (0.06 + K.hash(tapN, 2, seed) * 0.28);
      return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
    };
    const addRipple = (rx, ry, col) => {
      ripples.push({ x: rx, y: ry, r: 0.8 * s, life: 1, c: col });
      if (ripples.length > 10) ripples.shift();
    };
    const addSparks = (px, py, cols, cnt) => {
      for (let k = 0; k < cnt; k++) {
        tapN++;
        const a = K.hash(tapN, k, 91) * TAU, sp = (6 + K.hash(tapN, k, 93) * 12) * s;
        sparks.push({ x: px, y: py, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 3 * s, life: 1, c: cols[tapN % cols.length] });
      }
      if (sparks.length > 32) sparks.splice(0, sparks.length - 32);
    };

    // Build legendary-specific palettes, static base, and animated props
    let BR, NOOD_P, glintC, steamC, stickC1, stickC2, stickTip, ink, crackPx = [], emberPx = [], emberSparks = [], starPts = [], fireflies = [], bubbles = [], goldFlakes = [];
    let hearthK = '', fireK = '', cosK = '', moonK = '', porcK = '';

    if (id === 0) {
      // LEGENDARY 1: Kintsugi Gold — antique porcelain repaired with molten gold on urushi lacquer
      porcK = wpick(LR, [['Celadon', 34], ['Ivory Crackle', 33], ['Indigo Cobalt', 33]]);
      const lacK = wpick(LR, [['Gold Dust', 34], ['Vermilion Tray', 33], ['Wave Inlay', 33]]);
      const garnK = wpick(LR, [['Gold Leaf', 34], ['Yuzu Blossom', 33], ['Twin Lotus', 33]]);
      const brK = wpick(LR, [['Amber Dashi', 50], ['Smoked Tea', 50]]);
      T(g, 'Porcelain', porcK); T(g, 'Lacquer', lacK); T(g, 'Garnish', garnK); T(g, 'Broth', brK);

      ink = hx('#0c0a14');
      const GOLD = pal('#6e480a #b8841e #ecc04a #ffe888 #fff8d0');
      const PORC = porcK === 'Celadon'
        ? pal('#283a36 #6e8c82 #a4bfb4 #d4e6dc')
        : porcK === 'Ivory Crackle'
          ? pal('#403830 #a89c88 #ded4c2 #f6f0e4')
          : pal('#141c38 #28427a #486cb0 #86aae0');
      BR = brK === 'Amber Dashi'
        ? pal('#3a2008 #744412 #b07224 #dfa446 #ffe088')
        : pal('#24120c #542c1a #824a2c #b4784a #e8b878');
      NOOD_P = pal('#785414 #c4922c #f0c858 #fff2a8');
      glintC = WHITE; steamC = hx('#f4e8c8');
      stickC1 = hx('#1a141c'); stickC2 = hx('#362c3a'); stickTip = GOLD[3];

      // lacquer table background
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        let c = hx('#12131e');
        if (lacK === 'Vermilion Tray') {
          const edge = x < 3 || x >= n - 3 || y < 3 || y >= n - 3;
          const rim = x === 3 || x === n - 4 || y === 3 || y === n - 4;
          c = edge ? hx('#6e1a18') : rim ? GOLD[2] : ((x + y) & 1) ? hx('#1c1216') : hx('#160e12');
        } else if (lacK === 'Wave Inlay') {
          const wx = (x % 10) - 5, wy = (y % 7) - 5, wr = Math.hypot(wx, wy);
          c = (Math.abs(wr - 4.2) < 0.65 || Math.abs(wr - 2.3) < 0.65) ? hx('#2a364e') : hx('#101322');
        } else {
          const sp = K.hash(x, y, seed);
          c = sp < 0.03 ? GOLD[2] : sp < 0.08 ? GOLD[0] : ((x + y) % 5 === 0 ? hx('#181926') : hx('#11121c'));
        }
        bg[y * n + x] = c;
      }
      K.ell({ n, d: bg }, cx + 2.5 * s, cy + 2.5 * s, rb + 1, rb + 1, (x, y) => shade(bg[y * n + x], 0.55));
      d.set(bg);
      // porcelain bowl + dramatic branching molten-gold kintsugi cracks
      const crackAngles = [0.35, 1.65, 2.75, 4.15, 5.35];
      const isCrack = (r, a) => {
        for (const ca of crackAngles) {
          const w = ca + Math.sin(r * 14 + ca * 4) * 0.16;
          if (Math.abs(a - w) < 0.075 && r > 0.7) return true;
          // secondary gold fork branching off main seam
          const fork = ca + 0.24 + (r - 0.85) * 0.9;
          if (r > 0.82 && Math.abs(a - fork) < 0.055) return true;
        }
        return false;
      };
      K.ell(g, cx, cy, rb, rb, (x, y, nx, ny) => {
        const r = Math.hypot(nx, ny), lit = -nx * 0.6 - ny * 0.8;
        const a = ((Math.atan2(ny, nx) % TAU) + TAU) % TAU;
        if (isCrack(r, a) || Math.abs(r - 0.96) < 0.025) { crackPx.push(y * n + x); return GOLD[3]; }
        return r > 0.94 ? PORC[1] : lit > 0.45 && r > 0.88 ? PORC[3] : PORC[2];
      });
      K.ell(g, cx, cy, rIn, rIn, (x, y, nx, ny) => {
        const lit = nx * 0.6 + ny * 0.8, r = Math.hypot(nx, ny), a = ((Math.atan2(ny, nx) % TAU) + TAU) % TAU;
        if (isCrack(r, a)) { crackPx.push(y * n + x); return GOLD[2]; }
        return lit > 0.3 ? PORC[2] : PORC[1];
      });
      K.ell(g, cx, cy, rBr, rBr, (x, y, nx, ny) => { const r = Math.hypot(nx, ny); return r > 0.9 ? BR[1] : (((x * 3 + y * 5) >> 2) % 5 === 0 && r > 0.45) ? BR[3] : BR[2]; });
      const snap = d.slice();
      // golden noodles
      const nr = rBr * 0.82, ca = Math.cos(noodleSkew), sa = Math.sin(noodleSkew);
      for (let y = Math.floor(ncy - nr); y <= ncy + nr; y++) for (let x = Math.floor(ncx - nr); x <= ncx + nr; x++) {
        const dx = x + 0.5 - ncx, dy = y + 0.5 - ncy, rr = Math.hypot(dx, dy) / nr;
        if (rr > 1 || x < 0 || y < 0 || x >= n || y >= n) continue;
        const u = dx * ca + dy * sa, v = -dx * sa + dy * ca, bw = 2 * s, wave = v + Math.sin(u * 0.38 / s + Math.floor(v / bw) * 1.3) * 1.1 * s;
        const band = Math.floor(wave / bw), sub = wave / bw - band;
        if (rr > 0.78 && K.hash(band, Math.floor(u / 3), seed) < (rr - 0.78) * 4.5) continue;
        d[y * n + x] = sub < 0.42 ? NOOD_P[3] : sub < 0.8 ? NOOD_P[2] : NOOD_P[1];
        noodM[y * n + x] = 1;
      }
      // gilded toppings
      const at = (a, r) => [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
      const [ex, ey] = at(nAng - 0.5, rBr * 0.54);
      K.ell(Lr, ex, ey, 4.2 * s, 3.5 * s, (x, y, nx, ny) => {
        const r = Math.hypot(nx * 1.65, ny * 1.6);
        return r < 0.58 ? GOLD[2] : r < 0.9 ? GOLD[3] : nx + ny < -0.3 ? WHITE : hx('#eee6d4');
      });
      K.commit(g, Lr, BR[0]);
      const [gx, gy] = at(nAng + 0.85, rBr * 0.52);
      if (garnK === 'Yuzu Blossom') {
        K.ell(Lr, gx, gy, 3.6 * s, 3.6 * s, (x, y, nx, ny) => {
          const r = Math.hypot(nx, ny), a = Math.atan2(ny, nx);
          return r > 0.82 ? hx('#f4c830') : Math.abs(Math.sin(a * 4)) < 0.18 ? hx('#fff4c4') : hx('#ffe068');
        });
        K.commit(g, Lr, BR[0]);
        const [bx, by] = at(nAng - 1.55, rBr * 0.62);
        for (let p = 0; p < 5; p++) { const pa = p * TAU / 5; K.ell(Lr, bx + Math.cos(pa) * 1.6 * s, by + Math.sin(pa) * 1.6 * s, 1.3 * s, 1.3 * s, () => hx('#f8a8c0')); }
        put(Lr, bx, by, GOLD[3]); K.commit(g, Lr, BR[0]);
      } else if (garnK === 'Twin Lotus') {
        for (let k = 0; k < 2; k++) {
          const lx = gx + (k ? 2.4 * s : -1.8 * s), ly = gy + (k ? -1.8 * s : 1.4 * s);
          K.ell(Lr, lx, ly, 3.3 * s, 3.3 * s, (x, y, nx, ny) => {
            const r = Math.hypot(nx, ny), a = Math.atan2(ny, nx);
            if (r > 0.25 && r < 0.68 && Math.abs(Math.sin(a * 3.5)) < 0.28) return BR[1];
            return r > 0.88 ? GOLD[2] : hx('#f0e4cc');
          });
          K.commit(g, Lr, BR[0]);
        }
      } else {
        // Gold leaf flakes + seared chashu with gold accent
        K.ell(Lr, gx, gy, 3.8 * s, 3.1 * s, (x, y, nx, ny) => Math.hypot(nx, ny) > 0.8 ? hx('#6e361a') : hx('#d89a7e'));
        K.commit(g, Lr, BR[0]);
      }
      goldFlakes = Array.from({ length: garnK === 'Gold Leaf' ? 14 : 7 }, (_, k) => ({ a: K.hash(k, 1, seed) * TAU, r: (0.25 + K.hash(k, 2, seed) * 0.65) * rBr, sp: 0.03 + K.hash(k, 3, seed) * 0.05 }));
      for (let i = 0; i < n * n; i++) brothM[i] = d[i] === snap[i] && (snap[i] === BR[1] || snap[i] === BR[2] || snap[i] === BR[3]) ? 1 : 0;
      for (let i = 0; i < n * n; i++) if (noodM[i] && (d[i] === NOOD_P[1] || d[i] === NOOD_P[2] || d[i] === NOOD_P[3])) nood.push(i, (i % n) + 0.5 - ncx, ((i / n) | 0) + 0.5 - ncy);
    } else if (id === 1) {
      // LEGENDARY 2: Dragon Pot — cast-iron volcanic hotpot over blazing charcoal hearth embers
      hearthK = wpick(LR, [['Ember Grate', 34], ['Stone Ring', 33], ['Copper Brazier', 33]]);
      fireK = wpick(LR, [['Inferno Chili', 34], ['Golden Curry', 33], ['Black Garlic', 33]]);
      const garnK = wpick(LR, [['Ember Shrimp', 34], ['Charred Corn', 33], ['Dragon Egg', 33]]);
      const potK = wpick(LR, [['Cast Iron', 50], ['Clay Donabe', 50]]);
      T(g, 'Hearth', hearthK); T(g, 'Fire', fireK); T(g, 'Garnish', garnK); T(g, 'Pot', potK);

      ink = hx('#14080a');
      const POT = potK === 'Cast Iron'
        ? pal('#141016 #262028 #3c3440 #5c5264')
        : pal('#241410 #4c281c #7c422c #a86444');
      BR = fireK === 'Inferno Chili'
        ? pal('#4a0804 #94180a #d83610 #ff7424 #ffd464')
        : fireK === 'Golden Curry'
          ? pal('#4a2004 #8e480a #cc7c16 #f4b434 #fff088')
          : pal('#240e08 #5c2410 #9e481c #dc8030 #ffd070');
      NOOD_P = pal('#7a3e12 #c87628 #f4b64c #fff0a8');
      glintC = hx('#fff4b8'); steamC = hx('#ffd8b4');
      stickC1 = hx('#241c20'); stickC2 = hx('#504248'); stickTip = hx('#ff8a38');

      // glowing ember hearth background (precompute glowing coal pixels for ultra-fast pulsing!)
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        const dist = Math.hypot(x - cx, y - cy) / rb;
        let c = hx('#1c1214'), isCoal = false;
        if (hearthK === 'Ember Grate') {
          const bar = (y % 5 === 0) || (x % 8 === 0);
          c = bar ? hx('#261c20') : dist < 1.32 ? hx('#c83412') : hx('#6a1a0e');
          isCoal = !bar && dist > 1.0 && dist < 1.36;
        } else if (hearthK === 'Stone Ring') {
          const seam = ((x + Math.floor(y / 6) * 4) % 9 === 0) || (y % 6 === 0);
          c = seam ? (dist < 1.38 ? hx('#e84a18') : hx('#681a10')) : ((x + y) & 1 ? hx('#2c2024') : hx('#22181c'));
          isCoal = seam && dist > 1.0 && dist < 1.38;
        } else {
          c = (dist > 1.02 && dist < 1.24) ? ((x + y) & 1 ? hx('#c86834') : hx('#98421c')) : dist < 1.3 ? hx('#b82c10') : hx('#241214');
          isCoal = dist >= 1.24 && dist < 1.38;
        }
        bg[y * n + x] = c;
        if (isCoal && ((x + y) & 1)) emberPx.push(y * n + x, K.hash(x, y, 7) * TAU);
      }
      emberSparks = Array.from({ length: 8 }, (_, k) => ({ a: K.hash(k, 4, seed) * TAU, r: rb * (1.02 + K.hash(k, 5, seed) * 0.25), ph: K.hash(k, 6, seed), sp: 0.45 + K.hash(k, 7, seed) * 0.4 }));
      d.set(bg);
      // twin ear handles on the cast-iron pot
      for (const side of [-1, 1]) {
        K.ell(Lr, cx + side * (rb + 1.5 * s), cy, 3 * s, 4.5 * s, (x, y, nx, ny) => Math.hypot(nx, ny) > 0.45 ? (ny < 0 ? POT[3] : POT[1]) : 0);
      }
      K.commit(g, Lr, ink);
      // pot rim + inner wall
      K.ell(g, cx, cy, rb, rb, (x, y, nx, ny) => {
        const r = Math.hypot(nx, ny), lit = -nx * 0.5 - ny * 0.7;
        return r > 0.94 ? POT[0] : (K.hash(x, y, 5) < 0.2 ? POT[1] : lit > 0.35 ? POT[3] : POT[2]);
      });
      K.ell(g, cx, cy, rIn, rIn, (x, y, nx, ny) => (nx + ny) > 0.2 ? POT[2] : POT[1]);
      K.ell(g, cx, cy, rBr, rBr, (x, y, nx, ny) => {
        const r = Math.hypot(nx, ny);
        if (fireK === 'Black Garlic' && Math.abs(Math.sin(nx * 5 + ny * 4)) < 0.2 && r < 0.8) return hx('#281410');
        return r > 0.88 ? BR[1] : (((x * 3 + y * 5) >> 2) % 4 === 0 ? BR[3] : BR[2]);
      });
      const snap = d.slice();
      const nr = rBr * 0.8, ca = Math.cos(noodleSkew), sa = Math.sin(noodleSkew);
      for (let y = Math.floor(ncy - nr); y <= ncy + nr; y++) for (let x = Math.floor(ncx - nr); x <= ncx + nr; x++) {
        const dx = x + 0.5 - ncx, dy = y + 0.5 - ncy, rr = Math.hypot(dx, dy) / nr;
        if (rr > 1 || x < 0 || y < 0 || x >= n || y >= n) continue;
        const u = dx * ca + dy * sa, v = -dx * sa + dy * ca, bw = 2 * s, wave = v + Math.sin(u * 0.42 / s + Math.floor(v / bw) * 1.4) * 1.1 * s;
        const band = Math.floor(wave / bw), sub = wave / bw - band;
        if (rr > 0.76 && K.hash(band, Math.floor(u / 3), seed) < (rr - 0.76) * 4.5) continue;
        d[y * n + x] = sub < 0.42 ? NOOD_P[3] : sub < 0.8 ? NOOD_P[2] : NOOD_P[1];
        noodM[y * n + x] = 1;
      }
      // volcanic toppings
      const at = (a, r) => [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
      const [gx, gy] = at(nAng - 0.6, rBr * 0.52);
      if (garnK === 'Ember Shrimp') {
        for (let k = 0; k < 2; k++) {
          const sx = gx + (k ? 3.5 * s : -1.5 * s), sy = gy + (k ? 2 * s : -1.5 * s);
          K.ell(Lr, sx, sy, 3.6 * s, 2.8 * s, (x, y, nx, ny) => {
            const r = Math.hypot(nx, ny), cut = Math.hypot(nx - 0.45, ny - 0.3);
            if (r > 1 || cut < 0.65) return 0;
            return ((x + y) & 1) ? hx('#ff5a2c') : hx('#ffd098');
          });
          K.commit(g, Lr, BR[0]);
        }
      } else if (garnK === 'Charred Corn') {
        K.ell(Lr, gx, gy, 4.2 * s, 3.2 * s, (x, y, nx, ny) => ((x & 1) && (y & 1)) ? hx('#8a4610') : hx('#ffd848'));
        K.commit(g, Lr, BR[0]);
      } else {
        K.ell(Lr, gx, gy, 4.4 * s, 3.6 * s, (x, y, nx, ny) => {
          const r = Math.hypot(nx * 1.6, ny * 1.6);
          return r < 0.55 ? hx('#ff4810') : r < 0.88 ? hx('#ffba28') : hx('#f8ebd8');
        });
        K.commit(g, Lr, BR[0]);
      }
      // whole bright red chili peppers floating in pot
      const [cx1, cy1] = at(nAng + 0.9, rBr * 0.58);
      K.thick(Lr, cx1 - 3 * s, cy1 - 1 * s, cx1 + 2.5 * s, cy1 + 2 * s, 1, hx('#ff2e22'));
      put(Lr, cx1 - 3 * s, cy1 - 1 * s, hx('#4a8a34'));
      K.commit(g, Lr, BR[0]);
      bubbles = Array.from({ length: 8 }, (_, k) => ({ a: K.hash(k, 1, seed) * TAU, r: (0.18 + K.hash(k, 2, seed) * 0.72) * rBr, ph: K.hash(k, 3, seed) * TAU, per: 0.9 + K.hash(k, 4, seed) * 1.1 }));
      for (let i = 0; i < n * n; i++) brothM[i] = d[i] === snap[i] && (snap[i] === BR[1] || snap[i] === BR[2] || snap[i] === BR[3]) ? 1 : 0;
      for (let i = 0; i < n * n; i++) if (noodM[i] && (d[i] === NOOD_P[1] || d[i] === NOOD_P[2] || d[i] === NOOD_P[3])) nood.push(i, (i % n) + 0.5 - ncx, ((i / n) | 0) + 0.5 - ncy);
    } else {
      // LEGENDARY 3: Starlight Broth — midnight cosmos-in-a-bowl with glowing moon & starlight noodles
      cosK = wpick(LR, [['Milky Way', 34], ['Rose Nebula', 33], ['Aurora Tide', 33]]);
      moonK = wpick(LR, [['Crescent', 34], ['Full Moon', 33], ['Eclipse', 33]]);
      const tabK = wpick(LR, [['Star Map', 34], ['Cloud Sea', 33], ['Night Tatami', 33]]);
      const bwK = wpick(LR, [['Moon Glass', 50], ['Star Ceramic', 50]]);
      T(g, 'Cosmos', cosK); T(g, 'Moon', moonK); T(g, 'Table', tabK); T(g, 'Bowl', bwK);

      ink = hx('#080a1a');
      const BW = bwK === 'Moon Glass'
        ? pal('#1c2a4e #4a6ea4 #8cb6e4 #d4ecff')
        : pal('#10142c #222c56 #3a4c84 #88a4dc');
      BR = cosK === 'Milky Way'
        ? pal('#090d24 #151e48 #263674 #5878c4 #c6dcff')
        : cosK === 'Rose Nebula'
          ? pal('#160a24 #341648 #6c2874 #c2569a #ffbae0')
          : pal('#081426 #12304c #1e5c78 #38b8b8 #a8f0ea');
      NOOD_P = cosK === 'Rose Nebula'
        ? pal('#743a74 #ba72a8 #f2b4d8 #fff0fa')
        : cosK === 'Aurora Tide'
          ? pal('#1e5c6c #36a4a8 #7ee4dc #e2fffc')
          : pal('#3c5294 #7094d8 #b2d2ff #f2f8ff');
      glintC = WHITE; steamC = cosK === 'Rose Nebula' ? hx('#f4c8e8') : hx('#b8e4ff');
      stickC1 = hx('#243058'); stickC2 = hx('#5e78b8'); stickTip = hx('#ffe894');

      // midnight cosmic table
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        let c = hx('#0b0e22');
        if (tabK === 'Star Map') {
          const grid = (x % 9 === 0) || (y % 9 === 0), circ = Math.abs(Math.hypot(x - cx, y - cy) - rb * 1.18) < 0.7;
          c = circ ? hx('#8a7242') : grid ? hx('#1c2448') : hx('#0c1026');
        } else if (tabK === 'Cloud Sea') {
          const wv = Math.sin(x * 0.22 + Math.sin(y * 0.18 + seed) * 1.8) + Math.cos(y * 0.26);
          c = wv > 0.7 ? hx('#283460') : wv > 0 ? hx('#182044') : hx('#0d122c');
        } else {
          const weave = ((x + (y >> 1)) % 3 === 0);
          c = weave ? hx('#1c2444') : hx('#121832');
        }
        bg[y * n + x] = c;
      }
      K.ell({ n, d: bg }, cx + 2 * s, cy + 2 * s, rb + 1, rb + 1, (x, y) => shade(bg[y * n + x], 0.6));
      d.set(bg);
      K.ell(g, cx, cy, rb, rb, (x, y, nx, ny) => {
        const r = Math.hypot(nx, ny), lit = -nx * 0.6 - ny * 0.8;
        if (bwK === 'Star Ceramic' && K.hash(x, y, 17) < 0.08 && r > 0.86) return WHITE;
        return r > 0.94 ? BW[1] : lit > 0.45 && r > 0.88 ? BW[3] : BW[2];
      });
      K.ell(g, cx, cy, rIn, rIn, (x, y, nx, ny) => (nx + ny) > 0.25 ? BW[2] : BW[1]);
      K.ell(g, cx, cy, rBr, rBr, (x, y, nx, ny) => {
        const r = Math.hypot(nx, ny), sw = Math.sin(nx * 4.5 + ny * 3.5 + seed);
        return r > 0.9 ? BR[1] : sw > 0.45 ? BR[3] : BR[2];
      });
      const snap = d.slice();
      const nr = rBr * 0.82, ca = Math.cos(noodleSkew), sa = Math.sin(noodleSkew);
      for (let y = Math.floor(ncy - nr); y <= ncy + nr; y++) for (let x = Math.floor(ncx - nr); x <= ncx + nr; x++) {
        const dx = x + 0.5 - ncx, dy = y + 0.5 - ncy, rr = Math.hypot(dx, dy) / nr;
        if (rr > 1 || x < 0 || y < 0 || x >= n || y >= n) continue;
        const u = dx * ca + dy * sa, v = -dx * sa + dy * ca, bw = 2 * s, wave = v + Math.sin(u * 0.36 / s + Math.floor(v / bw) * 1.3) * 1.1 * s;
        const band = Math.floor(wave / bw), sub = wave / bw - band;
        if (rr > 0.76 && K.hash(band, Math.floor(u / 3), seed) < (rr - 0.76) * 4.5) continue;
        d[y * n + x] = sub < 0.42 ? NOOD_P[3] : sub < 0.8 ? NOOD_P[2] : NOOD_P[1];
        noodM[y * n + x] = 1;
      }
      // glowing Moon Egg topping + star-shaped naruto fishcakes
      const at = (a, r) => [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
      const [mx, my] = at(nAng - 0.55, rBr * 0.52);
      if (moonK === 'Crescent') {
        K.ell(Lr, mx, my, 4.4 * s, 4.4 * s, (x, y, nx, ny) => {
          const r = Math.hypot(nx, ny), cut = Math.hypot(nx - 0.42, ny + 0.22);
          if (r > 1 || cut < 0.72) return 0;
          return nx + ny < -0.2 ? WHITE : hx('#ffe27a');
        });
      } else if (moonK === 'Full Moon') {
        K.ell(Lr, mx, my, 4.2 * s, 4.2 * s, (x, y, nx, ny) => {
          const cr = Math.hypot(nx - 0.25, ny + 0.2) < 0.28 || Math.hypot(nx + 0.3, ny - 0.3) < 0.22;
          return cr ? hx('#d4c490') : nx + ny < -0.3 ? WHITE : hx('#fff0b4');
        });
      } else {
        K.ell(Lr, mx, my, 4.4 * s, 4.4 * s, (x, y, nx, ny) => {
          const r = Math.hypot(nx, ny);
          return r > 0.72 ? (nx + ny < 0 ? WHITE : hx('#ffcf54')) : hx('#121632');
        });
      }
      K.commit(g, Lr, BR[0]);
      // twin star-shaped glowing toppings
      for (const angOff of [0.85, 1.65]) {
        const [sx, sy] = at(nAng + angOff, rBr * 0.56);
        drawStar(g, sx, sy, Math.round(2 * s), WHITE, BR[4]);
      }
      starPts = Array.from({ length: 18 }, (_, k) => ({ a: K.hash(k, 1, seed) * TAU, r: (0.12 + K.hash(k, 2, seed) * 0.82) * rBr, sp: (0.04 + K.hash(k, 3, seed) * 0.08) * (k & 1 ? 1 : -1), ph: k * 0.9 }));
      if (tabK === 'Night Tatami') {
        fireflies = Array.from({ length: 7 }, (_, k) => ({ x: K.hash(k, 12, seed) * n, y: K.hash(k, 13, seed) * n, ph: k * 1.4 }));
      }
      for (let i = 0; i < n * n; i++) brothM[i] = d[i] === snap[i] && (snap[i] === BR[1] || snap[i] === BR[2] || snap[i] === BR[3]) ? 1 : 0;
      for (let i = 0; i < n * n; i++) if (noodM[i] && (d[i] === NOOD_P[1] || d[i] === NOOD_P[2] || d[i] === NOOD_P[3])) nood.push(i, (i % n) + 0.5 - ncx, ((i / n) | 0) + 0.5 - ncy);
    }

    const base = d.slice();
    const wisps = Array.from({ length: 4 }, (_, k) => ({ x: cx + (K.hash(k, 8, seed) - 0.5) * rBr, ph: K.hash(k, 9, seed) * TAU, per: 3.2 + K.hash(k, 10, seed) * 2, off: k / 4 }));
    const ra = 1.25;
    const drawSticks = (tx, ty, gap, h, go) => {
      const L = n * 0.8, ang = ra + (0.72 - ra) * go - h * 0.12, ux = Math.cos(ang), uy = Math.sin(ang);
      for (const k of [-1, 1]) {
        const x0 = tx - uy * gap * 0.5 * k, y0 = ty + ux * gap * 0.5 * k;
        K.thick(Lr, x0, y0, x0 + ux * L, y0 + uy * L, 2, stickC1);
        X.line(Lr, x0, y0, x0 + ux * L, y0 + uy * L, stickC2);
        put(Lr, x0, y0, stickTip);
      }
    };

    return (t, dt) => {
      dt = Math.min(dt || 1 / 12, 0.25);
      for (const tp of g.input.taps()) {
        const px = tp.x * n, py = tp.y * n;
        const dist = Math.hypot(px - cx, py - cy);
        const clampedX = dist < rBr * 0.8 ? px : cx + (px - cx) / Math.max(1, dist) * rBr * 0.5;
        const clampedY = dist < rBr * 0.8 ? py : cy + (py - cy) / Math.max(1, dist) * rBr * 0.5;
        lift = 0.08; pick = [clampedX, clampedY]; flare = 1; swirlV += 1.6;
        addRipple(clampedX, clampedY, BR[4]);
        addSparks(clampedX, clampedY, [BR[4], NOOD_P[3], WHITE], 10);
      }
      if (g.input.down && g.input.inside) {
        const nx = g.input.x * n, ny = g.input.y * n;
        if (dragOn) {
          const mv = Math.hypot(nx - lastDragX, ny - lastDragY);
          swirlV += clamp((nx - lastDragX) * 0.14 - (ny - lastDragY) * 0.1, -2.5, 2.5);
          if (mv > 1.2 && Math.hypot(nx - cx, ny - cy) < rBr) {
            addRipple(nx, ny, BR[4]);
            addSparks(nx, ny, [BR[4], WHITE], 2);
          }
        }
        dragOn = true; dragX = nx; dragY = ny; lastDragX = nx; lastDragY = ny; flare = Math.max(flare, 0.55);
      } else dragOn = false;

      swirlOff += swirlV * dt; swirlV *= Math.exp(-2.6 * dt); flare = Math.max(0, flare - dt * 1.2);
      if (!dragOn) {
        if (lift < 0 && t > nextLift) { lift = 0; pick = pickDet(); }
        if (lift >= 0) { lift += dt / 6.2; if (lift >= 1) { lift = -1; tapN++; nextLift = t + 4.5 + K.hash(tapN, 7, seed) * 3.5; } }
      }

      d.set(base);
      // ultra-fast pulsing coals & rising ember sparks for Dragon Pot
      if (emberPx.length) {
        for (let k = 0; k < emberPx.length; k += 2) {
          const w = Math.sin(t * 4.2 + emberPx[k + 1]) + flare * 1.4;
          if (w > 0.35) d[emberPx[k]] = w > 0.9 ? hx('#ffe068') : hx('#ff7a22');
        }
        for (const es of emberSparks) {
          const lf = frac(t * es.sp + es.ph), sx = cx + Math.cos(es.a) * es.r + Math.sin(t * 3 + es.ph * 6) * 1.5, sy = cy + Math.sin(es.a) * es.r - lf * 9 * s;
          if (lf < 0.85) put(g, sx, sy, lf < 0.35 ? hx('#fff090') : hx('#ff6e20'));
        }
      }
      // gentle midnight fireflies for Starlight Night Tatami
      for (const ff of fireflies) {
        const fx = Math.round(ff.x + Math.sin(t * 0.8 + ff.ph) * 2.5), fy = Math.round(ff.y + Math.cos(t * 0.7 + ff.ph) * 2);
        if (Math.hypot(fx - cx, fy - cy) > rb + 1 && Math.sin(t * 2.5 + ff.ph) > 0.1) put(g, fx, fy, hx('#ffe888'));
      }
      // metallic gold shimmer sweeping across Kintsugi cracks
      if (crackPx.length) {
        const sweep = Math.sin(t * 2.2) * 0.5 + 0.5;
        for (let k = 0; k < crackPx.length; k++) {
          const idx = crackPx[k], x = idx % n, y = (idx / n) | 0;
          const wave = Math.sin((x + y) * 0.25 - t * 3.5);
          if (wave > 0.65 || flare > 0.3) d[idx] = wave > 0.85 || flare > 0.6 ? WHITE : hx('#fff09a');
          else if (sweep > 0.5 && (k & 1)) d[idx] = hx('#f8d464');
        }
      }
      // animated swirling noodles
      {
        const a = noodleSkew + Math.sin(t * 0.26) * 0.16 + swirlOff, ca = Math.cos(a), sa = Math.sin(a), bw = 2 * s;
        for (let k = 0; k < nood.length; k += 3) {
          const dx = nood[k + 1], dy = nood[k + 2], u = dx * ca + dy * sa, v = -dx * sa + dy * ca;
          const wave = v + Math.sin(u * 0.38 / s + Math.floor(v / bw) * 1.3 + t * 0.65) * 1.1 * s, band = Math.floor(wave / bw), sub = wave / bw - band;
          d[nood[k]] = sub < 0.42 ? (frac(u / (12 * s) - t * 0.11 + band * 0.37) < 0.09 ? glintC : NOOD_P[3]) : sub < 0.8 ? NOOD_P[2] : NOOD_P[1];
        }
      }
      // legendary broth animations (gold leaf / boiling bubbles / twinkling cosmic stars)
      for (const fl of goldFlakes) {
        const a = fl.a + t * fl.sp + swirlOff * 0.6, x = cx + Math.cos(a) * fl.r, y = cy + Math.sin(a) * fl.r, i = (y | 0) * n + (x | 0);
        if (brothM[i]) { d[i] = hx('#ffe880'); if (brothM[i + 1]) d[i + 1] = hx('#fff8c8'); }
      }
      for (const bb of bubbles) {
        const lf = frac(t / bb.per + bb.ph), bx = cx + Math.cos(bb.a + swirlOff * 0.4) * bb.r, by = cy + Math.sin(bb.a + swirlOff * 0.4) * bb.r;
        const br = (lf < 0.7 ? lf / 0.7 : 1) * (1.8 + flare * 0.7) * s;
        if (lf < 0.85) K.ell(g, bx, by, br, br, (x, y, nx, ny) => brothM[y * n + x] ? (Math.hypot(nx, ny) > 0.55 ? BR[4] : WHITE) : 0);
      }
      for (const st of starPts) {
        const a = st.a + t * st.sp + swirlOff * 0.7, sx = cx + Math.cos(a) * st.r, sy = cy + Math.sin(a) * st.r, i = (sy | 0) * n + (sx | 0);
        if (brothM[i]) d[i] = Math.sin(t * 3.5 + st.ph) > 0.2 ? WHITE : BR[4];
      }
      // interactive ripples in broth
      for (let i = ripples.length - 1; i >= 0; i--) {
        const rp = ripples[i]; rp.r += 11 * s * dt; rp.life -= dt * 1.1;
        if (rp.life <= 0) { ripples.splice(i, 1); continue; }
        K.ell(g, rp.x, rp.y, rp.r, rp.r, (x, y, nx, ny) => Math.abs(Math.hypot(nx, ny) - 0.88) < 0.2 && brothM[y * n + x] ? mix(d[y * n + x], rp.c, 0.75 * rp.life) : 0);
      }

      // chopsticks: live drag stir OR timed/tapped lift
      let tx = restX, ty = restY, gap = 3.5 * s, h = 0, go = 0;
      if (dragOn) {
        tx = dragX; ty = dragY - 2 * s; gap = 1.6 * s; h = 0.45; go = 1;
        // live noodle strands pulled behind dragged tips if inside bowl
        if (Math.hypot(dragX - cx, dragY - cy) < rBr * 1.1) {
          for (let k = 0; k < 4; k++) {
            const off = (k - 1.5) * 0.9;
            X.line(g, tx + off, ty + 1, clamp(tx + off * 1.5, cx - rBr * 0.7, cx + rBr * 0.7), clamp(ty + 6 * s, cy - rBr * 0.7, cy + rBr * 0.7), k & 1 ? NOOD_P[2] : NOOD_P[3]);
          }
        }
      } else if (lift >= 0) {
        const ph = lift, ease = v => v * v * (3 - 2 * v);
        go = ph < 0.15 ? ease(ph / 0.15) : ph > 0.85 ? 1 - ease((ph - 0.85) / 0.15) : 1;
        h = ph < 0.2 ? 0 : ph < 0.4 ? ease((ph - 0.2) / 0.2) : ph < 0.65 ? 1 : ph < 0.8 ? 1 - ease((ph - 0.65) / 0.15) : 0;
        const hold = ph >= 0.4 && ph < 0.65 ? Math.sin((ph - 0.4) * 40) * 0.08 : 0;
        tx = restX + (pick[0] - restX) * go; ty = restY + (pick[1] - restY) * go - h * n * 0.28; gap = (ph > 0.15 && ph < 0.82 ? 1.5 : 3.5 - 2 * go) * s;
        if (h > 0.02) {
          const strands = Math.round(5 * s);
          for (let k = 0; k < strands; k++) {
            const off = (k - (strands - 1) / 2) * 0.9, sw = Math.sin(t * 3 + k) * 0.6 * h + hold * 10;
            for (let q = 0; q <= 22; q++) {
              const v = q / 22, x = tx + off * (1 - v) * 0.6 + (pick[0] - tx + off * 1.8) * v + Math.sin(v * Math.PI) * sw, y = ty + 1 + (pick[1] - ty - 1) * v;
              put(g, x, y, k % 2 ? NOOD_P[2] : NOOD_P[3]); if (k === strands - 1 || k === 0) put(g, x + (k ? 1 : -1), y, NOOD_P[0]);
            }
          }
        }
      }
      K.ell(Lr, restX + 1.5 * s, restY + 4 * s, 2 * s, 1.2 * s, (x, y, nx, ny) => ny < 0 ? stickTip : stickC1); K.commit(g, Lr, ink);
      drawSticks(tx, ty, gap, h, go); K.commit(g, Lr, ink);

      // rising steam / cosmic wisps / embers
      for (const w of wisps) {
        const life = frac(t / w.per + w.off), fade = Math.sin(life * Math.PI), y0 = cy + rBr * 0.3 - life * n * 0.34;
        for (let k = 0; k < 16; k++) {
          const y = Math.round(y0 - k * s), x = Math.round(w.x + Math.sin(k * 0.42 + t * 1.2 + w.ph) * (1 + k * 0.16) * s);
          if (y < 0 || y >= n || x < 0 || x >= n || K.hash(k, w.ph * 9 | 0, 3) < k / 22) continue;
          const i = y * n + x;
          d[i] = mix(d[i], steamC, Math.min(0.92, (0.82 + flare * 0.18) * fade * (1 - k / 18)));
        }
      }
      for (let i = sparks.length - 1; i >= 0; i--) {
        const sp = sparks[i]; sp.x += sp.vx * dt; sp.y += sp.vy * dt; sp.vy -= 4 * dt; sp.life -= dt * 1.15;
        if (sp.life <= 0) { sparks.splice(i, 1); continue; }
        put(g, sp.x, sp.y, sp.life > 0.5 ? WHITE : sp.c);
      }
    };
  }

  add({
    name: 'Noodle Soup', countTraits: ["Topping","Serving","Mood","Rare Find"], seed: 2, sizes: [40, 50], fps: 12,
    interactive: 'Tap anywhere in the bowl to lift noodles with a ripple and steam puff; hold and drag the chopsticks to stir the broth and swirl the noodles.',
    recipe: 'A steaming bowl of noodle soup seen from above in varied dining settings — classic counter, bento tray, square bowl, or gyoza set — with rich broths, signature toppings, and shifting lamp or midnight neon light. Tap to lift noodles right where you touch; drag to stir the broth.',
    make(R, U, g) {
      const leg = legOf(g, 'Noodle Soup', ['Kintsugi Gold', 'Dragon Pot', 'Starlight Broth']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');
      if (leg) return makeNoodleSoupLeg(leg, U, g);

      const { n, d } = g, s = n / 40;
      const layoutK = choose(g, R, 'Classic', [['Classic', 34], ['Bento Tray', 24], ['Square Bowl', 22], ['Gyoza Set', 20]]);
      const tableK = choose(g, R, 'Check', [['Check', 24], ['Blue', 18], ['Wood', 24], ['Mat', 18], ['Slate', 16]]);
      const bowlK = choose(g, R, 'Blue Rings', [['Blue Rings', 24], ['Waves', 20], ['Red', 20], ['Speckled', 18], ['Obsidian', 18]]);
      const brothK = choose(g, R, 'Shoyu', [['Shoyu', 28], ['Tonkotsu', 24], ['Spicy', 22], ['Miso', 18], ['Matcha', 8]]);
      const sliceK = choose(g, R, 'Chashu', [['Chashu', 26], ['Tempura', 22], ['Fishcake', 18], ['Mushroom', 18], ['Tofu', 16]]);
      const moodK = choose(g, R, 'Counter', [['Counter', 36], ['Izakaya', 26], ['Sunlight', 22], ['Midnight', 16]]);
      const greenK = choose(g, R, 'Bok Choy', [['Bok Choy', 30], ['Spinach', 25], ['Scallion', 25], ['Lotus', 20]]);
      const chopK = choose(g, R, 'Bamboo', [['Bamboo', 45], ['Red Lacquer', 30], ['Ebony Gold', 25]]);
      T(g, 'Broth', brothK); T(g, 'Topping', sliceK); T(g, 'Serving', layoutK); T(g, 'Mood', moodK); T(g, 'Bowl', bowlK);
      const rfNS = rareOf(g, 'Noodle Soup', 'Gold Leaf', 'Lucky Cat');
      T(g, 'Rare Find', rfNS.label);
      const nsGoldFlakes = rfNS.tier === 1 ? Array.from({ length: 8 }, (_, k) => ({
        a: rfNS.R.range(0, TAU), r: rfNS.R.range(0.18, 0.72), ph: k * 1.15,
      })) : null;

      const [TBraw, TB2raw] = TABLES[tableK], B = BOWLS[bowlK], BR = BROTHS[brothK], bc = B.body, seed = R.int(1, 999);
      const moodTint = moodK === 'Izakaya' ? hx('#260e14') : moodK === 'Midnight' ? hx('#0c1028') : moodK === 'Sunlight' ? hx('#fff4d4') : 0;
      const TB = moodK === 'Counter' ? TBraw : TBraw.map(c => mix(c, moodTint, moodK === 'Sunlight' ? 0.22 : 0.34));
      const TB2 = TB2raw ? (moodK === 'Counter' ? TB2raw : TB2raw.map(c => mix(c, moodTint, moodK === 'Sunlight' ? 0.2 : 0.32))) : null;
      const ink = mix(TB[0], hx('#10080c'), 0.45);
      const neonC = R.bool(0.5) ? hx('#44d0f0') : hx('#f058a8');

      // ---- serving geometry varies structurally across Classic / Bento Tray / Square Bowl / Gyoza Set ----
      const isSq = layoutK === 'Square Bowl';
      const cx = layoutK === 'Gyoza Set' ? n * 0.41 : layoutK === 'Bento Tray' ? n * 0.44 : n * 0.46;
      const cy = layoutK === 'Gyoza Set' ? n * 0.44 : layoutK === 'Bento Tray' ? n * 0.53 : n * 0.5;
      const rb = n * (layoutK === 'Gyoza Set' ? 0.345 : layoutK === 'Bento Tray' ? 0.34 : 0.385);
      const rIn = rb * 0.84, rBr = rb * 0.76;
      const restX = layoutK === 'Gyoza Set' ? n * 0.86 : n * 0.87, restY = layoutK === 'Gyoza Set' ? n * 0.38 : n * 0.52;

      // ---- table surface with mood lighting ----
      const bg = new Uint32Array(n * n);
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        let lv = 2;
        if (tableK === 'Check' || tableK === 'Blue') { const a = ((x / (4 * s)) | 0) & 1, b = ((y / (4 * s)) | 0) & 1; lv = a && b ? 1 : a || b ? 2 : 3; }
        else if (tableK === 'Wood') { const pl = (y / (6 * s)) | 0, yy = y - pl * 6 * s; lv = yy < 1 ? 1 : K.hash((x + pl * 13) >> 3, pl, 9) < 0.3 && ((x + y * 2) % 7 === 0) ? 1 : 2; if (yy >= 1 && yy < 2) lv = 3; }
        else if (tableK === 'Slate') { const bx = (x / (8 * s)) | 0, by = (y / (6 * s)) | 0; lv = (y % Math.round(6 * s) === 0 || (x + by * 4) % Math.round(8 * s) === 0) ? 0 : K.hash(bx, by, 5) < 0.4 ? 2 : 1; }
        else { lv = ((x + ((y / 3) | 0)) % 3 === 0) ? 1 : (y % 3 === 0 ? 3 : 2); }
        const dist = Math.hypot((x + 0.5 - cx) / n, (y + 0.5 - cy) / n);
        const dim = moodK === 'Sunlight' ? 0 : dist > 0.62 + ((x + y) & 1) * 0.03 ? 2 : dist > 0.46 + ((x + y) & 1) * 0.03 ? 1 : 0;
        lv = Math.max(0, lv - dim);
        let c = TB2 && (tableK === 'Check' || tableK === 'Blue') ? (lv === 3 ? TB2[2 - Math.min(1, dim)] : TB[lv]) : TB[lv];
        if (moodK === 'Sunlight') {
          const sunBand = (x * 0.75 + y * 0.65) / n;
          if (sunBand > 0.22 && sunBand < 0.72) c = mix(c, hx('#fff4d0'), 0.28);
        } else if (moodK === 'Midnight') {
          const edge = Math.min(x, y) / (n * 0.25);
          if (edge < 1) c = mix(c, neonC, (1 - edge) * 0.36);
        }
        bg[y * n + x] = c;
      }

      // Bento Tray wooden serving frame!
      const trayP = pal('#381a0c #6c381c #9e5c30 #cca064');
      if (layoutK === 'Bento Tray') {
        const tx0 = Math.round(n * 0.05), ty0 = Math.round(n * 0.06), tx1 = Math.round(n * 0.95), ty1 = Math.round(n * 0.94);
        for (let y = ty0; y < ty1; y++) for (let x = tx0; x < tx1; x++) {
          const rim = x <= tx0 + 1 || x >= tx1 - 2 || y <= ty0 + 1 || y >= ty1 - 2;
          const slat = ((y - ty0) % 4 === 0);
          bg[y * n + x] = rim ? (x === tx0 || y === ty0 ? trayP[3] : trayP[0]) : slat ? trayP[1] : trayP[2];
        }
      }

      // bowl shape distance function (circle vs rounded square)
      const bDist = (nx, ny) => isSq ? Math.pow(Math.pow(Math.abs(nx), 4) + Math.pow(Math.abs(ny), 4), 0.25) : Math.hypot(nx, ny);
      // bowl cast shadow
      K.ell({ n, d: bg }, cx + 2.4 * s, cy + 2.4 * s, rb + 1, rb + 1, (x, y, nx, ny) => bDist(nx, ny) <= 1 ? shade(bg[y * n + x], 0.55) : 0);

      // ---- side dishes & tabletop props (actually drawn!) ----
      const Lr = K.layer(n);
      const BgG = { n, d: bg };
      let teaPos = null;
      if (layoutK === 'Bento Tray') {
        // green tea cup top-right + chili/ginger saucer bottom-left
        const tx = Math.round(n * 0.8), ty = Math.round(n * 0.2);
        teaPos = [tx, ty];
        K.ell(BgG, tx + 1.5, ty + 1.5, 4.8 * s, 4.8 * s, (x, y) => shade(bg[y * n + x], 0.6));
        K.ell(Lr, tx, ty, 4.4 * s, 4.4 * s, (x, y, nx, ny) => {
          const r = Math.hypot(nx, ny);
          return r > 0.78 ? (nx + ny < 0 ? hx('#d4ccb8') : hx('#8c826e')) : r > 0.55 ? hx('#588840') : hx('#78ae56');
        });
        K.commit(BgG, Lr, ink);
        const dx = Math.round(n * 0.16), dy = Math.round(n * 0.84);
        K.ell(Lr, dx, dy, 3.6 * s, 3.6 * s, (x, y, nx, ny) => Math.hypot(nx, ny) > 0.7 ? bc[2] : hx('#d85c68'));
        K.commit(BgG, Lr, ink);
      } else if (layoutK === 'Gyoza Set') {
        // glazed oblong plate with 2 crispy golden pan-seared gyoza dumplings bottom-right!
        const gx = Math.round(n * 0.74), gy = Math.round(n * 0.8);
        K.ell(BgG, gx + 1.5, gy + 1.5, 9 * s, 5.5 * s, (x, y) => shade(bg[y * n + x], 0.6));
        K.ell(Lr, gx, gy, 8.6 * s, 5.2 * s, (x, y, nx, ny) => Math.hypot(nx, ny) > 0.84 ? bc[3] : bc[2]);
        K.commit(BgG, Lr, ink);
        for (const ox of [-2.8 * s, 2.8 * s]) {
          K.ell(Lr, gx + ox, gy, 2.8 * s, 2.1 * s, (x, y, nx, ny) => ny < -0.25 ? hx('#b86626') : ny < 0.35 ? hx('#ecc888') : hx('#f8ebd0'));
        }
        K.commit(BgG, Lr, ink);
      } else {
        // Classic or Square Bowl: ceramic renge soup spoon tucked on upper-left or lower-left
        const spX = Math.round(n * 0.13), spY = Math.round(n * (layoutK === 'Square Bowl' ? 0.84 : 0.16));
        K.ell(Lr, spX, spY, 3.5 * s, 4.4 * s, (x, y, nx, ny) => {
          const r = Math.hypot(nx, ny);
          return r > 0.72 ? bc[3] : (nx + ny < 0 ? bc[2] : bc[1]);
        });
        K.thick(Lr, spX, spY + (spY < cy ? -3 : 3) * s, spX - 4 * s, spY + (spY < cy ? -8 : 8) * s, 2, bc[2]);
        K.commit(BgG, Lr, ink);
      }

      // ---- bowl contents ----
      const nAng = R.range(0, TAU), noodleSkew = R.range(-0.6, 0.6);
      const slots = [0, 1, 2, 3].map(k => nAng + (k - 1.5) * 0.95 + R.range(-0.12, 0.12));
      const egg = { a: slots[1], r: rBr * 0.56 }, sl = { a: slots[2], r: rBr * 0.56 }, gr = { a: slots[0], r: rBr * 0.58 };
      const nori = g.home || R.bool(0.6) ? 1 : 0, noriA = slots[3];
      const twinEgg = !g.home && R.bool(0.22);
      const ncx = cx - Math.cos(nAng) * rBr * 0.18, ncy = cy - Math.sin(nAng) * rBr * 0.18;
      const scal = Array.from({ length: Math.round(10 * s) }, () => { const a = R.range(0, TAU), r = Math.sqrt(R()) * rBr * 0.82; return { x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r }; });
      const drops = Array.from({ length: Math.round(9 * s) }, () => ({ a: R.range(0, TAU), r: R.range(0.28, 0.9) * rBr, sp: R.range(0.02, 0.06), sz: R.pick([0, 0, 1]) }));
      const wisps = Array.from({ length: 4 }, (_, k) => ({ x: cx + R.range(-0.48, 0.48) * rBr, ph: R.range(0, TAU), per: R.range(3.5, 5.5), off: k / 4 }));
      const at = (o, k = 1) => [cx + Math.cos(o.a) * o.r * k, cy + Math.sin(o.a) * o.r * k];

      const brothM = new Uint8Array(n * n), noodM = new Uint8Array(n * n), nood = [];
      {
        d.set(bg);
        K.ell(g, cx, cy, rb, rb, (x, y, nx, ny) => {
          const r = bDist(nx, ny); if (r > 1) return 0;
          const lit = -nx * 0.6 - ny * 0.8;
          let c = r > 0.94 ? bc[1] : lit > 0.55 && r > 0.9 ? bc[3] : bc[2];
          const a = Math.atan2(ny, nx);
          if (B.kind === 'rings' && (Math.abs(r - 0.9) < 0.025 || Math.abs(r - 0.955) < 0.02)) c = B.pat;
          if (B.kind === 'waves' && Math.abs(r - 0.92 - Math.sin(a * 14) * 0.025) < 0.03) c = B.pat;
          if (B.kind === 'speckle' && K.hash(x, y, 11) < 0.12) c = B.pat;
          if (B.kind === 'rim' && r > 0.96) c = shade(bc[1], 0.72);
          return c;
        });
        K.ell(g, cx, cy, rIn, rIn, (x, y, nx, ny) => {
          const r = bDist(nx, ny); if (r > 1) return 0;
          const lit = nx * 0.6 + ny * 0.8;
          return B.kind === 'rim' && r > 0.94 ? B.pat : lit > 0.3 ? bc[2] : lit > -0.3 ? mix(bc[1], bc[2], 0.5) : bc[1];
        });
        K.ell(g, cx, cy, rBr, rBr, (x, y, nx, ny) => {
          const r = bDist(nx, ny); if (r > 1) return 0;
          if (brothK === 'Tonkotsu' && Math.abs(Math.sin(nx * 5 + ny * 4 + seed)) < 0.14 && r < 0.75) return hx('#463424');
          return r > 0.9 ? BR[1] : (((x * 3 + y * 5) >> 2) + (y >> 2)) % 5 === 0 && r > 0.5 ? BR[3] : BR[2];
        });
        const snap = d.slice();
        // noodles
        const nr = rBr * 0.8, ca = Math.cos(noodleSkew), sa = Math.sin(noodleSkew);
        for (let y = Math.floor(ncy - nr); y <= ncy + nr; y++) for (let x = Math.floor(ncx - nr); x <= ncx + nr; x++) {
          const dx = x + 0.5 - ncx, dy = y + 0.5 - ncy, rr = Math.hypot(dx, dy) / nr;
          if (rr > 1 || x < 0 || y < 0 || x >= n || y >= n) continue;
          const u = dx * ca + dy * sa, v = -dx * sa + dy * ca, bw = 2 * s, wave = v + Math.sin(u * 0.38 / s + Math.floor(v / bw) * 1.3) * 1.1 * s;
          const band = Math.floor(wave / bw), sub = wave / bw - band;
          if (rr > 0.78 && K.hash(band, Math.floor(u / 3), seed) < (rr - 0.78) * 4.5) continue;
          if (K.hash(band, Math.floor(u / (9 * s)), seed + 1) < 0.06) continue;
          d[y * n + x] = sub < 0.42 ? NOODLE[3] : sub < 0.8 ? NOODLE[2] : NOODLE[1];
          noodM[y * n + x] = 1;
        }
        // broth specular glint
        { const gx = cx - rBr * 0.6, gy = cy - rBr * 0.48; for (let k = 0; k < 3; k++) put(g, gx + k, gy - (k ? 1 : 0), k === 1 ? WHITE : mix(BR[4], WHITE, 0.6)); put(g, gx - 1, gy + 1, BR[4]); }
        const tink = BR[0];
        // greens / lotus
        {
          const [gx, gy] = at(gr);
          if (greenK === 'Bok Choy') for (let k = 0; k < 2; k++) {
            const ox = gx + (k - 0.5) * 3.1 * s, oy = gy + (k - 0.5) * 1.1 * s;
            K.ell(Lr, ox, oy, 2.3 * s, 4 * s, (x, y, nx, ny) => ny > 0.35 ? (Math.abs(nx) < 0.5 ? hx('#e8f0c8') : hx('#c8dca0')) : Math.abs(nx) < 0.18 ? hx('#a8d070') : ny < -0.4 && nx < 0 ? hx('#6ab048') : hx('#3e8a3a'));
            K.commit(g, Lr, tink);
          } else if (greenK === 'Spinach') {
            K.ell(Lr, gx, gy, 4 * s, 3.1 * s, (x, y, nx, ny) => K.hash(x, y, 21) < 0.3 ? hx('#2e6a2e') : nx + ny < -0.5 ? hx('#5aa04a') : hx('#3e823a'));
            K.commit(g, Lr, tink);
          } else if (greenK === 'Lotus') {
            K.ell(Lr, gx, gy, 3.6 * s, 3.6 * s, (x, y, nx, ny) => {
              const r = Math.hypot(nx, ny), a = Math.atan2(ny, nx);
              if (r > 0.25 && r < 0.68 && Math.abs(Math.sin(a * 3.5)) < 0.28) return BR[1];
              return r > 0.85 ? hx('#d4be9a') : hx('#f4ead4');
            });
            K.commit(g, Lr, tink);
          } else {
            for (let k = 0; k < 5; k++) { const a = k * 1.3, x = gx + Math.cos(a) * 2.4 * s, y = gy + Math.sin(a) * 1.9 * s; K.ell(Lr, x, y, 1.25 * s, 1.25 * s, (xx, yy, nx, ny) => nx * nx + ny * ny < 0.25 ? hx('#d8f0a0') : hx('#4a9a3a')); }
            K.commit(g, Lr, tink);
          }
        }
        // broth signature garnish (Miso corn & butter / Matcha yuzu / Spicy chili rings)
        if (brothK === 'Miso') {
          const [mx, my] = at({ a: nAng + Math.PI, r: rBr * 0.42 });
          rect(Lr, mx - 1.8 * s, my - 1.5 * s, 3.5 * s, 3 * s, hx('#fff0a4')); rect(Lr, mx - 1.8 * s, my - 1.5 * s, 3.5 * s, 1 * s, WHITE);
          K.commit(g, Lr, tink);
          for (let k = 0; k < 7; k++) put(g, mx + Math.cos(k * 1.1) * 4 * s, my + Math.sin(k * 1.1) * 3 * s, hx('#f8d038'));
        } else if (brothK === 'Matcha') {
          const [yx, yy] = at({ a: nAng + Math.PI, r: rBr * 0.48 });
          K.ell(Lr, yx, yy, 2.8 * s, 2.8 * s, (x, y, nx, ny) => Math.hypot(nx, ny) > 0.78 ? hx('#f2c82e') : hx('#fff08a'));
          K.commit(g, Lr, tink);
        }
        // hero topping
        {
          const [sx, sy] = at(sl);
          if (sliceK === 'Tempura') {
            // golden curved crispy shrimp tempura with crimson tail!
            K.ell(Lr, sx, sy, 4.6 * s, 3.4 * s, (x, y, nx, ny) => {
              const r = Math.hypot(nx, ny), cut = Math.hypot(nx - 0.42, ny - 0.35);
              if (r > 1 || cut < 0.62) return 0;
              return K.hash(x, y, 13) < 0.28 ? hx('#fff0a8') : nx + ny < -0.2 ? hx('#f4b448') : hx('#d08424');
            });
            put(Lr, sx + 3.5 * s, sy + 1 * s, hx('#e03c2c')); put(Lr, sx + 4.2 * s, sy + 1.5 * s, hx('#ff6448'));
            K.commit(g, Lr, tink);
          } else {
            for (let k = 0; k < 2; k++) {
              const ox = sx + (k - 0.5) * 2.5 * s, oy = sy + (k - 0.5) * -1.9 * s;
              if (sliceK === 'Chashu') K.ell(Lr, ox, oy, 3.5 * s, 3.1 * s, (x, y, nx, ny) => { const r = Math.hypot(nx, ny); return r > 0.82 ? hx('#7a3a1e') : Math.abs(r - 0.5 - Math.sin(Math.atan2(ny, nx) * 3) * 0.08) < 0.1 ? hx('#f4d8c0') : nx + ny < -0.6 ? hx('#e8a890') : hx('#d08a74'); });
              else if (sliceK === 'Fishcake') K.ell(Lr, ox, oy, 3.1 * s, 3.1 * s, (x, y, nx, ny) => { const r = Math.hypot(nx, ny), a = Math.atan2(ny, nx); return r > 0.88 ? hx('#e8dcd8') : Math.abs(((r * 3 - a / TAU) % 1 + 1) % 1 - 0.5) < 0.18 ? hx('#ee6a8c') : WHITE; });
              else if (sliceK === 'Tofu') { rect(Lr, ox - 2.3 * s, oy - 2.3 * s, 4.6 * s, 4.6 * s, hx('#c8862e')); rect(Lr, ox - 2.3 * s, oy - 2.3 * s, 4.6 * s, 1.2 * s, hx('#e8b058')); }
              else K.ell(Lr, ox, oy, 3.1 * s, 2.7 * s, (x, y, nx, ny) => (Math.abs(nx) < 0.16 && Math.abs(ny) < 0.65) || (Math.abs(ny) < 0.16 && Math.abs(nx) < 0.65) ? hx('#ebd8b8') : nx + ny < -0.4 ? hx('#9a6a42') : hx('#603c22'));
              K.commit(g, Lr, tink);
            }
          }
        }
        if (nori) { const [nx0, ny0] = at({ a: noriA, r: rBr * 0.76 }); K.ell(Lr, nx0, ny0, 3.4 * s, 3.4 * s, (x, y, nx, ny) => Math.abs(nx - ny) < 1.1 && Math.abs(nx + ny) < 1.1 ? (K.hash(x, y, 31) < 0.2 ? hx('#2a3a2a') : hx('#1a241c')) : 0); K.commit(g, Lr, tink); }
        // jammy egg (or twin eggs)
        {
          const [ex, ey] = at(egg);
          const eggs = twinEgg ? [[ex - 1.5 * s, ey - 1 * s, 3.5 * s, 3 * s], [ex + 2.2 * s, ey + 1.8 * s, 3.3 * s, 2.8 * s]] : [[ex, ey, 4.3 * s, 3.5 * s]];
          for (const [xx, yy, rx, ry] of eggs) {
            K.ell(Lr, xx, yy, rx, ry, (x, y, nx, ny) => { const r = Math.hypot((nx + 0.05) * 1.7, (ny + 0.02) * 1.6); return r < 0.55 ? hx('#e96f0a') : r < 0.9 ? (r < 0.72 && nx + ny < -0.3 ? hx('#ffc04a') : hx('#f59a1c')) : nx + ny < -0.4 ? WHITE : nx + ny > 0.9 ? hx('#d8cfbe') : hx('#f4efe4'); });
            K.commit(g, Lr, tink);
            put(g, xx - 1.1 * s, yy - 1.1 * s, hx('#fff0c0'));
          }
        }
        for (const sc of scal) { put(g, sc.x, sc.y, hx('#5aaa48')); put(g, sc.x + 1, sc.y, hx('#c8e890')); }
        if (brothK === 'Spicy') for (let k = 0; k < 5; k++) { const sc = scal[k]; put(g, sc.x, sc.y, hx('#ee2e22')); }
        for (let i = 0; i < n * n; i++) brothM[i] = d[i] === snap[i] && (snap[i] === BR[1] || snap[i] === BR[2] || snap[i] === BR[3]) ? 1 : 0;
        for (let i = 0; i < n * n; i++) if (noodM[i] && (d[i] === NOODLE[1] || d[i] === NOODLE[2] || d[i] === NOODLE[3])) nood.push(i, (i % n) + 0.5 - ncx, ((i / n) | 0) + 0.5 - ncy);
      }

      const base = d.slice();
      const chC1 = chopK === 'Red Lacquer' ? hx('#a4201c') : chopK === 'Ebony Gold' ? hx('#1e1c26') : hx('#c08040');
      const chC2 = chopK === 'Red Lacquer' ? hx('#dc4a38') : chopK === 'Ebony Gold' ? hx('#3c3848') : hx('#e0a868');
      const chTip = chopK === 'Ebony Gold' ? hx('#f4ce64') : hx('#f0c088');
      const ra = 1.25;
      const sticks = (tx, ty, gap, h, go) => {
        const L = n * 0.8, ang = ra + (0.72 - ra) * go - h * 0.12, ux = Math.cos(ang), uy = Math.sin(ang);
        for (const k of [-1, 1]) {
          const x0 = tx - uy * gap * 0.5 * k, y0 = ty + ux * gap * 0.5 * k;
          K.thick(Lr, x0, y0, x0 + ux * L, y0 + uy * L, 2, chC1);
          X.line(Lr, x0, y0, x0 + ux * L, y0 + uy * L, chC2);
          put(Lr, x0, y0, chTip);
        }
      };

      // deterministic interactive state (zero R() calls in frame loop!)
      let lift = -1, nextLift = 2.4 + (seed % 14) * 0.12, pick = [cx, cy], tapN = 0;
      let swirlOff = 0, swirlV = 0, dragOn = false, dragX = restX, dragY = restY, lastDX = restX, lastDY = restY, puff = 0;
      const ripples = [];
      const pickSpot = () => {
        tapN++;
        const a = noodleSkew + (K.hash(tapN, 3, seed) - 0.5) * 2.4 + Math.PI * 0.25;
        const r = rBr * (0.05 + K.hash(tapN, 5, seed) * 0.28);
        return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
      };
      const addRipple = (rx, ry) => { ripples.push({ x: rx, y: ry, r: 0.8 * s, life: 1 }); if (ripples.length > 10) ripples.shift(); };

      return (t, dt) => {
        dt = Math.min(dt || 1 / 12, 0.25);
        for (const tp of g.input.taps()) {
          const px = tp.x * n, py = tp.y * n, dist = Math.hypot(px - cx, py - cy);
          const tx = dist < rBr * 0.82 ? px : cx + (px - cx) / Math.max(1, dist) * rBr * 0.45;
          const ty = dist < rBr * 0.82 ? py : cy + (py - cy) / Math.max(1, dist) * rBr * 0.45;
          lift = 0.08; pick = [tx, ty]; puff = 1; swirlV += 1.4;
          addRipple(tx, ty);
        }
        if (g.input.down && g.input.inside) {
          const nx = g.input.x * n, ny = g.input.y * n;
          if (dragOn) {
            const mv = Math.hypot(nx - lastDX, ny - lastDY);
            swirlV += clamp((nx - lastDX) * 0.14 - (ny - lastDY) * 0.1, -2.5, 2.5);
            if (mv > 1.2 && Math.hypot(nx - cx, ny - cy) < rBr) addRipple(nx, ny);
          }
          dragOn = true; dragX = nx; dragY = ny; lastDX = nx; lastDY = ny; puff = Math.max(puff, 0.5);
        } else dragOn = false;

        swirlOff += swirlV * dt; swirlV *= Math.exp(-2.6 * dt); puff = Math.max(0, puff - dt * 1.1);
        if (!dragOn) {
          if (lift < 0 && t > nextLift) { lift = 0; pick = pickSpot(); }
          if (lift >= 0) { lift += dt / 6.5; if (lift >= 1) { lift = -1; tapN++; nextLift = t + 4.8 + K.hash(tapN, 11, seed) * 3.8; } }
        }

        d.set(base);
        // swirling noodles with sliding lamp highlight
        {
          const a = noodleSkew + Math.sin(t * 0.23) * 0.16 + swirlOff, ca = Math.cos(a), sa = Math.sin(a), bw = 2 * s;
          for (let k = 0; k < nood.length; k += 3) {
            const dx = nood[k + 1], dy = nood[k + 2], u = dx * ca + dy * sa, v = -dx * sa + dy * ca;
            const wave = v + Math.sin(u * 0.38 / s + Math.floor(v / bw) * 1.3 + t * 0.5) * 1.1 * s, band = Math.floor(wave / bw), sub = wave / bw - band;
            d[nood[k]] = sub < 0.42 ? (frac(u / (13 * s) - t * 0.09 + band * 0.37) < 0.07 ? NOODLE_GLINT : NOODLE[3]) : sub < 0.8 ? NOODLE[2] : NOODLE[1];
          }
        }
        for (const dr of drops) {
          const a = dr.a + t * dr.sp + swirlOff * 0.65, x = cx + Math.cos(a) * dr.r, y = cy + Math.sin(a) * dr.r;
          const i = (y | 0) * n + (x | 0);
          if (brothM[i]) d[i] = BR[4];
          if (dr.sz) { if (brothM[i + 1]) d[i + 1] = BR[3]; if (brothM[i + n]) d[i + n] = BR[3]; }
        }
        // broth ripples from tap/drag
        for (let i = ripples.length - 1; i >= 0; i--) {
          const rp = ripples[i]; rp.r += 10 * s * dt; rp.life -= dt * 1.1;
          if (rp.life <= 0) { ripples.splice(i, 1); continue; }
          K.ell(g, rp.x, rp.y, rp.r, rp.r, (x, y, nx, ny) => Math.abs(Math.hypot(nx, ny) - 0.88) < 0.2 && brothM[y * n + x] ? mix(d[y * n + x], BR[4], 0.72 * rp.life) : 0);
        }

        // chopsticks: dragged live OR lifting a tapped/timed bundle
        let tx = restX, ty = restY, gap = 3.5 * s, h = 0, go = 0;
        if (dragOn) {
          tx = dragX; ty = dragY - 2 * s; gap = 1.6 * s; h = 0.45; go = 1;
          if (Math.hypot(dragX - cx, dragY - cy) < rBr * 1.1) {
            for (let k = 0; k < 4; k++) {
              const off = (k - 1.5) * 0.9;
              X.line(g, tx + off, ty + 1, clamp(tx + off * 1.4, cx - rBr * 0.7, cx + rBr * 0.7), clamp(ty + 6 * s, cy - rBr * 0.7, cy + rBr * 0.7), k & 1 ? NOODLE[2] : NOODLE[3]);
            }
          }
        } else if (lift >= 0) {
          const ph = lift, ease = v => v * v * (3 - 2 * v);
          go = ph < 0.15 ? ease(ph / 0.15) : ph > 0.85 ? 1 - ease((ph - 0.85) / 0.15) : 1;
          h = ph < 0.2 ? 0 : ph < 0.4 ? ease((ph - 0.2) / 0.2) : ph < 0.65 ? 1 : ph < 0.8 ? 1 - ease((ph - 0.65) / 0.15) : 0;
          const hold = ph >= 0.4 && ph < 0.65 ? Math.sin((ph - 0.4) * 40) * 0.08 : 0;
          tx = restX + (pick[0] - restX) * go; ty = restY + (pick[1] - restY) * go - h * n * 0.28; gap = (ph > 0.15 && ph < 0.82 ? 1.5 : 3.5 - 2 * go) * s;
          if (h > 0.02) {
            const strands = Math.round(5 * s);
            for (let k = 0; k < strands; k++) {
              const off = (k - (strands - 1) / 2) * 0.9, sw = Math.sin(t * 3 + k) * 0.6 * h + hold * 10;
              for (let q = 0; q <= 22; q++) {
                const v = q / 22, x = tx + off * (1 - v) * 0.6 + (pick[0] - tx + off * 1.8) * v + Math.sin(v * Math.PI) * sw, y = ty + 1 + (pick[1] - ty - 1) * v;
                put(g, x, y, k % 2 ? NOODLE[2] : NOODLE[3]); if (k === strands - 1 || k === 0) put(g, x + (k ? 1 : -1), y, NOODLE[0]);
              }
            }
            const dp = (t * 1.3) % 1;
            if (h > 0.9) put(g, pick[0] + 0.5, ty + 3 + (pick[1] - ty - 3) * dp, BR[3]);
          }
          if (h > 0.05) K.thick(g, tx + 3 * s + h * 4 * s, ty + 3 * s + h * n * 0.28, tx + n * 0.6, ty + n * 0.6 + h * n * 0.1, 1, ink);
        }
        K.ell(Lr, restX + 1.5 * s, restY + 4 * s, 2 * s, 1.2 * s, (x, y, nx, ny) => ny < 0 ? bc[3] : bc[1]); K.commit(g, Lr, ink);
        sticks(tx, ty, gap, h, go); K.commit(g, Lr, ink);

        // steam curling off bowl (plus teacup steam on Bento Tray & extra puff on tap!)
        for (const w of wisps) {
          const life = frac(t / w.per + w.off), fade = Math.sin(life * Math.PI), y0 = cy + rBr * 0.3 - life * n * 0.3;
          for (let k = 0; k < 16; k++) {
            const y = Math.round(y0 - k * s), x = Math.round(w.x + Math.sin(k * 0.42 + t * 1.1 + w.ph) * (1 + k * 0.16) * s);
            if (y < 0 || y >= n || x < 0 || x >= n || K.hash(k, w.ph * 9 | 0, 3) < k / 22) continue;
            const i = y * n + x;
            d[i] = mix(d[i], STEAM, Math.min(0.92, (0.85 + puff * 0.15) * fade * (1 - k / 18)));
          }
        }
        if (teaPos) {
          for (let q = 0; q < 5; q++) {
            const sy = Math.round(teaPos[1] - 2 - frac(t * 0.5 + q * 0.2) * 6), sx = Math.round(teaPos[0] + Math.sin(t * 2 + q) * 0.9);
            if (sy >= 0 && sy < n && sx >= 0 && sx < n) d[sy * n + sx] = mix(d[sy * n + sx], STEAM, 0.55);
          }
        }

        // Rare Find overlays on Noodle Soup (Gold Leaf / Lucky Cat)
        if (rfNS.tier === 1 && nsGoldFlakes) {
          // Rare · Gold Leaf: delicate shimmering 24k gold-leaf flakes drifting on broth + gilded bowl rim glints!
          const gHi = hx('#fff8cc'), gMd = hx('#ffd448'), gDk = hx('#c4841c');
          for (let q = 0; q < nsGoldFlakes.length; q++) {
            const fl = nsGoldFlakes[q];
            const a = fl.a + t * 0.08 + swirlOff * 0.4;
            const fx = Math.round(cx + Math.cos(a) * rBr * fl.r);
            const fy = Math.round(cy + Math.sin(a) * rBr * fl.r);
            const tw = Math.sin(t * 4.5 + fl.ph) > 0.35;
            put(g, fx, fy, tw ? gHi : gMd);
            if ((q & 1) === 0) put(g, fx + 1, fy, gDk);
          }
          // Gilded bowl rim shimmer specks
          for (let q = 0; q < 16; q++) {
            const a = (q / 16) * TAU + t * 0.2;
            const rx = Math.round(cx + Math.cos(a) * (rb * 0.93));
            const ry = Math.round(cy + Math.sin(a) * (rb * 0.93));
            if (((q + ((t * 5) | 0)) & 3) === 0) put(g, rx, ry, gHi);
          }
        } else if (rfNS.tier === 2) {
          // Secret · Lucky Cat (Maneki-neko figurine perched on open counter corner beckoning with its paw!)
          const lx = Math.round(layoutK === 'Gyoza Set' ? n * 0.14 : layoutK === 'Square Bowl' ? n * 0.14 : n * 0.15);
          const ly = Math.round(layoutK === 'Classic' ? n * 0.85 : layoutK === 'Bento Tray' ? n * 0.16 : layoutK === 'Gyoza Set' ? n * 0.85 : n * 0.16);
          const w1 = hx('#fffaf0'), w2 = hx('#dcd4c4'), red = hx('#d92c34'), gold = hx('#ffd44c'), earPk = hx('#ee98a4');
          const wave = ((t * 4.2) | 0) & 1;
          const blink = ((t * 1.4) % 4) > 3.7;
          // Crisp dark outline & plump white porcelain Maneki-neko body
          rect(g, lx - 3, ly - 3, 7, 7, ink);
          rect(g, lx - 2, ly - 2, 5, 5, w1);
          rect(g, lx + 2, ly - 1, 1, 4, w2);
          // Pointed cat ears with pink centers
          put(g, lx - 2, ly - 3, w1); put(g, lx - 1, ly - 2, earPk);
          put(g, lx + 2, ly - 3, w1); put(g, lx + 1, ly - 2, earPk);
          // Blinking eyes + red collar + gold bell
          if (!blink) { put(g, lx - 1, ly - 1, ink); put(g, lx + 1, ly - 1, ink); }
          rect(g, lx - 2, ly + 1, 5, 1, red);
          put(g, lx, ly + 1, gold);
          // Raised beckoning paw animating up & down!
          put(g, lx - 3, ly - 1 - wave, w1);
          put(g, lx - 3, ly - wave, w2);
        }
      };
    },
  });

  // ---------------------------------------------------------------------------------------------------------
  // Typewriter: a typewriter on a desk under a lamp, seen from the front and a little above, typing made-up words.
  // Light: a warm desk lamp up on the left throws a pool across the desk and the machine; the room behind is a dim
  // blue evening; the sheet of paper in the lamp's light is the brightest thing.
  const MACHINES = {
    Mint: pal('#1c3a34 #2f6a5a #5aa48a #9ad4b4 #d8f4e2'), Red: pal('#3a1012 #7a2222 #b8402e #e07a5a #ffc8a8'),
    Cream: pal('#4a3a2a #8a7458 #c8b48a #e8dcb8 #fff8e4'), Teal: pal('#0e2a30 #1e5a62 #2f8a8a #6ec0b4 #c4ece0'),
    Black: pal('#141218 #26242e #3e3c4a #6a6878 #b4b2c0'), Blue: pal('#14203a #26406e #3e66a4 #78a0d0 #c8dcf4'),
  };
  const DESKS = { Oak: pal('#2d1107 #632f0c #925a26 #b48d61 #d5c1a0'), Walnut: pal('#200a08 #4a1e14 #74402a #9a6a4c #c49c7e'), Green: pal('#0c1a14 #183428 #2a5440 #4a7a5a #8ab08e') };
  const SHADES = { Brass: pal('#4a3410 #8a6420 #c89a3a #f0d07a'), Green: pal('#0c2a1a #1a5a34 #2e8a50 #6ac088'), Red: pal('#3a0c0c #7a1a16 #b4352a #e8705a') };
  const SYL = 'ka mi ren tu vo sa pel ta bri mo lun da fe ri zo nu tel ga sor ven ul dra mel ko ti va zu lo bo'.split(' ');
  // made-up words only: these syllables can still spell real words (checked against an English word list) or rude bits
  const REAL = new Set('LO TA TI MO NU DA SA GA KO VA FE RENZO SAMI SAMITI SABRI SAFE SAGA SAGAMI MOTEL LUNGA DATA SORTA VENTA VENLO DRAVA KOKODA VASARI RENTA'.split(' '));
  const RUDE = /RENT|DATA|SAFE|MOTEL|SEX|KILL|TIT|VAG|ASS|DIE|DEAD|GUN|HATE|NAZI|DAMN|KAKA|POO|PEE|FAG|NIG|ANAL|PORN|SLUT/;

})();

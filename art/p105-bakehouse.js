// Daily issue: from collections-replacements/lab/public/js/p105-bakehouse.js (server/tools/import-daily-issue.mjs), its counted pieces only
// Lab · Bakehouse: home baking in a kitchen, close up — Bread Rising, Cookie Jar, Pie Cooling.
// Chunky pixel art in the Set 4 way (flat stepped tones, 1-cell ink outlines, light that spills),
// rich structural variations, immediate tap/drag interactions, and 3 transformative 1/400 Legendaries each.
(function () {
  'use strict';
  const Math = window.Math;
  const P = window.Proto, U = P.U, X = U.X, K = U.K4;
  const add = def => P.addPixel(Object.assign({ set: 4, fam: 'Bakehouse' }, def));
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
  const lerp = (a, b, k) => a + (b - a) * k;
  const litRamp = (r, key, amb, ka = 0.12, aa = 0.22) => r.map((c, i) => i < 2 ? mix(c, amb, aa * (2 - i) / 2 + 0.05) : i > 2 ? mix(c, key, ka) : c);
  const mirror = g => { const { n, d } = g; for (let y = 0; y < n; y++) { let a = y * n, b = a + n - 1; while (a < b) { const v = d[a]; d[a++] = d[b]; d[b--] = v; } } };
  const shadowAt = (g, x, y, amb, k = 0.4) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < g.n && y < g.n) { const i = y * g.n + x; g.d[i] = mix(X.shade(g.d[i], 0.74), amb, k * 0.5); } };
  const lightAt = (g, x, y, key, k) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < g.n && y < g.n) { const i = y * g.n + x; g.d[i] = mix(g.d[i], key, k); } };
  const line = (g, x0, y0, x1, y1, col) => {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    let dx = Math.abs(x1 - x0), sx = x0 < x1 ? 1 : -1, dy = -Math.abs(y1 - y0), sy = y0 < y1 ? 1 : -1, e = dx + dy;
    for (let s = 0; s < 140; s++) {
      put(g, x0, y0, col);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  };
  const ring = (g, cx, cy, rx, ry, col, step = 0.09) => {
    for (let a = 0; a < TAU; a += step) put(g, Math.round(cx + Math.cos(a) * rx), Math.round(cy + Math.sin(a) * ry), col);
  };
  const spark = (g, x, y, col, a = 0.8) => {
    x = Math.round(x); y = Math.round(y);
    lightAt(g, x, y, col, a);
    if (a > 0.5) { lightAt(g, x - 1, y, col, a * 0.45); lightAt(g, x + 1, y, col, a * 0.45); lightAt(g, x, y - 1, col, a * 0.45); lightAt(g, x, y + 1, col, a * 0.45); }
  };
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
  const gingham = (TW, CL, x, r, k) => { const bx = (x + 64 >> 1) & 1, by = (r + 64 >> 1) & 1; return bx && by ? TW[k] : bx || by ? mix(TW[k], CL[k], 0.52) : CL[k]; };

  // =========================================================================================================
  // 1. BREAD RISING
  // =========================================================================================================
  const BR_BOWLS = { Blue: pal('#16223e #263c68 #3e5c94 #6a8cc0 #b0c8e4'), Green: pal('#1a3022 #2c5034 #487a4c #76a46c #b4d29c'), Mustard: pal('#4a300c #7a5414 #ac7e22 #d6a840 #f0d282'), Rose: pal('#3e1a22 #6a2e38 #9a4c52 #c6786e #ecb4a0') };
  const BR_TOWELS = { Red: pal('#4a1216 #82222a #b63a38 #dc6a5a'), Blue: pal('#16244a #274280 #4466b0 #82a0d6'), Green: pal('#16341e #285a32 #44864c #80b678'), Yellow: pal('#4e3a0e #8a6418 #c0922a #e6c45a') };
  const BR_CLOTH = pal('#6e6a62 #a8a092 #d8d0be #f6f0e0');
  const DOUGH = pal('#86705e #b49a80 #d8c3a4 #efe0c4 #fcf4e2');
  const CRUST = pal('#341608 #622c12 #96501e #c47e34 #e8b25e');
  const RYE_CRUST = pal('#22100a #3e2014 #623620 #8a5434 #b88254');
  const GOLD_CRUST = pal('#522408 #924812 #cc7420 #f0aa38 #ffe088');
  const BR_WALLS = { Sage: pal('#1c2826 #2a3a36 #3a4e48 #50665c #6a8274'), Slate: pal('#1a2030 #263042 #344156 #4a586e #66748a'), Clay: pal('#2a1a1a #3e2826 #563a34 #6e4e44 #8a6656') };
  const BR_LIGHTS = {
    Morning: { key: hx('#ffe4a8'), amb: hx('#34445a'), sky: pal('#78a6cc #94bcda #b8d4e2'), beam: 0.24 },
    Noon: { key: hx('#fff6dc'), amb: hx('#3c4e62'), sky: pal('#5088c4 #74a4d4 #9cc2e0'), beam: 0.2 },
    'Golden Hour': { key: hx('#ffb46a'), amb: hx('#362c4a'), sky: pal('#b86054 #d88a68 #eab686'), beam: 0.28 },
    Candlelight: { key: hx('#ffc46e'), amb: hx('#1c203a'), sky: pal('#0c1228 #161f40 #222e56'), beam: 0.0 },
  };
  const BR_OUTSIDE = {
    Garden: { hedge: pal('#1e3a24 #2e5432 #467244 #68925a'), tree: pal('#2a4a2c #3e6a3a #5e8c4c'), top: 0 },
    Blossom: { hedge: pal('#1e3a24 #2e5432 #467244 #68925a'), tree: pal('#a45a78 #d488a2 #f2bccc'), top: 0 },
    Rain: { hedge: pal('#182e28 #244038 #36584e #4e7266'), tree: pal('#1e3430 #2e4c44 #44685e'), top: 0 },
    Snow: { hedge: pal('#2a3a40 #3e5056 #a8b6c4 #c8d4dc'), tree: pal('#34504a #7e949c #b4c4cc'), top: 1 },
  };

  function drawLoaf(L, cx, y0, rx, h, kb, shape, sk, seed, dent, doughR = DOUGH, crustR = CRUST) {
    if (shape === 'Brioche') {
      // Fluted golden crown + cute topknot
      for (let x = Math.floor(cx - rx * 0.9); x <= Math.ceil(cx + rx * 0.9); x++) {
        const u = (x + 0.5 - cx) / (rx * 0.9); if (Math.abs(u) >= 1) continue;
        const s = Math.sqrt(1 - u * u), flute = Math.sin(u * 15) * 0.14;
        const top = y0 - h * 0.85 * Math.pow(s, 0.6) + dent(x), bot = y0 + 1.5 * s;
        for (let y = Math.floor(top); y <= Math.ceil(bot); y++) {
          if (y + 0.5 < top || y - 0.5 > bot) continue;
          const v = clamp((y0 - y) / Math.max(1, h * s), 0, 1);
          const lit = -u * 0.55 + v * 0.5 + flute - (y > y0 ? 0.35 : 0);
          const k = lit > 0.4 ? 4 : lit > 0.15 ? 3 : lit > -0.15 ? 2 : lit > -0.45 ? 1 : 0;
          put(L, x, y, mix(doughR[k], crustR[k], kb));
        }
      }
      // Brioche topknot
      const kr = Math.max(2.6, rx * 0.34), ky = y0 - h * 0.84 - kr * 0.35 + dent(cx) * 0.7;
      K.ell(L, cx, ky, kr, kr * 0.85, (x, y, nx, ny) => {
        const lit = -nx * 0.55 - ny * 0.6;
        const k = lit > 0.38 ? 4 : lit > 0.12 ? 3 : lit > -0.2 ? 2 : 1;
        return mix(doughR[k], crustR[k], kb);
      });
      return;
    }
    if (shape === 'Braided') {
      // Three-plait challah braid
      const nPl = 4;
      for (let j = -1; j <= nPl; j++) {
        const px = cx - rx * 0.72 + (j + 1) * (rx * 1.44 / (nPl + 1));
        const rxb = rx * 0.38, hy = h * (0.55 + 0.3 * (1 - Math.abs((px - cx) / rx))) - dent(px) * 0.6;
        K.ell(L, px, y0 - hy * 0.52, rxb, hy * 0.68, (x, y, nx, ny) => {
          const lit = -nx * 0.5 - ny * 0.62 + ((j & 1) ? 0.08 : -0.04);
          let k = lit > 0.38 ? 4 : lit > 0.12 ? 3 : lit > -0.22 ? 2 : lit > -0.5 ? 1 : 0;
          let c = mix(doughR[k], crustR[k], kb);
          if (kb > 0.45 && ny < 0 && K.hash(x, y, seed + j * 11) < 0.09) c = hx('#f8eed0'); // sesame seeds
          return c;
        });
      }
      return;
    }
    for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      const u = (x + 0.5 - cx) / rx; if (Math.abs(u) >= 1) continue;
      const s = Math.sqrt(1 - u * u), top = y0 - h * Math.pow(s, 0.75) + dent(x), bot = y0 + 1.6 * s;
      for (let y = Math.floor(top); y <= Math.ceil(bot); y++) {
        if (y + 0.5 < top || y - 0.5 > bot) continue;
        const v = clamp((y0 - y) / Math.max(1, h * s), 0, 1);
        const lit = -u * 0.62 + v * 0.55 - (y > y0 ? 0.4 : 0);
        const k = lit > 0.42 ? 4 : lit > 0.18 ? 3 : lit > -0.12 ? 2 : lit > -0.45 ? 1 : 0;
        let c = mix(doughR[k], crustR[k], kb);
        const cut = (yy) => {
          const vv = clamp((y0 - yy) / Math.max(1, h * s), 0, 1); if (sk <= 0 || vv < 0.3) return false;
          if (shape === 'Boule') return Math.abs(yy - (y0 - h * 0.6 - u * h * 0.3)) < 0.6 && Math.abs(u + 0.05) < 0.55;
          if (shape === 'Batard') { for (let j = -1; j <= 1; j++) { const uc = j * 0.42 + (vv - 0.62) * 0.6; if (Math.abs(u - uc) * rx < 0.75 && vv > 0.4 && vv < 0.9) return true; } return false; }
          return (Math.abs(u) * rx < 0.6 && vv > 0.42) || (Math.abs(vv - 0.74) * h < 0.6 && Math.abs(u) < 0.5);
        };
        if (cut(y)) c = mix(mix(doughR[1], crustR[0], kb), mix(doughR[3], hx('#f6e2b4'), kb), sk);
        else if (cut(y - 1)) c = mix(c, crustR[0], sk * kb * 0.85);
        else if (kb > 0.6 && shape !== 'Batard' && v > 0.55 && K.hash(x, y, seed) < 0.15) c = mix(c, hx('#f4ead6'), 0.65);
        put(L, x, y, c);
      }
    }
  }

  add({
    name: 'Bread Rising', countTraits: ["Loaf","Kitchen","Light","Rare Find"], seed: 0, sizes: [50], fps: 12,
    interactive: 'Tap to poke the dough & puff flour; hold & drag to dust flour and warm the loaf.',
    recipe: 'Home dough rising on a kitchen sill across cottage, hearth, pantry and bay-window kitchens: the dough swells and lifts the towel, turns out onto the board, shapes and bakes into a steaming boule, batard, brioche or braid. Tap to poke and puff flour; hold and drag to dust flour and warm the loaf.',
    make(R, U, g) {
      const { n, d } = g;
      const leg = legOf(g, 'Bread Rising', ['Hearth Forge', 'Moonlit Mill', 'Astral Sourdough']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');

      // Shared interaction buffers (deterministic, zero R draws)
      const L = K.layer(n);
      const pokes = [], puffs = [], trail = [];
      let pSeq = 0, lastDrag = -9, warmHold = 0;
      const dentAt = (t, x) => {
        let s = 0;
        for (const p of pokes) { const age = t - p.t; if (age < 0 || age > 2.6) continue; s += 3.6 * Math.exp(-age * 1.15) * Math.exp(-(((x - p.x) / 2.6) ** 2)); }
        return s;
      };
      const handleInput = (t, flip, puffCol, cx0) => {
        for (const tp of g.input.taps()) {
          const tx = Math.round((flip ? 1 - tp.x : tp.x) * n), ty = Math.round(tp.y * n);
          pokes.push({ x: tx, y: ty, t });
          for (let j = 0; j < 7; j++) {
            const a = (j / 7) * TAU + K.hash(pSeq, j, 91) * 0.6;
            const sp = 4 + K.hash(pSeq, j + 11, 91) * 7;
            puffs.push({ x: tx, y: ty, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 4.5, t, life: 1.4 + K.hash(pSeq, j + 23, 91) * 0.7, col: puffCol });
          }
          pSeq++;
        }
        while (pokes.length > 5) pokes.shift();
        while (puffs.length > 36) puffs.shift();
        if (g.input.down && g.input.inside) {
          const mx = Math.round((flip ? 1 - g.input.x : g.input.x) * n), my = Math.round(g.input.y * n);
          warmHold = Math.min(1, warmHold + 0.16);
          if (t - lastDrag > 0.06) {
            lastDrag = t;
            for (let j = 0; j < 2; j++) {
              const ox = (K.hash(pSeq, j, 41) - 0.5) * 4;
              trail.push({ x: mx + ox, y: my, vx: (K.hash(pSeq, j + 5, 41) - 0.5) * 2.5, vy: 3 + K.hash(pSeq, j + 9, 41) * 3.5, t, life: 1.5, col: puffCol });
            }
            pSeq++;
            if (Math.abs(mx - cx0) < 16 && my > 16 && my < 44) pokes.push({ x: mx, y: my, t: t - 0.35 });
          }
        } else warmHold = Math.max(0, warmHold - 0.08);
        while (trail.length > 40) trail.shift();
      };
      const drawPuffs = (t, keyCol) => {
        for (const p of puffs) {
          const age = t - p.t; if (age < 0 || age > p.life) continue;
          const u = age / p.life, px = p.x + p.vx * age * (1 - u * 0.35), py = p.y + p.vy * age + 6 * age * age;
          const a = (1 - u) * 0.85;
          lightAt(g, px, py, p.col, a);
          if (u < 0.55) { lightAt(g, px + 1, py, p.col, a * 0.65); lightAt(g, px, py - 1, p.col, a * 0.5); }
        }
        for (const p of trail) {
          const age = t - p.t; if (age < 0 || age > p.life) continue;
          const u = age / p.life, px = p.x + p.vx * age + Math.sin(age * 4 + p.x) * 0.8, py = p.y + p.vy * age;
          const a = (1 - u) * 0.8;
          lightAt(g, px, py, p.col, a);
          if (u < 0.45) lightAt(g, px + 1, py, keyCol, a * 0.45);
        }
      };

      // ==================== LEGENDARY BRANCHES (Bread Rising) ====================
      if (leg) {
        const LR = leg.R;
        for (let i = 0; i < 5; i++) LR();
        const lseed = LR.int(1, 999);
        // --- LEGENDARY 0: HEARTH FORGE ---
        if (leg.id === 0) {
          const flameK = wpick(LR, [['Oak Amber', 4], ['Blue Gas', 3], ['Cherry Blaze', 3]]);
          const vesselK = wpick(LR, [['Cast Iron', 4], ['Clay Cloche', 3], ['Stone Peel', 3]]);
          const crumbK = wpick(LR, [['Golden Crust', 4], ['Charred Rye', 3], ['Gilded Honey', 3]]);
          T(g, 'Flame', flameK); T(g, 'Vessel', vesselK); T(g, 'Crumb', crumbK);
          const FLM = flameK === 'Blue Gas' ? pal('#14245a #244ea8 #4688e4 #88d0ff #eef8ff')
            : flameK === 'Cherry Blaze' ? pal('#4a0e1e #8a1c30 #cc3844 #f47c64 #ffe0b8')
            : pal('#4a1408 #942e0c #d85c14 #f8a22e #fff0a8');
          const amb = flameK === 'Blue Gas' ? hx('#12162a') : hx('#1a1018');
          const key = FLM[3], ink = hx('#160e14');
          const BRICK = litRamp(pal('#241416 #3e2020 #5e3028 #824432 #a65e40'), key, amb, 0.14, 0.2);
          const HEARTH = litRamp(pal('#1c1216 #322024 #4c3234 #6c4a46 #90685a'), key, amb, 0.14, 0.18);
          const VES = vesselK === 'Clay Cloche' ? litRamp(pal('#3e1c14 #6e3422 #9c5234 #c6764c #e4a072'), key, amb)
            : vesselK === 'Stone Peel' ? litRamp(pal('#3a281a #5e422a #86603c #ac8254 #cfa674'), key, amb)
            : litRamp(pal('#161822 #242836 #383e50 #545c72 #828ca4'), key, amb);
          const crustR = crumbK === 'Charred Rye' ? RYE_CRUST : crumbK === 'Gilded Honey' ? GOLD_CRUST : CRUST;
          const bg = { n, d: new Uint32Array(n * n) };
          const cx = 25, archCy = 26, archRx = 19, archRy = 20;
          for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
            const dx = (x - cx) / archRx, dy = (y - archCy) / archRy;
            const inOven = y < 38 && (y >= archCy ? Math.abs(x - cx) < archRx : (dx * dx + dy * dy) < 1);
            if (inOven) {
              const dist = Math.hypot(dx, Math.min(0, dy));
              bg.d[y * n + x] = dist > 0.72 ? mix(amb, FLM[0], 0.35) : dist > 0.45 ? mix(amb, FLM[0], 0.6) : FLM[0];
            } else if (y >= 38) {
              const row = (y - 38) >> 1, bx = (x + (row & 1) * 4) % 9;
              let k = (y === 38) ? 4 : (bx === 0 || (y - 38) % 3 === 2) ? 0 : 2;
              if (y > 44) k = Math.max(0, k - 1);
              if (Math.abs(x - cx) < 15 && y < 44 && k < 4) k++;
              bg.d[y * n + x] = HEARTH[k];
            } else {
              const row = y >> 2, bx = (x + (row & 1) * 4) % 8, gy = y & 3;
              const ringD = Math.hypot(dx, Math.min(0, dy));
              if (ringD >= 0.96 && ringD <= 1.24 && y <= 38) {
                const ang = Math.atan2(y - archCy, x - cx), seg = Math.floor((ang + Math.PI) * 5.5);
                const edge = Math.abs(ringD - 0.96) < 0.06 || Math.abs(ringD - 1.24) < 0.06 || Math.abs(((ang + Math.PI) * 5.5) % 1) < 0.1;
                bg.d[y * n + x] = edge ? BRICK[0] : BRICK[(seg & 1) ? 3 : 2];
              } else {
                const h = K.hash(x >> 3, row, lseed);
                bg.d[y * n + x] = bx === 0 || gy === 3 ? BRICK[0] : h < 0.35 ? BRICK[1] : BRICK[2];
              }
            }
          }
          // Glowing coal bed along back of oven floor + precomputed warm oven halo
          for (let y = 34; y <= 37; y++) for (let x = cx - 17; x <= cx + 17; x++) {
            const h = K.hash(x, y, lseed + 7);
            bg.d[y * n + x] = h < 0.35 ? FLM[2] : h < 0.7 ? FLM[1] : FLM[3];
          }
          K.glow(bg, cx, 26, 20, FLM[3], 4, 0.24);
          const open = LR.pick([1.5, 4.2, 7.5, 10.5]);
          const embers = [];
          for (let k = 0; k < 14; k++) embers.push({ x: cx - 15 + LR.range(0, 30), s: LR.range(5, 11), ph: LR.range(0, TAU), drift: LR.range(-3, 3) });
          return (t) => {
            handleInput(t, false, FLM[4], cx);
            d.set(bg.d);
            // Animated roaring fire tongues inside the oven arch
            const flare = warmHold * 3.5 + (pokes.length && t - pokes[pokes.length - 1].t < 1.2 ? 3 : 0);
            for (let x = cx - 16; x <= cx + 16; x++) {
              const u = (x - cx) / 16, archTop = archCy - Math.sqrt(Math.max(0, 1 - u * u)) * (archRy - 2);
              const fh = (10 + flare + Math.sin(x * 0.45 + t * 5.2) * 3.2 + Math.sin(x * 0.9 - t * 7.8) * 2.1) * (1 - 0.35 * u * u);
              const fy0 = Math.max(Math.ceil(archTop), Math.floor(35 - fh));
              for (let y = fy0; y <= 35; y++) {
                const v = (35 - y) / Math.max(1, fh);
                const k = v < 0.25 ? 4 : v < 0.52 ? 3 : v < 0.78 ? 2 : 1;
                d[y * n + x] = FLM[k];
              }
            }
            if (warmHold > 0.1) K.glow(g, cx, 28, 13, FLM[3], 3, 0.18 * warmHold);
            // Loaf rising & baking on vessel
            const cyc = ((t + open) % 14 + 14) % 14;
            const rise = 0.5 + 0.5 * Math.sin(cyc / 14 * TAU);
            const kb = clamp(0.45 + 0.55 * ease(cyc / 10), 0.3, 1);
            const base = 39;
            // Vessel base
            if (vesselK === 'Cast Iron') {
              for (let y = 32; y <= 41; y++) for (let x = cx - 13; x <= cx + 13; x++) {
                const u = (x - cx) / 13, k = y === 32 ? 4 : Math.abs(u) > 0.75 ? 1 : u < 0 ? 3 : 2;
                if (y < 40 || Math.abs(u) < 0.88) put(L, x, y, VES[k]);
              }
              // Side handles
              for (const sgn of [-1, 1]) { put(L, cx + sgn * 14, 34, VES[3]); put(L, cx + sgn * 15, 34, VES[2]); put(L, cx + sgn * 15, 35, VES[1]); }
            } else if (vesselK === 'Clay Cloche') {
              for (let y = 35; y <= 41; y++) for (let x = cx - 14; x <= cx + 14; x++) {
                const u = (x - cx) / 14; if (y === 41 && Math.abs(u) > 0.85) continue;
                put(L, x, y, VES[y === 35 ? 4 : u < -0.2 ? 3 : u < 0.5 ? 2 : 1]);
              }
            } else {
              // Stone Peel with long handle extending left
              for (let x = 2; x <= cx + 14; x++) for (let y = 39; y <= 41; y++) {
                if (x < cx - 13 && y !== 40) continue;
                put(L, x, y, VES[y === 39 ? 4 : y === 40 ? 2 : 1]);
              }
            }
            const loafY = vesselK === 'Cast Iron' ? 35 : vesselK === 'Clay Cloche' ? 37 : 39;
            drawLoaf(L, cx, loafY, 11.5 + rise * 1.2, 9.5 + rise * 3.5 + warmHold * 1.8, kb, 'Boule', 0.85, lseed, x => dentAt(t, x), DOUGH, crustR);
            K.commit(g, L, ink);
            // Floating glowing embers
            for (const em of embers) {
              const ey = 36 - ((t * em.s + em.ph * 5) % 30);
              const ex = em.x + Math.sin(t * 2.5 + em.ph) * 2.5 + em.drift * (36 - ey) * 0.08;
              if (ey > 5) spark(g, ex, ey, FLM[ey > 20 ? 4 : 3], 0.75);
            }
            drawPuffs(t, FLM[4]);
          };
        }

        // --- LEGENDARY 1: MOONLIT MILL ---
        if (leg.id === 1) {
          const moonK = wpick(LR, [['Full Harvest', 4], ['Crescent', 3], ['Blood Eclipse', 3]]);
          const paperK = wpick(LR, [['Indigo Washi', 4], ['Warm Mulberry', 3], ['Slate Print', 3]]);
          const lantK = wpick(LR, [['Vermilion', 4], ['Amber', 3], ['Jade', 3]]);
          T(g, 'Moon', moonK); T(g, 'Paper', paperK); T(g, 'Lantern', lantK);
          const PAP = paperK === 'Warm Mulberry' ? pal('#1c1824 #2c2638 #423c52 #665e74 #9c92a4')
            : paperK === 'Slate Print' ? pal('#141c24 #222e3c #364658 #54687c #8ca0b2')
            : pal('#0c142a #162444 #243864 #3e588c #7898c6');
          const MOON = moonK === 'Blood Eclipse' ? pal('#641620 #a82c34 #e46658 #ffb69a')
            : moonK === 'Crescent' ? pal('#6888b4 #a4c8e8 #d8eefc #f8fcff')
            : pal('#9c8452 #d4bc7e #f2e2b4 #fff8e4');
          const LANT = lantK === 'Jade' ? pal('#144a48 #26847c #54c4b4 #b4f0e4')
            : lantK === 'Amber' ? pal('#5a300e #a65c18 #e89c36 #ffe094')
            : pal('#5a1418 #a82828 #e25242 #ffb094');
          const amb = PAP[0], key = MOON[2], ink = hx('#0e1424');
          const BOWL = pal('#162448 #2a467e #547ab8 #a0bedc #e8f2fa');
          const MDOUGH = pal('#384460 #627292 #96a8c6 #cad8ec #f2f6fc');
          const MCRUST = pal('#2a283c #4c465e #786e88 #ac9eb4 #dfd4e2');
          const bg = { n, d: new Uint32Array(n * n) };
          const wcx = 16, wcy = 15, wr = 11;
          for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
            const grain = ((x * 3 + y * 11 + lseed) % 19 === 0) ? 1 : 0;
            if (y < 32) bg.d[y * n + x] = PAP[y < 14 ? (grain ? 1 : 0) : y < 24 ? (grain ? 2 : 1) : (grain ? 3 : 2)];
            else {
              // Woodblock timber counter
              const pl = (y - 32) % 4 === 3 || y === 32;
              bg.d[y * n + x] = pl ? PAP[0] : PAP[y < 36 ? 2 : 1];
            }
          }
          // Round lattice mill window sky + moon
          for (let y = wcy - wr - 1; y <= wcy + wr + 1; y++) for (let x = wcx - wr - 1; x <= wcx + wr + 1; x++) {
            if (x < 0 || y < 0 || x >= n || y >= n) continue;
            const dist = Math.hypot(x - wcx, y - wcy);
            if (dist > wr + 1.2) continue;
            if (dist > wr - 0.6) { bg.d[y * n + x] = PAP[3]; continue; }
            let c = mix(PAP[0], hx('#101a38'), 0.45);
            const md = Math.hypot(x - (wcx - 1), y - (wcy - 1));
            if (moonK === 'Crescent') {
              const cut = Math.hypot(x - (wcx + 2.2), y - (wcy - 2.2));
              if (md < 6.4 && cut > 5.0) c = MOON[md < 4 ? 3 : 2];
              else if (md < 9.5) c = mix(c, MOON[0], 0.35);
            } else {
              if (md < 6.2) c = MOON[md < 3.5 ? 3 : md < 5.2 ? 2 : 1];
              else if (md < 9.2) c = mix(c, MOON[0], 0.45);
            }
            bg.d[y * n + x] = c;
          }
          // Vermilion hanko woodblock stamp in top-right corner
          rect(bg, 43, 3, 4, 5, hx('#a82628'));
          put(bg, 44, 4, hx('#f4e6d8')); put(bg, 45, 5, hx('#f4e6d8')); put(bg, 44, 6, hx('#f4e6d8')); put(bg, 45, 6, hx('#f4e6d8'));
          // Hanging paper lantern on far right
          const lx = 42, ly = 14;
          line(bg, lx, 0, lx, ly - 3, PAP[3]);
          K.ell(bg, lx, ly + 1, 3.2, 4.2, (x, y, nx, ny) => LANT[nx * nx + ny * ny < 0.3 ? 3 : ny < 0 ? 2 : 1]);
          rect(bg, lx - 2, ly - 3, 5, 1, ink); rect(bg, lx - 2, ly + 5, 5, 1, ink);
          K.glow(bg, lx, ly + 1, 13, LANT[2], 3, 0.25);

          const cx = 27, open = LR.pick([2.5, 6.0, 9.5, 13.0]);
          const flakes = [];
          for (let k = 0; k < 14; k++) flakes.push({ x: LR.range(2, 48), y: LR.range(2, 42), s: LR.range(2, 5), ph: LR.range(0, TAU) });
          return (t) => {
            handleInput(t, false, MOON[3], cx);
            d.set(bg.d);
            // Slowly rotating wooden mill-wheel sails behind the round window
            const ang0 = t * 0.32;
            for (let b = 0; b < 4; b++) {
              const a = ang0 + b * (Math.PI / 2), ca = Math.cos(a), sa = Math.sin(a);
              for (let r = 1; r <= wr - 1; r++) {
                const sx = Math.round(wcx + ca * r), sy = Math.round(wcy + sa * r);
                if (Math.hypot(sx - wcx, sy - wcy) < wr - 0.7) {
                  put(g, sx, sy, ink);
                  if (r > 3) put(g, Math.round(sx - sa * 1.4), Math.round(sy + ca * 1.4), PAP[1]);
                }
              }
            }
            // Window lattice bars over the rotating wheel
            for (let x = wcx - wr + 1; x <= wcx + wr - 1; x++) if (Math.hypot(x - wcx, 0) < wr) put(g, x, wcy, PAP[3]);
            for (let y = wcy - wr + 1; y <= wcy + wr - 1; y++) if (Math.hypot(0, y - wcy) < wr) put(g, wcx, y, PAP[3]);
            // Porcelain bowl + rising moonlit dough
            const cyc = ((t + open) % 16 + 16) % 16, rise = 0.5 - 0.5 * Math.cos(cyc / 16 * TAU);
            const hd = lerp(4, 11, rise) + warmHold * 2;
            // Dome dough
            for (let x = cx - 12; x <= cx + 12; x++) {
              const u = (x - cx) / 12; if (Math.abs(u) >= 1) continue;
              const s = Math.sqrt(1 - u * u), top = 29 - hd * s + dentAt(t, x);
              for (let y = Math.floor(top); y <= 31; y++) {
                const v = clamp((30 - y) / Math.max(1, hd * s), 0, 1), lit = -u * 0.65 + v * 0.55;
                put(L, x, y, MDOUGH[lit > 0.35 ? 4 : lit > 0.1 ? 3 : lit > -0.2 ? 2 : 1]);
              }
            }
            // Blue-and-white wave porcelain bowl
            for (let y = 29; y <= 41; y++) {
              const tt = (y - 29) / 12, hw = 13 * Math.sqrt(Math.max(0.1, 1 - tt * tt * 0.65));
              for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
                const u = (x - cx) / hw;
                let k = u < -0.4 ? 4 : u < 0.2 ? 3 : u < 0.65 ? 2 : 1;
                let c = BOWL[k];
                if (y > 32 && y < 38 && ((Math.sin(x * 0.85) > 0.25 && y === 35) || (Math.cos(x * 0.85) > 0.35 && y === 34))) c = BOWL[0];
                if (y === 29) c = BOWL[4];
                put(L, x, y, c);
              }
            }
            K.commit(g, L, ink);
            // Woodblock banded rising steam ribbons
            for (let s = 0; s < 3; s++) {
              const bx = cx - 5 + s * 5;
              for (let j = 0; j < 13; j++) {
                const sy = 24 - hd * 0.6 - j - ((t * 4 + s * 3) % 4);
                const sx = bx + Math.sin(sy * 0.35 + t * 2 + s) * 2.2;
                if (sy > 2 && sy < 28) { put(g, Math.round(sx), Math.round(sy), MOON[3]); put(g, Math.round(sx) + 1, Math.round(sy), MOON[2]); }
              }
            }
            // Drifting silver flour snow
            for (const fl of flakes) {
              const fy = (fl.y + t * fl.s) % 46, fx = fl.x + Math.sin(t + fl.ph) * 2.5;
              lightAt(g, fx, fy, MOON[3], 0.6);
            }
            drawPuffs(t, LANT[3]);
          };
        }

        // --- LEGENDARY 2: ASTRAL SOURDOUGH ---
        const nebK = wpick(LR, [['Amethyst', 4], ['Solar Gold', 3], ['Aurora Teal', 3]]);
        const orbK = wpick(LR, [['Brass Rings', 4], ['Twin Moons', 3], ['Comet Tail', 3]]);
        const startK = wpick(LR, [['Starlight', 4], ['Eclipse', 3], ['Supernova', 3]]);
        T(g, 'Nebula', nebK); T(g, 'Orbit', orbK); T(g, 'Starter', startK);
        const NEB = nebK === 'Solar Gold' ? pal('#221232 #542246 #9c423c #e48a3e #ffdc8a')
          : nebK === 'Aurora Teal' ? pal('#0c1430 #143054 #20607c #48a8b8 #a8f0ea')
          : pal('#120c2c #2c1854 #5a2c8c #a058cc #ecc0ff');
        const STAR = startK === 'Supernova' ? pal('#64223a #b84448 #f48c4c #ffe08a #fffce4')
          : startK === 'Eclipse' ? pal('#1c183c #383072 #6c62b8 #b2a8ea #eef0ff')
          : pal('#243062 #4462a6 #74a2e0 #b4dcff #f4fbff');
        const BRASS = pal('#463010 #7e581c #ba8830 #e8be5a #fff0a8');
        const ink = hx('#0c0e22'), amb = hx('#0b0e24');
        const bg = { n, d: new Uint32Array(n * n) };
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          if (y < 36) {
            const wv = Math.sin(x * 0.14 + y * 0.11 + lseed) + Math.cos(x * 0.08 - y * 0.16);
            const k = wv > 1.1 ? 3 : wv > 0.45 ? 2 : wv > -0.35 ? 1 : 0;
            bg.d[y * n + x] = NEB[k];
          } else {
            // Observatory obsidian stone sill with inlaid brass trim
            bg.d[y * n + x] = y === 36 ? BRASS[3] : y === 37 ? BRASS[1] : ((x + y) % 7 === 0 ? hx('#1c1e38') : hx('#121428'));
          }
        }
        const stars = [];
        for (let k = 0; k < 26; k++) stars.push({ x: LR.int(1, 48), y: LR.int(1, 34), ph: LR.range(0, TAU), hi: k < 7 });
        const cx = 25, open = LR.pick([1, 4, 7.5, 11]);
        K.glow(bg, cx, 22, 18, STAR[3], 4, 0.26);
        return (t) => {
          handleInput(t, false, STAR[4], cx);
          d.set(bg.d);
          // Twinkling stars
          for (const st of stars) {
            const tw = 0.5 + 0.5 * Math.sin(t * 2.6 + st.ph);
            if (st.hi && tw > 0.6) spark(g, st.x, st.y, STAR[4], 0.85);
            else lightAt(g, st.x, st.y, STAR[3], 0.35 + tw * 0.55);
          }
          // Back orbit ring / comet
          if (orbK === 'Brass Rings') {
            for (let a = Math.PI; a < TAU; a += 0.08) {
              const rx = 20, ry = 7, px = cx + Math.cos(a) * rx, py = 24 + Math.sin(a) * ry + Math.cos(a) * 3;
              put(g, Math.round(px), Math.round(py), BRASS[1]);
            }
          } else if (orbK === 'Comet Tail') {
            const ct = ((t * 0.22 + 0.45) % 1), kx = lerp(6, 46, ct), ky = lerp(14, 5, ct);
            for (let j = 0; j < 13; j++) { lightAt(g, kx - j * 1.1, ky + j * 0.22, NEB[4], (1 - j / 13) * 0.85); lightAt(g, kx - j * 1.1, ky + j * 0.22 + 1, NEB[3], (1 - j / 13) * 0.5); }
            spark(g, kx, ky, hx('#fffce8'), 0.95);
          }
          // Glowing astral dough dome with internal cosmic swirls & constellation dots
          const cyc = ((t + open) % 14 + 14) % 14, swell = 0.5 + 0.5 * Math.sin(cyc / 14 * TAU);
          const hd = lerp(6, 12.5, swell) + warmHold * 2.2;
          for (let x = cx - 12; x <= cx + 12; x++) {
            const u = (x - cx) / 12; if (Math.abs(u) >= 1) continue;
            const s = Math.sqrt(1 - u * u), top = 28 - hd * s + dentAt(t, x);
            for (let y = Math.floor(top); y <= 31; y++) {
              const v = clamp((29 - y) / Math.max(1, hd * s), 0, 1);
              const swirl = Math.sin(x * 0.4 - t * 1.8 + y * 0.35);
              let k = v > 0.78 ? 3 : v > 0.45 ? 2 : v > 0.16 ? 1 : 0;
              if (swirl > 0.55) k = Math.min(4, k + 1);
              const starDot = K.hash(x, y, lseed + 13) < 0.055 && v > 0.25;
              put(L, x, y, starDot ? hx('#fff8d4') : STAR[k]);
            }
          }
          // Faceted crystal-obsidian bowl with brass rim
          for (let y = 28; y <= 40; y++) {
            const tt = (y - 28) / 12, hw = 13 * Math.sqrt(Math.max(0.12, 1 - tt * tt * 0.68));
            for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
              const u = (x - cx) / hw, facet = Math.floor((u + 1) * 3.5);
              let c = y <= 29 ? BRASS[u < 0 ? 4 : 2] : (facet % 2 === 0 ? hx('#262848') : hx('#181a34'));
              if (y === 34) c = BRASS[u < 0 ? 3 : 1];
              put(L, x, y, c);
            }
          }
          K.commit(g, L, ink);
          // Front orbital elements
          if (orbK === 'Brass Rings') {
            for (let a = 0; a < Math.PI; a += 0.08) {
              const px = cx + Math.cos(a) * 20, py = 24 + Math.sin(a) * 7 + Math.cos(a) * 3;
              put(g, Math.round(px), Math.round(py), BRASS[3]);
            }
            const oa = t * 1.4, bx = cx + Math.cos(oa) * 20, by = 24 + Math.sin(oa) * 7 + Math.cos(oa) * 3;
            spark(g, bx, by, BRASS[4], 0.95);
          } else if (orbK === 'Twin Moons') {
            for (let m = 0; m < 2; m++) {
              const a = t * (m ? -1.1 : 0.85) + m * 2.5, mx = cx + Math.cos(a) * (17 + m * 3), my = 20 + Math.sin(a) * 9;
              K.ell(g, mx, my, 2.2, 2.2, (x, y, nx, ny) => m ? NEB[ny < 0 ? 4 : 3] : BRASS[nx < 0 ? 4 : 2]);
            }
          }
          // Rising stardust yeast bubbles
          for (let k = 0; k < 10; k++) {
            const age = (t * 0.7 + k * 0.37) % 2.4, u = age / 2.4;
            const sx = cx + Math.sin(k * 2.1 + t * 1.5) * (6 + u * 5), sy = 25 - hd * 0.4 - u * 18;
            if (sy > 2) spark(g, sx, sy, STAR[4], (1 - u) * 0.85);
          }
          drawPuffs(t, NEB[4]);
        };
      }

      // ==================== STANDARD BRANCH (Bread Rising) ====================
      for (let i = 0; i < 7; i++) R();
      const shape = choose(g, R, 'Boule', [['Boule', 40], ['Batard', 25], ['Brioche', 20], ['Braided', 15]]);
      const kitchenK = choose(g, R, 'Cottage', [['Cottage', 38], ['Hearth', 24], ['Pantry', 22], ['Bay Sill', 16]]);
      const lightK = choose(g, R, 'Morning', [['Morning', 40], ['Noon', 25], ['Golden Hour', 20], ['Candlelight', 15]]);
      const outK = choose(g, R, 'Garden', [['Garden', 45], ['Blossom', 25], ['Rain', 18], ['Snow', 12]]);
      const towelK = choose(g, R, 'Red', [['Red', 3], ['Blue', 2.5], ['Green', 2], ['Yellow', 2]]);
      const bowlK = choose(g, R, 'Blue', [['Blue', 3], ['Green', 2], ['Mustard', 2], ['Rose', 2]]);
      const wallK = choose(g, R, 'Sage', [['Sage', 3], ['Slate', 2], ['Clay', 2]]);
      const prop = choose(g, R, 'Jar', [['Jar', 3], ['Pin', 2], ['Herbs', 2]]);
      const flip = g.home ? false : R.bool(0.5);
      const cx = g.home ? 28 : kitchenK === 'Bay Sill' ? R.int(24, 27) : R.int(26, 30);
      const open = g.home ? 10 : R.pick([6.5, 11, 21.5, 24.5, 26.5, 18.2]);
      const rf = rareOf(g, 'Bread Rising', 'Golden Crust', 'Flour Mouse');
      const E = extraOf(g, 'Bread Rising');
      const clothK = g.home ? 'Bare Wood' : wpick(E, [['Bare Wood', 20], ['Gingham Red', 22], ['Linen Stripe', 20], ['Sage Plaid', 20], ['Terracotta Weave', 18]]);
      const bPropK = g.home ? 'None' : wpick(E, [['None', 20], ['Wheat Sheaf', 22], ['Copper Kettle', 20], ['Honey Pot', 20], ['Butter Crock', 18]]);
      T(g, 'Loaf', shape); T(g, 'Kitchen', kitchenK); T(g, 'Light', lightK); T(g, 'Outside', outK);
      T(g, 'Tablecloth', clothK); T(g, 'Bakery Prop', bPropK); T(g, 'Rare Find', rf.label);
      const seed = R.int(1, 999), ink = hx('#20161a');
      const LT = BR_LIGHTS[lightK], key = LT.key, amb = LT.amb, OUT = BR_OUTSIDE[outK];
      const WL = litRamp(BR_WALLS[wallK], key, amb, 0.06, 0.14);
      const B = litRamp(BR_BOWLS[bowlK], key, amb, 0.1, 0.15), band = mix(hx('#efe2c6'), key, 0.1);
      const TW = litRamp(BR_TOWELS[towelK], key, amb, 0.08, 0.12), CL = litRamp(BR_CLOTH, key, amb, 0.06, 0.12);
      const WOOD = litRamp(pal('#2e1a12 #4a2c1c #6c442a #8e5e3a #b07c50'), key, amb, 0.1, 0.18);
      const BOARD = litRamp(pal('#4e3018 #7a5028 #a2733c #c49656 #dcb478'), key, amb, 0.1, 0.15);
      const FLOUR = hx('#ece2cc');
      const FR = litRamp(pal('#4a4440 #7a7268 #a8a090 #ccc4b2'), key, amb, 0.12, 0.15);

      const bg = { n, d: new Uint32Array(n * n) };
      const CY = 27;
      let wx0 = 1, wx1 = 19, wy0 = 2, wy1 = 23;

      // Helper to paint an outside window pane region
      const paintPane = (x, y, x0, x1, y0, y1, tx) => {
        const sky = LT.sky;
        const hedge = y1 - 5 + Math.round(Math.sin(x * 0.7 + seed) * 1.1 + K.hash(x, 1, seed) * 0.8);
        let c = sky[y < y0 + 5 ? 0 : y < y0 + 11 ? 1 : 2];
        if (lightK === 'Candlelight' && y < hedge - 2 && K.hash(x, y, seed + 17) < 0.04) c = hx('#e8eefc');
        const tr = Math.hypot((x - tx) * 0.9, y - (y0 + 7)) + K.hash(x, y, seed) * 1.5;
        if (tr < 6) c = OUT.tree[tr < 3 ? 2 : tr < 4.8 ? 1 : 0];
        if (Math.abs(x - tx) < 1 && y > y0 + 10) c = hx('#3a2a24');
        if (y >= hedge) c = OUT.top && y === hedge ? OUT.hedge[3] : OUT.top && y === hedge + 1 ? OUT.hedge[2] : OUT.hedge[y === hedge ? 3 : y < hedge + 3 ? 2 : 1];
        if (outK === 'Snow' && y >= y1 - 2) c = OUT.hedge[3];
        if (lightK === 'Candlelight') c = mix(c, amb, 0.45);
        return c;
      };

      // ---- Kitchen architecture backdrop ----
      if (kitchenK === 'Hearth') {
        const ST = litRamp(pal('#241c1c #3a2e2c #54443e #705c52 #907868'), key, amb, 0.1, 0.16);
        for (let y = 0; y < CY; y++) for (let x = 0; x < n; x++) {
          const row = Math.floor(y / 4), bx = (x + row * 4) % 9;
          bg.d[y * n + x] = y % 4 === 3 || bx === 0 ? ST[0] : K.hash(Math.floor((x + row * 4) / 9), row, seed) < 0.4 ? ST[1] : ST[2];
        }
        // Recessed warm arched hearth nook on left
        const hcx = 10, hcy = 18;
        for (let y = 4; y < CY; y++) for (let x = 1; x <= 19; x++) {
          const dx = (x - hcx) / 8.5, dy = (y - hcy) / 13;
          const inside = y >= hcy ? Math.abs(x - hcx) < 8 : dx * dx + dy * dy < 1;
          const rim = y >= hcy ? Math.abs(x - hcx) === 8 : (dx * dx + dy * dy >= 1 && dx * dx + dy * dy < 1.32);
          if (inside) bg.d[y * n + x] = y > 22 ? hx('#8a3c1c') : y > 18 ? hx('#502418') : hx('#28181c');
          else if (rim) bg.d[y * n + x] = ST[3];
        }
        K.glow(bg, hcx, 23, 14, hx('#ff943c'), 3, 0.24);
      } else if (kitchenK === 'Pantry') {
        // Warm vertical beadboard + upper wooden pantry shelf with canisters & copper pot
        for (let y = 0; y < CY; y++) for (let x = 0; x < n; x++) {
          bg.d[y * n + x] = x % 4 === 0 ? WL[0] : x % 4 === 1 ? WL[2] : WL[1];
        }
        // Shelf at y=12..14
        for (let x = 0; x < n; x++) { bg.d[12 * n + x] = WOOD[3]; bg.d[13 * n + x] = WOOD[2]; bg.d[14 * n + x] = WOOD[0]; }
        // Spice canisters on shelf
        const CAN = litRamp(pal('#5a5044 #8c7e6c #bab09c #e0d6c2'), key, amb);
        rect(L, 4, 4, 6, 8, CAN[2]); rect(L, 4, 4, 2, 8, CAN[3]); rect(L, 5, 3, 4, 1, WOOD[3]);
        rect(L, 12, 6, 5, 6, B[2]); rect(L, 12, 6, 2, 6, B[3]); rect(L, 13, 5, 3, 1, WOOD[3]);
        // Hanging copper pot from hook under shelf
        const COP = litRamp(pal('#4c2010 #843c1c #bc622e #ea9454'), key, amb);
        line(L, 8, 14, 8, 17, hx('#3a363c'));
        K.ell(L, 8, 20, 4.2, 3.8, (x, y, nx, ny) => COP[nx < -0.2 ? 3 : nx < 0.35 ? 2 : 1]);
        K.commit(bg, L, ink);
      } else if (kitchenK === 'Bay Sill') {
        wx0 = 2; wx1 = 47; wy0 = 2; wy1 = 23;
        for (let y = 0; y < CY; y++) for (let x = 0; x < n; x++) bg.d[y * n + x] = WL[1];
        const t1 = 12 + Math.floor(K.hash(seed, 4) * 6), t2 = 34 + Math.floor(K.hash(seed, 8) * 6);
        for (let y = wy0 - 1; y <= wy1 + 2; y++) for (let x = wx0 - 1; x <= wx1 + 1; x++) {
          if (x < 0 || x >= n) continue;
          const fr = x <= wx0 || x >= wx1 || y <= wy0 || y >= wy1 || x === 17 || x === 32 || y === 11;
          let c;
          if (y > wy1) c = y === wy1 + 1 ? FR[3] : FR[1];
          else if (x === wx0 - 1 || x === wx1 + 1 || y === wy0 - 1) c = WL[0];
          else if (fr) c = x === wx1 || y === wy0 ? FR[1] : FR[2];
          else c = paintPane(x, y, wx0, wx1, wy0, wy1, x < 24 ? t1 : t2);
          bg.d[y * n + x] = c;
        }
      } else {
        // Classic Cottage: tiled wall + left double-pane casement window
        for (let y = 0; y < CY; y++) for (let x = 0; x < n; x++) {
          const row = y >> 2, gx = (x + (row & 1) * 3) % 6, gy = y & 3;
          bg.d[y * n + x] = gx === 0 || gy === 3 ? WL[0] : gy === 0 && gx < 3 ? WL[2] : WL[1];
        }
        const treeX = wx0 + 6 + Math.floor(K.hash(seed, 4) * 7);
        for (let y = wy0 - 1; y <= wy1 + 2; y++) for (let x = wx0 - 1; x <= wx1 + 1; x++) {
          if (x < 0) continue;
          const fr = x <= wx0 || x >= wx1 || y <= wy0 || y >= wy1 || x === ((wx0 + wx1) >> 1) || y === 12;
          let c;
          if (y > wy1) c = y === wy1 + 1 ? FR[3] : FR[1];
          else if (x === wx0 - 1 || x === wx1 + 1 || y === wy0 - 1) c = WL[0];
          else if (fr) c = x === wx1 || y === wy0 ? FR[1] : FR[2];
          else c = paintPane(x, y, wx0, wx1, wy0, wy1, treeX);
          bg.d[y * n + x] = c;
        }
      }

      // Counter + Extra Tablecloth visual diversity trait + floured board
      const TC_RED = litRamp(BR_TOWELS.Red, key, amb, 0.08, 0.14);
      const TC_BLU = litRamp(BR_TOWELS.Blue, key, amb, 0.08, 0.14);
      const TC_GRN = litRamp(BR_TOWELS.Green, key, amb, 0.08, 0.14);
      const TC_TER = litRamp(pal('#5a2214 #943e24 #ca663a #ec9864'), key, amb, 0.08, 0.14);
      for (let y = CY; y < n; y++) for (let x = 0; x < n; x++) {
        let k = 2;
        if ((y - CY) % 5 === 4 || (x * 7 + (y - CY) * 3 + seed) % 31 === 0) k = 1;
        if (y === CY) k = 0;
        const pool = Math.hypot((x - 14) * 0.55, (y - 33) * 1.2) < 11;
        if (pool && k > 0 && lightK !== 'Candlelight') k++;
        if (y >= 45) k = y === 45 ? 4 : y === 46 ? 1 : 0;
        let col = WOOD[k];
        if (clothK !== 'Bare Wood' && y >= CY + 1 && y <= 46) {
          const edge = y === 46;
          const tk = edge ? 1 : (pool && lightK !== 'Candlelight' ? 3 : 2);
          if (clothK === 'Gingham Red') col = gingham(TC_RED, CL, x, y, tk);
          else if (clothK === 'Linen Stripe') col = ((x % 5 === 0 || x % 5 === 1) ? TC_BLU[tk] : CL[tk]);
          else if (clothK === 'Sage Plaid') col = gingham(TC_GRN, CL, x >> 1, y >> 1, tk);
          else if (clothK === 'Terracotta Weave') col = (((x + y) % 3 === 0) ? TC_TER[tk] : ((y % 4 === 0) ? hx('#e6ba56') : TC_TER[Math.max(0, tk - 1)]));
        }
        bg.d[y * n + x] = col;
      }
      const bx0 = cx - 16, bx1 = cx + 15, by0 = 35, by1 = 43;
      for (let y = by0; y <= by1 + 1; y++) for (let x = bx0; x <= bx1; x++) {
        if (x < 0 || x >= n) continue;
        if ((y === by0 || y === by1 + 1) && (x === bx0 || x === bx1)) continue;
        let c = y > by1 ? BOARD[0] : y === by0 ? BOARD[3] : (y - by0) % 3 === 2 ? BOARD[1] : BOARD[2];
        if (y <= by1 && y > by0) {
          const f = Math.min(Math.hypot((x - cx + 11) * 0.5, y - 40), Math.hypot((x - cx - 10) * 0.45, y - 39.5));
          if (f < 1.6 + K.hash(x, 2, seed) * 0.6) c = mix(c, FLOUR, f < 1 ? 0.7 : 0.45);
        }
        bg.d[y * n + x] = c;
      }
      for (let x = bx0 - 1; x <= bx1 + 1; x++) for (const y of [by0 - 1, by1 + 2]) if (x >= 0 && x < n) bg.d[y * n + x] = WOOD[0];
      for (let y = by0; y <= by1 + 1; y++) { if (bx0 - 1 >= 0) bg.d[y * n + bx0 - 1] = WOOD[0]; if (bx1 + 1 < n) bg.d[y * n + bx1 + 1] = WOOD[0]; }

      // Side prop (or flickering candlestick for Candlelight!)
      const px0 = n - 8;
      if (lightK === 'Candlelight') {
        const BRS = pal('#4c3012 #885a20 #c89036 #f0c662');
        rect(L, 7, 29, 5, 2, BRS[2]); rect(L, 9, 25, 2, 4, BRS[3]);
        rect(L, 9, 19, 2, 6, hx('#ede2cc')); put(L, 9, 19, hx('#fff8e8'));
        K.commit(bg, L, ink);
        K.glow(bg, 10, 18, 22, key, 4, 0.26);
      } else if (prop === 'Jar') {
        const JR = litRamp(pal('#5a5248 #8e8676 #bab09c #dcd4c0 #f2ecdc'), key, amb);
        K.lathe(L, px0 + 1, 16, 31, v => v < 0.12 ? 4.6 : 5.2, JR, -0.6);
        for (let x = px0 - 4; x <= px0 + 5; x++) { put(L, x, 15, WOOD[3]); put(L, x, 14, WOOD[2]); }
        put(L, px0, 13, WOOD[3]); put(L, px0 + 1, 13, WOOD[2]);
        for (let x = px0 - 3; x <= px0 + 5; x++) put(L, x, 22, mix(JR[1], hx('#6a8c9c'), 0.5));
        K.commit(bg, L, ink);
      } else if (prop === 'Pin') {
        for (let x = px0 - 9; x < n; x++) for (let y = 38; y < 42; y++) put(L, x, y, x < px0 - 6 || x > n - 4 ? WOOD[y === 38 ? 2 : 1] : BOARD[y === 38 ? 4 : y === 39 ? 3 : y === 40 ? 2 : 1]);
        K.commit(bg, L, ink);
      } else {
        const POT = litRamp(pal('#4a2216 #7a3a22 #a65a34 #c87a4a'), key, amb);
        for (let y = 22; y < 31; y++) { const w = 4 - (y > 24 ? (y - 24) * 0.25 : 0); for (let x = Math.round(px0 + 1 - w); x < Math.round(px0 + 1 + w); x++) put(L, x, y, y === 22 ? POT[3] : POT[x < px0 ? 2 : x < px0 + 3 ? 1 : 0]); }
        const LEAF = litRamp(pal('#1c3a20 #2e5a2e #4a823e #78ac5a'), key, amb);
        for (let k = 0; k < 9; k++) {
          const a = -Math.PI / 2 + (k - 4) * 0.33, len = 6 + K.hash(k, 3, seed) * 5;
          for (let s = 1; s < len; s++) put(L, Math.round(px0 + 1 + Math.cos(a) * s), Math.round(21 + Math.sin(a) * s), LEAF[s > len - 2 ? 3 : k & 1 ? 2 : 1]);
        }
        K.commit(bg, L, ink);
      }
      for (let x = cx - 8; x <= cx + 14; x++) for (let y = 40; y < 44; y++) if (Math.abs(x - cx - 3 - (y - 40)) < 11 - (y - 40)) shadowAt(bg, x + 4, y, amb, 0.3);

      // Extra Bakery Prop visual diversity trait (left counter foreground)
      if (bPropK === 'Wheat Sheaf') {
        const wx2 = 6;
        for (let k = -2; k <= 2; k++) {
          line(L, wx2 + k * 0.6, 33, wx2 + k * 2.2, 18 + Math.abs(k), hx('#d8a638'));
          rect(L, Math.round(wx2 + k * 2.2) - 1, 16 + Math.abs(k), 2, 3, hx('#f4cc54'));
          put(L, Math.round(wx2 + k * 2.2), 15 + Math.abs(k), hx('#fff4a8'));
        }
        rect(L, wx2 - 2, 26, 5, 2, hx('#b83034'));
        K.commit(bg, L, ink);
      } else if (bPropK === 'Copper Kettle') {
        const kx2 = 7, ky2 = 31;
        K.ell(L, kx2, ky2, 4.8, 3.6, (x, y, nx, ny) => (nx < -0.25 && ny < -0.1 ? hx('#ffd498') : nx < 0.35 ? hx('#d47838') : hx('#883c18')));
        rect(L, kx2 - 2, ky2 - 4, 5, 1, hx('#e8944c')); put(L, kx2, ky2 - 5, hx('#2c2428'));
        line(L, kx2 - 4, ky2 - 1, kx2 - 6, ky2 - 4, hx('#d47838'));
        line(L, kx2 - 3, ky2 - 5, kx2 + 3, ky2 - 5, hx('#2c2428'));
        K.commit(bg, L, ink);
      } else if (bPropK === 'Honey Pot') {
        const hx2 = 7, hy2 = 31;
        K.ell(L, hx2, hy2, 3.8, 3.6, (x, y, nx, ny) => (ny < -0.5 ? hx('#f4c438') : nx < -0.1 ? hx('#e6a828') : hx('#b47418')));
        rect(L, hx2 - 3, hy2 - 4, 7, 1, hx('#ffd860'));
        put(L, hx2 + 2, hy2 - 2, hx('#ffe87c')); put(L, hx2 + 2, hy2 - 1, hx('#f4c438'));
        line(L, hx2 + 1, hy2 - 4, hx2 + 4, hy2 - 8, hx('#b88442'));
        K.commit(bg, L, ink);
      } else if (bPropK === 'Butter Crock') {
        const bx2 = 7, by2 = 32;
        rect(L, bx2 - 4, by2 + 1, 9, 2, BOARD[3]);
        rect(L, bx2 - 3, by2 - 3, 7, 4, hx('#f2e8d4'));
        rect(L, bx2 - 3, by2 - 1, 7, 1, hx('#3a64a0'));
        rect(L, bx2 - 2, by2 - 4, 5, 1, hx('#ffe270'));
        K.commit(bg, L, ink);
      }

      // Sunbeam
      const beam = [];
      const ax = kitchenK === 'Bay Sill' ? 14 : (wx0 + wx1) / 2, ay = 4, vx = cx + 2 - ax, vy = 34 - ay, vl = Math.hypot(vx, vy), ux = vx / vl, uy = vy / vl;
      if (LT.beam > 0) {
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          if (kitchenK === 'Cottage' && x <= wx1 + 1 && y <= wy1 + 2) continue;
          const px = x + 0.5 - ax, py = y + 0.5 - ay, a = px * ux + py * uy, p = Math.abs(px * uy - py * ux);
          if (a < 0 || a > vl + 6) continue;
          const w = 5 + a * 0.18;
          if (p < w) beam.push(y * n + x, p < w * 0.55 ? LT.beam : LT.beam * 0.5);
        }
      }
      const motes = [];
      for (let k = 0; k < 9; k++) motes.push({ a: R.range(8, vl), p: R.range(-4, 4), s: R.range(0.25, 0.6), ph: R.range(0, TAU), w: R.bool(0.35) });

      const PER = 30, rimY = 27, rx = 13, ry = 3.4;
      const LR = shape === 'Batard' ? 14 : 12, LH = shape === 'Batard' ? 11 : 14, base = 41;
      const BANN = litRamp(pal('#4e3418 #7c562a #ae8044 #d4aa68 #ecd098'), key, amb, 0.1, 0.15);
      const TIN = litRamp(pal('#2a2c38 #484c5c #707688 #a2a8b6 #dce0e6'), key, amb, 0.12, 0.14);
      const lipArc = x => { const u = (x + 0.5 - cx) / rx; return Math.abs(u) < 1 ? rimY + ry * Math.sqrt(1 - u * u) : rimY; };

      function bowlBody(dy, empty) {
        const isBann = shape === 'Batard', isTin = shape === 'Brioche';
        const VR = isBann ? BANN : isTin ? TIN : B;
        for (let x = cx - rx; x <= cx + rx; x++) {
          const arc = lipArc(x) + dy;
          if (empty) { const u = (x + 0.5 - cx) / rx, back = rimY + dy - ry * Math.sqrt(Math.max(0, 1 - u * u)); for (let y = Math.round(back); y < arc; y++) put(L, x, y, y === Math.round(back) ? VR[3] : y < back + 2 ? VR[0] : VR[1]); }
          for (let y = Math.floor(rimY + dy); y <= rimY + dy + 12; y++) {
            const tt = (y + 0.5 - rimY - dy) / 12, hw = rx * Math.sqrt(Math.max(0, 1 - Math.pow(Math.max(0, tt), 2.2) * (isTin ? 0.45 : 0.74)));
            if (Math.abs(x + 0.5 - cx) > hw || y + 0.5 < arc - 0.7) continue;
            const uu = (x + 0.5 - cx) / hw;
            let k = -uu > 0.55 ? 3 : -uu > 0 ? 2 : -uu > -0.6 ? 1 : 0;
            if (tt > 0.9) k = Math.max(0, k - 1);
            let c = VR[k];
            if (isBann && ((y - Math.round(arc)) % 2 === 0)) c = VR[Math.max(0, k - 1)]; // coiled rattan banneton ridges
            else if (isTin && ((x - cx) & 1) === 0 && y > arc + 1) c = VR[Math.min(4, k + 1)]; // fluted brioche tin
            else if (y + 0.5 < arc + 0.8) c = VR[uu < 0.2 ? 4 : 3];
            else if (!isBann && !isTin && Math.abs(y + 0.5 - (arc + 3.5)) < 0.55) c = mix(band, VR[k], k < 2 ? 0.35 : 0);
            put(L, x, y, c);
          }
        }
      }
      function domeDough(dy, hd, over, t) {
        const rxd = rx - 0.6 + over;
        for (let x = Math.floor(cx - rxd); x <= Math.ceil(cx + rxd); x++) {
          const u = (x + 0.5 - cx) / rxd; if (Math.abs(u) >= 1) continue;
          const s = Math.sqrt(1 - u * u), top = rimY + dy - hd * s + dentAt(t, x), bot = lipArc(x) + dy + over * 0.8;
          for (let y = Math.floor(top); y <= bot; y++) {
            if (y + 0.5 < top) continue;
            const v = clamp((rimY + dy - y) / Math.max(1, hd * s), 0, 1), lit = -u * 0.6 + v * 0.6 - 0.05;
            put(L, x, y, DOUGH[lit > 0.42 ? 4 : lit > 0.16 ? 3 : lit > -0.15 ? 2 : 1]);
          }
        }
      }
      function towel(dy, hd, rise, t) {
        const tw = rx + 2.5, H = Math.round(Math.max(2, hd));
        const hang = lerp(4.2, 1.4, rise), lift = clamp((rise - 0.66) / 0.3, 0, 1) * 5;
        for (let x = Math.floor(cx - tw); x <= Math.ceil(cx + tw); x++) {
          const u = (x + 0.5 - cx) / tw; if (Math.abs(u) >= 1) continue;
          const s = Math.sqrt(1 - u * u), top = Math.round(rimY + dy - Math.max(ry, H) * s - 1 + dentAt(t, x));
          const corner = Math.abs(u) > 0.84 ? (1 - (1 - Math.abs(u)) / 0.16) * 5 : 0;
          let bot = Math.round((Math.abs(x + 0.5 - cx) < rx ? lipArc(x) : rimY) + dy + hang * (0.75 + 0.25 * Math.sin(x * 0.8 + 1)) + corner - (Math.abs(u) < 0.8 ? lift * Math.sqrt(1 - (u / 0.8) ** 2) : 0));
          for (let y = top; y <= bot; y++) {
            const r = y - top, onTop = y < rimY + dy - 0.5;
            let k = -u > 0.3 ? 3 : -u > -0.45 ? 2 : 1;
            if (!onTop) k = Math.max(0, k - 1);
            if (y === bot || (r < 2 && dentAt(t, x) > 0.9)) k = Math.max(0, k - 1);
            put(L, x, y, gingham(TW, CL, x - cx, r, k));
          }
        }
      }
      const glowCol = hx('#ffb45a');
      return (t) => {
        handleInput(t, flip, FLOUR, cx);
        const c = ((t + open - 3) % PER + PER) % PER;
        d.set(bg.d);
        // Animated outdoor weather inside window panes (Rain, Snow, Blossom)
        if (kitchenK === 'Cottage' || kitchenK === 'Bay Sill') {
          if (outK === 'Rain') {
            for (let k = 0; k < (kitchenK === 'Bay Sill' ? 18 : 9); k++) {
              const rx0 = wx0 + 2 + ((k * 7 + Math.floor(t * 2)) % Math.max(4, wx1 - wx0 - 3));
              const ry0 = wy0 + 2 + Math.floor((t * 18 + k * 5) % Math.max(4, wy1 - wy0 - 3));
              if (rx0 !== ((wx0 + wx1) >> 1) && rx0 !== 17 && rx0 !== 32) { lightAt(g, rx0, ry0, hx('#b8d4e8'), 0.65); lightAt(g, rx0 - 1, ry0 + 1, hx('#b8d4e8'), 0.45); }
            }
          } else if (outK === 'Snow') {
            for (let k = 0; k < (kitchenK === 'Bay Sill' ? 16 : 8); k++) {
              const sx = wx0 + 2 + ((k * 11 + Math.round(Math.sin(t + k) * 2) + 64) % Math.max(4, wx1 - wx0 - 3));
              const sy = wy0 + 2 + Math.floor((t * 5 + k * 4.3) % Math.max(4, wy1 - wy0 - 3));
              if (sx !== ((wx0 + wx1) >> 1) && sx !== 17 && sx !== 32) put(g, sx, sy, hx('#eef4fa'));
            }
          } else if (outK === 'Blossom') {
            for (let k = 0; k < 5; k++) {
              const px = wx0 + 2 + Math.floor((t * 4 + k * 9) % Math.max(4, wx1 - wx0 - 3));
              const py = wy0 + 2 + Math.floor((t * 3 + k * 5 + Math.sin(t * 2 + k)) % Math.max(4, wy1 - wy0 - 3));
              if (px !== ((wx0 + wx1) >> 1) && px !== 17 && px !== 32) put(g, px, py, hx('#f8c4d4'));
            }
          }
        }
        // Flickering hearth glow or candle flame
        if (kitchenK === 'Hearth') {
          const fl = Math.sin(t * 7) * 0.5 + 0.5;
          for (let x = 6; x <= 14; x++) {
            const fh = 2 + Math.round(fl * 2 + Math.sin(x * 1.1 + t * 8));
            for (let y = 26 - fh; y <= 26; y++) put(g, x, y, y < 25 ? hx('#ffbe58') : hx('#e86a28'));
          }
        }
        if (lightK === 'Candlelight') {
          const fl = Math.round(Math.sin(t * 9) * 0.6);
          put(g, 9 + fl, 17, hx('#fff6c8')); put(g, 10, 17, hx('#ffd26a')); put(g, 9, 18, hx('#ffaa42')); put(g, 10, 18, hx('#ffce66'));
          spark(g, 9 + fl, 17, key, 0.55 + 0.2 * Math.sin(t * 8));
        }

        const rise = ease(c / 13), hd = (c < 14.5 ? lerp(2.5, 10.5, rise) : 10.5) + warmHold * 2.2, over = clamp((rise - 0.7) * 4, 0, 1);
        let bowlDy = 0, towelDy = 0, showTowel = c < 14.2, showBowl = c < 16.2 || c >= 29, loafDy = 0;
        if (c >= 13 && c < 14.2) towelDy = -ease((c - 13) / 1.2) * 34;
        if (c >= 14.5 && c < 16.2) bowlDy = -ease((c - 14.5) / 1.6) * 44;
        if (c >= 29) { bowlDy = -(1 - ease(c - 29)) * 44; towelDy = bowlDy; showTowel = true; }
        const turned = c >= 14.5 && c < 29;
        if (c >= 28 && c < 29) loafDy = -ease(c - 28) * 44;
        if (turned && c < 29) {
          const sh = ease((c - 16) / 2), kb = ease((c - 18.6) / 2.9);
          drawLoaf(L, cx, base + loafDy, lerp(13, LR, sh), lerp(6, LH, sh) + warmHold * 1.8, kb, shape, clamp((c - 18) / 0.6, 0, 1) * (0.4 + 0.6 * kb), seed, x => dentAt(t, x) * (1 - kb * 0.7));
          if (c >= 18.6 && c < 22.5) { const gk = Math.sin(clamp((c - 18.6) / 3.9, 0, 1) * Math.PI); K.commit(g, L, ink); K.glow(g, cx, base - 6, 18, glowCol, 4, 0.32 * gk); }
        }
        if (showBowl) {
          const rise2 = c >= 29 ? 0 : rise, hd2 = c >= 29 ? 2.5 : hd;
          const empty = c >= 14.5 && c < 29;
          if (!empty && (!showTowel || towelDy < -2 || over > 0)) domeDough(bowlDy, hd2, c >= 29 ? 0 : over, t);
          bowlBody(bowlDy, empty);
          if (showTowel) towel(towelDy, hd2, rise2, t);
        }
        K.commit(g, L, ink);
        if (warmHold > 0.05) K.glow(g, cx, 27, 15, glowCol, 3, 0.24 * warmHold);
        for (let k = 0; k < beam.length; k += 2) d[beam[k]] = mix(d[beam[k]], key, beam[k + 1]);
        if (LT.beam > 0) {
          for (const m of motes) {
            const a = (m.a + t * m.s * 2) % vl + 4, p = m.p + Math.sin(t * m.s + m.ph) * 2.2;
            const x = Math.round(ax + ux * a + uy * p), y = Math.round(ay + uy * a - ux * p);
            const tw2 = 0.35 + 0.35 * Math.sin(t * 1.3 + m.ph);
            lightAt(g, x, y, hx('#fff8e4'), tw2); if (m.w) lightAt(g, x + 1, y, hx('#fff8e4'), tw2 * 0.6);
          }
        }
        if (c > 14.6 && c < 17.5) for (let k = 0; k < 6; k++) {
          const age = c - 14.6 - (k % 3) * 0.5; if (age < 0 || age > 1.6) continue;
          const dir = k < 3 ? -1 : 1, x = cx + dir * (10 + age * 5 + (k % 3) * 2), y = base - 1 - age * 4 + (k % 3);
          const a = 0.6 * (1 - age / 1.6); lightAt(g, x, y, FLOUR, a); lightAt(g, x + 1, y, FLOUR, a * 0.7); lightAt(g, x, y - 1, FLOUR, a * 0.5);
        }
        if ((c > 20 && c < 28) || warmHold > 0.1) steam(g, t, { x0: cx - 5, x1: cx + 5, y0: base - LH - 1, rise: 3.2, life: 2.6, rate: 2.2, a: Math.max(warmHold * 0.35, c > 20 && c < 28 ? 0.42 * Math.min(1, (c - 20) / 1.5, (28 - c) / 0.8) : 0), col: hx('#f4f0ea'), seed, grow: 2.6 });
        if (bPropK === 'Copper Kettle') steam(g, t, { x0: 1, x1: 3, y0: 26, rise: 3.5, life: 2.2, rate: 1.8, a: 0.4, col: hx('#f4f0ea'), seed: seed + 5, grow: 1.8 });
        drawPuffs(t, key);

        // ---- Rare Find visual art (Bread Rising)
        if (rf.tier === 1) {
          // Rare · Golden Crust: gleaming warm 24k shimmer halo & rising golden flour-sparkle motes!
          K.glow(g, cx, 29, 13, hx('#ffd64c'), 3, 0.18 + 0.08 * Math.sin(t * 3.5));
          for (let q = 0; q < 5; q++) {
            const ph = (t * 0.55 + q * 0.2) % 1;
            const gx = Math.round(cx - 7 + q * 3.5 + Math.sin(t * 3 + q) * 1.5), gy = Math.round(31 - ph * 14);
            put(g, gx, gy, ph < 0.5 ? hx('#fffbe0') : hx('#f4c434'));
          }
        } else if (rf.tier === 2) {
          // Secret · Flour Mouse: adorable flour-dusted white bakery mouse nibbling a crumb on the board edge!
          const mx = clamp(bx0 + 4, 3, n - 8), my = 41, nib = (Math.floor(t * 6) & 1) ? 1 : 0;
          K.ell(L, mx, my, 2.7, 2.0, hx('#ece6da'));
          K.ell(L, mx + 2.2, my - 1.0, 1.8, 1.6, hx('#f8f4ec'));
          put(L, mx + 1, my - 3, hx('#f4b0bc')); put(L, mx + 3, my - 3, hx('#f4b0bc'));
          put(L, mx + 3, my - 1, ink); put(L, mx + 4, my - 1 + nib, hx('#f494a4'));
          put(L, mx + 5, my + 1, hx('#e0a64c')); // tiny bread crumb!
          line(L, mx - 3, my + 1, mx - 5, my - 1 + nib, hx('#e6a2b0'));
          K.commit(g, L, ink);
        }
        if (flip) mirror(g);
      };
    },
  });

  // =========================================================================================================
  // 2. COOKIE JAR
  // =========================================================================================================
  const cspr = (w, h) => ({ w, h, c: new Uint32Array(w * h) });
  function drawRot(g, s, px, py, ox, oy, ang) {
    const { n, d } = g, co = Math.cos(ang), si = Math.sin(ang), R0 = Math.ceil(Math.hypot(s.w, s.h)) + 1;
    for (let y = Math.floor(py - R0); y <= py + R0; y++) for (let x = Math.floor(px - R0); x <= px + R0; x++) {
      if (x < 0 || y < 0 || x >= n || y >= n) continue;
      const dx = x + 0.5 - px, dy = y + 0.5 - py, sx = Math.floor(co * dx + si * dy + ox), sy = Math.floor(-si * dx + co * dy + oy);
      if (sx < 0 || sy < 0 || sx >= s.w || sy >= s.h) continue;
      const c = s.c[sy * s.w + sx]; if (c) d[y * n + x] = c;
    }
  }
  function inked(s, ink) {
    const o = cspr(s.w + 2, s.h + 2);
    for (let r = 0; r < s.h; r++) for (let q = 0; q < s.w; q++) if (s.c[r * s.w + q]) o.c[(r + 1) * o.w + q + 1] = s.c[r * s.w + q];
    for (let r = 0; r < o.h; r++) for (let q = 0; q < o.w; q++) {
      if (o.c[r * o.w + q]) continue;
      const on = (a, b) => a >= 0 && b >= 0 && a < o.w && b < o.h && o.c[b * o.w + a] && o.c[b * o.w + a] !== ink;
      if (on(q - 1, r) || on(q + 1, r) || on(q, r - 1) || on(q, r + 1)) o.c[r * o.w + q] = ink;
    }
    return o;
  }
  const COOKIES = {
    'Choc Chip': { dough: pal('#6a3c18 #a2662a #cc9244 #e8ba6c'), bit: pal('#24120c #3e2216'), style: 0 },
    'Jam Print': { dough: pal('#8a6838 #be9658 #e0be84 #f6e0ae'), bit: pal('#8a1428 #dc3a4c'), style: 1 },
    Frosted: { dough: pal('#7a542c #b4864c #d8b276 #f0d29c'), bit: pal('#e87ea6 #fff0f4'), style: 2 },
    Gingerbread: { dough: pal('#3e1c0c #6a3414 #94521e #b87430'), bit: pal('#e4d2b4 #fff6e4'), style: 3 },
  };
  const CJ_WALLS = { Teal: pal('#182c34 #22403f #2e5652 #426e64 #5e8a78'), Rose: pal('#341c22 #4a2a30 #623c42 #7c5256 #986c6c'), Blue: pal('#18243a #22324e #304466 #425a80 #5c749a'), Olive: pal('#262a18 #363c22 #4a522e #606a3e #7c8654') };
  const SLEEVES = { Red: pal('#4a1420 #8a2428 #c4462e #e8d8c0'), Blue: pal('#16264a #284480 #4466b4 #e8dcc4'), Yellow: pal('#5a4010 #946a18 #d0a030 #3a3040'), Green: pal('#16341e #2a5a34 #46884c #ecdcc4') };
  const SKINS = [pal('#6a3e2e #9a644a #c08a68 #dcae8a'), pal('#3e2218 #64381e #8a5634 #aa7650'), pal('#7a4e3a #ac7a5c #cea080 #e8c2a0')];
  const CJ_LIGHTS = {
    Afternoon: { key: hx('#ffd890'), amb: hx('#2c4450'), patch: 0.2 },
    Morning: { key: hx('#fff2d0'), amb: hx('#3a4c62'), patch: 0.16 },
    Midnight: { key: hx('#9cc2f4'), amb: hx('#10162c'), patch: 0.14 },
    'Cozy Lamp': { key: hx('#ffb464'), amb: hx('#2c243c'), patch: 0 },
  };

  function cookieTop(L, x0, y0, rx, ry, C, seed) {
    K.ell(L, x0, y0 + 0.8, rx, ry, C.dough[0]);
    K.ell(L, x0, y0, rx, ry, (x, y, nx, ny) => {
      const r2 = nx * nx + ny * ny;
      if (C.style === 1 && r2 < 0.28) return r2 < 0.08 ? C.bit[1] : C.bit[0]; // jam center
      if (C.style === 2 && r2 < 0.56) {
        const h = K.hash(x - Math.round(x0), y - Math.round(y0), seed);
        return h < 0.14 ? hx('#f2c844') : h < 0.26 ? hx('#58a4d8') : nx + ny < -0.2 ? C.bit[1] : C.bit[0];
      }
      if (C.style === 3 && Math.abs(Math.sqrt(r2) - 0.62) < 0.14) return C.bit[1]; // icing ring
      const k = r2 > 0.62 ? (nx < 0.2 && ny < 0.2 ? 3 : 1) : -nx - ny > 0.5 ? 3 : 2;
      const hsh = K.hash(x - Math.round(x0), y - Math.round(y0), seed);
      return C.style === 0 && hsh < 0.13 && r2 < 0.6 ? C.bit[hsh < 0.06 ? 0 : 1] : C.dough[k];
    });
  }

  function drawArc(g, x0, y0, x1, y1, segs, amp, seed, col, hi) {
    let px = x0, py = y0;
    const dx = x1 - x0, dy = y1 - y0, len = Math.max(1, Math.hypot(dx, dy));
    const nx = -dy / len, ny = dx / len;
    for (let s = 1; s <= segs; s++) {
      const u = s / segs;
      const jit = s === segs ? 0 : (K.hash(s, seed, 31) - 0.5) * 2 * amp;
      const qx = x0 + dx * u + nx * jit, qy = y0 + dy * u + ny * jit;
      line(g, px, py, qx, qy, col);
      if (hi && (s & 1)) lightAt(g, (px + qx) * 0.5, (py + qy) * 0.5, hi, 0.9);
      px = qx; py = qy;
    }
  }

  add({
    name: 'Cookie Jar', countTraits: ["Jar","Cookie","Light","Rare Find"], seed: 0, sizes: [50], fps: 12,
    interactive: 'Tap to pop the lid & toss cookies; hold & drag to tilt the lid and rattle the jar.',
    recipe: 'A close-up cookie jar on the kitchen counter — glass apothecary, painted crock, vintage biscuit tin or cat jar — beside steaming treats. A small hand sneaks down to tip the lid and steal a cookie. Tap to pop the lid and toss cookies; hold and drag to tilt the lid and rattle the jar.',
    make(R, U, g) {
      const { n, d } = g;
      const leg = legOf(g, 'Cookie Jar', ['Lightgrid Cache', 'Bioluminescent Jar', 'Voltaic Canister']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');

      const L = K.layer(n);
      const pops = [], tossed = [];
      let tSeq = 0, dragTilt = 0, dragRattle = 0, lastMx = 0.5, dragSpark = [];
      const handleJarInput = (t, flip, cx0, mouthY0, doughCol, bitCol) => {
        for (const tp of g.input.taps()) {
          const tx = Math.round((flip ? 1 - tp.x : tp.x) * n), ty = Math.round(tp.y * n);
          pops.push({ t, x: tx, y: ty });
          // Toss 3 bouncing mini cookies/crumbs from jar mouth or tap spot
          const ox = Math.abs(tx - cx0) < 15 ? cx0 : tx, oy = Math.abs(tx - cx0) < 15 ? mouthY0 - 2 : ty;
          for (let j = 0; j < 4; j++) {
            const vx = (K.hash(tSeq, j, 73) - 0.5) * 26;
            const vy = -15 - K.hash(tSeq, j + 7, 73) * 14;
            tossed.push({ x: ox, y: oy, vx, vy, t, life: 1.5, big: j < 2, c1: doughCol, c2: bitCol });
          }
          tSeq++;
        }
        while (pops.length > 4) pops.shift();
        while (tossed.length > 24) tossed.shift();
        if (g.input.down && g.input.inside) {
          const mx = flip ? 1 - g.input.x : g.input.x, my = g.input.y;
          dragTilt = Math.min(0.95, dragTilt + 0.16);
          const dv = (mx - lastMx) * 26;
          dragRattle = clamp(dragRattle * 0.6 + dv, -2.5, 2.5);
          lastMx = mx;
          if (dragSpark.length < 22) dragSpark.push({ x: mx * n, y: my * n, vx: (K.hash(tSeq, 1, 29) - 0.5) * 6, vy: -5 - K.hash(tSeq, 2, 29) * 6, t, life: 0.9, col: doughCol });
          tSeq++;
        } else {
          dragTilt = Math.max(0, dragTilt - 0.12);
          dragRattle *= 0.65;
        }
        while (dragSpark.length > 22) dragSpark.shift();
      };
      const drawTossed = (t) => {
        for (const c of tossed) {
          const a = t - c.t; if (a < 0 || a > c.life) continue;
          const x = Math.round(c.x + c.vx * a), y = Math.round(c.y + c.vy * a + 34 * a * a);
          if (y > 47) continue;
          if (c.big) {
            put(g, x, y, c.c1); put(g, x + 1, y, c.c1); put(g, x, y + 1, c.c1); put(g, x + 1, y + 1, c.c2);
          } else put(g, x, y, c.c1);
        }
        for (const s of dragSpark) {
          const a = t - s.t; if (a < 0 || a > s.life) continue;
          const u = a / s.life;
          lightAt(g, s.x + s.vx * a, s.y + s.vy * a, s.col, (1 - u) * 0.85);
        }
      };

      // ==================== LEGENDARY BRANCHES (Cookie Jar) ====================
      if (leg) {
        const LR = leg.R;
        for (let i = 0; i < 6; i++) LR();
        const lseed = LR.int(1, 999);
        // --- LEGENDARY 0: LIGHTGRID CACHE (Tron-like Lightcycle Grid) ---
        if (leg.id === 0) {
          const gridK = wpick(LR, [['Cyber Cyan', 3], ['Solar Amber', 3], ['Hyper Magenta', 3]]);
          const horK = wpick(LR, [['Data Monoliths', 3], ['Grid Gate', 3], ['Vector Spire', 3]]);
          const coreK = wpick(LR, [['Identity Discs', 3], ['Hex Cubes', 3], ['Pulse Rings', 3]]);
          T(g, 'Grid', gridK); T(g, 'Horizon', horK); T(g, 'Core', coreK);
          const NEO = gridK === 'Solar Amber' ? pal('#281006 #6a2c0c #c86416 #ffba3c #fff4b8')
            : gridK === 'Hyper Magenta' ? pal('#24082a #621466 #b8289c #ff6cd8 #ffe8fc')
            : pal('#061a2e #0e466c #1a9cd4 #5ceeff #e8ffff');
          const ACC = gridK === 'Solar Amber' ? pal('#0a324c #1882b8 #56ecff #e4ffff')
            : gridK === 'Hyper Magenta' ? pal('#0a324c #1888bc #58f0ff #e6ffff')
            : pal('#3e1806 #9e4210 #ff9a24 #ffeca0');
          const VOID = pal('#040614 #070b20 #0c1330 #152048');
          const ink = hx('#050818');
          const hy = 31, vpX = 24.5;
          const bg = { n, d: new Uint32Array(n * n) };
          // Pitch-dark cyber void sky + razor-clean perspective Lightcycle grid floor
          for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
            if (y < hy) {
              bg.d[y * n + x] = VOID[y < 12 ? 0 : y < 23 ? 1 : 2];
            } else if (y === hy) {
              bg.d[y * n + x] = NEO[3];
            } else {
              const dy = y - hy;
              const hLine = dy === 3 || dy === 7 || dy === 12 || dy === 17;
              const u = (x - vpX) / (dy + 6.5);
              const vGrid = dy >= 2 && Math.abs((u * 2.5) - Math.round(u * 2.5)) < (0.048 + 0.055 / (dy + 3));
              if (hLine && vGrid) bg.d[y * n + x] = NEO[4];
              else if (hLine || vGrid) bg.d[y * n + x] = dy > 9 ? NEO[2] : NEO[1];
              else bg.d[y * n + x] = VOID[dy < 5 ? 1 : 0];
            }
          }
          // Horizon cyber architecture (strongly varied per Horizon sub-trait)
          if (horK === 'Data Monoliths') {
            const towers = [[2, 13, 7], [10, 7, 6], [41, 10, 7], [36, 18, 5]];
            for (const [tx, ty, tw] of towers) {
              rect(bg, tx, ty, tw, hy - ty, VOID[1]);
              for (let y = ty; y < hy; y++) { put(bg, tx, y, NEO[2]); put(bg, tx + tw - 1, y, NEO[1]); }
              for (let x = tx; x < tx + tw; x++) put(bg, x, ty, NEO[3]);
              for (let y = ty + 3; y < hy - 2; y += 3) put(bg, tx + 2, y, ACC[2]);
            }
          } else if (horK === 'Grid Gate') {
            // Giant glowing neon portal arch framing the cache
            for (let a = Math.PI; a <= TAU; a += 0.03) {
              const ax = Math.round(28 + Math.cos(a) * 18), ay = Math.round(28 + Math.sin(a) * 19);
              put(bg, ax, ay, NEO[3]);
              const ix = Math.round(28 + Math.cos(a) * 14), iy = Math.round(28 + Math.sin(a) * 15);
              put(bg, ix, iy, ACC[2]);
            }
            for (let y = 23; y < hy; y++) { put(bg, 10, y, NEO[2]); put(bg, 46, y, NEO[2]); }
          } else {
            // Floating neon vector spire on left + data orbit rings
            for (let r = 0; r < 14; r++) {
              const hw = Math.round(r * 0.48);
              line(bg, 10 - hw, 5 + r, 10 + hw, 5 + r, VOID[2]);
              put(bg, 10 - hw, 5 + r, NEO[3]); put(bg, 10 + hw, 5 + r, ACC[2]);
            }
            line(bg, 3, 19, 17, 19, NEO[4]);
            ring(bg, 10, 14, 9, 2.6, ACC[2], 0.14);
          }
          // Overhead data-bus rail
          for (let x = 0; x < n; x++) { put(bg, x, 2, VOID[3]); if (x % 5 < 2) put(bg, x, 3, NEO[2]); }
          const cx = 29, base = 43, mouthY = 17, jrx = 11;
          K.glow(bg, cx, 32, 20, NEO[2], 4, 0.2);
          K.glow(bg, cx, base + 1, 13, ACC[2], 3, 0.18);

          const open = LR.pick([1.4, 3.8, 5.6, 8.0]);
          return (t) => {
            handleJarInput(t, false, cx, mouthY, ACC[3], NEO[3]);
            const jx = cx + Math.round(dragRattle);
            d.set(bg.d);

            // Animated horizontal Lightcycle ribbons racing across the grid
            const lc1 = ((t * 18 + lseed) % 62) - 10;
            const lc2 = 58 - ((t * 14 + lseed * 0.7) % 66);
            for (let k = 0; k < 16; k++) {
              const tx = Math.round(lc1 - k);
              if (tx >= 0 && tx < n) {
                put(g, tx, hy + 2, k === 0 ? ACC[3] : k < 5 ? ACC[2] : ACC[1]);
                put(g, tx, hy + 1, k === 0 ? ACC[3] : k < 4 ? ACC[2] : ACC[0]);
              }
              const tx2 = Math.round(lc2 + k);
              if (tx2 >= 0 && tx2 < n) {
                put(g, tx2, hy + 13, k === 0 ? NEO[4] : k < 5 ? NEO[3] : NEO[2]);
                put(g, tx2, hy + 14, k === 0 ? NEO[4] : k < 4 ? NEO[2] : NEO[1]);
              }
            }

            // EMP grid pulse wave on tap
            for (const p of pops) {
              const a = t - p.t;
              if (a >= 0 && a < 0.9) ring(g, p.x, p.y, 2 + a * 26, 1 + a * 12, ACC[3], 0.12);
            }

            // Extraction cycle
            const c = ((t + open) % 10 + 10) % 10;
            let lidA = dragTilt * 0.75, beamY = -6, holding = false;
            if (c > 2 && c < 7.6) {
              lidA = Math.max(lidA, c < 3 ? ease(c - 2) * 0.72 : c < 6.8 ? 0.72 : (1 - ease((c - 6.8) / 0.8)) * 0.72);
              if (c > 2.7 && c < 6.8) {
                const k1 = ease((c - 2.7) / 1.4), k2 = ease((c - 4.7) / 1.7);
                beamY = lerp(-2, 26, k1) - k2 * 34;
                holding = c > 4.5;
              }
            }
            for (const p of pops) { const a = t - p.t; if (a >= 0 && a < 1.2) lidA = Math.max(lidA, Math.sin(a / 1.2 * Math.PI) * 0.82); }

            // Glowing base plinth ring under the cache
            K.ell(g, jx, base + 1, jrx + 2, 2.6, (x, y, nx, ny) => nx * nx + ny * ny > 0.55 ? NEO[3] : VOID[1]);

            // Clean dark interior fill inside cache so stacked data-cookies pop crisply!
            for (let y = mouthY + 1; y < base; y++) {
              const v = (y - mouthY) / (base - mouthY), hw = v < 0.14 ? 7.5 + v * 24 : jrx;
              for (let x = Math.round(jx - hw) + 1; x < Math.round(jx + hw); x++) d[y * n + x] = mix(d[y * n + x], VOID[0], 0.65);
            }

            // Stacked hard-light Data-Cookies inside the cache
            const pulse = Math.sin(t * 4.5) > 0;
            for (let row = 0; row < 4; row++) {
              if (holding && row === 3) continue;
              const cy0 = base - 4 - row * 5.2;
              for (const ox of [-3.6 + (row & 1) * 1.4, 3.8 - (row & 1) * 1.4]) {
                const px = jx + ox, py = cy0 - (ox > 0 ? 0.4 : 0);
                if (coreK === 'Hex Cubes') {
                  rect(L, Math.round(px - 3), Math.round(py - 1), 7, 3, ACC[2]);
                  rect(L, Math.round(px - 2), Math.round(py - 1), 5, 2, ACC[3]);
                  put(L, Math.round(px), Math.round(py), NEO[4]);
                } else if (coreK === 'Pulse Rings') {
                  K.ell(L, px, py, 4.2, 1.9, (x, y, nx, ny) => { const r2 = nx * nx + ny * ny; return r2 > 0.48 ? ACC[3] : r2 < 0.22 ? (pulse ? NEO[4] : NEO[3]) : ACC[1]; });
                } else {
                  // Identity Discs: glowing cyan core inside crisp amber energy rim
                  K.ell(L, px, py, 4.3, 2.0, (x, y, nx, ny) => { const r2 = nx * nx + ny * ny; return r2 > 0.58 ? ACC[3] : r2 > 0.25 ? ACC[2] : NEO[4]; });
                }
              }
            }
            K.commit(g, L, ink);

            // Hard-light containment jar wireframe shell & specular ribs
            for (let y = mouthY; y <= base; y++) {
              const v = (y - mouthY) / (base - mouthY);
              const hw = v < 0.14 ? 7.5 + v * 24 : jrx;
              const x0 = Math.round(jx - hw), x1 = Math.round(jx + hw);
              for (let x = x0; x <= x1; x++) {
                const u = (x - jx) / hw;
                const edge = x === x0 || x === x1 || y === mouthY || y === base;
                const rib = Math.abs(u + 0.54) < 0.09 || Math.abs(u - 0.54) < 0.09;
                if (edge) put(g, x, y, (y === mouthY || y === base || x === x0) ? NEO[4] : NEO[3]);
                else if (y === base - 2 || y === mouthY + 2) put(g, x, y, ACC[2]);
                else if (rib) put(g, x, y, mix(d[y * n + x], NEO[3], 0.48));
              }
            }
            // Razor-crisp neon corner brackets on jar exterior
            for (const sgn of [-1, 1]) { put(g, jx + sgn * (jrx + 1), mouthY + 4, ACC[3]); put(g, jx + sgn * (jrx + 1), base - 4, ACC[3]); }

            // Hinged hard-light energy lid ring (gracefully proportioned inside frame)
            const hx0 = jx + 7, hy0 = mouthY;
            const lx1 = hx0 - Math.cos(lidA) * 14, ly1 = hy0 - Math.sin(lidA) * 14;
            line(L, hx0, hy0, lx1, ly1, NEO[4]);
            line(L, hx0, hy0 - 1, lx1, ly1 - 1, ACC[3]);
            const kx = (hx0 + lx1) * 0.5 + Math.sin(lidA) * 2.6, ky = (hy0 + ly1) * 0.5 - Math.cos(lidA) * 2.6;
            put(L, Math.round(kx), Math.round(ky), NEO[4]); put(L, Math.round(kx) - 1, Math.round(ky), ACC[2]); put(L, Math.round(kx) + 1, Math.round(ky), ACC[2]);
            K.commit(g, L, ink);

            // Descending laser tether & hard-light vector claw
            if (beamY > -2) {
              for (let y = 3; y < Math.min(beamY, 32); y++) {
                put(g, jx, y, NEO[4]);
                if ((y + Math.floor(t * 14)) % 3 === 0) { lightAt(g, jx - 1, y, NEO[2], 0.65); lightAt(g, jx + 1, y, NEO[2], 0.65); }
              }
              line(L, jx, beamY, jx - 4, beamY + 4, NEO[4]); line(L, jx, beamY, jx + 4, beamY + 4, NEO[4]);
              put(L, jx - 4, beamY + 5, ACC[3]); put(L, jx + 4, beamY + 5, ACC[3]);
              if (holding) {
                K.ell(L, jx, beamY + 6, 4.2, 3.0, (x, y, nx, ny) => { const r2 = nx * nx + ny * ny; return r2 > 0.5 ? ACC[3] : r2 > 0.2 ? ACC[2] : NEO[4]; });
                spark(g, jx, beamY + 6, ACC[3], 0.85);
              }
              K.commit(g, L, ink);
            }
            if (dragTilt > 0.08) spark(g, jx, mouthY - 1, NEO[4], 0.75 * dragTilt);
            drawTossed(t);
          };
        }

        // --- LEGENDARY 1: BIOLUMINESCENT JAR ---
        if (leg.id === 1) {
          const glowK = wpick(LR, [['Abyssal Cyan', 3], ['Amethyst Spore', 3], ['Sunfire Amber', 3]]);
          const stopK = wpick(LR, [['Crystal Prism', 3], ['Wax Cork', 3], ['Antler Crown', 3]]);
          const floraK = wpick(LR, [['Glow Shrooms', 3], ['Fern Tendrils', 3], ['Star Coral', 3]]);
          const archC = LR.bool(0.5);
          T(g, 'Glow', glowK); T(g, 'Stopper', stopK); T(g, 'Flora', floraK);
          const GL = glowK === 'Amethyst Spore' ? pal('#28104a #5e2294 #a848e0 #e69cff #fff0ff')
            : glowK === 'Sunfire Amber' ? pal('#3c180a #843a12 #d47c22 #ffc658 #fff6c8')
            : pal('#0c2642 #16547a #2ea0be #78e0ee #e4fcff');
          const amb = hx('#081020'), ink = hx('#0b1024');
          const CAV = pal('#081020 #0e1830 #162442 #223458');
          const bg = { n, d: new Uint32Array(n * n) };
          for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
            if (y < 36) bg.d[y * n + x] = CAV[y < 14 ? 0 : y < 26 ? 1 : 2];
            else bg.d[y * n + x] = y === 36 ? mix(GL[1], CAV[3], 0.5) : (y % 4 === 0 ? CAV[0] : hx('#16182c'));
          }
          // Cavern stalactites or hanging luminous vines along top
          for (let k = 0; k < 6; k++) {
            const vx = 4 + k * 8 + (lseed % 3);
            const vh = 4 + ((k * 3 + lseed) % 6);
            for (let y = 0; y < vh; y++) {
              if (archC) { put(bg, vx, y, CAV[2]); if (y === vh - 1) put(bg, vx, y, GL[3]); }
              else { put(bg, vx + (y & 1), y, GL[y === vh - 1 ? 4 : 1]); }
            }
          }
          // Glowing flora on the left shelf
          if (floraK === 'Glow Shrooms') {
            for (const [mx, my, mr] of [[7, 36, 4.2], [13, 38, 3.0], [4, 40, 2.6]]) {
              rect(L, Math.round(mx - 1), my, 2, 43 - my, CAV[3]);
              K.ell(L, mx, my, mr, mr * 0.65, (x, y, nx, ny) => ny < 0.2 ? GL[ny < -0.3 ? 4 : 3] : GL[1]);
            }
          } else if (floraK === 'Fern Tendrils') {
            for (let k = 0; k < 4; k++) {
              const bx = 4 + k * 3.5;
              for (let s = 0; s < 14; s++) {
                const fx = bx + Math.sin(s * 0.35 + k) * 3, fy = 41 - s * 0.9;
                put(L, Math.round(fx), Math.round(fy), GL[s > 9 ? 4 : s > 4 ? 3 : 2]);
                if (s > 3 && (s & 1)) put(L, Math.round(fx + 1.6), Math.round(fy), GL[3]);
              }
            }
          } else {
            for (let k = 0; k < 5; k++) {
              const a = -Math.PI * 0.85 + k * 0.34;
              for (let s = 1; s < 11; s++) put(L, Math.round(10 + Math.cos(a) * s), Math.round(41 + Math.sin(a) * s), GL[s > 7 ? 4 : 2]);
            }
          }
          K.commit(bg, L, ink);
          K.glow(bg, 9, 36, 13, GL[2], 3, 0.26);

          const cx = 30, base = 43, mouthY = 17, jrx = 11;
          // Precompute radiant jar glow onto static bg for < 0.3ms frames!
          K.glow(bg, cx, 30, 24, GL[2], 4, 0.32);
          const spores = [];
          for (let k = 0; k < 18; k++) spores.push({ x: LR.range(4, 46), y: LR.range(4, 40), ph: LR.range(0, TAU), s: LR.range(1.8, 4.5) });
          return (t) => {
            handleJarInput(t, false, cx, mouthY, GL[4], GL[2]);
            const jx = cx + Math.round(dragRattle);
            d.set(bg.d);
            // Glowing moon-cookies stacked inside
            for (let row = 0; row < 4; row++) {
              const cy0 = base - 4 - row * 4.8;
              K.ell(L, jx - 3.6 + (row & 1) * 1.5, cy0, 4.5, 2.2, (x, y, nx, ny) => GL[nx * nx + ny * ny < 0.3 ? 4 : 3]);
              K.ell(L, jx + 3.8 - (row & 1) * 1.5, cy0 - 0.6, 4.3, 2.1, (x, y, nx, ny) => GL[nx * nx + ny * ny < 0.25 ? 4 : 2]);
            }
            K.commit(g, L, ink);
            // Faceted crystal apothecary jar shell (shaded rim: bright left, cool right)
            for (let y = mouthY; y <= base; y++) {
              const v = (y - mouthY) / (base - mouthY), hw = v < 0.15 ? 7.5 + v * 20 : jrx - (v > 0.88 ? (v - 0.88) * 20 : 0);
              for (let x = Math.round(jx - hw); x <= Math.round(jx + hw); x++) {
                const u = (x - jx) / hw, edge = Math.abs(x - jx) >= Math.floor(hw) || y === base || y === mouthY;
                if (edge) put(g, x, y, u < 0.1 || y === mouthY ? GL[4] : GL[2]);
                else if (u > -0.7 && u < -0.52) put(g, x, y, mix(d[y * n + x], GL[4], 0.72));
                else put(g, x, y, mix(d[y * n + x], GL[1], 0.24));
              }
            }
            // Stopper hops/floats on cycle or interaction
            let lift = dragTilt * 7 + Math.max(0, Math.sin(t * 0.9) * 3 - 1);
            for (const p of pops) { const a = t - p.t; if (a >= 0 && a < 1.3) lift = Math.max(lift, Math.sin(a / 1.3 * Math.PI) * 8); }
            const sy = Math.round(mouthY - 2 - lift);
            if (stopK === 'Crystal Prism') {
              for (let r = 0; r < 8; r++) {
                const w = r < 4 ? r + 1 : 7 - r;
                for (let x = jx - w; x <= jx + w; x++) put(L, x, sy - 6 + r, GL[x < jx ? 4 : 3]);
              }
            } else if (stopK === 'Wax Cork') {
              rect(L, jx - 5, sy - 3, 11, 5, hx('#7a4e2e')); rect(L, jx - 6, sy - 4, 13, 2, GL[2]);
            } else {
              rect(L, jx - 5, sy - 1, 11, 3, GL[2]);
              line(L, jx - 3, sy - 1, jx - 7, sy - 7, GL[4]); line(L, jx + 3, sy - 1, jx + 7, sy - 7, GL[4]);
              line(L, jx - 5, sy - 4, jx - 3, sy - 6, GL[3]); line(L, jx + 5, sy - 4, jx + 3, sy - 6, GL[3]);
            }
            K.commit(g, L, ink);
            // Distinct glowing spectral moth orbiting the jar
            const ma = t * 1.15, mx = Math.round(14 + Math.cos(ma) * 6), my = Math.round(12 + Math.sin(ma * 1.6) * 4);
            const fl = Math.sin(t * 14) > 0 ? 1 : 0;
            for (const sgn of [-1, 1]) {
              put(L, mx + sgn * 1, my - fl, GL[3]); put(L, mx + sgn * 2, my - 1 - fl, GL[4]); put(L, mx + sgn * 3, my - 1, GL[4]);
              put(L, mx + sgn * 2, my, GL[3]); put(L, mx + sgn * 1, my + 1, GL[2]);
            }
            put(L, mx, my - 1, hx('#fffef4')); put(L, mx, my, GL[4]); put(L, mx, my + 1, GL[3]);
            K.commit(g, L, ink);
            // Drifting glowing spores
            for (const sp of spores) {
              const fy = 44 - ((t * sp.s + sp.ph * 6) % 42), fx = sp.x + Math.sin(t * 1.5 + sp.ph) * 2.5;
              spark(g, fx, fy, GL[4], 0.55 + 0.35 * Math.sin(t * 3 + sp.ph));
            }
            drawTossed(t);
          };
        }

        // --- LEGENDARY 2: VOLTAIC CANISTER (Metal: Hammered Copper & Plasma) ---
        const finK = wpick(LR, [['Burnished Copper', 3], ['Rose Bronze', 3], ['Gilded Alloy', 3]]);
        const plaK = wpick(LR, [['Arc Cyan', 3], ['Cobalt Surge', 3], ['Ion Violet', 3]]);
        const rigK = wpick(LR, [['Twin Coils', 3], ['Busbar Arch', 3], ['Capacitor Bank', 3]]);
        T(g, 'Finish', finK); T(g, 'Plasma', plaK); T(g, 'Rig', rigK);
        const COP = finK === 'Rose Bronze' ? pal('#280c12 #641e26 #ad3c3c #ea7862 #ffc6a6 #fff4e8')
          : finK === 'Gilded Alloy' ? pal('#2e1a06 #6a3e0c #b4721c #f0b23c #ffe88a #fffce0')
          : pal('#2a0e08 #682610 #b64c1c #ee8c44 #ffd088 #fff8dc');
        const PLA = plaK === 'Cobalt Surge' ? pal('#0a1c52 #1e56c8 #60b4ff #e6f6ff')
          : plaK === 'Ion Violet' ? pal('#240c50 #6628c4 #c474ff #f8e8ff')
          : pal('#083048 #1886b8 #54eeff #e8ffff');
        const FORG = pal('#0b0a14 #151322 #221d32 #342c46');
        const ink = hx('#0c0a14');
        const bg = { n, d: new Uint32Array(n * n) };
        // Forged dark-iron alcove + hammered copper backsplash & specular metal workbench
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          if (y < 36) {
            const seam = x % 16 === 0 || y % 12 === 0;
            const rivet = (x % 16 === 2 || x % 16 === 14) && (y % 12 === 2 || y % 12 === 10);
            bg.d[y * n + x] = rivet ? COP[2] : seam ? FORG[0] : FORG[y < 14 ? 1 : 2];
          } else {
            const sheen = Math.abs(x - 29) < 15 && y < 44;
            bg.d[y * n + x] = y === 36 ? COP[3] : y === 37 ? COP[1] : sheen ? ((x + y) % 5 === 0 ? mix(FORG[2], PLA[1], 0.45) : FORG[2]) : FORG[y > 44 ? 0 : 1];
          }
        }
        // Background metallic plasma rig (varies dramatically per Rig sub-trait)
        if (rigK === 'Twin Coils') {
          for (const tx of [8, 45]) {
            rect(bg, tx - 2, 16, 5, 20, FORG[3]);
            for (let y = 18; y < 34; y += 3) { line(bg, tx - 3, y, tx + 3, y, COP[3]); line(bg, tx - 3, y + 1, tx + 3, y + 1, COP[1]); }
            K.ell(bg, tx, 13, 3.6, 3.0, (x, y, nx, ny) => COP[nx < -0.15 ? 4 : nx < 0.35 ? 3 : 1]);
            put(bg, tx - 1, 12, COP[5]); put(bg, tx + 2, 13, PLA[2]);
          }
          K.glow(bg, 8, 13, 9, PLA[2], 2, 0.22);
          K.glow(bg, 45, 13, 9, PLA[2], 2, 0.22);
        } else if (rigK === 'Busbar Arch') {
          for (let a = Math.PI; a <= TAU; a += 0.03) {
            const ax = Math.round(28 + Math.cos(a) * 19), ay = Math.round(28 + Math.sin(a) * 20);
            put(bg, ax, ay, COP[3]); put(bg, ax, ay - 1, COP[4]); put(bg, ax, ay + 1, COP[1]);
          }
          for (let k = 0; k < 5; k++) {
            const a = Math.PI + 0.3 + k * 0.62;
            spark(bg, 28 + Math.cos(a) * 18, 28 + Math.sin(a) * 19, PLA[2], 0.7);
          }
          for (let y = 10; y < 36; y++) { put(bg, 6, y, COP[1]); put(bg, 7, y, COP[4]); put(bg, 8, y, COP[2]); }
          rect(bg, 5, 20, 5, 3, COP[4]);
        } else {
          for (const [bx, by0, bw] of [[4, 15, 6], [12, 20, 5]]) {
            for (let y = by0; y < 36; y++) for (let x = bx; x < bx + bw; x++) {
              const cap = y < by0 + 3 || y > 32;
              bg.d[y * n + x] = cap ? COP[x === bx + 1 ? 4 : 2] : (x === bx + 2 ? PLA[3] : x === bx || x === bx + bw - 1 ? COP[2] : PLA[1]);
            }
          }
          K.glow(bg, 9, 25, 12, PLA[2], 3, 0.22);
        }

        const cx = 29, base = 43, mouthY = 16, jrx = 11, mrx = 8;
        // Precompute hammered metallic copper canister body stamp (organic peen facets + razor specular + cyan plasma rim + glowing oval plasma viewport!)
        const canB = { n, d: new Uint32Array(n * n) };
        const vcy = (mouthY + base) * 0.5 + 1;
        for (let y = mouthY; y <= base; y++) {
          const v = (y - mouthY) / (base - mouthY);
          const hw = v < 0.14 ? lerp(mrx, jrx, v / 0.14) : v > 0.9 ? jrx - (v - 0.9) * 18 : jrx;
          for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
            const u = (x - cx) / hw;
            const vd = ((x - cx) / 6.2) ** 2 + ((y - vcy) / 8.5) ** 2;
            if (vd <= 1.0) {
              if (vd > 0.76) put(L, x, y, u < 0 ? COP[4] : PLA[2]);
              else put(L, x, y, vd < 0.45 ? PLA[1] : PLA[0]);
              continue;
            }
            // Organic hammered copper peen dimples (staggered facets with bright specular catchlights)
            const ox = x + ((y / 3 | 0) & 1) * 2;
            const dimple = Math.sin(ox * 1.35 + y * 0.55) * 0.16 + (K.hash(ox >> 2, y >> 2, lseed) - 0.5) * 0.24;
            const cyl = -u * 0.82 + dimple;
            let c;
            if (u > 0.68) c = mix(COP[1], PLA[2], (u - 0.68) * 2.6);
            else if (u > -0.68 && u < -0.46 && v > 0.14 && v < 0.88) c = dimple > -0.02 ? COP[5] : COP[4];
            else c = COP[cyl > 0.52 ? 4 : cyl > 0.16 ? 3 : cyl > -0.2 ? 2 : cyl > -0.54 ? 1 : 0];
            if (y <= mouthY + 2 || y >= base - 2) c = u < -0.3 ? COP[4] : u < 0.35 ? COP[3] : u > 0.72 ? PLA[2] : COP[1];
            put(L, x, y, c);
          }
        }
        K.commit(canB, L, ink);
        const canSt = [];
        for (let i = 0; i < n * n; i++) if (canB.d[i]) canSt.push(i, canB.d[i]);
        K.glow(bg, cx, 30, 18, COP[3], 3, 0.16);

        const open = LR.pick([1.0, 3.2, 5.4, 7.8]);
        return (t) => {
          handleJarInput(t, false, cx, mouthY, PLA[3], COP[4]);
          const rx = Math.round(dragRattle), jx = cx + rx;
          d.set(bg.d);

          for (let k = 0; k < canSt.length; k += 2) {
            const idx = canSt[k], py = (idx / n) | 0, px = (idx % n) + rx;
            if (px >= 0 && px < n) d[py * n + px] = canSt[k + 1];
          }

          const c = ((t + open) % 10 + 10) % 10;
          let lidA = dragTilt * 0.85, liftY = -6, holding = false;
          if (c > 2 && c < 7.6) {
            lidA = Math.max(lidA, c < 3 ? ease(c - 2) * 0.82 : c < 6.8 ? 0.82 : (1 - ease((c - 6.8) / 0.8)) * 0.82);
            if (c > 2.8 && c < 6.8) {
              const k1 = ease((c - 2.8) / 1.4), k2 = ease((c - 4.7) / 1.6);
              liftY = lerp(2, 23, k1) - k2 * 24;
              holding = c > 4.5;
            }
          }
          for (const p of pops) { const a = t - p.t; if (a >= 0 && a < 1.2) lidA = Math.max(lidA, Math.sin(a / 1.2 * Math.PI) * 0.88); }

          // Round glowing copper cookies floating inside the oval plasma viewport!
          for (let row = 0; row < 3; row++) {
            if (holding && row === 2) continue;
            const vy = base - 8 - row * 4.5, ox = (row & 1) ? 1.2 : -1.0;
            K.ell(g, jx + ox, vy, 3.8, 1.8, (x, y, nx, ny) => nx * nx + ny * ny > 0.65 ? COP[1] : nx < -0.1 ? COP[5] : COP[3]);
            lightAt(g, jx + ox + 2, vy, PLA[3], 0.55);
          }
          // Crisp curved glass glare on viewport
          for (let y = Math.round(vcy - 5); y <= Math.round(vcy + 4); y += 2) lightAt(g, jx - 3, y, PLA[3], 0.62);

          // Live crackling electric-cyan plasma arcs & dynamic metallic rim reflections
          const tick = Math.floor(t * 10);
          const arcSeed = tick * 17 + lseed;
          if (rigK === 'Twin Coils') {
            drawArc(g, 8, 13, jx - mrx, mouthY + 3, 5, 2.6, arcSeed, PLA[2], PLA[3]);
            if (tick % 2 === 0) drawArc(g, 45, 13, jx + jrx, mouthY + 6, 4, 2.2, arcSeed + 7, PLA[2], PLA[3]);
          } else if (rigK === 'Busbar Arch') {
            drawArc(g, 13, 14, jx - mrx, mouthY + 2, 5, 2.4, arcSeed, PLA[2], PLA[3]);
            drawArc(g, 42, 16, jx + jrx, mouthY + 5, 4, 2.4, arcSeed + 11, PLA[2], PLA[3]);
          } else {
            drawArc(g, 16, 21, jx - jrx, mouthY + 9, 4, 2.2, arcSeed, PLA[2], PLA[3]);
            drawArc(g, 9, 15, jx - mrx, mouthY + 1, 5, 2.5, arcSeed + 5, PLA[2], PLA[3]);
          }
          const flk = 0.55 + 0.4 * Math.sin(t * 18);
          for (let y = mouthY + 4; y < base - 2; y += 2) lightAt(g, jx + jrx - 1, y, PLA[3], flk * 0.65);
          for (let x = jx - 10; x <= jx + 12; x += 2) lightAt(g, x, base + 2, PLA[2], flk * 0.4);

          // Heavy hinged hammered-copper lid with plasma insulator finial
          const hx0 = jx + mrx, hy0 = mouthY;
          const lx1 = hx0 - Math.cos(lidA) * (mrx * 2), ly1 = hy0 - Math.sin(lidA) * (mrx * 2);
          line(L, hx0, hy0, lx1, ly1, COP[3]);
          line(L, hx0, hy0 - 1, lx1, ly1 - 1, COP[5]);
          line(L, hx0, hy0 - 2, lx1, ly1 - 2, COP[2]);
          const kx = (hx0 + lx1) * 0.5 + Math.sin(lidA) * 3.0, ky = (hy0 + ly1) * 0.5 - Math.cos(lidA) * 3.0;
          K.ell(L, kx, ky, 2.0, 2.0, (x, y, nx, ny) => nx < 0 ? PLA[3] : PLA[2]);
          K.commit(g, L, ink);

          // Levitated copper-and-plasma cookie riding crackling plasma tendrils
          if (liftY > 0 && holding) {
            const cy1 = Math.max(5, Math.round(liftY));
            drawArc(g, jx - 3, mouthY, jx - 2, cy1 + 3, 4, 2.0, arcSeed + 19, PLA[2], PLA[3]);
            drawArc(g, jx + 3, mouthY, jx + 2, cy1 + 3, 4, 2.0, arcSeed + 23, PLA[2], PLA[3]);
            K.ell(L, jx, cy1, 4.4, 3.6, (x, y, nx, ny) => { const r2 = nx * nx + ny * ny; return r2 > 0.6 ? PLA[3] : nx < 0 ? COP[4] : COP[3]; });
            K.commit(g, L, ink);
            spark(g, jx, cy1, PLA[3], 0.8);
          } else if (lidA > 0.25) {
            drawArc(g, jx - 4, mouthY, lx1, ly1, 4, 1.8, arcSeed + 29, PLA[2], PLA[3]);
          }

          for (const p of pops) {
            const a = t - p.t;
            if (a >= 0 && a < 0.6) drawArc(g, jx, mouthY, p.x, p.y, 5, 3.0, arcSeed + 41, PLA[3], COP[5]);
          }
          if (g.input.down && g.input.inside) {
            drawArc(g, jx, mouthY, Math.round(g.input.x * n), Math.round(g.input.y * n), 5, 2.6, arcSeed + 53, PLA[3], PLA[2]);
          }
          drawTossed(t);
        };
      }

      // ==================== STANDARD BRANCH (Cookie Jar) ====================
      for (let i = 0; i < 7; i++) R();
      const jarK = choose(g, R, 'Glass', [['Glass', 35], ['Crock', 25], ['Biscuit Tin', 22], ['Cat Jar', 18]]);
      const cookK = choose(g, R, 'Choc Chip', [['Choc Chip', 35], ['Jam Print', 25], ['Frosted', 22], ['Gingerbread', 18]]);
      const sceneK = choose(g, R, 'Tiled Wall', [['Tiled Wall', 35], ['Window Nook', 25], ['Pantry Shelf', 22], ['Diner Counter', 18]]);
      const lightK = choose(g, R, 'Afternoon', [['Afternoon', 40], ['Morning', 25], ['Midnight', 20], ['Cozy Lamp', 15]]);
      const wallK = choose(g, R, 'Teal', [['Teal', 3], ['Rose', 2], ['Blue', 2], ['Olive', 2]]);
      const sleeveK = choose(g, R, 'Red', [['Red', 3], ['Blue', 2], ['Yellow', 2], ['Green', 2]]);
      const flip = g.home ? false : R.bool(0.5);
      const cx = g.home ? 31 : R.int(29, 33), tall = g.home ? true : R.bool(0.6);
      const nTray = g.home ? 4 : R.int(3, 5);
      const open = g.home ? 3.5 : R.pick([3.5, 1.5, 2.6, 5.2, 9]);
      const rf = rareOf(g, 'Cookie Jar', 'Golden Cookie', 'Crumb Mouse');
      const E = extraOf(g, 'Cookie Jar');
      const ribK = g.home ? 'None' : wpick(E, [['None', 22], ['Red Bow', 22], ['Gold Twine', 20], ['Blue Gingham', 18], ['Mint Polka', 18]]);
      const matK = g.home ? 'Bare Wood' : wpick(E, [['Bare Wood', 22], ['Lace Doily', 22], ['Checkered Runner', 20], ['Slate Trivet', 18], ['Woven Straw', 18]]);
      T(g, 'Jar', jarK); T(g, 'Cookie', cookK); T(g, 'Scene', sceneK); T(g, 'Light', lightK);
      T(g, 'Ribbon', ribK); T(g, 'Counter Mat', matK); T(g, 'Rare Find', rf.label);
      const seed = R.int(1, 999), ink = hx('#1e1418'), skin = g.home ? SKINS[0] : R.pick(SKINS);
      const LT = CJ_LIGHTS[lightK], key = LT.key, amb = LT.amb, C = COOKIES[cookK];
      const WL = litRamp(CJ_WALLS[wallK], key, amb, 0.06, 0.14), SL = SLEEVES[sleeveK];
      const WOOD = litRamp(pal('#3a2216 #5a3622 #7e5232 #a2703e #c4925a'), key, amb, 0.12, 0.18);
      const CY = 33, base = 44, H = tall ? 27 : 23, mouthY = base - H, mrx = 8, jrx = 11;

      const bg = { n, d: new Uint32Array(n * n) };
      // ---- Scene backdrop architecture ----
      if (sceneK === 'Window Nook') {
        const SKY = lightK === 'Midnight' ? pal('#0d1632 #16244a #243868') : pal('#6ca0cc #90bce0 #bcd8ec');
        const GR = lightK === 'Midnight' ? pal('#122424 #1a3432 #264844') : pal('#24482a #3a6c3c #589450');
        for (let y = 0; y < CY; y++) for (let x = 0; x < n; x++) {
          const inW = x >= 4 && x <= 45 && y >= 2 && y <= 27;
          if (!inW) bg.d[y * n + x] = WL[1];
          else if (x === 4 || x === 45 || y === 2 || y === 27 || x === 24 || y === 15) bg.d[y * n + x] = mix(hx('#dcd4c4'), key, 0.14);
          else {
            const tr = 20 + Math.round(Math.sin(x * 0.4 + seed) * 2.5);
            bg.d[y * n + x] = y >= tr ? GR[y === tr ? 2 : y < tr + 3 ? 1 : 0] : SKY[y < 9 ? 0 : y < 17 ? 1 : 2];
          }
        }
        // Scalloped gingham valance at top of window
        const VT = litRamp(BR_TOWELS[sleeveK], key, amb), VC = litRamp(BR_CLOTH, key, amb);
        for (let x = 5; x <= 44; x++) {
          const bot = 7 + Math.round(Math.abs(Math.sin(x * 0.45)) * 2.2);
          for (let y = 3; y <= bot; y++) bg.d[y * n + x] = gingham(VT, VC, x, y, y === bot ? 1 : 2);
        }
      } else if (sceneK === 'Pantry Shelf') {
        for (let y = 0; y < CY; y++) for (let x = 0; x < n; x++) bg.d[y * n + x] = x % 5 === 0 ? WL[1] : WL[2];
        // Wooden pantry shelf across y=15..17 with canisters & recipe tins
        for (let x = 0; x < n; x++) { bg.d[15 * n + x] = WOOD[3]; bg.d[16 * n + x] = WOOD[2]; bg.d[17 * n + x] = WOOD[0]; }
        rect(L, 3, 6, 7, 9, SL[2]); rect(L, 3, 6, 2, 9, SL[3]); rect(L, 4, 5, 5, 1, WOOD[3]);
        rect(L, 12, 8, 6, 7, mix(hx('#d8caa8'), key, 0.1)); rect(L, 12, 8, 2, 7, hx('#f4ead4'));
        rect(L, 41, 7, 6, 8, WL[4]); rect(L, 42, 6, 4, 1, WOOD[3]);
        K.commit(bg, L, ink);
      } else if (sceneK === 'Diner Counter') {
        // Bold retro checkerboard backsplash + hanging pendant lamp
        for (let y = 0; y < CY; y++) for (let x = 0; x < n; x++) {
          if (y >= 19) {
            const chk = (((x >> 2) + ((y - 19) >> 2)) & 1);
            bg.d[y * n + x] = chk ? WL[0] : mix(hx('#dcd4c4'), key, 0.14);
          } else bg.d[y * n + x] = WL[2];
        }
        // Hanging pendant lamp at top-left
        line(bg, 12, 0, 12, 5, ink);
        for (let r = 0; r < 5; r++) for (let x = 12 - 3 - r; x <= 12 + 3 + r; x++) put(bg, x, 5 + r, SL[x < 11 ? 2 : 1]);
        rect(bg, 9, 10, 7, 1, hx('#fff4c4'));
        K.glow(bg, 12, 13, 24, key, 4, 0.26);
      } else {
        for (let y = 0; y < CY; y++) for (let x = 0; x < n; x++) {
          let c = WL[2];
          if (y >= 24) { const tx = x % 5, ty = (y - 24) % 4; c = tx === 0 || ty === 3 ? WL[0] : ty === 0 && tx < 3 ? WL[3] : WL[1]; }
          else if (y === 23) c = WL[4]; else if (y === 22) c = WL[1];
          bg.d[y * n + x] = c;
        }
      }

      if (LT.patch && sceneK !== 'Window Nook') {
        for (let y = 3; y < 30; y++) for (let x = 0; x < n; x++) {
          const sx = x - (y - 3) * 0.45 - 3, inP = sx >= 0 && sx < 17 && y < 28;
          if (!inP) continue;
          const bar = Math.abs(sx - 8.5) < 0.8 || y === 14;
          if (!bar) bg.d[y * n + x] = mix(bg.d[y * n + x], key, LT.patch * (sx > 1 && sx < 16 ? 1 : 0.6));
        }
      } else if (lightK === 'Cozy Lamp') K.glow(bg, 6, 2, 26, key, 5, 0.3);

      // Counter + Extra Counter Mat visual diversity trait
      for (let y = CY; y < n; y++) for (let x = 0; x < n; x++) {
        let k = (y - CY) % 4 === 3 ? 1 : 2;
        if (y === CY) k = 0;
        if (Math.hypot((x - 12) * 0.6, (y - 38) * 1.4) < 12 && lightK !== 'Midnight') k++;
        if (y >= 46) k = y === 46 ? 4 : y === 47 ? 1 : 0;
        let col = WOOD[k];
        if (matK === 'Checkered Runner' && y >= CY + 2 && y <= 46) {
          col = ((((x >> 1) + (y >> 1)) & 1) ? hx('#b83036') : hx('#ece4d4'));
          if (y === 46) col = mix(col, amb, 0.35);
        }
        bg.d[y * n + x] = col;
      }
      if (matK === 'Lace Doily') {
        K.ell(bg, cx, base + 0.5, jrx + 5, 3.8, (x, y, nx, ny) => {
          const r = Math.hypot(nx, ny);
          return r > 0.8 ? (((x + y) & 1) ? hx('#f6f0e4') : WOOD[2]) : hx('#e8dfd0');
        });
      } else if (matK === 'Slate Trivet') {
        K.ell(bg, cx, base + 0.5, jrx + 3.5, 3.2, (x, y, nx, ny) => (Math.hypot(nx, ny) > 0.82 ? hx('#c8763a') : hx('#2a303c')));
      } else if (matK === 'Woven Straw') {
        K.ell(bg, cx, base + 0.5, jrx + 5, 3.6, (x, y, nx, ny) => (((Math.floor(Math.hypot(nx, ny) * 5) + (x & 1)) & 1) ? hx('#d8ae58') : hx('#ae7e34')));
      }
      for (let x = 0; x < n; x++) bg.d[(CY - 1) * n + x] = WL[0];
      for (let y = base - 2; y < 46; y++) for (let x = cx - 6; x < cx + jrx + 12 - (y - base); x++) shadowAt(bg, x + Math.round((y - base + 2) * 1.5), y, amb, 0.35);

      // Left-side companion prop: cooling rack (home/Tiled Wall), glass of milk (Window Nook), mug (Diner), saucer stack (Pantry)
      let steamX0 = 2, steamX1 = 17, steamY0 = 37;
      if (sceneK === 'Window Nook') {
        // Tall glass of cold milk with clear glass rim & meniscus + cookie beside it
        const MILK = litRamp(pal('#8aa6b8 #b8d2de #e4edf4 #fafcff'), key, amb);
        for (let y = 26; y <= 43; y++) for (let x = 6; x <= 14; x++) {
          const edge = x === 6 || x === 14 || y === 43 || y === 26;
          if (y < 29) put(L, x, y, edge ? MILK[1] : MILK[0]);
          else put(L, x, y, edge ? MILK[1] : y === 29 ? MILK[3] : MILK[x < 9 ? 3 : x > 12 ? 1 : 2]);
        }
        K.commit(bg, L, ink);
        cookieTop(L, 11, 45, 4.3, 1.9, C, seed + 11); K.commit(bg, L, ink);
        steamX0 = 9; steamX1 = 13; steamY0 = 42;
      } else if (sceneK === 'Diner Counter') {
        // Steaming ceramic diner mug + cookies on plate
        const MUG = litRamp(pal('#3e1c22 #7a343a #bc5452 #ea8c82'), key, amb);
        rect(L, 5, 31, 9, 12, MUG[2]); rect(L, 5, 31, 3, 12, MUG[3]); rect(L, 12, 31, 2, 12, MUG[1]);
        line(L, 14, 34, 16, 34, MUG[2]); line(L, 16, 34, 16, 39, MUG[1]); line(L, 14, 39, 16, 39, MUG[1]);
        K.commit(bg, L, ink);
        steamX0 = 6; steamX1 = 13; steamY0 = 31;
      } else {
        const TRAY = litRamp(pal('#2a2c38 #464a56 #6e727a #9ea29e #cacabe'), key, amb, 0.15, 0.1);
        for (let y = 36; y <= 46; y++) for (let x = 0; x <= 19; x++) {
          const edge = y === 36 || x === 19 || y === 46;
          put(L, x, y, edge ? TRAY[y === 46 ? 1 : 3] : (x + y) % 3 === 0 && y % 2 === 0 ? TRAY[1] : TRAY[2]);
        }
        for (let x = 0; x <= 19; x++) if (x % 3 === 1) for (let y = 37; y < 46; y++) put(L, x, y, TRAY[3]);
        K.commit(bg, L, ink);
        const spots = nTray === 3 ? [[5, 39.5], [14.5, 39.5], [9.5, 43.5]] : nTray === 4 ? [[4.5, 39], [14.5, 39], [9.5, 43.2], [0, 43.2]] : [[4.5, 39], [14.5, 39], [9.5, 43.2], [0, 43.2], [19, 43.2]];
        spots.forEach(([x, y], k) => { cookieTop(L, x, y, 4.2, 1.9, C, seed + k * 13); K.commit(bg, L, ink); });
      }
      for (let k = 0; k < 3; k++) { const x = cx + jrx + 2 + Math.floor(K.hash(k, 5, seed) * 6), y = base - 1 + Math.floor(K.hash(k, 6, seed) * 3); put(bg, x, y, C.dough[2]); put(bg, x + 1, y, C.dough[1]); }

      // ---- Jar profile & mask ----
      const prof = jarK === 'Glass' ? (v => v < 0.06 ? mrx + 0.5 : v < 0.2 ? lerp(mrx + 0.5, jrx, ease((v - 0.06) / 0.14)) : v > 0.9 ? jrx - (v - 0.9) * 18 : jrx)
        : jarK === 'Biscuit Tin' ? (v => v < 0.06 ? mrx + 2 : jrx)
        : (v => v < 0.07 ? mrx + 0.5 : lerp(mrx + 0.5, jrx + 1, Math.sin(clamp((v - 0.07) / 0.93, 0, 1) * Math.PI * 0.82 + 0.2)) - (v > 0.94 ? (v - 0.94) * 30 : 0));
      const jarMask = new Uint8Array(n * n);
      for (let y = mouthY; y <= base; y++) { const r = prof((y + 0.5 - mouthY) / H); for (let x = Math.round(cx - r); x < Math.round(cx + r); x++) if (x >= 0 && x < n) jarMask[y * n + x] = 1; }
      const glassRim = mix(hx('#d6ecec'), key, 0.15), glassHi = hx('#fbfff6'), glassTint = hx('#a8d0d0'), glassDk = mix(hx('#24484c'), amb, 0.3);
      const CR = litRamp(pal('#5a4c40 #8e7c68 #bcaa90 #dccab0 #f2e6d0'), key, amb, 0.1, 0.15);
      const band = litRamp(pal('#28304e #3a4a7a #566aa4 #7a90c4'), key, amb);
      const TIN_R = litRamp(wallK === 'Rose' ? pal('#1c3a3a #2c625e #489488 #7cc6b6 #c0ece0') : pal('#4e1418 #8c2428 #c63e38 #ea7464 #f8bcb0'), key, amb);
      const BRASS_M = pal('#5a3e12 #986c20 #d4a038 #f6d878');
      const CAT_C = litRamp(pal('#5e4c40 #96806c #c8b49c #e6d8c4 #f8f0e4'), key, amb);

      // Stacked cookies inside Glass jar
      const stack = [];
      if (jarK === 'Glass') {
        const top0 = mouthY + (tall ? 8 : 6);
        for (let row = 0; ; row++) {
          const y = base - 3.5 - row * 3.8; if (y < top0) break;
          for (let k = 0; k < 2; k++) stack.push({ x: cx - 4.6 + k * 9.6 + (row % 2 ? 1.2 : -1) + (K.hash(row, k, seed) - 0.5) * 1.2, y: y + (K.hash(k, row, seed) - 0.5), ry: 1.7 + K.hash(row, k + 4, seed) * 0.8, s: seed + row * 7 + k });
        }
      }
      const stackTop = stack.length ? stack[stack.length - 1] : { x: cx, y: base - 6 };
      const stackBoard = { n, d: new Uint32Array(n * n) }, cells = () => { const o = []; for (let i = 0; i < n * n; i++) if (stackBoard.d[i]) o.push(i, stackBoard.d[i]); return o; };
      const LS = K.layer(n);
      stack.forEach((s, k) => { if (k < stack.length - 1) { cookieTop(LS, s.x, s.y, 4.6, s.ry, C, s.s); K.commit(stackBoard, LS, ink); } });
      const stackLess = cells();
      if (stack.length) { const s = stackTop; cookieTop(LS, s.x, s.y, 4.6, s.ry, C, s.s); K.commit(stackBoard, LS, ink); }
      const stackAll = cells();

      // Precompute solid jar stamp (for Crock / Biscuit Tin / Cat Jar) for fast < 0.3ms frames!
      const jarStamp = [];
      if (jarK !== 'Glass') {
        for (let y = mouthY; y <= base; y++) for (let x = 0; x < n; x++) {
          const i = y * n + x; if (!jarMask[i]) continue;
          const r = prof((y + 0.5 - mouthY) / H), u = (x + 0.5 - cx) / r, v = (y - mouthY) / H;
          let k = u < -0.45 ? 3 : u < 0.25 ? 2 : u < 0.7 ? 1 : 0;
          if (u > -0.62 && u < -0.5 && v > 0.22 && v < 0.85) k = 4;
          let col;
          if (jarK === 'Biscuit Tin') {
            const rib = ((x - cx + 64) % 3 === 0) ? Math.min(4, k + 1) : k;
            col = TIN_R[rib];
            if (Math.hypot((x - cx) * 0.75, y - (mouthY + H * 0.5)) < 4.5) col = BRASS_M[Math.hypot((x - cx) * 0.75, y - (mouthY + H * 0.5)) > 3.4 ? 1 : u < 0 ? 3 : 2];
            if (y <= mouthY + 1 || y >= base - 1) col = BRASS_M[u < 0 ? 3 : 1];
          } else if (jarK === 'Cat Jar') {
            col = CAT_C[k];
            if (v > 0.14 && v < 0.24) col = SL[k < 2 ? 1 : 2]; // red/blue collar
            if (Math.hypot(x - cx, y - (mouthY + H * 0.23)) < 1.8) col = BRASS_M[3]; // collar bell
            if (v > 0.4 && v < 0.52 && (Math.abs(x - (cx - 4)) < 1.2 || Math.abs(x - (cx + 4)) < 1.2)) col = ink; // painted eyes
            if (Math.abs(x - cx) < 1 && Math.abs(y - (mouthY + H * 0.52)) < 1) col = hx('#d47a7a'); // pink nose
          } else {
            col = CR[k];
            if (v > 0.38 && v < 0.6) {
              col = band[Math.max(0, k - 1)];
              if (Math.hypot(((x - cx + 64) % 6) - 2.5, y - (mouthY + H * 0.49)) < 1.6) col = CR[Math.min(4, k + 1)];
            }
            if (y <= mouthY + 1) col = CR[y === mouthY ? 4 : 1];
          }
          L.d[i] = col;
        }
        const jb = { n, d: new Uint32Array(n * n) };
        K.commit(jb, L, ink);
        for (let i = 0; i < n * n; i++) if (jb.d[i]) jarStamp.push(i, jb.d[i]);
      }

      // Lid sprite (knobbed glass, domed crock, flat brass tin, or cat-eared lid!)
      const lw = (jarK === 'Biscuit Tin' ? jrx : mrx) * 2 + 3, lh = jarK === 'Cat Jar' ? 9 : 7, lid = cspr(lw, lh);
      const LG = jarK === 'Glass' ? [glassDk, mix(glassTint, amb, 0.3), glassTint, glassRim, glassHi]
        : jarK === 'Biscuit Tin' ? [BRASS_M[0], BRASS_M[1], BRASS_M[2], BRASS_M[3], hx('#fff4c4')]
        : jarK === 'Cat Jar' ? CAT_C : CR;
      for (let r = 0; r < lh; r++) for (let q = 0; q < lw; q++) {
        const u = (q + 0.5 - lw / 2) / (lw / 2); let c = 0;
        if (jarK === 'Cat Jar') {
          const ear = (Math.abs(u + 0.52) < 0.24 && r < 4 && r >= Math.abs(u + 0.52) * 14) || (Math.abs(u - 0.52) < 0.24 && r < 4 && r >= Math.abs(u - 0.52) * 14);
          if (ear) c = (Math.abs(u + 0.52) < 0.1 || Math.abs(u - 0.52) < 0.1) && r > 1 ? hx('#d48a8a') : LG[u < 0 ? 3 : 2];
          else if (r >= 3 && r < 8) { const wv = Math.sqrt(Math.max(0, 1 - ((8 - r) / 5) ** 2)) * 0.94; if (Math.abs(u) <= wv) c = LG[u < -0.25 ? 4 : u > 0.45 ? 1 : 3]; }
          else if (r === 8) c = LG[u < -0.4 ? 3 : 1];
        } else if (jarK === 'Biscuit Tin') {
          if (r === 2 && Math.abs(u) < 0.28) c = LG[3];
          else if (r === 3 && Math.abs(u) < 0.2) c = LG[2];
          else if (r >= 4) c = LG[u < -0.3 ? 4 : u > 0.5 ? 1 : r === 4 ? 3 : 2];
        } else {
          if (r < 2) c = Math.abs(u) < 0.2 ? LG[u < 0 ? 4 : 2] : 0;
          else if (r === 2) c = Math.abs(u) < 0.32 ? LG[3] : 0;
          else if (r < 6) { const wv = Math.sqrt(Math.max(0, 1 - ((6 - r) / 3.6) ** 2)) * 0.92; c = Math.abs(u) <= wv ? (u < -0.3 && r < 5 ? LG[4] : u > 0.5 ? LG[1] : LG[r === 5 ? 2 : 3]) : 0; }
          else c = LG[u < -0.4 ? 3 : 1];
          if (jarK === 'Crock' && r === 4 && Math.abs(u) < 0.8) c = band[2];
        }
        lid.c[r * lw + q] = c;
      }
      const lidS = inked(lid, jarK === 'Glass' ? mix(glassDk, ink, 0.4) : ink);
      const lidY = mouthY - lidS.h + 2;

      function arm(hxp, hyp, clip0, clip1, holding) {
        const ax = Math.round(hxp), ay = Math.round(hyp);
        for (let y = Math.max(clip0, 0); y < Math.min(clip1, ay - 4); y++) {
          for (let x = ax - 4; x <= ax + 4; x++) {
            const r = ay - 5 - y, cuff = r < 2, st = (r >> 1) % 3 === 0;
            let c = cuff ? SL[3] : st ? SL[3] : SL[x < ax - 2 ? 2 : x > ax + 2 ? 0 : 1];
            if (cuff && x === ax + 4) c = mix(SL[3], amb, 0.35);
            else if (st && !cuff && x === ax + 4) c = mix(SL[3], SL[0], 0.5);
            put(L, x, y, c);
          }
        }
        const hand = ['.ssssss.', 'ssssssss', 'ssssssss', 'ssssssss', 'sfsfsfs.', '.s.s.s..'];
        for (let r = 0; r < hand.length; r++) for (let q = 0; q < 8; q++) {
          const ch = hand[r][q], y = ay - 4 + r, x = ax - 4 + q; if (ch === '.' || y < clip0 || y >= clip1) continue;
          if (holding && r >= 4) continue;
          put(L, x, y, ch === 'f' ? skin[1] : skin[q < 2 ? 3 : q > 5 ? 1 : 2]);
        }
        if (holding && ay + 2 < clip1) {
          K.ell(L, ax + 0.5, ay + 2, 4.3, 3.9, (x, y, nx, ny) => {
            const r = nx * nx + ny * ny, h = K.hash(x - ax, y - ay, seed + 5);
            if (C.style === 1 && r < 0.28) return C.bit[r < 0.09 ? 1 : 0];
            if (C.style === 2 && r < 0.58) return h < 0.14 ? hx('#f2c844') : C.bit[nx + ny < 0 ? 1 : 0];
            return r > 0.66 ? C.dough[nx + ny < 0 ? 2 : 1] : C.style === 0 && h < 0.13 ? C.bit[h < 0.07 ? 0 : 1] : C.dough[nx + ny < -0.3 ? 3 : 2];
          });
          for (const q of [1, 3, 5]) put(L, ax - 4 + q, ay - 1, skin[q === 5 ? 1 : 2]);
        }
        if (ay - 2 < clip1) { put(L, ax - 5, ay - 2, skin[2]); put(L, ax - 5, ay - 1, skin[1]); }
      }

      const PER = 12, lidPx = cx + (jarK === 'Biscuit Tin' ? jrx : mrx) + 1.5, lidPy = mouthY + 1;
      const steamCol = hx('#f4f0e8');
      return (t) => {
        handleJarInput(t, flip, cx, mouthY, C.dough[3], C.bit[0]);
        const c = ((t + open) % PER + PER) % PER;
        d.set(bg.d);
        let theta = dragTilt * 0.85, hand = null, holding = false;
        const mouthX = cx - 4, inY = Math.min(stackTop.y - 1, base - 6);
        const startled = pops.length && t - pops[pops.length - 1].t < 0.6;
        if (c >= 2.5 && c < 3.4) { const k = ease((c - 2.5) / 0.9); hand = [lerp(cx - 14, cx - mrx - 1, k), lerp(-8, mouthY - 3, k) - (startled ? 6 : 0)]; }
        else if (c >= 3.4 && c < 4.3) { theta = Math.max(theta, ease((c - 3.4) / 0.9) * 0.82); const lx = lidPx - Math.cos(theta) * (lw - 1), ly = lidPy - Math.sin(theta) * (lw - 1); hand = [lx + 1, ly - 3 - (startled ? 5 : 0)]; }
        else if (c >= 4.3 && c < 7.2) {
          theta = Math.max(theta, 0.82);
          const k1 = ease((c - 4.3) / 0.6), k2 = ease((c - 4.9) / 1), k3 = ease((c - 6.1) / 1.1);
          const sx0 = lidPx - Math.cos(0.82) * (lw - 1) + 1, sy0 = lidPy - Math.sin(0.82) * (lw - 1) - 3;
          let hxp = lerp(sx0, mouthX, k1), hyp = lerp(sy0, mouthY - 5, k1);
          hyp = lerp(hyp, inY, k2) - k3 * (inY + 12) - (startled ? 7 : 0);
          if (c > 5.9 && c < 6.2) hxp += Math.sin(c * 40) * 0.8;
          holding = c >= 6.05;
          hand = [hxp, hyp];
        }
        if (c >= 7.0 && c < 7.35) theta = Math.max(theta, 0.82 * (1 - ((c - 7) / 0.35) ** 2));
        let wob = 0, hop = 0;
        if (c >= 7.35) { const a = c - 7.35; wob = 0.16 * Math.exp(-a * 2.2) * Math.sin(a * 17); hop = Math.abs(Math.sin(a * 9)) * 1.6 * Math.exp(-a * 4); }
        for (const p of pops) { const a = t - p.t; if (a < 0 || a > 2.5) continue; hop += a < 0.35 ? Math.sin(a / 0.35 * Math.PI) * 6 : Math.abs(Math.sin((a - 0.35) * 10)) * 1.6 * Math.exp(-(a - 0.35) * 3.2); wob += a > 0.35 ? 0.16 * Math.exp(-(a - 0.35) * 2.4) * Math.sin((a - 0.35) * 16) : -0.14; }
        const rxOff = Math.round(dragRattle);
        const took = c >= 6.05;
        const st = took ? stackLess : stackAll;
        for (let k = 0; k < st.length; k += 2) { const idx = st[k] + rxOff; if (idx >= 0 && idx < n * n) d[idx] = st[k + 1]; }
        if (hand && hand[1] > mouthY - 2) { arm(hand[0], hand[1], mouthY - 1, n, holding); K.commit(g, L, ink); }
        if (jarK === 'Glass') {
          for (let y = mouthY; y <= base; y++) for (let x = 0; x < n; x++) {
            const sx = x - rxOff; if (sx < 0 || sx >= n) continue;
            const si = y * n + sx; if (!jarMask[si]) continue;
            const i = y * n + x;
            const r = prof((y + 0.5 - mouthY) / H), u = (sx + 0.5 - cx) / r;
            const e = !jarMask[si - 1] || !jarMask[si + 1] || y === base || !jarMask[si - n];
            let col;
            if (e) col = y === base || u > 0 ? glassRim : glassHi;
            else if (y <= mouthY + 1) col = mix(d[i], glassRim, 0.6);
            else if (u > -0.74 && u < -0.56 && y > mouthY + 4 && y < base - 3) col = glassHi;
            else if (u > -0.46 && u < -0.38 && y > mouthY + 6 && y < base - 8) col = mix(d[i], glassHi, 0.55);
            else if (y >= base - 2) col = mix(d[i], glassTint, 0.55);
            else if (u > 0.68) col = mix(d[i], glassDk, 0.3);
            else col = mix(d[i], glassTint, 0.18);
            d[i] = col;
          }
          for (let x = cx - mrx; x < cx + mrx; x++) put(g, x + rxOff, mouthY - 1, mix(d[(mouthY - 1) * n + clamp(x + rxOff, 0, n - 1)], glassRim, 0.7));
          for (let x = cx - mrx - 2; x <= cx + mrx + 1; x++) shadowAt(g, x + 2 + rxOff, base + 1, amb, 0.25);
        } else {
          for (let k = 0; k < jarStamp.length; k += 2) { const idx = jarStamp[k] + rxOff; if (idx >= 0 && idx < n * n) d[idx] = jarStamp[k + 1]; }
        }
        if (theta > 0.01) drawRot(g, lidS, lidPx + 1 + rxOff, lidPy, lidS.w - 1, lidS.h - 2, theta);
        else drawRot(g, lidS, cx + 0.5 + rxOff, lidY + lidS.h / 2 - hop, lidS.w / 2, lidS.h / 2, wob);

        // ---- Extra Ribbon visual diversity trait around jar neck!
        if (ribK !== 'None') {
          const ry = mouthY + 3, rw = Math.round(prof(3 / H));
          for (let x = cx - rw + 1; x <= cx + rw - 1; x++) {
            const cR = ribK === 'Red Bow' ? hx('#d82e38')
              : ribK === 'Gold Twine' ? ((x & 1) ? hx('#ffe468') : hx('#c88e20'))
              : ribK === 'Blue Gingham' ? ((x & 1) ? hx('#3a6ec4') : hx('#f0ece2'))
              : ((x % 3 === 0) ? hx('#fff4dc') : hx('#3aa892'));
            put(g, x + rxOff, ry, cR); put(g, x + rxOff, ry + 1, mix(cR, ink, 0.25));
          }
          const bx2 = cx + rxOff;
          if (ribK === 'Gold Twine') {
            rect(g, bx2 - 1, ry + 2, 3, 2, hx('#f4c438')); put(g, bx2, ry + 2, hx('#fff8c4'));
          } else {
            const bc = ribK === 'Red Bow' ? hx('#e84048') : ribK === 'Blue Gingham' ? hx('#4c84dc') : hx('#48be9e');
            rect(g, bx2 - 3, ry - 1, 2, 2, bc); rect(g, bx2 + 2, ry - 1, 2, 2, bc);
            put(g, bx2, ry, hx('#fff4dc'));
            put(g, bx2 - 1, ry + 2, bc); put(g, bx2 - 2, ry + 3, bc);
            put(g, bx2 + 1, ry + 2, bc); put(g, bx2 + 2, ry + 3, bc);
          }
        }

        if (hand) { arm(hand[0], hand[1], 0, mouthY - 1, holding); K.commit(g, L, ink); }
        for (let k = 0; k < 2; k++) {
          const t0 = 6.75 + k * 0.25, a = c - t0; if (a < 0) continue;
          const x0 = mouthX + 4 + k * 2, y0 = mouthY - 8, x = x0 + Math.min(a, 0.7) * 10 * (k ? 1.2 : 0.8), y = Math.min(base + 1 + k, y0 + 60 * a * a);
          if (x < cx + jrx && y > mouthY - 2 && y < base) continue;
          put(g, Math.round(x), Math.round(y), C.dough[2]); put(g, Math.round(x) + 1, Math.round(y), C.dough[1]);
        }
        steam(g, t, { x0: steamX0, x1: steamX1, y0: steamY0, rise: 4.2, life: 3.2, rate: 2.4, a: 0.42, col: steamCol, seed, grow: 3 });
        drawTossed(t);

        // ---- Rare Find visual art (Cookie Jar)
        if (rf.tier === 1) {
          // Rare · Golden Cookie: dazzling 24k gold-glazed star cookie on the front counter with twinkling glints!
          const gx = Math.max(4, cx - jrx - 5), gy = base + 1;
          K.ell(L, gx, gy, 3.8, 2.0, (x, y, nx, ny) => (nx + ny < -0.2 ? hx('#fff498') : hx('#e6ae24')));
          put(L, gx, gy - 1, hx('#fffbe6')); put(L, gx - 1, gy, hx('#ffd84a')); put(L, gx + 1, gy, hx('#ffd84a'));
          K.commit(g, L, ink);
          if (((t * 5) | 0) % 2 === 0) spark(g, gx, gy - 3, hx('#fffbe0'), 0.9);
          spark(g, cx - 3 + Math.round(Math.sin(t * 3) * 3), mouthY + 6, hx('#ffe468'), 0.65);
        } else if (rf.tier === 2) {
          // Secret · Crumb Mouse: mischievous brown mouse beside the jar clutching a giant choc-chip cookie crumb!
          const mx = clamp(cx + jrx + 4, 4, n - 5), my = base + 1, hop = (Math.floor(t * 5) & 1) ? 1 : 0;
          K.ell(L, mx, my, 2.4, 2.0, hx('#7a543a'));
          K.ell(L, mx - 1.8, my - 1.2, 1.8, 1.6, hx('#986c4c'));
          put(L, mx - 3, my - 3, hx('#e6a2ac')); put(L, mx - 1, my - 3, hx('#e6a2ac'));
          put(L, mx - 2, my - 1, ink);
          // Huge golden cookie crumb in its tiny paws!
          rect(L, mx - 5, my - 1 - hop, 3, 2, hx('#e8ba6c')); put(L, mx - 4, my - hop, hx('#2e1810'));
          K.commit(g, L, ink);
        }
        if (flip) mirror(g);
      };
    },
  });

  // =========================================================================================================
  // 3. PIE COOLING
  // =========================================================================================================
  const FILLINGS = {
    Cherry: pal('#3a0610 #6e0e1e #a8202c #e2504e #ff9c8a'),
    Blueberry: pal('#120e2e #241c56 #3a3088 #5e56b4 #a8a4e4'),
    Apple: pal('#5a3a10 #8e6218 #c09230 #e2c060 #f8e8a8'),
    Peach: pal('#5a1e0c #9a3c14 #d4682a #f49a4a #ffd09a'),
    Meringue: pal('#7c6448 #b89c78 #e4d4be #f6eee2 #fffcf6'),
  };
  const PIE_CRUST = pal('#4a2410 #7e4418 #b8782e #e2aa52 #fcdc8c');
  const PIE_WALLS = { Render: pal('#4e3e2c #6e5a40 #8e7656 #ac946e #c4ac84'), Brick: pal('#3a1e18 #5a2e22 #7a4030 #985440 #b07052'), Stone: pal('#3a3632 #57514a #746c62 #928a7c #aca496'), Boards: pal('#22323a #34505a #4a6c76 #648a92 #84a8ac') };
  const PIE_FRAMES = { Green: pal('#142a26 #22502e #3c7640 #66a05a'), Cream: pal('#4e4638 #7e745e #a49a82 #c0b498'), Blue: pal('#16243e #24406a #3e5e94 #6486ba'), Red: pal('#3e1012 #6a1c1e #9a2e2a #c45444') };
  const PIE_LIGHTS = {
    Afternoon: { key: hx('#ffd88e'), amb: hx('#2c3046'), inside: pal('#121a24 #1c2030 #2a2840 #3a3052') },
    Noon: { key: hx('#fff6dc'), amb: hx('#2a3448'), inside: pal('#141824 #1c2232 #262e42 #323c54') },
    'Golden Dusk': { key: hx('#ffaa62'), amb: hx('#2e2440'), inside: pal('#181220 #22182c #30223a #40304c') },
    Autumn: { key: hx('#ffc06e'), amb: hx('#322638'), inside: pal('#161420 #221c2c #30283c #42364e') },
    'Starry Night': { key: hx('#9ab8ec'), amb: hx('#12162c'), inside: pal('#442414 #723c1c #aa6028 #e09242') },
  };
  const CATS = {
    'Ginger Cat': pal('#4a200c #8a4418 #c4702e #e8a060 #f6d4a8'),
    'Tuxedo Cat': pal('#121422 #1e2234 #2e344c #d4dce6 #f6f8fc'),
    'Tabby Cat': pal('#2e2216 #54402a #7e6444 #a68a62 #d0bc98'),
  };

  add({
    name: 'Pie Cooling', countTraits: ["Pie","Sky Visitor","Rare Find"], seed: 0, sizes: [50], fps: 12,
    interactive: 'Tap for a gust of wind & lure the visitor; hold & drag to steer the breeze & aroma.',
    recipe: 'A warm fruit or meringue pie cooling on an open cottage window sill — casement, arched, shuttered or gable eave — steam curling in the breeze, curtains billowing, and a cat, robin or squirrel sneaking up to sniff. Tap for a gust and to lure the visitor; hold and drag to steer the breeze.',
    make(R, U, g) {
      const { n, d } = g;
      const leg = legOf(g, 'Pie Cooling', ['Starlight Lattice', 'Thermal Gantry', 'Autumn Witch']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');

      const L = K.layer(n), L2 = K.layer(n);
      const gusts = [], petals = [];
      let pSeq = 0, dragWind = 0, lureUntil = -9;
      const handlePieInput = (t, flip, pCols) => {
        for (const tp of g.input.taps()) {
          const tx = Math.round((flip ? 1 - tp.x : tp.x) * n), ty = Math.round(tp.y * n);
          gusts.push(t);
          lureUntil = t + 3.2;
          for (let j = 0; j < 7; j++) {
            petals.push({ x: tx + (K.hash(pSeq, j, 53) - 0.5) * 6, y: ty + (K.hash(pSeq, j + 9, 53) - 0.5) * 6, vx: 6 + K.hash(pSeq, j + 17, 53) * 12, vy: -4 + K.hash(pSeq, j + 23, 53) * 8, t, life: 1.8, col: pCols[j % pCols.length] });
          }
          pSeq++;
        }
        while (gusts.length > 4) gusts.shift();
        if (g.input.down && g.input.inside) {
          const mx = flip ? 1 - g.input.x : g.input.x, my = g.input.y;
          dragWind = lerp(dragWind, (mx - 0.5) * 3.4, 0.28);
          lureUntil = Math.max(lureUntil, t + 1.5);
          petals.push({ x: mx * n, y: my * n, vx: dragWind * 7 + (K.hash(pSeq, 1, 61) - 0.5) * 4, vy: -3 + K.hash(pSeq, 2, 61) * 5, t, life: 1.3, col: pCols[pSeq % pCols.length] });
          pSeq++;
        } else dragWind *= 0.85;
        while (petals.length > 36) petals.shift();
      };
      const drawPetals = (t) => {
        for (const p of petals) {
          const a = t - p.t; if (a < 0 || a > p.life) continue;
          const x = Math.round(p.x + p.vx * a), y = Math.round(p.y + p.vy * a + Math.sin(a * 6 + p.x) * 1.4);
          put(g, x, y, p.col);
          if (a < p.life * 0.65) lightAt(g, x + 1, y, p.col, 0.6);
        }
      };

      // ==================== LEGENDARY BRANCHES (Pie Cooling) ====================
      if (leg) {
        const LR = leg.R;
        for (let i = 0; i < 6; i++) LR();
        const lseed = LR.int(1, 999);
        // --- LEGENDARY 0: STARLIGHT LATTICE (Astral/Space: Starlight Constellation Rift) ---
        if (leg.id === 0) {
          const riftK = wpick(LR, [['Ringed Planet', 3], ['Spiral Galaxy', 3], ['Eclipse Halo', 3]]);
          const aurK = wpick(LR, [['Borealis Teal', 3], ['Nebula Magenta', 3], ['Solar Corona', 3]]);
          const conK = wpick(LR, [['Star Cat', 3], ['Star Owl', 3], ['Star Fox', 3]]);
          T(g, 'Aurora', aurK); T(g, 'Rift', riftK); T(g, 'Constellation', conK);
          const AUR = aurK === 'Nebula Magenta' ? pal('#280c42 #681c88 #c648dc #f4a4ff #fff0ff')
            : aurK === 'Solar Corona' ? pal('#321210 #7e301e #df7c2e #ffd26c #fff8d4')
            : pal('#08243a #145e78 #32b4bc #88f4e8 #e8fffa');
          const STR = aurK === 'Solar Corona' ? pal('#5a88c4 #9ad2ff #eef8ff')
            : aurK === 'Nebula Magenta' ? pal('#48a4c8 #8ef0ff #f0ffff')
            : pal('#c49034 #ffda78 #fff8dc');
          const SPC = pal('#050718 #090e28 #101840 #1a2458');
          const ink = hx('#06081a');
          const bg = { n, d: new Uint32Array(n * n) };

          // Deep cosmic space + sweeping diagonal cosmic aurora veil
          for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
            const wave = 15 + Math.sin(x * 0.12 + lseed) * 4.5 + Math.cos(x * 0.06) * 2.5;
            const dist = Math.abs(y - wave);
            const band = Math.sin(x * 0.14 + y * 0.09 + lseed);
            let c = SPC[y < 14 ? 0 : y < 28 ? 1 : 2];
            if (dist < 4.5 && y < 33) c = AUR[dist < 1.8 && band > 0 ? 3 : dist < 3.0 ? 2 : 1];
            else if (dist < 8.0 && band > 0.2 && y < 33) c = mix(c, AUR[1], 0.5);
            bg.d[y * n + x] = c;
          }
          // Celestial Rift focal object in upper space
          if (riftK === 'Ringed Planet') {
            for (let a = Math.PI; a < TAU; a += 0.06) put(bg, Math.round(15 + Math.cos(a) * 11), Math.round(12 + Math.sin(a) * 3.2 - Math.cos(a) * 2.5), STR[1]);
            K.ell(bg, 15, 12, 5.8, 5.8, (x, y, nx, ny) => {
              const band = Math.sin(ny * 7 + nx * 2) > 0.25 ? 1 : 0;
              return AUR[clamp((nx < -0.1 ? 3 : nx < 0.35 ? 2 : 1) + band, 0, 4)];
            });
            for (let a = 0; a < Math.PI; a += 0.05) put(bg, Math.round(15 + Math.cos(a) * 11), Math.round(12 + Math.sin(a) * 3.2 - Math.cos(a) * 2.5), STR[2]);
          } else if (riftK === 'Eclipse Halo') {
            K.glow(bg, 15, 13, 14, AUR[3], 4, 0.3);
            ring(bg, 15, 13, 6.6, 6.6, STR[2], 0.07);
            K.ell(bg, 15, 13, 5.8, 5.8, SPC[0]);
            spark(bg, 10, 9, STR[2], 0.95);
          } else {
            K.glow(bg, 15, 12, 12, AUR[2], 3, 0.26);
            for (let arm = 0; arm < 2; arm++) {
              for (let r = 1; r < 10.5; r += 0.45) {
                const a = r * 0.58 + arm * Math.PI;
                put(bg, Math.round(15 + Math.cos(a) * r), Math.round(12 + Math.sin(a) * r * 0.55), r < 3.5 ? STR[2] : AUR[r < 6.5 ? 3 : 2]);
              }
            }
            spark(bg, 15, 12, STR[2], 0.95);
          }

          // Star-connected constellation window arch framing the rift
          const archNodes = [[6, 33], [6, 17], [11, 8], [18, 4], [25, 3], [32, 4], [39, 8], [44, 17], [44, 33]];
          for (let i = 0; i < archNodes.length - 1; i++) {
            line(bg, archNodes[i][0], archNodes[i][1], archNodes[i + 1][0], archNodes[i + 1][1], STR[0]);
          }
          for (const [nx, ny] of archNodes) spark(bg, nx, ny, STR[2], 0.85);

          // Floating obsidian-and-starlight observatory sill (y=34..39)
          for (let y = 34; y <= 39; y++) for (let x = 4; x <= 45; x++) {
            const rim = y === 34 || x === 4 || x === 45;
            bg.d[y * n + x] = rim ? STR[1] : y === 39 ? SPC[0] : (x % 7 === 0 ? SPC[3] : SPC[2]);
          }
          line(bg, 8, 44, 19, 46, AUR[1]); line(bg, 19, 46, 33, 44, AUR[1]); line(bg, 33, 44, 42, 46, AUR[1]);
          for (const [sx, sy] of [[8, 44], [19, 46], [33, 44], [42, 46]]) spark(bg, sx, sy, STR[1], 0.75);

          // Precompute Constellation Lattice Pie (dark-space nebula core + glowing star-connected lattice crust!)
          const pcx = 24, pcy = 31;
          K.glow(bg, pcx, pcy - 2, 16, AUR[2], 3, 0.24);
          K.ell(L, pcx, pcy + 2.4, 12.2, 4.8, (x, y, nx, ny) => SPC[nx < 0 ? 3 : 2]);
          K.ell(L, pcx, pcy, 12, 4.8, (x, y, nx, ny) => {
            const r2 = nx * nx + ny * ny;
            if (r2 > 0.72) return STR[nx < 0 ? 2 : 1];
            const d1 = (x + y * 2) % 6, d2 = (x - y * 2 + 120) % 6;
            if (d1 === 0 && d2 === 0) return STR[2];
            if (d1 === 0 || d2 === 0) return STR[1];
            return AUR[r2 < 0.24 ? 3 : r2 < 0.55 ? 2 : 1];
          });
          const pieB = { n, d: new Uint32Array(n * n) }; K.commit(pieB, L, ink);
          const pieSt = []; for (let i = 0; i < n * n; i++) if (pieB.d[i]) pieSt.push(i, pieB.d[i]);

          const stars = [];
          for (let k = 0; k < 24; k++) stars.push({ x: LR.int(2, 47), y: LR.int(2, 32), ph: LR.range(0, TAU), hi: k < 7 });
          const visOff = LR.pick([2.8, 3.6, 4.4]);
          return (t) => {
            handlePieInput(t, false, [STR[2], AUR[3], AUR[4]]);
            d.set(bg.d);
            let wind = 0.45 * Math.sin(t * 0.9) + dragWind;
            for (const gt of gusts) { const a = t - gt; if (a >= 0 && a < 2.2) wind += (1 - a / 2.2) * 1.8; }

            // Smooth continuous shimmering aurora ribbon crest (no comb gaps!)
            for (let x = 22; x <= 43; x++) {
              const ay = Math.round(14 + Math.sin(x * 0.16 + t * 1.6 + wind * 0.7) * 3.0);
              lightAt(g, x, ay, AUR[4], 0.48);
              lightAt(g, x, ay + 1, AUR[3], 0.36);
              lightAt(g, x, ay + 2, AUR[2], 0.24);
            }
            // Twinkling background starfield
            for (const st of stars) {
              const tw = 0.5 + 0.5 * Math.sin(t * 2.8 + st.ph);
              if (st.hi && tw > 0.65) spark(g, st.x, st.y, STR[2], 0.85);
              else lightAt(g, st.x, st.y, STR[1], 0.35 + tw * 0.5);
            }
            // Pie stamp
            for (let k = 0; k < pieSt.length; k += 2) d[pieSt[k]] = pieSt[k + 1];

            // Rising starlight & aurora steam ribbons curling into the rift
            for (let s = -1; s <= 1; s++) {
              for (let j = 0; j < 13; j++) {
                const sy = 25 - j;
                const sx = Math.round(pcx + s * 5 + Math.sin(j * 0.48 - t * 2.4 + s) * 2.0 + wind * j * 0.22);
                if (sy > 5) {
                  lightAt(g, sx, sy, j % 4 === 0 ? STR[2] : AUR[3], 0.72 * (1 - j / 15));
                  if (j % 4 === 0) spark(g, sx, sy, STR[2], 0.75);
                }
              }
            }
            // Luminous star-connected constellation visitor rising on right sill
            const lured = t < lureUntil, c = ((t + visOff) % 10);
            const up = lured ? 1 : c > 1.8 && c < 8.5 ? Math.min(1, (c - 1.8) / 0.8, (8.5 - c) / 0.8) : 0;
            if (up > 0.05) {
              const fx = 38, fy = Math.round(37 - up * 7);
              const pts = conK === 'Star Owl'
                ? [[fx - 3, fy - 3], [fx, fy - 4], [fx + 3, fy - 3], [fx + 4, fy + 1], [fx, fy + 3], [fx - 4, fy + 1]]
                : conK === 'Star Fox'
                ? [[fx - 4, fy - 5], [fx - 1, fy - 2], [fx + 1, fy - 2], [fx + 4, fy - 5], [fx + 3, fy + 1], [fx, fy + 3], [fx - 3, fy + 1]]
                : [[fx - 3, fy - 4], [fx - 2, fy - 1], [fx + 2, fy - 1], [fx + 3, fy - 4], [fx + 4, fy + 1], [fx, fy + 3], [fx - 4, fy + 1]];
              K.ell(g, fx, fy, 4.2, 3.4, (x, y, nx, ny) => mix(d[y * n + x], AUR[1], 0.58));
              for (let i = 0; i < pts.length; i++) {
                const a = pts[i], b = pts[(i + 1) % pts.length];
                line(g, a[0], a[1], b[0], b[1], STR[1]);
              }
              for (const [px, py] of pts) spark(g, px, py, STR[2], 0.88);
              put(g, fx - 1, fy, AUR[4]); put(g, fx + 1, fy, AUR[4]);
            }
            drawPetals(t);
          };
        }

        // --- LEGENDARY 1: THERMAL GANTRY (Futuristic: Mecha Hangar Gantry) ---
        if (leg.id === 1) {
          const unitK = wpick(LR, [['Mecha Cat', 3], ['Scout Drone', 3], ['Servo Claw', 3]]);
          const ventK = wpick(LR, [['Plasma Cyan', 3], ['Reactor Amber', 3], ['Ion Crimson', 3]]);
          const hullK = wpick(LR, [['Gunmetal Steel', 3], ['Titanium White', 3], ['Hazard Olive', 3]]);
          T(g, 'Hull', hullK); T(g, 'Vent', ventK); T(g, 'Unit', unitK);
          const HULL = hullK === 'Titanium White' ? pal('#182030 #34425a #687a94 #a8bad2 #e8f2fc')
            : hullK === 'Hazard Olive' ? pal('#121a16 #243228 #3e5242 #6a826a #a8c0a2')
            : pal('#0e1420 #1e283c #384864 #6e82a2 #c4d6ee');
          const VNT = ventK === 'Reactor Amber' ? pal('#4e1c08 #b44e12 #ffa62c #fff2a8')
            : ventK === 'Ion Crimson' ? pal('#460c1a #a41c38 #ff5268 #ffd8de')
            : pal('#083048 #1888b8 #56ecff #e8ffff');
          const BCN = pal('#582008 #c45410 #ffaa24 #fff2a0');
          const ink = hx('#0c101c');
          const bg = { n, d: new Uint32Array(n * n) };

          // Industrial steel hangar bay + recessed viewport + flanking plasma cooling vents (clean dark focal frame around pie)
          for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
            const inBay = x >= 8 && x <= 41 && y >= 6 && y <= 32;
            if (inBay) {
              const ventCol = (x >= 10 && x <= 13) || (x >= 36 && x <= 39);
              const ventFrame = ((x === 9 || x === 14 || x === 35 || x === 40) && y >= 10 && y <= 25);
              const louver = ventCol && y >= 11 && y <= 24 && (y % 3 !== 0);
              bg.d[y * n + x] = louver ? VNT[(y % 3 === 1) ? 2 : 1] : ventFrame ? HULL[2] : HULL[y < 14 ? 0 : 1];
            } else if (y >= 33 && y <= 36 && x >= 5 && x <= 44) {
              const slot = (x % 3 === 0) && y >= 34 && y <= 35;
              bg.d[y * n + x] = slot ? VNT[2] : y === 33 ? HULL[4] : HULL[2];
            } else if (y >= 37 && y <= 39 && x >= 5 && x <= 44) {
              const haz = (((x + y) >> 2) & 1);
              bg.d[y * n + x] = haz ? BCN[2] : HULL[0];
            } else {
              const seam = x === 7 || x === 42 || y === 5 || y === 40 || (y > 40 && x % 10 === 0);
              const bevel = x === 8 || y === 6 || y === 41;
              bg.d[y * n + x] = seam ? HULL[0] : bevel ? HULL[3] : HULL[y < 6 ? 2 : 1];
            }
          }
          for (let x = 9; x <= 40; x += 8) { line(bg, x, 6, x + 4, 10, HULL[2]); line(bg, x + 4, 10, x + 8, 6, HULL[2]); }
          for (const bx of [4, 45]) {
            rect(bg, bx - 2, 12, 5, 6, HULL[3]);
            rect(bg, bx - 1, 13, 3, 4, BCN[1]);
          }
          K.glow(bg, 12, 18, 9, VNT[1], 2, 0.22);
          K.glow(bg, 37, 18, 9, VNT[1], 2, 0.22);
          K.glow(bg, 24, 34, 15, VNT[2], 3, 0.24);

          // Precompute Thermal-Core Pie in chamfered titanium pan
          const pcx = 24, pcy = 30;
          K.ell(L, pcx, pcy + 2.6, 12.2, 4.6, (x, y, nx, ny) => HULL[nx < -0.2 ? 4 : nx < 0.4 ? 3 : 1]);
          K.ell(L, pcx, pcy, 11.8, 4.6, (x, y, nx, ny) => {
            const r2 = nx * nx + ny * ny;
            if (r2 > 0.72) return PIE_CRUST[nx < 0 ? 4 : 3];
            const d1 = (x + y * 2) % 6, d2 = (x - y * 2 + 120) % 6;
            if (d1 < 2 || d2 < 2) return PIE_CRUST[d1 === 0 || d2 === 0 ? 4 : 3];
            return VNT[r2 < 0.22 ? 3 : 2];
          });
          const pieB = { n, d: new Uint32Array(n * n) }; K.commit(pieB, L, ink);
          const pieSt = []; for (let i = 0; i < n * n; i++) if (pieB.d[i]) pieSt.push(i, pieB.d[i]);

          const unitOff = LR.pick([2.8, 3.8, 4.8]);
          return (t) => {
            handlePieInput(t, false, [VNT[3], BCN[2], HULL[4]]);
            d.set(bg.d);
            let wind = 0.4 * Math.sin(t * 1.1) + dragWind;
            let alert = 0;
            for (const gt of gusts) { const a = t - gt; if (a >= 0 && a < 2.2) { wind += (1 - a / 2.2) * 1.8; alert = Math.max(alert, 1 - a / 2.2); } }

            for (let b = 0; b < 2; b++) {
              const bx = b ? 45 : 4;
              const ph = Math.max(alert, 0.5 + 0.5 * Math.sin(t * 4.5 + b * Math.PI));
              if (ph > 0.35) {
                rect(g, bx - 1, 13, 3, 4, BCN[ph > 0.75 ? 3 : 2]);
                spark(g, bx, 15, BCN[3], ph * 0.85);
                lightAt(g, bx + (b ? -3 : 3), 15, BCN[2], ph * 0.55);
              }
            }

            // Crisp HUD telemetry bars & status indicators in upper bay
            for (let i = 0; i < 4; i++) {
              const bh = 2 + Math.round((0.5 + 0.5 * Math.sin(t * 3.2 + i * 1.3 + alert * 4)) * 4);
              for (let j = 0; j < bh; j++) put(g, 19 + i * 2, 14 - j, j > 3 ? BCN[2] : VNT[2]);
            }
            const tk = (Math.floor(t * 3) & 1) ? VNT[3] : VNT[2];
            put(g, 10, 25, tk); put(g, 11, 25, tk); put(g, 10, 26, tk);
            put(g, 38, 25, tk); put(g, 37, 25, tk); put(g, 38, 26, tk);

            for (let k = 0; k < pieSt.length; k += 2) d[pieSt[k]] = pieSt[k + 1];
            steam(g, t, { x0: pcx - 7, x1: pcx + 7, y0: pcy - 2, rise: 5.0, life: 2.6, rate: 3.0, a: 0.52, col: VNT[3], seed: lseed, grow: 2.8, drift: wind });

            const lured = t < lureUntil, c = ((t + unitOff) % 10);
            const up = lured ? 1 : c > 1.8 && c < 8.6 ? Math.min(1, (c - 1.8) / 0.8, (8.6 - c) / 0.8) : 0;
            if (up > 0.05) {
              const ux = 38, uy = Math.round(38 - up * 10) + Math.round(Math.sin(t * 5) * 0.6);
              if (unitK === 'Scout Drone') {
                K.ell(L, ux, uy, 4.0, 3.2, (x, y, nx, ny) => HULL[nx < -0.1 ? 4 : ny < 0 ? 3 : 2]);
                rect(L, ux - 3, uy - 1, 5, 2, VNT[3]);
                put(L, ux, uy - 4, BCN[2]);
                put(L, ux - 2, uy + 3, VNT[2]); put(L, ux + 2, uy + 3, VNT[2]);
              } else if (unitK === 'Servo Claw') {
                line(L, 44, 44, ux + 2, uy + 2, HULL[3]); line(L, 45, 44, ux + 3, uy + 2, HULL[2]);
                rect(L, ux - 2, uy - 1, 5, 4, HULL[4]);
                line(L, ux - 2, uy, ux - 5, uy - 2, BCN[2]); line(L, ux - 2, uy + 2, ux - 5, uy + 3, BCN[2]);
                put(L, ux, uy, VNT[3]);
              } else {
                K.ell(L, ux, uy, 4.0, 3.4, (x, y, nx, ny) => HULL[nx < -0.1 ? 4 : ny < 0 ? 3 : 2]);
                put(L, ux - 3, uy - 4, HULL[4]); put(L, ux - 2, uy - 3, HULL[3]);
                put(L, ux + 3, uy - 4, HULL[4]); put(L, ux + 2, uy - 3, HULL[3]);
                rect(L, ux - 3, uy - 1, 6, 2, VNT[3]);
                put(L, ux, uy + 1, BCN[2]);
              }
              K.commit(g, L, ink);
              if (up > 0.75) {
                const scanX = pcx - 4 + Math.round((Math.sin(t * 4) * 0.5 + 0.5) * 9);
                line(g, ux - 3, uy, scanX, pcy, VNT[2]);
                spark(g, scanX, pcy, VNT[3], 0.9);
              }
            }
            drawPetals(t);
          };
        }

        // --- LEGENDARY 2: AUTUMN WITCH ---
        const brewK = wpick(LR, [['Elderberry Violet', 4], ['Pumpkin Gold', 3], ['Moonmint Cyan', 3]]);
        const famK = wpick(LR, [['Black Cat', 4], ['Barn Owl', 3], ['Toad', 3]]);
        const skyK = wpick(LR, [['Harvest Moon', 4], ['Blood Moon', 3], ['Meteor Night', 3]]);
        T(g, 'Brew', brewK); T(g, 'Familiar', famK); T(g, 'Sky', skyK);
        const BRW = brewK === 'Pumpkin Gold' ? pal('#4c1c08 #943c12 #df7822 #ffc052 #fff4b4')
          : brewK === 'Moonmint Cyan' ? pal('#0c343e #186470 #32a4ad #74e0e0 #d8fcf8')
          : pal('#280c42 #581c84 #9a40cc #d88cf4 #fae4ff');
        const SKY = skyK === 'Blood Moon' ? pal('#1c0c1a #341226 #581c30 #cc3c44 #ffa498')
          : skyK === 'Meteor Night' ? pal('#0a1026 #121e42 #1e3264 #86c2f4 #eef8ff')
          : pal('#10122a #1c1e42 #2c2e5e #e6a844 #ffea9c');
        const TIMB = pal('#1a1420 #2c2232 #443448 #624c62');
        const MOSS = pal('#14241e #203c2e #345c42');
        const ink = hx('#0e0c18');
        const bg = { n, d: new Uint32Array(n * n) };
        // Crooked cottage timber wall & starry/moonlit window opening
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          const inW = x >= 8 && x <= 41 && y >= 4 && y <= 33;
          if (inW) {
            let c = SKY[y < 14 ? 0 : y < 24 ? 1 : 2];
            if (skyK !== 'Meteor Night') {
              const md = Math.hypot(x - 19, y - 14);
              if (md < 7.5) c = SKY[md < 5 ? 4 : 3];
              else if (md < 11) c = mix(c, SKY[3], 0.22);
            }
            if (K.hash(x, y, lseed + 19) < 0.03) c = SKY[4];
            bg.d[y * n + x] = c;
          } else if (y >= 34 && y <= 39 && x >= 4 && x <= 45) {
            bg.d[y * n + x] = y === 34 ? TIMB[3] : y === 39 ? TIMB[0] : TIMB[2];
          } else {
            const plank = y % 5 === 0 || (x === 7 || x === 42);
            bg.d[y * n + x] = plank ? TIMB[0] : TIMB[1];
          }
        }
        // Crooked mossy vines draping top of window + tiny glowing pumpkin & vial on left sill
        for (let k = 0; k < 6; k++) {
          const vx = 9 + k * 6;
          for (let j = 0; j < 4 + (k % 3) * 2; j++) put(bg, vx + Math.round(Math.sin(j + k)), 4 + j, MOSS[(j & 1) ? 2 : 1]);
        }
        // Mini glowing jack-o'-lantern on left sill
        K.ell(L, 9, 32, 3.6, 3.0, (x, y, nx, ny) => hx(nx < -0.2 ? '#e87e24' : nx < 0.4 ? '#b85014' : '#782c0e'));
        put(L, 9, 28, MOSS[2]); put(L, 8, 31, hx('#ffe684')); put(L, 10, 31, hx('#ffe684')); put(L, 9, 33, hx('#ffc44a'));
        K.commit(bg, L, ink);
        // Enchanted glowing pie on sill (bold golden lattice with glowing arcane filling)
        const pcx = 24, pcy = 31;
        K.glow(bg, pcx, pcy - 2, 19, BRW[2], 4, 0.30);
        K.ell(L, pcx, pcy + 2.4, 12.2, 4.8, (x, y, nx, ny) => TIMB[nx < 0 ? 3 : 1]);
        K.ell(L, pcx, pcy, 12, 4.8, (x, y, nx, ny) => {
          const r2 = nx * nx + ny * ny;
          if (r2 > 0.68) return PIE_CRUST[nx < 0 ? 3 : 2];
          const d1 = (x + y * 2) % 6, d2 = (x - y * 2 + 120) % 6;
          return (d1 < 2 || d2 < 2) ? PIE_CRUST[d1 === 0 || d2 === 0 ? 3 : 2] : BRW[r2 < 0.25 ? 4 : 3];
        });
        const pieB = { n, d: new Uint32Array(n * n) }; K.commit(pieB, L, ink);
        const pieSt = []; for (let i = 0; i < n * n; i++) if (pieB.d[i]) pieSt.push(i, pieB.d[i]);
        const famOff = LR.pick([5.0, 6.2, 7.2]);

        return (t) => {
          handlePieInput(t, false, [BRW[4], BRW[3], SKY[4]]);
          d.set(bg.d);
          // Shooting meteor for Meteor Night
          if (skyK === 'Meteor Night') {
            const mt = (t * 0.45) % 1, mx = lerp(10, 40, mt), my = lerp(6, 22, mt);
            for (let j = 0; j < 8; j++) lightAt(g, mx - j * 1.1, my - j * 0.55, SKY[4], (1 - j / 8) * 0.85);
          }
          for (let k = 0; k < pieSt.length; k += 2) d[pieSt[k]] = pieSt[k + 1];
          // Swirling magical arcane smoke & floating glowing sparks
          let wind = 0.4 * Math.sin(t * 0.9) + dragWind;
          for (const gt of gusts) { const a = t - gt; if (a >= 0 && a < 2.2) wind += (1 - a / 2.2) * 1.5; }
          steam(g, t, { x0: pcx - 7, x1: pcx + 7, y0: pcy - 2, rise: 4.5, life: 3.0, rate: 2.8, a: 0.52, col: BRW[3], seed: lseed, grow: 3.0, drift: wind });
          for (let k = 0; k < 7; k++) {
            const age = (t * 0.75 + k * 0.41) % 2.4, u = age / 2.4;
            const sx = pcx + Math.sin(t * 2 + k * 1.7) * (5 + u * 5) + wind * u * 5, sy = pcy - 3 - u * 20;
            if (sy > 5) spark(g, sx, sy, BRW[4], (1 - u) * 0.9);
          }
          // Enchanted Familiar peeking on right sill (Black Cat / Barn Owl / Toad)
          const lured = t < lureUntil, c = ((t + famOff) % 12);
          const up = lured ? 1 : c > 3.5 && c < 9.5 ? Math.min(1, (c - 3.5) / 1.0, (9.5 - c) / 1.0) : 0;
          if (up > 0.05) {
            const fy = Math.round(39 - up * 9), fx = 38;
            if (famK === 'Black Cat') {
              K.ell(L, fx, fy, 4.2, 3.8, hx('#161424'));
              put(L, fx - 3, fy - 4, hx('#161424')); put(L, fx - 2, fy - 3, hx('#161424'));
              put(L, fx + 3, fy - 4, hx('#161424')); put(L, fx + 2, fy - 3, hx('#161424'));
              put(L, fx - 2, fy - 1, BRW[4]); put(L, fx + 2, fy - 1, BRW[4]); // glowing cat eyes!
              put(L, fx, fy + 1, hx('#ffd268')); // gold crescent charm
            } else if (famK === 'Barn Owl') {
              K.ell(L, fx, fy + 1, 4.0, 4.6, (x, y, nx, ny) => hx(ny < -0.1 ? '#e8e0d4' : '#9c8674'));
              K.ell(L, fx, fy - 1, 3.2, 2.4, hx('#f4eee4'));
              put(L, fx - 1, fy - 1, BRW[4]); put(L, fx + 1, fy - 1, BRW[4]); put(L, fx, fy, hx('#e6a034'));
            } else {
              // Plump magical toad with golden crown dot
              K.ell(L, fx, fy + 2, 4.6, 3.2, (x, y, nx, ny) => MOSS[ny < 0 ? 2 : 1]);
              put(L, fx - 2, fy - 1, BRW[4]); put(L, fx + 2, fy - 1, BRW[4]); put(L, fx, fy - 1, hx('#ffe272'));
            }
            K.commit(g, L, ink);
          }
          drawPetals(t);
        };
      }

      // ==================== STANDARD BRANCH (Pie Cooling) ====================
      for (let i = 0; i < 7; i++) R();
      const fillK = choose(g, R, 'Cherry', [['Cherry', 30], ['Blueberry', 22], ['Apple', 18], ['Peach', 16], ['Meringue', 14]]);
      const winK = choose(g, R, 'Casement', [['Casement', 35], ['Arched', 25], ['Shuttered', 22], ['Gable Eave', 18]]);
      const visK = choose(g, R, 'Ginger Cat', [['Ginger Cat', 28], ['Tuxedo Cat', 18], ['Tabby Cat', 16], ['Robin', 20], ['Squirrel', 18]]);
      const lightK = choose(g, R, 'Afternoon', [['Afternoon', 35], ['Noon', 22], ['Golden Dusk', 20], ['Autumn', 13], ['Starry Night', 10]]);
      const curtK = choose(g, R, 'Blue', [['Blue', 3], ['Red', 2], ['Green', 2], ['Yellow', 2]]);
      const frameK = g.home ? 'Green' : R.pick(curtK === 'Green' ? ['Cream', 'Blue', 'Red'] : curtK === 'Red' ? ['Green', 'Cream', 'Blue'] : ['Green', 'Cream', 'Red']);
      const wallK = choose(g, R, 'Render', [['Render', 3], ['Brick', 2], ['Stone', 2], ['Boards', 2]]);
      const flip = g.home ? false : R.bool(0.5);
      const cx = g.home ? 24 : R.int(22, 26), holly = g.home ? true : R.bool(0.55);
      const open = g.home ? 7 : R.pick([7, 8.5, 2, 12]);
      const rf = rareOf(g, 'Pie Cooling', 'Blue Ribbon', 'Pie Hedgehog');
      const E = extraOf(g, 'Pie Cooling');
      const sillK = g.home ? 'None' : wpick(E, [['None', 22], ['Gingham Doily', 22], ['Berry Bowl', 20], ['Brass Lantern', 18], ['Ribbon Bunting', 18]]);
      const skyVK = g.home ? 'Calm' : wpick(E, [['Calm', 22], ['Monarch Butterfly', 22], ['Honeybees', 20], ['Dandelion Seeds', 18], ['Songbirds', 18]]);
      T(g, 'Pie', fillK); T(g, 'Window', winK); T(g, 'Visitor', visK); T(g, 'Moment', lightK);
      T(g, 'Sill Accent', sillK); T(g, 'Sky Visitor', skyVK); T(g, 'Rare Find', rf.label);
      const seed = R.int(1, 999), ink = hx('#1c1418');
      const LT = PIE_LIGHTS[lightK], key = LT.key, amb = LT.amb, IN = LT.inside;
      const WL = litRamp(PIE_WALLS[wallK], key, amb, 0.12, 0.16), FRM = litRamp(PIE_FRAMES[frameK], key, amb, 0.1, 0.14);
      const F = FILLINGS[fillK], CRU = litRamp(PIE_CRUST, key, amb, 0.06, 0.1);
      const TW = BR_TOWELS[curtK].map(c => mix(c, IN[1], lightK === 'Starry Night' ? 0.15 : 0.22));
      const CL = BR_CLOTH.map((c, i) => mix(c, IN[1], lightK === 'Starry Night' ? 0.25 : 0.42 - i * 0.04));
      const DISH = litRamp(pal('#262e52 #3a4c7a #5c76a6 #96b0cc #d6e4e8'), key, amb, 0.1, 0.12);

      const bg = { n, d: new Uint32Array(n * n) };
      const fx0 = winK === 'Shuttered' ? 9 : 6, fx1 = winK === 'Shuttered' ? 40 : 43;
      const fy0 = winK === 'Gable Eave' ? 7 : 3, wy1 = 32;
      const ix0 = fx0 + 3, ix1 = fx1 - 3, iy0 = fy0 + 3, sy0 = 33, sy1 = 38, sf1 = 41;

      // Exterior house wall
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        let c;
        if (wallK === 'Brick') { const row = y >> 1, bx = (x + (row & 1) * 3) % 6; c = (y & 1) === 1 || bx === 0 ? WL[1] : K.hash(x / 6 | 0, row, seed) < 0.3 ? WL[2] : WL[3]; }
        else if (wallK === 'Boards') c = y % 4 === 3 ? WL[1] : y % 4 === 0 ? WL[3] : WL[2];
        else if (wallK === 'Stone') { const row = Math.floor(y / 5), bx = (x + row * 4) % 9; c = y % 5 === 4 || bx === 0 ? WL[1] : K.hash(Math.floor((x + row * 4) / 9), row, seed) < 0.4 ? WL[2] : WL[3]; }
        else c = K.hash(x >> 1, y >> 1, seed) < 0.12 ? WL[2] : WL[3];
        if (lightK === 'Starry Night') c = mix(c, amb, 0.52);
        bg.d[y * n + x] = c;
      }

      // Window opening & architecture
      const archCy = 16, archRx = (ix1 - ix0) / 2, archRy = 11;
      for (let y = fy0; y <= wy1; y++) for (let x = fx0; x <= fx1; x++) {
        let inside, frame = false;
        if (winK === 'Arched') {
          const dx = (x - (ix0 + ix1) / 2) / archRx, dy = (y - archCy) / archRy;
          inside = y >= archCy ? (x >= ix0 && x <= ix1) : (dx * dx + dy * dy <= 1);
          const fdx = (x - (ix0 + ix1) / 2) / (archRx + 3), fdy = (y - archCy) / (archRy + 3);
          frame = !inside && (y >= archCy ? (x >= fx0 && x <= fx1) : (fdx * fdx + fdy * fdy <= 1));
          if (!inside && !frame) continue;
        } else {
          inside = x >= ix0 && x <= ix1 && y >= iy0;
          frame = !inside;
        }
        let c;
        if (inside) {
          const dpt = Math.min(x - ix0, y - iy0);
          c = IN[dpt < 2 ? 0 : 1];
          if (y === 16 && x > ix0 + 4 && x < ix1 - 4) c = IN[3];
          if (y === 17 && x > ix0 + 4 && x < ix1 - 4) c = IN[0];
          if (y > 11 && y < 16 && x > ix0 + 6 && x < ix1 - 5 && K.hash(x >> 1, 3, seed) < 0.5 && (x >> 1) % 2 === 0) c = IN[2];
        } else c = y === fy0 ? FRM[1] : x === fx0 || y === fy0 + 1 ? FRM[3] : x === fx1 ? FRM[0] : FRM[2];
        bg.d[y * n + x] = c;
      }
      if (lightK === 'Starry Night') K.glow(bg, 24, 22, 18, IN[3], 4, 0.3);

      // Architecture-specific exterior features
      if (winK === 'Casement') {
        for (let x = fx0 - 1; x <= fx1 + 1; x++) { bg.d[(fy0 - 1) * n + x] = WL[1]; bg.d[(fy0 - 2) * n + x] = WL[4]; }
        for (let y = fy0 + 1; y <= wy1 + 1; y++) for (let x = fx1 + 1; x <= fx1 + 5; x++) {
          const q = x - fx1 - 1, top = fy0 + 1 - Math.round(q * 0.6), bot = wy1 + 1 + Math.round(q * 0.6);
          if (y < top || y > bot || x >= n) continue;
          const fr = q === 0 || q === 4 || y <= top + 1 || y >= bot - 1;
          bg.d[y * n + x] = fr ? FRM[q === 4 ? 0 : 1] : mix(hx('#8ab4d4'), key, 0.15 + ((y + q * 2) % 9 === 0 ? 0.5 : 0));
        }
      } else if (winK === 'Shuttered') {
        // Paired louvered shutters pinned open on left & right
        for (const [sx0, sx1] of [[1, 8], [41, 48]]) {
          for (let y = fy0; y <= wy1; y++) for (let x = sx0; x <= sx1; x++) {
            const border = x === sx0 || x === sx1 || y === fy0 || y === wy1;
            bg.d[y * n + x] = border ? FRM[1] : (y % 3 === 0 ? FRM[0] : y % 3 === 1 ? FRM[3] : FRM[2]);
          }
        }
      } else if (winK === 'Gable Eave') {
        // Steep cottage pitched roof eave across top + starry/sky corners above eaves
        const ROOF = litRamp(pal('#241818 #422a24 #644032 #885a44'), key, amb);
        for (let y = 0; y < 14; y++) for (let x = 0; x < n; x++) {
          const eave = Math.abs(x - 24.5) * 0.45 - 2;
          if (y < eave + 3) bg.d[y * n + x] = y > eave ? ROOF[0] : (y % 3 === 0 ? ROOF[1] : ROOF[2]);
        }
      }

      // Sill
      for (let y = sy0; y <= sf1 + 1; y++) for (let x = fx0 - 3; x <= fx1 + 2; x++) {
        if (x < 0 || x >= n) continue;
        bg.d[y * n + x] = y > sf1 ? mix(WL[0], amb, 0.3) : y > sy1 ? (y === sy1 + 1 ? FRM[3] : FRM[1]) : y === sy0 ? FRM[0] : FRM[y < sy0 + 3 ? 2 : 3];
      }

      // Garden / ivy / flowerbox
      const LEAF = litRamp(lightK === 'Autumn' ? pal('#3a2010 #6a3818 #a45622 #d88438') : pal('#14301c #22482a #346a38 #52904c'), key, amb, 0.1, 0.1);
      const FLW = [litRamp(pal('#6a1e3e #a83a66 #e07aa0 #f8bcd0'), key, amb), litRamp(pal('#5e5a6a #8e8a9c #b8b4c4 #d8d4dc'), key, amb), litRamp(pal('#3e2a6a #5e46a0 #8a72cc #c0b0ec'), key, amb)];
      if (winK === 'Arched') {
        // Trailing ivy draping over the stone arch
        for (let k = 0; k < 10; k++) {
          const a = Math.PI + (k / 9) * Math.PI, ix = (ix0 + ix1) / 2 + Math.cos(a) * (archRx + 2), iy = archCy + Math.sin(a) * (archRy + 2);
          for (let j = 0; j < 3 + (k % 3); j++) put(L, Math.round(ix + (k & 1 ? 1 : -1)), Math.round(iy + j), LEAF[(j & 1) ? 3 : 2]);
        }
      } else if (winK === 'Casement' && holly) {
        const hx0 = 2;
        for (let y = 14; y < 46; y++) put(L, hx0, y, LEAF[1]);
        for (let k = 0; k < 7; k++) { const y = 15 + k * 3.6, f = FLW[0]; K.ell(L, hx0 + (k & 1 ? 1.5 : -0.5), y, 2.2, 1.8, (x, yy, nx, ny) => nx * nx + ny * ny < 0.25 ? f[3] : nx + ny < 0 ? f[2] : f[1]); }
      }
      if (winK === 'Shuttered') {
        // Wooden planter flowerbox right under sill
        const BOX = litRamp(pal('#361e14 #5a3420 #824e30 #aa6c42'), key, amb);
        rect(L, 8, 42, 34, 8, BOX[2]); rect(L, 8, 42, 34, 2, BOX[3]); rect(L, 8, 46, 34, 1, BOX[1]);
      }
      for (let x = 0; x < n; x++) {
        const top = (winK === 'Shuttered' ? 41 : 43) + Math.round(Math.sin(x * 0.7 + seed) * 1.2 + K.hash(x, 9, seed) * 1.5);
        for (let y = top; y < (winK === 'Shuttered' ? 44 : n); y++) put(L, x, y, LEAF[y === top ? 3 : y < top + 2 ? 2 : (x + y) % 5 === 0 ? 0 : 1]);
      }
      for (let k = 0; k < 6; k++) {
        const x = 3 + k * 8.4 + K.hash(k, 1, seed) * 3, y = (winK === 'Shuttered' ? 42 : 44) + K.hash(k, 2, seed) * 2.2, f = FLW[k % 3];
        K.ell(L, x, y, 2.6, 2, (xx, yy, nx, ny) => nx * nx + ny * ny < 0.3 ? f[3] : f[nx + ny < 0 ? 2 : 1]);
      }
      K.commit(bg, L, ink);

      // ---- Precompute the pie stamp (Lattice / Star-vented Apple / Rosette Peach / Billowing Meringue!) ----
      const pcx = cx + 0.5, pcy = 31, prx = 12, pry = 5.2;
      const pie = { n, d: new Uint32Array(n * n) };
      K.ell(L, pcx + 1.2, pcy + 4.2, prx + 0.5, pry * 0.8, (x, y, nx, ny) => DISH[nx < -0.3 ? 2 : nx > 0.4 ? 0 : 1]);
      K.ell(L, pcx, pcy + 2.4, prx + 0.4, pry, (x, y, nx, ny) => ny > 0 ? DISH[nx < -0.5 ? 3 : nx < 0.3 ? 2 : 1] : DISH[3]);
      const rxi = prx - 2, ryi = pry - 1.3, gaps = [];
      K.ell(L, pcx, pcy, prx, pry, (x, y, nx, ny) => {
        const a = (x + 0.5 - pcx) / rxi, b = (y + 0.5 - pcy) / ryi, inner = a * a + b * b;
        const ang = Math.atan2(ny, nx), crimp = Math.sin(ang * 13) * 0.07;
        if (inner > 0.94 + crimp) {
          const lit = -nx * 0.6 - ny * 0.7 + Math.sin(ang * 13) * 0.35;
          return CRU[lit > 0.45 ? 4 : lit > 0.05 ? 3 : lit > -0.4 ? 2 : 1];
        }
        if (fillK === 'Apple') {
          // Domed golden crust with crisp dark-spiced radial 5-slot star vents
          const vent = Math.abs(Math.sin(ang * 2.5)) < 0.2 && inner > 0.06 && inner < 0.74;
          if (vent) { gaps.push(y * n + x); return inner < 0.22 ? F[1] : F[0]; }
          const lit = -nx * 0.5 - ny * 0.5 + (1 - inner) * 0.4;
          return CRU[lit > 0.42 ? 4 : lit > 0.12 ? 3 : 2];
        }
        if (fillK === 'Peach') {
          // Spiral rosette peach slices
          const sp = Math.sin(Math.sqrt(inner) * 14 - ang * 2);
          if (sp < -0.5) { gaps.push(y * n + x); return F[1]; }
          return F[sp > 0.45 ? 4 : sp > 0 ? 3 : 2];
        }
        if (fillK === 'Meringue') {
          // Base cream under peaks
          return F[nx + ny < 0 ? 3 : 2];
        }
        // Classic woven lattice (Cherry / Blueberry)
        const ia = Math.floor((a + 1.25) / 0.5), fa = (a + 1.25) / 0.5 - ia, ib = Math.floor((b + 1.5) / 0.6), fb = (b + 1.5) / 0.6 - ib;
        const inV = fa > 0.16 && fa < 0.84, inH = fb > 0.14 && fb < 0.8;
        const vTop = (ia + ib) % 2 === 0, lit0 = -a * 0.35 - b * 0.35;
        if (inV && inH) return CRU[vTop ? (lit0 > 0 ? 4 : 3) : (lit0 > 0.2 ? 4 : 3)];
        if (inV) { const nearH = fb > 0.8 && fb < 0.95 && !vTop || fb > 0.02 && fb < 0.14 && !vTop; return nearH ? CRU[1] : CRU[fa < 0.4 ? 3 : 2 + (lit0 > 0.3 ? 1 : 0)]; }
        if (inH) { const nearV = (fa > 0.84 && fa < 0.95 || fa > 0.05 && fa < 0.16) && vTop; return nearV ? CRU[1] : CRU[fb < 0.42 ? 3 : 2]; }
        gaps.push(y * n + x);
        const fr = K.hash(x >> 1, y >> 1, seed + 3), edge = fa < 0.25 || fb < 0.22;
        return edge ? F[0] : fr < 0.55 ? F[((x + y) & 1) && fr < 0.2 ? 3 : 2] : F[1];
      });
      if (fillK === 'Meringue') {
        // Sculpted billowing toasted meringue peaks rising above the crust!
        for (const [dx, dy, rxm, hm] of [[-5, -1, 4.2, 5.5], [4.5, -1, 4.2, 5.2], [0, -2.2, 5.0, 7.2], [-2, 1.2, 3.6, 3.8], [3, 1.2, 3.6, 3.6]]) {
          for (let y = Math.floor(pcy + dy - hm); y <= Math.ceil(pcy + dy + 1); y++) {
            const v = clamp((pcy + dy + 1 - y) / hm, 0, 1), w = rxm * (1 - v * 0.82);
            for (let x = Math.round(pcx + dx - w); x <= Math.round(pcx + dx + w); x++) {
              const u = (x - (pcx + dx)) / Math.max(0.5, w);
              put(L, x, y, v > 0.78 ? CRU[3] : u < -0.15 ? F[4] : u < 0.45 ? F[3] : F[2]);
            }
          }
        }
      }
      K.commit(pie, L, ink);
      const pieCells = [];
      for (let i = 0; i < n * n; i++) if (pie.d[i]) pieCells.push(i, pie.d[i]);
      for (let y = sy0 + 1; y <= sy1; y++) for (let x = Math.round(pcx - 6); x < pcx + prx + 4; x++) if (x - pcx > (y - sy0) * 1.2 - 4) shadowAt(bg, x, y, amb, 0.35);

      const rodY = iy0, curW = 7;
      const curtain = (x0, dir, wind, t) => {
        for (let y = rodY; y <= wy1 + 2; y++) {
          const fall = (y - rodY) / (wy1 - rodY), sway = wind * fall * fall * (4.4 + Math.sin(y * 0.45 - t * 4.2) * 1.8);
          const w = curW + Math.round(sway + Math.sin(y * 0.5 + t * 2.4 + dir) * 0.8 * fall), bot = wy1 + Math.round(Math.abs(wind) * 2.4);
          if (y > bot) continue;
          for (let q = 0; q < w; q++) {
            const x = dir > 0 ? x0 + q : x0 - q; if (x < 0 || x >= n) continue;
            const fold = (q + Math.round(sway * q / Math.max(1, w))) % 4, k = q === w - 1 ? 1 : fold === 0 ? 1 : fold === 3 ? 3 : 2;
            put(L, x, y, gingham(TW, CL, q - Math.round(sway * q / Math.max(1, w)), y - rodY, y === bot ? 1 : dir > 0 ? Math.min(3, k + 1) : k));
          }
        }
      };

      const isCat = visK.endsWith('Cat');
      const C = isCat ? CATS[visK] : CATS['Ginger Cat'];
      const catMap = { e: C[1], i: hx('#d48a8a'), f: C[2], g: C[3], m: C[4], o: visK === 'Tuxedo Cat' ? hx('#f2d048') : hx('#20281a'), n: hx('#b0505a'), s: C[1] };
      const catHead = K.spr(['.e.......e.', '.ee.....ee.', '.eif...fie.', '.fffsfsfff.', 'fffffffffff', 'ffofffffoff', 'ffgffnffgff', '.ggmmmmmgg.', '..ggmmmgg..', '...ggggg...']);
      const birdS = K.spr(['....hhh..', '...hhohhb', 'BBhhhwwh.', '.BBhwwwu.', '..Bwwuu..', '....y.y..']);
      const birdW = K.spr(['..BB.....', '...BBhh..', '...hhohhb', '..hhhwwh.', '.BBwwuu..', '.........']);
      const BIRD = { h: mix(hx('#7c563a'), key, 0.12), o: hx('#1a1214'), b: hx('#f0b040'), w: mix(hx('#dc5230'), key, 0.12), u: hx('#f0d6b0'), B: hx('#4e3428'), y: hx('#3a2a20') };
      const sqMap = { r: hx('#9c441e'), h: hx('#cc6a32'), t: hx('#e89a5a'), c: hx('#f4dfc4'), o: hx('#1c1418'), n: hx('#3a2018') };
      const sqSpr = K.spr(['..r...ttt.', '.rr..thttt', '.rhh.thhtt', 'rrhohthhht', 'rhhnchhhht', '.hhcchhh..', '..cccc....']);

      const PER = 16, steamCol = hx('#f6f2ea');
      const petalCols = lightK === 'Autumn' ? [hx('#e86c28'), hx('#f4b444'), hx('#c23426')] : lightK === 'Starry Night' ? [hx('#ffe688'), hx('#a8d0ff'), hx('#f8f2d8')] : [hx('#f4a6be'), hx('#fff4d8'), hx('#c8b4f4')];
      const ambMotes = [];
      if (lightK === 'Golden Dusk' || lightK === 'Starry Night' || lightK === 'Autumn') {
        for (let k = 0; k < 8; k++) ambMotes.push({ x: R.range(2, 48), y: R.range(8, 46), ph: R.range(0, TAU), s: R.range(2.5, 6) });
      }

      return (t) => {
        handlePieInput(t, flip, petalCols);
        const c = ((t + open - 3) % PER + PER) % PER;
        d.set(bg.d);
        let wind = 0.55 + 0.4 * Math.sin(t * 0.55) + 0.25 * Math.sin(t * 1.3 + 1) + dragWind;
        for (const gt of gusts) { const a = t - gt; if (a >= 0 && a < 3) wind += Math.sin(Math.min(1, a / 0.4) * Math.PI / 2) * 1.6 * (1 - a / 3); }
        curtain(ix0, 1, wind, t); curtain(ix1, -1, wind * 0.85, t + 0.7);
        K.commit(g, L, ink);

        // ---- Extra Sill Accent visual diversity trait (Pie Cooling)
        if (sillK === 'Gingham Doily') {
          for (let x = Math.round(pcx - prx - 3); x <= Math.round(pcx + prx + 3); x++) {
            const drop = 2 + (((x >> 1) & 1) ? 1 : 0);
            for (let y = sy1 - 2; y <= sy1 + drop; y++) {
              if (x >= 0 && x < n && y >= 0 && y < n) put(g, x, y, gingham(TW, CL, x, y, y > sy1 ? 1 : 3));
            }
          }
        } else if (sillK === 'Berry Bowl') {
          const bbx = Math.max(5, Math.round(pcx - prx - 5)), bby = sy1 - 2;
          K.ell(L, bbx, bby + 1, 3.6, 2.2, (x, y, nx) => (nx < 0 ? hx('#f2ecdc') : hx('#c8bea8')));
          put(L, bbx - 2, bby - 1, hx('#d82838')); put(L, bbx, bby - 2, hx('#ee424e')); put(L, bbx + 2, bby - 1, hx('#3a3088'));
          put(L, bbx - 1, bby - 1, hx('#3e8442')); put(L, bbx + 1, bby - 1, hx('#d82838'));
          K.commit(g, L, ink);
        } else if (sillK === 'Brass Lantern') {
          const lx = ix0 + 3, ly = iy0 + 3, sw = Math.round(wind * 0.8);
          line(g, lx, iy0, lx + sw, ly, hx('#c89228'));
          rect(g, lx - 2 + sw, ly, 5, 6, hx('#7c5218'));
          rect(g, lx - 1 + sw, ly + 1, 3, 4, hx('#ffe278')); put(g, lx + sw, ly + 2, hx('#fffbe0'));
          K.glow(g, lx + sw, ly + 3, 8, hx('#ffc44c'), 3, 0.22 + 0.06 * Math.sin(t * 5));
        } else if (sillK === 'Ribbon Bunting') {
          for (let x = fx0 + 2; x <= fx1 - 4; x += 5) {
            const by2 = fy0 + 2 + Math.round(Math.sin((x - fx0) / (fx1 - fx0) * Math.PI) * 2);
            const fc = ((x / 5 | 0) % 3 === 0) ? hx('#e84c5c') : ((x / 5 | 0) % 3 === 1) ? hx('#f4cc44') : hx('#58a8e4');
            rect(g, x, by2, 3, 2, fc); put(g, x + 1, by2 + 2, fc);
          }
        }

        for (let k = 0; k < pieCells.length; k += 2) d[pieCells[k]] = pieCells[k + 1];
        const tick = Math.floor(t * 1.6);
        for (const i of gaps) { const h = K.hash(i, tick, seed); if (h < 0.06) d[i] = F[4]; else if (h < 0.1) d[i] = F[3]; }
        steam(g, t, { x0: pcx - 7, x1: pcx + 7, y0: pcy - (fillK === 'Meringue' ? 6 : 2), rise: 4.4, life: 3.4, rate: 2.6, a: 0.5, col: steamCol, seed, grow: 3.2, drift: wind * 0.9 });

        // Swaying windchime for Gable Eave
        if (winK === 'Gable Eave') {
          const sw = Math.round(wind * 1.4);
          line(g, 11, 5, 11 + sw, 11, hx('#d4a848'));
          put(g, 10 + sw, 11, hx('#f0d078')); put(g, 12 + sw, 11, hx('#c08c32'));
        }

        // Visitor (Cat, Robin, or Squirrel; also lured immediately on tap/drag!)
        const lured = t < lureUntil;
        const vx = Math.round(pcx + prx + 4);
        if (isCat && (lured || (c > 5 && c < 12))) {
          const up = lured ? 1 : (c < 6.5 ? ease((c - 5) / 1.5) : c < 11 ? 1 : 1 - ease((c - 11) / 0.6));
          const lean = (lured || (c > 7 && c < 11)) ? 2 : 0, sniff = Math.floor(t * 5) % 2 === 0 ? 1 : 0;
          const hy = Math.round(sy1 + 3 - up * 12) + sniff, hxp = vx - 5 - lean;
          L2.d.fill(0);
          K.blit(L2, catHead, hxp, hy, catMap);
          if (up > 0.7) for (const px of [hxp + 1, hxp + 7]) { put(L2, px, sy1, C[3]); put(L2, px + 1, sy1, C[3]); put(L2, px + 2, sy1, C[2]); put(L2, px, sy1 - 1, C[3]); put(L2, px + 1, sy1 - 1, C[3]); }
          for (let y = sy1 + 1; y < n; y++) for (let x = 0; x < n; x++) L2.d[y * n + x] = 0;
          K.commit(g, L2, ink);
          if (up > 0.8) { const wx = hxp - 1, wy = hy + 6; put(g, wx, wy, mix(C[4], key, 0.3)); put(g, wx - 1, wy - sniff, mix(C[4], key, 0.3)); put(g, wx + 12, wy, mix(C[4], key, 0.3)); put(g, wx + 13, wy - sniff, mix(C[4], key, 0.3)); }
        } else if (visK === 'Robin' && (lured || (c > 4.5 && c < 12.5))) {
          let bx, by, s = birdS, fl = false;
          if (lured) { bx = vx - 2; by = sy1 - 6 + (Math.floor(t * 4) % 2); }
          else if (c < 5.4) { const k = ease((c - 4.5) / 0.9); bx = lerp(n + 4, vx + 5, k); by = lerp(10, sy1 - 6, k); s = Math.floor(c * 10) % 2 ? birdW : birdS; }
          else if (c < 11.6) {
            const hops = Math.min(3, Math.floor((c - 5.4) / 0.9)), hp = ((c - 5.4) / 0.9) % 1;
            bx = vx + 5 - hops * 2 - (hops < 3 ? ease(hp) * 2 : 0); by = sy1 - 6 - (hops < 3 ? Math.sin(hp * Math.PI) * 2 : 0);
            if (hops >= 3 && Math.floor(c * 3) % 3 === 0) by += 1;
          } else { const k = (c - 11.6) / 0.9; bx = vx - 1 + k * 20; by = sy1 - 6 - k * 30; s = Math.floor(c * 12) % 2 ? birdW : birdS; fl = true; }
          L2.d.fill(0); K.blit(L2, s, Math.round(bx), Math.round(by), BIRD, true); K.commit(g, L2, ink);
          if (!fl && (lured || c > 5.4)) for (let q = 3; q < 8; q++) shadowAt(g, Math.round(bx) + q, sy1, amb, 0.3);
        } else if (visK === 'Squirrel' && (lured || (c > 4.8 && c < 12.2))) {
          const up = lured ? 1 : (c < 6.0 ? ease((c - 4.8) / 1.2) : c < 11.2 ? 1 : 1 - ease((c - 11.2) / 1.0));
          const sy = Math.round(sy1 + 2 - up * 9) + (Math.floor(t * 6) % 2 === 0 && up > 0.8 ? 1 : 0);
          L2.d.fill(0); K.blit(L2, sqSpr, vx - 5, sy, sqMap);
          for (let y = sy1 + 1; y < n; y++) for (let x = 0; x < n; x++) L2.d[y * n + x] = 0;
          K.commit(g, L2, ink);
        }

        // Ambient autumn leaves or twilight fireflies
        for (const m of ambMotes) {
          if (lightK === 'Autumn') {
            const lx = (m.x + t * m.s * 1.4) % n, ly = (m.y + t * m.s * 0.9 + Math.sin(t * 3 + m.ph) * 2) % n;
            put(g, Math.round(lx), Math.round(ly), petalCols[Math.floor(m.ph) % petalCols.length]);
          } else {
            const fx = m.x + Math.sin(t * 1.2 + m.ph) * 3, fy = m.y + Math.cos(t * 1.5 + m.ph) * 2.5;
            const glow = 0.4 + 0.5 * Math.sin(t * 3.5 + m.ph);
            if (glow > 0.55) spark(g, fx, fy, hx('#ffe884'), glow);
          }
        }
        drawPetals(t);

        // ---- Extra Sky Visitor visual diversity trait (Pie Cooling)
        if (skyVK === 'Monarch Butterfly') {
          const bx2 = Math.round(14 + Math.sin(t * 1.4) * 11), by2 = Math.round(18 + Math.cos(t * 2.2) * 4);
          const fl = (Math.floor(t * 10) & 1) ? 1 : 0;
          put(g, bx2, by2, ink); put(g, bx2, by2 + 1, ink);
          rect(g, bx2 - 3, by2 - 1 + fl, 3, 2, hx('#f47c24')); rect(g, bx2 + 1, by2 - 1 + fl, 3, 2, hx('#f47c24'));
          put(g, bx2 - 3, by2 - 1 + fl, ink); put(g, bx2 + 3, by2 - 1 + fl, ink);
          put(g, bx2 - 2, by2 + fl, hx('#ffe278')); put(g, bx2 + 2, by2 + fl, hx('#ffe278'));
        } else if (skyVK === 'Honeybees') {
          for (let q = 0; q < 2; q++) {
            const bx2 = Math.round(16 + q * 16 + Math.sin(t * 2.8 + q * 3) * 5);
            const by2 = Math.round(25 + q * 14 + Math.cos(t * 3.4 + q * 2) * 2.5);
            put(g, bx2, by2 - 1, hx('#eef6ff'));
            put(g, bx2 - 1, by2, hx('#f4c830')); put(g, bx2, by2, ink); put(g, bx2 + 1, by2, hx('#f4c830'));
          }
        } else if (skyVK === 'Dandelion Seeds') {
          for (let q = 0; q < 5; q++) {
            const dx2 = Math.round((q * 11 + t * 5.5) % n);
            const dy2 = Math.round(8 + q * 6 + Math.sin(t * 2.2 + q) * 2.5);
            put(g, dx2, dy2, hx('#fffbf0')); put(g, dx2 - 1, dy2 - 1, hx('#e6e2d8')); put(g, dx2 + 1, dy2 - 1, hx('#e6e2d8')); put(g, dx2, dy2 + 1, hx('#c8c0b0'));
          }
        } else if (skyVK === 'Songbirds') {
          for (let q = 0; q < 2; q++) {
            const sx2 = Math.round(((t * 7 + q * 22) % (n + 8)) - 4);
            const sy2 = Math.round(8 + q * 5 + Math.sin(t * 4 + q * 2) * 1.6);
            const flap = (Math.floor(t * 10 + q) & 1) ? -1 : 1;
            put(g, sx2, sy2, hx('#3a84d4')); put(g, sx2 - 1, sy2 + flap, hx('#68b4f4')); put(g, sx2 + 1, sy2 + flap, hx('#68b4f4'));
          }
        }

        // ---- Rare Find visual art (Pie Cooling)
        if (rf.tier === 1) {
          // Rare · Blue Ribbon: county-fair 1st Prize royal-blue & gold rosette award pinned beside the pie!
          const rx2 = Math.max(5, Math.round(pcx - prx - 3)), ry2 = sy1 - 2;
          // Trailing twin ribbon tails
          rect(L, rx2 - 2, ry2 + 2, 2, 5, hx('#224ca8')); rect(L, rx2 + 1, ry2 + 2, 2, 5, hx('#2a5ec8'));
          // Scalloped rosette & gold medallion center
          K.ell(L, rx2, ry2, 3.0, 3.0, (x, y, nx, ny) => (nx * nx + ny * ny < 0.36 ? hx('#f4c838') : hx('#2a5ec8')));
          put(L, rx2, ry2, hx('#fff8c4'));
          K.commit(g, L, ink);
          if (((t * 4) | 0) % 2 === 0) spark(g, rx2, ry2 - 3, hx('#fffbe0'), 0.85);
        } else if (rf.tier === 2) {
          // Secret · Pie Hedgehog: tiny spiky brown hedgehog peeking up over the lower garden flowers sniffing the pie!
          const hx2 = 12, hy2 = 45, sniff = (Math.floor(t * 5) & 1) ? 1 : 0;
          K.ell(L, hx2, hy2, 4.2, 3.0, (x, y, nx, ny) => (ny < 0 && ((x + y) & 1) ? hx('#4a2e1a') : hx('#744c2c')));
          K.ell(L, hx2 + 2.8, hy2 + 0.4, 2.2, 1.8, hx('#d8b48c'));
          put(L, hx2 + 5, hy2 - sniff, ink); // twitching nose
          put(L, hx2 + 3, hy2 - 1, ink); // bright eye
          K.commit(g, L, ink);
        }
        if (flip) mirror(g);
      };
    },
  });
})();

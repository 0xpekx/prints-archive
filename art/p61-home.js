// Daily issue: from collections-replacements/lab/public/js/p61-home.js (server/tools/import-daily-issue.mjs), its counted pieces only
// Lab · Home: small cosy things around the house, drawn big in chunky cells: a goldfish bowl on the sill, a cat at
// the window, a bath full of bubbles. Each is always gently moving, answers taps and drags, and rolls rare
// transformative Legendary editions (1/400 total = 1/1200 each). Uses the U.K4 kit from p31-cartography.
(function () {
  'use strict';
  const Math = window.Math;
  const P = window.Proto, U = P.U, X = U.X, K = U.K4;
  const add = def => P.addPixel(Object.assign({ set: 4, fam: 'Home Comforts' }, def));
  const T = (g, k, v) => (g.trait ? g.trait(k, v) : v);
  const { mixPk: mix, put, rect } = X;
  const TAU = Math.PI * 2, hx = K.hx, pal = K.pal, WHITE = 0xffffffff;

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
  const mixU = (seed, k) => { let h = Math.imul(seed ^ Math.imul(k, 0x9e3779b1), 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); h ^= h >>> 16; h = Math.imul(h ^ k, 0x27d4eb2f); h ^= h >>> 15; return (h >>> 0) / 4294967296; };
  const chooseU = (g, u, home, opts) => { if (g.home) return home; let sum = 0; for (const o of opts) sum += o[1]; let r = u * sum; for (const o of opts) { r -= o[1]; if (r < 0) return o[0]; } return opts[0][0]; };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const frac = v => v - Math.floor(v);
  const ease = v => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };

  // Smooth dithered radial glow (no harsh banding!)
  function softGlow(g, cx, cy, r, col, strength) {
    const { n, d } = g;
    const x0 = Math.max(0, Math.floor(cx - r)), x1 = Math.min(n - 1, Math.ceil(cx + r));
    const y0 = Math.max(0, Math.floor(cy - r)), y1 = Math.min(n - 1, Math.ceil(cy + r));
    const rr = r * r;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const dx = x + 0.5 - cx, dy = y + 0.5 - cy, dd = dx * dx + dy * dy;
      if (dd >= rr) continue;
      const t = 1 - Math.sqrt(dd) / r;
      const a = clamp(t * t * strength + (X.dith4(x, y) - 0.5) * 0.06, 0, 0.85);
      if (a > 0.02) d[y * n + x] = mix(d[y * n + x], col, a);
    }
  }

  // K.commit limited to a box (x0..x1, y0..y1 inclusive), for small things drawn every frame
  function commitBox(g, L, ink, x0, y0, x1, y1) {
    const { n, d } = g, s = L.d;
    x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0)); x1 = Math.min(n - 1, Math.ceil(x1)); y1 = Math.min(n - 1, Math.ceil(y1));
    if (ink) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * n + x;
      if (s[i]) continue;
      if ((x > 0 && s[i - 1]) || (x < n - 1 && s[i + 1]) || (y > 0 && s[i - n]) || (y < n - 1 && s[i + n])) d[i] = ink;
    }
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const i = y * n + x; if (s[i]) { d[i] = s[i]; s[i] = 0; } }
  }

  // Wood planks seen from the front: a lit top surface (rows y0..y1) and a darker front face below it to the bottom
  function shelf(g, y0, y1, W, seed, lit) {
    const { n, d } = g;
    for (let y = y0; y < n; y++) for (let x = 0; x < n; x++) {
      let c;
      if (y < y1) { const grain = K.hash((x + (y * 7)) >> 3, y, seed) < 0.22; c = grain ? W[2] : W[3]; if (lit) c = mix(c, lit(x, y), 1); }
      else if (y === y1) c = W[4];
      else if (y === y1 + 1) c = W[2];
      else c = K.hash(x >> 2, y, seed + 3) < 0.12 ? W[0] : W[1];
      d[y * n + x] = c;
    }
  }

  // =========================================================================================================
  // 1. FISH BOWL
  // =========================================================================================================
  const FB_LIGHT = {
    Morning: { key: hx('#fff2d4'), amb: hx('#24304a'), sink: 0.08, sky: pal('#5e92d8 #84b6e6 #b8d8ee'), warm: 0, rain: 0 },
    Golden: { key: hx('#ffbc68'), amb: hx('#3a243a'), sink: 0.16, sky: pal('#dc7850 #f2a66e #fce0a4'), warm: 0.2, rain: 0 },
    Rainy: { key: hx('#cfe0f4'), amb: hx('#1c263a'), sink: 0.28, sky: pal('#4a5e78 #627892 #8296ae'), warm: 0, rain: 1 },
    Lamp: { key: hx('#ffc674'), amb: hx('#120e22'), sink: 0.54, sky: null, warm: 0.14, rain: 0 },
  };
  const FB_WALLS = {
    Sage: pal('#2e3e3a #485e54 #688072 #8ca290 #b8c8ae'),
    Cream: pal('#4e4036 #766452 #9e8a70 #c4b090 #eadab6'),
    Blue: pal('#28344a #405068 #5e7088 #8296aa #b2c4d0'),
    Rose: pal('#48303a #6a4a54 #8e6870 #b0888c #d8b6ae'),
    Terracotta: pal('#4a261e #743e30 #9e5c48 #c47e64 #e2aa8e'),
  };
  const FB_WOOD = pal('#2e1810 #56301c #80502a #a87642 #d4a264');
  const FB_FRAME = pal('#6a6664 #a4a09c #d4d0c8 #f2eee6');
  const FB_WATER = pal('#0e3242 #184e60 #28727e #489ca0 #8ccdc2 #d8f6ec');
  const FB_GLASS = hx('#e4f6f4'), FB_GLINT = hx('#fcfffe');
  const FB_FISH = {
    Orange: { b: pal('#4a1408 #9e320e #e8661e #ffa64a'), belly: hx('#ffd08a'), fin: hx('#ff9852'), eye: hx('#180c12') },
    Gold: { b: pal('#4a2808 #a06812 #e6aa28 #ffe068'), belly: hx('#fff4b4'), fin: hx('#ffd070'), eye: hx('#1a100a') },
    Calico: { b: pal('#56525e #b4aeb4 #ece4dc #fffaf2'), belly: hx('#fff6ea'), fin: hx('#f4e8e0'), eye: hx('#16101c'), patch: [hx('#ea641c'), hx('#221e2c')] },
    'Red Cap': { b: pal('#5c5862 #bcb6ba #eee8e2 #fffcf6'), belly: hx('#fff8ee'), fin: hx('#f6ece6'), eye: hx('#16101c'), cap: hx('#e83c1c') },
    Telescope: { b: pal('#1a162a #322a48 #544a72 #8e82b4'), belly: hx('#a89ec4'), fin: hx('#665c8a'), eye: hx('#f8cc4c') },
    Koi: { b: pal('#5a5458 #b8b0b2 #f2eae0 #fffcf6'), belly: hx('#fff8ee'), fin: hx('#f6e4d4'), eye: hx('#16101a'), patch: [hx('#e0301e'), hx('#f4b434')], koi: 1 },
  };
  const FB_GRAVEL = {
    Blue: pal('#203e78 #3a6ab8 #8cb6ec'),
    Sand: pal('#785830 #b28c52 #e2c488'),
    Pink: pal('#923c5c #d66e8c #f6b8c8'),
    Pebble: pal('#3c3c48 #7a6e62 #bab09a'),
  };
  const FB_PLANT = pal('#143822 #24622e #4a983e #8acc5a');

  const FB_SPR = [K.spr([
    '..T....dd....',
    '.TT..bbbbb...',
    'TTT.bbbbbbbb.',
    '.TTbbbbbbbEbb',
    'TTT.lllllbbbm',
    '.TT..lllllb..',
    '..T...f..f...',
  ]), K.spr([
    '.......dd....',
    '..T..bbbbb...',
    '.TTTbbbbbbbb.',
    'TTTbbbbbbbEbb',
    '.TTTlllllbbbm',
    '..T..lllllb..',
    '......f..f...',
  ]), K.spr([
    '...dd..',
    '..bbbb.',
    'TbbbbEb',
    'TTbbbbm',
    'Tllllb.',
    '..lll..',
    '...f...',
  ])];

  add({
    name: 'Fish Bowl', countTraits: ["Vessel","Decor","Swimmers","Rare Find"], seed: 0, sizes: [50], fps: 12,
    interactive: 'Tap water to drop flakes, tap glass for ripples and bubbles; hold and drag along the bowl to lead the fish.',
    recipe: 'A goldfish bowl (round, drum, tall vase or stemmed pedestal) on a sill or shelf under morning, golden, rainy or lamp light, with waving kelp, a tiny castle, driftwood, treasure chest or floating lotus. Tap to feed or ripple the glass; hold and drag to guide the fish. Rare Legendary editions: Cosmic Orb, Vector Reef, Platinum Vault.',
    make(R, U, g) {
      const { n, d } = g;
      const leg = legOf(g, 'Fish Bowl', ['Cosmic Orb', 'Vector Reef', 'Platinum Vault']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');

      // Reusable sprite layer
      const Lf = K.layer(n);

      // -----------------------------------------------------------------------
      // LEGENDARY EDITIONS FOR FISH BOWL
      // -----------------------------------------------------------------------
      if (leg) {
        const LR = leg.R, lseed = LR.int(1, 99999);
        const bg = new Uint32Array(n * n), g0 = { n, d: bg };

        // ---- LEG 0: COSMIC ORB ----
        if (leg.id === 0) {
          const nebK = wpick(LR, [['Amethyst', 3], ['Cyan Rift', 3], ['Solar Flare', 3]]);
          const ringK = wpick(LR, [['Tilted Brass', 3], ['Double Gimbal', 3], ['Crescent Halo', 3]]);
          const fishK = wpick(LR, [['Starlight Koi', 3], ['Nebula Comets', 3], ['Solar Dragons', 3]]);
          T(g, 'Nebula', nebK); T(g, 'Rings', ringK); T(g, 'Fish', fishK); T(g, 'Vessel', 'Astrolabe Orb');
          const NEB = {
            Amethyst: { sky: pal('#070618 #0e0c2a #181440 #261e58'), core: pal('#1a1040 #3e1e74 #8238b2 #d66ae2 #ffc4fc'), glow: hx('#e084ff') },
            'Cyan Rift': { sky: pal('#060b1a #0b162e #122446 #1e3860'), core: pal('#0c203e #16446c #247ca0 #56c2dc #c8f8ff'), glow: hx('#78e8ff') },
            'Solar Flare': { sky: pal('#140814 #241022 #381830 #50223e'), core: pal('#2c1020 #6a2224 #b84a26 #f08e36 #ffe498'), glow: hx('#ffb854') },
          }[nebK];
          const AFISH = {
            'Starlight Koi': { b: pal('#28346e #4868b8 #82b4f4 #dcf0ff'), belly: hx('#ffffff'), fin: hx('#a4d8ff'), eye: hx('#100c20'), trail: hx('#98d8ff') },
            'Nebula Comets': { b: pal('#541856 #9c2e8e #e462c4 #ffb8ee'), belly: hx('#ffe8fa'), fin: hx('#f094dc'), eye: hx('#180a20'), trail: hx('#ff9ce8') },
            'Solar Dragons': { b: pal('#5a220c #b44c14 #f29224 #ffe26a'), belly: hx('#fff6bc'), fin: hx('#ffb84c'), eye: hx('#220c08'), trail: hx('#ffd868') },
          }[fishK];
          const brass = pal('#462e10 #865e22 #c8963e #f6d67a #fff4c2');
          const cx = 25, cy = 22.5, r = 15;
          // Starlit space backdrop
          for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
            const v = (1 - y / n) * 2.6 + (X.dith4(x, y) - 0.5) * 0.4;
            bg[y * n + x] = NEB.sky[clamp(Math.floor(v), 0, 3)];
          }
          // Subtle pedestal base
          for (let y = 39; y < n; y++) for (let x = 0; x < n; x++) {
            const dx = Math.abs(x + 0.5 - cx);
            const w = y < 42 ? 8 + (y - 39) * 2 : y < 46 ? 13 + (y - 42) * 1.4 : 26;
            if (y >= 44) bg[y * n + x] = mix(NEB.sky[0], hx('#1a1430'), 0.6);
            if (dx < w && y < 46) {
              const u = (x - cx) / Math.max(1, w);
              bg[y * n + x] = y === 39 || y === 42 ? brass[3] : u < -0.3 ? brass[3] : u < 0.35 ? brass[2] : brass[1];
            }
          }
          // Stars outside orb
          const stars = [];
          for (let k = 0; k < 34; k++) {
            const sx = LR.int(1, n - 2), sy = LR.int(1, 41);
            if (Math.hypot(sx - cx, sy - cy) > r + 2) stars.push({ x: sx, y: sy, ph: LR.range(0, TAU), big: LR.bool(0.25) });
          }
          // Back gimbal / crescent ring
          const ringFront = [];
          for (let a = 0; a < 180; a++) {
            const th = (a / 180) * TAU;
            const tilt = ringK === 'Crescent Halo' ? -0.25 : 0.42;
            const rx = r + 5.2, ry = ringK === 'Crescent Halo' ? r + 4.5 : 5.2;
            const px = Math.cos(th) * rx, py = Math.sin(th) * ry;
            const x = Math.round(cx + px * Math.cos(tilt) - py * Math.sin(tilt));
            const y = Math.round(cy + px * Math.sin(tilt) + py * Math.cos(tilt));
            if (ringK === 'Crescent Halo' && Math.cos(th) > 0.45) continue;
            const c = Math.sin(th) > 0 ? brass[3] : brass[1];
            if (Math.sin(th) < 0) put(g0, x, y, c);
            else ringFront.push(x, y, c);
            if (ringK === 'Double Gimbal') {
              const t2 = -0.45;
              const x2 = Math.round(cx + px * Math.cos(t2) - py * Math.sin(t2));
              const y2 = Math.round(cy + px * Math.sin(t2) + py * Math.cos(t2));
              if (Math.sin(th) < 0) put(g0, x2, y2, brass[1]);
              else ringFront.push(x2, y2, brass[2]);
            }
          }
          // Orb interior nebula precomputed
          const orbCells = [];
          for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
            const dx = x + 0.5 - cx, dy = y + 0.5 - cy, rr = Math.hypot(dx, dy) / r;
            if (rr > 1) continue;
            const ang = Math.atan2(dy, dx);
            const swirl = Math.sin(ang * 2 + rr * 5 + lseed) * 0.5 + Math.cos(dx * 0.25 - dy * 0.2 + lseed) * 0.5;
            const v = clamp(1.3 + (1 - rr) * 2.2 + swirl * 1.1 + (X.dith4(x, y) - 0.5) * 0.4, 0, 4);
            bg[y * n + x] = NEB.core[Math.floor(v)];
            if (rr < 0.92 && ((x + y) & 1) === 0) orbCells.push(x, y, dx, dy);
          }
          softGlow(g0, cx, cy, r + 5, NEB.glow, 0.22);
          // Glass orb front rim & glint
          const front = [];
          for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
            const dx = x + 0.5 - cx, dy = y + 0.5 - cy, rr = Math.hypot(dx, dy) / r;
            if (rr <= 1 && rr > 0.91) front.push(y * n + x, mix(bg[y * n + x], brass[4], 0.55));
            else if (rr > 0.68 && rr < 0.82 && dx < -3 && dy < -3 && dx - dy < 2) front.push(y * n + x, WHITE);
          }
          const count = fishK === 'Solar Dragons' ? 2 : 3;
          const fishC = Array.from({ length: count }, (_, k) => ({
            a: (k / count) * TAU + LR.range(0, 1), ax: r * LR.range(0.38, 0.56), ym: cy + (k - (count - 1) / 2) * 5.2,
            w: LR.range(0.55, 0.85) * (k % 2 ? -1 : 1), ay: 2.2, ph: LR.range(0, TAU),
            px: cx, py: cy, vx: 1, f: 1, k, trails: []
          }));
          const sparks = [];
          let last = 0, sc = 0;
          return (t) => {
            const dt = clamp(t - last, 0, 0.25); last = t;
            for (const tp of g.input.taps()) {
              sc++;
              const tx = tp.x * n, ty = tp.y * n;
              for (let k = 0; k < 10; k++) {
                const a = (k / 10) * TAU + K.hash(sc, k, lseed);
                sparks.push({ x: tx, y: ty, vx: Math.cos(a) * 9, vy: Math.sin(a) * 9, t0: t, life: 1.1 });
              }
            }
            d.set(bg);
            // Twinkling stars
            for (const st of stars) {
              const tw = Math.sin(t * 3 + st.ph);
              if (tw > -0.2) put(g, st.x, st.y, tw > 0.6 ? WHITE : NEB.core[3]);
              if (st.big && tw > 0.7) { put(g, st.x - 1, st.y, NEB.core[3]); put(g, st.x + 1, st.y, NEB.core[3]); }
            }
            // Swirling stardust inside orb
            for (let k = 0; k < orbCells.length; k += 4) {
              const x = orbCells[k], y = orbCells[k + 1], dx = orbCells[k + 2], dy = orbCells[k + 3];
              const s = Math.sin(dx * 0.35 + t * 1.4 + Math.cos(dy * 0.3 - t));
              if (s > 0.82) d[y * n + x] = mix(d[y * n + x], WHITE, 0.45);
            }
            const lure = g.input.down && g.input.inside ? { x: clamp(g.input.x * n, cx - r + 4, cx + r - 4), y: clamp(g.input.y * n, cy - r + 4, cy + r - 4) } : null;
            // Fish + comet trails
            for (const fi of fishC) {
              fi.a += fi.w * dt;
              let tx = lure ? lure.x + Math.cos(fi.a * 2 + fi.k * 2) * 4 : cx + Math.cos(fi.a) * fi.ax;
              let ty = lure ? lure.y + Math.sin(fi.a * 2 + fi.k * 2) * 3 : fi.ym + Math.sin(t * 0.7 + fi.ph) * fi.ay;
              const dd = Math.hypot(tx - cx, ty - cy);
              if (dd > r - 6) { tx = cx + (tx - cx) * (r - 6) / dd; ty = cy + (ty - cy) * (r - 6) / dd; }
              const k = 1 - Math.exp(-dt * (lure ? 5 : 3.5));
              const nx = fi.px + (tx - fi.px) * k;
              fi.vx = dt > 0 ? (nx - fi.px) / dt : fi.vx;
              fi.px = nx; fi.py += (ty - fi.py) * k;
              if (fi.vx > 0.8) fi.f = 1; else if (fi.vx < -0.8) fi.f = -1;
              fi.trails.push(fi.px - fi.f * 5, fi.py);
              if (fi.trails.length > 16) fi.trails.splice(0, 2);
              for (let j = 0; j < fi.trails.length; j += 2) {
                const al = (j / fi.trails.length) * 0.7;
                const txp = Math.round(fi.trails[j]), typ = Math.round(fi.trails[j + 1]);
                if (txp >= 0 && txp < n && typ >= 0 && typ < n) d[typ * n + txp] = mix(d[typ * n + txp], AFISH.trail, al);
              }
              const s = Math.abs(fi.vx) < 1.2 ? FB_SPR[2] : FB_SPR[((t * 6 + fi.k) | 0) & 1];
              const x0 = Math.round(fi.px - s.w / 2), y0 = Math.round(fi.py - s.h / 2);
              K.blit(Lf, s, x0, y0, (ch, q, rr) => ch === 69 ? AFISH.eye : ch === 108 ? AFISH.belly : (ch === 84 || ch === 100 || ch === 102) ? AFISH.fin : rr <= 1 ? AFISH.b[3] : rr >= 5 ? AFISH.b[1] : AFISH.b[2], fi.f < 0);
              commitBox(g, Lf, NEB.sky[0], x0 - 1, y0 - 1, x0 + s.w, y0 + s.h);
            }
            if (lure) {
              put(g, Math.round(lure.x), Math.round(lure.y), WHITE);
              for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) put(g, Math.round(lure.x) + dx, Math.round(lure.y) + dy, NEB.glow);
            }
            for (let k = sparks.length - 1; k >= 0; k--) {
              const sp = sparks[k], u = t - sp.t0;
              if (u > sp.life) { sparks.splice(k, 1); continue; }
              const sx = Math.round(sp.x + sp.vx * u), sy = Math.round(sp.y + sp.vy * u);
              put(g, sx, sy, u < 0.4 ? WHITE : NEB.glow);
            }
            for (let k = 0; k < front.length; k += 2) d[front[k]] = front[k + 1];
            for (let k = 0; k < ringFront.length; k += 3) put(g, ringFront[k], ringFront[k + 1], ringFront[k + 2]);
          };
        }

        // ---- LEG 1: VECTOR REEF (Tron-like · Cyber-Grid Horizon) ----
        if (leg.id === 1) {
          const gridK = wpick(LR, [['Cyan Pulse', 3], ['Amber Grid', 3], ['Magenta Rift', 3]]);
          const horK = wpick(LR, [['Sliced Sun', 3], ['Data Spires', 3], ['Ring Gate', 3]]);
          const swimK = wpick(LR, [['Lightcycle Pair', 3], ['Vector Trio', 3], ['Apex Glitch', 3]]);
          T(g, 'Grid', gridK); T(g, 'Horizon', horK); T(g, 'Swimmers', swimK); T(g, 'Vessel', 'Hardlight Tank');
          const VR = {
            'Cyan Pulse': {
              void: pal('#040818 #08122c #0e2046 #183668'),
              neon: pal('#0d4a6e #188cb8 #2ed8f4 #94f6ff #e8ffff'),
              acc: pal('#5c1244 #b82278 #f444a4 #ff9ad2'),
              core: hx('#071028'), edge: hx('#ff68be'), hi: hx('#ffe6f6'), trail: hx('#ff42aa'),
            },
            'Amber Grid': {
              void: pal('#120812 #200f1e #34192e #4e263e'),
              neon: pal('#6c2e0e #bc5c18 #f69628 #ffd46c #fff6cc'),
              acc: pal('#0e3c5c #1c80b4 #3ce0ff #a8f8ff'),
              core: hx('#140c1e'), edge: hx('#44eeff'), hi: hx('#e4fcff'), trail: hx('#2cd8ff'),
            },
            'Magenta Rift': {
              void: pal('#0b0618 #160c2e #26144a #3c206c'),
              neon: pal('#5a166e #a42cc4 #ea56ff #ffa4ff #ffe8ff'),
              acc: pal('#104464 #2092c0 #4cf0ff #b8fcff'),
              core: hx('#120a24'), edge: hx('#52f4ff'), hi: hx('#e8feff'), trail: hx('#3ae4ff'),
            },
          }[gridK];
          const hy = 27, cx = 25, cy = 22.5;
          // Deep tinted obsidian void above horizon + receding perspective floor below
          for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
            if (y < hy) {
              const v = clamp(Math.floor((y / hy) * 2.2 + (X.dith4(x, y) - 0.5) * 0.45), 0, 2);
              bg[y * n + x] = VR.void[v];
            } else {
              const dep = (y - hy) / (n - hy);
              const v = clamp(Math.floor((1 - dep) * 1.6 + (X.dith4(x, y) - 0.5) * 0.35), 0, 1);
              bg[y * n + x] = VR.void[v];
            }
          }
          softGlow(g0, cx, hy - 1, 22, VR.neon[2], 0.34);
          // Crisp void stars above horizon
          const stars = [];
          for (let k = 0; k < 22; k++) {
            const sx = LR.int(1, n - 2), sy = LR.int(1, hy - 6);
            stars.push({ x: sx, y: sy, ph: LR.range(0, TAU) });
          }
          // Horizon landmark (Sliced Sun / Data Spires / Ring Gate)
          if (horK === 'Sliced Sun') {
            const sr = 12, sy0 = hy - 2;
            for (let y = sy0 - sr; y < hy; y++) for (let x = cx - sr; x <= cx + sr; x++) {
              if (x < 0 || x >= n || y < 0) continue;
              const dx = x + 0.5 - cx, dy = y + 0.5 - sy0;
              if (dx * dx + dy * dy > sr * sr) continue;
              if (y === hy - 2 || y === hy - 5 || y === hy - 8) continue; // iconic sliced voids
              const t0 = clamp((y - (sy0 - sr)) / (sr * 1.15), 0, 1);
              bg[y * n + x] = t0 < 0.25 ? VR.neon[4] : t0 < 0.55 ? VR.acc[3] : t0 < 0.82 ? VR.acc[2] : VR.acc[1];
            }
          } else if (horK === 'Data Spires') {
            for (let x = 0; x < n; x++) {
              const peak = Math.floor(
                8 * Math.max(0, 1 - Math.abs(x - 8) / 8) +
                11 * Math.max(0, 1 - Math.abs(x - 41) / 8) +
                6 * Math.max(0, 1 - Math.abs(x - 25) / 14) +
                3 * Math.abs(Math.sin(x * 0.45 + lseed))
              );
              const top = Math.max(7, hy - 2 - peak);
              for (let y = top; y < hy; y++) {
                bg[y * n + x] = y === top ? VR.acc[3] : (y === top + 1 || (x % 5 === 0 && (y - top) % 3 === 0)) ? VR.acc[1] : VR.void[0];
              }
            }
          } else {
            // Glowing polygonal Ring Gate behind the tank
            for (let y = 2; y < hy; y++) for (let x = 2; x < n - 2; x++) {
              const dx = Math.abs(x + 0.5 - cx), dy = Math.abs(y + 0.5 - (cy - 1));
              const hd = Math.max(dx * 0.88 + dy * 0.48, dy);
              if (hd > 17.6 && hd < 19.3) bg[y * n + x] = hd > 18.4 ? VR.acc[3] : VR.acc[2];
              else if (hd > 15.2 && hd < 16.0) bg[y * n + x] = VR.neon[2];
            }
          }
          // Glowing perspective wireframe floor: radial lines converging to vanishing point (cx, hy - 3)
          for (let ray = -6; ray <= 6; ray++) {
            const xBot = cx + ray * 9.5;
            for (let y = hy + 1; y < n; y++) {
              const u = (y - (hy - 3)) / (n - (hy - 3));
              const x = Math.round(cx + (xBot - cx) * u);
              if (x >= 0 && x < n) {
                const c = u > 0.62 ? VR.neon[3] : u > 0.32 ? VR.neon[2] : VR.neon[1];
                bg[y * n + x] = c;
              }
            }
          }
          // Blazing electric horizon line
          for (let x = 0; x < n; x++) {
            bg[(hy - 1) * n + x] = mix(bg[(hy - 1) * n + x], VR.neon[2], 0.55);
            bg[hy * n + x] = VR.neon[4];
            bg[(hy + 1) * n + x] = VR.neon[2];
          }
          // Hover projection emitter pad on the cyber-grid floor
          K.ell(g0, cx, 43.5, 13.5, 2.8, (x, y, nx, ny) => {
            const r2 = nx * nx + ny * ny;
            return r2 > 0.68 ? VR.neon[4] : r2 > 0.35 ? VR.neon[2] : mix(VR.void[0], VR.neon[1], 0.5);
          });
          // Tank containment mask (distinct crisp hard-light vessel geometry per Horizon!)
          const rx = horK === 'Ring Gate' ? 15.8 : 14.5, ry = horK === 'Ring Gate' ? 11.8 : 13.8;
          const inTank = (x, y) => {
            const dx = (x + 0.5 - cx), dy = (y + 0.5 - cy);
            if (horK === 'Data Spires') return Math.abs(dy) <= 13.2 && Math.abs(dx) * 0.86 + Math.abs(dy) * 0.5 <= 14.2;
            if (horK === 'Ring Gate') return Math.pow(Math.abs(dx / rx), 2.8) + Math.pow(Math.abs(dy / ry), 2.8) <= 1;
            return (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry) <= 1;
          };
          // Dark tinted interior + crisp wireframe contours + front specular scan-bars
          const tankFront = [], tankInterior = [];
          for (let y = 6; y < 40; y++) for (let x = 6; x < n - 6; x++) {
            const i = y * n + x;
            if (!inTank(x, y)) continue;
            const dx = x + 0.5 - cx, dy = y + 0.5 - cy;
            const edge = !inTank(x - 1, y) || !inTank(x + 1, y) || !inTank(x, y - 1) || !inTank(x, y + 1);
            const innerEdge = !edge && (!inTank(x - 2, y) || !inTank(x + 2, y) || !inTank(x, y - 2) || !inTank(x, y + 2));
            if (edge) {
              tankFront.push(i, (dx - dy < -4) ? WHITE : VR.neon[4]);
              bg[i] = VR.neon[3];
            } else {
              // Dark high-contrast translucent hardlight chamber so neon fish blaze!
              bg[i] = mix(bg[i], VR.void[0], 0.78);
              if (innerEdge) bg[i] = mix(bg[i], VR.neon[2], 0.6);
              // Subtle wireframe latitude & longitude grid inside vessel
              if (Math.abs(dy) < 0.6 || Math.abs(Math.abs(dy) - 6.5) < 0.55 || Math.abs(dx) < 0.55) {
                bg[i] = mix(bg[i], VR.neon[1], 0.55);
              }
              if (dx < -4 && dy < -3 && Math.abs(dx - dy + 2) < 1.2) tankFront.push(i, mix(VR.neon[4], WHITE, 0.7));
              tankInterior.push(x, y);
            }
          }
          // Subtle neon vertical levitation beam connecting floor pad to tank bottom
          for (let y = 36; y < 43; y++) for (let x = cx - 7; x <= cx + 7; x++) {
            if (Math.abs(x - cx) === 6 || Math.abs(x - cx) === 2) bg[y * n + x] = mix(bg[y * n + x], VR.neon[2], 0.45);
          }
          const nFish = swimK === 'Vector Trio' ? 3 : 2;
          const fishC = Array.from({ length: nFish }, (_, k) => ({
            a: (k / nFish) * TAU + LR.range(0, 1.5),
            ax: (horK === 'Ring Gate' ? 9.5 : 7.8) * (k === 0 ? 1 : 0.82),
            ym: cy + (k - (nFish - 1) / 2) * 5.2,
            w: (0.72 + k * 0.16) * (k % 2 ? -1 : 1),
            ph: LR.range(0, TAU),
            px: cx + (k ? -4 : 4), py: cy + (k ? 3 : -2), vx: k % 2 ? -1 : 1, f: k % 2 ? -1 : 1,
            k, trails: [], boost: 0
          }));
          const waves = [];
          let last = 0;
          return (t) => {
            const dt = clamp(t - last, 0, 0.25); last = t;
            for (const tp of g.input.taps()) {
              waves.push({ x: clamp(tp.x * n, 6, n - 7), y: clamp(tp.y * n, 6, n - 7), t0: t });
              for (const fi of fishC) fi.boost = 1.4;
            }
            d.set(bg);
            // Scrolling perspective horizontal grid scanlines on floor (fast!)
            for (let k = 0; k < 5; k++) {
              const ph = frac(k / 5 + t * 0.45);
              const gy = hy + 1 + Math.floor(ph * ph * (n - hy - 1));
              if (gy > hy && gy < n) {
                const col = ph > 0.65 ? VR.neon[3] : ph > 0.32 ? VR.neon[2] : VR.neon[1];
                for (let x = 0; x < n; x++) {
                  if (gy >= 41 && gy <= 45 && Math.abs(x - cx) < 13) continue;
                  d[gy * n + x] = mix(d[gy * n + x], col, 0.72);
                }
              }
            }
            // Twinkling stars
            for (const st of stars) {
              const tw = Math.sin(t * 2.8 + st.ph);
              if (tw > 0.15 && !inTank(st.x, st.y)) put(g, st.x, st.y, tw > 0.75 ? WHITE : VR.neon[3]);
            }
            // Animated horizontal holo-scanline inside tank
            const scanY = Math.round(cy - ry + 2 + frac(t * 0.55) * (ry * 2 - 4));
            for (let x = cx - 15; x <= cx + 15; x++) {
              if (inTank(x, scanY)) d[scanY * n + x] = mix(d[scanY * n + x], VR.neon[3], 0.35);
            }
            const lure = g.input.down && g.input.inside ? { x: clamp(g.input.x * n, cx - 10, cx + 10), y: clamp(g.input.y * n, cy - 8, cy + 8) } : null;
            // Razor-lit neon swimmers + hard-light ribbon trails
            for (const fi of fishC) {
              fi.boost = Math.max(0, fi.boost - dt);
              fi.a += fi.w * (1 + fi.boost * 1.1) * dt;
              let tx = lure ? lure.x + Math.cos(fi.a * 2 + fi.k * 2.2) * 3.5 : cx + Math.cos(fi.a) * fi.ax;
              let ty = lure ? lure.y + Math.sin(fi.a * 2 + fi.k * 2.2) * 2.5 : fi.ym + Math.sin(t * 1.2 + fi.ph) * 2.4;
              tx = clamp(tx, cx - 9, cx + 9); ty = clamp(ty, cy - 8, cy + 8);
              const k = 1 - Math.exp(-dt * (lure ? 5.5 : 4.2));
              const nx = fi.px + (tx - fi.px) * k;
              fi.vx = dt > 0 ? (nx - fi.px) / dt : fi.vx;
              fi.px = nx; fi.py += (ty - fi.py) * k;
              if (fi.vx > 0.7) fi.f = 1; else if (fi.vx < -0.7) fi.f = -1;
              fi.trails.push(fi.px - fi.f * 4.5, fi.py);
              if (fi.trails.length > 22) fi.trails.splice(0, 2);
              for (let j = 0; j < fi.trails.length; j += 2) {
                const u = (j + 2) / fi.trails.length;
                const txp = Math.round(fi.trails[j]), typ = Math.round(fi.trails[j + 1]);
                if (inTank(txp, typ)) {
                  d[typ * n + txp] = u > 0.8 ? WHITE : mix(d[typ * n + txp], u > 0.45 ? VR.hi : VR.trail, u * 0.9);
                  if (u > 0.55 && inTank(txp, typ + 1)) d[(typ + 1) * n + txp] = mix(d[(typ + 1) * n + txp], VR.trail, u * 0.55);
                }
              }
              const s = Math.abs(fi.vx) < 1.0 ? FB_SPR[2] : FB_SPR[((t * 7 + fi.k) | 0) & 1];
              const x0 = Math.round(fi.px - s.w / 2), y0 = Math.round(fi.py - s.h / 2);
              const isApex = swimK === 'Apex Glitch' && fi.k === 0;
              K.blit(Lf, s, x0, y0, (ch, q, rr) => {
                if (ch === 69) return WHITE;
                if (ch === 84 || ch === 100 || ch === 102) return isApex ? VR.neon[4] : VR.hi;
                if (rr <= 1) return isApex ? WHITE : VR.hi;
                if (rr >= 5 || ch === 108) return isApex ? VR.neon[3] : VR.edge;
                return (q === 6 && rr === 3) ? VR.neon[4] : (q === 5 && rr === 2) ? VR.edge : VR.core;
              }, fi.f < 0);
              commitBox(g, Lf, VR.void[0], x0 - 1, y0 - 1, x0 + s.w, y0 + s.h);
            }
            // Tap shockwave rings
            for (let k = waves.length - 1; k >= 0; k--) {
              const wv = waves[k], u = t - wv.t0;
              if (u > 0.9) { waves.splice(k, 1); continue; }
              const rad = 2 + u * 22;
              for (let a = 0; a < 20; a++) {
                const th = (a / 20) * TAU;
                const wx = Math.round(wv.x + Math.cos(th) * rad), wy = Math.round(wv.y + Math.sin(th) * rad);
                if (wx >= 0 && wx < n && wy >= 0 && wy < n) d[wy * n + wx] = u < 0.35 ? WHITE : VR.neon[4];
              }
            }
            // Drag vector crosshair reticle
            if (lure) {
              const lx = Math.round(lure.x), ly = Math.round(lure.y);
              put(g, lx, ly, WHITE);
              for (const [dx, dy] of [[2, 0], [-2, 0], [0, 2], [0, -2], [3, 0], [-3, 0]]) put(g, lx + dx, ly + dy, VR.acc[3]);
            }
            for (let k = 0; k < tankFront.length; k += 2) d[tankFront[k]] = tankFront[k + 1];
          };
        }

        // ---- LEG 2: PLATINUM VAULT (Metal · Brushed Platinum & Carbon) ----
        const accK = wpick(LR, [['Ice Cyan', 3], ['Crimson Laser', 3], ['Solar Amber', 3]]);
        const chasK = wpick(LR, [['Monolith Slab', 3], ['Turbine Ring', 3], ['Hex Vault', 3]]);
        const finK = wpick(LR, [['Mirror Chrome', 3], ['Titanium Brushed', 3], ['Dark Rhodium', 3]]);
        T(g, 'Accent', accK); T(g, 'Chassis', chasK); T(g, 'Finish', finK); T(g, 'Vessel', 'Platinum Chamber');
        const CARB = pal('#0a0e16 #121824 #1b2334 #283348');
        const PLAT = {
          'Mirror Chrome': pal('#1c2434 #46546c #8a9ab6 #ccd8ec #f0f6ff #ffffff'),
          'Titanium Brushed': pal('#18202c #3c485a #748298 #b2becd #dfe9f5 #f8fcff'),
          'Dark Rhodium': pal('#121622 #2a3246 #546078 #8fa0bc #d6e4f8 #ffffff'),
        }[finK];
        const LED = {
          'Ice Cyan': { core: hx('#e8feff'), hi: hx('#40eeff'), mid: hx('#1084ac'), fluid: pal('#071322 #0c2136 #143552 #225074 #5eaed0') },
          'Crimson Laser': { core: hx('#ffe8ee'), hi: hx('#ff2c52'), mid: hx('#9c1430'), fluid: pal('#0c0e1a #14182a #1f243c #323654 #6e6c8e') },
          'Solar Amber': { core: hx('#fff6d8'), hi: hx('#ffaa20'), mid: hx('#a85c10'), fluid: pal('#090e1a #111a2c #1b2840 #2a3e5e #5c789c') },
        }[accK];
        const cx = 25, cy = 22.5;
        // Matte woven carbon-fiber twill backdrop with machined seams & corner hex bolts
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          const twill = ((x + y) & 3) < 2 ? 1 : 0;
          const weave = (((x >> 1) + (y >> 1)) & 1) ? twill : 1 - twill;
          let c = CARB[weave ? 1 : 0];
          if (x === 4 || x === n - 5 || y === 4 || y === 42) c = CARB[2];
          if (x === 3 || x === n - 4 || y === 3) c = CARB[0];
          bg[y * n + x] = c;
        }
        // Subtle diagonal studio key reflection on top wall panel + corner machined pins
        for (const [bx, by] of [[6, 6], [n - 7, 6], [6, 39], [n - 7, 39]]) {
          put(g0, bx, by, PLAT[3]); put(g0, bx + 1, by + 1, CARB[0]);
        }
        // Heavy machined carbon & platinum plinth with reflected LED spill
        rect(g0, 9, 40, 32, 6, CARB[2]);
        rect(g0, 10, 40, 30, 1, PLAT[4]);
        rect(g0, 11, 41, 28, 1, PLAT[2]);
        rect(g0, 13, 46, 7, 3, CARB[0]); rect(g0, 30, 46, 7, 3, CARB[0]);
        for (let x = 15; x <= 34; x++) {
          const al = 1 - Math.abs(x - cx) / 11;
          put(g0, x, 42, mix(CARB[1], LED.hi, al * 0.7));
          put(g0, x, 43, mix(CARB[1], LED.mid, al * 0.45));
        }
        // Precision machined vessel geometry (Monolith Slab / Turbine Ring / Hex Vault)
        const sdOuter = (x, y) => {
          const dx = Math.abs(x + 0.5 - cx), dy = Math.abs(y + 0.5 - cy);
          if (chasK === 'Monolith Slab') return Math.max(dx / 18.2, dy / 14.2, (dx + dy) / 28.5);
          if (chasK === 'Hex Vault') return Math.max(dy / 14.8, (dx * 0.866 + dy * 0.5) / 16.2);
          return Math.hypot(dx, dy) / 16.8;
        };
        const sdInner = (x, y) => {
          const dx = Math.abs(x + 0.5 - cx), dy = Math.abs(y + 0.5 - cy);
          if (chasK === 'Monolith Slab') return Math.max(dx / 13.8, dy / 10.0, (dx + dy) / 21.5);
          if (chasK === 'Hex Vault') return Math.max(dy / 11.2, (dx * 0.866 + dy * 0.5) / 12.2);
          return Math.hypot(dx, dy) / 12.6;
        };
        const ledCells = [], glintCells = [], chamberMask = new Uint8Array(n * n);
        for (let y = 5; y < 41; y++) for (let x = 4; x < n - 4; x++) {
          const i = y * n + x, dx = x + 0.5 - cx, dy = y + 0.5 - cy;
          const so = sdOuter(x, y), si = sdInner(x, y);
          if (so > 1) continue;
          if (si > 1) {
            // Brushed Platinum machined bezel + matte carbon side clamps
            const isClamp = (chasK === 'Monolith Slab' && Math.abs(dx) > 15.6 && Math.abs(dy) < 6)
              || (chasK === 'Turbine Ring' && ((Math.abs(dx) < 2.2 && Math.abs(dy) > 13.8) || (Math.abs(dy) < 2.2 && Math.abs(dx) > 13.8)))
              || (chasK === 'Hex Vault' && Math.abs(dy) < 3 && Math.abs(dx) > 14.5);
            if (isClamp) {
              bg[i] = ((x + y) & 1) ? CARB[2] : CARB[1];
              continue;
            }
            // Razor-sharp anisotropic specular chrome bands + brushed horizontal grain!
            const ang = Math.atan2(dy, dx);
            const sheen = Math.sin(ang * 2 - 0.85) * 0.52 + (-dx - dy) / 30;
            const brush = (K.hash(x >> 2, y, lseed) - 0.5) * 0.28;
            const diag = dx * 0.72 + dy * 0.72;
            const razor = (Math.abs(diag + 5.5) < 1.15 && dy < 4) || (Math.abs(diag - 10.5) < 0.95 && dy > -4);
            let c;
            if (so > 0.93) c = (-dx - dy > 2) ? PLAT[4] : PLAT[0];
            else if (si < 1.07 && chasK !== 'Monolith Slab') c = PLAT[1];
            else if (razor) { c = PLAT[5]; glintCells.push(i); }
            else {
              const idx = clamp(Math.floor(2.4 + sheen * 2.0 + brush), 0, 4);
              c = PLAT[idx];
            }
            bg[i] = c;
            // ONE razor-bright LED accent recessed cleanly along bezel channel
            const isLed = (chasK === 'Monolith Slab' && Math.abs(dx) < 10.5 && (Math.abs(Math.abs(dy) - 11.3) < 0.65))
              || (chasK === 'Turbine Ring' && si > 1.0 && si < 1.09 && Math.abs(dx) > 2.2 && Math.abs(dy) > 2.2)
              || (chasK === 'Hex Vault' && si > 1.0 && si < 1.1 && ((dx < 0 && dy > 2) || (dx > 0 && dy < -2)));
            if (isLed) { bg[i] = LED.hi; ledCells.push(i, x, y); }
          } else {
            chamberMask[i] = 1;
            const v = clamp(Math.floor(3.2 - si * 1.9 - (dy / 16) * 0.8 + (X.dith4(x, y) - 0.5) * 0.35), 0, 4);
            bg[i] = LED.fluid[v];
            // Subtle crisp inner glass rim highlight
            if (si > 0.88 && dx < 0 && dy < 0) bg[i] = mix(bg[i], PLAT[4], 0.45);
          }
        }
        // Subtle LED glow reflection on top/bottom inside fluid
        softGlow(g0, cx, cy - 10, 8, LED.hi, 0.24);
        softGlow(g0, cx, cy + 10, 8, LED.hi, 0.24);
        const nFish = finK === 'Dark Rhodium' ? 3 : 2;
        const fishC = Array.from({ length: nFish }, (_, k) => ({
          a: k * 2.4 + LR.range(0, 2), ax: chasK === 'Monolith Slab' ? 8.2 : 6.4,
          ym: cy + (k - (nFish - 1) / 2) * 4.6,
          w: (0.65 + k * 0.14) * (k % 2 ? -1 : 1),
          px: cx + (k ? -3 : 3), py: cy + (k ? 2 : -2), vx: 1, f: 1, k
        }));
        const bubbles = [], sonars = [];
        let last = 0, bk = 0, pulse = 0;
        return (t) => {
          const dt = clamp(t - last, 0, 0.25); last = t;
          for (const tp of g.input.taps()) {
            pulse = 1.6;
            const tx = clamp(tp.x * n, cx - 9, cx + 9), ty = clamp(tp.y * n, cy - 7, cy + 7);
            sonars.push({ x: tx, y: ty, t0: t });
            for (let k = 0; k < 6; k++) bubbles.push({ x: tx + (K.hash(bk++, k, lseed) - 0.5) * 8, y: cy + 8, v: 6 + K.hash(bk, k + 1, lseed) * 4, t0: t });
          }
          pulse = Math.max(0, pulse - dt);
          d.set(bg);
          // Crisp animated LED breathing & tap diagnostics sweep
          const sweepX = cx + Math.sin(t * 2.2) * 14;
          for (let k = 0; k < ledCells.length; k += 3) {
            const idx = ledCells[k], lx = ledCells[k + 1];
            const hot = pulse > 0 ? Math.abs(lx - (cx + Math.sin(t * 10) * 12)) < 4 : Math.abs(lx - sweepX) < 3.5;
            d[idx] = hot ? LED.core : LED.hi;
          }
          // Subtle chrome micro-bubbles
          if (Math.floor(t * 2.8) !== Math.floor((t - dt) * 2.8)) {
            bubbles.push({ x: cx + (K.hash(bk++, 1, lseed) - 0.5) * 14, y: cy + 9, v: 4.5, t0: t });
          }
          for (let k = bubbles.length - 1; k >= 0; k--) {
            const b = bubbles[k], by = Math.round(b.y - (t - b.t0) * b.v), bx = Math.round(b.x);
            if (by < 5 || by >= n || !chamberMask[by * n + bx]) { bubbles.splice(k, 1); continue; }
            d[by * n + bx] = PLAT[5];
            if (bx + 1 < n && chamberMask[by * n + bx + 1]) d[by * n + bx + 1] = LED.hi;
          }
          // Sonar rings inside fluid on tap
          for (let k = sonars.length - 1; k >= 0; k--) {
            const sn = sonars[k], u = t - sn.t0;
            if (u > 0.85) { sonars.splice(k, 1); continue; }
            const rad = 1.5 + u * 14;
            for (let a = 0; a < 18; a++) {
              const th = (a / 18) * TAU, sx = Math.round(sn.x + Math.cos(th) * rad), sy = Math.round(sn.y + Math.sin(th) * rad);
              if (sx >= 0 && sx < n && sy >= 0 && sy < n && chamberMask[sy * n + sx]) d[sy * n + sx] = u < 0.35 ? LED.core : LED.hi;
            }
          }
          const lure = g.input.down && g.input.inside ? { x: clamp(g.input.x * n, cx - 9, cx + 9), y: clamp(g.input.y * n, cy - 7, cy + 7) } : null;
          if (lure) {
            pulse = Math.max(pulse, 0.8);
            const lx = Math.round(lure.x), ly = Math.round(lure.y);
            put(g, lx, ly, WHITE);
            for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (chamberMask[(ly + dy) * n + lx + dx]) put(g, lx + dx, ly + dy, LED.hi);
          }
          // Liquid-chrome / brushed-platinum cyber fish with single razor LED eye & spine accent
          for (const fi of fishC) {
            fi.a += fi.w * (1 + pulse * 0.7) * dt;
            const tx = lure ? lure.x + (fi.k ? -3 : 3) : cx + Math.cos(fi.a) * fi.ax;
            const ty = lure ? lure.y + (fi.k - 0.5) * 3 : fi.ym + Math.sin(t * 1.1 + fi.k * 2.1) * 2.0;
            const k = 1 - Math.exp(-dt * 4.5);
            const nx = fi.px + (tx - fi.px) * k;
            fi.vx = dt > 0 ? (nx - fi.px) / dt : fi.vx;
            fi.px = nx; fi.py += (ty - fi.py) * k;
            if (fi.vx > 0.7) fi.f = 1; else if (fi.vx < -0.7) fi.f = -1;
            const s = Math.abs(fi.vx) < 1.0 ? FB_SPR[2] : FB_SPR[((t * 8 + fi.k) | 0) & 1];
            const x0 = Math.round(fi.px - s.w / 2), y0 = Math.round(fi.py - s.h / 2);
            const darkBody = finK === 'Titanium Brushed';
            K.blit(Lf, s, x0, y0, (ch, q, rr) => {
              if (ch === 69) return LED.core;
              if (ch === 84 || ch === 100 || ch === 102) return (q & 1) ? LED.hi : PLAT[4];
              if (rr <= 1) return PLAT[5]; // blazing mirror specular dorsal ridge!
              if (rr === 2) return darkBody ? PLAT[2] : PLAT[4];
              if (rr === 3 && q >= 4 && q <= 8) return darkBody ? LED.hi : PLAT[2];
              if (ch === 108) return PLAT[4]; // sharp underbelly reflection
              return darkBody ? CARB[2] : PLAT[1];
            }, fi.f < 0);
            commitBox(g, Lf, CARB[0], x0 - 1, y0 - 1, x0 + s.w, y0 + s.h);
          }
          // Razor diagonal glass specular glint over chamber
          put(g, cx - 8, cy - 6, WHITE); put(g, cx - 7, cy - 7, WHITE); put(g, cx - 9, cy - 4, PLAT[4]);
        };
      }

      // -----------------------------------------------------------------------
      // STANDARD FISH BOWL (Rich Structural & Atmospheric Variety)
      // -----------------------------------------------------------------------
      const rf = rareOf(g, 'Fish Bowl', 'Sunken Treasure', 'Curious Paw');
      const seed = R.int(1, 99999);
      const fishK = chooseU(g, mixU(seed, 112), 'Orange', [['Orange', 32], ['Calico', 22], ['Red Cap', 18], ['Gold', 16], ['Telescope', 7], ['Koi', 5]]);
      const vesselK = chooseU(g, mixU(seed, 137), 'Round', [['Round', 45], ['Drum', 25], ['Tall', 20], ['Pedestal', 10]]);
      const lightK = chooseU(g, mixU(seed, 122), 'Morning', [['Morning', 32], ['Golden', 24], ['Rainy', 20], ['Lamp', 24]]), L = FB_LIGHT[lightK];
      const decorK = chooseU(g, mixU(seed, 151), 'Kelp', [['Kelp', 38], ['Castle', 24], ['Driftwood', 20], ['Treasure', 10], ['Lotus', 8]]);
      const wallK = choose(g, R, 'Sage', [['Sage', 24], ['Cream', 22], ['Blue', 20], ['Rose', 18], ['Terracotta', 16]]);
      const gravK = choose(g, R, 'Blue', [['Blue', 28], ['Sand', 28], ['Pink', 22], ['Pebble', 22]]);
      const propK = choose(g, R, 'Fern', [['Fern', 26], ['Books', 24], ['Shell', 18], ['Teacups', 18], ['None', 14]]);
      const wallPat = g.home ? 'Plain' : wpick(R, [['Plain', 45], ['Stripes', 25], ['Wainscot', 20], ['Tiles', 10]]);
      const count = g.home ? 2 : wpick(R, [[1, 25], [2, 50], [3, 25]]);
      T(g, 'Fish', fishK); T(g, 'Vessel', vesselK); T(g, 'Light', lightK); T(g, 'Decor', decorK); T(g, 'Swimmers', String(count));
      T(g, 'Rare Find', rf.label);
      const rfPawGinger = rf.tier === 2 ? rf.R.bool() : true;

      const ls = g.home ? -1 : R.sign();
      const sink = c => mix(mix(c, L.key, L.warm * 0.5), L.amb, L.sink), sinkR = r => r.map(sink);
      const W = sinkR(FB_WALLS[wallK]), wood = sinkR(FB_WOOD), frame = sinkR(FB_FRAME), plant = sinkR(FB_PLANT), grav = sinkR(FB_GRAVEL[gravK]);
      const water = FB_WATER.map(c => mix(c, L.amb, L.sink * 0.42)), glass = mix(FB_GLASS, L.key, 0.22);

      // Vessel geometry varies genuinely across Round, Drum, Tall, Pedestal!
      const sy = g.home ? 41 : R.int(40, 42);
      const baseY = vesselK === 'Pedestal' ? sy - 3 : sy + 3;
      const rx = vesselK === 'Tall' ? 12.2 : vesselK === 'Drum' ? 16.8 : vesselK === 'Pedestal' ? 14.2 : (g.home ? 15.2 : R.range(14, 16.2));
      const ry = vesselK === 'Tall' ? 16.5 : vesselK === 'Drum' ? 13.8 : vesselK === 'Pedestal' ? 13.5 : rx;
      const cx = Math.round(n / 2 - ls * (g.home ? 2 : R.range(0, 3))) + 0.5;
      const cy = baseY - ry * 0.86;
      const topY = Math.round(cy - ry * (vesselK === 'Tall' ? 0.86 : 0.78));
      const lipW = rx * Math.sqrt(Math.max(0.18, 1 - (vesselK === 'Tall' ? 0.72 : 0.62)));
      const wl = Math.round(cy - ry * (vesselK === 'Tall' ? 0.52 : 0.42));

      const bg = new Uint32Array(n * n), g0 = { n, d: bg };
      // Wall with optional wallpaper stripes, wainscot, or kitchen tile backsplash
      for (let y = 0; y < sy; y++) for (let x = 0; x < n; x++) {
        const u = ls < 0 ? x / n : 1 - x / n, v = 2.6 - u * 1.4 - (lightK === 'Lamp' ? 0 : y / sy * 0.25);
        const b = clamp(Math.floor(v), 0, 3), bl = clamp(Math.floor(v + (ls < 0 ? 1.4 / n : -1.4 / n)), 0, 3);
        let c = W[b !== bl && ((x + y) & 1) ? bl : b];
        if (wallPat === 'Stripes' && (x % 6 < 2)) c = W[clamp(b + 1, 0, 4)];
        else if (wallPat === 'Wainscot') {
          if (y === sy - 12) c = W[3];
          else if (y === sy - 11) c = W[0];
          else if (y > sy - 11) c = (x % 5 === 0) ? W[0] : W[clamp(b - 1, 0, 3)];
        } else if (wallPat === 'Tiles' && y > sy - 18) {
          const seam = (x % 6 === 0) || ((y - (sy - 18)) % 4 === 0);
          c = seam ? W[0] : W[clamp(b + 1, 0, 4)];
        }
        bg[y * n + x] = c;
      }

      const winW = Math.max(7, Math.round(cx - rx - 2));
      const win = { x0: ls < 0 ? -3 : n - winW, x1: ls < 0 ? winW : n + 3, y0: R.int(3, 6), y1: sy };
      const winPaneCells = [];
      if (L.sky) {
        const midY = Math.round((win.y0 + win.y1) / 2) - 2;
        const pane = (x, y) => x > win.x0 + 1 && x < win.x1 - 2 && y > win.y0 + 1 && y < win.y1 - 1 && Math.abs(y - midY) > 0 && x !== Math.round((win.x0 + win.x1) / 2);
        for (let y = win.y0; y < win.y1; y++) for (let x = Math.max(0, win.x0); x < Math.min(n, win.x1); x++) {
          let c;
          if (pane(x, y)) {
            const v = (y - win.y0) / (win.y1 - win.y0);
            c = L.sky[clamp(Math.floor(v * 3 + (X.dith4(x, y) - 0.5) * 0.6), 0, 2)];
            const hedge = win.y1 - 5 - Math.round(2 * Math.sin(x * 0.9 + seed) + 1.5 * K.hash(x >> 1, 7, seed));
            if (y > hedge) c = y === hedge + 1 ? mix(hx('#6aa04a'), L.key, 0.3) : K.hash(x, y, seed) < 0.3 ? hx('#3e7a3a') : hx('#2e6430');
            if (lightK === 'Golden' && y > hedge) c = mix(c, hx('#e08850'), 0.3);
            if (L.rain) winPaneCells.push(x, y);
          } else c = (x === win.x0 + 1 || y === win.y0 + 1) ? frame[1] : frame[2];
          if (!pane(x, y) && (x === win.x1 - 1 || y === win.y1 - 1)) c = frame[3];
          bg[y * n + x] = c;
        }
      } else {
        const lx = ls < 0 ? 4 : n - 5, top = 7;
        softGlow(g0, lx, top + 8, 28, L.key, 0.44);
        for (let y = top; y < top + 9; y++) {
          const w = 4 + (y - top) * 0.55;
          for (let x = Math.round(lx - w); x <= Math.round(lx + w); x++) {
            put(g0, x, y, y === top + 8 ? hx('#ffe6a8') : y === top ? hx('#a8703e') : (x - lx) * ls < 0 ? hx('#dda664') : hx('#c08448'));
          }
        }
        rect(g0, lx - 1, top + 9, 2, sy - top - 11, hx('#6a4a2e'));
        K.ell(g0, lx, sy - 1, 4, 2.2, hx('#7a5634'));
      }

      shelf(g0, sy, sy + 6, wood, seed, (x, y) => {
        const c = K.hash((x + y * 7) >> 3, y, seed) < 0.22 ? wood[2] : wood[3];
        const u = ls < 0 ? x / n : 1 - x / n;
        return u < 0.35 ? mix(c, L.key, 0.18) : c;
      });

      // Side prop
      const ps = -ls, px0 = ps > 0 ? Math.round(cx + rx - 5) : Math.round(cx - rx + 5);
      if (propK === 'Fern') {
        const pc = Math.round(px0 + ps * 4), Pp = pal('#4a2014 #8a3e22 #b85e34 #d8844e').map(sink);
        for (let y = sy - 6; y < sy + 2; y++) { const w = 4 - (y - (sy - 6)) * 0.3; for (let x = Math.round(pc - w); x <= Math.round(pc + w); x++) put(g0, x, y, y === sy - 6 ? Pp[3] : (x - pc) * ls > 0 ? Pp[2] : Pp[1]); }
        for (let k = 0; k < 7; k++) { const a = -Math.PI / 2 + (k - 3) * 0.38, len = 9 - Math.abs(k - 3); for (let q = 0; q < len; q++) { const x = Math.round(pc + Math.cos(a) * q * 1.1), y = Math.round(sy - 7 + Math.sin(a) * q + q * q * 0.04 * Math.abs(k - 3)); put(g0, x, y, q % 2 ? plant[2] : plant[1]); if (q > 1 && q % 2) put(g0, x + (k < 3 ? -1 : 1), y, plant[3]); } }
      } else if (propK === 'Books') {
        const BK = [pal('#4a1a1e #8a3436 #b85a50'), pal('#1a2e4a #2e5486 #5a80b0'), pal('#2a3e22 #4a6a36 #78985a'), pal('#4a3a1a #8a6a2a #c09a48')].map(sinkR);
        let y = sy + 1, k = 0;
        for (const h of [3, 2, 3]) { const b = BK[(k + seed) % 4], w = 13 - k * 2, x0 = ps > 0 ? n - w + k : -k; rect(g0, x0, y - h, w, h, b[1]); rect(g0, x0, y - h, w, 1, b[2]); rect(g0, x0 + (ps > 0 ? 1 : w - 2), y - h + 1, 1, h - 1, hx('#e8dcc0')); y -= h; k++; }
      } else if (propK === 'Shell') {
        const sc2 = Math.round(px0 + ps * 5), S = pal('#8a5a4a #d49a84 #f4d0bc #fff0e4').map(sink);
        K.ell(g0, sc2, sy + 1, 4, 3, (x, y, nx, ny) => (ny < -0.2 ? (Math.abs(Math.round(nx * 4)) % 2 ? S[2] : S[3]) : ((x + y) % 2 ? S[1] : S[2])));
      } else if (propK === 'Teacups') {
        const tc = Math.round(px0 + ps * 5), Tc = pal('#465a78 #7a94b4 #c2d4e8 #eef4fa').map(sink);
        rect(g0, tc - 3, sy - 2, 6, 4, Tc[1]); rect(g0, tc - 3, sy - 2, 6, 1, Tc[3]);
        rect(g0, tc - 2, sy - 5, 5, 3, Tc[2]); rect(g0, tc - 2, sy - 5, 5, 1, Tc[3]);
        put(g0, tc + 3, sy - 1, Tc[2]); put(g0, tc + 3, sy - 4, Tc[2]);
      }

      // Shadow on sill
      const shx = cx - ls * rx * 0.72;
      K.ell(g0, shx, sy + 2.5, rx * 0.88, 2.5, (x, y) => mix(bg[y * n + x], L.amb, 0.45));

      // Pedestal stem if Pedestal vessel
      if (vesselK === 'Pedestal') {
        const stemC = mix(glass, water[2], 0.45);
        for (let y = baseY - 1; y <= sy + 3; y++) {
          const hw = y > sy ? 7.5 : y === sy ? 5 : 2.3 + Math.abs(y - (baseY + 2)) * 0.25;
          for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
            const lit = (x - cx) * ls > 0;
            put(g0, x, y, y === sy + 1 ? FB_GLINT : lit ? mix(stemC, FB_GLINT, 0.45) : mix(stemC, L.amb, 0.25));
          }
        }
      }

      // Vessel containment mask
      const inB = (x, y) => {
        if (y < topY || y >= baseY) return false;
        const a = (x + 0.5 - cx) / rx, b = (y + 0.5 - cy) / ry;
        if (vesselK === 'Drum') return Math.pow(Math.abs(a), 2.8) + Math.pow(Math.abs(b), 2.4) <= 1;
        if (vesselK === 'Tall') return a * a * (y < wl ? 1.18 : 0.96) + b * b * 0.92 <= 1;
        return a * a + b * b <= 1;
      };

      const water1 = [], gravTop = new Int16Array(n);
      for (let x = 0; x < n; x++) {
        const nx = (x + 0.5 - cx) / rx;
        gravTop[x] = Math.round(baseY - 3 - 1.4 * Math.max(0, 1 - nx * nx) - (K.hash(x >> 1, 3, seed) < 0.3 ? 1 : 0));
      }
      for (let y = topY; y < baseY; y++) for (let x = 0; x < n; x++) {
        if (!inB(x, y)) continue;
        const i = y * n + x, nx = (x + 0.5 - cx) / rx;
        if (y < wl) { bg[i] = mix(bg[i], glass, 0.14); continue; }
        if (y >= gravTop[x]) {
          const h = K.hash((x + (y & 1)) >> 1, y, seed), top = y === gravTop[x];
          let c = grav[h < 0.4 ? 1 : h < 0.75 ? 0 : 2];
          if (top && h > 0.3) c = grav[2];
          if (!top && K.hash(x, y, seed + 1) < 0.15) c = mix(grav[0], water[0], 0.5);
          bg[i] = nx * ls > 0.2 ? mix(c, L.key, 0.14) : c; continue;
        }
        const dep = (y - wl) / (baseY - wl), lit = nx * ls;
        const v = 3.2 - dep * 2.2 + lit * 0.9 - Math.max(0, Math.abs(nx) - 0.78) * 4;
        bg[i] = mix(water[clamp(Math.floor(v + (X.dith4(x, y) - 0.5) * 0.45), 0, 4)], bg[i], 0.1);
        water1.push(x, y);
      }

      // Underwater decor baked into bg (stone / castle / driftwood / treasure chest / lotus)
      const stx = Math.round(cx + ps * rx * 0.32), Sto = pal('#3a3a46 #5e5e6c #8a8a98 #b4b4c0').map(c => mix(c, water[1], 0.28));
      if (decorK === 'Castle') {
        const cx2 = Math.round(cx + ps * rx * 0.28), by = gravTop[cx2];
        const St = pal('#363846 #5e6274 #8c90a4 #bcc0d0').map(c => mix(c, water[1], 0.25));
        rect(g0, cx2 - 4, by - 8, 8, 8, St[1]);
        rect(g0, cx2 - 4, by - 9, 2, 2, St[2]); rect(g0, cx2 - 1, by - 9, 2, 2, St[2]); rect(g0, cx2 + 2, by - 9, 2, 2, St[2]);
        rect(g0, cx2 - 3, by - 7, 2, 6, St[2]);
        rect(g0, cx2 - 1, by - 4, 2, 4, water[0]); // arch doorway
      } else if (decorK === 'Driftwood') {
        const dw = pal('#3a2414 #624024 #8c6038').map(c => mix(c, water[1], 0.22));
        const dx0 = Math.round(cx - rx * 0.42), by = gravTop[Math.round(cx)];
        for (let q = 0; q < 11; q++) {
          const x = dx0 + q, y = by - 1 - Math.round(Math.sin(q * 0.35) * 3.5 + q * 0.25);
          if (inB(x, y)) { put(g0, x, y, dw[1]); put(g0, x, y - 1, dw[2]); }
          if (q === 4 || q === 7) put(g0, x, y - 2, plant[2]);
        }
      } else if (decorK === 'Treasure') {
        const tx = Math.round(cx + ps * rx * 0.26), by = gravTop[tx];
        const chW = pal('#422410 #78421c #a8642e').map(c => mix(c, water[1], 0.22)), gold = hx('#f8d04c');
        rect(g0, tx - 4, by - 5, 8, 5, chW[1]);
        rect(g0, tx - 4, by - 5, 8, 1, gold);
        rect(g0, tx - 4, by - 3, 8, 1, chW[0]);
        put(g0, tx, by - 3, gold); put(g0, tx - 1, by - 6, gold); put(g0, tx + 1, by - 6, hx('#fff4a8'));
      } else {
        K.ell(g0, stx, baseY - 4, 3.6, 2.2, (x, y, nx, ny) => (nx * ls + ny * -0.8 > 0.5 ? Sto[3] : nx * ls + ny * -0.8 > -0.2 ? Sto[2] : Sto[1]));
      }

      // Water meniscus
      for (let x = 0; x < n; x++) {
        if (inB(x, wl)) bg[wl * n + x] = water[4];
        if (inB(x, wl + 1)) bg[(wl + 1) * n + x] = mix(water[3], water[4], (x + 0.5 - cx) * ls > 0 ? 0.5 : 0);
      }

      // Front glass highlights & lip
      const front = [];
      for (let y = topY - 2; y < baseY + 1; y++) for (let x = 0; x < n; x++) {
        if (y < 0 || y >= n) continue;
        const dx = x + 0.5 - cx, dy = y + 0.5 - cy, rr = Math.hypot(dx / rx, dy / ry), ang = Math.atan2(dy, dx * -ls);
        let c = 0;
        if (inB(x, y)) {
          if (rr > 1 - 1.15 / Math.min(rx, ry)) c = mix(bg[y * n + x], glass, y < wl ? 0.52 : 0.38);
          if (y >= baseY - 1) c = mix(bg[y * n + x], glass, 0.48);
          if (rr > 0.66 && rr < 0.8 && ang < -1.95 && ang > -2.55) c = ang > -2.2 ? FB_GLINT : mix(water[5], FB_GLINT, 0.5);
          else if (rr > 0.66 && rr < 0.76 && ang < -2.75 && ang > -3.0) c = mix(bg[y * n + x], FB_GLINT, 0.68);
          else if (rr > 0.78 && rr < 0.9 && ang > 0.35 && ang < 0.75) c = mix(bg[y * n + x], glass, 0.38);
        }
        const lx = (x + 0.5 - cx) / (lipW + 0.5), ly = (y + 0.5 - topY) / 1.4, e = lx * lx + ly * ly;
        if (e <= 1.2 && e >= 0.48) c = y >= topY ? mix(glass, L.key, 0.22) : mix(bg[y * n + x], glass, 0.52);
        if (c) front.push(y * n + x, c);
      }

      const plants = Array.from({ length: decorK === 'Castle' ? 2 : R.int(2, 3) }, (_, k) => ({
        x: Math.round(cx - ps * rx * (0.48 + k * 0.14)), h: R.int(7, 11), ph: R.range(0, TAU)
      }));

      const fishC = Array.from({ length: count }, (_, k) => {
        const kind = k === 0 || R.bool(0.65) ? fishK : R.pick(Object.keys(FB_FISH)), F = FB_FISH[kind];
        const fs = c => mix(mix(c, L.key, L.warm * 0.35), L.amb, L.sink * 0.15);
        const cols = { b: F.b.map(fs), belly: fs(F.belly), fin: mix(F.fin, water[3], 0.3), eye: F.eye, patch: F.patch, cap: F.cap && fs(F.cap) };
        const a = R.range(0, TAU), ax = rx * R.range(0.32, 0.48);
        const ym = wl + 4 + (gravTop[Math.round(cx)] - wl - 8) * (g.home ? (k ? 0.08 : 0.92) : R.range(0.2, 0.8));
        const w = R.range(0.45, 0.7) * (R.bool(0.3) ? -1 : 1);
        const a0 = g.home ? Math.sign(w) * Math.PI / 2 + (k ? 0.9 : -0.3) - w * 3 : a;
        return { cols, a: a0, ax, ym, w, wy: R.range(0.3, 0.6), ay: g.home ? 1 : R.range(1, 2.2), ph: R.range(0, TAU), px: cx + Math.cos(a0) * ax, py: ym, vx: 0, f: 1, k, sd: R.int(1, 999), dart: 0 };
      });

      const ink = mix(water[0], hx('#1a0c12'), 0.42);
      const drawFish = (fi, x, y, far, t) => {
        const C = fi.cols, turning = Math.abs(fi.vx) < 1.5, s = turning ? FB_SPR[2] : FB_SPR[((t * (fi.dart > 0 ? 11 : 5) + fi.k) | 0) & 1], fl = fi.f < 0;
        const x0 = Math.round(x - s.w / 2), y0 = Math.round(y - s.h / 2);
        K.blit(Lf, s, x0, y0, (ch, q, rr) => {
          const sq = fl ? s.w - 1 - q : q;
          let c;
          switch (ch) {
            case 84: case 100: case 102: c = rr <= 1 || rr >= 5 ? mix(C.fin, water[4], 0.25) : C.fin; break;
            case 69: c = C.eye; break;
            case 108: c = C.belly; break;
            default: c = rr <= 1 ? C.b[3] : rr >= 5 ? C.b[1] : C.b[2];
              if (C.patch) { const h = K.hash(sq >> 1, rr >> 1, fi.sd); if (h < 0.3) c = C.patch[0]; else if (h < 0.44) c = C.patch[1]; }
              if (C.cap && !turning && sq >= 8 && rr <= 3) c = C.cap;
              if (C.cap && turning && rr <= 2) c = C.cap;
          }
          return far ? mix(c, water[2], 0.2) : c;
        }, fl);
        commitBox(g, Lf, far ? mix(ink, water[1], 0.5) : ink, x0 - 1, y0 - 1, x0 + s.w, y0 + s.h);
      };

      const flakes = [], bubbles = [], ripples = [];
      const FLK = [hx('#e04c2c'), hx('#f0bc44'), hx('#7ab04a'), hx('#cc722c')].map(c => mix(c, L.amb, L.sink * 0.35));
      const drop = (tx, t, cnt = 5) => {
        tx = clamp(tx, cx - lipW + 2, cx + lipW - 3);
        for (let k = 0; k < cnt; k++) flakes.push({ x: tx + K.hash(k, (t * 12) | 0, seed) * 6 - 3, y: topY - 2 - K.hash(k, 5, seed) * 3, c: FLK[(k + ((t * 12) | 0)) % 4], t0: t, st: 0 });
      };
      // Precompute caustic stride (every other water cell for crisp 0.25ms frame speed!)
      const caustics = [];
      for (let k = 0; k < water1.length; k += 4) caustics.push(water1[k], water1[k + 1], (water1[k] + 0.5 - cx) / rx);

      let nextFeed = 7 + K.hash(1, 1, seed) * 3, feedK = 0, nextB = 0.5, bk = 0, last = 0, dragTick = 0;
      const spx = 0.5 + 0.5 * Math.sin(seed);
      return (t) => {
        const dt = clamp(t - last, 0, 0.25); last = t;
        for (const tp of g.input.taps()) {
          const tx = tp.x * n, ty = tp.y * n;
          if (inB(Math.round(tx), Math.round(ty)) && ty > wl + 1) {
            // Tap on glass: ripple ring + bubble burst + excited fish dart!
            ripples.push({ x: tx, y: ty, t0: t });
            for (let k = 0; k < 5; k++) bubbles.push({ x: clamp(tx + (K.hash(bk++, k, seed) - 0.5) * 8, cx - rx + 4, cx + rx - 4), y: Math.min(gravTop[clamp(Math.round(tx), 0, n - 1)] - 1, ty + 3), s: k & 1 ? 3 : 2, t0: t, v: 4.5 + K.hash(bk, k + 3, seed) * 3 });
            for (const fi of fishC) fi.dart = 0.9;
          } else {
            drop(tx, t, 6);
            ripples.push({ x: clamp(tx, cx - lipW + 2, cx + lipW - 2), y: wl, t0: t });
          }
        }
        if (t >= nextFeed) { feedK++; drop(cx + (K.hash(feedK, 2, seed) - 0.5) * lipW * 1.4, t); nextFeed = t + 18 + K.hash(feedK, 3, seed) * 8; }
        if (flakes.length > 22) flakes.splice(0, flakes.length - 22);

        d.set(bg);

        // Rainy window outside animation
        if (L.rain && winPaneCells.length) {
          for (let k = 0; k < 10; k++) {
            const rxp = Math.max(0, win.x0 + 2) + Math.floor(K.hash(k, 11, seed) * Math.max(2, win.x1 - win.x0 - 4));
            const ryp = win.y0 + 2 + Math.floor(((t * 16 + K.hash(k, 12, seed) * 30) % Math.max(4, win.y1 - win.y0 - 4)));
            if (rxp >= 0 && rxp < n && ryp >= 0 && ryp < sy) d[ryp * n + rxp] = mix(d[ryp * n + rxp], FB_GLINT, 0.5);
          }
        }

        // Fast water caustics
        for (let k = 0; k < caustics.length; k += 3) {
          const x = caustics[k], y = caustics[k + 1], nx = caustics[k + 2];
          const c = Math.sin(x * 0.55 + t * 1.3 + Math.sin(y * 0.42 - t * 0.9) * 1.6) + Math.sin(y * 0.5 - t * 1.1);
          if (c > 1.35 - nx * ls * 0.45) { const i = y * n + x; d[i] = mix(d[i], water[5], 0.28); }
        }
        // Surface shimmer
        for (let x = Math.max(0, Math.floor(cx - rx)); x <= Math.min(n - 1, Math.ceil(cx + rx)); x++) {
          if (!inB(x, wl)) continue;
          if (Math.sin(x * 0.9 - t * 2.4) > 0.55) d[wl * n + x] = water[5];
          if (Math.sin(x * 0.7 + t * 1.7) > 0.8 && inB(x, wl + 1)) d[(wl + 1) * n + x] = water[4];
        }

        // Drag finger lure on glass
        const finger = g.input.down && g.input.inside ? { x: clamp(g.input.x * n, cx - rx + 4, cx + rx - 4), y: clamp(g.input.y * n, wl + 3, baseY - 5) } : null;
        if (finger) {
          dragTick += dt;
          if (dragTick > 0.16) { dragTick = 0; bubbles.push({ x: finger.x + (K.hash(bk++, 9, seed) - 0.5) * 3, y: finger.y, s: 2, t0: t, v: 4 }); }
        }

        // Flakes
        for (const fk of flakes) {
          if (fk.y < wl) { fk.y = Math.min(wl, fk.y + dt * 10); fk.st = t; }
          else if (t - fk.st > 1.4) fk.y = Math.min(gravTop[clamp(Math.round(fk.x), 0, n - 1)] - 1, fk.y + dt * 1.6);
          if (fk.y >= wl) fk.x += Math.sin(t * 1.5 + fk.c) * dt * 0.8;
        }

        // Fish steering: chase finger lure OR chase flakes OR circle
        for (const fi of fishC) {
          fi.dart = Math.max(0, fi.dart - dt);
          let tx, ty, z;
          let best = null, bd = 1e9;
          for (const fk of flakes) { if (fk.y < wl) continue; const dd = Math.hypot(fk.x - fi.px, (fk.y - fi.py) * 1.4); if (dd < bd) { bd = dd; best = fk; } }
          if (finger) {
            const side = finger.x >= fi.px ? 1 : -1;
            tx = finger.x - side * (4 + fi.k * 2); ty = finger.y + (fi.k - 0.5) * 2.5; z = 1;
          } else if (best) {
            const side = best.x >= fi.px ? 1 : -1; tx = best.x - side * 5; ty = best.y + 0.5; z = 1;
            if (Math.abs(fi.px + fi.f * 5 - best.x) < 2.2 && Math.abs(fi.py - best.y) < 2) { flakes.splice(flakes.indexOf(best), 1); bubbles.push({ x: fi.px + fi.f * 6, y: fi.py - 1, s: 2, t0: t, v: 4 }); }
          } else {
            fi.a += fi.w * (fi.dart > 0 ? 2.4 : 1) * dt;
            tx = cx + Math.cos(fi.a) * fi.ax; ty = fi.ym + Math.sin(t * fi.wy + fi.ph) * fi.ay; z = Math.sin(fi.a) * Math.sign(fi.w);
          }
          const half = Math.sqrt(Math.max(0, 1 - ((ty + 0.5 - cy) / ry) ** 2)) * rx - 7.5;
          tx = clamp(tx, cx - Math.max(2, half), cx + Math.max(2, half));
          ty = clamp(ty, wl + 4, gravTop[Math.round(cx)] - 4);
          const k = 1 - Math.exp(-dt * (finger || best ? 4.5 : 3.8)), nx = fi.px + (tx - fi.px) * k;
          fi.vx = dt > 0 ? (nx - fi.px) / dt : fi.vx; fi.px = nx; fi.py += (ty - fi.py) * k;
          if (fi.vx > 1.5) fi.f = 1; else if (fi.vx < -1.5) fi.f = -1;
          fi.z = z;
        }

        // Bubbles from plants or treasure chest
        if (t >= nextB) {
          bk++;
          const srcX = decorK === 'Treasure' && (bk % 2 === 0) ? Math.round(cx + ps * rx * 0.26) : plants[bk % plants.length].x + 1;
          bubbles.push({ x: srcX, y: gravTop[clamp(srcX, 0, n - 1)] - 1, s: K.hash(bk, 1, seed) < 0.35 ? 3 : 2, t0: t, v: 3 + K.hash(bk, 2, seed) * 2 });
          nextB = t + (K.hash(bk, 3, seed) < 0.3 ? 0.35 : 1.1 + K.hash(bk, 4, seed) * 1.5);
        }

        for (const fi of fishC) if (fi.z < 0) drawFish(fi, fi.px, fi.py, true, t);
        // Swaying plants
        for (const p of plants) for (let q = 0; q < p.h; q++) {
          const y = gravTop[clamp(p.x, 0, n - 1)] - 1 - q, sw = Math.sin(t * 1.1 + p.ph - q * 0.3 + (finger ? 1.5 : 0)) * (q / p.h) * 1.8, x = Math.round(p.x + sw);
          if (y <= wl + 1) break;
          put(g, x, y, plant[1]); put(g, x + 1, y, q % 3 === 0 ? plant[3] : plant[2]);
          if (q % 3 === 1 && q > 1) { const side = (q >> 1) % 2 ? -1 : 2; put(g, x + side, y - 1, plant[2]); put(g, x + side + (side < 0 ? -1 : 1), y - 2, plant[3]); }
        }
        for (const fi of fishC) if (fi.z >= 0) drawFish(fi, fi.px, fi.py, false, t);

        // Floating lotus blossom if Lotus decor
        if (decorK === 'Lotus') {
          const lx = Math.round(cx + Math.sin(t * 0.6) * 1.5);
          for (let q = -4; q <= 4; q++) put(g, lx + q, wl, plant[q % 2 ? 2 : 1]);
          put(g, lx - 1, wl - 1, hx('#f498b4')); put(g, lx, wl - 1, hx('#ffe2ec')); put(g, lx + 1, wl - 1, hx('#f498b4'));
          put(g, lx, wl - 2, hx('#fff8e0'));
        }

        // Bubbles
        for (let k = bubbles.length - 1; k >= 0; k--) {
          const b = bubbles[k], y = b.y - (t - b.t0) * b.v, x = Math.round(b.x + Math.sin((t - b.t0) * 5 + k) * 0.7), yy = Math.round(y);
          if (yy <= wl) { if (yy > wl - 2) { put(g, x - 1, wl - 1, mix(d[clamp(wl - 1, 0, n - 1) * n + clamp(x - 1, 0, n - 1)], glass, 0.6)); put(g, x + 1, wl - 1, mix(d[clamp(wl - 1, 0, n - 1) * n + clamp(x + 1, 0, n - 1)], glass, 0.6)); } else bubbles.splice(k, 1); continue; }
          if (b.s === 2) { put(g, x, yy, FB_GLINT); put(g, x + 1, yy, mix(d[clamp(yy, 0, n - 1) * n + clamp(x + 1, 0, n - 1)], water[5], 0.55)); put(g, x, yy + 1, mix(d[clamp(yy + 1, 0, n - 1) * n + clamp(x, 0, n - 1)], water[5], 0.55)); }
          else { put(g, x, yy, FB_GLINT); put(g, x + 1, yy, water[5]); put(g, x + 2, yy + 1, water[4]); put(g, x, yy + 1, water[5]); put(g, x + 1, yy + 2, water[4]); }
        }
        if (bubbles.length > 35) bubbles.splice(0, bubbles.length - 35);

        // Glass-tap ripples & finger highlight
        for (let k = ripples.length - 1; k >= 0; k--) {
          const rp = ripples[k], u = t - rp.t0;
          if (u > 0.75) { ripples.splice(k, 1); continue; }
          const rad = 1.5 + u * 9;
          for (let a = 0; a < 12; a++) {
            const th = (a / 12) * TAU, rxp = Math.round(rp.x + Math.cos(th) * rad), ryp = Math.round(rp.y + Math.sin(th) * rad * (rp.y === wl ? 0.35 : 0.9));
            if (inB(rxp, ryp)) put(g, rxp, ryp, mix(d[ryp * n + rxp], FB_GLINT, 0.65 * (1 - u / 0.75)));
          }
        }
        if (finger) {
          const fx = Math.round(finger.x), fy = Math.round(finger.y);
          put(g, fx, fy, FB_GLINT);
          for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (inB(fx + dx, fy + dy)) put(g, fx + dx, fy + dy, mix(d[(fy + dy) * n + fx + dx], L.key, 0.55));
        }

        for (const fk of flakes) if (fk.y >= wl) { put(g, Math.round(fk.x), Math.round(fk.y), fk.c); put(g, Math.round(fk.x) + 1, Math.round(fk.y), mix(fk.c, WHITE, 0.2)); }
        // Rare Find Tier 1: Sunken Treasure chest bubbling golden coins inside the bowl!
        if (rf.tier === 1) {
          const tx = Math.round(cx + ls * 4), ty = Math.min(n - 5, Math.round(baseY - 4));
          const ch0 = hx('#5a2c12'), ch1 = hx('#8c4c20'), g1 = hx('#f2c030'), g2 = hx('#fff49c');
          const open = Math.sin(t * 1.4) > 0.15 ? 1 : 0;
          rect(g, tx - 3, ty, 6, 3, ch0); rect(g, tx - 2, ty + 1, 4, 2, ch1);
          rect(g, tx - 3, ty - 1 - open, 6, 1, ch1); put(g, tx - 3, ty, g1); put(g, tx + 2, ty, g1);
          if (open) {
            rect(g, tx - 2, ty - 1, 4, 1, g1); put(g, tx - 1, ty - 1, g2); put(g, tx + 1, ty - 1, WHITE);
          }
          // Rising shimmering golden bubble from chest
          const bu = frac(t * 0.55), by = Math.round(ty - 2 - bu * (ty - wl - 3));
          const bx = Math.round(tx + Math.sin(bu * 9) * 1.2);
          if (by > wl && by < ty - 1) put(g, bx, by, ((t * 6) | 0) & 1 ? WHITE : g2);
        }
        for (let k = 0; k < front.length; k += 2) d[front[k]] = front[k + 1];

        // Shivering caustic bright spot on sill
        const spx2 = cx - ls * rx * (0.62 + 0.04 * Math.sin(t * 0.7)), spy = sy + 2.6;
        K.ell(g, spx2, spy, 5 + 0.7 * Math.sin(t * 1.9), 1.8, (x, y, nx2, ny2) => {
          const w = Math.sin(x * 1.1 + t * 3.1) + Math.sin(x * 0.6 - t * 2.3 + spx) - Math.abs(nx2) * 1.2;
          return w > 0.4 && Math.abs(ny2) < 0.6 ? mix(L.key, WHITE, 0.15) : mix(d[y * n + x], L.key, w > -0.6 ? 0.52 : 0.28);
        });
        for (const fk of flakes) if (fk.y < wl) { put(g, Math.round(fk.x), Math.round(fk.y), fk.c); put(g, Math.round(fk.x) + 1, Math.round(fk.y), mix(fk.c, WHITE, 0.2)); }
        // Rare Find Tier 2: Secret Curious Cat Paw reaching gently toward the bowl!
        if (rf.tier === 2) {
          const side = cx > n * 0.5 ? -1 : 1; // reach from open side of sill
          const reach = Math.round((0.5 + 0.5 * Math.sin(t * 1.6)) * 4);
          const py = Math.round(cy + 2), p0 = rfPawGinger ? hx('#9a4818') : hx('#38384a'), p1 = rfPawGinger ? hx('#e68e42') : hx('#74768c'), p2 = hx('#f8efe4'), pad = hx('#f29ca8');
          const tipX = side < 0 ? 4 + reach : n - 5 - reach;
          const xStart = side < 0 ? 0 : tipX, xLen = side < 0 ? tipX + 1 : n - tipX;
          rect(g, xStart, py - 1, xLen, 4, p1);
          rect(g, xStart, py - 1, xLen, 1, p0);
          // Tabby stripes along forearm + soft white paw tip & pink bean pad!
          for (let q = 2; q < xLen - 2; q += 3) rect(g, xStart + q, py, 1, 2, p0);
          rect(g, tipX - (side > 0 ? 0 : 1), py - 1, 2, 4, p2);
          put(g, tipX + side, py, pad); put(g, tipX + side, py + 2, pad);
        }
      };
    },
  });

  // =========================================================================================================
  // 2. CAT WINDOW
  // =========================================================================================================
  const CW_OUT = {
    'Snow Dusk': { sky: pal('#2c3866 #444e88 #6a6aa0 #9e8ab2 #d0a6b6'), far: pal('#383a62 #484872 #5c5882'), roof: pal('#d8e0f0 #a8b0d0'), lit: hx('#ffcc78'), fall: hx('#f0f4ff'), key: hx('#ffc070'), amb: hx('#1c1630'), sink: 0.38, rim: hx('#dcd8f4'), sillLit: 0.14, mode: 'snow' },
    'Rainy Day': { sky: pal('#46567e #58688a #6c7c96 #8894a6'), far: pal('#38425e #444e6a #545e78'), roof: pal('#2c344e #3a445e'), lit: hx('#f2c070'), fall: hx('#b8c8dc'), key: hx('#ffc47c'), amb: hx('#20182a'), sink: 0.36, rim: hx('#b8c8e2'), sillLit: 0.14, mode: 'rain' },
    'Sunny Morning': { sky: pal('#468ad4 #60a0e2 #7eb4ea #a4ccf2'), far: pal('#988882 #b29c8e #cab29e'), roof: pal('#8a4838 #a85c44'), lit: hx('#3a4a6a'), fall: 0, key: hx('#fff0d0'), amb: hx('#28283a'), sink: 0.2, rim: hx('#fff6dc'), sillLit: 0.45, mode: 'sun' },
    'Starry Night': { sky: pal('#090d22 #12183a #1d2654 #2c386c'), far: pal('#141830 #1e2444 #2a3258'), roof: pal('#101428 #1c223c'), lit: hx('#ffd078'), fall: hx('#fff4cc'), key: hx('#ffb868'), amb: hx('#120e22'), sink: 0.48, rim: hx('#9eb4e8'), sillLit: 0.12, mode: 'night' },
    'Golden Sunset': { sky: pal('#4e2854 #983e56 #dc6a48 #f4a454 #fce08c'), far: pal('#42243c #5a3248 #764454'), roof: pal('#361c32 #4c283e'), lit: hx('#ffe296'), fall: 0, key: hx('#ffb45c'), amb: hx('#28162a'), sink: 0.28, rim: hx('#ffd888'), sillLit: 0.35, mode: 'sunset' },
  };
  const CW_CATS = {
    Ginger: { c: pal('#3a1608 #7a3412 #b45c22 #dc8638 #f6b46a'), stripe: 1 },
    'Grey Tabby': { c: pal('#1c1c28 #383a4a #5e6070 #868896 #b6b4bc'), stripe: 1 },
    Tuxedo: { c: pal('#141222 #242038 #3a3452 #585072 #eae6ee'), tux: 1 },
    Calico: { c: pal('#5e5654 #aaa29a #ddd4ca #f2ebe2 #fffaf2'), patch: [pal('#7a3412 #b45c22 #dc8638'), pal('#181622 #282434 #3e384c')] },
    Siamese: { c: pal('#5a4a3a #a8947a #d8c8ac #eee2cc #fff6e6'), point: pal('#221612 #3e2c22 #5c4434') },
    Tortie: { c: pal('#201412 #44281c #6e4228 #b86c2c #eab05c'), tortie: 1 },
  };
  const CW_CURT = { Red: pal('#3a0e14 #6e1c22 #a03430 #c8564a'), Mustard: pal('#4a3008 #8a5e14 #c0901e #e2b448'), Teal: pal('#0e2a2c #1a4a4c #2a6e6c #4a948a'), Blue: pal('#141e3e #24366a #3a5498 #6a86c0') };
  const CW_WALL = { Cream: pal('#3e3226 #6a5844 #94806a #bca88c #dccab0'), Green: pal('#22302a #3a4e42 #56705e #7c947e #a8b8a0'), Plum: pal('#2a1e2a #463246 #644a60 #866a80 #a890a0') };
  const CW_FRAME = pal('#5e544a #9e9484 #cec4b0 #eee6d6');
  const CW_WOOD = pal('#341c12 #5c341e #86562e #ac7a46 #d4a466');
  const CW_BIRDS = {
    Robin: { b: hx('#6a4a32'), h: hx('#5c4030'), w: hx('#e8743a'), k: hx('#2a1e18') },
    Sparrow: { b: hx('#7a5a3a'), h: hx('#5a4a44'), w: hx('#d8c8a8'), k: hx('#3a2a1a') },
    Bluebird: { b: hx('#3a6aa8'), h: hx('#2a4a8a'), w: hx('#f0d860'), k: hx('#1a1a22') },
    Goldfinch: { b: hx('#7a8a3a'), h: hx('#2a2a22'), w: hx('#e8c83a'), k: hx('#c89a6a') },
  };
  const CW_BIRD = [K.spr([
    '....HH.',
    '...HHEk',
    'TBBBBW.',
    '.BBWWW.',
    '...f...',
  ]), K.spr([
    '..ww....',
    '..www.HH',
    'TBBBBHEk',
    '..BWWW..',
  ]), K.spr([
    '.....HH.',
    'TBBBBHEk',
    '..BWWW..',
    '..www...',
    '..ww....',
  ]), K.spr([
    '.......',
    '.......',
    'TBBBBHH',
    '.BBWWHEk',
    '...f...',
  ])];

  add({
    name: 'Cat Window', countTraits: ["Sill","Visitor","Rare Find"], seed: 0, sizes: [50], fps: 12,
    interactive: 'Tap glass to summon a bird, tap the cat for purr sparkles; hold and drag across the window to play with a laser dot.',
    recipe: 'A cat (or cat and kitten!) sits on the inside window sill watching snow dusk, rain, morning sun, starry night or sunset through transom, arched, mullioned or attic dormer windows. Tap the glass for a visitor, tap the cat to make it purr, or drag a laser dot it tracks. Rare Legendary editions: Neon Overlook, Starship Portal, Hexlight Arena.',
    make(R, U, g) {
      const { n, d } = g;
      const leg = legOf(g, 'Cat Window', ['Neon Overlook', 'Starship Portal', 'Hexlight Arena']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');

      const Lc = K.layer(n);
      const tmpBuf = new Uint32Array(n * n);

      // Shared helper to stamp a clean seated cat silhouette onto a buffer (reused by both Standard and Legendaries!)
      function renderCatShape(target, catX, bot, sc, tails, turn, twL, twR, tailA, tailCurl, paintFn, rimFn, inkCol) {
        const hxp = catX + Math.round(turn * 2), hyp = Math.round(bot - 20.5 * sc);
        let x = catX + tails * 7 * sc, y = bot - 1.5, a = tails > 0 ? 0.05 : Math.PI - 0.05;
        const segs = 13;
        for (let k = 0; k < segs; k++) {
          const u = k / segs, da = (u > 0.45 ? tailCurl + tailA * u : 0) * (tails > 0 ? -1 : 1);
          a += da * 0.22;
          x += Math.cos(a) * 1.05; y += Math.sin(a) * 1.05;
          const rr = k > segs - 3 ? 1 : 1.3;
          K.ell(Lc, x, y, rr, rr, (cx2, cy2, nx, ny) => paintFn(cx2, cy2, nx, ny, 'tail', k));
        }
        const H = 16 * sc;
        for (let yy = Math.round(bot - H); yy < bot; yy++) {
          const v = (bot - yy - 0.5) / H;
          const w = sc * (v < 0.12 ? 8.4 + v * 12 : 9.8 - 6.2 * Math.pow((v - 0.12) / 0.88, 2.2));
          const mx = catX + turn * 0.6 * v * v;
          for (let xx = Math.round(mx - w); xx < Math.round(mx + w); xx++) {
            const nx = (xx + 0.5 - mx) / w;
            put(Lc, xx, yy, paintFn(xx, yy, nx, v < 0.1 ? 1 : 0, v < 0.4 ? 'haunch' : 'back', v));
          }
        }
        const ear = (side, tw) => {
          const o = side * 5.6 * sc + turn * 1.1, inner = side * 0.9 + turn * 1.3;
          const tipx = hxp + side * 4.8 * sc + turn * 1.2 + side * tw, tipy = hyp - 9 * sc + Math.abs(tw) * 1.2;
          X.poly(Lc, [hxp + o + 0.5, hyp - 2.2, tipx + 0.5, tipy, hxp + inner + 0.5, hyp - 4.2 * sc], (x2, y2) => paintFn(x2, y2, (x2 - hxp) / 5, -1, 'ear', side));
        };
        ear(-1, twL); ear(1, twR);
        K.ell(Lc, hxp + 0.5, hyp, 6 * sc, 5 * sc, (x2, y2, nx, ny) => paintFn(x2, y2, nx, ny, 'head', 0));
        const side = turn > 0.4 ? 1 : turn < -0.4 ? -1 : 0;
        if (side) {
          const mx = hxp + 0.5 + side * 6 * sc;
          put(Lc, Math.round(mx), hyp + 1, paintFn(mx, hyp + 1, side, 0, 'head', 0));
          put(Lc, Math.round(mx), hyp + 2, paintFn(mx, hyp + 2, side, 0, 'head', 0));
          put(Lc, Math.round(mx + side), hyp + 1, paintFn(mx + side, hyp + 1, side, 0, 'nose', 0));
        }
        const x0 = Math.max(1, catX - 18), y0 = Math.max(1, hyp - 11), x1 = Math.min(n - 2, catX + 19), y1 = Math.min(n - 1, bot + 1);
        if (rimFn) {
          for (let yy = y0; yy < bot; yy++) for (let xx = x0; xx <= x1; xx++) {
            const i = yy * n + xx;
            if (!Lc.d[i]) continue;
            rimFn(Lc.d, i);
          }
        }
        commitBox(target, Lc, inkCol, x0 - 1, y0 - 1, x1 + 1, y1);
        return { hxp, hyp, side };
      }

      // -----------------------------------------------------------------------
      // LEGENDARY EDITIONS FOR CAT WINDOW
      // -----------------------------------------------------------------------
      if (leg) {
        const LR = leg.R, lseed = LR.int(1, 99999);
        const bg = new Uint32Array(n * n), g0 = { n, d: bg }, glassM = new Uint8Array(n * n);

        // ---- LEG 0: NEON OVERLOOK (Futuristic · Cyber-Metropolis Rooftop) ----
        if (leg.id === 0) {
          const distK = wpick(LR, [['Synth Magenta', 3], ['Blade Amber', 3], ['Ultraviolet', 3]]);
          const skyK = wpick(LR, [['Arcology Pyramid', 3], ['Twin Spires', 3], ['Holo Megablock', 3]]);
          const weathK = wpick(LR, [['Neon Downpour', 3], ['Mist & Searchlights', 3], ['Storm Flash', 3]]);
          T(g, 'District', distK); T(g, 'Skyline', skyK); T(g, 'Weather', weathK); T(g, 'Window', 'Penthouse Glass');
          const CYB = {
            'Synth Magenta': {
              sky: pal('#07081a #0f112e #1c1946 #342262 #5e2c7c'),
              bldg: pal('#080a18 #11162c #1e2544'),
              n1: hx('#ff38a8'), n1Hi: hx('#ffa8dc'),
              n2: hx('#34ecff'), n2Hi: hx('#b8faff'),
              carA: hx('#ffd868'), carB: hx('#ff44a4'),
            },
            'Blade Amber': {
              sky: pal('#07121a #0d1d2a #182f3e #2e4852 #625844'),
              bldg: pal('#070f16 #0f1c26 #1c2e3c'),
              n1: hx('#ff9c2c'), n1Hi: hx('#ffe48e'),
              n2: hx('#2ce8dc'), n2Hi: hx('#a8fcf6'),
              carA: hx('#ffe488'), carB: hx('#ff5238'),
            },
            'Ultraviolet': {
              sky: pal('#06071a #0f0f34 #1f1954 #382876 #603c98'),
              bldg: pal('#070818 #11132c #202248'),
              n1: hx('#a85cff'), n1Hi: hx('#e2bcff'),
              n2: hx('#ff4a6e'), n2Hi: hx('#ffaac0'),
              carA: hx('#78f2ff'), carB: hx('#ff5684'),
            },
          }[distK];
          const frame = pal('#0c0f1a #182032 #2a3650 #445678');
          const sy = 38, gx0 = 4, gx1 = n - 4, gy0 = 3;
          // Sleek dark high-rise penthouse frame
          for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
            const isWin = x >= gx0 && x < gx1 && y >= gy0 && y < sy;
            if (!isWin) {
              bg[y * n + x] = (x === gx0 - 1 || x === gx1 || y === gy0 - 1) ? frame[2] : (x < gx0 - 1 || x > gx1) ? frame[0] : frame[1];
              continue;
            }
            glassM[y * n + x] = 1;
            const u = (y - gy0) / (sy - gy0);
            const v = clamp(Math.floor(u * 4.4 + (X.dith4(x, y) - 0.5) * 0.45), 0, 4);
            bg[y * n + x] = CYB.sky[v];
          }
          // Glowing neon city smog halo rising from below
          softGlow(g0, 25, sy - 2, 20, CYB.n1, 0.3);
          // Far hazy megatowers for atmospheric depth
          for (let x = gx0; x < gx1; x++) {
            const h = 8 + Math.floor(K.hash(x >> 2, 3, lseed) * 14);
            for (let y = sy - h; y < sy; y++) {
              bg[y * n + x] = mix(CYB.bldg[2], CYB.sky[3], 0.42);
              if (((x + y) % 5 === 0) && K.hash(x, y, lseed + 2) < 0.25) bg[y * n + x] = mix(CYB.n2Hi, CYB.sky[3], 0.35);
            }
          }
          // Foreground iconic futuristic megastructures (Skyline trait!)
          const spires = [];
          const drawTower = (x0, w, topY, neonSide) => {
            for (let y = topY; y < sy; y++) for (let x = x0; x < x0 + w; x++) {
              if (x < gx0 || x >= gx1) continue;
              let c = x === x0 ? CYB.bldg[1] : CYB.bldg[0];
              if (neonSide < 0 && x === x0 && y > topY + 2 && y < sy - 3 && (y % 2 === 0)) c = CYB.n1;
              else if (neonSide > 0 && x === x0 + w - 1 && y > topY + 2 && y < sy - 3 && (y % 2 === 0)) c = CYB.n2;
              else if (y > topY + 2 && ((y - topY) % 3 === 0) && ((x - x0) % 2 === 1) && K.hash(x, y, lseed) < 0.55) {
                c = K.hash(x, y, lseed + 7) < 0.25 ? CYB.n1Hi : CYB.n2Hi;
              }
              bg[y * n + x] = c;
            }
            const sx = Math.round(x0 + w / 2);
            if (sx >= gx0 && sx < gx1 && topY > gy0 + 3) {
              for (let y = topY - 4; y < topY; y++) bg[y * n + sx] = frame[2];
              spires.push({ x: sx, y: topY - 4, ph: LR.range(0, TAU) });
            }
          };
          const side = LR.sign();
          if (skyK === 'Arcology Pyramid') {
            const pcx = 25 + side * 8, pTop = 8;
            for (let y = pTop; y < sy; y++) {
              const hw = Math.round(2 + (y - pTop) * 0.44);
              for (let x = pcx - hw; x <= pcx + hw; x++) {
                if (x < gx0 || x >= gx1) continue;
                const edge = Math.abs(x - pcx) === hw;
                let c = edge ? CYB.n1 : (x < pcx ? CYB.bldg[1] : CYB.bldg[0]);
                if (!edge && y > pTop + 4 && (y % 4 === 0) && Math.abs(x - pcx) < hw - 1) c = (Math.abs(x - pcx) % 2 === 0) ? CYB.n2Hi : CYB.bldg[1];
                bg[y * n + x] = c;
              }
            }
            spires.push({ x: pcx, y: pTop - 1, ph: 0 });
            drawTower(side > 0 ? gx0 + 1 : gx1 - 9, 8, 13, side > 0 ? 1 : -1);
            drawTower(side > 0 ? gx0 + 10 : gx1 - 17, 6, 20, side > 0 ? 1 : -1);
          } else if (skyK === 'Twin Spires') {
            drawTower(gx0 + 1, 12, 7, 1);
            drawTower(gx1 - 13, 12, 8, -1);
            // Glowing skybridge connecting twin megatowers
            for (let x = gx0 + 13; x < gx1 - 13; x++) {
              bg[19 * n + x] = CYB.bldg[1];
              bg[20 * n + x] = (x % 3 === 0) ? CYB.n2Hi : CYB.n2;
              bg[21 * n + x] = CYB.bldg[0];
            }
          } else {
            drawTower(gx0, 9, 13, 1);
            drawTower(gx1 - 10, 10, 11, -1);
            drawTower(side > 0 ? gx0 + 10 : gx1 - 19, 8, 22, -side);
            // Giant glowing floating holographic billboard positioned cleanly opposite the cat!
            const hx0 = side > 0 ? 31 : 8, hy0 = 6;
            rect(g0, hx0, hy0, 11, 7, mix(CYB.bldg[0], CYB.n1, 0.42));
            for (let x = hx0; x < hx0 + 11; x++) { put(g0, x, hy0, CYB.n1Hi); put(g0, x, hy0 + 6, CYB.n1); }
            for (let y = hy0; y < hy0 + 7; y++) { put(g0, hx0, y, CYB.n1); put(g0, hx0 + 10, y, CYB.n1); }
            rect(g0, hx0 + 2, hy0 + 2, 7, 1, CYB.n2Hi);
            rect(g0, hx0 + 2, hy0 + 4, 5, 1, CYB.n1Hi);
            put(g0, hx0 + 8, hy0 + 4, WHITE);
          }
          // Wet neon-reflective glass sill & interior shadow floor
          for (let y = sy; y < n; y++) for (let x = 0; x < n; x++) {
            if (y === sy) bg[y * n + x] = (x >= gx0 && x < gx1) ? mix(frame[2], (x < 25 ? CYB.n1 : CYB.n2), 0.5) : frame[2];
            else if (y < sy + 4 && x >= gx0 && x < gx1) {
              const refC = bg[(sy - 1 - (y - sy) * 2) * n + x];
              bg[y * n + x] = mix(frame[0], refC, 0.42);
            } else bg[y * n + x] = (y === sy + 4) ? frame[2] : frame[0];
          }
          // Subtle glass mullion bar near top
          for (let x = gx0; x < gx1; x++) bg[(gy0 + 2) * n + x] = mix(bg[(gy0 + 2) * n + x], frame[1], 0.4);
          // Continuous zipping hover-traffic lanes
          const cars = Array.from({ length: 10 }, (_, k) => ({
            x: LR.range(gx0, gx1), y: [14, 20, 25, 30, 34][k % 5],
            dir: (k & 1) ? 1 : -1, spd: LR.range(10, 20), c: (k & 1) ? CYB.carA : CYB.carB
          }));
          const rain = Array.from({ length: weathK === 'Neon Downpour' ? 24 : 12 }, () => ({
            x: LR.range(gx0, gx1), y: LR.range(gy0, sy), spd: LR.range(18, 28)
          }));
          const catX = Math.round(25 - side * 3), tails = LR.sign(), bot = sy + 1, ink = hx('#070816');
          const catCache = new Map();
          const boosts = [], purrs = [];
          let last = 0, look = 0, flashT = 0;
          return (t) => {
            const dt = clamp(t - last, 0, 0.25); last = t;
            for (const tp of g.input.taps()) {
              const tx = tp.x * n, ty = tp.y * n;
              if (Math.abs(tx - catX) < 9 && ty > sy - 22 && ty < sy + 3) {
                for (let k = 0; k < 6; k++) purrs.push({ x: catX + (k - 2.5) * 2.5, y: sy - 16 - (k & 1) * 3, t0: t });
              } else {
                const dir = tx < 25 ? 1 : -1;
                boosts.push({ x: dir > 0 ? gx0 : gx1 - 1, y: clamp(Math.round(ty), gy0 + 4, sy - 4), dir, spd: 32, t0: t });
              }
            }
            d.set(bg);
            // Mist & Searchlights volumetric beams
            if (weathK === 'Mist & Searchlights') {
              const a1 = Math.sin(t * 0.7) * 0.45, a2 = Math.cos(t * 0.55 + 1) * 0.45;
              for (let y = gy0 + 1; y < sy - 4; y++) {
                const bx1 = Math.round(14 + (sy - y) * a1), bx2 = Math.round(36 + (sy - y) * a2);
                for (const bx of [bx1, bx1 + 1, bx2, bx2 + 1]) {
                  if (bx >= gx0 && bx < gx1 && glassM[y * n + bx]) d[y * n + bx] = mix(d[y * n + bx], CYB.n2Hi, 0.22);
                }
              }
            } else if (weathK === 'Storm Flash') {
              flashT = Math.sin(t * 2.3 + Math.sin(t * 5.7)) > 0.94 ? 1 : 0;
              if (flashT) {
                for (let y = gy0; y < gy0 + 12; y++) for (let x = gx0; x < gx1; x++) {
                  if (bg[y * n + x] === CYB.sky[0] || bg[y * n + x] === CYB.sky[1]) d[y * n + x] = mix(d[y * n + x], CYB.n2Hi, 0.35);
                }
              }
            }
            // Blinking skyscraper spire warning beacons
            for (const sp of spires) {
              if (Math.sin(t * 4 + sp.ph) > 0.2) put(g, sp.x, sp.y, Math.sin(t * 4 + sp.ph) > 0.75 ? WHITE : CYB.n1Hi);
            }
            // Zipping tiny hover-traffic light trails
            let watch = null;
            for (const c of cars) {
              const w = gx1 - gx0;
              const x = gx0 + (((c.x + t * c.spd * c.dir - gx0) % w) + w) % w;
              const ix = Math.round(x);
              for (let tr = 0; tr < 4; tr++) {
                const txp = ix - tr * c.dir;
                if (txp >= gx0 && txp < gx1) {
                  d[c.y * n + txp] = tr === 0 ? WHITE : mix(d[c.y * n + txp], c.c, (1 - tr * 0.24) * 0.9);
                }
              }
              if (Math.abs(ix - catX) < 12) watch = { x: ix, y: c.y };
            }
            // Tap turbo hover-cruisers
            for (let k = boosts.length - 1; k >= 0; k--) {
              const b = boosts[k], x = b.x + (t - b.t0) * b.spd * b.dir, ix = Math.round(x);
              if (ix < gx0 - 6 || ix > gx1 + 6) { boosts.splice(k, 1); continue; }
              for (let tr = 0; tr < 7; tr++) {
                const txp = ix - tr * b.dir;
                if (txp >= gx0 && txp < gx1) d[b.y * n + txp] = tr === 0 ? WHITE : mix(d[b.y * n + txp], tr < 3 ? CYB.n2Hi : CYB.n1, 1 - tr / 8);
              }
              watch = { x: ix, y: b.y };
            }
            // Diagonal glistening rain sheen on penthouse glass
            for (const rn of rain) {
              const ry = gy0 + ((rn.y + t * rn.spd) % (sy - gy0 - 1));
              const rx = gx0 + (((rn.x - t * rn.spd * 0.25 - gx0) % (gx1 - gx0)) + (gx1 - gx0)) % (gx1 - gx0);
              const ix = Math.round(rx), iy = Math.round(ry);
              if (ix >= gx0 && ix < gx1 && iy >= gy0 && iy < sy) {
                d[iy * n + ix] = mix(d[iy * n + ix], CYB.n2Hi, 0.42);
                if (iy + 1 < sy && ix - 1 >= gx0) d[(iy + 1) * n + ix - 1] = mix(d[(iy + 1) * n + ix - 1], CYB.n1Hi, 0.25);
              }
            }
            // Drag holographic drone target
            const lure = g.input.down && g.input.inside ? { x: clamp(g.input.x * n, gx0 + 2, gx1 - 3), y: clamp(g.input.y * n, gy0 + 2, sy - 3) } : null;
            if (lure) {
              const lx = Math.round(lure.x), ly = Math.round(lure.y);
              put(g, lx, ly, WHITE);
              for (const [dx, dy] of [[2, 0], [-2, 0], [0, 2], [0, -2]]) put(g, lx + dx, ly + dy, CYB.n2);
              watch = lure;
            }
            // Cyber-silhouetted cat with dual-tone neon rim lighting
            const want = watch ? clamp((watch.x - catX) / 9, -1, 1) : Math.sin(t * 0.65) * 0.6;
            look += (want - look) * (1 - Math.exp(-dt * 6.5));
            const tq = Math.round(look * 2) / 2, fq = Math.round(Math.sin(t * 2.6) * 3) / 3;
            const key = tq + ',' + fq;
            let cs = catCache.get(key);
            if (!cs) {
              tmpBuf.fill(0);
              renderCatShape({ n, d: tmpBuf }, catX, bot, 1.05, tails, tq, 0, 0, fq, 1.35,
                (x2, y2, nx, ny, part) => {
                  if (part === 'back' && Math.abs(y2 - Math.round(bot - 14.5)) <= 0.6) return Math.abs(x2 - catX) < 1.2 ? WHITE : CYB.n2;
                  return nx < -0.35 ? frame[2] : nx > 0.35 ? frame[1] : frame[0];
                },
                (buf, i) => {
                  const x2 = i % n;
                  if (!buf[i - 1]) buf[i] = mix(buf[i], CYB.n1Hi, 0.85);
                  else if (!buf[i + 1]) buf[i] = mix(buf[i], CYB.n2Hi, 0.85);
                  else if (!buf[i - n]) buf[i] = mix(buf[i], x2 < catX ? CYB.n1Hi : CYB.n2Hi, 0.78);
                },
                ink
              );
              cs = []; for (let i = 0; i < n * n; i++) if (tmpBuf[i]) cs.push(i, tmpBuf[i]);
              if (catCache.size > 80) catCache.clear();
              catCache.set(key, cs);
            }
            for (let k = 0; k < cs.length; k += 2) d[cs[k]] = cs[k + 1];
            // Neon purr sparkles on cat tap
            for (let k = purrs.length - 1; k >= 0; k--) {
              const p = purrs[k], u = t - p.t0;
              if (u > 1.1) { purrs.splice(k, 1); continue; }
              put(g, Math.round(p.x + Math.sin(u * 8 + k) * 1.5), Math.round(p.y - u * 10), u < 0.4 ? WHITE : CYB.n1Hi);
            }
          };
        }

        // ---- LEG 1: STARSHIP PORTAL (Orbital Observation Deck!) ----
        if (leg.id === 1) {
          const orbitK = wpick(LR, [['Ringed Giant', 3], ['Crimson Moon', 3], ['Binary Nebula', 3]]);
          const deckK = wpick(LR, [['Cyan Telemetry', 3], ['Amber Command', 3], ['Violet Deep', 3]]);
          const pilotK = wpick(LR, [['Astro Ginger', 3], ['Void Tuxedo', 3], ['Cyber Calico', 3]]);
          T(g, 'Orbit', orbitK); T(g, 'Deck', deckK); T(g, 'Pilot Cat', pilotK); T(g, 'Window', 'Viewport');
          const HUD = {
            'Cyan Telemetry': { hi: hx('#66e8ff'), mid: hx('#2488b4'), rim: hx('#98f0ff'), hull: pal('#101624 #1c263a #2e3d58 #4c5e7c') },
            'Amber Command': { hi: hx('#ffb84c'), mid: hx('#b4641e'), rim: hx('#ffd888'), hull: pal('#18141c #2a2430 #423a4c #62586e') },
            'Violet Deep': { hi: hx('#c878ff'), mid: hx('#7038a8'), rim: hx('#e2b4ff'), hull: pal('#141024 #221c3c #362e5a #544a7c') },
          }[deckK];
          const PC = pilotK === 'Astro Ginger' ? CW_CATS.Ginger : pilotK === 'Void Tuxedo' ? CW_CATS.Tuxedo : CW_CATS.Calico;
          const sy = 38;
          // Brushed starship bulkhead
          for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
            const seam = (x === 4 || x === n - 5 || y === 4 || y === sy + 5);
            bg[y * n + x] = seam ? HUD.hull[0] : HUD.hull[y > sy ? 1 : (y < 6 ? 2 : 1)];
          }
          // Chamfered octagonal viewport
          const inPort = (x, y) => x >= 6 && x < n - 6 && y >= 5 && y < sy - 1 && (Math.abs(x + 0.5 - 25) + Math.abs(y + 0.5 - 21) < 29);
          for (let y = 4; y < sy; y++) for (let x = 5; x < n - 5; x++) {
            const i = y * n + x;
            if (!inPort(x, y)) {
              if (inPort(x - 1, y) || inPort(x + 1, y) || inPort(x, y - 1) || inPort(x, y + 1)) bg[i] = HUD.hull[3];
              continue;
            }
            glassM[i] = 1;
            bg[i] = hx('#090b1a');
          }
          // Subtle seeded deep-space nebula wash inside viewport
          const nebX = LR.int(12, 38), nebY = LR.int(10, 26);
          const nebC = LR.pick([hx('#482678'), hx('#18547a'), hx('#682648'), hx('#244a72')]);
          softGlow(g0, nebX, nebY, 17, nebC, 0.32);
          for (let y = 4; y < sy; y++) for (let x = 5; x < n - 5; x++) if (!glassM[y * n + x]) {
            const i = y * n + x;
            const seam = (x === 4 || x === n - 5 || y === 4 || y === sy + 5);
            if (!inPort(x - 1, y) && !inPort(x + 1, y) && !inPort(x, y - 1) && !inPort(x, y + 1)) bg[i] = seam ? HUD.hull[0] : HUD.hull[y < 6 ? 2 : 1];
          }
          // Celestial world outside the viewport (varied position, size & tilt per hash!)
          const pSide = LR.sign();
          const px = Math.round(25 + pSide * LR.range(6, 12)), py = LR.int(12, 22), pr = LR.range(8, 10.5);
          if (orbitK === 'Ringed Giant') {
            const P1 = LR.bool(0.5) ? pal('#1e2c5c #3a5c9e #6ea0d8 #b8e0f8') : pal('#3e2854 #6e488e #a876c4 #e4bef4');
            const tilt = pSide * LR.range(0.28, 0.52), ct = Math.cos(tilt), st = Math.sin(tilt);
            K.ell(g0, px, py, pr, pr, (x, y, nx, ny) => glassM[y * n + x] ? P1[clamp(Math.floor(2.2 - nx * 1.4 - ny * 0.8 + Math.sin(ny * 7) * 0.4), 0, 3)] : bg[y * n + x]);
            for (let a = 0; a < 96; a++) {
              const th = (a / 96) * TAU, rx = Math.cos(th) * (pr + 5.5), ry = Math.sin(th) * 3.4;
              const x = Math.round(px + rx * ct - ry * st), y = Math.round(py + rx * st + ry * ct);
              if (x >= 0 && x < n && y >= 0 && y < n && glassM[y * n + x] && (Math.sin(th) > 0 || Math.hypot(x - px, y - py) > pr)) bg[y * n + x] = Math.sin(th) > 0 ? hx('#f4d898') : hx('#988068');
            }
          } else if (orbitK === 'Crimson Moon') {
            const P2 = LR.bool(0.5) ? pal('#3c121e #7c2432 #c44a44 #f49874') : pal('#482210 #8e4418 #d47830 #f8c468');
            K.ell(g0, px, py, pr + 1, pr + 1, (x, y, nx, ny) => {
              if (!glassM[y * n + x]) return bg[y * n + x];
              const cr = K.hash(x >> 1, y >> 1, lseed) < 0.16 ? -1 : 0;
              return P2[clamp(Math.floor(2.2 - nx * 1.5 - ny * 0.7) + cr, 0, 3)];
            });
          } else {
            softGlow(g0, px, py, 14, hx('#c852d8'), 0.55);
            softGlow(g0, 50 - px, 34 - py, 13, hx('#38c4e8'), 0.55);
            K.ell(g0, px, py, 4.5, 4.5, (x, y) => glassM[y * n + x] ? hx('#ffdc94') : bg[y * n + x]);
            K.ell(g0, 50 - px, 34 - py, 3.2, 3.2, (x, y) => glassM[y * n + x] ? hx('#a8f4ff') : bg[y * n + x]);
          }
          // Stars
          const stars = Array.from({ length: 28 }, () => ({ x: LR.int(7, n - 8), y: LR.int(6, sy - 3), ph: LR.range(0, TAU) }));
          // Console bench & telemetry strip below window
          rect(g0, 4, sy, n - 8, 5, HUD.hull[2]);
          rect(g0, 4, sy, n - 8, 1, HUD.hull[3]);
          rect(g0, 7, sy + 6, n - 14, 4, HUD.hull[0]);
          const catX = Math.round(25 - pSide * LR.range(2, 5)), tails = LR.sign(), bot = sy + 1, ink = hx('#0c0e1c');
          const catCache = new Map();
          const drones = [];
          let last = 0, look = 0, nextD = 2;
          return (t) => {
            const dt = clamp(t - last, 0, 0.25); last = t;
            for (const tp of g.input.taps()) drones.push({ sx: tp.x < 0.5 ? 7 : n - 8, ex: tp.x < 0.5 ? n - 8 : 7, y: clamp(tp.y * n, 9, sy - 8), t0: t });
            if (t > nextD) { drones.push({ sx: 7, ex: n - 8, y: 12 + K.hash(Math.floor(t), 3, lseed) * 14, t0: t }); nextD = t + 7; }
            d.set(bg);
            for (const st of stars) if (glassM[st.y * n + st.x] && Math.sin(t * 2.5 + st.ph) > -0.2) put(g, st.x, st.y, Math.sin(t * 2.5 + st.ph) > 0.65 ? WHITE : HUD.rim);
            // Blinking console LEDs
            for (let k = 0; k < 8; k++) {
              const lx = 9 + k * 4, on = ((Math.floor(t * 3 + k) % 3) === 0);
              put(g, lx, sy + 7, on ? HUD.hi : HUD.mid);
              put(g, lx + 1, sy + 7, on ? WHITE : HUD.hull[1]);
            }
            // Passing scout drones / comets
            let watch = null;
            for (let k = drones.length - 1; k >= 0; k--) {
              const dr = drones[k], u = (t - dr.t0) / 2.6;
              if (u > 1) { drones.splice(k, 1); continue; }
              const x = dr.sx + (dr.ex - dr.sx) * u, y = dr.y + Math.sin(u * TAU) * 2.5;
              const ix = Math.round(x), iy = Math.round(y);
              if (glassM[iy * n + ix]) {
                put(g, ix, iy, WHITE); put(g, ix - 1, iy, HUD.hi); put(g, ix + 1, iy, HUD.hi);
                put(g, ix + (dr.ex > dr.sx ? -2 : 2), iy, HUD.mid);
                watch = { x, y };
              }
            }
            // Drag holographic reticle
            const lure = g.input.down && g.input.inside ? { x: clamp(g.input.x * n, 8, n - 9), y: clamp(g.input.y * n, 7, sy - 3) } : null;
            if (lure) {
              const lx = Math.round(lure.x), ly = Math.round(lure.y);
              put(g, lx, ly, WHITE);
              for (const [dx, dy] of [[2, 0], [-2, 0], [0, 2], [0, -2]]) put(g, lx + dx, ly + dy, HUD.hi);
              watch = lure;
            }
            const want = watch ? clamp((watch.x - catX) / 9, -1, 1) : Math.sin(t * 0.5) * 0.5;
            look += (want - look) * (1 - Math.exp(-dt * 6));
            const tq = Math.round(look * 2) / 2, fq = Math.round(Math.sin(t * 3) * 3) / 3;
            const key = tq + ',' + fq;
            let cs = catCache.get(key);
            if (!cs) {
              tmpBuf.fill(0);
              renderCatShape({ n, d: tmpBuf }, catX, bot, 1.04, tails, tq, 0, 0, fq, 1.4,
                (x2, y2, nx, ny, part) => {
                  if (part === 'back' && y2 === Math.round(bot - 14.5)) return HUD.hi; // glowing tech collar!
                  let c = PC.c[nx < -0.2 ? 3 : nx < 0.45 ? 2 : 1];
                  if (PC.tux && part === 'tail' && y2 < bot - 2) c = PC.c[4];
                  if (PC.patch) { const h = K.hash((x2 - catX + 20) >> 2, (y2 - bot + 40) / 3 | 0, lseed); if (h < 0.28) c = PC.patch[0][1]; else if (h < 0.42) c = PC.patch[1][1]; }
                  return c;
                },
                (buf, i) => { if (!buf[i - n] && glassM[i - n]) buf[i] = mix(buf[i], HUD.rim, 0.7); },
                ink
              );
              cs = []; for (let i = 0; i < n * n; i++) if (tmpBuf[i]) cs.push(i, tmpBuf[i]);
              if (catCache.size > 80) catCache.clear();
              catCache.set(key, cs);
            }
            for (let k = 0; k < cs.length; k += 2) d[cs[k]] = cs[k + 1];
          };
        }

        // ---- LEG 2: HEXLIGHT ARENA (Tron-like · Pulse Arena) ----
        const enerK = wpick(LR, [['Cyan Surge', 3], ['Solar Overdrive', 3], ['Plasma Violet', 3]]);
        const aperK = wpick(LR, [['Hex Gate', 3], ['Diamond Core', 3], ['Archway Grid', 3]]);
        const coreK = wpick(LR, [['Twin Orbitals', 3], ['Crossfire Arcs', 3], ['Core Reactor', 3]]);
        T(g, 'Energy', enerK); T(g, 'Aperture', aperK); T(g, 'Core', coreK); T(g, 'Window', 'Pulse Arena');
        const HA = {
          'Cyan Surge': {
            void: pal('#040818 #081028 #0e1c3e #182c58'),
            grid: pal('#0c2c4c #1a6c98 #2ce2ff #9cf8ff #ffffff'),
            arc: pal('#681448 #cc2886 #ff4cc0 #ffb4e8'),
          },
          'Solar Overdrive': {
            void: pal('#120814 #1e0f20 #301a32 #462646'),
            grid: pal('#5a260a #b45414 #ff9828 #ffe07c #ffffff'),
            arc: pal('#0e4260 #1e94c8 #44f2ff #b4fcff'),
          },
          'Plasma Violet': {
            void: pal('#0a061a #140c30 #22164c #342270'),
            grid: pal('#42146e #842cc8 #c85cff #f4b4ff #ffffff'),
            arc: pal('#104664 #2298c4 #4cf4ff #bafcff'),
          },
        }[enerK];
        const sy = 38, cx = 25, cy = 20.5;
        // Obsidian-indigo Tron bulkhead with circuit conduits
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          let c = y >= sy ? HA.void[0] : HA.void[1];
          if (y === sy) c = HA.grid[3];
          else if (y === sy + 1) c = HA.grid[1];
          else if (y > sy + 2 && (Math.abs(x - cx) === 10 || Math.abs(x - cx) === 16 || y === sy + 5)) c = HA.void[2];
          else if (y < sy && (x === 2 || x === n - 3)) c = (y % 5 === 0) ? HA.grid[2] : HA.void[2];
          bg[y * n + x] = c;
        }
        // Arena aperture cutout (Hex Gate / Diamond Core / Archway Grid)
        const inAp = (x, y) => {
          if (y >= sy || y < 3 || x < 4 || x >= n - 4) return false;
          const dx = Math.abs(x + 0.5 - cx), dy = Math.abs(y + 0.5 - cy);
          if (aperK === 'Hex Gate') return dy <= 16.8 && dx * 0.866 + dy * 0.5 <= 20.2;
          if (aperK === 'Diamond Core') return dx <= 19.5 && dy <= 16.5 && dx + dy <= 29.5;
          if (y < 16) return (dx * dx) / (19.5 * 19.5) + ((16 - y) * (16 - y)) / (13 * 13) <= 1;
          return dx <= 19.5;
        };
        // Precompute crisp hexagonal energy grid inside the aperture!
        const hexEdge = []; // [idx, x, y, distFromCore]
        const hR = 5.4, hDx = 9.4, hDy = 8.1;
        for (let y = 2; y < sy; y++) for (let x = 3; x < n - 3; x++) {
          const i = y * n + x;
          if (!inAp(x, y)) {
            if (inAp(x - 1, y) || inAp(x + 1, y) || inAp(x, y - 1) || inAp(x, y + 1)) bg[i] = HA.grid[3];
            else if (inAp(x - 2, y) || inAp(x + 2, y) || inAp(x, y - 2) || inAp(x, y + 2)) bg[i] = HA.grid[1];
            continue;
          }
          glassM[i] = 1;
          bg[i] = HA.void[0];
          // Nearest hex cell distance
          const row = Math.round((y - cy) / hDy);
          let bestD = 99;
          for (let dr = -1; dr <= 1; dr++) {
            const rr = row + dr, hy0 = cy + rr * hDy;
            const shift = (rr & 1) ? hDx * 0.5 : 0;
            const col = Math.round((x - cx - shift) / hDx);
            for (let dc = -1; dc <= 1; dc++) {
              const hx0 = cx + shift + (col + dc) * hDx;
              const px = Math.abs(x + 0.5 - hx0), py = Math.abs(y + 0.5 - hy0);
              const hd = Math.max(px, px * 0.5 + py * 0.866);
              if (hd < bestD) bestD = hd;
            }
          }
          if (bestD > hR * 0.77) {
            bg[i] = HA.grid[0];
            hexEdge.push(i, x, y, Math.hypot(x + 0.5 - cx, y + 0.5 - 18.5));
          }
        }
        // glowing energy sill pips
        for (let k = -3; k <= 3; k++) put(g0, cx + k * 5, sy + 3, k === 0 ? HA.arc[3] : HA.grid[2]);
        const catX = 25, tails = LR.sign(), bot = sy + 1, ink = HA.void[0];
        const catCache = new Map();
        const shocks = [];
        const arcs = Array.from({ length: coreK === 'Crossfire Arcs' ? 3 : 2 }, (_, k) => ({
          a: k * Math.PI + LR.range(0, 1), w: (k & 1 ? -1 : 1) * LR.range(1.4, 2.0),
          rx: 11 + k * 3, ry: 7.5 + k * 2, trail: [],
          sx: 8 + k * 14, sy: 10 + k * 7, vx: (k & 1 ? -1 : 1) * 14, vy: (k === 1 ? -10 : 9)
        }));
        let last = 0, look = 0;
        return (t) => {
          const dt = clamp(t - last, 0, 0.25); last = t;
          for (const tp of g.input.taps()) {
            shocks.push({ x: clamp(tp.x * n, 6, n - 7), y: clamp(tp.y * n, 5, sy - 2), t0: t });
          }
          for (let k = shocks.length - 1; k >= 0; k--) if (t - shocks[k].t0 > 1.3) shocks.splice(k, 1);
          d.set(bg);
          const lure = g.input.down && g.input.inside ? { x: clamp(g.input.x * n, 6, n - 7), y: clamp(g.input.y * n, 5, sy - 3) } : null;
          // Expanding periodic + tap neon shockwaves illuminating the hexagonal energy grid!
          const w1 = (t * 14) % 28;
          const w2 = (t * 14 + 14) % 28;
          for (let k = 0; k < hexEdge.length; k += 4) {
            const idx = hexEdge[k], hx1 = hexEdge[k + 1], hy1 = hexEdge[k + 2], dc = hexEdge[k + 3];
            let glow = 0, isArc = false;
            const d1 = Math.abs(dc - w1), d2 = Math.abs(dc - w2);
            if (d1 < 2.6) glow = Math.max(glow, 1 - d1 / 2.6);
            if (coreK === 'Core Reactor' && d2 < 2.4) glow = Math.max(glow, (1 - d2 / 2.4) * 0.9);
            else if (d2 < 1.8) glow = Math.max(glow, (1 - d2 / 1.8) * 0.55);
            for (const sh of shocks) {
              const sr = (t - sh.t0) * 26;
              const ds = Math.abs(Math.hypot(hx1 - sh.x, hy1 - sh.y) - sr);
              if (ds < 2.8) { glow = Math.max(glow, 1.15 - ds / 2.8); isArc = true; }
            }
            if (lure) {
              const dl = Math.hypot(hx1 - lure.x, hy1 - lure.y);
              if (dl < 7.5) { glow = Math.max(glow, 1 - dl / 7.5); isArc = true; }
            }
            if (glow > 0.08) {
              if (isArc) d[idx] = glow > 0.78 ? WHITE : glow > 0.4 ? HA.arc[3] : HA.arc[2];
              else d[idx] = glow > 0.8 ? HA.grid[4] : glow > 0.5 ? HA.grid[3] : glow > 0.25 ? HA.grid[2] : HA.grid[1];
            }
          }
          // Core Reactor pulsing central hex node
          if (coreK === 'Core Reactor') {
            const pr = 3.2 + Math.sin(t * 5) * 0.8;
            K.ell(g, cx, 18.5, pr, pr, (x, y, nx, ny) => {
              const rr = Math.hypot(nx, ny);
              return rr < 0.45 ? WHITE : rr < 0.78 ? HA.grid[3] : HA.grid[2];
            });
          }
          // Trailing hard-light arcs zipping across the Pulse Arena
          let watch = null;
          for (const ar of arcs) {
            let ax, ay;
            if (coreK === 'Crossfire Arcs') {
              ar.sx += ar.vx * dt; ar.sy += ar.vy * dt;
              if (ar.sx < 8 || ar.sx > n - 9) ar.vx = -ar.vx;
              if (ar.sy < 6 || ar.sy > sy - 5) ar.vy = -ar.vy;
              ax = clamp(ar.sx, 7, n - 8); ay = clamp(ar.sy, 6, sy - 5);
            } else {
              ar.a += ar.w * dt;
              ax = cx + Math.cos(ar.a) * ar.rx;
              ay = 18.5 + Math.sin(ar.a) * ar.ry;
            }
            ar.trail.push(ax, ay);
            if (ar.trail.length > 24) ar.trail.splice(0, 2);
            for (let j = 0; j < ar.trail.length; j += 2) {
              const u = (j + 2) / ar.trail.length;
              const ix = Math.round(ar.trail[j]), iy = Math.round(ar.trail[j + 1]);
              if (ix >= 0 && ix < n && iy >= 0 && iy < n && glassM[iy * n + ix]) {
                d[iy * n + ix] = u > 0.84 ? WHITE : u > 0.45 ? HA.arc[3] : mix(d[iy * n + ix], HA.arc[2], u * 0.95);
                if (u > 0.72 && iy + 1 < sy && glassM[(iy + 1) * n + ix]) d[(iy + 1) * n + ix] = mix(d[(iy + 1) * n + ix], HA.arc[3], 0.75);
              }
            }
            watch = { x: ax, y: ay };
          }
          if (lure) {
            const lx = Math.round(lure.x), ly = Math.round(lure.y);
            put(g, lx, ly, WHITE);
            for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) put(g, lx + dx, ly + dy, HA.arc[3]);
            watch = lure;
          }
          // Hard-light Tron Cyber-Cat perched on the glowing arena sill (crisp dark outer ink separating from hex grid!)
          const want = watch ? clamp((watch.x - catX) / 9, -1, 1) : Math.sin(t * 0.6) * 0.6;
          look += (want - look) * (1 - Math.exp(-dt * 6.5));
          const tq = Math.round(look * 2) / 2, fq = Math.round(Math.sin(t * 2.5) * 3) / 3;
          const key = tq + ',' + fq;
          let cs = catCache.get(key);
          if (!cs) {
            tmpBuf.fill(0);
            renderCatShape({ n, d: tmpBuf }, catX, bot, 1.06, tails, tq, 0, 0, fq, 1.35,
              (x2, y2, nx, ny, part) => {
                if (part === 'back' && Math.abs(y2 - Math.round(bot - 14.5)) <= 0.6) return Math.abs(x2 - catX) < 1.2 ? WHITE : HA.arc[3];
                if (part === 'back' && Math.abs(x2 - catX) < 0.6 && y2 > bot - 13 && y2 < bot - 2 && (y2 % 2 === 0)) return HA.arc[2];
                return nx < -0.35 ? HA.void[1] : HA.void[0];
              },
              (buf, i) => {
                if (!buf[i - n] || !buf[i - 1] || !buf[i + 1]) buf[i] = (!buf[i - n] && glassM[i - n]) ? HA.arc[3] : HA.grid[3];
              },
              HA.void[0]
            );
            cs = []; for (let i = 0; i < n * n; i++) if (tmpBuf[i]) cs.push(i, tmpBuf[i]);
            if (catCache.size > 80) catCache.clear();
            catCache.set(key, cs);
          }
          for (let k = 0; k < cs.length; k += 2) d[cs[k]] = cs[k + 1];
        };
      }

      // -----------------------------------------------------------------------
      // STANDARD CAT WINDOW (Rich Structural & Atmospheric Variety)
      // -----------------------------------------------------------------------
      const rf = rareOf(g, 'Cat Window', 'Sun Catcher & Bell', 'Yarn Ball');
      const seed = R.int(1, 99999);
      const catK = chooseU(g, mixU(seed, 111), 'Ginger', [['Ginger', 26], ['Grey Tabby', 22], ['Tuxedo', 18], ['Calico', 16], ['Siamese', 10], ['Tortie', 8]]);
      const outK = chooseU(g, mixU(seed, 121), 'Snow Dusk', [['Snow Dusk', 26], ['Rainy Day', 22], ['Sunny Morning', 20], ['Starry Night', 18], ['Golden Sunset', 14]]), O = CW_OUT[outK];
      const winStyle = chooseU(g, mixU(seed, 141), 'Transom', [['Transom', 38], ['Arched', 24], ['Bay Mullion', 20], ['Attic Dormer', 18]]);
      const sillK = chooseU(g, mixU(seed, 161), 'Steaming Mug', [['Steaming Mug', 32], ['Potted Plant', 26], ['Books', 20], ['Two Cats', 12], ['Lantern', 10]]);
      const curK = winStyle === 'Arched' || winStyle === 'Attic Dormer' ? 'None' : choose(g, R, 'Red', [['Red', 28], ['Mustard', 22], ['Teal', 22], ['Blue', 18], ['None', 10]]);
      const birdK = choose(g, R, 'Robin', [['Robin', 32], ['Sparrow', 24], ['Bluebird', 22], ['Goldfinch', 22]]);
      const wallK = choose(g, R, 'Cream', [['Cream', 40], ['Green', 35], ['Plum', 25]]);
      T(g, 'Cat', catK); T(g, 'Outside', outK); T(g, 'Window', winStyle); T(g, 'Sill', sillK); T(g, 'Visitor', birdK);
      T(g, 'Rare Find', rf.label);
      const rfYarnC = rf.tier === 2 ? (rf.R.bool() ? [hx('#a42038'), hx('#e44862'), hx('#ff94a8')] : [hx('#205494'), hx('#4694dc'), hx('#98d4ff')]) : null;

      const ls = g.home ? -1 : R.sign();
      const sink = c => mix(mix(c, O.key, 0.08), O.amb, O.sink), sinkR = r => r.map(sink);
      const Wl = sinkR(CW_WALL[wallK]), frame = sinkR(CW_FRAME), wood = sinkR(CW_WOOD);
      const C = CW_CATS[catK], coat = C.c.map(c => mix(c, O.amb, O.sink * 0.3)), ink = mix(O.amb, hx('#100c18'), 0.48);
      const sy = g.home ? 37 : R.int(36, 38);
      const wx0 = g.home ? 7 : R.int(5, 8), wx1 = n - (g.home ? 7 : R.int(5, 8)), wy0 = g.home ? 2 : R.int(2, 4);
      const gx0 = wx0 + 4, gx1 = wx1 - 4, gy0 = wy0 + 4, gy1 = sy - 2;
      const railY = winStyle === 'Bay Mullion' ? Math.round(gy0 + (gy1 - gy0) * 0.48) : gy0 + 6;
      const midX = Math.round((gx0 + gx1) / 2);

      const inOuterWin = (x, y) => {
        if (x < wx0 || x >= wx1 || y < wy0 || y >= sy) return false;
        if (winStyle === 'Arched' && y < gy0 + 10) {
          const rx = (wx1 - wx0) / 2, dy = (gy0 + 10 - y) / (gy0 + 10 - wy0);
          return Math.abs(x + 0.5 - (wx0 + wx1) / 2) <= rx * Math.sqrt(Math.max(0, 1 - dy * dy));
        }
        return true;
      };
      const isGlass = (x, y) => {
        if (x < gx0 || x >= gx1 || y < gy0 || y >= gy1) return false;
        if (winStyle === 'Arched' && y < gy0 + 9) {
          const rx = (gx1 - gx0) / 2, dy = (gy0 + 9 - y) / 9;
          if (Math.abs(x + 0.5 - (gx0 + gx1) / 2) > rx * Math.sqrt(Math.max(0, 1 - dy * dy))) return false;
        }
        if (winStyle === 'Transom' && (y === railY || y === railY + 1)) return false;
        if (winStyle === 'Bay Mullion' && (y === railY || y === railY + 1 || x === midX || x === midX - 1)) return false;
        if (winStyle === 'Attic Dormer' && (y === gy0 + 7)) return false;
        return true;
      };

      const bg = new Uint32Array(n * n), g0 = { n, d: bg }, glassM = new Uint8Array(n * n);
      // Room wall (with slanted eaves if Attic Dormer!)
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        const u = ls < 0 ? x / n : 1 - x / n, v = 3 - u * 1.6 - (y > sy ? 1 : 0);
        const b = clamp(Math.floor(v + (X.dith4(x, y) - 0.5) * 0.45), 0, 4);
        let c = Wl[b];
        if (winStyle === 'Attic Dormer' && (x + y < 16 || (n - 1 - x) + y < 16)) c = Wl[Math.max(0, b - 1)];
        bg[y * n + x] = c;
      }

      // Outside skyline + optional moon/stars
      const hor = gy0 + Math.round((gy1 - gy0) * 0.56), houses = [];
      for (let x = gx0 - 2; x < gx1 + 2;) { const w = R.int(6, 10); houses.push({ x0: x, x1: x + w, top: hor + R.int(-4, 2), peak: R.bool(0.6), chim: R.bool(0.4) ? x + R.int(1, w - 2) : -9 }); x += w; }
      const branchSide = R.sign(), by0 = gy0 + R.int(4, 7), blen = Math.round((gx1 - gx0) * R.range(0.35, 0.48));
      const branch = [];
      for (let q = 0; q <= blen; q++) { const x = branchSide < 0 ? gx0 - 1 + q : gx1 - q, y = Math.round(by0 + q * 0.18 + Math.sin(q * 0.35) * 0.8); branch.push([x, y]); }
      const leaves = (O.mode === 'sun' || O.mode === 'sunset') ? branch.filter((_, q) => q > 2 && q % 2 === 0).map(([x, y], q) => ({ x, y, up: q % 2 ? -1 : 1, ph: R.range(0, TAU) })) : [];

      for (let y = gy0; y < gy1; y++) for (let x = gx0; x < gx1; x++) {
        const i = y * n + x;
        const v = (y - gy0) / (hor - gy0), sk = O.sky.length;
        let c = O.sky[clamp(Math.floor(v * sk + (X.dith4(x, y) - 0.5) * 0.35), 0, sk - 1)];
        const hs = houses.find(h => x >= h.x0 && x < h.x1);
        if (hs) {
          const mid = (hs.x0 + hs.x1) / 2, rt = hs.top - (hs.peak ? Math.round(3.2 - Math.abs(x + 0.5 - mid) * 0.8) : 0);
          if (x === hs.chim && y >= rt - 3 && y < rt) c = O.far[0];
          if (y >= rt) {
            const roofRow = y < rt + (hs.peak ? 2 : 1);
            c = roofRow ? (O.mode === 'snow' ? O.roof[(x + y) % 3 ? 0 : 1] : O.roof[x < mid ? 0 : 1]) : O.far[(x - hs.x0) % 4 === 0 ? 0 : 1];
            const wy = y - hs.top - 2, wxp = (x - hs.x0 - 1) % 4;
            if (!roofRow && wy >= 0 && wy % 4 < 2 && wxp < 2 && x > hs.x0 && x < hs.x1 - 1) {
              c = K.hash(hs.x0 + ((x - hs.x0 - 1) >> 2), wy >> 2, seed) < (O.mode === 'sun' ? 0.85 : O.mode === 'night' ? 0.45 : 0.32)
                ? mix(O.lit, O.far[1], 0.15) : mix(O.far[0], O.sky[0], 0.4);
            }
          }
        }
        bg[i] = c; glassM[i] = isGlass(x, y) ? 1 : 0;
      }

      // Crescent moon at Starry Night or warm sun orb at Golden Sunset
      if (O.mode === 'night') {
        const mox = branchSide < 0 ? gx1 - 7 : gx0 + 6, moy = gy0 + 5;
        K.ell(g0, mox, moy, 3.2, 3.2, (x, y, nx, ny) => glassM[y * n + x] && Math.hypot(nx - 0.35, ny + 0.15) > 0.65 ? hx('#fff4c8') : bg[y * n + x]);
      } else if (O.mode === 'sunset') {
        const sox = branchSide < 0 ? gx1 - 8 : gx0 + 8;
        K.ell(g0, sox, hor - 2, 4.2, 4.2, (x, y) => glassM[y * n + x] && y < hor ? hx('#ffec9e') : bg[y * n + x]);
      }

      // Branch outside
      const bark = O.mode === 'sun' ? hx('#4a3426') : mix(O.far[0], hx('#1a1218'), 0.5);
      for (const [x, y] of branch) { if (glassM[y * n + x]) put(g0, x, y, bark); if (glassM[(y + 1) * n + x]) put(g0, x, y + 1, bark); if (O.mode === 'snow' && glassM[(y - 1) * n + x]) put(g0, x, y - 1, O.roof[0]); }

      // Window frame & reveal
      for (let y = wy0; y < sy; y++) for (let x = wx0; x < wx1; x++) {
        const i = y * n + x;
        if (glassM[i] || !inOuterWin(x, y)) continue;
        if (x < wx0 + 2 || x >= wx1 - 2 || y < wy0 + 2) { bg[i] = (x < wx0 + 2 ? ls < 0 : ls > 0) || y < wy0 + 2 ? Wl[1] : Wl[0]; continue; }
        const edgeLit = (x === gx1 || y === gy1 || (y === railY + 2 && x >= gx0 && x < gx1));
        bg[i] = edgeLit ? frame[3] : (x === wx0 + 2 || y === wy0 + 2 || (y === railY && x >= gx0 && x < gx1)) ? frame[1] : frame[2];
      }

      // Inside wooden sill
      for (let y = sy; y < sy + 5 && y < n; y++) for (let x = wx0 - 3; x < wx1 + 3; x++) {
        if (x < 0 || x >= n) continue;
        const top = y < sy + 3, u = (y - sy) / 3;
        let c = top ? (K.hash((x + y * 5) >> 3, y, seed) < 0.2 ? wood[2] : wood[3]) : y === sy + 3 ? wood[4] : wood[1];
        if (top) c = mix(c, O.rim, O.sillLit * (1 - u * 0.6));
        bg[y * n + x] = c;
      }
      for (let x = wx0 - 3; x < wx1 + 3; x++) put(g0, x, sy + 5, mix(Wl[0], O.amb, 0.5));

      const catX = Math.round(n / 2 + (sillK === 'Two Cats' ? 4 : g.home ? 2 : R.range(-3, 3))), tails = g.home ? 1 : R.sign();
      const itemX = tails > 0 ? wx0 + 4 : wx1 - 5;
      const mugC = sinkR(pal('#5a1a1e #9a3436 #c85a50 #e88a78'));
      if (sillK === 'Potted Plant') {
        const Pp = pal('#4a2014 #8a3e22 #b85e34 #d8844e').map(sink), lf = pal('#1e4a2a #2e7a3a #5aaa4a').map(sink);
        for (let y = sy - 3; y < sy + 2; y++) for (let x = itemX - 2; x <= itemX + 2; x++) put(g0, x, y, y === sy - 3 ? Pp[3] : (x - itemX) * ls < 0 ? Pp[2] : Pp[1]);
        for (const [dx, dy, c] of [[0, -4, 2], [-1, -5, 1], [1, -5, 2], [0, -6, 2], [-2, -6, 1], [2, -7, 2], [0, -8, 1], [-1, -7, 2]]) put(g0, itemX + dx, sy + dy, lf[c]);
      } else if (sillK === 'Steaming Mug') {
        for (let y = sy - 3; y < sy + 2; y++) for (let x = itemX - 2; x <= itemX + 1; x++) put(g0, x, y, y === sy - 3 ? mugC[0] : (x - itemX) * ls < 0 ? mugC[3] : mugC[2]);
        put(g0, itemX + 2, sy - 2, mugC[1]); put(g0, itemX + 3, sy - 1, mugC[1]); put(g0, itemX + 2, sy, mugC[1]);
      } else if (sillK === 'Books') {
        rect(g0, itemX - 3, sy - 1, 7, 3, sink(hx('#34588c')));
        rect(g0, itemX - 2, sy - 3, 6, 2, sink(hx('#a83c34')));
        put(g0, itemX - 1, sy - 4, sink(hx('#e4c058')));
      } else if (sillK === 'Lantern') {
        softGlow(g0, itemX, sy - 3, 12, hx('#ffc464'), 0.36);
        rect(g0, itemX - 2, sy - 5, 4, 6, sink(hx('#4a3420')));
        rect(g0, itemX - 1, sy - 4, 2, 4, hx('#ffe498'));
      }

      // Radiator under sill
      if (g.home || R.bool(0.65)) {
        const rx0 = wx0 + 3, rx1 = wx1 - 3, ry0 = sy + 7;
        for (let y = ry0; y < n; y++) for (let x = rx0; x < rx1; x++) {
          const fin = (x - rx0) % 3, c = y === ry0 ? frame[3] : fin === 0 ? frame[0] : fin === 1 ? frame[2] : frame[1];
          bg[y * n + x] = (x - n / 2) * ls < 0 ? c : mix(c, O.amb, 0.25);
        }
        for (let x = rx0 - 1; x <= rx1; x++) put(g0, x, ry0 - 1, mix(Wl[0], O.amb, 0.4));
      }

      // Pre-bake static curtains into bg if present (saves per-frame work!)
      const curt = curK === 'None' ? null : sinkR(CW_CURT[curK]);
      const curtFront = [];
      if (curt) {
        const w = g.home ? 7 : 6;
        for (const side of [-1, 1]) {
          for (let y = 1; y < n; y++) {
            const tie = y > sy - 8 ? 1 : 0, ww = tie ? Math.max(3, w - Math.round((y - (sy - 8)) * 0.3) + (y > sy - 3 ? 2 : 0)) : w;
            for (let q = 0; q < ww; q++) {
              const x = side < 0 ? q : n - 1 - q, fold = (q + (side < 0 ? 0 : 1)) % 3;
              let c = fold === 0 ? curt[1] : fold === 1 ? curt[2] : curt[3];
              if ((side < 0) !== (ls < 0)) c = curt[Math.max(0, [1, 2, 3][fold] - 1)];
              if (q === ww - 1) c = curt[0];
              curtFront.push(y * n + x, c);
            }
            if (y === sy - 8) for (let q = 0; q < w - 1; q++) curtFront.push(y * n + (side < 0 ? q : n - 1 - q), mix(hx('#d8b060'), O.amb, O.sink * 0.5));
          }
        }
        for (let x = 0; x < n; x++) curtFront.push(x, mix(hx('#3a2a1a'), O.amb, 0.3));
      }

      const frameCells = [];
      for (let y = wy0; y < sy; y++) for (let x = wx0; x < wx1; x++) if (!glassM[y * n + x]) frameCells.push(y * n + x);

      const sc = sillK === 'Two Cats' ? 0.96 : (g.home ? 1.08 : R.range(0.98, 1.1)), bot = sy + 1;
      const furPaint = (cObj, cCoat, cX) => (x2, y2, nx, ny, part) => {
        const lit = nx * ls;
        let k = lit > 0.3 ? 3 : lit > -0.55 ? 2 : 1;
        if (ny > 0.75 && part === 'haunch') k = Math.min(k, 1);
        let c = cCoat[k];
        if (cObj.stripe && part !== 'ear' && part !== 'tail' && part !== 'head') {
          const ax = Math.abs(x2 - cX - 0.5);
          if (ax > 1.5 && Math.sin((bot - y2) * 0.95 - ax * 0.55) > 0.72) c = cCoat[Math.max(0, k - 2)];
        }
        if (cObj.stripe && part === 'tail' && Math.round(x2 + y2) % 4 === 0) c = cCoat[Math.max(0, k - 2)];
        if (cObj.tux && part === 'tail' && y2 < bot - 3) c = cCoat[4];
        if (cObj.patch) {
          const h = K.hash((x2 - cX + 20) >> 2, (y2 - bot + 40) / 3 | 0, seed);
          if (h < 0.28) c = cObj.patch[0][Math.min(2, Math.max(0, k - 1))];
          else if (h < 0.42) c = cObj.patch[1][Math.min(2, Math.max(0, k - 1))];
        }
        if (cObj.point && (part === 'ear' || part === 'tail')) c = cObj.point[Math.min(2, Math.max(0, k - 1))];
        if (cObj.tortie && K.hash(x2 >> 1, y2 >> 1, seed) < 0.36) c = cCoat[clamp(k + 1, 0, 4)];
        if (part === 'nose') c = cObj.point ? cObj.point[0] : cCoat[1];
        return c;
      };
      const mainPaint = furPaint(C, coat, catX);
      const kitK = sillK === 'Two Cats' ? (catK === 'Ginger' ? 'Tuxedo' : 'Ginger') : null;
      const kitCoat = kitK ? CW_CATS[kitK].c.map(c => mix(c, O.amb, O.sink * 0.3)) : null;
      const kitX = catX - 13;
      const kitPaint = kitK ? furPaint(CW_CATS[kitK], kitCoat, kitX) : null;

      // Precomputed bird palette map (avoids Object.fromEntries per frame!)
      const B = CW_BIRDS[birdK];
      const bTint = c => O.mode === 'sun' ? c : mix(c, O.sky[0], 0.1);
      const birdMap = { B: bTint(B.b), H: bTint(B.h), E: hx('#120c14'), k: bTint(B.k), W: bTint(B.w), T: bTint(B.b), f: bTint(B.k), w: bTint(mix(B.b, WHITE, 0.15)) };
      const birdInk = mix(ink, O.sky[0], 0.3);

      const perches = [];
      for (let q = 3; q < blen - 1; q += 2) if (Math.abs(branch[q][0] - catX) > 9) perches.push({ x: branch[q][0], y: branch[q][1] - 1 });
      for (let x = gx0 + 3; x < gx1 - 3; x += 3) if (Math.abs(x - catX) > 10) perches.push({ x, y: gy1 - 1, ledge: 1 });
      if (!perches.length) perches.push({ x: gx0 + 3, y: gy1 - 1, ledge: 1 });

      const visits = [], purrs = [], tapGlints = [];
      const plan = (t0, tx, ty) => {
        let p = perches[0], bd = 1e9;
        for (const pp of perches) { const dd = Math.abs(pp.x - tx) + Math.abs(pp.y - ty) * 0.6; if (dd < bd) { bd = dd; p = pp; } }
        const from = K.hash((t0 * 7) | 0, 1, seed) < 0.5 ? -1 : 1;
        visits.push({ t0, p, from, to: -from, stay: 4 + K.hash((t0 * 3) | 0, 2, seed) * 3, hop: K.hash(t0 | 0, 3, seed) < 0.5 ? -1 : 1 });
        if (visits.length > 3) visits.shift();
      };
      const every = O.mode === 'sun' ? 7 : 10, off = K.hash(5, 5, seed) * 2;
      let nextV = 1.2 + off, vk = 0;

      const fallN = O.mode === 'rain' ? 42 : O.mode === 'snow' ? 38 : O.mode === 'night' ? 22 : 0;
      const fall = Array.from({ length: fallN }, () => ({ x: R.range(0, n), y: R.range(0, n), v: R.range(0.7, 1.3), near: R.bool(0.25), ph: R.range(0, TAU) }));
      const drops = O.mode === 'rain' ? Array.from({ length: 8 }, () => ({ x: R.int(gx0 + 1, gx1 - 2), y0: R.range(gy0, gy1), v: R.range(1.2, 3), stop: R.range(0.3, 0.7), ph: R.range(0, 5) })) : [];

      let last = 0, look = 0, curl = 1.2, happy = 0;
      const catCache = new Map();

      return (t) => {
        const dt = clamp(t - last, 0, 0.25); last = t;
        for (const tp of g.input.taps()) {
          const tx = tp.x * n, ty = tp.y * n;
          if (Math.abs(tx - catX) < 10 && ty > bot - 26 && ty < bot + 3) {
            // Tapped the cat! Happy purr sparkles + ear perk!
            happy = 1.2;
            for (let k = 0; k < 4; k++) purrs.push({ x: catX + (k - 1.5) * 3, y: bot - 25, t0: t + k * 0.08, ph: k * 1.7 });
          } else if (tx > wx0 && tx < wx1 && ty < sy) {
            plan(t, tx, ty);
            tapGlints.push({ x: tx, y: ty, t0: t });
          }
        }
        happy = Math.max(0, happy - dt);
        if (t >= nextV) { vk++; plan(t, gx0 + K.hash(vk, 1, seed) * (gx1 - gx0), gy0 + K.hash(vk, 2, seed) * (gy1 - gy0)); nextV = t + every + K.hash(vk, 3, seed) * 4; }
        d.set(bg);

        // Weather outside
        if (O.mode === 'rain') {
          for (const f of fall) {
            const y = ((f.y + t * 34 * f.v) % (n + 6)) - 3, x = Math.round(((f.x - (t * 34 * f.v) * 0.25) % n + n) % n);
            for (let q = 0; q < (f.near ? 4 : 3); q++) { const xx = x - (q >> 1), yy = Math.round(y) + q, i = yy * n + xx; if (yy >= 0 && yy < n && xx >= 0 && xx < n && glassM[i]) d[i] = mix(d[i], O.fall, f.near ? 0.65 : 0.4); }
          }
        } else if (O.mode === 'snow') {
          for (const f of fall) {
            const y = ((f.y + t * 4 * f.v) % (n + 4)) - 2, x = ((f.x + Math.sin(t * 0.8 + f.ph) * 2.5) % n + n) % n, xx = Math.round(x), yy = Math.round(y);
            if (yy >= 0 && yy < n && xx >= 0 && xx < n && glassM[yy * n + xx]) d[yy * n + xx] = mix(d[yy * n + xx], O.fall, 0.9);
            if (f.near && yy + 1 < n && xx + 1 < n && glassM[(yy + 1) * n + xx + 1]) d[(yy + 1) * n + xx + 1] = mix(d[(yy + 1) * n + xx + 1], O.fall, 0.5);
          }
        } else if (O.mode === 'night') {
          for (const f of fall) {
            const xx = Math.round(f.x), yy = Math.round(f.y);
            if (yy >= gy0 && yy < hor && xx >= gx0 && xx < gx1 && glassM[yy * n + xx] && Math.sin(t * 2.5 + f.ph) > 0.1) d[yy * n + xx] = O.fall;
          }
        }
        for (const lf of leaves) {
          const s = Math.sin(t * 2 + lf.ph) > 0.3 ? 1 : 0;
          const lc = O.mode === 'sunset' ? hx('#6e5830') : hx('#4a8a3a'), lc2 = O.mode === 'sunset' ? hx('#a87e42') : hx('#7ab84a');
          put(g, lf.x, lf.y - lf.up - s, lc); put(g, lf.x + 1, lf.y - lf.up - s, lc2);
        }

        // Birds
        let watch = null;
        for (const v of visits) {
          const u = t - v.t0, fly = 1.4, sx = v.from < 0 ? gx0 - 6 : gx1 + 5, ex = v.to < 0 ? gx0 - 6 : gx1 + 5;
          let x, y, fr = 0, f = 1;
          if (u < 0) continue;
          if (u < fly) { const w = ease(u / fly); x = sx + (v.p.x - sx) * w; y = gy0 + 2 + (v.p.y - gy0 - 2) * w - Math.sin(w * Math.PI) * 4; fr = 1 + (((t * 10) | 0) & 1); f = v.p.x >= sx ? 1 : -1; if (w > 0.9) fr = 0; }
          else if (u < fly + v.stay) { const w = u - fly, hopK = Math.floor(w / 1.4), hp = (w % 1.4) / 1.4; x = v.p.x + (hopK % 2) * v.hop * 2; y = v.p.y - (hp < 0.15 && hopK > 0 ? 1 : 0); fr = hp > 0.5 && hp < 0.75 ? 3 : 0; f = (hopK % 3 === 1) ? -1 : 1; }
          else if (u < fly * 2 + v.stay) { const w = ease((u - fly - v.stay) / fly); x = v.p.x + (ex - v.p.x) * w; y = v.p.y - w * 12; fr = 1 + (((t * 10) | 0) & 1); f = ex >= v.p.x ? 1 : -1; }
          else continue;
          const s = CW_BIRD[fr], bx = Math.round(x - s.w / 2), byy = Math.round(y - s.h + 1);
          K.blit(Lc, s, bx, byy, birdMap, f < 0);
          for (let yy = byy; yy < byy + s.h; yy++) for (let xx = bx; xx < bx + s.w; xx++) if (yy >= 0 && yy < n && xx >= 0 && xx < n && !glassM[yy * n + xx]) Lc.d[yy * n + xx] = 0;
          commitBox(g, Lc, birdInk, bx - 1, byy - 1, bx + s.w, byy + s.h);
          if (!watch || Math.abs(x - catX) < Math.abs(watch.x - catX)) watch = { x, y };
        }

        for (const i of frameCells) d[i] = bg[i];

        // Raindrops on glass
        for (const dr of drops) {
          const cyc = 6 / dr.v, u = ((t + dr.ph) % cyc) / cyc, k = Math.floor((t + dr.ph) / cyc), x = dr.x + Math.round((K.hash(k, 1, seed) - 0.5) * 6);
          const y = Math.round(gy0 + (dr.y0 - gy0) * K.hash(k, 2, seed) + (u < dr.stop ? 0 : (u - dr.stop) / (1 - dr.stop)) * (gy1 - gy0));
          if (y >= 1 && y + 1 < n && x >= 0 && x < n && glassM[y * n + x]) {
            d[(y - 1) * n + x] = mix(d[(y - 1) * n + x], O.fall, 0.25);
            d[y * n + x] = mix(O.fall, WHITE, 0.45);
          }
        }

        // Tap glass glint
        for (let k = tapGlints.length - 1; k >= 0; k--) {
          const tg = tapGlints[k], u = t - tg.t0;
          if (u > 0.55) { tapGlints.splice(k, 1); continue; }
          const r2 = 1 + u * 8;
          for (let a = 0; a < 8; a++) {
            const th = (a / 8) * TAU, gx = Math.round(tg.x + Math.cos(th) * r2), gy = Math.round(tg.y + Math.sin(th) * r2);
            if (gx >= 0 && gx < n && gy >= 0 && gy < n && glassM[gy * n + gx]) d[gy * n + gx] = mix(d[gy * n + gx], WHITE, 0.7 * (1 - u / 0.55));
          }
        }

        // Hold & drag playful laser dot!
        const laser = g.input.down && g.input.inside ? { x: clamp(g.input.x * n, wx0 + 2, wx1 - 3), y: clamp(g.input.y * n, wy0 + 2, sy + 2) } : null;
        if (laser) watch = laser;

        // Cat animation & cached stamp
        const want = watch ? clamp((watch.x - catX) / 8, -1, 1) : [0, 0, -0.6, 0, 0.7, 0, 0][Math.floor((t + K.hash(1, 9, seed) * 9) / 2.6) % 7];
        look += (want - look) * (1 - Math.exp(-dt * (laser ? 10 : 6)));
        const tw = Math.floor(t / 2.3), twOn = happy > 0 || ((t % 2.3) < 0.25 && K.hash(tw, 4, seed) < 0.5), twS = K.hash(tw, 5, seed) < 0.5 ? -1 : 1;
        curl += (((watch || happy > 0) ? 1.9 : 1.2) - curl) * (1 - Math.exp(-dt * 2.5));
        const flick = Math.sin(t * (watch || happy > 0 ? 5.5 : 2.2)) * (watch || happy > 0 ? 1.15 : 0.6);

        K.ell(g, catX - ls * 1.5, sy + 1.6, 9.5 * sc, 1.6, (x, y) => mix(d[y * n + x], O.amb, 0.35));
        const tq = Math.round(look * 2) / 2, fq = Math.round(flick * 4) / 4, cq = Math.round(curl * 4) / 4;
        const eL = happy > 0 ? -1.2 : (twOn && twS < 0 ? -1.4 : 0), eR = happy > 0 ? 1.2 : (twOn && twS > 0 ? 1.4 : 0);
        const key = tq + ',' + eL + ',' + eR + ',' + fq + ',' + cq;
        let cs = catCache.get(key);
        if (!cs) {
          tmpBuf.fill(0);
          const rimFn = (buf, i) => {
            if (!buf[i - n] && glassM[i - n]) buf[i] = mix(buf[i], O.rim, 0.6);
            else if ((!buf[i - 1] && glassM[i - 1]) || (!buf[i + 1] && glassM[i + 1])) buf[i] = mix(buf[i], O.rim, 0.3);
          };
          const res = renderCatShape({ n, d: tmpBuf }, catX, bot, sc, tails, tq, eL, eR, fq, cq, mainPaint, rimFn, ink);
          if (res.side) {
            const mx = Math.round(res.hxp + 0.5 + res.side * 6 * sc) + res.side * 2, wc = mix(O.rim, WHITE, 0.4);
            put({ n, d: tmpBuf }, mx, res.hyp + 1, wc); put({ n, d: tmpBuf }, mx + res.side, res.hyp + 1, wc);
            put({ n, d: tmpBuf }, mx, res.hyp + 3, wc); put({ n, d: tmpBuf }, mx + res.side, res.hyp + 4, wc);
          }
          if (kitPaint) {
            renderCatShape({ n, d: tmpBuf }, kitX, bot, 0.68, -1, tq, eR * 0.5, eL * 0.5, -fq, cq, kitPaint, rimFn, ink);
          }
          cs = []; for (let i = 0; i < n * n; i++) if (tmpBuf[i]) cs.push(i, tmpBuf[i]);
          if (catCache.size > 160) catCache.clear();
          catCache.set(key, cs);
        }
        for (let k = 0; k < cs.length; k += 2) d[cs[k]] = cs[k + 1];

        // Purr sparkles floating up when cat is tapped
        for (let k = purrs.length - 1; k >= 0; k--) {
          const p = purrs[k], u = t - p.t0;
          if (u < 0) continue;
          if (u > 1.1) { purrs.splice(k, 1); continue; }
          const px = Math.round(p.x + Math.sin(u * 5 + p.ph) * 1.5), py = Math.round(p.y - u * 8);
          put(g, px, py, u < 0.5 ? hx('#ff94b0') : hx('#ffd6e0'));
          put(g, px + 1, py - 1, WHITE);
        }

        // Laser dot rendered over window/sill
        if (laser) {
          const lx = Math.round(laser.x), ly = Math.round(laser.y);
          put(g, lx, ly, WHITE);
          for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) put(g, lx + dx, ly + dy, hx('#ff4868'));
        }

        // Steam from mug or lantern flicker
        if (sillK === 'Steaming Mug') {
          for (let q = 0; q < 7; q++) {
            const y = sy - 4 - q - Math.floor(frac(t * 0.6) * 2), x = Math.round(itemX + Math.sin(q * 0.6 + t * 1.6) * 1.2);
            if (y > 0 && x >= 0 && x < n) d[y * n + x] = mix(d[y * n + x], hx('#f0eae4'), 0.35 * (1 - q / 7));
          }
        } else if (sillK === 'Lantern') {
          const fl = ((t * 9) | 0) & 1;
          put(g, itemX, sy - 3 - fl, WHITE); put(g, itemX - 1, sy - 2, hx('#ffb84c'));
        }

        // Static pre-baked curtains on top
        for (let k = 0; k < curtFront.length; k += 2) d[curtFront[k]] = curtFront[k + 1];
        // Rare Find Tier 1: hanging crystal Sun Catcher prism in window + Golden Collar Bell on cat!
        if (rf.tier === 1) {
          const sx = Math.round(midX + (catX > midX ? -5 : 5)), sw = Math.round(Math.sin(t * 1.8) * 0.7);
          const prCols = [hx('#ff7898'), hx('#ffe268'), hx('#74e8f8'), hx('#c896ff')];
          const ci = ((t * 4) | 0) % 4;
          for (let y = gy0; y <= gy0 + 4; y++) put(g, sx + (y > gy0 + 2 ? sw : 0), y, hx('#e0c468'));
          put(g, sx + sw, gy0 + 5, WHITE); put(g, sx + sw - 1, gy0 + 6, prCols[ci]); put(g, sx + sw + 1, gy0 + 6, prCols[(ci + 2) % 4]);
          put(g, sx + sw, gy0 + 7, prCols[(ci + 1) % 4]);
          // Gleaming crimson collar & gold jingle bell at cat's neck!
          const nx0 = Math.round(catX), ny0 = Math.round(bot - 10 * sc);
          rect(g, nx0 - 2, ny0, 5, 1, hx('#d42e34'));
          put(g, nx0, ny0 + 1, hx('#f8cc3a')); put(g, nx0, ny0, WHITE);
        }
        // Rare Find Tier 2: Secret Yarn Ball gently rocking on the window sill with trailing thread!
        if (rf.tier === 2 && rfYarnC) {
          const rock = Math.round(Math.sin(t * 2.1) * 1.4);
          const yx = clamp(Math.round(catX + (catX > 25 ? -10 : 10)) + rock, gx0 + 2, gx1 - 4), yy = sy - 3;
          // 5x5 round wound yarn ball with cross-strands
          rect(g, yx - 1, yy - 2, 3, 5, rfYarnC[1]); rect(g, yx - 2, yy - 1, 5, 3, rfYarnC[1]);
          put(g, yx - 1, yy - 1, rfYarnC[2]); put(g, yx, yy - 2, rfYarnC[2]);
          put(g, yx + 1, yy, rfYarnC[0]); put(g, yx, yy + 1, rfYarnC[0]); put(g, yx - 1, yy + 1, rfYarnC[2]);
          // Trailing loose yarn thread curled along the sill
          const dir = catX > yx ? 1 : -1;
          put(g, yx + dir * 3, yy + 2, rfYarnC[1]); put(g, yx + dir * 4, yy + 2, rfYarnC[2]);
          put(g, yx + dir * 5, yy + 1, rfYarnC[1]); put(g, yx + dir * 6, yy + 2, rfYarnC[0]);
        }
      };
    },
  });

  // =========================================================================================================
  // 3. BATH BUBBLES
  // =========================================================================================================
  const BB_LIGHT = {
    'Morning Day': { key: hx('#f6f8ff'), amb: hx('#262e48'), sink: 0.06, win: pal('#a8c2dc #c4d8ea #dce8f4'), candle: 0, rain: 0 },
    'Rose Dusk': { key: hx('#ffb07a'), amb: hx('#2a2040'), sink: 0.24, win: pal('#d87878 #f09e7e #ffd09e'), candle: 1, rain: 0 },
    Candlelight: { key: hx('#ffbc68'), amb: hx('#161220'), sink: 0.48, win: pal('#18203e #22305a #2e4070'), candle: 3, rain: 0 },
    'Rainy Steam': { key: hx('#d2e4f6'), amb: hx('#1c243a'), sink: 0.22, win: pal('#5e728c #788ea6 #9ab0c4'), candle: 1, rain: 1 },
  };
  const BB_TILES = {
    'Mint Tiles': { t: pal('#2a524a #3e7a6a #62a490 #8ccab4'), wall: pal('#7e8a7c #b0b49a #d8d4b6') },
    'Blue Mosaic': { t: pal('#24365e #36548a #5a7eb4 #8aaad6'), wall: pal('#8a8070 #b4a890 #d8ccb0') },
    'Rose Ceramic': { t: pal('#5e3442 #8e5262 #c07a8a #e2a6ae'), wall: pal('#7a8478 #a2ae9c #c8d2bc') },
    'Cedar Spa': { t: pal('#4c2e1c #784c2e #a46e44 #cc9666'), wall: pal('#6a5848 #9a8670 #c8b69e') },
  };
  const BB_TUBS = {
    White: pal('#5e6274 #9ca0b2 #cfd1dc #e6e7ee'),
    Mint: pal('#2a6252 #44917a #78c0a4 #b0e2ca'),
    Pink: pal('#844656 #be7686 #e6a4ae #fad2d2'),
    Navy: pal('#18163a #222e5a #3a5084 #6e88b0'),
    Copper: pal('#481e10 #864022 #c67242 #f2ac78'),
    Cedar: pal('#3e2212 #6e4224 #9c663a #ca945e'),
  };
  const BB_FEET = { Brass: pal('#4a300c #9a6e24 #d8ae52 #fff0b0'), Chrome: pal('#363a46 #747a8a #b8c0cc #f0f4fa') };
  const BB_SUDS = {
    'Snow White': pal('#5e6494 #8e96c4 #c0c8e4 #e8ecf4 #fbfaf4'),
    Lavender: pal('#4e467c #7c6eb0 #b2a2dc #dcd2f4 #f8f2ff'),
    'Rose Petal': pal('#704c68 #a47494 #d6a8c0 #f2d4e2 #fff4f8'),
    'Ocean Fizz': pal('#2c6274 #4c96a8 #84cad4 #c0ecee #eeffff'),
  };
  const BB_DUCK = { Yellow: pal('#9a5e06 #e0a016 #fcd23a #fff08a'), Pink: pal('#8a3a5a #d06a8a #f4a0b8 #ffd8e2'), White: pal('#7a7a8a #b8b8c4 #e8e8ee #ffffff') };
  const BB_TOWEL = { Sand: pal('#958670 #c8ba9c #e8dec6'), Rose: pal('#8e5a5c #c08a86 #e2b8b0'), Sky: pal('#56708e #86a2c0 #b6cce0'), Sage: pal('#5e7058 #8ea284 #bccdb0') };
  const BB_GLASS = { Amber: pal('#5e360c #a4682a #dca052'), Teal: pal('#1e4a4e #3a8480 #78c2b6'), Rose: pal('#663048 #a65c78 #dc9cb0') };

  const BB_DUCKS = [K.spr([
    '....HHH.',
    '...HHEHk',
    'T..HHHHk',
    'TBBBBBB.',
    'BBWWBBBB',
    '.BBBBBB.',
  ]), K.spr([
    '..HH.',
    '.HEHk',
    'THHH.',
    'BBBBB',
    '.BBB.',
  ]), K.spr([  // Toy Boat
    '...mm...',
    '...mSS..',
    '...mSSS.',
    'BBBBBBBB',
    '.BBWWBB.',
    '..BBBB..',
  ]), K.spr([  // Bath Frog
    '.EE..EE.',
    'EHHHEHHE',
    '.HHHHHH.',
    'BBBBBBBB',
    '.BBWWBB.',
  ]), K.spr([  // Mini Submarine
    '....PP..',
    '....P...',
    '..HHHH..',
    'TBBWBBWB',
    '.BBBBBB.',
  ])];

  add({
    name: 'Bath Bubbles', countTraits: ["Light","Toy","Suds","Rare Find"], seed: 0, sizes: [50], fps: 12,
    interactive: 'Tap bubbles to pop them, tap the toy to hop, or tap the faucet to run water; hold and drag to blow a bubble-wand trail.',
    recipe: 'A clawfoot, sunken tile, hammered copper or cedar ofuro bath heaped with breathing foam (snow white, lavender, rose petal or ocean fizz) and bobbing bath toys (rubber duck, crowned duck, toy boat, bath frog or mini sub). Tap bubbles to pop, tap the faucet for a splash, or drag to blow shimmering bubbles. Rare Legendary editions: Hot Spring Onsen, Cauldron Brew, Galaxy Soak.',
    make(R, U, g) {
      const { n, d } = g;
      const leg = legOf(g, 'Bath Bubbles', ['Hot Spring Onsen', 'Cauldron Brew', 'Galaxy Soak']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');

      const Ld = K.layer(n);
      const sparks = (cx2, cy2, e, base) => {
        for (const [dx, dy] of [[e, 0], [-e, 0], [0, e], [0, -e], [e - 1, e - 1], [1 - e, e - 1], [e - 1, 1 - e], [1 - e, 1 - e]]) {
          if (e > 1 || Math.abs(dx) + Math.abs(dy) === e) put(g, cx2 + dx, cy2 + dy, mix(d[clamp(cy2 + dy, 0, n - 1) * n + clamp(cx2 + dx, 0, n - 1)], base, 0.7));
        }
      };

      // -----------------------------------------------------------------------
      // LEGENDARY EDITIONS FOR BATH BUBBLES
      // -----------------------------------------------------------------------
      if (leg) {
        const LR = leg.R, lseed = LR.int(1, 99999);
        const bg = new Uint32Array(n * n), g0 = { n, d: bg };

        // ---- LEG 0: HOT SPRING ONSEN (Open-air Mountain Stone Rotenburo!) ----
        if (leg.id === 0) {
          const seaK = wpick(LR, [['Winter Snow', 3], ['Sakura Mist', 3], ['Autumn Maple', 3]]);
          const skyK = wpick(LR, [['Moonlit Blue', 3], ['Dawn Rose', 3], ['Lantern Night', 3]]);
          const fltK = wpick(LR, [['Towel Duck & Yuzu', 3], ['Twin Ducks', 3], ['Wooden Bucket', 3]]);
          T(g, 'Season', seaK); T(g, 'Sky', skyK); T(g, 'Floaters', fltK); T(g, 'Tub', 'Stone Onsen');
          const SKY = {
            'Moonlit Blue': pal('#0e1830 #1a2c4e #2c4672 #4c6c96'),
            'Dawn Rose': pal('#282246 #5c3c64 #a45e78 #e69c92'),
            'Lantern Night': pal('#0c1022 #161e38 #243050 #3a4a6e'),
          }[skyK];
          const rock = pal('#222430 #3c404e #5c6272 #828898');
          const water = pal('#184a54 #2a707c #489ca4 #82ccc8 #ccf2ec');
          const capC = seaK === 'Winter Snow' ? hx('#eef4fc') : seaK === 'Sakura Mist' ? hx('#f6b4c8') : hx('#dc5428');
          const wood = pal('#52341c #885a32 #be8850 #e8bc7e');
          const wl = 28;
          // Open alpine sky & distant misty mountain ridge
          for (let y = 0; y < wl; y++) for (let x = 0; x < n; x++) {
            const v = clamp(Math.floor((y / wl) * 4 + (X.dith4(x, y) - 0.5) * 0.4), 0, 3);
            const ridge = 17 + Math.round(Math.sin(x * 0.14 + lseed) * 4 + Math.cos(x * 0.08) * 3);
            bg[y * n + x] = y > ridge ? mix(SKY[0], rock[1], 0.55) : SKY[v];
          }
          // Moon or warm glowing wood lantern on rock post
          const lx = LR.bool(0.5) ? 9 : n - 10;
          if (skyK === 'Moonlit Blue') K.ell(g0, n - lx, 8, 4, 4, () => hx('#fff4d4'));
          softGlow(g0, lx, 15, 16, hx('#ffbe60'), 0.42);
          rect(g0, lx - 1, 17, 2, 10, wood[0]);
          rect(g0, lx - 2, 12, 5, 5, wood[1]); rect(g0, lx - 1, 13, 3, 3, hx('#ffe69c'));
          rect(g0, lx - 3, 11, 7, 1, rock[1]);
          // Hot spring steaming mineral water pool
          for (let y = wl; y < n; y++) for (let x = 0; x < n; x++) {
            const dep = (y - wl) / (n - wl);
            bg[y * n + x] = water[clamp(Math.floor(3.2 - dep * 2.2 + (X.dith4(x, y) - 0.5) * 0.35), 0, 4)];
          }
          // Basalt boulders framing the pool rim (back & front sides)
          const boulders = [[4, 30, 8, 6], [14, 29, 7, 4.5], [38, 29, 8, 5], [46, 32, 7, 6], [6, 44, 9, 6], [22, 47, 10, 5], [38, 46, 11, 6]];
          for (const [bx, by, rx, ry] of boulders) {
            K.ell(g0, bx, by, rx, ry, (x, y, nx, ny) => ny < -0.55 ? capC : ny < -0.1 ? rock[3] : nx < 0 ? rock[2] : rock[1]);
          }
          // Bamboo spout pouring spring water
          const spSide = lx < 25 ? 1 : -1, spX = spSide > 0 ? 41 : 8;
          for (let q = 0; q < 9; q++) { put(g0, spX - spSide * q, 21 + (q >> 2), hx('#6c8c3e')); put(g0, spX - spSide * q, 22 + (q >> 2), hx('#4a682a')); }
          const flFall = Array.from({ length: 24 }, () => ({ x: LR.range(0, n), y: LR.range(0, 38), v: LR.range(3, 5.5), ph: LR.range(0, TAU) }));
          const duckC = BB_DUCK.Yellow, beak = [hx('#c84a14'), hx('#f6863a')];
          const bubbles = [];
          let last = 0, splash = 0, bk = 0, duckJump = -9;
          return (t) => {
            const dt = clamp(t - last, 0, 0.25); last = t;
            for (const tp of g.input.taps()) {
              const tx = tp.x * n, ty = tp.y * n;
              if (Math.abs(tx - 24) < 7 && Math.abs(ty - 35) < 6) duckJump = t;
              splash = 1.6;
              for (let k = 0; k < 6; k++) bubbles.push({ x: tx + (K.hash(bk++, k, lseed) - 0.5) * 8, y: clamp(ty, 26, 42), v: 5 + K.hash(bk, k + 2, lseed) * 3, t0: t });
            }
            splash = Math.max(0, splash - dt);
            d.set(bg);
            // Pouring water jet from bamboo spout
            const jetX = spX - spSide * 9;
            for (let y = 23; y < 32; y++) put(g, jetX + (((t * 10 + y) | 0) & 1 ? 0 : -spSide), y, (y + ((t * 12) | 0)) % 2 ? WHITE : water[4]);
            if (splash > 0) for (let k = -3; k <= 3; k++) put(g, jetX + k, 32, WHITE);
            // Water ripples
            for (let y = wl + 2; y < 44; y += 4) for (let x = 8; x < 42; x++) if (Math.sin(x * 0.45 + t * 2 + y) > 0.78) d[y * n + x] = water[4];
            // Floating duck (wearing a folded white onsen towel on its head!) + yuzu citrus / bucket
            const dx = 24 + Math.sin(t * 0.5) * 3, bt = t - duckJump, jump = bt >= 0 && bt < 0.6 ? Math.sin(bt / 0.6 * Math.PI) * 3.5 : 0;
            const dy = 34 + Math.sin(t * 1.6) * 0.7 - jump;
            const x0 = Math.round(dx - 4), y0 = Math.round(dy - 5);
            K.blit(Ld, BB_DUCKS[0], x0, y0, (ch, q, rr) => ch === 107 ? beak[rr <= 1 ? 1 : 0] : ch === 69 ? hx('#1a1014') : ch === 87 ? duckC[1] : rr === 0 ? duckC[3] : duckC[2], spSide < 0);
            commitBox(g, Ld, rock[0], x0 - 1, y0 - 1, x0 + 8, y0 + 6);
            // Tiny white folded towel on the duck's head!
            rect(g, x0 + (spSide < 0 ? 1 : 4), y0 - 1, 3, 2, hx('#f8f6f0'));
            if (fltK === 'Towel Duck & Yuzu') {
              for (const [yx, yy] of [[15, 37], [33, 36], [19, 40]]) { K.ell(g, yx + Math.sin(t + yx) * 0.8, yy, 1.8, 1.5, () => hx('#f8c434')); put(g, yx, yy - 1, hx('#4a8a3a')); }
            } else if (fltK === 'Twin Ducks') {
              const x1 = Math.round(dx - 10), y1 = Math.round(dy + 1);
              K.blit(Ld, BB_DUCKS[1], x1, y1, (ch) => ch === 107 ? beak[1] : ch === 69 ? hx('#1a1014') : duckC[2], spSide < 0);
              commitBox(g, Ld, rock[0], x1 - 1, y1 - 1, x1 + 6, y1 + 5);
            } else {
              rect(g, 13, 35, 6, 4, wood[2]); rect(g, 13, 36, 6, 1, hx('#d8a642')); rect(g, 14, 34, 4, 1, wood[3]);
            }
            // Rising hot-spring steam plumes
            for (let k = 0; k < 6; k++) {
              const sx = 10 + k * 6, sy2 = 30 - ((t * 5 + k * 4) % 18);
              for (let q = 0; q < 5; q++) {
                const px = Math.round(sx + Math.sin(t * 1.4 + q * 0.6 + k) * 1.8), py = Math.round(sy2 - q);
                if (py > 2 && py < wl + 4) d[py * n + px] = mix(d[py * n + px], WHITE, 0.35 * (1 - q / 5));
              }
            }
            // Drag steam/bubble swirl
            if (g.input.down && g.input.inside) {
              const gx = clamp(g.input.x * n, 4, n - 5), gy = clamp(g.input.y * n, 6, 42);
              bubbles.push({ x: gx, y: gy, v: 6, t0: t });
            }
            for (let k = bubbles.length - 1; k >= 0; k--) {
              const b = bubbles[k], y = b.y - (t - b.t0) * b.v;
              if (y < 4 || t - b.t0 > 1.5) { bubbles.splice(k, 1); continue; }
              put(g, Math.round(b.x + Math.sin(t * 4 + k) * 1.5), Math.round(y), WHITE);
            }
            if (bubbles.length > 30) bubbles.splice(0, bubbles.length - 30);
            // Seasonal snowfall / sakura petals / maple leaves
            for (const f of flFall) {
              const y = ((f.y + t * f.v) % 40), x = ((f.x + Math.sin(t * 1.1 + f.ph) * 2.5) % n + n) % n;
              put(g, Math.round(x), Math.round(y), capC);
            }
          };
        }

        // ---- LEG 1: CAULDRON BREW (Witch's Bubbling Cast-Iron Cauldron!) ----
        if (leg.id === 1) {
          const elixK = wpick(LR, [['Amethyst Draught', 3], ['Veridian Tonic', 3], ['Solar Elixir', 3]]);
          const hrthK = wpick(LR, [['Ember Coals', 3], ['Blue Flame', 3], ['Rune Ring', 3]]);
          const famK = wpick(LR, [['Wizard Duck', 3], ['Brew Frog', 3], ['Twin Familiars', 3]]);
          T(g, 'Elixir', elixK); T(g, 'Hearth', hrthK); T(g, 'Familiar', famK); T(g, 'Tub', 'Cast-Iron Cauldron');
          // Strictly NO #1afe49! Veridian uses rich jade-aqua (#28b88a / #6ce8bc).
          const EL = {
            'Amethyst Draught': pal('#34145c #6c2ca8 #b058e6 #e29cff #fbe2ff'),
            'Veridian Tonic': pal('#0e3e38 #1c7864 #36b892 #7ce4bc #d4fcf0'),
            'Solar Elixir': pal('#54200c #9e4814 #e48a24 #ffd056 #fff4b4'),
          }[elixK];
          const HR = {
            'Ember Coals': [hx('#c83418'), hx('#f8882c'), hx('#ffe278')],
            'Blue Flame': [hx('#2258c8'), hx('#4cb4ff'), hx('#d4f4ff')],
            'Rune Ring': [hx('#9038d8'), hx('#e084ff'), hx('#fff0ff')],
          }[hrthK];
          const iron = pal('#12101a #242232 #3a384e #5c5a74');
          const stone = pal('#161222 #241e34 #362e4c');
          // Stone apothecary nook & potion shelves (varied per hash!)
          const archWin = LR.bool(0.5), shelfY = LR.int(10, 13), famSide = LR.sign();
          for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
            const m = (y % 6 === 0) || ((x + ((y / 6) | 0) * 4) % 9 === 0);
            bg[y * n + x] = y > 43 ? stone[0] : m ? stone[0] : stone[y < 20 ? 2 : 1];
          }
          if (archWin) {
            // Small gothic apothecary moon-window behind cauldron
            for (let y = 4; y < 17; y++) for (let x = 19; x <= 30; x++) {
              if (y > 9 || Math.hypot(x - 24.5, y - 9.5) < 5.8) bg[y * n + x] = (x === 24 || x === 25 || y === 10) ? stone[0] : hx('#162448');
            }
            put(g0, 22, 7, hx('#fff2b8')); put(g0, 23, 7, hx('#fff2b8')); put(g0, 22, 8, hx('#fff2b8'));
          }
          // Potion shelves high on wall (varied bottle arrangement & colors per hash)
          rect(g0, 3, shelfY, 15, 2, hx('#4a2c1c')); rect(g0, 32, shelfY, 15, 2, hx('#4a2c1c'));
          const pCols = [hx('#d84c68'), hx('#54a8e8'), hx('#f0be48'), hx('#b464e8'), hx('#e87c3c')];
          const bXs = archWin ? [5, 10, 14, 34, 39, 43] : [5, 9, 14, 21, 27, 34, 39, 43];
          for (let k = 0; k < bXs.length; k++) {
            const bx = bXs[k], bh = 3 + ((k + lseed) % 3), c = pCols[(k * 2 + lseed) % pCols.length];
            rect(g0, bx, shelfY - bh, 3, bh, c); put(g0, bx + 1, shelfY - bh - 1, hx('#e8dcc4')); put(g0, bx, shelfY - bh + 1, WHITE);
          }
          softGlow(g0, 25, 25, 22, EL[2], 0.34);
          // Cast-iron cauldron body + rolled rim + handles + legs
          const rimY = 26;
          K.ell(g0, 25, 35, 16, 10.5, (x, y, nx, ny) => y < rimY ? bg[y * n + x] : iron[nx < -0.35 ? 3 : nx < 0.35 ? 2 : 1]);
          rect(g0, 9, rimY, 32, 3, iron[2]); rect(g0, 8, rimY, 34, 1, iron[3]);
          // Glowing potion drip over front lip (position varies per hash!)
          const dripX = 25 + famSide * LR.int(4, 10);
          rect(g0, dripX, rimY + 2, 2, 4, EL[3]); put(g0, dripX, rimY + 6, EL[4]);
          // Side iron rings
          for (const hx2 of [7, 42]) { put(g0, hx2, 31, iron[3]); put(g0, hx2, 32, iron[2]); put(g0, hx2, 33, iron[3]); }
          // Iron feet
          rect(g0, 13, 43, 3, 4, iron[1]); rect(g0, 34, 43, 3, 4, iron[1]);
          // Glowing potion mounds overflowing the rim
          const mounds = [[15, 25, 4.5], [21, 23, 5.2], [28, 23.5, 5.0], [34, 25, 4.2], [25 + famSide * 2, 21, 4.2]];
          for (const [mx, my, mr] of mounds) K.ell(g0, mx, my, mr, mr * 0.85, (x, y, nx, ny) => EL[ny < -0.25 ? 4 : ny < 0.3 ? 3 : 2]);
          const bubbles = Array.from({ length: 9 }, (_, k) => ({ x: 13 + k * 3, y: 24 - (k % 3) * 2, r: 1.5 + (k % 2) * 0.8, v: 3.5 + (k % 3), t0: -k * 0.4, ph: k * 1.5 }));
          let last = 0, bk = 0, surge = 0;
          return (t) => {
            const dt = clamp(t - last, 0, 0.25); last = t;
            for (const tp of g.input.taps()) {
              surge = 1.4;
              for (let k = 0; k < 7; k++) bubbles.push({ x: clamp(tp.x * n, 11, 39) + (K.hash(bk++, k, lseed) - 0.5) * 8, y: clamp(tp.y * n, 16, 25), r: 1.4 + (k % 3) * 0.6, v: 5 + K.hash(bk, k + 1, lseed) * 4, t0: t, ph: k });
            }
            surge = Math.max(0, surge - dt);
            d.set(bg);
            // Animated hearth flames/runes under cauldron
            for (let x = 16; x <= 34; x += 2) {
              const fl = Math.sin(t * 9 + x * 0.8) > 0 ? 1 : 0;
              put(g, x, 46, HR[0]); put(g, x, 45 - fl, HR[1]); if (fl) put(g, x, 44, HR[2]);
            }
            // Familiar bobbing clearly above the brew!
            const fx = 25 + famSide * 3 + Math.sin(t * 0.9) * 2.5, fy = 21 + Math.sin(t * 2) * 0.8 - (surge > 0 ? Math.sin(surge * 6) * 2 : 0);
            const spr = famK === 'Brew Frog' ? BB_DUCKS[3] : BB_DUCKS[0];
            const x0 = Math.round(fx - spr.w / 2), y0 = Math.round(fy - spr.h);
            K.blit(Ld, spr, x0, y0, (ch, q, rr) => {
              if (ch === 69) return rr === 0 ? WHITE : EL[4];
              if (ch === 107) return hx('#f68838');
              if (ch === 87 && famK === 'Brew Frog') return hx('#c8e484');
              return famK === 'Brew Frog' ? (rr <= 2 ? hx('#60a848') : hx('#3a7630')) : BB_DUCK.Yellow[2];
            }, famSide < 0);
            commitBox(g, Ld, iron[0], x0 - 1, y0 - 1, x0 + spr.w, y0 + spr.h);
            if (famK !== 'Brew Frog') {
              // Tiny pointed witch hat on the duck!
              const hx3 = famSide < 0 ? x0 : x0 + 3;
              rect(g, hx3, y0 - 1, 5, 1, iron[1]); rect(g, hx3 + 1, y0 - 3, 3, 2, iron[2]); put(g, hx3 + 2, y0 - 4, EL[3]);
            }
            if (famK === 'Twin Familiars') {
              const x1 = Math.round(fx - 10), y1 = Math.round(fy - 4);
              K.blit(Ld, BB_DUCKS[1], x1, y1, (ch) => ch === 69 ? EL[4] : ch === 107 ? hx('#f68838') : BB_DUCK.Pink[2], false);
              commitBox(g, Ld, iron[0], x1 - 1, y1 - 1, x1 + 6, y1 + 5);
            }
            // Drag magic stirring vortex
            if (g.input.down && g.input.inside) {
              const gx = g.input.x * n, gy = g.input.y * n;
              bubbles.push({ x: gx + Math.sin(t * 14) * 2, y: gy, r: 1.8, v: 6, t0: t, ph: t });
              put(g, Math.round(gx), Math.round(gy), WHITE);
            }
            // Rising luminescent arcane bubbles & sparks
            if (Math.floor(t * 4) !== Math.floor((t - dt) * 4)) {
              bubbles.push({ x: 14 + K.hash(bk++, 1, lseed) * 22, y: 23, r: 1.4 + K.hash(bk, 2, lseed) * 1.4, v: 4.5 + K.hash(bk, 3, lseed) * 2.5, t0: t, ph: bk });
            }
            for (let k = bubbles.length - 1; k >= 0; k--) {
              const b = bubbles[k], u = t - b.t0, y = b.y - u * b.v, x = b.x + Math.sin(u * 2.5 + b.ph) * 2;
              if (y < 2 || u > 3.2) { if (y >= 2) sparks(Math.round(x), Math.round(y), 2, EL[4]); bubbles.splice(k, 1); continue; }
              const r = b.r;
              for (let yy = Math.floor(y - r); yy <= Math.ceil(y + r); yy++) for (let xx = Math.floor(x - r); xx <= Math.ceil(x + r); xx++) {
                const dd = Math.hypot(xx + 0.5 - x, yy + 0.5 - y);
                if (dd <= r + 0.3 && dd >= r - 0.9 && xx >= 0 && xx < n && yy >= 0 && yy < n) d[yy * n + xx] = mix(d[yy * n + xx], EL[3], 0.7);
              }
              put(g, Math.round(x - r * 0.3), Math.round(y - r * 0.3), WHITE);
            }
            if (bubbles.length > 32) bubbles.splice(0, bubbles.length - 32);
          };
        }

        // ---- LEG 2: GALAXY SOAK (Zero-Gravity Celestial Crystal Tub in Nebula!) ----
        const cosK = wpick(LR, [['Pastel Nebula', 3], ['Aurora Veil', 3], ['Rose Supernova', 3]]);
        const tubGK = wpick(LR, [['Crystal Shell', 3], ['Gilded Crescent', 3], ['Cloud Basin', 3]]);
        const orbK = wpick(LR, [['Ringed Duck', 3], ['Star Fleet', 3], ['Moon Duck', 3]]);
        T(g, 'Cosmos', cosK); T(g, 'Tub', tubGK); T(g, 'Orbiter', orbK); T(g, 'Suds', 'Starlight Cloud');
        const CS = {
          'Pastel Nebula': { sky: pal('#0c0a24 #181442 #2a1e5e #442c7c'), cloud: pal('#5a4694 #9476d4 #ccaef4 #f4e2ff #ffffff'), acc: hx('#ff9ce4'), acc2: hx('#82e8ff') },
          'Aurora Veil': { sky: pal('#081024 #10203e #1a3458 #2a4c74'), cloud: pal('#285e78 #4894ac #82ccd8 #c8f0f4 #f8ffff'), acc: hx('#fce078'), acc2: hx('#78f0d8') },
          'Rose Supernova': { sky: pal('#180a20 #301438 #52204c #7a3058'), cloud: pal('#783458 #b85a7c #e894a8 #fcd0d8 #fff6f8'), acc: hx('#ffd878'), acc2: hx('#ffa4cc') },
        }[cosK];
        const rimY = 30;
        // Cosmic backdrop with nebula glow
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          const v = clamp(Math.floor((y / n) * 4 + (X.dith4(x, y) - 0.5) * 0.5), 0, 3);
          bg[y * n + x] = CS.sky[v];
        }
        softGlow(g0, 14, 14, 22, CS.acc, 0.25);
        softGlow(g0, 36, 18, 18, CS.acc2, 0.22);
        // Crescent moon high in corner
        const mox = LR.bool(0.5) ? 9 : n - 10;
        K.ell(g0, mox, 8, 4.2, 4.2, (x, y, nx, ny) => Math.hypot(nx - 0.4, ny + 0.1) > 0.68 ? hx('#fff4d0') : bg[y * n + x]);
        // Floating celestial tub
        const tCol = tubGK === 'Gilded Crescent' ? pal('#644414 #b27e2a #ecc258 #fff2a8') : tubGK === 'Crystal Shell' ? pal('#3a4884 #6a84c8 #a4c4f4 #e4f2ff') : pal('#5e5484 #9a8ec4 #d4ccf0 #f6f4ff');
        for (let y = rimY; y <= rimY + 11; y++) {
          const v = (y - rimY) / 11;
          const ins = tubGK === 'Gilded Crescent' ? Math.round(v * v * 10) : Math.round(v * v * 5);
          for (let x = 5 + ins; x < n - 5 - ins; x++) {
            const facet = tubGK === 'Crystal Shell' ? (((x + y) >> 2) & 1) : 0;
            bg[y * n + x] = y === rimY ? tCol[3] : facet ? tCol[2] : (x < 22 ? tCol[2] : tCol[1]);
          }
        }
        // Starlight cloud-foam puffs heaped in tub
        const puffs = [[11, 29, 4.5], [18, 27, 5.5], [26, 26, 6.0], [34, 27.5, 5.2], [40, 29.5, 4.0], [22, 23, 4.4], [30, 23.5, 4.2]];
        for (const [px, py, pr] of puffs) K.ell(g0, px, py, pr, pr * 0.88, (x, y, nx, ny) => CS.cloud[ny < -0.35 ? 4 : ny < 0.15 ? 3 : ny < 0.55 ? 2 : 1]);
        const stars = Array.from({ length: 30 }, () => ({ x: LR.int(1, n - 2), y: LR.int(1, n - 2), ph: LR.range(0, TAU) }));
        const orbs = Array.from({ length: 8 }, (_, k) => ({ x: 10 + k * 4.5, y: 26 - (k % 3) * 4, r: 1.5 + (k % 3) * 0.7, v: 2.5 + (k % 3) * 0.9, t0: -k * 0.5, ph: k * 1.3, c: k & 1 ? CS.acc : CS.acc2 }));
        const shoots = [];
        let last = 0, bk = 0;
        return (t) => {
          const dt = clamp(t - last, 0, 0.25); last = t;
          for (const tp of g.input.taps()) {
            const tx = tp.x * n, ty = tp.y * n;
            shoots.push({ x: tx, y: ty, t0: t });
            for (let k = 0; k < 5; k++) orbs.push({ x: tx + (K.hash(bk++, k, lseed) - 0.5) * 8, y: ty, r: 1.6 + (k % 2) * 0.8, v: 4.5, t0: t, ph: k, c: k & 1 ? CS.acc : CS.acc2 });
          }
          d.set(bg);
          for (const st of stars) if (Math.sin(t * 3 + st.ph) > 0.1 && st.y < 24) put(g, st.x, st.y, Math.sin(t * 3 + st.ph) > 0.7 ? WHITE : CS.cloud[3]);
          // Shooting stars
          for (let k = shoots.length - 1; k >= 0; k--) {
            const sh = shoots[k], u = t - sh.t0;
            if (u > 0.9) { shoots.splice(k, 1); continue; }
            const sx = Math.round(sh.x + u * 24), sy2 = Math.round(sh.y + u * 9);
            put(g, sx, sy2, WHITE); put(g, sx - 1, sy2, CS.acc); put(g, sx - 2, sy2 - 1, CS.acc2);
          }
          // Cosmic duck bobbing in starlight foam!
          const dx = 25 + Math.sin(t * 0.7) * 4, dy = 24.5 + Math.sin(t * 1.5) * 1.2;
          const x0 = Math.round(dx - 4), y0 = Math.round(dy - 5);
          const dCol = orbK === 'Moon Duck' ? BB_DUCK.White : BB_DUCK.Yellow;
          K.blit(Ld, BB_DUCKS[0], x0, y0, (ch, q, rr) => ch === 107 ? hx('#ff9452') : ch === 69 ? hx('#1a1026') : rr === 0 ? dCol[3] : dCol[2], false);
          commitBox(g, Ld, CS.sky[0], x0 - 1, y0 - 1, x0 + 8, y0 + 6);
          if (orbK === 'Ringed Duck') {
            for (let q = -5; q <= 5; q++) put(g, Math.round(dx + q), Math.round(dy - 2 + q * 0.25), q % 2 ? CS.acc : WHITE);
          } else if (orbK === 'Star Fleet') {
            const x1 = Math.round(dx - 10), y1 = Math.round(dy - 3 + Math.cos(t * 2));
            K.blit(Ld, BB_DUCKS[1], x1, y1, (ch) => ch === 69 ? CS.sky[0] : CS.acc, false);
            commitBox(g, Ld, CS.sky[0], x1 - 1, y1 - 1, x1 + 6, y1 + 5);
          }
          if (g.input.down && g.input.inside) {
            orbs.push({ x: g.input.x * n, y: g.input.y * n, r: 2, v: 4, t0: t, ph: t * 3, c: CS.acc });
          }
          // Floating nebula bubbles & mini planets
          if (Math.floor(t * 3) !== Math.floor((t - dt) * 3)) orbs.push({ x: 10 + K.hash(bk++, 4, lseed) * 30, y: 24, r: 1.5 + K.hash(bk, 5, lseed) * 1.3, v: 3.5, t0: t, ph: bk, c: bk & 1 ? CS.acc : CS.acc2 });
          for (let k = orbs.length - 1; k >= 0; k--) {
            const o = orbs[k], u = t - o.t0, y = o.y - u * o.v, x = o.x + Math.sin(u * 1.6 + o.ph) * 2.2;
            if (y < 2 || u > 4) { orbs.splice(k, 1); continue; }
            const r = o.r;
            for (let yy = Math.floor(y - r); yy <= Math.ceil(y + r); yy++) for (let xx = Math.floor(x - r); xx <= Math.ceil(x + r); xx++) {
              const dd = Math.hypot(xx + 0.5 - x, yy + 0.5 - y);
              if (dd <= r + 0.3 && dd >= r - 0.9 && xx >= 0 && xx < n && yy >= 0 && yy < n) d[yy * n + xx] = mix(d[yy * n + xx], o.c, 0.72);
            }
            put(g, Math.round(x - r * 0.35), Math.round(y - r * 0.35), WHITE);
          }
          if (orbs.length > 30) orbs.splice(0, orbs.length - 30);
        };
      }

      // -----------------------------------------------------------------------
      // STANDARD BATH BUBBLES (Rich Structural & Atmospheric Variety)
      // -----------------------------------------------------------------------
      const rf = rareOf(g, 'Bath Bubbles', 'Rainbow Bubble', 'Peeking Cat');
      const seed = R.int(1, 99999);
      const lightK = chooseU(g, mixU(seed, 7), 'Morning Day', [['Morning Day', 30], ['Rose Dusk', 24], ['Candlelight', 24], ['Rainy Steam', 22]]), L = BB_LIGHT[lightK];
      const wallK = chooseU(g, mixU(seed, 41), 'Mint Tiles', [['Mint Tiles', 28], ['Blue Mosaic', 24], ['Rose Ceramic', 24], ['Cedar Spa', 24]]);
      const shapeK = chooseU(g, mixU(seed, 93), 'Clawfoot', [['Clawfoot', 38], ['Sunken Tile', 22], ['Copper Basin', 20], ['Wooden Ofuro', 20]]);
      const toyK = chooseU(g, mixU(seed, 127), 'Rubber Duck', [['Rubber Duck', 45], ['Toy Boat', 20], ['Bath Frog', 18], ['Crown Duck', 10], ['Submarine', 7]]);
      const sudsK = chooseU(g, mixU(seed, 163), 'Snow White', [['Snow White', 55], ['Lavender', 20], ['Rose Petal', 15], ['Ocean Fizz', 10]]);
      const tubColor = shapeK === 'Copper Basin' ? 'Copper' : shapeK === 'Wooden Ofuro' ? 'Cedar' : chooseU(g, mixU(seed, 133), 'White', [['White', 40], ['Mint', 20], ['Pink', 18], ['Navy', 22]]);
      const tubLabel = shapeK === 'Copper Basin' || shapeK === 'Wooden Ofuro' ? shapeK : (tubColor === 'White' ? shapeK : tubColor + ' ' + shapeK);
      const duckK = choose(g, R, 'Yellow', [['Yellow', 65], ['Pink', 20], ['White', 15]]);
      const towelK = choose(g, R, 'Rose', [['Sand', 25], ['Rose', 25], ['Sky', 25], ['Sage', 25]]);
      const glassK = choose(g, R, 'Teal', [['Amber', 34], ['Teal', 33], ['Rose', 33]]);
      const ducks = (toyK === 'Rubber Duck' || toyK === 'Crown Duck') ? (g.home ? 1 : wpick(R, [[1, 50], [2, 30], [3, 20]])) : 1;
      T(g, 'Light', lightK); T(g, 'Tub', tubLabel); T(g, 'Toy', toyK); T(g, 'Wall', wallK); T(g, 'Suds', sudsK);
      T(g, 'Rare Find', rf.label);
      const rfBubPh = rf.tier === 1 ? rf.R.range(0, TAU) : 0;
      const rfCatGinger = rf.tier === 2 ? rf.R.bool() : true;

      const ls = g.home ? -1 : R.sign();
      const sink = c => mix(mix(c, L.key, 0.06), L.amb, L.sink), sinkR = r => r.map(sink);
      const Ti = sinkR(BB_TILES[wallK].t), Wa = sinkR(BB_TILES[wallK].wall), tub = sinkR(BB_TUBS[tubColor]);
      const feet = sinkR(BB_FEET[tubColor === 'Navy' || tubColor === 'Copper' || tubColor === 'Cedar' || R.bool(0.4) ? 'Brass' : 'Chrome']);
      const foam = BB_SUDS[sudsK].map(c => mix(mix(c, L.key, 0.12), L.amb, L.sink * 0.42));
      const duckC = BB_DUCK[duckK].map(c => mix(mix(c, L.key, 0.1), L.amb, L.sink * 0.28)), beak = [hx('#c84a14'), hx('#f6863a')].map(c => mix(c, L.amb, L.sink * 0.28));
      const ink = mix(L.amb, hx('#0e0c18'), 0.35), softInk = mix(ink, Wa[0], 0.45);
      const rimY = g.home ? 30 : R.int(29, 32), tx0 = g.home ? 3 : R.int(2, 5), tx1 = n - (g.home ? 3 : R.int(2, 5)), floorY = rimY + 13, tileTop = g.home ? 17 : R.int(15, 20);
      const tapC = BB_FEET.Chrome.map(c => mix(mix(c, L.key, 0.2), L.amb, L.sink * 0.48));
      const bg = new Uint32Array(n * n), g0 = { n, d: bg };

      // Wall: tiles or cedar slats up to a ledge, painted plaster above
      for (let y = 0; y < floorY; y++) for (let x = 0; x < n; x++) {
        const u = ls < 0 ? x / n : 1 - x / n, lit = u < 0.45 ? 1 : 0;
        let c;
        if (y < tileTop) c = Wa[clamp(1 + lit - (y < 2 ? 1 : 0), 0, 2)];
        else if (y === tileTop) c = Ti[3];
        else if (y === tileTop + 1) c = Ti[0];
        else if (wallK === 'Cedar Spa') {
          c = (x % 4 === 0) ? Ti[0] : Ti[1 + lit];
        } else {
          const gx = (x + 1) % 5 === 0, gy = (y - tileTop - 1) % 5 === 0;
          c = gx || gy ? mix(Ti[3], Ti[2], 0.4) : Ti[1 + lit];
          if (!gx && !gy && (x + 2) % 5 === 1 && (y - tileTop - 1) % 5 === 1) c = mix(Ti[2 + lit], WHITE, 0.14);
        }
        bg[y * n + x] = c;
      }

      // Checked tiled floor
      for (let y = floorY; y < n; y++) for (let x = 0; x < n; x++) {
        const sx = Math.floor((x - n / 2) / (3 + (y - floorY) * 0.25)), sy2 = Math.floor((y - floorY) / 2.5);
        bg[y * n + x] = (sx + sy2) & 1 ? sink(hx('#bab4aa')) : sink(hx('#6a6472'));
      }

      // Frosted window
      const wx = ls < 0 ? R.int(3, 6) : n - R.int(3, 6) - 12, wy = R.int(2, 4), ww = 12, wh = Math.min(12, tileTop + 4 - wy);
      for (let y = wy; y < wy + wh; y++) for (let x = wx; x < wx + ww; x++) {
        const fr = x === wx || x === wx + ww - 1 || y === wy || y === wy + wh - 1 || x === wx + (ww >> 1) || y === wy + (wh >> 1);
        bg[y * n + x] = fr ? sink(hx('#e8e4dc')) : L.win[clamp(Math.floor((y - wy) / wh * 3 + ((x * 3 + y * 5) % 7 === 0 ? 1 : 0)), 0, 2)];
      }
      for (let x = wx - 1; x < wx + ww + 1; x++) put(g0, x, wy + wh, sink(hx('#c8c2b8')));

      // Mirror
      const mw = 10, my = 2, mh = clamp(tileTop - 5 - my, 8, 12), mx = ls < 0 ? n - R.int(5, 8) - mw : R.int(5, 8), mcx = mx + mw / 2 - 0.5, mcy = my + mh / 2 - 0.5;
      const frameM = sinkR(pal('#6a4a1a #b08a3a #e2c272'));
      const mirrorCells = [];
      K.ell(g0, mcx + 0.5, mcy + 0.5, mw / 2 + 1, mh / 2 + 1, (x, y, nx, ny) => (nx * ls < -0.2 ? frameM[2] : ny > 0.3 ? frameM[0] : frameM[1]));
      K.ell(g0, mcx + 0.5, mcy + 0.5, mw / 2, mh / 2, (x, y, nx, ny) => { mirrorCells.push(x, y, nx, ny); return Wa[0]; });

      // Towel on rail OR hanging corner fern
      const gL = ls < 0 ? wx + ww + 1 : mx + mw + 2, gR = ls < 0 ? mx - 3 : wx - 2;
      if (gR - gL + 1 >= 8) {
        const tw = Math.min(6, gR - gL - 1), tA = Math.round((gL + gR + 1) / 2 - tw / 2), railY = wy + 1, tl = Math.min(7, tileTop - 3 - railY), Tw = sinkR(BB_TOWEL[towelK]);
        for (let x = tA - 3; x < tA + tw + 3; x++) put(g0, x, railY, feet[x === tA - 3 || x === tA + tw + 2 ? 1 : 2]);
        for (let y = railY - 1; y <= railY + tl; y++) for (let q = 0; q < tw; q++) {
          const v = y - railY, side = ls < 0 ? q : tw - 1 - q;
          if (v === -1 && (q === 0 || q === tw - 1)) continue;
          let c = v <= 0 ? Tw[2] : side === 0 ? Tw[2] : side === tw - 1 ? Tw[0] : Tw[1];
          if (v === tl - 1) c = Tw[0];
          if (v === tl - 3) c = mix(c, WHITE, 0.45);
          put(g0, tA + q, y, c);
        }
      }
      if (wallK === 'Rose Ceramic') {
        const fx = ls < 0 ? n - 4 : 3, lf = pal('#1e4a2a #2e7a3a #5aaa4a').map(sink);
        for (let q = 0; q < 9; q++) { put(g0, fx + (q % 2 ? -1 : 1), q, lf[1]); put(g0, fx, q, lf[2]); }
      }

      // Bottles & candles
      const candles = [], Lb = K.layer(n), Gl = sinkR(BB_GLASS[glassK]);
      const bottle = (bx, h) => {
        for (let y = tileTop - h; y < tileTop; y++) for (let q = 0; q < 3; q++) {
          const v = y - (tileTop - h), side = ls < 0 ? q : 2 - q;
          if (v < 2 && q !== 1) continue;
          Lb.d[y * n + bx + q] = v === 0 ? tapC[2] : v === 1 ? Gl[1] : side === 0 ? Gl[2] : side === 2 ? Gl[0] : Gl[1];
        }
      };
      bottle(ls < 0 ? mx + 1 : mx + mw - 4, 6);
      if (R.bool(0.5) && !L.candle) bottle(ls < 0 ? mx + 5 : mx + mw - 8, 4);
      K.commit(g0, Lb, softInk);
      if (L.candle) {
        candles.push({ x: ls < 0 ? mx + mw - 3 : mx + 1, y: tileTop - 1, h: 4 });
        if (L.candle > 1) candles.push({ x: ls < 0 ? mx + 5 : mx + mw - 7, y: tileTop - 1, h: 3 });
        candles.push({ x: ls < 0 ? tx0 + 3 : tx1 - 5, y: rimY - 1, h: 5 });
        if (L.candle > 2) candles.push({ x: ls < 0 ? tx0 + 7 : tx1 - 9, y: rimY - 1, h: 3 });
      }
      for (const c of candles) softGlow(g0, c.x + 0.5, c.y - c.h - 1, 14, L.key, lightK === 'Candlelight' ? 0.48 : 0.28);

      // Tub body: Clawfoot, Sunken Tile, Copper Basin, or Wooden Ofuro!
      const bodyB = rimY + (shapeK === 'Clawfoot' ? 10 : 12), Lt = K.layer(n);
      for (let y = rimY; y <= bodyB; y++) {
        const v = (y - rimY) / (bodyB - rimY);
        const ins = shapeK === 'Clawfoot' ? Math.round(v * v * v * 5) : shapeK === 'Copper Basin' ? Math.round(v * v * 4) : 0;
        for (let x = tx0 + ins; x < tx1 - ins; x++) {
          const nx = (x + 0.5 - (tx0 + tx1) / 2) / ((tx1 - tx0) / 2), lit = nx * ls;
          let c = y <= rimY + 1 ? (y === rimY ? tub[3] : tub[2]) : lit > 0.45 ? tub[2] : lit > -0.55 ? tub[1] : tub[0];
          if (shapeK === 'Wooden Ofuro') {
            if (y === rimY + 4 || y === rimY + 9) c = feet[2];
            else if ((x - tx0) % 4 === 0 && y > rimY + 1) c = tub[0];
          } else if (shapeK === 'Sunken Tile' && y > rimY + 2) {
            if ((x - tx0) % 6 === 0 || (y - rimY) % 4 === 0) c = tub[0];
          } else if (shapeK === 'Copper Basin' && y > rimY + 2) {
            if (Math.abs(nx - ls * 0.52) < 0.14) c = tub[3];
            else if (K.hash(x >> 1, y >> 1, seed) < 0.24 && lit > -0.2) c = mix(c, tub[3], 0.45);
          }
          if (y === bodyB && (shapeK === 'Clawfoot' || shapeK === 'Copper Basin')) c = tub[0];
          if (y === rimY + 2) c = mix(c, tub[0], 0.45);
          Lt.d[y * n + x] = c;
        }
      }
      K.commit(g0, Lt, ink);
      if (shapeK === 'Clawfoot') for (const fx of [tx0 + 6, tx1 - 8]) {
        const F = K.spr(['.ab.', 'abbc', '.bc.', 'abbc']);
        K.blit(g0, F, fx, bodyB + 1, { a: feet[3], b: feet[2], c: feet[1] });
        for (let x = fx - 1; x < fx + 5; x++) put(g0, x, bodyB + 5, mix(bg[clamp(bodyB + 5, 0, n - 1) * n + clamp(x, 0, n - 1)] || 0, L.amb, 0.4));
      }
      for (let x = tx0 + 2; x < tx1 - 2; x++) put(g0, x, bodyB + 1, mix(bg[clamp(bodyB + 1, 0, n - 1) * n + x], L.amb, shapeK === 'Clawfoot' ? 0.25 : 0.48));

      // Gooseneck faucet & rim candles layer
      const tapX = ls < 0 ? tx1 - 6 : tx0 + 5, tapS = ls < 0 ? -1 : 1, Lo = K.layer(n);
      for (let y = rimY - 6; y < rimY; y++) { put(Lo, tapX, y, tapC[3]); put(Lo, tapX - tapS, y, tapC[2]); }
      for (let q = -1; q < 4; q++) { put(Lo, tapX + tapS * q, rimY - 7, tapC[3]); put(Lo, tapX + tapS * q, rimY - 6, tapC[q < 1 ? 3 : 2]); }
      put(Lo, tapX + tapS * 3, rimY - 5, tapC[1]);
      put(Lo, tapX - tapS, rimY - 8, tapC[2]); put(Lo, tapX - tapS * 2, rimY - 9, tapC[3]);
      const wax = sinkR(pal('#a89070 #e6d6b4 #fff4dc'));
      for (const c of candles) for (let y = c.y - c.h + 1; y <= c.y; y++) for (let x = c.x; x < c.x + 2; x++) put(c.y === rimY - 1 ? Lo : g0, x, y, y === c.y - c.h + 1 ? wax[2] : x === c.x ? wax[1] : wax[0]);
      const overC = [];
      { const tmp = { n, d: new Uint32Array(n * n) }; K.commit(tmp, Lo, mix(ink, tapC[1], 0.35)); for (let i = 0; i < n * n; i++) if (tmp.d[i]) overC.push(i, tmp.d[i]); }

      // Precomputed breathing foam frames (4 looks)
      const LD = [ls * 0.55, -0.62, 0.56];
      const ballInto = (D, bx, by, r, yMax) => {
        const y0 = Math.max(0, Math.floor(by - r)), y1 = Math.min(yMax, n - 1, Math.ceil(by + r)), x0 = Math.max(0, Math.floor(bx - r)), x1 = Math.min(n - 1, Math.ceil(bx + r)), rin = Math.max(0, r - 1);
        for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
          const dx = x + 0.5 - bx, dy = y + 0.5 - by, dd = dx * dx + dy * dy;
          if (dd > r * r) continue;
          const nx = dx / r, ny = dy / r, l = nx * LD[0] + ny * LD[1] + Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)) * LD[2];
          D[y * n + x] = dd > rin * rin ? (l > 0.25 && ny < -0.2 ? foam[3] : ny > 0 ? foam[1] : foam[2]) : l > 0.5 ? foam[4] : l > -0.05 ? foam[3] : foam[2];
        }
      };
      const balls = [], span = tx1 - tx0, cxT = (tx0 + tx1) / 2, nb = Math.max(3, Math.round(span / 9));
      const ballAt = (u, y, r, ym) => balls.push({ x: tx0 + 2 + u * (span - 4), y, r, ym, ph: R.range(0, TAU), k: R.bool(0.6) ? 1 : 2 });
      for (let k = 0; k < nb; k++) { const u = (k + R.range(0.4, 0.6)) / nb, mid = 1 - Math.abs(u - 0.5) * 2; ballAt(u, rimY - 3.5 - mid * 2.5 - R() * 1, 4.6 + mid * 1.2 + R() * 0.8, rimY - 1); }
      const nc = g.home ? 2 : R.int(1, 3);
      for (let k = 0; k < nc; k++) { const u = 0.5 + (k - (nc - 1) / 2) * 0.22 + R.range(-0.04, 0.04); ballAt(u, rimY - 9 - R() * 1, 3.8 + R() * 0.7, rimY - 1); }
      for (let k = 0; k <= nb; k++) { const u = clamp((k + R.range(-0.1, 0.1)) / nb, 0.04, 0.96); ballAt(u, rimY - 1.2 - R() * 0.8, 3.4 + R() * 0.9, rimY - 1); }
      const spills = [], nsp = g.home ? 2 : R.int(1, 3);
      for (let k = 0; k < nsp; k++) {
        const u = ls < 0 ? 0.18 + k * 0.28 + R.range(0, 0.08) : 0.82 - k * 0.28 - R.range(0, 0.08), x = tx0 + 2 + u * (span - 4);
        const r = 2.2 + R() * 0.5; ballAt(u, rimY + 0.4, r, rimY + 3); spills.push({ x, r, xd: Math.round(x - 0.5 + R.range(-1, 1)), len: k ? 0 : R.int(1, 2) });
      }
      balls.sort((a, b) => a.y - b.y);
      const topA = new Float32Array(n).fill(rimY);
      for (const b of balls) if (b.ym < rimY) for (let x = Math.max(0, Math.floor(b.x - b.r)); x <= Math.min(n - 1, Math.ceil(b.x + b.r)); x++) { const dx = Math.abs(x + 0.5 - b.x); if (dx < b.r) topA[x] = Math.min(topA[x], b.y - Math.sqrt(b.r * b.r - dx * dx)); }
      const foamTop = x => topA[clamp(Math.round(x), 0, n - 1)];

      const FP = 4, foamF = [];
      for (let p = 0; p < FP; p++) {
        const tmp = new Uint32Array(n * n);
        for (const b of balls) ballInto(tmp, b.x, b.y, b.r + 0.3 * Math.sin(p / FP * TAU * b.k + b.ph), b.ym);
        for (const s of spills) {
          const yb = Math.min(rimY + 3, rimY + 0.4 + s.r), sh = mix(tub[0], ink, 0.25);
          for (let y = rimY + 2; y <= Math.ceil(yb) + s.len + 1; y++) for (let x = Math.floor(s.x - s.r - 1); x <= Math.ceil(s.x + s.r); x++) {
            const i = y * n + x; if (tmp[i] || x < 0 || x >= n) continue;
            const dx = x + 0.5 - s.x, dy = y + 0.5 - (rimY + 0.4);
            if ((dx * dx + dy * dy < (s.r + 1) * (s.r + 1) && y <= rimY + 3) || (s.len && Math.abs(x - s.xd - 0.5) < 2 && y <= yb + s.len + 1)) tmp[i] = mix(bg[i], sh, 0.5);
          }
          for (let y = Math.floor(yb); y < yb + s.len; y++) { tmp[y * n + s.xd] = foam[3]; tmp[y * n + s.xd + 1] = foam[2]; }
          if (s.len) tmp[Math.floor(yb + s.len) * n + s.xd + (ls < 0 ? 0 : 1)] = foam[1];
        }
        // Pre-bake rim candle warm glow onto foam frames (saves per-frame K.glow cost!)
        const tmpG = { n, d: tmp };
        for (const c of candles) if (c.y === rimY - 1) {
          for (let y = Math.max(0, c.y - 9); y <= Math.min(n - 1, c.y + 4); y++) for (let x = Math.max(0, c.x - 8); x <= Math.min(n - 1, c.x + 9); x++) {
            const i = y * n + x; if (!tmp[i]) continue;
            const dd = Math.hypot(x - c.x - 0.5, y - (c.y - 2));
            if (dd < 9) tmp[i] = mix(tmp[i], L.key, (1 - dd / 9) * 0.24);
          }
        }
        // Floating rose petals on foam if Rose Petal suds
        if (sudsK === 'Rose Petal') {
          for (let k = 0; k < 6; k++) {
            const px = Math.round(tx0 + 5 + K.hash(k, 19, seed) * (span - 10)), py = Math.round(foamTop(px) + 1);
            put(tmpG, px, py, hx('#d4385c')); put(tmpG, px + 1, py, hx('#f47a96'));
          }
        }
        const idx = [], col = [];
        for (let i = 0; i < n * n; i++) if (tmp[i]) { idx.push(i); col.push(tmp[i]); }
        foamF.push([Int32Array.from(idx), Uint32Array.from(col)]);
      }

      const ns = g.home ? 4 : R.int(3, 5), suds = [];
      for (let k = 0; k < ns; k++) { const x = tx0 + 5 + (k + R.range(0.15, 0.85)) / ns * (span - 10); suds.push({ x, r: R.pick([2, 2.4, 2.8, 3.2]), per: R.range(5, 10), off: R() }); }

      // Bath toys list
      const fd = ls < 0 ? 1 : -1, duckL = [];
      const dx0 = cxT - fd * (g.home ? 7 : R.range(2, 7)) + fd * (ducks - 1) * 3.5;
      const mainSpr = toyK === 'Toy Boat' ? BB_DUCKS[2] : toyK === 'Bath Frog' ? BB_DUCKS[3] : toyK === 'Submarine' ? BB_DUCKS[4] : BB_DUCKS[0];
      for (let k = 0; k < ducks; k++) duckL.push({ s: k === 0 ? mainSpr : BB_DUCKS[1], x0: dx0 - fd * k * 7, ph: R.range(0, TAU), bob: -9, k });

      const wisps = Array.from({ length: L.rain ? 7 : 5 }, (_, k) => ({ x: tx0 + 6 + k * (span - 12) / (L.rain ? 6 : 4) + R.range(-2, 2), per: R.range(4, 7), off: R.range(0, 1), ph: R.range(0, 9) }));
      const bubbles = [], pops = [], steamC = mix(foam[4], L.key, 0.2), irPink = hx('#f4a8cc'), irBlue = hx('#8cc8f4');
      const blow = (x, y, t, k0, m) => { for (let k = 0; k < m; k++) { const h = K.hash(k0 + k, 7, seed); bubbles.push({ x: x + (h - 0.5) * 8, y: y - K.hash(k0 + k, 8, seed) * 3, r: 1 + Math.floor(K.hash(k0 + k, 9, seed) * 3) * 0.75, t0: t, v: 2.4 + h * 2.4, life: 2.6 + K.hash(k0 + k, 10, seed) * 3.8, ph: h * 9 }); } };
      for (let k = 0; k < 7; k++) { const x = tx0 + 4 + K.hash(k, 1, seed) * (span - 8); blow(x, foamTop(x), -K.hash(k, 2, seed) * 3, k * 13, 1); }

      let nextB = 0.2, bk = 100, last = 0, faucetOn = 0, wandTick = 0;
      return (t) => {
        const dt = clamp(t - last, 0, 0.25); last = t;
        for (const tp of g.input.taps()) {
          const x = tp.x * n, y = tp.y * n;
          let handled = false;
          // 1. Tap floating bubbles to pop them in a sparkle burst!
          for (let k = bubbles.length - 1; k >= 0; k--) {
            const b = bubbles[k], u = t - b.t0;
            const bx = b.x + Math.sin(u * 1.3 + b.ph) * 2.2, by = b.y - u * b.v;
            if (Math.hypot(x - bx, y - by) < b.r + 3.5) {
              pops.push({ x: Math.round(bx), y: Math.round(by), r: Math.round(b.r + 1), t0: t });
              bubbles.splice(k, 1); handled = true;
            }
          }
          // 2. Tap the faucet to turn on a bubbly splash stream!
          if (!handled && Math.abs(x - tapX) < 6 && Math.abs(y - (rimY - 5)) < 6) {
            faucetOn = 2.2; handled = true;
          }
          // 3. Tap the bath toy to make it squeak-hop!
          if (!handled) {
            for (const dk of duckL) if (dk.x !== undefined && Math.abs(x - dk.x) < dk.s.w / 2 + 3.5 && Math.abs(y - dk.y) < dk.s.h + 2) { dk.bob = t; handled = true; }
          }
          bk += 7;
          blow(x, handled ? y - 3 : Math.min(y, foamTop(x)), t, bk, handled ? 4 : 7);
        }
        faucetOn = Math.max(0, faucetOn - dt);
        if (faucetOn > 0 && Math.floor(t * 9) !== Math.floor((t - dt) * 9)) {
          bk += 2; blow(tapX + tapS * 3, rimY - 2, t, bk, 1);
        }

        // Hold & drag bubble wand!
        const wand = g.input.down && g.input.inside ? { x: g.input.x * n, y: g.input.y * n } : null;
        if (wand) {
          wandTick += dt;
          if (wandTick > 0.08) { wandTick = 0; bk += 3; blow(wand.x, wand.y, t, bk, 2); }
        }

        if (t >= nextB) { bk += 1; const x = tx0 + 4 + K.hash(bk, 1, seed) * (span - 8); blow(x, foamTop(x), t, bk, 1); nextB = t + 0.45 + K.hash(bk, 3, seed) * 0.9; }
        d.set(bg);

        // Rainy window drops
        if (L.rain) {
          for (let k = 0; k < 6; k++) {
            const rxp = wx + 2 + (k * 2) % (ww - 3), ryp = wy + 1 + Math.floor(((t * 10 + k * 4) % (wh - 2)));
            put(g, rxp, ryp, WHITE);
          }
        }

        // Mirror with gently drifting steam fog
        for (let k = 0; k < mirrorCells.length; k += 4) {
          const x = mirrorCells[k], y = mirrorCells[k + 1], nx = mirrorCells[k + 2], ny = mirrorCells[k + 3], i = y * n + x;
          let c = (x - y * 0.6 + 40) % 9 < 1.5 ? Wa[2] : y > mcy + 3 ? Ti[1] : Wa[1];
          const fog = Math.sin(x * 0.45 + t * 0.25) + Math.sin(y * 0.6 - t * 0.18 + x * 0.2) + (1 - nx * nx - ny * ny) * 1.6;
          if (fog > 1.1) c = mix(c, steamC, 0.62); else if (fog > 0.4) c = mix(c, steamC, 0.38);
          d[i] = c;
        }

        // Candle flames
        for (const c of candles) {
          const fl = K.hash(c.x, (t * 8) | 0, seed) < 0.3 ? 1 : 0, fx = c.x + (fl && c.x & 1 ? 1 : 0), fy = c.y - c.h;
          put(g, fx, fy, hx('#ffb040')); put(g, fx, fy - 1, hx('#fff2c0')); if (!fl) put(g, fx, fy - 2, hx('#ffd27a'));
        }

        // Breathing foam
        { const [idx, col] = foamF[Math.floor(t * 1.6) % FP]; for (let k = 0; k < idx.length; k++) d[idx[k]] = col[k]; }

        // Big shining suds bubbles
        for (const s of suds) {
          const life = frac(t / s.per + s.off), r = s.r * Math.min(1, 0.45 + life * 6), cx2 = s.x, cy2 = foamTop(s.x) - s.r * 0.15;
          if (life > 0.96) { sparks(Math.round(cx2), Math.round(cy2), Math.round(s.r + 1), WHITE); continue; }
          const rr = r + 0.4;
          for (let yy = Math.floor(cy2 - rr); yy <= Math.ceil(cy2 + rr); yy++) for (let xx = Math.floor(cx2 - rr); xx <= Math.ceil(cx2 + rr); xx++) {
            if (xx < 0 || yy < 0 || xx >= n || yy >= rimY) continue;
            const ddx = xx + 0.5 - cx2, ddy = yy + 0.5 - cy2, dd = Math.sqrt(ddx * ddx + ddy * ddy), i = yy * n + xx;
            if (dd > rr) continue;
            d[i] = dd > rr - 1 ? mix(foam[1], ddx * ls > 0 ? irPink : irBlue, 0.5) : mix(d[i], dd > rr - 2 && ddy > 0 ? irBlue : WHITE, 0.25);
          }
          const gx = Math.round(cx2 + ls * r * 0.4 - 0.5), gy = Math.round(cy2 - r * 0.45 - 0.5);
          put(g, gx, gy, WHITE); if (r > 2) put(g, gx - ls, gy, WHITE);
        }

        for (let k = 0; k < overC.length; k += 2) d[overC[k]] = overC[k + 1];

        // Running water stream if faucet tapped!
        if (faucetOn > 0) {
          const sx = tapX + tapS * 3;
          for (let y = rimY - 4; y < rimY; y++) put(g, sx, y, ((t * 14 + y) | 0) & 1 ? WHITE : hx('#9ee4f8'));
        }

        // Bobbing bath toys (reusing preallocated Ld layer!)
        for (const dk of duckL) {
          const s = dk.s, x = dk.x0 + Math.sin(t * 0.18 + dk.ph) * 3 + dk.k * 0.5 * Math.sin(t * 0.5), bt = t - dk.bob, jump = bt >= 0 && bt < 0.7 ? Math.sin(bt / 0.7 * Math.PI) * 3.5 : 0;
          const surf = (foamTop(x - s.w * 0.3) + foamTop(x) * 2 + foamTop(x + s.w * 0.3)) / 4 + (dk.k ? 2 : (toyK === 'Submarine' || toyK === 'Toy Boat' || toyK === 'Bath Frog' ? 1.4 : 2.6));
          const base = surf + Math.sin(t * 1.3 + dk.ph) * 0.6 - jump;
          dk.x = x; dk.y = base - s.h / 2;
          const x0 = Math.round(x - s.w / 2), y0 = Math.round(base - s.h);
          K.blit(Ld, s, x0, y0, (ch, q, rr) => {
            if (toyK === 'Toy Boat' && dk.k === 0) {
              if (ch === 109) return hx('#6a4424');
              if (ch === 83) return rr <= 1 ? hx('#fff8ee') : hx('#f2dcd0');
              if (ch === 87) return hx('#fff2cc');
              return rr <= 3 ? hx('#c8382c') : hx('#8a221c');
            }
            if (toyK === 'Bath Frog' && dk.k === 0) {
              if (ch === 69) return rr === 0 ? WHITE : hx('#16141a');
              if (ch === 87) return hx('#d8e694');
              return rr <= 2 ? hx('#62a848') : hx('#3c7a32');
            }
            if (toyK === 'Submarine' && dk.k === 0) {
              if (ch === 80) return tapC[3];
              if (ch === 87) return hx('#98e4ff');
              return rr <= 2 ? hx('#ffe054') : hx('#d8941c');
            }
            if (ch === 107) return beak[rr <= 1 ? 1 : 0];
            if (ch === 69) return hx('#1a1010');
            if (ch === 87) return duckC[1];
            const lit = 1 - q / s.w;
            return rr === 0 ? duckC[3] : rr === s.h - 1 ? duckC[1] : (ch === 66 && rr === 3 && lit > 0.5) ? duckC[3] : duckC[2];
          }, ls > 0);
          commitBox(g, Ld, mix(ink, duckC[0], 0.4), x0 - 1, y0 - 1, x0 + s.w, y0 + s.h);
          if (toyK === 'Crown Duck' && dk.k === 0) {
            const cx3 = ls > 0 ? x0 + 1 : x0 + 4;
            put(g, cx3, y0 - 1, hx('#ffd84c')); put(g, cx3 + 1, y0 - 2, hx('#fff6a8')); put(g, cx3 + 2, y0 - 1, hx('#ffd84c'));
          }
          // Suds puffed around lower half
          const sy2 = Math.round(surf) + 0.4;
          ballInto(d, x - s.w * 0.36, sy2 + 0.2, 1.9, rimY - 1); ballInto(d, x + s.w * 0.36, sy2 + 0.1, 1.8, rimY - 1); ballInto(d, x, sy2 + 0.7, 2.2, rimY - 1);
        }

        // Steam wisps
        for (const w of wisps) {
          const life = frac(t / w.per + w.off), fade = Math.sin(life * Math.PI), yb = rimY - 6 - life * 14;
          for (let q = 0; q < 10; q++) {
            const y = Math.round(yb - q), x = Math.round(w.x + Math.sin(q * 0.42 + t * 0.8 + w.ph) * (1 + q * 0.2));
            if (y < 0 || y >= n || x < 0 || x >= n || K.hash(q, (w.ph * 9) | 0, 3) < q / 16) continue;
            const i = y * n + x; d[i] = mix(d[i], steamC, 0.42 * fade * (1 - q / 12));
          }
        }

        // Pop bursts
        for (let k = pops.length - 1; k >= 0; k--) {
          const pp = pops[k], u = t - pp.t0;
          if (u > 0.35) { pops.splice(k, 1); continue; }
          sparks(pp.x, pp.y, pp.r + Math.floor(u * 6), u < 0.18 ? WHITE : irPink);
        }

        // Floating iridescent bubbles
        for (let k = bubbles.length - 1; k >= 0; k--) {
          const b = bubbles[k], u = t - b.t0;
          if (u < 0) continue;
          if (u > b.life + 0.2 || b.y - u * b.v < -4) { bubbles.splice(k, 1); continue; }
          const x = b.x + Math.sin(u * 1.3 + b.ph) * 2.2, y = b.y - u * b.v, r = b.r;
          if (u > b.life) { sparks(Math.round(x), Math.round(y), Math.round(r + 1), WHITE); continue; }
          const rr = r + 0.5;
          for (let yy = Math.floor(y - rr); yy <= Math.ceil(y + rr); yy++) for (let xx = Math.floor(x - rr); xx <= Math.ceil(x + rr); xx++) {
            if (xx < 0 || yy < 0 || xx >= n || yy >= n) continue;
            const dx = xx + 0.5 - x, dy = yy + 0.5 - y, dd = Math.sqrt(dx * dx + dy * dy), i = yy * n + xx;
            if (dd > rr) continue;
            if (dd > rr - 1) { const tint = dx * ls < 0 ? hx('#ffb8d8') : dy > 0 ? hx('#a8e8ff') : WHITE; d[i] = mix(d[i], tint, 0.55); }
            else d[i] = mix(d[i], WHITE, 0.1);
          }
          put(g, Math.round(x - r * 0.45 + (ls > 0 ? r * 0.9 : 0)), Math.round(y - r * 0.45), WHITE);
        }
        if (bubbles.length > 40) bubbles.splice(0, bubbles.length - 40);

        // Bubble wand ring when holding/dragging
        if (wand) {
          const wx2 = Math.round(wand.x), wy2 = Math.round(wand.y);
          for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) put(g, wx2 + dx, wy2 + dy, WHITE);
          put(g, wx2, wy2 + 2, irPink); put(g, wx2, wy2 + 3, irBlue);
        }
        // Rare Find Tier 1: giant iridescent Rainbow Bubble floating serenely above the bath!
        if (rf.tier === 1) {
          const bx = Math.round(cxT + Math.sin(t * 0.75 + rfBubPh) * 9);
          const by = Math.round(11 + Math.cos(t * 1.05 + rfBubPh) * 3.5);
          const rr = 4.6, rbCols = [hx('#ff7ea8'), hx('#ffe268'), hx('#74e8f8'), hx('#c892ff')];
          for (let dy = -5; dy <= 5; dy++) for (let dx = -5; dx <= 5; dx++) {
            const xx = bx + dx, yy = by + dy;
            if (xx < 0 || xx >= n || yy < 0 || yy >= n) continue;
            const dd = Math.hypot(dx, dy);
            if (dd > rr + 0.4) continue;
            const i = yy * n + xx;
            if (dd > rr - 1.1) {
              const ci = Math.floor(((Math.atan2(dy, dx) / TAU + 1 + t * 0.35) % 1) * 4) & 3;
              d[i] = mix(d[i], rbCols[ci], 0.82);
            } else {
              d[i] = mix(d[i], WHITE, 0.16);
            }
          }
          put(g, bx - 2, by - 2, WHITE); put(g, bx - 1, by - 2, WHITE); put(g, bx - 2, by - 1, WHITE);
          if (((t * 5) | 0) % 2 === 0) put(g, bx + 4, by - 3, WHITE);
        }
        // Rare Find Tier 2: Secret Peeking Cat watching the soap bubbles from the tub side!
        if (rf.tier === 2) {
          const cx0 = ls < 0 ? Math.max(4, tx0 + 2) : Math.min(n - 5, tx1 - 3);
          const cy0 = floorY + 2;
          const c0 = rfCatGinger ? hx('#8a4218') : hx('#242230'), c1 = rfCatGinger ? hx('#dc843a') : hx('#525064'), c2 = rfCatGinger ? hx('#f6be78') : hx('#ece6de');
          const blink = ((t * 0.65) % 4) > 3.7, peek = Math.sin(t * 1.5) > 0.3 ? -1 : 0;
          // Cat head & tiny paws peeking up from bathroom floor beside the tub!
          rect(g, cx0 - 2, cy0 - 2 + peek, 5, 4, c1); rect(g, cx0 - 1, cy0 + peek, 3, 2, c2);
          put(g, cx0 - 2, cy0 - 3 + peek, c0); put(g, cx0 + 2, cy0 - 3 + peek, c0); // ears
          put(g, cx0 - 1, cy0 - 1 + peek, blink ? c0 : hx('#ffd64a'));
          put(g, cx0 + 1, cy0 - 1 + peek, blink ? c0 : hx('#ffd64a'));
          put(g, cx0, cy0 + peek, hx('#f294a2')); // pink nose
          put(g, cx0 - 3, cy0 + 1, c2); put(g, cx0 + 3, cy0 + 1, c2); // curious paws
        }
      };
    },
  });
})();

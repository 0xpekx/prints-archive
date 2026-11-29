// Daily issue: from collections-replacements/lab/public/js/p72-cookout.js (server/tools/import-daily-issue.mjs), its counted pieces only
// Lab · Cookout: food made and eaten, from the breakfast counter to the garden oven and the meadow, as chunky pixel
// art in the Set 4 way (flat stepped tones, 1-cell ink outlines, light that spills), always gently moving, each
// answering a tap or drag.
(function () {
  'use strict';
  const Math = window.Math;
  const P = window.Proto, U = P.U, X = U.X, K = U.K4, WHITE = 0xffffffff;
  const add = def => P.addPixel(Object.assign({ set: 4, fam: 'Cookout' }, def));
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

  // a layer committed with its ink outline into a compact list [index, colour, ...]
  const grab = (n, L, ink) => { const tmp = { n, d: new Uint32Array(n * n) }; K.commit(tmp, L, ink); const out = []; for (let i = 0; i < n * n; i++) if (tmp.d[i]) out.push(i, tmp.d[i]); return out; };
  const stamp = (d, s) => { for (let k = 0; k < s.length; k += 2) d[s[k]] = s[k + 1]; };
  const litRamp = (r, key, amb, ka = 0.12, aa = 0.22) => r.map((c, i) => i < 2 ? mix(c, amb, aa * (2 - i) / 2 + 0.05) : i > 2 ? mix(c, key, ka) : c);
  const cspr = (w, h) => ({ w, h, c: new Uint32Array(w * h) });
  function draw(g, s, x0, y0, clipY = 1e9, flip = false) {
    const { n, d } = g; x0 = Math.round(x0); y0 = Math.round(y0);
    for (let r = 0; r < s.h; r++) {
      const y = y0 + r; if (y < 0 || y >= n || y >= clipY) continue;
      for (let q = 0; q < s.w; q++) { const c = s.c[r * s.w + (flip ? s.w - 1 - q : q)]; const x = x0 + q; if (c && x >= 0 && x < n) d[y * n + x] = c; }
    }
  }
  const shadowAt = (g, x, y, amb, k = 0.38) => { if (x >= 0 && y >= 0 && x < g.n && y < g.n) { const i = y * g.n + x; g.d[i] = mix(X.shade(g.d[i], 0.72), amb, k * 0.5); } };

  // =========================================================================================================
  // 1. TOASTER
  // =========================================================================================================
  const BREAD = {
    White:    { face: pal('#7a4418 #a8642a #d08c3c #f0b860 #ffe2a2'), crust: pal('#3e1e0e #63331a #8a4c26') },
    Seeded:   { face: pal('#683614 #945424 #be7a36 #daa052 #ecc47c'), crust: pal('#30160a #522814 #74401e') },
    Bagel:    { face: pal('#7e4c1c #b07432 #d8a04e #f2ca78 #ffeaac'), crust: pal('#4a220c #783c18 #a45824') },
    Waffle:   { face: pal('#784214 #aa6824 #d89238 #f4bc5c #ffe294'), crust: pal('#48240c #764018 #a05e24') },
    Cinnamon: { face: pal('#6e3a16 #9c5a26 #c8843c #e8b060 #fce09e'), crust: pal('#3a180c #5e2c14 #844420') },
  };
  const SPREADS = {
    Butter:     pal('#b88a2c #e6c25a #f8de86 #fff2bc #fffbe6'),
    Strawberry: pal('#4e101c #841e2e #be3240 #ea5e5a #ffa898'),
    Marmalade:  pal('#6c2a08 #ac4e12 #e27e22 #f8b044 #ffe098'),
    Blueberry:  pal('#221238 #3c245a #5e3c88 #8a66b4 #c4ace2'),
  };
  const CHROME = pal('#262a3a #4a5064 #7c8296 #b0b8c6 #dde2ea #fffaf0');
  const COPPER = pal('#381812 #6a3220 #a45434 #d88454 #f4ba84 #fff0d0');
  const ENAMEL = {
    Mint:  pal('#24524a #3e7c6e #68a894 #9cd0b8 #d4f0e0'),
    Cream: pal('#6a5a44 #9c8a6a #cdbb94 #ebdcb8 #fff6e0'),
    Red:   pal('#4e1018 #82202a #b8383a #e0665a #ffb4a0'),
  };
  const WALLS = {
    Butter: pal('#8a7458 #ad9672 #cdb68c #e6d2a6 #f8eac4'),
    Sage:   pal('#46584e #66806c #8aa48a #b2c6a6 #dae6c8'),
    Sky:    pal('#465676 #66789a #8a9cbc #b2c2d4 #dae4ea'),
    Rose:   pal('#744e58 #9c6e78 #c29298 #e0b8b8 #f6dcdc'),
  };
  const COUNTERS = {
    Oak:       pal('#5a3420 #84522e #ae7642 #cc9a5e #e8c088'),
    Marble:    pal('#6a6878 #9a98a4 #c6c2c6 #e2ddda #f8f4ee'),
    Tile:      pal('#2e4a66 #46688a #6a8eae #a8c4d6 #e6eef0'),
    CheckTile: pal('#2c3040 #52586c #8a90a2 #d0d4dc #f6f4ee'),
  };
  const TOD = {
    Morning:  { key: hx('#fff0c4'), amb: hx('#5a6890'), sky: pal('#7cb0dc #a8cce8 #dcecf4'), leaf: pal('#3c6a3a #5a8c44 #84ae52'), dark: 0 },
    Dawn:     { key: hx('#ffd096'), amb: hx('#665288'), sky: pal('#c47c96 #e8a48c #fce0b6'), leaf: pal('#4a543c #6a7248 #968c54'), dark: 0.15 },
    Rainy:    { key: hx('#ffd89a'), amb: hx('#3a4c6e'), sky: pal('#344864 #4c6482 #6c849e'), leaf: pal('#244434 #386246 #54825c'), dark: 0.35, rain: 1 },
    Midnight: { key: hx('#ffbe6a'), amb: hx('#1e2246'), sky: pal('#0e1430 #182048 #263060'), leaf: pal('#14242c #20363e #304e54'), dark: 0.62, night: 1 },
  };
  const CUPS = [
    pal('#1e3a5a #2e5a86 #4a82b4 #84b0d8 #d0e4f4'),
    pal('#5a1e1e #8a3030 #c04a40 #e88a74 #ffd0c0'),
    pal('#3a4a2a #5e7440 #88a05a #b8cc8a #e8f2cc'),
    pal('#6a5a44 #a89470 #dccaa0 #f2e6c8 #fffaee'),
  ];

  // Fast O(w*h) toast/bagel/waffle sprite builder
  function makeToastSprite(w, h, kind, B, crownH, seed, lean = 0, back = false, style = null) {
    const s = cspr(w, h), m = new Uint8Array(w * h);
    const cx = w / 2, cy = h / 2;
    for (let r = 0; r < h; r++) for (let q = 0; q < w; q++) {
      const x = q + 0.5 - cx;
      let inside = false;
      if (kind === 'Bagel') {
        const nx = x / (w * 0.48), ny = (r + 0.5 - cy) / (h * 0.48);
        const rr = nx * nx + ny * ny;
        inside = rr <= 1 && rr >= 0.12;
      } else if (kind === 'Waffle') {
        const nx = x / (w * 0.48), ny = (r + 0.5 - cy) / (h * 0.48);
        inside = Math.pow(Math.abs(nx), 2.6) + Math.pow(Math.abs(ny), 2.6) <= 1;
      } else {
        if (r < crownH) {
          const ny = (crownH - r - 0.5) / crownH;
          inside = Math.abs(x) < (w / 2) * Math.sqrt(Math.max(0, 1 - ny * ny)) + 0.2;
        } else {
          inside = Math.abs(x) < w / 2 - 1 && r < h;
        }
      }
      if (inside) m[r * w + q] = 1;
    }
    // Two-pass Manhattan distance to boundary
    const dist = new Uint8Array(w * h);
    dist.fill(99);
    for (let r = 0; r < h; r++) for (let q = 0; q < w; q++) {
      const i = r * w + q;
      if (!m[i]) { dist[i] = 0; continue; }
      if (q === 0 || r === 0 || q === w - 1 || r === h - 1) dist[i] = 1;
      else dist[i] = Math.min(dist[i], Math.min(dist[i - 1], dist[i - w]) + 1);
    }
    for (let r = h - 1; r >= 0; r--) for (let q = w - 1; q >= 0; q--) {
      const i = r * w + q;
      if (!m[i]) continue;
      if (q < w - 1 && dist[i + 1] + 1 < dist[i]) dist[i] = dist[i + 1] + 1;
      if (r < h - 1 && dist[i + w] + 1 < dist[i]) dist[i] = dist[i + w] + 1;
    }
    for (let r = 0; r < h; r++) for (let q = 0; q < w; q++) {
      const i = r * w + q;
      if (!m[i]) continue;
      const dmin = dist[i];
      if (style && style.bismuth) {
        const palB = style.bismuth, hi = style.hi, dk = style.dk;
        const litEdge = (q < cx && r < cy + 2);
        if (dmin <= 1) s.c[i] = litEdge ? hi : dk;
        else if (kind === 'Waffle' && (q % 3 === 1 && r % 3 === 1)) s.c[i] = dk;
        else {
          const ring = (dmin >> 1);
          const idx = (ring + (back ? 2 : 0) + (q < cx ? 0 : 1)) % palB.length;
          s.c[i] = (dmin % 2 === 0 && litEdge) ? mix(palB[idx], hi, 0.45) : (back ? mix(palB[idx], dk, 0.25) : palB[idx]);
        }
        continue;
      }
      if (style && style.meteor) {
        const fl = style.meteor, core = style.core;
        if (dmin <= 1) s.c[i] = r < cy + 2 ? fl[4] : fl[3];
        else if (dmin === 2) s.c[i] = r < cy + 2 ? fl[3] : fl[2];
        else if (kind === 'Waffle' && (q % 3 === 1 || r % 3 === 1)) s.c[i] = fl[2];
        else {
          const hv = K.hash(q, r, seed);
          s.c[i] = hv > 0.86 ? fl[4] : hv > 0.66 ? fl[2] : back ? core[0] : core[1];
        }
        continue;
      }
      if (dmin <= 1) { s.c[i] = q + 0.5 < w / 2 + lean * w ? B.crust[2] : B.crust[1]; continue; }
      let k = dmin === 2 ? 2 : dmin <= 4 ? 3 : 4;
      if (kind === 'Waffle') {
        const pocket = (q % 3 === 1) && (r % 3 === 1);
        k = pocket ? 1 : ((q % 3 === 0 || r % 3 === 0) ? 4 : 3);
      } else if (kind === 'Cinnamon') {
        const ang = Math.atan2(r - cy, q - cx), rad = Math.hypot(q - cx, r - cy);
        const swirl = Math.sin(rad * 1.45 - ang * 1.2);
        if (swirl > 0.55) k = 1;
      } else if (kind === 'Seeded') {
        const hv = K.hash(q, r, seed);
        if (hv < 0.16) k = 0;
        else if (hv > 0.88) k = 4;
      } else if (kind === 'Bagel') {
        if (K.hash(q, r, seed) < 0.08 && dmin === 2) k = 4;
      }
      if (q + 0.5 > w * (0.64 + lean) && k > 1) k--;
      if (K.hash(q, r, seed + 2) < 0.08 && k > 1) k--;
      if (back && k > 1) k--;
      s.c[i] = B.face[k];
    }
    return s;
  }

  add({
    name: 'Toaster', countTraits: ["Light","Spread","Company","Rare Find"], seed: 0, sizes: [50], fps: 12,
    interactive: 'Tap toaster to pop or toast; tap plate/mug for fresh spread or steam; drag to crank heat or sweep the butter knife.',
    recipe: 'A breakfast toaster on a lit kitchen counter with toast, bagels, or waffles popping from glowing slots, fresh butter or jam spreading on the plate, and changing morning, rainy, or midnight windows. Tap to pop or toast, or drag to heat and spread.',
    make(R, U, g) {
      const { n, d } = g;
      const leg = legOf(g, 'Toaster', ['Bismuth Prism', 'Meteor Flare', 'Neon Diner']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');

      // Standard deterministic draws (kept consistent regardless of leg)
      const todK = choose(g, R, 'Morning', [['Morning', 38], ['Dawn', 22], ['Rainy', 22], ['Midnight', 18]]);
      const bodyK = choose(g, R, 'Chrome', [['Chrome', 38], ['Mint', 22], ['Cream', 18], ['Red', 14], ['Copper', 8]]);
      const wallK = choose(g, R, 'Butter', [['Butter', 32], ['Sage', 24], ['Sky', 24], ['Rose', 20]]);
      const topK = choose(g, R, 'Oak', [['Oak', 34], ['Marble', 24], ['Tile', 22], ['CheckTile', 20]]);
      const breadK = choose(g, R, 'White', [['White', 35], ['Seeded', 25], ['Bagel', 20], ['Waffle', 14], ['Cinnamon', 6]]);
      const spreadK = choose(g, R, 'Butter', [['Butter', 40], ['Strawberry', 25], ['Marmalade', 20], ['Blueberry', 15]]);
      const companyK = choose(g, R, 'Classic', [['Classic', 32], ['Bakery', 24], ['Tea Time', 22], ['Cat Watch', 14], ['Croissant', 8]]);
      const four = g.home ? false : R.bool(0.36);
      const side = g.home ? -1 : R.sign();
      const wallThing = choose(g, R, 'Clock', [['Clock', 36], ['Shelf', 32], ['Plant', 32]]);
      const seed = R.int(1, 999);
      const cupPick = g.home ? CUPS[0] : R.pick(CUPS);
      const cxOff = g.home ? 0 : R.int(-2, 2);

      // ---- LEGENDARY BRANCHES (3 genuinely transformative worlds, each with 3 leg.R traits) ----
      if (leg) {
        const LR = leg.R;
        const lseed = LR.int(1, 9999);
        const lside = LR.sign();
        const lfour = LR.bool(0.4);
        const lbread = wpick(LR, [['White', 40], ['Bagel', 30], ['Waffle', 30]]);
        const CY = 29, TY = 18, BY = 37;
        const W = lfour ? 34 : 28, cx = 25 + LR.int(-1, 1), tx0 = Math.round(cx - W / 2), tx1 = tx0 + W - 1;
        const slotRows = [TY + 1, TY + 3];
        const slotsX = lfour ? [[tx0 + 3, tx0 + 13], [tx1 - 13, tx1 - 3]] : [[tx0 + 4, tx1 - 4]];
        const sw = lfour ? 11 : 16, sh = 16;
        const upRest = 10, downRest = 0, G = 140;
        const popRise = (tau, hop) => {
          const D = upRest - downRest + hop, v0 = Math.sqrt(2 * G * D), tp = v0 / G, tf = Math.sqrt(2 * hop / G), tl = tp + tf;
          if (tau < tl) return downRest + v0 * tau - 0.5 * G * tau * tau;
          const b = tau - tl, vb = Math.sqrt(2 * G * 1.5), tb = 2 * vb / G;
          return b < tb ? upRest + vb * b - 0.5 * G * b * b : upRest;
        };

        // --- LEGENDARY 0: BISMUTH PRISM (Iridescent Stepped Bismuth Alloy Toaster) ---
        if (leg.id === 0) {
          const oxideK = wpick(LR, [['Peacock Alloy', 38], ['Solar Oxide', 32], ['Hyper Violet', 30]]);
          const cutK = wpick(LR, [['Hopper Steps', 38], ['Prism Facets', 32], ['Crown Cluster', 30]]);
          const lusterK = wpick(LR, [['Mirror Obsidian', 38], ['Brushed Titanium', 32], ['Chrome Plinth', 30]]);
          T(g, 'Oxide', oxideK); T(g, 'Cut', cutK); T(g, 'Luster', lusterK); T(g, 'Toast', lbread);

          const OSET = {
            'Peacock Alloy': {
              irid: pal('#2462d8 #16b8c4 #38d898 #f2c842 #e84894 #8c44e4'),
              spec: hx('#f4feff'),
              wall: pal('#080a16 #0f1326 #181e3a #242d52'),
              hot:  pal('#1878a8 #34d4ff #ffe478 #fffcf0'),
            },
            'Solar Oxide': {
              irid: pal('#2c3eb8 #7c38cc #dc3878 #ff7228 #ffca40 #34c2cc'),
              spec: hx('#fff8e6'),
              wall: pal('#0c0816 #160e26 #241838 #362450'),
              hot:  pal('#a82e10 #ff7828 #ffdc60 #fffbe6'),
            },
            'Hyper Violet': {
              irid: pal('#2a2898 #6e34dc #d83cb8 #ff689c #5ce0ff #a4b8ff'),
              spec: hx('#f6f4ff'),
              wall: pal('#090818 #12102c #1e1842 #2d265c'),
              hot:  pal('#6c28c8 #d858ff #7cf0ff #f8feff'),
            },
          }[oxideK];
          const ink = hx('#090b16'), metalDk = hx('#14182a'), metalMd = hx('#3c4460'), metalHi = hx('#c8d4ea');

          const bg = { n, d: new Uint32Array(n * n) };
          // Deep obsidian vault backdrop with stepped studio light ribs
          for (let y = 0; y < CY; y++) for (let x = 0; x < n; x++) {
            const dx = Math.abs(x - cx), band = Math.floor(dx / 6);
            const beam = (cutK === 'Prism Facets') && (Math.abs((x - cx) - (y - 6) * 0.65) < 2 || Math.abs((x - cx) + (y - 6) * 0.65) < 2);
            let c = dx < 14 ? OSET.wall[2] : dx < 22 ? OSET.wall[1] : OSET.wall[0];
            if ((x % 8 === 0 || y % 8 === 0) && y < CY - 2) c = mix(c, OSET.wall[3], 0.45);
            if (beam) c = mix(c, OSET.irid[(y >> 2) % OSET.irid.length], 0.35);
            bg.d[y * n + x] = c;
          }
          // Flanking stepped bismuth hopper crystal monoliths in background
          const drawHopperCrystal = (tgt, x0, y0, cw, ch, phase) => {
            for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) {
              const px = x0 + x, py = y0 + y;
              if (px < 0 || px >= n || py < 0 || py >= n) continue;
              const edgeD = Math.min(x, cw - 1 - x, y, ch - 1 - y);
              const topLeft = x <= y && x < cw - 1 - y;
              const col = OSET.irid[(edgeD + phase) % OSET.irid.length];
              tgt.d[py * n + px] = (edgeD === 0 && (x === 0 || y === 0)) ? OSET.spec
                : (edgeD % 2 === 1 && !topLeft) ? metalDk
                : topLeft ? mix(col, OSET.spec, 0.38) : mix(col, metalDk, 0.35);
            }
          };
          drawHopperCrystal(bg, lside < 0 ? 2 : 39, 9, 9, 19, 0);
          drawHopperCrystal(bg, lside < 0 ? 5 : 42, 13, 6, 15, 2);
          if (cutK === 'Crown Cluster') {
            drawHopperCrystal(bg, lside < 0 ? 40 : 2, 10, 8, 18, 3);
            drawHopperCrystal(bg, lside < 0 ? 37 : 6, 4, 7, 10, 1);
          } else {
            // Subtle stepped crystal spire on far side
            drawHopperCrystal(bg, lside < 0 ? 42 : 3, 17, 6, 11, 4);
          }

          // Counter below CY: Mirror Obsidian, Brushed Titanium, or Chrome Plinth
          for (let y = CY; y < n; y++) for (let x = 0; x < n; x++) {
            const v = (y - CY) / (n - CY);
            if (lusterK === 'Chrome Plinth') {
              const hz = Math.abs(v - 0.28) < 0.08;
              let c = y === CY ? OSET.spec : hz ? metalDk : v < 0.28 ? CHROME[4] : v < 0.55 ? CHROME[2] : CHROME[1];
              if (x >= tx0 && x <= tx1 && y > BY && y < n - 3) c = mix(c, OSET.irid[(Math.abs(x - cx) >> 1) % OSET.irid.length], 0.35);
              bg.d[y * n + x] = c;
            } else if (lusterK === 'Brushed Titanium') {
              const br = ((y + ((x >> 3) & 1)) % 3 === 0);
              let c = y === CY ? OSET.irid[1] : br ? OSET.wall[3] : OSET.wall[2];
              if (y === CY + 1) c = metalHi;
              if (x >= tx0 + 1 && x <= tx1 - 1 && y > BY) c = mix(c, OSET.irid[((x + y) >> 2) % OSET.irid.length], 0.28);
              bg.d[y * n + x] = c;
            } else {
              // Mirror Obsidian reflecting the iridescent toaster directly underneath!
              const under = x >= tx0 && x <= tx1 && y > BY - 1;
              let c = y === CY ? OSET.irid[0] : y < CY + 5 ? OSET.wall[1] : OSET.wall[0];
              if (under) {
                const ri = (Math.floor(Math.abs(x - cx) / 2) + ((y - BY) >> 1)) % OSET.irid.length;
                c = mix(OSET.wall[0], OSET.irid[ri], 0.45 * (1 - (y - BY) / 14));
              }
              bg.d[y * n + x] = c;
            }
          }

          // Precompute Bismuth Toaster body pixel geometry + iridescent shimmer map for < 0.15ms/frame!
          const bodyMask = new Uint8Array(n * n);
          const bodyIdx = [], bodyRing = [], bodyBevel = [];
          const L = K.layer(n);
          for (let y = TY; y <= BY; y++) {
            const ins = y === TY ? 3 : y === TY + 1 ? 1 : y === BY ? 1 : 0;
            for (let x = tx0 + ins; x <= tx1 - ins; x++) {
              bodyMask[y * n + x] = 1;
              const dx = Math.min(x - (tx0 + ins), (tx1 - ins) - x);
              const dy = Math.min(y - TY, BY - y);
              const stepD = Math.min(dx, dy);
              let ring, bev;
              if (y < TY + 5) {
                ring = (dx >> 1);
                bev = y === TY ? 2 : (x < cx ? 1 : 0);
              } else if (cutK === 'Prism Facets') {
                const fx = Math.abs(x - cx), fy = Math.abs(y - (TY + 11));
                ring = ((fx + fy) >> 1);
                bev = ((fx + fy) % 3 === 0) ? 2 : (x < cx ? 1 : -1);
              } else {
                // Iconic stepped concentric bismuth hopper terraces!
                const fx = Math.min(x - (tx0 + ins), (tx1 - ins) - x);
                const fy = Math.min(y - (TY + 5), BY - y);
                const terr = Math.min(fx, fy);
                ring = (terr >> 1);
                const onStep = (terr % 2 === 0);
                const topLit = (y - (TY + 5) <= fx) && (x < tx1 - ins - 1);
                const leftLit = (x - (tx0 + ins) <= fy) && (y < BY - 1);
                bev = (onStep && (topLit || leftLit)) ? 2 : (onStep && !topLit && !leftLit) ? -2 : (topLit || leftLit) ? 1 : -1;
              }
              bodyIdx.push(y * n + x);
              bodyRing.push(ring + (stepD === 0 ? 0 : 1));
              bodyBevel.push(bev);
              put(L, x, y, OSET.irid[ring % OSET.irid.length]);
            }
          }
          // Stepped crystal ears/shoulders for Crown Cluster
          if (cutK === 'Crown Cluster') {
            for (const sx of [tx0 - 2, tx0 - 1, tx1 + 1, tx1 + 2]) for (let y = TY + 6; y <= TY + 14; y++) {
              bodyMask[y * n + sx] = 1;
              bodyIdx.push(y * n + sx);
              bodyRing.push((y - TY) >> 1);
              bodyBevel.push(sx < cx ? 2 : -1);
              put(L, sx, y, OSET.irid[1]);
            }
          }
          const outlineIdx = [];
          for (let y = TY - 1; y <= BY + 1; y++) for (let x = tx0 - 3; x <= tx1 + 3; x++) {
            if (x < 0 || x >= n || y < 0 || y >= n || bodyMask[y * n + x]) continue;
            if ((x > 0 && bodyMask[y * n + x - 1]) || (x < n - 1 && bodyMask[y * n + x + 1]) || (y > 0 && bodyMask[(y - 1) * n + x]) || (y < n - 1 && bodyMask[(y + 1) * n + x])) {
              outlineIdx.push(y * n + x);
            }
          }

          // Bespoke metallic bismuth crystal toast sprites
          const bStyle = { bismuth: OSET.irid, hi: OSET.spec, dk: metalDk };
          const slices = [];
          for (const [a, b] of slotsX) {
            const mid = (a + b + 1) / 2;
            slices.push({ x: mid - sw / 2 - 2 * -lside, slot: slotRows[0], spr: makeToastSprite(sw, sh, lbread, BREAD[lbread], 5, lseed + 1, -0.1, true, bStyle), hop: 6, lag: 0.05 });
            slices.push({ x: mid - sw / 2 + 1 * -lside, slot: slotRows[1], spr: makeToastSprite(sw, sh, lbread, BREAD[lbread], 5, lseed + 9, 0, false, bStyle), hop: 5, lag: 0 });
          }

          let state = 'up', tState = -1.5, nextT = 6.0, cyc = 0, heatBoost = 0;
          const shards = [];
          const emitShards = (t, ox, oy, count = 9) => {
            for (let k = 0; k < count; k++) {
              shards.push({
                x: ox, y: oy,
                vx: (K.hash(cyc, k, lseed) - 0.5) * 22,
                vy: -14 - K.hash(k, cyc, lseed) * 14,
                c: OSET.irid[k % OSET.irid.length],
                t0: t,
              });
            }
          };

          return (t, dt) => {
            for (const tp of g.input.taps()) {
              cyc++;
              if (state === 'up') { state = 'down'; tState = t; nextT = t + 5.0; }
              else { state = 'up'; tState = t; nextT = t + 6.5; }
              emitShards(t, tp.x * n, tp.y * n, 10);
            }
            const down = g.input.down && g.input.inside;
            heatBoost = down ? clamp(heatBoost + dt * 2.4, 0, 1) : Math.max(0, heatBoost - dt * 1.6);
            if (t > nextT && !down) {
              cyc++;
              state = state === 'up' ? 'down' : 'up';
              tState = t; nextT = t + 5.8;
              if (state === 'up') emitShards(t, cx, TY, 6);
            }
            const tau = t - tState, sinkT = state === 'down' ? ease(tau / 0.25) : 0;
            d.set(bg.d);

            // Ambient prism glints floating above bismuth spires
            for (let k = 0; k < 5; k++) {
              const gx = Math.round(6 + ((k * 11 + lseed) % 38));
              const gy = Math.round(3 + ((k * 5 + Math.sin(t * 2 + k) * 2 + 12) % 12));
              if (Math.sin(t * 3.5 + k * 1.7) > 0.35) {
                put(g, gx, gy, OSET.spec);
                put(g, gx - 1, gy, OSET.irid[k % OSET.irid.length]);
                put(g, gx + 1, gy, OSET.irid[k % OSET.irid.length]);
              }
            }

            // Back bismuth toast
            for (const s of slices) if (s.slot === slotRows[0]) {
              const above = state === 'down' ? lerp(upRest, downRest, sinkT) : tau < 0 ? upRest : popRise(Math.max(0, tau - s.lag), s.hop);
              draw(g, s.spr, s.x, s.slot - above, s.slot);
            }

            // Crisp dark outline + live iridescent stepped bismuth alloy toaster body
            for (let k = 0; k < outlineIdx.length; k++) d[outlineIdx[k]] = ink;
            const iridLen = OSET.irid.length;
            const shift = Math.floor(t * 2.2) + (down ? Math.floor(g.input.x * 6) : 0);
            const sweepX = down ? g.input.x * n : (cx + Math.sin(t * 1.4) * (W * 0.65));
            for (let k = 0; k < bodyIdx.length; k++) {
              const idx = bodyIdx[k], x = idx % n, y = (idx / n) | 0;
              const bev = bodyBevel[k];
              const baseC = OSET.irid[(bodyRing[k] + shift + ((x + y) >> 4)) % iridLen];
              const glint = Math.abs((x - sweepX) + (y - TY) * 0.45) < 1.9;
              let c;
              if (glint && bev >= 0) c = OSET.spec;
              else if (bev === 2) c = mix(baseC, OSET.spec, 0.55);
              else if (bev === 1) c = mix(baseC, OSET.spec, 0.22);
              else if (bev === -2) c = metalDk;
              else c = mix(baseC, metalDk, 0.36);
              d[idx] = c;
            }
            // Dark recessed slots + incandescent prism plasma core when toasting/dragging
            const hot = state === 'down' ? clamp(tau / 1.1, 0.35, 1) : heatBoost;
            for (const [a, b] of slotsX) for (const sy of slotRows) for (let x = a; x <= b; x++) {
              if (hot > 0.1) {
                const flick = ((x + (t * 8 | 0)) & 1) ? OSET.hot[3] : OSET.hot[2];
                d[sy * n + x] = mix(OSET.hot[0], flick, hot);
              } else {
                d[sy * n + x] = ink;
              }
            }
            // Faceted crystal prism dial on front center
            const dyD = BY - 5;
            for (let oy = -2; oy <= 2; oy++) for (let ox = -2; ox <= 2; ox++) {
              const md = Math.abs(ox) + Math.abs(oy);
              if (md > 2) continue;
              put(g, cx + ox, dyD + oy, md === 0 ? OSET.spec : md === 1 ? OSET.irid[(shift + 2) % iridLen] : metalDk);
            }
            // Stepped metallic crystal lever
            const leverY = state === 'down' ? Math.round(lerp(TY + 7, BY - 3, sinkT)) : TY + 7;
            const lx = lside < 0 ? tx1 + 1 : tx0 - 3;
            rect(g, lx, leverY, 3, 2, OSET.irid[shift % iridLen]);
            put(g, lx + (lside < 0 ? 0 : 2), leverY, OSET.spec);

            // Front bismuth toast
            for (const s of slices) if (s.slot === slotRows[1]) {
              const above = state === 'down' ? lerp(upRest, downRest, sinkT) : tau < 0 ? upRest : popRise(Math.max(0, tau - s.lag), s.hop);
              draw(g, s.spr, s.x, s.slot - above, s.slot);
            }
            // Stepped iridescent display plinth & bismuth slab in front
            K.ell(g, cx, 44, 11.5, 3.5, (x, y, nx, ny) => {
              const r = nx * nx + ny * ny;
              if (r > 0.78) return ny < 0 ? OSET.spec : metalMd;
              return r > 0.45 ? OSET.irid[(Math.floor((nx + 1) * 3) + shift) % iridLen] : metalDk;
            });
            K.ell(g, cx, 43.3, 6.2, 2.0, (x, y, nx, ny) => {
              const r = nx * nx + ny * ny;
              return r > 0.72 ? OSET.spec : OSET.irid[(Math.floor(r * 4) + shift + 1) % iridLen];
            });
            // Shimmering metallic shard bursts
            for (let k = shards.length - 1; k >= 0; k--) {
              const sh0 = shards[k], a = t - sh0.t0;
              if (a > 1.2) { shards.splice(k, 1); continue; }
              const sx = Math.round(sh0.x + sh0.vx * a), sy = Math.round(sh0.y + sh0.vy * a + 34 * a * a);
              put(g, sx, sy, a < 0.35 ? OSET.spec : sh0.c);
            }
            // Interactive studio glare flare at pointer
            if (down) {
              const px = Math.round(g.input.x * n), py = Math.round(g.input.y * n);
              put(g, px, py, OSET.spec);
              for (let k = -3; k <= 3; k++) if (k) {
                put(g, px + k, py, Math.abs(k) === 1 ? OSET.spec : OSET.irid[(shift + 1) % iridLen]);
                put(g, px, py + k, Math.abs(k) === 1 ? OSET.spec : OSET.irid[(shift + 3) % iridLen]);
              }
            }
          };
        }

        // --- LEGENDARY 1: METEOR FLARE (Astral/Space Meteor Storm Cosmos Toaster) ---
        if (leg.id === 1) {
          const showK = wpick(LR, [['Solar Blaze', 38], ['Ion Comet', 32], ['Nova Crimson', 30]]);
          const skyK = wpick(LR, [['Ringed World', 38], ['Eclipse Halo', 32], ['Nebula Rift', 30]]);
          const hullK = wpick(LR, [['Starfield Hull', 38], ['Solar Visor', 32], ['Orbit Ring', 30]]);
          T(g, 'Shower', showK); T(g, 'Skyline', skyK); T(g, 'Chassis', hullK); T(g, 'Toast', lbread);

          const SSET = {
            'Solar Blaze': {
              sky: pal('#070516 #0e0a26 #19103c #2a1752 #462064'),
              neb: pal('#2c1042 #5e1d58 #9c3462 #dc6a54'),
              met: pal('#5c1614 #b83218 #ff7a22 #ffd054 #fffbe0'),
              deck: pal('#0e0a22 #1b1438 #2e2054 #4c3274'),
              key: hx('#ffb848'),
            },
            'Ion Comet': {
              sky: pal('#050818 #0a102a #101b42 #192b5c #264078'),
              neb: pal('#0e244c #184276 #2470a4 #4cb4d8'),
              met: pal('#10366e #1c6ec4 #38b8ff #9ef0ff #f4feff'),
              deck: pal('#0a1024 #14203e #22345c #365082'),
              key: hx('#66d8ff'),
            },
            'Nova Crimson': {
              sky: pal('#090514 #160924 #260f38 #3c164c #5a2060'),
              neb: pal('#3c0e3c #761c58 #bc3478 #f4749c'),
              met: pal('#5e1030 #b82258 #ff5688 #ffbe78 #fff8e4'),
              deck: pal('#120820 #221036 #381a50 #54286e'),
              key: hx('#ff78a4'),
            },
          }[showK];
          const hullP = pal('#12142a #24284a #444a76 #7c86b8 #c8d2f0 #f6f8ff');
          const ink = hx('#070614');

          const bg = { n, d: new Uint32Array(n * n) };
          // Velvet deep-space cosmos gradient + glowing nebula band
          K.bands(bg, 0, CY + 2, SSET.sky);
          for (let y = 0; y < CY + 2; y++) for (let x = 0; x < n; x++) {
            const w = Math.sin(x * 0.11 + y * 0.14 + lseed) + Math.cos(x * 0.07 - y * 0.18);
            const diag = Math.abs((y - 12) - (x - 25) * 0.35);
            if (skyK === 'Nebula Rift' && diag < 7 + w * 2.5) {
              const ni = diag < 2.2 ? 3 : diag < 4.5 ? 2 : 1;
              bg.d[y * n + x] = mix(bg.d[y * n + x], SSET.neb[ni], 0.65);
            } else if (w > 0.85) {
              bg.d[y * n + x] = mix(bg.d[y * n + x], SSET.neb[1], 0.45);
            }
          }
          // Cosmic sky spectacle
          const px0 = lside < 0 ? 9 : 40, py0 = 9;
          if (skyK === 'Ringed World') {
            K.ell(bg, px0, py0, 4.6, 4.6, (x, y, nx, ny) => {
              const band = Math.floor((ny + 1) * 3.2) & 1;
              return nx * lside < -0.15 ? (band ? SSET.met[3] : SSET.met[2]) : (band ? SSET.neb[2] : SSET.sky[3]);
            });
            X.line(bg, px0 - 8, py0 + 3, px0 + 8, py0 - 3, SSET.met[3]);
            X.line(bg, px0 - 7, py0 + 3, px0 + 7, py0 - 2, SSET.met[4]);
          } else if (skyK === 'Eclipse Halo') {
            K.ell(bg, px0, py0, 6.2, 6.2, (x, y, nx, ny) => {
              const r = nx * nx + ny * ny;
              return r > 0.72 ? SSET.met[2] : r > 0.48 ? SSET.met[4] : hx('#080616');
            });
            put(bg, px0 - 5, py0 - 3, SSET.met[4]); put(bg, px0 + 5, py0 + 3, SSET.met[4]);
          } else {
            // Twin supergiant star-crosses along nebula rift
            for (const [sx, sy] of [[px0, py0], [lside < 0 ? 41 : 8, 6]]) {
              for (let k = -3; k <= 3; k++) { put(bg, sx + k, sy, Math.abs(k) < 2 ? SSET.met[4] : SSET.met[2]); put(bg, sx, sy + k, Math.abs(k) < 2 ? SSET.met[4] : SSET.met[2]); }
            }
          }
          // Curved orbital stardust horizon deck below CY
          for (let y = CY; y < n; y++) for (let x = 0; x < n; x++) {
            const curve = Math.pow((x - 25) / 34, 2) * 3.5;
            const dy = y - (CY + curve);
            if (dy < 0) continue;
            const rim = dy < 1.2;
            const ring = Math.abs(dy - 7.5) < 0.7 || Math.abs(dy - 14.5) < 0.65;
            let c = rim ? SSET.met[3] : dy < 4.5 ? SSET.deck[2] : dy < 11 ? SSET.deck[1] : SSET.deck[0];
            if (ring) c = mix(c, SSET.met[2], 0.52);
            else if (K.hash(x, y, lseed + 5) > 0.976) c = SSET.met[4];
            bg.d[y * n + x] = c;
          }

          // Cosmic-alloy toaster chassis
          const L = K.layer(n);
          for (let y = TY; y <= BY; y++) {
            const ins = y === TY ? 3 : y === TY + 1 ? 1 : y === BY ? 1 : 0;
            for (let x = tx0 + ins; x <= tx1 - ins; x++) {
              const u = (x - cx) / (W / 2), v = (y - TY) / (BY - TY);
              let c;
              if (y === TY) c = SSET.met[4];
              else if (y < TY + 5) c = u < -0.2 ? hullP[4] : u > 0.5 ? hullP[1] : hullP[3];
              else if (hullK === 'Starfield Hull') {
                const st = K.hash(x, y, lseed + 17);
                c = Math.abs(u) > 0.86 ? (u < 0 ? SSET.met[3] : hullP[1]) : st > 0.92 ? SSET.met[4] : st > 0.84 ? hullP[4] : v < 0.45 ? hullP[1] : hullP[0];
              } else {
                c = Math.abs(u) > 0.86 ? (u < 0 ? SSET.met[3] : hullP[1]) : v < 0.4 ? hullP[3] : v < 0.78 ? hullP[2] : hullP[1];
                if (u > -0.62 && u < -0.44 && v < 0.82) c = hullP[5];
              }
              put(L, x, y, c);
            }
          }
          for (const [a, b] of slotsX) for (const sy of slotRows) for (let x = a; x <= b; x++) put(L, x, sy, hx('#0b0718'));
          const bodyS = grab(n, L, ink);

          // Orbiting cosmic mug / star-pod prop on side
          const podX = lside < 0 ? 44 : 5;
          const mStyle = { meteor: SSET.met, core: [SSET.deck[2], SSET.neb[2]] };
          const slices = [];
          for (const [a, b] of slotsX) {
            const mid = (a + b + 1) / 2;
            slices.push({ x: mid - sw / 2 - 2 * -lside, slot: slotRows[0], spr: makeToastSprite(sw, sh, lbread, BREAD[lbread], 5, lseed + 3, -0.1, true, mStyle), hop: 6.5, lag: 0.05 });
            slices.push({ x: mid - sw / 2 + 1 * -lside, slot: slotRows[1], spr: makeToastSprite(sw, sh, lbread, BREAD[lbread], 5, lseed + 11, 0, false, mStyle), hop: 5.5, lag: 0 });
          }

          const stars = Array.from({ length: 24 }, () => ({ x: LR.int(1, n - 2), y: LR.int(1, CY - 1), ph: LR.range(0, TAU), big: LR.bool(0.22) }));
          const meteors = Array.from({ length: 8 }, (_, k) => ({
            x0: LR.range(6, n + 14), y0: LR.range(-6, 13),
            sp: LR.range(20, 32), len: LR.int(7, 13), ph: k * 0.37 + LR.range(0, 0.8),
          }));
          const bolides = [];
          let state = 'up', tState = -1.5, nextT = 6.0, cyc = 0, surge = 0;

          const spawnBolide = (t, ox, oy) => {
            for (let k = 0; k < 10; k++) {
              bolides.push({
                x: ox, y: oy,
                vx: -14 - K.hash(cyc, k, lseed) * 18 + (k < 4 ? 26 : 0),
                vy: -10 + (K.hash(k, cyc, lseed) - 0.5) * 20,
                t0: t,
              });
            }
          };

          return (t, dt) => {
            for (const tp of g.input.taps()) {
              cyc++;
              if (state === 'up') { state = 'down'; tState = t; nextT = t + 5.0; }
              else { state = 'up'; tState = t; nextT = t + 6.5; }
              spawnBolide(t, tp.x * n, tp.y * n);
            }
            const down = g.input.down && g.input.inside;
            surge = down ? clamp(surge + dt * 2.5, 0, 1) : Math.max(0, surge - dt * 1.5);
            if (t > nextT && !down) {
              cyc++; state = state === 'up' ? 'down' : 'up'; tState = t; nextT = t + 5.8;
              if (state === 'up') spawnBolide(t, cx, TY);
            }
            const tau = t - tState, sinkT = state === 'down' ? ease(tau / 0.25) : 0;
            d.set(bg.d);

            // Twinkling deep-space stars
            for (const st of stars) {
              const tw = Math.sin(t * 2.4 + st.ph);
              if (tw > -0.35) {
                put(g, st.x, st.y, tw > 0.5 ? SSET.met[4] : hullP[4]);
                if (st.big && tw > 0.65) { put(g, st.x - 1, st.y, SSET.met[2]); put(g, st.x + 1, st.y, SSET.met[2]); }
              }
            }
            // Blazing streaking meteors across the velvet cosmos!
            const dirX = down ? (g.input.x - 0.5) * 2.2 - 0.9 : -1.0;
            for (const mt of meteors) {
              const cycT = (t * 0.62 + mt.ph) % 1.25;
              if (cycT > 0.98) continue;
              const dist = cycT * mt.sp * (1 + surge * 0.55);
              const hx2 = mt.x0 + dirX * dist, hy2 = mt.y0 + 0.68 * dist;
              const ix = Math.round(hx2), iy = Math.round(hy2);
              for (let q = mt.len; q >= 1; q--) {
                const mx = Math.round(hx2 - dirX * q * 0.72), my = Math.round(hy2 - 0.5 * q);
                if (mx < 0 || mx >= n || my < 0 || my >= CY + 5) continue;
                const col = q < 3 ? SSET.met[3] : q < 6 ? SSET.met[2] : SSET.met[1];
                put(g, mx, my, col);
                if (q < 3 && my + 1 < CY + 5) put(g, mx, my + 1, SSET.met[2]);
              }
              if (ix >= 1 && ix < n - 1 && iy >= 1 && iy < CY + 4) {
                put(g, ix, iy, SSET.met[4]);
                put(g, ix + 1, iy, SSET.met[3]);
                put(g, ix, iy - 1, SSET.met[3]);
              }
            }

            // Back meteor toast + fiery launch trail when popping
            for (const s of slices) if (s.slot === slotRows[0]) {
              const above = state === 'down' ? lerp(upRest, downRest, sinkT) : tau < 0 ? upRest : popRise(Math.max(0, tau - s.lag), s.hop);
              draw(g, s.spr, s.x, s.slot - above, s.slot);
            }

            stamp(d, bodyS);

            // Chassis centerpiece feature
            if (hullK === 'Solar Visor') {
              const vy = TY + 11;
              for (let x = tx0 + 3; x <= tx1 - 3; x++) {
                const wave = Math.sin(x * 0.35 - t * 6);
                put(g, x, vy, wave > 0.3 ? SSET.met[4] : SSET.met[2]);
                put(g, x, vy + 1, wave > 0 ? SSET.met[3] : SSET.met[1]);
              }
            } else if (hullK === 'Orbit Ring') {
              for (let k = -13; k <= 13; k++) {
                const rx2 = cx + k, ry2 = Math.round(TY + 12 + k * 0.28 + Math.sin(k * 0.25) * 1.2);
                if (rx2 > tx0 - 3 && rx2 < tx1 + 3) put(g, rx2, ry2, (Math.abs(k - Math.sin(t * 2.5) * 9) < 2) ? SSET.met[4] : SSET.met[2]);
              }
            } else {
              // Glowing star-core emblem on Starfield Hull
              const syD = BY - 6;
              for (let k = -3; k <= 3; k++) { put(g, cx + k, syD, Math.abs(k) < 2 ? SSET.met[4] : SSET.met[2]); put(g, cx, syD + k, Math.abs(k) < 2 ? SSET.met[4] : SSET.met[2]); }
            }

            // Blazing plasma heating slots
            const heat = state === 'down' ? clamp(tau / 1.0, 0.4, 1) : Math.max(0.28, surge);
            for (const [a, b] of slotsX) for (const sy of slotRows) for (let x = a; x <= b; x++) {
              d[sy * n + x] = mix(SSET.met[1], ((x + (t * 7 | 0)) & 1) ? SSET.met[4] : SSET.met[3], heat);
            }
            // Floating cosmic pod beside toaster
            const podY = Math.round(33 + Math.sin(t * 2.2) * 1.6);
            K.ell(g, podX, podY, 3.2, 3.8, (x, y, nx, ny) => nx * nx + ny * ny > 0.65 ? SSET.met[3] : hullP[2]);
            put(g, podX - 1, podY - 1, SSET.met[4]);
            // Glowing lever
            const leverY = state === 'down' ? Math.round(lerp(TY + 7, BY - 3, sinkT)) : TY + 7;
            rect(g, lside < 0 ? tx1 + 1 : tx0 - 3, leverY, 3, 2, SSET.met[3]);
            put(g, lside < 0 ? tx1 + 2 : tx0 - 3, leverY, SSET.met[4]);

            // Front meteor toast
            for (const s of slices) if (s.slot === slotRows[1]) {
              const above = state === 'down' ? lerp(upRest, downRest, sinkT) : tau < 0 ? upRest : popRise(Math.max(0, tau - s.lag), s.hop);
              draw(g, s.spr, s.x, s.slot - above, s.slot);
            }

            // Orbiting stardust saucer & glowing toast slab in front
            K.ell(g, cx, 44, 11.5, 3.4, (x, y, nx, ny) => nx * nx + ny * ny > 0.72 ? SSET.met[3] : hullP[2]);
            K.ell(g, cx, 43.4, 6.2, 2.0, (x, y, nx, ny) => nx * nx + ny * ny > 0.62 ? SSET.met[4] : SSET.met[2]);

            // Shimmering stardust sparks & tap bolide bursts
            for (let k = 0; k < 6; k++) {
              const ph = (t * 0.55 + k * 0.17) % 1;
              const sx = Math.round(cx + Math.sin(ph * 6 + k * 2) * 14), sy = Math.round(TY - ph * 14);
              if (sy >= 0 && sx >= 0 && sx < n) put(g, sx, sy, ph < 0.4 ? SSET.met[4] : SSET.met[2]);
            }
            for (let k = bolides.length - 1; k >= 0; k--) {
              const b = bolides[k], a = t - b.t0;
              if (a > 1.1) { bolides.splice(k, 1); continue; }
              const bx = Math.round(b.x + b.vx * a), by = Math.round(b.y + b.vy * a + 10 * a * a);
              put(g, bx, by, a < 0.35 ? SSET.met[4] : SSET.met[2]);
              put(g, bx - Math.sign(b.vx), by - Math.sign(b.vy), SSET.met[1]);
            }
            // Interactive comet tail at pointer when dragging
            if (down) {
              const px = Math.round(g.input.x * n), py = Math.round(g.input.y * n);
              for (let q = 0; q < 6; q++) put(g, px + q, py - q, q === 0 ? SSET.met[4] : q < 3 ? SSET.met[3] : SSET.met[2]);
            }
          };
        }

        // --- LEGENDARY 2: NEON DINER (1980s Midnight Retro Chrome & Neon Signs) ---
        const neonK = wpick(LR, [['Synth Pink', 38], ['Miami Peach', 32], ['Ultraviolet', 30]]);
        const signK = wpick(LR, [['Coffee Neon', 38], ['Starburst', 32], ['Bolt Sign', 30]]);
        const cntrK = wpick(LR, [['Checker', 38], ['Chrome Strip', 32], ['Formica Glow', 30]]);
        T(g, 'Neon', neonK); T(g, 'Window Sign', signK); T(g, 'Counter', cntrK); T(g, 'Toast', lbread);

        const NSET = {
          'Synth Pink':  { a: pal('#6e1248 #cc2882 #ff58b4 #ffc8e8'), b: pal('#0e5a78 #1ca8d8 #5ce4ff #d8faff'), wall: pal('#100c22 #181234 #241b4a #342662') },
          'Miami Peach': { a: pal('#7a2414 #da5228 #ff8848 #ffd8b0'), b: pal('#0e6068 #20aeb8 #68e4e8 #d8fafa'), wall: pal('#140e24 #221636 #32204c #462e66') },
          'Ultraviolet': { a: pal('#4a147e #882cd8 #c468ff #ecd0ff'), b: pal('#7e5210 #d89624 #ffd058 #fff4b8'), wall: pal('#0d0b20 #161234 #221a4c #322668') },
        }[neonK];
        const ink = hx('#120a1c');

        const bg = { n, d: new Uint32Array(n * n) };
        for (let y = 0; y < CY; y++) for (let x = 0; x < n; x++) {
          const tile = y > CY - 9 && (((x >> 2) + ((y - CY) >> 2)) & 1);
          bg.d[y * n + x] = tile ? NSET.wall[2] : y > CY - 9 ? NSET.wall[1] : NSET.wall[0];
        }
        // Wide night diner window (positioned cleanly above popping toast)
        const wx0 = lside < 0 ? 2 : 26, wx1 = wx0 + 21, wy0 = 1, wy1 = 15;
        for (let y = wy0; y <= wy1; y++) for (let x = wx0; x <= wx1; x++) {
          const fr = x === wx0 || x === wx1 || y === wy0 || y === wy1;
          bg.d[y * n + x] = fr ? CHROME[2] : y < 10 ? hx('#0c0a20') : hx('#161032');
        }
        // Counter
        for (let y = CY; y < n; y++) for (let x = 0; x < n; x++) {
          if (cntrK === 'Checker') {
            const u = Math.floor((x - 25) / (3.2 + (y - CY) * 0.14) + 12), v = Math.floor((y - CY) / 3.5);
            bg.d[y * n + x] = y === CY ? NSET.b[2] : ((u + v) & 1) ? hx('#d8d4e8') : hx('#241c38');
          } else if (cntrK === 'Chrome Strip') {
            bg.d[y * n + x] = y === CY ? NSET.a[2] : y === CY + 1 ? CHROME[4] : ((y - CY) % 3 === 0) ? CHROME[1] : CHROME[2];
          } else {
            const fleck = K.hash(x, y, lseed) < 0.08;
            bg.d[y * n + x] = y === CY ? NSET.a[2] : fleck ? NSET.b[2] : (y < CY + 7 ? NSET.wall[3] : NSET.wall[2]);
          }
        }
        // Milkshake glass with striped straw beside toaster
        const shX = lside < 0 ? 44 : 5;
        const L = K.layer(n);
        K.lathe(L, shX, 27, 40, v => v < 0.65 ? 3.4 - v * 1.4 : v < 0.85 ? 1.1 : 2.8, [NSET.a[0], NSET.a[1], NSET.a[2], NSET.a[3], WHITE], -0.5);
        for (let y = 22; y < 28; y++) put(L, shX + 1 + ((27 - y) >> 1), y, (y & 1) ? NSET.b[2] : WHITE);
        const shakeS = grab(n, L, ink);

        // Chrome toaster reflecting both neon hues
        for (let y = TY; y <= BY; y++) {
          const ins = y === TY ? 3 : y === TY + 1 ? 1 : y === BY ? 1 : 0;
          for (let x = tx0 + ins; x <= tx1 - ins; x++) {
            const u = (x - cx) / (W / 2), v = (y - TY) / (BY - TY);
            let c = y < TY + 5 ? CHROME[4] : v < 0.48 ? CHROME[3] : CHROME[1];
            if (u < -0.45 && u > -0.78) c = v < 0.55 ? NSET.a[3] : NSET.a[2];
            else if (u > 0.45 && u < 0.78) c = v < 0.55 ? NSET.b[3] : NSET.b[2];
            else if (Math.abs(u) < 0.14 && v > 0.25 && v < 0.75) c = CHROME[5];
            put(L, x, y, c);
          }
        }
        for (const [a, b] of slotsX) for (const sy of slotRows) for (let x = a; x <= b; x++) put(L, x, sy, hx('#1a0c24'));
        const bodyS = grab(n, L, ink);

        const BR = BREAD[lbread];
        const slices = [];
        for (const [a, b] of slotsX) {
          const mid = (a + b + 1) / 2;
          slices.push({ x: mid - sw / 2 - 2 * -lside, slot: slotRows[0], spr: makeToastSprite(sw, sh, lbread, BR, 5, lseed + 4, -0.1, true), hop: 6, lag: 0.05 });
          slices.push({ x: mid - sw / 2 + 1 * -lside, slot: slotRows[1], spr: makeToastSprite(sw, sh, lbread, BR, 5, lseed + 12, 0, false), hop: 5, lag: 0 });
        }

        let state = 'up', tState = -1.5, nextT = 6.0, cyc = 0, pulseT = -9;
        const trails = [];
        return (t, dt) => {
          for (const tp of g.input.taps()) {
            cyc++; pulseT = t;
            state = state === 'up' ? 'down' : 'up'; tState = t; nextT = t + 6.0;
            for (let k = 0; k < 8; k++) trails.push({ x: tp.x * n, y: tp.y * n, vx: (K.hash(cyc, k, lseed) - 0.5) * 20, vy: -14 - K.hash(k, cyc, lseed) * 14, c: k & 1 ? NSET.a[3] : NSET.b[3], t0: t });
          }
          const down = g.input.down && g.input.inside;
          if (t > nextT && !down) { cyc++; state = state === 'up' ? 'down' : 'up'; tState = t; nextT = t + 6.0; }
          const tau = t - tState, sinkT = state === 'down' ? ease(tau / 0.25) : 0;
          d.set(bg.d);

          // Glowing Neon Sign inside window
          const flick = (Math.sin(t * 17) > -0.82 || t - pulseT < 0.8) ? 1 : 0.35;
          const scx = (wx0 + wx1) >> 1, scy = (wy0 + wy1) >> 1;
          const neonA = flick > 0.5 ? NSET.a[2] : NSET.a[0], neonB = flick > 0.5 ? NSET.b[2] : NSET.b[0];
          const neonAHi = flick > 0.5 ? NSET.a[3] : NSET.a[1], neonBHi = flick > 0.5 ? NSET.b[3] : NSET.b[1];
          if (signK === 'Coffee Neon') {
            for (let x = scx - 4; x <= scx + 3; x++) { put(g, x, scy + 4, neonA); put(g, x, scy - 1, neonAHi); }
            for (let y = scy - 1; y <= scy + 4; y++) { put(g, scx - 4, y, neonAHi); put(g, scx + 3, y, neonA); }
            put(g, scx + 4, scy, neonA); put(g, scx + 5, scy + 1, neonA); put(g, scx + 5, scy + 2, neonA); put(g, scx + 4, scy + 3, neonA);
            const sw0 = Math.round(Math.sin(t * 4) * 0.8);
            put(g, scx - 2 + sw0, scy - 3, neonBHi); put(g, scx - 2 - sw0, scy - 4, neonB);
            put(g, scx + 1 - sw0, scy - 3, neonBHi); put(g, scx + 1 + sw0, scy - 4, neonB);
          } else if (signK === 'Starburst') {
            for (let k = -5; k <= 5; k++) { put(g, scx + k, scy, Math.abs(k) < 2 ? neonAHi : neonA); put(g, scx, scy + k, Math.abs(k) < 2 ? neonAHi : neonA); }
            for (let k = -3; k <= 3; k++) { put(g, scx + k, scy + k, neonB); put(g, scx + k, scy - k, neonB); }
            put(g, scx, scy, WHITE);
          } else {
            X.line(g, scx + 2, scy - 5, scx - 2, scy, neonBHi);
            X.line(g, scx - 2, scy, scx + 2, scy, neonBHi);
            X.line(g, scx + 2, scy, scx - 2, scy + 5, neonAHi);
            for (let x = wx0 + 2; x <= wx1 - 2; x += 2) put(g, x, wy1 - 2, neonA);
          }

          // Back toast
          for (const s of slices) if (s.slot === slotRows[0]) {
            const above = state === 'down' ? lerp(upRest, downRest, sinkT) : tau < 0 ? upRest : popRise(Math.max(0, tau - s.lag), s.hop);
            draw(g, s.spr, s.x, s.slot - above, s.slot);
          }
          stamp(d, bodyS);
          stamp(d, shakeS);
          // Front toast
          for (const s of slices) if (s.slot === slotRows[1]) {
            const above = state === 'down' ? lerp(upRest, downRest, sinkT) : tau < 0 ? upRest : popRise(Math.max(0, tau - s.lag), s.hop);
            draw(g, s.spr, s.x, s.slot - above, s.slot);
          }
          // Glowing neon slots
          if (state === 'down' || down) {
            for (const [a, b] of slotsX) for (const sy of slotRows) for (let x = a; x <= b; x++) {
              d[sy * n + x] = ((x + (t * 6 | 0)) & 1) ? NSET.a[3] : NSET.b[3];
            }
          }
          // Neon chrome sweep wave on drag
          if (down) {
            const px = Math.round(g.input.x * n), py = Math.round(g.input.y * n);
            for (let y = TY + 5; y < BY; y++) {
              const rx = clamp(px, tx0 + 2, tx1 - 2);
              put(g, rx, y, NSET.b[3]); put(g, rx - 1, y, NSET.a[2]);
            }
            put(g, px, py, WHITE); put(g, px + 1, py, NSET.a[3]); put(g, px - 1, py, NSET.b[3]);
          }
          // Synth crumb sparks
          for (let k = trails.length - 1; k >= 0; k--) {
            const tr = trails[k], a = t - tr.t0;
            if (a > 1.2) { trails.splice(k, 1); continue; }
            put(g, Math.round(tr.x + tr.vx * a), Math.round(tr.y + tr.vy * a + 28 * a * a), tr.c);
          }
          // Neon-rimmed plate in front
          K.ell(g, cx, 44, 11, 3.4, (x, y, nx, ny) => nx * nx + ny * ny > 0.72 ? (nx < 0 ? NSET.a[2] : NSET.b[2]) : CHROME[4]);
          K.ell(g, cx, 43.5, 6.5, 2.2, (x, y, nx, ny) => nx * nx + ny * ny > 0.68 ? BR.crust[2] : BR.face[3]);
        };
      }

      // ---- STANDARD TOASTER ----
      const rf = rareOf(g, 'Toaster', 'Honey Dipper', 'Kitchen Mouse');
      T(g, 'Toaster', bodyK);
      T(g, 'Light', todK);
      T(g, 'Toast', breadK);
      T(g, 'Spread', spreadK);
      T(g, 'Company', companyK);
      T(g, 'Rare Find', rf.label);

      const H = TOD[todK], key = H.key, amb = H.amb, ink = hx('#24161e');
      const WL0 = litRamp(WALLS[wallK], key, amb, 0.14, 0.28);
      const WL = H.dark ? WL0.map(c => mix(c, amb, H.dark * 0.55)) : WL0;
      const CT0 = litRamp(COUNTERS[topK], key, amb, 0.15, 0.25);
      const CT = H.dark ? CT0.map(c => mix(c, amb, H.dark * 0.45)) : CT0;
      const BR = BREAD[breadK], SPR = SPREADS[spreadK], CUP = litRamp(cupPick, key, amb);
      const CH = bodyK === 'Chrome' ? CHROME : bodyK === 'Copper' ? COPPER : null;
      const EN = CH ? null : litRamp(ENAMEL[bodyK], key, amb);

      const CY = 29, W = four ? 36 : 28, cx = 25 + cxOff, tx0 = Math.round(cx - W / 2), tx1 = tx0 + W - 1;
      const TY = 18, BY = 37;
      const jarX = side < 0 ? (four ? 3 : 5) : (four ? 46 : 44);
      const cupX = side < 0 ? (four ? 46 : 44) : (four ? 3 : 5);

      // Static background: wall, window, wall fixture, counter, sunbeam/lamp pool, shadows
      const bg = { n, d: new Uint32Array(n * n) };
      for (let y = 0; y < CY; y++) for (let x = 0; x < n; x++) {
        const lit = H.dark ? Math.abs(x - cx) < 16 && y > 6 : (side < 0 ? x < 24 : x > 25);
        const tileLine = y > CY - 9 && ((x + 1) % 6 === 0 || (y - CY) % 4 === 0);
        bg.d[y * n + x] = tileLine ? WL[1] : y > CY - 9 ? (lit ? WL[3] : WL[2]) : lit ? mix(WL[2], WL[3], 0.3) : WL[1];
      }
      for (let x = 0; x < n; x++) { bg.d[(CY - 9) * n + x] = WL[0]; bg.d[(CY - 1) * n + x] = WL[1]; }

      // Window
      const wx0 = side < 0 ? 1 : n - 17, wx1 = wx0 + 15, wy0 = 1, wy1 = 18;
      const frame = H.dark ? pal('#46465c #6c6c84 #9292a8') : pal('#8c8478 #d8d0c0 #f4eee0');
      for (let y = wy0; y <= wy1; y++) for (let x = wx0; x <= wx1; x++) {
        const fr = x === wx0 || x === wx1 || y === wy0 || y === wy1 || x === ((wx0 + wx1) >> 1) || y === ((wy0 + wy1) >> 1) - 1;
        bg.d[y * n + x] = fr ? ((x === wx1 && side < 0) || (x === wx0 && side > 0) || y === wy1 ? frame[0] : frame[2]) : y < wy0 + 6 ? H.sky[0] : y < wy0 + 12 ? H.sky[1] : H.sky[2];
      }
      for (let x = wx0 - 1; x <= wx1 + 1; x++) { bg.d[(wy1 + 1) * n + x] = frame[2]; bg.d[(wy1 + 2) * n + x] = frame[0]; }
      // Midnight crescent moon & stars or pendant lamp
      if (H.night) {
        const mx = wx0 + 4, my = wy0 + 4;
        K.ell(bg, mx, my, 2.3, 2.3, () => hx('#fff4c4'));
        K.ell(bg, mx + 1.2, my - 0.6, 2.0, 2.0, () => H.sky[0]);
        for (const [sx, sy] of [[wx0 + 11, wy0 + 3], [wx0 + 13, wy0 + 7], [wx0 + 4, wy0 + 12]]) put(bg, sx, sy, hx('#dce8ff'));
      }
      if (H.dark) {
        // Warm overhead kitchen pendant lamp casting a cozy glow down onto the toaster
        X.line(bg, cx, 0, cx, 3, hx('#3a3038'));
        for (let x = cx - 4; x <= cx + 4; x++) { put(bg, x, 4, hx('#b87838')); put(bg, x, 5, hx('#e8b060')); }
        for (let x = cx - 2; x <= cx + 2; x++) put(bg, x, 6, hx('#fff6cc'));
      }

      // Opposite wall fixture (clock, spice shelf, or hanging plant)
      const ox = side < 0 ? 40 : 9;
      const clock = (wallThing === 'Clock' || companyK === 'Croissant') ? { x: ox, y: 9, r: 5.5 } : null;
      if (clock) {
        K.ell(bg, clock.x + 0.5, clock.y + 1.5, clock.r, clock.r, mix(WL[1], amb, 0.35));
        K.ell(bg, clock.x, clock.y, clock.r, clock.r, (x, y, nx, ny) => nx * nx + ny * ny > 0.62 ? (nx * side < 0 ? CUP[3] : CUP[1]) : hx('#fbf4e4'));
        for (let k = 0; k < 12; k += 3) { const a = k / 12 * TAU; put(bg, Math.round(clock.x - 0.5 + Math.sin(a) * 3.4), Math.round(clock.y - 0.5 - Math.cos(a) * 3.4), hx('#6a5a50')); }
      } else if (wallThing === 'Shelf' || companyK === 'Bakery') {
        for (let x = ox - 7; x <= ox + 7; x++) { bg.d[16 * n + x] = hx('#c4945a'); bg.d[17 * n + x] = hx('#6a4426'); bg.d[18 * n + x] = mix(WL[1], amb, 0.3); }
        const jars = [[ox - 5, 6, pal('#8a5a2a #c08a40 #f0c070')], [ox, 8, pal('#5a2030 #a03a48 #e07a7a')], [ox + 4, 5, pal('#3a5a3a #6a8a50 #a8c47a')]];
        for (const [jx, jh, jc] of jars) for (let y = 16 - jh; y < 16; y++) for (let x = jx - 1; x <= jx + 1; x++) bg.d[y * n + x] = y === 16 - jh ? hx('#e8dcc8') : x === jx - side ? jc[2] : x === jx + side ? jc[0] : jc[1];
      } else {
        const pot = pal('#5a2a1a #94482a #c8703e #e8a068');
        for (let k = -1; k <= 1; k++) X.line(bg, ox, 0, ox + k * 4, 7, hx('#8a7a68'));
        K.ell(bg, ox, 7, 5, 4.5, (x, y, nx, ny) => ny < -0.1 ? 0 : ny < 0.15 ? pot[3] : nx * side < -0.3 ? pot[2] : nx * side > 0.5 ? pot[0] : pot[1]);
        for (let k = 0; k < 5; k++) {
          const vx = ox - 4 + k * 2, len = 6 + ((k * 7 + seed) % 4) * 2;
          for (let q = 0; q < len; q++) {
            const y = 8 + q, x = vx + (q > 5 ? (k < 2 ? -1 : k > 2 ? 1 : 0) : 0);
            bg.d[y * n + x] = H.leaf[0];
            if (q % 2 === 0) { const lx = x + (((q >> 1) + k) & 1 ? 1 : -1); bg.d[y * n + lx] = H.leaf[2]; if (y + 1 < n) bg.d[(y + 1) * n + lx] = H.leaf[1]; }
          }
        }
        for (let x = ox - 4; x <= ox + 4; x++) bg.d[7 * n + x] = H.leaf[1];
      }

      // Counter surface + warm light pool
      for (let y = CY; y < n; y++) for (let x = 0; x < n; x++) {
        let k = 2;
        if (topK === 'Oak') { const row = Math.floor((y - CY) / 4); if ((y - CY) % 4 === 0) k = 1; else if (K.hash(x >> 3, row, seed) < 0.3 && (x + row) % 7 === 0) k = 1; if (y === CY) k = 3; }
        else if (topK === 'Marble') { const v = Math.sin(x * 0.35 + y * 0.5 + Math.sin(y * 0.3) * 2 + seed); k = Math.abs(v) < 0.05 ? 1 : 2; if (y === CY) k = 3; }
        else if (topK === 'CheckTile') { k = (((x >> 2) + ((y - CY) >> 2)) & 1) ? 3 : 1; if (y === CY) k = 4; }
        else { k = (x + 1) % 7 === 0 || (y - CY) % 5 === 0 ? 3 : 2; if (y === CY) k = 4; }
        const litPatch = H.dark
          ? Math.hypot((x - cx) / 18, (y - (CY + 9)) / 13) < 1
          : (side < 0 ? x < 26 - (y - CY) * 0.9 && x > 2 - (y - CY) * 0.9 : x > 24 + (y - CY) * 0.9 && x < 48 + (y - CY) * 0.9);
        bg.d[y * n + x] = litPatch ? mix(CT[Math.min(4, k + 1)], key, H.dark ? 0.22 : 0.08) : CT[k];
      }
      for (let x = 0; x < n; x++) bg.d[CY * n + x] = WL[0];
      const cast = (x0, x1, y, len) => { for (let x = x0; x <= x1; x++) for (let k = 0; k < len; k++) shadowAt(bg, x - side * Math.round(k * 0.7), y - k, amb); };
      cast(tx0 + 1, tx1 + 1, BY + 1, 3);

      // Left/Right side props based on Company trait
      const L = K.layer(n);
      // Prop A at jarX: Jam jar (or Butter dish for Bakery)
      if (companyK === 'Bakery') {
        // Covered butter dish + tall milk bottle
        K.lathe(L, jarX, 27, 41, v => v < 0.25 ? 1.5 : v < 0.4 ? 1.5 + (v - 0.25) * 14 : 3.6, pal('#8892a4 #c6ccd8 #eaeef4 #f8fafc #ffffff'), side * 0.6);
        for (let x = jarX - 2; x <= jarX + 1; x++) put(L, x, 27, hx('#d04a42'));
      } else {
        const jpal = spreadK === 'Butter' ? SPREADS.Strawberry : SPR;
        K.lathe(L, jarX, 32, 41, v => v < 0.12 ? 3.2 : 4, jpal, side * 0.6);
        for (let y = 35; y < 39; y++) for (let x = jarX - 3; x <= jarX + 2; x++) put(L, x, y, y === 35 ? hx('#fff8ea') : hx('#f2e6cc'));
        put(L, jarX - 1, 36, jpal[2]); put(L, jarX, 36, jpal[2]); put(L, jarX, 35, hx('#5a8c44'));
        const cloth = [hx('#e8e0d4'), hx('#c84848')];
        for (let y = 29; y < 32; y++) for (let x = jarX - 5 + (y === 29 ? 1 : 0); x <= jarX + 4 - (y === 29 ? 1 : 0); x++) put(L, x, y, ((x >> 1) + y) & 1 ? cloth[0] : cloth[1]);
      }
      const jarS = grab(n, L, ink);
      cast(jarX - 4, jarX + 3, 41, 2);

      // Prop B at cupX: Coffee mug, Teapot (Tea Time), or Croissant saucer (Croissant)
      if (companyK === 'Tea Time') {
        K.ell(L, cupX, 36, 4.5, 4.2, (x, y, nx, ny) => nx * side < -0.25 ? CUP[3] : nx * side > 0.4 ? CUP[1] : CUP[2]);
        for (let x = cupX - 2; x <= cupX + 2; x++) put(L, x, 31, CUP[4]);
        put(L, cupX, 30, CUP[3]);
        // Spout pointing inward
        X.line(L, cupX + side * 4, 36, cupX + side * 6, 33, CUP[3]);
      } else if (companyK === 'Croissant') {
        K.ell(L, cupX, 39, 4.5, 2.2, (x, y, nx, ny) => ny < 0 ? hx('#fffaf0') : hx('#c8c4cc'));
        const cr = pal('#8a4814 #c87826 #eea442 #ffd478');
        K.ell(L, cupX, 37, 3.8, 2.3, (x, y, nx, ny) => ny > 0.35 && Math.abs(nx) < 0.45 ? 0 : nx < -0.2 ? cr[3] : nx > 0.4 ? cr[1] : cr[2]);
      } else {
        K.lathe(L, cupX, 33, 41, v => 3.6 - v * 0.4, CUP, side * 0.6);
        for (let y = 34; y < 39; y++) { put(L, cupX - side * 4, y, CUP[1]); put(L, cupX - side * 5, y, y === 34 || y === 38 ? 0 : CUP[1]); }
        for (let x = cupX - 3; x <= cupX + 2; x++) { put(L, x, 32, CUP[3]); put(L, x, 33, x === cupX - 3 || x === cupX + 2 ? CUP[2] : hx('#4a2414')); }
      }
      const cupS = grab(n, L, ink);
      cast(cupX - 3, cupX + 3, 41, 2);

      // Plate in front + slice on plate
      const px = cx + (side < 0 ? 2 : -2), py = 45;
      const plateC = pal('#8a8a9a #c8c4c8 #eeeae4 #fffcf4'), band = CUP[2];
      K.ell(bg, px + 1 - side, py + 1.5, 13.5, 4.6, mix(CT[1], amb, 0.32));
      K.ell(bg, px, py, 13.5, 4.6, (x, y, nx, ny) => { const r = nx * nx + ny * ny; return r > 0.86 ? (ny > 0 ? plateC[1] : plateC[3]) : r > 0.68 ? band : r > 0.42 ? plateC[2] : plateC[2 + (nx * side < -0.2 ? 1 : 0)]; });
      const flat = makeToastSprite(17, 9, breadK, BR, 3, seed + 5);
      const fx = px - 8, fy = py - 4;

      // Toaster body
      const inset = y => y === TY ? 3 : y === TY + 1 ? 1 : y === BY ? 1 : 0;
      const slotRows = [TY + 1, TY + 3];
      const slotsX = four ? [[tx0 + 3, tx0 + 14], [tx1 - 14, tx1 - 3]] : [[tx0 + 4, tx1 - 4]];
      for (let y = TY; y <= BY; y++) {
        const ins = inset(y);
        for (let x = tx0 + ins; x <= tx1 - ins; x++) {
          const u = (x + 0.5 - (tx0 + tx1 + 1) / 2) / (W / 2), us = -u * side;
          let c;
          if (y < TY + 5) c = CHROME[y === TY ? 4 : (us < -0.6 ? 5 : us > 0.8 ? 2 : 4)];
          else if (y === TY + 5) c = CHROME[3];
          else if (CH) {
            const v = (y - TY - 5) / (BY - TY - 5), hz = 0.42 + u * u * 0.12;
            c = Math.abs(u) > 0.9 ? (us < 0 ? CH[4] : CH[1]) : v < hz ? (us < 0 ? CH[4] : CH[3]) : v < hz + 0.1 ? CH[1] : v > 0.9 ? CH[1] : mix(CH[2], CT[2], 0.35);
            if (us > -0.66 && us < -0.46) c = v < hz ? CH[5] : v < hz + 0.1 ? CH[2] : CH[4];
            if (us > 0.3 && us < 0.4 && v < hz) c = CH[4];
          } else {
            const v = (y - TY - 5) / (BY - TY - 5);
            c = Math.abs(u) > 0.9 ? (us < 0 ? EN[3] : EN[1]) : v > 0.88 ? EN[1] : us < -0.2 ? EN[3] : EN[2];
            if (us > -0.66 && us < -0.5 && v < 0.85) c = EN[4];
          }
          put(L, x, y, c);
        }
      }
      if (!CH) for (let x = tx0; x <= tx1; x++) { put(L, x, TY + 5, CHROME[4]); put(L, x, BY, CHROME[2]); }
      // Clearer 5x5 metallic round dial on front
      const dialX = Math.round((tx0 + tx1) / 2), dialY = BY - 5;
      K.ell(L, dialX, dialY, 2.6, 2.6, (x, y, nx, ny) => nx * nx + ny * ny > 0.68 ? CHROME[1] : (nx * side < 0 ? CHROME[4] : CHROME[2]));
      for (const [a, b] of slotsX) for (const sy of slotRows) for (let x = a; x <= b; x++) put(L, x, sy, hx('#1e1418'));
      const bodyS = grab(n, L, ink);
      const feet = [tx0 + 2, tx1 - 3];

      // Toast slices popping out of slots
      const sw = four ? 12 : 17, sh = 17;
      const slices = [];
      for (const [a, b] of slotsX) {
        const mid = (a + b + 1) / 2;
        slices.push({ x: mid - sw / 2 - 2.5 * -side, slot: slotRows[0], spr: makeToastSprite(sw, sh, breadK, BR, 5, seed + slices.length * 13, -0.12, true), hop: 5.5, lag: 0.05, up: 2 });
        slices.push({ x: mid - sw / 2 + 1.5 * -side, slot: slotRows[1], spr: makeToastSprite(sw, sh, breadK, BR, 5, seed + slices.length * 13 + 7, 0), hop: 4.5, lag: 0, up: 0 });
      }
      const upRest = 10, downRest = 0, G = 140;
      const popRise = (tau, hop) => {
        const D = upRest - downRest + hop, v0 = Math.sqrt(2 * G * D), tp = v0 / G, tf = Math.sqrt(2 * hop / G), tl = tp + tf;
        if (tau < tl) return downRest + v0 * tau - 0.5 * G * tau * tau;
        const b = tau - tl, vb = Math.sqrt(2 * G * 1.5), tb = 2 * vb / G;
        return b < tb ? upRest + vb * b - 0.5 * G * b * b : upRest;
      };

      // Curious cat sitting on windowsill if companyK === 'Cat Watch'
      const catX = side < 0 ? wx0 + 8 : wx0 + 7, catY = wy1 + 1;
      const catCol = pal('#2a202c #4a3a4c #746078');

      let state = 'up', tState = -1.5, nextT = 6.5, cyc = 0, heatExtra = 0, spreadExtra = 0, steamBoost = 0, catAlert = -9;
      const crumbs = [];
      const pushDown = t => { state = 'down'; tState = t; cyc++; nextT = t + 5 + K.hash(cyc, 1, seed) * 2.5; };
      const pop = (t, boostHop = 0) => {
        state = 'up'; tState = t; cyc++; nextT = t + 6.5 + K.hash(cyc, 2, seed) * 3; catAlert = t;
        for (let k = 0; k < 5 + (boostHop ? 4 : 0); k++) {
          crumbs.push({ x: slices[k % slices.length].x + 3 + K.hash(cyc, k, seed) * (sw - 6), y: TY, vx: (K.hash(k, cyc, seed) - 0.5) * 18, vy: -22 - boostHop * 8 - K.hash(cyc, k + 9, seed) * 10, t0: t });
        }
      };
      const steam = [0, 1].map(k => ({ ph: k * 1.7 + (seed % 5), x: cupX - 1 + k * 2 }));
      const KL = K.layer(n), knifeCol = pal('#4a4e5e #8a90a2 #c6ccd8 #f0f4fa'), handle = pal('#3a2014 #6a3c20 #96603a');

      return (t, dt) => {
        for (const tp of g.input.taps()) {
          const tx = tp.x * n, ty = tp.y * n;
          if (ty > 39) {
            // Tap plate: drop fresh spread dollop & sparkle
            spreadExtra = Math.min(1, spreadExtra + 0.45);
            crumbs.push({ x: tx, y: ty - 2, vx: (K.hash(cyc++, 3, seed) - 0.5) * 8, vy: -10, t0: t });
          } else if (Math.abs(tx - cupX) < 7 && ty > 24) {
            steamBoost = 1.0;
          } else {
            if (state === 'up') pushDown(t); else pop(t, 1);
          }
        }
        const down = g.input.down && g.input.inside;
        const gxIn = g.input.x * n, gyIn = g.input.y * n;
        if (down && gyIn < 39) heatExtra = clamp(heatExtra + dt * 2.2, 0, 1);
        else heatExtra = Math.max(0, heatExtra - dt * 1.6);
        if (down && gyIn >= 36) spreadExtra = clamp(spreadExtra + dt * 1.2, 0, 1);
        steamBoost = Math.max(0, steamBoost - dt * 0.6);

        if (t > nextT && !down) { if (state === 'up') pushDown(t); else pop(t); }
        const tau = t - tState;
        d.set(bg.d);

        // Window outdoors: swaying branch or animated rain streaks
        if (H.rain) {
          for (let k = 0; k < 12; k++) {
            const rx = wx0 + 1 + ((k * 5 + Math.floor(t * 7)) % (wx1 - wx0 - 1));
            const ry = wy0 + 1 + ((k * 3 + Math.floor(t * 14)) % (wy1 - wy0 - 2));
            if (d[ry * n + rx] !== frame[2] && d[ry * n + rx] !== frame[0]) {
              put(g, rx, ry, hx('#b8d4ec')); put(g, rx - 1, ry + 1, hx('#8aaac8'));
            }
          }
        } else {
          const sway = Math.sin(t * 0.9) * 1.2 + Math.sin(t * 2.3) * 0.4;
          for (let k = 0; k < 6; k++) {
            const lx = Math.round((side < 0 ? wx1 - 2 - k * 2.2 : wx0 + 2 + k * 2.2) + sway * (k / 5)), ly = wy0 + 3 + Math.round(k * 0.9 + Math.sin(k * 2.1) * 1.5);
            for (let q = 0; q < 3; q++) for (let r = 0; r < 2; r++) {
              const x = lx + q - 1, y = ly + r; if (x <= wx0 || x >= wx1 || y <= wy0 || y >= wy1) continue;
              const i = y * n + x; if (d[i] === frame[2]) continue;
              d[i] = r === 0 && q === 1 ? H.leaf[2] : ((q + r + k) & 1) ? H.leaf[1] : H.leaf[0];
            }
          }
        }
        // Cat watching from the windowsill!
        if (companyK === 'Cat Watch') {
          const hop = t - catAlert < 0.5 ? -2 : 0;
          const cyCat = catY - 3 + hop;
          K.ell(g, catX, cyCat, 3.2, 2.5, () => catCol[1]);
          put(g, catX - 2, cyCat - 3, catCol[0]); put(g, catX + 2, cyCat - 3, catCol[0]);
          put(g, catX - 2, cyCat - 2, catCol[2]); put(g, catX + 2, cyCat - 2, catCol[2]);
          const blink = (t - catAlert < 0.7) || (Math.sin(t * 0.9) > -0.92);
          if (blink) { put(g, catX - 1, cyCat - 1, hx('#ffd458')); put(g, catX + 1, cyCat - 1, hx('#ffd458')); }
        }

        // Clock hands
        if (clock) {
          const am = t * 0.05 + seed, ah = am / 12 + seed * 0.3;
          X.line(g, clock.x - 1, clock.y - 1, Math.round(clock.x - 1 + Math.sin(am) * 3), Math.round(clock.y - 1 - Math.cos(am) * 3), ink);
          X.line(g, clock.x - 1, clock.y - 1, Math.round(clock.x - 1 + Math.sin(ah) * 2), Math.round(clock.y - 1 - Math.cos(ah) * 2), hx('#a83a30'));
        }

        const sinkT = state === 'down' ? ease(tau / 0.25) : 0;
        for (const s of slices) if (s.slot === slotRows[0]) {
          const above = state === 'down' ? lerp(upRest, downRest, sinkT) : tau < 0 ? upRest : popRise(Math.max(0, tau - s.lag), s.hop);
          draw(g, s.spr, s.x, s.slot - above - (state === 'down' ? 0 : s.up * clamp(above / upRest, 0, 1)), s.slot);
        }
        stamp(d, bodyS);
        for (const fx0 of feet) { put(g, fx0, BY + 1, ink); put(g, fx0 + 1, BY + 1, ink); }
        // Rotating dial indicator tick
        const dialAng = -2.1 + heatExtra * 2.5 + (state === 'down' ? 1.0 : 0);
        put(g, dialX + Math.round(Math.cos(dialAng) * 1.6), dialY + Math.round(Math.sin(dialAng) * 1.6), ink);

        for (const s of slices) if (s.slot === slotRows[1]) {
          const above = state === 'down' ? lerp(upRest, downRest, sinkT) : tau < 0 ? upRest : popRise(Math.max(0, tau - s.lag), s.hop);
          draw(g, s.spr, s.x, s.slot - above, s.slot);
        }

        // Glowing hot slots when toasting OR when user drags to crank heat
        const lever = state === 'down' ? Math.round(lerp(TY + 7, BY - 3, sinkT)) : TY + 7;
        const lx = side < 0 ? tx1 + 1 : tx0 - 2;
        if (state === 'down' || heatExtra > 0.08) {
          const heat = Math.max(state === 'down' ? clamp(tau / 1.4, 0, 1) : 0, heatExtra);
          const fl = 0.78 + 0.22 * Math.sin(t * 7);
          for (const [a, b] of slotsX) for (const sy of slotRows) for (let x = a; x <= b; x++) {
            d[sy * n + x] = mix(hx('#3a1a14'), (x + sy) % 3 ? hx('#ff8a2a') : hx('#ffd064'), heat * fl);
          }
          for (const [a, b] of slotsX) for (let k = 0; k < 3; k++) {
            const hxp = a + 2 + ((k * 5 + Math.floor(t * 3)) % Math.max(1, b - a - 3)), hy = TY - 2 - ((t * 4 + k * 3) % 6);
            if (heat > 0.45) { const i = Math.round(hy) * n + hxp + Math.round(Math.sin(t * 5 + k) * 0.6); if (i >= 0) d[i] = mix(d[i], key, 0.5); }
          }
          put(g, dialX + 4 * -side, dialY, ((t * 3 | 0) & 1) || heat < 0.8 ? hx('#ff6a3a') : hx('#ffc080'));
        }
        for (let y = TY + 6; y < BY - 1; y++) put(g, side < 0 ? tx1 : tx0, y, CHROME[1]);
        rect(g, lx, lever, 2, 2, ink); put(g, lx + (side < 0 ? 0 : 1), lever, hx('#6a5862'));

        // Crumbs flicked out
        for (let k = crumbs.length - 1; k >= 0; k--) {
          const c = crumbs[k], a = t - c.t0, y = c.y + c.vy * a + 60 * a * a, x = c.x + c.vx * a;
          if (y > CY + 16 || a > 2) { crumbs.splice(k, 1); continue; }
          put(g, Math.round(x), Math.round(y), BR.face[3]); put(g, Math.round(x) + 1, Math.round(y), BR.crust[2]);
        }

        // Side props + curling steam
        stamp(d, jarS); stamp(d, cupS);
        if (companyK !== 'Croissant') {
          const stN = steamBoost > 0.1 ? 12 : 9;
          for (const s of steam) for (let k = 0; k < stN; k++) {
            const ph = (t * (0.7 + steamBoost * 0.5) + s.ph + k * 0.1) % 1;
            const y = Math.round(31 - ph * (14 + steamBoost * 5));
            const x = Math.round(s.x + Math.sin(ph * 7 + t * 1.5 + s.ph) * (1.6 + steamBoost) * ph);
            if (ph > 0.85 || (ph > 0.6 && (k & 1))) continue;
            if (y >= 0 && x >= 0 && x < n) d[y * n + x] = mix(d[y * n + x], hx('#fffaf0'), (0.55 + steamBoost * 0.2) * (1 - ph * 0.7));
          }
        }

        // Plate slice + spreading butter/jam
        draw(g, flat, fx, fy);
        const autoSpread = state === 'up' ? clamp((tau - 1.0) / 4.2, 0, 1) : 1;
        const spread = clamp(Math.max(autoSpread, spreadExtra), 0, 1);
        const bx = fx + 8, by = fy + 4, cover = Math.max(0.22, spread);
        for (let r = 1; r < flat.h - 1; r++) for (let q = 1; q < flat.w - 1; q++) {
          const fc = flat.c[r * flat.w + q];
          if (!fc || fc === BR.crust[2] || fc === BR.crust[1]) continue;
          const dx = (fx + q - bx + 0.5) / 6.5, dy = (fy + r - by + 0.5) / 2.8, rr = Math.sqrt(dx * dx + dy * dy) + K.hash(q, r, seed) * 0.15;
          if (rr < cover * 1.05) {
            put(g, fx + q, fy + r, rr < 0.25 && spread < 0.5 ? SPR[3] : (q + r * 2 + Math.round(spread * 4)) % 5 === 0 ? SPR[3] : spread > 0.95 && (q * 3 + r) % 7 === 0 ? SPR[4] : SPR[2]);
          }
        }

        // Butter knife: follows user's pointer directly when dragging, otherwise spreads automatically
        const active = (state === 'up' && tau > 0.9 && tau < 6.0) || down;
        const sv = active ? Math.sin((tau - 1) * 3.2) : 0, rest = active ? 0 : 1;
        const tipX = down ? clamp(gxIn, fx + 2, fx + 15) : lerp(bx + sv * 4.8, px - side * 3, rest);
        const tipY = down ? clamp(gyIn, fy + 1, fy + 8) : lerp(by + Math.cos((tau - 1) * 3.2) * 0.6, py + 3, rest);
        const dxk = -side, dyk = rest ? 0.12 : -0.38;
        for (let k = 0; k < 15; k++) {
          const x = Math.round(tipX + dxk * k), y = Math.round(tipY + dyk * k);
          if (k < 8) { put(KL, x, y, k < 2 ? SPR[3] : knifeCol[3]); put(KL, x, y + 1, k < 3 ? SPR[1] : knifeCol[1]); if (k > 1 && k < 7) put(KL, x, y - 1, knifeCol[2]); }
          else { put(KL, x, y, handle[2]); put(KL, x, y + 1, handle[1]); }
        }
        K.commit(g, KL, ink);

        // Rare Find (Standard prints only): Tier 1 Honey Dipper / Tier 2 Kitchen Mouse
        if (rf.tier === 1) {
          // Golden honey jar & wooden honey dipper with slow glistening golden drip on the counter!
          const hx0 = clamp(px + side * 14, 5, n - 6), hy0 = 42;
          const hDk = hx('#9a5a10'), hMd = hx('#e29a22'), hHi = hx('#ffd454'), hSp = hx('#fff6c0'), wMd = hx('#b88444'), wDk = hx('#7a4e22');
          // Mini glass honey pot
          rect(g, hx0 - 2, hy0 - 1, 5, 4, hMd);
          rect(g, hx0 - 1, hy0 - 1, 2, 3, hHi);
          put(g, hx0 - 1, hy0, hSp);
          rect(g, hx0 - 2, hy0 + 3, 5, 1, hDk);
          // Wooden honey dipper sticking up diagonally with grooved head & animated drop
          for (let q = 0; q < 6; q++) put(g, hx0 + q, hy0 - 2 - q, q < 2 ? hHi : wMd);
          put(g, hx0 + 5, hy0 - 7, wDk);
          const drop = Math.floor((t * 1.4) % 4);
          put(g, hx0 + 1, hy0 - 2 + (drop < 3 ? drop : 0), drop === 0 ? hSp : hHi);
          if (Math.sin(t * 4) > 0.3) put(g, hx0 - 2, hy0 - 2, hSp);
        } else if (rf.tier === 2) {
          // Adorable Kitchen Mouse peeking beside the plate, twitching ears & nibbling a golden crumb!
          const mx = clamp(px - side * 15, 5, n - 6), my = 43;
          const dir = side < 0 ? -1 : 1;
          const mDk = hx('#5c5262'), mMd = hx('#9a90a2'), mHi = hx('#cfc6d6'), ear = hx('#f0a2aa'), cr = hx('#f4cc62');
          const bob = Math.sin(t * 7) > 0.5 ? -1 : 0;
          // Curled tail
          put(g, mx - dir * 3, my + 2, ear); put(g, mx - dir * 4, my + 1, ear); put(g, mx - dir * 4, my, ear);
          // Plump mouse body & snout
          rect(g, mx - 2, my, 5, 3, mMd);
          put(g, mx - dir, my, mHi); put(g, mx, my, mHi);
          put(g, mx + dir * 2, my + 1, mHi); put(g, mx + dir * 3, my + 1, ear); // pink nose
          // Round ears (slight twitch)
          put(g, mx, my - 1 + (bob ? 0 : 0), mDk); put(g, mx, my - 2, ear);
          put(g, mx + dir, my - 1, mDk); put(g, mx + dir, my - 2 + bob, ear);
          // Bright dark eye + tiny crumb held in paws
          put(g, mx + dir * 2, my, ink);
          put(g, mx + dir * 3, my + 2 + bob, cr);
          put(g, mx + dir * 2, my + 2, mDk);
        }
      };
    },
  });

  // =========================================================================================================
  // 2. PIZZA OVEN
  // =========================================================================================================
  const OHOURS = {
    Dusk:      { sky: pal('#262650 #3a3466 #5a407a #8a5282 #c46e80 #e89a7e'), amb: hx('#3a3a6e'), rim: hx('#ffa880'), tree: pal('#1a1a30 #262640 #343450'), stars: 0 },
    Night:     { sky: pal('#0c1028 #121838 #1a2246 #222c54 #2c3862 #3a4670'), amb: hx('#1e2650'), rim: hx('#8a9ad0'), tree: pal('#080c1a #101628 #182036'), stars: 1, fireflies: 1 },
    Golden:    { sky: pal('#3a5a96 #5a74a8 #8a8aae #c0a0a0 #eab494 #f8d0a0'), amb: hx('#4a5a92'), rim: hx('#ffcc8a'), tree: pal('#22283e #30384c #44485a'), stars: 0 },
    Snowfall:  { sky: pal('#182442 #26365a #3a4e74 #566a90 #7888aa #9ca8c2'), amb: hx('#28385a'), rim: hx('#c8dcf4'), tree: pal('#162034 #223048 #344864'), stars: 0, snow: 1 },
    Rainstorm: { sky: pal('#101626 #1a2236 #242e46 #323e58 #42506c #566480'), amb: hx('#1e2840'), rim: hx('#98b0d0'), tree: pal('#0c1220 #161e30 #222c42'), stars: 0, rain: 1 },
  };
  const DOMES = {
    Brick:  pal('#3a1610 #5e2418 #8a3a24 #b05a36 #d8885a'),
    Clay:   pal('#4a3022 #7a5438 #a87c54 #cca274 #ead0a4'),
    Stone:  pal('#2e2c34 #4a4650 #6e6870 #96908e #c8c0b4'),
    Mosaic: pal('#24385c #385888 #5882b4 #c88642 #f0d098'),
  };
  const FLAME = [hx('#5a120c'), hx('#a8280e'), hx('#e85a14'), hx('#ff9a2a'), hx('#ffd25a'), hx('#fff4c0')];
  const CRUST0 = pal('#7a5a32 #b89660 #e2c690 #f8e6bc'), CRUST1 = pal('#4a2410 #8a4c22 #c8823e #eeb262');
  const SAUCE = pal('#6a160e #a42a1a #d0442a'), WHITE_SAUCE = pal('#b8aa90 #e2d8c2 #faf2e2');
  const CHEESE0 = pal('#b8b0a0 #e6e0d2 #fff8ec'), CHEESE1 = pal('#a86a2a #eac27a #fff0c2');
  const PZC = pal('#2e1a12 #d0504a #8e2022 #5aa040 #2e6e2a #e8d8bc #a08060 #2a2226');

  const _crustBuf = new Uint32Array(4), _chBuf = new Uint32Array(3);
  function drawPizza(g, cx, cy, rx, ry, cook, tops, blobs, seed, t, glowK, clip, whiteBase = false) {
    const ck = ease(cook * 1.3);
    for (let i = 0; i < 4; i++) _crustBuf[i] = mix(CRUST0[i], CRUST1[i], cook);
    for (let i = 0; i < 3; i++) _chBuf[i] = mix(CHEESE0[i], CHEESE1[i], ck);
    const crust = _crustBuf, ch = _chBuf, sauce = whiteBase ? WHITE_SAUCE : SAUCE;
    const icx = Math.round(cx), icy = Math.round(cy), tBub = Math.floor(t * 2.5);
    const nB = blobs.length, nT = tops.length;
    K.ell(g, cx, cy, rx, ry, (x, y, nx, ny) => {
      if (clip && !clip(x, y)) return 0;
      const r = nx * nx + ny * ny;
      let col;
      if (r > 0.60) {
        col = ny > 0.35 ? crust[1] : ny < -0.4 ? crust[3] : crust[2];
        if (r > 0.86 && ny > 0) col = crust[0];
        if (cook > 0.45 && K.hash(x - icx, y - icy, seed) < (cook - 0.45) * 0.5) col = PZC[0];
        return mix(col, glowK, 0.12);
      }
      col = ny < -0.3 ? sauce[2] : sauce[1];
      for (let bi = 0; bi < nB; bi++) {
        const b = blobs[bi], br = b.r, dvy = ny - b.v;
        if (dvy > br * 1.3 || dvy < -br * 1.3) continue;
        const dux = nx - b.u;
        if (dux > br || dux < -br) continue;
        const du = dux / br, dv = dvy / (br * 1.3);
        if (du * du + dv * dv < 1) {
          col = dv < -0.3 ? ch[2] : ch[1];
          if (cook > 0.3 && K.hash(x - icx, y - icy, seed + tBub + bi) < 0.16 * cook) col = ch[2];
          if (cook > 0.55 && K.hash(x - icx, y - icy, seed + 3) < (cook - 0.55) * 0.5) col = ch[0];
        }
      }
      for (let ti = 0; ti < nT; ti++) {
        const tp = tops[ti], dv = (ny - tp.v) * ry;
        if (dv > 1.15 || dv < -1.15) continue;
        const du = (nx - tp.u) * rx;
        if (du > 1.7 || du < -1.7) continue;
        const kd = tp.kind;
        if (kd === 'Salami') { if (du * du / 2.8 + dv * dv / 1.3 < 1) col = du + dv < -0.6 ? PZC[1] : PZC[2]; }
        else if (dv < 0.65 && dv > -0.65) {
          if (kd === 'Basil' && du > -1.2 && du < 1.0) col = du < 0 ? PZC[3] : PZC[4];
          else if (kd === 'Mushroom' && du > -1.4 && du < 1.4) col = dv < 0 ? PZC[5] : PZC[6];
          else if (kd === 'Pepper' && du > -1.3 && du < 1.3) col = tp.c;
          else if (kd === 'Olive' && du > -0.95 && du < 0.95) col = PZC[7];
        }
      }
      return mix(col, glowK, 0.1);
    });
  }

  add({
    name: 'Pizza Oven', countTraits: ["Dome","Pizza","Ledge","Rare Find"], seed: 0, sizes: [50], fps: 12,
    interactive: 'Tap oven to toss a log & shower embers; tap ledge to slide the pizza; drag to fan the flames and aim sparks.',
    recipe: 'A domed wood-fired oven in a twilight, snowy, or rainy garden, its arched mouth glowing. Flames curl under the dome while a pizza slides in and out on a wooden peel; tap to toss a log or slide the peel, or drag to fan the flames.',
    make(R, U, g) {
      const { n, d } = g;
      const leg = legOf(g, 'Pizza Oven', ['Volcanic Forge', 'Ice Igloo', 'Mecha Furnace']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');

      const hourK = choose(g, R, 'Dusk', [['Dusk', 32], ['Night', 24], ['Golden', 22], ['Snowfall', 14], ['Rainstorm', 8]]);
      const domeK = choose(g, R, 'Brick', [['Brick', 35], ['Clay', 25], ['Stone', 22], ['Mosaic', 18]]);
      const pizK = choose(g, R, 'Margherita', [['Margherita', 30], ['Pepperoni', 26], ['Mushroom', 22], ['Garden', 14], ['Truffle Gold', 8]]);
      const garden = choose(g, R, 'Cypress', [['Cypress', 30], ['Pergola', 26], ['Courtyard', 24], ['Vineyard', 20]]);
      const prop = choose(g, R, 'Basil Pot', [['Basil Pot', 30], ['Wine & Oil', 25], ['Split Logs', 25], ['Flour & Dough', 20]]);
      const fs = g.home ? 1 : R.sign();
      const big = g.home ? true : R.bool(0.55);
      const rimSide = g.home ? -1 : R.sign();
      const seed = R.int(1, 999);
      const cxOff = g.home ? 0 : R.int(-1, 1);
      const chOff = g.home ? 0 : R.int(-2, 2);
      const ps = g.home ? -fs : R.sign();

      // Shared helper for pizza toppings
      const makeToppings = (TR, pk) => {
        const blobs = [], tops = [];
        const nb = 5 + TR.int(0, 2);
        for (let k = 0; k < nb; k++) {
          const a = k / nb * TAU + TR.range(-0.3, 0.3), rr = k === 0 ? 0 : TR.range(0.3, 0.5);
          blobs.push({ u: k === 0 ? 0 : Math.cos(a) * rr, v: k === 0 ? 0 : Math.sin(a) * rr * 0.9, r: TR.range(0.22, 0.3) });
        }
        const addTops = (kind, m, c) => { for (let k = 0; k < m; k++) { const a = k / m * TAU + TR.range(0, 1), rr = TR.range(0.18, 0.5); tops.push({ u: Math.cos(a) * rr, v: Math.sin(a) * rr, kind, c }); } };
        if (pk === 'Margherita') addTops('Basil', 4);
        else if (pk === 'Pepperoni') addTops('Salami', 5);
        else if (pk === 'Mushroom') { addTops('Mushroom', 4); addTops('Basil', 2); }
        else if (pk === 'Truffle Gold') { addTops('Mushroom', 4); addTops('Olive', 3); addTops('Basil', 2); }
        else { addTops('Pepper', 3, hx('#4aa03a')); addTops('Pepper', 2, hx('#f0c030')); addTops('Olive', 3); }
        return { blobs, tops };
      };

      // ---- LEGENDARY BRANCHES FOR PIZZA OVEN ----
      if (leg) {
        const LR = leg.R;
        const lseed = LR.int(1, 9999), lfs = LR.sign(), lrim = LR.sign();
        const cx = 25 + LR.int(-1, 1), baseY = 37, rx = 21.5, ry = 25.5;
        const mw = 10.5, mSpring = 29, mTop = 20;
        const chx = cx + LR.int(-2, 2), chTop = Math.round(baseY - ry - 4);
        const inMouth = (x, y) => { if (y > baseY - 1 || y < mTop) return false; const u = (x + 0.5 - cx) / mw; if (Math.abs(u) > 1) return false; if (y >= mSpring) return true; const v = (mSpring - y - 0.5) / (mSpring - mTop); return u * u + v * v <= 1; };

        // Precompute mouth geometry once
        const fireX = cx + lfs * (mw - 3.5), floorY = baseY - 5;
        const mouthX = [], mouthY = [], mouthI = [], mouthDF = [], mouthRR = [];
        for (let y = mTop; y < baseY; y++) for (let x = cx - 12; x <= cx + 12; x++) {
          if (!inMouth(x, y)) continue;
          mouthX.push(x); mouthY.push(y); mouthI.push(y * n + x);
          mouthDF.push(Math.hypot((x + 0.5 - fireX) * 0.7, (y + 0.5 - floorY) * 1.2));
          const ru = (x + 0.5 - cx) / mw, rv = y >= mSpring ? 0 : (mSpring - y - 0.5) / (mSpring - mTop);
          mouthRR.push(ru * ru + rv * rv);
        }
        const tongues = Array.from({ length: 4 }, (_, k) => ({ x: fireX + (k - 1.5) * 1.6, L0: 8.5 + LR.range(0, 3.5) + (k === 1 || k === 2 ? 2 : 0), w: 2.0 + LR.range(0, 0.8), f: LR.range(2.2, 4.2), ph: LR.range(0, TAU), len: 10, sw: 0 }));
        const { blobs, tops } = makeToppings(LR, wpick(LR, [['Pepperoni', 40], ['Margherita', 35], ['Truffle Gold', 25]]));
        const PL = K.layer(n);

        // --- LEGENDARY 0: VOLCANIC FORGE ---
        if (leg.id === 0) {
          const magmaK = wpick(LR, [['Solar Lava', 38], ['Crimson Rift', 32], ['Sulfur Vent', 30]]);
          const terrK = wpick(LR, [['Twin Peaks', 38], ['Lava Falls', 32], ['Ash Plume', 30]]);
          const forgeK = wpick(LR, [['Cracked Dome', 38], ['Rune Arch', 32], ['Anvil Ledge', 30]]);
          T(g, 'Magma', magmaK); T(g, 'Terrain', terrK); T(g, 'Forge', forgeK);

          const MSET = {
            'Solar Lava':   { sky: pal('#140a12 #241018 #3c181e #5c2422 #883824 #b8562a'), fl: [hx('#4a0c08'), hx('#a8200c'), hx('#e85614'), hx('#ff9c28'), hx('#ffd85a'), hx('#fff8cc')], key: hx('#ff9a38'), crack: hx('#ff7a20') },
            'Crimson Rift': { sky: pal('#120814 #220c1c #3a1226 #5c1a2e #862436 #b43642'), fl: [hx('#3e0814'), hx('#881024'), hx('#cc2034'), hx('#f44a48'), hx('#ff9478'), hx('#ffe4cc')], key: hx('#ff5850'), crack: hx('#f4343c') },
            'Sulfur Vent':  { sky: pal('#0c1020 #161c34 #222c4a #344064 #4a5a7e #687898'), fl: [hx('#14204a'), hx('#1e448e'), hx('#2878cc'), hx('#44b8f4'), hx('#9ce6ff'), hx('#eefcff')], key: hx('#58c8ff'), crack: hx('#44a8f0') },
          }[magmaK];
          const basalt = pal('#16141c #24202c #363240 #4c4658 #686074');
          const insideP = [MSET.fl[0], MSET.fl[1], MSET.fl[2], MSET.fl[3], MSET.fl[4], MSET.fl[5]];
          const bg = { n, d: new Uint32Array(n * n) };
          K.bands(bg, 0, baseY, MSET.sky);

          // Volcanic background terrain
          if (terrK === 'Twin Peaks') {
            for (const [px, ph] of [[8, 22], [42, 24]]) {
              for (let y = baseY - ph; y < baseY; y++) {
                const hw = Math.round((y - (baseY - ph)) * 0.65) + 2;
                for (let x = px - hw; x <= px + hw; x++) if (x >= 0 && x < n) bg.d[y * n + x] = x < px ? basalt[1] : basalt[0];
              }
              put(bg, px, baseY - ph, MSET.crack); put(bg, px + 1, baseY - ph + 1, MSET.key);
            }
          } else if (terrK === 'Ash Plume') {
            for (let k = 0; k < 5; k++) K.ell(bg, chx + k * 4 * lrim, 6 + (k & 1) * 3, 7 - k * 0.7, 5, (x, y, nx, ny) => ny > 0.35 ? MSET.sky[4] : basalt[2]);
          } else {
            // Lava falls flanking plinth
            for (const lx of [5, 6, 43, 44]) for (let y = 16; y < n; y++) bg.d[y * n + lx] = ((y + lx) % 3 === 0) ? MSET.fl[4] : MSET.fl[2];
          }

          // Jagged obsidian dome with glowing magma cracks
          const domeM = new Uint8Array(n * n), crackIdx = [];
          for (let y = Math.floor(baseY - ry); y < baseY; y++) for (let x = 0; x < n; x++) {
            const nx = (x + 0.5 - cx) / rx, ny = (y + 0.5 - baseY) / ry;
            const jag = Math.sin(Math.atan2(ny, nx) * 7 + lseed) * 0.04;
            if (nx * nx + ny * ny > 1 + jag) continue;
            domeM[y * n + x] = 1;
            const l = nx * lrim * 0.5 - ny * 0.65;
            const k = l > 0.55 ? 3 : l > 0.2 ? 2 : l > -0.15 ? 1 : 0;
            const vein = Math.abs(Math.sin(x * 0.45 + Math.sin(y * 0.35 + lseed) * 2.2) + Math.cos(y * 0.4 - x * 0.15));
            const isCrack = forgeK === 'Cracked Dome' ? vein < 0.16 : vein < 0.09;
            bg.d[y * n + x] = isCrack ? MSET.crack : basalt[k];
            if (isCrack) crackIdx.push(y * n + x);
          }
          // Jagged volcanic vent chimney
          for (let y = chTop; y < baseY - ry + 6; y++) for (let x = chx - 3; x <= chx + 3; x++) {
            bg.d[y * n + x] = y === chTop ? MSET.fl[3] : x === chx - 3 ? basalt[2] : basalt[0];
          }
          // Arch stones / glowing runes
          for (let y = mTop - 3; y < baseY; y++) for (let x = cx - mw - 3; x <= cx + mw + 3; x++) {
            if (inMouth(x, y)) continue;
            const u = (x + 0.5 - cx) / (mw + 2.6), v = y >= mSpring ? 0 : (mSpring - y - 0.5) / (mSpring - mTop + 2.6);
            if (u * u + v * v > 1) continue;
            const seg = Math.floor(Math.atan2(v, u) / Math.PI * 10);
            bg.d[y * n + x] = (forgeK === 'Rune Arch' && (seg & 1) && (x + y) % 3 === 0) ? MSET.fl[4] : basalt[(seg & 1) ? 2 : 3];
          }
          // Basalt ledge & organic glowing magma ember pit below
          for (let x = 2; x < n - 2; x++) { bg.d[baseY * n + x] = basalt[3]; bg.d[(baseY + 1) * n + x] = basalt[2]; bg.d[(baseY + 2) * n + x] = basalt[1]; bg.d[(baseY + 3) * n + x] = basalt[0]; }
          for (let y = baseY + 4; y < n; y++) for (let x = 4; x < n - 4; x++) {
            const pit = x > cx - 10 && x < cx + 10 && y > baseY + 5;
            if (!pit) { bg.d[y * n + x] = basalt[1]; continue; }
            const hv = K.hash(x >> 1, y >> 1, lseed + 9);
            const coal = K.hash(x, y, lseed + 13);
            bg.d[y * n + x] = coal < 0.18 ? MSET.fl[4] : hv < 0.4 ? MSET.fl[2] : hv < 0.72 ? MSET.fl[1] : basalt[0];
          }
          if (forgeK === 'Anvil Ledge') {
            const ax = cx - lfs * 15;
            rect(bg, ax - 3, baseY - 3, 7, 3, basalt[3]); rect(bg, ax - 2, baseY - 4, 5, 1, MSET.fl[4]);
          }
          const glowIdx = [], glowW = [];
          for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
            if (inMouth(x, y)) continue;
            const dd = Math.hypot((x + 0.5 - cx) / 1.1, (y + 0.5 - (baseY - 4)) * (y > baseY ? 1.5 : 1));
            const w = 1 - dd / 16;
            if (w > 0 && (domeM[y * n + x] || y >= baseY - 1)) { glowIdx.push(y * n + x); glowW.push(Math.ceil(w * 4) / 4); }
          }
          const peelIron = pal('#221e28 #3a3444 #5a5268 #8a8098');
          const sparks = [];
          let lastTap = -9, tapK = 0, phaseOff = 5;
          const inX = cx - lfs * 2.5, inY = baseY - 3.3, outY = baseY + 1.2, offY = n + 6;
          return (t, dt) => {
            for (const tp of g.input.taps()) {
              tapK++;
              if (tp.y * n > baseY - 1) phaseOff += 3.5;
              else { lastTap = t; for (let k = 0; k < 10; k++) sparks.push({ x: chx, y: chTop, vx: (K.hash(tapK, k, lseed) - 0.5) * 16, vy: -12 - K.hash(k, tapK, lseed) * 12, t0: t }); }
            }
            const down = g.input.down && g.input.inside;
            const wind = down ? clamp((g.input.x - 0.5) * 3.5, -1.6, 1.6) : 0;
            const boost = Math.max(0, 1 - (t - lastTap) / 2.5) + (down ? 0.35 : 0);
            const fl = 0.85 + 0.12 * Math.sin(t * 6) + boost * 0.35;
            d.set(bg.d);
            // Pulsing magma cracks
            const pulse = 0.5 + 0.5 * Math.sin(t * 3.2);
            const crCol = mix(MSET.fl[2], MSET.fl[4], clamp(pulse * 0.65 + boost * 0.4, 0, 1));
            for (let k = 0; k < crackIdx.length; k++) d[crackIdx[k]] = crCol;
            for (let k = 0; k < glowIdx.length; k++) d[glowIdx[k]] = mix(d[glowIdx[k]], MSET.key, Math.min(0.78, glowW[k] * 0.48 * fl));
            // Flames inside magma hearth
            for (let k = 0; k < tongues.length; k++) { const q = tongues[k]; q.len = q.L0 * fl + 2.2 * Math.sin(t * q.f + q.ph) + boost * 4; q.sw = Math.sin(t * q.f * 0.7 + q.ph * 2) * 0.8 + wind * 1.4; }
            for (let m = 0; m < mouthI.length; m++) {
              const i = mouthI[m], x = mouthX[m], y = mouthY[m], h = floorY - y, df = mouthDF[m], rr = mouthRR[m];
              const w = clamp(1 - df / 16, 0, 1) * fl;
              let c = insideP[y >= floorY ? Math.min(5, 2 + Math.floor(w * 3.5)) : (y < mTop + 2 ? 1 : Math.min(4, 1 + Math.floor(w * 4)))];
              let I = 0;
              for (let k = 0; k < tongues.length; k++) {
                const q = tongues[k]; if (h < -1 || h > q.len) continue;
                const bend = Math.max(0, h - 4), cxh = q.x + q.sw * h * 0.12 - lfs * bend * bend * 0.15;
                const ww = Math.max(0.6, q.w - h * 0.1 + bend * 0.25);
                const v = 1 - Math.abs(x + 0.5 - cxh) / ww - (h / q.len) * (h / q.len) * 0.52;
                if (v > I) I = v;
              }
              if (rr > 0.55 && y < mSpring - 1) { const v = (0.65 + 0.2 * Math.sin(x * 0.9 + lfs * t * 7)) * fl + boost * 0.3 - (1 - rr) * 0.9; if (v > I) I = v; }
              if (I > 0.08) c = MSET.fl[I > 0.8 ? 5 : I > 0.55 ? 4 : I > 0.34 ? 3 : I > 0.16 ? 2 : 1];
              d[i] = c;
            }
            // Pizza on iron peel
            const lt = ((t + phaseOff) % 18 + 18) % 18;
            const cook = lt > 11.5 ? 1 : clamp((lt - 4) / 7.5, 0, 1);
            let pzx = cx, pzy = outY, sc = 1, peelOn = 1, pk = 0;
            if (lt < 2) { pzy = lerp(offY, outY, ease(lt / 2)); }
            else if (lt < 3.4) { const e = ease((lt - 2) / 1.4); pzx = lerp(cx, inX, e); pzy = lerp(outY, inY, e); sc = lerp(1, 0.86, e); }
            else if (lt < 4.4) { pzx = inX; pzy = inY; sc = 0.86; pk = ease(lt - 3.4); }
            else if (lt < 11.5) { pzx = inX; pzy = inY; sc = 0.86; peelOn = 0; }
            else if (lt < 12.5) { pzx = inX; pzy = inY; sc = 0.86; pk = 1 - ease(lt - 11.5); }
            else if (lt < 14) { const e = ease((lt - 12.5) / 1.5); pzx = lerp(inX, cx, e); pzy = lerp(inY, outY, e); sc = lerp(0.86, 1, e); }
            else if (lt < 16.5) { pzx = cx; pzy = outY; }
            else { pzy = lerp(outY, offY, ease((lt - 16.5) / 1.5)); }
            const prx = 9.5 * sc, pry = 3.5 * sc, inside = pzy < baseY;
            const clip = (x, y) => y >= baseY || inMouth(x, y);
            if (peelOn) {
              K.ell(g, pzx, pzy + pk * 7 + 0.6, prx + 1.4, pry + 1.1, (x, y, nx, ny) => clip(x, y) ? (ny > 0.4 ? peelIron[1] : peelIron[2]) : 0);
              for (let y = Math.round(pzy + pk * 7 + pry + 1); y < n; y++) for (let q = 0; q < 2; q++) { const x = Math.round(pzx - 1 + q); if (clip(x, y)) put(g, x, y, q ? peelIron[1] : peelIron[3]); }
            }
            if (pzy < n + 4) {
              drawPizza(PL, pzx, pzy, prx, pry, cook, tops, blobs, lseed, t, MSET.key, clip);
              K.commit(g, PL, hx('#1c0c10'));
            }
            // Rising volcanic embers
            for (let k = 0; k < 8; k++) {
              const ph = (t * 0.45 + k * 0.13) % 1;
              const ex = Math.round(chx + Math.sin(ph * 5 + k * 2) * 3 + wind * ph * 10), ey = Math.round(chTop - ph * (chTop + 2));
              if (ey >= 0 && ex >= 0 && ex < n) put(g, ex, ey, ph < 0.45 ? MSET.fl[4] : MSET.fl[2]);
            }
            for (let k = sparks.length - 1; k >= 0; k--) {
              const sp = sparks[k], a = t - sp.t0; if (a > 1.5) { sparks.splice(k, 1); continue; }
              put(g, Math.round(sp.x + (sp.vx + wind * 8) * a), Math.round(sp.y + sp.vy * a + 8 * a * a), a < 0.7 ? MSET.fl[5] : MSET.fl[3]);
            }
          };
        }

        // --- LEGENDARY 1: ICE IGLOO (Arctic Aurora Translucent Ice-Block Oven) ---
        if (leg.id === 1) {
          const aurK = wpick(LR, [['Cyan Ribbon', 38], ['Violet Crown', 32], ['Polar Rose', 30]]);
          const fireK = wpick(LR, [['Hearth Gold', 42], ['Frost Flame', 30], ['Rose Ember', 28]]);
          const arcK = wpick(LR, [['Icicle Arch', 38], ['Icebergs', 32], ['Blizzard', 30]]);
          T(g, 'Aurora', aurK); T(g, 'Fire', fireK); T(g, 'Arctic', arcK);

          const ASET = {
            'Cyan Ribbon':  pal('#185a72 #2ca0b4 #58dcd8 #b8fcf4'),
            'Violet Crown': pal('#3c206e #723cb8 #b870f0 #f0ccff'),
            'Polar Rose':   pal('#5e1e48 #a43c78 #e478b0 #ffd0e8'),
          }[aurK];
          const FSET = {
            'Hearth Gold': { fl: FLAME, key: hx('#ffb458'), sub: hx('#ffd888') },
            'Frost Flame': { fl: [hx('#143462'), hx('#2060a8'), hx('#3c9ee4'), hx('#7cd4ff'), hx('#c8f4ff'), hx('#f8feff')], key: hx('#78dcff'), sub: hx('#b8f0ff') },
            'Rose Ember':  { fl: [hx('#4a1228'), hx('#942448'), hx('#d84a68'), hx('#ff848c'), hx('#ffc4b8'), hx('#fff2ec')], key: hx('#ff9494'), sub: hx('#ffd0cc') },
          }[fireK];
          const skyP = pal('#0a1228 #0e1c3a #162a50 #203c68 #2c5080 #3e689a');
          const iceP = pal('#224872 #386e9e #62a0cc #98cce8 #d2eefc #f4fcff');
          const snowP = pal('#6a8cb2 #9ab8d8 #cee0f4 #f2f8ff');

          const bg = { n, d: new Uint32Array(n * n) };
          K.bands(bg, 0, baseY, skyP);
          // Icebergs or frosted pines behind
          if (arcK === 'Icebergs') {
            for (const [bx, bw, bh] of [[7, 9, 15], [43, 10, 17]]) {
              for (let y = baseY - bh; y < baseY; y++) {
                const hw = Math.round(((y - (baseY - bh)) / bh) * bw) + 1;
                for (let x = bx - hw; x <= bx + hw; x++) if (x >= 0 && x < n) bg.d[y * n + x] = x < bx ? iceP[3] : iceP[1];
              }
            }
          } else {
            for (const [px, ph] of [[6, 13], [44, 15], [13, 9], [37, 10]]) {
              for (let y = baseY - ph; y < baseY; y++) {
                const hw = Math.round(((y - (baseY - ph)) / ph) * 4.5);
                for (let x = px - hw; x <= px + hw; x++) if (x >= 0 && x < n) bg.d[y * n + x] = ((y - baseY) % 3 === 0) ? snowP[2] : hx('#1a3048');
              }
            }
          }
          // Translucent ice-block igloo dome
          const domeM = new Uint8Array(n * n);
          for (let y = Math.floor(baseY - ry); y < baseY; y++) for (let x = 0; x < n; x++) {
            const nx = (x + 0.5 - cx) / rx, ny = (y + 0.5 - baseY) / ry;
            if (nx * nx + ny * ny > 1) continue;
            domeM[y * n + x] = 1;
            const lat = (y - 2.5 * (1 - nx * nx)) / 3.4, course = Math.floor(lat);
            const bw = 5.5 / Math.max(0.4, Math.sqrt(Math.max(0, 1 - nx * nx)));
            const blk = Math.floor((x + (course & 1) * 2.8) / bw);
            const joint = lat - course < 0.28 || Math.floor((x - 1 + (course & 1) * 2.8) / bw) !== blk;
            const l = nx * lrim * 0.45 - ny * 0.7;
            let k = l > 0.65 ? 4 : l > 0.3 ? 3 : l > 0 ? 2 : 1;
            if (joint) k = Math.max(0, k - 1);
            if (K.hash(blk, course, lseed) > 0.72) k = Math.min(5, k + 1);
            bg.d[y * n + x] = iceP[k];
          }
          // Snow-capped ice chimney
          for (let y = chTop; y < baseY - ry + 6; y++) for (let x = chx - 3; x <= chx + 3; x++) {
            bg.d[y * n + x] = y < chTop + 2 ? snowP[3] : x < chx ? iceP[3] : iceP[1];
          }
          // Ice arch blocks + icicles
          for (let y = mTop - 3; y < baseY; y++) for (let x = cx - mw - 3; x <= cx + mw + 3; x++) {
            if (inMouth(x, y)) continue;
            const u = (x + 0.5 - cx) / (mw + 2.6), v = y >= mSpring ? 0 : (mSpring - y - 0.5) / (mSpring - mTop + 2.6);
            if (u * u + v * v > 1) continue;
            const seg = Math.floor(Math.atan2(v, u) / Math.PI * 10);
            bg.d[y * n + x] = iceP[(seg & 1) ? 4 : 3];
          }
          // Snowdrift ledge & ice base
          for (let x = 1; x < n - 1; x++) { bg.d[baseY * n + x] = snowP[3]; bg.d[(baseY + 1) * n + x] = snowP[2]; bg.d[(baseY + 2) * n + x] = snowP[1]; bg.d[(baseY + 3) * n + x] = iceP[1]; }
          for (let y = baseY + 4; y < n; y++) for (let x = 3; x < n - 3; x++) {
            const joint = (y - baseY) % 4 === 0 || (x + ((y - baseY) >> 2) * 3) % 7 === 0;
            bg.d[y * n + x] = joint ? iceP[0] : iceP[2];
          }
          const glowIdx = [], glowW = [];
          for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
            if (inMouth(x, y)) continue;
            const dd = Math.hypot((x + 0.5 - cx) / 1.15, (y + 0.5 - (baseY - 6)));
            const w = 1 - dd / 19;
            if (w > 0 && (domeM[y * n + x] || y >= baseY - 1)) { glowIdx.push(y * n + x); glowW.push(Math.ceil(w * 4) / 4); }
          }
          const flakes = Array.from({ length: arcK === 'Blizzard' ? 28 : 14 }, (_, k) => ({ x: LR.range(0, n), y: LR.range(0, n), sp: LR.range(4, 10), ph: LR.range(0, TAU) }));
          const peelW = pal('#4a2a14 #7a4e2a #b07c48 #dca86c');
          const sparks = [];
          let lastTap = -9, tapK = 0, phaseOff = 5;
          const inX = cx - lfs * 2.5, inY = baseY - 3.3, outY = baseY + 1.2, offY = n + 6;

          return (t, dt) => {
            for (const tp of g.input.taps()) {
              tapK++;
              if (tp.y * n > baseY - 1) phaseOff += 3.5;
              else { lastTap = t; for (let k = 0; k < 8; k++) sparks.push({ x: chx, y: chTop - 1, vx: (K.hash(tapK, k, lseed) - 0.5) * 14, vy: -9 - K.hash(k, tapK, lseed) * 9, t0: t }); }
            }
            const down = g.input.down && g.input.inside;
            const wind = down ? clamp((g.input.x - 0.5) * 3.5, -1.6, 1.6) : 0;
            const boost = Math.max(0, 1 - (t - lastTap) / 2.5) + (down ? 0.35 : 0);
            const fl = 0.85 + 0.1 * Math.sin(t * 5.2) + boost * 0.3;
            d.set(bg.d);

            // Animated shimmering Arctic Aurora curtains in sky above igloo
            for (let x = 0; x < n; x++) {
              const bandY = 5 + Math.sin(x * 0.14 + t * 0.9) * 3 + Math.cos(x * 0.08 - t * 0.6) * 2;
              for (let k = 0; k < 6; k++) {
                const y = Math.round(bandY + k);
                if (y >= 0 && y < baseY - 10 && !domeM[y * n + x]) {
                  const ci = k === 5 ? 3 : k >= 3 ? 2 : k >= 1 ? 1 : 0;
                  d[y * n + x] = mix(d[y * n + x], ASET[ci], 0.55 - k * 0.06);
                }
              }
            }
            // Warm subsurface glow shining right through the translucent ice blocks!
            for (let k = 0; k < glowIdx.length; k++) d[glowIdx[k]] = mix(d[glowIdx[k]], FSET.sub, Math.min(0.68, glowW[k] * 0.45 * fl));

            // Flames inside igloo
            for (let k = 0; k < tongues.length; k++) { const q = tongues[k]; q.len = q.L0 * fl + 2 * Math.sin(t * q.f + q.ph) + boost * 3.5; q.sw = Math.sin(t * q.f * 0.7 + q.ph * 2) * 0.7 + wind * 1.4; }
            for (let m = 0; m < mouthI.length; m++) {
              const i = mouthI[m], x = mouthX[m], y = mouthY[m], h = floorY - y, df = mouthDF[m], rr = mouthRR[m];
              const w = clamp(1 - df / 16, 0, 1) * fl;
              let c = FSET.fl[y >= floorY ? Math.min(5, 2 + Math.floor(w * 3)) : (y < mTop + 2 ? 0 : Math.min(3, 1 + Math.floor(w * 3)))];
              let I = 0;
              for (let k = 0; k < tongues.length; k++) {
                const q = tongues[k]; if (h < -1 || h > q.len) continue;
                const bend = Math.max(0, h - 4), cxh = q.x + q.sw * h * 0.12 - lfs * bend * bend * 0.15;
                const ww = Math.max(0.6, q.w - h * 0.1 + bend * 0.25);
                const v = 1 - Math.abs(x + 0.5 - cxh) / ww - (h / q.len) * (h / q.len) * 0.55;
                if (v > I) I = v;
              }
              if (rr > 0.55 && y < mSpring - 1) { const v = (0.6 + 0.2 * Math.sin(x * 0.9 + lfs * t * 7)) * fl - (1 - rr) * 0.9; if (v > I) I = v; }
              if (I > 0.08) c = FSET.fl[I > 0.8 ? 5 : I > 0.55 ? 4 : I > 0.34 ? 3 : I > 0.16 ? 2 : 1];
              d[i] = c;
            }
            // Glistening icicles hanging from top of arch
            for (let k = -4; k <= 4; k += 2) {
              const ix = cx + k, iy = mTop + Math.round((k * k) * 0.14);
              const ilen = arcK === 'Icicle Arch' ? 3 + ((k + 4) & 2) : 2;
              for (let q = 0; q < ilen; q++) put(g, ix, iy + q, q === 0 ? iceP[5] : iceP[4]);
            }
            // Pizza sliding on peel
            const lt = ((t + phaseOff) % 18 + 18) % 18;
            const cook = lt > 11.5 ? 1 : clamp((lt - 4) / 7.5, 0, 1);
            let pzx = cx, pzy = outY, sc = 1, peelOn = 1, pk = 0;
            if (lt < 2) pzy = lerp(offY, outY, ease(lt / 2));
            else if (lt < 3.4) { const e = ease((lt - 2) / 1.4); pzx = lerp(cx, inX, e); pzy = lerp(outY, inY, e); sc = lerp(1, 0.86, e); }
            else if (lt < 4.4) { pzx = inX; pzy = inY; sc = 0.86; pk = ease(lt - 3.4); }
            else if (lt < 11.5) { pzx = inX; pzy = inY; sc = 0.86; peelOn = 0; }
            else if (lt < 12.5) { pzx = inX; pzy = inY; sc = 0.86; pk = 1 - ease(lt - 11.5); }
            else if (lt < 14) { const e = ease((lt - 12.5) / 1.5); pzx = lerp(inX, cx, e); pzy = lerp(inY, outY, e); sc = lerp(0.86, 1, e); }
            else if (lt < 16.5) { pzx = cx; pzy = outY; }
            else pzy = lerp(outY, offY, ease((lt - 16.5) / 1.5));
            const prx = 9.5 * sc, pry = 3.5 * sc, clip = (x, y) => y >= baseY || inMouth(x, y);
            if (peelOn) {
              K.ell(g, pzx, pzy + pk * 7 + 0.6, prx + 1.4, pry + 1.1, (x, y, nx, ny) => clip(x, y) ? (ny > 0.4 ? peelW[1] : peelW[2]) : 0);
              for (let y = Math.round(pzy + pk * 7 + pry + 1); y < n; y++) for (let q = 0; q < 2; q++) { const x = Math.round(pzx - 1 + q); if (clip(x, y)) put(g, x, y, q ? peelW[1] : peelW[3]); }
            }
            if (pzy < n + 4) { drawPizza(PL, pzx, pzy, prx, pry, cook, tops, blobs, lseed, t, FSET.key, clip); K.commit(g, PL, hx('#14243c')); }
            // Falling snow crystals
            for (const f of flakes) {
              const sx = ((f.x + t * (arcK === 'Blizzard' ? 9 : 2.5) + wind * t * 6 + Math.sin(t * 2 + f.ph) * 2) % n + n) % n;
              const sy = (f.y + t * f.sp) % n;
              put(g, Math.round(sx), Math.round(sy), snowP[3]);
            }
            for (let k = sparks.length - 1; k >= 0; k--) {
              const sp = sparks[k], a = t - sp.t0; if (a > 1.4) { sparks.splice(k, 1); continue; }
              put(g, Math.round(sp.x + (sp.vx + wind * 8) * a), Math.round(sp.y + sp.vy * a + 4 * a * a), FSET.fl[5]);
            }
          };
        }

        // --- LEGENDARY 2: MECHA FURNACE (Futuristic Industrial Steel Hangar Gantry & Plasma Core) ---
        const coreK = wpick(LR, [['Plasma Cyan', 38], ['Reactor Orange', 32], ['Ion Magenta', 30]]);
        const armorK = wpick(LR, [['Gunmetal Steel', 38], ['Hazard Yellow', 32], ['White Mech', 30]]);
        const bayK = wpick(LR, [['Gantry Crane', 38], ['Plasma Vents', 32], ['Holo Telemetry', 30]]);
        T(g, 'Core', coreK); T(g, 'Armor', armorK); T(g, 'Bay', bayK);

        const CSET = {
          'Plasma Cyan':    { fl: [hx('#0b2448'), hx('#124e8a'), hx('#1892d4'), hx('#44dcff'), hx('#a8f4ff'), hx('#f4feff')], key: hx('#48dcff'), hud: hx('#44e0ff'), warn: hx('#ffa828'), warnHi: hx('#fff0a4') },
          'Reactor Orange': { fl: [hx('#3c1008'), hx('#88240c'), hx('#dc5414'), hx('#ff9a24'), hx('#ffdc68'), hx('#fffbe4')], key: hx('#ff9c34'), hud: hx('#48dcff'), warn: hx('#ff6a20'), warnHi: hx('#ffe488') },
          'Ion Magenta':    { fl: [hx('#2c0a3e'), hx('#681484'), hx('#b828c4'), hx('#f458e8'), hx('#ffb4fa'), hx('#fff2ff')], key: hx('#f068ec'), hud: hx('#58e8ff'), warn: hx('#ffb028'), warnHi: hx('#fff2a8') },
        }[coreK];
        const ASET = {
          'Gunmetal Steel': { bay: pal('#0a0e18 #121826 #1c2438 #2a344c #3e4a66'), plate: pal('#1a2030 #2c364c #465470 #6c7e9e #a8bad8'), trim: hx('#ffa428') },
          'Hazard Yellow':  { bay: pal('#0c0e16 #161824 #222634 #32384a #485064'), plate: pal('#4a3412 #88621a #cc9424 #f0be38 #ffe47c'), trim: hx('#242838') },
          'White Mech':     { bay: pal('#0a101e #121c30 #1c2a44 #283c5c #3a5276'), plate: pal('#384660 #667896 #9cb0cc #d2e0f0 #f4f8ff'), trim: hx('#ff6e24') },
        }[armorK];
        const steel = pal('#141a28 #283248 #485674 #7e90b2 #cad8ee');
        const ink = hx('#090d16');
        const bg = { n, d: new Uint32Array(n * n) };

        // Industrial sci-fi steel hangar bay walls & heavy vertical girders
        for (let y = 0; y < baseY; y++) for (let x = 0; x < n; x++) {
          const girder = (x >= 2 && x <= 5) || (x >= n - 6 && x <= n - 3);
          const rib = (y % 6 === 0) || (x % 12 === 0);
          const truss = girder && (((x + y) % 4 === 0) || ((x - y + 60) % 4 === 0));
          let c = y < 10 ? ASET.bay[0] : y < 22 ? ASET.bay[1] : ASET.bay[2];
          if (rib) c = ASET.bay[3];
          if (girder) c = truss ? steel[2] : steel[0];
          bg.d[y * n + x] = c;
        }
        // Overhead gantry rail beam
        for (let x = 0; x < n; x++) {
          bg.d[2 * n + x] = steel[2];
          bg.d[3 * n + x] = (x % 4 === 0) ? ASET.trim : steel[1];
          bg.d[4 * n + x] = steel[0];
        }
        // Flanking telemetry HUD screens in upper bay corners
        for (const [sx0, sy0] of [[6, 6], [n - 15, 6]]) {
          rect(bg, sx0, sy0, 9, 7, ink);
          for (let x = sx0; x < sx0 + 9; x++) { bg.d[sy0 * n + x] = steel[2]; bg.d[(sy0 + 6) * n + x] = steel[1]; }
          for (let y = sy0; y < sy0 + 7; y++) { bg.d[y * n + sx0] = steel[2]; bg.d[y * n + sx0 + 8] = steel[1]; }
        }

        // Armored Mecha Reactor Dome (beveled sci-fi steel plates + plasma cooling vents)
        const domeM = new Uint8Array(n * n);
        const ventIdx = [];
        for (let y = Math.floor(baseY - ry); y < baseY; y++) for (let x = 0; x < n; x++) {
          const nx = (x + 0.5 - cx) / rx, ny = (y + 0.5 - baseY) / ry;
          // Slightly chamfered armored reactor silhouette
          if (Math.pow(Math.abs(nx), 2.35) + Math.pow(Math.abs(ny), 2.1) > 1) continue;
          domeM[y * n + x] = 1;
          const seamY = (y === baseY - 17 || y === baseY - 10);
          const seamX = (Math.abs(x - (cx - 10)) === 0 || Math.abs(x - (cx + 10)) === 0) && y < baseY - 8;
          const l = nx * lrim * 0.48 - ny * 0.72;
          let k = l > 0.6 ? 4 : l > 0.28 ? 3 : l > -0.05 ? 2 : 1;
          if (seamY || seamX) { bg.d[y * n + x] = ASET.plate[0]; continue; }
          // Specular top bevel right below panel seams
          if (y === baseY - 16 || y === baseY - 9) k = Math.min(4, k + 1);
          // Side glowing plasma exhaust radiator vents
          const inVent = Math.abs(Math.abs(x - cx) - 14) <= 2 && y >= baseY - 15 && y <= baseY - 6 && ((y & 1) === 0);
          if (inVent) { bg.d[y * n + x] = CSET.fl[3]; ventIdx.push(y * n + x); continue; }
          // Armor accent stripe
          if (y === baseY - 19 && Math.abs(nx) < 0.7) { bg.d[y * n + x] = ASET.trim; continue; }
          bg.d[y * n + x] = ASET.plate[k];
        }
        // Armored plasma exhaust stack + cooling fins
        for (let y = chTop; y < baseY - ry + 6; y++) for (let x = chx - 3; x <= chx + 3; x++) {
          const fin = (y - chTop) % 2 === 0;
          bg.d[y * n + x] = y === chTop ? CSET.fl[4] : fin ? steel[3] : (x < chx ? steel[2] : steel[0]);
        }
        // Heavy hydraulic blast-arch frame around mouth
        for (let y = mTop - 3; y < baseY; y++) for (let x = cx - mw - 3; x <= cx + mw + 3; x++) {
          if (inMouth(x, y)) continue;
          const u = (x + 0.5 - cx) / (mw + 2.8), v = y >= mSpring ? 0 : (mSpring - y - 0.5) / (mSpring - mTop + 2.8);
          if (u * u + v * v > 1) continue;
          const rivet = (y >= mSpring && ((y - mSpring) % 3 === 1));
          const stripe = (y < mSpring && (((x + y) >> 1) & 1) && u * u + v * v > 0.72);
          bg.d[y * n + x] = stripe ? CSET.warn : rivet ? steel[4] : steel[u < 0 ? 3 : 1];
        }
        // Industrial steel deck ledge with crisp black/amber hazard chevron strip + sub-deck plasma conduits
        for (let x = 1; x < n - 1; x++) {
          bg.d[baseY * n + x] = steel[4];
          const haz = ((x >> 1) & 1);
          bg.d[(baseY + 1) * n + x] = haz ? CSET.warn : ink;
          bg.d[(baseY + 2) * n + x] = ((x + 1) >> 1) & 1 ? CSET.warn : ink;
          bg.d[(baseY + 3) * n + x] = steel[0];
        }
        for (let y = baseY + 4; y < n; y++) for (let x = 2; x < n - 2; x++) {
          const pipe = (y === baseY + 6 || y === baseY + 10) && x > 6 && x < n - 7;
          const strut = (x === 6 || x === 7 || x === n - 8 || x === n - 7);
          const grate = (x > 12 && x < n - 13 && y > baseY + 4 && ((x & 1) === 0));
          bg.d[y * n + x] = strut ? steel[2] : pipe ? CSET.fl[2] : grate ? ASET.bay[0] : ASET.bay[2];
        }

        const glowIdx = [], glowW = [];
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          if (inMouth(x, y)) continue;
          const dd = Math.hypot((x + 0.5 - cx) / 1.15, (y + 0.5 - (baseY - 4)));
          const w = 1 - dd / 18;
          if (w > 0 && (domeM[y * n + x] || y >= baseY - 1)) { glowIdx.push(y * n + x); glowW.push(Math.ceil(w * 4) / 4); }
        }
        const sparks = [];
        let lastTap = -9, tapK = 0, phaseOff = 5;
        const inX = cx - lfs * 2.5, inY = baseY - 3.3, outY = baseY + 1.2, offY = n + 6;
        const beaconPos = [[cx - 12, baseY - 2], [cx + 12, baseY - 2], [7, 17], [n - 8, 17]];

        return (t, dt) => {
          for (const tp of g.input.taps()) {
            tapK++;
            if (tp.y * n >= baseY - 1) phaseOff += 3.5;
            else {
              lastTap = t;
              for (let k = 0; k < 12; k++) {
                sparks.push({ x: chx, y: chTop, vx: (K.hash(tapK, k, lseed) - 0.5) * 20, vy: -10 - K.hash(k, tapK, lseed) * 12, t0: t });
              }
            }
          }
          const down = g.input.down && g.input.inside;
          const wind = down ? clamp((g.input.x - 0.5) * 3.5, -1.6, 1.6) : 0;
          const boost = Math.max(0, 1 - (t - lastTap) / 2.2) + (down ? 0.4 : 0);
          const fl = 0.86 + 0.12 * Math.sin(t * 7.5) + boost * 0.35;
          d.set(bg.d);

          // Live telemetry HUD waveforms & bars in upper bay screens
          for (let q = 0; q < 7; q++) {
            const h1 = 1 + Math.round((0.5 + 0.5 * Math.sin(t * 4 + q * 1.1 + boost * 3)) * 3.5);
            for (let r = 0; r < h1; r++) put(g, 7 + q, 11 - r, r >= 3 ? CSET.warn : CSET.hud);
            const wy = 9 + Math.round(Math.sin(t * 5 + q * 0.9) * 1.5);
            put(g, n - 14 + q, wy, CSET.fl[4]);
          }
          // Moving overhead gantry crane trolley (follows drag horizontally!)
          const craneX = down ? clamp(Math.round(g.input.x * n), 9, n - 10) : Math.round(25 + Math.sin(t * 0.65) * 13);
          if (bayK === 'Gantry Crane') {
            rect(g, craneX - 3, 1, 7, 4, steel[3]);
            rect(g, craneX - 2, 2, 5, 2, CSET.warn);
            for (let y = 5; y <= 8; y++) put(g, craneX, y, steel[2]);
            put(g, craneX - 1, 8, steel[4]); put(g, craneX + 1, 8, steel[4]);
          } else if (bayK === 'Holo Telemetry') {
            // Animated holographic scan reticle flanking the blast arch
            const scanY = Math.round(mTop + ((t * 9) % (baseY - mTop - 2)));
            put(g, cx - 13, scanY, CSET.hud); put(g, cx - 14, scanY, CSET.hud);
            put(g, cx + 13, scanY, CSET.hud); put(g, cx + 14, scanY, CSET.hud);
          }

          // Pulsing side plasma radiator vents + spilled plasma core glow
          const ventC = (Math.sin(t * 6) > 0 || boost > 0.2) ? CSET.fl[4] : CSET.fl[2];
          for (let k = 0; k < ventIdx.length; k++) d[ventIdx[k]] = ventC;
          for (let k = 0; k < glowIdx.length; k++) d[glowIdx[k]] = mix(d[glowIdx[k]], CSET.key, Math.min(0.72, glowW[k] * 0.44 * fl));

          // Pulsing amber warning beacons flanking the blast arch & gantry pillars
          const bOn = ((Math.floor(t * (boost > 0.2 ? 7 : 3)) & 1) === 0);
          for (let bi = 0; bi < beaconPos.length; bi++) {
            const [bx, by] = beaconPos[bi];
            const lit = ((bi & 1) === 0) ? bOn : !bOn;
            rect(g, bx - 1, by, 3, 2, steel[1]);
            put(g, bx, by - 1, lit ? CSET.warnHi : CSET.warn);
            if (lit) {
              put(g, bx - 1, by - 1, CSET.warn); put(g, bx + 1, by - 1, CSET.warn); put(g, bx, by - 2, CSET.warn);
            }
          }

          // High-energy plasma reactor flames inside the armored mouth
          for (let k = 0; k < tongues.length; k++) { const q = tongues[k]; q.len = q.L0 * fl + 2.4 * Math.sin(t * q.f * 1.4 + q.ph) + boost * 4.5; q.sw = Math.sin(t * q.f + q.ph * 2) * 0.8 + wind * 1.6; }
          for (let m = 0; m < mouthI.length; m++) {
            const i = mouthI[m], x = mouthX[m], y = mouthY[m], h = floorY - y, df = mouthDF[m], rr = mouthRR[m];
            const w = clamp(1 - df / 16, 0, 1) * fl;
            let c = CSET.fl[y >= floorY ? Math.min(5, 2 + Math.floor(w * 3.5)) : (y < mTop + 2 ? 0 : Math.min(3, 1 + Math.floor(w * 3.5)))];
            let I = 0;
            for (let k = 0; k < tongues.length; k++) {
              const q = tongues[k]; if (h < -1 || h > q.len) continue;
              const bend = Math.max(0, h - 4), cxh = q.x + q.sw * h * 0.14 - lfs * bend * bend * 0.15;
              const ww = Math.max(0.6, q.w - h * 0.1 + bend * 0.25);
              const v = 1 - Math.abs(x + 0.5 - cxh) / ww - (h / q.len) * (h / q.len) * 0.48;
              if (v > I) I = v;
            }
            if (rr > 0.55 && y < mSpring - 1) { const v = (0.68 + 0.2 * Math.sin(x * 1.1 + lfs * t * 9)) * fl + boost * 0.25 - (1 - rr) * 0.9; if (v > I) I = v; }
            if (I > 0.08) c = CSET.fl[I > 0.78 ? 5 : I > 0.54 ? 4 : I > 0.34 ? 3 : I > 0.16 ? 2 : 1];
            d[i] = c;
          }

          // Pizza on articulated robotic titanium loader peel
          const lt = ((t + phaseOff) % 18 + 18) % 18;
          const cook = lt > 11.5 ? 1 : clamp((lt - 4) / 7.5, 0, 1);
          let pzx = cx, pzy = outY, sc = 1, peelOn = 1, pk = 0;
          if (lt < 2) pzy = lerp(offY, outY, ease(lt / 2));
          else if (lt < 3.4) { const e = ease((lt - 2) / 1.4); pzx = lerp(cx, inX, e); pzy = lerp(outY, inY, e); sc = lerp(1, 0.86, e); }
          else if (lt < 4.4) { pzx = inX; pzy = inY; sc = 0.86; pk = ease(lt - 3.4); }
          else if (lt < 11.5) { pzx = inX; pzy = inY; sc = 0.86; peelOn = 0; }
          else if (lt < 12.5) { pzx = inX; pzy = inY; sc = 0.86; pk = 1 - ease(lt - 11.5); }
          else if (lt < 14) { const e = ease((lt - 12.5) / 1.5); pzx = lerp(inX, cx, e); pzy = lerp(inY, outY, e); sc = lerp(0.86, 1, e); }
          else if (lt < 16.5) { pzx = cx; pzy = outY; }
          else pzy = lerp(outY, offY, ease((lt - 16.5) / 1.5));
          const prx = 9.5 * sc, pry = 3.5 * sc, clip = (x, y) => y >= baseY || inMouth(x, y);
          if (peelOn) {
            K.ell(g, pzx, pzy + pk * 7 + 0.6, prx + 1.5, pry + 1.2, (x, y, nx, ny) => clip(x, y) ? (nx * nx + ny * ny > 0.78 ? CSET.hud : ny > 0.35 ? steel[1] : steel[3]) : 0);
            for (let y = Math.round(pzy + pk * 7 + pry + 1); y < n; y++) for (let q = -1; q <= 1; q++) {
              const x = Math.round(pzx + q);
              if (clip(x, y)) put(g, x, y, q === 0 ? ((y & 1) ? CSET.warn : steel[1]) : steel[3]);
            }
          }
          if (pzy < n + 4) { drawPizza(PL, pzx, pzy, prx, pry, cook, tops, blobs, lseed, t, CSET.key, clip); K.commit(g, PL, ink); }

          // Venting plasma exhaust plume + side vent steam jets
          for (let k = 0; k < 8; k++) {
            const ph = (t * 0.55 + k * 0.13) % 1;
            const ex = Math.round(chx + Math.sin(ph * 5 + k) * 2.5 + wind * ph * 10), ey = Math.round(chTop - ph * (chTop + 2));
            if (ey >= 0 && ex >= 0 && ex < n) put(g, ex, ey, ph < 0.45 ? CSET.fl[5] : CSET.fl[3]);
          }
          if (bayK === 'Plasma Vents') {
            for (let k = 0; k < 4; k++) {
              const ph = (t * 0.9 + k * 0.25) % 1;
              const sideV = (k & 1) ? 1 : -1;
              const vx = Math.round(cx + sideV * (16 + ph * 8)), vy = Math.round(baseY - 12 - ph * 5);
              if (vx >= 1 && vx < n - 1 && vy >= 5) put(g, vx, vy, ph < 0.4 ? CSET.fl[4] : CSET.hud);
            }
          }
          // Tap plasma purge sparks
          for (let k = sparks.length - 1; k >= 0; k--) {
            const sp = sparks[k], a = t - sp.t0; if (a > 1.3) { sparks.splice(k, 1); continue; }
            put(g, Math.round(sp.x + (sp.vx + wind * 8) * a), Math.round(sp.y + sp.vy * a + 9 * a * a), a < 0.6 ? CSET.fl[5] : CSET.warnHi);
          }
        };
      }

      // ---- STANDARD PIZZA OVEN ----
      const rf = rareOf(g, 'Pizza Oven', 'Copper Weathervane', 'Ember Gecko');
      T(g, 'Hour', hourK);
      T(g, 'Dome', domeK);
      T(g, 'Pizza', pizK);
      T(g, 'Garden', garden);
      T(g, 'Ledge', prop);
      T(g, 'Rare Find', rf.label);

      const H = OHOURS[hourK], amb = H.amb, ink = hx('#1a0c0e'), key = hx('#ffb45a');
      const DM = litRamp(DOMES[domeK], H.rim, amb, 0.1, 0.25);
      const cx = 25 + cxOff, baseY = 37, rx = big ? 22 : 19.5, ry = big ? 26 : 23;
      const mw = big ? 10.5 : 9.5, mSpring = 29, mTop = mSpring - (big ? 8 : 7);
      const inMouth = (x, y) => { if (y > baseY - 1 || y < mTop) return false; const u = (x + 0.5 - cx) / mw; if (Math.abs(u) > 1) return false; if (y >= mSpring) return true; const v = (mSpring - y - 0.5) / (mSpring - mTop); return u * u + v * v <= 1; };

      const bg = { n, d: new Uint32Array(n * n) };
      K.bands(bg, 0, baseY, H.sky);
      const stars = [];
      if (H.stars) {
        for (let k = 0; k < 16; k++) stars.push({ x: R.int(1, n - 2), y: R.int(1, 22), ph: R.range(0, TAU), big: R.bool(0.25) });
        const moonX = rimSide < 0 ? 7 : 42;
        K.ell(bg, moonX, 6, 3, 3, () => hx('#fff4cc'));
        K.ell(bg, moonX + 1.4, 5.4, 2.6, 2.6, () => H.sky[1]);
      }

      // Garden background silhouettes (4 distinct structural scenes)
      const bulbs = [];
      if (garden === 'Cypress') {
        for (const [tx, tr] of [[cx - 22, 7], [cx + 21, 8], [cx - 14, 5], [cx + 15, 6]]) {
          K.ell(bg, tx, baseY - tr * 1.4, tr * 0.65, tr * 1.5, (x, y, nx, ny) => nx * rimSide < -0.45 ? H.tree[2] : (K.hash(x >> 1, y >> 1, seed) < 0.3 ? H.tree[0] : H.tree[1]));
        }
      } else if (garden === 'Courtyard') {
        for (let y = baseY - 12; y < baseY; y++) for (let x = 0; x < n; x++) bg.d[y * n + x] = (y - baseY) % 3 === 0 || ((x + (((y - baseY) / 3) & 1) * 3) % 6 === 0) ? H.tree[0] : y === baseY - 12 ? H.tree[2] : H.tree[1];
        // Warm glowing courtyard lantern on wall
        const lx = rimSide < 0 ? 4 : 44;
        rect(bg, lx, baseY - 16, 3, 4, hx('#ffcf68')); put(bg, lx + 1, baseY - 15, hx('#fff6c8'));
      } else if (garden === 'Vineyard') {
        for (let x = 0; x < n; x++) {
          const hy = Math.round(baseY - 7 - Math.sin(x * 0.12 + seed) * 3);
          for (let y = hy; y < baseY; y++) bg.d[y * n + x] = y === hy ? H.tree[2] : ((x + y) % 5 === 0 ? H.tree[0] : H.tree[1]);
        }
      } else {
        // Pergola beam + festoon string lights
        for (let x = 0; x < n; x++) { bg.d[2 * n + x] = H.tree[0]; bg.d[3 * n + x] = H.tree[1]; }
        for (let x = 0; x < n; x++) {
          const y = Math.round(5 + Math.cosh((x - 25) / 18) * 2);
          bg.d[y * n + x] = H.tree[0];
          if (x % 5 === 2) bulbs.push({ x, y: y + 1, k: x });
        }
      }

      // Oven dome
      const domeM = new Uint8Array(n * n);
      for (let y = Math.floor(baseY - ry); y < baseY; y++) for (let x = 0; x < n; x++) {
        const nx = (x + 0.5 - cx) / rx, ny = (y + 0.5 - baseY) / ry;
        if (nx * nx + ny * ny > 1) continue;
        domeM[y * n + x] = 1;
        const l = nx * rimSide * 0.55 - ny * 0.75 + Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)) * 0.2;
        let k = l > 0.75 ? 3 : l > 0.42 ? 2 : l > 0.1 ? 1 : 0;
        if (nx * nx + ny * ny > 0.86 && nx * rimSide > 0.25) k = Math.min(4, k + 1);
        // Snowcap on dome during Snowfall!
        if (H.snow && ny < -0.68 + Math.sin(nx * 5) * 0.06) {
          bg.d[y * n + x] = ny < -0.82 ? hx('#f2f8ff') : hx('#c8dcf0');
          continue;
        }
        const lat = (y - 3 * (1 - nx * nx)) / 3, course = Math.floor(lat);
        const bw = 5 / Math.max(0.45, Math.sqrt(Math.max(0, 1 - nx * nx)));
        if (domeK === 'Brick') {
          const brick = Math.floor((x + (course & 1) * 2.5) / bw);
          const joint = lat - course < 0.30 || (Math.abs(nx) < 0.82 && Math.floor((x - 1 + (course & 1) * 2.5) / bw) !== brick);
          const hv = K.hash(brick, course, seed);
          if (joint) k = Math.max(0, k - 1); else if (hv < 0.22) k = Math.max(0, k - 1); else if (hv > 0.86) k = Math.min(4, k + 1);
          bg.d[y * n + x] = joint ? mix(DM[k], hx('#b8a090'), 0.25) : DM[k];
        } else if (domeK === 'Stone') {
          const c2 = Math.floor(lat / 1.4), st = Math.floor((x + (c2 & 1) * 3) / (bw * 1.2));
          const joint = (lat / 1.4) - c2 < 0.22 || (Math.abs(nx) < 0.84 && Math.floor((x - 1 + (c2 & 1) * 3) / (bw * 1.2)) !== st);
          const hv = K.hash(st, c2, seed);
          bg.d[y * n + x] = joint ? DM[Math.max(0, k - 1)] : DM[hv < 0.3 ? Math.max(0, k - 1) : k];
        } else if (domeK === 'Mosaic') {
          const tile = (((x >> 1) + (y >> 1)) & 1);
          const band = (course % 3 === 0);
          bg.d[y * n + x] = band ? DM[tile ? 3 : 4] : DM[tile ? Math.min(2, k) : Math.max(0, k - 1)];
        } else {
          if (K.hash(x, y, seed) < 0.05 && k > 0) k--;
          bg.d[y * n + x] = DM[k];
        }
      }

      // Chimney
      const chx = cx + chOff, chTop = Math.round(baseY - ry - 4);
      for (let y = chTop; y < baseY - ry + 7; y++) for (let x = chx - 3; x <= chx + 3; x++) {
        const k = x === chx - 3 * -rimSide ? 3 : x === chx + 3 * -rimSide ? 0 : 1;
        bg.d[y * n + x] = y < chTop + 2 ? (H.snow ? hx('#f2f8ff') : (y === chTop ? DM[4] : DM[2])) : ((y - chTop) % 3 === 0 ? DM[0] : DM[k]);
      }
      for (let x = chx - 4; x <= chx + 4; x++) { bg.d[chTop * n + x] = H.snow ? hx('#f4faff') : DM[3]; bg.d[(chTop + 1) * n + x] = DM[1]; }

      // Arch voussoirs
      const VS = litRamp(domeK === 'Clay' || domeK === 'Mosaic' ? DOMES.Brick : domeK === 'Brick' ? pal('#4a1e12 #7a3420 #a8543a #cc7a52 #eaa47a') : DOMES.Stone, H.rim, amb);
      for (let y = mTop - 3; y < baseY; y++) for (let x = cx - mw - 3; x <= cx + mw + 3; x++) {
        if (inMouth(x, y)) continue;
        const u = (x + 0.5 - cx) / (mw + 2.5), v = y >= mSpring ? 0 : (mSpring - y - 0.5) / (mSpring - mTop + 2.5);
        if (u * u + v * v > 1) continue;
        const seg = Math.floor(Math.atan2(v, u) / Math.PI * 11);
        bg.d[y * n + x] = y >= mSpring && ((y - mSpring) % 3 === 2) ? VS[0] : VS[(seg & 1) ? 2 : 3];
      }

      // Stone ledge, plinth & wood store
      const LG = litRamp(pal('#2e2a30 #4e4850 #7a7070 #a49a92 #d2c6b6'), key, amb);
      for (let x = 2; x < n - 2; x++) { bg.d[baseY * n + x] = H.snow ? hx('#dceaf8') : LG[3]; bg.d[(baseY + 1) * n + x] = LG[2]; bg.d[(baseY + 2) * n + x] = LG[1]; bg.d[(baseY + 3) * n + x] = LG[0]; }
      for (let y = baseY + 4; y < n; y++) for (let x = 4; x < n - 4; x++) {
        const row = Math.floor((y - baseY - 4) / 3), joint = (y - baseY - 4) % 3 === 2 || (x + (row & 1) * 4) % 8 === 0;
        bg.d[y * n + x] = joint || x === 4 || x === n - 5 ? DM[0] : DM[1];
      }
      const nx0 = cx - 11, nx1 = cx + 11, logs = pal('#1e100c #3a2216 #5a3a24 #7e5a3a');
      for (let y = baseY + 5; y < n; y++) for (let x = nx0; x <= nx1; x++) bg.d[y * n + x] = hx('#140a0c');
      for (let row = 0; row < 3; row++) for (let k = 0; k < 6; k++) {
        const lx = nx0 + 2 + k * 3.7 + (row & 1) * 1.8, ly = n - 2.5 - row * 3.6;
        if (lx > nx1 - 1.5) continue;
        K.ell(bg, lx, ly, 1.9, 1.7, (x, y, ex, ey) => ex * ex + ey * ey < 0.25 ? logs[2] : ey < -0.2 ? logs[3] : logs[1]);
      }

      // Ledge prop
      const ppx = cx + ps * (mw + 7), PLy = K.layer(n);
      if (prop === 'Basil Pot') {
        const pot = litRamp(pal('#4a1e10 #7a3a1e #b0603a #d88a5a #f0b48a'), key, amb);
        for (let y = baseY - 4; y < baseY; y++) for (let x = ppx - 3 + (y > baseY - 3 ? 1 : 0); x <= ppx + 3 - (y > baseY - 3 ? 1 : 0); x++) put(PLy, x, y, y === baseY - 4 ? pot[3] : (x - ppx) * ps < -1 ? pot[3] : pot[2]);
        const lf = litRamp(pal('#163a1e #24602a #3c8a34 #62b040 #a0d870'), key, amb);
        K.ell(PLy, ppx, baseY - 7, 4.6, 3.6, (x, y, nx, ny) => { const hv = K.hash(x, y, seed + 4); return hv < 0.2 ? lf[1] : nx * -ps + ny * 0.5 < -0.35 ? lf[3] : hv > 0.8 ? lf[3] : lf[2]; });
      } else if (prop === 'Split Logs') {
        const wood = litRamp(pal('#3a2214 #6a4426 #9a6a40 #c89a64 #ecc894'), key, amb);
        for (const [ox2, oy2] of [[-2.5, 0], [2.5, 0], [0, -4]]) K.ell(PLy, ppx + ox2, baseY - 2.5 + oy2, 2.5, 2.3, (x, y, ex, ey) => { const r = ex * ex + ey * ey; return r > 0.7 ? wood[1] : r < 0.15 ? wood[2] : wood[3]; });
      } else if (prop === 'Wine & Oil') {
        const gl = litRamp(pal('#1e2e12 #34501c #567a2a #86a840 #c8de80'), key, amb);
        K.lathe(PLy, ppx, baseY - 11, baseY, v => v < 0.3 ? 1.2 : v < 0.45 ? 1.2 + (v - 0.3) * 14 : 3.2, gl, -ps * 0.6);
        rect(PLy, ppx - 1, baseY - 13, 2, 2, hx('#b08a5a'));
        for (let y = baseY - 6; y < baseY - 2; y++) for (let x = ppx - 2; x <= ppx + 1; x++) put(PLy, x, y, y === baseY - 6 ? hx('#fff4dc') : hx('#eadcc0'));
      } else {
        // Flour & rising dough ball on wooden tray
        rect(PLy, ppx - 4, baseY - 2, 9, 2, hx('#7a4e2a'));
        K.ell(PLy, ppx, baseY - 4, 3.6, 2.6, (x, y, nx, ny) => ny < -0.2 ? hx('#fffaf0') : hx('#e6dac0'));
      }
      K.commit(bg, PLy, ink);

      // Precomputed glow + mouth lookup arrays for < 0.5 ms frame time
      const glowIdx = [], glowW = [];
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        if (inMouth(x, y)) continue;
        const dd = Math.hypot((x + 0.5 - cx) / 1.1, (y + 0.5 - (baseY - 4)) * (y > baseY ? 1.6 : 1));
        const w = 1 - dd / (y >= baseY ? 15 : 16);
        if (w > 0 && (domeM[y * n + x] || y >= baseY - 1)) { glowIdx.push(y * n + x); glowW.push(Math.ceil(w * 4) / 4 * (y === baseY ? 1.2 : y > baseY + 3 ? 0.45 : 1)); }
      }
      const fireX = cx + fs * (mw - 3.5), floorY = baseY - 5;
      const INSIDE = pal('#2a0c0a #4e1a10 #7a2c14 #a8441a #cc6424 #e88a34');
      const tongues = Array.from({ length: 4 }, (_, k) => ({ x: fireX + (k - 1.5) * 1.6, L0: 8 + R.range(0, 4) + (k === 1 || k === 2 ? 2 : 0), w: 1.9 + R.range(0, 0.8), f: R.range(2.2, 4.2), ph: R.range(0, TAU), len: 10, sw: 0 }));
      const mouthX = [], mouthY = [], mouthI = [], mouthDF = [], mouthRR = [];
      for (let y = mTop; y < baseY; y++) for (let x = cx - 12; x <= cx + 12; x++) {
        if (!inMouth(x, y)) continue;
        mouthX.push(x); mouthY.push(y); mouthI.push(y * n + x);
        mouthDF.push(Math.hypot((x + 0.5 - fireX) * 0.7, (y + 0.5 - floorY) * 1.2));
        const ru = (x + 0.5 - cx) / mw, rv = y >= mSpring ? 0 : (mSpring - y - 0.5) / (mSpring - mTop);
        mouthRR.push(ru * ru + rv * rv);
      }

      const { blobs, tops } = makeToppings(R, pizK);
      const peelW = pal('#3a2010 #6e4424 #a2703e #c8965a'), PL = K.layer(n);
      const inX = cx - fs * 2.8, inY = baseY - 3.3, outY = baseY + 1.2, offY = n + 6;
      const CYC = 19, sparks = [], smoke = [0, 1, 2].map(k => ({ ph: k / 3, sw: R.range(0, TAU) }));
      const weatherPts = Array.from({ length: 16 }, () => ({ x: R.range(0, n), y: R.range(0, baseY), ph: R.range(0, TAU), sp: R.range(4, 9) }));
      let lastTap = -9, tapK = 0, phaseOff = 5;

      return (t, dt) => {
        for (const tp of g.input.taps()) {
          tapK++;
          if (tp.y * n >= baseY - 1) {
            phaseOff += 4.2;
          } else {
            lastTap = t;
            for (let k = 0; k < 8; k++) sparks.push({ x: chx, y: chTop - 1, vx: (K.hash(tapK, k, seed) - 0.5) * 14, vy: -10 - K.hash(k, tapK, seed) * 10, t0: t });
            for (let k = 0; k < 4; k++) sparks.push({ x: fireX, y: floorY - 2, vx: -fs * (4 + K.hash(k, tapK + 3, seed) * 8), vy: -6 - K.hash(tapK, k + 7, seed) * 6, t0: t });
          }
        }
        const down = g.input.down && g.input.inside;
        const wind = down ? clamp((g.input.x - 0.5) * 3.5, -1.6, 1.6) : 0;
        const boost = Math.max(0, 1 - (t - lastTap) / 2.5) + (down ? 0.35 : 0);
        const fl = 0.82 + 0.1 * Math.sin(t * 5.1) + 0.06 * Math.sin(t * 13.7 + 1) + boost * 0.3;
        d.set(bg.d);

        for (const s of stars) if (Math.sin(t * 1.3 + s.ph) > -0.6) {
          put(g, s.x, s.y, hx('#e8ecff'));
          if (s.big && Math.sin(t * 1.3 + s.ph) > 0.4) { put(g, s.x + 1, s.y, hx('#8a96c8')); put(g, s.x - 1, s.y, hx('#8a96c8')); }
        }
        for (const b of bulbs) {
          const on = 0.75 + 0.25 * Math.sin(t * 2 + b.k);
          put(g, b.x, b.y, mix(hx('#c88a3a'), hx('#fff0b0'), on));
          put(g, b.x, b.y + 1, mix(d[(b.y + 1) * n + b.x], hx('#ffd27a'), 0.35));
        }
        for (let k = 0; k < glowIdx.length; k++) { const i = glowIdx[k]; d[i] = mix(d[i], key, Math.min(0.75, glowW[k] * 0.45 * fl)); }

        // Oven interior flames
        for (let k = 0; k < tongues.length; k++) { const q = tongues[k]; q.len = q.L0 * fl + 2.2 * Math.sin(t * q.f + q.ph) + boost * 4; q.sw = Math.sin(t * q.f * 0.7 + q.ph * 2) * 0.8 + wind * 1.5; }
        for (let m = 0; m < mouthI.length; m++) {
          const i = mouthI[m], x = mouthX[m], y = mouthY[m], h = floorY - y, df = mouthDF[m], rr = mouthRR[m];
          const w = clamp(1 - df / 16, 0, 1) * fl;
          let c = INSIDE[y >= floorY ? Math.min(5, 2 + Math.floor(w * 3.5) + (y > floorY + 1 ? 1 : 0)) : (y < mTop + 2 ? 1 : Math.min(4, 1 + Math.floor(w * 4)))];
          let I = 0;
          for (let k = 0; k < tongues.length; k++) {
            const q = tongues[k]; if (h < -1 || h > q.len) continue;
            const bend = Math.max(0, h - 4), cxh = q.x + q.sw * h * 0.12 - fs * bend * bend * 0.16;
            const ww = Math.max(0.6, q.w - h * 0.1 + bend * 0.25);
            const v = 1 - Math.abs(x + 0.5 - cxh) / ww - (h / q.len) * (h / q.len) * 0.55;
            if (v > I) I = v;
          }
          if (rr > 0.55 && y < mSpring - 1) {
            const along = 1 - Math.abs(x + 0.5 - fireX) / (mw * 2.2), rip = 0.18 * Math.sin(x * 0.9 + fs * t * 7) + 0.1 * Math.sin(x * 1.7 - t * 4);
            const v = (along * 0.7 + rip) * fl + boost * 0.3 - (1 - rr) * 0.9 - 0.08;
            if (v > I) I = v;
          }
          if (I > 0.08) c = FLAME[I > 0.82 ? 5 : I > 0.58 ? 4 : I > 0.36 ? 3 : I > 0.18 ? 2 : 1];
          d[i] = c;
        }
        // Glowing logs inside hearth
        for (const [ox2, oy2, w2] of [[-3, 0, 6], [0, -1, 5], [-1, -2, 4]]) for (let q = 0; q < w2; q++) {
          const x = Math.round(fireX + ox2 * fs + q * fs * 0.9), y = Math.round(floorY + oy2);
          if (x >= 0 && x < n && y >= 0) d[y * n + x] = oy2 === -2 || (q + (t * 3 | 0)) % 4 === 0 ? hx('#ff9a30') : hx('#3a1a10');
        }

        // Pizza round-trip
        const lt = ((t + phaseOff) % CYC + CYC) % CYC;
        const cook = lt > 12 ? 1 : clamp((lt - 4.2) / 7.8, 0, 1);
        let pzx = cx, pzy = outY, sc = 1, peelOn = 1, pk = 0;
        if (lt < 2) pzy = lerp(offY, outY, ease(lt / 2));
        else if (lt < 3.4) { const e = ease((lt - 2) / 1.4); pzx = lerp(cx, inX, e); pzy = lerp(outY, inY, e); sc = lerp(1, 0.88, e); }
        else if (lt < 4.4) { pzx = inX; pzy = inY; sc = 0.88; pk = ease(lt - 3.4); }
        else if (lt < 12) { pzx = inX; pzy = inY; sc = 0.88; peelOn = 0; }
        else if (lt < 13) { pzx = inX; pzy = inY; sc = 0.88; pk = 1 - ease(lt - 12); }
        else if (lt < 14.6) { const e = ease((lt - 13) / 1.6); pzx = lerp(inX, cx, e); pzy = lerp(inY, outY, e); sc = lerp(0.88, 1, e); }
        else if (lt < 17.4) { pzx = cx; pzy = outY; }
        else pzy = lerp(outY, offY, ease((lt - 17.4) / 1.6));

        const prx = 9.5 * sc, pry = 3.5 * sc, inside = pzy < baseY;
        const clip = (x, y) => y >= baseY || inMouth(x, y);
        const glowK = inside ? hx('#ff9a40') : key;
        const peelY = pzy + pk * 7, peelX = pzx;
        if (peelOn) {
          K.ell(g, peelX, peelY + 0.6, prx + 1.4, pry + 1.1, (x, y, nx, ny) => clip(x, y) ? (ny > 0.4 ? peelW[1] : peelW[2]) : 0);
          for (let y = Math.round(peelY + pry + 1); y < n; y++) for (let q = 0; q < 2; q++) { const x = Math.round(peelX - 1 + q + (y - peelY) * 0.06 * fs); if (clip(x, y)) put(g, x, y, q ? peelW[1] : peelW[3]); }
        }
        if (pzy < n + 4) {
          drawPizza(PL, pzx, pzy, prx, pry, cook, tops, blobs, seed, t, glowK, clip, pizK === 'Truffle Gold');
          const y0 = Math.max(1, Math.floor(pzy - pry - 2)), y1 = Math.min(n - 1, Math.ceil(pzy + pry + 2)), x0 = Math.max(1, Math.floor(pzx - prx - 2)), x1 = Math.min(n - 2, Math.ceil(pzx + prx + 2));
          for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const i = y * n + x; if (!PL.d[i] && (PL.d[i - 1] || PL.d[i + 1] || PL.d[i - n] || (y + 1 < n && PL.d[i + n])) && clip(x, y)) d[i] = inside ? hx('#3a1208') : ink; }
          for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const i = y * n + x; if (PL.d[i]) { d[i] = PL.d[i]; PL.d[i] = 0; } }
        }

        // Steam from hot pizza on ledge
        if (lt > 13.5 && lt < 18.5 && !inside) for (let k = 0; k < 3; k++) for (let q = 0; q < 6; q += 2) {
          const ph = (t * 0.8 + k * 0.33 + q * 0.04) % 1, y = Math.round(pzy - 2 - ph * 9), x = Math.round(pzx - 4 + k * 4 + Math.sin(ph * 6 + t + k) * 1.2 + wind * ph * 3);
          if (y >= 0 && y < n && x >= 0 && x < n) d[y * n + x] = mix(d[y * n + x], hx('#f4e8e0'), 0.45 - ph * 0.3);
        }
        // Chimney smoke
        for (const s of smoke) for (let q = 0; q < 8; q += 2) {
          const ph = (t * 0.22 + s.ph + q * 0.02) % 1, y = Math.round(chTop - 1 - ph * (chTop + 2)), x = Math.round(chx + Math.sin(ph * 4 + s.sw + t * 0.3) * 2 * ph + ph * (5 * -rimSide + wind * 8));
          if (y < 0 || x < 0 || x >= n) continue;
          for (const [ox2, oy2] of [[0, 0], [1, 0], [0, -1]]) { const xx = x + ox2, yy = y + oy2; if (xx >= 0 && xx < n && yy >= 0) d[yy * n + xx] = mix(d[yy * n + xx], hx('#b0a8b8'), 0.32 * (1 - ph)); }
        }
        // Weather overlays: snowfall, rainstorm, or night fireflies
        if (H.snow) {
          for (const p of weatherPts) {
            const sx = ((p.x + t * 2.5 + wind * t * 4 + Math.sin(t * 1.8 + p.ph) * 2) % n + n) % n, sy = (p.y + t * p.sp) % n;
            put(g, Math.round(sx), Math.round(sy), hx('#eef6ff'));
          }
        } else if (H.rain) {
          for (const p of weatherPts) {
            const sx = ((p.x - t * 6 + wind * t * 3) % n + n) % n, sy = (p.y + t * 24) % n;
            put(g, Math.round(sx), Math.round(sy), hx('#8cb0d4')); put(g, Math.round(sx) - 1, Math.round(sy) + 1, hx('#6486aa'));
          }
        } else if (H.fireflies) {
          for (let k = 0; k < 6; k++) {
            const p = weatherPts[k];
            if (Math.sin(t * 2.6 + p.ph) > 0.25) {
              const fx = Math.round(p.x + Math.sin(t * 0.9 + p.ph) * 3), fy = Math.round(p.y + Math.cos(t * 1.1 + p.ph) * 2);
              if (fy < baseY && !domeM[fy * n + fx]) put(g, fx, fy, hx('#ffe878'));
            }
          }
        }
        // Sparks from tossed log / bellows
        for (let k = sparks.length - 1; k >= 0; k--) {
          const s = sparks[k], a = t - s.t0; if (a > 1.6) { sparks.splice(k, 1); continue; }
          put(g, Math.round(s.x + (s.vx + wind * 8) * a), Math.round(s.y + s.vy * a + 3 * a * a), a < 0.8 ? hx('#ffd060') : hx('#ff7a2a'));
        }

        // Rare Find (Standard prints only): Tier 1 Copper Weathervane / Tier 2 Ember Gecko
        if (rf.tier === 1) {
          // Burnished copper rooster weathervane mounted beside the oven chimney, glinting in the breeze!
          const vx = clamp(chx + (chOff >= 0 ? -7 : 7), 6, n - 7), vy = clamp(chTop + 3, 7, baseY - 12);
          const cDk = hx('#6a301a'), cMd = hx('#be6234'), cHi = hx('#f4a862'), cSp = hx('#fff0c0');
          const dir = (Math.sin(t * 0.9 + wind) >= 0) ? 1 : -1;
          for (let q = 0; q < 5; q++) put(g, vx, vy + q, q === 0 ? cHi : cDk); // mast
          for (let q = -3; q <= 3; q++) put(g, vx + q, vy + 2, Math.abs(q) === 3 ? cHi : cMd); // cross arrow
          put(g, vx + dir * 4, vy + 2, cSp); // arrow tip
          // Rooster silhouette atop mast
          put(g, vx, vy - 1, cMd); put(g, vx + dir, vy - 1, cHi); put(g, vx - dir, vy - 1, cMd);
          put(g, vx + dir, vy - 2, cHi); put(g, vx + dir * 2, vy - 2, hx('#e04434')); // red comb/beak
          put(g, vx - dir * 2, vy - 2, cHi); put(g, vx - dir * 2, vy - 1, cDk); // tail plume
          if (Math.sin(t * 3.5) > 0.4) put(g, vx + dir, vy - 3, cSp);
        } else if (rf.tier === 2) {
          // Warm golden-terracotta Ember Gecko basking on the oven dome shoulder, flicking its tail & tongue!
          const gx0 = clamp(cx - fs * 13, 6, n - 7), gy0 = clamp(Math.round(baseY - ry + 9), 10, baseY - 8);
          const dir = fs;
          const gDk = hx('#8c2814'), gMd = hx('#e46624'), gHi = hx('#ffb844'), gSp = hx('#fff4b0');
          const wag = Math.sin(t * 4.2) > 0 ? -1 : 0;
          const tongue = Math.sin(t * 2.4) > 0.85;
          // Curled tail
          put(g, gx0 - dir * 3, gy0 + 2, gDk); put(g, gx0 - dir * 4, gy0 + 1 + wag, gMd); put(g, gx0 - dir * 3, gy0 + wag, gHi);
          // Body + back spots + splayed tiny feet
          put(g, gx0 - dir * 2, gy0 + 1, gMd); put(g, gx0 - dir, gy0, gHi); put(g, gx0, gy0, gMd); put(g, gx0 + dir, gy0 - 1, gHi);
          put(g, gx0 - dir, gy0 + 2, gDk); put(g, gx0 + dir, gy0 + 1, gDk);
          // Head & bright blinking eye
          put(g, gx0 + dir * 2, gy0 - 1, gHi); put(g, gx0 + dir * 2, gy0 - 2, gSp);
          put(g, gx0 + dir * 3, gy0 - 1, gMd);
          if (Math.sin(t * 1.8) > -0.85) put(g, gx0 + dir * 2, gy0 - 1, ink);
          if (tongue) { put(g, gx0 + dir * 4, gy0 - 1, hx('#ff4a68')); put(g, gx0 + dir * 5, gy0 - 2, hx('#ff8a9e')); }
        }
      };
    },
  });

  // =========================================================================================================
  // 3. PICNIC
  // =========================================================================================================
  const BLANKETS = {
    'Red Gingham': pal('#7a1a22 #b8323a #e0766e #f4c8b8 #fff4e6'),
    'Blue Tartan': pal('#1a3a6a #2e5ea4 #7a9ed0 #c8d8ec #f6f8f4'),
    'Sage Stripe': pal('#1e4a2a #2e7a44 #7ab884 #c8e2c0 #f8faee'),
    'Sun Check':   pal('#7a5414 #d09a24 #f0c868 #f8e6b0 #fffaea'),
    Patchwork:     pal('#6a2838 #b44a50 #d89642 #54829c #f8eed8'),
  };
  const PSETTINGS = {
    'Summer Meadow': { key: hx('#fff8e0'), amb: hx('#2e5a70'), grass: pal('#24502a #33702e #4a8c34 #6aa83e #94c452'), flower: [hx('#fffaf0'), hx('#f2c43a')] },
    'Cherry Grove':  { key: hx('#fff2e4'), amb: hx('#445276'), grass: pal('#2a5430 #3c7838 #589844 #7eb456 #a8d072'), flower: [hx('#ffb8cc'), hx('#e8688c')], petals: 1 },
    'Autumn Park':   { key: hx('#ffd488'), amb: hx('#4a3c58'), grass: pal('#3a3e22 #5c5828 #827430 #a8923c #cfa852'), flower: [hx('#d84824'), hx('#f0a030')], leaves: 1 },
    Lakeside:        { key: hx('#fff6dc'), amb: hx('#285478'), grass: pal('#245030 #347238 #4c9042 #6eaa4e #98c662'), flower: [hx('#ffd83a'), hx('#e8a020')], lake: 1 },
    Twilight:        { key: hx('#ffc468'), amb: hx('#161e3c'), grass: pal('#0e1c28 #162a34 #203c42 #2e5252 #426c62'), flower: [hx('#e2d4f8'), hx('#a890d0')], lantern: 1 },
  };
  const WICKER = pal('#4a2a12 #7a4c22 #a87438 #d0a05a #f0cc8a');
  const BERRY = pal('#5a0e18 #a01e28 #d83a3a #ff7a6a #fff0e0');

  add({
    name: 'Picnic', countTraits: ["Setting","Feast","Rare Find"], seed: 0, sizes: [50], fps: 12,
    interactive: 'Tap blanket to drop crumbs & ruffle the corner; tap grass to scatter petals; drag to sweep a breeze & lure visitors.',
    recipe: 'A picnic blanket spread across a sunlit meadow, cherry grove, autumn park, lakeside, or lantern-lit twilight lawn, set with a wicker hamper, fresh feast, and cool drinks. Ants, butterflies, ladybugs, or a robin visit; tap to drop crumbs or drag to sweep the breeze.',
    make(R, U, g) {
      const { n, d } = g;
      const leg = legOf(g, 'Picnic', ['Photon Rail', 'Moonlit Lantern', 'Cloud Kingdom']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');

      const setK = choose(g, R, 'Summer Meadow', [['Summer Meadow', 34], ['Cherry Grove', 24], ['Autumn Park', 20], ['Lakeside', 14], ['Twilight', 8]]);
      const blK = choose(g, R, 'Red Gingham', [['Red Gingham', 30], ['Blue Tartan', 22], ['Sage Stripe', 20], ['Sun Check', 16], ['Patchwork', 12]]);
      const feastK = choose(g, R, 'Sandwiches', [['Sandwiches', 26], ['Watermelon', 26], ['Cheese Board', 24], ['Berry Pie', 24]]);
      const drinkK = choose(g, R, 'Lemonade', [['Lemonade', 40], ['Iced Tea', 30], ['Cider', 20], ['Thermos', 10]]);
      const visK = choose(g, R, 'Ants & Butterfly', [['Ants & Butterfly', 38], ['Ladybugs', 24], ['Robin', 20], ['Bumblebees', 18]]);
      const swap = g.home ? false : R.bool(0.45);
      const off = g.home ? 0 : R.int(-2, 2);
      const by0 = 8 + (g.home ? 0 : R.int(0, 2));
      const seed = R.int(1, 999);

      // ---- LEGENDARY BRANCHES FOR PICNIC ----
      if (leg) {
        const LR = leg.R;
        const lseed = LR.int(1, 9999);
        const by0L = 9, by1L = 45, xl0 = 7, xr0 = 43, xl1 = 4, xr1 = 46;
        const uvAt = (x, y) => { const v = (y + 0.5 - by0L) / (by1L - by0L), xl = lerp(xl0, xl1, v), xr = lerp(xr0, xr1, v); return [(x + 0.5 - xl) / (xr - xl), v]; };

        // --- LEGENDARY 0: PHOTON RAIL (Tron-like Razor-Thin Laser Vector Grid & Spark Bursts) ---
        if (leg.id === 0) {
          const beamK = wpick(LR, [['Orange & Cyan', 40], ['Magenta & Cyan', 30], ['Gold & Cobalt', 30]]);
          const matK = wpick(LR, [['Photon Lattice', 38], ['Circuit Bus', 32], ['Vector Rings', 30]]);
          const trafK = wpick(LR, [['Lightcycles', 38], ['Laser Sweep', 32], ['Data Swarm', 30]]);
          T(g, 'Beams', beamK); T(g, 'Matrix', matK); T(g, 'Traffic', trafK);

          const PSET = {
            'Orange & Cyan':  { a: pal('#5e2208 #c84a10 #ff7e1c #ffcb5c #fff8dc'), b: pal('#08385c #107ab8 #20d0ff #9cf6ff #f2feff'), void: pal('#060816 #0b1028 #141c40') },
            'Magenta & Cyan': { a: pal('#5a0c3e #b81c7e #ff38b4 #ffa4e4 #fff2fc'), b: pal('#083a5c #1080bc #24d8ff #a4f8ff #f2feff'), void: pal('#070618 #0e0c2c #181444') },
            'Gold & Cobalt':  { a: pal('#5a3808 #b87812 #ffb824 #ffe878 #fffce4'), b: pal('#0c2464 #1c54c8 #44a0ff #a8dcff #f2faff'), void: pal('#050816 #0a102a #121c44') },
          }[beamK];
          const ink = hx('#050612');
          const bg = { n, d: new Uint32Array(n * n) };

          // Pitch-dark deep indigo-obsidian void with crisp razor-thin perspective Tron horizon grid
          for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
            const pScale = 6 + y * 0.14;
            const gx = Math.abs(((x - 25) / pScale + 12) % 1 - 0.5);
            const gy = (y % 7 === 0);
            const onV = gx < 0.055;
            let c = y < 12 ? PSET.void[0] : PSET.void[1];
            if (onV || gy) c = mix(PSET.void[1], PSET.b[1], y < 10 ? 0.35 : 0.55);
            if (onV && gy) c = PSET.b[2];
            if (x === 1 || x === n - 2 || y === 1 || y === n - 2) c = PSET.a[2];
            bg.d[y * n + x] = c;
          }

          // Hard-light glowing vector picnic mat (trapezoidal Tron deck)
          const base = new Uint32Array(n * n), inB = new Uint8Array(n * n);
          base.set(bg.d);
          const gridB = mix(PSET.void[1], PSET.b[1], 0.62), gridA = mix(PSET.void[1], PSET.a[1], 0.62);
          for (let y = by0L; y < by1L; y++) for (let x = 2; x < n - 2; x++) {
            const [u, v] = uvAt(x, y);
            if (u < 0 || u >= 1 || v < 0 || v >= 1) continue;
            inB[y * n + x] = 1;
            const edgeL = u < 0.032, edgeR = u > 0.968, edgeT = v < 0.032, edgeB = v > 0.968;
            let c = PSET.void[0];
            if (edgeL || edgeT) c = PSET.b[3];
            else if (edgeR || edgeB) c = PSET.a[3];
            else if (matK === 'Photon Lattice') {
              const lu = Math.abs((u * 5) % 1 - 0.5) < 0.055;
              const lv = Math.abs((v * 5) % 1 - 0.5) < 0.055;
              c = (lu && lv) ? PSET.b[3] : lu ? gridB : lv ? gridA : PSET.void[0];
            } else if (matK === 'Circuit Bus') {
              const busA = Math.abs(u - 0.28) < 0.022 || Math.abs(u - 0.72) < 0.022 || Math.abs(v - 0.5) < 0.024;
              const busB = Math.abs((u + v) * 3 % 1 - 0.5) < 0.035 && v > 0.2 && v < 0.8;
              c = busA ? PSET.b[2] : busB ? gridA : PSET.void[0];
            } else {
              const ring = Math.max(Math.abs(u - 0.5), Math.abs(v - 0.5)) * 10;
              const onR = (ring % 1) < 0.13;
              c = onR ? ((Math.floor(ring) & 1) ? PSET.a[2] : PSET.b[2]) : PSET.void[0];
            }
            base[y * n + x] = c;
          }

          // Wireframe / Hard-Light Tron Picnic Artifacts
          const L = K.layer(n);
          // 1. Hard-Light Hamper (top-left) — dark obsidian glass cube with razor-thin cyan/orange laser edges
          rect(L, 10, 14, 13, 10, PSET.void[1]);
          for (let x = 10; x <= 22; x++) { put(L, x, 14, PSET.b[3]); put(L, x, 17, PSET.a[2]); put(L, x, 23, PSET.b[2]); }
          for (let y = 14; y <= 23; y++) { put(L, 10, y, PSET.b[3]); put(L, 22, y, PSET.b[2]); }
          rect(L, 13, 15, 2, 2, PSET.a[3]); rect(L, 18, 15, 2, 2, PSET.a[3]);
          put(L, 10, 14, PSET.b[4]); put(L, 22, 14, PSET.b[4]);
          // Glowing hard-light core bars inside hamper
          for (let x = 12; x <= 20; x += 2) put(L, x, 20, PSET.b[2]);

          // 2. Photon Energy Carafe & Laser Cup (top-right)
          K.lathe(L, 35, 11, 24, v => v < 0.28 ? 1.4 : v < 0.46 ? 1.4 + (v - 0.28) * 14 : 3.5, [PSET.void[0], PSET.b[0], PSET.b[2], PSET.b[3], PSET.b[4]], -0.6);
          for (let x = 33; x <= 37; x++) put(L, x, 19, PSET.a[3]);
          rect(L, 40, 19, 4, 5, PSET.void[1]);
          for (let x = 40; x <= 43; x++) { put(L, x, 19, PSET.a[3]); put(L, x, 23, PSET.a[2]); }
          put(L, 40, 21, PSET.a[2]); put(L, 43, 21, PSET.a[2]);

          // 3. Vector Feast Platter (bottom-left) — crisp glowing orange & cyan triangular hard-light wedges
          rect(L, 10, 30, 16, 10, PSET.void[0]);
          for (let x = 10; x <= 25; x++) { put(L, x, 30, PSET.a[2]); put(L, x, 39, PSET.a[1]); }
          for (let y = 30; y <= 39; y++) { put(L, 10, y, PSET.a[2]); put(L, 25, y, PSET.a[1]); }
          for (let r = 0; r < 6; r++) for (let q = 0; q <= r + 1; q++) {
            const ed = (q === 0 || q === r + 1 || r === 5);
            put(L, 12 + q, 32 + r, ed ? PSET.a[3] : PSET.a[0]);
            put(L, 23 - q, 37 - r, ed ? PSET.b[3] : PSET.b[0]);
          }
          put(L, 12, 32, PSET.a[4]); put(L, 23, 37, PSET.b[4]);

          // 4. Holo-Orb Bowl (bottom-right) — wireframe bowl with luminous energy orbs
          K.ell(L, 33, 33, 6.2, 4.2, (x, y, nx, ny) => {
            const r = nx * nx + ny * ny;
            return r > 0.7 ? (ny < 0 ? PSET.b[3] : PSET.b[2]) : PSET.void[0];
          });
          for (const [ox, oy, cset] of [[-2, -1, PSET.a], [2, -1, PSET.b], [0, 1, PSET.a]]) {
            K.ell(L, 33 + ox, 33 + oy, 1.9, 1.7, (x, y, nx, ny) => nx * nx + ny * ny < 0.35 ? cset[4] : cset[2]);
          }
          const objS = grab(n, L, ink);

          // Orthogonal Tron lightcycle perimeter tracks
          const tracks = [
            [[3, 4], [46, 4], [46, 46], [3, 46]],
            [[46, 46], [3, 46], [3, 4], [46, 4]],
            [[8, 9], [41, 9], [44, 44], [5, 44]],
            [[44, 44], [5, 44], [8, 9], [41, 9]],
          ];
          const evalTrack = (pts, u) => {
            const p = ((u % 4) + 4) % 4, idx = Math.floor(p), f = p - idx;
            const a = pts[idx], b = pts[(idx + 1) % 4];
            return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
          };

          const sparks = [];
          const FLAP = K.layer(n);
          let gustT = -9, tapK = 0;

          const emitSparks = (t, ox, oy, count = 10) => {
            for (let k = 0; k < count; k++) {
              const ang = (k / count) * TAU + K.hash(tapK, k, lseed) * 0.6;
              const spd = 12 + K.hash(k, tapK, lseed) * 16;
              sparks.push({ x: ox, y: oy, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd, c: (k & 1) ? PSET.a : PSET.b, t0: t });
            }
          };

          return (t, dt) => {
            for (const tp of g.input.taps()) {
              gustT = t; tapK++;
              emitSparks(t, tp.x * n, tp.y * n, 12);
            }
            const down = g.input.down && g.input.inside;
            const gust = Math.max(0, 1 - Math.abs(t - gustT - 0.6) / 1.3) + (down ? 0.7 : 0);
            const breeze = clamp(0.35 + 0.25 * Math.sin(t * 1.2) + gust * 0.65, 0, 1);
            d.set(base);

            // Hard-light lifting hologram corner revealing glowing circuit grid underneath
            const k = 5 + breeze * 7, Cx = xr1 - 0.5, Cy = by1L - 0.5, Ax = Cx - k, Ay = Cy, Bx = Cx - k * (xr1 - xr0) / (by1L - by0L), By = Cy - k;
            const ex = Bx - Ax, ey = By - Ay, sideC = ex * (Cy - Ay) - ey * (Cx - Ax);
            for (let y = Math.max(2, Math.floor(By) - 1); y < by1L; y++) for (let x = Math.max(2, Math.floor(Math.min(Ax, Bx)) - 1); x < n - 2; x++) {
              const i = y * n + x;
              if (inB[i] && (ex * (y + 0.5 - Ay) - ey * (x + 0.5 - Ax)) * sideC > 0) d[i] = ((x + y) % 3 === 0) ? PSET.a[1] : bg.d[i];
            }
            const mx = (Ax + Bx) / 2, my = (Ay + By) / 2, vx = Cx - mx, vy = Cy - my, th = (0.35 + breeze * 0.72) * Math.PI * 0.6;
            const Tx = mx + vx * Math.cos(th) - vy * 0.15 * Math.sin(th), Ty = my + vy * Math.cos(th) - Math.hypot(vx, vy) * Math.sin(th) * 0.9;
            X.poly(FLAP, [Ax, Ay + 0.5, Bx, By, Tx, Ty], (x, y) => ((x + y) % 3 === 0) ? PSET.b[2] : PSET.b[1]);
            K.commit(g, FLAP, PSET.b[4]);
            stamp(d, objS);

            // Live Photon Rail Traffic: Lightcycles, Laser Sweep, or Data Swarm
            if (trafK === 'Lightcycles') {
              for (let r = 0; r < 4; r++) {
                const cset = (r & 1) ? PSET.a : PSET.b;
                const uHead = t * (0.42 + r * 0.08) + r * 1.1;
                for (let seg = 10; seg >= 0; seg--) {
                  const [lx, ly] = evalTrack(tracks[r], uHead - seg * 0.032);
                  const col = seg === 0 ? cset[4] : seg < 3 ? cset[3] : seg < 7 ? cset[2] : cset[1];
                  put(g, Math.round(lx), Math.round(ly), col);
                }
              }
            } else if (trafK === 'Laser Sweep') {
              const sy = Math.round(5 + ((t * 14) % 40));
              const sx = Math.round(5 + ((t * 11 + 20) % 40));
              for (let x = 3; x < n - 3; x++) put(g, x, sy, (x & 1) ? PSET.a[2] : PSET.a[3]);
              for (let y = 3; y < n - 3; y++) put(g, sx, y, (y & 1) ? PSET.b[2] : PSET.b[3]);
              // Digital spark burst right at beam intersection!
              put(g, sx, sy, PSET.b[4]);
              put(g, sx - 1, sy, PSET.a[4]); put(g, sx + 1, sy, PSET.a[4]);
              put(g, sx, sy - 1, PSET.b[4]); put(g, sx, sy + 1, PSET.b[4]);
              put(g, sx - 2, sy - 2, PSET.a[3]); put(g, sx + 2, sy + 2, PSET.b[3]);
            } else {
              // Data Swarm: fast vector drones + razor photon streaks
              for (let r = 0; r < 6; r++) {
                const cset = (r & 1) ? PSET.a : PSET.b;
                const ang = t * (1.1 + r * 0.15) + r * 1.05;
                const dx = Math.round(25 + Math.cos(ang) * (14 + (r % 3) * 4));
                const dy = Math.round(25 + Math.sin(ang * 1.3) * (12 + (r % 2) * 5));
                put(g, dx, dy, cset[4]);
                put(g, dx - 1, dy, cset[2]); put(g, dx + 1, dy, cset[2]);
                put(g, dx, dy - 1, cset[3]); put(g, dx, dy + 1, cset[3]);
              }
              const uHead = t * 0.55;
              for (let seg = 8; seg >= 0; seg--) {
                const [lx, ly] = evalTrack(tracks[0], uHead - seg * 0.035);
                put(g, Math.round(lx), Math.round(ly), seg === 0 ? PSET.a[4] : PSET.a[2]);
              }
            }

            // Crisp digital spark bursts at alternating photon nodes
            for (const [cxS, cyS, cs] of [[7, 9, PSET.b], [43, 9, PSET.a], [4, 44, PSET.a]]) {
              const pulse = Math.sin(t * 5.2 + cxS);
              if (pulse > 0.15) {
                put(g, cxS, cyS, cs[4]);
                put(g, cxS - 1, cyS, cs[3]); put(g, cxS + 1, cyS, cs[3]);
                put(g, cxS, cyS - 1, cs[3]); put(g, cxS, cyS + 1, cs[3]);
                if (pulse > 0.65) { put(g, cxS - 2, cyS, cs[2]); put(g, cxS + 2, cyS, cs[2]); put(g, cxS, cyS - 2, cs[2]); put(g, cxS, cyS + 2, cs[2]); }
              }
            }

            // Tap digital spark bursts
            for (let j = sparks.length - 1; j >= 0; j--) {
              const sp = sparks[j], a = t - sp.t0;
              if (a > 0.9) { sparks.splice(j, 1); continue; }
              const ix = Math.round(sp.x + sp.vx * a), iy = Math.round(sp.y + sp.vy * a);
              if (ix >= 1 && ix < n - 1 && iy >= 1 && iy < n - 1) {
                put(g, ix, iy, a < 0.35 ? sp.c[4] : sp.c[2]);
                put(g, Math.round(ix - sp.vx * 0.04), Math.round(iy - sp.vy * 0.04), sp.c[1]);
              }
            }
            // Interactive dual-laser photon crosshair on drag
            if (down) {
              const px = Math.round(g.input.x * n), py = Math.round(g.input.y * n);
              for (let x = 2; x < n - 2; x++) if ((x & 1) === 0) put(g, x, py, PSET.a[2]);
              for (let y = 2; y < n - 2; y++) if ((y & 1) === 0) put(g, px, y, PSET.b[2]);
              put(g, px, py, PSET.b[4]);
              put(g, px - 1, py, PSET.a[4]); put(g, px + 1, py, PSET.a[4]);
              put(g, px, py - 1, PSET.b[4]); put(g, px, py + 1, PSET.b[4]);
            }
          };
        }

        // --- LEGENDARY 1: MOONLIT LANTERN (Enchanted Bioluminescent Midnight Meadow) ---
        if (leg.id === 1) {
          const lantK = wpick(LR, [['Amber Paper', 40], ['Rose Silk', 32], ['Moon Pearl', 28]]);
          const floraK = wpick(LR, [['Cyan Shrooms', 38], ['Violet Spores', 32], ['Starlight Dew', 30]]);
          const nightK = wpick(LR, [['Firefly Swarm', 38], ['Luna Moth', 32], ['Starry Pond', 30]]);
          T(g, 'Lantern', lantK); T(g, 'Flora Glow', floraK); T(g, 'Night Cast', nightK);

          const LSET = {
            'Amber Paper': { glow: hx('#ffbe58'), core: hx('#fff8cc'), rim: hx('#ff8c2c') },
            'Rose Silk':   { glow: hx('#ff7eb0'), core: hx('#ffe8f4'), rim: hx('#d84282') },
            'Moon Pearl':  { glow: hx('#8cdcf8'), core: hx('#f0fcff'), rim: hx('#4ca8dc') },
          }[lantK];
          const FSET = {
            'Cyan Shrooms':  pal('#185872 #2ca4bc #6ce8f4 #d4fcff'),
            'Violet Spores': pal('#3a1c6c #7238bc #b878ff #ecd4ff'),
            'Starlight Dew': pal('#4a4878 #8a88c4 #c8ccff #f6f8ff'),
          }[floraK];
          const ink = hx('#0a0e1e'), grassN = pal('#0a1226 #101c38 #182a4c #223c64');
          const lx = 26, ly = 24; // lantern resting near centre-back of blanket

          const bg = { n, d: new Uint32Array(n * n) };
          for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
            const hv = K.hash(x, y, lseed);
            bg.d[y * n + x] = (nightK === 'Starry Pond' && y < 11 && x > 22) ? ((x + y) % 5 === 0 ? hx('#264272') : hx('#122244')) : hv < 0.06 ? grassN[0] : hv > 0.85 ? grassN[2] : grassN[1];
          }
          // Bioluminescent fairy-ring mushrooms around grass perimeter
          const shrooms = [[4, 8], [45, 11], [3, 28], [46, 32], [6, 44], [43, 45], [22, 4], [33, 47]];
          for (const [sx, sy] of shrooms) {
            put(bg, sx, sy + 1, FSET[1]);
            put(bg, sx - 1, sy, FSET[2]); put(bg, sx, sy, FSET[3]); put(bg, sx + 1, sy, FSET[2]);
            put(bg, sx, sy - 1, FSET[2]);
          }
          const base = new Uint32Array(n * n), inB = new Uint8Array(n * n);
          base.set(bg.d);
          for (let y = by0L; y < by1L; y++) for (let x = 0; x < n; x++) {
            const [u, v] = uvAt(x, y);
            if (u < 0 || u >= 1 || v < 0 || v >= 1) continue;
            inB[y * n + x] = 1;
            const cu = Math.floor(u * 7) & 1, cv = Math.floor(v * 6) & 1;
            const dL = Math.hypot(x - lx, y - ly);
            const lit = clamp(1 - dL / 22, 0, 1);
            const raw = cu && cv ? hx('#1c2648') : cu || cv ? hx('#32426e') : hx('#6274a4');
            base[y * n + x] = mix(raw, LSET.glow, lit * 0.72);
          }
          // Detailed moonlit wicker hamper, glowing nectar decanter, moon-berry bowl & glowing paper lantern
          const L = K.layer(n);
          for (let y = 13; y < 17; y++) for (let x = 9; x <= 20; x++) put(L, x, y, (x === 11 || x === 18) ? hx('#2a1814') : ((x + y) & 1) ? hx('#74543e') : hx('#5a3e2c'));
          for (let y = 18; y < 25; y++) for (let x = 9; x <= 20; x++) put(L, x, y, y === 18 ? hx('#a47e58') : (x % 3 === 0) ? hx('#3a241a') : ((y >> 1) & 1) ? hx('#5c3e2c') : hx('#78563c'));
          for (let x = 11; x <= 16; x++) put(L, x, 18, hx('#e6dec8'));
          // Glowing nectar bottle + moon glass
          K.lathe(L, 37, 11, 24, v => v < 0.3 ? 1.2 : v < 0.45 ? 1.2 + (v - 0.3) * 14 : 3.4, [FSET[0], FSET[1], FSET[2], FSET[3], WHITE], -0.5);
          rect(L, 41, 18, 4, 6, FSET[2]); put(L, 42, 18, WHITE);
          // Berry bowl with distinct glowing berries
          K.ell(L, 16, 35, 7, 4.5, (x, y, nx, ny) => nx * nx + ny * ny > 0.68 ? hx('#8498c8') : hx('#24122c'));
          for (const [ox, oy] of [[-3, -1], [0, -2], [3, -1], [-1, 1], [2, 1]]) { put(L, 16 + ox, 35 + oy, FSET[2]); put(L, 16 + ox, 34 + oy, FSET[3]); }
          // Glowing Paper Lantern centerpiece
          K.ell(L, lx, ly, 4.5, 5.2, (x, y, nx, ny) => {
            const r = nx * nx + ny * ny;
            return r < 0.3 ? LSET.core : r < 0.72 ? LSET.glow : LSET.rim;
          });
          rect(L, lx - 2, ly - 6, 5, 1, hx('#2a1c18'));
          rect(L, lx - 2, ly + 5, 5, 1, hx('#2a1c18'));
          const objS = grab(n, L, ink);

          const bugs = Array.from({ length: nightK === 'Firefly Swarm' ? 16 : 9 }, () => ({ x: LR.range(3, n - 3), y: LR.range(3, n - 3), ph: LR.range(0, TAU), sp: LR.range(0.6, 1.6) }));
          const sparks = [];
          const FLAP = K.layer(n);
          let gustT = -9, tapK = 0;

          return (t, dt) => {
            for (const tp of g.input.taps()) {
              gustT = t; tapK++;
              for (let k = 0; k < 8; k++) sparks.push({ x: tp.x * n, y: tp.y * n, vx: (K.hash(tapK, k, lseed) - 0.5) * 16, vy: -8 - K.hash(k, tapK, lseed) * 10, t0: t });
            }
            const down = g.input.down && g.input.inside;
            const gust = Math.max(0, 1 - Math.abs(t - gustT - 0.7) / 1.4) + (down ? 0.6 : 0);
            const breeze = clamp(0.3 + 0.25 * Math.sin(t * 0.8) + gust * 0.7, 0, 1);
            d.set(base);

            // Corner flap lifting in night breeze
            const k = 5 + breeze * 7, Cx = xr1 - 0.5, Cy = by1L - 0.5, Ax = Cx - k, Ay = Cy, Bx = Cx - k * (xr1 - xr0) / (by1L - by0L), By = Cy - k;
            const ex = Bx - Ax, ey = By - Ay, sideC = ex * (Cy - Ay) - ey * (Cx - Ax);
            for (let y = Math.max(0, Math.floor(By) - 1); y < by1L; y++) for (let x = Math.max(0, Math.floor(Math.min(Ax, Bx)) - 1); x < n; x++) {
              const i = y * n + x;
              if (inB[i] && (ex * (y + 0.5 - Ay) - ey * (x + 0.5 - Ax)) * sideC > 0) d[i] = bg.d[i];
            }
            const mx = (Ax + Bx) / 2, my = (Ay + By) / 2, vx = Cx - mx, vy = Cy - my, th = (0.35 + breeze * 0.7) * Math.PI * 0.6;
            const Tx = mx + vx * Math.cos(th) - vy * 0.15 * Math.sin(th), Ty = my + vy * Math.cos(th) - Math.hypot(vx, vy) * Math.sin(th) * 0.9;
            X.poly(FLAP, [Ax, Ay + 0.5, Bx, By, Tx, Ty], () => hx('#3e4e7c'));
            K.commit(g, FLAP, ink);
            stamp(d, objS);

            // Breathing lantern halo pulse
            const pulse = 0.75 + 0.25 * Math.sin(t * 3.5);
            put(g, lx, ly, pulse > 0.85 ? WHITE : LSET.core);
            // Fireflies (attracted toward pointer when dragging!)
            const txAt = down ? g.input.x * n : lx, tyAt = down ? g.input.y * n : ly;
            for (const b of bugs) {
              const bx = lerp(b.x + Math.sin(t * b.sp + b.ph) * 4, txAt, down ? 0.35 : 0);
              const by = lerp(b.y + Math.cos(t * b.sp * 1.1 + b.ph) * 3, tyAt, down ? 0.35 : 0);
              if (Math.sin(t * 3.2 + b.ph) > -0.25) put(g, Math.round(bx), Math.round(by), LSET.core);
              else put(g, Math.round(bx), Math.round(by), FSET[2]);
            }
            // Luna moth circling lantern
            if (nightK === 'Luna Moth') {
              const ma = t * 1.4, mx2 = Math.round(lx + Math.cos(ma) * 10), my2 = Math.round(ly + Math.sin(ma) * 7);
              const flp = (t * 8 | 0) & 1;
              put(g, mx2, my2, WHITE);
              put(g, mx2 - 1, my2 - flp, FSET[3]); put(g, mx2 + 1, my2 - flp, FSET[3]);
              put(g, mx2 - 2, my2, FSET[2]); put(g, mx2 + 2, my2, FSET[2]);
            }
            for (let j = sparks.length - 1; j >= 0; j--) {
              const sp = sparks[j], a = t - sp.t0; if (a > 1.3) { sparks.splice(j, 1); continue; }
              put(g, Math.round(sp.x + sp.vx * a), Math.round(sp.y + sp.vy * a), a < 0.6 ? LSET.core : FSET[3]);
            }
          };
        }

        // --- LEGENDARY 2: CLOUD KINGDOM (Floating Sky-High Cumulus Blanket) ---
        const skyK = wpick(LR, [['Azure Noon', 38], ['Cotton Candy', 32], ['Golden Cumulus', 30]]);
        const rugK = wpick(LR, [['Sky Quilt', 38], ['Sunburst Rug', 32], ['Rainbow Trim', 30]]);
        const castK = wpick(LR, [['Paper Planes', 38], ['Sky Balloons', 32], ['Swallows', 30]]);
        T(g, 'Sky Hour', skyK); T(g, 'Blanket', rugK); T(g, 'Sky Cast', castK);

        const SSET = {
          'Azure Noon':     { sky: pal('#245ea8 #3a82cc #66b2ec #a4d8fa'), cl: pal('#7ea2cc #b4cee8 #e2f0fc #ffffff'), ink: hx('#1c3252') },
          'Cotton Candy':   { sky: pal('#4a3c7e #7e5c9e #c280a8 #f2b4b8'), cl: pal('#a27ca6 #d8a8be #f8d8dc #fff6f4'), ink: hx('#2e1c38') },
          'Golden Cumulus': { sky: pal('#1e3a78 #3460a6 #628ec8 #a4c2e4'), cl: pal('#8a8298 #c8b2a8 #f6d8b4 #fff8dc'), ink: hx('#24223a') },
        }[skyK];
        const ink = SSET.ink;
        const bg = { n, d: new Uint32Array(n * n) };
        K.bands(bg, 0, n, SSET.sky);
        // Fluffy sunlit cumulus cloudbank beneath the blanket
        const puffs = [[12, 16, 11, 8], [26, 13, 13, 9], [39, 17, 11, 8], [9, 32, 12, 9], [25, 36, 16, 10], [41, 33, 12, 9], [25, 25, 19, 13]];
        for (const [px, py, rx, ry] of puffs) {
          K.ell(bg, px, py, rx, ry, (x, y, nx, ny) => ny > 0.55 ? SSET.cl[0] : ny > 0.2 ? SSET.cl[1] : ny > -0.35 ? SSET.cl[2] : SSET.cl[3]);
        }

        const base = new Uint32Array(n * n), inB = new Uint8Array(n * n);
        base.set(bg.d);
        const rbow = [hx('#e85a50'), hx('#f4b43a'), hx('#4ab8e8'), hx('#9468dc')];
        for (let y = by0L; y < by1L; y++) for (let x = 0; x < n; x++) {
          const [u, v] = uvAt(x, y);
          if (u < 0 || u >= 1 || v < 0 || v >= 1) continue;
          inB[y * n + x] = 1;
          let c;
          if (rugK === 'Sky Quilt') {
            const cu = Math.floor(u * 6) & 1, cv = Math.floor(v * 5) & 1;
            const star = ((Math.floor(u * 24) % 4 === 2) && (Math.floor(v * 20) % 4 === 2));
            c = star ? hx('#ffe480') : (cu ^ cv) ? hx('#4c8ad0') : hx('#eef6ff');
          } else if (rugK === 'Sunburst Rug') {
            const cu = Math.floor(u * 7) & 1, cv = Math.floor(v * 6) & 1;
            c = cu && cv ? hx('#d4503c') : cu || cv ? hx('#f29c5c') : hx('#fff4dc');
          } else {
            const border = Math.min(u, 1 - u, v, 1 - v);
            c = border < 0.14 ? rbow[Math.min(3, Math.floor(border / 0.035))] : hx('#fdf8ee');
          }
          base[y * n + x] = c;
        }

        // Floating sky hamper with lid & scored loaf, cloud-berry bowl, nectar bottle & pastel sandwiches
        const L = K.layer(n);
        for (let y = 11; y < 15; y++) for (let x = 9; x <= 21; x++) put(L, x, y, (x === 12 || x === 18) ? hx('#6a3a1e') : ((x + y) & 1) ? WICKER[3] : WICKER[2]);
        K.ell(L, 18, 16, 3.8, 2.3, (x, y, nx, ny) => Math.abs(nx * 2 + ny) < 0.25 ? hx('#fff0b4') : hx('#d8943c'));
        for (let y = 17; y < 24; y++) for (let x = 9; x <= 21; x++) put(L, x, y, y === 17 ? WICKER[4] : (x % 3 === 0) ? WICKER[1] : ((y >> 1) & 1) ? WICKER[2] : WICKER[3]);
        K.lathe(L, 38, 11, 24, v => v < 0.28 ? 1.2 : v < 0.45 ? 1.2 + (v - 0.28) * 14 : 3.5, [hx('#3a78c8'), hx('#5ea4ea'), hx('#9cd4fc'), hx('#e4f6ff'), WHITE], -0.6);
        for (let y = 17; y < 20; y++) for (let x = 35; x <= 40; x++) put(L, x, y, hx('#fff8ec'));
        K.ell(L, 31, 31, 6.8, 4.5, (x, y, nx, ny) => nx * nx + ny * ny > 0.65 ? hx('#fff4cc') : hx('#3a548e'));
        for (const [ox, oy] of [[-3, -1], [0, -2], [3, -1], [-1, 1], [2, 1]]) { put(L, 31 + ox, 31 + oy, hx('#ff7aa8')); put(L, 31 + ox, 30 + oy, hx('#ffd8e8')); }
        // Wooden board with diagonal pastel tea sandwiches
        rect(L, 9, 31, 16, 10, hx('#c49456'));
        rect(L, 9, 31, 16, 1, hx('#e8c488'));
        for (let r = 0; r < 8; r++) for (let q = 0; q < 11; q++) {
          const d2 = q - r * 1.3;
          if (Math.abs(d2) < 1.1) continue;
          const up = d2 > 0, sx = 11 + q + (up ? 1 : 0), sy = 32 + r - (up ? 1 : 0);
          const near = Math.abs(d2) < 2.2;
          put(L, sx, sy, near ? (up ? hx('#ff84a4') : hx('#ffe270')) : hx('#fff8ec'));
        }
        const objS = grab(n, L, ink);

        const flyers = Array.from({ length: 4 }, (_, k) => ({ x: LR.range(0, n), y: 4 + k * 11, sp: LR.range(5, 10), col: rbow[k % 4], ph: LR.range(0, TAU) }));
        const FLAP = K.layer(n);
        let gustT = -9;

        return (t, dt) => {
          if (g.input.taps().length) gustT = t;
          const down = g.input.down && g.input.inside;
          const gust = Math.max(0, 1 - Math.abs(t - gustT - 0.7) / 1.5) + (down ? 0.75 : 0);
          const breeze = clamp(0.45 + 0.3 * Math.sin(t * 1.1) + gust * 0.7, 0, 1);
          d.set(base);

          // Corner billowing strongly in high-altitude wind
          const k = 6 + breeze * 8, Cx = xr1 - 0.5, Cy = by1L - 0.5, Ax = Cx - k, Ay = Cy, Bx = Cx - k * (xr1 - xr0) / (by1L - by0L), By = Cy - k;
          const ex = Bx - Ax, ey = By - Ay, sideC = ex * (Cy - Ay) - ey * (Cx - Ax);
          for (let y = Math.max(0, Math.floor(By) - 1); y < by1L; y++) for (let x = Math.max(0, Math.floor(Math.min(Ax, Bx)) - 1); x < n; x++) {
            const i = y * n + x;
            if (inB[i] && (ex * (y + 0.5 - Ay) - ey * (x + 0.5 - Ax)) * sideC > 0) d[i] = bg.d[i];
          }
          const mx = (Ax + Bx) / 2, my = (Ay + By) / 2, vx = Cx - mx, vy = Cy - my, th = (0.4 + breeze * 0.75) * Math.PI * 0.62;
          const Tx = mx + vx * Math.cos(th) - vy * 0.15 * Math.sin(th), Ty = my + vy * Math.cos(th) - Math.hypot(vx, vy) * Math.sin(th) * 0.95;
          X.poly(FLAP, [Ax, Ay + 0.5, Bx, By, Tx, Ty], () => SSET.cl[3]);
          K.commit(g, FLAP, ink);
          stamp(d, objS);

          // Sky Cast: Paper Planes, Hot Air Balloons, or Swallows
          const windX = down ? (g.input.x - 0.5) * 16 : 0;
          for (const f of flyers) {
            const fx = Math.round(((f.x + t * (f.sp + windX * 0.4)) % n + n) % n);
            const fy = Math.round(f.y + Math.sin(t * 2 + f.ph) * 2.5);
            if (castK === 'Paper Planes') {
              put(g, fx + 2, fy, WHITE); put(g, fx + 1, fy, WHITE); put(g, fx, fy, SSET.cl[2]);
              put(g, fx, fy - 1, WHITE); put(g, fx - 1, fy - 1, SSET.cl[1]); put(g, fx, fy + 1, SSET.cl[0]);
            } else if (castK === 'Sky Balloons') {
              K.ell(g, fx, fy, 2.4, 2.8, (x, y, nx, ny) => nx < 0 ? WHITE : f.col);
              put(g, fx, fy + 3, ink); put(g, fx, fy + 4, WICKER[2]);
            } else {
              const flp = (t * 7 | 0) & 1;
              put(g, fx, fy, ink); put(g, fx - 1, fy - flp, ink); put(g, fx + 1, fy - flp, ink); put(g, fx - 2, fy - (flp ? 1 : 0), SSET.ink);
            }
          }
          // Interactive drifting cloud trail on drag
          if (down) {
            const px = Math.round(g.input.x * n), py = Math.round(g.input.y * n);
            K.ell(g, px, py, 3, 2, () => SSET.cl[3]);
          }
        };
      }

      // ---- STANDARD PICNIC ----
      const rf = rareOf(g, 'Picnic', 'Four-Leaf Clover', 'Picnic Hedgehog');
      T(g, 'Setting', setK);
      T(g, 'Blanket', blK);
      T(g, 'Feast', feastK);
      T(g, 'Drink', drinkK);
      T(g, 'Visitor', visK);
      T(g, 'Rare Find', rf.label);

      const H = PSETTINGS[setK], key = H.key, amb = H.amb, ink = hx('#241416');
      const BL = BLANKETS[blK], GR = H.grass, FL = H.flower;

      // Meadow / Lakeside / Autumn / Twilight terrain
      const bg = { n, d: new Uint32Array(n * n) };
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        if (H.lake && (x + y * 1.15 < 21 + Math.sin(x * 0.4 + seed) * 2)) {
          const shore = x + y * 1.15 > 18.5;
          bg.d[y * n + x] = shore ? hx('#8ab4c8') : ((x + y) % 5 === 0 ? hx('#58a4dc') : hx('#3882c0'));
          continue;
        }
        const hv = K.hash(x, y, seed + 1), streak = Math.floor((x + y * 0.5 + 100) / 8) & 1;
        let c = streak ? GR[2] : mix(GR[2], GR[3], 0.3);
        if (hv < 0.04) c = GR[1];
        bg.d[y * n + x] = c;
      }
      for (let k = 0; k < 65; k++) {
        const x = R.int(1, n - 2), y = R.int(1, n - 2);
        if (H.lake && x + y * 1.15 < 22) continue;
        put(bg, x, y, GR[3]); put(bg, x - 1, y + 1, GR[3]); put(bg, x + 1, y + 1, GR[3]); put(bg, x, y + 1, GR[1]);
      }

      const by1 = 46, xl0 = 6 + off, xr0 = 44 + off, xl1 = 3 + off, xr1 = 47 + off;
      const NU = 7, NV = 6, LIGHT = mix(BL[3], BL[4], 0.6);
      const uvAt = (x, y) => { const v = (y + 0.5 - by0) / (by1 - by0), xl = lerp(xl0, xl1, v), xr = lerp(xr0, xr1, v); return [(x + 0.5 - xl) / (xr - xl), v]; };
      const blCol = (u, v) => {
        if (blK === 'Sage Stripe') {
          const st = Math.floor(u * 14);
          return st % 4 === 0 ? BL[1] : st % 4 === 1 ? BL[2] : LIGHT;
        }
        if (blK === 'Blue Tartan') {
          const cu = Math.floor(u * NU) & 1, cv = Math.floor(v * NV) & 1;
          if (Math.abs((u * NU) % 1 - 0.5) < 0.08 || Math.abs((v * NV) % 1 - 0.5) < 0.08) return hx('#e8c254');
          return cu && cv ? BL[0] : cu || cv ? BL[1] : BL[3];
        }
        if (blK === 'Patchwork') {
          const pu = Math.floor(u * 5), pv = Math.floor(v * 4);
          const idx = (pu * 3 + pv * 2) % 5;
          return BL[idx];
        }
        const cu = Math.floor(u * NU) & 1, cv = Math.floor(v * NV) & 1;
        return cu && cv ? BL[1] : cu || cv ? BL[2] : LIGHT;
      };

      // Objects on blanket drawn once into sprite + shadow mask
      const L = K.layer(n), shadowM = new Uint8Array(n * n);
      const shadowOf = () => { for (let y = n - 1; y >= 0; y--) for (let x = n - 1; x >= 0; x--) if (L.d[y * n + x]) for (const [ox2, oy2] of [[1, 1], [2, 1], [2, 2]]) { const xx = x + ox2, yy = y + oy2; if (xx < n && yy < n) shadowM[yy * n + xx] = 1; } };

      // Wicker hamper with open lid & plump scored artisan boule loaf (fixes thin stick look!)
      const kx0 = 8 + off, kx1 = kx0 + 14, ky = 19;
      for (let y = ky - 9; y < ky - 3; y++) { const ins = (ky - 3 - y) > 3 ? 1 : 0; for (let x = kx0 + ins; x <= kx1 - ins; x++) { const strap = x === kx0 + 3 || x === kx1 - 3; put(L, x, y, strap ? hx('#6a3a1e') : y === ky - 9 ? WICKER[4] : (((x + (y & 1) * 2) >> 1) & 1) ? WICKER[3] : WICKER[2]); } }
      for (let x = kx0; x <= kx1; x++) { put(L, x, ky - 3, WICKER[1]); put(L, x, ky - 2, hx('#2e1a10')); put(L, x, ky - 1, hx('#2e1a10')); }
      // Plump golden scored bread loaf peeking out of hamper
      K.ell(L, kx1 - 3.5, ky - 3.5, 4.2, 2.8, (x, y, nx, ny) => {
        const score = Math.abs(nx * 2 + ny) < 0.22 || Math.abs(nx * 2 + ny - 0.85) < 0.2;
        return score ? hx('#f6de9c') : ny < -0.25 ? hx('#e8aa54') : ny > 0.4 ? hx('#9c5c20') : hx('#c88234');
      });
      for (let y = ky; y < ky + 7; y++) for (let x = kx0; x <= kx1; x++) {
        const row = (y - ky) >> 1, stake = (x - kx0) % 3 === 0;
        put(L, x, y, y === ky ? WICKER[4] : y === ky + 6 ? WICKER[1] : stake ? WICKER[1] : (row & 1) ? WICKER[2] : WICKER[3]);
      }
      for (let y = ky - 1; y < ky + 4; y++) for (let x = kx0 + 2 + (y - ky + 1); x <= kx0 + 7 - (y > ky + 1 ? y - ky - 1 : 0); x++) put(L, x, y, ((x + y) & 1) ? hx('#fbf6ea') : y < ky + 1 ? hx('#fbf6ea') : hx('#e8e0d0'));

      // Drink prop (Lemonade, Iced Tea pitcher, Cider bottle, or Retro Thermos)
      const btx = 37 + off, bty = 9;
      if (drinkK === 'Thermos') {
        const th = pal('#7a1c22 #b8323a #e85a50 #f4e6d0 #ffffff');
        K.lathe(L, btx, bty, bty + 14, v => v < 0.2 ? 2.6 : 3.4, th, -0.5);
        for (let y = bty + 5; y < bty + 8; y++) for (let x = btx - 3; x <= btx + 3; x++) put(L, x, y, th[3]);
        rect(L, btx + 4, bty + 9, 4, 5, hx('#e6e2da'));
      } else if (drinkK === 'Iced Tea') {
        const tea = pal('#5a240c #9c4618 #d2722a #f2a84e #ffe09a');
        K.lathe(L, btx, bty + 1, bty + 14, v => v < 0.25 ? 2.8 : 3.8 - v * 0.4, tea, -0.5);
        for (let y = bty + 4; y < bty + 11; y++) put(L, btx + 4, y, hx('#c8dce4'));
        put(L, btx - 1, bty + 2, hx('#4ca038')); put(L, btx, bty + 1, hx('#70c452'));
      } else if (drinkK === 'Cider') {
        const cid = pal('#16381e #285c30 #468646 #84be74 #d8f0c8');
        K.lathe(L, btx, bty, bty + 14, v => v < 0.28 ? 1.2 : v < 0.45 ? 1.2 + (v - 0.28) * 14 : 3.6, cid, -0.6);
        for (let y = bty + 7; y < bty + 10; y++) for (let x = btx - 3; x <= btx + 2; x++) put(L, x, y, hx('#f4e8d0'));
      } else {
        const LEM = pal('#8a6a10 #d8b02a #f4d65a #fff09a #fffce8'), GLASS = pal('#5a7a70 #9ac0b4 #d8eee6 #f6fffa');
        K.lathe(L, btx, bty, bty + 14, v => v < 0.26 ? 1.2 : v < 0.42 ? 1.2 + (v - 0.26) * 15 : 3.6, [LEM[1], LEM[1], LEM[2], LEM[3], LEM[4]], -0.6);
        for (let y = bty + 7; y < bty + 10; y++) for (let x = btx - 3; x <= btx + 2; x++) put(L, x, y, y === bty + 7 ? hx('#fffaf0') : hx('#f2ead6'));
        put(L, btx - 1, bty + 8, hx('#f0c020')); put(L, btx, bty + 8, hx('#58a040'));
        rect(L, btx - 1, bty - 2, 2, 2, hx('#eae6de'));
        const gx = btx + 6, gy = bty + 8;
        for (let y = gy; y < gy + 6; y++) for (let x = gx - 2; x <= gx + 2; x++) put(L, x, y, y === gy ? GLASS[3] : x === gx - 2 ? GLASS[2] : y < gy + 2 ? LEM[3] : LEM[2]);
        put(L, gx + 2, gy - 1, LEM[4]); put(L, gx + 3, gy - 1, hx('#f0d040'));
      }

      // Secondary bowl + Main Feast board (4 structurally distinct feasts!)
      const sbx = (swap ? 15 : 32) + off, sby = swap ? 36 : 29;
      const swx = (swap ? 31 : 16) + off, swy = swap ? 30 : 37;
      const BOWL = pal('#2a4a78 #4a74b0 #8ab0dc #e8f0f8');
      const board = pal('#6a4020 #9a6a38 #c49456 #e0b878');

      if (feastK === 'Watermelon') {
        // Platter of bright crimson watermelon wedges with green rinds & black seeds + cherry bowl
        K.ell(L, swx, swy, 9.5, 5.5, (x, y, nx, ny) => nx * nx + ny * ny > 0.78 ? hx('#fffaf0') : hx('#dce4ec'));
        for (const [ox, oy] of [[-3, -1], [2, 1]]) {
          for (let r = -3; r <= 2; r++) for (let q = -4; q <= 4; q++) {
            const rr = (q * q) / 16 + ((r + 3) * (r + 3)) / 25;
            if (rr > 1 || r < -2) continue;
            let c = rr > 0.78 ? hx('#348436') : rr > 0.68 ? hx('#d8ecc4') : hx('#e63a42');
            if (rr < 0.55 && ((q + r * 3) % 4 === 0)) c = hx('#241418');
            put(L, swx + ox + q, swy + oy + r, c);
          }
        }
        K.ell(L, sbx, sby, 6.2, 4.2, (x, y, nx, ny) => nx * nx + ny * ny > 0.65 ? BOWL[3] : hx('#5a1020'));
        for (const [ox, oy] of [[-2, -1], [1, -2], [3, 0], [-1, 1], [1, 1]]) { put(L, sbx + ox, sby + oy, hx('#c81c2c')); put(L, sbx + ox, sby + oy - 1, hx('#ff8a88')); }
      } else if (feastK === 'Cheese Board') {
        // Wooden board with golden Swiss cheese wedge & purple grape cluster
        for (let y = swy - 5; y <= swy + 5; y++) for (let x = swx - 9; x <= swx + 9; x++) put(L, x, y, y === swy - 5 ? board[3] : y === swy + 5 ? board[0] : board[2]);
        for (let r = 0; r < 6; r++) for (let q = 0; q <= r + 4; q++) {
          const hole = (q === 3 && r === 3) || (q === 6 && r === 4);
          put(L, swx - 7 + q, swy - 3 + r, hole ? hx('#c88a20') : r === 0 ? hx('#fff09c') : hx('#f2c844'));
        }
        for (const [ox, oy] of [[3, -2], [5, -2], [4, -1], [6, -1], [3, 0], [5, 0], [4, 1], [5, 2]]) K.ell(L, swx + ox, swy + oy, 1.3, 1.2, (x, y, nx, ny) => nx < 0 ? hx('#9658b4') : hx('#5a2678'));
        K.ell(L, sbx, sby, 6, 4.2, (x, y, nx, ny) => nx * nx + ny * ny > 0.68 ? BOWL[3] : hx('#f4e8d4'));
        for (const [ox, oy] of [[-2, 0], [1, -1], [2, 1]]) K.ell(L, sbx + ox, sby + oy, 1.6, 1.4, () => hx('#d8a052'));
      } else if (feastK === 'Berry Pie') {
        // Lattice-crust golden berry pie in a scalloped dish + berry bowl
        K.ell(L, swx, swy, 8.5, 5.8, (x, y, nx, ny) => {
          const r = nx * nx + ny * ny;
          if (r > 0.78) return hx('#f6f2e8');
          if (r > 0.62) return ny < 0 ? hx('#ecc068') : hx('#b8782c');
          const lat = ((x + y) % 3 === 0) || ((x - y + 60) % 3 === 0);
          return lat ? hx('#dca048') : hx('#741c34');
        });
        K.ell(L, sbx, sby, 6.2, 4.2, (x, y, nx, ny) => nx * nx + ny * ny > 0.65 ? BOWL[3] : hx('#6a1018'));
        const BS = K.spr(['.g.', 'rhr', 'rrr', '.d.']);
        for (const [ox2, oy2] of [[-3, -1], [0, -2], [2, -1], [-1, 1], [2, 1]]) K.blit(L, BS, sbx + ox2 - 1, sby + oy2 - 1.5, { g: hx('#3a8a2e'), r: BERRY[2], h: BERRY[4], d: BERRY[1] });
      } else {
        // Classic Sandwiches + Bowl of Strawberries
        K.ell(L, sbx, sby, 7, 4.8, (x, y, nx, ny) => { const r = nx * nx + ny * ny; return r > 0.7 ? (ny < 0 ? BOWL[3] : BOWL[2]) : r > 0.5 ? BOWL[1] : hx('#6a1018'); });
        const BS = K.spr(['.g.', 'rhr', 'rrr', '.d.']);
        for (const [ox2, oy2] of [[-4, -2], [-1, -3], [2, -2], [-3, 0], [0, -0.5], [3, 0], [-1, 1.5]]) K.blit(L, BS, sbx + ox2 - 1, sby + oy2 - 1.5, { g: hx('#3a8a2e'), r: BERRY[2], h: BERRY[4], d: BERRY[1] });
        for (let y = swy - 6; y <= swy + 5; y++) for (let x = swx - 9; x <= swx + 9; x++) { if ((y === swy - 6 || y === swy + 5) && (x === swx - 9 || x === swx + 9)) continue; put(L, x, y, y === swy - 6 ? board[3] : y === swy + 5 ? board[0] : (x * 2 + y * 5) % 11 === 0 ? board[1] : board[2]); }
        const crustC = hx('#b07030'), breadC = hx('#f4e0b0'), breadL = hx('#fff4d4');
        const S = 11, ox0 = swx - 7, oy0 = swy - 5;
        for (let r = 0; r < S - 1; r++) for (let q = 0; q < S + 2; q++) {
          const a2 = q - r * (S + 2) / (S - 1);
          let x = ox0 + q, y = oy0 + r, c;
          if (Math.abs(a2) < 1.1) continue;
          const up = a2 > 0; if (up) { x += 1; y -= 1; }
          const near = Math.abs(a2) < 2.6, cutTone = Math.abs(a2) < 1.9;
          const crust = up ? (r === 0 || q === S + 1) : (q === 0 || r === S - 2);
          c = crust ? crustC : near ? (cutTone ? ((q + r) % 3 === 0 ? hx('#e04a3a') : hx('#5aac3c')) : hx('#f2c43a')) : (q + r) % 4 === 0 ? breadL : breadC;
          put(L, x, y, c);
        }
      }

      // Warm picnic lantern on blanket if Twilight setting!
      const lnx = 26 + off, lny = 23;
      if (H.lantern) {
        K.ell(L, lnx, lny, 3.2, 4.0, (x, y, nx, ny) => nx * nx + ny * ny < 0.35 ? hx('#fff8cc') : hx('#ffae40'));
        rect(L, lnx - 2, lny - 4, 5, 1, hx('#3a2418')); rect(L, lnx - 2, lny + 4, 5, 1, hx('#3a2418'));
      }

      shadowOf();
      const objS = grab(n, L, ink);
      const crumbs = swap ? [[swx - 5, swy + 6], [swx - 3, swy + 7], [swx - 6, swy + 8]] : [[swx + 11, swy + 4], [swx + 12, swy + 6], [swx + 10, swy + 7]];

      // Wildflowers around meadow
      const flowers = [];
      for (let k = 0; k < 80 && flowers.length < 14; k++) {
        const x = R.int(1, n - 2), y = R.int(1, n - 2), [u, v] = uvAt(x, y);
        if (u > -0.1 && u < 1.1 && v > -0.1 && v < 1.08) continue;
        if (H.lake && x + y * 1.15 < 23) continue;
        flowers.push({ x, y, ph: R.range(0, TAU) });
      }
      // Ant path
      const path = swap ? [[-3, 49], [4, 46], [13, 44], [22, 43], [swx - 4, swy + 6]] : [[-3, 49], [3, 47], [8, 45], [14, 44], [swx + 10, swy + 5]];
      const segs = []; let plen = 0;
      for (let k = 1; k < path.length; k++) { const l = Math.hypot(path[k][0] - path[k - 1][0], path[k][1] - path[k - 1][1]); segs.push([path[k - 1], path[k], plen, l]); plen += l; }
      const along = s => { s = clamp(s, 0, plen); for (const [a, b, s0, l] of segs) if (s <= s0 + l) { const k = (s - s0) / l; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; } return path[path.length - 1]; };
      const antN = g.home ? 6 : R.int(5, 8);
      const ants = Array.from({ length: antN }, (_, k) => ({ o: k / antN, back: k % 3 === 2 }));
      const bfly = { c: R.pick([[hx('#f8f0a0'), hx('#d8b030')], [hx('#f4f4ff'), hx('#b8b8d8')], [hx('#ffb070'), hx('#d86a2a')]]), ph: R.range(0, TAU) };
      const driftPts = Array.from({ length: 10 }, () => ({ x: R.range(0, n), y: R.range(0, n), sp: R.range(3, 7), ph: R.range(0, TAU) }));

      // Static precomputed base: grass + blanket + object shadows (+ Twilight lantern pool!)
      const base = new Uint32Array(n * n), inB = new Uint8Array(n * n);
      base.set(bg.d);
      for (let y = Math.max(0, by0); y < Math.min(n, by1); y++) for (let x = 0; x < n; x++) {
        const [u, v] = uvAt(x, y);
        if (u < 0 || u >= 1 || v < 0 || v >= 1) continue;
        inB[y * n + x] = 1;
        let c = blCol(u, v);
        if (H.lantern) {
          const lit = clamp(1 - Math.hypot(x - lnx, y - lny) / 22, 0, 1);
          c = mix(mix(c, amb, 0.58), key, lit * 0.62);
        }
        base[y * n + x] = c;
      }
      for (let i = 0; i < n * n; i++) if (shadowM[i]) base[i] = mix(X.shade(base[i], 0.78), amb, 0.22);

      const FLAP = K.layer(n), FLAPM = mix(BL[3], BL[2], 0.5);
      const GLINT = [WHITE, hx('#fff6c0')], CRUMB = [hx('#f4e2b8'), hx('#c89a5a')], ANT = [hx('#381a18'), hx('#5a2c24'), hx('#d8c8b0')], FLS = mix(FL[0], amb, 0.35);
      const extraCrumbs = [], swirlPetals = [];
      let gustT = -9, tapK = 0, robinHopT = -9;

      return (t, dt) => {
        for (const tp of g.input.taps()) {
          gustT = t; tapK++; robinHopT = t;
          const tx = Math.round(tp.x * n), ty = Math.round(tp.y * n);
          if (tx >= 0 && tx < n && ty >= 0 && ty < n && inB[ty * n + tx]) {
            if (extraCrumbs.length >= 6) extraCrumbs.shift();
            extraCrumbs.push([tx, ty]);
          }
          for (let k = 0; k < 6; k++) swirlPetals.push({ x: tx, y: ty, vx: (K.hash(tapK, k, seed) - 0.5) * 18 + 6, vy: (K.hash(k, tapK, seed) - 0.5) * 14 - 4, t0: t });
        }
        const down = g.input.down && g.input.inside;
        const gxIn = g.input.x * n, gyIn = g.input.y * n;
        const gust = Math.max(0, 1 - Math.abs(t - gustT - 0.7) / 1.5) + (down ? 0.65 : 0);
        const breeze = clamp(0.4 + 0.3 * Math.sin(t * 0.9) + 0.18 * Math.sin(t * 2.3 + 1) + 0.12 * Math.sin(t * 0.37) + gust * 0.85, 0, 1);
        d.set(base);

        // Shimmering lake ripples
        if (H.lake) {
          for (let k = 0; k < 5; k++) {
            const rx = Math.round((k * 4 + t * 2) % 14), ry = 2 + k * 3;
            if (rx + ry * 1.15 < 17) { put(g, rx, ry, hx('#b8e4fc')); put(g, rx + 1, ry, hx('#7cc0ec')); }
          }
        }
        // Flowers nodding in the breeze
        for (const f of flowers) {
          const x = f.x + Math.round(Math.sin(t * 2 + f.ph + f.x * 0.2) * breeze * 1.3), y = f.y;
          put(g, f.x, y + 1, GR[1]); put(g, x, y, FL[1]); put(g, x - 1, y, FL[0]); put(g, x + 1, y, FL[0]); put(g, x, y - 1, FL[0]); put(g, x, y + 1, FLS);
        }
        // Blanket corner lifting off the grass
        const k = 6 + breeze * 8, Cx = xr1 - 0.5, Cy = by1 - 0.5, Ax = Cx - k, Ay = Cy, Bx = Cx - k * (xr1 - xr0) / (by1 - by0), By = Cy - k;
        const ex = Bx - Ax, ey = By - Ay, sideC = ex * (Cy - Ay) - ey * (Cx - Ax);
        for (let y = Math.max(0, Math.floor(By) - 1); y < Math.min(n, by1); y++) for (let x = Math.max(0, Math.floor(Math.min(Ax, Bx)) - 1); x < n; x++) {
          const i = y * n + x;
          if (!inB[i]) continue;
          if ((ex * (y + 0.5 - Ay) - ey * (x + 0.5 - Ax)) * sideC > 0) d[i] = mix(X.shade(bg.d[i], 0.72), amb, 0.2);
        }
        const mx = (Ax + Bx) / 2, my = (Ay + By) / 2, vx = Cx - mx, vy = Cy - my, th = (0.35 + breeze * 0.75) * Math.PI * 0.62;
        const Tx = mx + vx * Math.cos(th) - vy * 0.15 * Math.sin(th), Ty = my + vy * Math.cos(th) - Math.hypot(vx, vy) * Math.sin(th) * 0.95;
        X.poly(FLAP, [Ax, Ay + 0.5, Bx, By, Tx, Ty], (x, y) => { const w = ((x + 0.5 - Ax) * ey - (y + 0.5 - Ay) * ex); return Math.abs(w) < 6 ? BL[2] : (x + y) % 6 === 0 ? FLAPM : BL[3]; });
        K.commit(g, FLAP, BL[0]);

        stamp(d, objS);
        if (Math.sin(t * 1.7) > 0.2) { put(g, btx - 2, bty + 3, GLINT[0]); put(g, btx - 2, bty + 4, GLINT[1]); }
        for (const [cx2, cy2] of crumbs) { put(g, cx2, cy2, CRUMB[0]); put(g, cx2 + 1, cy2, CRUMB[1]); }
        for (const [cx2, cy2] of extraCrumbs) { put(g, cx2, cy2, CRUMB[0]); put(g, cx2 + 1, cy2, CRUMB[1]); put(g, cx2, cy2 - 1, WHITE); }

        // Visitors (Ants & Butterfly, Ladybugs, Robin, or Bumblebees)
        if (visK === 'Ladybugs') {
          for (let j = 0; j < 4; j++) {
            const ph = ((t * 0.08 + j * 0.25) % 1 + 1) % 1;
            const [ax, ay] = along(plen * ph);
            const ix = Math.round(ax), iy = Math.round(ay);
            put(g, ix, iy, hx('#e03028')); put(g, ix + 1, iy, hx('#e03028')); put(g, ix, iy - 1, hx('#ff7868'));
            put(g, ix + 1, iy - 1, ink); put(g, ix - 1, iy, ink);
          }
        } else {
          // Crisp ants with tiny highlight dot for readability against grass
          for (const a of ants) {
            const ph = ((t * 0.06 + a.o) % 1 + 1) % 1, sAt = a.back ? plen * (1 - ph) : plen * ph;
            const [ax, ay] = along(sAt), [bx2] = along(sAt + (a.back ? -1 : 1));
            const dir = bx2 >= ax ? 1 : -1, x = Math.round(ax), y = Math.round(ay), leg = ((t * 8 | 0) + Math.round(a.o * 10)) & 1;
            put(g, x + dir, y, ink); put(g, x, y, ink); put(g, x - dir, y, ANT[0]); put(g, x - 2 * dir, y, ANT[0]);
            put(g, x - dir, y - 1, ANT[2]);
            put(g, x - leg * dir, y + 1, ink);
            if (a.back) { put(g, x + 2 * dir, y, CRUMB[0]); put(g, x + 2 * dir, y - 1, CRUMB[0]); }
          }
        }

        if (visK === 'Robin') {
          const hop = Math.abs(Math.sin(t * 5)) * 1.6 + (t - robinHopT < 0.6 ? 3.5 : 0);
          const rx = Math.round(lerp(42 + Math.sin(t * 0.5) * 4, gxIn, down ? 0.3 : 0));
          const ry = Math.round(44 - hop);
          put(g, rx, ry, hx('#6e5446')); put(g, rx - 1, ry, hx('#6e5446')); put(g, rx + 1, ry, hx('#d85038'));
          put(g, rx, ry - 1, hx('#8a6e5c')); put(g, rx + 1, ry - 1, hx('#5a4236')); put(g, rx + 2, ry - 1, hx('#f0b838'));
          put(g, rx, ry + 1, ink);
        } else if (visK === 'Bumblebees') {
          for (let j = 0; j < 2; j++) {
            const bx = lerp(25 + Math.sin(t * 0.45 + j * 3.1) * 18, gxIn, down ? 0.45 : 0);
            const by = lerp(24 + Math.cos(t * 0.62 + j * 2.2) * 15, gyIn, down ? 0.45 : 0);
            const ix = Math.round(bx), iy = Math.round(by), wf = (t * 10 | 0) & 1;
            put(g, ix - 1, iy, hx('#f4cc38')); put(g, ix, iy, ink); put(g, ix + 1, iy, hx('#f4cc38'));
            put(g, ix, iy - 1 - wf, hx('#eef6ff')); put(g, ix - 1, iy - 1, hx('#d8e8f8'));
          }
        } else {
          // Butterfly dances toward pointer when dragging!
          const bx = lerp(25 + Math.sin(t * 0.21 + bfly.ph) * 22, gxIn, down ? 0.5 : 0);
          const byy = lerp(25 + Math.sin(t * 0.33 + bfly.ph * 2) * 20 + Math.sin(t * 3) * 1.2, gyIn, down ? 0.5 : 0);
          const flap = (t * 6 | 0) & 1, ix = Math.round(bx), iy = Math.round(byy);
          put(g, ix, iy, ink); put(g, ix, iy + 1, ink);
          if (flap) { put(g, ix - 1, iy, bfly.c[0]); put(g, ix + 1, iy, bfly.c[0]); put(g, ix - 2, iy - 1, bfly.c[0]); put(g, ix + 2, iy - 1, bfly.c[0]); put(g, ix - 1, iy + 1, bfly.c[1]); put(g, ix + 1, iy + 1, bfly.c[1]); }
          else { put(g, ix - 1, iy, bfly.c[1]); put(g, ix + 1, iy, bfly.c[1]); put(g, ix - 1, iy - 1, bfly.c[0]); put(g, ix + 1, iy - 1, bfly.c[0]); }
        }

        // Seasonal drift: Cherry petals, Autumn leaves, or Twilight fireflies
        if (H.petals || H.leaves) {
          const pCol = H.petals ? [hx('#ffc8d8'), hx('#ea789a')] : [hx('#e05028'), hx('#f4aa32')];
          for (const p of driftPts) {
            const px = Math.round(((p.x + t * (p.sp + breeze * 4)) % n + n) % n);
            const py = Math.round(((p.y + t * (p.sp * 0.65) + Math.sin(t * 2 + p.ph) * 2) % n + n) % n);
            put(g, px, py, pCol[0]); put(g, px + 1, py, pCol[1]);
          }
        } else if (H.lantern) {
          for (let j = 0; j < 7; j++) {
            const p = driftPts[j];
            if (Math.sin(t * 3 + p.ph) > 0.1) put(g, Math.round((p.x + Math.sin(t + p.ph) * 3 + n) % n), Math.round((p.y + Math.cos(t * 1.2 + p.ph) * 2 + n) % n), hx('#ffe878'));
          }
        }
        // Interactive tap swirl petals & live drag wind streak
        for (let j = swirlPetals.length - 1; j >= 0; j--) {
          const s = swirlPetals[j], a = t - s.t0; if (a > 1.2) { swirlPetals.splice(j, 1); continue; }
          put(g, Math.round(s.x + s.vx * a), Math.round(s.y + s.vy * a), FL[0]);
        }
        if (down) {
          const px = Math.round(gxIn), py = Math.round(gyIn);
          for (let q = -2; q <= 2; q++) put(g, px + q, py + Math.round(Math.sin(t * 8 + q) * 0.8), hx('#fff8e6'));
        }

        // Rare Find (Standard prints only): Tier 1 Four-Leaf Clover / Tier 2 Picnic Hedgehog
        if (rf.tier === 1) {
          // Glowing lucky Four-Leaf Clover tucked in the meadow grass beside the blanket with sparkling dew!
          const cx0 = clamp(swap ? 43 : 7, 5, n - 6), cy0 = 44;
          const clDk = hx('#1a5a32'), clMd = hx('#2e9448'), clHi = hx('#68c86e'), dew = hx('#fff8b8');
          const nod = Math.round(Math.sin(t * 2.2) * 0.6);
          put(g, cx0, cy0 + 2, clDk); put(g, cx0, cy0 + 1, clMd); // stem
          // Four heart-shaped clover leaflets
          put(g, cx0 + nod, cy0 - 2, clHi); put(g, cx0 + nod, cy0 - 1, clMd);
          put(g, cx0 + nod, cy0 + 1, clMd);
          put(g, cx0 - 2 + nod, cy0, clHi); put(g, cx0 - 1 + nod, cy0, clMd);
          put(g, cx0 + 2 + nod, cy0, clHi); put(g, cx0 + 1 + nod, cy0, clMd);
          put(g, cx0 - 1 + nod, cy0 - 1, clHi); put(g, cx0 + 1 + nod, cy0 - 1, clHi);
          put(g, cx0 + nod, cy0, clDk); // center vein
          // Golden dewdrop twinkle
          if (Math.sin(t * 3.8) > -0.2) {
            put(g, cx0 + nod - 1, cy0 - 2, dew);
            if (Math.sin(t * 3.8) > 0.55) { put(g, cx0 + nod + 2, cy0 - 1, WHITE); }
          }
        } else if (rf.tier === 2) {
          // Charming Picnic Hedgehog waddling along the lower grass carrying a stolen red berry on its quills!
          const hx0 = clamp(Math.round(24 + Math.sin(t * 0.65) * 14), 6, n - 7);
          const dir = Math.cos(t * 0.65) >= 0 ? 1 : -1;
          const step = (Math.floor(t * 6) & 1);
          const hy0 = 46 - step;
          const qDk = hx('#3a241c'), qMd = hx('#6e4a38'), qHi = hx('#a87e62'), fc = hx('#e6cca8'), bC = hx('#e03038'), bH = hx('#ffa89a');
          // Quilled rounded back
          rect(g, hx0 - 3, hy0 - 2, 6, 3, qMd);
          put(g, hx0 - 2, hy0 - 3, qDk); put(g, hx0, hy0 - 3, qHi); put(g, hx0 + 2, hy0 - 3, qDk);
          put(g, hx0 - 1, hy0 - 2, qHi); put(g, hx0 + 1, hy0 - 2, qDk);
          // Cream face, dark eye, tiny twitching snout
          put(g, hx0 + dir * 2, hy0 - 1, fc); put(g, hx0 + dir * 3, hy0, fc); put(g, hx0 + dir * 4, hy0, ink);
          put(g, hx0 + dir * 2, hy0 - 1, ink); put(g, hx0 + dir * 2, hy0, fc);
          // Little legs
          put(g, hx0 - 2 + step, hy0 + 1, qDk); put(g, hx0 + 1 - step, hy0 + 1, qDk);
          // Bright red strawberry perched on its quills!
          put(g, hx0 - dir, hy0 - 3, bC); put(g, hx0 - dir, hy0 - 4, bH); put(g, hx0 - dir + 1, hy0 - 3, hx('#3a8a34'));
        }
      };
    },
  });
})();

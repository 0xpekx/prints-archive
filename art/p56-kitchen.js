// Daily issue: from collections-replacements/lab/public/js/p56-kitchen.js (server/tools/import-daily-issue.mjs), its counted pieces only
// Lab · Kitchen: warm things on the stove and the table, as chunky pixel art in the Set 4 way (flat stepped tones,
// 1-cell ink outlines, light that spills), each always gently moving and each answering taps and drags.
(function () {
  'use strict';
  const Math = window.Math;
  const P = window.Proto, U = P.U, X = U.X, K = U.K4, WHITE = 0xffffffff;
  const add = def => P.addPixel(Object.assign({ set: 4, fam: 'Kitchen' }, def));
  const T = (g, k, v) => (g.trait ? g.trait(k, v) : v);
  const { mixPk: mix, shade, put, rect } = X;
  const TAU = Math.PI * 2, hx = K.hx, pal = K.pal, spr = K.spr;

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
  const choose = (g, R, home, opts) => { const v = wpick(R, opts); return g.home ? home : v; };
  const frac = v => v - Math.floor(v);
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const ease = v => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };

  // K.commit limited to a box (x0..x1, y0..y1 inclusive), for small things drawn every frame
  function commitBox(g, L, ink, x0, y0, x1, y1) {
    const { n, d } = g, s = L.d;
    x0 = Math.max(0, x0 | 0); y0 = Math.max(0, y0 | 0); x1 = Math.min(n - 1, Math.ceil(x1)); y1 = Math.min(n - 1, Math.ceil(y1));
    if (ink) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * n + x;
      if (s[i]) continue;
      if ((x > 0 && s[i - 1]) || (x < n - 1 && s[i + 1]) || (y > 0 && s[i - n]) || (y < n - 1 && s[i + n])) d[i] = ink;
    }
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const i = y * n + x; if (s[i]) { d[i] = s[i]; s[i] = 0; } }
  }

  // steam: wisps of pale cells curling up from (x, y0) and thinning out; each wisp {x, ph, per, off}
  function steam(g, wisps, y0, rise, t, col, k = 1) {
    if (k <= 0.02) return;
    const { n, d } = g;
    for (const w of wisps) {
      const life = frac(t / w.per + w.off), fade = Math.sin(life * Math.PI) * k, yb = y0 - life * rise;
      for (let q = 0; q < 14; q++) {
        const y = Math.round(yb - q), x = Math.round(w.x + Math.sin(q * 0.42 + t * 1.1 + w.ph) * (1 + q * 0.18));
        if (y < 0 || y >= n || x < 0 || x >= n || K.hash(q, w.ph * 9 | 0, 3) < q / 20) continue;
        const i = y * n + x;
        d[i] = mix(d[i], col, Math.min(1, 0.9 * fade * (1 - q / 16)));
      }
    }
  }

  // =========================================================================================================
  // 1. PANCAKE STACK
  // Light (Standard): one directional key per setting (morning sun, diner lamp, porch sun, midnight hood light)
  // over a cool/deep ambient; syrup glints and melting butter are the brightest focal highlights.
  // =========================================================================================================
  const SYRUPS = {
    Maple: pal('#2a0c06 #5c1e0a #8e3a10 #c0651e #f4b25e'),
    Honey: pal('#3a1e06 #7a4608 #b87c12 #e4b238 #fff09e'),
    Matcha: pal('#162c1c #2c5834 #4a884c #84bc72 #d0e8b4'),
  };
  const CRUST = pal('#4a200c #7e4018 #b0682a #d4954a #f2ca82');
  const FLUFF = pal('#7a5434 #a87e52 #d2ac74 #f0d6a2');
  const BUTTER = pal('#9a6c1a #e0b848 #f6dc84 #fff6d2');
  const GLINT = hx('#fffce8');
  const CLOTHS = {
    Red: pal('#4a1418 #9c3434 #cc7466 #efdcca'), Blue: pal('#16203e #34548e #7e98c0 #e4e4e2'),
    Green: pal('#142a1c #2e6a44 #82ac84 #e8e6d4'), Linen: pal('#3a3026 #a89478 #c2b092 #d8cbb0'),
  };
  const PWALLS = {
    Blue: pal('#181a32 #2c3854 #465a72 #6a7d8c'), Sage: pal('#16221c #2c4036 #485e50 #6a806c'),
    Plum: pal('#241828 #3e2b40 #5a4258 #7c6278'), Teal: pal('#102226 #1e3b42 #32545c #52747c'),
  };
  const PLATES = {
    'Blue Rim': { b: pal('#3a3e50 #868c9e #c8ccd6 #f2f0ea'), band: hx('#3d6bb0') },
    Cream: { b: pal('#463a2c #9e8e74 #d6c8aa #f4ebd2'), band: hx('#b98a4a') },
    Green: { b: pal('#283a30 #62846e #9ebea6 #d2e6d8'), band: hx('#2c6a4a') },
    Stoneware: { b: pal('#2a2628 #544e52 #827a7e #b0a8aa'), band: hx('#c06a3a') },
  };

  // Helper: draw a pancake stack layer + mask (reused by standard and legendaries with custom ramps)
  function buildStack(n, cakes, th, crust, fluff, ink, seed, opts = {}) {
    const Lr = K.layer(n);
    const eOf = (c, x) => { const u = (x + 0.5 - c.x) / c.rx; return u * u < 1 ? c.ry * Math.sqrt(1 - u * u) : -1; };
    for (const c of cakes) {
      for (let x = Math.floor(c.x - c.rx); x <= Math.ceil(c.x + c.rx); x++) {
        const e = eOf(c, x); if (e < 0 || x < 0 || x >= n) continue;
        const u = (x + 0.5 - c.x) / c.rx, lit = -u * 0.9 + 0.25, edge = Math.abs(u) > 0.92;
        const y0 = Math.round(c.y + e);
        for (let r = 0; r < th; r++) {
          const y = y0 + r; if (y < 0 || y >= n || (edge && r === th - 1)) continue;
          let col = r === 0 ? (lit > 0.55 ? crust[3] : lit > -0.2 ? crust[2] : crust[1])
            : r === th - 1 ? (lit > 0.5 ? crust[2] : crust[1])
              : (lit > 0.55 ? fluff[3] : lit > -0.25 ? fluff[2] : fluff[1]);
          if (opts.hatch && u > 0.35 && ((x + y) & 1)) col = crust[0];
          if (opts.fissure && r === 1 && K.hash(x, y, seed) < 0.28) col = opts.fissure;
          put(Lr, x, y, col);
        }
        for (let y = Math.round(c.y - e); y < y0; y++) {
          const nx = (x + 0.5 - c.x) / c.rx, ny = (y + 0.5 - c.y) / c.ry, r = Math.hypot(nx, ny);
          const spot = K.hash(x >> 1, y, seed) < 0.18;
          let col = r > 0.84 ? (nx < 0.2 ? crust[4] : crust[3]) : spot ? crust[3] : nx + ny < -0.55 ? crust[3] : crust[2];
          if (opts.hatch && nx > 0.38 && ((x + y) & 1)) col = crust[1];
          put(Lr, x, y, col);
        }
      }
    }
    const img = new Uint32Array(n * n), mask = new Uint8Array(n * n), tmp = { n, d: new Uint32Array(n * n) };
    for (let i = 0; i < n * n; i++) if (Lr.d[i]) mask[i] = 1;
    K.commit(tmp, Lr, ink);
    const idx = [];
    for (let i = 0; i < n * n; i++) if (tmp.d[i]) { img[i] = tmp.d[i]; mask[i] = 1; idx.push(i); }
    return { img, mask, idx, eOf };
  }

  add({
    name: 'Pancake Stack', countTraits: ["Topping","Garnish","Rare Find"], seed: 0, sizes: [50], fps: 12,
    interactive: 'Tap to drop butter & splash syrup; hold & drag to aim a live syrup pour.',
    recipe: 'A warm stack of pancakes across four breakfast settings (Morning Sun, Diner Booth, Porch Breeze, Midnight Snack) with berries, banana, honeycomb, whipped cream or matcha glaze, melting butter, glossy syrup drips and steam. Tap to drop a fresh butter pat and syrup splash; hold and drag to steer a live syrup stream across the stack.',
    make(R, U, g) {
      const { n, d } = g;
      const leg = legOf(g, 'Pancake Stack', ['Celestial Diner', 'Quasar Stack', 'Molten Forge']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');

      // ================= LEGENDARY 0: CELESTIAL DINER =================
      if (leg && leg.id === 0) {
        const LR = leg.R;
        const nebK = wpick(LR, [['Amethyst', 3], ['Teal Drift', 3], ['Rose Dusk', 3]]);
        const orbK = wpick(LR, [['Comet Berries', 3], ['Saturn Ring', 3], ['Twin Moons', 3]]);
        const glzK = wpick(LR, [['Solar Gold', 3], ['Cyan Comet', 3], ['Nova Rose', 3]]);
        T(g, 'Nebula', nebK); T(g, 'Orbit', orbK); T(g, 'Glaze', glzK);
        const NEBS = {
          Amethyst: { sky: pal('#09071a #140f32 #261a52 #462a78 #7848a8'), band: hx('#9a62d8') },
          'Teal Drift': { sky: pal('#06101c #0c2234 #163c54 #266078 #4292a8'), band: hx('#58b8cc') },
          'Rose Dusk': { sky: pal('#14081a #2c102e #4e1c48 #7a3062 #b45484'), band: hx('#e07aa0') },
        }[nebK];
        const GLZ = {
          'Solar Gold': pal('#4a2006 #9a4a10 #df8a22 #ffd45a #fff6c8'),
          'Cyan Comet': pal('#0c2844 #185884 #2e98c4 #78dcfa #e4fbff'),
          'Nova Rose': pal('#440c28 #8c1e52 #d44680 #ff8eb8 #ffe4f0'),
        }[glzK];
        const CR = pal('#3a1c14 #6e3824 #a45e38 #d69054 #f8ca88');
        const FL = pal('#583c36 #886258 #bc907e #e6c2aa');
        const ink = hx('#140c24'), seed = LR.int(1, 999);
        const cx = Math.round(n / 2 + LR.range(-2, 2)), plateY = 40, baseY = plateY - 0.5;
        const count = LR.pick([4, 5, 6]), th = 3;
        const bg = { n, d: new Uint32Array(n * n) };
        const bandAng = LR.range(-0.4, 0.4), bandY = LR.range(10, 22);
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          const dy = Math.abs(y - (bandY + (x - n / 2) * bandAng));
          const v = dy < 4 ? 3 : dy < 9 ? 2 : dy < 16 ? 1 : 0;
          const dth = X.dith4(x, y) > 0.5 ? 1 : 0;
          bg.d[y * n + x] = NEBS.sky[Math.min(4, v + (dy < 12 && dth ? 1 : 0))];
        }
        // Subtle horizon grid lines in lower space
        for (let y = 34; y < n; y += 3) for (let x = 0; x < n; x++) bg.d[y * n + x] = mix(bg.d[y * n + x], NEBS.band, 0.18);
        // Twin moons if chosen
        if (orbK === 'Twin Moons') {
          const m1x = LR.int(7, 13), m1y = LR.int(7, 13), m2x = LR.int(37, 43), m2y = LR.int(6, 12);
          K.ell(bg, m1x, m1y, 3.6, 3.6, (x, y, nx, ny) => nx + ny < -0.5 ? GLZ[4] : nx + ny < 0.4 ? GLZ[3] : NEBS.sky[2]);
          K.ell(bg, m2x, m2y, 2.3, 2.3, (x, y, nx, ny) => nx + ny < -0.3 ? hx('#f6f2ff') : NEBS.sky[3]);
        }
        // Twinkling stars
        const stars = Array.from({ length: 24 }, () => ({ x: LR.int(1, n - 2), y: LR.int(1, 34), ph: LR.range(0, TAU), sp: LR.range(1.2, 3), c: LR.pick([hx('#fff6d8'), hx('#cfe8ff'), GLZ[3]]) }));
        // Floating chrome saucer plate + glow beneath
        K.glow(bg, cx, plateY + 3, 18, GLZ[2], 3, 0.42);
        const Lr = K.layer(n);
        const CH = pal('#2a2840 #686a88 #a8b0cc #eef2ff');
        K.ell(Lr, cx, plateY + 1.5, 21, 5.8, () => CH[1]);
        K.ell(Lr, cx, plateY, 21, 5.8, (x, y, nx, ny) => {
          const r = Math.hypot(nx, ny), lit = -nx * 0.8 - ny * 0.4;
          if (r > 0.86) return lit > 0.3 ? CH[3] : CH[2];
          if (r > 0.78) return GLZ[3];
          return lit > 0.35 ? CH[3] : lit < -0.4 ? CH[1] : CH[2];
        });
        K.commit(bg, Lr, ink);
        const cakes = [];
        for (let i = 0; i < count; i++) cakes.push({ x: cx + (i === count - 1 ? 0 : Math.round(LR.range(-1.3, 1.3))), rx: 13 + LR.range(-0.6, 0.7), ry: 4.8, y: baseY - (i + 1) * th });
        const top = cakes[count - 1];
        const ST = buildStack(n, cakes, th, CR, FL, ink, seed);
        const slots = Array.from({ length: 6 }, (_, k) => {
          const u = -0.75 + 1.5 * (k + 0.5) / 6;
          const x = Math.round(top.x + u * top.rx), y0 = Math.round(top.y + ST.eOf(top, x));
          let yb = y0; for (let yy = y0; yy < n; yy++) if (ST.mask[yy * n + x]) yb = yy;
          const max = Math.max(3, yb - y0 + 1);
          const initL = (k % 2 === 0 ? LR.range(0.15, 0.45) : LR.range(0.45, 0.88)) * max;
          return { x, y0, max, L: initL, Lt: initL, bead: -99, ph: LR.range(0, 10) };
        });
        const motes = Array.from({ length: 14 }, (_, k) => ({ x: top.x + LR.range(-13, 13), ph: k / 14, sp: LR.range(0.18, 0.35), drift: LR.range(-2, 2) }));
        const flares = [];
        let tapN = 0, pourT = -1, pourX = top.x, nextPour = 1.0;
        const triggerFlare = (x, y, t) => {
          tapN++;
          pourT = t; pourX = clamp(Math.round(x), top.x - 10, top.x + 10);
          for (let j = 0; j < 7; j++) {
            const a = K.hash(tapN, j, 11) * TAU, sp = 7 + K.hash(j, tapN, 17) * 10;
            flares.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 5, t0: t, life: 0.75 });
          }
          for (const sl of slots) if (Math.abs(sl.x - pourX) < 7) { sl.Lt = Math.min(sl.max, sl.L + 7); sl.bead = 0; }
        };
        return (t, dt) => {
          dt = dt || 1 / 12;
          for (const tp of g.input.taps()) triggerFlare(tp.x * n, tp.y * n, t);
          const drag = g.input.down && g.input.inside;
          if (drag) {
            pourT = t; pourX = clamp(Math.round(g.input.x * n), top.x - 12, top.x + 12);
            for (const sl of slots) if (Math.abs(sl.x - pourX) < 5) sl.Lt = Math.min(sl.max, sl.L + dt * 9);
          } else if (pourT < 0 && t > nextPour) { pourT = t; pourX = top.x + Math.round(Math.sin(t) * 5); nextPour = t + 8; }
          const pt = pourT >= 0 ? t - pourT : -1;
          if (!drag && pt > 2.6) pourT = -1;
          d.set(bg.d);
          // Stars twinkle
          for (const s of stars) {
            const b = Math.sin(t * s.sp + s.ph);
            if (b > -0.2) put(g, s.x, s.y, b > 0.65 ? WHITE : s.c);
          }
          // Back half of Saturn ring if orbK === 'Saturn Ring'
          const bob = Math.round(Math.sin(t * 1.4) * 1);
          if (orbK === 'Saturn Ring') {
            for (let a = 0; a < 48; a++) {
              const an = Math.PI + (a / 48) * Math.PI, rx = Math.round(cx + Math.cos(an) * 20), ry = Math.round(top.y + 4 + bob + Math.sin(an) * 4.5 + Math.cos(an) * 2.5);
              put(g, rx, ry, (a & 1) ? GLZ[2] : GLZ[3]);
            }
          }
          // Pool of glowing glaze on plate
          K.ell(g, top.x, baseY + 0.5, top.rx + 3, 5.2, (x, y, nx, ny) => Math.hypot(nx, ny) > 0.82 ? GLZ[3] : GLZ[2]);
          // Stack (gently levitating)
          for (const i of ST.idx) { const j = i + bob * n; if (j >= 0 && j < n * n) d[j] = ST.img[i]; }
          // Glowing glaze cap on top
          K.ell(g, top.x, top.y + bob, top.rx * 0.92, top.ry * 0.92, (x, y, nx, ny) => {
            const r = Math.hypot(nx, ny);
            return r > 0.86 ? GLZ[1] : nx + ny < -0.55 ? GLZ[4] : r < 0.45 ? GLZ[3] : GLZ[2];
          });
          // Luminous drips
          for (const sl of slots) {
            sl.L = Math.min(sl.max, sl.L + clamp((sl.Lt - sl.L) * 0.8, 0, 6) * dt);
            if (sl.bead >= 0) { sl.bead += dt * 9; if (sl.bead > sl.L) sl.bead = -99; }
            const L = Math.round(sl.L);
            for (let q = 0; q < L; q++) {
              const y = sl.y0 + bob + q, bd = sl.bead >= 0 && Math.abs(q - sl.bead) < 1.2;
              put(g, sl.x, y, bd || frac(q / 7 - t * 0.4 + sl.ph) < 0.14 ? GLZ[4] : GLZ[3]);
              put(g, sl.x + 1, y, GLZ[2]);
            }
          }
          // Starlight butter crystal on top
          const by = Math.round(top.y - 2 + bob);
          rect(Lr, top.x - 3, by, 6, 3, BUTTER[2]); rect(Lr, top.x - 3, by, 4, 1, BUTTER[3]); put(Lr, top.x - 2, by, WHITE);
          commitBox(g, Lr, ink, top.x - 4, by - 1, top.x + 4, by + 4);
          // Front half of Saturn Ring OR Orbiting Comet Berries
          if (orbK === 'Saturn Ring') {
            for (let a = 0; a < 48; a++) {
              const an = (a / 48) * Math.PI, rx = Math.round(cx + Math.cos(an) * 20), ry = Math.round(top.y + 4 + bob + Math.sin(an) * 4.5 + Math.cos(an) * 2.5);
              put(g, rx, ry, (a % 3 === 0) ? GLZ[4] : GLZ[3]);
            }
          } else if (orbK === 'Comet Berries') {
            for (let k = 0; k < 4; k++) {
              const an = t * 1.1 + k * (TAU / 4), ox = top.x + Math.cos(an) * 16, oy = top.y + 2 + bob + Math.sin(an) * 4.5;
              if (Math.sin(an) > -0.25) {
                put(g, ox - Math.sin(an) * 2, oy, GLZ[2]);
                K.ell(g, ox, oy, 1.8, 1.8, (x, y, nx, ny) => nx + ny < -0.5 ? WHITE : GLZ[3]);
              }
            }
          }
          // Pouring starlight ribbon
          if (drag || pt >= 0) {
            const ty = top.y + bob;
            for (let y = 0; y <= ty; y++) {
              const x = Math.round(pourX + Math.sin(y * 0.28 + t * 5) * 0.8);
              put(g, x, y, frac((y - t * 20) / 8) < 0.2 ? WHITE : GLZ[4]);
              put(g, x + 1, y, GLZ[3]);
            }
            const rr = 1.5 + frac(t * 2.4) * 4;
            K.ell(g, pourX + 0.5, ty, rr, rr * 0.35, (x, y, nx, ny) => Math.hypot(nx, ny) > 0.65 ? GLZ[4] : 0);
          }
          // Rising stardust motes
          for (const m of motes) {
            const life = frac(t * m.sp + m.ph), y = Math.round(top.y - 2 - life * 16), x = Math.round(m.x + Math.sin(t * 1.5 + m.ph * 9) * 1.6);
            if (y >= 0 && x >= 0 && x < n) put(g, x, y, life < 0.5 ? GLZ[4] : GLZ[3]);
          }
          // Tap star-flares
          for (let i = flares.length - 1; i >= 0; i--) {
            const f = flares[i], age = t - f.t0;
            if (age > f.life) { flares.splice(i, 1); continue; }
            const fx = Math.round(f.x + f.vx * age), fy = Math.round(f.y + f.vy * age + 14 * age * age);
            put(g, fx, fy, age < 0.35 ? WHITE : GLZ[4]);
          }
        };
      }

      // ================= LEGENDARY 1: QUASAR STACK =================
      // Light: blazing white-gold stellar core & Doppler-lit violet-gold accretion halo bending light around
      // an obsidian event horizon; deep cosmic indigo-violet ambient with gravitational lensing arcs.
      if (leg && leg.id === 1) {
        const LR = leg.R;
        const spcK = wpick(LR, [['Violet Gold', 3], ['Ultraviolet', 3], ['Crimson Quasar', 3]]);
        const lnsK = wpick(LR, [['Twin Polar Jets', 3], ['Einstein Arcs', 3], ['Star Vortex', 3]]);
        const corK = wpick(LR, [['Solar Singularity', 3], ['Orbital Ring', 3], ['Pulsar Crown', 3]]);
        T(g, 'Spectrum', spcK); T(g, 'Lensing', lnsK); T(g, 'Corona', corK);
        const Q = {
          'Violet Gold': {
            void: pal('#050412 #0b0822 #18103a #2c1a5c'),
            halo: pal('#34125a #7a26a8 #c852e8 #ffb838 #fff4c4'),
            core: pal('#6a2808 #cc6a14 #ffba34 #fff09a #ffffff'),
            cake: pal('#100a20 #1e133a #34205e #5c3692 #b47ce8'),
            fluff: pal('#1a102e #301c52 #543284 #9a64d2'),
            jet: pal('#24124a #5828a0 #a864f2 #f2d4ff'),
          },
          Ultraviolet: {
            void: pal('#040614 #090e26 #121c42 #1e2e64'),
            halo: pal('#1a1868 #4236be #8868f8 #5ae4ff #ebfdff'),
            core: pal('#0c305a #2078c8 #5ce0ff #c6f8ff #ffffff'),
            cake: pal('#0c0e22 #181e3e #2a3466 #4a5ca2 #9cb8f8'),
            fluff: pal('#141834 #242e5c #405294 #7a98e0'),
            jet: pal('#102050 #2654b0 #58b0f8 #d4f4ff'),
          },
          'Crimson Quasar': {
            void: pal('#0a0410 #180820 #2c0e38 #481854'),
            halo: pal('#520e38 #a81c58 #f04a74 #ffbe44 #fff4c8'),
            core: pal('#6e1c0a #d04e18 #ff9c2c #ffe88e #ffffff'),
            cake: pal('#180a1c #2e1232 #4e1e52 #86347e #e07ab8'),
            fluff: pal('#240e26 #421a44 #702c6c #b85ca0'),
            jet: pal('#3c0e34 #882060 #dc548e #ffd4e8'),
          },
        }[spcK];
        const ink = hx('#070414'), seed = LR.int(1, 999);
        const cx = Math.round(n / 2 + LR.range(-1, 1)), plateY = 39, baseY = plateY - 0.5;
        const count = LR.pick([4, 5, 6]), th = 3;
        const bg = { n, d: new Uint32Array(n * n) };

        // Deep cosmic void + subtle gravity-bent concentric lensing shell
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          const dx = x - cx, dy = (y - 24) * 1.15, r = Math.hypot(dx, dy);
          let idx = r < 14 ? 3 : r < 22 ? 2 : r < 30 ? 1 : 0;
          if (idx > 0 && X.dith4(x, y) < (r - (idx === 3 ? 10 : idx === 2 ? 17 : 25)) * 0.14) idx--;
          bg.d[y * n + x] = Q.void[clamp(idx, 0, 3)];
        }

        // Lensing sub-trait backdrop architecture
        if (lnsK === 'Twin Polar Jets') {
          for (let y = 0; y < n; y++) {
            const spread = 1.5 + Math.abs(y - 24) * 0.12;
            for (let dx = -Math.ceil(spread + 2); dx <= Math.ceil(spread + 2); dx++) {
              const x = cx + dx; if (x < 0 || x >= n) continue;
              const ad = Math.abs(dx) / spread;
              if (ad < 1.2) {
                const c = ad < 0.35 ? Q.jet[3] : ad < 0.7 ? Q.jet[2] : Q.jet[1];
                bg.d[y * n + x] = mix(bg.d[y * n + x], c, ad < 0.5 ? 0.65 : 0.35);
              }
            }
          }
        } else if (lnsK === 'Einstein Arcs') {
          // Dramatic curved gravitational lensing crescents flanking the stack
          for (let y = 2; y < 44; y++) for (let x = 1; x < n - 1; x++) {
            const dx = (x - cx) / 21, dy = (y - 25) / 18, r = Math.hypot(dx, dy);
            if (Math.abs(r - 0.96) < 0.08 && Math.abs(dx) > 0.35) {
              bg.d[y * n + x] = Math.abs(r - 0.96) < 0.03 ? Q.halo[3] : Q.halo[2];
            } else if (Math.abs(r - 0.78) < 0.06 && Math.abs(dx) > 0.45 && y < 34) {
              bg.d[y * n + x] = mix(bg.d[y * n + x], Q.halo[1], 0.75);
            }
          }
        } else {
          // Star Vortex: spiral arms of stars warped around the quasar center
          for (let arm = 0; arm < 3; arm++) {
            for (let q = 14; q < 62; q++) {
              const r = 7 + q * 0.38, a = arm * (TAU / 3) + q * 0.13;
              const sx = Math.round(cx + Math.cos(a) * r), sy = Math.round(24 + Math.sin(a) * r * 0.72);
              if (sx >= 0 && sx < n && sy >= 0 && sy < n) {
                bg.d[sy * n + sx] = mix(bg.d[sy * n + sx], (q % 3 === 0) ? Q.halo[3] : Q.halo[1], 0.6);
              }
            }
          }
        }
        K.glow(bg, cx, 26, 22, Q.halo[1], 3, 0.38);

        // Precompute bent gravitational horizon halo behind & under the stack
        const stars = Array.from({ length: 26 }, () => ({
          x: LR.int(1, n - 2), y: LR.int(1, 46), ph: LR.range(0, TAU), sp: LR.range(1.5, 3.6),
          c: LR.pick([Q.core[3], Q.halo[3], Q.jet[3]]),
        }));

        // Build obsidian-violet stack with bright accretion-lit outer rims!
        const cakes = [];
        for (let i = 0; i < count; i++) {
          cakes.push({
            x: cx + (i === count - 1 ? 0 : Math.round(LR.range(-1, 1))),
            rx: 12.6 + LR.range(-0.5, 0.6), ry: 4.5, y: baseY - (i + 1) * th,
          });
        }
        const top = cakes[count - 1];
        const ST = buildStack(n, cakes, th, Q.cake, Q.fluff, ink, seed, { fissure: Q.halo[3] });
        // Add razor-sharp Doppler-shifted accretion rim highlights along the stack silhouette
        for (const i of ST.idx) {
          const x = i % n, y = (i / n) | 0;
          if (ST.img[i] === ink) {
            if (x < cx - 8 && y > top.y - 2 && y < plateY) ST.img[i] = Q.core[2];
            else if (x > cx + 8 && y > top.y - 2 && y < plateY) ST.img[i] = Q.halo[2];
          }
        }

        const slots = Array.from({ length: 6 }, (_, k) => {
          const u = -0.74 + 1.48 * (k + 0.5) / 6;
          const x = Math.round(top.x + u * top.rx), y0 = Math.round(top.y + ST.eOf(top, x));
          let yb = y0; for (let yy = y0; yy < n; yy++) if (ST.mask[yy * n + x]) yb = yy;
          const max = Math.max(3, yb - y0 + 1);
          const initL = (k % 2 === 0 ? LR.range(0.45, 0.9) : LR.range(0.18, 0.48)) * max;
          return { x, y0, max, L: initL, Lt: initL, ph: LR.range(0, 10) };
        });

        // Precompute back and front accretion halo ring samples (tilted elliptical gravity-bent ring)
        const haloPts = [];
        for (let a = 0; a < 72; a++) {
          const an = (a / 72) * TAU;
          haloPts.push({ an, ca: Math.cos(an), sa: Math.sin(an) });
        }
        const motes = Array.from({ length: 16 }, (_, k) => ({
          an: k * (TAU / 16), r: LR.range(14, 23), sp: LR.range(0.9, 1.8), ph: LR.range(0, TAU),
        }));
        const flares = [];
        let tapN = 0, pourT = -1, pourX = top.x, nextPour = 0.9, flareBoost = 0;

        return (t, dt) => {
          dt = dt || 1 / 12;
          for (const tp of g.input.taps()) {
            tapN++;
            flareBoost = 1.0;
            pourT = t; pourX = clamp(Math.round(tp.x * n), top.x - 10, top.x + 10);
            for (const sl of slots) if (Math.abs(sl.x - pourX) < 7) sl.Lt = Math.min(sl.max, sl.L + 7);
            flares.push({ kind: 'ring', x: tp.x * n, y: tp.y * n, t0: t });
            for (let j = 0; j < 8; j++) {
              const a = K.hash(tapN, j, 19) * TAU, sp = 9 + K.hash(j, tapN, 23) * 11;
              flares.push({ kind: 'pt', x: tp.x * n, y: tp.y * n, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 4, t0: t });
            }
          }
          const drag = g.input.down && g.input.inside;
          if (flareBoost > 0) flareBoost = Math.max(0, flareBoost - dt * 1.3);
          if (drag) {
            pourT = t; pourX = clamp(Math.round(g.input.x * n), top.x - 12, top.x + 12);
            for (const sl of slots) if (Math.abs(sl.x - pourX) < 5) sl.Lt = Math.min(sl.max, sl.L + dt * 10);
          } else if (pourT < 0 && t > nextPour) {
            pourT = t; pourX = top.x + Math.round(Math.sin(t * 1.2) * 5); nextPour = t + 7.5;
          }
          const pt = pourT >= 0 ? t - pourT : -1;
          if (!drag && pt > 2.6) pourT = -1;

          d.set(bg.d);
          // Twinkling cosmic stars
          for (const s of stars) {
            const b = Math.sin(t * s.sp + s.ph);
            if (b > -0.15) put(g, s.x, s.y, b > 0.72 ? WHITE : s.c);
          }

          // Pulsing polar energy beam behind stack when Twin Polar Jets
          if (lnsK === 'Twin Polar Jets') {
            const pw = 1 + (Math.sin(t * 4) > 0.3 || flareBoost > 0.3 ? 1 : 0);
            for (let y = 0; y < n; y++) {
              if (((y + Math.floor(t * 18)) % 3) === 0) put(g, cx, y, WHITE);
              else put(g, cx, y, Q.core[3]);
              if (pw > 1) { put(g, cx - 1, y, Q.halo[2]); put(g, cx + 1, y, Q.halo[2]); }
            }
          }

          // Gravity-bent upper Quasar Arch (photon ring bending OVER the stack like Gargantua!)
          const pulse = Math.sin(t * 3.2) * 0.5 + 0.5;
          for (let a = 0; a < 44; a++) {
            const an = Math.PI + (a / 43) * Math.PI;
            const rx = cx + Math.cos(an) * 18.5, ry = top.y + 3 + Math.sin(an) * 15.5;
            const doppler = Math.cos(an) < -0.15;
            const c0 = doppler ? (pulse > 0.5 ? Q.core[4] : Q.core[3]) : Q.halo[2];
            const c1 = doppler ? Q.core[2] : Q.halo[1];
            put(g, rx, ry, c0);
            put(g, rx, ry - 1, c1);
            if (Math.sin(an) < -0.55) put(g, rx, ry + 1, Q.halo[3]);
          }

          // Event Horizon Black-Hole Disc beneath the stack (replaces plate!)
          K.ell(g, cx, plateY, 22.5, 6.2, (x, y, nx, ny) => {
            const r = Math.hypot(nx, ny);
            const swirl = Math.sin(Math.atan2(ny, nx) * 4 - t * 3.2 + r * 5);
            if (r > 0.90) return nx < 0.1 ? Q.core[3] : Q.halo[2];
            if (r > 0.74) return nx < 0 ? (swirl > 0.2 ? WHITE : Q.core[2]) : (swirl > 0.2 ? Q.halo[3] : Q.halo[2]);
            if (r > 0.58) return swirl > 0 ? Q.halo[1] : Q.void[2];
            return Q.void[0];
          });

          // Back half of Orbital Ring if chosen
          const bob = Math.round(Math.sin(t * 1.6) * 1);
          if (corK === 'Orbital Ring') {
            for (const p of haloPts) {
              if (p.sa < 0) {
                const rx = Math.round(cx + p.ca * 21), ry = Math.round(top.y + 4 + bob + p.sa * 4.5 - p.ca * 4.5);
                put(g, rx, ry, p.ca < 0 ? Q.core[3] : Q.halo[2]);
              }
            }
          }

          // Stack levitating inside the gravity well
          for (const i of ST.idx) { const j = i + bob * n; if (j >= 0 && j < n * n) d[j] = ST.img[i]; }

          // Radiant plasma accretion glaze on top pancake
          K.ell(g, top.x, top.y + bob, top.rx * 0.92, top.ry * 0.92, (x, y, nx, ny) => {
            const r = Math.hypot(nx, ny);
            if (r > 0.86) return nx < 0 ? Q.core[3] : Q.halo[2];
            if (r < 0.42) return Q.core[3];
            return nx < 0.15 ? Q.halo[3] : Q.halo[2];
          });

          // Luminous plasma drips cascading down the dark stack
          for (const sl of slots) {
            sl.L = Math.min(sl.max, sl.L + clamp((sl.Lt - sl.L) * 0.8, 0, 6) * dt);
            const L = Math.round(sl.L);
            for (let q = 0; q < L; q++) {
              const y = sl.y0 + bob + q, hot = frac(q / 6 - t * 0.65 + sl.ph) < 0.22;
              put(g, sl.x, y, hot ? WHITE : sl.x < cx ? Q.core[3] : Q.halo[3]);
              put(g, sl.x + 1, y, sl.x < cx ? Q.core[2] : Q.halo[2]);
            }
          }

          // Pulsing Stellar Core (replaces butter pat!) + Corona sub-trait
          const sy = Math.round(top.y - 2 + bob);
          const coreR = 2.6 + pulse * 0.7 + flareBoost * 0.9;
          K.ell(g, top.x, sy, coreR + 2.2, coreR + 1.4, (x, y, nx, ny) => {
            const r = Math.hypot(nx, ny);
            return r < 0.45 ? WHITE : r < 0.72 ? Q.core[3] : r < 0.95 ? Q.halo[3] : 0;
          });
          if (corK === 'Solar Singularity') {
            const spLen = 4 + Math.round(pulse * 2 + flareBoost * 3);
            for (let q = 1; q <= spLen; q++) {
              const c = q <= 2 ? WHITE : q <= 4 ? Q.core[3] : Q.halo[2];
              put(g, top.x - q, sy, c); put(g, top.x + q, sy, c);
              put(g, top.x, sy - q, c); put(g, top.x, sy + Math.min(2, q), c);
            }
          } else if (corK === 'Pulsar Crown') {
            const ang = t * 1.9;
            for (const dir of [-1, 1]) {
              for (let q = 2; q <= 13; q++) {
                const bx = Math.round(top.x + Math.cos(ang) * q * dir);
                const by = Math.round(sy + Math.sin(ang) * q * 0.55 * dir);
                put(g, bx, by, q < 6 ? WHITE : q < 10 ? Q.core[3] : Q.halo[2]);
              }
            }
          } else if (corK === 'Orbital Ring') {
            for (const p of haloPts) {
              if (p.sa >= 0) {
                const rx = Math.round(cx + p.ca * 21), ry = Math.round(top.y + 4 + bob + p.sa * 4.5 - p.ca * 4.5);
                put(g, rx, ry, p.ca < -0.2 ? WHITE : p.ca < 0.35 ? Q.core[3] : Q.halo[3]);
                put(g, rx, ry + 1, p.ca < 0 ? Q.core[2] : Q.halo[2]);
              }
            }
          }

          // Front luminous accretion equator sweeping in front of event horizon
          for (const p of haloPts) {
            if (p.sa > 0.15) {
              const rx = Math.round(cx + p.ca * 22), ry = Math.round(plateY + p.sa * 5.6);
              if (p.ca < -0.1) put(g, rx, ry, p.ca < -0.5 ? WHITE : Q.core[3]);
              else put(g, rx, ry, Q.halo[3]);
            }
          }

          // Gravity-bent pouring plasma stream curving from top into stack
          if (drag || pt >= 0) {
            const ty = top.y + bob;
            for (let y = 0; y <= ty; y++) {
              const bend = Math.sin((y / Math.max(1, ty)) * Math.PI) * ((pourX - cx) * 0.28 + Math.sin(t * 4) * 1.1);
              const x = Math.round(pourX + bend);
              put(g, x, y, frac((y - t * 24) / 7) < 0.25 ? WHITE : Q.core[3]);
              put(g, x + 1, y, Q.halo[3]);
            }
            const rr = 1.6 + frac(t * 2.6) * 4.2;
            K.ell(g, pourX, ty, rr, rr * 0.35, (x, y, nx, ny) => Math.hypot(nx, ny) > 0.65 ? Q.core[4] : 0);
          }

          // Orbiting accretion sparks
          for (const m of motes) {
            const a = m.an + t * m.sp;
            const mx = Math.round(cx + Math.cos(a) * m.r), my = Math.round(plateY - 1 + Math.sin(a) * 5.5);
            if (Math.sin(a) > -0.2) put(g, mx, my, Math.cos(a) < 0 ? WHITE : Q.halo[3]);
          }

          // Tap gravitational shockwave rings & star flares
          for (let i = flares.length - 1; i >= 0; i--) {
            const f = flares[i], age = t - f.t0;
            if (age > 0.75) { flares.splice(i, 1); continue; }
            if (f.kind === 'ring') {
              const r = 2 + age * 22;
              K.ell(g, f.x, f.y, r, r * 0.65, (x, y, nx, ny) => Math.abs(Math.hypot(nx, ny) - 0.9) < 0.14 ? (age < 0.3 ? WHITE : Q.halo[3]) : 0);
            } else {
              const fx = Math.round(f.x + f.vx * age), fy = Math.round(f.y + f.vy * age + 10 * age * age);
              put(g, fx, fy, age < 0.3 ? WHITE : Q.core[3]);
            }
          }
        };
      }

      // ================= LEGENDARY 2: MOLTEN FORGE =================
      if (leg && leg.id === 2) {
        const LR = leg.R;
        const allK = wpick(LR, [['Liquid Gold', 3], ['Volcanic Magma', 3], ['Blue Forged', 3]]);
        const hrtK = wpick(LR, [['Brick Furnace', 3], ['Anvil Block', 3], ['Chain Hoist', 3]]);
        const embK = wpick(LR, [['Calm Glow', 3], ['Forge Blast', 3], ['Cinder Storm', 3]]);
        T(g, 'Alloy', allK); T(g, 'Hearth', hrtK); T(g, 'Embers', embK);
        const MOL = {
          'Liquid Gold': pal('#541a04 #a4420a #ea8a18 #ffd84a #fff8c8'),
          'Volcanic Magma': pal('#4a0806 #9a1a0c #e84414 #ff9828 #fff098'),
          'Blue Forged': pal('#0c1e44 #1c4c8e #388ee4 #8cd4ff #f0fcff'),
        }[allK];
        const CR = pal('#1e181a #382e30 #5a4a48 #866c62 #c29c82');
        const FL = pal('#2a1c1a #4a3228 #724a38 #a46e50');
        const ink = hx('#140c0e'), seed = LR.int(1, 999);
        const cx = Math.round(n / 2 + LR.range(-1, 2)), plateY = 40, baseY = plateY - 0.5, count = LR.pick([4, 5, 6]), th = 3;
        const bg = { n, d: new Uint32Array(n * n) };
        const STW = pal('#161218 #261e26 #3a2e36 #52424a');
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          const br = ((x + ((y >> 1) & 1) * 3) % 6 === 0) || (y % 4 === 0);
          bg.d[y * n + x] = y > 32 ? STW[0] : br ? STW[0] : STW[1 + (K.hash(x >> 2, y >> 2, seed) < 0.3 ? 1 : 0)];
        }
        if (hrtK === 'Brick Furnace') {
          // Glowing arched furnace opening behind the stack
          K.ell(bg, cx, 22, 16, 13, (x, y, nx, ny) => Math.hypot(nx, ny) > 0.88 ? STW[2] : MOL[0]);
          K.glow(bg, cx, 24, 15, MOL[2], 3, 0.48);
        } else if (hrtK === 'Chain Hoist') {
          for (const chx of [9, n - 10]) for (let y = 0; y < 34; y++) {
            const link = (y % 4) < 2;
            put(bg, chx, y, link ? STW[3] : STW[1]); put(bg, chx + 1, y, link ? STW[2] : STW[3]);
          }
          K.glow(bg, cx, 38, 22, MOL[2], 3, 0.38);
        } else {
          // Heavy forged anvil silhouette beneath
          rect(bg, 4, 34, 42, 6, STW[1]); rect(bg, 12, 40, 26, 8, STW[0]);
          K.glow(bg, cx, 36, 20, MOL[2], 3, 0.42);
        }
        // Glowing ember hearth bed along bottom
        for (let y = 44; y < n; y++) for (let x = 0; x < n; x++) {
          const r = K.hash(x, y, seed);
          bg.d[y * n + x] = r < 0.2 ? MOL[3] : r < 0.55 ? MOL[1] : STW[0];
        }
        // Riveted cast-iron skillet plate
        const Lr = K.layer(n);
        const IR = pal('#18161e #302c38 #4e4a58 #7c788a');
        K.ell(Lr, cx, plateY + 1.5, 21, 5.8, () => IR[0]);
        K.ell(Lr, cx, plateY, 21, 5.8, (x, y, nx, ny) => Math.hypot(nx, ny) > 0.85 ? (nx < 0 ? IR[3] : IR[2]) : IR[1]);
        rect(Lr, cx + 19, plateY - 1, 9, 2, IR[2]); rect(Lr, cx + 19, plateY + 1, 9, 1, IR[0]);
        K.commit(bg, Lr, ink);
        const cakes = [];
        for (let i = 0; i < count; i++) cakes.push({ x: cx + (i === count - 1 ? 0 : Math.round(LR.range(-1.2, 1.2))), rx: 13 + LR.range(-0.6, 0.6), ry: 4.8, y: baseY - (i + 1) * th });
        const top = cakes[count - 1];
        const ST = buildStack(n, cakes, th, CR, FL, ink, seed, { fissure: MOL[3] });
        const slots = Array.from({ length: 6 }, (_, k) => {
          const x = Math.round(top.x + (-0.75 + 1.5 * (k + 0.5) / 6) * top.rx), y0 = Math.round(top.y + ST.eOf(top, x));
          let yb = y0; for (let yy = y0; yy < n; yy++) if (ST.mask[yy * n + x]) yb = yy;
          const max = Math.max(3, yb - y0 + 1);
          const initL = (k % 2 === 1 ? LR.range(0.55, 0.95) : LR.range(0.15, 0.4)) * max;
          return { x, y0, max, L: initL, Lt: initL, ph: LR.range(0, 10) };
        });
        const spCount = embK === 'Calm Glow' ? 10 : embK === 'Forge Blast' ? 18 : 26;
        const sparks = Array.from({ length: spCount }, (_, k) => ({ x: LR.range(4, n - 4), ph: k / spCount, sp: LR.range(0.25, 0.55), sw: LR.range(0, TAU) }));
        const bursts = [];
        let tapN = 0, pourT = -1, pourX = top.x, nextPour = 0.9;
        return (t, dt) => {
          dt = dt || 1 / 12;
          for (const tp of g.input.taps()) {
            tapN++;
            pourT = t; pourX = clamp(Math.round(tp.x * n), top.x - 10, top.x + 10);
            for (const sl of slots) if (Math.abs(sl.x - pourX) < 7) sl.Lt = Math.min(sl.max, sl.L + 7);
            for (let j = 0; j < 10; j++) {
              const a = K.hash(tapN, j, 23) * TAU, sp = 10 + K.hash(j, tapN, 29) * 14;
              bursts.push({ x: tp.x * n, y: tp.y * n, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 10, t0: t });
            }
          }
          const drag = g.input.down && g.input.inside;
          if (drag) {
            pourT = t; pourX = clamp(Math.round(g.input.x * n), top.x - 11, top.x + 11);
            if ((Math.floor(t * 12) & 1) === 0) {
              tapN++;
              bursts.push({ x: pourX, y: top.y, vx: (K.hash(tapN, 1, 3) - 0.5) * 18, vy: -8 - K.hash(tapN, 2, 7) * 8, t0: t });
            }
          } else if (pourT < 0 && t > nextPour) { pourT = t; pourX = top.x - 1; nextPour = t + 7.5; }
          const pt = pourT >= 0 ? t - pourT : -1;
          if (!drag && pt > 2.8) pourT = -1;
          d.set(bg.d);
          // Flickering molten pool on iron skillet
          K.ell(g, top.x, baseY + 0.5, top.rx + 3.2, 5.2, (x, y, nx, ny) => {
            const r = Math.hypot(nx, ny), fl = K.hash(x, y, Math.floor(t * 6));
            return r > 0.82 ? MOL[3] : fl < 0.25 ? MOL[4] : MOL[2];
          });
          for (const i of ST.idx) d[i] = ST.img[i];
          // Molten top cap
          K.ell(g, top.x, top.y, top.rx * 0.92, top.ry * 0.92, (x, y, nx, ny) => {
            const r = Math.hypot(nx, ny);
            return r > 0.88 ? MOL[1] : r < 0.42 ? MOL[4] : nx + ny < -0.35 ? MOL[3] : MOL[2];
          });
          // Molten drips
          for (const sl of slots) {
            sl.L = Math.min(sl.max, sl.L + clamp((sl.Lt - sl.L) * 0.8, 0, 6) * dt);
            const L = Math.round(sl.L);
            for (let q = 0; q < L; q++) {
              put(g, sl.x, sl.y0 + q, frac(q / 6 - t * 0.5 + sl.ph) < 0.2 ? MOL[4] : MOL[3]);
              put(g, sl.x + 1, sl.y0 + q, MOL[2]);
            }
          }
          // Glowing white-hot ingot pat on top
          const by = Math.round(top.y - 3);
          rect(Lr, top.x - 3, by, 6, 3, MOL[3]); rect(Lr, top.x - 2, by, 4, 1, MOL[4]); put(Lr, top.x - 1, by, WHITE);
          commitBox(g, Lr, MOL[0], top.x - 4, by - 1, top.x + 4, by + 4);
          // Crucible pour stream
          if (drag || pt >= 0) {
            for (let y = 0; y <= top.y; y++) {
              const x = Math.round(pourX + Math.sin(y * 0.3 + t * 4) * 0.6);
              put(g, x, y, frac((y - t * 22) / 7) < 0.25 ? WHITE : MOL[4]);
              put(g, x + 1, y, MOL[3]);
              if (y > top.y - 4) put(g, x - 1, y, MOL[2]);
            }
          }
          // Rising forge sparks
          for (const s of sparks) {
            const life = frac(t * s.sp + s.ph), y = Math.round(n - 3 - life * (n - 2)), x = Math.round(s.x + Math.sin(t * 2.5 + s.sw) * 2.2);
            if (y >= 0 && x >= 0 && x < n) put(g, x, y, life < 0.4 ? MOL[4] : life < 0.75 ? MOL[3] : MOL[2]);
          }
          // Tap hammer sparks
          for (let i = bursts.length - 1; i >= 0; i--) {
            const b = bursts[i], age = t - b.t0;
            if (age > 0.65) { bursts.splice(i, 1); continue; }
            const fx = Math.round(b.x + b.vx * age), fy = Math.round(b.y + b.vy * age + 24 * age * age);
            put(g, fx, fy, age < 0.25 ? WHITE : MOL[4]);
          }
        };
      }

      // ================= STANDARD PANCAKE STACK =================
      const rf = rareOf(g, 'Pancake Stack', 'Gold Leaf Butter', 'Syrup Mouse');
      const E = extraOf(g, 'Pancake Stack');
      const setK = choose(g, R, 'Morning Sun', [['Morning Sun', 38], ['Diner Booth', 24], ['Porch Breeze', 20], ['Midnight Snack', 18]]);
      const topK = choose(g, R, 'Berries', [['Berries', 34], ['Banana', 24], ['Honeycomb', 22], ['Whipped Cream', 14], ['Matcha Cream', 6]]);
      const hK = choose(g, R, 'Tall', [['Tall', 42], ['Short', 26], ['Towering', 20], ['Double', 12]]);
      const compK = choose(g, R, 'Orange Juice', [['Orange Juice', 34], ['Coffee Mug', 30], ['Bacon & Fork', 22], ['Syrup Pitcher', 14]]);
      const clothK = choose(g, R, 'Red', [['Red', 3], ['Blue', 3], ['Green', 2], ['Linen', 2]]);
      const plateK = choose(g, R, 'Blue Rim', [['Blue Rim', 3], ['Cream', 3], ['Green', 2], ['Stoneware', 2]]);
      const wallK = choose(g, R, 'Blue', [['Blue', 3], ['Sage', 3], ['Plum', 2], ['Teal', 2]]);
      const garnK = g.home ? 'Classic' : wpick(E, [['Classic', 22], ['Powdered Sugar', 22], ['Chocolate Chips', 20], ['Mint Sprig', 20], ['Cinnamon Dust', 16]]);
      const accK = g.home ? 'None' : wpick(E, [['None', 20], ['Folded Napkin', 22], ['Salt & Pepper', 20], ['Flower Bud', 20], ['Jam Jar', 18]]);
      T(g, 'Setting', setK); T(g, 'Topping', topK); T(g, 'Stack', hK); T(g, 'Companion', compK);
      T(g, 'Garnish', garnK); T(g, 'Table Accent', accK); T(g, 'Rare Find', rf.label);
      const rfMouseSide = rf.tier === 2 ? (rf.R.bool() ? 1 : -1) : 1;

      const S = SYRUPS[topK === 'Honeycomb' ? 'Honey' : topK === 'Matcha Cream' ? 'Matcha' : 'Maple'];
      const CL = CLOTHS[clothK], PW = PWALLS[wallK], PL = PLATES[plateK];
      const night = setK === 'Midnight Snack';
      const sun = setK === 'Diner Booth' ? hx('#ffe098') : setK === 'Porch Breeze' ? hx('#fff2c4') : night ? hx('#ffc870') : hx('#ffd27a');
      const amb = night ? hx('#0c1026') : setK === 'Diner Booth' ? hx('#261620') : setK === 'Porch Breeze' ? hx('#1c3224') : PW[0];

      const count = hK === 'Short' ? 3 : hK === 'Tall' ? 5 : hK === 'Towering' ? 7 : 4;
      const th = hK === 'Short' ? 4 : 3;
      const cx = hK === 'Double' ? 19 : Math.round(n / 2 + (g.home ? -1 : R.range(-2, 2)));
      const yh = Math.round(n * 0.42) + (count > 5 ? -2 : 0);
      const plateY = 41, prx = hK === 'Double' ? 23 : 22, pry = 6.5, baseY = plateY - 0.5;
      const plateCx = hK === 'Double' ? 25 : cx;
      const ink = hx('#281008'), pink = mix(PL.b[0], hx('#14101c'), 0.5);
      const seed = R.int(1, 999);

      // ---- Background wall & surface per Setting (structural variety!) ----
      const bg = { n, d: new Uint32Array(n * n) };
      if (setK === 'Morning Sun') {
        const wx = 4 + (g.home ? 0 : R.int(-2, 3)), wy = 2 + (g.home ? 0 : R.int(0, 3)), pw = 8, ph = 6;
        for (let y = 0; y < yh; y++) for (let x = 0; x < n; x++) {
          const v = 2 - (x > n * 0.64 ? 1 : 0) - (y < 2 ? 1 : 0);
          let c = PW[Math.max(1, v)];
          const sx = Math.floor(x - wx - (yh - y) * 0.25), sy = y - wy;
          const inP = (a, b) => a >= 0 && a < 2 * pw + 1 && b >= 0 && b < 2 * ph + 1 && a !== pw && b !== ph;
          // Calmed window patch so butter & syrup glints stay brightest in greyscale!
          if (inP(sx, sy)) c = mix(PW[2], sun, 0.26);
          else if (inP(sx + 1, sy) || inP(sx - 1, sy) || inP(sx, sy + 1)) c = mix(PW[1], sun, 0.14);
          bg.d[y * n + x] = c;
        }
      } else if (setK === 'Diner Booth') {
        const dCol = R.pick([hx('#8e242a'), hx('#1c5660'), hx('#945e1c')]);
        const dCre = hx('#b8ac98'), dSh = hx('#2a1c22');
        for (let y = 0; y < yh; y++) for (let x = 0; x < n; x++) {
          let c;
          if (y === yh - 1) c = hx('#b8bcc8'); // chrome backsplash rail
          else if (y === yh - 2) c = hx('#4e5262');
          else if (y < 6) c = ((x >> 2) + (y >> 1)) & 1 ? dCol : dCre;
          else c = (x % 6 === 0 || y % 5 === 0) ? dSh : mix(dCre, dSh, 0.34 + (x / n) * 0.25);
          bg.d[y * n + x] = c;
        }
        K.glow(bg, 14, 10, 18, sun, 3, 0.22);
      } else if (setK === 'Porch Breeze') {
        const SKY = pal('#5e8cc0 #82b0d8 #b2d4ea');
        const LEAF = pal('#1e4426 #366a38 #5a944a');
        for (let y = 0; y < yh; y++) for (let x = 0; x < n; x++) {
          let c = SKY[y < 6 ? 0 : y < 13 ? 1 : 2];
          // Porch balustrade & distant garden foliage
          if (y === 14 || y === 15) c = hx('#e8dec8');
          else if (y > 15 && (x % 7 === 2 || x % 7 === 3)) c = hx('#cfc2a8');
          else if (y > 9 && (Math.sin(x * 0.22 + seed) * 2.5 + 14) < y) c = LEAF[(x + y) % 3];
          bg.d[y * n + x] = c;
        }
      } else {
        // Midnight Snack: dark indigo kitchen with starry window & warm overhead spotlight
        const NW = pal('#0c1024 #161d38 #242e52');
        for (let y = 0; y < yh; y++) for (let x = 0; x < n; x++) {
          bg.d[y * n + x] = NW[y < 4 ? 0 : x > 32 ? 0 : 1];
        }
        // Small starry night window on left or right
        const wx0 = R.bool() ? 4 : 33;
        rect(bg, wx0, 2, 13, 14, hx('#2a3048'));
        rect(bg, wx0 + 1, 3, 11, 12, hx('#0a1028'));
        rect(bg, wx0 + 6, 3, 1, 12, hx('#2a3048')); rect(bg, wx0 + 1, 9, 11, 1, hx('#2a3048'));
        put(bg, wx0 + 3, 5, hx('#ffeeb8')); put(bg, wx0 + 9, 6, hx('#d4e4ff')); put(bg, wx0 + 4, 12, hx('#d4e4ff'));
        K.glow(bg, cx, yh - 2, 18, sun, 3, 0.28);
      }

      // Table surface: gingham cloth (Morning/Midnight), laminated diner booth table, or warm wooden porch slats
      const rows = []; { let y = yh, k = 0; while (y < n) { const hgt = 2 + Math.floor(k * 0.5); rows.push([y, k]); y += hgt; k++; } }
      const rowOf = new Int16Array(n); for (const [y0, k] of rows) for (let y = y0; y < n; y++) rowOf[y] = k;
      const WOOD = pal('#3c2212 #6c4022 #9a6034 #c2844c');
      for (let y = yh; y < n; y++) for (let x = 0; x < n; x++) {
        let c;
        if (setK === 'Porch Breeze') {
          const plank = rowOf[y];
          c = (y === yh || (y > yh && rowOf[y] !== rowOf[y - 1])) ? WOOD[0] : (K.hash(x >> 2, plank, seed) < 0.25 ? WOOD[1] : WOOD[2]);
          if (Math.sin(x * 0.25 + y * 0.2) > 0.65) c = mix(c, sun, 0.22); // dappled sunlight
        } else if (setK === 'Diner Booth') {
          const speck = K.hash(x, y, seed) < 0.1;
          c = y === yh ? hx('#dfe2ec') : speck ? hx('#a8a098') : hx('#c8c0b4');
        } else {
          const w = 3 + (y - yh) * 0.07, a = ((Math.floor((x + 0.5 - cx) / w + 0.5) % 2) + 2) % 2, b = rowOf[y] & 1;
          c = clothK === 'Linen' ? (b && a && rowOf[y] % 4 === 1 ? CL[1] : (x + rowOf[y] * 3) % 7 === 0 ? CL[2] : CL[3]) : a && b ? CL[1] : a || b ? CL[2] : CL[3];
          if (y === yh) c = mix(CL[3], WHITE, 0.2);
        }
        const pool = night
          ? Math.hypot((x - cx) / (n * 0.55), (y - n * 0.72) / (n * 0.55)) + X.dith4(x, y) * 0.06
          : Math.hypot((x - n * 0.18) / n, (y - n * 0.62) / (n * 0.7)) + X.dith4(x, y) * 0.06;
        c = night
          ? (pool < 0.55 ? mix(c, sun, 0.18) : pool > 0.9 ? mix(c, amb, 0.72) : mix(c, amb, 0.45))
          : (pool < 0.3 ? mix(c, sun, 0.15) : pool > 0.62 ? mix(c, amb, 0.42) : pool > 0.48 ? mix(c, amb, 0.25) : mix(c, amb, 0.1));
        bg.d[y * n + x] = c;
      }

      // Shadows thrown right
      K.ell(bg, plateCx + 5, plateY + 1.5, prx + 1, pry + 1, (x, y) => mix(bg.d[y * n + x], amb, 0.5));
      for (let y = yh; y < plateY; y++) for (let x = 0; x < n; x++) {
        const q = (plateY - y) / (count * th + 6), sx = cx + 8 + (plateY - y) * 0.85;
        if (q < 1 && Math.abs(x + 0.5 - sx) < 13 * (1 - q * 0.3) && y > plateY - count * th - 4) bg.d[y * n + x] = mix(bg.d[y * n + x], amb, 0.44);
      }

      // Companion props on the table
      const sideX = g.home ? n - 8 : (hK === 'Double' ? 7 : R.pick([7, n - 8]) + R.int(-1, 1));
      const L0 = K.layer(n), gy0 = yh + 1, gy1 = yh + 11;
      if (compK === 'Orange Juice') {
        const J = pal('#7a2a06 #c85a10 #f08a1c #ffc25a'), GL = pal('#5a6a78 #a8b8c4 #dfe8ee');
        K.ell(bg, sideX + 4, gy1 + 1, 5, 1.3, (x, y) => mix(bg.d[y * n + x], J[2], 0.45));
        for (let y = gy0; y <= gy1; y++) for (let x = sideX - 3; x <= sideX + 3; x++) {
          const u = x - sideX, top = y === gy0, side = Math.abs(u) === 3;
          put(L0, x, y, top ? (Math.abs(u) < 3 ? GL[2] : GL[1]) : side ? GL[1] : y < gy0 + 2 ? mix(GL[0], PW[1], 0.4) : u === -2 ? J[3] : u > 1 ? J[1] : J[2]);
        }
        put(L0, sideX - 2, gy0 + 3, WHITE); put(L0, sideX - 2, gy0 + 4, J[3]);
        K.commit(bg, L0, hx('#3a1a10'));
      } else if (compK === 'Coffee Mug') {
        const mc = K.tones(R.pick([hx('#d8d0c0'), hx('#4a74a8'), hx('#c8503a'), hx('#e8c050')]));
        for (let y = gy0 + 2; y <= gy1; y++) for (let x = sideX - 3; x <= sideX + 3; x++) put(L0, x, y, x < sideX - 1 ? mc[3] : x > sideX + 1 ? mc[1] : mc[2]);
        rect(L0, sideX - 2, gy0 + 2, 5, 1, hx('#3a1e10')); put(L0, sideX - 1, gy0 + 2, hx('#8a5228'));
        for (let y = gy0 + 4; y <= gy0 + 7; y++) put(L0, sideX + 5, y, mc[1]); put(L0, sideX + 4, gy0 + 4, mc[1]); put(L0, sideX + 4, gy0 + 7, mc[1]);
        K.commit(bg, L0, hx('#20141a'));
      } else if (compK === 'Syrup Pitcher') {
        K.ell(L0, sideX, gy1 - 3, 4, 4.5, (x, y, nx, ny) => nx < -0.3 ? S[3] : nx > 0.4 ? S[1] : S[2]);
        rect(L0, sideX - 2, gy0 + 1, 5, 2, S[3]); put(L0, sideX - 3, gy0 + 1, S[4]); // spout
        for (let y = gy0 + 3; y <= gy0 + 8; y++) put(L0, sideX + 5, y, S[1]); put(L0, sideX + 4, gy0 + 3, S[1]); put(L0, sideX + 4, gy0 + 8, S[1]);
        put(L0, sideX - 2, gy0 + 5, GLINT);
        K.commit(bg, L0, ink);
      } else {
        // Bacon & Fork beside the plate
        const fx = sideX < 25 ? 4 : n - 6;
        rect(L0, fx, gy0 + 3, 2, 10, hx('#c8ccd6')); rect(L0, fx - 1, gy0 + 1, 4, 3, hx('#e8ecf4'));
        put(L0, fx, gy0 + 1, 0); put(L0, fx + 2, gy0 + 1, 0);
        K.commit(bg, L0, hx('#242632'));
      }

      d.set(bg.d);
      // ---- Plate ----
      const Lr = K.layer(n), pb = PL.b;
      K.ell(Lr, plateCx, plateY + 1.2, prx, pry, () => pb[1]);
      K.ell(Lr, plateCx, plateY, prx, pry, (x, y, nx, ny) => {
        const r = Math.hypot(nx, ny), lit = -nx * 0.8 - ny * 0.4;
        if (r > 0.9) return lit > 0.55 ? pb[3] : pb[2];
        if (r > 0.82) return plateK === 'Stoneware' ? (K.hash(x, y, 4) < 0.3 ? PL.band : pb[2]) : PL.band;
        if (r > 0.74) return lit > 0.3 ? pb[3] : pb[2];
        return lit > 0.45 ? pb[3] : lit < -0.4 ? mix(pb[1], pb[2], 0.5) : pb[2];
      });
      if (compK === 'Bacon & Fork') {
        // Crispy wavy bacon strips tucked on the side of the plate
        const bx = plateCx + 13;
        for (let q = 0; q < 8; q++) {
          const y = plateY - 2 + q * 0.5, x = bx + Math.sin(q * 1.1) * 1.2;
          put(Lr, x - 2, y, hx('#8a261c')); put(Lr, x - 1, y, hx('#e6a890')); put(Lr, x, y, hx('#a83424'));
        }
      }
      K.commit(g, Lr, pink);
      const plateImg = d.slice();

      // ---- Pancakes ----
      const cakes = [];
      for (let i = 0; i < count; i++) {
        cakes.push({
          x: cx + (i === count - 1 ? 0 : Math.round(R.range(-1.3, 1.3))),
          rx: (hK === 'Double' ? 11 : 13.5) + R.range(-0.7, 0.7),
          ry: hK === 'Double' ? 4.4 : 5,
          y: baseY - (i + 1) * th,
        });
      }
      if (hK === 'Double') {
        // Companion mini 2-cake stack on the right of the platter
        for (let i = 0; i < 2; i++) cakes.push({ x: 35 + i, rx: 8.5, ry: 3.6, y: baseY + 0.5 - (i + 1) * 3 });
      }
      const top = cakes[count - 1];
      const ST = buildStack(n, cakes, th, CRUST, FLUFF, ink, seed);

      // ---- Syrup drip slots ----
      const slots = [];
      {
        const m = 7;
        for (let k = 0; k < m; k++) {
          const u = -0.78 + 1.56 * (k + 0.5) / m + R.range(-0.05, 0.05);
          const x = Math.round(top.x + u * top.rx), y0 = Math.round(top.y + ST.eOf(top, x));
          let yb = y0; for (let yy = y0; yy < n; yy++) if (ST.mask[yy * n + x]) yb = yy;
          slots.push({ x, y0, max: Math.max(2, yb - y0 + 1), L: 0, Lt: 0, bead: -99, ph: R.range(0, 10), w: R.bool(0.4) ? 3 : 2 });
        }
      }
      for (const sl of slots) { const r = R(); sl.L = sl.Lt = r < 0.35 ? R.range(0, 2) : r < 0.82 ? R.range(0.2, 0.65) * sl.max : sl.max; }
      if (g.home) [0.1, 0.45, 1, 0.3, 0, 0.7, 0.15].forEach((v, k) => { slots[k].L = slots[k].Lt = v * slots[k].max; slots[k].w = k === 2 || k === 5 ? 3 : 2; });
      let pool = 1.5 + R.range(0, 1.4), amt = 0.82;
      const bx0 = top.x + (g.home ? -2 : R.range(-3, 1)), bdir = g.home ? 1 : R.sign();

      // ---- Precomputed Toppings (cleaner, punchier silhouettes) ----
      const topsImg = { n, d: new Uint32Array(n * n) };
      if (topK === 'Berries' || topK === 'Banana') {
        const k = topK === 'Banana' ? 3 : 4;
        const tops = [];
        for (let i = 0; i < k; i++) {
          const a = -3.1 + i * (3.1 / (k - 1)) + R.range(-0.1, 0.1), r = R.range(0.56, 0.72);
          tops.push({ x: top.x + Math.cos(a) * top.rx * r, y: top.y + Math.sin(a) * top.ry * r - 0.5, kind: topK === 'Banana' ? 'b' : (i & 1) ? 'r' : 'u' });
        }
        for (let i = 0; i < 3; i++) tops.push({ x: plateCx + (i === 0 ? -13 : i === 1 ? 13 : 16), y: plateY + 2 + (i & 1), kind: topK === 'Banana' ? 'b' : (i & 1) ? 'u' : 'r' });
        for (const b of tops) {
          if (b.kind === 'u') K.ell(Lr, b.x, b.y, 2.2, 2.0, (x, y, nx, ny) => nx + ny < -0.7 ? hx('#b8c4f4') : nx + ny < 0.45 ? hx('#464a9a') : hx('#24265c'));
          else if (b.kind === 'r') K.ell(Lr, b.x, b.y, 2.3, 2.1, (x, y, nx, ny) => nx + ny < -0.7 ? hx('#ffa0aa') : nx + ny < 0.4 ? hx('#de3852') : hx('#961a36'));
          else K.ell(Lr, b.x, b.y, 2.7, 1.9, (x, y, nx, ny) => { const r = Math.hypot(nx, ny); return r > 0.78 ? hx('#d4b662') : r < 0.3 ? hx('#c09e4e') : nx < 0 ? hx('#fff4be') : hx('#f2dc94'); });
          K.commit(topsImg, Lr, b.kind === 'b' ? hx('#624418') : hx('#1c0c16'));
        }
      } else if (topK === 'Honeycomb') {
        // Golden honeycomb chunk on top + wooden honey dipper on plate
        const hx0 = top.x + 4, hy0 = top.y - 3;
        rect(Lr, hx0 - 3, hy0, 6, 4, hx('#e6a828'));
        put(Lr, hx0 - 2, hy0 + 1, hx('#b46c10')); put(Lr, hx0, hy0 + 2, hx('#b46c10')); put(Lr, hx0 + 1, hy0 + 1, hx('#ffe684'));
        K.commit(topsImg, Lr, hx('#5c3008'));
        const dx0 = plateCx + 11, dy0 = plateY + 2.5;
        X.line(Lr, dx0 + 3, dy0, dx0 + 13, dy0 - 3, (x, y) => { put(Lr, x, y, hx('#c89a5a')); put(Lr, x, y + 1, hx('#8a5a2a')); });
        K.ell(Lr, dx0, dy0 + 0.5, 3.2, 2.2, (x, y, nx, ny) => (x & 1) ? (ny < 0 ? hx('#f0c47a') : hx('#c88a3a')) : hx('#8a5422'));
        K.commit(topsImg, Lr, ink);
      } else if (topK === 'Whipped Cream') {
        // Snowy scalloped cream peak + bright cherry
        K.ell(Lr, top.x + 2, top.y - 1.5, 5.2, 3.2, (x, y, nx, ny) => nx + ny < -0.3 ? WHITE : ny > 0.45 ? hx('#d4d0e0') : hx('#f4f2f8'));
        K.ell(Lr, top.x + 2, top.y - 4.2, 3.2, 2.2, (x, y, nx, ny) => nx < 0 ? WHITE : hx('#e4e0ec'));
        K.commit(topsImg, Lr, hx('#4e465c'));
        K.ell(Lr, top.x + 2, top.y - 6.5, 2.2, 2.1, (x, y, nx, ny) => nx + ny < -0.6 ? hx('#ffa8b0') : nx < 0.3 ? hx('#da243c') : hx('#941428'));
        K.commit(topsImg, Lr, hx('#2c0a14'));
      } else {
        // Matcha Cream: jade cream swirl + white chocolate curls
        K.ell(Lr, top.x + 2, top.y - 1.5, 5.0, 2.8, (x, y, nx, ny) => nx + ny < -0.3 ? hx('#d0e8b4') : ny > 0.4 ? hx('#4a884c') : hx('#84bc72'));
        K.ell(Lr, top.x + 2, top.y - 4, 2.8, 2.0, (x, y, nx, ny) => nx < 0 ? hx('#e6f4cc') : hx('#98cc86'));
        K.commit(topsImg, Lr, hx('#1c3620'));
      }
      const topsIdx = []; for (let i = 0; i < n * n; i++) if (topsImg.d[i]) topsIdx.push(i);

      const wisps = Array.from({ length: 4 }, (_, k) => ({ x: top.x + R.range(-0.6, 0.6) * top.rx, ph: R.range(0, TAU), per: R.range(3.5, 5.5), off: k / 4 }));
      const pollens = setK === 'Porch Breeze' ? Array.from({ length: 8 }, () => ({ x: R.range(0, n), y: R.range(2, yh + 14), ph: R.range(0, 1), sp: R.range(0.08, 0.14) })) : [];

      let pour = -1, nextPour = g.home ? 1.2 : R.range(0.6, 2.4), pourN = 0, px0 = top.x + (g.home ? 2 : R.range(-4, 4));
      const PD = 3.2;
      const drops = []; // tapped bouncy butter pats & syrup splash droplets!
      const startPour = (t, targetX) => {
        pour = t; pourN++;
        px0 = targetX !== undefined ? clamp(Math.round(targetX), top.x - 11, top.x + 11) : top.x + Math.round((K.hash(pourN, 5, seed) - 0.5) * 9);
        for (const sl of slots) {
          if (Math.abs(sl.x - px0) < 8 || K.hash(pourN, sl.x, seed) < 0.35) {
            sl.Lt = sl.Lt + 5 + K.hash(sl.x, pourN, 7) * 9;
            sl.bead = -0.6 - K.hash(pourN, sl.x, 11) * 1.5;
          }
        }
      };

      return (t, dt) => {
        dt = dt || 1 / 12;
        for (const tp of g.input.taps()) {
          const tx = tp.x * n, ty = tp.y * n;
          startPour(t, tx);
          // Drop a bouncy fresh pat of butter + syrup splash droplets!
          drops.push({ kind: 'pat', x: clamp(tx, top.x - 9, top.x + 9), y: Math.min(ty, top.y - 10), yEnd: top.y - 1, t0: t });
          for (let j = 0; j < 6; j++) {
            const a = -Math.PI * (0.15 + 0.7 * K.hash(pourN, j, 19)), sp = 8 + K.hash(j, pourN, 23) * 10;
            drops.push({ kind: 'spl', x: px0, y: top.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, t0: t });
          }
        }
        const drag = g.input.down && g.input.inside;
        if (drag) {
          px0 = clamp(Math.round(g.input.x * n), top.x - 11, top.x + 11);
          pour = t;
          for (const sl of slots) if (Math.abs(sl.x - px0) < 5) sl.Lt = Math.min(sl.max, sl.L + dt * 10);
        } else if (pour < 0 && t > nextPour) startPour(t);

        const pt = pour >= 0 ? t - pour : -1;
        if (!drag && pour >= 0 && pt > PD) { pour = -1; nextPour = t + 11 + K.hash(pourN, 3, seed) * 6; }

        amt = (drag || pt >= 0) ? Math.min(1.02, amt + dt * 0.14) : Math.max(0.82, amt - dt * 0.012);
        for (const sl of slots) {
          if (sl.bead > -50) { sl.bead += dt * 7.5; if (sl.bead > sl.L + 1) sl.bead = -99; }
          const grow = clamp((sl.Lt - sl.L) * 0.55, 0, 6) * dt;
          sl.L += grow;
          if (sl.L > sl.max) { pool = Math.min(5.5, pool + (sl.L - sl.max) * 0.05); sl.L = sl.max; sl.Lt = Math.min(sl.Lt, sl.max); }
        }

        d.set(plateImg);
        // Syrup pool on plate
        K.ell(g, top.x, baseY + 0.5, top.rx + pool, 4.3 + pool * 0.4, (x, y, nx, ny) => {
          const r = Math.hypot(nx, ny);
          return ny > 0 && r > 0.86 ? S[3] : nx < -0.5 && ny > 0 && r > 0.7 ? S[4] : r > 0.92 ? S[1] : S[2];
        });
        for (const i of ST.idx) d[i] = ST.img[i];

        // Glossy top syrup pool
        const sr = top.rx * amt, sry = top.ry * amt;
        for (let y = Math.floor(top.y - sry - 1); y <= Math.ceil(top.y + sry + 1); y++) for (let x = Math.floor(top.x - sr - 1); x <= Math.ceil(top.x + sr + 1); x++) {
          if (x < 0 || y < 0 || x >= n || y >= n) continue;
          const nx = (x + 0.5 - top.x) / sr, ny = (y + 0.5 - top.y) / sry, a = Math.atan2(ny, nx), r = Math.hypot(nx, ny) * (1 + Math.sin(a * 5 + seed) * 0.06 + Math.sin(a * 3 - 1) * 0.05);
          if (r > 1) continue;
          const e = ST.eOf(top, x); if (e < 0 || y + 0.5 > top.y + e + 1.2) continue;
          const lit = -nx * 0.7 - ny * 0.7;
          let c = r > 0.86 ? S[1] : lit > 0.62 && r > 0.4 ? S[3] : S[2];
          const ga = a + Math.PI * 0.75 + Math.sin(t * 0.4) * 0.25;
          if (r > 0.55 && r < 0.75 && Math.abs(Math.atan2(Math.sin(ga), Math.cos(ga))) < 0.35) c = S[4];
          d[y * n + x] = c;
        }

        // Front drips
        for (const sl of slots) {
          const L = Math.round(sl.L); if (L < 1) continue;
          const atPlate = L >= sl.max;
          for (let q = 0; q < L; q++) {
            const y = sl.y0 + q, fat = !atPlate && q >= L - 2, bd = sl.bead > -50 && Math.abs(q - sl.bead) < 1.2;
            const gl = frac(q / 9 - t * 0.15 + sl.ph) < 0.08;
            put(g, sl.x, y, gl || (bd && q === Math.round(sl.bead)) ? S[4] : S[3]);
            put(g, sl.x + 1, y, q === L - 1 && !atPlate ? S[1] : S[2]);
            if (sl.w > 2 && q < L * 0.7) put(g, sl.x + 2, y, S[1]);
            if (fat || bd) put(g, sl.x + 2, y, S[1]);
            if (bd) put(g, sl.x - 1, y, S[2]);
          }
          if (!atPlate) { put(g, sl.x, sl.y0 + L, S[1]); put(g, sl.x + 1, sl.y0 + L, S[0]); }
        }

        // Melting butter pat
        {
          const m = 1 - Math.exp(-t / 45), bx = bx0 + bdir * m * 4, by = top.y + 1.5, w = 6 - Math.round(m * 2), hgt = m > 0.5 ? 1 : 2;
          K.ell(g, bx - bdir * 1.5, by + 0.5, w * 0.5 + 1.5 + m * 2, 1.6 + m * 0.5, (x, y) => { const i = y * n + x; return d[i] === S[2] || d[i] === S[3] || d[i] === S[1] ? mix(d[i], BUTTER[2], 0.55) : 0; });
          const x0 = Math.round(bx - w / 2), yt = Math.round(by - hgt - 2);
          rect(Lr, x0, yt, w, 2, BUTTER[3]); rect(Lr, x0 + Math.round(w * 0.6), yt, w - Math.round(w * 0.6), 2, BUTTER[2]);
          rect(Lr, x0, yt + 2, w, hgt, BUTTER[1]); put(Lr, x0, yt + 2, BUTTER[2]);
          put(Lr, x0, yt, 0); put(Lr, x0 + w - 1, yt, 0); put(Lr, x0 + 1, yt, GLINT);
          commitBox(g, Lr, BUTTER[0], x0 - 1, yt - 1, x0 + w, yt + hgt + 3);
        }

        for (const i of topsIdx) d[i] = topsImg.d[i];

        // Tapped bouncy butter pats & splashes
        for (let i = drops.length - 1; i >= 0; i--) {
          const dr = drops[i], age = t - dr.t0;
          if (dr.kind === 'pat') {
            if (age > 4.5) { drops.splice(i, 1); continue; }
            const fall = Math.min(1, age / 0.35), bounce = age > 0.35 && age < 0.7 ? Math.abs(Math.sin((age - 0.35) * 9)) * 2.5 * (1 - (age - 0.35) / 0.35) : 0;
            const py = Math.round(dr.y + (dr.yEnd - dr.y) * fall * fall - bounce), px = Math.round(dr.x);
            const squash = age > 0.32 && age < 0.46 ? 1 : 0;
            rect(Lr, px - 2 - squash, py - 2 + squash, 5 + squash * 2, 3 - squash, BUTTER[3]);
            rect(Lr, px - 2 - squash, py, 5 + squash * 2, 1, BUTTER[1]);
            put(Lr, px - 1, py - 2 + squash, GLINT);
            commitBox(g, Lr, BUTTER[0], px - 4, py - 3, px + 5, py + 3);
          } else {
            if (age > 0.55) { drops.splice(i, 1); continue; }
            const sx = Math.round(dr.x + dr.vx * age), sy = Math.round(dr.y + dr.vy * age + 22 * age * age);
            put(g, sx, sy, age < 0.25 ? S[4] : S[3]);
          }
        }

        // Pouring syrup stream (live aimed when dragging, timed when auto/tapped)
        if (drag || pt >= 0) {
          const head = drag ? 1 : Math.min(1, pt / 0.32);
          const tail = drag ? 0 : (pt > PD - 0.42 ? (pt - (PD - 0.42)) / 0.42 : 0);
          const ty = top.y - 1, y0 = Math.round(tail * ty), y1 = Math.round(head * ty);
          for (let y = y0; y <= y1; y++) {
            const x = Math.round(px0 + Math.sin(y * 0.25 + t * 2.5) * 0.6 * (1 - y / Math.max(1, ty)));
            put(g, x, y, frac((y - t * 18) / 11) < 0.12 ? S[4] : S[3]); put(g, x + 1, y, S[2]);
            if (y < 4) put(g, x - 1, y, S[2]);
          }
          if (head >= 1 && tail < 1) {
            const rr = 1.5 + frac(t * 1.8) * 4;
            K.ell(g, px0 + 0.5, ty + 0.5, rr, rr * 0.35, (x, y, nx, ny) => Math.hypot(nx, ny) > 0.7 ? S[3] : 0);
            rect(g, px0 - 1, ty, 4, 1, S[3]); put(g, px0, ty - 1, S[4]);
          }
        }
        // Porch breeze sunlit drifting petals/pollen
        for (const p of pollens) {
          const u = frac(t * p.sp + p.ph), x = Math.round(frac(p.x / n + u) * n), y = Math.round(p.y + Math.sin(u * TAU * 2) * 1.5);
          put(g, x, y, hx('#fff4d0'));
        }
        // Extra shown-only Garnish on top of the stack
        if (garnK === 'Powdered Sugar') {
          for (let q = 0; q < 14; q++) {
            const gx = Math.round(top.x + (K.hash(q, 1, seed + 41) - 0.5) * top.rx * 1.6);
            const gy = Math.round(top.y + (K.hash(q, 2, seed + 41) - 0.5) * top.ry * 1.4);
            put(g, gx, gy, (q & 1) ? WHITE : hx('#f2ece4'));
          }
        } else if (garnK === 'Chocolate Chips') {
          const ch0 = hx('#2c160e'), ch1 = hx('#56301c');
          for (let q = 0; q < 8; q++) {
            const gx = Math.round(top.x + (K.hash(q, 3, seed + 43) - 0.5) * top.rx * 1.5);
            const gy = Math.round(top.y + (K.hash(q, 4, seed + 43) - 0.5) * top.ry * 1.2);
            put(g, gx, gy, ch0); put(g, gx + 1, gy, ch1); put(g, gx, gy - 1, ch1);
          }
        } else if (garnK === 'Mint Sprig') {
          const mx = Math.round(top.x - 4), my = Math.round(top.y - 3), sw = Math.sin(t * 2.2) > 0.3 ? 1 : 0;
          const m0 = hx('#1e5a32'), m1 = hx('#3a924c'), m2 = hx('#7ad076');
          put(g, mx, my, m0); put(g, mx - 1, my - 1, m1); put(g, mx - 2, my - 1 + sw, m2);
          put(g, mx + 1, my - 1, m1); put(g, mx + 2, my - 2 + sw, m2); put(g, mx, my - 2, m2);
        } else if (garnK === 'Cinnamon Dust') {
          for (let q = 0; q < 10; q++) {
            const gx = Math.round(top.x + (K.hash(q, 5, seed + 47) - 0.5) * top.rx * 1.6);
            const gy = Math.round(top.y + (K.hash(q, 6, seed + 47) - 0.5) * top.ry * 1.3);
            put(g, gx, gy, (q & 1) ? hx('#8a3c14') : hx('#b45822'));
          }
          const rx = plateCx - 16, ry = plateY + 1;
          rect(g, rx, ry, 5, 1, hx('#7c3818')); rect(g, rx + 1, ry + 1, 5, 1, hx('#a8582c'));
        }
        // Extra shown-only Table Accent on opposite table corner from sideX
        if (accK !== 'None') {
          const ax = sideX < n * 0.5 ? n - 7 : 6, ay = yh + 9;
          if (accK === 'Folded Napkin') {
            rect(g, ax - 3, ay - 2, 7, 5, hx('#e6dfd0')); rect(g, ax - 3, ay - 2, 7, 1, WHITE);
            rect(g, ax - 2, ay, 5, 1, CL[1]); rect(g, ax - 3, ay + 3, 7, 1, hx('#9e9482'));
          } else if (accK === 'Salt & Pepper') {
            rect(g, ax - 3, ay - 2, 3, 4, hx('#eef2f8')); rect(g, ax - 3, ay - 3, 3, 1, hx('#9aa0b0'));
            rect(g, ax + 1, ay - 2, 3, 4, hx('#3a3640')); rect(g, ax + 1, ay - 3, 3, 1, hx('#9aa0b0'));
            put(g, ax - 2, ay - 1, WHITE); put(g, ax + 2, ay - 1, hx('#6a6674'));
          } else if (accK === 'Flower Bud') {
            rect(g, ax - 1, ay - 1, 3, 4, hx('#b8c8d4')); put(g, ax - 1, ay, WHITE);
            put(g, ax, ay - 2, hx('#3a7a3a')); put(g, ax, ay - 3, hx('#3a7a3a'));
            const sw = Math.sin(t * 2) > 0.3 ? 1 : 0;
            rect(g, ax - 1 + sw, ay - 5, 3, 2, hx('#f06482')); put(g, ax + sw, ay - 5, hx('#ffd64a'));
          } else if (accK === 'Jam Jar') {
            rect(g, ax - 2, ay - 2, 5, 5, hx('#981e36')); rect(g, ax - 1, ay - 1, 2, 3, hx('#d43c54'));
            rect(g, ax - 2, ay - 3, 5, 1, hx('#e8dcc4')); rect(g, ax - 1, ay - 4, 3, 1, hx('#d0443c'));
            put(g, ax - 1, ay - 1, WHITE);
          }
        }
        // Rare Find Tier 1: Gold Leaf Butter crown & shimmering gold-leaf flecks rising with steam
        if (rf.tier === 1) {
          const g0 = hx('#a66e10'), g1 = hx('#f0bc2e'), g2 = hx('#fff08a');
          const gx = Math.round(top.x), gy = Math.round(top.y - 3);
          rect(g, gx - 2, gy - 1, 5, 2, g1); put(g, gx - 2, gy - 2, g2); put(g, gx, gy - 2, g2); put(g, gx + 2, gy - 2, g2);
          put(g, gx - 1, gy, g0); put(g, gx + 1, gy, g0);
          for (let q = 0; q < 4; q++) {
            const u = frac(t * 0.42 + q * 0.25);
            const fx = Math.round(top.x + (q - 1.5) * 4 + Math.sin(t * 2.4 + q) * 1.4), fy = Math.round(top.y - 3 - u * 11);
            if (fy >= 1) put(g, fx, fy, ((t * 6 + q) | 0) & 1 ? WHITE : g2);
          }
        }
        // Rare Find Tier 2: Secret Syrup Mouse peeking happily at the plate rim!
        if (rf.tier === 2) {
          const dir = rfMouseSide, mx = dir > 0 ? Math.min(n - 5, plateCx + 19) : Math.max(4, plateCx - 19);
          const my = plateY + 4;
          const m0 = hx('#686274'), m1 = hx('#9e98ac'), m2 = hx('#d2cce0'), mPk = hx('#f29ca8');
          const bob = Math.sin(t * 3.5) > 0.4 ? -1 : 0;
          const blink = ((t * 0.65) % 4) > 3.7;
          // Plump little grey mouse body & head peeking over plate rim
          rect(g, mx - 2, my - 2 + bob, 5, 4, m1); rect(g, mx - 1, my - 3 + bob, 3, 2, m2);
          // Round pink-lined ears
          rect(g, mx - 3, my - 4 + bob, 2, 2, m0); put(g, mx - 2, my - 4 + bob, mPk);
          rect(g, mx + 2, my - 4 + bob, 2, 2, m0); put(g, mx + 2, my - 4 + bob, mPk);
          // Pink button nose & blinking eyes facing stack
          put(g, mx - dir, my - 2 + bob, blink ? m0 : ink);
          put(g, mx + dir, my - 2 + bob, blink ? m0 : ink);
          put(g, mx, my - 1 + bob, mPk);
          // Tiny pink paws clutching plate edge + curling tail
          put(g, mx - 1, my - 1 + bob, mPk); put(g, mx + 1, my - 1 + bob, mPk);
          put(g, mx + dir * 3, my + 1, mPk); put(g, mx + dir * 4, my + (((t * 4) | 0) & 1), mPk);
        }
        steam(g, wisps, top.y - 2, n * 0.22, t, hx('#f4f4f2'), 1);
      };
    },
  });

  // =========================================================================================================
  // 2. TEA KETTLE
  // Light (Standard): directional kitchen key light (window, lamp, or midnight glow) over tiled wall, window,
  // copper rack or cabin hearth; burner flame throws blue/orange upward onto the kettle foot.
  // =========================================================================================================
  const KETTLES = {
    'Red Enamel': pal('#3a0c10 #7a1a1e #b8302c #e2604a #ffc8b0'),
    Cream: pal('#4a3e2e #8a7a62 #c8b894 #e8dcbc #fffaec'),
    Teal: pal('#0e2a2c #1e5a5a #2f8a84 #6ac0b0 #d8f6ea'),
    Mustard: pal('#3a2a06 #7a5a10 #c08e1c #e8b84a #fff2b8'),
    Copper: pal('#3a1408 #7a3214 #b8602e #e49866 #ffe0c0'),
    'Cast Iron': pal('#16141c #2c2a36 #484654 #747284 #b4b2c4'),
  };
  const TILES = {
    Blue: pal('#1a2236 #34507a #4e6e9c #6a8ab4'), Green: pal('#16241e #2e5444 #467a62 #64987c'),
    Cream: pal('#2e2820 #6e6250 #8e8068 #ab9c80'), Terracotta: pal('#2a1610 #6e3a28 #94523a #b06e50'),
  };
  const STOVES = { White: pal('#36384c #84879c #c0c0cc #e8e4dc'), Black: pal('#10101a #242430 #3c3c48 #605e6a'), Mint: pal('#1e3430 #4e7a6e #84b0a0 #b4d8c8') };
  const HOURS2 = {
    Morning: { key: hx('#e8f2ff'), k: 0.34, amb: hx('#1a2234') },
    Evening: { key: hx('#ffc878'), k: 0.36, amb: hx('#1e1422') },
    Night: { key: hx('#8aa2ff'), k: 0.12, amb: hx('#0a0c1c') },
  };
  const PROFILES = {
    Round: [6, 8, 9.2, 10, 10.6, 11, 11, 11, 10.8, 10.4, 9.8, 9, 8.2],
    Bell: [4.6, 5.2, 5.8, 6.4, 7, 7.6, 8.2, 8.8, 9.4, 10, 10.6, 11, 11.2],
    Gooseneck: [5.4, 6.2, 6.8, 7.2, 7.6, 8.0, 8.4, 8.8, 9.2, 9.6, 9.8, 9.6, 9.0],
  };
  const FLAME = pal('#1a2a8a #2f5cf0 #6ea8ff #c8eaff'), COIL = pal('#4a0c06 #a42a0c #f0601a #ffb454');
  const STEAMC = hx('#f6f8fc');

  // Helper: draw a crisp kettle body+spout+handle sprite for standard or legendary
  function buildKettleSprite(n, kx, topY, prof, KC, shapeK, HC, ink, opts = {}) {
    const KS = K.layer(n), LD = K.layer(n), H = prof.length, Lk = [-0.6, -0.55, 0.6];
    for (let r = 0; r < H; r++) {
      const w = prof[r], y = topY + r, v = r / (H - 1);
      for (let x = Math.round(kx - w); x < Math.round(kx + w); x++) {
        const nx = (x + 0.5 - kx) / w, ny = (v - 0.45) * 1.1;
        let c = K.cel(nx, ny, Lk, [KC[1], KC[1], KC[2], KC[3]]);
        if (nx > -0.58 && nx < -0.38 && v > 0.14 && v < 0.62) c = KC[4];
        if (nx > 0.72) c = KC[1];
        if (opts.hobnail && (x & 1) && (y & 1) && Math.abs(nx) < 0.7 && v > 0.2 && v < 0.85) c = KC[3];
        if (opts.rivets && (r === 2 || r === H - 3) && Math.abs(x - kx) % 4 === 0) c = KC[4];
        if (opts.motif && opts.motif(x, y, nx, v)) c = opts.motifC;
        if (r === H - 1 && !opts.noBand) c = opts.bandC || KC[1];
        if (r === 0 && !opts.noBand) c = opts.bandC || KC[1];
        put(KS, x, y, c);
      }
    }
    // Thicker, clearer spout (or graceful S-curve gooseneck)
    const spX = kx + prof[Math.round(H * 0.6)] - 2, spY = topY + Math.round(H * 0.6);
    let tipX, tipY;
    if (shapeK === 'Gooseneck') {
      for (let q = 0; q <= 18; q++) {
        const u = q / 18;
        const x = spX + u * 10 + Math.sin(u * Math.PI) * 1.5;
        const y = spY + 1 - Math.pow(u, 1.35) * 13;
        const wd = u < 0.3 ? 1.5 : 1;
        for (let k = -Math.floor(wd); k <= Math.floor(wd); k++) put(KS, x + k * 0.8, y, k < 0 ? KC[3] : k > 0 ? KC[1] : KC[2]);
        if (q === 18) { tipX = Math.round(x); tipY = Math.round(y); }
      }
    } else {
      const spA = -0.82, spL = 11, sux = Math.cos(spA), suy = Math.sin(spA);
      for (let q = 0; q <= spL; q++) {
        const x = spX + sux * q, y = spY + suy * q, wd = q < 5 ? 2 : 1.4;
        for (let k = -Math.ceil(wd); k <= Math.ceil(wd); k++) {
          if (Math.abs(k) > wd) continue;
          put(KS, x - suy * k * 0.85, y + sux * k * 0.85, k < 0 ? KC[3] : k > 0 ? KC[1] : KC[2]);
        }
      }
      tipX = Math.round(spX + sux * (spL + 1)); tipY = Math.round(spY + suy * (spL + 1));
      rect(KS, tipX - 1, tipY - 1, 3, 2, opts.capC || hx('#2c2834')); put(KS, tipX - 2, tipY + 1, opts.capC || hx('#2c2834'));
    }
    // Lid
    K.ell(LD, kx + 0.5, topY, prof[0] - 1, 2.2, (x, y, nx, ny) => ny > 0.2 ? 0 : nx < -0.3 ? KC[3] : KC[2]);
    rect(LD, kx - 1, topY - 3, 3, 2, opts.knobC || hx('#241e28')); put(LD, kx - 1, topY - 3, KC[4]);
    // Arch handle
    const ha = prof[0] + 2, hb = 8;
    for (let k = 0; k <= 40; k++) {
      const th = Math.PI * (0.08 + 0.84 * k / 40), x = kx + 0.5 + Math.cos(th) * ha, y = topY - 1 - Math.sin(th) * hb;
      put(KS, x, y, HC[1]); put(KS, x, y - 1, Math.cos(th) > 0.2 ? HC[1] : HC[2]);
    }
    for (const sx of [-1, 1]) rect(KS, kx + sx * (ha - 1) - (sx < 0 ? 0 : 1), topY - 1, 2, 2, KC[1]);
    const grab = L => { const tmp = { n, d: new Uint32Array(n * n) }; K.commit(tmp, L, ink); const out = []; for (let i = 0; i < n * n; i++) if (tmp.d[i]) out.push(i, tmp.d[i]); return out; };
    return { kSpr: grab(KS), lSpr: grab(LD), tipX, tipY, hb };
  }

  add({
    name: 'Tea Kettle', countTraits: ["Kitchen","Kettle","Shape","Rare Find"], seed: 0, sizes: [50], fps: 12,
    interactive: 'Tap to lift or stoke a whistle burst; hold & drag up to lift or sideways to crank the flame.',
    recipe: 'A kettle heating on the stove across four kitchen backdrops (Tiled Wall, Window Sill, Copper Rack, Wood Stove) with gas flames or glowing coils, rising steam that builds to a rattling whistle, and an oven mitt that lifts it off the heat. Tap to trigger a whistle burst or lift; hold and drag up to lift the kettle or sideways to dial the burner.',
    make(R, U, g) {
      const { n, d } = g;
      const leg = legOf(g, 'Tea Kettle', ['Mecha Boiler', 'Vector Boil', 'Quicksilver Kettle']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');

      // ================= LEGENDARY 0: MECHA BOILER =================
      // Light: plasma thruster pit under the kettle and pulsing amber hazard beacons illuminate a heavy
      // industrial gunmetal mecha hangar bay; cold steel-slate gantry ambient with glowing telemetry.
      if (leg && leg.id === 0) {
        const LR = leg.R;
        const chsK = wpick(LR, [['Gunmetal Amber', 3], ['Valkyrie White', 3], ['Stealth Crimson', 3]]);
        const bayK = wpick(LR, [['Crane Gantry', 3], ['Reactor Silo', 3], ['Launch Deck', 3]]);
        const telK = wpick(LR, [['Bar Graph', 3], ['Radar Scope', 3], ['Status Matrix', 3]]);
        T(g, 'Chassis', chsK); T(g, 'Bay', bayK); T(g, 'Telemetry', telK);
        const MC = {
          'Gunmetal Amber': {
            arm: pal('#141a24 #2c384a #4c5e78 #8298b6 #d8e6f6'),
            pls: pal('#4a1404 #b8420c #ff8c1e #ffd84a #fff8cc'),
            haz: hx('#ffb824'), ui: hx('#36d8ff'),
          },
          'Valkyrie White': {
            arm: pal('#1c2434 #52627a #98aac0 #d8e2ee #f8fbff'),
            pls: pal('#08244a #1460b8 #2eb8ff #9cf0ff #f2fdff'),
            haz: hx('#ffa81c'), ui: hx('#ff7a28'),
          },
          'Stealth Crimson': {
            arm: pal('#12101a #242232 #3e3c52 #6c6a84 #b8b6d0'),
            pls: pal('#4a0812 #b01628 #ff3844 #ff9860 #fff0c8'),
            haz: hx('#ffb428'), ui: hx('#ff4a58'),
          },
        }[chsK];
        const BAY = pal('#0a0e16 #141c2a #202c3e #34445c #526682');
        const ink = hx('#090c14'), seed = LR.int(1, 999);
        const by = 37, kx = 22, P0 = PROFILES.Bell;
        const prof = Array.from({ length: 15 }, (_, r) => {
          const v = r / 14 * (P0.length - 1), a = Math.floor(v), b = Math.min(P0.length - 1, a + 1);
          return (P0[a] + (P0[b] - P0[a]) * (v - a)) * 1.24;
        });
        const topY = by - prof.length;
        const bg = { n, d: new Uint32Array(n * n) };

        // Industrial steel hangar bulkhead panels
        for (let y = 0; y < 34; y++) for (let x = 0; x < n; x++) {
          const rib = x % 10 === 0 || y === 16;
          bg.d[y * n + x] = rib ? BAY[0] : (x % 10 === 1 ? BAY[2] : BAY[1]);
        }
        // Hangar Bay structural architecture
        if (bayK === 'Crane Gantry') {
          rect(bg, 0, 2, n, 3, BAY[2]); rect(bg, 0, 5, n, 1, BAY[0]);
          for (let x = 1; x < n; x += 4) { put(bg, x, 3, MC.haz); put(bg, x + 1, 3, MC.haz); }
          // Twin vertical steel I-beams
          for (const bx of [3, 44]) { rect(bg, bx, 6, 3, 28, BAY[2]); rect(bg, bx + 1, 6, 1, 28, BAY[3]); }
        } else if (bayK === 'Reactor Silo') {
          // Twin glowing vertical plasma coolant columns
          for (const px of [5, 42]) {
            rect(bg, px - 1, 0, 5, 34, BAY[2]);
            rect(bg, px, 2, 3, 30, MC.pls[0]);
            for (let y = 3; y < 31; y += 3) rect(bg, px, y, 3, 2, MC.pls[2]);
            for (let y = 4; y < 31; y += 6) put(bg, px + 1, y, MC.pls[4]);
          }
          K.glow(bg, 6, 16, 10, MC.pls[2], 2, 0.25); K.glow(bg, 43, 16, 10, MC.pls[2], 2, 0.25);
        } else {
          // Launch Deck: angled blast shield wings behind kettle
          for (let y = 8; y < 34; y++) {
            const off = Math.round((y - 8) * 0.22);
            rect(bg, 2 + off, y, 4, 1, BAY[3]); rect(bg, 44 - off, y, 4, 1, BAY[3]);
            if (y % 5 === 0) { put(bg, 3 + off, y, MC.haz); put(bg, 45 - off, y, MC.haz); }
          }
        }
        // Telemetry display screen frame in upper-left or upper-right
        const tx0 = bayK === 'Reactor Silo' ? 11 : 4, ty0 = 7;
        rect(bg, tx0, ty0, 12, 9, BAY[0]); rect(bg, tx0, ty0, 12, 1, BAY[4]); rect(bg, tx0, ty0 + 8, 12, 1, BAY[3]);

        // Heavy steel gantry deck with diagonal amber/obsidian hazard chevrons
        for (let y = 34; y < n; y++) for (let x = 0; x < n; x++) {
          if (y === 34) bg.d[y * n + x] = BAY[4];
          else if (y === 35 || y === 36) bg.d[y * n + x] = (((x + y) >> 1) & 1) ? MC.haz : BAY[0];
          else if (y < 41) bg.d[y * n + x] = (x % 8 === 0) ? BAY[0] : BAY[2];
          else if (y === 41) bg.d[y * n + x] = BAY[4];
          else bg.d[y * n + x] = BAY[0];
        }
        // Recessed plasma exhaust vent grating in deck front
        rect(bg, 11, 43, 28, 5, MC.pls[0]);
        for (let x = 14; x < 38; x += 4) rect(bg, x, 43, 1, 5, BAY[1]);
        K.glow(bg, kx, by, 17, MC.pls[2], 3, 0.36);

        // Armored Mecha Boiler sprite with seam lines, hazard collar & plasma visor
        const armorMotif = (x, y, nx, v) => (r => r === 3 || r === 11)(Math.round(v * 14)) || (Math.abs(nx) > 0.62 && v > 0.25 && v < 0.78);
        const { kSpr, lSpr, tipX, tipY, hb } = buildKettleSprite(
          n, kx, topY, prof, MC.arm, 'Bell', [BAY[0], BAY[2], MC.haz], ink,
          { rivets: true, bandC: MC.haz, capC: MC.pls[3], knobC: MC.haz, motif: armorMotif, motifC: MC.arm[0] }
        );
        const puffs = Array.from({ length: 8 }, (_, k) => ({ off: k / 8, a: LR.range(-0.22, 0.22), sz: LR.range(1.5, 2.4) }));
        let heat = 0.85, lift = -1, burst = 0;
        const L0 = K.layer(n);

        return (t, dt) => {
          dt = dt || 1 / 12;
          for (const tp of g.input.taps()) {
            burst = 1.25; heat = 1.1;
            if (tp.y * n < 34 && lift < 0) lift = 0;
          }
          const drag = g.input.down && g.input.inside;
          if (burst > 0) burst = Math.max(0, burst - dt * 1.4);
          if (lift >= 0) { lift += dt / 6.2; if (lift >= 1) lift = -1; }
          const dragUp = drag && g.input.y < 0.65 ? clamp((0.65 - g.input.y) * 2.2, 0, 1) : 0;
          const up = drag ? dragUp : (lift < 0 ? 0 : lift < 0.2 ? ease(lift / 0.2) : lift < 0.7 ? 1 : 1 - ease((lift - 0.7) / 0.3));
          if (drag && g.input.y >= 0.65) heat = clamp(0.3 + g.input.x * 0.9, 0.2, 1.2);
          else heat = up < 0.1 ? Math.min(1.16, heat + dt / 8.5) : Math.max(0.35, heat - dt / 1.5);
          if (heat >= 1.15 && lift < 0 && !drag) lift = 0;
          const ky = -Math.round(up * 7);
          d.set(bg.d);

          // Live Telemetry Monitor readout
          if (telK === 'Bar Graph') {
            for (let b = 0; b < 5; b++) {
              const hgt = clamp(1 + Math.round((Math.sin(t * 3 + b * 1.3) * 0.35 + 0.55) * heat * 5), 1, 6);
              for (let q = 0; q < hgt; q++) put(g, tx0 + 1 + b * 2, ty0 + 7 - q, q >= 4 ? MC.haz : MC.ui);
            }
          } else if (telK === 'Radar Scope') {
            const rcx = tx0 + 6, rcy = ty0 + 4;
            K.ell(g, rcx, rcy, 3.2, 3.2, (x, y, nx, ny) => Math.abs(Math.hypot(nx, ny) - 0.85) < 0.2 ? BAY[3] : 0);
            const an = t * 2.6;
            X.line(g, rcx, rcy, rcx + Math.cos(an) * 3, rcy + Math.sin(an) * 3, MC.ui);
            put(g, rcx, rcy, MC.haz);
          } else {
            for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) {
              const on = K.hash(c, r, Math.floor(t * 4 + c)) < 0.55;
              put(g, tx0 + 2 + c * 2, ty0 + 2 + r * 2, on ? (r === 0 ? MC.haz : MC.ui) : BAY[2]);
            }
          }

          // Alternating amber warning beacons on left & right gantry stanchions
          const strobe = Math.sin(t * (burst > 0.2 ? 14 : 5.5)) > 0;
          for (let bi = 0; bi < 2; bi++) {
            const bx = bi === 0 ? 2 : 46, on = bi === 0 ? strobe : !strobe;
            rect(g, bx, 31, 2, 3, BAY[3]);
            rect(g, bx, 29, 2, 2, on ? MC.haz : MC.pls[1]);
            if (on) { put(g, bx, 28, WHITE); K.glow(g, bx + 0.5, 29.5, 5, MC.haz, 2, 0.42); }
          }

          // Glowing plasma vents in lower deck + thruster plume under kettle
          for (let x = 12; x < 38; x++) if ((x - 14) % 4 !== 0) for (let y = 44; y < 48; y++) {
            const fl = K.hash(x, y + Math.floor(t * 10), seed);
            put(g, x, y, fl < 0.28 ? MC.pls[4] : fl < 0.68 ? MC.pls[3] : MC.pls[2]);
          }
          for (let k = 0; k < 14; k++) {
            const a = k / 14 * TAU, fx = Math.round(kx + Math.cos(a) * 9.5), fy = Math.round(by + Math.sin(a) * 1.4);
            const fh = 2 + Math.round(K.hash(k, Math.floor(t * 12), seed) * (1.8 + heat * 1.8 + burst * 1.5));
            for (let q = 0; q < fh; q++) put(g, fx, fy - q, q === fh - 1 ? MC.pls[4] : q === 0 ? MC.pls[1] : MC.pls[3]);
          }

          // Armored Mecha Boiler sprite + lid rattle
          for (let k = 0; k < kSpr.length; k += 2) { const i = kSpr[k] + ky * n; if (i >= 0 && i < n * n) d[i] = kSpr[k + 1]; }
          const rattle = (heat > 0.92 || burst > 0) && (Math.floor(t * 12) & 1) ? -1 : 0;
          for (let k = 0; k < lSpr.length; k += 2) { const i = lSpr[k] + (ky + rattle) * n; if (i >= 0 && i < n * n) d[i] = lSpr[k + 1]; }

          // Glowing recessed Plasma Core Slit + thermal telemetry bar on kettle belly!
          const gy = topY + 7 + ky;
          rect(g, kx - 6, gy - 1, 13, 5, ink);
          rect(g, kx - 5, gy, 11, 3, MC.pls[0]);
          const fillW = clamp(Math.round(heat * 9.5), 2, 11);
          rect(g, kx - 5, gy, fillW, 3, MC.pls[2]);
          rect(g, kx - 5, gy + 1, Math.max(1, fillW - 1), 1, heat > 0.9 || burst > 0.2 ? WHITE : MC.pls[4]);
          // Side armor vents glowing softly
          put(g, kx - 8, gy + 1, MC.ui); put(g, kx + 8, gy + 1, MC.ui);

          // Overhead hydraulic gantry clamp descending when lifted
          if (up > 0.02) {
            const cy = topY - hb - 2 + ky;
            rect(L0, kx - 2, 0, 5, Math.max(0, cy), BAY[2]); rect(L0, kx - 1, 0, 2, Math.max(0, cy), BAY[4]);
            rect(L0, kx - 6, cy - 1, 13, 2, MC.haz);
            rect(L0, kx - 6, cy + 1, 2, 4, BAY[3]); rect(L0, kx + 5, cy + 1, 2, 4, BAY[3]);
            commitBox(g, L0, ink, kx - 7, 0, kx + 8, cy + 6);
          }

          // Superheated plasma vapor vent jet from armored spout
          const wl = clamp((heat - 0.5) * 2 + burst, 0, 1.35), sx = tipX + 1, sy = tipY - 1 + ky;
          if (wl > 0.05) {
            for (const p of puffs) {
              const life = frac(t * 0.95 + p.off), dist = 2 + life * 12;
              const x = sx + (0.68 + p.a) * dist, y = sy - 0.72 * dist - life * life * 5;
              const r = p.sz * (0.65 + life * 1.35);
              const col = life < 0.35 ? MC.pls[4] : life < 0.7 ? MC.pls[3] : MC.ui;
              K.ell(g, x, y, r, r * 0.8, (xx, yy) => mix(d[yy * n + xx], col, Math.min(1, (1 - life) * wl * 0.95)));
            }
          }
        };
      }

      // ================= LEGENDARY 1: VECTOR BOIL =================
      // Light: electric cyan-blue wireframe vectors and blazing gold targeting HUD ticks illuminate a
      // pitch-dark cyber-indigo void with a glowing Tron horizon grid and live laser scan sweep.
      if (leg && leg.id === 1) {
        const LR = leg.R;
        const spcK = wpick(LR, [['Cyan & Gold', 3], ['Azure & Magenta', 3], ['Volt & Amber', 3]]);
        const grdK = wpick(LR, [['Horizon Deck', 3], ['Orbital Scope', 3], ['Hex Matrix', 3]]);
        const swpK = wpick(LR, [['Vertical Scan', 3], ['Radial Pulse', 3], ['Dual Crosshair', 3]]);
        T(g, 'Spectrum', spcK); T(g, 'Grid', grdK); T(g, 'Sweep', swpK);
        const HV = {
          'Cyan & Gold': {
            void: pal('#050816 #080e26 #0e1a42'),
            grid: hx('#143068'), wire: pal('#1458a8 #24b0ff #8ceeff #ffffff'),
            hud: pal('#7a3e08 #f0a418 #ffe670 #fffbe0'),
          },
          'Azure & Magenta': {
            void: pal('#060618 #0b0c2c #141648'),
            grid: hx('#22246a'), wire: pal('#2450c8 #44a2ff #a6e6ff #ffffff'),
            hud: pal('#6a1450 #e03698 #ff88d0 #ffe8f6'),
          },
          'Volt & Amber': {
            void: pal('#040a16 #081428 #0e2240'),
            grid: hx('#143a58'), wire: pal('#12708a #2ad4e4 #9cf8ff #ffffff'),
            hud: pal('#803208 #ff8c18 #ffd458 #fff6cc'),
          },
        }[spcK];
        const by = 37, kx = 22, P0 = PROFILES.Round;
        const prof = Array.from({ length: 15 }, (_, r) => {
          const v = r / 14 * (P0.length - 1), a = Math.floor(v), b = Math.min(P0.length - 1, a + 1);
          return (P0[a] + (P0[b] - P0[a]) * (v - a)) * 1.22;
        });
        const topY = by - prof.length, H = prof.length;
        const bg = { n, d: new Uint32Array(n * n) };

        // Pitch-dark deep indigo cyber-void
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          bg.d[y * n + x] = y < 14 ? HV.void[0] : y < 34 ? HV.void[1] : HV.void[2];
        }
        // Tron Horizon Deck / Orbital Scope / Hex Matrix backdrop
        if (grdK === 'Horizon Deck') {
          rect(bg, 0, 34, n, 1, HV.wire[1]);
          for (const gy of [37, 40, 44, 48]) rect(bg, 0, gy, n, 1, HV.grid);
          for (let k = -5; k <= 5; k++) X.line(bg, 25 + k * 4, 34, 25 + k * 14, 49, HV.grid);
        } else if (grdK === 'Orbital Scope') {
          for (const rad of [11, 18, 24]) {
            K.ell(bg, kx, 26, rad, rad, (x, y, nx, ny) => Math.abs(Math.hypot(nx, ny) - 0.94) < 0.08 ? HV.grid : 0);
          }
          for (let x = 2; x < n - 2; x += 3) put(bg, x, 26, HV.grid);
          for (let y = 2; y < n - 2; y += 3) put(bg, kx, y, HV.grid);
          rect(bg, 2, by, n - 4, 1, HV.wire[0]);
        } else {
          // Circuit bus traces on cyber-void
          for (let y = 4; y < 48; y += 8) for (let x = 2; x < n - 2; x++) if ((x + y) % 3 !== 0) bg.d[y * n + x] = HV.grid;
          for (let x = 6; x < n - 4; x += 10) for (let y = 4; y < 48; y++) if (y % 4 !== 0) bg.d[y * n + x] = HV.grid;
          rect(bg, 0, by, n, 1, HV.wire[1]);
        }
        // Crisp HUD corner brackets & side elevation ruler ticks
        const corner = (x0, y0, sx, sy) => {
          for (let q = 0; q < 5; q++) { put(bg, x0 + sx * q, y0, HV.hud[1]); put(bg, x0, y0 + sy * q, HV.hud[1]); }
          put(bg, x0, y0, HV.hud[2]);
        };
        corner(2, 2, 1, 1); corner(n - 3, 2, -1, 1); corner(2, n - 3, 1, -1); corner(n - 3, n - 3, -1, -1);
        for (let y = 10; y <= 38; y += 4) rect(bg, 2, y, y % 8 === 2 ? 3 : 2, 1, HV.hud[1]);
        for (let x = 10; x <= 40; x += 5) rect(bg, x, n - 3, 1, 2, HV.hud[1]);
        K.glow(bg, kx, 28, 17, HV.wire[0], 3, 0.34);

        const dataBubbles = Array.from({ length: 14 }, (_, k) => ({
          x: kx + LR.range(-8, 8), ph: k / 14, sp: LR.range(0.5, 0.95),
        }));
        const pings = [];
        let lift = -1, boilBoost = 0;

        return (t, dt) => {
          dt = dt || 1 / 12;
          for (const tp of g.input.taps()) {
            pings.push({ x: tp.x * n, y: tp.y * n, t0: t });
            boilBoost = 1.4;
            if (tp.y * n < 34 && lift < 0) lift = 0;
          }
          const drag = g.input.down && g.input.inside;
          if (boilBoost > 0) boilBoost = Math.max(0, boilBoost - dt);
          if (lift >= 0) { lift += dt / 6; if (lift >= 1) lift = -1; }
          const up = drag ? clamp((0.7 - g.input.y) * 2, 0, 1)
            : (lift < 0 ? 0 : lift < 0.25 ? ease(lift / 0.25) : lift < 0.7 ? 1 : 1 - ease((lift - 0.7) / 0.3));
          const ky = -Math.round(up * 6);
          d.set(bg.d);

          // Live scan sweep bar coordinate
          const scanY = Math.round(4 + frac(t * 0.42) * 40);
          const radPulse = 4 + frac(t * 0.65) * 24;
          if (swpK === 'Vertical Scan') {
            for (let x = 3; x < n - 3; x++) {
              d[scanY * n + x] = mix(d[scanY * n + x], HV.wire[2], 0.45);
              if (scanY > 3) d[(scanY - 1) * n + x] = mix(d[(scanY - 1) * n + x], HV.wire[0], 0.3);
            }
          } else if (swpK === 'Radial Pulse') {
            K.ell(g, kx, 28 + ky, radPulse, radPulse * 0.75, (x, y, nx, ny) => Math.abs(Math.hypot(nx, ny) - 0.94) < 0.09 ? HV.wire[1] : 0);
          }

          // Glowing Tron vector burner ring beneath kettle
          K.ell(g, kx, by + 1, 12, 2.8, (x, y, nx, ny) => {
            const r = Math.hypot(nx, ny);
            return Math.abs(r - 0.88) < 0.16 ? HV.hud[2] : Math.abs(r - 0.48) < 0.16 ? HV.wire[1] : 0;
          });
          // Upward vector thermal chevrons
          for (let k = -2; k <= 2; k++) {
            const fx = kx + k * 4, fy = by - ((Math.floor(t * 9 + k * 2) % 3));
            put(g, fx, fy, HV.hud[2]); put(g, fx, fy + 1, HV.hud[1]);
          }

          // Holographic 3D Wireframe Kettle Body + Rotating Meridian Ribs
          for (let r = 0; r < H; r++) {
            const w = prof[r], y = topY + r + ky, xl = Math.round(kx - w), xr = Math.round(kx + w);
            if (y < 2 || y >= n - 2) continue;
            const onScan = swpK === 'Vertical Scan' && Math.abs(y - scanY) <= 1;
            // Subtle holo interior fill + horizontal scanline slices
            for (let x = xl + 1; x < xr; x++) {
              if (onScan) d[y * n + x] = mix(d[y * n + x], HV.wire[2], 0.65);
              else if (r % 3 === 0) d[y * n + x] = mix(d[y * n + x], HV.wire[0], 0.45);
              else if (r >= 7 && ((x + y) & 1)) d[y * n + x] = mix(d[y * n + x], HV.wire[0], 0.22);
            }
            // Rotating 3D wireframe longitude meridians
            for (let m = 0; m < 3; m++) {
              const mx = Math.round(kx + Math.sin(t * 0.9 + m * (Math.PI / 3)) * (w - 1));
              put(g, mx, y, onScan ? WHITE : HV.wire[1]);
            }
            // Razor-sharp glowing cyan outer contour
            put(g, xl, y, onScan ? WHITE : HV.wire[2]); put(g, xl + 1, y, HV.wire[1]);
            put(g, xr, y, onScan ? WHITE : HV.wire[2]); put(g, xr - 1, y, HV.wire[1]);
            if (r === 0 || r === H - 1) for (let x = xl; x <= xr; x++) put(g, x, y, HV.wire[2]);
            if (r === 7) for (let x = xl + 1; x < xr; x++) if ((x + Math.floor(t * 6)) & 1) put(g, x, y, HV.hud[2]);
          }

          // Wireframe Spout + glowing gold muzzle ring
          const spX = kx + 10, spY = topY + 8 + ky;
          X.line(g, spX, spY - 2, spX + 10, spY - 11, HV.wire[2]);
          X.line(g, spX + 1, spY + 1, spX + 11, spY - 9, HV.wire[1]);
          rect(g, spX + 9, spY - 12, 3, 2, HV.hud[2]); put(g, spX + 10, spY - 12, WHITE);

          // Glowing arch handle wireframe
          const ha = prof[0] + 2.2, hb = 8;
          for (let k = 0; k <= 34; k++) {
            const th = Math.PI * (0.08 + 0.84 * k / 34);
            const hx0 = Math.round(kx + Math.cos(th) * ha), hy0 = Math.round(topY - 1 + ky - Math.sin(th) * hb);
            put(g, hx0, hy0, HV.wire[2]); put(g, hx0, hy0 - 1, HV.wire[0]);
          }

          // Floating Holo Lid + Gold Targeting Reticle around Kettle Core
          const lidOff = (Math.floor(t * 10) % 4 === 0 || boilBoost > 0.3) ? -2 : -1;
          for (let x = kx - 6; x <= kx + 6; x++) put(g, x, topY + ky + lidOff, HV.wire[3]);
          rect(g, kx - 1, topY - 2 + ky + lidOff, 3, 2, HV.hud[2]);
          // Gold HUD targeting lock-on brackets flanking kettle
          const bx0 = kx - 14, bx1 = kx + 14, by0 = topY + ky - 1, by1 = by + ky;
          for (let q = 0; q < 3; q++) {
            put(g, bx0 + q, by0, HV.hud[2]); put(g, bx0, by0 + q, HV.hud[2]);
            put(g, bx1 - q, by0, HV.hud[2]); put(g, bx1, by0 + q, HV.hud[2]);
            put(g, bx0 + q, by1, HV.hud[1]); put(g, bx0, by1 - q, HV.hud[1]);
            put(g, bx1 - q, by1, HV.hud[1]); put(g, bx1, by1 - q, HV.hud[1]);
          }
          if (swpK === 'Dual Crosshair') {
            const ty = topY + 8 + ky;
            for (let q = -4; q <= 4; q++) if (Math.abs(q) > 1) { put(g, kx + q, ty, HV.hud[2]); put(g, kx, ty + q, HV.hud[2]); }
            put(g, kx, ty, WHITE);
          }

          // Rising digital boil-data particles inside holo-kettle
          const bSp = 1 + boilBoost;
          for (const b of dataBubbles) {
            const life = frac(t * b.sp * bSp + b.ph);
            const bx = Math.round(b.x + Math.sin(t * 5 + b.ph * 10) * 0.7), by0 = Math.round(topY + H - 2 + ky - life * (H - 7));
            put(g, bx, by0, life > 0.65 ? WHITE : HV.hud[2]);
          }

          // Hard-light vector steam arcs streaming from spout
          for (let q = 0; q < 12; q++) {
            const life = frac(t * 1.1 + q / 12);
            const sx = Math.round(spX + 11 + life * 11), sy = Math.round(spY - 11 - life * 11 - Math.sin(life * Math.PI) * 2);
            if (sx < n - 1 && sy > 1) {
              put(g, sx, sy, (q & 1) ? HV.wire[3] : HV.hud[2]);
              if (q % 3 === 0) put(g, sx - 1, sy, HV.wire[1]);
            }
          }

          // Live gold targeting reticle when dragging
          if (drag) {
            const dx = Math.round(g.input.x * n), dy = Math.round(g.input.y * n);
            for (let q = -5; q <= 5; q++) if (Math.abs(q) > 1) { put(g, dx + q, dy, HV.hud[2]); put(g, dx, dy + q, HV.hud[2]); }
            K.ell(g, dx, dy, 4.2, 4.2, (x, y, nx, ny) => Math.abs(Math.hypot(nx, ny) - 0.88) < 0.2 ? HV.wire[2] : 0);
          }

          // Tap HUD lock-on shockwaves
          for (let i = pings.length - 1; i >= 0; i--) {
            const pg = pings[i], age = t - pg.t0;
            if (age > 0.75) { pings.splice(i, 1); continue; }
            const r = 2 + age * 18;
            K.ell(g, pg.x, pg.y, r, r, (x, y, nx, ny) => Math.abs(Math.hypot(nx, ny) - 0.9) < 0.14 ? (age < 0.3 ? WHITE : HV.hud[2]) : 0);
          }
        };
      }

      // ================= LEGENDARY 2: QUICKSILVER KETTLE =================
      // Light: razor-sharp neon sky bands (cyan, pearl-white horizon, magenta/gold bounce) reflect across
      // mirror-polished liquid chrome on a dark brushed-steel deck with rippling liquid mercury below.
      if (leg && leg.id === 2) {
        const LR = leg.R;
        const refK = wpick(LR, [['Synth Horizon', 3], ['Solar Chrome', 3], ['Arctic Bismuth', 3]]);
        const srfK = wpick(LR, [['Liquid Ripples', 3], ['Brushed Steel', 3], ['Faceted Chrome', 3]]);
        const finK = wpick(LR, [['Mirror Smooth', 3], ['Damascus Wave', 3], ['Chrome Ribbed', 3]]);
        T(g, 'Reflection', refK); T(g, 'Surface', srfK); T(g, 'Finish', finK);
        const QM = {
          'Synth Horizon': {
            sky: [hx('#0a1026'), hx('#163064'), hx('#2494d8'), hx('#9cf2ff'), hx('#ffffff'), hx('#161428'), hx('#742478'), hx('#e448a8'), hx('#ff9ce0')],
            wall: pal('#0a0c16 #141828 #22283e #3a425e'),
            neonA: hx('#48e0ff'), neonB: hx('#ff58c0'),
          },
          'Solar Chrome': {
            sky: [hx('#0e0a1e'), hx('#261c52'), hx('#5448a8'), hx('#ffd888'), hx('#ffffff'), hx('#1a121c'), hx('#8c2c1c'), hx('#f47c24'), hx('#ffe27a')],
            wall: pal('#0c0a16 #181426 #2a223a #443858'),
            neonA: hx('#ffd464'), neonB: hx('#ff5c38'),
          },
          'Arctic Bismuth': {
            sky: [hx('#06121e'), hx('#0e3248'), hx('#22a8a4'), hx('#a8fff0'), hx('#ffffff'), hx('#121028'), hx('#4a2894'), hx('#9858f4'), hx('#e0b8ff')],
            wall: pal('#080e18 #121c2c #1e2e44 #344a66'),
            neonA: hx('#58ffe0'), neonB: hx('#b06eff'),
          },
        }[refK];
        const ink = hx('#090b14'), seed = LR.int(1, 999);
        const by = 37, kx = 22, P0 = PROFILES.Bell;
        const prof = Array.from({ length: 15 }, (_, r) => {
          const v = r / 14 * (P0.length - 1), a = Math.floor(v), b = Math.min(P0.length - 1, a + 1);
          return (P0[a] + (P0[b] - P0[a]) * (v - a)) * 1.24;
        });
        const topY = by - prof.length, H = prof.length;

        // Precompute 64-step razor-sharp chrome environment reflection LUT (Sorayama-style neon horizon!)
        const envLut = new Uint32Array(64);
        for (let k = 0; k < 64; k++) {
          const u = k / 63;
          let c;
          if (u < 0.14) c = mix(QM.sky[0], QM.sky[1], u / 0.14);
          else if (u < 0.30) c = mix(QM.sky[1], QM.sky[2], (u - 0.14) / 0.16);
          else if (u < 0.43) c = mix(QM.sky[2], QM.sky[3], (u - 0.30) / 0.13);
          else if (u < 0.50) c = mix(QM.sky[3], QM.sky[4], (u - 0.43) / 0.07); // razor-sharp white horizon flare!
          else if (u < 0.58) c = QM.sky[5]; // deep dark-steel chrome horizon cut!
          else if (u < 0.72) c = mix(QM.sky[5], QM.sky[6], (u - 0.58) / 0.14);
          else if (u < 0.88) c = mix(QM.sky[6], QM.sky[7], (u - 0.72) / 0.16);
          else c = mix(QM.sky[7], QM.sky[8], (u - 0.88) / 0.12);
          envLut[k] = c;
        }

        // Dark brushed-steel chamber with vibrant neon sky-strip bands reflected in background
        const bg = { n, d: new Uint32Array(n * n) };
        for (let y = 0; y < 35; y++) for (let x = 0; x < n; x++) {
          let c;
          if (srfK === 'Faceted Chrome') {
            const fac = (((x + y) >> 3) + ((x - y + 64) >> 3)) & 3;
            c = QM.wall[fac];
          } else {
            const grain = K.hash(x >> 2, y, seed) < 0.22 ? 1 : 0;
            c = QM.wall[clamp((y > 26 ? 2 : y > 16 ? 1 : 0) + grain, 0, 3)];
          }
          // Crisp horizontal neon sky light-tubes reflected across upper dark steel wall
          if (y === 8 || y === 9) c = y === 8 ? QM.neonA : mix(QM.neonA, WHITE, 0.55);
          else if (y === 7 || y === 10) c = mix(c, QM.neonA, 0.38);
          else if (y === 14) c = QM.neonB;
          else if (y === 13 || y === 15) c = mix(c, QM.neonB, 0.32);
          bg.d[y * n + x] = c;
        }
        // Dark polished steel deck below y=35
        for (let y = 35; y < n; y++) for (let x = 0; x < n; x++) {
          bg.d[y * n + x] = y === 35 ? QM.neonA : y === 36 ? QM.wall[3] : QM.wall[y > 44 ? 0 : 1];
        }

        // Precompute 3D surface normal map for mirror-chrome kettle body, spout, handle & lid!
        const kPix = [], lPix = [];
        const kMask = new Uint8Array(n * n), lMask = new Uint8Array(n * n);
        for (let r = 0; r < H; r++) {
          const w = prof[r], y = topY + r, v = r / (H - 1);
          for (let x = Math.round(kx - w); x <= Math.round(kx + w); x++) {
            if (x < 0 || x >= n || y < 0 || y >= n) continue;
            const nx = (x + 0.5 - kx) / Math.max(1, w), ny = (v - 0.48) * 1.65;
            kMask[y * n + x] = 1;
            let mod = 0;
            if (finK === 'Damascus Wave') mod = Math.sin(nx * 5.0 + v * 6.5) * 0.065;
            else if (finK === 'Chrome Ribbed') mod = Math.cos(nx * 7.5) * 0.055;
            kPix.push({ i: y * n + x, x, y, nx, ny, mod, rim: Math.abs(nx) > 0.88 && r > 0 && r < H - 1 });
          }
        }
        // Gooseneck / sleek chrome spout
        const spX = kx + prof[Math.round(H * 0.6)] - 2, spY = topY + Math.round(H * 0.6);
        let tipX = spX + 10, tipY = spY - 11;
        for (let q = 0; q <= 18; q++) {
          const u = q / 18, cx0 = spX + u * 10 + Math.sin(u * Math.PI) * 1.4, cy0 = spY + 1 - Math.pow(u, 1.32) * 13;
          const wd = u < 0.35 ? 1.5 : 1;
          for (let k = -Math.floor(wd); k <= Math.floor(wd); k++) {
            const px = Math.round(cx0 + k * 0.85), py = Math.round(cy0);
            if (px >= 0 && px < n && py >= 0 && py < n && !kMask[py * n + px]) {
              kMask[py * n + px] = 1;
              kPix.push({ i: py * n + px, x: px, y: py, nx: k * 0.5, ny: -0.25 + u * 0.2, mod: 0, edge: false });
            }
          }
          if (q === 18) { tipX = Math.round(cx0); tipY = Math.round(cy0); }
        }
        // Arch chrome handle
        const ha = prof[0] + 2, hb = 8;
        for (let k = 0; k <= 38; k++) {
          const th = Math.PI * (0.08 + 0.84 * k / 38);
          const hx0 = Math.round(kx + 0.5 + Math.cos(th) * ha), hy0 = Math.round(topY - 1 - Math.sin(th) * hb);
          for (let dy = -1; dy <= 0; dy++) {
            const py = hy0 + dy;
            if (hx0 >= 0 && hx0 < n && py >= 0 && py < n && !kMask[py * n + hx0]) {
              kMask[py * n + hx0] = 1;
              kPix.push({ i: py * n + hx0, x: hx0, y: py, nx: Math.cos(th) * 0.7, ny: dy < 0 ? -0.55 : 0.3, mod: 0, edge: false });
            }
          }
        }
        // Lid pixels
        for (let y = topY - 3; y <= topY + 1; y++) for (let x = kx - 7; x <= kx + 7; x++) {
          const inDome = Math.hypot((x - kx) / 5.5, (y - topY) / 2.1) <= 1 && y <= topY;
          const inKnob = x >= kx - 1 && x <= kx + 1 && y >= topY - 3 && y <= topY - 2;
          if ((inDome || inKnob) && x >= 0 && x < n && y >= 0 && y < n) {
            lMask[y * n + x] = 1;
            lPix.push({ i: y * n + x, nx: (x - kx) / 6, ny: inKnob ? -0.6 : -0.35 });
          }
        }
        // Outline pixel lists for crisp 1px dark-steel edge
        const kOut = [];
        for (let y = 1; y < n - 1; y++) for (let x = 1; x < n - 1; x++) {
          const i = y * n + x;
          if (!kMask[i] && (kMask[i - 1] || kMask[i + 1] || kMask[i - n] || kMask[i + n])) kOut.push(i);
        }

        const pearls = Array.from({ length: 12 }, (_, k) => ({ off: k / 12, sw: LR.range(0, TAU), sz: LR.range(1.2, 2.0) }));
        const ripples = [];
        let lift = -1, flashT = -9, tapN = 0;

        return (t, dt) => {
          dt = dt || 1 / 12;
          for (const tp of g.input.taps()) {
            tapN++; flashT = t;
            ripples.push({ x: tp.x * n, y: Math.max(38, tp.y * n), t0: t });
            if (tp.y * n < 34 && lift < 0) lift = 0;
          }
          const drag = g.input.down && g.input.inside;
          if (lift >= 0) { lift += dt / 5.8; if (lift >= 1) lift = -1; }
          const up = drag ? clamp((0.68 - g.input.y) * 2.0, 0, 1)
            : (lift < 0 ? 0.08 + 0.06 * Math.sin(t * 1.5) : lift < 0.25 ? ease(lift / 0.25) : lift < 0.7 ? 1 : 1 - ease((lift - 0.7) / 0.3));
          const ky = -Math.round(up * 6);
          const envShift = (drag ? (g.input.x - 0.5) * 0.34 : Math.sin(t * 1.2) * 0.09) + (t - flashT < 0.5 ? (0.5 - (t - flashT)) * 0.45 : 0);
          d.set(bg.d);

          // Rippling Liquid Quicksilver Mirror Pool across dark steel deck (y=37..49)
          for (let y = 37; y < n; y++) {
            const dy = (y - 38.5) * 2.4;
            for (let x = 0; x < n; x++) {
              const dist = Math.hypot(x - kx, dy);
              const wave = srfK === 'Brushed Steel'
                ? Math.sin(y * 1.6 - t * 3.5) * 0.08 + Math.sin(x * 0.3) * 0.04
                : Math.sin(dist * 0.75 - t * 4.2) * 0.14;
              const u = clamp(0.46 + (y - 37) / 20 + wave + envShift * 0.5, 0, 0.99);
              let col = envLut[(u * 63) | 0];
              if (dist > 18 && srfK === 'Liquid Ripples') col = mix(col, QM.wall[0], clamp((dist - 18) / 14, 0, 0.75));
              d[y * n + x] = col;
            }
          }
          // Glowing mercury ring directly beneath kettle
          K.ell(g, kx, by + 1, 11.5, 2.4, (x, y, nx, ny) => {
            const r = Math.hypot(nx, ny);
            return Math.abs(r - 0.85) < 0.18 ? WHITE : r < 0.7 ? QM.neonA : 0;
          });

          // Kettle dark-steel outline
          for (const i of kOut) { const j = i + ky * n; if (j >= 0 && j < n * n) d[j] = ink; }
          // Mirror-Chrome Kettle Body sampling animated Sorayama reflection LUT!
          for (const p of kPix) {
            const j = p.i + ky * n; if (j < 0 || j >= n * n) continue;
            const u = clamp(0.45 + p.ny * 0.44 + p.nx * 0.14 + p.mod + envShift, 0, 0.99);
            let col = envLut[(u * 63) | 0];
            // Razor-sharp curved specular glint along left shoulder
            if (p.nx > -0.58 && p.nx < -0.38 && p.ny > -0.62 && p.ny < -0.02) col = WHITE;
            else if (p.rim) col = p.nx < 0 ? QM.neonA : QM.neonB;
            d[j] = col;
          }
          // Mirror-Chrome Lid
          const rattle = (t - flashT < 0.7) && (Math.floor(t * 12) & 1) ? -1 : 0;
          for (const p of lPix) {
            const j = p.i + (ky + rattle) * n; if (j >= 0 && j < n * n) {
              const u = clamp(0.42 + p.ny * 0.35 + p.nx * 0.25 + envShift, 0, 0.99);
              d[j] = envLut[(u * 63) | 0];
            }
          }

          // Iridescent chrome vapor pearls rising from spout
          const sx = tipX + 1, sy = tipY - 1 + ky;
          for (const pr of pearls) {
            const life = frac(t * 0.55 + pr.off);
            const px = sx + life * 10 + Math.sin(t * 2.4 + pr.sw) * 1.8, py = sy - life * 14;
            if (px >= 1 && px < n - 1 && py >= 1 && py < n - 1) {
              const r = pr.sz * (1 - life * 0.45);
              K.ell(g, px, py, r, r, (x, y, nx, ny) => nx + ny < -0.45 ? WHITE : ny < 0.15 ? QM.neonA : QM.neonB);
            }
          }

          // Tap mercury impact ripples on deck
          for (let i = ripples.length - 1; i >= 0; i--) {
            const rp = ripples[i], age = t - rp.t0;
            if (age > 0.85) { ripples.splice(i, 1); continue; }
            const r = 2 + age * 18;
            K.ell(g, rp.x, rp.y, r, r * 0.32, (x, y, nx, ny) => Math.abs(Math.hypot(nx, ny) - 0.88) < 0.16 ? (age < 0.35 ? WHITE : QM.neonA) : 0);
          }
        };
      }

      // ================= STANDARD TEA KETTLE =================
      const rf = rareOf(g, 'Tea Kettle', 'Brass Whistle Bird', 'Teacup Hamster');
      const kitK = choose(g, R, 'Tiled Wall', [['Tiled Wall', 36], ['Window Sill', 26], ['Copper Rack', 22], ['Wood Stove', 16]]);
      const colK = choose(g, R, 'Red Enamel', [['Red Enamel', 26], ['Copper', 22], ['Teal', 18], ['Mustard', 16], ['Cream', 12], ['Cast Iron', 6]]);
      const shapeK = choose(g, R, 'Round', [['Round', 42], ['Bell', 32], ['Gooseneck', 26]]);
      const hourK = choose(g, R, 'Evening', [['Evening', 38], ['Morning', 34], ['Night', 28]]);
      const heatK = choose(g, R, 'Gas', [['Gas', 65], ['Coil', 35]]);
      const tileK = choose(g, R, 'Blue', [['Blue', 3], ['Green', 2], ['Cream', 2], ['Terracotta', 2]]);
      const stoveK = choose(g, R, 'White', [['White', 3], ['Black', 2], ['Mint', 2]]);
      T(g, 'Kitchen', kitK); T(g, 'Kettle', colK); T(g, 'Shape', shapeK); T(g, 'Hour', hourK); T(g, 'Heat', heatK);
      T(g, 'Rare Find', rf.label);
      const rfHamCream = rf.tier === 2 ? rf.R.bool() : false;

      const KC = KETTLES[colK], TL = TILES[tileK], HR = HOURS2[hourK], ST = STOVES[kitK === 'Wood Stove' ? 'Black' : stoveK], P0 = PROFILES[shapeK];
      const prof = Array.from({ length: 15 }, (_, r) => { const v = r / 14 * (P0.length - 1), a = Math.floor(v), b = Math.min(P0.length - 1, a + 1); return (P0[a] + (P0[b] - P0[a]) * (v - a)) * 1.2; });
      const flip = g.home ? false : R.bool(0.35), seed = R.int(1, 999);
      const key = HR.key, amb = HR.amb, night = hourK === 'Night';
      const by = 37, kx = g.home ? 22 : 21 + R.int(-1, 2), H = prof.length, topY = by - H;
      const glowC = heatK === 'Gas' ? FLAME[2] : COIL[2], ink = hx('#140c12');
      const dim = c => mix(c, amb, night ? 0.52 : 0.14);

      // ---- Kitchen Wall Backdrop (4 structurally distinct architectures!) ----
      const bg = { n, d: new Uint32Array(n * n) };
      if (kitK === 'Tiled Wall') {
        const tw = tileK === 'Blue' || tileK === 'Terracotta' ? 5 : 6, tht = tileK === 'Blue' || tileK === 'Terracotta' ? 5 : 3;
        for (let y = 0; y < 34; y++) for (let x = 0; x < n; x++) {
          const row = Math.floor(y / tht), off = tht === 3 && row & 1 ? 3 : 0, gx = (x + off) % tw, gy = y % tht;
          const grout = gx === 0 || gy === 0, li = Math.hypot(x / n - 0.05, y / n) + X.dith4(x, y) * 0.08;
          let c = grout ? TL[0] : gy === 1 && gx < tw - 1 ? TL[3] : gx === tw - 1 ? TL[1] : TL[2];
          if (tileK === 'Blue' && !grout && (row + Math.floor((x + off) / tw)) % 2) c = gy === 1 && gx < tw - 1 ? hx('#8aa0c4') : gx === tw - 1 ? hx('#4a6290') : hx('#6a84b0');
          c = li < 0.45 ? mix(c, key, HR.k * 0.7) : li < 0.8 ? mix(c, key, HR.k * 0.3) : mix(c, amb, 0.25);
          bg.d[y * n + x] = dim(c);
        }
      } else if (kitK === 'Window Sill') {
        const wallC = pal('#2a2832 #4e4a58 #767082');
        for (let y = 0; y < 34; y++) for (let x = 0; x < n; x++) bg.d[y * n + x] = dim(wallC[x < 10 || x > 39 ? 1 : 2]);
        // Window opening with sky & sill
        const sky = hourK === 'Morning' ? pal('#5a8ec8 #84b6e4 #c4e0f4') : hourK === 'Evening' ? pal('#322652 #78486c #e08a58') : pal('#080d24 #121a3e #1e2856');
        for (let y = 2; y < 23; y++) for (let x = 8; x < 42; x++) {
          bg.d[y * n + x] = sky[y < 9 ? 0 : y < 16 ? 1 : 2];
        }
        if (night) { put(bg, 14, 7, hx('#fff4c8')); put(bg, 34, 6, hx('#d4e4ff')); put(bg, 28, 12, hx('#ffe6a8')); }
        // Mullions, window frame & tiny potted herb on the sill
        rect(bg, 7, 1, 36, 1, dim(hx('#d8d0c0'))); rect(bg, 7, 23, 36, 2, dim(hx('#e4dcc8')));
        rect(bg, 7, 1, 2, 23, dim(hx('#d8d0c0'))); rect(bg, 41, 1, 2, 23, dim(hx('#b8b0a0')));
        rect(bg, 24, 2, 2, 21, dim(hx('#cfc6b4'))); rect(bg, 8, 12, 34, 1, dim(hx('#cfc6b4')));
        // Terracotta herb pot on right sill
        rect(bg, 35, 19, 4, 4, dim(hx('#b85838'))); rect(bg, 34, 18, 6, 1, dim(hx('#d2704a')));
        K.ell(bg, 37, 16, 3.2, 2.5, (x, y, nx, ny) => dim(ny < 0 ? hx('#589450') : hx('#2e6234')));
      } else if (kitK === 'Copper Rack') {
        const WB = pal('#2a1812 #4e2e20 #744830 #966242');
        for (let y = 0; y < 34; y++) for (let x = 0; x < n; x++) {
          const plank = x % 7 === 0;
          bg.d[y * n + x] = dim(plank ? WB[0] : WB[1 + ((x / 7 | 0) % 2)]);
        }
        // Brass hanging rail with mini skillet & ladle
        rect(bg, 2, 7, 46, 2, dim(hx('#d4a24a'))); rect(bg, 2, 9, 46, 1, dim(hx('#7a541c')));
        // Mini hanging skillet left
        rect(bg, 8, 9, 2, 6, dim(hx('#383844')));
        K.ell(bg, 9, 18, 4.2, 4.2, (x, y, nx, ny) => dim(Math.hypot(nx, ny) > 0.72 ? hx('#5a5a6a') : hx('#24242e')));
        // Hanging ladle right
        rect(bg, 41, 9, 1, 8, dim(hx('#c8ccd6')));
        K.ell(bg, 41, 18, 2.6, 2.2, (x, y, nx, ny) => dim(ny < 0 ? hx('#e0e4ec') : hx('#8a8e9c')));
      } else {
        // Wood Stove: dark timber wall + warm hearth bricks behind
        for (let y = 0; y < 34; y++) for (let x = 0; x < n; x++) {
          const br = ((x + ((y >> 1) & 1) * 3) % 6 === 0) || (y % 3 === 0);
          bg.d[y * n + x] = dim(br ? hx('#261210') : (K.hash(x >> 2, y >> 1, seed) < 0.35 ? hx('#5a261c') : hx('#743424')));
        }
        // Cast-iron stovepipe rising on left
        rect(bg, 4, 0, 8, 34, dim(hx('#24222c'))); rect(bg, 5, 0, 2, 34, dim(hx('#484654')));
        rect(bg, 3, 14, 10, 2, dim(hx('#5c5868')));
      }

      // ---- Stove top & front ----
      for (let y = 34; y < n; y++) for (let x = 0; x < n; x++) {
        let c;
        if (y === 34) c = ST[1];
        else if (y < 41) c = y < 36 ? ST[2] : mix(ST[2], ST[3], 0.5);
        else if (y === 41) c = kitK === 'Wood Stove' ? hx('#8a6842') : hx('#dfe2ea');
        else if (y === 42) c = hx('#565866');
        else c = y === 47 ? ST[0] : y > 47 ? ST[1] : ST[2];
        if (y > 34 && y < 41) c = mix(c, key, HR.k * (1 - x / n) * 0.6);
        bg.d[y * n + x] = dim(c);
      }
      if (kitK === 'Wood Stove') {
        rect(bg, 13, 44, 24, 4, hx('#4a1208'));
        for (let x = 16; x < 35; x += 3) rect(bg, x, 44, 1, 4, hx('#1c1a22'));
      } else {
        for (const kxp of [6, 16, 34, 44]) {
          K.ell(bg, kxp + 0.5, 45, 2.1, 2, (x, y, nx, ny) => nx + ny < -0.6 ? hx('#f0f0f4') : nx + ny < 0.5 ? hx('#b8bcc8') : hx('#6a6e7c'));
          rect(bg, kxp, 43, 1, 2, hx('#2a2a34'));
        }
        rect(bg, 12, 48, 26, 1, hx('#c8ccd6'));
      }
      // Burner pan & grate
      K.ell(bg, kx + 0.5, by + 0.5, 12, 2.8, (x, y, nx, ny) => Math.hypot(nx, ny) > 0.82 ? hx('#3a3a44') : hx('#16141c'));
      if (heatK === 'Gas') { for (const px of [-11, -5, 5, 11]) rect(bg, kx + px, by - 1, 1, 2, hx('#2a2830')); rect(bg, kx - 11, by - 2, 23, 1, hx('#2a2830')); }
      else K.ell(bg, kx + 0.5, by + 0.5, 7, 1.8, (x, y, nx, ny) => { const r = Math.hypot(nx, ny); return Math.abs(r - 0.4) < 0.15 || Math.abs(r - 0.85) < 0.15 ? hx('#2a2026') : 0; });
      K.glow(bg, kx + 0.5, by, 15, glowC, 3, night ? 0.42 : 0.22);

      // Teapot & larger readable mug with tea tag
      const L0 = K.layer(n), tpx = 44, tpy = by - 5;
      const TPC = K.tones(R.pick([hx('#7a3a20'), hx('#e8e2d4'), hx('#3e6a5a'), hx('#2e4a7a')]));
      X.line(L0, tpx - 5, tpy, tpx - 9, tpy - 4, (x, y) => { put(L0, x, y, TPC[2]); put(L0, x, y + 1, TPC[1]); });
      K.ell(L0, tpx, tpy, 6.0, 4.6, (x, y, nx, ny) => K.cel(nx, ny, [-0.6, -0.5, 0.6], [TPC[1], TPC[1], TPC[2], TPC[3]]));
      rect(L0, tpx - 4, tpy - 5, 8, 1, TPC[1]); K.ell(L0, tpx + 0.5, tpy - 5.5, 3.5, 1.5, (x, y, nx, ny) => ny < 0 ? TPC[3] : TPC[2]);
      rect(L0, tpx, tpy - 8, 2, 2, TPC[1]); put(L0, tpx - 3, tpy - 2, TPC[4]);
      K.commit(bg, L0, ink);
      const cupx = 5, cupy = by - 1, CC = K.tones(R.pick([hx('#ebe6dc'), hx('#d86a5a'), hx('#e8c860'), hx('#8ab0d8')]));
      K.ell(L0, cupx + 0.5, cupy + 1.5, 5.4, 1.4, (x, y, nx, ny) => ny < 0 ? CC[3] : CC[2]);
      K.commit(bg, L0, ink);
      for (let k = 0; k < 6; k++) rect(L0, cupx - 3 + (k === 5 ? 1 : 0), cupy - 5 + k, k === 5 ? 6 : 8, 1, k === 0 ? CC[3] : k > 3 ? CC[1] : CC[2]);
      rect(L0, cupx - 2, cupy - 5, 6, 1, hx('#e8d8b8')); put(L0, cupx - 3, cupy - 4, CC[4]);
      put(L0, cupx + 5, cupy - 4, CC[1]); put(L0, cupx + 6, cupy - 3, CC[1]); put(L0, cupx + 6, cupy - 2, CC[1]); put(L0, cupx + 5, cupy - 1, CC[1]);
      K.commit(bg, L0, ink);
      put(bg, cupx - 1, cupy - 5, hx('#f0e8d8')); put(bg, cupx - 4, cupy - 4, hx('#f0e8d8')); put(bg, cupx - 4, cupy - 3, hx('#f0e8d8')); rect(bg, cupx - 5, cupy - 2, 2, 2, hx('#e05a3a'));

      // Kettle sprite
      const wood = colK === 'Cream' || colK === 'Copper' || (colK === 'Cast Iron' && R.bool());
      const HC = wood ? [hx('#5a2e16'), hx('#9a5a2c'), hx('#d0905a')] : [hx('#181620'), hx('#32303c'), hx('#625e6e')];
      const { kSpr, lSpr, tipX, tipY, hb } = buildKettleSprite(n, kx, topY, prof, KC, shapeK, HC, ink, {
        hobnail: colK === 'Cast Iron',
        bandC: colK === 'Copper' || colK === 'Cast Iron' ? KC[1] : hx('#201c26'),
      });
      const footY = by - 1;

      // Quilted oven mitt
      const MC = K.tones(R.pick([hx('#c03a34'), hx('#3a6ab0'), hx('#e0a83a'), hx('#4a8a5a')]));
      const mitt = spr(['.wwwwwwwwww...', '.wcwcwcwcwc...', 'aaaaaaaaaaaa..', 'aaaaaaaaaaaa..', 'aaaaaaaaaaaaa.', 'aaaaaaaaaaaaaa', 'aaaaaaaaaaa.aa', 'aaaaaaaaaaa.aa', 'aaaaaaaaaaa.a.', 'aaaaaaaaaaa...', '.aaaaaaaaaa...', '..aaaaaaaa....']);
      const SL = K.tones(R.pick([hx('#2e3a5a'), hx('#4a4a52'), hx('#3a5a44'), hx('#5a3a4a')]));
      const mittC = (ch, q, r) => {
        if (ch === 119) return hx('#f0ece4'); if (ch === 99) return hx('#c8c0b0');
        const k = ((q >> 1) & 1) + ((r >> 1) & 1), sh = q > 9 || r > 9;
        return k === 0 ? (sh ? hx('#d8d0cc') : hx('#f4f0ec')) : k === 1 ? (sh ? MC[1] : MC[3]) : (sh ? MC[0] : MC[1]);
      };

      let heat = g.home ? 0.88 : R.range(0.58, 0.95), lift = -1, whistle = 0, flamePower = 1, popBurst = 0;
      const wisps = Array.from({ length: 4 }, (_, k) => ({ x: 0, ph: R.range(0, TAU), per: R.range(2.2, 3.2), off: k / 4 }));
      const lidWisps = Array.from({ length: 2 }, (_, k) => ({ x: kx + (k ? 4 : -5), ph: R.range(0, TAU), per: R.range(3, 4), off: k / 2 }));
      const puffs = Array.from({ length: 8 }, (_, k) => ({ off: k / 8, a: R.range(-0.3, 0.3), sz: R.range(1.6, 2.6) }));
      const rings = [];

      return (t, dt) => {
        dt = dt || 1 / 12;
        for (const tp of g.input.taps()) {
          const ty = tp.y * n;
          if (ty > 33) {
            // Tapped stove/burner: turbo flame surge & instant whistle!
            flamePower = 1.75; heat = 1.05; whistle = Math.max(whistle, 0.8); popBurst = 1.0;
          } else {
            // Tapped kettle/upper: immediate whistle puff + oven mitt lift!
            popBurst = 1.1; rings.push({ t0: t });
            if (lift < 0) lift = 0.08; else lift = 0.55;
          }
        }
        const drag = g.input.down && g.input.inside;
        let manualUp = -1;
        if (drag) {
          const dx = flip ? (1 - g.input.x) : g.input.x;
          if (g.input.y > 0.64) {
            // Sideways dial controls burner intensity
            flamePower = 0.35 + dx * 1.5;
            if (flamePower > 1.2) { heat = Math.min(1.1, heat + dt * 0.8); whistle = Math.max(whistle, 0.6); }
          } else {
            // Drag upward lifts kettle directly with the oven mitt!
            manualUp = clamp((0.64 - g.input.y) * 2.2, 0.15, 1);
          }
        } else {
          flamePower += (1 - flamePower) * dt * 1.5;
        }
        if (popBurst > 0) popBurst = Math.max(0, popBurst - dt * 1.3);
        if (lift < 0 && whistle > 4.5 && !drag) lift = 0;
        if (lift >= 0 && manualUp < 0) { lift += dt / 7.5; if (lift >= 1) lift = -1; }
        const ph = manualUp >= 0 ? 0.5 : (lift < 0 ? -1 : lift);
        const up = manualUp >= 0 ? manualUp : (ph < 0 ? 0 : ph < 0.16 ? 0 : ph < 0.3 ? ease((ph - 0.16) / 0.14) : ph < 0.7 ? 1 : ph < 0.84 ? 1 - ease((ph - 0.7) / 0.14) : 0);
        const onHeat = up < 0.05;
        heat = onHeat ? Math.min(1.15, heat + dt * flamePower / 10) : Math.max(0.28, heat - dt / 1.4);
        whistle = (heat >= 1 && onHeat) ? whistle + dt : Math.max(0, whistle - dt * 2.5);
        const h = Math.min(1, heat), wl = clamp((whistle > 0 ? Math.min(1, whistle / 0.5) : 0) + popBurst, 0, 1.2);

        d.set(bg.d);
        const ky = -Math.round(up * 7);
        // Wood Stove glowing firebox flicker
        if (kitK === 'Wood Stove') {
          for (let x = 14; x < 36; x++) if ((x - 16) % 3 !== 0) for (let y = 45; y < 48; y++) {
            const fl = K.hash(x, y + Math.floor(t * 7), seed);
            put(g, x, y, fl < 0.35 ? COIL[3] : fl < 0.75 ? COIL[2] : COIL[1]);
          }
        }
        // Cohesive burner flame ring (soft continuous base halo + flickering tongues)
        const tongues = [];
        if (heatK === 'Gas') {
          K.ell(g, kx + 0.5, by + 0.2, 9.5, 2.0, (x, y, nx, ny) => Math.hypot(nx, ny) > 0.62 ? mix(d[y * n + x], FLAME[1], 0.65) : 0);
          for (let k = 0; k < 18; k++) {
            const a = k / 18 * TAU, fx = kx + 0.5 + Math.cos(a) * 8.6, fy = by + 0.2 + Math.sin(a) * 1.8, fl = K.hash(k, Math.floor(t * 10), seed);
            tongues.push(fx, fy, (1.5 + fl * 1.5 + (onHeat ? 0 : 0.7)) * flamePower, Math.sin(a));
          }
        }
        const drawFlames = front => {
          if (heatK === 'Gas') for (let k = 0; k < tongues.length; k += 4) {
            if ((tongues[k + 3] > 0) !== front) continue;
            const fx = Math.round(tongues[k]), fy = Math.round(tongues[k + 1]), fh = Math.max(1, Math.round(tongues[k + 2]));
            for (let q = 0; q < fh; q++) {
              put(g, fx, fy - q, q === 0 ? FLAME[1] : q === fh - 1 ? FLAME[3] : FLAME[2]);
              if (q < fh - 1) put(g, fx + 1, fy - q, q ? FLAME[1] : FLAME[0]);
            }
          } else if (!front) K.ell(g, kx + 0.5, by + 0.5, 7, 1.8, (x, y, nx, ny) => {
            const r = Math.hypot(nx, ny);
            return Math.abs(r - 0.4) < 0.15 || Math.abs(r - 0.85) < 0.15 ? (K.hash(x, y, Math.floor(t * 3)) < 0.35 * flamePower ? COIL[3] : COIL[2]) : 0;
          });
        };
        drawFlames(false);

        for (let k = 0; k < kSpr.length; k += 2) { const i = kSpr[k] + ky * n; if (i >= 0 && i < n * n) d[i] = kSpr[k + 1]; }
        if (onHeat) for (let x = kx - 13; x <= kx + 13; x++) for (const yy of [footY, footY - 1]) { const i = yy * n + x; if (d[i] !== ink) d[i] = mix(d[i], glowC, Math.min(0.65, (yy === footY ? 0.45 : 0.2) * flamePower)); }
        const rattle = (whistle > 0 || popBurst > 0.2) && Math.floor(t * 12) % 3 === 0 ? -1 : 0, lx = whistle > 0 && Math.floor(t * 8) % 2 ? 1 : 0;
        for (let k = 0; k < lSpr.length; k += 2) { const i = lSpr[k] + (ky + rattle) * n + (rattle ? lx : 0); if (i >= 0 && i < n * n) d[i] = lSpr[k + 1]; }
        drawFlames(true);

        // Oven mitt
        if (ph >= 0) {
          const reach = manualUp >= 0 ? 1 : (ph < 0.16 ? ease(ph / 0.16) : ph > 0.84 ? 1 - ease((ph - 0.84) / 0.16) : 1);
          const my = Math.round(topY - 1 - hb - 9 + ky - (1 - reach) * 26), mx = kx - 6;
          for (let y = 0; y < my; y++) for (let x = mx + 1; x < mx + 11; x++) put(g, x, y, x === mx + 1 || x === mx + 10 ? ink : (y & 1) && x > mx + 2 && x < mx + 9 ? SL[1] : x < mx + 4 ? SL[3] : x > mx + 7 ? SL[1] : SL[2]);
          K.blit(L0, mitt, mx, my, mittC);
          commitBox(g, L0, ink, mx - 1, my - 1, mx + 15, my + 13);
        }

        // Steam & whistle jet
        const sx = tipX + 1, sy = tipY - 1 + ky;
        const sux = 0.68, suy = -0.73;
        if (wl < 0.9) { for (const w of wisps) w.x = sx + 1; steam(g, wisps, sy, 18, t, STEAMC, Math.min(1, Math.max(0, h - 0.15) * 1.6)); }
        if (h > 0.65 && onHeat) steam(g, lidWisps, topY - 1, 10, t, STEAMC, (h - 0.65) * 2);
        if (wl > 0.05) {
          for (let q = 0; q < 6 * Math.min(1, wl); q++) {
            const x = Math.round(sx + sux * q), y = Math.round(sy + suy * q);
            if (y < 0 || x < 1 || x >= n - 1) continue;
            put(g, x, y, STEAMC); put(g, x + 1, y, mix(d[y * n + x + 1], STEAMC, 0.85));
            if (q > 2) put(g, x - 1, y, mix(d[y * n + x - 1], STEAMC, 0.7));
          }
          for (const p of puffs) {
            const life = frac(t * 0.7 + p.off), dist = 5 + life * 8, x = sx + (sux + p.a) * dist - life * 2, y = sy + (suy + p.a * 0.3) * dist - life * life * 7;
            const r = p.sz * (0.9 + life * 1.6), k = Math.min(1, (1 - life) * 1.5) * Math.min(1.1, wl);
            K.ell(g, x, y, r, r * 0.85, (xx, yy, nx, ny) => { const i = yy * n + xx; return mix(d[i], STEAMC, Math.min(1, k * (nx + ny < 0 ? 0.95 : 0.7))); });
          }
          for (let a = 0; a < 2; a++) {
            const life = frac(t * 2.2 + a * 0.5), rr = 3 + life * 4;
            for (let q = -2; q <= 2; q++) { const an = -2.1 + q * 0.22, x = Math.round(sx - 1 + Math.cos(an) * rr), y = Math.round(sy + Math.sin(an) * rr); if (x >= 0 && y >= 0 && x < n && y < n) d[y * n + x] = mix(d[y * n + x], STEAMC, 0.8 * (1 - life)); }
          }
        }
        // Tap steam rings
        for (let i = rings.length - 1; i >= 0; i--) {
          const age = t - rings[i].t0;
          if (age > 1.0) { rings.splice(i, 1); continue; }
          const rr = 2 + age * 7, rx = sx + age * 6, ry = sy - age * 10;
          K.ell(g, rx, ry, rr, rr * 0.65, (x, y, nx, ny) => Math.abs(Math.hypot(nx, ny) - 0.85) < 0.22 ? mix(d[y * n + x], WHITE, (1 - age) * 0.9) : 0);
        }
        // Rare Find Tier 1: Brass Whistle Bird cap perched on spout tip + golden music notes
        if (rf.tier === 1) {
          const bx = tipX - 1, by = tipY - 2 + ky;
          const br0 = hx('#9a6212'), br1 = hx('#e4ac2c'), br2 = hx('#ffe87c');
          const sing = wl > 0.1 || (((t * 3) | 0) & 1) === 0;
          rect(g, bx - 1, by, 3, 2, br1); put(g, bx - 1, by, br2); put(g, bx - 2, by + 1, br0); // tiny bird body & tail
          put(g, bx + 1, by - 1, br2); put(g, bx + 2, by - 1, sing ? WHITE : br1); // head & open beak
          if (sing) {
            const np = frac(t * 0.85), nx = Math.round(bx + 3 + np * 5), ny = Math.round(by - 2 - np * 8);
            if (ny >= 1 && nx < n - 1) { put(g, nx, ny, br2); put(g, nx + 1, ny - 1, WHITE); }
          }
        }
        // Rare Find Tier 2: Secret Teacup Hamster peeking happily out of the mug!
        if (rf.tier === 2) {
          const hx0 = cupx + 1, hy0 = cupy - 6;
          const h0 = rfHamCream ? hx('#c8a878') : hx('#c87630'), h1 = rfHamCream ? hx('#f4e4c4') : hx('#f2b468'), h2 = hx('#fff6e6'), hPk = hx('#f29aa6');
          const bob = Math.sin(t * 2.8) > 0.4 ? -1 : 0, blink = ((t * 0.7) % 4) > 3.7;
          // Chubby hamster head & cheeks peeking over mug rim
          rect(g, hx0 - 2, hy0 - 2 + bob, 5, 3, h1); rect(g, hx0 - 1, hy0 - 1 + bob, 3, 2, h2);
          // Tiny round ears
          put(g, hx0 - 2, hy0 - 3 + bob, h0); put(g, hx0 + 2, hy0 - 3 + bob, h0);
          put(g, hx0 - 2, hy0 - 2 + bob, hPk); put(g, hx0 + 2, hy0 - 2 + bob, hPk);
          // Button eyes, twitching pink nose & tiny paws gripping mug rim
          put(g, hx0 - 1, hy0 - 2 + bob, blink ? h0 : ink);
          put(g, hx0 + 1, hy0 - 2 + bob, blink ? h0 : ink);
          put(g, hx0, hy0 - 1 + bob, hPk);
          put(g, hx0 - 2, hy0 + 1, hPk); put(g, hx0 + 2, hy0 + 1, hPk);
        }
        if (flip) for (let y = 0; y < n; y++) d.subarray(y * n, y * n + n).reverse();
      };
    },
  });

  // =========================================================================================================
  // 3. BAKERY WINDOW
  // Light (Standard): warm pendant lamp & brick oven fire inside a neighbourhood bakery window; cool street
  // facade (rose-slate dawn, deep indigo evening, honey golden hour, or quiet lantern midnight) around it.
  // =========================================================================================================
  const FRAMES = {
    Green: pal('#0a2a26 #1a4a34 #2e6a46 #5c9466'), Red: pal('#2e0a0e #5a1418 #8a2422 #b84a40'),
    Navy: pal('#0a1228 #16244a #243a6c #405c98'), Cream: pal('#3e382c #7a705a #b0a484 #d6ccae'),
  };
  const AWNINGS = { Red: pal('#4a1024 #a82a2a #dc6a48'), Green: pal('#143a28 #2a6a46 #4a9468'), Blue: pal('#16285a #2c4a94 #4a72c0'), Ochre: pal('#5a3a0e #a8721e #d8a040') };
  const STREETS = {
    Dawn: { f: pal('#262842 #3c3a58 #544e74 #7c6c96'), sheen: hx('#d2d8f4'), sill: pal('#4e4848 #948880 #d6c8b6') },
    Evening: { f: pal('#081024 #121836 #1e244c #32366c'), sheen: hx('#6a82c8'), sill: pal('#242636 #4c4e64 #928e94') },
    'Golden Hour': { f: pal('#342024 #5e3832 #8a523e #bc764c'), sheen: hx('#ffda9c'), sill: pal('#523828 #9e7450 #e2b884') },
    Midnight: { f: pal('#060a18 #0c1228 #141c3c #242e58'), sheen: hx('#586ea8'), sill: pal('#181c2c #363c52 #6c7288') },
  };
  const BREAD = pal('#4a2208 #8a4a18 #c0782e #e0a454 #f6d48e'), FLOUR = hx('#f4e8d0'), FROST = hx('#c8d4ee');
  const WICKER = pal('#4a2a10 #8a5a24 #c08a44'), SHELF = pal('#2e160a #5a3418 #8a5a2e');
  const NAMES = ['TOVELLE', 'BRIOLA', 'PAVOTI', 'CRUMELA', 'MIROUX', 'DORELLA', 'FAROLE'];
  const F35 = { A: [2, 5, 7, 5, 5], B: [6, 5, 6, 5, 6], C: [3, 4, 4, 4, 3], D: [6, 5, 5, 5, 6], E: [7, 4, 6, 4, 7], F: [7, 4, 6, 4, 4], G: [3, 4, 5, 5, 3], H: [5, 5, 7, 5, 5], I: [7, 2, 2, 2, 7], J: [1, 1, 1, 5, 2], K: [5, 5, 6, 5, 5], L: [4, 4, 4, 4, 7], M: [5, 7, 7, 5, 5], N: [6, 5, 5, 5, 5], O: [2, 5, 5, 5, 2], P: [6, 5, 6, 4, 4], Q: [2, 5, 5, 6, 3], R: [6, 5, 6, 5, 5], S: [3, 4, 2, 1, 6], T: [7, 2, 2, 2, 2], U: [5, 5, 5, 5, 7], V: [5, 5, 5, 5, 2], W: [5, 5, 7, 7, 5], X: [5, 5, 2, 5, 5], Y: [5, 5, 2, 2, 2], Z: [7, 1, 2, 4, 7] };
  const text35 = (g, str, x, y, c) => { for (const ch of str) { const r = F35[ch]; if (r) for (let j = 0; j < 5; j++) for (let b = 0; b < 3; b++) if (r[j] >> (2 - b) & 1) put(g, x + b, y + j, c); x += 4; } };
  const BAKER_SPR = spr(['..www..', '.wwwww.', '.wwwww.', '.ccccc.', '.sssss.', '.sesse.', '.sssss.', '..sss..', '.jjjjj.', 'jjjjjjj', 'jjjjjjj', 'jjaaajj', 'jjaaajj', 'jjaaajj', 'jjaaajj', 'jjaaajj', 'jjaaajj', 'jjaaajj', 'jjaaajj']);

  add({
    name: 'Bakery Window', countTraits: ["Season","Hour","Showcase","Rare Find"], seed: 0, sizes: [50], fps: 12,
    interactive: 'Tap to ring the bell & summon a fresh steaming tray; hold & drag to wipe frost & peek inside.',
    recipe: 'A cosy neighbourhood bakery window from the street across seasons (Winter, Rain, Spring, Autumn), times of day (Dawn, Evening, Golden Hour, Midnight) and storefronts (Classic Awning, Arched Timber, Artisan Brick), with loaves, cakes, croissants or a napping window cat. Tap to summon a fresh steaming tray; hold and drag to wipe condensation off the glass.',
    make(R, U, g) {
      const { n, d } = g;
      const leg = legOf(g, 'Bakery Window', ['Supernova Hearth', 'Nano-Hex Bakery', 'Arc-Grid Window']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');

      // ================= LEGENDARY 0: SUPERNOVA HEARTH =================
      // Light: expanding supernova core inside the bakery hearth radiates luminous magenta-gold & electric
      // teal plasma filaments across a deep cosmic-void storefront; starlight glints along orbital trim.
      if (leg && leg.id === 0) {
        const LR = leg.R;
        const filK = wpick(LR, [['Magenta & Teal', 3], ['Solar & Violet', 3], ['Cyan & Amber', 3]]);
        const mrqK = wpick(LR, [['NOVA', 3], ['SOLAR', 3], ['ORION', 3]]);
        const phnK = wpick(LR, [['Expanding Shell', 3], ['Comet Shower', 3], ['Star Nursery', 3]]);
        T(g, 'Filament', filK); T(g, 'Marquee', mrqK); T(g, 'Phenomenon', phnK);
        const SN = {
          'Magenta & Teal': {
            void: pal('#070514 #120c28 #221444'),
            warm: pal('#5c1042 #bc2874 #ff5ca0 #ffc85a #fff8d4'),
            cool: pal('#0a283e #166a84 #38c8d8 #a4f8ff'),
            frame: pal('#141028 #2e2652 #6c58a4 #ffd478'),
          },
          'Solar & Violet': {
            void: pal('#0a0514 #180c2a #2c1646'),
            warm: pal('#6a1c0c #cc4c18 #ff9434 #ffe070 #fffbe0'),
            cool: pal('#2a1252 #6e2ca8 #c864f4 #f6d0ff'),
            frame: pal('#181028 #3a2454 #824ca8 #ffe088'),
          },
          'Cyan & Amber': {
            void: pal('#050a16 #0c182e #182c4e'),
            warm: pal('#5c2408 #ba5814 #ff9c30 #ffe274 #fff8d4'),
            cool: pal('#0c3456 #1c80b8 #54dcff #d0faff'),
            frame: pal('#101c30 #22385c #4e78a8 #ffda78'),
          },
        }[filK];
        const ink = hx('#080514'), seed = LR.int(1, 999);
        const gx0 = 6, gx1 = 43, gy0 = 14, gy1 = 39, dispY = 34;
        const inGlass = (x, y) => x >= gx0 && x <= gx1 && y >= gy0 && y <= gy1;

        // Luminous Supernova Filament Cloud interior
        const back = { n, d: new Uint32Array(n * n) }, Lr = K.layer(n);
        for (let y = gy0; y <= gy1; y++) for (let x = gx0; x <= gx1; x++) {
          const dx = x - 12, dy = y - 24, r = Math.hypot(dx, dy);
          const w1 = Math.sin(x * 0.24 + Math.sin(y * 0.22 + seed) * 2.2);
          const w2 = Math.cos(y * 0.26 - Math.sin(x * 0.18) * 2.0);
          const f = w1 * w2;
          let c = SN.void[1];
          if (r < 11) c = SN.warm[1];
          if (f > 0.36) c = SN.warm[2];
          else if (f < -0.32) c = SN.cool[2];
          else if (f < -0.14) c = SN.cool[1];
          back.d[y * n + x] = c;
        }
        K.glow(back, 12, 24, 18, SN.warm[3], 3, 0.42);
        K.glow(back, 34, 22, 16, SN.cool[2], 3, 0.28);

        // Supernova Hearth Core Arch left
        const ox = 8, oy = 18;
        const mouthIdx = [];
        for (let y = oy; y < oy + 9; y++) for (let x = ox; x < ox + 9; x++) {
          if (Math.hypot((x - (ox + 4)) / 4.2, (y - (oy + 4.5)) / 4.5) < 1) {
            mouthIdx.push(y * n + x); back.d[y * n + x] = SN.warm[1];
          }
        }
        K.edge(back, Uint8Array.from(back.d, v => v === SN.warm[1] ? 1 : 0), SN.warm[3]);

        // Floating Anti-Grav Starlight Shelves & Glowing Cosmic Loaves right
        for (const sy of [21, 27]) {
          rect(back, 22, sy, 20, 1, SN.cool[3]); rect(back, 22, sy + 1, 20, 1, SN.cool[1]);
          for (let x = 25; x < 41; x += 5) {
            K.ell(Lr, x, sy - 2, 2.3, 2.0, (xx, yy, nx, ny) => ny < -0.25 ? SN.warm[4] : nx < 0 ? SN.warm[3] : SN.warm[2]);
            K.commit(back, Lr, ink);
          }
        }

        // Front celestial display counter: Nebula Swirl Cake & Star-Crusted Boules
        const frontL = { n, d: new Uint32Array(n * n) };
        rect(frontL, gx0, dispY, gx1 - gx0 + 1, gy1 - dispY + 1, SN.frame[1]);
        rect(frontL, gx0, dispY, gx1 - gx0 + 1, 1, SN.cool[3]);
        K.ell(Lr, 23, dispY - 5, 5.2, 4.0, (x, y, nx, ny) => ny < -0.25 ? SN.warm[4] : ((x + y) & 1) ? SN.cool[2] : SN.warm[2]);
        K.commit(frontL, Lr, ink);
        put(frontL, 23, dispY - 10, WHITE); put(frontL, 22, dispY - 10, SN.warm[3]);
        for (let k = 0; k < 3; k++) {
          K.ell(Lr, 10 + k * 3, dispY - 2.3, 2.0, 2.0, (x, y, nx, ny) => ny < 0 ? SN.warm[3] : SN.warm[2]);
          K.commit(frontL, Lr, ink);
        }

        // Cosmic Orbital Storefront Exterior with Supernova Filament Sky & Marquee
        const out = { n, d: new Uint32Array(n * n) };
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          if (inGlass(x, y)) continue;
          const fw = Math.sin(x * 0.22 + y * 0.14 + seed) + Math.cos(y * 0.28 - x * 0.12);
          let c = SN.void[0];
          if (fw > 1.15) c = SN.warm[1];
          else if (fw < -1.1) c = SN.cool[0];
          else if (fw > 0.65) c = SN.void[2];
          out.d[y * n + x] = c;
        }
        // Sleek obsidian-and-gold orbital window frame & top marquee header
        for (let y = 11; y <= 41; y++) for (let x = 3; x <= 46; x++) {
          if (inGlass(x, y)) continue;
          const near = inGlass(x - 1, y) || inGlass(x + 1, y) || inGlass(x, y - 1) || inGlass(x, y + 1);
          out.d[y * n + x] = near ? SN.frame[3] : (x === 3 || x === 46 || y === 11 || y === 41) ? SN.cool[2] : SN.frame[1];
        }
        // Marquee housing + crisp cosmic title
        rect(out, 6, 2, 38, 8, SN.frame[0]); rect(out, 6, 2, 38, 1, SN.frame[3]); rect(out, 6, 9, 38, 1, SN.cool[2]);
        const tw = mrqK.length * 4 - 1, tx = Math.round((n - tw) / 2);
        text35(out, mrqK, tx, 4, SN.warm[4]);
        if (mrqK === 'SOLAR') {
          K.ell(out, 9, 6, 2.2, 2.2, (x, y, nx, ny) => nx + ny < 0 ? WHITE : SN.warm[3]);
          K.ell(out, 40, 6, 2.2, 2.2, (x, y, nx, ny) => nx + ny < 0 ? WHITE : SN.cool[2]);
        } else if (mrqK === 'ORION') {
          put(out, 9, 5, WHITE); put(out, 11, 7, SN.cool[3]); put(out, 39, 5, WHITE); put(out, 41, 7, SN.warm[3]);
        }
        // Filament glow spilling across cosmic sill below
        K.glow(out, 25, 44, 18, SN.warm[2], 3, 0.34);
        K.glow(out, 10, 44, 10, SN.cool[2], 2, 0.3);
        for (let y = gy0; y <= gy1; y++) for (let x = gx0; x <= gx1; x++) if (inGlass(x, y)) out.d[y * n + x] = 0;

        const outIdx = [], frontIdx = [];
        for (let i = 0; i < n * n; i++) { if (out.d[i]) outIdx.push(i); if (frontL.d[i]) frontIdx.push(i); }
        const bmap = { w: SN.warm[4], c: SN.cool[3], s: SN.warm[3], e: ink, j: SN.frame[2], a: SN.cool[2] };
        const stars = Array.from({ length: phnK === 'Star Nursery' ? 24 : 14 }, () => ({
          x: LR.int(1, n - 2), y: LR.int(1, n - 2), ph: LR.range(0, TAU), sp: LR.range(1.6, 3.8),
          c: LR.pick([WHITE, SN.warm[3], SN.cool[3]]),
        }));
        const comets = phnK === 'Comet Shower' ? Array.from({ length: 5 }, (_, k) => ({
          x: LR.range(0, n), y: LR.range(0, 30), ph: k / 5, sp: LR.range(0.35, 0.55),
        })) : [];
        const shocks = [];
        let job = -1, nextJob = 2.5, tapN = 0;

        return (t, dt) => {
          dt = dt || 1 / 12;
          for (const tp of g.input.taps()) {
            tapN++; if (job < 0) job = 0;
            shocks.push({ x: tp.x * n, y: tp.y * n, t0: t });
          }
          if (job < 0 && t > nextJob) job = 0;
          let bx = 20, carry = false;
          if (job >= 0) {
            job += dt / 6.0;
            if (job < 0.45) { bx = 20 + 14 * ease(job / 0.45); carry = true; }
            else if (job < 0.55) bx = 34;
            else bx = 34 - 14 * ease((job - 0.55) / 0.45);
            if (job >= 1) { job = -1; nextJob = t + 7.5; }
          }
          d.set(back.d);
          // Pulsing Supernova Core inside the arched hearth
          for (const i of mouthIdx) {
            const y = (i / n) | 0, x = i % n, r = Math.hypot(x - (ox + 4), y - (oy + 4.5));
            const fl = K.hash(x, y + Math.floor(t * 8), seed);
            d[i] = r < 1.8 ? WHITE : r < 3.0 ? (fl < 0.5 ? SN.warm[4] : SN.warm[3]) : (fl < 0.4 ? SN.cool[2] : SN.warm[2]);
          }
          // Starlight Baker carrying glowing plasma tray
          const by0 = 16 + (job >= 0 && (Math.floor(t * 6) & 1) ? 1 : 0), bxx = Math.round(bx) - 3;
          K.blit(Lr, BAKER_SPR, bxx, by0, bmap);
          if (carry) { rect(Lr, bxx + 2, by0 + 11, 11, 1, SN.cool[3]); rect(Lr, bxx + 3, by0 + 9, 9, 2, SN.warm[3]); }
          commitBox(g, Lr, ink, bxx - 2, by0 - 1, bxx + 14, by0 + 20);
          for (const i of frontIdx) d[i] = frontL.d[i];
          // Glowing fresh starlight buns tray on right
          rect(Lr, 31, dispY - 1, 10, 1, SN.cool[3]);
          for (let q = 0; q < 3; q++) K.ell(Lr, 33 + q * 3, dispY - 2.4, 1.5, 1.4, (xx, yy, nx, ny) => ny < 0 ? WHITE : SN.warm[3]);
          commitBox(g, Lr, ink, 30, dispY - 5, 42, dispY);

          // Animated Supernova Plasma Filament wisps curling across window
          for (let k = 0; k < 5; k++) {
            const life = frac(t * 0.34 + k / 5), ang = k * 1.25 + t * 0.4;
            for (let q = 0; q < 9; q++) {
              const fx = Math.round(12 + life * 24 + Math.cos(ang + q * 0.35) * 4);
              const fy = Math.round(24 - life * 8 + Math.sin(ang + q * 0.45) * 4);
              if (inGlass(fx, fy)) d[fy * n + fx] = mix(d[fy * n + fx], (k & 1) ? SN.cool[3] : SN.warm[3], 0.72 * (1 - life * 0.6));
            }
          }
          // Drag swirls luminous plasma filament glow inside glass
          if (g.input.down && g.input.inside) {
            K.glow(g, g.input.x * n, g.input.y * n, 10, SN.warm[3], 3, 0.44);
            K.glow(g, g.input.x * n + 2, g.input.y * n - 1, 6, SN.cool[3], 2, 0.42);
          }

          for (const i of outIdx) d[i] = out.d[i];
          // Phenomenon effects over cosmic storefront (keep marquee text crisp & unobstructed!)
          if (phnK === 'Expanding Shell') {
            const r = 16 + frac(t * 0.28) * 14;
            K.ell(g, 25, 26, r, r * 0.80, (x, y, nx, ny) => {
              if (y >= 2 && y <= 10 && x >= 6 && x <= 44) return 0;
              return Math.abs(Math.hypot(nx, ny) - 0.94) < 0.08 ? mix(d[y * n + x], (x & 1) ? SN.cool[3] : SN.warm[3], 0.72) : 0;
            });
          } else if (phnK === 'Comet Shower') {
            for (const cm of comets) {
              const u = frac(t * cm.sp + cm.ph), cx0 = Math.round(frac(cm.x / n + u) * n), cy0 = Math.round((cm.y + u * 24) % n);
              put(g, cx0, cy0, WHITE); put(g, cx0 - 1, cy0 - 1, SN.cool[3]); put(g, cx0 - 2, cy0 - 2, SN.warm[2]);
            }
          }
          for (const s of stars) {
            if (inGlass(s.x, s.y)) continue;
            const b = Math.sin(t * s.sp + s.ph);
            if (b > 0.1) put(g, s.x, s.y, b > 0.75 ? WHITE : s.c);
          }
          // Tap Supernova shockwave rings
          for (let i = shocks.length - 1; i >= 0; i--) {
            const sh = shocks[i], age = t - sh.t0;
            if (age > 0.8) { shocks.splice(i, 1); continue; }
            const r = 2 + age * 24;
            K.ell(g, sh.x, sh.y, r, r, (x, y, nx, ny) => Math.abs(Math.hypot(nx, ny) - 0.9) < 0.14 ? (age < 0.35 ? WHITE : SN.cool[3]) : 0);
          }
        };
      }

      // ================= LEGENDARY 1: NANO-HEX BAKERY =================
      // Light: self-assembling futuristic nano-hexagonal lattice pulses with glowing energy seams across a
      // sleek titanium-slate cyber-bakery; bright thermal synthesis core illuminates display loaves inside.
      if (leg && leg.id === 1) {
        const LR = leg.R;
        const plsK = wpick(LR, [['Cyber Teal', 3], ['Solar Amber', 3], ['Quantum Violet', 3]]);
        const asmK = wpick(LR, [['Floating Shards', 3], ['Energy Conduit', 3], ['Shield Dome', 3]]);
        const corK = wpick(LR, [['Wave Sweep', 3], ['Core Ripple', 3], ['Dual Sync', 3]]);
        T(g, 'Pulse', plsK); T(g, 'Assembly', asmK); T(g, 'Core', corK);
        const NH = {
          'Cyber Teal': {
            ti: pal('#0a101a #142032 #22344e #3a5476'),
            hex: pal('#0e3c4c #1ea8c0 #5cf4ff #ebffff'),
            warm: pal('#5c2a08 #c87018 #ffbe40 #fff4b8'),
          },
          'Solar Amber': {
            ti: pal('#10101a #1e1e30 #32324c #525272'),
            hex: pal('#5c2c06 #d87e14 #ffd044 #fff8cc'),
            warm: pal('#0c385c #2288d8 #68e0ff #e8fdff'),
          },
          'Quantum Violet': {
            ti: pal('#0c0a18 #18142e #2a224e #483a7a'),
            hex: pal('#4a1474 #a838e8 #e884ff #fceeff'),
            warm: pal('#0e4a52 #28b4b8 #7cf8e8 #ebfffc'),
          },
        }[plsK];
        const ink = hx('#080c14'), seed = LR.int(1, 999);
        const gx0 = 6, gx1 = 43, gy0 = 14, gy1 = 39, dispY = 34;
        const inGlass = (x, y) => x >= gx0 && x <= gx1 && y >= gy0 && y <= gy1;

        // Futuristic high-tech bakery interior
        const back = { n, d: new Uint32Array(n * n) }, Lr = K.layer(n);
        for (let y = gy0; y <= gy1; y++) for (let x = gx0; x <= gx1; x++) {
          back.d[y * n + x] = ((x - gx0) % 6 === 0 || (y - gy0) % 5 === 0) ? NH.ti[0] : NH.ti[1];
        }
        K.glow(back, 12, 25, 16, NH.warm[2], 3, 0.36);
        K.glow(back, 32, 24, 15, NH.hex[1], 3, 0.28);
        // Thermal plasma synthesis oven chamber left
        const ox = 8, oy = 19, mouthIdx = [];
        rect(back, ox - 1, oy - 1, 10, 12, NH.ti[2]);
        for (let y = oy; y < oy + 8; y++) for (let x = ox; x < ox + 8; x++) {
          if (Math.hypot((x - (ox + 3.5)) / 3.8, (y - (oy + 4)) / 4.2) < 1) {
            mouthIdx.push(y * n + x); back.d[y * n + x] = NH.warm[1];
          }
        }
        // Levitating illuminated shelves & synth-baked golden loaves right
        for (const sy of [21, 27]) {
          rect(back, 22, sy, 20, 1, NH.hex[2]); rect(back, 22, sy + 1, 20, 1, NH.ti[0]);
          for (let x = 25; x < 41; x += 5) {
            K.ell(Lr, x, sy - 2, 2.3, 1.9, (xx, yy, nx, ny) => ny < -0.2 ? NH.warm[3] : NH.warm[2]);
            K.commit(back, Lr, ink);
          }
        }
        const frontL = { n, d: new Uint32Array(n * n) };
        rect(frontL, gx0, dispY, gx1 - gx0 + 1, gy1 - dispY + 1, NH.ti[2]);
        rect(frontL, gx0, dispY, gx1 - gx0 + 1, 1, NH.hex[2]);
        // Center geometric tiered synth-cake
        K.ell(Lr, 23, dispY - 5, 5.0, 3.8, (x, y, nx, ny) => ny < -0.25 ? NH.hex[3] : (y & 1) ? NH.warm[2] : NH.ti[3]);
        K.commit(frontL, Lr, ink); put(frontL, 23, dispY - 10, NH.hex[3]);
        for (let k = 0; k < 3; k++) { K.ell(Lr, 10 + k * 3, dispY - 2.3, 2, 2, (x, y, nx, ny) => ny < 0 ? NH.warm[3] : NH.warm[2]); K.commit(frontL, Lr, ink); }

        // Precompute crisp 1px Nano-Hexagonal Lattice across exterior facade (excluding marquee badge)!
        const out = { n, d: new Uint32Array(n * n) };
        const hexSeams = []; // flat [idx, phase, dist] for ultra-fast per-frame pulse lighting
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          if (inGlass(x, y)) continue;
          const inBadge = x >= 10 && x < 40 && y >= 1 && y < 11;
          const row = Math.floor(y / 5), ly = y - row * 5;
          const oxh = (row & 1) ? 3 : 0;
          const col = Math.floor((x + oxh) / 6), lx = (x + oxh) - col * 6;
          // Razor-crisp 1px-thin honeycomb hex seams
          const isSeam = !inBadge && (
            (ly === 0 && (lx === 2 || lx === 3)) ||
            (ly === 1 && (lx === 1 || lx === 4)) ||
            ((ly === 2 || ly === 3) && lx === 0) ||
            (ly === 4 && (lx === 1 || lx === 5))
          );
          const shadeI = ((col + row) & 1) ? 0 : 1;
          out.d[y * n + x] = isSeam ? NH.hex[0] : NH.ti[shadeI];
          if (isSeam) hexSeams.push(y * n + x, (x * 0.16 + y * 0.20), Math.hypot(x - 12, y - 24) * 0.24);
        }
        // Sleek chamfered viewport bezel + illuminated tech visor header
        for (let y = 12; y <= 41; y++) for (let x = 4; x <= 45; x++) {
          if (inGlass(x, y)) continue;
          const near = inGlass(x - 1, y) || inGlass(x + 1, y) || inGlass(x, y - 1) || inGlass(x, y + 1);
          if (near) out.d[y * n + x] = NH.hex[2];
          else if (x === 4 || x === 45 || y === 12 || y === 41) out.d[y * n + x] = NH.ti[3];
        }
        rect(out, 11, 2, 28, 8, NH.ti[0]); rect(out, 11, 2, 28, 1, NH.hex[2]); rect(out, 11, 9, 28, 1, NH.hex[1]);
        rect(out, 11, 2, 1, 8, NH.hex[1]); rect(out, 38, 2, 1, 8, NH.hex[1]);
        const badge = plsK === 'Cyber Teal' ? 'NANO' : plsK === 'Solar Amber' ? 'SYNTH' : 'HEX';
        text35(out, badge, Math.round((n - (badge.length * 4 - 1)) / 2), 4, NH.hex[3]);
        if (asmK === 'Energy Conduit') {
          for (const cx0 of [2, 46]) { rect(out, cx0, 12, 2, 29, NH.hex[1]); for (let y = 14; y < 40; y += 4) put(out, cx0, y, NH.hex[3]); }
        }
        for (let y = gy0; y <= gy1; y++) for (let x = gx0; x <= gx1; x++) if (inGlass(x, y)) out.d[y * n + x] = 0;

        const outIdx = [], frontIdx = [];
        for (let i = 0; i < n * n; i++) { if (out.d[i]) outIdx.push(i); if (frontL.d[i]) frontIdx.push(i); }
        const bmap = { w: NH.hex[3], c: NH.hex[2], s: NH.ti[3], e: NH.hex[2], j: NH.ti[2], a: NH.hex[1] };
        const shards = asmK === 'Floating Shards' ? Array.from({ length: 8 }, (_, k) => ({
          x: k < 4 ? 3 + (k & 1) * 2 : 44 + (k & 1) * 2, y: 5 + (k % 4) * 11, ph: k * 0.9,
        })) : [];
        const waves = [];
        let job = -1, nextJob = 2.4;

        return (t, dt) => {
          dt = dt || 1 / 12;
          for (const tp of g.input.taps()) {
            if (job < 0) job = 0;
            waves.push({ x: tp.x * n, y: tp.y * n, t0: t });
          }
          if (job < 0 && t > nextJob) job = 0;
          let bx = 20, carry = false;
          if (job >= 0) {
            job += dt / 5.8;
            if (job < 0.45) { bx = 20 + 14 * ease(job / 0.45); carry = true; }
            else if (job < 0.55) bx = 34;
            else bx = 34 - 14 * ease((job - 0.55) / 0.45);
            if (job >= 1) { job = -1; nextJob = t + 7.5; }
          }
          d.set(back.d);
          // Pulsing thermal synthesis core inside oven
          for (const i of mouthIdx) {
            const y = (i / n) | 0, x = i % n, fl = K.hash(x, y + Math.floor(t * 9), seed);
            d[i] = fl < 0.35 ? WHITE : fl < 0.7 ? NH.warm[3] : NH.warm[2];
          }
          // Visor-helmeted cyber-baker carrying glowing tray
          const by0 = 16 + (job >= 0 && (Math.floor(t * 6) & 1) ? 1 : 0), bxx = Math.round(bx) - 3;
          K.blit(Lr, BAKER_SPR, bxx, by0, bmap);
          if (carry) { rect(Lr, bxx + 2, by0 + 11, 11, 1, NH.hex[3]); rect(Lr, bxx + 3, by0 + 9, 9, 2, NH.warm[2]); }
          commitBox(g, Lr, ink, bxx - 2, by0 - 1, bxx + 14, by0 + 20);
          for (const i of frontIdx) d[i] = frontL.d[i];
          rect(Lr, 31, dispY - 1, 10, 1, NH.hex[2]);
          for (let q = 0; q < 3; q++) K.ell(Lr, 33 + q * 3, dispY - 2.4, 1.5, 1.4, (xx, yy, nx, ny) => ny < 0 ? NH.warm[3] : NH.warm[2]);
          commitBox(g, Lr, ink, 30, dispY - 5, 42, dispY);

          // Optional arched translucent Shield Dome hex grid across upper window
          if (asmK === 'Shield Dome') {
            for (let y = gy0; y <= gy0 + 8; y++) for (let x = gx0; x <= gx1; x++) {
              if (((x + y) % 5 === 0 || (x - y + 60) % 5 === 0) && y < gy0 + 4 + Math.sin(x * 0.25) * 2) {
                d[y * n + x] = mix(d[y * n + x], NH.hex[2], 0.42);
              }
            }
          }

          // Paint exterior nano-hex armor & animate glowing energy pulses along 1px hex seams!
          for (const i of outIdx) d[i] = out.d[i];
          for (let k = 0; k < hexSeams.length; k += 3) {
            const idx = hexSeams[k], ph = hexSeams[k + 1], dist = hexSeams[k + 2];
            let v;
            if (corK === 'Wave Sweep') v = Math.sin(ph - t * 3.4);
            else if (corK === 'Core Ripple') v = Math.sin(dist - t * 4.2);
            else v = Math.sin(ph * 1.3 - t * 2.8) * Math.cos(dist - t * 2.2);
            if (v > 0.84) d[idx] = NH.hex[3];
            else if (v > 0.42) d[idx] = NH.hex[2];
            else if (v > -0.15) d[idx] = NH.hex[1];
          }

          // Self-assembling hovering nano-hex shards
          for (const s of shards) {
            const sx = Math.round(s.x + Math.sin(t * 2.2 + s.ph) * 1.2), sy = Math.round(s.y + Math.cos(t * 1.8 + s.ph) * 1.4);
            rect(g, sx, sy, 2, 2, NH.hex[2]); put(g, sx, sy, WHITE);
          }

          // Drag lights up active hex-grid cells right under cursor!
          if (g.input.down && g.input.inside) {
            const dx = Math.round(g.input.x * n), dy = Math.round(g.input.y * n);
            K.ell(g, dx, dy, 8, 8, (x, y, nx, ny) => {
              const r = Math.hypot(nx, ny);
              if (((x + y) % 4 === 0 || (x - y + 60) % 4 === 0) && r < 0.92) return r < 0.45 ? WHITE : NH.hex[3];
              return 0;
            });
          }

          // Tap nano-hex assembly pulse wave
          for (let i = waves.length - 1; i >= 0; i--) {
            const w = waves[i], age = t - w.t0;
            if (age > 0.85) { waves.splice(i, 1); continue; }
            const r = 2 + age * 26;
            K.ell(g, w.x, w.y, r, r, (x, y, nx, ny) => Math.abs(Math.hypot(nx, ny) - 0.9) < 0.14 ? (age < 0.35 ? WHITE : NH.hex[3]) : 0);
          }
        };
      }

      // ================= LEGENDARY 2: ARC-GRID WINDOW =================
      // Light: crackling violet & cyan electric gridlines and plasma lightning arcs illuminate a pitch-dark
      // cyber-void storefront, receding Tron floor grid, and glowing wireframe bakery interior.
      if (leg && leg.id === 2) {
        const LR = leg.R;
        const vltK = wpick(LR, [['Violet & Cyan', 3], ['Magenta & Ice', 3], ['Indigo & Gold', 3]]);
        const sprK = wpick(LR, [['Twin Coils', 3], ['Neon Sign', 3], ['Grid Arch', 3]]);
        const dscK = wpick(LR, [['Roofline Arcs', 3], ['Frame Surge', 3], ['Storm Void', 3]]);
        T(g, 'Voltage', vltK); T(g, 'Spire', sprK); T(g, 'Discharge', dscK);
        const AG = {
          'Violet & Cyan': {
            void: pal('#050412 #0b0824 #16103e'),
            grid: pal('#2a1460 #7c38e8 #c884ff'),
            arc: pal('#1468b8 #38d4ff #b4f8ff #ffffff'),
          },
          'Magenta & Ice': {
            void: pal('#080414 #140826 #261042'),
            grid: pal('#5a104c #d82894 #ff78cc'),
            arc: pal('#1c58c8 #54c4ff #c8f2ff #ffffff'),
          },
          'Indigo & Gold': {
            void: pal('#040716 #0a102c #141c4a'),
            grid: pal('#1e2c7a #4868e8 #94b4ff'),
            arc: pal('#9c4e08 #ffae24 #fff088 #ffffff'),
          },
        }[vltK];
        const seed = LR.int(1, 999);
        const gx0 = 6, gx1 = 43, gy0 = 15, gy1 = 38, dispY = 33;
        const inGlass = (x, y) => x >= gx0 && x <= gx1 && y >= gy0 && y <= gy1;

        // Precompute deep cyber-void + Tron perspective street grid + wireframe bakery storefront
        const bg = { n, d: new Uint32Array(n * n) };
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          bg.d[y * n + x] = y < 15 ? AG.void[0] : y < 39 ? AG.void[1] : AG.void[2];
        }
        // Receding Tron perspective cyber-floor grid below window sill (y=39..49)
        rect(bg, 0, 39, n, 1, AG.grid[2]);
        for (const gy of [41, 44, 47]) rect(bg, 0, gy, n, 1, AG.grid[1]);
        for (let k = -5; k <= 5; k++) X.line(bg, 25 + k * 4, 39, 25 + k * 14, 49, AG.grid[1]);
        // Subtle cyber grid inside bakery window
        for (let y = gy0; y <= gy1; y += 4) for (let x = gx0; x <= gx1; x++) bg.d[y * n + x] = AG.grid[0];
        for (let x = gx0; x <= gx1; x += 6) for (let y = gy0; y <= gy1; y++) bg.d[y * n + x] = AG.grid[0];
        K.glow(bg, 12, 26, 15, AG.arc[1], 3, 0.34);
        K.glow(bg, 25, 42, 18, AG.grid[1], 3, 0.32);

        // Wireframe plasma oven left, shelves & glowing wireframe loaves right, display counter
        K.ell(bg, 12, 27, 5, 5.5, (x, y, nx, ny) => {
          const r = Math.hypot(nx, ny);
          return r > 0.78 ? AG.arc[2] : r < 0.55 ? AG.arc[0] : 0;
        });
        for (const sy of [21, 27]) {
          rect(bg, 24, sy, 18, 1, AG.grid[2]);
          for (let x = 27; x < 41; x += 5) {
            K.ell(bg, x, sy - 2, 2.2, 1.8, (xx, yy, nx, ny) => Math.hypot(nx, ny) > 0.55 ? AG.arc[1] : AG.void[1]);
          }
        }
        rect(bg, gx0, dispY, gx1 - gx0 + 1, 1, AG.arc[2]);
        K.ell(bg, 12, dispY - 2, 4, 2.2, (x, y, nx, ny) => Math.hypot(nx, ny) > 0.6 ? AG.grid[2] : AG.void[2]);
        K.ell(bg, 23, dispY - 3.5, 4.4, 3.2, (x, y, nx, ny) => Math.hypot(nx, ny) > 0.68 ? AG.arc[2] : ((x + y) & 1) ? AG.grid[1] : AG.void[1]);

        // Razor-sharp neon wireframe storefront frame & Spire variant!
        rect(bg, gx0 - 1, gy0 - 1, gx1 - gx0 + 3, 1, AG.grid[2]);
        rect(bg, gx0 - 1, gy1 + 1, gx1 - gx0 + 3, 1, AG.grid[2]);
        rect(bg, gx0 - 1, gy0 - 1, 1, gy1 - gy0 + 3, AG.grid[2]);
        rect(bg, gx1 + 1, gy0 - 1, 1, gy1 - gy0 + 3, AG.grid[2]);
        rect(bg, gx0 - 2, gy0 - 2, gx1 - gx0 + 5, 1, AG.grid[1]);
        rect(bg, gx0 - 2, gy0 - 2, 1, gy1 - gy0 + 5, AG.grid[1]);
        rect(bg, gx1 + 2, gy0 - 2, 1, gy1 - gy0 + 5, AG.grid[1]);

        if (sprK === 'Twin Coils') {
          for (const tx of [6, 43]) {
            rect(bg, tx, 4, 1, 10, AG.grid[2]);
            rect(bg, tx - 2, 6, 5, 1, AG.arc[1]); rect(bg, tx - 1, 9, 3, 1, AG.arc[1]);
            K.ell(bg, tx, 4, 1.8, 1.8, () => AG.arc[3]);
          }
        } else if (sprK === 'Neon Sign') {
          rect(bg, 14, 3, 22, 9, AG.void[0]);
          rect(bg, 14, 3, 22, 1, AG.arc[1]); rect(bg, 14, 11, 22, 1, AG.arc[1]);
          rect(bg, 14, 3, 1, 9, AG.arc[1]); rect(bg, 35, 3, 1, 9, AG.arc[1]);
          text35(bg, 'ARC', 19, 5, AG.arc[2]);
        } else {
          // Grid Arch: tall cyber wireframe laser gable over storefront
          X.line(bg, 4, 13, 25, 2, AG.grid[2]); X.line(bg, 45, 13, 25, 2, AG.grid[2]);
          X.line(bg, 8, 13, 25, 4, AG.arc[1]); X.line(bg, 41, 13, 25, 4, AG.arc[1]);
          put(bg, 25, 2, WHITE);
        }

        // Fast pixel-crisp jagged plasma lightning bolt drawer
        const drawBolt = (x0, y0, x1, y1, jitter, fSeed, colMain, colCore) => {
          const segs = 6;
          let px = x0, py = y0;
          for (let s = 1; s <= segs; s++) {
            const u = s / segs;
            const nx = s === segs ? x1 : x0 + (x1 - x0) * u + (K.hash(s, fSeed, seed) - 0.5) * jitter;
            const ny = s === segs ? y1 : y0 + (y1 - y0) * u + (K.hash(fSeed, s, seed + 5) - 0.5) * jitter;
            X.line(g, Math.round(px), Math.round(py), Math.round(nx), Math.round(ny), (s & 1) ? colCore : colMain);
            px = nx; py = ny;
          }
        };

        const sparks = Array.from({ length: 14 }, (_, k) => ({
          x: LR.range(4, n - 4), ph: k / 14, sp: LR.range(0.25, 0.55), sw: LR.range(0, TAU),
        }));
        const tapBolts = [];
        const Lr = K.layer(n);
        let job = -1, nextJob = 3.0, tapN = 0, flashT = -9;

        return (t, dt) => {
          dt = dt || 1 / 12;
          const ft = Math.floor(t * 10);
          for (const tp of g.input.taps()) {
            tapN++; flashT = t; if (job < 0) job = 0;
            tapBolts.push({ x: tp.x * n, y: tp.y * n, t0: t, id: tapN });
          }
          if (job < 0 && t > nextJob) job = 0;
          let bx = 19;
          if (job >= 0) {
            job += dt / 5.5;
            bx = job < 0.5 ? 19 + 14 * ease(job * 2) : 33 - 14 * ease((job - 0.5) * 2);
            if (job >= 1) { job = -1; nextJob = t + 7.5; }
          }
          d.set(bg.d);

          // Pulsing electric oven arc core
          K.ell(g, 12, 27, 2.8, 3.0, (x, y) => K.hash(x, y, ft) < 0.45 ? WHITE : AG.arc[2]);

          // Glowing Neon Wireframe Baker inside the window
          const bxx = Math.round(bx) - 3;
          K.blit(Lr, BAKER_SPR, bxx, 16, { w: AG.arc[2], c: AG.arc[1], s: AG.grid[2], e: WHITE, j: AG.grid[1], a: AG.arc[2] });
          commitBox(g, Lr, 0, bxx - 1, 15, bxx + 8, 34);

          // Live crackling plasma lightning arcs per Discharge sub-trait!
          if (dscK === 'Roofline Arcs' || sprK === 'Twin Coils') {
            drawBolt(6, 4, 43, 4, 5.2, ft, AG.arc[1], WHITE);
            if ((ft & 1) === 0) drawBolt(6, 5, 25, 11, 4.0, ft + 17, AG.grid[2], AG.arc[2]);
          }
          if (dscK === 'Frame Surge') {
            const p = frac(t * 0.75), perim = Math.round(p * 34);
            rect(g, gx0 - 1 + perim, gy0 - 1, 4, 1, WHITE);
            rect(g, gx1 - 3 - perim, gy1 + 1, 4, 1, AG.arc[2]);
            drawBolt(gx0, gy0, gx0 + 11, gy0 + 7, 4.4, ft + 3, AG.arc[1], WHITE);
            drawBolt(gx1, gy0, gx1 - 9, gy0 + 8, 4.4, ft + 9, AG.grid[2], AG.arc[2]);
            drawBolt(gx1, gy1, gx1 - 8, gy1 - 5, 4.0, ft + 15, AG.arc[1], WHITE);
          }
          if (dscK === 'Storm Void') {
            drawBolt(3, 1, 12, 13, 5.5, ft + 5, AG.arc[1], WHITE);
            drawBolt(46, 2, 39, 13, 5.5, ft + 11, AG.grid[2], AG.arc[2]);
          }
          // Always a subtle live plasma filament crackling from oven to counter!
          if ((ft % 3) !== 0) drawBolt(12, 26, 23, dispY - 4, 3.6, ft + 23, AG.arc[1], AG.arc[2]);

          // Hold & drag conducts a live crackling plasma lightning arc to the cursor!
          if (g.input.down && g.input.inside) {
            const dx = g.input.x * n, dy = g.input.y * n;
            drawBolt(12, 26, dx, dy, 5.4, ft + 31, AG.arc[1], WHITE);
            drawBolt(dx < 25 ? 6 : 43, 14, dx, dy, 4.2, ft + 47, AG.grid[2], AG.arc[2]);
            K.ell(g, dx, dy, 2.2, 2.2, () => WHITE);
          }

          // Rising electric plasma sparks
          for (const sp of sparks) {
            const life = frac(t * sp.sp + sp.ph), sx = Math.round(sp.x + Math.sin(t * 3 + sp.sw) * 2), sy = Math.round(47 - life * 44);
            if (sx >= 0 && sx < n && sy >= 0 && sy < n) put(g, sx, sy, life < 0.4 ? WHITE : (life < 0.7 ? AG.arc[2] : AG.grid[2]));
          }

          // Tap high-voltage lightning discharges & shock rings
          for (let i = tapBolts.length - 1; i >= 0; i--) {
            const b = tapBolts[i], age = t - b.t0;
            if (age > 0.65) { tapBolts.splice(i, 1); continue; }
            if (age < 0.35) {
              drawBolt(6, 4, b.x, b.y, 6, ft + b.id * 7, AG.arc[1], WHITE);
              drawBolt(43, 4, b.x, b.y, 6, ft + b.id * 11, AG.grid[2], AG.arc[2]);
            }
            const r = 2 + age * 20;
            K.ell(g, b.x, b.y, r, r, (x, y, nx, ny) => Math.abs(Math.hypot(nx, ny) - 0.88) < 0.16 ? (age < 0.25 ? WHITE : AG.arc[2]) : 0);
          }
        };
      }

      // ================= STANDARD BAKERY WINDOW =================
      const rf = rareOf(g, 'Bakery Window', 'Golden Croissant', 'Window Sparrow');
      const E = extraOf(g, 'Bakery Window');
      const seasonK = choose(g, R, 'Winter', [['Winter', 30], ['Rain', 26], ['Spring', 24], ['Autumn', 20]]);
      const timeK = choose(g, R, 'Dawn', [['Dawn', 30], ['Evening', 32], ['Golden Hour', 22], ['Midnight', 16]]);
      const storeK = choose(g, R, 'Classic Awning', [['Classic Awning', 40], ['Arched Timber', 30], ['Artisan Brick', 30]]);
      const showK = choose(g, R, 'Berry Cake', [['Berry Cake', 34], ['Baguette Stand', 28], ['Croissant Tower', 24], ['Window Cat', 14]]);
      const frameK = choose(g, R, 'Green', [['Green', 3], ['Red', 2], ['Navy', 2], ['Cream', 2]]);
      let awnK = choose(g, R, 'Red', [['Red', 3], ['Green', 2], ['Blue', 2], ['Ochre', 2]]);
      if (awnK === frameK) awnK = 'Ochre';
      const name = g.home ? 'TOVELLE' : R.pick(NAMES);
      const lowK = g.home ? 'boules' : R.pick(['boules', 'pie', 'buns']);
      const shelfA = g.home ? 'boules' : R.pick(['boules', 'batards', 'buns']), shelfB = g.home ? 'batards' : R.pick(['buns', 'batards', 'boules']);
      const signK = g.home ? 'Plain' : wpick(E, [['Plain', 20], ['Open Sign', 22], ['Hanging Pretzel', 20], ['Menu Board', 18], ['Fairy Lights', 20]]);
      const trimK = g.home ? 'None' : wpick(E, [['None', 24], ['Pine Boughs', 20], ['Bunting Flags', 20], ['Wheat Sheaf', 18], ['Ivy Vines', 18]]);
      T(g, 'Season', seasonK); T(g, 'Hour', timeK); T(g, 'Storefront', storeK); T(g, 'Showcase', showK);
      T(g, 'Window Sign', signK); T(g, 'Garland', trimK); T(g, 'Rare Find', rf.label);
      const rfBirdX = rf.tier === 2 ? rf.R.range(9, 40) : 24;
      const rfBirdDir = rf.tier === 2 ? (rf.R.bool() ? 1 : -1) : 1;

      const FR = FRAMES[frameK], AW = AWNINGS[awnK], ST = STREETS[timeK], F = ST.f, seed = R.int(1, 999);
      const flip = g.home ? false : R.bool(0.35);
      const icing = g.home ? hx('#f4a6b8') : R.pick([hx('#f4a6b8'), hx('#fff4ec'), hx('#6a3420'), hx('#f2d27a')]);
      const ink = hx('#1a0c08'), lamp = hx('#ffd890');
      const gx0 = 4, gx1 = 45, gy0 = 13, gy1 = 40, dispY = 35;
      const inGlass = (x, y) => {
        if (x < gx0 || x > gx1 || y < gy0 || y > gy1) return false;
        if (storeK === 'Arched Timber' && y < 19) {
          const dx = (x - 24.5) / 21, dy = (y - 19) / 6.5;
          return dx * dx + dy * dy <= 1.05;
        }
        return true;
      };

      // ---- Shop interior (cleaner contrast for thumbnail readability) ----
      const back = { n, d: new Uint32Array(n * n) }, Lr = K.layer(n);
      const WALLI = pal('#3a2418 #6a4228 #8e623a #b88a56');
      for (let y = gy0; y <= gy1; y++) for (let x = gx0; x <= gx1; x++) back.d[y * n + x] = y < gy0 + 1 ? SHELF[0] : WALLI[2];
      const lampX = 28, lampY = 16;
      K.glow(back, lampX + 0.5, lampY + 5, 22, lamp, 4, 0.38);

      // Brick oven arch on left
      const ox = 6, oy = 17;
      for (let y = gy0 + 1; y <= dispY; y++) for (let x = gx0; x <= ox + 12; x++) {
        const row = y - gy0, br = ((x + (row & 1) * 2) % 4 === 0) || row % 2 === 0;
        put(back, x, y, x === ox + 12 ? hx('#3a160c') : br ? hx('#4a1e12') : (x + y) % 3 ? hx('#8a3e26') : hx('#a24c2e'));
      }
      const mouth = (x, y) => { const dx = (x + 0.5 - (ox + 5)) / 4.6, dy = (y + 0.5 - (oy + 4)) / 4; return dy < 0 ? dx * dx + dy * dy < 1 : Math.abs(dx) < 1 && y < oy + 8; };
      const mouthIdx = []; for (let y = oy; y < oy + 8; y++) for (let x = ox; x < ox + 10; x++) if (mouth(x, y)) mouthIdx.push(y * n + x);
      for (const i of mouthIdx) back.d[i] = 1;
      K.edge(back, Uint8Array.from(back.d, v => v === 1 ? 1 : 0), hx('#d8b090'));
      rect(back, ox - 1, oy + 8, 12, 1, hx('#5a5048'));
      K.glow(back, ox + 5, oy + 6, 12, hx('#ff9a40'), 3, 0.36);

      // Shelves & loaves on right
      const loaf = (L, kind, x, y) => {
        if (kind === 'boules') { K.ell(L, x, y - 1.9, 3.3, 2.2, (xx, yy, nx, ny) => (Math.abs(nx - ny * 0.6) < 0.16 && ny < 0.4) || (nx + ny < -0.9) ? FLOUR : ny > 0.45 ? BREAD[1] : K.cel(nx, ny, [-0.5, -0.7, 0.5], [BREAD[1], BREAD[1], BREAD[2], BREAD[3]])); return 7; }
        if (kind === 'batards') { K.ell(L, x + 1, y - 1.6, 4.4, 2, (xx, yy, nx, ny) => ny < 0.2 && ((xx + yy * 2) % 4 === 0) ? FLOUR : ny < -0.3 ? BREAD[3] : ny < 0.5 ? BREAD[2] : BREAD[1]); return 9; }
        K.ell(L, x, y - 1.3, 1.9, 1.6, (xx, yy, nx, ny) => nx + ny < -0.6 ? BREAD[4] : ny < 0.3 ? BREAD[3] : BREAD[2]); return 4;
      };
      for (const [sy, kind] of [[21, shelfA], [28, shelfB]]) {
        rect(back, 22, sy, 24, 1, SHELF[2]); rect(back, 22, sy + 1, 24, 1, SHELF[0]);
        let x = kind === 'batards' ? 23 : 25; while (x < 44) { const w = loaf(Lr, kind, x, sy); K.commit(back, Lr, ink); x += w; }
      }
      // Pendant lamp
      rect(back, lampX, gy0, 1, lampY - gy0 - 1, ink);
      rect(back, lampX - 1, lampY - 1, 3, 1, hx('#2a4a34')); rect(back, lampX - 3, lampY, 7, 1, hx('#3e6a48')); rect(back, lampX - 4, lampY + 1, 9, 1, hx('#2a4a34'));
      rect(back, lampX - 1, lampY + 2, 3, 1, hx('#fff2c8')); put(back, lampX, lampY + 2, WHITE);

      // ---- Front display ----
      const frontL = { n, d: new Uint32Array(n * n) };
      for (let y = dispY; y <= gy1; y++) for (let x = gx0; x <= gx1; x++) put(frontL, x, y, y === dispY ? SHELF[2] : y === dispY + 1 ? SHELF[1] : (x % 9 === 0 ? SHELF[0] : mix(SHELF[1], SHELF[0], 0.4)));
      const basket = (x, y, hw, hgt) => { for (let yy = y - hgt; yy < y; yy++) for (let xx = x - hw; xx <= x + hw; xx++) put(Lr, xx, yy, (xx + yy) % 2 ? WICKER[2] : WICKER[1]); rect(Lr, x - hw, y - hgt, 2 * hw + 1, 1, WICKER[2]); K.commit(frontL, Lr, ink); };
      {
        const x = 11, y = dispY;
        if (lowK === 'boules') { basket(x, y, 6, 3); loaf(Lr, 'boules', x - 3, y - 2); K.commit(frontL, Lr, ink); loaf(Lr, 'boules', x + 3, y - 2); K.commit(frontL, Lr, ink); }
        else if (lowK === 'buns') { basket(x, y, 6, 3); for (const q of [-4, 0, 4, -2, 2]) { loaf(Lr, 'buns', x + q, y - 2 - (Math.abs(q) === 2 ? 2 : 0)); K.commit(frontL, Lr, ink); } }
        else { K.ell(Lr, x + 0.5, y - 2, 6, 2.6, (xx, yy, nx, ny) => ny < -0.1 ? ((xx + yy) % 3 === 0 ? hx('#b03050') : BREAD[3]) : BREAD[1]); K.commit(frontL, Lr, ink); for (let q = -4; q <= 4; q += 2) put(frontL, x + q, y - 4, BREAD[4]); }
      }
      {
        const x = 23, y = dispY;
        if (showK === 'Berry Cake') {
          rect(Lr, x - 1, y - 3, 3, 3, hx('#d8d4e0')); rect(Lr, x - 5, y - 4, 11, 1, hx('#f0eef4'));
          K.ell(Lr, x + 0.5, y - 7.5, 5.2, 3.6, (xx, yy, nx, ny) => ny < -0.25 ? (nx < -0.3 ? mix(icing, WHITE, 0.35) : icing) : (yy % 3 === 0 ? icing : nx < -0.3 ? hx('#f6e2b0') : hx('#e8c88a')));
          for (const q of [-4, -2, 1, 3]) put(Lr, x + q, y - 8 + (q & 1), icing);
          K.commit(frontL, Lr, ink);
          rect(frontL, x, y - 12, 2, 2, hx('#d0203a')); put(frontL, x, y - 12, hx('#ff8a90'));
        } else if (showK === 'Baguette Stand') {
          for (let q = 0; q < 4; q++) { const bx = x - 4 + q * 2 + (q > 1 ? 1 : 0), top = y - 13 + (q & 1) * 2 - (q === 2 ? 1 : 0); for (let yy = top; yy < y - 2; yy++) { put(Lr, bx, yy, (yy - top) % 3 === 0 ? BREAD[4] : BREAD[3]); put(Lr, bx + 1, yy, BREAD[2]); } }
          K.commit(frontL, Lr, ink); basket(x, y, 5, 5);
        } else if (showK === 'Croissant Tower') {
          rect(Lr, x - 1, y - 3, 3, 3, hx('#d8d4e0')); rect(Lr, x - 5, y - 4, 11, 1, hx('#f0eef4'));
          for (const [cx0, cy0] of [[x - 3, y - 6], [x + 1, y - 6], [x + 4, y - 6], [x - 1, y - 8], [x + 2, y - 8], [x + 0.5, y - 10]]) {
            K.ell(Lr, cx0, cy0, 2.2, 1.5, (xx, yy, nx, ny) => ny < -0.2 ? BREAD[4] : BREAD[3]);
          }
          K.commit(frontL, Lr, ink);
        } else {
          // Window Cat: cushion base (cat itself animated in frame loop so ears/tail react!)
          K.ell(Lr, x + 0.5, y - 1.2, 6, 1.6, (xx, yy, nx, ny) => ny < 0 ? hx('#b83848') : hx('#7a202c'));
          K.commit(frontL, Lr, ink);
        }
      }
      const trayX = 38;
      rect(frontL, trayX - 7, dispY - 1, 15, 1, hx('#3a3a44')); put(frontL, trayX - 8, dispY - 2, hx('#5a5a66')); put(frontL, trayX + 8, dispY - 2, hx('#5a5a66'));

      // ---- Street side: 3 structurally distinct Storefronts! ----
      const out = { n, d: new Uint32Array(n * n) };
      const BRICKF = timeK === 'Golden Hour' ? pal('#3a1c14 #783c28 #a45434 #c87246') : timeK === 'Midnight' ? pal('#101428 #222640 #343858 #4c5074') : pal('#281a24 #543234 #7a4842 #9e6254');
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        if (inGlass(x, y)) continue;
        if (storeK === 'Artisan Brick') {
          const br = ((x + ((y >> 1) & 1) * 3) % 6 === 0) || ((y & 1) === 0);
          out.d[y * n + x] = br ? BRICKF[0] : BRICKF[1 + (K.hash(x >> 2, y >> 1, seed) < 0.25 ? 1 : 0)];
        } else {
          const br = ((x + ((y >> 1) & 1) * 3) % 6 === 0) || ((y & 1) === 0 && y > 43);
          out.d[y * n + x] = br ? F[0] : F[1 + (K.hash(x >> 2, y >> 1, seed) < 0.2 ? 1 : 0)];
        }
      }
      // Frame around glass
      for (let y = 11; y <= 42; y++) for (let x = 2; x <= 47; x++) {
        if (inGlass(x, y)) continue;
        const near = inGlass(x - 1, y) || inGlass(x + 1, y) || inGlass(x, y - 1) || inGlass(x, y + 1);
        if (storeK === 'Arched Timber' && y < 19 && !near && x > 3 && x < 46) {
          out.d[y * n + x] = (x + y) % 5 === 0 ? FR[1] : FR[2];
        } else {
          out.d[y * n + x] = near ? FR[3] : x === 2 || x === 47 || y === 11 ? FR[0] : FR[2];
        }
      }
      rect(out, 1, 41, 48, 1, ST.sill[2]); rect(out, 1, 42, 48, 1, ST.sill[1]); rect(out, 1, 43, 48, 1, ST.sill[0]);
      // Warm light spill onto sill & street below at Evening / Midnight!
      if (timeK === 'Evening' || timeK === 'Midnight') K.glow(out, 25, 43, 18, lamp, 3, timeK === 'Midnight' ? 0.36 : 0.24);

      if (storeK === 'Classic Awning') {
        for (let y = 0; y < 11; y++) for (let x = 0; x < n; x++) {
          const stripe = Math.floor((x + 1) / 4) & 1;
          let c;
          if (y < 3) c = stripe ? (y === 2 ? hx('#c8bca4') : hx('#e8dcc4')) : y === 2 ? AW[0] : AW[1];
          else if (y < 9) c = y === 3 ? AW[2] : AW[1];
          else { const sc = (x + 1) % 5, sci = Math.floor((x + 1) / 5); c = (sci & 1) ? AW[1] : hx('#d8ccb4'); if (sc === 0 || (y === 10 && (sc === 4 || sc === 1))) c = 0; }
          if (y === 8) c = AW[0];
          if (c) out.d[y * n + x] = c;
        }
        const w = name.length * 4 - 1, tx = Math.round((n - w) / 2);
        text35(out, name, tx, 4, mix(hx('#f6ecd2'), AW[1], 0.12));
        for (let x = 2; x <= 47; x++) { out.d[11 * n + x] = mix(out.d[11 * n + x], F[0], 0.55); out.d[12 * n + x] = mix(out.d[12 * n + x], F[0], 0.3); }
      } else if (storeK === 'Arched Timber') {
        // Carved timber pediment & hanging bakery crest signboard
        rect(out, 0, 0, n, 11, FR[1]); rect(out, 0, 10, n, 1, FR[0]); rect(out, 2, 2, n - 4, 7, FR[0]);
        rect(out, 3, 3, n - 6, 5, AW[1]);
        const w = name.length * 4 - 1, tx = Math.round((n - w) / 2);
        text35(out, name, tx, 3, hx('#fff4d8'));
        // Decorative wooden mullions at upper arch corners
        rect(out, 17, 13, 1, 5, FR[1]); rect(out, 32, 13, 1, 5, FR[1]);
      } else {
        // Artisan Brick: dark wrought-iron signboard & side street lantern
        rect(out, 4, 2, 42, 8, hx('#1c1e28')); rect(out, 5, 3, 40, 6, hx('#2a2e3e'));
        const w = name.length * 4 - 1, tx = Math.round((n - w) / 2);
        text35(out, name, tx, 4, hx('#ffe298'));
        // Wrought-iron lantern sconce on left & right of frame
        for (const lx of [1, 47]) {
          rect(out, lx, 14, 2, 4, hx('#ffe498')); put(out, lx, 15, WHITE);
          K.glow(out, lx + 0.5, 16, 6, hx('#ffc868'), 2, 0.35);
        }
      }
      // Midnight extra lantern sconces even on Classic/Arched
      if (timeK === 'Midnight' && storeK !== 'Artisan Brick') {
        for (const lx of [1, 47]) { rect(out, lx, 16, 2, 3, hx('#ffe69c')); K.glow(out, lx + 0.5, 17, 6, hx('#ffb858'), 2, 0.38); }
      }

      // ---- Seasonal details ----
      const frost = [];
      if (seasonK === 'Winter') for (let y = gy0; y <= gy1; y++) for (let x = gx0; x <= gx1; x++) {
        if (!inGlass(x, y)) continue;
        const c = Math.min(Math.hypot(x - gx0, y - gy0), Math.hypot(gx1 - x, y - gy0), Math.hypot(x - gx0, gy1 - y) * 0.8, Math.hypot(gx1 - x, gy1 - y) * 0.8);
        const v = c * 0.75 + K.hash(x >> 2, y >> 2, seed) * 3 + K.hash(x >> 1, y >> 1, seed + 1) * 1.2;
        if (v < 7) frost.push(y * n + x, v < 4.5 ? 0.62 : 0.34);
      }
      const drops = seasonK === 'Rain' ? Array.from({ length: 18 }, () => ({ x: R.int(gx0 + 1, gx1 - 2), y: R.int(gy0 + 1, gy1 - 3), run: R.bool(0.55), sp: R.range(1.8, 3.8), ph: R.range(0, 30) })) : [];
      const flakes = seasonK === 'Winter' || seasonK === 'Rain' ? Array.from({ length: seasonK === 'Rain' ? 24 : 16 }, () => ({ x: R.range(0, n), ph: R.range(0, 1), sp: seasonK === 'Rain' ? R.range(1.6, 2.2) : R.range(0.07, 0.12), sw: R.range(0, TAU), big: R.bool(0.45) })) : [];
      const leaves = seasonK === 'Autumn' || seasonK === 'Spring' ? Array.from({ length: seasonK === 'Autumn' ? 6 : 8 }, () => ({ y: R.range(12, 44), ph: R.range(0, 1), sp: R.range(0.06, 0.12), c: seasonK === 'Autumn' ? R.pick([hx('#d8601a'), hx('#e8a020'), hx('#b8301a')]) : R.pick([hx('#ffa8be'), hx('#fff4f8'), hx('#ffd8e4')]) })) : [];

      if (seasonK === 'Winter') for (let x = 0; x < n; x++) {
        if (K.hash(x >> 1, 1, seed) < 0.5) out.d[x] = hx('#f4f6ff');
        out.d[40 * n + x] = x > 2 && x < 47 && K.hash(x >> 1, 2, seed) < 0.6 ? hx('#dce4f6') : out.d[40 * n + x]; out.d[41 * n + x] = hx('#f4f6ff');
      }
      if (seasonK === 'Rain') for (let x = 1; x < 49; x++) if (K.hash(x, 41, seed) < 0.45) out.d[42 * n + x] = mix(ST.sill[1], lamp, 0.5);
      if (seasonK === 'Spring') {
        rect(out, 3, 44, 44, 5, hx('#5a3a24')); rect(out, 3, 44, 44, 1, hx('#8a5a34'));
        for (let k = 0; k < 11; k++) { const fx = 5 + k * 4 + R.int(-1, 1), fc = R.pick([hx('#f05a7a'), hx('#ffd04a'), hx('#f4f0ff'), hx('#c05ad0')]); rect(out, fx - 1, 42, 3, 2, hx('#3a7a3a')); rect(out, fx, 40 + (k & 1), 2, 2, fc); put(out, fx, 40 + (k & 1), mix(fc, WHITE, 0.5)); }
      }
      if (seasonK === 'Autumn') for (let k = 0; k < 7; k++) { const lx = R.int(3, 46); rect(out, lx, 40, 2, 1, R.pick([hx('#d8601a'), hx('#b8301a'), hx('#e8a020')])); }

      const sheen = [];
      for (let y = gy0; y <= gy1; y++) for (let x = gx0; x <= gx1; x++) {
        if (!inGlass(x, y)) continue;
        const u = x + y * 0.8;
        if ((u > 22 && u < 26) || (u > 28.5 && u < 30) || (u > 66 && u < 69)) sheen.push(y * n + x);
      }
      // Keep glass window strictly transparent in `out` (prevents street-spill/sconce glow from occluding glass!)
      for (let y = gy0; y <= gy1; y++) for (let x = gx0; x <= gx1; x++) if (inGlass(x, y)) out.d[y * n + x] = 0;
      const outIdx = [], frontIdx = [];
      for (let i = 0; i < n * n; i++) { if (out.d[i]) outIdx.push(i); if (frontL.d[i]) frontIdx.push(i); }
      const backD = back.d; for (let i = 0; i < n * n; i++) if (backD[i] === 1) backD[i] = hx('#2a0e06');

      // Baker
      const SKIN = R.pick([hx('#f0c8a0'), hx('#d8a070'), hx('#a86a40'), hx('#7a4a2a')]);
      const bmap = { w: hx('#f8f4ec'), c: hx('#d8d0c4'), s: SKIN, e: hx('#2a1a14'), j: hx('#ece6da'), a: hx('#7a96b4') };
      const HOME = 21, DEST = trayX - 4;
      let job = -1, nextJob = g.home ? 5 : R.range(3, 7), fresh = 0, freshAt = -99, jobs = 0, bellT = -9, catWake = -9;
      const wisps = Array.from({ length: 3 }, (_, k) => ({ x: trayX - 4 + k * 4, ph: R.range(0, TAU), per: R.range(2.5, 3.5), off: k / 3 }));
      const freshKinds = ['buns', 'croissants', 'rolls'];
      const drawFresh = (kind, x, y) => {
        for (let q = -2; q <= 2; q++) {
          const cx0 = x + q * 3;
          if (kind === 'croissants') K.ell(Lr, cx0, y - 1.5, 1.8, 1.4, (xx, yy, nx, ny) => (xx & 1) ? BREAD[2] : ny < 0 ? BREAD[4] : BREAD[3]);
          else K.ell(Lr, cx0, y - 1.5, 1.6, 1.5, (xx, yy, nx, ny) => nx + ny < -0.6 ? (kind === 'rolls' ? FLOUR : BREAD[4]) : ny < 0.3 ? BREAD[3] : BREAD[2]);
        }
      };
      // Interactive wipe mask on glass (clears frost & casts warm peek glow!)
      const wipe = new Float32Array(n * n);
      const chimes = [];
      let tapN = 0;
      const catC = R.pick([pal('#783a14 #c86a28 #f09e4c'), pal('#383846 #747488 #c8c8d8'), pal('#6e5840 #b89c78 #ece0cc')]);

      return (t, dt) => {
        dt = dt || 1 / 12;
        for (const tp of g.input.taps()) {
          tapN++;
          const tx = flip ? (1 - tp.x) * n : tp.x * n, ty = tp.y * n;
          bellT = t; catWake = t;
          if (job < 0) job = 0;
          // Immediate golden bell chime sparkles + steam puff at tapped point!
          for (let j = 0; j < 7; j++) {
            const a = K.hash(tapN, j, 53) * TAU, sp = 6 + K.hash(j, tapN, 59) * 9;
            chimes.push({ x: tx, y: ty, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 4, t0: t });
          }
          // Stamp a circular frost-wipe peephole right where tapped!
          const r = 6;
          for (let yy = Math.max(gy0, Math.floor(ty - r)); yy <= Math.min(gy1, Math.ceil(ty + r)); yy++)
            for (let xx = Math.max(gx0, Math.floor(tx - r)); xx <= Math.min(gx1, Math.ceil(tx + r)); xx++)
              if (Math.hypot(xx - tx, yy - ty) < r) wipe[yy * n + xx] = 1;
        }
        const drag = g.input.down && g.input.inside;
        if (drag) {
          const dx = flip ? (1 - g.input.x) * n : g.input.x * n, dy = g.input.y * n;
          const r = 6;
          for (let yy = Math.max(gy0, Math.floor(dy - r)); yy <= Math.min(gy1, Math.ceil(dy + r)); yy++)
            for (let xx = Math.max(gx0, Math.floor(dx - r)); xx <= Math.min(gx1, Math.ceil(dx + r)); xx++)
              if (Math.hypot(xx - dx, yy - dy) < r) wipe[yy * n + xx] = 1;
        }
        // Decay frost wipe slowly
        for (let i = 0; i < wipe.length; i++) if (wipe[i] > 0) wipe[i] = Math.max(0, wipe[i] - dt * 0.22);

        if (job < 0 && t > nextJob) job = 0;
        let bx = HOME, carry = false, face = -1;
        if (job >= 0) {
          job += dt / 6.5;
          const p = job;
          if (p < 0.12) carry = p > 0.06;
          else if (p < 0.42) { bx = HOME + (DEST - HOME) * ease((p - 0.12) / 0.3); carry = true; face = 1; }
          else if (p < 0.55) { bx = DEST; carry = p < 0.5; face = 1; if (p >= 0.5 && fresh === jobs) { fresh = jobs + 1; freshAt = t; } }
          else if (p < 0.85) { bx = DEST + (HOME - DEST) * ease((p - 0.55) / 0.3); }
          if (job >= 1) { job = -1; jobs++; nextJob = t + 9 + K.hash(jobs, 1, seed) * 5; }
        }
        const peel = job < 0 ? Math.round(3 * (0.5 - 0.5 * Math.cos(t * 1.1))) : 0;
        d.set(backD);

        // Oven fire (flares brighter on tap/bell!)
        const flare = t - bellT < 1.5 ? 0.25 : 0;
        for (const i of mouthIdx) {
          const y = (i / n) | 0, x = i % n, fl = K.hash(x, y + Math.floor(t * 6), seed);
          if (y > oy + 4) d[i] = y > oy + 6 ? (fl < 0.5 + flare ? hx('#ffe498') : hx('#ffa040')) : fl < 0.35 + flare ? hx('#ff9a3a') : hx('#b8481a');
          else if (y > oy + 2 && fl < 0.3 + flare) d[i] = hx('#6a2410');
        }

        // Baker
        const walking = job >= 0 && ((job > 0.12 && job < 0.42) || (job > 0.55 && job < 0.85)), bob = walking && Math.floor(t * 6) % 2 ? 1 : 0;
        const by0 = 15 + bob, bxx = Math.round(bx) - 3;
        K.blit(Lr, BAKER_SPR, bxx, by0, bmap);
        if (carry) {
          rect(Lr, bxx - 3 + (face > 0 ? 4 : -4), by0 + 11, 13, 1, hx('#4a4a56'));
          drawFresh(freshKinds[(jobs + 1) % 3], bxx + 3 + (face > 0 ? 4 : -4), by0 + 11);
          rect(Lr, bxx + (face > 0 ? 4 : -4), by0 + 10, 7, 1, bmap.j);
        } else if (job < 0) {
          const py = oy + 7, tip = ox + 5 - peel;
          rect(Lr, tip + 3, py, bxx - tip - 2, 1, hx('#a8703a')); rect(Lr, tip - 1, py, 5, 1, hx('#c89058'));
          if (peel < 2) K.ell(Lr, tip + 1.5, py - 1, 2.4, 1.5, (xx, yy, nx, ny) => ny < 0 ? BREAD[3] : BREAD[2]);
          rect(Lr, bxx - 1, py - 1, 2, 2, bmap.j); put(Lr, bxx - 2, py, SKIN);
        }
        commitBox(g, Lr, ink, Math.min(bxx - 6, ox - 2), by0 - 1, bxx + 18, by0 + 20);

        // Front display
        for (const i of frontIdx) d[i] = frontL.d[i];
        // Window Cat animation if Showcase === 'Window Cat'
        if (showK === 'Window Cat') {
          const cx0 = 23, cy0 = dispY - 3, awake = t - catWake < 3.0;
          K.ell(Lr, cx0, cy0, 4.4, 2.6, (xx, yy, nx, ny) => ny < -0.2 ? catC[2] : (xx % 3 === 0 ? catC[0] : catC[1]));
          const hy = awake ? cy0 - 3 : cy0 - 2;
          K.ell(Lr, cx0 - 3, hy, 2.3, 2.0, (xx, yy, nx, ny) => ny < 0 ? catC[2] : catC[1]);
          put(Lr, cx0 - 5, hy - 2, catC[2]); put(Lr, cx0 - 2, hy - 2, catC[2]); // ears
          if (awake) { put(Lr, cx0 - 4, hy, hx('#ffe670')); put(Lr, cx0 - 2, hy, hx('#ffe670')); }
          const tw = Math.round(Math.sin(t * (awake ? 5 : 1.5)) * 1.4);
          put(Lr, cx0 + 4, cy0 - 1, catC[1]); put(Lr, cx0 + 5, cy0 - 2 + tw, catC[2]);
          commitBox(g, Lr, ink, cx0 - 6, cy0 - 6, cx0 + 7, cy0 + 4);
        }
        drawFresh(freshKinds[fresh % 3], trayX, dispY - 1);
        commitBox(g, Lr, ink, trayX - 9, dispY - 5, trayX + 9, dispY);
        const steamK = Math.max(fresh ? Math.max(0, 1 - (t - freshAt) / 14) : 0, t - bellT < 3 ? 0.85 : 0);
        if (steamK > 0.02) steam(g, wisps, dispY - 4, 9, t, hx('#fff4e4'), steamK);

        // Glass sheen, frost (cleared wherever wiped!), and glistening raindrops
        for (const i of sheen) if (wipe[i] < 0.4) d[i] = mix(d[i], ST.sheen, 0.13 * (1 - wipe[i]));
        for (let k = 0; k < frost.length; k += 2) {
          const i = frost[k], w = wipe[i];
          if (w < 0.9) d[i] = mix(d[i], FROST, frost[k + 1] * (1 - w));
        }
        if (drag) {
          const dx = flip ? (1 - g.input.x) * n : g.input.x * n, dy = g.input.y * n;
          K.ell(g, dx, dy, 6.5, 6.5, (x, y, nx, ny) => inGlass(x, y) ? mix(d[y * n + x], hx('#ffe8a8'), (1 - Math.hypot(nx, ny)) * 0.34) : 0);
        }
        for (const dr of drops) {
          let y = dr.y;
          if (dr.run) { const life = frac(t / dr.sp + dr.ph); y = Math.round(gy0 + 1 + life * (gy1 - gy0 - 2)); for (let q = 1; q < 4; q++) if (y - q >= gy0) d[(y - q) * n + dr.x] = mix(d[(y - q) * n + dr.x], ST.sheen, 0.42); }
          const i = y * n + dr.x; d[i] = mix(d[i], hx('#1a2c50'), 0.55); d[i + 1] = mix(d[i + 1], hx('#1a2c50'), 0.35); if (y > gy0) d[i - n] = mix(d[i - n], WHITE, 0.85);
        }
        // Bell chime sparkle burst
        for (let i = chimes.length - 1; i >= 0; i--) {
          const ch = chimes[i], age = t - ch.t0;
          if (age > 0.75) { chimes.splice(i, 1); continue; }
          put(g, Math.round(ch.x + ch.vx * age), Math.round(ch.y + ch.vy * age), age < 0.35 ? WHITE : hx('#ffe488'));
        }

        // Street facade over all
        for (const i of outIdx) d[i] = out.d[i];
        // Bell flash at top of glass when tapped
        if (t - bellT < 0.65) {
          const bx1 = 24, by1 = 13;
          put(g, bx1, by1, WHITE); put(g, bx1 - 1, by1, hx('#ffe488')); put(g, bx1 + 1, by1, hx('#ffe488'));
          put(g, bx1, by1 + 1, hx('#ffe488'));
        }
        // Extra shown-only Window Sign inside the glass
        if (signK === 'Open Sign') {
          const sw = Math.round(Math.sin(t * 1.8) * 0.6), sx = 7 + sw, sy = 15;
          put(g, 9, 13, hx('#c8a454')); put(g, 8 + sw, 14, hx('#c8a454')); put(g, 10 + sw, 14, hx('#c8a454'));
          rect(g, sx, sy, 6, 4, hx('#a8242c')); rect(g, sx + 1, sy + 1, 4, 2, hx('#fff2d4'));
          put(g, sx + 2, sy + 1, hx('#a8242c')); put(g, sx + 4, sy + 2, hx('#a8242c'));
        } else if (signK === 'Hanging Pretzel') {
          const sw = Math.round(Math.sin(t * 1.5) * 0.6), px = 39 + sw, py = 16;
          put(g, 39, 13, hx('#c8a454')); put(g, px, 14, hx('#c8a454'));
          const pr0 = hx('#9a541a'), pr1 = hx('#e09a3c'), pr2 = hx('#ffe29c');
          put(g, px - 2, py, pr1); put(g, px + 2, py, pr1); put(g, px - 1, py - 1, pr2); put(g, px + 1, py - 1, pr2);
          put(g, px, py, pr0); put(g, px - 2, py + 1, pr0); put(g, px + 2, py + 1, pr0); put(g, px - 1, py + 2, pr1); put(g, px + 1, py + 2, pr1);
        } else if (signK === 'Menu Board') {
          rect(g, 4, 43, 8, 6, hx('#2a2834')); rect(g, 3, 43, 1, 6, hx('#7a4e26')); rect(g, 12, 43, 1, 6, hx('#7a4e26'));
          rect(g, 5, 44, 5, 1, hx('#f4eedc')); rect(g, 5, 46, 4, 1, hx('#ffd688')); rect(g, 5, 48, 6, 1, hx('#d8d4e0'));
        } else if (signK === 'Fairy Lights') {
          for (let x = gx0 + 1; x < gx1; x += 4) {
            const sag = Math.round(Math.sin(((x - gx0) / (gx1 - gx0)) * Math.PI) * 2.5);
            const ly = gy0 + 1 + sag, tw = ((t * 4 + x) | 0) % 3 === 0;
            put(g, x, ly, tw ? WHITE : hx('#ffdc78'));
            if (x + 1 < gx1) put(g, x + 1, ly, hx('#c88a28'));
          }
        }
        // Extra shown-only Garland along window frame
        if (trimK === 'Pine Boughs') {
          for (let x = 4; x < 46; x++) {
            const c = (x % 3 === 0) ? hx('#1c4c2a') : (x % 5 === 0) ? hx('#d83a3a') : hx('#2e703c');
            put(g, x, 11, c); if ((x & 1) === 0) put(g, x, 12, hx('#1c4c2a'));
          }
        } else if (trimK === 'Bunting Flags') {
          const bCols = [hx('#e85454'), hx('#f4c842'), hx('#4c90d8'), hx('#54b472')];
          for (let k = 0; k < 10; k++) {
            const bx = 5 + k * 4, c = bCols[k % 4];
            rect(g, bx, 12, 3, 1, c); put(g, bx + 1, 13, c);
          }
        } else if (trimK === 'Wheat Sheaf') {
          for (const wx of [3, 45]) {
            rect(g, wx, 24, 2, 10, hx('#c89836')); put(g, wx, 23, hx('#f4d26e')); put(g, wx + 1, 22, hx('#f4d26e'));
            rect(g, wx, 29, 2, 1, hx('#c83838'));
          }
        } else if (trimK === 'Ivy Vines') {
          for (let y = 12; y <= 36; y += 2) {
            put(g, 3, y, (y & 2) ? hx('#2e7438') : hx('#4ea252')); put(g, 4, y + 1, hx('#1e5228'));
            put(g, 46, y, (y & 2) ? hx('#4ea252') : hx('#2e7438')); put(g, 45, y + 1, hx('#1e5228'));
          }
        }
        // Rare Find Tier 1: dazzling Golden Croissant trophy gleaming in the display window!
        if (rf.tier === 1) {
          const cx = 31, cy = dispY - 3;
          const g0 = hx('#9a6210'), g1 = hx('#e8ac28'), g2 = hx('#ffe87a');
          // Velvet pillow pedestal + curved golden croissant + animated star sparkle
          rect(g, cx - 3, cy + 1, 7, 2, hx('#841c2e')); rect(g, cx - 2, cy + 1, 5, 1, hx('#bc344a'));
          rect(g, cx - 2, cy - 1, 5, 2, g1); put(g, cx - 3, cy, g0); put(g, cx + 3, cy, g0);
          put(g, cx - 1, cy - 2, g2); put(g, cx, cy - 2, g2); put(g, cx + 1, cy - 2, g1);
          const sp = ((t * 5) | 0) % 4;
          put(g, cx + (sp === 0 ? -2 : sp === 1 ? 2 : sp === 2 ? 0 : -1), cy - (sp === 2 ? 3 : 2), WHITE);
        }
        if (flip) {
          for (let y = 0; y < n; y++) d.subarray(y * n, y * n + n).reverse();
          d.set(out.d.subarray(0, 11 * n));
        }
        // Rare Find Tier 2: Secret Window Sparrow hopping & pecking crumbs on the window sill!
        if (rf.tier === 2) {
          const hopCyc = (t * 0.65) % 4;
          const sx = Math.round(clamp(rfBirdX + Math.sin(t * 0.6) * 5 * rfBirdDir, 6, n - 7));
          const peck = hopCyc > 2.8 && hopCyc < 3.4 ? 1 : 0;
          const hop = hopCyc < 0.25 ? -1 : 0;
          const sy = 40 + hop, f = rfBirdDir;
          const sp0 = hx('#4e3220'), sp1 = hx('#8a5e3c'), sp2 = hx('#e8dcc6'), spBk = hx('#f0b838');
          // Tiny crumb on sill
          put(g, sx + 3 * f, 40, BREAD[4]);
          // Feet
          put(g, sx, sy, sp0); put(g, sx + f, sy, sp0);
          // Plump body & wing
          rect(g, sx - 1, sy - 2, 3, 2, sp2); put(g, sx - f, sy - 2, sp1); put(g, sx, sy - 2, sp0);
          // Tail
          put(g, sx - 2 * f, sy - 2, sp0); put(g, sx - 3 * f, sy - 3, sp1);
          // Head, bright eye & beak dipping to peck
          put(g, sx + f, sy - 3 + peck, sp1); put(g, sx + f, sy - 4 + peck, sp0);
          put(g, sx + f, sy - 3 + peck, WHITE);
          put(g, sx + 2 * f, sy - 3 + peck, spBk);
        }

        // Exterior weather
        for (const f of flakes) {
          if (seasonK === 'Rain') {
            const y = Math.round(frac(t * f.sp + f.ph) * (n + 6)) - 4;
            for (let q = 0; q < 4; q++) { const yy = y + q, xx = Math.round(f.x - (y + q) * 0.16); if (yy >= 10 && yy < n && xx >= 0 && xx < n) d[yy * n + xx] = mix(d[yy * n + xx], hx('#b8ccf0'), 0.58); }
          } else {
            const y = Math.round(frac(t * f.sp + f.ph) * (n + 2)) - 1, x = Math.round(f.x + Math.sin(t * 0.8 + f.sw) * 1.5);
            if (y >= 0 && y < n && x >= 0 && x < n - 1) { d[y * n + x] = hx('#f4f6ff'); if (f.big) { d[y * n + x + 1] = hx('#d4dcf2'); if (y + 1 < n) d[(y + 1) * n + x] = hx('#d4dcf2'); } }
          }
        }
        for (const l of leaves) {
          const u = frac(t * l.sp + l.ph), x = Math.round(-3 + u * (n + 6)), y = Math.round(l.y + Math.sin(u * 9) * 2), fl = Math.floor(t * 4 + l.ph * 9) & 1;
          rect(g, x, y, 2, 1, l.c); put(g, x + (fl ? 0 : 1), y + 1, shade(l.c, 0.72));
        }
      };
    },
  });
})();

// Daily issue: from collections-replacements/lab/public/js/p103-bedtime.js (server/tools/import-daily-issue.mjs), its counted pieces only
// Lab · Bedtime: children's rooms after lights out, drawn big in chunky cells: a night light throwing stars on the
// ceiling, bunk beds with a torch under the covers, a mobile turning over a cot. Each is always gently moving,
// answers taps and drags with tactile surprises, and carries three transformative 1/1200 Legendary editions.
// Uses the U.K4 kit from p31-cartography.
(function () {
  'use strict';
  const Math = window.Math;
  const P = window.Proto, U = P.U, X = U.X, K = U.K4;
  const add = def => P.addPixel(Object.assign({ set: 4, fam: 'Bedtime' }, def));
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
  const mixU = (seed, k) => { let h = Math.imul(seed ^ Math.imul(k, 0x9e3779b1), 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); h ^= h >>> 16; h = Math.imul(h ^ k, 0x27d4eb2f); h ^= h >>> 15; return (h >>> 0) / 4294967296; };
  const chooseU = (g, u, home, opts) => { if (g.home) return home; let sum = 0; for (const o of opts) sum += o[1]; let r = u * sum; for (const o of opts) { r -= o[1]; if (r < 0) return o[0]; } return opts[0][0]; };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const bump = (x, c, w) => { const u = (x - c) / w; return Math.abs(u) >= 1 ? 0 : Math.cos(u * Math.PI / 2) ** 2; };

  function addPk(a, b, k) {
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    const r = Math.min(255, ar + ((br * k) | 0));
    const g = Math.min(255, ag + ((bg * k) | 0));
    const bl = Math.min(255, ab + ((bb * k) | 0));
    return (0xff000000 | (bl << 16) | (g << 8) | r) >>> 0;
  }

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

  function mirror(g) {
    const { n, d } = g;
    for (let y = 0; y < n; y++) {
      let a = y * n, b = a + n - 1;
      while (a < b) { const t = d[a]; d[a] = d[b]; d[b] = t; a++; b--; }
    }
  }

  // Crisp pixel shapes in unit coordinates (u, v in -1..1, v down). Returns 0 outside, else part number.
  const S5 = TAU / 10, SRI = 0.46, SP2x = SRI * Math.cos(S5), SP2y = SRI * Math.sin(S5);
  function inShape(kind, u, v) {
    const r2 = u * u + v * v;
    switch (kind) {
      case 'star': {
        if (r2 > 1) return 0; const r = Math.sqrt(r2); if (r < SRI) return 1;
        let m = ((Math.atan2(v, u) + Math.PI / 2) % (2 * S5) + 2 * S5) % (2 * S5); if (m > S5) m = 2 * S5 - m;
        const qx = r * Math.cos(m), qy = r * Math.sin(m);
        return (SP2x - 1) * qy - SP2y * (qx - 1) >= 0 ? 1 : 0;
      }
      case 'moon': return r2 <= 1 && (u - 0.52) * (u - 0.52) + (v + 0.36) * (v + 0.36) > 0.5 ? 1 : 0;
      case 'cloud': {
        if (v > 0.5) return 0;
        const a = (u + 0.55) ** 2 + (v - 0.12) ** 2 < 0.15, b = (u + 0.05) ** 2 + (v + 0.08) ** 2 < 0.26, c = (u - 0.52) ** 2 + (v - 0.1) ** 2 < 0.16;
        const base = (u / 0.98) ** 2 + ((v - 0.22) / 0.3) ** 2 < 1;
        return a || b || c || base ? 1 : 0;
      }
      case 'heart': { const x = u * 1.15, y = -v * 1.18 + 0.12, q = x * x + y * y - 1; return q * q * q - x * x * y * y * y <= 0 ? 1 : 0; }
      case 'bird': {
        if ((u - 0.6) ** 2 + (v + 0.3) ** 2 < 0.025) return 3;
        if (u > 0.78 && u < 1.12 && Math.abs(v + 0.2) < 0.16 - (u - 0.78) * 0.3) return 4;
        if ((u - 0.5) ** 2 + (v + 0.22) ** 2 < 0.12) return 1;
        const bx = (u + 0.05) / 0.72, by = (v - 0.12) / 0.46;
        if (bx * bx + by * by <= 1) { const wx = (u + 0.12) / 0.46, wy = (v + (u + 0.12) * 0.5) / 0.22; return wx * wx + wy * wy <= 1 ? 2 : 1; }
        if (u >= -1 && u <= -0.5) { const top = -0.05 + 0.889 * (u + 0.55), bot = 0.22 + 0.33 * (u + 0.55); if (v >= top && v <= bot) return 1; }
        return 0;
      }
      case 'planet': {
        const ru = u * 0.92 + v * 0.38, rv = -u * 0.38 + v * 0.92;
        const ring = (ru / 1.05) ** 2 + (rv / 0.26) ** 2 <= 1 && (ru / 0.65) ** 2 + (rv / 0.12) ** 2 >= 1;
        if (r2 <= 0.34) return ring && rv > 0 ? 2 : 1;
        return ring ? 2 : 0;
      }
      case 'boat': {
        if (v >= 0.05 && v <= 0.62 && Math.abs(u) <= 0.92 - (v - 0.05) * 0.68) return 1;
        if (v < 0.05 && v >= -0.82 && Math.abs(u) <= (v + 0.82) * 0.62) return 2;
        return 0;
      }
      case 'rocket': {
        if (v >= -0.95 && v <= 0.55) {
          const w = v < -0.25 ? (v + 0.95) * 0.72 : 0.5;
          if (Math.abs(u) <= w) {
            if (u * u + (v + 0.12) * (v + 0.12) < 0.075) return 3;
            return v < -0.45 ? 2 : 1;
          }
        }
        if (v >= 0.18 && v <= 0.78 && Math.abs(u) >= 0.45 && Math.abs(u) <= 0.88 && Math.abs(u) <= 0.45 + (v - 0.18) * 0.85) return 2;
        if (v > 0.55 && v <= 0.92 && Math.abs(u) <= 0.32 - (v - 0.55) * 0.75) return 4;
        return 0;
      }
      case 'jelly': {
        if (v <= 0.12 && (u / 0.78) ** 2 + ((v + 0.22) / 0.62) ** 2 <= 1) return v < -0.25 ? 2 : 1;
        if (v > 0.05 && v <= 0.95) {
          for (const tx of [-0.45, -0.15, 0.15, 0.45]) {
            if (Math.abs(u - tx - Math.sin(v * 6 + tx * 4) * 0.09) < 0.09) return 2;
          }
        }
        return 0;
      }
      case 'bell': {
        if (v >= -0.78 && v <= 0.58) {
          const w = 0.22 + Math.pow((v + 0.78) / 1.36, 1.35) * 0.66;
          if (Math.abs(u) <= w) return v > 0.42 ? 2 : 1;
        }
        if (v > 0.56 && v <= 0.84 && u * u + (v - 0.64) * (v - 0.64) < 0.045) return 2;
        return 0;
      }
      case 'crane': {
        if (Math.abs(u) < 0.22 && v > -0.25 && v < 0.52) return 1;
        if (v < 0.25 && v > -0.75 && Math.abs(u) <= 0.95 && v >= -0.75 + Math.abs(u) * 0.65 && v <= 0.25 - Math.abs(u) * 0.22) return 2;
        if (u > 0.15 && u < 0.82 && Math.abs(v + 0.35 + (u - 0.4) * 0.55) < 0.16) return 1;
        return 0;
      }
      case 'gear': {
        if (r2 > 0.98) return 0;
        if (r2 < 0.12) return 0;
        if (r2 < 0.56) return r2 < 0.28 ? 2 : 1;
        const a = Math.atan2(v, u);
        return Math.cos(a * 8) > 0.15 ? 1 : 0;
      }
      case 'fish': {
        if ((u / 0.7) ** 2 + (v / 0.46) ** 2 <= 1) {
          if ((u - 0.36) ** 2 + (v + 0.12) ** 2 < 0.025) return 3;
          return v < 0 ? 1 : 2;
        }
        if (u < -0.52 && u > -1.02 && Math.abs(v) < (-u - 0.45) * 0.95) return 2;
        return 0;
      }
    }
    return 0;
  }

  function fillShape(g, kind, cx, cy, rx, ry, rot, col) {
    const { n, d } = g, R = Math.max(Math.abs(rx), ry) * 1.15 + 1, cs = Math.cos(rot), sn = Math.sin(rot);
    for (let y = Math.max(0, Math.floor(cy - R)); y <= Math.min(n - 1, Math.ceil(cy + R)); y++) {
      for (let x = Math.max(0, Math.floor(cx - R)); x <= Math.min(n - 1, Math.ceil(cx + R)); x++) {
        const dx = x + 0.5 - cx, dy = y + 0.5 - cy, u = (dx * cs + dy * sn) / rx, v = (-dx * sn + dy * cs) / ry;
        const p = inShape(kind, u, v);
        if (!p) continue;
        const i = y * n + x, c = col(i, p, u, v);
        if (c) d[i] = c;
      }
    }
  }

  // Tiny crisp pixel note sprite for mobile / dream chimes
  const NOTE_SPR = K.spr(['..##', '..#.', '###.', '###.']);
  const ZZZ_SPR = K.spr(['###', '..#', '.#.', '###']);

  // =========================================================================================================
  // 1. NIGHT LIGHT
  // =========================================================================================================
  const NL_GLOWS = {
    Amber: pal('#7a3a18 #c8782e #ffb45a #ffdc9a #fff6dc'),
    Moonlight: pal('#2e3c6a #5a78b4 #98bcec #d0e6ff #f6fbff'),
    Rose: pal('#6a2840 #b85a78 #f094ae #ffcadb #fff2f5'),
    Peach: pal('#7c3824 #cc6c44 #ffa474 #ffd2ae #fff4e4'),
    Aurora: pal('#1e445c #387ea2 #6cc4d4 #b4e8e6 #f0fcfa'),
  };
  const NL_WALLS = {
    Navy: pal('#0b1124 #121834 #1b2044 #262856 #342f68'),
    Plum: pal('#140c1c #1e1428 #2a1c38 #382648 #46305a'),
    Teal: pal('#08161a #0e2024 #142c30 #1c3a3c #26494a'),
    Slate: pal('#0e1016 #161a22 #1e232e #282e3c #343b4c'),
    Pine: pal('#0a1514 #12211e #1a2e28 #243e36 #304e44'),
  };
  const NL_AMB = hx('#0c0e22');
  const NL_QUILTS = {
    Patchwork: ['#c0504a', '#e0b058', '#5a86c0', '#e6d6bc'],
    Stripes: ['#5a86c0', '#e6d6bc', '#5a86c0', '#e6d6bc'],
    Checks: ['#c0504a', '#e6d6bc', '#c0504a', '#e6d6bc'],
    Stars: ['#3e5a9a', '#3e5a9a', '#3e5a9a', '#e0b058'],
    Clouds: ['#6e8ec4', '#dce6f4', '#8ea8d4', '#e8eef8'],
  };
  const NL_HAIR = [hx('#4a2c1c'), hx('#22181c'), hx('#9a4a22'), hx('#b8904e')];
  const NL_SETS = [['star', 'moon'], ['star'], ['moon', 'cloud'], ['heart', 'star'], ['planet', 'star']];

  add({
    name: 'Night Light', countTraits: ["Light","Glow","Rare Find"], seed: 0, sizes: [50], fps: 12,
    interactive: 'Tap ceiling to stamp glowing dream shapes; tap the night light to swap projections; hold & drag to sweep the projector beam.',
    recipe: 'A glowing bedtime night light throwing turning stars, moons, and dream shapes across the ceiling while a child sleeps beside their plush friend or cat under a breathing quilt. Rooms vary from drawn curtains and starry or rainy windows to bookshelves and attic skylights. Tap to stamp dreams or cycle the stencil; hold and drag to steer the projector glow.',
    make(R, U, g) {
      const { n, d } = g;
      const leg = legOf(g, 'Night Light', ['Planetarium Dome', 'Bullion Beacon', 'Neon Penthouse']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');

      // Always draw standard parameters cleanly from R (so R never shifts on leg!)
      const seed = R.int(1, 99999);
      const kindK = chooseU(g, mixU(seed, 11), 'Moon', [['Moon', 35], ['Star', 25], ['Moon & Star', 18], ['Rocket', 14], ['Lantern', 8]]);
      const backdropK = chooseU(g, mixU(seed, 17), 'Curtains', [['Curtains', 34], ['Starry Window', 24], ['Rainy Window', 20], ['Bookshelf', 14], ['Attic Skylight', 8]]);
      const compK = chooseU(g, mixU(seed, 29), 'Teddy', [['Teddy', 38], ['Bunny', 26], ['Sleeping Cat', 20], ['Plush Dino', 11], ['Owl Plush', 5]]);
      const glowK = chooseU(g, mixU(seed, 23), 'Amber', [['Amber', 35], ['Moonlight', 24], ['Rose', 20], ['Peach', 13], ['Aurora', 8]]);
      const wallK = choose(g, R, 'Navy', [['Navy', 34], ['Plum', 22], ['Teal', 20], ['Slate', 14], ['Pine', 10]]);
      const quiltK = choose(g, R, 'Patchwork', [['Patchwork', 30], ['Stripes', 22], ['Checks', 20], ['Stars', 16], ['Clouds', 12]]);
      const tedTone = choose(g, R, '#8a5430', [['#8a5430', 35], ['#c08a40', 25], ['#8a8a96', 20], ['#d8c4a0', 20]]);
      const flip = g.home ? false : R.bool(0.45);
      const hair = g.home ? NL_HAIR[0] : R.pick(NL_HAIR);
      const skinHex = g.home ? '#c8906c' : R.pick(['#c8906c', '#e0b090', '#a66e4c', '#8c563a']);
      const curHex = g.home ? '#7a5a8a' : R.pick(['#7a5a8a', '#5a7a9a', '#9a6050', '#6a8a6a', '#a08a5a']);
      const NLx = (g.home ? 37 : R.int(34, 39)) + 0.5;
      const NLy = (kindK === 'Lantern' ? 13.5 : kindK === 'Rocket' ? 20.5 : (g.home ? 16.5 : R.int(15, 17) + 0.5));
      const NLr = g.home ? 5.2 : R.range(4.8, 5.6);
      const yoff = g.home ? 0 : R.int(-1, 1);
      let setI = g.home ? 0 : R.int(0, NL_SETS.length - 1);
      const wx0 = g.home ? 8 : R.int(7, 10);
      const count = g.home ? 9 : R.int(7, 11);
      const spin = (g.home ? 1 : R.sign()) * 0.075;
      const baseShapes = [];
      for (let k = 0; k < count; k++) {
        baseShapes.push({ r: 7 + k * 21 / count + R.range(-1, 1), a: k * 2.4 + R.range(-0.3, 0.3), s: R.range(2.9, 4.1), rot: R.range(0, TAU), rs: R.range(0.1, 0.25) * R.sign(), j: k });
      }
      const bedStyle = choose(g, R, 0, [[0, 50], [1, 30], [2, 20]]); // 0 wood, 1 brass bars, 2 tall posts

      // Map pointer coords respecting mirror flip
      const mapX = ux => (flip ? (1 - ux) * n : ux * n);

      // ===================== LEGENDARY 1: PLANETARIUM DOME =====================
      if (leg && leg.id === 0) {
        const LR = leg.R;
        const nebK = wpick(LR, [['Cobalt Gold', 40], ['Violet Rose', 35], ['Teal Amber', 25]]);
        const constK = wpick(LR, [['Orion Arc', 38], ['Ringed Saturn', 34], ['Comet Shower', 28]]);
        const orrK = wpick(LR, [['Brass Rings', 55], ['Crystal Orb', 45]]);
        T(g, 'Nebula', nebK); T(g, 'Sky Map', constK); T(g, 'Orrery', orrK); T(g, 'Companion', compK);

        const NEB = {
          'Cobalt Gold': { sky: pal('#070b1e #0d1534 #16224e #223268 #344680'), glow: pal('#6e4014 #c88628 #ffbe52 #ffe298 #fff9e0'), neb: hx('#3c5ea8'), acc: hx('#ffca64') },
          'Violet Rose': { sky: pal('#100820 #1c1036 #2c1a50 #40266a #583684'), glow: pal('#7a2a4c #c85c80 #ff9ab8 #ffd0df #fff4f8'), neb: hx('#783a94'), acc: hx('#ffb4c8') },
          'Teal Amber': { sky: pal('#06121a #0b202c #123242 #1c4658 #2a5e70'), glow: pal('#7c4218 #cc8230 #ffba5c #ffdfa0 #fff8e2'), neb: hx('#2a7684'), acc: hx('#ffd478') },
        }[nebK];
        const amb = NEB.sky[0], GL = NEB.glow, LC = GL[2];
        const bg = new Uint32Array(n * n), g0 = { n, d: bg }, domeM = new Uint8Array(n * n);
        const BY = 38;
        const ox = 36.5, oy = 18.5;

        // Vaulted planetarium dome sky + nebula swirl + brass arch ribs
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          const dx = (x + 0.5 - 24) / 26, dy = (y + 0.5 - 32) / 34;
          const r = Math.hypot(dx, dy);
          let c = y < 34 ? NEB.sky[clamp(Math.floor((1 - y / 34) * 2.5) + (r < 0.72 ? 1 : 0), 0, 3)] : mix(NEB.sky[1], hx('#1a1426'), 0.45);
          // Nebula band sweeping diagonally across the dome
          if (y < 34) {
            const band = Math.exp(-((y - 14 + (x - 25) * 0.32 + Math.sin(x * 0.14) * 3) ** 2) / 36);
            if (band > 0.35) c = mix(c, NEB.neb, (band - 0.35) * 0.65);
            // Dome radial ribs
            const ang = Math.atan2(y - 34, x - 25);
            if (Math.abs(Math.sin(ang * 5)) < 0.045 && y < 31) c = mix(c, NEB.sky[4], 0.35);
            domeM[y * n + x] = 1;
          }
          // Stepped glow from the brass orrery projector
          const od = Math.hypot(x + 0.5 - ox, y + 0.5 - oy);
          if (od < 16 && y < 36) {
            const q = Math.ceil(clamp(1 - od / 16, 0, 1) * 4) / 4;
            c = mix(c, LC, q * 0.36);
          }
          // Floor trim & star-dome sill
          if (y === 34) c = mix(NEB.sky[4], GL[1], 0.45);
          if (y === 35) c = NEB.sky[0];
          bg[y * n + x] = c;
        }
        // Static faint dome background stars
        for (let i = 0; i < 42; i++) {
          const sx = Math.floor(LR() * 48) + 1, sy = Math.floor(LR() * 29) + 1;
          if (Math.hypot(sx - ox, sy - oy) > 7) bg[sy * n + sx] = mix(bg[sy * n + sx], GL[3], 0.55);
        }
        // Brass pedestal stand for the orrery
        const BR = pal('#3a2610 #6e4a1c #b07c32 #e2b458 #fff0b4');
        for (let y = 24; y < 35; y++) { bg[y * n + 36] = BR[2]; bg[y * n + 37] = BR[1]; domeM[y * n + 36] = domeM[y * n + 37] = 0; }
        for (let x = 32; x <= 41; x++) { bg[29 * n + x] = BR[3]; bg[30 * n + x] = BR[1]; domeM[29 * n + x] = domeM[30 * n + x] = 0; }
        // Observatory brass bed frame + celestial quilt + sleeper
        const lit = (c, x, y, k = 1) => mix(mix(c, amb, 0.22), LC, Math.ceil(clamp(1 - Math.hypot(x - ox, y - oy) / 26, 0, 1) * 4) / 4 * 0.34 * k);
        for (let y = BY - 11; y < n; y++) { put(g0, 2, y, lit(BR[3], 2, y)); put(g0, 3, y, lit(BR[1], 3, y)); }
        for (let y = BY - 5; y < n - 1; y++) { put(g0, 44, y, lit(BR[3], 44, y, 1.4)); put(g0, 45, y, lit(BR[1], 45, y)); }
        put(g0, 2, BY - 12, BR[4]); put(g0, 44, BY - 6, BR[4]);
        for (let y = BY + 2; y < BY + 5; y++) for (let x = 4; x < 44; x++) bg[y * n + x] = lit(y === BY + 2 ? BR[3] : BR[1], x, y);
        // Pillow & sleeping child
        const PL = K.tones(hx('#d8e0f4')).map(c => mix(c, amb, 0.25));
        K.ell(g0, 11, BY - 2.2, 6.5, 2.8, (x, y, nx, ny) => lit(ny < -0.3 ? PL[3] : PL[2], x, y));
        const SK = K.tones(hx(skinHex)).map(c => mix(c, amb, 0.16)), HR = K.tones(hair).map(c => mix(c, amb, 0.24));
        const HL = K.layer(n);
        K.ell(HL, 14.5, BY - 4.2, 4.6, 4.2, (x, y, nx, ny) => (ny < -0.25 + nx * 0.2 || nx < -0.7) ? lit(HR[2], x, y, 1.3) : lit(nx > 0.4 ? SK[3] : SK[2], x, y, 1.3));
        K.commit(g0, HL, mix(SK[0], amb, 0.4));
        const ec = hx('#1a101c');
        for (const ex of [12, 16]) { put(g0, ex, BY - 4, ec); put(g0, ex + 1, BY - 3, ec); put(g0, ex + 2, BY - 4, ec); }
        // Teddy keeping watch
        const TD = K.tones(hx(tedTone)).map(c => mix(c, amb, 0.28));
        K.ell(HL, 7.2, BY - 5.5, 2.5, 2.6, (x, y, nx) => lit(nx > 0.3 ? TD[3] : TD[2], x, y, 1.4));
        K.ell(HL, 7.2, BY - 9, 2.3, 2.1, (x, y, nx) => lit(nx > 0.3 ? TD[3] : TD[2], x, y, 1.4));
        K.ell(HL, 5.2, BY - 10.8, 1.1, 1.1, (x, y) => lit(TD[2], x, y)); K.ell(HL, 9.2, BY - 10.8, 1.1, 1.1, (x, y) => lit(TD[2], x, y));
        K.commit(g0, HL, mix(TD[0], amb, 0.35));
        put(g0, 6, BY - 9, ec); put(g0, 8, BY - 9, ec);
        // Star-map deep quilt
        const qTop = (x, br) => BY - 0.5 - Math.max((4.2 + br) * bump(x, 25, 8.5), 2.5 * bump(x, 35, 6), 3.6 * bump(x, 41, 2.6));
        const qBase = NEB.sky[2], qHi = NEB.sky[4];
        const qCol = (x, y, top) => {
          const isStar = ((x + 3) % 7 === 0 && (y + 1) % 5 === 0) || ((x + 6) % 9 === 0 && y % 6 === 0);
          return isStar ? GL[3] : lit(top ? qHi : qBase, x, y, 1.5);
        };
        for (let x = 13; x <= 43; x++) {
          const t0 = Math.round(qTop(x, 0));
          for (let y = t0; y <= BY + 3; y++) { bg[y * n + x] = qCol(x, y, y <= t0 + 1); domeM[y * n + x] = 0; }
        }
        const breathCells = [];
        for (let x = 13; x <= 43; x++) {
          const a = Math.round(qTop(x, 0)), b = Math.round(qTop(x, 1.3));
          for (let y = b; y < a; y++) breathCells.push(y * n + x, qCol(x, y, true));
        }

        // Precompute constellation nodes from LR
        const cNodes = [];
        for (let k = 0; k < 6; k++) cNodes.push([5 + k * 4.6 + LR.range(-1.2, 1.2), 5 + (k % 2 ? 7 : 2) + LR.range(-1.5, 1.5)]);
        const stamps = [];
        let pulseT = -9, aimX = 20, aimY = 12, tapCount = 0;

        return (t) => {
          for (const tp of g.input.taps()) {
            const tx = mapX(tp.x), ty = tp.y * n;
            tapCount++;
            if (Math.hypot(tx - ox, ty - oy) < 8) pulseT = t;
            else { stamps.push({ x: tx, y: ty, t0: t, kind: ['star', 'planet', 'moon'][tapCount % 3] }); if (stamps.length > 6) stamps.shift(); }
          }
          const dragging = g.input.down && g.input.inside;
          if (dragging) { aimX = mapX(g.input.x); aimY = g.input.y * n; }
          d.set(bg);

          // Animated sky map depending on constK
          const shiftX = dragging ? (aimX - 20) * 0.25 : Math.sin(t * 0.35) * 2.5;
          const shiftY = dragging ? (aimY - 12) * 0.2 : Math.cos(t * 0.28) * 1.2;
          if (constK === 'Orion Arc') {
            for (let k = 0; k < cNodes.length - 1; k++) {
              const x0 = cNodes[k][0] + shiftX, y0 = cNodes[k][1] + shiftY;
              const x1 = cNodes[k + 1][0] + shiftX, y1 = cNodes[k + 1][1] + shiftY;
              X.line(g, x0, y0, x1, y1, (x, y) => { if (y >= 0 && y < n && x >= 0 && x < n && domeM[y * n + x]) d[y * n + x] = mix(d[y * n + x], GL[2], 0.45); });
            }
            for (let k = 0; k < cNodes.length; k++) {
              const sx = Math.round(cNodes[k][0] + shiftX), sy = Math.round(cNodes[k][1] + shiftY);
              const tw = Math.sin(t * 2.4 + k * 1.7) > 0.1;
              if (sy >= 1 && sy < 32 && sx >= 1 && sx < n - 1 && domeM[sy * n + sx]) {
                d[sy * n + sx] = GL[4];
                if (tw) { put(g, sx - 1, sy, GL[2]); put(g, sx + 1, sy, GL[2]); put(g, sx, sy - 1, GL[2]); put(g, sx, sy + 1, GL[2]); }
              }
            }
          } else if (constK === 'Ringed Saturn') {
            const px = 16 + shiftX, py = 11 + shiftY;
            fillShape(g, 'planet', px, py, 8.2, 7.6, -0.22 + Math.sin(t * 0.4) * 0.08, (i, p) => (domeM[i] ? (p === 2 ? GL[3] : mix(d[i], GL[2], 0.72)) : 0));
            // Two little orbiting moons
            for (let m = 0; m < 2; m++) {
              const a = t * (0.7 + m * 0.5) + m * 3.1, mx = Math.round(px + Math.cos(a) * (10 + m * 3)), my = Math.round(py + Math.sin(a) * (3 + m));
              if (mx >= 0 && mx < n && my >= 0 && my < 32 && domeM[my * n + mx]) d[my * n + mx] = GL[4];
            }
          } else {
            // Comet Shower: 3 glowing diagonal meteors + turning stars
            for (let m = 0; m < 3; m++) {
              const ph = ((t * 0.38 + m * 0.34) % 1);
              const mx = 34 - ph * 32 + shiftX * 0.4, my = 2 + ph * 20 + m * 4 + shiftY * 0.3;
              for (let s = 0; s < 7; s++) {
                const tx = Math.round(mx + s * 1.1), ty = Math.round(my - s * 0.65);
                if (tx >= 0 && tx < n && ty >= 0 && ty < 32 && domeM[ty * n + tx]) d[ty * n + tx] = s === 0 ? GL[4] : mix(d[ty * n + tx], GL[3], (7 - s) / 8);
              }
            }
          }
          // Orbiting tiny stars around the dome
          for (let k = 0; k < 5; k++) {
            const a = t * 0.25 + k * TAU / 5, sx = 19 + Math.cos(a) * 14 + shiftX * 0.5, sy = 14 + Math.sin(a) * 8 + shiftY * 0.5;
            fillShape(g, k % 2 ? 'star' : 'moon', sx, sy, 2.7, 2.7, t * 0.3 + k, i => (domeM[i] ? mix(d[i], GL[3], 0.55) : 0));
          }
          // Drag spotlight beam from orrery to pointer
          if (dragging) {
            X.line(g, ox, oy, aimX, aimY, (x, y) => {
              if (x >= 0 && x < n && y >= 0 && y < 34 && domeM[y * n + x]) d[y * n + x] = addPk(d[y * n + x], GL[2], 0.25);
            });
            fillShape(g, 'star', aimX, aimY, 3.6, 3.6, t * 1.6, i => (domeM[i] ? GL[4] : 0));
          }
          // User-tapped dream stamps
          for (const st of stamps) {
            const age = t - st.t0; if (age < 0 || age > 9) continue;
            const grow = clamp(age * 4, 0.3, 1), fade = clamp(1 - age / 9, 0, 1);
            fillShape(g, st.kind, st.x, st.y - age * 0.4, 3.8 * grow, 3.8 * grow, age * 0.6, i => (domeM[i] ? mix(d[i], GL[4], fade * 0.85) : 0));
          }
          // Breathing quilt
          if (Math.sin(t * 1.25) > 0.15) for (let k = 0; k < breathCells.length; k += 2) d[breathCells[k]] = breathCells[k + 1];
          // Orrery lamp core (Brass Rings vs Crystal Orb)
          const pulse = t - pulseT < 0.8 ? 1 + 0.25 * Math.sin((t - pulseT) * 10) : 1;
          if (orrK === 'Brass Rings') {
            const r1 = 5.4 * pulse;
            for (let a = 0; a < 28; a++) {
              const th = a * TAU / 28 + t * 0.9;
              const rx = Math.round(ox + Math.cos(th) * r1), ry = Math.round(oy + Math.sin(th) * r1 * 0.45);
              if (rx >= 0 && rx < n && ry >= 0 && ry < n) d[ry * n + rx] = BR[3];
              const rx2 = Math.round(ox + Math.cos(th) * r1 * 0.45), ry2 = Math.round(oy + Math.sin(th) * r1);
              if (rx2 >= 0 && rx2 < n && ry2 >= 0 && ry2 < n) d[ry2 * n + rx2] = BR[4];
            }
          } else {
            K.ell(g, ox, oy, 5.2 * pulse, 5.2 * pulse, (x, y, nx, ny) => {
              const rr = Math.hypot(nx, ny);
              return rr > 0.82 ? GL[2] : rr > 0.55 ? mix(GL[3], NEB.neb, 0.25) : GL[4];
            });
          }
          K.ell(g, ox, oy, 2.7 * pulse, 2.7 * pulse, (x, y, nx, ny) => (nx * nx + ny * ny < 0.35 ? GL[4] : GL[3]));
          if (flip) mirror(g);
        };
      }

      // ===================== LEGENDARY 2: BULLION BEACON =====================
      if (leg && leg.id === 1) {
        const LR = leg.R;
        const alloyK = wpick(LR, [['24K Sovereign', 36], ['Imperial Rose', 34], ['Electrum Gold', 30]]);
        const vaultK = wpick(LR, [['Ingot Stack', 36], ['Sunburst Coffer', 34], ['Mirror Pillars', 30]]);
        const beaconK = wpick(LR, [['Crown Crescent', 36], ['Solar Star', 34], ['Diamond Ingot', 30]]);
        T(g, 'Alloy', alloyK); T(g, 'Vault', vaultK); T(g, 'Beacon', beaconK); T(g, 'Companion', compK);

        const AU = {
          '24K Sovereign': pal('#160c05 #321b08 #683c0f #ae6e18 #e2a628 #ffd654 #fff2a8 #fffdf2'),
          'Imperial Rose': pal('#1a0a0c #3a1618 #742e2a #b6543c #e4845a #ffba86 #ffe4c8 #fff9f2'),
          'Electrum Gold': pal('#12101a #28222e #564834 #967c3c #d2b458 #f6dc84 #fff4be #fffff4'),
        }[alloyK];
        const bg = new Uint32Array(n * n), metalM = new Uint8Array(n * n), sheenLUT = new Float32Array(n * n);
        const g0 = { n, d: bg };
        const lx = 36.5, ly = 15.5, BY = 37;

        // Heavy mirror-polished 24k gold bullion vault backdrop + deep bronze shadows
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          const i = y * n + x;
          const dx = x + 0.5 - lx, dy = y + 0.5 - ly, dist = Math.hypot(dx, dy);
          const diag = (x * 0.72 + y * 0.48);
          let lv = 2;
          if (y < BY - 1) {
            metalM[i] = 1;
            const sheen = Math.sin(diag * 0.22) * 0.5 + 0.5;
            sheenLUT[i] = diag;
            if (vaultK === 'Ingot Stack') {
              const row = Math.floor(y / 7), ry = y % 7;
              const rx = (x + (row & 1) * 6) % 12;
              const seam = ry === 0 || rx === 0;
              const hiEdge = ry === 1 || rx === 1;
              const loEdge = ry === 6 || rx === 11;
              lv = seam ? 0 : hiEdge ? 4 : loEdge ? 1 : (sheen > 0.65 ? 3 : 2);
            } else if (vaultK === 'Sunburst Coffer') {
              const ang = Math.atan2(dy, dx);
              const flute = Math.sin(ang * 14);
              const ring = Math.abs((dist % 9) - 0.5) < 0.7;
              lv = ring ? 0 : flute > 0.72 ? 4 : flute > 0.15 ? 3 : flute > -0.45 ? 2 : 1;
            } else {
              // Mirror Pillars: tall fluted solid-gold vault columns with deep bronze grooves
              const col = x % 8;
              lv = col === 0 ? 0 : col === 1 ? 1 : col === 2 ? 3 : col === 3 ? 4 : col === 4 ? 3 : col === 5 ? 2 : 1;
              if (y === 4 || y === 34) lv = 4;
              if (y === 5 || y === 35) lv = 0;
            }
            const glowBoost = dist < 15 ? Math.floor((1 - dist / 15) * 2.5) : 0;
            lv = clamp(lv + glowBoost, 0, 5);
            if (x === 0 || x === n - 1 || y === 0) lv = 0;
            if (x === 1 || x === n - 2 || y === 1) lv = 4;
            bg[i] = AU[lv];
          } else {
            // Mirror-polished deep bronze-gold vault floor
            const fl = y === BY - 1 ? 5 : y === BY ? 0 : ((x + y) % 10 < 2 ? 2 : 1);
            bg[i] = AU[fl];
          }
        }
        // Sculpted solid-gold bullion wall sconce & bracket beneath the beacon
        for (let x = 31; x <= 42; x++) { bg[22 * n + x] = AU[6]; bg[23 * n + x] = AU[4]; bg[24 * n + x] = AU[1]; metalM[22 * n + x] = metalM[23 * n + x] = metalM[24 * n + x] = 0; }
        for (let y = 24; y <= 28; y++) { bg[y * n + 33] = AU[3]; bg[y * n + 34] = AU[1]; bg[y * n + 39] = AU[3]; bg[y * n + 40] = AU[1]; }

        // Solid 24k bullion bed frame with thick beveled posts & blazing finials
        for (let y = BY - 13; y < n; y++) {
          bg[y * n + 2] = AU[1]; bg[y * n + 3] = AU[5]; bg[y * n + 4] = AU[3]; bg[y * n + 5] = AU[0];
          metalM[y * n + 2] = metalM[y * n + 3] = metalM[y * n + 4] = metalM[y * n + 5] = 0;
        }
        for (let y = BY - 6; y < n - 1; y++) {
          bg[y * n + 44] = AU[6]; bg[y * n + 45] = AU[4]; bg[y * n + 46] = AU[1];
          metalM[y * n + 44] = metalM[y * n + 45] = metalM[y * n + 46] = 0;
        }
        bg[(BY - 14) * n + 3] = AU[7]; bg[(BY - 7) * n + 44] = AU[7];
        for (let y = BY + 2; y < BY + 6; y++) for (let x = 5; x < 44; x++) {
          const seam = x % 9 === 0;
          bg[y * n + x] = seam ? AU[0] : (y === BY + 2 ? AU[6] : y === BY + 3 ? AU[4] : y === BY + 4 ? AU[2] : AU[1]);
        }

        // Sculpted mirror-gold pillow, sleeping child & solid bullion teddy
        K.ell(g0, 11.5, BY - 2.3, 6.5, 2.7, (x, y, nx, ny) => (ny < -0.35 ? AU[6] : ny > 0.45 ? AU[2] : AU[4]));
        const HL = K.layer(n);
        K.ell(HL, 15.5, BY - 4.3, 4.7, 4.2, (x, y, nx, ny) => {
          if (ny < -0.25 + nx * 0.2 || nx < -0.68) return nx > 0.1 ? AU[4] : AU[2];
          return nx > 0.35 ? AU[6] : nx > -0.1 ? AU[5] : AU[3];
        });
        K.commit(g0, HL, AU[0]);
        for (const ex of [13, 17]) { put(g0, ex, BY - 4, AU[0]); put(g0, ex + 1, BY - 3, AU[0]); put(g0, ex + 2, BY - 4, AU[0]); }
        // Solid 24k gold guardian teddy
        K.ell(HL, 7.6, BY - 5.6, 2.6, 2.8, (x, y, nx) => (nx > 0.3 ? AU[6] : nx > -0.2 ? AU[4] : AU[2]));
        K.ell(HL, 7.6, BY - 9.2, 2.3, 2.1, (x, y, nx) => (nx > 0.3 ? AU[6] : nx > -0.2 ? AU[4] : AU[2]));
        K.ell(HL, 5.6, BY - 11.0, 1.1, 1.1, () => AU[4]); K.ell(HL, 9.6, BY - 11.0, 1.1, 1.1, () => AU[5]);
        K.commit(g0, HL, AU[0]);
        put(g0, 6, BY - 9, AU[0]); put(g0, 8, BY - 9, AU[0]); put(g0, 9, BY - 10, AU[7]);

        // Heavy molten-gold draped quilt with specular breathing crest
        const qTop = (x, br) => BY - 0.5 - Math.max((4.5 + br) * bump(x, 26, 8.8), 2.7 * bump(x, 36, 6), 3.7 * bump(x, 41, 2.6));
        const qCol = (x, y, t0) => {
          const dy = y - t0;
          if (dy <= 0) return AU[7];
          if (dy === 1) return AU[5];
          const fold = Math.sin(x * 0.45 + y * 0.3);
          return fold > 0.45 ? AU[4] : fold > -0.35 ? AU[3] : AU[1];
        };
        for (let x = 13; x <= 43; x++) {
          const t0 = Math.round(qTop(x, 0));
          for (let y = t0; y <= BY + 3; y++) { bg[y * n + x] = qCol(x, y, t0); metalM[y * n + x] = 0; }
        }
        const breathCells = [];
        for (let x = 13; x <= 43; x++) {
          const a = Math.round(qTop(x, 0)), b = Math.round(qTop(x, 1.4));
          for (let y = b; y < a; y++) breathCells.push(y * n + x, y === b ? AU[7] : AU[5]);
        }
        for (let y = BY - 14; y < n; y++) for (let x = 0; x < 21; x++) metalM[y * n + x] = 0;

        // Sharp 4-point star glint helper
        const glint4 = (gx, gy, r, core, arm) => {
          const ix = Math.round(gx), iy = Math.round(gy);
          if (ix >= 0 && ix < n && iy >= 0 && iy < n) d[iy * n + ix] = core;
          for (let s = 1; s <= r; s++) {
            const c = s === 1 ? core : arm;
            if (ix - s >= 0 && iy >= 0 && iy < n) d[iy * n + ix - s] = c;
            if (ix + s < n && iy >= 0 && iy < n) d[iy * n + ix + s] = c;
            if (iy - s >= 0 && ix >= 0 && ix < n) d[(iy - s) * n + ix] = c;
            if (iy + s < n && ix >= 0 && ix < n) d[(iy + s) * n + ix] = c;
          }
        };

        const glints = [];
        for (let k = 0; k < 6; k++) glints.push([5 + Math.floor(LR() * 38), 4 + Math.floor(LR() * 25), LR.range(0, TAU)]);
        const bursts = [];
        let aimX = lx, aimY = ly, flashT = -9, patIdx = 0;

        return (t) => {
          for (const tp of g.input.taps()) {
            const tx = mapX(tp.x), ty = tp.y * n;
            if (Math.hypot(tx - lx, ty - ly) < 8) { flashT = t; patIdx = (patIdx + 1) % 3; }
            bursts.push({ x: tx, y: ty, t0: t });
            if (bursts.length > 5) bursts.shift();
          }
          const dragging = g.input.down && g.input.inside;
          if (dragging) { aimX = mapX(g.input.x); aimY = g.input.y * n; }
          d.set(bg);

          // Mirror-polished diagonal specular band gliding across bullion vault
          const sweep = ((t * 14) % 92) - 14;
          const flBoost = t - flashT < 0.45 ? (1 - (t - flashT) / 0.45) * 0.45 : 0;
          for (let y = 1; y < BY - 1; y++) for (let x = 1; x < n - 1; x++) {
            const i = y * n + x;
            if (!metalM[i]) continue;
            const band = bump(sheenLUT[i], sweep, 7.5) * 0.55 + flBoost;
            if (band > 0.08) d[i] = addPk(d[i], AU[6], band * 0.6);
          }

          // Projected rotating 24k gold light shapes on vault ceiling
          const pKinds = [['star', 'moon'], ['star', 'star'], ['moon', 'star']][patIdx];
          for (let k = 0; k < 4; k++) {
            const a = t * 0.28 + k * TAU / 4;
            const px = 17 + Math.cos(a) * 10.5, py = 12 + Math.sin(a) * 6.5;
            fillShape(g, pKinds[k % 2], px, py, 3.3, 3.3, a * 0.8, i => (metalM[i] ? addPk(d[i], AU[6], 0.48) : 0));
          }

          // Drag specular beam & blinding hotspot
          if (dragging) {
            X.line(g, lx, ly, aimX, aimY, (x, y) => {
              if (x >= 1 && x < n - 1 && y >= 1 && y < BY - 1 && metalM[y * n + x]) d[y * n + x] = addPk(d[y * n + x], AU[7], 0.35);
            });
            for (let y = Math.max(1, Math.floor(aimY - 6)); y <= Math.min(BY - 2, Math.ceil(aimY + 6)); y++) {
              for (let x = Math.max(1, Math.floor(aimX - 6)); x <= Math.min(n - 2, Math.ceil(aimX + 6)); x++) {
                const dd = Math.hypot(x - aimX, y - aimY);
                if (dd < 6 && metalM[y * n + x]) d[y * n + x] = addPk(d[y * n + x], AU[7], (1 - dd / 6) * 0.5);
              }
            }
            glint4(aimX, aimY, 4, AU[7], AU[5]);
          }

          // Tap bullion shockwave + blazing 4-point glint
          for (const b of bursts) {
            const age = t - b.t0; if (age < 0 || age > 1.5) continue;
            const rad = age * 14, fade = 1 - age / 1.5;
            for (let k = 0; k < 16; k++) {
              const a = k * TAU / 16 + age;
              const rx = Math.round(b.x + Math.cos(a) * rad), ry = Math.round(b.y + Math.sin(a) * rad);
              if (rx > 0 && rx < n - 1 && ry > 0 && ry < BY - 1) d[ry * n + rx] = addPk(d[ry * n + rx], AU[7], fade * 0.85);
            }
            if (age < 0.7) glint4(b.x, b.y, Math.max(2, Math.round(5 * (1 - age))), AU[7], AU[5]);
          }

          // Breathing molten-gold quilt crest
          if (Math.sin(t * 1.25) > 0.15) for (let k = 0; k < breathCells.length; k += 2) d[breathCells[k]] = breathCells[k + 1];

          // Faceted 24k Solid Gold Bullion Beacon Sculpture
          const pulse = t - flashT < 0.35 ? 1.12 : 1 + Math.sin(t * 2.4) * 0.03;
          const L2 = K.layer(n);
          if (beaconK === 'Diamond Ingot') {
            for (let y = Math.floor(ly - 6); y <= Math.ceil(ly + 6); y++) for (let x = Math.floor(lx - 6); x <= Math.ceil(lx + 6); x++) {
              const u = (x + 0.5 - lx) / (5.6 * pulse), v = (y + 0.5 - ly) / (6.4 * pulse);
              const md = Math.abs(u) + Math.abs(v);
              if (md <= 1) {
                L2.d[y * n + x] = md < 0.36 ? AU[7] : (u < 0 && v < 0) ? AU[6] : (u + v < 0.25) ? AU[5] : AU[3];
              }
            }
          } else {
            const mk = beaconK === 'Solar Star' ? 'star' : 'moon';
            fillShape(L2, mk, lx, ly, 5.9 * pulse, 5.9 * pulse, mk === 'moon' ? -0.32 : t * 0.14, (i, p, u, v) => {
              if (inShape(mk, u * 1.65, v * 1.65)) return AU[7];
              return (u + v < -0.1) ? AU[6] : (u + v < 0.35) ? AU[5] : AU[3];
            });
          }
          commitBox(g, L2, AU[2], lx - 8, ly - 8, lx + 8, ly + 8);

          // Razor-sharp 4-point star glints pulsing on beacon, finials & vault
          const gsz = Math.sin(t * 3.8) > 0.2 ? 4 : 3;
          glint4(lx - 2, ly - 2.5, gsz, AU[7], AU[5]);
          if (Math.sin(t * 2.9 + 1.1) > 0.3) glint4(3, BY - 14, 2, AU[7], AU[5]);
          if (Math.sin(t * 2.5 + 2.4) > 0.25) glint4(44, BY - 7, 2, AU[7], AU[5]);
          for (let k = 0; k < glints.length; k++) {
            const [gx, gy, ph] = glints[k];
            const tw = Math.sin(t * 3.2 + ph);
            if (tw > 0.55) glint4(gx, gy, tw > 0.85 ? 3 : 2, AU[7], AU[5]);
          }
          if (flip) mirror(g);
        };
      }

      // ===================== LEGENDARY 3: NEON PENTHOUSE =====================
      if (leg && leg.id === 2) {
        const LR = leg.R;
        const distK = wpick(LR, [['Neo-Shibuya', 36], ['Solaris Core', 34], ['Crimson Sector', 30]]);
        const skyK = wpick(LR, [['Twin Arcologies', 36], ['Skybridge Spires', 34], ['Orbital Needle', 30]]);
        const wxK = wpick(LR, [['Neon Downpour', 36], ['Hover Rush', 34], ['Searchlight Mist', 30]]);
        T(g, 'District', distK); T(g, 'Skyline', skyK); T(g, 'Weather', wxK); T(g, 'Light', kindK);

        const CY = {
          'Neo-Shibuya': {
            sky: pal('#070a1c #0e1230 #181a46 #26205a #362870'),
            bld: pal('#060816 #0b0f24 #141a38 #20284c'),
            n1: pal('#145878 #22b4d8 #52ecff #c8fbff'),
            n2: pal('#681448 #cc2882 #ff5cb4 #ffd4ee'),
            win: hx('#ffd87a'),
          },
          'Solaris Core': {
            sky: pal('#06101a #0b1c2c #122a40 #1c3a54 #2a4d6a'),
            bld: pal('#050c14 #0a1622 #122434 #1c3448'),
            n1: pal('#783a0e #d8781e #ffba48 #fff2be'),
            n2: pal('#125c72 #22b2cc #58ecff #d0fcff'),
            win: hx('#ffe29c'),
          },
          'Crimson Sector': {
            sky: pal('#100718 #1c0e2a #2c1440 #3e1c56 #54266e'),
            bld: pal('#0a0612 #140c20 #201432 #301e46'),
            n1: pal('#72122c #d82452 #ff567e #ffd2de'),
            n2: pal('#1c4878 #3c94d8 #78d2ff #dcf4ff'),
            win: hx('#ffca78'),
          },
        }[distK];
        const bg = new Uint32Array(n * n), glassM = new Uint8Array(n * n), skyOpenM = new Uint8Array(n * n);
        const g0 = { n, d: bg };
        const BY = 37, lx = 38.5, ly = 18.5;

        // Panoramic cyber-penthouse window with layered rain-slick megastructures
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          const i = y * n + x;
          if (y < 33 && x >= 2 && x <= 47 && y >= 2) {
            const sk = clamp(Math.floor((y / 32) * 4.5), 0, 4);
            bg[i] = CY.sky[sk];
            glassM[i] = 1;
            skyOpenM[i] = 1;
          } else if (y === 33 || y === 34) {
            // Rain-slicked glossy penthouse windowsill catching neon reflections
            bg[i] = y === 33 ? mix(CY.bld[3], CY.n1[2], 0.35) : CY.bld[1];
          } else {
            bg[i] = y < 33 ? CY.bld[1] : (y === 45 ? CY.bld[2] : CY.bld[0]);
          }
        }
        // Helper to paint a cyber megastructure tower with neon strips & window lights
        const tower = (x0, w, topY, depth, neonR, spire) => {
          const bc = CY.bld[depth];
          for (let y = Math.max(2, topY); y < 33; y++) for (let x = Math.max(2, x0); x < Math.min(48, x0 + w); x++) {
            const i = y * n + x;
            let c = bc;
            if (x === x0) c = mix(bc, neonR[1], 0.45);
            else if (x === x0 + w - 1) c = mix(bc, CY.n2[1], 0.3);
            else if ((y - topY) > 1 && (y % 3 === 0) && ((x - x0) % 2 === 1)) {
              const h = K.hash(x, y, seed + depth * 17);
              if (h > 0.62) c = h > 0.86 ? neonR[2] : CY.win;
            }
            bg[i] = c; skyOpenM[i] = 0;
          }
          // Glowing neon rooftop sign / trim
          for (let x = Math.max(2, x0 + 1); x < Math.min(47, x0 + w - 1); x++) bg[Math.max(2, topY) * n + x] = neonR[2];
          if (spire && topY > 4) {
            const sx = clamp(x0 + (w >> 1), 3, 46);
            for (let y = Math.max(2, topY - 4); y < topY; y++) { bg[y * n + sx] = CY.bld[3]; skyOpenM[y * n + sx] = 0; }
            bg[Math.max(2, topY - 4) * n + sx] = CY.n2[3];
          }
        };

        // Far skyline layer
        tower(3, 7, 13, 2, CY.n2, false);
        tower(13, 8, 10, 2, CY.n1, true);
        tower(27, 9, 12, 2, CY.n2, false);
        tower(39, 8, 11, 2, CY.n1, true);

        // Hero skyline architecture per skyK
        if (skyK === 'Twin Arcologies') {
          tower(5, 11, 7, 1, CY.n1, true);
          tower(30, 12, 6, 1, CY.n2, true);
          // Glowing holographic billboard on left arcology
          for (let y = 13; y <= 17; y++) for (let x = 8; x <= 13; x++) bg[y * n + x] = (y === 13 || y === 17) ? CY.n2[3] : CY.n2[1];
          bg[15 * n + 10] = CY.n2[3]; bg[15 * n + 11] = CY.n2[3];
        } else if (skyK === 'Skybridge Spires') {
          tower(4, 9, 6, 1, CY.n1, true);
          tower(19, 10, 8, 1, CY.n2, true);
          tower(35, 10, 5, 1, CY.n1, true);
          // Glowing elevated transit skybridges linking towers
          for (let x = 12; x <= 35; x++) {
            bg[17 * n + x] = CY.bld[0]; bg[18 * n + x] = (x % 3 === 0) ? CY.n1[3] : CY.n1[1];
            bg[24 * n + x] = CY.bld[0]; bg[25 * n + x] = (x % 4 === 0) ? CY.n2[3] : CY.n2[1];
          }
        } else {
          // Orbital Needle: colossal stepped pyramid spire dominating center skyline
          tower(17, 14, 15, 1, CY.n1, false);
          tower(20, 8, 9, 1, CY.n2, false);
          tower(22, 4, 4, 1, CY.n1, true);
          for (let y = 5; y < 33; y++) bg[y * n + 24] = y % 2 ? CY.n1[3] : CY.n1[2];
          tower(4, 8, 16, 1, CY.n2, true);
          tower(37, 9, 14, 1, CY.n1, true);
        }

        // Sleek penthouse window vertical mullions & neon ceiling trim
        for (let x = 2; x <= 47; x++) { bg[1 * n + x] = CY.bld[2]; bg[2 * n + x] = mix(CY.bld[3], CY.n1[1], 0.35); }
        for (let y = 2; y < 33; y++) { bg[y * n + 1] = CY.bld[2]; bg[y * n + 48] = CY.bld[2]; }
        // Glossy rain-sheen neon reflections on the windowsill
        for (let x = 3; x < 47; x++) {
          const above = bg[31 * n + x];
          bg[33 * n + x] = mix(CY.bld[2], above, 0.52);
          bg[34 * n + x] = mix(CY.bld[1], above, 0.32);
        }

        // Anti-grav bedside holo-dock on right
        for (let x = 34; x <= 43; x++) { bg[25 * n + x] = CY.n1[2]; bg[26 * n + x] = CY.bld[2]; }
        for (let y = 27; y < 35; y++) { bg[y * n + 38] = CY.bld[3]; bg[y * n + 39] = CY.bld[1]; }

        // Sleek obsidian-titanium floating penthouse bed with neon LED strip
        for (let y = BY - 9; y < n - 2; y++) { bg[y * n + 2] = CY.bld[3]; bg[y * n + 3] = CY.bld[1]; }
        for (let y = BY - 4; y < n - 2; y++) { bg[y * n + 44] = CY.bld[3]; bg[y * n + 45] = CY.bld[1]; }
        for (let y = BY + 2; y <= BY + 4; y++) for (let x = 4; x < 44; x++) {
          bg[y * n + x] = y === BY + 4 ? CY.n1[2] : (y === BY + 2 ? CY.bld[3] : CY.bld[1]);
        }
        // Floor underglow reflection from the bed's neon LED strip
        for (let y = BY + 5; y < n; y++) for (let x = 5; x < 43; x++) {
          bg[y * n + x] = mix(CY.bld[0], CY.n1[1], clamp(1 - (y - BY - 4) * 0.24, 0.1, 0.55));
        }

        // Pillow, sleeping child & cyber-companion
        const SK = K.tones(hx(skinHex)).map(c => mix(c, CY.sky[0], 0.14));
        const HR = K.tones(hair).map(c => mix(c, CY.sky[0], 0.25));
        K.ell(g0, 11.5, BY - 2.3, 6.5, 2.7, (x, y, nx, ny) => (ny < -0.35 ? mix(hx('#d8e6f8'), CY.n1[2], 0.3) : mix(hx('#8ca0bc'), CY.sky[1], 0.35)));
        const HL = K.layer(n);
        K.ell(HL, 15.5, BY - 4.3, 4.6, 4.1, (x, y, nx, ny) => {
          if (ny < -0.25 + nx * 0.2 || nx < -0.68) return nx > 0.35 ? mix(HR[3], CY.n1[2], 0.25) : HR[2];
          return nx > 0.65 ? mix(SK[3], CY.n1[3], 0.24) : nx > 0.25 ? SK[3] : SK[2];
        });
        K.commit(g0, HL, CY.bld[0]);
        for (const ex of [13, 17]) { put(g0, ex, BY - 4, CY.bld[0]); put(g0, ex + 1, BY - 3, CY.bld[0]); put(g0, ex + 2, BY - 4, CY.bld[0]); }
        // Cyber-plush guardian with glowing neon eyes
        K.ell(HL, 7.4, BY - 5.6, 2.5, 2.7, (x, y, nx) => (nx > 0.35 ? mix(CY.bld[3], CY.n2[2], 0.45) : CY.bld[2]));
        K.ell(HL, 7.4, BY - 9.0, 2.2, 2.0, (x, y, nx) => (nx > 0.35 ? mix(CY.bld[3], CY.n2[2], 0.45) : CY.bld[2]));
        K.ell(HL, 5.6, BY - 10.7, 1.0, 1.0, () => CY.bld[3]); K.ell(HL, 9.2, BY - 10.7, 1.0, 1.0, () => CY.bld[3]);
        K.commit(g0, HL, CY.bld[0]);
        put(g0, 6, BY - 9, CY.n1[3]); put(g0, 8, BY - 9, CY.n1[3]);

        // Sleek neon-piped cyber quilt with breathing crest
        const qTop = (x, br) => BY - 0.5 - Math.max((4.4 + br) * bump(x, 26, 8.6), 2.7 * bump(x, 36, 5.8), 3.5 * bump(x, 41, 2.5));
        const qCol = (x, y, t0) => {
          if (y === t0) return CY.n1[3];
          if (y === t0 + 1) return mix(CY.bld[3], CY.n1[2], 0.55);
          const seam = ((x + y) % 7 === 0);
          return seam ? mix(CY.bld[2], CY.n2[1], 0.45) : CY.bld[2];
        };
        for (let x = 13; x <= 43; x++) {
          const t0 = Math.round(qTop(x, 0));
          for (let y = t0; y <= BY + 3; y++) bg[y * n + x] = qCol(x, y, t0);
        }
        const breathCells = [];
        for (let x = 13; x <= 43; x++) {
          const a = Math.round(qTop(x, 0)), b = Math.round(qTop(x, 1.4));
          for (let y = b; y < a; y++) breathCells.push(y * n + x, y === b ? CY.n1[3] : mix(CY.bld[3], CY.n1[2], 0.5));
        }

        // Precomputed aerial hover-traffic lanes & rain drops
        const traffic = [];
        const tCount = wxK === 'Hover Rush' ? 10 : 6;
        for (let k = 0; k < tCount; k++) {
          traffic.push({
            y: 7 + Math.floor((k / tCount) * 23),
            sp: (k % 2 ? 1 : -1) * LR.range(10, 22),
            ph: LR.range(0, 48),
            len: 3 + (k % 3),
            col: k % 3 === 0 ? CY.n1 : k % 3 === 1 ? CY.n2 : pal('#8a5210 #e29c2a #ffe074 #fff8d4'),
          });
        }
        const rain = [];
        const rCount = wxK === 'Neon Downpour' ? 28 : 14;
        for (let k = 0; k < rCount; k++) rain.push([3 + Math.floor(LR() * 44), Math.floor(LR() * 30), LR.range(16, 28)]);
        const glyphs = [];
        let aimX = 22, aimY = 14, modeIdx = 0, pulseT = -9;

        return (t) => {
          for (const tp of g.input.taps()) {
            const tx = mapX(tp.x), ty = tp.y * n;
            if (Math.hypot(tx - lx, ty - ly) < 8) { modeIdx = (modeIdx + 1) % 3; pulseT = t; }
            else { glyphs.push({ x: tx, y: ty, t0: t, kind: ['star', 'moon', 'planet'][glyphs.length % 3] }); if (glyphs.length > 6) glyphs.shift(); }
          }
          const dragging = g.input.down && g.input.inside;
          if (dragging) { aimX = mapX(g.input.x); aimY = g.input.y * n; }
          d.set(bg);

          // Volumetric aerial searchlights sweeping behind towers (for Searchlight Mist or subtle ambiance)
          if (wxK === 'Searchlight Mist') {
            for (const [bx, dir, ph] of [[12, 1, 0], [34, -1, 1.8]]) {
              const ang = Math.sin(t * 0.7 + ph) * 0.45 * dir;
              for (let y = 3; y < 32; y++) {
                const cx = bx + (32 - y) * ang;
                for (let dx = -2; dx <= 2; dx++) {
                  const rx = Math.round(cx + dx);
                  if (rx >= 2 && rx <= 47 && skyOpenM[y * n + rx]) {
                    d[y * n + rx] = addPk(d[y * n + rx], CY.n1[2], (3 - Math.abs(dx)) * 0.1);
                  }
                }
              }
            }
          }

          // Zipping tiny hover-traffic trails across the cyber-metropolis skyline!
          for (const tr of traffic) {
            const raw = (tr.ph + t * tr.sp) % 48;
            const hx0 = 2 + ((raw + 48) % 48);
            const dir = Math.sign(tr.sp);
            for (let s = 0; s < tr.len; s++) {
              const rx = Math.round(hx0 - dir * s);
              if (rx >= 2 && rx <= 47 && glassM[tr.y * n + rx]) {
                d[tr.y * n + rx] = s === 0 ? tr.col[3] : mix(d[tr.y * n + rx], tr.col[2], (tr.len - s) / (tr.len + 0.5));
              }
            }
          }

          // Falling neon rain streaks + shimmering wet sill reflections
          for (let k = 0; k < rain.length; k++) {
            const [rx0, ry0, sp] = rain[k];
            const ry = 2 + (Math.floor(ry0 + t * sp) % 30);
            const rx = 2 + ((Math.floor(rx0 - (ry - 2) * 0.25) + 460) % 46);
            if (glassM[ry * n + rx]) d[ry * n + rx] = mix(d[ry * n + rx], k % 3 ? CY.n1[3] : CY.n2[3], 0.55);
          }
          // Rain-slick sill neon shimmer
          const sillX = 4 + (Math.floor(t * 14) % 42);
          d[33 * n + sillX] = CY.n1[3];
          d[33 * n + ((sillX + 19) % 44 + 2)] = CY.n2[3];

          // Drag aerial cyber-spotlight beam from holo-light across skyline
          if (dragging) {
            X.line(g, lx, ly, aimX, aimY, (x, y) => {
              if (x >= 2 && x <= 47 && y >= 2 && y < 33) d[y * n + x] = addPk(d[y * n + x], CY.n1[2], 0.35);
            });
            fillShape(g, 'star', aimX, aimY, 3.6, 3.6, t * 1.6, i => (glassM[i] ? CY.n1[3] : 0));
          }

          // Tapped floating holo-glyphs & speed bursts
          for (const gl of glyphs) {
            const age = t - gl.t0; if (age < 0 || age > 7) continue;
            const fade = clamp(1 - age / 7, 0, 1);
            fillShape(g, gl.kind, gl.x, gl.y - age * 0.5, 3.6, 3.6, age * 0.6, (i) => {
              const py = (i / n) | 0;
              return (glassM[i] && (py & 1) === 0) ? mix(d[i], CY.n2[3], fade * 0.85) : (glassM[i] ? addPk(d[i], CY.n1[2], fade * 0.45) : 0);
            });
          }

          // Breathing neon-piped quilt + LED pulse on tap
          if (Math.sin(t * 1.25) > 0.15) for (let k = 0; k < breathCells.length; k += 2) d[breathCells[k]] = breathCells[k + 1];
          if (t - pulseT < 0.6) {
            const pCol = modeIdx === 1 ? CY.n2[3] : CY.n1[3];
            for (let x = 4; x < 44; x++) d[(BY + 4) * n + x] = pCol;
          }

          // Floating holographic anti-grav night light above bedside dock (with scanlines!)
          const hoverY = ly + Math.sin(t * 2.6) * 0.9;
          const hPal = modeIdx === 1 ? CY.n2 : CY.n1;
          // Upward projector emitter cone from dock
          for (let y = Math.round(hoverY + 4); y < 25; y++) {
            const hw = Math.max(1, Math.round((y - hoverY - 2) * 0.55));
            for (let x = Math.round(lx - hw); x <= Math.round(lx + hw); x++) {
              if (x >= 2 && x <= 47 && y >= 2 && y < 33) d[y * n + x] = addPk(d[y * n + x], hPal[2], 0.25);
            }
          }
          const hKind = modeIdx === 2 ? 'planet' : (kindK === 'Star' ? 'star' : 'moon');
          fillShape(g, hKind, lx, hoverY, 5.2, 5.2, hKind === 'moon' ? -0.3 : t * 0.25, (i, p, u, v) => {
            const py = (i / n) | 0;
            const core = inShape(hKind, u * 1.6, v * 1.6);
            if (core) return hPal[3];
            return (py & 1) ? hPal[2] : hPal[1];
          });
          // Orbiting holo-ring sparks around floating night light
          for (let k = 0; k < 3; k++) {
            const a = t * 2.1 + k * TAU / 3;
            const sx = Math.round(lx + Math.cos(a) * 6.2), sy = Math.round(hoverY + Math.sin(a) * 2.2);
            if (sx >= 2 && sx <= 47 && sy >= 2 && sy < 33) d[sy * n + sx] = CY.n2[3];
          }
          if (flip) mirror(g);
        };
      }

      // ===================== STANDARD NIGHT LIGHT =====================
      const rf = rareOf(g, 'Night Light', 'Shooting Star', 'Dream Moth');
      T(g, 'Light', kindK); T(g, 'Backdrop', backdropK); T(g, 'Companion', compK); T(g, 'Glow', glowK); T(g, 'Quilt', quiltK);
      T(g, 'Rare Find', rf.label);
      const GL = NL_GLOWS[glowK], W = NL_WALLS[wallK], LC = GL[2];
      const lit = (c, x, y, k = 1) => {
        const dd = Math.hypot(x + 0.5 - NLx, (y + 0.5 - NLy) * 1.1), s = clamp(1 - dd / 24, 0, 1), q = Math.ceil(s * 4) / 4;
        return mix(mix(c, NL_AMB, 0.25), LC, q * 0.32 * k);
      };
      const sinkR = (h, s) => K.tones(hx(h)).map(c => mix(c, NL_AMB, s));
      const bg = new Uint32Array(n * n), g0 = { n, d: bg }, wallM = new Uint8Array(n * n), winM = new Uint8Array(n * n);
      const CEIL = backdropK === 'Attic Skylight' ? 12 : 8, SKIRT = 43 + yoff;

      // Wall, ceiling/attic slope, floor & stepped lamp halo
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        let c;
        if (backdropK === 'Attic Skylight') {
          const slopeY = 14 - Math.min(10, Math.abs(x - 24) * 0.45);
          if (y < slopeY) c = W[0]; else if (y === Math.round(slopeY)) c = W[3]; else if (y < SKIRT) c = W[2];
          else if (y === SKIRT) c = W[3]; else c = (K.hash(x >> 3, y, 7) < 0.3 ? hx('#1a1420') : hx('#221a26'));
        } else {
          if (y < CEIL) c = W[1]; else if (y === CEIL) c = W[3]; else if (y === CEIL + 1) c = W[1]; else if (y < SKIRT) c = W[2];
          else if (y === SKIRT) c = W[3]; else if (y === SKIRT + 1) c = W[1];
          else c = (K.hash(x >> 3, y, 7) < 0.3 ? hx('#1a1420') : hx('#221a26'));
        }
        if (y < SKIRT) {
          wallM[y * n + x] = 1;
          const dd = Math.hypot(x + 0.5 - NLx, (y + 0.5 - NLy) * 1.05);
          const s = clamp(1 - dd / 17, 0, 1);
          if (s > 0) c = mix(c, LC, Math.ceil(s * 5) / 5 * 0.45);
        }
        bg[y * n + x] = c;
      }

      const ix = Math.floor(NLx), SHW = sinkR('#8a6a50', 0.2), PLs = hx('#d8d0c8');
      const wset = (x, y, c) => { if (x >= 0 && x < n && y >= 0 && y < n) { bg[y * n + x] = c; wallM[y * n + x] = 0; } };

      // Night light mount: shelf (default), bedside nightstand (Rocket), or hanging ceiling cord (Lantern)
      if (kindK === 'Lantern') {
        for (let y = 0; y < Math.round(NLy - 4); y++) wset(ix, y, mix(SHW[3], LC, 0.35));
        for (let x = ix - 2; x <= ix + 2; x++) { wset(x, Math.round(NLy - 5), SHW[3]); wset(x, Math.round(NLy + 5), SHW[2]); }
      } else if (kindK === 'Rocket') {
        // Little bedside table under the rocket lamp
        const ty = Math.round(NLy + 5);
        for (let x = ix - 5; x <= ix + 5; x++) { wset(x, ty, mix(SHW[4], LC, 0.55)); wset(x, ty + 1, SHW[2]); }
        for (let y = ty + 2; y < SKIRT; y++) { wset(ix - 4, y, SHW[1]); wset(ix + 4, y, SHW[1]); }
        for (let y = ty + 2; y < ty + 8; y++) for (let x = ix - 3; x <= ix + 3; x++) wset(x, y, y === ty + 5 ? SHW[0] : SHW[2]);
        wset(ix, ty + 4, mix(SHW[4], LC, 0.4));
      } else {
        const baseY = Math.round(NLy + NLr * 0.8), shelfY = baseY + 3;
        for (let y = Math.round(NLy); y < baseY; y++) for (let x = ix - 1; x <= ix; x++) wset(x, y, mix(mix(PLs, NL_AMB, 0.3), LC, x === ix ? 0.25 : 0.45));
        for (let y = baseY; y < shelfY; y++) { const w = y === baseY ? 2 : 3; for (let x = ix - w; x < ix + w; x++) wset(x, y, mix(mix(PLs, NL_AMB, y === baseY ? 0.05 : 0.3 + (x >= ix ? 0.15 : 0)), LC, y === baseY ? 0.5 : 0.25)); }
        for (let x = ix - 5; x < ix + 5; x++) { wset(x, shelfY, mix(SHW[4], LC, 0.55)); wset(x, shelfY + 1, mix(SHW[2], LC, 0.2)); wset(x, shelfY + 2, SHW[1]); }
        for (const bx of [ix - 4, ix + 3]) { wset(bx, shelfY + 3, SHW[1]); wset(bx, shelfY + 4, SHW[0]); }
        for (let y = shelfY + 3, x = ix + 1; y < SKIRT; y++) { if (y === shelfY + 5) x++; wset(x, y, mix(mix(PLs, NL_AMB, 0.45), LC, 0.15)); }
      }

      // Backdrop feature on the far wall (Curtains, Starry Window, Rainy Window, Bookshelf, Attic Skylight)
      const curtain = [], wx1 = wx0 + 15, wy0 = CEIL + 3, wy1 = 25 + yoff, wmid = (wx0 + wx1) >> 1;
      const CUR = sinkR(curHex, 0.3);
      if (backdropK === 'Curtains') {
        for (let x = wx0 - 1; x <= wx1 + 1; x++) wset(x, wy0, lit(x === wx0 - 1 || x === wx1 + 1 ? SHW[3] : SHW[2], x, wy0));
        for (let y = wy0 + 1; y <= wy1; y++) for (let x = wx0; x <= wx1; x++) {
          const gap = x === wmid && y < wy1 - 1, fold = ((x < wmid ? x - wx0 : wx1 - x) % 4);
          let c = gap ? mix(W[3], hx('#6a7aa8'), 0.35) : fold === 0 ? CUR[1] : fold === 3 ? CUR[3] : CUR[2];
          if (!gap && y === wy1) c = CUR[1];
          if (!gap && y === wy1 && (x === wx0 || x === wx1)) continue;
          wset(x, y, gap ? c : lit(c, x, y, 1.6)); curtain.push(y * n + x, bg[y * n + x]);
        }
      } else if (backdropK === 'Starry Window' || backdropK === 'Rainy Window') {
        const sky = backdropK === 'Rainy Window' ? pal('#0a1220 #122032 #1a2e44 #28425c') : pal('#070c22 #10193c #1c2856 #2d3c74');
        for (let y = wy0; y <= wy1; y++) for (let x = wx0; x <= wx1; x++) {
          const frame = x === wx0 || x === wx1 || y === wy0 || y === wy1 || x === wmid || y === ((wy0 + wy1) >> 1);
          if (frame) wset(x, y, lit(y === wy1 ? SHW[3] : SHW[2], x, y, 1.3));
          else {
            const grad = clamp(Math.floor(((y - wy0) / (wy1 - wy0)) * 3), 0, 2);
            let sc = sky[grad];
            if (backdropK === 'Starry Window' && y > wy1 - 3 - Math.round(Math.sin((x - wx0) * 0.45) * 1.5)) sc = hx('#0e1424');
            wset(x, y, sc); winM[y * n + x] = 1;
          }
        }
        // Small side curtains tucked beside window
        for (let y = wy0 + 1; y <= wy1; y++) { wset(wx0 - 1, y, lit(CUR[2], wx0 - 1, y)); wset(wx1 + 1, y, lit(CUR[2], wx1 + 1, y)); }
      } else if (backdropK === 'Bookshelf') {
        const bCols = [hx('#b84a44'), hx('#4e82b4'), hx('#d8a446'), hx('#54946c'), hx('#9a5c94')];
        for (const sy of [wy0 + 5, wy1 - 2]) {
          for (let x = wx0; x <= wx1; x++) { wset(x, sy, lit(SHW[3], x, sy, 1.4)); wset(x, sy + 1, SHW[1]); }
        }
        // Books on lower shelf & small framed picture + potted plant on upper
        for (let x = wx0 + 1; x < wx1; x += 2) {
          const bh = 3 + ((x * 7 + seed) % 3);
          const bc = mix(bCols[(x + seed) % bCols.length], NL_AMB, 0.22);
          for (let y = wy1 - 2 - bh; y < wy1 - 2; y++) { wset(x, y, lit(bc, x, y, 1.4)); wset(x + 1, y, lit(mix(bc, NL_AMB, 0.3), x + 1, y)); }
        }
        // Potted succulent & framed moon on upper shelf
        for (let y = wy0 + 1; y < wy0 + 5; y++) for (let x = wx0 + 2; x <= wx0 + 7; x++) {
          const f = x === wx0 + 2 || x === wx0 + 7 || y === wy0 + 1 || y === wy0 + 4;
          wset(x, y, f ? SHW[3] : (x === wx0 + 4 && y === wy0 + 2 ? GL[3] : W[1]));
        }
        for (let y = wy0 + 3; y < wy0 + 5; y++) for (let x = wx1 - 4; x <= wx1 - 2; x++) wset(x, y, lit(hx('#b86844'), x, y));
        wset(wx1 - 3, wy0 + 2, lit(hx('#4a8a5e'), wx1 - 3, wy0 + 2)); wset(wx1 - 4, wy0 + 2, lit(hx('#3a724c'), wx1 - 4, wy0 + 2)); wset(wx1 - 2, wy0 + 1, lit(hx('#5ea272'), wx1 - 2, wy0 + 1));
      } else {
        // Attic Skylight: sloped dormer window in the pitched roof
        for (let y = 3; y <= 14; y++) for (let x = wx0 + 2; x <= wx1 - 1; x++) {
          const f = x === wx0 + 2 || x === wx1 - 1 || y === 3 || y === 14 || x === wmid + 1;
          wset(x, y, f ? lit(SHW[3], x, y, 1.3) : hx('#0b1230'));
          if (!f) winM[y * n + x] = 1;
        }
        // Exposed wooden rafters
        for (let x = 2; x < n - 2; x++) {
          const ry = Math.round(14 - Math.min(10, Math.abs(x - 24) * 0.45));
          if (ry >= 0 && ry < n) wset(x, ry, lit(SHW[2], x, ry));
        }
      }

      // Bed frame (3 subtle structural styles)
      const WD = sinkR(bedStyle === 1 ? '#b89448' : '#6a4a38', 0.32), BY = 37 + yoff;
      for (let y = BY - (bedStyle === 2 ? 20 : 15); y < n; y++) for (let x = 1; x <= 4; x++) {
        if (bedStyle === 1 && (x === 2 || x === 3) && y < BY - 2 && y % 3 !== 0) continue;
        if (y === BY - 15 && (x === 1 || x === 4)) continue;
        bg[y * n + x] = lit(x === 4 ? WD[1] : y === BY - 15 ? WD[3] : WD[2], x, y);
      }
      for (let y = BY - 6; y < n - 1; y++) for (let x = 44; x <= 46; x++) {
        if (y === BY - 6 && x !== 45) continue;
        bg[y * n + x] = lit(x === 44 ? WD[3] : y === BY - 6 ? WD[4] : WD[2], x, y, 1.6);
      }
      const SH = sinkR('#c8d0e4', 0.3);
      for (let y = BY; y < BY + 3; y++) for (let x = 5; x < 44; x++) bg[y * n + x] = lit(y === BY ? SH[2] : SH[1], x, y);
      for (let y = BY + 3; y < BY + 6; y++) for (let x = 5; x < 44; x++) bg[y * n + x] = lit(y === BY + 3 ? WD[3] : WD[1], x, y);
      for (const lx of [6, 41]) rect(g0, lx, BY + 6, 2, n - BY - 7, WD[0]);

      // Pillow
      const PL = sinkR('#d8dcec', 0.32);
      K.ell(g0, 11, BY - 2.6, 7, 3.2, (x, y, nx, ny) => lit(ny < -0.45 ? PL[3] : ny > 0.55 ? PL[1] : PL[2], x, y));

      // Companion (drawn in bg for static base; also given an interactive bounce/tail flick in frame!)
      const TD = sinkR(tedTone, 0.28), TL = K.layer(n), tx = 7.5, ty = BY - 9.5;
      const tcol = (x, y, nx) => lit(nx > 0.45 ? TD[3] : nx < -0.5 ? TD[1] : TD[2], x, y, 1.4);
      const darkEye = hx('#140c12');
      if (compK === 'Teddy') {
        K.ell(TL, tx, ty + 5.2, 3.2, 3.6, tcol);
        K.ell(TL, tx - 2.6, ty + 5.2, 1.3, 2, tcol); K.ell(TL, tx + 2.8, ty + 5.4, 1.3, 2, tcol);
        K.ell(TL, tx - 1.6, ty + 8.4, 1.6, 1.2, tcol); K.ell(TL, tx + 1.8, ty + 8.4, 1.6, 1.2, tcol);
        K.ell(TL, tx - 2.3, ty - 2.6, 1.5, 1.5, tcol); K.ell(TL, tx + 2.5, ty - 2.6, 1.5, 1.5, tcol);
        K.ell(TL, tx, ty, 3, 2.8, tcol);
        K.commit(g0, TL, mix(TD[0], NL_AMB, 0.3));
        put(g0, tx - 2.3 | 0, ty - 2.6 | 0, TD[1]); put(g0, tx + 2.5 | 0, ty - 2.6 | 0, TD[1]);
        K.ell(g0, tx + 0.2, ty + 1.1, 1.6, 1.1, lit(TD[4], tx, ty));
        put(g0, Math.floor(tx), Math.floor(ty + 0.6), darkEye);
        put(g0, Math.floor(tx - 1.4), Math.floor(ty - 0.6), darkEye); put(g0, Math.floor(tx + 1.6), Math.floor(ty - 0.6), darkEye);
        K.ell(g0, tx + 0.3, ty + 5.6, 1.6, 1.8, lit(TD[3], tx, ty));
      } else if (compK === 'Bunny') {
        const BN = sinkR('#e4dcd4', 0.24), bcol = (x, y, nx) => lit(nx > 0.35 ? BN[3] : BN[2], x, y, 1.4);
        K.ell(TL, tx, ty + 5.2, 3.1, 3.5, bcol);
        K.ell(TL, tx - 1.7, ty - 4.4, 1.2, 3.4, bcol); K.ell(TL, tx + 1.8, ty - 4.2, 1.2, 3.3, bcol);
        K.ell(TL, tx, ty + 0.2, 2.9, 2.7, bcol);
        K.commit(g0, TL, mix(BN[0], NL_AMB, 0.35));
        put(g0, Math.floor(tx - 1.7), Math.floor(ty - 4), lit(hx('#e8a4b0'), tx, ty));
        put(g0, Math.floor(tx + 1.8), Math.floor(ty - 4), lit(hx('#e8a4b0'), tx, ty));
        put(g0, Math.floor(tx - 1.2), Math.floor(ty - 0.3), darkEye); put(g0, Math.floor(tx + 1.4), Math.floor(ty - 0.3), darkEye);
        put(g0, Math.floor(tx), Math.floor(ty + 0.8), lit(hx('#e88a9a'), tx, ty));
      } else if (compK === 'Plush Dino') {
        const DN = sinkR('#4c9a7c', 0.25), dcol = (x, y, nx) => lit(nx > 0.35 ? DN[3] : DN[2], x, y, 1.4);
        K.ell(TL, tx, ty + 5.4, 3.3, 3.4, dcol);
        K.ell(TL, tx + 0.8, ty + 0.4, 3.2, 2.4, dcol);
        K.commit(g0, TL, mix(DN[0], NL_AMB, 0.35));
        for (const sy of [ty - 2, ty + 1, ty + 4]) put(g0, Math.floor(tx - 2.6), Math.floor(sy), lit(hx('#e6b858'), tx, sy, 1.5));
        put(g0, Math.floor(tx + 1.8), Math.floor(ty - 0.2), darkEye);
        K.ell(g0, tx + 0.8, ty + 5.8, 1.5, 1.7, lit(hx('#c8e4c8'), tx, ty));
      } else if (compK === 'Owl Plush') {
        const OW = sinkR('#d8d8e4', 0.24), ocol = (x, y, nx) => lit(nx > 0.3 ? OW[3] : OW[2], x, y, 1.4);
        K.ell(TL, tx, ty + 3.2, 3.4, 4.6, ocol);
        K.ell(TL, tx - 2.2, ty - 1.4, 1.1, 1.3, ocol); K.ell(TL, tx + 2.2, ty - 1.4, 1.1, 1.3, ocol);
        K.commit(g0, TL, mix(OW[0], NL_AMB, 0.35));
        K.ell(g0, tx - 1.2, ty + 1.2, 1.2, 1.2, lit(hx('#f4c448'), tx, ty, 1.6));
        K.ell(g0, tx + 1.4, ty + 1.2, 1.2, 1.2, lit(hx('#f4c448'), tx, ty, 1.6));
        put(g0, Math.floor(tx - 1.2), Math.floor(ty + 1.2), darkEye); put(g0, Math.floor(tx + 1.4), Math.floor(ty + 1.2), darkEye);
        put(g0, Math.floor(tx), Math.floor(ty + 2.4), lit(hx('#e88a34'), tx, ty, 1.5));
      }

      // Sleeping child
      const SK = sinkR(skinHex, 0.16), hcx = compK === 'Sleeping Cat' ? 13.5 : 16.5, hcy = BY - 4.3;
      const HR = K.tones(hair).map(c => mix(c, NL_AMB, 0.25));
      K.ell(TL, hcx, hcy, 5, 4.7, (x, y, nx, ny) => {
        if (ny < -0.28 + nx * 0.2 || nx < -0.7) return lit(ny < -0.62 && nx > -0.1 ? HR[3] : HR[2], x, y, 1.3);
        return lit(nx > 0.45 ? SK[3] : SK[2], x, y, 1.3);
      });
      K.commit(g0, TL, mix(SK[0], NL_AMB, 0.4));
      const eyeY = Math.floor(hcy + 0.6), EC = mix(SK[0], hx('#2a1418'), 0.3);
      for (const ex of [Math.floor(hcx - 2.2), Math.floor(hcx + 1.4)]) { put(g0, ex, eyeY, EC); put(g0, ex + 1, eyeY + 1, EC); put(g0, ex + 2, eyeY, EC); }
      rect(g0, Math.floor(hcx + 2.4), eyeY + 2, 2, 1, mix(SK[2], hx('#e06a6a'), 0.35));

      // Quilt & breathing cells
      const QC = NL_QUILTS[quiltK].map(h => sinkR(h, 0.42)), qx0 = compK === 'Sleeping Cat' ? 11 : 14, qx1 = 43, qBot = BY + 4;
      const qTop = (x, br) => BY - 0.6 - Math.max((4.4 + br) * bump(x, 26, 8.5), 2.6 * bump(x, 36, 6), 3.8 * bump(x, 41, 2.6));
      const quiltCol = (x, y, top) => {
        const px = Math.floor((x - qx0) / 6), py = Math.floor((y - BY + 9) / 6);
        let k;
        if (quiltK === 'Stripes') k = px & 1; else if (quiltK === 'Checks') k = (px + py) & 1; else if (quiltK === 'Stars') k = 0;
        else if (quiltK === 'Clouds') k = ((x + y * 2) % 9 < 4) ? 1 : 0;
        else k = Math.floor(K.hash(px, py, seed) * 4);
        let ramp = QC[k], c = top ? ramp[3] : ramp[2];
        if (quiltK === 'Stars') {
          const sy = (y - BY + 20) % 6, off = (Math.floor((y - BY + 20) / 6) & 1) * 3, qx = (x - qx0 + off) % 6;
          if ((qx === 2 && sy >= 1 && sy <= 3) || (sy === 2 && qx >= 1 && qx <= 3)) c = QC[3][top ? 3 : 2];
        } else if (quiltK !== 'Clouds' && (x - qx0) % 6 === 5 && !top) c = ramp[1];
        if (y === qBot || x === qx0) c = ramp[1];
        return lit(c, x, y, 1.5);
      };
      for (let x = qx0; x <= qx1; x++) { const t0 = Math.round(qTop(x, 0)); for (let y = t0; y <= qBot; y++) bg[y * n + x] = quiltCol(x, y, y <= t0 + 1); }
      const breathCells = [];
      for (let x = qx0; x <= qx1; x++) { const a = Math.round(qTop(x, 0)), b = Math.round(qTop(x, 1.4)); for (let y = b; y < a; y++) breathCells.push(y * n + x, quiltCol(x, y, true)); }

      // Sleeping cat curled on the foot of the quilt!
      const CAT = sinkR('#d07c3c', 0.25);
      if (compK === 'Sleeping Cat') {
        const cx = 36.5, cy = BY - 4.4;
        K.ell(TL, cx, cy, 4.2, 2.7, (x, y, nx, ny) => lit((x % 3 === 0 && ny < 0.2) ? CAT[1] : nx > 0.3 ? CAT[3] : CAT[2], x, y, 1.5));
        K.ell(TL, cx - 2.8, cy - 1.2, 2.2, 2.0, (x, y, nx) => lit(nx > 0.2 ? CAT[3] : CAT[2], x, y, 1.5));
        put(TL, Math.floor(cx - 4.2), Math.floor(cy - 3.2), CAT[2]); put(TL, Math.floor(cx - 1.8), Math.floor(cy - 3.2), CAT[2]);
        K.commit(g0, TL, mix(CAT[0], NL_AMB, 0.35));
        put(g0, Math.floor(cx - 3.4), Math.floor(cy - 1.2), darkEye); put(g0, Math.floor(cx - 2.2), Math.floor(cy - 1.2), darkEye);
      }

      // Projection wall mask
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        const i = y * n + x;
        if (y > BY - 4 || (x <= 4 && y >= BY - 15) || (x >= 44 && y >= BY - 6) || Math.hypot(x + 0.5 - NLx, y + 0.5 - NLy) < NLr + (kindK === 'Moon & Star' ? 3 : 1.2)) wallM[i] = 0;
        if (winM[i]) wallM[i] = 0;
      }
      for (let i = 0; i < n * n; i++) if (wallM[i] && bg[i] !== W[0] && bg[i] !== W[1] && bg[i] !== W[2] && bg[i] !== W[3] && Math.hypot((i % n) + 0.5 - NLx, ((i / n) | 0) + 0.5 - NLy) > 18) wallM[i] = 0;
      for (let k = 0; k < curtain.length; k += 2) if (bg[curtain[k]] === curtain[k + 1]) wallM[curtain[k]] = 1;

      const basePCX = NLx - 12, basePCY = 4;
      const lightKind = kindK === 'Star' ? 'star' : kindK === 'Rocket' ? 'rocket' : 'moon';
      const duo = kindK === 'Moon & Star';

      // Interaction state (never draws from R!)
      let fadeT = -9, swapped = true, tapIdx = 0, dreamBoostT = -9, aimX = basePCX, aimY = basePCY;
      const stamps = [];

      return (t) => {
        for (const tp of g.input.taps()) {
          const tx = mapX(tp.x), ty = tp.y * n;
          tapIdx++;
          if (Math.hypot(tx - NLx, ty - NLy) < 9) {
            if (swapped) { fadeT = t; swapped = false; }
          } else if (ty > BY - 11 && tx < 24) {
            dreamBoostT = t;
          } else {
            const curSet = NL_SETS[setI];
            stamps.push({ x: tx, y: ty, t0: t, kind: curSet[tapIdx % curSet.length] });
            if (stamps.length > 6) stamps.shift();
          }
        }
        const dragging = g.input.down && g.input.inside;
        if (dragging) {
          const px = mapX(g.input.x), py = g.input.y * n;
          aimX += (px - aimX) * 0.35; aimY += (py - aimY) * 0.35;
        } else {
          aimX += (basePCX - aimX) * 0.12; aimY += (basePCY - aimY) * 0.12;
        }
        if (!swapped && t - fadeT >= 0.45) { setI = (setI + 1) % NL_SETS.length; swapped = true; }

        d.set(bg);

        // Animated window weather (twinkling stars, slanted rain, or skylight shooting star)
        if (backdropK === 'Starry Window' || backdropK === 'Attic Skylight') {
          for (let k = 0; k < 7; k++) {
            const sx = wx0 + 2 + ((k * 5 + seed) % 12), sy = (backdropK === 'Attic Skylight' ? 4 : wy0 + 2) + ((k * 3 + seed) % 9);
            if (sy >= 0 && sy < n && sx >= 0 && sx < n && winM[sy * n + sx]) {
              d[sy * n + sx] = Math.sin(t * 2.2 + k * 2.1) > 0 ? hx('#fff4d0') : hx('#88a4d8');
            }
          }
          if (backdropK === 'Attic Skylight') {
            const ph = (t * 0.45) % 1, mx = Math.round(wx1 - 2 - ph * 11), my = Math.round(4 + ph * 8);
            if (mx >= 0 && mx < n && my >= 0 && my < n && winM[my * n + mx]) d[my * n + mx] = hx('#fff8dc');
          }
        } else if (backdropK === 'Rainy Window') {
          for (let k = 0; k < 10; k++) {
            const rx = wx0 + 1 + ((k * 4 + Math.floor(t * 10)) % 14);
            const ry = wy0 + 1 + ((k * 3 + Math.floor(t * 14)) % (wy1 - wy0 - 2));
            if (ry >= 0 && ry < n && rx >= 0 && rx < n && winM[ry * n + rx]) d[ry * n + rx] = hx('#8cb4dc');
          }
        }

        // Projected ceiling shapes
        const fade = t - fadeT < 1.0 ? Math.abs(t - fadeT - 0.45) / 0.55 : 1;
        const set = NL_SETS[setI];
        const glowCol = glowK === 'Aurora' ? mix(GL[3], hx('#d8a8ff'), 0.5 + 0.5 * Math.sin(t * 0.9)) : GL[3];
        for (const s of baseShapes) {
          const a = s.a + t * spin, x = aimX + Math.cos(a) * s.r, y = aimY + Math.sin(a) * s.r * 0.62;
          if (y < -5 || y > 31 || x < -5 || x > n + 5) continue;
          const kind = set[s.j % set.length], cl = kind === 'cloud', sz = s.s;
          const amt = 0.52 * clamp(fade, 0, 1) * (0.75 + 0.25 * clamp(1 - s.r / 30, 0, 1));
          fillShape(g, kind, x, y, sz * (cl ? 1.4 : 1), sz, cl ? 0 : s.rot + t * s.rs, i => (wallM[i] ? mix(d[i], glowCol, amt) : 0));
        }

        // Drag spotlight cone from night light to cursor
        if (dragging) {
          X.line(g, NLx, NLy, aimX, aimY, (x, y) => {
            if (x >= 0 && x < n && y >= 0 && y < SKIRT && wallM[y * n + x]) d[y * n + x] = addPk(d[y * n + x], GL[2], 0.28);
          });
          fillShape(g, 'star', aimX, aimY, 3.8, 3.8, t * 1.4, i => (wallM[i] ? mix(d[i], GL[4], 0.8) : 0));
        }

        // Tapped dream-stamps with expanding sparkle ring
        for (const st of stamps) {
          const age = t - st.t0; if (age < 0 || age > 8) continue;
          const sc = clamp(age * 4.5, 0.35, 1.05), a = clamp(1 - age / 8, 0, 1);
          fillShape(g, st.kind, st.x, st.y - age * 0.35, 3.8 * sc, 3.8 * sc, age * 0.5, i => (wallM[i] ? mix(d[i], GL[4], a * 0.82) : 0));
          if (age < 0.7) {
            const rr = age * 9;
            for (let k = 0; k < 6; k++) {
              const px = Math.round(st.x + Math.cos(k * TAU / 6 + age) * rr), py = Math.round(st.y + Math.sin(k * TAU / 6 + age) * rr);
              if (px >= 0 && px < n && py >= 0 && py < SKIRT && wallM[py * n + px]) d[py * n + px] = GL[4];
            }
          }
        }

        // Gentle breathing quilt
        if (Math.sin(t * 1.25) > 0.15) for (let k = 0; k < breathCells.length; k += 2) d[breathCells[k]] = breathCells[k + 1];

        // Sleeping cat tail flick
        if (compK === 'Sleeping Cat') {
          const tf = Math.round(Math.sin(t * 1.8) * 1.2);
          for (let s = 0; s < 4; s++) put(g, 40 + s, BY - 3 + (s > 1 ? tf : 0), lit(CAT[3], 40 + s, BY - 3));
        }

        // Floating little Zzz dream bubble when boosted or gently periodic
        const zAge = t - dreamBoostT;
        if (zAge >= 0 && zAge < 2.2) {
          const zx = Math.round(hcx + 2 + Math.sin(zAge * 4) * 1.5), zy = Math.round(hcy - 6 - zAge * 4.5);
          K.blit(g, ZZZ_SPR, zx, zy, () => GL[4]);
        }

        // The night light itself (glowing core + shimmer + flash on tap)
        const flash = t - fadeT < 0.3 ? 0.14 : 0;
        const sh = 0.04 * Math.sin(t * 2.1) + flash;
        const body = (kind, cx, cy, r, rot) => fillShape(g, kind, cx, cy, r, r, rot, (i, p, u, v) => {
          if (kind === 'rocket') return p === 3 ? GL[4] : p === 4 ? GL[4] : p === 2 ? GL[2] : GL[3];
          if (inShape(kind, u / (0.58 + sh), v / (0.58 + sh))) return GL[4];
          if (inShape(kind, u / 0.84, v / 0.84)) return u < -0.2 && v > 0.1 ? mix(GL[3], GL[2], 0.3) : GL[3];
          return GL[2];
        });
        if (kindK === 'Lantern') {
          K.ell(g, NLx, NLy, 4.2, 4.8, (x, y, nx, ny) => {
            const rr = Math.hypot(nx, ny);
            return rr < 0.45 + sh ? GL[4] : rr < 0.78 ? GL[3] : GL[2];
          });
          put(g, ix - 1, Math.round(NLy), mix(GL[1], GL[2], 0.4)); put(g, ix + 1, Math.round(NLy), mix(GL[1], GL[2], 0.4));
        } else if (lightKind === 'star') body('star', NLx, NLy, NLr, 0);
        else if (lightKind === 'rocket') body('rocket', NLx, NLy, NLr * 1.05, 0);
        else body('moon', NLx - (duo ? 0.8 : 0), NLy + (duo ? 0.6 : 0), NLr, -0.35);
        if (duo) body('star', NLx + NLr * 0.62, NLy - NLr * 0.7, 2.6, 0.2);

        // ---- Rare Find visual art (Night Light)
        if (rf.tier === 1) {
          // Rare · Shooting Star: animated glowing golden shooting star arcing across the upper nursery wall!
          const sp = (t * 0.42) % 1;
          const sx = 4 + sp * 42, sy = 5 + sp * 11 - Math.sin(sp * Math.PI) * 3.5;
          for (let q = 0; q < 6; q++) {
            const tx2 = Math.round(sx - q * 1.4), ty2 = Math.round(sy - q * 0.35);
            if (tx2 >= 0 && tx2 < n && ty2 >= 0 && ty2 < SKIRT && wallM[ty2 * n + tx2]) {
              d[ty2 * n + tx2] = q === 0 ? hx('#fffbe6') : q < 3 ? hx('#ffe270') : mix(d[ty2 * n + tx2], hx('#f4b840'), 0.65);
            }
          }
          if (Math.round(sx) >= 1 && Math.round(sx) < n - 1 && Math.round(sy) >= 1 && Math.round(sy) < SKIRT) {
            put(g, Math.round(sx), Math.round(sy) - 1, hx('#fff6be'));
            put(g, Math.round(sx), Math.round(sy) + 1, hx('#ffe270'));
          }
        } else if (rf.tier === 2) {
          // Secret · Dream Moth: luminous golden luna moth fluttering gently around the night light!
          const mx = Math.round(NLx + Math.sin(t * 2.1) * 7.5);
          const my = Math.round(NLy - 7 + Math.sin(t * 4.2) * 2.2);
          const flap = (Math.floor(t * 10) & 1) ? 1 : 0;
          put(g, mx, my, hx('#fffbe6')); put(g, mx, my + 1, hx('#e6b848'));
          rect(g, mx - 3, my - 1 + flap, 3, 2, hx('#ffe888'));
          rect(g, mx + 1, my - 1 + flap, 3, 2, hx('#ffe888'));
          put(g, mx - 2, my - 1 + flap, hx('#fffbe0')); put(g, mx + 2, my - 1 + flap, hx('#fffbe0'));
          put(g, mx - 2, my + 2, hx('#f4c44a')); put(g, mx + 2, my + 2, hx('#f4c44a'));
          // Tiny glowing wing-dust trail
          put(g, mx - Math.round(Math.cos(t * 2.1) * 3), my + 2, hx('#fff4b8'));
        }

        if (flip) mirror(g);
      };
    },
  });

  // =========================================================================================================
  // 2. BUNK BEDS
  // =========================================================================================================
  const BB_AMB = hx('#0a0c20'), BB_TORCH = hx('#fff0c8'), BB_HALL = pal('#6a3c1c #b8783a #eab060 #ffd690');
  const BB_WOODS = { Pine: '#a87a48', White: '#c4c2c8', Blue: '#4a6aa0', Red: '#a04a3a', Treehouse: '#8c623a' };
  const BB_COVERS = { Red: '#c84a3a', Blue: '#3a6ac8', Yellow: '#d8a830', Green: '#3a9a6a', Orange: '#d8742e' };
  const BB_HAIR = ['#4a2c1c', '#22181c', '#9a4a22', '#b8904e'];
  const BB_STAR = hx('#c8e4a8');

  add({
    name: 'Bunk Beds', countTraits: ["Story","Room Edge","Rare Find"], seed: 0, sizes: [50], fps: 12,
    interactive: 'Tap the tent to click the torch on/off; tap wall art to charge glow stars; hold & drag to aim the torch beam and cast shadows.',
    recipe: 'Bunk beds long after lights out: a glowing blanket tent up top or a secret lower fort below, shadow puppets on the wall, midnight snack pulleys, and either a hall door ajar, a moonlit window, string lights, or a curious cat at the door. Tap to switch the torch off fast before anyone hears, or hold and drag to steer the glowing torchlight.',
    make(R, U, g) {
      const { n, d } = g;
      const leg = legOf(g, 'Bunk Beds', ['Starship Quarters', 'Vector Bunks', 'Damascus Bunks']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');

      const seed = R.int(1, 99999);
      const storyK = chooseU(g, mixU(seed, 71), 'Top Tent', [['Top Tent', 32], ['Bottom Fort', 26], ['Double Glow', 16], ['Shadow Puppets', 15], ['Midnight Snack', 11]]);
      const topK = chooseU(g, mixU(seed, 31), 'Red', [['Red', 30], ['Blue', 22], ['Yellow', 20], ['Green', 16], ['Orange', 12]]);
      let lowK = choose(g, R, 'Blue', [['Blue', 24], ['Red', 22], ['Yellow', 22], ['Green', 18], ['Orange', 14]]);
      if (lowK === topK) lowK = topK === 'Blue' ? 'Yellow' : 'Blue';
      const woodK = chooseU(g, mixU(seed, 43), 'Pine', [['Pine', 34], ['White', 22], ['Blue', 18], ['Red', 14], ['Treehouse', 12]]);
      const edgeK = chooseU(g, mixU(seed, 97), 'Hall Door', [['Hall Door', 34], ['Moon Window', 30], ['String Lights', 20], ['Cat at Door', 16]]);
      const wallK = choose(g, R, 'Navy', [['Navy', 36], ['Plum', 24], ['Teal', 24], ['Slate', 16]]);
      const decoK = choose(g, R, 'Glow Stars', [['Glow Stars', 36], ['Pennant', 22], ['Rocket Poster', 20], ['Bunting', 14], ['Dino Stickers', 8]]);
      const flip = g.home ? false : R.bool(0.45);
      const hairH0 = g.home ? BB_HAIR[0] : R.pick(BB_HAIR);
      const hairH1 = g.home ? '#c06a30' : R.pick(BB_HAIR);
      const sk0Hex = R.pick(['#c8906c', '#a86c4c', '#d8a484']);
      const sk1Hex = g.home ? '#d8a080' : R.pick(['#c8906c', '#b07a58', '#d8a484', '#8a5a40']);
      const gap = g.home ? 3 : R.int(2, 4), DX = 41, TOP = g.home ? 18 : R.int(17, 19), LOWB = TOP + 20;
      const domeC = g.home ? 22 : R.range(21, 23.5), domeW = g.home ? 12 : R.range(11, 12.5), domeH = g.home ? 12 : R.range(11.5, 12.5);
      const R2pen = R.pick(['#c8503a', '#3a7ac8', '#d8a830']);
      const penX = R.int(6, 12);
      const starList = [];
      for (let k = 0, m = g.home ? 4 : R.int(3, 5); k < m; k++) starList.push([R.int(4 + k * 32 / m, 2 + (k + 1) * 32 / m), R.int(2, 6)]);

      const mapX = ux => (flip ? (1 - ux) * n : ux * n);

      // ===================== LEGENDARY 1: STARSHIP QUARTERS =====================
      if (leg && leg.id === 0) {
        const LR = leg.R;
        const hullK = wpick(LR, [['Titanium Blue', 38], ['Warm Brass', 34], ['Deep Slate', 28]]);
        const viewK = wpick(LR, [['Ringed Planet', 38], ['Asteroid Belt', 34], ['Nebula Drift', 28]]);
        const holoK = wpick(LR, [['Amber Gold', 38], ['Cyan Pulse', 34], ['Coral Pink', 28]]);
        T(g, 'Hull', hullK); T(g, 'Viewport', viewK); T(g, 'Holo', holoK); T(g, 'Story', storyK);

        const HULL = {
          'Titanium Blue': pal('#0a1020 #162238 #283a58 #465e82 #7694b8'),
          'Warm Brass': pal('#161010 #2c2018 #4c3824 #785a36 #b48c52'),
          'Deep Slate': pal('#0c0e16 #1a1e2a #2e3446 #4c546c #7a849e'),
        }[hullK];
        const HOLO = {
          'Amber Gold': pal('#6a3a10 #be7420 #ffba48 #ffe090 #fff8dc'),
          'Cyan Pulse': pal('#123c52 #24789a #4cc2e0 #9ee8f8 #ecfcff'),
          'Coral Pink': pal('#641c34 #b44266 #f47c9e #ffc0d4 #fff0f5'),
        }[holoK];
        const bgOn = new Uint32Array(n * n), bgOff = new Uint32Array(n * n), spaceM = new Uint8Array(n * n);
        const paintShip = (buf, on) => {
          const g0 = { n, d: buf };
          for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
            let c = (x % 12 === 0 || y === 42) ? HULL[0] : (y < 42 ? HULL[1] : HULL[0]);
            if (x > 3 && x < 35 && y > 20 && y < 38) c = HULL[0];
            if (on && y < 42) {
              const dd = Math.hypot(x - 21, y - 13);
              if (dd < 16) c = mix(c, HOLO[2], Math.ceil(clamp(1 - dd / 16, 0, 1) * 4) / 4 * 0.34);
            }
            buf[y * n + x] = c;
          }
          // Starfield viewport window on right (x: 38..48, y: 6..38)
          for (let y = 6; y <= 38; y++) for (let x = 38; x <= 48; x++) {
            const rim = x === 38 || x === 48 || y === 6 || y === 38;
            const corner = (x === 38 || x === 48) && (y === 6 || y === 38);
            if (corner) continue;
            buf[y * n + x] = rim ? HULL[3] : hx('#070a18');
            if (!rim) spaceM[y * n + x] = 1;
          }
          // Recessed metallic sleeper pods (top + bottom bunk decks)
          for (const deckY of [18, 38]) {
            for (let x = 3; x <= 35; x++) { buf[deckY * n + x] = HULL[3]; buf[(deckY + 1) * n + x] = HULL[2]; buf[(deckY + 2) * n + x] = HULL[0]; }
            // Diagnostic light strip along bunk edge
            for (let x = 6; x < 32; x += 4) buf[(deckY + 1) * n + x] = on ? HOLO[3] : HULL[4];
          }
          // Vertical titanium stanchions & access ladder rungs
          for (let y = 4; y < 48; y++) { buf[y * n + 3] = HULL[3]; buf[y * n + 4] = HULL[2]; buf[y * n + 34] = HULL[3]; buf[y * n + 35] = HULL[2]; }
          for (let ry = 22; ry < 45; ry += 5) for (let x = 30; x <= 33; x++) buf[ry * n + x] = HULL[4];
          // Lower pod sleeper bedding
          for (let x = 6; x < 32; x++) {
            const h = 36 - Math.round(3 * bump(x, 20, 8));
            for (let y = h; y < 38; y++) buf[y * n + x] = y === h ? HULL[4] : HULL[2];
          }
          K.ell(g0, 9.5, 35.5, 4.5, 2, () => HULL[4]);
          // Top pod translucent holo-dome tent
          for (let x = 7; x < 33; x++) {
            const t0 = Math.round(17 - 11.5 * bump(x, 21, 11.5));
            for (let y = t0; y < 18; y++) {
              if (on) {
                const dd = Math.hypot(x - 23, (y - 12) * 1.2);
                const k = dd < 2.5 ? 4 : dd < 5.5 ? 3 : dd < 9 ? 2 : 1;
                buf[y * n + x] = (y === t0 || (x % 4 === 0 && y > t0 + 1)) ? HOLO[Math.min(4, k + 1)] : HOLO[k];
              } else {
                buf[y * n + x] = y === t0 ? HULL[3] : HULL[1];
              }
            }
          }
        };
        paintShip(bgOn, true); paintShip(bgOff, false);
        const stars = [];
        for (let k = 0; k < 14; k++) stars.push([39 + Math.floor(LR() * 9), 7 + Math.floor(LR() * 30), LR.range(0.3, 1.2)]);
        const HL = K.layer(n);
        let on = true, flick = -9, beamDX = 0, beamDY = 0;

        return (t) => {
          for (const tp of g.input.taps()) { void tp; on = !on; flick = t; }
          const dragging = g.input.down && g.input.inside;
          if (dragging) { beamDX = clamp((mapX(g.input.x) - 21) * 0.3, -4, 4); beamDY = clamp((g.input.y * n - 12) * 0.25, -3, 2); }
          else { beamDX *= 0.85; beamDY *= 0.85; }
          const lightOn = on && !(t - flick < 0.3 && Math.floor((t - flick) * 24) % 2 === 1);
          d.set(lightOn ? bgOn : bgOff);

          // Animated viewport cosmos (3 distinct scenes!)
          for (const [sx, sy, sp] of stars) {
            const x = 39 + ((sx - 39 + Math.floor(t * sp * 3)) % 9);
            if (spaceM[sy * n + x]) d[sy * n + x] = hx('#dceeff');
          }
          if (viewK === 'Ringed Planet') {
            fillShape(g, 'planet', 43.5, 19 + Math.sin(t * 0.4) * 1.2, 4.6, 4.4, -0.3, (i, p) => (spaceM[i] ? (p === 2 ? HOLO[3] : HOLO[2]) : 0));
          } else if (viewK === 'Asteroid Belt') {
            for (let a = 0; a < 4; a++) {
              const ax = 39 + ((a * 3 + Math.floor(t * (2 + a * 0.5))) % 9), ay = 10 + a * 7;
              K.ell(g, ax, ay, 1.6, 1.3, (x, y) => (spaceM[y * n + x] ? HULL[3] : 0));
            }
          } else {
            for (let y = 8; y < 37; y++) for (let x = 39; x < 48; x++) {
              const w = Math.sin(y * 0.28 + t * 0.7 + x * 0.18);
              if (w > 0.35 && spaceM[y * n + x]) d[y * n + x] = mix(d[y * n + x], HOLO[2], (w - 0.35) * 0.65);
            }
          }

          // Top cadet silhouette inside holo-dome + aimable datapad/torch glow
          if (lightOn) {
            const sil = HULL[0], sx = 18.5, sy = 10 + (Math.sin(t * 0.8) > 0.5 ? 1 : 0);
            K.ell(g, sx, sy, 2.0, 2.0, () => sil);
            rect(g, Math.floor(sx) - 1, Math.floor(sy + 2), 2, 2, sil);
            K.ell(g, sx - 0.5, 16.5, 2.8, 2.6, () => sil);
            const lx = Math.round(23.5 + beamDX), ly = Math.round(12.5 + beamDY);
            X.line(g, sx + 1, 14, lx - 1, ly, (x, y) => put(g, x, y, sil));
            rect(g, lx - 1, ly - 1, 2, 2, HOLO[4]);
            put(g, lx + 1, ly, HOLO[3]);
          }
          // Lower pod cadet watching
          const shut = !on || (t % 4.5) > 4.3;
          K.ell(HL, 10, 32.5, 3.2, 3.0, (x, y, nx) => (nx < -0.3 ? HULL[1] : hx('#d8a080')));
          commitBox(g, HL, HULL[0], 6, 28, 14, 37);
          for (const ex of [9, 12]) { put(g, ex, 31, shut ? hx('#784c3c') : hx('#18101c')); if (!shut) put(g, ex, 32, HOLO[4]); }
          if (flip) mirror(g);
        };
      }

      // ===================== LEGENDARY 2: VECTOR BUNKS =====================
      if (leg && leg.id === 1) {
        const LR = leg.R;
        const gridK = wpick(LR, [['Cobalt & Gold', 36], ['Plasma Magenta', 34], ['Solar Overdrive', 30]]);
        const hudK = wpick(LR, [['Target Lock', 36], ['Telemetry Deck', 34], ['Iso-Grid Depth', 30]]);
        const scanK = wpick(LR, [['Vertical Sweep', 36], ['Radial Ping', 34], ['Dual Cross-Scan', 30]]);
        T(g, 'Grid', gridK); T(g, 'HUD Mode', hudK); T(g, 'Scanner', scanK); T(g, 'Bunks', woodK);

        const TR = {
          'Cobalt & Gold': {
            void: pal('#040714 #070e24 #0c1b3e #122c5c'),
            pri: pal('#0e3c68 #1c88d4 #34dcff #d0faff'),
            acc: pal('#6c3e0c #c88018 #ffc438 #fff6c8'),
          },
          'Plasma Magenta': {
            void: pal('#070516 #0e0a28 #1a1244 #2a1c64'),
            pri: pal('#104468 #2096d4 #46e4ff #d8fcff'),
            acc: pal('#681048 #cc2488 #ff52b8 #ffd6ee'),
          },
          'Solar Overdrive': {
            void: pal('#0d080a #181014 #2a1a1c #422826'),
            pri: pal('#6e3a0c #d48218 #ffbe3c #fff4c2'),
            acc: pal('#104c68 #22a4d4 #52ecff #dcfeff'),
          },
        }[gridK];
        const bg = new Uint32Array(n * n), wireM = new Uint8Array(n * n), g0 = { n, d: bg };

        // Pitch-dark deep obsidian-indigo void + Tron perspective floor grid
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          let c = y < 41 ? (y < 14 ? TR.void[0] : TR.void[1]) : TR.void[0];
          if (y >= 41) {
            const dy = y - 40;
            const horiz = dy === 1 || dy === 3 || dy === 6 || dy === 9;
            const persp = Math.abs((((x - 24.5) / (dy * 0.42 + 1.2)) % 3 + 3) % 3 - 1.5) < 0.22;
            if (horiz || persp) c = mix(TR.void[1], TR.pri[1], dy > 4 ? 0.65 : 0.42);
          } else if (hudK === 'Iso-Grid Depth') {
            if ((x % 10 === 0 && y > 3) || (y % 10 === 0 && x > 2 && x < 48)) c = TR.void[2];
          }
          bg[y * n + x] = c;
        }

        // Glow-halo vector line helper (crisp 1px soft bloom + razor-sharp hot core)
        const vline = (x0, y0, x1, y1, r = TR.pri) => {
          X.line(g0, x0, y0, x1, y1, (x, y) => {
            if (x < 0 || x >= n || y < 0 || y >= n) return;
            for (const [ox, oy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
              const nx = x + ox, ny = y + oy;
              if (nx >= 0 && nx < n && ny >= 0 && ny < n && !wireM[ny * n + nx]) {
                bg[ny * n + nx] = addPk(bg[ny * n + nx], r[0], 0.45);
              }
            }
          });
          X.line(g0, x0, y0, x1, y1, (x, y) => {
            if (x >= 0 && x < n && y >= 0 && y < n) { bg[y * n + x] = r[2]; wireM[y * n + x] = 1; }
          });
        };

        // Crisp HUD corner brackets & edge telemetry ticks
        for (const [cx, cy, dx, dy] of [[1, 1, 1, 1], [48, 1, -1, 1], [1, 48, 1, -1], [48, 48, -1, -1]]) {
          for (let s = 0; s < 4; s++) { put(g0, cx + dx * s, cy, TR.acc[2]); put(g0, cx, cy + dy * s, TR.acc[2]); }
        }
        for (let y = 8; y <= 38; y += 6) { put(g0, 1, y, TR.pri[1]); put(g0, 2, y, TR.acc[1]); }
        for (let x = 8; x <= 42; x += 6) put(g0, x, 1, TR.pri[1]);

        // Double-rail electric wireframe Bunk Beds (posts, decks, guard rail, ladder, doorway)
        vline(4, 5, 4, 46); vline(6, 5, 6, 46); vline(35, 5, 35, 46); vline(37, 5, 37, 46);
        vline(4, 18, 37, 18); vline(4, 21, 37, 21); vline(4, 38, 37, 38); vline(4, 41, 37, 41);
        vline(6, 12, 13, 12); vline(13, 12, 13, 18);
        vline(30, 16, 30, 46); vline(34, 16, 34, 46);
        for (let ry = 23; ry <= 43; ry += 5) vline(30, ry, 34, ry, TR.acc);
        // Right doorway holographic frame
        vline(41, 7, 41, 43, TR.pri); vline(41, 7, 47, 7, TR.pri); vline(44, 7, 44, 43, TR.acc);
        // Iso-depth truss lines
        if (hudK === 'Iso-Grid Depth') {
          vline(6, 21, 12, 26, TR.pri); vline(35, 21, 29, 26, TR.pri);
          vline(12, 26, 29, 26, TR.pri);
        }
        // Lower bunk wireframe bedding & pillow
        for (let x = 13; x < 35; x++) {
          const by = Math.round(35.5 - 3.3 * bump(x, 22, 8.5));
          bg[by * n + x] = TR.pri[2]; wireM[by * n + x] = 1;
          if ((x & 3) === 0) for (let y = by + 1; y < 38; y++) bg[y * n + x] = mix(bg[y * n + x], TR.pri[0], 0.7);
        }
        K.ell(g0, 10, 33, 3.2, 3.0, (x, y, nx, ny) => {
          const rr = Math.hypot(nx, ny);
          if (rr > 0.72) { wireM[y * n + x] = 1; return TR.pri[2]; }
          return TR.void[0];
        });

        let on = true, flick = -9, aimX = 24, aimY = 12;
        return (t) => {
          for (const tp of g.input.taps()) { void tp; on = !on; flick = t; }
          const dragging = g.input.down && g.input.inside;
          if (dragging) { aimX = clamp(mapX(g.input.x), 9, 36); aimY = clamp(g.input.y * n, 5, 20); }
          else { aimX = 24 + Math.sin(t * 1.1) * 2; aimY = 12 + Math.cos(t * 0.8) * 1; }
          const lightOn = on && !(t - flick < 0.28 && Math.floor((t - flick) * 26) % 2 === 1);
          d.set(bg);

          // Glowing Hard-Light Holo-Tent Dome in molten gold / neon accent
          for (let x = 7; x <= 33; x++) {
            const t0 = Math.round(17 - 11.5 * bump(x, 21, 12));
            if (lightOn) {
              for (let y = t0 + 1; y < 18; y++) {
                const rib = (x % 5 === 0) || (y % 4 === 0);
                const dd = Math.hypot(x - aimX, (y - aimY) * 1.15);
                const coreBoost = dd < 6.5 ? 0.42 : 0.16;
                d[y * n + x] = rib ? mix(TR.acc[1], TR.acc[3], coreBoost) : mix(TR.acc[0], TR.acc[2], coreBoost);
              }
              d[t0 * n + x] = TR.acc[3];
              if (t0 > 1) d[(t0 - 1) * n + x] = addPk(d[(t0 - 1) * n + x], TR.acc[1], 0.65);
            } else {
              d[t0 * n + x] = TR.pri[1];
            }
          }

          // Top kid vector silhouette + glowing laser-cone beam & targeting ticks
          if (lightOn) {
            const sx = 17.5, sy = 10 + (Math.sin(t * 0.8) > 0.5 ? 1 : 0);
            K.ell(g, sx, sy, 2.0, 2.0, (x, y, nx, ny) => (Math.hypot(nx, ny) > 0.5 ? TR.pri[3] : TR.void[0]));
            X.line(g, sx, sy + 2, sx, 17, (x, y) => put(g, x, y, TR.pri[2]));
            X.line(g, sx, 14, aimX - 1, aimY, (x, y) => put(g, x, y, TR.acc[2]));
            // Hard-light laser cone rays + rangefinder ticks
            for (const angR of [-0.36, 0, 0.34]) {
              for (let r = 2; r <= 9; r++) {
                const px = Math.round(aimX + Math.cos(angR) * r), py = Math.round(aimY + Math.sin(angR) * r);
                if (px > 7 && px < 34 && py > 5 && py < 18) d[py * n + px] = r < 5 ? TR.acc[3] : addPk(d[py * n + px], TR.acc[2], 0.55);
              }
            }
            K.ell(g, aimX, aimY, 1.5, 1.5, () => TR.acc[3]);
          } else {
            // Standby stealth Zzz vector glyph
            const zy = Math.round(28 - ((t * 3.2) % 6));
            K.blit(g, ZZZ_SPR, 14, zy, () => TR.pri[2]);
          }

          // HUD Mode dynamic elements (Target Lock brackets OR Telemetry equalizer)
          if (hudK === 'Target Lock') {
            const bx0 = dragging ? Math.round(aimX - 4) : 10, bx1 = dragging ? Math.round(aimX + 4) : 31;
            const by0 = dragging ? Math.round(aimY - 4) : 5, by1 = dragging ? Math.round(aimY + 4) : 17;
            for (const [cx, cy, dx, dy] of [[bx0, by0, 1, 1], [bx1, by0, -1, 1], [bx0, by1, 1, -1], [bx1, by1, -1, -1]]) {
              for (let s = 0; s < 3; s++) {
                const px = clamp(cx + dx * s, 2, 47), py = clamp(cy, 2, 47);
                d[py * n + px] = TR.acc[3];
                const qx = clamp(cx, 2, 47), qy = clamp(cy + dy * s, 2, 47);
                d[qy * n + qx] = TR.acc[3];
              }
            }
          } else if (hudK === 'Telemetry Deck') {
            for (let b = 0; b < 6; b++) {
              const barW = 1 + Math.floor((Math.sin(t * 4.2 + b * 1.3) * 0.5 + 0.5) * 4);
              const by = 11 + b * 4;
              for (let s = 0; s < barW; s++) put(g, 42 + s, by, s >= 3 ? TR.acc[3] : TR.pri[2]);
            }
          }

          // Live HUD Scanner Sweep illuminating wireframes bright white-hot!
          if (scanK === 'Vertical Sweep') {
            const sy = 2 + (Math.floor(t * 14) % 44);
            for (let x = 2; x < n - 2; x++) {
              const i = sy * n + x;
              d[i] = wireM[i] ? TR.pri[3] : addPk(d[i], TR.pri[1], 0.42);
              if (sy > 2) d[(sy - 1) * n + x] = addPk(d[(sy - 1) * n + x], TR.pri[0], 0.3);
            }
          } else if (scanK === 'Radial Ping') {
            const rad = ((t * 15) % 28) + 2;
            for (let k = 0; k < 36; k++) {
              const a = k * TAU / 36;
              const rx = Math.round(21 + Math.cos(a) * rad), ry = Math.round(14 + Math.sin(a) * rad);
              if (rx > 1 && rx < n - 2 && ry > 1 && ry < 46) d[ry * n + rx] = wireM[ry * n + rx] ? TR.acc[3] : addPk(d[ry * n + rx], TR.pri[2], 0.55);
            }
          } else {
            const sy = 3 + (Math.floor(t * 11) % 42), sx = 3 + (Math.floor(t * 13) % 42);
            for (let x = 2; x < n - 2; x++) d[sy * n + x] = wireM[sy * n + x] ? TR.acc[3] : addPk(d[sy * n + x], TR.pri[1], 0.35);
            for (let y = 2; y < 46; y++) d[y * n + sx] = wireM[y * n + sx] ? TR.acc[3] : addPk(d[y * n + sx], TR.acc[1], 0.35);
          }

          // Drag live crosshair reticle
          if (dragging) {
            const rx = Math.round(aimX), ry = Math.round(aimY);
            for (let s = -3; s <= 3; s++) if (Math.abs(s) > 1) { put(g, rx + s, ry, TR.acc[3]); put(g, rx, ry + s, TR.acc[3]); }
          }

          // Lower watcher cyber-visor eyes
          const shut = !on || (t % 4.5) > 4.3;
          put(g, 9, 32, shut ? TR.pri[0] : TR.acc[3]); put(g, 11, 32, shut ? TR.pri[0] : TR.acc[3]);
          if (flip) mirror(g);
        };
      }

      // ===================== LEGENDARY 3: DAMASCUS BUNKS =====================
      if (leg && leg.id === 2) {
        const LR = leg.R;
        const tempK = wpick(LR, [['Blue-Tempered', 36], ['Obsidian Forge', 34], ['Cryo-Steel', 30]]);
        const grainK = wpick(LR, [['Raindrop Whorl', 36], ['Wave Ladder', 34], ['Feather Fold', 30]]);
        const armK = wpick(LR, [['Riveted Bulkhead', 36], ['Blued Bevel', 34], ['Etched Forging', 30]]);
        T(g, 'Temper', tempK); T(g, 'Grain', grainK); T(g, 'Armor', armK); T(g, 'Covers', topK);

        const DM = {
          'Blue-Tempered': {
            st: pal('#0a0e18 #151e30 #27354e #465a78 #7d96b6 #c4d8f0 #f2f8ff'),
            gl: pal('#5c2208 #b85614 #ff9c2c #ffdc78 #fff8dc'),
            bevel: hx('#6698e0'),
          },
          'Obsidian Forge': {
            st: pal('#0e0a14 #1c1526 #30263e #504260 #847494 #c8bcd8 #f4efff'),
            gl: pal('#621014 #c42a22 #ff6434 #ffbc72 #fff2d4'),
            bevel: hx('#c47496'),
          },
          'Cryo-Steel': {
            st: pal('#08121c #122436 #223c54 #3e607c #729ab6 #b8daf0 #eefaff'),
            gl: pal('#104868 #2298cc #52e2ff #b4f6ff #f2feff'),
            bevel: hx('#68d8f0'),
          },
        }[tempK];
        const ST = DM.st, GL = DM.gl;
        const bgOn = new Uint32Array(n * n), bgOff = new Uint32Array(n * n);
        const steelM = new Uint8Array(n * n), sheenLUT = new Float32Array(n * n);

        // Precompute genuine folded Damascus steel grain field
        const grainVal = (x, y) => {
          if (grainK === 'Raindrop Whorl') {
            const cx = ((x % 14) - 7) * 0.6, cy = ((y % 12) - 6) * 0.6;
            const r = Math.hypot(cx, cy);
            return Math.sin(r * 2.2 + Math.sin(x * 0.25 + y * 0.2) * 1.4) * 0.5 + 0.5;
          } else if (grainK === 'Feather Fold') {
            const dx = Math.abs(x - 24.5);
            return Math.sin(dx * 0.72 + y * 0.35 + Math.sin(y * 0.45) * 1.4) * 0.5 + 0.5;
          }
          // Wave Ladder
          return Math.sin(x * 0.34 + y * 0.22 + Math.sin(y * 0.42 - x * 0.16) * 2.1) * 0.5 + 0.5;
        };

        const paintDamascus = (buf, on) => {
          const g0 = { n, d: buf };
          for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
            const i = y * n + x;
            const gv = grainVal(x, y);
            const underBunk = x > 5 && x < 35 && y > 20 && y < 38;
            let idx = gv > 0.78 ? 4 : gv > 0.52 ? 3 : gv > 0.25 ? 2 : 1;
            if (underBunk) idx = Math.max(0, idx - 1);
            if (y >= 43) idx = y === 43 ? 5 : Math.max(0, idx - 1);
            let c = ST[idx];
            if (on && y < 43 && !underBunk) {
              const dd = Math.hypot(x - 21, y - 13);
              if (dd < 17) c = mix(c, GL[2], Math.ceil(clamp(1 - dd / 17, 0, 1) * 4) / 4 * 0.42);
            }
            buf[i] = c;
            if (y < 43) { steelM[i] = 1; sheenLUT[i] = x * 0.65 + y * 0.55; }
          }

          // Armored bulkhead doorway on right with sharp forge/moonlight slit
          for (let y = 6; y < 44; y++) {
            buf[y * n + 40] = ST[5]; buf[y * n + 41] = ST[0];
            for (let x = 42; x < n; x++) {
              buf[y * n + x] = x < 44 ? (y > 8 ? GL[3] : GL[1]) : x === 44 ? ST[5] : ST[y % 8 === 0 ? 1 : 2];
            }
          }
          for (let x = 40; x < n; x++) buf[6 * n + x] = ST[5];
          // Sharp light wedge spilling across steel deck floor
          for (let y = 44; y < n; y++) {
            const s = (y - 43) / 6, a = 41 - s * 15, b = 45 - s * 6;
            for (let x = Math.max(0, Math.floor(a)); x < Math.min(n, b); x++) buf[y * n + x] = mix(buf[y * n + x], GL[2], 0.42);
          }

          // Heavy Forged Damascus Bunk Bed I-Beams with razor-sharp cold-silver bevels!
          const edgeCol = armK === 'Blued Bevel' ? mix(ST[5], DM.bevel, 0.5) : ST[6];
          for (let y = 4; y < 48; y++) {
            for (const px of [3, 35]) {
              const gv = grainVal(px, y);
              buf[y * n + px] = edgeCol;
              buf[y * n + px + 1] = gv > 0.55 ? ST[4] : ST[2];
              buf[y * n + px + 2] = ST[0];
              steelM[y * n + px] = steelM[y * n + px + 1] = steelM[y * n + px + 2] = 0;
            }
          }
          for (const dy of [18, 38]) {
            for (let x = 3; x <= 37; x++) {
              const gv = grainVal(x, dy);
              buf[dy * n + x] = edgeCol;
              buf[(dy + 1) * n + x] = (armK === 'Etched Forging' && x % 4 === 0) ? ST[6] : (gv > 0.5 ? ST[3] : ST[2]);
              buf[(dy + 2) * n + x] = ST[0];
              steelM[dy * n + x] = steelM[(dy + 1) * n + x] = steelM[(dy + 2) * n + x] = 0;
            }
          }
          // Rivets along steel girders
          if (armK === 'Riveted Bulkhead') {
            for (let x = 7; x < 34; x += 6) { buf[19 * n + x] = ST[6]; buf[39 * n + x] = ST[6]; }
            for (let y = 10; y < 42; y += 8) { buf[y * n + 46] = ST[5]; }
          }
          // Machined steel guard rail & ladder with cold specular sheen
          for (let x = 6; x <= 13; x++) { buf[12 * n + x] = ST[6]; buf[13 * n + x] = ST[2]; }
          for (let y = 12; y <= 18; y++) buf[y * n + 13] = ST[4];
          for (let y = 15; y < 47; y++) { buf[y * n + 30] = ST[5]; buf[y * n + 31] = ST[1]; buf[y * n + 34] = ST[5]; buf[y * n + 35] = ST[1]; }
          for (let ry = 22; ry < 45; ry += 5) for (let x = 31; x <= 33; x++) { buf[ry * n + x] = ST[6]; buf[(ry + 1) * n + x] = ST[1]; }

          // Lower armored bunk duvet & pillow
          for (let x = 12; x < 35; x++) {
            const h = Math.round(35.5 - 3.3 * bump(x, 22, 8.5));
            for (let y = h; y < 38; y++) {
              const gv = grainVal(x * 1.4, y * 1.4);
              buf[y * n + x] = y === h ? ST[5] : gv > 0.6 ? ST[3] : ST[1];
            }
          }
          K.ell(g0, 10, 35.8, 4.6, 2.0, (x, y, nx, ny) => (ny < -0.3 ? ST[5] : ST[3]));

          // Upper forged heat-shield tent glowing intensely from lantern within
          for (let x = 7; x < 34; x++) {
            const t0 = Math.round(17 - 11.5 * bump(x, 21, 11.8));
            for (let y = t0; y < 18; y++) {
              steelM[y * n + x] = 0;
              if (on) {
                const dd = Math.hypot(x - 23, (y - 12) * 1.15);
                const k = dd < 2.6 ? 4 : dd < 5.8 ? 3 : dd < 9.5 ? 2 : 1;
                const seam = ((x - 7) % 6 === 0 && y > t0 + 1);
                buf[y * n + x] = y === t0 ? ST[6] : seam ? GL[Math.max(0, k - 1)] : GL[k];
              } else {
                const gv = grainVal(x, y);
                buf[y * n + x] = y === t0 ? ST[5] : gv > 0.55 ? ST[2] : ST[1];
              }
            }
          }
        };
        paintDamascus(bgOn, true); paintDamascus(bgOff, false);

        const sparks = [];
        for (let k = 0; k < 8; k++) sparks.push([10 + Math.floor(LR() * 34), 4 + Math.floor(LR() * 20), LR.range(0, TAU)]);
        const HL = K.layer(n);
        let on = true, flick = -9, beamDX = 0, beamDY = 0, dragX = 24;

        return (t) => {
          for (const tp of g.input.taps()) { void tp; on = !on; flick = t; }
          const dragging = g.input.down && g.input.inside;
          if (dragging) {
            dragX = mapX(g.input.x);
            beamDX = clamp((dragX - 21) * 0.3, -4, 4);
            beamDY = clamp((g.input.y * n - 12) * 0.25, -3, 2);
          } else { beamDX *= 0.85; beamDY *= 0.85; }
          const lightOn = on && !(t - flick < 0.28 && Math.floor((t - flick) * 24) % 2 === 1);
          d.set(lightOn ? bgOn : bgOff);

          // Cold-silver metallic specular sheen sweeping diagonally across Damascus grain!
          const sweep = dragging ? dragX * 0.9 + 8 : ((t * 15) % 86) - 10;
          for (let y = 1; y < 43; y++) for (let x = 1; x < 40; x++) {
            const i = y * n + x;
            if (!steelM[i]) continue;
            const sh = bump(sheenLUT[i], sweep, 6.5);
            if (sh > 0.12) d[i] = addPk(d[i], ST[6], sh * 0.38);
          }

          // Top silhouette inside glowing forged tent + aimable lantern hotspot
          if (lightOn) {
            const sil = ST[0], sx = 18.5, sy = 10 + (Math.sin(t * 0.75) > 0.5 ? 1 : 0);
            K.ell(g, sx, sy, 2.0, 2.0, () => sil);
            rect(g, Math.floor(sx) - 1, Math.floor(sy + 2), 2, 2, sil);
            K.ell(g, sx - 0.5, 16.5, 2.8, 2.6, () => sil);
            const lx2 = Math.round(23.5 + beamDX), ly2 = Math.round(12.5 + beamDY);
            X.line(g, sx + 1, 14, lx2 - 1, ly2, (x, y) => put(g, x, y, sil));
            rect(g, lx2 - 1, ly2 - 1, 2, 2, GL[4]);
            put(g, lx2 + 1, ly2, GL[3]);
            // Floating forge sparks / heat glints
            for (let k = 0; k < sparks.length; k++) {
              const [px0, py0, ph] = sparks[k];
              const sy2 = 2 + ((py0 - Math.floor(t * 4.5 + ph * 2) + 400) % 16);
              const sx2 = clamp(px0 + Math.round(Math.sin(t * 3 + ph)), 6, 38);
              if (steelM[sy2 * n + sx2]) d[sy2 * n + sx2] = k % 2 ? GL[3] : GL[2];
            }
          } else {
            const zy = Math.round(29 - ((t * 3) % 6));
            K.blit(g, ZZZ_SPR, 14, zy, () => ST[5]);
          }
          // Tap spark burst
          if (t - flick < 0.55) {
            const age = t - flick;
            for (let k = 0; k < 8; k++) {
              const a = k * TAU / 8 + age * 2;
              const rx = Math.round(22 + Math.cos(a) * age * 18), ry = Math.round(13 + Math.sin(a) * age * 14);
              if (rx > 1 && rx < n - 2 && ry > 1 && ry < 44) d[ry * n + rx] = GL[4];
            }
          }

          // Lower watcher peeking up with sharp eye-glint
          const shut = !on || (t % 4.5) > 4.3;
          K.ell(HL, 10, 32.5, 3.2, 3.0, (x, y, nx) => (nx < -0.3 ? ST[1] : mix(hx('#d8a484'), ST[4], 0.25)));
          commitBox(g, HL, ST[0], 6, 28, 14, 37);
          for (const ex of [9, 12]) { put(g, ex, 31, shut ? hx('#5a3e38') : ST[0]); if (!shut) put(g, ex, 32, GL[4]); }
          if (flip) mirror(g);
        };
      }

      // ===================== STANDARD BUNK BEDS =====================
      const rf = rareOf(g, 'Bunk Beds', 'Glow Constellation', 'Teddy Lookout');
      T(g, 'Story', storyK); T(g, 'Covers', topK); T(g, 'Bunks', woodK); T(g, 'Room Edge', edgeK); T(g, 'Wall Art', decoK);
      T(g, 'Rare Find', rf.label);
      const W = NL_WALLS[wallK], sinkR = (h, s) => K.tones(hx(h)).map(c => mix(c, BB_AMB, s));
      const BW = sinkR(BB_WOODS[woodK], woodK === 'White' ? 0.5 : 0.38);
      const CV = hx(BB_COVERS[topK]), LOW = sinkR(BB_COVERS[lowK], 0.22);
      const PLL = sinkR('#e4e2ee', 0.12);
      const hairs = [K.tones(hx(hairH0)).map(c => mix(c, BB_AMB, 0.3)), K.tones(hx(hairH1)).map(c => mix(c, BB_AMB, 0.1))];
      const SK = [sinkR(sk0Hex, 0.2), sinkR(sk1Hex, 0.05)];
      const sx = Math.round(domeC) - 2, tX = sx + 5, tY = storyK === 'Bottom Fort' ? LOWB - 7.5 : TOP - 6.5;
      const domeTop = x => TOP - 1 - domeH * bump(x, domeC, domeW);
      const ladX = 31;
      const isMoonWin = edgeK === 'Moon Window';
      const EDGE_LIGHT = isMoonWin ? pal('#283c66 #4e70a8 #88b4e4 #cce4ff') : BB_HALL;

      const torchK = (x, y) => { const dd = Math.hypot(x + 0.5 - tX, (y + 0.5 - tY) * 1.2); return Math.ceil(clamp(1 - dd / 20, 0, 1) * 4) / 4; };
      const hallK = (x, y) => Math.ceil(clamp(1 - Math.hypot(x - DX, (y - 36) * 0.6) / 26, 0, 1) * 3) / 3;
      const lit = (c, x, y, on, k = 1) => {
        let v = mix(c, BB_AMB, 0.15);
        if (on) v = mix(v, BB_TORCH, torchK(x, y) * 0.3 * k);
        return mix(v, EDGE_LIGHT[2], hallK(x, y) * 0.22 * k);
      };

      const wallGlowM = new Uint8Array(n * n);
      const paint = on => {
        const bg = new Uint32Array(n * n), g0 = { n, d: bg };
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          let c;
          const underBunk = x > 4 && x < 36 && y > TOP + 2 && y < LOWB - 1;
          if (y < 43) c = underBunk ? W[1] : W[2];
          else if (y === 43) c = W[3];
          else c = K.hash(x >> 3, y, 5) < 0.3 ? hx('#181420') : hx('#201a28');
          if (on && y < 43) {
            if (storyK === 'Bottom Fort' && underBunk) {
              c = mix(c, mix(CV, BB_TORCH, 0.6), Math.ceil(clamp(1 - Math.hypot(x - 20, y - (LOWB - 8)) / 16, 0, 1) * 4) / 4 * 0.5);
            } else if (storyK !== 'Bottom Fort' && !underBunk) {
              c = mix(c, mix(CV, BB_TORCH, 0.6), Math.ceil(clamp(1 - Math.hypot(x + 0.5 - tX, (y + 0.5 - tY) * 1.1) / 19, 0, 1) * 5) / 5 * 0.4);
            }
          }
          if (y < 16 && x > 4 && x < 39) wallGlowM[y * n + x] = 1;
          bg[y * n + x] = c;
        }

        // Room right edge: Hall Door, Moon Window, String Lights, or Cat at Door
        if (isMoonWin) {
          for (let y = 7; y <= 34; y++) for (let x = DX; x < n - 1; x++) {
            const fr = x === DX || x === n - 2 || y === 7 || y === 34 || y === 20;
            bg[y * n + x] = fr ? W[3] : (y < 18 ? hx('#0c1836') : hx('#162850'));
          }
          K.ell(g0, DX + 5, 13, 2.3, 2.3, () => EDGE_LIGHT[3]);
          // Cool moonlight wedge across floor
          for (let y = 44; y < n; y++) {
            const s = (y - 43) / 6, a = DX - s * 16, b = n - 2 - s * 6;
            for (let x = Math.max(0, Math.floor(a)); x < Math.min(n, b); x++) bg[y * n + x] = mix(bg[y * n + x], EDGE_LIGHT[2], 0.34);
          }
        } else {
          for (let y = 7; y < 44; y++) {
            put(g0, DX - 1, y, W[3]);
            for (let x = DX; x < n; x++) {
              bg[y * n + x] = x < DX + gap ? (x === DX + (gap >> 1) && y > 9 ? mix(BB_HALL[2], BB_HALL[3], 0.3) : mix(BB_HALL[1], BB_HALL[2], 0.6))
                : x === DX + gap ? mix(W[3], BB_HALL[2], 0.5)
                : (y === 7 || (y > 10 && y < 40 && (x === DX + gap + 2 || y === 11 || y === 25 || y === 26 || y === 39)) ? W[1] : mix(W[2], BB_HALL[1], 0.12));
            }
          }
          rect(g0, DX - 1, 6, n - DX + 1, 1, W[3]);
          for (let y = 44; y < n; y++) {
            const s = (y - 43) / 6, a = DX - s * 16, b = DX + gap + 1 - s * 7;
            for (let x = Math.max(0, Math.floor(a)); x < Math.min(n, b); x++) bg[y * n + x] = mix(bg[y * n + x], BB_HALL[2], x < a + 1 ? 0.25 : 0.38);
          }
        }

        // Wall Art (5 distinct options!)
        if (decoK === 'Glow Stars') {
          for (const [gx, gy] of starList) {
            const c = on ? mix(BB_STAR, W[2], 0.35) : BB_STAR;
            put(g0, gx, gy, c); put(g0, gx - 1, gy, c); put(g0, gx + 1, gy, c); put(g0, gx, gy - 1, c); put(g0, gx, gy + 1, c);
          }
        } else if (decoK === 'Pennant') {
          const PC = sinkR(R2pen, 0.35);
          for (let y = 2; y < 7; y++) for (let x = penX; x < penX + 12 - (y - 2) * 2 - 1; x++) bg[y * n + x] = lit(y === 2 ? PC[3] : PC[2], x, y, on);
          rect(g0, penX - 1, 1, 1, 7, BW[1]);
        } else if (decoK === 'Rocket Poster') {
          const px = 8, py = 2;
          for (let y = py; y < py + 8; y++) for (let x = px; x < px + 7; x++) bg[y * n + x] = (x === px || x === px + 6 || y === py || y === py + 7) ? lit(BW[3], x, y, on) : hx('#121e3e');
          put(g0, px + 3, py + 2, hx('#e85a48')); put(g0, px + 3, py + 3, hx('#e8e4dc')); put(g0, px + 3, py + 4, hx('#e8e4dc')); put(g0, px + 2, py + 5, hx('#e85a48')); put(g0, px + 4, py + 5, hx('#e85a48')); put(g0, px + 3, py + 6, hx('#ffbe52'));
        } else if (decoK === 'Bunting') {
          const bCols = [hx('#d85c54'), hx('#e8b848'), hx('#5494c8'), hx('#58a47c')];
          for (let k = 0; k < 6; k++) {
            const bx = 6 + k * 5, by = 2 + (k === 2 || k === 3 ? 1 : 0), bc = lit(bCols[k % 4], bx, by, on);
            for (let r = 0; r < 3; r++) for (let c = r; c < 4 - r; c++) put(g0, bx + c, by + r, bc);
          }
        } else {
          // Dino glow stickers
          const sc = on ? mix(BB_STAR, W[2], 0.3) : BB_STAR;
          for (const [dx, dy] of [[9, 4], [29, 3]]) {
            rect(g0, dx, dy, 4, 2, sc); put(g0, dx + 3, dy - 1, sc); put(g0, dx + 4, dy - 1, sc); put(g0, dx - 1, dy + 1, sc); put(g0, dx, dy + 2, sc); put(g0, dx + 3, dy + 2, sc);
          }
        }

        // Bunk frame (classic or Treehouse gable roof!)
        const wood = (x, y, k) => lit(BW[k], x, y, on);
        for (let y = 4; y < 48; y++) for (const px of [3, 36]) { bg[y * n + px] = wood(px, y, y === 4 ? 4 : 3); bg[y * n + px + 1] = wood(px + 1, y, y === 4 ? 3 : 1); }
        if (woodK === 'Treehouse') {
          X.line(g0, 2, 7, 20, 1, (x, y) => { put(g0, x, y, wood(x, y, 3)); put(g0, x, y + 1, wood(x, y + 1, 1)); });
          X.line(g0, 20, 1, 38, 7, (x, y) => { put(g0, x, y, wood(x, y, 3)); put(g0, x, y + 1, wood(x, y + 1, 1)); });
        }
        for (let x = 5; x < 36; x++) bg[(TOP + 3) * n + x] = wood(x, TOP + 3, 0);

        // Lower bunk
        const PL = sinkR('#c8cce0', 0.4);
        for (let y = LOWB - 2; y < LOWB; y++) for (let x = 5; x < 36; x++) bg[y * n + x] = lit(PL[1], x, y, on);
        if (storyK === 'Bottom Fort') {
          // Glowing draped sheet curtain turning lower bunk into a secret fort!
          const CVd = K.tones(CV).map(c => mix(c, BB_AMB, 0.55));
          for (let y = TOP + 3; y < LOWB; y++) for (let x = 6; x < 30; x++) {
            const isDoor = x >= 26 && y > TOP + 8;
            if (isDoor) continue;
            if (on) {
              const dd = Math.hypot(x - 18, (y - (LOWB - 8)) * 1.1);
              const k = dd < 3 ? 5 : dd < 6 ? 4 : dd < 10 ? 3 : 2;
              let c = k === 5 ? BB_TORCH : mix(mix(CV, BB_AMB, 0.25), mix(CV, BB_TORCH, 0.78), (k - 1) / 3);
              if (x % 6 === 0) c = mix(c, CV, 0.35);
              bg[y * n + x] = c;
            } else {
              bg[y * n + x] = lit(x % 6 === 0 ? CVd[1] : CVd[2], x, y, false);
            }
          }
        } else {
          K.ell(g0, 9.5, LOWB - 2.4, 5.2, 2.2, (x, y, nx, ny) => lit(ny < -0.35 ? PLL[3] : ny > 0.5 ? PLL[1] : PLL[2], x, y, on, 1.4));
          const lowTop = x => LOWB - 2.5 - 3.4 * bump(x, 21, 8.5) - 2 * bump(x, 31, 4.5);
          for (let x = 12; x < 36; x++) {
            const t0 = Math.round(lowTop(x));
            for (let y = t0; y < LOWB; y++) {
              let c = y <= t0 ? mix(LOW[3], EDGE_LIGHT[3], 0.3) : (x - 12) % 7 === 6 ? LOW[1] : LOW[2];
              if (x >= 34 && y > t0) c = mix(LOW[2], EDGE_LIGHT[2], 0.3);
              if (storyK === 'Double Glow' && on && x >= 15 && x <= 23 && y <= t0 + 3) c = mix(c, BB_TORCH, 0.45);
              bg[y * n + x] = lit(c, x, y, on);
            }
          }
        }
        for (let y = LOWB; y < LOWB + 3; y++) for (let x = 5; x < 36; x++) bg[y * n + x] = wood(x, y, y === LOWB ? 4 : y === LOWB + 2 ? 1 : 2);

        // Top bunk
        for (let x = 5; x < 36; x++) bg[(TOP - 1) * n + x] = lit(PL[1], x, TOP - 1, on);
        if (storyK === 'Bottom Fort') {
          // Flat duvet up top while top kid peeks down over rail
          for (let x = 12; x < 35; x++) {
            const t0 = Math.round(TOP - 2.2 - 2.5 * bump(x, 22, 8));
            for (let y = t0; y < TOP; y++) bg[y * n + x] = lit(y === t0 ? LOW[3] : LOW[2], x, y, on);
          }
        } else {
          const CVd = K.tones(CV).map(c => mix(c, BB_AMB, 0.55));
          for (let x = 6; x < 36; x++) {
            const t0 = Math.round(domeTop(x)); if (t0 > TOP - 2 && x > 12) continue;
            for (let y = Math.min(t0, TOP - 2); y < TOP; y++) {
              let c;
              if (on) {
                const dd = Math.hypot(x + 0.5 - tX, (y + 0.5 - tY) * 1.25), beam = x > tX && Math.abs((y + 0.5 - tY) - (x + 0.5 - tX) * -0.2) < (x - tX) * 0.32 + 0.8;
                let k = dd < 2.2 ? 5 : dd < 4.5 ? 4 : dd < 7.5 ? 3 : dd < 11 ? 2 : 1;
                if (beam && k < 4) k++;
                c = k === 5 ? BB_TORCH : mix(mix(CV, BB_AMB, 0.25), mix(CV, BB_TORCH, 0.75), (k - 1) / 3);
                if (y === t0 && k < 4) c = mix(c, BB_TORCH, 0.25);
              } else c = lit(y === t0 ? CVd[3] : CVd[2], x, y, false);
              if ((x === Math.round(domeC - domeW * 0.35) || x === Math.round(domeC + domeW * 0.4)) && y > t0 + 1) c = on ? mix(c, CV, 0.35) : CVd[1];
              bg[y * n + x] = c;
            }
          }
        }
        for (let y = TOP; y < TOP + 3; y++) for (let x = 5; x < 36; x++) bg[y * n + x] = wood(x, y, y === TOP ? 4 : y === TOP + 2 ? 1 : 2);
        K.ell(g0, 8.5, TOP - 2.3, 3.2, 1.6, (x, y, nx, ny) => lit(ny < -0.3 ? PLL[3] : PLL[2], x, y, on, 1.4));
        for (let x = 5; x < 12; x++) { bg[(TOP - 7) * n + x] = wood(x, TOP - 7, 3); bg[(TOP - 6) * n + x] = wood(x, TOP - 6, 1); }
        for (let y = TOP - 7; y < TOP; y++) { bg[y * n + 11] = wood(11, y, 3); bg[y * n + 12] = wood(12, y, 1); }
        // Ladder
        for (let y = TOP - 4; y < 48; y++) for (const lx of [ladX, ladX + 5]) bg[y * n + lx] = wood(lx, y, 3);
        for (let ry = TOP + 6; ry < 46; ry += 6) for (let x = ladX + 1; x < ladX + 5; x++) { bg[ry * n + x] = wood(x, ry, 3); bg[(ry + 1) * n + x] = wood(x, ry + 1, 1); }
        return bg;
      };

      const bgOn = paint(true), bgOff = paint(false);
      const HL = K.layer(n), SL = K.layer(n);
      const SIL = mix(mix(CV, BB_AMB, 0.25), BB_AMB, 0.5), TB = hx('#3a3440');

      const head = (cx, cy, r, sk, hr, on, shut, lookDown) => {
        K.ell(HL, cx, cy, r, r * 0.95, (x, y, nx, ny) => {
          const hairM = nx < -0.32 + ny * 0.25 || (ny < -0.8 && nx < 0.2);
          const c = lit(hairM ? hr[2] : nx > 0.4 ? sk[3] : sk[2], x, y, on, 1.8);
          return nx > 0.62 && !hairM ? mix(c, EDGE_LIGHT[3], 0.3) : c;
        });
        commitBox(g, HL, mix(sk[0], BB_AMB, 0.4), cx - r - 1, cy - r - 1, cx + r + 1, cy + r + 1);
        const ey = Math.floor(cy - 1.2), EC = hx('#1a1018'), EW = mix(hx('#e8e4ec'), BB_AMB, 0.25);
        for (const ex of [Math.floor(cx - 0.4), Math.floor(cx + 2.2)]) {
          if (shut) put(g, ex, ey + 1, mix(sk[0], EC, 0.5));
          else if (lookDown) { put(g, ex, ey, EW); put(g, ex, ey + 1, EC); }
          else { put(g, ex, ey, EC); put(g, ex, ey + 1, EW); }
        }
      };

      const silhouette = (bob, aimDX, aimDY) => {
        const hy = (storyK === 'Bottom Fort' ? LOWB - 9.5 : TOP - 8.5) + bob;
        const baseX = storyK === 'Bottom Fort' ? 15 : sx;
        const baseY = storyK === 'Bottom Fort' ? LOWB - 1 : TOP;
        const tx2 = clamp(Math.round(baseX + 5 + aimDX), baseX + 2, baseX + 9);
        const ty2 = clamp(Math.round(tY + aimDY), hy - 1, baseY - 3);
        K.ell(SL, baseX + 0.5, hy, 2.2, 2.2, () => SIL);
        K.ell(SL, baseX - 2, hy - 0.6, 1, 1, () => SIL);
        rect(SL, baseX, Math.floor(hy + 2), 2, 2, SIL);
        K.ell(SL, baseX + 0.5, baseY - 0.8, 3.2, 3.8, () => SIL);
        X.line(SL, baseX + 2, baseY - 3.5, tx2 - 1, ty2 + 0.5, (x, y) => { put(SL, x, y, SIL); put(SL, x, y + 1, SIL); });
        for (let y = Math.floor(hy - 3); y < baseY; y++) for (let x = baseX - 5; x <= tx2 + 1; x++) {
          const i = y * n + x;
          if (x < 0 || x >= n || y < 0 || !SL.d[i]) continue;
          if (storyK === 'Bottom Fort' || y > domeTop(x) + 0.5) d[i] = SIL;
          SL.d[i] = 0;
        }
        rect(g, tx2 - 2, ty2, 2, 1, TB); put(g, tx2, ty2, BB_TORCH);
        if (Math.abs(aimDX) > 0.4 || Math.abs(aimDY) > 0.4) {
          // Aimed torch hot spot moves inside the tent!
          K.ell(g, tx2 + 2, ty2 - 0.5, 2.5, 2.0, (x, y) => {
            if (x >= 0 && x < n && y >= 0 && y < baseY && (storyK === 'Bottom Fort' || y > domeTop(x))) return addPk(d[y * n + x], BB_TORCH, 0.38);
            return 0;
          });
        }
      };

      let on = true, flick = -9, starBoostT = -9, catPerkT = -9, aimDX = 0, aimDY = 0, dragWX = 20, dragWY = 7;

      return (t) => {
        for (const tp of g.input.taps()) {
          const tx = mapX(tp.x), ty = tp.y * n;
          if (ty < 9 && tx < 38 && on) {
            starBoostT = t;
          } else if (tx >= DX - 2 && on) {
            catPerkT = t; flick = t;
          } else {
            on = !on; flick = t;
          }
        }
        const dragging = g.input.down && g.input.inside;
        if (dragging) {
          const px = mapX(g.input.x), py = g.input.y * n;
          aimDX = clamp((px - tX) * 0.28, -3, 4);
          aimDY = clamp((py - tY) * 0.25, -3, 3);
          dragWX = px; dragWY = py;
        } else {
          aimDX *= 0.82; aimDY *= 0.82;
        }
        const flickering = on && t - flick < 0.32 && Math.floor((t - flick) * 24) % 2 === 1;
        const lightOn = on && !flickering;
        d.set(lightOn ? bgOn : bgOff);

        // Glow star supercharge ripple when tapped
        const sb = t - starBoostT;
        if (sb >= 0 && sb < 2.2) {
          const a = 1 - sb / 2.2;
          for (const [gx, gy] of starList) {
            const c = mix(BB_STAR, BB_TORCH, a * 0.85);
            put(g, gx, gy, c); put(g, gx - 1, gy, c); put(g, gx + 1, gy, c); put(g, gx, gy - 1, c); put(g, gx, gy + 1, c);
            if (Math.floor(sb * 8) % 2 === 0) { put(g, gx - 1, gy - 1, BB_STAR); put(g, gx + 1, gy + 1, BB_STAR); }
          }
        }

        // Fairy string lights draped along top bunk rail & doorway
        if (edgeK === 'String Lights') {
          const bCols = [hx('#ffd878'), hx('#ff9aa8'), hx('#98d8f8'), hx('#ffd878')];
          for (let k = 0; k < 8; k++) {
            const bx = 5 + k * 5, by = TOP + 2 + (k % 2);
            const tw = 0.65 + 0.35 * Math.sin(t * 2.8 + k * 1.4);
            put(g, bx, by, mix(bCols[k % 4], BB_TORCH, tw * 0.5));
          }
        }

        // Curious cat silhouette sitting in the hall light doorway!
        if (edgeK === 'Cat at Door') {
          const perk = (t - catPerkT >= 0 && t - catPerkT < 1.2) ? -1 : 0;
          const cx = DX + 1, cy = 41 + perk, cc = hx('#16101c');
          K.ell(g, cx, cy + 1, 2.2, 2.6, () => cc);
          K.ell(g, cx, cy - 2, 1.8, 1.6, () => cc);
          put(g, cx - 1, cy - 4, cc); put(g, cx + 1, cy - 4, cc);
          put(g, cx - 1, cy - 2, BB_HALL[3]); put(g, cx + 1, cy - 2, BB_HALL[3]);
          // Flicking tail
          put(g, cx - 2, cy + 2, cc); put(g, cx - 3, cy + 1 + (Math.sin(t * 2.4) > 0 ? -1 : 0), cc);
        }

        // Story-specific animations
        if (storyK === 'Midnight Snack') {
          // Pulley string & little snack basket bobbing beside ladder
          const py = TOP + 5 + Math.round((Math.sin(t * 1.1) * 0.5 + 0.5) * 9);
          for (let y = TOP + 1; y < py; y++) put(g, 28, y, hx('#c8bfa8'));
          rect(g, 26, py, 5, 3, lit(hx('#b87c44'), 27, py, lightOn, 1.5));
          put(g, 27, py - 1, lit(hx('#f0d8a8'), 27, py - 1, lightOn, 1.6)); put(g, 29, py - 1, lit(hx('#d86054'), 29, py - 1, lightOn, 1.6));
        }

        if (storyK === 'Shadow Puppets' && lightOn) {
          // Animated shadow-puppet bunny ears / flapping bird on upper wall
          const px = 11 + Math.round(Math.sin(t * 1.2) * 1.5), py = 8, ear = Math.sin(t * 3.6) > 0 ? 0 : 1;
          const sc = mix(W[0], BB_AMB, 0.5);
          K.ell(g, px, py, 2.6, 2.0, (x, y) => (wallGlowM[y * n + x] ? sc : 0));
          X.line(g, px - 1, py - 1, px - 2, py - 5 + ear, (x, y) => { if (wallGlowM[y * n + x]) put(g, x, y, sc); });
          X.line(g, px + 1, py - 1, px + 2, py - 5 - ear, (x, y) => { if (wallGlowM[y * n + x]) put(g, x, y, sc); });
        }

        if (lightOn) silhouette(Math.sin(t * 0.7) > 0.55 ? 1 : 0, aimDX, aimDY);

        // Drag spotlight beam sweeping on wall above tent
        if (dragging && lightOn && dragWY < 15) {
          K.ell(g, dragWX, dragWY, 4.2, 3.5, (x, y) => (wallGlowM[y * n + x] ? addPk(d[y * n + x], BB_TORCH, 0.3) : 0));
        }

        // Kids' heads & reactions
        const shut = !on || (t % 4.6) > 4.4;
        if (storyK === 'Bottom Fort') {
          // Top kid peeks over the bunk edge looking down at the fort below!
          head(16, TOP - 5.2, 3.2, SK[0], hairs[0], lightOn, shut, true);
        } else {
          head(10, LOWB - 5.6, 3.4, SK[1], hairs[1], lightOn, shut, false);
          if (storyK === 'Double Glow' && lightOn) {
            // Little handheld glowing screen/book in lower bunk!
            rect(g, 17, LOWB - 6, 4, 3, BB_TORCH);
            put(g, 18, LOWB - 5, mix(BB_TORCH, hx('#98d8f8'), 0.45));
          }
        }
        if (!on) {
          // Pretending to sleep: tiny Zzz rises!
          const zy = Math.round(LOWB - 11 - ((t * 3) % 6));
          K.blit(g, ZZZ_SPR, 13, zy, () => BB_STAR);
        }
        // ---- Rare Find visual art (Bunk Beds)
        if (rf.tier === 1) {
          // Rare · Glow Constellation: shimmering golden constellation lines & pulsing glow-stars across ceiling!
          const tw = 0.55 + 0.45 * Math.sin(t * 3.8);
          const cLine = mix(hx('#5a86b8'), hx('#ffe888'), tw * 0.55);
          X.line(g, 6, 4, 13, 6, cLine); X.line(g, 13, 6, 20, 3, cLine); X.line(g, 20, 3, 28, 6, cLine); X.line(g, 28, 6, 35, 3, cLine);
          for (const [sx, sy] of [[6, 4], [13, 6], [20, 3], [28, 6], [35, 3]]) {
            put(g, sx, sy, hx('#fffbe0'));
            put(g, sx - 1, sy, hx('#ffe270')); put(g, sx + 1, sy, hx('#ffe270'));
            put(g, sx, sy - 1, hx('#ffe270')); put(g, sx, sy + 1, hx('#ffe270'));
          }
        } else if (rf.tier === 2) {
          // Secret · Teddy Lookout: cute little plush teddy bear perched on the top bunk guardrail peering over!
          const tx2 = 24, ty2 = TOP - 4 + (flickering ? 1 : 0);
          // Ears & head
          put(g, tx2 - 2, ty2 - 3, hx('#8c562c')); put(g, tx2 + 2, ty2 - 3, hx('#8c562c'));
          K.ell(g, tx2, ty2 - 1, 2.4, 2.2, (x, y, nx, ny) => (ny > 0.25 ? hx('#d8a870') : hx('#a86c3a')));
          put(g, tx2 - 1, ty2 - 1, hx('#161018')); put(g, tx2 + 1, ty2 - 1, hx('#161018'));
          put(g, tx2, ty2, hx('#2a1814'));
          // Cozy paws gripping the rail & tiny red bow!
          rect(g, tx2 - 2, ty2 + 1, 5, 3, hx('#9a6032'));
          put(g, tx2 - 2, ty2 + 2, hx('#d8a870')); put(g, tx2 + 2, ty2 + 2, hx('#d8a870'));
          rect(g, tx2 - 1, ty2 + 1, 3, 1, hx('#d83c44'));
        }
        if (flip) mirror(g);
      };
    },
  });

  // =========================================================================================================
  // 3. COT MOBILE
  // =========================================================================================================
  const CM_AMB = hx('#120e24'), CM_LAMP = hx('#ffc890');
  const CM_PALETTES = {
    'Peach Pastel': {
      wall: pal('#1a1424 #2a1e2e #3e2c38 #584048 #7a5a56 #a07a68'),
      felt: { moon: '#f8e08a', cloud: '#f2f6fa', star: '#fad478', bird: ['#f8b8c4', '#b8dcf0'], boat: '#f4e8d2', planet: '#f6c884' },
    },
    'Lilac Dream': {
      wall: pal('#16122a #20193a #2e244c #40325e #564674 #70608a'),
      felt: { moon: '#fae496', cloud: '#f0f2fc', star: '#ffd88a', bird: ['#f4b6d4', '#b6d4f8'], boat: '#eee4f8', planet: '#f2b8d8' },
    },
    'Sage Oat': {
      wall: pal('#121a1e #1a2628 #263632 #36483e #4e6250 #6c8064'),
      felt: { moon: '#f4e2b8', cloud: '#f2eee6', star: '#f0cc98', bird: ['#f0bca4', '#d4e2dc'], boat: '#ece4d0', planet: '#e8c494' },
    },
    'Sky Brights': {
      wall: pal('#10142a #18203a #222e4c #30405e #445672 #5e7088'),
      felt: { moon: '#ffd454', cloud: '#dcf0ff', star: '#ffbc6c', bird: ['#ff9c90', '#9ee0c4'], boat: '#ffe8a8', planet: '#ffa878' },
    },
    'Honey Dusk': {
      wall: pal('#1c121e #2c1b26 #442a30 #623e3a #885a46 #b27e58'),
      felt: { moon: '#ffdf80', cloud: '#faf0e4', star: '#ffc470', bird: ['#f8a888', '#c8dcf0'], boat: '#f6e2c0', planet: '#f4b870' },
    },
  };
  const CM_WOODS = { White: '#d8d2cc', Pine: '#c09060', Sage: '#88a894', Walnut: '#7a5034', Wicker: '#c89e64' };
  const CM_SETS = {
    'Mixed Felt': ['moon', 'cloud', 'bird'],
    'Starry Night': ['moon', 'star', 'cloud', 'star'],
    'Little Birds': ['bird', 'cloud', 'bird'],
    'Paper Boats': ['boat', 'cloud', 'boat'],
    'Solar Planets': ['planet', 'moon', 'star', 'planet'],
  };
  const CM_HAND = [K.spr(['#.#.', '####', '.###']), K.spr(['.#.#', '####', '###.']), K.spr(['....', '.##.', '.##.'])];

  add({
    name: 'Cot Mobile', countTraits: ["Mobile","Nursery","Rare Find"], seed: 0, sizes: [50], fps: 12,
    interactive: 'Tap an ornament to make it bob, chime, and sparkle (the baby waves!); hold & drag left/right to spin the mobile by hand.',
    recipe: 'A cosy lamp-lit nursery cot with a turning mobile of felt moons, birds, origami boats, or ringed planets drifting above a reaching baby. Nurseries vary from warm bunting and storybook cloud murals to moonlit windows and draped canopies. Tap any charm to chime and bounce it, or hold and drag to spin the mobile yourself.',
    make(R, U, g) {
      const { n, d } = g;
      const leg = legOf(g, 'Cot Mobile', ['Nebula Cradle', 'Bioluminescent Reef', 'Helios Spire']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');

      const seed = R.int(1, 99999);
      const mobileK = chooseU(g, mixU(seed, 51), 'Mixed Felt', [['Mixed Felt', 30], ['Starry Night', 22], ['Little Birds', 18], ['Paper Boats', 16], ['Solar Planets', 14]]);
      const nurseryK = chooseU(g, mixU(seed, 57), 'Lamp Glow', [['Lamp Glow', 32], ['Bunting Wall', 24], ['Nursery Window', 22], ['Cloud Mural', 14], ['Canopy Drape', 8]]);
      const palK = chooseU(g, mixU(seed, 62), 'Peach Pastel', [['Peach Pastel', 32], ['Lilac Dream', 22], ['Sage Oat', 20], ['Sky Brights', 16], ['Honey Dusk', 10]]);
      const woodK = choose(g, R, 'White', [['White', 34], ['Pine', 24], ['Sage', 16], ['Walnut', 14], ['Wicker', 12]]);
      const blankK = choose(g, R, 'Knitted', [['Knitted', 34], ['Striped', 22], ['Star Patch', 18], ['Quilted', 14], ['Plush Bear', 12]]);
      const flip = g.home ? false : R.bool(0.45);
      const Ly = g.home ? 18 : R.int(13, 24);
      const RAIL = g.home ? 30 : R.int(29, 31), BOT = RAIL + 13, FLOOR = 44;
      const MX = g.home ? 25 : R.int(24, 27), RR = g.home ? 11.5 : R.range(10.5, 12), RY = 1.6, HY = 12, ARM = HY - 4;
      const blK = g.home ? 0 : R.int(0, 3);
      const drOff = g.home ? 1 : R.int(1, 3);
      const drapeX = g.home ? 29 : R.int(24, 31);
      const skHex = g.home ? '#e0a888' : R.pick(['#e0a888', '#c08a68', '#9a6448', '#e8b898']);
      const hrHex = g.home ? '#6a4428' : R.pick(['#6a4428', '#2a2024', '#a8743a', '#c8a060']);
      const sleeveHex = g.home ? '#a8c8e8' : R.pick(['#a8c8e8', '#e8b8c4', '#f0e0a0', '#c0e0c0', '#e8e4dc']);
      const spin0 = (g.home ? 1 : R.sign()) * 0.3;
      const set = CM_SETS[mobileK];
      const hangBase = [];
      for (let k = 0; k < set.length; k++) {
        hangBase.push({ a: k * TAU / set.length + R.range(-0.2, 0.2), L: R.range(2.6, 4.8), kind: set[k], tw: R.range(0.4, 0.8) * R.sign(), ph: R.range(0, TAU) });
      }

      const mapX = ux => (flip ? (1 - ux) * n : ux * n);

      // ===================== LEGENDARY 1: NEBULA CRADLE =====================
      if (leg && leg.id === 0) {
        const LR = leg.R;
        const nebK = wpick(LR, [['Carina Gold', 36], ['Lagoon Cyan', 34], ['Crimson Pillars', 30]]);
        const orbK = wpick(LR, [['Ringed Moons', 36], ['Comet Fleet', 34], ['Eclipse Trio', 30]]);
        const skyEK = wpick(LR, [['Meteor Shower', 36], ['Cosmic Aurora', 34], ['Pulsar Flares', 30]]);
        T(g, 'Nebula', nebK); T(g, 'Orbitals', orbK); T(g, 'Sky Event', skyEK); T(g, 'Blanket', blankK);

        const NB = {
          'Carina Gold': {
            sp: pal('#050716 #0b0e28 #171842 #2c2062 #4a2a84'),
            cl: pal('#6e3616 #be6c24 #f8b246 #ffe494 #fffbe0'),
            pl: pal('#2a1c42 #684458 #b87e58 #eab874 #fff0be'),
            ring: pal('#8a6838 #d8b268 #ffeaac'),
            rim: pal('#141a36 #2c3866 #6888c8 #cce4ff #ffffff'),
          },
          'Lagoon Cyan': {
            sp: pal('#040918 #08122c #102046 #1e3268 #3a246c'),
            cl: pal('#14506a #2492b0 #54dcf0 #b2f8ff #f0feff'),
            pl: pal('#122444 #24507a #3c8eb4 #7cd4e8 #d8fcff'),
            ring: pal('#583074 #b858a8 #ffaae8'),
            rim: pal('#0e1c34 #224468 #48a4d4 #a8ecff #f4feff'),
          },
          'Crimson Pillars': {
            sp: pal('#0c0514 #180a26 #2a103e #461858 #6c2468'),
            cl: pal('#781c3a #c83c5c #ff7a84 #ffc4b0 #fff4dc'),
            pl: pal('#2c1026 #6c243a #b84a4e #f29468 #ffe2a8'),
            ring: pal('#8c5a28 #e0a64c #fff0b4'),
            rim: pal('#1a1028 #3c224c #945288 #ffc4dc #fff4f8'),
          },
        }[nebK];
        const bg = new Uint32Array(n * n), spaceM = new Uint8Array(n * n), frontM = new Uint8Array(n * n), g0 = { n, d: bg };

        // Swirling deep-space nebula clouds (calm dark space around focal planet & orbitals)
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          const i = y * n + x;
          const sw = Math.sin(x * 0.13 + y * 0.08 + Math.sin(y * 0.15 - x * 0.07) * 1.8);
          const sw2 = Math.cos(x * 0.17 - y * 0.13 + sw * 1.2);
          const band = Math.exp(-((y - 12 - (x - 24) * 0.34 + sw * 3.8) ** 2) / 38);
          let c = NB.sp[clamp(Math.floor((sw * 0.5 + 0.5) * 2.4), 0, 2)];
          if (band > 0.32) c = mix(c, NB.sp[4], (band - 0.32) * 0.78);
          if (band > 0.55 && sw2 > 0.05) {
            const k = clamp(Math.floor((band - 0.52) * 5 + sw2), 0, 2);
            c = mix(c, NB.cl[k], 0.48);
          }
          if (y >= 44) c = mix(NB.sp[0], NB.sp[1], 0.6);
          else spaceM[i] = 1;
          bg[i] = c;
        }
        // Crisp background starfield
        const stars = [];
        for (let k = 0; k < 36; k++) {
          const sx = 1 + Math.floor(LR() * 48), sy = 1 + Math.floor(LR() * 32);
          stars.push([sx, sy, LR.range(0, TAU)]);
          bg[sy * n + sx] = k % 4 === 0 ? NB.cl[3] : NB.rim[3];
        }

        // Giant Ringed Exoplanet framed cleanly in upper-left nebula with open space beside mobile!
        const pCx = 11.5, pCy = 10.5, pR = 5.6;
        const drawRingHalf = (front) => {
          for (let y = 1; y < 22; y++) for (let x = 0; x < 24; x++) {
            const dx = x + 0.5 - pCx, dy = y + 0.5 - pCy;
            const ru = dx * 0.9 + dy * 0.43, rv = -dx * 0.43 + dy * 0.9;
            if (front ? rv < 0 : rv >= 0) continue;
            const e = (ru / 10.8) ** 2 + (rv / 2.6) ** 2;
            const inner = (ru / 6.9) ** 2 + (rv / 1.5) ** 2;
            if (e <= 1 && inner >= 1) {
              const gap = Math.abs(e - 0.72) < 0.055;
              if (!gap) bg[y * n + x] = e > 0.8 ? NB.ring[2] : e > 0.58 ? NB.ring[1] : NB.ring[0];
            }
          }
        };
        drawRingHalf(false);
        for (let y = Math.max(0, Math.floor(pCy - pR - 1)); y <= Math.min(24, Math.ceil(pCy + pR + 1)); y++) {
          for (let x = Math.max(0, Math.floor(pCx - pR - 1)); x <= Math.min(24, Math.ceil(pCx + pR + 1)); x++) {
            const dx = (x + 0.5 - pCx) / pR, dy = (y + 0.5 - pCy) / pR;
            const r2 = dx * dx + dy * dy;
            if (r2 > 1) continue;
            const band = Math.sin((dy * 0.9 - dx * 0.35) * 9);
            const litAmt = dx * 0.65 - dy * 0.55;
            const rim = r2 > 0.76 && litAmt > 0.08;
            const k = rim ? 4 : litAmt > 0.35 ? 3 : litAmt > -0.05 ? (band > 0.2 ? 3 : 2) : litAmt > -0.45 ? 1 : 0;
            bg[y * n + x] = NB.pl[k];
          }
        }
        drawRingHalf(true);

        // Starlight-rimmed obsidian-astral cradle cot
        const cw = (x, y, k) => { if (x >= 0 && x < n && y >= 0 && y < n) { bg[y * n + x] = NB.rim[k]; frontM[y * n + x] = 1; spaceM[y * n + x] = 0; } };
        for (let y = 31; y < 43; y++) for (let x = 7; x < 44; x++) {
          const stardust = K.hash(x, y, seed + 9) > 0.965;
          bg[y * n + x] = stardust ? NB.rim[2] : NB.sp[0];
          spaceM[y * n + x] = 0;
        }
        // Baby head with cosmic starlight rim-glow
        const SK = K.tones(hx(skHex)).map(c => mix(c, NB.sp[1], 0.14)), HL = K.layer(n);
        K.ell(HL, 12.5, 29, 3.6, 3.4, (x, y, nx, ny) => {
          if (y >= 30) return 0;
          if (ny < -0.65) return NB.rim[4];
          return nx < -0.35 ? mix(hx('#2a1e38'), NB.rim[2], 0.25) : mix(SK[3], NB.cl[3], 0.22);
        });
        commitBox(g0, HL, NB.sp[0], 7, 24, 18, 29);
        put(g0, 12, 28, NB.sp[0]); put(g0, 14, 28, NB.sp[0]);
        for (const px of [4, 44]) {
          for (let y = 26; y < 49; y++) { cw(px, y, 3); cw(px + 1, y, 1); cw(px + 2, y, 0); }
          cw(px, 25, 4); cw(px + 1, 25, 3); cw(px + 1, 24, 4);
        }
        for (let x = 7; x < 44; x++) { cw(x, 30, 4); cw(x, 31, 2); cw(x, 43, 3); cw(x, 44, 0); }
        for (let x = 9; x < 43; x += 3) for (let y = 32; y < 43; y++) cw(x, y, x < 22 ? 2 : 1);
        // Starlight curved mobile arm (positioned cleanly right of the ringed planet!)
        const hubX = 29;
        for (let y = 7; y < 26; y++) { cw(45, y, 3); cw(46, y, 1); }
        for (let x = hubX - 1; x <= 45; x++) { cw(x, 6, 4); cw(x, 7, 2); }

        const oKinds = orbK === 'Ringed Moons' ? ['planet', 'moon', 'planet'] : orbK === 'Comet Fleet' ? ['rocket', 'star', 'moon'] : ['moon', 'star', 'planet'];
        const charms = oKinds.map((kind, k) => ({ a: k * TAU / 3, kind, L: 3.8 + (k % 2) * 1.4, ph: k * 2.1 }));
        let ang = 0, angV = 0.42, lastDragX = null, bursts = [], bobV = [0, 0, 0];

        return (t, dt) => {
          for (const tp of g.input.taps()) {
            const tx = mapX(tp.x), ty = tp.y * n;
            angV += 2.6;
            bobV = [1.6, 1.6, 1.6];
            bursts.push({ x: tx, y: ty, t0: t }); if (bursts.length > 5) bursts.shift();
          }
          const dragging = g.input.down && g.input.inside;
          if (dragging) {
            const px = mapX(g.input.x);
            if (lastDragX !== null) angV = clamp((px - lastDragX) * 0.45, -4.5, 4.5);
            lastDragX = px;
          } else { lastDragX = null; angV += (0.42 - angV) * 0.07; }
          ang += angV * dt;
          for (let k = 0; k < 3; k++) bobV[k] *= 0.9;
          d.set(bg);

          // Twinkling stars & Pulsar 4-point flares
          for (let k = 0; k < stars.length; k += 3) {
            const [sx, sy, ph] = stars[k];
            const tw = Math.sin(t * 3.1 + ph);
            if (spaceM[sy * n + sx] && tw > 0.5) {
              d[sy * n + sx] = NB.cl[4];
              if (skyEK === 'Pulsar Flares' && tw > 0.82 && sx > 1 && sx < n - 2 && sy > 1 && sy < 30) {
                d[sy * n + sx - 1] = NB.rim[3]; d[sy * n + sx + 1] = NB.rim[3];
                d[(sy - 1) * n + sx] = NB.rim[3]; d[(sy + 1) * n + sx] = NB.rim[3];
              }
            }
          }
          // Sky Events: Meteor Shower or Cosmic Aurora
          if (skyEK === 'Meteor Shower') {
            for (let m = 0; m < 2; m++) {
              const ph = (t * 0.55 + m * 0.52) % 1;
              const mx = 44 - ph * 38, my = 2 + ph * 19 + m * 5;
              for (let s = 0; s < 6; s++) {
                const rx = Math.round(mx + s * 1.1), ry = Math.round(my - s * 0.6);
                if (rx >= 1 && rx < n - 1 && ry >= 1 && ry < 30 && spaceM[ry * n + rx]) {
                  d[ry * n + rx] = s === 0 ? NB.cl[4] : mix(d[ry * n + rx], NB.cl[3], (6 - s) / 7);
                }
              }
            }
          } else if (skyEK === 'Cosmic Aurora') {
            for (let x = 22; x < 45; x++) {
              const ay = Math.round(5 + Math.sin(x * 0.25 + t * 1.4) * 2.0);
              for (let dy = 0; dy < 3; dy++) {
                if (spaceM[(ay + dy) * n + x]) d[(ay + dy) * n + x] = addPk(d[(ay + dy) * n + x], NB.cl[2], (3 - dy) * 0.14);
              }
            }
          }

          // Orbiting starlight hub ring
          for (let k = 0; k < 18; k++) {
            const th = k * TAU / 18 + ang;
            const rx = Math.round(hubX + Math.cos(th) * 9.5), ry = Math.round(11 + Math.sin(th) * 1.5);
            if (rx >= 0 && rx < n && ry >= 0 && ry < n) d[ry * n + rx] = k % 2 ? NB.rim[3] : NB.cl[3];
          }
          K.ell(g, hubX, 9.5, 2.0, 2.0, (x, y, nx, ny) => (nx * nx + ny * ny < 0.4 ? NB.cl[4] : NB.cl[2]));

          // Revolving planetary / eclipse / comet mobile charms with crisp dark rim separation
          const lift = clamp(Math.abs(angV) * 0.4, 0, 1.6);
          const P = charms.map((c, idx) => {
            const a = c.a + ang, z = Math.sin(a), px = hubX + Math.cos(a) * (9.5 + lift), py = 11 + z * 1.5;
            const cy = py + c.L + 2.5 + Math.sin(t * 8 + idx) * bobV[idx];
            return { c, z, px, py, cy, idx };
          }).sort((p, q) => p.z - q.z);
          const CL = K.layer(n);
          for (const p of P) {
            X.line(g, hubX, 10, p.px, p.py, (x, y) => put(g, x, y, NB.rim[3]));
            for (let y = Math.round(p.py); y < Math.round(p.cy - 2); y += 2) put(g, Math.round(p.px), y, NB.cl[3]);
            fillShape(CL, p.c.kind, p.px, p.cy, 4.1, 4.1, p.c.kind === 'planet' ? -0.25 : 0, (i, part, u, v) => {
              if (orbK === 'Eclipse Trio' && p.idx === 1) {
                const rr = Math.hypot(u, v);
                return rr > 0.62 ? NB.cl[4] : NB.sp[0];
              }
              if (part === 2) return NB.cl[4];
              if (part === 3 || part === 4) return NB.rim[4];
              return u < -0.1 ? NB.cl[4] : v < 0 ? NB.cl[3] : NB.pl[3];
            });
            commitBox(g, CL, NB.sp[0], p.px - 6, p.cy - 6, p.px + 6, p.cy + 6);
          }

          // Tap expanding stardust burst
          for (const b of bursts) {
            const age = t - b.t0; if (age < 0 || age > 1.6) continue;
            const rad = age * 10;
            for (let k = 0; k < 8; k++) {
              const a = k * TAU / 8 + age * 1.4;
              const rx = Math.round(b.x + Math.cos(a) * rad), ry = Math.round(b.y + Math.sin(a) * rad - age * 2);
              if (rx > 0 && rx < n - 1 && ry > 0 && ry < 32) d[ry * n + rx] = k % 2 ? NB.cl[4] : NB.rim[4];
            }
          }

          // Reaching baby hand with starlight rim-glow
          const hx2 = 18 + Math.round(Math.sin(t * 1.2) * 1), hy2 = 24;
          X.line(g, 17, 29, hx2, hy2, (x, y) => { if (!frontM[y * n + x]) put(g, x, y, mix(SK[3], NB.rim[3], 0.35)); });
          K.blit(g, CM_HAND[Math.abs(angV) > 1 ? Math.floor(t * 6) % 2 : 0], hx2 - 1, hy2 - 2, () => NB.cl[4]);
          if (flip) mirror(g);
        };
      }

      // ===================== LEGENDARY 2: BIOLUMINESCENT REEF =====================
      if (leg && leg.id === 1) {
        const LR = leg.R;
        const bioK = wpick(LR, [['Abyssal Cyan', 38], ['Coral Pearl', 34], ['Moonlit Violet', 28]]);
        const creaK = wpick(LR, [['Jellyfish', 40], ['Lantern Fish', 32], ['Sea & Stars', 28]]);
        const currK = wpick(LR, [['Kelp Forest', 38], ['Bubble Stream', 34], ['Caustic Beams', 28]]);
        T(g, 'Glow', bioK); T(g, 'Creatures', creaK); T(g, 'Current', currK); T(g, 'Cot', 'Driftwood');

        const BIO = {
          'Abyssal Cyan': { sea: pal('#050d1e #081830 #0e2646 #183a62 #265480'), gl: pal('#1c5874 #389eb8 #68dce8 #b8f6fc #eefeff'), acc: hx('#ff9aa8') },
          'Coral Pearl': { sea: pal('#100a1e #1c1434 #2a204e #3c306c #52448a'), gl: pal('#7a2844 #cc5678 #ff94ae #ffcce0 #fff2f8'), acc: hx('#78d8e4') },
          'Moonlit Violet': { sea: pal('#0a0a24 #14143c #20205a #32327c #4848a0'), gl: pal('#3e3288 #7464cc #a89af4 #d8d0ff #f6f4ff'), acc: hx('#74d8dc') },
        }[bioK];
        const bg = new Uint32Array(n * n), seaM = new Uint8Array(n * n), frontM = new Uint8Array(n * n), g0 = { n, d: bg };
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          let c = BIO.sea[clamp(Math.floor((1 - y / 46) * 4), 0, 3)];
          if (currK === 'Caustic Beams' && y < 44) {
            const beam = Math.sin(x * 0.25 + y * 0.12);
            if (beam > 0.55) c = mix(c, BIO.sea[4], (beam - 0.55) * 0.9);
          }
          if (y >= 44) c = mix(BIO.sea[2], hx('#7a8ca0'), 0.25);
          else seaM[y * n + x] = 1;
          bg[y * n + x] = c;
        }
        // Swaying kelp silhouettes in background
        if (currK === 'Kelp Forest') {
          for (const kx of [6, 14, 38, 46]) {
            for (let y = 10; y < 45; y++) {
              const x = Math.round(kx + Math.sin(y * 0.28 + kx) * 1.5);
              if (x >= 0 && x < n) { bg[y * n + x] = BIO.sea[1]; bg[y * n + Math.min(n - 1, x + 1)] = BIO.sea[0]; }
            }
          }
        }
        // Carved driftwood-and-pearl cradle cot
        const DR = pal('#1c2636 #34465c #58708c #88a4be #c8dcf0');
        const cw = (x, y, k) => { if (x >= 0 && x < n && y >= 0 && y < n) { bg[y * n + x] = DR[k]; frontM[y * n + x] = 1; seaM[y * n + x] = 0; } };
        for (let y = 31; y < 43; y++) for (let x = 7; x < 44; x++) bg[y * n + x] = BIO.sea[0];
        const SK = K.tones(hx(skHex)).map(c => mix(c, BIO.sea[1], 0.18)), HL = K.layer(n);
        K.ell(HL, 12.5, 29, 3.6, 3.4, (x, y, nx) => (y >= 30 ? 0 : nx < -0.35 ? hx('#2a2038') : mix(SK[3], BIO.gl[3], 0.22)));
        commitBox(g0, HL, BIO.sea[0], 7, 24, 18, 29);
        put(g0, 12, 28, BIO.sea[0]); put(g0, 14, 28, BIO.sea[0]);
        for (const px of [4, 44]) { for (let y = 26; y < 49; y++) { cw(px, y, 3); cw(px + 1, y, 2); cw(px + 2, y, 1); } cw(px + 1, 25, 4); }
        for (let x = 7; x < 44; x++) { cw(x, 30, 4); cw(x, 31, 2); cw(x, 43, 3); cw(x, 44, 1); }
        for (let x = 9; x < 43; x += 3) for (let y = 32; y < 43; y++) cw(x, y, 2);
        // Coral-branch curved mobile arm
        for (let y = 7; y < 26; y++) { cw(45, y, 3); cw(46, y, 1); }
        for (let x = 24; x <= 45; x++) { cw(x, 6, 4); cw(x, 7, 2); }

        const cShapes = creaK === 'Jellyfish' ? ['jelly', 'jelly', 'jelly'] : creaK === 'Lantern Fish' ? ['fish', 'jelly', 'fish'] : ['star', 'jelly', 'fish'];
        const charms = cShapes.map((kind, k) => ({ a: k * TAU / 3, kind, L: 3.5 + (k % 2) * 1.2, ph: k * 2.1 }));
        const bubbles = [];
        for (let k = 0; k < 12; k++) bubbles.push([4 + Math.floor(LR() * 42), Math.floor(LR() * 40), LR.range(2.5, 5.5)]);
        let ang = 0, angV = 0.35, lastDragX = null, tapBubbles = [];

        return (t, dt) => {
          for (const tp of g.input.taps()) {
            const tx = mapX(tp.x), ty = tp.y * n;
            angV += 2.2;
            for (let k = 0; k < 5; k++) tapBubbles.push({ x: tx + ((k - 2) * 2), y: ty, t0: t, sp: 4 + (k % 3) * 1.8 });
            if (tapBubbles.length > 15) tapBubbles.splice(0, tapBubbles.length - 15);
          }
          const dragging = g.input.down && g.input.inside;
          if (dragging) {
            const px = mapX(g.input.x);
            if (lastDragX !== null) angV = clamp((px - lastDragX) * 0.4, -3.5, 3.5);
            lastDragX = px;
          } else { lastDragX = null; angV += (0.35 - angV) * 0.07; }
          ang += angV * dt;
          d.set(bg);

          // Rising glowing bubbles
          const bCount = currK === 'Bubble Stream' ? bubbles.length : 5;
          for (let k = 0; k < bCount; k++) {
            const [bx, by, sp] = bubbles[k];
            const y = (by - Math.floor(t * sp) + 440) % 42;
            const x = clamp(bx + Math.round(Math.sin(t * 2 + k)), 1, n - 2);
            if (seaM[y * n + x]) d[y * n + x] = BIO.gl[3];
          }
          for (const tb of tapBubbles) {
            const age = t - tb.t0; if (age < 0 || age > 2.4) continue;
            const x = Math.round(tb.x + Math.sin(age * 6) * 1.4), y = Math.round(tb.y - age * tb.sp);
            if (x >= 1 && x < n - 1 && y >= 1 && y < 42) d[y * n + x] = BIO.gl[4];
          }
          // Glowing bioluminescent mobile creatures + soft halo
          const P = charms.map((c, idx) => {
            const a = c.a + ang, z = Math.sin(a), px = 25 + Math.cos(a) * 11, py = 11 + z * 1.6;
            const cy = py + c.L + 2 + Math.sin(t * 2.2 + c.ph) * 1.2;
            return { c, z, px, py, cy, idx };
          }).sort((p, q) => p.z - q.z);
          for (const p of P) {
            // Soft 2-step bioluminescent glow halo without harsh circular disc
            const cx0 = Math.round(p.px), cy0 = Math.round(p.cy);
            for (let y = Math.max(0, cy0 - 6); y <= Math.min(n - 1, cy0 + 6); y++) {
              for (let x = Math.max(0, cx0 - 6); x <= Math.min(n - 1, cx0 + 6); x++) {
                const i = y * n + x; if (!seaM[i]) continue;
                const d2 = (x - cx0) * (x - cx0) + (y - cy0) * (y - cy0);
                if (d2 < 20) d[i] = addPk(d[i], BIO.gl[2], 0.2);
                else if (d2 < 36) d[i] = addPk(d[i], BIO.gl[1], 0.14);
              }
            }
            X.line(g, 25, 10, p.px, p.py, (x, y) => put(g, x, y, BIO.gl[2]));
            for (let y = Math.round(p.py); y < Math.round(p.cy - 2); y += 2) put(g, Math.round(p.px), y, BIO.gl[3]);
            const alt = p.idx === 1;
            fillShape(g, p.c.kind, p.px, p.cy, 4.6, 4.6, 0, (i, part, u, v) => {
              if (part === 3) return BIO.sea[0];
              if (alt) return part === 2 ? BIO.gl[4] : mix(BIO.acc, BIO.gl[4], v < -0.2 ? 0.55 : 0.2);
              return part === 2 ? BIO.gl[4] : v < -0.2 ? BIO.gl[4] : BIO.gl[3];
            });
          }
          const hx2 = 18 + Math.round(Math.sin(t * 1.2) * 1), hy2 = 24;
          X.line(g, 17, 29, hx2, hy2, (x, y) => { if (!frontM[y * n + x]) put(g, x, y, mix(SK[3], BIO.gl[3], 0.25)); });
          K.blit(g, CM_HAND[Math.abs(angV) > 1 ? Math.floor(t * 6) % 2 : 0], hx2 - 1, hy2 - 2, () => BIO.gl[4]);
          if (flip) mirror(g);
        };
      }

      // ===================== LEGENDARY 3: HELIOS SPIRE =====================
      if (leg && leg.id === 2) {
        const LR = leg.R;
        const sailK = wpick(LR, [['Solar Diamonds', 34], ['Aero Gliders', 33], ['Helio Rings', 33]]);
        const atmK = wpick(LR, [['Azure Zenith', 34], ['Dawn Citadel', 33], ['Emerald Canopy', 33]]);
        const spireK = wpick(LR, [['Sky Turbines', 34], ['Garden Terraces', 33], ['Twin Arches', 33]]);
        T(g, 'Atmosphere', atmK); T(g, 'Sails', sailK); T(g, 'Spire', spireK); T(g, 'Cot', 'Ceramic Alloy');

        const SP = {
          'Azure Zenith': {
            sky: pal('#09264c #12487c #2478b0 #58b4dc #a8e6f8'),
            cer: pal('#283e54 #6484a0 #b4cce0 #e8f4fc #ffffff'),
            tl: pal('#0a626e #14bca8 #4cf0dc #c8fff8'),
            sun: pal('#c87c14 #ffba34 #ffe88a #fffce0'),
            leaf: pal('#145a46 #24986a #58cc8c'),
          },
          'Dawn Citadel': {
            sky: pal('#141c46 #34346c #784c78 #cc7e68 #f8cb92'),
            cer: pal('#343450 #767898 #c4c8d8 #eef0f8 #ffffff'),
            tl: pal('#0e6478 #18bcc8 #5cf0ee #d0fffe'),
            sun: pal('#c86418 #ffa438 #ffe08a #fffbe0'),
            leaf: pal('#1c5a4a #349872 #68cc94'),
          },
          'Emerald Canopy': {
            sky: pal('#072436 #104a5c #227e8c #52b8be #9ee8e4'),
            cer: pal('#24404c #608694 #b2ced4 #e8f6f6 #ffffff'),
            tl: pal('#0a6a6c #1cc8b4 #5ef4de #d4fff8'),
            sun: pal('#c48818 #fcc440 #ffea94 #fffde0'),
            leaf: pal('#12543e #249860 #5ad284'),
          },
        }[atmK];
        const bg = new Uint32Array(n * n), skyM = new Uint8Array(n * n), frontM = new Uint8Array(n * n), g0 = { n, d: bg };

        // Sunlit solarpunk sky-vault gradient (deep zenith at top so white/teal sails pop!)
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          const i = y * n + x;
          if (y < 44) {
            const k = clamp(Math.floor((y / 38) * 4.2), 0, 4);
            bg[i] = SP.sky[k];
            skyM[i] = 1;
          } else {
            bg[i] = y === 44 ? SP.tl[2] : (y === 45 ? SP.cer[2] : SP.cer[1]);
          }
        }
        // Gleaming distant curved white ceramic-alloy sky-spires & emerald sky-gardens
        const drawSpire = (cx, w, topY) => {
          for (let y = topY; y < 44; y++) {
            const hw = Math.max(1, Math.round(w * (0.28 + 0.72 * ((y - topY) / (44 - topY)) ** 0.7)));
            for (let x = Math.max(0, cx - hw); x <= Math.min(n - 1, cx + hw); x++) {
              const isEdge = x === cx - hw, isGlass = Math.abs(x - cx) <= 1 && y > topY + 2 && y % 2 === 0;
              bg[y * n + x] = isGlass ? SP.tl[2] : isEdge ? SP.cer[4] : x < cx ? SP.cer[3] : SP.cer[2];
            }
          }
        };
        drawSpire(7, 5, 6);
        drawSpire(43, 6, 4);

        if (spireK === 'Twin Arches') {
          // High soaring curved white ceramic sky-arch framing the sails cleanly above!
          for (let x = 3; x < 47; x++) {
            const ay = Math.round(2 + ((x - 24.5) ** 2) * 0.017);
            if (ay >= 1 && ay < 28) {
              bg[ay * n + x] = SP.cer[4]; bg[(ay + 1) * n + x] = SP.tl[2];
            }
          }
          for (let x = 3; x <= 12; x++) { bg[22 * n + x] = SP.leaf[2]; bg[23 * n + x] = SP.leaf[1]; }
          for (let x = 37; x <= 47; x++) { bg[20 * n + x] = SP.leaf[2]; bg[21 * n + x] = SP.leaf[1]; }
        } else if (spireK === 'Garden Terraces') {
          drawSpire(25, 6, 13);
          for (const [tx0, tx1, ty] of [[2, 13, 18], [36, 48, 16], [18, 32, 25]]) {
            for (let x = tx0; x <= tx1; x++) {
              bg[ty * n + x] = SP.cer[4]; bg[(ty + 1) * n + x] = SP.cer[2];
              bg[(ty - 1) * n + x] = (x % 2) ? SP.leaf[2] : SP.leaf[1];
              if (x % 3 === 0 && ty + 2 < 32) bg[(ty + 2) * n + x] = SP.leaf[0];
            }
          }
          for (let y = 18; y < 32; y++) { bg[y * n + 40] = SP.tl[2]; bg[y * n + 41] = SP.tl[3]; }
        } else {
          // Sky Turbines: sleek white spire on left-center with spinning blades!
          drawSpire(15, 4, 10);
          for (let x = 3; x <= 12; x++) { bg[24 * n + x] = SP.leaf[2]; bg[25 * n + x] = SP.leaf[1]; }
        }

        // Sculpted Aerodynamic White Ceramic-Alloy Cot with glowing teal energy-glass panels!
        const pc = (x, y, c) => { if (x >= 0 && x < n && y >= 0 && y < n) { bg[y * n + x] = c; frontM[y * n + x] = 1; skyM[y * n + x] = 0; } };
        for (let y = 31; y < 43; y++) for (let x = 7; x < 44; x++) {
          bg[y * n + x] = y > 38 ? SP.tl[0] : SP.cer[0];
          skyM[y * n + x] = 0;
        }
        // Baby peeking over smooth ceramic rim
        const SK = K.tones(hx(skHex)).map(c => mix(c, SP.sky[2], 0.08)), HL = K.layer(n);
        K.ell(HL, 12.5, 29, 3.6, 3.3, (x, y, nx, ny) => (y >= 30 ? 0 : ny < -0.6 ? SP.cer[4] : nx < -0.38 ? hx('#4e362c') : SK[3]));
        commitBox(g0, HL, SP.cer[0], 7, 24, 18, 29);
        put(g0, 12, 28, SP.cer[0]); put(g0, 14, 28, SP.cer[0]);
        // Curved white ceramic corner pylons with teal energy core
        for (const px of [4, 44]) {
          for (let y = 26; y < 47; y++) { pc(px, y, SP.cer[4]); pc(px + 1, y, y % 4 === 0 ? SP.tl[2] : SP.cer[3]); pc(px + 2, y, SP.cer[1]); }
          pc(px, 25, SP.cer[4]); pc(px + 1, 25, SP.tl[3]);
        }
        // Aerodynamic white rails & glowing teal energy-glass slat panels
        for (let x = 7; x < 44; x++) {
          pc(x, 30, SP.cer[4]); pc(x, 31, SP.tl[2]); pc(x, 42, SP.cer[3]); pc(x, 43, SP.tl[3]);
        }
        for (let x = 9; x < 43; x += 3) for (let y = 32; y < 42; y++) {
          pc(x, y, y === 36 || y === 37 ? SP.tl[2] : SP.cer[3]);
          if (x + 1 < 43 && (y === 36 || y === 37)) pc(x + 1, y, SP.tl[1]);
        }
        // Sweeping cantilevered ceramic-alloy mobile arm with teal conduit
        for (let y = 7; y < 26; y++) { pc(45, y, SP.cer[4]); pc(46, y, SP.cer[1]); }
        for (let x = 24; x <= 45; x++) { pc(x, 6, SP.cer[4]); pc(x, 7, SP.tl[2]); }

        const charms = [
          { a: 0, L: 3.4, ph: 0 },
          { a: TAU / 3, L: 4.5, ph: 2.1 },
          { a: 2 * TAU / 3, L: 3.9, ph: 4.2 },
        ];
        const motes = [];
        for (let k = 0; k < 10; k++) motes.push([4 + Math.floor(LR() * 42), 3 + Math.floor(LR() * 24), LR.range(0, TAU)]);
        const CL = K.layer(n);
        let ang = 0, angV = 0.42, lastDragX = null, surgeT = -9, pulses = [];

        return (t, dt) => {
          for (const tp of g.input.taps()) {
            const tx = mapX(tp.x), ty = tp.y * n;
            angV += 2.6;
            surgeT = t;
            pulses.push({ x: tx, y: ty, t0: t }); if (pulses.length > 5) pulses.shift();
          }
          const dragging = g.input.down && g.input.inside;
          if (dragging) {
            const px = mapX(g.input.x);
            if (lastDragX !== null) angV = clamp((px - lastDragX) * 0.45, -4.5, 4.5);
            lastDragX = px;
          } else { lastDragX = null; angV += (0.42 - angV) * 0.08; }
          ang += angV * dt;
          d.set(bg);

          // Spinning sky-turbine blades on distant spire
          if (spireK === 'Sky Turbines') {
            for (let b = 0; b < 3; b++) {
              const ba = t * 1.4 + b * TAU / 3;
              X.line(g, 15, 10, 15 + Math.cos(ba) * 5.5, 10 + Math.sin(ba) * 5.5, (x, y) => {
                if (x >= 0 && x < n && y >= 0 && y < 30) d[y * n + x] = SP.cer[4];
              });
            }
            put(g, 15, 10, SP.tl[3]);
          }

          // Floating golden-teal solar motes & distant tiny sky-glider
          for (let k = 0; k < motes.length; k++) {
            const [mx, my, ph] = motes[k];
            const rx = clamp(Math.round(mx + Math.sin(t * 0.9 + ph) * 2), 1, n - 2);
            const ry = clamp(Math.round(my + Math.cos(t * 1.2 + ph) * 1.5), 1, 29);
            if (skyM[ry * n + rx]) d[ry * n + rx] = k % 2 ? SP.sun[3] : SP.tl[3];
          }
          const gx = 2 + (Math.floor(t * 6) % 44), gy = 5 + Math.round(Math.sin(t * 1.5));
          if (skyM[gy * n + gx]) { put(g, gx, gy, SP.cer[4]); put(g, gx - 1, gy, SP.tl[3]); }

          // Levitating glowing teal energy-glass hub ring
          const surge = t - surgeT < 0.6;
          for (let k = 0; k < 18; k++) {
            const th = k * TAU / 18 + ang;
            const rx = Math.round(25 + Math.cos(th) * 10.5), ry = Math.round(11 + Math.sin(th) * 1.6);
            if (rx >= 0 && rx < n && ry >= 0 && ry < n) d[ry * n + rx] = surge ? SP.tl[3] : SP.tl[2];
          }
          K.ell(g, 25, 9.5, 2.2, 2.2, (x, y, nx, ny) => (nx * nx + ny * ny < 0.45 ? SP.sun[3] : SP.tl[2]));

          // Floating solar-sail charms with crisp ceramic-slate silhouette outline!
          const lift = clamp(Math.abs(angV) * 0.45, 0, 2.0);
          const P = charms.map((c, idx) => {
            const a = c.a + ang, z = Math.sin(a), px = 25 + Math.cos(a) * (10.5 + lift), py = 11 + z * 1.6;
            const cy = py + c.L + 2.2 + Math.sin(t * 2.4 + c.ph) * 0.9;
            return { c, z, px, py, cy, idx };
          }).sort((p, q) => p.z - q.z);

          for (const p of P) {
            X.line(g, 25, 10, p.px, p.py, (x, y) => put(g, x, y, SP.tl[2]));
            for (let y = Math.round(p.py); y < Math.round(p.cy - 2); y += 2) put(g, Math.round(p.px), y, SP.tl[3]);

            if (sailK === 'Solar Diamonds') {
              const cx = p.px, cy = p.cy, rx = 4.2, ry = 4.8;
              for (let y = Math.max(0, Math.floor(cy - ry)); y <= Math.min(n - 1, Math.ceil(cy + ry)); y++) {
                for (let x = Math.max(0, Math.floor(cx - rx)); x <= Math.min(n - 1, Math.ceil(cx + rx)); x++) {
                  const u = (x + 0.5 - cx) / rx, v = (y + 0.5 - cy) / ry;
                  const md = Math.abs(u) + Math.abs(v);
                  if (md <= 1) {
                    CL.d[y * n + x] = md > 0.78 ? SP.cer[4] : md < 0.36 ? SP.sun[3] : (u < 0 ? SP.tl[3] : SP.tl[2]);
                  }
                }
              }
            } else if (sailK === 'Aero Gliders') {
              const kind = p.idx === 1 ? 'star' : 'bird';
              fillShape(CL, kind, p.px, p.cy, 4.5, 4.3, 0, (i, part, u) => (part === 2 ? SP.tl[3] : part === 4 ? SP.sun[2] : u < 0 ? SP.cer[4] : SP.cer[3]));
            } else {
              K.ell(CL, p.px, p.cy, 4.3, 4.3, (x, y, nx, ny) => {
                const rr = Math.hypot(nx, ny);
                if (rr > 0.7) return nx < 0 ? SP.cer[4] : SP.tl[2];
                if (rr < 0.44) return SP.sun[3];
                return 0;
              });
              for (let s = -4; s <= 4; s++) put(CL, Math.round(p.px + s), Math.round(p.cy), SP.tl[3]);
            }
            commitBox(g, CL, SP.cer[0], p.px - 6, p.cy - 6, p.px + 6, p.cy + 6);
          }

          // Tap solar energy pulse rings
          for (const pl of pulses) {
            const age = t - pl.t0; if (age < 0 || age > 1.5) continue;
            const rad = age * 10;
            for (let k = 0; k < 10; k++) {
              const a = k * TAU / 10 + age;
              const rx = Math.round(pl.x + Math.cos(a) * rad), ry = Math.round(pl.y + Math.sin(a) * rad);
              if (rx > 0 && rx < n - 1 && ry > 0 && ry < 32) d[ry * n + rx] = k % 2 ? SP.tl[3] : SP.sun[3];
            }
          }

          // Reaching baby hand
          const hx2 = 18 + Math.round(Math.sin(t * 1.2) * 1), hy2 = 24;
          X.line(g, 17, 29, hx2, hy2, (x, y) => { if (!frontM[y * n + x]) put(g, x, y, SK[3]); });
          K.blit(g, CM_HAND[Math.abs(angV) > 1 ? Math.floor(t * 6) % 2 : 0], hx2 - 1, hy2 - 2, () => SP.cer[4]);
          if (flip) mirror(g);
        };
      }

      // ===================== STANDARD COT MOBILE =====================
      const rf = rareOf(g, 'Cot Mobile', 'Golden Bell', 'Sleepy Bunny');
      T(g, 'Mobile', mobileK); T(g, 'Nursery', nurseryK); T(g, 'Palette', palK); T(g, 'Cot', woodK); T(g, 'Blanket', blankK);
      T(g, 'Rare Find', rf.label);
      const CP = CM_PALETTES[palK], W = CP.wall, F = CP.felt;
      const Lx = -5;
      const lampLv = (x, y) => Math.hypot(x + 0.5 - Lx, (y + 0.5 - Ly) * 1.15) / 9.5;
      const lit = (c, x, y, k = 1) => mix(mix(c, CM_AMB, 0.3), CM_LAMP, clamp(0.42 - lampLv(x, y) * 0.07, 0, 0.4) * k);
      const sinkR = (h, s) => K.tones(hx(h)).map(c => mix(c, CM_AMB, s));
      const CW = sinkR(CM_WOODS[woodK], 0.32);

      const bg = new Uint32Array(n * n), g0 = { n, d: bg }, wallM = new Uint8Array(n * n), winM = new Uint8Array(n * n);
      // Nursery wall with stepped lamplight pool
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        const lv = lampLv(x, y), k = clamp(5 - Math.floor(lv), 1, 5), fr = lv - Math.floor(lv);
        let c = W[k]; if (fr < 0.14 && k < 5 && ((x + y) & 1)) c = W[k + 1];
        if (nurseryK === 'Lamp Glow' && y === 4) c = mix(c, W[Math.min(5, k + 1)], 0.55); // subtle nursery frieze line
        if (y >= FLOOR) { const fk = clamp(4 - Math.floor(lv * 0.9), 0, 3); c = mix(W[fk], hx('#3a2a2a'), 0.35); if (y === FLOOR) c = mix(W[Math.min(5, fk + 1)], CW[3], 0.2); }
        else wallM[y * n + x] = 1;
        bg[y * n + x] = c;
      }

      // Nursery backdrop craft (distinct across siblings!)
      if (nurseryK === 'Bunting Wall') {
        const bCols = [hx('#f0a4b4'), hx('#f4d88a'), hx('#a4d0f0'), hx('#b4e0b8')];
        for (let k = 0; k < 8; k++) {
          const bx = 3 + k * 6, by = 2 + Math.round(Math.sin(k * 0.45) * 2), bc = lit(bCols[k % 4], bx, by, 1.1);
          for (let r = 0; r < 4; r++) for (let c = r; c < 5 - r; c++) { put(g0, bx + c, by + r, bc); wallM[(by + r) * n + bx + c] = 0; }
        }
      } else if (nurseryK === 'Nursery Window') {
        const wx0 = 6, wx1 = 22, wy0 = 4, wy1 = 24, wmid = 14;
        for (let y = wy0; y <= wy1; y++) for (let x = wx0; x <= wx1; x++) {
          const fr = x === wx0 || x === wx1 || y === wy0 || y === wy1 || x === wmid || y === 14;
          bg[y * n + x] = fr ? lit(CW[3], x, y) : (y < 14 ? hx('#0d1636') : hx('#18244a'));
          wallM[y * n + x] = 0;
          if (!fr) winM[y * n + x] = 1;
        }
        K.ell(g0, 10, 8.5, 2.0, 2.0, () => hx('#fff0b8'));
      } else if (nurseryK === 'Cloud Mural') {
        // Painted storybook rainbow arch & hills across nursery wall
        const rb = [hx('#e88a8a'), hx('#f0c87a'), hx('#98d4b8'), hx('#94bce8')];
        for (let y = 4; y < 28; y++) for (let x = 4; x < 42; x++) {
          const rd = Math.hypot(x - 22, y - 28);
          if (rd >= 14 && rd < 22) {
            const band = Math.floor((rd - 14) / 2);
            bg[y * n + x] = mix(bg[y * n + x], lit(rb[band % 4], x, y, 0.9), 0.42);
          }
        }
      } else if (nurseryK === 'Canopy Drape') {
        // Flowing sheer muslin canopy framing the cot from ceiling crown
        const CAN = sinkR('#f2e8dc', 0.2);
        for (let y = 0; y < RAIL; y++) {
          const spread = 6 + y * 0.58;
          for (let x = 0; x < n; x++) {
            const dx = Math.abs(x - MX);
            if (dx >= spread - 3 && dx <= spread + 1) {
              bg[y * n + x] = lit(dx > spread - 1 ? CAN[3] : CAN[2], x, y, 1.2);
              wallM[y * n + x] = 0;
            }
          }
        }
        rect(g0, MX - 4, 0, 9, 2, lit(CW[3], MX, 1));
      }

      // Soft rug under cot
      for (let y = FLOOR + 1; y < n; y++) for (let x = 2; x < n - 2; x++) if (y >= FLOOR + 3 || x > 6) bg[y * n + x] = mix(bg[y * n + x], CM_AMB, 0.35);

      // Inside cot: blanket & mattress
      const BL = sinkR(['#e8c8cc', '#c8d8e8', '#e8d8c0', '#d0e0c8'][blK], 0.25), MT = sinkR('#b8b8cc', 0.55);
      const DR = sinkR(['#d86a7a', '#5a8ac8', '#d8a040', '#6aa874'][(blK + drOff) % 4], 0.2);
      const blTop = x => RAIL - 0.6 - 1.8 * bump(x, 26, 7) - 0.8 * bump(x, 36, 4);
      for (let y = RAIL - 3; y < BOT; y++) for (let x = 7; x < 44; x++) {
        let c = null;
        if (y >= RAIL + 7) c = lit(y === RAIL + 7 ? MT[2] : MT[1], x, y);
        else if (x >= 16 && y >= Math.round(blTop(x))) c = lit(y === Math.round(blTop(x)) ? BL[3] : BL[2], x, y);
        else if (y > RAIL + 1) c = lit(x < 16 ? MT[1] : mix(BL[1], CM_AMB, 0.3), x, y);
        else if (y >= RAIL) c = (x - 8) % 3 === 0 ? lit(CW[1], x, y) : null;
        if (c) { bg[y * n + x] = c; wallM[y * n + x] = 0; }
      }

      // Baby's head
      const SK = sinkR(skHex, 0.08), HR = K.tones(hx(hrHex)).map(c => mix(c, CM_AMB, 0.2));
      const bcx = 12.5, bcy = RAIL - 1.2, HLr = K.layer(n);
      K.ell(HLr, bcx, bcy, 3.8, 3.6, (x, y, nx, ny) => (y >= RAIL ? 0 : lit(nx < -0.45 + ny * 0.3 ? HR[2] : nx < -0.1 ? SK[3] : SK[2], x, y)));
      commitBox(g0, HLr, mix(SK[0], CM_AMB, 0.3), 0, 0, n - 1, RAIL - 1);
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (bg[y * n + x] !== 0 && Math.hypot(x + 0.5 - bcx, y + 0.5 - bcy) < 4.8) wallM[y * n + x] = 0;
      const eyeC = hx('#20141c');
      put(g0, Math.floor(bcx + 0.2), Math.floor(bcy - 1.2), eyeC); put(g0, Math.floor(bcx + 2.4), Math.floor(bcy - 1.2), eyeC);
      put(g0, Math.floor(bcx + 1.3), Math.floor(bcy + 0.8), mix(SK[2], hx('#c04a50'), 0.4));

      // Cot frame (wooden bars OR woven wicker bassinet texture!)
      const frontM = new Uint8Array(n * n);
      const wood = (x, y, k) => { frontM[y * n + x] = 1; wallM[y * n + x] = 0; bg[y * n + x] = lit(CW[k], x, y, 1.2); };
      for (const px of [4, 44]) {
        for (let y = RAIL - 3; y < 49; y++) { wood(px, y, 3); wood(px + 1, y, 2); wood(px + 2, y, 1); }
        wood(px, RAIL - 4, 4); wood(px + 1, RAIL - 4, 3); wood(px + 1, RAIL - 5, 3); wood(px + 2, RAIL - 4, 2);
      }
      for (let x = 7; x < 44; x++) { wood(x, RAIL, 4); wood(x, RAIL + 1, 2); wood(x, BOT, 3); wood(x, BOT + 1, 1); }
        // Soften wicker cot weave so it reads warm and tactile without checkerboard buzz
        if (woodK === 'Wicker') {
          for (let y = RAIL + 2; y < BOT; y++) for (let x = 7; x < 44; x++) {
            const wv = (y % 3 === 0) ? 3 : ((x + (y & 1) * 2) % 4 < 2) ? 2 : 1;
            wood(x, y, wv);
          }
        } else {
          for (let x = 9; x < 43; x += 3) for (let y = RAIL + 2; y < BOT; y++) wood(x, y, (x < 20 ? 3 : 2));
        }

      // Draped blanket or sitting corner plush bear
      if (blankK === 'Plush Bear') {
        const PB = sinkR('#c48e54', 0.2);
        K.ell(HLr, 38, RAIL - 3.2, 2.5, 2.7, (x, y, nx) => lit(nx < 0 ? PB[3] : PB[2], x, y, 1.3));
        K.ell(HLr, 36.2, RAIL - 5.4, 1.0, 1.0, () => lit(PB[2], 36, RAIL - 5));
        K.ell(HLr, 39.8, RAIL - 5.4, 1.0, 1.0, () => lit(PB[2], 40, RAIL - 5));
        commitBox(g0, HLr, mix(PB[0], CM_AMB, 0.35), 34, RAIL - 8, 43, RAIL);
        put(g0, 37, RAIL - 3, eyeC); put(g0, 39, RAIL - 3, eyeC);
      } else {
        const d0 = drapeX, d1 = drapeX + 10;
        for (let y = RAIL - 1; y < RAIL + 10; y++) for (let x = d0; x <= d1; x++) {
          const hem = RAIL + 8 + ((x - d0) & 1); if (y > hem) continue;
          const rib = (x - d0) % 3, band = y === RAIL + 5 || y === RAIL + 6;
          let c = y === RAIL - 1 ? DR[3] : rib === 0 ? DR[1] : rib === 1 ? DR[3] : DR[2];
          if (blankK === 'Knitted' && band) c = mix(DR[3], hx('#f4ece0'), 0.45);
          else if (blankK === 'Striped' && (y - RAIL) % 3 === 0) c = mix(DR[3], hx('#f4ece0'), 0.55);
          else if (blankK === 'Star Patch' && x === d0 + 5 && y === RAIL + 4) c = hx('#fae28a');
          else if (blankK === 'Quilted' && ((x + y) % 4 === 0)) c = DR[1];
          if (y === RAIL - 1 && (x === d0 || x === d1)) continue;
          if (y === hem) c = DR[1];
          if (x === d1) c = mix(c, CM_AMB, 0.35);
          bg[y * n + x] = lit(c, x, y, 1.2); frontM[y * n + x] = 1;
        }
      }
      for (let y = BOT + 2; y < 49; y++) for (let x = 7; x < 44; x++) bg[y * n + x] = mix(bg[y * n + x], CM_AMB, 0.4);

      // Mobile arm
      const AW = sinkR(CM_WOODS[woodK === 'Walnut' ? 'Walnut' : 'White'], 0.15);
      for (let y = ARM + 2; y < RAIL - 3; y++) { bg[y * n + 45] = lit(AW[3], 45, y); bg[y * n + 46] = lit(AW[1], 46, y); wallM[y * n + 45] = wallM[y * n + 46] = 0; }
      for (let x = MX; x < 45; x++) { bg[ARM * n + x] = lit(AW[4], x, ARM); bg[(ARM + 1) * n + x] = lit(AW[2], x, ARM + 1); wallM[ARM * n + x] = wallM[(ARM + 1) * n + x] = 0; }
      bg[ARM * n + 45] = lit(AW[3], 45, ARM); bg[(ARM + 1) * n + 45] = lit(AW[3], 45, ARM + 1); bg[(ARM + 1) * n + 46] = lit(AW[1], 46, ARM + 1);
      for (let y = ARM + 2; y < ARM + 4; y++) for (let x = MX - 1; x <= MX + 1; x++) { bg[y * n + x] = lit(y === ARM + 2 ? AW[4] : AW[2], x, y); wallM[y * n + x] = 0; }

      // Prepare hanging felt ornaments
      let bi = 0;
      const hang = hangBase.map(h => {
        const c = h.kind === 'bird' ? F.bird[bi++ % 2] : (F[h.kind] || F.star);
        return Object.assign({}, h, { T: K.tones(hx(c)), bob: 0, flash: -9 });
      });
      const strC = mix(hx('#d8ccc0'), CM_AMB, 0.35), SL = sinkR(sleeveHex, 0.2);

      // Interactive physics state (never uses R!)
      let ang = 0, angV = spin0, wave = 0, lastDragX = null, reachTarget = 18;
      const notes = [];

      return (t, dt) => {
        for (const tp of g.input.taps()) {
          const tx = mapX(tp.x), ty = tp.y * n;
          angV += Math.sign(spin0) * 2.4;
          wave = 1;
          // Find closest ornament and make it bob, flash & emit musical note!
          let best = 0, bestD = 999;
          for (let k = 0; k < hang.length; k++) {
            const a = hang[k].a + ang, px = MX + Math.cos(a) * RR, cy = HY + Math.sin(a) * RY + hang[k].L + 2;
            const dd = Math.hypot(tx - px, ty - cy);
            if (dd < bestD) { bestD = dd; best = k; }
          }
          hang[best].bob = 2.6; hang[best].flash = t;
          notes.push({ x: tx, y: ty, t0: t }); if (notes.length > 6) notes.shift();
        }
        const dragging = g.input.down && g.input.inside;
        if (dragging) {
          const px = mapX(g.input.x);
          if (lastDragX !== null) angV = clamp((px - lastDragX) * 0.42, -4.5, 4.5);
          lastDragX = px;
          reachTarget = clamp(px, 14, 24);
          wave = Math.max(wave, 0.7);
        } else {
          lastDragX = null;
          angV += (spin0 - angV) * 0.06;
          reachTarget += (18 - reachTarget) * 0.12;
        }
        ang += angV * dt;
        wave = Math.max(0, wave - dt * 0.45);
        d.set(bg);

        // Twinkling stars outside nursery window
        if (nurseryK === 'Nursery Window') {
          for (let k = 0; k < 5; k++) {
            const sx = 8 + (k * 3) % 13, sy = 6 + (k * 4) % 15;
            if (winM[sy * n + sx]) d[sy * n + sx] = Math.sin(t * 2.4 + k * 1.9) > 0 ? hx('#fff4d0') : hx('#82a0d4');
          }
        }

        // Compute hanging positions back-to-front
        const spinLift = clamp(Math.abs(angV) * 0.55, 0, 2.2);
        const P = hang.map((h, idx) => {
          h.bob *= 0.88;
          const a = h.a + ang, z = Math.sin(a), px = MX + Math.cos(a) * (RR + spinLift), py = HY + z * RY;
          const cy = py + h.L + 2 + Math.sin(t * 12 + idx) * h.bob;
          return { h, z, px, py, cy, tw: Math.cos(t * h.tw + h.ph) };
        }).sort((p, q) => p.z - q.z);

        // Soft drifting shadows on the nursery wall
        for (const p of P) {
          const sx = p.px + (p.px - Lx) * 0.2, sy = p.cy + (p.cy - Ly) * 0.18 + 3, r = 4.6 * 1.25;
          fillShape(g, p.h.kind, sx, sy, r * (p.h.kind === 'cloud' ? 1.35 : 1) * (0.7 + 0.3 * Math.abs(p.tw)), r, 0, i => (wallM[i] ? mix(d[i], CM_AMB, 0.36) : 0));
        }

        // Optional circular hoop for Starry Night / Solar Planets
        if (mobileK === 'Starry Night' || mobileK === 'Solar Planets') {
          for (let k = 0; k < 24; k++) {
            const a = k * TAU / 24, hx0 = Math.round(MX + Math.cos(a) * RR), hy0 = Math.round(HY + Math.sin(a) * RY);
            put(g, hx0, hy0, lit(AW[3], hx0, hy0));
          }
        }

        // Spokes, threads & glowing felt shapes
        for (const p of P) {
          X.line(g, MX, HY - 1, p.px, p.py, (x, y) => put(g, x, y, lit(CW[p.z > 0 ? 3 : 2], x, y)));
          const r = 4.6 * (1 + p.z * 0.06);
          X.line(g, p.px, p.py, p.px, p.cy - r * 0.6, strC);
          const sc = 0.72 + 0.28 * Math.abs(p.tw), back = p.tw < 0, Tn = p.h.T, kind = p.h.kind;
          const rx = r * (kind === 'cloud' ? 1.3 : 1) * sc * (back ? -1 : 1), dim = p.z < 0 ? 0.08 : 0;
          const chime = t - p.h.flash < 0.45 ? (1 - (t - p.h.flash) / 0.45) * 0.65 : 0;
          fillShape(g, kind, p.px, p.cy, rx, r, kind === 'star' ? Math.sin(t * 0.7 + p.h.ph) * 0.15 : 0, (i, part, u, v) => {
            const x = i % n, y = (i / n) | 0, us = back ? -u : u;
            let c;
            if (part === 3) c = hx('#1e141c');
            else if (part === 4) c = hx('#e8a040');
            else {
              const edge = !inShape(kind, u * 1.25, v * 1.25) ? 0 : 1;
              let k = us < -0.2 ? 4 : us > 0.5 ? 2 : 3;
              if (!edge && us > 0) k = 2;
              if (part === 2) k = Math.max(2, k - 1);
              c = k === 4 ? mix(Tn[3], Tn[4], 0.5) : Tn[k];
            }
            c = mix(mix(c, CM_LAMP, clamp(0.25 - lampLv(x, y) * 0.03, 0.05, 0.25)), CM_AMB, dim + (back ? 0.05 : 0));
            return chime > 0 ? addPk(c, hx('#fff4d4'), chime) : c;
          });
        }

        // Baby's reaching hand tracking & waving
        const sway = Math.round(Math.sin(t * 0.8) * 0.8 + wave * Math.sin(t * 9) * 1.3);
        const hxp = Math.round(reachTarget) + sway;
        const hyp = RAIL - 6 - (Math.sin(t * 1.1) > 0.3 ? 1 : 0) - (wave > 0.3 ? 1 : 0);
        X.line(g, 17, RAIL - 1, hxp, hyp + 1, (x, y, i) => {
          for (const ox of [0, 1]) {
            const xx = x + ox;
            if (xx >= 0 && xx < n && y >= 0 && y < n && !frontM[y * n + xx]) {
              put(g, xx, y, i > 1 ? lit(ox === 0 ? SK[3] : SK[2], xx, y) : lit(ox === 1 ? SL[1] : SL[2], xx, y));
            }
          }
        });
        const hs = CM_HAND[wave > 0.1 ? Math.floor(t * 6) % 2 : Math.floor(t * 0.9) % 3 === 2 ? 2 : 0];
        K.blit(g, hs, hxp - 1, hyp - 2, (ch, q, r) => lit(r === 2 ? SK[2] : SK[3], hxp, hyp, 1.3));

        // Floating chime musical notes
        for (const nt of notes) {
          const age = t - nt.t0; if (age < 0 || age > 2.2) continue;
          const nx = Math.round(nt.x + Math.sin(age * 5) * 1.8), ny = Math.round(nt.y - age * 6);
          K.blit(g, NOTE_SPR, nx, ny, () => hx('#fff2c4'));
        }

        // ---- Rare Find visual art (Cot Mobile)
        if (rf.tier === 1) {
          // Rare · Golden Bell: gleaming brass lullaby bell hanging from the center hub with drifting golden note!
          const sw = Math.round(Math.sin(t * 3.2) * 1.2);
          const bx = Math.round(MX) + sw, by = Math.round(HY + 6);
          X.line(g, MX, HY, bx, by - 2, hx('#f4c842'));
          rect(g, bx - 1, by - 2, 3, 2, hx('#e6b028'));
          rect(g, bx - 2, by, 5, 2, hx('#f8d658'));
          put(g, bx - 1, by - 1, hx('#fffbe0')); put(g, bx, by + 2, hx('#ffe87c'));
          const ny2 = Math.round(by - 4 - ((t * 3) % 7));
          if (ny2 > 2) K.blit(g, NOTE_SPR, bx + 3, ny2, () => hx('#ffe87c'));
        } else if (rf.tier === 2) {
          // Secret · Sleepy Bunny: cozy cream-white plush bunny with floppy ears tucked on the cot corner!
          const bx2 = 6, by2 = RAIL - 3, nod = Math.sin(t * 1.6) > 0.5 ? 1 : 0;
          // Floppy ears
          rect(g, bx2 - 2, by2 - 5 + nod, 2, 4, hx('#ece4d8'));
          rect(g, bx2 + 1, by2 - 5 + nod, 2, 4, hx('#e0d6c8'));
          put(g, bx2 - 1, by2 - 4 + nod, hx('#f4b4c0')); put(g, bx2 + 1, by2 - 4 + nod, hx('#f4b4c0'));
          // Head & plump body
          K.ell(g, bx2, by2 - 1 + nod, 2.5, 2.2, (x, y, nx, ny) => (ny < -0.2 ? hx('#fffaf2') : hx('#e8dfd2')));
          put(g, bx2 - 1, by2 - 1 + nod, hx('#3a2e38')); put(g, bx2 + 1, by2 - 1 + nod, hx('#3a2e38'));
          put(g, bx2, by2 + nod, hx('#f498a8'));
          K.ell(g, bx2, by2 + 2, 2.8, 2.0, hx('#f4ece0'));
        }

        if (flip) mirror(g);
      };
    },
  });
})();

// Daily issue: from collections-replacements/lab/public/js/p63-treats.js (server/tools/import-daily-issue.mjs), its counted pieces only
// Lab · Treats: sweet and savoury things to eat, close up, as chunky pixel art in the Set 4 way (flat stepped tones,
// 1-cell ink outlines, light that spills), each always gently moving and each answering tap and drag.
(function () {
  'use strict';
  const Math = window.Math;
  const P = window.Proto, U = P.U, X = U.X, K = U.K4, WHITE = 0xffffffff;
  const add = def => P.addPixel(Object.assign({ set: 4, fam: 'Treats' }, def));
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

  // Home-pinned weighted choice: always draws once from R so standard hashes stay deterministic.
  const choose = (g, R, home, opts) => { const v = wpick(R, opts); return g.home ? home : v; };
  const frac = v => v - Math.floor(v);
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const ease = v => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };
  const grab = (n, L, ink) => { const tmp = { n, d: new Uint32Array(n * n) }; K.commit(tmp, L, ink); const out = []; for (let i = 0; i < n * n; i++) if (tmp.d[i]) out.push(i, tmp.d[i]); return out; };
  const stamp = (d, s) => { for (let k = 0; k < s.length; k += 2) d[s[k]] = s[k + 1]; };
  const stampAt = (d, n, s, ox, oy) => {
    ox = Math.round(ox); oy = Math.round(oy);
    for (let k = 0; k < s.length; k += 2) {
      const i = s[k], x = (i % n) + ox, y = (i / n | 0) + oy;
      if (x >= 0 && y >= 0 && x < n && y < n) d[y * n + x] = s[k + 1];
    }
  };
  // Fast bounded commit+outline for animated sprites (avoids full-grid scan per frame).
  function commitBox(g, L, ink, x0, y0, x1, y1) {
    const n = g.n, d = g.d, ld = L.d;
    const xa = Math.max(0, x0 - 1), xb = Math.min(n - 1, x1 + 1);
    const ya = Math.max(0, y0 - 1), yb = Math.min(n - 1, y1 + 1);
    for (let y = ya; y <= yb; y++) {
      const row = y * n;
      for (let x = xa; x <= xb; x++) {
        const i = row + x, c = ld[i];
        if (c) d[i] = c;
        else if (ink && ((x > 0 && ld[i - 1]) || (x < n - 1 && ld[i + 1]) || (y > 0 && ld[i - n]) || (y < n - 1 && ld[i + n]))) d[i] = ink;
      }
    }
    for (let y = ya; y <= yb; y++) ld.fill(0, y * n + xa, y * n + xb + 1);
  }
  const litRamp = (r, key, amb, ka = 0.12, aa = 0.22) => r.map((c, i) => i < 2 ? mix(c, amb, aa * (2 - i) / 2 + 0.05) : i > 2 ? mix(c, key, ka) : c);
  const addGlow = (d, n, cx, cy, rad, col, str) => {
    const cr = col & 255, cg = (col >> 8) & 255, cb = (col >> 16) & 255;
    const x0 = Math.max(0, Math.floor(cx - rad)), x1 = Math.min(n - 1, Math.ceil(cx + rad));
    const y0 = Math.max(0, Math.floor(cy - rad)), y1 = Math.min(n - 1, Math.ceil(cy + rad));
    const r2 = rad * rad;
    for (let y = y0; y <= y1; y++) {
      const dy = y + 0.5 - cy, row = y * n;
      for (let x = x0; x <= x1; x++) {
        const dx = x + 0.5 - cx, dd = dx * dx + dy * dy;
        if (dd >= r2) continue;
        const w = (1 - Math.sqrt(dd) / rad) * str;
        const q = w > 0.45 ? 0.55 : w > 0.25 ? 0.34 : w > 0.1 ? 0.16 : 0;
        if (!q) continue;
        const c = d[row + x];
        const rr = Math.min(255, (c & 255) + cr * q);
        const gg = Math.min(255, ((c >> 8) & 255) + cg * q);
        const bb = Math.min(255, ((c >> 16) & 255) + cb * q);
        d[row + x] = (255 << 24 | (bb | 0) << 16 | (gg | 0) << 8 | (rr | 0)) >>> 0;
      }
    }
  };

  // =========================================================================================================
  // 1. ICE CREAM CONES
  // Standard: sunny day cones in a holder across Beach, Boardwalk, Park, and Parlour settings, 4 lights incl.
  // Sunshower rainbow, 4 serves (Trio, Double, Sundae Tower, Dip Pair), and 5 toppers incl. Choc Dip & Sparkler.
  // Legendaries (1/400 total = 1/1200 each): Gelato Glass · Neon Diner · Glacier Crown.
  // =========================================================================================================
  const FLAVOURS = {
    Strawberry: pal('#6a2450 #b84a78 #f08aa0 #ffbcc0 #fff2ea'),
    Vanilla: pal('#8a6a3a #c8a874 #f2deae #fff3d2 #fffff6'),
    Mint: pal('#215c50 #4c9a88 #88d0ba #bcecd6 #f0fff6'),
    Chocolate: pal('#341608 #63301c #8e5034 #b8774f #e2b08e'),
    Lemon: pal('#806618 #ccb03c #f2de7c #fff2ae #fffff0'),
    Blueberry: pal('#3e2462 #7458a8 #ab90d8 #d4c0f0 #f8f0ff'),
    Pistachio: pal('#425220 #7a9442 #b2c876 #d6e6a4 #f6fae4'),
    Mango: pal('#8e3410 #d8722a #ffa64c #ffd08a #fff4e0'),
  };
  const CONE = pal('#5a2e0e #9a5a1c #d08e36 #eeb860 #ffe0a2');
  const CHOC = pal('#220d08 #421c12 #68301e #944e34 #c88668');
  const SPRINK = pal('#ff4a8a #ffd23a #3ab0ff #fff6ee #68c87a #ff8a3a');
  const HOLDERS = {
    Wood: pal('#2e1a10 #5e3a22 #8e623c #b88a5a #dcb482'),
    Mint: pal('#1e3a36 #3a6e66 #64a094 #94cabc #c8eadc'),
    Cream: pal('#4a3a2a #8a7860 #c4b496 #e6dabe #fbf2dc'),
    Brass: pal('#32200a #6a4814 #a87a24 #ddb048 #fae08a'),
  };
  const CHOURS = {
    Noon: { key: hx('#fff4d6'), amb: hx('#3a78c0'), side: -1, sky: pal('#2c6cbc #3a82cf #529ada #78b4e4'), sea: pal('#174f8c #22689e #3a86b6'), glint: hx('#eaf6ff'), cloud: pal('#a8c4e6 #cfe0f2 #e4eef8'), sand: pal('#a8865e #d2ae78 #e8c88e'), grass: pal('#2a5a2a #3e7a34 #5a9a40 #7cb452'), tree: pal('#1a3a26 #285a32 #3c7a3a') },
    'Golden Hour': { key: hx('#ffd484'), amb: hx('#4a5c9e'), side: 1, sky: pal('#2e5da4 #4c78b4 #8a94b4 #e0b08a'), sea: pal('#1c4278 #2e5a8c #5e7898'), glint: hx('#fff0c2'), cloud: pal('#a498b8 #e4b8a0 #fde2b8'), sand: pal('#9c7450 #d09e64 #ecc080'), grass: pal('#2c4c24 #4a6e2c #749238 #a4b24c'), tree: pal('#1e3222 #32502c #567434') },
    Twilight: { key: hx('#ffb082'), amb: hx('#403070'), side: 1, sky: pal('#1c1e52 #3c2e6e #7e487a #d87a78'), sea: pal('#1e1e50 #3a346c #6e527e'), glint: hx('#ffd4a8'), cloud: pal('#584478 #a66a82 #eb9e8a'), sand: pal('#5a4256 #966a68 #c88e7c'), grass: pal('#202838 #344446 #52624c #7e8056'), tree: pal('#141a30 #242c44 #3e4054') },
    Sunshower: { key: hx('#fff2be'), amb: hx('#38649e'), side: -1, sky: pal('#244a7c #3c6aa0 #5e8eb8 #94b8cc'), sea: pal('#163e6c #24588a #3c78a4'), glint: hx('#f6fcff'), cloud: pal('#7a94b6 #aec2d8 #dce6f0'), sand: pal('#9a7e5c #c4a070 #dfc08c'), grass: pal('#225030 #38723e #56964e #7ab660'), tree: pal('#163428 #245236 #3a7444') },
  };

  function makeIceCreamLeg(leg, U, g) {
    const { n, d } = g, LR = leg.R;
    const seed = LR.int(1, 9999);
    let actSeq = 0;

    // ---- Legendary 0: Gelato Glass (Venetian Murano blown-glass sculpture in a stained-glass studio) ----
    if (leg.id === 0) {
      const tintK = wpick(LR, [['Ruby & Amber', 3], ['Sapphire & Opal', 3], ['Amethyst & Gold', 3]]);
      const winK = wpick(LR, [['Rose Arch', 3], ['Diamond Lead', 3], ['Sunburst', 3]]);
      const sculK = wpick(LR, [['Triplet', 3], ['Twin Goblets', 3], ['Chalice', 3]]);
      T(g, 'Glass Tint', tintK); T(g, 'Window', winK); T(g, 'Sculpture', sculK);
      const TINTS = {
        'Ruby & Amber': { bg: pal('#120a1c #201230 #341a42 #522452'), win: [hx('#b8284e'), hx('#e88a2e'), hx('#742466'), hx('#ffd26a')], glass: [pal('#3a0c24 #8c1e44 #e04a6c #ff96a4 #fff0ea'), pal('#4a200a #a85016 #ec9630 #ffd26e #fff8dc'), pal('#2a123e #6a2e82 #b264c4 #e4a8f2 #fcf0ff')], stem: pal('#3a2614 #7c5628 #c8944a #f2ca78 #fff4cc'), glow: hx('#ffaa60') },
        'Sapphire & Opal': { bg: pal('#091022 #12203e #1e325a #2e4874'), win: [hx('#265ec8'), hx('#4ab4d8'), hx('#6c48b8'), hx('#bceeff')], glass: [pal('#102054 #244ea8 #508ee8 #9ad0ff #f0faff'), pal('#103848 #24788c #56bcc8 #a0e8ee #f2ffff'), pal('#24184e #5c46a0 #9c86d8 #d0c4f8 #faf6ff')], stem: pal('#1c2a44 #44628c #84a8cc #c2dcf0 #f4faff'), glow: hx('#8cd8ff') },
        'Amethyst & Gold': { bg: pal('#120c24 #22163e #36225a #4e3072'), win: [hx('#7236b8'), hx('#e2aa34'), hx('#b84492'), hx('#ffe88a')], glass: [pal('#281048 #622a9e #a45ce0 #d8a4ff #faf0ff'), pal('#46280c #9c6618 #e2aa32 #ffe076 #fffbe0'), pal('#3e1238 #8c2c6e #d662a4 #ffa6d0 #fff0f8')], stem: pal('#382414 #785224 #c4923e #f0cc72 #fff6c8'), glow: hx('#e8b8ff') },
      };
      const P0 = TINTS[tintK], ink = hx('#140a1e'), topY = 42;
      const bg = { n, d: new Uint32Array(n * n) };
      K.bands(bg, 0, topY, P0.bg);
      // Stained-glass cathedral window geometry behind the sculpture
      const cxW = n / 2, cyW = 20;
      for (let y = 1; y < topY; y++) for (let x = 1; x < n - 1; x++) {
        const dx = x + 0.5 - cxW, dy = y + 0.5 - cyW, rad = Math.hypot(dx, dy);
        if (winK === 'Rose Arch') {
          if (rad < 21) {
            const ang = Math.atan2(dy, dx) + Math.PI;
            const ring = Math.floor(rad / 6), spoke = Math.floor(ang / (TAU / 8));
            const lead = Math.abs(rad % 6) < 0.85 || Math.abs((ang % (TAU / 8)) * rad) < 0.9 || rad > 19.8;
            bg.d[y * n + x] = lead ? ink : mix(P0.win[(ring + spoke) & 3], P0.bg[0], 0.35 + rad * 0.012);
          }
        } else if (winK === 'Diamond Lead') {
          const u = (x + y) % 10, v = ((x - y) % 10 + 10) % 10;
          const idx = ((Math.floor((x + y) / 10) + Math.floor((x - y) / 10)) & 3);
          const lead = u === 0 || v === 0;
          bg.d[y * n + x] = lead ? ink : mix(P0.win[idx], P0.bg[0], 0.48 + Math.abs(x - cxW) * 0.01);
        } else {
          const ang = Math.atan2(dy, dx) + Math.PI;
          const ray = Math.floor(ang / (TAU / 12));
          const lead = Math.abs(((ang % (TAU / 12)) * Math.max(4, rad))) < 0.9 || Math.abs(rad - 12) < 0.7 || Math.abs(rad - 22) < 0.7;
          bg.d[y * n + x] = lead ? ink : mix(P0.win[ray & 3], P0.bg[0], 0.38 + rad * 0.012);
        }
      }
      K.glow(bg, cxW, cyW, 24, P0.glow, 4, 0.28);
      // Dark velvet/obsidian studio plinth with glowing caustic reflections
      for (let y = topY; y < n; y++) for (let x = 0; x < n; x++) {
        bg.d[y * n + x] = y === topY ? P0.stem[3] : y === topY + 1 ? P0.bg[2] : (x % 9 === 0 ? P0.bg[0] : P0.bg[1]);
      }
      // Sculpted blown-glass cones
      const specs = sculK === 'Triplet'
        ? [{ x: 11, ct: 29, ns: 2, s: 0.96 }, { x: 25, ct: 30, ns: 3, s: 1.05 }, { x: 39, ct: 29, ns: 2, s: 0.96 }]
        : sculK === 'Twin Goblets'
          ? [{ x: 16, ct: 29, ns: 3, s: 1.15 }, { x: 34, ct: 30, ns: 2, s: 1.12 }]
          : [{ x: 25, ct: 28, ns: 3, s: 1.32 }];
      const L = K.layer(n);
      const cones = specs.map((sp, i) => {
        const cw = 5.0 * sp.s, rx = 6.2 * sp.s, ry = 5.2 * sp.s, step = 7.0 * sp.s;
        // Fluted clear/gold blown-glass cone
        for (let y = sp.ct; y <= topY; y++) {
          const v = (y - sp.ct) / (topY - sp.ct);
          const w = sculK === 'Chalice' && y > topY - 4 ? cw * (0.28 + (y - (topY - 4)) * 0.16) : cw * clamp(1 - v * 0.84, 0.14, 1);
          for (let x = Math.round(sp.x - w); x <= Math.round(sp.x + w); x++) {
            const nx = (x + 0.5 - sp.x) / Math.max(1, w);
            const flute = Math.abs(Math.sin(nx * Math.PI * 2.5)) > 0.72;
            const col = Math.abs(nx) > 0.72 ? P0.stem[4] : flute ? P0.stem[3] : nx < -0.15 ? P0.stem[2] : P0.stem[1];
            put(L, x, y, col);
          }
        }
        // Caustic light pool on plinth under each glass cone
        K.ell(bg, sp.x, topY + 2.5, cw * 1.3, 1.6, (x, y, nx) => mix(bg.d[y * n + x], P0.glass[i % 3][3], 0.55 * (1 - Math.abs(nx) * 0.5)));
        let topY0 = sp.ct, topR0 = rx;
        const scoops = [];
        for (let k = 0; k < sp.ns; k++) {
          const F = P0.glass[(i + k) % 3], sy = sp.ct - 2.2 - k * step, r1 = rx * (1.03 - k * 0.14), r2 = ry * (1.0 - k * 0.06);
          K.ell(L, sp.x, sy, r1, r2, (x, y, nx, ny) => {
            const rr = Math.hypot(nx, ny);
            // Translucent blown-glass shading: bright luminous core, dark thin inner wall, crisp specular glass rim!
            if (rr > 0.82) return nx < 0.25 && ny < 0.35 ? F[4] : F[1];
            if (rr < 0.48) return F[3];
            return ny > 0.3 ? F[1] : F[2];
          });
          // Crisp curved window specular reflection on glass scoop
          put(L, sp.x - r1 * 0.45, sy - r2 * 0.45, WHITE);
          put(L, sp.x - r1 * 0.45 + 1, sy - r2 * 0.45 - 1, F[4]);
          put(L, sp.x + r1 * 0.48, sy + r2 * 0.32, F[4]);
          scoops.push({ x: sp.x, y: sy, r: r1, F });
          if (k === sp.ns - 1) { topY0 = sy - r2; topR0 = r1; }
        }
        // Finial spun-glass curl on top
        for (let q = 0; q < 5; q++) put(L, sp.x + Math.sin(q * 1.1) * 1.4, topY0 - q, q > 2 ? WHITE : P0.stem[4]);
        return { x: sp.x, ct: sp.ct, s: sp.s, scoops, F: P0.glass[i % 3], topY: topY0, topR: topR0 };
      });
      const spr = grab(n, L, ink);
      const bubbles = Array.from({ length: 12 }, (_, k) => {
        const c = cones[k % cones.length], sc = c.scoops[k % c.scoops.length];
        return { x: sc.x + (K.hash(k, 1, seed) - 0.5) * sc.r * 0.9, y0: sc.y + sc.r * 0.3, span: sc.r * 0.9, ph: K.hash(k, 2, seed) * TAU };
      });
      const ripples = [], drops = [];
      return (t, dt) => {
        dt = dt || 1 / 12;
        for (const tp of g.input.taps()) {
          actSeq++;
          const tx = tp.x * n, ty = tp.y * n;
          ripples.push({ x: tx, y: ty, t0: t, col: P0.win[actSeq & 3] });
          for (let q = 0; q < 6; q++) {
            const a = (q / 6) * TAU + K.hash(actSeq, q, seed);
            drops.push({ x: tx, y: ty, vx: Math.cos(a) * 12, vy: Math.sin(a) * 10 - 6, t0: t, col: P0.glass[q % 3][4] });
          }
        }
        d.set(bg.d);
        // Subtle animated stained-glass caustic shimmer
        const caustX = Math.round(cxW + Math.sin(t * 0.9) * 8);
        addGlow(d, n, caustX, topY + 2, 12, P0.glow, 0.35);
        stamp(d, spr);
        // Trapped glass bubbles rising softly inside scoops + glass glint
        for (const b of bubbles) {
          const u = frac(t * 0.18 + b.ph / TAU);
          put(g, b.x + Math.sin(t * 2 + b.ph) * 0.6, b.y0 - u * b.span, u > 0.5 ? WHITE : P0.stem[4]);
        }
        // Glowing molten-crystal drops falling slowly from cones
        for (let i = 0; i < cones.length; i++) {
          const c = cones[i], cyc = frac(t * 0.22 + i * 0.37);
          const dy = c.ct + 1 + cyc * (topY - c.ct - 2), dx = c.x + (i === 1 ? 1.5 : -1.5);
          put(g, dx, dy, WHITE); put(g, dx, dy + 1, c.F[3]); put(g, dx, dy - 1, c.F[2]);
        }
        // Interactive prism drag beam
        if (g.input.down && g.input.inside) {
          const mx = g.input.x * n, my = g.input.y * n;
          addGlow(d, n, mx, my, 12, P0.glow, 0.65);
          for (let k = -6; k <= 6; k++) put(g, mx + k, my + k * 0.4, P0.win[(Math.abs(k) + Math.floor(t * 8)) & 3]);
        }
        // Expanding prismatic tap rings & crystal droplets
        for (let k = ripples.length - 1; k >= 0; k--) {
          const rp = ripples[k], age = t - rp.t0;
          if (age > 1.1) { ripples.splice(k, 1); continue; }
          const r = 2 + age * 16;
          for (let q = 0; q < 16; q++) { const a = q / 16 * TAU; put(g, rp.x + Math.cos(a) * r, rp.y + Math.sin(a) * r, age < 0.4 ? WHITE : rp.col); }
        }
        for (let k = drops.length - 1; k >= 0; k--) {
          const dr = drops[k];
          dr.vy += 28 * dt; dr.x += dr.vx * dt; dr.y += dr.vy * dt;
          if (t - dr.t0 > 1.1 || dr.y >= n) { drops.splice(k, 1); continue; }
          put(g, dr.x, dr.y, dr.col);
        }
      };
    }

    // ---- Legendary 1: Neon Diner (Midnight bent-glass neon ice cream sign on wet diner facade) ----
    if (leg.id === 1) {
      const tubeK = wpick(LR, [['Pink & Cyan', 3], ['Amber & Violet', 3], ['Coral & Aqua', 3]]);
      const backK = wpick(LR, [['Wet Brick', 3], ['Checker Tile', 3], ['Chrome Louvres', 3]]);
      const weaK = wpick(LR, [['Night Rain', 3], ['Steam Mist', 3], ['Starry Clear', 3]]);
      T(g, 'Neon Tube', tubeK); T(g, 'Backdrop', backK); T(g, 'Weather', weaK);
      const TUBES = {
        'Pink & Cyan': { a: hx('#ff4ea8'), b: hx('#3ee6ff'), cone: hx('#ffb848'), core: hx('#fff4fa'), bg: pal('#080b1c #10162e #182242') },
        'Amber & Violet': { a: hx('#ffaa32'), b: hx('#c466ff'), cone: hx('#ff5e72'), core: hx('#fff8ec'), bg: pal('#0c081a #181230 #261c46') },
        'Coral & Aqua': { a: hx('#ff6454'), b: hx('#48f0d8'), cone: hx('#ffd84a'), core: hx('#fff6f2'), bg: pal('#08101c #101e32 #1a2e46') },
      };
      const NT = TUBES[tubeK], topY = 42;
      const bg = { n, d: new Uint32Array(n * n) };
      for (let y = 0; y < topY; y++) for (let x = 0; x < n; x++) {
        if (backK === 'Wet Brick') {
          const row = Math.floor(y / 4), off = (row & 1) * 4;
          const mortar = y % 4 === 0 || (x + off) % 8 === 0;
          bg.d[y * n + x] = mortar ? NT.bg[0] : (K.hash(row, (x + off) >> 3, seed) < 0.3 ? NT.bg[2] : NT.bg[1]);
        } else if (backK === 'Checker Tile') {
          const ch = ((x >> 2) + (y >> 2)) & 1;
          bg.d[y * n + x] = (x % 4 === 0 || y % 4 === 0) ? NT.bg[0] : ch ? NT.bg[2] : NT.bg[1];
        } else {
          bg.d[y * n + x] = y % 3 === 0 ? NT.bg[0] : y % 3 === 1 ? NT.bg[2] : NT.bg[1];
        }
      }
      // Rain-slicked chrome diner counter at bottom
      for (let y = topY; y < n; y++) for (let x = 0; x < n; x++) {
        bg.d[y * n + x] = y === topY ? hx('#6e82a8') : y === topY + 1 ? NT.bg[2] : NT.bg[0];
      }
      // Two or three neon cones mounted on dark metal brackets
      const two = LR.bool(0.45);
      const cones = two
        ? [{ x: 16, ct: 28, r: 7.2, ns: 2, col: NT.a }, { x: 34, ct: 27, r: 7.4, ns: 2, col: NT.b }]
        : [{ x: 11, ct: 29, r: 5.8, ns: 2, col: NT.a }, { x: 25, ct: 30, r: 6.2, ns: 3, col: NT.b }, { x: 39, ct: 29, r: 5.8, ns: 2, col: NT.a }];
      // Pre-bake neon tube glow halos onto bg & collect tube core pixels
      const tubePts = []; // [x, y, col, coneIdx, isCore]
      const addTube = (x, y, col, ci, core) => {
        x = Math.round(x); y = Math.round(y);
        if (x >= 1 && y >= 1 && x < n - 1 && y < n - 1) tubePts.push([x, y, col, ci, core ? 1 : 0]);
      };
      for (let ci = 0; ci < cones.length; ci++) {
        const c = cones[ci], wTop = c.r * 0.78;
        // Mounting bracket bar behind cone
        for (let y = c.ct - 10; y <= topY; y++) if (y % 7 === 0) { put(bg, c.x - 1, y, hx('#283048')); put(bg, c.x, y, hx('#283048')); }
        // Cone V-tube + cross diagonal tube
        const apexY = topY - 1;
        X.line(bg, c.x - wTop, c.ct, c.x, apexY, (x, y) => { addTube(x, y, NT.cone, ci, true); addTube(x - 1, y, NT.cone, ci, false); });
        X.line(bg, c.x + wTop, c.ct, c.x, apexY, (x, y) => { addTube(x, y, NT.cone, ci, true); addTube(x + 1, y, NT.cone, ci, false); });
        X.line(bg, c.x - wTop, c.ct, c.x + wTop, c.ct, (x, y) => addTube(x, y, NT.cone, ci, true));
        X.line(bg, c.x - wTop * 0.55, c.ct + 4, c.x + wTop * 0.55, c.ct + 4, (x, y) => addTube(x, y, NT.cone, ci, false));
        addGlow(bg.d, n, c.x, (c.ct + apexY) * 0.5, 11, NT.cone, 0.36);
        // Neon scoop arcs (stacked bent glass tubes)
        for (let k = 0; k < c.ns; k++) {
          const sy = c.ct - 3.5 - k * (c.r * 1.15), r = c.r * (1 - k * 0.14), scCol = (k & 1) ? NT.b : c.col;
          addGlow(bg.d, n, c.x, sy, r + 6, scCol, 0.42);
          for (let a = Math.PI * 1.06; a <= Math.PI * 1.94; a += 0.12) {
            const tx = c.x + Math.cos(a) * r, ty = sy + Math.sin(a) * r * 0.88;
            addTube(tx, ty, scCol, ci, true);
            addTube(tx, ty + 1, scCol, ci, false);
          }
          // Bottom scalloped neon wave under scoop
          for (let q = -2; q <= 2; q++) addTube(c.x + q * (r * 0.38), sy + 1.5 + (q & 1), scCol, ci, false);
        }
        // Reflection smear on the wet chrome counter below
        for (let y = topY + 1; y < n; y++) for (let x = Math.round(c.x - wTop - 2); x <= Math.round(c.x + wTop + 2); x++) {
          if (x >= 0 && x < n) bg.d[y * n + x] = mix(bg.d[y * n + x], c.col, 0.28 * (1 - (y - topY) / 10));
        }
      }
      // Subtle top border neon tube
      for (let x = 2; x < n - 2; x++) { bg.d[2 * n + x] = mix(bg.d[2 * n + x], NT.b, 0.7); bg.d[3 * n + x] = mix(bg.d[3 * n + x], NT.b, 0.25); }
      const rain = weaK === 'Night Rain' ? Array.from({ length: 22 }, (_, k) => ({ x: K.hash(k, 1, seed) * n, y: K.hash(k, 2, seed) * topY, v: 26 + K.hash(k, 3, seed) * 18 })) : [];
      const stars = weaK === 'Starry Clear' ? Array.from({ length: 16 }, (_, k) => ({ x: K.hash(k, 4, seed) * n | 0, y: 4 + (K.hash(k, 5, seed) * 16 | 0), ph: k * 1.3 })) : [];
      const sparks = [];
      let surgeT = -9, surgeC = -1;
      return (t, dt) => {
        dt = dt || 1 / 12;
        for (const tp of g.input.taps()) {
          actSeq++;
          const tx = tp.x * n, ty = tp.y * n;
          let best = 0; for (let i = 1; i < cones.length; i++) if (Math.abs(cones[i].x - tx) < Math.abs(cones[best].x - tx)) best = i;
          surgeT = t; surgeC = best;
          for (let q = 0; q < 9; q++) {
            const a = K.hash(actSeq, q, seed) * TAU;
            sparks.push({ x: tx, y: ty, vx: Math.cos(a) * 16, vy: Math.sin(a) * 14 - 8, t0: t, col: (q & 1) ? NT.a : NT.b });
          }
        }
        d.set(bg.d);
        if (weaK === 'Starry Clear') for (const st of stars) if (Math.sin(t * 2.2 + st.ph) > -0.2) put(g, st.x, st.y, NT.core);
        if (weaK === 'Steam Mist') {
          for (let k = 0; k < 5; k++) {
            const sx = ((k * 11 + t * 2.4) % (n + 10)) - 5, sy = topY - 4 - (k % 3) * 4;
            K.ell(g, sx, sy, 6, 2.2, (x, y) => mix(d[y * n + x], NT.b, 0.18));
          }
        }
        // Draw buzzing neon tubes (with subtle marquee buzz & tap surge!)
        const sur = t - surgeT < 0.7;
        for (const [x, y, col, ci, core] of tubePts) {
          const flick = (ci === 0 && K.hash(Math.floor(t * 14), ci, seed) < 0.04) ? 0.45 : 1;
          const hot = sur && ci === surgeC;
          d[y * n + x] = hot ? (core ? WHITE : col) : flick < 1 ? mix(d[y * n + x], col, 0.4) : (core ? mix(col, NT.core, 0.65) : col);
        }
        // Animated marquee neon drip chasing down each cone!
        for (let ci = 0; ci < cones.length; ci++) {
          const c = cones[ci], step = Math.floor(t * (sur && ci === surgeC ? 11 : 4) + ci * 2) % 4;
          const dy = c.ct + 2 + step * 3, dx = c.x + (ci === 1 ? 2 : -2);
          put(g, dx, dy, WHITE); put(g, dx, dy + 1, c.col); put(g, dx + 1, dy, c.col);
          // Shimmer reflection on chrome counter
          const rx = Math.round(c.x + Math.sin(t * 3 + ci) * 2);
          put(g, rx, topY + 2 + (step & 1), c.col); put(g, rx + 1, topY + 2 + (step & 1), NT.core);
        }
        // Drag electric neon arc from cursor to nearest cone
        if (g.input.down && g.input.inside) {
          const mx = g.input.x * n, my = g.input.y * n;
          let best = cones[0]; for (const c of cones) if (Math.abs(c.x - mx) < Math.abs(best.x - mx)) best = c;
          addGlow(d, n, mx, my, 9, NT.a, 0.65);
          X.line(g, mx, my, best.x, best.ct - 4, (x, y, i) => {
            const j = Math.round(Math.sin(i * 1.4 + t * 24) * 1.3);
            put(g, x + j, y, (i & 1) ? WHITE : NT.b);
          });
        }
        for (const r of rain) {
          const ry = (r.y + t * r.v) % topY, rx = (r.x - t * 4 + n * 4) % n;
          put(g, rx, ry, mix(NT.b, NT.core, 0.4)); put(g, rx + 0.5, ry - 1.5, mix(NT.b, NT.bg[1], 0.45));
        }
        for (let k = sparks.length - 1; k >= 0; k--) {
          const sp = sparks[k];
          sp.vy += 32 * dt; sp.x += sp.vx * dt; sp.y += sp.vy * dt;
          if (t - sp.t0 > 0.8 || sp.y >= n) { sparks.splice(k, 1); continue; }
          put(g, sp.x, sp.y, t - sp.t0 < 0.2 ? WHITE : sp.col);
        }
      };
    }

    // ---- Legendary 2: Glacier Crown (Sculpted crystal-ice cones under rippling polar aurora) ----
    const aurK = wpick(LR, [['Cyan & Violet', 3], ['Rose & Gold', 3], ['Ice & Cobalt', 3]]);
    const peakK = wpick(LR, [['Three Glaciers', 3], ['Twin Spires', 3], ['Ice Crown', 3]]);
    const flurK = wpick(LR, [['Gentle Snow', 3], ['Diamond Dust', 3], ['Starfall', 3]]);
    T(g, 'Aurora', aurK); T(g, 'Peaks', peakK); T(g, 'Flurry', flurK);
    const AURS = {
      'Cyan & Violet': { sky: pal('#070c22 #0e183a #182a54 #26406e'), a1: hx('#36d8d0'), a2: hx('#a86eff'), cone: pal('#102652 #1e4682 #3c78b8 #72b0e4 #b2dcfa'), snow: pal('#4c6e98 #8eb6dc #cde8fa #f4fcff #ffffff') },
      'Rose & Gold': { sky: pal('#100a24 #1e143e #342058 #4c2e6c'), a1: hx('#ff6e9c'), a2: hx('#ffd068'), cone: pal('#241c52 #44388c #7668ba #aab0e6 #dce0fa'), snow: pal('#5c5686 #a4a4cc #e2e4f8 #fafcff #ffffff') },
      'Ice & Cobalt': { sky: pal('#060e26 #0c1e46 #163468 #224c8a'), a1: hx('#58c4ff'), a2: hx('#9886ff'), cone: pal('#10245c #1e4494 #3a76cc #78b4f0 #bce0ff'), snow: pal('#446496 #8cb4de #d0e8fc #f4fcff #ffffff') },
    };
    const AU = AURS[aurK], ink = hx('#0c1834'), topY = 41;
    const bg = { n, d: new Uint32Array(n * n) };
    K.bands(bg, 0, topY, AU.sky);
    // Distant jagged snow mountains + frozen fjord shelf
    for (let x = 0; x < n; x++) {
      const mh = topY - 4 - Math.round(4 + 4 * Math.abs(Math.sin(x * 0.13 + seed)) + 2 * Math.sin(x * 0.31));
      for (let y = mh; y < topY; y++) bg.d[y * n + x] = y < mh + 2 ? AU.snow[1] : AU.sky[1];
    }
    for (let y = topY; y < n; y++) for (let x = 0; x < n; x++) {
      const crack = ((x + y * 2) % 13 === 0) && y > topY + 1;
      bg.d[y * n + x] = y === topY ? AU.snow[3] : y === topY + 1 ? AU.cone[3] : crack ? AU.cone[0] : (x % 7 < 3 ? AU.cone[2] : AU.cone[1]);
    }
    const specs = peakK === 'Three Glaciers'
      ? [{ x: 11, ct: 29, ns: 2, s: 0.96 }, { x: 25, ct: 30, ns: 3, s: 1.05 }, { x: 39, ct: 29, ns: 2, s: 0.96 }]
      : peakK === 'Twin Spires'
        ? [{ x: 16, ct: 29, ns: 3, s: 1.15 }, { x: 34, ct: 30, ns: 2, s: 1.12 }]
        : [{ x: 25, ct: 28, ns: 3, s: 1.32 }];
    const L = K.layer(n);
    const cones = specs.map((sp, i) => {
      const cw = 5.4 * sp.s, rx = 6.3 * sp.s, ry = 5.2 * sp.s, step = 6.8 * sp.s;
      // Deeper faceted glacial-cobalt ice cone (clear value contrast below bright frost scoops!)
      for (let y = sp.ct; y <= topY; y++) {
        const v = (y - sp.ct) / (topY - sp.ct), w = cw * clamp(1 - v * 0.88, 0.1, 1);
        for (let x = Math.round(sp.x - w); x <= Math.round(sp.x + w); x++) {
          const nx = (x + 0.5 - sp.x) / Math.max(1, w);
          const facet = (((x + y) % 5 === 0) || ((x - y + 50) % 5 === 0));
          let col = nx < -0.35 ? AU.cone[3] : nx < 0.08 ? AU.cone[2] : nx < 0.5 ? AU.cone[1] : AU.cone[0];
          if (y === sp.ct) col = AU.cone[4];
          else if (facet && col !== AU.cone[0]) col = AU.cone[Math.max(0, AU.cone.indexOf(col) - 1)];
          put(L, x, y, col);
        }
      }
      // Luminous snow-crystal scoops with crisp separation shadows & aurora-tinted underside
      let topY0 = sp.ct;
      for (let k = 0; k < sp.ns; k++) {
        const sy = sp.ct - 2.3 - k * step, r1 = rx * (1.03 - k * 0.14), r2 = ry * (1.0 - k * 0.06);
        K.ell(L, sp.x, sy, r1, r2, (x, y, nx, ny) => {
          if (ny > 0.52) return mix(AU.snow[0], k & 1 ? AU.a2 : AU.a1, 0.35);
          if (ny < -0.25 && nx < 0.3) return AU.snow[4];
          return nx < -0.2 ? AU.snow[3] : nx < 0.35 ? AU.snow[2] : AU.snow[1];
        });
        put(L, sp.x - r1 * 0.4, sy - r2 * 0.4, WHITE);
        if (k === sp.ns - 1) topY0 = sy - r2;
      }
      // Crystal crown shard on top
      put(L, sp.x, topY0 - 1, WHITE); put(L, sp.x, topY0 - 2, AU.snow[3]); put(L, sp.x - 1, topY0 - 1, AU.a1); put(L, sp.x + 1, topY0 - 1, AU.a2);
      return { x: sp.x, ct: sp.ct, topY: topY0, s: sp.s };
    });
    const spr = grab(n, L, ink);
    const snow = Array.from({ length: flurK === 'Diamond Dust' ? 28 : 18 }, (_, k) => ({
      x: K.hash(k, 1, seed) * n, y: K.hash(k, 2, seed) * n, vx: (K.hash(k, 3, seed) - 0.5) * 3, vy: 5 + K.hash(k, 4, seed) * 6, ph: k * 1.1,
    }));
    const shards = [];
    return (t, dt) => {
      dt = dt || 1 / 12;
      for (const tp of g.input.taps()) {
        actSeq++;
        const tx = tp.x * n, ty = tp.y * n;
        for (let q = 0; q < 10; q++) {
          const a = (q / 10) * TAU + K.hash(actSeq, q, seed);
          shards.push({ x: tx, y: ty, vx: Math.cos(a) * 14, vy: Math.sin(a) * 11 - 6, t0: t, col: (q % 3 === 0) ? WHITE : (q & 1) ? AU.a1 : AU.a2 });
        }
      }
      d.set(bg.d);
      const drag = g.input.down && g.input.inside, mx = g.input.x * n, my = g.input.y * n;
      // Undulating polar aurora curtains in the sky!
      for (let x = 0; x < n; x++) {
        const pull = drag ? Math.exp(-((x - mx) ** 2) / 140) * (my - 12) * 0.45 : 0;
        const yBase = Math.round(7 + Math.sin(x * 0.16 + t * 1.1) * 3.2 + Math.cos(x * 0.09 - t * 0.7) * 2.2 + pull);
        const h = 8 + Math.round(2.5 * Math.sin(x * 0.22 - t * 1.6));
        for (let q = 0; q < h; q++) {
          const y = yBase + q;
          if (y < 0 || y >= topY - 4) continue;
          const col = q < h * 0.48 ? AU.a1 : AU.a2;
          const a = q === 0 || q === h - 1 ? 0.28 : 0.6;
          d[y * n + x] = mix(d[y * n + x], col, a);
        }
      }
      stamp(d, spr);
      // Hanging icicles growing & snapping off the cones
      for (let i = 0; i < cones.length; i++) {
        const c = cones[i], cyc = frac(t * 0.2 + i * 0.33);
        const ix = Math.round(c.x + (i === 1 ? 2 : -2));
        if (cyc < 0.7) {
          const len = 1 + Math.floor(cyc * 6);
          for (let q = 0; q < len; q++) put(g, ix, c.ct + 1 + q, q === len - 1 ? WHITE : AU.snow[3]);
        } else {
          const fall = (cyc - 0.7) / 0.3;
          const y = c.ct + 5 + fall * (topY - c.ct - 6);
          put(g, ix, y, WHITE); put(g, ix, y - 1, AU.cone[4]);
        }
      }
      // Snow / Diamond Dust / Starfall + interactive swirl vortex
      for (const fl of snow) {
        let sx = (fl.x + fl.vx * t + Math.sin(t * 1.5 + fl.ph) * 2 + n * 4) % n;
        let sy = (fl.y + fl.vy * t) % n;
        if (drag) {
          const dx = sx - mx, dy = sy - my, dist = Math.hypot(dx, dy);
          if (dist < 16) { const a = Math.atan2(dy, dx) + 0.8; sx = mx + Math.cos(a) * dist; sy = my + Math.sin(a) * dist; }
        }
        const col = flurK === 'Diamond Dust' && Math.sin(t * 6 + fl.ph) > 0.3 ? AU.a1 : flurK === 'Starfall' ? AU.a2 : WHITE;
        put(g, sx, sy, col);
        if (flurK === 'Starfall' && fl.ph % 2 < 0.6) put(g, sx - 1, sy - 1, AU.cone[4]);
      }
      if (drag) addGlow(d, n, mx, my, 10, AU.a1, 0.55);
      for (let k = shards.length - 1; k >= 0; k--) {
        const sh = shards[k];
        sh.vy += 26 * dt; sh.x += sh.vx * dt; sh.y += sh.vy * dt;
        if (t - sh.t0 > 0.9 || sh.y >= n) { shards.splice(k, 1); continue; }
        put(g, sh.x, sh.y, sh.col);
      }
    };
  }

  add({
    name: 'Ice Cream Cones', countTraits: ["Cone Wrap","Side Treat","Rare Find"], seed: 0, sizes: [50], fps: 12,
    interactive: 'Tap a cone to bounce it, burst sprinkles & drip (or tap sky for sparkles); hold & drag to aim a warm sunbeam that melts scoops fast.',
    recipe: 'Chunky pixel ice cream cones piled with flavoured scoops and toppers across beach, boardwalk, park and parlour backdrops in shifting summer light, melting with juicy drips. Tap a cone to bounce it and scatter sprinkles, or hold and drag a warm sunbeam to melt scoops.',
    make(R, U, g) {
      const leg = legOf(g, 'Ice Cream Cones', ['Gelato Glass', 'Neon Diner', 'Glacier Crown']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');
      if (leg) return makeIceCreamLeg(leg, U, g);
      const rf = rareOf(g, 'Ice Cream Cones', 'Gold Leaf Cone', 'Cheeky Seagull');
      T(g, 'Rare Find', rf.label);
      const E = extraOf(g, 'Ice Cream Cones');
      const wrapK = choose(g, E, 'Bare Waffle', [['Bare Waffle', 24], ['Striped Sleeve', 24], ['Polka Sleeve', 20], ['Mint Cuff', 18], ['Gold Foil', 14]]);
      const sideTreatK = choose(g, E, 'None', [['None', 28], ['Macaron', 22], ['Mini Umbrella', 18], ['Taster Spoon', 18], ['Berry Duo', 14]]);
      T(g, 'Cone Wrap', wrapK);
      T(g, 'Side Treat', sideTreatK);

      const { n, d } = g;
      const setK = choose(g, R, 'Beach', [['Beach', 32], ['Boardwalk', 24], ['Park', 24], ['Parlour', 20]]);
      const lightK = choose(g, R, 'Noon', [['Noon', 35], ['Golden Hour', 35], ['Twilight', 20], ['Sunshower', 10]]);
      const serveK = choose(g, R, 'Trio', [['Trio', 45], ['Double', 25], ['Sundae Tower', 20], ['Dip Pair', 10]]);
      const topK = choose(g, R, 'Sprinkles', [['Sprinkles', 40], ['Wafer', 25], ['Cherry', 20], ['Choc Dip', 10], ['Sparkler', 5]]);
      const holdK = choose(g, R, 'Wood', [['Wood', 40], ['Mint', 25], ['Cream', 20], ['Brass', 15]]);
      T(g, 'Setting', setK); T(g, 'Light', lightK); T(g, 'Serve', serveK); T(g, 'Topper', topK);

      const H = CHOURS[lightK], key = H.key, amb = H.amb, side = H.side;
      const HO = HOLDERS[holdK], seed = R.int(1, 999), ink = hx('#2a1420');
      const hy = setK === 'Parlour' ? 0 : 23 + (g.home ? 0 : R.int(-2, 3));
      const topY = 43;
      const sky = { n, d: new Uint32Array(n * n) }, ground = { n, d: new Uint32Array(n * n) }, gm = new Uint8Array(n * n);
      K.bands(sky, 0, hy + 1, H.sky);
      const sunX = side < 0 ? 5 : n - 6;
      K.glow(sky, sunX, 2, 22, key, 4, lightK === 'Twilight' ? 0.34 : 0.22);

      // Twilight first stars
      const stars = lightK === 'Twilight' && setK !== 'Parlour'
        ? Array.from({ length: 10 }, (_, k) => ({ x: 3 + (K.hash(k, 1, seed) * (n - 6) | 0), y: 2 + (K.hash(k, 2, seed) * Math.max(4, hy - 9) | 0), ph: k * 1.4 }))
        : [];
      // Sunshower rainbow arc in sky
      if (lightK === 'Sunshower' && setK !== 'Parlour') {
        const rb = pal('#f05a68 #f6aa44 #f6e058 #62c484 #58a6f0 #9a74e0');
        const rcx = side < 0 ? n * 0.72 : n * 0.28, rcy = hy + 3;
        for (let y = 0; y < hy; y++) for (let x = 0; x < n; x++) {
          const dist = Math.hypot(x - rcx, y - rcy);
          const band = Math.floor((dist - 15) / 1.15);
          if (band >= 0 && band < rb.length) sky.d[y * n + x] = mix(sky.d[y * n + x], rb[band], 0.42);
        }
      }

      const gput = (x, y, c) => { if (x >= 0 && y >= 0 && x < n && y < n) { ground.d[y * n + x] = c; gm[y * n + x] = 1; } };
      const glints = [];
      let awn = null, wheel = null, bunting = null;

      if (setK === 'Beach') {
        const seaB = hy + 6;
        for (let y = hy; y < seaB; y++) for (let x = 0; x < n; x++) gput(x, y, y === hy ? H.sea[2] : y < hy + 3 ? H.sea[1] : H.sea[0]);
        for (let y = seaB; y < topY; y++) for (let x = 0; x < n; x++) {
          const rip = K.hash(x >> 2, y, seed) < 0.12 && (x + y) % 3 === 0;
          gput(x, y, y === seaB ? hx('#f4f0e4') : y < seaB + 2 ? H.sand[1] : rip ? H.sand[1] : (side < 0 ? x < n * 0.6 : x > n * 0.4) ? H.sand[2] : H.sand[1]);
        }
        for (let k = 0; k < 9; k++) glints.push({ x: R.range(0, n), y: hy + 1 + R.int(0, 4), ph: R.range(0, TAU), w: R.int(2, 3) });
        const ux = g.home ? (side < 0 ? n - 9 : 8) : R.int(6, n - 7), uc = R.pick([hx('#e8505a'), hx('#ffb03a'), hx('#3aa0d8')]);
        for (let y = hy - 2; y < seaB + 3; y++) gput(ux, y, hx('#e8e0d0'));
        for (let k = -5; k <= 5; k++) {
          const yy = hy - 3 + Math.round(Math.abs(k) * 0.35);
          gput(ux + k, yy, (k + 10) % 4 < 2 ? uc : hx('#f6efe2'));
          if (Math.abs(k) < 4) gput(ux + k, yy - 1, (k + 10) % 4 < 2 ? uc : hx('#f6efe2'));
          if (Math.abs(k) < 2) gput(ux + k, yy - 2, uc);
        }
      } else if (setK === 'Boardwalk') {
        // Sea strip, warm subdued pier deck (clean value rest behind bright scoops), railing + Ferris wheel + bunting!
        const seaB = hy + 5;
        const deck = pal('#5a4232 #785a44 #927054 #aa8666').map(c => mix(c, amb, 0.2));
        for (let y = hy; y < seaB; y++) for (let x = 0; x < n; x++) gput(x, y, y === hy ? H.sea[2] : H.sea[1]);
        for (let y = seaB; y < topY; y++) for (let x = 0; x < n; x++) {
          const seam = (x + Math.round((y - seaB) * 0.35)) % 7 === 0;
          gput(x, y, y === seaB ? deck[3] : seam ? deck[0] : (y & 1) ? deck[1] : deck[2]);
        }
        for (let x = 0; x < n; x++) { gput(x, seaB - 3, deck[3]); gput(x, seaB - 2, deck[0]); }
        for (let x = 3; x < n; x += 9) for (let y = seaB - 3; y <= seaB + 1; y++) gput(x, y, deck[0]);
        wheel = { x: side < 0 ? n - 11 : 11, y: hy - 5, r: 7.5, col: mix(H.cloud[1], key, 0.35), rim: mix(H.sea[0], amb, 0.25) };
        bunting = { y0: 4, cols: [hx('#ff5470'), hx('#ffd042'), hx('#46b8f0'), hx('#fff4e4')] };
        for (let k = 0; k < 6; k++) glints.push({ x: R.range(0, n), y: hy + 1 + R.int(0, 3), ph: R.range(0, TAU), w: 2 });
      } else if (setK === 'Park') {
        // Rolling sunlit hill + crisp round trees + curving gravel path (clean evening warmth, never muddy)
        const tx = []; for (let x = -3; x < n + 6; x += R.int(7, 10)) tx.push([x, R.range(4.5, 6.8), R.range(0.5, 3)]);
        for (const [x0, r, up] of tx) {
          K.ell(ground, x0, hy - up, r, r * 0.88, (x, y, nx, ny) => {
            gm[y * n + x] = 1;
            return K.cel(nx, ny, [side * 0.65, -0.6, 0.5], [H.tree[0], H.tree[1], mix(H.tree[2], H.grass[2], 0.35), mix(H.grass[3], key, 0.25)]);
          });
        }
        for (let y = hy; y < topY; y++) for (let x = 0; x < n; x++) {
          const stripe = Math.floor((x - (y - hy) * 0.8 * side + 200) / 6) & 1, far = y < hy + 3;
          gput(x, y, far ? H.grass[1] : stripe ? H.grass[2] : H.grass[3]);
        }
        const pc = mix(H.sand[2], key, 0.2), px0 = g.home ? 30 : R.int(12, 38);
        for (let y = hy; y < topY; y++) {
          const w = 1.2 + (y - hy) * 0.44, cx = px0 + Math.sin((y - hy) * 0.18) * 4 * side;
          for (let x = Math.round(cx - w); x <= Math.round(cx + w); x++) gput(x, y, y === hy ? H.sand[1] : pc);
        }
      } else {
        // Parlour: fluttering striped awning, vintage striped wall, illuminated display tubs
        const AW = R.pick([[hx('#d8404a'), hx('#f6ece0')], [hx('#2c9494'), hx('#f6ece0')], [hx('#eb9c2e'), hx('#fff4e2')], [hx('#e26494'), hx('#fff0f2')]]);
        awn = { c: AW, sw: 5, y1: 9, body: new Uint32Array(n * 13), hem: new Uint32Array(n), base: new Int8Array(n) };
        for (let x = 0; x < n; x++) {
          const stripe = Math.floor((x + 1) / awn.sw) & 1, c0 = stripe ? mix(AW[1], amb, 0.1) : AW[0];
          awn.hem[x] = mix(c0, ink, 0.45);
          awn.base[x] = awn.y1 + 1 + Math.round(1.6 * Math.sin(((x + 1) % awn.sw) / awn.sw * Math.PI));
          for (let y = 0; y < 13; y++) awn.body[y * n + x] = y < 2 ? mix(c0, amb, 0.25) : y > awn.y1 - 2 ? mix(c0, key, 0.14) : c0;
        }
        const wall = lightK === 'Twilight' ? pal('#221a34 #342848 #48385c') : pal('#382e46 #50425c #685672');
        const shelf = pal('#3a2418 #6a4228 #98663e');
        for (let y = 0; y < topY; y++) for (let x = 0; x < n; x++) gput(x, y, y < 15 ? wall[0] : (x >> 3) & 1 ? wall[1] : wall[2]);
        for (const sy of [24, 35]) {
          for (let x = 0; x < n; x++) { gput(x, sy, shelf[2]); gput(x, sy + 1, shelf[0]); }
          for (let x = 2; x < n - 4; x += 8) {
            const fl = FLAVOURS[R.pick(Object.keys(FLAVOURS))];
            for (let q = 0; q < 6; q++) for (let r = 0; r < 4; r++) gput(x + q, sy - 4 + r, r === 0 ? mix(fl[3], wall[2], 0.2) : mix(fl[1], wall[1], 0.3));
          }
        }
      }

      const clouds = setK === 'Parlour' ? [] : Array.from({ length: R.int(2, 3) }, () => ({ x: R.range(0, n + 20), y: R.range(3, Math.max(4, hy - 9)), w: R.range(7, 11), v: R.range(0.25, 0.6) }));
      const keys = Object.keys(FLAVOURS), lit = {};
      for (const k of keys) lit[k] = litRamp(FLAVOURS[k], key, amb);
      const coneT = litRamp(CONE, key, amb, 0.1, 0.18);
      const chocT = litRamp(CHOC, key, amb, 0.12, 0.15);
      const lightV = [side * 0.62, -0.6, 0.5];

      // Build holder/counter sprite
      const holder = { n, d: new Uint32Array(n * n) };
      for (let y = topY; y < n; y++) for (let x = 0; x < n; x++) {
        if (serveK === 'Dip Pair') {
          holder.d[y * n + x] = y === topY ? hx('#f6efe6') : y === topY + 1 ? hx('#d4c8be') : ((x >> 2) + (y >> 1)) & 1 ? HO[2] : HO[3];
        } else {
          holder.d[y * n + x] = y === topY ? HO[4] : y === topY + 1 ? HO[3] : y === topY + 2 ? HO[0] : y === topY + 3 ? HO[3] : ((x + 3) % 12 === 0 ? HO[1] : HO[2]);
        }
      }

      // Build individual cone sprites so each cone can independently bounce when tapped!
      const homeFl = [['Strawberry', 'Vanilla'], ['Mint', 'Chocolate', 'Strawberry'], ['Vanilla', 'Blueberry']];
      let coneDefs;
      if (serveK === 'Trio') {
        coneDefs = [11, 25, 39].map((x0, i) => {
          const ns = g.home ? [2, 3, 2][i] : R.pick([1, 2, 2, 3]);
          const fl = g.home ? homeFl[i] : Array.from({ length: ns }, () => R.pick(keys));
          const ct = g.home ? [30, 31, 29][i] : 29 + R.int(-2, 2) + (ns === 3 ? 2 : 0);
          const tp = g.home ? ['Sprinkles', 'Wafer', 'Cherry'][i] : (i === 1 ? topK : R.pick(['Sprinkles', 'Wafer', 'Cherry', 'Choc Dip', 'None']));
          return { x: x0 + (g.home ? 0 : R.range(-1.3, 1.3)), ct, ns, fl, s: 1.0, lean: g.home ? [-0.05, 0.01, 0.06][i] : R.range(-0.08, 0.08), top: tp, bowl: false, dipped: false };
        });
      } else if (serveK === 'Double' || serveK === 'Dip Pair') {
        const dip = serveK === 'Dip Pair';
        coneDefs = [16, 34].map((x0, i) => {
          const ns = R.pick([2, 3]);
          const fl = Array.from({ length: ns }, () => R.pick(keys));
          const ct = 29 + R.int(-1, 2) + (ns === 3 ? 1 : 0);
          return { x: x0 + R.range(-1.2, 1.2), ct, ns, fl, s: 1.16, lean: dip ? (i === 0 ? -0.1 : 0.1) : R.range(-0.08, 0.08), top: i === 0 ? topK : R.pick(['Sprinkles', 'Wafer', 'Cherry', 'Choc Dip']), bowl: false, dipped: dip };
        });
      } else {
        // Sundae Tower: grand centerpiece waffle bowl with 3 scoops + whipped cream peak + twin wafer sticks!
        const fl = [R.pick(keys), R.pick(keys), R.pick(keys)];
        coneDefs = [{ x: 25 + R.range(-1.5, 1.5), ct: 32, ns: 3, fl, s: 1.26, lean: 0, top: topK, bowl: true, dipped: false }];
      }

      const cxAt = (c, y) => c.x + c.lean * (topY - y);
      const halfW = (c, y) => {
        const cw = 5.1 * c.s;
        if (c.bowl) return cw * (1.28 - clamp((y - c.ct) / (topY - c.ct), 0, 1) * 0.56);
        return y < c.ct + 2 ? cw + 0.5 : cw * clamp(1 - (y - c.ct - 2) / (topY + 3 - c.ct - 2), 0.12, 1);
      };

      const cones = coneDefs.map((cd, i) => {
        const L = K.layer(n);
        const rx = 6.3 * cd.s, ry = 5.3 * cd.s, step = 7.2 * cd.s;
        // Shadows on holder
        const hx0 = Math.round(cxAt(cd, topY));
        const sw = cd.bowl ? 6 : 2;
        for (let x = hx0 - sw; x <= hx0 + sw; x++) { put(holder, x, topY, HO[0]); if (Math.abs(x - hx0) < sw) put(holder, x, topY + 1, HO[1]); }
        for (let k = sw + 1; k < sw + 7; k++) { put(holder, hx0 - side * k, topY + 1, mix(HO[3], amb, 0.4)); if (k < sw + 5) put(holder, hx0 - side * k, topY, mix(HO[4], amb, 0.4)); }
        // Draw waffle cone / bowl
        for (let y = cd.ct; y <= topY; y++) {
          const w = halfW(cd, y), cx = cxAt(cd, y);
          for (let x = Math.round(cx - w); x < Math.round(cx + w); x++) {
            const u = x + 0.5 - cx, nx = u / Math.max(1, w), rim = y < cd.ct + 2;
            const sideLit = nx * side > 0.35 ? 3 : nx * side < -0.45 ? 1 : 2;
            let col;
            if (cd.dipped && y < cd.ct + 4 + Math.round(Math.sin(u * 1.1) * 1.5)) {
              col = chocT[sideLit];
            } else if (rim) {
              col = y === cd.ct ? coneT[nx * side > -0.2 ? 4 : 3] : coneT[sideLit];
            } else {
              const a = ((Math.round(u * 1.4) + y) % 4 + 4) % 4, b = ((Math.round(u * 1.4) - y) % 4 + 4) % 4;
              col = a === 0 || b === 0 ? coneT[Math.max(0, sideLit - 1)] : coneT[sideLit];
            }
            if (wrapK !== 'Bare Waffle' && !cd.bowl && y >= cd.ct + 4 && y <= topY - 1) {
              const wy = y - (cd.ct + 4);
              if (wrapK === 'Striped Sleeve') col = ((Math.round(u) + wy) & 2) ? (sideLit > 2 ? hx('#fff4ea') : hx('#e6d6c6')) : (sideLit > 2 ? hx('#ff6c82') : hx('#cc3c56'));
              else if (wrapK === 'Polka Sleeve') col = (((Math.round(u) + 8) % 3 === 0) && (wy % 3 === 1)) ? hx('#fff6d6') : (sideLit > 2 ? hx('#58b4e6') : hx('#3282b8'));
              else if (wrapK === 'Mint Cuff') col = wy === 0 ? hx('#e6fff4') : (sideLit > 2 ? hx('#86d8bc') : hx('#4ea88e'));
              else if (wrapK === 'Gold Foil') col = ((Math.round(u) + wy) & 1) ? hx('#ffe688') : hx('#d89c2e');
            }
            put(L, x, y, col);
          }
        }
        // Draw scoops bottom-up (cleaner rounded silhouette with tapered ruffled lips!)
        let topY0 = cd.ct, topX0 = cd.x, topR0 = rx, tsy0 = cd.ct, topF0 = lit[cd.fl[0]];
        if (cd.bowl) {
          // Two base scoops side by side + one high center scoop + whipped cream crown & asymmetric wafer roll
          const poses = [[-5.2, 0.4, cd.fl[0], 0.92], [5.2, 0.4, cd.fl[1], 0.92], [0, -6.2, cd.fl[2], 0.94]];
          for (let k = 0; k < poses.length; k++) {
            const [ox, oy, fname, sc] = poses[k], F = lit[fname];
            const sx = cd.x + ox, sy = cd.ct - 2.6 + oy, r1 = rx * sc, r2 = ry * sc;
            K.ell(L, sx, sy, r1, r2, (x, y, nx, ny) => K.cel(nx, ny, lightV, [mix(F[0], F[1], 0.5), F[1], F[2], F[3]]));
            put(L, sx + side * r1 * 0.4, sy - r2 * 0.42, F[4]); put(L, sx + side * r1 * 0.4 - side, sy - r2 * 0.42 + 1, F[4]);
            if (k === 2) { topY0 = sy - r2; topX0 = sx; topR0 = r1; tsy0 = sy; topF0 = F; }
          }
          // Whipped cream peak + cherry + one tilted wafer biscuit on the right shoulder
          K.ell(L, topX0, topY0 + 1, 3.6, 2.2, (x, y, nx, ny) => ny < 0 ? hx('#fffdf6') : hx('#e8dec8'));
          K.ell(L, topX0, topY0 - 0.8, 2.0, 1.8, (x, y, nx, ny) => nx * side - ny > 0.2 ? hx('#ff9aa4') : hx('#de2638'));
          for (let r = 0; r < 7; r++) {
            const wx = Math.round(cd.x + 5.5 + r * 0.7), wy = Math.round(cd.ct - 8 - r);
            put(L, wx, wy, r & 1 ? CONE[3] : CONE[4]); put(L, wx + 1, wy, CONE[2]);
          }
        } else {
          for (let k = 0; k < cd.ns; k++) {
            const F = lit[cd.fl[k]], sy = cd.ct - 2.3 - k * step, sx = cxAt(cd, sy);
            const r1 = rx * (1.02 - k * 0.14), r2 = ry * (1.0 - k * 0.06), tex = cd.fl[k];
            K.ell(L, sx, sy, r1, r2, (x, y, nx, ny) => {
              let col = K.cel(nx, ny, lightV, [mix(F[0], F[1], 0.55), F[1], F[2], F[3]]);
              if (nx * nx + ny * ny > 0.78 && nx * side < 0) col = F[1];
              const hsh = K.hash(x, y, seed + k * 31 + i * 7);
              if ((tex === 'Mint' || tex === 'Vanilla') && hsh < 0.08 && ((x + y) & 1)) col = tex === 'Mint' ? hx('#3a1e14') : hx('#2a1a10');
              if (tex === 'Strawberry' && hsh < 0.07) col = hx('#c8284a');
              if (tex === 'Chocolate' && hsh < 0.06) col = F[3];
              if (tex === 'Blueberry' && hsh < 0.06) col = hx('#4a2a7a');
              return col;
            });
            // Tapered ruffled bottom lip (slightly narrower than scoop so scoops never look blocky!)
            const m = Math.max(1, Math.round(r1 / 3.0));
            for (let q = -m; q <= m; q++) {
              const bx = sx + q * (r1 * 0.82) / (m + 0.35), by = sy + r2 * 0.64 + (q & 1) * 0.45;
              K.ell(L, bx, by, 1.75, 1.45, (x, y, nx, ny) => ny > 0.45 ? F[0] : ny < -0.2 && nx * side > -0.4 ? F[2] : F[1]);
            }
            const hlx = sx + side * r1 * 0.4, hly = sy - r2 * 0.44;
            put(L, hlx, hly, F[4]); put(L, hlx - side, hly + 1, F[4]); put(L, hlx + side, hly, F[3]);
            if (k === cd.ns - 1) { topY0 = sy - r2; topX0 = sx; topR0 = r1; tsy0 = sy; topF0 = F; }
          }
        }
        // Toppers on top scoop
        if (cd.top === 'Sprinkles') {
          for (let q = 0; q < 13; q++) {
            const a = K.hash(q, i, seed) * TAU, rr = Math.sqrt(K.hash(q, i, seed + 1)) * 0.78;
            const x = Math.round(topX0 + Math.cos(a) * topR0 * rr), y = Math.round(tsy0 - 1 + Math.sin(a) * ry * 0.56 * rr);
            const col = SPRINK[q % SPRINK.length], o = q % 3;
            put(L, x, y, col); put(L, x + (o === 0 ? 1 : 0), y + (o === 1 ? 1 : 0) + (o === 2 ? -1 : 0), col);
          }
        } else if (cd.top === 'Wafer') {
          const wx = topX0 - side * topR0 * 0.34, wy = topY0 + 3;
          for (let r = 0; r < 7; r++) for (let q = 0; q < 5; q++) {
            const x = Math.round(wx + q - 2 - side * r * 0.68), y = Math.round(wy - r);
            if (r === 6 && (q === 0 || q === 4)) continue;
            put(L, x, y, (q === 2 || r === 2 || r === 4) ? CONE[2] : r > 4 ? CONE[4] : CONE[3]);
          }
        } else if (cd.top === 'Cherry') {
          const chx = topX0 + side * 0.8, chy = topY0 + 0.5;
          K.ell(L, chx, chy, 2.3, 2.2, (x, y, nx, ny) => nx * side + ny * -1 > 0.9 ? hx('#ffb0b8') : nx * side - ny > -0.2 ? hx('#e02a3a') : hx('#9a1424'));
          put(L, chx - side, chy - 3, hx('#4a7a2a')); put(L, chx - side * 2, chy - 4, hx('#4a7a2a')); put(L, chx - side * 2, chy - 5, hx('#3a5a22'));
        } else if (cd.top === 'Choc Dip') {
          K.ell(L, topX0, tsy0 - 1.2, topR0 * 0.96, ry * 0.72, (x, y, nx, ny) => ny > 0.15 + Math.sin(nx * 5) * 0.3 ? 0 : K.cel(nx, ny, lightV, [chocT[0], chocT[1], chocT[2], chocT[3]]));
          put(L, topX0 + side * topR0 * 0.35, tsy0 - ry * 0.4, chocT[4]);
        } else if (cd.top === 'Sparkler') {
          for (let q = 0; q < 6; q++) put(L, topX0, topY0 - q, q > 3 ? hx('#ffe088') : hx('#8a7a6a'));
        }
        return Object.assign(cd, {
          topY: topY0, topX: topX0, topR: topR0, topF: topF0, tsy: tsy0,
          spr: grab(n, L, ink), drips: [], next: (g.home ? [1.5, 6, 11][i] : R.range(1, 8)), k: 0, bounceT: -9,
        });
      });

      const order = cones.length === 3 ? [0, 2, 1] : cones.length === 2 ? [0, 1] : [0];
      const dripMax = topY - 1;
      let actSeq = 0;
      const startDrip = (c, t, uOpt) => {
        if (c.drips.length > 2) return;
        c.k++;
        const F = lit[c.fl[0]], u = uOpt !== undefined ? clamp(uOpt, -0.75, 0.75) : (K.hash(c.k, c.x | 0, seed) - 0.5) * 1.3;
        c.drips.push({ t0: t, u, L: 4 + K.hash(c.k, 7, seed) * 5.5, F, hold: 2.5 + K.hash(c.k, 9, seed) * 3.5 });
      };
      const puddles = [], bursts = [];
      if (g.home) cones[1].drips.push({ t0: -4, u: 0.35, L: 7, F: lit[cones[1].fl[0]], hold: 9 });
      const groundIdx = []; for (let i = 0; i < n * n; i++) if (gm[i]) groundIdx.push(i);
      const rain = lightK === 'Sunshower' && setK !== 'Parlour'
        ? Array.from({ length: 18 }, (_, k) => ({ x: K.hash(k, 5, seed) * n, y: K.hash(k, 6, seed) * topY, v: 26 + K.hash(k, 7, seed) * 14 }))
        : [];
      const gull = setK === 'Beach' || setK === 'Boardwalk' ? { x: R.range(0, n), y: R.range(4, Math.max(6, hy - 8)), v: R.range(2.2, 3.8) } : null;
      let meltAcc = 0;

      return (t, dt) => {
        dt = dt || 1 / 12;
        for (const tp of g.input.taps()) {
          actSeq++;
          const tx = tp.x * n, ty = tp.y * n;
          let best = cones[0]; for (const c of cones) if (Math.abs(c.x - tx) < Math.abs(best.x - tx)) best = c;
          if (Math.abs(best.x - tx) < 11 * best.s && ty > best.topY - 5 && ty < topY + 3) {
            best.bounceT = t;
            startDrip(best, t, (tx - best.x) / (6 * best.s));
            // Burst colourful sprinkles right at tap point!
            for (let q = 0; q < 10; q++) {
              const a = (q / 10) * TAU + K.hash(actSeq, q, seed) * 0.5;
              const spd = 7 + K.hash(actSeq + 3, q, seed) * 10;
              bursts.push({ x: tx, y: ty, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd - 9, t0: t, col: SPRINK[(q + actSeq) % SPRINK.length], life: 0.9 });
            }
          } else {
            // Tap sky/backdrop for sunny sparkle pop
            for (let q = 0; q < 8; q++) {
              const a = (q / 8) * TAU;
              bursts.push({ x: tx, y: ty, vx: Math.cos(a) * 11, vy: Math.sin(a) * 11, t0: t, col: q & 1 ? WHITE : key, life: 0.65 });
            }
          }
        }
        // Hold & drag: warm magnifying sunbeam melts whichever cone it touches!
        const drag = g.input.down && g.input.inside, mx = g.input.x * n, my = g.input.y * n;
        if (drag) {
          meltAcc += dt * 3.5;
          if (meltAcc >= 1) {
            meltAcc -= 1; actSeq++;
            for (const c of cones) {
              if (Math.hypot(mx - c.x, my - (c.ct - 4)) < 11 * c.s) {
                startDrip(c, t, (mx - c.x) / (6 * c.s));
                bursts.push({ x: mx, y: my, vx: (K.hash(actSeq, 1, seed) - 0.5) * 6, vy: -8 - K.hash(actSeq, 2, seed) * 5, t0: t, col: c.topF[4], life: 0.55 });
              }
            }
          }
        }
        for (const c of cones) if (t > c.next) { startDrip(c, t); c.next = t + 8 + K.hash(c.k, 3, seed) * 9; }

        d.set(sky.d);
        for (const st of stars) if (Math.sin(t * 2 + st.ph) > -0.2) put(g, st.x, st.y, key);
        for (const cl of clouds) {
          const x0 = ((cl.x + t * cl.v) % (n + 24)) - 12, y0 = cl.y;
          for (let k = 0; k < 3; k++) {
            const bx = x0 + (k - 1) * cl.w * 0.45, br = cl.w * (k === 1 ? 0.42 : 0.3), by = y0 - (k === 1 ? 1.2 : 0);
            K.ell(g, bx, by, br, br * 0.8, (x, y, nx, ny) => y > y0 + 1.5 || y > hy - 1 ? 0 : ny > 0.35 ? H.cloud[0] : nx * side + ny * 0.6 > -0.1 ? H.cloud[2] : H.cloud[1]);
          }
        }
        if (gull) {
          const gx = ((gull.x + t * gull.v) % (n + 12)) - 6, gy = gull.y + Math.sin(t * 2.2) * 1.1;
          const flap = Math.sin(t * 6.5) > 0 ? -1 : 1;
          put(g, gx, gy, H.cloud[2]); put(g, gx - 1, gy + flap, H.cloud[1]); put(g, gx + 1, gy + flap, H.cloud[1]);
        }
        // Distant turning Ferris wheel on Boardwalk
        if (wheel) {
          const ang0 = t * 0.35;
          for (let k = 0; k < 16; k++) { const a = k / 16 * TAU; put(g, wheel.x + Math.cos(a) * wheel.r, wheel.y + Math.sin(a) * wheel.r, wheel.rim); }
          for (let k = 0; k < 6; k++) {
            const a = ang0 + k / 6 * TAU;
            const gx = wheel.x + Math.cos(a) * wheel.r, gy = wheel.y + Math.sin(a) * wheel.r;
            put(g, wheel.x + Math.cos(a) * wheel.r * 0.5, wheel.y + Math.sin(a) * wheel.r * 0.5, wheel.rim);
            put(g, gx, gy, k & 1 ? hx('#ff6e7a') : hx('#ffe27a'));
          }
          put(g, wheel.x, wheel.y, wheel.col);
        }
        for (const i of groundIdx) d[i] = ground.d[i];
        for (const gl of glints) if (Math.sin(t * 1.6 + gl.ph) > 0.2) { const x = Math.round((gl.x + t * 0.4) % n); for (let q = 0; q < gl.w; q++) put(g, x + q, gl.y, H.glint); }
        if (bunting) {
          for (let x = 0; x < n; x++) {
            const sag = Math.round(bunting.y0 + 3.2 * Math.sin(x / n * Math.PI) + Math.sin(t * 3 + x * 0.25) * 0.4);
            put(g, x, sag, HO[0]);
            if (x % 5 === 2) { const fc = bunting.cols[(x / 5 | 0) & 3]; put(g, x, sag + 1, fc); put(g, x + 1, sag + 1, fc); put(g, x, sag + 2, fc); }
          }
        }
        if (awn) {
          for (let x = 0; x < n; x++) {
            const sc = Math.min(12, awn.base[x] + Math.round(Math.sin(t * 2.2 + x * 0.25) * 0.7));
            for (let y = 0; y < sc; y++) d[y * n + x] = awn.body[y * n + x];
            d[sc * n + x] = awn.hem[x];
          }
        }
        for (let i = topY * n; i < n * n; i++) d[i] = holder.d[i];
        // Stamp cones with subtle tap-bounce animation
        for (const i of order) {
          const c = cones[i], bt = t - c.bounceT;
          const by = bt >= 0 && bt < 0.45 ? -Math.round(Math.sin(bt / 0.45 * Math.PI) * 2.2) : 0;
          if (by) stampAt(d, n, c.spr, 0, by); else stamp(d, c.spr);
          if (c.top === 'Sparkler') {
            const sx = c.topX, sy = c.topY - 5 + by;
            put(g, sx, sy, WHITE);
            for (let q = 0; q < 5; q++) {
              const a = K.hash(Math.floor(t * 14), q + i * 9, seed) * TAU, r = 1.5 + K.hash(q, Math.floor(t * 14), seed) * 3.5;
              put(g, sx + Math.cos(a) * r, sy + Math.sin(a) * r, q & 1 ? hx('#ffea80') : hx('#ff8a38'));
            }
          }
        }
        // Drips running down cones + drying puddles
        for (const c of cones) {
          for (let k = c.drips.length - 1; k >= 0; k--) {
            const dr = c.drips[k], tau = t - dr.t0, len = dripMax - (c.ct + 1);
            let head = tau < 2.2 ? dr.L * ease(tau / 2.2) : dr.L + Math.min(1.5, (tau - 2.2) * 0.25), tail = 0;
            if (tau > 2.2 + dr.hold) { const v = (tau - 2.2 - dr.hold) * 3.4; head += v; tail = v * 0.9; }
            if (head >= len && !dr.pud) { dr.pud = 1; puddles.push({ x: cxAt(c, topY) + dr.u * 1.6, t0: t, c: dr.F }); }
            if (tail >= len) { c.drips.splice(k, 1); continue; }
            const h = Math.min(head, len);
            for (let q = Math.floor(tail); q <= h; q++) {
              const y = c.ct + 1 + q, w = halfW(c, y), x = Math.round(cxAt(c, y) + dr.u * w * 0.72 - 0.5);
              const tip = q >= h - 1.2 && head < len;
              put(g, x, y, q === Math.floor(tail) && tail > 0 ? dr.F[1] : dr.F[3]); put(g, x + 1, y, dr.F[2]);
              if (tip) { put(g, x - 1, y, dr.F[2]); put(g, x + 2, y, dr.F[1]); }
              if (q === Math.floor(h) && head < len) { put(g, x, y + 1, dr.F[1]); put(g, x + 1, y + 1, dr.F[0]); }
            }
          }
        }
        for (let k = puddles.length - 1; k >= 0; k--) {
          const p = puddles[k], a = t - p.t0, r = a < 1 ? 1 + a * 1.5 : 2.5 * (1 - (a - 1) / 14);
          if (r < 0.6) { puddles.splice(k, 1); continue; }
          K.ell(g, p.x, topY + 0.6, r, 0.9, (x, y, nx) => nx * side > 0.2 ? p.c[3] : p.c[2]);
        }
        // Sunshower rain streaks
        for (const r of rain) {
          const ry = (r.y + t * r.v) % topY, rx = (r.x + side * t * 5 + n * 4) % n;
          put(g, rx, ry, mix(H.glint, WHITE, 0.4)); put(g, rx - side * 0.5, ry - 1.5, mix(H.glint, H.sky[2], 0.4));
        }
        // Interactive warm magnifying sunbeam when holding/dragging
        if (drag) {
          addGlow(d, n, mx, my, 10, key, 0.62);
          put(g, mx, my, WHITE); put(g, mx - 1, my, key); put(g, mx + 1, my, key); put(g, mx, my - 1, key); put(g, mx, my + 1, key);
        }
        // Sprinkle & sparkle bursts
        for (let k = bursts.length - 1; k >= 0; k--) {
          const b = bursts[k];
          b.vy += 26 * dt; b.x += b.vx * dt; b.y += b.vy * dt;
          if (t - b.t0 > b.life || b.y >= n) { bursts.splice(k, 1); continue; }
          put(g, b.x, b.y, b.col); put(g, b.x + 1, b.y, b.col);
        }
        // Extra shown-only Side Treat on counter/cone
        if (sideTreatK !== 'None') {
          const mainC = cones[cones.length === 3 ? 1 : 0];
          const sx = side < 0 ? 5 : n - 6;
          if (sideTreatK === 'Macaron') {
            for (let dx = -2; dx <= 2; dx++) { put(g, sx + dx, topY - 2, hx('#ff8eb4')); put(g, sx + dx, topY - 1, hx('#fff6ea')); put(g, sx + dx, topY, hx('#e06492')); }
          } else if (sideTreatK === 'Mini Umbrella') {
            const ux = Math.round(mainC.topX + side * 4), uy = Math.round(mainC.topY - 2);
            put(g, ux, uy, hx('#d8a868')); put(g, ux, uy - 1, hx('#d8a868'));
            for (let dx = -3; dx <= 3; dx++) put(g, ux + dx, uy - 2 + (Math.abs(dx) > 2 ? 1 : 0), (dx + 4) & 1 ? hx('#ff5c74') : hx('#fff4de'));
            put(g, ux, uy - 3, hx('#ffd24c'));
          } else if (sideTreatK === 'Taster Spoon') {
            put(g, sx - 1, topY - 1, hx('#ff76a4')); put(g, sx, topY - 1, hx('#ffb0cc')); put(g, sx + 1, topY, hx('#ff76a4')); put(g, sx + 2, topY, hx('#d8487a'));
          } else if (sideTreatK === 'Berry Duo') {
            put(g, sx - 1, topY - 1, hx('#e02e42')); put(g, sx, topY - 1, hx('#ff8a96')); put(g, sx - 1, topY, hx('#a81a2c'));
            put(g, sx + 2, topY - 1, hx('#5a46a8')); put(g, sx + 3, topY - 1, hx('#9886de')); put(g, sx + 2, topY, hx('#3a2a76'));
          }
        }
        // Sub-legendary Rare Find overlays
        if (rf.tier === 1) {
          const mc = cones[cones.length === 3 ? 1 : 0], bt = t - mc.bounceT;
          const by = bt >= 0 && bt < 0.45 ? -Math.round(Math.sin(bt / 0.45 * Math.PI) * 2.2) : 0;
          const gx = Math.round(mc.topX), gy = Math.round(mc.tsy - 1 + by);
          const gold = [hx('#c88a1c'), hx('#f4c438'), hx('#fff29a'), WHITE];
          put(g, gx - 2, gy - 1, gold[1]); put(g, gx - 1, gy - 1, gold[2]); put(g, gx, gy, gold[1]); put(g, gx + 1, gy - 1, gold[2]); put(g, gx + 2, gy, gold[0]);
          put(g, gx - 1, gy + 1, gold[1]); put(g, gx + 1, gy + 1, gold[2]);
          const sp = Math.floor(t * 7) % 3;
          const sx0 = gx + (sp === 0 ? -3 : sp === 1 ? 2 : 0), sy0 = gy + (sp === 0 ? -3 : sp === 1 ? -2 : -4);
          put(g, sx0, sy0, WHITE); put(g, sx0 - 1, sy0, gold[2]); put(g, sx0 + 1, sy0, gold[2]); put(g, sx0, sy0 - 1, gold[2]); put(g, sx0, sy0 + 1, gold[2]);
        } else if (rf.tier === 2) {
          const mc = cones[cones.length === 3 ? 1 : 0];
          const gx = Math.round(clamp(mc.topX + (mc.topX > n * 0.5 ? -10 : 10) + Math.sin(t * 2.2) * 2.5, 5, n - 6));
          const gy = Math.round(clamp(mc.topY - 4 + Math.cos(t * 3.1) * 1.8, 4, topY - 8));
          const face = gx < mc.topX ? 1 : -1;
          const flap = Math.sin(t * 9) > 0 ? -1 : 1;
          // Cheeky hovering seagull eyeing the scoops
          put(g, gx - face, gy, hx('#dce4ec')); put(g, gx, gy, WHITE); put(g, gx + face, gy, WHITE);
          put(g, gx, gy + 1, hx('#c4d0dc')); put(g, gx + face, gy - 1, WHITE);
          put(g, gx + face * 2, gy - 1, hx('#f49828')); // orange beak
          put(g, gx + face, gy - 1, hx('#1c1824')); // eye (overwritten next? keep eye distinct)
          put(g, gx + face * 2, gy - 2, WHITE); put(g, gx + face, gy - 2, WHITE);
          put(g, gx + face * 2, gy - 1, hx('#1c1824')); put(g, gx + face * 3, gy - 1, hx('#f49828'));
          put(g, gx - face * 2, gy + flap, hx('#8e9eac')); put(g, gx - face * 3, gy + flap * 2, hx('#566678'));
          put(g, gx + face * 0, gy - 1 + flap, hx('#b8c6d4'));
          if (Math.sin(t * 4) > 0.3) put(g, gx + face * 3, gy - 3, hx('#ff6e90'));
        }
      };
    },
  });

  // =========================================================================================================
  // 2. POPCORN
  // Standard: popcorn machine behind glass with optimized precomputed corn texture + fast commitBox kettle,
  // 4 venues, 5 flavours incl. Rainbow Kettle, 5 machines incl. Brass Deco, 4 servings incl. Twin Cups.
  // Legendaries (1/400 total = 1/1200 each): Photon Kernel · Cosmic Nova · Bismuth Hopper.
  // =========================================================================================================
  const PUFFS = {
    Butter: pal('#7a5424 #d0aa5a #f2dc9a #fff4d4 #fffdf2'),
    Plain: pal('#5e544a #b8ac98 #e6dece #f8f4ea #ffffff'),
    Caramel: pal('#5a280c #a85a1e #dc9238 #f6c06a #ffe4ae'),
    Candy: pal('#6a2a4a #c4648c #f0a6c6 #ffd4e6 #fff4f8'),
  };
  const RAINBOW_PUFFS = [
    pal('#6a2448 #c45684 #f29ec0 #ffd0e4 #fff4f8'),
    pal('#7c5a18 #d8b446 #f8dc7e #fff2b8 #fffff2'),
    pal('#204878 #4a8ad4 #8cc4f6 #c6e6ff #f4fbff'),
    pal('#7a5424 #d0aa5a #f2dc9a #fff4d4 #fffdf2'),
  ];
  const MACHINES = {
    Red: pal('#3a0a10 #7a1420 #b8242e #e85a50 #ffb09a'),
    Teal: pal('#0a2a2c #145456 #22807c #52b4a4 #b8ecd8'),
    Yellow: pal('#3a2406 #7a5410 #c89422 #f0c84a #fff0b0'),
    Blue: pal('#0e1838 #1c3470 #2e56a8 #5a8ad8 #b8d0f8'),
    'Brass Deco': pal('#2c1c08 #644212 #a87822 #e2b444 #ffea9a'),
  };
  const TUBS = { Red: hx('#d8303a'), Blue: hx('#2e6ac8'), Mint: hx('#2c9472'), Pink: hx('#e8609a'), Gold: hx('#d89a28') };
  const STEEL = pal('#2a2630 #5a5460 #9a909a #d6ccc8 #fff6e6');
  const PSHAPES = [K.spr(['.##.', '####', '####', '.##.']), K.spr(['.##..', '#####', '####.', '.##..']), K.spr(['..#.', '.###', '####', '.##.']), K.spr(['.##.', '####', '.###', '..#.'])];

  // Shared precomputed popcorn lump texture builder (O(1) lookup during frame loop!).
  function makeCornTex(n, seed, palLit, palShd, bx, isRainbow, lamp, amb) {
    const GS = 4, GN = Math.ceil(n / GS) + 2, pts = [];
    for (let gy = 0; gy < GN; gy++) for (let gx = 0; gx < GN; gx++) {
      const x = gx * GS - GS, y = gy * GS - GS;
      pts.push([x + K.hash(x, y, seed) * 2.6, y + K.hash(y, x, seed + 1) * 2.6]);
    }
    const cellAt = (x, y) => {
      let b = 1e9, b2 = 1e9, bp = null; const cx = Math.floor((x + GS) / GS), cy = Math.floor((y + GS) / GS);
      for (let gy = Math.max(0, cy - 1); gy <= Math.min(GN - 1, cy + 1); gy++) for (let gx = Math.max(0, cx - 1); gx <= Math.min(GN - 1, cx + 1); gx++) {
        const p = pts[gy * GN + gx], dd = (p[0] - x - 0.5) ** 2 + (p[1] - y - 0.5) ** 2;
        if (dd < b) { b2 = b; b = dd; bp = p; } else if (dd < b2) b2 = dd;
      }
      return [bp, b, b2];
    };
    const texLit = new Uint32Array(n * n), texShd = new Uint32Array(n * n);
    const cellY = new Float32Array(n * n);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const [p, b, b2] = cellAt(x, y), i = y * n + x;
      cellY[i] = p ? p[1] : y;
      const pickPal = (lit) => {
        if (!isRainbow) return lit ? palLit : palShd;
        const base = RAINBOW_PUFFS[(Math.abs((p ? (p[0] * 3 + p[1] * 5) | 0 : 0) + seed)) & 3];
        return lit ? base.map(c => mix(c, lamp, 0.1)) : base.map(c => mix(c, amb, 0.25));
      };
      const evalC = (lit, bright) => {
        const T5 = pickPal(lit);
        if (!p) return T5[2];
        const dx = x + 0.5 - p[0], dy = y + 0.5 - p[1];
        if (Math.sqrt(b2) - Math.sqrt(b) < 0.75) return dy > -0.5 ? T5[1] : T5[2];
        if (!isRainbow && K.hash(p[0] * 7 | 0, p[1] * 7 | 0, seed) < 0.12 && Math.abs(dx) < 0.6 && Math.abs(dy) < 0.6) return hx('#a8581e');
        return dy + dx * 0.4 < -0.5 ? T5[bright ? 4 : 3] : dy > 0.8 ? T5[2] : T5[3];
      };
      texLit[i] = evalC(true, Math.abs(x - bx) < 16);
      texShd[i] = evalC(false, false);
    }
    return { texLit, texShd, cellY };
  }

  function makePopcornLeg(leg, U, g) {
    const { n, d } = g, LR = leg.R;
    const seed = LR.int(1, 9999);
    let actSeq = 0;

    // ---- Legendary 0: Photon Kernel (Tron-like Photon Rail Vector popper with laser beams & digital spark bursts) ----
    if (leg.id === 0) {
      const beamK = wpick(LR, [['Solar & Ice', 3], ['Plasma & Cyan', 3], ['Volt & Cobalt', 3]]);
      const deckK = wpick(LR, [['Horizon Grid', 3], ['Circuit Bus', 3], ['Hex Matrix', 3]]);
      const layK = wpick(LR, [['Left Arc', 3], ['Right Arc', 3], ['Twin Rails', 3]]);
      T(g, 'Beam Pair', beamK); T(g, 'Grid Deck', deckK); T(g, 'Rail Layout', layK);
      const BEAMS = {
        'Solar & Ice': { a: pal('#5c1a08 #b83c0c #ff7818 #ffbe52 #fff4d4'), b: pal('#082c4a #106894 #24d0f8 #86f2ff #ecfcff'), bg: pal('#050614 #090e24 #10183a #192550') },
        'Plasma & Cyan': { a: pal('#4c0c2c #a81e5c #ff3c88 #ff94be #ffedf5'), b: pal('#082e4a #12729c #28e0ff #8ef6ff #eeffff'), bg: pal('#070618 #0e0c2c #181442 #241c58') },
        'Volt & Cobalt': { a: pal('#542c08 #ac6210 #ffb21c #ffe270 #fffbe0'), b: pal('#0c2058 #1c4eb8 #3c94ff #98ceff #edf6ff'), bg: pal('#050818 #0a102c #121c44 #1c2a5e') },
      };
      const BM = BEAMS[beamK], A = BM.a, B = BM.b, BG = BM.bg, ink = hx('#050614');
      const twin = layK === 'Twin Rails';
      const spill = layK === 'Right Arc' ? -1 : 1;
      const kx = twin ? 25 : (spill > 0 ? 13 : 37), ky = twin ? 13 : 15;
      const hoppers = twin
        ? [{ x: 12, top: 32, bot: 46, w: 7.5 }, { x: 38, top: 32, bot: 46, w: 7.5 }]
        : [{ x: spill > 0 ? 31 : 19, top: 30, bot: 46, w: 10.5 }];

      const bg = { n, d: new Uint32Array(n * n) };
      K.bands(bg, 0, n, BG);
      // Deck pattern (Tron perspective horizon grid / orthogonal circuit bus / hex lattice)
      const horY = 23;
      if (deckK === 'Horizon Grid') {
        for (let x = 2; x < n - 2; x++) {
          bg.d[horY * n + x] = mix(BG[3], B[2], 0.55);
          bg.d[(horY - 1) * n + x] = mix(BG[2], A[2], 0.28);
        }
        // Perspective depth rows + converging rays
        const rows = [25, 27, 30, 34, 39, 45];
        for (const ry of rows) for (let x = 2; x < n - 2; x++) bg.d[ry * n + x] = mix(bg.d[ry * n + x], B[2], 0.42);
        for (let k = -4; k <= 4; k++) {
          X.line(bg, 25 + k * 2.5, horY, 25 + k * 11, 47, (x, y) => {
            if (x > 1 && x < n - 2 && y > horY && y < 47) bg.d[y * n + x] = mix(bg.d[y * n + x], B[1], 0.52);
          });
        }
      } else if (deckK === 'Circuit Bus') {
        for (const y0 of [9, 17, 26, 35, 43]) {
          for (let x = 3; x < n - 3; x++) if ((x + y0) % 11 < 8) bg.d[y0 * n + x] = mix(bg.d[y0 * n + x], B[1], 0.45);
        }
        for (const x0 of [8, 18, 32, 42]) {
          for (let y = 5; y < 46; y++) if ((y + x0) % 9 < 6) bg.d[y * n + x0] = mix(bg.d[y * n + x0], B[1], 0.45);
          for (const y0 of [9, 26, 43]) { put(bg, x0, y0, B[3]); put(bg, x0 + 1, y0, B[2]); }
        }
      } else {
        for (let y = 4; y < 46; y++) for (let x = 3; x < n - 3; x++) {
          const hx1 = (x + ((y >> 2) & 1) * 4) % 8, hy1 = y % 6;
          if (hy1 === 0 && hx1 > 1 && hx1 < 6) bg.d[y * n + x] = mix(bg.d[y * n + x], B[1], 0.48);
          else if ((hx1 === 1 || hx1 === 6) && (hy1 === 2 || hy1 === 4)) bg.d[y * n + x] = mix(bg.d[y * n + x], B[1], 0.42);
        }
      }

      // Precompute razor-thin glowing Photon Rail vector arcs from kettle to hopper(s)
      const railPts = [];
      for (let hi = 0; hi < hoppers.length; hi++) {
        const hp = hoppers[hi], dir = hp.x > kx ? 1 : -1;
        const steps = 28;
        for (let s = 0; s <= steps; s++) {
          const u = s / steps;
          const rx = kx + (hp.x - kx) * u;
          const ry = ky - 1 + (hp.top - 5 - (ky - 1)) * u - Math.sin(u * Math.PI) * (twin ? 7.5 : 8.5);
          railPts.push([Math.round(rx), Math.round(ry), hi, s, 0]);
          railPts.push([Math.round(rx - dir * 1.2), Math.round(ry + 2.2), hi, s, 1]);
          addGlow(bg.d, n, rx, ry, 3.0, (s & 1) ? A[2] : B[2], 0.24);
        }
      }
      K.glow(bg, kx, ky, 15, B[2], 4, 0.34);
      for (const hp of hoppers) K.glow(bg, hp.x, hp.top - 2, 16, A[2], 4, 0.34);

      // Hard-light Vector Hopper(s) + heaped luminous voxel-popcorn mound!
      const L = K.layer(n);
      const surf = new Float32Array(n).fill(44);
      for (const hp of hoppers) {
        for (let y = hp.top; y < hp.bot; y++) {
          const v = (y - hp.top) / (hp.bot - hp.top), w = hp.w * (1 - v * 0.24);
          const xL = Math.round(hp.x - w), xR = Math.round(hp.x + w);
          for (let x = xL; x <= xR; x++) {
            const u = (x + 0.5 - hp.x) / Math.max(1, w);
            const edge = x === xL || x === xR || y === hp.top || y === hp.bot - 1;
            const rib = Math.abs(u) < 0.1 || Math.abs(Math.abs(u) - 0.52) < 0.09;
            const bar = y === hp.top + 5 || y === hp.bot - 5;
            if (edge) put(L, x, y, y === hp.top ? B[4] : B[3]);
            else if (rib) put(L, x, y, A[2]);
            else if (bar) put(L, x, y, B[2]);
            else put(L, x, y, BG[1]);
          }
        }
        // Sculpted dome of bright glowing voxel-light popcorn puffs!
        for (let x = Math.round(hp.x - hp.w - 1); x <= Math.round(hp.x + hp.w + 1); x++) {
          const u = (x + 0.5 - hp.x) / (hp.w + 1.1); if (u * u >= 1) continue;
          const top = hp.top - (twin ? 5.6 : 6.8) * Math.sqrt(1 - u * u) + Math.sin(x * 1.45 + seed) * 0.85;
          if (x >= 0 && x < n) surf[x] = Math.min(surf[x], top);
          for (let y = Math.round(top); y <= hp.top; y++) {
            const cell = ((x >> 1) + (y >> 1)) & 1;
            const seam = ((x + (y >> 1)) % 4 === 0) && (y % 3 === 0);
            const rimEdge = y - top < 1.3;
            let col;
            if (rimEdge) col = Math.abs(u) > 0.62 ? B[4] : WHITE;
            else if (seam) col = A[1];
            else col = (y - top) < 3.4 ? (cell ? A[4] : A[3]) : (cell ? A[3] : A[2]);
            put(L, x, y, col);
          }
        }
      }
      const tubSpr = grab(n, L, ink);

      // Sleek Tron obsidian-and-laser outer frame with corner light-brackets
      const frame = { n, d: new Uint32Array(n * n) };
      for (let x = 0; x < n; x++) {
        const cor = x < 9 || x >= n - 9;
        put(frame, x, 0, BG[0]); put(frame, x, 1, cor ? B[3] : BG[2]);
        put(frame, x, n - 1, BG[0]); put(frame, x, n - 2, cor ? A[3] : BG[2]);
      }
      for (let y = 0; y < n; y++) {
        const cor = y < 9 || y >= n - 9;
        put(frame, 0, y, BG[0]); put(frame, 1, y, cor ? B[3] : BG[2]);
        put(frame, n - 1, y, BG[0]); put(frame, n - 2, y, cor ? A[3] : BG[2]);
      }
      const frameIdx = []; for (let i = 0; i < n * n; i++) if (frame.d[i]) frameIdx.push(i);

      const KB = K.layer(n);
      const puffs = [], sparks = [];
      let acc = 0, j = 0, surgeT = -9;
      const emitSpark = (x, y, t, col, cnt) => {
        for (let q = 0; q < cnt; q++) {
          if (sparks.length > 56) sparks.shift();
          const a = (q / cnt) * TAU + K.hash(actSeq + j, q, seed) * 0.4;
          const sp = 10 + K.hash(q, actSeq + j, seed) * 12;
          sparks.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, t0: t, col: (q & 1) ? col : WHITE });
        }
      };
      const spawn = (t, x0, y0, vx0, vy0, hot) => {
        if (puffs.length > 52) puffs.shift();
        j++;
        puffs.push({ x: x0, y: y0, px: x0, py: y0, vx: vx0, vy: vy0, s: j & 3, born: t, rest: -1, hot: hot ? 1 : 0 });
      };

      return (t, dt) => {
        dt = dt || 1 / 12;
        for (const tp of g.input.taps()) {
          actSeq++; surgeT = t;
          const px = tp.x * n, py = tp.y * n;
          emitSpark(px, py, t, A[3], 10);
          for (let q = 0; q < 6; q++) {
            const a = (q / 6) * TAU + K.hash(actSeq, q, seed);
            spawn(t, px, py, Math.cos(a) * 12, Math.sin(a) * 9 - 8, q & 1);
          }
        }
        const drag = g.input.down && g.input.inside, mx = g.input.x * n, my = g.input.y * n;
        const fast = (t - surgeT < 1.1 || drag) ? 2.8 : 1.0;
        acc += 2.6 * fast * dt;
        while (acc >= 1) {
          acc--;
          const dir = twin ? ((j & 1) ? 1 : -1) : spill;
          const h1 = K.hash(j + 1, 1, seed), h2 = K.hash(j + 1, 2, seed);
          spawn(t, kx + dir * 2, ky - 3, dir * (6 + h1 * 8), -9 - h2 * 7, j & 1);
          if ((j & 3) === 0) emitSpark(kx + dir * 2, ky - 4, t, B[3], 4);
        }

        d.set(bg.d);
        // Animated razor-thin Photon Rail beams with travelling laser pulses!
        const pulsePos = (t * 22 * fast) % 29;
        for (const [rx, ry, hi, s, sec] of railPts) {
          if (rx < 2 || rx >= n - 2 || ry < 2 || ry >= n - 2) continue;
          const dist = Math.abs(s - ((pulsePos + hi * 14) % 29));
          const col = dist < 1.8 ? WHITE : sec ? B[dist < 4 ? 4 : 2] : A[dist < 4 ? 4 : 2];
          d[ry * n + rx] = col;
        }
        // Suspended Tron Wireframe Reactor Kettle (dark obsidian + blazing cyan/orange wireframe!)
        for (let y = 2; y < ky - 4; y++) { put(KB, kx - 1, y, B[2]); put(KB, kx + 1, y, B[2]); put(KB, kx, y, BG[0]); }
        const kw = 6.2, kh = 5.0;
        K.ell(KB, kx, ky + 1.5, kw, kh, (x, y, nx, ny) => {
          const rr = Math.hypot(nx, ny);
          if (rr > 0.78) return ny < 0 ? B[4] : B[2];
          if (Math.abs(ny) < 0.22) return A[3];
          if (Math.abs(nx) < 0.16 && ny > 0) return B[3];
          return BG[0];
        });
        // Pulsing hot reactor core slit
        const coreCol = Math.sin(t * 14 * fast) > 0 ? WHITE : A[3];
        put(KB, kx, ky + 1, coreCol); put(KB, kx - 1, ky + 1, A[3]); put(KB, kx + 1, ky + 1, A[3]);
        // Twin snapping hard-light laser lids
        const kick = 1.6 + Math.abs(Math.sin(t * 8 * fast)) * 2.4;
        for (let q = -5; q <= 5; q++) {
          const lift = Math.abs(q) * 0.25 * kick;
          put(KB, kx + q, Math.round(ky - 3.5 - lift), Math.abs(q) > 3 ? WHITE : A[3]);
          put(KB, kx + q, Math.round(ky - 2.5 - lift), B[3]);
        }
        commitBox(g, KB, ink, kx - 8, 2, kx + 8, ky + 8);
        stamp(d, tubSpr);

        // Flying digital-vector popcorn puffs with glowing laser trail streaks!
        for (let k = puffs.length - 1; k >= 0; k--) {
          const p = puffs[k];
          p.px = p.x; p.py = p.y;
          if (p.rest < 0) {
            if (drag) {
              const dx = mx - p.x, dy = my - p.y, dd = Math.max(3, Math.hypot(dx, dy));
              if (dd < 18) { p.vx += (dx / dd * 40) * dt; p.vy += (dy / dd * 40 - 10) * dt; }
            }
            p.vy += 32 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
            if (p.x < 3) { p.x = 3; p.vx = Math.abs(p.vx) * 0.6; }
            if (p.x > n - 4) { p.x = n - 4; p.vx = -Math.abs(p.vx) * 0.6; }
            const sy = surf[clamp(Math.round(p.x), 0, n - 1)] - 1;
            if (p.vy > 0 && p.y >= sy) {
              p.y = sy; p.rest = t;
              if (p.hot) emitSpark(p.x, p.y, t, A[3], 4);
            }
            // Razor-thin laser trail behind moving puff
            const tx0 = p.x - p.vx * 0.08, ty0 = p.y - p.vy * 0.08;
            const tCol = p.hot ? A[2] : B[2];
            put(g, (p.x + tx0) * 0.5, (p.y + ty0) * 0.5, p.hot ? A[3] : B[3]);
            put(g, tx0, ty0, tCol);
          } else if (t - p.rest > 3.2) { puffs.splice(k, 1); continue; }
          if (t - p.born < 0.16) {
            put(g, p.x, p.y, WHITE); put(g, p.x - 1, p.y, A[3]); put(g, p.x + 1, p.y, A[3]); put(g, p.x, p.y - 1, B[3]); put(g, p.x, p.y + 1, B[3]);
          } else {
            K.blit(g, PSHAPES[p.s], p.x - 2, p.y - 2, (ch, q, r) => (q === 1 && r === 1) ? WHITE : (q + r < 3 ? A[4] : r > 2 ? B[3] : A[3]));
          }
        }
        // Digital spark bursts (crisp cross/pixel sparks!)
        for (let k = sparks.length - 1; k >= 0; k--) {
          const sp = sparks[k], age = t - sp.t0;
          sp.x += sp.vx * dt; sp.y += sp.vy * dt; sp.vx *= 0.92; sp.vy *= 0.92;
          if (age > 0.55 || sp.x < 2 || sp.x > n - 3 || sp.y < 2 || sp.y > n - 3) { sparks.splice(k, 1); continue; }
          put(g, sp.x, sp.y, age < 0.18 ? WHITE : sp.col);
        }
        // Interactive hold & drag: live twin-rail photon beam from kettle to cursor!
        if (drag) {
          addGlow(d, n, mx, my, 10, B[2], 0.55);
          X.line(g, kx, ky, mx, my, (x, y, i) => {
            put(g, x, y, (i + Math.floor(t * 16)) % 3 === 0 ? WHITE : A[3]);
            put(g, x, y + 1, B[2]);
          });
          put(g, mx, my, WHITE); put(g, mx - 2, my, B[4]); put(g, mx + 2, my, B[4]); put(g, mx, my - 2, A[4]); put(g, mx, my + 2, A[4]);
        }
        for (const i of frameIdx) d[i] = frame.d[i];
        // Pulsing neon border ticks
        const tick = Math.floor(t * 10) % 12;
        put(g, 12 + tick * 2, 1, A[3]); put(g, n - 13 - tick * 2, n - 2, B[3]);
      };
    }

    // ---- Legendary 1: Cosmic Nova (Zero-G nebula popper where kernels burst into floating starlight puffs) ----
    if (leg.id === 1) {
      const nebK = wpick(LR, [['Rose & Indigo', 3], ['Teal & Violet', 3], ['Amber & Plum', 3]]);
      const starK = wpick(LR, [['Gold Dust', 3], ['Ice Comet', 3], ['Rose Quartz', 3]]);
      const orbK = wpick(LR, [['Left Orbit', 3], ['Right Orbit', 3], ['Twin Rings', 3]]);
      T(g, 'Nebula', nebK); T(g, 'Starlight', starK); T(g, 'Crucible', orbK);
      const NEBS = {
        'Rose & Indigo': { bg: pal('#050618 #0c0d2a #18143e #281a52'), c1: hx('#e04c8a'), c2: hx('#5862e8'), rim: pal('#241a46 #5c4698 #a88ee6 #f0dcff') },
        'Teal & Violet': { bg: pal('#050c1a #0a1830 #122848 #1c3a5e'), c1: hx('#36c8d8'), c2: hx('#9a58f0'), rim: pal('#142a48 #346898 #7ec4ea #e8f8ff') },
        'Amber & Plum': { bg: pal('#0d0618 #1c0e2e #301644 #482058'), c1: hx('#f49a38'), c2: hx('#b8449c'), rim: pal('#341838 #783c64 #d48486 #ffe8c8') },
      };
      const SPAL = {
        'Gold Dust': pal('#784c14 #cfa03a #ffda78 #fff4c2 #ffffff'),
        'Ice Comet': pal('#1e487a #4a96d8 #90d6ff #d6f4ff #ffffff'),
        'Rose Quartz': pal('#6c204c #c4548a #f89ec8 #ffd8ec #ffffff'),
      };
      const NB = NEBS[nebK], PF = SPAL[starK], ink = hx('#08081e');
      const spill = orbK === 'Right Orbit' ? -1 : 1;
      const kx = orbK === 'Twin Rings' ? 14 : Math.round(n / 2 - spill * 11), ky = 15;
      const tx = orbK === 'Twin Rings' ? 33 : Math.round(n / 2 + spill * 5), tTop = 31, tBot = 46, tw = 10.5;
      const bg = { n, d: new Uint32Array(n * n) };
      K.bands(bg, 0, n, NB.bg);
      // Swirling nebula ribbon across deep space
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        const w = Math.sin(x * 0.11 + y * 0.08 + seed) + Math.cos(x * 0.07 - y * 0.13);
        if (w > 0.75) bg.d[y * n + x] = mix(bg.d[y * n + x], NB.c1, 0.34);
        else if (w < -0.85) bg.d[y * n + x] = mix(bg.d[y * n + x], NB.c2, 0.32);
      }
      K.glow(bg, kx, ky, 18, PF[2], 4, 0.35);
      K.glow(bg, tx, tTop - 2, 20, NB.c1, 4, 0.28);
      // Prismatic crystalline star-chalice tub
      const L = K.layer(n);
      for (let y = tTop; y < tBot; y++) {
        const v = (y - tTop) / (tBot - tTop), w = tw * (1 - v * 0.32);
        for (let x = Math.round(tx - w); x < Math.round(tx + w); x++) {
          const u = (x + 0.5 - tx) / Math.max(1, w);
          const facet = Math.floor((u + 1) * 2.5);
          const col = y === tTop ? WHITE : facet === 0 ? NB.rim[3] : facet === 1 ? NB.c1 : facet === 2 ? NB.rim[2] : facet === 3 ? NB.c2 : NB.rim[1];
          put(L, x, y, col);
        }
      }
      // Solid heaped dome of luminous starlight puffs overflowing the chalice rim!
      for (let x = Math.round(tx - tw - 1); x <= Math.round(tx + tw + 1); x++) {
        const u = (x + 0.5 - tx) / (tw + 1); if (u * u >= 1) continue;
        const top = tTop - 6.8 * Math.sqrt(1 - u * u) + Math.sin(x * 1.4 + seed) * 0.8;
        for (let y = Math.round(top); y <= tTop; y++) {
          const hsh = K.hash(x >> 1, y >> 1, seed);
          const lum = (y - top) / 7;
          put(L, x, y, lum < 0.28 ? PF[4] : lum < 0.58 ? (hsh < 0.25 ? WHITE : PF[3]) : lum < 0.82 ? PF[2] : PF[1]);
        }
      }
      const tubSpr = grab(n, L, ink);
      // Sleek cosmic gold-and-obsidian frame
      const frame = { n, d: new Uint32Array(n * n) };
      for (let x = 0; x < n; x++) { put(frame, x, 0, NB.rim[1]); put(frame, x, 1, NB.rim[3]); put(frame, x, n - 2, NB.rim[3]); put(frame, x, n - 1, NB.rim[1]); }
      for (let y = 0; y < n; y++) { put(frame, 0, y, NB.rim[1]); put(frame, 1, y, NB.rim[2]); put(frame, n - 2, y, NB.rim[2]); put(frame, n - 1, y, NB.rim[1]); }
      const frameIdx = []; for (let i = 0; i < n * n; i++) if (frame.d[i]) frameIdx.push(i);
      const stars = Array.from({ length: 24 }, (_, k) => ({ x: 3 + (K.hash(k, 2, seed) * (n - 6) | 0), y: 3 + (K.hash(k, 3, seed) * (n - 6) | 0), ph: k * 1.1 }));
      const puffs = Array.from({ length: 16 }, (_, k) => ({
        x: kx + (K.hash(k, 4, seed) - 0.5) * 24, y: ky + (K.hash(k, 5, seed) - 0.5) * 18,
        vx: (K.hash(k, 6, seed) - 0.5) * 6, vy: (K.hash(k, 7, seed) - 0.5) * 5,
        s: k & 3, born: -2, col: (k % 3 === 0) ? NB.c1 : PF[2],
      }));
      let acc = 0, j = 16;
      const novae = [];
      return (t, dt) => {
        dt = dt || 1 / 12;
        for (const tp of g.input.taps()) {
          actSeq++;
          const px = tp.x * n, py = tp.y * n;
          novae.push({ x: px, y: py, t0: t });
          for (let q = 0; q < 7; q++) {
            if (puffs.length > 48) puffs.shift();
            const a = (q / 7) * TAU + K.hash(actSeq, q, seed);
            puffs.push({ x: px, y: py, vx: Math.cos(a) * 12, vy: Math.sin(a) * 12, s: q & 3, born: t, col: (q & 1) ? NB.c1 : PF[3] });
          }
        }
        acc += 1.6 * dt;
        while (acc >= 1) {
          acc--; j++;
          if (puffs.length > 42) puffs.shift();
          const a = K.hash(j, 1, seed) * TAU;
          puffs.push({ x: kx, y: ky - 2, vx: Math.cos(a) * 5 + spill * 4, vy: Math.sin(a) * 4 + 1.5, s: j & 3, born: t, col: (j & 1) ? PF[3] : NB.c1 });
        }
        d.set(bg.d);
        for (const st of stars) if (Math.sin(t * 2.4 + st.ph) > -0.3) put(g, st.x, st.y, st.ph % 2 < 0.7 ? WHITE : NB.rim[3]);
        // Orbital kettle crucible with rotating golden ring(s)
        const rot = t * 1.4;
        for (let q = 0; q < 18; q++) {
          const a = rot + q / 18 * TAU;
          const rx = Math.cos(a) * 9, ry = Math.sin(a) * 3.5;
          if (Math.sin(a) < 0) put(g, kx + rx, ky + ry, PF[2]);
          if (orbK === 'Twin Rings' && Math.cos(a) < 0) put(g, kx + Math.sin(a) * 4, ky + Math.cos(a) * 8.5, NB.c2);
        }
        K.ell(g, kx, ky, 5.5, 5.2, (x, y, nx, ny) => {
          const r = Math.hypot(nx, ny);
          return r > 0.8 ? PF[2] : ny < -0.2 && nx < 0.2 ? NB.rim[2] : NB.bg[1];
        });
        put(g, kx - 1, ky - 2, WHITE);
        for (let q = 0; q < 18; q++) {
          const a = rot + q / 18 * TAU;
          const rx = Math.cos(a) * 9, ry = Math.sin(a) * 3.5;
          if (Math.sin(a) >= 0) put(g, kx + rx, ky + ry, WHITE);
          if (orbK === 'Twin Rings' && Math.cos(a) >= 0) put(g, kx + Math.sin(a) * 4, ky + Math.cos(a) * 8.5, NB.c1);
        }
        stamp(d, tubSpr);
        // Zero-G floating starlight puffs (pulled into a luminous orbit when holding/dragging!)
        const drag = g.input.down && g.input.inside, mx = g.input.x * n, my = g.input.y * n;
        if (drag) addGlow(d, n, mx, my, 12, NB.c1, 0.55);
        for (const p of puffs) {
          if (drag) {
            const dx = mx - p.x, dy = my - p.y, dist = Math.max(3, Math.hypot(dx, dy));
            p.vx += (dx / dist * 24 - dy / dist * 16) * dt;
            p.vy += (dy / dist * 24 + dx / dist * 16) * dt;
            p.vx *= 0.94; p.vy *= 0.94;
          } else {
            // Gentle drift toward star-chalice swirl
            p.vx += ((tx - p.x) * 0.25 + Math.sin(t + p.s) * 2) * dt;
            p.vy += ((tTop - 8 - p.y) * 0.25 + Math.cos(t * 1.3 + p.s) * 2) * dt;
            p.vx *= 0.97; p.vy *= 0.97;
          }
          p.x = clamp(p.x + p.vx * dt, 3, n - 4); p.y = clamp(p.y + p.vy * dt, 3, n - 4);
          if (t - p.born < 0.24) {
            put(g, p.x, p.y, WHITE); put(g, p.x - 1, p.y, PF[3]); put(g, p.x + 1, p.y, PF[3]); put(g, p.x, p.y - 1, PF[3]); put(g, p.x, p.y + 1, PF[3]);
          } else {
            K.blit(g, PSHAPES[p.s], p.x - 2, p.y - 2, (ch, q, r) => (q === 1 && r === 1) ? WHITE : (q + r < 3 ? PF[3] : p.col));
          }
        }
        // Expanding supernova cross-rings on tap
        for (let k = novae.length - 1; k >= 0; k--) {
          const nv = novae[k], age = t - nv.t0;
          if (age > 0.7) { novae.splice(k, 1); continue; }
          const r = 2 + age * 14;
          for (let q = -r; q <= r; q += 2) { put(g, nv.x + q, nv.y, age < 0.25 ? WHITE : NB.c1); put(g, nv.x, nv.y + q, age < 0.25 ? WHITE : PF[3]); }
        }
        for (const i of frameIdx) d[i] = frame.d[i];
      };
    }

    // ---- Legendary 2: Bismuth Hopper (Iridescent stepped bismuth alloy crystal popper with vivid rainbow oxide sheen) ----
    const cutK = wpick(LR, [['Left Crucible', 3], ['Right Crucible', 3], ['Crown Pedestal', 3]]);
    const sheenK = wpick(LR, [['Prism Gold', 3], ['Cyber Violet', 3], ['Chrome Cobalt', 3]]);
    const formK = wpick(LR, [['Terraced Vault', 3], ['Stepped Spire', 3], ['Crystal Arch', 3]]);
    T(g, 'Oxide Sheen', sheenK); T(g, 'Crystal Form', formK); T(g, 'Kettle Cut', cutK);
    const SHEENS = {
      'Prism Gold': { ox: pal('#244ec0 #1cc8c0 #d83c90 #ff8628 #ffd844 #fff8c8'), bg: pal('#070a18 #0e1428 #17203c #222e52'), puff: pal('#4a3014 #9e7226 #e8ba48 #ffe88e #ffffff'), hi: hx('#fff6cc') },
      'Cyber Violet': { ox: pal('#145ec4 #1ce0b0 #9240f0 #ff3c82 #ffb438 #fff0d4'), bg: pal('#090718 #120e2c #1c1642 #2a205a'), puff: pal('#342058 #7c4cb8 #c886f8 #f0d0ff #ffffff'), hi: hx('#f4e8ff') },
      'Chrome Cobalt': { ox: pal('#1c3c98 #34b8f8 #8878f8 #f06898 #f2c458 #f4fbff'), bg: pal('#060c1a #0c172e #142444 #1e345c'), puff: pal('#263858 #5c7ca8 #a4c4e4 #dceeff #ffffff'), hi: hx('#f0f8ff') },
    };
    const SH = SHEENS[sheenK], OX = SH.ox, BG = SH.bg, PF = SH.puff, ink = hx('#070a16');
    const CHROME = pal('#161c30 #344060 #7284aa #c6d6ee #f8fbff');
    const crown = cutK === 'Crown Pedestal';
    const spill = cutK === 'Right Crucible' ? -1 : 1;
    const kx = crown ? 25 : (spill > 0 ? 13 : 37), ky = crown ? 13 : 16;
    const tx = crown ? 25 : (spill > 0 ? 31 : 19), tTop = crown ? 30 : 29, tBot = 46, tw = crown ? 12.0 : 10.5;

    const bg = { n, d: new Uint32Array(n * n) };
    K.bands(bg, 0, n, BG);
    const shimmerPts = []; // [idx, tier] for fast animated thin-film oxide sweep!
    // Helper: crisp stepped bismuth hopper-crystal geometry (bgDim < 1 keeps backdrop moody so foreground gleams!)
    const drawBismuthBox = (dst, x0, y0, w, h, tiers, phase, trackShimmer, bgDim) => {
      for (let ti = 0; ti < tiers; ti++) {
        const bx0 = Math.round(x0 + ti * 2), by0 = Math.round(y0 + ti * 2);
        const bw = Math.round(w - ti * 4), bh = Math.round(h - ti * 4);
        if (bw < 3 || bh < 3) break;
        const raw = OX[(ti + phase) % OX.length];
        const cFace = bgDim ? mix(raw, BG[0], bgDim) : raw;
        const cHi = bgDim ? mix(raw, BG[2], bgDim * 0.45) : mix(raw, WHITE, 0.56);
        const cShd = mix(cFace, BG[0], 0.62);
        for (let y = by0; y < by0 + bh; y++) for (let x = bx0; x < bx0 + bw; x++) {
          if (x < 0 || y < 0 || x >= n || y >= n) continue;
          const isTop = y === by0, isLeft = x === bx0, isBot = y === by0 + bh - 1, isRight = x === bx0 + bw - 1;
          const isRim = isTop || isLeft || isBot || isRight;
          if (!isRim && ti < tiers - 1) continue;
          let col = (isTop || isLeft) ? cHi : (isBot || isRight) ? cShd : cFace;
          if (!bgDim && isTop && isLeft) col = WHITE;
          dst.d[y * n + x] = col;
          if (trackShimmer && (isTop || isLeft) && ((x + y) & 1) === 0) shimmerPts.push([y * n + x, ti + phase, bgDim ? 1 : 0]);
        }
        for (let x = bx0 + 1; x < bx0 + bw - 1; x++) if (by0 + 1 >= 0 && by0 + 1 < n && x >= 0 && x < n) dst.d[(by0 + 1) * n + x] = mix(cFace, BG[0], 0.5);
      }
    };
    // Moody dark-metallic stepped bismuth architecture framing open dark space behind foreground!
    if (formK === 'Terraced Vault') {
      drawBismuthBox(bg, 3, 3, 18, 18, 4, 0, true, 0.56);
      drawBismuthBox(bg, 29, 3, 18, 18, 4, 2, true, 0.56);
      drawBismuthBox(bg, 3, 27, 14, 15, 3, 4, true, 0.62);
      drawBismuthBox(bg, 33, 27, 14, 15, 3, 1, true, 0.62);
    } else if (formK === 'Stepped Spire') {
      drawBismuthBox(bg, 2, 4, 12, 38, 3, 0, true, 0.52);
      drawBismuthBox(bg, 36, 4, 12, 38, 3, 2, true, 0.52);
    } else {
      drawBismuthBox(bg, 3, 3, 44, 20, 4, 1, true, 0.58);
      drawBismuthBox(bg, 12, 6, 26, 13, 2, 3, true, 0.68);
    }
    // Brushed dark-titanium stage plinth reflecting subtle oxide pools
    for (let y = 42; y < n; y++) for (let x = 0; x < n; x++) {
      bg.d[y * n + x] = y === 42 ? CHROME[3] : y === 43 ? mix(OX[Math.floor(x / 10) % OX.length], BG[0], 0.35) : (x % 7 === 0 ? CHROME[0] : BG[1]);
    }
    K.glow(bg, tx, tTop - 3, 17, OX[4], 4, 0.28);

    // Monumental stepped Bismuth Hopper Vessel overflowing with sculpted metallic-iridescent popcorn!
    const L = K.layer(n);
    const surf = new Float32Array(n).fill(42);
    for (let y = tTop; y < tBot; y++) {
      const v = (y - tTop) / (tBot - tTop), w = tw * (1 - v * 0.14);
      const xL = Math.round(tx - w), xR = Math.round(tx + w);
      for (let x = xL; x <= xR; x++) {
        const dx = Math.abs(x - tx), dy = Math.abs(y - (tTop + (tBot - tTop) * 0.5));
        const ring = Math.floor(Math.max(dx * 0.78, dy * 1.15) / 2.2);
        const edge = x === xL || x === xR || y === tTop || y === tBot - 1;
        let col = OX[(ring + 1) % OX.length];
        if (edge) col = (y === tTop || x === xL) ? WHITE : CHROME[0];
        else if (x < tx - w * 0.35) col = mix(col, WHITE, 0.42);
        else if (x > tx + w * 0.4) col = mix(col, BG[0], 0.45);
        put(L, x, y, col);
      }
    }
    // Crisp stepped concentric hopper-crystal emblem recessed into front of vessel!
    drawBismuthBox(L, tx - Math.round(tw * 0.56), tTop + 3, Math.round(tw * 1.12), 11, 3, 2, false, 0);
    // Chunky sculpted mound of mirror-polished metallic & oxide-rimmed popcorn lumps (NO confetti noise!)
    const { texLit: bTex } = makeCornTex(n, seed, PF, PF.map(c => mix(c, BG[0], 0.35)), tx, false, SH.hi, BG[0]);
    for (let x = Math.round(tx - tw - 1); x <= Math.round(tx + tw + 1); x++) {
      const u = (x + 0.5 - tx) / (tw + 1.1); if (u * u >= 1) continue;
      const top = tTop - 6.8 * Math.sqrt(1 - u * u) + Math.sin(x * 1.45 + seed) * 0.8;
      if (x >= 0 && x < n) surf[x] = Math.min(surf[x], top);
      for (let y = Math.round(top); y <= tTop; y++) {
        let col = bTex[y * n + x];
        // Clean iridescent oxide thin-film tint along lower/side rims of the metallic popcorn dome!
        if (y - top < 1.2) col = WHITE;
        else if (Math.abs(u) > 0.56) col = mix(col, OX[u < 0 ? 1 : 2], 0.48);
        else if (y > tTop - 2) col = mix(col, OX[3], 0.35);
        put(L, x, y, col);
      }
    }
    const tubSpr = grab(n, L, ink);

    // Stepped Bismuth-Alloy Crucible Kettle sprite (with razor-sharp chrome bevels & gleaming metallic mouth)
    const KL = K.layer(n);
    for (let y = 2; y < ky - 3; y++) { put(KL, kx - 1, y, CHROME[4]); put(KL, kx, y, CHROME[2]); put(KL, kx + 1, y, CHROME[0]); }
    drawBismuthBox(KL, kx - 7, ky - 2, 14, 10, 3, 3, false, 0);
    for (let x = kx - 5; x <= kx + 5; x++) {
      put(KL, x, ky - 3, (x & 1) ? WHITE : PF[3]);
      if (Math.abs(x - kx) < 4) put(KL, x, ky - 4, PF[4]);
    }
    const potSpr = grab(n, KL, ink);

    // Sleek beveled titanium border frame with iridescent oxide accents
    const frame = { n, d: new Uint32Array(n * n) };
    for (let x = 0; x < n; x++) {
      const band = OX[Math.floor(x / 10) % OX.length];
      put(frame, x, 0, CHROME[0]); put(frame, x, 1, x < 24 ? CHROME[4] : band);
      put(frame, x, n - 2, band); put(frame, x, n - 1, CHROME[0]);
    }
    for (let y = 0; y < n; y++) {
      const band = OX[Math.floor(y / 10) % OX.length];
      put(frame, 0, y, CHROME[0]); put(frame, 1, y, y < 24 ? CHROME[4] : band);
      put(frame, n - 2, y, band); put(frame, n - 1, y, CHROME[0]);
    }
    const frameIdx = []; for (let i = 0; i < n * n; i++) if (frame.d[i]) frameIdx.push(i);

    const puffs = [], glints = [];
    let acc = 0, j = 0, flashT = -9;
    return (t, dt) => {
      dt = dt || 1 / 12;
      for (const tp of g.input.taps()) {
        actSeq++; flashT = t;
        const px = tp.x * n, py = tp.y * n;
        glints.push({ x: px, y: py, t0: t, col: OX[actSeq % OX.length] });
        for (let q = 0; q < 7; q++) {
          const a = (q / 7) * TAU + K.hash(actSeq, q, seed);
          puffs.push({ x: px, y: py, vx: Math.cos(a) * 11, vy: Math.sin(a) * 9 - 8, s: q & 3, born: t, rest: -1, ox: (q + actSeq) % OX.length });
        }
      }
      const drag = g.input.down && g.input.inside, mx = g.input.x * n, my = g.input.y * n;
      const fast = (t - flashT < 0.9 || drag) ? 2.6 : 1.0;
      acc += 2.3 * fast * dt;
      while (acc >= 1) {
        acc--; j++;
        if (puffs.length > 54) puffs.shift();
        const dir = crown ? ((j & 1) ? 1 : -1) : spill;
        const h1 = K.hash(j, 1, seed), h2 = K.hash(j, 2, seed);
        puffs.push({ x: kx + dir * 2, y: ky - 4, vx: dir * (3.5 + h1 * 8), vy: -8 - h2 * 7, s: j & 3, born: t, rest: -1, ox: j % OX.length });
        if ((j & 3) === 0) glints.push({ x: kx + dir * 2, y: ky - 5, t0: t, col: OX[(j + 2) % OX.length] });
      }
      d.set(bg.d);
      // Subtle dark-metallic thin-film oxide shimmer gliding across background bismuth crystal ledges!
      const sweep = (t * 2.2 + (drag ? mx * 0.08 : 0)) % OX.length;
      const flash = t - flashT < 0.3;
      for (const [idx, ti, isBg] of shimmerPts) {
        const ph = (ti + Math.floor(sweep)) % OX.length;
        d[idx] = flash ? mix(OX[ph], WHITE, 0.5) : mix(OX[ph], BG[0], isBg ? 0.42 : 0);
      }
      const bob = Math.round(Math.sin(t * 5 * fast) * 0.8);
      stampAt(d, n, potSpr, 0, bob);
      const lidLift = Math.round(2 + Math.abs(Math.sin(t * 7 * fast)) * 2.2);
      for (let q = -5; q <= 5; q++) {
        put(g, kx + q, ky - 4 - lidLift + bob, Math.abs(q) < 3 ? WHITE : CHROME[3]);
        put(g, kx + q, ky - 3 - lidLift + bob, OX[(Math.abs(q) + Math.floor(t * 4)) % OX.length]);
      }
      stamp(d, tubSpr);
      for (let q = 0; q < 4; q++) {
        if (Math.sin(t * 5 + q * 1.9) > 0.45) {
          const sx = Math.round(tx + (K.hash(q, 7, seed) - 0.5) * tw * 1.4);
          const sy = Math.round(tTop - 2 - K.hash(q, 8, seed) * 4.5);
          put(g, sx, sy, WHITE); put(g, sx - 1, sy, SH.hi); put(g, sx + 1, sy, SH.hi);
        }
      }
      for (let k = puffs.length - 1; k >= 0; k--) {
        const p = puffs[k];
        if (p.rest < 0) {
          if (drag) {
            const dx = mx - p.x, dy = my - p.y, dd = Math.max(3, Math.hypot(dx, dy));
            if (dd < 16) { p.vx += (dx / dd * 34 - dy / dd * 18) * dt; p.vy += (dy / dd * 34 + dx / dd * 18) * dt; }
          }
          p.vy += 32 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
          if (p.x < 3) { p.x = 3; p.vx = Math.abs(p.vx) * 0.5; }
          if (p.x > n - 4) { p.x = n - 4; p.vx = -Math.abs(p.vx) * 0.5; }
          const sy = surf[clamp(Math.round(p.x), 0, n - 1)] - 1;
          if (p.vy > 0 && p.y >= sy) { p.y = sy; p.rest = t; }
        } else if (t - p.rest > 3.5) { puffs.splice(k, 1); continue; }
        const oc = OX[p.ox];
        K.blit(g, PSHAPES[p.s], p.x - 2, p.y - 2, (ch, q, r) => (q === 1 && r === 0) ? WHITE : (q + r < 3 ? PF[3] : r > 2 ? oc : PF[2]));
      }
      for (let k = glints.length - 1; k >= 0; k--) {
        const gl = glints[k], age = t - gl.t0;
        if (age > 0.45) { glints.splice(k, 1); continue; }
        const r = 1 + Math.round(age * 9);
        put(g, gl.x, gl.y, WHITE);
        put(g, gl.x - r, gl.y, gl.col); put(g, gl.x + r, gl.y, gl.col);
        put(g, gl.x, gl.y - r, gl.col); put(g, gl.x, gl.y + r, gl.col);
      }
      if (drag) {
        addGlow(d, n, mx, my, 10, OX[Math.floor(t * 5) % OX.length], 0.55);
        put(g, mx, my, WHITE);
      }
      for (const i of frameIdx) d[i] = frame.d[i];
    };
  }

  add({
    name: 'Popcorn', countTraits: ["Flavour","Machine","Serving","Rare Find"], seed: 0, sizes: [50], fps: 12,
    interactive: 'Tap anywhere for a popcorn burst (tap the kettle to tip & dump it!); hold & drag to tilt the kettle and bat flying puffs.',
    recipe: 'A glowing glass popcorn machine with a tilting steel kettle, hinged lids, and tumbling puffs pouring into striped cups or carnival buckets across fairground, cinema, retro diner, and movie night backdrops. Tap anywhere to pop a burst or drag to steer the kettle and swirl puffs. In homage to the Kettle Pop collection from Drop 03.',
    make(R, U, g) {
      const leg = legOf(g, 'Popcorn', ['Photon Kernel', 'Cosmic Nova', 'Bismuth Hopper']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');
      if (leg) return makePopcornLeg(leg, U, g);
      const rf = rareOf(g, 'Popcorn', 'Golden Kernel', 'Cinema Mouse');
      T(g, 'Rare Find', rf.label);
      const E = extraOf(g, 'Popcorn');
      const marqK = choose(g, E, 'Classic Trim', [['Classic Trim', 24], ['Chasing Bulbs', 22], ['Star Pennants', 20], ['Neon Strip', 18], ['Ticket Trim', 16]]);
      const counterK = choose(g, E, 'None', [['None', 24], ['Butter Pitcher', 20], ['Salt Shaker', 20], ['Soda Cup', 18], ['Ticket Stub', 18]]);
      T(g, 'Marquee', marqK);
      T(g, 'Counter Extra', counterK);

      const { n, d } = g;
      const flavK = choose(g, R, 'Butter', [['Butter', 40], ['Caramel', 25], ['Plain', 20], ['Candy', 10], ['Rainbow Kettle', 5]]);
      const machK = choose(g, R, 'Red', [['Red', 35], ['Teal', 25], ['Yellow', 20], ['Blue', 15], ['Brass Deco', 5]]);
      const venueK = choose(g, R, 'Fairground', [['Fairground', 35], ['Cinema', 30], ['Retro Diner', 20], ['Movie Night', 15]]);
      const servK = choose(g, R, 'Classic Tub', [['Classic Tub', 45], ['Big Bucket', 25], ['Twin Cups', 20], ['Carnival Box', 10]]);
      const tubK = choose(g, R, 'Red', [['Red', 35], ['Blue', 25], ['Mint', 15], ['Pink', 15], ['Gold', 10]]);
      T(g, 'Flavour', flavK); T(g, 'Machine', machK); T(g, 'Venue', venueK); T(g, 'Serving', servK);

      const isRainbow = flavK === 'Rainbow Kettle';
      const PF = isRainbow ? PUFFS.Butter : PUFFS[flavK];
      const MC = MACHINES[machK], seed = R.int(1, 999), ink = hx('#1e0c0c');
      const lamp = hx('#ffd88a');
      const amb = venueK === 'Retro Diner' ? hx('#264252') : venueK === 'Cinema' ? hx('#2a1026') : venueK === 'Movie Night' ? hx('#121a38') : hx('#1c1438');

      const spill = g.home ? 1 : R.sign();
      const kx = g.home ? 13 : Math.round(n / 2 - spill * R.range(10, 13)), rim = g.home ? 15 : R.int(13, 17);
      const tw = servK === 'Big Bucket' ? 13 : servK === 'Twin Cups' ? 7.2 : g.home ? 11 : R.range(10, 12);
      const tx = servK === 'Twin Cups' ? Math.round(n / 2 + spill * 2) : Math.round(n / 2 + spill * (g.home ? 4 : R.range(2, 6)));
      const tTop = servK === 'Big Bucket' ? 30 : g.home ? 29 : R.int(28, 31), tBot = 47;
      const floorY = 41 + (g.home ? 0 : R.int(-2, 1));

      // ---- Venue backdrop behind glass ----
      const bg = { n, d: new Uint32Array(n * n) };
      const bulbs = [];
      if (venueK === 'Fairground') {
        K.bands(bg, 0, n, pal('#140e2c #1c1438 #261a44 #2e1e48'));
        for (const [y0, sag] of [[g.home ? 8 : R.int(6, 10), 5], [g.home ? 22 : R.int(19, 25), 4]]) {
          const ph = R.range(0, 1);
          for (let x = 3; x < n - 3; x++) { const v = (x - 3) / (n - 6); put(bg, x, Math.round(y0 + sag * 4 * v * (1 - v)), hx('#3a2a4a')); }
          for (let k = 0; k < 7; k++) {
            const x = 3 + (k + ph) * (n - 6) / 7, v = (x - 3) / (n - 6);
            bulbs.push({ x: Math.round(x), y: Math.round(y0 + sag * 4 * v * (1 - v)) + 1, c: [hx('#ffcc5a'), hx('#ff6a7a'), hx('#7ad0ff'), hx('#ffe6a8')][(k + bulbs.length) % 4], ph: k * 1.7 });
          }
        }
      } else if (venueK === 'Cinema') {
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          const f = (x + Math.round(Math.sin(y * 0.15) * 1.2)) % 7;
          bg.d[y * n + x] = f < 2 ? hx('#360c20') : f < 4 ? hx('#581630') : f < 6 ? hx('#6e203a') : hx('#481228');
        }
        // Art-deco warm wall sconces behind the curtains
        for (const sx of [9, n - 10]) {
          rect(bg, sx - 1, 14, 3, 5, hx('#a87828'));
          put(bg, sx, 13, hx('#ffe69a'));
          bulbs.push({ x: sx, y: 12, c: hx('#ffd87a'), ph: sx });
        }
      } else if (venueK === 'Retro Diner') {
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          bg.d[y * n + x] = (x % 6 === 0 || y % 6 === 0) ? hx('#1c323e') : ((x / 6 + y / 6) | 0) & 1 ? hx('#2e4c5a') : hx('#3b5d6c');
        }
        // Soft neon accent trim across diner wall
        for (let x = 4; x < n - 4; x++) { put(bg, x, 13, hx('#ff6a8c')); put(bg, x, 14, hx('#48b8d8')); }
      } else {
        // Movie Night: cozy starry window behind the popper
        K.bands(bg, 0, n, pal('#0a1028 #121c3e #1c2852 #243260'));
        for (let y = 4; y < 44; y++) { put(bg, 25, y, hx('#2a2234')); }
        for (let x = 3; x < n - 3; x++) { put(bg, x, 22, hx('#2a2234')); }
        // Crescent moon in window
        const mx0 = spill > 0 ? 37 : 13;
        K.ell(bg, mx0, 12, 4, 4, (x, y, nx, ny) => Math.hypot(nx - 0.35, ny + 0.15) < 0.8 ? 0 : hx('#ffefc4'));
        for (let k = 0; k < 10; k++) bulbs.push({ x: 5 + (K.hash(k, 4, seed) * (n - 10) | 0), y: 6 + (K.hash(k, 5, seed) * 24 | 0), c: hx('#e8f2ff'), ph: k * 1.9 });
      }

      const bx = Math.round(clamp((kx + tx) / 2 + spill * (g.home ? 3 : R.int(1, 5)), 11, n - 12));
      K.glow(bg, bx, 5, 40, lamp, 6, 0.42);
      const PW = PF.map(c => mix(c, lamp, 0.12)), PS = PF.map(c => mix(c, amb, 0.25));
      const { texLit, texShd, cellY } = makeCornTex(n, seed, PW, PS, bx, isRainbow, lamp, amb);

      const surf = new Float32Array(n).fill(n);
      const heapTop = x => floorY - 2.2 * Math.cos((x - n / 2) / n * 2.2) + Math.sin(x * 0.9 + seed) * 0.6;
      for (let x = 0; x < n; x++) {
        const top = heapTop(x); surf[x] = top;
        for (let y = Math.round(top); y < 46; y++) {
          const i = y * n + x;
          if (y === Math.round(top) && cellY[i] > y + 1) continue;
          bg.d[i] = (1 - Math.abs(x - bx) / 30 - (y - top) / 12) > 0.15 ? texLit[i] : texShd[i];
        }
      }

      // ---- Tub(s) sprite ----
      const L = K.layer(n), TC = K.tones(TUBS[tubK]), TW = pal('#8a8090 #d8ccc4 #f4ece0 #fffaf0');
      const drawTub = (cx, w0, topY0, botY0, carnival) => {
        for (let y = topY0; y < botY0; y++) {
          const v = (y - topY0) / (botY0 - topY0), w = w0 * (1 - v * (carnival ? 0.15 : 0.22));
          for (let x = Math.round(cx - w); x < Math.round(cx + w); x++) {
            const u = (x + 0.5 - cx) / Math.max(1, w);
            const st = Math.floor((Math.asin(clamp(u, -1, 1)) / Math.PI + 0.5) * (w0 > 9 ? 9 : 7)) & 1;
            const sh = u > 0.62 ? 0 : u < -0.55 ? 2 : 1, top = y < topY0 + 2;
            const c = st ? [TC[1], TC[2], TC[3]][sh] : [TW[1], TW[2], TW[3]][sh];
            put(L, x, y, top ? (y === topY0 ? (st ? TC[4] : TW[3]) : (st ? TC[2] : TW[2])) : y > botY0 - 3 ? mix(c, amb, 0.3) : c);
          }
        }
        if (carnival) {
          // Gold star badge on front of Carnival Box
          const sy = Math.round((topY0 + botY0) * 0.52);
          put(L, cx, sy - 2, hx('#ffe272')); put(L, cx, sy + 2, hx('#ffe272')); put(L, cx - 2, sy, hx('#ffe272')); put(L, cx + 2, sy, hx('#ffe272'));
          rect(L, cx - 1, sy - 1, 3, 3, hx('#f4b838')); put(L, cx, sy, WHITE);
        }
        for (let x = Math.round(cx - w0 - 1.5); x <= Math.round(cx + w0 + 1.5); x++) {
          const u = (x + 0.5 - cx) / (w0 + 1.2); if (u * u >= 1) continue;
          const top = topY0 - 0.5 - (w0 * 0.58) * Math.sqrt(1 - u * u) + Math.sin(x * 1.3 + seed) * 0.7;
          if (x >= 0 && x < n) surf[x] = Math.min(surf[x], top);
          for (let y = Math.round(top); y <= topY0 + (Math.abs(x - cx) > w0 - 1 ? 1 : 0); y++) {
            if (x >= 0 && y >= 0 && x < n && y < n) put(L, x, y, texLit[y * n + x]);
          }
        }
      };
      if (servK === 'Twin Cups') {
        drawTub(tx - 7, tw, tTop + 1, tBot, false);
        drawTub(tx + 8, tw, tTop - 1, tBot, false);
      } else {
        drawTub(tx, tw, tTop, tBot, servK === 'Carnival Box');
      }
      const tubSpr = grab(n, L, ink);

      // ---- Machine frame & lamp ----
      const frame = { n, d: new Uint32Array(n * n) };
      const MF = MC.map(c => mix(c, amb, 0.14));
      for (let y = 0; y < 4; y++) for (let x = 0; x < n; x++) put(frame, x, y, y === 3 ? STEEL[2] : y === 0 ? MF[1] : MF[2]);
      for (let x = 2; x < n - 2; x += 4) put(frame, x, 1, MF[3]);
      for (let y = 4; y < 46; y++) { put(frame, 0, y, MF[1]); put(frame, 1, y, MF[2]); put(frame, 2, y, STEEL[1]); put(frame, n - 3, y, STEEL[1]); put(frame, n - 2, y, MF[2]); put(frame, n - 1, y, MF[1]); }
      for (let y = 46; y < n; y++) for (let x = 0; x < n; x++) put(frame, x, y, y === 46 ? STEEL[3] : y === 47 ? STEEL[1] : MF[2]);
      for (let x = 4; x < n - 4; x += 7) { put(frame, x, 48, MF[3]); put(frame, x + 1, 48, MF[3]); }
      rect(frame, bx - 8, 4, 17, 1, STEEL[1]); rect(frame, bx - 7, 5, 15, 2, hx('#ffe9b0')); rect(frame, bx - 6, 5, 13, 1, hx('#fffaea'));
      put(frame, bx - 8, 5, STEEL[1]); put(frame, bx + 8, 5, STEEL[1]); put(frame, bx - 8, 6, STEEL[0]); put(frame, bx + 8, 6, STEEL[0]);
      const frameIdx = []; for (let i = 0; i < n * n; i++) if (frame.d[i]) frameIdx.push(i);
      const glass = [];
      for (const [g0, w] of [[g.home ? 9 : R.int(3, 12), 2], [g.home ? 16 : R.int(14, 20), 1]]) {
        for (let y = 4; y < 46; y++) for (let k = 0; k < w; k++) { const x = Math.round(g0 + k + (46 - y) * 0.55); if (x > 2 && x < n - 3) glass.push(y * n + x); }
      }

      // ---- Fast optimized kettle renderer (O(1) cornTex + tight commitBox!) ----
      const KS = pal('#2a2430 #4a424a #70666a #9a8e8a #c4b4a6'), KW = 7, VT = 0.46, MR = KW * VT, KDb = MR + 6, LF = 5.6, hv = -0.6;
      const hwAt = v => v < MR + 1 ? KW : KW * Math.sqrt(Math.max(0, 1 - ((v - MR - 1) / (KDb - MR - 0.4)) ** 2));
      const lampSide = bx >= kx ? 1 : -1, KB = K.layer(n), KLd = K.layer(n);
      const x0k = Math.max(3, kx - 13), x1k = Math.min(n - 4, kx + 13), y0k = Math.max(4, rim - 11), y1k = Math.min(n - 5, rim + 13);
      let kc = 1, ks = 0;
      const toScreen = (u, v) => [kx + u * kc - v * ks, rim + u * ks + v * kc];
      const KNOB = hx('#3a1e14');
      const drawKettle = (a, b, t) => {
        kc = Math.cos(a); ks = Math.sin(a);
        const bL = b * 0.35 + 0.08;
        const cbPos = spill > 0 ? Math.cos(b) : Math.cos(bL), cbNeg = spill > 0 ? Math.cos(bL) : Math.cos(b);
        const sbPos = spill > 0 ? Math.sin(b) : Math.sin(bL), sbNeg = spill > 0 ? Math.sin(bL) : Math.sin(b);
        const [hsx, hsy] = toScreen(0, hv), hsxi = Math.round(hsx);
        for (let y = 4; y < hsy; y++) { put(KLd, hsxi - 1, y, KS[2]); put(KLd, hsxi, y, KS[1]); }
        const tf = Math.floor(t * 5);
        for (let y = y0k; y <= y1k; y++) {
          const dy = y + 0.5 - rim, row = y * n;
          for (let x = x0k; x <= x1k; x++) {
            const dx = x + 0.5 - kx;
            const u = dx * kc + dy * ks, v = -dx * ks + dy * kc, au = u < 0 ? -u : u;
            if (au > 0.7) {
              const cb = u > 0 ? cbPos : cbNeg, sb = u > 0 ? sbPos : sbNeg;
              const r = (au - 0.7) / cb, z = (v - hv + r * sb) / VT, e = r * r + z * z;
              if (r >= 0 && e <= LF * LF) {
                // Clear bevel highlight & rim separation so flaps never merge into a grey slab
                KLd.d[row + x] = r < 1.0 ? KS[1] : (z > 0 && e > (LF - 1.15) ** 2) ? KS[1] : (z < 0 && e > (LF - 1.0) ** 2) ? KS[4] : KS[3];
              }
            }
            const fr = au < KW - 1 ? (MR - 0.9) * Math.sqrt(1 - (au / (KW - 1)) ** 2) : -99;
            if (v < fr && v > -11) {
              const cb = u > 0 ? cbPos : cbNeg, sb = u > 0 ? sbPos : sbNeg;
              const reach = 0.7 + LF * cb;
              const top = 1.6 + Math.max(0, Math.min(au, reach) - 0.7) * sb / cb * 0.9 - Math.max(0, au - reach) * 1.6 + 1.1 * K.hash(Math.round(u * 2), tf, seed);
              if (-v < top) { KB.d[row + x] = texLit[row + x]; continue; }
            }
            const lu = u * spill - (KW - 2.6);
            if (lu > 0 && lu < 3.5 && v > -1.5 && v < MR + 1.4 - Math.max(0, lu - 1.6) * 1.4) { KB.d[row + x] = texLit[row + x]; continue; }
            const eR = (u / KW) ** 2 + (v / MR) ** 2;
            if (eR <= 1) { KB.d[row + x] = eR > 0.66 ? (v >= 0 ? KS[4] : KS[2]) : KS[0]; continue; }
            if (v >= 0 && v < KDb) {
              const w = hwAt(v);
              if (au < w) {
                const un = u / w * lampSide, below = v - MR * Math.sqrt(Math.max(0, 1 - (u / KW) ** 2));
                let c = below < 1 ? KS[3] : un > 0.2 && un < 0.55 ? KS[3] : un > -0.3 ? KS[2] : un < -0.75 ? KS[0] : KS[1];
                if (v > KDb - 1.6 && c !== KS[0]) c = KS[1];
                KB.d[row + x] = c; continue;
              }
              const hu2 = -u * spill;
              if (v > MR && v < MR + 1.6 && hu2 > KW - 0.5 && hu2 < KW + 4.5) KB.d[row + x] = hu2 > KW + 2.2 ? KNOB : KS[2];
            }
          }
        }
        commitBox(g, KB, ink, x0k, y0k, x1k, y1k);
        commitBox(g, KLd, ink, x0k, 4, x1k, y1k);
      };

      const puffs = [];
      let acc = 0, j = 0, burstT = -9, flurry = g.home ? 2 : R.range(4, 10), dumpT = -9, actSeq = 0;
      const spawn = (t, pop, ox, oy, vx0, vy0) => {
        if (puffs.length > 72) return;
        j++;
        const h1 = K.hash(j, 1, seed), h2 = K.hash(j, 2, seed), h3 = K.hash(j, 3, seed);
        const palIdx = isRainbow ? (j & 3) : -1;
        if (ox !== undefined) {
          puffs.push({ x: ox, y: oy, vx: vx0, vy: vy0, s: j & 3, f: j & 1, born: t, rest: -1, flash: 1, palIdx });
        } else if (pop) {
          const [x, y] = toScreen(-4 + h1 * 8, -5);
          puffs.push({ x, y, vx: (h2 - 0.5) * 10 + spill * (3 + ks * spill * 8), vy: -8 - h3 * 8, s: j & 3, f: j & 1, born: t, rest: -1, flash: 1, palIdx });
        } else {
          const [x, y] = toScreen(spill * (KW + 0.5 + h1), -1.5);
          puffs.push({ x, y, vx: spill * (1.5 + h2 * 3), vy: -1.5 - h3 * 2, s: j & 3, f: j & 1, born: t, rest: -1, flash: 0, palIdx });
        }
      };
      const drawPuff = (p, t) => {
        const sh = PSHAPES[p.rest < 0 ? (p.s + Math.floor((t - p.born) * 7)) & 3 : p.s];
        const near = Math.abs(p.x - bx) < 16 && p.y < 32;
        const T5 = p.palIdx >= 0 ? RAINBOW_PUFFS[p.palIdx] : (near ? PW : PF);
        K.blit(g, sh, p.x - 2, p.y - 2, (ch, q, r) => (q + r < 3 ? T5[near ? 4 : 3] : q + r > sh.w + sh.h - 4 ? T5[1] : r > 1 ? T5[2] : T5[3]), p.f === 1);
      };

      return (t, dt) => {
        dt = dt || 1 / 12;
        for (const tp of g.input.taps()) {
          actSeq++;
          const px = tp.x * n, py = tp.y * n;
          burstT = t;
          if (Math.hypot(px - kx, py - rim) < 13) {
            // Tap kettle: rattle + immediate dramatic dump + 8 flying puffs!
            dumpT = t;
            for (let q = 0; q < 8; q++) spawn(t, true);
          } else {
            // Tap anywhere else: instant popcorn firework right at tap point + bounce nearby puffs!
            for (let q = 0; q < 6; q++) {
              const a = (q / 6) * TAU + K.hash(actSeq, q, seed) * 0.5;
              spawn(t, true, px, py, Math.cos(a) * 11, Math.sin(a) * 9 - 10);
            }
            for (const p of puffs) {
              if (Math.hypot(p.x - px, p.y - py) < 12) { p.rest = -1; p.vy = -14; p.vx += (p.x - px) * 1.4; }
            }
          }
        }
        const drag = g.input.down && g.input.inside, mx = g.input.x * n, my = g.input.y * n;
        if (t > flurry + 7) { dumpT = flurry + 7; flurry = t + 8 + K.hash(Math.floor(t), 5, seed) * 8; }
        const inFlurry = t > flurry && t < flurry + 7, inBurst = t - burstT < 1.2;
        const dump = Math.sin(clamp((t - dumpT) / 2.6, 0, 1) * Math.PI);
        const rate = (inBurst || drag) ? 20 : inFlurry ? 9 * Math.sin((t - flurry) / 7 * Math.PI) + 2 : 1.7;
        acc += rate * dt;
        while (acc >= 1) { acc--; spawn(t, true); if (K.hash(j, 9, seed) < 0.45) spawn(t, false); }
        if (dump > 0.5 && K.hash(Math.floor(t * 12), 11, seed) < dump * 0.8) spawn(t, false);

        d.set(bg.d);
        for (const b of bulbs) {
          const on = Math.sin(t * 1.3 + b.ph) > -0.4, c = mix(b.c, amb, on ? 0.25 : 0.65);
          put(g, b.x, b.y, c); put(g, b.x + 1, b.y, c); put(g, b.x, b.y + 1, mix(c, amb, 0.25)); put(g, b.x + 1, b.y + 1, mix(c, amb, 0.4));
        }
        const lift = 0.25 + 0.4 * Math.min(1, rate / 10) + Math.abs(Math.sin(t * 9)) * 0.1 * Math.min(1, rate / 4);
        const dragTilt = drag ? clamp((mx - kx) * 0.025, -0.55, 0.7) : spill * (0.22 + 0.45 * dump + Math.sin(t * 1.7) * 0.02);
        drawKettle(dragTilt, 0.22 + lift * 0.6, t);
        stamp(d, tubSpr);

        for (let k = puffs.length - 1; k >= 0; k--) {
          const p = puffs[k];
          if (drag) {
            const dx = p.x - mx, dy = p.y - my, dd = Math.hypot(dx, dy);
            if (dd < 11) { p.rest = -1; p.vx += (dx / (dd + 1)) * 35 * dt; p.vy -= 42 * dt; }
          }
          if (p.rest < 0) {
            p.vy += 34 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
            if (p.x < 4) { p.x = 4; p.vx = Math.abs(p.vx) * 0.5; }
            if (p.x > n - 5) { p.x = n - 5; p.vx = -Math.abs(p.vx) * 0.5; }
            const sy = surf[clamp(Math.round(p.x), 0, n - 1)] - 1;
            if (p.vy > 0 && p.y >= sy) { p.y = sy; if (p.vy > 9 && !p.b) { p.vy *= -0.3; p.vx *= 0.5; p.b = 1; } else p.rest = t; }
          } else if (t - p.rest > 5) { puffs.splice(k, 1); continue; }
          if (p.flash && t - p.born < 0.17) {
            const x = Math.round(p.x), y = Math.round(p.y);
            put(g, x, y, WHITE); put(g, x - 1, y, PF[4]); put(g, x + 1, y, PF[4]); put(g, x, y - 1, PF[4]); put(g, x, y + 1, PF[4]);
          } else if (p.flash && t - p.born < 0.25) { put(g, p.x, p.y, hx('#e0a040')); put(g, p.x + 1, p.y, hx('#b8701e')); }
          else drawPuff(p, t);
        }
        if (drag) {
          addGlow(d, n, mx, my, 8, lamp, 0.45);
          put(g, mx, my, WHITE);
        }
        for (const i of glass) d[i] = mix(d[i], hx('#fff8ee'), 0.13);
        for (const i of frameIdx) d[i] = frame.d[i];
        // Brass Deco chasing marquee bulbs along roof!
        if (machK === 'Brass Deco') {
          const ph = Math.floor(t * 6);
          for (let x = 2; x < n - 2; x += 4) if (((x >> 2) + ph) % 2 === 0) put(g, x, 1, hx('#fff8c8'));
        }
        // Extra shown-only Marquee & Counter Extra
        if (marqK === 'Chasing Bulbs') {
          const ph = Math.floor(t * 6);
          for (let x = 3; x < n - 3; x += 3) put(g, x, 1, ((x + ph) % 3 === 0) ? WHITE : hx('#ffd65c'));
        } else if (marqK === 'Star Pennants') {
          for (let x = 4; x < n - 4; x += 6) {
            const pc = (x % 12 === 4) ? hx('#ff5872') : hx('#ffd248');
            put(g, x - 1, 4, pc); put(g, x, 4, pc); put(g, x + 1, 4, pc); put(g, x, 5, pc);
          }
        } else if (marqK === 'Neon Strip') {
          const nc = (Math.floor(t * 3) & 1) ? hx('#58e8ff') : hx('#ff72b8');
          for (let x = 3; x < n - 3; x++) put(g, x, 2, nc);
        } else if (marqK === 'Ticket Trim') {
          for (let x = 3; x < n - 3; x += 5) {
            put(g, x, 1, hx('#ffe6a4')); put(g, x + 1, 1, hx('#e04848')); put(g, x + 2, 1, hx('#ffe6a4'));
          }
        }
        if (counterK !== 'None') {
          const cx0 = spill > 0 ? 7 : n - 8, cy0 = 44;
          if (counterK === 'Butter Pitcher') {
            rect(g, cx0 - 1, cy0 - 3, 3, 4, hx('#f4c842')); put(g, cx0, cy0 - 4, hx('#ffe884'));
            put(g, cx0 + 2, cy0 - 2, hx('#d49a24')); put(g, cx0 - 2, cy0 - 3, hx('#fff6c8'));
          } else if (counterK === 'Salt Shaker') {
            rect(g, cx0 - 1, cy0 - 3, 3, 4, hx('#dce8f4')); put(g, cx0, cy0 - 2, WHITE);
            rect(g, cx0 - 1, cy0 - 4, 3, 1, hx('#9ea8b8'));
          } else if (counterK === 'Soda Cup') {
            rect(g, cx0 - 1, cy0 - 4, 3, 5, hx('#3a90d8')); put(g, cx0, cy0 - 3, WHITE);
            put(g, cx0 - 1, cy0 - 4, hx('#f4f4f6')); put(g, cx0 + 1, cy0 - 4, hx('#f4f4f6'));
            put(g, cx0, cy0 - 5, hx('#ff5668')); put(g, cx0 + 1, cy0 - 6, hx('#ff5668'));
          } else if (counterK === 'Ticket Stub') {
            rect(g, cx0 - 2, cy0 - 2, 5, 3, hx('#f6cc68')); put(g, cx0, cy0 - 1, hx('#c83838')); put(g, cx0 - 1, cy0 - 1, hx('#c83838'));
          }
        }
        // Sub-legendary Rare Find overlays
        if (rf.tier === 1) {
          // Rare · Golden Kernel resting atop the popcorn tub mound
          const gx = Math.round(servK === 'Twin Cups' ? tx + 8 : tx), gy = Math.round(tTop - 4);
          put(g, gx, gy, hx('#ffe268')); put(g, gx - 1, gy, hx('#f2b628')); put(g, gx + 1, gy, hx('#f2b628'));
          put(g, gx, gy - 1, hx('#fff6a8')); put(g, gx - 1, gy + 1, hx('#c48418')); put(g, gx + 1, gy + 1, hx('#d89c24')); put(g, gx, gy + 1, hx('#f2b628'));
          const sp = Math.floor(t * 6) % 2;
          put(g, gx + (sp ? -2 : 2), gy - 2, WHITE); put(g, gx + (sp ? -2 : 2), gy - 3, hx('#ffe884'));
        } else if (rf.tier === 2) {
          // Secret · Cinema Mouse peeking up beside the tub holding a popcorn puff!
          const mx0 = Math.round(clamp(tx + (spill > 0 ? -tw - 2 : tw + 2), 6, n - 7)), my0 = Math.round(tTop + 5);
          const bob = Math.sin(t * 3.5) > 0.2 ? -1 : 0;
          const mInk = hx('#241c2c'), mFur = hx('#9a92a4'), mHi = hx('#cbc4d4'), mEar = hx('#f49ab0');
          // Ears
          put(g, mx0 - 2, my0 - 3 + bob, mFur); put(g, mx0 - 2, my0 - 2 + bob, mEar);
          put(g, mx0 + 2, my0 - 3 + bob, mFur); put(g, mx0 + 2, my0 - 2 + bob, mEar);
          // Head & eyes
          rect(g, mx0 - 1, my0 - 2 + bob, 3, 3, mFur); put(g, mx0, my0 - 2 + bob, mHi);
          put(g, mx0 - 1, my0 - 1 + bob, mInk); put(g, mx0 + 1, my0 - 1 + bob, mInk);
          put(g, mx0, my0 + bob, mEar); // pink twitching nose
          // Tiny paws clutching a golden butter puff
          put(g, mx0 - 1, my0 + 1 + bob, mEar); put(g, mx0 + 1, my0 + 1 + bob, mEar);
          put(g, mx0, my0 + 1 + bob, hx('#fff0a4')); put(g, mx0, my0 + 2 + bob, hx('#e6bc54'));
        }
      };
    },
  });

  // =========================================================================================================
  // 3. DUMPLINGS
  // Standard: bamboo steamer on warm table across Night Noodle Bar, Tea House, Morning Dim Sum, Lantern Alley,
  // 5 dumpling styles incl. Jade Spinach, 4 sides incl. Golden Tea, clean generous spacing, tap-jiggle & lid drag.
  // Legendaries (1/400 total = 1/1200 each): Starfold Rift · Lantern Spirit · Exo-Dome Steamer.
  // =========================================================================================================
  const WOODS = {
    Oak: pal('#2a160c #4e2c16 #74482a #966440 #b8845a'),
    Walnut: pal('#1a0e0a #321a10 #4e2c1c #6a402a #88583a'),
    Red: pal('#220808 #46100e #6a1c16 #8c2c20 #ac4630'),
    Pine: pal('#2a1a0c #54361a #80582e #a87a44 #cc9e62'),
    Linen: pal('#2c3846 #3e4e62 #54687e #6c829a #889eb6'),
    Charred: pal('#120e18 #201a28 #302638 #42344a #58465e'),
  };
  const BAMBOO = pal('#3a2410 #6e4a22 #a87a3c #d4a85e #f0d08a');
  const DOUGHS = {
    Pleated: pal('#6e5844 #b8a088 #e4d6c0 #f8f0e2 #fffcf4'),
    Crescent: pal('#6a5a40 #b4a07a #e2d4b0 #f6eed6 #fffcf0'),
    Bun: pal('#74645a #c4b4a8 #ece2d8 #faf6f0 #ffffff'),
    Crystal: pal('#7a5a5a #c4a4a0 #ead6d0 #f8eeea #fffaf8'),
    'Jade Spinach': pal('#1f462c #3b7444 #68a464 #9ece8e #daf2c8'),
  };
  const STEAM = hx('#f6f2ec');
  const DLAY = {
    4: [[-0.44, -0.28], [0.44, -0.28], [-0.44, 0.54], [0.44, 0.54]],
    5: [[-0.6, -0.24], [0, -0.42], [0.6, -0.24], [-0.32, 0.56], [0.32, 0.56]],
    6: [[-0.62, -0.28], [0, -0.44], [0.62, -0.28], [-0.6, 0.48], [0, 0.6], [0.6, 0.48]],
  };

  function makeDumplingsLeg(leg, U, g) {
    const { n, d } = g, LR = leg.R;
    const seed = LR.int(1, 9999);
    let actSeq = 0;
    const side = LR.bool(0.5) ? 1 : -1;
    const count = LR.pick([4, 5, 5, 6]);
    const rx = 16.5, ry = 9.5, wh = 9;
    const bx = Math.round(n / 2 - side * 5), by = 25, ix = rx * 0.86, iy = ry * 0.86, fl = by + 1.8;

    // ---- Legendary 0: Starfold Rift (Astral/Space Starlight Constellation Rift steamer with aurora veil) ----
    if (leg.id === 0) {
      const aurK = wpick(LR, [['Cyan & Violet', 3], ['Solar Rose', 3], ['Deep Sapphire', 3]]);
      const riftK = wpick(LR, [['Diagonal Rift', 3], ['Eclipse Halo', 3], ['Comet Arc', 3]]);
      const webK = wpick(LR, [['Golden Nodes', 3], ['Ice Filigree', 3], ['Prism Threads', 3]]);
      T(g, 'Aurora Veil', aurK); T(g, 'Rift Shape', riftK); T(g, 'Star Web', webK); T(g, 'Count', String(count));
      const AURS = {
        'Cyan & Violet': { bg: pal('#040616 #0a0e2c #121844 #1e245c'), a1: hx('#36e8e4'), a2: hx('#b264ff'), neb: pal('#141c4e #263482 #5a74d8 #b8d0ff #f4f8ff') },
        'Solar Rose': { bg: pal('#090518 #180b30 #2c144a #441e62'), a1: hx('#ff5c9c'), a2: hx('#ffc852'), neb: pal('#2c1248 #662472 #c8589a #ffaad4 #fff4fa') },
        'Deep Sapphire': { bg: pal('#04081c #081236 #102056 #1a3276'), a1: hx('#48c8ff'), a2: hx('#8274ff'), neb: pal('#10205a #2246a0 #568ae8 #a8d4ff #f2faff') },
      };
      const WEBS = {
        'Golden Nodes': { wire: hx('#ffd464'), hi: hx('#fff6c4'), node: WHITE },
        'Ice Filigree': { wire: hx('#6eeeff'), hi: hx('#d2fcff'), node: WHITE },
        'Prism Threads': { wire: hx('#d490ff'), hi: hx('#78f2ff'), node: WHITE },
      };
      const AU = AURS[aurK], WB = WEBS[webK], ink = hx('#050618');
      const bg = { n, d: new Uint32Array(n * n) };
      K.bands(bg, 0, n, AU.bg);
      // Cosmic rift feature behind steamer!
      if (riftK === 'Diagonal Rift') {
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          const dist = Math.abs((x * 0.72 + y * 0.68) - 34 + Math.sin(x * 0.16 + seed) * 2.2);
          if (dist < 1.4) bg.d[y * n + x] = mix(AU.a1, WHITE, 0.55);
          else if (dist < 4.5) bg.d[y * n + x] = mix(bg.d[y * n + x], AU.a1, 0.42 * (1 - dist / 4.5));
          else if (dist < 9.5) bg.d[y * n + x] = mix(bg.d[y * n + x], AU.a2, 0.3 * (1 - dist / 9.5));
        }
      } else if (riftK === 'Eclipse Halo') {
        const ex = side > 0 ? 11 : 39, ey = 9;
        K.glow(bg, ex, ey, 15, AU.a2, 4, 0.52);
        K.ell(bg, ex, ey, 7.0, 7.0, (x, y, nx, ny) => {
          const rr = Math.hypot(nx, ny);
          return rr > 0.8 ? (nx * side > -0.2 ? WHITE : AU.a1) : AU.bg[0];
        });
      } else {
        for (let s = 0; s < 38; s++) {
          const u = s / 37, cx0 = side > 0 ? 4 + u * 42 : 46 - u * 42;
          const cy0 = 6 + u * 16 - Math.sin(u * Math.PI) * 5;
          addGlow(bg.d, n, cx0, cy0, 3 + u * 3.5, u < 0.5 ? AU.a2 : AU.a1, 0.22);
          put(bg, cx0, cy0, u > 0.86 ? WHITE : AU.a1);
        }
      }
      // Ambient background star constellation threads in corners
      const bgStars = Array.from({ length: 26 }, (_, k) => ({
        x: 2 + (K.hash(k, 1, seed) * (n - 4) | 0),
        y: 2 + (K.hash(k, 2, seed) * (n - 4) | 0),
        ph: k * 1.37,
        big: k < 8,
      }));
      for (let k = 0; k < 5; k++) {
        const a = bgStars[k], b = bgStars[k + 1];
        if (Math.hypot(a.x - b.x, a.y - b.y) < 22) {
          X.line(bg, a.x, a.y, b.x, b.y, (x, y) => { bg.d[y * n + x] = mix(bg.d[y * n + x], WB.wire, 0.34); });
        }
      }
      // Ringed black-hole eclipse dipping nebula + twin constellation star-chopsticks!
      const L = K.layer(n), dx0 = Math.round(n / 2 + side * 15), dy0 = n - 8;
      K.glow(bg, dx0, dy0, 10, AU.a1, 3, 0.32);
      K.ell(L, dx0, dy0 + 1, 7.2, 4.0, (x, y, nx, ny) => Math.hypot(nx, ny) > 0.72 ? WB.wire : AU.bg[1]);
      K.ell(L, dx0, dy0, 5.2, 2.5, (x, y, nx, ny) => Math.hypot(nx, ny) > 0.7 ? AU.a1 : AU.bg[0]);
      K.commit(bg, L, ink);
      put(bg, dx0 - 5, dy0, WHITE); put(bg, dx0 + 5, dy0, WHITE);
      const rx0 = Math.round(n / 2 + side * 20), ry0 = n - 17;
      for (let k = 0; k < 2; k++) {
        const ax = rx0 + side * (4 - k * 2), ay = ry0 + 7 + k, ex = ax - side * 9, ey = ay - 20;
        X.line(L, ax, ay, ex, ey, (x, y, i) => { put(L, x, y, i % 6 === 0 ? WHITE : WB.wire); put(L, x + side, y, AU.a2); });
      }
      K.commit(bg, L, ink);

      // Star-connected Constellation Steamer Vessel (translucent cosmic glass + luminous star-node wireframe!)
      const rimNodes = [];
      for (let x = Math.round(bx - rx); x < Math.round(bx + rx); x++) {
        const u = (x + 0.5 - bx) / rx; if (u * u >= 1) continue;
        const yf = by + ry * Math.sqrt(1 - u * u);
        for (let r = 0; r < wh; r++) {
          const y = Math.round(yf + r);
          const rib = Math.abs(Math.round(u * 4) - u * 4) < 0.14;
          const border = r === 0 || r === wh - 1;
          put(L, x, y, border ? WB.wire : rib ? mix(WB.wire, AU.a1, 0.45) : (r % 3 === 0 ? AU.neb[1] : AU.bg[1]));
        }
      }
      K.ell(L, bx, by, rx, ry, (x, y, nx, ny) => Math.hypot(nx, ny) > 0.87 ? (ny < 0 ? WB.hi : WB.wire) : 0);
      K.ell(L, bx, by, ix, iy, (x, y, nx, ny) => {
        const rr = Math.hypot(nx, ny);
        return rr > 0.84 ? AU.neb[0] : (Math.abs(Math.sin(nx * 5) * Math.sin(ny * 5)) > 0.72 ? AU.neb[1] : AU.bg[0]);
      });
      // Luminous constellation nodes along steamer rim
      for (let q = 0; q < 8; q++) {
        const a = q / 8 * TAU;
        const nx0 = Math.round(bx + Math.cos(a) * (rx - 0.5)), ny0 = Math.round(by + Math.sin(a) * (ry - 0.5));
        rimNodes.push([nx0, ny0, q]);
        put(L, nx0, ny0, WHITE);
      }
      K.commit(bg, L, ink);

      // Starlight Constellation Dumplings (deep cosmic core wrapped in razor-sharp luminous star-pleat outlines!)
      const dumps = DLAY[count].map(([u, v], k) => ({ x: bx + u * ix * 0.88, y: fl - 2 + v * iy * 0.7, k })).sort((a, b) => a.y - b.y);
      const dSprs = dumps.map(dm => {
        const ex = 5.0, ey = 4.2;
        K.ell(bg, dm.x, dm.y + 1.2, ex * 1.15, ey * 0.65, (x, y) => mix(bg.d[y * n + x], AU.a1, 0.3));
        K.ell(L, dm.x, dm.y, ex, ey, (x, y, nx, ny) => {
          const rr = Math.hypot(nx, ny);
          if (rr > 0.78) return ny < 0.15 ? WHITE : WB.wire;
          if (rr < 0.44) return AU.neb[4];
          return ny < 0 ? AU.neb[3] : AU.neb[2];
        });
        // Star-connected constellation pleats converging to a blazing star-knot crown!
        const qx = Math.round(dm.x), qy = Math.round(dm.y - 1.2);
        put(L, qx, qy, WHITE);
        put(L, qx - 2, qy + 1, WB.wire); put(L, qx + 2, qy + 1, WB.wire);
        put(L, qx - 1, qy, WB.hi); put(L, qx + 1, qy, WB.hi);
        put(L, qx, qy + 2, WB.wire);
        put(L, qx - 3, qy + 2, WHITE); put(L, qx + 3, qy + 2, WHITE);
        return { dm, spr: grab(n, L, ink), jigT: -9 };
      });

      // Translucent Celestial Astrolabe Dome Lid (star-connected wireframe spokes + North Star finial!)
      const LD = K.layer(n);
      K.ell(LD, bx, by - 2, rx, ry, (x, y, nx, ny) => {
        const r = Math.hypot(nx, ny);
        if (r > 0.87) return ny < 0 ? WHITE : WB.wire;
        const ang = Math.atan2(ny, nx);
        const spoke = Math.abs(Math.sin(ang * 4)) < 0.12;
        const ring = Math.abs(r - 0.5) < 0.08;
        if (spoke || ring) return r < 0.55 ? WB.hi : WB.wire;
        return r < 0.5 ? AU.neb[1] : AU.bg[1];
      });
      // Blazing North Star finial on top of lid
      put(LD, bx, by - 4, WHITE); put(LD, bx - 1, by - 4, WB.hi); put(LD, bx + 1, by - 4, WB.hi);
      put(LD, bx, by - 5, WB.hi); put(LD, bx, by - 3, WB.wire);
      const lidSpr = grab(n, LD, ink);

      const motes = Array.from({ length: 16 }, (_, k) => ({
        x: bx + (K.hash(k, 3, seed) - 0.5) * 18, y: by - 4 - K.hash(k, 4, seed) * 18,
        vx: side * 0.7, vy: -3.8 - K.hash(k, 5, seed) * 2.5, ph: k * 1.4,
      }));
      const rifts = [];
      let mode = 'open', t0 = -2, dur = 10, h = 1;
      return (t, dt) => {
        dt = dt || 1 / 12;
        for (const tp of g.input.taps()) {
          actSeq++;
          const px = tp.x * n, py = tp.y * n;
          rifts.push({ x: px, y: py, t0: t });
          for (const ds of dSprs) if (Math.hypot(ds.dm.x - px, ds.dm.y - py) < 8) ds.jigT = t;
          for (let q = 0; q < 5; q++) {
            if (motes.length > 28) motes.shift();
            const a = (q / 5) * TAU + K.hash(actSeq, q, seed);
            motes.push({ x: px, y: py, vx: Math.cos(a) * 9, vy: Math.sin(a) * 7 - 5, ph: actSeq + q });
          }
          if (h < 0.5) { mode = 'up'; t0 = t; dur = 1.2; }
        }
        const drag = g.input.down && g.input.inside, mx = g.input.x * n, my = g.input.y * n;
        if (drag) h = clamp(1 - (my / n) * 1.12, 0.05, 1);
        else {
          const e = t - t0;
          if (mode === 'up') { h = ease(e / dur); if (e > dur) { mode = 'open'; t0 = t; dur = 10; } }
          else if (mode === 'open') { h = 1; if (e > dur) { mode = 'down'; t0 = t; dur = 1.5; } }
          else if (mode === 'down') { h = 1 - ease(e / dur); if (e > dur) { mode = 'shut'; t0 = t; dur = 4.2; h = 0; } }
          else if (e > dur) { mode = 'up'; t0 = t; dur = 1.3; }
        }
        d.set(bg.d);
        // Rippling cosmic aurora veil across upper cosmos (fast 2-px vertical ribbon pass!)
        for (let x = 0; x < n; x++) {
          const ay = Math.round(5 + Math.sin(x * 0.14 + t * 1.0) * 2.8 + Math.cos(x * 0.08 - t * 0.6) * 2.0);
          for (let q = 0; q < 7; q++) {
            const y = ay + q;
            if (y < 0 || y >= 22) continue;
            const c = q < 3 ? AU.a1 : AU.a2;
            d[y * n + x] = mix(d[y * n + x], c, q === 0 || q === 6 ? 0.2 : 0.44);
          }
        }
        // Twinkling deep-space stars
        for (const st of bgStars) {
          const twk = Math.sin(t * 2.6 + st.ph);
          if (twk > -0.35) {
            put(g, st.x, st.y, twk > 0.5 ? WHITE : WB.hi);
            if (st.big && twk > 0.65) { put(g, st.x - 1, st.y, AU.a1); put(g, st.x + 1, st.y, AU.a1); }
          }
        }
        // Subtle pulsing inner starlight glow in steamer
        addGlow(d, n, bx, by - 1, 16 * (0.4 + 0.6 * h), AU.a1, 0.34 * (0.35 + 0.65 * h));
        // Pulsing constellation nodes on steamer rim
        for (const [nx0, ny0, qi] of rimNodes) {
          if (Math.sin(t * 3.5 + qi * 0.9) > 0.2) put(g, nx0, ny0, WHITE);
        }
        // Starlight constellation dumplings
        for (const ds of dSprs) {
          const jt = t - ds.jigT, oy = jt >= 0 && jt < 0.45 ? -Math.round(Math.sin(jt / 0.45 * Math.PI) * 2.2) : 0;
          if (oy) stampAt(d, n, ds.spr, 0, oy); else stamp(d, ds.spr);
          if (jt >= 0 && jt < 0.5) addGlow(d, n, ds.dm.x, ds.dm.y, 6, WHITE, 0.48 * (1 - jt / 0.5));
          else if (Math.sin(t * 3.2 + ds.dm.k * 1.7) > 0.55) {
            put(g, ds.dm.x - 1, ds.dm.y - 1 + oy, WB.hi); put(g, ds.dm.x + 1, ds.dm.y - 1 + oy, WB.hi);
          }
        }
        // Celestial Astrolabe Lid
        const lx = Math.round(h * side * 15 + (drag ? (mx - bx) * 0.16 : Math.sin(t * 1.2) * 0.6));
        const ly = Math.round(-h * 18 + Math.sin(t * 0.9) * 0.6);
        stampAt(d, n, lidSpr, lx, ly);
        // Rising aurora stardust vapor & constellation motes (swirl into comet trail on drag!)
        for (const m of motes) {
          if (drag) {
            const dx = mx - m.x, dy = my - m.y, dd = Math.max(3, Math.hypot(dx, dy));
            m.vx += (dx / dd * 28 - dy / dd * 18) * dt; m.vy += (dy / dd * 28 + dx / dd * 18) * dt;
            m.vx *= 0.92; m.vy *= 0.92;
          } else {
            m.vx += Math.sin(t * 2 + m.ph) * 3.5 * dt; m.vx *= 0.96;
            m.vy = -4.0 - (m.ph % 2.5);
          }
          m.x += m.vx * dt; m.y += m.vy * dt;
          if (!drag && m.y < 1) { m.y = by - 2; m.x = bx + (K.hash(Math.floor(t * 5), m.ph | 0, seed) - 0.5) * 16; }
          m.x = clamp(m.x, 1, n - 2); m.y = clamp(m.y, 1, n - 2);
          const hot = Math.sin(t * 4.5 + m.ph) > 0;
          put(g, m.x, m.y, hot ? WHITE : AU.a1);
          put(g, m.x, m.y + 1, mix(d[Math.round(m.y + 1) * n + Math.round(m.x)] || AU.bg[0], hot ? WB.wire : AU.a2, 0.55));
        }
        // Expanding starlight constellation rift rings on tap
        for (let k = rifts.length - 1; k >= 0; k--) {
          const rf = rifts[k], age = t - rf.t0;
          if (age > 0.75) { rifts.splice(k, 1); continue; }
          const r = 2 + age * 14;
          for (let q = 0; q < 8; q++) {
            const a = q / 8 * TAU + age * 1.4;
            put(g, rf.x + Math.cos(a) * r, rf.y + Math.sin(a) * r, age < 0.25 ? WHITE : (q & 1) ? WB.wire : AU.a1);
          }
        }
        if (drag) addGlow(d, n, mx, my, 9, AU.a1, 0.5);
      };
    }

    // ---- Legendary 1: Lantern Spirit (Enchanted midnight feast with glowing paper-lantern dumplings & wisps) ----
    if (leg.id === 1) {
      const glowK = wpick(LR, [['Lantern Gold', 3], ['Moon Pearl', 3], ['Blossom Rose', 3]]);
      const stmK = wpick(LR, [['Charred Cedar', 3], ['Obsidian Gold', 3], ['Twilight Bamboo', 3]]);
      const wispK = wpick(LR, [['Fireflies', 3], ['Floating Runes', 3], ['Star Motes', 3]]);
      T(g, 'Spirit Glow', glowK); T(g, 'Steamer', stmK); T(g, 'Wisps', wispK); T(g, 'Count', String(count));
      const GLOWS = {
        'Lantern Gold': { d: pal('#6a320c #c46e1c #ffae38 #ffe284 #fffce6'), g: hx('#ffbe48'), w: hx('#ffea8a') },
        'Moon Pearl': { d: pal('#1e446c #4888b8 #8ad4f4 #ccf4ff #ffffff'), g: hx('#78d8ff'), w: hx('#d8f8ff') },
        'Blossom Rose': { d: pal('#5c183c #b03a6e #f47aa8 #ffc2da #fff4f8'), g: hx('#ff7eb0'), w: hx('#ffd8e8') },
      };
      const STMS = {
        'Charred Cedar': pal('#120e1c #241c30 #3c2e48 #5a4664 #866c88'),
        'Obsidian Gold': pal('#0e0e1e #1e2038 #363858 #9c7a38 #f0ca68'),
        'Twilight Bamboo': pal('#121830 #223056 #3a5284 #6484b4 #9ab8dc'),
      };
      const GL = GLOWS[glowK], ST = STMS[stmK], ink = hx('#090818'), amb = hx('#0a0c1e');
      const bg = { n, d: new Uint32Array(n * n) };
      // Deep enchanted midnight table illuminated FROM INSIDE the steamer!
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        const seam = y % 7 === 0;
        const dl = Math.hypot((x - bx) / 28, (y - by) / 24);
        const base = seam ? ST[0] : dl < 0.7 ? ST[2] : dl < 1.1 ? ST[1] : ST[0];
        bg.d[y * n + x] = dl < 0.85 ? mix(base, GL.g, 0.24 * (1 - dl / 0.85)) : base;
      }
      // Glowing spirit-tea bowl & dark gold-tipped chopsticks beside steamer
      const L = K.layer(n), dx0 = Math.round(n / 2 + side * 15), dy0 = n - 8;
      K.ell(L, dx0, dy0 + 1, 6.8, 3.8, (x, y, nx, ny) => ny > 0.3 ? ST[0] : ST[2]);
      K.ell(L, dx0, dy0, 5.2, 2.5, (x, y, nx, ny) => Math.hypot(nx, ny) > 0.78 ? ST[3] : GL.d[2]);
      K.commit(bg, L, ink);
      const rx0 = Math.round(n / 2 + side * 20), ry0 = n - 17;
      for (let k = 0; k < 2; k++) {
        const ax = rx0 + side * (4 - k * 2), ay = ry0 + 7 + k, ex = ax - side * 9, ey = ay - 20;
        X.line(L, ax, ay, ex, ey, (x, y, i) => { put(L, x, y, i < 5 ? GL.g : ST[2]); put(L, x + side, y, ST[0]); });
      }
      K.commit(bg, L, ink);
      // Dark carved spirit-steamer with warm glowing slats!
      for (let x = Math.round(bx - rx); x < Math.round(bx + rx); x++) {
        const u = (x + 0.5 - bx) / rx; if (u * u >= 1) continue;
        const yf = by + ry * Math.sqrt(1 - u * u);
        for (let r = 0; r < wh; r++) {
          const y = Math.round(yf + r);
          const slat = r === 4 && (x % 4 === 1 || x % 4 === 2);
          put(L, x, y, slat ? GL.g : r === 0 ? ST[4] : (x % 3 === 0 ? ST[0] : ST[1]));
        }
      }
      K.ell(L, bx, by, rx, ry, (x, y, nx, ny) => Math.hypot(nx, ny) > 0.86 ? mix(ST[3], GL.g, 0.45) : 0);
      K.ell(L, bx, by, ix, iy, () => mix(ST[1], GL.g, 0.28));
      K.commit(bg, L, ink);
      // Glowing paper-lantern dumplings with subtle pleated top-knot creases!
      const dumps = DLAY[count].map(([u, v], k) => ({ x: bx + u * ix * 0.88, y: fl - 2 + v * iy * 0.7, k })).sort((a, b) => a.y - b.y);
      const dSprs = dumps.map(dm => {
        const ex = 5.0, ey = 4.2;
        K.ell(L, dm.x, dm.y, ex, ey, (x, y, nx, ny) => {
          const rr = Math.hypot(nx, ny);
          return rr < 0.42 ? GL.d[4] : rr < 0.72 ? GL.d[3] : rr < 0.9 ? GL.d[2] : GL.d[1];
        });
        const qx = Math.round(dm.x), qy = Math.round(dm.y - 1.3);
        put(L, qx, qy, WHITE); put(L, qx - 1, qy + 1, GL.d[2]); put(L, qx + 1, qy + 1, GL.d[2]); put(L, qx, qy - 1, GL.d[3]);
        return { dm, spr: grab(n, L, GL.d[0]), flareT: -9 };
      });
      // Lid (dark top, glowing warm rim underside!)
      const LD = K.layer(n);
      K.ell(LD, bx, by - 2, rx, ry, (x, y, nx, ny) => {
        const r = Math.hypot(nx, ny);
        if (r > 0.88) return mix(ST[3], GL.g, 0.3);
        return (y % 2 === 0 && (x % 5 !== 0)) ? ST[2] : ST[1];
      });
      const lidSpr = grab(n, LD, ink);
      const wisps = Array.from({ length: 16 }, (_, k) => ({
        x: bx + (K.hash(k, 1, seed) - 0.5) * 20, y: by - 4 - K.hash(k, 2, seed) * 18,
        vx: (K.hash(k, 3, seed) - 0.5) * 3, vy: -4 - K.hash(k, 4, seed) * 4, ph: k * 1.3,
      }));
      let mode = 'open', t0 = -2, dur = 11, h = 1;
      return (t, dt) => {
        dt = dt || 1 / 12;
        for (const tp of g.input.taps()) {
          actSeq++;
          const px = tp.x * n, py = tp.y * n;
          for (const ds of dSprs) if (Math.hypot(ds.dm.x - px, ds.dm.y - py) < 8) ds.flareT = t;
          for (let q = 0; q < 5; q++) {
            if (wisps.length > 30) wisps.shift();
            const a = (q / 5) * TAU + K.hash(actSeq, q, seed);
            wisps.push({ x: px, y: py, vx: Math.cos(a) * 10, vy: Math.sin(a) * 8 - 6, ph: actSeq + q });
          }
          if (h < 0.5) { mode = 'up'; t0 = t; dur = 1.2; }
        }
        const drag = g.input.down && g.input.inside, mx = g.input.x * n, my = g.input.y * n;
        if (drag) h = clamp(1 - (my / n) * 1.1, 0.08, 1);
        else {
          const e = t - t0;
          if (mode === 'up') { h = ease(e / dur); if (e > dur) { mode = 'open'; t0 = t; dur = 11; } }
          else if (mode === 'open') { h = 1; if (e > dur) { mode = 'down'; t0 = t; dur = 1.5; } }
          else if (mode === 'down') { h = 1 - ease(e / dur); if (e > dur) { mode = 'shut'; t0 = t; dur = 4; h = 0; } }
          else if (e > dur) { mode = 'up'; t0 = t; dur = 1.3; }
        }
        d.set(bg.d);
        // Radiant inner light spilling out over table & rim proportionally to lid openness!
        const pulse = 0.52 + Math.sin(t * 2.5) * 0.08;
        addGlow(d, n, bx, by, 20 * (0.4 + 0.6 * h), GL.g, pulse * (0.35 + 0.65 * h));
        for (const ds of dSprs) {
          stamp(d, ds.spr);
          if (t - ds.flareT < 0.6) addGlow(d, n, ds.dm.x, ds.dm.y, 7, WHITE, 0.55 * (1 - (t - ds.flareT) / 0.6));
        }
        const lx = Math.round(h * side * 15 + Math.sin(t * 1.2) * 0.6), ly = Math.round(-h * 18 + Math.sin(t * 0.9) * 0.6);
        stampAt(d, n, lidSpr, lx, ly);
        // Dancing luminescent wisps (orbit cursor when holding/dragging!)
        for (const w of wisps) {
          if (drag) {
            const dx = mx - w.x, dy = my - w.y, dd = Math.max(3, Math.hypot(dx, dy));
            w.vx += (dx / dd * 26 - dy / dd * 18) * dt; w.vy += (dy / dd * 26 + dx / dd * 18) * dt;
            w.vx *= 0.92; w.vy *= 0.92;
          } else {
            w.vx += Math.sin(t * 2 + w.ph) * 4 * dt; w.vx *= 0.96;
            w.vy = -4.2 - (w.ph % 3) * 0.8;
          }
          w.x += w.vx * dt; w.y += w.vy * dt;
          if (!drag && w.y < 1) { w.y = by - 2; w.x = bx + (K.hash(Math.floor(t * 6), w.ph | 0, seed) - 0.5) * 18; }
          w.x = clamp(w.x, 1, n - 2); w.y = clamp(w.y, 1, n - 2);
          const bright = Math.sin(t * 5 + w.ph) > -0.2;
          put(g, w.x, w.y, bright ? WHITE : GL.w);
          if (wispK === 'Floating Runes') { put(g, w.x, w.y + 1, GL.g); put(g, w.x + 1, w.y, GL.g); }
          else if (wispK === 'Star Motes' && bright) { put(g, w.x - 1, w.y, GL.g); put(g, w.x + 1, w.y, GL.g); }
          else put(g, w.x, w.y + 1, mix(GL.g, amb, 0.4));
        }
      };
    }

    // ---- Legendary 2: Exo-Dome Steamer (Futuristic Exo-Planet Colony Dome with alien sunset, twin moons & energy conduits) ----
    const hullK = wpick(LR, [['Titanium White', 3], ['Stealth Obsidian', 3], ['Solar Alloy', 3]]);
    const skyK = wpick(LR, [['Crimson Dusk', 3], ['Teal Horizon', 3], ['Ultraviolet Dawn', 3]]);
    const moonK = wpick(LR, [['Ringed Giant', 3], ['Binary Crescents', 3], ['Orbital Station', 3]]);
    T(g, 'Alien Sky', skyK); T(g, 'Twin Moons', moonK); T(g, 'Hull Trim', hullK); T(g, 'Count', String(count));
    const SKIES = {
      'Crimson Dusk': { sky: pal('#120a2a #3c1650 #8c2664 #e05054 #ffa452'), cond: pal('#0a3c54 #1888ae #32e4ff #a8f8ff #f2ffff'), deck: pal('#101424 #1a2236 #28344e #3a4a68'), mist: hx('#d2f8ff') },
      'Teal Horizon': { sky: pal('#061024 #0c2e4c #186078 #48948e #ffc258'), cond: pal('#541a08 #b83e10 #ff7c24 #ffc268 #fff4d6'), deck: pal('#0c1420 #162434 #22364a #344e66'), mist: hx('#ffe8c4') },
      'Ultraviolet Dawn': { sky: pal('#0a0822 #301458 #742888 #cc4c98 #ffa8ba'), cond: pal('#0c3e42 #18948a #3ef4d4 #a8ffec #f0fffb'), deck: pal('#121026 #1e1c3a #2e2c52 #42406e'), mist: hx('#d6fff6') },
    };
    const HULLS = {
      'Titanium White': pal('#2a3448 #5a6a84 #9caec6 #d8e4f2 #f8fbff'),
      'Stealth Obsidian': pal('#0e1220 #1e263c #344260 #586c92 #9ab0d2'),
      'Solar Alloy': pal('#2c241c #5e4c36 #9e845c #dcb884 #fff0cc'),
    };
    const SK = SKIES[skyK], HU = HULLS[hullK], CN = SK.cond, DK = SK.deck, ink = hx('#0a0c1a');
    const by2 = 27, wh2 = 8, fl2 = by2 + 1.8, horY = 21;
    const bg = { n, d: new Uint32Array(n * n) };
    // Vivid alien sunset sky with twin moons positioned in the OPEN sky quadrant opposite the lifted bio-dome!
    K.bands(bg, 0, horY, SK.sky);
    const m1x = side > 0 ? 8 : 42, m1y = 9;
    const m2x = side > 0 ? 16 : 34, m2y = 4;
    if (moonK === 'Ringed Giant') {
      K.ell(bg, m1x, m1y, 5.4, 5.4, (x, y, nx, ny) => nx * side > -0.1 ? SK.sky[4] : mix(SK.sky[2], SK.sky[4], 0.45));
      for (let q = -9; q <= 9; q++) {
        const rxm = Math.round(m1x + q), rym = Math.round(m1y + q * 0.28);
        if (Math.abs(q) > 5 || q > 0) { put(bg, rxm, rym, CN[3]); put(bg, rxm, rym + 1, SK.sky[4]); }
      }
      K.ell(bg, m2x, m2y, 2.3, 2.3, (x, y, nx) => nx < 0 ? WHITE : SK.sky[3]);
    } else if (moonK === 'Binary Crescents') {
      K.ell(bg, m1x, m1y, 5.4, 5.4, (x, y, nx, ny) => Math.hypot(nx - 0.35, ny + 0.15) < 0.8 ? 0 : SK.sky[4]);
      K.ell(bg, m2x, m2y + 2, 3.3, 3.3, (x, y, nx, ny) => Math.hypot(nx - 0.32, ny + 0.15) < 0.78 ? 0 : CN[3]);
    } else {
      K.ell(bg, m1x, m1y, 5.2, 5.2, (x, y, nx, ny) => ny < -0.2 ? WHITE : nx < 0 ? SK.sky[4] : SK.sky[2]);
      for (let q = -4; q <= 4; q++) put(bg, m2x + q, m2y + 1, HU[3]);
      for (let q = -2; q <= 2; q++) put(bg, m2x, m2y + 1 + q, HU[2]);
      put(bg, m2x - 4, m2y + 1, CN[3]); put(bg, m2x + 4, m2y + 1, CN[3]);
    }
    // Distant alien horizon ridge & sleek colony dome silhouettes
    for (let x = 0; x < n; x++) {
      const ridge = horY - 1 - Math.round(1.6 + Math.abs(Math.sin(x * 0.17 + seed)) * 2.5);
      for (let y = ridge; y < horY; y++) bg.d[y * n + x] = y === ridge ? mix(SK.sky[4], DK[2], 0.5) : DK[1];
    }
    K.ell(bg, side > 0 ? 7 : 43, horY - 1, 5, 3.2, (x, y, nx, ny) => y >= horY ? 0 : ny < -0.3 ? SK.sky[4] : DK[2]);
    put(bg, side > 0 ? 7 : 43, horY - 3, CN[3]);

    // Dark-titanium colony landing deck with angled armor plates & glowing energy conduits!
    for (let y = horY; y < n; y++) for (let x = 0; x < n; x++) {
      const seam = y === horY || y === horY + 1 || (y > horY + 2 && (y % 9 === 0 || (x + (y > 34 ? 4 : 0)) % 14 === 0));
      bg.d[y * n + x] = y === horY ? SK.sky[4] : y === horY + 1 ? HU[3] : seam ? DK[0] : ((x >> 3) + (y >> 3)) & 1 ? DK[2] : DK[1];
    }
    const conduits = [];
    const addConduit = (x0, y0, x1, y1) => {
      let step = 0;
      X.line(bg, x0, y0, x1, y1, (x, y) => {
        if (x >= 0 && x < n && y >= horY + 2 && y < n) {
          bg.d[y * n + x] = CN[2];
          if (y + 1 < n) bg.d[(y + 1) * n + x] = CN[0];
          conduits.push([y * n + x, step++]);
        }
      });
    };
    addConduit(0, 39, bx - 12, 36);
    addConduit(n - 1, 33, bx + 13, 33);
    addConduit(bx, n - 1, bx, by2 + wh2 + 4);
    K.ell(bg, bx + 1.5, by2 + wh2 + 2, rx + 1.8, ry + 0.8, (x, y) => mix(bg.d[y * n + x], DK[0], 0.55));

    // Sleek plasma-core dipping reservoir + brushed-titanium energy-tipped chopsticks
    const L = K.layer(n), dx0 = Math.round(n / 2 + side * 15), dy0 = n - 7;
    K.ell(L, dx0, dy0 + 1, 6.8, 3.8, (x, y, nx, ny) => ny > 0.3 ? HU[1] : HU[3]);
    K.ell(L, dx0, dy0, 5.2, 2.5, (x, y, nx, ny) => Math.hypot(nx, ny) > 0.72 ? CN[3] : CN[1]);
    K.commit(bg, L, ink);
    const rx0 = Math.round(n / 2 + side * 20), ry0 = n - 16;
    for (let k = 0; k < 2; k++) {
      const ax = rx0 + side * (4 - k * 2), ay = ry0 + 7 + k, ex = ax - side * 9, ey = ay - 20;
      X.line(L, ax, ay, ex, ey, (x, y, i) => { put(L, x, y, i > 15 ? CN[3] : HU[3]); put(L, x + side, y, HU[1]); });
    }
    K.commit(bg, L, ink);

    // Exo-Colony Bio-Pod Steamer Hull (chamfered aerospace armor + glowing waist energy ring!)
    for (let x = Math.round(bx - rx); x < Math.round(bx + rx); x++) {
      const u = (x + 0.5 - bx) / rx; if (u * u >= 1) continue;
      const yf = by2 + ry * Math.sqrt(1 - u * u);
      for (let r = 0; r < wh2; r++) {
        const y = Math.round(yf + r);
        const condRing = r === 4;
        const seam = x % 6 === 0 && r > 1 && r < wh2 - 1;
        let col = condRing ? (Math.abs(u) < 0.35 ? CN[4] : CN[2]) : r === 0 ? HU[4] : r === wh2 - 1 ? HU[0] : seam ? HU[0] : (u < -0.25 ? HU[4] : u > 0.45 ? HU[1] : HU[3]);
        put(L, x, y, col);
      }
    }
    K.ell(L, bx, by2, rx, ry, (x, y, nx, ny) => Math.hypot(nx, ny) > 0.86 ? (ny < 0 ? HU[4] : CN[2]) : 0);
    K.ell(L, bx, by2, ix, iy, (x, y, nx, ny) => {
      const rr = Math.hypot(nx, ny);
      if (rr > 0.84) return HU[0];
      return ((x + y) % 3 === 0) ? CN[1] : DK[1];
    });
    K.commit(bg, L, ink);

    // Gleaming Hydro-Bio Dumplings with crisp sculpted pleats & subtle thermal bay rim-glow!
    const dumps = DLAY[count].map(([u, v], k) => ({ x: bx + u * ix * 0.88, y: fl2 - 2 + v * iy * 0.7, k })).sort((a, b) => a.y - b.y);
    const dSprs = dumps.map(dm => {
      const ex = 5.0, ey = 4.2;
      K.ell(bg, dm.x, dm.y + 1.4, ex * 1.1, ey * 0.58, (x, y) => mix(bg.d[y * n + x], CN[2], 0.32));
      K.ell(L, dm.x, dm.y, ex, ey, (x, y, nx, ny) => {
        if (ny > 0.55) return mix(HU[2], CN[2], 0.42);
        return K.cel(nx, ny, [-0.5, -0.75, 0.45], [hx('#8892a4'), hx('#c8d2de'), hx('#edf2f8'), WHITE]);
      });
      const qx = Math.round(dm.x), qy = Math.round(dm.y - 1.3);
      put(L, qx, qy, WHITE); put(L, qx - 1, qy + 1, CN[2]); put(L, qx + 1, qy + 1, CN[2]);
      put(L, qx - 2, qy, hx('#9aa6ba')); put(L, qx + 2, qy, hx('#9aa6ba')); put(L, qx, qy + 1, hx('#8892a4'));
      return { dm, spr: grab(n, L, ink), jigT: -9 };
    });

    // Sleek Pressurized Glass Colony Bio-Dome Canopy Lid (titanium structural ribs + glass glint + locking collar!)
    const LD = K.layer(n);
    K.ell(LD, bx, by2 - 2, rx, ry, (x, y, nx, ny) => {
      const r = Math.hypot(nx, ny);
      if (r > 0.88) return CN[2];
      if (r > 0.79) return HU[4];
      const rib = Math.abs(nx) < 0.09 || Math.abs(ny) < 0.13;
      if (rib) return HU[3];
      const glint = (nx < -0.2 && nx > -0.62 && ny < -0.1 && ny > -0.58);
      if (glint) return WHITE;
      return ny < 0 ? mix(CN[3], HU[2], 0.55) : mix(CN[1], DK[1], 0.55);
    });
    K.ell(LD, bx, by2 - 4, 3.0, 2.0, (x, y, nx, ny) => Math.hypot(nx, ny) > 0.55 ? HU[4] : CN[3]);
    const lidSpr = grab(n, LD, ink);

    const blobs = [], sparks = [];
    let mode = 'open', t0 = -2, dur = 10, h = 1, acc = 0, nj = 0, surgeT = -9;
    for (let k = 0; k < 10; k++) blobs.push({ x: bx + (k % 3 - 1) * 7, y: by2 - iy - k * 1.6, vx: side * 0.5, vy: -4.4, life: 2.6, t: -k * 0.25, r0: 1.7, ph: k });
    return (t, dt) => {
      dt = dt || 1 / 12;
      for (const tp of g.input.taps()) {
        actSeq++; surgeT = t;
        const px = tp.x * n, py = tp.y * n;
        for (const ds of dSprs) if (Math.hypot(ds.dm.x - px, ds.dm.y - py) < 8) ds.jigT = t;
        for (let q = 0; q < 8; q++) {
          const a = (q / 8) * TAU + K.hash(actSeq, q, seed);
          sparks.push({ x: px, y: py, vx: Math.cos(a) * 12, vy: Math.sin(a) * 9 - 6, t0: t });
        }
        if (h < 0.5) { mode = 'up'; t0 = t; dur = 1.1; }
      }
      const drag = g.input.down && g.input.inside, mx = g.input.x * n, my = g.input.y * n;
      if (drag) {
        h = clamp(1 - (my / n) * 1.12, 0.05, 1);
      } else {
        const e = t - t0;
        if (mode === 'up') { h = ease(e / dur); if (e > dur) { mode = 'open'; t0 = t; dur = 10; } }
        else if (mode === 'open') { h = 1; if (e > dur) { mode = 'down'; t0 = t; dur = 1.5; } }
        else if (mode === 'down') { h = 1 - ease(e / dur); if (e > dur) { mode = 'shut'; t0 = t; dur = 4.2; h = 0; } }
        else if (e > dur) { mode = 'up'; t0 = t; dur = 1.2; }
      }
      acc += (h > 0.2 ? 3.8 : 0.6) * dt;
      while (acc >= 1) {
        acc--; nj++;
        if (blobs.length < 28) blobs.push({ x: bx + (K.hash(nj, 1, seed) - 0.5) * 16, y: by2 - iy, vx: side * 0.6, vy: -4.4 - K.hash(nj, 2, seed) * 1.4, life: 2.7, t, r0: 1.7, ph: nj });
      }
      d.set(bg.d);
      const cPulse = Math.floor(t * (t - surgeT < 0.8 ? 24 : 11));
      for (const [idx, step] of conduits) {
        const v = (step - cPulse) & 7;
        if (v === 0) d[idx] = WHITE;
        else if (v === 1 || v === 7) d[idx] = CN[3];
      }
      if (moonK === 'Orbital Station' && Math.sin(t * 6) > 0) put(g, m2x, m2y - 1, WHITE);
      const ledOn = Math.sin(t * 5) > 0;
      put(g, bx - 6, by2 + ry + 3, ledOn ? CN[4] : CN[1]);
      put(g, bx + 6, by2 + ry + 3, ledOn ? SK.sky[4] : CN[2]);
      addGlow(d, n, bx, by2 - 1, 14 * (0.4 + 0.6 * h), CN[2], 0.28 * (0.35 + 0.65 * h));
      for (const ds of dSprs) {
        const jt = t - ds.jigT, oy = jt >= 0 && jt < 0.4 ? -Math.round(Math.sin(jt / 0.4 * Math.PI) * 2.2) : 0;
        if (oy) stampAt(d, n, ds.spr, 0, oy); else stamp(d, ds.spr);
        if (jt >= 0 && jt < 0.45) addGlow(d, n, ds.dm.x, ds.dm.y, 6, CN[3], 0.5 * (1 - jt / 0.45));
      }
      const lx = Math.round(h * side * 16 + Math.sin(t * 1.2) * 0.5), ly = Math.round(-h * 19 + Math.sin(t * 0.9) * 0.5);
      stampAt(d, n, lidSpr, lx, ly);
      // Pressurized plasma-tinted cryo/thermal mist plumes!
      for (let k = blobs.length - 1; k >= 0; k--) {
        const b = blobs[k], a = (t - b.t) / b.life;
        if (a >= 1 || a < 0) { if (a >= 1) blobs.splice(k, 1); continue; }
        const s = t - b.t, wind = drag ? (mx - b.x) * 0.14 : 0;
        const x = b.x + (b.vx + wind) * s + Math.sin(s * 1.8 + b.ph) * 1.1, y = b.y + b.vy * s, r = b.r0 + a * 3.8;
        K.ell(g, x, y, r, r * 0.8, (px, py, nx, ny) => {
          const q = (1 - a) * (1 - nx * nx - ny * ny);
          return q > 0.22 ? mix(d[py * n + px], SK.mist, q > 0.5 ? 0.56 : 0.28) : 0;
        });
      }
      // Interactive holographic scan beam on hold & drag
      if (drag) {
        addGlow(d, n, mx, my, 9, CN[2], 0.52);
        for (let q = -5; q <= 5; q++) put(g, mx + q, my, Math.abs(q) < 2 ? WHITE : CN[3]);
      }
      for (let k = sparks.length - 1; k >= 0; k--) {
        const sp = sparks[k];
        sp.vy += 20 * dt; sp.x += sp.vx * dt; sp.y += sp.vy * dt;
        if (t - sp.t0 > 0.75 || sp.y >= n) { sparks.splice(k, 1); continue; }
        put(g, sp.x, sp.y, t - sp.t0 < 0.2 ? WHITE : CN[3]);
      }
    };
  }

  add({
    name: 'Dumplings', countTraits: ["Style","Setting","Side","Rare Find"], seed: 0, sizes: [50], fps: 12,
    interactive: 'Tap the steamer to pop the lid, tap a dumpling to jiggle it & puff steam, or tap sauce to splash; hold & drag to slide the lid and swirl steam.',
    recipe: 'A woven bamboo steamer on a lit table across noodle bar, tea house, morning dim sum and lantern alley settings: the lid lifts in curling steam over plump dumplings with dipping sauce, chopsticks, and optional tea. Tap dumplings to jiggle them or hold and drag to slide the lid and swirl the steam. In homage to the Little Steamers collection from Drop 02.',
    make(R, U, g) {
      const leg = legOf(g, 'Dumplings', ['Starfold Rift', 'Lantern Spirit', 'Exo-Dome Steamer']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');
      if (leg) return makeDumplingsLeg(leg, U, g);
      const rf = rareOf(g, 'Dumplings', 'Gold-Leaf Dumpling', 'Steamer Cat');
      T(g, 'Rare Find', rf.label);
      const E = extraOf(g, 'Dumplings');
      const garnishK = choose(g, E, 'None', [['None', 20], ['Scallion Rings', 22], ['Sesame Seeds', 20], ['Chilli Flakes', 20], ['Ginger Threads', 18]]);
      const accentK = choose(g, E, 'None', [['None', 18], ['Fortune Cookie', 22], ['Soy Cruet', 20], ['Red Lantern', 20], ['Lucky Charm', 20]]);
      T(g, 'Garnish', garnishK);
      T(g, 'Table Accent', accentK);

      const { n, d } = g;
      const kindK = choose(g, R, 'Pleated', [['Pleated', 35], ['Crescent', 25], ['Bun', 20], ['Crystal', 15], ['Jade Spinach', 5]]);
      const setK = choose(g, R, 'Noodle Bar', [['Noodle Bar', 35], ['Tea House', 25], ['Morning Dim Sum', 25], ['Lantern Alley', 15]]);
      const linerK = choose(g, R, 'Paper', [['Paper', 55], ['Leaf', 45]]);
      const sideK = choose(g, R, 'Chilli Soy', [['Chilli Soy', 45], ['Ginger Vinegar', 25], ['Scallion Oil', 20], ['Golden Tea', 10]]);
      const count = g.home ? 5 : R.pick([4, 5, 5, 6]);
      const tiers = g.home ? 2 : R.bool(0.5) ? 2 : 1;
      T(g, 'Style', kindK); T(g, 'Setting', setK); T(g, 'Liner', linerK); T(g, 'Side', sideK);

      const woodK = setK === 'Morning Dim Sum' ? 'Linen' : setK === 'Lantern Alley' ? 'Charred' : setK === 'Tea House' ? R.pick(['Red', 'Pine']) : (g.home ? 'Oak' : R.pick(['Oak', 'Walnut']));
      const W = WOODS[woodK], DG = DOUGHS[kindK], seed = R.int(1, 999), ink = hx('#24120a');
      const lamp = setK === 'Morning Dim Sum' ? hx('#fff4dc') : setK === 'Lantern Alley' ? hx('#ffaa58') : hx('#ffd894');
      const amb = setK === 'Morning Dim Sum' ? hx('#4a6286') : setK === 'Lantern Alley' ? hx('#121028') : hx('#1c1018');
      const side = g.home ? 1 : R.sign();
      const rx = 16.5, ry = 9.5, wh = tiers === 2 ? 10 : 6;
      const bx = Math.round(n / 2 - side * (g.home ? 5 : R.range(3.5, 6))), by = tiers === 2 ? 24 : 26 + (g.home ? 0 : R.int(-1, 1));

      // ---- Table / setting surface ----
      const bg = { n, d: new Uint32Array(n * n) };
      const plank = g.home ? 7 : R.int(6, 9);
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        if (setK === 'Morning Dim Sum') {
          // Pale woven linen tablecloth with sunny diagonal window-light stripe!
          const weave = ((x + y) & 1) ? 0 : 1;
          const sunBand = (x * 0.7 + y) < 58;
          bg.d[y * n + x] = sunBand ? W[3 + weave] : W[1 + weave];
        } else {
          const row = Math.floor(y / plank), seam = y % plank === 0, off = K.hash(row, 1, seed) * 40;
          const grain = Math.sin((x + off) * 0.21 + Math.sin(y * 0.9 + row) * 1.6) > 0.78;
          const dl = Math.hypot((x + 0.5 - bx - side * 4) / 30, (y + 0.5 - by - 6) / 24);
          const lv = dl < 0.55 ? 3 : dl < 0.85 ? 2 : dl < 1.2 ? 1 : 0;
          bg.d[y * n + x] = seam ? W[Math.max(0, lv - 2)] : grain ? W[Math.max(0, lv - 1)] : W[lv + (lv === 3 && dl < 0.3 ? 1 : 0)];
        }
      }
      // Woven bamboo table runner for Tea House
      if (setK === 'Tea House') {
        const mat = pal('#3a2c1c #685030 #94764a #b89a68');
        for (let y = 16; y < 44; y++) for (let x = 0; x < n; x++) {
          bg.d[y * n + x] = (y === 16 || y === 43) ? mat[0] : (y % 2 === 0) ? mat[2] : (x % 4 === 0 ? mat[1] : mat[3]);
        }
      }
      // Warm lantern reflection pool for Lantern Alley
      if (setK === 'Lantern Alley') K.glow(bg, Math.round(n / 2 + side * 14), 10, 22, hx('#ff7a38'), 4, 0.32);

      K.ell(bg, bx + 1.5, by + wh + 2, rx + 1.5, ry + 0.5, (x, y) => mix(bg.d[y * n + x], amb, 0.5));
      // ---- Sauce dish + optional steaming teacup + chopsticks ----
      const L = K.layer(n), dx0 = Math.round(n / 2 + side * 15), dy0 = n - 8;
      const DISH = K.tones(g.home ? hx('#e8e2d6') : R.pick([hx('#e8e2d6'), hx('#5a84b8'), hx('#c8a86a'), hx('#74a48c')]));
      K.ell(bg, dx0 + 1.5, dy0 + 3, 7.5, 3, (x, y) => mix(bg.d[y * n + x], amb, 0.45));
      K.ell(L, dx0, dy0 + 1, 7, 4, (x, y, nx, ny) => ny > 0.35 ? DISH[1] : nx < -0.3 ? DISH[3] : DISH[2]);
      const sauceDark = sideK === 'Scallion Oil' ? hx('#38461c') : sideK === 'Ginger Vinegar' ? hx('#3e1c0a') : hx('#2a1006');
      const sauceMid = sideK === 'Scallion Oil' ? hx('#5c7026') : sideK === 'Ginger Vinegar' ? hx('#6e3614') : hx('#4a2010');
      K.ell(L, dx0, dy0, 5.6, 2.8, (x, y, nx, ny) => Math.hypot(nx, ny) > 0.8 ? (ny < 0 ? DISH[1] : DISH[3]) : nx < -0.2 && ny < -0.1 ? sauceMid : sauceDark);
      K.commit(bg, L, ink);
      for (let k = 0; k < 6; k++) {
        const a = K.hash(k, 3, seed) * TAU, r = 0.2 + K.hash(k, 4, seed) * 0.45;
        const x = dx0 + Math.cos(a) * 4.2 * r, y = dy0 + Math.sin(a) * 1.8 * r;
        if (sideK === 'Scallion Oil') put(bg, x, y, k < 4 ? hx('#78b44c') : hx('#c8e488'));
        else if (sideK === 'Ginger Vinegar') put(bg, x, y, k < 4 ? hx('#e2b868') : hx('#f6e09e'));
        else { put(bg, x, y, k < 4 ? hx('#d0401a') : hx('#f0dca0')); if (k < 3) put(bg, x + 1, y, hx('#f0702a')); }
      }
      // Teacup for Tea House or Golden Tea side!
      const cupPos = (setK === 'Tea House' || sideK === 'Golden Tea') ? { x: Math.round(n / 2 + side * 16), y: 12 } : null;
      if (cupPos) {
        const CUP = pal('#24443c #4c8274 #82baaa #bce4d6');
        K.ell(bg, cupPos.x + 1, cupPos.y + 3, 5.5, 2.5, (x, y) => mix(bg.d[y * n + x], amb, 0.4));
        K.ell(L, cupPos.x, cupPos.y + 1, 5, 3.8, (x, y, nx, ny) => ny > 0.35 ? CUP[0] : nx < -0.2 ? CUP[3] : CUP[2]);
        K.ell(L, cupPos.x, cupPos.y - 0.5, 4.1, 2.2, (x, y, nx, ny) => Math.hypot(nx, ny) > 0.78 ? CUP[3] : hx('#c88a2a'));
        K.commit(bg, L, ink);
      }
      // Chopsticks on rest
      const STICK = g.home ? [hx('#3a0a0a'), hx('#8a1a14'), hx('#c8402a')] : R.pick([[hx('#4a2410'), hx('#8a5228'), hx('#c4884a')], [hx('#3a0a0a'), hx('#8a1a14'), hx('#c8402a')], [hx('#2a2a32'), hx('#4a4a56'), hx('#9a9aa6')]]);
      const rx0 = Math.round(n / 2 + side * 20), ry0 = n - 17;
      rect(L, rx0 - 2, ry0, 5, 2, DISH[3]); put(L, rx0 - 2, ry0 + 1, DISH[1]); put(L, rx0 + 2, ry0 + 1, DISH[1]);
      K.commit(bg, L, ink);
      for (let k = 0; k < 2; k++) {
        const ax = rx0 + side * (4 - k * 2), ay = ry0 + 7 + k, ex = ax - side * 9, ey = ay - 20;
        X.line(L, ax, ay, ex, ey, (x, y, i) => { put(L, x, y, i < 5 ? STICK[1] : STICK[2]); put(L, x + side, y, STICK[0]); });
      }
      K.commit(bg, L, ink);
      // Extra shown-only Table Accent in open top corner opposite the lid/teacup
      if (accentK !== 'None') {
        const ax = side > 0 ? 8 : n - 9, ay = 8;
        K.ell(bg, ax + 1, ay + 2, 4.5, 2.2, (x, y) => mix(bg.d[y * n + x], amb, 0.4));
        if (accentK === 'Fortune Cookie') {
          K.ell(L, ax - 1, ay, 3.2, 2.4, hx('#d89c3c')); K.ell(L, ax + 2, ay, 2.8, 2.2, hx('#ecc062'));
          put(L, ax, ay + 1, hx('#98621c')); put(L, ax + 3, ay - 1, WHITE); put(L, ax + 4, ay - 1, hx('#e6dec8'));
        } else if (accentK === 'Soy Cruet') {
          rect(L, ax - 2, ay - 2, 5, 5, hx('#2a1816')); rect(L, ax - 1, ay - 4, 3, 2, hx('#d03828'));
          put(L, ax - 1, ay - 1, hx('#7a4834')); put(L, ax + 2, ay - 3, hx('#e84a36'));
        } else if (accentK === 'Red Lantern') {
          K.ell(L, ax, ay, 3.6, 3.2, (x, y, nx, ny) => Math.abs(nx) < 0.25 ? hx('#ff9452') : ny < 0 ? hx('#e83c2c') : hx('#b42018'));
          rect(L, ax - 1, ay - 3, 3, 1, hx('#f4c848')); rect(L, ax - 1, ay + 3, 3, 1, hx('#f4c848'));
          put(L, ax, ay + 4, hx('#f4c848'));
        } else if (accentK === 'Lucky Charm') {
          K.ell(L, ax, ay, 3.2, 3.2, (x, y, nx, ny) => Math.hypot(nx, ny) < 0.35 ? hx('#b82820') : hx('#f2c43a'));
          put(L, ax, ay, hx('#2a120a')); put(L, ax, ay + 3, hx('#d83226')); put(L, ax, ay + 4, hx('#f45842'));
        }
        K.commit(bg, L, ink);
      }

      // ---- Bamboo steamer basket ----
      const bam = BAMBOO.map((c, i) => i > 2 ? mix(c, lamp, 0.12) : c);
      for (let x = Math.round(bx - rx); x < Math.round(bx + rx); x++) {
        const u = (x + 0.5 - bx) / rx; if (u * u >= 1) continue;
        const yf = by + ry * Math.sqrt(1 - u * u), shd = u > 0.6 ? 0 : u > 0.2 ? 1 : u < -0.7 ? 1 : 2;
        for (let r = 0; r < wh; r++) {
          const y = Math.round(yf + r), rr = tiers === 2 ? r % 5 : r;
          let c = rr === 0 ? bam[shd + 2] : rr === (tiers === 2 ? 4 : wh - 1) ? bam[shd] : (x % 3 === 0 ? bam[shd] : bam[shd + 1]);
          if (tiers === 2 && r === 5) c = ink;
          put(L, x, y, c);
        }
      }
      K.ell(L, bx, by, rx, ry, (x, y, nx, ny) => Math.hypot(nx, ny) > 0.86 ? (ny < -0.1 || nx < -0.5 ? bam[4] : bam[3]) : 0);
      const ix = rx * 0.86, iy = ry * 0.86, fl = by + 1.8;
      K.ell(L, bx, by, ix, iy, (x, y) => {
        const fx = (x + 0.5 - bx) / (ix - 0.4), fy = (y + 0.5 - fl) / (iy - 0.3);
        if (fx * fx + fy * fy > 1) return (x % 3 === 0) ? mix(bam[0], amb, 0.2) : mix(bam[1], amb, 0.3);
        if (linerK === 'Leaf') { const vein = Math.abs((x + 0.5 - bx) * 0.3 - (y + 0.5 - fl)) < 0.55; return vein ? hx('#c8e0a0') : fx * fx + fy * fy > 0.72 ? hx('#4e7e34') : hx('#6e9e44'); }
        return (x % 3 === 1 && y % 3 === 0) ? hx('#b0a080') : fx * fx + fy * fy > 0.75 ? hx('#cfbf9c') : hx('#e6d8b8');
      });
      K.commit(bg, L, ink);

      // ---- Individual dumpling sprites (so tapping a dumpling makes it bounce/jiggle!) ----
      const dsz = count > 5 ? 0.84 : 0.9;
      const dumps = DLAY[count].map(([u, v], k) => ({ x: bx + u * ix * 0.9 + (g.home ? 0 : R.range(-0.5, 0.5)), y: fl - 2 + v * iy * 0.72, k })).sort((a, b) => a.y - b.y);
      const DL = DG.map((c, i) => i > 2 ? mix(c, lamp, 0.12) : i === 1 ? mix(c, hx('#6e7898'), 0.28) : mix(c, amb, 0.1));
      const lightV = [-0.5, -0.75, 0.42], liner = linerK === 'Leaf' ? hx('#2e4a22') : hx('#8a7a5c');
      const dSprs = dumps.map(dm => {
        const ex = 5.5 * dsz, ey = 4.5 * dsz, cx = dm.x, cy = dm.y, kx = Math.round(cx), ky = Math.round(cy - ey * 0.55);
        K.ell(bg, cx + 0.5, cy + 0.3, ex + 1.3, ey + 1.1, (x, y) => mix(bg.d[y * n + x], amb, 0.32));
        K.ell(bg, cx + 1, cy + ey * 0.62, ex * 1.02, ey * 0.5, (x, y) => mix(bg.d[y * n + x], liner, 0.72));
        if (kindK === 'Crescent') {
          K.ell(L, cx, cy + 1.2, ex * 1.12, ey * 1.05, (x, y, nx, ny) => ny > 0.5 ? 0 : K.cel(nx, ny, lightV, [DL[1], DL[2], DL[3], DL[4]]));
          for (let q = -5; q <= 5; q++) {
            const x = Math.round(cx + q * ex * 0.2), y = Math.round(cy + 1.2 - ey * 1.05 * Math.sqrt(Math.max(0, 1 - (q / 5.6) ** 2)));
            if (q & 1) { put(L, x, y, DL[1]); put(L, x, y + 1, DL[2]); } else { put(L, x, y - 1, DL[4]); put(L, x, y, DL[3]); put(L, x, y + 1, DL[1]); }
          }
        } else {
          K.ell(L, cx, cy, ex, ey, (x, y, nx, ny) => {
            let c = K.cel(nx, ny, lightV, [DL[1], DL[2], DL[3], DL[4]]);
            if (kindK === 'Crystal' && nx * nx + ny * ny < 0.42 && ny > -0.15) c = ny > 0.3 ? hx('#d87a64') : hx('#f2a088');
            if (kindK === 'Jade Spinach' && nx * nx + ny * ny < 0.35 && ny > -0.1) c = hx('#e4f0b8');
            return c;
          });
          if (kindK === 'Bun') {
            // Pillowy glazed bun with crisp crimson crest stamp & swirl
            put(L, kx - 2, ky, DL[2]); put(L, kx - 1, ky - 1, DL[2]); put(L, kx, ky - 1, DL[2]); put(L, kx + 1, ky, DL[2]);
            put(L, kx, ky + 1, hx('#d83a2c')); put(L, kx - 1, ky + 1, hx('#e85642')); put(L, kx, ky + 2, hx('#b8281c'));
          } else {
            const qx = Math.round(cx - 0.3), qy = Math.round(cy - ey * 0.32), m = 6, sw = K.hash(dm.k, 5, seed) * TAU;
            for (let q = 0; q < m; q++) {
              const a = sw + q / m * TAU, front = Math.sin(a) > 0.3, len = front ? 0.38 : 0.62;
              const mx = qx + Math.cos(a + 0.35) * ex * len * 0.55, my = qy + Math.sin(a + 0.35) * ey * len * 0.55;
              const tx = qx + Math.cos(a + 0.6) * ex * len, ty = qy + Math.sin(a + 0.6) * ey * len;
              const lit = Math.cos(a) < 0.2 ? DL[4] : DL[3];
              const fold = (x, y, i) => { if (i > 0 || x !== qx || y !== qy) { put(L, x, y, DL[2]); put(L, x - 1, y - (Math.abs(Math.cos(a)) > 0.6 ? 1 : 0), lit); } };
              X.line(L, qx, qy, mx, my, fold); X.line(L, mx, my, tx, ty, fold);
            }
            put(L, qx, qy - 1, DL[4]); put(L, qx - 1, qy, DL[4]); put(L, qx, qy, DL[4]); put(L, qx + 1, qy, DL[2]); put(L, qx, qy + 1, DL[1]); put(L, qx + 1, qy + 1, DL[1]);
          }
        }
        // Extra shown-only Garnish sprinkled onto each dumpling
        if (garnishK === 'Scallion Rings') {
          put(L, Math.round(cx - 1), Math.round(cy - 1), hx('#58a43c')); put(L, Math.round(cx), Math.round(cy - 1), hx('#a8dc72'));
          put(L, Math.round(cx + 1), Math.round(cy), hx('#488c32'));
        } else if (garnishK === 'Sesame Seeds') {
          put(L, Math.round(cx - 1), Math.round(cy - 1), hx('#2c1e16')); put(L, Math.round(cx + 1), Math.round(cy - 1), hx('#fff4d8'));
          put(L, Math.round(cx), Math.round(cy + 1), hx('#2c1e16'));
        } else if (garnishK === 'Chilli Flakes') {
          put(L, Math.round(cx - 1), Math.round(cy), hx('#dc341e')); put(L, Math.round(cx + 1), Math.round(cy - 1), hx('#f2662a'));
          put(L, Math.round(cx), Math.round(cy + 1), hx('#b82012'));
        } else if (garnishK === 'Ginger Threads') {
          put(L, Math.round(cx - 1), Math.round(cy - 1), hx('#e8be58')); put(L, Math.round(cx), Math.round(cy - 1), hx('#fae296'));
          put(L, Math.round(cx + 1), Math.round(cy), hx('#d4a23c'));
        }
        return { dm, spr: grab(n, L, mix(DL[0], ink, 0.45)), jigT: -9 };
      });

      // ---- Woven bamboo lid sprite ----
      const LD = K.layer(n), lwh = 4;
      for (let x = Math.round(bx - rx); x < Math.round(bx + rx); x++) {
        const u = (x + 0.5 - bx) / rx; if (u * u >= 1) continue;
        const yf = by + ry * Math.sqrt(1 - u * u), shd = u > 0.6 ? 0 : u > 0.2 ? 1 : u < -0.7 ? 1 : 2;
        for (let r = 0; r < lwh; r++) put(LD, x, Math.round(yf + r - lwh + 1), r === 0 ? bam[shd + 2] : r === lwh - 1 ? bam[shd] : (x % 3 === 0 ? bam[shd] : bam[shd + 1]));
      }
      const lty = by - lwh + 1;
      K.ell(LD, bx, lty, rx, ry, (x, y, nx, ny) => {
        const r = Math.hypot(nx, ny);
        if (r > 0.9) return ny < -0.1 || nx < -0.5 ? bam[4] : bam[3];
        if (r > 0.84) return bam[1];
        const strip = Math.floor((y - lty + 40) / 2) % 2, lit = nx * -0.5 + ny * -0.6 > 0.15, top = (y - lty + 40) % 2 === 0;
        if ((x + strip * 3) % 6 === 0 && !top) return bam[1];
        return top ? (lit ? bam[4] : bam[3]) : (lit ? bam[3] : bam[2]);
      });
      K.ell(LD, bx, lty, rx * 0.5, ry * 0.5, (x, y, nx, ny) => Math.hypot(nx, ny) > 0.86 ? bam[1] : 0);
      const lidSpr = grab(n, LD, ink), lidDim = [0.2, 0.38].map(k => lidSpr.map((c, i) => i & 1 ? mix(c, amb, k) : c));

      // ---- Steam plumes & interactive splashes ----
      const blobs = [], splashes = [], NP = g.home ? 3 : R.int(2, 4);
      const plumes = Array.from({ length: NP }, (_, k) => ({ x: bx + ((k + 0.5) / NP - 0.5) * rx * 1.45 + R.range(-1, 1), dr: R.range(-0.6, 0.6) + side * 0.5 }));
      let mode = 'up', t0 = -1.2, dur = 1.4, nj = 0, h = 0, acc = 0, lastBurst = -9, actSeq = 0;
      const spawn = (t, burst, ox, oy) => {
        if (blobs.length > 36) return;
        nj++;
        const a = K.hash(nj, 1, seed), b = K.hash(nj, 2, seed), c = K.hash(nj, 3, seed);
        const pl = plumes[nj % NP];
        blobs.push({ x: ox !== undefined ? ox : pl.x + (a - 0.5) * 1.6, y: oy !== undefined ? oy : by - iy - 0.5, t, life: 2.5 + c * 1.6, vx: pl.dr + (c - 0.5) * 0.8, vy: -(burst ? 6.5 : 4) - b * 1.5, r0: 1.5 + a * 1.1, ph: a * TAU });
      };
      for (let k = 0; k < 12; k++) spawn(-k * 0.3, false);
      const leaks = Array.from({ length: 6 }, (_, k) => ({ u: -0.85 + k * 0.34 + R.range(-0.08, 0.08), ph: R.range(0, TAU), per: R.range(2, 3.2) }));
      const firefly = setK === 'Lantern Alley' ? { ph: R.range(0, TAU) } : null;

      return (t, dt) => {
        dt = dt || 1 / 12;
        for (const tp of g.input.taps()) {
          actSeq++;
          const px = tp.x * n, py = tp.y * n;
          if (Math.hypot(px - dx0, py - dy0) < 9) {
            // Tap dipping sauce dish: ripple & chilli/scallion splash!
            for (let q = 0; q < 7; q++) {
              const a = (q / 7) * TAU + K.hash(actSeq, q, seed);
              splashes.push({ x: dx0, y: dy0, vx: Math.cos(a) * 10, vy: Math.sin(a) * 6 - 9, t0: t, col: sideK === 'Scallion Oil' ? hx('#84c854') : hx('#f05824') });
            }
          } else if (h > 0.35) {
            // Tap a dumpling: jiggle it + send up a juicy warm steam puff right from it!
            let hit = false;
            for (const ds of dSprs) {
              if (Math.hypot(ds.dm.x - px, ds.dm.y - py) < 6.5) {
                ds.jigT = t; hit = true;
                spawn(t, true, ds.dm.x, ds.dm.y - 2);
                spawn(t, true, ds.dm.x + 1, ds.dm.y - 3);
              }
            }
            if (!hit) { lastBurst = t; spawn(t, true, px, py); }
          } else {
            mode = 'up'; t0 = t - h * 1.2; dur = 1.2; lastBurst = t;
          }
        }
        const drag = g.input.down && g.input.inside, mx = g.input.x * n, my = g.input.y * n;
        if (drag) {
          h = clamp(1 - (my / n) * 1.15, 0.04, 1);
          if (h > 0.2 && (Math.floor(t * 12) % 3 === 0)) spawn(t, false);
        } else {
          const e = t - t0;
          if (mode === 'up') { h = ease(e / dur); if (e > dur) { mode = 'open'; t0 = t; dur = 11 + K.hash(Math.floor(t), 2, seed) * 5; } }
          else if (mode === 'open') { h = 1; if (e > dur) { mode = 'down'; t0 = t; dur = 1.6; } }
          else if (mode === 'down') { h = 1 - ease(e / dur); if (e > dur) { mode = 'shut'; t0 = t; dur = 4 + K.hash(Math.floor(t), 3, seed) * 3; h = 0; } }
          else if (e > dur) { mode = 'up'; t0 = t; dur = 1.4; }
        }
        const since = mode === 'open' ? t - t0 : 0, burst = t - lastBurst < 0.7;
        const rate = mode === 'up' ? 10 * h : mode === 'open' ? 3.2 + 5 * Math.exp(-since / 2.5) + (burst ? 12 : 0) : mode === 'down' ? 2 : 0;
        acc += rate * dt; while (acc >= 1) { acc--; spawn(t, mode === 'up' || burst); }

        d.set(bg.d);
        // Draw individual dumplings with tap-jiggle animation!
        for (let di = 0; di < dSprs.length; di++) {
          const ds = dSprs[di];
          const jt = t - ds.jigT;
          const oy = jt >= 0 && jt < 0.42 ? -Math.round(Math.sin(jt / 0.42 * Math.PI) * 2.2) : 0;
          if (oy) stampAt(d, n, ds.spr, 0, oy); else stamp(d, ds.spr);
          if (jt >= 0 && jt < 0.25) put(g, ds.dm.x - 1, ds.dm.y - 2 + oy, WHITE);
          if (rf.tier === 1 && di === (dSprs.length >> 1)) {
            const gx = Math.round(ds.dm.x), gy = Math.round(ds.dm.y + oy);
            K.ell(g, gx, gy, 3.8, 3.0, (x, y, nx, ny) => ny > 0.35 ? hx('#b87c18') : nx < -0.1 && ny < 0 ? hx('#fff4a4') : hx('#f0be38'));
            put(g, gx - 1, gy - 1, WHITE);
            const sp = Math.floor(t * 7) % 3;
            const sx0 = gx + (sp === 0 ? -3 : sp === 1 ? 3 : 0), sy0 = gy + (sp === 0 ? -2 : sp === 1 ? -1 : -3);
            put(g, sx0, sy0, WHITE); put(g, sx0 + 1, sy0, hx('#ffe684')); put(g, sx0, sy0 - 1, hx('#ffe684'));
          }
        }
        // Teacup gentle rising wisp
        if (cupPos) {
          const wy = cupPos.y - 3 - Math.floor(frac(t * 0.5) * 6);
          const wx = cupPos.x + Math.round(Math.sin(t * 2.4 + wy * 0.5));
          if (wy > 0) d[wy * n + wx] = mix(d[wy * n + wx], STEAM, 0.55);
        }
        const sway = mode === 'open' && !drag ? 1 : 0;
        const lx = Math.round(h * side * 15 + (drag ? clamp((mx - bx) * 0.25, -8, 8) : Math.sin(t * 1.3) * 0.6 * sway));
        const ly = Math.round(-h * 19 + Math.sin(t * 0.9) * 0.7 * sway);
        if (h > 0.01) {
          const sk = Math.max(0, 1 - h * 1.6);
          if (sk > 0) K.ell(g, bx + lx * 0.4, fl, ix, iy, (x, y) => mix(d[y * n + x], amb, 0.4 * sk));
          for (let x = Math.round(bx - rx + 1); x < Math.round(bx + rx - 1); x++) {
            const u = (x + 0.5 - bx) / (rx - 1); if (u * u >= 1) continue;
            const y = Math.round(by + ry * Math.sqrt(1 - u * u)) + ly + 1, xx = x + lx, deep = Math.abs(u) < 0.85 ? 2 : 1;
            for (let q = 0; q < deep; q++) put(g, xx, y + q, q === 1 && x % 7 === 3 ? mix(bam[1], STEAM, 0.3) : mix(bam[0], amb, 0.35));
            put(g, xx, y + deep, ink);
          }
        }
        stampAt(d, n, h < 0.3 ? lidSpr : h < 0.7 ? lidDim[0] : lidDim[1], lx, ly);
        if (h < 0.05) {
          for (const w of leaks) {
            const life = frac(t / w.per + w.ph), fade = Math.sin(life * Math.PI);
            const x0 = bx + w.u * rx * 0.9, y0 = by - lwh + 1 - ry * Math.sqrt(Math.max(0, 1 - w.u * w.u)) * 0.6;
            for (let q = 0; q < 10; q++) {
              const y = Math.round(y0 - life * 9 - q), x = Math.round(x0 + Math.sin(q * 0.5 + t * 1.4 + w.ph) * (1 + q * 0.15));
              if (y < 0 || x < 0 || x >= n || K.hash(q, w.ph * 9 | 0, 3) < q / 16) continue;
              const i = y * n + x; d[i] = mix(d[i], STEAM, 0.8 * fade * (1 - q / 12));
            }
          }
        }
        // Rising steam plumes (swirled by drag breeze!)
        for (let k = blobs.length - 1; k >= 0; k--) {
          const b = blobs[k], a = (t - b.t) / b.life;
          if (a >= 1 || a < 0) { if (a >= 1) blobs.splice(k, 1); continue; }
          const s = t - b.t, wind = drag ? (mx - b.x) * 0.16 : 0;
          const x = b.x + (b.vx + wind) * s + Math.sin(s * 1.7 + b.ph) * (0.5 + s * 0.75);
          const y = b.y + b.vy * s - 0.5 * s * s, r = b.r0 + a * 4.4;
          const op = 0.85 * (1 - a) ** 0.7 * Math.min(1, a / 0.18 + 0.15);
          K.ell(g, x, y, r, r * 0.82, (px, py, nx, ny) => {
            const q = op * (1 - (nx * nx + ny * ny) * 0.8), lv = q > 0.55 ? 0.62 : q > 0.32 ? 0.4 : q > 0.14 ? 0.2 : 0;
            return lv ? mix(d[py * n + px], STEAM, lv) : 0;
          });
        }
        if (firefly) {
          const fx = n * 0.72 + Math.sin(t * 1.1 + firefly.ph) * 9, fy = 12 + Math.cos(t * 1.5 + firefly.ph) * 5;
          put(g, fx, fy, Math.sin(t * 5) > -0.2 ? hx('#ffe684') : hx('#ffaa38'));
        }
        for (let k = splashes.length - 1; k >= 0; k--) {
          const sp = splashes[k];
          sp.vy += 32 * dt; sp.x += sp.vx * dt; sp.y += sp.vy * dt;
          if (t - sp.t0 > 0.65 || sp.y >= n) { splashes.splice(k, 1); continue; }
          put(g, sp.x, sp.y, sp.col);
        }
        // Secret · Steamer Cat peeking up from the bottom table corner!
        if (rf.tier === 2) {
          const cx0 = side > 0 ? 7 : n - 8, cy0 = n - 4;
          const peek = Math.sin(t * 2.1) > -0.2 ? -1 : 0;
          const pawUp = Math.sin(t * 5.2) > 0.3 ? -2 : 0;
          const cFur = hx('#f4f0e8'), cSpot = hx('#e08a3c'), cEar = hx('#f29ca8'), cInk = hx('#24120a');
          // Cat ears & head
          put(g, cx0 - 3, cy0 - 3 + peek, cSpot); put(g, cx0 - 2, cy0 - 2 + peek, cEar);
          put(g, cx0 + 3, cy0 - 3 + peek, cInk); put(g, cx0 + 2, cy0 - 2 + peek, cEar);
          rect(g, cx0 - 3, cy0 - 1 + peek, 7, 4, cFur);
          put(g, cx0 - 3, cy0 - 1 + peek, cSpot); put(g, cx0 - 2, cy0 - 1 + peek, cSpot); put(g, cx0 + 2, cy0 - 1 + peek, cInk);
          // Blinking golden eyes & pink nose
          const blink = Math.sin(t * 2.4) > 0.9;
          put(g, cx0 - 1, cy0 + peek, blink ? cInk : hx('#f2c038')); put(g, cx0 + 1, cy0 + peek, blink ? cInk : hx('#f2c038'));
          put(g, cx0, cy0 + 1 + peek, cEar);
          // Curious batting paw reaching toward the steamer
          const px0 = cx0 + side * 4;
          put(g, px0, cy0 + pawUp, cFur); put(g, px0 + side, cy0 + pawUp, cFur); put(g, px0, cy0 - 1 + pawUp, cEar);
        }
      };
    },
  });
})();

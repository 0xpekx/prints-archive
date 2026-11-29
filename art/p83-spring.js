// Daily issue: from collections-replacements/lab/public/js/p83-spring.js (server/tools/import-daily-issue.mjs), its counted pieces only
// Set 4 · Spring: the season's first lives, close up in chunky cells: lambs springing in a spring pasture, a tulip
// field in bold bands under a big sky, a nest of eggs hatching in a blossoming branch. Each is lit by one light line,
// responds playfully to tap and drag, and hides 3 transformative 1/1200 Legendary editions (1/400 total).
(function () {
  'use strict';
  const Math = window.Math;   // a local handle: hot loops look it up a lot
  const P = window.Proto, U = P.U, X = U.X, K = U.K4;
  const add = def => P.addPixel(Object.assign({ set: 4, fam: 'April Showers' }, def));
  const T = (g, k, v) => (g.trait ? g.trait(k, v) : v);
  const { mixPk: mix, put, rect } = X;
  const hx = K.hx, TAU = Math.PI * 2, WHITE = 0xffffffff;
  const cl = (v, a, b) => (v < a ? a : v > b ? b : v);
  const ramp = s => s.trim().split(/\s+/).map(hx);
  const ease = u => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));
  const under = (r, L) => r.map((c, i) => { const k = r.length > 1 ? i / (r.length - 1) : 0.5; return mix(mix(c, L.amb, L.sh * (1 - k * 0.7)), L.key, L.lt * k * k); });
  const imul = Math.imul, hash = (x, y, s = 0) => { let h = imul(x | 0, 374761393) + imul(y | 0, 668265263) + imul(s | 0, 1274126177) | 0; h = imul(h ^ h >>> 13, 1103515245); return ((h ^ h >>> 16) >>> 0) / 4294967296; };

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
  const wpickH = (R, g, home, opts) => { const v = wpick(R, opts); return g.home ? home : v; };

  function commitBox(g, L, ink, x0, y0, x1, y1) {
    const { n, d } = g, s = L.d;
    x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0)); x1 = Math.min(n - 1, Math.ceil(x1)); y1 = Math.min(n - 1, Math.ceil(y1));
    if (x1 < x0 || y1 < y0) return;
    if (ink) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * n + x;
      if (s[i]) continue;
      if ((x > 0 && s[i - 1]) || (x < n - 1 && s[i + 1]) || (y > 0 && s[i - n]) || (y < n - 1 && s[i + n])) d[i] = ink;
    }
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const i = y * n + x; if (s[i]) { d[i] = s[i]; s[i] = 0; } }
  }
  function rell(L, cx, cy, rx, ry, th, fn) {
    const { n, d } = L, c = Math.cos(th), s = Math.sin(th), r0 = Math.max(rx, ry) + 1;
    const x0 = Math.max(0, Math.floor(cx - r0)), x1 = Math.min(n - 1, Math.ceil(cx + r0)), y0 = Math.max(0, Math.floor(cy - r0)), y1 = Math.min(n - 1, Math.ceil(cy + r0));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const dx = x + 0.5 - cx, dy = y + 0.5 - cy, u = (dx * c + dy * s) / rx, v = (-dx * s + dy * c) / ry;
      if (u * u + v * v > 1) continue;
      const col = fn(x, y, u, v);
      if (col) d[y * n + x] = col;
    }
  }
  function stroke(L, x0, y0, x1, y1, w, c) {
    X.line(L, x0, y0, x1, y1, (x, y) => { put(L, x, y, c); if (w > 1) put(L, x + 1, y, c); });
  }
  function cloud(g, cx, cy, w, sh, lit, y1) {
    const { n, d } = g, h = w * 0.42;
    const yStart = Math.max(0, Math.floor(cy - h)), yEnd = Math.min(y1 - 1, Math.floor(cy));
    const xStart = Math.max(0, Math.floor(cx - w)), xEnd = Math.min(n - 1, Math.ceil(cx + w));
    for (let y = yStart; y <= yEnd; y++) {
      const dy = (y + 0.5 - cy) / h;
      for (let x = xStart; x <= xEnd; x++) {
        const dx = (x + 0.5 - cx) / w;
        const top = Math.max(1 - dx * dx * 1.1, 0) * 0.55 + 0.45 * Math.max(0, Math.cos((dx + 0.18) * 4.2)) * (1 - Math.abs(dx));
        if (-dy > top || Math.abs(dx) > 1) continue;
        d[y * n + x] = -dy > top - 0.32 || dy < -0.75 ? lit : sh;
      }
    }
  }
  // Draw a crisp rainbow arc onto a target buffer (stays away from #1afe49)
  const RAINBOW_C = ramp('#e65c58 #f0a24c #f2dc64 #58b878 #569ad6 #8c6ec8');
  function drawRainbow(g0, cx, cy, rOuter, yMax, blendAmt) {
    const { n, d } = g0;
    for (let y = 0; y < Math.min(n, yMax); y++) for (let x = 0; x < n; x++) {
      const dist = Math.hypot(x + 0.5 - cx, y + 0.5 - cy);
      const b = Math.floor(rOuter - dist);
      if (b >= 0 && b < RAINBOW_C.length) d[y * n + x] = mix(d[y * n + x], RAINBOW_C[b], blendAmt);
    }
  }
  function drawMoon(g0, mx, my, r, lit, skyC, crescent) {
    const { n, d } = g0;
    for (let y = Math.max(0, Math.floor(my - r - 1)); y <= Math.min(n - 1, Math.ceil(my + r + 1)); y++) {
      for (let x = Math.max(0, Math.floor(mx - r - 1)); x <= Math.min(n - 1, Math.ceil(mx + r + 1)); x++) {
        const dx = x + 0.5 - mx, dy = y + 0.5 - my, dd = Math.hypot(dx, dy);
        if (dd > r + 1.5) continue;
        if (dd <= r) {
          if (crescent && Math.hypot(dx - r * 0.52, dy + r * 0.18) < r * 0.88) continue;
          d[y * n + x] = dd > r - 0.9 ? mix(lit, skyC, 0.25) : lit;
        } else {
          d[y * n + x] = mix(d[y * n + x], lit, 0.18);
        }
      }
    }
  }

  // =========================================================================
  // 1. LAMBS
  // =========================================================================
  function sheep(L, S, o) {
    const dir = o.dir, a = o.pitch || 0, ca = Math.cos(a), sa = Math.sin(a), LV = o.LV;
    const Wx = (px, py) => o.x + dir * (px * ca + py * sa), Wy = (px, py) => o.y - px * sa + py * ca;
    const bx = Math.round(o.x), by = Math.round(o.y), legK = o.legK || 1;
    const leg = (px, ang, far) => {
      const ax = Wx(px, S.ry * 0.5), ay = Wy(px, S.ry * 0.5), len = S.leg * legK;
      const fx = ax + dir * Math.sin(ang + a * 0.5) * len, fy = ay + Math.cos(ang + a * 0.5) * len;
      stroke(L, ax, ay, fx, fy, S.lw, far ? o.legc[0] : o.legc[1]);
      put(L, Math.round(fx), Math.round(fy), o.hoof);
      if (S.lw > 1) put(L, Math.round(fx) + 1, Math.round(fy), o.hoof);
    };
    const lg = o.legs;
    leg(S.rx * 0.5 - 1.2, lg[1], 1); leg(-S.rx * 0.55 - 1, lg[3], 1);
    { const tx = Wx(-S.rx * 0.92, -S.ry * 0.15), ty = Wy(-S.rx * 0.92, -S.ry * 0.15), wa = 0.9 + (o.tail || 0) * 0.7;
      stroke(L, tx, ty, tx - dir * Math.sin(wa) * S.ry * 0.9, ty + Math.cos(wa) * S.ry * 0.9, S.lw, o.wool[1]); }
    const shade = (x, y) => {
      const sx = (x + 0.5 - o.x) / S.rx, sy = (y + 0.5 - o.y) / S.ry;
      const l = sx * LV[0] + sy * LV[1] + Math.sqrt(Math.max(0, 1 - sx * sx * 0.8 - sy * sy * 0.8)) * LV[2];
      if (o.bismuth) {
        // Stepped iridescent bismuth crystal facet shading (thin-film oxide interference + razor chrome specular)
        const bx2 = (x - bx) >> 1, by2 = (y - by) >> 1;
        const step = Math.abs(bx2) + Math.abs(by2);
        const rim = (Math.abs(sx) > 0.78 || Math.abs(sy) > 0.78);
        if (l > 0.87 || (l > 0.72 && ((x + y) & 3) === 0)) return o.bismuth[5];
        if (l < -0.18) return o.bismuth[0];
        const band = ((step + (l > 0.48 ? 2 : l > 0.16 ? 1 : 0) + (o.id & 1)) % 4);
        return rim && l > 0.42 ? o.bismuth[5] : o.bismuth[1 + band];
      }
      let k = l > 0.74 ? 3 : l > 0.36 ? 2 : l > -0.02 ? 1 : 0;
      const h = hash(x - bx, y - by, o.id);
      if (o.spot && hash((x - bx) >> 1, (y - by) >> 1, o.id + 31) < 0.32) return o.spot[k > 2 ? 2 : k > 0 ? 1 : 0];
      if (o.stitch && ((x + y) & 1) && k > 0 && h < 0.42) k--;
      else if (k > 0 && h < 0.16) k--;
      return o.wool[k];
    };
    rell(L, o.x, o.y, S.rx, S.ry, -a * dir, shade);
    const nb = 10;
    for (let k = 0; k < nb; k++) {
      const f = (k + 0.5) / nb * TAU, sv = Math.sin(f);
      if (sv > 0.55) continue;
      const px = Math.cos(f) * S.rx * 0.9, py = sv * S.ry * 0.86;
      rell(L, Wx(px, py), Wy(px, py), S.bump, S.bump, 0, shade);
    }
    // Optional angel/cloud wing-tuft for Cloud Meadow legendary
    if (o.wing) {
      const wx = Wx(-S.rx * 0.1, -S.ry * 0.75), wy = Wy(-S.rx * 0.1, -S.ry * 0.75);
      put(L, Math.round(wx), Math.round(wy - 1), o.wing);
      put(L, Math.round(wx - dir), Math.round(wy - 2), o.wing);
      put(L, Math.round(wx - dir * 2), Math.round(wy - 1), o.wing);
    }
    leg(S.rx * 0.5, lg[0], 0); leg(-S.rx * 0.55, lg[2], 0);
    const hp = o.head === 'graze' ? [S.rx + S.hr * 0.15, S.ry * 0.2 + S.leg * 0.78 * legK, 1.3] : o.head === 'nurse' ? [S.rx + S.hr * 0.05, -S.ry * 0.35, -1.0] : [S.rx + S.hr * 0.3, -S.ry * 0.7, 0.45];
    const hxw = Wx(hp[0], hp[1]), hyw = Wy(hp[0], hp[1]), th = hp[2] - a;
    const ang = dir > 0 ? th : Math.PI - th, fx = Math.cos(ang), fy = Math.sin(ang), dnx = dir > 0 ? -fy : fy, dny = dir > 0 ? fx : -fx;
    { const sx = Wx(S.rx * 0.7, -S.ry * 0.25), sy = Wy(S.rx * 0.7, -S.ry * 0.25); rell(L, sx * 0.55 + hxw * 0.45, sy * 0.55 + hyw * 0.45, S.hry * 1.15, S.hry * 1.15, 0, shade); }
    const F = o.face;
    rell(L, hxw, hyw, S.hr, S.hry, ang, (x, y, u, v) => {
      const vv = dir > 0 ? v : -v;
      if (u > 0.5) return vv < -0.2 ? F[1] : F[0];
      return vv < -0.2 ? F[2] : F[1];
    });
    const HP = (u, v) => [hxw + fx * u * S.hr + dnx * v * S.hry, hyw + fy * u * S.hr + dny * v * S.hry];
    const [ex, ey] = HP(-0.35, -0.55), ef = o.ear || 0, el = S.hr * 1.05;
    stroke(L, ex, ey, ex - fx * el * 0.9 + dnx * el * (0.25 + ef), ey - fy * el * 0.9 + dny * el * (0.25 + ef), S.lw, F[1]);
    const [ix, iy] = HP(0.05, -0.2); put(L, Math.round(ix), Math.round(iy), o.eye);
    // Optional starry constellation nodes on Starlight Flock legendary
    if (o.constell) {
      const p0 = [Wx(-S.rx * 0.55, -S.ry * 0.2), Wy(-S.rx * 0.55, -S.ry * 0.2)];
      const p1 = [Wx(0, -S.ry * 0.35), Wy(0, -S.ry * 0.35)];
      const p2 = [Wx(S.rx * 0.45, 0), Wy(S.rx * 0.45, 0)];
      const p3 = [Wx(-S.rx * 0.25, S.ry * 0.25), Wy(-S.rx * 0.25, S.ry * 0.25)];
      stroke(L, p0[0], p0[1], p1[0], p1[1], 1, o.constell[0]);
      stroke(L, p1[0], p1[1], p2[0], p2[1], 1, o.constell[0]);
      stroke(L, p0[0], p0[1], p3[0], p3[1], 1, o.constell[0]);
      for (const p of [p0, p1, p2, p3]) put(L, Math.round(p[0]), Math.round(p[1]), o.constell[1]);
    }
  }

  const LAMB_LIGHT = {
    Sunny:   { sky: '#447ec8 #5894d6 #70aade #8cc0e6 #a8d2ea', cloud: ['#c6d4e2', '#eef2f2'], far: '#729454 #86a864', haze: '#b4cccc', key: '#fff0c0', amb: '#4a6aa0', sh: 0.12, lt: 0.12, sun: -1 },
    Morning: { sky: '#7c9ece #94b0da #b0c2de #ccd2df #e6dccc', cloud: ['#c8c8d6', '#f4ece2'], far: '#849a76 #96aa84', haze: '#d4d6d4', key: '#ffe4b0', amb: '#6e7eb0', sh: 0.18, lt: 0.14, sun: -1 },
    Evening: { sky: '#5a6aa8 #8278b2 #b08aae #d4a29e #ecbc92', cloud: ['#ae88a2', '#f4cca6'], far: '#6e7856 #808660', haze: '#d4b0a0', key: '#ffc078', amb: '#5a5090', sh: 0.20, lt: 0.22, sun: 1 },
    Moonlit: { sky: '#101836 #18244a #223262 #30447c #425a94', cloud: ['#364878', '#6882b4'], far: '#1c2a44 #263856', haze: '#344a72', key: '#d6e8ff', amb: '#1a2448', sh: 0.42, lt: 0.14, sun: -1, night: true },
    Rainbow: { sky: '#3e74bc #548cd0 #72a8de #94c2e6 #b6d8ec', cloud: ['#c0cee0', '#f4f8fc'], far: '#688e50 #7ea460', haze: '#b8d4dc', key: '#fff4c8', amb: '#4266a0', sh: 0.12, lt: 0.14, sun: -1, rainbow: true },
  };
  const BLOSSOM = {
    Cherry:   '#674b60 #a6658a #d491aa #f2c7d0',
    Hawthorn: '#6e6670 #a0949e #cec2c6 #eae0dc',
    Apple:    '#86505e #c08490 #e4b6be #f6dcdc',
    Willow:   '#3e5a26 #668a34 #92b846 #c4dc68',
  };

  add({
    name: 'Lambs', countTraits: ["Light","Blossom","Rare Find"], seed: 0, sizes: [50], fps: 12,
    interactive: 'Tap a lamb to make it pronk and kick up petals, tap the tree to shake blossoms, or hold and drag to call the flock.',
    recipe: 'Spring lambs close up in a meadow below a stone wall, timber gate, hedgerow or shepherd hut: one nursing at its mother while the others graze and spring about on stiff legs. Tap to make them leap or shake blossoms; hold and drag to beckon the flock.',
    make(R, U, g) {
      const { n, d } = g;
      const leg = legOf(g, 'Lambs', ['Cloud Meadow', 'Bismuth Fleece', 'Starlight Flock']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');

      // Standard parameters drawn unconditionally so R stream never shifts
      const lightK = wpickH(R, g, 'Sunny', [['Sunny', 34], ['Morning', 20], ['Evening', 20], ['Moonlit', 14], ['Rainbow', 12]]);
      const borderK = wpickH(R, g, 'Stone Wall', [['Stone Wall', 38], ['Timber Gate', 26], ['Hedgerow', 20], ['Shepherd Hut', 16]]);
      const flockK = wpickH(R, g, 'White Face', [['White Face', 36], ['Blackface', 24], ['Black Lamb', 20], ['Spotted', 20]]);
      const blK = wpickH(R, g, 'Cherry', [['Cherry', 34], ['Apple', 24], ['Hawthorn', 22], ['Willow', 20]]);
      const meadowK = wpickH(R, g, 'Daisies', [['Daisies', 40], ['Butterflies', 24], ['Poppies', 20], ['Puddle', 16]]);
      const nl = g.home ? 2 : R.int(1, 3);
      const W = g.home ? 15 : R.int(13, 18), WH = 8, WB = W + WH;
      const treeSide = g.home ? 1 : R.sign();
      const eweDir = g.home ? 1 : R.sign(), eweX = g.home ? 17 : (eweDir > 0 ? R.range(15, 20) : R.range(30, 35)), eweFoot = g.home ? 45 : R.int(42, 46);
      const seed = R.int(1, 9999);

      const LS = { rx: 4.1, ry: 2.7, leg: 5.0, lw: 1, hr: 2.5, hry: 1.6, bump: 1.25 };
      const EWE = { rx: 7.7, ry: 5.0, leg: 4.9, lw: 2, hr: 3.6, hry: 2.2, bump: 1.9 };
      const L = K.layer(n);

      // Shared flock builder
      const buildFlock = (rng, wBase, eX, eDir, eFoot, count) => {
        const list = [];
        const open = eDir > 0 ? [Math.max(eX + 12, 10), n - 9] : [9, Math.min(eX - 12, n - 9)];
        for (let k = 0; k < count; k++) {
          const near = count > 1 ? k / (count - 1) : 0.5;
          const foot = Math.round(wBase + 7 + near * 12 + rng.range(-1, 1));
          const span = Math.max(8, open[1] - open[0]);
          const lo = open[0] + (count > 1 ? (k % 2) * 0.25 : 0) * span, hi = lo + (count > 1 ? 0.72 : 1) * span;
          const a0 = cl(lo + rng.range(0, 0.15) * span, 7, n - 7), b0 = cl(hi - rng.range(0, 0.15) * span, 7, n - 7);
          const l = { id: k + 1, foot, A: a0, B: b0, Pc: rng.range(6.8, 9.6), off: rng.range(0, 20), st: rng.range(1.8, 3.2), hops: rng.int(3, 5), hd: rng.range(0.4, 0.52), sc: 0.96 + near * 0.2, leap: -99, lureX: 0, lureMix: 0 };
          if (g.home && !leg) l.off = k ? 2.4 : l.st + l.hd * 1.5 - 3 + l.Pc;
          list.push(l);
        }
        return list;
      };

      const lambAt = (l, t) => {
        const v = (t + l.off) / l.Pc, j = Math.floor(v), us = (v - j) * l.Pc;
        const from = j & 1 ? l.B : l.A, to = j & 1 ? l.A : l.B, dir = to > from ? 1 : -1, run = l.hops * l.hd;
        const s = { x: from, dir, lift: 0, head: 'up', legs: [0.05, -0.05, -0.05, 0.08], legK: 1, pitch: 0, tail: Math.sin(t * 9 + l.id) * 0.5, ear: 0 };
        if (us < l.st) { s.head = us > l.st * 0.45 ? 'graze' : 'up'; s.ear = hash(Math.floor(t * 1.5), l.id) < 0.15 ? 0.4 : 0; }
        else if (us < l.st + run) {
          const h = Math.floor((us - l.st) / l.hd), hu = (us - l.st) / l.hd - h, kind = hash(h, j, l.id);
          s.x = from + (to - from) * ((h + hu) / l.hops);
          s.lift = (3.2 + 3.2 * hash(h, j, l.id + 7)) * 4 * hu * (1 - hu);
          if (hu < 0.14 || hu > 0.86) { s.legK = 0.72; s.legs = [0.35, 0.25, -0.35, -0.25]; }
          else if (kind < 0.32) { s.pitch = -0.3 * Math.sin(hu * Math.PI); s.legs = [0.3, 0.2, -1.0, -0.8]; }
          else { s.legs = [0.28, 0.18, -0.28, -0.18]; if (kind > 0.8 && hu > 0.35 && hu < 0.65) s.dir = -dir; }
          s.tail = 1; s.ear = 0.5;
        } else { s.x = to; s.head = 'graze'; }
        // Pull toward held pointer lure if active
        if (l.lureMix > 0.02) {
          const dx = l.lureX - s.x;
          s.x = s.x + dx * l.lureMix;
          if (Math.abs(dx) > 1.2) {
            s.dir = dx > 0 ? 1 : -1;
            const hop = Math.abs(Math.sin(t * 8 + l.id * 1.7));
            s.lift += hop * 3.8 * l.lureMix;
            s.legs = [0.32 * hop, 0.18 * hop, -0.32 * hop, -0.18 * hop];
          }
          s.head = 'up'; s.tail = Math.sin(t * 18 + l.id) * 1.1; s.ear = 0.5;
        }
        const lu = t - l.leap;
        if (lu >= 0 && lu < 0.95) {
          const q = lu / 0.95; s.lift += 11 * 4 * q * (1 - q);
          if (q < 0.1 || q > 0.92) { s.legK = 0.72; s.legs = [0.35, 0.25, -0.35, -0.25]; }
          else { s.legs = [0.14, 0.06, -0.14, -0.06]; s.legK = 1.06; s.head = 'up'; s.tail = 1.1; s.ear = 0.6; if (q > 0.38 && q < 0.62) s.dir = -s.dir; }
        }
        return s;
      };

      // ================= LEGENDARY EDITIONS (LAMBS) =================
      if (leg) {
        const LR = leg.R;
        const lSeed = LR.int(1, 9999);
        const lEweDir = LR.sign(), lEweX = lEweDir > 0 ? LR.range(14, 19) : LR.range(31, 36), lEweFoot = LR.int(42, 45);
        const lCount = LR.int(2, 3);
        const lambs = buildFlock(LR, 23, lEweX, lEweDir, lEweFoot, lCount);
        const nurse = { id: 9, foot: lEweFoot + 1, x: lEweX - lEweDir * 6.5, dir: lEweDir, leap: -99 };
        const sparks = [];
        let clickSeq = 0;

        const handleInput = (t, sparkCol, sparkCol2) => {
          for (const tp of g.input.taps()) {
            const tx = tp.x * n, ty = tp.y * n;
            let best = null, bd = 1e9, second = null, bd2 = 1e9;
            for (const l of lambs) {
              const s = lambAt(l, t), dd = Math.hypot(s.x - tx, l.foot - 5 - ty);
              if (dd < bd) { second = best; bd2 = bd; best = l; bd = dd; }
              else if (dd < bd2) { second = l; bd2 = dd; }
            }
            if (best && t - best.leap > 0.5) best.leap = t;
            if (second && t - second.leap > 0.6) second.leap = t + 0.14;
            if (Math.hypot(nurse.x - tx, nurse.foot - 4 - ty) < 12) nurse.leap = t;
            for (let k = 0; k < 10; k++) {
              const ang = (k / 10) * TAU + hash(clickSeq, k, lSeed);
              const spd = 4 + hash(k, clickSeq, lSeed + 3) * 8;
              sparks.push({ x: tx, y: ty, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 4, born: t, life: 0.9 + hash(k, 2, clickSeq) * 0.5, c: (k & 1) ? sparkCol : sparkCol2 });
            }
            clickSeq++;
          }
          const dragging = g.input.down && g.input.inside;
          const px = g.input.x * n, py = g.input.y * n;
          for (const l of lambs) {
            if (dragging) { l.lureX = cl(px, 8, n - 8); l.lureMix = Math.min(0.75, l.lureMix + 0.14); }
            else l.lureMix = Math.max(0, l.lureMix - 0.08);
          }
          if (dragging && (Math.floor(t * 12) & 1) === 0) {
            sparks.push({ x: px + (hash(clickSeq++, 1, lSeed) - 0.5) * 3, y: py + (hash(clickSeq, 2, lSeed) - 0.5) * 3, vx: (hash(clickSeq, 3, lSeed) - 0.5) * 4, vy: -3 - hash(clickSeq, 4, lSeed) * 4, born: t, life: 0.7, c: sparkCol });
          }
          while (sparks.length > 48) sparks.shift();
          return { dragging, px, py };
        };

        // --- LEG 0: Cloud Meadow ---
        if (leg.id === 0) {
          const skyK = wpick(LR, [['Rose Dawn', 1], ['Azure Noon', 1], ['Violet Dusk', 1]]);
          const horK = wpick(LR, [['Sunbeams', 1], ['Crescent', 1], ['Rainbow Arch', 1]]);
          const flK = wpick(LR, [['Pearlescent', 1], ['Gold-Rimmed', 1], ['Peach Cloud', 1]]);
          T(g, 'Sky', skyK); T(g, 'Horizon', horK); T(g, 'Fleece', flK);
          const SK = {
            'Rose Dawn':   { sky: '#364488 #64589c #9e6ea4 #d890a4 #f8c6a8', cl: ['#6c5c8e', '#9c86b0', '#d8bcc8', '#f6e4e6'], key: '#ffe6b8', amb: '#5c4e8a', ink: '#342650', sun: -1 },
            'Azure Noon':  { sky: '#2458a8 #3876c4 #5898dc #86bcea #bce0f6', cl: ['#5882b6', '#86aed8', '#bdd8f0', '#e8f2fc'], key: '#fff6d0', amb: '#3c66a8', ink: '#1e3460', sun: -1 },
            'Violet Dusk': { sky: '#221c50 #3c2c72 #684492 #a066aa #da98b6', cl: ['#463470', '#705898', '#ae90be', '#e4c8e2'], key: '#ffd2a4', amb: '#3a2a68', ink: '#221642', sun: 1 },
          }[skyK];
          const skyCols = ramp(SK.sky), clR = SK.cl.map(hx), ink = hx(SK.ink);
          const wool = flK === 'Pearlescent' ? ramp('#7c8ab8 #b2bee0 #e4eaf8 #ffffff') : flK === 'Gold-Rimmed' ? ramp('#9e8468 #d2b488 #f6dc9e #fff8d4') : ramp('#b27c8c #deabb6 #f8d4dc #fff4f2');
          const face = flK === 'Gold-Rimmed' ? ramp('#8c644c #b88864 #dfb288') : ramp('#9a7886 #c29ca8 #e4c4ce');
          const legc = [face[0], face[1]], hoof = hx('#685068'), eye = ink, wingC = hx('#fff6c8');
          const LV = [SK.sun * 0.55, -0.68, 0.48];
          const base = { LV, wool, face, legc, hoof, eye, wing: wingC };
          const bg = new Uint32Array(n * n), g0 = { n, d: bg };
          K.bands(g0, 0, n, skyCols);
          if (horK === 'Sunbeams') {
            const sx = SK.sun < 0 ? 6 : n - 7;
            for (let y = 0; y < 34; y++) for (let x = 0; x < n; x++) {
              const ang = Math.atan2(y + 4, x - sx);
              if (Math.sin(ang * 9 + lSeed) > 0.62) bg[y * n + x] = mix(bg[y * n + x], hx(SK.key), 0.22);
            }
          } else if (horK === 'Crescent') {
            drawMoon(g0, SK.sun < 0 ? 11 : n - 12, 10, 5.2, hx('#fff6d8'), skyCols[0], true);
            for (let k = 0; k < 14; k++) { const sx = Math.floor(hash(k, 1, lSeed) * n), sy = Math.floor(hash(k, 2, lSeed) * 20); bg[sy * n + sx] = hx('#fff4d8'); }
          } else {
            drawRainbow(g0, n * 0.5, 34, 29, 30, 0.52);
          }
          // Sculpted fluffy cloud pasture (multi-layered cumulus banks replacing wall + grass!)
          const puffs = [];
          for (let x = -4; x <= n + 4; x += 6) puffs.push([x + hash(x, 1, lSeed) * 3, 25 + hash(x, 2, lSeed) * 3, 5.5 + hash(x, 3, lSeed) * 2.5]);
          for (const [cx, cy, r] of puffs) K.ell(g0, cx, cy, r, r * 0.72, (x, y, nx, ny) => (ny < -0.25 ? clR[3] : ny < 0.25 ? clR[2] : clR[1]));
          for (let y = 26; y < n; y++) for (let x = 0; x < n; x++) {
            const wave = Math.sin(x * 0.22 + lSeed) * 1.6 + Math.sin(x * 0.09) * 1.4;
            const v = (y - 26 + wave) / (n - 26);
            bg[y * n + x] = v < 0.18 ? clR[3] : v < 0.55 ? clR[2] : v < 0.82 ? clR[1] : clR[0];
          }
          // Foreground sculpted cloud puffs along bottom
          for (let x = 0; x <= n; x += 9) K.ell(g0, x + 2, n - 2, 6, 3.6, (xx, yy, nx, ny) => (ny < -0.2 ? clR[2] : clR[0]));
          const motes = Array.from({ length: 14 }, () => ({ x: LR.range(0, n), y: LR.range(0, n), vy: LR.range(1.2, 2.6), ph: LR.range(0, TAU) }));
          const driftClouds = [0, 1, 2].map(() => ({ x: LR.range(0, n + 20), y: LR.range(5, 17), w: LR.range(6, 10), v: LR.range(0.35, 0.7) }));
          return (t) => {
            const { dragging, px, py } = handleInput(t, hx('#fff8d0'), clR[3]);
            d.set(bg);
            for (const c of driftClouds) { const sp = n + 24, cx = ((c.x + c.v * t) % sp + sp) % sp - 12; cloud(g, cx, c.y, c.w, clR[1], clR[3], 24); }
            const items = lambs.map(l => [l.foot, l]); items.push([lEweFoot, null], [nurse.foot, nurse]); items.sort((a, b) => a[0] - b[0]);
            for (const [foot, l] of items) {
              if (!l) {
                const ex = lEweX, ey = lEweFoot - EWE.leg - EWE.ry * 0.5 - 0.5;
                for (let xx = Math.round(ex - 7); xx <= Math.round(ex + 7); xx++) if (xx >= 0 && xx < n) d[lEweFoot * n + xx] = mix(d[lEweFoot * n + xx], clR[0], 0.5);
                sheep(L, EWE, Object.assign({}, base, { id: 5, x: ex, y: ey, dir: lEweDir, head: Math.sin(t * 0.9) > 0.3 ? 'up' : 'graze', legs: [0.05, -0.03, -0.05, 0.04], tail: 0.3 }));
                commitBox(g, L, ink, ex - 16, ey - 14, ex + 16, lEweFoot + 2);
              } else if (l === nurse) {
                const lu = t - nurse.leap, q = lu / 0.95, lift = lu >= 0 && lu < 0.95 ? 11 * 4 * q * (1 - q) : 0;
                const y = l.foot - LS.leg - LS.ry * 0.5 - lift;
                sheep(L, LS, Object.assign({}, base, { id: 9, x: l.x, y, dir: l.dir, pitch: lift ? 0 : 0.25, head: lift ? 'up' : 'nurse', legs: [0.22, 0.12, -0.2, -0.1], tail: (Math.floor(t * 12) & 1) ? 1.2 : -0.5 }));
                commitBox(g, L, ink, l.x - 10, y - 10, l.x + 10, l.foot + 2);
              } else {
                const s = lambAt(l, t), S = { rx: LS.rx * l.sc, ry: LS.ry * l.sc, leg: LS.leg * l.sc, lw: 1, hr: LS.hr * l.sc, hry: LS.hry * l.sc, bump: LS.bump * l.sc };
                const y = l.foot - S.leg * s.legK - S.ry * 0.5 - s.lift;
                for (let xx = Math.round(s.x - 4); xx <= Math.round(s.x + 4); xx++) if (xx >= 0 && xx < n) d[l.foot * n + xx] = mix(d[l.foot * n + xx], clR[0], 0.45);
                if (s.lift > 1.5 && s.lift < 5) { put(g, Math.round(s.x - 2), l.foot - 1, clR[3]); put(g, Math.round(s.x + 2), l.foot - 1, clR[3]); }
                sheep(L, S, Object.assign({}, base, { id: l.id, x: s.x, y, dir: s.dir, head: s.head, legs: s.legs, legK: s.legK, pitch: s.pitch, tail: s.tail, ear: s.ear }));
                commitBox(g, L, ink, s.x - 10, y - 11, s.x + 10, y + 10);
              }
            }
            for (const m of motes) { const mx = Math.round(m.x + Math.sin(t * 1.4 + m.ph) * 2), my = Math.round(((m.y - m.vy * t) % n + n) % n); put(g, mx, my, (Math.floor(t * 4 + m.ph) & 1) ? wingC : clR[3]); }
            for (const sp of sparks) { const age = t - sp.born; if (age < 0 || age > sp.life) continue; put(g, Math.round(sp.x + sp.vx * age), Math.round(sp.y + sp.vy * age + 5 * age * age), sp.c); }
            if (dragging) { const rx = Math.round(px), ry = Math.round(py); put(g, rx, ry, wingC); put(g, rx - 1, ry, clR[3]); put(g, rx + 1, ry, clR[3]); put(g, rx, ry - 1, clR[3]); put(g, rx, ry + 1, clR[3]); }
          };
        }

        // --- LEG 1: Bismuth Fleece (Metal · Iridescent Bismuth Alloy) ---
        if (leg.id === 1) {
          const oxK = wpick(LR, [['Prism Cyan', 1], ['Solar Magenta', 1], ['Ultraviolet Gold', 1]]);
          const formK = wpick(LR, [['Hopper Towers', 1], ['Crystal Arch', 1], ['Stepped Vault', 1]]);
          const shK = wpick(LR, [['Chrome Sweep', 1], ['Prism Shards', 1], ['Liquid Mirror', 1]]);
          T(g, 'Oxide', oxK); T(g, 'Formation', formK); T(g, 'Sheen', shK);
          const OX = {
            'Prism Cyan':       { voidR: '#0a0e1a #111728 #1a223a', alloy: '#222a40 #384460 #5e7294', ox: '#162844 #24d8e8 #8a56f8 #f04aa4 #ffe064 #f4fcff', spark1: '#4cf0ff', spark2: '#ff66c4' },
            'Solar Magenta':    { voidR: '#120a1a #1c1028 #2a183a', alloy: '#2c223c #48385c #76608c', ox: '#2a1638 #ec3c92 #ff9634 #48e4f0 #ffe878 #fff6fa', spark1: '#ffaa44', spark2: '#f44ea8' },
            'Ultraviolet Gold': { voidR: '#0c0b1e #151430 #212046', alloy: '#262848 #404670 #6a74a4', ox: '#1a1842 #7848f4 #e6cc34 #f0529e #4ee2e8 #fcf8ec', spark1: '#ffe662', spark2: '#a870ff' },
          }[oxK];
          const voidR = ramp(OX.voidR), alloyR = ramp(OX.alloy), oxR = ramp(OX.ox);
          const wool = [alloyR[0], oxR[1], oxR[4], oxR[5]];
          const face = [alloyR[0], alloyR[1], alloyR[2]];
          const legc = [voidR[2], alloyR[1]], hoof = oxR[5], eye = oxR[5], ink = voidR[0];
          const base = { LV: [-0.52, -0.68, 0.52], wool, face, legc, hoof, eye, bismuth: oxR };
          const bg = new Uint32Array(n * n), g0 = { n, d: bg };
          const glintPts = [];
          // Deep anodized gunmetal-indigo cavity backdrop
          for (let y = 0; y < n; y++) {
            const c = y < 10 ? voidR[0] : y < 20 ? voidR[1] : voidR[2];
            for (let x = 0; x < n; x++) bg[y * n + x] = c;
          }
          // Stepped hopper-crystal bismuth rectangle builder (concentric recessed terraces with vivid oxide bevels)
          const hopper = (x0, y0, w, h, ph) => {
            let l = x0, t2 = y0, r = x0 + w - 1, b = y0 + h - 1, st = 0;
            while (l <= r && t2 <= b && st < 5) {
              const litC = oxR[1 + ((st + ph) % 4)];
              const shC = st === 0 ? voidR[0] : (st & 1) ? alloyR[0] : voidR[1];
              const fillC = (st & 1) ? voidR[1] : alloyR[0];
              for (let y = t2; y <= b; y++) for (let x = l; x <= r; x++) {
                if (x < 0 || x >= n || y < 0 || y >= n) continue;
                if (y === t2 || x === l) bg[y * n + x] = (x === l && y === t2) ? oxR[5] : litC;
                else if (y === b || x === r) bg[y * n + x] = shC;
                else bg[y * n + x] = fillC;
              }
              if (l >= 1 && l < n - 1 && t2 >= 1 && t2 < n - 1 && st < 2) glintPts.push([l, t2, litC]);
              l += 2; t2 += 2; r -= 2; b -= 2; st++;
            }
          };
          if (formK === 'Hopper Towers') {
            const towers = [[1, 8, 11, 20, 0], [10, 4, 12, 24, 2], [20, 10, 10, 18, 1], [28, 5, 13, 23, 3], [39, 9, 10, 19, 1]];
            for (const [tx, ty, tw, th, ph] of towers) hopper(tx, ty, tw, th, ph + (lSeed & 3));
            // Smaller offset terraced bismuth cubes along base
            hopper(4, 18, 9, 9, 2); hopper(22, 16, 11, 11, 0); hopper(36, 17, 10, 10, 3);
          } else if (formK === 'Crystal Arch') {
            // Left and right stepped bismuth pillars + overhead vaulted hopper lintel
            hopper(0, 2, 13, 25, 0); hopper(n - 13, 2, 13, 25, 2);
            hopper(9, 1, 14, 10, 1); hopper(27, 1, 14, 10, 3);
            hopper(16, 0, 18, 8, 2);
            // Subtle radiant metallic horizon glow inside arch cavity
            for (let y = 8; y < 26; y++) for (let x = 13; x < n - 13; x++) {
              const v = (y - 8) / 18;
              bg[y * n + x] = mix(voidR[1], oxR[1 + ((lSeed) & 1)], v * 0.28);
            }
          } else {
            // Stepped Vault: dramatic terraced asymmetric bismuth crystal amphitheater + nested hopper slabs
            hopper(0, 2, 19, 23, 0 + (lSeed & 3));
            hopper(n - 19, 2, 19, 23, 2 + (lSeed & 3));
            hopper(13, 6, 24, 19, 1 + (lSeed & 3));
            hopper(lEweDir > 0 ? n - 14 : 3, 9, 11, 14, 3);
            hopper(lEweDir > 0 ? 7 : n - 18, 12, 11, 12, 0);
          }
          // Stepped metallic bismuth pasture terraces (y = 24..49)
          const stepsY = [24, 30, 37, 44];
          for (let y = 24; y < n; y++) {
            let stIdx = 0;
            for (let s = 0; s < stepsY.length; s++) if (y >= stepsY[s]) stIdx = s;
            const rimY = stepsY[stIdx];
            for (let x = 0; x < n; x++) {
              const jog = ((x + lSeed) >> 3) & 1 ? 1 : 0;
              const ey = rimY + jog;
              if (y === ey) bg[y * n + x] = oxR[1 + ((stIdx + (x >> 3)) % 4)];
              else if (y === ey + 1) bg[y * n + x] = voidR[0];
              else {
                const band = ((x >> 3) + stIdx) & 1;
                bg[y * n + x] = y === ey + 2 ? alloyR[1] : band ? alloyR[0] : voidR[2];
              }
            }
          }
          // Sculpted bismuth crystal spire replacing the meadow tree + floor crystal sprouts
          const spX = lEweDir > 0 ? n - 9 : 2;
          hopper(spX, 14, 7, 13, 3);
          for (let k = 0; k < 7; k++) {
            const cx = 3 + Math.floor(hash(k, 4, lSeed) * (n - 6)), cy = 27 + Math.floor(hash(k, 5, lSeed) * 18);
            const cc = oxR[1 + (k % 4)];
            put(g0, cx, cy, cc); put(g0, cx, cy - 1, oxR[5]); put(g0, cx + 1, cy, alloyR[0]);
          }
          const shards = Array.from({ length: 7 }, (_, k) => ({
            x: LR.range(4, n - 4), y: LR.range(3, 21), vx: LR.range(-0.6, 0.6), ph: k * 1.15, ci: 1 + (k % 4),
          }));
          const sp1 = hx(OX.spark1), sp2 = hx(OX.spark2);
          return (t) => {
            const { dragging, px, py } = handleInput(t, sp1, sp2);
            d.set(bg);
            // Animated metallic sheen per shK
            if (shK === 'Chrome Sweep') {
              const sw = Math.floor((t * 18) % (n * 2));
              for (let y = 1; y < n - 1; y++) {
                const x = sw - y;
                if (x >= 1 && x < n - 1) {
                  const cur = d[y * n + x];
                  if (cur === oxR[1] || cur === oxR[2] || cur === oxR[3] || cur === oxR[4]) d[y * n + x] = oxR[5];
                  else if (cur === alloyR[1]) d[y * n + x] = oxR[1];
                }
              }
            } else if (shK === 'Prism Shards') {
              for (const sh of shards) {
                const sx = Math.round(((sh.x + sh.vx * t) % n + n) % n);
                const sy = Math.round(sh.y + Math.sin(t * 2.1 + sh.ph) * 1.8);
                const col = oxR[1 + ((sh.ci + Math.floor(t * 2 + sh.ph)) % 4)];
                put(g, sx, sy, oxR[5]); put(g, sx - 1, sy, col); put(g, sx + 1, sy, col);
                put(g, sx, sy - 1, col); put(g, sx, sy + 1, alloyR[1]);
              }
            }
            // Crisp corner crystal glints
            for (let k = 0; k < glintPts.length; k++) {
              const [gx, gy, gc] = glintPts[k];
              if (Math.sin(t * 3.8 + k * 1.3) > 0.55) {
                put(g, gx, gy, oxR[5]); put(g, gx - 1, gy, gc); put(g, gx + 1, gy, gc); put(g, gx, gy - 1, gc);
              }
            }
            // Render flock + mirrored metallic floor reflections
            const items = lambs.map(l => [l.foot, l]); items.push([lEweFoot, null], [nurse.foot, nurse]); items.sort((a, b) => a[0] - b[0]);
            const mirrorStrip = (cx0, fy0, hw, lift) => {
              const cRef = shK === 'Liquid Mirror' ? oxR[1 + (Math.floor(cx0 * 0.25 + t * 2) & 3)] : alloyR[1];
              const mixA = shK === 'Liquid Mirror' ? 0.55 : 0.3;
              for (let xx = Math.round(cx0 - hw); xx <= Math.round(cx0 + hw); xx++) {
                if (xx < 0 || xx >= n) continue;
                if (fy0 < n) d[fy0 * n + xx] = mix(d[fy0 * n + xx], voidR[0], 0.55);
                if (fy0 + 1 < n && lift < 5) d[(fy0 + 1) * n + xx] = mix(d[(fy0 + 1) * n + xx], cRef, mixA);
                if (shK === 'Liquid Mirror' && fy0 + 2 < n && lift < 3 && ((xx + Math.floor(t * 6)) & 1)) d[(fy0 + 2) * n + xx] = mix(d[(fy0 + 2) * n + xx], oxR[5], 0.35);
              }
            };
            for (const [foot, l] of items) {
              if (!l) {
                const ex = lEweX, ey = lEweFoot - EWE.leg - EWE.ry * 0.5 - 0.5;
                mirrorStrip(ex, lEweFoot, 7, 0);
                sheep(L, EWE, Object.assign({}, base, { id: 5, x: ex, y: ey, dir: lEweDir, head: Math.sin(t * 0.8) > 0.2 ? 'up' : 'graze', legs: [0.05, -0.03, -0.05, 0.04], tail: 0.2 }));
                commitBox(g, L, ink, ex - 16, ey - 13, ex + 16, lEweFoot + 2);
              } else if (l === nurse) {
                const lu = t - nurse.leap, q = lu / 0.95, lift = lu >= 0 && lu < 0.95 ? 10 * 4 * q * (1 - q) : 0;
                const y = l.foot - LS.leg - LS.ry * 0.5 - lift;
                mirrorStrip(l.x, l.foot, 4, lift);
                sheep(L, LS, Object.assign({}, base, { id: 9, x: l.x, y, dir: l.dir, pitch: lift ? 0 : 0.25, head: lift ? 'up' : 'nurse', legs: [0.22, 0.12, -0.2, -0.1], tail: (Math.floor(t * 12) & 1) ? 1.1 : -0.5 }));
                commitBox(g, L, ink, l.x - 10, y - 9, l.x + 10, l.foot + 2);
              } else {
                const s = lambAt(l, t), S = { rx: LS.rx * l.sc, ry: LS.ry * l.sc, leg: LS.leg * l.sc, lw: 1, hr: LS.hr * l.sc, hry: LS.hry * l.sc, bump: LS.bump * l.sc };
                const y = l.foot - S.leg * s.legK - S.ry * 0.5 - s.lift;
                mirrorStrip(s.x, l.foot, 4, s.lift);
                if (s.lift > 1.5 && s.lift < 5) { put(g, Math.round(s.x - 2), l.foot - 1, oxR[5]); put(g, Math.round(s.x + 2), l.foot - 1, oxR[2]); }
                sheep(L, S, Object.assign({}, base, { id: l.id, x: s.x, y, dir: s.dir, head: s.head, legs: s.legs, legK: s.legK, pitch: s.pitch, tail: s.tail, ear: s.ear }));
                commitBox(g, L, ink, s.x - 10, y - 9, s.x + 10, y + 9);
              }
            }
            for (const sp of sparks) { const age = t - sp.born; if (age < 0 || age > sp.life) continue; put(g, Math.round(sp.x + sp.vx * age), Math.round(sp.y + sp.vy * age + 4 * age * age), sp.c); }
            if (dragging) {
              const rx = Math.round(px), ry = Math.round(py), rc = oxR[1 + (Math.floor(t * 8) & 3)];
              put(g, rx, ry, oxR[5]); put(g, rx - 1, ry, rc); put(g, rx + 1, ry, rc); put(g, rx, ry - 1, rc); put(g, rx, ry + 1, rc);
            }
          };
        }

        // --- LEG 2: Starlight Flock ---
        {
          const aurK = wpick(LR, [['Cerulean Veil', 1], ['Violet Ribbon', 1], ['Amber Crown', 1]]);
          const moonK = wpick(LR, [['Full Moon', 1], ['Crescent', 1], ['Eclipse Ring', 1]]);
          const starK = wpick(LR, [['Silver Nodes', 1], ['Gold Filigree', 1], ['Comet Rain', 1]]);
          T(g, 'Aurora', aurK); T(g, 'Moon', moonK); T(g, 'Stars', starK);
          const AUR = {
            'Cerulean Veil': ramp('#1c4668 #2e7898 #54b2c8 #96e2e8'),
            'Violet Ribbon': ramp('#361e64 #62389c #9862d0 #d4a6f4'),
            'Amber Crown':   ramp('#562a24 #964c30 #d68642 #fae68c'),
          }[aurK];
          const skyCols = ramp('#080d20 #0e1634 #16224a #203060 #2c4076');
          const hillCols = ramp('#0c1228 #141e3c #1e2c52');
          const stLine = starK === 'Gold Filigree' ? hx('#c89c44') : starK === 'Comet Rain' ? hx('#52b4c8') : hx('#6c94d4');
          const stNode = starK === 'Gold Filigree' ? hx('#fff0a8') : starK === 'Comet Rain' ? hx('#b8f6ff') : hx('#e8f4ff');
          const wool = starK === 'Gold Filigree' ? ramp('#1c1a34 #2e2a50 #4c4270 #8878a8') : starK === 'Comet Rain' ? ramp('#0e2038 #183858 #2a5c84 #5ea4cc') : ramp('#121c3e #1c2c5a #2c447e #6088c8');
          const face = ramp('#182448 #2a3e72 #4a6aa4'), legc = [face[0], face[1]], hoof = stNode, eye = stNode, ink = stNode;
          const base = { LV: [-0.5, -0.65, 0.55], wool, face, legc, hoof, eye, constell: [stLine, stNode] };
          const bg = new Uint32Array(n * n), g0 = { n, d: bg };
          K.bands(g0, 0, 30, skyCols);
          // Brass/celestial astrolabe arc in the sky
          const acx = n * 0.5, acy = 26;
          for (let a = Math.PI * 1.08; a < Math.PI * 1.92; a += 0.04) {
            put(g0, Math.round(acx + Math.cos(a) * 20), Math.round(acy + Math.sin(a) * 18), mix(stLine, skyCols[2], 0.45));
            if (Math.floor(a * 12) % 3 === 0) put(g0, Math.round(acx + Math.cos(a) * 15), Math.round(acy + Math.sin(a) * 13), mix(stLine, skyCols[2], 0.55));
          }
          // Moon / Eclipse
          const mx = lEweDir > 0 ? n - 10 : 10, my = 9;
          if (moonK === 'Eclipse Ring') {
            drawMoon(g0, mx, my, 5.2, stNode, skyCols[0], false);
            K.ell(g0, mx, my, 3.8, 3.8, () => skyCols[0]);
          } else {
            drawMoon(g0, mx, my, 4.8, hx('#f4f2dc'), skyCols[0], moonK === 'Crescent');
          }
          // Dark astral hill & meadow with glowing star-daisies
          for (let x = 0; x < n; x++) {
            const hy = Math.round(23 + Math.sin(x * 0.11 + lSeed) * 2.2);
            for (let y = hy; y < n; y++) {
              const v = (y - hy) / (n - hy);
              bg[y * n + x] = y === hy ? stLine : hillCols[v < 0.35 ? 2 : v < 0.72 ? 1 : 0];
            }
          }
          for (let k = 0; k < 12; k++) {
            const dx = Math.floor(hash(k, 7, lSeed) * (n - 4)) + 2, dy = 27 + Math.floor(hash(k, 8, lSeed) * (n - 30));
            bg[dy * n + dx] = stNode;
            if (dx > 0) bg[dy * n + dx - 1] = stLine;
            if (dx < n - 1) bg[dy * n + dx + 1] = stLine;
          }
          const stars = Array.from({ length: 24 }, (_, k) => ({ x: Math.floor(hash(k, 11, lSeed) * n), y: Math.floor(hash(k, 12, lSeed) * 22), ph: hash(k, 13, lSeed) * TAU }));
          return (t) => {
            const { dragging, px, py } = handleInput(t, stNode, AUR[3]);
            d.set(bg);
            // Animated aurora ribbon in sky
            for (let x = 0; x < n; x++) {
              const ay = Math.round(10 + Math.sin(x * 0.14 + t * 0.9 + lSeed) * 3.2 + Math.cos(x * 0.07 - t * 0.5) * 2);
              const h = 4 + Math.round(Math.sin(x * 0.2 - t * 1.1) * 1.5);
              for (let k = 0; k < h; k++) {
                const yy = ay - k;
                if (yy >= 0 && yy < 22) d[yy * n + x] = mix(d[yy * n + x], AUR[cl(3 - k, 0, 3)], 0.55);
              }
            }
            for (const st of stars) if (Math.sin(t * 3 + st.ph) > -0.2) put(g, st.x, st.y, Math.sin(t * 3 + st.ph) > 0.6 ? stNode : stLine);
            if (starK === 'Comet Rain') {
              const ct = (t * 0.7) % 2.4;
              if (ct < 1.2) { const cx = Math.round(4 + ct * 34), cy = Math.round(3 + ct * 12); put(g, cx, cy, stNode); put(g, cx - 1, cy - 1, AUR[3]); put(g, cx - 2, cy - 1, stLine); put(g, cx - 3, cy - 2, stLine); }
            }
            const items = lambs.map(l => [l.foot, l]); items.push([lEweFoot, null], [nurse.foot, nurse]); items.sort((a, b) => a[0] - b[0]);
            for (const [foot, l] of items) {
              if (!l) {
                const ex = lEweX, ey = lEweFoot - EWE.leg - EWE.ry * 0.5 - 0.5;
                sheep(L, EWE, Object.assign({}, base, { id: 5, x: ex, y: ey, dir: lEweDir, head: Math.sin(t * 0.8) > 0.2 ? 'up' : 'graze', legs: [0.05, -0.03, -0.05, 0.04], tail: 0.2 }));
                commitBox(g, L, ink, ex - 16, ey - 13, ex + 16, lEweFoot + 2);
              } else if (l === nurse) {
                const lu = t - nurse.leap, q = lu / 0.95, lift = lu >= 0 && lu < 0.95 ? 11 * 4 * q * (1 - q) : 0;
                const y = l.foot - LS.leg - LS.ry * 0.5 - lift;
                sheep(L, LS, Object.assign({}, base, { id: 9, x: l.x, y, dir: l.dir, pitch: lift ? 0 : 0.25, head: lift ? 'up' : 'nurse', legs: [0.22, 0.12, -0.2, -0.1], tail: (Math.floor(t * 12) & 1) ? 1.1 : -0.5 }));
                commitBox(g, L, ink, l.x - 10, y - 9, l.x + 10, l.foot + 2);
              } else {
                const s = lambAt(l, t), S = { rx: LS.rx * l.sc, ry: LS.ry * l.sc, leg: LS.leg * l.sc, lw: 1, hr: LS.hr * l.sc, hry: LS.hry * l.sc, bump: LS.bump * l.sc };
                const y = l.foot - S.leg * s.legK - S.ry * 0.5 - s.lift;
                sheep(L, S, Object.assign({}, base, { id: l.id, x: s.x, y, dir: s.dir, head: s.head, legs: s.legs, legK: s.legK, pitch: s.pitch, tail: s.tail, ear: s.ear }));
                commitBox(g, L, ink, s.x - 10, y - 9, s.x + 10, y + 9);
              }
            }
            for (const sp of sparks) { const age = t - sp.born; if (age < 0 || age > sp.life) continue; put(g, Math.round(sp.x + sp.vx * age), Math.round(sp.y + sp.vy * age + 3 * age * age), sp.c); }
            if (dragging) { const rx = Math.round(px), ry = Math.round(py); put(g, rx, ry, stNode); put(g, rx - 1, ry, AUR[3]); put(g, rx + 1, ry, AUR[3]); put(g, rx, ry - 1, AUR[3]); put(g, rx, ry + 1, AUR[3]); }
          };
        }
      }

      // ================= STANDARD EDITION (LAMBS) =================
      const rf = rareOf(g, 'Lambs', 'Daisy Garland', 'Sheepdog Pup');
      T(g, 'Light', lightK); T(g, 'Border', borderK); T(g, 'Flock', flockK); T(g, 'Blossom', blK); T(g, 'Meadow', meadowK); T(g, 'Rare Find', rf.label);
      const C = LAMB_LIGHT[lightK], Lt = { key: hx(C.key), amb: hx(C.amb), sh: C.sh, lt: C.lt }, sun = C.sun;
      const skyCols = ramp(C.sky), cloudSh = hx(C.cloud[0]), cloudLit = hx(C.cloud[1]);
      const grass = under(ramp('#22381c #2e4e22 #3e6828 #54842e #709e3a #94ba54'), Lt);
      const stone = under(ramp('#363842 #585650 #7c7666 #9a927e #bab09a'), Lt);
      const wood = under(ramp('#36241c #583c2a #7a563a #9e7450'), Lt);
      const bark = under(ramp('#2a2024 #44343a #5e4a4a'), Lt);
      const bloss = under(ramp(BLOSSOM[blK]), Lt), leaf = under(ramp('#2e5a26 #4e7e30 #76a242'), Lt);
      const wool = under(ramp('#a49c96 #cec6b8 #ece4d2 #fffaee'), Lt);
      const darkWool = under(ramp('#2c2830 #463e46 #665c62 #8e8284'), Lt);
      const spotR = under(ramp('#5c3e30 #885c42 #b2805c'), Lt);
      const whiteFace = under(ramp('#a07468 #be9284 #d8b2a0'), Lt);
      const blackFace = under(ramp('#36282a #4a3838 #6a5452'), Lt);
      const face = flockK === 'Blackface' ? blackFace : whiteFace;
      const legc = flockK === 'Blackface' ? [hx('#261c20'), face[1]] : [face[0], face[1]];
      const ink = C.night ? hx('#12182c') : hx('#242e1c'), hoof = hx('#2e2424'), eye = flockK === 'Blackface' ? hx('#8a7470') : hx('#281c22');
      const daisy = [hx('#c4c6c0'), hx('#f4f2e6'), hx('#f0c030')], poppy = [hx('#a0242a'), hx('#e04438'), hx('#2e1c1e')];

      // Precompute sky & static background
      const skyBg = new Uint32Array(n * n);
      K.bands({ n, d: skyBg }, 0, W + 3, skyCols);
      if (C.rainbow) drawRainbow({ n, d: skyBg }, n * 0.52, W + 8, 25, W + 2, 0.45);
      if (C.night) {
        drawMoon({ n, d: skyBg }, treeSide > 0 ? 10 : n - 11, 6, 3.6, hx('#eef4ff'), skyCols[0], true);
        for (let k = 0; k < 14; k++) { const sx = Math.floor(hash(k, 4, seed) * n), sy = Math.floor(hash(k, 5, seed) * Math.max(4, W - 3)); skyBg[sy * n + sx] = hx('#d6e6ff'); }
      }
      const bg = new Uint32Array(n * n), mask = new Uint8Array(n * n), g0 = { n, d: bg };
      const set = (x, y, c) => { if (x >= 0 && y >= 0 && x < n && y < n) { bg[y * n + x] = c; mask[y * n + x] = 1; } };
      const far = ramp(C.far).map(c => mix(c, hx(C.haze), 0.32)), haze = hx(C.haze);
      const hill = new Int16Array(n);
      for (let x = 0; x < n; x++) hill[x] = Math.round(W - 6 + 2 * Math.sin(x * 0.08 + seed) + 1.3 * Math.sin(x * 0.19 + seed * 0.3));
      for (let x = 0; x < n; x++) for (let y = hill[x]; y < W; y++) set(x, y, y === hill[x] ? mix(far[1], haze, 0.4) : far[(y - hill[x]) > 3 ? 1 : 0]);
      for (let x = 0; x < n; x++) { const hy = Math.round(W - 2.5 + Math.sin(x * 0.11 + seed) * 0.8); const bump = hash(x >> 1, 7, seed) < 0.5 ? 1 : 0; for (let y = hy - bump; y <= hy; y++) if (y >= hill[x]) set(x, y, mix(grass[1], haze, 0.35)); }

      // Optional Shepherd Hut behind the border
      if (borderK === 'Shepherd Hut') {
        const hx0 = treeSide > 0 ? 12 : n - 13, baseY = W + 2;
        const hutWall = under(ramp('#7a6c60 #9e907e #c0b29e'), Lt), roof = under(ramp('#343848 #4c5064 #686c80'), Lt);
        for (let y = baseY - 11; y <= baseY; y++) for (let x = -6; x <= 6; x++) {
          const ridge = baseY - 11 + Math.abs(x) * 1.05;
          if (y < ridge) continue;
          set(hx0 + x, y, y <= baseY - 5 ? roof[x * sun < 0 ? 2 : 1] : hutWall[x * sun < 0 ? 2 : 1]);
        }
        set(hx0 + 3, baseY - 11, roof[0]); set(hx0 + 3, baseY - 12, roof[0]);
        const winC = (C.night || lightK === 'Evening') ? hx('#ffd26a') : hx('#5c7490');
        set(hx0 - 2, baseY - 4, winC); set(hx0 - 1, baseY - 4, winC); set(hx0 - 2, baseY - 3, winC); set(hx0 - 1, baseY - 3, winC);
        for (let y = baseY - 4; y <= baseY; y++) set(hx0 + 2, y, wood[1]);
      }

      // Blossom tree (or weeping willow) over the wall/fence
      const tcx = treeSide > 0 ? n - 7 : 6, tcy = Math.max(6, W - 12);
      stroke(g0, tcx + treeSide, W + 1, tcx, tcy + 4, 2, bark[1]); for (let y = tcy + 4; y < W + 1; y++) set(tcx + treeSide + 1, y, bark[0]);
      const LV = [sun * 0.55, -0.62, 0.56];
      if (blK === 'Willow') {
        for (let k = 0; k < 10; k++) {
          const fx = tcx - treeSide * R.range(-2, 14), fy = tcy + R.range(-5, 1), len = R.range(7, 13);
          for (let q = 0; q < len; q++) { const xx = Math.round(fx + Math.sin(q * 0.4 + k) * 0.8), yy = Math.round(fy + q); set(xx, yy, bloss[q < 3 ? 3 : q < 7 ? 2 : 1]); if (q < len - 2) set(xx + 1, yy, bloss[1]); }
        }
      } else {
        const heads = [];
        for (let k = 0; k < 7; k++) heads.push([tcx - treeSide * R.range(-2, 13), tcy + R.range(-6, 5), R.range(3.4, 5.6)]);
        heads.sort((a, b) => a[1] - b[1]);
        for (const [cx, cy, r] of heads) K.ell(g0, cx, cy, r, r * 0.85, (x, y, nx, ny) => {
          const l = nx * LV[0] + ny * LV[1] + Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)) * LV[2];
          let k = l > 0.75 ? 3 : l > 0.35 ? 2 : l > -0.1 ? 1 : 0;
          const hh = hash(x, y, seed); mask[y * n + x] = 1;
          if (k < 2 && hh < 0.22) return leaf[k];
          if (hh > 0.9 && k > 0) k--;
          return bloss[k];
        });
      }
      for (let i = 0; i < n * n; i++) if (bg[i] && !mask[i]) mask[i] = 1;

      // Border structure: Stone Wall / Timber Gate / Hedgerow / Shepherd Hut low wall
      const lit = sun < 0 ? 0 : 1;
      if (borderK === 'Timber Gate') {
        // Grass behind fence rails so sky/hill peeks through
        for (let y = W; y < WB; y++) for (let x = 0; x < n; x++) set(x, y, grass[y < W + 3 ? 3 : 2]);
        const gateX = treeSide > 0 ? 16 : 20, gateW = 14;
        // Fence posts and 3 horizontal rails
        for (let x = 2; x < n; x += 8) {
          if (x > gateX && x < gateX + gateW) continue;
          for (let y = W - 1; y < WB; y++) { set(x, y, wood[2]); set(x + 1, y, wood[0]); }
        }
        for (const ry of [W + 1, W + 4, W + 6]) for (let x = 0; x < n; x++) {
          if (x >= gateX && x <= gateX + gateW) continue;
          set(x, ry, wood[3]); set(x, ry + 1, wood[1]);
        }
        // Five-bar wooden gate with diagonal brace
        for (let y = W - 1; y < WB; y++) { set(gateX, y, wood[2]); set(gateX + 1, y, wood[0]); set(gateX + gateW, y, wood[2]); set(gateX + gateW + 1, y, wood[0]); }
        for (const ry of [W, W + 2, W + 4, W + 6]) for (let x = gateX + 1; x < gateX + gateW; x++) set(x, ry, ry === W ? wood[3] : wood[2]);
        X.line(g0, gateX + 1, WB - 1, gateX + gateW - 1, W, (x, y) => set(x, y, wood[1]));
      } else if (borderK === 'Hedgerow') {
        for (let x = 0; x < n; x++) {
          const top = W - 1 - Math.round(Math.sin(x * 0.35 + seed) * 1.4 + hash(x >> 1, 2, seed) * 1.5);
          for (let y = top; y < WB; y++) {
            const v = (y - top) / (WB - top);
            let col = v < 0.28 ? leaf[2] : v < 0.72 ? leaf[1] : leaf[0];
            if (hash(x, y, seed + 13) < 0.08 && v < 0.7) col = bloss[3];
            set(x, y, col);
          }
        }
        // Wooden stile posts on one side
        const sx = treeSide > 0 ? 11 : n - 14;
        for (let y = W - 2; y < WB; y++) { set(sx, y, wood[2]); set(sx + 1, y, wood[0]); set(sx + 5, y, wood[2]); set(sx + 6, y, wood[0]); }
        for (let x = sx + 1; x < sx + 5; x++) { set(x, W + 1, wood[3]); set(x, W + 4, wood[2]); }
      } else {
        // Classic dry-stone wall (slightly lower if Shepherd Hut sits behind it)
        for (let c = 0; c < 2; c++) {
          const y = W + 2 + c * 3; let x = -R.int(0, 3);
          while (x < n) {
            const w = R.int(3, 6), b = R.int(1, 3) - c;
            for (let q = 0; q <= w; q++) for (let r = 0; r < 3; r++) {
              const xx = x + q, yy = y + r;
              let col = (q === w || r === 2) ? stone[0] : ((q === 0 && r === 1 && lit) || (q === w - 1 && r === 0 && !lit)) ? stone[Math.max(0, b)] : (r === 0 || q === (lit ? w - 1 : 0)) ? stone[cl(b + 1, 1, 4)] : stone[cl(b, 1, 4)];
              if (q < w && r < 2 && hash(xx, yy, seed + 3) < 0.05) col = leaf[1];
              set(xx, yy, col);
            }
            x += w + 1;
          }
        }
        for (let x = -1; x < n;) {
          const w = R.int(1, 2), h = R.int(2, 3);
          for (let q = 0; q <= w; q++) for (let r = 0; r < h; r++) set(x + q, W + 2 - h + r, q === w ? stone[0] : r === 0 ? stone[4] : q === (lit ? w - 1 : 0) ? stone[3] : stone[2]);
          x += w + 1;
        }
      }

      // Field: cleaner layered meadow tones so bright lambs stand out crisply in greyscale
      for (let y = WB; y < n; y++) {
        const v = (y - WB) / (n - WB);
        for (let x = 0; x < n; x++) {
          const wave = Math.sin(x * 0.14 + y * 0.1 + seed) * 0.12;
          let k = v + wave < 0.28 ? 4 : v + wave < 0.65 ? 3 : 2;
          const tuft = hash(x >> 1, y >> 1, seed);
          if (tuft < 0.14) k++; else if (tuft > 0.9) k--;
          if (y < WB + 2) k = 1;
          set(x, y, grass[cl(k, 0, 5)]);
        }
      }
      // Meadow features: Puddle / Poppies / Daisies
      if (meadowK === 'Puddle') {
        const px = eweDir > 0 ? n - 14 : 13, py = WB + 14;
        K.ell(g0, px, py, 7.5, 3.2, (x, y, nx, ny) => {
          mask[y * n + x] = 1;
          if (nx * nx + ny * ny > 0.78) return grass[1];
          return ny < -0.15 ? skyCols[3] : skyCols[2];
        });
      }
      const nd = g.home ? 14 : R.int(10, 18);
      for (let k = 0; k < nd; k++) {
        const y = R.int(WB + 3, n - 2), x = R.int(1, n - 2), v = (y - WB) / (n - WB);
        if (meadowK === 'Poppies' && (k % 3 === 0)) {
          set(x, y, poppy[2]); set(x - 1, y, poppy[1]); set(x + 1, y, poppy[0]); set(x, y - 1, poppy[1]);
        } else if (v < 0.35) { set(x - 1, y, daisy[1]); set(x, y, daisy[2]); set(x + 1, y, daisy[0]); }
        else { set(x, y - 1, daisy[1]); set(x - 1, y, daisy[1]); set(x + 1, y, daisy[0]); set(x, y + 1, daisy[0]); set(x, y, daisy[2]); }
      }
      for (let x = 0; x < n; x++) { const h = Math.floor(hash(x, 99, seed) * 3.5); for (let y = n - h; y < n; y++) set(x, y, y === n - h ? grass[3] : grass[1]); }

      const base = { LV, wool, face, legc, hoof, eye };
      const lambs = buildFlock(R, WB, eweX, eweDir, eweFoot, nl);
      const nurse = { id: 9, foot: eweFoot + 1, x: eweX - eweDir * 6.5, dir: eweDir, leap: -99 };
      const shadow = (x, foot, rx, lift) => { const r = rx * (1 - Math.min(0.5, lift * 0.05)); for (let y = foot - 1; y <= foot; y++) for (let xx = Math.round(x - r); xx <= Math.round(x + r); xx++) if (xx >= 0 && xx < n && y < n) d[y * n + xx] = mix(d[y * n + xx], grass[0], 0.5); };
      const cloudsAt = [0, 1, 2].map(() => ({ x: R.range(0, n + 30), y: R.range(3, Math.max(5, W - 8)), w: R.range(6, 10), v: R.range(0.25, 0.5) }));
      const wind = -treeSide;
      const petals = Array.from({ length: 12 }, () => ({ x: R.range(0, n + 20), y: R.range(0, n + 20), vy: R.range(1.4, 2.5), vx: R.range(1.5, 3.0), ph: R.range(0, TAU), sw: R.range(1, 2.4), big: R.bool(0.5) }));
      const bflies = meadowK === 'Butterflies' ? Array.from({ length: 3 }, (_, k) => ({ x: R.range(8, n - 8), y: R.range(WB + 2, n - 10), ph: k * 2.1, c: hx(k === 0 ? '#f6d244' : k === 1 ? '#f49042' : '#f4f0e4') })) : [];
      const fireflies = C.night ? Array.from({ length: 10 }, (_, k) => ({ x: R.range(4, n - 4), y: R.range(WB, n - 4), ph: k * 1.4 })) : [];
      const bursts = [];
      let tapCounter = 0;

      return (t) => {
        for (const tp of g.input.taps()) {
          const tx = tp.x * n, ty = tp.y * n;
          if (ty < W + 2) {
            // Shake a fresh shower of blossom petals from tapped sky/tree
            for (let k = 0; k < 10; k++) {
              bursts.push({ x: tx + (hash(tapCounter, k, 1) - 0.5) * 6, y: ty + (hash(tapCounter, k, 2) - 0.5) * 4, vx: wind * (2 + hash(tapCounter, k, 3) * 4) + (hash(k, tapCounter, 4) - 0.5) * 4, vy: 1 + hash(k, tapCounter, 5) * 3, born: t, life: 1.6, c: (k & 1) ? bloss[3] : bloss[2] });
            }
          } else {
            let best = null, bd = 1e9, second = null, bd2 = 1e9;
            for (const l of lambs) {
              const s = lambAt(l, t), dd = Math.hypot(s.x - tx, l.foot - 5 - ty);
              if (dd < bd) { second = best; bd2 = bd; best = l; bd = dd; }
              else if (dd < bd2) { second = l; bd2 = dd; }
            }
            if (best && t - best.leap > 0.5) best.leap = t;
            if (second && t - second.leap > 0.6) second.leap = t + 0.16;
            if (Math.hypot(nurse.x - tx, nurse.foot - 4 - ty) < 12) nurse.leap = t;
            for (let k = 0; k < 9; k++) {
              const ang = (k / 9) * TAU + hash(tapCounter, k, 7), spd = 4 + hash(k, tapCounter, 8) * 6;
              bursts.push({ x: tx, y: ty, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 4, born: t, life: 0.9, c: (k % 3 === 0) ? daisy[2] : (k & 1) ? daisy[1] : bloss[3] });
            }
          }
          tapCounter++;
        }
        const dragging = g.input.down && g.input.inside;
        const px = g.input.x * n, py = g.input.y * n;
        for (const l of lambs) {
          if (dragging) { l.lureX = cl(px, 8, n - 8); l.lureMix = Math.min(0.75, l.lureMix + 0.14); }
          else l.lureMix = Math.max(0, l.lureMix - 0.08);
        }
        if (dragging && (Math.floor(t * 12) & 1) === 0) {
          bursts.push({ x: px, y: py, vx: wind * 3 + (hash(tapCounter++, 2, 9) - 0.5) * 4, vy: -2 - hash(tapCounter, 3, 9) * 3, born: t, life: 0.75, c: bloss[3] });
        }
        while (bursts.length > 48) bursts.shift();

        // Sky + drifting clouds + precomputed static back
        d.set(skyBg);
        for (const c of cloudsAt) { const span = n + 2 * c.w + 10, x = ((c.x + c.v * t) % span + span) % span - c.w - 5; cloud(g, x, c.y, c.w, cloudSh, cloudLit, W); }
        for (let i = 0; i < n * n; i++) if (mask[i]) d[i] = bg[i];
        // Chimney smoke if Shepherd Hut
        if (borderK === 'Shepherd Hut') {
          const sx = (treeSide > 0 ? 12 : n - 13) + 3, sy = W - 11;
          for (let k = 0; k < 4; k++) { const u = ((t * 0.7 + k * 0.25) % 1); put(g, Math.round(sx + u * 5 * -wind), Math.round(sy - u * 7), mix(cloudLit, skyCols[2], u * 0.6)); }
        }
        // Flock, back to front
        const items = lambs.map(l => [l.foot, l]); items.push([eweFoot, null], [nurse.foot, nurse]); items.sort((a, b) => a[0] - b[0]);
        for (const [foot, l] of items) {
          if (!l) {
            const look = hash(Math.floor(t / 3.2), 5, seed) < 0.3 || dragging;
            const ex = eweX, ey = eweFoot - EWE.leg - EWE.ry * 0.5 - 0.5;
            shadow(ex, eweFoot, EWE.rx * 1.05, 0);
            sheep(L, EWE, Object.assign({}, base, { id: 5, x: ex, y: ey, dir: eweDir, head: look ? 'up' : 'graze', legs: [0.04, -0.02, -0.04, 0.03], ear: look ? 0.2 : Math.sin(t * 2) * 0.15, tail: 0.2 }));
            commitBox(g, L, ink, ex - 16, ey - 12, ex + 16, eweFoot + 2);
            continue;
          }
          if (l === nurse) {
            const lu = t - nurse.leap, q = lu / 0.95, lift = lu >= 0 && lu < 0.95 ? 10 * 4 * q * (1 - q) : 0;
            const y = l.foot - LS.leg - LS.ry * 0.5 - lift, butt = lift ? 0 : Math.max(0, Math.sin(t * 1.3)) * 0.6;
            shadow(l.x, l.foot, LS.rx, lift);
            sheep(L, LS, Object.assign({}, base, { id: 9, x: l.x + l.dir * butt, y, dir: l.dir, pitch: lift ? 0 : 0.28, head: lift ? 'up' : 'nurse', legs: lift ? [0.1, 0.04, -0.1, -0.04] : [0.25, 0.15, -0.2, -0.1], tail: lift ? 1 : ((Math.floor(t * 12) & 1) ? 1.2 : -0.6), ear: 0.3 }));
            commitBox(g, L, ink, l.x - 10, y - 9, l.x + 10, l.foot + 2);
            continue;
          }
          const s = lambAt(l, t), S = { rx: LS.rx * l.sc, ry: LS.ry * l.sc, leg: LS.leg * l.sc, lw: 1, hr: LS.hr * l.sc, hry: LS.hry * l.sc, bump: LS.bump * l.sc };
          const y = l.foot - S.leg * s.legK - S.ry * 0.5 - s.lift;
          shadow(s.x, l.foot, S.rx, s.lift);
          const isBlack = flockK === 'Black Lamb' && l.id === 1;
          const lambBase = isBlack ? { LV, wool: darkWool, face: blackFace, legc: [hx('#221c20'), blackFace[1]], hoof, eye: hx('#9a8884') } : flockK === 'Spotted' ? Object.assign({}, base, { spot: spotR }) : base;
          sheep(L, S, Object.assign({}, lambBase, { id: l.id, x: s.x, y, dir: s.dir, head: s.head, legs: s.legs, legK: s.legK, pitch: s.pitch, tail: s.tail, ear: s.ear }));
          commitBox(g, L, ink, s.x - 10, y - 9, s.x + 10, y + 10);
        }
        // Butterflies / Fireflies
        for (const bf of bflies) {
          const bx = Math.round(cl(bf.x + Math.sin(t * 1.1 + bf.ph) * 7, 2, n - 3));
          const by = Math.round(cl(bf.y + Math.cos(t * 2.1 + bf.ph) * 3, WB, n - 4));
          const fl = (Math.floor(t * 9 + bf.ph) & 1);
          put(g, bx, by, ink); put(g, bx - 1, by - fl, bf.c); put(g, bx + 1, by - fl, bf.c);
        }
        for (const ff of fireflies) {
          if (Math.sin(t * 2.6 + ff.ph) > 0.1) {
            const fx = Math.round(ff.x + Math.sin(t * 0.9 + ff.ph) * 3), fy = Math.round(ff.y + Math.cos(t * 1.3 + ff.ph) * 2);
            put(g, fx, fy, hx('#ffe678'));
          }
        }
        // Drifting petals + interactive bursts + drag clover beacon
        for (const p of petals) {
          const spanX = n + 12, spanY = n + 12;
          const x = Math.round((((p.x + wind * p.vx * t + Math.sin(t * 1.3 + p.ph) * p.sw) % spanX) + spanX) % spanX - 6);
          const y = Math.round(((p.y + p.vy * t) % spanY) - 6);
          const f = Math.floor(t * 3 + p.ph) % 3;
          put(g, x, y, bloss[3]);
          if (f === 0) put(g, x + 1, y, bloss[2]); else if (f === 1) put(g, x, y + 1, bloss[2]); else put(g, x + 1, y + 1, bloss[2]);
          if (p.big) put(g, x - 1, y, bloss[2]);
        }
        for (const b of bursts) {
          const age = t - b.born; if (age < 0 || age > b.life) continue;
          put(g, Math.round(b.x + b.vx * age), Math.round(b.y + b.vy * age + 5 * age * age), b.c);
        }
        if (dragging) {
          const rx = Math.round(px), ry = Math.round(py);
          put(g, rx, ry, daisy[2]); put(g, rx - 1, ry, daisy[1]); put(g, rx + 1, ry, daisy[1]); put(g, rx, ry - 1, daisy[1]); put(g, rx, ry + 1, daisy[1]);
        }
        // Rare Find overlays
        if (rf.tier === 1) {
          // Rare · Daisy Garland: woven spring daisy & buttercup garland draped along the wall/fence + swaying golden brass bell
          const gx0 = treeSide > 0 ? 4 : n - 24, gy0 = cl(W + 1, 14, n - 18);
          const vine = hx('#2e6630'), dW = hx('#fffcf2'), dY = hx('#ffd03c'), bG = hx('#f4bc38'), bH = hx('#fff2a8');
          for (let k = 0; k <= 18; k++) {
            const sag = Math.round(Math.sin(k / 18 * Math.PI) * 3.2);
            const xx = gx0 + k, yy = gy0 + sag;
            put(g, xx, yy, vine);
            if (k % 4 === 2) {
              put(g, xx, yy, dY);
              put(g, xx - 1, yy, dW); put(g, xx + 1, yy, dW); put(g, xx, yy - 1, dW); put(g, xx, yy + 1, dW);
            }
          }
          // little swaying brass sheep-bell at garland center
          const bx1 = gx0 + 9 + (Math.sin(t * 2.8) > 0.45 ? 1 : Math.sin(t * 2.8) < -0.45 ? -1 : 0), by1 = gy0 + 4;
          put(g, bx1, by1, bH); put(g, bx1 - 1, by1 + 1, bG); put(g, bx1, by1 + 1, bH); put(g, bx1 + 1, by1 + 1, bG);
          if ((Math.floor(t * 4) % 3) === 0) put(g, bx1 + 1, by1, WHITE);
        } else if (rf.tier === 2) {
          // Secret · Sheepdog Pup: alert black-and-white border collie pup watching the lambs from the meadow edge, tail wagging!
          const dir = treeSide > 0 ? 1 : -1;
          const dx1 = treeSide > 0 ? 8 : n - 9, dy1 = cl(n - 7, W + 10, n - 5);
          const dk = hx('#1e1f28'), mid = hx('#363a4a'), wh = hx('#f8f6ee'), tng = hx('#f07c8c');
          const wag = (Math.floor(t * 7) & 1);
          // wagging tail with white tip
          put(g, dx1 - dir * 4, dy1 - 1, dk);
          put(g, dx1 - dir * 5, dy1 - 2 - wag, wh);
          // seated collie body + white ruff & paws
          rect(g, dx1 - 2, dy1 - 2, 5, 3, dk);
          put(g, dx1 + dir, dy1 - 1, wh); put(g, dx1 + dir * 2, dy1, wh);
          put(g, dx1 - dir, dy1 - 2, mid);
          put(g, dx1 + dir * 2, dy1 + 1, wh); put(g, dx1 - dir, dy1 + 1, wh);
          // head + perked ears + white blaze + panting tongue
          const bob = (Math.floor(t * 5) % 4 === 0) ? -1 : 0;
          rect(g, dx1 + dir - 1, dy1 - 5 + bob, 4, 3, dk);
          put(g, dx1 + dir, dy1 - 5 + bob, wh); // white forehead blaze
          put(g, dx1 + dir - 1, dy1 - 6 + bob, dk); put(g, dx1 + dir + 2, dy1 - 6 + bob, dk); // perked ears
          put(g, dx1 + dir * 2, dy1 - 4 + bob, WHITE); // bright eye
          put(g, dx1 + dir * 3, dy1 - 3 + bob, wh); // snout
          if ((Math.floor(t * 4) & 1) === 0) put(g, dx1 + dir * 3, dy1 - 2 + bob, tng); // happy pink tongue
        }
      };
    },
  });

  // =========================================================================
  // 2. TULIP FIELD
  // =========================================================================
  const TULIP = {
    Red:    '#5e1420 #9a2028 #d23238 #ee5a48 #ffa080',
    Yellow: '#94701a #c08e1c #ecc02c #ffdc5a #fff0a8',
    Pink:   '#5e3551 #994775 #cd6692 #ee98af #fed1d6',
    Orange: '#6e2c12 #b45018 #e87624 #ff9e48 #ffcc8a',
    Purple: '#2a1a46 #4a2c70 #6e44a0 #9a6cc8 #c8a4e8',
    White:  '#6e7066 #a4a698 #d4d6c8 #eeeee2 #fbfbf2',
  };
  const BANDS = {
    Classic: ['Red', 'Yellow', 'Pink'],
    Sunrise: ['Red', 'Orange', 'Yellow'],
    Candy:   ['Pink', 'White', 'Purple'],
    Mixed:   ['Red', 'Yellow', 'Purple', 'Pink', 'Orange', 'White'],
    Royal:   ['Purple', 'Yellow', 'Red'],
  };
  const FIELD_LIGHT = {
    Afternoon:    { sky: '#4680c8 #5a94d6 #70aade #8cbee4 #a8d0e8', cloud: ['#c4d2e2', '#f0f4f4'], far: '#4c6a4a #5e7c56', haze: '#a8c4d4', key: '#fff0c8', amb: '#4a68a8', sh: 0.12, lt: 0.10, sun: -1 },
    Morning:      { sky: '#7c9ed2 #94b0da #b0c2de #cccede #e4d8c8', cloud: ['#c4c4d2', '#f4ece0'], far: '#6a7c70 #7a8c7a', haze: '#ccd2d4', key: '#ffe4b4', amb: '#6a7cb0', sh: 0.16, lt: 0.12, sun: 1 },
    Evening:      { sky: '#5a6ab0 #8076b2 #ac86aa #d09e9c #eabc92', cloud: ['#a888a4', '#f6c8a2'], far: '#4a4c56 #5a5a60', haze: '#c8a8a0', key: '#ffc078', amb: '#584c8c', sh: 0.20, lt: 0.20, sun: 1 },
    'Storm Break':{ sky: '#2a3250 #3a4468 #525e84 #7684a4 #a6b4c8', cloud: ['#3c4460', '#8c9ab2'], far: '#344842 #486054', haze: '#7e8ea8', key: '#ffeaa0', amb: '#344068', sh: 0.24, lt: 0.22, sun: -1, storm: true },
    'Golden Fog': { sky: '#927494 #ba8a8c #dca284 #f0be86 #fae0a4', cloud: ['#d8a288', '#fce6b8'], far: '#7e665e #967c6c', haze: '#e8c094', key: '#ffd480', amb: '#865c72', sh: 0.16, lt: 0.24, sun: 1, sunDisc: true },
  };
  const HEADS = [
    K.spr(['ab', 'bc']),
    K.spr(['h.b', 'hab', '.c.']),
    K.spr(['h..b', 'habb', 'aabc', '.bc.']),
    K.spr(['h.a.b', 'haabb', 'aaabc', 'aabbc', '.abc.']),
  ];

  add({
    name: 'Tulip Field', countTraits: ["Light","Road","Sky","Rare Find"], seed: 0, sizes: [50], fps: 12,
    interactive: 'Tap anywhere to send a wind gust and petal burst across the beds, or hold and drag to brush the tulips aside.',
    recipe: 'A tulip field in spring, its beds in bold perspective bands running away to a farmhouse, spinning windmill, poplars or glasshouse under a big sky. Tap to send a gust and shower of petals; hold and drag to part the flowers.',
    make(R, U, g) {
      const { n, d } = g;
      const leg = legOf(g, 'Tulip Field', ['Mecha Gantry', 'Photon Furrows', 'Moonlit Biolume']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');

      // Always draw standard parameters so R never shifts
      const lightK = wpickH(R, g, 'Afternoon', [['Afternoon', 34], ['Morning', 20], ['Evening', 20], ['Storm Break', 14], ['Golden Fog', 12]]);
      const bandK = wpickH(R, g, 'Classic', [['Classic', 28], ['Sunrise', 22], ['Candy', 20], ['Mixed', 16], ['Royal', 14]]);
      const farK = wpickH(R, g, 'Farmhouse', [['Farmhouse', 30], ['Windmill', 28], ['Poplar Lane', 22], ['Glasshouse', 20]]);
      const roadK = wpickH(R, g, 'Cyclist', [['Cyclist', 38], ['Tandem', 22], ['Tractor', 20], ['Canal Boat', 20]]);
      const skyAccK = wpickH(R, g, 'Fair Clouds', [['Fair Clouds', 42], ['Balloon', 22], ['Swallows', 20], ['Rainbow', 16]]);
      const seed = R.int(1, 9999);
      const hy = g.home ? 15 : R.int(13, 18), road = hy + 4, F0 = hy + 8, vy = hy, vx = g.home ? n * 0.66 : R.range(0.18, 0.82) * n;
      const D = n - vy, SW = R.range(15, 19), FUR = 0.16, bandOff = R.range(0, 10);
      const names = BANDS[bandK], seq = [];
      for (let k = 0; k < 24; k++) { let c; do c = names[R.int(0, names.length - 1)]; while (k && c === seq[k - 1] && names.length > 1); seq.push(c); }
      if (g.home) seq.splice(0, 6, 'Yellow', 'Red', 'Pink', 'Yellow', 'Red', 'Pink');
      const farmX = g.home ? n * 0.26 : R.range(0.18, 0.82) * n;

      // Helper to precompute perspective field LUT & foreground plants
      const buildField = (hy0, f0, vx0, sw0, bo0, seqArr, palMap, sd) => {
        const dSpan = n - hy0;
        const bandOf = X0 => { const v = X0 / sw0 + bo0, k = Math.floor(v); return [((k % seqArr.length) + seqArr.length) % seqArr.length, v - k]; };
        const pixBand = new Int8Array(n * n).fill(-1);
        const pixKind = new Uint8Array(n * n);   // 0=furrow0, 1=furrow1, 2=flower, 3=flowerGap, 4=leaf, 5=edge
        const pixX0 = new Float32Array(n * n);
        const pixZ = new Float32Array(n * n);
        const pixHi = new Uint8Array(n * n);
        for (let y = f0; y < n; y++) {
          const z = (y - hy0) / dSpan, v = (y - f0) / (n - f0);
          const zr = dSpan / (y + 0.5 - hy0) * 3.2, row = Math.floor(zr), rf = zr - row;
          for (let x = 0; x < n; x++) {
            const X0 = (x + 0.5 - vx0) / z, [b, f] = bandOf(X0), i = y * n + x;
            pixBand[i] = b; pixX0[i] = X0; pixZ[i] = z;
            if (f < FUR) { pixKind[i] = (f < FUR * 0.5 || v < 0.15) ? 0 : 1; continue; }
            if (v >= 0.5) { pixKind[i] = hash(x, y >> 1, sd) < 0.3 ? 6 : 4; continue; }
            if (v > 0.32 && rf > 0.8) { pixKind[i] = 4; continue; }
            if (f > 0.94 || (v > 0.12 && rf > 0.72)) { pixKind[i] = 3; continue; }
            pixKind[i] = 2;
            if (v > 0.2 && rf < 0.25 && hash(Math.floor(X0 * 0.5), row, sd) < 0.48) pixHi[i] = 1;
          }
        }
        const rowsY = [], plants = [];
        for (let y = f0 + 12; y < n + 6;) { rowsY.push(y); y += Math.max(3, (y - hy0) * 0.2); }
        for (const y of rowsY) {
          const z = (y - hy0) / dSpan, sp = sw0 / 2.2 * z;
          const x0 = ((vx0 + (y * 7.3 % 1) * sp) % sp) - sp;
          for (let x = x0; x < n + sp; x += sp) {
            const X0 = (x - vx0) / z, [b, f] = bandOf(X0);
            if (f < FUR + 0.05 || f > 0.97) continue;
            plants.push({ x: x + (hash(Math.round(x * 3), Math.round(y), sd) - 0.5) * sp * 0.4, y, z, col: palMap[seqArr[b]], X0, ph: hash(Math.round(x), Math.round(y * 3), sd + 1) * TAU });
          }
        }
        return { pixBand, pixKind, pixX0, pixZ, pixHi, plants };
      };

      const drawWindmill = (g0, wx, base, wallR, roofR, sailC, t, spinBoost) => {
        // Tapered tower
        for (let y = base - 11; y <= base; y++) {
          const w = Math.round(1.6 + ((y - (base - 11)) / 11) * 2.2);
          for (let x = -w; x <= w; x++) put(g0, Math.round(wx + x), y, x < 0 ? wallR[2] : x === 0 ? wallR[1] : wallR[0]);
        }
        // Cap dome
        for (let x = -2; x <= 2; x++) { put(g0, Math.round(wx + x), base - 12, roofR[1]); if (Math.abs(x) < 2) put(g0, Math.round(wx + x), base - 13, roofR[2]); }
        // 4 turning sails
        const hx0 = wx, hy0 = base - 11, ang0 = t * 1.15 + spinBoost;
        for (let k = 0; k < 4; k++) {
          const a = ang0 + k * Math.PI * 0.5, ex = hx0 + Math.cos(a) * 7.2, ey = hy0 + Math.sin(a) * 7.2;
          X.line(g0, hx0, hy0, ex, ey, (x, y) => put(g0, x, y, sailC[0]));
          const px = -Math.sin(a) * 1.2, py = Math.cos(a) * 1.2;
          X.line(g0, hx0 + Math.cos(a) * 2.2 + px, hy0 + Math.sin(a) * 2.2 + py, ex + px, ey + py, (x, y) => put(g0, x, y, sailC[1]));
        }
        put(g0, Math.round(hx0), Math.round(hy0), roofR[0]);
      };

      // ================= LEGENDARY EDITIONS (TULIP FIELD) =================
      if (leg) {
        const LR = leg.R;
        const lSeed = LR.int(1, 9999);
        const lHy = LR.int(14, 17), lRoad = lHy + 4, lF0 = lHy + 7;
        const lVx = LR.range(0.24, 0.76) * n, lSw = LR.range(15, 18), lBo = LR.range(0, 10);
        const lMarkX = lVx < n * 0.5 ? LR.range(0.64, 0.80) * n : LR.range(0.20, 0.36) * n;
        const lHasMill = LR.bool(0.55);
        let gustT = -99, gustX = n * 0.5, gustY = n * 0.65, spinBoost = 0, burstSeq = 0;
        const petals = [];

        // --- LEG 0: Mecha Gantry (Futuristic · Mecha Hangar Gantry) ---
        if (leg.id === 0) {
          const bayK = wpick(LR, [['Amber Reactor', 1], ['Cobalt Cryo-Bay', 1], ['Hazard Crimson', 1]]);
          const ganK = wpick(LR, [['Overhead Crane', 1], ['Mecha Silhouette', 1], ['Orbital Viewport', 1]]);
          const telK = wpick(LR, [['Scan Sweep', 1], ['Vent Steam', 1], ['Beacon Strobe', 1]]);
          T(g, 'Bay', bayK); T(g, 'Gantry', ganK); T(g, 'Telemetry', telK);
          const BAY = {
            'Amber Reactor': {
              steel: '#0d121c #161f2e #243248 #3c4e68 #687c96',
              vent:  '#3a1e0c #8a4412 #e88422 #ffc858 #fff2a8',
              beac:  ['#ff7a1c', '#ffe278'],
              hud:   ['#1eb8d8', '#8cf0ff'],
              A: '#5c2012 #a83c18 #ec6e24 #ffb048 #fff0a4',
              B: '#103c52 #1a708c #30b4cc #7ee6f4 #dafcff',
              C: '#583c10 #9c6e18 #e2aa2c #ffdc58 #fff4a8',
            },
            'Cobalt Cryo-Bay': {
              steel: '#0b1222 #131e36 #203252 #364f78 #6280ac',
              vent:  '#0c2e48 #18648e #2eb4dc #7ce8ff #dcfcff',
              beac:  ['#ff9422', '#ffe074'],
              hud:   ['#ff7c2c', '#ffd684'],
              A: '#103a62 #1e6cb0 #3ca8ec #84dcff #def8ff',
              B: '#5a1648 #9c2876 #de4aa4 #ff8cd0 #ffd8f0',
              C: '#4a4e60 #7c8498 #b2bcd0 #dde6f6 #f8fbff',
            },
            'Hazard Crimson': {
              steel: '#14101a #221b2c #342b42 #524662 #7e728e',
              vent:  '#481018 #9a1e28 #e63c34 #ff8848 #ffe094',
              beac:  ['#ff382e', '#ffb848'],
              hud:   ['#38d2e8', '#b0f6ff'],
              A: '#64121c #ae222c #ee443c #ff8862 #ffd4a8',
              B: '#6c4810 #b47c18 #f0b82c #ffe264 #fff6b2',
              C: '#3a2258 #6c3ca4 #a464e0 #d49cf8 #f2dcff',
            },
          }[bayK];
          const ST = ramp(BAY.steel), VN = ramp(BAY.vent);
          const BEAC = BAY.beac.map(hx), HUD = BAY.hud.map(hx);
          const TLP = { A: ramp(BAY.A), B: ramp(BAY.B), C: ramp(BAY.C) };
          const lSeq = ['A', 'B', 'C', 'A', 'B', 'C', 'B', 'A', 'C', 'B', 'A', 'C'];
          const deck = [ST[0], ST[1], ST[2]];
          const F = buildField(lHy, lF0, lVx, lSw, lBo, lSeq, TLP, lSeed);
          const bg = new Uint32Array(n * n), g0 = { n, d: bg };
          // Armored hangar bay interior wall & overhead girder beams
          for (let y = 0; y < lF0; y++) {
            const c = y < 4 ? ST[0] : y < lHy ? ST[1] : ST[0];
            for (let x = 0; x < n; x++) bg[y * n + x] = c;
          }
          if (ganK === 'Orbital Viewport') {
            // Reinforced armored blast viewport into starry orbital space + glowing planetary rim
            for (let y = 3; y < lHy - 1; y++) for (let x = 4; x < n - 4; x++) {
              bg[y * n + x] = y < 8 ? hx('#080c1c') : hx('#0d152c');
            }
            // Curved illuminated planet limb visible through the viewport
            for (let x = 5; x < n - 5; x++) {
              const dx = (x - n * 0.5) / 26, py = Math.round(lHy - 3 + dx * dx * 8);
              if (py >= 4 && py < lHy - 1) {
                bg[py * n + x] = HUD[1];
                if (py + 1 < lHy - 1) bg[(py + 1) * n + x] = HUD[0];
                for (let yy = py + 2; yy < lHy - 1; yy++) bg[yy * n + x] = ST[1];
              }
            }
            for (let k = 0; k < 14; k++) {
              const sx = 5 + Math.floor(hash(k, 3, lSeed) * (n - 10)), sy = 4 + Math.floor(hash(k, 4, lSeed) * Math.max(3, lHy - 8));
              bg[sy * n + sx] = (k & 1) ? hx('#e6f4ff') : HUD[0];
            }
            // Heavy vertical blast-window mullions
            for (const mx of [4, 16, 33, n - 5]) for (let y = 3; y < lHy; y++) { bg[y * n + mx] = ST[2]; bg[y * n + mx + 1] = ST[3]; }
          } else {
            // Vertical steel bulkhead ribs + cross-truss bracing
            for (let x = 0; x < n; x += 8) for (let y = 3; y < lHy; y++) { bg[y * n + x] = ST[2]; if (x + 1 < n) bg[y * n + x + 1] = ST[0]; }
            for (let y = 3; y < 8; y++) for (let x = 0; x < n; x++) {
              if (((x + y) % 6 === 0) || (((x - y) % 6 + 6) % 6 === 0)) bg[y * n + x] = ST[3];
            }
            if (ganK === 'Mecha Silhouette') {
              // Towering docked armored mecha torso/shoulders/head behind the catwalk
              const mx = Math.round(lMarkX), by = lHy;
              // Broad angular armor shoulders + chest core
              for (let y = by - 10; y <= by; y++) for (let x = -7; x <= 7; x++) {
                if (y < by - 7 && Math.abs(x) < 3) continue;
                const sh = Math.abs(x) > 4 ? (y < by - 4 ? ST[3] : ST[2]) : ST[2];
                put(g0, mx + x, y, Math.abs(x) === 7 || y === by - 10 ? ST[4] : sh);
              }
              // Armored head & glowing visor slit
              rect(g0, mx - 2, by - 12, 5, 4, ST[3]);
              put(g0, mx - 1, by - 11, BEAC[1]); put(g0, mx, by - 11, BEAC[1]); put(g0, mx + 1, by - 11, BEAC[1]);
              // Chest plasma reactor core + shoulder pylons
              put(g0, mx, by - 5, VN[4]); put(g0, mx - 1, by - 5, VN[3]); put(g0, mx + 1, by - 5, VN[3]);
              put(g0, mx - 6, by - 11, ST[4]); put(g0, mx + 6, by - 11, ST[4]);
            }
          }
          // Overhead gantry rail + yellow/dark industrial hazard stripes
          for (let x = 0; x < n; x++) {
            bg[0 * n + x] = ST[2]; bg[1 * n + x] = ST[3];
            bg[2 * n + x] = ((x >> 1) & 1) ? BEAC[0] : ST[0];
            // Horizon armored catwalk & plasma conduit trench
            bg[lHy * n + x] = ST[4];
            bg[(lHy + 1) * n + x] = ((x >> 1) & 1) ? BEAC[0] : ST[0];
            bg[(lHy + 2) * n + x] = ST[2];
            bg[(lRoad - 1) * n + x] = ST[1];
            bg[lRoad * n + x] = (x % 4 === 0) ? ST[3] : ST[2];
            bg[(lRoad + 1) * n + x] = ST[0];
            bg[(lRoad + 2) * n + x] = (x % 3 === 0) ? VN[2] : ST[1];
          }
          // Compact HUD telemetry bulkhead screen in upper corner
          const hudX = lMarkX > n * 0.5 ? 2 : n - 12;
          rect(g0, hudX, 4, 10, 7, ST[0]);
          for (let x = hudX; x < hudX + 10; x++) { put(g0, x, 4, ST[3]); put(g0, x, 10, ST[3]); }
          const steam = Array.from({ length: 12 }, (_, k) => ({ x: 4 + (k * 4) % (n - 8), ph: k * 0.9 }));
          return (t) => {
            for (const tp of g.input.taps()) {
              gustT = t; gustX = tp.x * n; gustY = tp.y * n; spinBoost += 1.6;
              for (let k = 0; k < 10; k++) {
                const a = (k / 10) * TAU + hash(burstSeq, k, 1), spd = 5 + hash(burstSeq, k, 2) * 9;
                petals.push({ x: gustX, y: gustY, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd - 3, born: t, life: 1.0, c: (k & 1) ? BEAC[1] : VN[4] });
              }
              burstSeq++;
            }
            const drag = g.input.down && g.input.inside, px = g.input.x * n, py = g.input.y * n;
            while (petals.length > 40) petals.shift();
            d.set(bg);
            // Animated Overhead Crane trolley & articulated robotic boom
            if (ganK === 'Overhead Crane') {
              const cx = Math.round(14 + Math.sin(t * 0.45 + spinBoost * 0.4) * 12);
              rect(g, cx - 4, 2, 9, 3, ST[3]);
              for (let k = -3; k <= 3; k += 2) put(g, cx + k, 3, BEAC[0]);
              stroke(g, cx, 5, cx, 9, 1, ST[4]);
              put(g, cx - 1, 9, ST[3]); put(g, cx + 1, 9, ST[3]); put(g, cx, 10, VN[3]);
              // Industrial cooling tower / gantry pylon at horizon
              const px0 = Math.round(lMarkX);
              for (let y = lHy - 9; y <= lHy; y++) { put(g, px0 - 2, y, ST[2]); put(g, px0 + 2, y, ST[3]); if ((y & 1) === 0) put(g, px0, y, ST[1]); }
              put(g, px0, lHy - 10, BEAC[(Math.floor(t * 4) & 1)]);
            }
            // Flashing twin amber warning beacons with additive light spill
            const bPhase = Math.floor(t * 3.5) & 1;
            for (const [bx, on] of [[6, bPhase === 0], [n - 7, bPhase === 1]]) {
              put(g, bx, 3, on ? BEAC[1] : ST[2]);
              if (on) {
                put(g, bx - 1, 3, BEAC[0]); put(g, bx + 1, 3, BEAC[0]); put(g, bx, 4, BEAC[0]);
                if (telK === 'Beacon Strobe') {
                  for (let dy = 1; dy <= 10; dy++) {
                    const lx = bx + Math.round(Math.sin(t * 2.4 + (bx > 25 ? 1.5 : 0)) * dy * 0.75);
                    for (let dx = -1; dx <= 1; dx++) {
                      const xx = lx + dx;
                      if (xx >= 0 && xx < n && 3 + dy < lHy) d[(3 + dy) * n + xx] = mix(d[(3 + dy) * n + xx], BEAC[dx === 0 ? 1 : 0], dx === 0 ? 0.45 : 0.22);
                    }
                  }
                }
              }
            }
            // Live animated HUD telemetry bars
            for (let b = 0; b < 4; b++) {
              const h = 1 + Math.floor((Math.sin(t * 3.2 + b * 1.4) * 0.5 + 0.5) * 4);
              for (let dy = 0; dy < h; dy++) put(g, hudX + 2 + b * 2, 9 - dy, dy === 3 ? BEAC[1] : HUD[dy > 1 ? 1 : 0]);
            }
            // Armored hover-shuttle gliding along the catwalk rail
            const sx = Math.round(((t * (4.2 + Math.min(3, spinBoost * 0.3)) + lSeed) % (n + 14)) - 7);
            rect(g, sx - 2, lRoad - 2, 5, 2, ST[4]); put(g, sx - 1, lRoad - 2, HUD[1]);
            put(g, sx + 3, lRoad - 1, BEAC[1]); put(g, sx + 4, lRoad - 1, BEAC[0]);
            put(g, sx - 3, lRoad - 1, VN[3]);
            // Vent Steam plumes rising from horizon grating
            if (telK === 'Vent Steam') {
              for (const st of steam) {
                const u = (t * 0.75 + st.ph) % 1;
                const vy = Math.round(lHy - u * 7), vx2 = Math.round(st.x + Math.sin(t * 2 + st.ph) * 1.2);
                if (vy > 3 && vy < lHy) put(g, vx2, vy, u < 0.4 ? VN[3] : ST[4]);
              }
            }
            // Perspective armored hydroponic tulip beds + glowing plasma vents
            const gu = t - gustT, scanY = lF0 + Math.floor((t * 14) % (n - lF0));
            const pulseV = 0.5 + 0.5 * Math.sin(t * 3.6);
            for (let y = lF0; y < n; y++) for (let x = 0; x < n; x++) {
              const i = y * n + x, kd = F.pixKind[i];
              const gWave = gu > 0 && gu < 2.2 ? Math.max(0, 1 - Math.abs(Math.hypot(x - gustX, y - gustY) - gu * 24) * 0.22) : 0;
              const dNear = drag && Math.hypot(x - px, y - py) < 8 ? 1 : 0;
              const onScan = telK === 'Scan Sweep' && y === scanY;
              if (kd === 0 || kd === 1) {
                // Crisp recessed plasma coolant vents flanked by dark gunmetal steel grates
                const hot = gWave > 0.35 || dNear || onScan || ((y + Math.floor(t * 6)) % 5 === 0);
                d[i] = kd === 0 ? (hot ? VN[4] : VN[pulseV > 0.5 ? 3 : 2]) : ST[0];
                continue;
              }
              if (kd === 4 || kd === 6) { d[i] = onScan ? HUD[0] : (kd === 6 ? ST[1] : ST[0]); continue; }
              if (onScan && (x & 1) === 0) { d[i] = HUD[1]; continue; }
              const TC = TLP[lSeq[F.pixBand[i]]];
              const wv = Math.sin(F.pixX0[i] * 0.05 + F.pixZ[i] * 8 - t * 1.5) + gWave * 1.6 + dNear * 1.4;
              d[i] = kd === 3 ? ST[0] : wv > 0.9 ? TC[4] : F.pixHi[i] ? TC[3] : TC[2];
            }
            // Foreground armored cyber-tulips
            for (const p of F.plants) {
              const sc = p.z * 1.25, cls = sc < 0.62 ? 0 : sc < 0.86 ? 1 : sc < 1.1 ? 2 : 3, hd = HEADS[cls];
              let lean = Math.sin(t * 1.7 - p.X0 * 0.05 - p.z * 3) * sc * 0.85;
              if (gu > 0 && gu < 2.2) { const dd = Math.hypot(p.x - gustX, p.y - gustY); if (Math.abs(dd - gu * 24) < 6) lean += (p.x >= gustX ? 1 : -1) * 2.4; }
              if (drag && Math.hypot(p.x - px, p.y - py) < 10) lean += (p.x >= px ? 1 : -1) * 2.8;
              const bx = Math.round(p.x), by = Math.round(p.y), tx = Math.round(p.x + lean), ty = by - Math.round(1 + sc * 4.2);
              X.line(g, bx, by, tx, ty, (x, y) => put(g, x, y, ST[3]));
              const C5 = p.col, lit = (telK === 'Scan Sweep' && Math.abs(ty - scanY) <= 2) || (drag && Math.hypot(tx - px, ty - py) < 9);
              K.blit(g, hd, tx - (hd.w >> 1), ty - hd.h + 1, { h: C5[4], a: lit ? C5[4] : C5[3], b: lit ? C5[3] : C5[2], c: ST[0] }, false);
            }
            for (const pt of petals) { const age = t - pt.born; if (age >= 0 && age < pt.life) put(g, Math.round(pt.x + pt.vx * age), Math.round(pt.y + pt.vy * age + 4 * age * age), pt.c); }
            // Targeting laser crosshair on drag
            if (drag) {
              const rx = Math.round(px), ry = Math.round(py);
              put(g, rx, ry, BEAC[1]); put(g, rx - 2, ry, HUD[1]); put(g, rx + 2, ry, HUD[1]); put(g, rx, ry - 2, HUD[1]); put(g, rx, ry + 2, HUD[1]);
            }
          };
        }

        // --- LEG 1: Photon Furrows (Tron-like · Photon Rail Vector) ---
        if (leg.id === 1) {
          const spK = wpick(LR, [['Orange & Cyan', 1], ['Magenta & Cyan', 1], ['Solar Gold & Ice', 1]]);
          const horK = wpick(LR, [['Vector Monolith', 1], ['Digital Sun', 1], ['Circuit Spire', 1]]);
          const puK = wpick(LR, [['Rail Racers', 1], ['Spark Cascade', 1], ['Grid Overdrive', 1]]);
          T(g, 'Spectrum', spK); T(g, 'Horizon', horK); T(g, 'Pulse', puK);
          const SP = {
            'Orange & Cyan':    { vd: '#060916 #0a1024 #101836', A: '#521808 #b83c0c #ff6e1a #ffba4c #fff2c4', B: '#08304a #1076a4 #1ce4ff #88f6ff #e4ffff' },
            'Magenta & Cyan':   { vd: '#08071a #0f0c2c #181444', A: '#540c36 #b0186c #ff32a2 #ff8cd0 #ffe2f6', B: '#08324c #107ca8 #1ee8ff #8cf8ff #e8ffff' },
            'Solar Gold & Ice': { vd: '#060a18 #0a1228 #121e3e', A: '#5a2e08 #be6810 #ffa41c #ffe260 #fff8c8', B: '#0c2856 #1c5cc4 #44a8ff #9ad8ff #e8f6ff' },
          }[spK];
          const VD = ramp(SP.vd), NA = ramp(SP.A), NB = ramp(SP.B);
          const PAL = { A: NA, B: NB, C: [NA[0], NB[1], NA[2], NB[3], NA[4]] };
          const lSeq = ['A', 'B', 'A', 'B', 'A', 'B', 'A', 'B', 'A', 'B', 'A', 'B'];
          const F = buildField(lHy, lF0, lVx, lSw, lBo, lSeq, PAL, lSeed);
          const bg = new Uint32Array(n * n), g0 = { n, d: bg };
          // Pitch-dark tinted indigo-obsidian cyber void
          for (let y = 0; y < n; y++) {
            const c = y < 8 ? VD[0] : y < lHy ? VD[1] : VD[0];
            for (let x = 0; x < n; x++) bg[y * n + x] = c;
          }
          // Subtle converging laser sky grid lines
          for (let k = -4; k <= 4; k++) {
            X.line(g0, lVx, lHy, lVx + k * 14, 0, (x, y) => { if (y < lHy && x >= 0 && x < n) bg[y * n + x] = mix(VD[1], NB[1], 0.28); });
          }
          const fx = Math.round(lMarkX);
          if (horK === 'Digital Sun') {
            // Iconic sliced neon vector sun resting on the cyber horizon
            const sx = Math.round(n * 0.5), sy = lHy - 2, sr = 9.2;
            for (let y = 1; y < lHy; y++) for (let x = 0; x < n; x++) {
              const dd = Math.hypot(x + 0.5 - sx, y + 0.5 - sy);
              if (dd <= sr) {
                if (y > lHy - 8 && (y & 1) === 0) continue; // crisp dark scanline slits
                const v = (lHy - y) / sr;
                bg[y * n + x] = v > 0.68 ? NA[4] : v > 0.36 ? NA[3] : NA[2];
              } else if (dd <= sr + 1.1) bg[y * n + x] = NA[1];
            }
          } else if (horK === 'Vector Monolith') {
            // Razor-thin wireframe neon pyramid / data monolith with glowing core rib
            for (let y = lHy - 12; y <= lHy; y++) {
              const hw = Math.round(((y - (lHy - 12)) / 12) * 8);
              for (let x = -hw; x <= hw; x++) put(g0, fx + x, y, VD[0]);
              put(g0, fx - hw, y, NB[3]); put(g0, fx + hw, y, NA[3]);
              if (y % 3 === 0) for (let x = -hw + 1; x < hw; x++) put(g0, fx + x, y, NB[1]);
              put(g0, fx, y, y < lHy - 8 ? NA[4] : NA[2]);
            }
            // Floating horizontal laser halo above apex
            for (let x = -4; x <= 4; x++) put(g0, fx + x, lHy - 14, Math.abs(x) < 2 ? NB[4] : NB[2]);
          } else {
            // Circuit Spire: 90-degree circuit bus traces across the upper void
            for (let k = 0; k < 5; k++) {
              const cy = 2 + k * 2, x1 = 4 + (k * 9) % 24, x2 = x1 + 10 + (k & 1) * 6;
              for (let x = x1; x <= Math.min(n - 3, x2); x++) put(g0, x, cy, k & 1 ? NA[1] : NB[1]);
              put(g0, x1, cy, k & 1 ? NA[3] : NB[3]); put(g0, Math.min(n - 3, x2), cy, k & 1 ? NA[3] : NB[3]);
            }
          }
          // Glowing neon horizon line & twin photon bus rails
          for (let x = 0; x < n; x++) {
            bg[lHy * n + x] = NB[2];
            bg[(lHy + 1) * n + x] = VD[0];
            bg[(lRoad - 1) * n + x] = VD[1];
            bg[lRoad * n + x] = NA[1];
            bg[(lRoad + 1) * n + x] = VD[0];
            bg[(lF0 - 1) * n + x] = NB[1];
          }
          const trail = [];
          const sparkNodes = Array.from({ length: 12 }, (_, k) => ({ x: 4 + Math.floor(hash(k, 7, lSeed) * (n - 8)), y: lF0 + 3 + Math.floor(hash(k, 8, lSeed) * (n - lF0 - 6)), ph: k * 0.7 }));
          const ovDist = puK === 'Grid Overdrive' ? new Float32Array(n * n) : null;
          if (ovDist) for (let y = lF0; y < n; y++) for (let x = 0; x < n; x++) ovDist[y * n + x] = Math.hypot(x - lVx, y - lHy);
          for (const p of F.plants) {
            const C5 = p.col;
            p._m0 = { h: C5[4], a: C5[3], b: VD[1], c: C5[2] };
            p._m1 = { h: C5[4], a: C5[4], b: C5[3], c: C5[2] };
          }
          return (t) => {
            for (const tp of g.input.taps()) {
              gustT = t; gustX = tp.x * n; gustY = tp.y * n; spinBoost += 2.2;
              for (let k = 0; k < 14; k++) {
                const a = (k / 14) * TAU, spd = 8 + hash(burstSeq, k, 3) * 10;
                petals.push({ x: gustX, y: gustY, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, born: t, life: 0.85, c: (k & 1) ? NA[4] : NB[4] });
              }
              burstSeq++;
            }
            const drag = g.input.down && g.input.inside, px = g.input.x * n, py = g.input.y * n;
            if (drag) trail.push({ x: px, y: py, born: t });
            while (trail.length > 18) trail.shift();
            while (petals.length > 48) petals.shift();
            d.set(bg);
            if (horK === 'Circuit Spire') {
              // Wireframe neon relay-windmill with glowing rotating laser blades
              drawWindmill(g, lMarkX, lHy, [VD[0], NB[2], NB[3]], [VD[0], NA[2], NA[4]], [NA[2], NA[4]], t * 1.4, spinBoost);
            }
            // Twin racing photon light-trails streaking across the horizon rail
            const r1 = ((t * (14 + Math.min(6, spinBoost)) + 6) % (n + 14)) - 7;
            const r2 = n - (((t * (11 + Math.min(6, spinBoost)) + 22) % (n + 14)) - 7);
            for (let k = 0; k < 9; k++) {
              const x1 = Math.round(r1 - k), x2 = Math.round(r2 + k);
              if (x1 >= 0 && x1 < n) d[lRoad * n + x1] = k === 0 ? NA[4] : k < 4 ? NA[3] : NA[2];
              if (x2 >= 0 && x2 < n) d[(lHy + 2) * n + x2] = k === 0 ? NB[4] : k < 4 ? NB[3] : NB[2];
            }
            // Perspective Tron photon rail grid & ultra-clean razor laser beams on dark obsidian void
            const gu = t - gustT, guOn = gu > 0 && gu < 1.8, guR = gu * 28, overRad = ((t * 18) % 44);
            const t7 = t * 7, t32 = t * 3.2;
            for (let y = lF0; y < n; y++) {
              const z = (y - lHy) / (n - lHy);
              const crossLine = ((Math.floor(20 / (z + 0.08) - t * 3.5)) & 3) === 0 && (y % 2 === 0);
              const row = y * n, z16 = z * 16 - t7, dyG = y - gustY, dyG2 = dyG * dyG, dyP = y - py, dyP2 = dyP * dyP;
              for (let x = 0; x < n; x++) {
                const i = row + x, kd = F.pixKind[i];
                if (kd === 1) { d[i] = VD[0]; continue; }
                const pb = F.pixBand[i], isA = (pb & 1) === 0, RCol = isA ? NA : NB;
                const gRing = guOn && Math.abs(Math.sqrt((x - gustX) * (x - gustX) + dyG2) - guR) < 1.6;
                const dHot = drag && ((x - px) * (x - px) + dyP2) < 36;
                const ovRing = ovDist !== null && Math.abs(ovDist[i] - overRad) < 1.3;
                if (kd === 0) {
                  const packet = Math.sin(z16 + pb * 1.9) > 0.65;
                  d[i] = (packet || gRing || dHot || ovRing) ? RCol[4] : RCol[3];
                  continue;
                }
                if (gRing || ovRing) { d[i] = isA ? NB[3] : NA[3]; continue; }
                if (kd === 4 || kd === 6 || kd === 3) { d[i] = crossLine ? RCol[0] : VD[0]; continue; }
                if (dHot) d[i] = RCol[3];
                else if (F.pixHi[i]) d[i] = Math.sin(F.pixZ[i] * 11 - t32 + pb * 1.6) > 0.45 ? RCol[4] : RCol[2];
                else d[i] = crossLine ? RCol[1] : VD[1];
              }
            }
            // Razor-crisp hard-light wireframe vector tulips in foreground
            for (const p of F.plants) {
              const sc = p.z * 1.25, cls = sc < 0.62 ? 0 : sc < 0.86 ? 1 : sc < 1.1 ? 2 : 3, hd = HEADS[cls];
              let lean = Math.sin(t * 2.0 - p.X0 * 0.05) * sc * 0.6;
              if (drag && (p.x - px) * (p.x - px) + (p.y - py) * (p.y - py) < 81) lean += (p.x >= px ? 1 : -1) * 2.4;
              const bx = Math.round(p.x), by = Math.round(p.y), tx = Math.round(p.x + lean), ty = by - Math.round(1 + sc * 4.2);
              const C5 = p.col;
              X.line(g, bx, by, tx, ty, C5[2]);
              const hot = (guOn && Math.abs(Math.hypot(tx - gustX, ty - gustY) - guR) < 5) || (drag && (tx - px) * (tx - px) + (ty - py) * (ty - py) < 81);
              K.blit(g, hd, tx - (hd.w >> 1), ty - hd.h + 1, hot ? p._m1 : p._m0, false);
            }
            // Digital spark cascades & rail flashes
            if (puK === 'Spark Cascade' || puK === 'Rail Racers') {
              for (const sn of sparkNodes) {
                const ph = (t * 2.2 + sn.ph) % 1;
                if (ph < 0.45) {
                  const sx = sn.x, sy = Math.round(sn.y - ph * 10);
                  const sc = ((sn.x + sn.y) & 1) ? NA[4] : NB[4];
                  put(g, sx, sy, sc);
                  if (puK === 'Spark Cascade') { put(g, sx - 1, sy, NA[2]); put(g, sx + 1, sy, NB[2]); }
                }
              }
            }
            for (const tr of trail) {
              const age = t - tr.born;
              if (age < 0.65) { const rx = Math.round(tr.x), ry = Math.round(tr.y); put(g, rx, ry, age < 0.2 ? NB[4] : NA[3]); }
            }
            for (const pt of petals) { const age = t - pt.born; if (age >= 0 && age < pt.life) put(g, Math.round(pt.x + pt.vx * age), Math.round(pt.y + pt.vy * age), pt.c); }
            if (drag) {
              const rx = Math.round(px), ry = Math.round(py);
              put(g, rx, ry, NB[4]); put(g, rx - 1, ry, NA[3]); put(g, rx + 1, ry, NA[3]); put(g, rx, ry - 1, NB[3]); put(g, rx, ry + 1, NB[3]);
            }
          };
        }

        // --- LEG 2: Moonlit Biolume ---
        {
          const glK = wpick(LR, [['Cerulean Pulse', 1], ['Amethyst Bloom', 1], ['Lantern Gold', 1]]);
          const skyK = wpick(LR, [['Starfield', 1], ['Lunar Halo', 1], ['Aurora Veil', 1]]);
          const drK = wpick(LR, [['Rising Spores', 1], ['Firefly Swarm', 1], ['Meteor Shower', 1]]);
          T(g, 'Glow', glK); T(g, 'Sky', skyK); T(g, 'Drift', drK);
          const SKY = ramp('#080c20 #0e1634 #16224a #203062 #2a407a');
          const GLOW = {
            'Cerulean Pulse': { A: ramp('#103860 #1c6ca2 #36a8d8 #7ce0f6 #d6f8ff'), B: ramp('#361858 #642c9c #9c52dc #cf8ef8 #f0d4ff'), C: ramp('#144a58 #248088 #44bcc0 #82e8e4 #d4faf6') },
            'Amethyst Bloom': { A: ramp('#4a144e #862486 #c648b8 #f086dc #ffd0f4'), B: ramp('#1c2a70 #3452b4 #5c88ea #9cc0fc #dcecff'), C: ramp('#6e2438 #ae4058 #e46c7c #f8a6aa #ffe0e0') },
            'Lantern Gold':   { A: ramp('#643012 #a85a1c #e2922c #fcc65c #fff0a8'), B: ramp('#5e1834 #9e2c52 #d85272 #f68ea4 #ffd0dc'), C: ramp('#183a68 #2a66a8 #4c9ee0 #8cd2f8 #d8f2ff') },
          }[glK];
          const lSeq = ['A', 'B', 'C', 'A', 'B', 'C', 'A', 'B', 'C', 'A', 'B', 'C'];
          const leafN = ramp('#0e182e #182a48 #263e64 #385884'), soilN = ramp('#0c0e1c #14182a');
          const F = buildField(lHy, lF0, lVx, lSw, lBo, lSeq, GLOW, lSeed);
          const bg = new Uint32Array(n * n), g0 = { n, d: bg };
          K.bands(g0, 0, lHy + 2, SKY);
          const mx = lMarkX > n * 0.5 ? 11 : n - 12;
          if (skyK === 'Lunar Halo') {
            K.ell(g0, mx, 8, 8.5, 8.5, (x, y, nx, ny) => mix(bg[y * n + x], GLOW.A[3], (1 - Math.hypot(nx, ny)) * 0.25));
            drawMoon(g0, mx, 8, 3.8, hx('#eef6ff'), SKY[0], false);
          } else if (skyK === 'Starfield') {
            drawMoon(g0, mx, 7, 3.4, hx('#eef6ff'), SKY[0], true);
          }
          // Dark silhouetted horizon & warm-windowed landmark
          for (let x = 0; x < n; x++) { const h = 1 + Math.round(1.5 + Math.sin(x * 0.35 + lSeed)); for (let y = lHy - h; y <= lHy; y++) put(g0, x, y, hx('#10162a')); }
          const fx = Math.round(lMarkX);
          if (!lHasMill) {
            for (let y = lHy - 9; y <= lHy; y++) for (let x = -4; x <= 4; x++) if (y >= lHy - 9 + Math.abs(x) * 1.1) put(g0, fx + x, y, hx('#141a30'));
            put(g0, fx - 1, lHy - 3, hx('#ffd86a')); put(g0, fx, lHy - 3, hx('#ffd86a')); put(g0, fx + 2, lHy - 2, hx('#ffb848'));
          }
          for (let x = 0; x < n; x++) {
            for (let y = lHy + 1; y < lF0; y++) bg[y * n + x] = y === lRoad ? hx('#1e2640') : hx('#12182c');
          }
          const stars = Array.from({ length: 20 }, (_, k) => ({ x: Math.floor(hash(k, 1, lSeed) * n), y: Math.floor(hash(k, 2, lSeed) * lHy), ph: hash(k, 3, lSeed) * TAU }));
          const spores = Array.from({ length: 18 }, (_, k) => ({ x: LR.range(0, n), y: LR.range(lF0 - 4, n), vy: LR.range(1.6, 3.4), ph: k * 1.3, c: (k & 1) ? GLOW.A[4] : GLOW.B[4] }));
          return (t) => {
            for (const tp of g.input.taps()) {
              gustT = t; gustX = tp.x * n; gustY = tp.y * n; spinBoost += 1.8;
              for (let k = 0; k < 12; k++) petals.push({ x: gustX, y: gustY, vx: (hash(burstSeq, k, 1) - 0.5) * 12, vy: -3 - hash(burstSeq, k, 2) * 8, born: t, life: 1.3, c: (k & 1) ? GLOW.A[4] : GLOW.B[4] });
              burstSeq++;
            }
            const drag = g.input.down && g.input.inside, px = g.input.x * n, py = g.input.y * n;
            if (drag && (Math.floor(t * 12) & 1) === 0) petals.push({ x: px, y: py, vx: (hash(burstSeq++, 5, 1) - 0.5) * 6, vy: -4 - hash(burstSeq, 6, 1) * 4, born: t, life: 1.0, c: GLOW.A[4] });
            while (petals.length > 44) petals.shift();
            d.set(bg);
            if (skyK === 'Aurora Veil') {
              for (let x = 0; x < n; x++) {
                const ay = Math.round(7 + Math.sin(x * 0.16 + t * 0.9 + lSeed) * 2.8);
                for (let k = 0; k < 4; k++) if (ay - k >= 0 && ay - k < lHy) d[(ay - k) * n + x] = mix(d[(ay - k) * n + x], GLOW.A[3 - Math.min(2, k)], 0.45);
              }
            }
            for (const st of stars) if (Math.sin(t * 3 + st.ph) > 0) put(g, st.x, st.y, hx('#d8e8ff'));
            if (drK === 'Meteor Shower') {
              const mt = (t * 0.8) % 2.2;
              if (mt < 0.9) { const cx = Math.round(6 + mt * 38), cy = Math.round(2 + mt * 10); put(g, cx, cy, hx('#fff8dc')); put(g, cx - 1, cy - 1, GLOW.A[3]); put(g, cx - 2, cy - 1, GLOW.A[2]); }
            }
            if (lHasMill) {
              drawWindmill(g, lMarkX, lHy, [hx('#121628'), hx('#1c223c'), hx('#283254')], [hx('#121628'), hx('#242c4a'), hx('#343e64')], [GLOW.A[2], GLOW.A[3]], t, spinBoost);
              put(g, Math.round(lMarkX), lHy - 4, hx('#ffd86a'));
            }
            // Lantern-lit cyclist gliding on the night dyke
            const rx = Math.round(((t * 3.2 + 16) % (n + 16)) - 8);
            put(g, rx, lRoad - 1, hx('#141828')); put(g, rx + 2, lRoad - 1, hx('#141828')); put(g, rx + 1, lRoad - 3, GLOW.B[3]);
            put(g, rx + 3, lRoad - 2, hx('#fff0a0')); put(g, rx + 4, lRoad - 2, mix(hx('#fff0a0'), SKY[2], 0.5));
            // Bioluminescent perspective field pulsing in waves
            const gu = t - gustT;
            for (let y = lF0; y < n; y++) for (let x = 0; x < n; x++) {
              const i = y * n + x, kd = F.pixKind[i];
              if (kd === 0 || kd === 1) { d[i] = soilN[kd]; continue; }
              if (kd === 4 || kd === 6) { d[i] = leafN[kd === 6 ? 1 : 0]; continue; }
              const TC = GLOW[lSeq[F.pixBand[i]]];
              const gPulse = gu > 0 && gu < 2.2 ? Math.max(0, 1 - Math.abs(Math.hypot(x - gustX, y - gustY) - gu * 22) * 0.22) : 0;
              const dPulse = drag && Math.hypot(x - px, y - py) < 8 ? 1.2 : 0;
              const pulse = Math.sin(F.pixZ[i] * 10 - t * 2.6 + F.pixBand[i] * 1.4) + gPulse * 1.8 + dPulse;
              d[i] = kd === 3 ? leafN[0] : pulse > 0.7 ? TC[4] : pulse > 0.05 ? TC[3] : TC[2];
            }
            // Glowing foreground bioluminescent tulips
            for (const p of F.plants) {
              const sc = p.z * 1.25, cls = sc < 0.62 ? 0 : sc < 0.86 ? 1 : sc < 1.1 ? 2 : 3, hd = HEADS[cls];
              let lean = Math.sin(t * 1.8 - p.X0 * 0.06 - p.z * 3) * sc * 1.1;
              if (drag && Math.hypot(p.x - px, p.y - py) < 9) lean += (p.x >= px ? 1 : -1) * 2.6;
              const bx = Math.round(p.x), by = Math.round(p.y), tx = Math.round(p.x + lean), ty = by - Math.round(1 + sc * 4.2);
              X.line(g, bx, by, tx, ty, (x, y) => put(g, x, y, leafN[2]));
              const C5 = p.col, bright = Math.sin(t * 2.6 - p.z * 5 + p.ph) > 0.2 || (drag && Math.hypot(tx - px, ty - py) < 9);
              K.blit(g, hd, tx - (hd.w >> 1), ty - hd.h + 1, { h: C5[4], a: bright ? C5[4] : C5[3], b: bright ? C5[3] : C5[2], c: C5[1] }, false);
            }
            for (const sp of spores) {
              const sx = Math.round(sp.x + Math.sin(t * 1.5 + sp.ph) * 2.5), sy = Math.round(((sp.y - sp.vy * t) % n + n) % n);
              if (drK !== 'Firefly Swarm' || Math.sin(t * 4 + sp.ph) > -0.2) put(g, sx, sy, sp.c);
            }
            for (const pt of petals) { const age = t - pt.born; if (age >= 0 && age < pt.life) put(g, Math.round(pt.x + pt.vx * age), Math.round(pt.y + pt.vy * age), pt.c); }
          };
        }
      }

      // ================= STANDARD EDITION (TULIP FIELD) =================
      const rf = rareOf(g, 'Tulip Field', 'Golden Tulip', 'Hot Air Balloon');
      T(g, 'Light', lightK); T(g, 'Bands', bandK); T(g, 'Horizon', farK); T(g, 'Road', roadK); T(g, 'Sky', skyAccK); T(g, 'Rare Find', rf.label);
      const C = FIELD_LIGHT[lightK], Lt = { key: hx(C.key), amb: hx(C.amb), sh: C.sh, lt: C.lt }, sun = C.sun;
      const skyCols = ramp(C.sky), cloudSh = hx(C.cloud[0]), cloudLit = hx(C.cloud[1]);
      const TR = {}; for (const k in TULIP) TR[k] = under(ramp(TULIP[k]), Lt);
      const leaf = under(ramp('#16301e #22462a #325e34 #487a40 #649650'), Lt);
      const soil = under(ramp('#3a2a24 #523c2e #6a503a #80664a'), Lt);
      const grassR = under(ramp('#2e4a22 #44682a #5e8634 #7ea444 #a2c060'), Lt);
      const roadR = under(ramp('#4a4448 #6a6264 #8a8280'), Lt);
      const brick = under(ramp('#5a2a26 #84402e #a85a3e #c47a54'), Lt);
      const roof = under(ramp('#2a2a36 #3c3c4a #565466 #6e6c7e'), Lt);
      const treeR = ramp(C.far).map(c => mix(c, hx(C.haze), 0.2)), haze = hx(C.haze), ink = hx('#1e2228');

      // Precompute sky & static horizon
      const skyBg = new Uint32Array(n * n);
      K.bands({ n, d: skyBg }, 0, hy + 2, skyCols);
      if (C.sunDisc) drawMoon({ n, d: skyBg }, farmX < n * 0.5 ? n - 12 : 12, hy - 5, 4.2, hx('#fff4c4'), skyCols[4], false);
      if (skyAccK === 'Rainbow') drawRainbow({ n, d: skyBg }, n * 0.5, hy + 7, 24, hy + 1, 0.42);

      const bg = new Uint32Array(n * n), mask = new Uint8Array(n * n), g0 = { n, d: bg };
      const set = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < n && y < n) { bg[y * n + x] = c; mask[y * n + x] = 1; } };
      for (let x = 0; x < n; x++) { const h = 1 + Math.round(1.5 + 1.2 * Math.sin(x * 0.4 + seed) + hash(x >> 1, 3, seed) * 1.5); for (let y = hy - h; y <= hy; y++) set(x, y, mix(treeR[y === hy - h ? 1 : 0], haze, 0.45)); }
      const tree = (x, base, r, tall) => {
        const cy = base - (tall ? r * 2.2 : r * 1.3);
        for (let y = Math.round(cy); y <= base; y++) set(x, y, mix(treeR[0], ink, 0.3));
        K.ell(g0, x, cy, r * (tall ? 0.62 : 1), tall ? r * 2 : r, (xx, yy, nx, ny) => { mask[yy * n + xx] = 1; const l = nx * sun * -0.7 - ny * 0.6; return mix(treeR[l > 0.25 ? 1 : 0], ink, l < -0.4 ? 0.25 : 0); });
      };
      if (farK === 'Farmhouse') {
        const fx = Math.round(farmX), base = hy, side = farmX < n / 2 ? 1 : -1, bx0 = fx + side * 6;
        for (let y = base - 6; y <= base; y++) for (let x = -5; x <= 5; x++) { const top = base - 6 + Math.abs(x) * 0.5; if (y >= top) set(bx0 + x, y, y < base - 3 ? roof[(x * sun) < 0 ? 2 : 1] : mix(brick[1], haze, 0.15)); }
        for (let y = base - 10; y <= base; y++) for (let x = -4; x <= 4; x++) {
          const ridge = base - 10 + Math.abs(x) * 1.25; if (y < ridge) continue;
          set(fx + x, y, y <= base - 5 ? roof[x * sun < 0 ? 3 : x === 0 ? 2 : 1] : brick[x * sun < 0 ? 3 : 2]);
        }
        set(fx + 2, base - 10, roof[0]); set(fx + 2, base - 11, roof[0]);
        const win = hx('#f2eee0'), glass = hx('#3a4a5e'), wx = -3 * side;
        set(fx + wx, base - 4, win); set(fx + wx + 1, base - 4, win); set(fx + wx, base - 3, win); set(fx + wx + 1, base - 3, glass);
        for (let y = base - 3; y <= base; y++) set(fx + side * 2, y, hx('#2e5a3c'));
        tree(fx - side * 8, base, 3.4, 0); tree(fx - side * 12, base, 2.4, 1);
      } else if (farK === 'Poplar Lane') {
        const x0 = R.range(4, 10), cnt = R.int(6, 9);
        for (let i = 0; i < cnt; i++) tree(x0 + i * R.range(4.4, 5.4), hy, R.range(2.2, 2.8), 1);
      } else if (farK === 'Glasshouse') {
        const gx0 = Math.round(cl(farmX, 14, n - 18));
        const glLit = hx('#e4f2f8'), glMid = hx('#98bcd0'), glDark = hx('#4e6e84');
        for (let k = 0; k < 3; k++) {
          const cx = gx0 + (k - 1) * 7;
          for (let y = hy - 5; y <= hy; y++) for (let x = -3; x <= 3; x++) {
            const top = hy - 5 + Math.abs(x) * 0.7; if (y < top) continue;
            set(cx + x, y, x === -3 || x === 3 ? glDark : (x * sun < 0 && y < hy - 2) ? glLit : glMid);
          }
        }
        for (let y = hy - 11; y <= hy; y++) { set(gx0 + 11, y, brick[1]); set(gx0 + 12, y, brick[0]); }
      } else {
        // Windmill trees beside mill
        const side = farmX < n / 2 ? 1 : -1;
        tree(farmX - side * 10, hy, 3.0, 0); tree(farmX + side * 11, hy, 2.5, 1);
      }
      // Dyke + road (or blue canal for Canal Boat!)
      for (let x = 0; x < n; x++) {
        set(x, hy + 1, grassR[3]); set(x, hy + 2, grassR[2]);
        if (roadK === 'Canal Boat') {
          set(x, road - 1, mix(skyCols[2], hx('#2a5888'), 0.35));
          set(x, road, mix(skyCols[1], hx('#224a76'), 0.45));
          set(x, road + 1, mix(skyCols[3], hx('#3c72a4'), 0.3));
        } else {
          set(x, road - 1, roadR[2]); set(x, road, roadR[1]);
          set(x, road + 1, grassR[(hash(x >> 1, 5, seed) < 0.4) ? 2 : 1]);
        }
        set(x, road + 2, grassR[1]);
        set(x, F0 - 1, hash(x >> 2, 9, seed) < 0.3 ? mix(skyCols[3], grassR[1], 0.3) : mix(skyCols[1], grassR[0], 0.45));
      }

      // Dyke traffic (Cyclist / Tandem / Tractor / Canal Boat)
      const L = K.layer(n);
      const riders = [];
      const coats = ['#c43a34', '#2e6ab0', '#e8b02a', '#3a8a5a', '#8a4aa0'];
      const rCount = roadK === 'Tandem' ? 2 : 1;
      for (let k = 0; k < rCount; k++) riders.push({ dir: g.home ? 1 : k ? riders[0].dir : R.sign(), v: R.range(2.4, 3.4), off: g.home && !k ? 36 : k ? riders[0].off + 11 : R.range(0, 40), coat: under(ramp(coats[R.int(0, 4)]).concat([]), Lt), basket: R.bool(0.65), hat: R.bool(0.4) });
      if (g.home) { riders[0].coat = [hx('#2a4e8a'), hx('#3a6ab0')]; riders[0].basket = true; }
      const skin = hx('#c08a6a'), hair = hx('#5a3a2a'), trouser = hx('#2e3446'), tyre = hx('#26262c'), frameC = hx('#3a3a44'), wicker = hx('#a07a44');
      const ring = (x0, y0, r, c) => { for (let y = Math.floor(y0 - r - 1); y <= y0 + r + 1; y++) for (let x = Math.floor(x0 - r - 1); x <= x0 + r + 1; x++) { const dd = Math.hypot(x + 0.5 - x0, y + 0.5 - y0); if (dd > r - 0.6 && dd <= r + 0.4) put(L, x, y, c); } };
      const drawCyclist = (rd, t, boost) => {
        const span = n + 24, x = ((rd.off + (rd.v + boost) * t) % span + span) % span - 12, X0 = rd.dir > 0 ? x : n - x, s = rd.dir;
        const yb = road + 0.5, wr = 1.9, rh = [X0 - s * 3.2, yb - wr], fh = [X0 + s * 3.2, yb - wr], bb = [X0 - s * 0.4, yb - wr + 0.3];
        const seat = [X0 - s * 1.4, yb - 5.4], bar = [X0 + s * 2.4, yb - 5.8], sh = [X0 - s * 1.0, yb - 8.2];
        ring(rh[0], rh[1], wr, tyre); ring(fh[0], fh[1], wr, tyre);
        const sa = rd.v * t / wr * s;
        for (const w of [rh, fh]) put(L, Math.floor(w[0] + Math.cos(sa) * 1), Math.floor(w[1] + Math.sin(sa) * 1), hx('#9a9aa4'));
        stroke(L, rh[0], rh[1], bb[0], bb[1], 1, frameC); stroke(L, bb[0], bb[1], seat[0], seat[1], 1, frameC); stroke(L, seat[0], seat[1] + 1, bar[0], bar[1] + 1, 1, frameC); stroke(L, bar[0], bar[1], fh[0], fh[1], 1, frameC);
        const pa = rd.v * t * 1.2, p1 = [bb[0] + Math.cos(pa) * 1.3 * s, bb[1] + Math.sin(pa) * 1.3], p2 = [bb[0] - Math.cos(pa) * 1.3 * s, bb[1] - Math.sin(pa) * 1.3];
        for (const [pp, near] of [[p2, 0], [p1, 1]]) { const kx = (seat[0] + pp[0]) / 2 + s * 1.1, ky = (seat[1] + pp[1]) / 2 - 0.4; stroke(L, seat[0], seat[1], kx, ky, 1, near ? trouser : mix(trouser, ink, 0.4)); stroke(L, kx, ky, pp[0], pp[1], 1, near ? trouser : mix(trouser, ink, 0.4)); }
        const coat = rd.coat;
        stroke(L, seat[0], seat[1] - 0.5, sh[0], sh[1], 2, coat[1]); stroke(L, seat[0] + (s < 0 ? -1 : 0), seat[1] - 0.5, sh[0] + (s < 0 ? -1 : 0), sh[1], 1, coat[0]);
        stroke(L, sh[0] + s * 0.8, sh[1] + 0.6, bar[0], bar[1], 1, coat[1]);
        const hxx = Math.round(sh[0] + s * 0.3), hyy = Math.round(sh[1] - 2);
        rect(L, hxx - 1 + (s > 0 ? 1 : 0), hyy, 2, 2, skin); rect(L, hxx - 1 + (s > 0 ? 0 : 1), hyy, 1, 2, hair); rect(L, hxx - 1, hyy - 1, 2, 1, rd.hat ? coat[0] : hair);
        if (rd.basket) { rect(L, bar[0] + (s > 0 ? 0 : -2), bar[1] + 1, 3, 2, wicker); put(L, bar[0] + (s > 0 ? 0 : -2), bar[1], TR.Red[3]); put(L, bar[0] + (s > 0 ? 2 : 0), bar[1], TR.Yellow[3]); put(L, bar[0] + (s > 0 ? 1 : -1), bar[1] - 1, TR.Pink[3]); }
        commitBox(g, L, 0, X0 - 9, yb - 14, X0 + 9, yb + 2);
      };
      const drawTractor = (rd, t) => {
        const span = n + 30, x = ((rd.off + rd.v * 0.7 * t) % span + span) % span - 15, X0 = rd.dir > 0 ? x : n - x, s = rd.dir, yb = road + 0.5;
        const bodyC = TR.Red[2], bodyHi = TR.Red[3], rim = TR.Yellow[3];
        // Rear big wheel + front small wheel
        K.ell(L, X0 - s * 2, yb - 2.3, 2.3, 2.3, (xx, yy, nx, ny) => (nx * nx + ny * ny < 0.25 ? rim : tyre));
        K.ell(L, X0 + s * 3.5, yb - 1.5, 1.4, 1.4, (xx, yy, nx, ny) => (nx * nx + ny * ny < 0.2 ? rim : tyre));
        rect(L, Math.round(X0 - 2), Math.round(yb - 5.5), 6, 3, bodyC);
        rect(L, Math.round(X0 + (s > 0 ? 1 : -3)), Math.round(yb - 6), 3, 1, bodyHi);
        put(L, Math.round(X0 + s * 3.5), Math.round(yb - 7), frameC); put(L, Math.round(X0 + s * 3.5), Math.round(yb - 8), frameC);
        // Driver + towed flower crate
        rect(L, Math.round(X0 - s * 2.5), Math.round(yb - 8.5), 2, 3, rd.coat[1]); rect(L, Math.round(X0 - s * 2.5), Math.round(yb - 10), 2, 2, skin);
        const tx = Math.round(X0 - s * 9.5);
        rect(L, tx - 3, Math.round(yb - 4), 7, 2, wicker); K.ell(L, tx, yb - 1.4, 1.3, 1.3, () => tyre);
        for (let k = -2; k <= 2; k++) put(L, tx + k, Math.round(yb - 5), k & 1 ? TR.Yellow[3] : TR.Pink[3]);
        commitBox(g, L, 0, X0 - 15, yb - 12, X0 + 15, yb + 2);
      };
      const drawBoat = (rd, t) => {
        const span = n + 26, x = ((rd.off + rd.v * 0.65 * t) % span + span) % span - 13, X0 = rd.dir > 0 ? x : n - x, s = rd.dir, yb = road + 1;
        rect(L, Math.round(X0 - 6), Math.round(yb - 2), 13, 2, brick[1]);
        rect(L, Math.round(X0 - 5), Math.round(yb - 3), 11, 1, hx('#ece6d8'));
        rect(L, Math.round(X0 - s * 2 - 2), Math.round(yb - 5), 5, 2, TR.Red[2]);
        put(L, Math.round(X0 - s * 2), Math.round(yb - 4), hx('#fff4c4'));
        // Wake ripples
        put(g, Math.round(X0 - s * 8), Math.round(yb), hx('#e8f4fa'));
        if (Math.floor(t * 6) & 1) put(g, Math.round(X0 - s * 10), Math.round(yb), hx('#c4e0f0'));
        commitBox(g, L, 0, X0 - 9, yb - 7, X0 + 9, yb + 2);
      };

      const F = buildField(vy, F0, vx, SW, bandOff, seq, TR, seed);
      const clouds = [0, 1].map(() => ({ x: R.range(0, n + 30), y: R.range(3, Math.max(5, hy - 6)), w: R.range(7, 11), v: R.range(0.2, 0.4) }));
      const balloon = skyAccK === 'Balloon' ? { x: farmX < n * 0.5 ? R.range(30, 42) : R.range(8, 20), y: R.range(4, Math.max(5, hy - 6)), c1: TR.Red[3], c2: TR.Yellow[3] } : null;
      const swallows = skyAccK === 'Swallows' ? Array.from({ length: 4 }, (_, k) => ({ x: R.range(0, n), y: R.range(3, hy - 3), v: R.range(3.5, 5.5), ph: k * 1.7 })) : [];
      let gustAt = -99, gustX = n * 0.5, gustY = n * 0.65, spinBoost = 0, tapSeq = 0;
      const bursts = [];

      return (t) => {
        for (const tp of g.input.taps()) {
          gustAt = t; gustX = tp.x * n; gustY = tp.y * n; spinBoost += 1.5;
          const idx = cl(Math.floor(gustY), 0, n - 1) * n + cl(Math.floor(gustX), 0, n - 1);
          const b = F.pixBand[idx];
          const tc = b >= 0 ? TR[seq[b]] : TR.Red;
          for (let k = 0; k < 10; k++) {
            const ang = (k / 10) * TAU + hash(tapSeq, k, 1), spd = 5 + hash(k, tapSeq, 2) * 8;
            bursts.push({ x: gustX, y: gustY, vx: Math.cos(ang) * spd + 3, vy: Math.sin(ang) * spd - 5, born: t, life: 1.1, c: (k & 1) ? tc[3] : tc[4] });
          }
          tapSeq++;
        }
        const drag = g.input.down && g.input.inside, px = g.input.x * n, py = g.input.y * n;
        if (drag && (Math.floor(t * 12) & 1) === 0) {
          const idx = cl(Math.floor(py), 0, n - 1) * n + cl(Math.floor(px), 0, n - 1);
          const b = F.pixBand[idx]; const tc = b >= 0 ? TR[seq[b]] : TR.Yellow;
          bursts.push({ x: px, y: py, vx: 3 + (hash(tapSeq++, 3, 4) - 0.5) * 6, vy: -3 - hash(tapSeq, 4, 4) * 3, born: t, life: 0.85, c: tc[4] });
        }
        while (bursts.length > 48) bursts.shift();

        d.set(skyBg);
        for (const c of clouds) { const span = n + 2 * c.w + 10, x = ((c.x + c.v * t) % span + span) % span - c.w - 5; cloud(g, x, c.y, c.w, cloudSh, cloudLit, hy - 1); }
        if (balloon) {
          const bx = Math.round(balloon.x + Math.sin(t * 0.25) * 3), by = Math.round(balloon.y + Math.sin(t * 0.7) * 1.2);
          K.ell(g, bx, by, 2.5, 2.9, (xx, yy, nx) => (Math.abs(nx) < 0.36 ? balloon.c2 : balloon.c1));
          put(g, bx, by + 3, wicker); put(g, bx, by + 4, wicker);
        }
        for (const sw of swallows) {
          const sx = Math.round(((sw.x + sw.v * t) % (n + 6)) - 3), sy = Math.round(sw.y + Math.sin(t * 3 + sw.ph) * 1.5);
          const fl = Math.floor(t * 7 + sw.ph) & 1;
          put(g, sx, sy, ink); put(g, sx - 1, sy - fl, ink); put(g, sx + 1, sy - fl, ink);
        }
        for (let i = 0; i < n * n; i++) if (mask[i]) d[i] = bg[i];
        if (farK === 'Windmill') drawWindmill(g, farmX, hy, [brick[0], brick[2], brick[3]], [roof[0], roof[1], roof[2]], [hx('#3a2c24'), hx('#efe8d6')], t, spinBoost);
        if (farK === 'Glasshouse') {
          const sx = Math.round(cl(farmX, 14, n - 18)) + 11, sy = hy - 12;
          for (let k = 0; k < 3; k++) { const u = (t * 0.6 + k * 0.33) % 1; put(g, Math.round(sx + u * 5), Math.round(sy - u * 5), mix(cloudLit, skyCols[2], u * 0.6)); }
        }
        for (const rd of riders) {
          if (roadK === 'Tractor') drawTractor(rd, t);
          else if (roadK === 'Canal Boat') drawBoat(rd, t);
          else drawCyclist(rd, t, 0);
        }

        // Fast perspective beds using precomputed LUT
        const gu = t - gustAt;
        const hasGust = gu > 0 && gu < 2.6;
        const gRad = gu * 22;
        for (let y = F0; y < n; y++) {
          for (let x = 0; x < n; x++) {
            const i = y * n + x, kd = F.pixKind[i];
            if (kd === 0) { d[i] = soil[1]; continue; }
            if (kd === 1) { d[i] = soil[2]; continue; }
            if (kd === 4) { d[i] = leaf[1]; continue; }
            if (kd === 6) { d[i] = leaf[2]; continue; }
            const TC = TR[seq[F.pixBand[i]]];
            if (kd === 3) { d[i] = TC[1]; continue; }
            let wv = Math.sin(F.pixX0[i] * 0.05 + F.pixZ[i] * 9 - t * 1.4);
            if (hasGust) { const dd = Math.abs(Math.hypot(x - gustX, y - gustY) - gRad); if (dd < 5) wv += (1 - dd / 5) * 1.8; }
            if (drag && Math.hypot(x - px, y - py) < 8) wv += 1.6;
            if (C.storm && Math.abs(x - n * 0.5) < 12) wv += 0.65;
            d[i] = (wv > 0.8 || F.pixHi[i]) ? TC[3] : TC[2];
          }
        }
        // Foreground nodding tulips
        for (const p of F.plants) {
          const sc = p.z * 1.25, cls = sc < 0.62 ? 0 : sc < 0.86 ? 1 : sc < 1.1 ? 2 : 3, hd = HEADS[cls];
          const stemH = Math.round(1 + sc * 4.2);
          let lean = (Math.sin(t * 1.9 - p.X0 * 0.06 - p.z * 3) * 0.55 + Math.sin(t * 0.7 + p.z * 2) * 0.3) * sc * 1.3;
          if (hasGust) { const dd = Math.hypot(p.x - gustX, p.y - gustY); if (Math.abs(dd - gRad) < 7) lean += (p.x >= gustX ? 1 : -1) * 2.5 * sc; }
          if (drag) { const dd = Math.hypot(p.x - px, p.y - py); if (dd < 11) lean += (p.x >= px ? 1 : -1) * (1 - dd / 11) * 4.2; }
          const bx = Math.round(p.x), by = Math.round(p.y), tx = Math.round(p.x + lean), ty = by - stemH;
          if (cls > 0) { put(g, bx - 1, by, leaf[3]); put(g, bx + 1, by, leaf[2]); if (cls > 1) { put(g, bx - 2, by - 1, leaf[3]); put(g, bx + 2, by - 1, leaf[1]); put(g, bx - 1, by - 1, leaf[2]); put(g, bx + 1, by - 1, leaf[1]); } }
          X.line(g, bx, by, tx, ty, (x, y) => put(g, x, y, leaf[cls > 1 ? 3 : 2]));
          const C5 = p.col, flip = sun > 0;
          K.blit(g, hd, tx - (hd.w >> 1), ty - hd.h + 1, { h: C5[4], a: C5[3], b: C5[2], c: C5[1] }, flip);
        }
        for (const b of bursts) {
          const age = t - b.born; if (age < 0 || age > b.life) continue;
          put(g, Math.round(b.x + b.vx * age), Math.round(b.y + b.vy * age + 5 * age * age), b.c);
        }
        // Rare Find overlays
        if (rf.tier === 1) {
          // Rare · Golden Tulip: prized gleaming heirloom golden tulip standing tall in the foreground with sparkling aura!
          const gx1 = cl(Math.round(n * 0.52), 8, n - 9), gy1 = n - 2;
          const sway = Math.round(Math.sin(t * 1.9) * 1.2);
          const gD = hx('#9a640c'), gM = hx('#e4a820'), gL = hx('#ffdc4e'), gH = hx('#fff8bc');
          // sturdy stem & twin leaves
          X.line(g, gx1, gy1, gx1 + sway, gy1 - 10, (x, y) => put(g, x, y, leaf[3]));
          put(g, gx1 - 1, gy1 - 2, leaf[4]); put(g, gx1 - 2, gy1 - 4, leaf[3]); put(g, gx1 - 3, gy1 - 5, leaf[4]);
          put(g, gx1 + 1, gy1 - 2, leaf[2]); put(g, gx1 + 2, gy1 - 4, leaf[3]); put(g, gx1 + 3, gy1 - 6, leaf[4]);
          // crowned golden tulip cup (5x5)
          const tx1 = gx1 + sway, ty1 = gy1 - 11;
          rect(g, tx1 - 2, ty1 - 3, 5, 4, gM);
          put(g, tx1 - 2, ty1 - 4, gL); put(g, tx1, ty1 - 4, gH); put(g, tx1 + 2, ty1 - 4, gL);
          put(g, tx1 - 1, ty1 - 3, gH); put(g, tx1, ty1 - 2, gL);
          put(g, tx1 - 2, ty1, gD); put(g, tx1 + 2, ty1, gD); put(g, tx1, ty1 + 1, gD);
          // animated 4-point golden sparkle glints
          const sp = Math.floor(t * 4) % 3;
          const sx1 = tx1 + (sp === 0 ? -4 : sp === 1 ? 4 : 0), sy1 = ty1 + (sp === 2 ? -6 : -3);
          put(g, sx1, sy1, WHITE); put(g, sx1 - 1, sy1, gH); put(g, sx1 + 1, sy1, gH); put(g, sx1, sy1 - 1, gH); put(g, sx1, sy1 + 1, gH);
        } else if (rf.tier === 2) {
          // Secret · Hot Air Balloon: striped crimson-and-gold vintage balloon drifting gently across the open spring sky!
          const bx1 = cl(Math.round((farmX < n * 0.5 ? n * 0.68 : n * 0.3) + Math.sin(t * 0.32) * 8), 8, n - 9);
          const by1 = cl(Math.round(Math.min(hy - 9, 9) + Math.sin(t * 1.1) * 1.6), 5, Math.max(6, hy - 7));
          const rC = hx('#d8323c'), rD = hx('#8c1a24'), gC = hx('#f8ca44'), crC = hx('#fff4dc'), wkC = hx('#7a4e2a');
          // balloon envelope (7x6 rounded pear)
          for (let dy1 = -3; dy1 <= 2; dy1++) {
            const hw = dy1 === -3 ? 2 : dy1 <= 0 ? 3 : dy1 === 1 ? 2 : 1;
            for (let dx1 = -hw; dx1 <= hw; dx1++) {
              const stripe = ((dx1 + 4) % 2 === 0);
              const col = dx1 === -hw && dy1 < 1 ? crC : stripe ? (dx1 > 1 ? rD : rC) : gC;
              put(g, bx1 + dx1, by1 + dy1, col);
            }
          }
          // burner glow flicker & wicker basket
          const burn = (Math.floor(t * 2.5) % 4) === 0;
          put(g, bx1, by1 + 3, burn ? WHITE : hx('#52484c'));
          if (burn) { put(g, bx1 - 1, by1 + 2, hx('#ffe27a')); put(g, bx1 + 1, by1 + 2, hx('#ffe27a')); }
          rect(g, bx1 - 1, by1 + 4, 3, 2, wkC);
          put(g, bx1 - 1, by1 + 4, hx('#a87444'));
        }
      };
    },
  });

  // =========================================================================
  // 3. BIRD'S NEST
  // =========================================================================
  const NEST_LIGHT = {
    Morning:       { sky: '#4c7eb8 #6092c8 #7aa8d4 #96bee0', bokeh: 0.56, key: '#fff0c8', amb: '#48669c', sh: 0.14, lt: 0.12, sun: -1 },
    Noon:          { sky: '#386eb4 #4c84c6 #649ad4 #80b2de', bokeh: 0.54, key: '#fff8e0', amb: '#3c5a94', sh: 0.12, lt: 0.08, sun: 1 },
    Evening:       { sky: '#586298 #807ca8 #b092a4 #d8b298', bokeh: 0.56, key: '#ffc480', amb: '#5c4c88', sh: 0.20, lt: 0.20, sun: 1 },
    'Rain Shower': { sky: '#3c4c68 #4e607c #647692 #7e90a8', bokeh: 0.52, key: '#d4e2f0', amb: '#384664', sh: 0.24, lt: 0.10, sun: -1, rain: true },
    'Dawn Mist':   { sky: '#6876aa #968eb4 #c6a8ac #ecc8a4', bokeh: 0.58, key: '#ffe0a8', amb: '#645c90', sh: 0.16, lt: 0.18, sun: -1, rays: true },
  };
  const FLOWER = {
    Apple:  '#9a6274 #c88e9e #e6bcc2 #fae6de',
    Cherry: '#9a4a68 #d07a9a #eaa6c0 #f8d0de',
    Pear:   '#8a8a88 #c4c2bc #e8e6de #fafaf2',
  };
  const PARENT = {
    Robin:     { body: '#4e3e2c #6e5a3e #8a7452', breast: '#a8441e #d2662c #ec8a48', wing: '#45362a #5e4c38', beak: '#2a2222', belly: '#d8ccb4' },
    Bluebird:  { body: '#224688 #3668b4 #5c92dc', breast: '#a44828 #ce683c #ea8e58', wing: '#1c3a74 #325ea4', beak: '#282632', belly: '#e4ded2' },
    Goldfinch: { body: '#b88e1c #e2b82c #fae058', breast: '#c49c24 #ecc838 #fce868', wing: '#26242c #3c3844', beak: '#d4b48c', belly: '#f4e898', bar: '#f6f2e4' },
    Blackbird: { body: '#1e1a24 #2e2a36 #464050', breast: '#1e1a24 #2e2a36 #464050', wing: '#18141e #2a2632', beak: '#e8a024', belly: '#2e2a36', ring: '#e8b03a' },
    Thrush:    { body: '#5a4632 #7a6246 #96805e', breast: '#b49a6a #d8c294 #eee0bc', wing: '#4e3c2c #6a5440', beak: '#3a2e26', belly: '#eee0bc', spots: '#3e2e22' },
  };
  const BLOOM = K.spr(['.ha..', 'haaab', '.acab', '.bab.', '..b..']);

  add({
    name: "Bird's Nest", countTraits: ["Parent","Clutch","Rare Find"], seed: 0, sizes: [50], fps: 12,
    interactive: 'Tap an egg to crack and hatch it early, tap the nest to make chicks cheep and call the parent, or hold and drag a berry lure.',
    recipe: 'A nest in a blossoming branch fork, cherry arch, mossy oak or pine cradle: eggs wobble, crack and hatch into fluffy chicks with gaping beaks while a parent bird brings worms. Tap eggs to hatch early or summon the parent; hold and drag a berry to steer the chicks.',
    make(R, U, g) {
      const { n, d } = g;
      const leg = legOf(g, "Bird's Nest", ['Jeweled Egg', 'Pulsar Cradle', 'Ember Phoenix']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');

      // Standard parameters drawn unconditionally
      const lightK = wpickH(R, g, 'Morning', [['Morning', 32], ['Noon', 22], ['Evening', 20], ['Rain Shower', 14], ['Dawn Mist', 12]]);
      const branchK = wpickH(R, g, 'Apple Fork', [['Apple Fork', 32], ['Cherry Arch', 24], ['Mossy Oak', 22], ['Pine Cradle', 22]]);
      const parK = wpickH(R, g, 'Robin', [['Robin', 30], ['Bluebird', 24], ['Goldfinch', 20], ['Blackbird', 14], ['Thrush', 12]]);
      const clutchK = wpickH(R, g, 'Robin Blue', [['Robin Blue', 34], ['Cream Speckled', 26], ['Rose Dappled', 22], ['Quad Clutch', 18]]);
      const visK = wpickH(R, g, 'Petals', [['Petals', 40], ['Ladybug', 24], ['Bumblebee', 20], ['Dewdrops', 16]]);
      const seed = R.int(1, 9999);
      const side = g.home ? -1 : R.sign();
      const cx = g.home ? 25 : R.range(22, 28), cy = g.home ? 30 : R.range(28, 32);
      const perch = g.home ? 1 : R.sign();
      const ne = clutchK === 'Quad Clutch' ? 4 : 3;

      const L = K.layer(n);

      // Shared limb drawer
      const drawLimb = (buf, pts, w0, w1, barkR, sunDir, sd) => {
        const segs = []; let tot = 0;
        for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); segs.push(l); tot += l; }
        let acc = 0;
        for (let i = 1; i < pts.length; i++) {
          const [ax, ay] = pts[i - 1], [bx2, by2] = pts[i], l = segs[i - 1];
          for (let q = 0; q <= l; q += 0.4) {
            const u = (acc + q) / tot, r = w0 + (w1 - w0) * u, x = ax + (bx2 - ax) * q / l, y = ay + (by2 - ay) * q / l;
            const tx = (bx2 - ax) / l, ty = (by2 - ay) / l, nx0 = -ty, ny0 = tx, up = ny0 < 0 ? 1 : -1;
            for (let yy = Math.floor(y - r - 1); yy <= y + r + 1; yy++) for (let xx = Math.floor(x - r - 1); xx <= x + r + 1; xx++) {
              if (xx < 0 || yy < 0 || xx >= n || yy >= n) continue;
              const dx = xx + 0.5 - x, dy = yy + 0.5 - y; if (dx * dx + dy * dy > r * r) continue;
              const o = (dx * nx0 + dy * ny0) * up / r, lit = o * 0.8 + (dx * -sunDir * 0.3) / r;
              let k = lit < -0.45 ? 0 : lit < 0.05 ? 1 : lit < 0.5 ? 2 : 3;
              if (k > 0 && k < 3 && hash(Math.round(xx * 0.5 + yy), Math.round(yy - xx * 0.3), sd) < 0.12) k--;
              buf[yy * n + xx] = barkR[cl(k, 0, barkR.length - 1)];
            }
          }
          acc += l;
        }
      };

      // Shared nest bowl builder (back & front buffers)
      const buildNest = (cx0, cy0, nestR, sunDir, sd, rng, emberGlow) => {
        const RX = 17, RY = 5, DEEP = 11;
        const back = new Uint32Array(n * n), front = new Uint32Array(n * n);
        const weave = (x, y, k) => {
          const s1 = ((x + y * 2) % 5 + 5) % 5, s2 = ((x * 2 - y) % 7 + 7) % 7;
          if (s1 === 0) k -= 1; else if (s2 === 0) k += 1;
          if (emberGlow && hash(x, y, sd + 19) < 0.14) return emberGlow;
          if (hash(x, y, sd + 5) < 0.12) k += hash(y, x, sd) < 0.5 ? 1 : -1;
          return nestR[cl(k, 0, nestR.length - 1)];
        };
        for (let y = Math.floor(cy0 - RY - 1); y <= cy0 + DEEP + 1; y++) for (let x = Math.floor(cx0 - RX - 1); x <= cx0 + RX + 1; x++) {
          if (x < 0 || y < 0 || x >= n || y >= n) continue;
          const dx = (x + 0.5 - cx0) / RX, dy = (y + 0.5 - cy0) / RY, rim = dx * dx + dy * dy, i = y * n + x;
          if (rim <= 1 && y + 0.5 <= cy0 + 0.4) back[i] = rim > 0.5 ? weave(x, y, dy < -0.6 ? 4 : 3) : nestR[0];
          else if (rim <= 1) back[i] = rim > 0.62 ? 0 : nestR[0];
          const fe = cy0 + RY * Math.sqrt(Math.max(0, 1 - dx * dx)) - 0.6, bw = RX * Math.sqrt(Math.max(0, 1 - Math.pow((y + 0.5 - cy0) / DEEP, 2)));
          if (Math.abs(x + 0.5 - cx0) <= bw && y + 0.5 >= fe) {
            const v = (y + 0.5 - fe) / (cy0 + DEEP - fe + 0.01);
            let k = y + 0.5 - fe < 1.2 ? 4 : v < 0.35 ? 3 : v < 0.7 ? 2 : 1;
            if ((x + 0.5 - cx0) * sunDir > bw * 0.55) k--;
            front[i] = weave(x, y, k);
          } else if (rim <= 1 && y + 0.5 > cy0 + 0.4 && !front[i]) back[i] = nestR[0];
        }
        for (let k = 0; k < 7; k++) {
          const a = rng.range(0.1, Math.PI - 0.1), ex = cx0 + Math.cos(a) * RX * 0.95, ey = cy0 + Math.sin(a) * DEEP * 0.9 - 1, l = rng.range(2.5, 4.5), ang = a + rng.range(-0.6, 0.6);
          X.line({ n, d: front }, ex, ey, ex + Math.cos(ang) * l, ey + Math.sin(ang) * l, (x, y) => { if (x >= 0 && y >= 0 && x < n && y < n) front[y * n + x] = nestR[k & 1 ? 1 : 3]; });
        }
        return { back, front };
      };

      // Shared parent bird, chick, and egg renderers parameterized by palette theme
      const makeActors = (PTheme) => {
        const { pb, down, egg, spot, yel, mouth, ink, worm, sunDir, sd, jewel, phoenix, pulsar } = PTheme;
        const bird = (x, y, dir, pose, flap, hasWorm, t) => {
          const th = -0.3 * dir, B = pb, Z = 1.4, leg = PTheme.legC || hx('#5a3e34');
          const tailEnd = pose === 'fly' ? [x - dir * 10.5, y - 0.7] : pose === 'sit' ? [x - dir * 10.5, y - 2] : [x - dir * 9.8, y + 4.2];
          stroke(L, x - dir * 4.8, y - 0.6, tailEnd[0], tailEnd[1], 2, B.wing[0]);
          stroke(L, x - dir * 4.8, y + 0.4, tailEnd[0], tailEnd[1] + 1, 1, (phoenix || pulsar) ? B.breast[2] : B.wing[0]);
          if (phoenix || pulsar) {
            stroke(L, tailEnd[0], tailEnd[1], tailEnd[0] - dir * 4, tailEnd[1] + Math.sin(t * 7) * 2, 1, B.breast[2]);
            put(L, Math.round(tailEnd[0] - dir * 4), Math.round(tailEnd[1] + Math.sin(t * 7) * 2), yel);
          }
          rell(L, x, y, 4.4 * Z, 3.1 * Z, th, (xx, yy, u, v) => {
            const fr = u * dir;
            const sx = (xx + 0.5 - x) / (4.4 * Z), sy = (yy + 0.5 - y) / (3.1 * Z), l = sx * sunDir * -0.5 - sy * 0.6;
            const kk = l > 0.35 ? 2 : l > -0.25 ? 1 : 0;
            if (fr > -0.15 && v > -0.2) { if (B.spots && hash(xx - Math.round(x), yy - Math.round(y), 3) < 0.22) return B.spots; return v > 0.6 && fr < 0.4 ? B.belly : B.breast[kk]; }
            return B.body[kk];
          });
          if (pose === 'fly') {
            const up = flap;
            rell(L, x - dir * 1.8, y + (up ? -5.4 : 3.6), 6.4, 2, up ? dir * 1.15 : -dir * 0.8, (xx, yy, u) => ((u * dir > 0.5) === up ? B.wing[1] : B.wing[0]));
          } else {
            rell(L, x - dir * 1.4, y - 1, 5.2, 2.7, th, (xx, yy, u, v) => (v < -0.45 ? B.wing[1] : B.bar && Math.abs(v - 0.1) < 0.2 ? B.bar : B.wing[0]));
            if (pose !== 'sit') { stroke(L, x + dir * 0.3, y + 3.8, x + dir * 0.3, y + 6.6, 1, leg); stroke(L, x + dir * 2.2, y + 3.6, x + dir * 2.6, y + 6.6, 1, leg); }
          }
          const hp = pose === 'feed' ? [x + dir * 6.6, y + 1.2] : [x + dir * 5, y - 3.8];
          rell(L, hp[0], hp[1], 3.3, 3.1, 0, (xx, yy) => { const fx2 = (xx + 0.5 - hp[0]) * dir, fy2 = yy + 0.5 - hp[1]; return fx2 > -0.4 && fy2 > -0.6 ? B.breast[2] : B.body[fy2 < -1.4 ? 2 : 1]; });
          if (phoenix || jewel) { put(L, Math.round(hp[0] - dir * 2), Math.round(hp[1] - 4), yel); put(L, Math.round(hp[0] - dir * 3), Math.round(hp[1] - 5), B.breast[2]); }
          const ex = Math.round(hp[0] + dir * 1.1 - (dir < 0 ? 1 : 0)), ey = Math.round(hp[1] - 1.2);
          if (B.ring) { put(L, ex, ey, B.ring); put(L, ex + (dir > 0 ? 1 : -1), ey, ink); } else { put(L, ex, ey, ink); put(L, ex, ey - 1, ink); }
          const bk = pose === 'feed' ? [[hp[0] + dir * 3, hp[1] + 1.8], [hp[0] + dir * 4.2, hp[1] + 3.8]] : [[hp[0] + dir * 3.2, hp[1] - 0.2], [hp[0] + dir * 5.2, hp[1] + 0.3]];
          stroke(L, bk[0][0], bk[0][1], bk[1][0], bk[1][1], 1, B.beak); stroke(L, bk[0][0] - dir, bk[0][1] + 1, bk[1][0] - dir * 1.5, bk[1][1] + 0.5, 1, B.beak);
          if (hasWorm) {
            const wx = Math.round(bk[1][0]), wy = Math.round(bk[1][1]), sw = Math.sin(t * 9) > 0 ? 1 : -1;
            put(L, wx, wy + 1, worm[1]); put(L, wx + sw, wy + 2, worm[1]); put(L, wx + sw, wy + 3, worm[0]); put(L, wx, wy + 4, worm[0]);
            put(L, wx + 1, wy + 1, worm[1]);
          }
          commitBox(g, L, ink, x - 18, y - 14, x + 18, y + 11);
        };
        const chick = (x, y, beg, fed, t, k, fd) => {
          const hy0 = beg ? y - 6.5 : y - 1.2, hxx = x + (beg ? Math.round(Math.sin(t * 7 + k * 2) * 0.7) : 0);
          rell(L, x, y + 0.5, 3.8, 2.6, 0, (xx, yy, u, v) => (v < -0.4 && u * -sunDir > -0.3 ? down[2] : down[1]));
          if (beg) { rect(L, Math.round(hxx) - 1, Math.round(hy0), 2, Math.round(y - hy0), down[1]); put(L, Math.round(hxx) + (sunDir < 0 ? -1 : 0), Math.round(hy0) + 3, down[2]); }
          rell(L, hxx, hy0, 3.4, 3, 0, (xx, yy, u, v) => (u * -sunDir * 0.8 + v * -0.8 > 0.4 ? down[3] : v > 0.45 ? down[1] : down[2]));
          const bx = Math.round(hxx), by = Math.round(hy0);
          put(L, bx - fd, by - 3, down[3]); put(L, bx, by - 3, down[3]); put(L, bx - fd, by - 2, down[3]);
          if (beg) {
            put(L, bx + fd, by - 1, ink); put(L, bx + fd, by - 2, ink);
            const mx = bx + fd * 3, my = by;
            for (let q = 0; q <= 4; q++) for (let r = 0; r <= q; r++) put(L, mx + fd * q, my - r, r === q || r === 0 ? yel : fed ? worm[1] : mouth);
            put(L, mx, my + 1, yel); put(L, mx - fd, my + 1, yel);
          } else {
            put(L, bx + fd, by, down[0]); put(L, bx + fd * 2, by, down[0]);
            put(L, bx + fd * 3, by + 1, yel); put(L, bx + fd * 4, by + 1, yel); put(L, bx + fd * 3, by + 2, yel);
          }
          commitBox(g, L, ink, hxx - 8, hy0 - 9, hxx + 8, y + 5);
        };
        const eggAt = (x, y, wob, crack, k) => {
          const ex = x + wob, ey = y - 2.5;
          K.ell(L, ex, ey, 2.8, 3.5, (xx, yy, nx, ny) => {
            if (ny < -0.45 && Math.abs(nx) > 0.92 + ny * 0.35) return 0;
            if (crack && yy === Math.round(ey) - ((xx & 1) ? 1 : 0)) return PTheme.crackC || ink;
            if (jewel) {
              if (Math.abs(ny) < 0.22) return (xx & 1) ? yel : jewel;
              if (Math.abs(nx) < 0.22 && ny < 0.4) return yel;
            }
            if (pulsar) {
              const rr = Math.hypot(nx, ny * 0.9);
              if (Math.abs(ny - nx * 0.28) < 0.19) return (xx & 1) ? yel : egg[2];
              return rr < 0.36 ? egg[2] : rr < 0.72 ? egg[1] : egg[0];
            }
            const l = nx * sunDir * -0.6 - ny * 0.55 + 0.3;
            const c = l > 0.65 ? egg[2] : l > 0.1 ? egg[1] : egg[0];
            return l <= 0.65 && hash(xx - Math.round(ex), yy - Math.round(ey), k * 7 + sd) < 0.22 ? spot : c;
          });
          commitBox(g, L, ink, ex - 5, ey - 6, ex + 5, ey + 6);
        };
        return { bird, chick, eggAt };
      };

      // ================= LEGENDARY EDITIONS (BIRD'S NEST) =================
      if (leg) {
        const LR = leg.R;
        const lSeed = LR.int(1, 9999);
        const lSide = LR.sign(), lCx = LR.range(23, 27), lCy = LR.range(29, 31), lPerch = LR.sign();
        const lNe = 3;
        const slots = Array.from({ length: lNe }, (_, i) => lCx + (i - 1) * 8);
        const hatchAt = [5, 13, 21];
        const eggBoost = [0, 0, 0];
        const CYC = 60, off = LR.range(5, 16); // Always opens with lively eggs + hatching/begging!
        const visits = [7.5, 22, 31, 40, 48], BROOD = 52;
        let cheepAt = -99, forceVisit = -99, burstSeq = 0;
        const sparks = [];

        const runNestLoop = (bg, front, actors, cfg) => (t) => {
          for (const tp of g.input.taps()) {
            const tx = tp.x * n, ty = tp.y * n;
            cheepAt = t;
            let hitEgg = false;
            slots.forEach((sx, k) => {
              if (Math.hypot(sx - tx, lCy - 2 - ty) < 7) { eggBoost[k] += 5; hitEgg = true; }
            });
            if (!hitEgg && ty > lCy - 12) forceVisit = t;
            for (let k = 0; k < 10; k++) {
              const ang = (k / 10) * TAU + hash(burstSeq, k, lSeed), spd = 4 + hash(k, burstSeq, lSeed + 2) * 7;
              sparks.push({ x: tx, y: ty, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 4, born: t, life: 1.0, c: (k & 1) ? cfg.sp1 : cfg.sp2 });
            }
            burstSeq++;
          }
          const drag = g.input.down && g.input.inside, px = g.input.x * n, py = g.input.y * n;
          while (sparks.length > 44) sparks.shift();

          d.set(bg);
          if (cfg.preBg) cfg.preBg(t);
          const u = (((t + off) % CYC) + CYC) % CYC, newClutch = u >= BROOD + 3;
          let par = null;
          // Forced parent visit on tap
          if (t - forceVisit >= 0 && t - forceVisit < 4.5) {
            const q = t - forceVisit, px0 = lCx + lPerch * 13.5, py0 = lCy - 10.8, dir = -lPerch;
            const fromX = px0 - dir * 36, fromY = py0 - 20;
            if (q < 0.9) { const e = ease(q / 0.9); par = { x: fromX + (px0 - fromX) * e, y: fromY + (py0 - fromY) * e, dir, pose: e > 0.9 ? 'perch' : 'fly', worm: true, side: lPerch }; }
            else if (q < 3.4) { par = { x: px0, y: py0, dir, pose: q > 1.5 && q < 2.7 ? 'feed' : 'perch', worm: q < 2.2, feeding: q > 1.4 && q < 2.7, side: lPerch }; }
            else { const e = ease((q - 3.4) / 1.1); par = { x: px0 + dir * e * 38, y: py0 - e * 24, dir, pose: 'fly', worm: false }; }
          } else {
            for (const v0 of visits.concat([BROOD])) {
              const brood = v0 === BROOD, stay = brood ? 6.2 : 4.6, q = u - v0;
              if (q < 0 || q > stay + 2.4) continue;
              const ps = brood ? 0 : lPerch * (visits.indexOf(v0) & 1 ? -1 : 1), px0 = brood ? lCx : lCx + ps * 13.5, py0 = brood ? lCy - 3.5 : lCy - 10.8, dir = brood ? -lSide : -ps || 1;
              const fromX = px0 + (dir > 0 ? -1 : 1) * 40, fromY = py0 - 24;
              if (q < 1.2) { const e = ease(q / 1.2); par = { x: fromX + (px0 - fromX) * e, y: fromY + (py0 - fromY) * e - Math.sin(e * Math.PI) * 4, dir, pose: e > 0.92 ? 'perch' : 'fly', worm: !brood, side: ps }; }
              else if (q < 1.2 + stay) { const s2 = q - 1.2; par = { x: px0, y: py0, dir, pose: brood ? 'sit' : s2 > 1.2 && s2 < 2.8 ? 'feed' : 'perch', worm: !brood && s2 < 2.2, feeding: !brood && s2 > 1.0 && s2 < 2.9, side: ps }; }
              else { const e = ease((q - 1.2 - stay) / 1.2); par = { x: px0 + dir * e * 42, y: py0 - e * 28, dir, pose: 'fly', worm: false }; }
              break;
            }
          }
          const covered = par && par.pose === 'sit';
          if (!covered) {
            let fedK = -1;
            if (par && par.feeding) { let best = 1e9; slots.forEach((sx, k) => { if (u + eggBoost[k] >= hatchAt[k] + 0.8 && Math.abs(sx - par.x) < best) { best = Math.abs(sx - par.x); fedK = k; } }); }
            slots.forEach((sx, k) => {
              const h = hatchAt[k], uk = u + eggBoost[k], y = lCy + 1;
              if (newClutch || uk < h) {
                const tq = newClutch ? 99 : h - uk, wob = (tq < 3.5 && Math.sin(u * 3.5 + k) > 0.45) || (t - cheepAt < 0.9 && Math.sin(t * 28) > 0) ? (Math.floor(t * 10) & 1 ? 1 : -1) * 0.7 : 0;
                actors.eggAt(sx, y, wob, tq < 1.8, k);
              } else {
                const age = uk - h;
                const beg = age > 0.7 && (drag || (par && par.pose !== 'fly') || (par && par.pose === 'fly' && par.worm) || t - cheepAt < 1.8 || hash(Math.floor(u / 2.2), k, lSeed) < 0.25);
                const fd = drag ? (px >= sx ? 1 : -1) : par && par.side ? par.side : (k === 0 ? -1 : 1);
                actors.chick(sx, y - (age < 0.6 ? (0.6 - age) * 7 : 0), beg, k === fedK, t, k, fd);
                if (t - cheepAt < 1.5 && (Math.floor(t * 6) & 1) === 0) {
                  const bx = Math.round(sx), by = Math.round(y - 14);
                  put(g, bx - 3, by, cfg.sp1); put(g, bx + 3, by, cfg.sp1);
                }
              }
            });
          }
          for (let i = 0; i < n * n; i++) if (front[i]) d[i] = front[i];
          if (par) actors.bird(par.x, par.y, par.dir, par.pose, Math.floor(t * 7) & 1, par.worm, t);
          if (cfg.post) cfg.post(t);
          for (const sp of sparks) { const age = t - sp.born; if (age >= 0 && age < sp.life) put(g, Math.round(sp.x + sp.vx * age), Math.round(sp.y + sp.vy * age + 4 * age * age), sp.c); }
          if (drag) {
            const rx = Math.round(px), ry = Math.round(py);
            put(g, rx, ry, cfg.lure1); put(g, rx + 1, ry, cfg.lure1); put(g, rx, ry + 1, cfg.lure2); put(g, rx + 1, ry + 1, cfg.lure2); put(g, rx, ry - 1, cfg.sp1);
          }
          if (cfg.frame) cfg.frame(d);
        };

        // --- LEG 0: Jeweled Egg ---
        if (leg.id === 0) {
          const velK = wpick(LR, [['Royal Navy', 1], ['Imperial Claret', 1], ['Peacock Velvet', 1]]);
          const enK = wpick(LR, [['Sapphire Gold', 1], ['Ruby Lattice', 1], ['Pearl Filigree', 1]]);
          const gemK = wpick(LR, [['Diamond Spark', 1], ['Amber Bead', 1], ['Amethyst', 1]]);
          T(g, 'Velvet', velK); T(g, 'Enamel', enK); T(g, 'Gem', gemK);
          const VEL = {
            'Royal Navy':     ramp('#0c1228 #142042 #1e305c #2a4278'),
            'Imperial Claret':ramp('#240a14 #3c1222 #581c32 #742844'),
            'Peacock Velvet': ramp('#0a2026 #12343c #1c4c56 #286670'),
          }[velK];
          const GOLD = ramp('#5e4214 #987020 #cfa234 #f2ce5c #fff0a4');
          const EN = enK === 'Sapphire Gold' ? ramp('#1c3c86 #3264be #669ef0') : enK === 'Ruby Lattice' ? ramp('#6e1628 #b02840 #e8586c') : ramp('#9a9690 #d4d0c8 #faf6ee');
          const GEM = gemK === 'Diamond Spark' ? hx('#eef8ff') : gemK === 'Amber Bead' ? hx('#ffb838') : hx('#c87cf8');
          const EMER = ramp('#164638 #247056 #3ca078 #78cc9c');
          const bg = new Uint32Array(n * n), g0 = { n, d: bg };
          K.bands(g0, 0, n, VEL);
          // Subtle damask diamond shimmer in velvet backdrop
          for (let y = 2; y < n - 2; y++) for (let x = 2; x < n - 2; x++) {
            if (((x + y) % 10 === 0) || (((x - y) % 10 + 10) % 10 === 0)) bg[y * n + x] = mix(bg[y * n + x], VEL[3], 0.25);
          }
          const fork = [lCx + lSide * 1, lCy + 9];
          const fA = [[fork[0], fork[1]], [lCx - lSide * 14, lCy - 1], [lCx - lSide * 21, lCy - 14], [lCx - lSide * 27, lCy - 26]];
          const fB = [[fork[0], fork[1]], [lCx + lSide * 15, lCy + 1], [lCx + lSide * 20, lCy - 12], [lCx + lSide * 25, lCy - 26]];
          drawLimb(bg, fA, 3.0, 1.2, GOLD, -1, lSeed); drawLimb(bg, fB, 2.8, 1.1, GOLD, -1, lSeed);
          drawLimb(bg, [[lCx + lSide * 14, n + 4], [lCx + lSide * 6, lCy + 13], fork], 4.2, 3.2, GOLD, -1, lSeed);
          // Enamel leaves + pearl/gem blossoms
          for (const [ex, ey] of [fA[1], fA[2], fB[1], fB[2], [lCx - lSide * 18, lCy - 8], [lCx + lSide * 18, lCy - 7]]) {
            if (Math.abs(ex - lCx) < 17 && ey > lCy - 8 && ey < lCy + 12) continue;
            K.blit(g0, K.spr(['ll.', '.Ll']), Math.round(ex - 3), Math.round(ey + 2), { l: EMER[1], L: EMER[3] });
            K.blit(g0, BLOOM, Math.round(ex), Math.round(ey - 2), { h: GOLD[4], a: GEM, b: GOLD[2], c: GOLD[4] });
          }
          const { back, front } = buildNest(lCx, lCy, GOLD, -1, lSeed, LR, 0);
          for (let i = 0; i < n * n; i++) if (back[i]) bg[i] = back[i];
          const pb = { body: GOLD.slice(1, 4), breast: EN, wing: [GOLD[0], GOLD[2]], beak: GOLD[4], belly: GOLD[4], ring: GEM };
          const actors = makeActors({ pb, down: GOLD.slice(1, 5), egg: EN, spot: GOLD[4], yel: GOLD[4], mouth: GEM, ink: VEL[0], worm: [GEM, GOLD[4]], sunDir: -1, sd: lSeed, jewel: GEM, crackC: GOLD[4], legC: GOLD[1] });
          const glints = Array.from({ length: 12 }, (_, k) => ({ x: Math.floor(hash(k, 1, lSeed) * (n - 6)) + 3, y: Math.floor(hash(k, 2, lSeed) * (n - 6)) + 3, ph: k * 1.1 }));
          return runNestLoop(bg, front, actors, {
            sp1: GOLD[4], sp2: GEM, lure1: GEM, lure2: GOLD[4],
            post(t) {
              for (const gl of glints) if (Math.sin(t * 4 + gl.ph) > 0.72) {
                put(g, gl.x, gl.y, GOLD[4]); put(g, gl.x - 1, gl.y, GEM); put(g, gl.x + 1, gl.y, GEM);
              }
            },
            frame(buf) {
              for (let i = 0; i < n; i++) {
                buf[i] = GOLD[1]; buf[(n - 1) * n + i] = GOLD[1]; buf[i * n] = GOLD[1]; buf[i * n + n - 1] = GOLD[1];
                if (i >= 1 && i < n - 1) { buf[n + i] = GOLD[3]; buf[(n - 2) * n + i] = GOLD[3]; buf[i * n + 1] = GOLD[3]; buf[i * n + n - 2] = GOLD[3]; }
              }
              for (const [bx, by] of [[2, 2], [n - 3, 2], [2, n - 3], [n - 3, n - 3]]) buf[by * n + bx] = GEM;
            },
          });
        }

        // --- LEG 1: Pulsar Cradle (Astral/Space · Nebula Cradle) ---
        if (leg.id === 1) {
          const nebK = wpick(LR, [['Magenta Teal', 1], ['Ultraviolet Cyan', 1], ['Crimson Lagoon', 1]]);
          const cosK = wpick(LR, [['Ringed Planet', 1], ['Accretion Halo', 1], ['Star Cluster', 1]]);
          const pulK = wpick(LR, [['Polar Jets', 1], ['Orbiting Moons', 1], ['Stardust Rings', 1]]);
          T(g, 'Nebula', nebK); T(g, 'Cosmos', cosK); T(g, 'Pulsar', pulK);
          const NEB = {
            'Magenta Teal':     { vd: '#070618 #0e0a28', m: '#361046 #7c2074 #cc46b0 #ff94e4', t: '#0c2c46 #16627c #2eb6cc #98f4fc', core: '#38b8ec #98f2ff #f2fdff', gold: '#ffe68c' },
            'Ultraviolet Cyan': { vd: '#07081c #100e30', m: '#261458 #54289e #9452e6 #d4a0ff', t: '#0a3044 #167084 #32c8c8 #a4fcf6', core: '#e69428 #ffe06c #fffce0', gold: '#a0f6ff' },
            'Crimson Lagoon':   { vd: '#0c0618 #180a26', m: '#4c1030 #9a1e52 #e44278 #ff98ba', t: '#0a2e3e #126a74 #28b8b4 #94f6ec', core: '#2cc8e8 #8cf4ff #f0feff', gold: '#ffd878' },
          }[nebK];
          const VD = ramp(NEB.vd), NM = ramp(NEB.m), NT = ramp(NEB.t), CORE = ramp(NEB.core), GOLD = hx(NEB.gold);
          const bg = new Uint32Array(n * n), g0 = { n, d: bg };
          // Deep cosmic nebula backdrop: velvety tinted space + swirling magenta-violet & cosmic teal gas clouds
          for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
            const u = (x - 25) * 0.08, v = (y - 24) * 0.08;
            const w1 = Math.sin(u * 1.5 + v * 1.15 + lSeed) + Math.cos(u * 0.85 - v * 1.7) * 0.7;
            const w2 = Math.cos(u * 1.35 - v * 1.25 - lSeed * 0.5) + Math.sin(u * 1.8 + v * 0.7) * 0.6;
            const dither = (((x & 1) ^ (y & 1)) ? 0.14 : -0.06);
            let col = (w1 + w2 > -0.25) ? VD[1] : VD[0];
            if (w1 + dither > 0.65) col = w1 > 1.32 ? NM[2] : w1 > 0.96 ? NM[1] : NM[0];
            if (w2 + dither > 0.72) col = w2 > 1.32 ? NT[2] : w2 > 0.98 ? NT[1] : NT[0];
            bg[y * n + x] = col;
          }
          // Luminous pulsar nebula glow radiating behind the floating stardust nest
          K.ell(g0, lCx, lCy - 3, 18, 13, (x, y, nx, ny) => {
            const r = Math.hypot(nx, ny);
            return r < 0.5 ? mix(bg[y * n + x], NT[2], 0.36) : mix(bg[y * n + x], NM[2], (1 - r) * 0.34);
          });
          // Cosmic upper-sky focal landmark per cosK
          const cx0 = lSide > 0 ? 11 : n - 12, cy0 = 9;
          if (cosK === 'Ringed Planet') {
            // Back ring arc
            for (let a = Math.PI; a < TAU; a += 0.06) {
              const rx = Math.round(cx0 + Math.cos(a) * 8.2), ry = Math.round(cy0 + Math.sin(a) * 2.2 - Math.cos(a) * 1.8);
              put(g0, rx, ry, NM[3]);
            }
            K.ell(g0, cx0, cy0, 4.3, 4.3, (x, y, nx, ny) => {
              const l = -nx * 0.7 - ny * 0.6;
              return l > 0.45 ? NT[3] : l > 0.05 ? NT[2] : l > -0.35 ? NM[1] : VD[1];
            });
            // Front ring arc passing crisply in front of the planet
            for (let a = 0; a < Math.PI; a += 0.05) {
              const rx = Math.round(cx0 + Math.cos(a) * 8.2), ry = Math.round(cy0 + Math.sin(a) * 2.2 - Math.cos(a) * 1.8);
              put(g0, rx, ry, a > 0.8 && a < 2.3 ? CORE[2] : GOLD);
            }
          } else if (cosK === 'Accretion Halo') {
            // Blazing black-hole accretion disk & photon ring
            K.ell(g0, cx0, cy0, 8.5, 3.2, (x, y, nx, ny) => (Math.hypot(nx, ny) > 0.52 ? (ny < 0 ? GOLD : NM[3]) : CORE[1]));
            K.ell(g0, cx0, cy0, 4.2, 4.2, (x, y, nx, ny) => {
              const r = Math.hypot(nx, ny);
              return r > 0.72 ? CORE[2] : VD[0];
            });
            for (let x = -8; x <= 8; x++) put(g0, cx0 + x, cy0, Math.abs(x) < 4 ? CORE[2] : GOLD);
          } else {
            // Star Cluster: radiant twin cross-flared stars linked by constellation arcs
            const pA = [cx0, cy0], pB = [n - cx0, cy0 + 2], pC = [Math.round(n * 0.5), 5];
            X.line(g0, pA[0], pA[1], pC[0], pC[1], (x, y) => put(g0, x, y, mix(bg[y * n + x], NT[2], 0.5)));
            X.line(g0, pC[0], pC[1], pB[0], pB[1], (x, y) => put(g0, x, y, mix(bg[y * n + x], NM[2], 0.5)));
            for (const [sx, sy, col] of [[pA[0], pA[1], CORE[2]], [pB[0], pB[1], GOLD], [pC[0], pC[1], NM[3]]]) {
              put(g0, sx, sy, CORE[2]);
              for (let k = 1; k <= 3; k++) { put(g0, sx - k, sy, k === 1 ? col : NT[2]); put(g0, sx + k, sy, k === 1 ? col : NT[2]); put(g0, sx, sy - k, k === 1 ? col : NM[2]); put(g0, sx, sy + k, k === 1 ? col : NM[2]); }
            }
          }
          // Braided floating stardust gravity-streams cradling the nebula nest (no wooden branches!)
          const FIL = [VD[1], NM[0], NM[2], NT[2]];
          const fork = [lCx + lSide * 1, lCy + 9];
          const fA = [[fork[0], fork[1]], [lCx - lSide * 14, lCy - 1], [lCx - lSide * 21, lCy - 13], [lCx - lSide * 26, lCy - 23]];
          const fB = [[fork[0], fork[1]], [lCx + lSide * 15, lCy + 1], [lCx + lSide * 20, lCy - 11], [lCx + lSide * 25, lCy - 23]];
          drawLimb(bg, fA, 2.2, 0.8, FIL, -1, lSeed); drawLimb(bg, fB, 2.0, 0.8, FIL, -1, lSeed);
          drawLimb(bg, [[lCx + lSide * 12, n + 3], [lCx + lSide * 5, lCy + 13], fork], 2.8, 2.0, FIL, -1, lSeed);
          // Radiant nebula star-node blooms along the gravity filaments
          for (const [ex, ey] of [fA[1], fA[2], fB[1], fB[2], [lCx - lSide * 17, lCy - 8], [lCx + lSide * 17, lCy - 7]]) {
            if (Math.abs(ex - lCx) < 17 && ey > lCy - 8 && ey < lCy + 12) continue;
            const rx = Math.round(ex), ry = Math.round(ey);
            put(g0, rx, ry, CORE[2]); put(g0, rx - 1, ry, NT[3]); put(g0, rx + 1, ry, NT[3]); put(g0, rx, ry - 1, NM[3]); put(g0, rx, ry + 1, NM[3]);
          }
          // Cosmic stardust nest woven from deep nebula indigo & glowing teal stardust filaments
          const { back, front } = buildNest(lCx, lCy, [VD[1], NM[0], NM[1], NT[2], NT[3]], -1, lSeed, LR, CORE[2]);
          for (let i = 0; i < n * n; i++) if (back[i]) bg[i] = back[i];
          const pb = { body: [NM[1], NM[2], NM[3]], breast: [NT[1], NT[2], NT[3]], wing: [VD[1], NM[2]], beak: GOLD, belly: CORE[2], ring: CORE[2] };
          const actors = makeActors({ pb, down: [NM[1], NT[2], NT[3], CORE[2]], egg: CORE, spot: GOLD, yel: GOLD, mouth: NM[3], ink: VD[0], worm: [GOLD, CORE[2]], sunDir: -1, sd: lSeed, pulsar: true, crackC: GOLD, legC: NT[2] });
          const stars = Array.from({ length: 24 }, (_, k) => ({ x: Math.floor(hash(k, 1, lSeed) * n), y: Math.floor(hash(k, 2, lSeed) * (n - 6)), ph: hash(k, 3, lSeed) * TAU, big: (k % 5) === 0 }));
          const dust = Array.from({ length: 14 }, (_, k) => ({ x: LR.range(2, n - 2), y: LR.range(2, n - 2), vy: LR.range(1.0, 2.2), ph: k * 1.2 }));
          return runNestLoop(bg, front, actors, {
            sp1: CORE[2], sp2: NM[3], lure1: GOLD, lure2: CORE[2],
            preBg(t) {
              for (const st of stars) {
                const tw = Math.sin(t * 3.4 + st.ph);
                if (tw > -0.2) {
                  put(g, st.x, st.y, tw > 0.65 ? CORE[2] : (st.big ? GOLD : NT[3]));
                  if (st.big && tw > 0.72) { put(g, st.x - 1, st.y, NT[2]); put(g, st.x + 1, st.y, NT[2]); }
                }
              }
              if (pulK === 'Stardust Rings') {
                const ct = (t * 0.75) % 2.6;
                if (ct < 0.9) {
                  const sx = Math.round(3 + ct * 44), sy = Math.round(4 + ct * 11);
                  put(g, sx, sy, CORE[2]); put(g, sx - 1, sy - 1, NT[3]); put(g, sx - 2, sy - 1, NM[3]);
                }
              }
            },
            post(t) {
              // Pulsar polar jets / orbiting micro-moons / drifting stardust
              if (pulK === 'Polar Jets') {
                for (let k = 0; k < slots.length; k++) {
                  const p = Math.sin(t * 5.2 + k * 2.1);
                  if (p > 0.45) {
                    const sx = Math.round(slots[k]), len = p > 0.8 ? 5 : 3;
                    for (let dy = 1; dy <= len; dy++) put(g, sx, Math.round(lCy - 6 - dy), dy < 3 ? CORE[2] : NT[3]);
                  }
                }
              } else if (pulK === 'Orbiting Moons') {
                for (let k = 0; k < 2; k++) {
                  const a = t * (k ? -1.4 : 1.1) + k * 2.4;
                  const mx = Math.round(lCx + Math.cos(a) * 19), my = Math.round(lCy + Math.sin(a) * 7);
                  put(g, mx, my, CORE[2]); put(g, mx - 1, my, k ? NM[3] : GOLD);
                }
              } else {
                const r = 16 + Math.sin(t * 2.2) * 1.5;
                for (let a = 0; a < TAU; a += 0.35) {
                  const rx = Math.round(lCx + Math.cos(a + t * 0.4) * r), ry = Math.round(lCy + Math.sin(a + t * 0.4) * (r * 0.36));
                  if (Math.sin(a * 2 + t * 3) > 0.2) put(g, rx, ry, (Math.floor(a * 3) & 1) ? CORE[2] : NM[3]);
                }
              }
              for (const dm of dust) {
                const dx = Math.round(dm.x + Math.sin(t * 1.4 + dm.ph) * 2), dy = Math.round(((dm.y - dm.vy * t) % n + n) % n);
                put(g, dx, dy, (Math.floor(t * 4 + dm.ph) & 1) ? NT[3] : NM[3]);
              }
            },
          });
        }

        // --- LEG 2: Ember Phoenix ---
        {
          const flK = wpick(LR, [['Solar Gold', 1], ['Crimson Forge', 1], ['Astral Violet', 1]]);
          const skK = wpick(LR, [['Obsidian Ash', 1], ['Twilight Cinder', 1], ['Copper Haze', 1]]);
          const plK = wpick(LR, [['Ember Sparks', 1], ['Solar Flare', 1], ['Comet Tail', 1]]);
          T(g, 'Flame', flK); T(g, 'Sky', skK); T(g, 'Plume', plK);
          const SKY = {
            'Obsidian Ash':    ramp('#12101a #1e1828 #302234 #4a2e3c'),
            'Twilight Cinder': ramp('#16142e #2c1e44 #522a50 #824052'),
            'Copper Haze':     ramp('#1e1416 #3a2020 #623228 #924e34'),
          }[skK];
          const FL = {
            'Solar Gold':    ramp('#7a2210 #c44a14 #f08a20 #ffd04c #fff6b0'),
            'Crimson Forge': ramp('#580c1c #a21c26 #e03c2c #ff8048 #ffe090'),
            'Astral Violet': ramp('#381458 #6e289c #b24cd8 #e888fc #ffe0ff'),
          }[flK];
          const CHAR = ramp('#16141a #262028 #3c323a #54464c');
          const bg = new Uint32Array(n * n), g0 = { n, d: bg };
          K.bands(g0, 0, n, SKY);
          // Warm firelight halo emanating from the ember nest
          const hRad = plK === 'Solar Flare' ? 21 : 15, hAmt = plK === 'Solar Flare' ? 0.34 : 0.22;
          K.ell(g0, lCx, lCy - 3, hRad, hRad, (x, y, nx, ny) => mix(bg[y * n + x], FL[2], Math.max(0, 1 - Math.hypot(nx, ny)) * hAmt));
          const fork = [lCx + lSide * 1, lCy + 9];
          const fA = [[fork[0], fork[1]], [lCx - lSide * 14, lCy - 1], [lCx - lSide * 21, lCy - 14], [lCx - lSide * 27, lCy - 26]];
          const fB = [[fork[0], fork[1]], [lCx + lSide * 15, lCy + 1], [lCx + lSide * 20, lCy - 12], [lCx + lSide * 25, lCy - 26]];
          drawLimb(bg, fA, 3.2, 1.2, CHAR, -1, lSeed); drawLimb(bg, fB, 3.0, 1.2, CHAR, -1, lSeed);
          drawLimb(bg, [[lCx + lSide * 14, n + 4], [lCx + lSide * 6, lCy + 13], fork], 4.4, 3.3, CHAR, -1, lSeed);
          // Radiant ember blossoms on the charred twigs
          for (const [ex, ey] of [fA[1], fA[2], fB[1], fB[2], [lCx - lSide * 18, lCy - 7], [lCx + lSide * 18, lCy - 6]]) {
            if (Math.abs(ex - lCx) < 17 && ey > lCy - 8 && ey < lCy + 12) continue;
            K.blit(g0, BLOOM, Math.round(ex), Math.round(ey - 2), { h: FL[4], a: FL[3], b: FL[2], c: FL[4] });
          }
          const { back, front } = buildNest(lCx, lCy, [CHAR[0], CHAR[1], CHAR[2], FL[1], FL[2]], -1, lSeed, LR, FL[3]);
          for (let i = 0; i < n * n; i++) if (back[i]) bg[i] = back[i];
          const pb = { body: FL.slice(1, 4), breast: FL.slice(2, 5), wing: [FL[0], FL[2]], beak: FL[4], belly: FL[4] };
          const actors = makeActors({ pb, down: FL.slice(1, 5), egg: [FL[0], FL[2], FL[3]], spot: FL[4], yel: FL[4], mouth: FL[2], ink: CHAR[0], worm: [FL[3], FL[4]], sunDir: -1, sd: lSeed, phoenix: true, crackC: FL[4], legC: FL[2] });
          const embers = Array.from({ length: 18 }, (_, k) => ({ x: LR.range(0, n), y: LR.range(0, n), vy: LR.range(2.2, 4.4), ph: k * 1.3 }));
          return runNestLoop(bg, front, actors, {
            sp1: FL[4], sp2: FL[2], lure1: FL[3], lure2: FL[4],
            post(t) {
              for (const em of embers) {
                const ex = Math.round(em.x + Math.sin(t * 2 + em.ph) * 2.5), ey = Math.round(((em.y - em.vy * t) % n + n) % n);
                put(g, ex, ey, (Math.floor(t * 6 + em.ph) & 1) ? FL[4] : FL[2]);
                if (plK === 'Comet Tail') put(g, ex, ey + 1, FL[1]);
              }
            },
          });
        }
      }

      // ================= STANDARD EDITION (BIRD'S NEST) =================
      const rf = rareOf(g, "Bird's Nest", 'Silk Ribbon', 'Swallowtail');
      T(g, 'Light', lightK); T(g, 'Branch', branchK); T(g, 'Parent', parK); T(g, 'Clutch', clutchK); T(g, 'Visitor', visK); T(g, 'Rare Find', rf.label);
      const C = NEST_LIGHT[lightK], Lt = { key: hx(C.key), amb: hx(C.amb), sh: C.sh, lt: C.lt }, sun = C.sun;
      const sky = ramp(C.sky);
      const flKey = branchK === 'Cherry Arch' ? 'Cherry' : branchK === 'Mossy Oak' ? 'Pear' : 'Apple';
      const fl = under(ramp(FLOWER[flKey]), Lt);
      const leaf = under(ramp('#244a20 #3a6828 #5a8c36 #80b04e'), Lt);
      const pine = under(ramp('#183622 #244e2e #366a3c #4c864e'), Lt);
      const bark = under(ramp('#2e2224 #46363a #5e4c4c #786460 #92806e'), Lt);
      const nest = under(ramp('#33241a #4e3824 #6c5032 #8c6c42 #ac8c58'), Lt);
      const egg = clutchK === 'Cream Speckled' ? under(ramp('#c8a880 #ead6b0 #fdf2dc'), Lt)
        : clutchK === 'Rose Dappled' ? under(ramp('#c08a98 #e4b6c0 #fce0e4'), Lt)
        : under(ramp('#68a4b6 #94cce0 #c6eef4'), Lt);
      const spot = clutchK === 'Cream Speckled' ? hx('#6a4a32') : clutchK === 'Rose Dappled' ? hx('#6e364c') : hx('#2a3e48');
      const down = under(ramp('#6c6466 #928a8a #b8b0a8 #dcd4c8'), Lt), yel = hx('#f8d63e'), mouth = hx('#e4503a'), ink = hx('#20161a');
      const PB = PARENT[parK], pb = { body: under(ramp(PB.body), Lt), breast: under(ramp(PB.breast), Lt), wing: under(ramp(PB.wing), Lt), beak: hx(PB.beak), belly: hx(PB.belly), ring: PB.ring ? hx(PB.ring) : 0, spots: PB.spots ? hx(PB.spots) : 0, bar: PB.bar ? hx(PB.bar) : 0 };
      const worm = [hx('#a85060'), hx('#d88088')];

      // Background sky + shadowed leafy canopy depth (improves greyscale value hierarchy so eggs/chicks shine!)
      const bg = new Uint32Array(n * n), g0 = { n, d: bg };
      K.bands(g0, 0, n, sky);
      if (C.rays) {
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          if (Math.sin((x * 0.16 - y * 0.12) + seed) > 0.65) bg[y * n + x] = mix(bg[y * n + x], hx('#fff0c4'), 0.22);
        }
      }
      const soft = (c, k) => mix(c, sky[1], k);
      for (let k = 0; k < 7; k++) {
        const bx = R.range(0, n), by = R.range(0, n), r = R.range(3.5, 6.5), green = R.bool(0.55);
        K.ell(g0, bx, by, r, r, (x, y, nx, ny) => (nx * nx + ny * ny > 0.55 ? soft(green ? leaf[0] : fl[1], C.bokeh + 0.15) : soft(green ? leaf[1] : fl[2], C.bokeh)));
      }
      // Extra rich canopy foliage behind upper frame for Rain Shower or Pine Cradle
      if (C.rain) {
        for (let k = 0; k < 6; k++) K.ell(g0, k * 10 + 2, 3 + (k & 1) * 2, 8, 5, (x, y, nx, ny) => (ny < 0 ? leaf[1] : leaf[0]));
      }
      if (branchK === 'Pine Cradle') {
        // Organic diagonal spruce needle sprays fanning behind the upper left & right boughs
        const boughs = [[cx - 16, cy - 2, -0.7], [cx - 21, cy - 12, -0.9], [cx + 16, cy - 2, 0.7], [cx + 21, cy - 12, 0.9], [cx - 12, cy + 7, -1.2], [cx + 12, cy + 7, 1.2]];
        for (const [bx, by, ba] of boughs) {
          for (let q = -5; q <= 5; q++) {
            const a2 = ba - Math.PI * 0.5 + q * 0.28, len = 6 + (q & 1) * 3;
            X.line(g0, bx, by, bx + Math.cos(a2) * len, by + Math.sin(a2) * len, (x, y) => put(g0, x, y, pine[(Math.abs(q) & 1) ? 1 : 2]));
          }
        }
      }

      // Structural branch layout per branchK
      const fork = [cx + side * 1, cy + 9], twigEnds = [];
      if (branchK === 'Mossy Oak') {
        // Thick horizontal gnarled bough directly supporting the nest + moss pads
        const mainB = [[-4, cy + 13], [cx - 8, cy + 11], [cx + 8, cy + 10], [n + 4, cy + 12]];
        drawLimb(bg, mainB, 4.6, 3.8, bark, sun, seed);
        const upL = [[cx - 12, cy + 10], [cx - 19, cy - 2], [cx - 24, cy - 16]];
        const upR = [[cx + 12, cy + 10], [cx + 20, cy - 4], [cx + 25, cy - 18]];
        drawLimb(bg, upL, 2.4, 1.0, bark, sun, seed); drawLimb(bg, upR, 2.4, 1.0, bark, sun, seed);
        twigEnds.push(upL[1], upL[2], upR[1], upR[2]);
        for (let x = 2; x < n - 2; x += 4) K.ell(g0, x, cy + 8, 2.5, 1.3, (xx, yy, nx, ny) => (ny < 0 ? leaf[3] : leaf[2]));
      } else if (branchK === 'Cherry Arch') {
        // Sweeping overarching bough above + forked cradle below
        const arch = [[cx - side * 26, cy + 14], [cx - side * 18, cy - 12], [cx, cy - 20], [cx + side * 20, cy - 15], [cx + side * 28, cy - 8]];
        drawLimb(bg, arch, 3.2, 1.2, bark, sun, seed);
        drawLimb(bg, [[cx + side * 14, n + 5], [cx + side * 6, cy + 13], fork, [cx - side * 16, cy + 2]], 4.0, 1.6, bark, sun, seed);
        twigEnds.push(arch[1], arch[2], arch[3], [cx - side * 10, cy - 17], [cx + side * 10, cy - 17]);
      } else {
        // Classic Apple Fork (or Pine Cradle)
        const fA = [[fork[0], fork[1]], [cx - side * 14, cy - 1], [cx - side * 21, cy - 14], [cx - side * 27, cy - 28]];
        const fB = [[fork[0], fork[1]], [cx + side * 15, cy + 1], [cx + side * 20, cy - 12], [cx + side * 25, cy - 28]];
        drawLimb(bg, fA, 3.2, 1.3, bark, sun, seed); drawLimb(bg, fB, 3, 1.2, bark, sun, seed);
        for (const [f, k] of [[fA, 2], [fB, 2]]) { const p = f[k], q = [p[0] + R.range(-7, 7), p[1] - R.range(5, 9)]; drawLimb(bg, [p, q], 1.1, 0.7, bark, sun, seed); twigEnds.push(q, p); }
        twigEnds.push(fA[3], fB[3], fA[1], fB[1]);
        drawLimb(bg, [[cx + side * 14, n + 5], [cx + side * 6, cy + 13], fork], 4.4, 3.4, bark, sun, seed);
      }

      // Blossom clusters at twig ends (skip for Pine Cradle, add pinecones instead!)
      if (branchK === 'Pine Cradle') {
        for (const [ex, ey] of twigEnds.slice(0, 4)) {
          if (Math.abs(ex - cx) < 17 && ey > cy - 8 && ey < cy + 12) continue;
          K.ell(g0, ex, ey, 2.2, 3.2, (xx, yy, nx, ny) => (((xx + yy) & 1) ? bark[2] : bark[0]));
        }
      } else {
        const flowers = [];
        for (const [ex, ey] of twigEnds) for (let k = 0; k < 3; k++) flowers.push([ex + R.range(-5, 5), ey + R.range(-4, 3), R.bool(0.3)]);
        for (const [fx, fy, bud] of flowers) {
          if (Math.abs(fx - cx) < 18 && fy > cy - 9 && fy < cy + 13) continue;
          if (bud) { K.blit(g0, K.spr(['ab', 'bc', '.l']), fx, fy, { a: fl[2], b: fl[1], c: fl[0], l: leaf[1] }); continue; }
          K.blit(g0, K.spr(['ll.', '.Ll']), fx - 3, fy + 3, { l: leaf[1], L: leaf[3] });
          K.blit(g0, BLOOM, fx, fy, { h: fl[3], a: fl[2], b: fl[1], c: yel }, sun > 0);
        }
      }

      const { back, front } = buildNest(cx, cy, nest, sun, seed, R, 0);
      for (let i = 0; i < n * n; i++) if (back[i]) bg[i] = back[i];

      const CYC = 60, off = g.home ? 7 : R.range(0, CYC);
      const slots = Array.from({ length: ne }, (_, i) => cx + (i - (ne - 1) / 2) * (ne > 3 ? 6.6 : 8));
      const hatchAt = slots.map((_, i) => 4 + i * 7 + R.range(-1, 1));
      if (g.home) hatchAt.splice(0, 3, 4, 11.4, 18);
      const eggBoost = slots.map(() => 0);
      const visits = [7.5, 22, 30.5, 39, 47], BROOD = 52;
      let cheepAt = -99, forceVisit = -99, tapSeq = 0;
      const bursts = [];
      const actors = makeActors({ pb, down, egg, spot, yel, mouth, ink, worm, sunDir: sun, sd: seed });
      const petals = Array.from({ length: 6 }, () => ({ x: R.range(0, n), y: R.range(0, n), vy: R.range(0.9, 1.6), vx: R.range(-0.8, 0.8), ph: R.range(0, TAU) }));
      const dewdrops = visK === 'Dewdrops' ? Array.from({ length: 5 }, (_, k) => ({ x: Math.round(cx + (k - 2) * 7), y: Math.round(cy + 10 + (k & 1) * 2), ph: k * 1.4 })) : [];
      const rainDrops = C.rain ? Array.from({ length: 18 }, (_, k) => ({ x: R.range(0, n), y: R.range(0, n), v: R.range(18, 26), ph: k })) : [];

      return (t) => {
        for (const tp of g.input.taps()) {
          const tx = tp.x * n, ty = tp.y * n;
          cheepAt = t;
          let hitEgg = false;
          slots.forEach((sx, k) => {
            if (Math.hypot(sx - tx, cy - 2 - ty) < 7) { eggBoost[k] += 5; hitEgg = true; }
          });
          if (!hitEgg && ty > cy - 12) forceVisit = t;
          for (let k = 0; k < 9; k++) {
            const ang = (k / 9) * TAU + hash(tapSeq, k, 1), spd = 4 + hash(k, tapSeq, 2) * 7;
            bursts.push({ x: tx, y: ty, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 4, born: t, life: 1.1, c: hitEgg ? egg[2] : (k & 1) ? fl[3] : yel });
          }
          tapSeq++;
        }
        const drag = g.input.down && g.input.inside, px = g.input.x * n, py = g.input.y * n;
        while (bursts.length > 44) bursts.shift();

        d.set(bg);
        const u = (((t + off) % CYC) + CYC) % CYC, newClutch = u >= BROOD + 3;
        let par = null;
        if (t - forceVisit >= 0 && t - forceVisit < 4.5) {
          const q = t - forceVisit, px0 = cx + perch * 13.5, py0 = cy - 10.8, dir = -perch;
          const fromX = px0 - dir * 36, fromY = py0 - 20;
          if (q < 0.9) { const e = ease(q / 0.9); par = { x: fromX + (px0 - fromX) * e, y: fromY + (py0 - fromY) * e, dir, pose: e > 0.9 ? 'perch' : 'fly', worm: true, side: perch }; }
          else if (q < 3.4) { par = { x: px0, y: py0, dir, pose: q > 1.5 && q < 2.7 ? 'feed' : 'perch', worm: q < 2.2, feeding: q > 1.4 && q < 2.7, side: perch }; }
          else { const e = ease((q - 3.4) / 1.1); par = { x: px0 + dir * e * 38, y: py0 - e * 24, dir, pose: 'fly', worm: false }; }
        } else {
          for (const v0 of visits.concat([BROOD])) {
            const brood = v0 === BROOD, stay = brood ? 6.2 : 4.6, q = u - v0;
            if (q < 0 || q > stay + 2.4) continue;
            const ps = brood ? 0 : perch * (visits.indexOf(v0) & 1 ? -1 : 1), px0 = brood ? cx : cx + ps * 13.5, py0 = brood ? cy - 3.5 : cy - 10.8, dir = brood ? -side : -ps || 1;
            const fromX = px0 + (dir > 0 ? -1 : 1) * 40, fromY = py0 - 24;
            if (q < 1.2) { const e = ease(q / 1.2); par = { x: fromX + (px0 - fromX) * e, y: fromY + (py0 - fromY) * e - Math.sin(e * Math.PI) * 4, dir, pose: e > 0.92 ? 'perch' : 'fly', worm: !brood, side: ps }; }
            else if (q < 1.2 + stay) { const s2 = q - 1.2; par = { x: px0, y: py0, dir, pose: brood ? 'sit' : s2 > 1.2 && s2 < 2.8 ? 'feed' : 'perch', worm: !brood && s2 < 2.2, feeding: !brood && s2 > 1.0 && s2 < 2.9, side: ps }; }
            else { const e = ease((q - 1.2 - stay) / 1.2); par = { x: px0 + dir * e * 42, y: py0 - e * 28, dir, pose: 'fly', worm: false }; }
            break;
          }
        }
        const covered = par && par.pose === 'sit';
        if (!covered) {
          let fedK = -1;
          if (par && par.feeding) { let best = 1e9; slots.forEach((sx, k) => { if (u + eggBoost[k] >= hatchAt[k] + 0.8 && Math.abs(sx - par.x) < best) { best = Math.abs(sx - par.x); fedK = k; } }); }
          slots.forEach((sx, k) => {
            const h = hatchAt[k], uk = u + eggBoost[k], y = cy + 1;
            if (newClutch || uk < h) {
              const tq = newClutch ? 99 : h - uk, wob = (tq < 3 && Math.sin(u * 3.1 + k) > 0.55) || (t - cheepAt < 0.8 && Math.sin(t * 30) > 0) ? (Math.floor(t * 10) & 1 ? 1 : -1) * 0.65 : 0;
              actors.eggAt(sx, y, wob, tq < 1.5, k);
            } else {
              const age = uk - h;
              const beg = age > 0.8 && (drag || (par && par.pose !== 'fly') || (par && par.pose === 'fly' && par.worm) || t - cheepAt < 1.6 || hash(Math.floor(u / 2.2), k, seed) < 0.24);
              const fd = drag ? (px >= sx ? 1 : -1) : par && par.side ? par.side : (k * 2 < ne - 1 ? -1 : 1);
              actors.chick(sx, y - (age < 0.6 ? (0.6 - age) * 8 : 0), beg, k === fedK, t, k, fd);
              if (age < 4) {
                for (let q = 0; q < 6; q++) { put(g, Math.round(sx - 3 + q), Math.round(y + 1), egg[1]); put(g, Math.round(sx - 3 + q), Math.round(y), egg[2]); if (q === 0 || q === 5) put(g, Math.round(sx - 3 + q), Math.round(y - 1), egg[2]); }
              }
              if (age < 0.8) { const cyy = Math.round(y - 7 - age * 7), cxx = Math.round(sx - 3 + age * 5 * (k & 1 ? 1 : -1)); rect(g, cxx, cyy, 6, 1, egg[1]); rect(g, cxx + 1, cyy - 1, 4, 1, egg[2]); rect(g, cxx + 2, cyy - 2, 2, 1, egg[2]); }
              if (t - cheepAt < 1.6 && (Math.floor(t * 6) & 1) === 0) {
                const bx = Math.round(sx), by = Math.round(y - 15);
                put(g, bx - 3, by, yel); put(g, bx - 4, by - 1, down[3]); put(g, bx + 3, by, yel); put(g, bx + 4, by - 1, down[3]);
              }
            }
          });
        }
        for (let i = 0; i < n * n; i++) if (front[i]) d[i] = front[i];
        if (par) actors.bird(par.x, par.y, par.dir, par.pose, Math.floor(t * 7) & 1, par.worm, t);

        // Visitors: Ladybug / Bumblebee / Dewdrops / Rain + Drifting Petals
        if (visK === 'Ladybug') {
          const lx = Math.round(cx - 12 + ((t * 1.4) % 24)), ly = Math.round(cy + 4 + Math.sin((lx - cx) * 0.12) * 2);
          put(g, lx, ly, hx('#e03028')); put(g, lx + 1, ly, hx('#e03028')); put(g, lx, ly + 1, hx('#b02020')); put(g, lx + 2, ly, ink);
        } else if (visK === 'Bumblebee') {
          const bx = Math.round(cx + Math.sin(t * 1.4) * 16), by = Math.round(13 + Math.cos(t * 2.3) * 5);
          put(g, bx - 1, by, yel); put(g, bx, by, ink); put(g, bx + 1, by, yel);
          put(g, bx, by - 1 - (Math.floor(t * 12) & 1), hx('#e8f4fa'));
        } else if (visK === 'Dewdrops') {
          for (const dw of dewdrops) {
            const dropU = (t * 0.45 + dw.ph) % 2.4;
            const dy = dropU < 1.6 ? dw.y : Math.round(dw.y + (dropU - 1.6) * 18);
            if (dy < n) { put(g, dw.x, dy, hx('#d6f0fa')); if (dy + 1 < n) put(g, dw.x, dy + 1, hx('#98c8e2')); }
          }
        }
        if (C.rain) {
          const rc = hx('#a8c4dc');
          for (const r of rainDrops) {
            const rx = Math.round(((r.x - t * 6) % n + n) % n), ry = Math.round(((r.y + r.v * t) % n + n) % n);
            put(g, rx, ry, rc); put(g, rx + 1, ry - 1, rc);
          }
        }
        for (const p of petals) {
          const x = Math.round((((p.x + p.vx * t + Math.sin(t * 1.1 + p.ph) * 2) % (n + 6)) + n + 6) % (n + 6) - 3), y = Math.round(((p.y + p.vy * t) % (n + 6)) - 3);
          put(g, x, y, fl[3]); put(g, x + (Math.floor(t * 2.5 + p.ph) & 1), y + 1 - (Math.floor(t * 2.5 + p.ph) & 1), fl[2]);
        }
        for (const b of bursts) {
          const age = t - b.born; if (age >= 0 && age < b.life) put(g, Math.round(b.x + b.vx * age), Math.round(b.y + b.vy * age + 5 * age * age), b.c);
        }
        if (drag) {
          // Juicy red berry lure with leaf
          const rx = Math.round(px), ry = Math.round(py);
          put(g, rx, ry, hx('#e83834')); put(g, rx + 1, ry, hx('#f47864')); put(g, rx, ry + 1, hx('#a82026')); put(g, rx + 1, ry + 1, hx('#e83834')); put(g, rx, ry - 1, leaf[3]);
        }
        // Rare Find overlays
        if (rf.tier === 1) {
          // Rare · Silk Ribbon: fluttering sky-blue & gold satin bow woven into the front of the twig nest!
          const rx1 = cl(Math.round(cx + side * 8), 6, n - 7), ry1 = cl(Math.round(cy + 6), 8, n - 10);
          const rbH = hx('#b8ecff'), rbM = hx('#4ea8e0'), rbD = hx('#26649c'), rbG = hx('#ffe27a');
          // bow loops & golden knot
          put(g, rx1 - 2, ry1 - 1, rbH); put(g, rx1 - 1, ry1 - 1, rbM); put(g, rx1 - 2, ry1, rbM); put(g, rx1 - 1, ry1, rbD);
          put(g, rx1 + 1, ry1 - 1, rbH); put(g, rx1 + 2, ry1 - 1, rbM); put(g, rx1 + 1, ry1, rbM); put(g, rx1 + 2, ry1, rbD);
          put(g, rx1, ry1, rbG); put(g, rx1, ry1 - 1, WHITE);
          // twin swaying satin tails hanging below the nest rim
          for (let q = 1; q <= 6; q++) {
            const sw = Math.round(Math.sin(t * 2.6 - q * 0.55) * (q * 0.32));
            put(g, rx1 - 1 + sw, ry1 + q, q % 2 ? rbH : rbM);
            put(g, rx1 + 1 + sw, ry1 + q + (q > 3 ? 1 : 0), q % 2 ? rbM : rbD);
          }
        } else if (rf.tier === 2) {
          // Secret · Swallowtail: vibrant golden-and-ink swallowtail butterfly fluttering gracefully above the nest!
          const bx1 = cl(Math.round(cx + Math.sin(t * 1.15) * 14), 5, n - 6);
          const by1 = cl(Math.round(10 + Math.sin(t * 2.3) * 4.5), 4, Math.max(6, cy - 10));
          const open = (Math.floor(t * 8) % 3) !== 0;
          const bY = hx('#ffd844'), bH = hx('#fff6a8'), bO = hx('#f08234'), bI = hx('#1a1622'), bBl = hx('#68c4f4');
          // dark thorax body
          put(g, bx1, by1 - 1, bI); put(g, bx1, by1, bI); put(g, bx1, by1 + 1, bI);
          if (open) {
            // wide flapping golden swallowtail wings with ink trim & blue eyespots
            for (const sd of [-1, 1]) {
              put(g, bx1 + sd, by1 - 2, bI); put(g, bx1 + sd * 2, by1 - 2, bI); put(g, bx1 + sd * 3, by1 - 1, bI);
              put(g, bx1 + sd, by1 - 1, bH); put(g, bx1 + sd * 2, by1 - 1, bY);
              put(g, bx1 + sd, by1, bY); put(g, bx1 + sd * 2, by1, bO); put(g, bx1 + sd * 3, by1, bI);
              put(g, bx1 + sd, by1 + 1, bBl); put(g, bx1 + sd * 2, by1 + 1, bY);
              put(g, bx1 + sd * 2, by1 + 2, bI); // swallowtail tip!
            }
          } else {
            // folded upward stroke
            put(g, bx1 - 1, by1 - 2, bY); put(g, bx1 + 1, by1 - 2, bY);
            put(g, bx1 - 1, by1 - 1, bH); put(g, bx1 + 1, by1 - 1, bH);
            put(g, bx1 - 1, by1, bO); put(g, bx1 + 1, by1, bO);
          }
        }
      };
    },
  });
})();

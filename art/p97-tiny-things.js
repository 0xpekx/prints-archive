// Daily issue: from collections-replacements/lab/public/js/p97-tiny-things.js (server/tools/import-daily-issue.mjs), its counted pieces only
// Set 4 · Tiny Things: the smallest lives of a garden morning, seen so close they fill the frame: a ladybird
// climbing a perch, a dewy spider web at dawn, a caterpillar munching a leaf. Each piece has rich standard
// variety, tactile tap & drag interactions, and three transformative 1/1200 Legendary editions.
(function () {
  'use strict';
  const Math = window.Math;   // a local handle: hot loops look it up a lot
  const P = window.Proto, U = P.U, X = U.X, K = U.K4;
  const add = def => P.addPixel(Object.assign({ set: 4, fam: 'Tiny Things' }, def));
  const T = (g, k, v) => (g.trait ? g.trait(k, v) : v);
  const { mixPk: mix, put, rgb } = X;
  const hx = K.hx, TAU = Math.PI * 2;
  const cl = (v, a, b) => (v < a ? a : v > b ? b : v);
  const ramp = s => s.trim().split(/\s+/).map(hx);
  const WHITE = hx('#fffdf8');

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

  const ease = u => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));
  const lin = (u, a, b) => cl((u - a) / (b - a), 0, 1);
  // a material ramp under a light: shadow steps lean to the ambient, lit steps to the key
  const under = (r, L) => r.map((c, i) => { const k = r.length > 1 ? i / (r.length - 1) : 0.5; return mix(mix(c, L.amb, L.sh * (1 - k * 0.7)), L.key, L.lt * k * k); });
  // light adds: c + l * a, per channel
  const addL = (c, l, a) => {
    let r = (c & 255) + (l & 255) * a; if (r > 255) r = 255;
    let g = ((c >> 8) & 255) + ((l >> 8) & 255) * a; if (g > 255) g = 255;
    let b = ((c >> 16) & 255) + ((l >> 16) & 255) * a; if (b > 255) b = 255;
    return (0xff000000 | ((b & 255) << 16) | ((g & 255) << 8) | (r & 255)) >>> 0;
  };
  const imul = Math.imul, hash = (x, y, s = 0) => { let h = imul(x | 0, 374761393) + imul(y | 0, 668265263) + imul(s | 0, 1274126177) | 0; h = imul(h ^ h >>> 13, 1103515245); return ((h ^ h >>> 16) >>> 0) / 4294967296; };

  // K.commit inside a box only (a small object on a big layer): ink outline, then the layer's cells, then clear them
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
  // commit with a directional offset drop shadow (for Paper Cutout)
  function commitShadow(g, L, ink, shCol, dx, dy, x0, y0, x1, y1) {
    const { n, d } = g, s = L.d;
    x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0)); x1 = Math.min(n - 1, Math.ceil(x1)); y1 = Math.min(n - 1, Math.ceil(y1));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      if (!s[y * n + x]) continue;
      const sx = x + dx, sy = y + dy;
      if (sx >= 0 && sx < n && sy >= 0 && sy < n && !s[sy * n + sx]) d[sy * n + sx] = mix(d[sy * n + sx], shCol, 0.52);
    }
    commitBox(g, L, ink, x0, y0, x1, y1);
  }

  // an out-of-focus background: soft discs (a core and a half-mixed rim), and bokeh (light added, a brighter rim)
  function blur(g0) {
    const { n, d } = g0;
    return {
      soft(cx, cy, r, c) { K.ell(g0, cx, cy, r, r, (x, y, nx, ny) => { const i = y * n + x; return nx * nx + ny * ny > 0.62 ? mix(d[i], c, 0.5) : c; }); },
      bokeh(cx, cy, r, c, a) { K.ell(g0, cx, cy, r, r, (x, y, nx, ny) => { const i = y * n + x, q = nx * nx + ny * ny; return addL(d[i], c, q > 0.55 ? a * 1.4 : a); }); },
      stalk(x0, lean, w0, c, lit, ls, y0 = 0, y1 = n) {
        for (let y = Math.max(0, y0); y < Math.min(n, y1); y++) {
          const cx = x0 + lean * Math.pow((y1 - y) / n, 1.4), w = w0 * Math.min(1, 0.25 + 1.2 * (y - y0) / (y1 - y0));
          for (let x = Math.floor(cx - w - 1); x <= Math.ceil(cx + w + 1); x++) {
            if (x < 0 || x >= n) continue;
            const e = w - Math.abs(x + 0.5 - cx), i = y * n + x;
            if (e < -0.8) continue;
            const col = (x + 0.5 - cx) * ls < -w * 0.3 ? lit : c;
            d[i] = e < 0.4 ? mix(d[i], col, 0.5) : col;
          }
        }
      },
    };
  }
  // a twinkle: a bead's glint grows into a small four-armed star of added light
  function star(g, x, y, c, k) {
    if (k <= 0) return;
    const { n, d } = g, at = (q, r, a) => { if (q >= 0 && q < n && r >= 0 && r < n) d[r * n + q] = addL(d[r * n + q], c, a); };
    at(x, y, 0.9 * k);
    const arm = k > 0.75 ? 3 : k > 0.4 ? 2 : 1;
    for (let s = 1; s <= arm; s++) { const a = 0.75 * k * (1 - (s - 1) / (arm + 0.5)); at(x - s, y, a); at(x + s, y, a); at(x, y - s, a); at(x, y + s, a); }
  }
  // soft additive glow disc (fast, small radius)
  function addGlow(g, cx, cy, rad, col, str) {
    const { n, d } = g, r2 = rad * rad, invR2 = 1 / r2;
    const lr = col & 255, lg = (col >> 8) & 255, lb = (col >> 16) & 255;
    const y0 = Math.max(0, Math.floor(cy - rad)), y1 = Math.min(n - 1, Math.ceil(cy + rad));
    for (let y = y0; y <= y1; y++) {
      const dy = y + 0.5 - cy, dy2 = dy * dy;
      if (dy2 >= r2) continue;
      const hx0 = Math.sqrt(r2 - dy2);
      const x0 = Math.max(0, Math.ceil(cx - hx0 - 0.5)), x1 = Math.min(n - 1, Math.floor(cx + hx0 - 0.5));
      const row = y * n;
      for (let x = x0; x <= x1; x++) {
        const dx = x + 0.5 - cx, q = (dx * dx + dy2) * invR2;
        if (q < 1) {
          const i = row + x, omq = 1 - q, a = omq * omq * str, c = d[i];
          let r = (c & 255) + lr * a; if (r > 255) r = 255;
          let gg = ((c >> 8) & 255) + lg * a; if (gg > 255) gg = 255;
          let b = ((c >> 16) & 255) + lb * a; if (b > 255) b = 255;
          d[i] = (0xff000000 | ((b & 255) << 16) | ((gg & 255) << 8) | (r & 255)) >>> 0;
        }
      }
    }
  }
  // filled polygon helper (convex/simple scanline, super fast for 50x50 stained glass)
  function fillPoly(g, pts, fn) {
    const { n, d } = g, m = pts.length;
    let y0 = n, y1 = -1;
    for (let i = 0; i < m; i++) { if (pts[i][1] < y0) y0 = pts[i][1]; if (pts[i][1] > y1) y1 = pts[i][1]; }
    y0 = Math.max(0, Math.floor(y0)); y1 = Math.min(n - 1, Math.ceil(y1));
    const xs = [];
    for (let y = y0; y <= y1; y++) {
      xs.length = 0;
      const py = y + 0.5;
      for (let i = 0, j = m - 1; i < m; j = i++) {
        const ay = pts[j][1], by = pts[i][1];
        if ((ay <= py && by > py) || (by <= py && ay > py)) {
          xs.push(pts[j][0] + (py - ay) / (by - ay) * (pts[i][0] - pts[j][0]));
        }
      }
      if (xs.length < 2) continue;
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const x0 = Math.max(0, Math.ceil(xs[k] - 0.5)), x1 = Math.min(n - 1, Math.floor(xs[k + 1] - 0.5));
        for (let x = x0; x <= x1; x++) d[y * n + x] = fn(x, y);
      }
    }
  }

  // ================================================================ 1. LADYBIRD
  const LB_LIGHT = {
    Morning: { sky: ramp('#b6d8e4 #a8ccd0 #8ab2a6 #668e82'), key: hx('#fff2c4'), amb: hx('#24485c'), sh: 0.26, lt: 0.22, bok: hx('#fff6d6'),
      bed: ramp('#18302c #224238 #305640 #446e4c #5e8854 #82a460') },
    Dawn: { sky: ramp('#ecbeb2 #d8a6a4 #ae8e9c #7a748c'), key: hx('#ffd8aa'), amb: hx('#362c5e'), sh: 0.32, lt: 0.26, bok: hx('#ffe2c6'),
      bed: ramp('#1e2038 #2a2e44 #3c424c #545a54 #70725c #968c68') },
    Golden: { sky: ramp('#fae09c #f0be74 #d89658 #a86e4c'), key: hx('#ffcf70'), amb: hx('#34223a'), sh: 0.3, lt: 0.3, bok: hx('#ffea9e'),
      bed: ramp('#1e1c28 #2c2a2e #3e3e34 #58563a #786e42 #a48a4c') },
    Sunshower: { sky: ramp('#7a9cb8 #94b6c8 #b6d2d6 #cce0cc'), key: hx('#fff6d0'), amb: hx('#264262'), sh: 0.24, lt: 0.26, bok: hx('#fff8dc'),
      bed: ramp('#162c32 #203e3e #2c5646 #3e704e #568c58 #7ca866') },
    Twilight: { sky: ramp('#141c3c #202854 #34386e #584e82'), key: hx('#ffdc92'), amb: hx('#16183a'), sh: 0.44, lt: 0.3, bok: hx('#ffe498'),
      bed: ramp('#0c1428 #142236 #1e3242 #2c4650 #405c5c #5a7668') },
  };
  const GRASS = ramp('#142e1e #20462a #306232 #46823a #68a446 #9ec860');
  const BROAD = ramp('#122a24 #1c4030 #285c38 #3a7842 #58984e #88bc66');
  const TWIG = ramp('#1e1412 #34221c #4e3428 #6e4c36 #926a48 #b88e64');
  const SHELLS = {
    Red: { c: ramp('#4a0e16 #8e1a1c #ca2e22 #e85430 #fa9066'), spot: hx('#1c1218'), spotL: hx('#3c2830'), counts: [7, 7, 2, 5, 10] },
    Orange: { c: ramp('#5a1c10 #9e3a14 #da681c #f2902e #fabe6a'), spot: hx('#f4e8ca'), spotL: hx('#fff8e6'), counts: [10, 12, 14] },
    Yellow: { c: ramp('#5c3810 #9e6a14 #daa21c #f2c43a #fae27c'), spot: hx('#1c1418'), spotL: hx('#3c3028'), counts: [14, 16, 12] },
    Black: { c: ramp('#140c14 #221622 #322430 #483844 #6e5a64'), spot: hx('#d42e24'), spotL: hx('#f45e3c'), counts: [2, 4, 2] },
    Cream: { c: ramp('#624e44 #8c7668 #bca896 #e0d2c0 #f8f0e2'), spot: hx('#6a1c30'), spotL: hx('#98324a'), counts: [7, 10, 12] },
  };
  const LB_BODY = ramp('#120c14 #1e1620 #302430 #4e3e48'), LB_CREAM = hx('#efe6cc'), LB_INK = hx('#140b14');
  const SPOTS = [[0.5, -0.4], [0.55, 0.3], [0.24, 0.62], [0.82, -0.02], [0.26, -0.05], [0.68, 0.7], [0.78, -0.55], [0.42, 0.9]];
  const WING_EDGE = hx('#4a3226'), WING_VEIN = hx('#4a3024'), WING_FILL = hx('#b89670');
  const RAINBOW = ramp('#e86c68 #f0a856 #f2da66 #68b882 #62a4d8 #8a78c4');

  function bugOf(seed, ci, home, firstShell) {
    const keys = Object.keys(SHELLS);
    const sk = ci === 0 ? firstShell : keys[Math.floor(hash(ci, 7, seed) * keys.length)];
    const S = SHELLS[sk], count = home && ci === 0 ? 7 : S.counts[Math.floor(hash(ci, 8, seed) * S.counts.length)];
    const per = Math.min(SPOTS.length, count >> 1), r = count <= 4 ? 0.27 : count <= 7 ? 0.24 : count <= 10 ? 0.2 : 0.17;
    const spots = [];
    for (let k = 0; k < per; k++) { const [u, v] = SPOTS[k]; spots.push([u + (hash(ci, k, seed + 3) - 0.5) * 0.08, v + (hash(ci, k, seed + 4) - 0.5) * 0.08, r]); }
    if (count === 2) spots[0] = [0.48, -0.12, 0.32];
    return { sk, S, count, spots, mid: count & 1 };
  }

  add({
    name: 'Ladybird', countTraits: ["Perch","Shell","Air","Rare Find"], seed: 0, sizes: [50], fps: 12,
    interactive: 'Tap to flick the perch and burst sparkling dew — tap the ladybird to pop open its wings! Hold or drag to shine a warm beam and guide the ladybird.',
    recipe: 'Right down among the meadow, a spotted ladybird climbs a grass blade, broad leaf, dandelion clock or mossy twig, spreads its painted shell and takes wing. Varied skies, sunshowers and fireflies shift the mood, with three rare Legendary worlds: Hardlight Wing, Platinum Carapace and Bioluminescent. Tap to flick or pop wings; drag to shine a guiding sunbeam.',
    make(R, U, g) {
      const { n, d } = g;
      const leg = legOf(g, 'Ladybird', ['Hardlight Wing', 'Platinum Carapace', 'Bioluminescent']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');

      // Standard rolls (always drawn identically from R regardless of leg)
      const seed = R.int(1, 9999);
      const lightK = wpickH(R, g, 'Morning', [['Dawn', 22], ['Golden', 22], ['Morning', 24], ['Sunshower', 18], ['Twilight', 14]]);
      const perchK = wpickH(R, g, 'Grass Blade', [['Broad Leaf', 26], ['Dandelion', 26], ['Grass Blade', 26], ['Twig', 22]]);
      const shell0K = wpickH(R, g, 'Red', [['Orange', 24], ['Yellow', 22], ['Red', 26], ['Black', 16], ['Cream', 12]]);
      const airK = wpickH(R, g, 'Dewy', [['Breezy', 26], ['Dewy', 32], ['Sunshower', 22], ['Fireflies', 20]]);
      const flowerK = wpickH(R, g, 'Daisies', [['Poppies', 24], ['Buttercups', 22], ['Daisies', 22], ['Bluebells', 18], ['Clover', 14]]);
      const ls = g.home ? -1 : R.sign();
      const skyH = g.home ? 17 : R.int(12, 21);
      const Wbase = perchK === 'Grass Blade' ? (g.home ? 4.2 : R.range(3.6, 4.6)) : perchK === 'Broad Leaf' ? R.range(8.5, 11) : perchK === 'Dandelion' ? R.range(2.2, 2.8) : R.range(2.6, 3.6);
      const tipY = perchK === 'Dandelion' ? R.int(11, 15) : (g.home ? 7 : R.int(5, 11));
      const bx = g.home ? 26 : R.range(16, 34);
      const lean = (g.home ? 1 : R.sign()) * (g.home ? 7 : R.range(3, 13));
      const off = g.home ? 4.3 : R.range(0.5, 9.5);
      const nd = g.home ? 5 : R.int(3, 6);
      const drops = [];
      for (let k = 0; k < nd; k++) drops.push({ u: R.range(0.14, 0.94), s: R.range(-0.72, 0.72), big: R.bool(0.42), ph: R.range(0, 40) });
      drops.push({ u: 0.04, s: 0, big: true, ph: R.range(0, 40), tip: true });
      // Pre-roll bg meadow params so R stream stays clean
      const sunX = ls < 0 ? R.range(-2, 10) : R.range(n - 10, n + 2);
      const flCount = g.home ? 7 : R.int(5, 9);

      const Lp = K.layer(n);
      const bg = new Uint32Array(n * n), g0 = { n, d: bg }, B = blur(g0);

      // ---------------- LEGENDARY 0: HARDLIGHT WING (Tron-like) ----------------
      if (leg && leg.id === 0) {
        const LR = leg.R;
        const specK = wpick(LR, [['Cyan & Magenta', 34], ['Amber & Cyan', 33], ['Violet & Ice', 33]]);
        const arenaK = wpick(LR, [['Horizon Grid', 34], ['Circuit Spires', 33], ['Identity Ring', 33]]);
        const formK = wpick(LR, [['Prism Poly', 34], ['Laser Wire', 33], ['Pulse Matrix', 33]]);
        T(g, 'Spectrum', specK); T(g, 'Arena', arenaK); T(g, 'Construct', formK);
        const SP = {
          'Cyan & Magenta': {
            pri: ramp('#082438 #0c5878 #169ec4 #48e4f8 #d4fcff'),
            sec: ramp('#3c0a34 #841468 #d428a0 #ff64cc #ffd2f4'),
            core: hx('#eefeff'), voidR: ramp('#050714 #090d24 #10173a #192452'),
          },
          'Amber & Cyan': {
            pri: ramp('#341206 #762c0a #c45812 #fc9a28 #ffea9c'),
            sec: ramp('#08263c #0e6082 #1cb0d4 #5ceeff #d8feff'),
            core: hx('#fff8dc'), voidR: ramp('#060816 #0b1026 #121a3c #1c2654'),
          },
          'Violet & Ice': {
            pri: ramp('#1a0a36 #441678 #7c2cc4 #b860f8 #eed4ff'),
            sec: ramp('#082438 #12587e #28a6d4 #72ecff #e2fdff'),
            core: hx('#f6ecff'), voidR: ramp('#060616 #0c0b28 #161442 #221d5c'),
          },
        }[specK];
        const INK = SP.voidR[0], hzY = 27;
        // Precompute pitch-dark indigo void + glowing neon perspective grid floor
        for (let y = 0; y < n; y++) {
          const band = y < 10 ? 0 : y < 18 ? 1 : y < hzY ? 2 : 0;
          for (let x = 0; x < n; x++) bg[y * n + x] = SP.voidR[band];
        }
        // Subtle neon horizon glow spill
        for (let y = hzY - 6; y <= hzY + 4; y++) {
          const k = 1 - Math.abs(y - hzY) / 6.5;
          for (let x = 0; x < n; x++) bg[y * n + x] = addL(bg[y * n + x], SP.sec[2], k * 0.28);
        }
        // Perspective Tron floor grid (y = hzY..n-1)
        const hRows = [hzY, hzY + 2, hzY + 5, hzY + 9, hzY + 14, hzY + 20];
        for (let ri = 0; ri < hRows.length; ri++) {
          const ry = hRows[ri];
          if (ry >= 0 && ry < n) {
            const col = ri === 0 ? SP.sec[3] : ri < 3 ? SP.sec[2] : SP.sec[1];
            for (let x = 0; x < n; x++) bg[ry * n + x] = col;
          }
        }
        for (let gi = -5; gi <= 5; gi++) {
          const xTop = 24.5 + gi * 3.8, xBot = 24.5 + gi * 13.5;
          X.line(g0, xTop, hzY, xBot, n - 1, Math.abs(gi) <= 1 ? SP.sec[2] : SP.sec[1]);
        }
        // Arena focal architecture in upper obsidian void (subtly dimmed so the Hardlight Ladybird pops #1!)
        if (arenaK === 'Horizon Grid') {
          const pts = [0, 27, 8, 17, 15, 23, 25, 13, 35, 22, 42, 16, 49, 27];
          for (let i = 0; i < pts.length - 2; i += 2) {
            X.line(g0, pts[i], pts[i + 1], pts[i + 2], pts[i + 3], SP.pri[1]);
          }
          for (let k = 0; k < 18; k++) {
            const sx = LR.int(2, n - 3), sy = LR.int(2, 15);
            bg[sy * n + sx] = addL(bg[sy * n + sx], SP.core, 0.25 + LR() * 0.35);
          }
        } else if (arenaK === 'Circuit Spires') {
          for (const [x0, w, top] of [[2, 7, 5], [41, 7, 7]]) {
            for (let y = top; y < hzY; y++) for (let x = x0; x < x0 + w; x++) {
              const edge = x === x0 || x === x0 + w - 1 || y === top;
              bg[y * n + x] = edge ? SP.pri[1] : SP.voidR[1];
            }
            for (let y = top + 3; y < hzY - 2; y += 4) {
              X.line(g0, x0 + 1, y, x0 + w - 2, y, SP.sec[1]);
              put(g0, x0 + (w >> 1), y, SP.pri[3]);
            }
          }
        } else {
          // Giant glowing Tron identity-disc ring centered behind construct (deep neon so beetle dominates!)
          const rcx = 24.5, rcy = 21;
          for (let y = 2; y < 40; y++) for (let x = 4; x < n - 4; x++) {
            const r = Math.hypot(x - rcx, y - rcy);
            if (Math.abs(r - 18.2) < 0.75) bg[y * n + x] = SP.pri[1];
            else if (Math.abs(r - 15.6) < 0.65) bg[y * n + x] = SP.sec[1];
            else if (Math.abs(r - 17) < 1.6) bg[y * n + x] = addL(bg[y * n + x], SP.pri[0], 0.45);
          }
        }

        const railBx = LR.range(21, 28), railLean = (railBx < 24.5 ? 1 : -1) * LR.range(3, 7);
        const railX = u => railBx + railLean * Math.pow(1 - u, 1.35);
        const bug = bugOf(seed, 0, false, shell0K);
        let surgeT = -99, surgeX = 25, surgeY = 25;
        const sparks = [];

        return (t, dt, f) => {
          for (const tp of g.input.taps()) {
            surgeT = t; surgeX = tp.x * n; surgeY = tp.y * n;
            for (let k = 0; k < 12; k++) {
              const a = k * TAU / 12 + hash(k, f, 17) * 0.3;
              const spd = 12 + hash(k, f, 18) * 14;
              sparks.push({ x: surgeX, y: surgeY, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, t0: t, col: k & 1 ? SP.pri[3] : SP.sec[3] });
            }
          }
          const hold = g.input.down && g.input.inside;
          const gx = hold ? g.input.x * n : 25, gy = hold ? g.input.y * n : 24;
          d.set(bg);

          // Animated horizontal scan pulse sweeping down the perspective floor
          const scanY = hzY + Math.floor(((t * 14) % (n - hzY)));
          for (let x = 0; x < n; x++) d[scanY * n + x] = addL(d[scanY * n + x], SP.sec[2], 0.36);

          // Hard-light ladybird construct position (kept centered & cleanly framed!)
          const tc = t + off;
          const cyBase = 23.5 + Math.sin(tc * 0.75) * 3.5;
          const cy = hold ? cl(gy, 14, 36) : cyBase;
          const uBug = cl((cy - 14) / (n - 14), 0, 1);
          const cx = hold ? cl(railX(uBug) + (gx - railX(uBug)) * 0.45, 13, n - 13) : railX(uBug);
          // Sleek crack-open at rest (keeps iconic ladybird silhouette!), dramatic flare on tap/hold!
          const wingSpan = cl(0.72 + 0.28 * Math.sin(tc * 1.1) + (hold ? 0.3 : 0) + (t - surgeT < 1.2 ? 0.3 : 0), 0.65, 1.0);
          const open = cl(Math.max(0.08 + 0.14 * (0.5 + 0.5 * Math.sin(tc * 1.1)), hold ? 0.55 : 0, t - surgeT < 1.2 ? 0.72 : 0), 0.06, 0.75);

          // Sleek Hard-Light Energy Conduit Rail rising directly beneath the ladybird (no awkward horn sticking past!)
          const railTop = Math.max(12, Math.round(cy + 2));
          for (let y = railTop; y < n; y++) {
            const u = (y - 14) / (n - 14), rxC = railX(cl(u, 0, 1));
            const hw = 1.4 + cl(u, 0, 1) * 1.1;
            for (let x = Math.floor(rxC - hw - 1); x <= Math.ceil(rxC + hw + 1); x++) {
              if (x < 0 || x >= n) continue;
              const dx = Math.abs(x + 0.5 - rxC);
              if (dx > hw) continue;
              d[y * n + x] = dx < 0.6 ? SP.pri[4] : dx > hw - 0.8 ? SP.sec[2] : mix(d[y * n + x], SP.pri[1], 0.75);
            }
          }
          // Zipping photon packets climbing the energy conduit rail
          for (let k = 0; k < 3; k++) {
            const u = 1 - (((t * 0.55 + k * 0.33) % 1 + 1) % 1);
            const py = Math.round(railTop + u * (n - 1 - railTop)), px = Math.round(railX(cl((py - 14) / (n - 14), 0, 1)));
            if (px >= 1 && px < n - 1 && py >= 1 && py < n - 1) {
              d[py * n + px] = SP.core;
              d[py * n + px - 1] = SP.pri[3]; d[py * n + px + 1] = SP.pri[3];
            }
          }

          // Tap shockwave ring
          if (t - surgeT < 1.0) {
            const u = (t - surgeT), rad = u * 30, str = (1 - u) * 0.75;
            for (let a = 0; a < 24; a++) {
              const ang = a * TAU / 24;
              const rx = Math.round(surgeX + Math.cos(ang) * rad), ry = Math.round(surgeY + Math.sin(ang) * rad);
              if (rx >= 0 && rx < n && ry >= 0 && ry < n) d[ry * n + rx] = addL(d[ry * n + rx], SP.sec[3], str);
            }
          }

          // Additive hard-light energy glow spilling onto grid & rail
          addGlow(g, cx, cy, 13, SP.pri[2], 0.28 + wingSpan * 0.12);

          // Iconic translucent solid-light geometric delta wings fanning symmetrically from the shell!
          const flp = Math.sin(t * (10 + (t - surgeT < 1.0 ? 12 : 0))) * 0.1;
          for (const s of [-1, 1]) {
            const L = 16.5 * wingSpan, ca = Math.cos(flp - 0.26), sa = Math.sin(flp - 0.26);
            const sx = cx + s * 4.5, sy = cy - 2.5;
            const tx = sx + s * L * ca, ty = sy + L * sa;
            const bx2 = sx + s * L * 0.66 * ca, by2 = sy + L * 0.66 * sa + 6.0 * wingSpan;
            const ix2 = sx + s * 2.0, iy2 = sy + 4.8 * wingSpan;
            fillPoly(g, [[sx, sy], [tx, ty], [bx2, by2], [ix2, iy2]], (x, y) => {
              const i = y * n + x;
              const diag = ((x + y) & 3) === 0;
              return addL(mix(d[i], SP.pri[1], 0.55), diag ? SP.pri[3] : SP.pri[2], diag ? 0.34 : 0.18);
            });
            X.line(g, sx, sy, tx, ty, SP.core);
            X.line(g, tx, ty, bx2, by2, SP.sec[3]);
            X.line(g, bx2, by2, ix2, iy2, SP.pri[3]);
            X.line(g, sx, sy + 1, bx2, by2, SP.pri[3]);
          }

          // Crisp iconic domed Hard-Light Ladybird Carapace with glowing circuit edges & neon spots!
          const rx = 7.6, ry = 8.6, pY = cy - ry * 0.78;
          K.ell(Lp, cx, pY, 5.1, 3.0, (x, y, nx, ny) => (Math.abs(nx) > 0.55 ? SP.sec[3] : ny < -0.35 ? SP.pri[3] : SP.voidR[2]));
          K.ell(Lp, cx, pY - 2.7, 2.8, 1.8, (x, y, nx) => (Math.abs(nx) > 0.36 && Math.abs(nx) < 0.76 ? SP.core : SP.pri[1]));
          if (open > 0.12) {
            K.ell(Lp, cx, cy + 0.5, 3.6, ry - 1.4, (x, y, nx, ny) => {
              const q = nx * nx + ny * ny;
              return q < 0.22 ? SP.core : (y + (f & 3)) % 3 === 0 ? SP.sec[2] : SP.voidR[1];
            });
          }
          for (let y = Math.floor(cy - ry - 2); y <= Math.ceil(cy + ry + 1); y++) for (let x = Math.floor(cx - rx - 6); x <= Math.ceil(cx + rx + 6); x++) {
            if (x < 0 || x >= n || y < 0 || y >= n) continue;
            for (const s of [-1, 1]) {
              const v = (y + 0.5 - cy) / ry; if (v < -1 || v > 1) continue;
              const o = open * (0.7 + 2.2 * (v + 1) / 2), sc = 1 - 0.18 * open, wx = s * (x + 0.5 - cx) - o, u = wx / (rx * sc);
              if (u < 0 || u > 1 || u * u + v * v > 1) continue;
              const q = u * u + v * v;
              const rim = q > 0.76 || wx < 0.85;
              let c;
              if (rim) {
                c = q > 0.88 ? SP.core : SP.pri[4];
              } else if (formK === 'Prism Poly') {
                // Translucent deep solid-light facets (dark enough inside that glowing spots & circuit rim POP!)
                const facet = (u * 1.4 - v * 0.9) > 0.55 ? 3 : (u + v) < 0.35 ? 2 : 1;
                c = mix(d[y * n + x], SP.pri[facet], 0.82);
                if (Math.abs(u - v * 0.5 - 0.38) < 0.07) c = SP.pri[4];
              } else if (formK === 'Laser Wire') {
                const rib = Math.abs(u - 0.5) < 0.08 || Math.abs(v) < 0.1;
                c = rib ? SP.pri[3] : mix(d[y * n + x], SP.pri[0], 0.82);
              } else {
                const scan = Math.abs(((v + 1) * 0.5 - ((t * 0.9) % 1))) < 0.13;
                const hex = (((x >> 1) + (y >> 1)) & 1) === 0;
                c = scan ? SP.core : mix(d[y * n + x], hex ? SP.pri[2] : SP.pri[1], 0.82);
              }
              // Unmistakable glowing neon ladybird spots in contrasting secondary accent!
              for (const sp of bug.spots) {
                const sd = (u - sp[0]) ** 2 + (v - sp[1]) ** 2, sr2 = sp[2] * sp[2] * 0.8;
                if (sd < sr2) c = sd < sr2 * 0.25 ? SP.core : SP.sec[3];
              }
              put(Lp, x, y, c);
            }
          }
          commitBox(g, Lp, INK, cx - rx - 8, cy - ry - 7, cx + rx + 8, cy + ry + 3);

          // Laser vector legs & glowing twin antennae
          for (const s of [-1, 1]) for (let k = 0; k < 3; k++) {
            const ly = cy - 4 + k * 3.8;
            X.line(g, cx + s * (rx - 0.5), ly, cx + s * (rx + 2.6), ly + (k - 1) * 1.4, SP.pri[3]);
            put(g, Math.round(cx + s * (rx + 2.6)), Math.round(ly + (k - 1) * 1.4), SP.sec[3]);
          }
          const hy = Math.round(pY - 4.4);
          for (const s of [-1, 1]) {
            X.line(g, cx + s * 1.2, hy, cx + s * 3.8, hy - 3, SP.sec[3]);
            put(g, Math.round(cx + s * 3.8), hy - 3, SP.core);
          }

          // Hold/Drag holographic targeting reticle & energy tether
          if (hold) {
            const rx0 = Math.round(gx), ry0 = Math.round(gy);
            addGlow(g, rx0, ry0, 9, SP.sec[3], 0.42);
            X.line(g, cx, cy - 3, rx0, ry0, SP.pri[3]);
            X.line(g, rx0 - 3, ry0, rx0 + 3, ry0, SP.core);
            X.line(g, rx0, ry0 - 3, rx0, ry0 + 3, SP.core);
          }
          // Tap data sparks
          for (let i = sparks.length - 1; i >= 0; i--) {
            const sk = sparks[i], age = t - sk.t0;
            if (age > 0.85) { sparks.splice(i, 1); continue; }
            const px = Math.round(sk.x + sk.vx * age), py = Math.round(sk.y + sk.vy * age);
            if (px >= 0 && px < n && py >= 0 && py < n) d[py * n + px] = age < 0.25 ? SP.core : sk.col;
          }
        };
      }

      // ---------------- LEGENDARY 1: PLATINUM CARAPACE (Metal) ----------------
      if (leg && leg.id === 1) {
        const LR = leg.R;
        const ledK = wpick(LR, [['Laser Crimson', 34], ['Cryo Cyan', 33], ['Overdrive Amber', 33]]);
        const deckK = wpick(LR, [['Carbon Twill', 34], ['Brushed Bay', 33], ['Hex Stealth', 33]]);
        const armorK = wpick(LR, [['Mirror Platinum', 34], ['Carbon Split', 33], ['Stealth Spine', 33]]);
        T(g, 'LED', ledK); T(g, 'Deck', deckK); T(g, 'Armor', armorK);
        const PLAT = ramp('#283244 #526078 #8494ad #bccad9 #ebf3fa');
        const CARB = ramp('#0e121c #181e2c #262e40 #38445a');
        const LED = {
          'Laser Crimson': { d: hx('#6e1022'), m: hx('#e01e3c'), b: hx('#ff5872'), c: hx('#ffd8e0') },
          'Cryo Cyan': { d: hx('#0a4c68'), m: hx('#14b4dc'), b: hx('#5ef2ff'), c: hx('#e0feff') },
          'Overdrive Amber': { d: hx('#663408'), m: hx('#dc7e14'), b: hx('#ffc238'), c: hx('#fff2be') },
        }[ledK];
        const INK = hx('#090c14');

        // Precompute sleek aerospace carbon & brushed platinum deck backdrop
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          let c;
          if (deckK === 'Carbon Twill') {
            // Crisp diagonal 2x2 matte carbon fiber twill weave
            const tw = ((x + y) & 3);
            c = tw === 0 ? CARB[2] : tw === 2 ? CARB[0] : CARB[1];
            if (y < 14 && ((x + y) & 1) === 0) c = mix(c, PLAT[1], 0.22);
          } else if (deckK === 'Brushed Bay') {
            // Precision horizontal brushed gunmetal/platinum studio bulkhead
            const br = hash(x >> 2, y, 47);
            c = y % 12 === 0 ? CARB[0] : y % 12 === 1 ? PLAT[2] : br < 0.3 ? CARB[2] : CARB[1];
            if (Math.abs(y - 11) < 3) c = mix(c, PLAT[3], (1 - Math.abs(y - 11) / 3) * 0.4);
          } else {
            // Hex Stealth dark titanium panels
            const hx0 = (x % 8), hy0 = ((y + ((x >> 3) & 1) * 4) % 8);
            const seam = hx0 === 0 || hy0 === 0;
            const bev = hx0 === 1 || hy0 === 1;
            c = seam ? CARB[0] : bev ? CARB[3] : CARB[1];
          }
          // Machined brushed-platinum chamfered docking ring (subtle metallic contrast so carapace pops #1!)
          const r = Math.hypot(x - 24.5, y - 24.5);
          if (r > 22.0 && r < 23.6) {
            const spec = (x - 24.5) + (y - 24.5) < -10;
            c = r > 22.9 ? CARB[0] : spec ? PLAT[3] : PLAT[1];
          } else if (r >= 23.6) {
            c = CARB[0];
          }
          bg[y * n + x] = c;
        }
        // Subtle 4 micro LED status ticks on the outer platinum docking ring
        for (const [tx, ty] of [[24, 2], [24, 47], [2, 24], [47, 24]]) {
          bg[ty * n + tx] = LED.b; bg[ty * n + tx + 1] = LED.m;
        }

        const bug = bugOf(seed, 0, false, shell0K);
        let boost = 0, boostT = -99;
        const sparks = [];

        return (t, dt, f) => {
          for (const tp of g.input.taps()) {
            boost = 1.6; boostT = t;
            for (let k = 0; k < 10; k++) {
              const a = k * TAU / 10 + hash(k, f, 23) * 0.3;
              sparks.push({ x: tp.x * n, y: tp.y * n, vx: Math.cos(a) * (10 + hash(k, f, 24) * 14), vy: Math.sin(a) * (10 + hash(k, f, 25) * 12) - 4, t0: t, led: (k & 1) === 0 });
            }
          }
          const hold = g.input.down && g.input.inside;
          const gx = hold ? g.input.x * n : 24.5, gy = hold ? g.input.y * n : 22;
          if (hold) boost = Math.max(boost, 1.1);
          boost = Math.max(0, boost - dt * 1.1);
          d.set(bg);

          // Sweeping anisotropic studio key-light sheen
          const specShift = hold ? ((gx - 24.5) / 18) : Math.sin(t * 1.15) * 0.85;

          // Precision-machined Brushed Platinum & Carbon Stabilizer Rail + razor LED strip
          const scx = 24.5;
          for (let y = 7; y < n - 1; y++) {
            const ledPulse = 0.55 + 0.45 * Math.sin(t * 4.5 - y * 0.25) + boost * 0.4;
            for (let dx = -2; dx <= 2; dx++) {
              const x = Math.round(scx + dx);
              if (x < 0 || x >= n) continue;
              let c;
              if (dx === 0) c = ledPulse > 0.9 ? LED.c : ledPulse > 0.55 ? LED.b : LED.m;
              else if (dx === -1) c = (y % 6 === 0) ? PLAT[4] : PLAT[2];
              else if (dx === 1) c = CARB[1];
              else c = dx < 0 ? PLAT[1] : CARB[0];
              d[y * n + x] = c;
            }
          }
          addGlow(g, scx, 12 + ((t * 14) % 30), 5, LED.m, 0.2 + boost * 0.14);

          // Stealth Metallic Ladybird — iconic rounded carapace at rest, splits dramatically on tap/hold!
          const tc = t + off;
          const cy = hold ? cl(gy, 14, 37) : (25 + Math.sin(tc * 0.72) * 3.8);
          const cx = hold ? cl(24.5 + (gx - 24.5) * 0.38, 15, 34) : 24.5;
          const open = cl(Math.max(0.04 + 0.14 * (0.5 + 0.5 * Math.sin(tc * 0.95)), boost * 0.55, hold ? 0.55 : 0), 0.04, 0.65);
          const wingSpan = cl(0.62 + 0.32 * (0.5 + 0.5 * Math.sin(tc * 0.95)) + boost * 0.3, 0.62, 1.0);

          // Sleek swept machined titanium aero-blade wings with glowing LED trailing edge!
          const flp = Math.sin(t * (9 + boost * 10)) * 0.09;
          for (const s of [-1, 1]) {
            const L = 14.5 * wingSpan, sx = cx + s * 4.5, sy = cy - 2.6;
            const tx = sx + s * L * Math.cos(flp - 0.18), ty = sy + L * Math.sin(flp - 0.18);
            const bx2 = sx + s * L * 0.68, by2 = sy + 4.4 * wingSpan;
            const ix2 = sx + s * 2.0, iy2 = sy + 3.8 * wingSpan;
            fillPoly(g, [[sx, sy], [tx, ty], [bx2, by2], [ix2, iy2]], (x, y) => {
              const dist = Math.abs((x - sx) * 0.4 + (y - sy) * 0.9 - specShift * 5);
              return dist < 1.6 ? PLAT[4] : ((x + y) & 1) ? CARB[2] : CARB[1];
            });
            X.line(g, sx, sy, tx, ty, PLAT[4]);
            X.line(g, tx, ty, bx2, by2, LED.b);
            X.line(g, bx2, by2, ix2, iy2, PLAT[2]);
          }

          // Machined Platinum & Matte Carbon Carapace (classic rounded domed silhouette!)
          const rx = 8.0, ry = 8.8, pY = cy - ry * 0.78;
          K.ell(Lp, cx, pY, 5.2, 3.1, (x, y, nx, ny) => {
            if (Math.abs(nx) > 0.6) return PLAT[3];
            const sp = Math.abs(nx - specShift * 0.5) < 0.25 && ny < 0.1;
            return sp ? PLAT[4] : ny < -0.2 ? PLAT[2] : CARB[1];
          });
          K.ell(Lp, cx, pY - 2.9, 3.0, 1.9, (x, y, nx) => (Math.abs(nx) > 0.38 && Math.abs(nx) < 0.78 ? LED.c : CARB[0]));
          if (open > 0.12) {
            K.ell(Lp, cx, cy + 0.5, 4.0, ry - 1.1, (x, y, nx) => {
              if (Math.abs(nx) < 0.2) return boost > 0.3 ? LED.c : LED.b;
              return (y & 1) ? CARB[2] : CARB[0];
            });
          }
          for (let y = Math.floor(cy - ry - 2); y <= Math.ceil(cy + ry + 1); y++) for (let x = Math.floor(cx - rx - 6); x <= Math.ceil(cx + rx + 6); x++) {
            if (x < 0 || x >= n || y < 0 || y >= n) continue;
            for (const s of [-1, 1]) {
              const v = (y + 0.5 - cy) / ry; if (v < -1 || v > 1) continue;
              const o = open * (0.7 + 2.4 * (v + 1) / 2), sc = 1 - 0.2 * open, wx = s * (x + 0.5 - cx) - o, u = wx / (rx * sc);
              if (u < 0 || u > 1 || u * u + v * v > 1) continue;
              const q = u * u + v * v, nz = Math.sqrt(Math.max(0, 1 - q));
              const nx = s * u;
              const refl = Math.abs((nx * 0.8 + v * 0.45) - specShift * 0.55);
              const brush = ((y & 1) === 0) ? 0.08 : -0.06;
              const lit = (-nx * 0.45 - v * 0.5 + nz * 0.72) + brush;
              const isPlat = armorK === 'Mirror Platinum' ? (wx > 0.85 && q < 0.88)
                : armorK === 'Carbon Split' ? (u < 0.48 || q > 0.76)
                : (q > 0.76 || Math.abs(u - Math.abs(v) * 0.45 - 0.28) < 0.16);
              let c;
              if (wx < 0.8) {
                c = Math.abs(v) < 0.72 ? (boost > 0.25 ? LED.c : LED.b) : PLAT[3];
              } else if (isPlat) {
                if (refl < 0.14 && nz > 0.35) c = WHITE;
                else if (refl < 0.28 && nz > 0.25) c = PLAT[4];
                else c = lit > 0.62 ? PLAT[3] : lit > 0.28 ? PLAT[2] : lit > -0.05 ? PLAT[1] : PLAT[0];
              } else {
                const tw = ((x + y) & 3) === 0;
                c = refl < 0.18 && nz > 0.45 ? PLAT[2] : tw ? CARB[3] : lit > 0.35 ? CARB[2] : CARB[1];
              }
              // Recessed glowing LED sensor spots (crisp dark bezel + razor-bright LED core!)
              for (const sp of bug.spots) {
                const sd = (u - sp[0]) ** 2 + (v - sp[1]) ** 2, sr2 = sp[2] * sp[2] * 0.74;
                if (sd < sr2) c = sd < sr2 * 0.28 ? LED.c : sd < sr2 * 0.6 ? LED.b : CARB[0];
              }
              put(Lp, x, y, c);
            }
          }
          commitBox(g, Lp, INK, cx - rx - 8, cy - ry - 7, cx + rx + 8, cy + ry + 3);
          // Subtle LED glow spill from the razor accent onto nearby platinum
          addGlow(g, cx, cy - 1, 9, LED.m, 0.24 + boost * 0.22);

          // Articulated titanium/carbon legs with specular knee pins
          for (const s of [-1, 1]) for (let k = 0; k < 3; k++) {
            const ly = cy - 4 + k * 4, tk = ((k + (s > 0 ? 1 : 0) + Math.floor(t * (2.5 + boost * 4))) & 1) ? -1 : 0;
            const kx = cx + s * (rx + 1.2), ky = ly + (k - 1) * 0.7 + tk;
            X.line(g, cx + s * (rx - 0.5), ly, kx, ky, PLAT[2]);
            X.line(g, kx, ky, cx + s * (rx + 2.8), ly + (k - 1) * 1.4 + tk, CARB[3]);
            put(g, Math.round(kx), Math.round(ky), PLAT[4]);
          }

          // Hold studio spotlight bar + metallic tap sparks
          if (hold) addGlow(g, gx, gy, 11, PLAT[4], 0.34);
          for (let i = sparks.length - 1; i >= 0; i--) {
            const sk = sparks[i], age = t - sk.t0;
            if (age > 0.85) { sparks.splice(i, 1); continue; }
            const px = Math.round(sk.x + sk.vx * age), py = Math.round(sk.y + sk.vy * age + 18 * age * age);
            if (px >= 0 && px < n && py >= 0 && py < n) d[py * n + px] = sk.led ? LED.c : PLAT[4];
          }
        };
      }

      // ---------------- LEGENDARY 2: BIOLUMINESCENT ----------------
      if (leg && leg.id === 2) {
        const LR = leg.R;
        const glowK = wpick(LR, [['Cyan Spore', 34], ['Orchid Glow', 33], ['Moonlit Gold', 33]]);
        const bPerchK = wpick(LR, [['Ghost Fern', 34], ['Luminous Cap', 33], ['Crystal Stalk', 33]]);
        const nightK = wpick(LR, [['Spore Drift', 34], ['Starlight', 33], ['Aurora Veil', 33]]);
        T(g, 'Glow', glowK); T(g, 'Perch', bPerchK); T(g, 'Night', nightK);
        const GL = {
          'Cyan Spore': { r: ramp('#082034 #0e4664 #1c80a4 #44c4dc #b8f8ff'), core: hx('#dcfeff'), rim: hx('#36b8e0'), spot: hx('#101432'), bg: ramp('#070b1a #0c1228 #121c38 #1a2848') },
          'Orchid Glow': { r: ramp('#240c2c #541862 #90309e #d064d8 #f8c4ff'), core: hx('#ffe4ff'), rim: hx('#d864e6'), spot: hx('#160a24'), bg: ramp('#0b0718 #140e28 #20163a #2e204e') },
          'Moonlit Gold': { r: ramp('#261a08 #5c4012 #9c7220 #e0b442 #fff0a8'), core: hx('#fff8d4'), rim: hx('#f0be4a'), spot: hx('#181224'), bg: ramp('#080a1a #10142a #1a203c #262e4e') },
        }[glowK];
        const INK = hx('#070918');
        // Precompute abyssal midnight backdrop + aurora or starfield
        for (let y = 0; y < n; y++) {
          const band = Math.min(3, Math.floor((y / n) * 4));
          for (let x = 0; x < n; x++) bg[y * n + x] = GL.bg[band];
        }
        if (nightK === 'Aurora Veil') {
          for (let x = 0; x < n; x++) {
            const ay = 10 + Math.sin(x * 0.16) * 5;
            for (let dy = -6; dy <= 8; dy++) {
              const y = Math.round(ay + dy);
              if (y >= 0 && y < n) bg[y * n + x] = addL(bg[y * n + x], GL.rim, (1 - Math.abs(dy) / 9) * 0.22);
            }
          }
        }
        // Starlight / distant glowing fungal silhouettes
        const starN = nightK === 'Starlight' ? 32 : 14;
        for (let k = 0; k < starN; k++) {
          const sx = LR.int(2, n - 3), sy = LR.int(2, n - 10);
          bg[sy * n + sx] = addL(bg[sy * n + sx], GL.core, 0.35 + LR() * 0.45);
        }
        const spores = [];
        for (let k = 0; k < 16; k++) spores.push({ x: LR.range(2, n - 2), y: LR.range(4, n - 4), vx: LR.range(-1.5, 1.5), vy: LR.range(-3.5, -1.2), ph: LR.range(0, TAU) });
        const bTipY = bPerchK === 'Luminous Cap' ? 16 : 8, bBx = LR.range(18, 32), bLean = (bBx < 25 ? 1 : -1) * LR.range(4, 11);
        const bug = bugOf(seed, 0, false, shell0K);
        let pulseT = -99, pulseY = 25;
        const burst = [];

        return (t, dt, f) => {
          for (const tp of g.input.taps()) {
            pulseT = t; pulseY = tp.y * n;
            for (let k = 0; k < 10; k++) {
              const a = k * TAU / 10 + hash(k, f, 31);
              burst.push({ x: tp.x * n, y: tp.y * n, vx: Math.cos(a) * (8 + hash(k, f, 32) * 10), vy: Math.sin(a) * (8 + hash(k, f, 33) * 10), t0: t });
            }
          }
          const hold = g.input.down && g.input.inside;
          d.set(bg);
          const sway = Math.sin(t * 1.1) * 1.1;
          const stemX = u => bBx + bLean * Math.pow(1 - u, 1.5) + sway * Math.pow(1 - u, 2);
          // Glowing perch (Ghost Fern / Luminous Cap / Crystal Stalk)
          for (let y = bTipY; y < n; y++) {
            const u = (y - bTipY) / (n - bTipY), cx = stemX(u);
            const pw = bPerchK === 'Crystal Stalk' ? 2.6 + (1 - u) * 1.2 : 2.2 + u * 2.2;
            const pulse = t - pulseT < 1.2 ? Math.exp(-Math.abs(y - (pulseY + (t - pulseT) * 28)) * 0.25) : 0;
            for (let x = Math.floor(cx - pw - 1); x <= Math.ceil(cx + pw + 1); x++) {
              if (x < 0 || x >= n) continue;
              const dx = Math.abs(x + 0.5 - cx);
              if (dx > pw) continue;
              let c = dx < 0.8 ? GL.r[4] : dx > pw - 0.9 ? GL.r[3] : GL.r[1];
              if (pulse > 0.1) c = addL(c, GL.core, pulse * 0.7);
              d[y * n + x] = c;
            }
            if (bPerchK === 'Ghost Fern' && y > bTipY + 3 && y % 5 === 0) {
              const fr = 4 + u * 5;
              X.line(g, cx, y, cx - fr, y - 2, GL.r[3]);
              X.line(g, cx, y, cx + fr, y - 2, GL.r[3]);
            }
          }
          if (bPerchK === 'Luminous Cap') {
            const capX = stemX(0);
            addGlow(g, capX, bTipY, 13, GL.rim, 0.35);
            K.ell(g, capX, bTipY + 1, 10, 4.5, (x, y, nx, ny) => (ny > 0.3 ? GL.r[4] : nx * nx + ny * ny < 0.35 ? GL.r[3] : GL.r[2]));
          }
          // Glowing ladybird + light spill onto perch
          const tc = t + off, tau = tc % 15;
          const open = Math.max(ease(lin(tau, 9.5, 11.2)) * (1 - ease(lin(tau, 13.5, 14.8))), hold ? 0.75 : 0, t - pulseT < 1.2 ? 0.65 : 0);
          const cy = hold ? cl(g.input.y * n, 12, 39) : (n - 6 - ease(cl(tau / 9.5, 0, 1)) * (n - 6 - (bTipY + 10)));
          const cx = hold ? cl(stemX(cl((cy - bTipY) / (n - bTipY), 0, 1)) + (g.input.x * n - stemX(0.5)) * 0.4, 10, n - 10) : stemX(cl((cy - bTipY) / (n - bTipY), 0, 1));
          addGlow(g, cx, cy, 14, GL.rim, 0.42 + open * 0.25);
          // Ethereal glowing gossamer wings
          if (open > 0.06) {
            const flp = Math.sin(t * 16) * 0.35;
            for (const s of [-1, 1]) {
              const L = 17 * open;
              for (let k = 1; k <= L; k++) {
                const wx = Math.round(cx + s * (2 + k * Math.cos(flp))), wy = Math.round(cy - 2 + k * Math.sin(flp) - k * 0.15);
                if (wx >= 1 && wx < n - 1 && wy >= 1 && wy < n - 1) {
                  d[wy * n + wx] = addL(d[wy * n + wx], GL.core, 0.65 * open);
                  d[(wy + 1) * n + wx] = addL(d[(wy + 1) * n + wx], GL.rim, 0.45 * open);
                }
              }
            }
          }
          const rx = 7.5, ry = 8.4, pY = cy - ry * 0.8;
          K.ell(Lp, cx, pY, 5.1, 3.1, (x, y, nx) => (Math.abs(nx) > 0.45 ? GL.core : GL.spot));
          K.ell(Lp, cx, pY - 2.8, 2.9, 1.8, (x, y, nx) => (Math.abs(nx) > 0.38 && Math.abs(nx) < 0.72 ? GL.core : GL.r[0]));
          for (let y = Math.floor(cy - ry - 2); y <= Math.ceil(cy + ry + 1); y++) {
            if (y < 0 || y >= n) continue;
            const v = (y + 0.5 - cy) / ry; if (v < -1 || v > 1) continue;
            const v2 = v * v, o = open * (1.1 + 3 * (v + 1) / 2), sc = 1 - 0.3 * open, rxs = rx * sc, invRxs = 1 / rxs;
            const maxWx = Math.sqrt(1 - v2) * rxs;
            const xMinL = Math.max(0, Math.floor(cx - o - maxWx - 0.5)), xMaxL = Math.min(n - 1, Math.ceil(cx - o - 0.5));
            const xMinR = Math.max(0, Math.floor(cx + o - 0.5)), xMaxR = Math.min(n - 1, Math.ceil(cx + o + maxWx - 0.5));
            for (const s of [-1, 1]) {
              const xa = s < 0 ? xMinL : xMinR, xb = s < 0 ? xMaxL : xMaxR;
              for (let x = xa; x <= xb; x++) {
                const wx = s * (x + 0.5 - cx) - o, u = wx * invRxs;
                if (u < 0 || u > 1) continue;
                const q = u * u + v2; if (q > 1) continue;
                const nz = Math.sqrt(Math.max(0, 1 - q));
                let c = q > 0.78 ? GL.r[3] : nz > 0.7 ? GL.r[2] : GL.r[1];
                for (let si = 0; si < bug.spots.length; si++) {
                  const sp = bug.spots[si], sd = (u - sp[0]) * (u - sp[0]) + (v - sp[1]) * (v - sp[1]), sr2 = sp[2] * sp[2];
                  if (sd < sr2 * 0.85) c = sd < sr2 * 0.32 ? GL.core : GL.r[4];
                }
                if (bug.mid && u < 0.24 && (v + 0.78) * (v + 0.78) + u * u < 0.055) c = GL.core;
                if (open < 0.05 && wx < 0.5) c = GL.r[0];
                Lp.d[y * n + x] = c;
              }
            }
          }
          commitBox(g, Lp, INK, cx - rx - 8, cy - ry - 7, cx + rx + 8, cy + ry + 3);
          for (const s of [-1, 1]) for (let k = 0; k < 3; k++) X.line(g, cx + s * rx, cy - 4 + k * 4, cx + s * (rx + 2), cy - 4 + k * 4 + (k - 1), GL.r[3]);
          // Drifting luminous spores + tap bursts + hold lantern
          for (const sp of spores) {
            const sx = ((sp.x + sp.vx * t + Math.sin(t + sp.ph) * 2) % n + n) % n;
            const sy = ((sp.y + sp.vy * t) % n + n) % n;
            const a = 0.45 + 0.45 * Math.sin(t * 2.5 + sp.ph);
            const ix = Math.floor(sx), iy = Math.floor(sy);
            d[iy * n + ix] = addL(d[iy * n + ix], GL.core, a);
          }
          for (let i = burst.length - 1; i >= 0; i--) {
            const bp = burst[i], age = t - bp.t0;
            if (age > 1.0) { burst.splice(i, 1); continue; }
            const px = Math.round(bp.x + bp.vx * age), py = Math.round(bp.y + bp.vy * age);
            if (px >= 0 && px < n && py >= 0 && py < n) d[py * n + px] = addL(d[py * n + px], GL.core, 1 - age);
          }
          if (hold) { addGlow(g, g.input.x * n, g.input.y * n, 9, GL.core, 0.5); star(g, Math.round(g.input.x * n), Math.round(g.input.y * n), GL.core, 0.8); }
        };
      }

      // ---------------- STANDARD LADYBIRD ----------------
      const C = LB_LIGHT[lightK];
      const blade = under(perchK === 'Grass Blade' ? GRASS : perchK === 'Twig' ? TWIG : BROAD, C);
      const bed = under(C.bed, C);
      const half = u => {
        if (perchK === 'Grass Blade') return Wbase * Math.min(1, Math.pow(u * 4.2, 0.7));
        if (perchK === 'Broad Leaf') return Wbase * Math.sin(Math.PI * cl(u * 0.85 + 0.12, 0.08, 0.96)) * (0.75 + 0.3 * u);
        if (perchK === 'Dandelion') return Wbase * (0.75 + 0.35 * u);
        return Wbase * (0.65 + 0.55 * u);
      };
      const rf = rareOf(g, 'Ladybird', 'Golden Dewdrop', 'Bumblebee');
      T(g, 'Rare Find', rf.label);
      T(g, 'Light', lightK); T(g, 'Perch', perchK); T(g, 'Shell', shell0K); T(g, 'Air', airK); T(g, 'Meadow', flowerK);

      // Precompute meadow background
      K.bands(g0, 0, skyH + 6, C.sky);
      for (let y = skyH + 6; y < n; y++) for (let x = 0; x < n; x++) bg[y * n + x] = bed[y > n - 14 ? 0 : 1];
      K.glow(g0, sunX, 0, 26, C.key, 4, lightK === 'Twilight' ? 0.25 : 0.45);
      // Soft rainbow ribbon in Sunshower
      if (lightK === 'Sunshower' || airK === 'Sunshower') {
        const rcx = ls < 0 ? n + 6 : -6, rcy = skyH + 18;
        for (let y = 0; y < skyH + 14; y++) for (let x = 0; x < n; x++) {
          const rd = Math.hypot(x - rcx, y - rcy) - 34;
          if (rd >= 0 && rd < 6) {
            const ci = Math.min(5, Math.floor(rd));
            bg[y * n + x] = addL(bg[y * n + x], RAINBOW[ci], 0.14);
          }
        }
      }
      for (let tier = 0; tier < 3; tier++) {
        for (let x = -6 + R.range(0, 4); x < n + 6; x += R.range(5, 9)) {
          const r = R.range(5, 8.5) - tier * 0.5, cy = skyH + tier * 8 + R.range(-2, 3), k = 3 - tier;
          B.soft(x, cy, r, mix(bed[cl(k, 0, 5)], C.sky[3], 0.35 - tier * 0.12));
          B.soft(x - ls * 1.6, cy - 1.6, r * 0.55, mix(bed[cl(k + 1, 0, 5)], C.sky[2], 0.3 - tier * 0.1));
        }
      }
      for (let k = 0; k < 3; k++) {
        const x0 = R.range(2, n - 2), w = R.range(1.4, 2.4), c = mix(bed[2 + (k & 1)], C.sky[2], 0.3);
        if (Math.abs(x0 - bx) < 9) continue;
        B.stalk(x0, R.sign() * R.range(4, 12), w, c, mix(bed[4], C.sky[1], 0.35), ls, R.int(skyH - 6, skyH + 4));
      }
      B.stalk(ls < 0 ? n - 4 : 4, ls * 9, 3, mix(bed[0], bed[1], 0.5), bed[2], ls, skyH + 8);
      const FL = {
        Daisies: ['#b4bcb4', '#dcdece', '#d8aa38'],
        Poppies: ['#ac302a', '#e25a3c', '#3a2028'],
        Buttercups: ['#cca220', '#f4d64a', '#fae88e'],
        Bluebells: ['#4e6cb8', '#7c9ce0', '#c4d8f8'],
        Clover: ['#a8769c', '#d6a4c2', '#f0d2de'],
      }[flowerK].map(hx);
      for (let k = 0; k < flCount; k++) {
        let x = R.range(1, n - 1); if (Math.abs(x - bx) < 6) x += 12 * (x < bx ? -1 : 1);
        const y = R.range(skyH - 2, n - 12), r = R.range(1.8, 3) * (0.8 + 0.4 * y / n), fog = 0.3 + 0.25 * (1 - y / n);
        B.soft(x, y, r, mix(mix(FL[0], bed[2], 0.25), C.sky[1], fog));
        B.soft(x + ls * 0.6, y - 0.7, r * 0.6, mix(mix(FL[1], C.key, 0.15), C.sky[1], fog));
        if (flowerK !== 'Clover') B.soft(x, y, r * 0.32, mix(FL[2], C.sky[1], fog));
      }
      for (let k = 0; k < 11; k++) {
        const x = R.range(0, n), y = R.range(skyH - 4, n - 6), near = 1 - Math.min(1, Math.abs(x - sunX) / n);
        B.bokeh(x, y, R.range(1.6, 3.2), C.bok, 0.1 + 0.16 * near);
      }
      // Pre-roll ambient motes (pollen/fireflies/rain)
      const motes = [];
      const moteN = airK === 'Fireflies' || lightK === 'Twilight' ? 12 : airK === 'Sunshower' || lightK === 'Sunshower' ? 14 : airK === 'Breezy' ? 10 : 5;
      for (let k = 0; k < moteN; k++) motes.push({ x: R.range(0, n), y: R.range(0, n), ph: R.range(0, TAU), sp: R.range(0.6, 1.4) });
      // Twig side branch & blossom
      const twigSide = ls > 0 ? -1 : 1, twigY = Math.round(tipY + 14);
      const PUFF_C = [mix(hx('#c8cec4'), C.amb, 0.2), mix(hx('#e8ecde'), C.key, 0.15), mix(WHITE, C.key, 0.2)];
      const bodyRamp = under(LB_BODY, C);
      const shellCache = {};
      for (const sk in SHELLS) shellCache[sk] = under(SHELLS[sk].c, C);

      let wob = 0, wobT = -99, flareT = -99;
      const sparkle = new Float32Array(drops.length);
      const splashes = [];
      const CYC = 16;
      const bladeX = (u, t, bend = 0) => {
        const bm = airK === 'Breezy' ? 1.7 : 1;
        const sway = bm * (0.7 * Math.sin(t * 0.85) + 0.4 * Math.sin(t * 1.9 + 1)) + wob * Math.exp(-(t - wobT) * 1.6) * Math.sin((t - wobT) * 9) + bend;
        return bx + lean * Math.pow(1 - u, 1.7) + sway * Math.pow(1 - u, 2);
      };
      const uOf = y => cl((y - tipY) / (n - tipY), 0, 1);

      return (t, dt, f) => {
        const tc = t + off, ci = Math.floor(tc / CYC), tau = tc - ci * CYC;
        const bug = bugOf(seed, ci, g.home, shell0K), S = SHELLS[bug.sk], shell = shellCache[bug.sk];
        const climbT = 9.5, p = tau < climbT ? tau - Math.sin(TAU * 0.9 * tau) / (TAU * 0.9) : climbT;
        const prog = ease(p / climbT * 0.98 + 0.02 * (p / climbT));
        const topY = tipY + (perchK === 'Dandelion' ? 8 : 13);
        let cy = n + 10 - (n + 10 - topY) * prog;
        const hold = g.input.down && g.input.inside;
        const gx = hold ? g.input.x * n : bx, gy = hold ? g.input.y * n : cy;
        const holdBend = hold ? cl((gx - bx) * 0.22, -6, 6) : 0;

        for (const tp of g.input.taps()) {
          const tx = tp.x * n, ty = tp.y * n;
          wob = tx < bx ? 3.2 : -3.2; wobT = t;
          for (let i = 0; i < sparkle.length; i++) sparkle[i] = 1;
          const cxCur = bladeX(uOf(cy), t, holdBend);
          if (Math.hypot(tx - cxCur, ty - cy) < 15) flareT = t;
          else flareT = Math.max(flareT, t - 0.6); // brief hop/flare on strong flick too
          for (let k = 0; k < 7; k++) {
            const ang = -Math.PI * 0.85 + (k / 6) * Math.PI * 0.7 + (hash(k, f, 9) - 0.5) * 0.3;
            const spd = 12 + hash(k, f, 10) * 14;
            splashes.push({ x: tx, y: ty, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 6, t0: t });
          }
        }

        d.set(bg);

        // Background ambient motes (rain / fireflies / drifting pollen)
        if (airK === 'Sunshower' || lightK === 'Sunshower') {
          for (const m of motes) {
            const rx = ((m.x + t * 14 * -ls) % n + n) % n, ry = ((m.y + t * 34 * m.sp) % n + n) % n;
            const ix = Math.floor(rx), iy = Math.floor(ry);
            if (iy < n - 2 && ix > 0 && ix < n - 1) {
              d[iy * n + ix] = addL(d[iy * n + ix], C.bok, 0.35);
              d[(iy + 1) * n + ix - ls] = addL(d[(iy + 1) * n + ix - ls], C.bok, 0.2);
            }
          }
        } else if (airK === 'Fireflies' || lightK === 'Twilight') {
          for (const m of motes) {
            const fx = ((m.x + Math.sin(t * 0.7 * m.sp + m.ph) * 6) % n + n) % n;
            const fy = ((m.y + Math.cos(t * 0.5 * m.sp + m.ph) * 4) % n + n) % n;
            const gl = 0.25 + 0.75 * Math.pow(Math.max(0, Math.sin(t * 2.2 * m.sp + m.ph)), 3);
            if (gl > 0.3) star(g, Math.floor(fx), Math.floor(fy), C.bok, gl * 0.65);
          }
        } else if (airK === 'Breezy') {
          for (const m of motes) {
            const px = ((m.x + t * 9 * m.sp) % n + n) % n, py = ((m.y + Math.sin(t * 2 + m.ph) * 3) % n + n) % n;
            d[Math.floor(py) * n + Math.floor(px)] = addL(d[Math.floor(py) * n + Math.floor(px)], C.bok, 0.45);
          }
        }

        // --- the perch: Grass Blade, Broad Leaf, Dandelion Clock, or Twig
        if (perchK === 'Twig') {
          const sx = bladeX(uOf(twigY), t, holdBend);
          X.line(g, sx, twigY, sx + twigSide * 10, twigY - 7, blade[2]);
          X.line(g, sx, twigY + 1, sx + twigSide * 10, twigY - 6, blade[0]);
          K.ell(g, sx + twigSide * 10, twigY - 8, 2.8, 2.2, (x, y, nx, ny) => (ny < 0 ? mix(FL[1], C.key, 0.2) : FL[0]));
        }
        for (let y = tipY; y < n; y++) {
          const u = uOf(y + 0.5), cx = bladeX(u, t, holdBend), hw = half(u);
          for (let x = Math.floor(cx - hw - 1); x <= Math.ceil(cx + hw + 1); x++) {
            if (x < 0 || x >= n) continue;
            const dx = x + 0.5 - cx, e = hw - Math.abs(dx);
            if (e < 0) continue;
            const sun = dx * ls < 0;
            let c;
            if (perchK === 'Grass Blade') {
              c = sun ? blade[4] : blade[2];
              if (!sun && Math.abs(dx) < 1) c = blade[1];
              if (e < 1) c = sun ? blade[5] : blade[0];
            } else if (perchK === 'Broad Leaf') {
              const ax = Math.abs(dx);
              c = sun ? blade[4] : blade[3];
              if (ax > hw * 0.6) c = sun ? blade[3] : blade[2];
              const vein = ax > 1.2 && e > 1 && Math.abs((((y - ax * 0.85) % 5) + 5) % 5 - 2.5) < 0.5;
              if (vein) c = mix(c, blade[5], 0.45);
              if (ax < 0.9) c = mix(blade[5], C.key, 0.35);
              if (e < 1) c = sun ? blade[5] : blade[0];
            } else if (perchK === 'Dandelion') {
              c = sun ? blade[4] : blade[2];
              if (e < 0.9) c = sun ? blade[5] : blade[1];
            } else {
              // Bark texture on Twig
              c = sun ? blade[4] : blade[2];
              if (hash(x, y >> 1, seed + 5) < 0.25) c = sun ? blade[3] : blade[1];
              if (e < 0.9) c = sun ? blade[5] : blade[0];
            }
            d[y * n + x] = c;
          }
        }
        // Dandelion fluffy puffball clock at tip!
        if (perchK === 'Dandelion') {
          const px = bladeX(0, t, holdBend), py = tipY - 1;
          K.ell(g, px, py, 8.2, 7.6, (x, y, nx, ny) => {
            const q = nx * nx + ny * ny;
            if (q < 0.14) return blade[2];
            if (q > 0.72 && ((x + y) & 1)) return d[y * n + x];
            return nx * ls < -0.2 || ny < -0.3 ? PUFF_C[2] : q > 0.5 ? PUFF_C[1] : PUFF_C[0];
          });
          for (let a = 0; a < 10; a++) {
            const ang = a * TAU / 10 + 0.2;
            X.line(g, px, py, px + Math.cos(ang) * 7, py + Math.sin(ang) * 6.5, PUFF_C[1]);
          }
        }

        // --- dew beads on perch
        for (let k = 0; k < drops.length; k++) {
          const w = drops[k];
          if (w.tip && perchK === 'Dandelion') continue;
          const y = Math.round(tipY + w.u * (n - tipY)), u = uOf(y + 0.5), cx = bladeX(u, t, holdBend);
          const x = Math.round(cx + w.s * half(u) - 1), h = w.big ? 3 : 2;
          if (y < 0 || y + h >= n) continue;
          for (let r = 0; r < h; r++) for (let q = 0; q < 2; q++) {
            if (x + q < 0 || x + q >= n) continue;
            const i = (y + r) * n + x + q, lit = r === 0 && (q === 0) === (ls < 0);
            d[i] = lit ? mix(C.key, WHITE, 0.55) : r === h - 1 ? addL(mix(d[i], C.sky[0], 0.5), C.key, 0.3) : mix(d[i], C.sky[1], 0.55);
          }
          if (x + 1 < n && y + h < n) d[(y + h) * n + x + (ls < 0 ? 1 : 0)] = mix(d[(y + h) * n + x + (ls < 0 ? 1 : 0)], blade[0], 0.6);
          const nearBeam = hold && Math.hypot(x - gx, y - gy) < 12 ? 0.85 : 0;
          const gl = Math.pow(Math.max(0, Math.sin((t + w.ph) * 0.9)), 26) + sparkle[k] + nearBeam;
          sparkle[k] = Math.max(0, sparkle[k] - dt * 1.4);
          star(g, x + (ls < 0 ? 0 : 1), y, C.bok, Math.min(1, gl));
        }

        // Warm guiding sunbeam when holding/dragging
        if (hold) addGlow(g, gx, gy, 12, C.key, 0.34);

        // --- the ladybird: climbs, opens shell generously, flutters & flies; responds to tap & hold!
        const rx = 7.5, ry = 8.5;
        const flare = t - flareT < 1.8 ? Math.sin(Math.PI * cl((t - flareT) / 1.8, 0, 1)) : 0;
        const openNat = ease(lin(tau, 9.8, 11.1)), wingsNat = ease(lin(tau, 10.4, 11.6)), fly = lin(tau, 13.0, 15.4);
        const open = cl(Math.max(openNat, flare * 0.95, hold ? 0.5 : 0), 0, 1);
        const wings = cl(Math.max(wingsNat, flare * 0.9, hold ? 0.45 : 0), 0, 1);
        const fdir = lean > 0 ? -ls : ls;
        if (hold && fly <= 0) cy = cy + (cl(gy, topY, n - 8) - cy) * 0.65;
        let cxF = bladeX(uOf(cy), t, holdBend);
        if (hold && fly <= 0) cxF += cl((gx - cxF) * 0.25, -5, 5);
        if (fly > 0) { cy -= fly * fly * 40 + fly * 6; cxF += fdir * (fly * fly * 34 + Math.sin(fly * 8) * 1.5); }
        const cx = Math.round(cxF - 0.5) + 0.5, cyR = Math.round(cy);

        if (cyR - ry - 6 < n && cyR + ry + 4 > -6) {
          const lift = open * 1.2, flap = (fly > 0 || flare > 0.2) ? ((f | 0) & 1 ? -0.65 : 0.55) : 0.15 - 0.1 * Math.sin(t * 7);
          if (wings > 0) {
            const L = 19 * wings, invL = 1 / L, ca = Math.cos(flap), sa = Math.sin(flap), wScale = 3.8 * (0.5 + 0.5 * wings), sy = cyR - ry * 0.3;
            for (const s of [-1, 1]) {
              const sx = cx + s * 2, dxW = s * ca, dyW = sa;
              const ex = sx + dxW * L, ey = sy + dyW * L, pxM = Math.abs(dyW) * wScale + 1, pyM = Math.abs(dxW) * wScale + 1;
              const x0 = Math.max(0, Math.floor(Math.min(sx, ex) - pxM)), x1 = Math.min(n - 1, Math.ceil(Math.max(sx, ex) + pxM));
              const y0 = Math.max(0, Math.floor(Math.min(sy, ey) - pyM)), y1 = Math.min(n - 1, Math.ceil(Math.max(sy, ey) + pyM));
              for (let y = y0; y <= y1; y++) {
                const py = y + 0.5 - sy, row = y * n;
                for (let x = x0; x <= x1; x++) {
                  const px = x + 0.5 - sx, a = (px * dxW + py * dyW) * invL;
                  if (a < 0 || a > 1) continue;
                  const pp = Math.abs(px * -dyW + py * dxW);
                  if (pp > wScale) continue;
                  const w = wScale * Math.pow(Math.sin(Math.PI * Math.min(1, a * 0.8 + 0.2)), 0.7);
                  if (pp > w) continue;
                  const i = row + x;
                  d[i] = pp > w - 1 || a > 0.94 ? addL(mix(d[i], WING_EDGE, 0.55), C.key, 0.12) : Math.abs(pp - w * 0.4) < 0.5 || Math.abs(a - 0.55) < 0.03 ? mix(d[i], WING_VEIN, 0.5) : addL(mix(d[i], WING_FILL, 0.45), C.key, 0.2);
                }
              }
            }
          }
          const pY = cyR - ry * 0.8;
          K.ell(Lp, cx, pY, 5.3, 3.2, (x, y, nx, ny) => (Math.abs(nx) > 0.45 && ny > -0.6 ? mix(LB_CREAM, C.key, 0.15) : nx * ls < -0.3 && ny < 0 ? bodyRamp[3] : bodyRamp[2]));
          K.ell(Lp, cx, pY - 2.9 - lift, 3, 1.9, (x, y, nx, ny) => (Math.abs(nx) > 0.3 && Math.abs(nx) < 0.75 && ny < 0.2 ? LB_CREAM : bodyRamp[1]));
          if (open > 0) K.ell(Lp, cx, cyR + 0.5, 4.6, ry - 0.8, (x, y, nx, ny) => (ny > 0 && Math.abs(nx) < 0.85 && (y & 1) ? bodyRamp[2] : bodyRamp[1]));
          const L0 = ls * 0.55, L1 = -0.55, L2 = 0.62, specCol = mix(C.key, WHITE, 0.6);
          const spLen = bug.spots.length;
          for (let y = Math.max(0, Math.floor(cyR - ry - 2)), yEnd = Math.min(n - 1, Math.ceil(cyR + ry + 1)); y <= yEnd; y++) {
            const v = (y + 0.5 - cyR + lift) / ry;
            if (v < -1 || v > 1) continue;
            const v2 = v * v, vL1 = v * L1, o = open * (1.2 + 3.2 * (v + 1) / 2), sc = 1 - 0.32 * open, rxs = rx * sc, invRxs = 1 / rxs;
            const maxWx = Math.sqrt(1 - v2) * rxs, row = y * n;
            const xMinL = Math.max(0, Math.floor(cx - o - maxWx - 0.5)), xMaxL = Math.min(n - 1, Math.ceil(cx - o - 0.5));
            const xMinR = Math.max(0, Math.floor(cx + o - 0.5)), xMaxR = Math.min(n - 1, Math.ceil(cx + o + maxWx - 0.5));
            for (const s of [-1, 1]) {
              const xa = s < 0 ? xMinL : xMinR, xb = s < 0 ? xMaxL : xMaxR, sL0 = s * L0;
              for (let x = xa; x <= xb; x++) {
                const wx = s * (x + 0.5 - cx) - o, u = wx * invRxs;
                if (u < 0 || u > 1) continue;
                const q = u * u + v2; if (q > 1) continue;
                const nz = Math.sqrt(Math.max(0, 1 - q)), l = u * sL0 + vL1 + nz * L2;
                let c = l > 0.9 ? specCol : l > 0.72 ? shell[4] : l > 0.42 ? shell[3] : l > 0.05 ? shell[2] : shell[1];
                for (let si = 0; si < spLen; si++) { const sp = bug.spots[si], du = u - sp[0], dv = v - sp[1]; if (du * du + dv * dv < sp[2] * sp[2]) c = l > 0.6 ? S.spotL : S.spot; }
                if (bug.mid && u < 0.24 && (v + 0.78) * (v + 0.78) + u * u < 0.06) c = l > 0.6 ? S.spotL : S.spot;
                if (q > 0.8 && l < 0.2) c = shell[0];
                if (open < 0.05 && wx < 0.5) c = shell[0];
                Lp.d[row + x] = c;
              }
            }
          }
          commitBox(g, Lp, LB_INK, cx - rx - 9, cyR - ry - 7, cx + rx + 9, cyR + ry + 3);
          const gait = Math.floor(p * 3.2) & 1, walking = tau < climbT && fly <= 0;
          for (const s of [-1, 1]) for (let k = 0; k < 3; k++) {
            const ly = cyR - 4.5 + k * 4, up = walking && ((k + (s > 0 ? 1 : 0) + gait) & 1) ? -1 : 0;
            const ox = cx + s * (rx - 0.5), x1 = Math.round(ox + s * 1.5), y1 = Math.round(ly + (k - 1) * 1.2 + up);
            if (fly > 0 && k) continue;
            for (const [q, r] of [[x1, y1], [x1 + s, y1 + (k === 0 ? -1 : 1)]]) if (q >= 0 && q < n && r >= 0 && r < n) d[r * n + q] = bodyRamp[0];
          }
          const tw = Math.sin(t * 5 + ci) > 0.6 ? 1 : 0, hy = Math.round(pY - 2.9 - lift - 1.9);
          for (const s of [-1, 1]) for (let k = 1; k <= 3; k++) { const x = Math.round(cx + s * (1 + k * 0.7 + (k === 3 ? tw : 0))) - (s < 0 ? 1 : 0), y = hy - k + (k === 3 ? tw : 0); if (x >= 0 && x < n && y >= 0 && y < n) d[y * n + x] = k === 3 ? bodyRamp[3] : bodyRamp[0]; }
        }

        // Flying sparkling dew splashes from tap!
        for (let i = splashes.length - 1; i >= 0; i--) {
          const sp = splashes[i], age = t - sp.t0;
          if (age > 0.95) { splashes.splice(i, 1); continue; }
          const px = Math.round(sp.x + sp.vx * age), py = Math.round(sp.y + sp.vy * age + 24 * age * age);
          if (px >= 0 && px < n && py >= 0 && py < n) {
            d[py * n + px] = mix(C.bok, WHITE, 0.55);
            if (age < 0.3) star(g, px, py, C.bok, (0.3 - age) * 2.5);
          }
        }
        // Rare Find overlays on Ladybird
        if (rf.tier === 1) {
          // Rare · Golden Dewdrop: large jewel-like golden-prismatic drop clinging to the perch
          const dx0 = Math.round(bladeX(0.76, t, holdBend) + (ls > 0 ? -4 : 4)), dy0 = Math.round(n * 0.76);
          K.ell(g, dx0, dy0, 3.3, 3.6, LB_INK);
          K.ell(g, dx0, dy0, 2.5, 2.8, (x, y, nx, ny) => nx + ny < -0.5 ? WHITE : ny < 0 ? hx('#ffe668') : hx('#dca024'));
          put(g, dx0 + 1, dy0 + 1, hx('#7ce8ff')); // prism refraction speck
          if ((Math.floor(t * 5) % 4) === 0) star(g, dx0 - 1, dy0 - 2, WHITE, 0.85);
        } else if (rf.tier === 2) {
          // Secret · Bumblebee buzzing cheerfully through the meadow air with translucent blur wings
          const bx0 = Math.round(25 + Math.sin(t * 1.35) * 16), by0 = Math.round(11 + Math.cos(t * 2.7) * 4);
          const dirB = Math.cos(t * 1.35) >= 0 ? 1 : -1, wf = Math.floor(t * 18) & 1;
          X.rect(g, bx0 - 3, by0 - 2, 7, 5, LB_INK);
          for (let q = -2; q <= 2; q++) {
            const stripe = ((q + 4) & 1) ? hx('#1c1820') : hx('#ffd638');
            X.rect(g, bx0 + q, by0 - 1, 1, 3, stripe);
          }
          put(g, bx0 + dirB * 2, by0 - 1, hx('#fff4b4')); // cute eye glint
          put(g, bx0 - 1, by0 - 3 - wf, hx('#e8f6ff')); put(g, bx0, by0 - 3 - wf, WHITE); put(g, bx0 + 1, by0 - 2 - wf, hx('#cde8f8'));
        }
      };
    },
  });

  // ================================================================ 2. SPIDER WEB
  const WEB_LIGHT = {
    Dawn: { sky: ramp('#1c1f46 #282a58 #3e3466 #5e4472 #8a5676 #b86e78 #de927a #f2bc86'), key: hx('#ffd49a'), amb: hx('#24244e'), sh: 0.4, lt: 0.3,
      thread: hx('#f8e4dc'), dew: hx('#fffaf0'), ground: ramp('#12122a #1a1a34 #26243e #3a3248 #564656') },
    Golden: { sky: ramp('#1c2038 #282e46 #3c4054 #5a5256 #866854 #b48454 #da9e56 #f0be6c'), key: hx('#ffd07a'), amb: hx('#22243c'), sh: 0.42, lt: 0.32,
      thread: hx('#fff2d4'), dew: hx('#fffcf0'), ground: ramp('#12121e #1c1a26 #2a262c #403632 #5e4e40') },
    Mist: { sky: ramp('#36425c #424e66 #505c72 #606c7e #727c88 #868e92 #9ca29c #b6b8aa'), key: hx('#fff2d6'), amb: hx('#2a3650'), sh: 0.36, lt: 0.24,
      thread: hx('#eef2ee'), dew: hx('#fffdf6'), ground: ramp('#1c2230 #242c3a #303846 #424a54 #5a6064') },
    Moonlit: { sky: ramp('#080c20 #0e1630 #162244 #20325a #2e4672 #425e8c #5e7ca8 #86a4cc'), key: hx('#dceeff'), amb: hx('#101630'), sh: 0.44, lt: 0.28,
      thread: hx('#e0f0ff'), dew: hx('#f4fcff'), ground: ramp('#080c1a #101628 #1a2438 #28364c #3c4e64') },
    Stormbreak: { sky: ramp('#161628 #222038 #322c4a #4a3c58 #6e4e5e #a46458 #de8e58 #f8c474'), key: hx('#ffd88a'), amb: hx('#1e1c34'), sh: 0.44, lt: 0.32,
      thread: hx('#fae8d6'), dew: hx('#fffaf0'), ground: ramp('#10101e #181628 #242032 #362c3c #50404a') },
  };
  const SPIDERS = {
    Garden: { c: ramp('#1c100c #3a2216 #623e20 #926634 #c29454'), mark: hx('#f4e6c4') },
    Amber: { c: ramp('#28100a #502210 #844016 #ba681e #e89e44'), mark: hx('#fff0c8') },
    Jade: { c: ramp('#101e0e #1e3816 #325820 #547e2e #86ac48'), mark: hx('#eaf6c8') },
    'Wasp-Striped': { c: ramp('#1a1414 #382c16 #8a6a18 #d8aa22 #fae058'), mark: hx('#1c1618'), striped: true },
    'Spiny White': { c: ramp('#36323c #5e5a68 #94909e #d0ccd8 #f6f4fa'), mark: hx('#241c2c') },
  };
  const CATCH = ['Fly', 'Leaf', 'Seed'];
  // Bigger, bolder spider legs for crisp thumbnail legibility
  const LEGS = [[0.9, 1.1, 3.8, 2.8, 4.8, 9.6], [1.4, 0.4, 5.4, -0.2, 8.2, 5.0], [1.4, -0.4, 5.4, -1.6, 8.6, -6.0], [0.9, -1.1, 5.8, -4.6, 6.8, -11.0]];

  const FLY_TOP = hx('#7a7c8a'), FLY_MID = hx('#4c5060'), FLY_DARK = hx('#2c2c38'), FLY_EYE = hx('#c8442c');
  const WRAP_C = hx('#ece6d8'), LEAF_A = hx('#dc8c2c'), LEAF_B = hx('#b4482a'), SEED_TOP = hx('#f0ead8'), SEED_M = hx('#8a6a44'), SEED_B = hx('#5a4430');
  const THISTLE_P = hx('#a26eae'), TWIG_BUD = hx('#824c56'), LEAF_INK = hx('#4a2414');

  add({
    name: 'Spider Web', countTraits: ["Stems","Air","Rare Find"], seed: 0, sizes: [50], fps: 12,
    interactive: 'Tap anywhere on the web to pluck it and send the spider dashing out to investigate! Hold and drag to stretch and twang the threads like a harp.',
    recipe: 'Close in on a spider web strung between stems, reeds or a weathered fence corner against dawn, golden, moonlit or stormbreak skies. Dewdrops twinkle as the breeze rocks the silk, and the spider darts out to wrap caught flies or cut loose drifting leaves — plus three rare Legendary worlds: Exo-Dome Grid, Constellation and Frost Lace. Tap to pluck; drag to stretch the web.',
    make(R, U, g) {
      const { n, d } = g;
      const leg = legOf(g, 'Spider Web', ['Exo-Dome Grid', 'Constellation', 'Frost Lace']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');

      // Standard rolls (always drawn identically from R)
      const seed = R.int(1, 9999);
      const lightK = wpickH(R, g, 'Dawn', [['Moonlit', 20], ['Golden', 20], ['Dawn', 24], ['Mist', 18], ['Stormbreak', 18]]);
      const stemK = wpickH(R, g, 'Grass', [['Thistle', 22], ['Fence', 16], ['Grass', 24], ['Twig', 20], ['Reed', 18]]);
      const spK = wpickH(R, g, 'Garden', [['Amber', 22], ['Wasp-Striped', 18], ['Garden', 26], ['Jade', 18], ['Spiny White', 16]]);
      const webK = wpickH(R, g, 'Classic Orb', [['Dew-Laden', 26], ['Zigzag Silk', 22], ['Classic Orb', 32], ['Torn Sector', 20]]);
      const sun = g.home ? 1 : R.sign();
      const N = g.home ? 9 : R.int(8, 11), turnR = R();
      let hubX = g.home ? 23.5 : R.range(18, 32), RO = g.home ? 21 : R.range(16.5, 21.5);
      const hubY = g.home ? 21 : R.range(17, 24), squash = g.home ? 0.96 : R.range(0.9, 1.02);
      const hz = Math.round(hubY + (g.home ? 6 : R.range(5, 8)));
      const sunX = g.home ? 41 : sun > 0 ? R.range(37, 45) : R.range(5, 13), sunY = hz - (g.home ? 2 : R.range(0, 4));
      const off = g.home ? 0 : R.range(0, 20);
      const archK = g.home ? 0 : R.int(0, 2);
      const stems = [
        { x: g.home ? 4 : R.range(3, 6), lean: g.home ? 4 : archK === 2 ? R.range(14, 20) : R.range(1, 6), w: stemK === 'Fence' ? 3.5 : 2.2 },
        { x: g.home ? 47 : R.range(45, 48), lean: g.home ? -3 : archK === 1 ? R.range(-20, -14) : R.range(-6, -1), w: stemK === 'Fence' ? 3.0 : 1.8 },
      ];
      {
        const a = stems[0].x + stems[0].lean * Math.pow(1 - hubY / n, 1.5), b = stems[1].x + stems[1].lean * Math.pow(1 - hubY / n, 1.5);
        RO = Math.min(RO, (b - a) / 2 - 1); hubX = cl(hubX, a + RO + 1, b - RO - 1);
      }
      for (const s of stems) {
        s.leaves = [];
        for (let y = R.range(10, 16); y < hz + 6; y += R.range(9, 14)) s.leaves.push({ y, side: s === stems[0] ? 1 : -1, len: stemK === 'Twig' ? R.range(3, 4.5) : R.range(5, 8), rise: R.range(0.5, 1.1), droop: stemK === 'Grass' || stemK === 'Reed' ? R.range(0.4, 0.9) : 0.2 });
      }
      const spokes = [];
      for (let i = 0; i < N; i++) { const a = (i + R.range(-0.14, 0.14)) * TAU / N + (g.home ? 0.2 : R.range(0, 1)); spokes.push({ a, r: RO * R.range(0.9, 1.04) * (Math.sin(a) > 0 ? 1.04 : 1) }); }
      const TURNS = RO > 18.5 && turnR < 0.5 ? 4 : 3, q0 = TURNS > 3 ? 0.3 : 0.34, q1 = TURNS > 3 ? 0.86 : 0.83, SN = TURNS * N;
      const rest = [];
      const at = (i, q) => { const s = spokes[i % N]; return [hubX + Math.cos(s.a) * s.r * q, hubY + Math.sin(s.a) * s.r * q * squash]; };
      for (let i = 0; i < N; i++) rest.push(at(i, 0.12));
      for (let k = 0; k <= SN; k++) rest.push(at(k % N, q0 + (q1 - q0) * k / SN));
      for (let i = 0; i < N; i++) rest.push(at(i, 1));
      const NP = rest.length, PX = new Float32Array(NP), PY = new Float32Array(NP), SPI = N, RIM = N + SN + 1;
      const anchors = [];
      const near = (fx, fy) => { let bi = 0, bd = 1e9; for (let i = 0; i < N; i++) { const p = rest[RIM + i], dd = (p[0] - fx) ** 2 + (p[1] - fy) ** 2; if (dd < bd) { bd = dd; bi = i; } } return bi; };
      for (const [fx, fy, to] of [[0, hubY - 6, 0], [0, hubY + 8, 0], [n, hubY - 4, 1], [n, hubY + 10, 1], [hubX - 6, -10, -1], [hubX + 8, -10, -1], [hubX, n, -2]]) anchors.push({ i: near(fx, fy), to, y: fy });
      const dropCount = webK === 'Dew-Laden' ? 14 : (g.home ? 6 : R.int(4, 7));
      const drops = [];
      for (let k = 0; k < dropCount; k++) drops.push({ s: R.int(Math.floor(SN * 0.25), SN - 1), q: R.range(0.25, 0.75), ph: R() * TAU, sp: 0.5 + R() * 0.6 });
      const tornSector = R.int(0, N - 1);

      const Lp = K.layer(n);
      const bg = new Uint32Array(n * n), g0 = { n, d: bg }, B = blur(g0);

      // Shared spider draw helper (round abdomen + compact head + bold 8 legs!)
      function drawSpider(spX, spY, spRamp, markC, legC, kneeC, inkC, sunDir, keyC, walking, wrap, startle, striped, t) {
        const abY = spY - 2.6, ceY = spY + 2.2;
        for (const s of [-1, 1]) for (let k = 0; k < 4; k++) {
          const [bx0, by0, kx0, ky0, fx0, fy0] = LEGS[k], c0 = spX + 0.5;
          const st = (walking || wrap) ? (((k + (s > 0 ? 1 : 0) + Math.floor(t * (wrap ? 10 : 7))) & 1) ? 1.1 : -0.6) : startle ? -0.9 : 0;
          const bx = c0 + s * bx0, byy = ceY + by0, kx = c0 + s * (kx0 + st * 0.5), ky = ceY + ky0 - st * 0.5, fx = c0 + s * (fx0 + st * 0.9), fy = ceY + fy0 + st * Math.sign(fy0) * 0.9;
          X.line(g, bx, byy, kx, ky, legC); X.line(g, kx, ky, fx, fy, legC);
          put(g, Math.round(kx), Math.round(ky), kneeC);
        }
        K.ell(Lp, spX + 0.5, abY, 4.1, 4.1, (x, y, nx, ny) => {
          const rim = nx * sunDir * 0.8 + ny * 0.6, top = -nx * sunDir * 0.5 - ny * 0.7;
          if (striped && Math.abs(ny) < 0.7 && (((y) & 1) === 0)) return markC;
          if (!striped && Math.abs(nx) + Math.abs(ny + 0.1) < 0.4) return markC;
          if (nx * nx + ny * ny > 0.55 && rim > 0.55) return mix(spRamp[4], keyC, 0.45);
          if (Math.abs(nx + sunDir * 0.3) < 0.22 && Math.abs(ny + 0.4) < 0.22) return mix(spRamp[4], keyC, 0.35);
          return top > 0.25 ? spRamp[3] : top > -0.35 ? spRamp[2] : spRamp[1];
        });
        K.ell(Lp, spX + 0.5, ceY, 2.2, 1.7, (x, y, nx) => (nx * sunDir > 0.25 ? spRamp[3] : spRamp[1]));
        commitBox(g, Lp, inkC, spX - 7, spY - 8, spX + 7, spY + 6);
        put(g, spX - 1, Math.round(ceY) + 2, legC); put(g, spX + 1, Math.round(ceY) + 2, legC);
      }

      // ---------------- LEGENDARY 0: EXO-DOME GRID (Futuristic) ----------------
      if (leg && leg.id === 0) {
        const LR = leg.R;
        const worldK = wpick(LR, [['Crimson Horizon', 34], ['Amber Twin-Sun', 33], ['Violet Rift', 33]]);
        const moonK = wpick(LR, [['Ringed Giant', 34], ['Twin Crescents', 33], ['Eclipse Pair', 33]]);
        const outK = wpick(LR, [['Habitat Pods', 34], ['Orbital Spires', 33], ['Canyon Array', 33]]);
        T(g, 'World', worldK); T(g, 'Moons', moonK); T(g, 'Outpost', outK);
        const WD = {
          'Crimson Horizon': {
            sky: ramp('#0a0c24 #1c143c #401c54 #7c2a62 #c24c64 #f49a68'),
            crag: ramp('#0e0c1e #1a162e #2a2240 #423456'),
            cond: ramp('#0e4c68 #1cbce2 #9ef8ff'),
            pod: hx('#ffd884'), moonA: ramp('#4a3268 #94669c #e8b8cc #fff2e8'), moonB: hx('#ffcf92'),
          },
          'Amber Twin-Sun': {
            sky: ramp('#081224 #12223c #283652 #5c4654 #a86446 #f4b25e'),
            crag: ramp('#0c101e #181c2c #2c2a3a #483e4a'),
            cond: ramp('#125482 #34c2f8 #c2f8ff'),
            pod: hx('#7cf2ff'), moonA: ramp('#3c4460 #7c829e #d0c6c8 #fff4d8'), moonB: hx('#a8e2ff'),
          },
          'Violet Rift': {
            sky: ramp('#090920 #1a103c #381a64 #6e2c84 #b44e92 #f2969c'),
            crag: ramp('#0e0b20 #1c1532 #30224a #4c3664'),
            cond: ramp('#7a3e0e #eb9624 #ffe88a'),
            pod: hx('#ffe688'), moonA: ramp('#3a245c #7c4ca4 #d498d8 #fff0f4'), moonB: hx('#ffd292'),
          },
        }[worldK];
        const ALLOY = ramp('#182030 #38465c #788ea8 #c8daec #f2f8ff');
        const INK = WD.crag[0], hzE = 35;

        // Precompute alien sunset sky (dithered 6-band gradient + upper stars)
        for (let y = 0; y < n; y++) {
          const v = cl(y / hzE, 0, 1);
          for (let x = 0; x < n; x++) {
            const idx = cl(Math.floor(v * 5.6 + (X.dith8(x, y) - 0.5) * 0.55), 0, 5);
            bg[y * n + x] = WD.sky[idx];
          }
        }
        // Crisp high-altitude exoplanet stars
        for (let k = 0; k < 22; k++) {
          const sx = LR.int(3, n - 4), sy = LR.int(2, 16);
          bg[sy * n + sx] = addL(bg[sy * n + sx], WHITE, 0.35 + LR() * 0.45);
        }
        // Twin Alien Moons tucked cleanly inside the circular dome viewport
        const mSide = LR.bool(0.5) ? 1 : -1;
        const m1x = mSide > 0 ? LR.range(13, 17) : LR.range(32, 36), m1y = LR.range(11, 14);
        const m2x = mSide > 0 ? LR.range(33, 38) : LR.range(11, 16), m2y = LR.range(10, 14);
        if (moonK === 'Ringed Giant') {
          K.ell(g0, m1x, m1y, 5.4, 5.4, (x, y, nx, ny) => {
            const lit = -nx * 0.55 - ny * 0.55;
            return lit > 0.45 ? WD.moonA[3] : lit > 0.05 ? WD.moonA[2] : lit > -0.35 ? WD.moonA[1] : WD.moonA[0];
          });
          // Tilted planetary ring crossing the giant
          for (let s = -9; s <= 9; s += 0.5) {
            const rx0 = Math.round(m1x + s), ry0 = Math.round(m1y - s * 0.32 + 1);
            if (rx0 >= 0 && rx0 < n && ry0 >= 0 && ry0 < n) {
              bg[ry0 * n + rx0] = Math.abs(s) > 4.5 || s > -2 ? WD.moonA[3] : bg[ry0 * n + rx0];
            }
          }
          K.ell(g0, m2x, m2y, 2.3, 2.3, (x, y, nx, ny) => (nx + ny < 0.2 ? WD.moonB : WD.moonA[0]));
        } else if (moonK === 'Twin Crescents') {
          K.ell(g0, m1x, m1y, 4.8, 4.8, (x, y, nx, ny) => ((nx - 0.42) ** 2 + (ny + 0.14) ** 2 < 0.62 ? bg[y * n + x] : WD.moonA[3]));
          K.ell(g0, m2x, m2y, 2.9, 2.9, (x, y, nx, ny) => ((nx - 0.42) ** 2 + (ny + 0.14) ** 2 < 0.58 ? bg[y * n + x] : WD.moonB));
        } else {
          // Eclipse Pair: blazing sunset corona ring around dark eclipsed moon + bright twin moon
          addGlow(g0, m1x, m1y, 9.5, WD.sky[5], 0.42);
          K.ell(g0, m1x, m1y, 4.8, 4.8, (x, y, nx, ny) => (nx * nx + ny * ny > 0.72 ? WHITE : WD.crag[0]));
          K.ell(g0, m2x, m2y, 2.5, 2.5, (x, y, nx, ny) => (nx + ny < 0.1 ? WD.moonB : WD.moonA[1]));
        }

        // Alien mesa/crag silhouette horizon + Colony Outpost hardware
        const cragPh = LR.range(0, TAU);
        for (let x = 0; x < n; x++) {
          const ridge = hzE + Math.round(Math.sin(x * 0.15 + cragPh) * 2.8 + Math.cos(x * 0.31) * 1.4);
          for (let y = ridge; y < n; y++) {
            bg[y * n + x] = y === ridge ? WD.sky[5] : y < ridge + 3 ? WD.crag[2] : y < ridge + 8 ? WD.crag[1] : WD.crag[0];
          }
        }
        if (outK === 'Habitat Pods') {
          // Sleek titanium colony habitat domes with glowing window slits along the horizon
          for (const [px, py, pr] of [[11, hzE + 4, 4.8], [38, hzE + 5, 5.2], [24, hzE + 8, 4.0]]) {
            K.ell(g0, px, py, pr, pr * 0.62, (x, y, nx, ny) => {
              if (ny > 0.35) return ALLOY[0];
              if (Math.abs(ny + 0.05) < 0.2 && Math.abs(nx) < 0.7) return WD.pod;
              return nx < -0.2 ? ALLOY[3] : ALLOY[2];
            });
            // Glowing base energy conduit connecting pods
            X.line(g0, px - pr, py + 2, px + pr, py + 2, WD.cond[1]);
          }
        } else if (outK === 'Orbital Spires') {
          // Tall sleek futuristic orbital comms spires with glowing beacon tips
          for (const [sx, sh] of [[9, 13], [40, 15], [17, 9]]) {
            const topY = hzE + 2 - sh;
            for (let y = topY; y < hzE + 6; y++) {
              const hw = y < topY + 4 ? 0 : 1;
              for (let dx = -hw; dx <= hw; dx++) {
                if (sx + dx >= 0 && sx + dx < n) bg[y * n + sx + dx] = dx < 0 ? ALLOY[3] : ALLOY[1];
              }
            }
            bg[topY * n + sx] = WD.cond[2];
            addGlow(g0, sx, topY, 4.5, WD.cond[1], 0.38);
          }
        } else {
          // Canyon Array: glowing subterranean plasma conduit trenches across the alien mesa
          X.line(g0, 4, hzE + 8, 22, hzE + 5, WD.cond[1]);
          X.line(g0, 22, hzE + 5, 45, hzE + 9, WD.cond[1]);
          X.line(g0, 12, hzE + 11, 36, hzE + 11, WD.cond[2]);
          addGlow(g0, 22, hzE + 5, 6, WD.cond[1], 0.3);
        }

        // Sleek brushed-titanium outer Colony Dome rim framing the viewport corners
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          const r = Math.hypot(x - 24.5, y - 24.5);
          if (r > 24.2) bg[y * n + x] = ALLOY[0];
          else if (r > 22.8) bg[y * n + x] = (x + y < 48) ? ALLOY[3] : ALLOY[1];
          else if (r > 21.8 && ((x + y) & 3) === 0) bg[y * n + x] = WD.cond[1];
        }

        const spRamp = ramp('#121a28 #2c3c54 #647c98 #b0c6de #eef6ff');
        let pulseT = -99, pulseX = hubX, pulseY = hubY;
        const sparks = [];

        return (t, dt, f) => {
          for (const tp of g.input.taps()) {
            pulseT = t; pulseX = tp.x * n; pulseY = tp.y * n;
            for (let k = 0; k < 10; k++) {
              const a = k * TAU / 10 + hash(k, f, 37) * 0.3;
              sparks.push({ x: pulseX, y: pulseY, vx: Math.cos(a) * 14, vy: Math.sin(a) * 14, t0: t });
            }
          }
          const hold = g.input.down && g.input.inside;
          const gx = hold ? g.input.x * n : hubX, gy = hold ? g.input.y * n : hubY;
          d.set(bg);

          // Elastic geodesic energy-dome lattice deformation on tap/hold
          const bz = Math.sin(t * 0.85) * 0.45;
          for (let k = 0; k < NP; k++) {
            const p = rest[k];
            let dx = bz * 0.35, dy = 0;
            if (hold) {
              const dd = Math.hypot(p[0] - gx, p[1] - gy) + 1;
              if (dd < 19) { const pull = (1 - dd / 19) * 4.2; dx += (gx - p[0]) / dd * pull; dy += (gy - p[1]) / dd * pull; }
            }
            if (t - pulseT < 1.1) {
              const q = Math.exp(-((p[0] - pulseX) ** 2 + (p[1] - pulseY) ** 2) / 95);
              dx += Math.sin((t - pulseT) * 26) * q * 1.4;
            }
            PX[k] = p[0] + dx; PY[k] = p[1] + dy;
          }

          // Geodesic dome alloy struts + glowing plasma energy conduits
          const strutC = ALLOY[2], condDim = WD.cond[0], condMid = WD.cond[1], condHot = WD.cond[2];
          for (let i = 0; i < N; i++) {
            X.line(g, PX[RIM + i], PY[RIM + i], PX[RIM + (i + 1) % N], PY[RIM + (i + 1) % N], strutC);
            X.line(g, PX[i], PY[i], PX[RIM + i], PY[RIM + i], condMid);
          }
          for (let k = 0; k < SN; k++) {
            X.line(g, PX[SPI + k], PY[SPI + k], PX[SPI + k + 1], PY[SPI + k + 1], (k & 1) ? condMid : strutC);
          }
          // Glowing geodesic junction nodes + traveling energy pulses along conduits!
          const waveR = ((t * 14) % 24);
          for (let k = 0; k <= SN; k++) {
            const nx0 = Math.round(PX[SPI + k]), ny0 = Math.round(PY[SPI + k]);
            if (nx0 < 1 || nx0 >= n - 1 || ny0 < 1 || ny0 >= n - 1) continue;
            const distH = Math.hypot(nx0 - hubX, ny0 - hubY);
            const onWave = Math.abs(distH - waveR) < 2.6;
            const onTap = t - pulseT < 1.2 && Math.abs(Math.hypot(nx0 - pulseX, ny0 - pulseY) - (t - pulseT) * 28) < 4.5;
            d[ny0 * n + nx0] = (onWave || onTap) ? condHot : condMid;
            if (onTap) star(g, nx0, ny0, condHot, 0.72);
            else if (onWave && (k % 3 === 0)) star(g, nx0, ny0, condHot, 0.48);
          }
          // Outward pulsing energy packets racing along alternating radial spokes
          for (let i = 0; i < N; i += 2) {
            const q = ((t * 0.7 + i * 0.17) % 1);
            const px = Math.round(PX[i] + (PX[RIM + i] - PX[i]) * q);
            const py = Math.round(PY[i] + (PY[RIM + i] - PY[i]) * q);
            if (px >= 0 && px < n && py >= 0 && py < n) d[py * n + px] = WHITE;
          }

          // Tractor-beam hold glow + tap plasma sparks
          if (hold) addGlow(g, gx, gy, 11, condMid, 0.42);
          for (let i = sparks.length - 1; i >= 0; i--) {
            const sk = sparks[i], age = t - sk.t0;
            if (age > 0.8) { sparks.splice(i, 1); continue; }
            const px = Math.round(sk.x + sk.vx * age), py = Math.round(sk.y + sk.vy * age);
            if (px >= 0 && px < n && py >= 0 && py < n) d[py * n + px] = age < 0.25 ? WHITE : condHot;
          }

          // Geodesic-walker drone spider dashes toward tap or hold!
          const dash = t - pulseT < 1.4 ? Math.sin(Math.PI * cl((t - pulseT) / 1.4, 0, 1)) : 0;
          const spX = Math.round(hubX + (hold ? (gx - hubX) * 0.35 : dash * (pulseX - hubX) * 0.55));
          const spY = Math.round(hubY + (hold ? (gy - hubY) * 0.35 : dash * (pulseY - hubY) * 0.55));
          addGlow(g, spX, spY - 2, 7, condMid, 0.3);
          drawSpider(spX, spY, spRamp, condHot, INK, condHot, INK, 1, condHot, hold || dash > 0.1, false, dash > 0.7, false, t);
        };
      }

      // ---------------- LEGENDARY 1: CONSTELLATION ----------------
      if (leg && leg.id === 1) {
        const LR = leg.R;
        const nebK = wpick(LR, [['Violet Dust', 34], ['Cerulean Veil', 33], ['Rose Supernova', 33]]);
        const inkK = wpick(LR, [['Celestial Gold', 34], ['Silver Astrolabe', 33], ['Solar Copper', 33]]);
        const skyK = wpick(LR, [['Crescent Moon', 34], ['Comet Shower', 33], ['Ringed Planet', 33]]);
        T(g, 'Nebula', nebK); T(g, 'Ink', inkK); T(g, 'Sky', skyK);
        const NEB = {
          'Violet Dust': { bg: ramp('#060718 #0c0e2a #181640 #2a1e58'), dust: hx('#6a3eb4') },
          'Cerulean Veil': { bg: ramp('#050a1a #0a1630 #12284c #1e426c'), dust: hx('#3688cc') },
          'Rose Supernova': { bg: ramp('#0e0616 #1e0c28 #34143c #52204c'), dust: hx('#c84478') },
        }[nebK];
        const LINE = { 'Celestial Gold': hx('#f2ca68'), 'Silver Astrolabe': hx('#cce4fa'), 'Solar Copper': hx('#f09662') }[inkK];
        const STAR = hx('#fffbe8'), VOID = hx('#050614');
        // Precompute deep space + soft diagonal nebula dust + distant starfield
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          const band = cl(Math.floor((y / n) * 3.5), 0, 3);
          bg[y * n + x] = NEB.bg[band];
        }
        const nAng = LR.range(-0.5, 0.5);
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          const diag = Math.abs((y - 26) - (x - 24) * nAng - Math.sin(x * 0.14) * 5);
          if (diag < 10) bg[y * n + x] = addL(bg[y * n + x], NEB.dust, (1 - diag / 10) * 0.18);
        }
        for (let k = 0; k < 42; k++) {
          const sx = LR.int(1, n - 2), sy = LR.int(1, n - 2);
          bg[sy * n + sx] = addL(bg[sy * n + sx], STAR, 0.25 + LR() * 0.55);
        }
        // Sky feature: Crescent Moon / Ringed Planet / Comet Shower
        const mx = LR.bool(0.5) ? LR.range(7, 13) : LR.range(37, 43), my = LR.range(7, 13);
        if (skyK === 'Crescent Moon') {
          K.ell(g0, mx, my, 4.2, 4.2, (x, y, nx, ny) => ((nx - 0.45) ** 2 + (ny + 0.15) ** 2 < 0.65 ? bg[y * n + x] : STAR));
        } else if (skyK === 'Ringed Planet') {
          K.ell(g0, mx, my, 3.2, 3.2, (x, y, nx, ny) => (nx + ny < 0 ? LINE : NEB.dust));
          X.line(g0, mx - 6, my + 2, mx + 6, my - 2, STAR);
        }
        // Astrolabe outer circle
        for (let a = 0; a < 64; a++) {
          const ang = a * TAU / 64, ax = Math.round(hubX + Math.cos(ang) * (RO + 1)), ay = Math.round(hubY + Math.sin(ang) * (RO + 1));
          if (ax >= 0 && ax < n && ay >= 0 && ay < n) bg[ay * n + ax] = mix(bg[ay * n + ax], LINE, 0.45);
        }
        const comets = [];
        let novaT = -99, novaX = hubX, novaY = hubY;
        const spRamp = ramp('#121630 #24305c #48629c #92b2e6 #fff8dc');

        return (t, dt, f) => {
          for (const tp of g.input.taps()) {
            novaT = t; novaX = tp.x * n; novaY = tp.y * n;
            comets.push({ x: novaX, y: novaY, vx: (novaX < 25 ? 24 : -24), vy: -10 + (hash(f, 3, 19) - 0.5) * 16, t0: t });
          }
          const hold = g.input.down && g.input.inside;
          const gx = hold ? g.input.x * n : hubX, gy = hold ? g.input.y * n : hubY;
          d.set(bg);
          // Gravitational warp when holding/dragging + gentle orbital drift
          for (let k = 0; k < NP; k++) {
            const p = rest[k];
            let dx = Math.sin(t * 0.7 + p[1] * 0.1) * 0.6, dy = Math.cos(t * 0.6 + p[0] * 0.1) * 0.6;
            if (hold) {
              const dd = Math.hypot(p[0] - gx, p[1] - gy) + 1;
              if (dd < 20) { const pull = (1 - dd / 20) * 4.5; dx += (gx - p[0]) / dd * pull; dy += (gy - p[1]) / dd * pull; }
            }
            PX[k] = p[0] + dx; PY[k] = p[1] + dy;
          }
          const dimLine = mix(LINE, NEB.bg[2], 0.35);
          for (let i = 0; i < N; i++) X.line(g, PX[RIM + i], PY[RIM + i], PX[RIM + (i + 1) % N], PY[RIM + (i + 1) % N], dimLine);
          for (let i = 0; i < N; i++) X.line(g, PX[i], PY[i], PX[RIM + i], PY[RIM + i], dimLine);
          for (let k = 0; k < SN; k++) X.line(g, PX[SPI + k], PY[SPI + k], PX[SPI + k + 1], PY[SPI + k + 1], LINE);
          // Star nodes at intersections!
          for (let k = 0; k <= SN; k++) {
            const sx = Math.round(PX[SPI + k]), sy = Math.round(PY[SPI + k]);
            if (sx < 0 || sx >= n || sy < 0 || sy >= n) continue;
            const tw = Math.pow(Math.max(0, Math.sin(t * 1.6 + k * 1.3)), 10);
            const nv = t - novaT < 1.2 && Math.abs(Math.hypot(sx - novaX, sy - novaY) - (t - novaT) * 28) < 5 ? 0.9 : 0;
            d[sy * n + sx] = STAR;
            if (tw > 0.35 || nv > 0) star(g, sx, sy, STAR, Math.max(tw * 0.65, nv));
          }
          // Periodic comet shower
          if (skyK === 'Comet Shower' && (f % 24) === 0) {
            comets.push({ x: hash(f, 1, 77) * n, y: 2, vx: (hash(f, 2, 77) - 0.5) * 24 + 10, vy: 18, t0: t });
          }
          for (let i = comets.length - 1; i >= 0; i--) {
            const cm = comets[i], age = t - cm.t0;
            if (age > 1.2) { comets.splice(i, 1); continue; }
            const cx0 = cm.x + cm.vx * age, cy0 = cm.y + cm.vy * age;
            X.line(g, cx0, cy0, cx0 - cm.vx * 0.16, cy0 - cm.vy * 0.16, LINE);
            star(g, Math.round(cx0), Math.round(cy0), STAR, 0.7 * (1 - age / 1.2));
          }
          if (hold) addGlow(g, gx, gy, 10, LINE, 0.38);
          // Celestial constellation spider at the hub
          const sx = Math.round(hubX + (hold ? (gx - hubX) * 0.25 : 0)), sy = Math.round(hubY + (hold ? (gy - hubY) * 0.25 : 0));
          drawSpider(sx, sy, spRamp, STAR, LINE, STAR, VOID, 1, STAR, hold, false, t - novaT < 0.5, false, t);
        };
      }

      // ---------------- LEGENDARY 2: FROST LACE ----------------
      if (leg && leg.id === 2) {
        const LR = leg.R;
        const fSkyK = wpick(LR, [['Glacial Dawn', 34], ['Polar Dusk', 33], ['Aurora Frost', 33]]);
        const cryK = wpick(LR, [['Hoarfrost', 34], ['Snowflake Jewels', 33], ['Icicle Fringe', 33]]);
        const snowK = wpick(LR, [['Flurries', 34], ['Diamond Dust', 33], ['Still Freeze', 33]]);
        T(g, 'Sky', fSkyK); T(g, 'Crystals', cryK); T(g, 'Snow', snowK);
        const FS = {
          'Glacial Dawn': { sky: ramp('#182a48 #264266 #3c6086 #5e86aa #8eb2ce #c2d8e6'), key: hx('#f4fcff'), amb: hx('#162846'), br: ramp('#101c30 #1e324c #385878 #8cb8dc') },
          'Polar Dusk': { sky: ramp('#161434 #282252 #44346c #6a4c84 #9c6e98 #d2a4b8'), key: hx('#fff2f8'), amb: hx('#1a183c'), br: ramp('#12122a #242244 #443e66 #a29ec8') },
          'Aurora Frost': { sky: ramp('#0c182c #142840 #1c3e54 #2a5e6c #4c8c90 #8ec8c6'), key: hx('#e4fffa'), amb: hx('#0e1c30'), br: ramp('#0c1626 #182c40 #2e5266 #7ec0cc') },
        }[fSkyK];
        const ICE = hx('#dff6ff'), FROST = hx('#9cd4f0'), INK = hx('#0e1c32');
        for (let y = 0; y < n; y++) {
          const b = Math.min(5, Math.floor((y / n) * 6));
          for (let x = 0; x < n; x++) bg[y * n + x] = FS.sky[b];
        }
        // Soft asymmetric snow-drifted winter ridge & pine silhouettes at bottom
        const ridgePh = LR.range(0, TAU);
        for (let x = 0; x < n; x++) {
          const drift = 4.5 + Math.sin(x * 0.11 + ridgePh) * 2.5 + Math.cos(x * 0.05) * 1.8;
          const topY = Math.round(n - drift);
          for (let y = topY; y < n; y++) bg[y * n + x] = y === topY ? ICE : y === topY + 1 ? FROST : FS.br[0];
        }
        const flakes = [];
        const flN = snowK === 'Flurries' ? 20 : snowK === 'Diamond Dust' ? 14 : 6;
        for (let k = 0; k < flN; k++) flakes.push({ x: LR.range(0, n), y: LR.range(0, n), sp: LR.range(3, 8), ph: LR.range(0, TAU) });
        const spRamp = ramp('#162c48 #2a527c #548eb8 #9cd2f0 #f2fcff');
        let chimeT = -99, chimeX = hubX, chimeY = hubY;
        const shards = [];

        return (t, dt, f) => {
          for (const tp of g.input.taps()) {
            chimeT = t; chimeX = tp.x * n; chimeY = tp.y * n;
            for (let k = 0; k < 10; k++) {
              const a = k * TAU / 10 + hash(k, f, 41);
              shards.push({ x: chimeX, y: chimeY, vx: Math.cos(a) * 12, vy: Math.sin(a) * 10 - 6, t0: t });
            }
          }
          const hold = g.input.down && g.input.inside;
          const gx = hold ? g.input.x * n : hubX, gy = hold ? g.input.y * n : hubY;
          d.set(bg);
          const bz = Math.sin(t * 0.8) * 0.7;
          for (let k = 0; k < NP; k++) {
            const p = rest[k];
            let dx = bz * 0.6, dy = 0;
            if (hold) {
              const dd = Math.hypot(p[0] - gx, p[1] - gy) + 1;
              if (dd < 18) { const pull = (1 - dd / 18) * 4.2; dx += (gx - p[0]) / dd * pull; dy += (gy - p[1]) / dd * pull; }
            }
            if (t - chimeT < 1.1) { const q = Math.exp(-((p[0] - chimeX) ** 2 + (p[1] - chimeY) ** 2) / 90); dx += Math.sin((t - chimeT) * 28) * q * 1.4; }
            PX[k] = p[0] + dx; PY[k] = p[1] + dy;
          }
          // Frosted dark branches framing the sides with smooth rime-frost rim
          for (let si = 0; si < 2; si++) {
            const s = stems[si];
            for (let y = 0; y < n; y++) {
              const cx = s.x + s.lean * Math.pow(1 - y / n, 1.5);
              for (let q = -2; q <= 2; q++) {
                const xx = Math.round(cx + q);
                if (xx >= 0 && xx < n) d[y * n + xx] = q === -2 ? ICE : q === -1 ? FROST : q === 2 ? FS.br[0] : FS.br[1];
              }
            }
          }
          // Frost-encrusted web silk (thickened with crystalline frost needles!)
          for (let i = 0; i < N; i++) {
            X.line(g, PX[RIM + i], PY[RIM + i], PX[RIM + (i + 1) % N], PY[RIM + (i + 1) % N], FROST);
            X.line(g, PX[i], PY[i], PX[RIM + i], PY[RIM + i], ICE);
          }
          for (let k = 0; k < SN; k++) {
            X.line(g, PX[SPI + k], PY[SPI + k], PX[SPI + k + 1], PY[SPI + k + 1], ICE);
            if (cryK === 'Icicle Fringe' && k > SN - N) {
              const ix = Math.round((PX[SPI + k] + PX[SPI + k + 1]) * 0.5), iy = Math.round((PY[SPI + k] + PY[SPI + k + 1]) * 0.5);
              for (let r = 1; r <= 4; r++) if (iy + r < n && ix >= 0 && ix < n) d[(iy + r) * n + ix] = r < 3 ? ICE : FROST;
            }
            if (cryK === 'Hoarfrost' && (k & 1)) {
              const mx = Math.round((PX[SPI + k] + PX[SPI + k + 1]) * 0.5), my = Math.round((PY[SPI + k] + PY[SPI + k + 1]) * 0.5);
              if (mx > 0 && mx < n - 1 && my > 0 && my < n - 1) { d[(my - 1) * n + mx] = FROST; d[(my + 1) * n + mx] = FROST; }
            }
          }
          if (cryK === 'Snowflake Jewels') {
            for (let k = 0; k < N; k++) star(g, Math.round(PX[SPI + SN - k]), Math.round(PY[SPI + SN - k]), ICE, 0.72);
          }
          // Drifting snow + shards
          for (const fl of flakes) {
            const fx = ((fl.x + Math.sin(t + fl.ph) * 3 + (hold ? (gx - 25) * 0.2 : 0)) % n + n) % n;
            const fy = ((fl.y + t * fl.sp) % n + n) % n;
            const ix = Math.floor(fx), iy = Math.floor(fy);
            d[iy * n + ix] = ICE;
            if (snowK === 'Diamond Dust' && Math.sin(t * 4 + fl.ph) > 0.7) star(g, ix, iy, FS.key, 0.55);
          }
          for (let i = shards.length - 1; i >= 0; i--) {
            const sh = shards[i], age = t - sh.t0;
            if (age > 0.9) { shards.splice(i, 1); continue; }
            const px = Math.round(sh.x + sh.vx * age), py = Math.round(sh.y + sh.vy * age + 20 * age * age);
            if (px >= 0 && px < n && py >= 0 && py < n) d[py * n + px] = FS.key;
          }
          if (hold) addGlow(g, gx, gy, 10, ICE, 0.32);
          drawSpider(Math.round(hubX + bz * 0.6), Math.round(hubY), spRamp, FS.key, FS.br[0], ICE, INK, 1, FS.key, false, false, t - chimeT < 0.6, false, t);
        };
      }

      // ---------------- STANDARD SPIDER WEB ----------------
      const C = WEB_LIGHT[lightK], SP = SPIDERS[spK];
      const rf = rareOf(g, 'Spider Web', 'Golden Silk', 'Hoverfly');
      const E = extraOf(g, 'Spider Web');
      const airVisK = g.home ? 'Still Dawn' : wpick(E, [['Still Dawn', 24], ['Fireflies', 22], ['Pollen Drift', 20], ['Autumn Leaves', 18], ['Mist Wisps', 16]]);
      const accVisK = g.home ? 'Clean Silk' : wpick(E, [['Clean Silk', 24], ['Rainbow Dew', 22], ['Silk Zigzag', 20], ['Blossom Petal', 18], ['White Feather', 16]]);
      T(g, 'Rare Find', rf.label);
      T(g, 'Light', lightK); T(g, 'Stems', stemK); T(g, 'Spider', spK); T(g, 'Web', webK);
      T(g, 'Air', airVisK); T(g, 'Web Accent', accVisK);
      const sp = under(SP.c, C), gr = under(C.ground, C);
      const spInk = mix(sp[0], C.amb, 0.3), legC = mix(sp[0], C.amb, 0.25), kneeC = sp[1];

      // Precompute sky, sun/moon, meadow blur
      for (let y = 0; y < n; y++) { const b = Math.min(7, Math.floor(8 * Math.pow(Math.max(0, y) / hz, 0.7))); for (let x = 0; x < n; x++) bg[y * n + x] = C.sky[b]; }
      if (lightK === 'Moonlit') {
        for (let k = 0; k < 24; k++) bg[R.int(1, hz - 3) * n + R.int(1, n - 2)] = addL(bg[R.int(1, hz - 3) * n + R.int(1, n - 2)], C.dew, 0.45);
        K.glow(g0, sunX, sunY, 12, C.key, 4, 0.42);
        K.ell(g0, sunX, sunY, 3.6, 3.6, (x, y, nx, ny) => ((nx - 0.38) ** 2 + (ny + 0.15) ** 2 < 0.55 ? C.sky[2] : mix(C.key, WHITE, 0.6)));
      } else {
        K.glow(g0, sunX, sunY, 13, C.key, 4, 0.5);
        K.ell(g0, sunX, sunY, 3.2, 3.2, (x, y, nx, ny) => (nx * nx + ny * ny > 0.6 ? mix(C.key, WHITE, 0.3) : mix(C.key, WHITE, 0.7)));
      }
      for (let y = hz; y < n; y++) for (let x = 0; x < n; x++) bg[y * n + x] = gr[y < hz + 3 ? 2 : y < hz + 9 ? 1 : 0];
      for (let x = -4; x < n + 4; x += R.range(3, 6)) { const r = R.range(2.5, 4.5); B.soft(x, hz - R.range(0, 2), r, gr[R.int(1, 2)]); }
      for (let k = 0; k < 4; k++) { const x = R.range(0, n), top = hz - R.range(4, 9); B.stalk(x, R.range(-3, 3), 0.9, gr[2], mix(gr[3], C.key, 0.3), -sun, top, n); B.soft(x + R.range(-1, 1), top, R.range(1.4, 2.2), mix(gr[3], C.sky[5], 0.3)); }
      for (let k = 0; k < 5; k++) B.bokeh(R.range(0, n), R.range(hz + 2, n), R.range(2.2, 3.4), C.key, 0.08 + 0.08 * R());

      const stemX = (s, y, sway) => stemK === 'Fence' ? s.x : s.x + s.lean * Math.pow(1 - y / n, 1.5) + sway * (1 - y / n);
      const CYC = 20;
      let pluck = null;
      const flyDrops = [];
      const catchOf = ci => {
        const s = Math.min(SN - 1, Math.floor((0.55 + hash(ci, 1, seed) * 0.4) * SN));
        const kind = g.home && ci === 0 ? 'Fly' : CATCH[Math.floor(hash(ci, 3, seed) * CATCH.length)];
        return { s, kind, from: hash(ci, 4, seed) < 0.5 ? -1 : 1, col: hash(ci, 5, seed) };
      };
      const thread = mix(C.thread, WHITE, 0.14), rimT = mix(C.thread, C.sky[3], 0.25);

      return (t, dt, f) => {
        for (const tp of g.input.taps()) {
          pluck = { x: tp.x * n, y: tp.y * n, t };
          for (let k = 0; k < 6; k++) {
            const a = hash(k, f, 51) * TAU;
            flyDrops.push({ x: tp.x * n, y: tp.y * n, vx: Math.cos(a) * 10, vy: Math.sin(a) * 8 - 5, t0: t });
          }
        }
        const hold = g.input.down && g.input.inside;
        const gx = hold ? g.input.x * n : hubX, gy = hold ? g.input.y * n : hubY;

        const tc = t + off, ci = Math.floor(tc / CYC), tau = tc - ci * CYC, cat = catchOf(ci);
        d.set(bg);
        const bz = 0.9 * Math.sin(t * 0.9) + 0.35 * Math.sin(t * 2.1 + 1.3), bv = 0.5 * Math.sin(t * 1.3 + 0.4);
        const cpx = (rest[SPI + cat.s][0] + rest[SPI + cat.s + 1][0]) / 2, cpy = (rest[SPI + cat.s][1] + rest[SPI + cat.s + 1][1]) / 2;
        const hit = tau > 5.6 ? Math.exp(-(tau - 5.6) * 2.5) : 0;
        const disp = (x, y) => {
          const w = Math.max(0, Math.sin(Math.PI * cl((x - 4) / (n - 8), 0, 1)));
          let dx = bz * w, dy = bv * w * Math.cos(x * 0.1);
          if (hit > 0.02) { const q = Math.exp(-((x - cpx) ** 2 + (y - cpy) ** 2) / 50); dy += 1.6 * hit * q * Math.sin(tau * 26); }
          if (pluck && t - pluck.t < 2.2) { const k = Math.exp(-(t - pluck.t) * 2.0), q = Math.exp(-((x - pluck.x) ** 2 + (y - pluck.y) ** 2) / 110); dx += 2.0 * k * q * Math.sin((t - pluck.t) * 24); dy += 2.0 * k * q * Math.cos((t - pluck.t) * 20); }
          if (hold) {
            const dd = Math.hypot(x - gx, y - gy) + 1;
            if (dd < 20) { const pull = (1 - dd / 20) * 5.2; dx += (gx - x) / dd * pull; dy += (gy - y) / dd * pull; }
          }
          return [dx, dy];
        };
        for (let k = 0; k < NP; k++) { const p = rest[k], o = disp(p[0], p[1]); PX[k] = p[0] + o[0]; PY[k] = p[1] + o[1]; }
        const swayS = bz * 0.35;

        // --- threads: anchors, frame, spokes, spiral (+ optional zigzag stabilimentum!)
        for (const an of anchors) {
          const x0 = PX[RIM + an.i], y0 = PY[RIM + an.i];
          if (an.to >= 0) X.line(g, x0, y0, stemX(stems[an.to], an.y, swayS), an.y, rimT);
          else if (an.to === -1) X.line(g, x0, y0, an.y < 0 ? x0 + (x0 - hubX) * 0.4 : x0, -1, rimT);
          else X.line(g, x0, y0, x0 + 2, n, rimT);
        }
        for (let i = 0; i < N; i++) X.line(g, PX[RIM + i], PY[RIM + i], PX[RIM + (i + 1) % N], PY[RIM + (i + 1) % N], thread);
        for (let i = 0; i < N; i++) X.line(g, PX[i], PY[i], PX[RIM + i], PY[RIM + i], thread);
        for (let k = 0; k < SN; k++) {
          if (webK === 'Torn Sector' && (k % N) === tornSector && k > N) continue;
          X.line(g, PX[SPI + k], PY[SPI + k], PX[SPI + k + 1], PY[SPI + k + 1], thread);
        }
        // Iconic white zigzag stabilimentum silk ribbon through center!
        if (webK === 'Zigzag Silk') {
          const oH = disp(hubX, hubY);
          const zx = hubX + oH[0], zy = hubY + oH[1];
          for (let q = -11; q <= 11; q += 2) {
            if (Math.abs(q) < 4) continue;
            const s1 = (q & 2) ? 1.4 : -1.4, s2 = ((q + 2) & 2) ? 1.4 : -1.4;
            X.line(g, zx + s1, zy + q, zx + s2, zy + q + 2, C.dew);
          }
        }

        // --- framing stems / fence corner
        if (stemK === 'Fence') {
          // Weathered garden post on left + horizontal rail across top
          for (let y = 0; y < n; y++) for (let x = 0; x < 6; x++) d[y * n + x] = x === 5 ? mix(gr[3], C.key, 0.4) : (y % 5 === 0 && x === 2 ? gr[2] : gr[0]);
          for (let y = 0; y < 5; y++) for (let x = 0; x < n; x++) d[y * n + x] = y === 4 ? mix(gr[3], C.key, 0.4) : (x % 7 === 0 && y === 2 ? gr[2] : gr[1]);
        } else {
          for (let si = 0; si < 2; si++) {
            const s = stems[si];
            for (let y = 0; y < n; y++) {
              const cx = stemX(s, y, swayS), w = s.w + (y > hz ? 0.3 : 0);
              for (let x = Math.floor(cx - w - 1); x <= Math.ceil(cx + w); x++) {
                if (x < 0 || x >= n) continue;
                const e = w - Math.abs(x + 0.5 - cx); if (e < 0) continue;
                d[y * n + x] = (x + 0.5 - cx) * sun > w - 0.9 ? mix(gr[3], C.key, 0.45) : e < 0.8 ? gr[0] : (x + 0.5 - cx) * sun > 0 ? gr[2] : gr[1];
              }
            }
            for (const lf of s.leaves) {
              const cx = stemX(s, lf.y, swayS), dirX = lf.side, L = lf.len;
              for (let k = 0; k <= L * 2; k++) {
                const q = k / (L * 2), x = cx + dirX * (s.w - 0.5 + q * L * 0.85), y = lf.y - q * L * lf.rise + q * q * L * lf.droop;
                const w = stemK === 'Twig' ? (q < 0.3 ? 0.5 : 1.3 * Math.sin(Math.PI * q)) : (stemK === 'Thistle' ? 1.3 * (1 - q) + 0.3 + ((k >> 1) & 1) * 0.6 : 1.4 * (1 - q) + 0.3);
                for (let r = -Math.floor(w); r <= Math.floor(w); r++) {
                  const xx = Math.round(x), yy = Math.round(y + r);
                  if (xx < 0 || xx >= n || yy < 0 || yy >= n) continue;
                  d[yy * n + xx] = r < 0 && dirX === sun ? mix(gr[3], C.key, 0.4) : r === Math.floor(w) ? gr[0] : gr[1];
                }
              }
            }
            if (si === 0) {
              const ty = 6, cx = stemX(s, ty, swayS);
              if (stemK === 'Thistle') K.ell(g, cx, ty, 3, 2.6, (x, y, nx, ny) => (ny < -0.2 ? (ny < -0.6 ? mix(gr[4], C.key, 0.4) : THISTLE_P) : nx * sun > 0.4 ? mix(gr[3], C.key, 0.35) : gr[1]));
              else if (stemK === 'Reed') K.ell(g, cx, ty + 3, 2.2, 5.2, (x, y, nx) => (nx * sun > 0.3 ? mix(gr[3], C.key, 0.4) : gr[0]));
              else if (stemK === 'Grass') for (let k = 0; k < 7; k++) { const x = Math.round(cx + Math.sin(k * 1.7) * 1.4 + sun * k * 0.35), y = ty - 4 + k * 1.3; K.ell(g, x, y, 1.3, 0.9, (q, r, nx) => (nx * sun > 0 ? mix(gr[4], C.key, 0.5) : gr[2])); }
              else K.ell(g, cx, ty, 1.8, 2.4, (x, y, nx, ny) => (nx * sun > 0.2 ? mix(gr[4], C.key, 0.5) : ny < -0.4 ? TWIG_BUD : gr[1]));
            }
          }
        }

        // --- dewdrops along the spiral
        for (const w of drops) {
          if (webK === 'Torn Sector' && (w.s % N) === tornSector && w.s > N) continue;
          const x0 = PX[SPI + w.s], y0 = PY[SPI + w.s], x1 = PX[SPI + w.s + 1], y1 = PY[SPI + w.s + 1];
          const x = Math.round(x0 + (x1 - x0) * w.q), y = Math.round(y0 + (y1 - y0) * w.q);
          if (x < 0 || x >= n - 1 || y < 0 || y >= n - 1) continue;
          const flat = Math.abs(x1 - x0) >= Math.abs(y1 - y0), x2 = flat ? x + 1 : x, y2 = flat ? y : y + 1;
          const tw = Math.pow(Math.max(0, Math.sin(t * w.sp + w.ph + bz * 0.8)), 26);
          const pl = pluck && t - pluck.t < 1.5 && (x - pluck.x) ** 2 + (y - pluck.y) ** 2 < 180 ? 1 - (t - pluck.t) / 1.5 : 0;
          d[y * n + x] = mix(C.dew, thread, 0.25); d[y2 * n + x2] = mix(C.dew, WHITE, 0.55);
          if (tw > 0.35 || pl > 0) star(g, x2, y2, C.dew, Math.min(0.65, Math.max(tw * 0.6, pl)));
        }

        // --- catch + spider (including tap-investigate dash & hold attraction!)
        const cx0 = Math.round((PX[SPI + cat.s] + PX[SPI + cat.s + 1]) / 2), cy0 = Math.round((PY[SPI + cat.s] + PY[SPI + cat.s + 1]) / 2);
        const leafy = cat.kind !== 'Fly', walkOut = ease(lin(tau, 6.4, 8.6)), work = lin(tau, 8.6, 11), back = ease(lin(tau, 11, 13.6));
        const out = walkOut * (1 - back);
        let sx = hubX + (cx0 - hubX) * out * 0.65, sy = hubY + (cy0 - hubY) * out * 0.65;
        let investigating = false;
        if (pluck && t - pluck.t < 2.8) {
          const pu = (t - pluck.t) / 2.8;
          const dash = pu < 0.32 ? ease(pu / 0.32) : pu < 0.62 ? 1 : 1 - ease((pu - 0.62) / 0.38);
          sx = hubX + (cl(pluck.x, hubX - RO * 0.8, hubX + RO * 0.8) - hubX) * dash * 0.72;
          sy = hubY + (cl(pluck.y, hubY - RO * 0.8, hubY + RO * 0.8) - hubY) * dash * 0.72;
          investigating = pu < 0.32 || pu > 0.62;
        } else if (hold) {
          sx = hubX + (cl(gx, hubX - RO * 0.75, hubX + RO * 0.75) - hubX) * 0.45;
          sy = hubY + (cl(gy, hubY - RO * 0.75, hubY + RO * 0.75) - hubY) * 0.45;
          investigating = true;
        }
        const o = disp(sx, sy), spX = Math.round(sx + o[0]), spY = Math.round(sy + o[1]);

        let catX = cx0, catY = cy0, show = tau > 3.6 && tau < 18.5;
        const wrapped = !leafy && work > 0.6;
        if (tau < 5.6) {
          const u = lin(tau, 3.6, 5.6);
          if (leafy) { catX = cx0 + Math.sin(u * 9) * 3 * (1 - u) - cat.from * (1 - u) * 6; catY = cy0 - (1 - u) * (cy0 + 6); }
          else { catX = cx0 + cat.from * (1 - u) * (1 - u) * 34 + Math.sin(u * 20) * 2 * (1 - u); catY = cy0 - (1 - u) * 14 + Math.sin(u * 14) * 3 * (1 - u); }
        }
        if (leafy && tau > 10.2) { const u = tau - 10.2; catY = cy0 + u * u * 4 + u * 2; catX = cx0 + Math.sin(u * 3) * 2; if (catY > n + 4) show = false; }
        if (!leafy && back > 0) { catX = spX; catY = spY + 7; }
        const fade = !leafy && tau > 15 ? 1 - lin(tau, 15, 18.5) : 1;
        if (show && fade > 0.05) {
          catX = Math.round(catX); catY = Math.round(catY);
          if (cat.kind === 'Fly' && !wrapped) {
            const buzz = tau > 5.6 && tau < 9 ? ((f | 0) & 1) : 0;
            K.ell(Lp, catX + buzz * 0.5, catY, 2.7, 1.9, (x, y, nx, ny) => (ny < -0.2 ? mix(FLY_TOP, C.key, 0.35) : nx * sun > 0.3 ? mix(FLY_MID, C.key, 0.3) : FLY_DARK));
            commitBox(g, Lp, 0, catX - 4, catY - 4, catX + 4, catY + 4);
            const up = (f | 0) & 1 && tau < 9 ? 1 : 0;
            for (const s of [-1, 1]) for (const [q, r, a] of [[1, -2, 0.75], [2, -2, 0.75], [2, -3, 0.6], [1, -3, 0.45], [3, -3 + up, 0.5]]) { const wx = catX + s * q, wy = catY + r - up; if (wx >= 0 && wx < n && wy >= 0 && wy < n) d[wy * n + wx] = addL(d[wy * n + wx], C.thread, a); }
            put(g, catX + 2, catY - 1, mix(FLY_EYE, C.key, 0.3)); put(g, catX - 2, catY - 1, mix(FLY_EYE, C.key, 0.3));
          } else if (wrapped) {
            K.ell(Lp, catX, catY, 2.3, 3, (x, y, nx, ny) => mix(mix(WRAP_C, C.amb, (ny + 1) * 0.3), d[y * n + x], 1 - fade));
            commitBox(g, Lp, 0, catX - 3, catY - 4, catX + 3, catY + 4);
          } else {
            const lc = cat.kind === 'Leaf' ? (cat.col < 0.5 ? LEAF_A : LEAF_B) : SEED_TOP;
            if (cat.kind === 'Leaf') K.ell(Lp, catX, catY, 2.8, 1.8, (x, y, nx, ny) => (Math.abs(ny) < 0.25 ? mix(lc, C.key, 0.4) : nx * sun > 0 ? mix(lc, C.key, 0.25) : mix(lc, C.amb, 0.25)));
            else { for (let k = -2; k <= 2; k++) put(Lp, catX + k, catY - 2 - (Math.abs(k) < 2 ? 1 : 0), lc); put(Lp, catX, catY - 1, lc); put(Lp, catX, catY, SEED_M); put(Lp, catX, catY + 1, SEED_B); }
            commitBox(g, Lp, cat.kind === 'Leaf' ? mix(gr[0], LEAF_INK, 0.3) : 0, catX - 4, catY - 5, catX + 4, catY + 4);
          }
        }

        const walking = investigating || (walkOut > 0 && walkOut < 1) || (back > 0 && back < 1), wrap = work > 0 && work < 1;
        const startle = pluck && t - pluck.t < 0.45;
        drawSpider(spX, spY, sp, SP.mark, legC, kneeC, spInk, sun, C.key, walking, wrap, startle, !!SP.striped, t);

        // Shaken flying dewdrops from pluck
        for (let i = flyDrops.length - 1; i >= 0; i--) {
          const fd = flyDrops[i], age = t - fd.t0;
          if (age > 0.85) { flyDrops.splice(i, 1); continue; }
          const px = Math.round(fd.x + fd.vx * age), py = Math.round(fd.y + fd.vy * age + 22 * age * age);
          if (px >= 0 && px < n && py >= 0 && py < n) d[py * n + px] = C.dew;
        }
        // Extra Air & Web Accent + Rare Find overlays on Spider Web
        if (airVisK === 'Fireflies') {
          for (let k = 0; k < 7; k++) {
            const fx = Math.round(((k * 9 + Math.sin(t * 1.1 + k * 2) * 5) % n + n) % n), fy = Math.round(8 + (k * 6) % 34 + Math.cos(t * 1.4 + k) * 2.5);
            if (Math.sin(t * 3.5 + k * 1.7) > 0) { put(g, fx, fy, hx('#ffe668')); if (fx + 1 < n) d[fy * n + fx + 1] = addL(d[fy * n + fx + 1], hx('#ffd048'), 0.45); }
          }
        } else if (airVisK === 'Pollen Drift') {
          for (let k = 0; k < 10; k++) {
            const px = Math.round(((k * 7 + t * 3.2) % n + n) % n), py = Math.round(((k * 5 + Math.sin(t * 2 + k) * 3) % (n - 6) + n - 6) % (n - 6) + 3);
            put(g, px, py, hx('#fff2b8'));
          }
        } else if (airVisK === 'Autumn Leaves') {
          for (let k = 0; k < 4; k++) {
            const lx = Math.round(((k * 13 + t * 4.5 + Math.sin(t * 2.2 + k) * 3) % n + n) % n), ly = Math.round(((k * 11 + t * 5.2) % n + n) % n);
            put(g, lx, ly, k & 1 ? LEAF_A : LEAF_B); put(g, lx + 1, ly, LEAF_A);
          }
        } else if (airVisK === 'Mist Wisps') {
          for (let k = 0; k < 3; k++) {
            const my = hz - 2 + k * 5, mx0 = Math.round(((t * (1.8 + k * 0.6) + k * 17) % (n + 12)) - 6);
            for (let q = 0; q < 10; q++) {
              const xx = mx0 + q;
              if (xx >= 0 && xx < n && my >= 0 && my < n) d[my * n + xx] = mix(d[my * n + xx], C.dew, 0.25);
            }
          }
        }
        if (accVisK === 'Rainbow Dew') {
          for (let k = 0; k < 6; k++) {
            const idx = Math.min(SN - 1, Math.floor((k + 0.5) / 6 * SN));
            const dx = Math.round(PX[SPI + idx]), dy = Math.round(PY[SPI + idx]);
            if (dx >= 1 && dx < n - 1 && dy >= 1 && dy < n - 1) {
              const rc = k % 3 === 0 ? hx('#ff8498') : k % 3 === 1 ? hx('#ffe874') : hx('#7ce4ff');
              put(g, dx, dy, WHITE); put(g, dx + 1, dy, rc);
            }
          }
        } else if (accVisK === 'Silk Zigzag') {
          // Iconic orb-weaver stabilimentum silk zigzag below the hub
          const zx = Math.round(hubX), zy = Math.round(hubY + 4);
          for (let r = 0; r < 9; r++) {
            const ox = (r & 1) ? 1 : -1;
            put(g, zx + ox, zy + r, WHITE); put(g, zx, zy + r, C.thread);
          }
        } else if (accVisK === 'Blossom Petal') {
          const px = Math.round(hubX + 10), py = Math.round(hubY - 8 + Math.sin(t * 2.5) * 0.7);
          K.ell(g, px, py, 2.5, 1.8, (x, y, nx, ny) => ny < 0 ? hx('#ffdce6') : hx('#f28ca8'));
          put(g, px + 1, py, hx('#d85c7e'));
        } else if (accVisK === 'White Feather') {
          const fx = Math.round(hubX - 11), fy = Math.round(hubY - 6 + Math.sin(t * 2.2) * 0.8);
          X.line(g, fx - 2, fy + 2, fx + 2, fy - 2, WHITE);
          put(g, fx - 1, fy, hx('#e6ecf4')); put(g, fx + 1, fy, hx('#e6ecf4')); put(g, fx, fy - 1, WHITE);
        }
        if (rf.tier === 1) {
          // Rare · Golden Silk: shimmering spun-gold spiral glints around the hub + golden jewel star
          const gx0 = Math.round(hubX), gy0 = Math.round(hubY);
          for (let k = 0; k < 8; k++) {
            const ang = k * TAU / 8 + t * 0.25, rx = Math.round(gx0 + Math.cos(ang) * 9), ry = Math.round(gy0 + Math.sin(ang) * 9);
            if (rx >= 1 && rx < n - 1 && ry >= 1 && ry < n - 1) {
              put(g, rx, ry, hx('#ffd648'));
              if (((Math.floor(t * 4) + k) % 4) === 0) star(g, rx, ry, hx('#fff6b8'), 0.7);
            }
          }
          put(g, gx0, gy0 - 5, hx('#ffd648')); put(g, gx0, gy0 + 5, hx('#ffd648'));
        } else if (rf.tier === 2) {
          // Secret · Hoverfly darting nervously near the web perimeter with rapid blur wings
          const hx0 = Math.round(cl(hubX + (hubX > 25 ? -15 : 15) + Math.sin(t * 3.1) * 3.5, 4, n - 5));
          const hy0 = Math.round(cl(hubY - 9 + Math.cos(t * 4.4) * 3.0, 4, n - 6));
          const wf = Math.floor(t * 20) & 1;
          X.rect(g, hx0 - 2, hy0, 5, 2, hx('#1c1820'));
          put(g, hx0 - 1, hy0, hx('#ffd838')); put(g, hx0 + 1, hy0, hx('#ffd838'));
          put(g, hx0 + 2, hy0, hx('#c83828')); // red hoverfly eye
          put(g, hx0 - 1, hy0 - 1 - wf, hx('#e6f6ff')); put(g, hx0 + 1, hy0 - 1 - wf, WHITE);
        }
      };
    },
  });

  // ================================================================ 3. CATERPILLAR
  const CAT_LIGHT = {
    Morning: { sky: ramp('#a8cce0 #b4d4dc #c4dcd4'), key: hx('#fff2c8'), amb: hx('#2a4a5a'), sh: 0.26, lt: 0.2, bed: ramp('#1c3428 #284632 #385a3a #4c7044 #68884e'), bok: hx('#fff6d8') },
    Noon: { sky: ramp('#88bce8 #9cc8e8 #b4d6e6'), key: hx('#fffae0'), amb: hx('#24405e'), sh: 0.22, lt: 0.16, bed: ramp('#183226 #22442e #305a36 #44723e #5e8c48'), bok: hx('#ffffe8') },
    Late: { sky: ramp('#e8c49a #e4cea8 #d8d0b0'), key: hx('#ffd498'), amb: hx('#3a3050'), sh: 0.3, lt: 0.28, bed: ramp('#262a22 #343c2a #465034 #5c663c #7a7e46'), bok: hx('#ffe8c0') },
    'Overcast Dew': { sky: ramp('#8ea8b8 #a4bcc8 #beced2'), key: hx('#eef6fa'), amb: hx('#283c50'), sh: 0.28, lt: 0.16, bed: ramp('#182a2c #243c3a #325046 #446652 #5e7e62'), bok: hx('#eaf6fc') },
    Dusk: { sky: ramp('#342a56 #6a446c #b86872'), key: hx('#ffc888'), amb: hx('#221a44'), sh: 0.4, lt: 0.3, bed: ramp('#141628 #1e2436 #2c3642 #3e4c4e #5a6658'), bok: hx('#ffdc9a') },
  };
  const LEAVES = {
    'Garden Leaf': { r: ramp('#14301e #1c4428 #285a30 #387238 #4e8c42 #74aa52'), chew: hx('#e8e4a0'), old: hx('#a08a4a') },
    'Autumn Oak': { r: ramp('#36180c #5c2a12 #8a4418 #b66622 #dc9036 #f2be5c'), chew: hx('#fae6a4'), old: hx('#6a3e24') },
    'Red Maple': { r: ramp('#360c14 #5e1620 #8c242c #b83838 #de5c4c #f29674'), chew: hx('#f6c8a8'), old: hx('#5c2428') },
    Variegated: { r: ramp('#142c24 #1e4234 #2c6044 #448454 #88b878 #e4e8b4'), chew: hx('#f4f2c8'), old: hx('#8a8252') },
    Clover: { r: ramp('#0e2a20 #16402e #225c3e #347c4c #52a05e #84c478'), chew: hx('#e6eab0'), old: hx('#7e7844') },
  };
  const CATS = {
    Lime: { c: ramp('#2a5212 #46801a #6eac26 #98ca40 #cce67e'), s: hx('#f2ea8a'), dot: hx('#f8f8e8'), head: ramp('#5a3016 #9c5a26 #d48e44'),
      pupa: ramp('#2a5a1e #44822a #68a43a #9cc85a'), wing: { u: '#f0ecda', n: '#e8782a', h: '#a8c080', o: '#e8e4cc', v: '#c8c4ac', up: '#f6f2e2' } },
    Monarch: { c: ramp('#4a380a #8c6a10 #d8a81e #f2ca3c #fae88c'), s: hx('#1e1820'), dot: hx('#f6f2e4'), head: ramp('#18141c #2c2430 #463a48'),
      pupa: ramp('#265a3c #3c8254 #5ea872 #96d09c'), wing: { u: '#eca44a', n: '#342018', h: '#dc9c58', o: '#f8f0dc', v: '#482818', up: '#ea7828' } },
    Swallowtail: { c: ramp('#1c4a26 #2c6e34 #44983e #6cba52 #a8dc8c'), s: hx('#1a1a20'), dot: hx('#f49a28'), head: ramp('#3a2414 #6c4222 #a46e38'),
      pupa: ramp('#3c5a22 #5e802e #86a43e #b6c862'), wing: { u: '#f2e4a2', n: '#262020', h: '#e8d88e', o: '#567ad4', v: '#262020', up: '#f6e68a' } },
    Russet: { c: ramp('#2e1a10 #502e1a #784a2a #a06c42 #ca9e70'), s: hx('#ece0c4'), dot: hx('#1e1410'), head: ramp('#6a5a3c #a89470 #decba2'),
      pupa: ramp('#3a2a1a #5c4228 #826038 #ac8c58'), wing: { u: '#c4c8dc', n: '#646680', h: '#b4b8ce', o: '#ec883a', v: '#8486a0', up: '#6c8ee8' } },
    Luna: { c: ramp('#1c4842 #2c7468 #46a694 #78d0ba #bceee0'), s: hx('#f6c878'), dot: hx('#f47c88'), head: ramp('#6a4838 #a4765e #d8ae94'),
      pupa: ramp('#423222 #6a5236 #967850 #c6a878'), wing: { u: '#b8e8ca', n: '#8c4c68', h: '#9cd8b4', o: '#f0cc64', v: '#7ab894', up: '#cef2dc' } },
  };
  const SHUT = K.spr(['.........uu.', '........uuun', '.......uuuun', '......uuvuun', '.....uuvuuun', '....uuvuuuun', '...uuvuuuun.', '..hhvuuuuun.', '.hhhhvuuun..', 'hhhohhhuun..', 'hhhhhhhuu...', '.hhhhhhh....', '..hhhh......']);
  const EYE = hx('#140c12'), PUPA_RID = hx('#f4f0d0'), PUPA_GOLD = hx('#e8c040'), PUPA_DARK = hx('#2a2026'), PUPA_SH1 = hx('#8a8466'), PUPA_SH2 = hx('#b0a882'), SILK_C = hx('#f4f0e0');
  const BF_B1 = hx('#2a2226'), BF_B2 = hx('#3a3034'), BF_F = hx('#4a3a3a'), BERRY_C = hx('#e84452'), BERRY_L = hx('#ff9ca4');

  add({
    name: 'Caterpillar', countTraits: ["Light","Leaf","Rare Find"], seed: 0, sizes: [50], fps: 12,
    interactive: 'Tap the leaf to crunch a fresh bite with flying crumbs, or tap the caterpillar to make it rear up! Hold and drag to dangle a berry treat that lures the caterpillar forward.',
    recipe: 'Along the edge of a garden, oak, maple or variegated leaf, a plump segmented caterpillar munches scallops as it inches forward, curls into a chrysalis and emerges as a matching butterfly. Five species, varied skies and three rare Legendary worlds: Circuit Crawler, Voltaic Copper and Quasar Halo. Tap to crunch or startle; drag to dangle a berry lure.',
    make(R, U, g) {
      const { n, d } = g;
      const leg = legOf(g, 'Caterpillar', ['Circuit Crawler', 'Voltaic Copper', 'Quasar Halo']);
      T(g, 'Edition', leg ? 'Legendary · ' + leg.name : 'Standard');

      // Standard rolls (always drawn identically from R)
      const seed = R.int(1, 9999);
      const lightK = wpickH(R, g, 'Morning', [['Dusk', 16], ['Late', 20], ['Morning', 26], ['Noon', 20], ['Overcast Dew', 18]]);
      const catK = wpickH(R, g, 'Lime', [['Swallowtail', 22], ['Monarch', 22], ['Lime', 24], ['Russet', 18], ['Luna', 14]]);
      const leafK = wpickH(R, g, 'Garden Leaf', [['Autumn Oak', 22], ['Red Maple', 20], ['Garden Leaf', 26], ['Variegated', 18], ['Clover', 14]]);
      const flowerK = wpickH(R, g, 'Roses', [['Sunflowers', 20], ['Lavender', 20], ['Roses', 22], ['Daisies', 20], ['Berries', 18]]);
      const ls = g.home ? -1 : R.sign();
      const E0 = g.home ? 29 : R.int(26, 32), arch = g.home ? 3 : R.range(-3, 4), tilt = g.home ? 0 : R.range(-3, 3);
      const edgeY = x => E0 + arch * Math.pow((x - n / 2) / (n / 2), 2) + tilt * (x - n / 2) / (n / 2);
      const offR = R();
      const skyH = R.int(8, 14);
      const tipX = g.home ? n + 2 : R.range(n - 2, n + 8), wide = R.range(26, 32);
      const span = x => Math.max(0, wide * Math.pow(Math.max(0, Math.sin(Math.PI / 2 * cl((tipX - x) / (tipX + 12), 0, 1))), 0.75));
      const botY = x => edgeY(x) + span(x), midY = x => edgeY(x) + span(x) * 0.5;
      const olds = [{ x: g.home ? 3 : R.range(0, 8), r: R.range(2.6, 3.6) }, { x: g.home ? 47 : R.range(43, 50), r: R.range(2.6, 3.4) }];

      // Lifecycle schedule
      const L = 26, r0 = 5, Pd = 1.1, DL = 2.7, HW = 9;
      const sched = [], bites = [];
      let tt = 0, X0 = 4 - L;
      const crawl = k => { sched.push({ k: 'c', t0: tt, t1: tt + k * Pd, x0: X0 }); tt += k * Pd; X0 += k * DL; };
      const eat = du => { sched.push({ k: 'e', t0: tt, t1: tt + du, x0: X0 }); bites.push({ x: X0 + L + 3, t0: tt + 0.3, t1: tt + du - 0.2, r: 4 }); tt += du; };
      crawl(6); eat(3.4); crawl(3); eat(3.4); crawl(3); eat(3.4); crawl(1);
      const tPup = tt, xP = X0, CYC = tPup + 22, off = g.home ? 17.5 : 10.5 + offR * (tPup - 14), cxP = xP + 3, ARR = 4.6;

      const Lp = K.layer(n);
      const bg = new Uint32Array(n * n), leafFace = new Uint32Array(n * n), g0 = { n, d: bg }, B = blur(g0);
      const xs = new Float32Array(64), ys = new Float32Array(64), rs = new Float32Array(64);
      const segL = 3.1;

      // Build scene theme: Standard OR one of the 3 transformative Legendaries!
      let C, CT, body, headC, leaf, pupa, ink, chewC, oldC, wingUp, wingU, wingN, wingH, wingO, wingV;
      let legMode = leg ? leg.id : -1;
      let legMeta = {};
      let rf = { tier: 0, label: 'None', R: null };
      let leafDetK = 'Plain Leaf', skyVisK = 'Open Air';

      if (legMode === 0) {
        // ---------------- LEGENDARY 0: CIRCUIT CRAWLER (Tron-like) ----------------
        const LR = leg.R;
        const busK = wpick(LR, [['Cyan Matrix', 34], ['Solar Bus', 33], ['Synth Violet', 33]]);
        const boardK = wpick(LR, [['Mainframe Die', 34], ['Trace Highway', 33], ['Memory Grid', 33]]);
        const sigK = wpick(LR, [['Packet Storm', 34], ['Clock Pulse', 33], ['Data Stream', 33]]);
        T(g, 'Bus', busK); T(g, 'Board', boardK); T(g, 'Signal', sigK);
        const SIL = ramp('#070b14 #0d1424 #141f34 #1e2d48');
        const BUS = {
          'Cyan Matrix': { pri: ramp('#08283e #0e5c82 #1aa4cc #4ee8fc #cefaff'), acc: ramp('#7a1258 #e838aa #ffc4ec'), core: hx('#e8ffff') },
          'Solar Bus': { pri: ramp('#321406 #72320c #be6214 #f8a228 #ffea94'), acc: ramp('#0c5474 #2cd4f8 #d4feff'), core: hx('#fff8d8') },
          'Synth Violet': { pri: ramp('#240a36 #58167c #9a2cc8 #dc64fc #f6ccff'), acc: ramp('#0c5878 #34e0fc #dcfeff'), core: hx('#f8ecff') },
        }[busK];
        ink = SIL[0];
        C = { key: BUS.core, amb: SIL[0], bok: BUS.acc[2], bed: SIL };
        body = [SIL[1], BUS.pri[0], BUS.pri[1], BUS.pri[3], BUS.pri[4]];
        headC = [SIL[1], BUS.pri[1], BUS.pri[3]];
        leaf = [SIL[0], SIL[1], SIL[2], BUS.pri[1], BUS.pri[3], BUS.pri[4]];
        pupa = [SIL[1], BUS.pri[1], BUS.pri[3], BUS.pri[4]];
        chewC = BUS.acc[1]; oldC = BUS.pri[2];
        wingUp = BUS.pri[3]; wingU = SIL[2]; wingN = BUS.pri[4]; wingH = BUS.pri[1]; wingO = BUS.acc[1]; wingV = BUS.pri[3];
        CT = { s: BUS.acc[1], dot: BUS.core };

        // Precompute matte dark-silicon wafer sky with crisp PCB circuit buses & vias
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          bg[y * n + x] = (x % 6 === 0 || y % 6 === 0) ? SIL[1] : SIL[0];
        }
        const traces = [], vias = [];
        if (boardK === 'Mainframe Die') {
          const dcx = LR.int(20, 30), dcy = 10;
          for (let y = dcy - 4; y <= dcy + 4; y++) for (let x = dcx - 5; x <= dcx + 5; x++) {
            const border = x === dcx - 5 || x === dcx + 5 || y === dcy - 4 || y === dcy + 4;
            bg[y * n + x] = border ? BUS.pri[2] : (Math.abs(x - dcx) <= 2 && Math.abs(y - dcy) <= 1) ? BUS.acc[0] : SIL[2];
          }
          // Radiating PCB bus lines from CPU die
          for (let k = -1; k <= 1; k++) {
            const y0 = dcy + k * 3;
            X.line(g0, 0, y0, dcx - 6, y0, BUS.pri[1]);
            X.line(g0, dcx + 6, y0, n - 1, y0, BUS.pri[1]);
            traces.push({ x0: 0, y0, x1: dcx - 6, y1: y0 }, { x0: dcx + 6, y0, x1: n - 1, y1: y0 });
          }
          vias.push([dcx - 6, dcy - 3], [dcx + 6, dcy + 3], [6, dcy], [43, dcy]);
        } else if (boardK === 'Trace Highway') {
          for (let k = 0; k < 5; k++) {
            const y0 = 3 + k * 5, xTurn = 12 + k * 6;
            X.line(g0, 0, y0, xTurn, y0, BUS.pri[1]);
            X.line(g0, xTurn, y0, xTurn + 8, y0 + 8, BUS.pri[2]);
            X.line(g0, xTurn + 8, y0 + 8, n - 1, y0 + 8, BUS.pri[1]);
            traces.push({ x0: 0, y0, x1: xTurn, y1: y0 }, { x0: xTurn + 8, y0: y0 + 8, x1: n - 1, y1: y0 + 8 });
            vias.push([xTurn, y0], [xTurn + 8, y0 + 8]);
          }
        } else {
          // Memory Grid: crisp IC silicon chips with glowing status LEDs
          for (let bx = 4; bx < n - 8; bx += 14) {
            for (let y = 4; y < 14; y++) for (let x = bx; x < bx + 10; x++) {
              const bd = x === bx || x === bx + 9 || y === 4 || y === 13;
              bg[y * n + x] = bd ? BUS.pri[2] : SIL[2];
            }
            bg[6 * n + bx + 2] = BUS.acc[1]; bg[6 * n + bx + 7] = BUS.pri[3];
            X.line(g0, bx + 5, 14, bx + 5, 24, BUS.pri[1]);
            traces.push({ x0: bx, y0: 18, x1: n - 1, y1: 18 });
            vias.push([bx + 5, 18]);
          }
        }
        for (const [vx, vy] of vias) {
          if (vx >= 1 && vx < n - 1 && vy >= 1 && vy < n - 1) {
            bg[vy * n + vx] = BUS.core;
            bg[vy * n + vx - 1] = BUS.pri[2]; bg[vy * n + vx + 1] = BUS.pri[2];
          }
        }
        // Precompute dark matte silicon PCB deck (leafFace) with 45-degree glowing traces & vias
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          const de = y + 0.5 - edgeY(x + 0.5), dm = y + 0.5 - midY(x + 0.5), db = botY(x + 0.5) - y - 0.5;
          if (de < 0) continue;
          if (db < 0) { leafFace[y * n + x] = SIL[0]; continue; }
          let c = dm < 0 ? SIL[2] : SIL[1];
          const diag = Math.abs((((x + Math.round(Math.abs(dm))) % 8) + 8) % 8 - 4) < 0.5;
          if (de < 1.2) c = BUS.pri[3];
          else if (Math.abs(dm) < 0.9) c = BUS.pri[3];
          else if (Math.abs(dm - 4) < 0.6 || Math.abs(dm + 4) < 0.6) c = BUS.pri[1];
          else if (diag && de > 2.2) c = BUS.pri[2];
          if (Math.abs(dm) < 1.2 && (x % 9 === 4)) c = BUS.acc[1];
          leafFace[y * n + x] = c;
        }
        const packets = [];
        const pN = sigK === 'Packet Storm' ? 12 : 8;
        for (let k = 0; k < pN; k++) {
          packets.push({ row: k < pN / 2 ? 0 : 1, idx: k, sp: LR.range(0.35, 0.85), ph: LR.range(0, 1), acc: (k % 3 === 0) });
        }
        legMeta = { pri: BUS.pri, acc: BUS.acc, core: BUS.core, eye: BUS.acc[2], traces, vias, packets, sigK };
      } else if (legMode === 1) {
        // ---------------- LEGENDARY 1: VOLTAIC COPPER (Metal) ----------------
        const LR = leg.R;
        const alloyK = wpick(LR, [['Forge Copper', 34], ['Rose Bronze', 33], ['Oxidized Patina', 33]]);
        const coilK = wpick(LR, [['Twin Electrodes', 34], ['Arc Reactor', 33], ['Busbar Vault', 33]]);
        const arcK = wpick(LR, [['Live Lightning', 34], ['Plasma Halo', 33], ['Spark Shower', 33]]);
        T(g, 'Alloy', alloyK); T(g, 'Coil', coilK); T(g, 'Arc', arcK);
        const AL = {
          'Forge Copper': { cop: ramp('#2e100a #642614 #a84820 #e27e3c #ffc27c'), arc: ramp('#0c6e98 #2ce0ff #e4feff'), pat: hx('#4a2016') },
          'Rose Bronze': { cop: ramp('#2c1016 #622228 #a44240 #de7a64 #ffc2a4'), arc: ramp('#1260a4 #44ccff #e6faff'), pat: hx('#481c28') },
          'Oxidized Patina': { cop: ramp('#28160c #582e18 #965024 #d4863e #facc86'), arc: ramp('#1080a4 #4cf0ff #e8ffff'), pat: hx('#1b5e58') },
        }[alloyK];
        const VAULT = ramp('#0b0a18 #141226 #201c36 #302848');
        ink = VAULT[0];
        C = { key: AL.arc[2], amb: VAULT[0], bok: AL.arc[1], bed: VAULT };
        body = AL.cop; headC = [AL.cop[0], AL.cop[2], AL.cop[4]];
        leaf = [AL.cop[0], AL.cop[1], AL.cop[2], AL.cop[3], AL.cop[4], AL.arc[1]];
        pupa = [AL.cop[1], AL.cop[2], AL.cop[3], AL.cop[4]];
        chewC = AL.arc[2]; oldC = AL.pat;
        wingUp = AL.cop[3]; wingU = AL.cop[2]; wingN = AL.arc[1]; wingH = AL.cop[1]; wingO = AL.arc[2]; wingV = AL.cop[4];
        CT = { s: AL.arc[1], dot: AL.arc[2] };

        // Precompute dark forge-metal vault + hammered copper coils/electrodes
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          const panel = (x % 16 === 0 || y % 12 === 0);
          bg[y * n + x] = panel ? VAULT[0] : (y < 14 ? VAULT[1] : VAULT[2]);
        }
        const coilPts = [];
        if (coilK === 'Twin Electrodes') {
          for (const side of [0, 1]) {
            const ex = side === 0 ? 7 : 42;
            for (let y = 3; y < 18; y++) for (let dx = -3; dx <= 3; dx++) {
              const rib = (y % 3 === 0);
              bg[y * n + ex + dx] = rib ? AL.cop[4] : dx < 0 ? AL.cop[3] : dx > 1 ? AL.cop[1] : AL.cop[2];
            }
            K.ell(g0, ex, 18, 2.5, 2.0, (x, y, nx, ny) => (nx * nx + ny * ny < 0.35 ? AL.arc[2] : AL.arc[1]));
            addGlow(g0, ex, 18, 7, AL.arc[1], 0.34);
            coilPts.push([ex, 18]);
          }
        } else if (coilK === 'Arc Reactor') {
          const rcx = 24.5, rcy = 13;
          addGlow(g0, rcx, rcy, 14, AL.arc[1], 0.32);
          for (let y = 1; y < 27; y++) for (let x = 10; x < 40; x++) {
            const r = Math.hypot(x - rcx, y - rcy);
            if (r > 9.2 && r < 12.6) {
              const topL = (x - rcx) + (y - rcy) < 0;
              bg[y * n + x] = Math.abs(r - 10.9) < 0.7 ? AL.cop[4] : topL ? AL.cop[3] : AL.cop[1];
            } else if (r > 7.6 && r <= 9.2) {
              bg[y * n + x] = AL.arc[1];
            }
          }
          coilPts.push([15, 13], [34, 13]);
        } else {
          // Busbar Vault: heavy hammered horizontal copper busbars + cyan plasma insulators
          for (const by of [6, 15]) {
            for (let x = 0; x < n; x++) {
              bg[(by - 1) * n + x] = AL.cop[4];
              bg[by * n + x] = AL.cop[3];
              bg[(by + 1) * n + x] = AL.cop[1];
            }
            for (const ix of [11, 25, 39]) {
              for (let dy = -2; dy <= 2; dy++) bg[(by + dy) * n + ix] = Math.abs(dy) < 2 ? AL.arc[2] : AL.arc[1];
            }
          }
          coilPts.push([11, 15], [39, 15]);
        }

        // Precompute Hammered Metallic Copper Plate (leafFace) with organic hand-hammered dimple facets!
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          const de = y + 0.5 - edgeY(x + 0.5), dm = y + 0.5 - midY(x + 0.5), db = botY(x + 0.5) - y - 0.5;
          if (de < 0) continue;
          if (db < 0) { leafFace[y * n + x] = VAULT[0]; continue; }
          // Organic jittered hand-hammered copper dimples (not a regular brick grid!)
          const cx0 = Math.floor(x / 5), cy0 = Math.floor(y / 5);
          const jx = (hash(cx0, cy0, 91) - 0.5) * 2.2, jy = (hash(cx0, cy0, 92) - 0.5) * 2.2;
          const dx = (x % 5) - 2.0 + jx, dy = (y % 5) - 2.0 + jy;
          const dimple = dx * 0.42 + dy * 0.52;
          let c = dm < 0
            ? (dimple < -0.65 ? AL.cop[4] : dimple > 0.72 ? AL.cop[2] : AL.cop[3])
            : (dimple < -0.65 ? AL.cop[3] : dimple > 0.72 ? (alloyK === 'Oxidized Patina' ? AL.pat : AL.cop[1]) : AL.cop[2]);
          if (de < 1.3) c = AL.cop[4];
          else if (Math.abs(dm) < 0.85) c = (x % 7 === 0) ? AL.cop[4] : AL.cop[1];
          else if (db < 1.2) c = AL.arc[0];
          leafFace[y * n + x] = c;
        }
        legMeta = { cop: AL.cop, arc: AL.arc, eye: AL.arc[2], coilPts, arcK };
      } else if (legMode === 2) {
        // ---------------- LEGENDARY 2: QUASAR HALO (Astral/Space) ----------------
        const LR = leg.R;
        const quasarK = wpick(LR, [['Violet & Gold', 34], ['Amethyst Nova', 33], ['Solar Eclipse', 33]]);
        const jetK = wpick(LR, [['Polar Beams', 34], ['Lensed Arcs', 33], ['Nebula Crown', 33]]);
        const orbK = wpick(LR, [['Comet Ring', 34], ['Pulsar Flare', 33], ['Starfield Deep', 33]]);
        T(g, 'Quasar', quasarK); T(g, 'Jets', jetK); T(g, 'Orbit', orbK);
        const QS = {
          'Violet & Gold': { vio: ramp('#180a36 #441678 #822ec8 #c264f8 #f0ccff'), gold: ramp('#4c2408 #9a5210 #e29622 #ffd458 #fff6c8'), voidR: ramp('#050514 #0b0924 #16103a #261a56') },
          'Amethyst Nova': { vio: ramp('#220a30 #5a1668 #9e2ea0 #df68d4 #fbd2f6'), gold: ramp('#4a280e #965a18 #dea032 #fce074 #fff8d4'), voidR: ramp('#070514 #120926 #20123e #321d58') },
          'Solar Eclipse': { vio: ramp('#160e40 #38228a #6e48dc #b090ff #ece2ff'), gold: ramp('#3c1408 #86300e #d4661a #fca838 #ffea9c'), voidR: ramp('#050616 #0c0d2a #161842 #24245e') },
        }[quasarK];
        ink = QS.voidR[0];
        C = { key: QS.gold[4], amb: QS.voidR[0], bok: QS.gold[3], bed: QS.voidR };
        body = [QS.vio[0], QS.vio[1], QS.vio[2], QS.vio[3], QS.gold[3]];
        headC = [QS.vio[0], QS.vio[2], QS.gold[3]];
        leaf = [QS.voidR[1], QS.vio[0], QS.vio[1], QS.vio[2], QS.gold[2], QS.gold[4]];
        pupa = [QS.vio[1], QS.vio[2], QS.gold[2], QS.gold[4]];
        chewC = QS.gold[4]; oldC = QS.vio[3];
        wingUp = QS.gold[3]; wingU = QS.vio[3]; wingN = QS.voidR[0]; wingH = QS.vio[2]; wingO = QS.gold[4]; wingV = QS.gold[2];
        CT = { s: QS.gold[3], dot: QS.gold[4] };

        const qcx = LR.range(20, 30), qcy = 12.5, tiltQ = (qcx < 25 ? 0.2 : -0.2);
        const cq = Math.cos(tiltQ), sq = Math.sin(tiltQ);
        // Precompute deep cosmos + dramatic gravity-bent Quasar Accretion Halo!
        for (let y = 0; y < n; y++) {
          const b = y < 14 ? 0 : y < 26 ? 1 : 2;
          for (let x = 0; x < n; x++) bg[y * n + x] = QS.voidR[b];
        }
        // Distant starfield
        const starCount = orbK === 'Starfield Deep' ? 54 : 32;
        for (let k = 0; k < starCount; k++) {
          const sx = LR.int(1, n - 2), sy = LR.int(1, n - 12);
          bg[sy * n + sx] = addL(bg[sy * n + sx], k % 3 === 0 ? QS.gold[4] : QS.vio[4], 0.3 + LR() * 0.55);
        }
        // Jets / Nebula Crown / Lensed Arcs behind quasar
        if (jetK === 'Polar Beams') {
          for (let s = -20; s <= 20; s++) {
            const jx = qcx - sq * s, jy = qcy + cq * s;
            if (Math.abs(s) < 4) continue;
            const w = 1.1 + Math.abs(s) * 0.08, str = (1 - Math.abs(s) / 22) * 0.6;
            for (let dw = -2; dw <= 2; dw++) {
              const px = Math.round(jx + cq * dw), py = Math.round(jy + sq * dw);
              if (px >= 0 && px < n && py >= 0 && py < n && Math.abs(dw) <= w) {
                bg[py * n + px] = addL(bg[py * n + px], Math.abs(dw) < 0.8 ? QS.gold[4] : QS.vio[3], str);
              }
            }
          }
        } else if (jetK === 'Nebula Crown') {
          for (let y = 0; y < 30; y++) for (let x = 0; x < n; x++) {
            const dN = Math.abs((y - qcy) - Math.sin(x * 0.16) * 4.5);
            if (dN < 9) bg[y * n + x] = addL(bg[y * n + x], QS.vio[2], (1 - dN / 9) * 0.34);
          }
        }
        // Gravity-bent Einstein Halo + Wide Equatorial Violet & Gold Accretion Disk
        for (let y = 0; y < 30; y++) for (let x = 0; x < n; x++) {
          const dx = x + 0.5 - qcx, dy = y + 0.5 - qcy;
          const r = Math.hypot(dx, dy);
          const rx0 = dx * cq + dy * sq, ry0 = -dx * sq + dy * cq;
          // Gravity-bent upper & lower photon ring around event horizon
          const haloDist = Math.abs(r - 6.8);
          if (haloDist < 2.6 && r > 3.6) {
            const k = 1 - haloDist / 2.6;
            bg[y * n + x] = addL(bg[y * n + x], haloDist < 0.9 ? QS.gold[3] : QS.vio[3], k * 0.65);
          }
          if (jetK === 'Lensed Arcs' && Math.abs(r - 12.2) < 1.3 && Math.abs(ry0) > 3.2) {
            bg[y * n + x] = addL(bg[y * n + x], QS.vio[3], 0.45);
          }
          // Tilted relativistic accretion disk (violet outer wings -> molten gold inner plasma)
          const diskQ = (rx0 / 21) ** 2 + (ry0 / 3.4) ** 2;
          if (diskQ < 1 && (r > 3.8 || ry0 > 0.5)) {
            const inner = 1 - Math.min(1, Math.abs(rx0) / 18);
            const col = inner > 0.58 ? QS.gold[4] : inner > 0.3 ? QS.gold[2] : QS.vio[3];
            bg[y * n + x] = addL(bg[y * n + x], col, (1 - diskQ) * 0.85);
          }
        }
        // Pitch-deep Event Horizon Core (tinted cosmic indigo, zero #000000!) + blazing 1px Photon Ring
        K.ell(g0, qcx, qcy, 3.9, 3.9, (x, y, nx, ny) => {
          const q = nx * nx + ny * ny;
          return q > 0.66 ? QS.gold[4] : QS.voidR[0];
        });

        // Precompute Cosmic Nebula Bridge / Stardust Arc (leafFace)
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          const de = y + 0.5 - edgeY(x + 0.5), dm = y + 0.5 - midY(x + 0.5), db = botY(x + 0.5) - y - 0.5;
          if (de < 0) continue;
          if (db < 0) { leafFace[y * n + x] = QS.voidR[0]; continue; }
          const neb = Math.sin(x * 0.2 + y * 0.15) * 0.5 + 0.5;
          let c = dm < 0 ? (neb > 0.55 ? QS.vio[2] : QS.vio[1]) : QS.vio[0];
          if (de < 1.3) c = QS.gold[4];
          else if (Math.abs(dm) < 0.85) c = QS.gold[3];
          else if (Math.abs((((x + dm * 1.1) % 9) + 9) % 9 - 4.5) < 0.48) c = QS.gold[2];
          else if (hash(x, y, 107) < 0.05) c = QS.gold[4];
          leafFace[y * n + x] = c;
        }
        const motes = [];
        for (let k = 0; k < 10; k++) motes.push({ ph: k * TAU / 10, rad: LR.range(8, 20), sp: LR.range(0.7, 1.4), gold: (k & 1) === 0 });
        legMeta = { vio: QS.vio, gold: QS.gold, eye: QS.gold[4], qcx, qcy, cq, sq, motes, orbK };
      } else {
        // ---------------- STANDARD CATERPILLAR ----------------
        C = CAT_LIGHT[lightK]; CT = CATS[catK];
        const LF = LEAVES[leafK];
        body = under(CT.c, C); headC = under(CT.head, C); leaf = under(LF.r, C); pupa = under(CT.pupa, C);
        chewC = LF.chew; oldC = LF.old;
        ink = mix(hx('#10200e'), C.amb, 0.25);
        wingUp = hx(CT.wing.up); wingU = hx(CT.wing.u); wingN = hx(CT.wing.n); wingH = hx(CT.wing.h); wingO = hx(CT.wing.o); wingV = hx(CT.wing.v);
        rf = rareOf(g, 'Caterpillar', 'Golden Dew', 'Tiny Snail');
        const E = extraOf(g, 'Caterpillar');
        leafDetK = g.home ? 'Plain Leaf' : wpick(E, [['Plain Leaf', 24], ['Dew Beads', 22], ['Tiny Ladybug', 20], ['Red Berry', 18], ['Blossom Bud', 16]]);
        skyVisK = g.home ? 'Open Air' : wpick(E, [['Open Air', 24], ['Sunbeams', 22], ['Fireflies', 20], ['Dandelion Seeds', 18], ['Bluebird', 16]]);
        T(g, 'Rare Find', rf.label);
        T(g, 'Light', lightK); T(g, 'Species', catK); T(g, 'Leaf', leafK); T(g, 'Garden', flowerK);
        T(g, 'Leaf Detail', leafDetK); T(g, 'Sky', skyVisK);

        K.bands(g0, 0, skyH + 4, C.sky);
        for (let y = skyH + 4; y < n; y++) for (let x = 0; x < n; x++) bg[y * n + x] = C.bed[1];
        K.glow(g0, ls < 0 ? 2 : n - 2, 0, 22, C.key, 4, 0.4);
        for (let tier = 0; tier < 3; tier++) for (let x = -5 + R.range(0, 3); x < n + 5; x += R.range(5, 9)) {
          const r = R.range(5, 8), cy = skyH + tier * 7 + R.range(-2, 2), k = 3 - tier;
          B.soft(x, cy, r, mix(C.bed[cl(k, 0, 4)], C.sky[2], 0.32 - tier * 0.1));
          B.soft(x - ls * 1.5, cy - 1.5, r * 0.55, mix(C.bed[cl(k + 1, 0, 4)], C.sky[1], 0.25 - tier * 0.08));
        }
        const FC = {
          Roses: ['#c45e80', '#ec92aa'],
          Daisies: ['#c6cac2', '#e8e8dc'],
          Lavender: ['#7a6aac', '#a696d0'],
          Sunflowers: ['#d49820', '#fae052'],
          Berries: ['#9e2438', '#e44e5e'],
        }[flowerK].map(hx);
        for (let k = 0, m = R.int(5, 8); k < m; k++) {
          const x = R.range(0, n), y = R.range(skyH - 2, E0 - 4), r = flowerK === 'Lavender' ? 1.4 : R.range(1.8, 3);
          if (flowerK === 'Lavender') for (let q = 0; q < 4; q++) B.soft(x + q * 0.3, y + q * 1.6, r, mix(FC[q & 1], C.sky[2], 0.3));
          else { B.soft(x, y, r, mix(FC[0], C.sky[2], 0.3)); B.soft(x - ls * 0.6, y - 0.6, r * 0.55, mix(mix(FC[1], C.key, 0.15), C.sky[2], 0.3)); }
        }
        for (let k = 0; k < 7; k++) B.bokeh(R.range(0, n), R.range(skyH - 4, E0 - 8), R.range(1.8, 3), C.bok, 0.1 + 0.1 * R());
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const k = cl((y - (edgeY(x) - 9)) / 8, 0, 1); if (k > 0) bg[y * n + x] = mix(bg[y * n + x], mix(C.bed[0], C.amb, 0.25), 0.75 * k); }
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          const de = y + 0.5 - edgeY(x + 0.5), dm = y + 0.5 - midY(x + 0.5), db = botY(x + 0.5) - y - 0.5;
          if (de < 0) continue;
          if (db < 0) { leafFace[y * n + x] = db > -1 ? mix(leaf[0], C.amb, 0.3) : mix(C.bed[0], C.amb, 0.3); continue; }
          let c = dm < 0 ? (de < 2.5 ? leaf[4] : leaf[3]) : leaf[2];
          if (leafK === 'Variegated' && de < 4) c = leaf[5];
          if (db < 1) c = leaf[1];
          if (dm > 0 && dm < 3) c = leaf[1];
          if (dm < 0 && de > 2 && Math.abs((((x + dm * 1.2) % 8) + 8) % 8 - 4) < 0.5) c = mix(c, leaf[5], 0.4);
          if (dm >= 3 && db > 1 && Math.abs((((x - dm * 1.2) % 8) + 8) % 8 - 4) < 0.5) c = mix(c, leaf[3], 0.5);
          if (Math.abs(dm) < 0.9) c = mix(leaf[5], C.key, 0.35);
          else if (dm > 0.9 && dm < 1.9) c = leaf[0];
          leafFace[y * n + x] = c;
        }
      }

      const bfOutline = mix(wingN, ink, 0.5);
      const mapUp = { u: mix(wingUp, C.key, 0.12), n: mix(wingN, C.key, 0.12), v: mix(wingN, C.key, 0.12), h: mix(wingUp, C.key, 0.12), o: mix(wingO, C.key, 0.12) };
      const mapDn = { u: mix(wingU, C.key, 0.12), n: mix(wingN, C.key, 0.12), v: mix(wingV, C.key, 0.12), h: mix(wingH, C.key, 0.12), o: mix(wingO, C.key, 0.12) };
      const duskFlies = [];
      for (let k = 0; k < 8; k++) duskFlies.push({ x: hash(k, 1, seed + 20) * n, y: hash(k, 2, seed + 20) * (E0 - 4), ph: hash(k, 3, seed + 20) * TAU });

      let rear = -99, lureBoost = 0, tapChomp = -99;
      const crumbs = [], extraBites = [];
      const oldArr = new Float32Array(n), edgeArr = new Float32Array(n);
      for (let x = 0; x < n; x++) {
        edgeArr[x] = edgeY(x + 0.5);
        let old = 0;
        for (const b of olds) { const q = b.r * b.r - (x + 0.5 - b.x) ** 2; if (q > 0) old = Math.max(old, Math.sqrt(q) * 1.2); }
        oldArr[x] = old;
      }
      const oldEdgeCol = mix(leaf[3], oldC, 0.55), chewEdgeCol = mix(leaf[5], chewC, 0.45), keyEdgeCol = mix(leaf[5], C.key, 0.4);
      const ctKey10 = mix(CT.s, C.key, 0.1), ctKey15 = mix(CT.s, C.key, 0.15), ctAmb35 = mix(CT.s, C.amb, 0.35);
      const invSegL = 1 / segL;
      const bodyBox = [0, 0, n - 1, n - 1];
      const biteR = new Float32Array(bites.length);
      const lpd = Lp.d;

      function drawBody(xOf, yOf, rOf, len, head, dissolve, tNow = 0) {
        const m = Math.ceil(len / 0.5), step = len / m, step2 = step * step;
        let bx0 = n, by0 = n, bx1 = -1, by1 = -1;
        for (let j = 0; j <= m; j++) {
          const s = j * step, xj = xOf(s), yj = yOf(s), rj = rOf(s);
          xs[j] = xj; ys[j] = yj; rs[j] = rj;
          if (xj - rj - 2 < bx0) bx0 = xj - rj - 2;
          if (xj + rj + 2 > bx1) bx1 = xj + rj + 2;
          if (yj - rj - 2 < by0) by0 = yj - rj - 2;
          if (yj + rj + 4 > by1) by1 = yj + rj + 4;
        }
        const gone = (x, y) => dissolve && X.dith8(x, y) < dissolve;
        const hasDis = !!dissolve;
        for (let j = 0; j <= m; j++) {
          const s = j * step, cx = xs[j], cy = ys[j], r = rs[j], ja = j > 0 ? j - 1 : 0, jb = j < m ? j + 1 : m;
          let tx = xs[jb] - xs[ja], ty = ys[jb] - ys[ja]; const tl = Math.sqrt(tx * tx + ty * ty) || 1; tx /= tl; ty /= tl;
          const isEnd0 = j === 0, isEndM = j === m;
          const lim2 = (isEnd0 || isEndM) ? r * r + step2 + 2 * r * step : r * r + step2;
          const limR = Math.sqrt(lim2);
          const yA = Math.max(0, Math.floor(cy - limR - 0.5)), yB = Math.min(n - 1, Math.ceil(cy + limR + 0.5));
          for (let y = yA; y <= yB; y++) {
            const dy = y + 0.5 - cy, dy2 = dy * dy;
            if (dy2 > lim2) continue;
            const hxLim = Math.sqrt(lim2 - dy2);
            const xA = Math.max(0, Math.ceil(cx - hxLim - 0.5)), xB = Math.min(n - 1, Math.floor(cx + hxLim - 0.5));
            const row = y * n, dyTy = dy * ty, dyTx = dy * tx;
            for (let x = xA; x <= xB; x++) {
              const dx = x + 0.5 - cx, a = dx * tx + dyTy;
              if ((!isEnd0 && a < -step) || (!isEndM && a > step)) continue;
              const v = dx * ty - dyTx, av = v < 0 ? -v : v;
              if (av > r) continue;
              const sc = s + a, fs = ((sc * invSegL) % 1 + 1) % 1, bead = Math.sin(Math.PI * fs);
              const rr = r * (0.74 + 0.26 * Math.sqrt(bead));
              if ((isEnd0 && a < 0) || (isEndM && a > 0) ? a * a + v * v > rr * rr : av > rr) continue;
              if (hasDis && X.dith8(x, y) < dissolve) continue;
              const vn = v / rr, side = (0.5 - fs) * -ls, l = vn + side * 0.12;
              const k = l > 0.5 ? 4 : l > -0.05 ? 3 : l > -0.55 ? 2 : 1;
              let c = body[k];
              if (fs * segL < 0.85) {
                c = legMode === 1 ? legMeta.cop[0] : legMode === 0 ? body[0] : (catK === 'Monarch' && legMode < 0 ? CT.s : body[k > 2 ? k - 2 : 0]);
              } else if (legMode < 0) {
                if (catK === 'Lime' || catK === 'Luna') {
                  if (vn > -0.62 && vn < -0.28 && fs > 0.4 && fs < 0.8) c = ctKey10;
                  if (catK === 'Luna' && vn > 0.35 && vn < 0.7 && fs > 0.5 && fs < 0.7) c = CT.dot;
                } else if (catK === 'Monarch') {
                  if (fs > 0.44 && fs < 0.64 && vn > -0.5 && vn < 0.6) c = CT.dot;
                } else if (catK === 'Swallowtail') {
                  if (fs > 0.42 && fs < 0.78 && vn > 0.15 && vn < 0.85) c = l > 0.6 ? ctKey15 : CT.s;
                  if (fs > 0.52 && fs < 0.68 && vn > 0.32 && vn < 0.62) c = CT.dot;
                } else {
                  const dg = fs + vn * 0.35;
                  if (dg > 0.5 && dg < 0.66 && vn < 0.55) c = l > 0 ? CT.s : ctAmb35;
                }
              } else if (legMode === 0) {
                const pulse = Math.abs((((sc * 0.08 - tNow * 1.4) % 1) + 1) % 1 - 0.5) < 0.13;
                if (vn > 0.66 || vn < -0.66) c = legMeta.pri[3];
                else if (vn < 0.22 && vn > -0.22) c = pulse ? legMeta.core : legMeta.acc[1];
                else c = body[1];
              } else if (legMode === 1) {
                if (vn < -0.58) c = (Math.sin(tNow * 12 + sc) > 0.25) ? legMeta.arc[2] : legMeta.arc[1];
                else if (vn > 0.55 && fs > 0.25 && fs < 0.82) c = legMeta.cop[4];
                else if (vn > 0.05) c = legMeta.cop[3];
                else c = legMeta.cop[2];
              } else {
                if (vn > 0.54) c = legMeta.gold[4];
                else if (fs > 0.44 && fs < 0.72 && vn < 0.34 && vn > -0.34) c = legMeta.gold[3];
              }
              lpd[row + x] = c;
            }
          }
        }
        const nseg = Math.floor(len / segL);
        for (let k = 0; k < nseg; k++) {
          const kind = k === 0 || (k >= 2 && k <= 4) ? 'pro' : k >= nseg - 3 ? 'true' : '';
          if (!kind) continue;
          const s = Math.min(len, (k + 0.62) * segL), j = Math.round(s / step), ja = Math.max(0, j - 1), jb = Math.min(m, j + 1);
          let tx = xs[jb] - xs[ja], ty = ys[jb] - ys[ja]; const tl = Math.hypot(tx, ty) || 1; tx /= tl; ty /= tl;
          const bx = xs[j] - ty * rs[j] * 0.82, by = ys[j] + tx * rs[j] * 0.82;
          for (let q = 0; q < 2; q++) {
            const y = Math.round(by) + q, x = Math.round(bx - 0.5);
            if (kind === 'pro') { for (const xx of [x, x + 1]) if (!gone(xx, y)) put(Lp, xx, y, q ? body[0] : body[1]); }
            else if (!gone(x, y)) put(Lp, x, y, q ? headC[0] : body[0]);
          }
        }
        if (head) {
          const { x: hx0, y: hy0 } = head, ex = Math.round(hx0 + 0.4), ey = Math.round(hy0 - 1);
          if (hx0 - 5 < bx0) bx0 = hx0 - 5;
          if (hx0 + 5 > bx1) bx1 = hx0 + 5;
          if (hy0 - 5 < by0) by0 = hy0 - 5;
          if (hy0 + 5 > by1) by1 = hy0 + 5;
          K.ell(Lp, hx0, hy0, 2.9, 3, (x, y, nx, ny) => {
            if (gone(x, y)) return 0;
            if (x === ex && y === ey) return legMode >= 0 ? legMeta.eye : EYE;
            if (x === ex && y === ey - 1) return legMode >= 0 ? WHITE : mix(headC[2], WHITE, 0.5);
            if (nx < -0.72) return headC[0];
            if (nx > 0.3 && ny > 0.4) return headC[0];
            return -ny * 0.8 - nx * ls * 0.4 > 0.3 ? headC[2] : headC[1];
          });
        }
        bodyBox[0] = bx0; bodyBox[1] = by0; bodyBox[2] = bx1; bodyBox[3] = by1;
      }

      return (t, dt, f) => {
        const hold = g.input.down && g.input.inside;
        const gx = hold ? g.input.x * n : 0, gy = hold ? g.input.y * n : 0;
        if (hold) lureBoost = Math.min(5, lureBoost + dt * 2.5);
        else lureBoost = Math.max(0, lureBoost - dt * 1.4);

        for (const tp of g.input.taps()) {
          const tx = tp.x * n, ty = tp.y * n;
          rear = t; tapChomp = t;
          // Crunch a playful bonus bite if tapped near the leaf edge, and always fling crumbs/petals!
          if (Math.abs(ty - edgeY(tx)) < 14 && extraBites.length < 4) extraBites.push({ x: tx, r: 3.1, t0: t });
          for (let k = 0; k < 8; k++) {
            const ang = -Math.PI * 0.9 + (k / 7) * Math.PI * 0.8;
            const spd = 9 + hash(k, f, 61) * 12;
            crumbs.push({ x: tx, y: ty, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 6, t0: t, col: k & 1 ? chewC : leaf[4] });
          }
        }

        const tc = t + off + lureBoost * 0.4, ci = Math.floor(tc / CYC), tau = tc - ci * CYC;
        d.set(bg);

        // Ambient Dusk fireflies / Overcast rain glints (Standard) OR Legendary animated sky effects!
        if (legMode < 0 && lightK === 'Dusk') {
          for (const fl of duskFlies) {
            const fx = Math.floor(((fl.x + Math.sin(t * 0.8 + fl.ph) * 5) % n + n) % n);
            const fy = Math.floor(cl(fl.y + Math.cos(t * 0.6 + fl.ph) * 3, 1, E0 - 3));
            const gl = Math.pow(Math.max(0, Math.sin(t * 2 + fl.ph)), 3);
            if (gl > 0.3) star(g, fx, fy, C.bok, gl * 0.6);
          }
        } else if (legMode === 0) {
          // Circuit Crawler: zipping luminous data packets on sky PCB traces & pulsing vias!
          const surge = t - tapChomp < 0.9 ? 0.55 : 0;
          for (let k = 0; k < legMeta.traces.length; k++) {
            const tr = legMeta.traces[k];
            const q = ((t * (0.45 + (k % 3) * 0.18) + k * 0.27) % 1);
            const px = Math.round(tr.x0 + (tr.x1 - tr.x0) * q), py = Math.round(tr.y0 + (tr.y1 - tr.y0) * q);
            if (px >= 1 && px < n - 1 && py >= 1 && py < n - 1) {
              d[py * n + px] = legMeta.core;
              d[py * n + px - 1] = (k & 1) ? legMeta.acc[1] : legMeta.pri[3];
            }
          }
          if (legMeta.sigK === 'Clock Pulse' || surge > 0) {
            for (const [vx, vy] of legMeta.vias) {
              const p = 0.4 + 0.6 * Math.sin(t * 4.5 + vx) + surge;
              if (p > 0.65) star(g, vx, vy, legMeta.pri[3], Math.min(0.85, p * 0.65));
            }
          }
        } else if (legMode === 1) {
          // Voltaic Copper: crackling electric-cyan plasma lightning arcs between coils & copper plate!
          const drawBolt = (x0, y0, x1, y1, seedB) => {
            let px = x0, py = y0;
            for (let s = 1; s <= 5; s++) {
              const q = s / 5;
              const nx = x0 + (x1 - x0) * q + (s < 5 ? (hash(s, f >> 1, seedB) - 0.5) * 6 : 0);
              const ny = y0 + (y1 - y0) * q + (s < 5 ? (hash(s, f >> 1, seedB + 9) - 0.5) * 5 : 0);
              X.line(g, px, py, nx, ny, legMeta.arc[1]);
              if ((s & 1) === 0) put(g, Math.round(nx), Math.round(ny), legMeta.arc[2]);
              px = nx; py = ny;
            }
          };
          const cp = legMeta.coilPts;
          if (cp.length >= 2) {
            drawBolt(cp[0][0], cp[0][1], cp[1][0], cp[1][1], 71);
            if (legMeta.arcK === 'Live Lightning' || t - tapChomp < 0.7 || hold) {
              const tx = hold ? gx : 25 + Math.sin(t * 2.1) * 11;
              const ty = hold ? gy : edgeY(tx) - 3;
              drawBolt(cp[tx < 25 ? 0 : 1][0], cp[tx < 25 ? 0 : 1][1], tx, ty, 83);
              addGlow(g, tx, ty, 8, legMeta.arc[1], 0.36);
            }
          }
        } else if (legMode === 2) {
          // Quasar Halo: pulsing golden photon-ring corona + crisp pitch-deep singularity core + orbiting stardust!
          const pGlow = 0.24 + 0.14 * Math.sin(t * 2.6) + (t - tapChomp < 0.9 ? 0.32 : 0);
          addGlow(g, legMeta.qcx, legMeta.qcy, legMeta.orbK === 'Pulsar Flare' ? 14 : 11, legMeta.gold[3], pGlow);
          // Re-stamp pitch-deep event horizon & razor 1px golden photon ring on top of corona glow!
          K.ell(g, legMeta.qcx, legMeta.qcy, 3.8, 3.8, (x, y, nx, ny) => {
            const q = nx * nx + ny * ny;
            return q > 0.68 ? legMeta.gold[4] : ink;
          });
          for (const mt of legMeta.motes) {
            const ang = t * mt.sp + mt.ph;
            const lx = Math.cos(ang) * mt.rad, ly = Math.sin(ang) * mt.rad * 0.22;
            const mx = Math.round(legMeta.qcx + lx * legMeta.cq - ly * legMeta.sq);
            const my = Math.round(legMeta.qcy + lx * legMeta.sq + ly * legMeta.cq);
            if (mx >= 0 && mx < n && my >= 0 && my < 32 && Math.hypot(mx - legMeta.qcx, my - legMeta.qcy) > 3.6) {
              d[my * n + mx] = mt.gold ? legMeta.gold[4] : legMeta.vio[4];
            }
          }
          if (t - tapChomp < 1.0) {
            const rad = (t - tapChomp) * 28;
            for (let a = 0; a < 20; a++) {
              const ang = a * TAU / 20, rx = Math.round(legMeta.qcx + Math.cos(ang) * rad), ry = Math.round(legMeta.qcy + Math.sin(ang) * rad);
              if (rx >= 0 && rx < n && ry >= 0 && ry < n) d[ry * n + rx] = addL(d[ry * n + rx], legMeta.gold[4], (1 - (t - tapChomp)) * 0.65);
            }
          }
        }

        // --- leaf face with dynamic scalloped bites + extra tap bites
        const heal = tau > CYC - ARR ? lin(tau, CYC - ARR, CYC - 0.4) : 0, healFac = 1 - ease(heal);
        for (let i = extraBites.length - 1; i >= 0; i--) if (t - extraBites[i].t0 > 7) extraBites.splice(i, 1);
        for (let bi = 0; bi < bites.length; bi++) {
          const b = bites[bi];
          biteR[bi] = tau < b.t0 ? 0 : b.r * Math.sqrt(lin(tau, b.t0, b.t1)) * healFac;
        }
        const nExtra = extraBites.length;
        for (let x = 0; x < n; x++) {
          let bite = 0;
          const xh = x + 0.5;
          for (let bi = 0; bi < bites.length; bi++) {
            const r = biteR[bi]; if (r <= 0) continue;
            const dx = xh - bites[bi].x, q = r * r - dx * dx;
            if (q > 0) { const v = Math.sqrt(q) * 1.25; if (v > bite) bite = v; }
          }
          for (let bi = 0; bi < nExtra; bi++) {
            const b = extraBites[bi], fadeB = 1 - lin(t - b.t0, 5.2, 7.0);
            const r = b.r * fadeB, dx = xh - b.x, q = r * r - dx * dx;
            if (q > 0) { const v = Math.sqrt(q) * 1.2; if (v > bite) bite = v; }
          }
          const old = oldArr[x], top = edgeArr[x];
          if (old > bite) {
            for (let y = Math.max(0, Math.floor(top)); y < n; y++) {
              const i = y * n + x, de = y + 0.5 - top;
              if (de < old) continue;
              d[i] = de < old + 1 ? oldEdgeCol : leafFace[i];
            }
            continue;
          }
          for (let y = Math.max(0, Math.floor(top)); y < n; y++) {
            const i = y * n + x, de = y + 0.5 - top;
            if (de < 0 || de < bite) continue;
            if (legMode >= 0 && bite > 0 && de < bite + 1.3) {
              d[i] = chewC;
            } else {
              d[i] = de < 1 || (bite > 0 && de < bite + 1) ? (bite > 0 && de > 0.9 ? chewEdgeCol : keyEdgeCol) : leafFace[i];
            }
          }
        }
        // Post-leaf dynamic deck animations (PCB board zipping packets / hammered copper plasma rim glow)
        if (legMode === 0) {
          for (const pk of legMeta.packets) {
            const px = Math.floor((((t * pk.sp + pk.ph) % 1) * n));
            const py = Math.round(midY(px) + (pk.row === 0 ? 0 : 4));
            if (px >= 1 && px < n - 1 && py >= 0 && py < n) {
              d[py * n + px] = legMeta.core;
              d[py * n + px - 1] = pk.acc ? legMeta.acc[1] : legMeta.pri[3];
            }
          }
        } else if (legMode === 1) {
          const sx = hold ? gx : (8 + ((t * 10) % 34));
          addGlow(g, sx, edgeY(sx) + 4, 10, legMeta.arc[1], 0.24);
        }

        // --- caterpillar / chrysalis / butterfly
        const pu = lin(tau, tPup, tPup + 4.2);
        const stage = tau < tPup || tau >= CYC - ARR ? 'crawl' : pu < 1 ? 'pupate' : 'pupa';
        const startle = t - rear < 1.4 ? Math.sin(Math.PI * Math.min(1, (t - rear) / 1.4)) : 0;
        const lureLift = hold ? cl((edgeY(gx) - gy) / 12, 0.15, 1.0) : 0;

        const commitObj = (x0, y0, x1, y1, outInk) => {
          commitBox(g, Lp, outInk, x0, y0, x1, y1);
        };

        if (stage === 'crawl' || stage === 'pupate') {
          let x0 = xP, c = -99, eating = 0, tl = tau >= CYC - ARR ? tau - CYC : tau;
          if (stage === 'crawl') {
            const sg = sched.find(s => tl < s.t1) || sched[sched.length - 1];
            if (sg.k === 'c') { const u = (tl - sg.t0) / Pd, st = Math.floor(u); x0 = sg.x0 + st * DL; c = (u - st) * (L + HW) - HW / 2; }
            else { x0 = sg.x0; eating = Math.min(lin(tl, sg.t0, sg.t0 + 0.4), 1 - lin(tl, sg.t1 - 0.3, sg.t1)); }
          }
          const ePu = ease(pu), xScale = 1 - 0.5 * ePu, liftSt = Math.max(startle * 6.5, lureLift * 6.0), invL = 1 / L, invHW = 1 / HW;
          const xOf = s => x0 + s * xScale + DL * cl((c - s) * invHW + 0.5, 0, 1);
          const lift = s => {
            const q = (s - c) * invHW;
            let v = q > -0.5 && q < 0.5 ? 2.4 * Math.cos(Math.PI * q) ** 2 : 0;
            if (ePu > 0) v += ePu * 15 * Math.pow(s * invL, 2.2);
            if (liftSt > 0 && s > L * 0.52) v += liftSt * Math.pow(cl((s - L * 0.52) / (L * 0.48), 0, 1), 1.5);
            return v;
          };
          const rOf = s => r0 * (0.74 + 0.26 * Math.sin(Math.PI * cl(s * invL * 0.9 + 0.08, 0, 1)));
          const yOf = s => edgeY(xOf(s)) - rOf(s) + 0.6 - lift(s);
          const chew = (eating || t - tapChomp < 0.5) ? Math.sin(t * 14) * 0.7 + 0.7 : 0;
          const hxp = xOf(L) + 2.6 + eating * 0.8 + (hold ? cl((gx - xOf(L)) * 0.08, -1.5, 2) : 0);
          const hyp = yOf(L) + 1.4 + eating * (1.6 + chew) - Math.max(startle, lureLift) * 1.6;
          const dis = stage === 'pupate' ? lin(pu, 0.6, 1) : 0;
          drawBody(xOf, yOf, rOf, L, { x: hxp, y: hyp }, dis, t);
          if (dis > 0) {
            drawPupa(dis);
            commitObj(-2, 0, n + 2, n, ink);
          } else {
            commitObj(bodyBox[0], bodyBox[1], bodyBox[2], bodyBox[3], ink);
          }
        } else drawPupa(1);

        function drawPupa(k) {
          const base = edgeY(cxP), H = 17, sway = (Math.sin(t * 1.3) * 0.6 + startle * Math.sin(t * 20) * 1.4) * (tau > tPup + 6 || startle > 0 ? 1 : 0);
          const dark = lin(tau, tPup + 9, tPup + 11.5), empty = tau > tPup + 11.5;
          for (let y = Math.floor(base - H - 1); y <= Math.ceil(base); y++) {
            const v = (base - y - 0.5) / H; if (v < 0 || v > 1.05) continue;
            const mx = cxP + v * 5 + sway * v, hw = 4 * Math.pow(Math.sin(Math.PI * (0.1 + 0.85 * Math.min(1, v))), 0.8);
            for (let x = Math.floor(mx - hw - 1); x <= Math.ceil(mx + hw + 1); x++) {
              if (x < 0 || x >= n || y < 0 || y >= n) continue;
              const u = (x + 0.5 - mx) / Math.max(0.5, hw), horn = v > 0.94 && Math.abs(Math.abs(u) - 0.7) < 0.35;
              if (Math.abs(u) > 1 && !horn) continue;
              if (k < 1 && X.dith8(x, y) >= k) continue;
              const lit = -u * ls;
              let c = lit > 0.35 ? pupa[3] : lit > -0.3 ? pupa[2] : pupa[1];
              if (Math.abs(u + ls * 0.35) < 0.15 && v > 0.2 && v < 0.85) c = mix(pupa[3], PUPA_RID, 0.4);
              if (Math.abs(v - 0.62) < 0.05 && Math.abs(u) < 0.6 && (x & 1)) c = PUPA_GOLD;
              if (dark > 0) c = mix(c, (Math.abs(u) > 0.3 && v > 0.3) ? wingUp : PUPA_DARK, dark * 0.6);
              if (empty) { if (v > 0.84 && Math.abs(u) < 0.55) continue; const i = y * n + x; d[i] = Math.abs(u) > 0.72 ? mix(d[i], PUPA_SH1, 0.7) : addL(mix(d[i], PUPA_SH2, 0.45), C.key, lit > 0.3 ? 0.18 : 0.06); continue; }
              put(Lp, x, y, c);
            }
          }
          const gy0 = Math.round(base - H * 0.3), gx0 = cxP + 0.3 * 5;
          for (let q = -4; q <= 4; q++) { const x = Math.round(gx0 + q), y = gy0 + (Math.abs(q) > 3 ? 1 : 0); if (x >= 0 && x < n && y >= 0 && y < n && !Lp.d[y * n + x]) d[y * n + x] = addL(d[y * n + x], SILK_C, 0.35 * k); }
          if (k >= 1 && !empty) commitObj(cxP - 7, base - H - 3, cxP + 12, base + 1, ink);
        }

        // --- butterfly emerging, pumping wings, fluttering toward lure or flying away
        if (tau > tPup + 11.5 && tau < CYC - 1) {
          const grow = 0.45 + 0.95 * ease(lin(tau, tPup + 12.5, tPup + 15)), fly = lin(tau, tPup + 18.5, CYC - 1);
          let bx = cxP + 4 - 6 * grow, by = Math.round(edgeY(cxP) - 7 - 3 * grow);
          const ph = tau > tPup + 15.5 ? Math.pow(Math.max(0, Math.sin((tau - tPup - 15.5) * 1.9)), 3) : 0;
          let fh = 1 - 0.85 * ph, upside = ph > 0.5;
          if (fly > 0) { bx += fly * fly * 40 * -ls + Math.sin(fly * 9) * 2; by -= fly * 34 + Math.sin(fly * 12) * 2; fh = (f | 0) & 1 ? 1 : 0.3; upside = !((f | 0) & 1); }
          if (startle && fly <= 0) fh = (f | 0) & 1 ? 1 : 0.38;
          if (hold && fly <= 0) { bx += (gx - bx) * 0.25; by += (gy - by) * 0.25; fh = (f | 0) & 1 ? 1 : 0.45; }
          const sc = grow, H = 13, Wd = 12, map = upside ? mapUp : mapDn;
          const ox = Math.round(bx), oy = Math.round(by);
          for (let y = oy - Math.ceil(H * sc * fh) - 1; y <= oy; y++) for (let x = ox; x < ox + Math.ceil(Wd * sc) + 1; x++) {
            if (x < 0 || x >= n || y < 0 || y >= n) continue;
            const q = Math.floor((x - ox) / sc), r = H - 1 - Math.floor((oy - y) / Math.max(0.05, sc * fh));
            if (q < 0 || q >= Wd || r < 0 || r >= H) continue;
            const ch = String.fromCharCode(SHUT.c[r * SHUT.w + q]); let col = map[ch];
            if (ch === 'h' && !upside && (q * 3 + r * 5) % 7 < 2) col = mix(col, ink, 0.35);
            if (!col) continue;
            put(Lp, x, y, sc < 0.8 && ((x + y) & 1) ? mix(col, C.amb, 0.2) : col);
          }
          for (let q = Math.round(2 * sc); q < Math.round(10 * sc) + 1; q++) { put(Lp, ox + q, oy + 1, BF_B1); if (sc > 1 && q > 3 * sc) put(Lp, ox + q, oy + 2, BF_B2); }
          put(Lp, ox + Math.round(10 * sc) + 1, oy + 1, BF_B2); put(Lp, ox + Math.round(10 * sc) + 1, oy, BF_B1);
          commitObj(ox - 2, oy - 21, ox + 20, oy + 3, bfOutline);
          const hx1 = ox + Math.round(10 * sc) + 1;
          for (let k = 1; k <= 3; k++) { const x = hx1 + k, y = oy - k; if (x >= 0 && x < n && y >= 0 && y < n) d[y * n + x] = k === 3 ? BF_F : BF_B1; }
        }

        // Dangling berry / data node / plasma orb / quasar star lure on hold/drag!
        if (hold) {
          const lx = Math.round(gx), ly = Math.round(gy);
          const lineC = legMode === 0 ? legMeta.pri[3] : legMode === 1 ? legMeta.arc[1] : legMode === 2 ? legMeta.gold[3] : mix(C.key, WHITE, 0.3);
          X.line(g, lx, 0, lx, ly - 2, lineC);
          const lureC = legMode === 0 ? legMeta.acc[1] : legMode === 1 ? legMeta.arc[1] : legMode === 2 ? legMeta.gold[3] : BERRY_C;
          const lureL = legMode >= 0 ? WHITE : BERRY_L;
          if (legMode >= 0) addGlow(g, lx, ly, 9, lureC, 0.38);
          K.ell(g, lx, ly, 2.3, 2.3, (x, y, nx, ny) => (nx + ny < -0.4 ? lureL : lureC));
          star(g, lx - 1, ly - 1, C.bok, 0.7);
        }

        // Flying chewed leaf crumbs / petals from tap!
        for (let i = crumbs.length - 1; i >= 0; i--) {
          const cr = crumbs[i], age = t - cr.t0;
          if (age > 0.9) { crumbs.splice(i, 1); continue; }
          const px = Math.round(cr.x + cr.vx * age), py = Math.round(cr.y + cr.vy * age + 24 * age * age);
          if (px >= 0 && px < n && py >= 0 && py < n) d[py * n + px] = cr.col;
        }
        // Extra Sky & Leaf Detail + Rare Find overlays on standard Caterpillar
        if (legMode < 0) {
          if (skyVisK === 'Sunbeams') {
            for (let k = 0; k < 3; k++) {
              const sx0 = 8 + k * 14;
              for (let y = 0; y < 22; y++) {
                const xx = sx0 + (y >> 1);
                if (xx >= 0 && xx < n) d[y * n + xx] = addL(d[y * n + xx], C.key, 0.14 * (1 - y / 22));
              }
            }
          } else if (skyVisK === 'Fireflies') {
            for (let k = 0; k < 6; k++) {
              const fx = Math.round(((k * 10 + Math.sin(t * 1.2 + k) * 4) % n + n) % n), fy = Math.round(4 + (k * 3) % 16 + Math.cos(t * 1.6 + k) * 2);
              if (Math.sin(t * 3.6 + k * 2) > 0) put(g, fx, fy, hx('#ffe874'));
            }
          } else if (skyVisK === 'Dandelion Seeds') {
            for (let k = 0; k < 4; k++) {
              const dx0 = Math.round(((k * 13 + t * 3.8) % n + n) % n), dy0 = Math.round(5 + k * 3 + Math.sin(t * 2 + k) * 2);
              put(g, dx0, dy0, WHITE); put(g, dx0 - 1, dy0 - 1, WHITE); put(g, dx0 + 1, dy0 - 1, WHITE); put(g, dx0, dy0 + 1, hx('#c8bc9c'));
            }
          } else if (skyVisK === 'Bluebird') {
            const bx0 = Math.round(((t * 5.2) % (n + 10)) - 5), by0 = Math.round(6 + Math.sin(t * 2.5) * 1.8), wf = Math.floor(t * 8) & 1;
            X.rect(g, bx0 - 1, by0, 3, 2, hx('#3c8ae0')); put(g, bx0 + 2, by0, hx('#f4b438')); put(g, bx0, by0 + (wf ? -1 : 1), hx('#90d0fa'));
          }
          if (leafDetK === 'Dew Beads') {
            for (let k = 0; k < 3; k++) {
              const dx0 = 10 + k * 14, dy0 = Math.round(midY(dx0) + (k & 1 ? 2 : -2));
              K.ell(g, dx0, dy0, 2.0, 1.8, (x, y, nx, ny) => nx + ny < -0.35 ? WHITE : hx('#98dce8'));
            }
          } else if (leafDetK === 'Tiny Ladybug') {
            const lx0 = Math.round(12 + (t * 1.6) % 26), ly0 = Math.round(midY(lx0) + 3);
            K.ell(g, lx0, ly0, 2.4, 2.0, ink); K.ell(g, lx0, ly0, 1.7, 1.4, hx('#dc2c2e'));
            put(g, lx0 + 2, ly0, ink); put(g, lx0 - 1, ly0, ink); put(g, lx0, ly0 - 1, ink);
          } else if (leafDetK === 'Red Berry') {
            const bx0 = 40, by0 = Math.round(midY(bx0) + 2);
            K.ell(g, bx0, by0, 3.0, 2.8, ink); K.ell(g, bx0, by0, 2.2, 2.0, (x, y, nx, ny) => nx + ny < -0.4 ? BERRY_L : BERRY_C);
            put(g, bx0, by0 - 3, hx('#3a7a38'));
          } else if (leafDetK === 'Blossom Bud') {
            const bx0 = 10, by0 = Math.round(midY(bx0) + 3);
            K.ell(g, bx0, by0, 2.6, 2.4, (x, y, nx, ny) => ny < 0 ? hx('#ffdce6') : hx('#ec789c'));
            put(g, bx0, by0, hx('#ffd648'));
          }
          if (rf.tier === 1) {
            // Rare · Golden Dew: trio of gleaming liquid-gold dewdrops along the leaf midrib
            for (let k = 0; k < 3; k++) {
              const dx0 = 9 + k * 15, dy0 = Math.round(midY(dx0) + 1);
              K.ell(g, dx0, dy0, 2.6, 2.4, ink);
              K.ell(g, dx0, dy0, 1.9, 1.7, (x, y, nx, ny) => nx + ny < -0.4 ? WHITE : ny < 0 ? hx('#ffe664') : hx('#dca020'));
              if (((Math.floor(t * 5) + k) % 4) === 0) star(g, dx0 - 1, dy0 - 1, WHITE, 0.75);
            }
          } else if (rf.tier === 2) {
            // Secret · Tiny Snail gliding slowly along the lower leaf face with banded spiral shell
            const sx0 = Math.round(8 + 30 * (0.5 + 0.5 * Math.sin(t * 0.35))), sy0 = Math.round(midY(sx0) + 6);
            const dirS = Math.cos(t * 0.35) >= 0 ? 1 : -1;
            X.rect(g, sx0 - 4, sy0, 9, 2, hx('#d8c89c')); // soft foot
            K.ell(g, sx0 - dirS, sy0 - 2.5, 3.2, 3.0, ink);
            K.ell(g, sx0 - dirS, sy0 - 2.5, 2.4, 2.2, (x, y, nx, ny) => ((Math.round(nx * 3 + ny * 3)) & 1) ? hx('#e6a856') : hx('#8c5228'));
            put(g, sx0 - dirS, sy0 - 2, hx('#fff0b8')); // spiral center
            const sw = Math.sin(t * 4) > 0 ? 1 : 0;
            put(g, sx0 + dirS * 3, sy0 - 1, hx('#e6d8ae'));
            put(g, sx0 + dirS * 4, sy0 - 2 - sw, hx('#e6d8ae')); put(g, sx0 + dirS * 4, sy0 - 3 - sw, ink); // eye stalk
            put(g, sx0 + dirS * 3, sy0 - 2, ink);
          }
        }
      };
    },
  });
})();
